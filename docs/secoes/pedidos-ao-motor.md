# Pedidos abertos pra sessão do motor

Quem fizer, risca.

1. ~~FEITO~~ (motor-three-no-repositorio.md) **O Three.js vem de fora** (junção de 28/12/2026). 29 arquivos importam `cdn.jsdelivr.net/npm/three@0.160.0/...`, e há mais o `meshoptimizer` e o decodificador do Draco. Naquele dia o
   jsDelivr respondeu 403 (um desafio do Cloudflare) a metade dos pedidos da máquina de teste: sem ele, nenhuma cena de briga abre. Quem joga numa rede que cair no mesmo filtro fica sem
   o jogo. As licenças (MIT; Draco, Apache 2.0) deixam pôr os arquivos no repositório, em `js/lib/`, com a licença junto.
   (Os testes já não dependem disso: `ferramentas/cdn_local.mjs`.)
2. ~~FEITO~~ (motor-briga-que-nao-acaba.md) **A briga do Alfredo Jaconi que não acabou.** No grupo `cenas` do `testar.mjs`, uma vez em três: "estadio-alfredo-jaconi: não terminou em 7 minutos (29 × 19 de pé)". O estádio foi refeito em
   26/12. Repetir com várias sementes e ver se é gente que não se alcança (dois lances separados?) ou sorteio.
