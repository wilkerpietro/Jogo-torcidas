## Pirotecnia da torcida e as faixas enchendo o alambrado (28/12/2026)

**O pedido.** O dono mandou duas imagens de referência: "Quero adicionar esse nível de pirotecnia no jogo. Quero que as faixas das torcidas fiquem no estilo dessa faixa dos imbatíveis." E explicou depois:
"minha ideia não é criar todas as faixas do zero, mas que as faixas preencham os espaços da forma que está disposto na imagem de referência".

**A pirotecnia** (`cenario3d/js/pirotecnia3d.js`)
- **Fumaça colorida** em movimento: sai do chão, sobe em rolos, gira, cresce, o vento leva e ela se desfaz. O relevo vem de uma folha de 8 tufos feita aqui (`ferramentas/pirotecnia/fumaca.py`, 66 KB), com a luz de três
  lados gravada: a mesma folha serve pra qualquer cor e hora.
- **Chafariz de faísca, leque de cometas e bomba de cor** (a cor de fora e a do miolo). O fogo clareia a fumaça perto dele.
- **No jogo assistido**: toda torcida com 15 ou mais no setor acende duas ou três fumaças nas cores dela na entrada do time, de graça. Quem faz gol acende de novo.
- **Na loja, em Festa na arquibancada** (os preços e o bônus são decisão nossa, pra ajustar): *Fumaça colorida*, R$ 5.000, +5% (o setor inteiro); *Show de fogos*, R$ 15.000, +9% (o show todo).
- Na câmera de cima, o que sobe reto na arquibancada lateral vira um risco só: por isso os fogos saem inclinados pro campo, e o vento leva a fumaça pro gramado, sem tapar a torcida nem a faixa.
- Bancada pra ver e mexer: `ferramentas/pirotecnia/bancada.html` (`?noite=0`, `?vista=cima`).

- **Encostada na arquibancada** (o dono: "deixe a pirotecnia mais próxima à arquibancada"): 40 px do alambrado na cena de cima (eram 60) e 1,3 m da parede no estádio em 3D (`estadio-por-dentro-3d.md`).

**As faixas**: nenhuma arte mudou. Em volta da faixa principal vão as outras artes da mesma torcida, emendadas e da mesma altura, com a bandeira no meio, até encher a parte dela do setor. As emendadas são só desenho: a
que se toma continua sendo a principal, e as outras saem do alambrado junto com ela.

**Pedido pra sessão do motor.** `git apply ferramentas/modelos/pedidos/pirotecnia_e_faixas.patch` e `node ferramentas/montar.mjs`. Mexe em `bonecos3_cena.js` (a chamada por quadro), `combate.js` (`encherOSetor`),
`patrimonio.js` (`quantasArtes`), `festas.js` (os dois itens), `main.js` (o gol) e a tradução. **Sem ele nada disso aparece no jogo.**

**Visto no caminho, pro motor.** As festas em 3D (`festas_cena.js`, `atualizar3d`) não rodam no jogo atual: quem as chamava era o `js/diajogo/bonecos3.js`, que ficou fora do pacote. O mosaico, o bandeirão e os trapos caem no
desenho em 2D.

**Conferido.** Com o pedido aplicado, no fluxo do jogo (jogo novo, até a partida): Barradão, Castelão e Allianz Parque, sem falha; faixas enchendo o setor reto e o curvo. Pacote e páginas: 8 de 8. A conta por
quadro com o show cheio leva 1,5 ms nesta máquina.

**Falta.** Medir no celular (ali o número de grãos já cai pra menos da metade). Uma briga no estádio até tomarem a faixa, vista na tela. Fumaça na rua e na concentração. A câmera de dentro do campo, como na referência: a do
jogo é de cima e mostra menos do espetáculo.
