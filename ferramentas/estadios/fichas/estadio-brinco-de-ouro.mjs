/* BRINCO DE OURO DA PRINCESA (Guarani, Campinas) — refeito pelas fotos do dono
   (24/12/2026: quatro de dentro e quatro de fora) e pelo satélite medido raio a
   raio, de 3 em 3 graus, a partir do meio do campo de verdade. O campo é
   norte-sul; no quadro o OESTE (a social coberta) fica em cima e o NORTE à
   direita. Os setores das torcidas foram ditos pelo dono (15/11/2026: "Fúria
   fica no gol sul e a visitante na gol norte").
   O MEIO DO CAMPO: pelas linhas do gramado no satélite (as duas linhas de fundo
   e as duas laterais, 105,3 × 67,5 m), ele fica 2,2 m ao sul e 1,25 m a oeste
   do ponto que veio na lista (-22,909630, -47,043417); o mapa dos arredores foi
   baixado de novo com ele. O polígono do gramado no OpenStreetMap estava
   centrado no ponto antigo.
   O QUE O SATÉLITE MOSTRA, de dentro pra fora:
   · o gramado vai até um MURO BAIXO verde (a foto de dentro, do canto sudoeste,
     mostra o muro curvo com o corredor afundado atrás); entre ele e a frente da
     arquibancada corre o FOSSO, uma faixa de 2 a 3 m que dá a volta pelas
     curvas e pela social;
   · a frente das arquibancadas não é um oval de pontas redondas: na social ela
     fica a 63,5 m do meio (antes 60) e se curva até as pontas; no gol sul a
     92,6 m e no gol norte a 94 m, mais quadrada que um semicírculo;
   · a beira de fora: 110 m no gol sul, 114 m no gol norte (a curva norte é mais
     funda), 83,8 m na social, que é a beira de trás do telhado;
   · o TELHADO DA SOCIAL vai de 69,5 m (frente) a 83,8 m (fundo) no meio, em
     leque de 46° a 125°, com 19 vãos de painéis marrons e as nervuras escuras
     (a foto de drone de oeste);
   · o TOBOGÃ é mais comprido do que estava: o fundo é uma elipse de 145 × 95,5 m
     com o centro 10 m ao norte do meio do campo (bate ponto a ponto de u = -50 a
     u = 80); as duas pontas são retas tortas — a sul de (-64,4; -51,4) a
     (-69,4; -80,6), a norte de (74; -51,6) a (87,5; -81,25) —, e a ponta norte
     chega bem mais longe que antes (antes acabava 9 m antes, em u = 80). A
     frente do lance de cima (a viga branca) fica a 63 m, com a caixa das cabines
     encostada nela, de u = -11,4 a 17,5. Embaixo dele, o anel de baixo, de 7 m,
     com a faixa escura das janelas no fundo (a foto de dentro, de oeste).
   AS CORES (as fotos): todos os degraus do mesmo verde; as escadas brancas,
   menos as da curva sul, amarelas; a fachada da social e das curvas em faixas —
   o térreo aberto de pilares brancos, a viga branca, a faixa de ripas verdes e a
   faixa branca de cima com o nome do clube. As placas de patrocínio (a caixa das
   cabines, a faixa do alto do tobogã, os vomitórios) ficaram sem marca.
   ESTIMADO: as alturas (as curvas e a social com uns 11 a 12 m no alto da
   fachada, o tobogã com 25 m no fundo), a fundura do anel de baixo do tobogã
   (o satélite só mostra a sombra) e a posição das torres de luz. */
const RAD = Math.PI / 180;
const A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
const mod = a => ((a % 360) + 360) % 360;
/* ---- os contornos, em 720 raios (de meio em meio grau) ---- */
const NR = 720;
const raios = (f, a, b) => ({ forma: 'raios', a, b, raios: Array.from({ length: NR }, (_, i) => +f(i * 360 / NR).toFixed(2)) });
/* uma tabela medida [[ângulo, raio], ...], fechada em volta, interpolada em linha reta */
const tabela = pares => { const ps = pares.map(([a, r]) => [mod(a), r]).sort((x, y) => x[0] - y[0]);
  return ang => { const a = mod(ang); let i = ps.findIndex(p => p[0] > a); if (i < 0) i = 0;
    const p1 = ps[i], p0 = ps[(i - 1 + ps.length) % ps.length], d = mod(p1[0] - p0[0]) || 1, f = mod(a - p0[0]) / d;
    return p0[1] + (p1[1] - p0[1]) * f; }; };
