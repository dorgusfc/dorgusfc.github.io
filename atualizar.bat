@echo off
cd /d "%~dp0"
python coletar.py %* >> atualizar.log 2>&1
