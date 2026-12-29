/* =========================================================
   OS ARREDORES DE VERDADE MONTADOS PELAS MARCAS DO DONO (17/11/2026).

   O dono marcou, nos mapas do levantamento, onde cada torcida chega, por onde
   entra e o corte do mapa (a prancheta "Marcação dos Arredores";
   marcas_do_dono.mjs). Este módulo transforma isso no `arredores` da ficha,
   o mesmo formato que arredores.mjs desenha:

   · O CORTE vira o quadro da cena: o retângulo que contém os cantos marcados
     ("endireite").
   · AS ENTRADAS são as marcas, levadas até a parede do estádio ("ajuste a
     entrada pra perto da parede do estadio"): da marca, anda-se pelo chão em
     direção ao meio do campo até o chão acabar.
   · OS BONDES, em ordem ("entrada 1 é a da torcida do primeiro escalão";
     "chegada 1 vai pra entrada 1, chegada 2 vai pra entrada 2"): o 1º
     escalão da casa nasce na 1ª chegada e entra pela 1ª entrada; com menos
     marcas que escalões, os que sobram usam a última ("isso mesmo"). A
     visitante tem uma entrada só por jogo.
   · O CHÃO: as ruas do mapa (as de serviço também), o terreno do estádio do
     mapa (a esplanada), os estacionamentos e um calçadão em volta do sólido
     (o casco do que a ficha põe em pé, arredores_padrao.mjs). O estádio e os
     prédios do mapa não se pisam.
   · A POLÍCIA: um posto de cada lado de cada portão. O gradil e o cordão
     ficam pra quando o dono marcar de novo em cima da cena desenhada.

   As marcas estão no quadro do levantamento (o `rumo` dele); se o `norte` da
   ficha for outro, tudo (as marcas e as ruas) é girado pro quadro da ficha.

   AJUSTES por estádio (AJUSTES, abaixo): `casa` (de quem são as marcas da
   casa, quando não é o primeiro clube da ficha), `sel` (quais marcas valem,
   por tipo e lado: { 'chegada:visitante': { de, nota } } pega as marcas
   desse dono cujo recado tem o texto), `soFora`, `calcadao` (a largura do
   calçadão em volta do estádio, 12 m), `pisos`, `tiras`, `entorno`,
   `predios`, `meioDoCampo` e `ruas` (abaixo).
   ========================================================= */
import { solidoDe } from './arredores_padrao.mjs';
import { preparar } from './arredores.mjs';
import { EM_VOLTA as MAR_EM_VOLTA, MARACANAZINHO } from './fichas/estadio-maracana.mjs';
import { MINEIRINHO, MATA_AR, ARVORES_MATA, VERDES as MIN_VERDES, ARVORES as MIN_ARVORES } from './fichas/estadio-mineirao.mjs';
import { GIGANTINHO, ARVORES as BEI_ARVORES, MATA as BEI_MATA, LAGO as BEI_LAGO } from './fichas/estadio-beira-rio.mjs';

const RAD = Math.PI / 180;

/* O BEIRA-RIO COM O DESENHO DE VERDADE (dono, 24/12/2026, "Manter e cortar o quadro"): a Av. Padre Cacique já passa colada
   no estádio, quase debaixo das pontas das folhas, e nada anda (arredores/estadio-beira-rio.aproximar.json não tem pedaços:
   o mapa de perto só leva as casas do Street View). O quadro pega só o complexo e a 1ª fileira de casas do outro lado da
   Padre Cacique:
   · o que se pisa vai do corte do dono a oeste (u -234, no estacionamento da visitante) ao corte a leste (u 338), e do corte
     de cima (v 253) à 1ª fileira de casas além da Padre Cacique (até 45 m depois da calçada de baixo dela). Em cima, ele para
     na pista de baixo da Av. Beira-Rio (8,5 m acima do meio dela) e, a leste, na calçada de fora da Rua Nestor Ludwig (9,2 m
     a leste do meio). O prédio que tem o meio nessa faixa entra inteiro, até o fundo dele (a concessionária grande não sai
     cortada ao meio). O que fica fora (o parque com a lagoa, a orla, o 2º quarteirão) sai escurecido, e o quadro é a caixa;
   · casa inventada só do outro lado da Padre Cacique, depois da calçada de baixo dela: o resto é o complexo, o parque e a
     orla, sem casa */
const BEI_LIMITE = [[-33.5, -194.4], [-41.9, -193.7], [-41.6, -190.8], [-75, -184.9], [-173.8, -174.2], [-234, -170.3], [-234, 171.6], [-158.5, 201.9], [-41.7, 253], [181.4, 253], [167.8, 177.6], [165.1, 152.6], [166.8, 133.1], [174.2, 114.9], [200.4, 78.6], [338, -97.9], [338, -253.5], [335.7, -253.5], [336.2, -255.1], [331.6, -256.4], [331.3, -255], [322.1, -257.1], [322.7, -259.2], [316.2, -260.6], [314.3, -252.1], [288.7, -250], [249.4, -244.1], [249.2, -245.9], [243.8, -245.1], [243.9, -244.2], [230, -243.4], [220.7, -241.1], [221.2, -238.1], [172.4, -229.6], [171.1, -235.4], [154.5, -231.8], [155.7, -226.3], [104.9, -217.1], [104.1, -220.9], [78.6, -214.8], [77.7, -218.5], [65.2, -215.7], [66.4, -210.1], [31.6, -203.8], [29.1, -231.9], [-10, -228.7], [-7.2, -196.9], [-13.5, -195.8], [-13.7, -199.6], [-15, -199.5], [-15.2, -201.2], [-22.6, -200.6], [-22, -194.3], [-33.3, -192.3]];

/* O MINEIRÃO NO MEIO DE QUATRO AVENIDAS (dono, 24/12/2026, "Encolher a esplanada": "as avenidas e o que fica do outro lado
   (quadras da UFMG, Mineirinho, São José, mata) chegam perto do estádio, como no Castelão, com a entrada na calçada"). No
   mapa de perto (arredores/estadio-mineirao.aproximar.json) a Oscar Paschoal, a Abrahão Caram, a Rei Pelé e a Carlos Luz
   chegaram a 6 m das tendas. As contas são no quadro girado delas — X' ao longo da Oscar Paschoal e da Rei Pelé, 28° do
   rumo das marcas; Y' ao longo da Abrahão Caram —, já com as avenidas no lugar novo:
   · o que se pisa: da Carlos Luz até 25 m além dela (o estacionamento da visitante, X' -240) até a primeira fileira de
     casas do São José além da Abrahão Caram (X' 270), e de 40 m de mata além da Rei Pelé (Y' -225) à beira das quadras da
     UFMG além da Oscar Paschoal (Y' 225). Do lado do São José (da calçada de dentro da Abrahão Caram pra lá, X' 175), o
     limite desce até a calçada de baixo da Rua Rebelo Horta (Y' -246), pra quadra inteira ficar dentro. O quadro é a caixa
     disso no rumo da cena;
   · casa inventada só no São José, além da Abrahão Caram e ao sul do meio da Av. das Palmeiras (a Palmeiras andada, no
     quadro girado): do outro lado das outras avenidas é a UFMG, o Mineirinho e a mata, sem casa, e ao norte da Palmeiras
     é um terreno vazio */
const MIN_GIRO = 28 * RAD, minDoGiro = ([x, y]) => [Math.round((x * Math.cos(MIN_GIRO) - y * Math.sin(MIN_GIRO)) * 10) / 10, Math.round((x * Math.sin(MIN_GIRO) + y * Math.cos(MIN_GIRO)) * 10) / 10];
const MIN_LIMITE = [[-215, 200], [206, 200], [216, 190], [216, -42], [250, -42], [250, -205], [176, -205], [176, -192], [-40, -192], [-70, -225], [-190, -225], [-215, -150]].map(minDoGiro);   /* (o mapa no padrão novo, 28/12/2026: a beira de fora de cada avenida, a primeira fileira do São José e o estacionamento em que a visitante chega) */
/* o estacionamento da visitante, do outro lado da Carlos Luz, já andado com ela */
const MIN_PATIO = [[-166, -112], [-172, -180], [-160, -232], [-104, -250], [-35, -225], [5, -192], [22, -181], [-6, -183], [-32, -181], [-64, -172], [-100, -152], [-138, -126]];
const caixaDe = pts => ({ u0: Math.min(...pts.map(p => p[0])), u1: Math.max(...pts.map(p => p[0])), v0: Math.min(...pts.map(p => p[1])), v1: Math.max(...pts.map(p => p[1])) });

/* O QUE CADA ESTÁDIO TEM DE DIFERENTE (as respostas do dono, 17/11/2026) */
/* O LADO DO COMPLEXO DO MARACANÃ (dono, 23/12/2026: "Bote o street view pra modelar as casas ao redor"): com as casas do
   Street View no lugar (casas_streetview.py), a casa inventada do lote só ficava onde o mapa não tem prédio — e, conferido no
   satélite, do lado do estádio das ruas que cercam o complexo isso é estacionamento, trilho, esplanada e a beira da avenida.
   Ali não nasce lote: o contorno corre no meio da Prof. Eurico Rabelo (com o pedaço da Isidro e o da Artur Menezes, onde ela
   dobra) e no meio da pista de cima da Av. Maracanã, e vai até o fim do quadro do outro lado (no mapa de perto, já andado) */
const MAR_COMPLEXO = [[-223, -270], [-221, -213], [-219, -164], [-219, -147], [-217, -102], [-215, -29], [-177, -28], [-176, 10], [-175, 23], [-172, 117],
  [-104, 121], [-103, 135], [-103, 156], [-100, 232], [-101, 306], [-104, 323], [-112, 336], [-112, 420], [300, 420], [300, -323], [191, -323], [159, -321],
  [71, -312], [-60, -297], [-92, -291], [-158, -276], [-199, -272], [-207, -272]];
/* O MARACANÃ NO MAPA CURTO (28/12/2026), no quadro da ficha e com o quarteirão já reduzido (dono, 23/12/2026): a Prof. Eurico Rabelo com a primeira fileira, as
   bocas das ruas do oeste, a Av. Maracanã com o rio e as casas do outro lado (é por ela que a visitante chega) e a Rei Pelé até o muro da ferrovia. O
   pedaço de cima acaba depois da Conselheiro Olegário. Antes, em 24/12/2026, eram os quarteirões vizinhos inteiros */
const MAR_LIMITE = [[-277, -304], [-277, -248], [-266, -246], [-266, -174], [-277, -172], [-277, -148], [-266, -146], [-266, -42], [-277, -40], [-277, -26], [-238, -20], [-227, -14], [-227, 96], [-254, 97], [-254, 128], [-190, 130], [-160, 134], [-160, 208], [-192, 206],
  [-192, 240], [-150, 247], [112, 247], [131, 226], [168, 148], [180, 123], [204, 66], [232, 2], [245, -27], [232, -62], [214, -100], [206, -200], [204, -290], [236, -308], [236, -346], [196, -349], [186, -360], [160, -360], [-214, -334], [-234, -334], [-236, -312], [-262, -310]];