/* o raio da elipse de centro (cu, 0) na direção `ang` */
const rElipse = (ang, a, b, cu) => { const dx = Math.cos(ang * RAD), dy = Math.sin(ang * RAD), qa = dx * dx / (a * a) + dy * dy / (b * b), qb = -2 * dx * cu / (a * a), qc = cu * cu / (a * a) - 1;
  return (-qb + Math.sqrt(Math.max(0, qb * qb - 4 * qa * qc))) / (2 * qa); };
/* a distância, na direção `ang`, até o segmento p-q (ou infinito, se o raio não cruza o segmento) */
const rSeg = (ang, p, q) => { const dx = Math.cos(ang * RAD), dy = Math.sin(ang * RAD), ex = q[0] - p[0], ey = q[1] - p[1], den = dx * ey - dy * ex;
  if (Math.abs(den) < 1e-9) return Infinity; const t = (p[0] * ey - p[1] * ex) / den, s = (p[0] * dy - p[1] * dx) / den;
  return t > 0 && s >= -1e-6 && s <= 1 + 1e-6 ? t : Infinity; };

/* AS MEDIDAS DO SATÉLITE (do meio do campo, em graus a partir do gol norte, anti-horário) */
/* a frente da arquibancada: a beira de fora do fosso */
const FRENTE_MED = [[322, 80], [327, 82.5], [330, 84.2], [333, 86], [336, 88], [339, 89.5], [342, 90.5], [345, 91], [348, 91.5], [351, 92.5], [354, 93.2],
  [357, 93.8], [0, 94], [3, 94], [6, 94.2], [9, 94], [12, 93.8], [15, 92.5], [18, 92], [21, 92.2], [24, 91.5], [27, 90.5], [30, 89.8], [33, 89], [36, 88.2],
  [39, 87.5], [42, 82.5], [45, 77.5], [48, 75.5], [51, 73.5], [54, 71.5], [57, 70.5], [60, 69], [63, 68], [66, 67], [69, 66], [72, 65.2], [75, 64.8],
  [78, 64.2], [81, 64], [84, 63.8], [87, 63.5], [90, 63.5], [93, 63.8], [96, 63.8], [99, 64], [102, 64.8], [105, 65.2], [108, 66], [111, 66.8], [114, 67.8],
  [117, 68.8], [120, 70], [123, 71.2], [126, 73], [129, 74.5], [132, 76.5], [135, 78.5], [138, 79.8], [141, 81.5], [144, 83], [147, 85], [150, 86.5],
  [153, 87.5], [156, 88.8], [159, 89.5], [162, 89.8], [165, 90.6], [168, 91.8], [171, 92.2], [174, 92.5], [177, 92.6], [180, 92.8], [183, 92.4],
  [186, 91.8], [189, 90.8], [192, 90], [195, 89], [198, 87.8], [201, 86.2], [204, 84.8], [207, 83.2], [210, 81.5], [213, 79.8], [216, 78.3]];
/* a beira de fora das curvas e da social (o alto da fachada; na social, o fundo do telhado) */
const FORA_MED = [[322, 101], [327, 104], [330, 106.5], [333, 108.5], [336, 110], [339, 111], [342, 112], [345, 113], [348, 113.5], [351, 113.8], [354, 114],
  [357, 114.2], [0, 114.2], [3, 114], [6, 113.8], [9, 113.4], [12, 112.8], [15, 112], [18, 111.3], [21, 110.2], [24, 109], [27, 107.8], [30, 106.3], [33, 104.8],
  [36, 103.5], [39, 102], [42, 101], [45, 101.5], [48, 100.8], [51, 98.5], [54, 96.3], [57, 94.3], [60, 92.4], [63, 90.8], [66, 89.4], [69, 88.2], [72, 87.1],
  [75, 86.2], [78, 85.5], [81, 85], [84, 84.5], [87, 84.2], [90, 83.9], [93, 83.8], [96, 83.8], [99, 84], [102, 84.5], [105, 85], [108, 85.6], [111, 86.3],
  [114, 87.2], [117, 88.4], [120, 89.8], [123, 91.2], [126, 92.9], [129, 94.6], [132, 96.2], [135, 97.6], [138, 98.9], [141, 100.2], [144, 101.5], [147, 102.9],
  [150, 104], [153, 105.1], [156, 106.1], [159, 107], [162, 107.8], [165, 108.4], [168, 108.9], [171, 109.3], [174, 109.7], [177, 109.9], [180, 110], [183, 109.9],
  [186, 109.4], [189, 109], [192, 108.5], [195, 107.8], [198, 107], [201, 106.1], [204, 105], [207, 103.9], [210, 102.6], [213, 101.2], [216, 99.7]];
