## A borda dos arredores fechada com cavaletes e grades (28/12/2026)

**O pedido.** Do dono, em 25/12: "todas as cenas terão cavaletes e grades que limitarão as cenas nas respectivas bordas pro jogador entender que dali não passa". Faltava nos arredores.

**Como ficou.** `ferramentas/estadios/borda.mjs` anda pelo contorno (`limite`) e, onde se pisa até a beira, põe a fila a 85 cm dela. Na boca de rua: barreira laranja e branca, cavalete e gradil, com a placa RUA FECHADA no meio. Na beira comprida: gradil com um
cavalete de placa a cada cinco. As peças são as de `cenario3d/js/pecas3d.js`. Vale sozinho pra todo estádio que tem `limite`; `semBorda: true` no ajuste desliga.

**Só mostra, não muda o andar**: a máscara já acabava no contorno.

**Conferido**: as 12 cenas dos sete estádios do padrão novo gravadas de novo, com 0 falha e caminho livre; no jogo, os sete com 0 falha (os clássicos e o Ceará em casa, só pelo caminho).
