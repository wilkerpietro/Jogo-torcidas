/* MINEIRÃO (Cruzeiro e Atlético-MG, Belo Horizonte) — pelo satélite (o
   telhado, a abertura e o entorno) e pelas sete fotos (seis de dentro e uma aérea) que o
   dono mandou (15/11/2026). O campo corre quase norte-sul; no quadro o
   OESTE (o lado dos bancos e da tribuna) fica em cima e o NORTE à direita.
   A FORMA (dono, 15/11/2026, com o mapa de setores: "ele não é tão oval
   assim como você desenhou"; depois: "observe detalhadamente a imagem do
   mapa pra planta da arquibancada vista de cima ser extremamente fiel ao
   mapa"): a planta saiu do MAPA, endireitado na escala do campo (105 x
   68) e medido raio a raio, de 3 em 3 graus. Cada contorno é uma tabela de
   120 raios (`forma: 'raios'`). O que o mapa mostra:
   · A FRENTE DO LANCE DE BAIXO: atrás de cada gol um arco bem aberto (68 m
     do meio do campo no meio do gol, 63 m nas pontas); nas laterais, outro
     arco aberto (50 m no meio, 45 m perto dos cantos); cantos redondos que
     vão a 71 m. Nos quatro cantos, uma PASSAGEM diagonal corta o lance de
     baixo (entre os setores 101 e 145, 111 e 113, 121 e 123, 135 e 137).
   · O LANCE DE BAIXO (101 a 146): raso nas laterais (17 a 21 m) e fundo
     atrás dos gols (37 m), até a divisa com o de cima.
   · AS FAIXAS DE CAMAROTES, entre os dois lances, só nas laterais: no oeste
     a de 8 m, de canto a canto, com os camarotes abertos na frente (C101 a
     C124: cadeira atrás de vidro, em cima do muro laranja, com o corredor
     na frente) e os fechados atrás (C201 a C236, vidro escuro); no leste a
     faixa vermelha (C237 a C274), de 5 a 6 m, que dobra os cantos e afina
     até sumir.
   · A DIVISA COM O LANCE DE CIMA: 105 m atrás dos gols, 76 m nas laterais.
   · O LANCE DE CIMA (301 a 344): um anel de uns 27 m de fundo, quase uma
     elipse (132 x 103 m por fora), um pouco mais quadrado que ela.
   Arena de dois lances, toda coberta:
   · A CADEIRA, nos dois lances: mosaico de cinza claro com cinza mais
     escuro, bem misturado. As bocas do lance de baixo são LARANJA, no meio
     do lance; as do de cima, VERMELHAS, perto da frente.
   · A TRIBUNA (setores 201 a 203 do mapa) fica no meio da faixa de
     camarotes do oeste, entre os C201-C218 e os C219-C236; o lance de
     cima é todo da mesma cadeira. (Eu tinha posto dois lotes de cadeira
     escura no meio do lance de cima do oeste, como tribuna de imprensa,
     por uma leitura de foto; o mapa não tem isso. Dono, 15/11/2026: "Não
     entendi esses dois lotes de cadeiras escuras no meio".)
   · A margem verde larga entre o campo e o muro, mais larga atrás dos gols;
     os bancos de teto de vidro do lado oeste.
   · O TELHADO (satélite): por fora, o anel de concreto com as placas
     solares escuras entre as 88 nervuras claras dos pórticos, que descem
     inclinados pela fachada; por dentro, a membrana branca até a abertura
     oval. Um telão pendurado na beira da abertura em cada ponta.
   · Em volta, a esplanada de concreto, com as tendas brancas das entradas.
   (A linha fina em forma de lente no fundo do lance de baixo atrás dos
   gols, perto da divisa, ficou sem desenho: não sei o que é.)
   OS SETORES (mapa do dono; o norte do desenho aponta pro canto de cima à
   esquerda): o LARANJA é o fundo norte (135 a 145 e 335 a 344, portão F);
   o ROXO, a lateral oeste (101 a 111 e 301 a 312, portões A e B); o
   AMARELO, o fundo sul (112 a 122 e 313 a 322, portão C); o do leste (123
   a 134 e 323 a 334, portões D e E) é o Vermelho.
   AS TORCIDAS: o Amarelo é o das organizadas do Cruzeiro (Máfia Azul); a
   visitante fica no Roxo Superior, do lado do portão A (a ponta norte da
   lateral oeste). A Galoucura ficou no mesmo fundo sul quando o Atlético
   manda (escolha minha, sem fonte). */
