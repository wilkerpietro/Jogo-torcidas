/* =========================================================
   OS ARREDORES DE VERDADE DE UM ESTÁDIO (dono, 16/11/2026: "Cena de arredores
   fiel à realidade em todos os estádios e o acesso ao estádio também";
   "ruas do openstreetmap, quarteirões preenchidos com casas genéricas (pegar
   do projeto antigo do jogo 3d), e os prédios, torres, ginásios, clubes e
   viadutos feitos à mão"; "O limite é dois quarteirões ao redor do estádio.
   Entrada do estádio bem feita com os corredores que dão acesso exatamente
   aos setores das respectivas organizadas").

   A ficha do estádio ganha `arredores`:
     osm       as ruas de verdade, no quadro da ficha (osm_arredores.py);
     quadro    { u, v, cu, cv }: meia largura e meia altura da cena, em metros, e o
               meio dela (se não for o meio do campo);
     limite    o contorno de até onde se anda (dono, com o desenho por cima da
               primeira versão: "Pode ser uma cena só desse tamanho"): fora
               dele a cidade continua desenhada, mais escura, e não se pisa;
     pisos     o chão andável FORA das ruas, em ordem: `{ pts }` (polígono),
               `{ pts, larg }` (faixa) e `{ pts, tira: true }` (recorta);
     portoes   [{ n, nome, u, v, dir: [du, dv] }]: onde fica cada portão e pra
               que lado se entra;
     bondes    { mandante1: { de: [u, v], portao: n }, .. }: de onde cada
               bonde chega (o ponto encosta sozinho na rua mais perto; com
               `exato: true` fica onde foi posto, se ali se anda) e por
               qual portão entra;
     servico   true: as ruas de serviço do mapa (as do estacionamento) também
               entram, sem calçada e sem casa (o Serra Dourada, que fica no
               meio de um estacionamento);
     grades    [{ de, ate }] (o cordão que separa a visitante), filas
               [{ pts }] (o gradil de organizar fila), pm [[u, v], ..];
     predios   { 'nome no mapa': { h, cor } }: a altura dos prédios que o
               mapa tem contorno; `entorno`: o que é feito à mão (os mesmos
               tipos do `entorno` da ficha).
   As CASAS são as do jogo 3D antigo (cenario3d/js/casas3d.js), no modo
   chapado (cor lisa, sem textura): um lote a cada 7 a 12 m, dos dois lados
   de cada rua, onde couber.
   ========================================================= */
