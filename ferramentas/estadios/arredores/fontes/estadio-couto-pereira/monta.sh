#!/bin/bash
# o chão do Couto Pereira, das medidas daqui pro .json do repositório
#   bash ferramentas/estadios/arredores/fontes/estadio-couto-pereira/monta.sh
D=$(cd "$(dirname "$0")" && pwd); PYTHONDONTWRITEBYTECODE=1 python3 "$D/cou_chao.py" "$D/../../estadio-couto-pereira.chao.json"
