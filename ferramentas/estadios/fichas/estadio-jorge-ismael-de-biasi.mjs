/* JORGE ISMAEL DE BIASI (o Jorjão — Novorizontino, Novo Horizonte) — refeito em 24/12/2026 pelas fotos do dono (cinco de
   fora, quatro de dentro) e pelo satélite de 3 px/m já no quadro da ficha; o meio do campo, tirado do círculo central, bate
   com as ruas do OpenStreetMap. O campo corre de sudeste a noroeste; no quadro o SUDOESTE (a coberta) fica em cima e o
   NOROESTE à direita.
   As fotos são de épocas diferentes (ver o DECISOES). Vale a mais nova — a aérea de 2025, com as placas da Série B — e, pra
   planta, o satélite, que é de antes dela mas tem o mesmo contorno:
   · EMBAIXO (nordeste), a COMPRIDA: 13 m de cadeira cinza-azulada (v -42,5 a -55,5), com as escadas brancas do satélite
     (u -57, -21, 19 e 55). Atrás dela corre a circulação coberta de telha ondulada, que cai do alto da arquibancada até o muro
     amarelo de fora (v -66,5).
   · os dois CANTOS de baixo: leques de cadeira preta, fundos (até 23 m), que enchem o retângulo do muro; a altura de cima é a
     mesma da comprida (nas fotos de dentro os três acabam na mesma linha).
   · ATRÁS DO GOL DO SUDESTE (à esquerda): a cunha de cadeira cinza-azulada, rasa do lado da coberta (6 m) e funda do lado da
     comprida (21 m); o muro de trás é a reta medida de (-71,6; 38) a (-88,4; -33). Atrás dela, o triângulo de cimento até o
     muro de fora.
   · ATRÁS DO GOL DO NOROESTE (à direita): a cunha de DEGRAU PINTADO DE AMARELO, sem cadeira (é como está em 2025; no satélite e
     nas aéreas mais antigas era uma rampa lisa de cimento), até o muro de tijolo, a reta de (68,9; 39) a (85,7; -33). Lá fora,
     a torre redonda de cimento.
   · EM CIMA (sudoeste), a COBERTA: 11 m de cadeira (v 45 a 56). As pontas descobertas são pretas; o meio (u -27,3 a 15), debaixo
     do telhado, tem cinco blocos — branco, laranja, branco, laranja, branco — e a fila de cabines brancas em cima. O telhado é a
     laje escura por baixo que sobe pra frente (12,8 m atrás, 14,4 m na beira, em v 48,3) e passa por cima do prédio até v 64,3.
     Atrás, o prédio amarelo de pilares pretos, com o escudo e o nome do estádio.
   OS ACESSOS: nenhuma boca de vomitório aparece; a comprida e as de trás dos gols se enchem por cima, pela circulação de trás. */
const PRETO = '#2b2e34', PRETO2 = '#24272c', AZUL = '#959fa5', AZUL2 = '#88929a', OCRE = '#c4943f', OCRE2 = '#b78a3a';
const BRANCA = '#e3e4e0', BRANCA2 = '#d6d8d4', LARANJA = '#d6a046', LARANJA2 = '#c99440';
const AMAR = '#e3b92e', LINHA = '#ecebe4', TERRA = '#ad8468', CALCADA = '#b9b6ac', CIMENTO = '#cfcbc0', TELHA = '#8f9294', TIJOLO = '#a46b4c';
const RAD = Math.PI / 180;
const A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
/* a grama e as BEIRAS DA FRENTE de cada lado, medidas no satélite: a comprida começa em v = -42,5, a coberta em v = 45, a cunha
   do sudeste em u = -67 e a do noroeste em u = 63,5. Cada cunha leva junto o canto vizinho (mesma beira, pra fileira emendar). */
