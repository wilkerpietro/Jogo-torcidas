#!/bin/bash
# troca o carimbo ?v=XXXXXXXXXX em todos os arquivos que o usam (o navegador larga a versão velha). Só quem junta os ramos roda isto.
cd "$(dirname "$0")/.." || exit 1
velho=$(grep -o 'jogo2d.js?v=[0-9a-f]\{10\}' cenario3d/jogo.html | head -1 | cut -d= -f2); novo=$(head -c 64 /dev/urandom | sha1sum | cut -c1-10)
[ -z "$velho" ] && { echo "carimbo não achado"; exit 1; }
git ls-files '*.html' '*.js' '*.css' | xargs grep -l "$velho" | xargs sed -i "s/$velho/$novo/g"; echo "$velho -> $novo"
