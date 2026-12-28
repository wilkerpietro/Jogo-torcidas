#!/bin/bash
# o chão do Nilton Santos, das medidas daqui pro .json do repositório
#   bash ferramentas/estadios/arredores/fontes/estadio-nilton-santos/monta.sh
D=$(cd "$(dirname "$0")" && pwd); PYTHONDONTWRITEBYTECODE=1 python3 "$D/nil_chao.py" "$D/../../estadio-nilton-santos.chao.json"
