## As cenas de bairro refeitas no Blender, três variações de cada (25/12/2026)

**O pedido.** "Pelo menos três variações de cada cena, exceto os arredores"; "o ambiente deve ser urbano de favela, classe baixa ou média"; as imagens antigas "só como modelo
pra se inspirar em refazer a cena do zero".

**O que mudou** (`ferramentas/blender/bairro.py`):

| cena do jogo | a | b | c |
|---|---|---|---|
| Bar da lagoa (`bairro-f2`) | a lagoa atrás do bar, estrada de terra | o açude do lado, deque e canoa | o canal de concreto na favela |
| Becos (`bairro-f3`) | o largo onde os becos se cruzam | o beco em S, com o tanque | a escadaria e a vala |
| Pracinha (`bairro-f4`) | o triângulo de cimento quebrado | arborizada, com coreto | o terreiro de terra com traves |

- **Os quarteirões fecham.** As casas nascem de frente pra cada beira, mesmo a inclinada, sem uma entrar na outra, e o lote que não cabe se divide até caber.
- **O miolo visto de cima** deixou de ser um tapete de laje cinza-escura: tem telha, fibrocimento, laje clara, laje de manta vermelha, varal e quintal com árvore. Vale também
  pra rua a/b/c e praça a/b/c, que foram refeitas.
- **A laje** clareou: o concreto da foto saía quase preto.
- **O chão na foto de cima** mistura a mesma textura em dois tamanhos, e o quadriculado repetido sumiu. No palco 3D já existia o shader do jogo.
- **As texturas saíram de dentro dos modelos** (`publicar.py`): eram três quartos do peso, repetidas em cada cena. Ficam uma vez só em `cenario3d/img/texturas/cenas/`, e o navegador
  reaproveita de uma cena pra outra. As sete cenas antigas passaram de 22 MB pra 5,6 MB de modelo, mais 4,4 MB de texturas comuns.
- **No jogo não mudou código**: a cena sorteia uma variação sozinha, porque a ficha diz qual é a base. `?cena3d=bairro-f3-b` escolhe.

**Os pontos do combate** são os das cenas antigas, postos no chão livre mais perto e só onde dá pra chegar andando do nosso bonde.

**Conferido.** Abertas no jogo, sem erro no console: `bairro-f2-a`, `f2-c`, `f3-a`, `f3-c`, `f4-a`, `f4-c`. **Não medido**: o equilíbrio da briga nas cenas novas e o tempo de quadro no celular.

**Quando o `luta-dinamica` entrar.** Os modelos dele ainda levam as texturas dentro. Basta publicar de novo com este `publicar.py`.
