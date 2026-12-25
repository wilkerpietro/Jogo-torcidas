/* AS FICHAS DOS ESTÁDIOS (ver estadio_lowpoly.mjs pro quadro e os ângulos:
   u ao longo do campo, v atravessado, 0° = atrás do gol da direita, 90° = a
   lateral de cima, 180° = atrás do gol da esquerda, 270° = a lateral de baixo).
   Medidas em metros, tiradas das fotos de satélite e aéreas de referência. */
const VERM = '#c8102e', PRETO = '#18181a', BRANCO = '#f1f0ea', AMARELO = '#e8c020';
const E = (a, b) => ({ a, b, forma: 'elipse' });
const MOR_V = '#c9373b', MOR_V2 = '#b32d31';
const ILHA_V = '#c93a43';
const ROM_V = '#c3cf9c', ROM_V2 = '#b2c088';
/* o arco da abóbada do Romeirão, da treliça da frente ao pé de trás */
const ROM_ARCO = [[0, 20.5], [0.18, 23], [0.4, 23.6], [0.6, 21.5], [0.78, 17], [0.9, 11], [1, 4.5]];
const BEI_V = '#c8343a', BEI_V2 = '#b22c33';
/* A ARENA DO GRÊMIO (24/12/2026, pelas fotos do dono e pelo satélite): a cadeira celeste, o contorno de canto redondo em pontos
   (o piso da circulação e o casco), os dois puxados das laterais, os telões e as ruas do mapa em volta da esplanada */
const GRE_A = '#57a6da', GRE_A2 = '#4892c6';
const GRE_PONTOS = (a, b, r, n = 12) => [[a - r, b - r, 0], [r - a, b - r, 90], [r - a, r - b, 180], [a - r, r - b, 270]].flatMap(([cx, cy, a0]) =>
  Array.from({ length: n + 1 }, (_, k) => { const t = (a0 + 90 * k / n) * Math.PI / 180; return [+(cx + r * Math.cos(t)).toFixed(2), +(cy + r * Math.sin(t)).toFixed(2)]; }));
/* (o puxado: do pé da fachada, v = ±107, até a beira medida no satélite — `B` metros pra fora no meio da lateral, sumindo em u = ±U) */
const GRE_PUXADO = (sg, B, U, p) => [...Array.from({ length: 25 }, (_, k) => { const u = -U + 2 * U * k / 24;
  return [+u.toFixed(2), +(sg * (107 + B * Math.pow(Math.max(0, 1 - (u / U) ** 2), p))).toFixed(2)]; }), [U, sg * 105], [-U, sg * 105]];
/* (o telão: a tela virada pro campo, a caixa de trás e os dois tirantes até a treliça da beira da abertura) */
const GRE_TELAO = sg => [{ u: sg * 63.4, v: 0, w: 0.7, d: 14, h: 7.6, y: 32, cor: '#121316', casco: false }, { u: sg * 64.3, v: 0, w: 1.4, d: 14.6, h: 8.2, y: 31.7, cor: '#3b3f45', casco: false },
  ...[-5.5, 5.5].map(dv => ({ u: sg * 64.3, v: dv, w: 0.3, d: 0.3, h: 3.8, y: 39.9, cor: '#e9ebe8', casco: false }))];
/* (a Geral pintada: as duas escadas amarelas das pontas e os corrimãos azuis que descem o lance, um a cada 7 m; `x` de 0 a 1 da
   esquerda pra direita de quem olha do campo — no anel reto a coluna de trás fica bem atrás da da frente, e o corrimão sai reto) */
const GRE_GERAL = x => x < 0.022 || x > 0.978 ? AMARELO : [0.13, 0.225, 0.32, 0.415, 0.51, 0.605, 0.7, 0.795, 0.89].some(c => Math.abs(x - c) < 0.0042) ? '#7fb2dc' : null;
/* (as ruas do mapa em volta da esplanada, no quadro da ficha: a volta da Ricardo Seibel de Freitas Lima, a Padre Leopoldo
   Brentano com as alças, a Voluntários da Pátria, as de serviço do estacionamento do noroeste; e as rampas de pedestre) */
const GRE_RUAS = [
  [8, [[-186, -54], [-204, -18], [-209, 6], [-203, 31], [-196, 50], [-174, 82], [-163, 97], [-141, 121], [-128, 135], [-114, 147], [-103, 156], [-85, 165]]],
  [8, [[90, 154], [112, 136], [120, 127], [140, 105], [167, 76]]], [8, [[172, 140], [131, 133], [112, 136]]],
  [12, [[176, 152], [172, 140], [172, 131], [167, 76], [163, 55], [162, -56], [160, -75], [157, -94], [155, -104], [150, -126], [139, -151]]],
  [8, [[-186, -54], [-134, -104], [-123, -114], [-64, -160]]],
  [8, [[191, -13], [191, 11], [191, 51], [186, 67], [167, 76]]], [8, [[195, -193], [190, -143], [190, -120], [191, -13]]],
  [5, [[-205, 60], [-196, 75], [-187, 88], [-177, 102], [-165, 116], [-151, 131], [-133, 147]]], [5, [[-141, 121], [-115, 95]]],
  [5, [[-134, -104], [-121, -92]]], [5, [[155, -104], [136, -101]]], [5, [[120, 127], [102, 108]]]];
const GRE_RAMPAS = [[4, [[-156, 67], [-156, 42], [-154, 20], [-151, -25], [-142, -51], [-136, -65]]], [2.5, [[-174, 82], [-156, 67]]], [2.5, [[2, -159], [1, -106]]],
  [2.5, [[190, -120], [163, -131], [150, -126]]]];
/* (os arredores pelo satélite: a freeway, que o mapa não traz, e o cinto de árvores colado nela — a beira de cá de cada um
   medida no satélite, já no quadro do mapa, nas mesmas alturas de `v`; do outro lado, a freeway vai até a João Moreira
   Maciel —, o estacionamento do noroeste e as duas matas do leste. As casas inventadas só no Humaitá, do outro lado da
   Padre Leopoldo Brentano, e do outro lado da João Moreira Maciel) */
const GRE_FW_BEIRA = [[-300, 50], [-289.5, 36], [-274.5, 16], [-259.5, -4], [-247.5, -24], [-229.5, -44], [-211.5, -64], [-190.5, -84], [-172.5, -104], [-148.5, -124],
  [-124.5, -144], [-97.5, -164], [-67.5, -184], [-39, -204], [-10, -224], [19, -244]];
const GRE_CINTO_BEIRA = [[-258, 50], [-247.5, 36], [-232.5, 16], [-217.5, -4], [-211.5, -24], [-199.5, -44], [-184.5, -64], [-166.5, -84], [-148.5, -104], [-124.5, -124],
  [-100.5, -144], [-73.5, -164], [-40.5, -184], [-12, -204], [16, -224], [45, -244]];
const GRE_FREEWAY = [...GRE_FW_BEIRA, [-68, -277.5], [-100, -253.4], [-149.3, -216.6], [-194.5, -177.5], [-282.7, -81.4], [-350.3, -7.7]];
const GRE_VERDE = [...GRE_FW_BEIRA, ...GRE_CINTO_BEIRA.slice().reverse()];
/* (as árvores do cinto: duas fileiras, a 30% e a 70% da largura dele, de 10 em 10 m) */
const GRE_CINTO = filtro => [[0.3, 0], [0.7, 5]].flatMap(([f, fase]) => { const m = GRE_FW_BEIRA.map((p, i) => [p[0] + (GRE_CINTO_BEIRA[i][0] - p[0]) * f, p[1]]), out = []; let s0 = 0;
  for (let i = 0; i + 1 < m.length; i++) { const a = m[i], b = m[i + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    for (let s = Math.ceil((s0 - fase) / 10) * 10 + fase - s0; s < L; s += 10) { const u = a[0] + (b[0] - a[0]) * s / L, v = a[1] + (b[1] - a[1]) * s / L;
      if (filtro(u, v)) out.push([+u.toFixed(1), +v.toFixed(1), +(2.5 + Math.abs(Math.sin(u * 1.7 + v)) * 1.3).toFixed(1)]); }
    s0 += L; }
  return out; });
const GRE_ESTAC = [[-240, 34], [-212, 30], [-205, 50], [-183, 82], [-172, 97], [-150, 121], [-140, 132], [-160, 154], [-240, 176], [-282, 196], [-282, 80]];
const GRE_MATAS = [[[132, 190], [131, 337], [176, 358], [178, 205], [167, 188]], [[59, 187], [60, 209], [120, 204], [123, 184], [100, 171]]];
const GRE_HUMAITA = [[206, -300], [420, -300], [420, 300], [206, 300]];
const GRE_ALEM = [[-349.5, -7], [-281.9, -80.7], [-193.8, -176.8], [-148.5, -216.1], [-99.4, -253.2], [-67.5, -277.3], [-65, -300], [-350, -300]];
/* (o que a cena de dentro e os arredores dividem: a subestação do lado norte e as tendas das bilheterias, pelo satélite) */
const GRE_SUBESTACAO = [{ tipo: 'piso', pts: [[-185, 14], [-158, 14], [-158, -20], [-161, -44], [-165, -52], [-172, -48], [-182, -30], [-185, -10]], padrao: 'liso', cor: '#8f8b80' },
  { tipo: 'predio', u: -168, v: 5.5, w: 13, d: 5, h: 4, cor: '#e4e4df', cor2: '#d0d0ca' },
  ...[[-176, -8], [-170, -8], [-164, -8], [-176, -22], [-170, -22], [-164, -22], [-168, -36]].map(([u, v]) => ({ tipo: 'predio', u, v, w: 3.5, d: 5, h: 3.5, cor: '#6d6f70', cor2: '#6d6f70' }))];
const GRE_TENDAS = [[-138.5, 74, 11, 0], [-146.5, 62, 11, 0], [-95, -118, 12, -30], [60, 141, 17, 22], [75.5, 134, 17, 22]].map(([u, v, w, giro]) => ({ tipo: 'predio', u, v, w, d: 10, h: 4.5, giro, cor: '#f1f1ec', cor2: '#e2e2dc' }));
const GRE_QUADRA = { tipo: 'piso', pts: [[92.1, -124], [106.5, -115.9], [111.5, -122.8], [97.1, -129.6]], padrao: 'liso', cor: '#7da86e', y: 0.06 };
/* o contorno de fora do andar de cima do Arruda, a `d` metros do de dentro */
const ARR_FORA = d => ({ a: 90 + d, b: 59 + d, r: 59 + d });
const ARR_BANDAS = [['#c3202d', 30], ['#efeee9', 13], ['#1d1d1f', 30], ['#efeee9', 13]];
const ILHA_TETO = { h: 26, larg: 11, avanco: 2.5, cai: 1.2, cor: '#8f8e89', cor2: '#7d7c78', listras: true, corTrelica: '#5f5e5b', corPilar: '#8a8985' };
/* A NEO QUÍMICA ARENA PELO SATÉLITE E PELAS FOTOS DO DONO (24/12/2026). As medidas são do meio do campo, em metros, tiradas do
   satélite de perto (3 px/m) com o desvio da foto tirado: a câmera do satélite fica pro sul, e o que é alto aparece puxado pro
   norte 0,2 m por metro de altura (e 0,04 m pro oeste) — a boca da cobertura, a uns 44 m, aparece 8,8 m mais pro norte que o
   gramado; com o desvio tirado, a boca e o contorno de fora ficam simétricos em volta do meio do campo. */
const NEO_B = '#ecebe6', NEO_C = '#d3d4d0';
/* (um polígono vira contorno ponto a ponto: o raio de meio em meio grau, do meio do campo até a beira mais de fora) */
const NEO_POLI = (pts, a, b) => ({ forma: 'raios', a, b, raios: Array.from({ length: 720 }, (_, i) => { const t = i * Math.PI / 360, dx = Math.cos(t), dy = Math.sin(t); let r = 0;
  for (let k = 0; k < pts.length; k++) { const [x1, y1] = pts[k], [x2, y2] = pts[(k + 1) % pts.length], ex = x2 - x1, ey = y2 - y1, den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue;
    const q = (x1 * ey - y1 * ex) / den, w = (x1 * dy - y1 * dx) / den; if (q > 0 && w >= 0 && w <= 1) r = Math.max(r, q); }
  return Math.round(r * 100) / 100; }) });
const NEO_RAIO = (c, ang) => { const n = c.raios.length, p = (((ang % 360) + 360) % 360) / 360 * n, i = Math.floor(p), f = p - i; return c.raios[i % n] * (1 - f) + c.raios[(i + 1) % n] * f; };
/* O LANCE DE BAIXO dá a volta inteira, com a mesma fundura (20,5 m) dos quatro lados; a frente fica a 61,9 m atrás dos gols, a
   43,6 m no leste e a 45,5 m no oeste (o lado dos bancos, com a margem mais larga) */
const NEO_DE = { a: 61.9, b: 43.6, r: 2.5 }, NEO_FE = { a: 82.4, b: 64.1, r: 23 }, NEO_DO = { a: 61.9, b: 45.5, r: 2.5 }, NEO_FO = { a: 82.4, b: 66, r: 23 };
/* (as escadas do lance de baixo das laterais, uma a cada 15,2 m, nos lugares do satélite: ±7,6, ±22,8, ±38 e ±53,2 m) */
const NEO_ESC = [7.6, 22.8, 38, 53.2].flatMap(u => [u, -u]);
const NEO_ESC_L = NEO_ESC.map(u => Math.round(Math.atan2(43.6, u) * 1800 / Math.PI) / 10), NEO_ESC_O = NEO_ESC.map(u => Math.round((360 + Math.atan2(-45.5, u) * 180 / Math.PI) * 10) / 10);
/* (o setor norte, das organizadas, é de degrau de concreto sem cadeira, com as barras de apoio desencontradas — uma fileira de
   barras a cada 5 degraus, cada barra de 3 m com 1,5 m de vão, a fileira seguinte deslocada de meio passo) */
const NEO_BARRAS = (x, y) => { const k = Math.floor(y * 24); if (k % 5 !== 2) return; const X = x * 44 + (Math.floor(k / 5) % 2) * 2.25; if (X % 4.5 < 3) return '#55585a'; };
const NEO_NORTE = { cor: '#a2a39b', cor2: '#97988f', semCadeiras: true, corredor: 14, corEscada: '#bdbcb4', pinta: NEO_BARRAS };
const NEO_SUL = { cor: '#e6e5df', cor2: NEO_C, padrao: 'mosaico', mistura: 0.16, corredor: 15 };
const NEO_LADO = { cor: NEO_B, cor2: NEO_C, padrao: 'mosaico', mistura: 0.1 };
/* A COBERTURA (o satélite, com o desvio tirado): a boca é um retângulo de 150 × 119 m; o contorno de fora é um trapézio, mais
   largo no oeste (meia medida de 99 m em u) que no leste (81 m), com a beira leste a 122 m e a oeste a 129 m do meio do campo */
const NEO_BEIRA = [[122, 81], [91, 84], [75, 86.2], [63, 87.7], [51, 89.7], [39, 91.2], [27, 93.2], [11, 94.7], [1, 96.5], [-9, 97], [-21, 98.5], [-33, 99], [-45, 99],
  [-57, 98.5], [-69, 97.8], [-80, 97], [-100, 96.6], [-129, 96.4]];
const NEO_COB = NEO_POLI([...NEO_BEIRA.map(([v, u]) => [u, v]), ...NEO_BEIRA.slice().reverse().map(([v, u]) => [-u, v])], 99, 129);
const NEO_BOCA = NEO_POLI([[75, 59.5], [-75, 59.5], [-75, -59.5], [75, -59.5]], 75, 59.5);
/* (a linha do fundo das arquibancadas: até ela a cobertura sai vazada na vista de cima do jogo; dali pra fora, em cima dos
   prédios, inteira) */
const NEO_MEIO = NEO_POLI([[82.4, 90], [-82.4, 90], [-82.4, -100], [82.4, -100]], 82.4, 100);
/* AS ALTURAS DA COBERTURA (pelo quanto cada beira aparece desviada no satélite): a beira da boca vai de 48,8 m no oeste a 39,6 m
   no leste, em linha reta; a beira de fora fica em 46 m na metade oeste e desce em curva até 31 m na ponta leste — a curva da
   testeira das pontas norte e sul nas fotos de fora. Entre uma beira e a outra, em linha reta. */
const NEO_HD = v => 44.2 - 0.0773 * Math.max(-59.5, Math.min(59.5, v)), NEO_HF = v => 46 - 15 * Math.pow(Math.max(0, (v + 40) / 162), 1.6);
const NEO_H = (ang, r) => { const s = Math.sin(ang * Math.PI / 180), r0 = NEO_RAIO(NEO_BOCA, ang), r1 = NEO_RAIO(NEO_COB, ang), h0 = NEO_HD(r0 * s), h1 = NEO_HF(r1 * s);
  return Math.round((h0 + (h1 - h0) * (r - r0) / (r1 - r0)) * 100) / 100; };
const NEO_ALT = (de, ate) => ang => [NEO_H(ang, NEO_RAIO(ate, ang)), NEO_H(ang, NEO_RAIO(de, ang))];
/* (os quatro lados da cobertura, divididos nos cantos da boca) */
const NEO_LADOS = { sul: [-38.43, 38.43], leste: [38.43, 141.57], norte: [141.57, 218.43], oeste: [218.43, 321.57] };
const NEO_TELHA = { cor: '#eeede6', nervuras: false, corBaixo: '#d6d7d1', luzBaixo: 0.3 };
/* OS ARREDORES (o ajuste da ficha, `ajusteArredores`): O SÓLIDO é o contorno de verdade do que está em pé — o prédio oeste com
   os blocos das pontas, os prédios de vidro dos cantos, o anel de trás do lance de baixo, o terraço de degraus do sul, o lance
   de cima e o prédio leste, e a caixa do canto nordeste. O casco que se calcula sozinho é convexo: a diagonal do canto do
   prédio oeste até o prédio leste comia as praças norte e sul (a entrada das organizadas e a da visitante ficavam 15 a 20 m
   longe da parede) */
const NEO_SOLIDO = [[-114.6, -136.6], [115.3, -136.6], [115.3, -77.5], [97.4, -77.5], [97.4, -66.8], [84.9, -40], [84.9, -28], [97.4, -28], [97.4, 58], [84.9, 58],
  [84.9, 66], [83.6, 66], [83.6, 90], [81.2, 90], [81.2, 131.6], [-81.2, 131.6], [-81.2, 116], [-104.5, 116], [-104.5, 97], [-83.6, 97], [-83.6, 66], [-87, 40],
  [-87, -40], [-97.4, -66.8], [-97.4, -77.5], [-114.6, -77.5]];
/* (o verde do levantamento — os gramados das encostas, o canteiro e o terreno em obra —, que a cena não pinta sozinha: só o
   parque, a mata e a quadra do mapa saem coloridos; os contornos são os do mapa, simplificados a 4 m) */
const NEO_VERDES = [
  [[-181, -88], [-199, -77], [-219, 70], [-213, 116], [-169, 230], [-166, 287], [-120, 293], [-132, 382], [-73, 258], [-157, 248], [-163, 200], [-184, 155], [-185, 102],
    [-210, 103], [-209, 24], [-198, -37], [-180, -73], [-172, -74], [-172, -88]],
  [[-177, -118], [-172, -118], [-172, -227], [-148, -288], [-144, -379], [-135, -387], [-108, -381], [-156, -399], [-188, -395], [-191, -384], [-208, -379], [-191, -275], [-191, -130]],
  [[204, -72], [233, 67], [215, 98], [173, 122], [170, 98], [173, 114], [178, 114], [214, 91], [181, -72], [193, -81], [195, -70]],
  [[151, -152], [166, -124], [162, 75], [155, 75]], [[28, 186], [33, 186], [33, 240], [-11, 239], [27, 236]]];
/* (a praça norte, na cena de dentro e na dos arredores: as seis covas das escadas que descem pro nível de baixo, as duas fileiras
   de árvores e a quadra de basquete, no lugar do satélite) */
const NEO_PRACA = [
  ...[[-38, -30], [-25, -10], [-5, 10], [13, 28], [32, 45], [48, 58]].map(([v0, v1]) => ({ tipo: 'piso', pts: [[-128, v0], [-110, v0], [-110, v1], [-128, v1]], cor: '#4a4f52' })),
  { tipo: 'arvores', pts: [-140, -131].flatMap(u => Array.from({ length: 18 }, (_, k) => [u, -64 + k * 8, 2.6])) }, { tipo: 'quadra', u: -126.5, v: -103, w: 17, d: 30, cor: '#2f4c70' }];
const NEO_OBRA = [[233, -34], [261, 79], [272, 96], [291, 105], [307, 103], [382, 89], [397, 78], [407, 59], [408, -3], [392, -236], [366, -238], [317, -140], [258, -128], [260, -40]];

/* AFLITOS (Náutico): as medidas do satélite e das fotos do dono (24/12/2026), do meio do campo de verdade. Os ângulos saem do
   gol sul (à direita, +u) e andam no sentido anti-horário; a arquibancada do NÁUTICO fica no leste (em cima) e a social coberta
   no oeste (embaixo). As tabelas são [ângulo, raio] de 3 em 3 graus, interpoladas em linha reta. */
const AFL_RAD = Math.PI / 180, AFL_MOD = a => ((a % 360) + 360) % 360;
/* um contorno em 720 raios (de meio em meio grau) */
const AFL_RAIOS = (f, a, b) => ({ forma: 'raios', a, b, raios: Array.from({ length: 720 }, (_, i) => +f(i / 2).toFixed(2)) });
const AFL_TAB = pares => { const ps = pares.map(([a, r]) => [AFL_MOD(a), r]).sort((x, y) => x[0] - y[0]);
  return ang => { const a = AFL_MOD(ang); let i = ps.findIndex(p => p[0] > a); if (i < 0) i = 0;
    const p1 = ps[i], p0 = ps[(i - 1 + ps.length) % ps.length], d = AFL_MOD(p1[0] - p0[0]) || 1;
    return p0[1] + (p1[1] - p0[1]) * AFL_MOD(a - p0[0]) / d; }; };
/* a distância, na direção `ang`, até uma linha quebrada de pontos [u, v] (a menor entre os segmentos que o raio cruza) */
const AFL_POLI = pts => ang => { const dx = Math.cos(ang * AFL_RAD), dy = Math.sin(ang * AFL_RAD); let m = Infinity;
  for (let i = 0; i < pts.length - 1; i++) { const [px, py] = pts[i], ex = pts[i + 1][0] - px, ey = pts[i + 1][1] - py, den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-9) continue; const t = (px * ey - py * ex) / den, s = (px * dy - py * dx) / den;
    if (t > 0 && s >= -1e-6 && s <= 1 + 1e-6) m = Math.min(m, t); } return m; };