/* o TOBOGÃ: a frente do anel de baixo (a mureta no gramado), a frente do lance de cima (a viga branca) e o fundo — as três
   elipses, [a, b, deslocamento do centro pro norte] */
const T_BAIXO = [112, 56, 0], T_FRENTE = [120, 63, 5], T_FUNDO = [145, 95.5, 10];
/* as pontas: a sul e a norte, da quina de trás até a frente (a quina da frente cai na elipse da frente do lance de cima) */
const QS = [-69.4, -80.6], QN = [87.5, -81.25];
const naFrente = (q, mira) => { /* a reta da quina de trás `q` pra `mira`, até cruzar a frente do lance de cima */
  const dx = mira[0] - q[0], dy = mira[1] - q[1], dentro = s => { const u = q[0] + dx * s, v = q[1] + dy * s; return Math.hypot(u, v) < rElipse(A(u, v), ...T_FRENTE); };
  let s0 = 0, s1 = 3; for (let k = 0; k < 50; k++) { const m = (s0 + s1) / 2; if (dentro(m)) s1 = m; else s0 = m; } return [q[0] + dx * s1, q[1] + dy * s1]; };
const FS = naFrente(QS, [-64.4, -51.25]), FN = naFrente(QN, [75, -53.75]);
const TOB_DE = +A(...FS).toFixed(3), TOB_ATE = +A(...FN).toFixed(3);
/* onde o anel de baixo do tobogã começa: no sul, a curva acaba a 216°; no norte, ela começa na quina da frente da ponta do
   tobogã (o satélite: a curva norte nasce encostada na ponta torta) e, de 314° até lá, a frente do anel de baixo vai encontrar
   a frente da curva */
const TOB_S = 216, JUNTA_N = 314;
const noTobogaBaixo = ang => { const a = mod(ang); return a >= TOB_S && a <= TOB_ATE; };
const noToboga = ang => { const a = mod(ang); return a >= TOB_DE - 1e-6 && a <= TOB_ATE + 1e-6; };
const frente = tabela(FRENTE_MED), fora = tabela(FORA_MED);
const rFrente = ang => { const a = mod(ang); if (!noTobogaBaixo(a)) return frente(a); const lf = rElipse(a, ...T_BAIXO);
  if (a <= JUNTA_N) return lf; const t = (a - JUNTA_N) / (TOB_ATE - JUNTA_N); return lf * (1 - t) + frente(a) * t; };
const rTF = ang => rElipse(ang, ...T_FRENTE);
const rTB = ang => noToboga(ang) ? Math.min(rElipse(ang, ...T_FUNDO), rSeg(ang, FS, QS), rSeg(ang, FN, QN)) : rTF(ang) + 1;
const rFora = ang => noTobogaBaixo(ang) ? rTF(ang) : fora(ang);
/* o fosso: 1,8 m na social, 2,6 m atrás dos gols; some nos últimos 10 graus antes do tobogã (na frente dele não tem fosso) */
const larguraFosso = ang => { const a = mod(ang); if (noTobogaBaixo(a)) return 0;
  const perto = Math.min(mod(TOB_S - a), mod(a - TOB_ATE)) / 10;
  return (1.8 + 0.8 * Math.abs(Math.cos(a * RAD))) * Math.min(1, perto); };
const rMuro = ang => rFrente(ang) - larguraFosso(ang);
const MURO = raios(rMuro, 90.2, 61.7), FRENTE = raios(rFrente, 92.8, 63.5), FORA = raios(rFora, 114.2, 83.9);
const TF = raios(rTF, 120, 63), TB = raios(rTB, 145, 95.5);
/* a beira de fora do estádio inteiro (o quadro da imagem, a esplanada e os arredores) */
const CONTORNO = raios(ang => Math.max(rFora(ang), noToboga(ang) ? rTB(ang) : 0), 114.2, 95.5);
/* a beira da frente do telhado da social: 5,5 m pra dentro da frente das cadeiras (as fileiras da frente ficam descobertas) */
const TETO = raios(ang => rFrente(ang) + 5.5, 80, 69);

/* ---- as cores ---- */
const VERDE = '#5fae72', VERDE2 = '#56a369';                  /* os degraus, todos do mesmo verde (as fotos) */
const BRANCO = '#eeeee9', ESC_BRANCA = '#e9ebe5', ESC_AMARELA = '#e4cf5e';
const FOSSO = '#5f5c57', CONCRETO = '#cdc8bb', ESCURO = '#2f3436';
/* o degrau de concreto pintado de verde, o espelho também (as curvas e o tobogã não têm cadeira: as fotos de dentro) */
const DEGRAU = (corEscada, mais) => ({ cor: VERDE, cor2: VERDE2, padrao: 'mosaico', mistura: 0.3, semCadeiras: true, espelhoPintado: true, corEscada, vomitorios: false, ...mais });
/* A FACHADA das curvas e da social (as fotos de drone de sul e de oeste): o térreo aberto, com os pilares brancos e o fundo na
   sombra; a viga branca; a faixa das ripas verdes; o risco escuro e a faixa branca de cima, onde vai o nome do clube */
