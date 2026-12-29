## A briga cheia no computador sem placa de vídeo (29/12/2026)

**O pedido do dono:** "tome medidas gráficas de otimização da renderização do jogo sem perder tanta qualidade" e "mantendo toda essa quantidade de fps". A meta é 15 quadros por segundo; com 300 na cena não chegava a 8.

**Resultado** (`?semplaca=1`, 1280 × 720, nitidez no mínimo, os dois bondes no bolo, 6 s de medida, mesma máquina):

| Cena | Gente | Quadros/s antes | Agora | Passo da briga | Bonecos |
|---|---|---|---|---|---|
| Rua | 200 | 10,9 | **16,1** | 6,7 → 2,2 ms | 13,3 → 4,0 ms |
| Rua | 300 | 7,6 | **14,6** | 16,2 → 3,1 ms | 18,8 → 4,0 ms |
| Arquibancada do Mineirão | 200 | 8,9 | **12,4** | 20,9 → 4,5 ms | 15,7 → 6,8 ms |
| Arquibancada do Mineirão | 300 | 5,8 | **11,1** | 43,9 → 6,8 ms | 22,6 → 7,5 ms |

A variação entre rodadas é de uns 10%. **A arquibancada não chegou aos 15**; o que falta está no fim.

### 1. O passo da briga: o mesmo resultado, 3 a 4 vezes mais rápido
- **O formato do boneco.** Era o maior ganho e o menos óbvio: a briga ia pondo campos em cada um conforme as coisas aconteciam, e 300 bonecos viravam 168 formatos de objeto. Os campos
  agora nascem todos no construtor de `Disco`, vazios e na mesma ordem. **Campo novo entra naquela lista** (o teste acusa).
- `criarCampo` (a rota): fila corrida de inteiros no lugar de uma lista de pares por camada, visitada na mesma ordem.
- `rivalMaisPerto`: quem carrega a faixa perguntava por cada um dos dele montando uma lista nova a cada vez.
- `modulosPerto`: cada corpo perguntava a todos os módulos de grade do estádio; agora, só aos da casa dele.
- A grade de vizinhança já existia; virou vetor corrido, com os lados separados.

**O resultado não mudou.** Mesma semente, antes e depois, comparando posição e vida de todo mundo a cada meio segundo, tempo de briga, vencedor e quedas: **44 de 44 brigas até o fim, iguais número por
número** (11 cenas, 80 pessoas), mais 6 de 30 s com 300 pessoas.

### 2 e 3. O álbum de poses
Em vez de refazer a pose dia sim, dia não, quem está longe da câmera virou **uma peça só numa pose pronta**: 8 fases da passada, os tempos de cada golpe, a guarda, a pancada, o caído, os gestos de torcer. As poses se
fazem sozinhas: a primeira vez que alguém passa por uma com o esqueleto de verdade, ela é guardada numa textura. Uma roupa inteira de torcida sai numa chamada só, com uns 360 triângulos por pessoa em vez
de 1.000. O corpo anda, gira, avança no soco e recua em todo quadro. O cabelo vira a cor do alto da cabeça; relógio e cordão somem.
- Só sem placa (`B.cfg.album` em `briga3d.js`) e com mais de umas 40 pessoas. No celular e com placa nada disto liga.
- Ficam inteiros os 4 mais perto da câmera, e em peças os 14 seguintes, o presidente e quem carrega a faixa.
- `matrixWorldAutoUpdate`: o Three refazia o lugar de cada osso até de quem não aparece. Este vale pra todo aparelho.

**Um conserto no caminho.** Na arquibancada todo mundo guarda o jeito de torcer (bater caixa, pular) mesmo brigando, e isso desligava lá dentro o andar e o avanço do soco de 29/12. Brigando, agora vale a briga.

### Testes novos (`ferramentas/testar.mjs`)
- "o passo da briga com 300 pessoas": teto relativo a uma conta fixa feita na mesma hora (hoje de 0,4 a 0,8; o código antigo dava de 1,8 a 2,2; o teto é 1,4) e no máximo 3 formatos de boneco (o antigo dava 131).
- "a multidão sem placa de vídeo sai do álbum de poses": ninguém some, nenhuma pose inválida, nenhum erro da placa.

### O que falta
- **Pedido pra sessão dos estádios.** Desligando só as malhas chamadas `junto` do estádio na briga (são 527, a maioria com menos de 60 triângulos: corrimão, degrau, guarda-corpo), o quadro cai uns 17 ms. Juntar por setor, ou
  esconder a que está longe da câmera, é o que mais aproxima a arquibancada dos 15.
- Uns 20 ms por quadro são o navegador pondo a tela no lugar, sem nada desenhado: não há o que fazer no jogo.
- Os PMs ainda não entram no álbum.
- Medido aqui, numa placa simulada. Falta o computador do dono e o iPhone.