const E = (a, b) => ({ a, b, forma: 'elipse' });
const CD = '#e6e8ea', CD2 = '#c2c8ce';                   /* a cadeira: cinza claro e cinza mais escuro, em mosaico */
const CADEIRA = { cor: CD, cor2: CD2, padrao: 'mosaico', mistura: 0.35 };
const LARANJA = '#dd6a3c', VERMELHO = '#c8452f';         /* as bocas de baixo e as de cima */
/* OS CONTORNOS, medidos no mapa: o raio, a partir do meio do campo, de 3 em 3 graus (0 = o gol norte, 90 = a lateral oeste) */
const R = raios => ({ forma: 'raios', raios, a: Math.max(raios[0], raios[60]), b: Math.max(raios[30], raios[90]) });
/* (o contorno lido raio a raio no mapa vinha com um tremido de uns 30 cm, que na beira do gramado aparecia como onda: `LISO` é a média de cada raio com os vizinhos — dono, 28/12/2026) */
/* (só o trecho dos camarotes, sem passar pelos degraus onde eles começam e acabam) */
const LISO_OESTE = c => R(c.raios.map((x, i) => { if (i < 12 || i > 48) return x; let s = 0, p = 0; for (let k = -4; k <= 4; k++) { const j = Math.max(12, Math.min(48, i + k)), w = Math.exp(-k * k / 5); s += w * c.raios[j]; p += w; } return Math.round(s / p * 100) / 100; }));
const LISO = c => R(c.raios.map((_, i) => { let s = 0, p = 0; for (let k = -5; k <= 5; k++) { const w = Math.exp(-k * k / 7); s += w * c.raios[(i + k + 120) % 120]; p += w; } return Math.round(s / p * 100) / 100; }));
/* a frente do lance de baixo (a beira da margem) */
const I = LISO(R([68, 67.9, 68, 68.2, 68.5, 68.8, 69.3, 69.9, 70.4, 70.8, 70.9, 70.4, 69, 66.8, 64.2, 62.2, 60.5, 58.8, 57.1, 55.5, 54.2, 53.5, 52.9, 52, 51.1, 50.5, 50.2, 50.2, 50.3, 50.3, 50.3, 50.2, 50.2, 50.2, 50.3, 50.6, 51, 51.5, 52.2, 53.2, 54.5, 55.8, 57.1, 58.5, 60.2, 62.2, 64.5, 67, 69.1, 70.4, 71, 70.9, 70.4, 69.8, 69.2, 68.8, 68.5, 68.2, 68, 68, 68, 68, 68, 68.2, 68.5, 68.8, 69.2, 69.8, 70.4, 70.9, 70.8, 69.9, 68.2, 66, 63.6, 61.5, 59.6, 58, 56.5, 55, 53.6, 52.5, 51.6, 51, 50.5, 50, 49.5, 49.2, 49, 48.8, 48.7, 48.8, 49, 49.2, 49.5, 50, 50.5, 51, 51.6, 52.5, 53.6, 55, 56.5, 57.8, 59.2, 61, 63, 65.2, 67.3, 69.2, 70.5, 70.8, 70.5, 70, 69.5, 69, 68.5, 68.2, 67.9, 67.9]));
/* a frente das faixas de camarotes (fora delas, a própria divisa) e o meio da faixa do oeste (entre os abertos e os fechados) */
const CA = LISO_OESTE(R([104.9, 105, 104.7, 104.3, 103.8, 102.9, 102, 101, 99.7, 98, 96.6, 85.5, 85.5, 85, 84.5, 82.5, 80.5, 79, 77.5, 76, 74.5, 73, 71.5, 70.5, 69.5, 69, 68.5, 68.2, 68, 67.8, 67.5, 67.8, 68, 68.2, 68.5, 69, 69.5, 70.8, 72, 72.8, 73.5, 75.5, 77.5, 79, 80.5, 82.5, 84.5, 85, 85.5, 85.5, 96.6, 98, 99.7, 101, 102, 102.9, 103.8, 104.3, 104.7, 105, 104.9, 104.8, 104.6, 104.2, 103.5, 102.4, 101.6, 100.5, 99.2, 97.8, 96, 94.5, 92.9, 91.1, 86.4, 84.3, 82.2, 80.5, 78.7, 77.3, 75.9, 74.6, 73.3, 72.5, 71.7, 71.1, 70.4, 70, 69.6, 69.5, 69.4, 69.6, 69.7, 70, 70.3, 70.9, 71.6, 72.4, 73.3, 74.5, 75.8, 77.2, 78.7, 80.6, 82.5, 84.5, 86.5, 91.1, 92.9, 94.5, 96, 97.8, 99.2, 100.5, 101.6, 102.4, 103.5, 104.2, 104.6, 104.8]));
const CM = LISO_OESTE(R([104.9, 105, 104.7, 104.3, 103.8, 102.9, 102, 101, 99.7, 98, 96.6, 90.2, 89.5, 88.2, 87.1, 85.2, 83.4, 82, 80.6, 79.2, 77.9, 76.6, 75.3, 74.4, 73.5, 73, 72.6, 72.3, 72.1, 72, 71.8, 72, 72.2, 72.5, 72.7, 73.1, 73.5, 74.5, 75.5, 76.3, 77, 78.6, 80.2, 81.8, 83.4, 85.2, 87.1, 88.2, 89.5, 90.2, 96.6, 98, 99.7, 101, 102, 102.9, 103.8, 104.3, 104.7, 105, 104.9, 104.8, 104.6, 104.2, 103.5, 102.4, 101.6, 100.5, 99.2, 97.8, 96, 94.5, 92.9, 91.1, 89.6, 87.9, 86.5, 85, 83.6, 82.4, 81.2, 80.2, 79.1, 78.3, 77.5, 76.8, 76.2, 75.8, 75.4, 75.2, 75.1, 75.2, 75.4, 75.8, 76.2, 76.8, 77.5, 78.3, 79.1, 80.2, 81.2, 82.4, 83.6, 85, 86.5, 87.9, 89.6, 91.1, 92.9, 94.5, 96, 97.8, 99.2, 100.5, 101.6, 102.4, 103.5, 104.2, 104.6, 104.8]));
/* a divisa com o lance de cima */
const DV = LISO(R([104.9, 105, 104.7, 104.3, 103.8, 102.9, 102, 101, 99.7, 98, 96.6, 94.9, 93.4, 91.5, 89.7, 88, 86.3, 85, 83.7, 82.3, 81.3, 80.2, 79.2, 78.3, 77.6, 77, 76.7, 76.5, 76.2, 76.2, 76.2, 76.3, 76.5, 76.7, 76.8, 77.2, 77.6, 78.3, 79, 79.8, 80.5, 81.7, 82.9, 84.6, 86.3, 88, 89.7, 91.5, 93.4, 94.9, 96.6, 98, 99.7, 101, 102, 102.9, 103.8, 104.3, 104.7, 105, 104.9, 104.8, 104.6, 104.2, 103.5, 102.4, 101.6, 100.5, 99.2, 97.8, 96, 94.5, 92.9, 91.1, 89.6, 87.9, 86.5, 85, 83.6, 82.4, 81.2, 80.2, 79.1, 78.3, 77.5, 76.8, 76.2, 75.8, 75.4, 75.2, 75.1, 75.2, 75.4, 75.8, 76.2, 76.8, 77.5, 78.3, 79.1, 80.2, 81.2, 82.4, 83.6, 85, 86.5, 87.9, 89.6, 91.1, 92.9, 94.5, 96, 97.8, 99.2, 100.5, 101.6, 102.4, 103.5, 104.2, 104.6, 104.8]));
/* o fim do lance de cima e o corredor do alto, debaixo do anel de concreto */
const F = LISO(R([132.3, 132.3, 132.2, 131.8, 131.4, 130.6, 129.8, 128.8, 127.7, 126.3, 124.7, 123.1, 121.4, 119.7, 118, 116.4, 114.8, 113.2, 111.6, 110.2, 108.9, 107.7, 106.6, 105.7, 104.9, 104.2, 103.6, 103.2, 103, 102.9, 102.8, 102.8, 103, 103.4, 103.8, 104.3, 105, 105.8, 106.6, 107.6, 108.6, 109.8, 111.2, 112.7, 114.4, 116, 117.6, 119.3, 121, 122.6, 124.2, 125.6, 126.9, 128.1, 129, 129.9, 130.6, 131, 131.4, 131.6, 131.8, 131.8, 131.6, 131.2, 130.8, 130.2, 129.4, 128.4, 127.2, 125.7, 124, 122.4, 120.9, 119.2, 117.5, 115.9, 114.4, 112.8, 111.2, 109.8, 108.6, 107.5, 106.5, 105.7, 105, 104.4, 103.8, 103.4, 103.1, 103, 103, 103, 103.2, 103.4, 103.8, 104.4, 105, 105.9, 106.8, 107.8, 109, 110.2, 111.5, 113, 114.5, 116.1, 117.8, 119.6, 121.3, 122.9, 124.4, 125.9, 127.2, 128.4, 129.4, 130.2, 130.9, 131.5, 131.9, 132.2]));
const TOPO = R(F.raios.map(r => r + 4));
/* OS BLOCOS DE CADEIRAS (as regras do dono, 14/11/2026: cadeira uma a uma; a escada é a faixa de concreto liso entre dois blocos):
   cada lance é cortado em PARES de blocos de largura igual, medida no meio do lance (um trecho só dando a volta inteira esticava
   as cadeiras atrás dos gols, onde o raio é maior). Cada par tem uma escada na divisa e outra no meio, e a boca fica EM CIMA da
   escada do meio, a meia altura do lance: uma boca a cada duas escadas (dono, 15/11/2026, com a foto do lance de cima: "você
   gerou muitas escadas entre os blocos [...] observe o padrão correto de como o vomitório fica no meio da altura das cadeiras e
   da escada"). `PAR` devolve o trecho com o `corredor` na metade do par, pra escada do meio cair no meio. */
