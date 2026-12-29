## O assento sem encosto em três estádios (29/12/2026)

**O pedido.** O dono, sobre a foto do assento baixo: "presidente Vargas, parte com arquibancada do arruda e a parte central do barradao, por enquanto". Nenhum outro estádio usa.

**Onde entrou, conferido no satélite de perto e nas fotos**

| Estádio | Setor | Cor | Assentos |
|---|---|---|---|
| Presidente Vargas | todos | azul, a mesma de antes | 17.951 |
| Barradão | a lateral, entre as escadas de u -45 e 45 | vermelho e preto, como a pintura | 5.480 |
| Arruda | a social de baixo, da escada de u -57 à de u 55 | vermelho vivo no meio, desbotado nas pontas | 3.442 |

**No Arruda, por que só ali.** No satélite, a social de baixo mostra os assentos um a um, com pontinhos escuros onde falta um. Nas fotos, o resto da volta é degrau pintado e liso, e a social de cima é cadeira com encosto: ficaram como estavam. Antes a social de baixo era degrau pintado. Os assentos que faltam não foram desenhados.

**Também no Arruda:** o degrau pintado logo à direita dos assentos passou de vermelho vivo a vermelho apagado, como no satélite.

**No 3D.** É a peça `assento_baixo_leve`, da sessão dos modelos. Por dentro, o jogo troca toda peça de nome `cadeira...` por uma versão de 4 triângulos; o assento ganhou esse prefixo no gerador (`estadio_lowpoly.mjs`) pra entrar na mesma regra. Presidente Vargas e Barradão ficam com o mesmo peso de antes, e o Arruda ganha 13.768 triângulos.

**Conferido**
- As três imagens de dentro foram gravadas de novo, sem mexer em lugar de torcida, máscara nem pirotecnia (comparado com o arquivo de antes). Pirotecnia: 105 de 105.
- `testar_cena.mjs`, por dentro: 3 de 3. `testar.mjs pacote paginas regras`: 11 de 11.
- `?semplaca=1`, 1280 x 720, partida: Presidente Vargas 27, Barradão 23, Arruda 24 (22 antes da mudança). A meta é 15.
- A briga na arquibancada segue abaixo da meta com muita gente (Arruda, 324 pessoas: 4), como já estava anotado pro motor.

**Falta**
- As imagens de fora (dos arredores) não foram regravadas: a do Arruda ainda mostra a social de baixo como degrau pintado. Regravar quando a sessão dos arredores mexer nele.
- No Presidente Vargas, o gerador avisa que os bondes ficam a 0,9 m da beira do lance. Já era assim antes desta mudança, e o pedido era não mexer nos lugares.
