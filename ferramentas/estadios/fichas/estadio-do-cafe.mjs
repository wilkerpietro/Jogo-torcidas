/* ESTÁDIO DO CAFÉ (Jacy Scaff — Londrina) — refeito em 26/12/2026 pelo satélite de perto (8 px/m, quase a prumo) e pelas nove fotos da lista que
   o dono trouxe (três de drone). O rumo, 356,7, e o meio do campo, em (-3,5; 4,9) do contorno do mapa, saíram dos gols e da linha do meio. No quadro
   o NORTE fica à DIREITA e o OESTE (a coberta) em cima. O estádio é ENTERRADO no morro: a rua chega no alto da arquibancada.
   A ARQUIBANCADA É UMA SÓ (dono, 15/11/2026: "a arquibancada tem formato de ferradura"; "não tem dois anéis, tem um só"): um lance contínuo de
   35 m, aberto na ponta sul. Não há boca: entra-se POR CIMA, pelo corredor largo do alto, e desce-se pelas escadas.
   · O CIMENTO cru e escurecido, com as escadas amarelas e as brancas alternadas, um passeio estreito a um terço da subida e a grade azul que
     separa a ponta sudeste (a da visitante);
   · EM CIMA, a COBERTA: duas filas de blocos de cadeira, azul, vermelho, azul, vermelho na de baixo e sete blocos na de cima, dois deles azul-
     claros; a telha cinza em arco, que sobe pro campo, com o PREFEITURA DO MUNICÍPIO DE LONDRINA na testeira;
   · em volta do campo, a pista de terra, a faixa de grama com os bancos de reserva e o MURO AZUL; entre ele e o primeiro degrau, o passeio;
   · no corredor do alto, os bares de beira azul, as vagas de cadeirante pintadas e o muro de fora, azul no leste e de concreto no norte.
   ESTIMADO: as alturas. AS TORCIDAS: a Falange Azul no meio do lado leste (escolha minha; a faixa dela aparece desse lado na foto de 2026) e a
   visitante na ponta sudeste, separada pela grade. */
import { MURO as MURAR } from '../fachada.mjs';
import { CURVA, PE, OFFSET, foraDe, TORRE } from '../medir.mjs';
const RAD = Math.PI / 180, DU = 3.5, DV = -4.9, S = (u, v) => [u + DU, v + DV], SS = l => l.map(([u, v]) => S(u, v)), A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
const CIM = '#857d72', CIM2 = '#776f65', TERRA = '#8b7364', GRAMA = '#5c8a48', AZUL = '#2f7fc0', AZUL2 = '#2567a5', AM = '#d3b765', AM2 = '#b39a52', BRANCA = '#c9c6bd', VM = '#c2484a', AZ = '#2f57b4', AZC = '#6d9fd2', CONC = '#aba598';
/* o muro azul em volta do campo; tudo o mais é medido dele pra fora: o primeiro degrau, o fim do lance e o muro de fora */
const MURO = CURVA(SS([[88, 5], [87.4, 20], [84, 31], [78, 42], [70, 51], [60, 59.4], [50, 64], [35, 67.6], [20, 69.8], [0, 70.6], [-20, 69.8], [-40, 66.4], [-55, 62], [-70, 54.6], [-80, 45], [-88, 32], [-92.4, 15], [-93.6, 0], [-91.4, -18], [-85, -32], [-76, -42], [-62, -51], [-48, -55.8], [-30, -58.6], [0, -59.8], [20, -59], [40, -55.4], [52, -50.8], [63, -44], [72, -36], [79, -26], [84, -15], [87, -5]]), 91, 65);
const PE0 = OFFSET(MURO, 4.6, 96, 70), FIM = OFFSET(MURO, 40, 131, 105), FORA = OFFSET(MURO, 51, 142, 116), PASSEIO = OFFSET(MURO, 5, 96, 70);
const af = (u, v) => PE(PE0, S(u, v)), am = (u, v) => PE(MURO, S(u, v));
const SE = af(-50, -61.6), SO = af(-46, 71.6), T1 = af(54.4, 67.4), DV_ = af(-20, -64.6);
/* as escadas do cimento, na ordem: [ponto no primeiro degrau, amarela?, largura] */
const ESC = [[[-28.5, -63.4], 1, 1.7], [[-20, -64.2], 2, 0.8], [[-3, -64.4], 1, 1.7], [[8.4, -63.8], 0, 1.9], [[22, -63.2], 1, 1.7], [[37.6, -60.6], 0, 1.9], [[53, -55], 1, 1.7], [[64.4, -48.4], 0, 1.9], [[76, -38.8], 1, 1.7], [[84, -28], 0, 1.9], [[88.4, -17.6], 1, 1.7], [[91.6, -7], 0, 1.9], [[92.6, 5.4], 1, 3.6], [[91.6, 19.4], 0, 1.9], [[88.2, 30.4], 1, 1.7], [[82, 41.8], 0, 1.9], [[75, 50.4], 1, 1.7], [[65.6, 58.6], 0, 1.9]].map(([p, k, w]) => [af(...p), k, w]);
const volta = a => a >= SE - 1 ? a - 360 : a;
const DIVS = [[SE - 360, 1, 1.4], ...ESC.map(([a, k, w]) => [volta(a), k, w]), [T1]];
const CIMENTO = DIVS.slice(0, -1).map(([de, k, w], i) => ({ de, ate: DIVS[i + 1][0], dentro: PE0, fora: FIM, h: [1.5, 17], normal: true, cor: CIM, cor2: CIM2, padrao: 'mosaico', mistura: 0.35, semCadeiras: true, espelhoPintado: true, pinta: (x, y) => y > 0.36 && y < 0.395 ? '#a58f7b' : null, corredor: 0, escadaNaBorda: true, larguraEscada: w,
  corEscada: k === 2 ? AZUL2 : k ? AM : BRANCA, corEspelhoEscada: k === 2 ? AZUL2 : k ? AM2 : '#aaa79e', vomitorios: false, corredorFrente: 0.4, muretaAlt: 0.3, corMureta: '#9b8f80', corLado: CONC }));
