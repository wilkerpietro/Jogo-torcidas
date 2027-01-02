#!/bin/bash
# troca o carimbo ?v=XXXXXXXXXX em todos os arquivos que o usam (o navegador larga a versão velha). Só quem junta os ramos roda isto.
# Troca QUALQUER carimbo, não só o do jogo.html: depois de juntar ramos sobram carimbos de cada um, e o mesmo módulo pedido com dois
# carimbos vira dois módulos. Em 29/12/2026 a briga3d.js carregou duas vezes assim, e a segunda ficou com os bonecos da primeira: ninguém aparecia.
cd "$(dirname "$0")/.." || exit 1
velho=$(grep -o 'jogo2d.js?v=[0-9a-f]\{10\}' cenario3d/jogo.html | head -1 | cut -d= -f2); novo=$(head -c 64 /dev/urandom | sha1sum | cut -c1-10)
[ -z "$velho" ] && { echo "carimbo não achado"; exit 1; }
git ls-files '*.html' '*.js' '*.css' | xargs grep -lE '\?v=[0-9a-f]{10}' | xargs sed -i -E "s/\?v=[0-9a-f]{10}/?v=$novo/g"; echo "$velho -> $novo"
