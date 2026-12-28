/* ALFREDO JACONI (Juventude, Caxias do Sul) — refeito em 26/12/2026 pelo satélite de perto (8 px/m), pela imagem mais nova da Esri (os gols e a
   pintura de hoje) e pelas oito fotos da lista que o dono trouxe. O estádio fica numa encosta e cada satélite o gira um pouco (até 2 graus
   pra cada lado): o rumo é o do mapa, 0,2, e as medidas foram passadas pro eixo do próprio campo (`S`: no satélite usado ele está girado 2
   graus, com o meio em (1,7; 3,2)). No quadro o OESTE fica em cima e o NORTE à direita.
   · EM CIMA, as SOCIAIS: o lance de baixo a céu aberto, de cadeira verde salpicada no degrau claro, com as escadas amarelas, a vala do
     túnel no meio e outra na direita; o de cima, de cadeira verde, debaixo da cobertura cinza com as placas solares e os refletores; atrás, o
     prédio do clube e a TORRE verde do escudo;
   · EMBAIXO, a COBERTA de ponta a ponta: o degrau branco embaixo, o verde em cima com as duas bocas, a faixa preta, as cabines e a telha
     cinza com o CAMPEÃO DO BRASIL na testeira e a fila de postes verdes dos refletores;
   · AS DUAS FERRADURAS, atrás dos gols, em curva: degrau pintado de verde, com a escada branca no meio; as quinas de concreto cru. A da
     direita tem a grade que a parte, o barranco de grama atrás, com as lajes brancas, e o muro das placas com o placar; a da esquerda dá pra
     rua: a mureta bege com os painéis pretos, os pilares e o muro verde embaixo, e a loja verde na esquina.
   ESTIMADO: as alturas. AS TORCIDAS: a Mancha Verde na metade de baixo da ferradura da rua; a visitante na ponta de cima da outra (o portão 5, na São
   João), como antes. */
