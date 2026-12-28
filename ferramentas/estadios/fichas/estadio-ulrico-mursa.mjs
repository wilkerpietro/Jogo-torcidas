/* ULRICO MURSA (Portuguesa Santista, Santos) — refeito em 25/12/2026 pelas fotos da lista e pelo satélite de perto (8 px/m), medido
   lado por lado. O rumo do campo, pelas linhas do gramado, é 55,3 graus (a ficha tinha 56,7), e o meio dele cai em (0,9; -0,5) do
   contorno do mapa. No quadro o NOROESTE (a social coberta) fica em cima e o NORDESTE (o estacionamento) à direita; a avenida do canal
   passa embaixo.
   Estádio pequeno, retangular, rubro-verde:
   · EM CIMA, a SOCIAL COBERTA (interna 2): as cadeiras vermelhas e verdes em cima de um andar branco de salas, com a parede vermelha de
     cobogós no fundo, e a laje branca de testeira vermelha em onze vãos, apoiada numa fila de pilares no meio das cadeiras;
   · EMBAIXO, a da avenida: oito degraus em LISTRAS deitadas, verde e vermelha (na foto velha eram blocos), cinco escadas brancas e, no
     meio, a cabine vermelha em cima de pilares;
   · À ESQUERDA, atrás do gol, a baixinha de listras vermelha, verde e vermelha, com o placar no muro verde do canto;
   · À DIREITA, atrás do gol, NÃO há degrau: é um piso plano e estreito entre a grade e o muro, onde o povo fica em pé (na externa 2 ele
     está cheio).
   · No canto da avenida com o estacionamento, o prédio da entrada, vermelho em cima e verde embaixo (externa 3).
   ESTIMADO: as alturas; as divisas dos blocos da social (a foto é de um lado só); o que há atrás dela. Os setores das torcidas foram
   ditos pelo dono (15/11/2026). */
import { PAINEIS } from '../fachada.mjs';
import { PATIO } from '../medir.mjs';
const RAD = Math.PI / 180, A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360, S = (u, v) => [u - 0.9, v + 0.5], SS = l => l.map(([u, v]) => S(u, v));
const VM = '#b8433f', VM2 = '#aa3b38', VD = '#3f7d5c', VD2 = '#377252', VMV = '#c6514b', BR = '#eceae4', PISO = '#9f9b93', MURO = '#a83f3b', VERDE = '#2f6b4d';
const R = (a, b) => ({ a, b, r: 0.5 });
const EU = -57.5, EF = -61.4, E0 = -36.4, E1 = 28.6, BV = 40, BF = 48.8, B0 = -50.9, B1 = 47.6, CV = 44, CF = 54, C0 = -39.4, C1 = 39.6;
const DEG = { semCadeiras: true, espelhoPintado: true, reto: true, corredor: 0, escadaNaBorda: true, larguraEscada: 1.5, corEscada: BR, corEspelhoEscada: '#d2cfc7', vomitorios: false, corredorFrente: 0.6, corMureta: VERDE, corFachada: MURO, corLado: BR, padrao: 'mosaico', mistura: 0.25 };
/* as listras por fração da subida, com um salpicado leve do desbotado */
const LISTRA = cortes => (x, y, rnd) => { for (const [ate, c] of cortes) if (y <= ate) return rnd() < 0.2 ? (c === 'v' ? VD2 : VM2) : (c === 'v' ? VD : VM); return VM; };
const L_AV = LISTRA([[0.26, 'v'], [0.52, 'r'], [0.72, 'v'], [1, 'r']]), L_FU = LISTRA([[0.34, 'r'], [0.66, 'v'], [1, 'r']]);
const AVENIDA = [B0, -41.4, -18.2, 0.5, 19.7, 38.4, B1].map(u => A(u, -BV));
const SOCIAL = [[C1, 32, 'v'], [32, 24, 'r'], [24, 14, 'v'], [14, 3, 'l'], [3, -8, 'l'], [-8, -20, 'v'], [-20, C0, 'r']];
/* a torre de luz: o poste verde com as listras e o quadro de refletores */
const LUZ = (u0, v0) => { const [u, v] = S(u0, v0), g = Math.atan2(-v, -u) / RAD, r = g * RAD, em = s => [u - Math.sin(r) * s, v + Math.cos(r) * s]; return [{ u, v, w: 0.9, d: 0.9, h: 25, redondo: true, cor: '#3f8a5f' }, { u, v, w: 1.05, d: 1.05, h: 1.2, y: 16, redondo: true, cor: VM },
  ...[0, 1, 2, 3].map(j => ({ u, v, w: 0.2, d: 6, h: 0.15, y: 22.6 + j * 1.2, giro: g, cor: '#6b7a72' })), ...[0, 1, 2, 3].flatMap(j => [-2.6, -1.3, 0, 1.3, 2.6].map(s => { const [a, b] = em(s); return { u: a, v: b, w: 0.5, d: 0.8, h: 0.8, y: 22.7 + j * 1.2, giro: g, cor: '#e3e7e6' }; }))]; };
