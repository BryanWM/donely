# Cria o atalho DONELY na área de trabalho do Windows (Node instalado no próprio Windows, sem WSL). Rode uma vez:
#   powershell -ExecutionPolicy Bypass -File scripts\criar-atalho.ps1
# O atalho executa scripts\iniciar.ps1, que sobe o app e abre o navegador.
# Este arquivo precisa do BOM: sem ele, o PowerShell 5.1 lê os acentos errado.
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false # quem lê a saída é o servidor, em UTF-8
try {
  $raiz = Split-Path $PSScriptRoot
  # o ícone abre sem o PATH do terminal: leva junto a pasta do Node que está em uso
  $nodeDir = Split-Path (node -p process.execPath)
  $destino = Join-Path ([Environment]::GetFolderPath('Desktop')) 'DONELY.lnk'
  $s = (New-Object -ComObject WScript.Shell).CreateShortcut($destino)
  $s.TargetPath = "$env:WINDIR\System32\WindowsPowerShell\v1.0\powershell.exe"
  $s.Arguments = "-NoProfile -ExecutionPolicy Bypass -File `"$raiz\scripts\iniciar.ps1`" `"$nodeDir`""
  $s.IconLocation = "$raiz\brand\png\donely-icone.ico"
  $s.Description = 'Abrir o DONELY'
  $s.WindowStyle = 7 # a janela de logs abre minimizada
  $s.Save()
  Write-Output "Atalho criado: $destino"
} catch {
  [Console]::Error.WriteLine($_.Exception.Message)
  exit 1
}
