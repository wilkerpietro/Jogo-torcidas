## Os arredores vão ser jogados em 3D: o peso das cenas (28/12/2026)

**O pedido.** O dono: "saiba que as cenas de arredores e dentro do estádio vão ocorrer em 3d".

**O que muda.** As ruas, as casas e as barreiras já são modelo 3D, mas até hoje só precisavam ficar boas na foto de cima. Agora contam também o peso, a vista do chão e o desnível entre a rua e o estádio.

**O peso** (`ferramentas/estadios/peso3d.js`), em triângulos, a cena de fora inteira:

| estádio | antes | agora |
|---|---|---|
| Barradão | 0,92 milhão | 0,51 milhão |
| Vila Belmiro | 1,91 milhão | 0,91 milhão |
| Maracanã | 3,67 milhões | 1,24 milhão (0,55 é o estádio) |

**De onde vinha.** As janelas eram 86% das casas do Maracanã: cada uma abria um buraco de verdade na parede, com caixilho, folhas e vidro.

**O que mudou**
- **A janela chapada** (`casas/janelas.mjs`): a janela inventada dos andares de cima, dos lados e do fundo é uma chapa em cima da parede, com o caixilho e as folhas. A que foi lida na foto e a do térreo da frente continuam de verdade. Comparado na rua, no Maracanã: a cara é a mesma.
- **A casa fora do contorno** sai sem jardim e sem muro trabalhado (`simples`): dali ninguém passa.
- **A loja inventada** fica de porta fechada: aberta, ela era oca.

**O que falta, nesta ordem**
1. Juntar os materiais iguais do entorno e do estádio: no Maracanã são 1.011 materiais em 1.050 malhas, uma chamada de desenho cada.
2. Dividir em pedaços, pra desenhar só o que a câmera vê, com uma versão simples pra longe.
3. Publicar a primeira cena no palco 3D (`cena3d_*.js`, o pedido da sessão do motor) e medir num celular de verdade. **Nada disso foi testado no 3D do jogo ainda.**
4. O desnível entre a rua e o estádio, onde ele existe (Mineirão, Barradão).
