## O quarteirão do estádio e o dia de jogo do lado de fora (28/12/2026)

**Pedidos do dono:** "Dialogue com a sessão que tá fazendo os demais modelos […] pra puxar logo o cardápio novo de artefatos pra você ir aplicando nas frentes das fachadas do estádio"; "Todo o quarteirão do estádio é responsabilidade sua, aí você vai anotar a área do quarteirão pra avisar à sessão que tá fazendo os arredores"; "Então você vai fazer inclusive os detalhes de dia de jogo do lado de fora: barraquinha, espetinho, etc".

**O que mudou**

- **A divisão ficou assim:** do meio-fio pra dentro é da sessão dos estádios (calçada, muro, portão, barraca, polícia na porta); da rua pra fora, da sessão dos arredores.
- **`ferramentas/estadios/quarteiroes.mjs`** (gerado por `quarteiroes.py`, das ruas do OpenStreetMap, ODbL): 92 estádios. Em metros do meio do campo, no quadro da ficha: `contorno` (no meio-fio), `guia` (os pedaços do contorno que encostam em rua), `feira` (até 20 m do estádio, onde ficam as barracas), `area` em m², `ruas` que o fecham e as cores do clube. Onde nenhuma rua fecha a volta, o contorno é o estádio mais 40 m, cortado pelas ruas que existem.
- **`ferramentas/estadios/dia_de_jogo.mjs`**: `diaDeJogo(ficha, quarteirao, cores)` enche a calçada com as peças da sessão dos modelos (`cenario3d/dados/pecas3d`). Em cada entrada: catracas, funil de gradil, tendas de revista, cones. Na da casa: a bilheteria e uma viatura. Na visitante: van do choque, viaturas, base móvel, moto e cavalaria. Na calçada, pros dois lados: espetinho, cerveja, camisa, pipoca, caldo, lanche, milho, coco, churros, isopor, mesa de bar; e lixeira, banheiro químico, orelhão, banca, caçamba. O sorteio é sempre o mesmo pro mesmo estádio; nada fica em cima de arquibancada, bloco, casa, piscina, refletor ou no corredor da entrada. A barraca de camisa e a tenda da entrada saem na cor do clube.
- **Na ficha:** `pecas: [[nome, u, v, rumo em graus, { cor, cor2 }]]` põe peça à mão (o sorteio desvia dela); `diaDeJogo: false` desliga.
- **A cena de dentro** dos 57 estádios com as entradas marcadas mostra o quarteirão de verdade (o que a ficha põe em volta, a calçada no meio-fio e o dia de jogo) no lugar do quarteirão genérico.
- **`ferramentas/estadios/fachada.mjs`**: muro com faixas e portões, painéis entre pilares, cavaletes de concreto, passos numa curva; é o que as fachadas novas usam.

**As fachadas refeitas pelas fotos da rua:** Albertão, Colosso da Lagoa, Anacleto Campanella, Bruno Daniel, Jayme Cintra, Limeirão (a bacia cavada no morro), Passo d'Areia, Barão de Serra Negra, Raulino de Oliveira, Joia da Princesa, Lacerdão, Fumeirão, Frei Epifânio, Willie Davids, Novelli Júnior, Alfredo de Castilho, Junco e Boca do Lobo.

**Segundo lote de fachadas pelas fotos da rua:** Batistão (as ripas amarelas, o muro creme e os portais), Centenário, Bento Freitas, Canindé, Castelão de São Luís, Arena Joinville, Vila Capanema, Serrinha, Arena Condá, Ulrico Mursa, Alfredo Jaconi, Santa Cruz, Café, Ary de Oliveira e Souza, Carlos Zamith, Dutrinha (hoje pintado de preto e branco), Cornélio de Barros, Etelvino Mendonça, Giulite Coutinho, Curuzu, Marizão, Moça Bonita, Nogueirão, Jonas Duarte e Zama Maciel.

**O Castelão de São Luís é enterrado:** da avenida só se veem uns 8 m de estádio; o gramado fica 14 m abaixo da rua (medida tirada da altura dos carros e dos portões nas fotos). A ficha ganhou `chao.nivel: 14` e `chao.buraco`, como no Mineirão.

**Os carros dos estacionamentos** eram caixas; agora são os da sessão dos modelos, só na cena com quarteirão. Sem ele, a ficha monta igual a antes.

**`THREE_LOCAL=pasta`** no `assar.js`: usa a cópia do three da máquina em vez da CDN, que recusa às vezes e deixava a página esperando cinco minutos.

**As peças novas da sessão dos modelos** (`pecas-pras-fachadas.md` e `arvores-e-coqueiros.md`, trazidas do ramo dela com a folha de texturas e o carregador, juntos): poste com transformador e fio de 30 em 30 m nas ruas do quarteirão, totem de entrada, os três mastros com a bandeira do clube, a placa VISITANTE nas tendas, floreira, banco, grades empilhadas, motos em fila. **As árvores e as palmeiras de bloco viraram árvores de verdade** na cena com quarteirão: a espécie sai do tamanho da copa lida no satélite (mangueira e castanhola nas grandes; oiti, ipê e quintal nas menores).

**As casas da vizinhança** eram caixas laranja; agora têm parede pintada, porta, janela e telhado de telha em duas ou quatro águas, laje com caixa-d'água azul ou fibrocimento, sorteadas pelo lugar (`casaDeTelha`, no gerador). Só na cena com quarteirão.

**As séries A e B:** o dia de jogo sai pelos portões que o dono marcou na prancheta (`comEntradas`, em `dia_de_jogo.mjs`). Entram também o Maracanã, o Mineirão e o Beira-Rio, porque a sessão dos arredores confirmou que só fez o quarteirão do Presidente Vargas e da Vila Belmiro. O Castelão de Fortaleza fica de fora até o dono decidir se a imagem de dentro é refeita.

**A vizinhança do OBA, do Moisés Lucarelli, do Jorge Ismael de Biasi e do Maião** foi lida no satélite: prédios, quadras, piscinas, terrenos, ruas e árvores no lugar.

**Conferido:** os 85 estádios com quarteirão (mais as variantes) assados: chão único, marcadores na ilha maior e túneis ao alcance em todos. Bonde perto da beira do lance em dois: Ulrico Mursa (1,0 m, a arquibancada tem cinco degraus) e Mineirão (1,3 m). Testados nas duas cenas, sem falha. O último assado, o das árvores, postes e casas, não mudou a máscara nem os marcadores de nenhum dos já testados (comparados um a um); o Romeirão, que mudou, foi testado de novo. O aviso de assento nos arredores aparece em cinco (Albertão, Colosso da Lagoa, Alfredo de Castilho, Willie Davids e Romeirão) até a cena de fora ser refeita. O gerador, sem quarteirão, dá as mesmas imagens de antes (Barradão e Arena MRV, 8 de 8).

**Falta:** olhar de perto as fachadas dos estádios das séries A e B pelas fotos da rua; o Castelão de Fortaleza, que espera a decisão do dono sobre a imagem de dentro.

**Pra sessão dos arredores**

- O quarteirão de cada estádio está em `QUARTEIROES[id].contorno`: não ponha casa, muro nem barraca dentro dele. Pra pôr o que é meu na cena de fora: `ficha.quarteirao = QUARTEIROES[id]` e `await carregarPecas(THREE, [ficha])` antes do `construir`; saem a calçada e as peças.
- O chão delas: `pegadasDe(diaDeJogo(ficha, q, q.cores))` devolve o polígono de cada peça no chão, pra travar o andar.
- O muro do terreno (`MURO`) sai com `arredores: false`: na cena de fora ele só entra se a ficha pedir.
