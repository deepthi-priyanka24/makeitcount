@echo off
echo Installing PLANWISE - Smart To-Do List...
echo.

echo Installing dependencies...
call npm install

if %errorlevel% neq 0 (
    echo Error installing dependencies. Please make sure Node.js is installed.
    pause
    exit /b 1
)

echo.
echo Installation complete!
echo.
echo To start the application, run: npm start
echo.
pause



