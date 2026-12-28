#!/bin/bash
# publica3d.sh <pasta do publicar3d.js>: põe as cenas leves no jogo (ferramentas/blender/publicar.py). A foto de cima é a que os arredores já têm: não se grava outra
set -e; cd "$(dirname "$0")/../.."; T=$(mktemp -d)
for j in "$1"/estadio_*.json; do n=$(basename "$j" .json); cp "$j" "$T/arr3d_$n.json"; cp "$1/$n.glb" "$T/arr3d_$n.glb"; python3 -I -c "from PIL import Image; import sys; Image.new('RGB', (8, 8)).save(sys.argv[1])" "$T/arr3d_$n.png"; done
python3 ferramentas/blender/publicar.py "$T"
for j in "$T"/arr3d_*.json; do n=$(basename "$j" .json); rm "cenario3d/img/cenas/$n.webp"; sed -i "s#img/cenas/$n.webp#img/cenas/arredores_${n#arr3d_}.webp#g" cenario3d/dados/cenas_blender.js; done
rm -r "$T"
