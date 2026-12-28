#!/bin/bash
# o chão do Neo Química Arena, das medidas daqui pro .json do repositório
#   bash ferramentas/estadios/arredores/fontes/estadio-neo-quimica-arena/monta.sh
D=$(cd "$(dirname "$0")" && pwd); PYTHONDONTWRITEBYTECODE=1 python3 "$D/neo_chao.py" "$D/../../estadio-neo-quimica-arena.chao.json"
