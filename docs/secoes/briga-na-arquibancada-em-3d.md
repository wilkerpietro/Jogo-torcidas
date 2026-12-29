## A briga na arquibancada em 3D (29/12/2026)

**O pedido.** O dono: "existem cenas que ainda não são geradas em 3d, precisamos corrigir isso". A briga dentro do estádio (o descer pra briga e a invasão) abria na vista de cima.

**Como ficou.** Quem luta, a câmera e os comandos são os do palco da briga (`briga3d.js`). O estádio é o mesmo do jogo assistido, entregue como cenário por `cenarioDaBriga` (`estadio3d.js`): a altura de cada degrau, as faixas no alambrado e o
público em volta, que abre uma roda de uns 20 m de quem o jogador controla.
- **A câmera vem do lado do campo**, sobe com o degrau e não gira sozinha: por trás só há degrau subindo e o muro dos fundos. O arrasto continua valendo.
- **O estádio em blocos**: só se desenha o que está na frente da câmera; cadeira e público longe somem. Sem placa, o material é o leve das outras cenas de briga.
- Sem volta automática pra vista de cima.

**Aviso ao motor.** Mexi no `cenario3d/js/briga3d.js`, como a sessão principal orientou: a porta (`palcoDe` aceita `estadio-…`), a troca de cenário, e a altura do degrau na câmera, no rótulo do líder e no toque (`chaoSob`). Nas outras cenas
`chaoSob` é zero, então nada muda.

**Conferido**, abrindo a briga pela função do jogo, com 100 pessoas, sem placa: Barradão 15 quadros por segundo, Vila Belmiro 15, Castelão 12 (meta: 15). Pacote, páginas e cenas de briga passam.

**Falta**
- Castelão abaixo da meta. A imagem sem placa ainda sai em blocos: o esticador que a sessão principal está fazendo resolve.
- As pessoas ficam uns 50% maiores que as cadeiras: é a medida do tabuleiro do estádio, onde o soco alcança. Diminuir deixaria os golpes no vazio.
- O fim da briga, a volta pra partida e a invasão pelo itinerário não foram jogados até o fim.
