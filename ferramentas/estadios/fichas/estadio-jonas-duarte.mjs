/* JONAS DUARTE (Anápolis) — refeito em 26/12/2026 pelo satélite de perto (8 px/m), pelas oito fotos da lista que o dono trouxe (a principal é o
   drone de 2025, com o anel já fechado; uma é de dezembro de 2026) e pelas correções dele de 16/11/2026. O campo corre de su-sudoeste a
   nor-nordeste; no quadro o OESTE fica em cima e o NORTE à direita. O meio do campo saiu dos dois gols.
   · Em volta do gramado, a mureta azul-clara e a GERAL (dono: "essa parte de baixo é uma arquibancada geral igual nos anos antigos"): os degraus
     baixos de cimento gasto, de 10 m no oeste, 9 na curva do sul e 7 no leste. No NORTE ela não existe mais;
   · À DIREITA (norte), a CURVA NOVA, mais recuada e suspensa sobre um prédio azul: na frente dela, o terreno batido; a caixa azul do placar;
   · EM CIMA (oeste), a SOCIAL: blocos de cadeira branca e azul, e a cobertura de seis chapas claras com as translúcidas entre elas;
   · EMBAIXO (leste), a arquibancada de degrau claro, solta das curvas, com o corrimão vermelho e branco em cima da boca do meio;
   · À ESQUERDA (sul), a outra CURVA, com três bocas e a mesma fita de corrimões no meio; por fora, a fachada azul de painéis brancos.
   Atrás do gol do sul e do lado do leste não há cerca nem placa (o dono mandou tirar em 16/11/2026). ESTIMADO: as alturas. Os setores são escolha
   minha. */
