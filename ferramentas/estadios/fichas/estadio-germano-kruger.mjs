/* GERMANO KRÜGER (Operário Ferroviário, Ponta Grossa) — refeito em 26/12/2026 pelo satélite de perto (8 px/m) e pelas oito fotos da lista que o
   dono trouxe (2021). O rumo, 348,8, saiu dos dois gols: a ficha tinha 0, o estádio ficava 11 graus torto. No quadro o NORTE fica à DIREITA e o
   OESTE em cima. O alto aparece no satélite 0,3 m pra baixo por metro de altura; está descontado.
   · EM CIMA (oeste), o lance baixo de cadeira preta com letras brancas e escadas amarelas, de ponta a ponta. Atrás dele, na metade direita, a
     ARQUIBANCADA DO OFEC, alta, de quatro blocos com uma letra em cada, sobre pórticos de concreto, com as cabines no alto e o telhado que sobe
     pro campo; na metade esquerda, os camarotes e o ginásio;
   · À ESQUERDA (sul), a curva de degrau cinza de quina branca, a mais funda (12 m);
   · EMBAIXO (leste), o degrau escuro de quina branca, que afina pra direita; no norte, só quatro degraus;
   · atrás do leste e do norte, a fila de painéis altos de costas pretas (aqui lisos, sem propaganda);
   · na rua, o muro preto de pilaretes brancos e, na esquina, a PORTARIA branca de arcos com as bandeiras.
   ESTIMADO: as alturas. Não achei mapa de setores: a Trem Fantasma no leste e a visitante na curva sul são escolha minha. */
import { CURVA, PE, OFFSET, foraDe, TORRE } from '../medir.mjs';
const RAD = Math.PI / 180, PT = '#1e1e21', PT2 = '#2a2a2e', AM = '#e3c22e', AM2 = '#c0a324', BR = '#f0f0ec', CIN = '#7d7a7b', ESC = '#4a4a4e', NEG = '#2b2e33';
const PE0 = CURVA([[74.5, -2], [74.2, 8], [72, 20], [68, 30], [63, 37], [57.6, 42], [51, 44.8], [44, 45.7], [20, 45.9], [0, 45.9], [-22, 45.8], [-45, 45.4], [-54, 44.2], [-60, 40.6], [-66, 33], [-69.6, 22], [-71, 10], [-71, 0], [-69.6, -14], [-66, -26], [-60, -34.4], [-52, -39.4], [-44, -41.4], [-20, -41.8], [0, -41.9], [20, -41.9], [40, -41.9], [48, -41.6], [56, -39.8], [64, -34.6], [70, -26.8], [73, -17]], 74.5, 46);
const FIM = CURVA([[78.8, -2], [78.4, 9], [76, 21.4], [72, 32], [67, 39.4], [61, 44.4], [54, 49.4], [44, 50.7], [20, 50.9], [0, 50.9], [-22, 50.8], [-45, 50.8], [-57, 51.4], [-66, 48.4], [-74, 39.4], [-79.6, 25.6], [-82.2, 12], [-82.7, 0], [-81.4, -15.4], [-78.4, -25.6], [-73, -35], [-65, -43.6], [-55, -50.4], [-44, -53.4], [-20, -54.4], [0, -54.4], [14, -54.4], [27, -54], [38, -52.8], [48, -49.8], [59, -46], [67, -40.6], [71.6, -33.6], [74.6, -26], [77.4, -15]], 79, 51);
const af = (u, v) => PE(PE0, [u, v]), volta = a => a > 224 ? a - 360 : a;
const BASE = { normal: true, dentro: PE0, fora: FIM, corredor: 0, escadaNaBorda: true, vomitorios: false, corredorFrente: 0.5, muretaAlt: 0.5, corMureta: BR, corEscada: AM, corEspelhoEscada: AM2, larguraEscada: 1.5, corLado: '#8f8f90' };
/* o degrau de quina branca: uma fileira pintada a cada três, a listra que aparece no satélite e nas fotos */
const LISTRA = f => Math.floor(f * 12) % 3 === 1;
const DEG = (cor, cor2, h) => ({ ...BASE, h, cor, cor2, padrao: 'mosaico', mistura: 0.3, semCadeiras: true, fileiras: 12, corEspelho: f => LISTRA(f) ? '#dcdcda' : cor2, pintaEm: (u, v, f) => LISTRA(f) ? '#a9a8a8' : null });
const SUL = DEG(CIN, '#747173', [1.2, 6]), LESTE = DEG(ESC, '#434347', [1.2, 5.6]), NORTE = { ...DEG(ESC, '#434347', [1.2, 3]), fileiras: 4 };
const OESTE = l => ({ ...BASE, h: [1.2, 3.8], fileiras: 6, cor: PT, cor2: PT2, padrao: 'mosaico', mistura: 0.25, celula: 0.5, ...(l ? { texto: l, corTexto: BR, textoLargura: 0.42, textoAltura: 0.86 } : {}) });
const DIV = [[[-36, -41.6], LESTE, 0], [[-25, -41.8], LESTE], [[-4, -41.9], LESTE], [[13.8, -41.9], LESTE], [[31, -41.9], LESTE], [[52, -40.8], LESTE], [[70, -26.8], NORTE, 0], [[74, -9], NORTE], [[71, 23], NORTE], [[60, 40.2], OESTE(), 0], [[51, 44.8], OESTE()], [[42.4, 45.7], OESTE('C')], [[23.4, 45.9], OESTE('E')], [[3.6, 45.9], OESTE('F')], [[-13, 45.8], OESTE('O')], [[-29, 45.7], OESTE()], [[-43, 45.5], OESTE('1')], [[-54.4, 44.1], OESTE(), 0], [[-56.4, 43.2], SUL, 0], [[-61.6, 39], SUL], [[-70, 19.6], SUL], [[-71, -2.6], SUL], [[-66.6, -25], SUL], [[-46.4, -41], LESTE]]
  .map(([p, t, w]) => ({ a: volta(af(...p)), t, w: w == null ? 1.5 : w })).sort((a, b) => a.a - b.a);
