#!/bin/bash
# o chão do Beira-Rio, das medidas daqui pro .json do repositório
#   bash ferramentas/estadios/arredores/fontes/estadio-beira-rio/monta.sh
D=$(cd "$(dirname "$0")" && pwd); PYTHONDONTWRITEBYTECODE=1 python3 "$D/bei_chao.py" "$D/../../estadio-beira-rio.chao.json"
