/* PRESIDENTE VARGAS (o PV; Ferroviário e Floresta, Fortaleza) — pelas três
   fotos que o dono mandou (17/11/2026, quando a primeira prova já estava
   assada: a tribuna vista de frente, do gramado, uma aérea do lado oposto e a
   fachada da entrada, da rua),
   pelo satélite (o do Google, nítido) e por duas fotos do acervo livre da
   Wikimedia, de 2011. O rumo do campo, 163,5 graus, saiu do gramado no
   OpenStreetMap. Em 23/12/2026 o dono mandou de novo três fotos: a da noite,
   do alto, com a tribuna e o setor do lado dela (a de hoje); a da entrada; e a
   de cima do fundo, de dia, antiga, das escadas amarelas.
   No quadro a tribuna coberta fica EMBAIXO (é o lado oeste).
   Um ANEL SÓ, fechado, em retângulo de cantos redondos, colado no gramado (não
   tem pista), de CADEIRAS AZUIS (as escadas, amarelas nas fotos de 2011, hoje
   são de concreto cinza, com os patamares terracota): 21,5 m de fundura,
   num LANCE SÓ. De longe parece ter dois andares, e eu fiz dois; o dono
   corrigiu, com a foto de perto de uma boca: o que corta o lance ao meio são
   os FERROS DE PROTEÇÃO brancos, e cada boca é uma caixa cor de areia com a
   escada em Y — uma desce pelo meio, duas sobem pelos lados. Na beira do
   gramado, o ALAMBRADO DE VIDRO; no alto da arquibancada, a GRADE de arame;
   por fora, a FACHADA DE PLACAS EM FAIXAS em cima do TÉRREO ABERTO (22/12/2026, pelos 67 panoramas do Street View em
   volta: a galeria de pilares de concreto até uns 3,6 m e, dali pra cima, a placa cinza-clara, a FAIXA de cor, uma
   faixa clara e o cinza do alto — a faixa é AZUL na metade do lado do ginásio e AMARELA na metade do placar).
   · EMBAIXO, no meio, a TRIBUNA: o telhado de aço, inclinado, com a frente no
     alto (e nela, hoje, a faixa laranja com o nome do estádio; na foto de
     novembro era o letreiro O PV TAMBÉM É SEU. PRESERVE O ESTÁDIO.) e o fundo
     em cima de duas colunas redondas de concreto, com o arco branco por cima;
     debaixo dele, os dois andares de cabines envidraçadas no alto da
     arquibancada; ao pé, o túnel e os bancos; atrás, pra rua, a ENTRADA: a
     marquise branca com o letreiro ESTÁDIO PRESIDENTE VARGAS em cima, os
     pilares azuis, a faixa amarela, as grades cor de madeira, os muros azuis
     dos lados e a escadaria vermelha;
   · À DIREITA, no alto do fundo, o placar;
   · quatro torres de luz altas, de concreto, duas de cada lado: duas pernas
     largas embaixo, com o vão no meio, e o quadro dos refletores em cima.
   PELO SATÉLITE (22/12/2026): as bocas e as escadas de cada lado, e a tribuna
   no meio da lateral de baixo; pelo de 7,5 cm (23/12/2026), a arquibancada
   inteira, fileira por fileira, e o setor da tribuna entre as duas muretas
   laranja, de u -16 a 14,1, com o telhado de u -17,7 a 15,9.
   ESTIMADO: as alturas (o alto da arquibancada a 10,6 m, a frente do telhado a
   22, as torres a 42 — nos panoramas, de 41 a 44); a cor da faixa no lado de
   cima à direita (nenhuma rua vê: lá atrás só tem casas; pus a divisa do azul
   com o amarelo no meio da lateral de cima); as medidas da entrada (a foto é de
   perto e de lado); a altura de cada faixa do muro de fora e do vidro. As letras da
   entrada são soltas, brancas, contra o céu: aqui ficaram numa placa azul. As cadeiras levam o azul vivo das fotos do dono
   (23/12/2026); no satélite e na aérea de novembro saem desbotadas, quase brancas ao sol. As bandeirinhas
   da beira não entraram; a rampa em U atrás da tribuna entrou em 22/12/2026, em três caixas.
   AS TORCIDAS (escolha minha): a da casa atrás do gol da esquerda, com apoio
   na lateral de cima e na outra ponta dela; a visitante atrás do gol da
   direita, o do placar. */
import OSM from '../arredores/estadio-presidente-vargas.osm.mjs';
const RAD = Math.PI / 180;
const A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
const AREIA = '#d8b45c', PAINEL = '#b9bcbb';
/* A FACHADA DE FORA, MEDIDA NOS PANORAMAS (22/12/2026): a tira de cada foto no rumo da fachada mais perto, com a régua das
   alturas pela distância — de baixo pra cima, o térreo aberto até uns 3,6 m, a placa clara de baixo, a FAIXA de cor (uns
   1,5 m), uma faixa clara e o cinza do alto até o parapeito. Do lado azul a faixa de cima da cor é azul-clara; do amarelo,
   cinza-clara. As alturas de cada foto variam meio metro (o GPS do carro erra uns metros e a régua vai junto): ficou a média */
const FX_AZUL = [[4.8, '#a9b7c6'], [6.4, '#3f6fb9'], [8.2, '#8fb0d6'], [99, '#a2abae']];
const FX_AMARELO = [[4.8, '#a9adab'], [6.4, '#dca23c'], [8.2, '#bfc5c6'], [99, '#a2abae']];
/* o térreo: a galeria aberta, com os pilares de concreto na linha da fachada (de 6 em 6 m, pelas fotos dos cantos) */
const TERREO = { ate: 3.6, recuo: 3.2, cor: '#55595b', corForro: '#6f7275', pilares: { passo: 6.2, larg: 0.55, cor: '#a9a79f' } };
/* A ARQUIBANCADA MEDIDA NO SATÉLITE DE 7,5 CM (dono, 23/12/2026: "foque em aperfeiçoar a arquibancada desse estádio"; o
   satélite de zoom 21, alinhado pelas linhas do gramado — o centro do campo nele estava 2,85 m pro lado da tribuna do placar
   e 0,33 m pra baixo). Fileiras: 23, as 15 de baixo com 0,80 m de piso e as 8 de cima com 0,72 m, um corredor de 1,25 m na
   frente e um de 1,4 m atrás, até o muro da grade. Cada Y: a BOCA é uma vala aberta no meio das cadeiras, de 3,6 m por 5, com
   a moldura branca e uma aba de concreto de 1 m em volta, entre as fileiras 5 e 11; dela desce até o corredor da frente uma
   escada de 2 m. ATRÁS da boca, na altura dos ferros, os dois PATAMARES terracota, de 4,4 m cada, em degraus, com 1,4 m de
   concreto no meio e as pontas de fora chanfradas; de cima deles sobem duas escadas de 1,2 m, a 3,3 m do meio, até o alto.
   O mesmo Y SEM boca tem, no lugar da vala, uma escada de 2,3 m da frente até os patamares. Tudo de CONCRETO CINZA, com o
   corrimão no meio (as escadas amarelas vinham das fotos de 2011). Em cima: Y com boca em u 49,3, 17,6, -19,35 e -50,9, Y
   sem boca em -0,8, escadas retas de 2,3 m em 35 e -36,9; em baixo: Y com boca em -51,2 e 49, sem boca em -32,8 e 30,2;
   nos fundos: com boca em v 24,75 e -22,8 (direita) e 25,75 e -21,6 (esquerda), sem boca no meio (0,95 e 1,85) */
