/* RAULINO DE OLIVEIRA (o Estádio da Cidadania, Volta Redonda) — pelo satélite
   e pelas seis fotos que o dono mandou depois da primeira versão
   (16/11/2026): duas aéreas, uma de drone de frente pra lateral principal,
   uma do canto e duas da lateral VOLTA REDONDA. Não achei mapa de setores.
   O campo corre quase norte-sul; no quadro o LESTE fica em cima e o NORTE à
   esquerda. Estádio fechado, em OCTÓGONO (os quatro cantos chanfrados), de
   cadeira amarelo-ouro, com a pista de atletismo em volta do gramado:
   · EMBAIXO (oeste), a lateral principal, a mais funda (26 m), coberta de
     telha clara (as fileiras de baixo ficam de fora): nas duas pontas o VR
     em cadeira preta; no meio, o bloco AZUL (azul dos lados, claro no
     centro) com as cabines por cima; as caixas brancas das bocas de acesso a
     um quarto da altura.
   · EM CIMA (leste), a outra lateral coberta (15 m), com VOLTA REDONDA
     escrito em cadeira preta de ponta a ponta e as bocas no pé, nas pontas.
   · À ESQUERDA (norte) e À DIREITA (sul), os dois fundos DESCOBERTOS,
     amarelos com o bloco GRENÁ no meio (no satélite, desbotado, parece
     branco: eu tinha feito branco) e o placar no alto.
   · Os quatro cantos, amarelos, descobertos na maior parte, com uma boca
     cada.
   · Em cima das duas coberturas, as torres de luz: uma grande no meio e uma
     menor em cada ponta. Por fora, a fachada branca e verde, as cúpulas das
     rampas nos cantos e a marquise da entrada no meio do lado oeste.
   AS COBERTURAS (dono, 16/11/2026, com mais seis fotos de dentro: "Preciso
   que a cobertura do estádio do Volta Redonda seja mais realista, é só um
   bloco solto acima da arquibancada"): telha metálica em painéis, INCLINADA
   (a beira da frente mais alta que a de trás), apoiada numa fila de pilares
   no alto da arquibancada, com a viga por baixo de cada painel e, por cima,
   o cavalete branco em A com os tirantes pra frente e pra trás; nas pontas
   ela dobra por cima dos cantos e abre em asa pra trás.
   As mesmas fotos mostram o bloco do meio dos fundos VERMELHO (o do sul com
   fileiras brancas e o monumento da chama vermelha no alto; o do norte com
   o placar de dois painéis brancos), as cadeiras laranja nas fileiras de
   baixo e o degrau amarelo em cima, o corrimão branco na beira da
   arquibancada e a grade verde entre a pista e o gramado (essa não fiz: no
   jogo a grade fica na beira da arquibancada).
   POR FORA (26/12/2026, pelo satélite de perto): as rampas dos quatro cantos são redondas no leste e em ferradura no oeste, a marquise da entrada
   é um leque de telha, e em volta há a praça comprida do norte, as ruas arborizadas e o pátio dos caminhões. Por dentro nada mudou.
   Estimado: as alturas e o desenho exato do bloco azul.
   AS TORCIDAS (escolhas minhas, sem fonte): a Jovem do Voltaço no fundo
   norte; a visitante no fundo sul. */
const RAD = Math.PI / 180;
const A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
const AM = '#dcae3c', AM2 = '#d2a233', LARANJA = '#dc9838', GR = '#b5343b', GR2 = '#c4494e', AZ = '#2f6fc0', AZ2 = '#3d7ccb', CLARO = '#bcd9ee', CLARO2 = '#e6eef3', PRETO = '#1f1f22';
const CONC = '#dfe3dc', TELHA = '#b4b7b8';
/* a beira de dentro (um octógono: retângulo de canto chanfrado) e os fundos de cada canto; todos com o mesmo trecho reto
   das laterais (a - r = 62,5), e cada fundo partido no meio pra casar com os dois cantos vizinhos */
