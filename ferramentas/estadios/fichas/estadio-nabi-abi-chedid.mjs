/* NABI ABI CHEDID (Bragantino, Bragança Paulista) — o estádio ANTIGO, demolido depois de 2023 pra dar lugar à obra do novo. Refeito em
   26/12/2026 pela imagem de satélite de arquivo de 2023 (Esri Wayback, 4 px/m de verdade, com ele de pé) e pelas nove fotos da lista que o
   dono trouxe (oito de 2019). O meio do campo cai em (8,2; -0,3) do contorno do mapa. O alto aparece na imagem 0,3 m pra cima do quadro
   por metro de altura. No quadro o SUDOESTE (a principal) fica em cima e o NOROESTE à direita.
   · EM CIMA, a PRINCIPAL coberta, toda debaixo da telha: da esquerda pra direita do quadro, o pano vermelho, as cadeiras pretas e brancas
     do meio e o amarelo, com as escadas amarelas; atrás, a parede branca e as cabines. À direita dela, sem telhado, o pano AZUL;
   · À DIREITA, a METÁLICA de listras: pano branco e pano escuro, em pé, em cima do muro amarelo, com a faixa vermelha no alto;
   · À ESQUERDA, a VERDE (a visitante: o portão está na foto), de cadeira verde, com as escadas amarelas, a mureta que a parte em duas e o
     muro branco do alto; ela dobra a quina até a principal. Entre ela e o gramado, o pátio;
   · EMBAIXO, a metálica baixa e estreita, em cima do muro de pedra da rua.
   · A FACHADA: na rua de cima, o vão de concreto da entrada com o leão, a parede branca e a faixa laranja; nas costas da verde, o prédio de
     tijolo com as janelas e o portão da visitante.
   ESTIMADO: as alturas. As propagandas não entram: as faixas ficam lisas. */