import { CAVALETES, EMVOLTA } from '../fachada.mjs';
import { CURVA, PE, noAng, foraDe, OFFSET } from '../medir.mjs';
const RAD = Math.PI / 180, A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360, R = (a, b) => ({ a, b, r: 0.5 });
const S = (u, v) => { const x = u - 1.7, y = v - 3.2; return [x + y * 0.0349, y - x * 0.0349]; }, SS = l => l.map(([u, v]) => S(u, v));
const VT = '#2b9266', VT2 = '#25865c', CV = '#39a165', CV2 = '#2b8652', BR = '#e6e7e1', BR2 = '#d9dad3', CIM = '#bdb9af', CIM2 = '#afaba0', AM = '#cdb873', BEGE = '#a89d8e', VERDE = '#1f7d4b', PRETO = '#1d2023', TELHA = '#b1aca4';
const FR = CURVA(SS([[66.8, 3], [66.4, 12], [65.4, 22], [63.6, 32.6], [61, 42], [57.8, 48], [54.6, 49.4], [39, 48.4], [0, 47], [-40, 45.8], [-57, 45.2], [-60.4, 41.4], [-63.6, 32], [-65.9, 22], [-67.2, 8], [-67.2, -2], [-66.6, -12], [-64.8, -22], [-61.8, -31], [-58.4, -35.6], [-54, -35.9], [-20, -34.8], [20, -33.4], [54, -32.2], [58.6, -32.4], [61.6, -29], [64.2, -22], [65.8, -13], [66.7, -4]]), 66, 45);
const FO = CURVA(SS([[80, 3], [79.6, 16], [78.4, 27], [76.4, 37], [73.8, 46], [70, 53], [65, 57.6], [58, 61.4], [54, 61.8], [30, 60.8], [0, 59.6], [-30, 58.6], [-57, 57.8], [-63, 56.4], [-68.6, 51.6], [-73.2, 43], [-76.6, 31], [-79, 14], [-79.6, 0], [-79, -12], [-77, -25], [-73.4, -36], [-69.4, -44.6], [-64, -50], [-57, -53.4], [-20, -52.8], [20, -51.8], [54, -50.6], [62, -47.4], [71, -43], [75.4, -35], [77.8, -25], [79.4, -12]]), 80, 58);
const WV = 44, WF = 56.8, W0 = -57.6, W1 = 55.4, UV = 57.4, UF = 69.6, U0 = -47.4, U1 = 50.4, EV = -37.2, EF = -52.4, E0 = -57.6, E1 = 56.4;
const af = (u, v) => PE(FR, S(u, v));
/* ---- as ferraduras e as quinas ---- */
const DEG = { semCadeiras: true, espelhoPintado: true, padrao: 'mosaico', mistura: 0.22, corredor: 0, vomitorios: false, corredorFrente: 1.2, corMureta: '#8b8b84', passoFileira: 0.8, corLado: CIM, corFachada: BEGE, normal: true, dentro: FR, fora: FO, paredeAtras: true, escadaNaBorda: true, larguraEscada: 1, corEscada: '#d4d5ce', corEspelhoEscada: '#c0c1b9' };
const FV = (de, ate, mais) => ({ ...DEG, de, ate, h: [1.3, 7.6], cor: VT, cor2: VT2, ...mais }), FC = (de, ate, mais) => ({ ...DEG, de, ate, h: [1.3, 7.6], cor: CIM, cor2: CIM2, ...mais });
const a1 = A(W1, WV), a2 = A(W0, WV), a3 = A(E0, EV), a4 = A(E1, EV), GR = af(65.6, 19.6), Q1 = af(61.8, 40.4), ES = (af(66.8, 4.6) + 180) % 360 - 180, Q4 = af(61.8, -29.6), Q2 = af(-61.4, 38.6), EL = af(-67.2, 1), Q3 = af(-62.4, -30.6);
const VISIT = FV(GR + 0.9, Q1, { escadaNaBorda: false }), DIREITA = [FC(a4 - 360, Q4 - 360, { escadaNaBorda: false }), FV(Q4 - 360, af(66, -14) - 360), FV(af(66, -14) - 360, ES, { escadaNaBorda: false }), FV(ES, GR - 0.9), { de: GR - 0.9, ate: GR + 0.9, tipo: 'passagem', cor: '#8f8d86', dentro: FR, fora: FO }, VISIT, FC(Q1, a1, { vomitorios: false })];
const ESQUERDA = [FC(a2, Q2, { escadaNaBorda: false, corFachada: VERDE }), FV(Q2, af(-65.4, 24)), FV(af(-65.4, 24), EL, { escadaNaBorda: false }), FV(EL, af(-65.6, -18)), FV(af(-65.6, -18), Q3, { escadaNaBorda: false }), FC(Q3, a3)];
/* ---- as sociais ---- */
const seat = (x, y, rnd) => y < 0.2 ? null : rnd() < 0.5 ? CV : BR, seat2 = (x, y, rnd) => y < 0.2 ? null : rnd() < 0.72 ? (rnd() < 0.5 ? CV : CV2) : BR;
const VALA = (u, larg, f) => ({ em: A(u, WV), larg, fileiras: f, porta: 2.4, larguraPorta: larg - 1.6, corParede: '#c9c8c0', corBeira: BR, corPiso: '#7e9b74' });
const DIVW = [W1, 38, 24.6, 13.2, 3.4, -5.4, -15.4, -27.4, W0];
const BAIXO = DIVW.slice(0, -1).map((u, i) => ({ de: A(u, WV), ate: A(DIVW[i + 1], WV), dentro: R(90, WV), fora: R(90, WF), reto: true, h: [1.4, 7.6], cor: BR, cor2: BR2, padrao: 'mosaico', mistura: 0.2, semCadeiras: true, espelhoPintado: true, celula: 0.55, passoFileira: 0.8, pinta: i >= 2 && i <= 6 ? seat2 : seat, corredor: 0, vomitorios: false, corredorFrente: 0.6, corMureta: '#6f7370', corLado: CIM, escadaNaBorda: i > 1, larguraEscada: 1.7, corEscada: AM, corEspelhoEscada: '#b9a564', ...(i === 0 ? { portoes: [VALA(44, 6.4, 7)] } : i === 4 ? { portoes: [VALA(-1, 6.2, 10)] } : {}) }));
const DIVU = [U1, 38, 25, 13, 1, -11, -24, -36, U0];
const ALTO = DIVU.slice(0, -1).map((u, i, l) => { const ponta = i === 0 || i === l.length - 1; return { de: A(u, UV), ate: A(DIVU[i + 1], UV), dentro: R(90, UV), fora: R(90, UF), reto: true, h: [8.8, 14], cor: ponta ? CIM : CV, cor2: ponta ? CIM2 : CV2, padrao: 'mosaico', mistura: 0.4, semCadeiras: ponta, espelhoPintado: ponta, celula: 0.56, passoFileira: 0.86, corDegrau: '#c4c2b9', corredor: 0, escadaNaBorda: i > 0, larguraEscada: 1.2, corEscada: '#cfcdc4', corEspelhoEscada: '#b9b7ad', vomitorios: false, corredorFrente: 2, corMureta: BR, corLado: BEGE, paredeAtras: true, parapeito: 2.4, corFachada: '#c6c0b4' }; });
/* ---- a coberta de baixo ---- */
const DIVE = [E0, -44, -30, -16, -2, 12, 25, 40, E1];
const COBERTA = DIVE.slice(0, -1).map((u, i) => ({ de: A(u, EV), ate: A(DIVE[i + 1], EV), dentro: R(90, -EV), fora: R(90, -EF), reto: true, h: [1.4, 8.6], cor: BR, cor2: BR2, padrao: 'mosaico', mistura: 0.2, semCadeiras: true, espelhoPintado: true, passoFileira: 0.8, pinta: (x, y, rnd) => y > 0.5 ? (rnd() < 0.3 ? '#2f8a5c' : '#37976a') : null, corredor: 0, escadaNaBorda: i > 0, larguraEscada: 1, corEscada: '#c5c4bc', corEspelhoEscada: '#b0afa7', corredorFrente: 1, corMureta: '#6c5a52', corLado: BEGE, paredeAtras: true, parapeito: 1.2, corFachada: '#b3ada2',
  vomitorios: i === 2 || i === 6 ? { em: [i === 2 ? 0.8 : 0.2], f: 0.5, larg: 3.4, fundo: 3, cor: '#22262a', corParapeito: '#2b6e4b' } : false }));