import { raioDe } from './estadio_lowpoly.mjs';
const RAD = Math.PI / 180;
/* o metro do jogo 3D antigo, em unidades do mundo dele (construtor3d.js) */
const M = 34 / 1.75;
const VIAS = new Set(['trunk', 'primary', 'secondary', 'secondary_link', 'tertiary', 'tertiary_link', 'residential', 'living_street', 'unclassified', 'pedestrian']);
const dSeg = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, q = dx * dx + dy * dy || 1e-9, t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / q)); return Math.hypot(px - ax - dx * t, py - ay - dy * t); };
const dentroPoli = (pts, x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
function semente(n) { let s = n >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

/* ---- A PLANTA: a malha de 1 m com as vias, o chão andável e os lotes ---- */
export function preparar(ficha) {
  const ar = ficha.arredores, osm = ar.osm, MU = ar.quadro.u, MV = ar.quadro.v, cu = ar.quadro.cu || 0, cv = ar.quadro.cv || 0, B = 26;
  const x0 = cu - MU - B, y0 = cv - MV - B, GW = Math.ceil((MU + B) * 2), GH = Math.ceil((MV + B) * 2);
  const via = new Uint8Array(GW * GH), ocup = new Uint8Array(GW * GH), piso = new Uint8Array(GW * GH);
  const cel = (u, v) => { const i = Math.floor(u - x0), j = Math.floor(v - y0); return i < 0 || j < 0 || i >= GW || j >= GH ? -1 : j * GW + i; };
  const calc = ar.calcada == null ? 2.6 : ar.calcada;
  const ruas = osm.ruas.filter(r => (VIAS.has(r.tipo) || (ar.servico && r.tipo === 'service')) && !(ar.semRua || []).includes(r.nome)).map(r => Object.assign({}, r, { larg: (ar.largura && ar.largura[r.nome]) || r.larg }))
    .sort((a, b) => b.larg - a.larg);
  const pintarFaixa = (pts, meia, valor, alvo) => { for (let k = 0; k < pts.length - 1; k++) { const ax = pts[k][0], ay = pts[k][1], bx = pts[k + 1][0], by = pts[k + 1][1];
      const i0 = Math.max(0, Math.floor(Math.min(ax, bx) - meia - x0)), i1 = Math.min(GW - 1, Math.ceil(Math.max(ax, bx) + meia - x0));
      const j0 = Math.max(0, Math.floor(Math.min(ay, by) - meia - y0)), j1 = Math.min(GH - 1, Math.ceil(Math.max(ay, by) + meia - y0));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (dSeg(x0 + i + 0.5, y0 + j + 0.5, ax, ay, bx, by) <= meia) alvo[j * GW + i] = valor; } };
  const pintarPoli = (pts, valor, alvo) => { let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const p of pts) { a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]); }
    for (let j = Math.max(0, Math.floor(b0 - y0)); j <= Math.min(GH - 1, Math.ceil(b1 - y0)); j++) for (let i = Math.max(0, Math.floor(a0 - x0)); i <= Math.min(GW - 1, Math.ceil(a1 - x0)); i++)
      if (dentroPoli(pts, x0 + i + 0.5, y0 + j + 0.5)) alvo[j * GW + i] = valor; };
  /* as vias: 2 = calçada, 1 = asfalto */
  for (const r of ruas) if (r.tipo !== 'service') pintarFaixa(r.pts, r.larg / 2 + calc, 2, via);
  /* (a rua de serviço não tem calçada: com 5 m, na escala da cena, o corpo do boneco não cabia nela e o bonde ficava preso;
     anda-se numa faixa de pelo menos 9 m — o asfalto desenhado continua com a largura do mapa) */
  for (const r of ruas) pintarFaixa(r.pts, r.tipo === 'service' ? Math.max(r.larg / 2, ar.servicoMeia || 4.5) : r.larg / 2, 1, via);
  /* onde não cabe casa: as vias, o estádio, os prédios e as áreas do mapa, e o que a ficha reservar */
  for (let q = 0; q < via.length; q++) if (via[q]) ocup[q] = 1;
  for (const a of osm.areas) if (/stadium|pitch|park|parking|wood|railway/.test(a.tipo) && a.pts.length > 3) pintarPoli(a.pts, 1, ocup);
  for (const p of osm.predios) pintarPoli(p.pts, 1, ocup);
  for (const p of ar.reservas || []) pintarPoli(p, 1, ocup);
  for (const e of ar.entorno || []) if (e.w && e.d) pintarPoli([[e.u - e.w / 2 - 1, e.v - e.d / 2 - 1], [e.u + e.w / 2 + 1, e.v - e.d / 2 - 1], [e.u + e.w / 2 + 1, e.v + e.d / 2 + 1], [e.u - e.w / 2 - 1, e.v + e.d / 2 + 1]], 1, ocup);
  /* o chão andável fora das vias, na ordem da ficha */
  for (const p of ar.pisos || []) { if (p.larg) pintarFaixa(p.pts, p.larg / 2, p.tira ? 0 : 1, piso); else pintarPoli(p.pts, p.tira ? 0 : 1, piso); }
  for (let q = 0; q < piso.length; q++) if (piso[q]) ocup[q] = 1;
  /* OS LOTES: andando por cada rua, dos dois lados, um lote onde couber (o fundo encolhe se bater em alguma coisa) */
  const rnd = semente(ar.semente || 7), lotes = [];
  const cabe = (fu, fv, tx, ty, nx, ny, w, d) => { for (let a = 0.5; a < d; a += 1) for (let b = -w / 2 + 0.5; b < w / 2; b += 1) { const q = cel(fu + tx * b + nx * a, fv + ty * b + ny * a); if (q < 0 || ocup[q]) return false; } return true; };
  const marcar = (fu, fv, tx, ty, nx, ny, w, d) => { for (let a = 0; a <= d; a += 0.5) for (let b = -w / 2; b <= w / 2; b += 0.5) { const q = cel(fu + tx * b + nx * a, fv + ty * b + ny * a); if (q >= 0) ocup[q] = 2; } };
  for (const r of ruas) { if (r.tipo === 'pedestrian' || r.tipo === 'service' || r.ponte || r.tunel) continue;
    const eixo = r.tipo !== 'residential' && r.tipo !== 'living_street';
    for (const lado of [1, -1]) { let s = rnd() * 3;
      for (let k = 0; k < r.pts.length - 1; k++) { const ax = r.pts[k][0], ay = r.pts[k][1], bx = r.pts[k + 1][0], by = r.pts[k + 1][1], L = Math.hypot(bx - ax, by - ay); if (L < 1) continue;
        const tx = (bx - ax) / L, ty = (by - ay) / L, nx = -ty * lado, ny = tx * lado, rec = r.larg / 2 + calc + 0.3;
        while (s + 6 <= L) { const w = Math.min(L - s, eixo ? 7 + rnd() * 6 : 7 + rnd() * 5), d0 = 15 + rnd() * 9, fu = ax + tx * (s + w / 2) + nx * rec, fv = ay + ty * (s + w / 2) + ny * rec;
          /* (`lotesSo`: a casa inventada só nasce dentro desses contornos — o Mineirão, em que fora do São José o outro lado
             das avenidas é a UFMG, o Mineirinho e a mata, sem casa) */
          if (ar.lotesSo && !ar.lotesSo.some(pg => dentroPoli(pg, fu, fv))) { s += 2; continue; }
          let d = 0; for (const dd of [d0, d0 * 0.75, 10.5, 8]) if (cabe(fu, fv, tx, ty, nx, ny, w, dd)) { d = dd; break; }
          if (d) { marcar(fu, fv, tx, ty, nx, ny, w, d); const h = rnd(), g = rnd();
            const o = eixo ? (h < 0.28 ? { tipo: 'casa', placa: true, alt: 3.7 } : h < 0.5 ? { tipo: 'sobrado', placa: true, alt: 6.8 } : h < 0.72 ? { tipo: 'predio', alt: 9 + 3 * Math.floor(g * 3), placa: g < 0.5 } : h < 0.8 ? { tipo: 'galpao', alt: 6 } : { tipo: 'sobrado', alt: 6.4 })
                           : (h < 0.5 ? { tipo: 'casa', alt: 3.3 } : h < 0.86 ? { tipo: 'sobrado', alt: 6.4 } : h < 0.95 ? { tipo: 'predio', alt: 9 + 3 * Math.floor(g * 2) } : { tipo: 'casa', placa: true, alt: 3.7 });
            if (d < 9.5 && o.tipo === 'predio') { o.tipo = 'sobrado'; o.alt = 6.4; delete o.placa; }
            lotes.push(Object.assign({ u: fu, v: fv, tx, ty, nx, ny, w, d }, o)); s += w; } else s += 2; }
        s = Math.max(0, s - L); } } }
  /* AS ÁRVORES EM ORDEM (dono, 24/12/2026, na vista de rua do Maracanã: "Tem árvore no meio da rua, corrija e organize isso").
     A mancha de árvores do satélite (`arvores`: o retângulo da copa e quantas árvores) sorteava os troncos dentro do
     retângulo; a copa cobre a rua, então o tronco caía no asfalto, e onde o quarteirão foi reduzido a mancha ficava em cima
     da rua que chegou. Em toda cena do mapa de verdade (cada estádio é uma cena de arredores diferente; `arvoresEmOrdem:
     false` desliga), cada mancha vira árvores postas — o molde dos 9 quarteirões (`padrao`) já põe as dele na calçada:
     - na calçada: dos dois lados de cada rua, um tronco a cada 8 m (contados do começo da rua, pra fileira seguir de uma
       mancha pra outra), a 0,9 m do meio-fio, onde a mancha cobre (com 3 m de folga), até o tanto de árvores dela. Fica longe
       do cruzamento (a 2,5 m do asfalto da outra rua) e de prédio;
     - o resto da mancha, no chão livre de dentro dela (a esplanada, o estacionamento, a praça, o quintal): em fileiras de
       7 m no rumo da rua mais perto, a 1,5 m do asfalto e a 2,5 m de prédio, de lote de casa e do estádio, no mínimo; a
       mancha de poucas árvores pra tanto chão espalha as dela pela mancha toda (cada uma no ponto da grade mais longe das
       outras), em vez de juntá-las no meio;
     - a mancha no verde desenhado (o piso verde do entorno: a mata, o canteiro, o gramado do parque) fica solta, como no
       mato, a 3 m uma da outra (a copa fechada da mata do satélite) — a mata da UFMG no Mineirão, o parque do lago no
       Beira-Rio;
     - entre duas árvores, 5 m no mínimo (3 m no verde).
     O piso de pedra desenhado no entorno (a rampa, o ladrilho) e a água não levam árvore. A mancha continua guardando o
     lugar dela das casas (acima), como antes: os lotes não mudam. */
  let entorno = ar.entorno || [];
  if (ar.arvoresEmOrdem !== false && !ar.padrao) {
    const rd = x => Math.round(x * 100) / 100, bloq = new Uint8Array(GW * GH);
    for (const p of osm.predios) pintarPoli(p.pts, 1, bloq);
    for (const a of osm.areas) if (/pitch|railway|water|swimming/.test(a.tipo) && a.pts.length > 3) pintarPoli(a.pts, 1, bloq);
    for (const p of ar.pisos || []) if (p.tira && !p.larg) pintarPoli(p.pts, 1, bloq);
    /* (o verde: o matiz entre o amarelo-esverdeado e o verde-água, com cor de verdade — o cinza do ladrilho e o azul do lago não) */
    const verdeDe = c => { const m = /^#([0-9a-f]{6})$/i.exec(c || ''); if (!m) return false; const n = parseInt(m[1], 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b);
      return mx === g && mx - mn >= 0.12 * (mx + mn) && (b - r) / (mx - mn) <= 0.83; };
    const verde = new Uint8Array(GW * GH);
    for (const e of entorno) if (e.tipo === 'piso' && e.pts) pintarPoli(e.pts, 1, verdeDe(e.cor) ? verde : bloq);
    for (let q = 0; q < ocup.length; q++) if (ocup[q] === 2) bloq[q] = 1;
    const perto = (u, v, raio, f) => { for (let a = -raio; a <= raio; a += 0.5) for (let b = -raio; b <= raio; b += 0.5) { if (a * a + b * b > raio * raio) continue;
      const q = cel(u + a, v + b); if (q >= 0 && f(q)) return true; } return false; };
    const noQuadro = (u, v) => Math.abs(u - cu) < MU - 2 && Math.abs(v - cv) < MV - 2;
    const manchas = entorno.filter(e => e.tipo === 'arvores' && e.w && e.d && e.n), postas = new Map(manchas.map(e => [e, []]));
    /* (as postas numa grade de 5 m, pra conferir a distância só com as vizinhas: a mata do Beira-Rio passa de mil árvores) */
    const grade5 = new Map(), ch5 = (i, j) => i * 65536 + j;
    const longe = (u, v, dm = 5) => { const i0 = Math.floor(u / 5), j0 = Math.floor(v / 5);
      for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) for (const t of grade5.get(ch5(i, j)) || []) if (Math.hypot(t[0] - u, t[1] - v) < dm) return false;
      return true; };
    const por = (e, t) => { postas.get(e).push(t); const k = ch5(Math.floor(t[0] / 5), Math.floor(t[1] / 5)); if (!grade5.has(k)) grade5.set(k, []); grade5.get(k).push(t); };
    const hash = (u, v) => { const x = Math.sin(u * 12.9898 + v * 78.233) * 43758.5453; return x - Math.floor(x); };
    /* (a calçada: os pontos de 8 em 8 m de cada rua; cada um vai pra mancha de meio mais perto que o cobre) */
    const PASSO = 8, cand = new Map(manchas.map(e => [e, []]));
    for (const r of ruas) { if (r.tipo === 'service' || r.tipo === 'pedestrian' || r.ponte || r.tunel) continue;
      const off = r.larg / 2 + Math.min(0.9, calc * 0.4); let s0 = 0;
      for (let k = 0; k < r.pts.length - 1; k++) { const ax = r.pts[k][0], ay = r.pts[k][1], bx = r.pts[k + 1][0], by = r.pts[k + 1][1], L = Math.hypot(bx - ax, by - ay);
        if (L < 0.5) { s0 += L; continue; }
        const tx = (bx - ax) / L, ty = (by - ay) / L;
        for (let s = Math.ceil((s0 - PASSO / 2) / PASSO) * PASSO + PASSO / 2 - s0; s < L; s += PASSO) for (const lado of [1, -1]) {
          const u = ax + tx * s - ty * off * lado, v = ay + ty * s + tx * off * lado, q = cel(u, v);
          if (q < 0 || via[q] !== 2 || bloq[q] || !noQuadro(u, v) || perto(u, v, 1, qq => bloq[qq])) continue;
          if (ruas.some(o => o !== r && !(r.nome && o.nome === r.nome) && o.pts.some((p, i) => i < o.pts.length - 1 && dSeg(u, v, p[0], p[1], o.pts[i + 1][0], o.pts[i + 1][1]) < o.larg / 2 + 2.5))) continue;
          let m = null, dm = 1e9; for (const e of manchas) if (Math.abs(u - e.u) <= e.w / 2 + 3 && Math.abs(v - e.v) <= e.d / 2 + 3) { const d = Math.hypot(u - e.u, v - e.v); if (d < dm) { dm = d; m = e; } }
          if (m) cand.get(m).push([u, v, dm]); }
        s0 += L; } }
    for (const e of manchas) for (const [u, v] of cand.get(e).sort((a, b) => a[2] - b[2])) { if (postas.get(e).length >= e.n) break;
      if (!longe(u, v)) continue; por(e, [rd(u), rd(v), rd(2 + hash(u, v) * 0.8)]); }
    /* (o chão livre de dentro da mancha: a grade de 7 m no rumo da rua mais perto, presa no zero do quadro, pra duas manchas
       vizinhas no mesmo rumo caírem nas mesmas fileiras) */
    const F = 7, livre = (u, v, q) => !(q < 0 || via[q] || bloq[q] || !noQuadro(u, v) || perto(u, v, 1.5, qq => via[qq] === 1) || perto(u, v, 2.5, qq => bloq[qq]));
    for (const e of manchas) { let falta = e.n - postas.get(e).length; if (falta <= 0) continue;
      /* (no verde: solta, como no mato — os pontos do sorteio vêm do lugar da mancha, não da ordem das fichas) */
      let chao = 0, noVerde = 0;
      for (let a = -e.w / 2 + 1; a < e.w / 2; a += 2) for (let b = -e.d / 2 + 1; b < e.d / 2; b += 2) { const q = cel(e.u + a, e.v + b); if (q < 0 || via[q] || bloq[q]) continue; chao++; if (verde[q]) noVerde++; }
      if (chao && noVerde * 2 >= chao) {
        for (let k = 0; k < e.n * 16 && falta > 0; k++) {
          const u = e.u + (hash(e.u + k * 1.618, e.v - k * 2.414) - 0.5) * e.w, v = e.v + (hash(e.v + k * 3.303, e.u + k * 0.577) - 0.5) * e.d;
          if (!livre(u, v, cel(u, v)) || !longe(u, v, 3)) continue;
          por(e, [rd(u), rd(v), rd(2.4 + hash(v, u) * 2)]); falta--; }
        continue; }
      let mp = null; for (const r of ruas) for (let i = 0; i < r.pts.length - 1; i++) { const d = dSeg(e.u, e.v, r.pts[i][0], r.pts[i][1], r.pts[i + 1][0], r.pts[i + 1][1]); if (!mp || d < mp.d) mp = { d, a: r.pts[i], b: r.pts[i + 1] }; }
      const Lm = mp ? Math.hypot(mp.b[0] - mp.a[0], mp.b[1] - mp.a[1]) || 1 : 1, tx = mp ? (mp.b[0] - mp.a[0]) / Lm : 1, ty = mp ? (mp.b[1] - mp.a[1]) / Lm : 0;
      const a0 = Math.round((e.u * tx + e.v * ty) / F), b0 = Math.round((-e.u * ty + e.v * tx) / F), N = Math.ceil(Math.hypot(e.w, e.d) / 2 / F) + 1, lista = [];
      for (let i = -N; i <= N; i++) for (let j = -N; j <= N; j++) { const a = (a0 + i) * F, b = (b0 + j) * F, u = a * tx - b * ty, v = a * ty + b * tx;
        if (Math.abs(u - e.u) > e.w / 2 || Math.abs(v - e.v) > e.d / 2) continue;
        if (!livre(u, v, cel(u, v))) continue;
        lista.push([u, v, Math.hypot(u - e.u, v - e.v)]); }
      /* (a mancha de poucas árvores pra tanto chão espalha as dela pela mancha toda, nas fileiras da grade: a primeira no
         ponto do meio, cada outra no ponto mais longe das que já estão nela — as da calçada contam —, com buracos iguais) */
      lista.sort((x, y) => x[2] - y[2]);
      const dm = lista.map(p => postas.get(e).reduce((m, t) => Math.min(m, Math.hypot(t[0] - p[0], t[1] - p[1])), Infinity)), usado = new Uint8Array(lista.length);
      while (falta > 0) { let k = -1;
        for (let i = 0; i < lista.length; i++) if (!usado[i] && (k < 0 || dm[i] > dm[k] + 1e-6)) k = i;
        if (k < 0) break; usado[k] = 1; const [u, v] = lista[k]; if (!longe(u, v)) continue;
        por(e, [rd(u), rd(v), rd(2.4 + hash(u, v) * 2)]); falta--;
        for (let i = 0; i < lista.length; i++) if (!usado[i]) dm[i] = Math.min(dm[i], Math.hypot(lista[i][0] - u, lista[i][1] - v)); } }
    entorno = entorno.flatMap(e => { if (!postas.has(e)) return [e]; const pts = postas.get(e); return pts.length ? [{ tipo: 'arvores', pts }] : []; });
  }
  const andavel = (u, v) => { const q = cel(u, v); return q >= 0 && (via[q] > 0 || piso[q] > 0) && (!ar.limite || dentroPoli(ar.limite, u, v)); };
  /* o ponto de rua (no eixo) mais perto de um lugar: é onde nasce o bonde. (Se o ponto do trecho mais perto da marca cai fora
     do quadro ou do limite, vale o ponto do mesmo trecho mais perto dela que fica dentro — 24/12/2026, o Maracanã só com os
     quarteirões vizinhos: a chegada do Fla×Flu na Rei Pelé ficou fora do quadro, e o bonde ia nascer numa rua de serviço do
     complexo em vez de na avenida) */
  const dentro = (x, y) => Math.abs(x - cu) <= MU - 4 && Math.abs(y - cv) <= MV - 4 && (!ar.limite || dentroPoli(ar.limite, x, y));
  const naRua = (u, v) => { let m = null; for (const r of ruas) for (let k = 0; k < r.pts.length - 1; k++) { const ax = r.pts[k][0], ay = r.pts[k][1], bx = r.pts[k + 1][0], by = r.pts[k + 1][1], dx = bx - ax, dy = by - ay, q = dx * dx + dy * dy || 1e-9;
      const t = Math.max(0, Math.min(1, ((u - ax) * dx + (v - ay) * dy) / q)); let x = ax + dx * t, y = ay + dy * t;
      if (!dentro(x, y)) { const L = Math.sqrt(q); let ach = null;
        for (let s = 0.5; s <= L && !ach; s += 0.5) for (const tt of [t - s / L, t + s / L]) { if (tt < 0 || tt > 1) continue; const xx = ax + dx * tt, yy = ay + dy * tt;
          if (dentro(xx, yy) && (!ach || Math.hypot(u - xx, v - yy) < Math.hypot(u - ach[0], v - ach[1]))) ach = [xx, yy]; }
        if (!ach) continue; [x, y] = ach; }
      const d = Math.hypot(u - x, v - y); if (!m || d < m.d) m = { d, u: x, v: y }; }
    return m ? [m.u, m.v] : [u, v]; };
  return { ar, osm, MU, MV, cu, cv, calc, ruas, lotes, via, piso, cel, andavel, naRua, entorno };
}