/* A BEIRA DO GRAMADO: o gramado passa muito do campo — 22 m atrás de cada gol (a pista antiga), 6,7 m na lateral leste e 5 m
   na oeste — e acaba numa mureta vermelha baixa */
const AFL_GRAMA_T = AFL_TAB([[0, 74.8], [3, 75], [6, 75.2], [9, 75.3], [12, 75.2], [15, 74.7], [18, 74], [21, 73], [24, 71.9], [27, 70.8],
  [30, 69.5], [33, 67.4], [36, 64.9], [39, 62.2], [42, 60], [45, 57.8], [48, 55.3], [51, 52.6], [54, 50.5], [57, 48.5], [60, 47], [63, 45.8],
  [66, 44.8], [69, 43.8], [72, 43], [75, 42.3], [78, 41.8], [81, 41.3], [84, 41], [87, 40.8], [90, 40.7], [93, 40.7], [96, 40.9], [99, 41.2],
  [102, 41.7], [105, 42.1], [108, 42.6], [111, 43.2], [114, 44.1], [117, 45.3], [120, 46.4], [123, 47.8], [126, 49.5], [129, 51.3], [132, 53.5],
  [135, 56.1], [138, 58.8], [141, 61.4], [144, 63.7], [147, 65.8], [150, 67.5], [153, 69], [156, 70.2], [159, 71.2], [162, 71.9], [165, 72.4],
  [168, 73], [171, 73.9], [174, 74.8], [177, 75.2], [180, 75.3], [183, 75.1], [186, 74.4], [189, 73.6], [192, 72.9], [195, 72.3], [198, 71.3],
  [201, 70.2], [204, 69.1], [207, 68.1], [210, 67.4], [213, 66.4], [216, 64.6], [219, 62.7], [222, 60.6], [225, 58.7], [228, 57.1], [231, 55.9],
  [234, 54.5], [237, 53], [240, 51.8], [243, 50.4], [246, 48.1], [249, 45.8], [252, 44], [255, 42.4], [258, 41.3], [261, 40.5], [264, 40.1],
  [267, 39.7], [270, 39.1], [273, 38.7], [276, 38.8], [279, 39.2], [282, 40], [285, 41.1], [288, 42.4], [291, 43.6], [294, 45.3], [297, 47.6],
  [300, 49.6], [303, 51.4], [306, 53], [309, 54.6], [312, 56.4], [315, 57.9], [318, 59.8], [321, 61.6], [324, 63.8], [327, 65.6], [330, 67.3],
  [333, 68.6], [336, 69.7], [339, 70.7], [342, 71.6], [345, 72.4], [348, 73.1], [351, 73.7], [354, 74], [357, 74.4]]);
/* A FRENTE DAS ARQUIBANCADAS (onde começa a primeira fileira): oval atrás dos gols e na social, reta na arquibancada do NÁUTICO
   (v = 44 m, de quina a quina, de u = -45,5 a 45) */
const AFL_BLOCO_V = 44, AFL_BLOCO_DE = 44.4, AFL_BLOCO_ATE = 135.6;
const AFL_FRENTE_T = AFL_TAB([[0, 81.2], [3, 81.5], [6, 81.2], [9, 79.8], [12, 78.4], [15, 77.3], [18, 76.2], [21, 75.8], [24, 75.4], [27, 74.2],
  [30, 72.4], [33, 70.8], [36, 68.9], [39, 66], [42, 64], [AFL_BLOCO_DE, 62.9], [AFL_BLOCO_ATE, 62.9], [138, 64.1], [141, 65.3], [144, 67.3],
  [147, 69.4], [150, 71.3], [153, 73.3], [156, 74.9], [159, 75.7], [162, 76.3], [165, 77], [168, 77.6], [171, 78.5], [174, 79.3], [177, 79.7],
  [180, 79.7], [183, 79.4], [186, 78.5], [189, 77.7], [192, 77], [195, 76], [198, 75], [201, 74.3], [204, 72.9], [207, 71.2], [210, 70],
  [213, 68.9], [216, 67.6], [219, 66.3], [222, 64.2], [225, 62.2], [228, 61.2], [231, 60], [234, 58.5], [237, 57.3], [240, 56.5], [243, 55.6],
  [246, 54.4], [249, 53.6], [252, 53], [255, 52.5], [258, 52.1], [261, 51.8], [264, 51.6], [267, 51.5], [270, 51.5], [273, 51.6], [276, 51.8],
  [279, 52.2], [282, 52.7], [285, 53.2], [288, 53.7], [291, 54.1], [294, 54.6], [297, 55.2], [300, 55.9], [303, 57], [306, 58.3], [309, 60.2],
  [312, 62.2], [315, 63.6], [318, 64.6], [321, 65.2], [324, 66.1], [327, 67.4], [330, 68.8], [333, 70.1], [336, 71.6], [339, 73.3], [342, 74.6],
  [345, 75.6], [348, 77], [351, 78.5], [354, 79.6], [357, 80.5]]);
const aflFrente = ang => { const a = AFL_MOD(ang); return a > AFL_BLOCO_DE && a < AFL_BLOCO_ATE ? AFL_BLOCO_V / Math.sin(a * AFL_RAD) : AFL_FRENTE_T(a); };
/* A BEIRA DE FORA. Atrás de cada gol a metade do lado da social é mais funda — mais umas 7 fileiras vermelhas por trás da faixa
   branca — e a do lado leste acaba na faixa (o degrau fica a 13° e a 167°); na social, a beira de trás da cobertura */
const AFL_FUNDO_T = AFL_TAB([[0, 99.5], [3, 99.5], [6, 99.3], [9, 98.3], [12, 97.2], [13, 97], [16, 96.5], [25, 96], [150, 96], [164, 95.8],
  [167, 95.8], [170, 96], [174, 96.8], [177, 97.8], [180, 98.3], [183, 98], [186, 96.8], [189, 95.5], [192, 94.7], [195, 94.1], [198, 93.3],
  [201, 91.8], [204, 91], [207, 90.7], [210, 90.2], [213, 89.5], [216, 87.5], [219, 85.8], [222, 85], [226, 84], [229.5, 83.2], [233, 80.4],
  [237, 77.8], [240, 76.6], [244, 75], [248.5, 73.6], [255, 72.4], [262, 71.4], [268, 71], [275, 70.9], [282, 71.6], [289, 72.9], [294, 74.4],
  [298, 76.1], [302.5, 78.2], [306.5, 80.8], [311, 82.6], [314, 84.2], [318, 85.6], [321, 87], [324, 88.2], [327, 89.5], [330, 90.6], [333, 92],
  [336, 93.4], [339, 94.5], [342, 95.6], [345, 97.2], [348, 98], [351, 98.7], [354, 99.3], [357, 99.5]]);
const AFL_RASO_T = AFL_TAB([[0, 92], [13, 91.5], [15, 91], [18, 90], [21, 88.6], [24, 87.1], [27, 85.6], [30, 84], [33, 82.4], [36, 80.5],
  [39, 78.6], [42, 77], [45, 75.6], [48, 75.4], [52, 75.8], [60, 77], [120, 77], [128, 77.2], [132, 77], [135, 77], [138, 78], [141, 79.4],
  [144, 80.8], [147, 82.2], [150, 83.5], [153, 85], [156, 86.4], [159, 87.5], [162, 88.5], [165, 89.4], [167, 90], [180, 92]]);
/* O FUNDO DA ARQUIBANCADA DO NÁUTICO: um arco raso, 70,9 m no meio, que cai pra 59 m nas quinas de trás (u = ±49) */
const AFL_VFUNDO = u => { const x = Math.abs(u); return x <= 25 ? 71 - 0.0055 * x * x : 67.56 - 0.336 * (x - 25); };
const AFL_BLOCO_FUNDO = AFL_POLI(Array.from({ length: 61 }, (_, i) => { const u = 60 - 2 * i; return [u, +AFL_VFUNDO(u).toFixed(2)]; }));
const AFL_GRAMA = AFL_RAIOS(AFL_GRAMA_T, 74.8, 40.7), AFL_FRENTE = AFL_RAIOS(aflFrente, 81.2, 44);
const AFL_FUNDO = AFL_RAIOS(AFL_FUNDO_T, 99.5, 96), AFL_RASO = AFL_RAIOS(AFL_RASO_T, 92, 77);
const AFL_BLOCO = AFL_RAIOS(ang => { const r = AFL_BLOCO_FUNDO(ang); return isFinite(r) ? r : AFL_RASO_T(ang); }, 92, 70.9);
/* a beira de fora do estádio inteiro (o quadro da imagem, a esplanada e os arredores) */
const aflFora = ang => { const a = AFL_MOD(ang); if (a < 13 || a > 167) return AFL_FUNDO_T(a); const b = AFL_BLOCO_FUNDO(a); return isFinite(b) ? Math.max(b, AFL_RASO_T(a)) : AFL_RASO_T(a); };
const AFL_CONTORNO = AFL_RAIOS(aflFora, 99.5, 77);
/* a beira da frente das coberturas da social: 4,2 m pra dentro da primeira fileira (as fileiras da frente ficam no sol) */
const AFL_TETO = AFL_RAIOS(ang => aflFrente(ang) + 4.2, 85, 48);
/* AS CORES (as fotos de drone, medidas: o vermelho das cadeiras desbotado, #b2545e na média das três; no satélite, mais claro
   ainda): cadeiras vermelhas, com umas brancas soltas; a faixa branca; as escadas brancas */
const AFL_V = '#b9444f', AFL_V2 = '#ab3c47', AFL_B = '#e9e3df', AFL_ESC = '#e4d8d2', AFL_MURO = '#b2333b', AFL_ESCURO = '#262a31';
const AFL_FACH = '#e5e1d8', AFL_AZUL = '#1e2b4c';
/* A FAIXA BRANCA das pontas e dos cantos: a 10–12,7 m da primeira fileira (no lado leste ela é o alto; no da social, o meio) */
const aflFaixa = (de, ate, fora) => (x, y) => { const ang = de + (1 - x) * (ate - de), p = fora(ang) - aflFrente(ang), d = 0.8 + y * (p - 0.8);
  return d >= 10 && d <= 12.7 ? AFL_B : undefined; };
/* A ARQUIBANCADA DO NÁUTICO pintada (o satélite e a foto de drone de cima da social): o escudo à esquerda (o círculo com o CNC e
   os remos cruzados embaixo), o 1901 no alto à direita, as três listras brancas em diagonal em cada ponta; o NÁUTICO vem do
   `texto` do trecho */
const AFL_DIGITOS = { 1: ['010', '110', '010', '010', '111'], 9: ['111', '101', '111', '001', '111'], 0: ['111', '101', '101', '101', '111'] };
const aflBloco = (x, y) => {
  const u = -45.5 + 90.5 * x, v = 44.8 + y * (AFL_VFUNDO(u) - 44.8);
  const dc = Math.hypot(u + 29.7, v - 58.6);
  if (dc < 3.3) return dc > 2.5 || (Math.abs(v - 58.6) < 0.75 && Math.abs(u + 29.7) < 1.8) ? AFL_B : AFL_AZUL;
  if (v > 48.6 && v < 55.4 && u > -33.6 && u < -25.8) { const t = (v - 48.6) / 6.8; if (Math.abs(u - (-33.2 + 6.8 * t)) < 0.5 || Math.abs(u - (-26.2 - 6.8 * t)) < 0.5) return AFL_B; }
  if (u > 24.4 && u < 30.7 && v > 52.6 && v < 58.2) { const k = Math.floor((u - 24.4) / 1.65), du = u - 24.4 - k * 1.65;
    if (du < 1.35) { const g = AFL_DIGITOS['1901'[k]], i = Math.min(4, Math.floor((58.2 - v) / 1.12)), j = Math.min(2, Math.floor(du / 0.45)); if (g && g[i][j] === '1') return AFL_B; } }
  if (u > -46 && u < -33.6) for (const k of [-1, 0, 1]) if (Math.abs(v - 48 - (u + 44) - 4.6 * k) < 1.2) return AFL_B;
  if (u > 29.5 && u < 47) for (const k of [-1, 0, 1]) if (Math.abs(v - 48 - 0.83 * (u - 31.5) - 4.2 * k) < 1.1) return AFL_B;
  return undefined;
};
/* as fachadas (a foto de drone do gol sul): o térreo aberto de pilares, a parede clara e a faixa vermelha lá em cima */
const AFL_FACHADA = { paredeAtras: true, corFachada: AFL_FACH, parapeito: 1.2,
  terreo: { ate: 3.6, recuo: 2.2, cor: '#3c3f44', corForro: '#77797a', pilares: { passo: 6, larg: 0.7, cor: '#ebe8e1' } },
  faixasFundo: [[6.8, AFL_FACH], [9.2, '#bd2430'], [99, AFL_FACH]] };
/* (o degrau debaixo das cadeiras pintado da cor delas: de longe a arquibancada é uma mancha vermelha, como no satélite) */
const AFL_DEGRAU = { cor: AFL_V, cor2: AFL_B, padrao: 'mosaico', mistura: 0.06, pisoPintado: true, corEscada: AFL_ESC, larguraEscada: 1.1, corredor: 14, escadaNaBorda: true, vomitorios: false };
/* O QUE ESTÁ EM VOLTA (o mesmo na cena de dentro e na dos arredores): os dois escudos pintados no gramado, nos cantos (o satélite
   e as fotos de drone); as piscinas do clube atrás da social (o mapa); as árvores do satélite — a mata do campo de treino, a
   sudoeste, a do pé da social e as da ribanceira de grama atrás do NÁUTICO, a noroeste */
const AFL_ESCUDOS = [{ tipo: 'cupula', u: 62, v: 27, r: 2.6, h: 0.3, cor: AFL_B, cor2: AFL_V }, { tipo: 'cupula', u: -63, v: -25.6, r: 2.6, h: 0.3, cor: AFL_B, cor2: AFL_V }];
const AFL_PISCINAS = [{ tipo: 'piso', pts: [[16.8, -99.3], [3.7, -77.5], [-41, -104.3], [-27.9, -126.1]], padrao: 'liso', cor: '#5cb3d8', y: 0.07 },
  { tipo: 'piso', pts: [[-26.3, -93.1], [-41.3, -102], [-48.4, -90.1], [-33.5, -81.2]], padrao: 'liso', cor: '#62b9dc', y: 0.07 }];
const AFL_ARVORES = [{ tipo: 'arvores', u: -118, v: -52, w: 34, d: 60, n: 22 }, { tipo: 'arvores', u: -70, v: -88, w: 40, d: 20, n: 10 },
  { tipo: 'arvores', u: -108, v: 88, w: 20, d: 20, n: 6 }, { tipo: 'arvores', u: -52, v: 88, w: 30, d: 12, n: 5 }];
/* O CAMINHO DA VISITANTE (os arredores): a entrada que o dono marcou fica no canto noroeste, entre o NÁUTICO e o prédio comprido
   de apartamentos, fora da esplanada do mapa; o portão caía no fundo de uma fresta de 6 m entre o prédio e a arquibancada, que
   o funil da fila fechava, e a visitante não chegava nele. O chão do canto é a passagem entre o prédio e a ribanceira de grama,
   da calçada da Rua Manuel de Carvalho até a parede (a 4 m do prédio, que o mapa tem) */
const AFL_CORREDOR = [[-92, 96], [-60, 96], [-49, 70], [-50, 62], [-58, 53], [-70, 56], [-77, 64], [-74, 79], [-90, 84]];

/* o Castelão (dono, 18/11/2026): os trechos do lance de baixo entre os quatro vãos dos escanteios (o canto fica a uns 34° do
   eixo), a lateral sul de quatro lances, o camarote e o lance de cima */
/* OS VÃOS DOS ESCANTEIOS (dono, 18/11/2026: "Os vãos na parte inferior existem nos 4 escanteios. Na parte superior só nos
   2"; os ângulos saem dos mapas de setores que ele mandou — o norte do mapa fica à esquerda da tela, então a lateral Oeste,
   a Premium dos camarotes, é a de baixo). Do lado da Bossa Nova (em cima na tela) o vão é quase radial e só corta o lance de
   baixo, em 38° e 143,5°. Do lado dos camarotes o vão é uma faixa RETA, perpendicular à lateral (`corteDe`/`corteAte`, em u),
   e o de cima NÃO continua o de baixo ("os vãos da superior da lateral sul não estão alinhados com os inferiores"): o de baixo
   encosta no canto do campo (u de 46,5 a 50 m) e o de cima fica uns 6 m mais pra fora (de 52,5 a 56 m). Os ângulos aqui são
   só a referência, onde a reta passa no meio da fundura */
const CAST_VB = [46.5, 50], CAST_VC = [52.5, 56];
const CAST_CANTOS = [[-43.2, 36, { corteDe: CAST_VB[1] }], [40, 141.5], [145.5, 223.2, { corteAte: -CAST_VB[1] }], [225.3, 314.7, { corteDe: -CAST_VB[0], corteAte: CAST_VB[0] }]];
const CAST_VAOS_BAIXO = [[36, 40], [141.5, 145.5], [223.2, 225.3, { corteDe: -CAST_VB[1], corteAte: -CAST_VB[0] }], [314.7, 316.8, { corteDe: CAST_VB[0], corteAte: CAST_VB[1] }]];
const CAST_VAOS = [[236.6, 238.3, { corteDe: -CAST_VC[1], corteAte: -CAST_VC[0] }], [301.7, 303.4, { corteDe: CAST_VC[0], corteAte: CAST_VC[1] }]];
/* (a lateral sul de quatro lances vai de vão a vão, como na foto do canto: os camarotes chegam até o vão do escanteio) */
const CAST_SUL = [238.3, 301.7], CAST_SUL_CORTE = { corteDe: -CAST_VC[0], corteAte: CAST_VC[0] };
/* (os dois níveis de camarote vão mais longe na ponta sul, até onde começa o lance de cima do canto: no print do canto sul,
   dono 22/12/2026, a laje do primeiro nível acaba a 50,8° do eixo, vista do meio do campo, e a do segundo a 53,2° — com o
   corte em 52,5 m elas paravam uns 60 px antes. Na ponta norte o corte em −52,5 m já batia com o print do canto norte) */
const CAST_CAM_CORTE = { corteDe: -CAST_VC[0], corteAte: CAST_VC[1] };
/* (o vidro das salas dos camarotes, visto de dentro: quase preto, com o verde só de leve — os prints, 22/12/2026) */
const CAST_VIDRO_SALA = '#26302e';
/* o vidro VERDE-ESCURO dos camarotes (dono, 18/11/2026: "A fachada da parte do camarote é um vidro de cor verde escuro") */
/* (dono, 22/12/2026, com as fotos de frente: "Essa parte central é um vitral verde" — o verde-escuro de 18/11 volta) */
const CAST_VIDRO = '#28453e';
/* o camarote: quatro fileiras de cadeira na frente das salas de vidro, separadas pelos montantes claros (a foto do canto sul) */
/* (as salas são estreitas, uns 3 m cada uma — a foto da lateral oeste vista do leste, 22/12/2026) */
/* (dono, 22/12/2026: "Os camarotes ainda são diferentes da realidade" — no print do meio do campo pro oeste os montantes são
   finos, um a cada 66 px no primeiro nível e a cada 63 px no segundo, com seis cadeiras de um e sete do outro entre dois; as
   pontas dos níveis, nos prints dos cantos, são de concreto claro) */
const CAST_CAMAROTE = { cor: '#e4e6e0', cor2: '#cfd5d0', padrao: 'mosaico', mistura: 0.2, corredor: 0, vomitorios: false, paredeAtras: true,
  corFachada: CAST_VIDRO_SALA, corLado: '#cfd2cf', encostoEmPe: true, montantes: { cada: 3, cor: '#d9dbd6' } };