const CONCRETO = '#bab9b2', TERRACOTA = '#c9683f';
const VOM = { f: 5 / 23, fileiras: 7, cada: 1, larg: 3.6, emY: true, corParapeito: AREIA,
  patamares: { depois: 1, fileiras: 2, larg: 4.4, vao: 1.4, chanfro: 1.0, sobe: 3.3, largSobe: 1.2, desce: 2.3, desceBoca: 2.0, reta: 2.3, aba: 1.0,
    cor: TERRACOTA, corPiso: '#a9a79f', corParede: AREIA, boca: 2.4, parapeito: 0.55 } };
/* (a caixa da boca vista de lado, na foto da noite que o dono mandou em 23/12/2026: a parede cor de areia passa uns 0,5 m da
   altura do degrau do lado, com a grade branca de tubo em cima — `parapeito`) */
/* (nos quatro cantos, o Y sem boca no meio da curva: a escada larga desce em diagonal pro canto do gramado, os patamares na
   altura dos ferros e as duas escadas de cima abrindo em leque) */
const VOM_CANTO = { ...VOM, em: [0.5], semBoca: true };
/* `Y(escadas, com boca, sem boca)`: as escadas do pedaço, pelos pontos da beira de dentro, e quais delas são Y com boca e Y
   sem boca (contadas de 0 na ordem do pedaço); as outras vão retas da frente ao alto */
const Y = (pts, nas, sem = []) => ({ escadasEm: pts.map(([u, v]) => A(u, v)), vomitorios: { ...VOM, nasEscadas: nas, semBoca: sem } });
/* os contornos: todos de canto redondo com o mesmo centro (54, 38) */
const C = d => ({ a: 60 + d, b: 44 + d, r: 6 + d });
/* (as cadeiras: em fileiras certinhas, uma a cada 0,5 m. A cor é a das fotos do dono — azul vivo, de dia e à noite —, e não a
   do satélite, onde o plástico ao sol sai quase branco; uma ou outra de um azul mais escuro. Até 23/12/2026 eram um mosaico
   de dois azuis bem diferentes, meio a meio, em células de 0,75 m. Nas pontas das fileiras, as alças brancas em Π) */
const CADEIRA = mais => ({ cor: '#66a0dc', cor2: '#3f78c2', padrao: 'mosaico', mistura: 0.08, corDegrau: '#737c86', corEscada: CONCRETO, corredor: 12, vomitorios: false, paredeAtras: false, celula: 0.5, alcas: true, ...mais });
/* A VOLTA de um anel de beira `d`: as quatro retas (a de cima em dois pedaços, na divisa do azul com o amarelo; a de baixo em
   três, com a tribuna no meio, de u -17 a 17 — no satélite o telhado dela é centrado no gramado) e os quatro cantos. `por`:
   o que muda em cada pedaço (as escadas, as bocas e a cor da faixa) */
/* (nos cantos, de raio 6 m por dentro e 27,5 m por fora, a célula de 0,19 m dá uns 0,5 m no meio da fundura, como nas retas;
   com a de 0,75 m eram 13 células, de 3 m cada lá atrás. Os ferros passam na mesma fileira das retas) */
const VOLTA = (d, reta, mais = {}, por = {}) => { const a = 60 + d, b = 44 + d, canto = { ...reta, corredor: 0, vomitorios: false, celula: 0.19, larguraEscada: 0.3 };
  const L = (k, t) => ({ ...t, ...(por[k] || {}) });
  return [
    L('dir', { de: A(a, -38) - 360, ate: A(a, 38), ...reta }), L('cantoCD', { de: A(a, 38), ate: A(54, b), ...canto }),
    L('cimaD', { de: A(54, b), ate: A(9, b), ...reta }), L('cimaE', { de: A(9, b), ate: A(-54, b), ...reta }), L('cantoCE', { de: A(-54, b), ate: A(-a, 38), ...canto }),
    L('esq', { de: A(-a, 38), ate: A(-a, -38), ...reta }), L('cantoBE', { de: A(-a, -38), ate: A(-54, -b), ...canto }),
    L('baixoE', { de: A(-54, -b), ate: A(-16, -b), ...reta }), L('tribuna', { de: A(-16, -b), ate: A(14.1, -b), ...reta, ...mais }), L('baixoD', { de: A(14.1, -b), ate: A(54, -b), ...reta }),
    L('cantoBD', { de: A(54, -b), ate: A(a, -38), ...canto })
  ]; };

/* (as ruas — [largura, a linha do meio] — e os prédios — [u, v, w, d, giro, altura], o retângulo de cada um — do mapa, no quadro
   da ficha; ferramenta: o recorte do .osm.mjs do estádio. Os três condomínios do lado do placar vêm no mapa como um prédio
   do tamanho do lote, com a altura da torre: no lugar deles, as cinco torres medidas no satélite. Dados do OpenStreetMap,
   © colaboradores do OpenStreetMap, licença ODbL) */
