/* BERNARDO RUBINGER DE QUEIROZ (Mamoré, Patos de Minas) — refeito em 26/12/2026 pelo satélite de perto (8 px/m), pelas quatro fotos da lista que o
   dono trouxe e pelas quatro de drone dele, de 15/11/2026. O campo corre norte-sul; no quadro o OESTE fica em cima e o NORTE à direita. O rumo,
   359,6, e o meio saíram das linhas do campo.
   Uma ferradura aberta pro sul, em cima de um barranco:
   · EM CIMA (oeste), a lateral de CADEIRAS: vermelha nas pontas e, no meio, verde com as três fileiras de baixo vermelhas. À esquerda ela perde o
     fundo, cortada pelo barranco. Atrás do meio, a TRIBUNA: o balcão de cadeiras verdes entre paredes de concreto, o telhado e o pórtico acima dele;
   · o vermelho faz o canto e desce pelo fundo norte até v = 22; daí o DEGRAU verde, e o canto de baixo amarelo. Atrás do fundo norte, a LAJE
     larga sobre pilares por onde se chega;
   · EMBAIXO (leste), a lateral de degrau verde-escuro com o perovita em branco e a calçada atrás;
   · À ESQUERDA (sul), o fundo ABERTO: o muro verde, a tela alta presa nos postes e, atrás, as cabines de telhado escuro.
   As escadas são creme. ESTIMADO: as alturas e o lugar das torres de luz. Os setores são escolha minha. */
import { CURVA, PE, OFFSET, foraDe, TORRE } from '../medir.mjs';
const RAD = Math.PI / 180, VM = '#bb4a50', VM2 = '#c9656a', VD = '#3f7a60', VD2 = '#356b54', DEG = '#4c6158', DEG2 = '#43564e', AMA = '#d3c27c', AMA2 = '#c4b26c', CREME = '#e2cf98', CREME2 = '#c3b078', BR = '#e9e8e2', CONC = '#a7a297', MV = '#2f6b4a';
const S = l => l.map(([u, v]) => [u - 0.8, v - 0.8]);
const PE0 = CURVA(S([[56.8, 20], [56.8, 30], [56.2, 36.6], [54, 40], [49, 41.7], [30, 41.8], [0, 41.8], [-30, 41.8], [-50, 41.7], [-56, 40.4], [-57, 36], [-57, 10], [-56.8, -10], [-56.6, -30], [-55.4, -36], [-48, -37.6], [-25, -38.2], [0, -38.8], [25, -39.2], [48, -39.6], [54, -38.6], [57.6, -35], [58.6, -26], [58.2, -12], [57.4, 4]]), 57, 41);
const FIM = CURVA(S([[68.4, 20], [68, 34], [66.4, 45], [62.4, 53], [56, 58], [48, 60.2], [32, 60.4], [18, 60.6], [15.6, 63.4], [0, 64], [-14, 64], [-22, 62.6], [-28.6, 57], [-36, 51.8], [-52, 51.2], [-62, 48], [-64, 36], [-64, 0], [-63.6, -30], [-61, -44], [-49, -49.4], [-25, -49.8], [0, -50.2], [25, -50.4], [48, -50.4], [60, -46.4], [67.4, -36.4], [70.2, -24], [70, -10], [69.2, 4]]), 69, 63);
const af = (u, v) => PE(PE0, [u - 0.8, v - 0.8]), volta = a => a > 200 ? a - 360 : a;
const BASE = { normal: true, dentro: PE0, fora: FIM, corredor: 0, escadaNaBorda: true, vomitorios: false, corredorFrente: 0.9, muretaAlt: 0.7, larguraEscada: 1.8, corMureta: '#8d9a90', corEscada: CREME, corEspelhoEscada: CREME2, corLado: CONC };
const CAD = { ...BASE, h: [1.2, 7.4], passoFileira: 1.15, celula: 0.6, cor: VM, cor2: VM2, padrao: 'mosaico', mistura: 0.35, corDegrau: '#7a5a55', corMureta: MV };
/* o meio da lateral: verde a partir de u = -21, com as três primeiras fileiras vermelhas */
const COB = { ...CAD, corDegrau: '#55645c', pintaEm: (u, v, f) => f < 0.24 || u < -21.8 ? null : (Math.floor(u * 3 + v * 7) % 4 ? VD : VD2) };
const DGR = (cor, cor2, h, mais) => ({ ...BASE, h, cor, cor2, padrao: 'mosaico', mistura: 0.3, semCadeiras: true, corEspelho: '#3d5148', ...mais });
const NVD = DGR('#4f7d77', '#477069', [1.2, 6]), NAM = DGR(AMA, AMA2, [1.2, 6], { corEspelho: '#b3a35f' }), LES = DGR(DEG, DEG2, [1.2, 5.4]);
const DIV = [[[-49.4, -37.4], LES], [[-26, -38.2], LES], [[-3.6, -38.8], { ...LES, texto: 'perovita', corTexto: BR, textoLargura: 0.94, textoAltura: 0.8, celula: 0.4 }], [[41.4, -39.5], LES], [[56.6, -36.6], NAM, 0], [[58.6, -20.4], NVD, 0], [[57.6, -0.6], NVD], [[57, 21], CAD], [[54.6, 39], CAD, 0.9], [[38, 41.8], CAD], [[16, 41.8], COB], [[-7, 41.8], COB], [[-28.6, 41.8], CAD], [[-50.4, 41.7], CAD, 1.8]]
  .map(([p, t, w]) => ({ a: volta(af(...p)), t, w: w == null ? 1.8 : w })).sort((a, b) => a.a - b.a);
