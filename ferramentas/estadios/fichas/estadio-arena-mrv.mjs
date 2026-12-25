/* ARENA MRV (Atlético Mineiro, Belo Horizonte, bairro Califórnia) — refeita pelas fotos do dono e pelo satélite (24/12/2026);
   a primeira versão (15/11/2026) tinha saído só do satélite e da lista de setores. O meio do campo foi tirado do círculo
   central. O campo corre de sul-sudoeste a norte-nordeste; no quadro o OESTE fica em cima e o NORTE à direita.
   O que as fotos e o satélite mostraram (as medidas, em DECISOES):
   · O TELHADO: 64 listras brancas e cinzas, desenhadas por regra — 11 faixas paralelas de 10,3 m em cada lateral, 7 de
     10,6 m em cada fundo e um leque de 7 gomos em cada canto, com o centro no canto (±56,6; ±37,1). A listra do meio de cada
     lateral e de cada fundo é cinza; a do meio de cada canto é branca (a do escudo, na fachada). Em volta da abertura
     (127 x 92 m, de cantos quase vivos) corre a faixa clara de policarbonato, de 10,6 m, com a passarela branca dos
     refletores na beira, a 46 m do gramado (as duas fotos de dentro com a câmera calibrada põem a beira de baixo da
     passarela e a fila de refletores a 46 m); por baixo, o forro escuro com uma treliça em cada divisa de listra.
   · A FACHADA: as listras descem do telhado num ombro redondo e caem em pé até o deque. As brancas chegam ao chão; as cinzas
     param a 15 m, e debaixo delas ficam as entradas de vidro escuro (os xis de aço da frente delas não entraram). O escudo
     do clube, com a estrela dourada em cima, na listra branca do meio de cada canto (o do canto sul-sudeste é o que o
     satélite mostra de lado, parecendo pintado no telhado).
   · TRÊS NÍVEIS: o de baixo, sem boca (entra-se pela circulação atrás dele); o intermediário, com três fileiras de cadeira na
     frente dos camarotes de vidro; o de cima, o maior, com as caixas das bocas encostadas na frente do lance, no meio de um
     bloco de cadeiras sim e outro não.
   · AS CADEIRAS: mosaico de branco, cinza-claro, cinza-escuro e um pouco de dourado (o lance de baixo mais claro; no de
     cima o escuro aumenta pro fundo). No lance de cima do canto sul-sudeste, o monograma CAM em cadeiras pretas e, no
     fundo sul inteiro, as listras pretas e cinza-claras. Todo setor tem cadeira, inclusive o lance de baixo do fundo sul.
   · OS TELÕES: um debaixo da faixa clara sobre o fundo sul, do lado oeste; o outro no fundo norte, perto do meio.
   · Em volta: o deque de 8 m em volta da fachada, com o parapeito branco; a esplanada e o prédio comprido a oeste, a mata
     a noroeste, as ruas Margarida Assis Fonseca a leste e Evangelina Prates ao sul, a via marginal a sudoeste. Na cena dos
     arredores, os taludes de grama e as palmeiras, sem casa inventada onde o satélite não tem casa (`ajusteArredores`).
   AS TORCIDAS: pelas marcas do dono (a primeira torcida da casa entra pelo fundo norte; a visitante, pelo canto sul-sudeste). */
const RAD = Math.PI / 180;

/* ---- AS ARQUIBANCADAS: os contornos, concêntricos (a - r = 49, b - r = 28,5 em todos): a beira do lance de baixo, o fim
   dele, a circulação, as cadeiras do intermediário, os camarotes, o fim do lance de cima e o corredor do alto ---- */
const C = d => ({ a: 63 + d, b: 42.5 + d, r: 14 + d });
const I = C(0), L = C(16), L2 = C(19), K2 = C(22), K = C(25), F = C(45), TOPO = C(49);