const seq = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * (i + 0.5) / n);
const muro = (p, q, y, h, cor, d = 0.35) => ({ u: (p[0] + q[0]) / 2, v: (p[1] + q[1]) / 2, w: Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.12, d, h, y, giro: Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD, cor });
/* a volta da rua: a mureta bege, os painéis pretos em cima, os pilares e o muro verde embaixo */
const FA0 = 146, FA1 = 216, NF = 34, RUA = Array.from({ length: NF }, (_, i) => { const a = FA0 + (FA1 - FA0) * i / NF, b = FA0 + (FA1 - FA0) * (i + 1) / NF, p = d => foraDe(FO, a, d), q = d => foraDe(FO, b, d);
  return [muro(p(0.9), q(0.9), 5.4, 2.8, BEGE, 0.4), muro(p(0.5), q(0.5), 8.4, 1.5, i % 9 === 4 ? BR : '#24272b', 0.2), muro(p(-1.6), q(-1.6), 0, 5.4, '#4a4640', 0.3), muro(p(2.8), q(2.8), 0, 2.6, i % 2 ? VERDE : '#23864f', 0.2), ...(i % 2 ? [] : [{ u: p(0.6)[0], v: p(0.6)[1], w: 0.6, d: 0.6, h: 5.4, cor: BEGE }])]; }).flat();
