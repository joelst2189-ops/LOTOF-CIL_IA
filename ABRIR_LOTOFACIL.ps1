# Script PowerShell para abrir o LotoFacil Analysis System
# Desenvolvido por Claude AI

Clear-Host

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  LOTO-FACIL ANALYSIS SYSTEM" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Obter o diretorio do script
$scriptPath = Split-Path -Parent -Path $MyInvocation.MyCommand.Definition
Set-Location $scriptPath

Write-Host "Caminho: $scriptPath" -ForegroundColor Green
Write-Host ""

# Verificar se node_modules existe
if (-not (Test-Path "node_modules")) {
    Write-Host "Instalando dependencias..." -ForegroundColor Yellow
    npm install
    Write-Host ""
}

Write-Host "Iniciando servidor de desenvolvimento..." -ForegroundColor Green
Write-Host "Acesse: http://localhost:5173" -ForegroundColor Cyan
Write-Host ""
Write-Host "Aguarde alguns segundos para o servidor iniciar..." -ForegroundColor Yellow
Write-Host ""

# Iniciar o servidor
npm run dev

# Aguardar antes de fechar
Read-Host "Pressione Enter para fechar"