const VAOS = [-38.5, -31.4, -24.5, -17.4, -10.4, -3.2, 4, 11.3, 18.4, 25.8, 33.2, 40.4].map(u => u - 0.9);
const RET = (u0, u1, v0, v1, y, h, cor, mais) => ({ pontos: SS([[u0, v0], [u1, v0], [u1, v1], [u0, v1]]), y, h, cor, cobertura: false, ...mais });
const seq = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * (i + 0.5) / n);
const [ku, kv] = S(1, -47), [pu, pv] = S(60.4, -42.2);

export default {
  id: 'estadio-ulrico-mursa', nome: 'Ulrico Mursa', clubes: ['portuguesa-santista'], norte: 55.3, vazado: 0.36, folga: 16,
  chao: { cor: '#8b8780' },
  campo: { corMargem: '#558f59' },
  corMureta: VERDE, corPiso: PISO, muro: { cor: MURO }, alambrado: { h: 1.7, cor: '#2c5f49', corTela: '#3b6b57', opacidade: 0.16, corBase: VMV, limiar: 1 },
  aneis: [
    { dentro: { a: 56, b: 37.7, r: 0.5 }, fora: PATIO([[A(C1, CV), A(C0, CV), 'v', CV], [A(EU, E1), A(EU, E0), 'u', EU], [A(B0, -BV), A(B1, -BV), 'v', -BV]], [EF, 60.7, -46, 44]), trechos: [
      { de: A(56, -37.4) - 360, ate: A(56, 37.4), tipo: 'passagem', cor: '#5a5c60' }, { de: A(56, 37.4), ate: A(56, -37.4), tipo: 'passagem', cor: PISO }] },
    { dentro: R(-EU, BV), fora: R(62.4, 55), h: [1, 4.6], trechos: [
      { de: AVENIDA[6] - 360, ate: A(C1, CV), tipo: 'vazio' },
      /* EM CIMA, a social */
      ...SOCIAL.map(([u1, u0, c], i) => ({ de: A(u1, CV), ate: A(u0, CV), dentro: R(70, CV), fora: R(70, CF), reto: true, h: [3.4, 7.6], cor: c === 'v' ? VD : c === 'l' ? '#cb4a3a' : '#9c3a36', cor2: c === 'v' ? VD2 : c === 'l' ? '#bd4233' : '#8f3330', padrao: 'mosaico', mistura: 0.3, corDegrau: '#8d8a83', corredor: 0, escadaNaBorda: i > 0, larguraEscada: 1.3, corEscada: BR, vomitorios: false, corredorFrente: 0.8, muretaAlt: 0.6,
        corMureta: BR, corFachada: BR, corLado: BR, faixasFundo: [[7.6, BR], [40, '#8f3a2f']], parapeito: 2.6 })),
      { de: A(C0, CV), ate: A(EU, E1), tipo: 'vazio' },
      /* À ESQUERDA, atrás do gol */
      ...[E1, 14.6, 0, -20.6, E0].map(v => A(EU, v)).slice(0, -1).map((de, i, l) => ({ ...DEG, de, ate: [...l, A(EU, E0)][i + 1], escadaNaBorda: i > 0, dentro: R(-EU, 60), fora: R(-EF, 60), h: [1.1, 3.1], cor: VM, cor2: VM2, pinta: L_FU, passoFileira: 0.6, corredorFrente: 0.3, parapeito: 0.5 })),
      { de: A(EU, E0), ate: AVENIDA[0], tipo: 'vazio' },
      /* EMBAIXO, a da avenida, com o muro alto de listra verde e vermelha */
      ...AVENIDA.slice(0, -1).map((de, i) => ({ ...DEG, de, ate: AVENIDA[i + 1], escadaNaBorda: i > 0, dentro: R(70, BV), fora: R(70, BF), h: [1, 4.8], cor: VM, cor2: VM2, pinta: L_AV, faixasFundo: [[1.5, VERDE], [40, MURO]], parapeito: 2.6 }))
    ] }
  ],
  fachada: { cor: MURO },
  telhados: [
    /* a laje da social: a ponta da esquerda acaba 1,3 m antes */
    { pontos: SS([[-38.5, 44], [-17.4, 44], [-17.4, 54.6], [-38.5, 54.6]]), y: 10, h: 0.35, cor: '#55534f', inclina: { de: S(0, 54.6), ate: S(0, 42.7), dh: 1.2 } }, { pontos: SS([[-17.4, 42.7], [40.4, 42.7], [40.4, 54.6], [-17.4, 54.6]]), y: 10, h: 0.35, cor: '#55534f', inclina: { de: S(0, 54.6), ate: S(0, 42.7), dh: 1.2 } },
    { pontos: SS([[-38.4, 44.1], [40.3, 44.1], [40.3, 54.5], [-38.4, 54.5]]), y: 9.86, h: 0.12, cor: '#f6f4ee', sombra: false, inclina: { de: S(0, 54.6), ate: S(0, 42.7), dh: 1.2 } },
    /* o telhado grande da ponta direita, os prédios da esquerda e os cobertos de trás */
    RET(40.6, 69.6, 43, 53, 0, 7, '#4c4b4a', {}), RET(40.6, 69.6, 53, 62.6, 0, 7, '#565553', {}), RET(-54, -44, 45.4, 62.6, 0, 7.4, '#8a8078', {}), RET(-59.4, -54, 56, 62.6, 0, 6, '#8a8078', {}), RET(-44, -25.6, 59, 63.4, 0, 4.4, '#85807a', {}), RET(-24.6, -8.4, 58, 64.6, 0, 4.4, '#5d5b58', {}), RET(-7.4, 5, 58.8, 64, 0, 4.2, '#7a4a42', {}), RET(6, 40, 56.6, 63.4, 0, 4, '#8d8b85', {}),
    /* o piso claro do canto da entrada e o recorte da rua */
    { pontos: SS([[51, -41], [57, -38.6], [57, -46.4], [51, -48]]), y: 0.05, h: 0.1, cor: '#b9b3a8', cobertura: false }
  ],
  blocos: [
    /* A RUA (fotos da rua, 2025): o muro alto da avenida: o rodapé verde com as janelinhas da bilheteria, a faixa vermelha e, em cima, os painéis verdes entre os pilares vermelhos */
    ...PAINEIS([-51, -49.2], [18, -49.2], { n: 9, y: 3.7, h: 2.9, vao: 0.12, cores: ['#2a6652', '#2f6e59', '#265e4b'], esp: 0.3 }), ...PAINEIS([18, -49.2], [48, -49.2], { n: 4, y: 3.7, h: 2.9, vao: 0.12, cores: ['#2a6652', '#2f6e59'], esp: 0.3 }), ...PAINEIS([-51, -49.3], [48, -49.3], { n: 13, y: 3.2, h: 0.35, vao: 0, cor: '#a03c34', esp: 0.7 }), ...PAINEIS([14, -49.2], [44, -49.2], { n: 10, y: 1.1, h: 0.6, vao: 0.8, cor: '#26302c', esp: 0.3 }),
    /* a social: a testeira vermelha, os pilares e as vigas por baixo da laje, os cobogós do fundo e o andar branco das salas */
    { u: S(-28, 0)[0], v: S(0, 44)[1], w: 21.1, d: 0.3, h: 0.7, y: 10.9, cor: VMV, cobertura: true }, { u: S(11.5, 0)[0], v: S(0, 42.7)[1], w: 57.8, d: 0.3, h: 0.7, y: 11, cor: VMV, cobertura: true },
    ...VAOS.flatMap((u, i) => [{ u, v: 48.4, w: 0.35, d: 11, h: 0.5, y: 9.6, cor: BR, cobertura: true }, ...(i && i < 11 ? [{ u, v: 47.6, w: 0.45, d: 0.45, h: 2, y: 4.6, cor: VERDE }, { u, v: 47.6, w: 0.45, d: 0.45, h: 3.4, y: 6.6, cor: BR }, { u: u + 3.6, v: 53.9, w: 1.3, d: 0.15, h: 1, y: 8.6, cor: '#e9e4d8' }] : [])]),
    { u: 0.1, v: 43.92, w: 79, d: 0.1, h: 1, y: 0, cor: VERDE }, ...seq(-37, 37, 13).map((u, i) => ({ u, v: 43.86, w: i % 3 === 1 ? 1.2 : 3.4, d: 0.12, h: i % 3 === 1 ? 2.2 : 0.9, y: i % 3 === 1 ? 0 : 1.5, cor: i % 3 === 1 ? '#234a38' : '#3e4d49' })),
    /* as escadas vermelhas que sobem do piso pras cadeiras */
    ...[-17, 6, 26].flatMap(u => [{ u, v: 42.9, w: 6.4, d: 1.3, h: 0.3, y: 0, sobe: 3.4, cor: '#b9b5ac' }, { u, v: 42.2, w: 6.4, d: 0.1, h: 1, y: 0.3, sobe: 3.4, cor: VMV }]),
    /* os bancos de reserva */
    ...[[1.4, 17.2, '#f0ede6'], [-18, 6.8, '#cdbfb4']].flatMap(([u0, w, cor]) => { const [u, v] = S(u0, 37); return [{ u, v: v - 0.4, w, d: 2.2, h: 0.2, y: 2.1, cor }, { u, v: v + 0.6, w, d: 0.15, h: 2.1, cor: '#3d8a72' }]; }),
    /* a cabine vermelha no meio da avenida, em cima dos pilares */
    { u: ku, v: kv + 0.1, w: 28.6, d: 6, h: 2.7, y: 6.2, cor: '#c0605a' }, { u: ku, v: kv + 3.15, w: 27.6, d: 0.1, h: 1.3, y: 6.9, cor: '#2f3a38' }, { u: ku, v: kv + 0.5, w: 29.6, d: 7.2, h: 0.3, y: 8.9, cor: '#b3a199' }, ...seq(-14, 14, 6).map(u => ({ u, v: kv + 2.8, w: 0.4, d: 0.4, h: 4.4, y: 1.8, cor: BR })), { u: ku, v: -48.95, w: 28.6, d: 0.3, h: 8.9, cor: MURO },
    /* a faixa branca com o nome no muro alto da avenida (interna 3) e a faixa de fora */
    { u: 33, v: -48.55, w: 0.2, d: 20, h: 1.2, y: 6, giro: 90, cor: MURO, texto: 'A.A. PORTUGUESA SANTISTA', textoFace: true, corTexto: '#f2f0ea', textoAltura: 0.7, textoLargura: 0.94 }, { u: -32.6, v: -49.1, w: 36, d: 0.2, h: 0.5, y: 5.8, cor: BR }, { u: 31, v: -49.1, w: 33, d: 0.2, h: 0.5, y: 5.8, cor: BR },
    /* o prédio da entrada, no canto do estacionamento: verde embaixo, vermelho em cima, a moldura branca das janelas e os portões */
    { u: pu, v: pv, w: 7.4, d: 8, h: 3.2, cor: '#3f7a5c' }, { u: pu, v: pv, w: 7.6, d: 8.2, h: 3.8, y: 3.2, cor: '#c8544b' }, { u: pu, v: pv, w: 7, d: 7.6, h: 0.4, y: 7, cor: '#e7ddd6' },
    { u: pu, v: pv - 4.15, w: 5.8, d: 0.1, h: 1.9, y: 4, cor: BR }, ...[-1.9, 1.9].map(d => ({ u: pu + d, v: pv - 4.22, w: 1.5, d: 0.1, h: 1.3, y: 4.3, cor: '#394640' })), { u: pu, v: pv - 4.22, w: 2.1, d: 0.08, h: 1.4, y: 4.25, cor: '#4f8768' }, { u: pu, v: pv - 4.1, w: 5, d: 0.1, h: 2.4, cor: '#25332c' }, ...[-2.1, 2.1].map(d => ({ u: pu + d, v: pv - 4.16, w: 0.9, d: 0.1, h: 2.3, cor: '#b8433f' })),
    { u: 51.6, v: -47.9, w: 9, d: 0.4, h: 3.4, giro: 14, cor: MURO },
    /* o muro verde do canto, com o placar, e o muro vermelho da direita */
    { u: -59.4, v: 34, w: 1, d: 9, h: 5, cor: VERDE }, { u: -58.7, v: 34.4, w: 0.4, d: 6.4, h: 2.4, y: 2.3, cor: '#26292b', texto: 'PORTUGUESA|VISITANTE', textoFace: true, corTexto: '#f2f0ea', textoAltura: 0.34, textoLargura: 0.7 }, { u: 60.8, v: -4, w: 0.3, d: 66, h: 2.8, cor: MURO },
    ...LUZ(61, 40.6), ...LUZ(-58.6, 41.4), ...LUZ(-59, -41), ...LUZ(55, -42)
  ],
  /* de perto da bandeirinha, olhando a da avenida e o fundo da esquerda (como a interna 3) */
  vista: [50, 2.2, 10, -40, 6, 46, 62],
  entorno: [
    { tipo: 'ruas', cor: '#6e6d70', lista: [[7, [[-200, -51.6], [30, -52], [50, -53], [70, -48], [200, -47]]], [10, [[-200, -74], [200, -74]]], [8, [[24, -68], [50, -58], [70, -49]]], [5, [[91, -40], [90, 160]]]] }, { tipo: 'agua', u: -44, v: -62.6, w: 138, d: 9 }, { tipo: 'agua', u: 99, v: -63, w: 58, d: 9 },
    { tipo: 'piso', pts: [[25, -56], [36, -56], [20, -67]], padrao: 'liso', cor: '#6f8f5c' }, { tipo: 'grama', u: 64.4, v: 3, w: 6, d: 34, cor: '#5f9a55' }, { tipo: 'estacionamento', u: 76, v: 8, w: 14, d: 62, cheio: 0.5, cor: '#99958c' }, { tipo: 'estacionamento', u: 124, v: 24, w: 56, d: 70, cheio: 0.5, cor: '#7d7a75' },
    /* a lona branca do circo e a menor (o satélite), e o terreno de trás tomado de mato */
    { tipo: 'cupula', u: -90, v: 46, r: 21, h: 5, cor: '#f3f1ec', cor2: '#e6e3dc', calota: 9 }, { tipo: 'cupula', u: -86, v: 8, r: 9, h: 4, cor: '#f3f1ec', cor2: '#e6e3dc', calota: 4 }, { tipo: 'piso', pts: [[-130, 68], [70, 68], [70, 170], [-130, 170]], padrao: 'liso', cor: '#7d8a5c' }, { tipo: 'piso', pts: [[-128, 24], [-63, 24], [-63, -46], [-128, -46]], padrao: 'liso', cor: '#a09a8f' },
    { tipo: 'predio', u: -128, v: 4, w: 14, d: 34, h: 6, giro: 40, cor: '#b0563f', cor2: '#c06a50' }, { tipo: 'predio', u: 116, v: 96, w: 40, d: 34, h: 7, giro: 40, cor: '#5e5d5b', cor2: '#6c6b69' },
    { tipo: 'arvores', pts: [[84, -32, 8], [90, -28, 6], [76, -34, 6], [83, 12, 4], [83, -4, 4], [83, 30, 4], [62, 78, 7], [54, 82, 7], [70, 84, 7], [40, 96, 8], [30, 110, 8], [46, 114, 8], [34, 82, 6], [-34, 110, 9], [-22, 104, 8], [-46, 106, 7], [-80, 118, 6], [-58, -57, 5], [-28, -57, 4], [-90, -57, 5], [-72, -58, 4], [80, -57, 4], [36, -92, 6], [-140, -60, 6]] },
    { tipo: 'predios', lista: [[-128, -100, 50, 20, 38, 9], [-88, -92, 18, 14, 0, 5], [-60, -94, 16, 14, 30, 5], [-40, -104, 30, 12, 36, 5], [-14, -92, 32, 16, -6, 5, 'g'], [-24, -118, 30, 12, 36, 5], [-60, -122, 30, 16, 36, 5], [64, -126, 60, 40, 20, 12]] }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, o prédio da entrada, na avenida; a casa 2, o portão do
     estacionamento, do lado da social; a visitante, na avenida, na ponta direita da arquibancada. Pra sessão dos arredores */
  entradas: { rumo: 55.3, centro: [-23.947112, -46.337347], meioDoCampo: [0.9, -0.5], pontos: [{ k: 'entrada', de: 'portuguesa-santista', u: 60, v: -48 }, { k: 'entrada', de: 'portuguesa-santista', u: 66, v: 38 }, { k: 'entrada', de: 'visitante', u: 40, v: -52 }] },
  /* dono, 15/11/2026: "Força Rubro Verde fica na arquibancada atrás do gol, a visitante fica no fim da arquibancada sul". A
     Força Rubro Verde na baixinha de trás do gol da esquerda e a visitante na ponta direita da arquibancada da avenida (a ponta
     longe dela); os outros bondes da casa na social */
  jogo: { mandante1: [A(EU, 14), A(EU, -14)], mandante2: [A(12, CV), A(-12, CV)], mandante3: [A(37, CV), A(20, CV)], visitante: [A(22, -BV), A(46, -BV)],
          tunelMandante: 180, tunelVisitante: A(34, -BV), folgaPM: 4,
          fracao: { mandante1: 0.82, mandante2: 0.68, mandante3: 0.68, visitante1: 0.6, visitante2: 0.6, visitante3: 0.6 },
          torcidas: { forca_rubro_verde: 'mandante1' } }
};