/* (as bocas do lance de cima com a escada em Y — dono, 18/11/2026: "Observe que as escadas são em Y": da boca pra baixo
   desce uma escada só, e pra cima sobem duas, uma de cada lado do patamar) */
/* (as cadeiras cinza-claro, quase brancas, das fotos do meio do campo, 22/12/2026) */
/* (OS PRINTS DE DENTRO, 22/12/2026: a boca abre a uns 30% da fundura, com a caixa de uns 3 m e a PLACA VERDE de saída no
   parapeito em cima dela; da boca pra baixo desce uma escada só e pra cima sobem duas, a uns 5 m uma da outra. Atrás da última
   fileira, o muro claro até 25 m e a viga escura até 27,4 m) */
const CAST_CIMA = { cor: '#d3d7d4', cor2: '#b9c0bd', padrao: 'mosaico', mistura: 0.3, parapeito: 4.1, faixasFundo: [[25, '#c4c7c3'], [27.4, '#2b2d2f']], corEscada: '#a29d93',
  vomitorios: { f: 0.4, cada: 1, emY: true, asa: 1, larg: 3, fundo: 2.6, placa: '#1f6e4a', corParapeito: '#dcddd8', corPatamar: '#aaa59b' } };
const CAST_FASCIA = { forma: 'raios', a: 98.3, b: 70.0, raios: [98.3, 98.3, 98.3, 98.2, 98.1, 98.0, 97.9, 97.9, 97.9, 97.8, 97.7, 97.4, 96.9, 96.1, 95.0, 93.5, 91.6, 89.5, 87.0, 84.5, 81.9, 79.4, 77.0, 75.0, 73.3, 72.0, 71.0, 70.4, 70.0, 70.0, 70.0, 70.2, 70.3, 70.6, 70.8, 71.2, 71.6, 72.2, 73.0, 74.0, 75.3, 76.9, 78.8, 80.8, 82.9, 85.2, 87.3, 89.4, 91.2, 92.8, 94.1, 95.1, 95.8, 96.2, 96.4, 96.4, 96.3, 96.2, 96.0, 95.9, 95.9, 95.9, 96.0, 96.2, 96.3, 96.4, 96.4, 96.2, 95.8, 95.1, 94.1, 92.8, 91.2, 89.4, 87.3, 85.2, 82.9, 80.8, 78.8, 76.9, 75.3, 74.0, 73.0, 72.2, 71.6, 71.2, 70.8, 70.6, 70.3, 70.2, 70.0, 70.0, 70.0, 70.4, 71.0, 72.0, 73.3, 75.0, 77.0, 79.4, 81.9, 84.5, 87.0, 89.5, 91.6, 93.5, 95.0, 96.1, 96.9, 97.4, 97.7, 97.8, 97.9, 97.9, 97.9, 98.0, 98.1, 98.2, 98.3, 98.3] };
const CAST_VIGA = { forma: 'raios', a: 125.0, b: 99.3, raios: [125.0, 125.0, 124.8, 124.6, 124.4, 124.2, 124.0, 123.9, 123.8, 123.7, 123.6, 123.3, 122.8, 122.0, 120.8, 119.2, 117.3, 115.2, 112.8, 110.3, 108.0, 105.7, 103.8, 102.2, 101.1, 100.2, 99.7, 99.5, 99.4, 99.3, 99.3, 99.2, 99.0, 98.9, 98.8, 98.9, 99.2, 99.8, 100.8, 102.2, 104.0, 106.1, 108.5, 110.9, 113.3, 115.7, 117.7, 119.5, 120.9, 122.0, 122.7, 123.1, 123.3, 123.3, 123.2, 123.0, 122.8, 122.7, 122.6, 122.5, 122.5, 122.5, 122.6, 122.7, 122.8, 123.0, 123.2, 123.3, 123.3, 123.1, 122.7, 122.0, 120.9, 119.5, 117.7, 115.7, 113.3, 110.9, 108.5, 106.1, 104.0, 102.2, 100.8, 99.8, 99.2, 98.9, 98.8, 98.9, 99.0, 99.2, 99.3, 99.3, 99.4, 99.5, 99.7, 100.2, 101.1, 102.2, 103.8, 105.7, 108.0, 110.3, 112.8, 115.2, 117.3, 119.2, 120.8, 122.0, 122.8, 123.3, 123.6, 123.7, 123.8, 123.9, 124.0, 124.2, 124.4, 124.6, 124.8, 125.0] };
const CAST_COB = { forma: 'raios', a: 133.7, b: 107.7, raios: [133.7, 133.7, 133.7, 133.7, 133.7, 133.7, 133.8, 133.8, 133.8, 133.8, 133.5, 133.1, 132.4, 131.3, 129.9, 128.2, 126.1, 123.8, 121.4, 118.9, 116.5, 114.3, 112.4, 110.9, 109.7, 108.8, 108.2, 107.9, 107.7, 107.7, 107.7, 107.7, 107.7, 107.8, 108.0, 108.3, 108.9, 109.8, 111.0, 112.5, 114.3, 116.3, 118.5, 120.7, 122.9, 124.9, 126.7, 128.1, 129.3, 130.1, 130.7, 131.0, 131.1, 131.1, 131.1, 131.0, 130.9, 130.8, 130.7, 130.7, 130.7, 130.7, 130.7, 130.8, 130.9, 131.0, 131.1, 131.1, 131.1, 131.0, 130.7, 130.1, 129.3, 128.1, 126.7, 124.9, 122.9, 120.7, 118.5, 116.3, 114.3, 112.5, 111.0, 109.8, 108.9, 108.3, 108.0, 107.8, 107.7, 107.7, 107.7, 107.7, 107.7, 107.9, 108.2, 108.8, 109.7, 110.9, 112.4, 114.3, 116.5, 118.9, 121.4, 123.8, 126.1, 128.2, 129.9, 131.3, 132.4, 133.1, 133.5, 133.8, 133.8, 133.8, 133.8, 133.7, 133.7, 133.7, 133.7, 133.7] };
/* AS CURVAS MEDIDAS NOS PRINTS DE DENTRO (dono, 22/12/2026, com os 12 prints do meio do campo: "Corrija os lances de
   arquibancada com as escadas entre os lances pra ficar batendo com os prints internos do estádio"): as 12 fotos, calibradas
   pelas linhas do gramado, viraram uma faixa de 360° em volta do meio do campo; nela se mediu, ângulo a ângulo, a altura no céu
   do pé da fáscia do lance de cima (que fica a 9,5 m do chão), do alto da viga atrás da última fileira (27,4 m) e da beira da
   cobertura em cima da faixa clara (32,4 m) — e daí a distância de cada uma. Um raio a cada 3°, a partir do gol sul; leste e
   oeste iguais, mas os cantos do lado sul são bem mais cheios que os do norte (a fáscia passa 8 m mais longe a 45° que a 135°) */
const castMais = (c, d) => ({ forma: 'raios', a: c.a + d, b: c.b + d, raios: c.raios.map(r => Math.round((r + d) * 10) / 10) });
/* o muro da frente do lance de baixo (a foto de trás do gol norte, 22/12/2026, calibrada pelas linhas do campo): 66 m do meio
   do campo atrás dos gols, 46 m nas laterais e o canto de uns 20 m */
const CAST_MURO = { a: 66, b: 46, r: 20 };
/* AS ESCADAS DO LANCE DE BAIXO ABREM EM LEQUE (os prints do meio do campo, 22/12/2026, com a câmera de cada um calibrada: o pé
   e o alto de cada escada medidos no print e o lugar, o passo e o leque ajustados até a linha projetada cair em cima, com
   uns 4 a 6 px de erro). Vista do meio, cada escada sobe quase em pé, fechando um pouco pro centro da foto — nem no raio do
   meio do campo, nem em esquadro com o muro: o leque sai de um ponto no eixo, ATRÁS do meio do campo, do outro lado (`foco:
   [ângulo, distância]` no trecho) — 30 m atrás do gol norte, 20 m atrás do sul, 160 m no leste (quase em esquadro) e 90 m no
   oeste. Os lugares, no pé de cada uma:
   - atrás de cada gol, com o gol no meio de duas: a ±5° e daí a cada 9,6° no norte e 9,2° no sul;
   - nas laterais, a conta é em METROS AO LONGO DO MURO RETO (a 46 m do meio do campo), não em graus: no leste uma no meio do
     campo e as outras a cada 14,4 m; no oeste o túnel dos jogadores fica no meio de duas, a 6,6 m dele, e as outras a cada
     17,8 m */
const castLeque = (centro, ini, passo, n) => { const out = []; for (let k = 0; k < n; k++) out.push(centro + ini + passo * k, centro - ini - passo * k); return out.filter((a, i, l) => l.indexOf(a) === i); };
const castLequeMuro = (centro, ini, passo, n, d = CAST_MURO.b) => [].concat(...Array.from({ length: n }, (_, k) => { const g = Math.atan((ini + passo * k) / d) * 180 / Math.PI; return g ? [centro + g, centro - g] : [centro]; }));
const CAST_ESC_NORTE = castLeque(180, 5, 9.6, 5), CAST_ESC_SUL = castLeque(0, 5, 9.2, 5), CAST_ESC_LESTE = castLequeMuro(90, 0, 14.4, 4), CAST_ESC_OESTE = castLequeMuro(270, 6.6, 17.8, 3);
/* AS BOCAS DO LANCE DE CIMA, nos ângulos medidos nos prints (a placa verde de cada uma): atrás do gol norte em 162,5°, 174,2°,
   185,6° e 197,3° (o gol no meio de duas), no canto em 119,6°–152°, na lateral leste em 28,4°–105,5° (uma no meio do campo);
   o outro lado do eixo e o sul, pelo espelho */
const CAST_BOCAS = [5.8, 17.4, 28.2, 38.1, 49.8, 60.5, 74.8, 90].flatMap(a => [a, 180 - a, 180 + a, -a]).filter((a, i, l) => l.indexOf(a) === i);
/* o fundo do lance de baixo: atrás dos gols os painéis BRANCOS entre postes escuros (o fundo claro na foto de trás do gol e
   na da lateral); nas laterais, escuro */
const CAST_BAIXO = { cor: '#dfe2dc', cor2: '#c3cbc6', padrao: 'mosaico', mistura: 0.3, vomitorios: false, paredeAtras: true, parapeito: 0.95, corEscada: '#8c6650' };
const CAST_FUNDO_BRANCO = { corFachada: '#e8e9e5', montantes: { cada: 2.6, cor: '#3d4043' } }, CAST_FUNDO_ESCURO = { corFachada: '#3a3d40' };
const CAST_FORRO = { larg: 12, cor: '#3b3d3f', fundo: '#232527' };