const GRAMA = { a: 63, b: 39, r: 4 };
const FRENTE = { a: 65, b: 42.5, r: 7.5 }, FRENTE_SE = { a: 67, b: 42.5, r: 9.7 }, FRENTE_NO = { a: 63.5, b: 42.5, r: 8.2 }, FRENTE_COB = { a: 65, b: 45, r: 8 };
/* os FUNDOS: a última fileira da comprida (v = -55,5) e da coberta (v = 56); os dois cantos vão até o retângulo do muro, com o
   canto arredondado que o satélite mostra (o leste, à direita, mais arredondado: sobra um pátio de cimento até o tijolo) */
const FUNDO = { a: 78, b: 55.5, r: 20 }, FUNDO_COB = { a: 78, b: 56, r: 20 };
const FUNDO_CANTO_S = { a: 90.5, b: 55.5, r: 14 }, FUNDO_CANTO_L = { a: 84.5, b: 55.5, r: 18 };
/* a linha reta entre dois pontos, como contorno: o círculo de 700 m que passa pelos dois, com o centro do lado do campo */
const LINHA_RETA = ([u0, v0], [u1, v1]) => { const R = 700, mu = (u0 + u1) / 2, mv = (v0 + v1) / 2, du = u1 - u0, dv = v1 - v0, L = Math.hypot(du, dv); let nu = -dv / L, nv = du / L;
  if (nu * mu + nv * mv > 0) { nu = -nu; nv = -nv; } const h = Math.sqrt(R * R - L * L / 4); return { a: R, b: R, forma: 'elipse', cu: mu + nu * h, cv: mv + nv * h }; };
/* um setor de cadeira; `escadaNaBorda` põe a escada branca na ponta do `de` (o ângulo menor) */
const CAD = (de, ate, cor, cor2, mais) => ({ de, ate, cor, cor2, padrao: 'mosaico', mistura: 0.25, corredor: 0, escadaNaBorda: true, corEscada: LINHA, vomitorios: false,
  paredeAtras: true, corFachada: CIMENTO, ...mais });
/* a COBERTA, da ponta do noroeste (u = 42,3) à do sudeste (u = -49,3), com as 14 fileiras da escada da foto (0,78 m cada);
   `MEIO` são os u das divisas do meio, escada em cada uma */
const COB = (u0, u1, cor, cor2, mais) => CAD(A(u0, 45), A(u1, 45), cor, cor2, { dentro: FRENTE_COB, fora: FUNDO_COB, inclinacao: 0.55, passoFileira: 0.78, corFachada: AMAR, ...(cor === PRETO ? ESCURO : {}), ...mais });
const MEIO = [15, 6.54, -1.92, -10.38, -18.84, -27.3];
/* (na cadeira preta o degrau também é escuro: nas fotos os cantos e as pontas da coberta são pretos por inteiro) */
const ESCURO = { corDegrau: '#44474c' };
/* o telhado do meio da coberta (pendurado no bloco do meio, mas de u = 15 a u = -27,3): da beira da frente (v = 48,3) até
   passar o prédio (v = 64,3) */
const TELHADO = { de: A(15, 45), ate: A(-27.3, 45), h: 12.8, larg: 56 - 48.3, avanco: 64.3 - 56, cai: -1.6, pelaColuna: true, opaca: true,
  cor: '#c9cac6', corBaixo: '#34363b', corBorda: '#2a2c30', corFrente: '#1d1e21', altFrente: 1.2, trelica: false, pilares: false };
/* o muro de fora, de blocos (o mesmo do Bezerrão) */
const MURO = (pts, h, cor) => pts.slice(1).map((b, i) => { const a = pts[i], du = b[0] - a[0], dv = b[1] - a[1];
  return { u: (a[0] + b[0]) / 2, v: (a[1] + b[1]) / 2, w: Math.hypot(du, dv) + 0.4, d: 0.4, h, cor, giro: Math.atan2(dv, du) / RAD }; });
