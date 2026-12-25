## As cenas de bairro refeitas no Blender, três variações de cada (25/12/2026)

**O pedido.** "Pelo menos três variações de cada cena, exceto os arredores"; "o ambiente deve ser urbano de favela, classe baixa ou média"; as imagens antigas "só como modelo
pra se inspirar em refazer a cena do zero".

**O que mudou** (`ferramentas/blender/bairro.py`):

| cena do jogo | a | b | c |
|---|---|---|---|
| Bar da lagoa (`bairro-f2`) | a lagoa atrás do bar, estrada de terra | o açude do lado, deque e canoa | o canal de concreto na favela |
| Becos (`bairro-f3`) | o largo onde os becos se cruzam | o beco em S, com o tanque | a escadaria e a vala |
| Pracinha (`bairro-f4`) | o triângulo de cimento quebrado | arborizada, com coreto | o terreiro de terra com traves |
| Quadra do parque (`bairro-m1`, e `m1-rua` só na rua) | a quadra poliesportiva | a pista de skate | o campinho cercado |
| Praça do lago (`bairro-m2`) | o lago e os canteiros | o chafariz e o caramanchão | a igrejinha |
| Quiosque (`bairro-m3`) | o calçadão com as mesas | a feira livre | os trailers de lanche |
| Rua de classe média (`rua-media`) | casas de muro e jardim | os predinhos com estacionamento | a avenida de canteiro arborizado |
| Praça nobre (`bairro-n1`) | o espelho d'água | o café e o parquinho | os caminhos em cruz |
| Corredor comercial (`bairro-n2`) | o calçadão | o camelódromo | a rua dos bares |
| Society (`bairro-n3`, e `n3-bar` só no pátio) | o campo de grama | a arena de areia | duas quadras |
| Rua nobre (`rua-nobre`) | os condomínios | as torres | os casarões de muro |
| Porta do CT (`ct`) | o muro branco | a grade verde | o muro pichado |
| Casa de piscina (`casa-piscina`) | a casa de praia | a chácara | a resenha na laje |

- **Os quarteirões fecham.** As casas nascem de frente pra cada beira, mesmo a inclinada, sem uma entrar na outra, e o lote que não cabe se divide até caber.
- **O miolo visto de cima** deixou de ser um tapete de laje cinza-escura: tem telha, fibrocimento, laje clara, laje de manta vermelha, varal e quintal com árvore. Vale também
  pra rua a/b/c e praça a/b/c, que foram refeitas.
- **A laje** clareou: o concreto da foto saía quase preto.
- **O chão na foto de cima** mistura a mesma textura em dois tamanhos, e o quadriculado repetido sumiu. No palco 3D já existia o shader do jogo.
- **As texturas saíram de dentro dos modelos** (`publicar.py`): eram três quartos do peso, repetidas em cada cena. Ficam uma vez só em `cenario3d/img/texturas/cenas/`, e o navegador
  reaproveita de uma cena pra outra. As sete cenas antigas passaram de 22 MB pra 5,6 MB de modelo, mais 4,4 MB de texturas comuns.
- **No jogo não mudou código**: a cena sorteia uma variação sozinha, porque a ficha diz qual é a base. `?cena3d=bairro-f3-b` escolhe.

- **O mobiliário** é novo (`ferramentas/modelos/mobilia.py`): lixeira, sacos de lixo, engradado, orelhão, trailer, quiosque, academia e parquinho. Entram também a mesa com guarda-sol,
  a canoa, a tabela de basquete, a espreguiçadeira e a churrasqueira.

**Pedido ao motor.** A porta do CT e a casa de piscina só abrem na cena nova com uma linha a mais em `briga3d.js`: `git apply ferramentas/modelos/pedidos/cenas_com_variante.patch`. Sem ela, as duas
seguem na foto antiga. Na casa de piscina ninguém entra mais na casa: a briga é no quintal, e o esconderijo da faixa passou pro fundo dele.

**Os pontos do combate** são os das cenas antigas, postos no chão livre mais perto e só onde dá pra chegar andando do nosso bonde.

**Conferido.** 48 das 52 cenas abertas no jogo, sem erro no console; as quatro restantes (`m1-rua-b` e `c`, `n3-bar-b` e `c`) usam o mesmo modelo de outras que abriram. A porta do CT e a casa de
piscina foram abertas com o remendo do motor. A noite foi vista em `f4-a` e `f2-a`, antes de ganharem mais postes. Uma briga simulada em cada uma de 48 cenas (20 contra 20, sem jogador): todas
terminam e ninguém fica preso.

**Não medido.** O tempo de quadro no celular. O equilíbrio também não: sem jogador, um lado quase sempre leva tudo, e uma briga por cena não diz nada. No bar da lagoa o lado que vence mudou da foto
antiga pra cena nova (duas brigas de cada).

**Quando o `luta-dinamica` entrar.** Os modelos dele ainda levam as texturas dentro. Basta publicar de novo com este `publicar.py`.
