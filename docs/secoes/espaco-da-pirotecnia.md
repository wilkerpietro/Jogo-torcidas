## O espaço da pirotecnia em cada estádio (28/12/2026)

**O pedido do dono.** "Cada estádio precisa dedicar um espaço pra pirotecnia pra cada escalão da torcida da casa e pra visitante." O pedido detalhado, da sessão dos modelos, está em `pedido-espaco-da-pirotecnia.md`.

**O que mudou.** As 102 cenas de dentro têm `pirotecnia`, com os seis setores (`mandante1..3`, `visitante1..3`), cada um com `de`, `ate`, `dir` e, onde há cobertura ou anel em cima, `teto` em metros.
No chão do modelo aparece um tapete escuro de borracha com três caixas de areia, sem letreiro.

**A regra** (`ferramentas/estadios/pirotecnia.mjs`, sem nenhum estádio acertado à mão)
- Procura, em volta do campo, a linha reta mais perto do meio do setor: 20, 16 ou 12 m na casa; 14, 11 ou 8 m em cada visitante; 2 m ou mais entre uma e outra.
- Não aceita lugar em cima de gol, banco, túnel, bloco, posto da PM, degrau ou alambrado, nem na frente da torcida da casa.
- Placa, tapete, maca e câmera são peças soltas: quando não há outro lugar, a que está ali sai da cena.
- Prefere as visitantes lado a lado; uma atrás da outra só quando não cabe.
- A ficha pode mandar no lugar com `pirotecnia: { setor: [u, v, comprimento, rumo] }`. Nenhuma precisou.

**Decisões minhas**
- **Atrás da grade em parte dos estádios.** Onde há pista ou geral larga entre a grade e a arquibancada, o gramado fica a mais de 14 m da faixa. Ali o espaço fica inteiro na pista, do lado de fora da grade.
- **Beira muito estreita.** Vila Belmiro, Zinho de Oliveira e Joaquim Portugal têm cerca de 1 m a 1,5 m livre: o tapete sai mais fino, e em parte passa da ponta do setor.
- **Estádio de dois clubes** (Castelão, Mangueirão, Maracanã): a imagem é uma só pras variantes, então o chão mostra a soma dos espaços de todas. Uma variante aproveita os lugares da outra sempre que serve.

**Consertado junto.** As variantes do Castelão (Ceará em casa e os dois clássicos) ainda tinham a máscara e a escala da imagem antiga; foram refeitas.

**Pra quem mexer na ficha depois.** `MARCAS=1` refaz os marcadores sem a imagem; se o espaço mudar de lugar, o `assar.js` avisa que a imagem precisa ser assada de novo, porque o tapete é desenhado nela.
