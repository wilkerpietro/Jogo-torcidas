#!/bin/bash
# as fichas das casas e o chão da Vila Belmiro, das medidas daqui pros .json do repositório, e a conferência
#   FOTOS=<arquivo de fotos das casas, fora do repositório> bash ferramentas/estadios/arredores/fontes/estadio-vila-belmiro/monta.sh
D=$(cd "$(dirname "$0")" && pwd); R=$(cd "$D/../../../../.." && pwd); T=$(mktemp -d); cd "$D" && PYTHONDONTWRITEBYTECODE=1 python3 -c "
import vila_dp, vila_ja, vila_pt, vila_ex, vila_ne, vila_cp
from vila_lib import grava; grava('$T/casas.json')" && PYTHONDONTWRITEBYTECODE=1 python3 vila_chao.py "$R/ferramentas/estadios/arredores/estadio-vila-belmiro.chao.json" | tail -1 && cd "$R" && python3 ferramentas/estadios/casas/gravar.py estadio-vila-belmiro "$T/casas.json" "${FOTOS:-$T}" && node ferramentas/estadios/casas/conferir.mjs estadio-vila-belmiro 2>&1 | grep -v "^calçada" | cut -c1-240
