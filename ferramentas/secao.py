#!/usr/bin/env python3
"""Põe seções novas no diário (docs/DECISOES.md), antes do "## Descartado": python3 ferramentas/secao.py docs/secoes/<arquivo>.md ...
Cada arquivo é uma seção, começando com "## "; a que já está no diário (mesmo título) não entra de novo. Depois:
python3 ferramentas/gerar_desenvolvimento.py. (As sessões de trabalho deixam a delas em docs/secoes/; quem junta os ramos roda isto.)"""
import os, sys
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'DECISOES.md'); MARCA = '## Descartado (decisão do dono, 17/08/2026)'
t = open(P, encoding='utf-8').read(); assert MARCA in t
for a in sys.argv[1:]:
    s = open(a, encoding='utf-8').read().strip() + '\n\n'; assert s.startswith('## '), a + ': a seção tem de começar com "## "'; titulo = s.split('\n')[0]
    if titulo in t: print('já está:', titulo); continue
    t = t.replace(MARCA, s + MARCA, 1); print('posta:', titulo)
open(P, 'w', encoding='utf-8').write(t)
