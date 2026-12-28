/* ALBERTÃO (Estádio Governador Alberto Tavares Silva, Ríver, Teresina) — os dois andares da lateral da marquise e a cor deles vêm da aérea que o dono
   mandou em 17/11/2026 ("Albertão tem dois andares"); a bacia foi medida de novo em 26/12/2026 no satélite de perto (8 px/m), descontada a
   inclinação da foto (0,40 m pra direita e 0,17 pra cima por metro de altura, tirados das torres de luz). O rumo é 163,8 e o meio do campo fica em
   (0; -2,5) do contorno do mapa. No quadro a lateral da marquise fica EMBAIXO (é o lado oeste).
   · o anel de BAIXO é uma bacia oval de volta inteira, com o fosso na frente, dividida por escadas em blocos: cadeira clara, AMARELA no meio das duas
     laterais e AZULADA na curva da direita (com um pedaço sem cadeira, bege, e um bloco gasto ao lado). Vinte e quatro bocas, a dois terços da
     altura; duas divisórias escuras; no alto, o passeio com as vigas de concreto;
   · EMBAIXO, por cima do fundo dele, o anel de CIMA: a meia-lua íngreme que afina até sumir nas curvas, azul no meio e clara nos lados (do dono);
   · a MARQUISE de concreto cobre o anel de cima e as vigas dela passam pra fora do estádio, em cima das aletas da fachada; ela dá quase meia volta;
   · quatro torres de luz de concreto, encostadas na bacia.
   ESTIMADO: as alturas e a fundura do anel de cima. AS TORCIDAS (escolha minha): a Esporão do Galo na curva da esquerda, com apoio na lateral de
   cima; a visitante na curva da direita. */
