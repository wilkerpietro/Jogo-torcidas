#!/bin/bash
# o chão e as casas do Allianz Parque, das medidas daqui pros .json do repositório, e a conferência
#   bash ferramentas/estadios/arredores/fontes/estadio-allianz-parque/monta.sh
D=$(cd "$(dirname "$0")" && pwd); R=$(cd "$D/../../../../.." && pwd); T=$(mktemp -d); I=estadio-allianz-parque; export PYTHONDONTWRITEBYTECODE=1
python3 "$D/all_chao.py" "$D/../../$I.chao.json" && python3 "$D/all_casas.py" "$T/casas.json" && cd "$R" && rm -f ferramentas/estadios/arredores/$I.casa_a_casa.json && python3 ferramentas/estadios/casas/gravar.py $I "$T/casas.json" "$T" && node ferramentas/estadios/casas/conferir.mjs $I 2>&1 | grep -v "^calçada" | cut -c1-240
