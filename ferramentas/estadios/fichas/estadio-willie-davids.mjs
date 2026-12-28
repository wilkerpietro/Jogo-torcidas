/* WILLIE DAVIDS (Estádio Regional — Maringá Futebol Clube, Maringá) — a coberta por dentro vem das fotos de referência de 15/11/2026; o resto foi
   medido de novo em 26/12/2026 no satélite de perto (8 px/m). O rumo é 0,8 e o meio do campo fica em (-0,5; 3,3) do contorno do mapa. No quadro
   o NORTE fica à DIREITA e o OESTE (a coberta) em cima. O estádio fica em cima de um aterro gramado, com a pista vermelha em volta do campo.
   A ARQUIBANCADA É UMA SÓ, de um lance: um anel contínuo de degrau de cimento, raso nas curvas (6 a 7 m) e que se alarga em arco no lado leste
   (23 m no meio). A COBERTA é o trecho oeste desse anel, mais fundo. Não há boca: entra-se POR CIMA, pela rua de asfalto do alto do anel.
   · EM CIMA, a coberta: na frente, que o sol pega, a faixa vermelha no meio e a amarela nas pontas dela; pra dentro, amarelo no meio e vinho dos
     lados (as fotos; o satélite não mostra debaixo do telhado); o telhado em leque de oito panos claros;
   · O RESTO, cimento cinza com dezoito escadas amarelo-claras;
   · atrás do leste, o prédio baixo com as caixas-d'água nas duas pontas e a escadaria da entrada.
   ESTIMADO: as alturas e a fundura da coberta. AS TORCIDAS são escolha minha: não achei mapa de setores. */
import { CURVA, PE, OFFSET, TORRE } from '../medir.mjs';
import { MURO, EMVOLTA } from '../fachada.mjs';
const DU = 0.5, DV = -3.3, S = l => l.map(([u, v]) => [u + DU, v + DV]), CIM = '#a3a39f', CIM2 = '#96969a', ESCADA = '#e0d9a4', VIN = '#8e3b34', VIN2 = '#7e332d', AM = '#d9b23a', AM2 = '#c9a233', VERM = '#a94a3e', AZE = '#2a3558';
const PE0 = CURVA(S([[97.5, 0], [95.5, 19], [90, 35.6], [83, 45.4], [75.5, 53.6], [66, 56.6], [50, 55.6], [30, 55], [0, 55], [-30, 55], [-50, 55.6], [-66, 57], [-76, 54.6], [-82, 47], [-88.5, 39], [-93, 28], [-96.4, 16.6], [-97, 0], [-96.4, -9], [-94.6, -18.2], [-88.6, -30.4], [-78, -41.4], [-65, -47.8], [-50, -49], [-25, -49], [0, -49], [25, -49], [49, -49], [64, -48], [77.6, -41.4], [88, -30.4], [93.6, -19], [96.6, -9]]), 97, 55);
const FIM = CURVA(S([[102.4, 0], [100.6, 19.4], [95.6, 37.4], [91, 48], [84.4, 60.6], [74, 71], [58, 80], [38, 86.6], [18, 89.4], [0, 90], [-18, 89.4], [-38, 86.6], [-58, 80], [-73, 71.4], [-84, 60.6], [-90, 50], [-95.4, 40.6], [-99.6, 28], [-102.4, 16.6], [-103.6, 0], [-103, -9], [-100.4, -20.8], [-93.6, -33.6], [-83.4, -46.2], [-70.4, -56.6], [-54, -64], [-36.6, -68.6], [-18.4, -71.2], [0, -72], [18.6, -71.2], [36.6, -68.4], [53.4, -64], [69.4, -57], [81.6, -47], [93.4, -34], [99.6, -20.6], [102, -9]]), 102, 72);
const RUA = OFFSET(FIM, a => a > 45 && a < 135 ? 6 : 8.6, 111, 80), af = (u, v) => PE(PE0, [u + DU, v + DV]), volta = a => a > 130 ? a - 360 : a;
const N0 = af(71, 55.4), S0 = af(-71, 56.4) - 360;
/* as escadas, uma a uma, pela beira de dentro */
const ESC = [[-76, 54.6], [-88.5, 39], [-96.4, 16.6], [-94.6, -18.2], [-88.6, -30.4], [-78, -41.4], [-65, -47.8], [-50, -49], [-33.4, -49], [-17, -49], [-0.4, -49], [16, -49], [32.6, -49], [49, -49], [64, -48], [77.6, -41.4], [88, -30.4], [93.6, -19], [97.4, 0.4], [95.5, 19], [90, 35.6], [75.5, 53.6]].map(p => volta(af(...p))).sort((a, b) => a - b);
const BASE = { normal: true, inclinacao: 0.42, corredor: 0, vomitorios: false, corLado: '#c9c6bc', corMureta: '#c9c4b6', muretaAlt: 0.9 };
const DEG = { ...BASE, cor: CIM, cor2: CIM2, padrao: 'mosaico', mistura: 0.35, semCadeiras: true, corEspelho: '#bdbdb9', escadaNaBorda: true, larguraEscada: 1.3, corEscada: ESCADA, corEspelhoEscada: '#c9c28f' };
const VAOS = [S0, ...ESC, N0].map((de, i, l) => i < l.length - 1 ? { de, ate: l[i + 1], ...DEG, ...(i ? {} : { escadaNaBorda: false, larguraEscada: 0 }) } : null).filter(Boolean);
/* a coberta, em sete blocos: a cor da frente é a do satélite, a de dentro a das fotos */
const CB = [71, 52, 42, 32.6, 11, -11, -33, -42, -52, -71], COB = CB.slice(0, -1).map((u, i) => { const x = Math.abs((u + CB[i + 1]) / 2), dentro = x < 34 ? [AM, AM2] : i === 0 ? [AZE, '#232c4a'] : [VIN, VIN2], frente = x < 33 ? VERM : x < 43 ? '#cfa04a' : '#a5a39c';
  return { ...BASE, de: af(u, 55.4), ate: af(CB[i + 1], 55.4), cor: dentro[0], cor2: dentro[1], padrao: 'mosaico', mistura: 0.3, celula: 0.8, pisoPintado: true, pintaEm: (p, q, f) => f < 0.27 ? frente : null, escadaNaBorda: i > 0, larguraEscada: i ? 1.4 : 0, corEscada: '#d9d6cc', corredorFrente: 3, paredeAtras: true, corFachada: '#d0ccc0' }; });
