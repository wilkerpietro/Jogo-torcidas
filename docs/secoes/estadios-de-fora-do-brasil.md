## Os três estádios dos clubes de fora do Brasil (29/12/2026)

**O pedido.** O dono: "existem cenas que ainda não são geradas em 3d, precisamos corrigir isso". Faltavam os 248 clubes de outros países, da Libertadores e da Sul-Americana, que abriam em três fotos antigas, vistas de cima.

**Como ficou.** Três fichas inventadas, de tipos comuns na América do Sul. Sem marca, escudo nem nome de clube.
- **`estadio-sul-10`, "Estádio Municipal"** (112 clubes): lateral coberta por telhado de zinco só no meio, lateral baixa em frente, popular atrás de um gol e a outra cabeceira aberta, com muro, vestiário e placar.
- **`estadio-sul-20`, "Estádio Centenário"** (79 clubes): quatro arquibancadas soltas, a principal de dois lances debaixo de um telhado branco comprido, e uma torre de treliça em cada canto.
- **`estadio-sul-40`, "Estádio Olímpico"** (57 clubes): ferradura de concreto de dois anéis, aberta em cima atrás de um gol, com o telão, e coberta só na lateral principal.

Os três têm setores, portões, dia de jogo, espaço da pirotecnia, gramado e o arredor padrão, como os outros.

**A cor do clube da casa** aparece no público, nas faixas e na fumaça. O concreto e as cadeiras são neutros, porque a mesma foto serve a dezenas de clubes.

**Decisões minhas**
- **Nomes novos, e não `estadio-10`, `-20` e `-40`.** O `jogo.js` tem uma tabela com esses três nomes, que o dono pintou no editor em 19/08/2026, e ela põe a torcida nos lugares do desenho antigo. Com outro nome, a tabela fica intacta.
- **O jogo acha o estádio pelo clube.** A lista está em `ferramentas/estadios/clubes_de_fora.mjs`, separada pela capacidade, na mesma régua do jogo. Por isso a chegada também abre em 3D, e não só a partida.
- Clube novo sem estádio cai na cena antiga: `node ferramentas/estadios/conferir_clubes.mjs` diz quem falta. Hoje são 356 de 356.
- O quarteirão deles foi posto à mão no fim de `quarteiroes.mjs`: se `quarteiroes.py` rodar de novo, some.

**No testador**, a opção `--visitante=<torcida>`: a nossa torcida joga fora nesse estádio, e o dia anda até a copa sortear. É o caso de verdade, porque quem começa num clube de lá não tem jogo em casa na agenda. O sorteio muda a cada
jogo novo.

**Conferido**
- Pelas portas do jogo, com a Jovem Fla e a Independente jogando fora: a partida, a chegada e a briga na arquibancada abrem em 3D nos três. O testador passou nas seis cenas (dentro e fora de cada um); a briga foi aberta à parte.
- `conferir_clubes.mjs`: 356 de 356. Pirotecnia: 105 de 105 cenas. `testar.mjs pacote paginas brigas`: 18 de 18; o carimbo não foi mexido.
- Sem placa de vídeo (`?semplaca=1`, 1280 x 720, nesta máquina), em quadros por segundo:

| | Partida | Briga na arquibancada (gente) |
|---|---|---|
| 40 mil | 28 | 4 (319) |
| 20 mil e 10 mil, medidos ao mesmo tempo | 30 e 38 | 6 (213) e 8 (98) |
| Mineirão, pra comparar | 31 | 4 (285) |

**Falta (sessão dos modelos ou do motor).** A partida passa da meta de 15; a **briga na arquibancada com muita gente não**, e isso já é assim nos estádios brasileiros: o Mineirão dá o mesmo. O peso está em quem briga, não no estádio.
