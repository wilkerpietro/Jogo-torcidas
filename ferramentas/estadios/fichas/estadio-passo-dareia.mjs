/* PASSO D'AREIA (Francisco Novelletto Neto — E.C. São José, Porto Alegre) — as cores e o desenho de dentro vêm das fotos de referência de
   14/11/2026; a planta foi medida de novo em 26/12/2026 no satélite de perto (8 px/m). O rumo é 355,7 (a ficha tinha 0) e o meio do campo fica em
   (-3,4; -1,5) do contorno do mapa. O campo é sintético; no quadro o NORTE fica à DIREITA e o OESTE em cima.
   Um estádio pequeno e fechado, à inglesa: três arquibancadas cobertas, de cadeira azul com escadas amarelas, e um fundo sem arquibancada.
   · EM CIMA (oeste), a SOCIAL, a 9 m da linha: marinho embaixo, azul em cima, as fileiras da frente descobertas, a laje de concreto por cima das de
     trás e das cabines de vidro, sobre pilares; a ponta do sul do telhado é de telha escura;
   · EMBAIXO (leste), a comprida debaixo do telhado claro de zinco, em pilares azuis, com as cadeiras brancas na frente, colada na avenida;
   · À DIREITA (norte) NÃO TEM ARQUIBANCADA (dono, 14/11/2026: "o gol oeste do Passo d'Areia não tem arquibancada"): é o prédio do clube, com o
     paredão claro das placas e as portas escuras no térreo;
   · À ESQUERDA (sul), o fundo menor, coberto, com as piscinas e o estacionamento atrás.
   ESTIMADO: as alturas. As torcidas são escolha minha. */
import { PATIO, TORRE } from '../medir.mjs';
import { MURO, PAINEIS } from '../fachada.mjs';
const RAD = Math.PI / 180, A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360, R = (a, b) => ({ a, b, r: 0.5 });
const PAREDAO = '#d8d2c5', AZ = '#2f61b3', AZ2 = '#27539b', MAR = '#1f3b70', MAR2 = '#1a3261', BR = '#e9ebec', AM = '#e3c33a', ZINCO = '#cfd0cf', LAJE = '#b3b2ac', PAREDE = '#dfe3e6';
const OV = 43.6, OF = 57, SU = -54.6, SF = -66, LV = -37.4, LF = -48.6, O0 = 53.4, O1 = -53.6, S0 = 40.6, S1 = -35.6, L0 = -52.4, L1 = 53;
const TERRENO = PATIO([[A(O0, OV), A(O1, OV), 'v', OV], [A(SU, S0), A(SU, S1), 'u', SU], [A(L0, LV), A(L1, LV), 'v', LV]], [-58, 56.4, -40, 46]);
const CAD = { padrao: 'fracoes', mistura: 0.3, celula: 0.6, corredor: 0, larguraEscada: 1.4, corEscada: AM, corEspelhoEscada: '#c4a62c', corDegrau: '#8f9499', vomitorios: false, paredeAtras: true, corFachada: PAREDE, corLado: PAREDE, corMureta: AZ, reto: true };
const PISO = { tipo: 'vazio' };
const ESCO = [46, 35.4, 24.8, 14.2, 3.6, -7, -17.6, -28.2, -38.8, -49.4], ESCL = [-46, -35.4, -24.8, -14.2, -3.6, 7, 17.6, 28.2, 38.8, 49.4], ESCS = [34, 22, 10, -2, -14, -26];
/* os pilares em T das três coberturas */
const MAO = (p, q, h, av, cor) => ({ de: p, ate: q, esp: 0.35, cor, cobertura: true, perfil: [[0, 0], [0.5, 0], [0.5, h - 1.6], [av, h - 0.5], [av, h - 0.1], [-2, h - 0.1], [-2, h - 0.6], [0, h - 1]] });
const teto = (u0, u1, v0, v1, y, cor, dh = 0) => ({ pontos: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], y, h: 0.35, cor, cobertura: true, ...(dh ? { inclina: dh } : {}) });

