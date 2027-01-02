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
     chao      (arredores/<id>.chao.json, posto pela bancada.html) o chão lido no
               Street View (casas/chao.mjs): as ruas com o eixo e a largura de
               verdade, as calçadas trecho por trecho, os canteiros, a pintura e os
               itens da calçada
     predios   { 'nome no mapa': { h, cor } }: a altura dos prédios que o
               mapa tem contorno; `entorno`: o que é feito à mão (os mesmos
               tipos do `entorno` da ficha).
   As CASAS são as da pasta casas/ (25/12/2026): a medida casa por casa, o
   prédio do mapa e, onde o mapa não tem nada, um lote a cada 7 a 12 m, dos
   dois lados de cada rua, onde couber.
   ========================================================= */
import { raioDe } from './estadio_lowpoly.mjs';
import { iniciar, casa as montarCasa, malhaDasCasas, Malha as MalhaDasCasas, PARTES } from './casas/casa.mjs';
import { casaDoLote, casaDoMapa } from './casas/modelos.mjs';
import { anel, sorteador as sorteadorVerde } from './casas/nucleo.mjs';
import { planta, arvoresDasCasas, zerarArvores } from './casas/verde.mjs';
import { ruasDoChao, prepararChao, desenharChao, asfalto, calcadasDoMapa, casaNoChao, mancha, deitado, linha, ALT as ALTO_CALCADA, trincheira, bocaDaTrincheira } from './casas/chao.mjs';
import { itemDaRua, fiacao } from './casas/rua.mjs';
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
  const ruasMapa = osm.ruas.filter(r => (VIAS.has(r.tipo) || (ar.servico && r.tipo === 'service')) && !(ar.semRua || []).includes(r.nome)).map(r => Object.assign({}, r, { larg: (ar.largura && ar.largura[r.nome]) || r.larg }))
    .sort((a, b) => b.larg - a.larg);
  /* (o chão lido no Street View: as ruas no lugar certo e as calçadas de verdade) */
  const ruas = ruasDoChao(ruasMapa, ar.chao), chao = ar.chao ? prepararChao(ar.chao, ruas) : null;
  const pintarFaixa = (pts, meia, valor, alvo) => { for (let k = 0; k < pts.length - 1; k++) { const ax = pts[k][0], ay = pts[k][1], bx = pts[k + 1][0], by = pts[k + 1][1];
      const i0 = Math.max(0, Math.floor(Math.min(ax, bx) - meia - x0)), i1 = Math.min(GW - 1, Math.ceil(Math.max(ax, bx) + meia - x0));
      const j0 = Math.max(0, Math.floor(Math.min(ay, by) - meia - y0)), j1 = Math.min(GH - 1, Math.ceil(Math.max(ay, by) + meia - y0));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) if (dSeg(x0 + i + 0.5, y0 + j + 0.5, ax, ay, bx, by) <= meia) alvo[j * GW + i] = valor; } };
  const pintarPoli = (pts, valor, alvo) => { let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const p of pts) { a0 = Math.min(a0, p[0]); a1 = Math.max(a1, p[0]); b0 = Math.min(b0, p[1]); b1 = Math.max(b1, p[1]); }
    for (let j = Math.max(0, Math.floor(b0 - y0)); j <= Math.min(GH - 1, Math.ceil(b1 - y0)); j++) for (let i = Math.max(0, Math.floor(a0 - x0)); i <= Math.min(GW - 1, Math.ceil(a1 - x0)); i++)
      if (dentroPoli(pts, x0 + i + 0.5, y0 + j + 0.5)) alvo[j * GW + i] = valor; };
  /* as vias: 2 = calçada, 1 = asfalto */
  for (const r of ruas) if (r.tipo !== 'service') pintarFaixa(r.pts, r.larg / 2 + calc, 2, via);
  if (chao) for (const c of chao.contornos) pintarPoli(c, 2, via);
  /* (a rua de serviço não tem calçada: com 5 m, na escala da cena, o corpo do boneco não cabia nela e o bonde ficava preso;
     anda-se numa faixa de pelo menos 9 m — o asfalto desenhado continua com a largura do mapa) */
  for (const r of ruas) pintarFaixa(r.pts, r.tipo === 'service' ? Math.max(r.larg / 2, ar.servicoMeia || 4.5) : r.larg / 2, 1, via);
  if (chao) for (const c of chao.canteiros) if (!c.fechado) pintarPoli(c.pol, 2, via);
  /* (a trincheira do túnel: não se anda no buraco, só na rua que passa por cima dele) */
  if (chao && chao.ch.trincheira) { pintarPoli(bocaDaTrincheira(chao.ch.trincheira), 0, via); for (const r of ruas) if (r.ponte) pintarFaixa(r.pts, r.larg / 2, 1, via); }
  /* onde não cabe casa: as vias, o estádio, os prédios e as áreas do mapa, e o que a ficha reservar */
  for (let q = 0; q < via.length; q++) if (via[q]) ocup[q] = 1;
  for (const a of osm.areas) if (/stadium|pitch|park|parking|wood|railway/.test(a.tipo) && a.pts.length > 3) pintarPoli(a.pts, 1, ocup);
  for (const p of osm.predios) pintarPoli(p.pts, 1, ocup);
  for (const f of Object.values(ar.casas || {})) if (f.contorno && !f.fora) pintarPoli(f.contorno, 1, ocup);
  for (const p of ar.reservas || []) pintarPoli(p, 1, ocup);
  for (const e of ar.entorno || []) if (e.w && e.d) pintarPoli([[e.u - e.w / 2 - 1, e.v - e.d / 2 - 1], [e.u + e.w / 2 + 1, e.v - e.d / 2 - 1], [e.u + e.w / 2 + 1, e.v + e.d / 2 + 1], [e.u - e.w / 2 - 1, e.v + e.d / 2 + 1]], 1, ocup);
  /* o chão andável fora das vias, na ordem da ficha */
  for (const p of ar.pisos || []) { if (p.larg) pintarFaixa(p.pts, p.larg / 2, p.tira ? 0 : 1, piso); else pintarPoli(p.pts, p.tira ? 0 : 1, piso); }
  for (let q = 0; q < piso.length; q++) if (piso[q]) ocup[q] = 1;
  /* OS LOTES: andando por cada rua, dos dois lados, um lote onde couber (o fundo encolhe se bater em alguma coisa) */
  const rnd = semente(ar.semente || 7), lotes = [];
  /* (o quintal da frente não é lote: a casa inventada nascia no jardim, entre a calçada e a casa de verdade — o Brinco de
     Ouro, na Av. Guarani, de recuo de 8 a 14 m. Fica vazio o lote que pega o jardim de um prédio do mapa: de cada parede que
     dá pra rua a até 18 m, o chão entre ela e a calçada. O sorteio anda como se o lote tivesse nascido, pra os outros lotes
     não mudarem) */
  const doMapa = !ar.padrao && osm.predios.length ? new Uint8Array(GW * GH) : null;
  if (doMapa) { for (const p of osm.predios) pintarPoli(p.pts, 1, doMapa);
    for (const p of osm.predios) { const pts = p.pts, n = pts.length, c = pts.reduce((s, q) => [s[0] + q[0] / n, s[1] + q[1] / n], [0, 0]);
      for (let i = 0; i < n; i++) { const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % n], L = Math.hypot(bx - ax, by - ay); if (L < 1) continue;
        let nx = (by - ay) / L, ny = -(bx - ax) / L; if (nx * ((ax + bx) / 2 - c[0]) + ny * ((ay + by) / 2 - c[1]) < 0) { nx = -nx; ny = -ny; }
        for (let s = 0.25; s < L; s += 0.5) { const raio = [];
          for (let k = 0.5; k <= 18; k += 0.5) { const q = cel(ax + (bx - ax) * s / L + nx * k, ay + (by - ay) * s / L + ny * k); if (q < 0) break;
            if (via[q]) { for (const r of raio) doMapa[r] = 3; break; } if (doMapa[q] === 1) break; raio.push(q); } } } } }
  const noRecuo = (fu, fv, tx, ty, nx, ny, w, d) => { for (let a = 0.25; a < d; a += 0.5) for (let b = -w / 2 + 0.25; b < w / 2; b += 0.5) { const q = cel(fu + tx * b + nx * a, fv + ty * b + ny * a); if (q >= 0 && doMapa[q] === 3) return true; } return false; };
  const cabe = (fu, fv, tx, ty, nx, ny, w, d) => { for (let a = 0.5; a < d; a += 1) for (let b = -w / 2 + 0.5; b < w / 2; b += 1) { const q = cel(fu + tx * b + nx * a, fv + ty * b + ny * a); if (q < 0 || ocup[q]) return false; } return true; };
  const marcar = (fu, fv, tx, ty, nx, ny, w, d) => { for (let a = 0; a <= d; a += 0.5) for (let b = -w / 2; b <= w / 2; b += 0.5) { const q = cel(fu + tx * b + nx * a, fv + ty * b + ny * a); if (q >= 0) ocup[q] = 2; } };
  for (const r of ruas) { if (r.tipo === 'pedestrian' || r.tipo === 'service' || r.ponte || r.tunel) continue;
    const eixo = r.tipo !== 'residential' && r.tipo !== 'living_street';
    for (const lado of [1, -1]) { let s = rnd() * 3;
      for (let k = 0; k < r.pts.length - 1; k++) { const ax = r.pts[k][0], ay = r.pts[k][1], bx = r.pts[k + 1][0], by = r.pts[k + 1][1], L = Math.hypot(bx - ax, by - ay); if (L < 1) continue;
        const tx = (bx - ax) / L, ty = (by - ay) / L, nx = -ty * lado, ny = tx * lado, rec = r.larg / 2 + calc + 0.3;
        while (s + 6 <= L) { const w = Math.min(L - s, eixo ? 7 + rnd() * 6 : 7 + rnd() * 5), d0 = 15 + rnd() * 9; let rc = rec; if (chao) for (let k = 0; k < 14; k++) { let livre = true; for (const b of [-0.45, 0, 0.45]) { const q = cel(ax + tx * (s + w * (0.5 + b)) + nx * (rc + 0.3), ay + ty * (s + w * (0.5 + b)) + ny * (rc + 0.3)); if (q >= 0 && via[q]) livre = false; } if (livre) break; rc += 0.5; } const fu = ax + tx * (s + w / 2) + nx * rc, fv = ay + ty * (s + w / 2) + ny * rc;
          /* (`lotesSo`: a casa inventada só nasce dentro desses contornos — o Mineirão, em que fora do São José o outro lado
             das avenidas é a UFMG, o Mineirinho e a mata, sem casa) */
          if (ar.lotesSo && !ar.lotesSo.some(pg => dentroPoli(pg, fu, fv))) { s += 2; continue; }
          let d = 0; for (const dd of [d0, d0 * 0.75, 10.5, 8]) if (cabe(fu, fv, tx, ty, nx, ny, w, dd)) { d = dd; break; }
          if (d && doMapa && noRecuo(fu, fv, tx, ty, nx, ny, w, d)) { rnd(); rnd(); s += w; continue; }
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
  /* O MIOLO DO QUARTEIRÃO (25/12/2026; `miolo` no ajuste): atrás das casas que dão pra rua, o quarteirão de verdade é cheio — a
     casa dos fundos, o puxadinho, o telheiro, o quintal com árvore. Os retângulos livres da malha, do maior pro menor, no rumo da
     rua mais perto, viram telhados simples (sem janela: ninguém vê da rua); no que sobra, umas árvores de quintal. `semMiolo`: os
     contornos que são vazios de verdade; `miolo` pode ser a densidade (0 a 1) */
  const miolo = { casas: [], arvores: [] };
  if (ar.miolo) { const rm = semente((ar.semente || 7) * 31 + 5), dens = typeof ar.miolo === 'number' ? ar.miolo : 0.92, segs = []; for (const r of ruas) for (let k = 0; k < r.pts.length - 1; k++) segs.push([r.pts[k][0], r.pts[k][1], r.pts[k + 1][0], r.pts[k + 1][1]]);
    for (const p of ar.semMiolo || []) pintarPoli(p, 1, ocup); for (const p of ar.pisos || []) if (!p.larg) pintarPoli(p.pts, 1, ocup); for (const e of entorno || []) if (e.pts && e.tipo !== 'arvores') pintarPoli(e.pts, 1, ocup);
    const folga = (u, v, m) => { for (const [a, b] of [[0, 0], [m, 0], [-m, 0], [0, m], [0, -m]]) { const q = cel(u + a, v + b); if (q < 0 || ocup[q]) return false; } return true; };
    const dentroDoQuadro = (u, v) => Math.abs(u - cu) < MU + 3 && Math.abs(v - cv) < MV + 3 && (!ar.limite || dentroPoli(ar.limite, u, v)), P = 4.5, pts = []; for (let u = cu - MU; u < cu + MU; u += P) for (let v = cv - MV; v < cv + MV; v += P) pts.push([u + (rm() - 0.5) * 3, v + (rm() - 0.5) * 3, rm()]);
    for (const [w0, d0] of [[9.5, 12.5], [8.5, 10], [7, 9], [6, 7.5], [5, 6], [4, 4.6]]) for (const p of pts) { if (p[2] > dens || !dentroDoQuadro(p[0], p[1]) || !folga(p[0], p[1], 1.5)) continue; const w = w0 * (0.88 + 0.24 * rm()), d = d0 * (0.88 + 0.24 * rm()); if (p.t == null) { let m = null; for (const g of segs) { const e = dSeg(p[0], p[1], ...g); if (!m || e < m[0]) m = [e, g]; } const l = Math.hypot(m[1][2] - m[1][0], m[1][3] - m[1][1]) || 1; p.t = [(m[1][2] - m[1][0]) / l, (m[1][3] - m[1][1]) / l]; }
      const [tx, ty] = p.t, nx = -ty, ny = tx; let ok = true; for (let a = -d / 2 - 0.5; ok && a <= d / 2 + 0.5; a += 0.9) for (let b = -w / 2 - 0.5; b <= w / 2 + 0.5; b += 0.9) { const q = cel(p[0] + tx * b + nx * a, p[1] + ty * b + ny * a); if (q < 0 || ocup[q]) { ok = false; break; } } if (!ok) continue;
      for (let a = -d / 2; a <= d / 2; a += 0.5) for (let b = -w / 2; b <= w / 2; b += 0.5) ocup[cel(p[0] + tx * b + nx * a, p[1] + ty * b + ny * a)] = 3; miolo.casas.push({ u: p[0], v: p[1], tx, ty, nx, ny, w, d, k: rm(), g: rm(), h: rm() }); }
    for (const p of pts) if (p[2] < 0.42 && dentroDoQuadro(p[0], p[1]) && folga(p[0], p[1], 1.4) && !miolo.arvores.some(a => Math.hypot(a[0] - p[0], a[1] - p[1]) < 6)) miolo.arvores.push([p[0], p[1], rm()]); }
  return { chao, ar, osm, MU, MV, cu, cv, calc, ruas, lotes, via, piso, cel, andavel, naRua, entorno, miolo };
}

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
  else if (prep.chao && prep.chao.ch.trincheira) grupo.add(chaoAberto(THREE, bocaDaTrincheira(prep.chao.ch.trincheira), [cu - MU - 60, cv - MV - 60, cu + MU + 60, cv + MV + 60], mat(ar.corQuadra || '#8d887d'), 0));
  else { const m = new THREE.Mesh(new THREE.PlaneGeometry((MU + 60) * 2, (MV + 60) * 2), mat(ar.corQuadra || '#8d887d')); m.rotation.x = -Math.PI / 2; m.position.set(cu, 0.0, -cv); m.receiveShadow = true; grupo.add(m); }
  /* as calçadas, o asfalto e a faixa do meio das ruas maiores (com o chão lido no Street View, `prep.chao`, o asfalto, as
     calçadas medidas, a pintura e os itens saem de casas/chao.mjs e casas/rua.mjs, depois das casas) */
  const partes = (typeof window !== 'undefined' && window.PARTES) || PARTES, medido = !!(prep.chao && partes.includes(6)), novo = !ar.padrao && partes.includes(6);
  for (const r of ruas) if (r.tipo !== 'service') faixa(r.pts, r.larg / 2 + calc, 0.05, r.tipo === 'pedestrian' ? '#c9c2b0' : '#b9b5aa');
  if (!novo) for (const r of ruas) if (r.tipo !== 'pedestrian') faixa(r.pts, r.larg / 2, r.tipo === 'service' ? 0.085 : 0.09, r.tipo === 'service' ? '#646569' : r.larg >= 10 ? '#4f5054' : '#57585c');
  for (const r of ruas) { if (r.larg < 10 || medido) continue; let s = 2;
    for (let k = 0; k < r.pts.length - 1; k++) { const ax = r.pts[k][0], ay = r.pts[k][1], bx = r.pts[k + 1][0], by = r.pts[k + 1][1], L = Math.hypot(bx - ax, by - ay) || 1, tx = (bx - ax) / L, ty = (by - ay) / L, nx = -ty * 0.11, ny = tx * 0.11;
      for (; s + 3 < L; s += 7) { const u0 = ax + tx * s, v0 = ay + ty * s, u1 = ax + tx * (s + 3), v1 = ay + ty * (s + 3); C.quad(P(u0 + nx, v0 + ny, 0.11), P(u1 + nx, v1 + ny, 0.11), P(u1 - nx, v1 - ny, 0.11), P(u0 - nx, v0 - ny, 0.11), '#d9c36a'); }
      s = Math.max(0, s - L); } }
  /* o chão andável fora das ruas: o calçadão, o estacionamento, a rua de serviço */
  for (const p of ar.pisos || []) { if (p.tira) continue; if (p.larg) faixa(p.pts, p.larg / 2, p.y || (prep.chao ? 0.0535 : 0.07), p.cor || '#a9a59a'); else poli(p.pts, p.y || (prep.chao ? 0.0525 : 0.06), p.cor || '#a9a59a'); }
  grupo.add(C.malha());
  /* AS CASAS (casas/casa.mjs, refeitas do zero em 25/12/2026; o dono: "o formato antigo das casas dos modelos antigos do estádio
     e do mapa 3d que existia devem ser descartados pra serem refeitos do zero com o passo a passo"):
     - a casa medida, casa por casa: a ficha dela em arredores/<id>.casa_a_casa.json (`ar.casas`, pelo `id` do prédio no mapa)
       — o tamanho, a área e o telhado medidos no satélite do Google, e a fachada, as cores, as janelas, a vegetação, o
       acabamento e a calçada pelas fotos do Street View (ferramentas/blender/casas_fotos.py);
     - o prédio do mapa sem ficha: um modelo pelo tamanho e pelo tipo que o mapa diz;
     - o lote sem prédio no mapa: um modelo de casa de rua (casas/modelos.mjs) sorteado pelo lugar.
     `window.PARTES` (as folhas do passo a passo) desenha só algumas partes */
  let casas = 0, falhas = 0; iniciar(THREE, new URL('./casas/texturas/', import.meta.url).href);
  zerarArvores(); const B = new MalhaDasCasas(), fichas = ar.casas || {}, B2 = medido ? new MalhaDasCasas() : B, gates = [], ch = prep.chao, noAlto = (u, v) => medido && ch.noAlto(u, v);
  const ptsDoLote = l => { const w = l.w / 2 - 0.05, d = l.d; return [[l.u - l.tx * w, l.v - l.ty * w], [l.u + l.tx * w, l.v + l.ty * w], [l.u + l.tx * w + l.nx * d, l.v + l.ty * w + l.ny * d], [l.u - l.tx * w + l.nx * d, l.v - l.ty * w + l.ny * d]]; };
  /* (o que está colado: os contornos dos prédios e dos lotes, em baldes de 16 m) */
  const pegadas = []; for (const q of lotes.map(ptsDoLote).concat(osm.predios.filter(p => p.tipo !== 'stadium').map(p => p.pts))) { let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9;
    for (const x of q) { a0 = Math.min(a0, x[0]); a1 = Math.max(a1, x[0]); b0 = Math.min(b0, x[1]); b1 = Math.max(b1, x[1]); } pegadas.push({ q, a0, a1, b0, b1 }); }
  const baldes = new Map(), bk = (i, j) => i * 100003 + j;
  for (const g of pegadas) for (let i = Math.floor(g.a0 / 16); i <= Math.floor(g.a1 / 16); i++) for (let j = Math.floor(g.b0 / 16); j <= Math.floor(g.b1 / 16); j++) { const k = bk(i, j); if (!baldes.has(k)) baldes.set(k, []); baldes.get(k).push(g); }
  const ctx = { naRua: (u, v) => { const k = prep.cel(u, v); return k >= 0 && (prep.via[k] > 0 || prep.piso[k] > 0); },
    colado: (u, v, eu) => (baldes.get(bk(Math.floor(u / 16), Math.floor(v / 16))) || []).some(g => g.q !== eu && u >= g.a0 && u <= g.a1 && v >= g.b0 && v <= g.b1 && dentroPoli(g.q, u, v)) };
  /* (fora do contorno ninguém passa: a casa que está toda a mais de 4 m dele sai simples, sem jardim, sem muro trabalhado e com a janela chapada) */
  const longe = c => ar.limite && !c.some(p => dentroPoli(ar.limite, p[0], p[1]) || ar.limite.some((a, i) => { const b = ar.limite[(i + 1) % ar.limite.length], dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t) < 4; }));
  const poe = (spec, nome) => { try { const c = spec.contorno || spec.frente || [[0, 0]], m = c.reduce((q, p) => [q[0] + p[0] / c.length, q[1] + p[1] / c.length], [0, 0]), sim = longe(c); if (sim) spec = Object.assign({}, spec, { simples: true }); const pl = montarCasa(noAlto(m[0], m[1]) || spec.noAlto ? B2 : B, spec, ctx, sim ? partes.filter(p => p !== 4 && p !== 5) : partes); casas++; for (const g of pl.portoes || []) gates.push(g); } catch (e) { falhas++; if (falhas < 6) console.error('casa ' + nome + ': ' + e.stack.split('\n').slice(0, 2).join(' ')); } };
  for (const l of lotes) poe(casaDoLote(l, ar.modelos), 'do lote ' + l.u.toFixed(0) + ',' + l.v.toFixed(0));
  /* (o miolo dos quarteirões: a casa dos fundos, só o corpo e o telhado) */
  for (const l of prep.miolo.casas) { const a = l.w / 2, b = l.d / 2, q = (x, y) => [l.u + l.tx * x + l.nx * y, l.v + l.ty * x + l.ny * y], pe = l.g < 0.62 ? 3 + 0.8 * l.h : 5.4 + 1.2 * l.h, forma = l.k < 0.3 ? 'quatro' : l.k < 0.6 ? 'duas' : l.k < 0.78 ? 'uma' : 'laje', paredes = ['#cfc6b4', '#c2b8a4', '#d8d2c4', '#b8a88e', '#c9b79a', '#b9bcb8', '#c79f7e', '#a9b7ae'];
    poe({ contorno: [q(-a, -b), q(a, -b), q(a, b), q(-a, b)], frente: [q(-a, -b), q(a, -b)], contorno_da: 'parede', auto: false, prumo: true, janelas: [], formato: { corpo: [[0, l.w, 0, l.d]], andares: 1, h: pe, telhado: forma === 'laje' ? { forma: 'laje', peitoril: 0.15 + 0.5 * l.h } : { forma, telha: forma === 'uma' ? 'fibro' : l.k < 0.5 ? 'ceramica' : 'fibro', caimento: forma === 'uma' ? 9 : 20 + 9 * l.h, beiral: 0.3, cumeeira: l.w > l.d ? 'paralela' : 'travessa' } },
      cores: { parede: paredes[Math.floor(l.h * 7.99)], telha: forma === 'laje' ? 'laje' : forma === 'uma' || l.k >= 0.5 ? (l.g < 0.5 ? 'amianto encardido' : 'galvanizada') : ['barro escuro', 'barro envelhecido', 'barro escuro', 'barro'][Math.floor(l.g * 3.99)], manchas: 'media' } }, 'do miolo ' + l.u.toFixed(0) + ',' + l.v.toFixed(0)); }
  if (partes.includes(4)) for (const [u, v, k] of prep.miolo.arvores) planta(B, ['mangueira', 'goiabeira', 'bananeira', 'oiti', 'coqueiro', 'arvorezinha', 'pata_de_vaca'][Math.floor(k * 6.99)], u, v, 0, { h: 3.4 + 3 * ((k * 7) % 1), w: 3 + 2 * ((k * 7) % 1), leve: true }, sorteadorVerde(u, v));
  const noChao = f => ch ? casaNoChao(f, ch) : f;
  /* os prédios que o mapa tem (o contorno é do mapa; a altura e a cor, da ficha do estádio em `ar.predios`, pelo nome) */
  /* (o mapa que não numera os prédios: vale a ordem deles) */
  for (const [i, p] of osm.predios.entries()) { if (p.tipo === 'stadium' || dentroDoEstadio(osm, p.pts)) continue; const id = p.id != null ? p.id : i; const o = (ar.predios && ar.predios[p.nome]) || {}, d = p.d || [0, 0], f = fichas[id] || null, an = q => q && q.map(x => [x[0] + d[0], x[1] + d[1]]);
    if (f && f.fora) continue;
    if (f && f.formato) { poe(noChao(Object.assign({}, f, { contorno: an(f.contorno) || p.pts, frente: an(f.frente) })), String(id)); continue; }
    const s = casaDoMapa(o.h ? Object.assign({}, p, { altura: o.h, tipo: 'office' }) : p, ctx); if (o.h) s.formato = Object.assign(s.formato, { h: o.h, andares: Math.max(1, Math.round(o.h / 3.2)) }); if (o.cor) s.cores = { parede: o.cor }; poe(s, p.nome || p.tipo); }
  /* (as casas medidas que o mapa não tinha: `contorno` na ficha, sem prédio com esse id) */
  for (const [k, f] of Object.entries(fichas)) if (f.contorno && f.formato && !f.fora && !osm.predios.some((p, i) => String(p.id != null ? p.id : i) === k)) poe(noChao(Object.assign({}, f)), k);
  /* as árvores do satélite (postas em ordem no preparar): as da pasta casas/, no lugar das bolotas do estádio; onde a ficha de uma
     casa já põe a árvore da foto, a do satélite sai */
  if (partes.includes(4)) { const h = (u, v) => { const x = Math.sin(u * 12.9898 + v * 78.233) * 43758.5453; return x - Math.floor(x); }, daCasa = arvoresDasCasas();
    for (const e of prep.entorno || []) if (e.tipo === 'arvores' && e.pts) for (const [u, v, r] of e.pts) { if (daCasa.some(t => Math.hypot(t[0] - u, t[1] - v) < 4.5) || (medido && (ch.contornos.some(q => dentroPoli(q, u, v)) || ch.canteiros.some(c => dentroPoli(c.pol, u, v))))) continue; const k = h(u, v); planta(B, ['oiti', 'sibipiruna', 'ficus', 'oiti', 'pata_de_vaca', 'sibipiruna', 'ipe_rosa', 'mangueira'][Math.floor(k * 8)], u, v, noAlto(u, v) ? ALTO_CALCADA : 0, { h: 3.2 + r * 1.5, w: r * 2.15, leve: true, florida: 0.5 }, sorteadorVerde(u, v)); } }
  if (novo) { /* O CHÃO QUE NINGUÉM MEDIU: a terra dos quarteirões, o asfalto e a calçada das ruas do mapa, com a textura das casas */
    if (!furo) { const W = MU + 60, H = MV + 60; { const tc = ch && ch.ch.trincheira, r4 = [[cu - W, cv - H], [cu + W, cv - H], [cu + W, cv + H], [cu - W, cv + H]], cr = (ch && ch.ch.cor_quintal) || ar.corQuintal || '#8a8375'; if (tc) { B.plano('terra_batida', r4, [bocaDaTrincheira(tc)], (u, v) => [u, 0.012, -v], cr, (u, v) => [u, v]); if (partes.includes(6)) trincheira(B, tc); } else deitado(B, 'terra_batida', ...r4, 0.012, cr); } } if (!medido) asfalto(B, ruas.filter(r => r.tipo !== 'pedestrian')); calcadasDoMapa(B, ch && ch.ch.so_medidas ? ruas.filter(r => !r.medida) : ruas, calc, medido ? (u, v) => ch.contornos.some(q => dentroPoli(q, u, v)) || ch.canteiros.some(c => dentroPoli(c.pol, u, v)) || ch.cal.some(C => { const r = C.K.perto([u, v]); return r.d < 1.2 || (r.d < 10 && r.s > 0.05 && r.s < C.K.L - 0.05); }) : undefined); }
  if (medido) { /* O CHÃO E OS ITENS DA RUA: o rebaixo do meio-fio nasce sozinho na frente de cada portão de carro */
    for (const [a, b, t] of gates) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 2.1 || /^porta_/.test(t)) continue; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let q = null; for (const C of ch.cal) { const d = C.W.perto(m).d; if (d < 1.6 && (!q || d < q.d)) q = { d, C }; } if (!q) continue; const s0 = q.C.K.perto(a).s, s1 = q.C.K.perto(b).s, r = [Math.min(s0, s1) + 0.1, Math.max(s0, s1) - 0.1]; if (r[1] - r[0] > 1.2 && !q.C.reb.some(x => x[0] < r[1] + 0.6 && x[1] > r[0] - 0.6)) q.C.reb.push(r); }
    const av = [], aviso = x => av.push(x), verde = partes.includes(4); desenharChao(B, ch, ruas, { verde, aviso });
    const perto = (u, v) => { let m = null; for (const C of ch.cal) { const r = C.K.perto([u, v]); if (!m || r.d < m.d) { const t = C.K.t(r.s), n = C.nor(t); m = { d: r.d, s: r.s, p: C.K.p(r.s), fora: [-n[0], -n[1]], C }; } } return m; };
    const cx = { perto, noAlto: ch.noAlto, noCanteiro: (u, v) => ch.canteiros.some(c => dentroPoli(c.pol, u, v)), verde, aviso };
    if (partes.includes(7)) { for (const o of ch.ch.itens || []) try { itemDaRua(B, o, cx); } catch (e) { av.push(o.t + ': ' + e.message); } for (const f of ch.ch.fios || []) fiacao(B, f.pts || f, f.pts ? f : {}); } if (av.length) console.error('chão: ' + av.slice(0, 8).join(' ; ')); }
  grupo.add(malhaDasCasas(B)); if (B2 !== B) { const g2 = malhaDasCasas(B2); g2.position.y = ALTO_CALCADA; grupo.add(g2); }
  const verdes = []; for (const a of osm.areas) { if (a.pts.length < 4 || dentroDoEstadio(osm, a.pts)) continue;
    if (a.tipo === 'leisure=pitch') poli(a.pts, 0.06, /Quadra/.test(a.nome) ? '#b5553f' : '#4f9a55'); else if (a.tipo === 'leisure=park' || a.tipo === 'natural=wood') { if (novo && !(furo && cobreMeio(a.pts))) verdes.push(a.pts); else poli(a.pts, 0.06, '#6f9a5c'); } }
  if (verdes.length) { const V = new MalhaDasCasas(); for (const p of verdes) mancha(V, 'grama', anel(p), 0.06, '#6c8d4b'); grupo.add(malhaDasCasas(V)); }
  /* O NOME DAS RUAS, escrito no asfalto (uma vez cada, no trecho mais comprido dentro do quadro) */
  const vistos = new Map();
  for (const r of ruas) { if (!r.nome || (ar.semNome || []).includes(r.nome)) continue;
    for (let k = 0; k < r.pts.length - 1; k++) { const a = r.pts[k], b = r.pts[k + 1], mu = (a[0] + b[0]) / 2, mv = (a[1] + b[1]) / 2, L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (Math.abs(mu - cu) > MU - 25 || Math.abs(mv - cv) > MV - 12 || L < 34 || (ar.limite && !dentroPoli(ar.limite, mu, mv))) continue;
      const q = vistos.get(r.nome); if (!q || L > q.L) vistos.set(r.nome, { L, mu, mv, tx: (b[0] - a[0]) / L, ty: (b[1] - a[1]) / L, larg: r.larg }); } }
  /* (a rua medida vem em pontos juntos: o nome vai no pedaço mais reto dela que caiba) */
  if (medido) { const melhor = new Map(); for (const r of ruas) { if (!r.medida || !r.nome || (ar.semNome || []).includes(r.nome)) continue; const K = linha(r.pts), w = Math.min(K.L * 0.8, r.nome.length * 1.9); if (w < 20) continue;
      for (let s = 2; s + w < K.L - 2; s += 3) { const a = K.p(s), b = K.p(s + w), mu = (a[0] + b[0]) / 2, mv = (a[1] + b[1]) / 2, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; if (Math.abs(mu - cu) > MU - 25 || Math.abs(mv - cv) > MV - 12 || (ar.limite && !dentroPoli(ar.limite, mu, mv))) continue; let t = 0; for (let k = 1; k < 8; k++) { const p = K.p(s + w * k / 8); t = Math.max(t, Math.abs((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])) / L); } const nota = t + 0.004 * Math.hypot(mu - cu, mv - cv); if (!melhor.has(r.nome) || nota < melhor.get(r.nome).nota) melhor.set(r.nome, { nota, L: w / 0.8, mu, mv, tx: (b[0] - a[0]) / L, ty: (b[1] - a[1]) / L, larg: r.larg }); } }
    for (const [n, q] of melhor) vistos.set(n, q); }
  const letreiro = (txt, u, v, y, tx, ty, larg, alt, corTexto, fundo) => { const cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.max(32, Math.round(1024 * alt / larg)); const x = cv.getContext('2d');
    if (fundo) { x.fillStyle = fundo; x.fillRect(0, 0, cv.width, cv.height); }
    x.fillStyle = corTexto; x.textAlign = 'center'; x.textBaseline = 'middle'; let px = cv.height * 0.72; x.font = '700 ' + px + 'px Arial, Helvetica, sans-serif';
    const lw = x.measureText(txt).width; if (lw > cv.width * 0.94) { px *= cv.width * 0.94 / lw; x.font = '700 ' + px + 'px Arial, Helvetica, sans-serif'; }
    x.fillText(txt, cv.width / 2, cv.height / 2);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const pl = new THREE.Mesh(new THREE.PlaneGeometry(larg, alt), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
    if (tx < -0.01 || (Math.abs(tx) <= 0.01 && ty < 0)) { tx = -tx; ty = -ty; }
    pl.rotation.order = 'YXZ'; pl.rotation.x = -Math.PI / 2; pl.rotation.y = Math.atan2(ty, tx); pl.position.set(u, y, -v); grupo.add(pl); };
  if (!(typeof window !== 'undefined' && window.SEM_NOMES)) for (const [nome, q] of vistos) letreiro(nome.toUpperCase(), q.mu, q.mv, 0.13, q.tx, q.ty, Math.min(q.L * 0.8, nome.length * 2.1), Math.min(3, q.larg * 0.36), 'rgba(236,233,220,0.78)');
  /* OS PORTÕES: os dois pilares, a viga com o nome em cima e as catracas */
  for (const g of ar.portoes || []) { const dl = Math.hypot(g.dir[0], g.dir[1]) || 1, du = g.dir[0] / dl, dv = g.dir[1] / dl, tx = -dv, ty = du, larg = g.larg || 9, giro = Math.atan2(ty, tx), cor = g.cor || '#1f6a45';
    for (const sg of [-1, 1]) caixa(0.7, 4, 0.7, '#e9ebe6', g.u + tx * sg * larg / 2, 2, g.v + ty * sg * larg / 2);
    /* (a viga é larga e o nome vai deitado em cima dela, grande: é de cima que a cena é vista) */
    caixa(larg + 1.4, 1.5, 3, cor, g.u, 4.25, g.v, giro);
    letreiro(g.nome || ('PORTÃO ' + g.n), g.u, g.v, 5.06, tx, ty, larg + 1, Math.min(2.5, (larg + 1) / 5), '#f4f5f0');
    for (let k = 0; k < 4; k++) { const f = (k + 0.5) / 4 - 0.5; caixa(0.9, 1.1, 0.5, '#3b3e42', g.u + tx * f * (larg - 1.4) + du * 1.2, 0.55, g.v + ty * f * (larg - 1.4) + dv * 1.2, giro); } }
  /* os muros da ficha (a rua de serviço, o fundo dos lotes) */
  for (const m of ar.muros || []) for (let k = 0; k < m.pts.length - 1; k++) { const a = m.pts[k], b = m.pts[k + 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]); caixa(L, m.h || 2.6, m.esp || 0.4, m.cor || '#d9d6cc', (a[0] + b[0]) / 2, (m.h || 2.6) / 2, (a[1] + b[1]) / 2, Math.atan2(b[1] - a[1], b[0] - a[0])); }
  void linha; return { grupo, casas, falhas };
}
function dentroDoEstadio(osm, pts) { const e = osm.areas.find(a => a.tipo === 'leisure=stadium'); if (!e) return false; const cu = pts.reduce((q, p) => q + p[0], 0) / pts.length, cv = pts.reduce((q, p) => q + p[1], 0) / pts.length; return dentroPoli(e.pts, cu, cv); }

/* o plano do chão com um buraco (a trincheira do túnel): `q`: [u0, v0, u1, v1] */
export function chaoAberto(THREE, boca, [u0, v0, u1, v1], material, y) { const V = p => new THREE.Vector2(p[0], p[1]), sh = new THREE.Shape([[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(V)); sh.holes.push(new THREE.Path(boca.map(V))); const g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, material); m.position.y = y; m.receiveShadow = true; return m; }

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
