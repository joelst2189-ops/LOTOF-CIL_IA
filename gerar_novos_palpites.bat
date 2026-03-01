@echo off
REM Script para gerar novos palpites da Lotofacil
REM Este script executa o gerador Python e salva os resultados

echo ========================================
echo  GERADOR DE PALPITES LOTOFACIL
echo ========================================
echo.

REM Obter o diretorio do script
cd /d "%~dp0"

REM Verificar se Python esta instalado
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERRO: Python nao foi encontrado!
    echo Certifique-se de ter Python instalado e adicionado ao PATH
    pause
    exit /b 1
)

echo Gerando 10 palpites com analise estatistica...
echo Aguarde...
echo.

REM Executar o gerador de palpites
python gerador_palpites.py

echo.
echo ========================================
echo Palpites gerados com sucesso!
echo.
echo Os dados foram salvos em:
echo - JSON: src\services\palpites.json
echo.
echo Proximas etapas:
echo 1. Abra o navegador em http://localhost:5173
echo 2. Clique em "Palpites Recomendados" no menu
echo 3. Copie os numeros que deseja jogar
echo.
pause
