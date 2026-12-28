#!/bin/bash
# o chão do Morumbi, das medidas daqui pro .json do repositório
#   bash ferramentas/estadios/arredores/fontes/estadio-morumbi/monta.sh
D=$(cd "$(dirname "$0")" && pwd); PYTHONDONTWRITEBYTECODE=1 python3 "$D/mor_chao.py" "$D/../../estadio-morumbi.chao.json"
