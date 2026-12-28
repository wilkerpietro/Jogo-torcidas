#!/bin/bash
# o chão do Arena MRV, das medidas daqui pro .json do repositório
#   bash ferramentas/estadios/arredores/fontes/estadio-arena-mrv/monta.sh
D=$(cd "$(dirname "$0")" && pwd); PYTHONDONTWRITEBYTECODE=1 python3 "$D/mrv_chao.py" "$D/../../estadio-arena-mrv.chao.json"