/* ---- O PRÉDIO DA FICHA DAS CASAS (casas_streetview.py): a parede até a altura medida e o telhado visto de cima ----
   telha    o de barro, em duas águas: a cumeeira no meio do retângulo justo do contorno, no sentido comprido, com 27° de
            caimento (até 4 m), e os oitões da cor da parede;
   fibro    o de amianto, em duas águas baixas (10°); metal: o galpão, quase plano (7°);
   laje     plana, com a platibanda de 0,9 m (a beira de cima na cor da parede, que de cima desenha o contorno do prédio) e a
            caixa d'água: a de concreto (com a casa de máquinas) no prédio de 4 andares ou mais, a de plástico na casa. */
const anel = pts => { const a = pts.map(q => [q[0], q[1]]); if (a.length > 2 && Math.hypot(a[0][0] - a[a.length - 1][0], a[0][1] - a[a.length - 1][1]) < 1e-6) a.pop(); return a; };
/* o retângulo de menor área que cobre o contorno (pelas direções das paredes): o meio, o eixo comprido e a meia largura curta */
function retanguloJusto(pts) { let m = null;
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.4) continue;
    const tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L; let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    for (const q of pts) { const x = q[0] * tx + q[1] * ty, y = -q[0] * ty + q[1] * tx; a0 = Math.min(a0, x); a1 = Math.max(a1, x); b0 = Math.min(b0, y); b1 = Math.max(b1, y); }
    const area = (a1 - a0) * (b1 - b0); if (!m || area < m.area) m = { area, tx, ty, a0, a1, b0, b1 }; }
  const ac = (m.a0 + m.a1) / 2, bc = (m.b0 + m.b1) / 2, cu = ac * m.tx - bc * m.ty, cv = ac * m.ty + bc * m.tx;
  return (m.a1 - m.a0 >= m.b1 - m.b0) ? { cu, cv, ex: m.tx, ey: m.ty, comp: (m.a1 - m.a0) / 2, meia: (m.b1 - m.b0) / 2 } : { cu, cv, ex: -m.ty, ey: m.tx, comp: (m.b1 - m.b0) / 2, meia: (m.a1 - m.a0) / 2 }; }
