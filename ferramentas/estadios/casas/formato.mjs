/* =========================================================
   O FORMATO DA CASA — a parte 1 do passo a passo

   A planta: x da esquerda pra direita da fachada (vista da rua), y da fachada (0) pro fundo (+, pra rua é negativo), em
   metros; z pra cima. A casa vem com o contorno (`contorno`, a beira do telhado vista no satélite, ou a parede com
   `contorno_da: 'parede'`), a parede da frente (`frente`: dois pontos nela) e o `formato`:

   formato: {
     andares, pe (o andar, piso a piso), h (a parede toda, em vez do pé), base (o porão alto),
     corpo      [[x0, x1, y0, y1], ...]: a planta em retângulos, quando a do satélite não serve
     chanfro    { canto: 'esq' | 'dir', m }: o canto cortado da esquina
     niveis     [{ h, recuo, balanco, de, ate, x0, x1, fundo, sobra, terraco, pilotis, arcada }, ...] por andar, de baixo
                pra cima: `recuo` m pra dentro da frente, `balanco` m pra fora (de `de` a `ate`), só uma parte da largura
                (`de`/`ate` de 0 a 1, ou x0/x1 em m) ou do fundo (`fundo` m), a `sobra` do andar de baixo coberta com um
                telhado ou como terraço (`terraco`: o guarda-corpo dele), o térreo em pilotis ou em arcada
     telhado    (telhado.mjs)
     platibanda { forma, h, em: 'frente' | 'volta', de, ate }: a testa da frente acima do telhado:
                reta, escalonada, frontao, curva, ondulada, recortada, balaustrada, cobogo, cornija, ameias
     volumes    [{ t, ... }]: o que sai do corpo (VOLUMES, abaixo) }
   ========================================================= */
import { area, antiHorario, meio, dentro, cortar, deslocar, dist, quadro, Malha, ret, caixa, chapa, deitada, prisma, tubo, barra, arco, sorteador, escolhe, misturar } from './nucleo.mjs';
import { planejarTelhado, telhadosDoAndar, perfilDaParede, desenharTelhado, TELHAS } from './telhado.mjs';

export const PE = { terreo: 2.9, andar: 2.8 };

/* ---- A PLANTA ---- */
/* o índice da parede do contorno mais perto da `frente` e paralela a ela */
function paredeDaFrente(pts, frente) { if (!frente) return 0; const [a, b] = frente, L = dist(a, b) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; let best = null;
  for (let i = 0; i < pts.length; i++) { const p = pts[i], r = pts[(i + 1) % pts.length], l = dist(p, r); if (l < 1) continue; const par = Math.abs((r[0] - p[0]) / l * ux + (r[1] - p[1]) / l * uy); if (par < 0.88) continue;
    const d = Math.hypot((p[0] + r[0]) / 2 - m[0], (p[1] + r[1]) / 2 - m[1]) + (1 - par) * 4 - Math.min(l, L) * 0.05; if (!best || d < best[0]) best = [d, i]; }
  return best ? best[1] : 0; }
/* a planta em ângulos retos: cada parede quase alinhada à frente (até 9 graus) fica alinhada; a esquina torta fica torta */
function esquadrar(pol) { const N = pol.length; if (N < 4) return pol; const dir = [];
  for (let i = 0; i < N; i++) { const a = pol[i], b = pol[(i + 1) % N], g = Math.abs(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI) % 180, h = Math.min(g, 180 - g); dir.push(h < 9 ? 'h' : h > 81 ? 'v' : 'x'); }
  if (dir.filter(d => d === 'x').length > N * 0.25) return pol;
  const val = pol.map((p, i) => { const a = pol[i], b = pol[(i + 1) % N]; return dir[i] === 'h' ? (a[1] + b[1]) / 2 : (a[0] + b[0]) / 2; });
  const out = []; for (let i = 0; i < N; i++) { const j = (i - 1 + N) % N, d0 = dir[j], d1 = dir[i];
    if (d0 === 'h' && d1 === 'v') out.push([val[i], val[j]]); else if (d0 === 'v' && d1 === 'h') out.push([val[j], val[i]]); else if (d0 === d1 && d0 !== 'x') continue; else out.push(pol[i].slice()); }
  const limpo = out.filter((p, i) => dist(p, out[(i + 1) % out.length]) > 0.05); return limpo.length >= 4 && Math.abs(area(limpo) / area(pol) - 1) < 0.25 ? limpo : pol; }
/* a união de retângulos [x0, x1, y0, y1] num contorno só (a volta de fora) */
export function uniao(rs) { const xs = [...new Set(rs.flatMap(r => [r[0], r[1]]))].sort((a, b) => a - b), ys = [...new Set(rs.flatMap(r => [r[2], r[3]]))].sort((a, b) => a - b), nx = xs.length - 1, ny = ys.length - 1;
  const cheia = (i, j) => i >= 0 && j >= 0 && i < nx && j < ny && rs.some(r => (xs[i] + xs[i + 1]) / 2 > r[0] && (xs[i] + xs[i + 1]) / 2 < r[1] && (ys[j] + ys[j + 1]) / 2 > r[2] && (ys[j] + ys[j + 1]) / 2 < r[3]);
  const seg = new Map(), k = (i, j) => i + ',' + j, poe = (a, b) => { const q = k(...a); if (!seg.has(q)) seg.set(q, []); seg.get(q).push(b); };
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { if (!cheia(i, j)) continue; if (!cheia(i, j - 1)) poe([i, j], [i + 1, j]); if (!cheia(i + 1, j)) poe([i + 1, j], [i + 1, j + 1]); if (!cheia(i, j + 1)) poe([i + 1, j + 1], [i, j + 1]); if (!cheia(i - 1, j)) poe([i, j + 1], [i, j]); }
  let melhor = null; while (seg.size) { const [q0] = seg.keys(), anelI = []; let cur = q0.split(',').map(Number); for (let v = 0; v < 400; v++) { const q = k(...cur), l = seg.get(q); if (!l) break; const nx2 = l.pop(); if (!l.length) seg.delete(q); anelI.push([xs[cur[0]], ys[cur[1]]]); cur = nx2; if (k(...cur) === q0) break; }
    const lim = anelI.filter((p, i) => { const a = anelI[(i - 1 + anelI.length) % anelI.length], b = anelI[(i + 1) % anelI.length]; return Math.abs((p[0] - a[0]) * (b[1] - p[1]) - (p[1] - a[1]) * (b[0] - p[0])) > 1e-6; });
    if (lim.length >= 4 && (!melhor || Math.abs(area(lim)) > Math.abs(area(melhor)))) melhor = lim; }
  return melhor ? (area(melhor) < 0 ? melhor.reverse() : melhor) : null; }
/* a emenda na parede da frente: o pedaço de xa a xb sai `f` pra rua (f > 0) ou entra (f < 0) */
function emenda(pol, xa, xb, f) { const N = pol.length; let i = -1, mel = 1e9; for (let k = 0; k < N; k++) { const a = pol[k], b = pol[(k + 1) % N]; if (b[0] <= a[0] || Math.abs(a[1] - b[1]) > 0.3 * Math.abs(b[0] - a[0])) continue; const y = (a[1] + b[1]) / 2; if (a[0] <= xb && b[0] >= xa && y < mel) { mel = y; i = k; } }
  if (i < 0) return pol; const a = pol[i], b = pol[(i + 1) % N], y0 = mel, xA = Math.max(a[0], xa), xB = Math.min(b[0], xb); if (xB - xA < 0.2) return pol;
  const nv = [a, [xA, y0], [xA, y0 - f], [xB, y0 - f], [xB, y0], b], out = []; for (let k = 0; k < N; k++) { if (k === i) { for (const p of nv.slice(0, 5)) out.push(p); } else out.push(pol[k]); }
  const lim = out.filter((p, k) => dist(p, out[(k + 1) % out.length]) > 0.02); return lim.filter((p, k) => { const o = lim[(k - 1 + lim.length) % lim.length], s = lim[(k + 1) % lim.length]; return Math.abs((p[0] - o[0]) * (s[1] - p[1]) - (p[1] - o[1]) * (s[0] - p[0])) > 1e-4; }); }

