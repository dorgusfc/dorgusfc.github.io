@echo off
schtasks /Create /TN "Dorgus FC" /TR "\"%~dp0atualizar.bat\"" /SC HOURLY /MO 2 /F
pause
