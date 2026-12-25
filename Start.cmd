@echo off
setlocal
cd /d "%~dp0"
set "JDKBIN="
if exist "%ProgramFiles%\Java\jdk-25.0.5.1\bin\javac.exe" set "JDKBIN=%ProgramFiles%\Java\jdk-25.0.5.1\bin\"
echo Starting the Aditya University student demo...
"%JDKBIN%javac.exe" -encoding UTF-8 -cp ".;*" Portal.java
if errorlevel 1 goto failed
"%JDKBIN%java.exe" -Dportal.open=true -cp ".;*" Portal
if not errorlevel 1 exit /b
:failed
echo Check that JDK 21 or newer is installed and the portal is not already running.
pause
