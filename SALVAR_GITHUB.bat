@echo off
echo ===========================================
echo   SALVANDO ALTERACOES NO GITHUB - RAFAEL
echo ===========================================

echo.
echo 1. Preparando arquivos...
git add .

echo.
echo 2. Criando ponto de salvamento...
set /p msg="O que voce mudou hoje? "
git commit -m "%msg%"

echo.
echo 3. Enviando para a nuvem (GitHub)...
git push

echo.
echo ===========================================
echo   TUDO PRONTO! SEU CODIGO ESTA SEGURO.
echo ===========================================
pause