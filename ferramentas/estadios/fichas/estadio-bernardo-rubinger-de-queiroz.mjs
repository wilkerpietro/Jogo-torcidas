/* BERNARDO RUBINGER DE QUEIROZ (Mamoré, Patos de Minas) — refeito em 26/12/2026 pelo satélite de perto (8 px/m), pelas quatro fotos da lista que o
   dono trouxe e pelas quatro de drone dele, de 15/11/2026. O campo corre norte-sul; no quadro o OESTE fica em cima e o NORTE à direita. O rumo,
   359,6, e o meio saíram das linhas do campo.
   Uma ferradura aberta pro sul, em cima de um barranco:
   · EM CIMA (oeste), a lateral de CADEIRAS: vermelha nas pontas e, no meio, verde com as três fileiras de baixo vermelhas. À esquerda ela perde o
     fundo, cortada pelo barranco. Atrás do meio, a TRIBUNA: o balcão de cadeiras verdes entre paredes de concreto, o telhado e o pórtico acima dele;
   · o vermelho faz o canto e desce pelo fundo norte até v = 22; daí o DEGRAU verde, e o canto de baixo amarelo. Atrás do fundo norte, o PÓRTICO
     da rua (quatro fotos do dono, 28/12/2026: "são atrás do gol [...] na única estrada que liga o estádio. Tem uma curva à direita que liga ao prédio principal"):
     a cobertura larga, a testeira de metal branco com o nome, os pilares verdes, a parede verde recuada com os guichês e os portões dos dois lados;
   · EMBAIXO (leste), a lateral de degrau verde-escuro (o nome branco pintado nela é de patrocínio e saiu — dono, 28/12/2026) e a calçada atrás;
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
const DIV = [[[-49.4, -37.4], LES], [[-26, -38.2], LES], [[-3.6, -38.8], LES], [[41.4, -39.5], LES], [[56.6, -36.6], NAM, 0], [[58.6, -20.4], NVD, 0], [[57.6, -0.6], NVD], [[57, 21], CAD], [[54.6, 39], CAD, 0.9], [[38, 41.8], CAD], [[16, 41.8], COB], [[-7, 41.8], COB], [[-28.6, 41.8], CAD], [[-50.4, 41.7], CAD, 1.8]]
  .map(([p, t, w]) => ({ a: volta(af(...p)), t, w: w == null ? 1.8 : w })).sort((a, b) => a.a - b.a);
const FO = af(-52.6, 41.4), FE = af(-50.6, -37.2), LANCE = [...DIV.slice(0, -1).map((d, i) => ({ ...d.t, de: d.a, ate: DIV[i + 1].a, ...(d.w ? { larguraEscada: d.w } : { escadaNaBorda: false, larguraEscada: 0 }) })), { ...CAD, de: DIV[DIV.length - 1].a, ate: FO, semCadeiras: true, cor: CREME, cor2: CREME, escadaNaBorda: false, corEspelho: CREME2 }];
/* o fundo aberto: a grama até a frente das cabines e os quatro degraus debaixo delas */
const FRENTE_C = OFFSET(PE0, 7, 64, 48), FUNDO_C = OFFSET(PE0, 18.6, 76, 60), C0 = af(-57, 36.4), C1 = af(-56.6, -29);
const arco = (c, a0, a1, passo, d, f) => { const n = Math.max(1, Math.round((a1 - a0) / passo)); return Array.from({ length: n }, (_, i) => { const p = foraDe(c, a0 + (a1 - a0) * i / n, d), q = foraDe(c, a0 + (a1 - a0) * (i + 1) / n, d); return f({ u: (p[0] + q[0]) / 2, v: (p[1] + q[1]) / 2, w: Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.1, giro: Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD }, i); }).flat(); };
const nm = (a, d, h) => [...foraDe(FIM, a, d), h], N0 = PE(FIM, [66, -39]) - 360, N1 = PE(FIM, [61, 53]);
const linha = (a, b, n, f) => Array.from({ length: n + 1 }, (_, i) => f(a + (b - a) * i / n));
/* o barranco cortado na ponta da lateral, em patamares de terra, e o talude da calçada do leste */
/* O PÓRTICO, em volta do fundo norte: o meio de cada pedaço de face, `d` metros pra fora do fundo da arquibancada */
const noArco = v => { let m = N0, e = 1e9; for (let a = N0; a <= N1; a += 0.2) { const q = Math.abs(foraDe(FIM, a, 11.6)[1] - v); if (q < e) { e = q; m = a; } } return m; };
const face = (a, d) => { const p = foraDe(FIM, a, d), q = foraDe(FIM, a, d + 1); return { u: p[0], v: p[1], giro: Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD }; };
const portao = v => (v > -23 && v < -8) || (v > 28 && v < 47), VP = '#4c8866', VE = '#2f6249', VC = '#3d7a57';
const PORTICO = [...arco(FIM, N0, N1, 2.2, 9.8, g => ({ ...g, w: g.w + 0.5, d: 3.3, h: 0.3, y: 5.9, cor: '#6b6569' })), ...arco(FIM, N0, N1, 0.9, 11.6, (g, i) => [{ ...g, d: 0.16, h: 1.5, y: 4.85, cor: i % 2 ? '#dfe5e8' : '#d3dadf' }, { ...g, w: 0.1, d: 0.26, h: 1.5, y: 4.85, cor: '#b4bec5' }]), ...arco(FIM, N0, N1, 2.2, 11.6, g => ({ ...g, d: 0.3, h: 0.14, y: 6.35, cor: VC })),
  ...arco(FIM, N0, N1, 6.6, 10.8, g => ({ ...g, w: 0.55, d: 1.2, h: 4.9, cor: VP })), ...arco(FIM, N0, N1, 2.2, 9.9, g => ({ ...g, w: g.w + 0.6, d: 3.4, h: 0.07, cor: '#a3694c' })),
  ...arco(FIM, N0, N1, 3.3, 8.55, (g, i) => portao(g.v) ? [{ ...g, w: g.w * 0.94, d: 0.2, h: 3.3, y: 0.1, cor: i % 3 === 2 ? VE : VC }, ...(i % 3 === 2 ? [] : [-1.2, -0.6, 0, 0.6, 1.2].map(x => ({ ...g, u: g.u + Math.cos(g.giro * RAD) * x + 0.14, v: g.v + Math.sin(g.giro * RAD) * x, w: 0.07, d: 0.12, h: 3.3, y: 0.1, cor: '#2c5a43' })))] : []),
  (f => ({ u: f.u, v: f.v, w: 0.12, d: 23, h: 1.3, y: 4.95, giro: f.giro, cor: '#dbe1e5', texto: 'Estádio Bernardo Rubinger de Queiroz', corTexto: '#2f7a4c', textoFace: true, textoLargura: 0.97, textoAltura: 0.8 }))(face(noArco(9), 11.74)),
  (f => ({ u: f.u, v: f.v, w: 0.1, d: 4.2, h: 0.5, y: 2.5, giro: f.giro, cor: VE, texto: 'BILHETERIA VISITANTE', corTexto: '#eef1ec', textoFace: true, textoLargura: 0.95, textoAltura: 0.7 }))(face(noArco(-5), 8.6)), ...[-6.2, -5, -3.8].map(v => ({ ...face(noArco(v), 8.62), w: 0.12, d: 0.45, h: 0.4, y: 1.4, cor: '#16211c' }))];
