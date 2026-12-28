/* LIMEIRÃO (Estádio Major José Levy Sobrinho — Inter de Limeira, Limeira) — o preto dos degraus, o INTER, a coberta e o A. A. INTERNACIONAL vêm das
   fotos de referência de 15/11/2026; a planta foi medida de novo em 26/12/2026 em quatro satélites. O rumo é 341,2 e o meio do campo fica em
   (-1,2; 0,5) do contorno do mapa. No quadro o OESTE (a coberta) fica em cima e o NORTE à direita. NÃO achei mapa de setores.
   Bacia fechada, retângulo de cantos bem redondos, CAVADA num morro gramado (as fotos da rua, 28/12/2026):
   · O ANEL de degrau de cimento, 22 m de fundo em toda a volta, com o passeio largo de uns 5 m no alto. De cima o piso é cimento escuro e gasto (os
     três satélites de 2023 a 2026); de frente a face dos degraus é PRETA e o INTER é branco, como nas fotos: pintura na face não aparece de cima.
     As vinte escadas são avermelhadas no satélite de 2026;
   · EM CIMA (oeste), a COBERTA: o trecho debaixo do telhado branco, com dois corredores largos que entram do nível do campo; por fora, o prédio;
   · EMBAIXO (leste), a viga comprida dos refletores, em quatro postes;
   · em volta do gramado, a pista de asfalto e a mureta; por fora, as três torres de escada de telha listrada e os bares em arco de teto branco.
   ESTIMADO: as alturas. As torcidas são escolha minha. */
