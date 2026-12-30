## São Januário no padrão novo dos arredores: o passo 1, pelo satélite (28/12/2026)

**O pedido.** São Januário é um dos 21 de 16/11. O contorno segue o desenho da Vila Belmiro; o quarteirão, com o campo e as piscinas, é da sessão dos estádios.

**Como ficou**
- **A Avenida Roberto Dinamite**, na frente da fachada histórica: a pista, o pátio de carros com as vagas no meio, a segunda pista, a fileira de árvores e o campinho de grama.
- **A Ricardo Machado** (oeste), **a Francisco Palheta** (norte) com a curva pro Bonfim, e a boca da São Januário (nordeste).
- **A visitante** chega pelo fim da Francisco Palheta, nas marcas do dono. As três chegadas da casa vieram pra dentro do contorno: a da Ricardo Machado e a da Ferreira de Araújo na mesma rua; a terceira, da Henrique Chaves, passou pro leste da avenida.
- **O meio do campo** foi acertado (`meioDoCampo: [0.6, -2.8]`).

**Casas inventadas.** O mapa tem só 57 prédios em volta. Até as fotos da rua, 75 casas são inventadas nos vãos, e o lado oeste da Ricardo Machado ainda está com buracos.

**Pra sessão dos estádios**: a fachada avança até o meio-fio da avenida. No satélite há uns 3 m de calçada na frente dela.

**Conferido**: 0 falhas, "caminho até o portão: todos", e o teste no jogo com 0 falha.

**As fotos da rua (30/12/2026).** 78 panoramas, quase todos de março e abril de 2026. As duas ruas de casas viraram ficha (`fontes/estadio-sao-januario/jan_casas.py`, 30 peças):
- **A Ricardo Machado, do lado da Barreira do Vasco**: o prédio vermelho atrás do tapume laranja, a loja de variedades, a igreja verde-clara de janelas góticas, os bares de placa vermelha, o quiosque de lanche laranja com o hambúrguer, o prédio cinza-chumbo, o andar rosa da loja de roupas e as lojas da esquina.
- **A Francisco Palheta**: o muro velho de tijolo todo pichado com a barraca de lanche, o posto de testa azul com a loja e as palmeiras, o muro do mural preto e branco, o muro comprido de reboco e o galpão de telhado em arco. O satélite enganava: o "prédio" do meio era a cobertura do posto.
- Eram inventadas ou galpões lisos. O formato das ruas não mudou, e as fichas servem também pro formato único.
- Letreiro sai genérico; o mural e o grafite são desenho nosso.
- No motor: a ficha pode tirar um prédio do mapa que não tem número (vale a ordem dele na lista).

**O terreno é plano**: 0,8 m de diferença entre o ponto mais alto e o mais baixo.

**Conferido (30/12)**: a assada, 0 falha, caminho até o portão; de cima e em 3D, todo mundo entra (200 a 205 da primeira torcida); os testes `pacote` e `cenas`, 10 de 10; 14 vistas contra as fotos, uma rodada.

**Falta**: a Roberto Dinamite do lado sul (as fotos já estão baixadas) e a boca da rua do Bonfim.
