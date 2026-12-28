/* RESSACADA (Aderbal Ramos da Silva — Avaí, Florianópolis; no jogo o Barra
   também manda aqui) — refeita pelas fotos do dono e pelo satélite
   (24/12/2026; a primeira versão, de 14/11/2026, saiu do satélite e do mapa
   de setores do sócio). O campo é norte-sul; o quadro está na posição do
   mapa do clube: o LESTE em cima, o OESTE (o Setor A) embaixo, o NORTE à
   ESQUERDA. O meio do campo e o rumo saíram das linhas do gramado no
   satélite: o centro fica 0,8 m ao norte e 2,2 m a oeste do ponto antigo e
   o campo está girado 1,75° (norte 178,25 em vez de 180).
   · O ANEL baixo de cadeira azul-clara, com as escadas amarelas, dá a volta
     no gramado. Entre a grama e a primeira fileira vem o FOSSO: o muro com o
     alambrado na beira da grama, a vala escura de 3 m e a faixa de piso na
     frente das cadeiras. As curvas são achatadas (retângulo de canto
     redondo, não meia-lua).
   · EM CIMA (leste), a COBERTA: debaixo do telhado o anel fica mais fundo e
     mais alto, em cima de pilotis, com o escudo do Avaí em cadeira branca no
     meio; atrás dele vêm os CAMAROTES, dois níveis de vidro, debaixo do
     telhado claro de beira azul com "A MAIOR E MAIS APAIXONADA TORCIDA DE
     SANTA CATARINA". As duas torres de refletor sobem do alto do lance e
     atravessam o telhado; as placas solares ficam no fundo dele. Por fora, o
     revestimento azul com faixas brancas, as janelas corridas e os pilotis.
   · EMBAIXO (oeste), o SETOR A: arquibancada reta de cadeira azul-royal,
     mais funda e mais alta que o anel, debaixo da laje clara de beira azul;
     os bancos de reserva azuis na frente e uma torre de refletor em cada
     ponta, no chão.
   · À ESQUERDA (norte) e À DIREITA (sul), as curvas descobertas, de fachada
     azul-clara; atrás da curva sul, o telão. */
import OSM from '../arredores/estadio-da-ressacada.osm.mjs';

const RAD = Math.PI / 180;
const AZ = '#4a9fdc', AZ2 = '#5cb0e8';                  /* a cadeira azul-clara do anel */
const AZA = '#2550b8', AZA2 = '#2d5cc8';                /* a azul-royal do Setor A */
const AM = '#e9c531';                                   /* a escada amarela */
const BRANCO = '#f2f4f5';
const TETO = '#cfd0cc';
const AZ_FACH = '#2f5fae', AZ_CLARO = '#74acd9';        /* o revestimento azul da coberta e do Setor A; as placas das curvas */
const VIDRO = '#3a4a58';

/* AS MEDIDAS (satélite girado pro quadro do campo, 3 px/m, ampliado 2 a 5 vezes). Atrás dos gols a beira da grama fica a 85,5 m
   do meio (86,7 no norte, 84,2 no sul) e nas laterais a 41,5 m; o fosso tem 3 m e a faixa clara da frente, 1,2 m; o fundo do
   anel fica a 100,5 m atrás dos gols e a 53,5 m nas laterais (o alto do muro aparece 1,75 m deslocado pro norte na foto do
   satélite, que é um pouco oblíqua: vale a média das duas pontas). */
const GRAMA = { a: 85.5, b: 41.5, r: 30 };              /* a beira da grama: o muro do fosso, com o alambrado */
const MURO = { a: 86.3, b: 42.3, r: 30.8 };             /* o alto do muro */
const D = { a: 89.3, b: 44.3, r: 33.8 };                /* a frente do anel, do outro lado da vala */
const F = { a: 100.5, b: 53.5, r: 43 };                 /* o fundo do anel */
/* o Setor A: a laje mede 88,5 x 24 m no satélite (de u -47,4 a 41,1; o fundo a 69,3 m do meio); o fundo do trecho tem o mesmo
   lado reto da frente (`a - r` e `b - r` iguais), então as pontas saem retas, como as da laje */
