## Castelão no padrão novo dos arredores: o passo 1, pelo satélite (28/12/2026)

**O pedido.** "Agora os arredores são somente próximos ao estádio nas ruas imediatamente próximas", com a cauda da visitante, como na Vila Belmiro. O Castelão é o segundo da fila. O quarteirão do estádio
é da sessão dos estádios.

**Como ficou**
- **O contorno**: a Paulino Rocha com a primeira fileira do outro lado, a rotatória, a rua do norte e a boca da Amâncio Pereira, da Crisanto Arruda, da Trajano de Morais, da Regina de Fátima e da Pedro Sampaio. A
  **cauda** é a Alberto Craveiro, uns 110 m pro oeste depois do portão da visitante.
- **As marcas do dono valem todas.** As chegadas vieram pra dentro do contorno (`marcasEm`, novo em `arredores_marcas.mjs`: vale nas quatro variantes de mandante e clássico):
  - com o Fortaleza em casa, a visitante sai da cauda, a TUF da Trajano de Morais e a JGT da Amâncio Pereira;
  - com o Ceará em casa, a visitante sai da Regina de Fátima, a Cearamor da cauda, a MOFI da rua do norte e a Aliança da Paulino Rocha.
- **O que o dono aprovou em 22/12 e só existia no modelo do Blender agora está na cena do jogo**: a rotatória com a ilha de grama seca e as palmeiras-azuis, a trincheira do túnel com o fundo a 6,5 m e a rampa, as duas
  pontes com a mureta branca e o guarda-corpo azul, o bico de concreto com a mureta, o terreno baldio atrás do guarda-corpo de tubo, o outdoor (sem marca) e o CFO só com o ginásio branco e o gradil verde.
- **No motor**: a `trincheira` no `.chao.json` (o chão se abre, com paredes, rampa e canteiro no fundo; só se anda na rua que passa por cima, `ponte: true`) e `so_medidas`.
- **O chão**: as pistas, os canteiros, as calçadas de bloquete vermelho, as faixas e os postes, do satélite de 7 cm. A fonte está em `arredores/fontes/estadio-castelao/`.

**Estimado, até as fotos da rua**: as cores e as alturas dos prédios, os muros, os postes e a fachada do ginásio. As casas ainda não têm janela nem porta.

**Pra sessão dos estádios**: o concreto liso do quarteirão e a calçada do lado do estádio são provisórios, só pra fechar a rua. Faltam nele o gradil, as escadas, as covas e o campinho.

**Correção no mesmo dia.** A primeira gravação levou só a cena do Fortaleza: a do Ceará e as dos clássicos ficaram com a escala antiga em cima da imagem nova. `assar.js` agora leva as variantes junto com o estádio. Ao gravar as quatro, a visitante do Ceará e o
terceiro bonde do clássico nasciam fora do contorno; a chegada da Regina de Fátima andou 32 m pra dentro, e a da Amâncio Pereira, 9 m.

**Conferido (28/12)**
- A assada das quatro cenas: 1115 casas, 0 falhas, "caminho até o portão: todos" em cada uma.
- O teste no jogo, só dos arredores, com 0 falha: com o Fortaleza em casa, 150 de 150 da TUF, 66 de 66 da JGT e 30 de 31 da visitante; com o Ceará em casa, 150 de 150 da Cearamor, 50 de 50 da MOFI, 19 de 19 da Aliança e 37 de 38 da visitante.
- Um alerta com o Ceará em casa: o assento da Aliança não bate com o setor dela na cena de dentro (78° contra 159°). É da cena de dentro, da sessão dos estádios.
- Os clássicos foram conferidos só pelo caminho: o teste não deixa escolher o adversário.
- `cruza.py` sem casa dentro de casa. `conferir.mjs` ainda avisa de quatro paredes sobre a calçada (2003, 2011, 2013 e 2014): ficam pra acertar com as fotos.
- **Falta**: a fachada de cada casa pelas fotos da rua, e as duas rodadas de foto × jogo.
