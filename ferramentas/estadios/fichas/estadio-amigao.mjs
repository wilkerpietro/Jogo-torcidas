/* AMIGÃO (Estádio Governador Ernani Sátyro, Treze e Campinense, Campina Grande) — refeito em 25/12/2026 pelas fotos da lista e pelo
   satélite de perto (8 px/m), medido ponto a ponto. No quadro a lateral da cobertura fica EMBAIXO.
   O MEIO DO CAMPO (o círculo e as linhas) cai em (3,3; 5,2) do contorno do mapa; a ficha é centrada nele. O rumo, 173,7, confere.
   O SATÉLITE É OBLÍQUO: pelas torres de luz (o pé e o alto de cada uma), o que é alto aparece 0,27 m mais pra esquerda e 0,2 m mais
   pra baixo a cada metro. `S(u, v, h)` desfaz isso, e os dois muros dos fundos ficam à mesma distância do campo.
   Irmão do Almeidão:
   · A LATERAL DE CIMA é um lance só, de 30 m, com o corredor corrido que o dono já tinha explicado (não é divisa de andar), as
     escadas brancas largas, uma boca no meio de cada vão com a meia escada branca por cima e a vala do meio;
   · A DE BAIXO tem dois lances: o de baixo, de concreto, e o de cima, de u -67 a 72. A metade da direita dele fica debaixo da laje
     escura de 9 gomos, com cadeiras em blocos de cor (interna 1; as azuis, internas 2 e 3); a da esquerda é degrau descoberto;
   · OS FUNDOS são de terra e mato, com o caminho claro no meio, os tocos dos pilares, a casa branca do da esquerda e o muro.
   ESTIMADO: as alturas; as cadeiras debaixo da laje; o desenho dos losangos do muro (a externa 4 e a foto que o dono mandou em
   17/11/2026; na externa 3 o muro aparece todo branco). */
import { CURVA, PE, FUNDURA, noAng, RAIO } from '../medir.mjs';
const RAD = Math.PI / 180;
const S = (u, v, h) => [u - 3.3 + 0.27 * (h || 0), v - 5.2 + 0.2 * (h || 0)], SS = (l, h) => l.map(([u, v]) => S(u, v, h));
const C1 = '#d3cdc0', C2 = '#c9c2b4', ESC = '#aaa395', BRANCO = '#f0ede3', TERRA = '#b3a289', MATO = '#6f8a55', CAMINHO = '#e3dcc6';
const PISTA_D = { a: 72.4, b: 42.2, r: 35 }, PISTA_F = { a: 77.7, b: 48.2, r: 41 };
const FRENTE = CURVA(SS([[91, 0], [91, 10], [89.5, 24], [86.5, 33], [83, 38.6], [74, 48], [60, 57.6], [43, 65.6], [24, 71], [8, 73], [-3, 72.6], [-17, 71.4], [-36, 66], [-54, 58], [-67, 49], [-76, 38.4], [-82, 22], [-83.4, 8], [-83.2, 0], [-81.6, -10], [-79, -20], [-74.6, -28.4], [-67, -37], [-55, -46.6], [-37, -55.6], [-17, -61], [3, -62.6], [24, -61], [43, -56.6], [60, -48.6], [75, -37], [82.6, -28], [88.6, -12]], 1.6), 87, 67);
const FORA = CURVA([...SS([[127.5, 5], [126, 22], [121, 38], [114, 50]], 6), ...SS([[105, 50.6], [99, 59], [92, 67.6], [83, 75.6], [74, 82.6], [62, 89], [50.5, 93.6], [38, 97.4], [26, 100], [12, 102], [0, 102.6], [-13, 101.6], [-25, 99.6], [-37, 96.8], [-49, 93], [-61, 88], [-72, 82], [-84, 75], [-92, 67.6], [-100, 58.6], [-106, 50.6]], 13.5), ...SS([[-114, 43], [-118, 34], [-122, 20], [-124, 5], [-124, -5], [-121, -22], [-116, -36]], 6),
  ...SS([[-107, -43], [-99, -53], [-92, -60.4], [-82, -69], [-73, -75.4], [-58, -84], [-30, -93], [3, -96], [34, -93], [58, -85], [76, -76], [85, -68.6], [95, -59], [102, -50.6]], 13.5), ...SS([[114, -45], [122, -28], [126, -12]], 6)], 126, 101);