const PRETO_FX = '#1d1e21';
/* OS ARREDORES, pelo satélite (fora do estádio o mapa só traz as ruas, a lagoa, a praça e os estacionamentos): o que não é
   rua nem casa, e onde não nasce casa inventada —
   · o terreno do estádio (a Av. Domingos Baraldo passa colada na fachada, e o lote do lado do estádio caía dentro da coberta);
   · o gramado do sudeste, entre o muro e a Av. Cônego Alfredo Reith, com a fileira de árvores no meio; abaixo dele, até a
     rua, o pátio cimentado que vai do canto ao portão;
   · o bosque de cima: a faixa entre as duas pistas da Av. Domingos Baraldo (u = -131 a -8) e a de trás do estacionamento,
     até a Rua José Alves de Oliveira, toda de árvore no satélite (eram casas);
   · o pasto do noroeste, de terra seca, até a lagoa; a beira da lagoa é um brejo verde, e a água começa uns 20 m acima do
     contorno do mapa (v = 86 a 88, contra 64 a 82);
   · o gramado de baixo, entre a delegacia e a Rua João Dorival Cardoso (eram casas);
   · a Praça das Bandeiras, que no mapa é parque (verde vivo) e no satélite é chão seco, com a pista de skate e umas árvores
     (a cor, mesmo seca, tem de ser das verdes, senão o piso não leva árvore — arredores.mjs). */
const LOTE_ESTADIO = [[-93, -68.5], [93, -68.5], [93, 61.5], [-93, 61.5]];
const GRAMA_SE = [[-131, -57], [-93, -57], [-93, 62], [-131, 62]], PATIO_SE = [[-131, -73], [-93, -73], [-93, -57], [-131, -57]];
const BOSQUE_N = [[-131, 70.5], [-8, 70], [-8, 93.5], [-130, 82.5]], BOSQUE_NE = [[3, 88], [96, 88], [96, 125], [3, 125]];
const PASTO = [[92, -69], [196, -69], [196, 62], [118, 62], [118, 125], [96, 125], [96, 88], [92, 88]], BEIRA = [[118, 62], [196, 62], [196, 92], [118, 92]];
const LAGOA = [[435.9, 57.6], [444.9, 63.6], [459, 58.3], [449.6, 103.2], [442.7, 116.9], [429.9, 126.9], [410.6, 147.4], [394, 149.2], [379, 155], [363.8, 158.8], [349.8, 167],
  [291.2, 171.2], [219.1, 170.8], [187.6, 176.7], [145, 174.6], [114.4, 173.2], [117.5, 120], [120.4, 91.7], [123, 86], [161.4, 86], [199.8, 88], [240.1, 88], [271.1, 80.8], [318.9, 73.7]];
const GRAMADO_SO = [[97, -85], [135, -85], [144, -150], [97, -150]], PRACA = [[-63.4, -137.7], [-113.2, -146.7], [-122.6, -88.9], [-71.9, -90.4], [-70.1, -98.2]];

