@echo off
rem Local start: DB + API (8000) + web (3000)
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0dev\start.ps1"
pause
