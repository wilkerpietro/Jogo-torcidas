## A briga na arquibancada sem placa de vídeo: o estádio mais leve (29/12/2026)

**De onde veio.** O dono quer 15 quadros por segundo no computador sem placa, "sem perder tanta qualidade". O motor dobrou a velocidade da briga e deixou um pedido: as 527 malhas miúdas do estádio (`junto`). A sessão principal passou pra cá.

**O que a medida mostrou.** Esconder só as miúdas não rendia quase nada (1 ms de 70). O estádio custava uns 25 ms por outros motivos: triângulos demais no concreto, e 230 ordens de desenho entre concreto e público.

**O que mudou** (tudo em `cenario3d/js/estadio3d.js`)

1. **Os degraus emendados** (`emendar`, dentro de `juntar`). O gerador corta cada degrau de meio em meio metro. Os pedaços iguais, em fila, viram um só, de até 12 m, se nenhum canto do meio fugir mais de 2 cm da reta. Na parede de mais de 55 cm o limite é 6 mm: o vidro da mureta fica quase colado nela, e com 2 cm as manchas que já havia ali aumentavam. Vale em todo aparelho e também na partida assistida.

| Estádio | Triângulos do concreto antes | Agora |
|---|---|---|
| Mineirão | 220.328 | 87.604 |
| Barradão | 117.186 | 33.652 |
| Castelão | 338.814 | 180.816 |
| Arruda | 136.766 | 63.680 |

2. **Num desenho só** (`numDesenhoSo` e `Recorte`, só na briga sem placa). O concreto e o público de longe vão pra um vetor por tipo de material, em blocos de 10 m. A lista do que desenhar leva só os blocos à vista, do mais perto pro mais longe. Ela só é refeita quando a câmera anda 1,5 m ou gira um pouco, e isso custa uns 4 ms a cada 6 segundos.
3. **O que não aparece não se calcula.** A fachada atrás da arquibancada some quando o degrau a tapa (`tapado`). Do público a mais de 21 m saem as faces de baixo.

**Por que LOD.** `Recorte` é um LOD do Three só porque ele é avisado da câmera antes de cada desenho. Assim o `briga3d.js` não precisou mudar.

**A velocidade** (`?semplaca=1`, 1280 x 720, nitidez no mínimo, os bondes indo pra cima, 6 s de medida). As duas versões alternadas, uma medida de cada vez, duas vezes cada; a tabela é a média. "Desenho" é o tempo de um quadro parado.

| Estádio | Gente | Quadros/s antes | Agora | Desenho |
|---|---|---|---|---|
| Barradão | 200 | 15,2 | **16,9** | 54 → 44 ms |
| Barradão | 300 | 12,5 | 13,6 | 64 → 55 ms |
| Mineirão | 200 | 11,2 | 14,1 | 66 → 54 ms |
| Mineirão | 300 | 9,9 | 12,1 | 75 → 61 ms |
| Arruda | 200 | 13,6 | 13,8 | 68 → 54 ms |
| Arruda | 300 | 11,7 | 12,9 | 63 → 56 ms (uma medida de cada) |
| Castelão | 200 | 10,3 | 11,6 | 81 → 62 ms |
| Castelão | 300 | 9,1 | 10,9 | 87 → 66 ms |

**A meta de 15 com 200 pessoas só passa com folga no Barradão.** A máquina oscila: numa rodada anterior, com uma versão quase igual, o Mineirão deu 15,1, o Arruda 14,9 e o Castelão 13,8, e o "antes" também estava mais alto.

**Conferido**
- **A imagem.** Mesma câmera e nitidez cheia, antes e depois, em cinco posições nos quatro estádios, sem o público: menos de 0,6% dos pontos mudam de verdade, todos em linha de borda. Nenhuma fresta à vista.
- **A partida assistida não mudou:** 25,9 antes e 25,5 agora no Mineirão (seis medidas de 9 s de cada), dentro da oscilação, com as mesmas ordens de desenho.
- **O celular**, imitado aqui, sem placa de verdade: 5% menos triângulos e as mesmas ordens. Falta medir num aparelho.
- `testar.mjs brigas entrada pacote`: 16 de 16. `testar_cena.mjs` por dentro: Mineirão, Barradão, Castelão e Arruda, 4 de 4. O carimbo não foi mexido.

**Falta (motor).** O estádio inteiro custa agora uns 10 ms de um desenho de uns 52, no Mineirão com 200 pessoas. O resto é gente. O que mais pesa, medido escondendo um de cada vez (erro de uns 2 ms):
- os bonecos do álbum, 8 ms (53 mil triângulos);
- os bonecos em peças, 8 ms (51 mil triângulos, em 52 ordens de desenho): são poucos, com uns 3.600 triângulos cada;
- os 4 bonecos inteiros, 8 ms (24 mil triângulos);
- os objetos nas mãos (madeira, bambu, cromo, inox), umas 45 ordens de desenho soltas, que dava pra juntar.
