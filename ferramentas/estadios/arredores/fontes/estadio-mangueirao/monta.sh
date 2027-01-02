#!/bin/bash
# o chão do Mangueirão, das medidas daqui pro .json do repositório
#   bash ferramentas/estadios/arredores/fontes/estadio-mangueirao/monta.sh
D=$(cd "$(dirname "$0")" && pwd); PYTHONDONTWRITEBYTECODE=1 python3 "$D/man_chao.py" "$D/../../estadio-mangueirao.chao.json"
