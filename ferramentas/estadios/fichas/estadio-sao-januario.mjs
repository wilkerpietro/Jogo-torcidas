/* SÃO JANUÁRIO (Vasco, Rio de Janeiro) — refeito em 25/12/2026 pelo satélite de perto (8 px/m, nítido e quase a prumo), pelas quatro
   fotos que o dono mandou nesse dia (a fachada de cima e de frente, a curva e a social) e por fotos de imprensa. O campo, pelas linhas
   do gramado, corre a 168,8 graus (a ficha tinha 168,2) e o meio dele cai em (0,6; -2,8) do contorno do mapa. No quadro o LESTE (a
   arquibancada do VASCO) fica em cima e o NORTE (a curva) à esquerda; a rua da fachada passa embaixo.
   · EM CIMA, a arquibancada reta de concreto, preta, com o VASCO branco de 65 m, o triângulo branco que vem da curva, quatro bocas
     pequenas, a vala da saída no meio, a grade da visitante em diagonal e, no alto, as cabines, a fila de placas e o pórtico de luz de
     três pernas;
   · À ESQUERDA, a CURVA: preta do lado da social, branca no meio com a Cruz de Malta vermelha em cima do portão, e a faixa preta do alto
     que vai da cruz até a vala (as fotos do dono; o satélite é de antes dela). Atrás, os camarotes de arco e a laje de concreto que sobe
     pro campo, de testeira vermelha;
   · EMBAIXO, a SOCIAL em dois andares: ✠ C ✠ R, a tribuna, V ✠ G ✠ (de quem olha do campo), com as escadas amarelas; em cima, as
     cadeiras em xadrez, os pilares creme e a laje de vigas à mostra; atrás, a FACHADA de 1927: o corpo do meio com o arco, o azulejo e
     as volutas, e as duas alas de janela em arco com a galeria de telha vermelha;
   · À DIREITA, aberto: o muro, o telão em dois pés e o mastro.
   ESTIMADO: as alturas (tiradas da perspectiva das fotos), as divisas da social, a fachada das pontas (as árvores tapam). */
import { CURVA, PE, noAng, RAIO, entre } from '../medir.mjs';
const RAD = Math.PI / 180, A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360, R = (a, b) => ({ a, b, r: 0.5 });
/* do quadro do mapa pro da ficha: o meio do campo e os 0,65 grau de giro */
const S = (u, v) => { const x = u - 0.6, y = v + 2.8; return [x - y * 0.0113, y + x * 0.0113]; }, SS = l => l.map(([u, v]) => S(u, v));
const PRETO = '#26282d', PRETO2 = '#2c2f35', BR = '#eceeec', BR2 = '#e0e3e2', VM = '#b8262f', AM = '#c9a53c', CONC = '#a5a097', CREME = '#ead9bb', CREME2 = '#f8f0df', LAJE = '#a39d90', LAJE2 = '#968f81', TELHA = '#b9503c', AZUL = '#4a72c4', NAVY = '#20242e';
const CAMPO = CURVA(SS([[92, 2], [91.5, 10], [89.5, 19], [86, 27], [80, 35], [72, 40.5], [64, 43.3], [50, 43.3], [25, 43.3], [0, 43.2], [-25, 43.2], [-45, 43.3], [-55, 43.3], [-63, 42.5], [-70, 40.5], [-76, 37.5], [-82, 32.5], [-87, 26], [-90.5, 18], [-92, 8], [-92.3, 0], [-92.3, -6], [-91, -14], [-88.5, -22], [-84.5, -30], [-79, -37.5], [-72, -43], [-66, -46.2], [-58, -47.8], [-45, -48], [-25, -48.2], [0, -48.3], [25, -48.4], [48, -48.5], [60, -47.6], [66, -44.8], [72, -40.5], [80, -33], [85, -25], [89, -16], [91, -7]]), 92, 46);
/* a frente dos degraus, a beira de dentro da laje, o fundo dos degraus (debaixo dela) e o muro de fora */
const FR = CURVA(SS([[95, 2], [92, 20], [83, 37], [70, 45.6], [58, 47], [40, 47], [20, 47], [0, 47], [-20, 47], [-40, 47], [-56, 47], [-64, 46.8], [-70, 45], [-75, 42.5], [-80.5, 39], [-86.5, 33.6], [-92, 27], [-95.5, 19], [-97.3, 11], [-97.9, 3], [-97.8, -5], [-97, -13], [-95, -21], [-91.5, -30], [-87, -37], [-81, -42.6], [-74, -47], [-68, -49.3], [-60, -50.4], [-40, -50.4], [-20, -50.4], [0, -50.4], [20, -50.4], [40, -50.4], [56, -50.4], [70, -46], [84, -34], [92, -16]]), 95, 50);
const BEIRA = CURVA(SS([[110, 0], [95, 50], [50, 62], [0, 62], [-40, 61], [-58.5, 60.4], [-64, 60], [-70.5, 59.3], [-78, 57.2], [-85.9, 53.4], [-93.5, 47.6], [-100, 41.3], [-106.6, 31.2], [-110.5, 21.8], [-111.8, 12], [-112, 0.7], [-112, -10.5], [-110.5, -21.5], [-107.4, -33.2], [-102, -42.6], [-95.7, -48.8], [-86.3, -55], [-75.4, -59.8], [-64, -62.3], [-59.4, -62.5], [-40, -63], [0, -63], [50, -63], [95, -50]]), 111, 62);
const FORA = CURVA(SS([[125, 0], [108, 60], [50, 74], [0, 74], [-40, 74], [-58.5, 73], [-70, 72], [-80, 69.4], [-90, 64.8], [-99, 59.4], [-106.6, 52.8], [-113.3, 45.2], [-118.3, 36.6], [-121.8, 29], [-124.2, 20.3], [-125.2, 8.5], [-125.8, -3], [-125.2, -15], [-122.3, -27.7], [-118.4, -38.7], [-111.7, -50.4], [-104.3, -57.8], [-94.1, -66], [-84, -70.7], [-74.6, -73.8], [-63.7, -75.4], [-58, -75.6], [0, -76], [50, -76], [108, -60]]), 125, 75);
const FUNDO = entre(BEIRA, FORA, 0.42, 116, 68), CAMA = entre(BEIRA, FORA, 0.46, 117, 68);
const af = (u, v) => PE(FR, S(u, v)), ab = (u, v) => PE(BEIRA, S(u, v));
const DG = { semCadeiras: true, espelhoPintado: true, padrao: 'mosaico', mistura: 0.2, corredor: 0, escadaNaBorda: false, vomitorios: false, corredorFrente: 0.5, corMureta: '#8d8980', corLado: CONC, corFachada: '#c9c4b8' };

