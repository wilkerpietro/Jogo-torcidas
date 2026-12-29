/* O ESTÁDIO DE 40 MIL dos clubes de fora do Brasil (29/12/2026; a lista em clubes_de_fora.mjs). Não é nenhum estádio de verdade: é a ferradura de concreto dos anos 40 a 70, de dois anéis, que se vê em
   Buenos Aires, Montevidéu, Lima e Bogotá. Sem marca, escudo nem nome de clube; cor neutra, porque a mesma imagem serve a 57 clubes. No quadro:
   · o ANEL DE BAIXO dá a volta inteira, de cadeira clara nas laterais e de cimento atrás dos gols;
   · o ANEL DE CIMA fecha em cima, embaixo e À ESQUERDA (a popular da casa) e abre À DIREITA, atrás do gol da visitante, onde fica o telão;
   · EM CIMA, o telhado de concreto da platéia, só naquele lado;
   · por fora, os pilares de concreto em volta do estádio. */
import { PE, foraDe, noAng } from '../medir.mjs';
import { PAINEIS } from '../fachada.mjs';
import { CLUBES_DE_FORA } from '../clubes_de_fora.mjs';
const RAD = Math.PI / 180, CIM = '#b0ada4', CIM2 = '#a3a097', BR = '#eae8e1', AZ = '#5a7fae', AZ2 = '#50749f', CL = '#dcdedd', CL2 = '#cbcecf', ESC = '#8f8c84', CONC = '#c9c5ba';
/* a volta lisa: |u/a|^n + |v/b|^n = 1 */
const OVAL = (a, b, n) => ({ forma: 'raios', a, b, raios: Array.from({ length: 720 }, (_, i) => { const t = i * Math.PI / 360; return Math.round(Math.pow(Math.pow(Math.abs(Math.cos(t)) / a, n) + Math.pow(Math.abs(Math.sin(t)) / b, n), -1 / n) * 100) / 100; }) });
const GRAMA = { a: 59, b: 41, r: 9 }, PE0 = OVAL(72, 50, 3), MEIO = OVAL(91, 68, 2.8), FIM = OVAL(116, 92, 2.6), TETO_D = OVAL(100, 74, 2.7), TETO_F = OVAL(120, 96, 2.6);
const am = (u, v) => PE(PE0, [u, v]), ang = (x, y) => (y - x + 360) % 360;
const BASE = { padrao: 'mosaico', mistura: 0.3, normal: true, corredor: 0, corEscada: ESC, larguraEscada: 1.6, corredorFrente: 1.3, paredeAtras: true, corFachada: CONC, corLado: CONC };
const CAD = (cor, cor2) => ({ ...BASE, cor, cor2 }), DEG = { ...BASE, cor: CIM, cor2: CIM2, semCadeiras: true, corEspelho: '#93908a', corEscada: BR };
/* a volta em gomos de `passo` graus; a boca vai no meio de um gomo sim, outro não */
const VOLTA = (de, ate, passo, cor, boca) => { const n = Math.round((ate - de) / passo), p = (ate - de) / n; return Array.from({ length: n }, (_, i) => { const a = de + p * i, m = ((a + p / 2) % 360 + 360) % 360; return { de: a, ate: a + p, ...cor(m), escadaNaBorda: i > 0, vomitorios: i % 2 ? { em: [0.5], larg: 3.4, fundo: 3.2, cor: '#2a2c2e', corParapeito: BR, ...boca } : false }; }); };
const lado = m => m > 38 && m < 142 ? (m > 66 && m < 114 ? CAD(AZ, AZ2) : CAD(CL, CL2)) : m > 218 && m < 322 ? (m > 246 && m < 294 ? CAD(CL, CL2) : CAD(AZ, AZ2)) : DEG;
const cima = m => m > 60 && m < 120 ? CAD(CL, CL2) : m > 240 && m < 300 ? CAD(AZ, AZ2) : DEG;
const A0 = 30, A1 = 330;