import { PATIO } from '../medir.mjs';
const RAD = Math.PI / 180, A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360, R = (a, b) => ({ a, b, r: 0.5 });
const BR = '#e9e8e2', BR2 = '#dcdad3', PT = '#2a2d32', AM = '#e2ae35', AM2 = '#c4932a', LAR = '#d98622', AZ = '#3f73b4', AZ2 = '#3868a6', VD = '#6aa553', VD2 = '#5f994a', VM = '#a5483d', VM2 = '#973f35', AMC = '#d8a93c', CIM = '#b9b3a6', TIJ = '#c07a52', CONC = '#a9a498';
const TV = 40, TF = 54, T0 = -78.6, TC = 39.8, T1 = 62, RU = 64.8, RF = 78, RV0 = -34.8, RV1 = 31.4, LU = -81.2, LF = -92.8, LV0 = -30.4, LV1 = 39.6, BV = -40, BF = -45, B0 = -48.6, B1 = 53.8;
const TERRENO = PATIO([[A(RU, RV0) - 360, A(RU, RV1), 'u', RU], [A(T1, TV), A(T0, TV), 'v', TV], [A(LU, LV1), A(LU, LV0), 'u', LU], [A(B0, BV), A(B1, BV), 'v', BV]], [LU, RU + 1, BV - 1.6, TV + 1]);
const CAD = { padrao: 'mosaico', reto: true, corredor: 0, vomitorios: false, passoFileira: 0.84, celula: 0.56, larguraEscada: 1.5, corEscada: AM, corEspelhoEscada: AM2, corLado: BR, corFachada: BR };
/* ---- a principal: da direita pra esquerda ---- */
const PANO = (u1, u0, cor, cor2, mais) => ({ ...CAD, de: A(u1, TV), ate: A(u0, TV), dentro: R(95, TV), fora: R(95, TF), h: [1.4, 9], cor, cor2, mistura: 0.25, escadaNaBorda: true, corredorFrente: 1.6, corMureta: PT, paredeAtras: true, parapeito: 1, ...mais });
const pretoBranco = (u, v, f) => { const k = Math.floor(f * 16); return k < 3 ? '#cfcbc0' : (Math.floor((u + 100) / 1.7) + k) % 2 ? BR : PT; };
const CONCP = { semCadeiras: true, espelhoPintado: true };
const PRINCIPAL = [PANO(T1, 55.4, AZ, AZ2, CONCP), PANO(55.4, 50.2, AZ, AZ2, { ...CONCP, corEscada: '#e6e6e1', corEspelhoEscada: '#d3d2cb', larguraEscada: 1 }), PANO(50.2, 42.6, AZ, AZ2, CONCP), PANO(42.6, TC, AMC, AM2, CONCP), PANO(TC, 24.6, AMC, AM2, CONCP), PANO(24.6, 11.4, AMC, AM2, CONCP), PANO(11.4, -4, BR, PT, { pintaEm: pretoBranco, corDegrau: '#cfcbc0' }), PANO(-4, -18.6, BR, PT, { pintaEm: pretoBranco, corDegrau: '#cfcbc0' }), PANO(-18.6, -35.6, BR, PT, { pintaEm: pretoBranco, corDegrau: '#cfcbc0' }), PANO(-35.6, -57, VM, VM2, CONCP), PANO(-57, T0, VM, VM2, CONCP)];
/* ---- a verde ---- */
const DIVL = [LV1, 30.6, 15.2, 5, -3.2, -10.8, -21.8, LV0];
const VERDE = DIVL.slice(0, -1).map((v, i) => ({ ...CAD, de: A(LU, v), ate: A(LU, DIVL[i + 1]), dentro: R(-LU, 90), fora: R(-LF, 90), h: [2.6, 9], cor: VD, cor2: VD2, mistura: 0.35, pisoPintado: true, escadaNaBorda: i > 0, ...(i === 2 || i === 5 ? { larguraEscada: 2.6 } : i === 4 ? { larguraEscada: 0.6, corEscada: BR, corEspelhoEscada: BR2 } : {}), corredorFrente: 1.2, corMureta: AM, paredeAtras: true, parapeito: 1.8, corFachada: CONC }));
/* a quina: os degraus que viram até a principal (só o desenho; não se anda ali) */
const QUINA = Array.from({ length: 13 }, (_, k) => { const u1 = LU - 0.89 * k, u0 = LU - 0.89 * (k + 1), topo = u => 40 + Math.min(14, 6 + 8 * Math.sqrt(Math.max(0, 1 - ((LU + 1 - u) / 12.8) ** 2))); return { pontos: [[u1, LV1], [u1, topo(u1)], [u0, topo(u0)], [u0, LV1]], y: 0, h: 2.8 + 6.2 * (k + 0.5) / 13, cor: k % 2 ? VD : '#679f50', cobertura: false }; });
/* ---- a metálica listrada: dez panos brancos de 3,4 m e, entre eles, os escuros ---- */
const BRANCOS = [26.9, 20.3, 13.3, 6.7, 0.35, -6.7, -13.4, -19.6, -26.3, -33];
const listra = (u, v) => { const k = BRANCOS.findIndex(c => Math.abs(v - c) < 1.75); return k >= 0 ? (k === 7 ? '#e3d3ac' : null) : Math.abs(v) < 13 && Math.floor(v / 6.7) % 2 ? '#3f5a45' : PT; };
const METAL = { semCadeiras: true, espelhoPintado: true, padrao: 'mosaico', mistura: 0.15, reto: true, corredor: 0, vomitorios: false, passoFileira: 0.72, celula: 0.4, corredorFrente: 0.8, corMureta: AM, corLado: '#9ba0a0', corFachada: '#8f9494' };
const DIREITA = [[RV0, 0], [0, RV1]].map(([a, b]) => ({ ...METAL, de: A(RU, a) - (a < 0 ? 360 : 0), ate: A(RU, b), dentro: R(RU, 90), fora: R(RF, 90), h: [2.4, 9.4], cor: BR, cor2: BR2, pintaEm: listra, paredeAtras: true, parapeito: 0.2 }));
/* ---- a de baixo ---- */
const EMBAIXO = [B0, -24, 2.4, 28, B1].slice(0, -1).map((u, i, l) => ({ ...METAL, de: A(u, BV), ate: A([B0, -24, 2.4, 28, B1][i + 1], BV), dentro: R(95, -BV), fora: R(95, -BF), h: [2, 5], cor: BR, cor2: BR2, pintaEm: x => Math.floor((x + 100) / 4.4) % 2 ? null : Math.floor((x + 100) / 8.8) % 3 === 1 ? '#3f5a45' : '#3a3d42', paredeAtras: true, parapeito: 1.8, corFachada: '#8f9494' }));