/* ---- A RETA DO VASCO ---- */
const UE = -57, UD = 57.1, V0 = 49.9, V1 = 74.4, h0 = 2.2, HR = 13.8;
const no = (pol, x, y) => { let d = false; for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) { const [a, b] = pol[i], [c, e] = pol[j]; if ((b > y) !== (e > y) && x < (c - a) * (y - b) / (e - b) + a) d = !d; } return d; };
const LETRAS = [
  /* V */ [[-40.9, 70], [-36.7, 70], [-35.9, 58.6], [-34.1, 55.7], [-32.9, 56.8], [-33.8, 70], [-29.7, 70], [-28.4, 55], [-32, 49], [-34.5, 49], [-39.5, 56]],
  /* A */ [[-27.4, 70], [-16.6, 70], [-14.7, 49], [-18.4, 49], [-18.9, 56], [-22, 56], [-21.6, 49], [-25.4, 49]],
  /* S */ [[-14.5, 70], [-3.1, 70], [-2.8, 65.4], [-8.4, 65.4], [-8.3, 63.6], [-2.6, 63.4], [-1.9, 49], [-12.7, 49], [-13, 54], [-9.2, 54], [-9.1, 55], [-6.4, 55], [-6.6, 60.2], [-13.8, 60.6]],
  /* C */ [[-1.1, 70], [10, 70], [10.6, 61], [6.8, 61], [6.4, 65.7], [3.2, 65.7], [4.1, 54.6], [11.1, 54.6], [11.6, 49], [0.4, 49]],
  /* O */ [[12.3, 70], [23.5, 70], [25.1, 49], [14.4, 49]]];
const FUROS = [[[-23, 65.7], [-19.9, 65.7], [-19.5, 60], [-22.5, 60]], [[16.6, 65.7], [19.8, 65.7], [20.7, 53.7], [17.6, 53.7]]];
const vascao = (u, v) => (LETRAS.some(p => no(p, u, v)) && !FUROS.some(p => no(p, u, v))) || u < -53.4 + (v - 53) * 0.64 ? BR : null;
const VALA = (em, larg, fileiras, mais) => ({ em, larg, fileiras, porta: 2.4, larguraPorta: larg - 2, corParede: '#d8d6cf', corBeira: '#e9e7e0', corPiso: '#a8a399', ...mais });
const BOCA = u => ({ vomitorios: { em: [0.5], f: 0.44, larg: 2.4, fundo: 2, cor: '#17181b', corParapeito: '#3a3d43' }, _u: u });
const reta = (u1, u0, mais) => ({ ...DG, de: A(u1, V0), ate: A(u0, V0), reto: true, dentro: R(70, V0), fora: R(70, V1), h: [h0, HR], cor: PRETO, cor2: PRETO2, pintaEm: vascao, parapeito: 1.1, passoFileira: 0.62, celula: 0.5, paredeAtras: true, corFachada: '#8f8b82', ...mais });
const RETA = [reta(UD, 44.6), reta(44.6, 40.6, BOCA()), reta(40.6, 14.2), reta(14.2, 9.2, BOCA()), reta(9.2, 4.7), reta(4.7, -4.6, { portoes: [VALA(A(0, V0), 11, 7)] }), reta(-4.6, -13), reta(-13, -17, BOCA()), reta(-17, -43.4), reta(-43.4, -47.4, BOCA()), reta(-47.4, UE)];

/* ---- A CURVA ---- */
const C0 = A(UE, V0) + 0.3, CB = 219, PT1 = af(-83.6, 36.4), PT2 = af(-84.2, -39.8), GOL = af(-97.9, -1.8);
/* a Cruz de Malta: quatro braços que abrem pras pontas, com o vinco branco nas quinas */
const malta = (a, b) => { a = Math.abs(a); b = Math.abs(b); return a <= 1 && b <= 1 && (a < 0.17 + 0.62 * Math.pow(b, 1.7) || b < 0.17 + 0.62 * Math.pow(a, 1.7)); };
/* a beira de baixo da faixa preta do alto, da cruz (0) até a vala da direita (1) */
const ONDA = [[0, 1.02], [0.1, 0.82], [0.25, 0.62], [0.42, 0.5], [0.6, 0.46], [0.85, 0.47], [1, 0.5]];
const onda = t => { for (let i = 1; i < ONDA.length; i++) if (t <= ONDA[i][0]) { const [a, x] = ONDA[i - 1], [b, y] = ONDA[i]; return x + (y - x) * (t - a) / (b - a); } return 2; };
const T0 = 174.2, T1 = 147;
const curva = (u, v, f) => { if (malta((v - 3.2) / 7.3, (-111 - u) / 6.7)) return VM; if (v < 0 && v < -5.8 + (u + 99.05) * 1.36) return PRETO;
  const g = A(u, v), t = (T0 - g) / (T0 - T1); if (t >= 0 && t <= 1 && f > onda(t)) return PRETO; return null; };
const CV = (de, ate, mais) => ({ ...DG, de, ate, dentro: FR, fora: FUNDO, h: [h0, 12.4], normal: true, cor: BR, cor2: BR2, pintaEm: curva, passoFileira: 0.62, celula: 0.45, parapeito: 0.3, escadaNaBorda: true, larguraEscada: 0.8, corEscada: '#b9bab8', corEspelhoEscada: '#a5a6a4', ...mais });
const VIP = (de, ate, mais) => CV(de, ate, { semCadeiras: false, pintaEm: null, cor: PRETO, cor2: '#31353c', passoFileira: 0.8, larguraEscada: 0.8, corEscada: '#b3954a', corEspelhoEscada: '#7d6c3a', ...mais });
const PRETA = { corEscada: '#3f4249', corEspelhoEscada: '#383b41' };
const V1a = af(-74.4, -46.6), V2a = af(-69.4, -48.8), V3a = af(-63.4, -50.2), FIM = af(-59.6, -50.4);
const CURVAO = [CV(C0, 145), CV(145, PT1 - 4), CV(PT1 - 4, PT1 + 4, { portoes: [VALA(PT1, 6.4, 8)] }), CV(PT1 + 4, 157), CV(157, 165), CV(165, 173), CV(173, GOL - 4.4), CV(GOL - 4.4, GOL + 4.4, { escadaNaBorda: false, portoes: [VALA(GOL, 9.4, 9, { corParede: '#33363c' })] }), CV(GOL + 4.4, 190, { escadaNaBorda: false }), CV(190, 197), CV(197, PT2 - 3.6, PRETA), CV(PT2 - 3.6, PT2 + 3.6, { ...PRETA, portoes: [VALA(PT2, 6.4, 8)] }),
  VIP(PT2 + 3.6, V1a), VIP(V1a, V2a), VIP(V2a, V3a), VIP(V3a, FIM)];

