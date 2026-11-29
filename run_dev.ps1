# RepoMind Unified Launcher (PowerShell)
Write-Host "=====================================================================" -ForegroundColor Cyan
Write-Host "               REPOMIND - SOFTWARE INTELLIGENCE PLATFORM              " -ForegroundColor Cyan
Write-Host "=====================================================================" -ForegroundColor Cyan
Write-Host "[INFO] Initializing unified development environment..." -ForegroundColor Gray

# 1. Detect Python / Uvicorn
$uvicornCmd = "python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload"
if (Test-Path "venv\Scripts\uvicorn.exe") {
    $uvicornCmd = "venv\Scripts\uvicorn.exe backend.main:app --host 127.0.0.1 --port 8000 --reload"
    Write-Host "[OK] Detected virtual environment at venv\" -ForegroundColor Green
} elseif (Test-Path "venv\Scripts\python.exe") {
    $uvicornCmd = "venv\Scripts\python.exe -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload"
    Write-Host "[OK] Detected Python executable at venv\Scripts\python.exe" -ForegroundColor Green
}

# 2. Detect Package Manager
$frontendCmd = "pnpm run dev"
if (-not (Get-Command pnpm -ErrorAction SilentlyContinue)) {
    $frontendCmd = "npm run dev"
    Write-Host "[INFO] pnpm not found in PATH, using npm instead." -ForegroundColor Yellow
} else {
    Write-Host "[OK] Detected pnpm package manager." -ForegroundColor Green
}

Write-Host "`n[1/2] Launching FastAPI Backend on http://127.0.0.1:8000 ..." -ForegroundColor Magenta
Start-Process cmd.exe -ArgumentList "/k", $uvicornCmd

Write-Host "[2/2] Launching Vite React Frontend on http://localhost:3000 ..." -ForegroundColor Blue
Start-Process cmd.exe -ArgumentList "/k", $frontendCmd

Write-Host "`n=====================================================================" -ForegroundColor Cyan
Write-Host "                ALL REPOMIND SERVICES STARTED                        " -ForegroundColor Cyan
Write-Host "=====================================================================" -ForegroundColor Cyan
Write-Host "  * Web Intelligence UI:  http://localhost:3000" -ForegroundColor White
Write-Host "  * Interactive Swagger:  http://127.0.0.1:8000/docs" -ForegroundColor White
Write-Host "  * OpenAPI Spec:         http://127.0.0.1:8000/openapi.json" -ForegroundColor White
Write-Host "=====================================================================" -ForegroundColor Cyan
Read-Host "Press Enter to close launcher"
