## O Castelão torto e as cadeiras ruidosas (28/12/2026)

**Os pedidos do dono.** "O castelão está totalmente torto, veja a imagem e corrija, os setores de arquibancada não estão retos" e "o mineirão também tá ruidoso". A causa do ruído e a correção vieram da sessão dos modelos
(`pedido-cadeiras-sem-ruido.md`).

**Castelão**
- O contorno dos anéis vinha de medidas raio a raio nos prints de dentro, com o ruído delas: a lateral de cima fazia barriga no meio e um lado ficava até 8,7 m diferente do espelho dele.
- No satélite o estádio é liso e igual dos quatro lados. A frente do lance de cima, a viga do fundo e a fachada agora são superelipses ajustadas às mesmas medidas (`castLiso`, em `fichas.mjs`).
- Isso desfaz uma leitura de 22/12: "os cantos do lado sul são mais cheios que os do norte". O satélite não mostra essa diferença.
- As variantes (Ceará em casa e os dois clássicos) estavam com a máscara, a escala e os marcadores da imagem velha: por isso os marcadores apareciam fora do lugar.

**Cadeiras, em todos os estádios**
- O mosaico de dois tons parecidos vira a cor do meio com pouca variação; o de cores diferentes não muda.
- A cadeira não faz mais sombra própria, e a foto é tirada com o dobro do tamanho e reduzida.

**Mineirão**
- No canto noroeste (e no sudoeste, igual), o fundo do lance atrás do gol recuava 11 m de uma vez e espremia as fileiras. O lance agora vai inteiro até a divisa, e os camarotes começam onde ele acaba.
- A beira do gramado e a frente dos camarotes perderam o tremido de uns 30 cm da leitura do mapa.

**Defeito achado no caminho.** As peças ganharam textura de desgaste, que carrega por fora: o primeiro estádio de cada lote era fotografado antes dela e saía com guarda-sol, barraca e túnel pretos. O `assar.js` agora espera.

**Pros arredores.** As cenas de fora do Castelão e do Mineirão precisam ser regravadas: o contorno mudou. A espera da textura e o dobro do tamanho estão só na foto de dentro (`window.assar`); a de fora (`window.assarArredores`)
tem o mesmo risco das peças pretas, e a função `texturasProntas` serve pra ela.

**Conferido.** As 102 imagens foram assadas de novo e comparadas com as antigas, pra achar peça preta: nenhuma. Castelão e Mineirão passaram nas duas cenas (a de fora ainda com a imagem antiga).
