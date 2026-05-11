@echo off
chcp 65001 >nul
title Pruebas Backend - Selenium
echo.
echo ========================================================
echo        EJECUTANDO PRUEBAS DEL BACKEND
echo ========================================================
echo.

cd /d "%~dp0.."

echo Verificando que el servidor este corriendo...
curl -s http://localhost:3001/ >nul 2>&1
if errorlevel 1 (
    echo [ERROR] El servidor no esta corriendo
    echo    Ejecuta: scripts\START.bat
    echo.
    pause
    exit /b 1
)

echo [OK] Servidor detectado
echo.
echo Ejecutando pruebas...
echo.

cd backend
node tests/test.js

echo.
echo ========================================================
echo Presiona cualquier tecla para salir...
pause >nul