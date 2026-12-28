/* BRUNO DANIEL (o Ramalhão joga aqui — Santo André) — as cores vêm das fotos de referência de 15/11/2026; a planta foi medida de novo em 26/12/2026 no
   satélite de perto (8 px/m, muito nítido aqui). O rumo é 336 e o meio do campo fica em (0,4; -1,7) do contorno do mapa. No quadro o OESTE (a
   arquibancada grande) fica em cima e o NORTE à direita. NÃO achei mapa de setores.
   As fotos misturam épocas: as antigas mostram a marquise de concreto, que foi demolida. Vale o satélite:
   · EM CIMA (oeste), a ARQUIBANCADA GRANDE: reta, 27 m de degrau, alta e DESCOBERTA, uma fileira branca e uma azul; nos dois blocos do meio, a metade
     de cima é de cadeira azul. Sete escadas, quatro bocas na frente, o passeio com grade por cima do fosso e, atrás, a galeria com os pilares que
     sobraram da marquise. No meio da frente, a cobertura branca do túnel;
   · EMBAIXO (leste), a arquibancada menor, 14 m, de fileiras azuis e brancas, com cinco escadas que passam por cima do fosso; atrás, o galpão;
   · NAS DUAS CURVAS não há arquibancada: o barranco de grama, as rampas e os muros;
   · em volta do gramado, a pista PINTADA EM ONDAS de bege, azul-claro e branco, com a faixa preta do salto; em volta dela, o fosso.
   ESTIMADO: as alturas. As torcidas são escolha minha. */
