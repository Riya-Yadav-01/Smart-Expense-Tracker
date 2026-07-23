@echo off
title Backend - Smart Expense Tracker
color 0B

set "PATH=C:\Program Files\nodejs;%PATH%"

echo ====================================
echo  Backend Setup and Start
echo ====================================
echo.

cd /d "%~dp0backend"

echo [STEP 1] Installing packages...
call npm install
if errorlevel 1 (
  echo [ERROR] npm install failed!
  pause
  exit /b 1
)

echo.
echo [STEP 2] Starting backend server on http://localhost:5000
echo.
call npm run dev

pause
