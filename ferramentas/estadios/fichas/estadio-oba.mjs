/* OBA — Estádio Onésio Brasileiro Alvarenga, o do Vila Nova (Goiânia). Ficha nova, pelas fotos do dono (24/12/2026) e pelo
   satélite de 3 px/m cortado no quadro do campo.
   O CAMPO: no satélite, as linhas laterais a 68,0 m uma da outra e as de fundo a 105,7 m; o meio do campo em -16,6735291,
   -49,2377326 (19 m a leste e 12 m ao sul do ponto do estádio no mapa) e o eixo comprido 2,8° fora do norte: `norte` 177,2
   (+u é o fundo sul, o do "12"; +v, a arquibancada leste, a do VILA NOVA FC; a câmera da TV fica no lado oeste, o da tribuna).
   O QUE O SATÉLITE MEDE (metros no quadro do campo): o gramado até u -59,4 e 60,5 e até v ±39. LESTE: a grade em v 39, o
   corredor até 41,5, as cadeiras vermelhas até 53,5 (15 fileiras), a passarela azul até 55,5 e as quadras atrás; escadas em
   u -41,3, -23,7, -11, 1,7, 14, 24, 34,3 e 49,3. SUL: dois lances, de v -39,5 a 43,3 — o de baixo de u 63,5 a 74 (escadas em
   v 36,7, 25, 15, 7,3, -7,7, -19 e -32), o corredor do meio e o de cima de 75 a 85,5 (escadas em v 25, 15,3, 2, -11,3 e
   -25,7); o de baixo dobra os dois cantos em leque. OESTE: degraus de cimento pintados de vermelho, sem cadeira, de v -42 a
   -50,5 (na foto do drone, as grades brancas de proteção no meio deles), escadas em u -46, -35, -21,7, 31,3, 42 e 56,7; a
   tribuna coberta de u -8,3 a 19,5 — a marquise vermelha com o lema do clube, o telhado cinza e o prédio escuro atrás. NORTE:
   sem arquibancada; o prédio comprido de dois andares colado no gramado (u -67,8 a -61,7) e, atrás, a quadra e os galpões.
   O "12" e o VILA NOVA FC não aparecem no satélite (a foto de cima é de antes da pintura): vêm das fotos. */
const RAD = Math.PI / 180;
const A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
const PINT_ESC = '#d8675d', VERM = '#cf2e33', VERM2 = '#bd2a2f', PINT = '#d6433a', PINT2 = '#c93c34', BRANCA = '#efefeb', ESC = '#d9d6d0', AZUL = '#2f5fae';
/* a beira do gramado (a grade) e o pé das arquibancadas */
const G0 = { a: 61, b: 39.2, r: 1.5 }, P0 = { a: 63.5, b: 41.7, r: 4 };
const FE = { a: 75.3, b: 53.5, r: 15.8 }, FS = { a: 74, b: 52.2, r: 14.5 }, FW = { a: 72.3, b: 50.5, r: 12.8 };
const CAD = (de, ate, mais) => ({ de, ate, cor: VERM, cor2: VERM2, padrao: 'mosaico', mistura: 0.3, pisoPintado: true, corEscada: ESC, corredor: 0, vomitorios: false, ...mais });
/* O "12" do fundo sul, em cadeiras brancas, pelos dois lances (a foto do drone de frente pro fundo sul, recortada no número:
   as escadas dos dois lances casam com as do satélite e dão a régua de cada lance). `v` em metros no quadro do campo, `y` a
   fileira (0 a da frente, 1 a do fundo) de cada lance. O 1: a perna de v 2,75 a 5,05, do alto do lance de cima (a 1/5 do
   fundo) até a 1/4 da frente do lance de baixo, e a bandeirinha pra esquerda de quem olha do campo (+v) na metade de cima
   dele. O 2, de traço grosso (2,4 m): de v 0,7 a -6,4 — no lance de cima a barra do alto, a perna da direita e, nas fileiras
   da frente, a barra do meio, que continua nas do fundo do lance de baixo; ali a perna da esquerda e a barra de baixo, grossa.
   Entre os dois desce a escada do lance de cima (v 1,35 a 2,65). */