export default {
  id: 'estadio-jorge-ismael-de-biasi', nome: 'Jorge Ismael de Biasi', clubes: ['novorizontino'], norte: 315.6, vazado: 0.4, folga: 22,
  corEscada: LINHA,
  /* a vista da aérea de 2025 do dono (do alto do canto sul, olhando pro gol do noroeste), pra comparar com ela */
  vista: [-76, 44, -46, 18, 0, 14, 66],
  chao: { cor: '#7b7870' },
  campo: { corMargem: '#4f9353' },
  corMureta: '#2f3136',
  aneis: [
    /* a calçada em volta do gramado: terra batida na frente da comprida e atrás dos dois gols, cimento claro na coberta */
    { dentro: GRAMA, fora: FRENTE, h: [0.2, 0.2], fileiras: 2, corredorFrente: 0,
      trechos: [
        { de: A(55.3, -42.5) - 360, ate: 39.5, tipo: 'passagem', cor: TERRA, fora: FRENTE_NO },
        { de: 39.5, ate: 143.7, tipo: 'passagem', cor: CALCADA, fora: FRENTE_COB },
        { de: 143.7, ate: A(-57.3, -42.5), tipo: 'passagem', cor: TERRA, fora: FRENTE_SE },
        { de: A(-57.3, -42.5), ate: A(55.3, -42.5), tipo: 'passagem', cor: TERRA }
      ] },
    /* AS ARQUIBANCADAS; a altura acompanha a fundura (menos nos cantos, que acabam na altura da comprida) */
    { dentro: FRENTE, fora: FUNDO, reto: true, andarReto: true, h: [1.2, 8.5], inclinacao: 0.56, corredorFrente: 0.6,
      trechos: [
        /* o canto leste (embaixo, à direita): o leque preto, com a escada da divisa com a comprida */
        CAD(A(55.3, -42.5) - 360, A(63.5, -34.3) - 360, PRETO, PRETO2, { dentro: FRENTE_NO, fora: FUNDO_CANTO_L, normal: true, inclinacao: null, ...ESCURO }),
        /* atrás do gol do noroeste: a cunha de degrau pintado de amarelo, com a escada branca da divisa com o canto */
        CAD(A(63.5, -34.3) - 360, A(62, 39), OCRE, OCRE2, { dentro: FRENTE_NO, fora: LINHA_RETA([68.9, 39], [85.7, -33]), normal: true, inclinacao: 0.35,
          padrao: null, semCadeiras: true, espelhoPintado: true, corFachada: AMAR, parapeito: 1.5 }),
        /* o pátio entre a cunha e a coberta */
        { de: A(62, 39), ate: 39.5, tipo: 'passagem', cor: CALCADA, dentro: FRENTE_NO, fora: { a: 70, b: 46.5, r: 10 } },
        { de: 39.5, ate: A(42.3, 45), tipo: 'passagem', cor: CALCADA, dentro: FRENTE_COB, fora: { a: 70, b: 46.5, r: 10 } },
        /* a COBERTA: a ponta descoberta do noroeste (escada em u = 25), o meio debaixo do telhado e a ponta do sudeste (escadas
           em u = -27,3 e -32) */
        COB(42.3, 25, PRETO, PRETO2, { escadaNaBorda: false }),
        COB(25, MEIO[0], PRETO, PRETO2),
        ...[BRANCA, LARANJA, BRANCA, LARANJA, BRANCA].map((cor, i) => COB(MEIO[i], MEIO[i + 1], cor, cor === BRANCA ? BRANCA2 : LARANJA2,
          { mistura: 0.15, ...(i === 2 ? { cobertura: TELHADO } : {}) })),
        COB(MEIO[5], -32, PRETO, PRETO2),
        COB(-32, -49.3, PRETO, PRETO2),
        { de: A(-49.3, 45), ate: 143.7, tipo: 'passagem', cor: CALCADA, dentro: FRENTE_COB, fora: { a: 74, b: 46.5, r: 10 } },
        { de: 143.7, ate: A(-65.5, 38), tipo: 'passagem', cor: CALCADA, dentro: FRENTE_SE, fora: { a: 74, b: 46.5, r: 10 } },
        /* atrás do gol do sudeste: a cunha de cadeira cinza-azulada */
        CAD(A(-65.5, 38), A(-67, -32.8), AZUL, AZUL2, { dentro: FRENTE_SE, fora: LINHA_RETA([-71.6, 38], [-88.4, -33]), normal: true, inclinacao: 0.36,
          escadaNaBorda: false }),
        /* o canto sul (embaixo, à esquerda): o leque preto, com a escada branca enviesada da divisa com a cunha */
        CAD(A(-67, -32.8), A(-57.3, -42.5), PRETO, PRETO2, { dentro: FRENTE_SE, fora: FUNDO_CANTO_S, normal: true, inclinacao: null, ...ESCURO }),
        /* a COMPRIDA, em três vãos entre as escadas */
        CAD(A(-57.3, -42.5), A(-20.7, -42.5), AZUL, AZUL2),
        CAD(A(-20.7, -42.5), A(18.7, -42.5), AZUL, AZUL2),
        CAD(A(18.7, -42.5), A(55.3, -42.5), AZUL, AZUL2)
      ] }
  ],
  fachada: { cor: '#d9d3c0' },
  refletorTipo: 'concreto', refletores: [[-58, -40.2, 30], [45, -40.2, 30], [-50, 40.6, 30], [45, 40.6, 30]],
  blocos: [
    /* a circulação de trás da comprida e dos cantos: a telha ondulada caindo de 8,5 m (junto da última fileira) a 5,2 m, no muro
       amarelo de fora */
    { u: -2.25, v: -61, w: 11, d: 177.5, h: 0.3, y: 4.9, giro: 90, sobe: 3.3, cor: TELHA },
    ...MURO([[-91.3, -66.5], [86.5, -66.5]], 5, AMAR),
    /* o placar, em cima da circulação, do lado do noroeste */
    { u: 25, v: -57.6, w: 9, d: 0.7, h: 4.6, y: 8.4, cor: PRETO_FX }, { u: 25, v: -57.2, w: 8, d: 0.1, h: 3, y: 9.6, cor: '#2f5f3c' },
    /* os muros de fora atrás do gol do sudeste (com o triângulo de cimento) e do canto leste; a torre redonda de cimento */
    ...MURO([[-84.3, 41], [-84.3, 10], [-87.8, -10], [-91.3, -28], [-91.3, -66.5]], 4.5, '#dedad0'),
    ...MURO([[85.7, -33], [86.5, -40], [86.5, -66.5]], 4.5, TIJOLO),
    { u: 88.5, v: -21, w: 4.5, d: 4.5, h: 28, cor: '#9b9a94', redondo: true },
    /* A COBERTA POR TRÁS: as cabines brancas no alto do meio, a faixa amarela do setor, os pilares pretos do telhado */
    { u: -6.15, v: 57.3, w: 42.3, d: 2.6, h: 2.6, y: 6.7, cor: '#eeeeea' }, { u: -6.15, v: 55.97, w: 41, d: 0.15, h: 1, y: 7.9, cor: '#2c3036' },
    { u: -6.15, v: 55.85, w: 0.3, d: 42, h: 0.85, y: 6.75, cor: AMAR, giro: -90, texto: 'SETOR CADEIRAS CATIVAS', corTexto: PRETO_FX, textoFace: true, textoLargura: 0.45, textoAltura: 0.62 },
    ...[-25, -19.5, -14, -8.5, -3, 2.5, 8, 13.5].map(u => ({ u, v: 55.8, w: 0.45, d: 0.45, h: 6.9, y: 6.7, cor: PRETO_FX })),
    /* o prédio amarelo de trás (todo o comprimento da coberta), o miolo alto debaixo do telhado, o anexo de telhado branco do
       noroeste e o puxado branco do sudeste */
    { u: -3.5, v: 59.1, w: 91.6, d: 5.8, h: 8, cor: '#dcdad1' }, { u: -3.5, v: 62.05, w: 91.6, d: 0.2, h: 8, cor: AMAR }, { u: -3.5, v: 56.15, w: 91.6, d: 0.2, h: 8, cor: AMAR },
    { u: -6.15, v: 60.3, w: 42.3, d: 3.6, h: 12.6, cor: AMAR },
    { u: 28.6, v: 59.1, w: 27.3, d: 5.8, h: 2.6, y: 8, cor: '#efefea' }, { u: -31.6, v: 58.9, w: 8.7, d: 5.7, h: 1.2, y: 8, cor: '#efefea' },
    /* a fachada da rua: os pilares pretos e as duas faixas pretas */
    ...Array.from({ length: 23 }, (_, i) => { const u = -48.5 + i * 4; return { u, v: 62.15, w: 0.6, d: 0.3, h: u > -27.3 && u < 15 ? 12.6 : 8, cor: PRETO_FX }; }),
    { u: -3.5, v: 62.15, w: 91.6, d: 0.3, h: 0.5, y: 2.9, cor: PRETO_FX }, { u: -3.5, v: 62.15, w: 91.6, d: 0.3, h: 0.5, y: 5.7, cor: PRETO_FX },
    { u: -6.15, v: 62.15, w: 42.3, d: 0.3, h: 0.5, y: 9.2, cor: PRETO_FX },
    /* o painel preto do escudo (com o miolo amarelo) e o letreiro do nome do estádio, embaixo dele */
    { u: -14, v: 62.35, w: 0.4, d: 6, h: 5, y: 6.6, cor: '#17181b', giro: 90 }, { u: -14, v: 62.6, w: 0.2, d: 2.4, h: 3, y: 7.6, cor: AMAR, giro: 90 },
    { u: -14, v: 62.4, w: 0.5, d: 26, h: 1.6, y: 3.7, cor: AMAR, giro: 90, texto: 'ESTÁDIO DR. JORGE ISMAEL DE BIASI', corTexto: PRETO_FX, textoFace: true, textoLargura: 0.94, textoAltura: 0.6 },
    /* os prédios do canto sul (entre a ponta da coberta e a cunha do sudeste) e, no canto oeste, o puxado amarelo de dois andares
       da ponta da coberta */
    { u: -78.5, v: 54.5, w: 13, d: 15, h: 4.5, cor: '#dcd8cc' }, { u: -66, v: 53.5, w: 12, d: 13, h: 5, cor: '#e9e6dc' }, { u: -55, v: 53, w: 10, d: 12, h: 3, cor: '#b9b6ac' },
    { u: 47, v: 54.5, w: 9.4, d: 15, h: 6.5, cor: AMAR },
    /* os dois bancos de reserva pretos e a boca do túnel, na frente da coberta */
    { u: -30.5, v: 43.4, w: 7.6, d: 1.8, h: 2, cor: '#26282c' }, { u: -2.85, v: 43.4, w: 7.7, d: 1.8, h: 2, cor: '#26282c' },
    { u: 26.35, v: 43.4, w: 7.3, d: 2.2, h: 2.4, cor: '#2b2d31' }
  ],
  entorno: [
    /* O QUARTEIRÃO E A VIZINHANÇA, lidos no satélite (28/12/2026); só na cena de dentro: na de fora entram as ruas e as casas do mapa */
    ...[
      { tipo: 'ruas', cor: '#57565b', lista: [[11, [[-140, -79], [200, -77]]], [13, [[-146, 200], [-144, -50], [-158, -100]]], [9, [[-137, 64], [-50, 70], [60, 72]]], [8, [[-14, 160], [-10, 96], [-6, 76]]], [7, [[-70, -84], [-64, -160]]], [7, [[37, -84], [40, -160]]], [7, [[142, -84], [152, -160]]]] },
      { tipo: 'piso', pts: [[4, 76], [94, 78], [97, 60], [62, 61], [40, 68], [4, 68]], padrao: 'liso', cor: '#605e62' }, { tipo: 'estacionamento', u: 26, v: 75, w: 40, d: 9, cheio: 0.5, cor: '#605e62' }, { tipo: 'piso', pts: [[-130, -66], [84, -63], [84, -73], [-124, -75]], padrao: 'liso', cor: '#b8ad98' }, { tipo: 'estacionamento', u: -52, v: -70.5, w: 72, d: 7, cheio: 0.25, cor: '#77747a' }, { tipo: 'estacionamento', u: 42, v: -70, w: 64, d: 7, cheio: 0.2, cor: '#77747a' },
      { tipo: 'grama', u: -114, v: 6, w: 38, d: 104, cor: '#6f7c50' }, { tipo: 'grama', u: 138, v: -8, w: 98, d: 124, cor: '#8f7f68' }, { tipo: 'grama', u: 46, v: 116, w: 100, d: 44, cor: '#93836b' }, { tipo: 'agua', u: 152, v: 112, w: 66, d: 60 }, { tipo: 'grama', u: 112, v: -112, w: 40, d: 50, cor: '#727d52' }, { tipo: 'grama', u: -104, v: -100, w: 46, d: 32, cor: '#958870' },
      { tipo: 'arvores', u: -58, v: 88, w: 96, d: 22, n: 38 }, { tipo: 'arvores', u: 26, v: 94, w: 56, d: 22, n: 24 }, { tipo: 'arvores', u: -101, v: 14, w: 10, d: 56, n: 12 }, { tipo: 'arvores', u: -111, v: -32, w: 22, d: 34, n: 16 }, { tipo: 'arvores', u: 80, v: 88, w: 20, d: 6, n: 6 },
      { tipo: 'predio', u: -96, v: 122, w: 18, d: 40, h: 8, giro: -36, cor: '#b3b6b8', cor2: '#c9c4b8' }, { tipo: 'predio', u: -140, v: -106, w: 24, d: 26, h: 7, cor: '#c9c3b7', cor2: '#d9d5cb' }, { tipo: 'predio', u: -36, v: -95, w: 34, d: 14, h: 5, cor: '#b0614a', cor2: '#e0d6c4' }, { tipo: 'predio', u: -36, v: -130, w: 36, d: 16, h: 6, cor: '#97928b', cor2: '#d0c9ba' }, { tipo: 'predio', u: 83, v: -106, w: 13, d: 32, h: 5, cor: '#dcd8cc', cor2: '#d0c9ba' }, { tipo: 'predio', u: 66, v: -119, w: 26, d: 10, h: 5, cor: '#dcd8cc', cor2: '#d0c9ba' },
      { tipo: 'casas', u: 12, v: -108, nu: 3, nv: 3, passo: 14 }, { tipo: 'casas', u: -168, v: 14, nu: 1, nv: 10, passo: 16 }, { tipo: 'arvores', pts: [[-36, -110, 11], [42, -94, 6], [44, -110, 6], [58, -96, 5], [158, -122, 9], [-130, 32, 4], [-130, 20, 4], [-118, 32, 5], [94, 62, 5], [104, 46, 4], [-125, -84, 4]] }
    ].map(e => ({ ...e, arredores: false }))
  ],
  /* OS ARREDORES DE VERDADE (24/12/2026): as ruas do OpenStreetMap (arredores/estadio-jorge-ismael-de-biasi.osm.mjs) e as
     marcas, tiradas por nós (o dono não marcou este estádio na prancheta), já no quadro da ficha (rumo = norte):
     · a casa entra por três portões: o 1º escalão (a Garra do Tigre, no meio da comprida) pelo portão do meio do muro amarelo,
       na Rua Francisco Alves do Vale, onde o satélite mostra o prédio do meio de trás da comprida; o 2º (atrás do gol do
       sudeste) pelo portão do canto sul, na mesma rua; o 3º (a coberta) pela fachada da Av. Domingos Baraldo, debaixo do
       escudo;
     · a visitante (atrás do gol do noroeste) vem pela Rua Francisco Alves do Vale, do lado do pasto, e entra pelo canto leste,
       junto da torre;
     · as chegadas da casa: pela Alameda Doutor Vitor Garbarino (o bairro de baixo), pela Av. Domingos Baraldo (do oeste) e pela
       Av. Cônego Alfredo Reith (de cima);
     · o corte: o quarteirão do estádio, a avenida de pista dupla à esquerda, a 1ª quadra de casas embaixo, o estacionamento de
       cima e o começo do pasto à direita.
     Onde fica cada portão é leitura nossa do satélite e das fotos: a venda de ingressos só diz os números (a arquibancada
     inferior pelo portão 1, a geral da casa pelo 3, a geral visitante pelo 4), não onde eles ficam. */
  marcas: { rumo: 315.6, centro: [-21.466838, -49.232083],
    pontos: [
      { k: 'entrada', de: 'novorizontino', u: -3.5, v: -71 }, { k: 'entrada', de: 'novorizontino', u: -82, v: -72 }, { k: 'entrada', de: 'novorizontino', u: -14, v: 66 },
      { k: 'entrada', de: 'visitante', u: 84, v: -72 },
      { k: 'chegada', de: 'novorizontino', u: -55.4, v: -148 }, { k: 'chegada', de: 'novorizontino', u: -188, v: 84.5 }, { k: 'chegada', de: 'novorizontino', u: -110.5, v: 123 },
      { k: 'chegada', de: 'visitante', u: 188, v: -74.5 } ],
    corte: [[-190, 125], [-190, -150], [190, -150], [190, 125]] },
  /* (`furo`: o calçadão dos arredores cobre o estádio todo na altura da grama de volta do campo, e os dois brigavam na vista de
     longe — a grama verde salpicada de cinza; como no Beira-Rio, o calçadão se abre no contorno da grama; `perto`: o mapa de
     perto, o mesmo do levantamento com as casas da 1ª fileira pelo Street View — arredores/estadio-jorge-ismael-de-biasi.*) */
  ajusteArredores: { perto: true, furo: GRAMA, reservas: [LOTE_ESTADIO, GRAMA_SE, PATIO_SE, BOSQUE_N, BOSQUE_NE, PASTO, BEIRA, GRAMADO_SO],
    entorno: [{ tipo: 'piso', pts: PASTO, padrao: 'liso', cor: '#9c8b6b' }, { tipo: 'piso', pts: BEIRA, padrao: 'liso', cor: '#62794a' },
      { tipo: 'piso', pts: LAGOA, padrao: 'liso', cor: '#4f6b70', y: 0.115 }, { tipo: 'piso', pts: GRAMA_SE, padrao: 'liso', cor: '#7f8a5c' },
      { tipo: 'piso', pts: PATIO_SE, padrao: 'liso', cor: '#aaa69b' }, { tipo: 'piso', pts: BOSQUE_N, padrao: 'liso', cor: '#6c7d4e' },
      { tipo: 'piso', pts: BOSQUE_NE, padrao: 'liso', cor: '#828a5a' }, { tipo: 'piso', pts: GRAMADO_SO, padrao: 'liso', cor: '#7a9257' },
      { tipo: 'piso', pts: PRACA, padrao: 'liso', cor: '#929468' },
      { tipo: 'arvores', u: -108, v: 0, w: 28, d: 110, n: 40 }, { tipo: 'arvores', u: -69, v: 81, w: 120, d: 22, n: 60 },
      { tipo: 'arvores', u: 46, v: 98, w: 84, d: 18, n: 45 }, { tipo: 'arvores', u: 70, v: 116, w: 50, d: 14, n: 8 },
      { tipo: 'arvores', u: -100, v: -116, w: 30, d: 40, n: 7 }] },
  /* pelo mapa de setores do dono: a VISITANTE no setor cinza, atrás do gol do noroeste (à direita — hoje a cunha amarela); a
     casa no amarelo. A Garra do Tigre no meio da comprida é escolha (o mapa não diz onde ela fica); os outros bondes da casa
     atrás do gol do sudeste e no meio da coberta */
  jogo: { mandante1: [255, 285], mandante2: [166, 194], mandante3: [75, 105], visitante: [-15, 13], tunelMandante: 270, tunelVisitante: -1, folgaPM: 4,
          fracao: { mandante1: 0.55, mandante2: 0.5, mandante3: 0.65, visitante1: 0.5, visitante2: 0.55, visitante3: 0.45 },
          torcidas: { garra_do_tigre: 'mandante1' } }
};
