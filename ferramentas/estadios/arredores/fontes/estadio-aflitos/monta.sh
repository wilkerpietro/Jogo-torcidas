#!/bin/bash
# o chão do estádio dos Aflitos, das medidas daqui pro .json do repositório
#   bash ferramentas/estadios/arredores/fontes/estadio-aflitos/monta.sh
D=$(cd "$(dirname "$0")" && pwd); PYTHONDONTWRITEBYTECODE=1 python3 "$D/afl_chao.py" "$D/../../estadio-aflitos.chao.json"
