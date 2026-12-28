/* ALMEIDÃO (Estádio José Américo de Almeida Filho, Botafogo/PB, João Pessoa) — refeito em 25/12/2026 pelas fotos da lista e pelo
   satélite de perto (8 px/m), medido ponto a ponto. No quadro a lateral da cobertura fica EM CIMA.
   O MEIO DO CAMPO (as duas áreas e as laterais) cai em (1,2; -1,85) do contorno do mapa; a ficha é centrada nele. O rumo, 0,7 grau,
   confere com as linhas. O satélite aqui é quase a prumo.
   · A LATERAL DE CIMA tem DOIS LANCES: o de baixo, de concreto, de 16 m no meio e uns 26 nas pontas, e o de cima, das cadeiras
     (blocos amarelos e verdes), que vai de u -63 a 71 e acaba em dois cortes retos. A versão anterior era um lance só.
   · A COBERTURA é uma laje escura em 14 gomos, com uma lâmina clara entre um e outro, só até u 29; dali pra direita o lance de
     cima é descoberto.
   · A LATERAL DE BAIXO é um lance só, de 35 m, com dez bocas numa linha, a vala larga do meio e a faixa rebaixada em u -40.
   · OS FUNDOS são de grama, com a trilha escura, as fileiras de tocos dos pilares e o muro de fora.
   A PINTURA: concreto claro e gasto, igual nas duas laterais (o dono: "é da cor da outra, foi só a sombra").
   ESTIMADO: as alturas, pela sombra no satélite (o muro de fora das pontas uns 12 m, a cobertura uns 27). */
import { CURVA, PE, FUNDURA, noAng, RAIO, faixa } from '../medir.mjs';
const RAD = Math.PI / 180;
const S = (u, v) => [u - 1.2, v + 1.85], SS = l => l.map(([u, v]) => S(u, v));
const C1 = '#cbc5b8', C2 = '#c0b9ab', ESC = '#a29b8c', AMA = '#d8aa2e', VERDE = '#2f4b3d', VERDE2 = '#5c9669', GRAMA = '#5f8f4c', MATO = '#4f8142', LIMPO = '#d3cdc1';
const PISTA_D = { a: 70.5, b: 43.7, r: 36 }, PISTA_F = { a: 77, b: 51.5, r: 43 };
const FRENTE = CURVA(SS([[85.5, 0], [84.4, 15], [82, 26], [79.5, 32], [73, 41], [60, 50.5], [41, 59.5], [22, 65], [2, 66.6], [-18, 65], [-38, 60], [-55.5, 52], [-69, 42.5], [-79, 32], [-82, 22], [-84.7, 12], [-85.5, 0], [-84.8, -12], [-82, -25], [-78, -34], [-70, -44.5], [-58, -54.5], [-44, -60.5], [-34, -64.5], [-18, -68.3], [-6, -69.8], [8, -70], [22, -67.8], [42, -62.6], [50, -59], [60, -54], [71, -45], [79, -37], [82, -26], [85, -12]]), 85, 68);
const FORA = CURVA(SS([[116, 0], [115, 12], [113, 24], [108, 42], [97, 57.5], [88, 67], [77, 76], [62, 82], [30, 90], [0, 91], [-40, 88], [-71, 75.6], [-80, 69], [-90, 61], [-98, 52], [-105, 43], [-110, 28], [-113, 12], [-114.6, 0], [-113.6, -15], [-110, -30], [-104.6, -49], [-97, -60], [-88, -70], [-78, -78], [-65, -86.6], [-50, -94], [-35, -99], [-18, -102.6], [0, -104], [18, -102.6], [38, -98.6], [58, -92], [72, -85], [85, -76], [95, -66], [104, -55], [109, -42], [113.6, -22]]), 115, 98);
/* a frente do lance de cima e o fundo dele */
const MEIO = CURVA(SS([[100, 0], [84, 58], [71, 68.6], [63, 72.6], [55, 76], [45, 79.6], [32, 82.4], [10, 82.8], [-10, 81.6], [-27, 78.6], [-43, 74], [-55, 69.2], [-63, 65.4], [-76, 56], [-100, 0], [0, -90]]), 99, 84);
const ALTO = CURVA(SS([[120, 0], [98, 76], [85, 88], [75, 94], [62, 99.6], [50, 103.6], [35, 106.6], [10, 108.6], [-5, 108.4], [-25, 106], [-45, 101], [-63, 94.6], [-78, 88], [-92, 78], [-120, 0], [0, -110]]), 119, 109);
const TETO_F = CURVA(SS([[120, 0], [90, 95], [60, 107], [34, 114.4], [10, 117], [-5, 116.6], [-25, 114], [-45, 109.6], [-63, 103.2], [-81, 95.4], [-94, 87], [-120, 0], [0, -110]]), 119, 118);
const af = (u, v) => PE(FRENTE, S(u, v)), am = (u, v) => PE(MEIO, S(u, v));
const H1 = 1.6, I1 = 0.38, H2 = 10.4, I2 = 0.5;
const DEGRAU = { cor: C1, cor2: C2, padrao: 'mosaico', mistura: 0.22, semCadeiras: true, espelhoPintado: true, normal: true, corredor: 0, corEscada: '#d8d3c8', corEspelhoEscada: ESC, larguraEscada: 1, corredorFrente: 1.2, vomitorios: false, paredeAtras: true, parapeito: 1.2, corFachada: '#b9b3a6', corLado: '#c4beb1' };
const VOLTA = (divs, bocas, mais) => divs.slice(0, -1).map((d, i) => { let ate = divs[i + 1][0]; while (ate <= d[0]) ate += 360; const bs = bocas.map(a => { let x = a; while (x < d[0]) x += 360; while (x >= d[0] + 360) x -= 360; return x; }).filter(a => a < ate);
  return { de: d[0], ate, escadaNaBorda: i > 0, ...mais, ...(bs.length ? { vomitorios: { angulos: bs, f: 0.56, larg: 4, fundo: 3.6, cor: '#35332f', corParapeito: '#dcd7cc' } } : {}), ...d[1] }; });
