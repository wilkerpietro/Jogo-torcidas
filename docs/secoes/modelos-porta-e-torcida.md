## A porta do estádio, os adereços de torcida e a cavalaria (25/12/2026)

**O pedido.** Seguindo a fila do inventário: depois dos veículos, o que fica em volta do portão e o que a torcida carrega.

**O que mudou** (tudo na oficina `ferramentas/modelos/`, no mesmo formato dos veículos):
- **Porta do estádio** (`porta.py`): barraca de espetinho com a brasa, cerveja no isopor com guarda-sol, isopor de alça, carrinho de pipoca, carrinho de lanche, barraca e
  varal de camisas, banca de caldo de cana; tenda de revista com o pórtico, gradil de 2 m, catraca, entrada de quatro catracas, bilheteria, cone, cavalete, barreira plástica,
  banheiro químico (um ou quatro), caçamba de entulho de 5 m³, mesa de bar, caixa de som, torre de luz.
- **Adereços** (`torcida.py`): surdo, caixa, repique, a bateria no chão, bandeira listrada, bandeira e bandeirão de bambu com estampa, feixe de bambus, faixa de 6 m, faixa
  amarrada no gradil, sinalizador, guarda-chuva, megafone, troféu.
- **Cavalaria** (`cavalo.py`): o cavalo com sela, manta e viseira, e o mesmo com o PM montado.
- **Nas cenas**: a mesa de plástico da rua, da praça e da pista e os ambulantes da pista já são os novos, e ficam em cima da calçada (antes nasciam na altura da rua).

**As cores.** `cor` e `cor2` pintam a lona, a camisa do varal, o casco do surdo. A faixa e a bandeira com estampa recebem a imagem de verdade da torcida:
`Pecas.peca('faixa_gradil', { imagem: 'img/faixas/cearamor.webp' })`.

**Conferido.** Cada peça vista no Blender ou no three.js; as sete cenas abertas no jogo (`ferramentas/modelos/testar.mjs`), sem erro no console. A noite foi vista só na
vitrine, não dentro de uma cena do jogo.

**Falta.** As peças ainda não aparecem nos arredores dos estádios (depende da sessão dos arredores), nem os instrumentos na mão dos bonecos (motor).

**Pedido aos arredores.** O `decor` `ambulante` do `estadio_lowpoly.mjs` pode virar `Pecas.peca` com `espetinho`, `cerveja`, `lanche`, `pipoca` e `camelo` (este com as duas cores
do clube). A frente de cada peça olha pro +x. No portão: `catracas`, `tenda_revista`, `faixa_gradil`, `banheiros`; na rua fechada, `barreira`, `cone` e `cavalaria`.

**Pedido ao motor.** O surdo, a caixa e o repique de `bonecos3_cena.js` podem usar `surdo`, `caixa` e `repique` daqui (o centro do fundo está na origem, a pele em cima).
