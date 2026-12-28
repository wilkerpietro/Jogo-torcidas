/* HERIBERTO HÜLSE (Criciúma Esporte Clube, Criciúma) — refeito pelas fotos do
   dono e pelo satélite (24/12/2026), em cima do MAPA DE SETORES que o dono
   mandou (14/11/2026: "releia as imagens pra entender melhor o mapa do
   estádio"; "esse mapa é melhor"). O campo é nordeste-sudoeste; no quadro o
   fundo NORDESTE fica à DIREITA, o sudoeste à esquerda, o lado NOROESTE (as
   cadeiras) em cima e o sudeste embaixo. Um anel fechado de planta em
   OITAVADO, todo coberto, com os setores do mapa na volta. Fora o meio do
   noroeste, os degraus são de cimento, pintados em faixas deitadas em toda
   a volta (a pintura da reforma, na foto aérea do dono): preto nas fileiras
   da frente, amarelo no meio e branco em cima.
   · EM CIMA (noroeste), as CADEIRAS: E na ponta do sudoeste, o meio (G, com o
     SETOR CADEIRAS atrás: o mosaico azul-marinho e amarelo, com seis fileiras
     amarelas embaixo e a mureta branca) e o H na ponta do nordeste; os bancos
     de reserva na frente; no alto, o letreiro do clube e o vidro dos camarotes.
   · O CANTO NORTE, o setor I.
   · À DIREITA (nordeste), o fundo J K L M, com o escudo pintado no alto.
   · O CANTO LESTE, os setores N e O.
   · EMBAIXO (sudeste), P Q R S T, com as duas bocas e as cabines de
     imprensa no alto.
   · O CANTO SUL, o chanfro grande: o setor U, o da VISITANTE (portão 09),
     raso, com o telão e a placa amarela atrás.
   · À ESQUERDA (sudoeste), o fundo MENOR, A B C: dezessete degraus em cinco
     blocos e a parede dos camarotes em cima.
   · O CANTO OESTE, o setor D, também com camarotes em cima.

   O QUADRO (24/12/2026): o meio do campo do satélite estava 4,6 m fora e o
   campo girado 1,85° — agora o centro é -28,684362, -49,367653 e o norte
   47,15 (o círculo central e a linha do meio caem no lugar, e as ruas do
   OpenStreetMap encostam nas do satélite).
   AS MEDIDAS, no satélite a 3 px/m, cada lado recortado a 200%:
   · a frente da arquibancada (no chão, onde ela encosta no gramado): o
     noroeste a 42,5 m do meio, o sudeste a 36,5, o nordeste a 66 e o
     sudoeste a 64,5; os chanfros dos cantos têm 7 m (o sul, 10,5);
   · o telhado é medido pela beira, mas o satélite olha um pouco de lado: cada
     metro de altura aparece deslocado 0,14 m em u e 0,29 m em v (conferido em
     três prédios do mapa com altura conhecida: o Lúcio Cavaler, o Évora e o
     Casa Mila). Tirado isso, a beira de fora do telhado (14 m) fica a 67 m no
     noroeste, 86,6 no nordeste, 59,4 no sudeste e 87,4 no sudoeste — junto do
     contorno do estádio no OpenStreetMap —, e a boca de dentro (15,8 m) a
     50,9, 69,1, 42,9 e 70,4: uns 16 m de telhado em toda a volta;
   · a fundura: 18 m nas laterais, no fundo nordeste e nos cantos norte, leste
     e oeste; 13,5 m no fundo sudoeste (dezessete degraus na foto de dentro do
     dono) e 11,5 m no canto sul. Atrás do último degrau, até a fachada, o
     piso de cima (os camarotes, as cabines e a circulação).
   A FACHADA é a da foto aérea do dono (a de agora, depois da reforma; o
   satélite é anterior a ela): no noroeste, a galeria aberta em cima (a viga
   branca, o vão escuro e as colunas), a faixa amarela e, embaixo, a parede
   branca com janelas do lado sudoeste e amarela do lado nordeste; no meio, o
   bloco branco da entrada com o nome do estádio, o vidro escuro e o banco
   amarelo; o telhado branco com a testeira amarela. O sudoeste e o sudeste
   brancos com duas fileiras de janelas, rodapé escuro e friso amarelo; o
   chanfro sul de placas de concreto cinza, com as portas amarelas. Em cima
   do telhado, os dois postes de luz da foto do dono (as fotos antigas e o
   satélite ainda mostram as treliças de refletores na beira do telhado). */