const MAR_QUADRO = { u0: -280, u1: 248, v0: -362, v1: 249 };
const MAR_RIO = [[-340, -250], [-210, -262], [-90, -284], [60, -302], [250, -322], [250, -356], [150, -347], [60, -339], [-20, -331], [-120, -318], [-160, -304], [-215, -301], [-340, -292]];
const MAR_LESTE = [[212, -372], [212, -100], [250, -20], [130, 240], [90, 330], [420, 330], [420, -372]];
/* O CASTELÃO NO MAPA CURTO (28/12/2026), no quadro do satélite: o contorno; o quarteirão do estádio (o que as ruas cercam); e os vazios de verdade, em que
   não nasce casa: o quarteirão, o CFO, o terreno baldio e a rotatória */
const CAST_LIMITE = [[-240, 172], [228, 172], [236, 198], [280, 198], [278, 150], [302, 145], [302, 102], [292, 96], [292, 36], [302, 32], [303, -14], [280, -32], [279, -62], [302, -68], [302, -82], [237, -84], [226, -108], [250, -124], [250, -144],
  [240, -150], [222, -170], [234, -206], [226, -222], [190, -204], [148, -190], [120, -222], [112, -262], [122, -300], [132, -322], [124, -333], [-68, -333], [-76, -318], [-66, -300], [-62, -262], [-70, -236], [-112, -212], [-172, -178], [-302, -92], [-302, -2], [-240, -42]];
const CAST_QUADRO = { u0: -310, u1: 311, v0: -341, v1: 206 };
const CAST_QUARTEIRAO = [[-420, 47], [-330, -8], [-250, -55], [-170, -107], [-116, -145], [-78, -172], [-40, -191], [0, -199], [40, -193], [74, -173], [110, -135], [150, -91], [184, -49], [206, -11], [217, 32], [227, 96], [235, 146], [228, 150], [-290, 149], [-360, 60]];
const CAST_VAZIOS = [CAST_QUARTEIRAO, [[-420, 20], [-306, -56], [-250, -92], [-130, -171], [-60, -224], [-46, -262], [-56, -300], [-80, -345], [-420, -345]], [[150, -177], [228, -221], [196, -283], [140, -330], [108, -292], [100, -255], [112, -214]], [[-420, 164], [240, 164], [240, 200], [-420, 330]],
  [[262, 200], [306, 200], [306, 40], [258, 40]], [[-46, -346], [-80, -346], [-60, -312], [-40, -262], [-56, -226], [-90, -200], [-60, -184], [40, -200], [86, -166], [150, -96], [196, -36], [226, -56], [170, -130], [102, -206], [94, -262], [118, -316], [150, -346]]];