import { CURVA, TORRE } from '../medir.mjs';
import { MURO, PAINEIS, EMVOLTA, CAVALETES } from '../fachada.mjs';
const RAD = Math.PI / 180, A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360, DU = -0.4, DV = 1.7, S = l => l.map(([u, v]) => [u + DU, v + DV]);
const BR = '#e9edf0', AZ = '#5b86c4', AZM = '#4a78c2', AZE = '#38619f', ESC = '#d6cbaa', ESC2 = '#b5aa8c', CONC = '#b9b09b', FOSSO = '#4b525c', BEGE = '#dfb07c', CEU = '#a5cdd6', CLARO = '#e2ddd2';
const GRAMA = CURVA(S([[76.4, 2], [74, 16], [68, 27], [60, 33.6], [50, 37], [17.6, 37], [-16, 37], [-50, 36.6], [-62, 31], [-70, 22], [-75, 10], [-76, 0], [-74.6, -12], [-70, -24], [-62, -34], [-50, -39.4], [0, -40], [52, -39.4], [62, -34], [70, -24], [75, -10]]), 76, 40);
const PISTA = CURVA(S([[83.4, 6], [80, 20], [74.6, 30], [74.4, 47.4], [40, 47.4], [0, 47.4], [-40, 47.4], [-71.4, 47.4], [-72, 31], [-81, 14], [-83, 0], [-82, -12], [-77, -24], [-70, -34], [-60, -43], [-50, -47.4], [0, -48.2], [50, -47.2], [62, -42], [72, -32], [79, -20], [82.8, -6]]), 83, 48);
const VALA = CURVA(S([[88, 8], [90, 25], [80, 47], [66, 52.4], [30, 52.4], [0, 52.4], [-30, 52.4], [-62, 52.4], [-80, 47], [-88, 25], [-86.4, 8], [-86, -5], [-84, -17], [-79, -30], [-70, -41], [-60, -48], [-59, -53.4], [-30, -53.4], [0, -53.4], [30, -53.4], [51, -53.4], [53, -48], [66, -43], [76, -33], [83, -20], [86.6, -7]]), 88, 52);
const R = b => ({ a: 130, b, r: 0.5 }), VG = 52.4 + DV, VM = -53.4 + DV, g = u => A(u + DU, VG), m = u => A(u + DU, VM);
/* uma fileira branca, uma azul; no meio, a metade de cima é de cadeira azul */
const fila = (n, meio) => (u, v, f) => { const k = Math.floor(f * n), c = u - DU; return meio && f > 0.55 && c > -14 && c < 19.2 ? (k % 2 ? AZM : AZE) : k % 2 ? BR : AZ; };
const EG = [-40.3, -27.3, -14, 2.8, 19.2, 32.5, 46], EM = [-46.9, -25, -3.1, 18.8, 40];
/* a face do degrau leva a cor da fileira */
const FACE = (f, c) => c === BR ? '#d3dae2' : c === AZ ? '#4f79b6' : c;
const GRANDE = { cor: BR, cor2: AZ, padrao: 'mosaico', mistura: 0, semCadeiras: true, espelhoPintado: true, corEspelho: FACE, corredor: 0, corredorFrente: 3, escadasEm: EG.map(g), larguraEscada: 1.4, corEscada: ESC, corEspelhoEscada: ESC2, vomitorios: { angulos: [-38.3, -11.8, 14.2, 40.4].map(g), f: 0.1, larg: 6, fundo: 4.2, cor: '#8b8372', corParapeito: CONC }, pintaEm: fila(28, true), paredeAtras: true, paredeDe: 15, fundoLaje: { esp: 1, cor: '#8d857a' }, parapeito: 1.2, corFachada: '#3f7fc9', corLado: '#d9cb8f', corMureta: '#8d95a3' };
const MENOR = { cor: BR, cor2: AZ, padrao: 'mosaico', mistura: 0, semCadeiras: true, espelhoPintado: true, corEspelho: FACE, corredor: 0, escadasEm: EM.map(m), larguraEscada: 1.4, corEscada: '#a39d90', corEspelhoEscada: '#87827a', vomitorios: false, pintaEm: fila(14), paredeAtras: true, parapeito: 1.2, corFachada: '#5270a8', corLado: '#a39d90', corMureta: '#a8a49a' };
/* as ondas da pista: faixas planas entre duas linhas (a de fora e a de dentro), ponto a ponto */
const vira = (f, d) => (f[1][0] - f[0][0]) * (d[1][1] - f[1][1]) - (f[1][1] - f[0][1]) * (d[1][0] - f[1][0]) < 0;
const onda = (a, b, cor, z = 0.17) => { const [fora, dentro] = vira(a, b) ? [b, a] : [a, b]; return { cor, malha: S(fora).map((p, i) => [0, 1].map(k => [...(k ? S(dentro)[i] : p), z])) }; };
const espelha = l => l.map(([u, v]) => [2.4 - u, v]);
const O1 = [[[-71.2, 47.2], [-66, 47.2], [-62, 47.2], [-56, 47.2], [-50, 47.2], [-44, 47.2], [-38, 47.2], [-30, 47.2], [-24, 47.2], [-16.4, 47.2]], [[-71.2, 38], [-66, 38], [-62, 41.4], [-56, 43], [-50, 42.4], [-44, 40.4], [-38, 39.3], [-30, 39.5], [-24, 41.6], [-16.4, 46.8]]];
const O2 = [[[-66, 38], [-62, 41.4], [-56, 43], [-50, 42.4], [-46, 41]], [[-65, 36.4], [-61, 39], [-55, 40.6], [-50, 41], [-46, 40.8]]], O3 = [[[-66.4, 36], [-71, 31], [-76, 24], [-79.4, 17.4], [-81.6, 12]], [[-66.4, 35.4], [-68, 30], [-72, 21.6], [-76.6, 16], [-81.4, 11.6]]];
const ONDAS = [onda(...O1, CEU), onda(...O2, CLARO), onda(...O3, CEU), onda(espelha(O1[0]), espelha(O1[1]), CEU), onda(espelha(O2[0]), espelha(O2[1]), CLARO), onda(espelha(O3[0]), espelha(O3[1]), CEU),
  onda([[-79, -20.4], [-77, -24], [-70, -34], [-60, -43], [-51, -47]], [[-78.6, -20.6], [-69, -28.6], [-63, -34], [-57, -39.4], [-50.6, -46.6]], CEU), onda([[-82.6, -7], [-82, -12], [-79.4, -19], [-77, -24]], [[-82.4, -7], [-79, -14.4], [-74.6, -22], [-69, -28.6]], CLARO, 0.16), onda([[-49, -47.4], [-30, -47.9], [0, -48.1], [30, -47.8], [44, -47.4]], [[-49, -46.8], [-30, -45.6], [0, -45.6], [30, -46.2], [44, -47.2]], CEU), onda([[80, -17.6], [77, -24], [72, -32], [70, -34]], [[79.4, -18], [73, -24.6], [67, -31], [62, -35.6]], CLARO), onda([[-52, -42.4], [-46, -45], [-43, -46.4]], [[-52, -42], [-46, -43], [-43, -43]], CLARO)];