const RAD = Math.PI / 180;
const rEm = (c, a) => { const n = c.raios.length, p = (((a % 360) + 360) % 360) / 360 * n, i = Math.floor(p), f = p - i; return c.raios[i % n] * (1 - f) + c.raios[(i + 1) % n] * f; };
const BLOCOS = (de, ate, c0, c1, alvo) => { const out = []; let a = de;
  while (a < ate - 0.01) { const passo = alvo / ((rEm(c0, a) + rEm(c1, a)) / 2 * RAD); let b = a + passo; if (ate - b < passo * 0.5) b = ate; out.push([a, b]); a = b; }
  return out; };
const PAR = ([de, ate], c0, c1, mais) => { const m = (de + ate) / 2, larg = (ate - de) * RAD * (rEm(c0, m) + rEm(c1, m)) / 2;
  return { de, ate, corredor: larg * 0.52, escadaNaBorda: true, ...mais }; };
/* onde ficam as faixas de camarotes e as quatro passagens dos cantos */
const OESTE = [36, 144], LESTE = [222, 318], CANTOS = [38, 142, 214, 326], PASSO = 2.2;
/* o telhado: a abertura, a divisa da membrana com o anel de concreto, a beira de fora dos pórticos */
const ABERTURA = E(85, 54), DIVISA = E(111, 79), BEIRA = E(141, 109);
/* A ESPLANADA FICA 15 M ACIMA DO GRAMADO (dono, 23/12/2026, com a foto da fachada vista da esplanada e a aérea das placas
   solares): o estádio foi cavado no terreno. De fora a parede tem uns 16 m até o anel do telhado (na foto da esplanada,
   medida pelo vão de 8,7 m entre dois pórticos), e por dentro o alto do lance de cima fica a 29 m do gramado. A sombra da
   fachada no satélite (uns 21 m no chão) e a da beira da lona no gramado (uns 33 m, de 28,5 m de altura) dão o mesmo: o alto
   da fachada a uns 18 m da esplanada. Entra-se pela esplanada no meio, entre os dois lances */