/* os fundos de grama: a trilha escura a dois terços da subida */
const FUNDO_G = { dentro: FRENTE, fora: FORA, h: [1.2, 6.6], cor: GRAMA, cor2: MATO, padrao: 'mosaico', mistura: 0.45, pinta: (x, y, rnd) => y > 0.6 && y < 0.74 ? (rnd() < 0.3 ? '#6b665c' : '#7a756a') : null, semCadeiras: true, espelhoPintado: true, normal: true, corredor: 0, vomitorios: false, paredeAtras: true, corFachada: '#9d978b', corLado: '#b9b3a6', parapeito: 1.6 };
const A = { td: af(80, 31.4), te: af(-79.4, 31.6), be: af(-77.6, -34.6), bd: af(79, -37) };
/* o canto direito de cima foi lavado: mais claro, com a ponta escura (satélite) */
const CLARO = { cor: LIMPO, cor2: C1 }, ESCURO = { cor: '#aca696', cor2: '#a49d8d' };
const CIMA = VOLTA([[A.td, ESCURO], [af(74, 40), CLARO], [af(60, 50.5), CLARO], [am(71, 68.6) < 0 ? 0 : af(51.6, 55), { ...CLARO, fora: MEIO }], [af(41, 59.5), { fora: MEIO }], [af(22, 65), { fora: MEIO }], [af(2, 66.6), { fora: MEIO }], [af(-18, 65), { fora: MEIO }], [af(-38, 60), { fora: MEIO }], [af(-48.6, 55.6), {}], [af(-55.5, 52), {}], [af(-69, 42.5), {}], [A.te]],
  [[73, 56], [85.6, 42], [-80.6, 41.6], [-64, 55]].map(([u, v]) => af(u * 0.93, v * 0.93)), DEGRAU);
