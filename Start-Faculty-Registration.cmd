@echo off
setlocal
cd /d "%~dp0"
where java.exe >nul 2>nul
if errorlevel 1 (
  echo Install Java 17 or later and make sure java is on PATH, then run this file again.
  pause
  exit /b 1
)
echo Open http://localhost:8080 after the console shows Started Application.
echo Keep this window open. Press Ctrl+C to stop the application.
java -jar "app\faculty-registration.jar" --spring.profiles.active=demo
if errorlevel 1 pause