/* ---- a telha, a treliça e as cabines da principal ---- */
const TR0 = T0 - 0.6, TR1 = TC + 0.2, HT = 13.4;
const TESOURA = u => [[[0, 0], [13.4, 2.2]], [[0, 0.9], [13.4, 3.1]], ...[0, 1, 2, 3, 4].map(k => k % 2 ? [[k * 2.7, k * 0.44], [(k + 1) * 2.7, (k + 1) * 0.44 + 0.9]] : [[k * 2.7, k * 0.44 + 0.9], [(k + 1) * 2.7, (k + 1) * 0.44]])].map(([[a, ha], [b, hb]]) => ({ de: [u, TF], ate: [u, TF - 1], esp: 0.18, cor: '#50565a', perfil: [[a, HT - 1.5 + ha], [b, HT - 1.5 + hb], [b, HT - 1.35 + hb], [a, HT - 1.35 + ha]] }));
const TORRE4 = (u, v) => [0, 90, 180, 270].flatMap(q => { const g = q * RAD; return [{ u: u + Math.cos(g) * 0.9, v: v + Math.sin(g) * 0.9, w: 0.12, d: 1.8, h: 28, giro: q, xis: { n: 15, colunas: 1, esp: 0.12 }, cor: '#c9cccb' }]; }).concat((() => { const g = Math.atan2(-v, -u), G = g / RAD; return [0, 1, 2].flatMap(j => [-2, -1, 0, 1, 2].map(z => ({ u: u + Math.cos(g) * 1.1 - Math.sin(g) * z * 0.9, v: v + Math.sin(g) * 1.1 + Math.cos(g) * z * 0.9, w: 0.5, d: 0.8, h: 0.9, y: 27.6 + j * 1.4, giro: G, cor: '#e4e6e3' }))).concat([0, 1, 2].map(j => ({ u: u + Math.cos(g) * 0.7, v: v + Math.sin(g) * 0.7, w: 0.2, d: 5, h: 0.2, y: 27.4 + j * 1.4, giro: G, cor: '#9da2a2' }))); })());
const seq = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * (i + 0.5) / n);