const UM = (v, cima, y) => (v >= 2.75 && v <= 5.05) || (cima && v > 5.05 && v <= 6.45 && y >= 0.42);
const DOIS = (v, cima, y) => v >= -6.4 && v <= 0.7 && (cima ? (y >= 0.5 || y <= 0.15 || v <= -4) : (y >= 0.91 || y <= 0.6 || v >= -1.8));
const DOZE_BAIXO = (x, y) => { if (y < 0.23) return null; const v = 37.7 - 75.4 * x; return UM(v, false, y) || DOIS(v, false, y) ? BRANCA : null; };
const DOZE_CIMA = (x, y) => { if (y > 0.81) return null; const v = 43.3 - 82.8 * x; return UM(v, true, y) || DOIS(v, true, y) ? BRANCA : null; };
/* a loja do clube, na beira da Rua 256 (nos arredores ela vem das casas do Street View, em arredores/estadio-oba.contornos.json) */
const SEDE = { tipo: 'predio', u: -79.5, v: 64.5, w: 35, d: 9, h: 6, cor: '#ecebe6' };
/* o que fica em volta, no terreno do clube (vale na cena de dentro e nos arredores) */
const ENTORNO = [
  /* as quadras vermelhas atrás da arquibancada leste (a passagem do meio, azul, entre u -26 e -23) e a do fundo norte */
  { tipo: 'quadra', u: -43.7, v: 66.5, w: 35.4, d: 21, cor: '#a84a40' }, { tipo: 'quadra', u: -2.9, v: 66.5, w: 40.2, d: 21, cor: '#a84a40' },
  { tipo: 'quadra', u: -82.6, v: 36.5, w: 29, d: 47, cor: '#a5463d' },
  /* os prédios do lado norte (o galpão de telhado azul-claro, o prédio de telhado cinza e o comprido do alto da quadra) */
  { tipo: 'predio', u: -87.5, v: -32.8, w: 19, d: 51.5, h: 7, cor: '#a9bccb' },
  { tipo: 'predio', u: -70, v: -22, w: 16, d: 32, h: 4.5, cor: '#c9ccce' },
  SEDE
];
const DEG = (de, ate, mais) => ({ de, ate, cor: PINT, cor2: PINT2, padrao: 'mosaico', mistura: 0.25, semCadeiras: true, espelhoPintado: true, corEscada: ESC, corredor: 0, vomitorios: false, ...mais });

