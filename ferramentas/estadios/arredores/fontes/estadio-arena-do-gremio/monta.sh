#!/bin/bash
# o chão do Arena do Grêmio, das medidas daqui pro .json do repositório
#   bash ferramentas/estadios/arredores/fontes/estadio-arena-do-gremio/monta.sh
D=$(cd "$(dirname "$0")" && pwd); PYTHONDONTWRITEBYTECODE=1 python3 "$D/gre_chao.py" "$D/../../estadio-arena-do-gremio.chao.json"
