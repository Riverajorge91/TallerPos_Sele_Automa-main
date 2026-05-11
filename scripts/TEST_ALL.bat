@echo off
chcp 65001 >nul
title Pruebas Completas - Selenium
echo.
echo ========================================================
echo        EJECUTANDO TODAS LAS PRUEBAS (Backend + Frontend)
echo ========================================================
echo.

cd /d "%~dp0.."

echo Verificando servidores...
echo.

echo [1/2] Verificando Backend (localhost:3001)...
curl -s http://localhost:3001/ >nul 2>&1
if errorlevel 1 (
    echo [ERROR] El backend no esta corriendo
    echo    Ejecuta: scripts\START.bat
    echo.
    pause
    exit /b 1
)
echo [OK] Backend corriendo

echo.
echo [2/2] Verificando Frontend (localhost:5173)...
curl -s http://localhost:5173/ >nul 2>&1
if errorlevel 1 (
    echo [ERROR] El frontend no esta corriendo
    echo    Ejecuta: scripts\START.bat
    echo.
    pause
    exit /b 1
)
echo [OK] Frontend corriendo

echo.
echo ========================================================
echo.
echo INICIANDO PRUEBAS DEL BACKEND...
echo ========================================================
echo.

cd backend
call node tests/test.js

if errorlevel 1 (
    echo.
    echo ========================================================
    echo [ERROR] PRUEBAS DEL BACKEND FALLARON
    echo ========================================================
    goto :error
)

echo.
echo ========================================================
echo.
echo INICIANDO PRUEBAS DEL FRONTEND...
echo ========================================================
echo.

cd ../frontend
call node tests/test.mjs

if errorlevel 1 (
    echo.
    echo ========================================================
    echo [ERROR] PRUEBAS DEL FRONTEND FALLARON
    echo ========================================================
    goto :error
)

echo.
echo ========================================================
echo.
echo TODAS LAS PRUEBAS COMPLETADAS EXITOSAMENTE
echo.
pause
exit /b 0

:error
echo.
echo ========================================================
echo.
echo ALGUNAS PRUEBAS FALLARON
echo.
pause
exit /b 1