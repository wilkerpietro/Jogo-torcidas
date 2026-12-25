/* ALLIANZ PARQUE (Palmeiras, São Paulo) — refeito pelas fotos do dono e pelo satélite medido lado a lado (24/12/2026; a
   primeira versão, de 15/11/2026, saiu do mapa de acesso do clube). No quadro o OESTE fica em cima e o NORTE à direita.

   O MEIO DO CAMPO: o círculo central no satélite fica 3,9 m ao norte (e 0,7 m a oeste) do ponto das marcas do dono (o
   gramado do mapa é curto no fundo norte). Tudo aqui é medido a partir do círculo central.
   A FOTO DE CIMA É TORTA: o satélite foi tirado um pouco de lado, e o que é alto sai deslocado — o telhado (uns 38 m) sai
   2,5 m pra baixo do quadro e 0,85 m pra direita; as treliças, mais altas, uns 2,8 m. As medidas abaixo já descontam isso
   (com o desconto, os lados opostos batem: a abertura, a faixa translúcida e a beira de fora ficam simétricas no campo).

   O TELHADO (o satélite é todo telhado; as cadeiras só aparecem pela abertura e pela faixa translúcida):
   - a ABERTURA em cima do campo: 108,4 × 96 m, de canto redondo;
   - a FAIXA TRANSLÚCIDA de policarbonato em volta dela, com as nervuras brancas: 9,7 m nas laterais, 11,7 m no fundo sul;
     no fundo norte ela vira o D do Gol Norte, um arco de círculo de 61 m de raio com centro 32 m ao norte do meio do campo
     (vai até 92,7 m do meio);
   - o TELHADO BRANCO até a beira de fora: as laterais retas a 83 m do eixo, o fundo sul reto a 91,9 m, com cantos largos, e
     o fundo norte redondo, a 117,3 m (quase um arco do mesmo centro, de 86 m de raio);
   - por fora, a FACHADA de placas de inox furadas, num mosaico prateado (as fotos de fora), a prumo até uns 30 m e daí
     deitando pra dentro até a beira do telhado, no xadrez forte de escuro e claro: no satélite é a faixa escura de 4,5 m em
     volta (3 m no fundo sul);
   - os CINCO PÓRTICOS de treliça branca por cima: caixas de treliça de uns 45 m, largas e altas na ponta de fora (16 m de
     largura, 10 m acima do telhado, o quadro de pé com o xis) e baixas e estreitas na de dentro, que nasce na faixa
     translúcida. Um no meio do fundo norte, um em cada lateral perto do norte e um em cada canto do fundo sul; a ponta de
     fora passa da fachada e descansa numa TORRE verde, saliente, com a cara de placas como o resto da fachada;
   - os dois TELÕES (13,4 × 7,7 m) pendurados na beira da abertura, no meio dos dois fundos.

   AS ARQUIBANCADAS (fotos de dentro; os setores do clube: Gol Norte, Gol Sul, Central Leste e Oeste embaixo, os quatro
   Superiores em cima): três níveis que dão a volta inteira — o lance de BAIXO, que começa a 10 m das linhas laterais (a
   primeira fileira aparece pela abertura no lado leste, logo atrás dos bancos), o anel dos CAMAROTES com o vidro escuro das
   salas e a fita de LED azul na frente do lance de cima, e o lance de CIMA, cujo fundo acompanha a fachada, 2,5 m pra
   dentro dela. O fundo sul é raso e o norte é fundo, em anfiteatro: cada nível tem dois contornos, um por metade, com a
   mesma meia largura nas laterais.
   AS CADEIRAS: verdes, com as cunhas de verde-claro na parte de baixo de cada bloco, entre duas escadas (as fotos do
   gramado); o lance de cima mais escuro. AS BOCAS: no lance de baixo, as caixas de concreto a meia altura, uma a cada duas
   escadas; no de cima, a um quarto da altura.
   O LETREIRO DO TELHADO: na foto é o nome do patrocinador; aqui vai o nome do clube, no mesmo lugar.

   AS TORCIDAS: cada escalão no trecho de arquibancada atrás da entrada dele (as marcas do dono); a visitante no lance de
   cima do canto sudeste (setores 526 a 530, portão D, na Rua Padre Antônio Tomás).
   Os prédios e as ruas em volta (a cena de dentro) são do OpenStreetMap (© colaboradores do OpenStreetMap, ODbL), no quadro
   do campo. */
const RAD = Math.PI / 180;
const V1 = '#3f9656', V2 = '#93d3a0';                   /* o lance de baixo: o verde e as cunhas de verde-claro */
const V3 = '#2c7a4a', V4 = '#3b8c5a';                   /* o lance de cima: verde-escuro */

/* ---- OS CONTORNOS MEDIDOS NO SATÉLITE (em metros, a partir do círculo central, já sem a inclinação da foto) ----
   `volta`: os pontos da metade de cima, do eixo +u ao eixo -u, espelhados embaixo, numa curva suave (Catmull-Rom);
   `afasta`: a curva empurrada `d` metros pra fora, pela normal; `raios`: os 120 raios do gerador (um a cada 3 graus), onde
   o raio que sai do meio do campo corta a curva */
