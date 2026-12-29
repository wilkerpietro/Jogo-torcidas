## Estádio em 3D: a torcida deixa de ser tabuleiro (29/12/2026)

**O pedido.** O dono, com um print do Frasqueirão: "a torcida tá posicionada de forma muito certinha na arquibancada, veja".

**As duas causas.** (1) Os lugares nasciam numa grade de passo fixo (`lugaresNaArquibancada`, `combate.js`). (2) Sem placa de vídeo, quem passa do teto de bonecos inteiros virava uma estátua parada, de braço cruzado, igual pra todo mundo.

**O que mudou**
- **Os lugares** (`desarrumarTorcida`, `combate.js`): miolo apertado em volta da bateria, beirada rala, grupinhos e buracos; na fileira ninguém se alinha com o de trás; uns poucos na escada e no corredor. Sempre no degrau, dentro do setor, sem
  cruzar grade. Vale pras duas torcidas, no 3D, na vista de cima e na briga dentro do estádio.
- **O jeito de cada um**: ritmo e direção próprios; na beirada, gente conversando com o vizinho, no celular, de braço cruzado, sentada (sentada só no jogo assistido).
- **No gol**: quem fez pula e comemora uns 9 segundos, quem levou para e cruza o braço; depois cada um volta ao seu jeito.
- **Ninguém mais vira estátua** no estádio por dentro (`cfg.semEstatua`, `bonecos3_cena.js`).
- **O torcedor leve** (`cenario3d/js/gente3d.js`): uma malha de uns 150 triângulos, todo mundo num desenho só, com 11 poses animadas na placa. Sem placa de vídeo, quem só canta é ele; a bateria, o puxador, os bandeirões e os 12 mais perto da
  câmera seguem os bonecos de verdade. Com placa, a torcida inteira é de bonecos. Ele também substitui o público quadrado em volta das torcidas.
- **O resto do público** ganhou grupo, buraco, altura e direção variados.
- **A fumaça colada na câmera** some: no Frasqueirão ela enchia a tela.

**Aviso ao motor.** Mexi em `js/diajogo/combate.js` (a função nova e a chamada no fim de `vidaDaArquibancada`) e em `cenario3d/js/bonecos3_cena.js` (três linhas), como a sessão principal orientou.

**Conferido**
- Os lugares nos 94 estádios, com 250 pessoas em três setores: ninguém fora do chão andável.
- Com foto, sem placa: Frasqueirão, Barradão e Castelão. Frasqueirão: 20 quadros por segundo na vista principal e 15 junto da torcida.
- Pacote, páginas e cenas de briga.

**Falta.** A torcida ainda não muda com a tensão da partida, só com o gol. A roupa do torcedor leve é camisa lisa com faixa, sem estampa nem escudo. A reação ao gol foi conferida só no código.
