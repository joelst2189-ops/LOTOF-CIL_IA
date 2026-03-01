@echo off
REM Script para abrir o LotoFacil Analysis System
REM Desenvolvido por Claude AI

echo ========================================
echo  LOTO-FACIL ANALYSIS SYSTEM
echo ========================================
echo.
echo Iniciando sistema...
echo.

REM Obter o diretorio do script
cd /d "%~dp0"

REM Verificar se node_modules existe
if not exist "node_modules" (
    echo Instalando dependencias...
    call npm install
    echo.
)

REM Iniciar o servidor de desenvolvimento
echo Iniciando servidor de desenvolvimento...
echo Acesse: http://localhost:5173
echo.
echo Pressione Ctrl+C para parar o servidor
echo.

call npm run dev

pause