/* ---- A SOCIAL ---- */
const SV0 = -47.6, SV1 = -55.4, SV2 = -72.6, SE = -59.6, SD = 55.4;
const traço = (segs, e) => (x, y) => segs.some(([a, b, c, d]) => { const L = (c - a) ** 2 + (d - b) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / L)); return Math.hypot(x - a - t * (c - a), (y - b - t * (d - b)) * 0.75) < e; });
const L4 = { C: traço([[0.78, 0.62, 0.78, 0.84], [0.78, 0.84, 0.24, 0.84], [0.24, 0.84, 0.24, 0.16], [0.24, 0.16, 0.78, 0.16], [0.78, 0.16, 0.78, 0.34]], 0.055), G: traço([[0.78, 0.66, 0.78, 0.84], [0.78, 0.84, 0.24, 0.84], [0.24, 0.84, 0.24, 0.16], [0.24, 0.16, 0.78, 0.16], [0.78, 0.16, 0.78, 0.46], [0.78, 0.46, 0.54, 0.46]], 0.055),
  R: traço([[0.24, 0.12, 0.24, 0.84], [0.24, 0.84, 0.78, 0.84], [0.78, 0.84, 0.78, 0.48], [0.78, 0.48, 0.24, 0.48], [0.56, 0.48, 0.8, 0.12]], 0.055), V: traço([[0.12, 0.86, 0.5, 0.14], [0.5, 0.14, 0.88, 0.86]], 0.055) };
const bloco = (u0, u1, t) => ({ ...DG, semCadeiras: false, espelhoPintado: false, de: A(u0, SV0), ate: A(u1, SV0), reto: true, dentro: R(70, -SV0), fora: R(70, -SV1), h: [1.7, 6], passoFileira: 0.6, celula: 0.42, escadaNaBorda: true, larguraEscada: 1.1, corEscada: AM, corEspelhoEscada: '#a78a35', parapeito: 0.2, cor: t === '✠' ? NAVY : BR, cor2: t === '✠' ? '#262b36' : BR2,
  pintaEm: (u, v, f) => { const x = (u1 - u) / (u1 - u0); if (t !== '✠') return L4[t](x, f) ? '#1d2027' : null; const a = (x - 0.5) / 0.32, b = (f - 0.5) / 0.4; return Math.abs(a) > 1 || Math.abs(b) > 1 ? null : malta(a * 1.08, b * 1.08) ? VM : BR; } });
const SOCIAL = [bloco(SE, -43, '✠'), bloco(-43, -29.8, 'G'), bloco(-29.8, -16.2, '✠'), bloco(-16.2, -2.6, 'V'), { ...bloco(-2.6, 3, 'V'), pintaEm: null, cor: NAVY, cor2: '#262b36', portoes: [VALA(A(0.2, SV0), 4.4, 7, { corParede: '#33363c' })] }, bloco(3, 16.4, 'R'), bloco(16.4, 30.4, '✠'), bloco(30.4, 43, 'C'), bloco(43, SD, '✠')];
const xadrez = (u, v, f) => (Math.floor((u + 200) / 1.25) + Math.floor(f * 21)) % 2 ? BR : PRETO;
const DIV_S = [SE, -49, -38.6, -28.4, -18, -10, 10, 18.8, 29.4, 39.8, 49.8, SD];
const ALTA = DIV_S.slice(0, -1).map((u0, i) => { const u1 = DIV_S[i + 1], trib = i === 5; return { ...DG, semCadeiras: false, espelhoPintado: false, de: A(u0, SV1), ate: A(u1, SV1), reto: true, dentro: R(70, -SV1), fora: R(70, -SV2), h: [7.2, 13], cor: PRETO, cor2: PRETO2, pintaEm: trib ? null : xadrez, passoFileira: 0.8, celula: 0.62, corredorFrente: 1.2, escadaNaBorda: i > 0, larguraEscada: 1.1, corEscada: AM, corEspelhoEscada: '#a78a35', parapeito: 0.9, corFachada: CREME }; });

/* ---- os camarotes de arco em volta da curva: a parede creme de vãos em arco, com a mureta de cobogó ---- */
const CA0 = ab(-59.6, 60.4), CA1 = ab(-60, -62.4), NC = 34, YC = 12.4;
const ARCO = (L, p, h0, h1) => { const r = L / 2 - p, y = h1 - 0.5, sp = y - Math.min(r, 1.5), out = [[0, h0], [0, h1], [L, h1], [L, h0], [L - p, h0], [L - p, sp]]; for (let i = 1; i < 8; i++) { const t = Math.PI * i / 8; out.push([L / 2 + r * Math.cos(t), sp + Math.min(r, 1.5) * Math.sin(t)]); } out.push([p, sp], [p, h0]); return out; };
const CAMAROTES = Array.from({ length: NC }, (_, i) => { const a = CA0 + (CA1 - CA0) * i / NC, b = CA0 + (CA1 - CA0) * (i + 1) / NC, p = noAng(CAMA, a), q = noAng(CAMA, b), L = Math.hypot(q[0] - p[0], q[1] - p[1]), g = Math.atan2(q[1] - p[1], q[0] - p[0]), n = [Math.sin(g), -Math.cos(g)], em = (x, z) => [p[0] + Math.cos(g) * x + n[0] * z, p[1] + Math.sin(g) * x + n[1] * z];
  const [mu, mv] = em(L / 2, 1), [cu, cv] = em(L / 2, -0.1);
  return { laminas: [{ de: p, ate: q, esp: 0.35, cor: CREME2, perfil: ARCO(L, 0.42, YC + 1, YC + 4.1) }], blocos: [{ u: mu, v: mv, w: L, d: 0.3, h: 3.6, y: YC + 0.4, giro: g / RAD, cor: '#4a5257' }, { u: cu, v: cv, w: L, d: 0.35, h: 1.1, y: YC, giro: g / RAD, cor: CREME },
    ...[0.2, 0.4, 0.6, 0.8].map((t, k) => { const [x, y] = em(L * t, -0.32); return { u: x, v: y, w: 0.42, d: 0.06, h: 0.42, y: YC + 0.34, giro: g / RAD, cor: k % 2 ? '#a9483f' : '#6f6a5e' }; })] }; });
