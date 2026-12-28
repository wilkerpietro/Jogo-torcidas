## O desnível das ruas em volta dos estádios: o que foi medido e como vai entrar (28/12/2026)

**O pedido.** As cenas vão ser jogadas em 3D, e hoje toda rua é plana. De cima não se nota; de perto, uma ladeira faz falta.

**A medida.** O relevo aberto (Terrain Tiles, malha de uns 30 m), lido em cima das ruas do mapa, até 230 m do meio do campo: a diferença entre os 5% mais baixos e os 5% mais altos.

| estádio | desnível | | estádio | desnível |
|---|---|---|---|---|
| Arena MRV | 53 m | | Aflitos, Allianz, Presidente Vargas | 12 m |
| Fonte Nova | 40 m | | Castelão, Arena da Baixada | 12 m |
| Independência | 38 m | | Arruda, Arena do Grêmio | 11 m |
| Neo Química Arena | 35 m | | Maracanã | 10 m |
| Morumbi | 30 m | | Ilha do Retiro, Mangueirão | 8 m |
| Brinco de Ouro | 29 m | | Beira-Rio | 7 m |
| Mineirão | 23 m | | Nilton Santos | 6 m |
| Couto Pereira | 21 m | | Vila Belmiro | 6 m |
| Barradão | 15 m | | São Januário | 13 m |

**O quanto vale.** Esse relevo pega telhado e copa junto com o chão: a Vila Belmiro é plana e deu 6 m. Só dá pra confiar que há ladeira **da Arena MRV ao Barradão** (nove estádios). Os outros ficam planos até
prova em contrário, e os números servem pra ordenar, não pra modelar.

**Como vai entrar**
- A altura de verdade vem com as fotos da rua: cada ponto do Street View traz a altitude dele, a cada 10 m de rua.
- Só no modelo 3D: o `leve3d.mjs` levanta ou abaixa tudo pela altura do chão naquele ponto, com o estádio parado no nível dele. A foto de cima não muda.
- Começa por um dos nove, depois que a cena em 3D for medida num celular.

**Pedido à sessão do motor** (`cenario3d/js/briga3d.js`). Os bonecos já andam na altura do piso (`pisoEm`). Pra rua em ladeira falta:
1. a câmera seguir o chão: o alvo soma `pisoEm(l.x, l.y)`, e a altura mínima da câmera conta do piso embaixo dela;
2. o clique e o toque: `pontoDaTela` cruza o plano y = 0; numa ladeira tem que cruzar o plano na altura do líder.
