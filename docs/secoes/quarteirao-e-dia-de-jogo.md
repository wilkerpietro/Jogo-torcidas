## O quarteirão do estádio e o dia de jogo do lado de fora (28/12/2026)

**Pedidos do dono:** "Dialogue com a sessão que tá fazendo os demais modelos […] pra puxar logo o cardápio novo de artefatos pra você ir aplicando nas frentes das fachadas do estádio"; "Todo o quarteirão do estádio é responsabilidade sua, aí você vai anotar a área do quarteirão pra avisar à sessão que tá fazendo os arredores"; "Então você vai fazer inclusive os detalhes de dia de jogo do lado de fora: barraquinha, espetinho, etc".

**O que mudou**

- **A divisão ficou assim:** do meio-fio pra dentro é da sessão dos estádios (calçada, muro, portão, barraca, polícia na porta); da rua pra fora, da sessão dos arredores.
- **`ferramentas/estadios/quarteiroes.mjs`** (gerado por `quarteiroes.py`, das ruas do OpenStreetMap, ODbL): 89 estádios. Em metros do meio do campo, no quadro da ficha: `contorno` (no meio-fio), `guia` (os pedaços do contorno que encostam em rua), `feira` (até 20 m do estádio, onde ficam as barracas), `area` em m², `ruas` que o fecham e as cores do clube. Onde nenhuma rua fecha a volta, o contorno é o estádio mais 40 m, cortado pelas ruas que existem.
- **`ferramentas/estadios/dia_de_jogo.mjs`**: `diaDeJogo(ficha, quarteirao, cores)` enche a calçada com as peças da sessão dos modelos (`cenario3d/dados/pecas3d`). Em cada entrada: catracas, funil de gradil, tendas de revista, cones. Na da casa: a bilheteria e uma viatura. Na visitante: van do choque, viaturas, base móvel, moto e cavalaria. Na calçada, pros dois lados: espetinho, cerveja, camisa, pipoca, caldo, lanche, milho, coco, churros, isopor, mesa de bar; e lixeira, banheiro químico, orelhão, banca, caçamba. O sorteio é sempre o mesmo pro mesmo estádio; nada fica em cima de arquibancada, bloco, casa, piscina, refletor ou no corredor da entrada. A barraca de camisa e a tenda da entrada saem na cor do clube.
- **Na ficha:** `pecas: [[nome, u, v, rumo em graus, { cor, cor2 }]]` põe peça à mão (o sorteio desvia dela); `diaDeJogo: false` desliga.
- **A cena de dentro** dos 57 estádios com as entradas marcadas mostra o quarteirão de verdade (o que a ficha põe em volta, a calçada no meio-fio e o dia de jogo) no lugar do quarteirão genérico.
- **`ferramentas/estadios/fachada.mjs`**: muro com faixas e portões, painéis entre pilares, cavaletes de concreto, passos numa curva; é o que as fachadas novas usam.

**As fachadas refeitas pelas fotos da rua:** Albertão, Colosso da Lagoa, Anacleto Campanella, Bruno Daniel, Jayme Cintra, Limeirão (a bacia cavada no morro), Passo d'Areia, Barão de Serra Negra, Raulino de Oliveira, Joia da Princesa, Lacerdão, Fumeirão, Frei Epifânio, Willie Davids, Novelli Júnior, Alfredo de Castilho, Junco e Boca do Lobo.

**Segundo lote de fachadas pelas fotos da rua:** Batistão (as ripas amarelas, o muro creme e os portais), Centenário, Bento Freitas, Canindé, Castelão de São Luís, Arena Joinville, Vila Capanema, Serrinha, Arena Condá, Ulrico Mursa, Alfredo Jaconi, Santa Cruz, Café, Ary de Oliveira e Souza, Carlos Zamith, Dutrinha (hoje pintado de preto e branco), Cornélio de Barros, Etelvino Mendonça, Giulite Coutinho, Curuzu, Marizão, Moça Bonita, Nogueirão, Jonas Duarte e Zama Maciel.

**O Castelão de São Luís é enterrado:** da avenida só se veem uns 8 m de estádio; o gramado fica 14 m abaixo da rua (medida tirada da altura dos carros e dos portões nas fotos). A ficha ganhou `chao.nivel: 14` e `chao.buraco`, como no Mineirão.

**Os carros dos estacionamentos** eram caixas; agora são os da sessão dos modelos, só na cena com quarteirão. Sem ele, a ficha monta igual a antes.

**`THREE_LOCAL=pasta`** no `assar.js`: usa a cópia do three da máquina em vez da CDN, que recusa às vezes e deixava a página esperando cinco minutos.

**Conferido:** os 18 do primeiro lote assados sem alerta e testados nas duas cenas, 36 de 36 OK (quatro com o aviso de assento já conhecido, até a cena de fora ser refeita); o gerador provado em dois estádios sem quarteirão (Barradão e Arena MRV), 8 de 8 imagens iguais.

**Falta:** os testes do segundo lote; as fachadas da Arena das Dunas, Amigão, Almeidão, Frasqueirão e Souza de perto; o dia de jogo nos estádios sem as entradas na ficha.

**Pra sessão dos arredores**

- O quarteirão de cada estádio está em `QUARTEIROES[id].contorno`: não ponha casa, muro nem barraca dentro dele. Pra pôr o que é meu na cena de fora: `ficha.quarteirao = QUARTEIROES[id]` e `await carregarPecas(THREE, [ficha])` antes do `construir`; saem a calçada e as peças.
- O chão delas: `pegadasDe(diaDeJogo(ficha, q, q.cores))` devolve o polígono de cada peça no chão, pra travar o andar.
- O muro do terreno (`MURO`) sai com `arredores: false`: na cena de fora ele só entra se a ficha pedir.