/* as vigas em cima da laje da curva */
const N_TC = 34;

/* ---- A FACHADA de 1927, no plano de v = -77 (as medidas em x ao longo da rua) ---- */
const VF = -77, F = (x, w, y0, y1, cor, sai = 0.1, d = 0.2) => ({ u: x, v: VF - sai, w, d, h: y1 - y0, y: y0, cor }), PL = (x, perfil, cor, sai = 0.1, esp = 0.2) => ({ de: [x, VF - sai], ate: [x + 1, VF - sai], esp, cor, perfil });
const janArco = (r, y0, alto) => { const out = [[-r, y0], [-r, y0 + alto - r]]; for (let i = 1; i < 10; i++) { const t = Math.PI * (1 - i / 10); out.push([r * Math.cos(t), y0 + alto - r + r * Math.sin(t)]); } out.push([r, y0 + alto - r], [r, y0]); return out; };
const urna = (x, y) => [{ u: x, v: VF + 0.4, w: 0.9, d: 0.9, h: 0.5, y, cor: CREME2 }, { u: x, v: VF + 0.4, w: 0.5, d: 0.5, h: 0.5, y: y + 0.5, redondo: true, cor: CREME2 }, { u: x, v: VF + 0.4, w: 1, d: 1, h: 0.7, y: y + 1, redondo: true, cor: CREME2 }, { u: x, v: VF + 0.4, w: 0.3, d: 0.3, h: 0.9, y: y + 1.7, redondo: true, cor: CREME2 }];
const grade = (x, w, y0, y1, nx, ny) => [...Array.from({ length: nx - 1 }, (_, i) => F(x - w / 2 + w * (i + 1) / nx, 0.12, y0, y1, CREME2, 0.42, 0.1)), ...Array.from({ length: ny }, (_, i) => F(x, w, y0 + (y1 - y0) * (i + 0.6) / ny - 0.06, y0 + (y1 - y0) * (i + 0.6) / ny + 0.06, CREME2, 0.42, 0.1))];
const VIDRO = '#3b464b', XM = 1.2, H_ALA = 9.6, H_LOG = 12, H_MEIO = 15.4;
/* o frontão do meio: as volutas dos dois lados e o alto recortado */
const meioF = [[7, 0], [7, 1.2], [6.6, 2], [5.8, 2.3], [5, 2], [4.3, 2.4], [3.9, 3.4], [3.7, 4.6], [4, 5.4], [3.2, 5.5], [2.4, 6], [1.2, 6.7], [0, 7]];
const FRONTAO = [...meioF.map(([x, y]) => [-x, H_MEIO + y]), ...meioF.slice(0, -1).reverse().map(([x, y]) => [x, H_MEIO + y])];
const AZULEJO = [[-2, 13.2], [-2, 15.6], [-1.3, 16.1], [-1.6, 17.2], [-1, 18], [-0.8, 19.2], [0, 20], [0.8, 19.2], [1, 18], [1.6, 17.2], [1.3, 16.1], [2, 15.6], [2, 13.2]];
const ESCUDO = k => [[-0.95, 0.9], [-0.5, 1.05], [0, 0.95], [0.5, 1.05], [0.95, 0.9], [0.85, -0.1], [0.5, -0.8], [0, -1.15], [-0.5, -0.8], [-0.85, -0.1]].map(([x, y]) => [x * k, 17.2 + y * k]);
const disco = (x, y, r, rx = r) => Array.from({ length: 14 }, (_, i) => [x + rx * Math.cos(i * Math.PI / 7), y + r * Math.sin(i * Math.PI / 7)]);
const ALAS = [[SE + 9.4, XM - 15], [XM + 15, SD - 10.6]], FLANCO = [-11, 11];
const vaosDe = ([a, b]) => { const n = Math.round((b - a) / 4.9 / 2) * 2, L = (b - a) / n; return Array.from({ length: n }, (_, i) => a + L * (i + 0.5)); };
const FACH = {
  blocos: [
    /* as alas: a parede, a faixa preta do pé, a cornija, a galeria de colunas com a telha e a platibanda com as urnas */
    ...[[SE, XM - 15], [XM + 15, SD]].flatMap(([a, b]) => { const x = (a + b) / 2, w = b - a; return [{ u: x, v: VF + 1.9, w, d: 3.6, h: H_ALA, cor: CREME }, F(x, w, 0, 1.1, '#26252a', 0.12), F(x, w + 0.2, H_ALA - 0.3, H_ALA + 0.2, CREME2, 0.35, 0.9), F(x, w, H_ALA + 0.2, H_ALA + 1, CREME2, 0, 0.25), { u: x, v: VF + 0.5, w, d: 2, h: 0.35, y: H_LOG, cor: TELHA }, { u: x, v: VF + 0.9, w, d: 0.5, h: 1.2, y: H_LOG + 0.3, cor: CREME }]; }),
    ...ALAS.flatMap(al => vaosDe(al).flatMap((x, i) => { const L = 4.9; return [...urna(x + (i % 2 ? L / 2 : -L / 2), H_LOG + 1.5).slice(0, 4), ...[-0.5, -0.17, 0.17].map(t => F(x + t * L, 0.34, H_ALA + 1, H_LOG, CREME2, -0.2, 0.34)),
      ...(i % 2 ? [] : [F(x + L / 2, 4.4, 1.4, 4, CREME2, 0.12), F(x + L / 2, 3.8, 1.7, 3.7, VIDRO, 0.25), ...grade(x + L / 2, 3.8, 1.7, 3.7, 6, 3), F(x + L / 2, 4, 4.3, 5, AZUL, 0.16), F(x + L / 2, 3.2, 4.52, 4.78, '#c9d5ee', 0.28, 0.06), ...grade(x + L / 2, 3.6, 5.4, 7.6, 5, 3)])]; })),
    /* os dois cantos: o pavilhão mais alto */
    ...[[SE + 4.6, 9.6], [SD - 5.2, 10.6]].flatMap(([x, w]) => [{ u: x, v: VF + 1.7, w, d: 4.4, h: 13.2, cor: CREME }, F(x, w, 0, 1.1, '#26252a', 0.62), F(x, w + 0.5, 12.9, 13.4, CREME2, 0.7, 0.9), F(x, 3, 1.8, 4.4, CREME2, 0.6), F(x, 2.5, 2, 4.2, VIDRO, 0.72), ...urna(x - w / 2 + 0.7, 13.4), ...urna(x + w / 2 - 0.7, 13.4)]),
    /* o corpo do meio */
    { u: XM, v: VF + 1.3, w: 30, d: 5, h: H_MEIO, cor: CREME }, ...[[XM - 11, 8], [XM + 11, 8]].flatMap(([x, w]) => [F(x, w, H_MEIO - 0.3, H_MEIO + 0.2, CREME2, 1.6, 0.9), F(x, w, H_MEIO + 0.2, H_MEIO + 1, CREME, 1.2, 0.5)]), ...[-14.6, -7.4, 7.4, 14.6].flatMap(x => urna(XM + x, H_MEIO + 1).map(b => ({ ...b, v: b.v - 1.4 }))),
    ...[[-10.4, 9.2], [10.4, 9.2]].map(([x, w]) => F(XM + x, w, 0, 1.3, '#26252a', 1.32)),
    /* o arco da entrada: os dois pés, as portas e o vidro em quadros */
    ...[-5, 5].flatMap(x => [F(XM + x, 1.3, 0, 3.6, CREME2, 1.5, 0.7), F(XM + x, 1.7, 3.6, 4, CREME2, 1.55, 0.8)]), ...[-2.9, -1, 1, 2.9].map(x => F(XM + x, 0.14, 4.2, 8.6, '#1a1c1f', 1.6, 0.1)), F(XM, 9, 4.1, 4.35, '#1a1c1f', 1.62, 0.14), F(XM, 9, 6.3, 6.45, '#1a1c1f', 1.6, 0.1), F(XM, 4, 0.2, 3.4, '#b98f56', 1.58, 0.1), ...Array.from({ length: 22 }, (_, i) => F(XM - 4.2 + i * 0.4, 0.07, 0.2, 2.9, '#1a1c1f', 1.7, 0.07)),
    /* a sacada, as janelas de cima e a moldura delas */
    F(XM, 7.4, 10.3, 10.7, CREME2, 1.9, 1.3), F(XM, 7.4, 11.6, 11.8, CREME2, 2.4, 0.25), ...Array.from({ length: 15 }, (_, i) => F(XM - 3.4 + i * 0.486, 0.16, 10.7, 11.6, CREME2, 2.4, 0.16)), ...[-2.4, 2.4].map(x => F(XM + x, 0.7, 9.6, 10.3, CREME2, 1.7, 0.8)), ...[-1.1, 1.1].flatMap(x => [F(XM + x, 1.6, 10.8, 12.8, CREME2, 1.36), F(XM + x, 1.2, 10.8, 12.6, VIDRO, 1.48), ...grade(XM + x, 1.2, 10.8, 12.6, 2, 2).map(b => ({ ...b, v: b.v - 1.2 }))]),
    ...[-5.2, 5.2].flatMap(x => [F(XM + x, 1.6, 9.6, 13, CREME2, 1.36), F(XM + x, 0.95, 10.9, 12.6, VIDRO, 1.48), F(XM + x, 1.1, 9.9, 10.5, AZUL, 1.48), F(XM + x, 2, 13, 13.25, CREME2, 1.5, 0.5)]),
    /* os flancos: a janela de baixo, a sacadinha e a do meio */
    ...FLANCO.flatMap(x => [F(XM + x, 5, 1.5, 4.6, '#f3efe6', 1.36), F(XM + x, 2.2, 1.8, 4.3, VIDRO, 1.48), ...[-1.75, 1.75].map(d => F(XM + x + d, 0.8, 1.8, 3.9, VIDRO, 1.48)), ...grade(XM + x, 2.2, 1.8, 4.3, 4, 4).map(b => ({ ...b, v: b.v - 1.2 })), F(XM + x, 3.6, 5.4, 5.7, CREME2, 1.7, 0.9), F(XM + x, 3.6, 6.3, 6.45, CREME2, 2, 0.2), ...Array.from({ length: 9 }, (_, i) => F(XM + x - 1.6 + i * 0.4, 0.14, 5.7, 6.3, CREME2, 2, 0.14)), ...grade(XM + x, 1.3, 5.8, 8, 3, 4).map(b => ({ ...b, v: b.v - 1.2 }))])
  ],
  laminas: [
    PL(XM, FRONTAO, CREME, 0.5, 1.4), PL(XM, FRONTAO.map(([x, y]) => [x * 1.03, y + 0.35]), CREME2, -0.1, 0.9), PL(XM, AZULEJO, AZUL, 1.3), ...[[-1.3, 14], [1.3, 14], [-1.2, 15.2], [1.2, 15.2], [0, 19], [-1, 17], [1, 17]].map(([x, y]) => PL(XM, disco(x, y, 0.36), '#9db9ea', 1.36)), PL(XM, ESCUDO(1.1), '#e9e6dc', 1.42), PL(XM, ESCUDO(0.98), '#17181c', 1.5), PL(XM, [[-0.75, 18], [-0.3, 18.1], [0.75, 16.7], [0.45, 16.3]], '#f0eee8', 1.58),
    ...[-1, 1].flatMap(s => [PL(XM, disco(s * 5.9, H_MEIO + 1.1, 1.05), CREME2, 1.3), PL(XM, disco(s * 5.9, H_MEIO + 1.1, 0.55), CREME, 1.4), PL(XM, disco(s * 4, H_MEIO + 4.6, 0.75), CREME2, 1.3)]),
    /* o arco: a moldura e o vidro */
    PL(XM, janArco(5.6, 3.8, 6.1), CREME2, 1.4), PL(XM, janArco(4.55, 0.2, 8.6), '#2a3238', 1.36, 0.4),
    ...FLANCO.flatMap(x => [PL(XM + x, janArco(1.25, 5.6, 3.1), CREME2, 1.36), PL(XM + x, janArco(0.75, 5.8, 2.4), VIDRO, 1.48), PL(XM + x, disco(0, 11.9, 1.8, 1.25), CREME2, 1.36), PL(XM + x, disco(0, 11.9, 1.2, 0.75), '#23282c', 1.48), ...[-2.7, 2.7].flatMap(d => [PL(XM + x, disco(d, 11.7, 0.75), CREME2, 1.36), PL(XM + x, disco(d, 11.7, 0.42), '#23282c', 1.48)]), PL(XM + x, [[-3, H_MEIO + 0.9], [-2.4, H_MEIO + 1.6], [-1.6, H_MEIO + 1.5], [-1.4, H_MEIO + 2.6], [0, H_MEIO + 3.1], [1.4, H_MEIO + 2.6], [1.6, H_MEIO + 1.5], [2.4, H_MEIO + 1.6], [3, H_MEIO + 0.9]], CREME2, 1, 0.5)]),
    /* as janelas em arco das alas */
    ...ALAS.flatMap(al => vaosDe(al).flatMap((x, i) => i % 2 ? [] : [PL(x + 2.45, janArco(2.4, 5.2, 3.7), CREME2, 0.14), PL(x + 2.45, janArco(1.9, 5.4, 3.1), VIDRO, 0.26)]))
  ]
};

