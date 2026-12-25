## Os veículos e a polícia, modelados do zero (25/12/2026)

**O pedido.** O dono abriu esta sessão pra "modelar as demais coisas". O primeiro da fila do inventário: o que aparece em toda rua e em toda briga.

**O que mudou.**
- **A oficina** (`ferramentas/modelos/`). O carro nasce de um casco contínuo; os arcos das rodas são cavados nele, e o vidro, o farol e a pintura são recortados na
  própria chapa, então nada pisca. O letreiro, a placa, a roda e a lanterna vêm de uma folha desenhada aqui (`letreiros.py`), com texto genérico e nenhuma marca.
- **30 veículos**, com 1,5 a 4,9 mil triângulos cada:
  - 13 de rua: hatch velho, popular e novo, sedã popular e médio, SUV, perua, picape pequena e média, minivan, o besouro, a kombi e o furgão;
  - van, micro-ônibus, ônibus urbano, ônibus da caravana (a faixa sai na cor da torcida, `cor2`), caminhão-baú e caminhão de carroceria;
  - moto, moto de entrega e motoneta;
  - polícia: viatura (SUV), viatura picape com a gaiola, viatura hatch, moto da PM, van do choque, ônibus do choque, base móvel com toldo; e a ambulância.
- **As sete cenas do Blender** (rua a/b/c, praça a/b/c, pista) têm os carros e motos novos. O traçado, a máscara e os pontos do combate ficaram; a pegada de cada
  carro é a dele de verdade.

**As medidas.** O hatch novo (4,16 × 1,73 × 1,475 m, 2,55 m entre eixos) e a moto (1,31 m entre eixos) foram conferidos em ficha técnica na web. As dos outros são de
memória dos modelos brasileiros de cada tipo: a busca não trouxe ficha da kombi, da van nem dos ônibus. A moto saiu com 1,94 m de comprimento, contra 2,03 m da ficha.

**Como usar.**
- *No three.js* (briga, bancada dos estádios): `cenario3d/js/pecas3d.js`. Baixa só a peça pedida (50 a 110 KB).
  `Pecas.usar(THREE); await Pecas.carregar(['viatura', 'onibus'], true); cena.add(Pecas.peca('onibus', { cor2: '#1f8a3c', x, z, rumo }))`. Pra muitas,
  `Pecas.espalhar([{ nome, x, z, rumo, cor }])`. `PECAS[nome].pegada` é o contorno no chão, pra máscara; `sortearCarro(R)` dá um carro de rua com o peso de cada um.
- *No Blender*: `P.por_peca(K, M, 'viatura', x, y, rumo)`; `P.carro` e `P.moto` continuam com a mesma assinatura e já usam os novos.
- *Pra ver*: `ferramentas/modelos/vitrine.html` (com o servidor da raiz).

**Pedido à sessão dos arredores.** Na bancada, com `P(u, v, z)` do quadro da ficha: X = u, Z = −v, `rumo` = o ângulo em radianos a partir do leste, anti-horário. Sugestão por
estádio: 2 ou 3 viaturas e a base móvel nas bocas, a van ou o ônibus do choque na chegada da visitante, os ônibus da caravana parados na rua dela, a ambulância perto do
portão, e `sortearCarro` nas ruas de casa. É preciso esperar o `carregar` antes de fotografar.

**Pedido ao motor.** A viatura que chega na briga ainda é a de cinco caixas de `bonecos3_cena.js`. O remendo está pronto e testado:
`git apply ferramentas/modelos/pedidos/viatura_na_briga.patch`.

**Quando o `luta-dinamica` entrar.** As cenas dele usam `P.carro` e `P.moto`: basta rodar de novo os scripts (bar, subsede, sede, tretas, lojas) pra ganharem os carros novos. O
ônibus de `pesadas.py` pode virar `P.por_peca(K, M, 'onibus', ...)`.