/* o pedaço do contorno onde f >= 0 (Sutherland–Hodgman, um semiplano) */
const cortar = (pts, f) => { const out = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], fa = f(a), fb = f(b);
    if (fa >= 0) out.push(a); if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return out; };
const misturar = (h1, h2, t) => { const a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16), c = k => Math.round(((a >> k) & 255) * (1 - t) + ((b >> k) & 255) * t);
  return '#' + ((c(16) << 16) | (c(8) << 8) | c(0)).toString(16).padStart(6, '0'); };
function predioDaCasa(THREE, T, P, pts0, ca, grupo, mat, sombra) {
  const pts = anel(pts0), h = ca.h, parede = ca.parede || '#d6d2c6', teto = ca.teto || '#8f8d88';
  if (pts.length < 3) return;
  const tris = q => THREE.ShapeUtils.triangulateShape(q.map(x => new THREE.Vector2(x[0], x[1])), []).map(t => t.map(i => q[i]));
  /* a parede, do chão à altura */
  const sh = new THREE.Shape(pts.map(q => new THREE.Vector2(q[0], q[1]))), g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2);
  grupo.add(sombra(new THREE.Mesh(g, mat(parede, { flatShading: true }))));
  const r = retanguloJusto(pts), nx = -r.ey, ny = r.ex, s = q => (q[0] - r.cu) * nx + (q[1] - r.cv) * ny;
  if (ca.telhado !== 'laje') {
    const inc = ca.telhado === 'telha' ? 0.51 : ca.telhado === 'fibro' ? 0.18 : 0.12, sobe = Math.min(r.meia * inc, 4), meia = Math.max(r.meia, 0.5);
    const z = q => h + sobe * Math.max(0, 1 - Math.abs(s(q)) / meia);
    for (const lado of [1, -1]) { const m = cortar(pts, q => lado * s(q)); if (m.length < 3) continue;
      for (const t of tris(m)) T.tri(P(t[0][0], t[0][1], z(t[0]) + 0.03), P(t[1][0], t[1][1], z(t[1]) + 0.03), P(t[2][0], t[2][1], z(t[2]) + 0.03), teto);
      /* (os oitões: da altura da parede até a água, onde a parede não é beiral) */
      for (let i = 0; i < m.length; i++) { const a = m[i], b = m[(i + 1) % m.length], za = z(a), zb = z(b);
        if ((Math.abs(s(a)) < 1e-3 && Math.abs(s(b)) < 1e-3) || (za - h < 0.03 && zb - h < 0.03)) continue;
        T.quad(P(a[0], a[1], h), P(b[0], b[1], h), P(b[0], b[1], zb), P(a[0], a[1], za), parede); } }
    return; }
  /* a laje, a platibanda e a caixa d'água */
  for (const t of tris(pts)) T.tri(P(t[0][0], t[0][1], h + 0.02), P(t[1][0], t[1][1], h + 0.02), P(t[2][0], t[2][1], h + 0.02), teto);
  let ar2 = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; ar2 += a[0] * b[1] - b[0] * a[1]; }
  const sg = ar2 > 0 ? 1 : -1, PL = 0.9, LB = 0.35, borda = misturar(parede, '#9a968c', 0.25);
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.05) continue;
    const ix = -(b[1] - a[1]) / L * sg * LB, iy = (b[0] - a[0]) / L * sg * LB, a2 = [a[0] + ix, a[1] + iy], b2 = [b[0] + ix, b[1] + iy];
    T.quad(P(a[0], a[1], h), P(b[0], b[1], h), P(b[0], b[1], h + PL), P(a[0], a[1], h + PL), parede);
    T.quad(P(a[0], a[1], h + PL), P(b[0], b[1], h + PL), P(b2[0], b2[1], h + PL), P(a2[0], a2[1], h + PL), borda);
    T.quad(P(a2[0], a2[1], h + 0.02), P(b2[0], b2[1], h + 0.02), P(b2[0], b2[1], h + PL), P(a2[0], a2[1], h + PL), misturar(parede, '#6f6c66', 0.3)); }
  /* a caixa d'água, no meio do retângulo justo (ou no meio do maior triângulo, se o meio cair fora), alinhada com ele */
  if (ca.n < 2) return;
  const grande = ca.n >= 4, cw = grande ? 2.2 : 0.8, cd = grande ? 1.6 : 0.8, ch = grande ? 2.6 : 1.3;
  let cu = r.cu, cv = r.cv;
  const dentro = (u, v) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1]; if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) c = !c; } return c; };
  const cantos = (u, v, k) => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => [u + r.ex * cw * k * a + nx * cd * k * b, v + r.ey * cw * k * a + ny * cd * k * b]);
  if (!dentro(cu, cv)) { let mx = 0; for (const t of tris(pts)) { const A = Math.abs((t[1][0] - t[0][0]) * (t[2][1] - t[0][1]) - (t[2][0] - t[0][0]) * (t[1][1] - t[0][1])); if (A > mx) { mx = A; cu = (t[0][0] + t[1][0] + t[2][0]) / 3; cv = (t[0][1] + t[1][1] + t[2][1]) / 3; } } }
  const k = [1, 0.7, 0.5].find(k => cantos(cu, cv, k).every(q => dentro(q[0], q[1]))); if (!k) return;
  const c = cantos(cu, cv, k), y0 = h + 0.02, y1 = h + ch * (k > 0.6 ? 1 : 0.8);
  const corC = grande ? misturar(parede, '#bdbab2', 0.45) : (Math.round(cu * 7 + cv * 3) & 1 ? '#3f6fa8' : '#a9b0b2');
  T.quad(P(c[0][0], c[0][1], y1), P(c[1][0], c[1][1], y1), P(c[2][0], c[2][1], y1), P(c[3][0], c[3][1], y1), grande ? misturar(teto, '#c9c6be', 0.5) : corC);
  for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4]; T.quad(P(a[0], a[1], y0), P(b[0], b[1], y0), P(b[0], b[1], y1), P(a[0], a[1], y1), corC); } }

