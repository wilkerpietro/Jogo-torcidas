/* CANINDÉ (Estádio Doutor Oswaldo Teixeira Duarte — Portuguesa, São Paulo) — refeito em 25/12/2026 pelas fotos da lista e pelo
   satélite de perto (8 px/m, nítido e quase a prumo), medido ponto a ponto. O rumo do campo, pelas linhas do gramado, é 334,8 graus (a
   ficha tinha 335,9) e o meio dele, -23,5205222, -46,6187044. No quadro o OESTE (a coberta) fica em cima e o NORTE à direita; a
   Marginal Tietê passa embaixo à direita.
   · DUAS MEIAS-LUAS de cadeira, uma na frente de cada lateral, com a frente quase reta: na de cima, verde à direita e vermelha à
     esquerda; na de baixo, verde no meio e vermelho-escura nas pontas;
   · atrás delas UM CORREDOR AMARELO SÓ, que dá a volta inteira (atrás dos gols ele é a frente da arquibancada);
   · atrás do corredor, A FAIXA de degrau pintado de 10 m, também de volta inteira, em panos verdes e vermelhos com as escadas
     amarelas nas divisas e as bocas na frente;
   · no oeste, outro corredor amarelo e O LANCE ALTO, com o LUSA nas cadeiras (o S verde no vermelho, o U e o A vermelhos no verde), que
     passa do telhado nas duas pontas: degrau verde na da esquerda, cadeira vermelha na da direita;
   · O TELHADO de concreto em 14 panos (não 13), com a viga aparecendo entre um e outro;
   · AS QUATRO TORRES de concreto em L, de braço virado pro campo, com as listras da Portuguesa.
   ESTIMADO: as alturas; as divisas das letras (a foto de dentro dá as duas do meio; o telhado esconde as outras); o que há debaixo da
   arquibancada do lado da Marginal. AS TORCIDAS (escolha minha): a Leões da Fabulosa no meio da faixa do leste, a visitante atrás do gol
   do norte. */
