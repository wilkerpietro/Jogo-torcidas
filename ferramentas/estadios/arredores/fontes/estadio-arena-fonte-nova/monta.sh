#!/bin/bash
# o chão e as casas da Fonte Nova, das medidas daqui pros .json do repositório, e a conferência
#   bash ferramentas/estadios/arredores/fontes/estadio-arena-fonte-nova/monta.sh
D=$(cd "$(dirname "$0")" && pwd); R=$(cd "$D/../../../../.." && pwd); T=$(mktemp -d); I=estadio-arena-fonte-nova; export PYTHONDONTWRITEBYTECODE=1
python3 "$D/fon_chao.py" "$D/../../$I.chao.json" && python3 "$D/fon_casas.py" "$T/casas.json" && cd "$R" && rm -f ferramentas/estadios/arredores/$I.casa_a_casa.json && python3 ferramentas/estadios/casas/gravar.py $I "$T/casas.json" "$T" && node ferramentas/estadios/casas/conferir.mjs $I 2>&1 | grep -v "^calçada" | cut -c1-240