export function planejar(casa) { const F = Object.assign({}, casa.formato || {}), T0 = Object.assign({ forma: 'duas', telha: 'ceramica' }, F.telhado || {});
  const plana = ['laje', 'embutido', 'terraco', 'laje_coberta', 'nenhum'].includes(T0.forma), plan = (p, Q) => { const [x, d] = Q.local(p[0], p[1]); return [x, -d]; };
  let pts = casa.contorno ? antiHorario(casa.contorno) : null, i0 = pts ? (casa.lado != null ? casa.lado : paredeDaFrente(pts, casa.frente)) : 0;
  /* o quadro: pela parede da frente dada (a régua da planta de casas_fotos.py); sem ela, pela parede do contorno */
  let q = casa.frente && F.corpo || !pts ? quadro(casa.frente[0], casa.frente[1]) : quadro(pts[i0], pts[(i0 + 1) % pts.length]);
  if (pts) { const c = meio(pts), [, d] = q.local(c[0], c[1]); if (d > 0) q = quadro(q.b, q.a); }
  /* `giro`: [graus, x, y] — a casa torta em relação à rua: o quadro gira em volta do ponto (graus anti-horários na planta) */
  const qr = q; if (F.giro) { const [g, gx = 0, gy = 0] = F.giro, r = g * Math.PI / 180; q = quadro(q.uv(gx, -gy), q.uv(gx + Math.cos(r), -(gy + Math.sin(r)))); }
  let pol = null, partes = [];
  if (F.contorno_xy) { pol = F.contorno_xy.map(p => p.slice()); if (area(pol) < 0) pol.reverse(); }
  else if (F.circulo) { const [cx, cy, r] = F.circulo, n = 28; pol = Array.from({ length: n }, (_, k) => [cx + r * Math.cos(2 * Math.PI * k / n), cy + r * Math.sin(2 * Math.PI * k / n)]); }
  else if (F.corpo) { const R = F.corpo.map(r => Array.isArray(r) ? { x0: r[0], x1: r[1], y0: r[2], y1: r[3] } : r); partes = R.filter(r => r.h != null || r.telhado || r.andares); const base = R.filter(r => !partes.includes(r)); pol = uniao((base.length ? base : [R[0]]).map(r => [r.x0, r.x1, r.y0, r.y1])); if (!base.length) partes = partes.filter(r => r !== R[0]); }
  else pol = pts ? esquadrar(pts.map(p => plan(p, q))) : [[0, 0], [4, 0], [4, 1], [0, 1]];
  /* o contorno do satélite é a beira do telhado: a parede entra o beiral */
  const be = T0.beiral != null ? +T0.beiral : T0.forma === 'laje_aba' ? 0.6 : (TELHAS[T0.telha] || TELHAS.ceramica).beiral;
  if (!plana && casa.contorno_da !== 'parede' && be > 0 && !F.circulo) pol = deslocar(pol, -be) || pol;
  /* o zero da planta: a ponta esquerda da parede da frente */
  let fI = -1, fy = 1e9; for (let k = 0; k < pol.length; k++) { const a = pol[k], b = pol[(k + 1) % pol.length]; if (b[0] - a[0] > 0.6 * Math.hypot(b[0] - a[0], b[1] - a[1]) && b[0] - a[0] > 1) { const y = (a[1] + b[1]) / 2; if (y < fy - 0.3 || (Math.abs(y - fy) <= 0.3 && b[0] - a[0] > pol[(fI + 1) % pol.length][0] - pol[fI][0])) { fy = y; fI = k; } } }
  if (fI < 0) { fI = 0; fy = pol[0][1]; }
  const a = pol[fI], b = pol[(fI + 1) % pol.length], o = [a[0], a[1]], uA = q.uv(a[0], -a[1]), uB = q.uv(b[0], -b[1]), q0 = q, q2 = quadro(uA, uB);
  pol = pol.map(p => { const w = q.uv(p[0], -p[1]); return plan(w, q2); }).map(p => [Math.abs(p[0]) < 0.01 ? 0 : p[0], Math.abs(p[1]) < 0.01 ? 0 : p[1]]); q = q2;
  /* (as medidas em metros vêm da régua da planta: descontar o zero da parede da frente) */
  const tiraO = v => { if (!v || typeof v !== 'object') return v; const w = Object.assign({}, v); for (const k of ['x0', 'x1', 'xm']) if (w[k] != null) w[k] -= o[0]; for (const k of ['y0', 'y1']) if (w[k] != null) w[k] -= o[1]; if (w.y != null && !w.t) w.y -= o[1]; if (w.entra) w.entra = [].concat(w.entra).map(tiraO); return w; };
  if (F.volumes) F.volumes = F.volumes.filter(Boolean).flatMap(v => v.andares ? Array.from({ length: v.andares[1] - v.andares[0] + 1 }, (_, k) => Object.assign({}, v, { andares: undefined, andar: v.andares[0] + k })) : [v]).map(tiraO).map(v => v.y != null ? Object.assign(v, { y: v.y - (casa.frente && F.corpo ? o[1] : 0) }) : v);
  if (F.niveis) F.niveis = F.niveis.map(tiraO);
  const L = q.L; if (F.chanfro) { const m = F.chanfro.m || 1.5, dir = F.chanfro.canto === 'dir'; pol = cortar(pol, p => (dir ? L - p[0] : p[0]) + p[1] - m) || pol; }
  if (area(pol) < 0) pol.reverse();
  const n = Math.max(1, Math.round(F.andares || 1)), base = +F.base || 0, NV = F.niveis || [], pe = F.h ? (F.h - base) / n : null, niveis = []; let z = base;
  for (let i = 0; i < n; i++) { const m = NV[i] || {}, hh = m.h || pe || F.pe || (i ? PE.andar : PE.terreo), nv = { i, m, z0: z, z1: z + hh }; z += hh;
    let p = pol; const xa = m.x0 != null ? m.x0 : m.de != null ? m.de * L : null, xb = m.x1 != null ? m.x1 : m.ate != null ? m.ate * L : null;
    if (!m.balanco && (xa != null || xb != null)) { if (xa != null) p = cortar(p, s => s[0] - xa); if (xb != null && p.length) p = cortar(p, s => xb - s[0]); }
    if (m.lados) p = cortar(cortar(p, s => s[0] - (m.lados.esq || 0)), s => (L - (m.lados.dir || 0)) - s[0]);
    if (m.recuo && p.length) p = cortar(p, s => s[1] - m.recuo); if (m.fundo && p.length) p = cortar(p, s => m.fundo - s[1]);
    if (!p.length) p = pol; if (m.balanco) p = emenda(p, xa != null ? xa : -99, xb != null ? xb : 999, m.balanco);
    nv.cheio = p; if (m.entra) for (const e of [].concat(m.entra)) p = emenda(p, e.x0 != null ? e.x0 : (e.de || 0) * L, e.x1 != null ? e.x1 : (e.ate != null ? e.ate : 1) * L, -(e.m || 1.5));
    nv.pol = p; niveis.push(nv); }
  const topo = niveis[n - 1], telhados = F.vazio ? [] : telhadosDoAndar(topo.cheio || topo.pol, topo.z1, T0, F.platibanda && F.platibanda.de == null && F.platibanda.ate == null ? ['y0'] : []);
  const pl = { casa, F, T: T0, q, L, pol, niveis, n, base, h: topo.z1, telhados, alto: Math.max(topo.z1, ...telhados.map(t => t.alto || topo.z1)), vazio: !!F.vazio, sobras: [], volumes: [], paredes: [] };
  /* as sobras: o andar de baixo que o de cima não cobre */
  for (let i = 0; i < n - 1; i++) { const bx = niveis[i], cm = niveis[i + 1], mm = cm.m; bx.descoberto = (bx.cheio || bx.pol) !== (cm.cheio || cm.pol); if (!bx.descoberto) continue;
    const partes = [], ex = cm.pol.map(p => p[0]), ey = cm.pol.map(p => p[1]), X0 = Math.min(...ex), X1 = Math.max(...ex), Y0 = Math.min(...ey), Y1 = Math.max(...ey); let r = bx.cheio || bx.pol;
    for (const [f, lado] of [[p => Y0 - p[1], 'y1'], [p => p[1] - Y1, 'y0'], [p => X0 - p[0], 'x1'], [p => p[0] - X1, 'x0']]) { const s = cortar(r, f); if (s.length && Math.abs(area(s)) > 0.4) partes.push({ pol: area(s) < 0 ? s.reverse() : s, lado }); r = cortar(r, p => -f(p)); if (!r.length) break; }
    for (const s of partes) { const so = mm.sobra; if (so && typeof so === 'object') { const ty = ['x0', 'x1', 'y0', 'y1'].filter(l => l !== s.lado); s.telhado = planejarTelhado(s.pol, bx.z1, Object.assign({ forma: 'uma', telha: T0.telha, cai: { y1: 'frente', y0: 'fundo', x1: 'esq', x0: 'dir' }[s.lado] }, so), { soltas: ty }); }
      else s.terraco = mm.terraco || (so === 'terraco' ? 'alvenaria' : null) || ((mm.recuo || 0) >= 0.8 || mm.de != null || mm.fundo ? 'alvenaria' : null); s.z = bx.z1; pl.sobras.push(s); } }
  /* as paredes de cada andar (o de cima vai até o telhado) */
  const lado = (a, c) => { const l = dist(a, c) || 1, nx = (c[1] - a[1]) / l, ny = -(c[0] - a[0]) / l; return Math.abs(ny) >= Math.abs(nx) ? (ny < 0 ? 'frente' : 'fundo') : (nx < 0 ? 'esq' : 'dir'); };
  if (!F.vazio) for (const nv of niveis) { const nv2 = nv.m.pilotis || nv.m.arcada; for (let k = 0; k < nv.pol.length; k++) { const a = nv.pol[k], c = nv.pol[(k + 1) % nv.pol.length], l = dist(a, c); if (l < 0.15) continue; const lo = lado(a, c);
      if (nv2 && lo === 'frente') continue; if (nv.m.pilotis && nv.m.pilotis.lados !== false && (lo === 'esq' || lo === 'dir')) continue;
      pl.paredes.push({ nivel: nv.i, a, b: c, L: l, z0: nv.z0, z1: nv.z1, lado: lo, perfil: nv.i === n - 1 ? perfilDaParede(telhados, a, c, nv.z1) : [[0, nv.z1], [l, nv.z1]], vaos: [], corpo: true, topo: nv.i === n - 1, frente: lo === 'frente' && Math.abs(a[1] - (nv.m.recuo || 0)) < 0.3 + (nv.m.balanco || 0) }); } }
  for (const v of F.volumes || []) volume(pl, v);
  for (const r of partes) volume(pl, Object.assign({}, r, { t: 'caixa', x0: r.x0 - o[0], x1: r.x1 - o[0], y0: r.y0 - o[1], y1: r.y1 - o[1], h: r.h || (r.andares ? r.andares * 2.9 : pl.h), telhado: r.telhado || T0, parte: true }));
  pl.o = o; pl.q0 = q0; pl.qr = qr; /* (qr: o quadro da rua, sem o giro da casa) */ return pl; }