const FACHADA = { paredeAtras: true, corFachada: BRANCO, parapeito: 1.3,
  terreo: { ate: 4.4, recuo: 2.6, cor: '#3b403e', corForro: '#6f736f', pilares: { passo: 6.8, larg: 0.8, cor: '#ecebe5' } },
  faixasFundo: [[5.4, '#f0efea'], [8.7, '#2e6c47'], [8.95, '#363b38'], [99, BRANCO]] };
/* as escadas medidas no satélite (as listras claras), na beira de dentro de cada trecho */
const ESC_NORTE = [-18.1, -8.75, -2.5, 8.75, 18.5], ESC_SOCIAL = [59, 74.25, 88, 103.25, 118], ESC_SUL = [137.5, 147.5, 160.75, 175.5, 185.25, 201.75, 212.5];
/* as quatro bocas do tobogã (o satélite): o ângulo, na frente do lance de cima, da coluna que sai perpendicular a ela e passa
   pela boca */
const bocaEm = (u, v) => { let a0 = TOB_DE, a1 = TOB_ATE; const lado = ang => { const r = rTF(ang), p = [Math.cos(ang * RAD) * r, Math.sin(ang * RAD) * r],
    q = [Math.cos((ang + 0.2) * RAD) * rTF(ang + 0.2), Math.sin((ang + 0.2) * RAD) * rTF(ang + 0.2)], t = [q[0] - p[0], q[1] - p[1]]; return (u - p[0]) * t[0] + (v - p[1]) * t[1]; };
  for (let k = 0; k < 50; k++) { const m = (a0 + a1) / 2; if (lado(m) > 0) a0 = m; else a1 = m; } return +((a0 + a1) / 2).toFixed(2); };
const BOCAS = [bocaEm(-43.75, -70.6), bocaEm(1.25, -76.25), bocaEm(13.1, -75.6), bocaEm(52.5, -70.6)];
/* as escadas do lance de cima: cada boca fica numa escada (a foto de dentro, de oeste); entre as bocas do meio e as da ponta,
   lances iguais — três de 13,1 m pro norte e três de 15 m pro sul —, e mais um em cada ponta */
const ESC_TOB = [-56, -43.75, -28.75, -13.75, 1.25, 13.1, 26.25, 39.4, 52.5, 65.6].map(u => bocaEm(u, -72));
/* a altura do alto do tobogã num ângulo (a frente a 8,6 m, subindo meio metro por metro de fundura) */
const H0_TOB = 8.6, SOBE_TOB = 0.5, altoToboga = ang => H0_TOB + SOBE_TOB * (rTB(ang) - rTF(ang));
/* AS PLACAS do alto do tobogã (a foto de dentro, de oeste: duas fileiras em pé, a de baixo branca e verde alternada, a de cima
   toda verde; sem as marcas) */
const PLACAS = Array.from({ length: 16 }, (_, i) => { const ang = 233.5 + i * 5.3, r = rTB(ang) - 1.0, c = [Math.cos(ang * RAD) * r, Math.sin(ang * RAD) * r], y = +(altoToboga(ang) - 0.4).toFixed(2), base = { u: +c[0].toFixed(2), v: +c[1].toFixed(2), w: 0.4, d: 8.7, giro: +ang.toFixed(2) };
  return [{ ...base, h: 1.7, y, cor: i % 2 ? '#e7e9e4' : '#3b8a57' }, { ...base, h: 1.7, y: +(y + 1.75).toFixed(2), cor: '#2f7a49' }]; }).flat();
const BANCO = (u, w) => ({ u, v: 44.5, w, d: 2.4, h: 2.1, cor: '#dfe5e6' });
/* o campo de terra do clube atrás do tobogã (o satélite: do prédio claro de u = 5 até as árvores de u = 100, colado no fundo
   do tobogã) e o escudo no morrinho da margem */
const TERRA = [[8, -96], [30, -96], [50, -93], [70, -88], [86, -80], [98, -78], [100, -117], [8, -120]];
const ESCUDO = { tipo: 'cupula', u: -0.9, v: -49.1, r: 5.6, h: 0.5, cor: '#eef0ea', cor2: '#5c9a55' };
/* O CLUBE EM VOLTA (o mapa e o satélite), na ficha e nos arredores: a quadra de areia e as três piscinas a noroeste, a quadra
   de tênis a nordeste, a quadra coberta de telhado claro a sudeste (o mapa marca só o campo dela) e a mata a norte */