const VALA = { em: af(1.2, -70), larg: 9, fileiras: 14, porta: 2.6, larguraPorta: 7.4, corParede: '#a9a294', corBeira: '#d5d0c5', corPiso: '#bdb6a8' };
const REBAIXO = { cor: '#8f897d', cor2: '#8a8478', corredor: 0 };
const BOCAS_B = [[-90.5, -53], [-75, -67.5], [-55.5, -78], [-33.5, -86.5], [-10.5, -91], [13, -91], [36.5, -87], [59.5, -79], [79, -68]].map(([u, v]) => af(u, v));
const BAIXO = VOLTA([[A.be, {}], [af(-70, -44.5), {}], [af(-58, -54.5), {}], [af(-43.4, -60.8), REBAIXO], [af(-34.6, -64.2), {}], [af(-18, -68.3), {}], [af(-6.6, -69.8), { portoes: [VALA] }], [af(9, -70), {}], [af(22, -67.8), {}], [af(42, -62.6), {}], [af(60, -54), {}], [af(71, -45), { vomitorios: { em: [0.5], f: 0.56, larg: 4, fundo: 3.6, cor: '#35332f', corParapeito: '#dcd7cc' } }], [A.bd]], BOCAS_B, { ...DEGRAU, dentro: FRENTE, fora: FORA });

/* o lance de cima: debaixo da laje, blocos de cadeira amarelos e verdes separados por concreto; na ponta direita, só o degrau */
const T0 = am(71, 68.6), T1 = am(-63, 65.4), TM = am(29, 82.4), NB = 12;
const CAD = { padrao: 'mosaico', mistura: 0.25, normal: true, corredor: 0, escadaNaBorda: true, larguraEscada: 2.2, corEscada: '#bdb7aa', corEspelhoEscada: ESC, corDegrau: '#a7a194', corredorFrente: 1.6, paredeAtras: true, parapeito: 2.4, corFachada: '#8f897c', corLado: '#c4beb1' };
const ALTO_B = [...VOLTA([[T0, CLARO], [am(57, 75.2), CLARO], [am(44, 80), {}], [TM]], [[66.5, 71], [57, 75.4], [44, 80], [34, 82.2]].map(([u, v]) => am(u, v)), { ...DEGRAU }).map(t => ({ ...t, vomitorios: t.vomitorios && { ...t.vomitorios, f: 0.06, larg: 3 } })),
  ...Array.from({ length: NB }, (_, i) => ({ de: TM + (T1 - TM) * i / NB, ate: TM + (T1 - TM) * (i + 1) / NB, ...CAD, cor: i % 2 ? AMA : VERDE, cor2: i % 2 ? '#c89a24' : (i % 4 ? VERDE2 : '#263d32'), vomitorios: { em: [0.5], f: 0.02, larg: 3, fundo: 2.4, corParapeito: '#cfc9bd', cor: '#35332f' } }))];
const N_TETO = 14, TA = PE(MEIO, S(29.4, 82.4)), TB = T1;

/* A FACHADA da cobertura (externa 4): os pilares curvos de concreto que abrem pra fora, um em cada divisa, e entre eles os
   quebra-sóis em pé, cortados em arco por cima */
const CURVO = (ang, topo, esp, cor, larg) => { const q0 = noAng(MEIO, ang, 0), prof = FUNDURA(MEIO, ALTO, ang) + 1, a = noAng(MEIO, ang - 3), b = noAng(MEIO, ang + 3), L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L, ate = [q0[0] + nx * prof, q0[1] + ny * prof], x = h => prof - 12.5 + 12.5 * Math.pow(h / 24.5, 2.1), hs = Array.from({ length: 8 }, (_, i) => topo * i / 7);
  return { de: q0, ate, esp, cor, perfil: [...hs.map(h => [x(h), h]), ...hs.slice().reverse().map(h => [x(h) - larg, h])] }; };
const FACHADA = Array.from({ length: 23 }, (_, i) => T0 + (T1 - T0) * i / 22).flatMap((a, i, l) => { const alto = a > TM - 1 ? 24.4 : 18.6, out = [CURVO(a, alto, 1.3, '#aaa395', 2.4)];
  if (i < l.length - 1) for (let k = 1; k <= 5; k++) { const t = k / 6; out.push(CURVO(a + (l[i + 1] - a) * t, alto - 10.5 + 8.6 * Math.sqrt(1 - (2 * t - 1) ** 2), 0.22, '#c6c0b3', 0.7)); } return out; });
