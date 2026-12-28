/* COLOSSO DA LAGOA (Ypiranga, Erechim) — a social, a fachada e a bola gigante vêm das fotos de referência de 14/11/2026; a planta e a PINTURA foram
   refeitas em 26/12/2026 pelos satélites. O de arquivo de 2023 mostra as curvas amarelas com YFC e o SÓCIO CANARINHO da ficha antiga; os de novembro
   e dezembro de 2026 mostram o estádio TODO VERDE, com as escadas amarelas: vale o de hoje. O rumo é 157,4 e o meio do campo fica em (2,8; -1,4) do
   contorno do mapa. No quadro o SUL fica à DIREITA, o LESTE em cima e o OESTE (a coberta e a avenida) embaixo.
   · Um OVAL de degrau de cimento pintado de verde, de 11 a 13 m de fundo, em volta da pista de terra, com dezoito escadas amarelas; na ponta norte,
     um bloco amarelo largo; na ponta sul, o túnel aberto de paredes brancas;
   · EMBAIXO (oeste), a SOCIAL de dois lances: o de baixo verde, com doze blocos de cadeira branca entre cinco escadas; o de cima, debaixo do telhado
     de zinco manchado de ferrugem; na frente, os bancos de reserva de teto comprido;
   · atrás do leste, as árvores e os campos de treino; atrás da social, a fachada, a bola gigante e a avenida.
   ESTIMADO: as alturas e a cor do lance de cima (as fotos são da pintura velha; pus verde). As torcidas são escolha minha. */
