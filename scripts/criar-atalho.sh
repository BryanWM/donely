#!/usr/bin/env bash
# Cria o atalho DONELY na área de trabalho: a do Linux ou, no WSL, a do Windows. Rode uma vez:
#   bash scripts/criar-atalho.sh
# O atalho executa scripts/iniciar.sh, que sobe o app e abre o navegador.
# No Windows sem WSL, o equivalente é scripts/criar-atalho.ps1.
set -euo pipefail

RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
chmod +x "$RAIZ/scripts/iniciar.sh"

if [ -z "${WSL_DISTRO_NAME:-}" ]; then
  DESKTOP="$(xdg-user-dir DESKTOP 2>/dev/null || echo "$HOME/Desktop")"
  mkdir -p "$DESKTOP"
  ATALHO="$DESKTOP/DONELY.desktop"
  # o ícone abre sem o PATH do terminal: leva junto a pasta do Node que está em uso
  NODE_DIR="$(node -p 'path.dirname(process.execPath)')"
  # regras de escape do campo Exec (aspas, cifrão e crase com barra dupla; % dobrado)
  exec_arg() { printf '"%s"' "$(printf '%s' "$1" | sed -e 's/["$`]/\\\\&/g' -e 's/%/%%/g')"; }
  cat > "$ATALHO" <<DESKTOP_FILE
[Desktop Entry]
Type=Application
Name=DONELY
Comment=Abrir o DONELY
Exec=bash $(exec_arg "$RAIZ/scripts/iniciar.sh") $(exec_arg "$NODE_DIR")
Icon=$RAIZ/brand/png/donely-icone-512.png
Terminal=false
DESKTOP_FILE
  chmod +x "$ATALHO"
  # GNOME: sem isto, o primeiro clique pede "Permitir iniciar"
  gio set "$ATALHO" metadata::trusted true 2>/dev/null || true
  echo "Atalho criado: $ATALHO"
  exit 0
fi

command -v powershell.exe >/dev/null || { echo "Não achei o powershell.exe do Windows." >&2; exit 1; }
ps() { powershell.exe -NoProfile -Command "$1" | tr -d '\r'; }
DESKTOP="$(ps "[Environment]::GetFolderPath('Desktop')")"
PASTA_WIN="$(ps '$env:LOCALAPPDATA')\\DONELY"
PASTA="$(wslpath -u "$PASTA_WIN")"
mkdir -p "$PASTA"
cp "$RAIZ/brand/png/donely-icone.ico" "$PASTA/donely.ico"

# O atalho chama o wsl.exe, que roda o iniciar.sh nesta distro; a janela de logs abre minimizada.
ps "\$s = (New-Object -ComObject WScript.Shell).CreateShortcut('$DESKTOP\\DONELY.lnk');
\$s.TargetPath = \"\$env:WINDIR\\System32\\wsl.exe\";
\$s.Arguments = '-d $WSL_DISTRO_NAME -- bash \"$RAIZ/scripts/iniciar.sh\"';
\$s.IconLocation = '$PASTA_WIN\\donely.ico';
\$s.Description = 'Abrir o DONELY';
\$s.WindowStyle = 7;
\$s.Save()"

echo "Atalho criado: $DESKTOP\\DONELY.lnk"
