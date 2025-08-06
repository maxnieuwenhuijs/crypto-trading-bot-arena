@echo off
echo Crypto Trading Bot - Log Viewer
echo ==============================
echo.

if not exist logs (
    echo No logs directory found!
    pause
    exit /b
)

echo Available log files:
echo.
dir /b logs\*.log 2>nul
if errorlevel 1 (
    echo No log files found!
    pause
    exit /b
)

echo.
echo Enter the log filename to view (or press Enter for latest):
set /p logfile=

if "%logfile%"=="" (
    for /f "delims=" %%i in ('dir /b /o-d logs\*.log 2^>nul') do (
        set logfile=%%i
        goto :found
    )
)

:found
if exist "logs\%logfile%" (
    echo.
    echo Viewing: logs\%logfile%
    echo Press Ctrl+C to stop
    echo ==============================
    powershell -command "Get-Content 'logs\%logfile%' -Wait"
) else (
    echo File not found: logs\%logfile%
    pause
)