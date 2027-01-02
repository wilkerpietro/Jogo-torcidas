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

**Ainda estimado**: a fachada do anexo do CFO.

**Pra sessão dos estádios**: o concreto liso do quarteirão e a calçada do lado do estádio são provisórios, só pra fechar a rua. Faltam nele o gradil, as escadas, as covas e o campinho.

**Correção no mesmo dia.** A primeira gravação levou só a cena do Fortaleza: a do Ceará e as dos clássicos ficaram com a escala antiga em cima da imagem nova. `assar.js` agora leva as variantes junto com o estádio. Ao gravar as quatro, a visitante do Ceará e o
terceiro bonde do clássico nasciam fora do contorno; a chegada da Regina de Fátima andou 32 m pra dentro, e a da Amâncio Pereira, 9 m.

**Conferido (28/12)**
- A assada das quatro cenas: 1115 casas, 0 falhas, "caminho até o portão: todos" em cada uma.
- O teste no jogo, só dos arredores, com 0 falha: com o Fortaleza em casa, 150 de 150 da TUF, 66 de 66 da JGT e 30 de 31 da visitante; com o Ceará em casa, 150 de 150 da Cearamor, 50 de 50 da MOFI, 19 de 19 da Aliança e 37 de 38 da visitante.
- Um alerta com o Ceará em casa: o assento da Aliança não bate com o setor dela na cena de dentro (78° contra 159°). É da cena de dentro, da sessão dos estádios.
- Os clássicos foram conferidos só pelo caminho: o teste não deixa escolher o adversário.
- `cruza.py` sem casa dentro de casa. `conferir.mjs` ainda avisa de quatro paredes sobre a calçada (2003, 2011, 2013 e 2014): ficam pra acertar com as fotos.

**As fotos da rua (29/12/2026).** 81 panoramas, quase todos de novembro e dezembro de 2024 (os da Pedro Sampaio, de maio de 2023), alinhados com o satélite. As fachadas do lado leste da Paulino Rocha e da Pedro Sampaio foram lidas em metros.
- **O que o satélite tinha enganado**: o "galpão grande" da esquina da Trajano é a **cobertura de um posto de gasolina**, aberta embaixo; o "galpão cinza" da Regina de Fátima é um **armazém velho de telhado em arco**, grafitado; a "casa de cobertas azul e branca" é um **restaurante marrom de dois andares**, com terraço; e as "casas de telha" da Pedro Sampaio são **três sobrados**, o amarelo, o branco e o rosa.
- **O que entrou**: o muro de painéis pintados do norte, com o outdoor; o muro escuro de cacos de vidro e o abrigo de ônibus; a lanchonete de testa amarela com os fícus podados; o muro branco do depósito; a loja verde do posto; a pizzaria e a loja bege; os muros e outdoors até a Pedro Sampaio; e a locadora de máquinas.
- **Os postes** do lado leste são os de verdade, um por um, com a fiação e os transformadores. O guarda-corpo da trincheira é de mourão e cano, como nas fotos.
- Letreiro e outdoor saem com texto genérico, e o grafite com desenho nosso.
- As paredes sobre a calçada (2011, 2013 e 2014) se resolveram com as fotos. Sobra a 2012, 0,6 m.

**Conferido (29/12)**: duas rodadas de foto contra jogo, 14 vistas; a assada das quatro cenas, 0 falha, caminho até o portão em todas; no jogo, com o Fortaleza e com o Ceará em casa, todos os bondes entraram.

**O ginásio do CFO** é um mosaico de placas verdes, bege e cinza com o topo branco (era branco inteiro); a altura de 23 m foi conferida pela distância.

**O modelo 3D** do Castelão e o do Maracanã foram refeitos com isso e com as barracas em volta (a `montar3d` da bancada passou a usar a montagem do jogo, `chegada.mjs`). Sem placa de vídeo: 19 a 20 quadros por segundo.

**Falta**: o interior do pátio da locadora, que ainda tem casas do mapa.

O grafite do armazém, que tinha ficado escondido atrás da pintura, aparece desde a gravação seguinte.