/* os contrafortes do muro de fora, a cada 7,5 graus */
const CONTRA = [...Array.from({ length: 11 }, (_, i) => 160 + i * 4.8), ...Array.from({ length: 11 }, (_, i) => -24 + i * 4.6), ...Array.from({ length: 28 }, (_, i) => 212 + i * 4.2)].map(a => { const alto = a > 207 && a < 334 ? 13 : 7.4; return { de: noAng(FORA, a, 0), ate: noAng(FORA, a, 3), esp: 0.45, cor: '#aba597', perfil: [[-0.2, 0], [2.2, 0], [0.5, alto], [-0.2, alto]] }; });
/* os tocos dos pilares nos fundos de grama */
const TOCOS = [[A.td - 57, A.td], [A.te, A.be]].flatMap(([a0, a1]) => [0.12, 0.34, 0.6, 0.76].flatMap((f, j) => Array.from({ length: 9 }, (_, i) => { const a = (a0 > 90 ? a0 + 5 : -(360 - A.bd) + 5) + ((a0 > 90 ? a1 - a0 : A.td + 360 - A.bd) - 10) * (i + (j % 2) * 0.4 + 0.3) / 9, r = RAIO(FRENTE, a) + (RAIO(FORA, a) - RAIO(FRENTE, a)) * f; return { u: r * Math.cos(a * RAD), v: r * Math.sin(a * RAD), w: 0.6, d: 0.6, h: 1.8, y: 1.2 + 5.4 * f, cor: '#b9b3a6', giro: a }; })));
/* as passarelas claras por cima do fosso */
const PONTES = [[-78, 32, 2], [-67.5, 41.4, 2], [-55, 51, 2], [-48, 54, 5], [-37.6, 58, 2], [-18, 63, 2], [2, 64.6, 2], [21.6, 63, 2], [40.6, 57.6, 2], [46.4, 55, 5], [58.6, 49, 2], [70.6, 39.6, 2], [77, 32, 2], [-75, -36, 2], [-68, -43, 2], [-56.6, -53, 2], [-44, -58.6, 5], [-18, -66.4, 2], [-6.6, -67.6, 2], [9, -67.6, 2], [21.4, -65.8, 2], [40.6, -60.6, 2], [47, -58, 5], [58, -52.4, 2], [69.4, -44, 2], [77, -36, 2]].map(([u, v, w]) => { const a = af(u, v), [x, y] = noAng(FRENTE, a, -2.4), n = noAng(FRENTE, a + 2), m = noAng(FRENTE, a - 2); return { u: x, v: y, w: 6.4, d: w, h: 0.5, y: 0.9, giro: Math.atan2(n[1] - m[1], n[0] - m[0]) / RAD - 90, cor: '#d6d2c8' }; });
/* as três torres de luz: o fuste de concreto, os dois pratos redondos e os refletores */
const TORRE = (u0, v0) => { const [u, v] = S(u0, v0); return [{ u, v, w: 1.7, d: 1.7, h: 27, redondo: true, cor: '#6d675e' }, { u, v, w: 5, d: 5, h: 0.6, y: 24, redondo: true, cor: '#8f897c' }, { u, v, w: 6.4, d: 6.4, h: 0.7, y: 27, redondo: true, cor: '#8f897c' },
  ...Array.from({ length: 10 }, (_, i) => { const a = (Math.atan2(-v, -u) / RAD - 90 + i * 20) * RAD; return { u: u + 2.6 * Math.cos(a), v: v + 2.6 * Math.sin(a), w: 0.5, d: 1.1, h: 1.8, y: 27.7, giro: a / RAD, cor: '#e0e3e2' }; })]; };
const placa = (() => { const a = am(-16, 81), q = noAng(ALTO, 101, -7.4); return { u: q[0], v: q[1], w: 0.4, d: 58, h: 1.5, y: 4.2, giro: 101, cor: '#eceae4', texto: 'ESTÁDIO JOSÉ AMÉRICO DE ALMEIDA FILHO - O ALMEIDÃO', textoFace: true, corTexto: '#26262a', textoAltura: 0.74, textoLargura: 0.96 }; })();