/* A COBERTA: o leque dela abre de um ponto em (-5; -87) do mapa; `leva` traz qualquer ponto pra linha da primeira fileira */
const [CU, CV] = S(-5, -87), leva = (u, v) => -5 + (u - CU) / (v - CV) * 160.4, BAIXO = [[-31, AZ], [-4, VM], [22.4, AZ], [99, VM]], CIMA = [[-32, AZC], [-18.6, VM], [6.4, AZC], [20.4, VM], [33, AZ], [43, VM], [99, AZ]];
const bloco = (u, v, f) => { const x = leva(u, v); if (f > 0.33 && f < 0.375) return '#a9a59b'; const L = f < 0.35 ? BAIXO : CIMA; if (f > 0.375) for (const [a] of CIMA) if (Math.abs(x - a) < 0.75) return AM; for (const [a, c] of L) if (x < a) return c; return null; };
const DIVC = [T1, af(22.4, 74), af(-4, 75.2), af(-31, 73), SO];
const COBERTA = DIVC.slice(0, -1).map((de, i) => ({ de, ate: DIVC[i + 1], dentro: PE0, fora: FIM, h: [1.5, 17], normal: true, cor: AZ, cor2: AZ, padrao: 'mosaico', mistura: 0.1, pintaEm: bloco, celula: 0.6, passoFileira: 0.86, corredor: 0, escadaNaBorda: true, larguraEscada: i ? 1.4 : 3, corEscada: i ? AM : BRANCA, corEspelhoEscada: i ? AM2 : '#aaa79e', corDegrau: '#8f8a80', vomitorios: false, corredorFrente: 0.4, muretaAlt: 0.3, corMureta: '#7f9cc0', corLado: BRANCA }));
/* a telha em arco: `P(g, r, h)` em graus do leque e metros do ponto dele */
const P = (g, r, h) => [CU + Math.sin(g * RAD) * r, CV + Math.cos(g * RAD) * r, h], G0 = -14.2, G1 = 22.8, R0 = 173.6, R1 = 206.6, NG = 28, telha = t => 22 + 5.4 * Math.pow(1 - t, 1.7) - 1.2 * Math.sin(Math.PI * t), arco = f => Array.from({ length: NG + 1 }, (_, i) => f(G0 + (G1 - G0) * i / NG)), RT = [0, 0.12, 0.26, 0.42, 0.6, 0.8, 1];
const TELHA = [{ cobertura: true, cor: '#bdbeba', cor2: '#b3b4b1', malha: arco(g => RT.map(t => P(g, R0 + (R1 - R0) * t, telha(t) + 0.5))) }, { cobertura: true, cor: '#4a4f55', malha: arco(g => RT.map(t => P(g, R0 + (R1 - R0) * t, telha(t) - 0.1))) }, { cobertura: true, cor: '#d5d5d0', malha: arco(g => [P(g, R0, telha(0) - 1), P(g, R0, telha(0) + 0.6)]) }, ...[G0, G1].map(g => ({ cobertura: true, cor: '#c5c6c2', malha: RT.map(t => [P(g, R0 + (R1 - R0) * t, telha(t) - 0.9 + (t > 0.9 ? 0.5 : 0)), P(g, R0 + (R1 - R0) * t, telha(t) + 0.5)]) }))];
const TESOURAS = Array.from({ length: 19 }, (_, i) => G0 + 1 + (G1 - G0 - 2) * i / 18).flatMap(g => { const a = P(g, R0, 0), b = P(g, R0 + 1, 0), L = R1 - R0, n = 10, bx = t => telha(t) - 0.5, bb = t => telha(t) - 2.4 + 1.5 * Math.abs(1 - 2 * t) ** 2, seg = (t0, h0, t1, h1, e = 0.14) => ({ de: a.slice(0, 2), ate: b.slice(0, 2), esp: e, cor: '#7d8387', cobertura: true, perfil: [[L * t0, h0 - e / 2], [L * t1 + 0.01, h1 - e / 2], [L * t1 + 0.01, h1 + e / 2], [L * t0, h0 + e / 2]] });
  return Array.from({ length: n }, (_, k) => [seg(k / n, bb(k / n), (k + 1) / n, bb((k + 1) / n), 0.18), k % 2 ? seg(k / n, bb(k / n), (k + 1) / n, bx((k + 1) / n)) : seg(k / n, bx(k / n), (k + 1) / n, bb((k + 1) / n))]).flat(); });
