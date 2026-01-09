import os
import shutil
import pandas as pd
from fastapi import FastAPI, UploadFile, File, BackgroundTasks, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse
from typing import List
import json
import requests

# Import the OCR processor functions
from ocr_processor import bulk_process, process_single_form

app = FastAPI(title="Student OCR API")

# Enable CORS for Next.js
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict this to your frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Define directories and paths
SCANNED_DIR = "scanned_forms"
OUTPUT_DIR = "extracted_infos"
PHOTOS_DIR = os.path.join(OUTPUT_DIR, "photos")
DATA_FILE_BASE = os.path.join(OUTPUT_DIR, "data")
PROGRESS_PATH = os.path.join(OUTPUT_DIR, "progress.json")

# Ensure directories exist
for d in [SCANNED_DIR, OUTPUT_DIR, PHOTOS_DIR]:
    os.makedirs(d, exist_ok=True)

@app.on_event("startup")
async def startup_event():
    """Reset progress on startup to prevent stale 'processing' state."""
    print("🧹 Resetting OCR progress state...")
    try:
        with open(PROGRESS_PATH, "w") as f:
            json.dump({"current": 0, "total": 0, "status": "idle", "percent": 0}, f)
    except Exception as e:
        print(f"⚠️ Failed to reset progress: {e}")

# Mount static files to serve photos and original forms
app.mount("/photos", StaticFiles(directory=PHOTOS_DIR), name="photos")
app.mount("/forms_static", StaticFiles(directory=SCANNED_DIR), name="forms_static")

@app.get("/api/progress")
async def get_progress():
    """Returns the current OCR processing progress."""
    progress_path = os.path.join(OUTPUT_DIR, "progress.json")
    if not os.path.exists(progress_path):
        return {"current": 0, "total": 0, "status": "idle", "percent": 0}
    try:
        with open(progress_path, "r") as f:
            return json.load(f)
    except:
        return {"current": 0, "total": 0, "status": "idle", "percent": 0}

@app.get("/api/forms")
async def list_forms():
    """Lists all original forms in the scanned_forms directory."""
    valid_extensions = ('.png', '.jpg', '.jpeg')
    files = [f for f in os.listdir(SCANNED_DIR) if f.lower().endswith(valid_extensions)]
    return sorted(files)

@app.get("/api/data")
async def get_data():
    """Returns the extracted data as JSON."""
    csv_path = f"{DATA_FILE_BASE}.csv"
    if not os.path.exists(csv_path):
        return []
    try:
        df = pd.read_csv(csv_path)
        # Fill NaN with empty string for JSON compatibility
        return df.fillna("").to_dict(orient="records")
    except Exception as e:
        return {"error": str(e)}

@app.post("/api/upload")
async def upload_files(files: List[UploadFile] = File(...)):
    """Uploads multiple images to the scanned_forms directory."""
    uploaded_filenames = []
    for file in files:
        file_path = os.path.join(SCANNED_DIR, file.filename)
        # Avoid overwriting or just save normally as we have deduplication in OCR
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
        uploaded_filenames.append(file.filename)
    return {"message": f"Successfully uploaded {len(uploaded_filenames)} files", "files": uploaded_filenames}

@app.get("/api/settings")
async def read_settings():
    """Returns the current AI configuration."""
    from ocr_processor import get_settings
    return get_settings()

@app.post("/api/settings")
async def update_settings(new_settings: dict):
    """Updates the AI configuration."""
    settings_path = "settings.json"
    try:
        # Keep keys consistent with ocr_processor.py expectations
        config = {
            "api_key": new_settings.get("api_key", ""),
            "model": "google/gemini-2.0-flash-001"
        }
        with open(settings_path, "w") as f:
            json.dump(config, f, indent=4)
        return {"message": "Settings updated successfully"}
    except Exception as e:
        return {"error": str(e)}