/* ---- A FICHA GENÉRICA (dono, 24/12/2026: "aplique os modelos genéricos às demais casas do maracanã") ----
   A casa que o mapa não tem — a do lote — sai pelo mesmo prédio das casas medidas no Street View (predioDaCasa), com a ficha
   de uma casa de verdade do bairro sorteada (pelo lugar do lote) entre as do mesmo tamanho: a térrea entre as de 1 andar, o
   sobrado entre as de 2, o prédio entre as do número de andares dele (um a mais ou a menos, se forem menos de 3), o galpão
   entre as de telhado de metal ou de fibrocimento. Vêm dela a parede (e a segunda cor, e onde), o térreo, o telhado e a cor
   dele, e a altura (no prédio de outro número de andares, 2,9 m por andar e mais 0,9 m, como nas fichas). A escola, o posto e
   a vitrine de vidro não entram no sorteio, e o térreo de galpão só no do galpão. (A mesma conta no Blender: ficha_generica,
   arredores_planta.py) */
const ESPECIAIS = new Set(['escola', 'posto', 'vidro']);
/* (os tipos de prédio do mapa que são casa, loja ou galpão do bairro — os que a ficha genérica pode vestir —, e os de galpão) */
const CASA_DO_MAPA = new Set(['yes', 'house', 'residential', 'apartments', 'detached', 'semidetached_house', 'terrace', 'commercial', 'retail', 'office', 'industrial', 'warehouse', 'garage', 'garages', 'shed', 'kiosk', 'service']);
const GALPOES = new Set(['industrial', 'warehouse', 'commercial', 'retail', 'service']);
export function fichaGenerica(fichas, n, galpao, sorteio) {
  const comuns = fichas.filter(f => !ESPECIAIS.has(f.terreo));
  let lista = galpao ? comuns.filter(f => f.terreo === 'galpao' || f.telhado === 'metal' || f.telhado === 'fibro') : comuns.filter(f => f.n === n && f.terreo !== 'galpao');
  if (lista.length < 3 && !galpao) lista = comuns.filter(f => Math.abs(f.n - n) <= 1 && f.terreo !== 'galpao');
  if (!lista.length) lista = comuns.length ? comuns : fichas;
  const f = lista[Math.min(lista.length - 1, Math.floor(sorteio * lista.length))], nn = galpao ? f.n : n;
  const ca = { n: nn, h: f.n === nn ? f.h : Math.round((nn * 2.9 + 0.9) * 10) / 10, terreo: f.terreo, parede: f.parede, telhado: f.telhado, teto: f.teto, generica: true };
  if (f.parede2) Object.assign(ca, { parede2: f.parede2, onde2: f.onde2 });
  return ca; }