export default {
  id: 'estadio-oba', nome: 'OBA', clubes: ['vila-nova'], norte: 177.2, vazado: 0.4, folga: 16,
  passoFileira: 0.8,
  chao: { cor: '#8d8a83' },
  campo: { corMargem: '#4f9a58' },
  corMureta: '#d9d6d0', alambrado: { cor: '#eeeeea', corBase: '#d9d6d0', h: 1.6 },
  aneis: [
    /* o corredor do pé das arquibancadas, entre a grade e o primeiro degrau */
    { dentro: G0, fora: P0, reto: true, h: [0.12, 0.12], corredorFrente: 0,
      trechos: [
        { de: A(-58, -39.2) - 360, ate: A(-59.5, 39.2), tipo: 'passagem', cor: '#a9a59e' },
        { de: A(-59.5, 39.2), ate: A(-58, -39.2), tipo: 'vazio' }
      ] },
    /* o lance de baixo: leste, sul e oeste, com os dois cantos em leque */
    { dentro: P0, fora: FE, reto: true, h: [1.3, 7.5], corredorFrente: 0,
      trechos: [
        CAD(A(63.5, -37.7) - 360, A(63.5, 37.7), { fora: FS, h: [1.3, 6.8], escadasEm: [36.7, 25, 15, 7.3, -7.7, -19, -32].map(v => A(63.5, v)), pinta: DOZE_BAIXO }),
        DEG(A(63.5, 37.7), A(59.5, 41.7), { fora: { forma: 'elipse', a: 14.5, b: 15.8, cu: 59.5, cv: 37.7 }, normal: true, cor: VERM, cor2: VERM2, h: [1.3, 7.2], escadasEm: [32.9] }),
        CAD(A(59.5, 41.7), A(-59.5, 41.7), { fora: FE, escadasEm: [49.3, 34.3, 24, 14, 1.7, -11, -23.7, -41.3].map(u => A(u, 41.7)),
          texto: 'VILA NOVA FC', corTexto: BRANCA, textoLargura: 0.92, textoAltura: 0.8 }),
        { de: A(-59.5, 41.7), ate: A(-58, -41.7), tipo: 'vazio' },
        DEG(A(-58, -41.7), A(-8.3, -41.7), { fora: FW, h: [1.2, 5.6], escadasEm: [-46, -35, -21.7].map(u => A(u, -41.7)), grade: { f: 0.5, cor: '#f1f1ee' }, corEscada: PINT_ESC }),
        CAD(A(-8.3, -41.7), A(19.5, -41.7), { fora: FW, h: [1.2, 5.6], cor: BRANCA, cor2: '#e2e2de', pisoPintado: false, corDegrau: PINT2, escadasEm: [A(5.6, -41.7)],
          cobertura: { h: 8.2, larg: 7.6, avanco: 0.6, cai: 1.6, cor: '#9ea3a6', cor2: '#959a9d', listras: true, trelica: false, corPilar: '#eeeeea', pelaColuna: true } }),
        DEG(A(19.5, -41.7), A(59.5, -41.7), { fora: FW, h: [1.2, 5.6], escadasEm: [31.3, 42, 56.7].map(u => A(u, -41.7)), grade: { f: 0.5, cor: '#f1f1ee' }, corEscada: PINT_ESC }),
        DEG(A(59.5, -41.7), A(63.5, -37.7), { fora: { forma: 'elipse', a: 14.5, b: 12.8, cu: 59.5, cv: -37.7 }, normal: true, h: [1.2, 6.2], escadasEm: [327.2], corEscada: PINT_ESC })
      ] },
    /* a passarela azul do alto da arquibancada leste (cinza na ponta sul) */
    { dentro: FE, fora: { a: 77.3, b: 55.5, r: 17.8 }, reto: true, h: [7.6, 7.6], corredorFrente: 0,
      trechos: [
        { de: A(59.5, 53.5), ate: A(5, 53.5), tipo: 'passagem', alt: 7.6, cor: '#a9a59e' },
        { de: A(5, 53.5), ate: A(-59.5, 53.5), tipo: 'passagem', alt: 7.6, cor: AZUL },
        { de: A(-59.5, 53.5), ate: A(59.5, 53.5) + 360, tipo: 'vazio' }
      ] },
    /* o lance de cima do fundo sul (o "12"), atrás do corredor do meio */
    { dentro: { a: 74, b: 43.8, r: 0.5 }, fora: { a: 86.5, b: 56.3, r: 13 }, reto: true, h: [7, 12.6], corredorFrente: 1, corredorFundo: 1,
      trechos: [
        CAD(A(74, -39.5) - 360, A(74, 43.3), { escadasEm: [25, 15.3, 2, -11.3, -25.7].map(v => A(74, v)), pinta: DOZE_CIMA, gradeFundo: { alt: 1.4, cor: '#f1f1ee' } }),
        { de: A(74, 43.3), ate: A(74, -39.5), tipo: 'vazio' }
      ] }
  ],
  fachada: { cor: '#e9e7e1' },
  refletorTipo: 'concreto', refletores: [[-22.5, 58, 30], [19, 58, 30], [40, -56, 28]],
  blocos: [
    /* o prédio comprido do fundo norte, colado no gramado: dois andares, telhado claro, a faixa de janelas virada pro campo e,
       na ponta oeste, o prédio vermelho de telhado branco */
    { u: -64.75, v: 28, w: 6.1, d: 68, h: 8.5, cor: '#eeede8' }, { u: -61.62, v: 28, w: 0.2, d: 66, h: 1.7, y: 4.9, cor: '#4a5560' },
    { u: -64.75, v: 28, w: 6.6, d: 68.4, h: 0.4, y: 8.5, cor: '#d9dbdc' },
    { u: -64.5, v: -10.5, w: 6.5, d: 9, h: 5.2, cor: '#c8343a' }, { u: -64.5, v: -10.5, w: 7, d: 9.4, h: 0.4, y: 5.2, cor: '#eeeeea' },
    /* a marquise vermelha da frente da tribuna coberta, com o lema do clube em branco, lido do campo */
    { u: 5.6, v: -41.7, w: 27.8, d: 3.4, h: 0.35, y: 6.25, cor: '#d23a30', texto: 'O MAIOR DO CENTRO-OESTE', corTexto: '#f3f3ef', textoGiro: 180, textoLargura: 0.8, cobertura: true },
    /* o prédio escuro atrás da tribuna */
    { u: 5.6, v: -53, w: 27.8, d: 5, h: 4.5, cor: '#77797b' },
    /* a grade branca da passarela azul, no alto da arquibancada leste */
    { u: 0, v: 55.4, w: 119, d: 0.15, h: 1.1, y: 7.6, cor: '#f1f1ee' },
    /* as faixas de propaganda (genéricas) na grade de trás do lance de cima do fundo sul */
    { u: 86.4, v: 24, w: 0.12, d: 26, h: 1.1, y: 13.3, cor: '#c8343a' }, { u: 86.4, v: -14, w: 0.12, d: 30, h: 1.1, y: 13.3, cor: '#c8343a' },
    /* o galpão de telhado cinza atrás do canto sudoeste */
    { u: 85.9, v: -47.8, w: 26.2, d: 14.4, h: 6, cor: '#9b9d9c' },
    /* a torre treliçada de antena, atrás do canto sudeste (fora do terreno do estádio: não entra no sólido) — duas treliças
       em cruz, que de qualquer lado parecem a torre de barras das fotos */
    { u: 67, v: 65, w: 0.3, d: 2.2, h: 46, xis: { n: 18, esp: 0.16, cor: '#d0d3d6' }, casco: false },
    { u: 67, v: 65, w: 0.3, d: 2.2, h: 46, giro: 90, xis: { n: 18, esp: 0.16, cor: '#d0d3d6' }, casco: false }
  ],
  vista: [-87.7, 69.2, -55.1, -26.6, 7.9, -4.9, 43.3],   /* (a câmera do drone da foto de dentro, achada por 6 pontos do gramado) */
  /* OS ARREDORES (o mapa de arredores/estadio-oba.osm.mjs, baixado no meio do campo medido no satélite). O terreno do estádio
     só encosta numa rua, a Rua 256 (a leste, mão dupla com canteiro); do lado oeste vem o BOSQUE, o terreno de terra vermelha
     e árvores entre a arquibancada oeste e as ruas de serviço que saem da Rua 225 (a venda de ingressos do clube fala do
     "setor A, arquibancada com entrada pelo Bosque"). Ao sul, entre o estádio e a Av. Universitária, o terreno vazio. */
  ajusteArredores: {
    /* o mapa de perto (arredores/estadio-oba.perto.mjs, do aproximar_arredores.py sem pedaços): o mesmo mapa, com a ficha de
       cada casa da 1ª fileira pelo Street View (estadio-oba.casas.json) e as que o mapa não tem desenhadas à mão */
    perto: true,
    pisos: [
      /* o Bosque: chão de terra, andável, das ruas de serviço até o fundo da arquibancada oeste */
      { pts: [[-60, -56], [100, -56], [100, -118], [60, -124], [56, -128], [44, -140], [19, -142], [-24, -158], [-40, -150], [-62, -128], [-68, -116], [-62, -90]], cor: '#b07a55' },
      /* o pátio do canto sudeste, da Rua 256 até a escada do lance de cima do "12" */
      { pts: [[68, 44], [104, 44], [104, 84], [68, 84]], cor: '#b9b3a4' },
      /* a passagem azul entre as duas quadras, da Rua 256 até o fundo da arquibancada leste: tem 3 m (u -26 a -23), mas o
         chão vai de -28 a -20 — com 3 m o caminho do bonde (células de 1,26 m, descontada uma de cada lado) não passava, e
         a boca da fila do portão 2 (9 m de largura, inclinada pelo raio do campo) tem de abrir nela */
      { pts: [[-28, 55], [-20, 55], [-20, 82], [-28, 82]], cor: '#3f6fb8' }
    ],
    /* (o prédio branco do meio do Bosque não é chão) */
    tiras: [[[0, -70], [10, -70], [10, -85], [0, -85]]],
    /* o terreno vazio do sul, de mato ralo, sem casa */
    reservas: [[[100, -40], [185, -40], [200, -100], [212, -165], [110, -190], [100, -120]]],
    entorno: [...ENTORNO.filter(e => e !== SEDE), { tipo: 'predio', u: 5, v: -77.5, w: 10, d: 15, h: 5, cor: '#e8e8e4' },
      /* as árvores do Bosque (no satélite, mais cerradas no lado norte e junto do muro da arquibancada) */
      { tipo: 'arvores', u: -30, v: -95, w: 56, d: 70, n: 34 }, { tipo: 'arvores', u: 30, v: -80, w: 50, d: 40, n: 16 },
      { tipo: 'arvores', u: 75, v: -95, w: 45, d: 40, n: 12 },
      /* o terreno vazio do sul, de mato seco */
      { tipo: 'piso', pts: [[100, -40], [185, -40], [200, -100], [212, -165], [110, -190], [100, -120]], cor: '#a39a72', padrao: 'liso' }]
      /* (os dois prédios compridos do lado norte, brancos de faixa verde, a loja e a bilheteria vêm das casas do Street View) */
  },
  /* AS MARCAS (leitura minha: nem o clube nem o mapa dizem onde fica cada portão). Casa: 1, o Esquadrão Vilanovense, no "12",
     pelo pátio do canto sudeste (a escada em diagonal que o satélite mostra subindo até a ponta leste do lance de cima),
     chegando pela Rua 261; 2, a arquibancada leste, pela passagem azul entre as quadras, chegando pela Rua 256 desde o
     Terminal Praça da Bíblia; 3, o setor A, pelo Bosque, chegando pela Rua 225. Visitante: o lado norte da arquibancada
     oeste (a grade alta vermelha e branca da foto do gramado), também pelo Bosque, mas pela rua de serviço do lado norte. */
  marcas: { rumo: 177.2, centro: [-16.6735291, -49.2377326],
    pontos: [{ k: 'entrada', de: 'vila-nova', u: 100, v: 56 }, { k: 'entrada', de: 'vila-nova', u: -21.5, v: 62 },
             { k: 'entrada', de: 'vila-nova', u: 40, v: -72 }, { k: 'entrada', de: 'visitante', u: -38, v: -68 },
             { k: 'chegada', de: 'vila-nova', u: 67, v: 172 }, { k: 'chegada', de: 'vila-nova', u: -180, v: 91 },
             { k: 'chegada', de: 'vila-nova', u: 60, v: -200 }, { k: 'chegada', de: 'visitante', u: -88, v: -203 }],
    corte: [[-195, 175], [210, 175], [210, -210], [-195, -210]] },
  entorno: [
    ...ENTORNO,
    /* O QUARTEIRÃO E A VIZINHANÇA, lidos no satélite (28/12/2026); só na cena de dentro: na de fora entram as ruas e as casas do mapa */
    ...[
      { tipo: 'ruas', cor: '#66686b', lista: [[10, [[-220, 97.5], [116, 97.5]]], [10, [[-220, 85.5], [112, 85.5]]], [15, [[110, 92], [128, 80], [148, 62], [172, 14]]], [14, [[96, 140], [116, 110], [124, 92]]], [8, [[-54, 102], [-56, 180]]]] }, { tipo: 'grama', u: 0, v: 91.5, w: 220, d: 2.4, cor: '#9a7355' },
      { tipo: 'piso', pts: [[86, 78], [122, 74], [150, 44], [122, -20], [132, -70], [97, -96], [88, -54]], padrao: 'liso', cor: '#b0764a' }, { tipo: 'piso', pts: [[-55, -53], [90, -56], [97, -96], [94, -132], [-55, -132]], padrao: 'liso', cor: '#ad6641' }, { tipo: 'piso', pts: [[-160, -8], [-98, -8], [-98, -60], [-160, -60]], padrao: 'liso', cor: '#a08c74' },
      { tipo: 'grama', u: 95, v: 6, w: 11, d: 74, cor: '#5b7f63' }, { tipo: 'predio', u: -131.5, v: 33, w: 15, d: 78, h: 10, cor: '#a9bccb', cor2: '#c9cdd0' }, { tipo: 'predio', u: -111, v: 50, w: 13, d: 42, h: 8, cor: '#a9bccb', cor2: '#c9cdd0' },
      { tipo: 'predio', u: -138, v: -45, w: 20, d: 30, h: 5, cor: '#7f8082', cor2: '#b9b3a6' }, { tipo: 'predio', u: -124, v: -46, w: 17, d: 28, h: 5, cor: '#85868a', cor2: '#b9b3a6' }, { tipo: 'predio', u: 120, v: 27, w: 24, d: 14, h: 5, cor: '#8f8f8c', cor2: '#d0c9ba' }, { tipo: 'predio', u: 116, v: 44, w: 8, d: 9, h: 4, cor: '#e2dfd6', cor2: '#d0c9ba' }, { tipo: 'quadra', u: 139, v: -12, w: 30, d: 42, cor: '#5f6062' }, { tipo: 'quadra', u: 148, v: -56, w: 32, d: 44, cor: '#98938a' },
      { tipo: 'predio', u: 11, v: -86, w: 13, d: 22, h: 6, cor: '#dfe4e7', cor2: '#c9cdd0' }, { tipo: 'predio', u: 27, v: -70, w: 22, d: 9, h: 4, cor: '#b3aca0', cor2: '#c9c2b4' }, { tipo: 'predio', u: 80, v: -111, w: 12, d: 11, h: 5, cor: '#c98a63', cor2: '#e0d6c4' }, { tipo: 'predio', u: 78, v: -134, w: 14, d: 20, h: 6, cor: '#e3e5e4', cor2: '#d0c9ba' }, { tipo: 'predio', u: 16, v: -130, w: 38, d: 10, h: 5, cor: '#a56a4e', cor2: '#d9cfbd' },
      { tipo: 'estacionamento', u: -84, v: -112, w: 30, d: 34, cheio: 0.12, cor: '#6b6d70' }, { tipo: 'estacionamento', u: -112, v: -24, w: 18, d: 26, cheio: 0.7, cor: '#a08c74' },
      { tipo: 'casas', u: 20, v: 118, nu: 9, nv: 2, passo: 15 }, { tipo: 'casas', u: -122, v: 118, nu: 7, nv: 2, passo: 15 }, { tipo: 'casas', u: -126, v: -108, nu: 3, nv: 2, passo: 15 },
      { tipo: 'arvores', pts: [[-22, -72, 11], [-8, -66, 9], [-32, -64, 8], [-13, -88, 10], [0, -98, 9], [18, -106, 9], [28, -60, 8], [-50, -58, 6], [-36, -57, 6], [80, -66, 9], [84, -90, 9], [106, -53, 8], [38, -88, 7], [42, -99, 7], [48, -115, 8], [-30, -126, 11], [-12, -124, 9], [-48, -80, 5], [-46, -103, 5], [-88, -88, 6], [-76, -102, 8], [106, -18, 6], [142, 37, 10], [-92, 91, 9], [-135, 91, 8], [-30, 91, 7], [-2, 92, 8], [12, 91, 9], [50, 91, 8], [-64, 114, 8], [66, 100, 5], [76, 100, 5], [-24, 100, 6], [-116, 18, 6], [-150, 60, 9], [-150, 40, 9], [-150, 10, 8]] }
    ].map(e => ({ ...e, arredores: false }))
  ],
  jogo: { mandante1: [-20, 20], mandante2: [75, 105], mandante3: [300, 320], visitante: [222, 250], tunelMandante: 0, tunelVisitante: 236, folgaPM: 5,
          fracao: { mandante1: 0.72, mandante2: 0.52, mandante3: 0.6, visitante1: 0.6, visitante2: 0.65, visitante3: 0.55 },
          torcidas: { esquadrao_vilanovense: 'mandante1' } }
};
