@echo off
echo ===========================================
echo       AVISO: LIMPANDO BAGUNCA DA IA
echo ===========================================
echo.
echo Isso vai apagar TODAS as mudancas feitas 
echo desde o seu ultimo salvamento no GitHub.
echo.
pause

echo Restaurando arquivos...
git checkout .

echo.
echo ===========================================
echo   CONCLUIDO! SEU CODIGO VOLTOU AO NORMAL.
echo ===========================================
pause