const volta = meia => { const pts = [...meia, ...meia.slice(1, -1).reverse().map(([u, v]) => [u, -v])], n = pts.length, d = [];
  for (let i = 0; i < n; i++) { const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    for (let s = 0; s < 12; s++) { const t = s / 12, t2 = t * t, t3 = t2 * t;
      d.push([0, 1].map(k => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t3))); } }
  return d; };
const afasta = (pts, d) => pts.map((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length], tx = b[0] - a[0], ty = b[1] - a[1], L = Math.hypot(tx, ty) || 1, m = typeof d === 'function' ? d(p) : d;
  return [p[0] + ty / L * m, p[1] - tx / L * m]; });
const raios = pts => { const rs = [];
  for (let k = 0; k < 120; k++) { const c = Math.cos(k * 3 * RAD), s = Math.sin(k * 3 * RAD); let r = 0;
    for (let i = 0; i < pts.length; i++) { const [x1, y1] = pts[i], [x2, y2] = pts[(i + 1) % pts.length], dx = x2 - x1, dy = y2 - y1, den = c * dy - s * dx;
      if (Math.abs(den) < 1e-9) continue; const t = (x1 * dy - y1 * dx) / den, w = (x1 * s - y1 * c) / den;
      if (w >= 0 && w <= 1 && t > r) r = t; }
    rs.push(+r.toFixed(2)); }
  return { forma: 'raios', raios: rs, a: rs[0], b: rs[30] }; };
/* o raio de um contorno num ângulo, como o gerador mede (o retângulo de canto redondo pelo raio que sai do meio; o contorno
   `raios` interpolando entre dois raios) — pra contar as colunas de cadeira de cada trecho e pras torres */
const raioEm = (c, ang) => { if (c.forma === 'raios') { const n = c.raios.length, p = (((ang % 360) + 360) % 360) / 360 * n, i = Math.floor(p), f = p - i; return c.raios[i % n] * (1 - f) + c.raios[(i + 1) % n] * f; }
  const ax = Math.abs(Math.cos(ang * RAD)), ay = Math.abs(Math.sin(ang * RAD)), r = Math.min(c.r || 0, c.a, c.b);
  if (ax > 1e-9 && c.a / ax * ay <= c.b - r + 1e-9) return c.a / ax;
  if (ay > 1e-9 && c.b / ay * ax <= c.a - r + 1e-9) return c.b / ay;
  const cx = c.a - r, cy = c.b - r, dc = ax * cx + ay * cy; return dc + Math.sqrt(Math.max(0, dc * dc - (cx * cx + cy * cy - r * r))); };
/* a beira de fora do telhado branco (as laterais a 83 m, o fundo sul a 91,9 m, o norte redondo a 117,3 m) */
const BRANCO_PTS = volta([[117.3, 0], [116.6, 17], [111.3, 33.6], [102.7, 49.5], [89.8, 63.4], [79.2, 71.1], [74.2, 74.3], [67.5, 77.6],
  [60, 80.4], [52, 81.6], [44, 82.1], [34, 82.6], [24, 83], [0, 83], [-40, 83], [-45.9, 82.5], [-50.9, 81.65], [-55.9, 80], [-60.9, 77.8],
  [-65.9, 74.8], [-70.9, 71.4], [-75.9, 67.5], [-80.9, 62.9], [-85.6, 54], [-88.3, 45], [-89.4, 40], [-91, 30], [-91.7, 20], [-91.85, 10], [-91.85, 0]]);
/* a beira de dentro do telhado branco: a faixa translúcida (57,7 m nas laterais; 65,9 m no fundo sul) e o D do Gol Norte, um
   arco de 61 m de raio em volta do ponto (32, 0) */
const BANDA_PTS = volta([[92.65, 0], [92.1, 10.5], [89.65, 21.1], [84.45, 31.3], [76.95, 41.2], [66.45, 49.6], [58, 55.2], [51, 57.7], [30, 57.7],
  [0, 57.7], [-44, 57.7], [-51.5, 55.8], [-58, 50.5], [-62.2, 43], [-64.4, 33], [-65.2, 25], [-65.6, 15], [-65.85, 0]]);
const BRANCO = raios(BRANCO_PTS), BANDA = raios(BANDA_PTS);
/* a fachada: a beira do telhado com a curva da fachada por fora — 4,5 m; no fundo sul, onde ela é mais em pé, 3 m */
const FACHADA = raios(afasta(BRANCO_PTS, ([u]) => 4.5 - 1.5 * Math.min(1, Math.max(0, (-u - 75) / 15))));
/* o fundo do lance de cima: 2 m pra fora da beira do telhado, embaixo da curva da fachada */
const FUNDO = raios(afasta(BRANCO_PTS, 2));
/* a abertura em cima do campo */
const ABERTURA = { a: 54.2, b: 48, r: 12 };