import { MURO as MURAR, PAINEIS } from '../fachada.mjs';
import { CURVA, PE, OFFSET, foraDe, TORRE } from '../medir.mjs';
const RAD = Math.PI / 180, AZ = '#2346a6', AZ2 = '#1c398c', AZC = '#3d8bcb', CIM = '#cfcbc2', CIM2 = '#c3bfb5', BR = '#ebe9e4', VM = '#c4363a', GER = '#a29c95', GER2 = '#968f88', RAMPA = '#9aa0ab';
const W0 = CURVA([[68.6, 0], [68.4, 12], [66, 29], [60, 39.4], [53, 43.6], [40, 43.7], [0, 43.7], [-47, 43.6], [-55, 42.2], [-61, 38.4], [-65.4, 31.4], [-68.4, 19], [-69.7, 3], [-69, -10], [-66, -23], [-61, -34], [-55, -40], [-49, -42], [-25, -41.8], [0, -41.6], [42, -41.2], [49, -42], [57, -37.6], [64, -28], [67.4, -14]], 69, 44);
const G2 = CURVA([[69.4, 0], [69.2, 12], [66.8, 30], [60.6, 41], [55, 48], [48, 53.6], [0, 53.8], [-48, 53.6], [-58, 51.4], [-66, 45.6], [-72, 36.6], [-76, 25], [-78, 12], [-78.6, 0], [-77.8, -12], [-75, -24], [-70.4, -34], [-64, -42], [-57, -47], [-49, -48.6], [-20, -48.7], [20, -48.8], [43, -48.6], [51, -44.4], [58, -38.6], [64.8, -28.6], [68.2, -14]], 78, 54);
const PE1 = CURVA([[76, 0], [75.4, 10], [74, 25], [70.5, 38], [65, 47.5], [58, 52.6], [50, 54.8], [30, 55], [0, 55], [-30, 55], [-49, 55], [-59, 52.8], [-67.4, 46.8], [-73.4, 37.4], [-77.5, 25.4], [-79.5, 12], [-80.2, 0], [-79.3, -12.4], [-76.4, -24.6], [-71.6, -35], [-65, -43.4], [-57.6, -48.4], [-49, -50.1], [-20, -50.2], [20, -50.2], [44, -50.2], [52, -48.4], [60, -45], [68, -38], [72.6, -27], [75, -10]], 80, 55);
const FIM = CURVA([[92.6, 0], [91.6, 12], [89.5, 27], [85, 40], [78, 53.6], [69, 64], [60, 69.5], [51, 71.4], [30, 72.4], [0, 72.4], [-30, 72.4], [-48, 72], [-58, 70.4], [-70, 65.4], [-79, 58.4], [-86.6, 48], [-92, 36], [-95.8, 20], [-97, 4], [-96.4, -11], [-93.4, -26], [-87.6, -39.4], [-79.4, -50], [-69, -58.2], [-58, -62.8], [-47, -64.6], [-20, -64.9], [20, -64.9], [46, -64.8], [56, -63.8], [65, -61.4], [75, -55], [83, -46], [88.4, -33], [91.8, -14]], 97, 73);
const af = (u, v) => PE(PE1, [u, v]), volta = a => a > 315.4 ? a - 360 : a;
const BASE = { normal: true, dentro: PE1, fora: FIM, corredor: 0, escadaNaBorda: true, larguraEscada: 1.3, corredorFrente: 0.8, muretaAlt: 1, corMureta: AZ, corEscada: RAMPA, corEspelhoEscada: '#7d838f', corLado: AZ, paredeAtras: true, parapeito: 0.9, corFachada: AZ };
const DEG = { cor: CIM, cor2: CIM2, padrao: 'mosaico', mistura: 0.35, semCadeiras: true, corEspelho: '#bdb9af' };
const BOCA = (...pts) => ({ angulos: pts.map(p => volta(af(...p))), f: 0.12, larg: 3, fundo: 3.4, cor: '#1c2a4f', corParapeito: AZC });
const SUL = { ...BASE, ...DEG, h: [2.6, 7.4], fileiras: 13, vomitorios: BOCA([-75, 34], [-80.2, 4], [-75, -28.6]) };
const NOR = { ...BASE, ...DEG, h: [5, 9.6], fileiras: 13, corredorFrente: 1.6, vomitorios: BOCA([69, 41.6], [72.4, -30.4]) };
const LES = { ...BASE, ...DEG, h: [3.4, 9], fileiras: 13, vomitorios: BOCA([0, -50.2]) };
/* a social: em cada bloco a cor das cadeiras na metade de baixo e na de cima */
const OES = (c, c2) => ({ ...BASE, h: [3.4, 9.4], fileiras: 15, vomitorios: false, celula: 0.6, corDegrau: '#8b8f97', cor: c, cor2: c, padrao: 'mosaico', mistura: 0.1, pinta: (x, y) => y < 0.55 ? c : c2 });
const CB = '#e6e5e1', CA = '#3a5fae', CZ = '#8f9db0', VAO = { tipo: 'passagem', normal: true, dentro: PE1, fora: FIM, cor: '#8d877e', semParede: true };
const DIV = [[[50.6, -48.8], NOR, 0.8], [[60, -45], NOR], [[69.4, -36], NOR], [[74.6, -14], NOR], [[76, 1], NOR], [[75, 14], NOR], [[72.6, 31], NOR], [[66.4, 45.6], NOR], [[57, 53], NOR], [[52.4, 54.4], VAO, 0], [[47, 54.9], OES(CZ, CZ), 0.8], [[34, 55], OES(CB, CZ)], [[24.4, 55], OES(CB, CB)], [[15, 55], OES(CA, CA)], [[2, 55], OES(CB, CZ)], [[-9.8, 55], OES(CB, CB)], [[-14, 55], OES(CA, CA)], [[-27, 55], OES(CB, CB)], [[-31.8, 55], OES(CB, CZ)], [[-44.8, 55], VAO, 0], [[-48.6, 55], SUL, 0.8], [[-58, 53], SUL], [[-66, 48], SUL], [[-71.6, 41], SUL], [[-77, 27], SUL], [[-79, 17], SUL], [[-80.2, 8.6], SUL], [[-80.2, -2], SUL], [[-79.3, -12.6], SUL], [[-77, -22.6], SUL], [[-73, -32.6], SUL], [[-68, -40], SUL], [[-61.4, -46.4], SUL], [[-53, -49.6], SUL], [[-49.4, -50], VAO, 0], [[-46.6, -50.2], LES, 0.8], [[-36.4, -50.2], LES], [[-26, -50.2], LES], [[-15.6, -50.2], LES], [[-6, -50.2], LES], [[5.6, -50.2], LES], [[15.4, -50.2], LES], [[25.6, -50.2], LES], [[36, -50.2], LES], [[47, -49.7], VAO, 0]]
  .map(([p, t, w]) => ({ a: volta(af(...p)), t, w: w == null ? 1.3 : w })).sort((a, b) => a.a - b.a);
