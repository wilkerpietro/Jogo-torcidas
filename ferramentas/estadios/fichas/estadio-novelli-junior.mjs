/* NOVELLI JÚNIOR (Ituano, Itu) — pelo mapa de setores achado na busca, pelo
   satélite e pelas fotos de referência (15/11/2026); o meio do campo foi
   tirado dos dois gols. O campo corre de sul-sudeste a norte-noroeste; no
   quadro o OESTE (a coberta) fica em cima e o NORTE à direita.
   Quatro arquibancadas RETAS de cadeira vermelha, separadas nos cantos, em
   volta de um gramado oval com o piso de concreto e asfalto por fora:
   · EM CIMA (oeste), a COBERTA: comprida e rasa (12 m), toda debaixo do
     telhado cinza, com o prédio atrás. No mapa: a metade norte é a Coberta
     Ituano, a metade sul a Coberta Visitante.
   · À DIREITA (norte), a ARQUIBANCADA ITUANO: a mais funda (26 m), com o
     escudo em cadeira preta no meio. É uma peça só, que dobra nas duas
     pontas em direção ao campo (40 graus).
   · À ESQUERDA (sul), a ARQUIBANCADA VISITANTE: igual, mais rasa (16 m),
     com as pontas dobradas a 45 graus, de cadeira clara.
   · EMBAIXO (leste), a CENTRAL, em dois lances: o de baixo e, atrás do
     corredor, o de cima, com o ITUANO escrito em cadeira escura.
   CONFERIDO em 26/12/2026 no satélite de perto: o rumo é o certo (o mapa aponta pro campo de treino vizinho), e o que mudou foi o escudo, as escadas
   dos dois fundos, o placar e a volta do estádio.
   OS ACESSOS: nenhuma boca de vomitório aparece; ficou sem. */
import { MURO } from '../fachada.mjs';
const VM = '#c8473f', VM2 = '#bb4038', PT = '#2b2d33', BR = '#e3ddd0', ESC = '#e9d9d3';
const RAD = Math.PI / 180;
const A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
/* a grama oval; a família de contornos das arquibancadas: a linha da frente (k = 0) e as de k metros pra trás */
const GRAMA = { a: 85, b: 44.5, r: 40 };
const C = k => ({ a: 87.5 + k, b: 48.5 + k, r: 1 + k });
const CAD = (de, ate, mais) => ({ de, ate, cor: VM, cor2: VM2, padrao: 'mosaico', mistura: 0.3, corredor: 10, corEscada: ESC, vomitorios: false, ...mais });
/* UMA ARQUIBANCADA DE TRÁS DO GOL (dono, 15/11/2026, com o mapa de setores: "as bordas das arquibancadas atrás do gol não
   ficaram bem feitas, observe o formato"): é UMA PEÇA SÓ, que DOBRA nas duas pontas em direção ao campo. Cada ponta é o
   mesmo lance, com a mesma fundura e a mesma altura: primeiro o leque da dobra (o canto, emendado no lance) e depois o
   trecho reto da ponta (uma `reta` encostada no leque). Eu tinha feito as pontas como blocos soltos, com vão.
   `lado`: +1 a do norte (à direita), -1 a do sul; `vfim`: onde o lance reto acaba; `k`: a fundura; `dobra`: os graus;
   `comp`: o comprimento da ponta, pela frente; `cor`: a cadeira da ponta. */
const R0 = 2;
/* O ESCUDO nas cadeiras (26/12/2026, pelo satélite de perto; era um retângulo): escuro, de 17 m de largura, com a ponta pro campo e duas faixas
   claras. `v` atravessado, `f` de 0 na frente a 1 no fundo */
