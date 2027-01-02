/* ARENA CONDÁ (Chapecoense, Chapecó) — refeita em 26/12/2026 pelo satélite de perto (8 px/m) e pelas oito fotos da lista que o dono trouxe
   (uma de drone, duas de fora e cinco de dentro). O campo corre a 346,1 graus (a ficha tinha 0) e o meio dele cai em (1,7; -2,15) do
   contorno do mapa. No quadro o OESTE fica em cima e o NORTE à direita. Quatro arquibancadas retas, soltas nos cantos:
   · EM CIMA, a COBERTA: cadeira verde na metade de baixo; na de cima, o pano do meio branco com a estrela verde, dois verdes e, nas pontas,
     brancos; as escadas amarelas; as cabines de vidro no fundo, a laje clara de 17 m e, por trás, a parede INCLINADA pintada de verde;
   · EMBAIXO, a descoberta de degrau de cimento, a maior, com as faixas amarelas, as duas valas largas na frente, as duas bocas em cima
     delas e o túnel com o escudo;
   · À ESQUERDA, a descoberta mais baixa em cima do muro verde de salas, com as três saídas, a escada branca do telão e os painéis do alto;
   · À DIREITA, a de baixo do TELHADO VERDE novo, que é uma caixa de chapa em cima do prédio de quatro andares da rua, com o painel do meio
     e, na empena, o mural verde. O mural sai sem os rostos e os painéis do alto sem as marcas.
   ESTIMADO: as alturas; as cadeiras debaixo do telhado verde (só aparecem de lado). */
import { MURO as MURAR } from '../fachada.mjs';
import { PATIO, dentro } from '../medir.mjs';
const RAD = Math.PI / 180, A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360, R = (a, b) => ({ a, b, r: 0.5 });
const VD = '#2c7a52', VD2 = '#256b47', VE = '#1f5a3c', VC = '#3f9a6c', BR = '#e9ebe7', BR2 = '#dcdfda', AM = '#e6bd3c', AM2 = '#c9a22f', CIM = '#b4b3aa', CIM2 = '#a5a49b', MURO = '#1f7a4c', CHAPA = '#1fa862', PRETO = '#1b1d20', PISO = '#8c8078';
const TV = 49.1, TF = 70.4, T0 = -58.9, T1 = 50.3, LU = -61.8, LF = -85, LV0 = -40.1, LV1 = 48.3, BV = -40.7, BF = -71, B0 = -62, B1 = 55.3, RU = 57.4, RF = 81, RV0 = -41.4, RV1 = 49.1;
const TERRENO = PATIO([[A(RU, RV0) - 360, A(RU, RV1), 'u', RU], [A(T1, TV), A(T0, TV), 'v', TV], [A(LU, LV1), A(LU, LV0), 'u', LU], [A(B0, BV), A(B1, BV), 'v', BV]], [-66, 59, -44, 53]);
const DEG = { cor: CIM, cor2: CIM2, padrao: 'mosaico', mistura: 0.2, semCadeiras: true, espelhoPintado: true, reto: true, corredor: 0, vomitorios: false, passoFileira: 0.9, corMureta: MURO, corFachada: MURO, corLado: MURO };
const CAD = { cor: VD, cor2: VD2, padrao: 'mosaico', mistura: 0.3, reto: true, corredor: 0, vomitorios: false, passoFileira: 0.86, celula: 0.56, larguraEscada: 2.7, corEscada: AM, corEspelhoEscada: AM2, corMureta: MURO, corFachada: MURO, corLado: MURO };
/* ---- a coberta: o pano de cima do meio, branco com a estrela ---- */
const ESTRELA = Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.44 : 1; return [r * Math.cos(a), r * Math.sin(a)]; });
const coberta = (u, v, f) => { const alto = f > 0.5; if (!alto) return Math.abs(u + 2.9) < 2.5 ? AM : null; if (f < 0.54) return '#8a9a90';
  if (Math.abs(u + 13.9) < 1.1 || Math.abs(u - 6.4) < 1.1) return AM; if (u > -12.8 && u < 5.3) return dentro(ESTRELA, (u + 3.7) / 3.6, (f - 0.755) / 0.2) ? VE : BR; return u > 28.7 || u < -37.1 ? BR : null; };