/* o PRÉDIO PRINCIPAL do lado da rua (a quarta foto): os pilares de concreto, verdes embaixo, com os panos de parede e as frestas; ao lado, os três portões de cobertura em arco no alto da escadaria
   verde, o muro do "seja bem-vindo" e o barranco de grama */
const DEGRAUS = 13, PREDIO = [...linha(-26.4, 11.2, 6, u => [{ u, v: 74.2, w: 0.9, d: 1.5, h: 13.4, cor: '#9f998c' }, { u, v: 74.25, w: 0.96, d: 1.5, h: 6.4, cor: '#3c6b4e' }]).flat(), ...linha(-23.3, 8.1, 5, u => [{ u, v: 73.65, w: 5.3, d: 0.3, h: 5.6, cor: '#38594a' }, { u, v: 73.65, w: 5.3, d: 0.3, h: 3, y: 5.6, cor: '#8a9272' }, { u, v: 73.7, w: 5.3, d: 0.4, h: 0.7, y: 8.6, cor: '#2b302b' }, { u, v: 73.65, w: 5.3, d: 0.3, h: 3, y: 9.3, cor: '#9b997c' }, { u, v: 73.7, w: 5.3, d: 0.4, h: 0.8, y: 12.2, cor: '#2b302b' }]).flat(),
  { u: 35.4, v: 69.8, w: 46, d: 6.4, h: 3.2, cor: '#a59a8b' }, ...[15.2, 19.8, 24.4].flatMap(u => [{ u, v: 73, w: 4.2, d: 0.2, h: 2.7, y: 3.2, cor: VC }, ...linha(-1.8, 1.8, 9, x => ({ u: u + x, v: 73.14, w: 0.07, d: 0.1, h: 2.7, y: 3.2, cor: '#2c5a43' }))]), ...[12.9, 17.5, 22.1, 26.7].map(u => ({ u, v: 73, w: 0.35, d: 0.35, h: 3.2, y: 3.2, cor: VE })),
  ...Array.from({ length: DEGRAUS }, (_, k) => ({ u: 19.8, v: 73.4 + k * 0.5, w: 13.8, d: 0.52, h: 3.2 * (1 - k / DEGRAUS), cor: k % 2 ? '#5f9072' : '#548366' })), ...linha(13.2, 26.4, 7, u => [0, 1, 2, 3].map(k => ({ u, v: 73.8 + k * 1.95, w: 0.07, d: 0.07, h: 1, y: 3.05 - k * 0.96, cor: '#2f6f4b' }))).flat(),
  { u: 43, v: 73, w: 32, d: 0.35, h: 2.4, y: 3.2, cor: '#3f6f50' }, { u: 32.2, v: 73.24, w: 0.1, d: 8.4, h: 1.1, y: 4, giro: 90, cor: '#3f6f50', texto: 'Seja bem-vindo', corTexto: '#e9ece6', textoFace: true, textoLargura: 0.95, textoAltura: 0.75 },
  /* (a grama vai até o meio-fio: ali não tem calçada) */
  ...[[79.4, 66], [84.4, 36], [89.4, 0], [95.4, -40], [100.6, -74]].slice(1).map((b, i, l) => { const a = i ? l[i - 1] : [79.4, 66], du = b[0] - a[0], dv = b[1] - a[1]; return { u: (a[0] + b[0]) / 2, v: (a[1] + b[1]) / 2, w: Math.hypot(du, dv) + 0.2, d: 0.3, h: 0.18, cor: '#d3cbbb', giro: Math.atan2(dv, du) / RAD }; }),
  /* a caixa d'água branca do canto de baixo, o mastro da bandeira e as estacas da corda na beira da grama */
  { u: 72, v: -56.6, w: 2.6, d: 1.5, h: 12.6, cor: '#dedfda' }, { u: 72, v: -56.6, w: 3, d: 2, h: 3.4, y: 12.6, cor: '#e6e7e2' }, { u: 67, v: 47, w: 0.14, d: 0.14, h: 12.5, cor: '#4f9a6c' }, { u: 67, v: 47.9, w: 0.06, d: 1.7, h: 1.2, y: 11, cor: '#e9ece6' }, { u: 67, v: 47.7, w: 0.08, d: 0.6, h: 1.2, y: 11, cor: '#2f7a4c' },
  ...linha(-60, 56, 19, v => ({ u: 86.6 - v * 0.115 + (v < -20 ? 1.2 : 0), v, w: 0.16, d: 0.16, h: 0.9, cor: '#6b5340' })).filter(b => !(b.v > -21 && b.v < -8) && !(b.v > 30 && b.v < 45))];
