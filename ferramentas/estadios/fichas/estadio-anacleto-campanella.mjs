/* ANACLETO CAMPANELLA (São Caetano, São Caetano do Sul) — as cores e a coberta vêm das fotos de referência de 15/11/2026; a planta foi medida de novo
   em 26/12/2026 no satélite de perto (8 px/m). O rumo é 346,7. O gramado oval NÃO é centrado no campo: a grade fica a 44 m do meio no lado da coberta
   e a 51 m no outro. No quadro o OESTE (a coberta) fica em cima e o NORTE à direita. NÃO achei mapa de setores.
   · EM CIMA (oeste), a COBERTA: cadeira azul com as escadas amarelas e o telhado de concreto em 26 gomos, cada um com a viga em pé de um lado, que
     acompanha o oval e abre em leque nas duas pontas; as fileiras da frente ficam descobertas;
   · À DIREITA (norte), a ARQUIBANCADA AZUL: funda e alta, em dois blocos, só na metade oeste do fundo; na outra, o prédio em L do clube;
   · À ESQUERDA (sul), TRÊS arquibancadas separadas (dono, 15/11/2026: "são 3 arquibancadas diferentes mesmo, atrás do gol"; "veja bem o formato"), de
     chapa azul desbotada e enferrujada: uma atrás do gol, uma na diagonal do canto e uma no começo do lado leste;
   · EMBAIXO (leste), NÃO há arquibancada: a grade, o banco de teto azul, o terreno de grama e o pátio.
   ESTIMADO: as alturas. As torcidas são escolha minha. */
import { CURVA, PE, OFFSET, foraDe, TORRE } from '../medir.mjs';
import { MURO as MURAR, EMVOLTA } from '../fachada.mjs';
const RAD = Math.PI / 180, GI = 1.1 * RAD, T = ([u, v]) => { const x = u - 0.7, y = v - 1.5; return [x * Math.cos(GI) + y * Math.sin(GI), -x * Math.sin(GI) + y * Math.cos(GI)]; }, TT = l => l.map(T);
const AZ = '#2c4a8a', AZ2 = '#27427c', AZE = '#263a72', AZE2 = '#2f4683', AM = '#d8c46a', AM2 = '#b8a552', PAREDE = '#2b4d9b', CONC = '#c9c0ae';
/* a grade em volta do gramado: tudo o mais é medido dela pra fora */
const MURO = CURVA(TT([[83.6, 0], [83, 10], [81, 22], [78, 34], [74, 41], [68, 46], [62, 47.2], [40, 46.6], [0, 45.3], [-40, 44.4], [-58, 43.6], [-66, 41.6], [-72, 37], [-76, 29], [-79, 18], [-81, 5], [-80.6, -6], [-78, -16], [-74, -26], [-68, -36], [-60, -42.6], [-50, -46.6], [-38, -49], [-28, -49.6], [0, -49], [40, -48.4], [50, -46], [60, -42.4], [70, -36], [77, -27], [81, -17], [83.4, -7]]), 83, 46);
const FCOB = OFFSET(MURO, 18.4, 102, 62), FNOR = OFFSET(MURO, 20.4, 104, 64), DSUL = OFFSET(MURO, 5.6, 88, 50), FSUL = OFFSET(MURO, 17.6, 100, 62), am = (u, v) => PE(MURO, T([u, v])), volta = a => a > 330 ? a - 360 : a;
const N0 = volta(am(83.4, 1.6)), N1 = am(75, 39.6), C1 = am(-72, 37.4), S0 = am(-74, 33), S1 = am(-81, -2);
const CAD = { normal: true, dentro: MURO, fora: FCOB, h: [1.5, 10.5], fileiras: 21, cor: AZ, cor2: AZ2, padrao: 'mosaico', mistura: 0.3, celula: 0.7, pisoPintado: true, corredor: 0, escadaNaBorda: true, larguraEscada: 1.6, corEscada: AM, corEspelhoEscada: AM2, vomitorios: false, paredeAtras: true, corFachada: PAREDE, corMureta: '#3a5aa6', corLado: '#8f8c84' };
const ESC = [[52, 46.8], [13, 45.7], [-13, 45], [-45, 44.2], [-52.4, 44], [-66, 41.6]].map(p => am(...p)), DIV = [N1, ...ESC, C1];
const COBERTA = DIV.slice(0, -1).map((de, i) => ({ ...CAD, de, ate: DIV[i + 1], ...(i ? {} : { escadaNaBorda: false, larguraEscada: 0 }) }));
const NORTE = { ...CAD, fora: FNOR, h: [1.5, 13.5], fileiras: 26, cor: AZE, cor2: AZE2, mistura: 0.35, corredorFrente: 2.6 }, NM = am(81, 22);
/* O TELHADO: os gomos, de seis em seis metros ao longo do oval; cada um sobe de um lado pro outro e tem a viga em pé na beira alta */
const GOMO = (() => { const a = [N1 + 1.5], l = []; let g = a[0], p = foraDe(MURO, g, 12), s = 0; const tot = (() => { let t = 0, q = foraDe(MURO, g, 12); for (let x = g; x < C1 + 0.5; x += 0.2) { const r = foraDe(MURO, x, 12); t += Math.hypot(r[0] - q[0], r[1] - q[1]); q = r; } return t; })(), passo = tot / 26;
  for (let x = g; x < C1 + 0.5; x += 0.2) { const r = foraDe(MURO, x, 12); s += Math.hypot(r[0] - p[0], r[1] - p[1]); p = r; if (s >= passo) { a.push(x); s = 0; } } if (a.length < 27) a.push(C1 + 0.5); return a; })();