const ESCUDO = (u, v, f) => { const P = [[0.04, 0], [0.14, 3], [0.28, 7], [0.42, 8.4], [0.54, 7.9], [0.66, 6.3], [0.71, 6.9], [0.8, 7.4], [0.88, 6.4], [0.92, 0]]; let w = 0; for (let i = 0; i < P.length - 1; i++) if (f >= P[i][0] && f < P[i + 1][0]) w = P[i][1] + (P[i + 1][1] - P[i][1]) * (f - P[i][0]) / (P[i + 1][0] - P[i][0]);
  const x = Math.sign(u) * v; if (Math.abs(x) >= w) return null; if (x > -5.6 && x < -3.8 && f > 0.2 && f < 0.66) return '#e6b9b2'; if (x > 3.2 && x < 5 && f > 0.2 && f < 0.4) return '#e6b9b2'; if (x > 2.4 && x < 5.4 && f > 0.72 && f < 0.82) return '#eeeae4'; return PT; };
const naDobra = (lado, sv, vfim, fi) => [lado * (87.5 - R0 + R0 * Math.cos(fi * RAD)), sv * (vfim + R0 * Math.sin(fi * RAD))];
const angDe = (lado, [u, v]) => A(u, v) - (lado > 0 && v < 0 ? 360 : 0);
const FUNDO = (lado, vfim, k, h, dobra, cor, cor2) => {
  const a = v => angDe(lado, [lado * 87.5, v]), base = { fora: C(k), h, paredeAtras: true, corFachada: '#d9d6cc' };
  const o = [-vfim, -26, -16.5, 0, 16.5, 26, vfim].map(v => -lado * v).map(v => -v);
  const leque = sv => { const x = [a(sv * vfim), angDe(lado, naDobra(lado, sv, vfim, dobra))].sort((p, q) => p - q);
    return { de: x[0], ate: x[1], dentro: { a: 87.5, b: vfim + R0, r: R0 }, fora: { a: 87.5 + k, b: vfim + R0 + k, r: R0 + k }, h, cor, cor2, padrao: 'mosaico', mistura: 0.3, celula: 0.045, corredor: 0,
      vomitorios: false, paredeAtras: true, corFachada: '#d9d6cc' }; };
  const vs = lado > 0 ? o : o.slice().sort((p, q) => q - p);
  return [...vs.slice(0, -1).map((v, k) => CAD(a(v), a(vs[k + 1]), { ...base, corredor: 0, celula: 0.6, escadaNaBorda: k > 0, larguraEscada: k ? 1.3 : 0, ...(k === 2 || k === 3 ? { pintaEm: ESCUDO } : {}) })), leque(1), leque(-1)]; };
/* o trecho reto de uma ponta, depois da dobra */
const PONTA = (lado, sv, vfim, k, h1, dobra, comp, cor, cor2) => { const p = naDobra(lado, sv, vfim, dobra), c = Math.cos(dobra * RAD), n = Math.sin(dobra * RAD);
  return { u: p[0] - lado * n * comp / 2, v: p[1] + sv * c * comp / 2, ang: Math.atan2(sv * n, lado * c) / RAD, comp, prof: k, h: [1.5, h1], cor, cor2, padrao: 'mosaico', mistura: 0.3, corredor: 0, corredorFrente: 0,
    vomitorios: false, corFachada: '#d9d6cc', corLado: '#c9c6bb' }; };
/* as pontas da arquibancada do norte aparecem escuras no satélite; as da do sul, claras */
const P_N = ['#55565c', '#494a50'], P_S = [BR, '#d6d0c3'];