const NIVEL = 15;
/* as tendas brancas das entradas, em volta da esplanada */
const TENDA = (u, v, giro) => ({ u, v, w: 20, d: 7, h: 4, y: NIVEL, cor: '#eeeeea', giro });
/* O TELÃO (a foto de dentro com o telão, 23/12/2026): a tela preta de uns 14 × 8,5 m pendurada na beira da abertura atrás de
   cada gol, dentro da caixa de treliça cinza, com a passarela embaixo */
const TELAO = sg => [{ u: sg * 81.2, v: 0, w: 0.8, d: 14, h: 8.5, y: 19.4, cor: '#141518' },
  /* (as costas dos módulos, a armação de aço clara por trás, a passarela embaixo e os dois tirantes até a beira) */
  { u: sg * 82.6, v: 0, w: 0.4, d: 15.2, h: 9.4, y: 19, cor: '#33363a' },
  ...[-7.6, -3.8, 0, 3.8, 7.6].map(dv => ({ u: sg * 83.1, v: dv, w: 0.5, d: 0.4, h: 10.2, y: 18.6, cor: '#8a8f94' })),
  ...[18.6, 23.5, 28.4].map(y => ({ u: sg * 83.1, v: 0, w: 0.5, d: 15.6, h: 0.4, y, cor: '#8a8f94' })),
  { u: sg * 82, v: 0, w: 2.8, d: 15.6, h: 0.4, y: 18.6, cor: '#6a6f74' }]
/* O ENTORNO DO MAPA (OpenStreetMap, © colaboradores do OpenStreetMap, ODbL), no quadro da ficha: as avenidas em volta da
   esplanada, os canteiros verdes e a mata da UFMG do lado leste; as árvores, mancha por mancha, do satélite */
