/* BOCA DO LOBO (Esporte Clube Pelotas, Pelotas) — o azul, a coberta e a faixa LOBÃO A MAIOR PAIXÃO vêm das fotos de referência de 14/11/2026; a
   planta e as letras foram medidas de novo em 26/12/2026 em quatro satélites. O rumo é 199,3 e o meio do campo fica em (2; 1,9) do contorno do
   mapa. No quadro a GERAL fica à ESQUERDA (norte), o fundo do 1908 à direita, a arquibancada E C P e a avenida em cima e a COBERTA embaixo.
   Quatro lados diferentes, de degrau de cimento: de cima o piso está gasto, cinza; de frente a face dos degraus é azul, como nas fotos. As letras
   e as escadas são amarelas.
   · EM CIMA, a comprida, 20 m de fundo, com E C P, seis escadas e duas bocas; nas pontas, a casa de telha e o prédio da esquina com a tenda;
   · À DIREITA, a do 1908, 14 m, que não pega o fundo inteiro; atrás dela, o corredor e o muro com a faixa;
   · À ESQUERDA, a GERAL, a mais funda (28 m), também com 1908 (o "círculo do escudo" da ficha antiga era o 9), com a boca grande do túnel;
   · EMBAIXO, o lance baixo ao longo do campo; atrás dele, metade descoberta e metade a COBERTA, de cadeira azul, debaixo da marquise de nervuras;
     na esquina, o quiosque redondo; no canto do norte, o terreno de demolição.
   ESTIMADO: as alturas. As torcidas são escolha minha. */
import { PATIO, TORRE } from '../medir.mjs';
import { MURO as MURAR, PAINEIS } from '../fachada.mjs';
const RAD = Math.PI / 180, A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360, R = (a, b) => ({ a, b, r: 0.5 });
const CIM = '#7d7f84', CIM2 = '#737579', AZ = '#2f61a6', AM = '#dcc04a', CONC = '#a39e93', MURO = '#3c5f95';
/* as frentes e os fundos (já no meio do campo) */
const EV = 40.6, EF = 60.6, DU_ = 64, DF = 78, GU = -62, GF = -90, BV = -49.6, BF = -56, E0 = 49, E1 = -54, N0 = -23, N1 = 36, G0 = 36, G1 = -43, B0 = -37, B1 = 38;
const TERRENO = PATIO([[A(DU_, N0) - 360, A(DU_, N1), 'u', DU_], [A(E0, EV), A(E1, EV), 'v', EV], [A(GU, G0), A(GU, G1), 'u', GU], [A(B0, BV), A(B1, BV), 'v', BV]], [-62, 64, -49.6, 40.6]);
const FACE = (f, c) => c === AM ? AM : AZ;
const DEG = { reto: true, cor: CIM, cor2: CIM2, padrao: 'mosaico', mistura: 0.4, semCadeiras: true, espelhoPintado: true, corEspelho: FACE, passoFileira: 0.5, celula: 0.45, corredor: 0, larguraEscada: 1.4, corEscada: '#b9ad72', corEspelhoEscada: AM, vomitorios: false, paredeAtras: true, parapeito: 1, corFachada: MURO, corLado: MURO, corMureta: '#2c4f8a', corTexto: AM };
const NADA = { tipo: 'vazio' }, B = (l, larg, fundo, f) => ({ angulos: l, larg, fundo, f, cor: '#23262b', corParapeito: AZ });
const teto = (u0, u1, v0, v1, y, cor, h = 0.35) => ({ pontos: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], y, h, cor, cobertura: true });
const LAMINA = (u, cor, p, e = 0.4) => ({ de: [u, -55], ate: [u, -56], esp: e, cor, cobertura: true, perfil: p });