/* AS CADEIRAS (as fotos de dentro de 2023 e 2024): as quatro cores do mosaico e o preto do monograma */
const BRANCA = '#e2e2dc', CLARA = '#b5b7b4', ESCURA = '#64676c', OURO = '#c9a441', PRETA = '#1f2023';
/* sorteia a cor pela tabela [[cor, chance], ...] */
const sorteio = (tab, q) => { for (const [c, p] of tab) { if (q < p) return c; q -= p; } return tab[tab.length - 1][0]; };
/* o lance de baixo: mais claro */
const MOSAICO_BAIXO = (x, y, rnd) => sorteio([[OURO, 0.1], [ESCURA, 0.12], [CLARA, 0.33], [BRANCA, 1]], rnd());
/* o intermediário e o de cima: o escuro aumenta da frente pro fundo (a foto do gramado da lateral leste) */
const MOSAICO_CIMA = (x, y, rnd) => sorteio([[OURO, 0.09], [ESCURA, 0.16 + 0.24 * y], [CLARA, 0.3], [BRANCA, 1]], rnd());
/* AS ESCADAS E AS BOCAS DO LANCE DE CIMA (a foto do gramado da lateral leste): uma escada a cada 13,9 m, medidos na beira
   de dentro do lance (40 blocos na volta); a caixa da boca fica no meio de um bloco sim e outro não, começando pelo do meio
   de cada fundo e de cada lateral */
const PERIM = 2 * (2 * 49) + 2 * (2 * 28.5) + 2 * Math.PI * 39, PASSO = PERIM / 40;
const naBeira = t => { /* o ponto a `t` metros pela beira de dentro do lance de cima (K), do meio do fundo +u, no sentido anti-horário */
  const segs = [[28.5, s => [88, s]], [39 * Math.PI / 2, s => [49 + 39 * Math.cos(s / 39), 28.5 + 39 * Math.sin(s / 39)]], [98, s => [49 - s, 67.5]],
    [39 * Math.PI / 2, s => [-49 - 39 * Math.sin(s / 39), 28.5 + 39 * Math.cos(s / 39)]], [57, s => [-88, 28.5 - s]],
    [39 * Math.PI / 2, s => [-49 - 39 * Math.cos(s / 39), -28.5 - 39 * Math.sin(s / 39)]], [98, s => [-49 + s, -67.5]],
    [39 * Math.PI / 2, s => [49 + 39 * Math.sin(s / 39), -28.5 - 39 * Math.cos(s / 39)]], [28.5, s => [88, -28.5 + s]]];
  t = ((t % PERIM) + PERIM) % PERIM; for (const [l, f] of segs) { if (t <= l) return f(t); t -= l; } return [88, 0]; };
const angDe = ([u, v]) => Math.round(((Math.atan2(v, u) / RAD) + 360) % 360 * 100) / 100;
const ESCADAS = Array.from({ length: 40 }, (_, k) => angDe(naBeira((k + 0.5) * PASSO)));
const BOCAS = Array.from({ length: 20 }, (_, k) => angDe(naBeira(2 * k * PASSO)));
/* O FUNDO SUL DO LANCE DE CIMA: o desenho em cadeiras, achado pondo nas duas fotos de dentro a câmera calibrada pelas linhas
   do gramado (o erro ficou em 1,6 px). Pela beira de dentro do lance (`t`, em metros, como em `naBeira`: o fundo sul vai de
   249 a 306 e o canto sul-sudeste de 306 a 367, com a diagonal em 337):
   · O MONOGRAMA ocupa o canto sul-sudeste, da ponta do fundo (t 303,5) até um pouco depois da diagonal (t 339), de 6% a 90%
     da rampa: a oval de contorno grosso, o C de dentro (a segunda linha do lado esquerdo) e o A e o M em traços, em preto
     sobre o fundo cinza-claro (uns 43 m de largura no meio do lance, 23 m de rampa);
   · AS LISTRAS pretas e cinza-claras, de 3,5 m, no rumo das escadas, correm o fundo inteiro, do monograma até o canto
     oeste; antes do monograma (do lado da lateral leste), o fundo cinza-claro.
   O trecho vai de escada a escada (t 242,8 a 353,9); `x` vai da esquerda pra direita de quem olha do campo, `y` da frente
   ao fundo, e as colunas têm a mesma largura na beira de dentro. */