const LANCE = DIV.map((d, i) => ({ ...d.t, de: d.a, ate: i + 1 < DIV.length ? DIV[i + 1].a : DIV[0].a + 360, ...(d.w ? { larguraEscada: d.w } : { escadaNaBorda: false, larguraEscada: 0 }) }));
/* A ARQUIBANCADA DO OFEC: de u = 8 a 46,5; a frente em v = 53,4 e o fundo em 71,4 */
const A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360, RETA = b => ({ a: 120, b, r: 0.5 }), OV = 53.4, OF = 71.4;
const LETRA = (u0, u1, l) => ({ de: A(u0, OV), ate: A(u1, OV), dentro: RETA(OV), fora: RETA(OF), h: [6.4, 17.6], fileiras: 22, cor: PT, cor2: PT2, padrao: 'mosaico', mistura: 0.25, corredor: 0, escadaNaBorda: true, larguraEscada: 1.2, corEscada: AM, corEspelhoEscada: AM2, vomitorios: false, passoFileira: 0.45, celula: 0.4, texto: l, corTexto: BR, textoLargura: 0.62, textoAltura: 0.5, corredorFrente: 0.8, muretaAlt: 0.6, corMureta: '#33363b' });
/* em volta de um contorno e em fila reta: `f` recebe o lugar, o rumo e o comprimento de cada pedaço */
const entreP = (p, q, f, i) => f({ u: (p[0] + q[0]) / 2, v: (p[1] + q[1]) / 2, w: Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.08, giro: Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD }, i);
const arco = (c, a0, a1, passo, d, f) => { const n = Math.max(1, Math.round((a1 - a0) / passo)); return Array.from({ length: n }, (_, i) => entreP(foraDe(c, a0 + (a1 - a0) * i / n, d), foraDe(c, a0 + (a1 - a0) * (i + 1) / n, d), f, i)).flat(); };
const fila = (pts, passo, f) => pts.slice(0, -1).flatMap((p, k) => { const q = pts[k + 1], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / passo)), at = i => [p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n]; return Array.from({ length: n }, (_, i) => entreP(at(i), at(i + 1), f, i)).flat(); });
/* os painéis altos: pretos de costas, com a face do campo lisa em tons apagados (a propaganda não entra) */
const TONS = ['#3d4a63', '#8e8f90', '#5b2f34', '#d5d4cf', '#39423d', '#6f6a58', '#c9c7c2', '#2f3a4d', '#8a4c46'];
const PAINEL = (a0, a1, d) => arco(FIM, a0, a1, 3.4, d, (g, i) => { const r = g.giro * RAD, k = TONS[(i * 5 + 2) % TONS.length], [x, y] = [Math.sin(r) * 0.12, -Math.cos(r) * 0.12], s = (g.u * x + g.v * y) > 0 ? -1 : 1; return [{ ...g, w: g.w - 0.3, d: 0.15, h: 3, y: 6.6, cor: '#17181b' }, { ...g, u: g.u + x * s, v: g.v + y * s, w: g.w - 0.5, d: 0.08, h: 2.6, y: 6.8, cor: k }, { ...g, w: 0.15, d: 0.15, h: 6.8, cor: '#17181b' }]; });
/* o muro da rua: preto, com o pilarete branco a cada 2,6 m */
const MURO = pts => fila(pts, 2.6, g => [{ ...g, d: 0.25, h: 2.6, cor: NEG }, { ...g, w: 0.5, d: 0.4, h: 2.7, cor: BR }]);
/* A PORTARIA DA ESQUINA, virada pro cruzamento: as paredes brancas entre pilares pretos e os arcos em cima */
const [PU, PV, PG] = [78.4, -38.4, 42], px = (x, y, w, d, h, y0, cor, mais) => ({ u: PU + Math.cos(PG * RAD) * x + Math.sin(PG * RAD) * y, v: PV + Math.sin(PG * RAD) * x - Math.cos(PG * RAD) * y, w, d, h, y: y0, giro: PG, cor, ...mais });
const ARCO = (x, w, y0, h) => [px(x, 0, w, 0.7, h, y0, '#26282c'), ...[0, 1, 2, 3].map(k => px(x, 0, w * Math.sqrt(1 - ((k + 0.5) / 4) ** 2), 0.7, w * 0.05, y0 + h + k * w * 0.05, '#26282c')), px(x, 0.1, w - 0.5, 0.7, h - 0.2, y0 + 0.1, BR), ...[0, 1, 2].map(k => px(x, 0.1, (w - 0.6) * Math.sqrt(1 - ((k + 0.5) / 3.4) ** 2), 0.7, w * 0.05, y0 + h - 0.1 + k * w * 0.05, BR))];
const PORTARIA = [px(0, -2, 24, 3.6, 3.4, 0, '#dcdcd8'), px(0, 0, 24, 0.6, 3.4, 0, BR), ...[-12, -8.9, -5.9, -2.9, 2.9, 6.6, 9.4, 12].map(x => px(x, 0.1, Math.abs(x) < 3 ? 1.2 : 0.5, 0.7, 3.5, 0, '#26282c')), px(0, 0.1, 4.6, 0.7, 3.2, 0, '#c9cac8'), ...[-7.4, 8].map(x => px(x, 0.1, 2.4, 0.7, 2.6, 0, '#1c1d20')), px(0, 0.3, 25, 1.2, 0.2, 3.4, '#26282c'), ...ARCO(-10.4, 3.1, 3.6, 0.9), ...ARCO(-7.3, 3.1, 3.6, 0.9), ...ARCO(-4.2, 3.1, 3.6, 1.1), ...ARCO(0, 4.6, 3.6, 1.8), ...ARCO(4.2, 3.4, 3.6, 1.1), ...ARCO(7.6, 3.2, 3.6, 0.9), ...ARCO(10.7, 2.8, 3.6, 0.9),
  { ...px(0, 0.52, 0.1, 4.2, 1.6, 1, '#c9cac8'), giro: PG - 90, texto: 'CAMPEÃO 2015', textoFace: true, corTexto: '#26282c', textoLargura: 0.9, textoAltura: 0.5 },
  ...[[-6, '#2f56a8'], [-1, '#2f8a4c'], [4, '#e9ebe8'], [9, '#1c1d20']].flatMap(([x, cor]) => [px(x, -1, 0.12, 0.12, 6.4, 3.4, '#d5d6d4'), px(x + 0.9, -1, 1.7, 0.08, 1.1, 8.6, cor)])];