/* ---- A LAJE DA SOCIAL: dois panos (o da frente sobe pro campo) e as vigas por cima, uma em cada divisa medida ---- */
const VIGAS = [-59.5, -54.5, -49.6, -44.4, -39.7, -34.8, -29.7, -24.9, -19.6, -14.9, -10, -5.2, 0, 5, 10, 15, 20, 24.9, 30, 35, 39.5, 44.5, 49.5, 55.5].map(u => S(u, -60)[0]);
const PILAR = [54.4, 44.6, 34.4, 24, 13.6, 8.4, -7.6, -12.8, -23.4, -33.6, -44, -54];
const [bu0, bu1] = [SE, SD], um = (bu0 + bu1) / 2, bw = bu1 - bu0;
const banco = (u, w) => [{ u, v: 43.2, w, d: 2.6, h: 0.2, y: 2.1, cor: '#5b646b' }, { u, v: 44.3, w, d: 0.15, h: 2.1, cor: '#2a2d33' }];

export default {
  id: 'estadio-sao-januario', nome: 'São Januário', clubes: ['vasco'], norte: 168.8, vazado: 0.34, folga: 20,
  chao: { cor: '#a1917f' },
  campo: { corMargem: '#5f8d45' },
  corMureta: '#33363c', corPiso: CONC, muro: { cor: '#2b2d32' }, alambrado: { h: 2.2, cor: '#2b2e33', corTela: '#8fa3a8', opacidade: 0.2, corBase: '#26282d', limiar: 1 },
  aneis: [
    { dentro: CAMPO, fora: FR, h: [0.2, 0.2], fileiras: 2, corredorFrente: 0, trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#a8a297' }] },
    { dentro: FR, fora: FUNDO, h: [h0, 12], trechos: [...RETA, { de: A(UE, V0), ate: C0, tipo: 'vazio' }, ...CURVAO, ...SOCIAL, { de: A(SD, SV0), ate: A(UD, V0) + 360, tipo: 'vazio' }] },
    { dentro: R(70, -SV1), fora: R(70, -SV2), h: [7.2, 13], frenteDe: 5.8, trechos: [{ de: A(SD, SV1) - 360, ate: A(SE, SV1), tipo: 'vazio' }, ...ALTA] }
  ],
  fachada: { cor: CREME },
  coberturasAnel: [{ dentro: BEIRA, fora: FORA, de: CA0, ate: CA1, n: N_TC, normal: true, h: 16.2, cai: -1.5, cor: LAJE, cor2: LAJE2, corBaixo: '#c2b89f', luzBaixo: 0.4, beiral: [1.2, 0.5], corBeiral: '#a1574c', nervuras: false, trelicas: { angs: Array.from({ length: N_TC + 1 }, (_, i) => CA0 + (CA1 - CA0) * i / N_TC), esp: 0.35, alt: 0.9, cor: '#c0b9ab' } }],
  telhados: [
    { pontos: [[bu0, -46.2], [bu1, -46.2], [bu1, -62.4], [bu0, -62.4]], y: 16.4, h: 0.35, cor: LAJE, inclina: { de: [0, -62.4], ate: [0, -46.2], dh: 1.2 } }, { pontos: [[bu0, -62.4], [bu1, -62.4], [bu1, -74.6], [bu0, -74.6]], y: 15.2, h: 0.35, cor: '#8a8375' },
    { pontos: [[bu0 + 0.2, -46.5], [bu1 - 0.2, -46.5], [bu1 - 0.2, -74.4], [bu0 + 0.2, -74.4]], y: 15.1, h: 0.08, cor: '#c2b89f', sombra: false },
    /* o ginásio, a escada branca da ponta da social e os galpões da rua de trás da curva */
    { pontos: SS([[70, -48.8], [103, -48.8], [103, -64], [70, -64]]), y: 0, h: 7.5, cor: '#a59d90', cobertura: false }, ...[-67, -71.4, -75.4].map(v => ({ pontos: SS([[58.4, v - 1.8], [64.6, v - 1.8], [64.6, v + 1.8], [58.4, v + 1.8]]), y: 0, h: 9 + (v + 71) * -0.5, cor: '#e4e1d8', cobertura: false })),
    /* os toldos brancos dos camarotes da curva */
    ...[[-122.6, -112, 0.8, 5.2], [-122.6, -112, -4.4, 0.2], [-122.6, -112, -13.6, -9.6], [-123, -112, -18.4, -14.4]].map(([a, b, c, d]) => ({ pontos: SS([[a, c], [b, c], [b, d], [a, d]]), y: 17.6, h: 0.3, cor: '#f1f3f4', cobertura: true })), { pontos: SS([[-64.4, -62.6], [-60, -62.6], [-60, -75], [-64.4, -75]]), y: 17.6, h: 0.3, cor: '#e9ecee', cobertura: true }, { pontos: SS([[-63, 60.4], [-59, 60.4], [-59, 72.6], [-63, 72.6]]), y: 17.6, h: 0.3, cor: '#e9ecee', cobertura: true }
  ],
  laminas: [...FACH.laminas, ...CAMAROTES.flatMap(c => c.laminas),
    /* as costelas de trás da reta e da curva */
    ...Array.from({ length: 17 }, (_, i) => UD - 1 - i * 6.95).map(u => ({ de: [u, V1 + 0.2], ate: [u, V1 - 1], esp: 0.55, cor: '#a29c90', perfil: [[-0.9, 0], [0.4, 0], [0.4, 12.6], [-0.9, 13.4]] })), ...Array.from({ length: 32 }, (_, i) => CA0 + 2 + (CA1 - CA0 - 4) * i / 31).map(a => { const p = noAng(FORA, a, -1.2), q = noAng(FORA, a, 0.2); return { de: p, ate: q, esp: 0.5, cor: '#b7b0a2', perfil: [[-0.4, 0], [1, 0], [1, 16.2], [-0.4, 16.2]] }; })],
  blocos: [
    ...FACH.blocos, ...CAMAROTES.flatMap(c => c.blocos),
    /* a parede de fora da curva: a barra branca do alto e o muro de baixo */
    ...Array.from({ length: 48 }, (_, i) => { const a = CA0 + (CA1 - CA0) * i / 48, b = CA0 + (CA1 - CA0) * (i + 1) / 48, p = noAng(FORA, a, -0.6), q = noAng(FORA, b, -0.6), g = { u: (p[0] + q[0]) / 2, v: (p[1] + q[1]) / 2, w: Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.15, d: 0.4, giro: Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD }; return [{ ...g, h: 4.4, y: 11.6, cor: '#e7e4dc' }, { ...g, h: 4, y: 0, cor: '#dedad0' }, { ...g, d: 0.45, h: 0.35, y: 11.4, cor: '#a9483f' }]; }).flat(),
    /* a social: a testeira vermelha, os pilares creme, as vigas da laje e a treliça de luz da beira */
    { u: um, v: -46.05, w: bw, d: 0.35, h: 0.9, y: 17.1, cor: '#c23a33', cobertura: true }, { u: um, v: -45.9, w: bw, d: 0.3, h: 0.35, y: 16.75, cor: '#e4dccb', cobertura: true },
    ...PILAR.map(u => ({ u, v: -56.6, w: 0.55, d: 0.55, h: 9.4, y: 7.2, cor: '#d3c5a6' })), ...VIGAS.flatMap(u => [{ u, v: -54.3, w: 0.35, d: 16.2, h: 0.5, y: 17.4, cor: '#c4beb1', cobertura: true }, { u, v: -68.4, w: 0.35, d: 12.4, h: 1.7, y: 15.5, cor: '#b3ac9e', cobertura: true }]), { u: um, v: -62.4, w: bw, d: 0.35, h: 1.8, y: 15.5, cor: '#b3ac9e', cobertura: true },
    ...[18.4, 19.2].map(y => ({ u: um, v: -46.8, w: bw - 1, d: 0.12, h: 0.12, y, cor: '#aeb4b5', cobertura: true })), ...Array.from({ length: 23 }, (_, i) => ({ u: bu0 + 2 + i * 5, v: -46.8, w: 0.12, d: 0.12, h: 1.8, y: 17.4, cor: '#aeb4b5', cobertura: true })), ...Array.from({ length: 34 }, (_, i) => ({ u: bu0 + 2.6 + i * 3.35, v: -46.5, w: 0.8, d: 0.4, h: 0.6, y: 18.5 + (i % 2) * 0.7, cor: '#dfe3e4', cobertura: true })),
    /* as caixas d'água azuis da laje */
    ...[[25.6, -67.2], [31.8, -67.2]].map(([u, v]) => ({ u: S(u, v)[0], v: S(u, v)[1], w: 2.4, d: 2.4, h: 1.8, y: 15.6, redondo: true, cor: '#3f74b4', cobertura: true })),
    /* os fundos da reta: os vãos dos pórticos em dois andares, o muro branco de baixo e a barra do alto */
    ...Array.from({ length: 16 }, (_, i) => UD - 1 - (i + 0.5) * 6.95).flatMap((u, i) => [{ u, v: V1 + 0.35, w: 5.6, d: 0.3, h: i % 5 === 3 ? 2 : 3.6, y: 0, cor: '#dcd8ce' }, { u, v: V1 + 0.35, w: 6, d: 0.3, h: 3, y: 4.6, cor: '#3c3a36' }, { u, v: V1 + 0.35, w: 6, d: 0.3, h: 2.8, y: 8.6, cor: '#3c3a36' }]), { u: 0, v: V1 + 0.5, w: 114, d: 0.5, h: 1, y: 11.6, cor: '#d5d0c5' },
    /* a reta: as cabines do alto, a fila de placas, o pórtico de luz e a grade da visitante */
    { u: -10, v: 74.4, w: 34.6, d: 3.2, h: 3.4, y: 13.4, cor: '#e9e6de' }, { u: -4.6, v: 74.4, w: 24, d: 3, h: 6, y: 16.8, cor: '#d9d5cb' }, ...[[17, 1.2], [19, 1.1], [21.4, 1.3]].map(([y, h]) => ({ u: -4.6, v: 72.7, w: 24.4, d: 0.4, h, y, cor: '#1c1d21' })), { u: -22, v: 72.6, w: 10, d: 0.4, h: 4.6, y: 17, cor: '#2c303a' }, { u: 17.2, v: 74, w: 10.6, d: 3, h: 3.4, y: 13.4, cor: '#e9e6de' }, { u: 17.2, v: 72.4, w: 10.4, d: 0.4, h: 5.2, y: 16.8, cor: '#2c303a' }, { u: -2.4, v: 72.2, w: 50, d: 0.2, h: 1.3, y: 13.2, cor: '#26282d' },
    ...[[27.4, 6.8], [35, 6.8], [42.6, 6.8], [50.2, 6.8], [-32.4, 6.8], [-40, 6.8], [-47.6, 6.8], [-55, 6.8]].map(([u, w]) => ({ u, v: V1 - 0.2, w, d: 0.25, h: 1.4, y: 15.8, cor: '#26282d' })), ...Array.from({ length: 32 }, (_, i) => ({ u: -56 + i * 3.6, v: V1, w: 0.1, d: 0.1, h: 2.2, y: 13.8, cor: '#8e9496' })),
    ...[-29, 0, 26.6].flatMap(u => [0, 90].map(q => ({ u, v: 79, w: 2, d: 2, h: 31, y: 0, giro: q, xis: { n: 14, colunas: 1, esp: 0.2 }, cor: '#a9b0b3' }))), ...[0, 1].map(k => ({ u: -1.2, v: 78.2 + k * 1.6, w: 0.3, d: 63, h: 3.2, y: 31, giro: 90, xis: { n: 1, colunas: 20, esp: 0.18 }, cor: '#a9b0b3' })), ...[31, 34.2].map(y => ({ u: -1.2, v: 79, w: 63, d: 1.8, h: 0.2, y, cor: '#a9b0b3' })), ...Array.from({ length: 58 }, (_, i) => ({ u: -31 + (i % 29) * 2.13, v: 77.8, w: 1, d: 0.4, h: 0.9, y: 31.6 + (i > 28 ? 1.5 : 0), cor: '#e2dcc0' })),
    ...Array.from({ length: 14 }, (_, i) => { const f = (i + 0.5) / 14; return { u: 38.9 - 2.3 * f, v: 46.4 + 27.8 * f, w: 0.12, d: 2, h: 2.4, y: Math.max(1.2, h0 + (HR - h0) * (46.4 + 27.8 * f - V0) / (V1 - V0)), giro: 4.7, cor: '#aeb6b9' }; }),
    /* os bancos de reserva e as casinhas brancas entre eles */
    ...banco(-14.3, 14.4), ...banco(12.9, 13.8), ...[-25.3, 0, 24, 29].map(u => ({ u, v: 43.2, w: 2.4, d: 2, h: 1.8, cor: '#dfe3e4' })),
    /* o muro do gol da curva: o portão de grade; a estátua; o abrigo escuro */
    ...Array.from({ length: 20 }, (_, i) => ({ u: -91.6, v: -3.7 + i * 0.49, w: 0.12, d: 0.12, h: 3, cor: '#2b2e33' })), ...[0.3, 1.6, 2.9].map(y => ({ u: -91.6, v: 1, w: 0.14, d: 9.5, h: 0.14, y, cor: '#2b2e33' })), { u: -72.6, v: 0.2, w: 2.4, d: 2.4, h: 0.7, redondo: true, cor: '#cfc9bd' }, { u: -72.6, v: 0.2, w: 0.7, d: 0.7, h: 2.1, y: 0.7, cor: '#6b5a45' }, { u: -81.2, v: 24, w: 8.6, d: 5, h: 2.6, cor: '#3a3d43' }, { u: -81.2, v: 24, w: 9.4, d: 7.4, h: 0.15, cor: '#3f7a55' },
    /* o telão em dois pés de concreto e o mastro das bandeiras */
    ...[[70.4, 6.2], [70.4, -4.4]].flatMap(([u, v]) => [{ u, v, w: 4.4, d: 3.6, h: 1.6, cor: '#b9b3a6' }, { u, v, w: 2, d: 2, h: 9, y: 1.6, cor: '#5a5d61' }]), { u: 68, v: 0.6, w: 1.4, d: 15, h: 7, y: 8.6, cor: '#15161a' }, { u: 68, v: 0.6, w: 2, d: 15.2, h: 0.3, y: 15.6, cor: '#e4e6e6' }, { u: 75.6, v: 0.6, w: 0.35, d: 0.35, h: 24, cor: '#d9dad6' }, { u: 75.6, v: 0.6, w: 1.6, d: 1.6, h: 0.8, redondo: true, cor: '#d9d5ca' }, { u: 75.6, v: 2, w: 0.08, d: 2.4, h: 1.5, y: 21.8, cor: '#1c1d21' }
  ],
  vista: [30, 2.2, 20, -30, 6, -56, 62],
  entorno: [
    { tipo: 'ruas', cor: '#77767a', lista: [[13, [[-190, -84], [190, -84]]], [12, [[-190, 74], [-140, 86], [-60, 104], [0, 118], [24, 132], [44, 190]]]] },
    { tipo: 'piso', pts: [[-116, 82], [-58, 96], [6, 108], [64, 72], [56, 76], [-58, 76]], padrao: 'liso', cor: '#b3a792' }, { tipo: 'piso', pts: [[94, 50], [104, 40], [104, -46], [70, -46], [88, -24], [95, 4], [88, 30]], padrao: 'liso', cor: '#b0a08a' },
    { tipo: 'grama', u: 62, v: 118, w: 62, d: 92, giro: -36, cor: '#567f45' }, { tipo: 'quadra', u: 122, v: -2, w: 34, d: 16, cor: '#c9633f' }, { tipo: 'piscina', u: 152, v: -45, w: 44, d: 22 }, { tipo: 'predio', u: 146, v: -20, w: 52, d: 12, h: 7, cor: '#7f7b74', cor2: '#716d67' },
    { tipo: 'predio', u: -144, v: 45, w: 42, d: 66, h: 9, giro: -8, cor: '#b0ada6', cor2: '#a19e97' }, { tipo: 'predio', u: -139, v: -28, w: 24, d: 52, h: 9, giro: 16, cor: '#d9dbdc', cor2: '#cbcdcf' }, { tipo: 'predio', u: -79, v: 84.6, w: 32, d: 12, h: 6, giro: 13, cor: '#dfe1e1', cor2: '#d0d3d3' },
    { tipo: 'estacionamento', u: -30, v: -98, w: 120, d: 12, cheio: 0.8, cor: '#8f897e' }, { tipo: 'arvores', pts: [[19.6, -83, 4], [-22, -108, 8], [-6, -108, 9], [8, -109, 9], [34, -92, 7], [70, -98, 9], [104, 42, 9], [92, 34, 6], [104, 10, 5], [118, 12, 6], [136, 30, 9]] },
    { tipo: 'casas', u: 175, v: 70, nu: 3, nv: 6, passo: 13 }, { tipo: 'casas', u: -185, v: -30, nu: 3, nv: 9, passo: 13 }, { tipo: 'casas', u: 110, v: -125, nu: 9, nv: 3, passo: 13 }
  ],
  jogo: { mandante1: [256, 284], mandante2: [200, 217], mandante3: [160, 176], visitante: [42, 52], tunelMandante: 270, tunelVisitante: 46, folgaPM: 3,
          fracao: { mandante1: 0.6, mandante2: 0.5, mandante3: 0.5, visitante1: 0.5, visitante2: 0.5, visitante3: 0.5 },
          torcidas: { forca_jovem_vasco: 'mandante1' } }
};