const RAD = Math.PI / 180;
const AM = '#f0c61f';                                   /* o amarelo */
const BR = '#e6e6e1', BR2 = '#d5d5cf';                  /* o branco */
const PT = '#232325';                                   /* o preto das escadas e das fileiras da frente */
const MARINHO = '#1f2433';                              /* as cadeiras escuras */
const VIDRO = '#29323a', CONCRETO = '#aeaca5';
const FBR = '#ebeae5', FESC = '#3a3c3f', FJAN = '#5f656b', FGAL = '#26282b';   /* a fachada */
/* o ângulo de um ponto, de 0 a 360 */
const A = (u, v) => ((Math.atan2(v, u) / RAD) + 360) % 360;
/* um polígono qualquer como contorno (o raio de 0,5 em 0,5 grau) */
const POLI = pts => ({ forma: 'raios', a: 100, b: 70, raios: Array.from({ length: 720 }, (_, i) => { const t = i * 0.5 * RAD, dx = Math.cos(t), dy = Math.sin(t); let r = 0;
  for (let k = 0; k < pts.length; k++) { const [x1, y1] = pts[k], [x2, y2] = pts[(k + 1) % pts.length], ex = x2 - x1, ey = y2 - y1, den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue;
    const q = (x1 * ey - y1 * ex) / den, w = (x1 * dy - y1 * dx) / den; if (q > 0 && w >= 0 && w <= 1) r = Math.max(r, q); }
  return r; }) });

/* A FRENTE (o pé da arquibancada, no chão): cada quadrante com o seu retângulo de canto chanfrado */
const D_N = { a: 66, b: 42.5, r: 7, chanfro: true }, D_E = { a: 66, b: 36.5, r: 7, chanfro: true };
const D_S = { a: 64.5, b: 36.5, r: 10.5, chanfro: true }, D_W = { a: 64.5, b: 42.5, r: 7, chanfro: true };
const FRENTE = POLI([[66, 35.5], [59, 42.5], [-57.5, 42.5], [-64.5, 35.5], [-64.5, -26], [-54, -36.5], [59, -36.5], [66, -29.5]]);
/* O FUNDO, concêntrico com a frente (a fundura igual dos dois lados de cada canto): 18 m; o sudoeste 13,5; o canto sul 11,5 */
const F_N = { a: 84, b: 60.5, r: 25, chanfro: true }, F_E = { a: 84, b: 54.5, r: 25, chanfro: true };
const F_W = { a: 82.5, b: 60.5, r: 25, chanfro: true }, F_SO = { a: 78, b: 56, r: 20.5, chanfro: true }, F_S = { a: 76, b: 48, r: 22, chanfro: true };
/* A BEIRA DE FORA do telhado e da fachada (o oitavado do satélite, sem a inclinação da foto) */
const OITAVADO = [[64.1, 67], [86.6, 45.1], [86.6, -34.9], [61.1, -59.4], [-51.9, -59.4], [-87.4, -32.9], [-87.4, 41.1], [-64.7, 67]];
const FORA = POLI(OITAVADO);
/* os ângulos (na beira da frente) de um ponto do lado sudoeste e do sudeste */
const SO = v => +A(-64.5, v).toFixed(2), SE = u => +A(u, -36.5).toFixed(2);

/* A PINTURA DOS DEGRAUS, a de depois da reforma (a foto aérea do dono): faixas deitadas em toda a volta, preto nas fileiras da
   frente, amarelo no meio e branco em cima (o branco na sombra do telhado sai azulado nas fotos de sol). As fotos de dentro com
   blocos de pé, brancos e amarelos, são da pintura de antes */
