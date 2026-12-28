#!/bin/bash
# o chão do Fonte Nova, das medidas daqui pro .json do repositório
#   bash ferramentas/estadios/arredores/fontes/estadio-arena-fonte-nova/monta.sh
D=$(cd "$(dirname "$0")" && pwd); PYTHONDONTWRITEBYTECODE=1 python3 "$D/fon_chao.py" "$D/../../estadio-arena-fonte-nova.chao.json"