/* ---- AS ARQUIBANCADAS: um par (sul, norte) de contornos por nível; nas laterais os dois têm a mesma meia largura ---- */
const I = [{ a: 60, b: 44, r: 12 }, { a: 64, b: 44, r: 30 }];             /* a beira do campo (a primeira fileira) */
const L = [{ a: 75, b: 66, r: 30 }, { a: 92, b: 66, r: 52 }];             /* o fundo do lance de baixo */
const C = [{ a: 77.5, b: 68.5, r: 32.5 }, { a: 94.5, b: 68.5, r: 54.5 }]; /* o corredor de circulação */
const K = [{ a: 81.5, b: 72.5, r: 36.5 }, { a: 98.5, b: 72.5, r: 58.5 }]; /* os camarotes (o vidro das salas no fundo) */
/* AS CUNHAS DE VERDE-CLARO (as fotos do gramado): em cada bloco de cadeiras entre duas escadas, o verde-claro sobe em diagonal
   da primeira fileira, de um lado do bloco até perto do meio da fundura do outro. As escadas caem onde o gerador as põe (uma
   a cada `corredor` metros, contadas em colunas de cadeira desde o começo do trecho), então a conta das colunas é a dele */
const cunhas = (de, ate, dentro, fora, corredor) => { const meio = (de + ate) / 2, arco = (ate - de) * RAD * (raioEm(dentro, meio) + raioEm(fora, meio)) / 2;
  const n = Math.max(3, Math.ceil(arco / 0.75)), lc = arco / n, corr = Math.max(6, Math.round(corredor / lc)), esc = Math.max(1, Math.round(1.3 / lc));
  return (x, y) => { const i = Math.round(n - 0.5 - x * n), j = i % corr, q = i < corr ? j / corr : (j - esc) / (corr - esc);
    return q >= 0 && y < 0.1 + 0.55 * (1 - q) ? V2 : null; }; };
/* as duas metades de um nível: a norte (de -90 a 90) e a sul (de 90 a 270), com as cunhas contadas em cada uma */
const metades = (dentro, fora, mais, comCunhas) => [[-90, 90, 1], [90, 270, 0]].map(([de, ate, k]) => { const fd = Array.isArray(fora) ? fora[k] : fora;
  return { de, ate, dentro: dentro[k], fora: fd, ...mais, ...(comCunhas ? { pinta: cunhas(de, ate, dentro[k], fd, mais.corredor) } : {}) }; });

/* ---- OS PÓRTICOS: caixas de treliça branca em cima do telhado, de dentro (na faixa translúcida) pra fora (além da fachada) ----
   duas vigas de treliça de lado (o montante, a corda de cima e a diagonal de cada painel), as travessas e os xis de cima e o
   quadro de pé com o xis na ponta de fora; a viga é baixa e estreita na ponta de dentro e cresce até a de fora. Embaixo da
   ponta de fora, a TORRE verde, da fachada até a ponta, com a cara de placas e, em cima, a laje escura das máquinas */
const TELHADO = 38.3, BRANCA = '#f1f2f0';
const PORTICOS = [
  { ini: [85.8, 0], fim: [131.5, 0] },
  { ini: [50.5, 53], fim: [59.9, 96.3] }, { ini: [50.5, -53], fim: [59.9, -96.3] },
  { ini: [-55.2, 45.9], fim: [-96, 68.4] }, { ini: [-55.2, -45.9], fim: [-96, -68.4] }];
/* (uma barra entre dois pontos [u, v, altura]: um bloco comprido em `w`, girado no rumo, com a ponta de lá `sobe` metros mais
   alta; em pé, uma coluna) */
const barra = (a, b, e) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (L < 0.05) return { u: a[0], v: a[1], w: e, d: e, h: Math.abs(b[2] - a[2]), y: Math.min(a[2], b[2]), cor: BRANCA, cobertura: true };
  return { u: (a[0] + b[0]) / 2, v: (a[1] + b[1]) / 2, w: L, d: e, h: e, y: a[2] - e / 2, sobe: b[2] - a[2], giro: Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD, cor: BRANCA, cobertura: true }; };
const trelica = ({ ini, fim }) => { const L = Math.hypot(fim[0] - ini[0], fim[1] - ini[1]), ex = (fim[0] - ini[0]) / L, ey = (fim[1] - ini[1]) / L, N = 7;
  const alto = f => 2 + 8.5 * (1 - (1 - f) * (1 - f)), meia = f => 4 + 4 * f;
  const em = (f, s, cima) => [ini[0] + ex * L * f - ey * s * meia(f), ini[1] + ey * L * f + ex * s * meia(f), TELHADO + (cima ? alto(f) : 0)];
  const bs = [];
  for (const s of [-1, 1]) for (let k = 0; k <= N; k++) { const f = k / N, g = (k + 1) / N;
    bs.push(barra(em(f, s, false), em(f, s, true), 0.55));
    if (k < N) bs.push(barra(em(f, s, true), em(g, s, true), 0.75), k % 2 ? barra(em(f, s, false), em(g, s, true), 0.42) : barra(em(f, s, true), em(g, s, false), 0.42)); }
  for (let k = 0; k <= N; k++) { const f = k / N, g = (k + 1) / N; bs.push(barra(em(f, -1, true), em(f, 1, true), 0.45));
    if (k < N) bs.push(barra(em(f, -1, true), em(g, 1, true), 0.3), barra(em(f, 1, true), em(g, -1, true), 0.3)); }
  /* (o quadro de pé da ponta de fora: a travessa de baixo e o xis) */
  bs.push(barra(em(1, -1, false), em(1, 1, false), 0.45), barra(em(1, -1, false), em(1, 1, true), 0.35), barra(em(1, 1, false), em(1, -1, true), 0.35));
  return bs; };