export const AJUSTES = {
  /* "Arena Corinthians, Allianz Parque, Engenhão, Couto Pereira": só se briga do lado de fora */
 
  /* Vila Belmiro: a Avenida Senador Pinheiro Machado tem o canal no meio, e o mapa não traz as pontes; as duas que ficam
     perto do estádio (na Rua Delfino Stockler de Lima e na altura da Rua Marechal José Olintho de Carvalho) entram à mão */
  /* (no quadro da ficha refeita pelas fotos do dono, 24/12/2026: o campo de verdade, girado 4,6 graus e com o meio do campo
     no (0, 0) — `meioDoCampo` na ficha) */
  'estadio-vila-belmiro': { pisos: [{ pts: [[-10.5, 211.3], [-25.5, 248.3]], larg: 9, cor: '#8a8a8c' }, { pts: [[184.8, 128.7], [186.2, 161]], larg: 9, cor: '#8a8a8c' }] },
  /* OS ESTÁDIOS DE DOIS CLUBES (dono, 17/11/2026: "classico no estadio de dois clubes cada um usa a sua entrada, a aliança
     entra junto com a mofi"; "padrão que voce entendeu"; no Maracanã, "mesmas do flamengo. no Fla Flu crie mais entradas e
     chegadas pra distinguir"). A cena de base é a do primeiro clube em casa; cada variante (`<mandante>` ou
     `<mandante>@<visitante>`, no clássico) diz, pelos índices das marcas do dono, quem nasce onde e entra por qual portão. */
  /* Castelão: 0 entrada TUF (= Aliança, 4), 1 JGT (= MOFI, 3), 2 Cearamor (= a da visitante nos jogos do Fortaleza, 6), 5 a
     da visitante nos jogos do Ceará; chegadas 7 visitante (Ceará em casa), 8 visitante (Fortaleza em casa), 9 Cearamor,
     10 MOFI, 11 Aliança, 12 TUF, 13 JGT */
  /* (o mapa no padrão novo, 28/12/2026: a Paulino Rocha com a primeira fileira do outro lado, a rotatória com a trincheira, a rua do norte e a Alberto
     Craveiro até -302, a cauda por onde chega a visitante do Fortaleza. As marcas do dono valem; as chegadas vieram pra dentro do contorno: a
     visitante do Ceará na Regina de Fátima, a TUF na Trajano de Morais, a JGT na Amâncio Pereira, a Aliança na Paulino Rocha, a MOFI na rua do norte e
     a Cearamor na cauda. O chão do quarteirão — o concreto que o dono pediu em 22/12 — é provisório: o quarteirão é da sessão dos estádios) */
  'estadio-castelao': { perto: true, miolo: true, lotesSo: [[[0, 0], [1, 0], [1, 1]]], limite: CAST_LIMITE, quadro: CAST_QUADRO, reservas: CAST_VAZIOS, semMiolo: CAST_VAZIOS,
    pisos: [{ pts: CAST_QUARTEIRAO, cor: '#aaa79c' }],
    marcasEm: { 7: [211, -112], 8: [-272, -45.4], 9: [-286, -36.2], 10: [-225, 157], 11: [247, 182], 12: [276, -72], 13: [279, 131.6] }, unir: 30, sel: { chM: [12, 13], enM: [0, 1], chV: [8], enV: [6] },
    variantes: {
      'ceara': { sel: { chM: [9, 10, 11], enM: [2, 3, 3], chV: [7], enV: [5] }, torcidas: { cearamor: 'mandante1', mofi: 'mandante2', alianca: 'mandante3' } },
      'fortaleza@ceara': { sel: { chM: [12, 13], enM: [0, 1], chV: [9, 10, 11], enV: [2, 3, 3] }, torcidas: { leoes_da_tuf: 'mandante1', jovem_garra_tricolor: 'mandante2' } },
      'ceara@fortaleza': { sel: { chM: [9, 10, 11], enM: [2, 3, 3], chV: [12, 13], enV: [0, 1] }, torcidas: { cearamor: 'mandante1', mofi: 'mandante2', alianca: 'mandante3' } } } },
  /* Nilton Santos (o mapa no padrão novo, 28/12/2026; só se briga do lado de fora): as quatro ruas do quarteirão, com a primeira fileira. O meio do campo de verdade fica
     14 m abaixo do contorno do mapa (`meioDoCampo`). O mapa tem poucos prédios: até as fotos, a casa que falta na primeira fileira é inventada (`lotesSo`) */
  /* (`solido`: o estádio e as rampas; o casco automático levava junto o pórtico da praça do norte, e o portão que o dono marcou ali ia parar no estacionamento, a 75 m) */
  'estadio-nilton-santos': { soFora: true, meioDoCampo: [2.3, -14.1], solido: [[97.7, 97.7], [111.0, 88.6], [122.4, 78.0], [131.9, 66.0], [139.3, 52.6], [143.1, 42.0], [164.0, 42.0], [164.0, -42.0], [143.1, -42.0], [139.3, -52.6], [131.9, -66.0], [122.4, -78.0], [111.0, -88.6], [97.7, -97.7], [82.7, -105.3], [65.9, -111.3], [47.2, -115.5], [26.4, -118.1], [-0.0, -119.0], [-26.4, -118.1], [-47.2, -115.5], [-65.9, -111.3], [-82.7, -105.3], [-97.7, -97.7], [-111.0, -88.6], [-122.4, -78.0], [-131.9, -66.0], [-139.3, -52.6], [-143.1, -42.0], [-164.0, -42.0], [-164.0, 42.0], [-143.1, 42.0], [-139.3, 52.6], [-131.9, 66.0], [-122.4, 78.0], [-111.0, 88.6], [-97.7, 97.7], [-82.7, 105.3], [-72.0, 109.1], [-72.0, 148.0], [-58.0, 158.0], [58.0, 158.0], [72.0, 148.0], [72.0, 109.1], [82.7, 105.3]], quadro: { u0: -272, u1: 270, v0: -302, v1: 338 }, limite: [[240.7, -296.9], [253.7, -296.9], [253.7, -131.9], [267.7, -131.9], [267.7, -115.9], [249.7, -115.9], [237.7, 4.1], [251.7, 4.1], [251.7, 22.1], [237.7, 22.1], [211.7, 194.1], [200.7, 284.1], [219.7, 334.1], [203.7, 340.1], [175.7, 326.1], [95.7, 314.1], [87.7, 336.1], [73.7, 336.1], [71.7, 310.1], [-2.3, 299.1], [-16.3, 330.1], [-34.3, 330.1], [-28.3, 294.1], [-184.3, 270.1], [-208.3, 308.1], [-228.3, 308.1], [-214.3, 264.1], [-264.3, 254.1], [-264.3, 229.1], [-224.3, 230.1], [-270.3, 144.1], [-282.3, 98.1], [-272.3, 94.1], [-238.3, 4.1], [-210.3, -135.9], [-198.3, -199.9], [-178.3, -241.9], [-122.3, -247.9], [57.7, -275.9], [197.7, -297.9]],
    lotesSo: [[[222, -280], [300, -280], [300, 180], [212, 180], [190, 300], [190, 400], [-400, 400], [-400, 232], [-200, 252], [180, 316], [226, 0]], [[-190, -218], [240, -276], [240, -400], [-190, -400]]],
    /* (as praças do oeste, do norte e do leste, do meio-fio ao estádio: piso liso provisório, o quarteirão é da sessão dos estádios) */
    pisos: [{ pts: [[-270.8, 224.1], [-189.3, 247.5], [-103.1, 261.5], [-19.0, 276.5], [47.1, 286.1], [52.4, 263.8], [38.2, 227.3], [38.2, 203.9], [31.8, 129.7], [-41.9, 127.6], [-99.9, 119.9], [-138.1, 72.2], [-147.7, 14.1], [-137.5, -47.1], [-163.2, -80.0], [-176.7, -129.7], [-192.6, -133.2], [-206.7, -77.0], [-223.6, -15.3], [-246.5, 42.4], [-268.3, 98.0], [-283.7, 121.0], [-306.3, 139.6], [-315.3, 175.4]], cor: '#b3a898' }, { pts: [[129.1, 85.0], [144.1, 112.9], [182.4, 149.1], [203.8, 143.7], [215.2, 54.7], [221.2, 12.6], [224.2, -25.5], [228.7, -80.1], [182.8, -66.3], [143.6, -62.0], [139.2, -16.3]], cor: '#b3a898' }] },
  /* São Januário (o mapa no padrão novo, 28/12/2026): a Roberto Dinamite, a Ricardo Machado e a Francisco Palheta, com a primeira fileira. A cauda da visitante é o fim da
     Francisco Palheta, onde o dono marcou. As três chegadas da casa vieram pra dentro do contorno. O mapa tem poucos prédios: até as fotos, a casa que falta é inventada */
  'estadio-sao-januario': { meioDoCampo: [0.6, -2.8], quadro: { u0: -192, u1: 206, v0: -172, v1: 220 }, limite: [[-176.6, 110.8], [-150.6, 106.8], [-92.6, 118.8], [-26.6, 134.8], [-0.6, 144.8], [19.4, 170.8], [31.4, 216.8], [51.4, 216.8], [47.4, 192.8], [61.4, 168.8], [103.4, 138.8], [97.4, 126.8], [104, 114], [110, 104], [84, 60], [103.4, 42.8], [201.4, -57.2], [201.4, -107.2], [165.4, -107.2], [163.4, -127.2], [139.4, -127.2], [139.4, -105.2], [61.4, -109.2], [53.4, -127.2], [39.4, -169.2], [19.4, -169.2], [29.4, -119.2], [-110.6, -119.2], [-108.6, -167.2], [-134.6, -167.2], [-146.6, -117.2], [-160.6, -81.2], [-170.6, -37.2], [-186.6, 32.8], [-188.6, 72.8]],
    marcasEm: { 4: [168, -86], 5: [32, -150], 6: [-124, -146] }, reservas: [[[-100.6, -108.2], [-26.6, -108.2], [-40.6, -155.2], [-100.6, -155.2]], [[-20.6, -37.2], [-20.6, -105.2], [47.4, -105.2], [47.4, -101.2], [59.4, -109.2], [79.4, -109.2], [79.4, -37.2]]],
    lotesSo: [[[-190.6, 92.8], [-90.6, 104.8], [-20.6, 121.8], [9.4, 138.8], [27.4, 168.8], [39.4, 232.8], [-190.6, 232.8]], [[-400.6, -107.2], [-168.6, -107.2], [-158.6, -57.2], [-164.6, -13.2], [-178.6, 42.8], [-176.6, 70.8], [-400.6, 70.8]], [[55.4, 166.8], [139.4, 106.8], [199.4, 62.8], [199.4, 232.8], [59.4, 232.8]], [[-30.6, -108.2], [33.4, -108.2], [43.4, -117.2], [69.4, -90.2], [159.4, -94.2], [299.4, -107.2], [299.4, -257.2], [-30.6, -257.2]]] },
  /* Arena MRV (o mapa no padrão novo, 28/12/2026; o resto do ajuste está na ficha): a Evangelina Prates, a Margarida e a via marginal; a cauda da visitante é a Walfrido
     Mendes. As chegadas da visitante e duas da casa vieram pra dentro do contorno. A esplanada do norte fica de fora */
  /* (os pisos: a praça do sul, que já estava na ficha; o patamar do leste, que o satélite mostra entre v 15 e 48; e o caminho de concreto que sai da
     quina da Margarida com a Evangelina até o deque, pro portão 2. No lugar há só gramado cercado — medido pela sessão dos estádios —: o caminho é invenção, pra marca do dono valer) */
  'estadio-arena-mrv': { pisos: [{ pts: [[-58, -99], [16, -99], [16, -122], [-58, -122]], cor: '#c2bcad', y: 0.08 }, { pts: [[122, 14], [145, 14], [147, 48], [122, 48]], cor: '#c2bcad', y: 0.08 }, { pts: [[150.6, -111.9], [147.4, -118.1], [100.4, -94.1], [103.6, -87.9]], cor: '#c2bcad', y: 0.08 }],
    quadro: { u0: -178, u1: 222, v0: -236, v1: 172 }, marcasEm: { 4: [-85, -222], 5: [-76, -195], 6: [-66, -166], 7: [194, 88], 8: [181, 150] },
    limite: [[-172.0, 64.0], [-140.0, 76.0], [-124.0, 112.0], [132.0, 112.0], [150.0, 60.0], [162.0, 120.0], [176.0, 166.0], [208.0, 166.0], [206.0, 104.0], [202.0, 74.0], [184.0, 60.0], [176.0, 0.0], [176.0, -60.0], [180.0, -106.0], [216.0, -118.0], [216.0, -154.0], [184.0, -150.0], [180.0, -170.0], [156.0, -176.0], [142.0, -158.0], [-36.0, -162.0], [-58.0, -166.0], [-76.0, -232.0], [-106.0, -232.0], [-84.0, -170.0], [-92.0, -146.0], [-150.0, -146.0], [-150.0, -166.0], [-166.0, -166.0], [-166.0, -60.0]],
    lotesSo: [[[148.0, -400.0], [400.0, -400.0], [400.0, 300.0], [190.0, 300.0], [170.0, 110.0], [148.0, 0.0]]] },
  /* Morumbi (o mapa no padrão novo, 28/12/2026): a Jules Rimet, a Giovanni Gronchi com a rotatória, e a Erasmo Teixeira de Assunção, que é a cauda da visitante. A chegada
     da casa no nordeste veio pra dentro do contorno. Os pisos (a esplanada do sul, o estacionamento do nordeste e o pátio do oeste) são provisórios */
  'estadio-morumbi': { quadro: { u0: -254, u1: 220, v0: -256, v1: 204 }, marcasEm: { 0: [200, 139] }, limite: [[-250.0, 86.0], [-206.0, 88.0], [-180.0, 92.0], [-130.0, 128.0], [0.0, 150.0], [84.0, 168.0], [124.0, 172.0], [146.0, 200.0], [166.0, 200.0], [166.0, 168.0], [215.0, 158.0], [215.0, 112.0], [176.0, 116.0], [134.0, 60.0], [150.0, -60.0], [140.0, -116.0], [215.0, -116.0], [215.0, -160.0], [100.0, -160.0], [60.0, -176.0], [44.0, -200.0], [44.0, -240.0], [2.0, -240.0], [-14.0, -238.0], [-42.0, -250.0], [-80.0, -212.0], [-104.0, -196.0], [-120.0, -196.0], [-128.0, -150.0], [-150.0, -112.0], [-186.0, -88.0], [-186.0, -58.0], [-178.0, -38.0], [-204.0, -8.0], [-250.0, 6.0]],
    pisos: [{ pts: [[-66.0, -104.0], [14.0, -104.0], [12.0, -150.0], [6.0, -190.0], [-20.0, -212.0], [-34.0, -198.0]], cor: '#b3ab9d' }, { pts: [[70.0, 108.0], [90.0, 126.0], [150.0, 132.0], [178.0, 132.0], [166.0, 112.0], [132.0, 60.0], [112.0, 64.0]], cor: '#8f8c86' }, { pts: [[-190.0, 52.0], [-168.0, 66.0], [-124.0, 92.0], [-86.0, 100.0], [-110.0, 80.0], [-138.0, 44.0], [-146.0, 0.0], [-160.0, -8.0]], cor: '#8f8c86' }],
    lotesSo: [[[-400.0, 70.0], [-214.0, 82.0], [-120.0, 112.0], [90.0, 148.0], [136.0, 168.0], [136.0, 400.0], [-400.0, 400.0]], [[-400.0, -60.0], [-160.0, -80.0], [-120.0, -110.0], [-44.0, -206.0], [0.0, -268.0], [0.0, -400.0], [-400.0, -400.0]], [[10.0, -400.0], [16.0, -226.0], [50.0, -164.0], [100.0, -146.0], [400.0, -148.0], [400.0, -400.0]]] },
  /* Allianz Parque (o mapa no padrão novo, 28/12/2026; só se briga do lado de fora; o entorno está na ficha): a Palestra Itália, a Padre Antônio Tomás e a Matarazzo. A
     cauda da visitante é a Padre Antônio Tomás, pro oeste */
  'estadio-allianz-parque': { soFora: true, lotesSo: [[[0, 0], [1, 0], [1, 1]]], quadro: { u0: -212, u1: 240, v0: -196, v1: 230 }, marcasEm: { 4: [-192, -117], 5: [-4, -158] }, limite: [[-208.0, -142.0], [-208.0, -98.0], [-120.0, -98.0], [-114.0, -60.0], [-114.0, 30.0], [-132.0, 78.0], [-166.0, 48.0], [-186.0, 70.0], [-152.0, 102.0], [-126.0, 124.0], [-76.0, 154.0], [-88.0, 180.0], [-72.0, 184.0], [-50.0, 170.0], [20.0, 206.0], [60.0, 228.0], [90.0, 228.0], [90.0, 206.0], [60.0, 186.0], [40.0, 170.0], [56.0, 110.0], [110.0, 70.0], [150.0, 30.0], [196.0, 34.0], [236.0, 30.0], [222.0, -22.0], [180.0, -98.0], [134.0, -166.0], [110.0, -190.0], [84.0, -180.0], [96.0, -150.0], [12.0, -150.0], [12.0, -190.0], [-14.0, -190.0], [-22.0, -146.0], [-74.0, -146.0], [-74.0, -164.0], [-92.0, -164.0], [-94.0, -146.0], [-148.0, -146.0], [-148.0, -164.0], [-164.0, -164.0], [-166.0, -146.0]] },
  /* Neo Química Arena (o mapa no padrão novo, 28/12/2026; só se briga do lado de fora; o entorno está na ficha): o terreno do estádio com metade de cada estacionamento e a
     Miguel Inácio Curi, por onde a visitante chega. As chegadas vieram pra dentro do contorno */
  'estadio-neo-quimica-arena': { soFora: true, lotesSo: [[[0, 0], [1, 0], [1, 1]]], quadro: { u0: -160, u1: 254, v0: -238, v1: 272 }, marcasEm: { 5: [-60, 222], 6: [-100, -216], 7: [-34, -216] }, limite: [[-124.0, 256.0], [34.0, 256.0], [48.0, 258.0], [58.0, 268.0], [82.0, 268.0], [84.0, 238.0], [98.0, 222.0], [112.0, 202.0], [126.0, 191.0], [176.0, 160.0], [206.0, 146.0], [250.0, 138.0], [250.0, 106.0], [246.0, 74.0], [238.0, 30.0], [234.0, -20.0], [214.0, -20.0], [222.0, 30.0], [226.0, 70.0], [206.0, 100.0], [172.0, 120.0], [170.0, 70.0], [170.0, -120.0], [150.0, -172.0], [116.0, -234.0], [-152.0, -234.0], [-156.0, -160.0], [-156.0, 140.0], [-124.0, 166.0]],
    pisos: [{ pts: [[-122.0, 150.0], [36.0, 150.0], [36.0, 254.0], [-122.0, 254.0]], cor: '#8a8781' }, { pts: [[-150.0, -160.0], [148.0, -160.0], [130.0, -200.0], [112.0, -232.0], [-150.0, -232.0]], cor: '#8a8781' }, { pts: [[36.0, 150.0], [36.0, 232.0], [60.0, 232.0], [62.0, 200.0], [90.0, 176.0], [110.0, 160.0], [152.0, 140.0], [156.0, 110.0], [156.0, -140.0], [146.0, -160.0], [96.0, -160.0], [96.0, 150.0]], cor: '#a8a196' }, { pts: [[-154.0, -160.0], [-154.0, 150.0], [-96.0, 150.0], [-96.0, -160.0]], cor: '#a8a196' }] },
  /* Arena do Grêmio (o mapa no padrão novo, 28/12/2026; o entorno está na ficha): a via que dá a volta no estádio pelo oeste e pelo norte, a Airton Ferreira da Silva e a
     Leopoldo Brentano até a rampa do viaduto, com a primeira fileira do Humaitá. Fecha embaixo da esplanada do sul */
  'estadio-arena-do-gremio': { lotesSo: [[[0, 0], [1, 0], [1, 1]]], quadro: { u0: -220, u1: 228, v0: -152, v1: 236 }, limite: [[-124.0, 232.0], [-104.0, 232.0], [-104.0, 192.0], [-60.0, 188.0], [0.0, 190.0], [50.0, 186.0], [90.0, 174.0], [112.0, 158.0], [124.0, 146.0], [140.0, 142.0], [158.0, 158.0], [160.0, 184.0], [178.0, 196.0], [178.0, 232.0], [224.0, 232.0], [224.0, -34.0], [196.0, -34.0], [192.0, 54.0], [160.0, 58.0], [150.0, -40.0], [120.0, -104.0], [60.0, -140.0], [0.0, -150.0], [-60.0, -146.0], [-120.0, -114.0], [-176.0, -70.0], [-211.0, -22.0], [-214.0, 0.0], [-203.0, 48.0], [-173.0, 95.0], [-124.0, 146.0]],
    pisos: [{ pts: [[-60.0, -138.0], [-100.0, -116.0], [-158.0, -68.0], [-195.0, -20.0], [-197.0, 5.0], [-180.0, 60.0], [-135.0, 113.0], [-90.0, 150.0], [-50.0, 163.6], [30.0, 162.6], [70.0, 150.0], [108.0, 123.0], [134.0, 90.0], [150.0, 60.0], [150.0, -40.0], [120.0, -100.0], [60.0, -138.0], [0.0, -148.0]], cor: '#aba598' }, { pts: [[134.0, 90.0], [122.0, 110.0], [112.0, 130.0], [126.0, 140.0], [142.0, 138.0], [158.0, 152.0], [160.0, 184.0], [177.0, 196.0], [179.0, 150.0], [179.0, 60.0], [150.0, 58.0]], cor: '#aba598' }] },
  /* Arruda (o mapa no padrão novo, 28/12/2026): a Rua das Moças, a Petronila Botelho, a Beberibe e a José dos Anjos dos dois lados do canal; a pista de cá passa embaixo da
     arquibancada, onde fica o portão 1. A cauda da visitante é a Beberibe. Uma chegada dela e uma da casa vieram pra dentro do contorno */
  /* (`lotesSo`: a primeira fileira que o mapa não tem, inventada até as fotos: o oeste da Rua das Moças e o norte da Petronila) */
  'estadio-arruda': { lotesSo: [[[-400.0, -300.0], [-72.0, -300.0], [-94.0, -121.0], [-118.0, 0.0], [-126.0, 48.0], [-160.0, 62.0], [-400.0, 62.0]], [[-84.0, 94.0], [-40.0, 94.0], [92.0, 142.0], [92.0, 300.0], [-84.0, 300.0]], [[-400.0, 84.0], [-150.0, 76.0], [-106.0, 80.0], [-100.0, 96.0], [-100.0, 130.0], [-112.0, 200.0], [-400.0, 200.0]]], quadro: { u0: -168, u1: 172, v0: -252, v1: 182 }, marcasEm: { 3: [-72, -236], 6: [-97, 152] }, limite: [[-86.0, -250.0], [-42.0, -240.0], [60.0, -224.0], [110.0, -216.0], [116.0, -240.0], [134.0, -240.0], [136.0, -212.0], [168.0, -206.0], [168.0, -178.0], [160.0, -172.0], [158.0, -120.0], [152.0, -40.0], [148.0, 40.0], [146.0, 128.0], [164.0, 142.0], [164.0, 166.0], [142.0, 160.0], [138.0, 178.0], [122.0, 178.0], [120.0, 158.0], [104.0, 154.0], [98.0, 180.0], [84.0, 180.0], [86.0, 150.0], [40.0, 134.0], [-20.0, 114.0], [-72.0, 104.0], [-84.0, 150.0], [-92.0, 178.0], [-116.0, 178.0], [-112.0, 150.0], [-110.0, 92.0], [-164.0, 94.0], [-164.0, 66.0], [-136.0, 52.0], [-126.0, 20.0], [-114.0, -60.0], [-104.0, -120.0], [-84.0, -210.0]] },
  /* Ilha do Retiro (o mapa no padrão novo, 28/12/2026; a ficha está girada 180 graus do levantamento, e o contorno já vai no quadro dela): a Avenida Sport, a Lima Castro e a
     Múcio Monteiro, por onde a casa chega. Os pisos (o pátio do norte e a beira do leste) são provisórios */
  'estadio-ilha-do-retiro': { meioDoCampo: [-0.4, 2.8], lotesSo: [[[0, 0], [1, 0], [1, 1]]], quadro: { u0: -206, u1: 255, v0: -196, v1: 112 }, limite: [[247.6, -79.2], [247.6, -99.2], [169.6, -101.2], [139.6, -113.2], [109.6, -159.2], [85.6, -193.2], [57.6, -193.2], [49.6, -173.2], [19.6, -173.2], [5.6, -147.2], [-6.4, -129.2], [-60.4, -89.2], [-130.4, -39.2], [-204.4, 10.8], [-204.4, 44.8], [-180.4, 32.8], [-140.4, 12.8], [-134.4, 62.8], [-112.4, 94.8], [-60.4, 108.8], [59.6, 108.8], [117.6, 88.8], [123.6, 42.8], [149.6, 22.8], [195.6, 52.8], [221.6, 66.8], [251.6, 46.8], [208.6, -14.2], [185.6, -46.2], [170.6, -71.2]],
    pisos: [{ pts: [[95.6, -129.2], [39.6, -133.2], [27.6, -119.2], [-62.4, -57.2], [-40.4, -65.2], [59.6, -69.2], [91.6, -55.2], [121.6, -27.2], [137.6, -55.2], [119.6, -83.2]], cor: '#aaa396', y: 0.075 }, { pts: [[-106.4, -41.2], [-160.4, -1.2], [-150.4, 8.8], [-134.4, 10.8], [-130.4, 62.8], [-112.4, 92.8], [-104.4, 72.8], [-118.4, 22.8]], cor: '#a39b8a', y: 0.075 }] },
  /* Arena da Baixada (o mapa no padrão novo, 28/12/2026; o resto do ajuste está na ficha): a quadra do estádio inteira, com a primeira fileira do outro lado da Getúlio Vargas, da
     Dulcídio e da Itiberê, e as casas da Buenos Aires. As duas caudas da visitante são a Getúlio e a Itiberê, pro oeste. Duas chegadas da casa vieram pra dentro */
  'estadio-arena-da-baixada': { semVerde: true, lotesSo: [[[0, 0], [1, 0], [1, 1]]], quadro: { u0: -192, u1: 190, v0: -226, v1: 166 }, marcasEm: { 4: [174, -37], 5: [-20, -198], 6: [-170, -197.8] },
    pisos: [{ pts: [[106, 122], [133, 122], [141.6, 33], [147, -41], [154, -182], [118, -182], [118, 84], [106, 84]], cor: '#bdb7a8' }], limite: [[-188.0, 118.0], [-188.0, 150.0], [-164.0, 152.0], [-164.0, 162.0], [-146.0, 162.0], [-146.0, 150.0], [-46.0, 150.0], [-46.0, 162.0], [-30.0, 162.0], [-30.0, 150.0], [118.0, 150.0], [118.0, 162.0], [138.0, 162.0], [138.0, 150.0], [176.0, 148.0], [176.0, 60.0], [180.0, -20.0], [186.0, -28.0], [186.0, -46.0], [178.0, -48.0], [180.0, -184.0], [186.0, -190.0], [186.0, -214.0], [-30.0, -218.0], [-46.0, -218.0], [-146.0, -218.0], [-164.0, -218.0], [-188.0, -212.0], [-188.0, -184.0], [-172.0, -180.0], [-172.0, -44.0], [-188.0, -42.0], [-188.0, -20.0], [-172.0, -18.0], [-172.0, 116.0]] },
  /* Aflitos (o mapa no padrão novo, 28/12/2026): a Angustura, a Rosa e Silva e a Manuel de Carvalho, com a primeira fileira; a cauda da visitante é a Manuel de
     Carvalho, pro oeste, com as duas chegadas dela trazidas pra dentro do contorno */
  'estadio-aflitos': { perto: true, lotesSo: [[[0, 0], [1, 0], [1, 1]]], quadro: { u0: -226, u1: 231, v0: -234, v1: 163 }, marcasEm: { 3: [-192, 105.2], 4: [-146, 99.2] },
    limite: [[-223, 94], [-223, 124], [-174, 121], [-150, 132], [-8, 132], [28, 160], [54, 160], [57, 146], [24, 112], [66, 100], [108, 117], [158, 117], [160, 20], [172, -30], [200, -80], [212, -92], [228, -90], [228, -124], [196, -142], [100, -182], [50, -206], [10, -228], [-26, -231], [-34, -216], [-10, -178], [-44, -130],
      [-74, -72], [-108, -40], [-112, 20], [-118, 62], [-176, 68]] },
  /* Mangueirão: entradas 0 e 1 do Remo (a 1 = a da visitante nos jogos do Paysandu, 4), 2 e 3 do Paysandu (a 3 = a da
     visitante nos jogos do Remo, 5); chegadas 6 e 8 do lado do Remo (a visitante quando o Paysandu manda), 7 e 9 do lado do
     Paysandu (a visitante quando o Remo manda) */
  /* (o mapa no padrão novo, 28/12/2026: a rua em anel, o passeio largo de dentro, e as avenidas do norte e do sul, que são as duas caudas. As quatro chegadas vieram pra dentro do
     contorno, do lado que o dono marcou. O piso de dentro do anel é provisório: o quarteirão é da sessão dos estádios) */
  'estadio-mangueirao': { meioDoCampo: [0, 3.8], lotesSo: [[[0, 0], [1, 0], [1, 1]]], quadro: { u0: -206, u1: 208, v0: -268, v1: 266 }, limite: [[25.4, -200.6], [49.2, -196.2], [72.3, -189.0], [94.4, -179.1], [115.1, -166.7], [134.2, -151.8], [151.3, -134.8], [166.4, -115.8], [179.0, -95.2], [189.1, -73.2], [196.5, -50.2], [201.1, -26.5], [202.8, -2.3], [201.6, 21.8], [197.6, 45.7], [190.7, 68.8], [181.1, 91.0], [168.9, 111.9], [154.3, 131.2], [137.5, 148.6], [118.8, 163.9], [98.3, 176.8], [76.5, 187.2], [90, 262], [-64, 262], [-65.0, 190.9], [-88.0, 181.3], [-109.8, 169.0], [-129.8, 154.0], [-147.8, 136.7], [-163.6, 117.3], [-176.8, 96.1], [-187.3, 73.5], [-195.0, 49.7], [-199.6, 25.2], [-201.2, 0.2], [-199.7, -24.7], [-195.1, -49.3], [-187.6, -73.1], [-177.1, -95.8], [-163.9, -117.0], [-148.2, -136.5], [-130.3, -153.8], [-110.3, -168.8], [-88.6, -181.2], [-65.6, -190.9], [-41.5, -197.6], [-16.8, -201.3], [-24, -264], [18, -264]],
    pisos: [{ pts: [[186.8, -0.1], [184.0, 32.2], [175.6, 63.5], [161.9, 92.9], [143.3, 119.5], [120.4, 142.4], [93.8, 161.0], [64.4, 174.7], [33.1, 183.1], [0.8, 185.9], [-31.5, 183.1], [-62.8, 174.7], [-92.2, 161.0], [-118.8, 142.4], [-141.7, 119.5], [-160.3, 92.9], [-174.0, 63.5], [-182.4, 32.2], [-185.2, -0.1], [-182.4, -32.4], [-174.0, -63.7], [-160.3, -93.1], [-141.7, -119.7], [-118.8, -142.6], [-92.2, -161.2], [-62.8, -174.9], [-31.5, -183.3], [0.8, -186.1], [33.1, -183.3], [64.4, -174.9], [93.8, -161.2], [120.4, -142.6], [143.3, -119.7], [161.9, -93.1], [175.6, -63.7], [184.0, -32.4]], cor: '#8f8a80' }], marcasEm: { 6: [-53, 244], 7: [-2, -246], 8: [-144, 121.4], 9: [109, -155] }, unir: 30, sel: { chM: [6, 8], enM: [0, 1], chV: [7, 9], enV: [5] },
    variantes: {
      'paysandu': { sel: { chM: [7, 9], enM: [2, 3], chV: [6, 8], enV: [4] }, torcidas: { terror_bicolor: 'mandante1', faccao_jovem_paysandu: 'mandante2' } },
      'remo@paysandu': { sel: { chM: [6, 8], enM: [0, 1], chV: [7, 9], enV: [2, 3] }, torcidas: { remista: 'mandante1', pavilhao_6: 'mandante2' } },
      'paysandu@remo': { sel: { chM: [7, 9], enM: [2, 3], chV: [6, 8], enV: [0, 1] }, torcidas: { terror_bicolor: 'mandante1', faccao_jovem_paysandu: 'mandante2' } } } },
  /* Maracanã: o Fluminense usa as marcas do Flamengo; no Fla×Flu, o clube de fora chega pela Avenida Rei Pelé, do lado da
     estação, e entra pelo nordeste (marcas minhas, 10 a 12) */
  /* (o que a ficha põe em volta do estádio — o Maracanãzinho, a praça do Bellini, as rampas dos cantos e as árvores do
     satélite, 23/12/2026 — vai junto; o Maracanãzinho não é chão nem lugar de casa) */
  /* Maracanã: o quarteirão reduzido como no Castelão (dono, 23/12/2026: "aprimore os arredores do maracanã pra ficar mais
     reduzido o quarteirão no mesmo estilo que fizemos no castelão, a jogabilidade fica melhor") — o mapa é o de
     aproximar_arredores.py (o bairro do oeste andou 38 m, o de cima da Artur Menezes mais 68 m), e o quadro perde do lado oeste
     o que o bairro andou; e só com os quarteirões vizinhos (24/12/2026, `MAR_LIMITE`, acima) */
  /* (o mapa no padrão novo, 28/12/2026: o contorno curto, `MAR_LIMITE`; as chegadas do dono valem, e as duas da casa vieram pra dentro dele, na mesma rua) */
  'estadio-maracana': { perto: true, miolo: true, lotesSo: [[[0, 0], [1, 0], [1, 1]]], reservas: [MAR_COMPLEXO], semMiolo: [MAR_COMPLEXO, MAR_LESTE, MAR_RIO], quadro: MAR_QUADRO, limite: MAR_LIMITE,
    marcasEm: { 4: [-30.9, -300.6], 8: [-237, 113.4], 9: [-177, 222.6], 10: [112, 214], 11: [100.6, 237] }, sel: { chM: [8, 9], enM: [0, 1], chV: [3, 4], enV: [2] },
    entorno: MAR_EM_VOLTA.map(e => e === MARACANAZINHO ? { ...e, w: 2 * e.r, d: 2 * e.r } : e),
    tiras: [Array.from({ length: 36 }, (_, i) => [MARACANAZINHO.u + (MARACANAZINHO.r + 1) * Math.cos(i * 10 * RAD), MARACANAZINHO.v + (MARACANAZINHO.r + 1) * Math.sin(i * 10 * RAD)])],
    extras: [{ k: 'chegada', de: 'flaflu', u: 121.4, v: 215.1 }, { k: 'chegada', de: 'flaflu', u: 77.2, v: 259.4 }, { k: 'entrada', de: 'flaflu', u: 100, v: 150 }],
    variantes: {
      'flamengo@fluminense': { sel: { chM: [8, 9], enM: [0, 1], chV: [10, 11], enV: [12] } },
      'fluminense@flamengo': { sel: { chM: [8, 9], enM: [0, 1], chV: [10, 11], enV: [12] } } } },
  /* Mineirão (dono, 23/12/2026, com a foto aérea das placas solares): o Mineirinho em pé (o mapa só tem o contorno dele, e a
     casa do mapa sai rasa debaixo da cúpula), a mata da UFMG do lado sudeste sem casas dentro, os canteiros verdes da esplanada
     e as árvores do satélite em volta */
  'estadio-mineirao': { perto: true, quadro: caixaDe(MIN_LIMITE), limite: MIN_LIMITE, lotesSo: [[[0, 0], [1, 0], [1, 1]]], pisos: [{ pts: MIN_PATIO, cor: '#77736b' }],
    predios: { 'Estádio Jornalista Felipe Drummond': { h: 0.3 } }, reservas: [...MATA_AR, ...MIN_VERDES],
    entorno: [{ ...MINEIRINHO, w: 2 * MINEIRINHO.r, d: 2 * MINEIRINHO.r },
      ...MATA_AR.map(pts => ({ tipo: 'piso', pts, padrao: 'liso', cor: '#5f7f4f' })), ...MIN_VERDES.map(pts => ({ tipo: 'piso', pts, padrao: 'liso', cor: '#7f9a5f' })),
      ...ARVORES_MATA.map(([u, v]) => ({ tipo: 'arvores', u, v, w: 22, d: 22, n: 4 })), ...MIN_ARVORES.map(([u, v, w, d, n]) => ({ tipo: 'arvores', u, v, w, d, n }))],
    tiras: [Array.from({ length: 36 }, (_, i) => [MINEIRINHO.u + (MINEIRINHO.r + 1) * Math.cos(i * 10 * RAD), MINEIRINHO.v + (MINEIRINHO.r + 1) * Math.sin(i * 10 * RAD)])] },
  /* Beira-Rio (dono, 23/12/2026, com as aéreas dos 65 módulos): o Gigantinho em pé do lado do estádio (o mapa marca ele como
     estádio, e estádio do mapa não sai como casa), o parque com a lagoa do outro lado da avenida, sem casa dentro, e as árvores
     do satélite em volta. `furo`: o calçadão do quarteirão se abre na fachada — o gramado largo em volta do campo fica na mesma
     altura dele, e os dois brigavam (o gramado saía bege e piscando) */
  'estadio-beira-rio': { perto: true, quadro: caixaDe(BEI_LIMITE), limite: BEI_LIMITE, lotesSo: [[[0, 0], [1, 0], [1, 1]]], furo: { a: 129, b: 103, forma: 'elipse' }, reservas: [BEI_MATA],
    entorno: [{ ...GIGANTINHO, w: 2 * GIGANTINHO.r, d: 2 * GIGANTINHO.r },
      { tipo: 'piso', pts: BEI_MATA, padrao: 'liso', cor: '#62804f' }, { tipo: 'piso', pts: BEI_LAGO, padrao: 'liso', cor: '#6b8a8c', y: 0.115 },
      ...BEI_ARVORES.map(([u, v, w, d, n]) => ({ tipo: 'arvores', u, v, w, d, n }))],
    tiras: [Array.from({ length: 36 }, (_, i) => [GIGANTINHO.u + (GIGANTINHO.r + 1) * Math.cos(i * 10 * RAD), GIGANTINHO.v + (GIGANTINHO.r + 1) * Math.sin(i * 10 * RAD)])] }
};
const dentroPoli = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const VIAS = new Set(['trunk', 'primary', 'secondary', 'secondary_link', 'tertiary', 'tertiary_link', 'residential', 'living_street', 'unclassified', 'pedestrian', 'service']);
const r1 = x => Math.round(x * 10) / 10;

