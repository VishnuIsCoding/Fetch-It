@echo off
echo Starting Omni Fetch App...

:: Start Backend
echo Starting Backend on http://localhost:8000...
start cmd /k "python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000"

:: Start Frontend
echo Starting Frontend on http://localhost:5173...
start cmd /k "cd frontend && npm run dev"

echo Both servers are starting in separate windows.
pause