const bl = (u, v, w, d, h, cor, mais) => ({ u: u + DU, v: v + DV, w, d, h, cor, ...mais });
const muro = (pts, h, cor, e = 0.5) => pts.slice(1).map((p, i) => { const [a, b] = [pts[i], p], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return bl((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, L + e, e, h, cor, { giro: Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD }); });
const piso = (pts, cor) => ({ tipo: 'piso', pts: S(pts), padrao: 'liso', cor });

export default {
  id: 'estadio-bruno-daniel', nome: 'Bruno Daniel', clubes: ['santo-andre'], norte: 336, vazado: 0.4, folga: 22,
  corEscada: ESC, chao: { cor: '#677b4e' }, campo: { corMargem: '#3a7a48' }, corMureta: '#aeb4bb', muro: { cor: '#a9a59b' },
  aneis: [
    /* o fosso, que vai até o pé das duas arquibancadas; a pista bege */
    { dentro: PISTA, fora: VALA, h: [0.1, 0.1], trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: FOSSO }] },
    { dentro: GRAMA, fora: PISTA, h: [0.1, 0.1], trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: BEGE }] },
    /* AS DUAS ARQUIBANCADAS, retas */
    { dentro: R(VG), fora: R(83 + DV), reto: true, h: [3.4, 17.6], fileiras: 28, trechos: [{ ...GRANDE, de: g(63.6), ate: g(-58.6) }, { de: g(-58.6), ate: m(-58.4), tipo: 'vazio' }, { ...MENOR, de: m(-58.4), ate: m(50.4), dentro: R(-VM), fora: R(-VM + 14.6), h: [1.6, 9], fileiras: 14 }, { de: m(50.4), ate: g(63.6) + 360, tipo: 'vazio' }] }
  ],
  fachada: { cor: CONC }, lonas: ONDAS,
  blocos: [
    /* o gramado que entra na pista e a cobertura branca do túnel; as pontes de parede azul por cima do fosso */
    bl(0.8, 41.8, 33.4, 9.8, 0.14, '#3a7a48'), bl(0.8, 49.2, 33.4, 6.6, 0.35, '#ece8df', { y: 3 }), ...[-15.6, -7, 1, 9, 17.2].map(u => bl(u, 46.4, 0.25, 0.25, 3, '#dfe3e6')), ...[-43, -16.6, 18.2, 44].map(u => bl(u, 50, 1.4, 5, 3.2, '#4f79bd')), bl(-46.4, 47, 7.6, 1, 2.2, '#cbb89a'), bl(45.8, 47, 5.4, 1, 2.2, '#cbb89a'),
    /* a galeria de trás da grande, com os pilares que sobraram da marquise, as cabines e o prédio de trás */
    /* (das fotos da rua, 28/12/2026: a arquibancada é aberta por trás, com os pilares largos de concreto; no alto, a testa azul; no pé, o corpo azul-claro
       das salas, de janela em fita; no meio, as cabines de dois andares; nas pontas, a parede amarela) */
    bl(2.5, 86.6, 124, 5.6, 2.6, '#3f7fc9', { y: 14.4 }), bl(2.5, 89.5, 124, 0.12, 1.1, '#a9a59b', { y: 17 }), ...Array.from({ length: 10 }, (_, i) => bl(-55.4 + i * 13, 89.4, 1.3, 5.4, i > 2 && i < 7 ? 20.6 : 18, '#aaa294')), bl(5, 87.6, 38.6, 5.2, 4.6, '#4a86cc', { y: 14.6 }), ...PAINEIS([24.3 + DU, 90.3 + DV], [-14.3 + DU, 90.3 + DV], { n: 9, vao: 0.25, y: 16.6, h: 1.5, cor: '#39454f' }), ...PAINEIS([24.3 + DU, 90.3 + DV], [-14.3 + DU, 90.3 + DV], { n: 9, vao: 0.25, y: 14.8, h: 1.1, cor: '#dfd08a' }),
    bl(-38, 84, 44, 12, 6.4, '#6f9fd6'), bl(43, 84, 44, 12, 6.4, '#6f9fd6'), bl(-59.4, 73, 0.5, 20, 5, '#e2d59a'), bl(64.6, 73, 0.5, 20, 5, '#e2d59a'), bl(64.7, 78, 3, 14, 6.6, '#e2d59a'), ...[[-17, -59], [64, 22]].flatMap(([a, b]) => [PAINEIS([a + DU, 90.2 + DV], [b + DU, 90.2 + DV], { n: 6, vao: 0.22, y: 3.4, h: 1.9, cor: '#343c44' }), PAINEIS([a + DU, 90.2 + DV], [b + DU, 90.2 + DV], { n: 6, vao: 0.3, y: 1.8, h: 0.6, cor: '#dfe6ea' })].flat()),
    bl(3.6, 99.6, 46, 11, 6.4, '#6f9fd6'), bl(3.6, 105.4, 48, 1.4, 0.5, '#5f8fca', { y: 6.2 }), ...PAINEIS([26 + DU, 105.3 + DV], [-19 + DU, 105.3 + DV], { n: 7, vao: 0.24, y: 3.6, h: 2, cores: ['#39424a', '#e6e9ea', '#39424a', '#cfd8dc'] }), ...PAINEIS([18 + DU, 105.3 + DV], [-11 + DU, 105.3 + DV], { n: 5, vao: 0.3, y: 0, h: 2.9, cor: '#2f5f9f' }), bl(3.6, 105.6, 0.3, 26, 2.8, '#5f8fca', { y: 6.6, giro: 90, texto: 'SANTO ANDRÉ', textoFace: true, corTexto: '#eef2f4', textoAltura: 0.86, textoLargura: 0.94 }),
    /* as passagens das escadas da menor por cima do fosso; o galpão comprido e a caixa branca */
    ...[-58, ...EM, 49.8].map(u => bl(u, -51, 1.5, 4.8, 1.5, '#8f8b84')), bl(13, -79, 116, 11, 6.4, '#d9d6ce'), bl(13, -79, 116.6, 11.6, 0.4, '#efede7', { y: 6.4 }), bl(-40, -85.4, 10, 2.2, 5.6, '#e6e3db'), bl(41, -85.4, 10, 2.2, 5.6, '#e6e3db'), bl(63, -69.2, 13, 5.6, 4.6, '#ecebe6'), bl(-60, -74.6, 20, 8.4, 2, '#a3917b'), ...Array.from({ length: 9 }, (_, i) => bl(-36 + i * 12, -84.7, 4, 0.2, 1.6, '#5d6770', { y: 2.6 })),
    /* a faixa preta do salto na pista, com as linhas; os dois abrigos e a trave de treino */
    bl(5.6, -43, 97, 4.4, 0.2, '#353942'), ...[-41.6, -44.4].map(v => bl(5.6, v, 92, 0.12, 0.24, '#dfe3e6')), ...[-60.6, 61].flatMap(u => [bl(u, 21, 4.8, 3.6, 0.3, '#5a86cf', { y: 2.2 }), bl(u, 19.4, 4.8, 0.2, 2.2, '#7da0da')]), bl(-9, -37.6, 14, 0.3, 1.6, '#e9ebec', { giro: -4 }),
    /* os muros das curvas: o de dentro do barranco, o da rua do norte, os azuis dos cantos; os pátios de laje clara */
    ...muro([[92.4, 47], [90, 25], [88, 8], [86.8, -7], [83, -20.4], [76, -33.4], [66, -43.4], [53.4, -48.6]], 2.6, '#8796b4'), ...muro([[98.6, 62], [98.6, 0], [97, -20], [92, -38], [82, -52], [71, -65.4], [71, -84]], 3.4, '#a9abad'), ...muro([[-99, 47], [-97, 0], [-94, -18], [-86, -38], [-74, -56], [-62, -70]], 2, '#8f8578'), ...muro([[-91.6, 38], [-91.4, 0], [-88, -20], [-80, -38], [-62, -66]], 2.6, '#8f949c'), ...muro([[-88, 24], [-86.4, 8], [-86, -5], [-84, -17], [-79, -30], [-70, -41], [-60, -48]], 1.4, '#8b919a'), bl(-77, 42.6, 0.6, 11, 3.4, '#4f79bd'), bl(77.4, 42.6, 0.6, 11, 3.4, '#4f79bd'), ...muro([[79, 36.4], [82.4, 18.6]], 2.2, '#dcd8d0'), ...muro([[-78, 36.4], [-81, 18.6]], 2.2, '#dcd8d0'),
    bl(74, 71, 7, 11, 5, '#8f8b84'), bl(-73, 65, 6, 15, 5, '#8f8b84'), bl(88.6, 68, 8, 5, 3.4, '#6f6b66'), bl(97, 73, 12, 2.6, 3, '#d9d4c8'), ...[[-107, -66], [-103, -66], [-99, -66]].map(([u, v]) => bl(u, v, 3, 3, 3.4, '#5f8fcf', { redondo: true })), bl(-89.6, -63.6, 5.4, 5.4, 9, '#a9a49a', { redondo: true }), bl(-126, -13.6, 38, 4.4, 3.4, '#d9d9d6'),
    ...[[-72, 53], [79, 57], [-74, -66], [85.4, -64]].flatMap(([u, v]) => TORRE(u + DU, v + DV, { h: 38, base: 2.6, topo: 1.8, painel: [6.4, 4.6], cores: ['#7f858b', '#91979c'] }))
  ],
  vista: [-34, 9, -34, 4, 9, 64, 72],
  entorno: [
    { tipo: 'ruas', cor: '#5f646b', lista: [[15, [[-220, 2], [-150, 48], [-108, 78], [-70, 101], [-30, 116], [10, 121], [60, 122], [220, 122]]], [13, [[-220, 40], [-150, 84], [-104, 112], [-60, 133], [-20, 141], [60, 146]]], [11, [[-220, -92], [220, -94]]], [12, [[117, -200], [117, 200]]], [9, [[-44, -94], [-46, -200]]]] }, { tipo: 'ruas', cor: '#343d46', lista: [[8, [[-220, 22], [-150, 66], [-104, 96], [-60, 118], [-20, 130], [40, 135], [108, 135]]]] }, { tipo: 'ruas', cor: '#85776a', lista: [[6, [[-95, 50], [-94.6, 0], [-91, -20], [-83, -38], [-70, -58]]]] }, { tipo: 'ruas', cor: '#4d545d', lista: [[8, [[94, 62], [93.6, 0], [91.6, -20], [86, -36], [76, -50], [64, -60]]]] },
    piso([[-168, 24], [-104, 62], [-104, -6], [-150, -8], [-168, 0]], '#8f939a'), piso([[-64, 52], [66, 52], [66, 112], [-30, 112], [-64, 92]], '#5c6066'), piso([[66, 52], [104, 62], [104, 86], [80, 94], [66, 94]], '#777b80'), piso([[22, 98], [80, 92], [78, 112], [30, 112]], '#8d8a5a'), piso([[72, -72], [108, -72], [108, -88], [44, -88], [72, -84]], '#838587'), piso([[-90, 36], [-78, 36], [-82, 14], [-88, 16]], '#cbbba4'), piso([[79, 36], [91, 36], [88, 14], [82.4, 18]], '#cbbba4'), piso([[-90, 47], [-78, 47], [-78, 37], [-90, 37]], '#a08b74'), piso([[-112, 72], [-84, 86], [-78, 60], [-100, 52]], '#8f7a50'),
    { tipo: 'arvores', u: 108, v: 24, w: 12, d: 80, n: 26 }, { tipo: 'arvores', u: 104, v: -42, w: 18, d: 60, n: 28 }, { tipo: 'arvores', u: -118, v: -52, w: 46, d: 62, n: 58 }, { tipo: 'arvores', u: -72, v: -80, w: 34, d: 16, n: 14 }, { tipo: 'arvores', u: -102, v: 20, w: 6, d: 60, n: 11 }, { tipo: 'arvores', u: 100, v: 104, w: 22, d: 28, n: 14 }, { tipo: 'arvores', pts: [[-12, -84, 8], [22, -84, 9], [10, -87, 5], [-76, 82, 5], [-94, 66, 5], [-102, 60, 5], [87, -10, 2], [86, -24, 2]] }, { tipo: 'palmeiras', h: 8, pts: [[-101, 27], [-102, 4], [-100, 14], [-103, 34]] },
    { tipo: 'casas', u: 0, v: -114, nu: 15, nv: 2, passo: 14 }, { tipo: 'casas', u: 150, v: -20, nu: 3, nv: 6, passo: 14 }, { tipo: 'predio', u: 144, v: 72, w: 34, d: 62, h: 8, cor: '#a9a59b', cor2: '#d9d5ca' }, { tipo: 'predio', u: -118, v: 127, w: 34, d: 28, h: 9, cor: '#c9ccd0', cor2: '#e3e3df' }, { tipo: 'predio', u: -160, v: 104, w: 30, d: 60, h: 8, cor: '#b5ada0', cor2: '#d9d5ca', giro: -18 }, { tipo: 'predio', u: 142, v: -16, w: 26, d: 26, h: 26, cor: '#cfc6b8', cor2: '#a9694f' }, { tipo: 'predio', u: -154, v: -44, w: 22, d: 28, h: 30, cor: '#8f96a3', cor2: '#d9d5ca' }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, o pátio de trás da arquibancada grande, na avenida; a casa 2, o
     estacionamento do canto noroeste; a visitante, a rua do leste, na ponta norte do galpão. Pra sessão dos arredores */
  entradas: { rumo: 336, centro: [-23.669592, -46.50931], meioDoCampo: [0.4, -1.7], pontos: [{ k: 'entrada', de: 'santo-andre', u: -36, v: 108 }, { k: 'entrada', de: 'santo-andre', u: 84, v: 80 }, { k: 'entrada', de: 'visitante', u: 80, v: -78 }] },
  jogo: { mandante1: [80, 100], mandante2: [108, 125], mandante3: [56, 72], visitante: [285, 303], tunelMandante: 90, tunelVisitante: 294, folgaPM: 4,
          fracao: { mandante1: 0.55, mandante2: 0.55, mandante3: 0.55, visitante1: 0.6, visitante2: 0.62, visitante3: 0.58 },
          torcidas: { furia_andreense: 'mandante1' } }
};
