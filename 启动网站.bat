@echo off
chcp 65001 >nul
title LeTianArt - Homepage
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found. Opening the static homepage directly...
  start "" "%~dp0index.html"
  exit /b 0
)

node "server.mjs" --open
if errorlevel 1 pause