import { POLI, PE, foraDe } from '../medir.mjs';
import { PAINEIS } from '../fachada.mjs';
const RAD = Math.PI / 180, DU = 1.2, DV = -0.5;
const CIM = '#7a7c80', CIM2 = '#6f7175', PT = '#303136', BR = '#efefeb', LETRA = '#8a8c90', ESC = '#93655d', ESC2 = '#6f4740', PASS = '#85868a';
/* o retângulo de cantos redondos */
const RR = (a, b, r) => POLI([[1, 1, 0], [-1, 1, 90], [-1, -1, 180], [1, -1, 270]].flatMap(([x, y, g]) => Array.from({ length: 19 }, (_, i) => [x * (a - r) + r * Math.cos((g + i * 5) * RAD), y * (b - r) + r * Math.sin((g + i * 5) * RAD)])));
const GRAMA = { a: 58, b: 40, r: 6 }, GRADE = { a: 73.2, b: 48.2, r: 26 }, PE0 = RR(78.5, 53, 31), FIM = RR(100.4, 75.4, 52), TOPO = RR(105, 79.6, 56);
const am = (u, v) => PE(PE0, [u + DU, v + DV]);
/* a face preta; onde o piso leva a cor da letra, a face sai branca */
const FACE = (f, c) => c === LETRA ? BR : PT;
const DEG = { normal: true, dentro: PE0, fora: FIM, h: [1.6, 12], fileiras: 28, cor: CIM, cor2: CIM2, padrao: 'mosaico', mistura: 0.4, semCadeiras: true, espelhoPintado: true, corEspelho: FACE, corredor: 0, escadaNaBorda: true, larguraEscada: 1.8, corEscada: ESC, corEspelhoEscada: ESC2, vomitorios: false, corMureta: '#b9b5ab', corLado: '#a5a197' };
const LET = { ...DEG, passoFileira: 0.45, celula: 0.4 };
const COB = { ...DEG, espelhoPintado: false, corEspelho: undefined, semCadeiras: false, celula: 0.6, cor: '#2f3137', cor2: '#292b31', mistura: 0.3, h: [1.6, 13.4], fileiras: 30, pintaEm: (u, v, f) => f < 0.32 ? (Math.floor(f * 30) % 3 === 2 ? '#8a7a70' : '#e6e5e0') : null, corEscada: '#cfccc4', corEspelhoEscada: '#a9a69e', vomitorios: { angulos: [am(-22, 53.5), am(21.6, 53.5)], f: 0, larg: 9, fundo: 8, cor: '#6b655f', corParapeito: '#d9d6cc' } };
const DIV = [[[77, 1], DEG], [[77, 25.4], DEG], [[75.4, 38], DEG], [[70, 47.6], DEG], [[60, 53], DEG], [[46.6, 53.5], DEG], [[39.6, 53.5], COB, 0], [[32, 53.5], COB, 1.6], [[0, 53.5], COB, 1.6], [[-33.4, 53.5], COB, 1.6], [[-39, 53.5], DEG, 0], [[-46.6, 53.5], DEG], [[-61, 53], DEG], [[-73.6, 47], DEG], [[-78.4, 37.4], DEG], [[-80, 24], DEG], [[-80, 0.4], DEG], [[-80, -22], DEG], [[-72.6, -46.4], DEG], [[-61, -52], DEG], [[-48, -52.5], LET, 2.4], [[48.4, -52.5], DEG, 2.8], [[61.6, -51], DEG], [[72, -45], DEG], [[76.6, -34], DEG], [[77, -21], DEG]].map(([p, t, w]) => ({ a: am(...p), t, w: w == null ? 1.8 : w })).sort((a, b) => a.a - b.a);
const LANCE = DIV.map((d, i) => ({ ...d.t, de: d.a, ate: i + 1 < DIV.length ? DIV[i + 1].a : DIV[0].a + 360, ...(d.w ? { larguraEscada: d.w } : { escadaNaBorda: false, larguraEscada: 0 }), ...(d.t === LET ? { texto: 'INTER', corTexto: LETRA, textoLargura: 0.66, textoAltura: 0.6, escadasEm: [-24, 0, 23.4].map(u => am(u, -52.5)) } : {}) }));
const bl = (u, v, w, d, h, cor, mais) => ({ u: u + DU, v: v + DV, w, d, h, cor, ...mais });
/* os bares em arco: gomos de teto branco encostados por fora do passeio (de um ângulo a outro) */
const arco = (a0, a1, d) => { const n = Math.max(2, Math.round((a1 - a0) / 3)); return Array.from({ length: n }, (_, i) => { const x = a0 + (a1 - a0) * i / n, y = a0 + (a1 - a0) * (i + 1) / n, p = foraDe(TOPO, x, d), q = foraDe(TOPO, y, d), L = Math.hypot(q[0] - p[0], q[1] - p[1]), g = Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD; return [{ u: (p[0] + q[0]) / 2, v: (p[1] + q[1]) / 2, w: L + 0.4, d: 2.2, h: 3.4, y: 9, cor: '#efede8', giro: g }, { u: (p[0] + q[0]) / 2, v: (p[1] + q[1]) / 2, w: L + 0.5, d: 2.8, h: 0.35, y: 12.4, cor: '#f1efe9', giro: g }]; }).flat(); };
const at = (u, v) => PE(TOPO, [u + DU, v + DV]);
/* a torre de escada: a caixa de concreto e o telhado de telha listrada */
const torre = (u, v, w, d, ao, h = 3.6) => { const c = ao ? d : w, s = ao ? Math.sign(u) : -1; return [bl(u, v, w, d, h, '#efede8', { y: 9 }), bl(u, v, w + 0.1, d + 0.1, 1, '#26272b', { y: 9 }), ...Array.from({ length: Math.round(c / 1.5) }, (_, i) => { const k = -(c / 2) + 0.75 + i * 1.5; return bl(ao ? u : u + k, ao ? v + k : v, ao ? w + 1.6 : 1.5, ao ? 1.5 : d + 1.6, i % 2 ? 0.25 : 0.45, i % 9 === 3 ? '#c9bba0' : i % 2 ? '#6f665f' : '#857b72', { y: 9 + h }); }), bl(ao ? u + s * w / 2 : u, ao ? v : v - d / 2, ao ? 0.25 : 5, ao ? 5 : 0.25, 2.7, '#1f2024', { y: 9 }), bl(ao ? u + s * w / 2 : u, ao ? v : v - d / 2, ao ? 0.2 : c - 1.6, ao ? c - 1.6 : 0.2, 0.6, '#8d8a84', { y: 11.4 })]; };
/* O MORRO (as fotos da rua, 28/12/2026): a bacia é cavada num morro de grama; o muro branco de fora só tem uns 4 m, e só o prédio da coberta aparece inteiro, do
   nível do estacionamento. O morro sai do pé do muro, a 9 m do chão, e desce em 20 m, menos na frente do prédio */
const MORRO = { cor: (i, j) => ['#6f8a4c', '#67824a', '#788f52'][(i * 3 + j) % 3], malha: Array.from({ length: 66 }, (_, i) => at(42, 80) - (i / 65) * (360 - (at(-38.6, 80) - at(42, 80)))).map((a, i) => { const p = Math.min(1, 0.35 + i / 1.4, 0.35 + (65 - i) / 1.4), k = [0, 7.5, 13.5, 21]; return k.map((d, n) => [...foraDe(TOPO, a, d), [9, 8.9, 4.6, 0.05][n] * p]); }) };
const TETO = [0, -0.45].map(d => ({ cobertura: true, cor: d ? '#a9a7a2' : i => i % 8 === 7 ? '#e0ded8' : '#efede8', malha: Array.from({ length: 40 }, (_, i) => [60.6, 70, 80.6].map((v, k) => [-36.6 + DU + i * 1.98, v + DV, 19.6 - k * 0.5 + d])) }));
const PORT = Array.from({ length: 16 }, (_, i) => -36 + DU + i * 5.07).map(u => ({ de: [u, 60.4], ate: [u, 61.4], esp: 0.4, cor: '#cfccc4', cobertura: true, perfil: [[0.4, 19], [17, 18.2], [17, 0], [20.6, 0], [20.6, 19.2], [0.4, 19.4]] }));

