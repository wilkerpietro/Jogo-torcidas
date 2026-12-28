## O espaço da pirotecnia em cada estádio (28/12/2026)

**O pedido do dono.** "Cada estádio precisa dedicar um espaço pra pirotecnia pra cada escalão da torcida da casa e pra visitante." O pedido detalhado, da sessão dos modelos, está em `pedido-espaco-da-pirotecnia.md`.

**O que mudou.** As 102 cenas de dentro têm `pirotecnia`, com os seis setores (`mandante1..3`, `visitante1..3`), cada um com `de`, `ate`, `dir` e, onde há cobertura ou anel em cima, `teto` em metros.
No chão do modelo aparece um tapete escuro de borracha com três caixas de areia, sem letreiro.

**A regra** (`ferramentas/estadios/pirotecnia.mjs`, sem nenhum estádio acertado à mão)
- **Encostada na arquibancada**, de 1 a 6 m da faixa, acompanhando a curva dela (o dono, no mesmo dia: "deixe a pirotecnia mais próxima à arquibancada"; a primeira versão, de 3 a 14 m, não chegou a sair).
- Procura a linha reta mais perto do meio do setor: 20, 16 ou 12 m na casa; 14, 11 ou 8 m em cada visitante; 2 m ou mais entre uma e outra.
- Não aceita lugar em cima de gol, banco, túnel, bloco, posto da PM, degrau ou alambrado, nem na frente da torcida da casa.
- Placa, tapete, maca e câmera são peças soltas: quando não há outro lugar, a que está ali sai da cena.
- Prefere as visitantes lado a lado; uma atrás da outra só quando não cabe.
- A ficha pode mandar no lugar com `pirotecnia: { setor: [u, v, comprimento, rumo] }`. Nenhuma precisou.

**Decisões minhas**
- **De que lado da grade.** Onde há pista ou geral entre o alambrado e a arquibancada, o espaço fica na pista, porque é ali que ele fica perto da torcida. Nunca atravessa a grade.
- **Beira muito estreita.** Na Vila Belmiro, no Zinho de Oliveira e no Joaquim Portugal o tapete sai mais fino, e em parte passa da ponta do setor. Na Vila, duas das três visitantes ficam uma atrás da outra: lado a lado não cabem.
- **Maião:** os bancos de reserva andaram 2,3 m pro campo; entre eles e o fosso não cabia o espaço do terceiro escalão.
- **Estádio de dois clubes** (Castelão, Mangueirão, Maracanã): a imagem é uma só pras variantes, então o chão mostra a soma dos espaços de todas. Uma variante aproveita os lugares da outra sempre que serve.

**A linha da frente estava errada em quatro estádios.** Na Vila Belmiro (5 m), no Couto Pereira (7 m), num trecho do Allianz Parque (4 m) e em Joinville (40 cm), a linha em que o jogo pendura as faixas passava no
meio das cadeiras. O gerador agora começa a procurar na beira do lance daquele ângulo. As faixas do terceiro escalão no Couto, do primeiro na Vila e do segundo no Allianz foram pra grade.

**Consertado junto.** As variantes do Castelão (Ceará em casa e os dois clássicos) ainda tinham a máscara e a escala da imagem antiga; foram refeitas.

**Pra quem mexer na ficha depois.** `MARCAS=1` refaz os marcadores sem a imagem; se o espaço mudar de lugar, o `assar.js` avisa que a imagem precisa ser assada de novo, porque o tapete é desenhado nela.

**Conferido.** `conferir_espacos.mjs`: 102 de 102. No jogo, 93 estádios passaram no teste da cena de dentro (todos menos o Serra Dourada, que nenhum clube usa como casa); as telas de doze foram olhadas uma a uma.

**Visto aceso.** Com a pirotecnia já no ramo do jogo, no Arruda e no Morumbi a fumaça sai no pé da arquibancada, na frente da torcida.

**Falta (sessão dos modelos).** O tapete com as caixas de areia aparece na vista de cima, mas não no estádio por dentro em 3D (`cenario3d/js/estadio3d.js`), que monta a ficha sem ele. Pra mostrar lá:
`comPirotecnia(ficha, saem, usados)` ou `chaoDaPirotecnia(usados)`, de `ferramentas/estadios/pirotecnia.mjs`.