const RUAS = [[14,[[55,151],[27,170]]],[14,[[-72,228],[-49,211],[-21,192],[-12,186],[22,163]]],[8,[[-170,6],[-175,3],[-197,-12],[-225,-29],[-234,-35],[-264,-55],[-270,-59],[-276,-62],[-302,-80],[-311,-86],[-315,-88],[-357,-115],[-361,-118]]],[10,[[122,-241],[40,-174],[-14,-128]]],[8,[[-392,-432],[-337,-398],[-309,-382],[-284,-368],[-248,-345],[-215,-326],[-185,-308],[-180,-305],[-134,-279],[-72,-241],[-6,-202],[40,-174]]],[8,[[-14,-128],[-10,-125],[16,-107]]],[8,[[16,-107],[-34,-104],[-43,-103]]],[8,[[-314,94],[-311,88],[-292,59],[-237,-30],[-234,-35]]],[8,[[2,-496],[-66,-387],[-67,-386],[-134,-279],[-169,-222],[-202,-168],[-268,-62],[-270,-59]]],[8,[[-201,-85],[-160,-56],[-155,-52],[-130,-28]]],[8,[[-169,-222],[-214,-249],[-242,-266],[-282,-290],[-302,-302],[-343,-326]]],[8,[[-256,82],[-259,80],[-288,62],[-292,59]]],[8,[[-228,162],[-231,165],[-285,222],[-313,249]]],[8,[[-146,213],[-153,220],[-175,239],[-238,294],[-308,354]]],[8,[[-393,44],[-391,40],[-316,-78],[-311,-86],[-309,-88],[-247,-194],[-214,-249],[-180,-305],[-113,-412]]],[10,[[139,-257],[122,-241]]],[7,[[149,-236],[143,-242],[140,-247],[139,-250],[138,-252],[139,-257]]],[14,[[-288,111],[-280,117],[-151,200],[-144,205],[-98,235],[-93,238],[-88,241]]],[10,[[-288,111],[-295,116]]],[14,[[-94,246],[-104,239],[-146,213],[-155,207],[-160,204],[-163,202],[-168,199],[-186,187],[-228,162],[-284,123],[-291,119],[-295,116]]],[14,[[-94,246],[-88,241]]],[10,[[-890,768],[-883,764],[-800,710],[-782,698],[-750,677],[-710,651],[-698,643],[-631,600],[-619,592],[-596,577],[-495,509],[-493,508],[-440,473],[-414,456],[-408,452],[-405,450],[-389,440],[-324,396],[-290,376],[-190,308],[-112,257],[-101,250],[-98,248],[-94,246]]],[14,[[-393,44],[-370,59],[-350,72],[-314,94],[-299,104],[-293,108],[-288,111]]],[10,[[-603,-410],[-466,-327],[-458,-322],[-451,-318],[-404,-290],[-393,-282],[-375,-272],[-298,-225],[-247,-194],[-202,-168],[-178,-153],[-140,-129],[-69,-87],[-65,-84]]],[10,[[-140,-129],[-72,-241],[-6,-350],[-6,-352],[47,-433],[51,-440]]],[8,[[-270,-59],[-274,-52],[-344,61],[-344,62],[-347,66],[-350,72]]],[10,[[319,-306],[310,-302],[180,-228],[166,-228],[149,-236]]],[14,[[-16,240],[8,282],[11,288],[13,292]]],[14,[[-6,303],[-16,296],[-64,265],[-82,253],[-86,251],[-89,249],[-94,246]]],[10,[[149,-236],[134,-240],[122,-241]]],[8,[[55,151],[48,146]]],[14,[[27,170],[3,186],[-1,189],[-5,195],[-8,199],[-10,204],[-13,209],[-14,216],[-16,224],[-16,240]]],[8,[[16,-107],[121,-34],[134,-26],[214,30],[219,34]]],[5,[[-12,186],[-30,160],[-34,160],[-36,160],[-38,163],[-38,165],[-37,167],[-21,192]]],[10,[[-295,116],[-301,121],[-366,177],[-373,183],[-384,192],[-420,226],[-449,249],[-450,250],[-469,265],[-479,274],[-491,284],[-524,312],[-581,364],[-659,430],[-724,484],[-776,527],[-829,572],[-847,587],[-870,606],[-877,612],[-957,680],[-961,683]]],[14,[[-295,116],[-304,111],[-397,50]]],[14,[[48,146],[219,34],[273,-2],[352,-55]]],[14,[[22,163],[48,146]]],[14,[[358,-48],[55,151]]],[8,[[48,146],[-43,87],[-158,14],[-160,13],[-162,11],[-170,6]]],[14,[[-88,241],[-79,247],[-12,290],[-5,295],[1,299]]],[10,[[-14,-128],[-25,-119],[-43,-103],[-47,-100],[-65,-84],[-106,-49],[-130,-28],[-165,2],[-170,6],[-256,82],[-284,107],[-287,110],[-288,111]]],[5,[[-25,-119],[-64,-144],[-74,-129]]],[14,[[-88,241],[-82,237],[-72,228]]],[5,[[-168,199],[-190,230],[-208,217],[-186,187]]],[5,[[-163,202],[-185,231],[-175,239]]],[8,[[196,-96],[196,-99],[198,-102],[220,-119]]],[8,[[273,-2],[267,-11],[266,-12]]],[8,[[266,-12],[261,-19],[258,-23],[257,-27],[261,-31],[271,-37],[274,-40],[274,-44],[259,-64],[255,-67],[251,-66],[240,-59],[235,-58],[230,-60],[202,-90],[196,-96]]],[8,[[62,-307],[-6,-202]]],[5,[[129,-21],[102,1],[86,15]]],[5,[[86,37],[113,14],[128,0]]],[5,[[113,14],[102,1]]],[5,[[129,-21],[134,-26]]]];
const PREDIOS = [[-11.5,-232.5,29.5,5.5,-59,4],[-6.5,-226,20.5,10.5,-59,4],[24.5,-221.5,18.5,5.5,32,3.5],[35,-226.5,25,13.5,31,4],[49.5,-228,5,3.5,-53,3],[63.5,-220.5,20.5,7,49,6],[69,-223.5,19,5.5,50,4],[-126,-193.5,28,6,32,6.5],[-83,-180.5,33,5.5,32,4],[-80,-185,26,6,32,3.5],[-79,-191.5,20.5,6,31,6.5],[-77.5,-199.5,22,9.5,31,7],[-74,-208.5,19,9.5,31,4],[-65.5,-219.5,17.5,14.5,31,9],[-64.5,-191,9.5,8.5,32,5.5],[-59.5,-199,5.5,5.5,-83,3.5],[-55,-208.5,5.5,5,-59,7.5],[-54.5,-205.5,25.5,11,-58,6],[-50,-197.5,34.5,5.5,-58,4],[-43,-198,33.5,6,-58,3.5],[-38,-195.5,32.5,5.5,-58,3.5],[-33,-193.5,31,5.5,-58,4],[-27.5,-191.5,20.5,5.5,-59,4],[-22,-190,21.5,5.5,-59,7],[-20.5,-188,27.5,22,-60,4],[-8.5,-180.5,19.5,6,-58,3],[10.5,-210.5,16.5,6.5,-59,4.5],[15.5,-219.5,7.5,6,-59,6.5],[16.5,-209,24,6,-59,10],[22,-206.5,22.5,5.5,-59,8],[26,-202.5,22.5,6,-58,9],[33.5,-188.5,23,7.5,31,9],[38,-193.5,24.5,6,32,6.5],[41.5,-197.5,26.5,5.5,33,6.5],[45,-202,27.5,6,32,4.5],[49.5,-205.5,26.5,7.5,37,4.5],[53.5,-209.5,18.5,4,40,4],[54.5,-214,24,4.5,42,4],[60,-216.5,28,7,42,9.5],[-175.5,-142.5,4,4,30,7],[-146,-160,27,26.5,-59,7.5],[-138,-176.5,22.5,9.5,32,4],[-131.5,-165,7,3.5,32,2.5],[-120,-142.5,22.5,9.5,-58,4.5],[-111,-156,12,10.5,31,7.5],[-108,-141,34,10,-58,7],[-91,-169.5,23.5,11,31,6.5],[-84,-175,29,5.5,32,6],[-78.5,-141,15.5,4,31,3],[-76,-144,16.5,3.5,31,6],[-74,-147,14.5,3.5,31,3.5],[-72.5,-150,15,3.5,31,3.5],[-66.5,-152,5,2.5,-58,2.5],[-61.5,-164.5,20.5,10.5,30,20],[-56.5,-152,13.5,5,31,3.5],[-43,-177,6,5.5,31,3],[-32.5,-161.5,15.5,10.5,30,3.5],[-30,-172,22,8.5,30,4.5],[-17.5,-160.5,11,3.5,32,4],[-15.5,-152,17.5,10.5,30,4.5],[-13.5,-141,6,3.5,30,4],[-5.5,-160.5,32.5,12,33,4.5],[-3,-178,20.5,6,-59,6.5],[4,-163.5,22,4.5,33,3.5],[11,-173.5,22.5,6,31,4],[16.5,-177.5,28,7.5,32,7],[50,-144.5,27.5,17,49,9.5],[67,-159,27.5,17,50,10],[-192.5,-117,55.5,15,-60,12.5],[-175.5,-123.5,35.5,6.5,-59,7.5],[-171.5,-119,31.5,5.5,-58,4.5],[-171,-102,3.5,3.5,32,3],[-161.5,-116.5,23.5,10,-58,10.5],[-152,-111.5,24,11,-59,3.5],[-104,-130,21,5.5,-58,3.5],[-98.5,-128.5,28,6,-58,6.5],[-94.5,-122.5,18,8,-59,5.5],[-87.5,-134,8,3.5,32,3],[-86.5,-119,18.5,9.5,-57,5.5],[-82,-135,15.5,3.5,32,3],[-80,-137.5,15,4,31,3],[-63.5,-126.5,13,6,32,3.5],[-61,-131,12,5,34,6.5],[-59,-136,11,6,34,3.5],[-51.5,-131,5.5,3.5,-55,3.5],[-50.5,-116.5,18,6,34,6.5],[-46.5,-121,22,6,34,15.5],[-41.5,-124.5,21.5,6,33,4],[-36,-137,34,11.5,30,6],[35,-114.5,26.5,8.5,-35,3.5],[45.5,-111.5,22.5,10,-42,4],[48,-104,21.5,5.5,-42,6],[53.5,-101,22.5,6,-42,7.5],[59,-113.5,5.5,5.5,50,4],[70.5,-121.5,27.5,17,49,8],[87.5,-135.5,27.5,17,49,9.5],[107.5,-112,27.5,17,49,9.5],[207.5,-110,44,24.5,-39,6],[-215.5,-81,24.5,10,-58,12.5],[-206,-68.5,18,12,-56,4],[-199,-63.5,18,6,-56,6.5],[-194,-60,18,6,-56,6.5],[-188.5,-97.5,22,10.5,-53,4],[-186.5,-86,10.5,5.5,-58,3],[-174,-100,11.5,3.5,32,3.5],[-171.5,-86,24,13,-57,4],[-163.5,-80,21.5,5,-56,6.5],[-161,-97,11,5.5,32,2.5],[-159,-76.5,22.5,5.5,-56,7],[-151.5,-74,22,10.5,-55,4],[-140,-99,32,22,-58,6.5],[-132,-70,11,3.5,-57,5.5],[-122,-94,22.5,11,-58,4.5],[-115,-65.5,30,8,31,7.5],[-109,-70,28.5,6.5,30,4],[-104.5,-75,20.5,6.5,31,4],[-99,-80.5,28,8,31,6],[-95,-89.5,24.5,10,31,7],[62,-97,19.5,9.5,-42,4.5],[71,-89.5,18,11.5,-54,7],[79.5,-81.5,12.5,12,-55,6.5],[85,-75.5,15,4,-54,4.5],[90.5,-98,27.5,17,49,9.5],[101,-62.5,11,6.5,-56,4],[111,-74.5,27.5,17,50,9.5],[128,-88.5,28,17,50,9.5],[-208.5,-56.5,5.5,4.5,-58,4],[-199,-38,31.5,24.5,34,7.5],[-186.5,-55,18,13,-56,4.5],[-181,-32,14,6.5,-56,3.5],[-176,-48,18,12,-56,3.5],[-166.5,-41,17.5,12,-55,4],[-155.5,-27.5,22,7.5,35,4],[-134.5,-59.5,30,27.5,42,12.5],[-97,-37,29,10,-41,3.5],[94.5,-27,29,10.5,35,3],[113,-53,22.5,9,35,3.5],[125.5,-40,6.5,2,35,2.5],[133,-35,9,2,35,2.5],[-191,-14.5,8,2.5,33,3.5],[-180,-16,25,13.5,34,7],[-166.5,-8,6,2.5,42,3],[-116,5,50.5,47,-57,14.5,"g"],[129,-6.5,5,4.5,36,10.5],[145,1.5,17.5,7,-42,3],[154,11,22,9.5,-34,4],[160.5,-17.5,6,3.5,-43,3],[-130,40.5,12.5,4,32,3],[100,52.5,27,17,55,7],[103,37.5,6.5,6,53,4.5],[120.5,32,11.5,6.5,57,3.5],[121,44,15.5,6,56,3.5],[123,20,6,2.5,51,3],[137,23.5,18.5,7.5,-33,4.5],[141.5,54,30,17,57,8],[186,21.5,6.5,4,56,3],[-223.5,68.5,41.5,15,-57,6.5],[-161,73.5,11,3.5,33,3.5],[-143,63,32.5,19.5,33,22],[-34,80.5,28.5,10.5,33,3],[-13,87.5,14.5,10.5,-58,4],[3,96.5,24,15,34,9.5],[70.5,92,48,11,56,4.5],[71,72,10.5,5,-35,2.5],[74,84.5,7.5,4,57,3],[85,95.5,24.5,10,56,4.5],[92.5,74.5,51.5,23,56,10.5],[111.5,75.5,21,9,56,4.5],[117.5,88.5,7,5,56,3],[125.5,75,21,10.5,55,4],[131,63,27,11,57,4.5],[215.5,81,26,9,-33,4.5],[-165.5,108.5,9,6.5,34,3.5],[-81,106,39,23.5,-57,4.5],[-47,125,52,51.5,-56,9,"g"],[41,123.5,27.5,13,56,7],[54,118,21,8,57,4],[59.5,113.5,22,6.5,57,4],[67.5,108.5,22.5,10,57,4.5],[-51,162.5,13.5,9,-56,2.5],[-42,179,33,6,56,3],[-13.5,147,24.5,17,-33,7.5],[-9,168,17,13,56,9],[7,141,28.5,16.5,56,5.5],[84.5,170.5,80,37,-34,8.5],[111,153,9.5,8,56,3.5],[-90,214.5,22.5,21,-35,7],[-78,194.5,7,6,54,4],[-68.5,184,5.5,3.5,-40,2.5],[-64,201,20.5,15.5,-34,8.5],[-53,188,30.5,6,56,4],[141,-47.5,22,20,-39,76.5],[183,-69,22,20,-39,76.5],[193,-16,24,22,51,76],[234,-15.5,24,22,51,76],[171,36,26,22,-35,73.5]];