const SUL = { t0: 17.5 * PASSO, t1: 25.5 * PASSO };
const MONO = { t0: 303.5, t1: 339, y: 0.48, A: 21, B: 11.3, fy: 0.42 };
const TRACOS = [[[-7, -6.5], [-1, 6.5]], [[-1, 6.5], [5, -6.5]], [[-4.2, -1], [2.2, -1]],
  [[6.5, -6.5], [8, 6]], [[8, 6], [11, -3]], [[11, -3], [14.2, 6]], [[14.2, 6], [15.6, -5.5]]];
const dSeg = (x, y, [[ax, ay], [bx, by]]) => { const dx = bx - ax, dy = by - ay, t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
  return Math.hypot(x - ax - dx * t, y - ay - dy * t); };
/* (a distância, com sinal, até a oval de semieixos a e b) */
const dOval = (x, y, a, b) => { const p = Math.hypot(x / a, y / b), g = Math.hypot(x / (a * a), y / (b * b)) / (p || 1); return (p - 1) / (g || 1); };
const FUNDO_SUL = (x, y, rnd) => {
  const t = SUL.t0 + (1 - x) * (SUL.t1 - SUL.t0);
  if (t < MONO.t0) return Math.floor((MONO.t0 - t) / 3.5) % 2 ? CLARA : PRETA;
  if (t <= MONO.t1) { const X = ((MONO.t0 + MONO.t1) / 2 - t) / ((MONO.t1 - MONO.t0) / 2) * MONO.A, Y = (y - MONO.y) / MONO.fy * MONO.B, d = dOval(X, Y, MONO.A, MONO.B);
    const preto = (d <= 0 && d > -2.3) || (X < -6 && (q => q <= 0 && q > -2)(dOval(X, Y, MONO.A - 4.4, MONO.B - 4.4))) || (d < -2.3 && TRACOS.some(s => dSeg(X, Y, s) < 1.05));
    if (preto) return PRETA; }
  return rnd() < 0.15 ? BRANCA : CLARA; };
const SUL0 = angDe(naBeira(SUL.t0)), SUL1 = angDe(naBeira(SUL.t1));

/* ---- O TELHADO E A FACHADA: as listras. Os contornos são todos concêntricos com o canto (±56,6; ±37,1): `CT(d)` é o
   contorno a `d` metros do centro do canto ---- */
const CU = 56.6, CV = 37.1;
const CT = d => ({ a: CU + d, b: CV + d, r: d });
/* as 65 divisas das 64 listras num contorno `c` (a 0 é a beira de baixo da listra do meio do fundo +u), em graus vistos do
   meio do campo — os `angulos` do anel, com `normal: true` (a divisa sai perpendicular à beira de dentro) */
const LISTRAS = c => { const LE = 2 * CV / 7, LL = 2 * CU / 11, DG = 90 / 7, r = c.r, angs = [];
  const pt = k => k <= 4 ? [c.a, -LE / 2 + LE * k]
    : k <= 11 ? [CU + r * Math.cos((k - 4) * DG * RAD), CV + r * Math.sin((k - 4) * DG * RAD)]
    : k <= 22 ? [CU - LL * (k - 11), c.b]
    : k <= 29 ? [-CU + r * Math.cos((90 + (k - 22) * DG) * RAD), CV + r * Math.sin((90 + (k - 22) * DG) * RAD)]
    : k <= 36 ? [-c.a, CV - LE * (k - 29)]
    : k <= 43 ? [-CU + r * Math.cos((180 + (k - 36) * DG) * RAD), -CV + r * Math.sin((180 + (k - 36) * DG) * RAD)]
    : k <= 54 ? [-CU + LL * (k - 43), -c.b]
    : k <= 61 ? [CU + r * Math.cos((270 + (k - 54) * DG) * RAD), -CV + r * Math.sin((270 + (k - 54) * DG) * RAD)]
    : [c.a, -CV + LE * (k - 61)];
  for (let k = 0; k <= 64; k++) { const [u, v] = pt(k); let a = Math.atan2(v, u) / RAD; while (angs.length && a <= angs[angs.length - 1]) a += 360; angs.push(+a.toFixed(4)); }
  return angs; };
