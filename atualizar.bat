@echo off
setlocal
cd /d "%~dp0" || exit /b 1
if not "%~1"=="" if not "%~1"=="--publicar" goto uso
if not "%~2"=="" goto uso
echo [%date% %time%] Iniciando coleta %~1 >> atualizar.log
python coletar.py %~1 >> atualizar.log 2>&1
set "resultado=%errorlevel%"
echo [%date% %time%] Codigo de saida %resultado% >> atualizar.log
exit /b %resultado%

:uso
echo Use: atualizar.bat  ou  atualizar.bat --publicar
exit /b 2