/* OS ARREDORES DE VERDADE (22/12/2026), pelo mapa, pelo satélite e pelos 67 panoramas do Street View em volta. O TERRENO do
   estádio é o contorno do mapa (o `leisure=stadium`): a volta inteira é murada, e lá dentro — o piso vermelho de tijolo em
   volta da arquibancada e o estacionamento de concreto do lado do placar — não se pisa. As três ENTRADAS DOS SETORES são
   prédios baixos em arco (no mapa, `Setor Azul`, `Setor Laranja` e `Setor Amarelo`), côncavos pra rua, de uns 13 m de raio:
   a parede de azulejo azul, de tijolo laranja ou de azulejo amarelo, com as bilheterias, o portão de grade branca no meio e
   as rampas com corrimão; na frente de cada um, a PRAÇA de bloquete até a calçada (`PRACA`, o recorte do contorno do mapa
   fechado na rua). Os MUROS, pelo que cada panorama mostra (`MUROS`): o muro liso cinza, de uns 2,9 m, na frente da entrada
   e nas duas diagonais de baixo; o GRADIL BRANCO de barras em cima da mureta cinza nos trechos junto das entradas dos
   setores (na Paulino Nogueira, do ginásio à Laranja; na Marechal Deodoro, antes da Azul; na Costa Sousa, antes e depois da
   Amarela), com a placa de SAÍDA DE EMERGÊNCIA; os portões de grade branca; o muro bege da frente do estacionamento; o muro
   cinza da faixa amarela na frente do ginásio; e a divisa com o fundo das casas e da Federação. A PRAÇA DO SUL é o triângulo
   de areia e grama, com as árvores, do outro lado da rua da entrada. */