/* ---- O DESENHO: as ruas, as calçadas, as casas, os prédios do mapa, os portões ---- */
export function construirArredores(THREE, ficha, prep, casasMod) {
  const { ar, osm, MU, MV, cu, cv, calc, ruas, lotes } = prep, grupo = new THREE.Group();
  const mat = (h, extra) => new THREE.MeshLambertMaterial(Object.assign({ color: new THREE.Color(h) }, extra || {}));
  const sombra = m => { m.castShadow = true; m.receiveShadow = true; return m; };
  const caixa = (w, h, d, c, u, y, v, giro) => { const m = sombra(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c))); m.position.set(u, y, -v); if (giro) m.rotation.y = giro; grupo.add(m); return m; };
  /* uma malha de triângulos coloridos (o chão das ruas) */
  const Malha = () => { const pos = [], cor = [], c = new THREE.Color();
    const tri = (a, b, d, h) => { c.set(h); for (const p of [a, b, d]) { pos.push(p[0], p[1], p[2]); cor.push(c.r, c.g, c.b); } };
    return { tri, quad: (a, b, d, e, h) => { tri(a, b, d, h); tri(a, d, e, h); }, malha: () => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); g.computeVertexNormals();
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })); m.receiveShadow = true; return m; } }; };
  const P = (u, v, y) => [u, y, -v], C = Malha();
  const faixa = (pts, meia, y, h) => { for (let k = 0; k < pts.length - 1; k++) { const ax = pts[k][0], ay = pts[k][1], bx = pts[k + 1][0], by = pts[k + 1][1], L = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / L * meia, ny = (bx - ax) / L * meia;
      C.quad(P(ax + nx, ay + ny, y), P(bx + nx, by + ny, y), P(bx - nx, by - ny, y), P(ax - nx, ay - ny, y), h); }
    for (const p of pts) for (let i = 0; i < 12; i++) { const a0 = i * 30 * RAD, a1 = (i + 1) * 30 * RAD; C.tri(P(p[0], p[1], y), P(p[0] + Math.cos(a0) * meia, p[1] + Math.sin(a0) * meia, y), P(p[0] + Math.cos(a1) * meia, p[1] + Math.sin(a1) * meia, y), h); } };
  /* (o estádio cavado no terreno — `chao.nivel` e `chao.buraco` da ficha, o Mineirão: o grupo dos arredores sobe pro nível da
     esplanada, e o chão e os pisos que cobrem o meio do estádio se abrem na parede de fora) */
  /* (`furo` dos arredores, o Beira-Rio: sem cavar o estádio, os pisos que cobrem o meio dele se abrem nesse contorno — o
     calçadão do quarteirão ficava na mesma altura do gramado largo em volta do campo, e os dois brigavam) */
  const chF = ficha.chao || {}, cavado = !!(chF.nivel && chF.buraco), furo = cavado ? chF.buraco : ar.furo;
  const buraco = () => new THREE.Path(Array.from({ length: 240 }, (_, i) => { const a = i * 1.5, r = raioDe(a, furo); return new THREE.Vector2(Math.cos(a * RAD) * r, Math.sin(a * RAD) * r); }));
  const cobreMeio = pts => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const yi = pts[i][1], yj = pts[j][1]; if ((yi > 0) !== (yj > 0) && 0 < (pts[j][0] - pts[i][0]) * (0 - yi) / (yj - yi) + pts[i][0]) c = !c; } return c; };
  const poli = (pts, y, h) => { const sh = new THREE.Shape(pts.map(q => new THREE.Vector2(q[0], q[1]))); if (furo && cobreMeio(pts)) sh.holes.push(buraco()); const g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mat(h)); m.position.y = y; m.receiveShadow = true; grupo.add(m); };
  /* o chão dos quarteirões (aberto no buraco do estádio, quando ele é cavado no terreno) */
  if (cavado) { const W = MU + 60, H = MV + 60, sh = new THREE.Shape([[cu - W, cv - H], [cu + W, cv - H], [cu + W, cv + H], [cu - W, cv + H]].map(([x, y]) => new THREE.Vector2(x, y)));
    sh.holes.push(buraco());
    const g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mat(ar.corQuadra || '#8d887d')); m.receiveShadow = true; grupo.add(m); }
  else { const m = new THREE.Mesh(new THREE.PlaneGeometry((MU + 60) * 2, (MV + 60) * 2), mat(ar.corQuadra || '#8d887d')); m.rotation.x = -Math.PI / 2; m.position.set(cu, 0.0, -cv); m.receiveShadow = true; grupo.add(m); }
  /* as calçadas, o asfalto e a faixa do meio das ruas maiores */
  for (const r of ruas) if (r.tipo !== 'service') faixa(r.pts, r.larg / 2 + calc, 0.05, r.tipo === 'pedestrian' ? '#c9c2b0' : '#b9b5aa');
  for (const r of ruas) if (r.tipo !== 'pedestrian') faixa(r.pts, r.larg / 2, r.tipo === 'service' ? 0.085 : 0.09, r.tipo === 'service' ? '#646569' : r.larg >= 10 ? '#4f5054' : '#57585c');
  for (const r of ruas) { if (r.larg < 10) continue; let s = 2;
    for (let k = 0; k < r.pts.length - 1; k++) { const ax = r.pts[k][0], ay = r.pts[k][1], bx = r.pts[k + 1][0], by = r.pts[k + 1][1], L = Math.hypot(bx - ax, by - ay) || 1, tx = (bx - ax) / L, ty = (by - ay) / L, nx = -ty * 0.11, ny = tx * 0.11;
      for (; s + 3 < L; s += 7) { const u0 = ax + tx * s, v0 = ay + ty * s, u1 = ax + tx * (s + 3), v1 = ay + ty * (s + 3); C.quad(P(u0 + nx, v0 + ny, 0.11), P(u1 + nx, v1 + ny, 0.11), P(u1 - nx, v1 - ny, 0.11), P(u0 - nx, v0 - ny, 0.11), '#d9c36a'); }
      s = Math.max(0, s - L); } }
  /* o chão andável fora das ruas: o calçadão, o estacionamento, a rua de serviço */
  for (const p of ar.pisos || []) { if (p.tira) continue; if (p.larg) faixa(p.pts, p.larg / 2, p.y || 0.07, p.cor || '#a9a59a'); else poli(p.pts, p.y || 0.06, p.cor || '#a9a59a'); }
  grupo.add(C.malha());
  /* AS CASAS DOS LOTES: onde o mapa traz as fichas das casas do Street View (casas_streetview.py — hoje, o Maracanã), cada lote
     sai pelo prédio da ficha, com a ficha genérica (acima) do tamanho dele — o lote inteiro, a 15 cm do vizinho e do fundo;
     sem as fichas, as casas do jogo 3D antigo, no modo chapado */
  let casas = 0, falhas = 0;
  const T = Malha(); let comCasa = 0;
  const fichasDoMapa = osm.predios.filter(p => p.casa).map(p => p.casa);
  const sorteio = (u, v) => { const x = Math.sin(u * 12.9898 + v * 78.233) * 43758.5453; return x - Math.floor(x); };
  if (fichasDoMapa.length >= 20) {
    /* (o lote vem depois do vizinho dele na mesma calçada: se a ficha sorteada for a mesma do vizinho, sorteia de novo — duas
       casas gêmeas lado a lado) */
    let antes = null;
    for (const l of lotes) { const n = l.tipo === 'casa' ? 1 : l.tipo === 'sobrado' ? 2 : Math.max(3, Math.round(l.alt / 3)), w = l.w / 2 - 0.15, d = l.d - 0.15, s = sorteio(l.u, l.v);
      const pts = [[l.u - l.tx * w, l.v - l.ty * w], [l.u + l.tx * w, l.v + l.ty * w], [l.u + l.tx * w + l.nx * d, l.v + l.ty * w + l.ny * d], [l.u - l.tx * w + l.nx * d, l.v - l.ty * w + l.ny * d]];
      let ca = fichaGenerica(fichasDoMapa, n, l.tipo === 'galpao', s);
      if (antes && ca.parede === antes.parede && ca.teto === antes.teto) ca = fichaGenerica(fichasDoMapa, n, l.tipo === 'galpao', (s + 0.5) % 1);
      predioDaCasa(THREE, T, P, pts, ca, grupo, mat, sombra); antes = ca; casas++; comCasa++; } }
  else if (casasMod) { casasMod.OPCOES_CASAS.tudoLowPoly = true; const destino = { casas: [] };
    for (const l of lotes) { let ang = Math.atan2(l.nx, l.ny); if (Math.abs(ang) < 1e-4) ang = 1e-4;
      const lote = { ang, vf: 1, cx: (l.u + l.nx * l.d / 2) * M, cy: -(l.v + l.ny * l.d / 2) * M, w: l.w * M, h: l.d * M, tipo: l.tipo, alt: l.alt * M, nobre: false };
      if (l.placa) lote.placa = true;
      try { const p = casasMod.planoDaCasa(lote); if (p) { casasMod.montarCasa(lote, p, destino); casas++; } else falhas++; } catch (e) { falhas++; if (falhas < 4) console.error('casa: ' + e.message); } }
    let n = 0; for (const b of destino.casas) n += b.pos.length;
    const pos = new Float32Array(n), cor = new Float32Array(n); let o = 0;
    for (const b of destino.casas) { for (let i = 0; i < b.pos.length; i++) pos[o + i] = b.pos[i] / M; if (b.cor.length === b.pos.length) cor.set(b.cor, o); else cor.fill(0.8, o, o + b.pos.length); o += b.pos.length; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(cor, 3)); g.computeVertexNormals();
    grupo.add(sombra(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide })))); }
  /* OS PRÉDIOS QUE O MAPA TEM (o contorno é do mapa; a altura, da ficha ou do tipo) e as áreas. O que tem `casa` — a ficha
     tirada do Street View e do satélite (casas_streetview.py; dono, 23/12/2026: "Bote o street view pra modelar as casas ao
     redor") — sobe os andares dele, com a parede da cor vista na rua e o telhado do tipo e da cor vistos de cima */
  for (const p of osm.predios) { if (p.tipo === 'stadium' || dentroDoEstadio(osm, p.pts)) continue;
    const o = (ar.predios && ar.predios[p.nome]) || {};
    if (p.casa && !o.h) { predioDaCasa(THREE, T, P, p.pts, p.casa, grupo, mat, sombra); comCasa++; continue; }
    /* (o prédio de casa que o mapa tem e a ficha não — fora da região medida —, onde o mapa traz as fichas: pela ficha genérica,
       com os andares do mapa; o galpão, de mais de 250 m², entre os de metal e de fibrocimento. A arquibancada, a cobertura e a
       igreja ficam como estão. Com `lotesSo`, só lá dentro: no Mineirão, fora do São José é a UFMG e o Mineirinho, não casa) */
    const pm_ = anel(p.pts), mu_ = pm_.reduce((q, x) => q + x[0], 0) / pm_.length, mv_ = pm_.reduce((q, x) => q + x[1], 0) / pm_.length;
    if (fichasDoMapa.length >= 20 && !o.h && !o.cor && CASA_DO_MAPA.has(p.tipo) && (!ar.lotesSo || ar.lotesSo.some(pg => dentroPoli(pg, mu_, mv_)))) {
      const n = +p.andares || (+p.altura ? Math.max(1, Math.round(+p.altura / 3)) : p.tipo === 'apartments' ? 12 : 2), pm = pm_;
      let A = 0; for (let i = 0; i < pm.length; i++) { const a = pm[i], b = pm[(i + 1) % pm.length]; A += (a[0] * b[1] - b[0] * a[1]) / 2; }
      const mu = mu_, mv = mv_;
      predioDaCasa(THREE, T, P, p.pts, fichaGenerica(fichasDoMapa, n, GALPOES.has(p.tipo) && Math.abs(A) > 250, sorteio(mu, mv)), grupo, mat, sombra); comCasa++; continue; }
    const h = o.h || (+p.altura) || (+p.andares ? +p.andares * 3 : p.tipo === 'apartments' ? 36 : 7);
    const sh = new THREE.Shape(p.pts.map(q => new THREE.Vector2(q[0], q[1]))), g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2);
    grupo.add(sombra(new THREE.Mesh(g, mat(o.cor || (p.tipo === 'apartments' ? '#d6d2c6' : '#b9b4a8'), { flatShading: true }))));
    const t = new THREE.ShapeGeometry(sh); t.rotateX(-Math.PI / 2); const m = new THREE.Mesh(t, mat(o.corTeto || '#8f8d88')); m.position.y = h + 0.05; m.receiveShadow = true; grupo.add(m); }
  if (comCasa) grupo.add(sombra(T.malha()));
  for (const a of osm.areas) { if (a.pts.length < 4 || dentroDoEstadio(osm, a.pts)) continue;
    if (a.tipo === 'leisure=pitch') poli(a.pts, 0.06, /Quadra/.test(a.nome) ? '#b5553f' : '#4f9a55'); else if (a.tipo === 'leisure=park' || a.tipo === 'natural=wood') poli(a.pts, 0.06, '#6f9a5c'); }
  /* O NOME DAS RUAS, escrito no asfalto (uma vez cada, no trecho mais comprido dentro do quadro) */
  const vistos = new Map();
  for (const r of ruas) { if (!r.nome || (ar.semNome || []).includes(r.nome)) continue;
    for (let k = 0; k < r.pts.length - 1; k++) { const a = r.pts[k], b = r.pts[k + 1], mu = (a[0] + b[0]) / 2, mv = (a[1] + b[1]) / 2, L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (Math.abs(mu - cu) > MU - 25 || Math.abs(mv - cv) > MV - 12 || L < 34 || (ar.limite && !dentroPoli(ar.limite, mu, mv))) continue;
      const q = vistos.get(r.nome); if (!q || L > q.L) vistos.set(r.nome, { L, mu, mv, tx: (b[0] - a[0]) / L, ty: (b[1] - a[1]) / L, larg: r.larg }); } }
  const letreiro = (txt, u, v, y, tx, ty, larg, alt, corTexto, fundo) => { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.max(32, Math.round(1024 * alt / larg)); const x = cv.getContext('2d');
    if (fundo) { x.fillStyle = fundo; x.fillRect(0, 0, cv.width, cv.height); }
    x.fillStyle = corTexto; x.textAlign = 'center'; x.textBaseline = 'middle'; let px = cv.height * 0.72; x.font = '700 ' + px + 'px Arial, Helvetica, sans-serif';
    const lw = x.measureText(txt).width; if (lw > cv.width * 0.94) { px *= cv.width * 0.94 / lw; x.font = '700 ' + px + 'px Arial, Helvetica, sans-serif'; }
    x.fillText(txt, cv.width / 2, cv.height / 2);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
    if (tx < -0.01 || (Math.abs(tx) <= 0.01 && ty < 0)) { tx = -tx; ty = -ty; }
    pl.rotation.order = 'YXZ'; pl.rotation.x = -Math.PI / 2; pl.rotation.y = Math.atan2(ty, tx); pl.position.set(u, y, -v); grupo.add(pl); };
  for (const [nome, q] of vistos) letreiro(nome.toUpperCase(), q.mu, q.mv, 0.13, q.tx, q.ty, Math.min(q.L * 0.8, nome.length * 2.1), Math.min(3, q.larg * 0.36), 'rgba(236,233,220,0.78)');
  /* OS PORTÕES: os dois pilares, a viga com o nome em cima e as catracas */
  for (const g of ar.portoes || []) { const dl = Math.hypot(g.dir[0], g.dir[1]) || 1, du = g.dir[0] / dl, dv = g.dir[1] / dl, tx = -dv, ty = du, larg = g.larg || 9, giro = Math.atan2(ty, tx), cor = g.cor || '#1f6a45';
    for (const sg of [-1, 1]) caixa(0.7, 4, 0.7, '#e9ebe6', g.u + tx * sg * larg / 2, 2, g.v + ty * sg * larg / 2);
    /* (a viga é larga e o nome vai deitado em cima dela, grande: é de cima que a cena é vista) */
    caixa(larg + 1.4, 1.5, 3, cor, g.u, 4.25, g.v, giro);
    letreiro(g.nome || ('PORTÃO ' + g.n), g.u, g.v, 5.06, tx, ty, larg + 1, Math.min(2.5, (larg + 1) / 5), '#f4f5f0');
    for (let k = 0; k < 4; k++) { const f = (k + 0.5) / 4 - 0.5; caixa(0.9, 1.1, 0.5, '#3b3e42', g.u + tx * f * (larg - 1.4) + du * 1.2, 0.55, g.v + ty * f * (larg - 1.4) + dv * 1.2, giro); } }
  /* os muros da ficha (a rua de serviço, o fundo dos lotes) */
  for (const m of ar.muros || []) for (let k = 0; k < m.pts.length - 1; k++) { const a = m.pts[k], b = m.pts[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); caixa(L, m.h || 2.6, m.esp || 0.4, m.cor || '#d9d6cc', (a[0] + b[0]) / 2, (m.h || 2.6) / 2, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0])); }
  return { grupo, casas, falhas };
}
function dentroDoEstadio(osm, pts) { const e = osm.areas.find(a => a.tipo === 'leisure=stadium'); if (!e) return false; const cu = pts.reduce((q, p) => q + p[0], 0) / pts.length, cv = pts.reduce((q, p) => q + p[1], 0) / pts.length; return dentroPoli(e.pts, cu, cv); }

