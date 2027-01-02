/* BARÃO DE SERRA NEGRA (XV de Piracicaba, Piracicaba) — pelas fotos de 15/11/2026 (as de referência e as duas aéreas do dono) e, em 26/12/2026,
   medido ponto a ponto no satélite de perto (8 px/m). O rumo é 25,6 e o meio do campo fica em (0,5; -1,3) do contorno do mapa. No quadro o OESTE
   (a coberta) fica em cima e o NORTE à direita. NÃO achei mapa de setores.
   Estádio oval, com a pista de terra em volta do gramado, a grama entre a pista e a arquibancada nas duas pontas, e a arquibancada de fundura
   diferente em cada canto (a altura acompanha a fundura):
   · EM CIMA (oeste), a COBERTA: 26 m de fundo, cadeira azul no meio, cinza-azulada na ponta sul, preta na ponta norte; o telhado claro, mais largo
     no meio, dobra em panos nas duas pontas;
   · À DIREITA (norte), a curva de cadeira preta, que afina até o meio do fundo; dali, o túnel, uma tira de piso e um vão até o leste;
   · EMBAIXO (leste), a descoberta de cimento, 17 m, com o XV DE PIRACICABA escrito (foto recente; no satélite ele não aparece);
   · À ESQUERDA (sul), a de trás do gol, de degrau claro (dono, 15/11/2026: "tem um desnível nos dois lados da arquibancada atrás do gol que o
     satélite não captou bem"): as fileiras acompanham a curva, mas o MURO DE TRÁS É RETO, com os cantos chanfrados. Ela é RASA E BAIXA atrás do gol
     (12 m) e sobe pros dois lados, até a coberta e até o painel do canto sudeste. O escudo está pintado no canto sudoeste; o letreiro ao lado dele
     não dá pra ler e ficou de fora.
   ESTIMADO: as alturas. AS TORCIDAS são escolha minha. */
