@echo off
REM Startet die Werbevideo-App lokal auf diesem PC (braucht Python).
cd /d "%~dp0"
start "" http://localhost:8080/index.html
python -m http.server 8080
