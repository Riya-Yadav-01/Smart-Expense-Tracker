@echo off
title Database Setup
color 0A

set "PGPASSWORD=postgres123"

REM Find PostgreSQL bin folder
set "PG_BIN="
for %%v in (17 16 15 14) do (
  if exist "C:\Program Files\PostgreSQL\%%v\bin\psql.exe" (
    set "PG_BIN=C:\Program Files\PostgreSQL\%%v\bin"
  )
)

if "%PG_BIN%"=="" (
  echo [ERROR] PostgreSQL not found!
  pause
  exit /b 1
)

echo [OK] Found PostgreSQL at: %PG_BIN%
echo.

echo [1/2] Creating database...
"%PG_BIN%\psql.exe" -U postgres -c "CREATE DATABASE expense_tracker;"
echo      (already exists = that is fine, keep going)
echo.

echo [2/2] Creating tables...
"%PG_BIN%\psql.exe" -U postgres -d expense_tracker -f "%~dp0backend\src\db\schema.sql"

if errorlevel 1 (
  echo.
  echo [ERROR] Something went wrong. See message above.
) else (
  echo.
  echo ================================
  echo  SUCCESS! Database is ready.
  echo ================================
)

echo.
pause
