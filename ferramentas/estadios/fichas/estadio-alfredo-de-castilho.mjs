/* ALFREDO DE CASTILHO (o Alfredão — Noroeste, Bauru) — as cobertas, os tetos vermelhos e as cores vêm das fotos de referência de 15/11/2026; a planta
   foi medida de novo em 26/12/2026 no satélite de perto (8 px/m). O rumo é 122,2 e o meio do campo, tirado dos dois gols, fica em (-3; 6,7) do
   contorno do mapa. No quadro o NORDESTE (as cobertas de teto vermelho) fica em cima e o SUDESTE à direita. NÃO achei mapa de setores.
   · EMBAIXO e nas duas pontas, a FERRADURA de degrau de cimento: 16 a 19 m de fundo nas pontas e 23 m no meio, com as pontas de cima virando pra
     dentro. No meio do lado, o telhado cinza curvo cobre a metade de trás. Onze escadas amareladas, uma a uma, e os doze acessos baixos da frente;
   · EM CIMA, três cobertas baixas de teto e cadeira vermelhos, com a torre das cabines entre elas e o asfalto na frente;
   · entre o gramado e a ferradura, a pista de terra; atrás dos gols, o NORUSCA em branco sobre a faixa vermelha; no lado de baixo, a faixa de asfalto
     com as placas, a grama e o escudo.
   O degrau é cinza no satélite; fotos de dentro mostram ele avermelhado. Vale o satélite. ESTIMADO: as alturas. As torcidas são escolha minha. */
