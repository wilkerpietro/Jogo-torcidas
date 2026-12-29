## A chegada mais leve sem placa de vídeo: a rua em poucas ordens de desenho (29/12/2026)

**O pedido.** Da sessão principal, pela meta do dono de 15 quadros por segundo no computador sem placa: a chegada nos arredores dava 12 a 13 com 400 pessoas no Castelão, e o cenário era o alvo mais claro. Vale só no modo sem placa (`semplaca`), em toda chegada em 3D. Celular e placa de verdade não passam por nada disto.

**Onde estava o peso.** A suspeita eram as 300 a 600 ordens de desenho. Juntar as malhas sozinho rendeu só 2 ms de 74: o que pesava era a conta feita em cada ponto da tela.
- Cada ponto era pintado 3,8 vezes: terreno, asfalto e calçada um por cima do outro, e casa por cima de tudo.
- A conversão da cor final custava 7 ms e a sombra 6,5 ms por quadro.
- O céu pintava a tela inteira antes, pra sumir atrás das casas (5 ms).
- Na Vila, uns 90 mil triângulos eram pecinhas longe, apagadas pela névoa.

**O que mudou** (`cenario3d/js/rua3d.js`, chamado pela `briga3d.js` quando a cena chega):
- **Uma malha por tipo.** As fotos vão pra uma pilha só (textura em camadas) e cada ponto diz qual é a dele. De 350 a 640 ordens, a cena inteira passou pra 110 a 140.
- **Só os blocos à vista**, de 24 m, do mais perto pro mais longe. Quem faz sombra de fora da câmera entra no quadro em que a sombra é refeita.
- **O chão por último**, de cima pra baixo, e o céu só onde não ficou nada na frente.
- **Material próprio e enxuto**, com a mesma luz de antes. A conversão de cor usa três raízes no lugar da potência (erro de menos de um tom em 255 fora do quase preto). Isso passa a valer também pra gente e pro estádio, sem placa.
- **Peça pequena some longe**, conforme o tamanho: 60 cm a 65 m, 1,2 m a 90, 1,8 m a 110, 3 m a 130 e 5 m a 160. O fio e a folha do chão já saíam antes.

O que acende de noite, o que tem jeito próprio e a foto grande demais ficam como estavam. O `Recorte` do estádio não serviu direto porque não leva foto; a ideia é a mesma.

**Pra comparar:** `?rua=solta` no endereço deixa a rua como era.

**Medido** (mesma câmera, as duas versões alternadas, uns 400 na rua, tela de 1366 × 768, nitidez de 55%):

| Estádio | Desenho do quadro, antes → agora | Quadros por segundo na cena, antes → agora |
|---|---|---|
| Castelão | 69 → 53 ms | 9 a 10 → 14 a 15 |
| Vila Belmiro | 102 → 73 ms | 8 → 10 |
| Mineirão | 70 → 48 ms | 11 a 13 → 15 a 18 |
| Serrinha (padrão) | 81 → 57 ms | 12 a 14 → 15 a 16 |

Com a nitidez solta, que é como o jogador joga, a folga vira quadro ou imagem mais nítida: o Castelão ficou entre 16 e 20 (antes 15 a 19) e a Vila entre 13 e 16 (antes 10 a 12). A Vila ainda não chega a 15 o tempo todo.

**A cara não mudou.** Quatro câmeras por estádio, com a nitidez inteira, de dia e de noite: diferença média de 0,03 a 0,6 tom em 255. O que difere é a beira de sombra, a folha de árvore e a peça miúda longe.

**Conferido**: `pacote`, `cenas` (670 pessoas) e `brigas`, 19 de 19; a chegada jogada em 3D no Castelão, na Vila, no Mineirão e na Serrinha, com todo mundo entrando. Trocar de estádio quatro vezes não acumula memória. Com `?qualidade=media` (placa de verdade) a rua junta não é usada. Não foi testado num computador sem placa de verdade, só neste, que desenha por programa.

**O que falta**
- Dos 53 ms do Castelão, uns 12 são o esticador (a imagem lisa) e uns 23 a gente e o resto. A rua ficou com uns 14.
- A Vila é a mais pesada: 150 mil triângulos à vista, muita árvore e grade.
- Abrir a cena demora 0,6 a 1,2 s a mais, o tempo de juntar.