const LANCE = DIV.map((d, i) => ({ ...d.t, de: d.a, ate: i + 1 < DIV.length ? DIV[i + 1].a : DIV[0].a + 360, ...(d.w ? { larguraEscada: d.w } : { escadaNaBorda: false, larguraEscada: 0 }) }));
/* a geral: do fim dela no oeste (u = 54), pela curva do sul, até o fim no leste (u = 43) */
const g0 = PE(W0, [52.6, 43.6]), g1 = PE(W0, [42.6, -41.2]), GERAL = { normal: true, cor: GER, cor2: GER2, padrao: 'mosaico', mistura: 0.45, semCadeiras: true, corEspelho: '#857e77', corredor: 0, vomitorios: false, corMureta: AZC, muretaAlt: 0.9, corredorFrente: 0.6, paredeAtras: false, corLado: AZC };

const arco = (c, a0, a1, passo, d, f) => { const n = Math.max(1, Math.round((a1 - a0) / passo)); return Array.from({ length: n }, (_, i) => { const p = foraDe(c, a0 + (a1 - a0) * i / n, d), q = foraDe(c, a0 + (a1 - a0) * (i + 1) / n, d); return f({ u: (p[0] + q[0]) / 2, v: (p[1] + q[1]) / 2, w: Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.08, giro: Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD }, i); }).flat(); };
const fx = (u, v) => PE(FIM, [u, v]), S0 = fx(-48.6, 72), S1 = fx(-49, -64.4), N0 = fx(51, -64.4) - 360, N1 = fx(52.4, 71.2);
/* a fachada das curvas: a base azul, o painel branco com a fita de janela, o pilar, a cinta do alto e o gradil */
const FACHADA = (a0, a1, passo, topo) => arco(FIM, a0, a1, passo, 0.15, (g, i) => { const r = g.giro * RAD, porta = i % 7 === 3; return [{ ...g, d: 0.3, h: topo * 0.42, cor: porta ? AZ2 : AZ }, { ...g, d: 0.32, h: topo * 0.3, y: topo * 0.46, cor: porta ? AZ : '#d9dade' }, { ...g, d: 0.34, h: topo * 0.06, y: topo * 0.42, cor: porta ? AZ : '#39424f' }, { ...g, d: 0.6, h: topo * 0.24, y: topo * 0.78, cor: AZ }, { ...g, u: g.u + Math.cos(r) * g.w / 2, v: g.v + Math.sin(r) * g.w / 2, w: 0.6, d: 0.7, h: topo * 0.8, cor: AZ2 }]; });
const GRADIL = (a0, a1, y, d = -0.3, c = FIM) => arco(c, a0, a1, 3, d, g => [...[0.55, 1.1, 1.65].map(h => ({ ...g, d: 0.05, h: 0.05, y: y + h, cor: '#5f86c4' })), { ...g, w: 0.08, d: 0.08, h: 1.7, y, cor: '#4f78ba' }]);
/* a fita de corrimões vermelhos e brancos por cima da boca do meio: barras deitadas no lance */
const FITA = (pt, n, cores, h0, h1, L) => { const a = af(...pt), p = foraDe(PE1, a, 0), q = foraDe(PE1, a, 1), t = [-(q[1] - p[1]), q[0] - p[0]]; return cores.map((cor, i) => { const s = (i - (cores.length - 1) / 2) * n, o = [p[0] + t[0] * s, p[1] + t[1] * s]; return { de: o, ate: [o[0] + q[0] - p[0], o[1] + q[1] - p[1]], esp: 0.3, cor, perfil: [[1, h0 + 1.2], [L, h1 + 1], [L, h1 + 1.2], [1, h0 + 1.4]] }; }); };
const CHAPAS = [[-44.4, -35.4], [-34.6, -25.4], [-14.2, -5], [5.4, 14.6], [25.4, 34.6], [35.2, 45]], VIDRO = [[-25.4, -14.2], [-5, 5.4], [14.6, 25.4]];
const TETO = (l, cor, y) => l.map(([a, b]) => ({ pontos: [[a, 63], [b, 63], [b, 73], [a, 73]], y, h: 0.3, cor, cobertura: true, inclina: { de: [0, 63], ate: [0, 73], dh: -1.1 } }));
const MASTRO = (u, v) => TORRE(u, v, { h: 27, base: 1, topo: 0.8, painel: [4.6, 3.6], cores: ['#5a5f66', '#6d7278'] });