/* a abertura (de cantos quase vivos), a beira da faixa clara, o fim das cadeiras por cima (dali pra fora o telhado sai
   inteiro na vista de cima), os dois pontos do ombro, a beira de fora (a fachada, 239 x 200 m) e o pé da fachada */
const ABERTURA = { a: 63.5, b: 46, r: 4 }, FAIXA = CT(18.4), TOPO2 = CT(55.4), OMBRO1 = CT(59.15), OMBRO2 = CT(61.9), BEIRA = CT(62.9), BEIRA_D = CT(62.85), PE = CT(61.9);
/* o deque em volta da fachada (8 m) e o parapeito branco da beira dele */
const DECK = CT(71);
const BRANCO = '#ecebe6', CINZA = '#a3a19b', VIDRO = '#2b2f34';
const TELHA = { cor: CINZA, cor2: BRANCO, nervuras: false, normal: true, beiral: [0, 0] };
const LISTRADO = (fora, dentro, h, cai, mais = {}) => ({ fora, dentro, angulos: LISTRAS(dentro), ...TELHA, h, cai, ...mais });

/* o parapeito: um bloco fino em cada trecho (o ajudante da ficha do Bezerrão) */
const MURO = (pts, h = 1.2, cor = '#e6e5e0') => pts.slice(1).map((b, i) => { const a = pts[i], du = b[0] - a[0], dv = b[1] - a[1];
  return { u: (a[0] + b[0]) / 2, v: (a[1] + b[1]) / 2, w: Math.hypot(du, dv) + 0.3, d: 0.35, h, cor, giro: Math.atan2(dv, du) / RAD, arredores: false }; });
/* os pontos de um contorno `CT` entre duas divisas de listra (k0 a k1, no sentido anti-horário, de meia em meia listra) */
const PELA_BEIRA = (c, k0, k1) => { const A = LISTRAS(c), ang = k => { const q = Math.floor(k / 64), j = k - 64 * q, i = Math.floor(j), f = j - i;
    return A[i] + (i < 64 ? (A[i + 1] - A[i]) * f : 0) + 360 * q; }, out = [];
  for (let k = k0; k <= k1 + 1e-9; k += 0.5) { const a = ang(k), r = raio(a, c); out.push([+(Math.cos(a * RAD) * r).toFixed(2), +(Math.sin(a * RAD) * r).toFixed(2)]); }
  return out; };
function raio(ang, c) { const dx = Math.abs(Math.cos(ang * RAD)), dy = Math.abs(Math.sin(ang * RAD));
  if (dx > 1e-9 && c.a / dx * dy <= c.b - c.r + 1e-9) return c.a / dx; if (dy > 1e-9 && c.b / dy * dx <= c.a - c.r + 1e-9) return c.b / dy;
  const cx = c.a - c.r, cy = c.b - c.r, dc = dx * cx + dy * cy, cc = cx * cx + cy * cy - c.r * c.r; return dc + Math.sqrt(Math.max(0, dc * dc - cc)); }
/* o contorno inteiro, de grau em grau (o sólido dos arredores e o furo do gramado em volta) */
const VOLTA = c => Array.from({ length: 120 }, (_, i) => { const a = i * 3, r = raio(a, c); return [+(Math.cos(a * RAD) * r).toFixed(2), +(Math.sin(a * RAD) * r).toFixed(2)]; });