/* o telhado do OFEC: sobe do fundo pro campo; a testeira branca, as tesouras e os pórticos */
const TV = [48.4, 57, 66, 73, 80.4], th = v => 23.6 - (v - 48.4) * 0.155, TELHA = [{ cobertura: true, cor: (i, j) => j >= 3 ? '#c9c8c5' : i % 2 ? '#b5b0a7' : '#bcb7ad', malha: Array.from({ length: 21 }, (_, i) => TV.map(v => [7.4 + i * 1.98, v, th(v)])) }, { cobertura: true, cor: '#2b2c30', malha: Array.from({ length: 2 }, (_, i) => TV.map(v => [7.4 + i * 39.6, v, th(v) - 0.35])) }, ...[7.4, 47].map(u => ({ cobertura: true, cor: '#c4c4c0', malha: TV.map(v => [[u, v, th(v) - 1.3], [u, v, th(v) + 0.2]]) })), { cobertura: true, cor: '#c4c4c0', malha: [7.4, 47].map(u => [[u, 80.4, th(80.4) - 1.6], [u, 80.4, th(80.4) + 0.2]]) }];
const PORTICO = Array.from({ length: 6 }, (_, i) => 8.6 + i * 7.5).flatMap(u => [{ de: [u, 53.4], ate: [u, 54.4], esp: 0.6, cor: '#8b8a88', perfil: [[0, 5], [18.6, 16.6], [18.6, 15.2], [0, 3.8]] }, { de: [u, 72.4], ate: [u, 73.4], esp: 0.7, cor: '#77777a', perfil: [[0, 0], [1.1, 0], [1.1, 19.4], [0, 19.6]] }, { de: [u, 66], ate: [u, 67], esp: 0.6, cor: '#8b8a88', perfil: [[0, 0], [0.8, 0], [0.8, 12.4], [0, 12]] }, { de: [u, 49], ate: [u, 50], esp: 0.3, cor: '#3a3b3f', cobertura: true, perfil: [[0, 22.2], [30, 17.6], [30, 18.2], [0, 23]] }]);
/* do quadro norte-pra-direita do mapa pro da ficha */
const M = ([u, v, ...r]) => { const x = u - 2.7, y = v - 3.7, c = Math.cos(11.2 * RAD), s = Math.sin(11.2 * RAD); return [x * c + y * s, -x * s + y * c, ...r]; };