const RUAS = [[14,[[33.2,-180],[96.3,-145.7]]],[14,[[138.2,-143.8],[225,-99.4]]],[14,[[-88.1,180],[-203.1,117.3],[-260,88.7]]],[5,[[-259,-160.8],[-245.7,-180]]],[5,[[-223.7,-180],[-245.1,-153.7],[-247.1,-149.5],[-260,-120.5]]],[5,[[194.9,149.6],[107.1,180]]],[5,[[-184.3,-113.6],[-161,-138.8],[-159.2,-140.3],[-53.2,-180]]],[5,[[-240.5,-94.1],[-199.7,-160.7],[-195.8,-165.3],[-172.9,-180]]],[5,[[-26.8,-180],[-184.3,-113.6],[-201.1,-105.9],[-260,-83.2]]],[5,[[-260,-159.6],[-259,-160.8]]],[5,[[228.2,155.9],[222.6,152.4],[218.5,149.8],[204.1,141.1],[201.3,140.3],[199.1,141],[194.9,149.6],[185.1,169],[183.4,171.2],[181.4,172.4],[159.9,180]]],[5,[[80.5,180],[79.3,174.8],[80.6,171.5],[189.3,129.6],[193.3,128.9],[198,130.5],[221.9,143.6],[226,145.7],[231.8,149.1]]],[5,[[250.4,113.8],[244,110.4],[227.8,101.9]]],[5,[[27.5,-180],[22.8,-170.9],[21.1,-167.7],[19.4,-164.4]]],[5,[[-118.7,120],[-121.9,126.4],[-125.2,132.8],[-128.7,139.8]]],[5,[[244.1,125.8],[237.7,122.3],[234,120.3],[217.2,111.2]]],[5,[[199.4,117.1],[227.5,133],[231.2,135.1],[237.3,138.6]]],[14,[[-52.2,180],[-59.9,175.9],[-65.5,172.8],[-128.7,139.8],[-179.4,111.9],[-260,67.7]]],[14,[[215.5,180],[227.8,156.7],[228.2,155.9],[231.8,149.1],[237.3,138.6],[244.1,125.8],[250.4,113.8],[260,95.9]]],[14,[[260,132.2],[259.4,133.4],[252.8,145.6],[242.3,165.1],[240,169.5]]],[14,[[225,-99.4],[260,-81.7]]],[14,[[240.7,-73.1],[260,-63]]],[14,[[207.4,-90.3],[240.7,-73.1]]],[14,[[96.3,-145.7],[207.4,-90.3]]],[14,[[72,-180],[138.2,-143.8]]],[5,[[-259,-160.8],[-260,-158.4]]],[14,[[240,169.5],[234.3,180]]],[5,[[-260,-86.9],[-240.5,-94.1],[-216.6,-103.5],[-214.4,-106],[-187.9,-149.1],[-183.7,-153.6],[-144.2,-180]]],[5,[[-259,-160.8],[-245.1,-153.7]]]];
export const VERDES = [[[-202.4,-112.4],[-176.4,-145.7],[-174.2,-147.6],[-111.4,-191],[-107.8,-192.5],[-62.9,-210.2],[-60,-210],[-27.5,-194.1],[-26.6,-193],[-26.3,-191.5],[-27,-190],[-28.4,-189.2],[-29.5,-189.1],[-41.7,-195.1],[-44.4,-195.6],[-101.2,-176.3],[-104.6,-174.8],[-170.4,-141.3],[-172,-139.6],[-197.4,-109.1],[-198.9,-108.7],[-200.4,-109.1],[-201.5,-109.8],[-202.2,-110.9],[-202.4,-112.4]],[[-89.8,-227.7],[-96.4,-230.0],[-135.6,-230.0],[-185.5,-202.8],[-188.2,-201],[-230.2,-158.6],[-232.9,-155.3],[-256.2,-106],[-258.1,-103.7],[-275.4,-90.3],[-276.1,-88.5],[-275.6,-86.4],[-274.1,-85.2],[-272.3,-84.9],[-249.6,-98],[-247.6,-100.3],[-221.7,-148.4],[-219.3,-151.9],[-182.1,-189.2],[-179.1,-190.9],[-113.6,-225.7],[-111.2,-225.9],[-89.9,-226.1],[-89.4,-226.2],[-89,-226.7],[-89.1,-227.3],[-89.8,-227.7]],[[-300.0,-108.0],[-289.6,-134.9],[-287.1,-139.7],[-244.1,-198.7],[-241.2,-201.4],[-185.6,-230.0],[-198.6,-230.0],[-250.8,-208],[-253.9,-205.9],[-289.4,-176.4],[-300.0,-162.8]],[[-276.1,-69.1],[-300.0,-59.2],[-300.0,-49.1],[-272.4,-56.5],[-271.3,-58.7],[-274.4,-68.1],[-276.1,-69.1]],[[36.3,191.4],[32,178.8],[32.1,177.5],[60.7,168],[61.5,168.3],[76.4,213.5],[38,190.4],[36.3,191.4]]];
const MATA = [[-9.8,-230.0],[104.8,-181.6],[231.7,-111.9],[257.3,-130.3],[254,-157.5],[250.6,-168.8],[268.1,-175.3],[286.9,-171.9],[292.1,-154],[300.0,-150.8],[300.0,-230.0]];
export const ARVORES = [[-168.8,208.2,4.8,3,1],[-162.1,207.7,4.3,3.2,1],[-135.1,207.7,8.7,3,1],[-84.8,195.9,19.2,19.4,11],[-13.6,208.0,8.7,3,1],[128.3,205.7,19.7,8.9,5],[159.2,191.3,6.4,3,1],[150.4,201.0,19.7,13.5,11],[177.0,186.1,19.7,13.5,9],[170.4,197.9,18.7,13.3,7],[240.7,197.6,13.7,18.5,8],[-177.6,205.0,6.9,5.9,1],[-100.6,202.9,7.1,8.0,2],[213.7,200.8,10.3,9.4,4],[-256.8,196.2,6.6,7.3,1],[-41.1,195.2,3.9,4.8,1],[221.3,188.3,8.2,9.6,3],[-127.7,190.2,5.3,3.7,1],[-19.7,184.9,9.4,3.9,1],[-69.3,183.0,3.7,4.3,1],[-100.4,180.3,9.4,7.8,2],[-33.8,180.7,8.2,6.2,1],[255.7,171.0,7.5,22.2,5],[57.8,179.0,3.9,3,1],[-166.9,166.8,18.5,20.3,9],[227.7,173.8,7.3,8.0,2],[76.1,166.5,17.6,8.5,2],[190.8,167.5,5.9,5.3,1],[208.3,120.3,17.4,13.0,6],[207.9,137.0,17.6,16.7,10],[206.6,157.1,15.8,16.9,10],[224.7,115.7,17.6,16.9,11],[218.7,139.2,5.0,16.7,4],[-137.8,160.3,3.4,6.4,1],[96.2,158.4,8.5,5.3,1],[-160.1,154.9,5.0,4.3,1],[-225.4,124.2,22.6,13.3,11],[-221.4,136.9,19.0,13.3,7],[-245.7,126.9,8.2,8.0,3],[-249.9,109.5,16.2,13.3,6],[244.3,97.6,14.4,14.9,7],[-149.8,92.9,11.4,10.3,3],[257.3,-46.1,4.1,6.4,1],[226.8,-65.0,5.0,5.5,1],[257.4,-67.5,4.3,7.1,1],[197.9,-81.7,16.7,13.0,7],[-196.2,-111.2,11.7,10.3,4],[-249.2,-112.4,8.5,11.4,3],[115.2,-196.5,20.8,20.3,12],[123.1,-178.3,9.4,10.3,4],[138.9,-199.2,20.8,20.3,11],[142.7,-171.3,20.8,20.1,16],[142.0,-156.6,11.0,4.3,1],[166.6,-195.6,20.8,20.3,15],[166.6,-171.1,20.8,20.1,17],[174.0,-147.1,20.3,18.5,8],[195.9,-197.4,20.8,20.3,16],[195.2,-170.7,20.8,20.1,13],[195.5,-147.5,20.8,20.3,9],[189.2,-130.9,5.5,3.9,1],[219.9,-198.0,20.8,20.3,18],[220.4,-170.5,20.8,20.1,16],[219.4,-146.4,20.8,20.3,15],[224.4,-125.8,16.2,13.5,9],[246.2,-197.1,20.8,20.3,17],[246.0,-168.7,20.8,20.1,10],[241.8,-149.8,19.9,20.3,5],[241.8,-119.4,16.0,20.3,11],[136.6,-112.7,5.7,5.9,1],[-237.1,-120.3,6.9,3.7,1],[202.3,-130.7,14.9,14.9,6],[-182.2,-128.4,8.0,6.6,2],[-203.3,-130.8,6.9,6.6,2],[-242.9,-136.6,9.8,7.3,2],[130.3,-136.4,7.5,5.9,2],[85.9,-144.0,19.7,16.5,8],[240.1,-137.8,7.1,5.7,2],[-254.3,-147.8,8.2,11.0,3],[250.3,-148.4,5.5,3.4,1],[156.7,-150.5,7.3,4.8,1],[93.5,-157.0,5.9,5.0,1],[46.1,-161.6,6.9,7.1,1],[-198.7,-180.3,13.7,18.7,7],[104.4,-173.4,7.8,6.2,2],[107.5,-183.7,5.0,10.3,2],[-223.3,-190.5,3.9,4.3,1],[55.2,-195.4,6.6,7.5,2],[-92.1,-198.8,6.9,9.4,2],[-171.9,-202.9,11.2,11.7,4],[62.0,-207.2,14.4,4.3,2],[81.7,-206.1,14.4,7.5,3],[-108.6,-207.6,7.3,4.1,1]];

