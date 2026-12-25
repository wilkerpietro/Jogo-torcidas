## A borda fechada com cavaletes e grades, e a rua mais cheia (dono, 25/12/2026)

**O pedido.** "Avise a sessão principal que todas as cenas terão cavaletes e grades que limitarão as cenas nas respectivas bordas pro jogador entender que dali não passa. Crie mais
variedade de ambientes na rua como mais barracas, mais artefatos de praça, mais artefatos urbanos no geral."

**A borda** (`ferramentas/blender/ambiente.py`, `fechar_bordas`). O programa lê onde se anda e fecha cada trecho que chega na beira do tabuleiro. Na boca de rua: barreira laranja e branca,
cavalete, gradil e a placa RUA FECHADA no meio. Na beira comprida (praça, parque): gradil com um cavalete de placa a cada cinco módulos. A fila fica a 85 cm da beira, pra aparecer também
na foto de cima, e bloqueia. O ponto de fuga continua na frente dela: quem corre some na ponta da rua, como antes.

**Sem parede invisível no meio.** A briga pequena na rua do parque (`bairro-m1-rua`) e no barzinho do society (`bairro-n3-bar`) usava um pedaço fechado da cena, sem nada mostrando o limite. Agora
usa a cena inteira.

**46 peças novas** (`ferramentas/modelos/urbano.py`; o catálogo passou de 81 pra 127):
- barracas de frutas, pastel, churros, coco, milho, açaí, flores, capinha de celular e brinquedos; banca de jornal, chaveiro, bicicleta de café;
- praça: banco de madeira, mesa de xadrez, mesa de pingue-pongue, busto, relógio, bebedouro, bicicletário, canteiro, vaso, lixeiras de reciclagem, pergolado, palquinho;
- rua: contêiner de lixo, hidrante, caixa de correio, armário de telefonia com cartaz, placas, semáforo, ponto de táxi, carroça de papelão, carrinho de mão, obra na calçada, sofá e
  geladeira largados, pneus, cachorro caramelo, cadeiras na calçada, frades, placa de vende-se, capelinha.

**Quem distribui** (`mobiliar`): encosta cada peça numa parede ou muro, de frente pra rua, com 2,6 m livres na frente e 5 m entre uma e outra; no aberto da praça, 7 m. Longe de onde os
bondes nascem. O tema muda com o lugar (popular, médio, comércio) e a mesma cena sai sempre igual.

**Onde nada entra** (`K.vetados`): a quadra, o campo e o parquinho. Na primeira rodada um pergolado caiu dentro da quadra; as 13 cenas afetadas foram refeitas.

**Detalhe pequeno que ficou.** Na praça dos trailers (`m3-c`) o guarda-sol das flores encosta num trailer.

**A precisão do modelo** subiu de 14 pra 17 bits: em 14 a posição arredondava em 1,2 cm e a placa afundava na chapa.
