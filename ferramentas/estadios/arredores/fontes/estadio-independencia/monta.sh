#!/bin/bash
# o chão do Independência, das medidas daqui pro .json do repositório
#   bash ferramentas/estadios/arredores/fontes/estadio-independencia/monta.sh
D=$(cd "$(dirname "$0")" && pwd); PYTHONDONTWRITEBYTECODE=1 python3 "$D/ind_chao.py" "$D/../../estadio-independencia.chao.json"