import { EMVOLTA } from '../fachada.mjs';
import { CURVA, noAng, RAIO, entre } from '../medir.mjs';
const RAD = Math.PI / 180, A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
const VM = '#c8463c', VM2 = '#bb3f36', VD = '#3f8467', VD2 = '#38785d', VMC = '#d65b4b', VMC2 = '#ca5243', VDC = '#4f9d72', VDC2 = '#469166', VME = '#87433f', VME2 = '#793a37', VDE = '#5b8a70', VDE2 = '#507d64', AM = '#d6ab57', AM2 = '#c79d4c', CONC = '#b9b0a0';
const FR = CURVA([[68, 0], [67, 13], [64, 25], [58.6, 35], [51, 43.2], [40, 44.2], [28, 45.2], [20, 47.2], [10, 48.6], [0, 48.9], [-10, 48.4], [-20, 46.8], [-28, 44.8], [-40, 44.2], [-50, 43], [-57, 35.4], [-63, 25], [-67, 13], [-68.4, 0], [-67.4, -13], [-64, -24], [-58, -33.6], [-50.6, -42.4], [-40, -43.4], [-28, -43.8], [-19, -46.6], [-9, -48], [0, -48.3], [9, -47.8], [19, -46.4], [27, -43.8], [40, -43.4], [51, -43], [58, -35.4], [64, -24.6], [67, -13]], 68, 48);
const CI = CURVA([[68.2, 0], [67.2, 13], [64.2, 25.2], [58.8, 35.2], [52.4, 43.4], [44, 48.6], [34, 54], [20, 58.7], [10, 60.2], [0, 60.6], [-10, 60.2], [-22, 58], [-34, 53.6], [-44, 48.4], [-52, 43.2], [-57.2, 35.6], [-63.2, 25.2], [-67.2, 13], [-68.6, 0], [-67.6, -13], [-64.2, -24.2], [-58.2, -33.8], [-51, -42.8], [-40, -50.6], [-28, -56.2], [-14, -59.4], [0, -60.2], [14, -59.2], [28, -56], [40, -50.2], [52, -43.2], [58.2, -35.6], [64.2, -24.8], [67.2, -13]], 68, 60);
const CO = CURVA([[70.8, 0], [69.8, 13.6], [66.8, 26.4], [61.6, 37], [55, 45], [45.6, 51], [35, 56.4], [20.8, 61.4], [10, 63], [0, 63.4], [-10, 63], [-22.6, 60.8], [-35, 56.2], [-45.6, 50.8], [-54.6, 44.8], [-60, 37], [-66, 26.2], [-70, 13.6], [-71.4, 0], [-70.4, -13.4], [-67, -25.2], [-61, -35.4], [-53.6, -44.6], [-41.4, -53.4], [-29, -59], [-14.6, -62.4], [0, -63.2], [14.6, -62.2], [29, -58.8], [41.4, -53], [54.6, -44.8], [61, -37], [66.8, -25.8], [69.8, -13.4]], 71, 63);
const O = CURVA([[82, 0], [80.6, 16], [76.6, 29], [71, 39], [63.6, 48.6], [53, 57.6], [40, 65], [22, 71], [0, 73.4], [-22, 70.8], [-40, 64.6], [-52, 56.6], [-61, 47], [-70, 33.4], [-76.4, 20.4], [-79.8, 8], [-80.6, 0], [-79, -13], [-75, -27], [-68, -38.6], [-60, -48], [-50, -56.8], [-40, -63], [-30, -67.4], [-18, -70.6], [0, -72.2], [18, -70.4], [34, -66.4], [50, -58.6], [62, -49], [72, -36], [79, -19]], 82, 73);
const O2 = CURVA([[84, 0], [82.6, 16], [78, 30], [72.4, 40.2], [65, 50], [54.4, 59.2], [41, 66.8], [22.6, 73], [0, 75.4], [-22.6, 72.8], [-41, 66.4], [-53.4, 58.4], [-63, 48.6], [-72.4, 34.4], [-78.8, 20.8], [-82, 0], [-60, -60], [0, -80], [60, -60]], 84, 75);
const ALTO = CURVA([[101, 0], [98, 30], [92, 45], [86, 54], [78, 62], [69, 69.6], [58, 76.4], [46, 82], [26, 87.6], [0, 89.6], [-26, 87], [-44, 81], [-58, 73.6], [-70, 63.6], [-80, 51.6], [-87, 38], [-91.6, 24.6], [-95, 0], [-60, -60], [0, -80], [60, -60]], 100, 90);
const DG = (de, ate, c1, c2, mais) => ({ de, ate, cor: c1, cor2: c2, padrao: 'mosaico', mistura: 0.28, semCadeiras: true, espelhoPintado: true, corredor: 0, escadaNaBorda: true, larguraEscada: 1.5, corEscada: AM, corEspelhoEscada: AM2, vomitorios: false, ...mais });
const CD = (de, ate, c1, c2, mais) => ({ de, ate, cor: c1, cor2: c2, padrao: 'mosaico', mistura: 0.3, pisoPintado: true, corredor: 0, escadaNaBorda: true, larguraEscada: 1.5, corEscada: AM, corEspelhoEscada: AM2, vomitorios: false, ...mais });
const BOCA = (de, ate, angs) => ({ vomitorios: { f: 0.06, larg: 4, fundo: 3, em: angs.map(a => (a - de) / (ate - de)), cor: '#2b2622', corParapeito: AM } });
/* a faixa em panos: [ângulo da divisa, as duas cores, os ângulos das bocas] */
const PANOS_F = [[28.2, VME, VME2, [35.4]], [39.6, VDC, VDC2, [70]], [90, VMC, VMC2, [110.6]], [141.4, VDC, VDC2, [144.6]], [165.2, VMC, VMC2, []], [209.4, VDC, VDC2, [215.6]], [243.8, VMC, VMC2, [250]], [285.6, VDC, VDC2, [291.6]], [321.4, VMC, VMC2, [325]], [360, VDC, VDC2, []], [388.2]];
const FAIXA = PANOS_F.slice(0, -1).flatMap(([de, c1, c2, bs], i) => { const ate = PANOS_F[i + 1][0], corte = de === 39.6 ? [de, 50, 78, ate] : de === 90 ? [de, 102, 130, ate] : [de, ate];
  return corte.slice(0, -1).map((d, k) => { const a = corte[k + 1], b = bs.filter(x => x > d && x < a); return DG(d, a, c1, c2, b.length ? BOCA(d, a, b) : {}); }); });