const DIVT = [T1, 28.7, -37.1, T0];
const TOPO = DIVT.slice(0, -1).map((u, i) => ({ ...CAD, de: A(u, TV), ate: A(DIVT[i + 1], TV), dentro: R(90, TV), fora: R(90, TF), h: [1.2, 10.4], pintaEm: coberta, escadaNaBorda: true, corredorFrente: 0.6, paredeAtras: true, parapeito: 0.4, pisoPintado: true }));
/* ---- a da esquerda: as faixas amarelas, as três saídas ---- */
const SAIDA = (em, larg) => ({ em, larg, fileiras: 5, porta: 2.2, larguraPorta: larg - 1.2, corParede: BR, corBeira: '#f3f4f1', corPiso: '#9a988f' });
const FAIXA_L = [[45.6, 48.3], [32.1, 34.7, 0.24], [27.8, 30.6, 0, 0.24], [36.8, 38.8, 0, 0.24], [8.4, 11], [-3.2, -0.4], [-26.8, -24, 0.24], [-22.2, -20, 0, 0.24], [-30.8, -28, 0, 0.24], [-40.1, -37.8]];
const naFaixa = (L, x, f) => L.some(([a, b, f0 = 0, f1 = 1]) => x >= a && x <= b && f >= f0 && f <= f1) ? AM : null;
const DIVL = [LV1, 40, 27, 11, -3.4, -18, -32, LV0], VL = { 1: [33.7, 6], 3: [4.1, 9.4], 5: [-25, 5.8] };
const ESQUERDA = DIVL.slice(0, -1).map((v, i) => ({ ...DEG, de: A(LU, v), ate: A(LU, DIVL[i + 1]), dentro: R(-LU, 90), fora: R(-LF, 90), h: [3, 10.6], pintaEm: (u, w, f) => naFaixa(FAIXA_L, w, f), corredorFrente: 1.6, paredeAtras: true, parapeito: 2.7, ...(VL[i] ? { portoes: [SAIDA(A(LU, VL[i][0]), VL[i][1])] } : {}) }));
/* ---- a de baixo ---- */
const FAIXA_B = [[-62, -59.8], [-51.9, -49], [-32.9, -30.1], [-8.5, -5.9], [12.4, 14.9], [31.5, 34.2], [52.3, 55.3], [-43.8, -41.2, 0.44, 0.7], [23.2, 26, 0.44, 0.7]];
const DIVB = [B0, -49, -32.9, -20, -8, 12, 14.9, 31.4, 44, B1];
const VALA = (u, w) => ({ em: A(u, BV), larg: w, fileiras: 9, porta: 2.4, larguraPorta: w - 2, corParede: MURO, corBeira: '#f1f2ee', corPiso: '#a09d94' });
const BAIXO = DIVB.slice(0, -1).map((u, i) => ({ ...DEG, de: A(u, BV), ate: A(DIVB[i + 1], BV), dentro: R(90, -BV), fora: R(90, -BF), h: [1.7, 12.6], pintaEm: (x, v, f) => f < 0.085 ? '#c9c2b2' : naFaixa(FAIXA_B, x, f), corredorFrente: 2.4, paredeAtras: true, parapeito: 2.6,
  ...(i === 1 || i === 6 ? { portoes: [VALA(i === 1 ? -41 : 23.2, 14.6)], vomitorios: { angulos: [A(i === 1 ? -37 : 19, BV)], f: 0.46, larg: 7, fundo: 6.4, cor: '#23262a', corParapeito: BR } } : i === 3 ? { portoes: [{ em: A(-13.2, BV), larg: 7.4, fileiras: 6, porta: 2.4, larguraPorta: 5, corParede: MURO, corBeira: MURO, corPiso: '#5d5f5c' }] } : {}) }));
