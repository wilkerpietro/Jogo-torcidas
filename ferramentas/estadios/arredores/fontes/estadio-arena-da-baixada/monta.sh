#!/bin/bash
# o chão do Arena da Baixada, das medidas daqui pro .json do repositório
#   bash ferramentas/estadios/arredores/fontes/estadio-arena-da-baixada/monta.sh
D=$(cd "$(dirname "$0")" && pwd); PYTHONDONTWRITEBYTECODE=1 python3 "$D/bai_chao.py" "$D/../../estadio-arena-da-baixada.chao.json"
