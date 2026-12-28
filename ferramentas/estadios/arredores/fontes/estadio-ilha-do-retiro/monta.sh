#!/bin/bash
# o chão do estádio da Ilha do Retiro, das medidas daqui pro .json do repositório
#   bash ferramentas/estadios/arredores/fontes/estadio-ilha-do-retiro/monta.sh
D=$(cd "$(dirname "$0")" && pwd); PYTHONDONTWRITEBYTECODE=1 python3 "$D/ilh_chao.py" "$D/../../estadio-ilha-do-retiro.chao.json"
