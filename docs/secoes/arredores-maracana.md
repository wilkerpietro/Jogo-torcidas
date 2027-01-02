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

**Estimado, até as fotos da rua**: a fundura do canal (3,6 m), o tamanho das árvores e a fachada de cada prédio, que é inventada em cima da leitura. Falta o guarda-corpo do canal.

**Pra sessão dos estádios**: a calçada do lado do estádio é provisória. Faltam no quarteirão a ciclovia de asfalto que serpenteia na esplanada, o piso claro com as linhas cinza e o parque aquático, que hoje é um bloco liso.

**Conferido (28/12)**
- A assada: 348 casas, 0 falhas, "caminho até o portão: todos" nas três cenas (a de sempre e as duas do Fla-Flu).
- O teste no jogo, só dos arredores: 0 falha; entraram 253 de 253 da Jovem Fla, 182 de 182 da Raça e 13 de 14 da visitante. O Fla-Flu foi conferido só pelo caminho: o teste não deixa escolher o adversário.

**As fotos da rua (29/12/2026).** 99 panoramas de maio de 2024, 86 alinhados com o satélite. A primeira fileira virou ficha, prédio por prédio (`fontes/estadio-maracana/mar_casas.py`):
- **A Prof. Eurico Rabelo inteira**, da Avenida Maracanã à Conselheiro Olegário: 17 prédios, com andares, altura, cor, janelas, varandas, térreo, grade e muro. A leitura de 24/12 errava a altura de vários: o azul tem 8 andares (dizia 5), o da esquina da Visconde de Itamarati tem 8 (dizia 6), o do bar tem 7 (dizia 8).
- **A Avenida Maracanã**, do meio até a Eurico Rabelo: 19 casas e prédios.
- A planta é a do mapa; onde ela invadia a calçada, a frente segue a parede da foto. Letreiro sai genérico e os muros grafitados, com desenho nosso.
- O modelo 3D da chegada foi refeito.

**Conferido (29/12)**: uma rodada de foto contra jogo em oito prédios da Eurico Rabelo, e seis vistas da rua; o lado da Avenida Maracanã foi olhado só no jogo, sem a foto do lado.

**O trecho que faltava da Avenida Maracanã (30/12)**: os primeiros 150 m, do lado da Mata Machado, agora saem de 13 fotos de frente de maio de 2024. Onze peças: o muro verde pichado com a árvore grande, o prédio creme de quatro pavimentos, o galpão antigo com o muro
verde-água pintado, o sobrado azul e branco, o prédio de dez andares do recuo, as duas casas do portão verde, os chalés geminados laranja e branco, o condomínio de dez andares das varandas de toldo azul e a casa azul-clara. A pintura dos muros é desenho nosso.

**Conferido (30/12)**: a assada (e as duas dos clássicos), 0 falha, caminho até o portão; de cima e em 3D, todo mundo da casa entra (250 e 174 a 210) e a visitante também, menos a segurada de propósito; sete vistas contra as fotos, uma rodada.

**As bocas das quatro ruas (30/12)**: mais 20 peças, das fotos de maio de 2024, os primeiros 30 a 45 m de cada lado. Visconde de Itamarati: o muro grafitado que dobra a esquina, o prédio branco de frisos azuis, o condomínio de sacadas. Isidro de Figueiredo: a casa do muro de tijolinho, o casarão atrás da primavera, o prédio estreito de tijolinho. Artur
Menezes: a continuação do condomínio de varandas, o prédio creme e telha, o muro do conjunto. Conselheiro Olegário: a casa verde-menta, o prédio creme de grade em losango, a casa azul e o prédio do jardim pendurado.
- No jogo a Eurico Rabelo é encurtada: cada lado de rua anda junto com o trecho em que encosta (`TRECHOS`). A primeira versão saiu no lugar real, e não no do jogo, e foi corrigida.
- Os prédios do mapa que caíam em cima das casas medidas saem sozinhos (`fora_do_mapa`).

**Conferido (30/12)**: a assada (e as duas dos clássicos), 0 falha, caminho até o portão; de cima e em 3D, todo mundo da casa entra e a visitante também, menos a segurada de propósito; `pacote`, `cenas` e `brigas`, 28 de 28; 12 vistas, duas rodadas.

**Na junção (30/12)**: o modelo 3D gravado do Maracanã foi refeito (`publicar3d.js` e `publica3d.sh`). Ele não se atualiza sozinho, e sem isso as casas novas só apareceriam na vista de cima. Refeito de novo em 31/12, com as bocas das ruas.

**Falta**: a segunda rodada de foto contra jogo no resto da avenida. Do lado norte da Isidro de Figueiredo sobra um terreno vazio depois das casas medidas.