/* O TELHADO: oito panos, cada um um pouco abaulado, com a viga em cada dobra */
const FT = S([[-63, 53.8], [-46.6, 61], [-30, 65], [-14.6, 66.6], [0.6, 67], [15.6, 66.6], [31.6, 65.4], [48.4, 61.2], [64.4, 53]]), BT = S([[-85, 74.4], [-67, 90], [-47, 101], [-24, 109], [0, 111.4], [24, 109], [47, 101], [68.4, 89.4], [86.4, 73]]), mix = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
const PANOS = [0, -0.25].flatMap(d => Array.from({ length: 8 }, (_, k) => ({ cobertura: true, cor: d ? '#9b9484' : (i, j) => (i + j) % 3 ? '#cbbd9f' : '#d6c9ad', malha: Array.from({ length: 9 }, (_, i) => { const t = i / 8, a = mix(FT[k], FT[k + 1], t), b = mix(BT[k], BT[k + 1], t); return Array.from({ length: 7 }, (_, j) => { const f = j / 6; return [...mix(a, b, f), 24.6 - 3.4 * f + 1.1 * Math.sin(Math.PI * t) + d]; }); }) })));
const VIGAS = FT.map((p, i) => { const q = BT[i], L = Math.hypot(q[0] - p[0], q[1] - p[1]); return { de: p, ate: mix(p, q, 1 / L), esp: 0.5, cor: '#8f897c', cobertura: true, perfil: [[0, 24.2], [L - 6, 20], [L - 6, 0], [L - 4.6, 0], [L - 4.6, 20.4], [L, 21], [L, 21.5], [0, 24.9]] }; });
const banco = (u, v, w, cor) => [{ u, v, w, d: 2, h: 0.2, y: 2, cor }, { u, v: v + 0.9, w, d: 0.12, h: 2, cor }];

