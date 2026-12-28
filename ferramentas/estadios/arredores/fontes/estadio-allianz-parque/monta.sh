#!/bin/bash
# o chão do Allianz Parque, das medidas daqui pro .json do repositório
#   bash ferramentas/estadios/arredores/fontes/estadio-allianz-parque/monta.sh
D=$(cd "$(dirname "$0")" && pwd); PYTHONDONTWRITEBYTECODE=1 python3 "$D/all_chao.py" "$D/../../estadio-allianz-parque.chao.json"