const TETO = [0, -0.4].map(d => GOMO.slice(0, -1).map((a, i) => ({ cobertura: true, cor: d ? '#8f897c' : (x, y) => (i * 3 + x + y * 2) % 5 < 2 ? '#bfb5a1' : CONC, malha: [0, 0.5, 0.97].map(t => { const b = a + (GOMO[i + 1] - a) * t; return [5.4, 11, 18.6].map((r, k) => [...foraDe(MURO, b, r), 14.6 - k * 0.5 - t * 0.9 + d]); }) }))).flat();
const VIGA = GOMO.map(a => ({ de: foraDe(MURO, a, 5.2), ate: foraDe(MURO, a, 6.2), esp: 0.45, cor: '#e3ddd0', cobertura: true, perfil: [[0, 13.6], [10.4, 12.4], [12, 9.6], [13.2, 9.6], [13.2, 0], [14.6, 0], [14.6, 14.4], [0, 15.4]] }));
/* a chapa azul das três do sul: desbotada, com a ferrugem na metade da frente */
const ZINCO = { cor: '#86a3b8', cor2: '#7b97ac', padrao: 'mosaico', mistura: 0.3, semCadeiras: true, corEscada: '#9fb4c4', vomitorios: false, corMureta: '#6f8798', corEspelho: '#6d8aa1' };
const ferrugem = (u, v, f) => (Math.sin(u * 0.9) + Math.sin(v * 0.7 + u * 0.3)) * 0.12 + f < 0.52 ? (Math.floor(u * 1.7 + v) % 3 ? '#bd9a76' : '#cbb395') : null;
const [E0, E1] = [am(-81.4, -4), volta(am(83.6, -1.4)) + 360];
const caixa = (u, v, w, d, h, cor, giro = 0, y = 0, mais) => { const [x, z] = T([u, v]); return { u: x, v: z, w, d, h, y, giro: giro - 1.1, cor, ...mais }; };
const piso = (pts, cor) => ({ tipo: 'piso', pts: TT(pts), padrao: 'liso', cor }), pred = (u, v, w, d, h, cor, cor2) => { const [x, z] = T([u, v]); return { tipo: 'predio', u: x, v: z, w, d, h, cor, cor2 }; };

/* A FACHADA, das fotos da rua (28/12/2026): o muro do clube em azul, amarelo e branco, com os portões azuis; o do sul, branco e azul desbotado; no alto da
   parede azul das arquibancadas, a faixa vermelha */
const MURCS = [...MURAR([[117, 66], [115.4, 14], [101, -24], [79, -53], [38, -73.6], [-20, -79]], 3.2, [[1.35, '#1f4f9f'], [1.85, '#e8b43e'], [3.2, '#e3e4e4']], { portoes: [[110, -4, 4.6, '#2a559f', 3.4], [44, -72, 5, '#23489a', 3.4]] }), ...MURAR([[-96, 46], [-106, 16], [-107, -10], [-99, -34], [-80, -60], [-58, -76]], 3.3, [[1.2, '#6d7583'], [3.3, '#cfccc4']], { portoes: [[-107, -6, 4, '#5b6472', 3]] })];
const FAIXAV = [...EMVOLTA(FNOR, N0, N1, 5, 0.12, (i, L, giro, u, v) => ({ u, v, w: L + 0.2, d: 0.3, h: 1.3, y: 13.4, giro, cor: '#c9403c' })), ...EMVOLTA(FCOB, N1, C1, 5, 0.12, (i, L, giro, u, v) => ({ u, v, w: L + 0.2, d: 0.3, h: 1, y: 10.4, giro, cor: '#c9403c' }))];