/* OS ESCUDOS DA FACHADA: na listra branca do meio de cada canto, de 14,5 a 22 m, com a estrela dourada em cima */
const ESCUDOS = [45, 135, 225, 315].flatMap(g => { const cu = Math.sign(Math.cos(g * RAD)) * CU, cv = Math.sign(Math.sin(g * RAD)) * CV, r = 62.5 + 0.25;
  const u = +(cu + Math.cos(g * RAD) * r).toFixed(2), v = +(cv + Math.sin(g * RAD) * r).toFixed(2), r2 = 62.5 + 0.3;
  return [{ u, v, w: 0.5, d: 7.3, h: 8.5, y: 16.5, cor: '#1c1d20', giro: g, texto: 'CAM', corTexto: '#f4f4f0', textoFace: true, textoMeio: 0.22, textoAltura: 0.17, textoLargura: 0.7 },
    { u, v, w: 0.5, d: 3.6, h: 1.8, y: 14.7, cor: '#1c1d20', giro: g },
    { u: +(cu + Math.cos(g * RAD) * r2).toFixed(2), v: +(cv + Math.sin(g * RAD) * r2).toFixed(2), w: 0.5, d: 2, h: 2, y: 26.4, cor: '#d4a62a', giro: g + 45 }]; });

/* ---- EM VOLTA (nas duas cenas) ---- */
/* o gramado dos taludes em volta do deque (a esplanada e a mata por cima) */
const GRAMADO = { tipo: 'piso', pts: [[-146, -119], [140, -119], [140, 120], [-146, 120]], furo: VOLTA(DECK), cor: '#6f8f55', cor2: '#678750', padrao: 'liso', y: 0.06 };
/* as palmeiras debaixo da beira do deque, do lado sul-sudoeste */
const PALMEIRAS = { tipo: 'palmeiras', pts: [-84, -72, -60, -48, -36, -24, -12, 0, 12, 24, 36, 48, 60, 72].map(v => [-136, v]), h: 9 };