/* PRA CENA DOS ARREDORES (arredores_marcas.mjs): o MINEIRINHO (o Ginásio Jornalista Felipe Drummond, do outro lado da Avenida
   Antônio Abrahão Caram — a foto aérea das placas solares, 23/12/2026): o mapa só traz o contorno dele, de uns 145 m; aqui ele
   sai redondo, com a parede de concreto e o teto quase chato. E a MATA da UFMG, do lado sudeste (o contorno do mapa, cortado no
   quadro dos arredores), com uma touceira de árvores a cada 24 m fora das ruas */
export const MINEIRINHO = { tipo: 'cupula', u: 408.5, v: 233.5, r: 72, h: 16, calota: 6, cor: '#d6d2c8', cor2: '#cbc7bd' };
export const MATA_AR = [[[-207.1,-340.0],[-200.2,-333.4],[-167.5,-314.1],[-114.2,-279.5],[-79.4,-259.7],[-61.2,-251.7],[104.8,-181.6],[231.7,-111.9],[257.3,-130.3],[254,-157.5],[250.6,-168.8],[268.1,-175.3],[286.9,-171.9],[292.1,-154],[307.7,-147.7],[319,-155.1],[324.7,-166.1],[337.8,-158.5],[340.0,-153.7],[340.0,-293.9],[301.7,-340.0],[-304.6,-340.0],[-307.1,-336.6],[-320.9,-317.6],[-329.7,-302.5],[-328.3,-299.1],[-326.3,-297.2],[-322.2,-297.7],[-318.1,-300.2],[-312.1,-305.4],[-296.7,-331.7],[-281.2,-340.0]],[[-340.0,-177.6],[-332.8,-199],[-324.3,-228.2],[-329.4,-234.8],[-339.3,-247.1],[-340.0,-247.1]]];
export const ARVORES_MATA = [[-132.0,-312],[-108.0,-312],[-84.0,-312],[-96,-288],[-60.0,-312],[-72,-288],[-36.0,-312],[-48,-288],[-36.0,-264],[-12.0,-312],[-24,-288],[-12.0,-264],[12.0,-312],[0,-288],[12.0,-264],[0,-240],[36.0,-312],[24,-288],[36.0,-264],[24,-240],[60.0,-312],[48,-288],[60.0,-264],[48,-240],[60.0,-216],[84.0,-312],[72,-288],[84.0,-264],[72,-240],[84.0,-216],[108.0,-312],[96,-288],[108.0,-264],[96,-240],[108.0,-216],[96,-192],[132.0,-312],[120,-288],[132.0,-264],[120,-240],[132.0,-216],[120,-192],[132.0,-168],[156.0,-312],[144,-288],[156.0,-264],[144,-240],[156.0,-216],[144,-192],[156.0,-168],[180.0,-312],[168,-288],[180.0,-264],[168,-240],[180.0,-216],[168,-192],[180.0,-168],[204.0,-312],[192,-288],[204.0,-264],[192,-240],[204.0,-216],[192,-192],[204.0,-168],[192,-144],[228.0,-312],[216,-288],[228.0,-264],[216,-240],[228.0,-216],[216,-192],[228.0,-168],[216,-144],[228.0,-120],[252.0,-312],[240,-288],[252.0,-264],[240,-240],[252.0,-216],[240,-192],[240,-144],[276.0,-312],[264,-288],[276.0,-264],[264,-240],[276.0,-216],[264,-192],[300.0,-312],[288,-288],[300.0,-264],[288,-240],[300.0,-216],[288,-192],[300.0,-168],[324.0,-312],[312,-288],[324.0,-264],[312,-240],[324.0,-216],[312,-192],[324.0,-168]];