/* o ponto mais perto de (u, v) num polígono fechado, com a normal pra fora */
function maisPerto(poli, u, v, cu, cv) {
  let m = null;
  for (let k = 0; k < poli.length; k++) { const a = poli[k], b = poli[(k + 1) % poli.length], dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy || 1e-9;
    const t = Math.max(0, Math.min(1, ((u - a[0]) * dx + (v - a[1]) * dy) / q)), x = a[0] + dx * t, y = a[1] + dy * t, d = Math.hypot(u - x, v - y);
    if (!m || d < m.d) { let nx = dy, ny = -dx; const L = Math.hypot(nx, ny) || 1; nx /= L; ny /= L; if (nx * (x - cu) + ny * (y - cv) < 0) { nx = -nx; ny = -ny; } m = { d, u: x, v: y, nx, ny }; } }
  return m;
}

export function arredoresDasMarcas(ficha, osmLev, M, o = {}) {
  /* O QUADRO: gira as marcas e as ruas do rumo do levantamento pro norte da ficha */
  /* (`meioDoCampo: [u, v]` no ajuste — a Vila Belmiro, 24/12/2026: no satélite o meio do campo não cai no centro das marcas do
     dono, fica 5,5 m pra direita e 2,5 m pra cima no rumo do levantamento —: onde o meio do campo está no quadro do
     levantamento. As marcas, as ruas, os prédios e o corte andam isso de volta antes de girar, e o meio do campo vira o (0, 0)
     da ficha. Sem a chave, nada muda) */
  const [mu, mv] = o.meioDoCampo || [0, 0];
  const giro = ((ficha.norte - M.rumo) % 360 + 360) % 360, c = Math.cos(giro * RAD), s = Math.sin(giro * RAD);
  const gira = (mu || mv) ? p => { const x = p[0] - mu, y = p[1] - mv; return [r1(x * c - y * s), r1(x * s + y * c)]; }
                          : p => [r1(p[0] * c - p[1] * s), r1(p[0] * s + p[1] * c)];
  const osmG = giro || mu || mv ? Object.assign({}, osmLev, { norte: ficha.norte,
    ruas: osmLev.ruas.map(r => Object.assign({}, r, { pts: r.pts.map(gira) })), trilhos: (osmLev.trilhos || []).map(r => Object.assign({}, r, { pts: r.pts.map(gira) })),
    predios: osmLev.predios.map(r => Object.assign({}, r, { pts: r.pts.map(gira) })), areas: osmLev.areas.map(r => Object.assign({}, r, { pts: r.pts.map(gira) })) }) : osmLev;
  /* (`semVerde`: a copa da árvore que o mapa pinta de mato em cima da pista e da calçada sai; as árvores vêm do chão medido — a Baixada, 28/12/2026) */
  if (o.semVerde) osmG.areas = osmG.areas.filter(a => a.tipo !== 'natural=wood');
  /* A RUA REFEITA PELO SATÉLITE (o Heriberto Hülse, 24/12/2026: o mapa põe a Almirante Barroso por dentro do chanfro sul, e
     o asfalto do satélite passa colado do lado de fora dele): `ruas: { nome: { trecho: [[u, v], ...], larg } }` no ajuste —
     o `trecho` (no quadro da ficha) entra no lugar do pedaço da rua entre os pontos do mapa mais perto da primeira e da última
     ponta dele (a até 2 m), e `larg` troca a largura da rua. Sem `ruas`, o mapa fica como veio */
  const osm = o.ruas ? Object.assign({}, osmG, { ruas: osmG.ruas.map(r => { const t = o.ruas[r.nome]; if (!t) return r;
    const perto = q => { let k = -1, d = 2; r.pts.forEach((p, i) => { const e = Math.hypot(p[0] - q[0], p[1] - q[1]); if (e <= d) { d = e; k = i; } }); return k; };
    let pts = r.pts; if (t.trecho) { const i0 = perto(t.trecho[0]), i1 = perto(t.trecho[t.trecho.length - 1]);
      if (i0 >= 0 && i1 >= 0) pts = [...r.pts.slice(0, Math.min(i0, i1)), ...(i0 <= i1 ? t.trecho : t.trecho.slice().reverse()), ...r.pts.slice(Math.max(i0, i1) + 1)]; }
    return Object.assign({}, r, { pts }, t.larg ? { larg: t.larg } : {}); }) }) : osmG;
  /* O QUARTEIRÃO REDUZIDO (aproximar_arredores.py, dono, 23/12/2026): os pedaços do bairro que andaram até o estádio levam
     junto as marcas do dono e o entorno que estava neles; o entorno que ficou debaixo de onde eles chegaram sai. (Os pedaços
     estão no rumo do levantamento, como as marcas) */
  const pedacos = (o.pedacos || []).map(pc => Object.assign({ camada: 0 }, pc, { chegou: pc.poli.map(([x, y]) => [x + pc.d[0], y + pc.d[1]]) }));
  const doPedaco = (u, v) => pedacos.find(pc => dentroPoli(pc.poli, u, v));
  /* (coberto: o que ficou, debaixo de um pedaço que chegou; ou o que andou, debaixo de um pedaço de camada mais alta — o
     canto que leva o cruzamento chega por cima do lado) */
  const coberto = (u, v) => { const pc = doPedaco(u, v);
    if (!pc) return pedacos.some(q => dentroPoli(q.chegou, u, v));
    return pedacos.some(q => q.camada > pc.camada && dentroPoli(q.chegou, u + pc.d[0], v + pc.d[1])); };
  const anda = (u, v) => { const pc = doPedaco(u, v); return pc ? [r1(u + pc.d[0]), r1(v + pc.d[1])] : [u, v]; };
  const pontos = [...M.pontos, ...(o.extras || [])].map(p => { if (coberto(p.u, p.v)) console.warn(ficha.id + ': marca debaixo do pedaço que chegou', p);
    return Object.assign({}, p, (([u, v]) => ({ u, v }))(gira(anda(p.u, p.v)))); });
  /* (`marcasEm: { n: [u, v] }`: a marca n da lista do dono num lugar novo, no quadro da ficha — a chegada que veio pra dentro do contorno curto; vale em todas as variantes) */
  for (const [n, [u, v]] of Object.entries(o.marcasEm || {})) Object.assign(pontos[n], { u, v });
  const corte = M.corte.map(gira);
  let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; for (const p of corte) { u0 = Math.min(u0, p[0]); u1 = Math.max(u1, p[0]); v0 = Math.min(v0, p[1]); v1 = Math.max(v1, p[1]); }
  /* (`quadro`: o ajuste corta o quadro do dono — { u0, u1, v0, v1 }, cada um opcional — quando o bairro chegou mais perto) */
  if (o.quadro) ({ u0 = u0, u1 = u1, v0 = v0, v1 = v1 } = o.quadro);
  const quadro = { u: r1((u1 - u0) / 2), v: r1((v1 - v0) / 2), cu: r1((u0 + u1) / 2), cv: r1((v0 + v1) / 2) };
  /* (o entorno: o que a ficha marca `arredores: false` não vai pra cena dos arredores; o resto anda com o pedaço em que está,
     ou sai, se ficou debaixo de um) */
  /* (`entornoAndado`: o mapa de perto já trouxe o entorno andado e partido nos pedaços — aproximar_arredores.py, `leva_entorno`) */
  const entorno = (o.entorno || []).filter(e => e.arredores !== false).flatMap(e => {
    if (!pedacos.length || o.entornoAndado) return [e];
    const c = e.pts ? e.pts.reduce((q, p) => [q[0] + p[0] / e.pts.length, q[1] + p[1] / e.pts.length], [0, 0]) : [e.u, e.v];
    if (c[0] == null || isNaN(c[0])) return [e];
    const pc = doPedaco(c[0], c[1]);
    /* (o que fica e encosta no pedaço que chegou — um canto da caixa, ou do piso, debaixo dele — também sai: senão a árvore
       cai na calçada da rua que chegou) */
    const cantos = e.pts || (e.w ? [[e.u - e.w / 2, e.v - (e.d || e.w) / 2], [e.u + e.w / 2, e.v - (e.d || e.w) / 2], [e.u + e.w / 2, e.v + (e.d || e.w) / 2], [e.u - e.w / 2, e.v + (e.d || e.w) / 2]] : []);
    if (!pc && [c, ...cantos].some(([x, y]) => pedacos.some(q => dentroPoli(q.chegou, x, y)))) return [];
    if (!pc) return [e];
    if ([c, ...cantos].some(([x, y]) => pedacos.some(q => q.camada > pc.camada && dentroPoli(q.chegou, x + pc.d[0], y + pc.d[1])))) return [];
    return [Object.assign({}, e, e.pts ? { pts: e.pts.map(([x, y]) => [r1(x + pc.d[0]), r1(y + pc.d[1])]) } : {}, e.u != null ? { u: r1(e.u + pc.d[0]), v: r1(e.v + pc.d[1]) } : {})]; });
  /* (o corte de mais de quatro cantos o dono desenhou de propósito: o quadro é o retângulo dele, e o polígono é o limite do
     que se pisa; fora dele a cena fica escurecida) */
  /* (`limite`: o ajuste também pode dar o contorno — no quadro já girado —, quando o corte do dono é de quatro cantos) */
  const limite = o.limite || (corte.length > 4 ? corte : null);

  /* O SÓLIDO e o meio dele */
  const solido = o.solido || solidoDe(ficha, true), su = solido.reduce((q, p) => q + p[0], 0) / solido.length, sv = solido.reduce((q, p) => q + p[1], 0) / solido.length;

  /* AS MARCAS de cada lado, na ordem em que o dono marcou */
  const casa = o.casa || ficha.clubes[0];
  /* (`sel`: { chM, enM, chV, enV } com os índices das marcas na lista do dono — os estádios de dois clubes, em que a mesma
     marca serve a papéis diferentes conforme quem manda o jogo) */
  const escolhe = (sel, k, lado) => { if (sel && sel[k]) return sel[k].map(i => pontos[i]);
    const tipo = k[0] === 'c' ? 'chegada' : 'entrada';
    return pontos.filter(p => p.k === tipo && (lado === 'visitante' ? p.de === 'visitante' : p.de === casa)); };
  const papeis = sel => { const r = { chM: escolhe(sel, 'chM', 'mandante'), enM: escolhe(sel, 'enM', 'mandante'), chV: escolhe(sel, 'chV', 'visitante'), enV: escolhe(sel, 'enV', 'visitante') };
    if (!r.chM.length || !r.enM.length || !r.chV.length || !r.enV.length || [...r.chM, ...r.enM, ...r.chV, ...r.enV].some(p => !p)) throw new Error(ficha.id + ': faltam marcas (chegada/entrada da casa ou da visitante)');
    return r; };
  /* SÓ AS RUAS COLADAS NO ESTÁDIO (dono, 25/12/2026: "Lembre-se que agora os arredores são somente próximos ao estádio nas ruas
     imediatamente próximas"): o `quadro` do ajuste pega o estádio, as ruas em volta e a primeira fileira de casas, e as chegadas que
     o dono marcou longe vêm pra boca dessas ruas — `chegadaEm: { mandante: [[u, v], ...], visitante: [[u, v], ...] }`, no quadro da
     ficha, na ordem dos bondes (até três de cada lado) */
  const perto3 = (l, q) => q ? q.map(([u, v], i) => Object.assign({}, l[Math.min(i, l.length - 1)], { u, v })) : l, chEm = o.chegadaEm || {};
  const papeisPerto = sel => { const r = papeis(sel); return Object.assign(r, { chM: perto3(r.chM, chEm.mandante), chV: perto3(r.chV, chEm.visitante) }); };
  const base = papeisPerto(o.sel), variantes = Object.fromEntries(Object.entries(o.variantes || {}).map(([k, v]) => [k, Object.assign({}, v, { papeis: papeis(v.sel) })]));

  /* O CHÃO fora das ruas: o terreno do estádio do mapa (a esplanada), os estacionamentos e o calçadão em volta do sólido; o
     estádio e os prédios do mapa não são chão */
  const calcadao = o.calcadao == null ? 12 : o.calcadao;
  const inflado = d => solido.map(p => { const q = Math.hypot(p[0] - su, p[1] - sv) || 1; return [r1(p[0] + (p[0] - su) / q * d), r1(p[1] + (p[1] - sv) / q * d)]; });
  /* (o terreno do clube em que o campo está — Aflitos, Ilha do Retiro — também é chão; as piscinas dele não) */
  const esplanada = osm.areas.filter(a => a.pts.length > 3 && (a.tipo === 'leisure=stadium' || (a.tipo === 'leisure=sports_centre' && dentroPoli(a.pts, 0, 0))));
  const estac = osm.areas.filter(a => a.tipo === 'amenity=parking' && a.pts.length > 3), piscinas = osm.areas.filter(a => a.tipo === 'leisure=swimming_pool' && a.pts.length > 3);
  const pisos = [
    ...esplanada.map(a => ({ pts: a.pts, cor: '#b9b3a4' })),
    ...estac.map(a => ({ pts: a.pts, cor: '#77777a' })),
    { pts: inflado(calcadao), cor: '#c2bcad' },
    ...(o.pisos || []),
    { pts: solido, tira: true },
    ...osm.predios.filter(p => p.pts.length > 3 && !['stadium', 'grandstand', 'roof'].includes(p.tipo)).map(p => ({ pts: p.pts, tira: true })),
    ...piscinas.map(a => ({ pts: a.pts, tira: true })),
    ...(o.tiras || []).map(t => ({ pts: t, tira: true }))
  ];
  let h = 0; for (const ch of ficha.id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const ar = Object.assign({ osm, ...(giro || mu || mv ? { lev: { c, s, mu, mv } } : {}), servico: true, quadro, ...(limite ? { limite } : {}), vazado: 0.62, semente: h % 97 + 1, marcas: true, ...(o.miolo ? { miolo: o.miolo, semMiolo: o.semMiolo } : {}), pisos, predios: o.predios || {}, entorno, ...(o.reservas ? { reservas: o.reservas } : {}), ...(o.lotesSo ? { lotesSo: o.lotesSo } : {}), ...(o.furo ? { furo: o.furo } : {}),
    /* (as árvores do satélite em ordem, na calçada e em fileiras, fora do asfalto, em toda cena do mapa — arredores.mjs;
       `arvoresEmOrdem: false` no ajuste desliga) */
    ...(o.arvoresEmOrdem === false ? { arvoresEmOrdem: false } : {}),
    vista: [quadro.cu - quadro.u * 0.25, 170, quadro.cv + quadro.v * 1.1, quadro.cu, 0, quadro.cv] }, o.soFora ? { soFora: true } : {});

  /* OS PORTÕES: de cada entrada marcada, anda-se em direção ao meio do campo pelo chão até ele acabar — é a parede do
     estádio (ou o muro que estiver na frente dela). Assim o portão fica sempre ligado à rua em que o dono marcou. Se a marca
     não cair no chão, vale o chão mais perto dela (até 20 m). */
  const P = preparar(Object.assign({}, ficha, { arredores: ar }));
  const noChao = (u, v) => { if (P.andavel(u, v)) return [u, v]; for (let r = 1; r <= 20; r++) for (let a = 0; a < 360; a += 15) { const x = u + Math.cos(a * RAD) * r, y = v + Math.sin(a * RAD) * r; if (P.andavel(x, y)) return [x, y]; } return null; };
  const portoes = [], porMarca = new Map(), acessos = [];
  /* dois pontos ligados pelo chão (na malha de 1 m da planta)? */
  const comp = new Map();
  /* (com o corpo, não só com o pé: uma fresta de 1 m entre um prédio e a arquibancada liga na malha de 1 m, mas o boneco não
     passa — São Januário; conta como chão só o que tem chão também a 1,5 m pros quatro lados) */
  const corpo = (u, v) => P.andavel(u, v) && P.andavel(u + 1.5, v) && P.andavel(u - 1.5, v) && P.andavel(u, v + 1.5) && P.andavel(u, v - 1.5);
  const ligados = (a, b) => { if (!corpo(b[0], b[1])) return false; const ch = (u, v) => Math.floor(u) + ',' + Math.floor(v), alvo = ch(b[0], b[1]);
    let marca = comp.get(ch(a[0], a[1])); if (marca == null) { marca = comp.size + 1; const fila = [[Math.floor(a[0]), Math.floor(a[1])]]; comp.set(ch(a[0], a[1]), marca);
      while (fila.length) { const [u, v] = fila.pop(); for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = u + du, y = v + dv, c = x + ',' + y;
          if (!comp.has(c) && corpo(x + 0.5, y + 0.5)) { comp.set(c, marca); fila.push([x, y]); } } } }
    return comp.get(alvo) === marca; };
  const marcaDoPortao = [];
  const portao = (p, nome, cor) => { if (porMarca.has(p)) return porMarca.get(p);
    /* (entradas que o dono disse serem a mesma, a menos de `unir` metros uma da outra, viram um portão só) */
    if (o.unir) { const j = marcaDoPortao.findIndex(q => Math.hypot(q.u - p.u, q.v - p.v) < o.unir); if (j >= 0) { porMarca.set(p, j + 1); return j + 1; } }
    const n = portoes.length + 1, ini = noChao(p.u, p.v); marcaDoPortao.push(p);
    let g;
    if (ini) { const L = Math.hypot(ini[0], ini[1]) || 1, du = -ini[0] / L, dv = -ini[1] / L; let k = 0; while (k < L && P.andavel(ini[0] + du * (k + 0.5), ini[1] + dv * (k + 0.5))) k += 0.5;
      /* (se o chão acabou antes do estádio — o terreno em volta dele não é esplanada no mapa —, abre-se um acesso da rua até a
         parede, nessa mesma direção, e o portão fica na parede) */
      let w = k; while (w < L && !dentroPoli(solido, ini[0] + du * w, ini[1] + dv * w)) w += 0.5;
      /* (se o chão junto da parede, nessa direção, já se liga ao lugar da marca — dando a volta num prédio, por exemplo —,
         o portão vai pra parede sem abrir acesso nenhum) */
      /* (`portaoNaParede` no ajuste: o estádio com o chão medido tem a parede no lugar certo, e a sobra entre a rua do mapa e ela é
         calçada: o portão encosta na parede mesmo com menos de 4 m) */
      if (o.portaoNaParede && w > k) { acessos.push({ pts: [[r1(ini[0] + du * Math.max(0, k - 2)), r1(ini[1] + dv * Math.max(0, k - 2))], [r1(ini[0] + du * (w - 1)), r1(ini[1] + dv * (w - 1))]], larg: 9, cor: '#c2bcad' }); k = w; }
      else if (w - k > 4 && ligados(ini, [ini[0] + du * (w - 1.5), ini[1] + dv * (w - 1.5)])) k = w;
      else if (w - k > 4) { acessos.push({ pts: [[r1(ini[0] + du * Math.max(0, k - 2)), r1(ini[1] + dv * Math.max(0, k - 2))], [r1(ini[0] + du * (w - 1)), r1(ini[1] + dv * (w - 1))]], larg: 9, cor: '#c2bcad' }); k = w; }
      g = { u: r1(ini[0] + du * Math.max(0, k - 1.5)), v: r1(ini[1] + dv * Math.max(0, k - 1.5)), dir: [+du.toFixed(2), +dv.toFixed(2)] }; }
    else { const q = maisPerto(solido, p.u, p.v, su, sv); g = { u: r1(q.u + q.nx * 1.5), v: r1(q.v + q.ny * 1.5), dir: [+(-q.nx).toFixed(2), +(-q.ny).toFixed(2)] }; }
    /* (`portaoEm: { NOME: [u, v] }`: o portão no lugar medido — a calçada estreita, a parede enviesada que o casco não vê) */
    const fixo = o.portaoEm && o.portaoEm[nome]; if (fixo) g = Object.assign({}, g, { u: fixo[0], v: fixo[1] });
    portoes.push(Object.assign({ n, nome }, g, { larg: 9 }, cor ? { cor } : {}));
    porMarca.set(p, n); return n; };
  /* (nos estádios de dois clubes os portões servem a papéis diferentes conforme o mandante: levam número, não papel) */
  const neutro = Object.keys(variantes).length > 0;
  /* (`nomes: { casa: [['SETOR AZUL', cor], ...], visitante: ['SETOR AMARELO', cor] }`: o portão com o nome de verdade dele, no lugar de ENTRADA e VISITANTE) */
  const nm = o.nomes || {}, daCasa = i => (nm.casa && nm.casa[i]) || ['ENTRADA ' + (i + 1), null], daFora = nm.visitante || ['VISITANTE', '#7a2f2f'];
  base.enM.forEach((p, i) => portao(p, ...(neutro ? [null] : daCasa(i))));
  base.enV.forEach(p => portao(p, ...(neutro ? [null, null] : daFora)));
  for (const v of Object.values(variantes)) [...v.papeis.enM, ...v.papeis.enV].forEach(p => portao(p, null));
  for (const g of portoes) if (!g.nome) g.nome = 'PORTÃO ' + g.n;
  const ult = (l, i) => l[Math.min(i, l.length - 1)];
  const bondesDe = r => { const b = {};
    for (let i = 0; i < 3; i++) b['mandante' + (i + 1)] = { de: [ult(r.chM, i).u, ult(r.chM, i).v], portao: porMarca.get(ult(r.enM, i)) };
    /* (o 3º bonde visitante só se enche quando o visitante vem com três torcidas: "a chegada visitante 3 vai ser só em caso de
       times com 3 torcidas"; sem marca própria, nasce na última chegada da visitante, 15 m atrás dela) */
    for (let i = 0; i < 3; i++) { const c = ult(r.chV, i), atras = i >= r.chV.length ? 15 : 0, L = Math.hypot(c.u, c.v) || 1;
      b['visitante' + (i + 1)] = { de: [r1(c.u + c.u / L * atras), r1(c.v + c.v / L * atras)], portao: porMarca.get(ult(r.enV, i)) }; }
    return b; };
  const bondes = bondesDe(base);

  /* O SETOR DE CADA ESCALÃO NUMA VARIANTE: o trecho da arquibancada atrás do portão dele, com a largura que o setor tem na
     ficha; dois escalões no mesmo portão ficam lado a lado (é a conta que pôs os setores das fichas, 17/11/2026) */
  const setoresDe = b => { const j = ficha.jogo || {}, A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360, out = {}, usados = [];
    const larg = k => j[k] ? j[k][1] - j[k][0] : 30, ang = k => { const g = portoes.find(q => q.n === b[k].portao); return A(g.u, g.v); };
    const ocupa = (a, w) => usados.some(([c, x]) => Math.abs(((a - c + 540) % 360) - 180) < (w + x) / 2 + 1);
    for (const [k, kj] of [['visitante1', 'visitante'], ['mandante1', 'mandante1'], ['mandante2', 'mandante2'], ['mandante3', 'mandante3']]) {
      const w = larg(kj), g = ang(k); let c = g;
      for (let d = 0; d < 180 && ocupa(c, w); d += 2) { c = g + d; if (!ocupa(c, w)) break; c = g - d; }
      usados.push([c, w]); c = (c % 360 + 360) % 360; let a = c - w / 2, z = c + w / 2; if (z > 360) { a -= 360; z -= 360; } out[kj] = [Math.round(a), Math.round(z)]; }
    return out; };
  const saidaVariantes = Object.fromEntries(Object.entries(variantes).map(([k, v]) => { const b = bondesDe(v.papeis);
    return [k, { bondes: b, jogo: Object.assign(setoresDe(b), v.torcidas ? { torcidas: v.torcidas } : {}) }]; }));

  ar.pisos.push(...acessos);
  /* A SEGURANÇA (dono, 17/11/2026: "desenhe o ideal de acordo com o que eu marquei"), pra cada cena (a de base e as
     variantes), sobre a planta já com os acessos: o funil de cada portão, o cordão da visitante e a polícia */
  const P2 = preparar(Object.assign({}, ficha, { arredores: Object.assign({}, ar, { portoes }) }));
  /* (a escala da cena, a mesma conta da bancada: a cena tem a área de 3072 × 2048 na proporção do quadro) */
  const esc = Math.round(Math.sqrt(3072 * 2048 * quadro.u / quadro.v) / 8) * 8 / (2 * quadro.u);
  const seg = b => seguranca(P2, portoes, b, esc);
  const s0 = seg(bondes);
  for (const v of Object.values(saidaVariantes)) Object.assign(v, seg(v.bondes));
  return Object.assign(ar, { portoes, bondes }, s0, neutro ? { variantes: saidaVariantes } : {});
}