import { CURVA, PE, foraDe, TORRE } from '../medir.mjs';
import { PAINEIS } from '../fachada.mjs';
const RAD = Math.PI / 180, A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360, DU = 3, DV = -6.7, S = l => l.map(([u, v]) => [u + DU, v + DV]);
const CIN = '#9196a0', CIN2 = '#868b95', ESC = '#e0d8ab', ESC2 = '#bfb688', VM = '#c8463f', TERRA = '#8f7a68', ASF = '#6f6b69';
const N1 = 52.5, TOPO = [[60, N1], [30, N1], [0, N1], [-40, N1], [-68, N1]];
const PE0 = CURVA(S([[92.2, 6], [92, 14], [91, 20], [88.6, 30], [86.6, 38], [86.4, 43], [88, 47.4], [78, 51], ...TOPO, [-82, 51], [-92, 48], [-90.6, 42], [-91, 35], [-93, 28], [-95, 18], [-96.6, 8], [-97, -4], [-96, -14], [-92, -26], [-86, -35], [-76, -44], [-62, -51], [-50, -54.6], [-40, -56.8], [-20, -59.6], [0, -60], [20, -58.8], [40, -55.6], [52, -52.4], [68, -45], [78, -37.4], [86, -27], [90, -14], [92, -2]]), 95, 66);
const FIM = CURVA(S([[110.4, 4], [108.6, 18], [106, 27], [102.6, 40], [98.4, 51], [70, 62], [0, 64], [-70, 62], [-100, 52], [-105, 40], [-107.4, 30], [-110, 20], [-112, 8], [-112.6, -4], [-111.4, -16], [-109, -29], [-104.6, -40], [-97, -52], [-86, -62], [-75, -68.4], [-63, -73.8], [-52, -77.4], [-40, -80], [-20, -83], [0, -83.6], [20, -82.6], [40, -79.6], [58, -75.6], [70, -72], [84, -63.6], [95, -52], [102, -42], [106.4, -30], [109, -18], [110.4, -6]]), 113, 90);
/* a beira do gramado, onde começa a pista de terra */
const GRAMA = CURVA(S([[84, 6], [82.4, 24], [78, 37], [72, 44.6], [40, 45], [0, 45], [-40, 45], [-72, 45], [-82, 41], [-87.6, 26], [-90, 6], [-89, -10], [-85, -22], [-78, -33], [-68, -41.6], [-56, -47.6], [-40, -52], [-20, -54.4], [0, -54.6], [24, -53], [44, -49.4], [60, -43.4], [72, -34], [80, -21], [83.4, -6]]), 87, 60);
const am = (u, v) => PE(PE0, [u + DU, v + DV]), volta = a => a > 330 ? a - 360 : a;
const DEG = { normal: true, dentro: PE0, fora: FIM, h: [1.5, 9.4], fileiras: 22, cor: CIN, cor2: CIN2, padrao: 'mosaico', mistura: 0.35, semCadeiras: true, corEspelho: '#a7abb3', corredor: 0, escadaNaBorda: true, corEscada: ESC, corEspelhoEscada: ESC2, vomitorios: false, paredeAtras: true, parapeito: 1, corFachada: '#cfccc3', corMureta: '#d9d9d6', corLado: '#b9b7b0' };
const FUNDO = { ...DEG, h: [1.5, 11.6], fileiras: 28, cor: '#918f91', cor2: '#878587', corEspelho: '#a5a3a4' };
const P0 = volta(am(86.6, 44.4)), P1 = am(-90.8, 45);
const DIV = [[[91.4, 18.6], DEG], [[-95, 18], DEG], [[-95.6, -16], DEG], [[-83.4, -38], DEG], [[-60.4, -51.6], FUNDO, 3.6], [[-39, -57], FUNDO], [[-4.6, -60], FUNDO], [[31, -57.4], FUNDO], [[53, -52], DEG, 3.2], [[73.4, -41.6], DEG], [[89, -18], DEG]].map(([p, t, w]) => ({ a: volta(am(...p)), t, w: w || 2 })).sort((a, b) => a.a - b.a);
/* de P1 (a ponta de cima da esquerda) dá a volta por baixo até P0 (a da direita) */
const pos = a => a < P1 - 1 ? a + 360 : a, VOLTA = DIV.map(d => ({ ...d, a: pos(d.a) })).sort((a, b) => a.a - b.a), FERR = [{ ...DEG, de: P1, ate: VOLTA[0].a, escadaNaBorda: false, larguraEscada: 0 }, ...VOLTA.map((d, i) => ({ ...d.t, larguraEscada: d.w, de: d.a, ate: i + 1 < VOLTA.length ? VOLTA[i + 1].a : P0 + 360 }))];
const B = b => ({ a: 120, b, r: 0.5 }), V1 = N1 + DV, COB = (u0, u1) => ({ de: A(u1 + DU, V1), ate: A(u0 + DU, V1), cor: VM, cor2: '#b93e38', padrao: 'mosaico', mistura: 0.3, corredor: 0, vomitorios: false, paredeAtras: true, corFachada: '#e9e6dc', corMureta: '#e9e6dc', corLado: '#e9e6dc' }), VZ = (u0, u1) => ({ de: A(u1 + DU, V1), ate: A(u0 + DU, V1), tipo: 'vazio' });
/* o telhado cinza curvo do meio: a beira da frente e a de trás, de quatro em quatro metros */
const interp = (l, n) => { const L = [0]; for (let i = 1; i < l.length; i++) L.push(L[i - 1] + Math.hypot(l[i][0] - l[i - 1][0], l[i][1] - l[i - 1][1])); return Array.from({ length: n + 1 }, (_, k) => { const s = L[L.length - 1] * k / n; let i = 1; while (i < L.length - 1 && L[i] < s) i++; const t = (s - L[i - 1]) / (L[i] - L[i - 1]); return [0, 1].map(j => l[i - 1][j] + (l[i][j] - l[i - 1][j]) * t); }); };
const NT = 30, FR = interp(S([[-60, -64], [-50, -66.2], [-40, -68.2], [-20, -71.2], [0, -72], [20, -71.6], [40, -68.6], [54.6, -65.2]]), NT), TR = interp(S([[-63.4, -74.6], [-52, -78.2], [-40, -80.8], [-20, -83.8], [0, -84.4], [20, -83.4], [40, -80.4], [58, -76.4]]), NT);
const TETO = [0, -0.35].map(d => ({ cobertura: true, cor: d ? '#7d7d7d' : i => i < 2 ? '#a89f91' : i % 3 ? '#a3a2a2' : '#989797', malha: FR.map(([u, v], i) => [0, 0.5, 1].map(t => [u + (TR[i][0] - u) * t, v + (TR[i][1] - v) * t, 15.4 - t * 1.2 + d])) }));
const PORT = FR.filter((_, i) => i % 3 === 0).map((p, k) => { const q = TR[k * 3]; return { de: p, ate: q, esp: 0.4, cor: '#b3b0aa', cobertura: true, perfil: [[0.3, 14.9], [11, 13.9], [11, 0], [11.8, 0], [11.8, 14.2], [0.3, 15.2]] }; });
const NOR = (u, giro) => ({ u: u + DU, v: 7.6 + DV, w: 41, d: 8, h: 0.12, cor: '#9a4f3c', texto: 'NORUSCA', corTexto: '#f1efe8', textoLargura: 0.9, textoAltura: 0.82, giro });
const bl = (u, v, w, d, h, cor, mais) => ({ u: u + DU, v: v + DV, w, d, h, cor, ...mais }), TENDA = (u, v, g = 0, l = 5.4) => [bl(u, v, l, l, 2.6, '#e6e4de', { giro: g }), bl(u, v, l * 0.62, l * 0.62, 0.7, '#f4f2ed', { giro: g, y: 2.6 }), bl(u, v, l * 0.26, l * 0.26, 0.7, '#ffffff', { giro: g, y: 3.3 })];
/* os acessos baixos da frente: um patamar amarelado encostado na mureta */
const ACESSOS = [[-92.6, 30], [-96.4, 9], [-96.6, -11.6], [-90, -29.8], [-77.4, -43], [-17, -59.8], [7, -59.8], [68.6, -44.6], [82, -32], [90.2, -12.6], [92.2, 7], [89, 28.6]].map(([u, v]) => { const a = am(u, v), [x, z] = foraDe(PE0, a, -0.6), [x1, z1] = foraDe(PE0, a + 1, -0.6); return { u: x, v: z, w: 4, d: 1.3, h: 1.6, cor: ESC, giro: Math.atan2(z1 - z, x1 - x) / RAD }; });