export default {
  id: 'estadio-boca-do-lobo', nome: 'Boca do Lobo', clubes: ['pelotas'], norte: 199.3, vazado: 0.4, folga: 24,
  corEscada: AM, chao: { cor: '#86827b' }, campo: { corMargem: '#4b8f4d' }, corMureta: '#2c4f8a', muro: { cor: MURO },
  alambrado: { h: 2, cor: '#8f9aa8', corTela: '#8f9aa8', opacidade: 0.12, corBase: '#2c4f8a', limiar: 1 },
  aneis: [
    { dentro: { a: 60, b: 39.4, r: 1 }, fora: TERRENO, h: [0.1, 0.1], trechos: [{ de: 0, ate: 180, tipo: 'passagem', cor: '#5b8a4e' }, { de: 180, ate: 360, tipo: 'passagem', cor: '#ab9d84' }] },
    { dentro: R(80, EV), fora: R(80, EF), reto: true, h: [1.6, 9], trechos: [
      { ...DEG, de: A(DU_, N0) - 360, ate: A(DU_, N1), dentro: R(DU_, 80), fora: R(DF, 80), h: [1.6, 8.4], texto: '1908', textoLargura: 0.94, textoAltura: 0.52, escadasEm: [-10.4, 6.6, 25].map(v => A(DU_, v)).map(x => x > 180 ? x - 360 : x) }, { de: A(DU_, N1), ate: A(E0, EV), ...NADA },
      { ...DEG, de: A(E0, EV), ate: A(E1, EV), dentro: R(80, EV), fora: R(80, EF), h: [1.6, 9.4], texto: 'E   C   P', textoLargura: 0.36, textoAltura: 0.5, escadasEm: [39, 22, 5.6, -9, -23, -41].map(u => A(u, EV)), vomitorios: B([A(27, EV), A(-24.4, EV)], 4, 4.4, 0.38) }, { de: A(E1, EV), ate: A(GU, G0), ...NADA },
      { ...DEG, de: A(GU, G0), ate: A(GU, G1), dentro: R(-GU, 80), fora: R(-GF, 80), h: [1.6, 14.5], texto: '1908', textoLargura: 0.92, textoAltura: 0.36, textoMeio: 0.52, escadasEm: [11.4, -6, -26].map(v => A(GU, v)), vomitorios: B([A(GU, 17.6)], 6.4, 8, 0) }, { de: A(GU, G1), ate: A(B0, BV), ...NADA },
      { ...DEG, de: A(B0, BV), ate: A(B1, BV), dentro: R(80, -BV), fora: R(80, -BF), h: [1.2, 4], escadasEm: [-17, 2, 20].map(u => A(u, BV)), faixaBase: null }, { de: A(B1, BV), ate: A(DU_, N0), ...NADA }] },
    /* atrás do lance baixo: a metade descoberta e a COBERTA, de cadeira azul */
    { dentro: R(80, -BF), fora: R(80, 68.4), reto: true, h: [4.6, 9.6], corredorFrente: 1.2, trechos: [
      { ...DEG, de: A(B0, BF), ate: A(-3, BF), h: [4.6, 8.4], escadasEm: [A(-17, BF)] }, { ...DEG, semCadeiras: false, espelhoPintado: false, corEspelho: undefined, passoFileira: undefined, celula: 0.6, cor: '#2f5c9e', cor2: '#27508c', de: A(-3, BF), ate: A(B1, BF), h: [4.8, 11.4], escadasEm: [6.4, 17, 27.6].map(u => A(u, BF)) }, { de: A(B1, BF), ate: A(B0, BF) + 360, ...NADA }] }
  ],
  fachada: { cor: MURO },
  telhados: [{ ...teto(-3.4, 38.4, -55, -70.4, 15.6, '#8f8b81', 0.5), inclina: { de: [0, -55], ate: [0, -70.4], dh: 3.8 } }],
  laminas: [
    /* as nervuras da marquise e as duas empenas azuis */
    ...Array.from({ length: 9 }, (_, i) => LAMINA(-3 + i * 5.1, '#b5b0a4', [[0, 16], [15.4, 19.8], [15.4, 21.6], [9, 19.6], [0, 16.6]], 0.6)), ...[-3.4, 38.4].map(u => LAMINA(u, AZ, [[4, 0], [15.4, 0], [15.4, 21.4], [0, 16.6], [0, 15.4], [10.4, 13.4], [4, 5]])),
    ...[2, 12, 22, 32].map(u => LAMINA(u, '#a9a498', [[12.6, 10], [13.6, 10], [13.6, 19.2], [6, 17.3], [12.6, 15.6]], 0.6))],
  blocos: [
    /* (das fotos da rua, 28/12/2026) na avenida, o fundo da arquibancada é um prédio: as lojas azuis, a sacada, a faixa azul e o andar amarelo de janelas, entre
       colunas; na rua da coberta, o muro azul alto, com o pedaço amarelo na esquina dela */
    { u: -3, v: 61.6, w: 104, d: 1.8, h: 9.6, cor: '#d9bd63' }, { u: -3, v: 62.7, w: 104, d: 0.5, h: 5.6, cor: '#2f74c4' }, ...PAINEIS([-55, 63], [49, 63], { n: 18, vao: 0.14, y: 0.1, h: 2.9, cores: ['#23507f', '#2b2e33', '#285a94', '#8f9599', '#23507f', '#3a3f45'] }), ...PAINEIS([-55, 63], [49, 63], { n: 18, vao: 0.1, y: 4, h: 0.9, cor: '#1f3550' }), ...PAINEIS([-55, 62.6], [49, 62.6], { n: 18, vao: 0.6, y: 6.8, h: 1.4, cor: '#4a525a' }), ...Array.from({ length: 19 }, (_, i) => ({ u: -55 + i * 5.78, v: 62.9, w: 0.5, d: 0.7, h: 9.6, cor: i % 6 ? '#3a7cc6' : '#d9d3c2' })),
    ...MURAR([[-90, -46], [-90, -73.4], [-6, -74.6]], 3.6, [[3.6, '#2b6db8']], { portoes: [[-26, -74.4, 4.6, '#234f86', 3.2]] }), ...MURAR([[-6, -74.6], [40, -75]], 5.4, [[5.4, '#2b6db8']], { pilar: [7.6, '#d9b84a'] }), { u: -4, v: -74.9, w: 5, d: 0.5, h: 5.4, cor: '#dcb94c' },
    /* o 1908: o corredor e o muro com a faixa amarela virada pro campo */
    { u: 83.6, v: 6.6, w: 2.4, d: 60, h: 7, cor: '#b3ada0' }, { u: 79.4, v: 6.6, w: 0.3, d: 59, h: 2.2, y: 8.6, cor: AM }, ...[[21, 11, 'LOBÃO'], [7.4, 12.6, 'A MAIOR'], [-7, 12, 'PAIXÃO']].map(([v, d, texto]) => ({ u: 79.2, v, w: 0.12, d, h: 1.9, y: 8.75, giro: 180, cor: AM, texto, textoFace: true, corTexto: AZ, textoAltura: 0.76, textoLargura: 0.88 })),
    /* a coberta: os refletores da beira, a parede das cabines */
    { u: 17.5, v: -54.9, w: 41, d: 0.3, h: 0.9, y: 15.7, cor: '#dfe3e6', cobertura: true }, { u: 17.5, v: -68.6, w: 41, d: 0.4, h: 5, y: 11.6, cor: '#d9bd4c', cobertura: true }, { u: 17.5, v: -68.3, w: 38, d: 0.3, h: 1.6, y: 13.4, cor: '#33393f', cobertura: true }, { u: 0.6, v: -72.6, w: 75, d: 0.4, h: 3.4, cor: '#c9c2b2' }, { u: 0.6, v: -72.9, w: 75, d: 0.3, h: 1.2, cor: AZ },
    ...[[-38, 6], [-27, 9], [-4, 11], [6, 12]].flatMap(([u, w]) => [{ u, v: -40.6, w, d: 1.8, h: 0.2, y: 1.9, cor: '#d5d8dc' }, { u, v: -41.5, w, d: 0.12, h: 1.9, cor: '#8fa3c2' }]), { u: -13, v: -45, w: 16, d: 3.6, h: 0.05, y: 0.15, cor: '#8f97ab' },
    /* as casas dos cantos: a de telha, o prédio da esquina com a tenda branca, a sede e o quiosque redondo */
    { u: -61.6, v: 54, w: 15.4, d: 15, h: 7, cor: '#dcd3c2' }, ...[0, 1, 2, 3].map(k => ({ u: -61.6, v: 54, w: 16 - k * 3.4, d: 15.6 - k * 3.4, h: 0.7, y: 7 + k * 0.7, cor: k === 3 ? '#cfd0cc' : k % 2 ? '#a95a3b' : '#b8664a' })), { u: -82, v: 55.4, w: 15, d: 12, h: 4, cor: '#b9b5a4' }, { u: -76, v: 43, w: 24, d: 10, h: 3, cor: '#77746e' },
    { u: 73, v: 51.4, w: 30, d: 15, h: 7, cor: '#c2b9a9' }, { u: 68.4, v: 41, w: 17.6, d: 8, h: 0.3, y: 9, cor: '#f1f1ee' }, ...[60, 77].flatMap(u => [37.4, 44.6].map(v => ({ u, v, w: 0.25, d: 0.25, h: 9, cor: '#b9b5aa' }))), { u: 52.4, v: 52, w: 4, d: 9, h: 3, cor: '#e9ebec' },
    { u: 71, v: -30, w: 19, d: 7, h: 4.4, cor: '#c9c1b2' }, { u: 48.6, v: -62, w: 19, d: 17, h: 6, cor: '#77736d' }, { u: 69, v: -59, w: 17, d: 17, h: 3.6, redondo: true, cor: '#c2b291' }, ...[0, 1, 2, 3, 4].map(k => ({ u: 69, v: -59, w: 18.6 - k * 4, d: 18.6 - k * 4, h: 0.8, y: 3.6 + k * 0.8, redondo: true, cor: k % 2 ? '#d5c293' : '#cbb786' })), { u: -46.6, v: -60, w: 5, d: 20, h: 4, cor: '#8f8c85' },
    ...[[-29, 63], [28, 63], [-93, 22], [-93, -26], [-9, -71.4], [42, -71.4]].flatMap(([u, v]) => TORRE(u, v, { h: u < -80 ? 32 : 28, base: 1.1, topo: 0.9, painel: [4.6, 3.4], cores: ['#a9a69d', '#b9b6ad'] }))
  ],
  vista: [-26, 7, 30, 14, 5, -56, 70],
  entorno: [
    { tipo: 'ruas', cor: '#6d6b6c', lista: [[15, [[-220, 72], [220, 73]]], [12, [[-220, -82], [220, -84]]], [9, [[-99, 66], [-98, -76]]], [9, [[-101, 80], [-170, 130]]], [9, [[104, -200], [104, 200]]], [9, [[124, -200], [124, 200]]], [9, [[84, -30], [104, -30]]]] },
    { tipo: 'piso', pts: [[-86, -46], [-50, -46], [-50, -72], [-86, -72]], padrao: 'liso', cor: '#b5a288' }, { tipo: 'arvores', u: 114, v: 10, w: 12, d: 200, n: 40 }, { tipo: 'arvores', u: 96, v: 6, w: 8, d: 56, n: 9 }, { tipo: 'grama', u: 0, v: -120, w: 196, d: 60, cor: '#5b7f42' }, { tipo: 'arvores', u: -70, v: -108, w: 60, d: 34, n: 32 }, { tipo: 'arvores', u: 46, v: -108, w: 90, d: 40, n: 50 }, { tipo: 'arvores', u: 64, v: 98, w: 44, d: 28, n: 22 }, { tipo: 'arvores', pts: [[-49, -58, 4], [-88, 42, 5]] },
    { tipo: 'predio', u: 18, v: 108, w: 28, d: 56, h: 9, cor: '#8b8d91', cor2: '#d5d3cc' }, { tipo: 'predio', u: -98, v: 118, w: 30, d: 24, h: 7, cor: '#b9b5aa', cor2: '#d5d3cc' }, { tipo: 'casas', u: -32, v: 98, nu: 5, nv: 2, passo: 13 }, { tipo: 'casas', u: -124, v: 10, nu: 3, nv: 6, passo: 14 }, { tipo: 'casas', u: -124, v: -56, nu: 3, nv: 1, passo: 14 }, { tipo: 'casas', u: -128, v: -110, nu: 3, nv: 3, passo: 14 }, { tipo: 'casas', u: 146, v: 10, nu: 2, nv: 9, passo: 14 }, { tipo: 'casas', u: 146, v: -110, nu: 2, nv: 3, passo: 14 }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, a avenida, no meio da arquibancada E C P; a casa 2, a rua da coberta; a
     visitante, a rua da esquina do 1908. Pra sessão dos arredores */
  entradas: { rumo: 199.3, centro: [-31.760997, -52.335998], meioDoCampo: [2, 1.9], pontos: [{ k: 'entrada', de: 'pelotas', u: 0, v: 63 }, { k: 'entrada', de: 'pelotas', u: -26, v: -75 }, { k: 'entrada', de: 'visitante', u: 90, v: -28 }] },
  jogo: { mandante1: [164, 204], mandante2: [72, 108], mandante3: [276, 300], visitante: [-12, 24], tunelMandante: 186, tunelVisitante: 4, folgaPM: 5,
          fracao: { mandante1: 0.6, mandante2: 0.6, mandante3: 0.7, visitante1: 0.65, visitante2: 0.65, visitante3: 0.65 },
          torcidas: { forca_jovem_pelotas: 'mandante1' } }
};