/* ---- OS VOLUMES ---- (o ponto x: `x` de 0 a 1 da largura ou `xm` em metros; a faixa: `de`/`ate` ou `x0`/`x1`) */
const faixaDe = (pl, v, wP) => { const x0 = v.x0 != null ? v.x0 : v.de != null ? v.de * pl.L : null, x1 = v.x1 != null ? v.x1 : v.ate != null ? v.ate * pl.L : null; if (x0 != null && x1 != null) return [x0, x1];
  const c = v.xm != null ? v.xm : (v.x != null ? v.x : 0.5) * pl.L, w = v.w || wP; return x0 != null ? [x0, x0 + w] : x1 != null ? [x1 - w, x1] : [c - w / 2, c + w / 2]; };
const rect = (x0, x1, y0, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
function volume(pl, v) { const L = pl.L, T0 = pl.T, tele = t => typeof t === 'string' ? { forma: t } : Object.assign({}, t || {}), zAnd = i => (pl.niveis[Math.min(i || 0, pl.n - 1)] || pl.niveis[0]).z0;
  const poe = o => { pl.volumes.push(o); if (!o.aberto && o.paredes !== false) for (let k = 0; k < o.pol.length; k++) { const a = o.pol[k], c = o.pol[(k + 1) % o.pol.length], l = dist(a, c); if (l < 0.1) continue; const w = { a, b: c, L: l, z0: o.z0, z1: o.z1, perfil: perfilDaParede(o.telhados || [], a, c, o.z1), vaos: [], volume: o, lado: Math.abs(c[0] - a[0]) >= Math.abs(c[1] - a[1]) ? (c[0] > a[0] ? 'frente' : 'fundo') : (c[1] > a[1] ? 'dir' : 'esq'), nivel: o.nivel || 0 }; w.frente = w.lado === 'frente'; pl.paredes.push(w); } return o; };
  const comTelhado = (o, t, soltas) => { const T = Object.assign({ telha: T0.telha }, t); o.telhados = o.pol.length > 4 && !['cone', 'cupula', 'laje', 'laje_aba', 'terraco', 'embutido'].includes(T.forma) ? telhadosDoAndar(o.pol, o.z1, T) : [planejarTelhado(o.pol, o.z1, T, { soltas: soltas || ['x0', 'x1', 'y0', 'y1'] })]; return o; };
  switch (v.t) {
    case 'garagem': case 'caixa': case 'edicula': case 'anexo': { const [x0, x1] = faixaDe(pl, v, 3.2), y0 = v.y0 != null ? v.y0 : v.fora ? -v.fora : v.t === 'edicula' ? Math.max(...pl.pol.map(p => p[1])) + 2 : 0, y1 = v.y1 != null ? v.y1 : y0 + (v.fundo || (v.t === 'garagem' ? 5.5 : 4)), z0 = v.z0 || 0, h = v.h || (v.t === 'garagem' ? 2.6 : 2.8);
      const o = comTelhado({ t: v.t, v, pol: rect(x0, x1, y0, y1), z0, z1: z0 + h, aberto: !!v.aberta, nivel: 0 }, tele(v.telhado || (v.t === 'garagem' ? { forma: 'laje_aba', beiral: 0.15 } : { forma: 'uma' })), v.solta ? null : ladosSoltos(pl, x0, x1, y0, y1)); poe(o); if (v.aberta) o.colunas = Object.assign({ tipo: 'quadrada', w: 0.25, n: 2 }, v.colunas || {}); break; }
    case 'varanda': case 'alpendre': { const [x0, x1] = v.de != null || v.x0 != null || v.x != null || v.xm != null ? faixaDe(pl, v, L) : [0, L], fora = v.fora || 2.2, piso = v.piso != null ? v.piso : 0.15, z0 = zAnd(v.andar), h = v.h || 2.5;
      const o = { t: 'varanda', v, pol: rect(x0, x1, -fora, 0), z0, z1: z0 + h, aberto: true, nivel: v.andar || 0, piso, colunas: Object.assign({ tipo: 'quadrada', w: 0.25 }, v.colunas || {}), mureta: v.mureta };
      if (v.telhado === 'continua') { const k = (T0.caimento != null ? +T0.caimento : (TELHAS[T0.telha] || TELHAS.ceramica).caimento) / 100, hC = pl.h; o.z1 = hC - k * fora; o.telhados = [planejarTelhado(o.pol, o.z1, { forma: 'uma', cai: 'frente', caimento: k * 100, telha: T0.telha, beiral: T0.beiral }, { soltas: ['x0', 'x1', 'y0'] })]; }
      else comTelhado(o, tele(v.telhado || { forma: 'uma', cai: 'frente', caimento: 18 }), ['x0', 'x1', 'y0']); poe(o); break; }
    case 'torre': { const c = v.xm != null ? v.xm : (v.x != null ? v.x : 0) * L, y = v.y != null ? v.y : 0, r = v.r || (v.w ? v.w / 2 : 1.6), nl = v.forma === 'quadrada' ? 4 : v.forma === 'octogonal' ? 8 : 20, off = nl === 4 ? Math.PI / 4 : Math.PI / nl, rr = nl === 4 ? r * Math.SQRT2 : r;
      const pol = Array.from({ length: nl }, (_, k) => [c + rr * Math.cos(2 * Math.PI * k / nl + off), y + rr * Math.sin(2 * Math.PI * k / nl + off)]), h = v.h || pl.h + 1.2;
      poe(comTelhado({ t: 'torre', v, pol, z0: v.z0 || 0, z1: h, nivel: 0, redonda: nl > 4 }, tele(v.telhado || { forma: nl === 4 ? 'piramide' : 'cone' }))); break; }
    case 'bay': { const [x0, x1] = faixaDe(pl, v, 2.2), f = v.fora || 0.6, z0 = zAnd(v.andar) + (v.z || 0), h = v.h || 2.6, pol = v.forma === 'angular' ? [[x0, 0], [x0 + f, -f], [x1 - f, -f], [x1, 0]] : v.forma === 'curva' ? Array.from({ length: 11 }, (_, k) => { const t = Math.PI * (1 - k / 10); return [(x0 + x1) / 2 + (x1 - x0) / 2 * Math.cos(t), -f * Math.sin(t)]; }) : rect(x0, x1, -f, 0);
      const p2 = area(pol) < 0 ? pol.reverse() : pol; poe(comTelhado({ t: 'bay', v, pol: p2, z0, z1: z0 + h, nivel: v.andar || 0, solto: true }, tele(v.telhado || { forma: 'laje_aba', beiral: 0.08, esp: 0.12 }), ['x0', 'x1', 'y0'])); break; }
    case 'cobertura': { const [x0, x1] = faixaDe(pl, v, 4), y1 = v.y1 != null ? v.y1 : 0, y0 = v.y0 != null ? v.y0 : y1 - (v.fora || 3), h = v.h || 2.5, z0 = v.z0 || 0, fo = v.forma || 'reta'; poe({ t: 'cobertura', v, pol: rect(x0, x1, y0, y1), z0, z1: z0 + h, aberto: true, paredes: false, forma: fo, alta: v.alta || h + (fo === 'curva' ? 1.6 : fo === 'arco' ? (x1 - x0) * 0.22 : 0), colunas: Object.assign({ tipo: 'metalica', w: 0.1 }, v.colunas || {}) }); break; }
    case 'tenda': { const [x0, x1] = faixaDe(pl, v, 5), y0 = v.y0 != null ? v.y0 : 0, y1 = v.y1 != null ? v.y1 : y0 + (v.fundo || 5); poe({ t: 'tenda', v, pol: rect(x0, x1, y0, y1), z0: 0, z1: v.h || 2.6, aberto: true, paredes: false }); break; }
    case 'puxadinho': { const [x0, x1] = v.de != null || v.x0 != null ? faixaDe(pl, v, L * 0.5) : [L * 0.1, L * 0.6], y0 = v.y0 != null ? v.y0 : 1.5, y1 = v.y1 != null ? v.y1 : y0 + (v.fundo || 4), h = v.h || 2.4; poe(comTelhado({ t: 'puxadinho', v, pol: rect(x0, x1, y0, y1), z0: pl.h, z1: pl.h + h, nivel: pl.n }, tele(v.telhado || { forma: 'uma', telha: 'fibro', caimento: 10 }))); break; }
    case 'caixa_escada': case 'casa_de_maquinas': { const c = v.xm != null ? v.xm : (v.x != null ? v.x : 0.6) * L, w = v.w || 3, dd = v.fundo || 3.5, y0 = v.y0 != null ? v.y0 : 3, h = v.h || 2.6; poe(comTelhado({ t: v.t, v, pol: rect(c - w / 2, c + w / 2, y0, y0 + dd), z0: pl.h, z1: pl.h + h, nivel: pl.n }, tele(v.telhado || { forma: 'laje', peitoril: 0.15 }))); break; }
    case 'guarita': { const c = v.xm != null ? v.xm : (v.x != null ? v.x : 0.1) * L, w = v.w || 1.8, y0 = v.y0 != null ? v.y0 : -(v.fora || 4), dd = v.fundo || 1.8, h = v.h || 2.5; poe(comTelhado({ t: 'guarita', v, pol: rect(c - w / 2, c + w / 2, y0, y0 + dd), z0: 0, z1: h, nivel: 0 }, tele(v.telhado || { forma: 'laje_aba', beiral: 0.35, esp: 0.14 }))); break; }
    default: pl.volumes.push({ t: v.t, v, livre: true, z0: zAnd(v.andar) }); } }
/* os lados do anexo que não encostam na casa (só eles ganham beiral) */
function ladosSoltos(pl, x0, x1, y0, y1) { const T = (x, y) => dentro(pl.pol, x, y), e = 0.3, l = []; if (!T(x0 - e, (y0 + y1) / 2)) l.push('x0'); if (!T(x1 + e, (y0 + y1) / 2)) l.push('x1'); if (!T((x0 + x1) / 2, y0 - e)) l.push('y0'); if (!T((x0 + x1) / 2, y1 + e) && y1 < 0 + 99) l.push('y1'); return l; }

/* ---- O DESENHO ---- */
/* as cores do gesso (a maquete da parte 1): a parte 2 troca */
export const GESSO = { parede: ['reboco', '#dcd7cc'], parede2: ['reboco', '#cfc9bd'], telha: ['telha_lisa', '#b9ab9c'], telhaDentro: ['telha_lisa', '#b5b0a6'], capa: ['reboco', '#cbbfb0'], forro: ['reboco', '#d6d0c4'], testeira: ['reboco', '#e4dfd4'], laje: ['laje', '#c1bbaf'], borda: ['reboco', '#e4dfd4'], rufo: ['reboco', '#cfcabe'], vidro: ['vidro', '#8d9aa3'], esquadria: ['metal_liso', '#e6e4de'], coluna: ['reboco', '#e2ddd2'], guarda: ['reboco', '#d9d4c9'], base: ['reboco', '#bdb6a8'], escada: ['concreto', '#c5bfb3'], madeira: ['madeira', '#a98c70'] };

/* a parede com os vãos (e o fundo deles, 12 cm pra dentro), no perfil do telhado */
export function desenharParede(B, q, w, c) { const Q = quadroDe(q, w), alto = w.perfil.slice().reverse(), cont = [[0, w.z0], [w.L, w.z0], ...alto.filter((p, i) => !(i === 0 && p[1] <= w.z0))], furos = [];
  for (const v of w.vaos || []) { const pr = v.prof != null ? v.prof : 0.12; let p;
    if (v.contorno) p = v.contorno; else if (v.forma === 'redonda') { const r = (v.x1 - v.x0) / 2, cx = (v.x0 + v.x1) / 2, cz = (v.z0 + v.z1) / 2, rz = (v.z1 - v.z0) / 2; p = Array.from({ length: 20 }, (_, k) => [cx + r * Math.cos(2 * Math.PI * k / 20), cz + rz * Math.sin(2 * Math.PI * k / 20)]); }
    else if (v.forma === 'arco' || v.forma === 'abatido') { const r = (v.x1 - v.x0) / 2, ac = v.forma === 'arco' ? 1 : 0.35, zb = v.z1 - r * ac; p = [[v.x0, v.z0], [v.x1, v.z0], ...arco((v.x0 + v.x1) / 2, zb, r, 10, ac)]; }
    else p = [[v.x0, v.z0], [v.x1, v.z0], [v.x1, v.z1], [v.x0, v.z1]];
    furos.push(p); let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); B.quad(c[0], Q.P(a[0], 0, a[1]), Q.P(b[0], 0, b[1]), Q.P(b[0], -pr, b[1]), Q.P(a[0], -pr, a[1]), v.cor || c[1], [s, 0], [s + l, 0], [s + l, pr], [s, pr]); s += l; } }
  if (furos.length) { B.plano(c[0], cont, furos, (x, z) => Q.P(x, 0, z), c[1]); } else if (cont.length === 4 && Math.abs(cont[2][1] - cont[3][1]) < 1e-6) ret(B, Q, c[0], 0, w.L, w.z0, cont[2][1], 0, c[1]); else B.plano(c[0], cont, null, (x, z) => Q.P(x, 0, z), c[1]);
  return Q; }