import { CURVA, PE as PA, OFFSET, foraDe, TORRE } from '../medir.mjs';
const RAD = Math.PI / 180, DV = 2.5;
/* do satélite pro quadro: tira a inclinação da altura `h` e põe o zero no meio do campo */
const P = ([u, v], h = 0) => [u - 0.4 * h, v - 0.17 * h + DV], S = (l, h) => l.map(p => P(p, h));
const E = (a, b) => ({ a, b, forma: 'elipse' });
const CLARO = '#d9d9d8', CLARO2 = '#cbcbcc', AMARELO = '#ddd07c', AMARELO2 = '#d1c36c', AZULADO = '#a6abc9', AZULADO2 = '#989dbd', LILAS = '#c6c4cf', LILAS2 = '#b8b6c3', AZUL = '#3f66b4', AZUL2 = '#3459a4', BEGE = '#b9a989', CONC = '#a3a098', VAO = '#3b3630';
const GRAMA = CURVA(S([[76, -5], [72, 15], [62, 30], [45, 40], [20, 44.6], [-20, 44.6], [-45, 40], [-62, 28], [-73, 12], [-76, -5], [-70, -25], [-58, -38], [-40, -44.6], [0, -46], [40, -44.6], [58, -39], [70, -26]]), 76, 45);
const PE0 = CURVA(S([[86.4, -4], [85, 13], [78, 28], [66, 41], [52, 50], [38, 56], [16, 60.4], [-2, 61.5], [-16, 60.6], [-40, 55], [-60, 48], [-68, 42], [-77, 33], [-84, 17], [-86.6, -3], [-85, -20], [-80, -33], [-70, -45], [-60, -53.6], [-48, -60], [-30, -64.6], [-10, -66.6], [8, -66.6], [28, -64.6], [46, -59.6], [60, -52.4], [72, -43], [80, -30], [84.8, -18]], 2), 86, 64);
const FIM = CURVA([...S([[117, -4], [116.2, 6], [110, 22], [105, 32.4], [95, 49], [86, 61], [70, 75], [50, 87], [24, 95], [-5, 97], [-16, 95.6], [-42, 88], [-68, 71.4], [-80, 61], [-93, 46], [-103, 23], [-107.4, 0], [-107, -15], [-104, -32], [-97, -47], [-86, -60]], 16), [-78, -76], [-60, -87], [-36, -94.6], [0, -98], [36, -94.6], [58, -87.6], [78, -76], ...S([[99, -64], [109, -50], [115.6, -32]], 16)], 112, 96);
const VALA = OFFSET(PE0, -3, 83, 61), RIBA = OFFSET(FIM, 5, 117, 101);
const am = (u, v, h = 2) => PA(PE0, P([u, v], h)), volta = a => a > 345 ? a - 360 : a;
const BAC = { normal: true, dentro: PE0, fora: FIM, h: [2.2, 16.5], fileiras: 34, corredorFrente: 1.4, padrao: 'mosaico', mistura: 0.35, celula: 0.75, corredor: 0, escadaNaBorda: true, larguraEscada: 1.7, corEscada: '#b1a996', corEspelhoEscada: '#968e7d', corMureta: '#b3ab9b', corLado: CONC, paredeAtras: true, corFachada: '#a8a49c', parapeito: 1.1 };
const C = (cor, cor2, mais) => ({ ...BAC, cor, cor2, ...mais });
const CL = C(CLARO, CLARO2), AM = C(AMARELO, AMARELO2), AZL = C(AZULADO, AZULADO2), LI = C(LILAS, LILAS2);
/* o pedaço sem cadeira, bege, e o bloco gasto, de onde já saiu cadeira */
const NU = C(AZULADO, AZULADO2, { pintaEm: (u, v, f) => f < 0.6 ? (Math.floor(f * 34) % 7 === 0 ? '#a99a7c' : BEGE) : null });
const GASTO = C(CLARO2, '#b9b6af', { pintaEm: (u, v, f) => f > 0.84 ? AZULADO : (Math.sin(u * 0.55) + Math.sin(v * 0.8 + u * 0.35)) * 0.3 + f > 0.62 ? '#a39d90' : null });
/* a frente de cada divisa, o bloco que começa nela (anti-horário) e a largura da escada; as duas de 2,4 m escuras são as divisórias */
const DIV = [[[87, -5], AZL], [[85, 15.6], NU], [[76, 35], AZL], [[66.6, 41], GASTO, 3], [[38.4, 57], CL], [[15.6, 60.6], AM], [[-16.6, 60.4], CL], [[-40.6, 55], CL], [[-60, 48.4], CL], [[-67.6, 42], LI, 2.4, VAO], [[-75.6, 35], LI], [[-85, 17], LI], [[-87, -4], LI], [[-84.6, -24.4], LI], [[-66, -49.4], CL, 2.4, '#8f8778'], [[-61, -53.4], CL], [[-47.6, -60], CL], [[-30, -64.6], AM], [[-8.8, -66.6], AM], [[7.4, -66.6], AM], [[28, -64.6], CL], [[47, -59.4], CL], [[62, -51.4], CL], [[69, -46.6], AZL, 2.4, VAO], [[84, -24], AZL]].map(([p, t, w, c]) => ({ a: volta(am(...p)), t, w: w || 1.7, c })).sort((a, b) => a.a - b.a);
/* as bocas, a dois terços da altura (a posição é a do meio da boca no satélite, a uns 12 m de altura) */
const BOCAS = [[108, -5], [103, -30.5], [90.5, -51], [74, -66], [56, -76], [33, -82], [10, -85], [-7.5, -85], [-32, -82], [-53.5, -75], [-72, -65], [-86.5, -49.5], [-99, -29], [-104, -4], [-99.5, 23], [-87, 48], [-66, 65], [-42, 76], [-16, 81.5], [19, 81.5], [46, 76.5], [71, 66], [91.5, 48], [105, 22]].map(p => volta(am(...p, 12)));
const LANCE = DIV.map((d, i) => { const de = d.a, ate = i + 1 < DIV.length ? DIV[i + 1].a : DIV[0].a + 360, b = BOCAS.map(a => a < de - 1.2 ? a + 360 : a).filter(a => a >= de - 1.2 && a < ate - 1.2).map(a => Math.min(ate - 1.4, Math.max(de + 1.6, a))); return { ...d.t, de, ate, larguraEscada: d.w, ...(d.c ? { corEscada: d.c, corEspelhoEscada: d.c } : {}), vomitorios: b.length ? { angulos: b, f: 0.6, larg: 3.8, fundo: 4.2, cor: '#4a443c', corParapeito: '#b8b09f' } : false }; });
/* o anel de CIMA: a meia-lua da beira `BOCA` até a `RIM`, subindo 0,55 m por metro; as vigas da marquise vão até a `FORA` */
const BOCA = E(108, 89), RIM = E(113, 109), FORA = E(121, 133), rE = (ang, c) => 1 / Math.sqrt(Math.cos(ang * RAD) ** 2 / (c.a * c.a) + Math.sin(ang * RAD) ** 2 / (c.b * c.b));
const M0 = 193, M1 = 347, D0 = 203, D1 = 337, SOBE = 0.55, PE = 15.5, TOPO = ang => PE + SOBE * (rE(ang, RIM) - rE(ang, BOCA));
const MARQ = { de: M0, ate: M1, n: 42, cor: '#85837e', cor2: '#7b7975', corNervura: '#b3b1ab', larguraNervura: 0.3, corBaixo: '#a09a8e', corBeiral: '#958e81' };
/* as ALETAS da fachada: uma lâmina de concreto debaixo de cada viga, da beira do anel de cima até a ponta de fora */
const ALETAS = Array.from({ length: 36 }, (_, i) => { const ang = M0 + 2 + i * ((M1 - M0 - 4) / 35), r0 = rE(ang, RIM) + 0.6, r1 = rE(ang, FORA) - 0.6, r = (r0 + r1) / 2; return { u: r * Math.cos(ang * RAD), v: r * Math.sin(ang * RAD), w: r1 - r0, d: 0.7, h: TOPO(ang) + 1.4, cor: '#aca9a2', giro: ang }; });
/* as vigas do passeio do alto, de uns sete em sete metros, com o pilar por fora */
const VIGAS = Array.from({ length: 48 }, (_, i) => -10 + i * 200 / 47).map(a => { const p = foraDe(FIM, a, 2.7), q = foraDe(FIM, a, 4.7), g = Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD, f = foraDe(FIM, a, 5.5); return [{ u: p[0], v: p[1], w: 6, d: 0.45, h: 0.8, y: 16.6, cor: '#b9b6ae', giro: g }, { u: f[0], v: f[1], w: 1.2, d: 0.6, h: 17.4, cor: '#b9b6ae', giro: g }]; }).flat();
const T0 = 252, T1 = 292, bl = (u, v, w, d, h, cor, mais) => { const [x, z] = P([u, v]); return { u: x, v: z, w, d, h, cor, ...mais }; };
const CIMA = (cor, cor2, mais) => ({ cor, cor2, padrao: 'mosaico', mistura: 0.35, corEscada: '#bdbbb2', corredor: 13, corMureta: '#ecece7', vomitorios: false, paredeAtras: true, corFachada: '#a8a49c', parapeito: 1.2, ...mais });