export default {
  id: 'estadio-germano-kruger', nome: 'Germano Krüger', clubes: ['operario-pr'], norte: 348.8, vazado: 0.4, folga: 26,
  corEscada: AM, chao: { cor: '#7f7b70' },
  campo: { corMargem: '#3f8f4b' }, corMureta: BR, alambrado: false, muro: { cor: BR },
  aneis: [
    { dentro: PE0, fora: FIM, h: [1.2, 5], trechos: LANCE },
    { dentro: RETA(OV), fora: RETA(OF), reto: true, h: [6.4, 17.6], trechos: [LETRA(46.5, 37, 'C'), LETRA(37, 27.4, 'E'), LETRA(27.4, 17.8, 'F'), LETRA(17.8, 9.2, 'O'), { ...LETRA(9.2, 8, null), texto: null, cor: AM, cor2: AM, semCadeiras: true, escadaNaBorda: false, corEspelho: AM2 }, { de: A(8, OV), ate: A(46.5, OV) + 360, tipo: 'vazio' }] },
    /* a passarela em cima dos camarotes, na frente do OFEC, que segue pra esquerda */
    { dentro: RETA(51), fora: RETA(OV), reto: true, h: [6, 6], trechos: [{ de: A(47, 51), ate: A(-45, 51), tipo: 'passagem', alt: 5.8, cor: '#c4c3be', corFachada: '#dfe0dd' }, { de: A(-45, 51), ate: A(47, 51) + 360, tipo: 'vazio' }] }
  ],
  fachada: { cor: '#3a3b3f' },
  lonas: TELHA, laminas: PORTICO,
  blocos: [
    /* o muro branco em volta do gramado */
    ...arco(PE0, 0, 360, 4, -0.2, g => [{ ...g, d: 0.3, h: 1.1, cor: '#dedfdc' }]),
    /* os camarotes de vidro debaixo da passarela, a cobertura branca da metade esquerda e as cabines no alto do OFEC */
    { u: 1, v: 51.3, w: 92, d: 0.3, h: 1.8, y: 3.9, cor: '#46505a' }, { u: 1, v: 51.1, w: 92, d: 0.4, h: 0.6, y: 5.5, cor: BR }, { u: -20.4, v: 55.4, w: 53, d: 7.4, h: 0.4, y: 8.4, cor: '#d2d0ca', cobertura: true }, { u: -20.4, v: 58.6, w: 53, d: 0.6, h: 8.4, cor: '#dcdcd8' }, ...Array.from({ length: 10 }, (_, i) => ({ u: -46.4 + i * 5.8, v: 52, w: 0.25, d: 0.25, h: 2.6, y: 5.8, cor: '#77777a', cobertura: true })),
    { u: 27.2, v: 73.4, w: 38.4, d: 3.4, h: 2.8, y: 15.6, cor: '#e4e5e2', cobertura: true }, { u: 27.2, v: 71.6, w: 36, d: 0.3, h: 1, y: 17, cor: '#3b4046', cobertura: true },
    { u: 27.2, v: 48.3, w: 0.2, d: 39.6, h: 1.5, y: 22.4, giro: -90, cor: BR, texto: 'OPERÁRIO FERROVIÁRIO ESPORTE CLUBE', textoFace: true, corTexto: '#26282c', textoLargura: 0.94, textoAltura: 0.55, cobertura: true },
    /* o ginásio da metade esquerda e a casa branca do lado direito, com o painel do escudo na frente */
    { u: -11, v: 71, w: 36, d: 20, h: 8, cor: '#cfcdc7' }, { u: -11, v: 76, w: 37, d: 12, h: 0.4, y: 8, cor: '#b3b1ad' }, { u: -11, v: 65, w: 37, d: 10, h: 0.5, y: 8, cor: '#e2e1dc' }, { u: 55, v: 58.4, w: 15, d: 9, h: 5, cor: '#e9e8e4' }, { u: 55, v: 58.4, w: 15.6, d: 9.6, h: 0.3, y: 5, cor: '#f3f2ee' },
    { u: 56.4, v: 51.6, w: 6.6, d: 0.3, h: 3.4, y: 2.4, cor: '#1c1d20' }, { u: 56.4, v: 51.3, w: 2.6, d: 0.2, h: 2.6, y: 2.8, cor: BR }, { u: 56.4, v: 51.2, w: 1.8, d: 0.2, h: 1.8, y: 3.2, cor: '#26282c' },
    /* os bancos de reserva de cobertura clara e a boca do túnel com o gradil branco */
    { u: -21.6, v: 44.4, w: 11, d: 1.4, h: 0.15, y: 2, cor: '#d9dcdc' }, { u: -7.2, v: 44.2, w: 18, d: 1.9, h: 0.15, y: 2.1, cor: BR }, { u: -12.6, v: 45, w: 29, d: 0.12, h: 2, cor: '#aeb6b8' }, { u: 7.4, v: 43.2, w: 3, d: 4, h: 0.06, y: 0.08, cor: '#26282c' }, ...[5.8, 9].map(u => ({ u, v: 43.2, w: 0.1, d: 4, h: 1, cor: BR })),
    /* a cabine da curva sul */
    { u: -76, v: 19.6, w: 10.6, d: 0.3, h: 3.4, y: 2.4, giro: -4, cor: '#33211f' }, { u: -74.6, v: 18.2, w: 5, d: 2.6, h: 2.6, y: 3.6, cor: BR },
    ...PAINEL(volta(PE(FIM, [-30, -54.4])), volta(PE(FIM, [77, 19])), 0.9), ...PAINEL(PE(FIM, [-67, 47]), PE(FIM, [-80, 24]), 0.9),
    ...MURO([[82.4, 92], [82.4, -30]]), ...MURO([[69.4, -46.4], [33, -60.4], [-4, -72.6], [-46, -89]]), ...MURO([[-46, -89], [-49, -56]]), ...PORTARIA,
    /* os telheiros entre o muro e a curva norte */
    { u: 79, v: 29, w: 4.4, d: 20, h: 3, cor: '#6f6b69' }, { u: 80, v: 14.4, w: 2.6, d: 9, h: 3, cor: '#c79a72' }, { u: 76, v: 47.6, w: 7, d: 10, h: 3.4, cor: '#a9a49b' }, { u: 69, v: 44.4, w: 6, d: 3.4, h: 2.8, cor: '#dedfdc' }, { u: 50, v: 81, w: 7, d: 6, h: 3.4, cor: '#c2bcb0' }, { u: 58.6, v: 81, w: 4.6, d: 5.6, h: 3.2, cor: BR },
    ...[[-24, -67.6], [29, -58.6], [-52, 74], [50, 65]].flatMap(([u, v]) => TORRE(u, v, { h: 35, base: 1.7, topo: 1.4, painel: [4.6, 6], cores: ['#e4e5e2', '#d9dad7'] })),
    /* o prédio cinza da faixa vermelha, do outro lado da rua */
    ...(([u, v]) => [{ u, v, w: 15, d: 22, h: 50, giro: -24, cor: '#85868d' }, { u: u + 6.6, v: v + 3, w: 4, d: 23, h: 52, giro: -24, cor: '#b02a3a' }, ...Array.from({ length: 13 }, (_, i) => ({ u, v, w: 13, d: 22.6, h: 1.3, y: 5 + i * 3.5, giro: -24, cor: i > 3 && i < 8 ? '#b02a3a' : '#d5d6d8' }))])(M([56, -92]))
  ],
  vista: [14, 12, -46, -16, 5, 46, 70],
  entorno: [
    { tipo: 'ruas', cor: '#5f5e61', lista: [[12, [[89, -200], [89, 200]]], [11, [[89, -42], [36, -66], [-8, -80], [-60, -100], [-150, -140]]], [10, [[89, -42], [150, -10], [200, 20]]]] },
    { tipo: 'piso', pts: [[4, 86], [80, 86], [80, 134], [10, 132]], padrao: 'liso', cor: '#6b696b' }, { tipo: 'estacionamento', u: 40, v: 108, w: 60, d: 32, cheio: 0.6, cor: '#6b696b' }, { tipo: 'piso', pts: [[46, 62], [76, 62], [76, 78], [46, 78]], padrao: 'liso', cor: '#8d8983' },
    { tipo: 'grama', u: -24, v: -66, w: 44, d: 20, cor: '#7f8a55' }, { tipo: 'piso', pts: [[-66, 60], [-34, 60], [-34, 92], [-72, 90]], padrao: 'liso', cor: '#a08a6c' }, { tipo: 'piscina', u: -50, v: 133, w: 46, d: 22 },
    { tipo: 'predio', u: -86, v: 80, w: 6.4, d: 34, h: 5, cor: '#eeeeea' }, { tipo: 'predio', u: -124, v: -78, w: 46, d: 60, h: 9, cor: '#cfd0cc', cor2: '#dedfdb' }, { tipo: 'predio', u: 74, v: 116, w: 8, d: 54, h: 5, cor: '#aeb0b0' },
    { tipo: 'arvores', u: -122, v: 40, w: 60, d: 150, n: 70 }, { tipo: 'arvores', u: -86, v: -66, w: 30, d: 40, n: 14 }, { tipo: 'arvores', pts: [[77.6, -20, 3], [79.4, -12, 3], [78, -4, 3], [80, 2, 3], [-62, 62, 5], [-68, 56, 4]] },
    { tipo: 'casas', u: 126, v: 70, nu: 4, nv: 8, passo: 14 }, { tipo: 'casas', u: 130, v: -66, nu: 4, nv: 4, passo: 14 }, { tipo: 'casas', u: 0, v: -122, nu: 5, nv: 2, passo: 15 }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, a portaria da esquina; a casa 2, o portão da avenida, ao lado do OFEC; a
     visitante, a rua de baixo, no canto da curva sul. Pra sessão dos arredores */
  entradas: { rumo: 348.8, centro: [-25.1161681, -50.1566161], pontos: [{ k: 'entrada', de: 'operario-pr', u: 80, v: -40 }, { k: 'entrada', de: 'operario-pr', u: 83, v: 60 }, { k: 'entrada', de: 'visitante', u: -44, v: -88 }] },
  jogo: { mandante1: [246, 278], mandante2: [58, 78], mandante3: [290, 314], visitante: [172, 206], tunelMandante: 262, tunelVisitante: 184, folgaPM: 4,
          fracao: { mandante1: 0.6, mandante2: 0.74, mandante3: 0.6, visitante1: 0.6, visitante2: 0.6, visitante3: 0.6 },
          torcidas: { trem_fantasma: 'mandante1' } }
};
