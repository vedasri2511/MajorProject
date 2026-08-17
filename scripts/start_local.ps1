# PowerShell script to launch Backend and Frontend concurrently for local testing

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host " Starting AI Infrastructure Observability Platform Locally" -ForegroundColor Green
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Seed database
Write-Host "`n[1/3] Checking & Seeding initial telemetry data..." -ForegroundColor Yellow
python scripts/seed_data.py

# 2. Launch FastAPI Backend
Write-Host "`n[2/3] Starting FastAPI Backend on http://localhost:8000..." -ForegroundColor Yellow
$backendProcess = Start-Process python -ArgumentList "-m uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload" -WorkingDirectory "$PSScriptRoot/../backend" -PassThru

# 3. Launch React Frontend
Write-Host "`n[3/3] Starting React Frontend on http://localhost:5173..." -ForegroundColor Yellow
$frontendProcess = Start-Process cmd.exe -ArgumentList "/c npm run dev" -WorkingDirectory "$PSScriptRoot/../frontend" -PassThru

Write-Host "`n==========================================================" -ForegroundColor Green
Write-Host " All services running!" -ForegroundColor Green
Write-Host " - Frontend Dashboard: http://localhost:5173" -ForegroundColor Cyan
Write-Host " - Backend API & Docs: http://localhost:8000/docs" -ForegroundColor Cyan
Write-Host " - Prometheus Metrics: http://localhost:8000/metrics" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Green
Write-Host "Press Ctrl+C in this window or close processes to stop."