/* ---- a do telhado verde ---- */
const FAIXA_R = [[-41.4, -39.2], [-20.6, -18], [2.6, 5.2], [25.6, 28.2], [46.8, 49.1]], DIVR = [RV0, -19.3, 3.9, 26.9, RV1];
const DIREITA = DIVR.slice(0, -1).map((v, i) => ({ ...DEG, de: A(RU, v) - (v < 0 ? 360 : 0), ate: A(RU, DIVR[i + 1]) - (DIVR[i + 1] < 0 ? 360 : 0), dentro: R(RU, 90), fora: R(RF, 90), h: [1.7, 11.4], pintaEm: (u, w, f) => naFaixa(FAIXA_R, w, f), corredorFrente: 1.4, paredeAtras: true, parapeito: 2, vomitorios: i === 1 || i === 2 ? { em: [0.5], f: 0.36, larg: 6, fundo: 5, cor: '#23262a', corParapeito: BR } : false }));

/* ---- o prédio da rua: a caixa de chapa, os andares e o mural da empena ---- */
const PU = 91.3, PF = 82.4, RUA = (v, d, y0, y1, cor, sai = 0.15) => ({ u: PU + sai, v, w: 0.3, d, h: y1 - y0, y: y0, cor });
const PIL = Array.from({ length: 14 }, (_, i) => RV0 + 0.8 + (RV1 - RV0 - 1.6) * i / 13);
const ANDARES = [3.6, 6.9, 10.2, 13.2];
const PREDIO = [
  { u: (PU + PF) / 2, v: (RV0 + RV1) / 2, w: PU - PF, d: RV1 - RV0, h: 15.4, cor: '#dfe2de' },
  ...ANDARES.flatMap(y => [RUA((RV0 + RV1) / 2, RV1 - RV0, y - 0.4, y + 1.1, '#39444a', 0.1), RUA((RV0 + RV1) / 2, RV1 - RV0, y - 1.5, y - 0.6, VC, 0.12)]), ...PIL.map(v => RUA(v, 1.3, 0, 15.4, '#eef0ec', 0.5)),
  RUA(13.4, 7.6, 1.6, 15.4, '#f1f3ef', 0.8), RUA(5.6, 7.4, 1.6, 15.4, VD, 0.75), RUA(5.6, 5, 4.2, 12.6, VC, 0.9), RUA(-2.6, 8.4, 1.6, 15.4, '#f1f3ef', 0.8), { u: PU + 2, v: 3.9, w: 4, d: RV1 - RV0 - 2, h: 0.5, y: 3, cor: '#4d4a45' },
  /* a caixa de chapa verde: o fundo, as duas pontas e os frisos */
  { u: PU + 0.6, v: (RV0 + RV1) / 2, w: 0.5, d: RV1 - RV0 + 1, h: 7.6, y: 15.2, cor: '#17834b', cobertura: true }, ...[0, 1, 2, 3].map(k => ({ u: PU + 1, v: (RV0 + RV1) / 2, w: 0.5, d: RV1 - RV0 + 1.4, h: 0.4, y: 16.4 + k * 1.6, cor: '#12693c', cobertura: true })) ];
const EMPENA = (v, s) => { const p = (perfil, cor, e = 0.4) => ({ de: [PU, v + s * 0.1], ate: [PU - 1, v + s * 0.1], esp: e, cor, perfil }), bola = Array.from({ length: 18 }, (_, i) => [9.6 + 5.2 * Math.cos(i * Math.PI / 9), 8.4 + 5.2 * Math.sin(i * Math.PI / 9)]);
  return [p([[0, 0], [0, 15.2], [13, 15.2], [15, 13.6], [34, 3.4], [34, 0]], s > 0 ? '#5fbf98' : MURO), ...(s > 0 ? [p(bola, '#2f9a62', 0.6), p([[9.6, 3.2], [14.8, 8.4], [9.6, 13.6], [4.4, 8.4]], '#48ad7a', 0.7), p([[0, 1.6], [0, 4], [20, 4], [20, 1.6]], '#1f8a58', 0.75), p([[15.4, 14], [34, 4], [34, 3], [15, 13]], '#1f8a58', 0.7)] : [])]; };
