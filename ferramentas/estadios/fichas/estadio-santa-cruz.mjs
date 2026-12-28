/* SANTA CRUZ (Botafogo-SP, Ribeirão Preto) — refeito em 26/12/2026 pelo satélite de perto (8 px/m) e pelas oito fotos da lista que o dono
   trouxe, todas de 2025. O campo é norte-sul: no quadro o OESTE (a coberta velha) fica em cima e o NORTE à direita. O alto aparece no satélite
   0,19 m pra baixo por metro de altura; está descontado.
   · A BACIA, medida ponto a ponto: 21 a 24 m de lance, 30 fileiras, com as escadas amarelas uma a uma. OS ESPELHOS DOS DEGRAUS são pintados em
     faixas (branca, preta, branca, vermelha desbotada, branca) e o piso está no cimento gasto: de frente ela é listrada, de cima é bege;
   · EM CIMA (oeste), a coberta VELHA: o telhado em SANFONA de treze dobras, a galeria aberta de vigas vermelhas atrás da faixa branca, os dois
     blocos de cadeira do meio e, dos dois lados, as SAÍDAS que cortam o lance por baixo da cabine;
   · EMBAIXO (leste), a NOVA: as cadeiras pretas, brancas e vermelhas misturadas, o terraço das mesas, o andar de cima e o telhado em leque sobre
     treliça vermelha;
   · em volta do campo, a grama, a pista de asfalto, o muro cor-de-rosa de topo branco, as casamatas de laje vermelha, o palco escuro e a
     plataforma de concreto do lado da nova;
   · no alto, na altura da rua, o corredor com os bares e os banheiros brancos de barra vermelha. Só do lado oeste o estádio tem fachada: no
     resto ele é enterrado.
   ESTIMADO: as alturas; o lugar das torres de luz; o que há atrás da nova. Não achei mapa de setores: a Fiel Força na curva sul e a visitante na
   curva norte seguem sendo escolha minha. */