export default {
  id: 'estadio-albertao', nome: 'Albertão', clubes: ['river'], norte: 163.8, vazado: 0.3, folga: 26,
  chao: { cor: '#a8957c' }, campo: { corMargem: '#567f49' }, corMureta: '#c4bcab',
  aneis: [
    /* o fosso (vem primeiro: o alambrado nasce na beira dele); a volta de terra */
    { dentro: VALA, fora: PE0, h: [0.07, 0.07], trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#5a5148' }] },
    { dentro: GRAMA, fora: VALA, h: [0.07, 0.07], trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#a08c70' }] },
    /* A BACIA e o passeio do alto */
    { dentro: PE0, fora: FIM, h: [2.2, 16.5], trechos: LANCE },
    { dentro: FIM, fora: RIBA, h: [16.5, 16.5], trechos: [{ de: -12, ate: 192, tipo: 'passagem', alt: 16.5, cor: '#a09c94', corFachada: '#a8a49c', paredeAte: 17.3 }, { de: 192, ate: 348, tipo: 'vazio' }] },
    /* O ANEL DE CIMA, só na lateral da marquise: a meia-lua íngreme, azul no meio e clara nos lados, atrás da mureta do balcão */
    { dentro: BOCA, fora: RIM, h: [PE, PE + 11], inclinacao: SOBE, fileiras: 20, corredorFrente: 1.4,
      trechos: [{ de: D1 - 360, ate: D0, tipo: 'vazio' }, { de: D0, ate: T0, ...CIMA(CLARO, CLARO2) }, { de: T0, ate: T1, ...CIMA(AZUL, AZUL2, { vomitorios: { f: 0.1, cada: 2, larg: 3.6, fundo: 3, corParapeito: '#dcdcd6' } }) }, { de: T1, ate: D1, ...CIMA(CLARO, CLARO2) }] }
  ],
  fachada: { cor: '#a8a49c' },
  /* a MARQUISE: cobre o anel de cima (a ponta 3 m à frente dele, um pouco mais alta) e segue pra fora nas vigas. Em dois pedaços, pra vista de cima do
     jogo: o de cima das cadeiras sai transparente, como toda cobertura; o de fora delas, inteiro */
  coberturasAnel: [
    { ...MARQ, dentro: E(105, 86), fora: RIM, alturas: ang => [TOPO(ang) + 3.4, TOPO(ang) + 4.4], beiral: [0, 1.4] },
    { ...MARQ, dentro: RIM, fora: FORA, alturas: ang => [TOPO(ang) + 1.6, TOPO(ang) + 3.4], beiral: [1.6, 0], opaca: true }
  ],
  blocos: [
    /* a faixa de grama e os bancos de reserva, ao pé da lateral da marquise, com as trincheiras */
    bl(0, -55, 88, 7, 0.12, '#5f7a4a'), ...[[-26, 8, '#d3b3a6'], [-7, 15.4, '#e4e3df'], [11.6, 15.8, '#e4e3df'], [24.6, 8, '#c9b3bd']].flatMap(([u, w, c]) => [bl(u, -59, w, 2.6, 0.25, c, { y: 2.2 }), bl(u, -60.2, w, 0.15, 2.2, '#8f887b')]), ...[[-31, 14], [-10, 10], [8, 10], [30, 14]].map(([u, w]) => bl(u, -56, w, 1.6, 0.5, '#4d473f')),
    bl(-3.4, 53, 1.4, 6.6, 1.2, '#e9e8e3'), bl(1.4, 43.6, 10, 1, 0.7, '#e6e0c4'), bl(-65.6, -45, 5.6, 4.6, 0.3, '#8d95a3', { y: 3, giro: 45 }), bl(59.6, 1.6, 2.4, 2.4, 1.6, '#d9d6cc'),
    ...VIGAS, ...ALETAS, bl(6.6, 101.6, 12, 0.6, 5, '#3a4048', { y: 9 }),
    /* as torres de luz de concreto, encostadas na bacia */
    ...[[-71.4, 92], [70, 91.4], [-76, -119], [73.6, -119.6]].flatMap(p => { const [u, v] = P(p); return TORRE(u, v, { h: 50, base: 3.6, topo: 2.6, painel: [10.5, 5.6], cores: ['#8f8779', '#a0988a'] }); }),
    /* fora: o muro da rua de trás, os galpões e as quadras do lado do kartódromo */
    ...[[-118, -96, 10, 10, 5, '#8d8577'], [-110, -118, 9, 34, 5, '#bdb9ae'], [-100, -112, 8, 40, 3, '#a89b86'], [-134, -115, 28, 20, 0.2, '#c3bcae'], [-130, -72, 8, 12, 3, '#c9c2a4']].map(([u, v, w, d, h, c]) => bl(u, v, w, d, h, c))
  ],
  /* a câmera da aérea do dono: do alto, de um canto, olhando por cima do gramado pra dentro da lateral coberta */
  vista: [-150, 95, 150, 20, 8, -70],
  entorno: [
    { tipo: 'ruas', cor: '#65625f', lista: [[22, [[-260, 30], [-180, 66], [-130, 98], [-80, 146], [-50, 190]]], [12, [[-180, -200], [-168, -60], [-172, 60]]], [9, [[36, 124], [66, 112], [100, 80], [126, 50], [180, 44]]], [8, [[126, 50], [120, 90], [146, 200]]], [8, [[84, 124], [98, 190]]], [8, [[40, -152], [74, -132], [112, -100], [170, -88]]]] }, { tipo: 'ruas', cor: '#8f8375', lista: [[10, [[-150, -10], [-126, 20], [-112, 60], [-84, 92], [-44, 112], [0, 117], [40, 112], [80, 90], [106, 60]]]] },
    { tipo: 'piso', pts: [[-164, -20], [-140, -20], [-130, -108], [-160, -108]], padrao: 'liso', cor: '#77736e' }, { tipo: 'piso', pts: [[-120, -40], [-104, -96], [-88, -120], [-70, -140], [70, -140], [100, -112], [124, -60], [118, -20], [104, -70], [60, -118], [0, -128], [-60, -118], [-108, -60]], padrao: 'liso', cor: '#96866f' },
    { tipo: 'arvores', u: 131, v: -24, w: 9, d: 130, n: 34 }, { tipo: 'arvores', u: 112, v: -82, w: 14, d: 24, n: 8 }, { tipo: 'arvores', pts: [[-152, 5, 7], [-144, 8, 5], [84, 88, 6], [60, 102, 5], [96, 76, 4], [102, 70, 4], [35, 128, 6], [34, 118, 5], [130, 84, 6], [55, -134, 6], [140, -128, 8], [152, -122, 8]] },
    { tipo: 'casas', u: 158, v: 8, nu: 3, nv: 6, passo: 14 }, { tipo: 'casas', u: 158, v: -62, nu: 3, nv: 3, passo: 14 }, { tipo: 'casas', u: 148, v: 104, nu: 3, nv: 6, passo: 14 }, { tipo: 'casas', u: 106, v: 122, nu: 2, nv: 4, passo: 14 }, { tipo: 'casas', u: 66, v: 134, nu: 3, nv: 3, passo: 13 }, { tipo: 'predio', u: 132, v: -108, w: 36, d: 26, h: 6, cor: '#b87a54', cor2: '#d9d3c6' }, { tipo: 'estacionamento', u: 118, v: -126, w: 28, d: 14, cheio: 0.5 }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, debaixo das aletas da marquise; a casa 2, o pátio de terra da curva da esquerda; a
     visitante, a rua da curva da direita, atrás das casas. Pra sessão dos arredores */
  entradas: { rumo: 163.8, centro: [-5.116084, -42.792711], meioDoCampo: [0, -2.5], pontos: [{ k: 'entrada', de: 'river', u: -20, v: -138 }, { k: 'entrada', de: 'river', u: -126, v: 8 }, { k: 'entrada', de: 'visitante', u: 108, v: 60 }] },
  jogo: { mandante1: [164, 196], mandante2: [78, 100], mandante3: [140, 158], visitante: [-16, 16], tunelMandante: 262, tunelVisitante: 278, folgaPM: 3,
          fracao: { mandante1: 0.42, mandante2: 0.45, mandante3: 0.42, visitante1: 0.42, visitante2: 0.42, visitante3: 0.42 },
          torcidas: { esporao_do_galo: 'mandante1' } }
};
