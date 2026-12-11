@echo off
chcp 65001 >nul
title VALSHOP - Valorant Daily Store Checker
echo Starting VALSHOP local web server...
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1" -OpenBrowser
pause