const TERRENO = OSM.areas.find(a => a.tipo === 'leisure=stadium').pts;
const ESTACIONAMENTO = [[84.4,49.3],[86.2,47.7],[87.8,46.3],[90.0,44.4],[98.8,37.0],[103.5,32.9],[112.2,25.6],[114.4,23.7],[120.3,18.7],[122.2,17.3],[136.4,4.8],[149.2,-6.6],[128.7,-21.4],[120.1,-27.7],[112.3,-21.1],[85.1,1.9]];
const PRACA = { azul: [[-93.2,-59.8],[-120.5,-36.0],[-112.6,-26.9],[-108.4,-31.0],[-108.2,-34.1],[-103.8,-34.5],[-102.7,-34.8],[-100.3,-35.9],[-97.2,-38.2],[-94.9,-40.8],[-94.0,-42.6],[-92.9,-47.4],[-91.0,-47.3],[-88.2,-54.0]],
  laranja: [[-62.7,74.7],[-24.2,99.6],[-21.4,95.3],[-25.3,92.4],[-26.3,89.7],[-28.3,90.1],[-29.0,87.7],[-30.4,85.0],[-31.6,83.5],[-33.5,81.7],[-36.2,80.1],[-38.0,79.4],[-41.0,78.8],[-45.2,79.1],[-45.7,76.3],[-47.5,76.0],[-59.0,68.9]],
  amarela: [[123.5,-32.7],[102.2,-47.4],[96.5,-39.6],[85.9,-42.5],[85.7,-36.5],[89.3,-37.2],[90.1,-34.1],[91.0,-31.7],[92.1,-30.2],[93.2,-29.2],[96.1,-27.3],[97.8,-26.4],[99.6,-25.8],[101.7,-25.3],[105.9,-25.6],[106.3,-23.0],[112.3,-21.1],[120.1,-27.7]] };
const PRACA_SUL = [[-24.3,-110.8],[-11.4,-111.2],[-8.7,-111.2],[-3.1,-111.5],[-2.5,-112.2],[-6.8,-115.3],[-8.9,-116.3],[-14.1,-119.9]];
const MUROS = [
      { tipo: 'divisa', h: 3.0, cor: '#c9c1b0', pts: [[-112.6,-26.9],[-81.8,-6.1],[-82.1,8.4],[-103.9,42.0]] },
      { tipo: 'portao', h: 2.5, cor: '#f2f2ee', pts: [[-110.4,38.9],[-103.9,42.0]] },
      { tipo: 'gradil', h: 2.3, cor: '#e9e9e4', pts: [[-103.9,42.0],[-98.7,45.7],[-96.4,45.0],[-81.9,54.3],[-79.9,59.9],[-71.7,65.5],[-66.9,65.5],[-62.0,68.9],[-59.0,68.9],[-47.5,76.0],[-45.7,76.3]] },
      { tipo: 'gradil', h: 2.3, cor: '#e9e9e4', pts: [[-28.3,90.1],[-26.3,89.7],[-25.3,92.4],[-23.3,93.9],[-21.4,95.3]] },
      { tipo: 'divisa', h: 3.0, cor: '#c9c1b0', pts: [[-21.4,95.3],[-19.1,90.7],[-15.0,80.5],[-13.4,80.3],[8.1,77.3],[52.4,76.8],[53.0,76.3],[61.4,69.0],[67.7,63.8],[74.2,58.7],[79.7,53.4],[81.8,51.6],[84.4,49.3],[86.2,47.7],[87.8,46.3],[90.0,44.4],[98.8,37.0],[103.5,32.9],[112.2,25.6],[114.4,23.7],[120.3,18.7],[122.2,17.3],[136.4,4.8],[149.2,-6.6]] },
      { tipo: 'muro_bege', h: 3.0, cor: '#bfae92', pts: [[149.2,-6.6],[128.7,-21.4]] },
      { tipo: 'gradil', h: 2.3, cor: '#e9e9e4', pts: [[128.7,-21.4],[120.1,-27.7],[112.3,-21.1]] },
      { tipo: 'portao', h: 2.5, cor: '#f2f2ee', pts: [[112.3,-21.1],[109.3,-22.1],[106.3,-23.0]] },
      { tipo: 'gradil', h: 2.3, cor: '#e9e9e4', pts: [[106.3,-23.0],[105.9,-25.6]] },
      { tipo: 'gradil', h: 2.3, cor: '#e9e9e4', pts: [[89.3,-37.2],[85.7,-36.5],[85.9,-42.5],[96.5,-39.6],[96.7,-39.9]] },
      { tipo: 'portao', h: 2.5, cor: '#f2f2ee', pts: [[96.7,-39.9],[99.3,-43.2]] },
      { tipo: 'gradil', h: 2.3, cor: '#e9e9e4', pts: [[99.4,-43.3],[76.9,-58.7],[68.3,-64.6]] },
      { tipo: 'muro', h: 2.9, cor: '#a3a199', pts: [[68.3,-64.6],[65.6,-66.4]] },
      { tipo: 'portao', h: 2.5, cor: '#f2f2ee', pts: [[65.6,-66.4],[62.3,-68.7]] },
      { tipo: 'muro', h: 2.9, cor: '#a3a199', pts: [[62.3,-68.7],[22.4,-96.2],[21.0,-93.3]] },
      { tipo: 'muro', h: 2.9, cor: '#a3a199', pts: [[-23.0,-93.3],[-45.7,-92.8],[-48.8,-90.1]] },
      { tipo: 'portao', h: 2.5, cor: '#f2f2ee', pts: [[-48.8,-90.1],[-49.8,-89.3]] },
      { tipo: 'muro', h: 2.9, cor: '#a3a199', pts: [[-49.8,-89.3],[-59.7,-80.8]] },
      { tipo: 'portao', h: 2.5, cor: '#f2f2ee', pts: [[-59.7,-80.8],[-62.4,-78.5]] },
      { tipo: 'muro', h: 2.9, cor: '#a3a199', pts: [[-62.4,-78.5],[-78.6,-64.5]] },
      { tipo: 'gradil', h: 2.3, cor: '#e9e9e4', pts: [[-78.6,-64.5],[-78.5,-62.4],[-88.2,-54.0],[-91.0,-47.3],[-92.9,-47.4]] },
      { tipo: 'portao', h: 2.5, cor: '#f2f2ee', pts: [[-108.2,-34.1],[-108.4,-31.0],[-110.9,-28.5]] },
      { tipo: 'faixa', h: 2.4, cor: '#8f948b', pts: [[-110.9,-28.5],[-112.6,-26.9],[-121.7,-28.7],[-151.2,12.4]] }
];