const [W0, W1, L0, L1] = [45.4, 134.6, 225.6, 314.6], ALT = 3.2;
const LUA = { h: [0.8, ALT], corredorFrente: 0.8, corMureta: '#7d6f62', escadaNaBorda: true };
const CORR = (de, ate) => DG(de, ate, AM, AM, { h: [ALT, ALT + 0.1], dentro: CI, corredorFrente: 0, nFileiras: 2, escadaNaBorda: false, corMureta: '#8b8174' });
const PISO = (de, ate, alt, mais) => ({ de, ate, tipo: 'passagem', alt, cor: AM, semParede: true, ...mais });
const FINO = { passoFileira: 0.48, celula: 0.42 };
const LETRA = (de, ate, c, c2, texto, corTexto, b) => CD(de, ate, c, c2, { ...FINO, texto, corTexto, textoLargura: 0.56, textoAltura: 0.66, textoMeio: 0.48, ...(b ? BOCA(de, ate, b) : {}) });
const P0 = 29, P1 = 165.4, T0 = 37.2, T1 = 139.6;

/* O TELHADO: os 14 panos, das divisas medidas (a beira de dentro e a de fora de cada viga) */
const VIGA = [[[65, 49.5], [79, 63.5]], [[58, 56], [70, 72]], [[51, 60.6], [60, 78.6]], [[42, 65], [48.6, 84.6]], [[33, 68], [37.5, 88.4]], [[23.5, 70], [26, 91]], [[14, 71], [14.5, 92.2]], [[3, 71.5], [3, 92.8]], [[-7.6, 71], [-9, 92.2]], [[-17, 70], [-20.5, 90.8]], [[-26.6, 67.6], [-31.5, 88]], [[-36, 64.5], [-42.6, 84.2]], [[-44, 60], [-54, 78.2]], [[-52, 55], [-63.5, 71.6]], [[-58.5, 48.5], [-73.5, 63.4]]];
const mix = ([a, b], f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
const PANOS = VIGA.slice(0, -1).flatMap((p, i) => { const q = VIGA[i + 1], y = 21.6 + (i % 2) * 0.25, t = i >= 3 && i <= 10 ? 0.7 : 1, meio = f => { const a = mix(p, f), b = mix(q, f); return [a, [a[0] + (b[0] - a[0]) * 0.96, a[1] + (b[1] - a[1]) * 0.96]]; }, inclina = { de: mix(p, 0), ate: mix(p, 1), dh: -1.2 };
  const [a, b] = meio(0), [c, d] = meio(t), [e, f] = meio(1); return [{ pontos: [a, b, d, c], y, h: 0.5, cor: i % 2 ? '#b5a68f' : '#c0b199', inclina }, ...(t < 1 ? [{ pontos: [c, d, f, e], y: y + 0.05, h: 0.5, cor: '#cfd2cf', inclina }] : [])]; });
const VIGAS = VIGA.map(([a, b]) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); return { u: (a[0] + b[0]) / 2, v: (a[1] + b[1]) / 2, w: L + 0.8, d: 0.7, h: 1.5, y: 21, giro: Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD, cor: '#a89c88', cobertura: true }; });
/* AS TORRES em L: o pilar, o braço que sobe pro lado do campo e o quadro de luz na ponta; as listras e o escudo nas faces largas */
const TORRE = (u, v, au, av) => { const L = Math.hypot(au - u, av - v), dx = (au - u) / L, dy = (av - v) / L, giro = Math.atan2(dy, dx) / RAD, em = (x, z) => [u + dx * x - dy * z, v + dy * x + dx * z];
  const face = (x0, x1, y0, y1, cor, s) => { const [a, b] = em((x0 + x1) / 2, s * 1.78); return { u: a, v: b, w: x1 - x0, d: 0.08, h: y1 - y0, y: y0, giro, cor }; };
  return { lamina: { de: [u, v], ate: em(1, 0), esp: 3.4, cor: '#b5ab9b', perfil: [[0, 0], [6, 0], [6, 26], [12.4, 34], [12.4, 39.6], [11, 39.6], [6, 34], [6, 37], [0, 37]] },
    blocos: [...[-1, 1].flatMap(s => [face(0.9, 1.9, 6, 37, '#3f7f5f', s), face(2.1, 3.1, 6, 37, '#b6443d', s), face(0.7, 3.7, 25, 29.4, '#f0eee8', s), face(1.9, 2.5, 25.6, 28.8, '#b6443d', s * 1.02), face(1.2, 3.2, 27, 27.6, '#b6443d', s * 1.02)]),
      ...[0, 1, 2, 3].flatMap(j => [-1.2, 0, 1.2].map(z => { const [a, b] = em(12.6, z); return { u: a, v: b, w: 0.3, d: 0.9, h: 1, y: 34.6 + j * 1.25, giro, cor: '#e3e7e8' }; }))] }; };
