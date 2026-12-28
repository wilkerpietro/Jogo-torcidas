## As festas dentro do estádio em 3D, a faixa inteira e a partida sem espera (28/12/2026)

**O pedido.** O dono: "o jogo vai ser no 3d". São os três primeiros itens que a sessão principal pôs na lista desta (`docs/PENDENCIAS.md`).

**As festas compradas na loja** (`cenario3d/js/festas_dentro3d.js`), com o roteiro, as cores e as regras da vista de cima:
- **Mosaico**: um papel por lugar, em volta da torcida, num anel só. Forma o escudo (direto nas listras, sem bola atrás), as listras ou a frase. Frase que não se lê com o número de papéis do setor vira a sigla.
- **Mosaico 3D**: a bandeira gigante em pé, desenrolando de cima pra baixo, com o papel na mão e a chuva.
- **Bandeirão**: sobe do alambrado pro fundo por cima das cabeças, e ondula.
- **Trapos**: tiras do fundo ao alambrado; saem enquanto o mosaico ou o bandeirão está no alto.
- **Papel picado**: na entrada e a cada gol nosso.
- Com arte no alto, a nossa fumaça sai das pontas do setor, pra não tapar.
- A partida com festa comprada volta a abrir em 3D (saiu a lista `soDeCima`).

**A faixa.** A parede é lida de 3 em 3 px e saía em dentes: no Mineirão, pedaços do pano ficavam atrás dela; na Vila, o pano inteiro. Agora ele vai pela ponta dos dentes, alisado, a 36 cm da parede.

**A espera.** O estádio pode ser montado antes: `TO.jogo3d.estadio3d.adiantar(id)`, em partes, com respiro entre elas. **Pedido**: `git apply ferramentas/modelos/pedidos/montar_o_estadio_antes.patch` e `node ferramentas/montar.mjs`
(uma linha no `main.js`, ao abrir o itinerário). No Castelão, a espera na partida caiu de uns 5 s pra 0,2 s. Durante o itinerário há um engasgo de até 1,5 s, quando a estrutura é montada de uma vez.

**Conferido**, no fluxo do jogo: mosaico com frase, bandeirão, trapos e papel no Barradão; mosaico 3D no Castelão; mosaico com escudo no Maracanã; as faixas no Mineirão e na Vila. Sem placa, no Castelão, com mosaico 3D, papel, fumaça e
fogos ao mesmo tempo: 16 quadros por segundo; junto da torcida, 10; girando, 10. Pacote e páginas: 8 de 8.

**A vista junto da torcida.** Por trás dela, a fumaça enchia a tela e travava o PC sem placa; e com mosaico, bandeirão ou trapos a câmera ficava no meio do pano, com a tela branca. Nesses casos ela passa a ser de frente e de perto, por
cima do alambrado, com a fumaça atrás da câmera. Com placa e sem festa, segue por trás. Sem placa: Barradão 16 quadros por segundo (eram uns 10 nos três estádios grandes); Castelão com mosaico 3D, papel, fumaça e fogos juntos, 9.

**Falta.** Girar a câmera sem placa: 9 a 10, só enquanto gira. No Castelão a frase do mosaico fica meio coberta pela bandeira do mosaico 3D. O papel picado no gol foi conferido só no código.