const FAIXAS = [[0.3, PT], [0.62, AM], [1, BR]];
/* um trecho de degraus de cimento pintado (sem cadeira), com a escada preta nas divisas */
const DEGRAUS = (de, ate, mais) => ({ de, ate, cor: BR, padrao: 'fracoes', fracoes: FAIXAS, semCadeiras: true, corredor: 0, escadaNaBorda: true, corEscada: PT, vomitorios: false, ...mais });
/* o piso de cima, atrás do último degrau até a fachada, na altura dele; a parede de trás é a fachada, em faixas, até 12,3 m
   (dali pra cima, a testeira amarela do telhado) */
const PISO = (de, ate, dentro, h, faixas, mais) => ({ de, ate, dentro, h: [h, h + 0.15], nFileiras: 2, corredorFrente: 0, corredor: 0, vomitorios: false, semCadeiras: true, cor: CONCRETO, cor2: CONCRETO,
  parapeito: +(12.3 - h - 0.15).toFixed(2), faixasFundo: faixas, corLado: FBR, ...mais });
/* (de baixo pra cima, até 12,3 m: a viga branca no alto e, entre ela e a testeira amarela do telhado, o vão escuro) */
const VAO = '#2b2d30';
const FX_NO_SO = [[0.9, FESC], [1.9, AM], [2.9, FBR], [3.9, FJAN], [4.6, FBR], [6.1, AM], [9.4, FGAL], [11.1, FBR], [99, VAO]];  /* noroeste, metade sudoeste */
const FX_NO_NE = [[0.3, FESC], [1.7, '#d5d5d0'], [3.7, AM], [4.7, '#6f6235'], [6, AM], [9.3, FGAL], [11, FBR], [99, VAO]];      /* noroeste, metade nordeste, e o nordeste */
const FX_JANELAS = [[2.5, '#4a4c4f'], [2.8, AM], [5.4, FBR], [6, FJAN], [8.6, FBR], [9.2, FJAN], [11, FBR], [99, VAO]];          /* o sudeste e o leste */
const FX_SO = [[2.5, '#4a4c4f'], [2.8, AM], [5.6, FBR], [6.3, FJAN], [9, FBR], [9.9, '#3f454b'], [11, FBR], [99, VAO]];          /* o sudoeste */
const FX_SUL = [[2.6, '#b3b2ac'], [11, '#c4c3bd'], [99, VAO]];                                                                  /* o chanfro sul */

/* O TELHADO: um pedaço por quadrante, com a boca de dentro em retângulo chanfrado (o do sul aproxima a 45° o chanfro grande,
   que no satélite é mais deitado) e a beira de fora no oitavado; os gomos de uns 6 m, perpendiculares à boca */
const T_N = { a: 69.1, b: 50.9, r: 9.8, chanfro: true }, T_W = { a: 70.4, b: 50.9, r: 12, chanfro: true };
const T_S = { a: 70.4, b: 42.9, r: 14.35, chanfro: true }, T_E = { a: 69.1, b: 42.9, r: 10.4, chanfro: true };
const GOMOS = (c, q, passo = 6) => { const { a, b, r } = c, P0 = [[a, 0], [a, b - r], [a - r, b], [0, b]];
  const pts = q === 0 ? P0 : q === 1 ? P0.slice().reverse().map(([x, y]) => [-x, y]) : q === 2 ? P0.map(([x, y]) => [-x, -y]) : P0.slice().reverse().map(([x, y]) => [x, -y]);
  const angs = []; let ant = q * 90 - 1;
  for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0) / passo));
    for (let k = i ? 1 : 0; k <= n; k++) { let g = A(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n); while (g < ant - 1e-6) g += 360; angs.push(+g.toFixed(3)); ant = g; } }
  return angs; };
const TELHADO = (dentro, q) => ({ dentro, fora: FORA, normal: true, angulos: GOMOS(dentro, q), h: 14, cai: -1.8, cor: '#e4e5e1', cor2: '#dddeda', corNervura: '#cfd1ce',
  beiral: [1.7, 0.9], corBeiral: AM, bordaDentro: { larg: 0.3, cor: '#dadbd7' }, corBaixo: '#2d2f32',
  trelicasBaixo: { zigue: true, alt: 1.5, cor: '#3b3e42', cada: 1, voltas: [0.04] } });