export default {
  id: 'estadio-jonas-duarte', nome: 'Jonas Duarte', clubes: ['anapolis'], norte: 25.8, vazado: 0.3, folga: 24,
  chao: { cor: '#7f7a72' }, campo: { corMargem: '#6f9650' },
  corMureta: AZC, alambrado: false, muro: { cor: AZC },
  aneis: [
    /* a grama até a mureta; do lado do norte, o terreno batido */
    { dentro: { a: 55, b: 36.6, r: 1 }, fora: W0, h: [0.1, 0.1], trechos: [{ de: g0, ate: g1, tipo: 'passagem', cor: '#7f9a52', semParede: true }, { de: g1, ate: g0 + 360, tipo: 'passagem', cor: '#9a8a6b', semParede: true }] },
    /* A GERAL, dos três lados em que ela existe */
    { dentro: W0, fora: G2, h: [0.7, 2], fileiras: 9, trechos: [{ ...GERAL, de: g0, ate: 135 }, { ...GERAL, de: 135, ate: 225 }, { ...GERAL, de: 225, ate: g1 }, { de: g1, ate: g0 + 360, tipo: 'passagem', cor: '#8b8378', semParede: true }] },
    /* o corredor ao pé das arquibancadas */
    { dentro: G2, fora: PE1, h: [0, 0], trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#77736d', semParede: true }] },
    { dentro: PE1, fora: FIM, h: [2.6, 8], trechos: LANCE }
  ],
  fachada: { cor: AZ },
  telhados: [...TETO(CHAPAS, '#c9c4b8', 13.6), ...TETO(VIDRO, '#77787c', 13.45)],
  laminas: [...FITA([-80.2, 4], 1.1, [VM, BR, VM, BR, AZ], 2.6, 7.4, 16.4), ...FITA([0, -50.2], 0.8, [VM, BR, VM, BR, VM, BR], 3.4, 9, 15),
    ...Array.from({ length: 13 }, (_, i) => -44.4 + i * 7.45).map(u => ({ de: [u, 63.2], ate: [u, 64.2], esp: 0.35, cor: AZ, cobertura: true, perfil: [[0, 12.9], [9.4, 11.6], [9.4, 0], [10, 0], [10, 12.6], [0, 13.6]] }))],
  blocos: [
    /* A RUA (foto da rua, 10/2025): do lado da visitante, a curva fica atrás de um muro branco de barra azul descascada */
    ...MURAR([[94.6, -58], [94.9, -10]], 3, [[1.2, '#2f55a0'], [3, '#e9e7e0']], { pilar: [9, '#d9d7d0'], portoes: [[94.8, -24, 5, '#2a4a94', 2.8]] }), ...MURAR([[94.9, 8], [94.6, 62]], 3, [[1.2, '#2f55a0'], [3, '#e9e7e0']], { pilar: [9, '#d9d7d0'] }),
    ...FACHADA(S0, S1, 5.6, 7.4), ...FACHADA(N0, N1, 5.6, 9.6), ...GRADIL(S0, S1, 7.4), ...GRADIL(N0, N1, 9.6), ...GRADIL(volta(af(-49, 55)), volta(af(-49, -50.1)), 2.9, 0.4, PE1),
    /* o prédio debaixo da curva do norte: a parede azul, a fita de janelas e as portas */
    ...arco(PE1, volta(af(51, -48.7)), volta(af(53, 54.3)), 5, -0.1, (g, i) => [{ ...g, d: 0.3, h: 4.8, cor: AZ }, { ...g, w: g.w * 0.8, d: 0.4, h: 0.7, y: 3.5, cor: '#8d9096' }, ...(i % 4 === 1 ? [{ ...g, w: 1.2, d: 0.42, h: 2.2, cor: '#17254f' }] : []), { ...g, w: 0.5, d: 0.7, h: 4.8, cor: AZ2 }]), ...arco(PE1, volta(af(51, -48.7)), volta(af(53, 54.3)), 5, -0.3, g => [{ ...g, d: 0.8, h: 0.35, y: 4.7, cor: '#2f5fb8' }]),
    /* o placar: a caixa azul no alto da curva */
    { u: 93, v: -31, w: 5, d: 7, h: 13.6, giro: 14, cor: AZ },
    /* a social: a testeira azul, as cabines no fundo e a parede da rua com o muro claro */
    { u: 0.3, v: 62.9, w: 90, d: 0.25, h: 0.7, y: 13.1, cor: AZ, cobertura: true }, { u: 0.3, v: 71, w: 90, d: 3, h: 2.8, y: 9.4, cor: '#d9dadd', cobertura: true }, { u: 0.3, v: 69.4, w: 88, d: 0.2, h: 1.1, y: 10.5, cor: '#3a4656', cobertura: true }, { u: 0.3, v: 72.8, w: 91, d: 0.5, h: 9.4, cor: '#dfe2e6' }, ...Array.from({ length: 12 }, (_, i) => ({ u: -42 + i * 7.7, v: 73.2, w: 1, d: 0.6, h: 12, cor: AZ })), { u: 0.3, v: 73.1, w: 91, d: 0.4, h: 1.4, y: 8.4, cor: AZ }, { u: 0, v: 76.2, w: 90, d: 1.4, h: 2.4, cor: '#e0d8c6' },
    { u: 0.3, v: 73.2, w: 0.3, d: 34, h: 1.3, y: 6.6, giro: 90, cor: '#dfe2e6', texto: 'ESTÁDIO JONAS DUARTE', textoFace: true, corTexto: AZ, textoLargura: 0.94, textoAltura: 0.7 },
    /* a testeira azul do alto e das pontas do leste e os gradis das duas laterais */
    { u: 0.2, v: -65, w: 94, d: 0.5, h: 1.6, y: 8.4, cor: AZ }, ...[-46.8, 47.2].map(u => ({ u, v: -57.6, w: 0.4, d: 15, h: 8.6, cor: AZ })), ...GRADIL(fx(-46.6, -64.6), fx(46.6, -64.8), 10), ...Array.from({ length: 13 }, (_, i) => ({ u: -45 + i * 7.5, v: -65.4, w: 0.9, d: 0.8, h: 8.6, cor: AZ2 })),
    /* os três bancos de reserva, a escadinha do meio */
    ...[-22.6, 0.4, 19.6].flatMap((u, i) => [{ u, v: 41, w: i === 1 ? 5 : 8.6, d: 2.6, h: 0.15, y: 2.1, cor: AZC }, { u, v: 42.2, w: i === 1 ? 5 : 8.6, d: 0.15, h: 2.1, cor: AZ }]), { u: -8.6, v: 41.4, w: 1.6, d: 5.6, h: 0.5, cor: '#c9c9c6' },
    ...MASTRO(-26.6, 75), ...MASTRO(2.6, 75), ...MASTRO(35.6, 75), ...MASTRO(-36, -67.4), ...MASTRO(-5, -67.4), ...MASTRO(24, -67.4)
  ],
  vista: [-150, 62, -6, -10, 0, 0],
  entorno: [
    { tipo: 'ruas', cor: '#65625f', lista: [[11, [[-200, 90], [200, 92]]], [12, [[-200, 110], [200, 112]]], [14, [[-200, 132], [200, 134]]], [10, [[-104, 92], [-150, 30], [-190, -30]]], [10, [[100, 92], [100, -140]]], [10, [[-200, -103], [200, -108]]]] },
    { tipo: 'grama', u: 0, v: 101, w: 180, d: 7, cor: '#5f8c48' }, { tipo: 'grama', u: 0, v: 121, w: 300, d: 8, cor: '#5f8c48' }, { tipo: 'arvores', u: 0, v: 121, w: 260, d: 6, n: 40 },
    { tipo: 'piso', pts: [[-52, -68], [80, -68], [82, -100], [-80, -98], [-80, -72]], padrao: 'liso', cor: '#6b6764' }, { tipo: 'estacionamento', u: 4, v: -76, w: 100, d: 14, cheio: 0.35, cor: '#6b6764' }, { tipo: 'estacionamento', u: 4, v: -91, w: 120, d: 14, cheio: 0.12, cor: '#6b6764' }, { tipo: 'estacionamento', u: 0, v: 82, w: 90, d: 8, cheio: 0.2, cor: '#6b6764' },
    { tipo: 'piso', pts: [[-112, 40], [-100, 44], [-96, -44], [-130, -44], [-132, 20]], padrao: 'liso', cor: '#85634f' }, { tipo: 'piso', pts: [[-96, -50], [-88, -96], [-170, -98], [-180, -20], [-134, -40]], padrao: 'liso', cor: '#a98463' }, { tipo: 'piso', pts: [[80, 78], [94, 78], [94, 44], [84, 44]], padrao: 'liso', cor: '#c9b393' }, { tipo: 'piso', pts: [[52, -66], [82, -58], [82, -76], [52, -74]], padrao: 'liso', cor: '#cfc3ab' },
    { tipo: 'predio', u: 89, v: -50, w: 7, d: 28, h: 4, cor: '#b7b2a8', cor2: '#d9d6cd' }, { tipo: 'casas', u: 128, v: 10, nu: 3, nv: 4, passo: 15 }, { tipo: 'casas', u: 128, v: -76, nu: 3, nv: 4, passo: 15 }, { tipo: 'casas', u: 0, v: -126, nu: 14, nv: 2, passo: 15 }, { tipo: 'casas', u: 0, v: 152, nu: 14, nv: 1, passo: 15 }, { tipo: 'casas', u: -146, v: 72, nu: 3, nv: 2, passo: 15 },
    { tipo: 'arvores', pts: [[-75, 68, 9], [-52, 77, 5], [-46, 79, 4], [-72, -66, 9], [-106, 17, 7], [-105, -32, 5], [-106, -14, 4], [12, -69, 6], [19, -69, 6], [27, -70, 5], [-36, 104, 9], [12, 101, 5], [98, 12, 4], [97, -10, 4], [120, 74, 9], [118, 62, 9], [-66, -97, 7]] }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, o portão da curva do sul, virado pro pátio de terra; a casa 2, a calçada
     da social, na avenida; a visitante, o portão do norte, ao lado do placar. Pra sessão dos arredores */
  entradas: { rumo: 25.8, centro: [-16.3463708, -48.9555268], pontos: [{ k: 'entrada', de: 'anapolis', u: -100, v: 4 }, { k: 'entrada', de: 'anapolis', u: 0, v: 78 }, { k: 'entrada', de: 'visitante', u: 96, v: -24 }] },
  jogo: { mandante1: [160, 174], mandante2: [250, 290], mandante3: [70, 110], visitante: [-20, 20], tunelMandante: 177, tunelVisitante: 0, folgaPM: 3,
          fracao: { mandante1: 0.75, mandante2: 0.75, mandante3: 0.7, visitante1: 0.75, visitante2: 0.75, visitante3: 0.75 },
          torcidas: { independente_do_anapolis: 'mandante1' } }
};