const MEIO = CURVA([...SS([[90, -52], [80, -61.6], [72, -67], [64, -71], [50, -77], [36, -81.6], [20, -84.6], [3, -86], [-15, -85], [-30, -81.6], [-45, -76.6], [-58, -71], [-67, -66.8], [-80, -58]], 10), [-100, 0], [0, 90], [100, 0]], 100, 84);
const ALTO = CURVA([...SS([[98, -66], [88, -74], [76, -81], [66, -86.4], [50, -93], [30, -98.6], [10, -101.6], [-10, -101.4], [-25, -99], [-42, -94.4], [-58, -88], [-74, -80.4], [-90, -70]], 17), [-120, 0], [0, 110], [120, 0]], 119, 101);
const TETO_F = CURVA([...SS([[100, -88], [84.6, -98], [75, -102.4], [60, -108.4], [46, -113], [28, -117.4], [12, -119.4], [-3, -119.8], [-25, -115], [-60, -102], [-90, -84]], 25), [-122, 0], [0, 110], [122, 0]], 121, 120);
const TETO_D = CURVA([...SS([[90, -58], [76, -67], [65, -72.6], [55, -77], [43, -82], [30, -86.4], [20, -88.4], [10, -89.6], [-3, -90.2], [-30, -87], [-60, -76], [-90, -56]], 27), [-104, 0], [0, 92], [104, 0]], 104, 90);
const af = (u, v) => PE(FRENTE, S(u, v, 1.6)), am = (u, v) => PE(MEIO, S(u, v, 10));
const H1 = 1.6, I1 = 0.4, H2 = 10.6, I2 = 0.5;
/* o corredor corrido do meio (um fio mais escuro) e a meia escada branca por cima de cada boca */
const PINTA = (L, meia) => (x, y, rnd) => y > 0.615 && y < 0.635 ? '#b5ae9f' : meia && y > 0.72 && Math.abs(x - 0.5) * L < 1 ? BRANCO : null;
const DEGRAU = { cor: C1, cor2: C2, padrao: 'mosaico', mistura: 0.2, semCadeiras: true, espelhoPintado: true, normal: true, corredor: 0, corEscada: BRANCO, corEspelhoEscada: '#dcd8cc', larguraEscada: 1.8, corredorFrente: 1.2, vomitorios: false, paredeAtras: true, parapeito: 1.2, corFachada: '#cdc7ba', corLado: '#c9c3b5' };
const BOCA = f => ({ vomitorios: { em: [0.5], f, larg: 4, fundo: 3.4, cor: '#35332f', corParapeito: '#e4dfd3' } });
const VOLTA = (divs, mais) => divs.slice(0, -1).map((d, i) => { let ate = divs[i + 1][0]; while (ate <= d[0]) ate += 360; return { de: d[0], ate, escadaNaBorda: i > 0, ...mais, ...d[1] }; });
const A = { td: af(83.4, 38.2), te: af(-76.6, 37.4), be: af(-73.6, -29.6), bd: af(83, -27.4) };
const VALA = { em: af(3, 73), larg: 9, fileiras: 18, porta: 2.8, larguraPorta: 7.4, corParede: '#b7b0a2', corBeira: '#dcd7cb', corPiso: '#c6bfb1' };
const comBoca = L => ({ ...BOCA(0.63), pinta: PINTA(L, true) }), sem = { pinta: PINTA(1, false) };
const CIMA = VOLTA([[A.td, comBoca(20)], [af(74, 48), comBoca(20)], [af(60.6, 57.4), comBoca(21)], [af(43.4, 65.4), comBoca(22)], [af(23.6, 71), { ...comBoca(22) }], [af(12, 72.8), { ...sem, escadaNaBorda: false, portoes: [VALA] }], [af(-6, 72.4), { ...sem, escadaNaBorda: false, ...BOCA(0.63), pinta: PINTA(12, true) }], [af(-17, 71.4), comBoca(22)], [af(-36, 66), comBoca(22)], [af(-54, 58), comBoca(20)], [af(-67, 49), comBoca(20)], [A.te]], { ...DEGRAU, dentro: FRENTE, fora: FORA });
const F2 = { fora: MEIO, pinta: null };
const BAIXO = VOLTA([[A.be, comBoca(20)], [af(-67, -37), comBoca(20)], [af(-54, -47.2), sem], [af(-46, -51.6), { ...F2, escadaNaBorda: false }], [af(-36, -56), F2], [af(-16.4, -61), F2], [af(3.6, -62.6), F2], [af(24, -61), F2], [af(44, -56.4), F2], [af(54, -52), { ...sem, escadaNaBorda: false }], [af(61, -48), comBoca(20)], [af(75, -37), comBoca(20)], [A.bd]], { ...DEGRAU, dentro: FRENTE, fora: FORA });
const FUNDO_G = { dentro: FRENTE, fora: FORA, h: [1.2, 6], inclinacao: null, cor: TERRA, cor2: '#a39377', padrao: 'mosaico', mistura: 0.45, pinta: (x, y, rnd) => y > 0.41 && y < 0.54 ? CAMINHO : y > 0.56 ? (rnd() < 0.55 ? MATO : rnd() < 0.4 ? '#8d8a62' : null) : null, semCadeiras: true, espelhoPintado: true, normal: true, corredor: 0, vomitorios: false, paredeAtras: true, corFachada: '#e2ded3', corLado: '#c3bdaf', parapeito: 1.8 };