export default {
  id: 'estadio-limeirao', nome: 'Limeirão', clubes: ['inter-de-limeira'], norte: 341.2, vazado: 0.4, folga: 26,
  corEscada: ESC, vista: [11, 46, 190, 11, 10, 80], chao: { cor: '#6f8152' },
  campo: { corMargem: '#5a8a50', pista: { dentro: GRAMA, fora: GRADE, cor: '#6c6c70', raias: 0 } }, corMureta: '#d5d2c9', muro: { cor: '#c9c5ba' },
  aneis: [
    { dentro: GRADE, fora: PE0, h: [0.1, 0.1], trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#8f8f90' }] },
    { dentro: PE0, fora: FIM, h: [1.6, 12], trechos: LANCE },
    /* o passeio do alto, com a parede de fora */
    { dentro: FIM, fora: TOPO, h: [12, 12], trechos: [{ de: at(40, 80), ate: at(-37, 80), tipo: 'passagem', alt: 13.4, cor: PASS, corFachada: '#d5d2c9' }, { de: at(-37, 80), ate: at(40, 80) + 360, tipo: 'passagem', alt: 12, cor: PASS, corFachada: '#c5c1b6', paredeAte: 13.2 }] }
  ],
  fachada: { cor: '#c5c1b6' }, lonas: [...TETO, MORRO], laminas: PORT,
  blocos: [
    /* o prédio da coberta, por fora: a parede entre as nervuras, as faixas de janela e o letreiro do clube, das fotos */
    bl(2, 80.6, 77, 1.6, 18.6, '#e6e4de'), ...[3.6, 6.8, 10, 13].flatMap(y => PAINEIS([40.5 + DU, 81.5 + DV], [-36.5 + DU, 81.5 + DV], { n: 13, vao: 0.4, y, h: 1.3, cor: '#4a4e54' })), ...Array.from({ length: 14 }, (_, i) => bl(-36.5 + i * 5.92, 82.4, 0.7, 2.2, 18.8, '#2f3135')), bl(2, 81.7, 0.3, 76, 3, '#e9e9e4', { y: 15.1, giro: 90, texto: 'A. A. INTERNACIONAL', corTexto: '#17181b', textoFace: true, textoLargura: 0.96, textoAltura: 0.74 }), ...PAINEIS([36 + DU, 81.7 + DV], [-32 + DU, 81.7 + DV], { n: 11, vao: 0.14, y: 0, h: 2.9, cores: ['#26272b', '#8d9296', '#26272b', '#a9a49a'] }), bl(2, 76.6, 62, 3, 2.6, '#3f4449', { y: 13.8, cobertura: true }), bl(47, 78.6, 13, 5, 3, '#a89b86', { y: 11.4 }),
    /* a viga dos refletores, em quatro postes, com a fileira de lâmpadas */
    ...[-0.8, 0.8].map(d => bl(4, -77.6 + d, 0.15, 75, 2.4, '#55606a', { y: 23, giro: 90, xis: { n: 1, colunas: 34, esp: 0.2 } })), ...Array.from({ length: 36 }, (_, i) => bl(-32.4 + i * 2.1, -77, 1, 0.5, 1, '#f0eee6', { y: 25 })), ...[-33, -8, 17, 41].flatMap(u => [-0.7, 0.7].map(d => bl(u, -77.6 + d, 0.15, 1.4, 14, '#55606a', { y: 9, giro: 90, xis: { n: 9, colunas: 1, esp: 0.2 } }))),
    /* as três torres de escada, os bares em arco e as marquises do portão do leste */
    ...torre(-109.4, -0.6, 9.4, 21, true), ...torre(110.4, 1.4, 9.4, 21, true), ...torre(2.4, -83.6, 21.6, 8.6, false), bl(-17.6, -82.4, 18.4, 5.6, 3.2, '#efede8', { y: 9 }), bl(13.6, -81.4, 2, 4.4, 3.2, '#efede8', { y: 9 }), bl(108.6, 13, 6, 2.4, 3, '#efede8', { y: 9 }), bl(108.6, -10.6, 6, 2.4, 3, '#efede8', { y: 9 }),
    ...arco(at(-104, -44), at(-92, -61), 1.6), ...arco(at(-86, -67), at(-50, -80), 1.6), ...arco(at(55, -80), at(91, -64), 1.6), ...arco(at(107, -33), at(107, -14), 1.6),
    /* os bancos de reserva, do lado da coberta; as placas e o portão da pista */
    ...[[-34, 14, '#2b2d33'], [-16.4, 5, '#e6e4dd'], [-9.2, 5, '#e2b7a6'], [0.4, 4.4, '#2b2d33'], [7.4, 5, '#e6e4dd'], [23.6, 12, '#2b2d33']].flatMap(([u, w, c]) => [bl(u, 41, w, 1.8, 0.2, c, { y: 2 }), bl(u, 41.9, w, 0.15, 2, '#8f8d88')]), ...[[-73.6, 19, 6], [-73.6, -18, 4], [-72.6, -29, 5], [70.6, -12, 6]].map(([u, v, d]) => bl(u, v, 0.4, d, 0.9, '#efe3dc'))
  ],
  entorno: [
    { tipo: 'ruas', cor: '#6d6a69', lista: [[13, [[-200, 96], [-160, 124], [-110, 137], [0, 139], [84, 136], [124, 112], [146, 76], [152, 30], [156, -30], [140, -78], [112, -116], [90, -132], [-20, -127], [-110, -124], [-200, -104]]], [10, [[128, 84], [128, -20], [124, -56], [106, -84], [76, -99], [40, -104], [-60, -106], [-130, -104], [-160, -88], [-158, -72], [-128, -72], [-96, -88], [-66, -104]]]] },
    { tipo: 'estacionamento', u: 2, v: 112, w: 84, d: 34, cheio: 0.14, cor: '#77706a' }, { tipo: 'piso', pts: [[-46, -106], [-26, -87], [14, -88], [24, -106]], padrao: 'liso', cor: '#7f7973' }, { tipo: 'piso', pts: [[104, 8], [126, 8], [126, -40], [108, -40]], padrao: 'liso', cor: '#837b72' }, { tipo: 'piso', pts: [[-158, 60], [-150, 104], [-124, 120], [-84, 116], [-112, 90], [-118, 48]], padrao: 'liso', cor: '#b39b7e' }, { tipo: 'piso', pts: [[-160, 14], [-134, 14], [-124, -30], [-126, -48], [-158, -48]], padrao: 'liso', cor: '#a98f74' }, { tipo: 'piso', pts: [[-147, -74], [-140, -100], [-118, -100], [-112, -82]], padrao: 'liso', cor: '#d3b98a' }, { tipo: 'piso', pts: [[-112, -86], [-118, -100], [-98, -100], [-98, -90]], padrao: 'liso', cor: '#6a6f96' },
    { tipo: 'arvores', u: 90, v: 76, w: 34, d: 26, n: 14 }, { tipo: 'arvores', u: 112, v: 38, w: 12, d: 36, n: 8 }, { tipo: 'arvores', u: -56, v: 122, w: 28, d: 24, n: 14 }, { tipo: 'arvores', u: -110, v: 132, w: 110, d: 8, n: 26 }, { tipo: 'arvores', u: 138, v: 92, w: 18, d: 40, n: 16 }, { tipo: 'arvores', u: 140, v: 10, w: 12, d: 90, n: 14 }, { tipo: 'arvores', u: -58, v: -115, w: 46, d: 12, n: 20 }, { tipo: 'arvores', u: 26, v: -114, w: 44, d: 14, n: 18 }, { tipo: 'arvores', u: 80, v: -90, w: 60, d: 8, n: 10 }, { tipo: 'arvores', pts: [[-110, -54, 7], [-114, -46, 6], [-104, -78, 5], [-130, -62, 6], [-150, -64, 5], [78, 106, 6], [32, -88, 4], [38, -85, 3], [-66, -96, 5], [146, -26, 5]] },
    { tipo: 'casas', u: 176, v: 90, nu: 2, nv: 5, passo: 15 }, { tipo: 'casas', u: 180, v: 0, nu: 2, nv: 5, passo: 15 }, { tipo: 'casas', u: 166, v: -96, nu: 2, nv: 3, passo: 15 }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, a torre do leste, na viga dos refletores; a casa 2, a torre do norte; a
     visitante, a torre do sul. Pra sessão dos arredores */
  entradas: { rumo: 341.2, centro: [-22.555397, -47.385088], meioDoCampo: [-1.2, 0.5], pontos: [{ k: 'entrada', de: 'inter-de-limeira', u: 3, v: -92 }, { k: 'entrada', de: 'inter-de-limeira', u: 118, v: 1 }, { k: 'entrada', de: 'visitante', u: -117, v: -1 }] },
  jogo: { mandante1: [255, 285], mandante2: [-15, 15], mandante3: [116, 136], visitante: [165, 195], tunelMandante: 270, tunelVisitante: 180, folgaPM: 5,
          fracao: { mandante1: 0.5, mandante2: 0.55, mandante3: 0.55, visitante1: 0.55, visitante2: 0.6, visitante3: 0.5 },
          torcidas: { interror: 'mandante1' } }
};
