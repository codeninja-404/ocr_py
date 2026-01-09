# 📄 Student OCR System

An AI-powered OCR system for extracting student information from handwritten forms. Built with **FastAPI** (Python) backend and **Next.js 15** (React) frontend.

![License](https://img.shields.io/badge/license-MIT-blue.svg)
![Python](https://img.shields.io/badge/python-3.10+-blue.svg)
![Next.js](https://img.shields.io/badge/Next.js-15-black.svg)

## ✨ Features

- 🤖 **AI-Powered OCR** - Uses OpenRouter's vision models (Gemini, Claude, etc.) for accurate handwriting recognition
- 📸 **Photo Extraction** - Automatically extracts passport-sized photos with proper aspect ratio (35mm × 45mm)
- 📊 **Data Export** - Export extracted data to Excel (.xlsx) and CSV formats
- 🎨 **Premium Dark UI** - Modern glassmorphism design with smooth animations
- 🔄 **Bulk Processing** - Process multiple forms at once with progress tracking
- 💬 **AI Chat** - Direct chat interface with your configured AI model
- ⚡ **Real-time Updates** - Live progress tracking and error notifications

## 🚀 Quick Start

### Prerequisites

- Python 3.10+
- Node.js 18+
- OpenRouter API Key ([Get one here](https://openrouter.ai/keys))

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/codeninja-404/ocr_py.git
   cd ocr_py
   ```

2. **Install Python dependencies**
   ```bash
   pip install fastapi uvicorn pandas openpyxl opencv-python requests python-multipart
   ```

3. **Install frontend dependencies**
   ```bash
   cd frontend
   npm install
   cd ..
   ```

4. **Configure your API key**
   ```bash
   cp settings.json.example settings.json
   # Edit settings.json and add your OpenRouter API key
   ```

### Running the Application

**Option 1: Use the startup script**
```bash
chmod +x run.sh
./run.sh
```

**Option 2: Start manually**
```bash
# Terminal 1 - Backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000

# Terminal 2 - Frontend
cd frontend && npm run dev
```

Then open [http://localhost:3000](http://localhost:3000) in your browser.

## 📖 Usage

1. **Configure AI Settings** - Click the ⚙️ icon to enter your OpenRouter API key and select a model
2. **Upload Forms** - Drag & drop or click to upload student form images
3. **Process Forms** - Click the refresh icon to start OCR processing
4. **View Results** - See extracted data in the table view, photos in the gallery
5. **Export Data** - Download as Excel or CSV from the table view

## 🏗️ Project Structure

```
ocr_py/
├── main.py                 # FastAPI backend
├── ocr_processor.py        # OCR processing logic
├── run.sh                  # Startup script
├── settings.json.example   # Example configuration
├── frontend/               # Next.js 15 frontend
│   ├── src/app/           # App router pages
│   └── src/components/    # React components
├── scanned_forms/          # Input images (gitignored)
└── extracted_infos/        # Output data & photos (gitignored)
```

## 🔧 Configuration

### settings.json

```json
{
    "api_key": "sk-or-v1-your-api-key-here",
    "model": "google/gemini-2.0-flash-001"
}
```

### Recommended Models for OCR

| Model | Speed | Accuracy | Cost |
|-------|-------|----------|------|
| `google/gemini-2.0-flash-001` | ⚡ Fast | High | Low |
| `google/gemini-2.5-flash` | Fast | Very High | Medium |
| `anthropic/claude-3.5-sonnet` | Medium | Excellent | Higher |

## 📝 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/data` | GET | Get extracted data |
| `/api/forms` | GET | List uploaded forms |
| `/api/upload` | POST | Upload form images |
| `/api/process` | GET | Start bulk OCR processing |
| `/api/process/{filename}` | POST | Process single file |
| `/api/settings` | GET/POST | Read/update configuration |
| `/api/models` | GET | Fetch available AI models |
| `/api/chat` | POST | Chat with AI model |

## 🛡️ Security Notes

- API keys are stored in `settings.json` (gitignored)
- Never commit `settings.json` to version control
- The backend proxies all AI requests to protect your API key

## 📄 License

MIT License - feel free to use this project for any purpose.

## 🙏 Acknowledgements

- [OpenRouter](https://openrouter.ai/) - AI model routing
- [Next.js](https://nextjs.org/) - React framework
- [FastAPI](https://fastapi.tiangolo.com/) - Python web framework
- [Tailwind CSS](https://tailwindcss.com/) - Styling

---

Made with ❤️ by [codeninja-404](https://github.com/codeninja-404)