import { MURO as MURAR } from '../fachada.mjs';
import { CURVA, PE, OFFSET, foraDe, TORRE } from '../medir.mjs';
const RAD = Math.PI / 180, AM = '#e2d272', AM2 = '#c4b254', ROSA = '#cb8175', VERM = '#a83f38', BR = '#d8d3c8', PT = '#2c2c30', CONC = '#b8ab96', NAVY = '#26304a';
const MURO = CURVA([[89.5, 0], [89, 6], [86, 20], [80, 33], [72, 43], [60, 53], [44, 60.5], [33, 63.5], [16, 66.2], [0, 67], [-16, 66], [-31, 62.8], [-42, 58.6], [-50, 55.4], [-60, 49.4], [-73, 40], [-82, 27.6], [-88, 12], [-90, 0], [-88, -10], [-85, -19], [-76, -35], [-66, -43.6], [-54, -50.4], [-36, -57.4], [-18, -61], [0, -62], [18, -61], [35, -57.6], [52, -50.6], [66, -42], [74, -34], [82.6, -21], [87.4, -10]], 90, 67);
const PE0 = CURVA([[94, 2.5], [92.4, 17], [88.4, 29.6], [82, 40.6], [74, 49.6], [62, 57.4], [49.5, 63.4], [32.5, 68.8], [16.5, 70.8], [0.5, 71.4], [-16, 70.6], [-31, 67.8], [-47, 62.4], [-61, 55.4], [-77, 43.6], [-88, 26], [-93, 12], [-94.6, 2.5], [-93.6, -11], [-90, -24], [-80, -38], [-68, -48.4], [-57, -54.4], [-38, -61.4], [-16, -66], [0, -67], [16, -66], [36, -61.8], [54, -55], [66, -48.4], [75, -41], [88, -22], [92.6, -9]], 94, 71);
const FIM = CURVA([[120, 2.6], [118, 21], [112, 39.6], [103, 55], [92, 66.6], [76, 78.6], [58, 86.4], [38, 91], [18, 93], [0, 93.4], [-18, 92.6], [-36, 89.6], [-53, 84.4], [-70, 75.6], [-88, 60.6], [-107, 35.6], [-113, 20], [-115, 2.6], [-113.4, -14], [-107, -33.4], [-93, -53.4], [-79, -65.4], [-62, -74.6], [-40, -82.6], [-18, -87], [0, -88], [20, -87], [42, -83.4], [65, -75.6], [82, -67], [95, -57.4], [112, -31.4], [118, -14]], 120, 93);
const FORA = OFFSET(FIM, 9, 129, 102), af = (u, v) => PE(PE0, [u, v]), ax = (u, v) => PE(FIM, [u, v]), volta = a => a > 199.5 ? a - 360 : a, HT = 13.5;
const mistura = (a, b, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - f) + parseInt(b.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('');
/* a faixa pintada numa altura do lance, de 0 (frente) a 1 (fundo) */
const FAIXA = f => f < 0.22 ? BR : f < 0.5 ? PT : f < 0.58 ? BR : f < 0.83 ? ROSA : BR;
const BASE = { normal: true, dentro: PE0, fora: FIM, h: [1.4, HT], corredor: 0, escadaNaBorda: true, vomitorios: false, corredorFrente: 0.6, muretaAlt: 0.5, corMureta: '#a3978a', corLado: '#c9c2b4', corEscada: AM, corEspelhoEscada: AM2, larguraEscada: 1.7 };
const CIM = c => ({ ...BASE, cor: c, cor2: c, semCadeiras: true, pintaEm: (u, v, f) => mistura(c, FAIXA(f), 0.3), corEspelho: FAIXA });
const SUL = CIM('#a99a80'), NORTE = CIM('#8c8377'), VELHA = CIM('#96897a');
/* o lance em cima das saídas: começa na sexta fileira */
const SAIDA = OFFSET(PE0, 8.4, 102, 79), ALTO = { ...VELHA, dentro: SAIDA, h: [1.4 + 12.1 * 8.4 / 22, HT], corEspelho: f => FAIXA(0.38 + 0.62 * f), pintaEm: (u, v, f) => mistura('#96897a', FAIXA(0.38 + 0.62 * f), 0.3), corMureta: BR, muretaAlt: 1.1 };
const MEIO = { ...BASE, cor: PT, cor2: PT, pinta: (x, y) => y < 0.36 ? PT : y < 0.68 ? '#d9d5cc' : '#b03a38', celula: 0.6 };
const NOVA = { ...BASE, cor: '#c8463f', cor2: '#e8e2d2', celula: 0.6, corDegrau: '#8b6a58', pinta: (x, y, r) => { const s = r(); return y < 0.36 ? (s < 0.42 ? PT : s < 0.74 ? '#e8e2d2' : '#c8463f') : y < 0.66 ? (s < 0.72 ? '#e8e2d2' : s < 0.9 ? '#c8463f' : PT) : (s < 0.74 ? '#c8463f' : '#e8e2d2'); } };
/* as divisas dos setores, na ordem da volta: [ponto no primeiro degrau, o que começa ali, largura da escada (0: sem escada)] */
const DIVISAS = [[[-86.6, -29.6], NOVA, 0], [[-80, -38], NOVA], [[-57, -54.4], NOVA], [[-16, -66], NOVA], [[16, -66], NOVA], [[54, -55], NOVA], [[75, -41], NOVA], [[84.4, -29.4], NORTE, 0], [[88, -22], NORTE], [[94, 2.5], NORTE], [[88.4, 29.6], NORTE], [[74, 49.6], NORTE], [[49.5, 63.4], NORTE], [[47.4, 64.2], ALTO, 0.6, 's'], [[35, 68.2], VELHA], [[16.5, 70.8], MEIO], [[0.5, 71.4], MEIO], [[-16, 70.6], VELHA], [[-31, 67.8], VELHA], [[-34.4, 66.8], ALTO, 0.6, 's'], [[-47, 62.4], SUL, 0.6], [[-61, 55.4], SUL], [[-77, 43.6], SUL, 0], [[-88, 26], SUL], [[-94.6, 2.5], SUL], [[-90, -24], SUL]]
  .map(([p, t, w, s]) => ({ a: volta(af(...p)), t, w: w == null ? 1.7 : w, s })).sort((a, b) => a.a - b.a);
const cada = f => DIVISAS.map((d, i) => f(d, i + 1 < DIVISAS.length ? DIVISAS[i + 1].a : DIVISAS[0].a + 360));
const LANCE = cada((d, ate) => ({ ...d.t, de: d.a, ate, ...(d.w ? { larguraEscada: d.w } : { escadaNaBorda: false, larguraEscada: 0 }) }));
const PASSEIO = cada((d, ate) => ({ de: d.a, ate, tipo: 'passagem', cor: d.s ? '#a3937d' : '#8a7564', normal: true, fora: d.s ? SAIDA : PE0, semParede: true }));

/* pedaços em volta de um contorno: `arco(c, a0, a1, passo, d, f)` chama `f` com o lugar, o rumo e o comprimento de cada um */
const arco = (c, a0, a1, passo, d, f) => { const n = Math.max(1, Math.round((a1 - a0) / passo)); return Array.from({ length: n }, (_, i) => { const p = foraDe(c, a0 + (a1 - a0) * i / n, d), q = foraDe(c, a0 + (a1 - a0) * (i + 1) / n, d); return f({ u: (p[0] + q[0]) / 2, v: (p[1] + q[1]) / 2, w: Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.12, giro: Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD }, i, a0 + (a1 - a0) * (i + 0.5) / n); }).flat(); };
/* OS DOIS LEQUES: o telhado velho abre de (3; -113) e o novo de (4,3; 80,5) */
const VL = (g, r, h) => [3 + Math.sin(g * RAD) * r, -113 + Math.cos(g * RAD) * r, h], NV = (g, r, h) => [4.3 + Math.sin(g * RAD) * r, 80.5 - Math.cos(g * RAD) * r, h];
const V0 = -15, V1 = 17.3, DOB = 26, NG0 = -19.4, NG1 = 19.6;
const linha = (g0, g1, n, f) => Array.from({ length: n + 1 }, (_, i) => f(g0 + (g1 - g0) * i / n, i));
const SANFONA = [[0.25, '#8a4b3f'], [-0.1, '#6d6a66']].map(([dy, cor]) => ({ cobertura: true, cor: dy > 0 ? (i, j) => i % 2 ? '#7f4439' : '#93513f' : cor, malha: linha(V0, V1, DOB, (g, i) => [193, 205, 216].map((r, j) => VL(g, r, 20.6 + (i % 2 ? 1.5 : 0) - j * 0.5 + dy))) }))
  .concat([193, 216].map((r, k) => ({ cobertura: true, cor: '#b7b4ab', malha: linha(V0, V1, DOB, (g, i) => [-0.9, 0.35].map(d => VL(g, r, 20.6 + (i % 2 ? 1.5 : 0) - k + d))) })));
const altN = r => 25.6 - 0.0055 * (r - 168) ** 2 - (r > 184 ? (r - 184) * 0.35 : 0);
const LEQUE = [[0.3, null], [-0.1, '#7c4238']].map(([dy, cor]) => ({ cobertura: true, cor: cor || ((i, j) => j >= 4 ? (i % 2 ? '#d8cfbf' : '#cfc5b4') : (i % 5 ? '#bdb2a2' : '#b5aa9a')), malha: linha(NG0, NG1, 40, g => [160, 165, 172, 178, 184, 189, 194].map(r => NV(g, r, altN(r) + dy))) }))
  .concat([{ cobertura: true, cor: '#e9e6df', malha: linha(NG0, NG1, 40, g => [-0.9, 0.5].map(d => NV(g, 160, altN(160) + d))) }], [NG0, NG1].map(g => ({ cobertura: true, cor: '#e4e0d8', malha: [160, 172, 184, 194].map(r => [NV(g, r, altN(r) - 0.7), NV(g, r, altN(r) + 0.5)]) })));
/* as treliças vermelhas debaixo do telhado novo */
const TRELICA = linha(NG0 + 1, NG1 - 1, 12, g => { const a = NV(g, 161, 0), b = NV(g, 162, 0), n = 10, L = 24, x = t => 161 + L * t, cima = t => altN(x(t)) - 0.5, baixo = t => cima(t) - 1.2 - 1.2 * t, seg = (t0, h0, t1, h1, e) => ({ de: a.slice(0, 2), ate: b.slice(0, 2), esp: e, cor: '#8b4a40', cobertura: true, perfil: [[L * t0, h0 - e / 2], [L * t1 + 0.01, h1 - e / 2], [L * t1 + 0.01, h1 + e / 2], [L * t0, h0 + e / 2]] });
  return Array.from({ length: n }, (_, k) => [seg(k / n, baixo(k / n), (k + 1) / n, baixo((k + 1) / n), 0.24), k % 2 ? seg(k / n, baixo(k / n), (k + 1) / n, cima((k + 1) / n), 0.14) : seg(k / n, cima(k / n), (k + 1) / n, baixo((k + 1) / n), 0.14)]).flat(); }).flat();
/* o corredor do alto: os bares e banheiros brancos de barra vermelha, os portões e o barranco de fora */
const CV0 = ax(60, 86), CV1 = ax(-56, 83), CN0 = ax(-62, -74.6), CN1 = ax(68, -74.4);
const BAR = (p, q) => arco(FIM, ax(...p), (a => a < ax(...p) - 180 ? a + 360 : a)(ax(...q)), 3, 6.6, (g, i) => [{ ...g, d: 4, h: 2.8, y: HT, cor: '#dcd7cb' }, { ...g, d: 4.1, h: 0.9, y: HT, cor: ROSA }, { ...g, d: 5, h: 0.3, y: HT + 2.8, cor: '#e2dac8' }, ...(i % 2 ? [{ ...g, w: g.w * 0.4, d: 4.2, h: 1, y: HT + 1.3, cor: '#4b4038' }] : [])]);
const BAR_ = [BAR([112, -31], [103, -46]), BAR([94, -58], [74, -71]), BAR([120, 4], [112.6, 38]), BAR([111, 41], [93, 65]), BAR([-114.6, 6], [-109, 31]), BAR([-111, -24], [-66, -73])].flat();
const nm = (a, d, h) => [...foraDe(FIM, a, d), h], BARRANCO = [[CV1, CN0], [CN1 - 360, CV0]].map(([a0, a1]) => ({ cor: (i, j) => j === 0 ? '#9a7a62' : (i * 5 + j * 3) % 7 < 2 ? '#66803f' : '#5d763b', malha: linha(a0, a1, Math.round((a1 - a0) / 3), a => [nm(a, 9.3, HT), nm(a, 14, HT - 0.6), nm(a, 20, 8), nm(a, 27, 0)]) }));
const CASAMATA = (p, q) => { const a = PE(MURO, p), b0 = PE(MURO, q), b = b0 < a - 180 ? b0 + 360 : b0; return arco(MURO, a, b, 4, -1.9, g => [{ ...g, d: 3.8, h: 0.3, y: 1.9, cor: '#dc8073' }, { ...g, d: 3.4, h: 1.9, cor: '#c26a5f' }, { ...g, w: g.w * 0.8, d: 3.5, h: 0.5, y: 0.9, cor: '#3b2a28' }]); };
const PLACA = (p, q, cor) => arco(FIM, ax(...p), ax(...q), 3, 3.4, g => [{ ...g, d: 0.3, h: 3.6, y: HT + 0.6, cor }]);

export default {
  id: 'estadio-santa-cruz', nome: 'Santa Cruz', clubes: ['botafogo-sp'], norte: 356.8, vazado: 0.4, folga: 22,
  corEscada: AM, chao: { cor: '#77746c' },
  campo: { corMargem: '#558c4c', pista: { dentro: { a: 74, b: 37, r: 37 }, fora: { a: 82, b: 45, r: 45 }, cor: '#4b4a4e', raias: 0 } },
  corMureta: ROSA, alambrado: false, muro: { cor: ROSA },
  aneis: [
    /* da pista ao muro: a grama; do lado da nova, a plataforma de concreto */
    { dentro: { a: 82, b: 45, r: 45 }, fora: MURO, h: [0.15, 0.15], trechos: [{ de: -142, ate: -38, tipo: 'passagem', cor: '#bdae97', semParede: true }, { de: -38, ate: 218, tipo: 'passagem', cor: '#5d8c4d', semParede: true }] },
    /* do muro ao primeiro degrau, o passeio; nas saídas da coberta velha ele entra por baixo do lance */
    { dentro: MURO, fora: PE0, trechos: PASSEIO },
    { dentro: PE0, fora: FIM, h: [1.4, HT], fileiras: 30, trechos: LANCE },
    /* no alto: o corredor da rua, a galeria da coberta velha e, na nova, o terraço das mesas */
    { dentro: FIM, fora: FORA, h: [HT, HT], trechos: [{ de: CN1 - 360, ate: CV0, tipo: 'passagem', alt: HT, cor: '#8d7a68' }, { de: CV0, ate: CV1, tipo: 'passagem', alt: HT, cor: '#7b6f64', corFachada: '#bdb5a6' }, { de: CV1, ate: CN0, tipo: 'passagem', alt: HT, cor: '#8d7a68' }, { de: CN0, ate: CN1, tipo: 'passagem', alt: HT, cor: '#7a5c4c', fora: OFFSET(FIM, 4.2, 124, 97), corFachada: '#dcdcd6' }] },
    /* O ANDAR DE CIMA da nova */
    { dentro: OFFSET(FIM, 4.2, 124, 97), fora: OFFSET(FIM, 14, 134, 107), h: [15.6, 20], trechos: [{ de: CN0, ate: CN1, normal: true, cor: '#b93a36', cor2: '#a93431', padrao: 'mosaico', mistura: 0.3, corredor: 12, corEscada: AM, vomitorios: false, paredeAtras: true, corFachada: '#e2e0da', corMureta: '#2d2b2b' }, { de: CN1, ate: CN0 + 360, tipo: 'vazio' }] }
  ],
  fachada: { cor: '#bdb5a6' },
  lonas: [...SANFONA, ...LEQUE, ...BARRANCO],
  laminas: TRELICA,
  blocos: [
    /* A RUA (fotos da rua, 2015 e 2025): o muro branco em volta do morro, com o portal vermelho da visitante no lado da ciclovia */
    ...MURAR([[120, -90], [134.4, -50], [137.6, 0], [131.4, 50], [114, 88]], 3.2, [[0.4, '#b5322e'], [3.2, '#eceae3']], { pilar: [8, '#d9d6cc'], portoes: [[137, 6, 7, '#c23a34', 3.2], [135.6, 20, 6, '#c23a34', 3]] }), { u: 139.4, v: 6, w: 5, d: 14, h: 0.4, y: 4.2, cor: '#a8322e', casco: false, arredores: false }, ...[-0.6, 12.6].flatMap(v => [137.4, 141.6].map(u => ({ u, v, w: 0.35, d: 0.35, h: 4.2, cor: '#a8322e', casco: false, arredores: false }))),
    /* o muro cor-de-rosa de topo branco; do lado da nova, o degrau escuro da plataforma */
    ...arco(MURO, -38, 218, 3, 0, g => [{ ...g, d: 0.4, h: 1.2, cor: ROSA }, { ...g, d: 0.6, h: 0.12, y: 1.2, cor: '#e6e1d8' }]), ...arco(MURO, -122, -58, 3, 0, g => [{ ...g, d: 0.5, h: 1, cor: '#3a3431' }]), ...arco(MURO, -122, -60, 4, -4, g => [{ ...g, d: 0.3, h: 0.5, cor: '#4a4039' }]),
    ...CASAMATA([-90, 0], [-88, -10]), ...CASAMATA([-85.4, -18], [-73, -38]), ...CASAMATA([-66, -43.6], [-54, -50.4]), ...CASAMATA([52, -50.6], [61, -45.6]), ...CASAMATA([67, -41], [82.6, -21]), ...CASAMATA([87, -14], [89.5, 0]),
    /* o palco escuro, os bancos de reserva e o escudo */
    { u: -0.5, v: -43.4, w: 22.6, d: 10.6, h: 1.7, cor: '#3b3b41' }, { u: 0.5, v: 42, w: 13.4, d: 8.6, h: 0.12, y: 0.1, cor: '#d8cfbf' }, { u: 0.5, v: 42, w: 4, d: 4.6, h: 0.05, y: 0.22, cor: '#8b2f2c' }, ...[[-13.4, 13], [13.6, 13.4]].map(([u, w]) => ({ u, v: 41.8, w, d: 8.6, h: 0.12, y: 0.1, cor: '#4b9c78' })), ...[[-28, 16], [24.4, 7.4]].map(([u, w]) => ({ u, v: 41.8, w, d: 8.6, h: 0.1, y: 0.1, cor: '#cfc3ae' })),
    ...[[-12, 11], [-1.6, 4], [4.6, 4], [12, 11]].flatMap(([u, w]) => [{ u, v: 48.6, w, d: 0.15, h: 2, cor: '#7d8a8c' }, { u, v: 47.4, w, d: 2.4, h: 0.15, y: 2, cor: '#8a9698' }, { u, v: 48, w: w - 1, d: 0.6, h: 0.9, cor: '#c2493f' }]),
    /* AS DUAS SAÍDAS da coberta velha: a boca escura, a verga branca com a placa e a cabine em cima */
    ...[[41, -1], [-40.8, 1]].flatMap(([u, s]) => { const a = af(u, 66), at = (d, h, w, dd, y, cor, mais) => { const p = foraDe(PE0, a, d), q = foraDe(PE0, a, d + 1); return { u: p[0], v: p[1], w, d: dd, h, y, giro: Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD - 90, cor, ...mais }; }, pl = at(5.5, 0.9, 0.1, 4, 4.9, '#1f6b45'); return [at(8.2, 4.2, 12, 0.3, 0.2, '#1d1a19'), at(5.8, 1.3, 13, 0.4, 4.5, '#e3dfd6'), at(7.2, 0.25, 13, 3, 5.7, '#d4cfc4'), at(7.4, 2.6, 6, 2.6, 5.9, '#8f8a84'), at(7.2, 0.25, 7, 3.4, 8.5, '#5b666c'), { ...pl, giro: pl.giro - 90, texto: 'SAÍDA', textoFace: true, corTexto: '#f1f2ee', textoAltura: 0.7, textoLargura: 0.8 }]; }),
    /* a galeria da velha: a faixa branca com o nome, a viga vermelha, os pilares e o fundo envidraçado */
    ...arco(FIM, CV0, CV1, 3, 0.3, g => [{ ...g, d: 0.4, h: 1.7, y: HT, cor: '#d5d0c5', cobertura: true }, { ...g, d: 0.5, h: 0.5, y: HT - 0.5, cor: ROSA }, { ...g, d: 0.4, h: 0.5, y: 17.4, cor: '#7b4038', cobertura: true }]), ...arco(FIM, CV0, CV1, 5, 1, g => [{ ...g, w: 0.5, d: 0.5, h: 7, y: HT, cor: '#7b4038', cobertura: true }]), ...arco(FIM, CV0 + 8, CV1 - 8, 4, 6.5, (g, i) => [{ ...g, d: 0.2, h: 5.6, y: HT, cor: i % 3 ? '#4c4a4b' : '#a8a196', cobertura: true }]),
    { u: 3, v: 93.2, w: 0.3, d: 20, h: 1.2, y: HT + 0.3, giro: -90, cor: '#d5d0c5', texto: 'SANTA CRUZ', textoFace: true, corTexto: '#8b2f2c', textoAltura: 0.8, textoLargura: 0.8, cobertura: true },
    /* a fachada do oeste: os pilares altos e as cintas */
    ...arco(FORA, CV0, CV1, 4, 0.2, (g, i) => [{ ...g, w: 0.8, d: 1.2, h: 19, y: 0, cor: '#a9a08f' }, { ...g, d: 0.5, h: 0.9, y: 6.4, cor: '#cfc8ba' }, { ...g, d: 0.5, h: 0.9, y: HT - 0.4, cor: '#cfc8ba' }, { ...g, d: 0.3, h: 2.2, y: 9, cor: i % 2 ? '#3b3a3c' : '#8f877a' }]),
    /* a cabine de teto cinza do canto noroeste */
    { u: 77, v: 74, w: 19, d: 9, h: 3.4, y: HT - 1.6, giro: -36, cor: '#3d3f43' }, { u: 77, v: 74, w: 19.4, d: 9.4, h: 1.6, y: HT - 2.4, giro: -36, cor: ROSA }, { u: 83, v: 76, w: 20, d: 16, h: 0.4, y: 19, giro: -36, cor: '#8f979c', cobertura: true }, ...[[-9, -7], [9, -7], [9, 7], [-9, 7]].map(([x, y]) => ({ u: 83 + x * 0.81 + y * 0.59, v: 76 - x * 0.59 + y * 0.81, w: 0.4, d: 0.4, h: 6, y: HT, cor: '#5b5450', cobertura: true })),
    ...BAR_, ...PLACA([-66, 78], [-84, 64], NAVY), ...PLACA([-93, 55], [-105, 39], NAVY), ...PLACA([100, 58.6], [95, 63.6], '#e6e8ea'),
    /* o muro da rua no corredor, com os portões vermelhos */
    ...[[CV1, CN0], [CN1 - 360, CV0]].flatMap(([a0, a1]) => arco(FIM, a0, a1, 3, 9.1, (g, i) => [{ ...g, d: 0.3, h: 2.4, y: HT, cor: i % 9 === 4 ? VERM : '#dcd7cb' }, ...(i % 9 === 4 ? [] : [{ ...g, d: 0.34, h: 0.4, y: HT + 1.1, cor: VERM }])])),
    /* a frente da nova: o vidro escuro entre as cintas brancas, os pilares e as tendas brancas */
    ...linha(NG0 + 0.8, NG1 - 0.8, 24, (g, i) => { const [u, v] = NV(g, 188.6, 0); return [{ u, v, w: 5.6, d: 0.4, h: 17.6, y: 0, giro: g, cor: '#dedbd3' }, { u, v: v - 0.2, w: 5.7, d: 0.4, h: 2.6, y: 9, giro: g, cor: '#39414a' }, { u, v: v - 0.2, w: 5.7, d: 0.4, h: 2.6, y: 13.6, giro: g, cor: '#39414a' }, { u, v: v - 0.2, w: 5.7, d: 0.4, h: 3.4, y: 0.4, giro: g, cor: i % 4 === 1 ? VERM : '#c9c2b6' }, ...(i % 2 ? [{ u, v: v - 0.5, w: 0.6, d: 0.6, h: 18, y: 0, giro: g, cor: '#8b4a40' }] : [])]; }).flat(),
    ...[-22, -10, 2, 14, 23].flatMap(u => [{ u: u + 1.6, v: -124, w: 11, d: 9, h: 0.3, y: 3.2, cor: '#f0efea' }, { u: u + 1.6, v: -124, w: 7, d: 5.4, h: 0.9, y: 3.4, cor: '#e8e7e2' }, { u: u - 3.6, v: -128, w: 0.2, d: 0.2, h: 3.2, cor: '#8d8d8a' }]),
    ...TORRE(-98, 66, { h: 45, base: 3.4, topo: 2.4, painel: [7, 6], cores: ['#c9cdcf', '#d5d8d9'] }), ...TORRE(108, 66, { h: 45, base: 3.4, topo: 2.4, painel: [7, 6], cores: ['#c9cdcf', '#d5d8d9'] }), ...TORRE(-90, -77, { h: 45, base: 3.4, topo: 2.4, painel: [7, 6], cores: ['#c9cdcf', '#d5d8d9'] }), ...TORRE(101, -72, { h: 45, base: 3.4, topo: 2.4, painel: [7, 6], cores: ['#c9cdcf', '#d5d8d9'] })
  ],
  vista: [-10, 16, -80, 4, 6, 60, 70],
  entorno: [
    { tipo: 'piso', pts: [[-66, 104], [66, 104], [76, 130], [-60, 132]], padrao: 'liso', cor: '#57555a' }, { tipo: 'piso', pts: [[-90, -100], [-60, -118], [70, -118], [100, -104], [96, -136], [-80, -138]], padrao: 'liso', cor: '#9a7560' },
    { tipo: 'ruas', cor: '#5c5a60', lista: [[12, [[-176, -20], [-168, 40], [-150, 90], [-118, 130], [-90, 160]]], [12, [[-176, -20], [-160, -70], [-128, -110], [-96, -150]]], [11, [[176, 30], [160, 74], [128, 112], [104, 160]]], [16, [[170, 24], [168, -20], [152, -76], [120, -124]]]] },
    { tipo: 'estacionamento', u: 14, v: 114, w: 90, d: 14, cheio: 0.35, cor: '#57555a' },
    { tipo: 'arvores', u: -112, v: 92, w: 60, d: 40, n: 30 }, { tipo: 'arvores', u: -152, v: 24, w: 16, d: 80, n: 16 }, { tipo: 'arvores', u: 116, v: 92, w: 40, d: 40, n: 18 }, { tipo: 'arvores', u: 30, v: 142, w: 60, d: 20, n: 12 }, { tipo: 'arvores', pts: [[152, 22, 8], [126, -96, 11], [132, -84, 9], [142, -92, 9], [112, -108, 9], [-150, -40, 6], [-60, -150, 8]] },
    { tipo: 'casas', u: -150, v: -140, nu: 3, nv: 2, passo: 18 }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, o portão da nova, na praça de tijolo; a casa 2, o pátio do oeste; a
     visitante, o portão da curva norte, na avenida. Pra sessão dos arredores */
  entradas: { rumo: 356.8, centro: [-21.202362, -47.790137], pontos: [{ k: 'entrada', de: 'botafogo-sp', u: 60, v: -112 }, { k: 'entrada', de: 'botafogo-sp', u: -20, v: 108 }, { k: 'entrada', de: 'visitante', u: 140, v: 6 }] },
  jogo: { mandante1: [162, 190], mandante2: [258, 282], mandante3: [78, 102], visitante: [3, 26], tunelMandante: 178, tunelVisitante: 14, folgaPM: 5,
          fracao: { mandante1: 0.55, mandante2: 0.5, mandante3: 0.6, visitante1: 0.55, visitante2: 0.6, visitante3: 0.5 },
          torcidas: { fiel_forca_tricolor: 'mandante1' } }
};