@app.get("/api/models")
async def get_models():
    """Fetches available models from OpenRouter."""
    from ocr_processor import get_settings
    settings = get_settings()
    if not settings.get("api_key"):
        return {"error": "API Key is missing. Please configure it in settings."}
    
    try:
        response = requests.get(
            "https://openrouter.ai/api/v1/models",
            headers={"Authorization": f"Bearer {settings['api_key']}"},
            timeout=10
        )
        if response.status_code == 200:
            models = response.json().get('data', [])
            # Return simplified model objects
            return [{"id": m['id'], "name": m.get('name', m['id'])} for m in models]
        else:
            return {"error": f"OpenRouter Error {response.status_code}"}
    except Exception as e:
        return {"error": str(e)}

@app.post("/api/chat")
async def chat_with_ai(request: Request):
    """General chat proxy for OpenRouter."""
    from ocr_processor import get_settings
    settings = get_settings()
    if not settings.get("api_key"):
        return {"error": "API Key is missing."}
    
    body = await request.json()
    messages = body.get("messages", [])
    model = body.get("model") or settings.get("model")
    
    headers = {
        "Authorization": f"Bearer {settings['api_key']}",
        "Content-Type": "application/json",
        "HTTP-Referer": "https://github.com/ocr-python",
        "X-Title": "Student OCR System Chat"
    }
    
    payload = {
        "model": model,
        "messages": messages
    }
    
    try:
        response = requests.post(
            "https://openrouter.ai/api/v1/chat/completions",
            headers=headers,
            data=json.dumps(payload),
            timeout=60
        )
        if response.status_code == 200:
            return response.json()
        else:
            return {"error": f"OpenRouter Error {response.status_code}: {response.text}"}
    except Exception as e:
        return {"error": str(e)}

@app.get("/api/process")
async def trigger_processing(background_tasks: BackgroundTasks, force_rescan: bool = False):
    """Triggers the OCR processing in the background.
    
    Args:
        force_rescan: If True, clears existing data and rescans all files.
    """
    from ocr_processor import get_settings
    
    if force_rescan:
        # Clear existing data to force rescan
        csv_path = f"{DATA_FILE_BASE}.csv"
        xlsx_path = f"{DATA_FILE_BASE}.xlsx"
        for path in [csv_path, xlsx_path]:
            if os.path.exists(path):
                os.remove(path)
        print("🔄 Force rescan: Cleared existing data")
    
    current_settings = get_settings()
    background_tasks.add_task(bulk_process, SCANNED_DIR, settings=current_settings)
    return {"message": "OCR processing started in background", "force_rescan": force_rescan}

@app.post("/api/process/{filename}")
async def process_single_file(filename: str, background_tasks: BackgroundTasks):
    """Process a single file from the scanned_forms directory.
    
    Args:
        filename: The filename to process (must exist in scanned_forms).
    """
    from ocr_processor import get_settings, process_single_form
    import pandas as pd
    
    file_path = os.path.join(SCANNED_DIR, filename)
    if not os.path.exists(file_path):
        return {"error": f"File {filename} not found"}
    
    # Remove existing record for this file if it exists
    csv_path = f"{DATA_FILE_BASE}.csv"
    xlsx_path = f"{DATA_FILE_BASE}.xlsx"
    if os.path.exists(csv_path):
        try:
            df = pd.read_csv(csv_path)
            df = df[df['filename'] != filename]
            df.to_csv(csv_path, index=False)
            df.to_excel(xlsx_path, index=False)
        except:
            pass
    
    settings = get_settings()
    
    # Process synchronously since it's just one file
    try:
        data = process_single_form(file_path, settings=settings)
        
        if 'error' in data and data['error']:
            return {"error": data['error'], "filename": filename}
        
        # Append to existing data
        if os.path.exists(csv_path):
            df = pd.read_csv(csv_path)
            df = pd.concat([df, pd.DataFrame([data])], ignore_index=True)
        else:
            df = pd.DataFrame([data])
        
        df.to_csv(csv_path, index=False)
        df.to_excel(xlsx_path, index=False)
        
        return {"message": f"Successfully processed {filename}", "data": data}
    except Exception as e:
        return {"error": str(e), "filename": filename}

