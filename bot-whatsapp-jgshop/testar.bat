@echo off
chcp 65001 >nul
title Teste do Bot - JG Shop
cd /d "%~dp0"
if not exist "node_modules" call npm install
node bot.js --teste
pause
