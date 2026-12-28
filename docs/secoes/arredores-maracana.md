## Maracanã no padrão novo dos arredores: o passo 1, pelo satélite (28/12/2026)

**O pedido.** "Agora os arredores são somente próximos ao estádio nas ruas imediatamente próximas", como na Vila Belmiro. O Maracanã é o terceiro da fila. O quarteirão do estádio é da sessão dos estádios.

**O que ficou do que o dono já tinha pedido**: o quarteirão reduzido de 23/12 (o bairro do oeste anda 38 m pro estádio, e o de cima da Artur Menezes, 106 m). As ruas foram medidas no lugar real e andam junto com o pedaço delas (`O` e `N` na fonte).

**Como ficou**
- **O contorno**: a Prof. Eurico Rabelo com a primeira fileira de prédios, as bocas da Visconde de Itamarati, da Isidro de Figueiredo, da Artur Menezes e da Conselheiro Olegário, a Av. Maracanã com as casas do outro lado, e a Rei Pelé
  até o muro da ferrovia. A fileira do outro lado da Av. Maracanã, que tinha saído em 24/12, voltou: é a regra nova da primeira fileira.
- **A visitante** continua chegando pela Av. Maracanã, nas marcas do dono. As duas chegadas da casa ficaram nas mesmas ruas (Artur Menezes e Conselheiro Olegário), trazidas pra dentro do contorno.
- **O rio Maracanã** corre no canal de concreto entre as pistas, com a água no fundo, a ponte da Eurico Rabelo e as duas passarelas de pedra clara. Antes era tudo asfalto.
- **O chão**: as pistas com as faixas, os canteiros do meio, a ciclofaixa vermelha, os quadriculados amarelos dos cruzamentos, as faixas de pedestre, as calçadas, as árvores e os postes, do satélite de 7 cm.
- **Os prédios** têm os andares, a altura, a cor, o telhado e o térreo que já tinham sido lidos no Street View em 24/12 (130 prédios).

**No motor**
- `casas/modelos.mjs`: o prédio do mapa com leitura (`casa`, de `casas_streetview.py`) sai com essa leitura. O modelo de casas novo a ignorava, e o prédio de oito andares virava galpão. **Vale pros outros que têm leitura (Mineirão, Beira-Rio, Moisés Lucarelli e mais) quando forem
  assados de novo.**
- `casas/chao.mjs`: `agua: true` na trincheira.
- `assar.js`: pedir um estádio leva as variantes dele junto. Antes elas ficavam pra trás em silêncio, com a escala antiga em cima da imagem nova.
- `assar.js` e `vistas.js` usam a cópia local da biblioteca 3D (`cdn_local.mjs`), como os testes. A falha de rede do jsDelivr derrubava a assada.

**Estimado, até as fotos da rua**: a fundura do canal (3,6 m), o tamanho das árvores e a fachada de cada prédio, que é inventada em cima da leitura. Falta o guarda-corpo do canal.

**Pra sessão dos estádios**: a calçada do lado do estádio é provisória. Faltam no quarteirão a ciclovia de asfalto que serpenteia na esplanada, o piso claro com as linhas cinza e o parque aquático, que hoje é um bloco liso.

**Conferido (28/12)**
- A assada: 348 casas, 0 falhas, "caminho até o portão: todos" nas três cenas (a de sempre e as duas do Fla-Flu).
- O teste no jogo, só dos arredores: 0 falha; entraram 253 de 253 da Jovem Fla, 182 de 182 da Raça e 13 de 14 da visitante. O Fla-Flu foi conferido só pelo caminho: o teste não deixa escolher o adversário.
- **Falta**: as fichas casa por casa pelas fotos e as duas rodadas de foto × jogo.