const PILAR = Array.from({ length: 13 }, (_, i) => G0 + 0.6 + (G1 - G0 - 1.2) * i / 12);

/* o muro azul, o de fora e o barranco */
const muro = (c, a0, a1, passo, d, y, h, cor, e = 0.3) => { const n = Math.round((a1 - a0) / passo); return Array.from({ length: n }, (_, i) => { const p = foraDe(c, a0 + (a1 - a0) * i / n, d), q = foraDe(c, a0 + (a1 - a0) * (i + 1) / n, d); return { u: (p[0] + q[0]) / 2, v: (p[1] + q[1]) / 2, w: Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.15, d: e, h, y, giro: Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD, cor: typeof cor === 'function' ? cor(i) : cor }; }); };
const FA0 = am(-54, -100) - 360, FA1 = am(-52, 104), dg = (a0, a1, passo, f) => Array.from({ length: Math.round((a1 - a0) / passo) + 1 }, (_, i) => f(a0 + (a1 - a0) * i / Math.round((a1 - a0) / passo)));
const nm = (a, d, h) => [...foraDe(MURO, a, d), h];
const BARRANCO = [{ cor: (i, j) => (i * 7 + j * 3) % 5 < 2 ? '#6d8748' : '#647f43', malha: dg(FA0, FA1, 3, a => [nm(a, 51.3, 17), nm(a, 55, 14), nm(a, 59, 8), nm(a, 63.5, 0)]) },
  /* a arquibancada velha, virada pro autódromo, por fora do noroeste */
  { cor: (i, j) => i % 9 === 4 ? '#b9b088' : j % 2 ? '#6f675d' : '#a39c8f', malha: dg(am(84, 78), am(40, 112), 1.5, a => Array.from({ length: 25 }, (_, j) => nm(a, 51.6 + Math.ceil(j / 2) * 1, 17.2 - Math.floor((j + 1) / 2) * 0.62))) }];