const ESCADA = [...linha(13.2, 26.4, 7, u => [0.95, 0.5].map(h => ({ cor: '#2f6f4b', malha: [[u - 0.04, 0], [u + 0.04, 0]].map(([x]) => [[x, 73.4, 3.2 + h], [x, 79.9, h]]) }))).flat(), { cor: (i, j) => (i * 3 + j) % 4 ? '#6f9447' : '#64883f', malha: linha(27, 58, 12, u => [[u, 73.2, 3.3], [u, 75.6, 1.9], [u, 78.6, 0.05]]) },
  ...[15.2, 19.8, 24.4].map(u => ({ cor: (i, j) => i % 2 ? '#4a4d4b' : '#5a5e5b', malha: Array.from({ length: 11 }, (_, i) => { const t = Math.PI * i / 10; return [[u - 2.3 * Math.cos(t), 69.6, 6 + 1.1 * Math.sin(t)], [u - 2.3 * Math.cos(t), 74.6, 6 + 1.1 * Math.sin(t)]]; }) }))];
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
    { dentro: OFFSET(PE0, -1.4, 56, 40), fora: PE0, h: [0.12, 0.12], trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#5b9558', semParede: true }] },
    { dentro: PE0, fora: FIM, h: [1.2, 7], trechos: [...LANCE, { de: FO, ate: FE, tipo: 'passagem', normal: true, cor: '#7f8a5c', fora: FRENTE_C, semParede: true }, { de: FE, ate: DIV[0].a + 360, tipo: 'vazio' }] },
    /* os degraus debaixo das cabines; a laje larga atrás do fundo norte e a calçada do leste */
    { dentro: FRENTE_C, fora: FUNDO_C, h: [0.6, 2.8], trechos: [{ de: C0, ate: C1, normal: true, fileiras: 5, cor: '#6a6b60', cor2: '#5f6056', padrao: 'mosaico', mistura: 0.3, semCadeiras: true, corredor: 16, corEscada: '#c9c6bc', vomitorios: false, corFachada: '#4d4a45' }, { de: C1, ate: C0 + 360, tipo: 'vazio' }] },
    { dentro: FIM, fora: OFFSET(FIM, a => a > 210 && a < 316 ? 6 : 11.4, 80, 74), h: [6.2, 6.2], trechos: [{ de: PE(FIM, [-49, -50]) - 360, ate: N0, tipo: 'passagem', alt: 5.4, cor: '#7f6f63', corFachada: '#6e7466' }, { de: N0, ate: N1, tipo: 'passagem', alt: 6.2, cor: '#6b6569', corFachada: '#2f6249', fora: OFFSET(FIM, 8.4, 77, 71) }, { de: N1, ate: PE(FIM, [19, 60.6]), tipo: 'passagem', alt: 7.2, cor: '#a18e7b', fora: OFFSET(FIM, 6, 76, 70), corFachada: '#8f8b82' }, { de: PE(FIM, [19, 60.6]), ate: PE(FIM, [-49, -50]), tipo: 'vazio' }] }
  ],
  fachada: { cor: '#a7a297' },
  telhados: [{ y: 14.7, h: 0.35, cor: '#d3c9ae', cobertura: true, pontos: [[-27.6, 63.2], [12.4, 63.2], [12.4, 72.4], [-27.6, 72.4]], inclina: { de: [0, 63.2], ate: [0, 72.4], dh: -0.6 } }],
  lonas: [...TERRA, ...ESCADA], laminas: PORT,
  blocos: [
    ...TRIBUNA, ...PORTICO, ...PREDIO,
    /* as cabines do fundo aberto: o telhado escuro em panos, os pilares e a parede de trás */
    ...Array.from({ length: 8 }, (_, i) => ({ u: -72, v: -25.4 + i * 8.3, w: 9.6, d: 8.1, h: 0.35, y: 5, cor: i % 2 ? '#5f5557' : '#695e5f', cobertura: true })), { u: -76.4, v: 3.6, w: 0.4, d: 66.6, h: 5, cor: '#6a625c' }, ...linha(-29.4, 36.6, 8, v => ({ u: -67.4, v, w: 0.3, d: 0.3, h: 5, cor: '#8a867d', cobertura: true })), { u: -71.6, v: -30, w: 10, d: 0.3, h: 5, cor: BR }, { u: -71.6, v: 37.2, w: 10, d: 0.3, h: 5, cor: '#8f8b82' },
    /* o muro verde do fundo e a tela alta atrás do gol */
    { u: -57.4, v: 0, w: 0.3, d: 72, h: 1.4, cor: MV }, ...linha(-34, 34, 9, v => ({ u: -57.6, v, w: 0.16, d: 0.16, h: 8.6, cor: '#d9dad5' })), ...[4.4, 6.4, 8.5].map(y => ({ u: -57.6, v: 0, w: 0.05, d: 68, h: 0.06, y, cor: '#c9ccc7' })),
    /* a mureta da calçada do leste */
    ...arco(FIM, PE(FIM, [-30, -50.4]), PE(FIM, [50, -50.8]), 4, 5.9, (g, i) => [{ ...g, d: 0.2, h: 1.6, y: 5.4, cor: i % 5 === 2 ? MV : '#8f9a8c' }]),
    /* os bancos de reserva */
    ...[[-27, 16], [2, 10], [27, 16]].flatMap(([u, w]) => [{ u, v: 39.4, w, d: 1.8, h: 0.15, y: 1.9, cor: '#4c5350' }, { u, v: 40.2, w, d: 0.12, h: 1.9, cor: '#66706b' }]),
    ...[[28, 70], [-44, 71], [12, -64], [-29, -70]].flatMap(([u, v]) => TORRE(u, v, { h: 34, base: 2, topo: 1.7, painel: [5, 7], cores: ['#aeb4b3', '#bcc1bf'] }))
  ],
  vista: [-20, 13, 56, 14, 3, -40, 72],
  entorno: [
    { tipo: 'ruas', cor: '#77736d', lista: [[9, [[62, 160], [77, 100], [84, 66], [89, 36], [94, 0], [100, -40], [106, -78], [124, -112], [160, -170]]], [7, [[104, -80], [40, -81], [-30, -85], [-60, -76], [-70, -58], [-70, -34]]], [7, [[78, 98], [70, 87], [60, 81], [36, 83], [0, 83], [-50, 79], [-64, 68], [-74, 48]]], [6, [[60, 81], [70, 74], [84, 60]]]] },
    { tipo: 'piso', pts: [[76, 54], [82, 52], [87, 22], [90, -8], [95, -44], [100, -72], [97, -77], [52, -77], [52, -60], [68, -50], [79, -34], [82, -14], [82, 20], [79, 44]], padrao: 'liso', cor: '#6f9a48', y: 0.05 }, ...[[-15, 7], [37, 8]].map(([v, h]) => ({ tipo: 'piso', pts: [[79, v - h], [93 - v * 0.13, v - h], [93 - v * 0.13, v + h], [79, v + h]], padrao: 'liso', cor: '#6a5f59', y: 0.08 })), { tipo: 'palmeiras', pts: [[60, -47, 9], [66, -51, 9], [74, -48, 8], [78, -46, 8], [32, 76, 8], [40, 75, 9], [47, 76, 8], [53, 75, 8]] }, { tipo: 'grama', u: 4, v: -72, w: 74, d: 12, cor: '#62803f' }, { tipo: 'piso', pts: [[-30, 90], [40, 90], [66, 96], [60, 160], [-34, 160]], padrao: 'liso', cor: '#8b7d74' }, { tipo: 'piso', pts: [[34, 88], [68, 88], [66, 104], [38, 100]], padrao: 'liso', cor: '#a5764a' },
    { tipo: 'arvores', u: -122, v: 20, w: 70, d: 180, n: 90 }, { tipo: 'arvores', u: 0, v: -98, w: 170, d: 20, n: 30 }, { tipo: 'arvores', u: 140, v: 0, w: 50, d: 200, n: 26 }, { tipo: 'arvores', u: -66, v: 104, w: 40, d: 30, n: 18 },
    { tipo: 'arvores', pts: [[20, -67, 6], [35, -65, 4], [57, -68, 5], [69, 76, 6], [-65, 47, 5], [-74, 50, 5]] }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha, pelas fotos do dono de 28/12/2026): a casa 1, a escadaria do prédio principal; a casa 2, os portões do pórtico
     mais perto da curva; a visitante, os do outro lado, junto da bilheteria dela. Pra sessão dos arredores */
  entradas: { rumo: 359.6, centro: [-18.6265115, -46.503068], meioDoCampo: [0.8, 0.8], pontos: [{ k: 'entrada', de: 'mamore', u: 20, v: 81 }, { k: 'entrada', de: 'mamore', u: 82, v: 37 }, { k: 'entrada', de: 'visitante', u: 83, v: -15 }] },
  jogo: { mandante1: [86, 118], mandante2: [40, 62], mandante3: [254, 286], visitante: [168, 192], tunelMandante: 102, tunelVisitante: 180, folgaPM: 3,
          fracao: { mandante1: 0.55, mandante2: 0.55, mandante3: 0.5, visitante1: 0.75, visitante2: 0.75, visitante3: 0.75 },
          torcidas: { independente_do_mamore: 'mandante1' } }
};
