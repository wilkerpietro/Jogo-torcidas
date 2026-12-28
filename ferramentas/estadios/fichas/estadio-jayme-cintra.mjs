/* JAYME CINTRA (Paulista de Jundiaí, Jundiaí) — as cores e a coberta vêm das fotos de referência de 15/11/2026; a planta foi medida de novo em
   26/12/2026 no satélite de perto (8 px/m), descontada a inclinação da foto (0,38 m pra esquerda por metro de altura: sem isso o fundo da esquerda
   parecia ter o dobro do da direita). O rumo é 13,1 e o meio do campo, do círculo central, fica em (4,3; 4,5) do contorno do mapa. No quadro o
   OESTE (a coberta) fica em cima e o NORTE à direita. NÃO achei mapa de setores.
   · A FERRADURA de degrau de cimento pintado de vermelho desbotado, com nove escadas amarelas: 19 m de fundo no lado leste (embaixo) e uns 12 nas
     curvas. No alto do leste, as duas faixas pintadas (saem lisas: o anúncio não se copia); por fora, o pátio, os bares de teto branco e o muro;
   · EM CIMA (oeste), a COBERTA, na metade SUL do lado: cadeiras em blocos de cor (branco, preto, vermelho, branco), quatro bocas e o telhado claro;
   · o resto do lado oeste NÃO tem arquibancada: o muro e o estacionamento.
   As fotos antigas mostram o letreiro CAMPEÃO COPA DO BRASIL 2005 no alto; o satélite de hoje não. ESTIMADO: as alturas. As torcidas são escolha
   minha. */