const BAR = (u, v, w) => { const a = am(u, v), p = foraDe(MURO, a, 44.6), q = foraDe(MURO, a, 45.6), g = Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD - 90; return [{ u: p[0], v: p[1], w, d: 6, h: 2.8, y: 17.2, giro: g, cor: AZUL2 }, { u: p[0], v: p[1], w: w + 0.8, d: 7.2, h: 0.35, y: 20, giro: g, cor: '#8d8172' }, { u: foraDe(MURO, a, 41.5)[0], v: foraDe(MURO, a, 41.5)[1], w: w * 0.92, d: 0.1, h: 1.1, y: 18.4, giro: g, cor: '#e3e4df' }]; };
const BANCO = (u, w, cor = '#3d5684') => { const [x, y] = S(u, 56.4); return [{ u: x, v: y, w, d: 2.6, h: 0.2, y: 2, cor }, { u: x, v: y + 1.3, w, d: 0.15, h: 2, cor }, ...[-1, 1].map(s => ({ u: x + s * w / 2, v: y, w: 0.12, d: 2.4, h: 2, cor }))]; };
const T_ = (u, v) => TORRE(...S(u, v), { h: 56, base: 5, topo: 2.4, painel: [6, 9], cores: ['#cfd2d0', '#d9dcda'] });

