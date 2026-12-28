#!/bin/bash
# o chão do Maracanã, das medidas daqui pro .json do repositório
#   bash ferramentas/estadios/arredores/fontes/estadio-maracana/monta.sh
D=$(cd "$(dirname "$0")" && pwd); PYTHONDONTWRITEBYTECODE=1 python3 "$D/mar_chao.py" "$D/../../estadio-maracana.chao.json"