/* o barranco de grama da ferradura da direita, em quatro patamares, e o muro das placas */
const BAR = [0, 1, 2, 3, 4, 5].map(k => { const d0 = 0.2 + k * 3.7, d1 = d0 + 3.7, t = Array.from({ length: 17 }, (_, i) => -34 + i * 4.1), x = d => t.map(a => { const p = foraDe(FO, a, d); return [Math.min(p[0], 101), p[1]]; }); return { pontos: [...x(d0), ...x(d1).reverse()], y: 0, h: 7.4 + k * 1.05, cor: k % 2 ? '#7f9b4b' : '#73924a', cobertura: false }; });
const LAJES = [[86, 40], [93, 35], [87, 6], [93.6, 6], [92, -9], [84, -30], [95, -27], [99, 30]].map(([u, v]) => ({ u: S(u, v)[0], v: S(u, v)[1], w: 5, d: 3.4, h: 0.5, y: 7.5 + (u - 80) / 3.7 * 1.05, sobe: 1, cor: '#cbc9c0' }));
const MA = [102, 46], MB = [103, -46];
/* a coberta de baixo por cima: a treliça, os postes e as lâmpadas */
const HT = 13.4, POSTES = Array.from({ length: 20 }, (_, i) => E0 + 0.6 + (E1 - E0 - 1.2) * i / 19);
const TOR = S(-8.6, 79.4);