/* o quadro (u, v) de uma parede da planta */
export const quadroDe = (q, w) => quadro(q.uv(w.a[0], -w.a[1]), q.uv(w.b[0], -w.b[1]));

/* o guarda-corpo numa linha de pontos da planta (fecha as pontas), na altura z, `h` de alto */
export function guardaCorpo(B, q, linha, z, h, tipo, c) { for (let i = 0; i < linha.length - 1; i++) { const a = linha[i], b = linha[i + 1], L = dist(a, b); if (L < 0.05) continue; const Q = quadro(q.uv(a[0], -a[1]), q.uv(b[0], -b[1])), g = c.guarda, r = c.grade || ['metal_liso', '#3a3d40'];
    if (tipo === 'alvenaria' || tipo === 'mureta') { caixa(B, Q, g[0], 0, L, -0.12, 0, z, z + (tipo === 'mureta' ? Math.min(h, 0.5) : h), g[1]); caixa(B, Q, 'concreto', -0.02, L + 0.02, -0.15, 0.03, z + (tipo === 'mureta' ? Math.min(h, 0.5) : h), z + (tipo === 'mureta' ? Math.min(h, 0.5) : h) + 0.05, '#cdc8bd'); if (tipo === 'mureta') grade(B, Q, 0, L, z + Math.min(h, 0.5) + 0.05, z + h, -0.06, r); }
    else if (tipo === 'balaustre') { caixa(B, Q, g[0], 0, L, -0.14, 0.02, z, z + 0.12, g[1]); caixa(B, Q, g[0], 0, L, -0.14, 0.02, z + h - 0.12, z + h, g[1]); const n = Math.max(1, Math.round(L / 0.22)); for (let k = 0; k < n; k++) { const x = L * (k + 0.5) / n; tubo(B, Q, g[0], x, -0.06, z + 0.12, z + h * 0.42, 0.035, g[1], 8, 0.06, false); tubo(B, Q, g[0], x, -0.06, z + h * 0.42, z + h - 0.12, 0.06, g[1], 8, 0.032, false); } }
    else if (tipo === 'vidro') { ret(B, Q, 'vidro', 0, L, z + 0.05, z + h, -0.05, '#9db3bd'); caixa(B, Q, r[0], 0, L, -0.08, -0.02, z + h, z + h + 0.04, '#b9bdbf'); for (let x = 0; x <= L + 1e-6; x += Math.max(1, L / Math.max(1, Math.round(L / 1.2)))) caixa(B, Q, r[0], x - 0.02, x + 0.02, -0.08, -0.03, z, z + h, '#b9bdbf'); }
    else if (tipo === 'tubular') { for (const f of [0.2, 0.45, 0.7, 1]) caixa(B, Q, r[0], 0, L, -0.07, -0.03, z + h * f - 0.02, z + h * f + 0.02, r[1]); for (let x = 0; x <= L + 1e-6; x += Math.max(0.8, L / Math.max(1, Math.round(L / 1.1)))) caixa(B, Q, r[0], x - 0.025, x + 0.025, -0.075, -0.025, z, z + h, r[1]); }
    else if (tipo === 'madeira') { const m = c.madeira || ['madeira', '#7a5b3f']; caixa(B, Q, m[0], 0, L, -0.09, -0.01, z + h - 0.08, z + h, m[1]); caixa(B, Q, m[0], 0, L, -0.08, -0.02, z + 0.1, z + 0.16, m[1]); const n = Math.max(1, Math.round(L / 0.14)); for (let k = 0; k < n; k++) { const x = L * (k + 0.5) / n; caixa(B, Q, m[0], x - 0.03, x + 0.03, -0.07, -0.03, z + 0.12, z + h - 0.06, m[1]); } }
    else if (tipo === 'cobogo') { const n = Math.max(1, Math.round(L / 0.2)), m = Math.max(1, Math.round(h / 0.2)); const furos = []; for (let k = 0; k < n; k++) for (let j = 0; j < m; j++) { const x = L * k / n, zz = z + h * j / m; furos.push([[x + 0.04, zz + 0.04], [x + L / n - 0.04, zz + 0.04], [x + L / n - 0.04, zz + h / m - 0.04], [x + 0.04, zz + h / m - 0.04]]); } chapa(B, Q, g[0], [[0, z], [L, z], [L, z + h], [0, z + h]], -0.02, g[1], furos); chapa(B, Q, g[0], [[0, z], [L, z], [L, z + h], [0, z + h]], -0.12, g[1], furos); }
    else grade(B, Q, 0, L, z, z + h, -0.06, r); } }
