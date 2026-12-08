@echo off
chcp 65001 >nul
title Bot de Reunioes - JG Shop
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo.
  echo  [ERRO] O Node.js nao esta instalado. Veja o passo 1 do LEIA-ME.md
  echo.
  pause
  exit /b
)

if not exist "node_modules" (
  echo Instalando o bot pela primeira vez, aguarde alguns minutos...
  call npm install
)

:inicio
node bot.js
echo.
echo O bot parou. Ligando de novo em 15 segundos... (feche esta janela para desligar de vez)
timeout /t 15 >nul
goto inicio