const LADO_CAIXA = v => ({ de: [PU + 0.6, v], ate: [PU - 1, v], esp: 0.4, cor: CHAPA, perfil: [[0, 15.2], [0, 22.8], [15.4, 21], [15.4, 14.4]] });
const TRELICA = v => [[[60.8, 17.6], [76, 14.6]], [[60.8, 18.8], [76, 20.8]], [[64.6, 16.9], [68.4, 19.6]], [[68.4, 16.1], [68.4, 19.6]], [[68.4, 16.1], [72.2, 20.1]], [[64.6, 16.9], [64.6, 19.1]], [[72.2, 15.4], [72.2, 20.1]]].map(([[u0, h0], [u1, h1]]) => ({ de: [u0, v], ate: [u0 + 1, v], esp: 0.25, cor: VE, perfil: [[0, h0 - 0.14], [u1 - u0 + 0.01, h1 - 0.14], [u1 - u0 + 0.26, h1 + 0.14], [0, h0 + 0.14]] }));
const POSTE = (u, v) => { const g = Math.atan2(-v, -u), G = g / RAD, em = (x, z) => [u + Math.cos(g) * x - Math.sin(g) * z, v + Math.sin(g) * x + Math.cos(g) * z]; return [{ u, v, w: 1.1, d: 1.1, h: 34, redondo: true, cor: '#a9b0b1' }, { u, v, w: 3.4, d: 5.4, h: 0.3, y: 30.4, giro: G, cor: '#8f9698' }, ...[0, 1, 2, 3].flatMap(j => [-2, -1, 0, 1, 2].map(z => { const [a, b] = em(0.6, z * 1.15); return { u: a, v: b, w: 0.5, d: 0.9, h: 0.9, y: 31 + j * 1.3, giro: G, cor: '#e2e6e6' }; })), { u, v, w: 0.3, d: 6, h: 5.2, y: 31, giro: G, cor: '#8b9294' }]; };
const PAINEIS = (n, a, b, f) => Array.from({ length: n }, (_, i) => f(a + (b - a) * (i + 0.5) / n, Math.abs(b - a) / n - 0.7, i));