export default {
  id: 'estadio-alfredo-de-castilho', nome: 'Alfredo de Castilho', clubes: ['noroeste'], norte: 122.2, vazado: 0.4, folga: 24,
  corEscada: ESC, chao: { cor: '#728252' }, campo: { corMargem: '#4b8450' }, corMureta: '#d9d6cc', muro: { cor: '#e3e0d6' },
  aneis: [
    /* a pista de terra em volta do gramado; em cima, o asfalto na frente das cobertas */
    { dentro: GRAMA, fora: PE0, h: [0.1, 0.1], trechos: [{ de: P0, ate: P1, tipo: 'passagem', cor: ASF }, { de: P1, ate: P0 + 360, tipo: 'passagem', cor: TERRA }] },
    { dentro: B(V1), fora: B(V1 + 7.6), reto: true, h: [1.2, 4.4], fileiras: 8, corredorFrente: 0, trechos: [COB(34, 46.4), VZ(30.4, 34), COB(6, 30.4), VZ(-11.4, 6), COB(-37, -11.4), VZ(-38.6, -37), COB(-65, -38.6), { de: A(-65 + DU, V1), ate: A(46.4 + DU, V1) + 360, tipo: 'vazio' }] },
    /* A FERRADURA (por último: é ela que dá o tamanho do quadro) */
    { dentro: PE0, fora: FIM, h: [1.5, 9.4], trechos: [...FERR, { de: P0 + 360, ate: P1 + 360, tipo: 'vazio' }] }
  ],
  fachada: { cor: '#cfccc3' }, lonas: TETO, laminas: PORT,
  blocos: [
    /* os tetos vermelhos das cobertas, os pilares, a torre das cabines e os telheiros da frente */
    ...[[-51.8, 26.6], [-24.2, 25.8], [18.2, 24.6], [40.2, 12.4]].flatMap(([u, w]) => [bl(u, 56.4, w, 8.4, 0.35, '#d9534a', { y: 6.6, cobertura: true }), ...Array.from({ length: Math.round(w / 6) + 1 }, (_, i, l) => bl(u - w / 2 + 0.6 + (w - 1.2) * i / Math.round(w / 6), 53, 0.25, 0.25, 6.6, '#e9e6dc'))]),
    bl(-1.6, 54, 9.6, 9, 8.6, '#e3dfd3'), bl(-1.6, 49.4, 9, 0.2, 1.6, '#3a4046', { y: 5.6 }), bl(-1.6, 53.6, 10.4, 10.2, 0.4, '#d9534a', { y: 8.6 }), bl(-1.4, 49, 3.4, 3.4, 2.6, '#f0efea'), bl(-16.6, 51.4, 6.4, 2, 2.3, '#eceae4'), bl(11.8, 51.4, 10.6, 2.4, 2.3, '#eceae4'), ...[-37.8, 34.6].map(u => bl(u, 52.6, 2.4, 6, 3.2, '#f0efea')),
    /* atrás delas: o prédio de telha clara, os muros, o prédio do canto leste e a caixa-d'água */
    bl(-21, 63.6, 24.6, 5, 5, '#c9c8c3'), bl(-50, 63.4, 30, 3, 3.4, '#a8a59c'), bl(-8.4, 62, 1.8, 13, 5, '#d58a80'), bl(-79, 57.6, 22, 0.6, 3, '#dcd8cc'), bl(71.6, 56.2, 18.6, 6, 4.4, '#a9abad'), bl(80.6, 61.4, 5, 5.4, 5, '#eceae4'), bl(57, 55, 10, 3.6, 3, '#eceae4'), bl(106, 54.6, 42, 0.6, 2.4, '#dcd8cc'), bl(91, 52.4, 3, 3, 9, '#e9e9e6', { redondo: true }), bl(-128, 57, 48, 0.6, 2.4, '#dcd8cc'),
    /* o NORUSCA nas faixas vermelhas atrás dos gols; o asfalto e as placas do lado de baixo; o escudo na grama */
    NOR(-82, -90), NOR(75.4, 90), bl(-5, -33, 130, 5.4, 0.08, ASF), bl(-6, -33.2, 102, 0.3, 1, '#dcdcd8'), bl(-4.2, -49.6, 4, 6.4, 0.2, '#c9543f'), bl(-4.2, -49.4, 2.4, 3.4, 0.24, '#ecebe6'),
    ...ACESSOS,
    /* as tendas brancas de atrás da ferradura e o portal da avenida */
    ...[[-64.6, -78], [-52, -81.4], [-32, -86], [-2.6, -88], [14.4, -87.2], [9, -93], [19.8, -92.6], [25.2, -93], [46, -83.6], [58.6, -80.6]].flatMap(([u, v]) => TENDA(u, v)), ...[0, 1, 2, 3].flatMap(i => TENDA(109 - i * 2.7, -36.8 - i * 4.5, 59)), ...[0, 1, 2, 3].flatMap(i => TENDA(-56 + i * 5.4, -104)),
    bl(0, -111.4, 74, 7, 4.6, '#d6cfbd'), bl(-15, -106.4, 13, 3.6, 3, '#e9e8e4'), bl(12, -106.4, 15.6, 3.6, 3, '#e9e8e4'), /* (das fotos da rua, 28/12/2026) o portal: o painel branco de pé vermelho com o nome, os três frisos vermelhos no alto e, dos dois lados, os portões vermelhos debaixo da testeira */
    bl(0, -115, 21, 1.2, 6.4, '#ecebe6'), bl(0, -115.7, 21, 0.2, 2, '#c23f45'), ...[5, 5.7, 6.4].map((y, k) => bl(0, -115.6, 24 - k * 0.6, 2, 0.25, '#c8323a', { y })), bl(0, -115, 14, 1.4, 0.7, '#ecebe6', { y: 6.6 }), bl(0, -115.75, 0.15, 19, 1.2, '#ecebe6', { y: 3.4, giro: -90, texto: 'ESTÁDIO ALFREDO DE CASTILHO', textoFace: true, corTexto: '#c23f45', textoAltura: 0.76, textoLargura: 0.96 }), ...[-1, 1].flatMap(s => [bl(s * 24, -115, 26, 1, 4.6, '#c22f38'), bl(s * 24, -115.6, 26.4, 1.8, 1.1, '#b82b34', { y: 3.7 }), ...PAINEIS([s * 24 + 12.6 + DU, -115.7 + DV], [s * 24 - 12.6 + DU, -115.7 + DV], { n: 4, vao: 0.14, y: 0, h: 3.3, cores: ['#8f1f28', '#a5262f'] })]), ...[[-93, 112], [90, 106]].map(([u, w]) => bl(u, -114.6, w, 0.5, 2.8, '#e6e5e0')), bl(143, -30, 0.5, 170, 2.8, '#e6e5e0'), bl(-149.4, -28, 0.5, 172, 2.8, '#e6e5e0'), bl(60, -108, 8, 8, 3.4, '#6d675f'),
    ...[[-46, 67], [0, 66], [40, 65], [-46, -92], [-3.6, -92], [40, -92]].flatMap(([u, v]) => TORRE(u + DU, v + DV, { h: 28, base: 0.9, topo: 0.7, painel: [4.6, 3], cores: ['#a9a69d', '#b9b6ad'] }))
  ],
  vista: [-34, 10, 24, 14, 5, -66, 74],
  entorno: [
    { tipo: 'ruas', cor: '#5f5e61', lista: [[14, [[-150, -200], [-150, 200]]], [14, [[152, -200], [152, 200]]], [13, [[-220, -127], [220, -128]]]] }, { tipo: 'ruas', cor: '#77706b', lista: [[13, [[-140, 60], [150, 66]]]] },
    { tipo: 'piso', pts: [[-7, 69], [65, 69], [65, 134], [-7, 134]], padrao: 'liso', cor: '#b98a63' }, { tipo: 'piso', pts: [[-64, 124], [-7, 124], [-7, 70], [-20, 70]], padrao: 'liso', cor: '#a07c5e' }, { tipo: 'piso', pts: [[-146, 48], [-100, 48], [-112, -40], [-146, -60]], padrao: 'liso', cor: '#9a8a66' }, { tipo: 'cupula', u: 108, v: 119, r: 27, h: 13, cor: '#c9ccd0', cor2: '#aeb3b9' },
    { tipo: 'predio', u: -56, v: 82, w: 34, d: 11, h: 6, cor: '#a5695a', cor2: '#d9d3c6', giro: 45 }, { tipo: 'predio', u: -36, v: 95, w: 40, d: 11, h: 5, cor: '#8f8f8c', cor2: '#d9d3c6', giro: -42 }, { tipo: 'predio', u: 134, v: -39, w: 18, d: 18, h: 5, cor: '#a8694f', cor2: '#d9d3c6' }, { tipo: 'estacionamento', u: 129, v: -80, w: 20, d: 24, cheio: 0.45, cor: '#7f7a5c' },
    { tipo: 'arvores', u: 25, v: 60.6, w: 54, d: 9, n: 18 }, { tipo: 'arvores', u: -110, v: 28, w: 14, d: 46, n: 17 }, { tipo: 'arvores', u: -124, v: 4, w: 14, d: 60, n: 16 }, { tipo: 'arvores', u: -130, v: -78, w: 28, d: 60, n: 30 }, { tipo: 'arvores', u: -104, v: 96, w: 60, d: 34, n: 44 }, { tipo: 'arvores', u: -124, v: 66, w: 26, d: 24, n: 14 }, { tipo: 'arvores', u: 130, v: 54, w: 32, d: 22, n: 18 }, { tipo: 'arvores', u: 134, v: 30, w: 14, d: 22, n: 6 }, { tipo: 'arvores', pts: [[-90, -80, 7], [-83, -86, 7], [-96, -78, 6], [105, -86, 7], [110, -90, 6], [-82, 54, 5], [146, -4, 6], [140, -18, 5], [58, -112, 3], [140, -95, 4], [148, -128, 4]] },
    { tipo: 'casas', u: -178, v: 0, nu: 2, nv: 13, passo: 15 }, { tipo: 'casas', u: 182, v: 0, nu: 2, nv: 13, passo: 15 }, { tipo: 'casas', u: 70, v: -152, nu: 9, nv: 2, passo: 15 }, { tipo: 'grama', u: -100, v: -150, w: 80, d: 28, cor: '#6a8a4c' }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, o portal da avenida, atrás do meio da ferradura; a casa 2, a passagem do
     canto leste, ao lado das cobertas; a visitante, a rua do sudeste, na rampa do fundo da direita. Pra sessão dos arredores */
  entradas: { rumo: 122.2, centro: [-22.324185, -49.097606], meioDoCampo: [-3, 6.7], pontos: [{ k: 'entrada', de: 'noroeste', u: 3, v: -94 }, { k: 'entrada', de: 'noroeste', u: 63, v: 55 }, { k: 'entrada', de: 'visitante', u: 118, v: 6 }] },
  jogo: { mandante1: [241, 267], mandante2: [273, 299], mandante3: [198, 220], visitante: [-13, 12], tunelMandante: 254, tunelVisitante: 0, folgaPM: 4,
          fracao: { mandante1: 0.5, mandante2: 0.5, mandante3: 0.6, visitante1: 0.6, visitante2: 0.6, visitante3: 0.6 },
          torcidas: { sangue_rubro: 'mandante1' } }
};
