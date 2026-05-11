@echo off
chcp 65001 >nul
title Pruebas Frontend - Selenium
echo.
echo ========================================================
echo        EJECUTANDO PRUEBAS DEL FRONTEND
echo ========================================================
echo.

cd /d "%~dp0.."

echo Verificando que el frontend este corriendo...
curl -s http://localhost:5173/ >nul 2>&1
if errorlevel 1 (
    echo [ERROR] El frontend no esta corriendo
    echo    Ejecuta: scripts\START.bat
    echo.
    pause
    exit /b 1
)

echo [OK] Frontend detectado
echo.
echo Ejecutando pruebas...
echo.

cd frontend
node tests/test.mjs

echo.
echo ========================================================
echo Presiona cualquier tecla para salir...
pause >nul