export default {
  id: 'estadio-arena-conda', nome: 'Arena Condá', clubes: ['chapecoense'], norte: 346.1, centro: [-27.104097, -52.60697], vazado: 0.36, folga: 18,
  chao: { cor: '#857d75' },
  campo: { corMargem: '#3f8450' },
  corMureta: MURO, corPiso: PISO, muro: { cor: MURO }, alambrado: { h: 2, cor: '#2f7a55', corTela: '#7fae97', opacidade: 0.18, corBase: '#2f7a55', limiar: 1 },
  aneis: [
    { dentro: { forma: 'raios', a: 56, b: 41, raios: Array.from({ length: 720 }, (_, i) => { const g = i * Math.PI / 360, c = Math.cos(g), s = Math.sin(g); return Math.round(Math.min(c > 1e-9 ? 55.8 / c : c < -1e-9 ? -57 / c : 1e9, s > 1e-9 ? 43.6 / s : s < -1e-9 ? -39.2 / s : 1e9) * 100) / 100; }) }, fora: TERRENO, trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: PISO }] },
    { dentro: R(58, 45), fora: R(90, 80), h: [1.7, 12], trechos: [
      ...DIREITA, { de: A(RU, RV1), ate: A(T1, TV), tipo: 'vazio' }, ...TOPO, { de: A(T0, TV), ate: A(LU, LV1), tipo: 'vazio' }, ...ESQUERDA, { de: A(LU, LV0), ate: A(B0, BV), tipo: 'vazio' }, ...BAIXO, { de: A(B1, BV), ate: A(RU, RV0), tipo: 'vazio' }] }
  ],
  fachada: { cor: MURO },
  laminas: [...EMPENA(RV1 + 0.4, 1), ...EMPENA(RV0 - 0.4, -1), LADO_CAIXA(RV1 + 0.6), LADO_CAIXA(RV0 - 0.6), ...Array.from({ length: 9 }, (_, i) => RV0 + (RV1 - RV0) * i / 8).flatMap(TRELICA),
    /* a empena da coberta, listrada de branco e verde, e os pilares da laje */
    ...[T0 - 0.3, T1 + 1.3].flatMap(u => Array.from({ length: 8 }, (_, i) => ({ de: [u, TV + 2 + i * 3.6], ate: [u, TV + 3 + i * 3.6], esp: 0.4, cor: i % 2 ? '#eef0ec' : MURO, perfil: [[0, 0], [0, Math.min(15, 2.4 + i * 1.7)], [3.6, Math.min(15, 4.1 + i * 1.7)], [3.6, 0]] })))],
  telhados: [
    /* a laje clara da coberta, com a testeira, e a parede inclinada de trás em panos verdes */
    { pontos: [[T0 - 0.6, 56], [T1 + 1.6, 56], [T1 + 1.6, 73.8], [T0 - 0.6, 73.8]], y: 15, h: 0.5, cor: '#cbc8c2', inclina: { de: [0, 73.8], ate: [0, 56], dh: 1.4 } }, { pontos: [[T0 - 0.4, 56.2], [T1 + 1.4, 56.2], [T1 + 1.4, 73.6], [T0 - 0.4, 73.6]], y: 14.9, h: 0.06, cor: '#3d5247', sombra: false, inclina: { de: [0, 73.8], ate: [0, 56], dh: 1.4 } },
    ...Array.from({ length: 12 }, (_, i) => { const L = (T1 - T0 + 2) / 12, a = T0 - 0.6 + L * i; return { pontos: [[a + 0.12, 73.8], [a + L - 0.12, 73.8], [a + L - 0.12, 82], [a + 0.12, 82]], y: 1.2, h: 0.4, cor: i % 3 === 1 ? '#6fb596' : '#5da687', cobertura: false, inclina: { de: [0, 82], ate: [0, 73.8], dh: 13.4 } }; }),
    /* o telhado verde: a chapa que desce pro campo e o forro escuro */
    { pontos: [[60.6, RV0 - 0.8], [PU + 0.9, RV0 - 0.8], [PU + 0.9, RV1 + 0.8], [60.6, RV1 + 0.8]], y: 18.9, h: 0.35, cor: CHAPA, inclina: { de: [60.6, 0], ate: [PU, 0], dh: 3.9 } }, { pontos: [[60.8, RV0], [PU, RV0], [PU, RV1], [60.8, RV1]], y: 18.75, h: 0.06, cor: '#2b3530', sombra: false, inclina: { de: [60.8, 0], ate: [PU, 0], dh: 3.8 } },
    /* a laje do túnel com o escudo, os galpões brancos de trás, a casa do canto de cima */
    { pontos: [[-17, -40.6], [-9.4, -40.6], [-9.4, -48.4], [-17, -48.4]], y: 2.5, h: 0.4, cor: '#5b8a76', cobertura: false, inclina: { de: [0, -40.6], ate: [0, -48.4], dh: 2 } }, ...[[2.7, '#e4ebe5'], [2.1, '#3f8a66'], [1, '#e4ebe5']].map(([r, cor], i) => ({ pontos: Array.from({ length: 20 }, (_, k) => [-13.2 + r * Math.cos(k * Math.PI / 10), -44.5 + r * Math.sin(k * Math.PI / 10)]), y: 2.95 + i * 0.05, h: 0.05, cor, cobertura: false, inclina: { de: [0, -40.6], ate: [0, -48.4], dh: 2 } })),
    { pontos: [[-64, -71.4], [-36, -71.4], [-36, -88], [-52, -88], [-52, -80.6], [-64, -80.6]], y: 0, h: 8, cor: '#e6e5e0', cobertura: false }, { pontos: [[-34, -71.4], [7.4, -71.4], [7.4, -86], [4, -88.6], [-34, -88.6]], y: 0, h: 8.6, cor: '#eceae6', cobertura: false }, { pontos: [[-90.6, 64], [-75.6, 64], [-75.6, 82], [-90.6, 82]], y: 0, h: 5, cor: '#d5d0c6', cobertura: false }
  ],
  blocos: [...PREDIO,
    /* A RUA (foto da rua, 08/2025): na rua do lado da visitante, o muro verde de pilaretes com o portão de chapa */
    ...MURAR([[-94.6, 40], [-94.6, -86]], 2.8, [[2.8, '#1e6b45']], { pilar: [7, '#195a3a'], portoes: [[-94.6, -52, 6, '#164e33', 2.9]] }),
    /* a coberta: a testeira verde, as cabines de vidro e os pilares */
    { u: (T0 + T1) / 2, v: 55.9, w: T1 - T0 + 2.4, d: 0.3, h: 0.9, y: 16, cor: MURO, cobertura: true }, { u: (T0 + T1) / 2, v: TF + 0.8, w: T1 - T0, d: 0.3, h: 5, y: 10.4, cor: VE }, ...[[-50, 9], [-32, 8], [-18, 9], [-3.7, 15], [12, 9], [26, 8], [41, 10]].map(([u, w]) => ({ u, v: TF + 0.55, w, d: 0.3, h: 1.7, y: 11.6, cor: '#8b999b' })), ...Array.from({ length: 10 }, (_, i) => ({ u: T0 + 1 + (T1 - T0 - 2) * i / 9, v: TF - 0.6, w: 0.4, d: 0.4, h: 5, y: 10.2, cor: VE })), { u: (T0 + T1) / 2, v: TV + 10.2, w: T1 - T0, d: 0.08, h: 0.8, y: 6.2, cor: '#cfd6d1' },
    /* os três bancos de reserva */
    ...[[-22, 15.4], [-2.7, 9], [15.2, 15.2]].flatMap(([u, w]) => [{ u, v: 42.6, w, d: 2.2, h: 0.2, y: 2.1, cor: '#e7ebea' }, { u, v: 43.6, w, d: 0.15, h: 2.1, cor: '#4b5a53' }]),
    /* a da esquerda: as janelas do muro verde, os painéis do alto sem marca, a escada branca e o telão */
    ...PAINEIS(12, -37, 46, (v, w, i) => ({ u: LU + 0.28, v, w: 0.2, d: w * 0.62, h: 1.1, y: 0.9, cor: i % 4 === 2 ? '#17603a' : '#2b3a3a' })), ...PAINEIS(10, LV0, LV1, (v, w, i) => ({ u: LF + 0.35, v, w: 0.3, d: w, h: 1.9, y: 11.1, cor: i % 4 === 3 ? '#e6e9e4' : '#3b4f3f' })), { u: LF - 0.2, v: (LV0 + LV1) / 2, w: 0.5, d: LV1 - LV0, h: 0.5, y: 13.1, cor: '#eef0ec' },
    ...[-4.4, -6].map(v => ({ u: (LU + LF) / 2 - 0.6, v, w: 21, d: 0.1, h: 0.12, y: 3.9, sobe: 7.6, cor: '#eef0ec' })), ...Array.from({ length: 12 }, (_, i) => ({ u: LU - 2 - i * 1.8, v: -5.2, w: 0.12, d: 1.7, h: 1.1, y: 3 + 7.6 * (i * 1.8 + 1.4) / 23.2, cor: '#e3e6e1' })), { u: LF - 0.6, v: -5, w: 0.8, d: 8.6, h: 5, y: 13.2, cor: PRETO }, ...[-9.6, -0.4].map(v => ({ u: LF - 0.6, v, w: 0.3, d: 0.3, h: 6.4, y: 13, cor: '#8f9698' })),
    /* a de baixo: os painéis do alto e as duas marquises das valas */
    ...PAINEIS(13, B0, B1, (u, w, i) => ({ u, v: BF + 0.35, w, d: 0.3, h: 1.9, y: 13, cor: i % 5 === 1 ? '#e6e9e4' : '#3b4f3f' })), { u: (B0 + B1) / 2, v: BF - 0.1, w: B1 - B0, d: 0.5, h: 0.4, y: 15, cor: '#eef0ec' }, ...[-41, 23.2].map(u => ({ u, v: -49.6, w: 14.4, d: 0.3, h: 1.1, y: 4.4, cor: '#eef0ec' })), { u: -23.4, v: -42.6, w: 7, d: 3, h: 1.6, y: 1.7, cor: '#8d9490' },
    ...POSTE(-86.6, 51.6), ...POSTE(56, 64.6), ...POSTE(-68.6, -64), ...POSTE(65.6, -67),
    /* a praça do chafariz */
    { u: 84.8, v: 66.8, w: 9.6, d: 9.6, h: 0.5, redondo: true, cor: '#c9c0b0' }, { u: 84.8, v: 66.8, w: 7.4, d: 7.4, h: 0.7, redondo: true, cor: '#2b3033' }, ...[[81, 79], [87.4, 79], [81, 75], [87.4, 75], [81.6, 60], [87.6, 60], [87, 56]].map(([u, v]) => ({ u, v, w: 2.6, d: 2.6, h: 0.12, y: 0.1, cor: '#5f9a55' }))
  ],
  vista: [0, 2, -30, -4, 6, 60, 66],
  entorno: [
    { tipo: 'ruas', cor: '#6d6a6b', lista: [[13, [[-190, 95], [190, 95]]], [13, [[102, -190], [102, 190]]], [13, [[-108, -190], [-108, 190]]]] },
    { tipo: 'piso', pts: [[75.6, 53], [90, 53], [90, 82], [75.6, 82]], padrao: 'liso', cor: '#b0a797' }, { tipo: 'piso', pts: [[52, 53], [74, 53], [74, 82], [54, 82]], padrao: 'liso', cor: '#5f5b57' },
    { tipo: 'arvores', pts: [[60, 78, 6], [66, 74, 5], ...Array.from({ length: 17 }, (_, i) => [-76 + i * 9.4, 91.4, 6 + (i % 3)]), [-98, 92, 6], [-94, -66, 5], [-84, -124, 8], [-86, -110, 7], [92, 90, 5]] },
    { tipo: 'estacionamento', u: 97.4, v: 10, w: 6, d: 120, cheio: 0.8, cor: '#7a7573' }, { tipo: 'estacionamento', u: -95, v: 0, w: 6, d: 90, cheio: 0.6, cor: '#5f5c5c' }, { tipo: 'estacionamento', u: -14, v: -116, w: 34, d: 44, cheio: 0.7, cor: '#8b7f76' },
    { tipo: 'predio', u: 56, v: 124, w: 62, d: 36, h: 10, cor: '#efeae0', cor2: '#e2ddd2' }, { tipo: 'predio', u: -60, v: -118, w: 34, d: 42, h: 9, cor: '#b28d6f', cor2: '#a17f63' }, { tipo: 'predio', u: 56, v: -112, w: 56, d: 48, h: 14, cor: '#c9c7c2', cor2: '#7d8286' },
    { tipo: 'predios', lista: [[-136, 100, 26, 26, 0, 52], [-134, 124, 22, 18, 0, 38], [150, 118, 30, 24, 0, 60], [148, 70, 26, 22, 0, 18], [-140, 60, 28, 20, 0, 24]] }, { tipo: 'casas', u: 142, v: 10, nu: 3, nv: 5, passo: 14 }, { tipo: 'casas', u: 142, v: -90, nu: 3, nv: 5, passo: 14 }, { tipo: 'casas', u: -140, v: -20, nu: 3, nv: 7, passo: 14 }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, o prédio do telhado verde, na rua; a casa 2, o vão do canto de
     cima, da coberta; a visitante, o vão do canto de baixo à esquerda. Pra sessão dos arredores */
  entradas: { rumo: 346.1, centro: [-27.104097, -52.60697], meioDoCampo: [1.7, -2.15], pontos: [{ k: 'entrada', de: 'chapecoense', u: 95, v: 5 }, { k: 'entrada', de: 'chapecoense', u: 66, v: 80 }, { k: 'entrada', de: 'visitante', u: -90, v: -52 }] },
  /* a Jovem Chape no fundo da esquerda; a visitante na ponta direita da de baixo (escolhas minhas, sem fonte); as outras da casa na de baixo e
     na coberta */
  jogo: { mandante1: [164, 194], mandante2: [245, 272], mandante3: [80, 108], visitante: [301, 321], tunelMandante: 178, tunelVisitante: 310, folgaPM: 4,
          fracao: { mandante1: 0.6, mandante2: 0.6, mandante3: 0.6, visitante1: 0.6, visitante2: 0.6, visitante3: 0.6 },
          torcidas: { jovem_chape: 'mandante1' } }
};