export const FICHAS = {
  /* ARENA CASTELÃO (Fortaleza e Ceará) — o eixo do campo é norte-sul; o norte
     fica à esquerda da imagem. Anel oval fechado, dois lances, cobertura
     branca em volta toda, fachada escura com os 60 pilares brancos inclinados. */
  'estadio-castelao': {
    id: 'estadio-castelao', alambrado: false, muro: false, nome: 'Arena Castelão', clubes: ['fortaleza', 'ceara'], norte: 185.0, vazado: 0.2,
    chao: { cor: '#8f8d86', esplanada: { a: 182, b: 156, forma: 'elipse' }, corEsplanada: '#d6cfb9' },
    campo: { corMargem: '#66774f', faixas: { n: 20, cores: ['#71825a', '#677850'] }, linha: 0.06 },
    corMureta: '#e4e2da',
    aneis: [
      /* o lance de baixo: entra-se por CIMA, pelo anel de circulação atrás da última fileira (dono, 15/11/2026, com o corte
         da parte central: "normalmente as arquibancadas inferiores de estádios de dois andares são acessadas pelo topo do
         setor"). Sem boca nenhuma (dono, 15/11/2026: tirar também as poucas que tinham ficado na frente); do pedido antigo
         dele fica o corredor do alambrado.
         OS QUATRO ESCANTEIOS SEM ARQUIBANCADA EMBAIXO (dono, 18/11/2026, com fotos de dentro e a panorâmica; o lance de cima só
         tem o vão nos dois cantos da lateral sul): o lance de baixo para em cada canto num vão de uns 6 m — o túnel da rampa que
         desce até o gramado, com a escada de cada lado.
         PELOS PRINTS DE DENTRO E PELA FOTO DE TRÁS DO GOL NORTE (dono, 22/12/2026): o muro da frente fica bem mais longe do
         gramado (66 m e 46 m do meio do campo), cinza de 1,5 m com o pé marrom; o lance sobe reto, em esquadro com o muro, até
         passar uns 3 m por baixo da fáscia do lance de cima, com o fundo a 7,4 m nas laterais e 8,4 m atrás dos gols (onde ficam os painéis
         brancos); no oeste, debaixo dos camarotes, ele vai mais fundo e mais alto. As escadas, nos lugares dos prints */
      { dentro: CAST_MURO, fora: castMais(CAST_FASCIA, 3), h: [0.5, 7.4], corredorFrente: 1.2, passoFileira: 0.8, muretaAlt: 1, rodape: [0.45, '#4b3d33'], corMureta: '#a5a8a6',
        trechos: [
          { de: -43.2, ate: 36, corteDe: CAST_VB[1], corteFaixa: 6, foco: [180, 20], h: [0.5, 7.9], escadasEm: CAST_ESC_SUL, ...CAST_BAIXO, ...CAST_FUNDO_BRANCO },
          { de: 40, ate: 141.5, foco: [270, 160], h: [0.5, 8.1], escadasEm: CAST_ESC_LESTE, ...CAST_BAIXO, ...CAST_FUNDO_ESCURO },
          { de: 145.5, ate: 223.2, corteAte: -CAST_VB[1], corteFaixa: 6, foco: [0, 30], h: [0.5, 7.9], escadasEm: CAST_ESC_NORTE, ...CAST_BAIXO, ...CAST_FUNDO_BRANCO },
          { de: 225.3, ate: 314.7, corteDe: -CAST_VB[0], corteAte: CAST_VB[0], corteFaixa: 6, foco: [90, 90], fora: castMais(CAST_FASCIA, 9.5), h: [0.5, 8.75], escadasEm: CAST_ESC_OESTE, ...CAST_BAIXO, ...CAST_FUNDO_ESCURO }]
          .concat(CAST_VAOS_BAIXO.map(([de, ate, c]) => ({ de, ate, ...c, tipo: 'passagem', cor: '#b9b7ae' }))) },
      /* A LATERAL SUL TEM QUATRO LANCES (dono, 18/11/2026: "a arquibancada lateral a sul de quem está vendo a tela do jogo.
         Ela tem 4 lances de arquibancada, com as duas do meio sendo camarotes"): no meio da lateral de baixo, entre o lance
         de baixo e o de cima, dois lances rasos de camarote — fileiras de cadeira na frente do vidro escuro das salas, uma sala
         separada da outra por um montante claro.
         OS CAMAROTES EM DEGRAU (dono, 22/12/2026: "Os camarotes ainda são diferentes da realidade"; medido no print do meio do
         campo pro oeste, com a câmera calibrada pelas linhas do gramado, e conferido nos dos dois cantos): cada nível é uma LAJE
         FINA clara — a mureta baixa, de uns 0,7 m, que não esconde as cadeiras — e em cima dela as fileiras de cadeira brancas,
         íngremes (meio metro de uma pra outra), e o vidro escuro das salas até a laje de cima. No print, a laje do primeiro nível
         ocupa de 1051 a 1065 px, as três fileiras de 1028 a 1051 e o vidro até 1015; a do segundo, de 1000 a 1015, com duas
         fileiras e o vidro até 971; a frente do lance de cima, de 958 a 971. A fundura sai dos montantes, que caem nas mesmas retas
         nos dois níveis (66 px e 63 px de um a outro: o segundo nível fica uns 4 m atrás do primeiro); a primeira laje fica na
         linha da fáscia do lance de cima e na mesma altura dela (9,75 a 10,47 m), a segunda 4 m atrás (12,76 a 13,68 m). O alto
         do vidro de cada nível acompanha a visada do meio do campo pra beira de baixo da laje de cima; as salas do segundo nível
         ganham o teto até a frente do lance de cima, 5,4 m atrás */
      { dentro: CAST_FASCIA, fora: castMais(CAST_FASCIA, 4), normal: true, h: [10.05, 11.55], nFileiras: 3, corredorFrente: 0.85, frenteDe: 9.75, muretaAlt: 0.42, forro: CAST_FORRO, corMureta: '#d3d6d3',
        /* (a `celula` e os `montantes` vão em metros de ANTES do esticão do corte reto, que alarga as células uns 37% no primeiro
           nível e 29% no segundo: no fim saem cadeiras de 0,58 m e de 0,50 m — 11 px e 9,5 px no print — e um montante a cada
           3,5 m, com seis cadeiras de um lado e sete do outro) */
        trechos: [{ de: CAST_SUL[0], ate: CAST_SUL[1], ...CAST_CAM_CORTE, ...CAST_CAMAROTE, celula: 0.423, montantes: { cada: 2.53, larg: 0.1, cor: '#d9dbd6' }, parapeito: 1.21, paredeDe: 10.05 },
          { de: CAST_SUL[1], ate: CAST_SUL[0] + 360, tipo: 'vazio' }] },
      { dentro: castMais(CAST_FASCIA, 4), fora: castMais(CAST_FASCIA, 6.6), normal: true, h: [13.2, 14.2], nFileiras: 2, corredorFrente: 0.8, frenteDe: 12.76, muretaAlt: 0.48, forro: { larg: 6, cor: '#4a4c4e' }, corMureta: '#d3d6d3',
        /* (o segundo nível acaba um pouco antes do primeiro nas duas pontas: nos prints dos cantos, a 127,6° e a 53,2° do eixo) */
        trechos: [{ de: CAST_SUL[0], ate: CAST_SUL[1], corteDe: -51.2, corteAte: 55.3, ...CAST_CAMAROTE, celula: 0.388, montantes: { cada: 2.71, larg: 0.1, cor: '#d9dbd6' }, parapeito: 1.39, paredeDe: 13.2,
          teto: { larg: 5.4, cor: '#9a9d9b' } }, { de: CAST_SUL[1], ate: CAST_SUL[0] + 360, tipo: 'vazio' }] },
      /* O LANCE DE CIMA (os prints de dentro, 22/12/2026): a frente é a FÁSCIA clara suspensa, de 9,5 a 10,6 m, com a laje
         escura por baixo; sobe em esquadro com ela, 33 fileiras até 23,3 m, e atrás da última vêm o muro claro e a viga escura
         (até 27,4 m). As bocas nos ângulos dos prints. Os escanteios do lado dos camarotes ainda cortam o lance de cima (a
         lateral é um bloco e o de trás do gol é outro, com o vão escuro entre eles — a foto do canto sul, 18/11/2026); o corte
         reto fica só no trechinho do canto, pra não entortar as colunas atrás dos gols. Na lateral oeste ele começa atrás da
         terceira laje dos camarotes: nove fileiras rasas e, no fundo, as cabines de imprensa de vidro azulado debaixo da viga.
         (dono, 22/12/2026: "Os camarotes ainda são diferentes da realidade" — no print do meio do campo pro oeste o lance de cima
         da lateral oeste tem umas 17 fileiras, 3 px cada uma, da frente, de 958 a 971 px, até a última, em 900; as bocas são as
         dos outros lados, pelo espelho (a placa verde no meio do campo e a 15° pra cada lado). Atrás da última fileira não há
         vidro azul nem montante: o muro escuro, um friso claro em 866–871 px e a viga escura até 850 px — a viga com os 27,4 m
         dos outros lados fica a 96 m. As cabines de imprensa são só um bloco no meio, que fica nos `blocos`) */
      { dentro: CAST_FASCIA, fora: CAST_VIGA, normal: true, h: [9.5, 23.3], nFileiras: 33, corredorFrente: 1.2, frenteDe: 9.5, muretaAlt: 1.1, forro: CAST_FORRO, corMureta: '#d5d8d5',
        trechos: [
          { de: -56.6, ate: -36, corteDe: CAST_VC[1], escadasEm: CAST_BOCAS, ...CAST_CIMA },
          { de: -36, ate: 216, escadasEm: CAST_BOCAS, ...CAST_CIMA },
          { de: 216, ate: 236.6, corteAte: -CAST_VC[1], escadasEm: CAST_BOCAS, ...CAST_CIMA },
          { de: CAST_SUL[0], ate: CAST_SUL[1], ...CAST_SUL_CORTE, ...CAST_CIMA, dentro: castMais(CAST_FASCIA, 12), fora: castMais(CAST_FASCIA, 26), h: [16.9, 23.16], nFileiras: 17, corredorFrente: 1, frenteDe: 15.59, muretaAlt: 0.52, forro: null,
            corteFaixa: 6, escadasEm: CAST_BOCAS, vomitorios: { f: 0.12, cada: 1, emY: true, asa: 1, larg: 2.6, fundo: 2.6, placa: '#1f6e4a', corParapeito: '#9ea3a0', corPatamar: '#8f938f' },
            parapeito: 4.24, faixasFundo: [[24.5, '#5b625e'], [26.1, '#2d3031'], [26.45, '#8d918b'], [27.4, '#2b2d2f']] },
          ...CAST_VAOS.map(([de, ate, c]) => ({ de, ate, ...c, tipo: 'passagem', alt: 9.5, paredeAte: 27.4, cor: '#5f6262', corFachada: '#3d4144' }))] }
    ],
    /* A COBERTURA É UMA PEÇA SÓ, INDEPENDENTE DOS LANCES (dono, 18/11/2026, com a foto aérea: "Veja a imagem da cobertura e
       replique fielmente"). Quando a lateral sul ganhou os camarotes, a cobertura ia junto com o lance de cima e a boca do
       telhado afundou ali; agora ela é o anel da foto: oval, branca e lisa por fora, com a faixa de placas translúcidas
       acinzentadas na beira de dentro (um quarto da largura), a boca oval por cima da frente do lance de cima e a beira de
       fora rente à fachada, com as treliças brancas logo por fora. Ela SOBE da beira de fora (38,5 m, logo acima do vidro) pra
       de dentro (44 m), como na foto de lado */
    /* A BOCA É BEM MENOR (dono, 22/12/2026, com as 12 fotos do meio do campo e as aéreas: "Dentro do estádio tá Bugado"): a
       cobertura não para em cima da frente do lance de cima — ela avança até quase em cima da frente do lance de baixo, e do
       meio do campo o forro cinza com as treliças ocupa o alto da vista inteira. Nas fotos aéreas a boca tem uns 53% do
       comprimento e 45% da largura do estádio; medindo nas fotos do meio do campo o ângulo da beira da boca (48° acima do
       horizonte de frente pra lateral, 42° de frente pro gol) e das treliças da beira do forro (44° e 35°), e acertando com as
       aéreas, a boca fica em 66 por 49 m de meia-medida e a beira de dentro sobe até 48 m: a cobertura é uma cúpula que sobe
       de fora pra dentro */
    /* (A BEIRA DE FORA DESCE: nos prints de dentro, entre a viga e a cobertura aparece a faixa clara da fachada, e a beira da
       cobertura passa em cima dela a 32,4 m — dono, 22/12/2026. A beira de fora fica rente à fachada, a 34 m, com a testeira
       de 1,6 m; a de dentro continua a 48 m) */
    /* (a beira de fora da telha é a ponta de cima do capuz da fachada, 4,1 - 7 m do contorno dela, a 35,2 m — sem testeira:
       a telha vira o capuz; a beira de dentro continua a 48 m) */
    /* A BOCA E A ALTURA, REMEDIDAS (22/12/2026, com as câmeras dos 12 prints calibradas pelas linhas do gramado e o satélite):
       os ângulos de antes tinham sido lidos sem a câmera calibrada. Do meio do campo só se mede o ÂNGULO de cada beira; a
       DISTÂNCIA sai do satélite, a 2 px/m — a beira da boca em 24 direções, do escuro das cadeiras pro claro da telha: 71,5 por
       48 m de meia-medida, canto de raio 39 (erro de 1,4 m; o 66 por 49 de antes errava 3 m), e a faixa translúcida até uns
       86 m no eixo do campo e 64 m no atravessado (15 m de largura). Com isso, os ângulos dos prints põem a beira da boca a
       44 m (29,8° e 30,5° acima do horizonte nos prints dos gols) e a treliça da beira da faixa embaixo a uns 38 m (22,3° e
       29,8° nos prints do gol norte e da lateral leste): a cobertura sobe só 8,8 m da beira de fora pra de dentro, e não 12,8
       — como a foto de lado já dava (44 m) */
    coberturasAnel: [{ dentro: { a: 71.5, b: 48, r: 39 }, fora: castMais(CAST_COB, -6.6), h: 35.2, cai: -8.8, n: 120,
      cor: '#f5f5f1', cor2: '#eef0ee', corNervura: '#e1e4e2', larguraNervura: 0.1, corBaixo: '#c2c1b8',
      bordaDentro: { larg: 15, cor: '#9aa5ad', corBaixo: '#dfe3e4', luz: 0.75, grade: { voltas: 5, cor: '#f8f8f6' } }, beiral: [0.2, 0.9],
      trelicasBaixo: { alt: 1.6, cor: '#77786f', cada: 2, voltas: [0.5] }, trelicaBorda: { alt: 3.2, cor: '#cfd1cc' } }],
    /* o anel de vidro claro atrás da última fileira do lance de cima, com os refletores pretos em cima (as 12 fotos de dentro) */
    /* (pelos prints, 22/12/2026: é a fachada vista por dentro, entre o alto da viga, a 27,4 m, e a beira da cobertura, a 32,4 m;
       as corcovas escuras em cima dela vêm a cada 6°) */
    /* (o anel é o capuz da fachada visto por dentro: `naFachada` o encosta nele, seguindo a curva) */
    anelLuz: { contorno: castMais(CAST_COB, -0.5), naFachada: true, h: [27.4, 32.4], cor: '#c4d2da', luz: 0.55, n: 60, hRef: 32, recuo: 1.0 },
    /* OS DOIS TELÕES pendurados debaixo da cobertura, um atrás de cada gol (as fotos do meio do campo, 22/12/2026) */
    /* (MEDIDOS nos prints 0 e 6, com a câmera calibrada pelas linhas do gramado, 22/12/2026: o telão ocupa de 474 a 670 px e de
       796 a 898 px no print pro gol norte, e de 248 a 463 e de 595 a 725 no do gol sul. Do meio do campo só se mede o ângulo:
       ele fica pendurado logo embaixo da treliça da beira da faixa translúcida da cobertura, a 87,5 m do meio do campo, em cima
       do lance de cima — com 12,9 m por 6,9 m, a base a 31 m e a faixa clara de baixo. Antes ficava a 63 m, com 15 por 8,5 m,
       e saía grande e alto demais nos prints) */
    blocos: [{ u: 87.5, v: 0.8, w: 0.8, d: 12.9, h: 6.9, y: 31, cor: '#1d1f22', cobertura: true }, { u: -87.5, v: 0.3, w: 0.8, d: 12.9, h: 6.9, y: 31, cor: '#1d1f22', cobertura: true },
      { u: 87.5, v: 0.8, w: 0.6, d: 12.9, h: 0.9, y: 30.1, cor: '#c9ccc8', cobertura: true }, { u: -87.5, v: 0.3, w: 0.6, d: 12.9, h: 0.9, y: 30.1, cor: '#c9ccc8', cobertura: true },
      /* (o TÚNEL DOS JOGADORES, no meio da lateral oeste: a boca escura com a moldura branca, saindo da frente do lance de baixo —
         o print do meio do campo pro oeste, 22/12/2026, medido com a câmera calibrada: 5,4 m de largura por 2,8 m de altura, a
         boca de uns 4,2 por 2,1 m) */
      { u: 0, v: -47.6, w: 5.6, d: 3.4, h: 2.9, cor: '#eef0ee' }, { u: 0, v: -46.0, w: 4.2, d: 0.3, h: 2.1, cor: '#1c1e20' },
      /* (AS CABINES DE IMPRENSA, só no meio do alto do lance de cima da lateral oeste — dono, 22/12/2026: "Os camarotes ainda são
         diferentes da realidade"; medidas no print do meio do campo pro oeste, de 512 a 792 px e de 880 a 918 px, postas a 93 m:
         um bloco cinza de uns 19 m em cima das últimas fileiras, com duas janelas escuras compridas de peitoril claro e, no meio,
         as duas portas azuladas onde chegam as escadas em Y da boca do meio) */
      { u: -0.6, v: -94.6, w: 19.2, d: 3.2, h: 2.8, y: 21.9, cor: '#6e7577' },
      { u: 5.65, v: -92.95, w: 5.9, d: 0.1, h: 0.72, y: 22.58, cor: '#15191f' }, { u: -6.3, v: -92.95, w: 6.0, d: 0.1, h: 0.75, y: 22.55, cor: '#15191f' },
      { u: 5.35, v: -92.9, w: 7.25, d: 0.2, h: 0.5, y: 22.08, cor: '#c3cfdf' }, { u: -6.55, v: -92.9, w: 7.1, d: 0.2, h: 0.5, y: 22.08, cor: '#c3cfdf' },
      { u: 0.95, v: -92.95, w: 1.55, d: 0.1, h: 1.7, y: 22.45, cor: '#8ea6c2' }, { u: -2.27, v: -92.95, w: 1.45, d: 0.1, h: 1.7, y: 22.45, cor: '#8ea6c2' },
      { u: -0.66, v: -92.95, w: 1.7, d: 0.1, h: 0.85, y: 22.18, cor: '#14161a' }],
    /* A FACHADA (dono, 18/11/2026, com a foto de perto: "parece um metal encaixado um no outro entre as treliças. A fachada
       da parte do camarote é um vidro de cor verde escuro"): placas de metal cinza em fileiras, uma encaixada na outra; na
       lateral sul, a dos camarotes, o vidro verde-escuro. AS TRELIÇAS NÃO FAZEM CURVA ("é apontada pra cima"): cada uma sobe
       reta do chão, por fora da fachada, mais larga embaixo do meio, passa rente à beira do telhado e termina numa ponta uns 14 m
       acima dele, presa à beira por uma treliçinha deitada.
       A FACHADA EM TIGELA (dono, 22/12/2026, com três fotos aéreas: "replique fielmente"): a parede sai quase a prumo do chão e
       abre pra fora até encostar na beira da cobertura (4 m a mais na altura dela), e as treliças vêm junto, a uns 6 m do
       vidro — de longe elas desenham o arco da tigela; a ponta continua passando a beira do telhado */
    /* O VITRAL (dono, 22/12/2026: "Essa parte central é um vitral verde"): no meio da lateral dos camarotes, de 237,5° a 302,5°
       (o satélite: a faixa de vidro azulado vista de cima vai de 34,5° de um lado a 34,5° do outro, medida do meio do campo — as pontas, abaixo;
       a foto de frente: 10 nervuras brancas e 11 vãos de vidro, o meio num vão). Verde-escuro quase azulado, clareando pro
       alto onde espelha o céu. (Antes ia de 213° a 327°, a lateral inteira dos camarotes, com o dobro de nervuras da foto: o
       anel de dentro dos camarotes vai até lá, o vidro de fora não.)
       O VIDRO POR FORA DAS TRELIÇAS (dono, 22/12/2026, com duas fotos de perto e uma aérea: "a treliça da área da fachada de
       vidro verde passa por dentro do vidro, ela é uma treliça com o layout igual o das demais"; "são 60 treliças no total"):
       as treliças do vitral são as mesmas das outras, do chão até a ponta, e o vidro passa POR FORA delas, colado na corda
       de fora (`envolve`, 0,6 m) — do forro do térreo, a 9,5 m, como no resto da volta, até o alto da fachada. Por isso, de
       longe, cada treliça vira uma nervura branca no vidro; embaixo do vidro aparecem os pés dela, em V, até o chão (as
       fotos de perto); em cima, ela sai do vidro e segue em lança. O satélite confirma: vista de cima, a faixa de vidro vai
       até uns 14 m fora do contorno, onde terminam as treliças. Em cima do vidro, a TAMPA da cor do telhado vai até a beira
       da cobertura. AS PONTAS (a foto da ponta do vitral e a aérea): a treliça da ponta (237° e 303°) fica FORA do vidro,
       branca e inteira, com o vidro começando colado nela, do lado de dentro — por isso o vitral vai de 237,5° a 302,5°
       (o meio das células): a primeira e a última célula de placa depois da folga da treliça da ponta. Na ponta do vidro,
       a BEIRA cinza-azulada, uns 2,5 m de largura no plano radial, e daí até a fachada comum o vão escuro com o LEQUE de
       barras brancas saindo de um cubo na fachada e abrindo até a beira (`beira`, `corTampa`, `leque`) */
    /* (A FACHADA SOLTA DA ARQUIBANCADA, 22/12/2026: corre no contorno dela, uns 6 m por fora da viga do lance de cima — por
       dentro é a faixa clara dos prints —, do chão até a beira da cobertura) */
    /* O PERFIL DA FACHADA (dono, 22/12/2026, com a foto da esplanada norte circulada: "Observe o formato dessa fachada pra
       replicar melhor"; e o corte do projeto e o infográfico): a tigela estava errada no alto. De baixo pra cima:
       - o TÉRREO recuado e escuro, no contorno, com a laje do primeiro piso saindo 1,4 m em faixa clara, de 4,3 a 5,6 m;
       - o forro, a 9,5 m, e daí a FAIXA de placas de inox furadas, 5 m pra fora do contorno, em duas fileiras, até 21 m;
         atrás de cada treliça a faixa recua num vão de 3,6 m, e entre duas treliças vão quatro pedaços de placa;
       - a partir de 15 m a fachada começa a DEITAR pra dentro num arco de círculo, cada vez mais, até a beira da cobertura a
         35,2 m, 7,9 m pra dentro da faixa, chegando lá a uns 43° da vertical (o perfil da ponta norte na foto de frente do
         vitral, medido ponto a ponto; o corte do projeto). Acima das placas claras, de 21 m pra cima, é o CAPUZ escuro com
         a grade clara dos caixilhos. Por dentro, o capuz é o anel claro dos prints;
       - o vitral passa por fora das treliças (o comentário dele, acima) */
    fachada: { contorno: castMais(CAST_COB, -3.7), h: 35.2, vitral: { de: 237.5, ate: 302.5, base: 9.5, envolve: 0.6, cor: '#1c3232', cor2: '#7f989b', corBase: '#2a2e30', corTampa: '#202529', beira: { larg: 2.5, cor: '#4a5560' }, corTopo: '#f5f5f1', nervura: { cor: '#eceeee', larg: 0.8 }, leque: { n: 8, cor: '#eef0f0' } },
      cor: '#9ea3a6', celas: { folga: 3.6, n: 4 },
      /* (a baia entre duas treliças, de perto na foto da esplanada — dono, 22/12/2026: "Observe o formato dessa fachada pra
         replicar melhor": embaixo o térreo escuro e recuado, com a laje clara do primeiro andar saindo 1,4 m (a placa verde
         fica nela) e uma viga mais baixa; a faixa de placas furadas em duas fileiras, com a moldura clara em volta e no meio
         e oito placas estreitas por baia; atrás de cada treliça a faixa recua e fica no escuro; e o capuz, mais escuro, com
         os caixilhos claros) */
      perfil: { base: { ate: 9.5, recuo: 0, cor: '#2e3235', corForro: '#575c5f', lajes: [[4.3, 5.6, 1.4, '#cbc4b4'], [3, 3.5, 0.6, '#b3ad9e']] },
        faixa: { ate: 21, sai: 5, fileiras: 2, colunas: 2, cor: '#959a9c', cor2: '#8e9395', moldura: '#cbcfd0', junta: '#8a8f91', fundo: 1.6, corFolga: '#5b6165', corLado: '#3a3e41' },
        capuz: { de: 15, entra: 7.9, fatias: 12, cor: '#464c50', grade: { cor: '#b5bbbd', cada: 3 } } },
      /* (as 60 treliças, uma a cada 6°, começando em 3°: no meio de cada ponta e de cada lateral fica um vão, não uma treliça —
         o satélite e a foto da esplanada, onde o vão circulado pelo dono é o do meio) */
      pilares: { n: 60, desde: 3, h: 41, pe: 15, topo: 6, esp: 1.3, fundo: 2.6, cor: '#eef0f0',
        /* (de frente, a treliça tem uns 3,6 m de largura nas duas cordas de fora; de lado, uns 3,4 m de fundo até a corda de
           dentro — a seção em triângulo; as cordas mais grossas que o zigue-zague, e a travessa de través a cada dois passos) */
        trelica: { larg: 3.6, fundo: 3.4, grossa: 1.25, fina: 0.65, travessas: 2, passos: 24, esp: 0.45, bojo: 0.36, afina: 1.3, lanca: [0.6, 0.3, 0.05], /* (a CURVA da treliça, pela foto da esplanada e pela da bilheteria, 22/12/2026: nasce no chão longe da fachada, sobe
             num arco de barriga pra fora que vem chegando nela e termina em lança passando a beira do telhado) */
          /* (O ARCO, pela foto da esplanada norte — dono, 22/12/2026: "Observe bem como esses arcos da fachada do estádio são
             curvados. Replique fielmente sem errar": é UM ARCO SÓ, de barriga pra fora em relação à corda. Nasce no chão uns
             15 m fora do contorno (10 m fora da faixa de placas), sobe quase a prumo e vai deitando pra dentro sem parar, uns 6
             a 8 m fora da faixa e do capuz, e termina em lança por cima da beira do telhado; da ponta descem os cabos até o
             telhado.
             O FUSO E A LANÇA (dono, 22/12/2026, com a foto aérea do vitral: "aqui da pra ter uma noção também"; calibrada pelos
             pés e pelas pontas das 10 treliças do vitral — ela também é esticada, 1,42 vez na largura): a treliça é larga só
             embaixo — o bojo, na altura da faixa de placas, a 36% do comprimento — e afina depressa até o alto da fachada; dali
             pra cima é uma LANÇA de uns 1 m de largura, que afina reto até a ponta (`lanca`). Antes o fuso afinava devagar e
             chegava no alto da fachada com 3,2 m, o triplo da foto.
             A PONTA, CORRIGIDA (22/12/2026, as duas fotos calibradas de novo): a foto de frente do vitral é esticada 1,72 vez na
             largura — as 10 nervuras pedem uma escala na horizontal e o vidro e as treliças outra na vertical —, e o recuo da
             ponta medido de perfil nela tinha saído inflado; com a ponta solta no ajuste, as 16 pontas da foto de frente e as
             da foto da esplanada pedem a ponta a só uns 5 m pra dentro do contorno, a 57 m (o custo da esplanada cai de 85
             pra 16). O arco é uma parábola: 15,2 - 20,2 x (altura/57)^1,8 m fora do contorno — embaixo igual ao de antes, em
             cima uma lança bem mais em pé) */
          caminho: [[15.2, 0], [14.85, 6], [13.57, 14.1], [11.91, 20.8], [10.18, 26.3], [8.53, 30.8], [7.19, 34.1], [5.6, 37.7], [3.74, 41.6], [2.32, 44.4], [-0.87, 50.2], [-2.82, 53.5], [-5, 57]], cabos: [[-45, 42.2]] } } },
    entorno: [
      { tipo: 'rua', de: [-260, 150], ate: [260, 150], larg: 14 }, { tipo: 'rua', de: [-260, -150], ate: [260, -150], larg: 14 },
      { tipo: 'rua', de: [-196, -200], ate: [-196, 200], larg: 14 }, { tipo: 'rua', de: [196, -200], ate: [196, 200], larg: 14 },
      { tipo: 'arvores', u: -178, v: 0, w: 14, d: 230, n: 26 }, { tipo: 'arvores', u: 178, v: 0, w: 14, d: 230, n: 26 },
      { tipo: 'casas', u: -232, v: 60, nu: 4, nv: 9, passo: 14 }, { tipo: 'casas', u: 232, v: -50, nu: 4, nv: 9, passo: 14 },
      { tipo: 'predio', u: 232, v: 95, w: 44, d: 26, h: 9, cor: '#c9c6bb', cor2: '#aaa79c' }
    ],
    /* a conferência do canto sudoeste, do alto do campo (como a foto do dono de 18/11/2026: o vão entre a lateral sul e o
       lance de trás do gol) */
    vista: [5, 75, 15, -66, 10, -45],
    /* a torcida do mandante atrás do gol norte; a visitante atrás do gol sul.
       O SETOR VISITANTE ENCOSTA NO VÃO SUDOESTE (dono, 23/11/2026: "B, encoste o setor no vão"): ele ia até 240° e
       atravessava os dois vãos do canto sudoeste (o de baixo em 223,2–225,3°, o de cima em 236,6–238,3°), com torcida
       sentada dos dois lados do vão; agora termina no vão de baixo, do lado do gol, como no mapa de setores do estádio */
    jogo: { mandante1: [-19, 37], mandante2: [102, 142], mandante3: [60, 100], visitante: [176, 223], tunelMandante: 180, tunelVisitante: 0,
            /* (a cena de base é a do Fortaleza em casa; a do Ceará é a variante `@ceara`, arredores_marcas.mjs) */
            torcidas: { leoes_da_tuf: 'mandante1', jovem_garra_tricolor: 'mandante2' } }
  },

  /* ILHA DO RETIRO (Sport) — pela planta de setores, pelas fotos e pelas
     correções do dono (14/11/2026). O quadro é o da planta, a TV em cima:
     · EM CIMA, o LADO COBERTO (Sociais e Cadeiras), o único de dois
       andares: o de baixo de cadeira vermelha, a faixa preta com a frase
       em amarelo e o de cima preto com SPORT em vermelho, uma letra por
       bloco entre as escadas amarelas, e a cobertura de concreto no alto;
     · EMBAIXO, o LADO DESCOBERTO (a Arquibancada Central), um andar só e
       fundo: preto, a faixa vermelha no alto e o friso amarelo. A GANG DA
       ILHA fica na ponta dele do lado da Sede;
     · À DIREITA, atrás do gol, a ARQUIBANCADA DA SEDE, um andar só, de
       degrau listrado, mais funda no meio — é onde fica a JOVEM;
     · À ESQUERDA, atrás do outro gol, a ARQUIBANCADA VISITANTE, um andar
       só, um bloco solto listrado de vermelho e preto;
     · na quina SUDOESTE, entre a visitante e a Central, a curva preta com
       SPORT pintado em vermelho. */
  'estadio-ilha-do-retiro': {
    id: 'estadio-ilha-do-retiro', nome: 'Ilha do Retiro', clubes: ['sport-recife'], norte: 334.9, vazado: 0.45, corEscada: AMARELO,
    chao: { cor: '#8b8a85' },
    campo: { corMargem: '#3f9a50' },
    corMureta: '#2a2a2c',
    aneis: [
      { dentro: { a: 77, b: 42.5, r: 34 }, fora: { a: 91, b: 55, r: 46 }, reto: true, h: [1.2, 8], fileiras: 12,
        trechos: [
          /* a Sede: a curva do lado da Central, o meio fundo atrás do gol (a Jovem) e a curva do lado das cadeiras */
          { de: -45.5, ate: -14.4, padrao: 'faixas', cores: [ILHA_V, PRETO], faixaM: 2.4, semCadeiras: true, corredor: 13 },
          { de: -14.4, ate: 19, fora: { a: 106, b: 71.5, r: 58 }, h: [1.2, 15], padrao: 'faixas', cores: [ILHA_V, PRETO], faixaM: 2.4, semCadeiras: true, corredor: 13, faixaTopo: { n: 1, cor: AMARELO } },
          { de: 19, ate: 26, padrao: 'faixas', cores: [ILHA_V, PRETO], faixaM: 2.4, semCadeiras: true, corredor: 0 },
          /* o lado coberto, o andar de baixo: cadeira vermelha */
          { de: 26, ate: 148, cor: ILHA_V, cor2: '#b9454c', padrao: 'mosaico', mistura: 0.25, corredor: 11 },
          /* a Visitante (antes da folga, pra a divisória valer a fundura dela) e a folga ao lado */
          { de: 156, ate: 192, fora: { a: 112, b: 76, r: 18 }, reto: false, h: [1.2, 16], padrao: 'faixas', cores: [PRETO, VERM], faixaM: 3, semCadeiras: true, corredor: 14, faixaTopo: { n: 1, cor: AMARELO } },
          { de: 148, ate: 156, tipo: 'passagem' },
          /* a curva sudoeste: SPORT pintado na curva */
          { de: 192, ate: 226, cor: PRETO, texto: 'SPORT', corTexto: VERM, textoLargura: 0.86, textoAltura: 0.66, semCadeiras: true, corredor: 0, vomitorios: false, faixaTopo: { n: 1, cor: ILHA_V } },
          /* o lado descoberto: um andar só, fundo */
          { de: 226, ate: 314.5, fora: { a: 106, b: 71.5, r: 58 }, h: [1.2, 15], padrao: 'fracoes', fracoes: [[0.66, '#2b2b2d'], [0.95, ILHA_V], [1, AMARELO]], corredor: 14, corEscada: '#8f8e89' }
        ] },
      /* o andar de cima, só no lado coberto */
      { dentro: { a: 91, b: 55, r: 46 }, fora: { a: 106, b: 71.5, r: 58 }, reto: true, h: [9, 20], fileiras: 16, corredorFrente: 1.8,
        trechos: [
          { de: 19, ate: 50.7, cor: ILHA_V, cor2: '#b9454c', padrao: 'mosaico', mistura: 0.25, corredor: 12 },
          { de: 50.7, ate: 66.4, cor: PRETO, cor2: '#2c2c2e', padrao: 'mosaico', mistura: 0.3, corredor: 7, cobertura: ILHA_TETO },
          { de: 66.4, ate: 75.9, cor: PRETO, texto: 'T', corTexto: VERM, textoLargura: 0.74, textoAltura: 0.78, corredor: 0, escadaNaBorda: true, vomitorios: false, cobertura: ILHA_TETO },
          { de: 75.9, ate: 86.3, cor: PRETO, texto: 'R', corTexto: VERM, textoLargura: 0.74, textoAltura: 0.78, corredor: 0, escadaNaBorda: true, vomitorios: false, cobertura: ILHA_TETO },
          { de: 86.3, ate: 96.8, cor: PRETO, texto: 'O', corTexto: VERM, textoLargura: 0.74, textoAltura: 0.78, corredor: 0, escadaNaBorda: true, vomitorios: false, cobertura: ILHA_TETO },
          { de: 96.8, ate: 107, cor: PRETO, texto: 'P', corTexto: VERM, textoLargura: 0.74, textoAltura: 0.78, corredor: 0, escadaNaBorda: true, vomitorios: false, cobertura: ILHA_TETO },
          { de: 107, ate: 116.1, cor: PRETO, texto: 'S', corTexto: VERM, textoLargura: 0.74, textoAltura: 0.78, corredor: 0, escadaNaBorda: true, vomitorios: false, cobertura: ILHA_TETO },
          { de: 116.1, ate: 121, cor: PRETO, cor2: '#2c2c2e', padrao: 'mosaico', mistura: 0.3, corredor: 0, escadaNaBorda: true, vomitorios: false, cobertura: ILHA_TETO },
          { de: 121, ate: 129.3, cor: ILHA_V, cor2: '#b9454c', padrao: 'mosaico', mistura: 0.25, corredor: 0, escadaNaBorda: true, vomitorios: false, cobertura: ILHA_TETO },
          { de: 129.3, ate: 148, cor: ILHA_V, cor2: '#b9454c', padrao: 'mosaico', mistura: 0.25, corredor: 12 }
        ] }
    ],
    fachada: { cor: '#b3262e' },
    blocos: [
      /* a faixa preta com a frase, entre os dois andares do lado coberto */
      { u: 0, v: 55.3, w: 88, d: 1.9, h: 0.5, y: 8.6, cor: '#151515', texto: 'O SPORT QUE EMOCIONA    O SPORT QUE A GENTE AMA', corTexto: AMARELO, textoLargura: 0.94, textoAltura: 0.62 },
      /* a antena no teto */
      { u: 6, v: 68, w: 6, d: 6, h: 9, y: 27, cor: '#b9b6ad', cobertura: true },
      /* as cabines pretas no meio do lado descoberto */
      { u: -24, v: -58, w: 5, d: 3.4, h: 2.6, y: 7.4, cor: '#19191b' }, { u: 0, v: -58, w: 5, d: 3.4, h: 2.6, y: 7.4, cor: '#19191b' }, { u: 24, v: -58, w: 5, d: 3.4, h: 2.6, y: 7.4, cor: '#19191b' },
      /* o tapete rubro-negro atrás do gol da Sede e o escudo atrás do outro */
      { u: 56, v: 0, w: 2.1, d: 34, h: 0.06, y: 0.14, cor: PRETO }, { u: 58.1, v: 0, w: 2.1, d: 34, h: 0.06, y: 0.14, cor: VERM }, { u: 60.2, v: 0, w: 2.1, d: 34, h: 0.06, y: 0.14, cor: PRETO },
      { u: 62.3, v: 0, w: 2.1, d: 34, h: 0.06, y: 0.14, cor: VERM }, { u: 64.4, v: 0, w: 2.1, d: 34, h: 0.06, y: 0.14, cor: PRETO }, { u: 66.5, v: 0, w: 2.1, d: 34, h: 0.06, y: 0.14, cor: VERM },
      { u: -62, v: -12, w: 5, d: 5, h: 0.06, y: 0.14, cor: VERM }, { u: -62, v: -12, w: 3, d: 3, h: 0.06, y: 0.22, cor: AMARELO },
      /* os bancos amarelos na beira do campo, do lado coberto */
      { u: -24, v: 39.8, w: 9, d: 1.7, h: 1.3, cor: AMARELO }, { u: 0, v: 39.8, w: 7, d: 1.7, h: 1.3, cor: AMARELO }, { u: 24, v: 39.8, w: 9, d: 1.7, h: 1.3, cor: AMARELO }
    ],
    /* as quatro torres de luz atrás da visitante */
    refletores: [[-118, 46, 40], [-119, 26, 40], [-119, -8, 40], [-118, -30, 40]],
    entorno: [
      /* atrás do lado coberto: os prédios altos, o rio e as piscinas do clube */
      { tipo: 'agua', u: 0, v: 134, w: 400, d: 26 },
      { tipo: 'predio', u: -86, v: 104, w: 18, d: 18, h: 96 }, { tipo: 'predio', u: -46, v: 106, w: 18, d: 18, h: 96 }, { tipo: 'predio', u: -6, v: 106, w: 18, d: 18, h: 86 }, { tipo: 'predio', u: 30, v: 106, w: 18, d: 18, h: 90 },
      { tipo: 'piscina', u: 76, v: 104, w: 34, d: 16 }, { tipo: 'piscina', u: 108, v: 100, w: 16, d: 12 },
      /* atrás do lado descoberto: o estacionamento, os galpões e as quadras */
      { tipo: 'estacionamento', u: -10, v: -104, w: 90, d: 30 }, { tipo: 'predio', u: -96, v: -98, w: 44, d: 26, h: 9, cor: '#e4e2da', cor2: '#bdbbb2' },
      { tipo: 'quadra', u: 70, v: -100, w: 30, d: 18 }, { tipo: 'quadra', u: 104, v: -100, w: 26, d: 18, cor: '#c9773f' },
      { tipo: 'rua', de: [-200, -124], ate: [200, -124], larg: 10 }, { tipo: 'rua', de: [128, -160], ate: [128, 160], larg: 10 }, { tipo: 'rua', de: [-134, -160], ate: [-134, 160], larg: 10 },
      { tipo: 'arvores', u: 120, v: 40, w: 8, d: 70, n: 6 }
    ],
    /* a Jovem no meio da Sede; a Gang da Ilha na ponta do lado descoberto perto da Sede; as outras, no lado coberto */
    jogo: { mandante1: [-16, 4], mandante2: [291, 313], mandante3: [315, 355], visitante: [153, 187], tunelMandante: 6, tunelVisitante: 174, folgaPM: 8,
            torcidas: { jovem_sport: 'mandante1', gang_da_ilha: 'mandante2' } }
  },

  /* AFLITOS (Náutico) — refeito pelas fotos do dono (24/12/2026) e pelo satélite medido raio a
     raio, de 3 em 3 graus, a partir do meio do campo de verdade (as constantes AFL_, lá em cima). Eixo norte-sul, o norte à
     esquerda: o gol sul à direita, a arquibancada do NÁUTICO no leste (em cima) e a social coberta no oeste (embaixo).
     · O gramado é largo — 22 m atrás de cada gol, onde corria a pista — e acaba numa mureta vermelha; entre ela e a primeira
       fileira, o corredor de cimento (na social ele tem 12 m, com os dois bancos de reserva e o túnel);
     · as pontas e os cantos são uma bacia oval de cadeiras vermelhas, com a faixa de cadeiras brancas a uns 10 m da frente; do
       lado da social, as duas pontas são mais fundas (mais umas 7 fileiras por trás da faixa), e o degrau fica a 13° e a 167°;
     · a arquibancada do NÁUTICO tem a frente reta e o fundo em arco raso (70,9 m no meio), mais alta que os cantos, com as
       letras, o escudo, o 1901, as listras e as duas bocas no alto (a foto de drone de cima da social);
     · a social: a cobertura de lajes de concreto escuras no meio e as duas de telha de metal clara nos cantos, com as cadeiras
       vermelhas e brancas debaixo das lajes e as escuras debaixo do metal; os refletores em quatro torres atrás da social e quatro
       atrás do NÁUTICO.
     ESTIMADO: as alturas (a bacia sobe meio metro por metro de fundura; o NÁUTICO chega a uns 14,5 m no fundo), a fachada de
     fora (só a do gol sul aparece numa foto) e as torres de luz da social (a foto de drone mostra três ou quatro). */
  'estadio-aflitos': {
    id: 'estadio-aflitos', nome: 'Aflitos', clubes: ['nautico'], norte: 180.3, folga: 20, corEscada: AFL_ESC,
    chao: { cor: '#8b8a85' },
    campo: { corMargem: '#4c9656' },
    corMureta: AFL_MURO,
    /* a mureta vermelha baixa na beira do gramado (sem alambrado alto): sai do alambrado do gerador, baixo e opaco */
    alambrado: { h: 0.9, cor: AFL_MURO, corBase: AFL_MURO, corTela: AFL_MURO, opacidade: 0.95 },
    aneis: [
      /* O CORREDOR DE CIMENTO entre o gramado e a primeira fileira (vem primeiro: a mureta nasce na beira dele) */
      { dentro: AFL_GRAMA, fora: AFL_FRENTE, h: [0.06, 0.06], fileiras: 2, corredorFrente: 0,
        trechos: [{ de: -40, ate: 218, tipo: 'passagem', cor: '#a59d96' }, { de: 218, ate: 320, tipo: 'passagem', cor: '#8f897e' }] },
      /* A BACIA: a escada sai em esquadro com a frente (na arquibancada do NÁUTICO, reta, ela sobe em pé) */
      { dentro: AFL_FRENTE, fora: AFL_FUNDO, normal: true, h: [1.2, 11], inclinacao: 0.5, corredorFrente: 0.8,
        trechos: [
          /* o gol sul, o lado fundo (da social até o degrau de 13°) */
          { de: -40, ate: 13, fora: AFL_FUNDO, ...AFL_DEGRAU, pinta: aflFaixa(-40, 13, AFL_FUNDO_T), ...AFL_FACHADA },
          /* o canto sudeste, raso, com a faixa branca no alto e uma boca embaixo (a foto de drone de cima da social) */
          { de: 13, ate: AFL_BLOCO_DE, fora: AFL_RASO, ...AFL_DEGRAU, vomitorios: { em: [0.5], f: 0.12, larg: 3.2, fundo: 3 },
            pinta: aflFaixa(13, AFL_BLOCO_DE, AFL_RASO_T), ...AFL_FACHADA },
          /* A ARQUIBANCADA DO NÁUTICO */
          { de: AFL_BLOCO_DE, ate: AFL_BLOCO_ATE, fora: AFL_BLOCO, cor: AFL_V, cor2: AFL_V2, padrao: 'mosaico', mistura: 0.12, pisoPintado: true,
            texto: 'NÁUTICO', corTexto: AFL_B, textoLargura: 0.4, textoAltura: 0.79, textoMeio: 0.64, pinta: aflBloco,
            corredor: 0, escadaNaBorda: false, escadasEm: [64.5, 114.4], corEscada: '#ad1c28',
            vomitorios: { em: [0.265, 0.718], f: 0.6, larg: 3.6, fundo: 3.6 },
            paredeAtras: true, corFachada: AFL_FACH, parapeito: 1.3, faixasFundo: [[11.5, AFL_FACH], [13.6, '#bd2430'], [99, AFL_FACH]] },
          /* o canto nordeste, raso (a visitante fica aqui, com um vão vazio do lado do NÁUTICO: a foto de drone de dia de jogo) */
          { de: AFL_BLOCO_ATE, ate: 167, fora: AFL_RASO, ...AFL_DEGRAU, vomitorios: { em: [0.5], f: 0.12, larg: 3.2, fundo: 3 },
            pinta: aflFaixa(AFL_BLOCO_ATE, 167, AFL_RASO_T), ...AFL_FACHADA },
          /* o gol norte, o lado fundo */
          { de: 167, ate: 218, fora: AFL_FUNDO, ...AFL_DEGRAU, pinta: aflFaixa(167, 218, AFL_FUNDO_T), ...AFL_FACHADA },
          /* A SOCIAL: os cantos de cadeiras escuras debaixo das telhas claras e o meio, de cadeiras vermelhas e brancas alternadas
             (a foto de dentro, debaixo da laje) */
          { de: 218, ate: 234, fora: AFL_FUNDO, h: [1.4, 11], inclinacao: 0.45, cor: AFL_ESCURO, cor2: '#30353d', padrao: 'mosaico', mistura: 0.3, pisoPintado: true,
            corEscada: '#b9b6ae', corredor: 14, escadaNaBorda: true, vomitorios: false, ...AFL_FACHADA },
          { de: 234, ate: 309, fora: AFL_FUNDO, h: [1.4, 11], inclinacao: 0.45, cor: AFL_V, cor2: AFL_B, padrao: 'mosaico', mistura: 0.45, pisoPintado: true,
            corEscada: '#b9b6ae', corredor: 14, escadaNaBorda: true, vomitorios: false, ...AFL_FACHADA },
          { de: 309, ate: 320, fora: AFL_FUNDO, h: [1.4, 11], inclinacao: 0.45, cor: AFL_ESCURO, cor2: '#30353d', padrao: 'mosaico', mistura: 0.3, pisoPintado: true,
            corEscada: '#b9b6ae', corredor: 14, escadaNaBorda: true, vomitorios: false, ...AFL_FACHADA }
        ] },
      /* (a beira de fora do estádio inteiro, pro resto do gerador — o quadro, a esplanada, os arredores —, sem desenhar nada) */
      { dentro: AFL_CONTORNO, fora: AFL_CONTORNO, trechos: [{ de: 0, ate: 360, tipo: 'vazio' }] }
    ],
    /* AS COBERTURAS DA SOCIAL (as fotos de drone): as lajes de concreto escurecidas no meio, em dez gomos; as telhas de metal claras
       nos dois cantos, um pouco mais baixas */
    coberturasAnel: [
      { de: 234, ate: 309, dentro: AFL_TETO, fora: AFL_FUNDO, h: 13.2, cai: 0.5, n: 10, cor: '#56595c', cor2: '#4c4f52', corNervura: '#2e3033',
        larguraNervura: 0.5, corBaixo: '#b4b5b1', luzBaixo: 0.35, beiral: [0.8, 0.6], corBeiral: '#6b6e70' },
      { de: 218, ate: 234, dentro: AFL_TETO, fora: AFL_FUNDO, h: 12.4, cai: 1, n: 3, cor: '#c6c9c8', cor2: '#bfc2c1', corNervura: '#a3a7a7',
        larguraNervura: 0.12, corBaixo: '#8f9291', beiral: [0.3, 0.3], corBeiral: '#b8bbba' },
      { de: 309, ate: 320, dentro: AFL_TETO, fora: AFL_FUNDO, h: 12.4, cai: 1, n: 2, cor: '#c6c9c8', cor2: '#bfc2c1', corNervura: '#a3a7a7',
        larguraNervura: 0.12, corBaixo: '#8f9291', beiral: [0.3, 0.3], corBeiral: '#b8bbba' }
    ],
    fachada: { cor: AFL_FACH },
    refletores: [[-36, 75, 34], [-12, 76, 34], [12, 76, 34], [36, 75, 34], [-51, -68, 32], [-17, -74, 32], [17, -74, 32], [51, -68, 32]],
    blocos: [
      /* os dois bancos de reserva, de teto vermelho, e o túnel dos jogadores entre eles (o satélite e a foto de dentro) */
      { u: -14, v: -43.6, w: 12, d: 2.4, h: 2.3, cor: '#c22a32' }, { u: 13.5, v: -43.6, w: 11, d: 2.4, h: 2.3, cor: '#c22a32' },
      { u: 2, v: -48.3, w: 4.4, d: 6.4, h: 2.4, cor: '#b8232c' },
      /* a caixa escura no alto do meio do NÁUTICO (o satélite) */
      { u: 2.3, v: 63.3, w: 9.6, d: 2.2, h: 1.6, y: 10.6, cor: '#2a2d31' },
      /* o letreiro do gol sul, na faixa vermelha da fachada (a foto de drone) */
      { u: 99.8, v: 0, w: 0.3, d: 22, h: 1.9, y: 7.1, cor: '#bd2430', texto: 'HEXA É LUXO', corTexto: AFL_B, textoFace: true, giro: 0, textoLargura: 0.9, textoAltura: 0.62 }
    ],
    entorno: [
      ...AFL_ESCUDOS, ...AFL_PISCINAS,
      /* os prédios: o comprido de apartamentos a noroeste e o vizinho (o mapa), as torres de leste (o satélite e a foto de dentro),
         o ginásio do clube a sudoeste */
      { tipo: 'predios', lista: [[-90.4, 51.1, 57.3, 8.4, 65.4, 44], [-113.1, 59.5, 21.9, 17.4, 67.4, 30], [55.6, -81.4, 33.7, 62.4, -67.5, 10, 'g']] },
      { tipo: 'predio', u: 92, v: 54, w: 30, d: 20, h: 78 }, { tipo: 'predio', u: 118, v: 6, w: 20, d: 24, h: 60 }, { tipo: 'predio', u: -10, v: 112, w: 20, d: 18, h: 72 },
      { tipo: 'predio', u: 40, v: 108, w: 18, d: 18, h: 88 },
      ...AFL_ARVORES
    ],
    /* A VISTA DE DENTRO (a foto debaixo da laje da social): do meio da social, olhando o NÁUTICO */
    vista: [6, 9.6, -66, 0, 6, 60, 70],
    /* OS ARREDORES: os prédios do mapa já vêm do mapa (o de perto, com as casas da 1ª fileira pelo Street View: `perto`); a cena de
       fora leva os escudos, as piscinas e as árvores, e o chão do canto da visitante. `lotesSo` é o quadro inteiro, com os 30 m de
       beira da planta: com as fichas da 1ª fileira, os prédios do mapa sem ficha saem pela ficha genérica, e um prédio que o mapa
       cortou na beira dele (um fiapo em u 430, longe do quadro) não tem parede pra ela; os lotes ficam os mesmos */
    ajusteArredores: { meioDoCampo: [1.2, -3.5], perto: true, furo: AFL_FRENTE, pisos: [{ pts: AFL_CORREDOR, cor: '#b9b3a4' }], entorno: [...AFL_ESCUDOS, ...AFL_PISCINAS, ...AFL_ARVORES],
      lotesSo: [[[-366, -328], [320, -328], [320, 326], [-366, 326]]] },
    jogo: { mandante1: [-15, 11], mandante2: [52, 84], mandante3: [320, 342], visitante: [142, 166], tunelMandante: 0, tunelVisitante: 151 }
  },

  /* MORUMBI (São Paulo) — pelas fotos do dono (14/11/2026). Oval sem
     cobertura, todo de cadeira vermelha: o lance de baixo, a faixa escura dos
     camarotes (com as duas coberturas azuis nas laterais) e o lance grande de
     cima com as bocas de concreto; a pista de atletismo e as ondas tricolores
     atrás dos gols; os quatro pórticos brancos de luz; os telões nas pontas e
     as piscinas do clube ao lado. Nota do dono: organizada atrás do gol leste,
     visitante no gol oeste. */
  'estadio-morumbi': {
    id: 'estadio-morumbi', alambrado: false, muro: false, nome: 'Morumbi', clubes: ['sao-paulo'], norte: 172.8, folga: 14,
    chao: { cor: '#8a8984' },
    campo: { corMargem: '#4c9656', corFosso: '#aaa69a', pista: { dentro: { a: 80, b: 44, r: 44 }, fora: { a: 88, b: 52, r: 52 }, cor: '#b9584a', raias: 6 },
      ondas: [{ u: 60, amp: 2.6, v: 24, larg: 2.7, cor: '#f1efe8' }, { u: 63.4, amp: 2.6, v: 24, larg: 2.7, cor: '#c8363a' }, { u: 66.8, amp: 2.6, v: 24, larg: 2.7, cor: '#4a4c50' }] },
    corMureta: '#d6d2c6',
    aneis: [
      /* (o lance de baixo sem boca: entra-se pelo anel do meio, atrás dele; no de cima, os acessos são as caixas de concreto
         — a regra dos cortes, dono, 15/11/2026) */
      { dentro: { a: 93, b: 57, r: 57 }, fora: { a: 101, b: 65, r: 65 }, h: [1.5, 5.5], fileiras: 8,
        trechos: [{ de: 0, ate: 360, cor: MOR_V, cor2: MOR_V2, padrao: 'mosaico', mistura: 0.3, corredor: 15, vomitorios: false }] },
      { dentro: { a: 101, b: 65, r: 65 }, fora: { a: 105, b: 69, r: 69 }, h: [6.6, 7.6], fileiras: 2, corredorFrente: 0, vomitorios: false, semCadeiras: true, passoFileira: 2,
        trechos: [
          { de: -58, ate: 58, cor: '#55585c', corredor: 0 },
          { de: 58, ate: 122, cor: '#55585c', corredor: 0, cobertura: { h: 10.5, larg: 7, avanco: 0.5, cai: 0.8, cor: '#2f58b8', cor2: '#2a4fa6', listras: true, trelica: false, pilares: false, opaca: true } },
          { de: 122, ate: 238, cor: '#55585c', corredor: 0 },
          { de: 238, ate: 302, cor: '#55585c', corredor: 0, cobertura: { h: 10.5, larg: 7, avanco: 0.5, cai: 0.8, cor: '#2f58b8', cor2: '#2a4fa6', listras: true, trelica: false, pilares: false, opaca: true } }
        ] },
      { dentro: { a: 105, b: 69, r: 69 }, fora: { a: 124, b: 92, r: 90 }, h: [9, 27], fileiras: 26,
        trechos: [{ de: 0, ate: 360, cor: MOR_V, cor2: MOR_V2, padrao: 'mosaico', mistura: 0.3, corredor: 19, parapeito: 2, vomitorios: false, bocas: { cada: 15, f: 0.22, w: 4.5, d: 5 } }] }
    ],
    fachada: { cor: '#d2cec2' },
    porticos: [{ ang: 38, larg: 46, h: 46 }, { ang: 142, larg: 46, h: 46 }, { ang: 218, larg: 46, h: 46 }, { ang: 322, larg: 46, h: 46 }],
    blocos: [{ u: 121, v: 0, w: 2.4, d: 26, h: 9, y: 27, cor: '#17181b' }, { u: -121, v: 0, w: 2.4, d: 26, h: 9, y: 27, cor: '#17181b' }],
    entorno: [
      { tipo: 'piscina', u: 150, v: 26, w: 16, d: 34 }, { tipo: 'piscina', u: 150, v: -22, w: 18, d: 20 },
      { tipo: 'quadra', u: 150, v: -62, w: 18, d: 32, cor: '#c9773f' }, { tipo: 'arvores', u: 140, v: 70, w: 30, d: 30, n: 9 },
      { tipo: 'estacionamento', u: -150, v: -70, w: 26, d: 60 }, { tipo: 'arvores', u: -146, v: 60, w: 24, d: 60, n: 10 },
      { tipo: 'rua', de: [-200, 104], ate: [200, 104], larg: 9 }, { tipo: 'rua', de: [-200, -104], ate: [200, -104], larg: 9 },
      { tipo: 'casas', u: -100, v: 124, nu: 9, nv: 2, passo: 13 }, { tipo: 'casas', u: 60, v: 124, nu: 12, nv: 2, passo: 13 },
      { tipo: 'casas', u: -40, v: -124, nu: 14, nv: 2, passo: 13 }
    ],
    jogo: { mandante1: [2, 58], mandante2: [94, 134], mandante3: [161, 201], visitante: [221, 277], tunelMandante: 0, tunelVisitante: 180 }
  },

  /* NEO QUÍMICA ARENA (Corinthians) — pelo satélite e pelas fotos do dono (24/12/2026; a primeira, de 14/11/2026).
     Retangular, o norte à esquerda. O LANCE DE BAIXO dá a volta inteira no campo, sem boca (entra-se pelo corredor de trás);
     atrás do gol norte, o setor das organizadas, de degrau de concreto cinza sem cadeira, a céu aberto, com o telão em cima;
     atrás do gol sul, a visitante. Na LATERAL LESTE, o lance de cima, com as bocas em Y e a faixa preta do "Time do Povo" no
     alto, debaixo da cobertura, e as pontas dele de fora, paredes brancas inclinadas; atrás, o prédio leste com o painel de
     led. Na LATERAL OESTE, os dois níveis de camarote de vidro, o lance de cima e, nas pontas, os prédios de vidro dos cantos;
     atrás, o prédio oeste, com a fachada de vidro inclinada e os blocos mais baixos nas pontas norte e sul.
     A COBERTURA é o trapézio branco do satélite, sem o nome pintado (a regra das marcas: nada de nome de patrocinador), com a
     faixa translúcida só nas laterais, entre a boca de 150 × 119 m e a frente do lance de baixo; o forro desce pro fundo das
     arquibancadas, com a passarela escura de luz, e as pontas norte e sul são as vigas de treliça branca, mais altas no oeste
     que no leste. */
  'estadio-neo-quimica-arena': {
    id: 'estadio-neo-quimica-arena', alambrado: false, muro: false, nome: 'Neo Química Arena', clubes: ['corinthians'], norte: 180.5, vazado: 0.42, folga: 72,
    chao: { cor: '#86906c', esplanada: { a: 133, b: 146, r: 6 }, corEsplanada: '#bfb5a2' },
    campo: { corMargem: '#4c9656' },
    corMureta: '#2e3033', corEscada: '#c9c8c1',
    aneis: [
      /* (o contorno de dentro do anel é o retângulo das duas frentes — leste a 43,6 m, oeste a 45,5 m —, pra a beira do gramado
         e a linha das faixas seguirem cada lateral; cada trecho leva o contorno da metade dele) */
      { dentro: NEO_POLI([[61.9, 43.6], [-61.9, 43.6], [-61.9, -45.5], [61.9, -45.5]], 61.9, 44.5), fora: NEO_FO, reto: true, h: [1.1, 10.6], fileiras: 24, vomitorios: false, corredorFrente: 0.8,
        trechos: [
          { de: 0, ate: 35, dentro: NEO_DE, fora: NEO_FE, ...NEO_SUL },
          { de: 35, ate: 145, dentro: NEO_DE, fora: NEO_FE, ...NEO_LADO, escadasEm: NEO_ESC_L },
          { de: 145, ate: 180, dentro: NEO_DE, fora: NEO_FE, ...NEO_NORTE },
          { de: 180, ate: 216.2, dentro: NEO_DO, fora: NEO_FO, ...NEO_NORTE },
          { de: 216.2, ate: 323.8, dentro: NEO_DO, fora: NEO_FO, ...NEO_LADO, escadasEm: NEO_ESC_O },
          { de: 323.8, ate: 360, dentro: NEO_DO, fora: NEO_FO, ...NEO_SUL }
        ] },
      /* o corredor de trás do lance de baixo, a 10,6 m: dá a volta inteira e liga o lance aos de cima */
      { dentro: NEO_FO, fora: { a: 84.9, b: 68.5, r: 25.5 }, reto: true, h: [10.6, 10.6], fileiras: 2, corredorFrente: 0,
        trechos: [{ de: 0, ate: 180, dentro: NEO_FE, fora: { a: 84.9, b: 66.6, r: 25.5 }, tipo: 'passagem', alt: 10.6, paredeAte: 11.8, cor: '#c9c8c1', corFachada: '#e4e4df' },
          { de: 180, ate: 360, tipo: 'passagem', alt: 10.6, paredeAte: 11.8, cor: '#c9c8c1', corFachada: '#e4e4df' }] }
    ],
    retas: [
      /* O LANCE DE CIMA DO LESTE: 29 fileiras de cadeira branca, de ponta a ponta reto (167 m), com a boca em Y em toda escada (a
         escada do meio desce da boca até a frente e duas sobem dos lados dela até o alto) — as escadas caem nas do lance de baixo,
         a cada 15,2 m. A frente é a faixa escura dos painéis; no alto, a faixa preta até o forro. As pontas são as paredes
         brancas inclinadas que aparecem de fora */
      { u: 0, v: 66, ang: 90, comp: 167.2, prof: 24, h: [13.6, 30.2], base: 10.6, fileiras: 29, cor: NEO_B, cor2: NEO_C, padrao: 'mosaico', mistura: 0.1, corredor: 15.2,
        vomitorios: { f: 0.3, cada: 1, emY: true, asa: 1.3, larg: 3, fundo: 3 }, parapeito: 4.4, corFachada: '#222427', corMureta: '#26282b', corLado: '#e6e6e1' },
      /* A LATERAL OESTE: os dois níveis de camarote (três fileiras de cadeira na frente do vidro escuro das salas; a laje do
         primeiro é a faixa escura em cima do lance de baixo, a do segundo, a faixa branca) e o lance de cima, de 30 fileiras */
      { u: 0, v: -66.4, ang: 270, comp: 164, prof: 4.2, h: [11.9, 13.3], base: 10.6, fileiras: 3, cor: NEO_B, cor2: NEO_C, padrao: 'mosaico', mistura: 0.1, corredor: 0,
        vomitorios: false, parapeito: 3.4, corFachada: '#3a4550', corMureta: '#26282b', corLado: '#e6e6e1' },
      { u: 0, v: -70.4, ang: 270, comp: 164, prof: 4.2, h: [17.3, 18.7], base: 16.7, fileiras: 3, cor: NEO_B, cor2: NEO_C, padrao: 'mosaico', mistura: 0.1, corredor: 0,
        vomitorios: false, parapeito: 3.2, corFachada: '#3a4550', corMureta: '#e9e9e4', corLado: '#e6e6e1' },
      { u: 0, v: -74.4, ang: 270, comp: 167.2, prof: 25.6, h: [23.2, 37.6], base: 21.9, fileiras: 30, cor: NEO_B, cor2: NEO_C, padrao: 'mosaico', mistura: 0.1, corredor: 15.2,
        vomitorios: { f: 0.3, cada: 1, emY: true, asa: 1.3, larg: 3, fundo: 3 }, parapeito: 3.6, corFachada: '#d7d8d3', corMureta: '#e9e9e4', corLado: '#e6e6e1' }
    ],
    coberturasAnel: [
      /* a telha de cima das arquibancadas (vazada na vista de cima) e a de cima dos prédios (inteira), lado a lado; a beira da
         boca é a viga branca da treliça principal */
      ...Object.entries(NEO_LADOS).map(([lado, [de, ate]]) => ({ de, ate, n: lado === 'leste' || lado === 'oeste' ? 60 : 40, dentro: NEO_BOCA, fora: NEO_MEIO, alturas: NEO_ALT(NEO_BOCA, NEO_MEIO),
        ...NEO_TELHA, beiral: [0, 3], corBeiral: '#e9eae6',
        /* (as pontas norte e sul por baixo: a viga grande de treliça branca, de canto a canto) */
        ...(lado === 'norte' || lado === 'sul' ? { trelicaBorda: { f: 0.12, alt: 7, cor: '#e9eae6' } } : {}) })),
      ...Object.entries(NEO_LADOS).map(([lado, [de, ate]]) => ({ de, ate, n: lado === 'leste' || lado === 'oeste' ? 60 : 40, dentro: NEO_MEIO, fora: NEO_COB, alturas: NEO_ALT(NEO_MEIO, NEO_COB),
        opaca: true, ...NEO_TELHA, beiral: [3.2, 0] })),
      /* A FAIXA TRANSLÚCIDA das laterais: de policarbonato creme, com a grade branca, da boca até em cima da frente do lance de
         baixo (15,2 m); de dentro do estádio ela é clara, o céu passa por ela */
      ...[[31, 149, 39.6], [211, 329, 48.8]].map(([de, ate, h]) => ({ de, ate, n: 46, normal: true, dentro: { a: 75, b: 44.3, r: 0.5 }, fora: { a: 75, b: 59.5, r: 0.5 },
        alturas: () => [h, h + 0.6], cor: '#c9ccc4', corNervura: '#f1f1ed', larguraNervura: 0.1, corBaixo: '#d8d4c0', beiral: [0.4, 0.7], corBeiral: '#eeeee9',
        bordaDentro: { larg: 15.2, cor: '#c9ccc4', corBaixo: '#e9dfb8', luz: 0.55, grade: { voltas: 6, cor: '#f3f3ef' } } })),
      /* O FORRO das laterais: a laje clara de baixo, que desce da viga da boca até o alto da arquibancada, com a fresta escura
         rente à viga e a passarela escura dos refletores a um quarto da fundura */
      ...[['leste', 34.8, 36.6], ['oeste', 41.5, 45.8]].map(([lado, hf, hd]) => ({ de: NEO_LADOS[lado][0], ate: NEO_LADOS[lado][1], n: 60, dentro: NEO_BOCA, fora: NEO_MEIO,
        alturas: () => [hf, hd], cor: '#d9dad5', nervuras: false, corBaixo: '#e6e7e2', luzBaixo: 0.55, beiral: [0.2, 0.2],
        aneis: [{ f: 0.035, larg: 0.035, cor: '#2a2c2f', dh: -0.5 }, { f: 0.25, larg: 0.07, cor: '#2a2c2f', dh: -0.9 }] }))
    ],
    fachada: { cor: '#e4e4df' },
    blocos: [
      /* OS TELÕES atrás dos gols, em cima do alto dos lances de baixo, nos pés brancos */
      { u: -86, v: 0, w: 1.2, d: 30, h: 9, y: 15.8, cor: '#16181b' }, { u: 86, v: 0, w: 1.2, d: 30, h: 9, y: 15.8, cor: '#16181b' },
      ...[-86, 86].flatMap(u => [-10, 10].map(v => ({ u, v, w: 0.8, d: 0.8, h: 5.2, y: 10.6, cor: '#eeeeea' }))),
      /* (a faixa do "Time do Povo", o lema do clube, em letra branca na faixa preta do alto do lance de cima do leste) */
      { u: 0, v: 89.7, w: 0.3, d: 70, h: 2.8, y: 30.9, giro: -90, cor: '#222427', texto: 'T I M E   D O   P O V O', textoFace: true, corTexto: '#f1f1ec', textoAltura: 0.6, textoLargura: 0.95 },
      /* OS PRÉDIOS DE VIDRO DOS CANTOS do oeste, em cima das pontas do lance de cima: a torre branca do chão até eles e as três
         faixas de janela viradas pro campo */
      ...[-90.5, 90.5].flatMap(u => [{ u, v: -83.8, w: 13.8, d: 34, h: 25, cor: '#e4e4df' }, { u, v: -87.2, w: 13.8, d: 25.6, h: 15, y: 25, cor: '#ecece7' },
        ...[27.5, 32.2, 36.9].map(y => ({ u, v: -74.3, w: 13.8, d: 0.5, h: 2.4, y, cor: '#3b4652' }))]),
      /* O PRÉDIO OESTE: o bloco do meio até debaixo da cobertura e os blocos das pontas norte e sul, mais baixos (35 m); o térreo
         escuro, recuado, debaixo da fachada de vidro inclinada (nos `telhados`) */
      { u: 0, v: -114.6, w: 196, d: 29.2, h: 44, cor: '#efefea' }, { u: -106.3, v: -103.8, w: 16.6, d: 52, h: 35, cor: '#eeeee9' }, { u: 106.65, v: -103.8, w: 17.3, d: 52, h: 35, cor: '#eeeee9' },
      { u: 0.35, v: -134.2, w: 229.9, d: 2.4, h: 4, cor: '#2b2f33' },
      /* O PRÉDIO LESTE, do fundo do lance de cima até 131 m, com o painel de led (genérico, escuro de dia), as torres de escada de
         vidro nas pontas, o térreo recuado e, em cima, a faixa de vidro e a mureta branca que aparecem no satélite */
      { u: 0, v: 110.5, w: 162, d: 41, h: 29.6, cor: '#e8e8e3' }, { u: 0, v: 131.3, w: 146, d: 0.6, h: 20, y: 7.5, cor: '#363c45' }, { u: 0, v: 130.6, w: 146, d: 1.2, h: 6, cor: '#2c3034' },
      { u: -77.5, v: 128, w: 7, d: 7, h: 29.6, cor: '#a7b8c2' }, { u: 77.5, v: 128, w: 7, d: 7, h: 29.6, cor: '#a7b8c2' },
      { u: 0, v: 123.9, w: 162, d: 3.4, h: 0.5, y: 29.6, cor: '#7d95a5' }, { u: 0, v: 129.3, w: 162, d: 3.4, h: 1.4, y: 29.6, cor: '#f2f2ed' },
      /* (as duas colunas brancas dos cantos oeste, que seguram as pontas das vigas grandes — as fotos de dentro 2 e 4 e a de fora
         4) */
      { u: -80, v: -62, w: 1.6, d: 1.6, h: 46.5, cor: '#eeeeea' }, { u: 80, v: -62, w: 1.6, d: 1.6, h: 46.5, cor: '#eeeeea' },
      /* (a caixa branca baixa do canto nordeste, com a escada, fora da cobertura) */
      { u: -96, v: 106.5, w: 17, d: 19, h: 8, cor: '#e6e6e1' },
      /* (o terraço de degraus de fora atrás do gol sul: desce do corredor de trás do lance de baixo até a praça, de 83 a 96 m
         do meio do campo, como no satélite e na foto de fora 1) */
      ...[9.5, 8, 6.5, 5, 3.5, 2].map((h, k) => ({ u: 84.1 + k * 2.2, v: 15, w: 2.2, d: 86, h, cor: ['#d9d8d1', '#cfcec7'][k % 2], casco: false }))
    ],
    telhados: [
      /* A FACHADA OESTE DE VIDRO, INCLINADA (o pé fica 6,2 m mais pra fora que o alto, como no satélite e na foto da quina
         noroeste): do térreo, a 4 m, até 46 m no meio e 35 m nos blocos das pontas */
      { pontos: [[-98, -135.4], [98, -135.4], [98, -129.2], [-98, -129.2]], y: 4, h: 0.5, inclina: { de: [0, -135.4], ate: [0, -129.2], dh: 42 }, cor: '#c3ced3', cobertura: false },
      ...[[-114.6, -98], [98, 115.3]].map(([u0, u1]) => ({ pontos: [[u0, -135.4], [u1, -135.4], [u1, -130.8], [u0, -130.8]], y: 4, h: 0.5, inclina: { de: [0, -135.4], ate: [0, -130.8], dh: 31 }, cor: '#c3ced3', cobertura: false })),
      /* (a marquise inclinada da escada monumental, na frente da fachada oeste) */
      { pontos: [[-15, -152], [15, -152], [15, -136.6], [-15, -136.6]], y: 3, h: 0.6, inclina: { de: [0, -152], ate: [0, -136.6], dh: 9 }, cor: '#e9e9e4', cobertura: false, casco: false }
    ],
    entorno: [
      /* a praça norte: as seis covas de escada, as duas fileiras de árvores, a quadra e a rua curva; o gramado das encostas */
      ...NEO_PRACA,
      { tipo: 'rua', de: [-146, 70], ate: [-145, -60], larg: 6 }, { tipo: 'rua', de: [-145, -60], ate: [-128, -88], larg: 6 },
      { tipo: 'grama', u: -182, v: 0, w: 60, d: 282, cor: '#6f8a52' }, { tipo: 'grama', u: 180, v: 20, w: 64, d: 240, cor: '#6f8a52' }
    ],
    /* OS ARREDORES: o sólido de verdade (acima), a casa inventada só no conjunto de prédios do sudoeste — no resto do quadro, o
       satélite mostra as encostas de grama da Radial Leste, os canteiros das alças e o terreno em obra, e a cena punha casas
       ao longo dessas ruas —, e o verde, as árvores e a terra da obra do levantamento */
    ajusteArredores: {
      solido: NEO_SOLIDO, lotesSo: [[[-60, -296], [258, -296], [258, -350], [-60, -350]]],
      entorno: [...NEO_VERDES.map(pts => ({ tipo: 'piso', pts, cor: '#7f9b5c' })), { tipo: 'piso', pts: NEO_OBRA, cor: '#b48a6a' }, ...NEO_PRACA,
        { tipo: 'arvores', u: -192, v: 110, w: 24, d: 300, n: 48 }, { tipo: 'arvores', u: -182, v: -230, w: 20, d: 200, n: 18 }, { tipo: 'arvores', u: 198, v: 15, w: 28, d: 150, n: 16 }]
    },
    /* (a vista de conferência: do gramado, no meio do campo, pra lateral oeste — a foto de dentro 4 do dono) */
    vista: [0, 1.2, 8, 0, 21, -80, 72],
    jogo: { mandante1: [150, 210], mandante2: [222, 266], mandante3: [274, 318], visitante: [-6, 24], tunelMandante: 180, tunelVisitante: 10, folgaPM: 5 }
  },

  /* ARRUDA (Santa Cruz) — pela planta e pelas fotos do dono (14/11/2026).
     Oval de dois andares, o norte em cima. O andar de BAIXO dá a volta
     inteira. O de CIMA é fino atrás do gol da esquerda (oeste) e vai
     ficando mais fundo pelo norte até o gol da direita (leste), onde é o
     maior, em cinco degraus: cada trecho tem a sua fundura e a sua altura. Os dois são de
     degrau pintado no redemoinho tricolor (vermelho, branco, preto). Só a
     lateral de baixo (sul) é coberta, e só o andar de cima dela: as
     cadeiras, também nas cores corais, debaixo da cobertura de concreto. Em volta do gramado,
     a margem larga de terra clara. Nota do dono: Inferno Coral no leste,
     Raça Coral no norte, visitante no oeste. */
  'estadio-arruda': {
    id: 'estadio-arruda', nome: 'Arruda', clubes: ['santa-cruz'], norte: 180.0, vazado: 0.5, folga: 16,
    chao: { cor: '#8b8a85' },
    campo: { corMargem: '#cfc8b2' },
    corMureta: '#eeeeea',
    aneis: [
      { dentro: { a: 80, b: 49, r: 49 }, fora: { a: 90, b: 59, r: 59 }, h: [1.5, 7], fileiras: 8, corredorFrente: 1.8,
        trechos: [
          { de: -25, ate: 205, padrao: 'redemoinho', bandas: ARR_BANDAS, fase: 123, torcao: 8, semCadeiras: true, corredor: 20 },
          /* (o lado coberto também é todo nas cores corais: correção do dono, 14/11/2026) */
          { de: 205, ate: 335, padrao: 'redemoinho', bandas: ARR_BANDAS, fase: 123, torcao: 8, semCadeiras: true, corredor: 18 }
        ] },
      /* o andar de cima, EM DEGRAUS (correção do dono, 14/11/2026: "deve se inspirar na imagem em anexo" — a vista
         aérea em que cada trecho tem o seu tamanho): cinco trechos, cada um mais fundo e mais alto que o anterior,
         do oeste até o leste; e a lateral coberta */
      { dentro: { a: 90, b: 59, r: 59 }, fora: ARR_FORA(34), h: [9, 20], fileiras: 16, corredorFrente: 2,
        trechos: [
          { de: -25, ate: 25, fora: ARR_FORA(34), h: [9, 26], padrao: 'redemoinho', bandas: ARR_BANDAS, fase: 80, torcao: 12, semCadeiras: true, corredor: 22, parapeito: 2 },
          { de: 25, ate: 75, fora: ARR_FORA(28), h: [9, 23], padrao: 'redemoinho', bandas: ARR_BANDAS, fase: 80, torcao: 12, semCadeiras: true, corredor: 22, parapeito: 2 },
          { de: 75, ate: 125, fora: ARR_FORA(22), h: [9, 20], padrao: 'redemoinho', bandas: ARR_BANDAS, fase: 80, torcao: 12, semCadeiras: true, corredor: 22, parapeito: 2 },
          { de: 125, ate: 165, fora: ARR_FORA(16), h: [9, 17], padrao: 'redemoinho', bandas: ARR_BANDAS, fase: 80, torcao: 12, semCadeiras: true, corredor: 22, parapeito: 2 },
          { de: 165, ate: 205, fora: ARR_FORA(13), h: [9, 15.5], padrao: 'redemoinho', bandas: ARR_BANDAS, fase: 80, torcao: 12, semCadeiras: true, corredor: 22, parapeito: 2 },
          /* a lateral coberta: só o andar de cima, as cadeiras debaixo do concreto */
          { de: 205, ate: 335, fora: ARR_FORA(22), h: [9, 20], padrao: 'redemoinho', bandas: ARR_BANDAS, fase: 80, torcao: 12, corredor: 16,
            cobertura: { h: 30, larg: 21, avanco: 3, cai: 1.5, cor: '#7b7972', cor2: '#696761', listras: true, corTrelica: '#4f4e4a', corPilar: '#8a8985' } }
        ] }
    ],
    fachada: { cor: '#d9d6cb' },
    blocos: [
      /* o gramado em volta do campo, dentro da margem de terra */
      { u: 0, v: 0, w: 121, d: 80, h: 0.02, y: 0.07, cor: '#4c9656' },
      /* os bancos de reserva do lado coberto e o placar no alto do norte */
      { u: -22, v: -41.5, w: 10, d: 2, h: 1.6, cor: '#d98a92' }, { u: 22, v: -41.5, w: 10, d: 2, h: 1.6, cor: '#d98a92' },
      { u: 2, v: 77, w: 14, d: 2, h: 5, y: 20, cor: '#17181b' }
    ],
    refletores: [[-82, 86, 46], [84, 90, 46], [-94, -88, 46], [96, -86, 46]],
    entorno: [
      { tipo: 'casas', u: -40, v: 118, nu: 16, nv: 3, passo: 13 }, { tipo: 'agua', u: 60, v: 142, w: 200, d: 10 },
      { tipo: 'casas', u: -146, v: 10, nu: 3, nv: 14, passo: 13 }, { tipo: 'casas', u: 158, v: 60, nu: 3, nv: 6, passo: 13 },
      { tipo: 'arvores', u: 150, v: -30, w: 30, d: 70, n: 14 }, { tipo: 'predio', u: 150, v: 118, w: 26, d: 18, h: 8, cor: '#d9d6cb', cor2: '#b5b2a7' },
      { tipo: 'estacionamento', u: -30, v: -112, w: 110, d: 22, cheio: 0.25 }, { tipo: 'quadra', u: 96, v: -116, w: 44, d: 26 },
      { tipo: 'rua', de: [-220, -98], ate: [220, -98], larg: 9 }, { tipo: 'rua', de: [-124, -160], ate: [-124, 160], larg: 9 }, { tipo: 'rua', de: [136, -160], ate: [136, 160], larg: 9 },
      { tipo: 'rua', de: [-220, 100], ate: [220, 100], larg: 8 }
    ],
    /* o Inferno Coral atrás do gol do leste; a Raça Coral no norte; a visitante atrás do gol do oeste */
    jogo: { mandante1: [-21, 15], mandante2: [72, 108], mandante3: [110, 150], visitante: [180, 214], tunelMandante: 0, tunelVisitante: 180,
            torcidas: { inferno_coral: 'mandante1', raca_coral: 'mandante2' } }
  },

  /* ARENA DO GRÊMIO PELAS FOTOS DO DONO (24/12/2026; a primeira, de 14/11/2026, era pela planta de setores). As medidas são do
     satélite de perto, no quadro da ficha (o norte à esquerda, o leste em cima). O satélite põe o campo 1,5 m pra -u e 4 m pra +v,
     e o que é alto ainda tomba pra -v (a beira da cobertura, a uns 40 m, sai 5 m mais embaixo que o campo): tudo foi medido pelo
     pé, a partir das linhas do campo.
     · O LANCE DE BAIXO começa a 8,5 m da linha lateral e a 10,5 m da de fundo (v = ±42,5, u = ±63; antes 40 e 58,5): 21
       fileiras de celeste, sem boca, com o anel de circulação atrás. Na lateral leste, "GRÊMIO FBPA" em cadeira azul-marinho;
       atrás do gol norte e na quina noroeste, a GERAL — degrau de concreto sem cadeira, uma escada amarela em cada ponta e os
       corrimãos azuis descendo o lance (as fotos de 2024), com a testeira "GERAL DO GRÊMIO" em cima. No meio da lateral oeste, o túnel dos jogadores (o vão escuro
       de 8 × 8 m na frente do lance) e a placa branca "ARENA DO GRÊMIO" na frente dele.
     · Entre os dois lances (as fotos das laterais): a faixa do meio, de 7 fileiras, com a testeira clara dos painéis na frente;
       a dos camarotes, de 3 fileiras, com a testeira azul-marinho; e o vidro escuro dos camarotes debaixo do lance de cima. O
       LANCE DE CIMA tem 22 fileiras, íngreme, com uma boca em cada escada no meio da fundura (nas fotos a caixa escura com a
       beira de concreto fica no meio do lance; antes, a 30% e em escadas alternadas) e a faixa de vidro das cabines no alto.
     · A COBERTURA tapa tudo: a abertura tem 132,7 × 92,7 m, cantos de 12 m (antes 126 × 89); a faixa translúcida de 14 m em
       volta (no satélite, cinza; de dentro, clara, com a treliça branca por baixo; antes 9 m e azulada); a beira de fora fica
       a 129,3 × 109,9 m do meio, cantos de uns 66 m (antes 126 × 107, cantos de 72). Em cima das cadeiras sai vazada na vista do
       jogo; fora delas, inteira (a regra do Beira-Rio). Os dois telões ficam pendurados na beira da abertura, atrás dos gols.
     · A FACHADA de vidro corre 2,75 m pra dentro da beira da cobertura (antes, no fundo do lance de cima, 16 m pra dentro), mais
       escura nos quatro andares de baixo; e no meio de cada lateral sai debaixo da beira o PUXADO: o bloco baixo de vidro
       azul-marinho com o terraço cinza em cima — no satélite, o crescente dos dois lados, 17 m pra fora no meio e sumindo a
       uns 60 m pros lados, com a sombra de uns 18 m de altura; nas fotos da obra, o terraço entre a beira da cobertura e o
       vidro. A esplanada de verdade é um platô elevado, com as rampas e a grade branca na beira; aqui fica no chão, pros
       caminhos até os portões.
     · As três fotos de fora do dono são da obra, em 2012 (guindastes, a cobertura só na treliça, sem gramado): serviram pra
       estrutura (a treliça da cobertura, o vidro escuro embaixo e o puxado), não pro acabamento. */
  'estadio-arena-do-gremio': {
    id: 'estadio-arena-do-gremio', alambrado: false, muro: false, nome: 'Arena do Grêmio', clubes: ['gremio'], norte: 195.8, vazado: 0.28, folga: 20,
    chao: { cor: '#8e8880', esplanada: { a: 166, b: 150, forma: 'elipse' }, corEsplanada: '#aaa296' },
    campo: { corMargem: '#4f6286' },
    corMureta: '#1f2f66',
    aneis: [
      /* (o lance de baixo sem boca, acessado pelo anel de circulação atrás dele; as bocas no lance de cima — a regra dos cortes,
         dono, 15/11/2026) */
      { dentro: { a: 63, b: 42.5, r: 6 }, fora: { a: 79.8, b: 59.3, r: 22.8 }, reto: true, h: [1, 8.8], fileiras: 21, vomitorios: false,
        trechos: [
          { de: -145, ate: 30, cor: GRE_A, cor2: GRE_A2, padrao: 'mosaico', mistura: 0.3, corredor: 15 },
          /* (o letreiro: uns 80 m no meio da lateral, pela foto da lateral oeste — o centro do círculo dá a escala) */
          { de: 30, ate: 150, cor: GRE_A, cor2: GRE_A2, padrao: 'mosaico', mistura: 0.3, corredor: 15, texto: 'GRÊMIO FBPA', corTexto: '#1d2b55', textoLargura: 0.6, textoAltura: 0.48 },
          /* a Geral: o degrau de concreto, as escadas amarelas e os corrimãos azuis */
          { de: 150, ate: 215, cor: '#bebcb3', cor2: '#b4b2a9', padrao: 'mosaico', mistura: 0.4, semCadeiras: true, corredor: 0, pinta: GRE_GERAL }
        ] },
      { dentro: { a: 79.8, b: 59.3, r: 22.8 }, fora: { a: 82.3, b: 61.8, r: 25.3 }, reto: true, h: [9.3, 9.3], fileiras: 2, corredorFrente: 0,
        trechos: [{ de: 0, ate: 360, tipo: 'passagem', alt: 9.3, cor: '#bcbab2' }] },
      /* a faixa do meio e a dos camarotes */
      { dentro: { a: 82.3, b: 61.8, r: 25.3 }, fora: { a: 88.2, b: 67.7, r: 31.2 }, reto: true, h: [11.2, 14], fileiras: 7, corredorFrente: 0.6, vomitorios: false, corMureta: '#e9e8e3',
        trechos: [{ de: 0, ate: 360, cor: GRE_A, cor2: GRE_A2, padrao: 'mosaico', mistura: 0.3, corredor: 13 }] },
      { dentro: { a: 88.2, b: 67.7, r: 31.2 }, fora: { a: 91, b: 70.5, r: 34 }, reto: true, h: [15.3, 16.5], fileiras: 3, corredorFrente: 0.4, vomitorios: false, corMureta: '#1f2f66',
        trechos: [{ de: 0, ate: 360, cor: '#4a8fc0', cor2: '#3f80b0', padrao: 'mosaico', mistura: 0.3, corredor: 13 }] },
      /* o lance de cima: a frente é o vidro dos camarotes; no alto, a faixa de vidro das cabines */
      { dentro: { a: 91, b: 70.5, r: 34 }, fora: { a: 111, b: 90.5, r: 54 }, reto: true, h: [20.5, 35], fileiras: 22, corredorFrente: 1.2, corMureta: '#c3c2bb',
        trechos: [{ de: 0, ate: 360, cor: GRE_A, cor2: GRE_A2, padrao: 'mosaico', mistura: 0.3, corredor: 14, parapeito: 3, vomitorios: { f: 0.4, cada: 1 },
          faixasFundo: [[35.2, '#a3a29b'], [99, '#8d9aa6']] }] }
    ],
    coberturasAnel: [
      /* em cima das cadeiras: a faixa translúcida em volta da abertura e, por baixo, a treliça branca */
      { dentro: { a: 66.35, b: 46.35, r: 12 }, fora: { a: 111, b: 90.5, r: 54 }, h: 41.5, cai: -3.5, n: 64, cor: '#f1eee7', cor2: '#ebe8e1', corNervura: '#d8d5ce',
        bordaDentro: { larg: 14, cor: '#959b9a', corBaixo: '#e6eeec', luz: 0.35, grade: { voltas: 3, cor: '#f4f5f3' } }, corBaixo: '#d9dcd8',
        trelicasBaixo: { zigue: true, alt: 2.4, cor: '#eef0ee', cada: 1, voltas: [0.31, 0.65] }, trelicaBorda: { alt: 3.2, cor: '#f0f1ee' }, beiral: [0, 1.4] },
      /* fora das cadeiras, até a beira de fora, com a testeira branca */
      { dentro: { a: 111, b: 90.5, r: 54 }, fora: { a: 129.25, b: 109.9, r: 66 }, h: 38, cai: -3.5, n: 64, opaca: true, cor: '#f1eee7', cor2: '#ebe8e1', corNervura: '#d8d5ce',
        corBaixo: '#cfd2ce', bordaFora: { larg: 1.5, cor: '#e7e4dd' }, beiral: [3, 0] }
    ],
    /* a fachada de vidro, mais escura nos quatro andares de baixo (o vidro azul-marinho das fotos da obra) */
    fachada: { contorno: { a: 126.5, b: 107.15, r: 63.25 }, h: 37.5, cor: '#46566e', bojo: { m: 0, ate: 37.5, base: [18.5, '#26334a'] } },
    telhados: [
      /* o piso da circulação, entre o fundo do lance de cima e a fachada (com ele, o casco dos arredores chega até a fachada) */
      { pontos: GRE_PONTOS(126.5, 107.15, 63.25), furo: GRE_PONTOS(110.6, 90.1, 53.6), h: 0.25, cor: '#8d8b85', cobertura: false },
      /* os dois puxados: o bloco de vidro escuro e o teto cinza */
      { pontos: GRE_PUXADO(1, 16.75, 68, 1.1), h: 18, cor: '#2a3850', cobertura: false }, { pontos: GRE_PUXADO(1, 16.75, 68, 1.1), y: 18, h: 0.5, cor: '#6f6e72', cobertura: false },
      { pontos: GRE_PUXADO(-1, 17.25, 58, 0.75), h: 18, cor: '#2a3850', cobertura: false }, { pontos: GRE_PUXADO(-1, 17.25, 58, 0.75), y: 18, h: 0.5, cor: '#6f6e72', cobertura: false }
    ],
    /* o túnel dos jogadores, no meio da lateral oeste */
    recortes: [{ u0: -4, u1: 4, v0: -50.5, v1: -42, tipo: 'fosso', h: 0.15, cor: '#4a4d52', corParede: '#2d2f33' }],
    blocos: [
      ...GRE_TELAO(1), ...GRE_TELAO(-1),
      /* a placa branca com o nome, na frente do túnel (no satélite, 14 m) */
      { u: 0, v: -39.6, w: 1.6, d: 14, h: 2.4, giro: 90, cor: '#f2f2ee', texto: 'ARENA DO GRÊMIO', corTexto: '#1f3f7a', textoFace: true, textoLargura: 0.8, textoAltura: 0.5, casco: false },
      /* a testeira da Geral, na frente da faixa do meio */
      { u: -82.1, v: 0, w: 0.3, d: 44, h: 2.8, y: 9.4, cor: '#2c4580', texto: 'GERAL DO GRÊMIO', corTexto: '#f2f2ee', textoFace: true, casco: false }
    ],
    entorno: [
      /* as ruas do mapa em volta da esplanada, as rampas, a subestação do lado norte e as tendas das bilheterias (satélite) */
      { tipo: 'ruas', lista: GRE_RUAS }, { tipo: 'ruas', lista: GRE_RAMPAS, cor: '#d2ccbf' },
      { tipo: 'piso', pts: GRE_FREEWAY, padrao: 'liso', cor: '#6e6d6b', y: 0.03 }, { tipo: 'piso', pts: GRE_VERDE, padrao: 'liso', cor: '#6f8f58', y: 0.035 },
      { tipo: 'arvores', pts: GRE_CINTO((u, v) => u > -200 && u < -90 && v < -78) },
      ...GRE_SUBESTACAO, { tipo: 'predio', u: -163.5, v: 25, w: 14, d: 18, h: 7, cor: '#585c61', cor2: '#4a4e53' },
      ...GRE_TENDAS, { tipo: 'predio', u: -150.5, v: 48, w: 12, d: 10, h: 4.5, cor: '#f1f1ec', cor2: '#e2e2dc' },
      /* a quadra de futebol society no canto sudoeste da esplanada */
      GRE_QUADRA
    ],
    /* a câmera da foto do dono da quina sudoeste, de dentro do lance de baixo, olhando a Geral e a lateral leste */
    vista: [66, 12.5, -50, -45, 6, 30, 74],
    /* (os setores de antes, que caem em arquibancada: o Grêmio nas duas quinas do lado norte e na lateral oeste; a visitante na
       quina sudeste) */
    jogo: { mandante1: [121, 161], mandante2: [198, 238], mandante3: [240, 280], visitante: [32, 64], tunelMandante: 180, tunelVisitante: 26, folgaPM: 5, fracao: { mandante1: 0.2 } },
    /* OS ARREDORES PELO SATÉLITE (as marcas do dono ficam como estão): em volta da esplanada não tem casa — é a volta da Ricardo
       Seibel de Freitas Lima com o estacionamento, a terra e as árvores do noroeste, as matas do leste e, do lado oeste, o
       cinto de árvores e a freeway, que o mapa não traz. As casas inventadas só no Humaitá e do outro lado da freeway. Os
       prédios do condomínio ao norte têm uns 45 m (a sombra no satélite sai 26 m pro lado), o mais baixo uns 27 m. */
    ajusteArredores: {
      lotesSo: [GRE_HUMAITA, GRE_ALEM],
      entorno: [
        { tipo: 'piso', pts: GRE_FREEWAY, padrao: 'liso', cor: '#6e6d6b', y: 0.03 }, { tipo: 'piso', pts: GRE_VERDE, padrao: 'liso', cor: '#6f8f58', y: 0.035 },
        { tipo: 'arvores', pts: GRE_CINTO((u, v) => u > -276 && u < 0 && v > -231) },
        { tipo: 'piso', pts: GRE_ESTAC, padrao: 'liso', cor: '#7c7873', y: 0.03 },
        ...GRE_MATAS.map(pts => ({ tipo: 'piso', pts, padrao: 'liso', cor: '#5d8650', y: 0.03 })),
        { tipo: 'arvores', u: 91, v: 191, w: 60, d: 34, n: 55 }, { tipo: 'arvores', u: 154, v: 226, w: 42, d: 74, n: 70 },
        /* as árvores soltas na terra do noroeste e na beira da Airton Ferreira da Silva */
        ...[[-250, 214, 50, 56, 16], [-202, 226, 46, 40, 9], [-165, 176, 50, 34, 9], [-208, 136, 20, 16, 3], [-124, 214, 16, 90, 12]].map(([u, v, w, d, n]) => ({ tipo: 'arvores', u, v, w, d, n })),
        /* os prédios do condomínio ao norte */
        ...[[-55.4, 200.5, 40.2, 16, 45], [-70.2, 233.2, 40.2, 16, 45], [-70.3, 268.8, 40.5, 27.6, 45], [-34.2, 257, 18.6, 40.2, 27]].map(([u, v, w, d, h]) => ({ tipo: 'predio', u, v, w, d, h, cor: '#dcd6c8', cor2: '#8e98a3' })),
        ...GRE_SUBESTACAO, ...GRE_TENDAS, GRE_QUADRA,
        /* (a tenda branca do lado norte, onde o mapa tem o telhado: em cima dele, que sairia como prédio cinza de 7 m) */
        { tipo: 'predio', u: -157.2, v: 47.2, w: 10.8, d: 11, h: 7.1, cor: '#f1f1ec', cor2: '#e2e2dc' }
      ]
    }
  },
  /* ARENA ROMEIRÃO (Icasa, Juazeiro do Norte) — pelas cinco fotos do dono
     (14/11/2026). Retangular, colada no gramado, de um lance só de cadeira
     verde-clara, as escadas brancas e três bocas de acesso no meio de cada
     arquibancada (as caixas brancas). No quadro: os gols à esquerda e à
     direita.
     · EM CIMA e EMBAIXO, as duas arquibancadas das laterais, cada uma com a
       cobertura de oito abóbadas de lona branca: nascem baixas atrás da
       arquibancada, sobem em arco e avançam sobre as fileiras de trás até a
       treliça com os refletores. Atrás, o prédio branco da circulação.
     · À DIREITA (leste) e À ESQUERDA (oeste), atrás dos gols, as duas
       arquibancadas descobertas, de ponta a ponta, com três bocas cada; as
       quatro curvas também têm arquibancada. Atrás da oeste, o prédio
       branco com o caixote amarelo; nas pontas das laterais, as torres
       brancas de escada. A Fúria Icasiana fica na oeste, a visitante na
       leste.
     Em volta, o estacionamento de um lado e o bairro de casas de telha. */
  'estadio-romeirao': {
    id: 'estadio-romeirao', nome: 'Arena Romeirão', clubes: ['icasa', 'iguatu'], norte: 90, vazado: 0.42, folga: 26, corEscada: '#ecebe6',
    chao: { cor: '#8b8a85' },
    campo: { corMargem: '#2f6f4a' },
    corMureta: '#f2f2ee', corAlambrado: '#f4f4f0',
    aneis: [
      { dentro: { a: 58.5, b: 39.5, r: 6 }, fora: { a: 80.5, b: 61.5, r: 28 }, reto: true, h: [1.2, 13], fileiras: 24,
        trechos: [
          /* (correção do dono, 14/11/2026: as quatro curvas têm arquibancada, e o lado oeste é arquibancada normal,
             igual à do leste — eu tinha posto concreto nas curvas do leste e o prédio no lugar da oeste) */
          /* o leste, atrás do gol da direita: descoberta, sete blocos, três bocas — a visitante */
          { de: -29.8, ate: 29.8, cor: ROM_V, cor2: ROM_V2, padrao: 'mosaico', mistura: 0.35, corredor: 9.9, vomitorios: { f: 0.42, cada: 2, larg: 4.4, fundo: 4 } },
          { de: 29.8, ate: 36.9, cor: ROM_V, cor2: ROM_V2, padrao: 'mosaico', mistura: 0.35, corredor: 0, vomitorios: false },
          /* a lateral norte (coberta) */
          { de: 36.9, ate: 143.1, cor: ROM_V, cor2: ROM_V2, padrao: 'mosaico', mistura: 0.35, corredor: 11.6, vomitorios: { f: 0.42, cada: 3, larg: 4.4, fundo: 4 } },
          { de: 143.1, ate: 150.2, cor: ROM_V, cor2: ROM_V2, padrao: 'mosaico', mistura: 0.35, corredor: 0, vomitorios: false },
          /* o oeste, atrás do gol da esquerda: descoberta, igual à do leste — a Fúria Icasiana */
          { de: 150.2, ate: 209.8, cor: ROM_V, cor2: ROM_V2, padrao: 'mosaico', mistura: 0.35, corredor: 9.9, vomitorios: { f: 0.42, cada: 2, larg: 4.4, fundo: 4 } },
          { de: 209.8, ate: 216.9, cor: ROM_V, cor2: ROM_V2, padrao: 'mosaico', mistura: 0.35, corredor: 0, vomitorios: false },
          /* a lateral sul (coberta) */
          { de: 216.9, ate: 323.1, cor: ROM_V, cor2: ROM_V2, padrao: 'mosaico', mistura: 0.35, corredor: 11.6, vomitorios: { f: 0.42, cada: 3, larg: 4.4, fundo: 4 } },
          { de: 323.1, ate: 330.2, cor: ROM_V, cor2: ROM_V2, padrao: 'mosaico', mistura: 0.35, corredor: 0, vomitorios: false }
        ] }
    ],
    abobadas: [
      { u: 2, comp: 104, vFrente: 49, vFundo: 73, n: 8, bojo: 2.6, cor: '#f7f7f3', cor2: '#f1f1ed', perfil: ROM_ARCO },
      { u: 2, comp: 104, vFrente: -49, vFundo: -73, n: 8, bojo: 2.6, cor: '#f7f7f3', cor2: '#f1f1ed', perfil: ROM_ARCO }
    ],
    fachada: { cor: '#f1f1ed' },
    blocos: [
      /* o prédio da circulação atrás de cada lateral (debaixo das abóbadas) e o de laje atrás do gol da direita */
      { u: 2, v: 66, w: 104, d: 8, h: 12.5, cor: '#eeeeea' }, { u: 2, v: -66, w: 104, d: 8, h: 12.5, cor: '#eeeeea' },
      { u: 85, v: 0, w: 8, d: 96, h: 9, cor: '#e9e9e5' }, { u: 85, v: 0, w: 9, d: 98, h: 0.5, y: 9, cor: '#cfcfca' },
      /* as torres brancas de escada nas quatro pontas das laterais */
      { u: -60, v: 67, w: 9, d: 9, h: 16, cor: '#f4f4f0' }, { u: -60, v: -67, w: 9, d: 9, h: 16, cor: '#f4f4f0' },
      { u: 62, v: 66, w: 7, d: 7, h: 14, cor: '#f4f4f0' }, { u: 62, v: -66, w: 7, d: 7, h: 14, cor: '#f4f4f0' },
      /* atrás da arquibancada oeste: o prédio de dois andares, a laje, o caixote amarelo e o placar no alto */
      { u: -89, v: -44, w: 13, d: 13, h: 10.5, cor: '#e8b520' }, { u: -92, v: 0, w: 14, d: 74, h: 7, cor: '#eeeeea' }, { u: -92, v: 0, w: 15, d: 75, h: 0.5, y: 7, cor: '#b9b6ae' },
      { u: -82, v: 0, w: 1.2, d: 9, h: 4.5, y: 14, cor: '#17181b' },
      /* os bancos de reserva */
      { u: -14, v: -37, w: 9, d: 1.8, h: 1.5, cor: '#e9e9e5' }, { u: 14, v: -37, w: 9, d: 1.8, h: 1.5, cor: '#e9e9e5' }
    ],
    entorno: [
      { tipo: 'estacionamento', u: 6, v: -112, w: 150, d: 44, cheio: 0.12 },
      { tipo: 'rua', de: [-200, -142], ate: [200, -142], larg: 10 }, { tipo: 'rua', de: [-98, -170], ate: [-98, 170], larg: 12 }, { tipo: 'rua', de: [106, -170], ate: [106, 170], larg: 9 },
      { tipo: 'rua', de: [-200, 92], ate: [200, 92], larg: 9 },
      { tipo: 'casas', u: 4, v: 122, nu: 14, nv: 4, passo: 13 }, { tipo: 'casas', u: 142, v: 0, nu: 4, nv: 20, passo: 13 }, { tipo: 'casas', u: -140, v: 0, nu: 5, nv: 20, passo: 13 },
      { tipo: 'predio', u: 30, v: 108, w: 20, d: 12, h: 13, cor: '#d9584a', cor2: '#e9e6e0' }
    ],
    /* a Fúria Icasiana na arquibancada oeste; a visitante na leste (nota do dono) */
    jogo: { mandante1: [165, 195], mandante2: [75, 105], mandante3: [255, 285], visitante: [-22, 22], tunelMandante: 180, tunelVisitante: 0, folgaPM: 2,
            torcidas: { furia_icasiana: 'mandante1' } }
  }
};