const TORRES = [TORRE(-31, -98, -20, -60), TORRE(37, -99, 26, -60), TORRE(-53.6, 87, -40, 50), TORRE(58.6, 86, 40, 46)];
/* as costelas de concreto: debaixo da faixa (a volta) e do lance alto (o oeste) */
const COSTELA = (c0, c1, a, h0, h1, cor) => { const p = noAng(c0, a), q = noAng(c1, a), L = Math.hypot(q[0] - p[0], q[1] - p[1]); return { de: p, ate: q, esp: 0.6, cor, perfil: [[L * 0.45, 0], [L * 0.45 + 1.2, 0], [L - 0.1, h1 - 1.6], [L - 0.1, h1 - 0.9], [0.2, h0 - 0.9], [L * 0.45, h0 - 1.2]] }; };
const COSTELAS = [...Array.from({ length: 38 }, (_, i) => 170 + i * 5.8).map(a => COSTELA(CO, O, a, 3.8, 8, '#b1a898')), ...Array.from({ length: 24 }, (_, i) => 31 + i * 5.8).map(a => COSTELA(O2, ALTO, a, 8.8, 16.2, '#a69c8b'))];
const banco = (u, w) => [{ u, v: 41.4, w, d: 3.4, h: 0.3, y: 2, cor: '#cf3f38' }, { u, v: 43, w, d: 0.2, h: 2, cor: '#7c2f2c' }];