export default {
  id: 'estadio-alfredo-jaconi', nome: 'Alfredo Jaconi', clubes: ['juventude'], norte: 0.2, centro: [-29.162341, -51.176172], vazado: 0.36, folga: 20,
  chao: { cor: '#86817a' },
  campo: { corMargem: '#3f8a4a' },
  corMureta: '#8b8b84', corPiso: '#a39a8c', muro: { cor: BEGE }, alambrado: { h: 2.2, cor: '#4d6d5b', corTela: '#8fae9d', opacidade: 0.16, corBase: '#7f8f86', limiar: 1 },
  aneis: [
    { dentro: OFFSET(FR, a => { const s = Math.sin(a * RAD); return s > 0.7 ? -1 : s < -0.62 ? -1 : -3; }, 64, 44), fora: FR, trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#a39a8c' }] },
    { dentro: FR, fora: FO, h: [1.3, 7.6], trechos: [...DIREITA, ...BAIXO, ...ESQUERDA.map(t => ({ ...t, paredeAtras: true, paredeDe: 5.6, fundoLaje: { esp: 0.7, cor: '#6f695e' }, corFachada: '#a49c8e' })), ...COBERTA] },
    { dentro: R(90, UV), fora: R(90, UF), h: [8.8, 14], frenteDe: 7.4, trechos: [{ de: A(U0, UV) - 360, ate: A(U1, UV), tipo: 'vazio' }, ...ALTO] }
  ],
  fachada: { cor: BEGE },
  laminas: [
    /* A RUA (fotos da rua, 2024 e 2026): a curva é aberta por trás: o anel de concreto cru em cima, as mãos-francesas e os degraus à vista */
    ...CAVALETES(FO, 152, 222, 5, { rec: 4.6, h: 6, esp: 0.45, cor: '#a49c8e' }),
    /* as vigas de concreto da cobertura das sociais e as empenas beges das duas pontas */
    ...seq(U0, U1, 12).map(u => ({ de: [u, 72], ate: [u, 71], esp: 0.5, cor: '#9c9486', perfil: [[0, 15.2], [12.6, 16.8], [12.6, 17.3], [0, 16.7]] })),
    ...[U0 - 0.3, U1 + 0.3].map(u => ({ de: [u, UV - 0.4], ate: [u, UV + 1], esp: 0.4, cor: BEGE, perfil: [[0, 0], [15, 0], [15, 16.8], [12.8, 16.8], [0, 9.8]] })),
    ...[E0 - 0.3, E1 + 0.3].map(u => ({ de: [u, EV - 0.4], ate: [u, EV - 1], esp: 0.35, cor: '#c9c6bd', perfil: [[6, 0], [15.2, 0], [15.2, HT], [11, HT], [6, 4.6]] })),
    /* a treliça da coberta de baixo */
    ...seq(E0, E1, 16).flatMap(u => [[[0.8, HT + 0.5], [17, HT - 1]], [[0.8, HT + 1], [17, HT - 0.1]], [[4, HT + 0.2], [7, HT + 0.7]], [[10, HT - 0.3], [13, HT + 0.2]]].map(([[x0, h0], [x1, h1]]) => ({ de: [u, -38.4], ate: [u, -39.4], esp: 0.18, cor: '#3d4a44', perfil: [[x0, h0 - 0.1], [x1, h1 - 0.1], [x1, h1 + 0.08], [x0, h0 + 0.08]] })))
  ],
  telhados: [
    /* o gramado sintético claro da beira de cima */
    ...[[[-58, 44.6], [-48, 44.6], [-48, 38.4], [-57.6, 38]], [[-35, 45], [-5, 46], [-5, 39], [-35, 38.4]], [[3.6, 46.2], [34, 47.4], [34, 40.4], [3.6, 39.4]], [[46.6, 47.6], [53, 47.6], [53, 41.4], [46.6, 41]]].map((p, i) => ({ pontos: SS(p), y: 0.1, h: 0.04, cor: i ? '#8fae76' : '#7e97a0', cobertura: false, sombra: false })),
    /* a cobertura das sociais e as placas solares */
    { pontos: [[U0, 58.8], [U1, 58.8], [U1, 72.6], [U0, 72.6]], y: 16.4, h: 0.4, cor: TELHA, inclina: { de: [0, 72.6], ate: [0, 58.8], dh: 0.9 } }, { pontos: [[U0 + 0.2, 59], [U1 - 0.2, 59], [U1 - 0.2, 72.4], [U0 + 0.2, 72.4]], y: 16.3, h: 0.06, cor: '#8d968e', sombra: false, inclina: { de: [0, 72.6], ate: [0, 58.8], dh: 0.9 } }, ...[[-46.6, -34.6], [-34, -16], [-11, 13.4], [15, 49]].map(([a, b]) => ({ pontos: [[a, 64.6], [b, 64.6], [b, 71.2], [a, 71.2]], y: 17, h: 0.12, cor: '#3f434c', inclina: { de: [0, 72.6], ate: [0, 58.8], dh: 0.9 } })),
    /* o prédio do clube atrás, em dois corpos, e o anexo da direita */
    { pontos: [[U0, 72.6], [U1 - 1, 72.6], [U1 - 1, 75.6], [U0, 75.6]], y: 0, h: 14.8, cor: '#cfc8bb', cobertura: false }, { pontos: SS([[50.4, 62.4], [55, 62.6], [55, 73], [50.4, 73]]), y: 0, h: 8, cor: '#c9c2b5', cobertura: false }, { pontos: SS([[57.6, 63], [71, 63], [71, 67.6], [57.6, 67.6]]), y: 0, h: 6, cor: '#a86a55', cobertura: false },
    /* a telha da coberta de baixo e o forro */
    { pontos: [[E0 - 0.4, -38.4], [E1 + 0.4, -38.4], [E1 + 0.4, -55.8], [E0 - 0.4, -55.8]], y: HT, h: 0.3, cor: TELHA, inclina: { de: [0, -55.8], ate: [0, -38.4], dh: 1 } }, { pontos: [[E0 - 0.2, -38.6], [E1 + 0.2, -38.6], [E1 + 0.2, -55.6], [E0 - 0.2, -55.6]], y: HT - 0.08, h: 0.05, cor: '#4c5752', sombra: false, inclina: { de: [0, -55.8], ate: [0, -38.4], dh: 1 } },
    { pontos: SS([[-70, -46], [-64, -50.4], [-56.6, -53.6], [-56.6, -55.6], [-70, -55.6]]), y: 0, h: 9, cor: '#b7b0a4', cobertura: false },
    ...BAR,
    /* a caixa de concreto da quina de cima à esquerda (o acesso) */
    { pontos: SS([[-70, 42.6], [-62, 38.8], [-60.6, 41.8], [-68, 46.4]]), y: 0, h: 4.6, cor: '#b5a783', cobertura: false }
  ],
  blocos: [
    /* embaixo dela, a cerca verde de chapa até a calçada, com o portão grande e, em cima do anel, a fila de placas azuis lisas */
    ...EMVOLTA(FO, 152, 222, 3, 0.1, (i, L, giro, u, v) => [{ u, v, w: L + 0.05, d: 0.25, h: i > 11 && i < 15 ? 3.4 : 2.8, giro, cor: i > 11 && i < 15 ? '#2f9a5e' : i % 2 ? '#1f7446' : '#1c6b40' }, { u, v, w: 0.2, d: 0.4, h: 3, giro, cor: '#174f31' }]),
    ...RUA, ...LAJES,
    /* a beira da cobertura das sociais com os refletores */
    { u: (U0 + U1) / 2, v: 58.7, w: U1 - U0, d: 0.3, h: 0.8, y: 17, cor: '#d9d8d2', cobertura: true }, ...seq(U0, U1, 34).map(u => ({ u, v: 58.6, w: 0.9, d: 0.5, h: 0.7, y: 17.9, cor: '#e9ebe6', cobertura: true })),
    /* a torre verde do escudo e o prédio visto do estacionamento: as janelas e a cobertura da entrada */
    { u: TOR[0], v: TOR[1], w: 3.6, d: 3.6, h: 21, cor: '#1d6b43' }, { u: TOR[0], v: TOR[1], w: 4.4, d: 4.4, h: 4.6, y: 21, cor: VERDE }, ...[90, 0, 180].flatMap(g => { const c = Math.cos(g * RAD), s = Math.sin(g * RAD); return [[1.7, '#eef0ea', 2.24], [1.2, VERDE, 2.28], [0.7, '#eef0ea', 2.32]].map(([r, cor, d]) => ({ u: TOR[0] + c * d, v: TOR[1] + s * d, w: 0.12, d: r * 1.8, h: r * 1.8, y: 23.3 - r * 0.9, giro: g, cor })); }),
    ...[6.4, 10.2].flatMap(y => seq(U0 + 2, U1 - 3, 15).map(u => ({ u, v: 75.7, w: 4, d: 0.2, h: 1.4, y, cor: '#59656a' }))), { u: 2, v: 77, w: 60, d: 2.4, h: 0.4, y: 3.6, cor: VERDE }, { u: 1, v: 75.8, w: 92, d: 0.2, h: 2.8, cor: '#8b8478' },
    /* a empena da esquerda: o letreiro do clube e as janelas; a loja verde da esquina */
    { u: U0 - 0.6, v: 65, w: 0.2, d: 12, h: 0.9, y: 3.2, giro: 180, cor: '#d9d6cc', texto: 'ESPORTE CLUBE JUVENTUDE', textoFace: true, corTexto: '#2b2d2f', textoAltura: 0.72, textoLargura: 0.94 }, ...[60.6, 65.4, 69.8].map(v => ({ u: U0 - 0.6, v, w: 0.2, d: 3.6, h: 1.6, y: 5.8, cor: '#6b777b' })), ...[61, 65.5].map(v => ({ u: U0 - 0.6, v, w: 0.2, d: 3.4, h: 2.4, y: 0.4, cor: '#3b4a45' })), { u: U0 - 0.6, v: 69.8, w: 0.2, d: 3, h: 2.8, y: 0.3, cor: '#1f8a50' },
    ...[[[-60, 60.4], [-68, 56]], [[-68, 56], [-74.4, 48.6]], [[-74.4, 48.6], [-77.4, 40.4]]].map(([p, q], i) => muro(S(...p), S(...q), 0, 5.6, i === 1 ? '#2f9a5e' : VERDE, 0.4)), muro(S(-68.4, 56.6), S(-74, 49.6), 2.4, 1.6, '#dfe5dc', 0.6),
    /* os bancos de reserva e o abrigo do túnel */
    ...[[-34, 18], [-14, 12], [11, 14], [28, 13]].flatMap(([u, w], i) => [{ u, v: 42.3, w, d: 2, h: 0.2, y: 1.9, cor: i % 2 ? '#2b3034' : '#e6e6e0' }, { u, v: 43.2, w, d: 0.15, h: 1.9, cor: '#2b3034' }]),
    /* a coberta de baixo: a faixa preta, as cabines de vidro, a testeira e os postes */
    { u: (E0 + E1) / 2, v: -52.6, w: E1 - E0, d: 0.4, h: 1.2, y: 9, cor: PRETO }, { u: (E0 + E1) / 2, v: -53.6, w: E1 - E0, d: 1.6, h: 3, y: 10.2, cor: '#2c3a38' }, ...seq(E0, E1, 17).map((u, i) => ({ u, v: -52.7, w: i % 3 ? 3.4 : 5, d: 0.2, h: 1.2, y: 11, cor: i % 3 ? '#66797a' : '#1f8a50' })), ...seq(E0, E1, 9).map(u => ({ u, v: -50.6, w: 0.4, d: 0.4, h: 6, y: 8, cor: '#8d918c' })),
    { u: (E0 + E1) / 2, v: -38.3, w: E1 - E0 + 0.8, d: 0.3, h: 1.3, y: HT + 0.6, cor: '#c3c6bf', cobertura: true }, { u: 4, v: -38.05, w: 0.2, d: 32, h: 1.1, y: HT + 0.7, giro: 90, cor: '#c3c6bf', texto: 'CAMPEÃO DO BRASIL', textoFace: true, corTexto: '#1f7d4b', textoAltura: 0.86, textoLargura: 0.96, cobertura: true },
    ...POSTES.flatMap(u => [{ u, v: -38.5, w: 0.22, d: 0.22, h: 4.6, y: HT + 1.4, cor: VERDE, cobertura: true }, { u, v: -38.2, w: 0.9, d: 0.8, h: 0.6, y: HT + 5.9, cor: '#e7e9e4', cobertura: true }]), { u: (E0 + E1) / 2, v: -38.5, w: E1 - E0 - 1, d: 0.12, h: 0.12, y: HT + 5.8, cor: VERDE, cobertura: true }, ...seq(E0, E1, 8).map(u => ({ u, v: -51.6, w: 0.3, d: 0.3, h: 4.2, y: HT, cor: VERDE, cobertura: true })),
    /* a grade que parte a ferradura da direita, o muro das placas, os bares e o placar */
    ...[-1, 1].map(s => { const p = noAng(FR, GR + s * 0.9), q = foraDe(FO, GR + s * 0.9, 20), g = Math.atan2(q[1] - p[1], q[0] - p[0]), L = Math.hypot(q[0] - p[0], q[1] - p[1]); return { u: (p[0] + q[0]) / 2, v: (p[1] + q[1]) / 2, w: L, d: 0.12, h: 1.5, y: 1.4, sobe: 12, giro: g / RAD, cor: '#2f5a49' }; }),
    muro(S(...MA), S(...MB), 0, 15.4, '#8f8a7e', 0.5), muro(S(...MA).map((x, i) => x - (i ? 0 : 0.3)), S(...MB).map((x, i) => x - (i ? 0 : 0.3)), 12.6, 1.4, VERDE, 0.2), ...seq(-42, 42, 11).map((v, i) => { const [x, y] = S(102.4, v); return { u: x - 0.5, v: y, w: 0.2, d: 6.4, h: 1.7, y: 15, giro: -2, cor: ['#e6e7e2', '#33466f', '#e6e7e2', '#c9a83e', '#e6e7e2'][i % 5] }; }), ...[34, 20, 10, -6, -18, -30].map(v => { const [x, y] = S(99.4, v); return { u: x, v: y, w: 4, d: 6, h: 2.8, y: 12.6, cor: VERDE }; }), ...(() => { const [x, y] = S(102, 4); return [{ u: x, v: y, w: 1, d: 8.6, h: 4.8, y: 17.6, cor: '#e9eae6' }, { u: x - 0.55, v: y, w: 0.2, d: 7.8, h: 4, y: 18, cor: PRETO }, { u: x, v: y, w: 1, d: 4, h: 3, y: 14.6, cor: '#5f9a7c' }]; })(),
    muro(S(60, -50.4), S(100, -49.4), 0, 9.4, '#b5afa3', 0.3), { u: S(-81, 41)[0], v: S(-81, 41)[1], w: 0.4, d: 0.4, h: 19, cor: '#d5d6d1' }, { u: S(-81, 41)[0], v: S(-81, 41)[1] - 1.6, w: 0.08, d: 3, h: 2, y: 16.6, cor: '#e9ebe6' }
  ],
  vista: [6, 12.6, 62, 0, 4, -40, 78],
  entorno: [
    { tipo: 'ruas', cor: '#77747a', lista: [[13, [[-88, -190], [-88, 190]]], [10, [[-84, -76], [76, -74]]], [10, [[-190, 122], [190, 118]]], [8, [[70, 66], [76, 92], [74, 118]]], [10, [[-10, -190], [-12, -80]]]] },
    { tipo: 'grama', u: 160, v: -10, w: 110, d: 330, cor: '#3d6b3b' }, { tipo: 'arvores', u: 122, v: -10, w: 30, d: 180, n: 80 }, { tipo: 'arvores', u: 168, v: -10, w: 60, d: 300, n: 130 },
    { tipo: 'estacionamento', u: -18, v: 90, w: 52, d: 20, cheio: 0.5, cor: '#8d877e' }, { tipo: 'predio', u: 28, v: 97, w: 19, d: 32, h: 9, cor: '#8f9dc4', cor2: '#7f8db4' }, { tipo: 'predio', u: 52, v: 104, w: 14, d: 22, h: 18, cor: '#e0ddd6', cor2: '#a9b0b5' }, { tipo: 'casas', u: 64, v: 88, nu: 1, nv: 3, passo: 12 }, { tipo: 'casas', u: 88, v: 84, nu: 2, nv: 3, passo: 13 }, { tipo: 'casas', u: -66, v: 86, nu: 1, nv: 2, passo: 14 },
    { tipo: 'casas', u: -2, v: -65, nu: 11, nv: 1, passo: 12.5 }, { tipo: 'casas', u: -46, v: -98, nu: 5, nv: 2, passo: 13 }, { tipo: 'casas', u: 34, v: -98, nu: 5, nv: 2, passo: 13 }, { tipo: 'casas', u: -114, v: 4, nu: 2, nv: 14, passo: 14 },
    { tipo: 'arvores', pts: [[-46, 106, 6], [-30, 108, 5], [-10, 107, 6], [14, 84, 6], [-74, 100, 5]] }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, a esquina da loja verde; a casa 2, o canto de baixo da rua; a visitante, a do
     portão 5, no canto de cima à direita. Pra sessão dos arredores */
  entradas: { rumo: 0.2, centro: [-29.162341, -51.176172], pontos: [{ k: 'entrada', de: 'juventude', u: -80, v: 50 }, { k: 'entrada', de: 'juventude', u: -80, v: -34 }, { k: 'entrada', de: 'visitante', u: 76, v: 56 }] },
  jogo: { mandante1: [184, 204], mandante2: [336, 356], mandante3: [255, 285], visitante: [GR + 2, Q1 - 1], tunelMandante: 194, tunelVisitante: (GR + Q1) / 2, folgaPM: 4,
          fracao: { mandante1: 0.55, mandante2: 0.55, mandante3: 0.55, visitante1: 0.55, visitante2: 0.55, visitante3: 0.55 },
          torcidas: { mancha_verde_juventude: 'mandante1' } }
};