const CLUBE = [
  { tipo: 'piso', pts: [[44.1, 118.1], [-6.4, 116.1], [-4.7, 95.2], [45, 97.2]], padrao: 'liso', cor: '#d6c7a2', y: 0.06 },
  { tipo: 'piso', pts: [[83, 116.6], [58.7, 115.6], [59.2, 101.9], [83.6, 102.9]], padrao: 'liso', cor: '#5fb4d6', y: 0.07 },
  { tipo: 'piso', pts: [[162.9, 30.5], [149.5, 43.7], [139.2, 33.3], [143.2, 29.4], [147.5, 33.7], [150.5, 30.7], [142.9, 23.1], [133.9, 32.1], [147.1, 45.5], [140.9, 51.6], [120.8, 31.3], [142.5, 9.9]], padrao: 'liso', cor: '#6cc0de', y: 0.07 },
  { tipo: 'piso', pts: [[111.3, 62.3], [107.2, 61.4], [104, 63.2], [103.8, 68.2], [104.9, 72], [109, 73.8], [112, 74.5], [115.4, 73.4], [118.5, 72], [120.1, 70.2], [121.9, 67.9], [123.1, 64.8], [123.5, 60.7], [123.3, 56.6], [122.4, 54.1], [119.9, 52.5], [117.6, 52.3], [115.4, 53.9], [115.4, 58.4], [114.9, 60.9]], padrao: 'liso', cor: '#6cc0de', y: 0.07 },
  { tipo: 'piso', pts: [[105, -52], [129, -52], [129, -98], [105, -98]], padrao: 'liso', cor: '#3f6b55', y: 0.06 },
  { tipo: 'predios', lista: [[-93.5, -83.5, 47, 30, -3, 7, 'g']] },
  { tipo: 'arvores', u: 185, v: -2, w: 66, d: 84, n: 40 }, { tipo: 'arvores', u: 140, v: -32, w: 18, d: 36, n: 8 }
];
/* ONDE NÃO NASCE CASA INVENTADA (as `reservas` dos arredores; o chão andável não muda): o terreno do clube, pelo meio das ruas
   em volta — a pista de dentro da Av. Imperatriz, a Rua Conde D'Eu, a pista de dentro da Av. Princesa d'Oeste, o lado de fora
   da Rua Avelino Amaral (o miolo da volta dela é o quarteirão dos prédios), a Rua Moacir Chagas e a Av. Guarani —, em que o
   Street View só mostra o muro do clube, a mata e os prédios dele; e a quadra do posto, entre a Conde D'Eu e a Princesa, que é
   o posto, a troca de óleo, o estacionamento e as árvores */
const TERRENO_DO_CLUBE = [[-130, -112], [-134, -35], [-135, -2], [-138, 69], [-124, 73], [-112, 77], [-98, 86], [-89, 98], [-83, 112], [-76, 134],
  [-74, 138], [-38, 138], [62, 138], [92, 137], [101, 116], [114, 88], [128, 70], [147, 54], [159, 49], [168, 47], [182, 46], [197, 48], [213, 53],
  [222, 62], [231, 77], [237, 93], [240, 115], [246, 150], [248, 165], [249, 189], [300, 189], [300, -40], [252, -48], [221, -112], [205, -112],
  [181, -114], [165, -117], [131, -130], [111, -137], [88, -142], [65, -143], [43, -143], [20, -140], [-4, -134], [-43, -119], [-51, -116],
  [-63, -113], [-75, -110], [-92, -109]];
const QUADRA_DO_POSTO = [[-74, 138], [-76, 134], [-83, 112], [-89, 98], [-98, 86], [-112, 77], [-124, 73], [-138, 69], [-155, 69], [-174, 73],
  [-188, 79], [-197, 86], [-208, 106], [-212, 124], [-212, 134], [-211, 142], [-206, 155], [-175, 151], [-163, 150], [-144, 147], [-121, 144],
  [-99, 141], [-89, 140]];