export default {
  id: 'estadio-mineirao', alambrado: false, muro: false, nome: 'Mineirão', clubes: ['cruzeiro'], norte: 8.6, vazado: 0.2, folga: 30,
  chao: { cor: '#bdb6a6', nivel: NIVEL, buraco: TOPO, corFundo: '#77746c' },
  campo: { corMargem: '#4f9353' },
  corMureta: '#d9d6cc',
  aneis: [
    /* O LANCE DE BAIXO, com as bocas laranja no meio do lance; nos quatro cantos, a passagem diagonal */
    { dentro: I, fora: CA, h: [2.6, 10], fileiras: 22,
      trechos: [[CANTOS[3] + PASSO - 360, CANTOS[0] - PASSO], [CANTOS[0] + PASSO, CANTOS[1] - PASSO], [CANTOS[1] + PASSO, CANTOS[2] - PASSO], [CANTOS[2] + PASSO, CANTOS[3] - PASSO]]
        .flatMap(([de, ate], k) => [...BLOCOS(de, ate, I, k % 2 ? CA : DV, 24).map(x => PAR(x, I, k % 2 ? CA : DV, { ...CADEIRA, ...(k % 2 ? {} : { fora: DV }),
          /* (o lance atrás de cada gol vai inteiro até a divisa: o fundo dele recuava 11 m de uma vez onde os camarotes começam, e as fileiras se espremiam no canto noroeste — dono, 28/12/2026) */
          vomitorios: { f: 0.3, cada: 1, larg: 3.4, fundo: 6.5, cor: LARANJA, corParapeito: LARANJA } })),
          { de: ate, ate: CANTOS[k] + PASSO, tipo: 'passagem', alt: 0.3, cor: '#a9a59a' }].filter(t => t.ate > t.de)) },
    /* A FRENTE DAS FAIXAS DE CAMAROTES: no oeste, os camarotes abertos (cadeira atrás de vidro, em cima do muro laranja, com o
       corredor na frente); no leste, a faixa vermelha de vidro escuro. Fora das laterais, nada (a faixa tem largura zero) */
    { dentro: CA, fora: CM, h: [10.6, 11.8], fileiras: 3, corredorFrente: 1.6, vomitorios: false,
      trechos: [
        ...BLOCOS(OESTE[0], OESTE[1], CA, CM, 6).map(([de, ate]) => ({ de, ate, ...CADEIRA, corredor: 0, corEscada: '#cfdedd', escadaNaBorda: true, corMureta: LARANJA })),
        { de: OESTE[1], ate: LESTE[0], tipo: 'vazio' },
        { de: LESTE[0], ate: LESTE[1], fora: DV, h: [10.6, 12.8], corredorFrente: 0, semCadeiras: true, passoFileira: 2, cor: '#3a2a2e', cor2: '#462f33',
          padrao: 'mosaico', mistura: 0.3, corredor: 0, corMureta: '#3a3f45' },
        { de: LESTE[1], ate: OESTE[0] + 360, tipo: 'vazio' }] },
    /* os camarotes fechados do oeste, de vidro escuro, atrás dos abertos */
    { dentro: CM, fora: DV, h: [12, 13], fileiras: 2, corredorFrente: 0, vomitorios: false, semCadeiras: true, passoFileira: 2, corMureta: '#3a3f45',
      trechos: [
        { de: OESTE[0], ate: OESTE[1], cor: '#2b2f34', cor2: '#34393f', padrao: 'mosaico', mistura: 0.3, corredor: 0 },
        { de: OESTE[1], ate: OESTE[0] + 360, tipo: 'vazio' }] },
    /* O LANCE DE CIMA, em blocos de uns 15 m com a escada de concreto entre eles; as bocas vermelhas em escadas alternadas
       (dono, 15/11/2026: "Veja a regra dos vomitórios que apliquei nos demais estádios, vc colocou muitos na superior"), em
       cima da escada, a meia altura (a foto do dono). Sem tribuna aqui: ela fica na faixa de camarotes (201 a 203 no mapa) */
    { dentro: DV, fora: F, h: [13.5, 29], fileiras: 26, corredorFrente: 1.5, corMureta: '#d9d6cc',
      trechos: [
        ...BLOCOS(90, 450, DV, F, 30).map(x => PAR(x, DV, F, { ...CADEIRA,
          vomitorios: { f: 0.42, cada: 1, larg: 3.6, fundo: 3.2, cor: VERMELHO, corParapeito: VERMELHO } }))] },
    /* o corredor do alto, debaixo do anel de concreto */
    { dentro: F, fora: TOPO, trechos: [{ de: 0, ate: 360, tipo: 'passagem', alt: 29, cor: '#cfc9bb' }] }
  ],
  coberturasAnel: [
    /* o anel de concreto com as placas solares entre as nervuras dos 88 pórticos: inteiro por fora das cadeiras, transparente
       por cima delas (a regra do Beira-Rio, dono, 14/11/2026) */
    /* (as nervuras são as vigas de concreto que saem de cada pórtico por cima do anel, um terço do vão entre dois deles: a
       aérea das placas solares, 23/12/2026) */
    { fora: BEIRA, dentro: TOPO, h: 33, cai: 0.2, n: 88, cor: '#4a6aa3', cor2: '#44629a', corNervura: '#c9c4ba', larguraNervura: 0.75, opaca: true,
      bordaFora: { larg: 1.2, cor: '#d6d1c4' } },
    { fora: TOPO, dentro: DIVISA, h: 32.8, cai: 0.8, n: 88, cor: '#4a6aa3', cor2: '#44629a', corNervura: '#c9c4ba', larguraNervura: 0.75,
      corBaixo: '#8f8d86', luzBaixo: 0.12, trelicasBaixo: { alt: 3.4, cor: '#5d6266', cada: 1, voltas: [0.5], zigue: true, corda: 0.35 } },
    /* a membrana branca, do anel até a abertura */
    /* (por baixo dela, a treliça espacial cinza das duas fotos de dentro: uma treliça em cada pórtico, do anel até a abertura,
       duas voltas no meio e a treliça grossa da beira da abertura) */
    /* (a lona é translúcida: de dentro ela é clara, e a treliça escura aparece contra ela) */
    { fora: DIVISA, dentro: ABERTURA, h: 32, cai: 3.5, n: 88, cor: '#f3f1ea', cor2: '#eeece4', nervuras: false, corBaixo: '#d9dad8', luzBaixo: 0.55,
      bordaDentro: { larg: 1.6, cor: '#b9bcbe' },
      trelicasBaixo: { alt: 3, cor: '#5d6266', cada: 1, voltas: [0.33, 0.66], zigue: true, corda: 0.35 }, trelicaBorda: { f: 0, alt: 3.6, cor: '#7a7e82' } }
  ],
  /* A FACHADA (a foto da esplanada e a aérea, 23/12/2026): os 88 pórticos de concreto são lâminas encostadas na parede, com a
     face de fora inclinada pra fora e, em cima, o dente que passa do anel do telhado; a parede, da esplanada pra cima, tem o
     térreo claro, duas galerias escuras com a faixa clara da laje entre elas e o paredão liso até o anel */
  fachada: { cor: '#c9c3b4',
    /* (o pórtico sai 1,8 m da parede no pé e 6 m na ponta do dente, que fica uns 3,5 m acima do alto da parede; a beira de
       cima do dente desce da ponta até a parede. As faixas, medidas na foto da esplanada: térreo de 4,4 m, galeria escura de
       1,8 m, laje clara de 1,7 m, galeria de 1,8 m e o paredão de 7,9 m até o anel) */
    pilares: { n: 88, esp: 1.8, cor: '#dedbd3', contorno: TOPO, perfil: [[-0.6, NIVEL - 1], [1.8, NIVEL - 1], [1.8, NIVEL], [6, 36.3], [4.8, 36.6], [-0.6, 33.4]] },
    galerias: { fora: TOPO, passo: 1.5, faixas: [[NIVEL, NIVEL + 4.4, '#c9c6be', -0.06], [NIVEL + 4.4, NIVEL + 6.2, '#26231f', -0.06], [NIVEL + 6.2, NIVEL + 7.9, '#cdcac2', -0.06],
      [NIVEL + 7.9, NIVEL + 9.7, '#26231f', -0.06], [NIVEL + 9.7, 32.6, '#d1cec6', -0.06]] } },
  blocos: [
    /* os dois telões pendurados na beira da abertura */
    ...TELAO(1), ...TELAO(-1),
    /* os bancos de teto de vidro, do lado oeste */
    { u: -12, v: 42.5, w: 17, d: 2.6, h: 2.2, cor: '#cfdedd' }, { u: 18, v: 42.5, w: 23, d: 2.6, h: 2.2, cor: '#cfdedd' },
    TENDA(-54, 124, 8), TENDA(62, 120, -8), TENDA(158, 36, 78), TENDA(36, -126, 4), TENDA(-44, -124, -4), TENDA(-156, -38, 80)
  ],
  /* a câmera da foto aérea das placas solares (23/12/2026): do sul, alto, olhando pro norte */
  vista: [-420, 104, 20, 0, 22, 0, 24],
  entorno: [
    /* em cima à esquerda (sudoeste): as quadras vermelhas da esplanada */
    { tipo: 'quadra', u: -168, v: 82, w: 22, d: 14, cor: '#c96a5a' }, { tipo: 'quadra', u: -138, v: 92, w: 20, d: 12, cor: '#c96a5a' },
    { tipo: 'quadra', u: -152, v: 108, w: 14, d: 12, cor: '#5f8f6a' },
    /* embaixo à esquerda, o estacionamento */
    { tipo: 'estacionamento', u: -130, v: -150, w: 110, d: 34, cheio: 0.15 },
    /* a mata e os canteiros verdes do mapa, as avenidas e as árvores do satélite (tudo no chão da esplanada, 15 m acima do
       gramado) */
    { tipo: 'piso', pts: MATA, padrao: 'liso', cor: '#5f7f4f' }, ...VERDES.map(pts => ({ tipo: 'piso', pts, padrao: 'liso', cor: '#7f9a5f' })),
    { tipo: 'ruas', lista: RUAS },
    ...ARVORES.map(([u, v, w, d, n]) => ({ tipo: 'arvores', u, v, w, d, n }))
  ],
  /* a Máfia Azul (e a Galoucura, quando o Atlético manda) no lance de baixo do fundo sul, o Amarelo; a visitante no lance de
     cima da ponta norte da lateral oeste, o Roxo Superior do portão A; os outros bondes da casa no lance de baixo do leste */
  jogo: { mandante1: [32, 62], mandante2: [75, 105], mandante3: [323, 343], visitante: [206, 226], tunelMandante: 180, tunelVisitante: 54, folgaPM: 5,
          fracao: { mandante1: 0.28, mandante2: 0.15, mandante3: 0.15, visitante1: 0.73, visitante2: 0.74, visitante3: 0.58 },
          torcidas: { mafia_azul: 'mandante1', galoucura: 'mandante1' } }
};
