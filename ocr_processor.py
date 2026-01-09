import os
import cv2
import json
import time
import base64
import requests
import pandas as pd

# AI Configuration is now managed via settings.json

PROMPT = """
You are an expert OCR system. Extract all fields from this student information form.
The form contains both printed text and handwriting.
Pay close attention to checkboxes (marked with cross or tick).

Return the data in a clean JSON format with the following keys:
- institution_name: string
- student_name: string
- date_of_birth: string
- gender: string (one of: Male, Female, Others)
- blood_group: string
- shift: string (one of: Day, Morning)
- email_phone: string
- student_id_roll: string
- department: string (one of: Science, Humanities, Business, General)
- class: string
- session: string
- guardian_name: string
- guardian_mobile: string
- photo_coords: list of 4 integers [top, left, bottom, right] representing the PIXEL COORDINATES of the passport photo bounding box. The coordinates should capture the full passport-size photo area (face and shoulders). Use actual pixel values, NOT normalized values. If you cannot determine pixel coordinates, estimate based on image dimensions.

If a field is empty or not found, use an empty string.
Strictly return ONLY JSON.
"""

def encode_image_to_base64(image_path):
    with open(image_path, "rb") as image_file:
        return base64.b64encode(image_file.read()).decode('utf-8')

def get_settings():
    settings_path = "settings.json"
    default_settings = {
        "api_key": "",
        "model": "google/gemini-2.0-flash-001"
    }
    if os.path.exists(settings_path):
        try:
            with open(settings_path, "r") as f:
                data = json.load(f)
                # Map old settings to new format if needed
                return {
                    "api_key": data.get("openrouter_api_key", data.get("api_key", "")),
                    "model": data.get("openrouter_model", data.get("model", "google/gemini-flash-1.5"))
                }
        except:
            return default_settings
    return default_settings

def process_with_openrouter(image_path, api_key, model_name):
    base64_image = encode_image_to_base64(image_path)
    # Determine mime type
    ext = os.path.splitext(image_path)[1].lower()
    mime_type = "image/jpeg"
    if ext == ".png": mime_type = "image/png"
    
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
        "HTTP-Referer": "https://github.com/ocr-python", # Optional, for OpenRouter tracking
        "X-Title": "Student OCR System"
    }
    
    payload = {
        "model": model_name,
        "messages": [
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": PROMPT + "\n\nOutput MUST be valid JSON only."},
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:{mime_type};base64,{base64_image}"
                        }
                    }
                ]
            }
        ],
        "response_format": { "type": "json_object" }
    }
    
    response = requests.post(
        "https://openrouter.ai/api/v1/chat/completions",
        headers=headers,
        data=json.dumps(payload),
        timeout=60
    )
    
    if response.status_code != 200:
        error_msg = response.text
        try:
            error_msg = response.json().get('error', {}).get('message', response.text)
        except: pass
        raise Exception(f"OpenRouter Error {response.status_code}: {error_msg}")
    
    result = response.json()
    if 'choices' not in result or len(result['choices']) == 0:
        raise Exception(f"Invalid response from OpenRouter: {result}")
        
    return result['choices'][0]['message']['content']

