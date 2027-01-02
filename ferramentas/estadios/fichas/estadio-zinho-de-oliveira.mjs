/* ZINHO DE OLIVEIRA (Estádio Municipal Zinho Oliveira, Águia de Marabá, Marabá)
   — pelas cinco fotos que o dono mandou (16/11/2026: "segue imagens do zinho de
   oliveira, vamos separar o águia de marabá") e pelo satélite (o do Google; o da
   Esri não tem Marabá). O rumo do campo, 70 graus, saiu do contorno do terreno
   no OpenStreetMap e das linhas do gramado.
   No quadro o NOROESTE (a rua, com a arquibancada coberta) fica em cima e o
   NORDESTE à direita. Estádio apertado no meio das casas da Velha Marabá, com a
   grama de 105 × 70 m e arquibancada de degrau verde nos quatro lados:
   · EM CIMA, a ARQUIBANCADA COBERTA: um prédio de 60 m, branco de pilastras
     amarelas e barra verde pra rua, com a faixa de cobogó verde e o letreiro
     ESTÁDIO MUNICIPAL ZINHO OLIVEIRA; o telhado cinza de uma água sobre a
     estrutura verde, os vestiários embaixo.
   · À ESQUERDA (sudoeste) e À DIREITA (nordeste), atrás dos gols, as de degrau
     verde de espelho branco, de uns nove degraus, com o muro branco atrás; atrás
     da da direita, o degrau velho de concreto, marrom, cercado de tela.
   · EMBAIXO (sudeste), colada nas casas, a lateral baixa: quatro degraus verdes
     com a barra azul na frente e o muro branco atrás.
   ESTIMADO (sem foto de perto de cada uma): as alturas, a inclinação do telhado
   (mais alto do lado do campo), o tamanho do gramado (100 × 66), as torres de
   luz e os anexos dos dois lados do prédio. O satélite é anterior à reforma.
   AS TORCIDAS (escolha minha, pela foto do jogo: as bandeiras estão atrás do
   gol do sudoeste): a Jovem Águia atrás do gol da esquerda; a visitante atrás
   do gol da direita. */
const RAD = Math.PI / 180;
const A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
const VERDE = '#1f8d4d', VERDE2 = '#1b8346', BRANCO = '#eceee9', AMARELO = '#f2cf1d', MARROM = '#8a6f5c', AZUL = '#2b63b8';
/* a beira de dentro (o fim da grama) e os fundos de cada lado */
const I = { a: 52.6, b: 35.2, r: 0.5 };
const LAT = b => ({ a: 52.6, b, r: 0.5 }), FUN = a => ({ a, b: 35.2, r: 0.5 });
const DEGRAU = { cor: VERDE, cor2: VERDE2, padrao: 'mosaico', mistura: 0.2, semCadeiras: true, corEspelho: BRANCO, corEscada: '#d9dcd6', vomitorios: false, paredeAtras: true, corFachada: BRANCO };
const MURO = (pts, h = 3.2, cor = BRANCO) => pts.slice(1).map((b, i) => { const a = pts[i], du = b[0] - a[0], dv = b[1] - a[1];
  return { u: (a[0] + b[0]) / 2, v: (a[1] + b[1]) / 2, w: Math.hypot(du, dv) + 0.4, d: 0.4, h, cor, giro: Math.atan2(dv, du) / RAD }; });
/* o prédio da coberta: de u = -29.5 a 30.8; a arquibancada vai até v = 43.7 e o prédio até a rua, em v = 49.7 */
const PU0 = -29.5, PU1 = 30.8, PUM = (PU0 + PU1) / 2, PLARG = PU1 - PU0, RUA = 49.7, ALT = 8.6;