export default {
  id: 'estadio-caninde', nome: 'Canindé', clubes: ['portuguesa'], norte: 334.8, vazado: 0.38, folga: 14,
  chao: { cor: '#9a9285' },
  campo: { corMargem: '#6f9a5a' },
  corMureta: '#a59a89', corPiso: AM, alambrado: false, muro: { cor: '#b1a898' },
  aneis: [
    /* as duas meias-luas e, no resto da volta, o corredor (atrás dos gols, ele é a frente) */
    { dentro: FR, fora: CI, h: [0.8, ALT], trechos: [
      CD(W0, 58, VDE, VDE2, { ...LUA, escadaNaBorda: false }), CD(58, 67.2, VDE, VDE2, LUA), CD(67.2, 90, VD, VD2, LUA), CD(90, 113.6, VM, VM2, LUA), CD(113.6, 123, VME, VME2, LUA), CD(123, W1, VME, VME2, LUA), PISO(W1, L0, ALT),
      CD(L0, 237, VME, VME2, { ...LUA, escadaNaBorda: false }), CD(237, 247.4, VME, VME2, LUA), CD(247.4, 270, VDE, VDE2, LUA), CD(270, 292.4, VDE, VDE2, LUA), CD(292.4, 303, VME, VME2, LUA), CD(303, L1, VME, VME2, LUA), PISO(L1, W0 + 360, ALT)] },
    { dentro: CI, fora: CO, h: [ALT, ALT], trechos: [PISO(W0, W1, ALT), CORR(W1, L0), PISO(L0, L1, ALT), CORR(L1, W0 + 360)] },
    /* a faixa, a volta inteira */
    { dentro: CO, fora: O, h: [3.8, 8], corredorFrente: 0.4, passoFileira: 0.8, muretaAlt: 0.15, corMureta: '#8b8174', frenteDe: 3, fundoLaje: { esp: 0.8, cor: '#9c9384' }, trechos: FAIXA.map(t => ({ ...t, ...(t.de >= 165 && t.ate <= 389 ? { paredeAtras: true, paredeDe: 6.8, parapeito: 1.9, corFachada: '#b1a898' } : {}) })) },
    /* o corredor e o lance alto do oeste */
    { dentro: O, fora: O2, h: [8, 8], trechos: [PISO(P0, P1, 8), { de: P1, ate: P0 + 360, tipo: 'vazio' }] },
    { dentro: O2, fora: ALTO, h: [8.8, 16.2], corredorFrente: 0.8, muretaAlt: 0.2, frenteDe: 7.4, corMureta: '#8b8174', fundoLaje: { esp: 0.9, cor: '#8f8677' }, trechos: [
      CD(P0, T0, VM, VM2, { escadaNaBorda: false }), CD(T0, 55, VM, VM2), CD(55, 73, VM, VM2, BOCA(55, 73, [57])), LETRA(73, 88, VD, VD2, 'A', '#e2564a', [80]), LETRA(88, 103, VM, VM2, 'S', '#4fa57f'), LETRA(103, 120, VD, VD2, 'U', '#e2564a', [104.8]), LETRA(120, T1, VM, VM2, 'L', '#4fa57f', [130]),
      DG(T1, P1, VDC, VDC2, BOCA(T1, P1, [163.4])), { de: P1, ate: P0 + 360, tipo: 'vazio' }].map(t => t.tipo ? t : { ...t, paredeAtras: true, paredeDe: 15, parapeito: t.de >= T0 && t.ate <= T1 ? 4.2 : 1.6, corFachada: '#9b9182', corLado: '#a69c8b', ...(t.de >= T0 && t.ate <= T1 ? { faixasFundo: [[17.2, '#8f8677'], [19.2, '#3a4454'], [40, '#d9d6cd']], montantes: { cada: 5, cor: '#c9c4b8', larg: 0.4 } } : {}) }) }
  ],
  fachada: { cor: '#b1a898', galerias: [{ de: 32, ate: 163, passo: 2, dentro: entre(O2, ALTO, 0.1, 86, 77), fora: entre(O2, ALTO, 0.62, 94, 84), pisos: [4.2, 8], esp: 0.5, guarda: 1.1, cor: '#d9d5cb', corPiso: '#9b9182', corFundo: '#6b6459', topo: 8.6 }] },
  laminas: [...COSTELAS, ...TORRES.map(t => t.lamina)],
  telhados: [...PANOS,
    /* as salas do lado da Marginal, entre a arquibancada e o muro vermelho */
    { pontos: [[82.6, 24], [86.4, 25], [89.4, 12], [88.8, -10], [85.6, -24], [79, -37], [71, -50], [67, -47], [74, -36], [80.4, -20], [83, 0]], y: 0, h: 3.6, cor: '#8f8a80', cobertura: false }],
  blocos: [
    /* A RUA (fotos da rua, 2012 e 2026): o lado do clube é fechado por um tapume de chapa em gomos verdes e vermelhos, com o portão cinza; em cima da arquibancada, a fila de
       placas lisas, de várias cores */
    ...EMVOLTA(O, 166, 252, 3.6, 7, (i, L, giro, u, v) => ({ u, v, w: L + 0.05, d: 0.3, h: Math.abs(i - 9) < 2 ? 3.4 : 3, giro, cor: Math.abs(i - 9) < 2 ? '#8b979b' : Math.floor(i / 2) % 2 ? '#1f6b3f' : '#b5342f', casco: false, arredores: false })),
    ...EMVOLTA(O, 168, 214, 6, 0.2, (i, L, giro, u, v) => ({ u, v, w: L - 0.2, d: 0.3, h: 2.6, y: 9.6, giro, cor: ['#a8322d', '#e5e2d6', '#1b2440', '#1f3f8a', '#27508f', '#5b3a7a'][i % 6] })),
    ...TORRES.flatMap(t => t.blocos), ...VIGAS, ...banco(-12, 13), ...banco(12.6, 13), ...banco(-0.4, 3),
    /* o letreiro em cima da beira do telhado */
    { u: -1.6, v: 71.6, w: 0.3, d: 34, h: 1.3, y: 23, giro: -90, cor: '#a89c88', texto: 'ESTÁDIO DR. OSWALDO TEIXEIRA DUARTE', textoFace: true, corTexto: '#f4f2ec', textoAltura: 0.8, textoLargura: 0.96, cobertura: true },
    /* o muro vermelho das salas, do lado da Marginal, e a parte branca de janelas em fita */
    ...[[[86.6, 25], [89.6, 12]], [[89.6, 12], [89, -10]], [[89, -10], [85.8, -24]], [[85.8, -24], [79.2, -37.2]]].map(([p, q]) => ({ u: (p[0] + q[0]) / 2, v: (p[1] + q[1]) / 2, w: Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.2, d: 0.4, h: 5.4, giro: Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD, cor: '#cf5148' })),
    { u: 75, v: -43.8, w: 15.6, d: 0.5, h: 4.4, giro: 57, cor: '#e3e1da' }, { u: 75.3, v: -44, w: 14, d: 0.5, h: 0.7, y: 2.7, giro: 57, cor: '#4b4d50' },
    /* o escudo no chão, atrás do gol da esquerda, e o placar do canto da direita */
    { u: -65.4, v: 0, w: 4.4, d: 3.8, h: 0.12, y: 0.1, cor: '#f1efe8' }, { u: -65.4, v: 0, w: 3, d: 0.7, h: 0.14, y: 0.12, cor: '#b6443d' }, { u: -65.4, v: 0, w: 0.7, d: 2.4, h: 0.14, y: 0.12, cor: '#b6443d' },
    { u: 80, v: -14, w: 0.8, d: 11, h: 4.6, y: 9.6, cor: '#17181b', giro: -10 }, ...[-18, -10].map(v => ({ u: 80, v, w: 0.4, d: 0.4, h: 9.8, cor: '#5b5f63' }))
  ],
  vista: [-40, 2.4, 20, 26, 5, -50, 66],
  entorno: [
    { tipo: 'ruas', cor: '#6d747c', lista: [[42, [[60, -190], [94, -86], [128, -20], [152, 60], [176, 170]]]] }, { tipo: 'ruas', cor: '#8d8578', lista: [[9, [[-98, 60], [-104, 10], [-92, -36], [-62, -66], [-20, -84], [30, -84], [66, -66]]], [8, [[-104, 10], [-150, -50]]]] }, { tipo: 'agua', u: 196, v: -110, w: 60, d: 200 },
    { tipo: 'cupula', u: 114, v: 128, r: 36, h: 9, cor: '#cbbfa8', cor2: '#c9bb4f' }, { tipo: 'cupula', u: 48, v: 111, r: 15, h: 4, cor: '#bfae90', cor2: '#a99b82' }, { tipo: 'predio', u: 95, v: 78, w: 18, d: 26, h: 7, giro: -14, cor: '#e9eaea', cor2: '#dcdedf' },
    { tipo: 'predio', u: -152, v: 32, w: 84, d: 44, h: 10, giro: -38, cor: '#dedfdd', cor2: '#cfd1cf' }, { tipo: 'predio', u: -110, v: 84, w: 24, d: 52, h: 9, giro: 32, cor: '#77796f', cor2: '#6c6e66' }, { tipo: 'predios', lista: [[-140, -76, 40, 16, -38, 22], [-150, -112, 40, 18, -38, 22], [-110, -120, 30, 14, -38, 22]] },
    { tipo: 'arvores', pts: [[-122, -30, 11], [-100, -66, 10], [-86, -88, 7], [-66, -84, 9], [-70, -108, 9], [-40, -112, 10], [-14, -110, 9], [10, -108, 9], [18, -92, 8], [-60, 104, 9], [-30, 98, 8], [0, 102, 9], [16, 106, 10], [34, 100, 7], [60, 100, 8], [108, 62, 8], [104, 46, 9], [112, 34, 7], [96, 36, 6], [130, 76, 7], [120, 90, 6], [-86, 66, 5], [-52, 92, 6], [150, 110, 7], [-90, 92, 6]] },
    { tipo: 'estacionamento', u: 100, v: 2, w: 18, d: 22, cheio: 0.8, cor: '#a59a86' }, { tipo: 'estacionamento', u: 44, v: -78, w: 28, d: 12, cheio: 0.6, cor: '#a59a86' }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, pelo pátio da esquerda (o lado da rua do clube); a casa 2, pelo
     pátio de baixo, na Marginal; a visitante, no estacionamento da direita, também na Marginal. Pra sessão dos arredores */
  entradas: { rumo: 334.8, centro: [-23.5205222, -46.6187044], pontos: [{ k: 'entrada', de: 'portuguesa', u: -92, v: -16 }, { k: 'entrada', de: 'portuguesa', u: 40, v: -74 }, { k: 'entrada', de: 'visitante', u: 93, v: 16 }] },
  jogo: { mandante1: [248, 284], mandante2: [168, 206], mandante3: [56, 88], visitante: [-28, -2], tunelMandante: 250, tunelVisitante: -15, folgaPM: 4,
          fracao: { mandante1: 0.82, mandante2: 0.62, mandante3: 0.48, visitante1: 0.62, visitante2: 0.62, visitante3: 0.62 },
          torcidas: { leoes_da_fabulosa: 'mandante1' } }
};