def process_single_form(image_path, settings=None):
    """Processes a single form image using OpenRouter."""
    if settings is None:
        settings = get_settings()
        
    print(f"Processing: {image_path} via OpenRouter ({settings['model']})")
    
    # Load image using OpenCV for photo extraction later
    img_cv = cv2.imread(image_path)
    if img_cv is None:
        return {"filename": os.path.basename(image_path), "error": "Could not load image with OpenCV."}

    max_retries = 3
    for attempt in range(max_retries):
        try:
            raw_response = process_with_openrouter(
                image_path, 
                settings['api_key'], 
                settings['model']
            )
            
            raw_json = raw_response.strip()
            # Clean possible markdown code blocks
            if raw_json.startswith("```"):
                raw_json = raw_json.split("\n", 1)[1].rsplit("\n", 1)[0].strip()
            if raw_json.startswith("json"):
                raw_json = raw_json[4:].strip()
            
            data = json.loads(raw_json)
            data['filename'] = os.path.basename(image_path)
            
            # Photo extraction logic with passport-size aspect ratio
            photo_path = ""
            if "photo_coords" in data and isinstance(data["photo_coords"], list) and len(data["photo_coords"]) == 4:
                photo_coords = data["photo_coords"]
                height, width, _ = img_cv.shape
                
                # Parse coordinates - AI may return [top, left, bottom, right] or [ymin, xmin, ymax, xmax]
                y1, x1, y2, x2 = [int(c) for c in photo_coords]
                
                # Check if coordinates seem to be normalized (0-1000 scale) vs actual pixels
                max_coord = max(y1, x1, y2, x2)
                if max_coord <= 1000 and max_coord > 0:
                    # Coordinates are likely normalized to 0-1000, convert to pixels
                    y1 = int(y1 * height / 1000)
                    x1 = int(x1 * width / 1000)
                    y2 = int(y2 * height / 1000)
                    x2 = int(x2 * width / 1000)
                
                # Ensure coordinates are valid and within bounds
                y1, x1 = max(0, y1), max(0, x1)
                y2, x2 = min(height, y2), min(width, x2)
                
                # Add padding (5% on each side) for better capture
                pad_y = int((y2 - y1) * 0.05)
                pad_x = int((x2 - x1) * 0.05)
                y1 = max(0, y1 - pad_y)
                x1 = max(0, x1 - pad_x)
                y2 = min(height, y2 + pad_y)
                x2 = min(width, x2 + pad_x)
                
                crop_h = y2 - y1
                crop_w = x2 - x1
                
                # Enforce passport photo aspect ratio (35mm x 45mm = 0.778 width:height ratio)
                PASSPORT_RATIO = 35.0 / 45.0  # ~0.778
                
                if crop_h > 50 and crop_w > 50:
                    current_ratio = crop_w / crop_h
                    
                    if current_ratio > PASSPORT_RATIO:
                        # Too wide, expand height to match ratio
                        new_h = int(crop_w / PASSPORT_RATIO)
                        diff = new_h - crop_h
                        y1 = max(0, y1 - diff // 2)
                        y2 = min(height, y1 + new_h)
                        # Recalculate if we hit bounds
                        if y2 - y1 < new_h:
                            y1 = max(0, y2 - new_h)
                    else:
                        # Too tall, expand width to match ratio
                        new_w = int(crop_h * PASSPORT_RATIO)
                        diff = new_w - crop_w
                        x1 = max(0, x1 - diff // 2)
                        x2 = min(width, x1 + new_w)
                        # Recalculate if we hit bounds
                        if x2 - x1 < new_w:
                            x1 = max(0, x2 - new_w)
                    
                    # Extract the photo
                    photo_img = img_cv[y1:y2, x1:x2]
                    
                    # Resize to standard passport photo size (350x450 pixels)
                    PASSPORT_WIDTH = 350
                    PASSPORT_HEIGHT = 450
                    photo_img = cv2.resize(photo_img, (PASSPORT_WIDTH, PASSPORT_HEIGHT), interpolation=cv2.INTER_LANCZOS4)
                    
                    output_dir = "extracted_infos/photos"
                    os.makedirs(output_dir, exist_ok=True)
                    base_name = os.path.basename(image_path).split('.')[0]
                    photo_filename = f"{base_name}_photo.jpg"
                    photo_full_path = os.path.join(output_dir, photo_filename)
                    
                    # Save with high quality
                    cv2.imwrite(photo_full_path, photo_img, [cv2.IMWRITE_JPEG_QUALITY, 95])
                    photo_path = f"photos/{photo_filename}"
                    print(f"📸 Photo extracted: {photo_path} ({PASSPORT_WIDTH}x{PASSPORT_HEIGHT})")
            
            data['photo_path'] = photo_path
            return data
            
        except Exception as e:
            print(f"Attempt {attempt+1} failed: {e}")
            if attempt < max_retries - 1:
                time.sleep(5) # Wait before retry
            else:
                return {"filename": os.path.basename(image_path), "error": str(e)}

def bulk_process(input_folder="scanned_forms", output_base="extracted_infos/data", settings=None):
    """Processes all images in a folder and saves to Excel and CSV. Skips existing scans."""
    if settings is None:
        settings = get_settings()
        
    all_data = []
    errors = []  # Track failed scans
    
    # Progress tracking with error support
    PROGRESS_FILE = "extracted_infos/progress.json"
    def save_progress(current, total, status="processing", error_count=0, last_error=""):
        with open(PROGRESS_FILE, "w") as f:
            json.dump({
                "current": current, 
                "total": total, 
                "status": status, 
                "percent": int((current/total)*100) if total > 0 else 0,
                "errors": error_count,
                "last_error": last_error[:200] if last_error else ""  # Truncate long errors
            }, f)

    if not os.path.exists("extracted_infos"):
        os.makedirs("extracted_infos", exist_ok=True)
    
    # Load existing data to skip duplicates
    existing_files = set()
    csv_path = f"{output_base}.csv"
    if os.path.exists(csv_path):
        try:
            existing_df = pd.read_csv(csv_path)
            # Only keep records without errors
            if 'error' not in existing_df.columns or existing_df['error'].isna().all():
                existing_files = set(existing_df['filename'].tolist())
                all_data = existing_df.to_dict('records')
            else:
                # Filter out error records from existing data
                clean_df = existing_df[existing_df['error'].isna() | (existing_df['error'] == '')]
                existing_files = set(clean_df['filename'].tolist())
                all_data = clean_df.to_dict('records')
        except:
            pass
            
    valid_extensions = ('.png', '.jpg', '.jpeg')
    files = [f for f in os.listdir(input_folder) if f.lower().endswith(valid_extensions)]
    
    # Filter out already processed files
    files_to_process = [f for f in files if f not in existing_files]
    
    if not files_to_process:
        print(f"No new forms to process in {input_folder}")
        save_progress(0, 0, "idle")
        return all_data

    total = len(files_to_process)
    print(f"Found {total} new forms to process in {input_folder}")
    save_progress(0, total, "processing")
    
    for i, filename in enumerate(files_to_process):
        image_path = os.path.join(input_folder, filename)
        data = process_single_form(image_path, settings=settings)
        
        # Only add successful scans to data
        if 'error' in data and data['error']:
            error_msg = str(data['error'])  # Ensure error is a string
            errors.append({"filename": filename, "error": error_msg})
            print(f"⚠️ Error processing {filename}: {error_msg[:100]}")
            save_progress(i + 1, total, "processing", len(errors), error_msg)
        else:
            all_data.append(data)
            save_progress(i + 1, total, "processing", len(errors))
        
        # Respect rate limits (Free tier: 15 RPM)
        time.sleep(5) 
        
        if (i + 1) % 5 == 0 or (i + 1) == len(files_to_process):
            print(f"Progress: {i+1}/{total} (Errors: {len(errors)})")
            if all_data:  # Only save if we have successful data
                df = pd.DataFrame(all_data)
                df.to_excel(f"{output_base}.xlsx", index=False)
                df.to_csv(f"{output_base}.csv", index=False)

    success_count = len(files_to_process) - len(errors)
    print(f"Done! {success_count} succeeded, {len(errors)} failed. Data saved.")
    
    final_status = "completed" if not errors else "completed_with_errors"
    save_progress(total, total, final_status, len(errors), errors[-1]['error'] if errors else "")
    
    # Reset to idle after a delay
    time.sleep(2)
    save_progress(0, 0, "idle")
    return all_data

if __name__ == "__main__":
    # Ensure processed folder exists
    if not os.path.exists("scanned_forms"):
        os.makedirs("scanned_forms", exist_ok=True)
        
    # Default behavior: process all new images in scanned_forms
    bulk_process("scanned_forms")