const torre = ({ ini, fim }) => { const L = Math.hypot(fim[0] - ini[0], fim[1] - ini[1]), ex = (fim[0] - ini[0]) / L, ey = (fim[1] - ini[1]) / L;
  /* (da fachada até a ponta: anda pela linha do pórtico até sair da fachada) */
  let s = 0; while (s < L && Math.hypot(ini[0] + ex * s, ini[1] + ey * s) < raioEm(FACHADA, Math.atan2(ini[1] + ey * s, ini[0] + ex * s) / RAD) - 1.5) s += 0.5;
  const g = Math.atan2(ey, ex) / RAD, w = L - s + 1.5, cu = ini[0] + ex * (s + L - 1.5) / 2, cv = ini[1] + ey * (s + L - 1.5) / 2;
  return [{ u: cu, v: cv, w, d: 15, h: TELHADO - 0.2, cor: '#2e8b50', giro: g },
          { u: cu, v: cv, w: w - 1.2, d: 13.8, h: 0.25, y: TELHADO - 0.2, cor: '#4d5356', giro: g },
          { u: fim[0] + ex * 0.05, v: fim[1] + ey * 0.05, w: 0.6, d: 10.5, h: 31, y: 5.5, cor: '#8d9599', giro: g }]; };

/* ---- O ENTORNO DA CENA DE DENTRO: os prédios e as ruas do mapa ([u, v, w, d, giro, altura] e [largura, pontos]) ---- */
const PREDIOS = [[208.5,-165.1,60.8,27.5,35,9.1],[27.0,138.0,74.0,35.4,-150,40.0],[-136.3,-57.7,41.6,26.0,-90,8.2],[121.4,-68.2,37,83,148,30],[-153.3,144.8,6.2,8.3,143,3.5],[-142.2,139.1,4.0,6.1,53,6.0],[-132.3,131.8,6.2,3.5,143,3.2],[-127.4,127.4,7.1,4.5,-38,3.1],[-124.6,112.6,24.5,15.3,52,3.7],[-137.3,114.3,11.8,7.2,-127,7.6],[-141.1,120.3,17.0,6.1,53,7.2],[-143.7,127.1,24.9,6.2,53,7.1],[-150.9,127.5,16.8,5.9,53,7.8],[-153.3,134.4,25.0,6.2,54,8.0],[-161.2,133.8,14.6,6.1,54,7.8],[-163.2,141.8,25.2,6.6,-126,7.5],[-98.9,128.6,7.3,5.1,-37,3.0],[-114.5,139.5,29.7,6.2,143,3.1],[-119.9,136.0,34.2,6.5,142,3.1],[-120.0,128.3,20.6,6.0,-38,6.4],[-141.2,144.6,39.6,6.0,143,3.0],[-119.0,150.1,18.1,7.3,-56,6.5],[-114.2,153.3,18.0,4.3,124,6.6],[-110.7,155.7,17.9,4.3,124,6.7],[-108.5,160.0,12.9,4.1,123,6.8],[-104.9,162.9,12.0,5.2,123,7.0],[-96.7,171.4,15.8,4.4,-149,6.5],[-92.9,168.8,12.2,4.3,-148,6.5],[-90.5,165.2,12.3,4.3,32,6.6],[-88.3,161.7,12.3,4.0,32,6.6],[-89.0,156.7,19.0,4.7,-147,6.7],[-80.0,148.5,18.9,12.9,-57,7.6],[-88.0,143.5,18.7,6.4,123,7.6],[-94.0,134.1,13.9,9.2,33,4.0],[-101.1,142.4,17.0,14.9,34,37.5],[-135.1,169.4,11.9,5.0,-56,6.9],[-138.8,167.0,11.8,4.4,124,7.0],[-214.6,64.9,38.1,6.8,-35,13.6],[-211.6,71.1,7.2,44.8,54,13.6],[-207.9,71.0,15.8,2.9,-36,5.2],[-183.8,94.0,49.5,10.3,-37,23.5],[-165.2,90.1,18.9,6.6,143,7.3],[-160.6,94.5,20.9,6.3,-36,7.2],[-164.8,149.8,35.9,6.9,53,3.5],[-191.3,160.9,7.1,21.7,143,4.3],[-197.1,165.1,21.6,7.2,53,7.9],[-205.0,171.0,21.5,12.6,-127,6.1],[-179.6,170.0,27.3,7.0,144,5.9],[-174.0,174.6,37.6,7.0,143,5.7],[-166.6,177.7,40.1,6.9,-36,5.3],[-172.4,151.1,29.1,7.0,53,4.4],[-184.6,158.3,7.2,18.1,143,6.9],[-180.1,152.5,22.0,7.1,-127,6.9],[-176.6,105.4,17.3,5.8,53,8.0],[-171.8,101.9,17.4,6.2,-127,8.0],[-157.0,98.6,21.5,4.8,-37,7.3],[-181.3,109.0,17.2,6.1,-127,7.7],[-186.1,112.6,17.1,6.0,-128,7.5],[-190.8,116.1,6.0,17.0,-37,7.2],[-196.2,120.2,7.9,16.9,-37,6.6],[-146.4,165.2,7.4,3.0,143,3.1],[-44.6,173.1,20.7,8.1,-57,5.3],[-56.1,160.5,17.8,9.1,123,7.6],[-59.7,173.5,17.2,7.9,-146,7.0],[-48.8,164.8,18.8,8.1,-57,6.3],[-175.9,-108.5,17.0,8.7,179,4.7],[-193.2,-136.1,10.6,4.8,16,3.6],[-67.1,-156.0,10.1,5.4,11,3.0],[-117.1,-161.2,5.7,10.0,11,3.4],[-131.0,-164.5,8.1,17.8,101,6.5],[-129.4,-173.9,19.0,10.0,-169,6.6],[-92.0,-140.4,21.6,8.8,101,12.7],[-147.4,-108.1,40.0,11.0,179,3.7],[-142.2,-155.4,5.3,2.8,-168,3.5],[-143.5,-143.8,6.9,20.6,-168,30.8],[-128.3,-142.7,17.2,16.9,102,38.5],[-112.4,-144.8,21.2,6.5,101,28.6],[-109.3,-159.8,6.1,10.1,101,3.8],[-19.8,-147.7,19.3,6.0,-78,10.7],[-125.8,-154.7,6.3,20.1,101,3.1],[-25.6,-158.8,10.3,3.8,-169,3.0],[-107.2,-149.7,9.5,1.7,102,3.2],[-99.5,-167.1,26.7,12.0,11,4.3],[-89.6,-156.1,10.2,5.6,12,5.5],[-102.6,-143.7,20.8,9.8,-78,6.7],[-174.3,-154.2,6.7,5.8,-78,4.0],[-180.4,-141.9,32.8,12.7,102,7.4],[-204.8,-154.1,37.3,21.5,106,9.6],[-45.2,-156.6,16.6,6.1,146,3.3],[-38.5,-146.9,32.3,9.9,-78,9.8],[-57.5,-153.2,10.0,7.2,12,3.1],[-60.2,-140.1,19.6,10.1,-79,11.5],[-70.2,-141.0,20.5,10.1,102,13.6],[-97.1,-91.7,11.3,11.1,177,7.5],[-168.3,-67.7,27.6,32.0,-90,6.7],[-31.3,-106.8,19.3,4.7,-91,7.0],[-26.4,-107.0,19.3,4.9,89,6.9],[-25.5,-94.0,6.3,3.2,-3,6.5],[-31.6,-93.6,6.1,3.0,-4,6.5],[-43.7,-93.5,5.8,4.9,178,4.4],[-37.7,-93.9,6.4,4.7,178,4.4],[-146.9,-86.7,11.4,40.2,88,4.0],[-171.9,-87.8,9.9,14.9,179,4.0],[-38.2,-105.0,15.4,5.6,89,6.9],[-43.5,-104.7,15.4,5.3,88,6.7],[-51.9,-103.1,25.7,10.1,-92,7.1],[-61.7,-93.4,8.5,10.3,89,3.5],[-62.0,-104.7,10.1,14.1,179,26.6],[-81.9,-99.1,22.6,9.7,88,8.1],[-92.3,-108.3,3.7,10.3,-92,3.3],[24.5,-104.6,10.2,22.1,-2,8.8],[-0.3,-105.8,14.3,8.7,88,24.8],[-16.7,-103.3,21.2,12.1,89,6.4],[-177.3,-97.9,20.3,13.1,179,44.2],[171.0,67.9,22.6,12.9,-121,7.3],[161.1,55.8,16.4,16.8,-30,4.7],[181.1,30.8,34.6,75.4,149,9.0],[-198.4,82.1,18.1,29.9,-127,48.0],[-108.6,88.9,9.7,3.8,121,6.5],[-53.2,122.6,33.5,7.2,30,6.5],[-32.7,134.1,6.8,8.1,-60,6.5],[133.9,103.1,8.7,4.9,-118,6.5],[44.2,168.0,5.5,5.0,61,6.5],[53.9,161.9,4.3,17.8,-120,6.5],[177.0,-3.9,17.7,3.9,-145,6.5]];
const RUAS = [[8,[[-8.9,-124.2],[-69.0,-121.7],[-72.9,-121.5],[-85.9,-121.0],[-159.7,-119.8],[-167.0,-119.3],[-180.0,-118.5],[-200.0,-118.1]]],[8,[[-58.0,140.9],[-60.7,145.0],[-63.2,148.8],[-63.8,149.7],[-74.0,165.0]]],[8,[[-2.4,-165.0],[-7.4,-133.8],[-8.9,-124.2]]],[14,[[164.3,-90.4],[200.0,-34.0]]],[14,[[109.4,-153.0],[102.0,-165.0]]],[14,[[200.0,-4.7],[196.4,-10.4],[190.1,-20.5],[151.0,-84.6]]],[10,[[-133.7,92.5],[-100.7,113.6],[-84.6,123.9],[-64.5,136.4],[-58.0,140.9],[-49.9,145.1],[-45.4,147.3],[-16.2,162.0],[-10.4,165.0]]],[8,[[-121.3,165.0],[-128.7,160.1]]],[14,[[128.2,-122.2],[109.4,-153.0]]],[16.5,[[151.0,-84.6],[135.4,-110.3],[128.2,-122.2]]],[14,[[117.7,-165.0],[164.3,-90.4]]],[8,[[-159.7,-119.8],[-157.9,-129.0],[-150.9,-165.0]]],[8,[[-76.9,-165.0],[-83.9,-131.4],[-85.9,-121.0]]],[10,[[-200.0,42.9],[-196.2,46.0],[-168.5,67.4],[-154.3,77.5],[-141.4,87.0],[-133.7,92.5]]],[8,[[-200.0,143.4],[-189.1,135.2],[-154.9,108.7],[-142.0,98.8],[-140.1,97.4],[-133.7,92.5]]],[8,[[96.1,-127.1],[72.6,-126.4],[65.3,-126.2],[61.1,-126.1],[30.5,-125.0],[3.4,-124.5],[-8.9,-124.2]]],[8,[[96.1,-127.1],[102.4,-130.1],[106.4,-133.1],[108.4,-137.1],[108.5,-138.0],[108.5,-139.2],[109.4,-153.0]]],[8,[[128.2,-122.2],[116.6,-124.8],[115.4,-125.1],[103.0,-126.4],[96.1,-127.1]]],[5,[[-84.6,123.9],[-78.7,116.3],[-72.5,107.6],[-68.4,102.1],[-64.1,96.1]]],[5,[[30.5,-125.0],[30.7,-118.9],[32.7,-88.2]]],[5,[[72.6,-126.4],[75.2,-121.0],[79.9,-113.6],[81.5,-112.3],[83.4,-111.9],[87.5,-112.3],[102.9,-116.0],[107.9,-115.3],[111.4,-110.7]]],[5,[[85.3,-94.7],[68.8,-120.7],[65.3,-126.2]]],[5,[[-189.1,135.2],[-200.0,124.5]]],[5,[[-141.5,144.4],[-107.0,119.3],[-100.7,113.6]]],[5,[[-68.4,102.1],[-31.4,122.3],[-28.2,123.2],[-25.7,122.4],[-16.3,105.4]]],[5,[[135.4,-110.3],[130.9,-103.5],[130.0,-102.0],[125.9,-96.1]]],[5,[[107.0,127.5],[198.1,71.6],[200.0,70.5]]],[5,[[-170.8,-130.3],[-164.1,-165.0]]],[5,[[-187.4,-165.0],[-192.4,-142.4]]]];

