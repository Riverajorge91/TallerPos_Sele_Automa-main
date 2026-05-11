@echo off
chcp 65001 >nul
title Taller - Gestion de Usuarios

set "PROJECT_DIR=%~dp0.."

echo ========================================================
echo        INICIANDO SERVIDORES (Backend + Frontend)
echo ========================================================
echo.

cd /d "%PROJECT_DIR%"

echo [1/2] Iniciando Backend...
start /b cmd /c "cd backend && npm start"

timeout /nobreak /t 3 > nul

echo [2/2] Iniciando Frontend...
start /b cmd /c "cd frontend && npm run dev"

timeout /nobreak /t 6 > nul

echo.
echo ========================================================
echo === SERVIDORES INICIADOS ===
echo.
echo   Backend:  http://localhost:3001
echo   Frontend: http://localhost:5173
echo.
echo Abriendo navegador...
start http://localhost:5173
echo.
echo Los servidores estan corriendo en segundo plano.
echo Cierra esta ventana para detener los servidores.
pause