export default {
  id: 'estadio-anacleto-campanella', nome: 'Anacleto Campanella', clubes: ['sao-caetano'], norte: 346.7, vazado: 0.42, folga: 22,
  corEscada: AM, chao: { cor: '#7d7a72' }, campo: { corMargem: '#5b8f4d' }, corMureta: '#3a5aa6', muro: { cor: PAREDE },
  aneis: [
    { dentro: MURO, fora: FCOB, h: [1.5, 10.5], trechos: [
      { ...NORTE, de: N0, ate: NM, escadaNaBorda: false, larguraEscada: 0, vomitorios: { angulos: [NM - 2.4], f: 0.1, larg: 3, fundo: 3.4, cor: '#2b2f38', corParapeito: '#e9e9e4' } }, { ...NORTE, de: NM, ate: N1 },
      ...COBERTA,
      /* do fim da coberta até o fundo norte, pelo sul e pelo leste: a calçada ao pé da grade */
      { de: C1, ate: E1, tipo: 'passagem', normal: true, cor: '#9a978e', fora: DSUL }] },
    /* A ARQUIBANCADA DE TRÁS DO GOL DO SUL (a primeira das três), em leque */
    { dentro: DSUL, fora: FSUL, h: [2, 9.5], fileiras: 16, corredorFrente: 0, trechos: [{ ...ZINCO, normal: true, de: S0, ate: S1, pintaEm: ferrugem, corredor: 0, paredeAtras: true, corFachada: PAREDE, corLado: '#5f7486', parapeito: 2.5 }, { de: S1, ate: S0 + 360, tipo: 'vazio' }] }
  ],
  /* a segunda e a terceira do sul: retas, separadas, cada uma virada pro campo no seu ângulo */
  retas: [
    { u: -80.4, v: -27.6, ang: 209.6, comp: 38, prof: 11.6, h: [2, 8.5], fileiras: 14, ...ZINCO, corredor: 0, corredorFrente: 0, parapeito: 2.5, corFachada: PAREDE, corLado: '#5f7486' },
    { u: -51.4, v: -49.8, ang: 253.4, comp: 35, prof: 14.6, h: [2, 9.5], fileiras: 16, ...ZINCO, cor2: '#b59f86', corredor: 0, corredorFrente: 0, parapeito: 2.5, corFachada: PAREDE, corLado: '#5f7486' }
  ],
  fachada: { cor: PAREDE }, lonas: TETO, laminas: VIGA,
  blocos: [
    ...MURCS, ...FAIXAV,
    /* as cabines debaixo do telhado, no meio; os bancos de reserva */
    caixa(-1, 53, 12, 2.6, 2.6, '#8f9498', 0, 10, { cobertura: true }), caixa(-1, 51.6, 11, 0.2, 1.2, '#30363d', 0, 11, { cobertura: true }), caixa(2.6, -47.4, 24, 3, 0.25, '#2f5fb0', 0, 2.2), caixa(2.6, -48.8, 24, 0.15, 2.2, '#4f79bd'), ...[-15.6, 9.6].flatMap(u => [caixa(u, 43.6, 9, 1.6, 0.2, '#8fb4d6', 0, 1.9), caixa(u, 44.3, 9, 0.12, 1.9, '#b9cfe2')]),
    /* o placar atrás do gol e os dois barracos da beira do gramado */
    caixa(65.6, 15.4, 5, 3.6, 2.4, '#e9e7dd', 12), caixa(66, -26, 4, 6, 2.6, '#dfe3e4', 20), caixa(-61, -38, 3, 5, 2.4, '#4a5a78', 26),
    /* o prédio em L do clube, com as caixas-d'água e os bancos laranja; os telheiros do pátio */
    caixa(90.6, -27, 9.4, 42, 6.4, '#a5988a', -27), caixa(86.4, -25, 0.3, 40, 1.4, '#3b3f45', -27, 3.4), caixa(70, -51.4, 26, 7.4, 5, '#b5aa9a', 16), ...[[98, -17], [87.4, -38.6], [72.6, -52.6]].map(([u, v]) => caixa(u, v, 2.4, 2.4, 1.8, '#8fb9c9', 0, v < -50 ? 5 : 6.4, { redondo: true })), ...[[92.4, -10], [88.6, -17.6], [82.4, -29.6]].map(([u, v]) => caixa(u, v, 1.6, 4.4, 0.8, '#c9674a', -25)), caixa(76, -41, 5, 6, 0.3, '#3f6fa8', -30, 3.6),
    caixa(44, -61, 8, 4, 3, '#d9d3c6', 20), caixa(55, -58, 6, 5, 3, '#7f8a8f', 28), caixa(109, 62, 7, 9, 4, '#8f8c86', 24), caixa(105.6, 36, 14, 12, 5, '#b3a998', 4), caixa(110.4, 10, 8, 8, 4, '#c2b6a2', 6),
    /* o muro do terreno do leste, a caixa-d'água de trás do sul e o muro alto do sudoeste */
    caixa(6, -74.6, 54, 0.4, 3, '#cfcac0'), caixa(-19.6, -62, 0.4, 25, 3, '#8a9399'), caixa(33.6, -62, 0.4, 25, 2.2, '#8a9399'), caixa(-98, -7.6, 6, 3, 9, '#dcd3b4'), caixa(-90.6, 45.6, 0.4, 24, 5, '#8f8c84', 65),
    ...[[-18.6, 67.4], [28, 67.4], [-99.4, 34.6], [-13, -71], [31, -71]].flatMap(p => { const [u, v] = T(p); return TORRE(u, v, { h: 33, base: 1.8, topo: 1.5, painel: [6, 4.6], cores: ['#a9a8a2', '#bab8b0'] }); })
  ],
  vista: [-24, 10, -34, 14, 6, 50, 72],
  entorno: [
    { tipo: 'ruas', cor: '#66686b', lista: [[12, TT([[-220, -20], [-128, 18], [-112, 60], [-90, 120], [-60, 140], [40, 142], [86, 130], [112, 96], [124, 60], [122, 10], [106, -28], [82, -60], [40, -80], [-20, -86], [-84, -84], [-150, -60]])], [9, TT([[106, -20], [150, -30], [220, -60]])], [9, TT([[-88, -86], [-92, -200]])], [9, TT([[-108, 112], [-220, 116]])]] },
    piso([[-108, 74], [106, 74], [112, 54], [100, 50], [80, 66], [-76, 64], [-96, 50], [-112, 50]], '#8f8d87'), piso([[34, -50], [60, -46], [84, -44], [80, -58], [58, -66], [34, -75]], '#a89f90'), piso([[-33, -51], [-20, -51], [-20, -74], [-33, -74]], '#a0978a'), { tipo: 'grama', u: 6, v: -63, w: 52, d: 23, cor: '#7d7f4a' }, piso([[-19, -62], [33, -61], [33, -68], [-19, -68]], '#a3774f'),
    /* o ginásio de teto verde, os galpões e a piscina; a praça de árvores atrás */
    pred(22.6, 92, 59, 45, 12, '#4a9a80', '#d9d5ca'), pred(-41.6, 91, 68, 40, 10, '#77777a', '#d2cec4'), { tipo: 'piscina', u: 59, v: 97, w: 13, d: 6 }, { tipo: 'piscina', u: 59, v: 77, w: 13, d: 6 }, piso([[53, 104], [76, 104], [76, 72], [53, 72]], '#c98f74'), { tipo: 'estacionamento', u: -98, v: 92, w: 18, d: 34, cheio: 0.05, cor: '#5f5f60' },
    { tipo: 'arvores', u: 0, v: 126, w: 140, d: 18, n: 56 }, { tipo: 'arvores', u: -108, v: -14, w: 20, d: 60, n: 26 }, { tipo: 'arvores', u: -112, v: 36, w: 16, d: 30, n: 10 }, { tipo: 'arvores', u: -50, v: -76, w: 34, d: 18, n: 16 }, { tipo: 'arvores', pts: [[-88, -57, 7], [-60, -94, 7], [-46, -94, 7], [104, 52, 8], [112, 25, 6], [108, 10, 5], [104, -6, 7], [101, -40, 6], [90, -46, 6], [72, -60, 5], [84, -58, 7], [84, -72, 7], [94, -62, 6]] },
    { tipo: 'casas', u: 0, v: -114, nu: 13, nv: 3, passo: 14 }, { tipo: 'casas', u: -150, v: -30, nu: 3, nv: 5, passo: 14 }, { tipo: 'casas', u: -150, v: 84, nu: 4, nv: 3, passo: 14 }, { tipo: 'casas', u: 152, v: 46, nu: 3, nv: 7, passo: 14 }, { tipo: 'casas', u: 128, v: -76, nu: 4, nv: 3, passo: 14 }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, o portão do norte, ao lado da arquibancada azul; a casa 2, o pátio do leste;
     a visitante, o portão do sul, entre a primeira e a segunda arquibancadas. Pra sessão dos arredores */
  entradas: { rumo: 346.7, centro: [-23.629925, -46.55983], meioDoCampo: [0.7, 1.5], pontos: [{ k: 'entrada', de: 'sao-caetano', u: 104, v: -4 }, { k: 'entrada', de: 'sao-caetano', u: 38, v: -76 }, { k: 'entrada', de: 'visitante', u: -104, v: -6 }] },
  jogo: { mandante1: [4, 26], mandante2: [75, 105], mandante3: [112, 138], visitante: [160.5, 175], tunelMandante: 14, tunelVisitante: 168, folgaPM: 3.5,
          fracao: { mandante1: 0.6, mandante2: 0.55, mandante3: 0.55, visitante1: 0.72, visitante2: 0.74, visitante3: 0.68 },
          torcidas: { comando_azul: 'mandante1' } }
};
