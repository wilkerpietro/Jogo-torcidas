## O jogo assistido em 3D, de dentro do estádio (28/12/2026)

**O pedido.** O dono: "deixe a pirotecnia mais próxima à arquibancada. o jogo vai ser no 3d, refaça a visão dialogando com a sua sessão pai". A sessão principal foi avisada (recado agendado, com três perguntas); até este
texto não havia resposta. Sem ela, o caminho foi o que não mexe em arquivo de ninguém.

**O que é** (`cenario3d/js/estadio3d.js`). A partida no cartão, com a torcida no setor dela, abre dentro do estádio em vez da foto de cima.
- **O estádio sai da ficha, na hora**, pelo gerador da sessão dos estádios (`ferramentas/estadios/estadio_lowpoly.mjs`): nenhum arquivo novo por estádio, e o que eles melhorarem aparece aqui sozinho. **O jogo publicado passa a
  precisar da pasta `ferramentas/estadios/`** (os `.mjs`).
- **Mais leve**: as peças de cor chapada viram uma malha (de umas 500 malhas pra umas 80 chamadas) e a cadeira de longe tem 4 triângulos. O Castelão caiu de 7,3 pra 1 milhão de triângulos, sem o público.
- **O público**: até 22 mil pessoas (5 mil no celular), nas cores do clube e da torcida, com o trecho da visitante nas cores dela e um vão em volta. Pulam na entrada do time e no gol.
- **A nossa torcida** são os bonecos de sempre, no degrau certo, com bateria e bandeirões.
- **As faixas** ficam penduradas na parede da arquibancada, emendadas, na curva dela. Somem quando são recolhidas ou tomadas.
- **A pirotecnia** sai a 1,3 m da parede, com a fumaça rente à arquibancada.
- **Três câmeras** (o botão e a tecla V de sempre): do gramado, de frente pra torcida; junto da torcida; do alto. Arrastar gira, a roda aproxima. Os comandos da briga não aparecem.
- **Alívio sozinho**: com placa, abaixo de 24 quadros por segundo tira nitidez e metade do público; sem placa, abaixo de 14 baixa a fumaça e quem pula. Trocar de câmera volta tudo.
- **O modo sem placa de vídeo** (o dono joga assim; a sessão principal pediu que fosse o primeiro a funcionar). A câmera daqui fica parada quase sempre: o estádio, as faixas e o público de fundo são desenhados uma vez, com 1,5 vez a
  nitidez, e guardados com a profundidade. A cada quadro entram o fundo pronto e o que se mexe: os bonecos, 1.500 pessoas que pulam em figura de 2 triângulos, o fogo e a fumaça em resolução menor.
- `?estadio3d=0` desliga; `?noite=1` mostra de noite.

**Pra ligar.** `git apply ferramentas/modelos/pedidos/estadio_por_dentro_3d.patch`: uma importação no `cenario3d/js/jogo2d.js`, refeita em 28/12 às 21:35 UTC sobre o ramo do jogo. A pirotecnia e as faixas emendadas vêm do ramo do
motor. **O `pirotecnia3d.js` que vale é o deste ramo**: o do motor é de antes de encostar os fogos na arquibancada. O jogo publicado precisa levar `ferramentas/estadios/`.

**Conferido**
- Os 94 estádios (sem as variações de mandante) montam sem erro. Metade em até 1 s nesta máquina; Castelão, Morumbi e Maracanã levam de 5 a 10 s, com vários rodando juntos e sem placa de vídeo.
- No fluxo do jogo, com foto: Barradão, Castelão, Allianz Parque, Vila Belmiro, Maracanã, Mineirão e Fonte Nova, de dia e de noite. A cena sai limpa e reabre. Pacote e páginas: passam.

- **Sem placa** (`?semplaca=1`, nesta máquina de 4 núcleos, janela de 1920 × 1080, cartão da partida de 891 × 641), em quadros por segundo; a meta era 15:

| | parado | todos os fogos | junto da torcida | girando a câmera |
|---|---|---|---|---|
| Castelão | 22 | 17 | 12 | 7 |
| Maracanã | 21 | 15 | 10 | 6 |
| Morumbi | 21 | 18 | 10 | 8 |

**Falta**
- **Sem placa, a vista junto da torcida e o girar da câmera** ficam abaixo da meta.
- **A espera de uns 5 s** no Castelão, no Maracanã e no Morumbi: hoje aparece "Abrindo o estádio…". Montar antes, com a tela do pré-jogo aberta.
- **Medir no computador do dono e no celular.** Com placa, são de 1 a 3 milhões de triângulos, sem medida nenhuma.
- Os jogadores e a bola: o gramado está vazio, como na cena de cima.
- A hora do jogo: a cena assistida não diz a hora, e abre de dia. O público não segue ainda o público previsto da partida.
- A briga na arquibancada continua na vista de cima. O mosaico, o bandeirão, os trapos e o papel picado ainda não aparecem no 3D.
- Dois pontos de parede não achados (Mineirão e Fonte Nova): vale a parede típica do setor.
