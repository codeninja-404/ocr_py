import requests
import json

api_key = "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"

print("Searching for Gemini Flash models on OpenRouter...")
try:
    response = requests.get(
        url="https://openrouter.ai/api/v1/models",
        headers={"Authorization": f"Bearer {api_key}"}
    )
    if response.status_code == 200:
        models = response.json().get('data', [])
        found = [m['id'] for m in models if 'gemini' in m['id'] and 'flash' in m['id']]
        print("\nFound Gemini Flash models:")
        for m in sorted(found):
            print(f"- {m}")
    else:
        print(f"Error: {response.status_code}")
except Exception as e:
    print(f"Error: {e}")