@app.get("/api/download/{format}")
async def download_data(format: str):
    """Downloads the data in Excel or CSV format."""
    file_path = f"{DATA_FILE_BASE}.{format}"
    if os.path.exists(file_path):
        return FileResponse(path=file_path, filename=f"extracted_data.{format}")
    return {"error": "File not found"}

@app.delete("/api/student/{filename}")
async def delete_student(filename: str):
    """Deletes a student record and their associated photo."""
    csv_path = f"{DATA_FILE_BASE}.csv"
    xlsx_path = f"{DATA_FILE_BASE}.xlsx"
    
    if not os.path.exists(csv_path):
        return {"error": "No data found"}
        
    try:
        df = pd.read_csv(csv_path)
        # Find the record to get the photo path before deleting
        record = df[df['filename'] == filename]
        if record.empty:
            return {"error": "Student not found"}
            
        # Safely get photo_path (may not exist in all records)
        photo_rel_path = ""
        if 'photo_path' in record.columns:
            photo_rel_path = record.iloc[0].get('photo_path', '')
            if pd.isna(photo_rel_path):
                photo_rel_path = ""
        
        # Remove from dataframe
        df = df[df['filename'] != filename]
        
        # Save updated files
        df.to_csv(csv_path, index=False)
        df.to_excel(xlsx_path, index=False)
        
        # Delete the photo file
        if photo_rel_path:
            photo_full_path = os.path.join(OUTPUT_DIR, photo_rel_path)
            if os.path.exists(photo_full_path):
                os.remove(photo_full_path)
                
        return {"message": f"Successfully deleted student {filename}"}
    except Exception as e:
        return {"error": str(e)}

@app.delete("/api/form/{filename}")
async def delete_form(filename: str):
    """Deletes an original scanned form."""
    file_path = os.path.join(SCANNED_DIR, filename)
    if os.path.exists(file_path):
        os.remove(file_path)
        return {"message": f"Successfully deleted form {filename}"}
    return {"error": "Form not found"}

@app.put("/api/student/{filename}")
async def update_student(filename: str, updated_data: dict):
    """Updates a student record in the CSV and Excel files."""
    csv_path = f"{DATA_FILE_BASE}.csv"
    xlsx_path = f"{DATA_FILE_BASE}.xlsx"
    
    if not os.path.exists(csv_path):
        return {"error": "No data found"}
        
    try:
        df = pd.read_csv(csv_path)
        # Check if record exists
        if df[df['filename'] == filename].empty:
            return {"error": "Student not found"}
            
        # Update fields provided in updated_data
        for key, value in updated_data.items():
            if key in df.columns and key != 'filename':
                df.loc[df['filename'] == filename, key] = value
                
        # Save updated files
        df.to_csv(csv_path, index=False)
        df.to_excel(xlsx_path, index=False)
        
        return {"message": "Student record updated successfully"}
    except Exception as e:
        return {"error": str(e)}

@app.delete("/api/clear")
async def clear_all_data():
    """Wipes all processed data, photos, and original uploads."""
    try:
        # Clear scanned_forms
        for f in os.listdir(SCANNED_DIR):
            file_path = os.path.join(SCANNED_DIR, f)
            if os.path.isfile(file_path):
                os.remove(file_path)
        
        # Clear photos
        for f in os.listdir(PHOTOS_DIR):
            file_path = os.path.join(PHOTOS_DIR, f)
            if os.path.isfile(file_path):
                os.remove(file_path)
        
        # Delete reports
        for ext in ['csv', 'xlsx']:
            report_path = f"{DATA_FILE_BASE}.{ext}"
            if os.path.exists(report_path):
                os.remove(report_path)
                
        # Reset progress
        progress_path = os.path.join(OUTPUT_DIR, "progress.json")
        if os.path.exists(progress_path):
            with open(progress_path, "w") as f:
                json.dump({"current": 0, "total": 0, "status": "idle", "percent": 0}, f)
        
        return {"message": "All data cleared successfully"}
    except Exception as e:
        return {"error": str(e)}

@app.get("/")
async def root():
    return {"status": "Backend is running"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