/* o lance de cima: degrau descoberto na esquerda; debaixo da laje, os blocos de cadeira, do vermelho (perto do meio) ao amarelo (na ponta) */
const T0 = am(-67, -66.8), TM = am(-3, -86), T1 = am(71.4, -67.4);
const CORES = [['#a8353a', '#973036'], ['#2c4a93', '#27427f'], ['#2c4a93', '#27427f'], ['#2c4a93', '#27427f'], ['#2f6b4a', '#2a5f42'], ['#2f6b4a', '#2a5f42'], ['#d9ad33', '#c99f2c'], ['#d9ad33', '#c99f2c']];
const CAD = { padrao: 'mosaico', mistura: 0.3, normal: true, corredor: 0, escadaNaBorda: true, larguraEscada: 1.6, corEscada: '#cfc9bc', corEspelhoEscada: ESC, corDegrau: '#aaa395', corredorFrente: 1.6, paredeAtras: true, parapeito: 3, corFachada: '#a29b8d', corLado: '#c3bdaf' };
const ALTO_B = [...VOLTA([[T0, comBoca(12)], [am(-58, -71), comBoca(13)], [am(-46, -76.2), comBoca(13)], [am(-34, -80.4), comBoca(13)], [am(-22, -83.6), comBoca(16)], [TM]], DEGRAU).map(t => ({ ...t, escadaNaBorda: false, vomitorios: { ...t.vomitorios, f: 0.1, larg: 3 }, pinta: (x, y) => y > 0.4 && y < 0.9 && Math.abs(x - 0.5) < 0.07 ? BRANCO : null })),
  ...CORES.map(([cor, cor2], i) => ({ de: TM + (T1 - TM) * i / 8, ate: TM + (T1 - TM) * (i + 1) / 8, ...CAD, cor, cor2, vomitorios: { em: [0.5], f: 0.16, larg: 3, fundo: 2.4, corParapeito: '#dcd7cb', cor: '#35332f' } }))];
