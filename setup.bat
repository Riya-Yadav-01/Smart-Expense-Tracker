@echo off
title Smart Expense Tracker - Setup
color 0A

echo ============================================
echo   Smart Expense Tracker - Full Setup
echo ============================================
echo.

REM --- Find Node.js ---
set "NODE_PATH="
for %%p in (
  "C:\Program Files\nodejs\npm.cmd"
  "C:\Program Files (x86)\nodejs\npm.cmd"
) do (
  if exist %%p set "NODE_PATH=%%~dpp"
)

if defined NODE_PATH (
  set "PATH=%NODE_PATH%;%PATH%"
)

where npm >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Node.js not found. Please install from https://nodejs.org
  echo         Download the LTS version, install it, then re-run this script.
  pause
  exit /b 1
)

echo [OK] Node.js found:
node --version
npm --version
echo.

REM --- Find PostgreSQL ---
set "PG_BIN="
for %%p in (
  "C:\Program Files\PostgreSQL\17\bin"
  "C:\Program Files\PostgreSQL\16\bin"
  "C:\Program Files\PostgreSQL\15\bin"
  "C:\Program Files\PostgreSQL\14\bin"
) do (
  if exist "%%~p\psql.exe" set "PG_BIN=%%~p"
)

if defined PG_BIN (
  set "PATH=%PG_BIN%;%PATH%"
  echo [OK] PostgreSQL found at: %PG_BIN%
) else (
  echo [WARNING] PostgreSQL not found in common paths.
  echo           If installed, add it to PATH manually.
  echo           Or download from https://www.postgresql.org/download/windows/
  echo.
)
echo.

REM --- Install backend dependencies ---
echo [1/4] Installing backend dependencies...
cd /d "%~dp0backend"
call npm install
if errorlevel 1 (
  echo [ERROR] Backend npm install failed.
  pause
  exit /b 1
)
echo [OK] Backend dependencies installed.
echo.

REM --- Install frontend dependencies ---
echo [2/4] Installing frontend dependencies...
cd /d "%~dp0frontend"
call npm install
if errorlevel 1 (
  echo [ERROR] Frontend npm install failed.
  pause
  exit /b 1
)
echo [OK] Frontend dependencies installed.
echo.

REM --- Create .env if not exists ---
echo [3/4] Setting up environment file...
cd /d "%~dp0backend"
if not exist ".env" (
  copy ".env.example" ".env" >nul
  echo [OK] Created backend\.env from template.
  echo      >>> IMPORTANT: Edit backend\.env and set your DB password + Gemini API key <<<
) else (
  echo [OK] backend\.env already exists, skipping.
)
echo.

REM --- Setup PostgreSQL database ---
echo [4/4] Setting up PostgreSQL database...
if defined PG_BIN (
  echo Enter your PostgreSQL postgres user password when prompted:
  "%PG_BIN%\psql.exe" -U postgres -c "CREATE DATABASE expense_tracker;" 2>nul
  if errorlevel 1 (
    echo      (Database may already exist - continuing...)
  ) else (
    echo [OK] Database 'expense_tracker' created.
  )
  echo Running schema...
  "%PG_BIN%\psql.exe" -U postgres -d expense_tracker -f "%~dp0backend\src\db\schema.sql"
  if errorlevel 1 (
    echo [ERROR] Schema setup failed. Check your PostgreSQL password and try again.
  ) else (
    echo [OK] Database schema applied.
  )
) else (
  echo [SKIP] PostgreSQL not found. Run this manually after installing PostgreSQL:
  echo.
  echo   psql -U postgres -c "CREATE DATABASE expense_tracker;"
  echo   psql -U postgres -d expense_tracker -f backend\src\db\schema.sql
)
echo.

echo ============================================
echo   Setup Complete!
echo ============================================
echo.
echo Next steps:
echo.
echo  1. Edit backend\.env with your settings:
echo     - DATABASE_URL (update password)
echo     - GEMINI_API_KEY (get free key at https://aistudio.google.com/app/apikey)
echo.
echo  2. Start the backend (in one terminal):
echo     cd backend
echo     npm run dev
echo.
echo  3. Start the frontend (in another terminal):
echo     cd frontend
echo     npm start
echo.
echo  4. Open http://localhost:3000 in your browser
echo.
pause