export default {
  id: 'estadio-zinho-de-oliveira', nome: 'Zinho de Oliveira', clubes: ['aguia-de-maraba'], norte: 70, vazado: 0.3, folga: 22,
  chao: { cor: '#8a857b' },
  campo: { c: 100, l: 66, corMargem: '#4f9a55' },
  corMureta: BRANCO, corAlambrado: '#2f7d4c',
  aneis: [
    /* a margem de grama em volta do gramado, ao pé de tudo: liga as quatro arquibancadas */
    { dentro: { a: 51, b: 34, r: 0.5 }, fora: I, reto: true, h: [0.15, 0.15], fileiras: 2, corredorFrente: 0,
      trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#4f9a55' }] },
    { dentro: I, fora: LAT(39.8), reto: true, h: [0.5, 2.2], fileiras: 4, corredorFrente: 1.2,
      trechos: [
        /* À DIREITA (nordeste), atrás do gol: o degrau verde e, atrás dele, o degrau velho de concreto */
        { de: A(52.6, -33) - 360, ate: A(52.6, 33), fora: FUN(66), h: [1.2, 6.8], fileiras: 13, ...DEGRAU, padrao: 'fracoes', fracoes: [[0.52, VERDE], [0.56, '#cfd2cc'], [1, MARROM]], corredor: 17 },
        { de: A(52.6, 33), ate: A(PU1, 35.2), tipo: 'vazio' },
        /* EM CIMA, a ARQUIBANCADA COBERTA */
        { de: A(PU1, 35.2), ate: A(PU0, 35.2), fora: LAT(43.7), h: [1.6, 6.2], fileiras: 9, ...DEGRAU, corredor: 12, escadaNaBorda: true, parapeito: 2.4,
          cobertura: { h: 8.9, larg: 9.6, avanco: 6.1, cai: -1.2, cor: '#b9b7af', cor2: '#aeaca4', listras: true, corTrelica: '#1f7a44', corPilar: '#1f7a44', pelaColuna: true, trelica: false } },
        { de: A(PU0, 35.2), ate: A(-52.6, 33), tipo: 'vazio' },
        /* À ESQUERDA (sudoeste), atrás do gol: o degrau verde, com o muro branco atrás */
        { de: A(-52.6, 33), ate: A(-52.6, -33), fora: FUN(62.8), h: [1.2, 5.4], fileiras: 9, ...DEGRAU, corredor: 17 },
        { de: A(-52.6, -33), ate: A(-50, -35.2), tipo: 'vazio' },
        /* EMBAIXO (sudeste), a lateral baixa colada nas casas: quatro degraus verdes, a barra azul na frente */
        { de: A(-50, -35.2), ate: A(50, -35.2), ...DEGRAU, passoFileira: 0.8, corredor: 20, corMureta: AZUL, parapeito: 2.6 },
        { de: A(50, -35.2), ate: A(52.6, -33), tipo: 'vazio' }
      ] }
  ],
  fachada: { cor: BRANCO },
  refletores: [[-31.5, 34.2, 20], [32.8, 34.2, 20], [-24.4, -40.6, 20], [26, -40.6, 20]],
  blocos: [
    /* o prédio da coberta, do fundo da arquibancada até a rua: branco, com a barra verde embaixo, a faixa de cobogó verde,
       o letreiro, o portão com a marquise e as duas portas (as fotos da rua de julho de 2024; as pilastras amarelas eram de foto mais velha) */
    { u: PUM, v: (43.7 + RUA) / 2, w: PLARG, d: RUA - 43.7, h: ALT, cor: BRANCO },
    { u: PUM, v: RUA + 0.1, w: PLARG, d: 0.25, h: 1.9, cor: '#7f9a22' },
    { u: PUM, v: RUA + 0.1, w: PLARG, d: 0.25, h: 1, y: 4.5, cor: '#6d8a3a' },
    ...[-9.4, 5].map(u => ({ u: PUM + u, v: RUA + 0.2, w: 1, d: 0.3, h: 2.3, cor: '#1f8a4a' })), { u: PUM - 2.3, v: RUA + 0.2, w: 5, d: 0.3, h: 2.8, cor: '#1f8a4a' }, ...[-14, -7.6, -5.4, 1.4, 7.6, 14].map(u => ({ u: PUM + u, v: RUA + 0.12, w: 1.5, d: 0.3, h: 0.3, y: 2.7, cor: '#3c3f3a' })),
    { u: PUM - 2.3, v: RUA + 0.35, w: 0.3, d: 13.4, h: 1.6, y: 4.3, cor: '#1c7f45', texto: 'ESTÁDIO MUNICIPAL ZINHO OLIVEIRA', corTexto: '#f3f4f0', textoFace: true, giro: 90, textoLargura: 0.94, textoAltura: 0.5 },
    { u: PUM - 2.3, v: RUA + 0.5, w: 5.6, d: 1.4, h: 0.3, y: 2.95, cor: '#c9c5b8' },
    /* os anexos dos dois lados do prédio (a bilheteria de laje e o depósito) */
    { u: -43, v: 45.4, w: 22, d: 8, h: 3.4, cor: BRANCO }, { u: -43, v: 45.4, w: 22.6, d: 8.6, h: 0.3, y: 3.4, cor: '#c9c7be' },
    { u: 40, v: 46.2, w: 14, d: 6.4, h: 3.2, cor: BRANCO },
    /* o MURO DO TERRENO: branco, com a barra verde do lado da rua */
    ...MURO([[-62.8, RUA], [PU0, RUA]], 3.6), ...MURO([[PU1, RUA], [66, RUA]], 3.6),
    ...MURO([[-62.8, RUA + 0.25], [PU0, RUA + 0.25]], 1.5, '#7f9a22'), ...MURO([[PU1, RUA + 0.25], [66, RUA + 0.25]], 1.5, '#7f9a22'),
    ...[[46, 1.2], [49.6, 4.4], [53.4, 1.2], [-44, 1.1], [-47.4, 3.4]].map(([u, w]) => ({ u, v: RUA + 0.4, w, d: 0.3, h: w > 2 ? 3.2 : 2.2, cor: '#1f8a4a' })),
    ...MURO([[-62.8, RUA], [-62.8, -39.8], [66, -39.8], [66, RUA]], 3.4),
    /* a tela alta atrás do gol da direita, em volta do degrau velho */
    { u: 66.2, v: 0, w: 0.2, d: 66, h: 6, y: 3.4, cor: '#7d8f86' }
  ],
  /* a câmera da foto de drone do dono: do alto, do lado da rua, olhando o campo por cima da coberta */
  vista: [0, 46, 108, 0, 0, -8],
  entorno: [
    /* a Velha Marabá em volta, pelo satélite de perto (26/12/2026): as cinco ruas, a igreja, a árvore grande do quintal e as casas de telha coladas */
    { tipo: 'ruas', cor: '#77716a', lista: [[9, [[-220, 26], [-146, 30], [-60, 43], [0, 52], [90, 57], [220, 54]]], [7, [[-142, 170], [-143, -72]]], [7, [[125, 170], [123, 36], [110, -56], [94, -110], [90, -170]]], [8, [[-220, -58], [-60, -80], [60, -100], [220, -130]]], [7, [[-220, 112], [-40, 128], [100, 144], [220, 158]]], [6, [[-34, 58], [-36, 126]]], [6, [[46, -54], [40, -98]]]] },
    { tipo: 'predio', u: -24, v: 86, w: 20, d: 44, h: 9, cor: '#b3aca0', cor2: '#d9d3c6' }, { tipo: 'predio', u: -27, v: 114, w: 14, d: 24, h: 11, cor: '#c48a52', cor2: '#e3d3b2' }, { tipo: 'predio', u: -8, v: 110, w: 19, d: 22, h: 7, cor: '#b2684c', cor2: '#d9d3c6' }, { tipo: 'predio', u: -98, v: -12, w: 30, d: 12, h: 6, cor: '#d5cfc3', cor2: '#c9c2b2' }, { tipo: 'predio', u: -124, v: -14, w: 24, d: 18, h: 6, cor: '#5b5557', cor2: '#c9c2b2' }, { tipo: 'predio', u: 106, v: 72, w: 32, d: 12, h: 6, cor: '#e3dfd6', cor2: '#c9c2b2' }, { tipo: 'predio', u: 128, v: -86, w: 40, d: 16, h: 7, cor: '#8f8a82', cor2: '#c9c2b2', giro: -14 },
    { tipo: 'casas', u: -108, v: 78, nu: 4, nv: 4, passo: 13 }, { tipo: 'casas', u: -58, v: 82, nu: 3, nv: 4, passo: 13 }, { tipo: 'casas', u: 22, v: 116, nu: 3, nv: 2, passo: 13 }, { tipo: 'casas', u: 24, v: 80, nu: 2, nv: 2, passo: 13 }, { tipo: 'casas', u: 74, v: 118, nu: 4, nv: 2, passo: 13 }, { tipo: 'casas', u: 98, v: 96, nu: 3, nv: 1, passo: 13 }, { tipo: 'casas', u: 156, v: 104, nu: 3, nv: 6, passo: 13 }, { tipo: 'casas', u: 98, v: 28, nu: 3, nv: 2, passo: 13 }, { tipo: 'casas', u: 100, v: -8, nu: 2, nv: 2, passo: 13 }, { tipo: 'casas', u: 156, v: 8, nu: 3, nv: 6, passo: 13 }, { tipo: 'casas', u: 158, v: -66, nu: 3, nv: 3, passo: 13 },
    { tipo: 'casas', u: -94, v: 22, nu: 4, nv: 1, passo: 13 }, { tipo: 'casas', u: -104, v: -48, nu: 5, nv: 2, passo: 13 }, { tipo: 'casas', u: -30, v: -62, nu: 4, nv: 2, passo: 13 }, { tipo: 'casas', u: 24, v: -72, nu: 2, nv: 2, passo: 13 }, { tipo: 'casas', u: 78, v: -62, nu: 4, nv: 3, passo: 13 }, { tipo: 'casas', u: -164, v: 0, nu: 2, nv: 4, passo: 13 }, { tipo: 'casas', u: -170, v: 78, nu: 2, nv: 4, passo: 13 }, { tipo: 'casas', u: -100, v: -104, nu: 8, nv: 2, passo: 13 }, { tipo: 'casas', u: 10, v: -124, nu: 8, nv: 2, passo: 13 }, { tipo: 'casas', u: 140, v: -138, nu: 5, nv: 2, passo: 13 },
    { tipo: 'arvores', u: 54, v: 84, w: 30, d: 30, n: 24 }, { tipo: 'arvores', u: 78, v: -24, w: 22, d: 26, n: 14 }, { tipo: 'arvores', u: 48, v: -48, w: 20, d: 14, n: 9 }, { tipo: 'arvores', u: 20, v: -44, w: 14, d: 8, n: 5 }, { tipo: 'arvores', u: -60, v: -46, w: 14, d: 12, n: 6 }, { tipo: 'arvores', u: -26, v: -44, w: 12, d: 8, n: 4 }, { tipo: 'arvores', u: -72, v: -4, w: 8, d: 50, n: 11 }, { tipo: 'arvores', u: -88, v: 8, w: 18, d: 10, n: 6 }, { tipo: 'arvores', u: 96, v: 58, w: 50, d: 5, n: 8 }, { tipo: 'arvores', pts: [[-126, 45, 7], [2, 92, 5], [22, 78, 5], [-84, -32, 5], [82, 0, 6], [164, -82, 8], [-150, -120, 7], [-66, -124, 6]] }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, a rua de cima, atrás da coberta; a casa 2, a rua de cima, no canto da esquerda; a
     visitante, o canto da direita, pela mesma rua (o resto do estádio é cercado de quintal). Pra sessão dos arredores */
  entradas: { rumo: 70, centro: [-5.3521134, -49.1384378], meioDoCampo: [0, -4], pontos: [{ k: 'entrada', de: 'aguia-de-maraba', u: 0, v: 51 }, { k: 'entrada', de: 'aguia-de-maraba', u: -54, v: 45 }, { k: 'entrada', de: 'visitante', u: 62, v: 52 }] },
  jogo: { mandante1: [160, 200], mandante2: [66, 114], mandante3: [245, 295], visitante: [-22, 22], tunelMandante: 84, tunelVisitante: 62, folgaPM: 3,
          fracao: { mandante1: 0.5, mandante2: 0.5, mandante3: 0.74, visitante1: 0.5, visitante2: 0.55, visitante3: 0.45 },
          torcidas: { jovem_aguia: 'mandante1' } }
};
