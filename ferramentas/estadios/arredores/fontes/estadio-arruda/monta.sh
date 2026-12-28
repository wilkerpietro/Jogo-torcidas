#!/bin/bash
# o chão do Arruda, das medidas daqui pro .json do repositório
#   bash ferramentas/estadios/arredores/fontes/estadio-arruda/monta.sh
D=$(cd "$(dirname "$0")" && pwd); PYTHONDONTWRITEBYTECODE=1 python3 "$D/arr_chao.py" "$D/../../estadio-arruda.chao.json"