const F_A = { a: 114.3, b: 69.3, r: 58.8 };
/* A COBERTA: debaixo do telhado o anel é mais fundo e mais alto (até 68 m do meio, 12 m de altura), em cima de pilotis — por
   fora aparece o avesso dos degraus entre os pilares em V (a foto da fachada leste); nas fotos de dentro o alto dele fica uns
   2,6° acima do alto do anel do canto. Atrás, os camarotes: dois lances rasos, cada um com o vidro das salas no fundo (o de
   cima 30 cm recuado), e o prédio fino até a rua. As torres de luz sobem do alto do lance, na frente do vidro de cima (nas
   fotos de dentro o poste passa na frente dos camarotes) */
const F_E = { a: 113, b: 68, r: 57.5 };
const C1D = { a: 113.3, b: 68.3, r: 57.8 }, C1F = { a: 115.5, b: 70.5, r: 60 };
const C2D = { a: 115.8, b: 70.8, r: 60.3 }, C2F = { a: 118, b: 73, r: 62.5 };
/* o contorno por pontos (o raio de meio em meio grau até o polígono) */
const POLI = pts => ({ forma: 'raios', a: 110, b: 85, raios: Array.from({ length: 720 }, (_, i) => { const t = i * 0.5 * RAD, dx = Math.cos(t), dy = Math.sin(t); let r = 0;
  for (let k = 0; k < pts.length; k++) { const [x1, y1] = pts[k], [x2, y2] = pts[(k + 1) % pts.length], ex = x2 - x1, ey = y2 - y1, den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue;
    const q = (x1 * ey - y1 * ex) / den, w = (x1 * dy - y1 * dx) / den; if (q > 0 && w >= 0 && w <= 1) r = Math.max(r, q); }
  return r; }) });
/* O TELHADO DA COBERTA, pelo satélite: o fundo reto a 80,2 m do meio, as pontas em chanfro até 63,5 m e a beira da frente a 55 m
   no meio, cortando o canto do anel até (±73, 44,5). Ele é alto (uns 22 m) e aparece uns 4 m pro norte no satélite (a beira da
   frente sai torta em relação ao anel, que é baixo); aqui ele está centrado no anel. A altura saiu das duas fotos de frente:
   a beira fica entre 22 e 27 m (24,5 aqui), com uns 3 m de vão escuro entre o vidro de cima e a beira. */
const TETO_FRENTE = { a: 87.6, b: 55, r: 42.6 };
const TETO_FUNDO = POLI([[89, 63.5], [52.5, 80.2], [-52.5, 80.2], [-89, 63.5], [-89, -20], [89, -20]]);

const ANEL = { cor: AZ, cor2: AZ2, padrao: 'mosaico', mistura: 0.35, corredor: 18, corEscada: AM, vomitorios: false, paredeAtras: true, corFachada: AZ_CLARO };
/* o escudo do Avaí em cadeira branca, no bloco do meio da coberta (as fotos de frente do dono): a borda, a faixa de cima e as
   listras em pé, a ponta embaixo */
const ESCUDO = (x, y) => {
  const X = (x - 0.5) / 0.3;
  if (Math.abs(X) > 1.1 || y < 0.2 || y > 0.98) return null;
  const meia = y >= 0.47 ? 1 : Math.max(0, (y - 0.22) / 0.25);
  if (Math.abs(X) > meia + 0.06) return null;
  if (Math.abs(X) > meia - 0.12 || y > 0.87) return BRANCO;
  return Math.floor((X + 1) * 3.5) % 2 ? BRANCO : null;
};
const COBERTA = { ...ANEL, fora: F_E, h: [1.5, 12], escadaNaBorda: true, parapeito: 1.1, corFachada: AZ_FACH };
const CAMAROTE = { cor: '#3f78c8', cor2: '#3a6fb8', padrao: 'mosaico', mistura: 0.3, corredor: 0, vomitorios: false, paredeAtras: true, parapeito: 2.6,
  corFachada: VIDRO, corLado: '#dfe2e2', encostoEmPe: true, montantes: { cada: 3, cor: '#e8ecee' }, corMureta: '#e9ebe8' };