/* =========================================================
   A SEGURANÇA DE UMA CENA, pelos caminhos de verdade dos bondes:
   · O FUNIL: dois gradis de fila saindo de cada portão, 7 m um do outro, até
     14 m — e nunca por cima do asfalto (o funil não fecha a rua).
   · O CORDÃO: um anel de grades de proteção em volta do portão da visitante,
     aberto só por onde a visitante chega. O raio é o maior (de 70 a 30 m)
     em que nenhum bonde da casa precisa passar por dentro do anel; se nenhum
     serve, não há cordão. A grade é a que quebra.
   · A POLÍCIA: um posto de cada lado de cada portão e um atrás de cada
     pedaço do cordão, do lado da casa.
   No fim, cada bonde tem de ter caminho com tudo de pé; se não tiver, sai o
   cordão e, se precisar, o funil.
   ========================================================= */
function seguranca(P, portoes, bondes, esc) {
  /* (tudo na escala da cena: o corpo do boneco ocupa uma célula de 8 px; a grade, a faixa de 5 px pra cada lado mais a célula
     — a mesma conta da assadeira e do jogo. Numa cena de 4 px por metro, isso é 2 m de corpo e 3 m de grade) */
  const rc = Math.max(1.5, 8 / esc), rb = 13 / esc, folga = rb + rc + 8 / esc;
  const corpo = (u, v) => P.andavel(u, v) && P.andavel(u + rc, v) && P.andavel(u - rc, v) && P.andavel(u, v + rc) && P.andavel(u, v - rc);
  const asfalto = (u, v) => { const q = P.cel(u, v); return q >= 0 && P.via[q] === 1; };
  const g = n => portoes.find(q => q.n === n);
  /* o caminho de um bonde (malha de 1 m, com o corpo), evitando as células bloqueadas */
  const caminho = (de, alvo, bloq) => { const ini = [Math.floor(de[0]), Math.floor(de[1])], fim = [alvo.u, alvo.v], key = (u, v) => u + ',' + v, pai = new Map([[key(...ini), null]]), fila = [ini];
    for (let k = 0; k < fila.length; k++) { const [u, v] = fila[k]; if (Math.hypot(u + 0.5 - fim[0], v + 0.5 - fim[1]) < 3.5) { const pts = []; let c = key(u, v); while (c) { pts.push(c.split(',').map(Number)); c = pai.get(c); } return pts; }
      for (const [du, dv] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = u + du, y = v + dv, c = key(x, y); if (pai.has(c)) continue; const perto = Math.hypot(x + 0.5 - fim[0], y + 0.5 - fim[1]) < 3.5;
        if ((perto && P.andavel(x + 0.5, y + 0.5)) || (corpo(x + 0.5, y + 0.5) && !(bloq && bloq.has(c)))) { pai.set(c, key(u, v)); fila.push([x, y]); } } }
    return null; };
  const saida = b => P.naRua(b.de[0], b.de[1]);
  const todos = Object.entries(bondes), casa = todos.filter(([k]) => k.startsWith('m')), fora = todos.filter(([k]) => k.startsWith('v'));
  const rotas = Object.fromEntries(todos.map(([k, b]) => [k, caminho(saida(b), g(b.portao))]));
  /* o funil de cada portão */
  const filas = [];
  for (const q of portoes) { const du = q.dir[0], dv = q.dir[1], tu = -dv, tv = du;
    let L = 0; while (L < 14 && !asfalto(q.u - du * (L + 1), q.v - dv * (L + 1)) && P.andavel(q.u - du * (L + 1), q.v - dv * (L + 1))) L += 1;
    if (L < 4) continue;
    for (const k of [-1, 1]) filas.push({ pts: [[r1(q.u + tu * k * folga), r1(q.v + tv * k * folga)], [r1(q.u + tu * k * folga - du * L), r1(q.v + tv * k * folga - dv * L)]] }); }
  /* o cordão em volta do portão (ou dos portões) da visitante */
  const portoesV = [...new Set(fora.map(([, b]) => b.portao))].map(g), portoesM = [...new Set(casa.map(([, b]) => b.portao))].map(g);
  let grades = [], pmCordao = [];
  for (const R of [70, 55, 42, 32]) {
    const dentro = (u, v) => portoesV.some(q => Math.hypot(u - q.u, v - q.v) < R);
    if (portoesM.some(q => portoesV.some(w => Math.hypot(q.u - w.u, q.v - w.v) < R + 10))) continue;
    if (casa.some(([k]) => (rotas[k] || []).some(([u, v]) => dentro(u + 0.5, v + 0.5)))) continue;
    const passaV = (u, v) => fora.some(([k]) => (rotas[k] || []).some(([x, y]) => Math.hypot(x + 0.5 - u, y + 0.5 - v) < 2.5));
    for (const q of portoesV) { const N = Math.round(2 * Math.PI * R), pts = [];
      for (let i = 0; i < N; i++) { const a = i / N * 2 * Math.PI, u = q.u + Math.cos(a) * R, v = q.v + Math.sin(a) * R, outro = portoesV.some(w => w !== q && Math.hypot(u - w.u, v - w.v) < R);
        pts.push({ u, v, a, livre: !outro && P.andavel(u, v) }); }
      /* os arcos de chão no círculo (começando num ponto sem chão, pra não partir um arco no meio) */
      const z = pts.findIndex(p => !p.livre); if (z < 0) continue;
      const ord = [...pts.slice(z), ...pts.slice(0, z)], arcos = []; let cur = null;
      for (const p of ord) { if (p.livre) { (cur = cur || []).push(p); } else if (cur) { arcos.push(cur); cur = null; } } if (cur) arcos.push(cur);
      for (const arco of arcos) { if (arco.some(p => passaV(p.u, p.v))) continue;
        for (let i = 0; i < arco.length - 1; i += 25) { const a = arco[Math.max(0, i - 1)], b = arco[Math.min(arco.length - 1, i + 26)];
          grades.push({ de: [r1(a.u), r1(a.v)], ate: [r1(b.u), r1(b.v)] }); }
        const m = arco[Math.floor(arco.length / 2)], ux = (m.u - q.u) / R, vy = (m.v - q.v) / R; pmCordao.push([r1(m.u + ux * 5), r1(m.v + vy * 5)]); } }
    break; }
  /* a polícia dos portões */
  const pm = []; for (const q of portoes) { const tx = -q.dir[1], ty = q.dir[0]; for (const k of [-1, 1]) pm.push([r1(q.u - q.dir[0] * 6 + tx * k * 8), r1(q.v - q.dir[1] * 6 + ty * k * 8)]); }
  /* cada bonde ainda chega no portão dele com tudo de pé? */
  const R = Math.ceil(rb), viz = []; for (let du = -R; du <= R; du++) for (let dv = -R; dv <= R; dv++) if (du * du + dv * dv <= rb * rb) viz.push([du, dv]);
  const bloqueio = (gs, fs) => { const set = new Set(), seg = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2); for (let k = 0; k <= n; k++) { const u = a[0] + (b[0] - a[0]) * k / n, v = a[1] + (b[1] - a[1]) * k / n;
        for (const [du, dv] of viz) set.add(Math.floor(u + du) + ',' + Math.floor(v + dv)); } };
    for (const x of gs) seg(x.de, x.ate); for (const f of fs) seg(f.pts[0], f.pts[1]); return set; };
  const chegam = (gs, fs) => { const bl = bloqueio(gs, fs); return todos.every(([, b]) => caminho(saida(b), g(b.portao), bl)); };
  /* (as peças entram uma a uma: cada funil e cada pedaço de cordão só fica se, junto com os que já ficaram, todo bonde
     ainda chega no portão dele) */
  const pares = []; for (let i = 0; i < filas.length; i += 2) pares.push(filas.slice(i, i + 2));
  let fs = []; for (const par of pares) if (chegam([], [...fs, ...par])) fs.push(...par);
  const gs = []; for (const x of grades) if (chegam([...gs, x], fs)) gs.push(x);
  if (!gs.length) pmCordao = [];
  return { grades: gs, filas: fs, pm: [...pm, ...pmCordao] };
}