/* ---- A CENA DE ARREDORES (o quadro do dono, o mesmo do mapa: o campo da cena fica no ponto das marcas) ----
   o bosque do clube (o polígono natural=wood do mapa, que a cena pinta só de verde; no satélite é mata fechada): as árvores
   numa grade torta, fora dos prédios, das piscinas e da fachada */
const BOSQUE = [[-182.1,16.5,3.5],[-174.7,16.4,2.9],[-165.9,14.9,3.0],[-158.4,17.5,3.0],[-151.6,16.8,4.5],[-142.9,16.0,4.6],[-137.2,17.7,3.3],[-129.4,15.1,3.4],[-119.5,15.3,3.8],[-112.7,16.0,3.8],[-107.2,14.9,3.2],[-181.4,24.0,4.1],[-174.1,23.2,3.7],[-164.4,23.7,3.3],[-156.5,21.6,3.6],[-149.8,21.7,3.7],[-144.8,23.5,4.2],[-135.4,24.2,3.4],[-127.5,23.3,3.8],[-120.8,24.1,4.5],[-113.3,23.5,2.9],[-105.0,23.4,4.6],[-187.4,27.8,3.6],[-181.7,28.1,2.9],[-172.1,28.2,3.2],[-165.9,30.7,2.9],[-158.2,29.6,4.4],[-149.4,30.7,3.3],[-143.3,29.0,4.4],[-133.9,28.2,3.1],[-129.0,28.5,3.7],[-120.2,28.6,2.8],[-113.3,29.0,3.8],[-103.9,30.1,3.7],[-187.3,37.0,4.4],[-180.1,35.6,3.5],[-175.1,36.4,2.9],[-167.7,35.0,3.1],[-159.3,34.4,2.8],[-152.4,34.6,3.5],[-145.4,37.3,3.9],[-137.4,35.1,3.4],[-129.2,34.7,4.3],[-119.5,35.9,3.7],[-115.1,34.6,3.4],[-107.0,37.1,3.1],[-100.4,37.6,3.8],[-180.9,44.2,4.4],[-172.8,41.7,3.5],[-167.2,43.5,3.8],[-157.5,41.9,3.2],[-149.9,44.2,4.3],[-142.4,43.6,4.1],[-137.0,42.6,3.4],[-130.2,40.8,3.3],[-121.8,43.2,4.5],[-113.7,44.0,4.6],[-104.4,42.0,3.2],[-99.5,41.4,3.2],[-171.5,47.6,4.0],[-163.6,50.0,4.2],[-157.6,47.9,4.2],[-150.6,50.1,4.5],[-142.9,48.7,4.5],[-134.3,47.9,3.0],[-128.8,50.4,4.3],[-110.9,49.6,3.4],[-104.9,47.7,2.8],[-166.0,54.6,3.9],[-158.6,55.3,3.0],[-148.8,55.0,3.6],[-142.5,57.0,3.6],[-133.8,55.6,3.8],[-127.7,53.9,3.6],[-148.8,61.9,3.9],[-142.7,62.1,4.0],[-135.4,62.2,3.7],[-143.9,70.2,3.5]];

