@echo off
schtasks /Create /TN "Dorgus FC" /TR "conhost.exe --headless \"%~dp0atualizar.bat\" --publicar" /SC HOURLY /MO 1 /F
pause
