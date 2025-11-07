# AURYTHM - Complete Startup Script
# This script starts both backend and frontend servers

Write-Host "================================" -ForegroundColor Cyan
Write-Host "  AURYTHM - Starting Services" -ForegroundColor Cyan
Write-Host "================================" -ForegroundColor Cyan
Write-Host ""

# Set the project root
$projectRoot = "C:\Users\Senaa\Desktop\Project's\Aurythm"

# Start Backend
Write-Host "[1/2] Starting Backend Server..." -ForegroundColor Yellow
Write-Host "   Port: 8000" -ForegroundColor Gray
Write-Host "   URL: http://localhost:8000" -ForegroundColor Gray
Write-Host ""

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$projectRoot\backend'; python -m uvicorn main:app --reload --port 8000"

Start-Sleep -Seconds 3

# Start Frontend
Write-Host "[2/2] Starting Frontend Server..." -ForegroundColor Yellow
Write-Host "   Port: 3000" -ForegroundColor Gray
Write-Host "   URL: http://localhost:3000" -ForegroundColor Gray
Write-Host ""

Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$projectRoot\frontend'; npm start"

Start-Sleep -Seconds 2

Write-Host ""
Write-Host "================================" -ForegroundColor Green
Write-Host "  ✅ AURYTHM Services Starting!" -ForegroundColor Green
Write-Host "================================" -ForegroundColor Green
Write-Host ""
Write-Host "Backend:  http://localhost:8000" -ForegroundColor Cyan
Write-Host "Frontend: http://localhost:3000" -ForegroundColor Cyan
Write-Host "API Docs: http://localhost:8000/docs" -ForegroundColor Cyan
Write-Host ""
Write-Host "Press Ctrl+C in each terminal to stop" -ForegroundColor Yellow
Write-Host ""
