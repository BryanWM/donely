# Abre o DONELY no Windows sem WSL: instala as dependências na primeira vez, sobe o app (npm start) e abre o navegador.
# É o que o atalho executa (veja scripts\criar-atalho.ps1). Fecha sozinho quando o app é desligado.
param([string]$NodeDir)
$ErrorActionPreference = 'Stop'
if ($NodeDir) { $env:Path = "$NodeDir;$env:Path" }

function NoAr([int]$porta) {
  $c = New-Object System.Net.Sockets.TcpClient
  try { $c.Connect('127.0.0.1', $porta); return $true } catch { return $false } finally { $c.Close() }
}

# já está rodando (5173: npm run dev; 3333: npm start): só abre o navegador
foreach ($porta in 5173, 3333) {
  if (NoAr $porta) { Start-Process "http://localhost:$porta"; exit }
}

try {
  Set-Location (Join-Path (Split-Path $PSScriptRoot) 'app')
  if (-not (Test-Path node_modules)) {
    Write-Host 'Primeira vez: instalando as dependências...'
    npm.cmd install
    if ($LASTEXITCODE) { throw 'npm install falhou.' }
  }
  $env:PORT = '3333'
  $env:DONELY_PGID = $PID # liga o botão Desligar; no Windows o servidor só encerra a si mesmo, e esta janela fecha junto
  Write-Host 'Subindo o DONELY...'
  $app = Start-Process npm.cmd -ArgumentList 'start' -NoNewWindow -PassThru
  while (-not (NoAr 3333)) {
    if ($app.HasExited) { throw 'O DONELY não subiu. Veja o erro acima.' }
    Start-Sleep -Milliseconds 500
  }
  Start-Process 'http://localhost:3333'
  $app.WaitForExit()
} catch {
  Write-Host $_.Exception.Message
  Read-Host 'Aperte Enter para fechar'
}
