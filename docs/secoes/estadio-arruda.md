## Arruda pelas fotos e pelo satélite de perto (25/12/2026)

**O pedido.** "voce vai iniciar sem parar os trabalhos em cada um desses estádios [...] modelar a parte interna, fachada e arredores com a máxima
precisão". É o 20º da lista. A ficha saiu de dentro do `fichas.mjs` e virou `fichas/estadio-arruda.mjs`.

**Como foi medido.** Satélite de 8 px/m no quadro da ficha, lado por lado com grade de 5 m. As quatro torres de luz mostraram quanto a imagem é
oblíqua: o que é alto aparece 0,24 m mais pra baixo e 0,11 m mais pra direita por metro de altura. Cada ponto da ficha leva a altura dele e é corrigido.

**O que mudou.**
- O andar de baixo tem 9 a 11 m de fundura e abre pra 21 m na social, com o fosso largo na frente dela.
- O andar de cima tem os dois degraus nos lugares do satélite (no leste, em u -15, e no norte, em v 16). Antes eram cinco degraus iguais. Do lado do
  canal ele chega a uns 28 m, e acaba em corte reto dos dois lados da social.
- A pintura tricolor é a do satélite, polígono por polígono, nos dois andares. As escadas, as bocas e as passagens pro gramado foram medidas uma a uma.
- A social: o banco vermelho em trechos vivos e desbotados, a circulação, as cadeiras e a laje de concreto com as vigas claras.
- Em volta do campo, o gramado de quinas cortadas, a faixa de terra, o piso verde-água e os bancos vermelhos.
- A fachada: os pórticos de concreto com a perna inclinada do lado do canal, a social com as faixas brancas entre os pilares e as caixas das
  entradas, os letreiros "SANTA CRUZ" e "ESTÁDIO JOSÉ DO REGO MACIEL" e as quatro torres de treliça.

**Fotos descartadas.** Externa 2, externa 6 e interna 6: servem pra estrutura, mas a pintura de losangos é antiga. A interna 3 é montagem. A interna 5
é um pedaço quebrado da social, sem vista do estádio. Os patrocínios das fotos não entram.

**No gerador** (chaves opcionais): `pintaEm` (pinta pelo ponto em metros), `fundoLaje` (a laje inclinada por baixo do lance), `laminas` (pórticos e
mãos-francesas), `galerias` em lista e `normal` da cobertura com beira medida em pontos. As réguas ficam em `ferramentas/estadios/medir.mjs`.
O Mangueirão e a Fonte Nova, assados antes e depois, saíram iguais byte por byte.

**Conferido.** Assado: chão um só, marcadores na ilha maior, túnel ao alcance dos dois, nenhum bonde na beira. Teste das cenas com 0 falha, dentro e nos
arredores.

**O que falta.** As alturas são estimadas pelas fotos. O fundo das cadeiras debaixo da laje e a cor de cada bloco de cadeiras da social de cima também.
O escudo do leste sai simplificado. A fachada foi feita só pelas fotos aéreas, sem o Street View (a cota do dia tinha acabado).
Pra sessão dos arredores: a cena de fora ainda é a imagem assada com a ficha velha; vale regravar.