export default {
  id: 'estadio-presidente-vargas', nome: 'Presidente Vargas', clubes: ['ferroviario', 'floresta'], norte: 163.5, vazado: 0.3, folga: 24,
  chao: { cor: '#b89a8a' },
  campo: { corMargem: '#4f9a55' },
  corMureta: '#b9bcbe',
  /* o ALAMBRADO DE VIDRO, em cima do muro do gramado, na volta inteira (dono, 17/11/2026: "Faça o vidro do alambrado, é
     característico do estádio"): os painéis azulados entre os montantes brancos */
  alambrado: { cor: '#f3f5f5', corTela: '#9fd6e4', opacidade: 0.4, limiar: 5 },
  aneis: [
    /* A VOLTA, num LANCE SÓ (dono, 17/11/2026, com a foto de perto de uma boca: "A imagem dá impressão de dois andares mas não
       é: o estádio tem ferros de proteção no meio da arquibancada e o vomitório tem escadas que acessam a parte de cima e de
       baixo em Y"). Na primeira versão eu tinha feito duas metades com um corredor no meio. As bocas abrem a um terço da
       altura, numa caixa cor de areia com um patamar de cada lado: a escada do meio desce, e do alto de cada patamar sobe
       outra; os ferros brancos correm na fileira do alto das caixas. No meio da lateral de baixo, o telhado da tribuna. */
    { dentro: C(0), fora: C(21.5), reto: true, h: [0.9, 10.6], fileiras: 23, nFileiras: 23, corredorFrente: 1.25, corredorFundo: 1.8,
      quebraFileiras: { n: 15, passo: 0.83 },
      trechos: VOLTA(0, CADEIRA({ corredor: 16, vomitorios: VOM, grade: { cor: '#f1f1ee', f: 15 / 23 },
          paredeAtras: true, corFachada: PAINEL, corLado: AREIA, parapeito: 0.3, gradeFundo: { alt: 2.6, cor: '#eef0f0' }, terreo: TERREO, faixasFundo: FX_AZUL }),
        /* (o telhado, no satélite de 7,5 cm: de u -17,7 a 15,9 e de v -49,9 a -80,7 — cobre o setor e passa 1,7 m de cada lado, e
           as cinco primeiras fileiras ficam de fora, ao sol; eu o tinha até a beira do gramado e 4 m mais curto atrás. O arco,
           visto de cima, é uma reta: o satélite ali não tem deslocamento pela altura) */
        { cobertura: { h: 15.5, larg: 15.6, avanco: 15.2, cai: -5.85, de: A(-17.7, -44), ate: A(15.9, -44), cor: '#f1f1ed', cor2: '#e6e6e1', listras: true, corBaixo: '#8d9296', trelica: false, pilares: false, pelaColuna: true } },
        { dir: { ...Y([[60, -22.8], [60, 0.95], [60, 24.75]], [0, 2], [1]), faixasFundo: FX_AMARELO },
          cimaD: { ...Y([[49.3, 44], [35, 44], [17.6, 44]], [0, 2]), faixasFundo: FX_AMARELO }, cimaE: Y([[-0.8, 44], [-19.35, 44], [-36.9, 44], [-50.9, 44]], [1, 3], [0]),
          esq: Y([[-60, 25.75], [-60, 1.85], [-60, -21.6]], [0, 2], [1]), baixoE: Y([[-51.2, -44], [-32.8, -44]], [0], [1]),
          baixoD: { ...Y([[30.2, -44], [49, -44]], [1], [0]), faixasFundo: FX_AMARELO },
          /* (debaixo do telhado da tribuna o satélite não vê: as escadas retas, sem boca, e o que a foto da noite mostra — as bocas
             01 e 02 e o patamar laranja, nos `recortes`, e o camarote e as fileiras de trás, nas `retas`. Nas duas pontas do
             setor, a mureta laranja com o topo branco, do muro do gramado até o alto) */
          tribuna: { vomitorios: false, muretaLados: { alt: 1.0, cor: TERRACOTA }, escadasEm: [A(-6, -44), A(3.7, -44), A(13.55, -44)], larguraEscada: 1.1, gradeFundo: false },
          cantoCD: { vomitorios: VOM_CANTO, faixasFundo: FX_AMARELO }, cantoCE: { vomitorios: VOM_CANTO }, cantoBE: { vomitorios: VOM_CANTO },
          cantoBD: { vomitorios: VOM_CANTO, faixasFundo: FX_AMARELO } }) },
    /* a grama em volta do campo, até o muro baixo (vem DEPOIS da arquibancada: o alambrado nasce na beira do primeiro anel).
       (No satélite de 7,5 cm essa faixa junto do muro é bem mais escura que o gramado: era o mesmo verde da margem) */
    { dentro: { a: 55.5, b: 37, r: 0.5 }, fora: C(0), reto: true, h: [0.12, 0.12], fileiras: 2, corredorFrente: 0,
      trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#3c7c48' }] },
    /* (a beira de fora do estádio, pro resto do gerador — a esplanada, os arredores — sem desenhar nada: a fachada é o fundo
       do anel das cadeiras. Até 22/12/2026 aqui ficavam os TRÊS MUROS FINOS do "muro de fora" de 17/11, um na frente do
       outro, que faziam as faixas; nas fotos dos cantos o térreo é uma galeria aberta, e a faixa preta que o dono estranhou
       naquele dia era o vão dela pintado liso — agora o térreo é aberto de verdade, com os pilares, e a faixa de cor vem das
       placas) */
    { dentro: C(21.5), fora: C(21.5), trechos: [{ de: 0, ate: 360, tipo: 'vazio' }] }
  ],
  fachada: { cor: PAINEL },
  /* OS RECORTES DA ARQUIBANCADA (o satélite de 7,5 cm, 23/12/2026): na ponta de cada fundo, junto do canto, o FOSSO — um vão
     de uns 6 m por 5 sem cadeira nenhuma, com o piso de tijolo lá embaixo, aberto pro gramado por uma laje de concreto de
     2,6 m —, e atrás dele a escada estreita que sobe até o alto; e na frente das laterais, perto das pontas, o PATAMAR DOS
     CADEIRANTES, plano, de uns 6,5 m por 3, sem cadeira */
  recortes: [
    ...[[1, 38, 43.4, 68.7, 40.3, 41.1], [-1, 38.2, 43.4, 69.1, 40.7, 41.5], [1, -40.2, -35.4, 70.4, -38.9, -38.1], [-1, -40.4, -34.4, 68.9, -38.1, -37.3]]
      .flatMap(([s, v0, v1, ate, e0, e1]) => [
        { tipo: 'plano', u0: s > 0 ? 60 : -62.6, u1: s > 0 ? 62.6 : -60, v0, v1, cor: '#b3b1a9' },
        { tipo: 'fosso', u0: s > 0 ? 62.6 : -ate, u1: s > 0 ? ate : -62.6, v0, v1, cor: '#a86f5c', corParede: '#bdbab1' },
        { tipo: 'escada', u0: s > 0 ? ate : -83, u1: s > 0 ? 83 : -ate, v0: e0, v1: e1 }]),
    ...[[-45.6, -39.2, 44, 48.4], [40.2, 45.6, 44, 48.4], [-45.3, -38.7, -48.3, -44], [38.9, 46.1, -48.3, -44]].map(([u0, u1, v0, v1]) => ({ tipo: 'plano', u0, u1, v0, v1, cor: '#c2c1ba' })),
    /* e atrás dos dois Y sem boca do lado da tribuna, a SAÍDA: o poço de uns 6 m de largura, das três fileiras de cima até a
       beira de trás, com a escada descendo pra fora e a grade branca em volta (a caixa "02" da foto da noite não é uma
       destas: com a câmera da foto calibrada, ela fica dentro da tribuna, mais embaixo) */
    { tipo: 'saida', u0: 28.1, u1: 34.0, v0: -66, v1: -61.2, corParede: AREIA }, { tipo: 'saida', u0: -35.7, u1: -29.4, v0: -66, v1: -61.2, corParede: AREIA },
    /* DEBAIXO DO TELHADO DA TRIBUNA (a foto da noite do dono, 23/12/2026, com a câmera dela calibrada pela ponta da testeira, pelo
       pilar do arco, pela mureta laranja, pela beira do gramado e pelas duas escadas que o satélite vê nas fileiras de fora):
       as BOCAS 01 e 02, as caixas cor de areia das fileiras de cima (da 15ª até a última), com a porta escura do túnel na
       parede do fundo e a placa azul em cima — a 02 em u -10, a 01 em u 9; e na frente do bloco do meio, na linha dos ferros,
       o patamar laranja */
    ...[[-11.8, -8.2], [7.2, 10.8]].map(([u0, u1]) => ({ tipo: 'saida', u0, u1, v0: -63.1, v1: -57.3, desce: 0, corParede: AREIA, placa: '#1f3f7a' })),
    { tipo: 'plano', u0: -3.5, u1: 0.9, v0: -57.97, v1: -56.45, cor: TERRACOTA }
  ],
  /* as torres de concreto (eram postes finos com uma placa em cima) */
  torres: [[-35, 71], [30, 71], [-33, -69], [31, -69]].map(([u, v]) => ({ u, v, h: 42, cabeca: 10, larg: 6, fileiras: 5 })),
  /* o arco branco por cima do telhado, de uma coluna redonda de concreto à outra */
  /* (a coroa do arco a uns 29 m e os pés a 21 — a foto da noite, com a câmera calibrada, medindo a corda de cima do arco no
     plano dele; a sombra no satélite de 7,5 cm cai uns 10 m mais pra frente no meio que nas pontas, o que bate. Eu tinha 24,5
     e 17,4. Na foto ele ainda parece descer além da coluna oeste, até o telhado: não resolvi) */
  arcos: [{ de: [-18.4, -69.4], ate: [17.1, -69.4], pe: 21, topo: 29.3, base: 18.2, n: 10, esp: 0.5, cor: '#f3f3ef', pilar: { r: 1.2, cor: '#bdbcb5' } }],
  /* O FUNDO DA TRIBUNA (a foto da noite do dono, 23/12/2026): debaixo do telhado a arquibancada tem mais cinco fileiras atrás
     das 23 das outras laterais, até o corredor das cabines — azuis dos lados (por cima das portas das bocas 01 e 02) e, no
     meio, de u -3,2 a 4,4, o CAMAROTE: cadeiras cinza numa caixa cor de areia, com a mureta na frente e dos lados (topo
     branco). O satélite não vê nada disso; ficam fora das máscaras do jogo (`soDesenho`) */
  retas: [
    { u: 0.6, v: -64.81, ang: -90, comp: 7.6, prof: 3.6, h: [10.6, 12.4], base: 10, nFileiras: 5, corredorFrente: 0, corredorFundo: 0, celula: 0.55,
      cor: '#858d93', cor2: '#6f777d', padrao: 'mosaico', mistura: 0.1, corDegrau: '#5d6369', corredor: 0, vomitorios: false, muretaLados: { alt: 1.0, cor: AREIA },
      corMureta: AREIA, corFachada: '#d8d6ce', parapeito: 0.3, corLado: AREIA, soDesenho: true },
    ...[[-16, -3.2], [4.4, 14.1]].map(([u0, u1]) => ({ u: (u0 + u1) / 2, v: -64.81, ang: -90, comp: u1 - u0, prof: 3.6, h: [10.6, 12.4], base: 10, nFileiras: 5,
      corredorFrente: 0, corredorFundo: 0, ...CADEIRA({ alcas: false, corredor: 0 }), corMureta: '#d8d6ce', corFachada: '#d8d6ce', parapeito: 0.3, corLado: '#d8d6ce', soDesenho: true }))],
  blocos: [
    /* a TRIBUNA: o prédio atrás da arquibancada, debaixo do telhado, e os dois andares de cabines envidraçadas no alto dela */
    { u: 0, v: -71, w: 36, d: 11, h: 11, cor: '#efefea' },
    /* A ENTRADA, NA CALÇADA DA MARECHAL DEODORO (o satélite, 22/12/2026: a marquise vai de u -19 a 14 e de v -92 a -97,5, e a
       escada desce dela até a calçada; eu tinha posto o prédio colado na tribuna, 15 m pra dentro). Entre ela e a tribuna, o
       PÁTIO, a 1,2 m do chão (os sete degraus da foto da escada), com a árvore e o pé da rampa. Na fachada, de baixo pra cima,
       pelas fotos da rua: as grades cor de madeira, a faixa amarela, a parede branca, os oito pilares azuis até a marquise
       branca e o letreiro em cima dela */
    { u: 0, v: -87, w: 34, d: 20, h: 1.2, cor: '#b2afa7' },
    { u: 0, v: -93, w: 31, d: 0.3, h: 3.2, y: 1.2, cor: '#c88a4c' }, { u: 0, v: -93.1, w: 31, d: 0.35, h: 0.7, y: 4.4, cor: '#e7c63a' },
    { u: 0, v: -92.9, w: 31, d: 0.3, h: 3.3, y: 5.1, cor: '#efefea' },
    ...Array.from({ length: 8 }, (_, i) => ({ u: -15 + i * 30 / 7, v: -93.6, w: 0.9, d: 0.9, h: 7.2, y: 1.2, cor: '#2f62b0' })),
    { u: 0, v: -95, w: 37, d: 5.5, h: 0.5, y: 8.4, cor: '#f3f3ef' },
    { u: 0, v: -96.6, w: 0.3, d: 31, h: 1.7, y: 8.9, cor: '#3a6fc0', giro: -90, texto: 'ESTÁDIO PRESIDENTE VARGAS', corTexto: '#ffffff', textoFace: true, textoLargura: 0.94, textoAltura: 0.62 },
    /* os muros azuis dos dois lados dela, na linha das grades, e a escadaria até a calçada, cinza de concreto nos panoramas de
       2023 e 2024 (o vermelho que eu tinha posto é o piso da esplanada dos dois lados da tribuna, no satélite) */
    { u: -19.5, v: -93, w: 7, d: 0.5, h: 6.6, cor: '#2f62b0' }, { u: 18.5, v: -93, w: 5, d: 0.5, h: 6.6, cor: '#2f62b0' },
    { u: 0, v: -99, w: 34, d: 4, h: 0.4, cor: '#b2afa7' }, { u: 0, v: -98.2, w: 34, d: 2.4, h: 0.8, cor: '#b2afa7' },
    /* A TRELIÇA BRANCA dos dois lados da tribuna (os panoramas da Padre Francisco Pinto e da Costa Sousa, 22/12/2026): um
       painel alto de xis brancos encostado em cada ponta do prédio dela, virado pras ruas dos lados */
    ...[-18.4, 17.1].map(u => ({ u, v: -69.5, w: 0.4, d: 7, h: 15, y: 1, cor: '#f2f2ee', xis: { n: 5, colunas: 2, esp: 0.28 } })),
    /* A RAMPA EM U (o satélite, 22/12/2026): do pátio, em u 3, ela corre pro lado do placar até a volta, em u 36, e volta mais
       alta até a ponta da tribuna — no panorama da Costa Sousa, o parapeito curvo de concreto */
    { u: 19, v: -87, w: 32, d: 4, h: 2.4, cor: '#c6c4bc' }, { u: 27, v: -80, w: 20, d: 4, h: 4.6, cor: '#c6c4bc' },
    { u: 36, v: -83.5, w: 3, d: 11, h: 3.4, cor: '#c6c4bc' },
    /* (a foto da noite: atrás da última fileira azul, o CAMAROTE — nas `retas` —, o corredor das cadeiras brancas e, atrás, as
       cabines envidraçadas, em dois andares; eu tinha posto as cabines coladas na última fileira) */
    { u: -1, v: -69.0, w: 30.8, d: 1.2, h: 2.4, y: 10, cor: '#d8d6ce' },
    { u: -1, v: -71, w: 30, d: 2.8, h: 4.6, y: 12.4, cor: '#e4e6e6' },
    ...[13.0, 15.2].map(y => ({ u: -1, v: -69.5, w: 29, d: 0.2, h: 1.5, y, cor: '#5b7184' })),
    /* o patamar laranja na frente do bloco do meio, na linha dos ferros (com a placa azul na face) */
    { u: -1.3, v: -57.2, w: 4.4, d: 1.5, h: 1.2, y: 7.0, cor: TERRACOTA }, { u: -1.3, v: -56.43, w: 1.2, d: 0.04, h: 0.5, y: 7.4, cor: '#1f3f7a' },
    /* o letreiro na testeira da frente do telhado: hoje é a faixa laranja com o nome do estádio, em branco (a foto da noite que o
       dono mandou em 23/12/2026; a de novembro tinha a testeira branca com "O PV TAMBÉM É SEU. PRESERVE O ESTÁDIO.", em azul).
       Os brasões da faixa não entram. Com a câmera da foto calibrada pelas duas beiras dela: a faixa tem uns 0,95 m (de 19,9 a
       20,85 m), o nome ocupa uns 10 m do meio e em cima corre a viga branca da beira do telhado, de meio metro */
    { u: -0.9, v: -49.9, w: 0.3, d: 33.6, h: 0.95, y: 19.9, cor: '#d9693a', giro: 90, texto: 'ESTÁDIO PRESIDENTE VARGAS', corTexto: '#ffffff', textoFace: true, textoLargura: 0.31, textoAltura: 0.62, cobertura: true },
    { u: -0.9, v: -49.85, w: 0.4, d: 33.6, h: 0.5, y: 20.85, cor: '#ecece7', giro: 90, cobertura: true },
    /* o túnel, no meio, e os bancos de reserva ao pé dela: quatro caixas de cobertura laranja, de uns 5,4 m por 2,8 m, duas de
       cada lado (no satélite de 7,5 cm e na foto da noite; eram duas amarelas de 10 m) */
    { u: 0, v: -43.2, w: 6, d: 2, h: 1.7, cor: '#eeeeea' },
    ...[-15.4, -8.4, 13.7, 20.4].map(u => ({ u, v: -41.2, w: 5.4, d: 2.8, h: 2.1, cor: '#d9693a' })),
    /* o placar, no alto do fundo da direita */
    { u: 82.6, v: 0, w: 1, d: 11, h: 4.6, y: 11, cor: '#15171b' }
  ],
  /* a câmera da aérea de referência: do alto, por trás do fundo da direita, com a tribuna à esquerda */
  vista: [185, 120, 20, 0, 0, 0],
  /* O ENTORNO PELO MAPA (22/12/2026): as ruas e os prédios do OpenStreetMap, em vez das duas ruas retas e das fileiras de
     casas de antes (a rua de baixo passava onde fica a entrada). O quarteirão do estádio é um losango: a Marechal Deodoro e a
     Costa Sousa embaixo, a Paulino Nogueira e a Avenida dos Expedicionários em cima; do lado do placar, as torres de 25
     andares dos condomínios, que aparecem por cima da arquibancada */
  entorno: [
    { tipo: 'ruas', lista: RUAS }, { tipo: 'predios', lista: PREDIOS },
    { tipo: 'estacionamento', u: 112, v: 18, w: 34, d: 60 },
    /* as árvores grandes do satélite: a do pátio da entrada, as da praça do outro lado da rua e as das pontas do quarteirão */
    { tipo: 'arvores', u: -15, v: -85, w: 3, d: 3, n: 1 }, { tipo: 'arvores', u: -8, v: -116, w: 14, d: 8, n: 3 },
    { tipo: 'arvores', u: 106, v: -35, w: 8, d: 8, n: 2 }, { tipo: 'arvores', u: -86, v: -33, w: 8, d: 10, n: 2 }
  ],
  jogo: { mandante1: [164, 196], mandante2: [76, 104], mandante3: [112, 134], visitante: [-16, 16], tunelMandante: 262, tunelVisitante: 278, folgaPM: 3,
          fracao: { mandante1: 0.5, mandante2: 0.5, mandante3: 0.5, visitante1: 0.5, visitante2: 0.55, visitante3: 0.45 },
          torcidas: { falange_coral: 'mandante1', jovem_do_floresta: 'mandante1' } },
  /* OS ARREDORES DE VERDADE (dono, 22/12/2026: o Presidente Vargas com a mesma fidelidade do Castelão). Os portões são as três
     entradas dos setores; o 1º escalão da casa vem pela Marechal Deodoro e entra pela Azul, atrás do gol do ginásio; o 2º e o
     3º vêm pela Paulino Nogueira, um de cada lado, e entram pela Laranja, no canto de cima; a visitante vem pela Costa Sousa
     — dois do lado da Avenida dos Expedicionários, um do lado da entrada principal — e entra pela Amarela, atrás do gol do
     placar. A PM fica em dupla nas praças das entradas e na frente da entrada principal. */
  arredores: {
    osm: OSM, quadro: { u: 210, v: 160, cu: 25, cv: 0 }, semente: 31, terreno: TERRENO,
    pisos: [
      { pts: TERRENO, cor: '#a8735f', chao: 'tijolo' }, { pts: ESTACIONAMENTO, cor: '#9a9a96', chao: 'concreto' }, { pts: TERRENO, tira: true },
      { pts: PRACA.azul, cor: '#b7b4ab', chao: 'bloquete' }, { pts: PRACA.laranja, cor: '#b7b4ab', chao: 'bloquete' },
      { pts: PRACA.amarela, cor: '#b7b4ab', chao: 'bloquete' }, { pts: PRACA_SUL, cor: '#b3a487', chao: 'praca' }
    ],
    portoes: [
      { n: 1, nome: 'SETOR AZUL', u: -97.8, v: -37.6, dir: [0.64, 0.77], larg: 7, cor: '#2f5fa8' },
      { n: 2, nome: 'SETOR LARANJA', u: -35.7, v: 80.4, dir: [0.46, -0.89], larg: 7, cor: '#c8552f' },
      { n: 3, nome: 'SETOR AMARELO', u: 95.1, v: -27.9, dir: [-0.53, 0.85], larg: 7, cor: '#d9a91c' }
    ],
    bondes: { mandante1: { de: [-158, -4], portao: 1 }, mandante2: { de: [-118, 39], portao: 2 }, mandante3: { de: [14, 124], portao: 2 },
              visitante1: { de: [168, -2], portao: 3 }, visitante2: { de: [190, 13], portao: 3 }, visitante3: { de: [40, -90], portao: 3 } },
    grades: [], filas: [],
    pm: [[-114, -42], [-84, -60], [-54, 86], [-18, 102], [84, -52], [120, -38], [-8, -104], [14, -105]],
    muros: MUROS,
    // (as mangueiras: a copa larga que o satélite mostra na praça do Setor Amarelo e atrás do Setor Azul; o tronco e o canteiro
    // alto de concreto, no Street View da Costa Sousa — o canteiro sai da calçada na direção da entrada. `canteiro` é
    // [largura, comprimento, ângulo no quadro, u e v do meio])
    arvores: [{ u: 106.4, v: -36.5, copa: [103.5, -36.0], r: 9, h: 12, canteiro: [2.0, 6.5, 148.6, 108.4, -37.7] },
              { u: -89.4, v: -35.7, r: 8, h: 15, canteiro: [3.6, 3.6, 40] }],
    // (a rua em volta, no Street View: a calçada de bloquete cinza e o meio-fio pintado de amarelo)
    visual: { calcadaAv: 'bloquete_cinza', meioFio: '#d6b13c' },
    predios: { 'Ginásio Aécio de Borba': { h: 14.5, cor: '#eeede8', corTeto: '#c7cacb', fachada: 'aletas' }, 'Federação Cearense de Futebol': { fachada: 'brise' }, 'Setor Azul': { h: 3.3, cor: '#3d67ad' },
               'Setor Laranja': { h: 3.2, cor: '#c65a35' }, 'Setor Amarelo': { h: 3.1, cor: '#e0b62c' } },
    entorno: [],
    vista: [150, 45, -90, 95, 0, -30]
  }
};