export default {
  id: 'estadio-nabi-abi-chedid', nome: 'Nabi Abi Chedid', clubes: ['bragantino'], norte: 316.4, centro: [-22.965432, -46.536776], vazado: 0.36, folga: 18,
  chao: { cor: '#8a8178' },
  campo: { corMargem: '#46824a' },
  corMureta: AM, corPiso: '#b5a793', muro: { cor: CONC }, alambrado: { h: 1.6, cor: '#c9cbc8', corTela: '#b9bdba', opacidade: 0.2, corBase: PT, limiar: 1 },
  aneis: [
    { dentro: { forma: 'raios', a: 61, b: 39, raios: Array.from({ length: 720 }, (_, i) => { const g = i * Math.PI / 360, c = Math.cos(g), s = Math.sin(g); return Math.round(Math.min(c > 1e-9 ? 61 / c : c < -1e-9 ? -67 / c : 1e9, s > 1e-9 ? 38.4 / s : s < -1e-9 ? -38.8 / s : 1e9) * 100) / 100; }) }, fora: TERRENO, trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#b5a793' }] },
    { dentro: R(66, 42), fora: R(95, 60), h: [1.4, 9], trechos: [
      ...DIREITA, { de: A(RU, RV1), ate: A(T1, TV), tipo: 'vazio' }, ...PRINCIPAL, { de: A(T0, TV), ate: A(LU, LV1), tipo: 'vazio' }, ...VERDE, { de: A(LU, LV0), ate: A(B0, BV), tipo: 'vazio' }, ...EMBAIXO, { de: A(B1, BV), ate: A(RU, RV0), tipo: 'vazio' }] }
  ],
  fachada: { cor: BR },
  laminas: [...seq(TR0, TR1, 20).flatMap(TESOURA),
    /* os pórticos de concreto debaixo do pano azul e o balanço da faixa laranja na rua */
    ...[41, 45.6, 50.2, 54.8, 59.4, 62].map(u => ({ de: [u, TF + 0.4], ate: [u, TF - 1], esp: 0.45, cor: CONC, perfil: [[0, 0], [0.9, 0], [0.9, 7.6], [13, 1.4], [13, 0.7], [0.9, 6.2], [0, 8.4]] })), ...seq(8, 62, 13).map(u => ({ de: [u, TF + 0.2], ate: [u, TF + 1], esp: 0.25, cor: BR, perfil: [[0, 6.4], [1.6, 8], [1.6, 10.4], [1.3, 10.4], [1.3, 8.2], [0, 6.9]] }))],
  telhados: [
    { pontos: [[TR0, TV - 0.6], [TR1, TV - 0.6], [TR1, TF + 1], [TR0, TF + 1]], y: HT, h: 0.3, cor: '#a9b3b5', inclina: { de: [0, TF + 1], ate: [0, TV - 0.6], dh: 1.8 } }, { pontos: [[-34, TV - 0.4], [6, TV - 0.4], [6, 51], [-34, 51]], y: HT + 0.75, h: 0.12, cor: '#ddd5c9', inclina: { de: [0, 51], ate: [0, TV - 0.4], dh: 1.3 } }, { pontos: [[TR0 + 0.2, TV - 0.4], [TR1 - 0.2, TV - 0.4], [TR1 - 0.2, TF + 0.8], [TR0 + 0.2, TF + 0.8]], y: HT - 0.1, h: 0.06, cor: '#34383b', sombra: false, inclina: { de: [0, TF + 1], ate: [0, TV - 0.6], dh: 1.8 } },
    ...QUINA,
    /* o toldo da entrada, o estrado verde do leão, o platô do canto de baixo à esquerda, o galpão branco da direita */
    { pontos: [[52, 54.6], [59, 54.6], [59, 58.4], [52, 58.4]], y: 3.4, h: 0.15, cor: '#7f97a8', cobertura: false, inclina: { de: [0, 58.4], ate: [0, 54.6], dh: 0.9 } }, { pontos: [[48, 55], [61, 55], [61, 59.6], [48, 59.6]], y: 0, h: 0.5, cor: '#2f7f62', cobertura: false },
    { pontos: [[-94, -31.4], [-72, -31.4], [-72, -44], [-94, -44]], y: 0, h: 2, cor: '#b9a27c', cobertura: false }, { pontos: [[82, -26], [100, -34], [96, -42], [80, -33]], y: 0, h: 5, cor: '#ecebe5', cobertura: false }
  ],
  blocos: [
    /* as cabines e a parede branca do fundo da principal */
    { u: (T0 + TC) / 2, v: TF - 0.1, w: TC - T0, d: 0.3, h: 3, y: 9, cor: BR }, { u: -14, v: TF - 0.35, w: 62, d: 0.3, h: 1.7, y: 10.4, cor: '#47545a' }, ...seq(-45, 17, 16).map(u => ({ u, v: TF - 0.5, w: 0.3, d: 0.3, h: 2.6, y: 10, cor: BR })),
    /* a rua de cima: a parede branca, a faixa laranja, o prédio das cabines com as janelas, o muro laranja e o leão */
    { u: (TC - 2 + 41) / 2 - 12, v: TF + 0.5, w: 24, d: 0.4, h: 9.6, cor: BR }, { u: 35, v: TF + 1.7, w: 54, d: 0.3, h: 2.2, y: 8, cor: LAR }, { u: (T0 + 16) / 2, v: TF + 0.6, w: 16 - T0, d: 0.5, h: 13.4, cor: '#d5d1c7' }, ...[4.6, 8, 11.2].map(y => ({ u: (T0 + 16) / 2, v: TF + 0.95, w: 14 - T0, d: 0.2, h: 1.3, y, cor: '#59646a' })), ...seq(T0, 16, 22).map(u => ({ u, v: TF + 1.05, w: 0.5, d: 0.3, h: 13.4, cor: BR2 })),
    ...[[44.6, 7], [28, 22], [62.4, 3]].map(([u, w]) => ({ u, v: TF + 1, w, d: 0.3, h: 2.8, cor: LAR })), { u: 55.4, v: TF + 0.7, w: 4, d: 0.4, h: 3.2, cor: '#2b2e33' }, ...[53, 57.8].map(u => ({ u, v: TF + 1, w: 0.8, d: 0.8, h: 3.4, cor: BR })),
    { u: 50.4, v: 57.6, w: 2.6, d: 1, h: 1, y: 0.9, cor: '#8a4f2c' }, { u: 49.2, v: 57.6, w: 1.1, d: 1.2, h: 1.3, y: 1.5, cor: '#7a4224' }, ...[49.5, 51.3].flatMap(u => [57.3, 57.9].map(v => ({ u, v, w: 0.3, d: 0.3, h: 0.6, y: 0.5, cor: '#7a4224' }))),
    /* as costas da verde: o prédio de tijolo na moldura de concreto, as janelas e o portão da visitante */
    { u: LF - 0.6, v: (LV0 + 46) / 2, w: 0.6, d: 46 - LV0, h: 3.6, cor: '#a8a59b' }, { u: LF - 0.5, v: (LV0 + 46) / 2, w: 0.5, d: 46 - LV0, h: 5.4, y: 3.6, cor: TIJ }, { u: LF - 0.6, v: (LV0 + 46) / 2, w: 0.6, d: 46 - LV0, h: 1.9, y: 9, cor: '#8f8d85' }, ...[3.5, 6.2, 8.8].map(y => ({ u: LF - 0.75, v: (LV0 + 46) / 2, w: 0.5, d: 46 - LV0, h: 0.4, y, cor: '#b5b1a5' })), ...seq(LV0, 46, 17).flatMap(v => [{ u: LF - 0.8, v: v + 2.2, w: 0.5, d: 0.5, h: 9, cor: '#b5b1a5' }, ...[4.5, 7.1].map(y => ({ u: LF - 0.8, v, w: 0.2, d: 2, h: 1, y, cor: '#d6dcda' }))]),
    { u: LF - 1, v: 4, w: 0.3, d: 6, h: 3.4, cor: '#b7ad83' }, { u: LF - 1.1, v: 4, w: 0.3, d: 4, h: 0.9, y: 3.5, giro: 180, cor: '#e8d53a', texto: 'VISITANTE', textoFace: true, corTexto: '#1f1f1f', textoAltura: 0.8, textoLargura: 0.92 },
    /* a mureta que parte a verde e a grade até o gramado */
    { u: (LU + LF) / 2, v: -3.2, w: 11.4, d: 0.3, h: 1.1, y: 2.8, sobe: 6.2, giro: 180, cor: BR }, { u: -74.4, v: -3.2, w: 13.4, d: 0.2, h: 2.4, cor: BR },
    /* a metálica: a faixa vermelha do alto e os painéis, lisos; a de baixo: o letreiro do estádio e os painéis */
    { u: RF - 0.3, v: -1.6, w: 0.3, d: RV1 - RV0 - 2, h: 1.5, y: 9.2, cor: '#b5302f' }, ...[[-10, 11], [2.4, 11], [14.6, 11]].map(([v, d]) => ({ u: RF, v, w: 0.3, d, h: 1.5, y: 10.9, cor: '#2f7a5a' })), { u: 2.4, v: BV + 0.3, w: 0.2, d: 22, h: 0.9, y: 1.3, giro: 90, cor: '#25282d', texto: 'ESTÁDIO NABI ABI CHEDID', textoFace: true, corTexto: '#eeeeea', textoAltura: 0.72, textoLargura: 0.94 },
    ...seq(B0, B1, 13).map((u, i) => ({ u, v: BF + 0.3, w: 7, d: 0.2, h: 0.9, y: 6.2, cor: ['#e8e8e4', '#3c5c86', '#b5302f', '#e8e8e4', '#2f7a5a'][i % 5] })), { u: 0, v: -42.4, w: 5, d: 4.4, h: 2.6, y: 3, cor: '#d5dcdc' },
    /* o muro de pedra da rua de baixo */
    { u: 0, v: BF - 1.2, w: 132, d: 1.4, h: 3.2, cor: '#a68a5b' }, ...seq(-65, 65, 66).map((u, i) => ({ u, v: BF - 1.95, w: 1.5, d: 0.15, h: 0.8, y: 0.2 + (i * 7 % 4) * 0.75, cor: ['#8d7247', '#b89a68', '#7f6a48'][i % 3] })),
    ...TORRE4(-69.6, 42.6 - 80.4), ...TORRE4(-70.4, 38), ...TORRE4(62.6, 36.6), ...TORRE4(62, -37.6)
  ],
  vista: [16, 2.2, -28, -14, 6, 48, 66],
  entorno: [
    { tipo: 'ruas', cor: '#77757a', lista: [[10, [[-190, 66], [-90, 66], [80, 64], [190, 60]]], [10, [[-190, -55], [90, -54], [150, -30]]]] },
    { tipo: 'piso', pts: [[82, 50], [96, 50], [92, -20], [80, -20]], padrao: 'liso', cor: '#b39a72' }, { tipo: 'grama', u: 108, v: 8, w: 30, d: 46, cor: '#4b7a5c' }, { tipo: 'grama', u: -104, v: 6, w: 16, d: 80, cor: '#56814a' }, { tipo: 'piso', pts: [[-93.6, 7], [-124, 9], [-124, 0], [-93.6, 1]], padrao: 'liso', cor: '#80797a' },
    { tipo: 'arvores', pts: [[-103, 38, 7], [-108, 24, 7], [-102, 16, 6], [-104, -10, 7], [-110, -22, 8], [-101, -32, 7], [-96, -48, 8], [-106, 56, 8], [44, 61, 3], [33, 61.4, 3], [22, 61.8, 3], [10, 62, 3], [-10, 62, 3], [-51, -49.6, 4], [-28, -49.8, 3], [22, -49.6, 4], [48, -49.6, 4], [92, -52, 7]] },
    { tipo: 'casas', u: -10, v: -74, nu: 11, nv: 2, passo: 14 }, { tipo: 'casas', u: -10, v: 86, nu: 11, nv: 2, passo: 14 }, { tipo: 'predio', u: 80, v: 84, w: 26, d: 16, h: 9, cor: '#e3dfd6', cor2: '#cfcabf' }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha pelas fotos): a casa 1, a do leão, na rua de cima; a casa 2, o vão do canto da
     listrada; a visitante, o portão que diz VISITANTE, nas costas da verde. Pra sessão dos arredores */
  entradas: { rumo: 316.4, centro: [-22.965432, -46.536776], meioDoCampo: [8.2, -0.3], pontos: [{ k: 'entrada', de: 'bragantino', u: 55, v: 58 }, { k: 'entrada', de: 'bragantino', u: 72, v: -44 }, { k: 'entrada', de: 'visitante', u: -96, v: 4 }] },
  /* (a Guerreiros do Leão na listrada: escolha minha, sem fonte; a visitante na verde: o portão da foto) */
  jogo: { mandante1: [-18, 18], mandante2: [72, 100], mandante3: [104, 130], visitante: [166, 194], tunelMandante: 0, tunelVisitante: 180, folgaPM: 4,
          fracao: { mandante1: 0.6, mandante2: 0.6, mandante3: 0.6, visitante1: 0.85, visitante2: 0.85, visitante3: 0.85 },
          torcidas: { guerreiros_do_leao: 'mandante1' } }
};
