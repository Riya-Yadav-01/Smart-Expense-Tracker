@echo off
title Reset PostgreSQL Password
color 0C

REM Find PostgreSQL version
set "PG_VER="
set "PG_BIN="
set "PG_DATA="
for %%v in (17 16 15 14) do (
  if exist "C:\Program Files\PostgreSQL\%%v\bin\psql.exe" (
    set "PG_VER=%%v"
    set "PG_BIN=C:\Program Files\PostgreSQL\%%v\bin"
    set "PG_DATA=C:\Program Files\PostgreSQL\%%v\data"
  )
)

if "%PG_BIN%"=="" (
  echo [ERROR] PostgreSQL not found!
  pause
  exit /b 1
)

echo [OK] Found PostgreSQL %PG_VER%
echo.
echo This will reset your PostgreSQL password to: postgres123
echo.

REM Step 1: Backup pg_hba.conf
copy "%PG_DATA%\pg_hba.conf" "%PG_DATA%\pg_hba.conf.backup" >nul
echo [1/5] Backed up pg_hba.conf

REM Step 2: Replace scram-sha-256 and md5 with trust
powershell -Command "(Get-Content '%PG_DATA%\pg_hba.conf') -replace 'scram-sha-256','trust' -replace 'md5','trust' | Set-Content '%PG_DATA%\pg_hba.conf'"
echo [2/5] Set pg_hba.conf to trust mode

REM Step 3: Restart PostgreSQL service
echo [3/5] Restarting PostgreSQL service...
net stop postgresql-x64-%PG_VER% >nul 2>&1
net stop postgresql-%PG_VER% >nul 2>&1
timeout /t 3 >nul
net start postgresql-x64-%PG_VER% >nul 2>&1
net start postgresql-%PG_VER% >nul 2>&1
timeout /t 3 >nul
echo [3/5] PostgreSQL restarted

REM Step 4: Change password
echo [4/5] Setting password to postgres123...
"%PG_BIN%\psql.exe" -U postgres -c "ALTER USER postgres PASSWORD 'postgres123';"
if errorlevel 1 (
  echo [ERROR] Could not change password. Restoring original config...
  copy "%PG_DATA%\pg_hba.conf.backup" "%PG_DATA%\pg_hba.conf" >nul
  net stop postgresql-x64-%PG_VER% >nul 2>&1
  net start postgresql-x64-%PG_VER% >nul 2>&1
  pause
  exit /b 1
)

REM Step 5: Restore original config
powershell -Command "(Get-Content '%PG_DATA%\pg_hba.conf') -replace 'trust','scram-sha-256' | Set-Content '%PG_DATA%\pg_hba.conf'"
echo [5/5] Restored pg_hba.conf

REM Restart again with proper auth
net stop postgresql-x64-%PG_VER% >nul 2>&1
net stop postgresql-%PG_VER% >nul 2>&1
timeout /t 3 >nul
net start postgresql-x64-%PG_VER% >nul 2>&1
net start postgresql-%PG_VER% >nul 2>&1
timeout /t 2 >nul

echo.
echo ================================
echo  Password changed to: postgres123
echo  Now run setup-database.bat
echo ================================
echo.
pause