import { CURVA, PE, foraDe, TORRE } from '../medir.mjs';
import { MURO, PAINEIS, EMVOLTA, CAVALETES } from '../fachada.mjs';
const DU = -0.5, DV = 1.3, S = l => l.map(([u, v]) => [u + DU, v + DV]), BR = '#dedbd0', BR2 = '#d0ccc0', CIM = '#bcb8ae', CIM2 = '#aeaaa0', PT = '#2f3136', PT2 = '#3a3c42', AZ = '#3f69b0', AZ2 = '#3860a4', CZ = '#8f9fb5', CZ2 = '#8494aa', ESC = '#d8cfa4', TELHA = '#dcd6c8';
const PE0 = CURVA(S([[101.4, 0], [100, -10], [98, -19], [94, -28], [88, -35], [79, -42], [68, -47.6], [56, -50], [30, -50], [0, -50], [-30, -50], [-53, -50], [-65, -47.6], [-75, -43], [-84, -35], [-91, -26], [-96, -14], [-98, -1], [-97.6, 8], [-95.6, 18], [-91, 28], [-84, 36], [-75, 43.4], [-66, 47.6], [-57, 49], [-30, 49.6], [0, 49.6], [40, 49], [52, 48.6], [60, 47.4], [68, 45.6], [76, 42], [83.6, 37], [90, 30], [95, 22], [98.6, 13], [100.8, 5]]), 100, 50);
const FIM = CURVA(S([[106.6, 0], [105, -6], [102.4, -18], [99.4, -27], [99, -36], [96.6, -43], [88, -53], [77, -61], [65, -66], [54, -67.6], [25, -67.6], [0, -67], [-26, -66], [-50, -64.6], [-66, -63.6], [-80, -61.8], [-88, -58.6], [-98, -50], [-106, -42], [-111, -36.8], [-111.8, -33], [-110.6, -16], [-109.8, 0], [-110.6, 16], [-111.8, 36], [-112, 41], [-111, 45], [-105, 52], [-98, 59.6], [-92, 65.6], [-86, 68.6], [-70, 75], [-62, 76], [-30, 76], [0, 75.8], [50, 75], [62, 72.6], [74, 67.4], [83, 62], [92, 54], [100, 46], [105, 40.4], [106.6, 34], [107, 15]]), 108, 74);
const af = (u, v) => PE(PE0, [u + DU, v + DV]), volta = a => a > 330 ? a - 360 : a;
const BASE = { normal: true, dentro: PE0, fora: FIM, h: [1.5, 13], inclinacao: 0.42, fileiras: 28, corredor: 0, escadaNaBorda: true, larguraEscada: 1.4, corEscada: ESC, corEspelhoEscada: '#c2b88c', vomitorios: false, padrao: 'mosaico', mistura: 0.35, corMureta: '#d9d6cc', corLado: '#d9d6cc', paredeAtras: true, parapeito: 1.4, corFachada: '#e6e4dc' };
/* o escudo do canto sudoeste: o anel pintado no degrau */
const ESCUDO = (u, v) => { const r = Math.hypot(u + 104, v - 34.4); return r < 5.6 && (r > 4.2 || (Math.abs(u + 104) < 2.2 && Math.abs(v - 34.4) < 2 && (Math.floor(u * 1.4) + Math.floor(v * 1.4)) % 2)) ? '#8b8675' : null; };
const D = (cor, cor2, m) => ({ ...BASE, cor, cor2, semCadeiras: true, corEspelho: '#c9c5b8', ...m }), C = (cor, cor2) => ({ ...BASE, cor, cor2, celula: 0.7, pisoPintado: true });
const SUL = D(BR, BR2, { pintaEm: ESCUDO }), LESTE = D(CIM, CIM2), PRE = C(PT, PT2), AZU = C(AZ, AZ2), CIN = C(CZ, CZ2), VAO = { tipo: 'passagem', normal: true, dentro: PE0, fora: FIM, cor: '#8f897d', semParede: true };
const LETRA = { ...D('#e4e2da', '#e4e2da'), passoFileira: 0.45, celula: 0.4, texto: 'XV DE PIRACICABA', corTexto: '#17181b', textoLargura: 0.94, textoAltura: 0.6 };
const DIV = [[[88.6, -34.4], VAO, 0], [[94, -28], D(CIM, CIM2), 0], [[100.8, -5.4], VAO, 0], [[100.9, 3.6], D(CIM, CIM2), 0], [[98.6, 13.6], PRE, 0], [[92.4, 27], PRE], [[82.4, 38.2], PRE], [[69, 45.4], PRE], [[50.6, 48.8], PRE], [[40, 49], AZU, 1.8], [[29.4, 49.2], AZU], [[19.4, 49.4], AZU], [[9.4, 49.6], AZU], [[-1, 49.6], AZU], [[-11.4, 49.6], AZU], [[-21.6, 49.6], AZU], [[-31.8, 49.6], AZU], [[-40.4, 49.4], AZU], [[-51.6, 49.2], CIN], [[-63.6, 48.2], CIN], [[-75.6, 43], SUL, 1.8], [[-86.6, 33.6], SUL, 1.8], [[-98, 0.6], SUL, 2.4], [[-90, -27.4], SUL, 1.8], [[-70, -45.6], LESTE, 1.8], [[-50.6, -50], LESTE], [[-45.6, -50], LETRA], [[47.6, -50], LESTE, 1.8], [[53.4, -50], LESTE]].map(([p, t, w]) => ({ a: volta(af(...p)), t, w: w == null ? 1.4 : w })).sort((a, b) => a.a - b.a);
const LANCE = DIV.map((d, i) => ({ ...d.t, de: d.a, ate: i + 1 < DIV.length ? DIV[i + 1].a : DIV[0].a + 360, ...(d.t.tipo ? {} : d.w ? { larguraEscada: d.w } : { escadaNaBorda: false, larguraEscada: 0 }) }));
/* O TELHADO, em panos: a beira de trás e a da frente de cada dobra; no meio ele avança mais 6 m */
const TB = S([[-92, 67], [-75, 73.6], [-69, 75.2], [-62.6, 76.4], [-45.2, 76.4], [-45.2, 76.4], [33.6, 76], [33.6, 76], [52, 75], [58, 73.8], [64, 71.8], [70, 69.6], [76, 67], [81, 64]]), TF = S([[-89, 60.4], [-73, 65.4], [-67.6, 66.4], [-62.4, 67], [-45.2, 67], [-45.2, 61], [33.6, 60.6], [33.6, 66], [50.6, 66], [56.4, 65], [61.6, 63.6], [67, 61], [72.6, 59], [77, 56]]);
const mix = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
const TELHADO = [0, -0.35].map(d => ({ cobertura: true, cor: d ? '#a49f93' : (i, j) => i % 2 ? '#d5cfc0' : TELHA, malha: TB.map((b, i) => [0, 0.5, 1].map(f => [...mix(b, TF[i], f), 17.6 + 1.6 * f + d])) })).concat([{ cobertura: true, cor: '#efece3', malha: TF.map(p => [[...p, 18.5], [...p, 19.5]]) }]);
const PILAR = [-86, -74, -64, -54, -44, -34, -24, -14, -4, 6, 16, 26, 36, 46, 57, 67].map(u => { const a = PE(FIM, [u + DU, (Math.abs(u) > 60 ? 70 : 76) + DV]), p = foraDe(FIM, a, -0.6), q = foraDe(FIM, a, -1.6); return { de: p, ate: q, esp: 0.45, cor: '#cfcabd', cobertura: true, perfil: [[0, 11], [0.6, 11], [0.6, 16.4], [8, 18.2], [8, 18.6], [0, 17.4]] }; });
const banco = (u, w) => [{ u: u + DU, v: 38.4, w, d: 1.8, h: 0.2, y: 1.9, cor: '#eeeeea' }, { u: u + DU, v: 39.2, w, d: 0.12, h: 1.9, cor: '#dcdcd7' }];
const TUMBA = Array.from({ length: 27 * 5 }, (_, k) => { const i = k % 27, j = Math.floor(k / 27); return { u: -100 + i * 8, v: -97 - j * 7.6 - (j > 2 ? 3 : 0), w: 6.4, d: 5, h: 0.8 + (k * 7 % 5) * 0.2, cor: ['#a39a8e', '#8d857b', '#c2b8a9', '#6f6a66', '#b3a596'][(i * 3 + j * 5) % 5] }; });

