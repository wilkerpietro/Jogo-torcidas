## Dentro do estádio: a beira do campo (28/12/2026)

**O pedido.** "Construa os detalhes de dentro do estádio: banco de reservas, cobertura do banco de reservas, trave com redes, placas de publicidade divulgando o nosso jogo, corrimão, alambrado de vidro,
alambrado de grade, etc."

**O que ficou pronto.** 39 peças no catálogo (`ferramentas/modelos/campo.py`). Medida = profundidade × largura × altura, em metros.

| Peça | O que é | Medida | Cor | Triângulos |
|---|---|---|---|---|
| `banco_reservas` | 13 poltronas, cobertura curva, isopor | 1,8 × 8,2 × 2,3 | `cor` poltrona e testeira, `cor2` o meio do encosto | 8.926 |
| `banco_reservas_7` | o mesmo, com 7 lugares | 1,8 × 4,7 × 2,3 | igual | 5.186 |
| `cobertura_banco` | só a cobertura de 8 m, pra pôr em banco que já existe | 1,6 × 8,1 × 2,3 | `cor` a testeira | 798 |
| `banco_simples` | mureta, telha e tábua corrida: estádio pequeno | 1,9 × 6,3 × 2,5 | `cor` os canos | 672 |
| `trave_gol` | a oficial, 7,32 × 2,44, com a rede esticada nos dois postes de trás | 2,9 × 8,7 × 2,8 | não muda | 372 |
| `trave_gol_antiga` | a mesma, com a rede caída no ferro em curva | 2,1 × 7,6 × 2,6 | não muda | 388 |
| `rede_protecao` | a rede alta de trás do gol | 0,2 × 12,2 × 6,2 | não muda | 208 |
| `placa_jogo_1` | a `_1` a `_6`: placa inclinada de 5 m, com seis frases | 0,7 × 5,0 × 0,9 | não muda | 140 |
| `placa_led_1` | a `_1` a `_6`: painel de LED de 6 m, aceso | 0,5 × 6,0 × 1,1 | `cor` a almofada | 270 |
| `tapete_jogo` | o tapete do lado do gol | 1,8 × 8,0 × 0,0 | não muda | 14 |
| `painel_entrevista` | o fundo da entrevista, com o microfone | 1,9 × 3,2 × 2,3 | não muda | 253 |
| `alambrado_vidro` | módulo de 3 m: mureta e vidro | 0,2 × 3,0 × 2,2 | `cor` os montantes | 476 |
| `alambrado_grade` | módulo de 3 m: tela de losango e três fios | 0,4 × 3,0 × 2,9 | `cor` os canos | 150 |
| `portao_alambrado` | o portão, no mesmo módulo | 0,4 × 3,1 × 2,9 | `cor` | 432 |
| `alambrado_barra` | módulo de 3 m: barra vertical | 0,2 × 3,0 × 2,3 | `cor` | 412 |
| `divisoria_setor` | a grade entre duas torcidas, 3 m, com a escora | 1,7 × 3,1 × 2,6 | `cor` | 480 |
| `corrimao` | o reto, 3 m, corre em y | 0,1 × 3,5 × 1,0 | não muda | 432 |
| `corrimao_escada` | o da escada: 2,55 m de comprido, sobe 1,26 m pro −x (três degraus de 0,85 × 0,42) | 3,1 × 0,1 × 2,3 | não muda | 432 |
| `guarda_corpo` | módulo de 3 m: vidro baixo e barra de inox (frente do anel de cima) | 0,1 × 3,0 × 1,1 | não muda | 184 |
| `quebra_onda` | a barra acolchoada do setor em pé, 2,4 m | 0,6 × 2,4 × 1,1 | `cor` a barra e os pés | 250 |
| `bandeira_escanteio` | a bandeirinha | 0,5 × 0,1 × 1,6 | `cor` o pano | 80 |
| `mesa_arbitro` | a do quarto árbitro, com a placa de substituição | 1,8 × 2,4 × 2,8 | `cor` e `cor2` a tenda | 600 |
| `carrinho_maca` | o carrinho elétrico da maca | 3,2 × 1,2 × 1,9 | não muda | 1.228 |
| `camera_tv` | câmera no tripé, com o banquinho | 1,8 × 1,1 × 1,8 | não muda | 460 |
| `tunel_vestiario` | o túnel sanfonado de 6 m, a boca no +x | 6,1 × 3,1 × 2,7 | `cor` e `cor2` as listras | 534 |
| `placar_eletronico` | o placar em duas colunas, a 4 m do chão; o "0 × 0" é fixo | 1,4 × 9,2 × 8,3 | `cor` a estrutura | 288 |
| `bola` | a bola | 0,2 × 0,2 × 0,2 | não muda | 216 |
| `pedestal_bola` | o pedestal da bola do jogo | 0,6 × 0,6 × 1,3 | `cor` | 342 |
| `material_treino` | escadinha, cones, barreirinhas e bolas | 3,8 × 2,3 × 0,4 | não muda | 1.498 |

**As frases das placas** (só o nosso jogo, nenhuma marca, com o branco e vermelho da abertura): 1 "Torcida Organizada", 2 "Monte a sua torcida", 3 "A arquibancada é sua", 4 "De torcedor a presidente",
5 "Bateria, faixa e caravana", 6 "Jogue agora". Pra variar, siga a ordem de 1 a 6.

**Pra sessão dos estádios aplicar** (pela chave `pecas` da ficha, como nas fachadas)
- A frente (+X) da placa, do banco e do alambrado é o campo. O travessão da trave fica em x = 0 e a rede vai pra trás: ponha a origem em cima da linha do gol.
- Módulos de fila, um do lado do outro: 3 m nos alambrados, no guarda-corpo e na divisória; 5 m na `placa_jogo`; 6 m na `placa_led`.
- O corrimão de escada é do degrau de 0,85 × 0,42. Escada de outra inclinação estica por `escala` ou me pede a medida.
- `placar_eletronico` tem o 0 × 0 pintado. Se o estádio já desenha o placar de verdade, não troque.
- Traga juntos `pecas.webp`, `pecas3d.js` e `dados/pecas3d/`: a folha mudou, e o `pecas3d.js` ganhou a rede vista dos dois lados e o LED com luz própria.

**Peso.** O que pesa é o `banco_reservas` (são dois por campo). Uma beira de campo inteira, sem as cadeiras, fica por volta de 60 mil triângulos.

**Conferido.** Peça por peça e numa beira de campo montada de teste (bancos, trave, placas, LED, alambrados, escada, cadeiras), no three.js: os módulos emendam. O jogo e a festa continuam abrindo com a folha nova.
Nenhum estádio do jogo foi mexido.

**Falta.** A folha de texturas está quase cheia (2.000 de 2.048): o próximo lote de letreiro pede uma folha maior. Medir os quadros no celular.