import { CURVA, PE, TORRE } from '../medir.mjs';
import { MURO, PAINEIS, EMVOLTA, CAVALETES } from '../fachada.mjs';
const RAD = Math.PI / 180, A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360, DU = -2.8, DV = 1.4, S = l => l.map(([u, v]) => [u + DU, v + DV]);
const VD = '#4d8a68', VD2 = '#447d5d', AM = '#e6d484', AM2 = '#c9b768', BR = '#ecece7', ZINCO = '#b9b8b5', FER = '#8f4a42', CONC = '#c9c5b8';
const PE0 = CURVA(S([[80, -2], [79.4, 8], [77.6, 18], [74, 27], [68, 36], [61, 43.4], [54, 48.4], [44, 49.6], [20, 50], [0, 50], [-24, 49.6], [-44, 48.6], [-52, 46.6], [-60, 40.6], [-67, 32], [-72, 18], [-73.8, 4], [-73.4, -8], [-71, -22], [-66, -34], [-60, -43], [-53, -49.6], [-45, -53], [-38, -54], [0, -54], [40, -54], [50, -52.6], [58, -49.4], [65, -44], [71, -36], [75.6, -26], [78.8, -14]]), 80, 52);
const FIM = CURVA(S([[93.6, -2], [92.4, 10], [90, 20], [85.6, 33], [78, 45], [70, 52.6], [62, 58], [54, 61.2], [44, 62], [20, 62], [0, 62], [-24, 61.8], [-40, 61], [-52, 59], [-62, 53.4], [-72, 43], [-80, 30], [-84.6, 16], [-87, 2], [-87, -6], [-84, -22], [-79.4, -34], [-73, -46], [-66, -55], [-58, -62], [-49, -66.4], [-40, -66.4], [0, -66.4], [50, -66.4], [60, -64.6], [68, -60.4], [76, -53.4], [84, -42.4], [89.4, -30], [92.6, -16]]), 93, 67);
const af = (u, v) => PE(PE0, [u + DU, v + DV]), volta = a => a > 348 ? a - 360 : a;
const DEG = { normal: true, dentro: PE0, fora: FIM, h: [1.6, 7.6], fileiras: 16, cor: VD, cor2: VD2, padrao: 'mosaico', mistura: 0.3, semCadeiras: true, corEspelho: '#6fa286', corredor: 0, escadaNaBorda: true, larguraEscada: 1.6, corEscada: AM, corEspelhoEscada: AM2, vomitorios: false, corMureta: '#6b8f7c', corLado: CONC, paredeAtras: true, paredeDe: 6.5, fundoLaje: { esp: 0.7, cor: '#857b6d' }, parapeito: 0.4, corFachada: '#9a9184' };
const AMAR = { ...DEG, cor: AM, cor2: '#dccb79', corEspelho: AM2 }, TUNEL = { ...DEG, vomitorios: { angulos: [volta(af(80, 0))], f: 0.08, larg: 5, fundo: 9, cor: '#8f8a7e', corParapeito: BR } }, NADA = { tipo: 'vazio' };
const DIV = [[[80.2, -6.4], TUNEL], [[79.4, 12.4], DEG], [[72.4, 32.6], DEG], [[58, 47.4], DEG], [[36.4, 50], DEG], [[15.4, 50], DEG], [[-6.4, 50], DEG], [[-28, 50], DEG], [[-50.4, 47.6], DEG], [[-66, 34.4], DEG], [[-73, 16], DEG], [[-74, -4.4], DEG], [[-71.6, -24.6], AMAR, 0], [[-69.4, -29], DEG, 0], [[-59.6, -46], DEG], [[-41.6, -54], NADA, 0], [[47.6, -54], DEG, 0], [[55, -52.6], DEG], [[66.4, -45], DEG], [[77.4, -26.4], DEG]].map(([p, t, w]) => ({ a: volta(af(...p)), t, w: w == null ? 1.6 : w })).sort((a, b) => a.a - b.a);
const LANCE = DIV.map((d, i) => ({ ...d.t, de: d.a, ate: i + 1 < DIV.length ? DIV[i + 1].a : DIV[0].a + 360, ...(d.t.tipo ? {} : d.w ? { larguraEscada: d.w } : { escadaNaBorda: false, larguraEscada: 0 }) }));
/* a social: a frente em v = -53, o fim do lance de baixo em -63,4 e o do de cima em -76 */
const R = b => ({ a: 120, b, r: 0.5 }), SV = -53, s = u => A(u + DU, SV), t = u => A(u + DU, -63.4), EB = [-40.4, -22.4, -4.8, 12.6, 29.4];
/* os doze blocos de cadeira branca, de 3,4 m cada, na metade de trás do lance */
const BLOCOS = [-37.6, -33.2, -28.8, -24.8, -19.8, -15.8, -11.4, -7, -2, 2.4, 6.8, 11, 16, 19.8, 24, 28, 33, 36.8, 41.2, 45].map(u => u + DU);
const cadeira = (u, v, f) => f > 0.22 && f < 0.94 && BLOCOS.some(b => Math.abs(u - b) < 1.7) && Math.floor(f * 22) % 2 ? BR : null;
const TETO = [0, -0.3].map(d => ({ cobertura: true, cor: d ? '#6f6c68' : (i, j) => { const u = -48 + i * 1.8; return u > 13 && u < 37 ? (j < 2 || i % 9 ? FER : '#a5655c') : u > 49 ? FER : (i * 7 + j * 5) % 11 < 4 && u < 14 ? '#9c6a62' : i % 2 ? ZINCO : '#c9c8c5'; }, malha: Array.from({ length: 60 }, (_, i) => [-65.4, -72, -78, -83.6].map((v, k) => [-48 + DU + i * 1.8, v + DV, 17.8 - k * 0.55 + (i % 2 ? 0.1 : 0) + d])) }));
const PORTICO = Array.from({ length: 13 }, (_, i) => -47.4 + DU + i * 8.8).map(u => ({ de: [u, -64.4], ate: [u, -65.4], esp: 0.4, cor: '#a9a599', cobertura: true, perfil: [[0, 17], [13, 15.4], [13, 13.6], [13.6, 13.6], [13.6, 0], [14.4, 0], [14.4, 16], [18, 16], [18, 16.4], [0, 17.5]] }));

const BOLA = { cor: (i, j) => (Math.floor(i / 2) + Math.floor(j / 2)) % 2 ? '#2f7a4e' : '#e6c83a', malha: Array.from({ length: 17 }, (_, i) => Array.from({ length: 11 }, (_, j) => { const g = i * 22.5 * RAD, e = (-90 + j * 18) * RAD; return [-40.4 + DU + 2 * Math.cos(e) * Math.cos(g), -96.6 + DV + 2 * Math.cos(e) * Math.sin(g), 3.1 + 2 * Math.sin(e)]; })) };