/* a grade de barras em pé, entre z0 e z1, com as travessas (a mais usada: 11 cm, a barra de 2 cm) */
export function grade(B, Q, x0, x1, z0, z1, d, r, passo = 0.11, esp = 0.018) { caixa(B, Q, r[0], x0, x1, d - 0.015, d + 0.015, z1 - 0.04, z1, r[1]); caixa(B, Q, r[0], x0, x1, d - 0.015, d + 0.015, z0 + 0.04, z0 + 0.08, r[1]); const n = Math.max(1, Math.round((x1 - x0) / passo)); for (let k = 0; k <= n; k++) { const x = x0 + (x1 - x0) * k / n; caixa(B, Q, r[0], x - esp / 2, x + esp / 2, d - esp / 2, d + esp / 2, z0, z1, r[1], 'FTED'); } }
/* a coluna: quadrada, redonda, de tijolo, de pedra, de madeira, metálica, toscana (com base e capitel), em V, cogumelo */
export function coluna(B, q, x, y, z0, z1, o, c) { const w = o.w || 0.25, t = o.tipo || 'quadrada', P = (a, b, z) => q.P(a, -b, z), m = o.cor ? [c.coluna[0], o.cor] : c.coluna;
  if (t === 'redonda') tubo(B, q, m[0], x, -y, z0, z1, w / 2, m[1], 14); else if (t === 'metalica') tubo(B, q, 'metal_liso', x, -y, z0, z1, (o.w || 0.1) / 2, o.cor || '#6f7376', 10);
  else if (t === 'toscana') { tubo(B, q, m[0], x, -y, z0, z0 + 0.12, w * 0.75, m[1], 16); tubo(B, q, m[0], x, -y, z0 + 0.12, z1 - 0.18, w / 2, m[1], 16, w * 0.42); tubo(B, q, m[0], x, -y, z1 - 0.18, z1 - 0.1, w * 0.62, m[1], 16); caixa(B, q, m[0], x - w * 0.7, x + w * 0.7, -y - w * 0.7, -y + w * 0.7, z1 - 0.1, z1, m[1]); }
  else if (t === 'v') { const k = (z1 - z0) * 0.32; for (const s of [-1, 1]) barra(B, m[0], P(x, y, z0), P(x + s * k, y, z1), w, m[1]); }
  else if (t === 'cogumelo') { tubo(B, q, m[0], x, -y, z0, z1 - 0.5, w / 2, m[1], 16, w / 2 * 1.1, false); tubo(B, q, m[0], x, -y, z1 - 0.5, z1, w / 2 * 1.1, m[1], 16, w * 1.6); }
  else { const mm = t === 'tijolo' ? ['tijolo', o.cor || '#a5573a'] : t === 'pedra' ? ['pedra', o.cor || '#9a9084'] : t === 'madeira' ? ['madeira', o.cor || '#7a5b3f'] : m, ww = t === 'madeira' ? (o.w || 0.18) : w; caixa(B, q, mm[0], x - ww / 2, x + ww / 2, -y - ww / 2, -y + ww / 2, z0, z1, mm[1]);
    if (t === 'tijolo' || t === 'pedra') caixa(B, q, 'concreto', x - ww / 2 - 0.05, x + ww / 2 + 0.05, -y - ww / 2 - 0.05, -y + ww / 2 + 0.05, z1 - 0.12, z1, '#cfc9be'); } }
/* a cor de uma parede do corpo: a do andar, a dos lados e a do fundo (cores.mjs), a da frente */
const corDe = (c, w) => (c.andares && c.andares[w.nivel]) || (w.lado !== 'frente' ? (w.lado === 'fundo' && c.fundo) || c.lados || c.parede : c.parede);
/* os telhados, as lajes e os volumes de uma casa; `c`: as cores ([material, cor] de cada parte); as paredes ficam com quem
   chama (a parte 3 põe os vãos antes) */
export function desenharFormato(B, pl, c) { const q = pl.q, P = (x, y, z) => q.P(x, -y, z), L = pl.L;
  if (pl.vazio) { for (const o of pl.volumes) desenharVolume(B, pl, o, c); return; }
  for (const nv of pl.niveis) for (const e of [].concat(nv.m.entra || [])) { const x0 = e.x0 != null ? e.x0 : (e.de || 0) * L, x1 = e.x1 != null ? e.x1 : (e.ate != null ? e.ate : 1) * L, m = e.m || 1.5, y0 = Math.min(...(nv.cheio || nv.pol).filter(p => p[0] > x0 - 0.5 && p[0] < x1 + 0.5).map(p => p[1]).concat([0]));
    const zv = e.viga != null ? +e.viga : 0.35; if (e.arco == null && zv > 0.05) caixa(B, q, c.parede[0], x0, x1, -y0 - 0.2, -y0, nv.z1 - zv, nv.z1 - (nv.i === pl.n - 1 ? 0 : 0.01), c.parede[1]); deitada(B, q, c.forro[0], [[x0, -y0], [x1, -y0], [x1, -(y0 + m)], [x0, -(y0 + m)]], nv.z1 - 0.03, c.forro[1]);
    if (e.guarda) guardaCorpo(B, q, [[x0, y0 + 0.02], [x1, y0 + 0.02]], nv.z0, e.guarda_h || 0.95, e.guarda, c);
    if (e.moldura) { const m2 = c.lerCor ? c.lerCor(typeof e.moldura === 'string' ? e.moldura : 'branco') : c.borda, z1 = nv.z1 - zv; for (const [a, b, c0, c1] of [[x0 - 0.16, x0, nv.z0 - 0.1, z1], [x1, x1 + 0.16, nv.z0 - 0.1, z1], [x0 - 0.16, x1 + 0.16, z1, z1 + 0.16]]) caixa(B, q, m2[0], a, b, -y0, -y0 + 0.05, c0, c1, m2[1]); }
    if (e.piso !== false && nv.z0 > 0.05) deitada(B, q, c.laje[0], [[x0, -y0], [x1, -y0], [x1, -(y0 + m)], [x0, -(y0 + m)]], nv.z0 + 0.01, c.laje[1]);
    const nc = e.colunas != null ? (typeof e.colunas === 'object' ? e.colunas.n || 1 : e.colunas) : Math.max(0, Math.round((x1 - x0) / 4.6) - 1); for (let k = 1; k <= nc; k++) coluna(B, q, x0 + (x1 - x0) * k / (nc + 1), y0 + 0.15, nv.z0, nv.z1 - zv, Object.assign({ w: 0.25 }, typeof e.colunas === 'object' ? e.colunas : {}), c); }
  if (pl.base > 0.05) { const p = deslocar(pl.niveis[0].pol, 0.04) || pl.niveis[0].pol; for (let k = 0; k < p.length; k++) { const a = p[k], b = p[(k + 1) % p.length], Q = quadro(q.uv(a[0], -a[1]), q.uv(b[0], -b[1])); ret(B, Q, c.base[0], 0, Q.L, 0, pl.base, 0, c.base[1]); } }
  if (pl.F.aberto) { const p = pl.niveis[0].pol, col = pl.F.colunas || { tipo: 'metalica', w: 0.12 }; for (let k = 0; k < p.length; k++) { const a = p[k], b = p[(k + 1) % p.length], l = dist(a, b), n = Math.max(1, Math.round(l / 4.5)); for (let i = 0; i < n; i++) coluna(B, q, a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n, 0, pl.h, col, c); } }
  else for (const w of pl.paredes) if (!w.volume) desenharParede(B, q, w, corDe(c, w));
  for (const nv of pl.niveis) { const m = nv.m; if (nv.i && m.balanco) { const b = pl.niveis[nv.i - 1]; deitada(B, q, c.forro[0], nv.pol.map(p => [p[0], -p[1]]), b.z1 - 0.01, c.forro[1]); }
    if (nv.descoberto) { deitada(B, q, c.laje[0], nv.pol.map(p => [p[0], -p[1]]), nv.z1 + 0.01, c.laje[1]); } }
  for (const s of pl.sobras) { if (s.telhado) desenharTelhado(B, q, s.telhado, c); else if (s.terraco) { const cm = pl.niveis.find(n => Math.abs(n.z0 - s.z) < 0.01), linhas = []; for (let k = 0; k < s.pol.length; k++) { const a = s.pol[k], b = s.pol[(k + 1) % s.pol.length], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, l = dist(a, b), nx = (b[1] - a[1]) / (l || 1), ny = -(b[0] - a[0]) / (l || 1); if (cm && dentro(cm.pol, mx + nx * 0.15, my + ny * 0.15)) continue; linhas.push([a, b]); } for (const l of linhas) guardaCorpo(B, q, l, s.z, 1.0, s.terraco, c); } }
  for (const t of pl.telhados) { desenharTelhado(B, q, t, c); if (t.guardaDoTerraco) guardaCorpo(B, q, t.guardaDoTerraco.pol.concat([t.guardaDoTerraco.pol[0]]), t.guardaDoTerraco.z + 0.18, t.guardaDoTerraco.h - 0.18, t.guardaDoTerraco.tipo, c); }
  platibandaDaFrente(B, pl, c);
  for (const nv of pl.niveis) { if (nv.m.pilotis) pilotis(B, pl, nv, c); if (nv.m.arcada) arcada(B, pl, nv, c); }
  for (const o of pl.volumes) desenharVolume(B, pl, o, c); void L; }

