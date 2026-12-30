@echo off
setlocal
cd /d "%~dp0" || exit /b 1
if not "%~1"=="" (
  echo Use atualizar.bat sem argumentos. A coleta e apenas local.
  exit /b 2
)
echo [%date% %time%] Iniciando coleta local >> atualizar.log
python coletar.py >> atualizar.log 2>&1
set "resultado=%errorlevel%"
echo [%date% %time%] Codigo de saida %resultado% >> atualizar.log
exit /b %resultado%