const I = { a: 84.5, b: 46.5, r: 22, chanfro: true };
const F_NE = { a: 97, b: 61.5, r: 34.5, chanfro: true }, F_SE = { a: 99.5, b: 61.5, r: 37, chanfro: true };
const F_NO = { a: 97, b: 72.5, r: 34.5, chanfro: true }, F_SO = { a: 99.5, b: 72.5, r: 37, chanfro: true };
/* a boca de acesso: a caixa branca a um quarto da altura, em cima de uma escada */
const BOCA = { f: 0.24, larg: 3.6, fundo: 3.4, cor: '#2c2a27', corParapeito: '#e9e6dd' };
const CAD = { cor: AM, cor2: AM2, padrao: 'mosaico', mistura: 0.3, faixaBase: { n: 5, cor: LARANJA }, corredor: 0, corEscada: '#c9c5bb', escadaNaBorda: true, vomitorios: false, paredeAtras: true, corFachada: CONC };
const GRENA = { cor: GR, cor2: GR2, faixaBase: null }, AZUL = { cor: AZ, cor2: AZ2, faixaBase: null }, CENTRO = { cor: CLARO, cor2: CLARO2, mistura: 0.5, faixaBase: null };
/* o bloco vermelho do fundo sul, com as fileiras brancas */
const LISTRADO = { cor: GR, padrao: 'faixas', cores: [GR, GR, '#e3d6d2'], faixaM: 1.1, faixaBase: null };
const T = (de, ate, fora, mais) => ({ ...CAD, de, ate, fora, ...mais });
const boca = em => ({ vomitorios: { ...BOCA, em } });
/* um canto: uma escada no meio com a boca em cima */
const CANTO = (de, ate, fora) => T(de, ate, fora, { corredor: 16.2, escadaNaBorda: false, vomitorios: { ...BOCA, cada: 1 } });
/* uma ponta amarela da lateral principal: três blocos, duas escadas com boca, e o VR em cadeira preta */
const VR = (de, ate, fora) => T(de, ate, fora, { corredor: 11.9, vomitorios: { ...BOCA, cada: 1 }, texto: 'VR', corTexto: PRETO, textoLargura: 0.5, textoAltura: 0.42 });
/* AS COBERTURAS: a beira da frente (um contorno chanfrado: a reta da lateral e o começo de cada canto), o contorno de fora (um
   polígono, lido raio a raio) e as divisas dos painéis, a cada 6 m ao longo da beira da frente */
const POLI = pts => ({ forma: 'raios', a: 100, b: 70, raios: Array.from({ length: 720 }, (_, i) => { const t = i * 0.5 * RAD, dx = Math.cos(t), dy = Math.sin(t); let r = 0;
  for (let k = 0; k < pts.length; k++) { const [x1, y1] = pts[k], [x2, y2] = pts[(k + 1) % pts.length], ex = x2 - x1, ey = y2 - y1, den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue;
    const q = (x1 * ey - y1 * ex) / den, w = (x1 * dy - y1 * dx) / den; if (q > 0 && w >= 0 && w <= 1) r = Math.max(r, q); }
  return r; }) });
const DIV = (pts, passo) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / passo));
  for (let k = i ? 1 : 0; k <= n; k++) out.push(A(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n)); } return out; };
const TELHADO = (dentro, fora, frente, h, cai) => ({ dentro, fora, normal: true, angulos: DIV(frente, 6), h, cai, cor: '#b9bcbd', cor2: '#afb2b4', corNervura: '#8f9396', beiral: [0.35, 0.35], corBeiral: '#e6e8e9',
  pilares: { f: 0.8, base: 0, cor: '#e3e5e6', esp: 0.4 }, mastros: { f: 0.8, h: 3, abre: 1.3, cor: '#f1f2f3' } });
/* as torres de luz em cima das coberturas: os dois pés e o painel de lâmpadas */
const TORRE = (u, v, y, w, alt) => [{ u: u - w / 2 + 0.3, v, w: 0.5, d: 0.5, h: alt, y, cor: '#d9dcde', cobertura: true }, { u: u + w / 2 - 0.3, v, w: 0.5, d: 0.5, h: alt, y, cor: '#d9dcde', cobertura: true },
  { u, v, w, d: 0.8, h: alt * 0.45, y: y + alt, cor: '#eef1f3', cobertura: true }];