const TA = PE(TETO_D, S(-3, -90.2, 27)), TB = PE(TETO_D, S(65, -72.6, 27));
/* a FACHADA da cobertura (externa 2): os pilares curvos, os quebra-sóis em pé entre eles e, embaixo, os arcos claros */
const CURVO = (ang, topo, esp, cor, larg, de) => { const q0 = noAng(MEIO, ang, 0), prof = FUNDURA(MEIO, ALTO, ang) + (topo > 20 ? 4 : 1.5), a = noAng(MEIO, ang - 3), b = noAng(MEIO, ang + 3), L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L, ate = [q0[0] + nx * prof, q0[1] + ny * prof], x = h => prof - 12 + 12 * Math.pow(h / (topo > 20 ? 24.5 : topo), 2), h0 = de || 0, hs = Array.from({ length: 8 }, (_, i) => h0 + (topo - h0) * i / 7);
  return { de: q0, ate, esp, cor, perfil: [...hs.map(h => [x(h), h]), ...hs.slice().reverse().map(h => [x(h) - larg, h])] }; };
const FACHADA = Array.from({ length: 21 }, (_, i) => T0 + (T1 - T0) * i / 20).flatMap((a, i, l) => { const alto = a > TM - 1 ? 24.6 : 16.4, out = [CURVO(a, alto, 1.1, '#a59e90', 2.2)];
  if (i < l.length - 1) for (let k = 1; k <= 6; k++) { const t = k / 7; out.push(CURVO(a + (l[i + 1] - a) * t, alto - 0.6, 0.22, '#b9b2a4', 1.1, 3.4 + 2 * Math.sqrt(1 - (2 * t - 1) ** 2))); } return out; });
/* as duas paredes grandes que fecham as pontas da parte coberta (externa 2): a frente curva e, em cima, a ponta da laje */
const ASA = ang => { const c = CURVO(ang, 24.6, 0.9, '#a39c8e', 1), n = c.perfil.length / 2, fora = c.perfil.slice(0, n), P = fora[n - 1][0]; return { ...c, perfil: [...fora, [3, 26.8], [2, 25.6], [P - 7, 20.4], [P - 8, 17.6], [1, 9.4], [1, 7.6], [fora[0][0] - 5, 0]] }; };
const LOSANGOS = [[A.bd - 360, A.td], [A.te, A.be]].flatMap(([a0, a1]) => { const out = [], da = 3.2 / 124 / RAD; let i = 0;
  for (let a = a0 + 2.4; a < a1 - 2.4; a += da, i++) for (const fiada of [0, 1]) { const am2 = a + (fiada ? da / 2 : 0), [u, v] = noAng(FORA, am2, 0.3); out.push({ u, v, w: 0.3, d: 1.7, h: 1.5, y: 0.5 + fiada * 1.5, cor: (i + fiada) % 2 ? '#1d2c5e' : '#c9404f', giro: am2 }); }
  return out; });
const TOCOS = [[A.bd - 360, A.td], [A.te, A.be]].flatMap(([a0, a1]) => [0.16, 0.37, 0.57, 0.76, 0.9].flatMap((f, j) => Array.from({ length: 10 }, (_, i) => { const a = a0 + 4 + (a1 - a0 - 8) * (i + (j % 2) * 0.4 + 0.3) / 10, r = RAIO(FRENTE, a) + (RAIO(FORA, a) - RAIO(FRENTE, a)) * f; return { u: r * Math.cos(a * RAD), v: r * Math.sin(a * RAD), w: 0.55, d: 0.55, h: 1.7, y: 1.2 + 4.8 * f, cor: '#c3bdaf', giro: a }; })));
const PONTES = [[23, 69.6], [42, 63.6], [48, 61], [59.4, 55.4], [72, 46.4], [-16.6, 69.4], [-34.6, 64], [-41, 61], [-52, 56], [-65, 47.4], [-53, -45], [23.4, -58.6], [60, -46.4]].map(([u, v]) => { const a = af(u, v), [x, y] = noAng(FRENTE, a, -2.2), n = noAng(FRENTE, a + 2), m = noAng(FRENTE, a - 2); return { u: x, v: y, w: 5, d: 1.8, h: 0.5, y: 0.9, giro: Math.atan2(n[1] - m[1], n[0] - m[0]) / RAD - 90, cor: '#d9d6cd' }; });
const TORRE = (u0, v0) => { const [u, v] = S(u0, v0); return [{ u, v, w: 7.6, d: 7.6, h: 0.5, redondo: true, cor: '#dcd6c6' }, { u, v, w: 1.9, d: 1.9, h: 28, redondo: true, cor: '#e6e4dd' }, { u, v, w: 5.8, d: 5.8, h: 0.8, y: 28, redondo: true, cor: '#eceae4' }, { u, v, w: 3, d: 3, h: 1.4, y: 28.8, redondo: true, cor: '#8f8b82' },
  ...Array.from({ length: 10 }, (_, i) => { const a = (Math.atan2(-v, -u) / RAD - 90 + i * 20) * RAD; return { u: u + 2.7 * Math.cos(a), v: v + 2.7 * Math.sin(a), w: 0.5, d: 1.1, h: 2, y: 29, giro: a / RAD, cor: '#dfe3e3' }; })]; };