/* o térreo aberto: as colunas na linha da frente (e em volta) e o miolo recuado */
function pilotis(B, pl, nv, c) { const o = nv.m.pilotis === true ? {} : nv.m.pilotis, q = pl.q, rec = o.recuo || 2.5, L = pl.L, D = Math.max(...nv.pol.map(p => p[1])), n = o.n || Math.max(2, Math.round(L / 4) + 1), col = Object.assign({ tipo: 'redonda', w: 0.35 }, o.colunas || {});
  const miolo = cortar(cortar(cortar(nv.pol, p => p[1] - rec), p => p[0] - (o.lado || 1.2)), p => L - (o.lado || 1.2) - p[0]); if (miolo.length) for (let k = 0; k < miolo.length; k++) { const a = miolo[k], b = miolo[(k + 1) % miolo.length], Q = quadro(q.uv(a[0], -a[1]), q.uv(b[0], -b[1])); ret(B, Q, c.parede2[0], 0, Q.L, nv.z0, nv.z1, 0, c.parede2[1]); }
  deitada(B, q, c.forro[0], nv.pol.map(p => [p[0], -p[1]]), nv.z1 - 0.02, c.forro[1]); caixa(B, q, c.parede[0], 0, L, -0.3, 0, nv.z1 - 0.45, nv.z1, c.parede[1]);
  for (let i = 0; i < n; i++) { const x = L * i / (n - 1), xx = Math.max(col.w, Math.min(L - col.w, x)); coluna(B, q, xx, 0.25, 0, nv.z1 - 0.45, col, c); if (D > 6) for (const yy of [D * 0.5, D - 0.4]) if (i === 0 || i === n - 1) coluna(B, q, xx, yy, 0, nv.z1, col, c); } }
/* a galeria de arcos no térreo */
function arcada(B, pl, nv, c) { const o = nv.m.arcada === true ? {} : nv.m.arcada, q = pl.q, L = pl.L, n = o.n || Math.max(2, Math.round(L / 3.2)), pil = o.pilar || 0.5, vao = (L - pil * (n + 1)) / n, zt = nv.z1 - 0.4, rec = o.recuo || 2.5, W = { a: [0, 0], b: [L, 0], L, z0: nv.z0, z1: nv.z1, perfil: [[0, nv.z1], [L, nv.z1]], vaos: [] };
  for (let i = 0; i < n; i++) { const x0 = pil + i * (vao + pil); W.vaos.push({ x0, x1: x0 + vao, z0: nv.z0, z1: zt, forma: o.forma || 'arco', prof: 0.4 }); } desenharParede(B, q, W, c.parede);
  const m = cortar(nv.pol, p => p[1] - rec); if (m.length) { const a = m.find((p, i) => Math.abs(p[1] - rec) < 0.01), Q = quadro(q.uv(0, -rec), q.uv(L, -rec)); void a; ret(B, Q, c.parede2[0], 0, L, nv.z0, nv.z1, 0, c.parede2[1]); } deitada(B, q, c.forro[0], [[0, 0], [L, 0], [L, -rec], [0, -rec]], nv.z1 - 0.02, c.forro[1]); }

/* a testa da frente (platibanda) nas formas do cardápio */
export function perfilDaPlatibanda(forma, L, H) { const n = 24, S = f => Array.from({ length: n + 1 }, (_, i) => [L * i / n, H * f(i / n)]);
  switch (forma) { case 'escalonada': return [[0, H * 0.45], [L * 0.22, H * 0.45], [L * 0.22, H * 0.72], [L * 0.35, H * 0.72], [L * 0.35, H], [L * 0.65, H], [L * 0.65, H * 0.72], [L * 0.78, H * 0.72], [L * 0.78, H * 0.45], [L, H * 0.45]];
    case 'frontao': return [[0, H * 0.3], [L / 2, H], [L, H * 0.3]]; case 'curva': return S(t => 0.35 + 0.65 * Math.sin(Math.PI * t)); case 'ondulada': return S(t => { const s = Math.sin(Math.PI * t); return 0.3 + 0.6 * Math.pow(s, 2.2) + 0.12 * Math.sin(3 * Math.PI * t) * s; });
    case 'recortada': return [[0, H * 0.35], [L * 0.12, H * 0.35], [L * 0.12, H * 0.6], [L * 0.28, H * 0.6], [L * 0.38, H], [L * 0.62, H], [L * 0.72, H * 0.6], [L * 0.88, H * 0.6], [L * 0.88, H * 0.35], [L, H * 0.35]];
    case 'ameias': { const p = [], m = Math.max(3, Math.round(L / 0.9)); for (let i = 0; i < m; i++) { const a = L * i / m, b = L * (i + 0.55) / m, d = L * (i + 1) / m; p.push([a, H], [b, H], [b, H * 0.55], [d, H * 0.55]); } p[p.length - 1] = [L, H * 0.55]; return p; }
    default: return [[0, H], [L, H]]; } }
function platibandaDaFrente(B, pl, c) { const pb = pl.F.platibanda; if (!pb) return; const q = pl.q, H = pb.h || 0.9, top = pl.niveis[pl.n - 1], a = (pb.de || 0) * pl.L, b = (pb.ate != null ? pb.ate : 1) * pl.L, y0 = top.m.recuo || -(top.m.balanco || 0), z = top.z1 - 0.02, cc = pb.cor ? [c.platibanda ? c.platibanda[0] : c.parede[0], pb.cor] : (c.platibanda || c.parede), W = b - a, tampa = c.rufo || ['concreto', '#cfcac0'];
  const f = pb.forma || 'reta'; const Q = quadro(q.uv(a, -y0 + 0.012), q.uv(b, -y0 + 0.012));   /* (1,2 cm na frente da parede: o oitão dela não briga com a testa) */
  if (f === 'balaustrada') { caixa(B, Q, cc[0], 0, W, -0.18, 0, z, z + H * 0.3, cc[1]); const n = Math.max(2, Math.round(W / 0.26)); for (let i = 0; i < n; i++) { const x = W * (i + 0.5) / n; tubo(B, Q, cc[0], x, -0.09, z + H * 0.3, z + H * 0.55, 0.04, cc[1], 8, 0.07, false); tubo(B, Q, cc[0], x, -0.09, z + H * 0.55, z + H * 0.85, 0.07, cc[1], 8, 0.04, false); } caixa(B, Q, cc[0], -0.05, W + 0.05, -0.22, 0.04, z + H * 0.85, z + H, cc[1]); return; }
  if (f === 'cobogo') { const furos = [], p = 0.25, nx = Math.max(1, Math.floor((W - 0.3) / p)), nz = Math.max(1, Math.floor((H - 0.25) / p)); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const x = (W - nx * p) / 2 + i * p, zz = z + 0.15 + j * p; furos.push([[x + 0.04, zz + 0.04], [x + p - 0.04, zz + 0.04], [x + p - 0.04, zz + p - 0.04], [x + 0.04, zz + p - 0.04]]); } for (const d of [0, -0.12]) chapa(B, Q, cc[0], [[0, z], [W, z], [W, z + H], [0, z + H]], d, cc[1], furos); caixa(B, Q, tampa[0], 0, W, -0.14, 0.02, z + H, z + H + 0.05, tampa[1]); return; }
  const per = perfilDaPlatibanda(f, W, H), pts = [[0, z], [W, z], ...per.slice().reverse().map(p => [p[0], z + p[1]])];
  for (const d of [0, -0.15]) chapa(B, Q, cc[0], pts, d, cc[1]); for (let i = 0; i < per.length - 1; i++) { const p = per[i], r = per[i + 1]; if (Math.abs(p[0] - r[0]) < 1e-6 && Math.abs(p[1] - r[1]) < 1e-6) continue; const L2 = Math.hypot(r[0] - p[0], r[1] - p[1]); B.quad(tampa[0], Q.P(p[0], 0.03, z + p[1]), Q.P(r[0], 0.03, z + r[1]), Q.P(r[0], -0.18, z + r[1]), Q.P(p[0], -0.18, z + p[1]), tampa[1], [0, 0], [L2, 0], [L2, 0.2], [0, 0.2]); }
  for (const x of [0, W]) B.quad(cc[0], Q.P(x, 0, z), Q.P(x, -0.15, z), Q.P(x, -0.15, z + (x ? per[per.length - 1][1] : per[0][1])), Q.P(x, 0, z + (x ? per[per.length - 1][1] : per[0][1])), cc[1]);
  if (f === 'cornija' || pb.cornija) { caixa(B, Q, tampa[0], -0.08, W + 0.08, -0.05, 0.16, z + H - 0.16, z + H, tampa[1]); caixa(B, Q, tampa[0], -0.04, W + 0.04, -0.02, 0.09, z + H - 0.26, z + H - 0.16, tampa[1]); caixa(B, Q, tampa[0], -0.02, W + 0.02, -0.02, 0.06, z + 0.02, z + 0.12, tampa[1]); } }

