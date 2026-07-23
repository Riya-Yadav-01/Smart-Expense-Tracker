@echo off
title Frontend - Smart Expense Tracker
color 0E

REM Add Node.js to PATH
set "PATH=C:\Program Files\nodejs;%PATH%"

echo ====================================
echo  Frontend Setup and Start
echo ====================================
echo.

cd /d "%~dp0frontend"

echo [STEP 1] Installing packages (this takes 2-3 minutes first time)...
call npm install
if errorlevel 1 (
  echo.
  echo [ERROR] npm install failed!
  echo Make sure Node.js is installed from https://nodejs.org
  echo.
  pause
  exit /b 1
)

echo.
echo [STEP 2] Starting React app...
echo Please wait 30-60 seconds then open: http://localhost:3000
echo.
call npm start

pause