/* AS RAMPAS DOS CANTOS: as voltas de concreto, uma em cima da outra, com a mureta; as do oeste têm a ponta reta (a ferradura) */
const RAMPA = (u, v, R, voltas, giro) => Array.from({ length: voltas }, (_, k) => [{ u, v, w: 2 * R, d: 2 * R, h: 0.5, y: 2.2 + k * 2.6, redondo: true, cor: '#a5a199' }, { u, v, w: 2 * R + 0.3, d: 2 * R + 0.3, h: 0.9, y: 2.6 + k * 2.6, redondo: true, cor: '#e6e7e2' }, { u, v, w: 2 * R - 0.5, d: 2 * R - 0.5, h: 0.1, y: 3.45 + k * 2.6, redondo: true, cor: '#97938b' },
  ...(giro == null ? [] : [{ u: u + Math.cos(giro * RAD) * R * 0.75, v: v + Math.sin(giro * RAD) * R * 0.75, w: R * 1.5, d: 2 * R + 0.3, h: 1.4, y: 2.2 + k * 2.6, giro, cor: '#e6e7e2' }])]).flat().concat([{ u, v, w: R * 0.9, d: R * 0.9, h: 2.4 + voltas * 2.6, redondo: true, cor: '#b9b6ae' }, { u, v, w: 2 * R - 1.6, d: 2 * R - 1.6, h: 2.2 + (voltas - 1) * 2.6, redondo: true, cor: '#6f6c66' }]);
/* A MARQUISE da entrada: o leque de telha em seis gomos, aberto pra rua */
const LEQUE = [{ cor: (i, j) => i % 3 ? '#a5a29b' : '#c9c7c0', malha: Array.from({ length: 19 }, (_, i) => { const g = (180 + i * 10) * RAD; return [1, 5, 11.4].map((R, j) => [2 + Math.cos(g) * R, -74.5 + Math.sin(g) * R * 0.92, 7.6 - j * 0.7 + (i % 3 ? 0.25 : 0)]); }) }];