/* A FACHADA, das fotos da rua (28/12/2026). O oval é aberto por baixo: pilar recuado, mão-francesa, a parede de bloco com o cobogó amarelo e, em cima do
   anel, as chapas de zinco. A frente da avenida tem dois andares de painéis entre colunas brancas; o terreno é cercado de muro de tijolo verde de
   pilaretes creme (norte e canto do sul) e de zinco amarelo e verde (sul). Os anúncios saem lisos */
const V0 = af(47.6, -54) - 360, V1 = af(-41.6, -54), PEDRA = CAVALETES(FIM, V0, V1, 6.6, { rec: 5.4, h: 6.9, cor: '#8b8174' });
const DEBAIXO = [...EMVOLTA(FIM, V0, V1, 6.6, -5.6, (i, L, giro, u, v) => [{ u, v, w: L + 0.2, d: 0.3, h: 2.3, giro, cor: '#8f8c88' }, { u, v, w: L + 0.2, d: 0.3, h: 1.5, y: 2.3, giro, cor: '#b8a55c' }]), ...EMVOLTA(FIM, V0, V1, 6, 0.1, (i, L, giro, u, v) => ({ u, v, w: L - 0.15, d: 0.15, h: 1.3, y: 7.9, giro, cor: ['#8b9aa3', '#7f8f98', '#8d5648', '#4d7a5c', '#8b9aa3', '#94604f', '#52805f'][i % 7] }))];
const CERCAS = [...MURO([[-96, -78], [-95.6, 62]], 3.3, [[3.3, '#5d8246']], { pilar: [4.6, '#d9d2b4'], portoes: [[-95.8, -27, 6, '#2f7a68', 3.6]] }), ...MURO([[84, -80], [97, -76], [97.4, -26]], 3.2, [[3.2, '#3d5a3a']], { pilar: [4.6, '#d6c04a'] }), ...MURO([[97.4, -26], [98, 44]], 2.7, [[1.2, '#2f6b48'], [2.7, '#dda13c']], { portoes: [[97.6, 1, 5, '#6b6b6b', 1.7]] })];
const FA = u => [u + DU, -82.4 + DV], FRENTE = [...PAINEIS(FA(58), FA(-48), { n: 12, vao: 0.08, y: 7.4, h: 5.4, cores: ['#cdb458', '#c8ae50', '#cdb458', '#c3a94c', '#3f7d58', '#ecebe4', '#2f6b48', '#ecebe4', '#cdb458', '#3f7d58', '#d9bb4c', '#d2b551'] }), ...PAINEIS(FA(58), FA(-48), { n: 12, vao: 0.08, y: 1, h: 5, cores: ['#3a4246', '#3a4246', '#39464a', '#2f6b48', '#34645a', '#3f7d58', '#4b555a', '#2f6b48', '#3f7d58', '#33413f', '#2f6b48', '#3a5a4a'] }), ...PAINEIS(FA(58), FA(5), { n: 1, vao: 0, y: 6.2, h: 1, cor: '#e3bd3a' }), ...Array.from({ length: 13 }, (_, i) => ({ u: 58 - i * 8.83 + DU, v: -83.2 + DV, w: 0.55, d: 1.8, h: 13.6, cor: '#eeece4' }))];