export default {
  id: 'estadio-novelli-junior', nome: 'Novelli Júnior', clubes: ['ituano'], norte: 338.3, vazado: 0.4, folga: 24,
  corEscada: ESC,
  chao: { cor: '#6f6d68' },
  campo: { corMargem: '#55934f' },
  corMureta: '#e9e9e4',
  aneis: [
    /* o piso em volta do gramado oval, até a linha da frente das arquibancadas */
    { dentro: GRAMA, fora: C(0), h: [0.2, 0.2], fileiras: 2, corredorFrente: 0, trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#8a8780' }] },
    /* AS ARQUIBANCADAS */
    { dentro: C(0), fora: C(26), reto: true, andarReto: true, h: [1.5, 13], fileiras: 28,
      trechos: [
        /* a ARQUIBANCADA ITUANO (norte, à direita) */
        ...FUNDO(1, 36.7, 26, [1.5, 13], 40, ...P_N),
        /* a COBERTA (oeste, em cima): a metade norte vermelha, o meio branco, a metade sul vermelha */
        CAD(A(80, 48.5), A(30, 48.5), { fora: C(13.5), h: [1.5, 7.5], corredor: 16, paredeAtras: true, corFachada: '#3a3d44' }),
        CAD(A(30, 48.5), A(-20, 48.5), { fora: C(13.5), h: [1.5, 7.5], cor: '#e9e6e0', cor2: '#dcd9d2', corredor: 16, paredeAtras: true, corFachada: '#3a3d44' }),
        CAD(A(-20, 48.5), A(-67.5, 48.5), { fora: C(13.5), h: [1.5, 7.5], corredor: 16, paredeAtras: true, corFachada: '#3a3d44' }),
        /* a ARQUIBANCADA VISITANTE (sul, à esquerda) */
        ...FUNDO(-1, 37.5, 16, [1.5, 9], 45, ...P_S),
        /* a CENTRAL (leste, embaixo): o lance de baixo */
        CAD(A(-61, -48.5), A(68, -48.5), { fora: C(10), h: [1.5, 6], corredor: 20 })
      ] },
    /* o corredor entre os dois lances da central */
    { dentro: C(10), fora: C(13.5), reto: true, andarReto: true, h: [6, 6], fileiras: 2, corredorFrente: 0,
      trechos: [{ de: A(-61, -58.5), ate: A(68, -58.5), tipo: 'passagem', alt: 6, cor: '#b9b6ad' }] },
    /* a CENTRAL: o lance de cima, com o ITUANO nas cadeiras */
    { dentro: C(13.5), fora: C(26), reto: true, andarReto: true, h: [7, 12], fileiras: 10, corredorFrente: 0,
      trechos: [CAD(A(-53, -62), A(52.5, -62), { fora: C(23), cor: VM, cor2: VM, corredor: 0, passoFileira: 0.45, celula: 0.4, texto: 'ITUANO', corTexto: PT, textoLargura: 0.84, textoAltura: 0.74,
                  paredeAtras: true, corFachada: '#d9d6cc' })] }
  ],
  /* as quatro pontas dobradas das arquibancadas de trás dos gols */
  retas: [PONTA(1, 1, 36.7, 26, 13, 40, 8, ...P_N), PONTA(1, -1, 36.7, 26, 13, 40, 8, ...P_N), PONTA(-1, 1, 37.5, 16, 9, 45, 9.5, ...P_S), PONTA(-1, -1, 37.5, 16, 9, 45, 9.5, ...P_S)],
  /* o telhado cinza da coberta */
  telhados: [{ y: 11.5, h: 0.5, cor: '#a9aaa8', pontos: [[-67.5, 51.3], [80, 51.3], [80, 62.5], [-67.5, 62.5]] }],
  fachada: { cor: '#d9d6cc' },
  /* as duas torres de trás da coberta e as duas do corredor da central */
  refletores: [[-30, 78, 38], [25, 78, 38], [-27, -60.2, 38, 6], [27.5, -60.2, 38, 6]],
  blocos: [
    /* (das fotos da rua, 28/12/2026) o muro de bloco cinza-azulado da rua do leste e dos cantos */
    ...MURO([[-112, -40], [-108, -64], [-92, -74.6], [92, -75.4], [112, -66], [122, -44]], 2.8, [[2.8, '#59616d']], { pilar: [8, '#646c78'], portoes: [[80, -75.2, 5, '#7d8794', 2.8], [-84, -74.8, 4, '#4b535f', 2.6]] }),
    /* o prédio de trás da coberta e o bloco das cabines */
    { u: 6, v: 66.5, w: 147, d: 7, h: 10, cor: '#3a3d44' }, { u: 29, v: 73.5, w: 43, d: 7, h: 9, cor: '#4a4d54' },
    /* o placar escuro no alto da arquibancada do norte, em cima do escudo */
    { u: 112, v: 0, w: 2, d: 15, h: 5.4, y: 12.4, cor: '#2a2d35' }, { u: 110.9, v: 0, w: 0.2, d: 13.6, h: 4.2, y: 13, cor: '#3b4150' },
    /* os bancos de reserva vermelhos, do lado da coberta */
    { u: -11, v: 42, w: 9, d: 2.2, h: 2, cor: '#c8473f' }, { u: 2, v: 42, w: 4, d: 2.2, h: 2, cor: '#c8473f' }, { u: 14, v: 42, w: 9, d: 2.2, h: 2, cor: '#c8473f' }
  ],
  entorno: [
    /* em cima (oeste): o pátio, as piscinas do clube, o prédio de telha e os campos; à esquerda (sul), o campo de treino */
    { tipo: 'piscina', u: 71, v: 96, w: 15, d: 22 }, { tipo: 'piscina', u: 102, v: 98, w: 26, d: 21 }, { tipo: 'predio', u: -94, v: 88, w: 19, d: 34, h: 6, cor: '#c98a5a', cor2: '#dcd3c4' }, { tipo: 'predio', u: -96, v: 122, w: 14, d: 30, h: 6, cor: '#c9764a', cor2: '#dcd3c4' }, { tipo: 'estacionamento', u: -66, v: 104, w: 34, d: 44, cheio: 0.3, cor: '#a39c90' },
    { tipo: 'grama', u: 4, v: 110, w: 94, d: 54, cor: '#6f7a4c' }, { tipo: 'grama', u: -148, v: -6, w: 70, d: 112, cor: '#4a7a50' }, { tipo: 'grama', u: -150, v: 104, w: 72, d: 72, cor: '#4a7a50' },
    /* embaixo (leste): a rua, as árvores, a rotatória e as casas */
    { tipo: 'ruas', cor: '#66656a', lista: [[11, [[-200, -60], [-60, -72], [60, -80]]], [26, [[62, -80], [82, -70], [102, -82], [104, -104], [84, -118], [64, -108], [62, -80]]], [10, [[104, -78], [150, -40], [200, 0]]], [9, [[106, -96], [220, -92]]]] },
    { tipo: 'grama', u: 83, v: -94, w: 14, d: 14, cor: '#5f7f4a' }, { tipo: 'arvores', u: 14, v: -76, w: 100, d: 6, n: 24 }, { tipo: 'arvores', u: 30, v: -106, w: 44, d: 46, n: 34 }, { tipo: 'casas', u: 142, v: -62, nu: 3, nv: 2, passo: 14 }, { tipo: 'casas', u: 142, v: -116, nu: 4, nv: 2, passo: 14 }, { tipo: 'casas', u: -84, v: -108, nu: 8, nv: 3, passo: 14 },
    /* à direita (norte): o ginásio redondo e as árvores */
    { tipo: 'cupula', u: 147, v: 5, r: 23, h: 9, cor: '#dcdcd6', cor2: '#c9c9c4' }, { tipo: 'arvores', pts: [[120, 42, 6], [126, 38, 5], [122, -30, 7], [130, -26, 6], [138, -28, 6]] }
  ],
  /* pelo mapa de setores: a Galoucura do Ituano na Arquibancada Ituano (atrás do gol do norte) e a VISITANTE na Arquibancada
     Visitante (atrás do gol do sul); os outros bondes da casa na central e na metade norte da coberta */
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, a rotatória do nordeste; a casa 2, o pátio de trás da coberta; a visitante,
     a rua do leste, no canto da arquibancada dela. Pra sessão dos arredores */
  entradas: { rumo: 338.3, centro: [-23.2807862, -47.2877077], pontos: [{ k: 'entrada', de: 'ituano', u: 72, v: -68 }, { k: 'entrada', de: 'ituano', u: 88, v: 62 }, { k: 'entrada', de: 'visitante', u: -72, v: -66 }] },
  jogo: { mandante1: [-14, 16], mandante2: [255, 285], mandante3: [50, 72], visitante: [165, 195], tunelMandante: 0, tunelVisitante: 180, folgaPM: 4,
          fracao: { mandante1: 0.5, mandante2: 0.4, mandante3: 0.5, visitante1: 0.5, visitante2: 0.55, visitante3: 0.45 },
          torcidas: { galoucura_do_ituano: 'mandante1' } }
};