export default {
  id: 'estadio-sul-40', nome: 'Estádio Olímpico', clubes: CLUBES_DE_FORA[40], norte: 352, vazado: 0.32, folga: 18, arredoresPadrao: true,
  chao: { cor: '#8b877d' }, campo: { corMargem: '#4f9150' }, corMureta: BR, corAlambrado: '#6f7a80', muro: false,
  aneis: [
    { dentro: GRAMA, fora: PE0, h: [0.1, 0.1], trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#97948a' }] },
    { dentro: PE0, fora: MEIO, h: [1.6, 9.6], fileiras: 22, trechos: VOLTA(0, 360, 12, lado, { f: 0.5 }) },
    { dentro: MEIO, fora: FIM, h: [11.4, 26], fileiras: 30, frenteDe: 9.8, muretaAlt: 1.1, trechos: [...VOLTA(A0, A1, 12, cima, { f: 0.3 }), { de: A1, ate: A0 + 360, tipo: 'vazio' }] }
  ],
  fachada: { cor: CONC },
  /* o telhado da platéia: a laje clara em gomos, da beira do anel de baixo até o fundo */
  coberturasAnel: [{ dentro: TETO_D, fora: TETO_F, de: 52, ate: 128, n: 12, normal: true, h: 31, cai: -2, cor: '#dddbd3', cor2: '#d2d0c8', corBaixo: '#a9a69c', luzBaixo: 0.35, beiral: [1.6, 0.8], corBeiral: '#c5c2b8',
    trelicas: { angs: Array.from({ length: 13 }, (_, i) => 52 + i * 76 / 12), esp: 0.7, alt: 0.9, cor: '#b3afa4' } }],
  blocos: [
    /* os pilares de trás do telhado, em cima do muro do fundo */
    ...Array.from({ length: 13 }, (_, i) => { const a = 52 + i * 76 / 12, [u, v] = noAng(FIM, a, 0.4); return { u, v, w: 1, d: 1, h: 6, y: 25.6, giro: a, cor: '#b3afa4' }; }),
    /* por fora, os pilares em volta do anel de cima e, entre eles, as três fitas de janela da galeria */
    ...Array.from({ length: 76 }, (_, i) => { const a = A0 + 0.6 + i * (A1 - A0 - 1.2) / 75, [u, v] = foraDe(FIM, a, 0.6); return { u, v, w: 1.5, d: 0.9, h: 25, giro: a, cor: '#bdb9ad' }; }),
    ...Array.from({ length: 75 }, (_, i) => { const a = A0 + 2.6 + i * (A1 - A0 - 5.2) / 74, p = foraDe(FIM, a, 0.25), q = foraDe(FIM, a + 1, 0.25), g = Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD; return [[0, 3.6, '#4d5257'], [7, 2.4, '#5c6166'], [13, 2.4, '#5c6166'], [19, 2, '#5c6166']].map(([y, h, cor]) => ({ u: p[0], v: p[1], w: 4.4, d: 0.3, h, y, giro: g, cor })); }).flat(),
    /* o lado aberto: o muro alto em cima do anel de baixo, o telão e as duas torres de rampa nas pontas do anel de cima */
    ...Array.from({ length: 18 }, (_, i) => { const a = -28 + i * 56 / 17, [u, v] = noAng(MEIO, a, 1.2); return { u, v, w: 0.6, d: 5.6, h: 12, giro: a, cor: '#d2cec3' }; }),
    { u: 96, v: 0, w: 1.4, d: 20, h: 8.4, y: 12.6, cor: '#17191c' }, { u: 95.2, v: 0, w: 0.2, d: 18.4, h: 6.8, y: 13.4, cor: '#2b4256' }, ...[-8, 8].map(v => ({ u: 97.2, v, w: 1.2, d: 1.2, h: 20, cor: '#a9a59a' })),
    ...[30, -30].flatMap(a => { const [u, v] = noAng(FIM, a, -9); return [{ u, v: v - Math.sign(a) * 3.4, w: 13, d: 13, h: 23, redondo: true, cor: '#c5c1b5' }, ...[4, 9, 14, 19].map(y => ({ u, v: v - Math.sign(a) * 3.4, w: 13.4, d: 13.4, h: 1.2, y, redondo: true, cor: '#85827a' }))]; }),
    /* as quatro fileiras de refletor na beira do anel de cima, do lado sem telhado, e debaixo do telhado */
    ...Array.from({ length: 22 }, (_, i) => { const a = 236 + i * 68 / 21, [u, v] = noAng(FIM, a, -0.5); return { u, v, w: 0.6, d: 1.6, h: 1.1, y: 31, giro: a, cor: '#eef0ec' }; }), ...[238, 252, 270, 288, 302].map(a => { const [u, v] = noAng(FIM, a, 0.2); return { u, v, w: 0.7, d: 0.7, h: 6, y: 25.4, giro: a, cor: '#8d9294' }; })
  ],
  vista: [-20, 16, -58, 10, 14, 70, 72],
  entorno: [
    /* o bairro inventado: as quatro ruas, as casas e dois prédios */
    { tipo: 'ruas', cor: '#69676a', lista: [[10, [[-260, -116], [260, -116]]], [10, [[-260, 120], [260, 120]]], [9, [[-140, -220], [-140, 220]]], [9, [[140, -220], [140, 220]]]] },
    { tipo: 'casas', u: 0, v: 144, nu: 18, nv: 2, passo: 14 },
    { tipo: 'casas', u: 0, v: -140, nu: 18, nv: 2, passo: 14 },
    { tipo: 'casas', u: 172, v: 2, nu: 3, nv: 15, passo: 14 },
    { tipo: 'casas', u: -172, v: 2, nu: 3, nv: 15, passo: 14 },
    { tipo: 'predio', u: 164, v: 138, w: 22, d: 16, h: 14, cor: '#c9b8a0', cor2: '#d9d5ca' },
    { tipo: 'predio', u: -162, v: -136, w: 18, d: 20, h: 18, cor: '#b7bfc4', cor2: '#d9d5ca' },
    { tipo: 'arvores', u: -128, v: 2, w: 10, d: 194, n: 9 },
    { tipo: 'arvores', u: 0, v: 110, w: 238, d: 5, n: 12 }
  ],
  entradas: { pontos: [{ k: 'entrada', de: 'casa', u: -123, v: 0 }, { k: 'entrada', de: 'casa', u: 0, v: -100 }, { k: 'entrada', de: 'visitante', u: 122, v: 0 }] },
  jogo: { mandante1: [158, 202], mandante2: [252, 288], mandante3: [74, 106], visitante: [-24, 24], tunelMandante: 180, tunelVisitante: 0, folgaPM: 5,
          fracao: { mandante1: 0.38, mandante2: 0.34, mandante3: 0.34, visitante1: 0.5, visitante2: 0.5, visitante3: 0.5 } }
};