export default {
  id: 'estadio-almeidao', nome: 'Almeidão', clubes: ['botafogo-pb'], norte: 0.7, vazado: 0.32, folga: 16,
  chao: { cor: '#b6a88f' },
  campo: { corMargem: '#5f9450' },
  corMureta: '#b9b3a6', corPiso: C2, alambrado: false, muro: { cor: '#b9b3a6' },
  aneis: [
    { dentro: PISTA_D, fora: PISTA_F, trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#a2917f' }] },
    { dentro: PISTA_F, fora: FRENTE, trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#5f9450' }] },
    /* o lance de baixo, a volta toda, com os fundos de grama */
    { dentro: FRENTE, fora: FORA, h: [H1, 12], inclinacao: I1, trechos: [...CIMA, { de: A.te, ate: A.be, ...FUNDO_G, inclinacao: null }, ...BAIXO, { de: A.bd, ate: A.td + 360, ...FUNDO_G, inclinacao: null }] },
    /* o lance de cima da lateral da cobertura */
    { dentro: MEIO, fora: ALTO, h: [H2, 22], inclinacao: I2, frenteDe: 7.2, muretaAlt: 1, normal: true, fundoLaje: { esp: 1, cor: '#9a9385' }, forro: { larg: 6, cor: '#6d675d', fundo: '#5d574e' }, corMureta: '#d8d3c8',
      trechos: [...ALTO_B.map(t => ({ ...t, paredeDe: 20 })), { de: T1, ate: T0 + 360, tipo: 'vazio' }] }
  ],
  fachada: { cor: '#b9b3a6' },
  coberturasAnel: [
    { dentro: MEIO, fora: TETO_F, de: TA, ate: TB, n: N_TETO, normal: true, h: 25.4, cai: -1.6, cor: '#575551', cor2: '#605d58', corBaixo: '#a8a296', luzBaixo: 0.45, beiral: [2.2, 0.8], corBeiral: '#aaa395', nervuras: false,
      trelicas: { angs: Array.from({ length: N_TETO + 1 }, (_, i) => TA + (TB - TA) * i / N_TETO), esp: 0.7, alt: 0.7, cor: '#b7b1a5' } }
  ],
  laminas: [...FACHADA, ...CONTRA],
  telhados: [
    /* o corredor de cimento que sai da vala do meio */
    { pontos: SS([[-3, -52.6], [4.6, -52.6], [5.4, -70], [-3.4, -70]]), y: 0.13, h: 0.05, cor: '#b3a998', cobertura: false },
    /* a sala no fundo da direita e a casinha da ponta da lateral */
    { pontos: SS([[106.6, 24.4], [111.8, 25], [115, 14], [109.6, 13]]), y: 0, h: 6.4, cor: '#c2bcae', cobertura: false }, { pontos: SS([[78.6, 97], [88.8, 93.4], [85.6, 88.6], [78, 92.6]]), y: 0, h: 14, cor: '#c6b79b', cobertura: false }
  ],
  blocos: [
    /* os quatro bancos de reserva brancos, com o fosso do vestiário do lado */
    ...[[-29.8, 10], [-4.6, 6.6], [10, 6.6], [32, 10]].flatMap(([u0, w]) => { const [u, v] = S(u0, 52); return [{ u, v, w, d: 3, h: 2, cor: '#ecece8' }, { u: u + (u0 < -10 || (u0 > 0 && u0 < 20) ? 1 : 0) - 3, v: v + 3, w: 6, d: 2.4, h: 0.12, y: 0.12, cor: '#3b3a37' }]; }),
    ...PONTES, ...TOCOS, placa,
    ...TORRE(-64, -106.4), ...TORRE(4, -120.6), ...TORRE(72, -108.6),
    /* as duas escadas de fora nas pontas da lateral de baixo */
    ...[[A.be, -1], [A.bd, 1]].flatMap(([a, s]) => Array.from({ length: 9 }, (_, i) => { const f = (i + 0.5) / 9, p = noAng(FRENTE, a), q = [S(-105, -48.4), S(107.6, -53)][s > 0 ? 1 : 0], u = p[0] + (q[0] - p[0]) * f, v = p[1] + (q[1] - p[1]) * f + 2.2; return { u, v, w: 3.6, d: 3, h: 1.4 + 11 * f, giro: Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD, cor: '#a69f91' }; })),
    /* as duas caixas d'água brancas no fundo da esquerda */
    ...[[-83, 28.4], [-84.6, 24.6]].map(([u, v]) => ({ u: S(u, v)[0], v: S(u, v)[1], w: 2.6, d: 2.6, h: 2.4, y: 1.4, redondo: true, cor: '#eceae4' }))
  ],
  /* da frente das cadeiras, debaixo da laje, olhando a lateral de baixo (como a interna 6) */
  vista: [8, 21, 100, -4, 0, 0, 62],
  entorno: [
    { tipo: 'ruas', cor: '#8a8a8b', lista: [[22, [[-190, 88], [-140, 112], [-90, 142], [-40, 190]]], [10, [[-190, -20], [-158, 30], [-140, 78], [-112, 126], [-80, 160]]], [24, [[96, 170], [140, 124], [200, 78]]], [9, [[60, -190], [130, -122], [190, -78]]]] },
    { tipo: 'piso', pts: [[-90, 150], [-70, 118], [-104, 58], [-122, 0], [-108, -52], [-150, -20], [-128, 40], [-112, 96]], padrao: 'liso', cor: '#aea798' },
    { tipo: 'piso', pts: [[-60, 124], [30, 120], [30, 150], [-90, 150]], padrao: 'liso', cor: '#a9a294' },
    { tipo: 'grama', u: -170, v: 40, w: 40, d: 90, cor: '#517a43' }, { tipo: 'piso', pts: [[-102, -60], [-60, -98], [-10, -112], [-16, -116], [-60, -106], [-112, -62]], padrao: 'liso', cor: '#6f8a52' },
    { tipo: 'estacionamento', u: -86, v: -132, w: 86, d: 46, cheio: 0.7, cor: '#99958d' },
    { tipo: 'quadra', u: 158, v: -26, w: 30, d: 18, cor: '#8f9fc4' }, { tipo: 'quadra', u: 152, v: -52, w: 30, d: 18, cor: '#8f9fc4' }, { tipo: 'predio', u: 128, v: -92, w: 34, d: 14, h: 4, giro: 42, cor: '#bdb7ab', cor2: '#aca699' },
    { tipo: 'arvores', pts: [[110, -78, 7], [108, -84, 6], [14, -124, 6], [32, -114, 4], [-100, -73, 4], [-110, -63, 3], [118, -122, 8], [130, -118, 7], [-131, -4, 5], [-130, 90, 5], [144, -94, 6], [152, -100, 5]] },
    { tipo: 'palmeiras', h: 2.4, pts: [...[[78, 25], [81, 15], [82.6, 5], [83.8, -6], [81.6, -16]], ...[[-75, 27], [-79, 18], [-82, 8], [-82, -9], [-80, -18]]].map(([u, v]) => S(u, v)) },
    { tipo: 'casas', u: 205, v: -140, nu: 4, nv: 6, passo: 13 }, { tipo: 'casas', u: 185, v: 150, nu: 4, nv: 4, passo: 13 }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, na frente da fachada da cobertura; a casa 2, na ponta
     direita da mesma lateral; a visitante, pelo estacionamento, na lateral de baixo. Pra sessão dos arredores */
  entradas: { rumo: 0.7, centro: [-7.167184, -34.873352], meioDoCampo: [1.2, -1.85], pontos: [{ k: 'entrada', de: 'botafogo-pb', u: -14, v: 118 }, { k: 'entrada', de: 'botafogo-pb', u: 98, v: 78 }, { k: 'entrada', de: 'visitante', u: -86, v: -82 }] },
  jogo: { mandante1: [88, 118], mandante2: [34, 62], mandante3: [300, 328], visitante: [212, 248], tunelMandante: 100, tunelVisitante: 230, folgaPM: 3,
          fracao: { mandante1: 0.47, mandante2: 0.42, mandante3: 0.6, visitante1: 0.6, visitante2: 0.6, visitante3: 0.6 },
          torcidas: { jovem_do_botafogo_pb: 'mandante1', furia_do_botafogo_pb: 'mandante2' } }
};
