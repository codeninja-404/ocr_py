#!/bin/bash

# Kill existing processes
echo "🧹 Cleaning up existing processes..."
fuser -k 8000/tcp 2>/dev/null
fuser -k 3000/tcp 2>/dev/null
pkill -f "python3 main.py" 2>/dev/null
pkill -f "next dev" 2>/dev/null
sleep 2

# Start Backend
echo "🚀 Starting Backend (FastAPI)..."
python3 main.py > backend.log 2>&1 &
BACKEND_PID=$!

# Start Frontend
echo "💻 Starting Frontend (Next.js)..."
cd frontend
npm run dev -- --port 3000 > frontend.log 2>&1 &
FRONTEND_PID=$!

echo "✨ System is starting up!"
echo "Backend: http://localhost:8000 (PID: $BACKEND_PID)"
echo "Frontend: http://localhost:3000 (PID: $FRONTEND_PID)"
echo ""
echo "Wait a few seconds for the frontend to be ready, then open http://localhost:3000"
echo "To stop everything, run: pkill -f uvicorn && pkill -f 'next dev'"

# Keep script running to monitor logs if needed, or just exit
wait
