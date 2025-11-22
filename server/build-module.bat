@echo off
echo Building Nakama Tic-Tac-Toe module...

cd modules

if not exist "node_modules" (
    echo Installing dependencies...
    call npm install
)

if not exist "..\build" mkdir ..\build

echo Compiling TypeScript...
call npx esbuild main.ts --bundle --outfile=..\build\index.js --format=iife --global-name=InitModule

if %errorlevel% equ 0 (
    echo Build successful! Module created at build\index.js
) else (
    echo Build failed!
    exit /b 1
)