import { CURVA, PE, foraDe, TORRE } from '../medir.mjs';
import { MURO, PAINEIS, EMVOLTA, CAVALETES } from '../fachada.mjs';
const RAD = Math.PI / 180, A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360, DU = -4.3, DV = -4.5, S = (l, k = 0) => l.map(([u, v]) => [u + DU + k, v + DV]);
const VM = '#b9706c', VM2 = '#ab6662', AM = '#dccb86', AM2 = '#bfae6c', CONC = '#a7a298', MUR = '#d9d5ca';
/* a grade do gramado; a frente da ferradura, quatro metros atrás; o fundo dela */
const GRADE = CURVA(S([[94.5, 3], [94, 12], [92, 22], [88, 31], [82, 40], [76, 46.4], [69, 51], [60, 52.5], [20, 52.5], [-20, 52.5], [-54, 52.5], [-60, 50.6], [-66, 46.4], [-72, 40], [-77, 30], [-80, 20], [-81, 8], [-81, -2], [-79, -10], [-75, -20], [-69, -30], [-62, -37.6], [-54, -41], [-40, -41.6], [0, -41.6], [40, -41.2], [60, -41], [70, -39.8], [78, -36.4], [84, -30], [89, -20], [93, -8]]), 90, 48);
const PE0 = CURVA(S([[98.8, 4], [98.4, 10], [97, 17], [94, 27], [89, 37], [83, 45], [77, 51], [72, 57], [50, 57.6], [0, 57.6], [-40, 57.6], [-66, 57.6], [-70.4, 53], [-77, 42], [-82, 30], [-84.4, 18], [-85.6, 6], [-85.4, -4], [-83, -14], [-79, -24], [-73, -33], [-65, -41], [-58, -45], [-45, -46], [0, -46], [50, -45.6], [66, -45], [76, -42], [84, -36], [90, -27], [95.6, -14], [98.4, -2]]), 95, 53);
const FIM = CURVA(S([[107.8, 6], [107, 14], [104.8, 22], [101.6, 31], [96, 40], [88.6, 50], [81, 60], [60, 70], [0, 72], [-60, 70], [-79, 61], [-88, 47], [-95, 35], [-99, 25], [-101.4, 14], [-101.6, 3], [-100, -7], [-97, -18], [-93, -29], [-87, -40], [-78, -51], [-68, -58.4], [-58, -63.4], [-46, -65], [0, -65], [48, -65], [60, -63.4], [71, -58], [82, -49.6], [92, -38], [100, -25], [105, -11], [107.6, -2]], 3.2), 105, 69);
const am = (u, v) => PE(PE0, [u + DU, v + DV]), volta = a => a > 320 ? a - 360 : a;
const DEG = { normal: true, dentro: PE0, fora: FIM, h: [1.5, 8.6], fileiras: 20, cor: VM, cor2: VM2, padrao: 'mosaico', mistura: 0.4, semCadeiras: true, corEspelho: '#c58a84', corredor: 0, escadaNaBorda: true, larguraEscada: 1.8, corEscada: AM, corEspelhoEscada: AM2, vomitorios: false, paredeAtras: true, parapeito: 1, corFachada: '#c9c4b8', corMureta: '#cfcabf', corLado: CONC };
/* as duas faixas pintadas do alto do lado leste */
const faixa = (u, v, f) => f < 0.69 ? null : u - DU < 3 ? '#74777d' : (Math.floor((u - DU) / 15) % 3 === 1 ? '#5a6379' : '#4d5a83'), FX = { ...DEG, pintaEm: faixa };
const P0 = volta(am(78.6, 49.6)), P1 = am(-69.6, 54), pos = a => a < P1 - 1 ? a + 360 : a;
const DIV = [[[-84.4, 16.6], DEG], [[-85.6, 0.6], DEG], [[-79, -23], DEG, 2.4], [[-41, -46], FX, 2.4], [[5.6, -46], FX, 2.4], [[53, -45.6], DEG, 2.4], [[89.4, -28], DEG], [[95.8, -13.6], DEG], [[97.6, -7], DEG], [[97, 17], DEG, 2.4]].map(([p, t, w]) => ({ a: pos(am(...p)), t, w: w || 1.6 })).sort((a, b) => a.a - b.a);
const FERR = [{ ...DEG, de: P1, ate: DIV[0].a, escadaNaBorda: false, larguraEscada: 0 }, ...DIV.map((d, i) => ({ ...d.t, larguraEscada: d.w, de: d.a, ate: i + 1 < DIV.length ? DIV[i + 1].a : P0 + 360 }))];
/* a coberta: a frente em v = 57,6 e 24 m de fundo; os blocos de cor pela posição no satélite */
const V1 = 57.6 + DV, R = b => ({ a: 120, b, r: 0.5 }), s = u => A(u + DU, V1), C0 = -57, C1 = 20;
const BLOCO = [[-53, '#55585e'], [-35, '#e6e5e0'], [-18, '#34373d'], [0.4, '#b8433c'], [99, '#e6e5e0']], cadeira = u => BLOCO.find(b => u - DU < b[0])[1];
const TETO = [0, -0.4].map(d => ({ cobertura: true, cor: d ? '#a5a29b' : i => i % 6 === 5 ? '#cbc6bc' : '#d8d3c9', malha: Array.from({ length: 40 }, (_, i) => [63.4, 72, 82.6].map((v, k) => [-56.4 + DU + i * 2, v + DV, 18.4 - k * 0.5 + d])) }));
const PORT = Array.from({ length: 9 }, (_, i) => -56 + DU + i * 9.6).map(u => ({ de: [u, V1 + 5], ate: [u, V1 + 6], esp: 0.45, cor: '#bdb8ad', cobertura: true, perfil: [[0.6, 17.8], [17, 16.8], [17, 0], [18.6, 0], [18.6, 17.4], [0.6, 18.2]] }));
const bl = (u, v, w, d, h, cor, mais) => ({ u: u + DU, v: v + DV, w, d, h, cor, ...mais });
/* o muro branco de fora, da curva do norte até o portão do leste, e os bares de teto branco */
const muro = (pts, h, cor) => pts.slice(1).map((p, i) => { const [a, b] = [pts[i], p], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return bl((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, L + 0.6, 0.9, h, cor, { giro: Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD }); });
const bar = (u, v, w, giro, d = 4) => [bl(u, v, w, d - 0.6, 2.6, '#c9c2b4', { giro }), bl(u, v, w + 0.6, d, 0.3, '#ecebe6', { giro, y: 2.6 })];

const SM = l => l.map(([u, v]) => [u + DU, v + DV]), FXM = [[0.5, '#4a4846'], [3, '#d6d2c6'], [3.4, '#454342'], [4.1, '#bd8681'], [5, '#8d877c']];

export default {
  id: 'estadio-jayme-cintra', nome: 'Jayme Cintra', clubes: ['paulista-de-jundiai'], norte: 13.1, vazado: 0.4, folga: 22,
  corEscada: AM, chao: { cor: '#80796f' }, campo: { corMargem: '#6d8a55' }, corMureta: '#e3e1da', muro: { cor: MUR },
  aneis: [
    { dentro: GRADE, fora: PE0, h: [0.1, 0.1], trechos: [{ de: P0, ate: P1, tipo: 'passagem', cor: '#8d857b' }, { de: P1, ate: P0 + 360, tipo: 'passagem', cor: '#a09a8e' }] },
    { dentro: PE0, fora: FIM, h: [1.5, 8.6], trechos: [...FERR, { de: P0 + 360, ate: P1 + 360, tipo: 'vazio' }] },
    /* A COBERTA, na metade sul do lado oeste */
    { dentro: R(V1), fora: R(V1 + 24), reto: true, h: [2, 14.6], fileiras: 26, trechos: [{ de: s(C1), ate: s(C0), cor: '#e6e5e0', cor2: '#dcdad4', padrao: 'mosaico', mistura: 0.1, pintaEm: cadeira, corredor: 0, corredorFrente: 1.6, escadasEm: [-45, -26, -8.4, 10].map(s), larguraEscada: 1.6, corEscada: '#c9c3a0', vomitorios: { angulos: [-45, -26, -8.4, 10].map(s), f: 0.05, larg: 2.4, fundo: 3, cor: '#2c2f2c', corParapeito: '#cdc79c' }, paredeAtras: true, corFachada: '#dcdcd6', corMureta: '#d9d5ca', corLado: '#cfccc3' }, { de: s(C0), ate: s(C1) + 360, tipo: 'vazio' }] }
  ],
  fachada: { cor: '#c9c4b8' }, lonas: TETO, laminas: PORT,
  blocos: [
    /* atrás da coberta: a parede com as janelas, a caixa da escada e as cabines do alto */
bl(-18.4, 83.4, 77, 2.6, 15.6, '#e3e2dd'), ...Array.from({ length: 21 }, (_, i) => bl(-56.4 + i * 3.8, 85.2, 0.35, 1, 11, '#efeeea', { y: 4.6 })), ...PAINEIS([20 + DU, 84.8 + DV], [-57 + DU, 84.8 + DV], { n: 20, vao: 0.45, y: 6.2, h: 1.1, cor: '#3a4148' }), ...PAINEIS([20 + DU, 84.8 + DV], [-57 + DU, 84.8 + DV], { n: 20, vao: 0.3, y: 3.2, h: 1.1, cor: '#4a525a' }), bl(-37, 85.9, 0.2, 36, 3.4, '#e9e8e4', { y: 10.4, giro: 90, texto: 'PAULISTA', textoFace: true, corTexto: '#22252a', textoAltura: 0.8, textoLargura: 0.94 }), bl(19, 85, 5, 5, 17.6, '#ecebe6'), bl(-46, 78, 12, 6, 1.4, '#a3a3a1', { y: 18.2, cobertura: true }), bl(-18, 79.6, 40, 2.4, 2.4, '#3b4148', { y: 14.6, cobertura: true }),
    /* a portaria branca, com o nome, o pé azul e a porta preta e vermelha */
    bl(-18.4, 102, 35, 6, 4.4, '#e6e5df'), bl(-18.4, 105.1, 35, 0.2, 1.2, '#3a63a5'), ...PAINEIS([-4 + DU, 105.2 + DV], [-33 + DU, 105.2 + DV], { n: 5, vao: 0.4, y: 0, h: 2.9, cores: ['#26262a', '#a83a36', '#26262a', '#4a4d50', '#26262a'] }), bl(-18.4, 105.3, 0.2, 33, 1.3, '#efeee9', { y: 3.1, giro: 90, texto: 'ESTÁDIO DR. JAYME CINTRA', textoFace: true, corTexto: '#26282c', textoAltura: 0.7, textoLargura: 0.94 }),
    /* os bancos de reserva de teto vermelho; as traves de treino */
    ...[[-12.4, 7.4], [2.2, 3.2], [16.4, 7.4]].flatMap(([u, w]) => [bl(u, 50.4, w, 2, 0.25, '#c9544c', { y: 2 }), bl(u, 51.4, w, 0.15, 2, '#d99089')]), bl(-57, 39.6, 2.4, 6, 2, '#6f665e'), bl(66.4, 39.6, 3, 6.6, 2.2, '#a39c92'),
    /* o pedaço de degrau solto do canto sudoeste; o muro do lado sem arquibancada, o portão e a caixa-d'água do canto noroeste */
    bl(-57.4, 58.4, 9.6, 2, 1.8, VM, { giro: 27 }), bl(43, 59, 44, 0.6, 3, '#bdb6aa'), bl(64.6, 61, 8, 6.4, 4.6, '#e6e2d6', { giro: -28 }), bl(65, 67.6, 2.4, 2.4, 6, '#eeeeea', { redondo: true }), ...muro([[73, 83], [65.6, 68]], 3, '#bdb6aa'), ...muro([[86, 71], [77, 56]], 3, '#bdb6aa'),
    /* (das fotos da rua, 28/12/2026) o muro em faixas, branco encardido, preto e vermelho desbotado, com os portões pretos; a rampa da visitante */
    ...MURO(SM([[73, 83.6], [81, 79], [91, 69], [99, 60], [106, 47], [110.6, 32], [113, 14], [112.8, 0], [109, -16], [101, -33], [90, -47], [76, -58.6], [60, -66.6], [48, -71], [36, -78.4], [8, -80], [-20, -79.4], [-52, -75]]), 5, FXM, { portoes: [[113 + DU, 16 + DV, 3.4, '#26262a', 3.2], [0 + DU, -80 + DV, 5.4, '#1f1f23', 3.6]] }), ...MURO(SM([[-52, -75], [-66, -68], [-80, -57.6], [-92, -43], [-101, -26], [-107, -8], [-110, 6], [-109.4, 24], [-103, 41], [-89, 58], [-74, 72.6], [-64, 82]]), 4.6, FXM), bl(116, 11, 2.6, 14, 1.2, '#b9b3a6'), bl(0, -81, 10, 1.6, 1.8, '#a9a297', { y: 3.6 }), ...MURO(SM([[22, 100], [58, 98], [72, 86]]), 3.2, [[3.2, '#dedbd2']], { portoes: [[44 + DU, 98.6 + DV, 5, '#4a4d50', 3.4]] }),
    ...bar(-43, -72.4, 15.4, -10), ...bar(-24.6, -75.4, 13, -6), ...bar(-12, -76.4, 12, -2), ...bar(22, -74.8, 24.6, 4), ...bar(55.6, -68.4, 14, 23, 2), ...bar(-104.6, 6, 16, 88, 2.4), ...bar(-102, -26, 14, 114, 2.6), ...bar(-91.6, -45, 10, 128, 2.6), ...bar(-104, 23, 9, 80, 2.4), bl(-105, 0.6, 4, 5, 3.4, '#6b625c'), bl(-99.6, 35, 6, 12, 3.4, '#a89d8b', { giro: -30 }), bl(107.6, 15.6, 5, 8.6, 3, '#746f73'),
    /* o portão do leste */
    bl(0, -77, 9, 4, 3.6, '#a3695c'), bl(0, -79.2, 9.6, 0.4, 1.4, '#ecebe6', { y: 3.2 }),
    ...[[-90, 66], [79, 66], [-83, -57], [84, -54]].flatMap(([u, v]) => TORRE(u + DU, v + DV, { h: 34, base: 1.4, topo: 1.1, painel: [5.4, 4], cores: ['#a9a69d', '#b9b6ad'] }))
  ],
  vista: [-34, 9, -34, 0, 7, 60, 70],
  entorno: [
    { tipo: 'ruas', cor: '#77706a', lista: [[11, [[-160, 26], [-122, 40], [-101, 58], [-80, 90], [-52, 104], [-20, 112], [20, 113], [56, 100], [86, 80], [108, 56], [118, 26], [117, -4], [106, -34], [86, -62], [56, -80], [16, -88], [-24, -88], [-64, -82], [-94, -66], [-112, -44], [-121, -14], [-119, 20], [-104, 54]]], [10, [[-80, 90], [-88, 150]]], [10, [[-150, 200], [-142, 60], [-152, 0]]], [9, [[-94, -66], [-130, -104], [-200, -140]]], [10, [[84, -64], [160, -92]]], [9, [[118, 26], [150, 70], [170, 140]]]] },
    { tipo: 'piso', pts: [[-55, -70], [46, -69], [46, -83], [-46, -83]], padrao: 'liso', cor: '#908880' }, { tipo: 'estacionamento', u: 38, v: 78, w: 48, d: 36, cheio: 0.08, cor: '#857c73' }, { tipo: 'grama', u: -134, v: -30, w: 44, d: 90, cor: '#8a8f5c' }, { tipo: 'grama', u: 0, v: -120, w: 150, d: 50, cor: '#728b4e' }, { tipo: 'grama', u: 138, v: 0, w: 22, d: 130, cor: '#6f8b52' }, { tipo: 'piso', pts: [[-46, -108], [6, -108], [4, -112], [-46, -112]], padrao: 'liso', cor: '#b59a78' },
    { tipo: 'arvores', u: 140, v: -30, w: 18, d: 64, n: 30 }, { tipo: 'arvores', u: 118, v: 78, w: 20, d: 50, n: 18 }, { tipo: 'arvores', u: 60, v: 124, w: 60, d: 22, n: 22 }, { tipo: 'arvores', u: -66, v: 116, w: 34, d: 22, n: 13 }, { tipo: 'palmeiras', h: 9, pts: [[-20, 108], [-12, 107], [0, 108], [8, 107]] }, { tipo: 'arvores', pts: [[92, 56, 7], [96, 46, 6], [102, 34, 5], [-92, 42, 6], [-98, 38, 5], [-88, 60, 5], [-98, -86, 7], [-118, -72, 6], [70, -88, 5], [0, -100, 5], [-140, 8, 7], [-148, -8, 7], [44, 92, 4], [40, 96, 4]] },
    { tipo: 'casas', u: -132, v: 92, nu: 4, nv: 5, passo: 14 }, { tipo: 'casas', u: -176, v: 30, nu: 2, nv: 5, passo: 14 }, { tipo: 'casas', u: -150, v: -108, nu: 5, nv: 3, passo: 14 }, { tipo: 'casas', u: 172, v: -10, nu: 2, nv: 9, passo: 14 }, { tipo: 'casas', u: 176, v: 100, nu: 2, nv: 3, passo: 14 }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, o portão do leste, no meio da ferradura; a casa 2, o estacionamento do
     oeste, ao lado da coberta; a visitante, o portão da curva do norte. Pra sessão dos arredores */
  entradas: { rumo: 13.1, centro: [-23.188277, -46.859245], meioDoCampo: [4.3, 4.5], pontos: [{ k: 'entrada', de: 'paulista-de-jundiai', u: -4, v: -84 }, { k: 'entrada', de: 'paulista-de-jundiai', u: 28, v: 60 }, { k: 'entrada', de: 'visitante', u: 110, v: 14 }] },
  jogo: { mandante1: [255, 285], mandante2: [98, 124], mandante3: [168, 194], visitante: [-16, 12], tunelMandante: 270, tunelVisitante: -2, folgaPM: 5,
          fracao: { mandante1: 0.5, mandante2: 0.45, mandante3: 0.68, visitante1: 0.68, visitante2: 0.7, visitante3: 0.66 },
          torcidas: { raca_tricolor: 'mandante1' } }
};
