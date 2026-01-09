import requests
import json
import os

api_key = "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"

print("Fetching available models from OpenRouter...")
try:
    response = requests.get(
        url="https://openrouter.ai/api/v1/models",
        headers={
            "Authorization": f"Bearer {api_key}",
        }
    )
    if response.status_code == 200:
        models = response.json().get('data', [])
        print(f"Total models: {len(models)}")
        # Filter for "gemini" or "flash" or "gpt-4o-mini"
        vision_models = [m['id'] for m in models if 'gemini' in m['id'] or 'flash' in m['id'] or 'gpt-4' in m['id'] or 'vision' in m['id']]
        print("\nPossible Vision Models:")
        for m in sorted(vision_models)[:20]: # Show top 20
            print(f"- {m}")
    else:
        print(f"Error: {response.status_code} - {response.text}")
except Exception as e:
    print(f"Error: {e}")