/* A FACHADA, das fotos da rua (28/12/2026): atrás da coberta e dos dois cantos do oeste, a parede de seis andares: o pé preto com as portas, a parede branca, a fita de
   janelas, a faixa alta de cobogó preto entre as colunas; na avenida, o muro branco de pilares pretos (os anúncios saem lisos) */
const am = (u, v) => PE(FIM, [u + DU, v + DV]), Q0 = am(97, 50), Q1 = am(-108, 47), ANDAR = (y, h, cor, enc = 0.4, d = 0.18) => EMVOLTA(FIM, Q0, Q1, 5.2, d, (i, L, giro, u, v) => ({ u, v, w: L - enc, d: 0.25, h, y, giro, cor: [].concat(cor)[i % [].concat(cor).length] }));
const OESTE = [...ANDAR(0, 3.6, ['#34373d', '#34373d', '#3b3f46', '#2c2f34'], -0.1), ...ANDAR(0.1, 2.7, ['#1f2226', null, '#53585e', null, null].map(c => c || '#34373d'), 1.6, 0.3), ...ANDAR(5.2, 1.2, '#4d545b', 1), ...ANDAR(7.6, 3, ['#2e3135', '#34383c']), ...EMVOLTA(FIM, Q0, Q1, 5.2, 0.35, (i, L, giro, u, v) => { const a = giro * Math.PI / 180; return { u: u - Math.cos(a) * L / 2, v: v - Math.sin(a) * L / 2, w: 0.7, d: 0.7, h: 14.2, giro, cor: '#d5d2c8' }; })];
const AVENIDA = MURO([[-98, -62], [-86, -69], [-62, -72.4], [62, -72.4], [84, -66], [98, -54]], 4.2, [[0.35, '#8f8b82'], [4.2, '#e9e8e3']], { pilar: [5.6, '#2f3237'], portoes: [[0, -72.4, 5.6, '#4a4f55', 3.6], [40, -72.4, 4.4, '#7d8a94', 2.8]] });