export default {
  id: 'estadio-passo-dareia', nome: "Passo d'Areia", clubes: ['sao-jose'], norte: 355.7, vazado: 0.36, folga: 24,
  corEscada: AM, chao: { cor: '#86827a' }, campo: { corMargem: '#3f8a4a' }, corMureta: AZ, muro: { cor: PAREDE },
  alambrado: { h: 1.6, cor: '#dfe3e6', corTela: '#cfd8e2', opacidade: 0.1, corBase: AZ, limiar: 1 },
  aneis: [
    { dentro: { a: 54.2, b: 42.6, forma: 'raios', raios: Array.from({ length: 720 }, (_, i) => { const g = i * Math.PI / 360, c = Math.cos(g), s = Math.sin(g); return Math.round(Math.min(54.2 / Math.max(1e-9, Math.abs(c)), (s > 0 ? 42.4 : 36.6) / Math.max(1e-9, Math.abs(s))) * 100) / 100; }) }, fora: TERRENO, h: [0.1, 0.1], trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#a8a59c' }] },
    { dentro: R(80, OV), fora: R(80, OF), reto: true, h: [1.2, 8], trechos: [
      /* EM CIMA, a social; À ESQUERDA, o fundo do sul; EMBAIXO, a comprida */
      { ...CAD, de: A(O0, OV), ate: A(O1, OV), dentro: R(80, OV), fora: R(80, OF), h: [1.4, 8], fileiras: 15, fracoes: [[0.5, MAR], [1, AZ]], escadasEm: ESCO.map(u => A(u, OV)) }, { de: A(O1, OV), ate: A(SU, S0), ...PISO },
      { ...CAD, de: A(SU, S0), ate: A(SU, S1), dentro: R(-SU, 80), fora: R(-SF, 80), h: [1.2, 6.8], fileiras: 12, fracoes: [[0.22, BR], [1, AZ]], escadasEm: ESCS.map(v => A(SU, v)) }, { de: A(SU, S1), ate: A(L0, LV), ...PISO },
      { ...CAD, de: A(L0, LV), ate: A(L1, LV), dentro: R(80, -LV), fora: R(80, -LF), h: [1.2, 7], fileiras: 12, fracoes: [[0.25, BR], [0.62, AZ], [1, MAR]], escadasEm: ESCL.map(u => A(u, LV)) }, { de: A(L1, LV), ate: A(O0, OV) + 360, ...PISO }] }
  ],
  fachada: { cor: PAREDE },
  telhados: [
    /* a laje da social, com o pedaço de telha escura; o zinco do leste, em panos; o do sul */
    teto(O1, O0, 46.4, 61.5, 12.6, LAJE), teto(O1, -23.4, 54, 61.4, 12.8, '#5f6166'), ...Array.from({ length: 14 }, (_, i) => teto(L0 - 1 + i * 7.6, L0 - 1 + (i + 1) * 7.6, -39.4, -49.2, 10.6, i % 2 ? ZINCO : '#c5c6c5', { de: [0, -39.4], ate: [0, -49.2], dh: -0.8 })), ...Array.from({ length: 10 }, (_, i) => teto(-66.4, -53.2, S1 - 1 + i * 7.8, S1 - 1 + (i + 1) * 7.8, 9.6, i % 2 ? '#c4c5c3' : '#bcbdbb', { de: [-53.2, 0], ate: [-66.4, 0], dh: -0.8 })),
    /* o prédio do norte: o telhado largo em duas águas */
    { pontos: [[55.6, -49.4], [67, -49.4], [67, 45], [55.6, 45]], y: 12.4, h: 0.4, cor: '#cfcdc7' }, { pontos: [[67, -49.4], [80, -49.4], [81.4, 45], [67, 45]], y: 12.6, h: 0.4, cor: '#c2bfb7' }],
  laminas: [...ESCO.map(u => MAO([u - 5, 58], [u - 5, 57], 12.6, 11, '#9fa3a6')), ...ESCL.map(u => MAO([u - 5, -48.8], [u - 5, -47.8], 10.6, 8.6, AZ)), ...ESCS.map(v => MAO([-66, v + 5], [-65, v + 5], 9.6, 12, AZ))],
  blocos: [
    /* OESTE: as cabines de vidro no alto, a parede de trás, a testeira azul e os bancos de reserva */
    { u: 0, v: 58.6, w: 105, d: 3, h: 4, y: 8, cor: '#4b5a68', cobertura: true }, { u: 0, v: 56.9, w: 105, d: 0.3, h: 0.8, y: 8, cor: BR, cobertura: true }, ...Array.from({ length: 18 }, (_, i) => ({ u: -52 + i * 6.1, v: 56.9, w: 0.4, d: 0.3, h: 4, y: 8, cor: BR, cobertura: true })), { u: 0, v: 61, w: 107, d: 0.5, h: 12.6, cor: '#d5d3cb' }, { u: 0, v: 46.2, w: 107, d: 0.3, h: 1, y: 11.8, cor: AZ, cobertura: true },
    ...[[-1, 11], [10.4, 4], [21, 11]].flatMap(([u, w]) => [{ u, v: 41, w, d: 1.7, h: 0.2, y: 1.9, cor: '#dfe6ec' }, { u, v: 41.8, w, d: 0.12, h: 1.9, cor: '#c5d3e0' }]),
    /* LESTE e SUL: as testeiras azuis e o muro da avenida, com os portões */
    { u: 0.4, v: -39.2, w: 107, d: 0.3, h: 0.9, y: 10, cor: AZ, cobertura: true }, { u: -53, v: 2, w: 0.3, d: 78, h: 0.9, y: 9, cor: AZ, cobertura: true }, /* (a avenida, das fotos da rua, 28/12/2026: as lojas de porta de enrolar azul debaixo do toldo de telha, a faixa azul, a parede branca com as colunas de treliça
       e o zinco no alto) */
    { u: 0.4, v: -49, w: 107, d: 0.4, h: 8.4, cor: '#dcd8cd' }, { u: 0.4, v: -49.3, w: 107, d: 0.3, h: 1.9, y: 3.8, cor: '#234f8f' }, { u: 0.4, v: -49.4, w: 107.4, d: 0.4, h: 2.9, y: 8.2, cor: '#a3adb1' }, { u: 0.4, v: -50.2, w: 107, d: 2.2, h: 0.14, y: 3.6, cor: '#9aa2a4' }, ...PAINEIS([-53, -49.3], [53.8, -49.3], { n: 24, vao: 0.06, y: 0.2, h: 3.1, cores: ['#2f5f9f', '#2f5f9f', '#2b5893', '#33383d', '#2f5f9f', '#2b5893', '#2f5f9f', '#4a5358'] }), ...Array.from({ length: 11 }, (_, i) => ({ u: -53 + i * 10.68, v: -49.75, w: 0.2, d: 0.8, giro: 90, h: 4.6, y: 3.8, cor: '#dfe2e2', xis: { n: 5, colunas: 1, esp: 0.14 } })), ...Array.from({ length: 25 }, (_, i) => ({ u: -53 + i * 4.45, v: -49.5, w: 0.3, d: 0.3, h: 3.6, cor: '#dfe3e6' })),
    ...MURO([[-57, -50.4], [-97, -50.4]], 2.6, [[2.6, '#c9c5b9']], { pilar: [4.4, '#d5d1c6'], portoes: [[-66, -50.4, 4, '#2b4a86', 2.8]] }),
    /* NORTE: o prédio do clube atrás do gol, a faixa escura das portas e as placas lisas do alto */
    { u: 68, v: -2.2, w: 24, d: 93, h: 12.4, cor: PAREDAO }, { u: 55.8, v: -2, w: 0.3, d: 84, h: 3, cor: '#2a2f36' }, ...Array.from({ length: 12 }, (_, i) => ({ u: 55.7, v: -44 + i * 7.7, w: 0.4, d: 0.6, h: 12, cor: '#c4bdae' })), ...[[2, 20, '#2e7a57'], [26, 8, '#c8443f'], [17, 7, '#b9b2a2'], [-15, 12, '#b9b2a2'], [-26, 6, '#2f4a8f']].map(([v, d, cor]) => ({ u: 55.7, v, w: 0.3, d, h: 2.6, y: 7.8, cor })),
    /* (a face da rua do norte: o muro pintado de verde, rosa e branco, liso, o vão escuro de postes e o zinco; o painel alto de zinco da esquina) */
    ...PAINEIS([80.6, 44.6], [80, -49.2], { n: 22, vao: 0, y: 0.1, h: 2.9, cores: ['#5fae7a', '#e6e6e0', '#3f8a63', '#d9a9ae', '#e6e6e0', '#79c08d', '#4f9a70'] }), { u: 80.5, v: -2, w: 0.3, d: 93, h: 2.1, y: 3.2, cor: '#2c2b2a' }, ...Array.from({ length: 20 }, (_, i) => ({ u: 80.7, v: -48 + i * 4.85, w: 0.25, d: 0.25, h: 2.2, y: 3.1, cor: '#8a5a44' })), { u: 80.6, v: -2, w: 0.35, d: 94, h: 7, y: 5.3, cor: '#a7b0b3' }, { u: 68, v: -49.2, w: 25, d: 0.4, h: 3, cor: '#e0ded6' }, { u: 68, v: -49.2, w: 25.4, d: 0.5, h: 9.6, y: 3, cor: '#9fa9ad' }, { u: 76, v: -49.6, w: 1.8, d: 0.1, h: 6, y: 4.6, cor: '#dfe3e6' },
    /* o puxadinho do canto sudeste e as ligações dos cantos */
    { u: -58, v: -43, w: 9, d: 9, h: 4, cor: '#dedbd2' }, { u: -58, v: 51, w: 8, d: 18, h: 6, cor: '#8f8c84' },
    ...[[-17, 64], [30, 64], [-28, -52.4], [36, -52.4]].flatMap(([u, v]) => TORRE(u, v, { h: 27, base: 1, topo: 0.9, painel: [4.6, 3.4], cores: ['#a9adb0', '#b9bdbf'] }))
  ],
  vista: [-30, 7, 30, 10, 5, -44, 72],
  entorno: [
    { tipo: 'ruas', cor: '#6d6a67', lista: [[11, [[-220, -54], [220, -56]]], [10, [[-220, -73], [220, -75]]], [11, [[90, -200], [90, 200]]], [14, [[-148, 200], [-142, 60], [-150, -20], [-166, -90]]], [8, [[-28, 66], [-26, 200]]]] },
    { tipo: 'grama', u: 0, v: -64, w: 180, d: 7, cor: '#7f8a5c' }, { tipo: 'arvores', pts: [[18, -65, 6], [26, -66, 5], [58, -65, 9], [64, -64, 6], [40, -76, 8], [96, -65, 5], [126, -66, 7], [-124, -64, 5], [-62, -64, 4], [-26, 80, 8], [-24, 70, 8], [38, 74, 9], [36, 86, 8], [78, 58, 7], [82, 78, 6]] },
    { tipo: 'piso', pts: [[-152, -78], [-40, -78], [-40, -150], [-152, -150]], padrao: 'liso', cor: '#b39a7c' }, { tipo: 'casas', u: 40, v: -100, nu: 7, nv: 3, passo: 15 }, { tipo: 'casas', u: 132, v: -96, nu: 3, nv: 3, passo: 15 },
    { tipo: 'predio', u: 112, v: -29, w: 17, d: 34, h: 8, cor: '#a5a8aa', cor2: '#d5d2c9' }, { tipo: 'predio', u: 134, v: -26, w: 20, d: 24, h: 6, cor: '#bdbbb4', cor2: '#d5d2c9' }, { tipo: 'quadra', u: 114, v: 11, w: 28, d: 15, cor: '#4a5a96' }, { tipo: 'predio', u: 158, v: 2, w: 14, d: 36, h: 14, cor: '#8f8c86', cor2: '#c9c5bb' }, { tipo: 'casas', u: 128, v: 52, nu: 3, nv: 2, passo: 15 }, { tipo: 'predio', u: 146, v: 116, w: 44, d: 50, h: 9, cor: '#a9abab', cor2: '#cfccc3' },
    { tipo: 'predio', u: 8, v: 74, w: 45, d: 14, h: 15, cor: '#c9c6bd', cor2: '#c98f6b' }, { tipo: 'casas', u: 66, v: 84, nu: 3, nv: 3, passo: 14 }, { tipo: 'predio', u: 24, v: 110, w: 30, d: 34, h: 9, cor: '#b9b7b0', cor2: '#d5d2c9' }, { tipo: 'grama', u: -58, v: 76, w: 40, d: 18, cor: '#7d8f55' }, { tipo: 'predio', u: -58, v: 99, w: 46, d: 16, h: 11, cor: '#3a4657', cor2: '#d5d2c9' }, { tipo: 'casas', u: -112, v: 92, nu: 4, nv: 3, passo: 15 },
    { tipo: 'predio', u: -97, v: 49, w: 30, d: 20, h: 9, cor: '#3a4657', cor2: '#cfccc3' }, { tipo: 'predio', u: -128, v: 40, w: 22, d: 36, h: 8, cor: '#8d8a84', cor2: '#cfccc3' }, { tipo: 'arvores', u: -82, v: 27, w: 24, d: 28, n: 16 }, { tipo: 'piscina', u: -92, v: -1, w: 8, d: 15 }, { tipo: 'piscina', u: -80, v: -1, w: 8, d: 15 }, { tipo: 'predio', u: -122, v: -9, w: 34, d: 26, h: 8, cor: '#3a4657', cor2: '#d5d2c9' }, { tipo: 'estacionamento', u: -110, v: -36, w: 70, d: 22, cheio: 0.1, cor: '#77736e' }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, a avenida do leste; a casa 2, a esquina do norte; a visitante, o
     estacionamento do sul. Pra sessão dos arredores */
  entradas: { rumo: 355.7, centro: [-30.006605, -51.173578], meioDoCampo: [-3.4, -1.5], pontos: [{ k: 'entrada', de: 'sao-jose', u: 6, v: -52 }, { k: 'entrada', de: 'sao-jose', u: 84, v: -46 }, { k: 'entrada', de: 'visitante', u: -70, v: -42 }] },
  jogo: { mandante1: [238, 274], mandante2: [72, 108], mandante3: [296, 316], visitante: [164, 196], tunelMandante: 256, tunelVisitante: 180, folgaPM: 5,
          fracao: { mandante1: 0.65, mandante2: 0.5, mandante3: 0.65, visitante1: 0.65, visitante2: 0.65, visitante3: 0.65 },
          torcidas: { os_farrapos: 'mandante1' } }
};