export default {
  id: 'estadio-raulino-de-oliveira', nome: 'Raulino de Oliveira', clubes: ['volta-redonda'], norte: 193.3, vazado: 0.3, folga: 24,
  chao: { cor: '#7f7b74' },
  campo: { corMargem: '#4c8f4d', corFosso: '#8a8781', pista: { dentro: { a: 76.5, b: 39.4, r: 39.4 }, fora: { a: 82.8, b: 45, r: 45 }, cor: '#75726d', raias: 6 } },
  /* o corrimão branco na beira da arquibancada */
  corMureta: '#cfccc3', corAlambrado: '#e9eae6',
  alambrado: { cor: '#e9eae6', corBase: '#cfccc3' },
  aneis: [
    { dentro: I, fora: F_SE, reto: true, h: [2, 8.3], inclinacao: 0.42, fileiras: 17,
      trechos: [
        /* À DIREITA (sul): o fundo descoberto, amarelo com o bloco grená no meio; as bocas nas divisas */
        T(A(84.5, -24.5) - 360, A(84.5, -10.6) - 360, F_SO, { escadaNaBorda: false, ...boca([1]) }), T(A(84.5, -10.6) - 360, 0, F_SO, { ...LISTRADO, ...boca([0]) }),
        T(0, A(84.5, 10.6), F_SE, { ...LISTRADO, escadaNaBorda: false, ...boca([1]) }), T(A(84.5, 10.6), A(84.5, 24.5), F_SE, boca([0])),
        /* o canto sudeste */
        CANTO(A(84.5, 24.5), A(62.5, 46.5), F_SE),
        /* EM CIMA (leste): a lateral coberta, com VOLTA REDONDA em cadeira preta e as bocas no pé, nas pontas */
        T(A(62.5, 46.5), A(-62.5, 46.5), F_SE, { texto: 'VOLTA    REDONDA', corTexto: PRETO, textoLargura: 0.84, textoAltura: 0.5, vomitorios: { ...BOCA, f: 0, em: [0.035, 0.965] } }),
        /* o canto nordeste */
        CANTO(A(-62.5, 46.5), A(-84.5, 24.5), F_NE),
        /* À ESQUERDA (norte): o fundo descoberto */
        T(A(-84.5, 24.5), A(-84.5, 10.6), F_NE, boca([1])), T(A(-84.5, 10.6), 180, F_NE, { ...GRENA, ...boca([0]) }),
        T(180, A(-84.5, -10.6), F_NO, { ...GRENA, escadaNaBorda: false, ...boca([1]) }), T(A(-84.5, -10.6), A(-84.5, -24.5), F_NO, boca([0])),
        /* o canto noroeste */
        CANTO(A(-84.5, -24.5), A(-62.5, -46.5), F_NO),
        /* EMBAIXO (oeste): a lateral principal: o VR nas pontas e o bloco azul (claro no centro) no meio */
        VR(A(-62.5, -46.5), A(-27, -46.5), F_NO),
        T(A(-27, -46.5), A(-10, -46.5), F_NO, { ...AZUL, ...boca([1]) }), T(A(-10, -46.5), A(7, -46.5), F_NO, { ...CENTRO, ...boca([0, 1]) }), T(A(7, -46.5), A(24, -46.5), F_SO, { ...AZUL, ...boca([0]) }),
        VR(A(24, -46.5), A(62.5, -46.5), F_SO),
        /* o canto sudoeste */
        CANTO(A(62.5, -46.5), A(84.5, -24.5), F_SO)
      ] }
  ],
  /* as duas coberturas de telha, inclinadas, com os pilares, as vigas e os mastros com tirantes */
  coberturasAnel: [
    TELHADO({ a: 95, b: 46, r: 27, chanfro: true }, POLI([[88, 47], [62.5, 62.5], [-62.5, 62.5], [-88, 47], [-88, -20], [88, -20]]),
      [[77.5, 36.5], [68, 46], [-68, 46], [-77.5, 36.5]], 12.3, -2.7),
    TELHADO({ a: 95, b: 51.5, r: 31, chanfro: true }, POLI([[-88, -59.5], [-64.3, -73.5], [64.3, -73.5], [88, -59.5], [88, 20], [-88, 20]]),
      [[-72, -43.5], [-64, -51.5], [64, -51.5], [72, -43.5]], 16.8, -3.2)
  ],
  fachada: { cor: CONC },
  refletores: [], lonas: LEQUE,
  blocos: [
    /* as torres de luz em cima das coberturas: a grande do meio e uma menor em cada ponta */
    ...TORRE(5.5, 49, 14.5, 24, 7), ...TORRE(-72, 46, 14, 9, 5), ...TORRE(74, 46, 14, 9, 5),
    ...TORRE(6, -55, 19.5, 24, 7), ...TORRE(-72, -53, 18.5, 9, 5), ...TORRE(74, -53, 18.5, 9, 5),
    /* as cabines por cima do bloco azul, no fundo da lateral principal */
    { u: -1.5, v: -70.6, w: 32, d: 3.6, h: 4.2, y: 12.6, cor: '#c9a637' }, { u: -1.5, v: -68.7, w: 30, d: 0.2, h: 1.4, y: 14.2, cor: '#26282c' },
    /* o placar no alto do fundo norte: o painel escuro entre os dois painéis brancos, em cima de dois postes */
    { u: -97.6, v: 0, w: 0.5, d: 4, h: 3, y: 10.2, cor: '#1c1d20' }, { u: -97.6, v: 3.9, w: 0.5, d: 3.4, h: 3, y: 10.2, cor: '#eceeed' }, { u: -97.6, v: -3.9, w: 0.5, d: 3.4, h: 3, y: 10.2, cor: '#eceeed' },
    { u: -97.6, v: 3.9, w: 0.3, d: 0.3, h: 3, y: 7.2, cor: '#d9dcde' }, { u: -97.6, v: -3.9, w: 0.3, d: 0.3, h: 3, y: 7.2, cor: '#d9dcde' },
    /* o monumento do alto do fundo sul: o pórtico branco com a chama vermelha em cima */
    { u: 99.6, v: 2.6, w: 0.5, d: 0.5, h: 5, y: 8.3, cor: '#eceeed' }, { u: 99.6, v: -2.6, w: 0.5, d: 0.5, h: 5, y: 8.3, cor: '#eceeed' }, { u: 99.6, v: 0, w: 0.5, d: 0.5, h: 5, y: 8.3, cor: '#eceeed' },
    { u: 99.6, v: 0, w: 0.5, d: 6, h: 1, y: 12.3, cor: '#eceeed' },
    { u: 99.6, v: 0.5, w: 0.5, d: 0.9, h: 4.6, y: 13.3, cor: '#c3352f' }, { u: 99.6, v: -0.9, w: 0.5, d: 0.8, h: 3.2, y: 13.3, cor: '#c3352f' },
    /* a marquise da entrada, no meio do lado oeste, e os bancos de reserva amarelos */
    { u: 2, v: -76.4, w: 12, d: 4, h: 5.6, cor: '#5f7f6b' }, ...[-6, -2, 2, 6, 10].map(u => ({ u, v: -82, w: 0.4, d: 0.4, h: 6, cor: '#e3e5e6' })),
    ...RAMPA(-89, 50, 8.6, 3), ...RAMPA(88, 50, 8.4, 3), ...RAMPA(-85, -77, 9.4, 4, 62), ...RAMPA(89, -76, 8.6, 4, 118),
    { u: -14, v: -40.9, w: 12, d: 1.6, h: 1.8, cor: '#d9b23a' }, { u: 10, v: -40.9, w: 12, d: 1.6, h: 1.8, cor: '#d9b23a' }
  ],
  /* a câmera do vídeo do dono: da pista, do lado leste, olhando a ponta sul da lateral principal e a asa da cobertura */
  vista: [22, 6, 34, 52, 9, -62],
  entorno: [
    { tipo: 'ruas', cor: '#77746f', lista: [[11, [[-220, 64], [110, 64], [220, 20]]], [12, [[-220, -92], [220, -92]]], [10, [[106, -200], [106, 200]]], [10, [[-110, 74], [-110, 200]]], [10, [[-136, -200], [-136, 200]]], [9, [[-112, -80], [-112, 60]]]] },
    /* à esquerda (norte): a calçada larga e a praça comprida com as árvores */
    { tipo: 'piso', pts: [[-107, -80], [-99, -80], [-99, 58], [-107, 58]], padrao: 'liso', cor: '#c2a878' }, { tipo: 'grama', u: -124, v: -4, w: 13, d: 104, cor: '#7f8d55' }, { tipo: 'grama', u: -124, v: 112, w: 18, d: 74, cor: '#8a8a58' }, { tipo: 'arvores', u: -124, v: 112, w: 16, d: 74, n: 18 }, { tipo: 'arvores', u: -124, v: -4, w: 10, d: 104, n: 9 }, { tipo: 'estacionamento', u: -113, v: -8, w: 7, d: 110, cheio: 0.8, cor: '#77746f' },
    /* em cima (leste): as árvores da calçada e as casas; à direita (sul): os carros, as árvores e as casas */
    { tipo: 'arvores', pts: [[-70, 66, 13], [-32, 67, 11], [92, 66, 9], [100, 88, 11], [120, 94, 12], [116, 8, 10], [134, 10, 7], [116, -42, 10], [116, -66, 12], [146, -46, 9], [136, -56, 7]] }, { tipo: 'casas', u: -4, v: 90, nu: 12, nv: 3, passo: 15 }, { tipo: 'casas', u: 138, v: -30, nu: 3, nv: 3, passo: 15 }, { tipo: 'casas', u: 144, v: 60, nu: 2, nv: 3, passo: 16 },
    /* embaixo (oeste): o pátio dos caminhões, atrás das árvores */
    { tipo: 'piso', pts: [[-62, -104], [78, -104], [78, -160], [-62, -160]], padrao: 'liso', cor: '#a39c90' }, { tipo: 'estacionamento', u: 8, v: -97, w: 124, d: 5, cheio: 0.85, cor: '#77746f' }, { tipo: 'arvores', u: 0, v: -106, w: 120, d: 6, n: 24 }, { tipo: 'arvores', u: -78, v: -116, w: 20, d: 34, n: 12 }, { tipo: 'predio', u: -94, v: -120, w: 21, d: 13, h: 6, cor: '#8f867c', cor2: '#cfc9bd' }, { tipo: 'predio', u: 130, v: -114, w: 36, d: 18, h: 6, cor: '#8d857b', cor2: '#cfc9bd' }, { tipo: 'arvores', u: -146, v: -120, w: 30, d: 50, n: 18 }, { tipo: 'casas', u: -168, v: 40, nu: 2, nv: 10, passo: 15 }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, a marquise do oeste; a casa 2, a praça do norte; a visitante, a rua do
     sul. Pra sessão dos arredores */
  entradas: { rumo: 193.3, centro: [-22.508299, -44.09683], meioDoCampo: [-3.5, 1.5], pontos: [{ k: 'entrada', de: 'volta-redonda', u: 2, v: -88 }, { k: 'entrada', de: 'volta-redonda', u: -104, v: 0 }, { k: 'entrada', de: 'visitante', u: 103, v: 0 }] },
  jogo: { mandante1: [166, 194], mandante2: [235, 305], mandante3: [55, 125], visitante: [-14, 14], tunelMandante: 270, tunelVisitante: 0, folgaPM: 3,
          fracao: { mandante1: 0.5, mandante2: 0.5, mandante3: 0.5, visitante1: 0.5, visitante2: 0.55, visitante3: 0.45 },
          torcidas: { jovem_do_voltaco: 'mandante1' } }
};