export default {
  id: 'estadio-colosso-da-lagoa', nome: 'Colosso da Lagoa', clubes: ['ypiranga-rs'], norte: 157.4, vazado: 0.38, folga: 26,
  corEscada: AM, chao: { cor: '#877c70' },
  campo: { corMargem: '#5b8f50', pista: { dentro: { a: 65, b: 38, r: 26 }, fora: { a: 71.6, b: 46, r: 33 }, cor: '#7b6c62', raias: 0 } }, corMureta: '#6b8f7c', muro: { cor: '#d9d6cb' },
  aneis: [
    { dentro: PE0, fora: FIM, h: [1.6, 7.6], trechos: LANCE },
    { dentro: R(-SV), fora: R(63.4), reto: true, h: [1.4, 6.6], trechos: [{ de: s(-44), ate: s(50), cor: VD, cor2: VD2, padrao: 'mosaico', mistura: 0.2, semCadeiras: true, corEspelho: '#6fa286', pintaEm: cadeira, celula: 0.5, passoFileira: 0.48, corredorFrente: 2.4, corredor: 0, escadasEm: EB.map(s), larguraEscada: 1.6, corEscada: AM, corEspelhoEscada: AM2, vomitorios: false, corMureta: '#6b8f7c', corLado: CONC }, { de: s(50), ate: s(-44) + 360, ...NADA }] },
    /* O LANCE DE CIMA DA SOCIAL, debaixo do telhado */
    { dentro: R(63.4), fora: R(76), reto: true, h: [8.4, 14.4], fileiras: 13, corredorFrente: 1.4, trechos: [{ de: t(-48), ate: t(58), cor: '#3f7f5c', cor2: '#38734f', padrao: 'mosaico', mistura: 0.3, semCadeiras: true, corEspelho: '#5f9478', corredor: 0, escadasEm: [-31, -13, 5, 23, 41].map(t), larguraEscada: 1.6, corEscada: AM, corEspelhoEscada: AM2, vomitorios: false, paredeAtras: true, corFachada: '#d9d6cb', corMureta: AM, corLado: CONC }, { de: t(58), ate: t(-48) + 360, ...NADA }] }
  ],
  fachada: { cor: '#9a9184' }, lonas: [...TETO, BOLA], laminas: [...PORTICO, ...PEDRA],
  blocos: [
    /* os bancos de reserva de teto comprido, na frente da social */
    { u: -4 + DU, v: -50 + DV, w: 60, d: 2.4, h: 0.25, y: 2.2, cor: '#d5d3cc' }, { u: -4 + DU, v: -51.1 + DV, w: 60, d: 0.15, h: 2.2, cor: '#8f9a90' }, ...Array.from({ length: 13 }, (_, i) => ({ u: -34 + DU + i * 5, v: -49 + DV, w: 0.12, d: 0.12, h: 2.2, cor: '#9aa19c' })), { u: -4 + DU, v: -50.6 + DV, w: 57, d: 0.7, h: 0.9, cor: AM },
    /* a testeira verde, as placas amarelas e a parede entre os lances; as cabines do fundo */
    { u: 5 + DU, v: -65.2 + DV, w: 107, d: 0.3, h: 1.1, y: 16.8, cor: '#2f6b4a', cobertura: true }, ...[[-18, 22], [26, 22]].map(([u, w]) => ({ u: u + DU, v: -64.4 + DV, w, d: 0.2, h: 1.1, y: 7.4, cor: AM })), { u: 5 + DU, v: -77.6 + DV, w: 60, d: 2.6, h: 2.6, y: 13, cor: '#4b5258', cobertura: true },
    /* a fachada da avenida: a parede creme com as janelas, a barra verde e o letreiro genérico */
    { u: 5 + DU, v: -80.4 + DV, w: 107, d: 3.6, h: 14.2, cor: '#e6e1d2' }, ...FRENTE, { u: 0.6 + DU, v: -82.9 + DV, w: 0.2, d: 8, h: 2.6, y: 9.6, giro: -90, cor: '#2f6b48', texto: 'YPIRANGA F.C.|ESTÁDIO COLOSSO DA LAGOA', textoFace: true, corTexto: '#f3e9b8', textoAltura: 0.8, textoLargura: 0.92 }, ...DEBAIXO, ...CERCAS, ...[0, 1, 2, 3].map(k => ({ u: 0.6 + DU, v: -98.6 - k * 0.6 + DV, w: 16, d: 0.7, h: 0.75 - k * 0.18, cor: '#9a8f80' })), ...[-1, 1].map(s => ({ u: 5 + s * 53.6 + DU, v: -74 + DV, w: 0.4, d: 16, h: 14.4, cor: '#e0b93c' })),
    /* a bola gigante, amarela e verde, na frente da avenida */
    { u: -40.4 + DU, v: -96.6 + DV, w: 1.2, d: 1.2, h: 1.2, cor: '#c9c5b8' },
    /* as placas de atrás dos gols, os casebres dos cantos e as caixas de areia */
    { u: -67 + DU, v: -14 + DV, w: 1.2, d: 9, h: 1, giro: 8, cor: '#e3b5a8' }, { u: 74 + DU, v: -4 + DV, w: 1.4, d: 9, h: 1, giro: -8, cor: '#e9d5c8' }, { u: 66.4 + DU, v: -76 + DV, w: 13, d: 13, h: 5, cor: '#c2bcae' }, { u: 76 + DU, v: -77 + DV, w: 6, d: 9, h: 3.4, cor: '#a9a397' }, { u: -84 + DU, v: -74 + DV, w: 8, d: 16, h: 3, cor: '#8f8a80' }, { u: -87 + DU, v: 30 + DV, w: 9, d: 2, h: 3, giro: -22, cor: AM },
    ...[[-74, 50], [81, 52], [-74, -58], [81, -58]].flatMap(([u, v]) => TORRE(u + DU, v + DV, { h: 32, base: 1.2, topo: 1, painel: [5, 3.8], cores: ['#a9a69d', '#b9b6ad'] }))
  ],
  vista: [-30, 9, 30, 12, 5, -58, 72],
  entorno: [
    { tipo: 'grama', u: -34, v: 112, w: 112, d: 56, cor: '#5f8a48' }, { tipo: 'grama', u: 68, v: 108, w: 62, d: 64, cor: '#658f4c' }, { tipo: 'ruas', cor: '#7d685a', lista: [[11, [[-100, -200], [-100, 200]]], [14, [[104, -200], [106, 0], [116, 200]]]] }, { tipo: 'ruas', cor: '#74665c', lista: [[16, [[-220, -106], [220, -106]]], [12, [[-220, -126], [40, -128], [140, -122], [220, -96]]]] },
    { tipo: 'arvores', u: -30, v: 74, w: 122, d: 14, n: 46 }, { tipo: 'arvores', u: 31, v: 112, w: 12, d: 62, n: 18 }, { tipo: 'arvores', u: 104, v: 100, w: 10, d: 80, n: 22 }, { tipo: 'arvores', u: 84, v: 60, w: 26, d: 14, n: 9 }, { tipo: 'arvores', u: -88, v: 58, w: 8, d: 40, n: 10 }, { tipo: 'arvores', u: -80, v: -117, w: 150, d: 7, n: 26 }, { tipo: 'arvores', u: -156, v: 60, w: 46, d: 130, n: 60 }, { tipo: 'palmeiras', h: 9, pts: [[-22, -88], [8, -88], [19, -88], [-20, -96], [8, -97], [34, -97], [-108, -102]] }, { tipo: 'arvores', pts: [[-78, -66, 7], [88, -46, 6], [-30, -94, 5]] },
    { tipo: 'predio', u: -126, v: -65, w: 34, d: 60, h: 8, cor: '#c9c6be', cor2: '#d9d6cc' }, { tipo: 'predio', u: -130, v: -22, w: 24, d: 9, h: 5, cor: '#c2bfb7', cor2: '#d9d6cc' }, { tipo: 'predio', u: -125, v: 125, w: 34, d: 16, h: 6, cor: '#a9a59c', cor2: '#d9d6cc' }, { tipo: 'predio', u: 162, v: 14, w: 40, d: 76, h: 9, cor: '#c2b8a6', cor2: '#d9c98f' }, { tipo: 'estacionamento', u: 134, v: -62, w: 34, d: 60, cheio: 0.2, cor: '#7f6d62' }, { tipo: 'estacionamento', u: 134, v: 12, w: 16, d: 60, cheio: 0.2, cor: '#7f6d62' }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, a fachada da avenida; a casa 2, a rua do norte, no bloco amarelo; a
     visitante, a rua do sul, no túnel. Pra sessão dos arredores */
  entradas: { rumo: 157.4, centro: [-27.651208, -52.264819], meioDoCampo: [2.8, -1.4], pontos: [{ k: 'entrada', de: 'ypiranga-rs', u: 0, v: -88 }, { k: 'entrada', de: 'ypiranga-rs', u: -96, v: -27 }, { k: 'entrada', de: 'visitante', u: 96, v: 0 }] },
  jogo: { mandante1: [58, 84], mandante2: [250, 290], mandante3: [100, 124], visitante: [137, 161], tunelMandante: 70, tunelVisitante: 149, folgaPM: 4,
          fracao: { mandante1: 0.65, mandante2: 0.5, mandante3: 0.65, visitante1: 0.65, visitante2: 0.65, visitante3: 0.65 },
          torcidas: { mancha_do_ypiranga: 'mandante1' } }
};