export default {
  id: 'estadio-barao-de-serra-negra', nome: 'Barão de Serra Negra', clubes: ['xv-de-piracicaba'], norte: 25.6, vazado: 0.4, folga: 24,
  corEscada: ESC, chao: { cor: '#7b7870' },
  campo: { corMargem: '#558f50', pista: { dentro: { a: 79, b: 38.6, r: 38.6 }, fora: { a: 86.5, b: 46, r: 46 }, cor: '#7d7068', raias: 0 } }, corMureta: '#d9d6cc', muro: { cor: '#dcd9cf' },
  aneis: [
    { dentro: { a: 86.5, b: 46, r: 46 }, fora: PE0, h: [0.1, 0.1], trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#5d8a50', semParede: true }] },
    { dentro: PE0, fora: FIM, h: [1.5, 13], trechos: LANCE }
  ],
  fachada: { cor: '#e6e4dc' }, lonas: TELHADO, laminas: PILAR,
  /* em cima do telhado, os dois refletores da coberta */
  refletores: [[-30, 75, 27, 17.5], [25, 75, 27, 17.5]],
  blocos: [
    ...OESTE, ...AVENIDA,
    ...banco(-24, 11), ...banco(-1, 4), ...banco(7, 4), ...banco(23, 11),
    /* a casinha de teto cinza em cima da pista, os dois barracos dos cantos, as placas atrás dos gols */
    { u: 90.6, v: 11, w: 6.6, d: 13, h: 3, giro: 14, cor: '#8f9ba1' }, { u: -58.6, v: 34, w: 5, d: 6, h: 2.4, giro: 14, cor: '#d5c39c' }, { u: 58.6, v: 31, w: 5, d: 7, h: 2.6, cor: '#d5c39c' }, ...[[-56.4, 20], [-55, -28.6], [56.4, 17.6], [56.4, -31.4]].map(([u, v]) => ({ u, v, w: 0.3, d: 12.6, h: 1.1, cor: '#e9e9e4' })),
    /* a caixa amarela do túnel, ao pé da arquibancada de trás do gol do sul (fotos do dono) */
    { u: -99.4, v: 3.4, w: 5, d: 5, h: 3.4, cor: '#d9b84a' },
    /* o painel alto do canto sudeste e o casebre da escada, a ponte de concreto do norte e as caixas do leste */
    { u: -83.6, v: -61.6, w: 6, d: 4, h: 8, giro: 16, cor: '#d9d6cc' }, { u: 108.6, v: 9.6, w: 3.4, d: 61, h: 8, cor: '#dcd3bf' }, ...Array.from({ length: 11 }, (_, i) => ({ u: 106.7, v: -18 + i * 5.6, w: 0.3, d: 3.8, h: 2.6, y: 3.4, cor: '#8a8375' })), ...[-52, 44].map(u => ({ u, v: -68, w: 6, d: 2.6, h: 7.4, cor: '#a9a498' })),
    ...TUMBA, { u: -6, v: -93, w: 13, d: 4.6, h: 4, cor: '#eeece4' },
    ...[[-31, -70], [25.6, -70]].flatMap(([u, v]) => TORRE(u, v, { h: 35, base: 1.4, topo: 1.2, painel: [6, 4.6], cores: ['#b9b7ae', '#c9c6bd'] }))
  ],
  /* a câmera da foto do dono: do alto do fundo norte, olhando o fundo sul */
  vista: [118, 78, 46, -88, 0, 2],
  entorno: [
    { tipo: 'piso', pts: [[-108, -92], [180, -92], [180, -190], [-108, -190]], padrao: 'liso', cor: '#c2b49f' }, { tipo: 'ruas', cor: '#74736f', lista: [[24, [[-220, -78], [220, -80]]], [12, [[-220, 92], [220, 90]]], [10, [[-120, -66], [-122, 92]]], [9, [[-6, 98], [-6, 200]]], [9, [[100, 98], [100, 200]]], [10, [[-120, -92], [-118, -200]]]] },
    { tipo: 'arvores', u: -30, v: -78, w: 200, d: 2, n: 24 }, { tipo: 'arvores', u: -44, v: 82, w: 70, d: 6, n: 18 }, { tipo: 'arvores', u: 46, v: 81, w: 76, d: 6, n: 18 }, { tipo: 'arvores', pts: [[-108, -60, 13], [-107, 80, 11], [-2, 88, 9], [-100, 86, 8], [80, -62, 9], [96, -56, 10], [90, 68, 6], [28, -112, 12], [-60, -66, 6], [-132, -102, 9], [-126, -122, 10], [38, -72, 6]] },
    { tipo: 'predio', u: 156, v: 8, w: 78, d: 30, h: 13, cor: '#cfc6b8', cor2: '#d9d3c6' }, { tipo: 'predio', u: 136, v: -45, w: 60, d: 42, h: 14, cor: '#8a4f4c', cor2: '#e3dfd5' }, { tipo: 'piscina', u: 144, v: 37, w: 25, d: 26 }, { tipo: 'predio', u: 156, v: 68, w: 60, d: 11, h: 5, cor: '#b0664a', cor2: '#dcd3c4' },
    { tipo: 'casas', u: -60, v: 116, nu: 7, nv: 2, passo: 15 }, { tipo: 'casas', u: 48, v: 116, nu: 6, nv: 2, passo: 15 }, { tipo: 'casas', u: 142, v: 116, nu: 5, nv: 2, passo: 15 }, { tipo: 'casas', u: -148, v: 14, nu: 3, nv: 10, passo: 14 }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, a avenida do leste; a casa 2, a rua do oeste, atrás da coberta; a
     visitante, o canto do noroeste, no pátio do clube. Pra sessão dos arredores */
  entradas: { rumo: 25.6, centro: [-22.729685, -47.637179], meioDoCampo: [0.5, -1.3], pontos: [{ k: 'entrada', de: 'xv-de-piracicaba', u: 0, v: -72 }, { k: 'entrada', de: 'xv-de-piracicaba', u: -18, v: 84 }, { k: 'entrada', de: 'visitante', u: 88, v: 76 }] },
  jogo: { mandante1: [257, 283], mandante2: [162, 178], mandante3: [80, 100], visitante: [11, 32], tunelMandante: 270, tunelVisitante: 20, folgaPM: 3,
          fracao: { mandante1: 0.6, mandante2: 0.75, mandante3: 0.5, visitante1: 0.7, visitante2: 0.75, visitante3: 0.7 },
          torcidas: { torcida_esquadrao: 'mandante1' } }
};
