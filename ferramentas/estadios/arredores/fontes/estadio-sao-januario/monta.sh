#!/bin/bash
# o chão do São Januário, das medidas daqui pro .json do repositório
#   bash ferramentas/estadios/arredores/fontes/estadio-sao-januario/monta.sh
D=$(cd "$(dirname "$0")" && pwd); PYTHONDONTWRITEBYTECODE=1 python3 "$D/jan_chao.py" "$D/../../estadio-sao-januario.chao.json"