export default {
  id: 'estadio-brinco-de-ouro', nome: 'Brinco de Ouro', clubes: ['guarani'], norte: 0, vazado: 0.4, folga: 20, corEscada: ESC_BRANCA,
  chao: { cor: '#8a867c' },
  campo: { corMargem: '#55934f' },
  corMureta: '#e2e4de',
  /* O MURO DO GRAMADO (a foto do canto sudoeste): não tem alambrado alto; é um muro verde de 1,3 m, curvo, com o fosso atrás.
     Sai do alambrado do gerador, que nasce na beira do fosso: a mureta de baixo e a tela, as duas verdes e a tela quase opaca */
  alambrado: { h: 0.75, cor: '#3d8753', corBase: '#3d8753', corTela: '#3d8753', opacidade: 0.92 },
  aneis: [
    /* O FOSSO entre o muro do gramado e a frente dos degraus (vem primeiro: o alambrado nasce na beira dele) */
    { dentro: MURO, fora: FRENTE, h: [0.06, 0.06], fileiras: 2, corredorFrente: 0,
      trechos: [{ de: TOB_ATE - 360, ate: TOB_S, tipo: 'passagem', cor: FOSSO }, { de: TOB_S, ate: TOB_ATE, tipo: 'vazio' }] },
    /* A BACIA: a curva norte, a social, a curva sul e, debaixo do tobogã, o anel de baixo dele */
    { dentro: FRENTE, fora: FORA, normal: true, h: [1.7, 11], inclinacao: 0.46, corredorFrente: 1.2,
      trechos: [
        { de: TOB_ATE - 360, ate: 30, ...DEGRAU(ESC_BRANCA, { escadasEm: ESC_NORTE, escadaNaBorda: true }), ...FACHADA },
        { de: 30, ate: 43, ...DEGRAU(ESC_BRANCA, { corredor: 0, escadaNaBorda: true }), ...FACHADA },
        /* a social tem cadeiras, as outras não */
        { de: 43, ate: 126, ...DEGRAU(ESC_BRANCA, { semCadeiras: false, escadasEm: ESC_SOCIAL, escadaNaBorda: true }), ...FACHADA },
        { de: 126, ate: TOB_S, ...DEGRAU(ESC_AMARELA, { escadasEm: ESC_SUL, escadaNaBorda: true }), ...FACHADA },
        /* o anel de baixo do tobogã: do gramado até a frente do lance de cima, que fecha o fundo dele */
        { de: TOB_S, ate: TOB_ATE, fora: TF, h: [1.0, 4.3], inclinacao: 0.46, corredorFrente: 0.8, ...DEGRAU(ESC_BRANCA, { corredor: 13.5, escadaNaBorda: true }) }
      ] },
    /* O TOBOGÃ, o lance de cima: nasce na viga branca a 8,6 m, em cima da faixa escura das janelas, e sobe meio metro por metro
       até o fundo; as pontas tortas seguem as retas medidas (o fundo dobra pra elas). Atrás, o térreo aberto entre os pórticos */
    { dentro: TF, fora: TB, normal: true, h: [H0_TOB, 25], inclinacao: SOBE_TOB, corredorFrente: 1.4, frenteDe: 4.0, rodape: [4.3, ESCURO], corMureta: '#eeefea',
      trechos: [
        { de: TOB_DE, ate: TOB_ATE, ...DEGRAU(ESC_BRANCA, { escadasEm: ESC_TOB, escadaNaBorda: true, vomitorios: { f: 0.42, larg: 4.5, fundo: 4.5, angulos: BOCAS } }),
          paredeAtras: true, corFachada: CONCRETO, parapeito: 1.6,
          terreo: { ate: 8.5, recuo: 5, cor: '#45494a', corForro: '#7b7e7b', pilares: { passo: 9.4, larg: 1.3, cor: '#c9c4b7' } } },
        { de: TOB_ATE, ate: TOB_DE + 360, tipo: 'vazio' }
      ] },
    /* (a beira de fora do estádio inteiro, pro resto do gerador — o quadro, a esplanada, os arredores —, sem desenhar nada) */
    { dentro: CONTORNO, fora: CONTORNO, trechos: [{ de: 0, ate: 360, tipo: 'vazio' }] }
  ],
  /* O TELHADO DA SOCIAL (a foto de drone de oeste e o satélite): 19 vãos de painéis marrons, com as nervuras escuras, da beira de
     trás da fachada até 5,5 m antes da frente das cadeiras; um pouco mais alto na frente. E a laje branca do canto nordeste, em
     cima do fundo da curva norte (a foto de dentro, de oeste) */
  coberturasAnel: [
    { de: 46.5, ate: 125, dentro: TETO, fora: FORA, h: 13.6, cai: -1.0, n: 19, cor: '#7b6655', cor2: '#735f4f', corNervura: '#3b3733', larguraNervura: 0.25,
      corBaixo: '#a7a49a', beiral: [0.9, 1.1], corBeiral: '#3f4b42' },
    { de: TOB_ATE, ate: 331, dentro: raios(ang => rFrente(ang) + 0.45 * (rFora(ang) - rFrente(ang)), 100, 70), fora: FORA, h: 13.4, cai: 0, n: 3, cor: '#ebeae5', cor2: '#e6e5df',
      nervuras: false, corBaixo: '#bdbbb4', beiral: [0.5, 0.5], corBeiral: '#dddcd6' }
  ],
  fachada: { cor: BRANCO },
  refletores: [[-84, 80, 34], [92, 80, 34], [-96, -70, 34], [104, -66, 34]],
  blocos: [
    /* a caixa das cabines, na frente do tobogã, encostada na viga (o satélite: de u = -11,4 a 17,5, 7 m de fundo) */
    { u: 3.05, v: -66.4, w: 28.9, d: 7, h: 5.6, y: 8.4, cor: '#dfe2e2' },
    /* o telão, no alto da curva norte, do lado oeste (as fotos de drone e a de dentro, do canto sudoeste) */
    { u: +(Math.cos(33 * RAD) * 103.6).toFixed(2), v: +(Math.sin(33 * RAD) * 103.6).toFixed(2), w: 0.8, d: 10, h: 5, y: 11.2, cor: '#1c2023', giro: 33 },
    /* as duas torres brancas das pontas do telhado da social (o satélite: os blocos claros de 44 a 50 e de 126 a 131 graus) */
    { u: 66.8, v: 71.7, w: 9, d: 8, h: 14.4, cor: '#e7e6e0', giro: 47 },
    { u: -52.9, v: 66.5, w: 12, d: 7, h: 13.8, cor: '#e7e6e0', giro: 128.5 },
    /* o nome do clube na faixa branca do alto da fachada, no gol sul e na social (as fotos de drone) */
    { u: -110.4, v: 0, w: 0.3, d: 40, h: 1.9, y: 9.2, cor: BRANCO, texto: 'GUARANI FUTEBOL CLUBE', corTexto: '#2c3a30', textoFace: true, giro: 180, textoLargura: 0.92, textoAltura: 0.62 },
    { u: 4, v: 84.3, w: 0.3, d: 40, h: 1.9, y: 10.2, cor: BRANCO, texto: 'GUARANI FUTEBOL CLUBE', corTexto: '#2c3a30', textoFace: true, giro: 90, textoLargura: 0.92, textoAltura: 0.62 },
    ...PLACAS,
    /* os bancos de reserva, na margem da social */
    BANCO(-41.5, 11), BANCO(-15.5, 24), BANCO(15, 25), BANCO(48.5, 7)
  ],
  /* EM VOLTA, pelo mapa (o OpenStreetMap, baixado de novo com o meio do campo medido) e pelo satélite */
  entorno: [
    /* o escudo do clube, pintado em cima de um morrinho redondo de grama na margem do tobogã (a foto de drone de sul) */
    ESCUDO,
    /* o ginásio redondo de cúpula branca, a sudoeste */
    { tipo: 'cupula', u: -111.3, v: 55.1, r: 9.3, h: 4, cor: '#ecebe6' },
    /* o clube em volta; o barro do campo de terra atrás do tobogã; os prédios do clube (o prédio comprido de telhado claro atrás
       do tobogã, em dois galpões, e o prédio pequeno ao lado do gol norte) */
    ...CLUBE,
    { tipo: 'piso', pts: TERRA, padrao: 'liso', cor: '#c99a6c', y: 0.05 },
    { tipo: 'predios', lista: [[-44, -97, 38, 21, -8, 6, 'g'], [-13, -107, 24, 28, -4, 6, 'g'], [119.6, -16.5, 20.8, 9.7, -100.8, 8]] },
    /* as árvores do canto sudoeste e as do canteiro do meio da Av. Imperatriz */
    { tipo: 'arvores', u: -96, v: 86, w: 40, d: 34, n: 14 }, { tipo: 'arvores', u: -141, v: 0, w: 4, d: 96, n: 10 },
    { tipo: 'ruas', lista: [
      [14, [[-163, 150], [-74, 138], [62, 138], [97, 137], [138, 141], [155, 144]]],
      [12, [[-174, 73], [-155, 69], [-138, 69], [-112, 77], [-98, 86], [-89, 98], [-83, 112], [-74, 138]]], [12, [[-83, 112], [-89, 140]]],
      [12, [[-155, 69], [-148, 55], [-147, 49], [-142, -112]]], [12, [[-130, -112], [-138, 69]]], [8, [[-135, -2], [-169, -6]]],
      [10, [[165, -117], [110, -137], [88, -142], [65, -143], [42, -143], [20, -140], [-4, -134], [-63, -113], [-75, -110], [-92, -109], [-142, -112]]],
      [8, [[92, 137], [114, 88], [128, 70], [146, 54], [159, 49], [168, 47]]], [8, [[114, 88], [155, 144]]],
      [5, [[-142, 69], [-141, 86], [-138, 107]]]] }
  ],
  /* dono, 15/11/2026: "Fúria fica no gol sul e a visitante na gol norte". A Fúria Independente no meio da curva sul (à
     esquerda) e a visitante no meio da curva norte (à direita); os outros bondes da casa no tobogã e na social */
  /* A VISTA DE DENTRO (a foto de dentro, de oeste): da frente da social, olhando o tobogã */
  vista: [-4, 13, 64, 2, 12, -80, 52],
  /* OS ARREDORES. O dono não marcou este estádio: as marcas são leitura minha, pelo mapa, pelo satélite e pelas fotos (não
     achei a página de portões do clube). O quarteirão é o do clube: a Av. Princesa d'Oeste a oeste (em cima), a Av. Imperatriz
     Dona Tereza Cristina — a do endereço do estádio — ao sul (à esquerda), a Av. Guarani a leste (embaixo) e, ao norte, o
     clube social (as piscinas, as quadras e a mata) até a Rua Avelino Amaral; o corte pega a 1ª fileira de quadras além.
     · a FÚRIA (gol sul) entra pelo meio da fachada do gol sul, que dá pra praça aberta entre o estádio e a Av. Imperatriz
       (o satélite: o chão livre na sombra do estádio), e chega pela Av. Imperatriz, vinda do sul;
     · a VISITANTE (gol norte) entra pelo lado leste da fachada do gol norte e chega pela Av. Guarani, vinda do norte: entra
       pelo campo de terra do clube, atrás do tobogã, longe da praça da Fúria */
  marcas: { rumo: 0, centro: [-22.90963, -47.043417],
    pontos: [
      { k: 'entrada', de: 'guarani', u: -126, v: 6 },
      { k: 'chegada', de: 'guarani', u: -130, v: -166 },
      { k: 'entrada', de: 'visitante', u: 121, v: -33 },
      { k: 'chegada', de: 'visitante', u: 225, v: -114 },
      { k: 'chegada', de: 'visitante', u: 238, v: -119 }
    ],
    corte: [[-185, 185], [242, 185], [242, -172], [-185, -172]] },
  ajusteArredores: {
    /* o mapa de perto (aproximar_arredores.py, sem pedaços): o mesmo do levantamento, com as casas da 1ª fileira pelo Street
       View — as do mapa e as desenhadas em arredores/estadio-brinco-de-ouro.contornos.json */
    perto: true,
    /* o mapa no padrão novo (28/12/2026): as quatro ruas coladas no quarteirão, a primeira fileira e a cauda da visitante na
       Avenida Guarani, pro leste; as duas chegadas dela vieram um pouco pra dentro */
    limite: [[-176, -168], [-176, 92], [-130, 92], [-112, 108], [-101, 134], [-102, 147], [-60, 145], [96, 145], [116, 146], [138, 150], [156, 146], [180, 128], [192, 94], [222, 90], [226, 50], [206, 36], [166, 32], [152, 20], [150, -84], [238, -88], [238, -150], [180, -166], [150, -168]],
    quadro: { u0: -178, u1: 240, v0: -170, v1: 156 },
    marcasEm: { 3: [206, -110], 4: [217, -114] },
    lotesSo: [[[0, 0], [1, 0], [1, 1]]],
    reservas: [TERRENO_DO_CLUBE, QUADRA_DO_POSTO],
    pisos: [
      /* a praça do gol sul, da Av. Imperatriz até o calçadão */
      { pts: [[-134, -45], [-134, 42], [-114, 42], [-114, -45]], cor: '#b9b3a4' },
      /* o campo de terra atrás do tobogã e a passagem dele até a Av. Guarani, pela fileira de árvores */
      { pts: TERRA, cor: '#c99a6c' },
      { pts: [[72, -112], [73.4, -129.6]], larg: 9, cor: '#b9b3a4' }
    ],
    /* (o meio do estádio fica sem o piso da esplanada do mapa, que cobria o gramado largo em volta do campo) */
    furo: FRENTE,
    entorno: [ESCUDO, ...CLUBE]
  },
  jogo: { mandante1: [165, 195], mandante2: [258, 284], mandante3: [74, 104], visitante: [-17, 17], tunelMandante: 180, tunelVisitante: 0, folgaPM: 5,
          fracao: { mandante1: 0.6, mandante2: 0.62, mandante3: 0.6, visitante1: 0.6, visitante2: 0.65, visitante3: 0.55 },
          torcidas: { furia_independente_do_guarani: 'mandante1' } }
};
