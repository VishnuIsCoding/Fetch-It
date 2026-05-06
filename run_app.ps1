# Run both Backend and Frontend for Omni Fetch
# Usage: .\run_app.ps1

Write-Host "Starting Omni Fetch App..." -ForegroundColor Cyan

# Start Backend
Write-Host "Starting Backend on http://localhost:8000..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "python -m uvicorn backend.main:app --host 0.0.0.0 --port 8000"

# Start Frontend
Write-Host "Starting Frontend on http://localhost:5173..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev"

Write-Host "Both servers are starting in separate windows." -ForegroundColor Cyan
Write-Host "You can close this window now."
