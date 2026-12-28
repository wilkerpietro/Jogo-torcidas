## Pedido à sessão dos estádios: as cadeiras ruidosas (28/12/2026)

**O dono:** "o mineirão também tá ruidoso".

**De onde vem**, na foto de cima do Mineirão: (1) o padrão `mosaico` sorteia, cadeira a cadeira, entre dois cinzas; (2) cada cadeira faz a própria sombra, que vira um contorno escuro; (3) a foto é tirada no tamanho final,
sem suavizar, e no canto noroeste do anel de baixo as fileiras viram um chuvisco.

**A correção, testada num recorte do Mineirão** (não na foto inteira):
1. `git apply ferramentas/modelos/pedidos/cadeiras_sem_ruido.patch`: dois tons parecidos dão a cor do meio com pouca variação. O mosaico de cores diferentes (vermelho e branco, por exemplo) não muda.
2. Na `bancada.html`, `castShadow = false` nas malhas instanciadas de nome `cadeira…`.
3. Fotografar com o dobro do tamanho e reduzir pra 3072 × 2048.

Vale pra todo estádio de `mosaico` em tons parecidos, não só o Mineirão: refazer as fotos deles. O canto noroeste melhora, mas não some: ali as fileiras estão apertadas demais no próprio desenho da ficha.

O item 1 também limpa o estádio por dentro em 3D, que usa o mesmo gerador.