function desenharVolume(B, pl, o, c) { const q = pl.q, v = o.v, P = (x, y, z) => q.P(x, -y, z), L = pl.L, dadas = (c.volumes && (c.volumes[pl.volumes.indexOf(o)] || c.volumes[o.t])) || null, cor = dadas ? c.lerCor(dadas) : v.cor ? [c.parede[0], v.cor] : c.parede;
  if (o.t === 'cobertura' || o.t === 'tenda') { const x0 = o.pol[0][0], x1 = o.pol[1][0], y0 = o.pol[0][1], y1 = o.pol[2][1], z = o.z1, mc = dadas && !v.cores ? cor : v.telha ? [v.telha, v.cor || '#9aa39f'] : ['lona', v.cor || '#d8d4c8'], g = ['metal_liso', v.cor_estrutura || '#7c8184'];
    if (o.t === 'tenda') { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, za = z + (v.alto || 1.5), cs = v.cores || [mc[1]], V = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; V.forEach((a, k) => { const b = V[(k + 1) % 4], n = Math.max(1, v.gomos || cs.length); for (let i = 0; i < n; i++) { const p = [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n], r = [a[0] + (b[0] - a[0]) * (i + 1) / n, a[1] + (b[1] - a[1]) * (i + 1) / n]; B.tri('lona', P(p[0], p[1], z), P(r[0], r[1], z), P(cx, cy, za), cs[(k + i) % cs.length]); B.quad('lona', P(p[0], p[1], z - 0.3), P(r[0], r[1], z - 0.3), P(r[0], r[1], z), P(p[0], p[1], z), cs[(k + i) % cs.length]); } barra(B, g[0], P(a[0], a[1], 0), P(a[0], a[1], z), 0.08, g[1]); }); return; }
    const fo = o.forma, N = fo === 'reta' ? 1 : 12, per = []; for (let i = 0; i <= N; i++) { const t = i / N; if (fo === 'arco') per.push([x0 + (x1 - x0) * t, z + (o.alta - z) * Math.sin(Math.PI * t)]); else if (fo === 'curva') per.push([y0 + (y1 - y0) * t, z + (o.alta - z) * Math.sin(Math.PI / 2 * t)]); }
    if (fo === 'arco') { for (let i = 0; i < N; i++) { const a = per[i], b = per[i + 1]; B.quad(mc[0], P(a[0], y0, a[1]), P(b[0], y0, b[1]), P(b[0], y1, b[1]), P(a[0], y1, a[1]), mc[1], [a[0], y0], [b[0], y0], [b[0], y1], [a[0], y1]); } const nC = Math.max(1, Math.round((y1 - y0) / 1.6)); for (let k = 0; k <= nC; k++) for (let i = 0; i < N; i++) barra(B, g[0], P(per[i][0], y0 + (y1 - y0) * k / nC, per[i][1] - 0.04), P(per[i + 1][0], y0 + (y1 - y0) * k / nC, per[i + 1][1] - 0.04), 0.05, g[1]); }
    else if (fo === 'curva') { for (let i = 0; i < N; i++) { const a = per[i], b = per[i + 1]; B.quad(mc[0], P(x0, a[0], a[1]), P(x1, a[0], a[1]), P(x1, b[0], b[1]), P(x0, b[0], b[1]), mc[1], [x0, a[0]], [x1, a[0]], [x1, b[0]], [x0, b[0]]); } const nC = Math.max(1, Math.round((x1 - x0) / 1.4)); for (let k = 0; k <= nC; k++) { const x = x0 + (x1 - x0) * k / nC; for (let i = 0; i < N; i++) barra(B, g[0], P(x, per[i][0], per[i][1] - 0.05), P(x, per[i + 1][0], per[i + 1][1] - 0.05), 0.05, g[1]); } }
    else if (fo === 'duas') { const xm = (x0 + x1) / 2, za = z + (x1 - x0) * 0.16; for (const [a, b] of [[x0, xm], [xm, x1]]) B.quad(mc[0], P(a, y0, a === xm ? za : z), P(b, y0, b === xm ? za : z), P(b, y1, b === xm ? za : z), P(a, y1, a === xm ? za : z), mc[1], [a, y0], [b, y0], [b, y1], [a, y1]); }
    else { caixa(B, q, mc[0], x0, x1, -y1, -y0, z, z + (v.esp || 0.12), mc[1]); }
    const nx = Math.max(1, Math.round((x1 - x0) / 3.5)); if (o.colunas.tipo !== 'nenhuma') for (let i = 0; i <= nx; i++) { coluna(B, q, x0 + 0.1 + (x1 - x0 - 0.2) * i / nx, y0 + 0.15, o.z0, z, o.colunas, c); if (y1 < -0.5 || v.solta) coluna(B, q, x0 + 0.1 + (x1 - x0 - 0.2) * i / nx, y1 - 0.15, o.z0, fo === 'curva' ? o.alta : z, o.colunas, c); } return; }
  if (o.pol) { for (const w of pl.paredes) if (w.volume === o) desenharParede(B, q, w, cor); for (const t of o.telhados || []) desenharTelhado(B, q, t, c);
    if (o.solto || o.z0 > 0.05) deitada(B, q, c.forro[0], o.pol.map(p => [p[0], -p[1]]), o.z0 + 0.005, c.forro[1]);
    if (o.aberto) { const xs = o.pol.map(p => p[0]), ys = o.pol.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), col = o.colunas || {}, w = col.w || 0.25, n = col.n || Math.max(2, Math.round((x1 - x0) / 3.2) + 1), z = o.z0 + (o.piso || 0), zt = (x, y) => { let m = o.z1; for (const t of o.telhados || []) if (t.pecas) for (const pc of t.pecas) if (dentro(pc.p, x, y)) m = Math.max(m, pc.f([x, y])); return m; };
      if (o.piso) { caixa(B, q, 'concreto', x0, x1, -y1, -y0, o.z0, z, '#c9c4b8'); }
      const viga = 0.22; caixa(B, q, c.coluna[0], x0, x1, -y0 - 0.12, -y0 + 0.02, o.z1 - viga, o.z1 - 0.01, c.coluna[1]);
      if (col.tipo !== 'nenhuma') for (let i = 0; i < n; i++) { const x = Math.max(x0 + w / 2, Math.min(x1 - w / 2, x0 + (x1 - x0) * i / (n - 1))); coluna(B, q, x, y0 + w / 2 + 0.02, z, o.z1 - viga, col, c); if (v.solta || o.t === 'garagem') if (i === 0 || i === n - 1) { const y = y1 - w / 2; if (!dentro(pl.niveis[0].pol, x, y + 0.6)) coluna(B, q, x, y, z, zt(x, y) - 0.05, col, c); } }
      if (o.mureta) { const gm = typeof o.mureta === 'object' ? o.mureta : { tipo: o.mureta === true ? 'alvenaria' : o.mureta }, xa = gm.de != null ? x0 + (x1 - x0) * gm.de : x0, xb = gm.ate != null ? x0 + (x1 - x0) * gm.ate : x1; guardaCorpo(B, q, xa > x0 + 0.05 || xb < x1 - 0.05 ? [[xa, y0], [xb, y0]] : [[x0, y1], [x0, y0], [x1, y0], [x1, y1]], z, gm.h || 0.9, gm.tipo || 'alvenaria', c); } } return; }
  switch (o.t) {
    case 'sacada': { const [x0, x1] = faixaDe(pl, v, 2.6), f = v.fora || 1.0, z = pl.niveis[Math.min(v.andar != null ? v.andar : 1, pl.n - 1)].z0, y0 = -(pl.niveis[Math.min(v.andar != null ? v.andar : 1, pl.n - 1)].m.balanco || 0) + (pl.niveis[Math.min(v.andar != null ? v.andar : 1, pl.n - 1)].m.recuo || 0), curva = v.forma === 'curva';
      if (curva) { const N = 12, pt = Array.from({ length: N + 1 }, (_, k) => { const t = Math.PI * k / N; return [(x0 + x1) / 2 - (x1 - x0) / 2 * Math.cos(t), y0 - f * Math.sin(t)]; }); deitada(B, q, c.laje[0], pt.map(p => [p[0], -p[1]]), z, c.laje[1]); deitada(B, q, c.forro[0], pt.map(p => [p[0], -p[1]]), z - 0.14, c.forro[1]); for (let k = 0; k < N; k++) { const Q = quadro(q.uv(pt[k][0], -pt[k][1]), q.uv(pt[k + 1][0], -pt[k + 1][1])); ret(B, Q, c.borda[0], 0, Q.L, z - 0.14, z, 0, c.borda[1]); } guardaCorpo(B, q, pt, z, v.h || 1, v.guarda || 'grade', c); }
      else { caixa(B, q, c.borda[0], x0, x1, -y0, -y0 + f, z - 0.14, z, c.borda[1]); guardaCorpo(B, q, [[x0, y0], [x0, y0 - f], [x1, y0 - f], [x1, y0]], z, v.h || 1, v.guarda || 'grade', c); } break; }
    case 'marquise': { const [x0, x1] = v.de != null || v.x0 != null || v.x != null ? faixaDe(pl, v, L) : [0, L], f = v.fora || 1.2, z = v.z != null ? v.z : pl.niveis[0].z1 - 0.15, e = v.esp || 0.16; const m = v.cor ? [c.borda[0], v.cor] : (dadas ? cor : c.marquise || c.borda);
      if (v.forma === 'inclinada') { B.quad(c.telha[0], P(x0, 0, z + 0.6), P(x1, 0, z + 0.6), P(x1, -f, z), P(x0, -f, z), c.telha[1], [0, 0], [x1 - x0, 0], [x1 - x0, f], [0, f]); for (const x of [x0, x1]) B.tri(c.parede[0], P(x, 0, z + 0.6), P(x, 0, z), P(x, -f, z), c.parede[1]); caixa(B, q, c.testeira[0], x0, x1, f - 0.04, f, z - 0.12, z + 0.02, c.testeira[1]); }
      else if (v.forma === 'curva') { const N = 8; for (let k = 0; k < N; k++) { const a = Math.PI / 2 * k / N, b = Math.PI / 2 * (k + 1) / N, ya = -f * Math.sin(a), yb = -f * Math.sin(b), za = z + f * 0.35 * Math.cos(a), zb = z + f * 0.35 * Math.cos(b); B.quad(m[0], P(x0, ya, za), P(x1, ya, za), P(x1, yb, zb), P(x0, yb, zb), m[1]); } }
      else caixa(B, q, m[0], x0, x1, 0, f, z, z + e, m[1]);
      if (v.colunas) { const nc = v.colunas.n || Math.max(2, Math.round((x1 - x0) / 3.5) + 1); for (let i = 0; i < nc; i++) coluna(B, q, x0 + 0.2 + (x1 - x0 - 0.4) * i / (nc - 1), -f + 0.2, 0, z, v.colunas, c); }
      if (v.tirantes) for (let i = 0; i <= Math.max(1, Math.round((x1 - x0) / 2)); i++) { const x = x0 + 0.3 + (x1 - x0 - 0.6) * i / Math.max(1, Math.round((x1 - x0) / 2)); barra(B, 'metal_liso', P(x, 0, z + e + 0.9), P(x, -f + 0.1, z + e), 0.03, '#4a4d50'); } break; }
    case 'escada': { const w = v.larg || 1.0, z1 = v.z1 != null ? v.z1 : pl.niveis[Math.min(1, pl.n - 1)].z0 || pl.h, n = v.n || Math.max(3, Math.round(z1 / 0.175)), r = v.piso || 0.28, dir = v.sobe || 'dir', y1 = v.y != null ? v.y : -0.05, x0 = v.xm != null ? v.xm : (v.x != null ? v.x : 0) * L; const st = c.escada;
      for (let i = 0; i < n; i++) { const z0 = z1 * i / n, zz = z1 * (i + 1) / n; if (dir === 'fundo') caixa(B, q, st[0], x0, x0 + w, -(y1 - r * (n - i - 1)), -(y1 - r * (n - i)), v.solida === false ? zz - 0.12 : 0, zz, st[1]); else { const xa = dir === 'dir' ? x0 + i * r : x0 - (i + 1) * r; caixa(B, q, st[0], xa, xa + r, -y1, -(y1 - w), v.solida === false ? Math.max(0, zz - 0.18) : 0, zz, st[1]); } void z0; }
      const xf = dir === 'dir' ? x0 + n * r : dir === 'esq' ? x0 - n * r : x0; if (v.patamar) caixa(B, q, st[0], dir === 'dir' ? xf : xf - v.patamar, dir === 'dir' ? xf + v.patamar : xf, -y1, -(y1 - w), z1 - 0.15, z1, st[1]);
      const linha = dir === 'fundo' ? [[x0, y1 - r * n, 0], [x0, y1, z1]] : [[x0, y1 - w, 0], [xf, y1 - w, z1]], g = c.grade || ['metal_liso', '#3a3d40'], la = P(linha[0][0], linha[0][1], linha[0][2] + 0.95), lb = P(linha[1][0], linha[1][1], linha[1][2] + 0.95);
      if (v.guarda === 'alvenaria') { const Qg = quadro(q.uv(linha[0][0], -linha[0][1]), q.uv(linha[1][0], -linha[1][1])); prisma(B, Qg, c.parede[0], [[0, 0], [Qg.L, 0], [Qg.L, z1 + 0.95], [0, 0.95]], -0.06, 0.06, c.parede[1]); } else { barra(B, g[0], la, lb, 0.05, g[1]); for (let i = 0; i <= n; i += 2) { const t = i / n, p = [linha[0][0] + (linha[1][0] - linha[0][0]) * t, linha[0][1] + (linha[1][1] - linha[0][1]) * t, linha[0][2] + (linha[1][2] - linha[0][2]) * t]; barra(B, g[0], P(p[0], p[1], p[2]), P(p[0], p[1], p[2] + 0.95), 0.03, g[1]); } } break; }
    case 'caracol': { const cx = v.xm != null ? v.xm : (v.x != null ? v.x : 0.9) * L, cy = v.y != null ? v.y : -1.2, r = v.r || 0.85, z1 = v.z1 || pl.h, n = Math.round(z1 / 0.19), g = c.grade || ['metal_liso', '#3a3d40']; tubo(B, q, g[0], cx, -cy, 0, z1 + 1, 0.05, g[1], 8);
      for (let i = 0; i < n; i++) { const a0 = i * 28 * Math.PI / 180, a1 = (i + 1) * 28 * Math.PI / 180, z = z1 * (i + 1) / n, p = [[cx, cy], [cx + r * Math.cos(a0), cy + r * Math.sin(a0)], [cx + r * Math.cos(a1), cy + r * Math.sin(a1)]]; for (const zz of [z, z - 0.05]) B.plano(g[0], p, null, (x, y) => P(x, y, zz), g[1]); barra(B, g[0], P(p[1][0], p[1][1], z), P(p[1][0], p[1][1], z + 0.9), 0.025, g[1]); barra(B, g[0], P(p[1][0], p[1][1], z + 0.9), P(p[2][0], p[2][1], z + 0.9 + z1 / n), 0.035, g[1]); } break; }
    case 'degraus': { const [x0, x1] = faixaDe(pl, v, 1.4), n = v.n || Math.max(1, Math.round(pl.base / 0.17)), hh = pl.base > 0.05 ? pl.base / n : v.h || 0.17, r = v.piso || 0.32; for (let i = 0; i < n; i++) caixa(B, q, c.escada[0], x0 - (v.leque ? 0.15 * (n - i - 1) : 0), x1 + (v.leque ? 0.15 * (n - i - 1) : 0), 0, r * (n - i), 0, hh * (i + 1), c.escada[1]); if (v.corrimao) for (const x of [x0 + 0.05, x1 - 0.05]) barra(B, 'metal_liso', P(x, -r * n, 0.9), P(x, 0, hh * n + 0.9), 0.05, '#4a4d50'); break; }
    case 'rampa': { const [x0, x1] = faixaDe(pl, v, 3), y0 = v.y0 != null ? v.y0 : -4, z1 = v.z1 != null ? v.z1 : 0.5; B.quad(c.escada[0], P(x0, y0, v.z0 || 0.01), P(x1, y0, v.z0 || 0.01), P(x1, 0, z1), P(x0, 0, z1), c.escada[1], [0, 0], [x1 - x0, 0], [x1 - x0, -y0], [0, -y0]); for (const x of [x0, x1]) B.quad(c.escada[0], P(x, y0, 0), P(x, 0, 0), P(x, 0, z1), P(x, y0, v.z0 || 0.01), c.escada[1]); break; }
    case 'pergolado': { const [x0, x1] = faixaDe(pl, v, 3.5), y1 = v.y1 != null ? v.y1 : 0, y0 = v.y0 != null ? v.y0 : y1 - (v.fora || 3), h = v.h || 2.5, m = v.concreto ? ['concreto', '#c9c4b8'] : c.madeira, n = v.n || Math.max(3, Math.round((x1 - x0) / 0.45)); for (const [x, y] of [[x0, y0], [x1, y0]].concat(v.solto ? [[x0, y1], [x1, y1]] : [])) caixa(B, q, m[0], x - 0.08, x + 0.08, -y - 0.08, -y + 0.08, 0, h, m[1]); for (const y of [y0, y1 - 0.1]) caixa(B, q, m[0], x0 - 0.25, x1 + 0.25, -y - 0.06, -y + 0.06, h, h + 0.18, m[1]); for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; caixa(B, q, m[0], x - 0.035, x + 0.035, -y1 - 0.25, -y0 + 0.25, h + 0.18, h + 0.33, m[1]); } break; }
    case 'arrimo': { const [x0, x1] = v.de != null || v.x0 != null ? faixaDe(pl, v, L) : [-1, L + 1], y = v.y != null ? v.y : -3, h = v.h || 1.2; caixa(B, q, v.pedra ? 'pedra' : c.base[0], x0, x1, -y, -y + 0.3, 0, h, v.cor || (v.pedra ? '#9a9084' : c.base[1])); deitada(B, q, 'terra', [[x0, -y], [x1, -y], [x1, 0], [x0, 0]], h, '#8f7a5f'); break; }
    case 'caixa_torre': { const cx = v.xm != null ? v.xm : (v.x != null ? v.x : 0.5) * L, cy = v.y != null ? v.y : 6, w = v.w || 3, z0 = pl.h + (v.sobe || 1.8), h = v.h || 2.6; for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) caixa(B, q, 'concreto', cx + sx * w * 0.38 - 0.15, cx + sx * w * 0.38 + 0.15, -(cy + sy * w * 0.38) - 0.15, -(cy + sy * w * 0.38) + 0.15, pl.h - 0.05, z0, '#bdb8ad'); caixa(B, q, c.parede[0], cx - w / 2, cx + w / 2, -(cy + w / 2), -(cy - w / 2), z0, z0 + h, c.parede[1]); caixa(B, q, 'concreto', cx - w / 2 - 0.1, cx + w / 2 + 0.1, -(cy + w / 2) - 0.1, -(cy - w / 2) + 0.1, z0 + h, z0 + h + 0.12, '#bdb8ad'); break; }
    default: } }

/* a maquete de gesso: só o formato (a parte 1 sozinha) */
export function maquete(B, casa, cores) { const pl = planejar(casa); desenharFormato(B, pl, Object.assign({}, GESSO, cores || {})); return pl; }
void Malha; void sorteador; void escolhe; void misturar; void meio;