export default {
  id: 'estadio-willie-davids', nome: 'Willie Davids', clubes: ['maringa'], norte: 0.8, vazado: 0.38, folga: 30,
  corEscada: ESCADA, chao: { cor: '#8d776a', esplanada: { a: 136, b: 106, forma: 'elipse' }, corEsplanada: '#6b8f4e' },
  campo: { corMargem: '#a9584c', pista: { dentro: { a: 70.6, b: 36, r: 36 }, fora: { a: 90, b: 46, r: 46 }, cor: '#a9584c', raias: 8 } }, corMureta: '#c9c4b6', muro: { cor: '#c9c4b6' },
  aneis: [
    /* entre a pista e o pé da arquibancada: a grama, e o piso claro na frente da coberta */
    { dentro: { a: 90, b: 46, r: 46 }, fora: PE0, h: [0.1, 0.1], trechos: [{ de: 28, ate: 150, tipo: 'passagem', cor: '#a8a196', semParede: true }, { de: 150, ate: 388, tipo: 'passagem', cor: '#5f8a4c', semParede: true }] },
    { dentro: PE0, fora: FIM, h: [1.8, 11], fileiras: 26, trechos: [...VAOS, ...COB] },
    /* A RUA DO ALTO, em cima do aterro: é por ela que se entra */
    { dentro: FIM, fora: RUA, h: [6, 6], trechos: [{ de: 0, ate: 360, tipo: 'passagem', alt: 6, cor: '#66605f', corFachada: '#6b8f4e' }] }
  ],
  fachada: { cor: '#6b8f4e' }, lonas: PANOS, laminas: VIGAS,
  blocos: [
    /* (da foto da rua, 28/12/2026) o canto da visitante: sem aterro, a parede de pastilha creme de 7 m entre pilares, com a cerca verde do estacionamento */
    ...EMVOLTA(RUA, -44, -8, 6, 0.25, (i, L, giro, u, v) => [{ u, v, w: L + 0.2, d: 0.4, h: 6.9, giro, cor: '#b9b08c' }, { u: u + Math.sin(giro * Math.PI / 180) * 0.4, v: v - Math.cos(giro * Math.PI / 180) * 0.4, w: 0.8, d: 0.8, h: 6.4, giro, cor: '#a59c7c' }]), ...MURO([[96, -92], [128, -58], [138, -20]], 2.4, [[0.3, '#8f8b80']], { pilar: [3, '#2f6b4a'] }),
    /* o gramado de dentro da pista do lado norte, as caixas de salto e o tablado azul */
    { u: 62, v: 8, w: 15, d: 40, h: 0.05, y: 0.08, cor: '#5b8a4a' }, { u: 60, v: 25, w: 6, d: 9, h: 0.5, cor: '#7f86ad' }, { u: -65, v: -7, w: 6, d: 4, h: 0.5, cor: '#6a6fa8' }, { u: 80, v: 33.4, w: 3.4, d: 7, h: 0.08, y: 0.12, giro: 40, cor: '#c9c4b8' },
    ...banco(-10, 48.6, 8, '#eeeeea'), ...banco(12, 48.6, 8, '#eeeeea'),
    /* o prédio do leste, com as caixas-d'água nas pontas, as pontes pra rua do alto e a escadaria */
    { u: 0.4, v: -87, w: 56, d: 7, h: 6.6, cor: '#a08c72' }, { u: 0.4, v: -83.4, w: 56, d: 0.3, h: 1.4, y: 4, cor: '#4b4742' }, { u: 0.4, v: -90.6, w: 56, d: 0.3, h: 1.6, y: 3.4, cor: '#4b4742' }, { u: 0, v: -87, w: 11, d: 8, h: 7.6, cor: '#c9b89a' }, ...[-32, 33.4].flatMap(u => [{ u, v: -84.4, w: 11, d: 9, h: 8.4, cor: '#6f7174' }, ...[-3, 3].flatMap(x => [-2.2, 2.2].map(y => ({ u: u + x, v: -84.4 + y, w: 3, d: 3, h: 1.6, y: 8.4, redondo: true, cor: '#b9bdbf' })))]),
    ...Array.from({ length: 11 }, (_, i) => ({ u: 0, v: -91.4 - i * 1.4, w: 11, d: 1.4, h: 5 - i * 0.46, cor: i % 2 ? '#b9b0a2' : '#aaa194' })), ...[-0.2, 0.2].map(k => ({ u: k * 28, v: -99, w: 0.4, d: 16, h: 3.4, cor: '#8f877a' })),
    { u: -43.6, v: -76.6, w: 6.6, d: 4, h: 3, y: 5, giro: -12, cor: '#d9d6cc' }, { u: 58.6, v: -74, w: 6, d: 3, h: 2.6, y: 5, giro: 18, cor: '#c98f6b' }, { u: 109, v: -30, w: 5, d: 12, h: 8, giro: -24, cor: '#8f9396' },
    /* o placar no alto da curva norte e o portal do nome na entrada do sul */
    { u: 104.6, v: 8, w: 1, d: 12, h: 5, y: 7.4, cor: '#17181b' }, { u: -125, v: 25, w: 5, d: 18, h: 5, giro: -12, cor: '#d9c9a8' }, { u: -121.9, v: 25.6, w: 0.2, d: 15, h: 1.6, y: 3, giro: -12, cor: '#d9c9a8', texto: 'WILLIE DAVIDS', textoFace: true, corTexto: '#6f3b2c', textoAltura: 0.8, textoLargura: 0.9 },
    ...[[-96, -62], [96, -62], [-97, 66], [100, 66]].flatMap(([u, v]) => TORRE(u, v, { h: 42, base: 3, topo: 2, painel: [7, 5.6], cores: ['#b5b2a9', '#c3c0b8'] }))
  ],
  vista: [-30, 14, -60, 6, 8, 60, 72],
  entorno: [
    { tipo: 'piso', pts: [[-114, 40], [-124, 34], [-120, 10], [-112, 4]], padrao: 'liso', cor: '#66605f' }, { tipo: 'piso', pts: [[110, -20], [126, -24], [124, -60], [112, -60]], padrao: 'liso', cor: '#66605f' }, { tipo: 'estacionamento', u: -130, v: 78, w: 34, d: 60, cheio: 0.6, cor: '#7f6a60' }, { tipo: 'estacionamento', u: -148, v: -40, w: 14, d: 110, cheio: 0.1, cor: '#7f6a60' }, { tipo: 'estacionamento', u: 120, v: 4, w: 16, d: 50, cheio: 0.6, cor: '#7f7a74' },
    { tipo: 'ruas', cor: '#7a726c', lista: [[16, [[-240, -148], [240, -148]]], [12, [[-168, -200], [-168, 200]]]] }, { tipo: 'cupula', u: -131, v: -89, r: 8, h: 3, cor: '#d9d3c4', cor2: '#cfc9bb' },
    { tipo: 'predio', u: 172, v: -108, w: 78, d: 46, h: 12, cor: '#d5cdba', cor2: '#c9c4b8' }, { tipo: 'piscina', u: 176, v: -37, w: 40, d: 26 }, { tipo: 'predio', u: 150, v: 104, w: 60, d: 18, h: 6, cor: '#b9b5aa', cor2: '#dcd9cf' }, { tipo: 'predio', u: 150, v: 78, w: 11, d: 28, h: 5, cor: '#f0efea' }, { tipo: 'predio', u: 155, v: 33, w: 20, d: 10, h: 5, cor: '#f0efea' },
    { tipo: 'arvores', u: 0, v: -136, w: 300, d: 8, n: 46 }, { tipo: 'arvores', u: -168, v: 0, w: 14, d: 220, n: 40 }, { tipo: 'arvores', pts: [[-146, 56, 12], [-132, 48, 9], [108, 116, 13], [-34, 128, 7], [-107, 100, 6], [130, 30, 9], [128, 44, 7], [86, 76, 5], [36, -124, 8], [-22, -99, 5], [-94, -58, 6], [106, 48, 5]] }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, a escadaria do leste; a casa 2, o portal do sul; a visitante, a rampa do
     norte, no canto de baixo. Pra sessão dos arredores */
  entradas: { rumo: 0.8, centro: [-23.414152, -51.938035], meioDoCampo: [-0.5, 3.3], pontos: [{ k: 'entrada', de: 'maringa', u: 0, v: -108 }, { k: 'entrada', de: 'maringa', u: -118, v: 24 }, { k: 'entrada', de: 'visitante', u: 116, v: -40 }] },
  jogo: { mandante1: [76, 104], mandante2: [232, 254], mandante3: [260, 282], visitante: [288, 316], tunelMandante: 90, tunelVisitante: 302, folgaPM: 5,
          fracao: { mandante1: 0.5, mandante2: 0.5, mandante3: 0.6, visitante1: 0.5, visitante2: 0.5, visitante3: 0.5 },
          torcidas: { forca_maringaense: 'mandante1' } }
};
