@echo off
echo Iniciando LotoFacil...
start "" "http://localhost:5173"
echo Pressione CTRL+C para parar o servidor.
npm run dev
pause
