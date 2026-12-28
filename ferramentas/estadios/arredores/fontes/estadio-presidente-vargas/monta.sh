#!/bin/bash
# as fichas das casas e o chão do Presidente Vargas, das medidas daqui pros .json do repositório, e a conferência
#   FOTOS=<arquivo de fotos das casas, fora do repositório> bash ferramentas/estadios/arredores/fontes/estadio-presidente-vargas/monta.sh
D=$(cd "$(dirname "$0")" && pwd); R=$(cd "$D/../../../../.." && pwd); T=$(mktemp -d); I=estadio-presidente-vargas; cd "$D" && PYTHONDONTWRITEBYTECODE=1 python3 -c "
import pv_md, pv_cs, pv_pn, pv_quarteirao, pv_ex
from pv_lib import grava; grava('$T/casas.json')" && PYTHONDONTWRITEBYTECODE=1 python3 pv_chao.py "$R/ferramentas/estadios/arredores/$I.chao.json" "$T/casas.json" "$R/ferramentas/estadios/arredores/$I.osm.mjs" | tail -3 && cd "$R" && python3 ferramentas/estadios/casas/gravar.py $I "$T/casas.json" "${FOTOS:-$T}" && node ferramentas/estadios/casas/conferir.mjs $I 2>&1 | grep -v "^calçada" | cut -c1-240