/* as cadeiras do noroeste: seis fileiras amarelas, a mureta branca e o mosaico azul-marinho e amarelo */
const CADEIRAS = (x, y, rnd) => y < 0.27 ? AM : y < 0.31 ? BR : rnd() < 0.36 ? AM : MARINHO;
/* o escudo pintado no alto do fundo nordeste (o círculo amarelo com a borda preta) */
const ESCUDO = (x, y) => { const d = Math.hypot((x - 0.5) * 65, (y - 0.8) * 15.6); return d < 4 ? AM : d < 4.9 ? PT : null; };

export default {
  id: 'estadio-heriberto-hulse', nome: 'Heriberto Hülse', clubes: ['criciuma'], norte: 47.15, vazado: 0.36, folga: 22,
  corEscada: PT,
  chao: { cor: '#8d8981' },
  campo: { corMargem: '#3f8f4b' },
  corMureta: '#e4e3dc',
  aneis: [
    /* AS ARQUIBANCADAS (os ângulos valem na beira da frente). Degraus de cimento pintados, sem cadeira, fora o meio do noroeste,
       nas faixas deitadas; as escadas pretas nas divisas dos blocos (as fotos de dentro e a aérea do dono) */
    { dentro: FRENTE, fora: F_N, reto: true, h: [1.2, 10.5], fileiras: 22, corredorFrente: 1.2,
      trechos: [
        /* o fundo nordeste (J K L M), com as duas bocas e o escudo pintado no alto */
        { de: -24.08, ate: 28.27, dentro: D_N, fora: F_N, cor: BR, padrao: 'fracoes', fracoes: FAIXAS, pinta: ESCUDO, semCadeiras: true,
          corredor: 10, corEscada: PT, vomitorios: { f: 0.55, larg: 3.6, fundo: 3.4, em: [0.3, 0.7] } },
        /* o canto norte (I) */
        DEGRAUS(28.27, 35.77, { dentro: D_N, fora: F_N }),
        /* o noroeste: o H, o meio com as cadeiras (G e o setor cadeiras) e o E */
        DEGRAUS(35.77, 43.36, { dentro: D_N, fora: F_N, h: [1.2, 11] }),
        { de: 43.36, ate: 136.64, dentro: D_N, fora: F_N, h: [1.2, 11], cor: MARINHO, cor2: AM, pinta: CADEIRAS, corredor: 12, escadaNaBorda: true, corEscada: BR2,
          vomitorios: { f: 0.33, cada: 2 } },
        DEGRAUS(136.64, 143.52, { dentro: D_N, fora: F_N, h: [1.2, 11] }),
        /* o canto oeste (D) */
        DEGRAUS(143.52, 151.17, { dentro: D_W, fora: F_W }),
        /* o fundo sudoeste (A B C), raso, em cinco blocos (as escadas da foto de trás do gol nordeste) */
        ...[[151.17, SO(23)], [SO(23), SO(9.5)], [SO(9.5), SO(-7.5)], [SO(-7.5), SO(-20.5)], [SO(-20.5), 201.96]]
          .map(([de, ate]) => DEGRAUS(de, ate, { dentro: D_W, fora: F_SO, h: [1, 7.9] })),
        /* o canto sul (U), da visitante: raso, com a saída (o portão 09) no alto */
        DEGRAUS(201.96, 214.05, { dentro: D_S, fora: F_S, h: [1.2, 4.5] }),
        /* o sudeste (T S R Q P), de sul pra leste, com as escadas e as duas bocas no alto onde a foto aérea do dono as mostra
           (u = -34,8, -14,8, 5,4, 24,6 e 38,8; as bocas em -32,6 e 7,7); o primeiro bloco, atrás da grade, também é da visitante */
        ...[[214.05, SE(-34.8)], [SE(-34.8), SE(-14.8), 0.11], [SE(-14.8), SE(5.4)], [SE(5.4), SE(24.6), 0.12], [SE(24.6), SE(38.8)], [SE(38.8), 328.26]]
          .map(([de, ate, boca]) => DEGRAUS(de, ate, { dentro: D_E, fora: F_E, h: [1.2, 10], ...(boca ? { vomitorios: { f: 0.8, larg: 3.4, fundo: 3, em: [boca] } } : {}) })),
        /* o canto leste (O e N) */
        DEGRAUS(328.26, 332.1, { dentro: D_E, fora: F_E, h: [1.2, 10] }),
        DEGRAUS(332.1, 335.92, { dentro: D_E, fora: F_E, h: [1.2, 10] })
      ] },
    /* O PISO DE CIMA, do último degrau até a fachada, na altura dele (os ângulos aqui são do meio do campo, nas quinas do fundo
       das arquibancadas); a parede de trás é a fachada, nas faixas das fotos de fora */
    { dentro: F_N, fora: FORA, h: [10.5, 10.65], fileiras: 2,
      trechos: [
        PISO(198.6, 222.5, F_S, 4.5, FX_SUL),
        PISO(222.5, 340.65, F_E, 10, FX_JANELAS),
        PISO(-19.35, 22.91, F_N, 10.5, FX_NO_NE),
        PISO(22.91, 90, F_N, 11, FX_NO_NE),
        PISO(90, 133.54, F_N, 11, FX_NO_SO),
        PISO(133.54, 156.72, F_W, 10.5, FX_NO_SO),
        PISO(156.72, 198.6, F_SO, 7.9, FX_SO)
      ] }
  ],
  /* o telhado branco até a beira, com a testeira amarela de 1,7 m por fora e as treliças escuras por baixo */
  coberturasAnel: [TELHADO(T_N, 0), TELHADO(T_W, 1), TELHADO(T_S, 2), TELHADO(T_E, 3)],
  fachada: { cor: FBR },
  /* os dois postes de luz da foto do dono: um em cima da casinha esquerda do bloco da entrada, outro na beira do telhado */
  refletores: [[-14.4, 70.5, 29, 19], [26, 66.2, 28, 14]],
  blocos: [
    /* NOROESTE: o bloco da entrada (36 m de frente, 6 de fundo e 15,5 de alto, no meio da fachada) com o nome do estádio, o vidro
       escuro da entrada, o banco amarelo, as duas casinhas em cima e o escudo */
    { u: 0, v: 70, w: 6, d: 36, h: 15.5, giro: 90, cor: '#f1f1ee', texto: 'ESTÁDIO HERIBERTO HÜLSE', textoFace: true, corTexto: '#2b2d31', textoMeio: 0.16, textoAltura: 0.1, textoLargura: 0.64 },
    { u: 0, v: 73.1, w: 26, d: 0.3, h: 10.6, y: 0.3, cor: '#22272c' },
    { u: 0, v: 74.6, w: 16, d: 1.2, h: 0.45, y: 1.1, cor: AM },
    { u: -14.4, v: 70, w: 5, d: 4.5, h: 3.5, y: 15.5, cor: '#e3e3df' }, { u: 14.4, v: 70, w: 5, d: 4.5, h: 3.5, y: 15.5, cor: '#e3e3df' },
    { u: 0, v: 72.4, w: 4, d: 0.4, h: 2.4, y: 15.5, cor: AM },
    /* a galeria aberta da fachada noroeste: as colunas brancas na frente do vão escuro */
    ...[23, 30.55, 38.1, 45.65, 53.2, 60.75].flatMap(u => [u, -u]).map(u => ({ u, v: 67.3, w: 0.8, d: 0.8, h: 3.3, y: 6, cor: '#f0f0ec' })),
    /* no alto das cadeiras, a faixa amarela com o nome do clube e o vidro dos camarotes */
    { u: 0.75, v: 60.85, w: 112, d: 0.3, h: 2, y: 11.15, cor: AM },
    { u: 0.75, v: 60.65, w: 0.3, d: 32, h: 2, y: 11.15, giro: -90, cor: AM, texto: 'CRICIÚMA ESPORTE CLUBE', textoFace: true, corTexto: '#1f1f21', textoAltura: 0.55, textoLargura: 0.8 },
    { u: 0.75, v: 61.7, w: 112, d: 1.6, h: 1.4, y: 13.15, cor: VIDRO },
    /* SUDESTE: as cabines de imprensa no alto */
    { u: 2.5, v: -55.6, w: 100, d: 2, h: 2.5, y: 10.15, cor: '#2d3339' },
    /* SUDOESTE: a parede branca dos camarotes, com as placas de propaganda (sem marca), e o vidro em cima */
    { u: -79.3, v: 4.75, w: 2.4, d: 61, h: 1.8, y: 8.05, cor: '#ecebe6' },
    { u: -79.8, v: 4.75, w: 1.6, d: 61, h: 2.2, y: 9.85, cor: VIDRO },
    ...[[-22, '#2f5ea8'], [-11, '#3c8a4e'], [0, '#20304f'], [11, '#d9822b'], [22, '#b8443a'], [31, '#2f5ea8']].map(([v, cor]) => ({ u: -78.05, v, w: 0.15, d: 9, h: 1.1, y: 8.4, cor })),
    /* OESTE: o vidro dos camarotes do canto */
    { u: -70.6, v: 48.6, w: 35, d: 1.6, h: 2.6, y: 10.65, giro: 45, cor: VIDRO },
    /* SUL: o telão (a tela escura em cima da placa amarela, sem marca), virado pro campo, e a estrutura dele */
    { u: -72.6, v: -33.6, w: 1.2, d: 11.6, h: 6.4, y: 4.6, giro: 45, cor: '#55585c' },
    { u: -71.6, v: -32.6, w: 0.6, d: 11, h: 1.8, y: 4.6, giro: 45, cor: AM },
    { u: -71.6, v: -32.6, w: 0.6, d: 11, h: 4.2, y: 6.4, giro: 45, cor: '#18191c' },
    /* o chanfro sul: as portas amarelas na parede de placas, rente à rua */
    ...[0.2, 0.4, 0.6, 0.8].map(f => ({ u: +(-51.9 - 35.5 * f - 0.12).toFixed(2), v: +(-59.4 + 26.5 * f - 0.16).toFixed(2), w: 3.2, d: 0.3, h: 2.6, giro: 143.3, cor: AM })),
    /* os bancos de reserva, na frente das cadeiras */
    { u: -15.5, v: 41.4, w: 17, d: 2.1, h: 2.1, cor: '#e8eae7' }, { u: 3, v: 41.4, w: 10, d: 2.1, h: 2.1, cor: '#e8eae7' }, { u: 18, v: 41.4, w: 14, d: 2.1, h: 2.1, cor: '#e8eae7' }
  ],
  /* EM VOLTA: as ruas e os prédios do OpenStreetMap (o retângulo de cada um; a altura do mapa, quando ele tem), a Almirante
     Barroso refeita pelo satélite no chanfro sul (a mesma troca do ajusteArredores, embaixo), o ginásio Colombo Salles e o
     estacionamento na frente da fachada */
  entorno: [
    { tipo: 'ruas', lista: [
  [10,[[46,98.1],[64.1,98.3],[74.2,98.7],[81.7,98.8],[87.9,99.9],[98.4,102.9]]],
  [10,[[46,98.1],[35,182.3]]],
  [10,[[-41.7,174.4],[-30.7,159.4],[1.1,96.4],[46,98.1]]],
  [14,[[39.6,185.3],[35,182.3],[-21,172.2],[-32.2,172.2],[-41.7,174.4]]],
  [14,[[-41.7,174.4],[-75.7,137.2],[-105.7,104.4],[-163.3,41.4],[-205.6,-4.8],[-214.2,-14.3]]],
  [8,[[-105.7,104.4],[-192.9,184.6]]],
  [10,[[98.4,102.9],[98.1,77.7],[97.8,53.7],[96.8,-18.1],[96,-86.1],[95,-162.9]]],
  [10,[[98.4,102.9],[199.7,164.1]]],
  [8,[[230.6,-88.7],[137.4,-86.9],[96,-86.1]]],
  [8,[[-217.7,-18.1],[-32.5,-188.8]]],
  [8,[[230.6,-88.7],[231.3,-162]]],
  [10,[[-15.8,202.8],[-41.7,174.4]]],
  [8,[[15.5,-125.4],[30.8,-78.9]]],
  [8,[[231.3,-162],[191.5,-162.2],[95,-162.9],[64.4,-163.5],[56.8,-162.8],[51.3,-159.3],[15.5,-125.4],[-55.8,-64.6],[-91.3,-38.1],[-163.3,41.4]]],
  [8,[[199.7,164.1],[205.6,98.5]]],
  [14,[[-214.2,-14.3],[-217.7,-18.1]]]
    ] },
    { tipo: 'predios', lista: [
  [-113.5,32.2,44.3,33.8,-42.3,12,"g"],[-47.7,139,34.6,32.5,33.5,9],[-46.2,101.8,18.4,3.4,-54.1,6.4],[-45.2,108,9.5,5.7,-54.5,6.4],[-66.5,116.8,22.4,10.4,-42.6,6.4],[-156.9,17.6,16.2,9.9,-42.5,6.4],
  [-166.2,5.4,11.8,15.2,-41.9,6.4],[-151.2,-0.8,22.6,13.2,48.1,6.4],[-131.4,-16.7,26.8,11.6,47.1,7.5],[-149.5,-44.5,28.4,18.2,135.7,7.5],[-97.2,-47.3,16,20.4,-42,7.5],[-133.2,-71.1,15.5,16.1,138.7,6.4],
  [-119.9,-81.5,15,14.2,-130.9,6.4],[-116,-34.6,25.3,15,46.8,7.5],[-57.1,-88.2,15.7,21.9,-133.2,7.5],[-21.8,-121,24.7,15.6,-42.2,7.5],[13.7,-151.3,22.9,22.2,39.3,7.5],[-107.3,-92.1,18.1,15.7,138.8,6.4],
  [-92.9,-114.1,12.9,9.4,48.8,6.4],[75.9,-138.1,35.4,27.5,91.8,9],[43.7,-112.7,32.4,16.1,-112.7,7.5],[47.7,-80.4,19.9,7.7,-3.2,6.4],[75.7,-79.3,25.8,11.8,0,7.5],[9.1,-94.2,20.4,15.3,140,7.5],
  [-16.5,-69,23.3,12.9,51.8,7.5],[-5.7,-83.3,12.9,9.8,50.4,6.4],[76,-96.1,15,12.7,0,6.4],[79.5,-113.2,16,7.7,179.6,6.4],[117.3,-139.4,19.7,19.8,-179.1,7.5],[141.9,-141.2,10.7,21.9,0,6.4],
  [156.5,-138.1,22.1,12.8,90.6,6.4],[172.4,-141.1,23.1,7.7,91,6.4],[169.1,-108.9,8,25.6,180,6.4],[141.8,-110.5,26.2,14.3,-91.3,7.5],[126.2,-103.1,13.4,9.3,0,6.4],[111,-106.8,24.7,11.7,88.8,6.4],
  [119.7,-53.3,25.2,36.8,-179.8,9],[166.6,-52.3,60.4,43.7,-179.3,9],[119.7,2.4,23.4,22.9,-2,7.5],[143,3.9,28.2,10.1,-89.8,6.4],[172.8,4.9,29.1,10,89.4,6.4],[139.4,35.4,23.1,14.3,90.7,7.5],
  [113.4,37.4,21.5,16.8,90.3,7.5],[172.9,35,14.4,12.5,-178.4,6.4],[124.6,71.9,35.8,22.2,179,7.5],[153.8,74.4,25.8,13.1,-89.1,7.5],[115.6,104.5,21.7,21.9,94,7.5],[152.6,113.4,32.8,36.6,92.6,9],
  [172,77.4,24.1,17,-89.3,7.5],[56.4,112.5,13,15.2,-175.2,6.4],[77.6,113.9,12.8,10,-86,6.4],[118,142.9,28.7,11.8,-82.2,7.5],[136.8,155.3,37.9,13.9,-80.3,7.5],[104,129.9,15.4,11.7,-78,6.4],
  [14.3,110.4,17.6,23.2,101.5,7.5],[-8.2,151.3,13.8,15.2,25.4,6.4],[29.9,138.5,16.2,15,-82.6,6.4],[-157.1,-107.7,10.8,9.1,136.5,6.4],[-135,-115.2,18.3,15.5,-42.1,6.4],[-124.2,-129.3,14.1,11.9,47,6.4],
  [-99.9,-150.7,18.3,9.3,-133,6.4],[-160.5,62.1,15.1,15.9,138,6.4],[-142.1,82.1,24,13.1,-132.5,7.5],[-118.8,104.4,12,9.1,-42.6,6.4],[-141.9,111.8,31.4,13.1,-132.7,7.5],[-153.2,119.5,13.9,27.4,-42.7,7.5],
  [-163.2,130,31.7,9.8,-133.7,7.5],[-100.5,133.8,25.9,20.1,48.9,7.5],[-124.8,144.2,9.9,9.4,-130,6.4],[-134.4,153.5,11.5,12.5,-42.2,6.4],[53,139.5,24.1,14.5,-83.1,7.5],[169,-92.5,7.3,5.4,0,6.4],
  [92.8,114,7.8,11.5,95.9,6.4],[-123.3,-149.2,5.5,5.3,-130.6,6.4],[-65.9,-102,6.5,6.1,48.7,6.4],[-37,-136.6,14.5,7.7,47.8,6.4],[19.1,-84.3,6.7,3.5,-40.1,6.4],[91.8,130.3,23.6,9.7,-85.4,6.4],
  [34.3,115.4,13.7,10.3,-73.4,6.4],[16.5,-68.9,12.3,9.5,-46,6.4]
    ] },
    { tipo: 'estacionamento', u: 1, v: 81, w: 124, d: 22, cheio: 0.12 }
  ],
  /* Os Tigres no fundo nordeste e a Guerrilha Jovem no sudeste (escolha minha, sem fonte); o outro bonde da casa nas cadeiras e
     a visitante no setor U (do mapa do clube), na frente do degrau raso */
  jogo: { mandante1: [-18, 18], mandante2: [257, 290], mandante3: [72, 108], visitante: [203.5, 212.5], tunelMandante: 0, tunelVisitante: 208, folgaPM: 4,
          fracao: { visitante: 0.3 }, torcidas: { os_tigres: 'mandante1', guerrilha_jovem: 'mandante2' } },
  /* OS ARREDORES (marcas nossas, 24/12/2026, no quadro da ficha): o quarteirão do estádio — a Leone Perassoli em cima, a
     Constante Casagrande à direita, a Almirante Barroso na diagonal do sul e a Desembargador Pedro Silva a oeste — e a 1ª
     volta de quarteirões. Os portões (leitura minha onde o mapa do clube não diz): 1, Os Tigres, na fachada do fundo nordeste,
     pela Constante Casagrande; 2, a Guerrilha Jovem, no chanfro leste (atrás do sudeste são lotes particulares); 3, as
     cadeiras, no bloco da entrada, pelo estacionamento; a visitante no chanfro sul, o portão 09 do mapa do clube, pela
     Almirante Barroso. As chegadas: Os Tigres pela Rua 13 de Maio, a leste; a Guerrilha pela Constante Casagrande, do sul; as
     cadeiras pela Pedro Silva, do norte; a visitante pela Pedro Silva, de oeste */
  marcas: { rumo: 47.15, centro: [-28.684362, -49.367653], pontos: [
    { k: 'entrada', de: 'criciuma', u: 95, v: 3 }, { k: 'entrada', de: 'criciuma', u: 80, v: -52 }, { k: 'entrada', de: 'criciuma', u: 0, v: 80 },
    { k: 'entrada', de: 'visitante', u: -76, v: -53 },
    { k: 'chegada', de: 'criciuma', u: 186, v: 155.6 }, { k: 'chegada', de: 'criciuma', u: 95.6, v: -176 }, { k: 'chegada', de: 'criciuma', u: -31.1, v: 186 },
    { k: 'chegada', de: 'visitante', u: -196, v: 5.9 }
  ], corte: [[-200, -180], [190, -180], [190, 190], [-200, 190]] },
  /* a Almirante Barroso: o mapa a põe por dentro do chanfro sul; no satélite, o asfalto (uns 8 m, com os carros parados do lado
     de fora) passa colado na parede, com a calçada no meio — o trecho dela no chanfro vai a 6,5 m da parede, paralelo */
  ajusteArredores: { ruas: { 'Rua Almirante Barroso': { trecho: [[15.5, -125.4], [-55.8, -64.6], [-91.3, -38.1], [-163.3, 41.4]], larg: 8 } } },
  /* a vista de dentro, de trás do gol nordeste, como a foto de dentro (a da TV fica em cima do telhado, que é baixo) */
  vista: [76, 8.9, -0.8, -64, 2.2, -1.2, 35]
};