export default {
  id: 'estadio-allianz-parque', alambrado: false, muro: false, nome: 'Allianz Parque', clubes: ['palmeiras'], norte: 336.6, vazado: 0.3, folga: 22,
  chao: { cor: '#8b8a85' },
  campo: { corMargem: '#3f8f52' },
  corMureta: '#e2e4e1',
  aneis: [
    /* o lance de baixo: de 1,2 a 11,2 m (mais em pé no sul, raso; mais deitado no norte, fundo), as bocas a meia altura */
    { dentro: I[0], fora: L[0], reto: true, h: [1.2, 11.2], corMureta: '#3a3d42',
      trechos: metades(I, L, { cor: V1, cor2: V2, corredor: 13, vomitorios: { f: 0.48, cada: 2 } }, true) },
    /* o corredor de circulação no alto do lance de baixo */
    { dentro: L[0], fora: C[0], reto: true, h: [11.3, 11.3], corredorFrente: 0,
      trechos: metades(L, C, { tipo: 'passagem', alt: 11.3, cor: '#bdbbb3' }) },
    /* os camarotes: as fileiras escuras na frente do vidro das salas */
    { dentro: C[0], fora: K[0], reto: true, h: [12.4, 13.6], corredorFrente: 1.2, vomitorios: false, corMureta: '#2b2f33',
      trechos: metades(C, K, { cor: '#24302c', cor2: '#2f4a3f', padrao: 'mosaico', mistura: 0.3, corredor: 13 }) },
    /* o lance de cima: a frente é o vidro escuro das salas, com a fita de LED azul em cima; a altura acompanha a fundura */
    { dentro: K[0], fora: FUNDO, h: [18.6, 27], inclinacao: 0.75, corredorFrente: 1.6, corMureta: '#2a55b4', rodape: [18.1, '#273036'],
      trechos: metades(K, FUNDO, { cor: V3, cor2: V4, padrao: 'mosaico', mistura: 0.3, corredor: 13, parapeito: 6, corFachada: '#363b3f', vomitorios: { f: 0.25, cada: 2 } }) }
  ],
  /* O TELHADO: a faixa translúcida com o D do norte (as nervuras brancas, a treliça grande na beira da abertura e a face de
     baixo clara, que de dentro é o céu passando) e o branco até a beira de fora (com as treliças radiais por baixo) */
  coberturasAnel: [
    { dentro: ABERTURA, fora: BANDA, h: 38.4, cai: -0.5, n: 120, normal: true, cor: '#8d999c', corNervura: '#dfe3e2', larguraNervura: 0.12, beiral: [0.3, 2.2],
      corBeiral: '#eef0ee', corBaixo: '#dfe7ea', luzBaixo: 0.55, aneis: [{ f: 0.33, larg: 0.6, cor: '#c9cecd', dh: 0.15 }, { f: 0.66, larg: 0.6, cor: '#c9cecd', dh: 0.15 }],
      trelicaBorda: { f: 0, alt: 3.8, cor: '#e8eae8' } },
    { dentro: BANDA, fora: BRANCO, h: 38.0, cai: -0.4, n: 120, cor: '#e3e5e0', nervuras: false, beiral: [0.5, 0.3],
      corBaixo: '#d3d6d5', trelicasBaixo: { alt: 2.4, cor: '#e9ebea', cada: 2, voltas: [0.03, 0.5], zigue: true } }
  ],
  /* A FACHADA de placas de inox furadas: o térreo escuro (5 m), as placas de mosaico prateado a prumo e a curva de cima, que
     deita 4,5 m pra dentro até a beira do telhado, escura com a grade clara (o xadrez forte das fotos) */
  fachada: { contorno: FACHADA, h: 37.9, cor: '#8f979b', paineis: { larg: 2.2 },
    perfil: { base: { ate: 5, recuo: -1.5, cor: '#2f3336', corForro: '#596064' },
      faixa: { ate: 30, sai: 0, fileiras: 16, cor: '#bfc5c8', cor2: '#959ea3', junta: '#7d858a', moldura: '#a9b0b3', molduraAlt: 0.1 },
      capuz: { de: 30, entra: 4.5, fatias: 8, cor: '#3d4347', grade: { cor: '#e3e6e7', cada: 1 } } } },
  blocos: [
    ...PORTICOS.flatMap(trelica), ...PORTICOS.flatMap(torre),
    /* o nome do clube no telhado das duas laterais, no lugar do letreiro do patrocinador */
    { u: 1, v: 71.2, w: 60, d: 9, h: 0.3, y: 38.05, cor: '#e3e5e0', texto: 'PALMEIRAS', corTexto: '#1f6a40', textoLargura: 0.94, textoAltura: 0.7, giro: 180, cobertura: true },
    { u: 1, v: -71.2, w: 60, d: 9, h: 0.3, y: 38.05, cor: '#e3e5e0', texto: 'PALMEIRAS', corTexto: '#1f6a40', textoLargura: 0.94, textoAltura: 0.7, cobertura: true },
    /* os dois telões, pendurados na beira da abertura, no meio dos fundos */
    { u: 55.2, v: 0, w: 0.9, d: 13.4, h: 7.7, y: 26.6, cor: '#1a1f27', cobertura: true },
    { u: -55.2, v: 0, w: 0.9, d: 13.4, h: 7.7, y: 26.6, cor: '#1a1f27', cobertura: true },
    /* os túneis grandes no meio dos dois fundos */
    { u: 66.5, v: 0, w: 5, d: 9, h: 3.2, cor: '#26302b' }, { u: -62.5, v: 0, w: 5, d: 9, h: 3.2, cor: '#26302b' }
  ],
  entorno: [
    /* (o edifício-garagem do nordeste: o polígono do mapa entra uns 8 m por baixo da fachada do estádio — vai na caixa até 1 m
       dela, com a altura das fotos, nove andares e o terraço) */
    { tipo: 'ruas', lista: RUAS }, { tipo: 'predios', lista: PREDIOS },
    /* o prédio baixo de faixas verdes encostado na fachada oeste (o satélite) */
    { tipo: 'predio', u: -25.5, v: 91.8, w: 85.5, d: 7.3, h: 11, cor: '#dcddd8', cor2: '#2f8a4e' },
    /* o clube: a piscina olímpica e a de saltos, o bosque e as quadras de saibro */
    { tipo: 'piscina', u: -151.7, v: -4.8, w: 50.2, d: 25.1 }, { tipo: 'piscina', u: -116.4, v: -4.9, w: 16.1, d: 16.1 },
    { tipo: 'arvores', u: -146.8, v: 44.5, w: 90, d: 58, n: 34 },
    { tipo: 'grama', u: 101, v: 106, w: 36.6, d: 54, giro: 58.9, cor: '#b0664a' },
    { tipo: 'arvores', u: 118, v: 52, w: 40, d: 50, n: 18 }
  ],
  /* A CENA DE ARREDORES (no quadro do dono): no mapa as piscinas do clube só tiram o chão e as quadras de saibro saem verdes —
     aqui a água das duas piscinas, o saibro das quadras (o satélite) e as árvores do bosque */
  ajusteArredores: {
    entorno: [
      /* (a terceira piscina do mapa, mais ao sul, não está no satélite: ali é o canteiro de obra) */
      { tipo: 'piscina', u: -147.8, v: -4.05, w: 50.2, d: 25.1 }, { tipo: 'piscina', u: -112.5, v: -4.2, w: 16.2, d: 16.2 },
      { tipo: 'arvores', pts: BOSQUE }
    ],
    pisos: [
      [[91, 136.5], [106.6, 127], [87.7, 95.7], [71.9, 105.2]], [[106.6, 127], [122, 117.6], [103.2, 86.3], [87.7, 95.7]],
      [[122, 117.6], [137.4, 108.3], [118.3, 77.2], [103.2, 86.3]],
      [[75.3, 146], [91, 136.5], [71.9, 105.2], [56.3, 114.4], [57.6, 116.8], [62.4, 124.7], [67.2, 132.4]],
      [[62.5, 135.3], [67.2, 132.4], [62.4, 124.7], [57.6, 116.8], [52.9, 119.7], [58, 127.9]]
    ].map(pts => ({ pts, cor: '#a9623f', y: 0.08 }))
  },
  /* a vista de dentro: o canto sudoeste do lance de baixo, olhando pra lateral leste e o D do Gol Norte */
  vista: [-66, 9.5, 50, 25, 11, -20, 66],
  /* as torcidas: cada escalão atrás da entrada dele (as marcas do dono); a visitante no lance de cima do canto sudeste */
  jogo: { mandante1: [270, 302], mandante2: [304, 326], mandante3: [86, 108], visitante: [209, 239], tunelMandante: 0, tunelVisitante: 217, folgaPM: 5,
          fracao: { mandante1: 0.22, mandante2: 0.22, mandante3: 0.22, visitante1: 0.88, visitante2: 0.9, visitante3: 0.88 },
          torcidas: { mancha_verde: 'mandante1', tup: 'mandante2' } }
};
