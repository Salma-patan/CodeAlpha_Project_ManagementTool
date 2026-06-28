@echo off
echo ============================================
echo   ⚡ ProjectFlow - Starting Application
echo ============================================
echo.
echo Starting Backend Server...
start "ProjectFlow Backend" cmd /k "cd /d %~dp0backend && npm install && npm start"

timeout /t 4 /nobreak >nul

echo Starting Frontend...
start "ProjectFlow Frontend" cmd /k "cd /d %~dp0frontend && npm install && npm run dev"

timeout /t 5 /nobreak >nul

echo.
echo ============================================
echo   App is running!
echo   Open browser: http://localhost:3000
echo ============================================
echo.
echo Demo Accounts:
echo   Admin:       admin@projectflow.com / admin123
echo   Team Leader: lead@projectflow.com  / lead123
echo   Member:      dev@projectflow.com   / dev123
echo   Client:      client@projectflow.com / client123
echo.
pause