const FO = af(-52.6, 41.4), FE = af(-50.6, -37.2), LANCE = [...DIV.slice(0, -1).map((d, i) => ({ ...d.t, de: d.a, ate: DIV[i + 1].a, ...(d.w ? { larguraEscada: d.w } : { escadaNaBorda: false, larguraEscada: 0 }) })), { ...CAD, de: DIV[DIV.length - 1].a, ate: FO, semCadeiras: true, cor: CREME, cor2: CREME, escadaNaBorda: false, corEspelho: CREME2 }];
/* o fundo aberto: a grama até a frente das cabines e os quatro degraus debaixo delas */
const FRENTE_C = OFFSET(PE0, 7, 64, 48), FUNDO_C = OFFSET(PE0, 18.6, 76, 60), C0 = af(-57, 36.4), C1 = af(-56.6, -29);
const arco = (c, a0, a1, passo, d, f) => { const n = Math.max(1, Math.round((a1 - a0) / passo)); return Array.from({ length: n }, (_, i) => { const p = foraDe(c, a0 + (a1 - a0) * i / n, d), q = foraDe(c, a0 + (a1 - a0) * (i + 1) / n, d); return f({ u: (p[0] + q[0]) / 2, v: (p[1] + q[1]) / 2, w: Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.1, giro: Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD }, i); }).flat(); };
const nm = (a, d, h) => [...foraDe(FIM, a, d), h], N0 = PE(FIM, [66, -39]) - 360, N1 = PE(FIM, [61, 53]);
const linha = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + (b - a) * i / n));
/* o barranco cortado na ponta da lateral, em patamares de terra, e o talude da calçada do leste */
const TERRA = [{ cor: (i, j) => ['#8d7157', '#75604a', '#6d7a48', '#7d6750'][(i + j * 3) % 4], malha: [[-24, 62.6, 63.4], [-30, 56.4, 64.6], [-37, 51.6, 66], [-44, 51.2, 65], [-52, 50.8, 60]].map(([u, v0, v1]) => [0, 0.25, 0.3, 0.6, 0.66, 1].map((t, k) => [u - 0.8, v0 + (v1 + 6 - v0) * t, [6.6, 6.4, 4.6, 4.2, 2, 0][k]])) },
  { cor: (i, j) => (i * 3 + j) % 4 ? '#6b7f45' : '#84724f', malha: linha(PE(FIM, [-49, -50]), PE(FIM, [58, -48]), 30, a => [nm(a, 6, 5.3), nm(a, 9, 4), nm(a, 14, 0)]) }];
/* a tribuna: do fundo das cadeiras (v = 64) até v = 74, de u = -27 a 12 */
const TU = -7.6, TW = 38.6;
const PORT = linha(-26.4, 11.2, 6, u => [{ de: [u, 64], ate: [u, 65], esp: 0.7, cor: '#b3aea2', cobertura: true, perfil: [[7.8, 0], [9, 0], [9, 18.4], [7.8, 18.4]] }, { de: [u, 63.4], ate: [u, 64.4], esp: 0.4, cor: '#5f6664', cobertura: true, perfil: [[0, 14.6], [8.6, 13.6], [8.6, 14.5], [0, 15.1]] }]).flat();
const TRIBUNA = [{ u: TU, v: 73, w: TW, d: 1, h: 13.4, cor: '#a59f93' }, ...[-1, 1].map(s => ({ u: TU + s * (TW / 2 - 0.2), v: 69, w: 0.5, d: 8.6, h: 13.2, cor: '#aaa498' })), { u: TU, v: 65, w: TW, d: 0.6, h: 2.6, y: 7.2, cor: '#26302c' }, { u: TU, v: 64.8, w: TW, d: 1, h: 0.7, y: 9.6, cor: '#8f9a90' },
  ...[0, 1, 2, 3].flatMap(k => [{ u: TU, v: 66 + k * 0.95, w: TW - 8, d: 0.95, h: 0.5 + k * 0.45, y: 9.8, cor: '#8b877d', cobertura: true }, { u: TU, v: 66.1 + k * 0.95, w: TW - 9, d: 0.4, h: 0.7, y: 10.3 + k * 0.45, cor: k % 2 ? '#3f8a68' : '#4b9a76', cobertura: true }]), { u: TU, v: 70.4, w: TW - 1, d: 0.4, h: 1.5, y: 12.2, cor: '#3b4644', cobertura: true }, { u: TU, v: 70.2, w: TW - 1, d: 0.3, h: 1.6, y: 10.6, cor: '#9d978b', cobertura: true },
  { u: TU, v: 72.4, w: TW, d: 0.7, h: 0.9, y: 17.5, cor: '#b3aea2', cobertura: true }, { u: TU, v: 63.1, w: 0.25, d: TW, h: 1.1, y: 14.3, giro: -90, cor: MV, texto: 'PREDESTINADO A GRANDES GLÓRIAS!', corTexto: '#f1f2ee', textoFace: true, textoLargura: 0.8, textoAltura: 0.6, cobertura: true }];