const luzes = Array.from({ length: 22 }, (_, i) => { const a = TA + (TB - TA) * (i < 11 ? 0.06 + i * 0.026 : 0.66 + (i - 11) * 0.026), [u, v] = noAng(TETO_D, a, 0.4); return { u, v, w: 0.4, d: 1.1, h: 1, y: 27.4, giro: a, cor: '#dfe3e3', cobertura: true }; });

export default {
  id: 'estadio-amigao', nome: 'Amigão', clubes: ['treze', 'campinense'], norte: 173.7, vazado: 0.32, folga: 16,
  chao: { cor: '#b8a78a' },
  campo: { corMargem: '#6f9450' },
  corMureta: '#e2ded3', corPiso: C2, alambrado: false, muro: { cor: '#d9d5ca' },
  aneis: [
    { dentro: PISTA_D, fora: PISTA_F, trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#9d968c' }] },
    { dentro: PISTA_F, fora: FRENTE, trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#718a4e' }] },
    { dentro: FRENTE, fora: FORA, h: [H1, 13.4], inclinacao: I1, trechos: [{ de: A.bd - 360, ate: A.td, ...FUNDO_G }, ...CIMA, { de: A.te, ate: A.be, ...FUNDO_G }, ...BAIXO] },
    { dentro: MEIO, fora: ALTO, h: [H2, 18], inclinacao: I2, frenteDe: 8, muretaAlt: 1, normal: true, fundoLaje: { esp: 1, cor: '#a19a8c' }, forro: { larg: 6, cor: '#77716a', fundo: '#625d55' }, corMureta: '#e2ded3',
      trechos: [...ALTO_B.map(t => ({ ...t, paredeDe: 16 })), { de: T1, ate: T0 + 360, tipo: 'vazio' }] }
  ],
  fachada: { cor: '#cdc7ba' },
  coberturasAnel: [
    { dentro: TETO_D, fora: TETO_F, de: TA, ate: TB, n: 9, normal: true, h: 24.6, cai: -2.4, cor: '#575350', cor2: '#605c58', corBaixo: '#b3aa98', luzBaixo: 0.4, beiral: [2.4, 0.8], corBeiral: '#aea799', nervuras: false,
      trelicas: { angs: Array.from({ length: 10 }, (_, i) => TA + (TB - TA) * i / 9), esp: 0.7, alt: 0.7, cor: '#8f897e' } }
  ],
  laminas: [...FACHADA, ASA(T1 - 0.4)],
  telhados: [
    { pontos: SS([[-0.8, 54], [7, 54], [7.4, 73], [-1, 73]]), y: 0.13, h: 0.05, cor: '#c3ac8a', cobertura: false },
    { pontos: SS([[-120.6, 28.4], [-104.4, 29], [-105.6, 18.6], [-121.4, 19.8]]), y: 0, h: 8.4, cor: '#ecebe6', cobertura: false }, { pontos: SS([[-122, 19], [-117.6, 19], [-118.4, 13.6], [-122.6, 13.6]]), y: 0, h: 7.6, cor: '#c3c9cc', cobertura: false },
    { pontos: SS([[83.4, -25], [87.6, -20.6], [95, -24.6], [91.6, -30]], 3), y: 0, h: 5, cor: '#ecebe6', cobertura: false }
  ],
  blocos: [
    ...[[-26.6, 11, -49.8], [-5, 9, -49.8], [10, 8, -48.8], [35, 10, -49]].flatMap(([u0, w, v0]) => { const [u, v] = S(u0, v0); return [{ u, v, w, d: 2.6, h: 2, cor: '#ecece8' }, { u: u + 3, v: v - 2.2, w: 7, d: 2.4, h: 0.12, y: 0.12, cor: '#77736a' }]; }),
    ...PONTES, ...TOCOS, ...LOSANGOS, ...luzes, ...TORRE(90, 87), ...TORRE(2, 113), ...TORRE(-85, 87), ...TORRE(-84, -78),
    /* as três escadas de fora, nas pontas das laterais */
    ...[[A.te, [-106, 49.6], 1], [A.be, [-107, -42.6], 1], [A.bd, [108, -42], 1]].flatMap(([a, p1, s]) => Array.from({ length: 9 }, (_, i) => { const f = (i + 0.5) / 9, p = noAng(FRENTE, a), q = S(p1[0], p1[1], 13), u = p[0] + (q[0] - p[0]) * f, v = p[1] + (q[1] - p[1]) * f - Math.sign(p[1]) * 2; return { u, v, w: 3.6, d: 3, h: 1.4 + 11 * f, giro: Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD, cor: '#b0a99b' }; }))
  ],
  vista: [6, 21, -98, 8, 0, 0, 62],
  entorno: [
    { tipo: 'estacionamento', u: 158, v: -70, w: 60, d: 110, cheio: 0.03, cor: '#a89f8e' }, { tipo: 'estacionamento', u: 90, v: -140, w: 130, d: 34, cheio: 0.03, cor: '#a89f8e' }, { tipo: 'ruas', cor: '#a89f8e', lista: [[9, SS([[122, 60], [134, 30], [136, -10], [126, -44], [96, -76], [84, -92]])], [16, SS([[130, 150], [132, 60], [150, 20], [152, -140]])], [8, [[0, 112], [0, 170]]]] },
    { tipo: 'piso', pts: SS([[36, 128], [70, 118], [62, 98], [28, 108]]), padrao: 'liso', cor: '#d3cbbb' }, { tipo: 'predio', u: 44, v: 114, w: 26, d: 16, h: 4, giro: -16, cor: '#e2dfd6', cor2: '#d0ccc0' }, { tipo: 'predio', u: -62, v: 110, w: 36, d: 12, h: 4, giro: 16, cor: '#dcd7ca', cor2: '#c9c3b5' },
    { tipo: 'arvores', pts: [[105, 110, 6], [-160, 36, 5], [-158, 24, 4], [-155, 66, 5], [-130, -90, 5], [-118, -112, 8], [-142, -120, 7], [2, -136, 6], [22, -132, 6], [124, -58, 5], [110, -82, 5], [-130, 26, 3], [168, 48, 6], [166, -4, 5]] },
    { tipo: 'casas', u: 0, v: 190, nu: 16, nv: 2, passo: 14 }, { tipo: 'predio', u: 86, v: 196, w: 16, d: 14, h: 36, cor: '#d9b23c', cor2: '#2f5f9a' }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, na frente da fachada da cobertura; a casa 2, na ponta
     esquerda da mesma lateral; a visitante, na lateral de cima. Pra sessão dos arredores */
  entradas: { rumo: 173.7, centro: [-7.253922, -35.88088], meioDoCampo: [3.3, 5.2], pontos: [{ k: 'entrada', de: 'treze', u: 34, v: -122 }, { k: 'entrada', de: 'treze', u: -84, v: -84 }, { k: 'entrada', de: 'visitante', u: -72, v: 90 }] },
  jogo: { mandante1: [256, 286], mandante2: [216, 244], mandante3: [30, 56], visitante: [112, 148], tunelMandante: 270, tunelVisitante: 128, folgaPM: 3,
          fracao: { mandante1: 0.5, mandante2: 0.5, mandante3: 0.55, visitante1: 0.55, visitante2: 0.55, visitante3: 0.55 },
          torcidas: { torcida_jovem_do_galo: 'mandante1', faccao_jovem: 'mandante1' } }
};