/* o entorno da cena de dentro: as ruas e as casas do mapa (o que cai no terreno do estádio fica de fora) */
const retanguloDe = pts => { let l0 = 0, g = 0;
  for (let i = 0; i < pts.length - 1; i++) { const dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1], l = Math.hypot(dx, dy); if (l > l0) { l0 = l; g = Math.atan2(dy, dx); } }
  const c = Math.cos(g), s = Math.sin(g); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const [u, v] of pts) { const x = u * c + v * s, y = -u * s + v * c; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const xm = (x0 + x1) / 2, ym = (y0 + y1) / 2; return [xm * c - ym * s, xm * s + ym * c, x1 - x0, y1 - y0, g / RAD]; };
const RUAS = OSM.ruas.filter(r => r.tipo !== 'footway').map(r => [r.larg, r.pts]);
const PREDIOS = OSM.predios.map(p => [retanguloDe(p.pts), p]).filter(([c]) => !(Math.abs(c[0]) < 112 && Math.abs(c[1]) < 84))
  .map(([c, p]) => [...c.map(x => Math.round(x * 10) / 10), parseFloat(p.altura) || (parseFloat(p.andares) ? parseFloat(p.andares) * 3 : (p.tipo === 'house' ? 5 : 7))]);

export default {
  id: 'estadio-da-ressacada', nome: 'Ressacada', clubes: ['avai', 'barra'], norte: 178.25, vazado: 0.4, folga: 22,
  corEscada: AM,
  chao: { cor: '#9a968c' },
  campo: { corMargem: '#55995a' },
  corMureta: '#dfe4e6',
  aneis: [
    /* o MURO do fosso, de volta inteira (vem primeiro: o alambrado nasce na beira dele) */
    { dentro: GRAMA, fora: MURO, h: [0.04, 0.08], fileiras: 1, corredorFrente: 0,
      trechos: [{ de: 0, ate: 360, cor: '#dfe4e6', cor2: '#dfe4e6', padrao: 'mosaico', mistura: 0, semCadeiras: true, espelhoPintado: true, corredor: 0, vomitorios: false, paredeAtras: false }] },
    /* a grama em volta do campo, como anel (no chão da cena de fora a margem do campo brigava com o calçadão) */
    { dentro: { a: 54.5, b: 36, r: 0.5 }, fora: GRAMA, h: [0.08, 0.08], fileiras: 2, corredorFrente: 0, trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#55995a' }] },
    /* a VALA: escura em volta; na frente do Setor A é piso claro (a faixa dos bancos de reserva) */
    { dentro: MURO, fora: D, h: [0.05, 0.05], fileiras: 2, corredorFrente: 0, trechos: [
      { de: -47.15, ate: 223.1, tipo: 'passagem', cor: '#4a4f52' }, { de: 223.1, ate: 312.85, tipo: 'passagem', cor: '#b8b5ad' }] },
    /* O ANEL, com o Setor A no mesmo lance (reto: os ângulos valem na beira de dentro; as pontas do Setor A caem em u -47,4 e
       41,1, as da laje) */
    { dentro: D, fora: F, reto: true, h: [1.5, 7.5], fileiras: 13, corredorFrente: 1.2, trechos: [
      { de: -47.15, ate: 35, ...ANEL },
      /* debaixo da coberta, o lance fundo: três trechos, pra escada cair dos dois lados do bloco do escudo (24 m de largura) */
      { de: 35, ate: 74.8, ...COBERTA, corredor: 13 },
      { de: 74.8, ate: 105.2, ...COBERTA, corredor: 0, pinta: ESCUDO },
      { de: 105.2, ate: 145, ...COBERTA, corredor: 13 },
      { de: 145, ate: 223.1, ...ANEL },
      /* o SETOR A: 24 m de fundura, até 14 m de altura, com as bocas no meio do lance */
      { de: 223.1, ate: 312.85, fora: F_A, h: [1.5, 14], cor: AZA, cor2: AZA2, padrao: 'mosaico', mistura: 0.25, corredor: 14, corEscada: AM, escadaNaBorda: true,
        vomitorios: { f: 0.42, cada: 2 }, paredeAtras: true, corFachada: AZ_FACH } ] },
    /* OS CAMAROTES DA COBERTA, dois níveis (cada lance a mais é um anel, vazio no resto da volta) */
    { dentro: C1D, fora: C1F, h: [13, 13.6], fileiras: 2, corredorFrente: 0, trechos: [
      { de: -225, ate: 45, tipo: 'vazio' }, { de: 45, ate: 135, ...CAMAROTE }] },
    { dentro: C2D, fora: C2F, h: [16.8, 17.4], fileiras: 2, corredorFrente: 0, trechos: [
      { de: -225, ate: 45, tipo: 'vazio' }, { de: 45, ate: 135, ...CAMAROTE, corMureta: '#f1f2f0' }] }
  ],
  /* o telhado da coberta, inteiro, de 23,5 m no fundo a 24,5 m na beira da frente */
  coberturasAnel: [{ dentro: TETO_FRENTE, fora: TETO_FUNDO, normal: true, de: 31.4, ate: 148.6, n: 36, h: 23.5, cai: -1, cor: TETO, cor2: '#c5c6c2',
    corNervura: '#a9aba8', beiral: [0.5, 1.6], corBeiral: AZ_FACH }],
  fachada: { cor: AZ_FACH },
  /* as torres: as do leste nascem no alto do lance da coberta e atravessam o telhado (no satélite, a sombra começa no telhado a
     72 m do meio, 4 m pro norte do lugar de verdade) e sobem até uns 56 m (nas fotos, mais de uma vez a altura do prédio acima
     do telhado); as do Setor A nascem no chão, logo depois das pontas da laje */
  refletores: [[-47.5, 72, 56, 12], [45, 72, 56, 12], [-52, -56.2, 50], [44.5, -59.2, 50]],
  blocos: [
    /* a LAJE do Setor A (88,5 x 24 m, a 20 m), a beira azul e o vidro das cabines no fundo */
    { u: -3.15, v: -57.3, w: 88.5, d: 24, h: 0.6, y: 20, cor: TETO, cobertura: true },
    { u: -3.15, v: -45.2, w: 88.5, d: 0.4, h: 1.5, y: 19.1, cor: AZ_FACH, cobertura: true },
    { u: -3.15, v: -68.9, w: 86, d: 0.3, h: 2.4, y: 15.2, cor: VIDRO },
    /* os bancos de reserva (azuis, de teto claro) e a cabine do quarto árbitro no meio */
    { u: -11.5, v: -40.75, w: 11, d: 2, h: 2, cor: '#244fae' }, { u: 12.3, v: -40.75, w: 13, d: 2, h: 2, cor: '#244fae' },
    { u: -3, v: -40.9, w: 2.5, d: 1.5, h: 2.2, cor: '#2c63c4' },
    /* O PRÉDIO DOS CAMAROTES, debaixo do telhado: o corpo azul do vidro de cima até o fundo (80,2 m), em cima dos pilotis */
    { u: 0, v: 76.6, w: 105, d: 7.2, h: 12, y: 8.5, cor: AZ_FACH },
    /* a fachada do leste: as faixas de placa branca, as três janelas corridas e os pilares brancos do térreo */
    ...[-37.5, -12.5, 12.5, 37.5].map(u => ({ u, v: 80.4, w: 11, d: 0.4, h: 12, y: 8.5, cor: '#eef0ee' })),
    ...[10.6, 14.1, 17.6].map(y => ({ u: 0, v: 80.7, w: 102, d: 0.3, h: 1.3, y, cor: VIDRO })),
    ...[-50, -40, -30, -20, -10, 0, 10, 20, 30, 40, 50].map(u => ({ u, v: 79.4, w: 0.9, d: 0.9, h: 8.5, cor: '#eef0ee' })),
    /* a beira azul do telhado com a frase, de frente pro campo */
    { u: 0, v: 54.6, w: 0.3, d: 92, h: 1.4, y: 23, giro: -90, cor: AZ_FACH, texto: 'A MAIOR E MAIS APAIXONADA TORCIDA DE SANTA CATARINA', corTexto: '#ffffff', textoFace: true, cobertura: true },
    /* as placas solares do telhado: a fileira do fundo e as do chanfro norte */
    { u: -1, v: 76.6, w: 46, d: 3.6, h: 0.3, y: 23.55, cor: '#3d4b63', cobertura: true },
    { u: -74, v: 71.5, w: 18, d: 4, h: 0.3, y: 23.6, giro: 24.6, cor: '#3d4b63', cobertura: true },
    /* o TELÃO atrás da curva sul, em dois postes, de frente pro campo */
    { u: 104, v: -7, w: 0.8, d: 14, h: 6.5, y: 9, cor: '#1e2328' },
    { u: 104.6, v: -12, w: 0.6, d: 0.6, h: 9, cor: '#9aa0a4' }, { u: 104.6, v: -2, w: 0.6, d: 0.6, h: 9, cor: '#9aa0a4' }
  ],
  /* a câmera da foto do dono tirada da frente do Setor A, olhando a coberta */
  vista: [-4, 7, -52, 2, 9, 60, 40],
  entorno: [{ tipo: 'ruas', lista: RUAS }, { tipo: 'predios', lista: PREDIOS }],
  /* a torcida da casa na curva norte e a visitante na curva sul (as duas escolhas minhas, sem fonte); os outros bondes da
     casa no anel do leste e no Setor A */
  jogo: { mandante1: [164, 196], mandante2: [76, 104], mandante3: [252, 286], visitante: [-16, 16], tunelMandante: 180, tunelVisitante: 0, folgaPM: 5,
          torcidas: { mancha_azul: 'mandante1', jovem_barra: 'mandante1' } },
  /* OS ARREDORES (24/12/2026): as marcas no formato da prancheta do dono (arredores_marcas.mjs), no quadro da ficha. O terreno
     do estádio é murado e fica entre a Rua João Sallum (em cima, colada na coberta), a Rua Galvão (atrás da curva sul) e a Rua
     Saul Oliveira (atrás do Setor A e da curva norte); o portão do mapa fica no canto noroeste, onde a Saul Oliveira chega ao
     estacionamento dos ônibus. Do clube só se acha que a visitante entra pelo Portão 9, no Setor F; onde ele fica não se acha.
     As entradas são leitura minha, pela torcida de cada setor do `jogo` e pelo que o satélite e o mapa mostram (as faixas de
     pedestre e os pontos de ônibus das três ruas): o 1º escalão da casa vem pela Saul Oliveira e entra pelo fundo da curva
     norte, pelo portão do estacionamento; o 2º vem pela Celso Martins da Silveira e entra pela fachada da coberta, na João
     Sallum; o 3º vem pela Tenente Calandrini e entra pelo pátio atrás do Setor A; a visitante vem pela Rua Galvão e entra
     pelo fundo da curva sul, do lado das três faixas de pedestre da Galvão. O Barra, quando manda aqui, usa as mesmas
     marcas (os dois clubes ocupam a curva norte). O corte pega o terreno inteiro e a primeira fileira de quadras em volta. */
  marcas: {
    rumo: 178.25, centro: [-27.666603, -48.531664],
    pontos: [
      { k: 'entrada', de: 'avai', u: -105, v: -6, nota: 'Fundo da curva norte, pelo estacionamento dos ônibus (1º escalão)' },
      { k: 'entrada', de: 'avai', u: -8, v: 83, nota: 'Fachada da coberta, na Rua João Sallum (2º escalão)' },
      { k: 'entrada', de: 'avai', u: -12, v: -73, nota: 'Pátio atrás do Setor A (3º escalão)' },
      { k: 'entrada', de: 'visitante', u: 103, v: -20, nota: 'Fundo da curva sul, pela Rua Galvão' },
      { k: 'chegada', de: 'avai', u: -220, v: 18.7, nota: 'Rua Saul Oliveira, do noroeste' },
      { k: 'chegada', de: 'avai', u: -66.7, v: 155, nota: 'Rua Celso Martins da Silveira' },
      { k: 'chegada', de: 'avai', u: -124.9, v: -175, nota: 'Rua Tenente Calandrini' },
      { k: 'chegada', de: 'visitante', u: 184.2, v: -175, nota: 'Rua Galvão, do sul' },
      { k: 'chegada', de: 'visitante', u: 215, v: 13.7, nota: 'Rua Adílio Maria Firmínio' }
    ],
    corte: [[-230, 165], [225, 165], [225, -185], [-230, -185]]
  }
};
