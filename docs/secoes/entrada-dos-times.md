## A entrada dos times: o relógio espera a festa (29/12/2026)

**O pedido.** O dono: "pode por antes do apito e com relógio esperando a festa". A partida dura uns 6 segundos no 4×, e quem comprava mosaico e bandeirão quase não via.

**Como ficou**
- **O relógio** nasce parado em 0'. Os times entram, a torcida faz a festa que comprou, e só então a bola rola. O 1×, 2× e 4× não encurtam a festa.
- **A fila das festas** (`roteiro`, em `festas_cena.js`): o mosaico, o bandeirão e, no fim, a fumaça e os fogos. Uma não tapa a outra. Trapos e papel seguem junto.

| Festas compradas | Espera |
|---|---|
| nenhuma, só trapos ou só papel | 6 s |
| só mosaico | 8 s |
| mosaico e bandeirão | 15 s |
| mosaico, bandeirão, fumaça e fogos | 26 s |

- **O botão "Pular a entrada"** fica embaixo do placar. Pulou, o pano desce e a bola rola.
- **Os times** (`cenario3d/js/jogadores3d.js`): 22 jogadores com as cores do clube e 3 da arbitragem. O nosso entra correndo e saúda a nossa torcida. Com a bola rolando eles tocam e atacam; no gol a bola vai pra rede certa, e o nosso time comemora na frente da nossa torcida. É só a cena: o placar já saiu da conta de sempre.
- **Depois da briga**, a cena que volta com o jogo andando não repete a entrada.
- **O relógio da entrada é o de quem desenha**: com o estádio ainda abrindo ele não anda. Se a cena não abrir ou travar, a bola rola assim mesmo.

**Consertado no caminho.** As fontes do css montado davam 404 no jogo (o caminho relativo não era refeito), e a frase do mosaico saía noutra letra: `ferramentas/montar.mjs` agora refaz o caminho.

**Conferido**
- Teste novo, `node ferramentas/testar.mjs entrada`, no estádio em 3D e na vista de cima: mosaico e bandeirão aparecem inteiros com o jogo em 0', o relógio só anda no fim da festa, pular funciona e a volta da briga não repete.
- Sem placa, com mosaico, bandeirão, fumaça e fogos no mesmo jogo, no Barradão: 24 quadros por segundo no mosaico e no bandeirão, 17 a 19 com fumaça e fogos.
- Em imagem: Barradão em casa e de visitante, Castelão, Vila Belmiro e a tela do celular em pé.
- Os outros testes: regras, páginas, cenas e brigas 20 de 20, e o pacote 4 de 4.

**Falta.** O iPhone de verdade. A entrada com tudo passou dos 22 s calculados antes, porque agora espera os fogos acabarem. Com 4×, a bola rolando ainda dura uns 6 s.