export default {
  id: 'estadio-arena-mrv', alambrado: false, muro: false, nome: 'Arena MRV', clubes: ['atletico-mineiro'], norte: 33.2, vazado: 0.22, folga: 26,
  chao: { cor: '#8b877e', esplanada: DECK, corEsplanada: '#c9c4b8' },
  campo: { corMargem: '#4f9353' },
  /* (a frente do lance de baixo e a do intermediário: as placas escuras) */
  corMureta: '#2d3035',
  aneis: [
    /* O LANCE DE BAIXO, sem boca; o do fundo sul também com cadeira */
    { dentro: I, fora: L, reto: true, h: [1.4, 10], fileiras: 19, vomitorios: false,
      trechos: [
        { de: -152, ate: 152, cor: BRANCA, pinta: MOSAICO_BAIXO, corredor: 14 },
        { de: 152, ate: 208, cor: BRANCA, pinta: MOSAICO_BAIXO, corredor: 18 }] },
    /* a circulação atrás dele, por onde se entra */
    { dentro: L, fora: L2, reto: true, h: [10.4, 10.4], fileiras: 2, corredorFrente: 0,
      trechos: [{ de: 0, ate: 360, tipo: 'passagem', alt: 10.4, cor: '#c9c7bf' }] },
    /* O INTERMEDIÁRIO: três fileiras de cadeira e, atrás, os camarotes de vidro */
    { dentro: L2, fora: K2, reto: true, h: [11, 12.8], fileiras: 3, corredorFrente: 0, vomitorios: false,
      trechos: [{ de: 0, ate: 360, cor: BRANCA, pinta: MOSAICO_CIMA, corredor: 10 }] },
    { dentro: K2, fora: K, reto: true, h: [13.2, 14.6], fileiras: 2, corredorFrente: 0, vomitorios: false, semCadeiras: true, passoFileira: 2, corMureta: '#3a3f45',
      trechos: [{ de: 0, ate: 360, cor: '#2b3036', cor2: '#363c43', padrao: 'mosaico', mistura: 0.3, corredor: 0 }] },
    /* O LANCE DE CIMA, o maior: as caixas das bocas na frente, no meio de um bloco sim e outro não; o desenho do fundo sul */
    { dentro: K, fora: F, reto: true, h: [16, 34], fileiras: 23, corredorFrente: 1.4, corMureta: '#d6d6d1', escadasEm: ESCADAS,
      trechos: [
        { de: SUL1 - 360, ate: SUL0, cor: BRANCA, pinta: MOSAICO_CIMA, corredor: 14, vomitorios: { f: 0, angulos: BOCAS, larg: 5, fundo: 5.6 }, paredeAtras: true, corFachada: '#55585d' },
        { de: SUL0, ate: SUL1, cor: CLARA, pinta: FUNDO_SUL, corredor: 14, vomitorios: { f: 0, angulos: BOCAS, larg: 5, fundo: 5.6 }, paredeAtras: true, corFachada: '#55585d' }] },
    /* o corredor do alto */
    { dentro: F, fora: TOPO, reto: true, trechos: [{ de: 0, ate: 360, tipo: 'passagem', alt: 34, cor: '#c9c7bf' }] }
  ],
  coberturasAnel: [
    /* a faixa clara em volta da abertura (clara por cima; de baixo, escura como o resto do forro nas fotos de dentro), as
       treliças brancas e, na beira, a passarela branca dos refletores, de 3,5 m, com a fila de refletores embaixo dela. AS
       ALTURAS: as duas fotos de dentro com a câmera calibrada pelas linhas do gramado (erro de 1,6 px) põem a beira de baixo
       da passarela a 46 m; o resto do perfil (o ombro, a fachada, o vidro) subiu na mesma proporção (x 1,136) que a primeira
       medida, que tinha saído do deslocamento do telhado no satélite com a beira a 40,5 m */
    { fora: FAIXA, dentro: ABERTURA, n: 64, h: 45.5, cai: -0.5, cor: '#c8cbca', nervuras: false, beiral: [0, 1.4], corBeiral: '#e9eae8',
      corBaixo: '#4a4e54', trelicasBaixo: { alt: 2.2, cor: '#e2e4e4', cada: 1, zigue: true, corda: 0.25 },
      trelicaBorda: { f: 0, alt: 3.5, cor: '#eceeee' }, aneis: [{ f: 0.02, larg: 0.9, cor: '#fbf4dc', dh: -0.6 }] },
    /* o telhado listrado, transparente por cima das cadeiras, com o forro escuro e as treliças */
    LISTRADO(TOPO2, FAIXA, 43.6, -1.9, { corBaixo: '#464a50', trelicasBaixo: { alt: 3.2, cor: '#8d939a', cada: 1, zigue: true, voltas: [0, 0.42, 0.78], corda: 0.3 } }),
    /* o fundo escuro entre a última fileira e o telhado, atrás do corredor do alto (nas fotos de dentro, por cima das
       cadeiras só se vê o escuro do forro e das treliças; sem ele, a face de dentro do ombro listrado aparecia) */
    { fora: C(49.1), dentro: TOPO, n: 64, h: 43.3, cai: 9.3, cor: '#3b3f44', nervuras: false, beiral: [0, 0] },
    /* o ombro redondo e a fachada em pé, inteiros na vista de cima */
    LISTRADO(OMBRO1, TOPO2, 41.9, -1.7, { opaca: true }),
    LISTRADO(OMBRO2, OMBRO1, 37.2, -4.7, { opaca: true }),
    LISTRADO(BEIRA, OMBRO2, 30.7, -6.5, { opaca: true }),
    LISTRADO(BEIRA, BEIRA_D, 30.7, 15.9, { opaca: true }),
    /* o térreo: as listras brancas até o chão, o vidro escuro das entradas debaixo das cinzas (o pé recua 1 m) */
    LISTRADO(BEIRA, PE, 14.8, 14.8, { opaca: true, cor: VIDRO })
  ],
  fachada: { cor: '#3b3e43' },
  blocos: [
    /* OS DOIS TELÕES, pendurados debaixo da faixa clara, de frente pro campo (14 x 8,2 m, de 30,8 a 39 m de altura): o do
       fundo sul de v 7 a 21, com os quatro cantos dele na foto de dentro de 2024 levados pela câmera calibrada até o plano
       do telão; o do fundo norte, pela foto aérea do lado de fora, perto do meio do fundo (v 12, estimado) */
    { u: -65.5, v: 14, w: 1.2, d: 14, h: 8.2, y: 30.8, cor: '#17181b', cobertura: true }, { u: -64.85, v: 14, w: 0.15, d: 13, h: 7.4, y: 31.2, cor: '#2f4357', cobertura: true },
    { u: 65.5, v: 12, w: 1.2, d: 14, h: 8.2, y: 30.8, cor: '#17181b', cobertura: true }, { u: 64.85, v: 12, w: 0.15, d: 13, h: 7.4, y: 31.2, cor: '#2f4357', cobertura: true },
    /* os escudos da fachada */
    ...ESCUDOS,
    /* os bancos de reserva, ao pé da lateral oeste */
    { u: -10, v: 40, w: 14, d: 2.4, h: 2, cor: '#cfd3d6' }, { u: 10, v: 40, w: 14, d: 2.4, h: 2, cor: '#cfd3d6' },
    /* O PARAPEITO DO DEQUE (o satélite: a linha branca a 8 m da fachada), do lado leste até a escada do meio do lado sul, e
       dela até a passarela do lado oeste; do lado norte o deque emenda na esplanada */
    ...MURO(PELA_BEIRA(DECK, 27, 48)), ...MURO(PELA_BEIRA(DECK, 51, 66))
  ],
  /* (a câmera da foto de dentro de 2024, achada pelas linhas do gramado: no lance de cima da lateral oeste) */
  vista: [24.3, 30.5, 81.6, -30.6, 20.3, -1.3, 32],
  entorno: [
    GRAMADO,
    /* a esplanada a oeste, em cima do estacionamento, e o prédio comprido ao lado dela */
    { tipo: 'piso', pts: [[-7.6, 124.8], [-126, 85.8], [-130.6, 100], [-147.9, 152.3], [-158.9, 185.9], [-53.2, 220.7], [-40.6, 224.9]], cor: '#cdc8bc', cor2: '#c2bdb1', padrao: 'ladrilho', passo: 8, y: 0.12 },
    { tipo: 'predio', u: -9.5, v: 168.3, w: 127.4, d: 25, h: 9, giro: 108.3, cor: '#e6e5df', cor2: '#c9cbcc' },
    PALMEIRAS,
    /* a mata a noroeste */
    { tipo: 'arvores', u: 70, v: 150, w: 110, d: 70, n: 70 }, { tipo: 'arvores', u: 135, v: 118, w: 40, d: 36, n: 16 }, { tipo: 'arvores', u: 60, v: 230, w: 90, d: 80, n: 50 },
    /* as ruas: a Evangelina Prates ao sul, a Margarida Assis Fonseca a leste, a via marginal e a avenida a sudoeste */
    { tipo: 'rua', de: [-160, -127], ate: [160, -126], larg: 12 }, { tipo: 'rua', de: [150, -125], ate: [146, 40], larg: 11 }, { tipo: 'rua', de: [146, 40], ate: [168, 120], larg: 11 },
    { tipo: 'rua', de: [-154, -130], ate: [-152, 60], larg: 13 }, { tipo: 'rua', de: [-185, -200], ate: [-182, 50], larg: 34 }
  ],
  /* OS ARREDORES (a cena do mapa, com as ruas e os prédios do OpenStreetMap e as marcas do dono): o sólido é a fachada e o
     calçadão é o deque de 8 m em volta dela. Pelo satélite, não se inventam casas nos taludes entre o deque e as ruas
     (a faixa até a Margarida Assis Fonseca, a da Evangelina Prates e a da via marginal), na faixa de talude e de alças
     entre a via marginal e a avenida, nem na quadra do outro lado da
     Evangelina, de u -100 a 152: lá são o prédio escuro e o galpão do mapa, um estacionamento, uma faixa de mata, um prédio
     comercial de telhado escuro (84 x 44 m) e um galpão branco (50 x 25 m), postos aqui. O prédio comprido da TV, a oeste,
     vem do mapa com a altura e a cor das fotos. */
  ajusteArredores: {
    solido: VOLTA(BEIRA), calcadao: 8,
    /* A PRAÇA DO SUL (25/12/2026, o teste das cenas): pelo satélite, entre u -58 e 16 o deque desce pra Evangelina Prates
       por uma praça calçada (com dois canteiros e a caixa escura da escada); no resto, até o canto da Margarida Assis
       Fonseca, é talude murado, sem acesso. Sem a praça, o único jeito de chegar no deque pelo sul era a alça do canto
       sudoeste, e o funil do portão 1 corta o deque do leste: o 2º escalão da casa (chegada no nordeste, portão no canto
       sudeste) andava 690 m — descia a Margarida, ia pela Evangelina até a alça e voltava pelo deque — e ainda estava
       entrando quando a nossa torcida acabava de entrar */
    pisos: [{ pts: [[-58, -99], [16, -99], [16, -125], [-58, -125]], cor: '#c2bcad', y: 0.08 }],
    reservas: [
      [[124, -123], [147, -123], [147, 112], [124, 112]],
      [[-146, -123], [147, -123], [147, -100], [-146, -100]],
      [[-146, -123], [-122, -123], [-122, 95], [-146, 95]],
      [[-100, -132], [152, -132], [152, -330], [-100, -330]],
      [[-182, -135], [-146, -135], [-146, 240], [-182, 240]]
    ],
    predios: { 'TV Compound': { h: 9, cor: '#e7e6e0', corTeto: '#d9d7d0' } },
    entorno: [
      GRAMADO, PALMEIRAS,
      { tipo: 'predio', u: 113, v: -176, w: 84, d: 44, h: 10, cor: '#d9d8d2', cor2: '#9a9ca0' },
      { tipo: 'piso', pts: [[71, -154], [155, -154], [155, -198], [71, -198]], cor: '#5b5e62', padrao: 'liso', y: 10.06 },
      { tipo: 'predio', u: 5.4, v: -274, w: 50, d: 25, h: 8, cor: '#e8e8e4', cor2: '#f0f0ec' },
      { tipo: 'piso', pts: [[17, -156], [48, -156], [48, -208], [17, -208]], cor: '#8e8d89', padrao: 'liso' },
      { tipo: 'arvores', u: -4, v: -188, w: 40, d: 100, n: 30 }, { tipo: 'arvores', u: 28, v: -232, w: 46, d: 38, n: 14 }
    ]
  },
  jogo: { mandante1: [-12, 12], mandante2: [308, 338], mandante3: [264, 294], visitante: [202, 242], tunelMandante: 180, tunelVisitante: 0, folgaPM: 5,
          /* (o 1º e o 3º escalão da casa no meio do lance de baixo, 25/12/2026: com 0.4 os dois caíam no corredor entre o lance
             de baixo e o de cima, com a faixa atrás do bonde — o assado avisa em "bonde na beira do lance") */
          fracao: { mandante1: 0.17, mandante2: 0.4, mandante3: 0.17, visitante1: 0.78, visitante2: 0.84, visitante3: 0.72 },
          torcidas: { galoucura: 'mandante1', esquadrao_atleticano: 'mandante2' } }
};