/* ---- OS MARCADORES da cena, no formato da cena de arredores do jogo (dados/cena_arredores.js) ---- */
export function marcadoresArredores(ficha, prep, paraPx) {
  const ar = prep.ar, px = (u, v) => { const p = paraPx(u, v); return { x: Math.round(p[0]), y: Math.round(p[1]) }; }, par = (u, v) => { const p = paraPx(u, v); return [Math.round(p[0]), Math.round(p[1])]; };
  const portao = n => (ar.portoes || []).find(g => g.n === n), ROT = { mandante1: '1º ESCALÃO MANDANTE', mandante2: '2º ESCALÃO MANDANTE', mandante3: '3º ESCALÃO MANDANTE', visitante1: '1º ESCALÃO VISITANTE', visitante2: '2º ESCALÃO VISITANTE', visitante3: '3º ESCALÃO VISITANTE' };
  const entradas = [], spawns = [], idDe = n => 'ent_p' + n;
  for (const id of ['mandante1', 'mandante2', 'mandante3', 'visitante1', 'visitante2', 'visitante3']) { const b = ar.bondes[id]; if (!b) continue; const g = portao(b.portao), lado = id.startsWith('m') ? 'mandante' : 'visitante', q = b.exato && prep.andavel(b.de[0], b.de[1]) ? b.de : prep.naRua(b.de[0], b.de[1]);
    if (!entradas.find(e => e.id === idDe(g.n))) { const dl = Math.hypot(g.dir[0], g.dir[1]) || 1;
      entradas.push(Object.assign({ id: idDe(g.n), rot: 'ENTRADA ' + (lado === 'visitante' ? 'VISITANTE' : ROT[id]) + ' · ' + (g.nome || 'PORTÃO ' + g.n), lado, raio: 34, dir: [+(g.dir[0] / dl).toFixed(2), +(-g.dir[1] / dl).toFixed(2)] }, px(g.u, g.v))); }
    spawns.push(Object.assign({ id, rot: ROT[id], lado }, px(q[0], q[1]), id === 'mandante1' ? { jogador: true } : {}, { entrada: idDe(g.n) })); }
  return { spawns, entradas, pmPostos: (ar.pm || []).map(p => px(p[0], p[1])),
    filas: (ar.filas || []).map((f, i) => ({ id: 'fila_' + (i + 1), pontos: f.pts.map(p => par(p[0], p[1])), espessura: 9 })),
    grades: (ar.grades || []).map((g, i) => { const a = px(g.de[0], g.de[1]), b = px(g.ate[0], g.ate[1]); return { id: 'grade_' + (i + 1), rot: 'GRADE DE PROTEÇÃO', de: a, ate: b, modulos: Math.max(2, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 26)), espessura: 11 }; }),
    fugas: spawns.map(s => ({ x: s.x, y: s.y, raio: 34 })) };
}
/* a máscara, no formato do jogo: por linha, quantas células bloqueadas, quantas livres, quantas bloqueadas… */
export function mascaraArredores(prep, paraMetros, W, H, cel) {
  const linhas = [];
  for (let r = 0; r < H / cel; r++) { const partes = []; let v = 0, n = 0;
    for (let c = 0; c < W / cel; c++) { let livres = 0; for (const [dx, dy] of [[2, 2], [6, 2], [2, 6], [6, 6], [4, 4]]) { const m = paraMetros(c * cel + dx, r * cel + dy); if (prep.andavel(m[0], m[1])) livres++; }
      const livre = livres >= 4 ? 1 : 0; if (livre === v) n++; else { partes.push(n); v = livre; n = 1; } }
    partes.push(n); linhas.push(partes.join(',')); }
  return linhas.join(';');
}
