## O Castelão mais leve na briga sem placa de vídeo (29/12/2026)

**De onde veio.** Depois de `estadio-num-desenho-so.md`, o Castelão seguia o mais lento, com 180 mil triângulos de concreto. Contei os 96 estádios com o interior em 3D: ele é o primeiro, e nenhum passa dele (o Maracanã vem depois, com 151 mil).

**O que pesava.** Não era a treliça, nem os camarotes, nem o vitral. Com a câmera na briga:
- 18 mil triângulos da fachada (as costelas brancas), que fica atrás da arquibancada e não aparece;
- 20 mil do público de longe;
- e, mais que os triângulos, a conta de luz, tom e gama refeita em cada ponto da tela, numa parede que tem uma cor só.

**O que mudou** (`cenario3d/js/estadio3d.js`, em todos os estádios, só na briga sem placa)

1. **Os blocos também se cortam na altura**, de 8 em 8 m. Antes cada um ia do chão ao teto: a ponta de cima passava do degrau e o bloco inteiro era desenhado.
2. **O teste de "está tapado" ficou mais cuidadoso.** Mira em sete pontos, e só o degrau da arquibancada conta. Com três pontos e contando qualquer peça alta, apareciam buracos com céu no lugar da fachada, por frestas. A versão que estava no ar escondia assim umas luminárias do teto do Castelão; elas voltaram.
3. **A figura de longe.** A mais de 30 m da câmera, o tronco do público tem quatro lados e a cabeça é uma caixa.
4. **A cor pronta** (`pintarCantos`). A luz do estádio não muda durante a briga. A conta inteira, a mesma do material de antes, é feita uma vez por canto quando a cena abre, e de novo só se a luz ou a exposição mudar. No quadro sobra a névoa, que é calculada em cada ponto: há peça de 100 m, e com a névoa só nos cantos dois pedaços de parede do Mineirão saíam esbranquiçados de perto. **Se alguém mudar a conta de luz do `deProcessador` (`briga3d.js`), precisa mudar aqui também.** As lâmpadas de rua não entram, porque o estádio não tem nenhuma.

**A medida limpa.** Cena parada, só o cenário, seis câmeras de briga no Castelão: de 33,0 para 24,0 ms por quadro. Uns 12,7 são o piso fixo da tela, sem nada desenhado, então o cenário foi de uns 20 para uns 11 ms.

**No jogo** (`?semplaca=1`, 1280 x 720, nitidez no mínimo, 6 s de medida, as duas versões alternadas). "Antes" é a versão que está no ar.

| Estádio | Gente | Quadros/s antes | Agora | Medidas de cada |
|---|---|---|---|---|
| Castelão | 200 | 12,2 | 13,9 | 3 |
| Castelão | 300 | 10,4 | 12,0 | 3 e 2 |
| Maracanã | 200 | 12,0 | 13,3 | 2 |
| Maracanã | 300 | 9,9 | 11,1 | 2 |
| Mineirão | 200 | 12,9 | 13,6 | 2 |

**A máquina estava uns 10% mais lenta nesta rodada.** Uma hora antes, com uma versão quase igual (só a névoa era diferente), as médias com 200 pessoas foram: Castelão 13,8 para 15,2, Maracanã 12,6 para 16,1 e Mineirão 13,9 para 15,8. O ganho aparece nas duas rodadas, mas os 15 com 200 pessoas ficam na beira: depende da máquina. Com 300, não chega.

**Conferido**
- **A imagem**, na mesma câmera e nitidez cheia, sete vistas por estádio, duas delas do alto, sem o público: Mineirão e Arruda às 13h, Maracanã e Barradão às 17h, Castelão às 21h. A cor é a mesma. Mudam as luminárias que voltaram no Castelão e linhas de borda, em menos de 0,05% dos pontos.
- A figura de longe do público foi olhada no jogo, não comparada ponto a ponto.
- `testar.mjs brigas entrada pacote`: 15 de 16 na bateria cheia. "A festa antes do apito, no estádio em 3D" estourou o tempo (105 s, com quatro testes ao mesmo tempo); rodada só com a outra da entrada, passou duas vezes de duas, em 44 s. O trabalho daqui não toca nela.
- `testar_cena.mjs` por dentro: Castelão, Maracanã, Mineirão e Beira-Rio, 4 de 4.
- A partida assistida e o celular não foram medidos de novo: tudo o que mudou só roda na briga sem placa. O carimbo não foi mexido.

**Visto no caminho, sem mexer (sessão principal ou motor).**
- A briga que sai da partida abre sempre com a luz das 18h, mesmo em jogo das 21h30: ela não recebe a hora.
- Se um dia receber, a arquibancada fica quase preta, porque nada acende os refletores na briga. O caminho pronto é o `claro` do cenário, que o `clima` já entende.