export default {
  id: 'estadio-bernardo-rubinger-de-queiroz', nome: 'Bernardo Rubinger de Queiroz', clubes: ['mamore'], norte: 359.6, vazado: 0.25, folga: 22,
  chao: { cor: '#77754f' }, campo: { corMargem: '#55934f' }, corMureta: '#8d9a90', alambrado: { h: 2, cor: '#3d7a56', corTela: '#7d9a88', opacidade: 0.12, corBase: MV, limiar: 1 }, muro: { cor: MV },
  aneis: [
    { dentro: { a: 53.4, b: 35, r: 0.5 }, fora: PE0, h: [0.12, 0.12], trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#5b9558', semParede: true }] },
    { dentro: PE0, fora: FIM, h: [1.2, 7], trechos: [...LANCE, { de: FO, ate: FE, tipo: 'passagem', normal: true, cor: '#7f8a5c', fora: FRENTE_C, semParede: true }, { de: FE, ate: DIV[0].a + 360, tipo: 'vazio' }] },
    /* os degraus debaixo das cabines; a laje larga atrás do fundo norte e a calçada do leste */
    { dentro: FRENTE_C, fora: FUNDO_C, h: [0.6, 2.8], trechos: [{ de: C0, ate: C1, normal: true, fileiras: 5, cor: '#6a6b60', cor2: '#5f6056', padrao: 'mosaico', mistura: 0.3, semCadeiras: true, corredor: 16, corEscada: '#c9c6bc', vomitorios: false, corFachada: '#4d4a45' }, { de: C1, ate: C0 + 360, tipo: 'vazio' }] },
    { dentro: FIM, fora: OFFSET(FIM, a => a > 210 && a < 316 ? 6 : 11.4, 80, 74), h: [6.2, 6.2], trechos: [{ de: PE(FIM, [-49, -50]) - 360, ate: N0, tipo: 'passagem', alt: 5.4, cor: '#7f6f63', corFachada: '#6e7466' }, { de: N0, ate: N1, tipo: 'passagem', alt: 6.2, cor: '#6b6569', corFachada: '#8f8b82' }, { de: N1, ate: PE(FIM, [19, 60.6]), tipo: 'passagem', alt: 7.2, cor: '#a18e7b', fora: OFFSET(FIM, 6, 76, 70), corFachada: '#8f8b82' }, { de: PE(FIM, [19, 60.6]), ate: PE(FIM, [-49, -50]), tipo: 'vazio' }] }
  ],
  fachada: { cor: '#a7a297' },
  telhados: [{ y: 14.7, h: 0.35, cor: '#d3c9ae', cobertura: true, pontos: [[-27.6, 63.2], [12.4, 63.2], [12.4, 72.4], [-27.6, 72.4]], inclina: { de: [0, 63.2], ate: [0, 72.4], dh: -0.6 } }],
  lonas: TERRA, laminas: PORT,
  blocos: [
    ...TRIBUNA,
    /* as cabines do fundo aberto: o telhado escuro em panos, os pilares e a parede de trás */
    ...Array.from({ length: 8 }, (_, i) => ({ u: -72, v: -25.4 + i * 8.3, w: 9.6, d: 8.1, h: 0.35, y: 5, cor: i % 2 ? '#5f5557' : '#695e5f', cobertura: true })), { u: -76.4, v: 3.6, w: 0.4, d: 66.6, h: 5, cor: '#6a625c' }, ...linha(-29.4, 36.6, 8, v => ({ u: -67.4, v, w: 0.3, d: 0.3, h: 5, cor: '#8a867d', cobertura: true })), { u: -71.6, v: -30, w: 10, d: 0.3, h: 5, cor: BR }, { u: -71.6, v: 37.2, w: 10, d: 0.3, h: 5, cor: '#8f8b82' },
    /* o muro verde do fundo e a tela alta atrás do gol */
    { u: -57.4, v: 0, w: 0.3, d: 72, h: 1.4, cor: MV }, ...linha(-34, 34, 9, v => ({ u: -57.6, v, w: 0.16, d: 0.16, h: 8.6, cor: '#d9dad5' })), ...[4.4, 6.4, 8.5].map(y => ({ u: -57.6, v: 0, w: 0.05, d: 68, h: 0.06, y, cor: '#c9ccc7' })),
    /* a borda e os pilares da laje do norte; a mureta da calçada do leste */
    ...arco(FIM, N0, N1, 4, 11.2, g => [{ ...g, d: 0.4, h: 0.9, y: 6.2, cor: '#c9c5ba' }, { ...g, w: 0.6, d: 0.9, h: 6.2, y: 0, cor: '#a7a297' }]), ...arco(FIM, PE(FIM, [-30, -50.4]), PE(FIM, [50, -50.8]), 4, 5.9, (g, i) => [{ ...g, d: 0.2, h: 1.6, y: 5.4, cor: i % 5 === 2 ? MV : '#8f9a8c' }]),
    /* os bancos de reserva */
    ...[[-27, 16], [2, 10], [27, 16]].flatMap(([u, w]) => [{ u, v: 39.4, w, d: 1.8, h: 0.15, y: 1.9, cor: '#4c5350' }, { u, v: 40.2, w, d: 0.12, h: 1.9, cor: '#66706b' }]),
    ...[[28, 70], [-44, 71], [12, -64], [-29, -70]].flatMap(([u, v]) => TORRE(u, v, { h: 34, base: 2, topo: 1.7, painel: [5, 7], cores: ['#aeb4b3', '#bcc1bf'] }))
  ],
  vista: [-20, 13, 56, 14, 3, -40, 72],
  entorno: [
    { tipo: 'ruas', cor: '#77736d', lista: [[8, [[80, 160], [88, 60], [97, -20], [110, -120], [116, -180]]], [7, [[96, -82], [40, -80], [-30, -82], [-60, -74], [-72, -48], [-70, -34]]], [8, [[88, 66], [60, 78], [0, 82], [-56, 78], [-76, 54]]]] },
    { tipo: 'grama', u: 84, v: 0, w: 8, d: 100, cor: '#66803f' }, { tipo: 'grama', u: 74, v: -64, w: 30, d: 22, cor: '#6d8245' }, { tipo: 'grama', u: 4, v: -72, w: 74, d: 12, cor: '#62803f' }, { tipo: 'piso', pts: [[-30, 90], [40, 90], [66, 96], [60, 160], [-34, 160]], padrao: 'liso', cor: '#8b7d74' }, { tipo: 'piso', pts: [[34, 88], [68, 88], [66, 104], [38, 100]], padrao: 'liso', cor: '#a5764a' },
    { tipo: 'arvores', u: -122, v: 20, w: 70, d: 180, n: 90 }, { tipo: 'arvores', u: 0, v: -98, w: 170, d: 20, n: 30 }, { tipo: 'arvores', u: 140, v: 0, w: 50, d: 200, n: 26 }, { tipo: 'arvores', u: -66, v: 104, w: 40, d: 30, n: 18 },
    { tipo: 'arvores', pts: [[20, -67, 6], [35, -65, 4], [57, -68, 5], [62, -48, 5], [66, -50, 5], [32, 71, 4], [40, 71, 4], [46, 70, 4], [52, 69, 4], [58, 66, 4], [-65, 47, 5], [-74, 50, 5]] }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, a rua do oeste, ao lado da tribuna; a casa 2, o portão da calçada do
     leste, no fim da rampa; a visitante, a volta do sul, na ponta das cabines. Pra sessão dos arredores */
  entradas: { rumo: 359.6, centro: [-18.6265115, -46.503068], meioDoCampo: [0.8, 0.8], pontos: [{ k: 'entrada', de: 'mamore', u: 18, v: 78 }, { k: 'entrada', de: 'mamore', u: 47, v: -76 }, { k: 'entrada', de: 'visitante', u: -66, v: -40 }] },
  jogo: { mandante1: [86, 118], mandante2: [40, 62], mandante3: [254, 286], visitante: [168, 192], tunelMandante: 102, tunelVisitante: 180, folgaPM: 3,
          fracao: { mandante1: 0.55, mandante2: 0.55, mandante3: 0.5, visitante1: 0.75, visitante2: 0.75, visitante3: 0.75 },
          torcidas: { independente_do_mamore: 'mandante1' } }
};
