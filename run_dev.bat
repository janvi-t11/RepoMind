@echo off
title RepoMind Unified Launcher
cls
echo =====================================================================
echo                REPOMIND - SOFTWARE INTELLIGENCE PLATFORM
echo =====================================================================
echo [INFO] Initializing unified development environment...
echo.

REM 1. Identify Python & Uvicorn executable
set "UVICORN_CMD=python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload"
if exist "venv\Scripts\uvicorn.exe" (
    set "UVICORN_CMD=venv\Scripts\uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload"
    echo [OK] Detected local virtual environment at venv\
) else if exist "venv\Scripts\python.exe" (
    set "UVICORN_CMD=venv\Scripts\python -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --reload"
    echo [OK] Detected Python executable at venv\Scripts\python.exe
) else (
    echo [WARN] venv\ not detected, using system python in PATH.
)

REM 2. Identify Package Manager (pnpm vs npm)
set "PKG_CMD=pnpm run dev"
where pnpm >nul 2>nul
if %errorlevel% neq 0 (
    set "PKG_CMD=npm run dev"
    echo [INFO] pnpm not found in PATH, using npm instead.
) else (
    echo [OK] Detected pnpm package manager.
)

echo.
echo [1/2] Starting FastAPI Backend on http://127.0.0.1:8000 ...
start "RepoMind Backend [FastAPI:8000]" cmd /k "%UVICORN_CMD%"

echo [2/2] Starting React Vite Frontend on http://localhost:3000 ...
start "RepoMind Frontend [Vite:3000]" cmd /k "%PKG_CMD%"

echo.
echo =====================================================================
echo                 ALL REPOMIND SERVICES STARTED
echo =====================================================================
echo   * Web Intelligence UI:  http://localhost:3000
echo   * Interactive Swagger:  http://127.0.0.1:8000/docs
echo   * OpenAPI Spec:         http://127.0.0.1:8000/openapi.json
echo =====================================================================
echo Leave this launcher open or minimize it. Press any key to exit.
pause >nul