export default {
  id: 'estadio-do-cafe', nome: 'Estádio do Café', clubes: ['londrina'], norte: 356.7, vazado: 0.38, folga: 16,
  chao: { cor: '#7c8460' },
  campo: { corMargem: '#558f4b', corFosso: GRAMA, pista: { dentro: { a: 78.6, b: 40, r: 40 }, fora: { a: 86.8, b: 47.6, r: 47.6 }, cor: '#7f6a5c', raias: 0 } },
  corMureta: AZUL, corPiso: TERRA, alambrado: false, muro: { cor: CONC },
  aneis: [
    /* o passeio entre o muro azul e o primeiro degrau; na ponta aberta, o caminho ao pé do muro */
    { dentro: MURO, fora: PE0, trechos: [{ de: SE - 360, ate: SO, tipo: 'passagem', cor: '#9a8371', semParede: true }, { de: SO, ate: SE, tipo: 'passagem', cor: '#8b7f70', fora: PASSEIO, semParede: true }] },
    { dentro: PE0, fora: FIM, h: [1.5, 17], trechos: [...CIMENTO, ...COBERTA, { de: SO, ate: SE, tipo: 'vazio' }] },
    /* O CORREDOR DO ALTO, no nível da rua: é por ele que se entra */
    { dentro: FIM, fora: FORA, h: [17.2, 17.2], trechos: [{ de: PE(FIM, S(-57, -96)) - 360, ate: PE(FIM, S(-54, 106)), tipo: 'passagem', alt: 17.2, cor: '#6f6258' }, { de: PE(FIM, S(-54, 106)), ate: PE(FIM, S(-57, -96)), tipo: 'vazio' }] }
  ],
  /* o estádio é enterrado: por fora é o barranco */
  fachada: { cor: '#6d8748' },
  lonas: [...TELHA, ...BARRANCO],
  laminas: TESOURAS,
  blocos: [
    /* A RUA (foto da rua, 08/2025): do lado do oeste, o muro azul-claro de tijolo com pilaretes brancos e o portão azul */
    ...MURAR([[-121, 40], [-119, -8], [-116, -64]], 3, [[3, '#5b93cb']], { pilar: [5, '#eceeee'], portoes: [[-118, -28, 7, '#1f57a8', 2.8]] }),
    ...muro(MURO, 0, 360, 3, 0, 0, 1.6, i => i % 7 ? AZUL : AZUL2), ...muro(MURO, 0, 360, 3, 0, 1.6, 0.12, '#dfe5e6', 0.4),
    ...muro(FORA, PE(FORA, S(-60, -106)) - 360, -52, 3, 0, 17.2, 2, AZUL), ...muro(FORA, -52, PE(FORA, S(-56, 116)), 3, 0, 17.2, 2, CONC),
    /* a testeira com o nome, a parede azul do fundo da coberta com as janelas e os pilares */
...[[-0.4, 13.6, 'PREFEITURA DO'], [4.3, 12.4, 'MUNICÍPIO DE'], [8.4, 9.6, 'LONDRINA']].map(([g, d, texto]) => { const [u, v] = P(g, R0 - 0.12, 0); return { u, v, w: 0.12, d, h: 1, y: telha(0) - 0.7, giro: -g - 90, cor: '#d5d5d0', texto, textoFace: true, corTexto: '#2b3340', textoAltura: 0.8, textoLargura: 0.94, cobertura: true }; }),
    ...PILAR.slice(0, -1).flatMap((g, i) => { const m = (g + PILAR[i + 1]) / 2, [u, v] = P(m, 194.4, 0), w = 194.4 * (PILAR[i + 1] - g) * RAD; return [{ u, v, w: w + 0.1, d: 0.4, h: 3.4, y: 17, giro: -m, cor: '#33589a' }, { u: P(m, 194.1, 0)[0], v: P(m, 194.1, 0)[1], w: w * (i % 3 ? 0.3 : 0.6), d: 0.2, h: 1, y: 18.8, giro: -m, cor: '#aab6c0' }]; }), ...PILAR.map(g => { const [u, v] = P(g, 194, 0); return { u, v, w: 0.45, d: 0.45, h: 5.4, y: 16.6, giro: -g, cor: '#e3e4df' }; }),
    ...BAR(-38, -100, 24), ...BAR(41, -98, 24), ...BAR(112, -52, 24), ...BAR(112, 64, 28),
    /* as vagas de cadeirante, pintadas no corredor */
    ...Array.from({ length: 22 }, (_, i) => { const a = am(103, 74) + (am(74, 94) - am(103, 74)) * i / 21, p = foraDe(MURO, a, 41.4), q = foraDe(MURO, a, 42.4); return { u: p[0], v: p[1], w: 1.9, d: 1.5, h: 0.05, y: 17.25, giro: Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD, cor: i % 2 ? '#e9ebea' : '#3f74c0' }; }),
    /* a grade azul da ponta da visitante, do muro até o alto */
    ...Array.from({ length: 18 }, (_, i) => { const p = foraDe(PE0, DV_, i * 2), q = foraDe(PE0, DV_, i * 2 + 2); return { u: (p[0] + q[0]) / 2, v: (p[1] + q[1]) / 2, w: 2.05, d: 0.12, h: 1.5, y: 1.4 + 15.5 * i / 18, sobe: 0.86, giro: Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD, cor: AZUL2 }; }),
    ...BANCO(-32, 6), ...BANCO(-18, 11), ...BANCO(-5.6, 2.6), ...BANCO(8, 11), ...BANCO(26, 6), ...[[-31, 60.4], [28, 60.8]].map(([u, v]) => ({ u: S(u, v)[0], v: S(u, v)[1], w: 6, d: 2.6, h: 0.1, y: 0.1, cor: '#b99b76' })), ...[[-60, 53.6], [-55, 54], [-50, 54.4]].map(([u, v]) => ({ u: S(u, v)[0], v: S(u, v)[1], w: 2.2, d: 2.2, h: 0.5, redondo: true, cor: '#8fc0de' })),
    /* a cabine azul atrás do gol da curva, os gols de treino */
    { u: S(84.4, 7)[0], v: S(84.4, 7)[1], w: 2, d: 3, h: 2.4, cor: AZUL }, { u: S(84.4, 7)[0], v: S(84.4, 7)[1], w: 2.6, d: 3.6, h: 0.2, y: 2.4, cor: '#dfe5e6' },
    /* a ponta aberta: o prédio de muros azuis e telhado claro, o da entrada, a lojinha e o placar */
    ...[[-112, 8, 12, 42, 6], [-103, 10, 9, 44, 4.4]].flatMap(([u, v, w, d, h], i) => [{ u: S(u, v)[0], v: S(u, v)[1], w, d, h, giro: 4, cor: AZUL }, { u: S(u, v)[0], v: S(u, v)[1], w: w + 1, d: d + 1, h: 0.3, y: h, giro: 4, cor: i ? '#b9b4aa' : '#9c958b' }]), { u: S(-103, -49)[0], v: S(-103, -49)[1], w: 8, d: 32, h: 3.6, giro: 36, cor: AZUL2 }, { u: S(-103, -49)[0], v: S(-103, -49)[1], w: 9, d: 33, h: 0.3, y: 3.6, giro: 36, cor: '#877b70' }, { u: S(-94, 58)[0], v: S(-94, 58)[1], w: 9, d: 5, h: 3, giro: 56, cor: '#c98f6b' },
    { u: S(-98.6, -20)[0], v: S(-98.6, -20)[1], w: 1, d: 13, h: 5.4, y: 2.6, cor: '#1b1c20' }, ...[-25, -15].map(v => ({ u: S(-99, v)[0], v: S(-99, v)[1], w: 0.5, d: 0.5, h: 4, cor: '#5b5f63' })),
    ...T_(-37, 120), ...T_(32, 119), ...T_(-35, -117), ...T_(33, -116), ...[[0, 124], [0, -120]].map(([u, v]) => ({ u: S(u, v)[0], v: S(u, v)[1], w: 0.9, d: 0.9, h: 54, redondo: true, cor: '#b9bdbc' }))
  ],
  vista: [-4, 13, -86, -8, 8, 84, 66],
  entorno: [
    { tipo: 'ruas', cor: '#5f5753', lista: [[12, [[-152, -190], [-154, 0], [-160, 190]]], [16, [[60, -142], [104, -122], [142, -84], [166, -30], [176, 40], [180, 190]]], [9, [[-108, -36], [-136, -10], [-132, 40], [-160, 84]]]] },
    { tipo: 'piso', pts: [[-16, -124], [22, -124], [16, -190], [-30, -190]], padrao: 'liso', cor: '#7a6a5e' }, { tipo: 'piso', pts: [[-124, 40], [-84, 46], [-92, 62], [-110, 58]], padrao: 'liso', cor: '#6f6054' }, { tipo: 'piso', pts: [[-126, -26], [-96, -18], [-92, -34], [-112, -40]], padrao: 'liso', cor: '#7a6a5e' }, { tipo: 'piso', pts: [[118, 128], [160, 140], [176, 100], [158, 60], [140, 70]], padrao: 'liso', cor: '#b0694a' },
    { tipo: 'arvores', u: -86, v: -100, w: 70, d: 56, n: 44 }, { tipo: 'arvores', u: -84, v: 108, w: 44, d: 56, n: 28 }, { tipo: 'arvores', u: 50, v: -134, w: 60, d: 14, n: 12 }, { tipo: 'arvores', pts: [[-140, 100, 6], [-142, 60, 6], [-144, 20, 7], [-144, -20, 6], [-142, -60, 6], [-120, 26, 4], [-118, -14, 7], [-78, 56, 7], [152, 30, 5], [150, 0, 5], [146, -34, 5], [70, 134, 9], [128, 100, 5]] },
    { tipo: 'casas', u: -186, v: 0, nu: 2, nv: 18, passo: 14 }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, o pátio do leste, entre as torres; a casa 2, a rua do sul, na ponta
     aberta; a visitante, a ponta sudeste do corredor do alto. Pra sessão dos arredores */
  entradas: { rumo: 356.7, centro: [-23.282309, -51.164858], meioDoCampo: [-3.5, 4.9], pontos: [{ k: 'entrada', de: 'londrina', u: 4, v: -118 }, { k: 'entrada', de: 'londrina', u: -112, v: -28 }, { k: 'entrada', de: 'visitante', u: -52, v: -112 }] },
  jogo: { mandante1: [266, 292], mandante2: [-22, 14], mandante3: [78, 102], visitante: [SE + 1.5, DV_ - 1.5], tunelMandante: 279, tunelVisitante: (SE + DV_) / 2, folgaPM: 4,
          fracao: { mandante1: 0.3, mandante2: 0.3, mandante3: 0.2, visitante1: 0.3, visitante2: 0.3, visitante3: 0.3 },
          torcidas: { falange_azul: 'mandante1' } }
};
