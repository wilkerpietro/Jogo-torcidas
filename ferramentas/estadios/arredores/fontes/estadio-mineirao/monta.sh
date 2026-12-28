#!/bin/bash
# o chão do Mineirão, das medidas daqui pro .json do repositório
#   bash ferramentas/estadios/arredores/fontes/estadio-mineirao/monta.sh
D=$(cd "$(dirname "$0")" && pwd); PYTHONDONTWRITEBYTECODE=1 python3 "$D/min_chao.py" "$D/../../estadio-mineirao.chao.json"