/* AS FICHAS AVULSAS (ferramentas/estadios/fichas/<id>.mjs, uma por arquivo, exportada como `default`): entram
   aqui, uma linha de import e uma de registro por estádio. */
import alfredoJaconi from './fichas/estadio-alfredo-jaconi.mjs';
FICHAS[alfredoJaconi.id] = alfredoJaconi;
import centenario from './fichas/estadio-centenario.mjs';
FICHAS[centenario.id] = centenario;
import colossoDaLagoa from './fichas/estadio-colosso-da-lagoa.mjs';
FICHAS[colossoDaLagoa.id] = colossoDaLagoa;
import bentoFreitas from './fichas/estadio-bento-freitas.mjs';
FICHAS[bentoFreitas.id] = bentoFreitas;
import bocaDoLobo from './fichas/estadio-boca-do-lobo.mjs';
FICHAS[bocaDoLobo.id] = bocaDoLobo;
import passoDareia from './fichas/estadio-passo-dareia.mjs';
FICHAS[passoDareia.id] = passoDareia;
import heribertoHulse from './fichas/estadio-heriberto-hulse.mjs';
FICHAS[heribertoHulse.id] = heribertoHulse;
import arenaConda from './fichas/estadio-arena-conda.mjs';
FICHAS[arenaConda.id] = arenaConda;
import ressacada from './fichas/estadio-da-ressacada.mjs';
FICHAS[ressacada.id] = ressacada;
import orlandoScarpelli from './fichas/estadio-orlando-scarpelli.mjs';
FICHAS[orlandoScarpelli.id] = orlandoScarpelli;
import arenaJoinville from './fichas/estadio-arena-joinville.mjs';
FICHAS[arenaJoinville.id] = arenaJoinville;
import vilaCapanema from './fichas/estadio-vila-capanema.mjs';
FICHAS[vilaCapanema.id] = vilaCapanema;
import arenaDaBaixada from './fichas/estadio-arena-da-baixada.mjs';
FICHAS[arenaDaBaixada.id] = arenaDaBaixada;
import coutoPereira from './fichas/estadio-couto-pereira.mjs';
FICHAS[coutoPereira.id] = coutoPereira;
import estadioDoCafe from './fichas/estadio-do-cafe.mjs';
FICHAS[estadioDoCafe.id] = estadioDoCafe;
import germanoKruger from './fichas/estadio-germano-kruger.mjs';
FICHAS[germanoKruger.id] = germanoKruger;
import willieDavids from './fichas/estadio-willie-davids.mjs';
FICHAS[willieDavids.id] = willieDavids;
import caninde from './fichas/estadio-caninde.mjs'; FICHAS[caninde.id] = caninde;
import allianzParque from './fichas/estadio-allianz-parque.mjs'; FICHAS[allianzParque.id] = allianzParque;
import vilaBelmiro from './fichas/estadio-vila-belmiro.mjs'; FICHAS[vilaBelmiro.id] = vilaBelmiro;
import moisesLucarelli from './fichas/estadio-moises-lucarelli.mjs'; FICHAS[moisesLucarelli.id] = moisesLucarelli;
import brincoDeOuro from './fichas/estadio-brinco-de-ouro.mjs'; FICHAS[brincoDeOuro.id] = brincoDeOuro;
import ulricoMursa from './fichas/estadio-ulrico-mursa.mjs'; FICHAS[ulricoMursa.id] = ulricoMursa;
import anacletoCampanella from './fichas/estadio-anacleto-campanella.mjs'; FICHAS[anacletoCampanella.id] = anacletoCampanella;
import brunoDaniel from './fichas/estadio-bruno-daniel.mjs'; FICHAS[brunoDaniel.id] = brunoDaniel;
import primeiroDeMaio from './fichas/estadio-primeiro-de-maio.mjs'; FICHAS[primeiroDeMaio.id] = primeiroDeMaio;
import jaymeCintra from './fichas/estadio-jayme-cintra.mjs'; FICHAS[jaymeCintra.id] = jaymeCintra;
import nabiAbiChedid from './fichas/estadio-nabi-abi-chedid.mjs'; FICHAS[nabiAbiChedid.id] = nabiAbiChedid;
import santaCruz from './fichas/estadio-santa-cruz.mjs'; FICHAS[santaCruz.id] = santaCruz;
import alfredoDeCastilho from './fichas/estadio-alfredo-de-castilho.mjs'; FICHAS[alfredoDeCastilho.id] = alfredoDeCastilho;
import maiao from './fichas/estadio-maiao.mjs'; FICHAS[maiao.id] = maiao;
import novelliJunior from './fichas/estadio-novelli-junior.mjs'; FICHAS[novelliJunior.id] = novelliJunior;
import jorgeIsmael from './fichas/estadio-jorge-ismael-de-biasi.mjs'; FICHAS[jorgeIsmael.id] = jorgeIsmael;
import limeirao from './fichas/estadio-limeirao.mjs'; FICHAS[limeirao.id] = limeirao;
import baraoDeSerraNegra from './fichas/estadio-barao-de-serra-negra.mjs'; FICHAS[baraoDeSerraNegra.id] = baraoDeSerraNegra;
import mineirao from './fichas/estadio-mineirao.mjs'; FICHAS[mineirao.id] = mineirao;
import independencia from './fichas/estadio-independencia.mjs'; FICHAS[independencia.id] = independencia;
import arenaMrv from './fichas/estadio-arena-mrv.mjs'; FICHAS[arenaMrv.id] = arenaMrv;
import joaquimPortugal from './fichas/estadio-joaquim-portugal.mjs'; FICHAS[joaquimPortugal.id] = joaquimPortugal;
import bernardoRubinger from './fichas/estadio-bernardo-rubinger-de-queiroz.mjs'; FICHAS[bernardoRubinger.id] = bernardoRubinger;
import zamaMaciel from './fichas/estadio-zama-maciel.mjs'; FICHAS[zamaMaciel.id] = zamaMaciel;
import saoJanuario from './fichas/estadio-sao-januario.mjs'; FICHAS[saoJanuario.id] = saoJanuario;
import niltonSantos from './fichas/estadio-nilton-santos.mjs'; FICHAS[niltonSantos.id] = niltonSantos;
import mocaBonita from './fichas/estadio-moca-bonita.mjs'; FICHAS[mocaBonita.id] = mocaBonita;
import conselheiroGalvao from './fichas/estadio-conselheiro-galvao.mjs'; FICHAS[conselheiroGalvao.id] = conselheiroGalvao;
import aryDeOliveiraESouza from './fichas/estadio-ary-de-oliveira-e-souza.mjs'; FICHAS[aryDeOliveiraESouza.id] = aryDeOliveiraESouza;
import giuliteCoutinho from './fichas/estadio-giulite-coutinho.mjs'; FICHAS[giuliteCoutinho.id] = giuliteCoutinho;
import raulinoDeOliveira from './fichas/estadio-raulino-de-oliveira.mjs'; FICHAS[raulinoDeOliveira.id] = raulinoDeOliveira;
import godofredoCruz from './fichas/estadio-godofredo-cruz.mjs'; FICHAS[godofredoCruz.id] = godofredoCruz;
import serraDourada from './fichas/estadio-serra-dourada.mjs'; FICHAS[serraDourada.id] = serraDourada;
import antonioAccyoly from './fichas/estadio-antonio-accyoly.mjs'; FICHAS[antonioAccyoly.id] = antonioAccyoly;
import jonasDuarte from './fichas/estadio-jonas-duarte.mjs'; FICHAS[jonasDuarte.id] = jonasDuarte;
import bezerrao from './fichas/estadio-bezerrao.mjs'; FICHAS[bezerrao.id] = bezerrao;
import serejao from './fichas/estadio-serejao.mjs'; FICHAS[serejao.id] = serejao;
import arenaPantanal from './fichas/estadio-arena-pantanal.mjs'; FICHAS[arenaPantanal.id] = arenaPantanal;
import dutrinha from './fichas/estadio-dutrinha.mjs'; FICHAS[dutrinha.id] = dutrinha;
import mangueirao from './fichas/estadio-mangueirao.mjs'; FICHAS[mangueirao.id] = mangueirao;
import souza from './fichas/estadio-do-souza.mjs'; FICHAS[souza.id] = souza;
import zinho from './fichas/estadio-zinho-de-oliveira.mjs'; FICHAS[zinho.id] = zinho;
import zamith from './fichas/estadio-carlos-zamith.mjs'; FICHAS[zamith.id] = zamith;
import colina from './fichas/estadio-da-colina.mjs'; FICHAS[colina.id] = colina;
import joia from './fichas/estadio-joia-da-princesa.mjs'; FICHAS[joia.id] = joia;
import barradao from './fichas/estadio-barradao.mjs'; FICHAS[barradao.id] = barradao;
import fontenova from './fichas/estadio-arena-fonte-nova.mjs'; FICHAS[fontenova.id] = fontenova;
import batistao from './fichas/estadio-batistao.mjs'; FICHAS[batistao.id] = batistao;
import etelvino from './fichas/estadio-etelvino-mendonca.mjs'; FICHAS[etelvino.id] = etelvino;
import reipele from './fichas/estadio-rei-pele.mjs'; FICHAS[reipele.id] = reipele;
import fumeirao from './fichas/estadio-fumeirao.mjs'; FICHAS[fumeirao.id] = fumeirao;
import lacerdao from './fichas/estadio-lacerdao.mjs'; FICHAS[lacerdao.id] = lacerdao;
import cornelio from './fichas/estadio-cornelio-de-barros.mjs'; FICHAS[cornelio.id] = cornelio;
import amigao from './fichas/estadio-amigao.mjs'; FICHAS[amigao.id] = amigao;
import almeidao from './fichas/estadio-almeidao.mjs'; FICHAS[almeidao.id] = almeidao;
import marizao from './fichas/estadio-marizao.mjs'; FICHAS[marizao.id] = marizao;
import frasqueirao from './fichas/estadio-frasqueirao.mjs'; FICHAS[frasqueirao.id] = frasqueirao;
import nogueirao from './fichas/estadio-nogueirao.mjs'; FICHAS[nogueirao.id] = nogueirao;
import arenaDasDunas from './fichas/estadio-arena-das-dunas.mjs'; FICHAS[arenaDasDunas.id] = arenaDasDunas;
import presidenteVargas from './fichas/estadio-presidente-vargas.mjs'; FICHAS[presidenteVargas.id] = presidenteVargas;
import junco from './fichas/estadio-junco.mjs'; FICHAS[junco.id] = junco;
import castelaoMa from './fichas/estadio-castelao-ma.mjs'; FICHAS[castelaoMa.id] = castelaoMa;
import albertao from './fichas/estadio-albertao.mjs'; FICHAS[albertao.id] = albertao;
import freiEpifanio from './fichas/estadio-frei-epifanio.mjs'; FICHAS[freiEpifanio.id] = freiEpifanio;
import maracana from './fichas/estadio-maracana.mjs'; FICHAS[maracana.id] = maracana;
import beiraRio from './fichas/estadio-beira-rio.mjs'; FICHAS[beiraRio.id] = beiraRio;
import oba from './fichas/estadio-oba.mjs'; FICHAS[oba.id] = oba;
