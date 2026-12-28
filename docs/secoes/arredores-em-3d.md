## Os arredores vão ser jogados em 3D: o peso das cenas (28/12/2026)

**O pedido.** O dono: "saiba que as cenas de arredores e dentro do estádio vão ocorrer em 3d".

**O que muda.** As ruas, as casas e as barreiras já são modelo 3D, mas até hoje só precisavam ficar boas na foto de cima. Agora contam também o peso, a vista do chão e o desnível entre a rua e o estádio.

**O peso medido** (`ferramentas/estadios/peso3d.js`), a cena de fora inteira:

| estádio | triângulos | malhas | materiais |
|---|---|---|---|
| Barradão | 0,9 milhão | 477 | 466 |
| Vila Belmiro | 1,9 milhão | 552 | 492 |
| Maracanã | 3,7 milhões | 1051 | 1011 |

**É pesado demais pro jogo.** Mais de 80% está nas casas, nas plantas e no chão medido.

**O que falta fazer, nesta ordem**
1. O que está fora do contorno sai simples (a caixa com o telhado, a árvore leve): dali ninguém passa.
2. Juntar os materiais iguais do entorno da ficha, que hoje é um por peça.
3. Dividir em pedaços, pra desenhar só o que a câmera vê, com uma versão simples pra longe.
4. Publicar a primeira cena no palco 3D (`cena3d_*.js`, o pedido da sessão do motor) e medir num celular de verdade.
