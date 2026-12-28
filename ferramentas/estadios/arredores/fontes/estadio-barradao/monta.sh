#!/bin/bash
# o chão do Barradão, das medidas daqui pro .json do repositório
#   bash ferramentas/estadios/arredores/fontes/estadio-barradao/monta.sh
D=$(cd "$(dirname "$0")" && pwd); PYTHONDONTWRITEBYTECODE=1 python3 "$D/bar_chao.py" "$D/../../estadio-barradao.chao.json"
