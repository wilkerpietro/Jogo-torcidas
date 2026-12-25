/* =========================================================
   O TELHADO DA CASA — parte 1 do passo a passo (o formato)

   Tudo na planta da casa: x da esquerda pra direita da fachada (vista da rua), y da fachada (0) pro fundo (+); z pra cima.
   Um telhado cobre um contorno (a parede de cima do andar) na altura h da parede. As formas (`forma`):

     duas           duas águas: a cumeeira 'paralela' à rua (a água cai pra rua) ou 'travessa' (o oitão pra rua)
     quatro         quatro águas (sem oitão), com os espigões
     tres           três águas: o oitão só no fundo ('travessa') ou só de um lado
     uma            uma água só, que cai pra `cai`: 'frente', 'fundo', 'esq' ou 'dir'
     piramide       quatro águas iguais até um ponto (o contorno quadrado)
     borboleta      as duas águas caem pro meio (a calha no centro)
     serra          o galpão de dentes: n águas em fila, com o vidro no degrau
     mansarda       a água de baixo bem em pé e a de cima baixa, em volta
     holandes       quatro águas com o oitãozinho em pé perto da cumeeira
     meio_quadril   duas águas com a ponta do oitão cortada por uma aguinha
     desencontrado  duas águas em alturas diferentes, com a faixa de janela no degrau
     arco           a abóbada (o ginásio, o galpão de arco)
     curvo          a chapa curva que cai pra um lado
     cone, cupula   as da torre e da igreja
     laje           a laje com a beirada (platibanda baixa)
     laje_aba       a laje que passa da parede (a aba de concreto da casa moderna)
     embutido       o telhado de amianto escondido atrás da platibanda, em volta toda
     terraco        a laje de andar, com o peitoril de 1 m
     laje_coberta   a laje com um telhado leve em cima de parte dela, nos pilaretes (a "cobertura")

   `caimento` em % (a cerâmica faz 30 a 35, o fibrocimento 10 a 15, o metal 5 a 10); `beiral` (m) além da parede e
   `beiral_oitao` nas pontas; `testeira` (m) da tábua da beira; `cumeeira_em` (0 a 1, da frente pro fundo) a cumeeira fora
   do meio; `telha` o material (muda a espessura, o caimento e a capa da cumeeira). Em cima dele: `chamine`, `claraboia`,
   `trapeira`, `lanternim`; `giro` (graus) quando o lote é torto em relação à rua. A casa em L (ou T) ganha um telhado por retângulo, que se encaixam onde se cruzam.
   ========================================================= */
import { area, cortar, deslocar, dentro, barra } from './nucleo.mjs';

export const TELHAS = {
  ceramica: { beiral: 0.5, caimento: 32, esp: 0.09, capa: 'telha' }, colonial: { beiral: 0.55, caimento: 32, esp: 0.1, capa: 'telha' }, romana: { beiral: 0.5, caimento: 35, esp: 0.08, capa: 'telha' }, portuguesa: { beiral: 0.5, caimento: 32, esp: 0.09, capa: 'telha' },
  concreto: { beiral: 0.45, caimento: 35, esp: 0.07, capa: 'telha' }, shingle: { beiral: 0.4, caimento: 45, esp: 0.05, capa: 'chapa' }, fibro: { beiral: 0.25, caimento: 12, esp: 0.05, capa: 'chapa' }, metal: { beiral: 0.2, caimento: 8, esp: 0.05, capa: 'chapa' },
  sanduiche: { beiral: 0.25, caimento: 8, esp: 0.1, capa: 'chapa' }, policarbonato: { beiral: 0.2, caimento: 8, esp: 0.03, capa: null }, vidro: { beiral: 0.15, caimento: 8, esp: 0.03, capa: null }, palha: { beiral: 0.6, caimento: 70, esp: 0.18, capa: 'telha' } };
const PLANAS = new Set(['laje', 'laje_aba', 'embutido', 'terraco', 'laje_coberta', 'nenhum']);
const bbox = p => { let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity; for (const q of p) { x0 = Math.min(x0, q[0]); x1 = Math.max(x1, q[0]); y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } return { x0, x1, y0, y1 }; };

/* ---- A CONTA: os pedaços planos do telhado, na planta ----
   `soltas`: os lados do retângulo que não encostam em outro telhado ('x0', 'x1', 'y0', 'y1'); os outros não ganham beiral. */
/* (`giro`, em graus: o lote torto em relação à rua — a frente da casa acompanha a calçada e o telhado acompanha o lote, como nas quadras
   enviesadas do Presidente Vargas. O telhado é planejado no quadro do lote e volta girado; as paredes sobem até ele. `paralela` e
   `travessa` contam do quadro do lote) */
export function planejarTelhado(pol, h, T = {}, o = {}) { if (!T.giro || PLANAS.has(T.forma)) return planejarReto(pol, h, T, o);
  const r = T.giro * Math.PI / 180, c = Math.cos(r), s = Math.sin(r), pro = p => [p[0] * c + p[1] * s, -p[0] * s + p[1] * c], volta = p => [p[0] * c - p[1] * s, p[0] * s + p[1] * c, ...p.slice(2)];
  const t = planejarReto(pol.map(pro), h, T, o); for (const pc of t.pecas) { const f = pc.f; pc.p = pc.p.map(volta); pc.g = volta(pc.g); pc.f = q => f(pro(q)); } for (const f of t.faces) f.pts = f.pts.map(volta);
  t.pol = pol; if (t.polB) t.polB = t.polB.map(volta); if (t.centro) t.centro = volta(t.centro); if (t.ts) { const X = t.X, S = t.S, ts = t.ts; t.X = q => X(pro(q)); t.S = q => S(pro(q)); t.ts = (a, b) => volta(ts(a, b)); } return t; }
function planejarReto(pol, h, T = {}, { eixo, soltas = ['x0', 'x1', 'y0', 'y1'], semBeiral = [] } = {}) {
  const forma = T.forma || 'duas', tl = TELHAS[T.telha] || TELHAS.ceramica, k = (T.caimento != null ? +T.caimento : tl.caimento) / 100, b = bbox(pol);
  const base = { pol, h, T, forma, tl, telha: T.telha || 'ceramica', pecas: [], faces: [], linhas: [], soltas };
  if (PLANAS.has(forma)) return Object.assign(base, { plano: true });
  const ex = forma === 'curvo' ? (T.cai === 'esq' || T.cai === 'dir' ? 'y' : 'x') : eixo || (T.cumeeira === 'paralela' ? 'x' : T.cumeeira === 'travessa' ? 'y' : (b.x1 - b.x0 >= b.y1 - b.y0 ? 'x' : 'y'));
  /* t: no rumo da cumeeira; s: atravessado a ela (na cumeeira paralela, s = y: a frente é o s0) */
  const S = ex === 'x' ? p => p[1] : p => p[0], X = ex === 'x' ? p => p[0] : p => p[1], ts = (t, s) => ex === 'x' ? [t, s] : [s, t];
  const [t0, t1, s0, s1] = ex === 'x' ? [b.x0, b.x1, b.y0, b.y1] : [b.y0, b.y1, b.x0, b.x1], [lt0, lt1, ls0, ls1] = ex === 'x' ? ['x0', 'x1', 'y0', 'y1'] : ['y0', 'y1', 'x0', 'x1'];
  const livre = l => soltas.includes(l), g = (dt, ds) => ex === 'x' ? [dt, ds] : [ds, dt];
  const H = k * (s1 - s0) / 2, beiral = T.beiral != null ? +T.beiral : tl.beiral, bOit = T.beiral_oitao != null ? +T.beiral_oitao : Math.min(beiral, 0.25);
  const comOitao = new Set({ duas: [lt0, lt1], tres: [T.oitao === 'frente' ? lt0 : lt1], uma: [], borboleta: [lt0, lt1], serra: [lt0, lt1], meio_quadril: [lt0, lt1], desencontrado: [lt0, lt1], arco: [lt0, lt1], curvo: [lt0, lt1] }[forma] || []);
  const passa = pol.map((p, i) => { const r = pol[(i + 1) % pol.length], hor = Math.abs(r[0] - p[0]) > Math.abs(r[1] - p[1]);
    const l = hor ? (Math.abs((p[1] + r[1]) / 2 - b.y0) < 0.3 ? 'y0' : Math.abs((p[1] + r[1]) / 2 - b.y1) < 0.3 ? 'y1' : null) : (Math.abs((p[0] + r[0]) / 2 - b.x0) < 0.3 ? 'x0' : Math.abs((p[0] + r[0]) / 2 - b.x1) < 0.3 ? 'x1' : null);
    if (l && (!livre(l) || semBeiral.includes(l))) return 0; return l && comOitao.has(l) ? bOit : beiral; });
  const polB = beiral || bOit ? (deslocar(pol, passa) || pol) : pol; base.polB = polB; base.eixo = ex;
  const peca = (f, gr, kk, p) => { if (p.length >= 3 && Math.abs(area(p)) > 0.02) base.pecas.push({ p, f, g: gr, k: kk }); };
  const pelos = (planos, modo) => planos.forEach((a, i) => { let p = polB; for (let j = 0; j < planos.length && p.length; j++) if (j !== i) p = cortar(p, q => modo === 'max' ? a.f(q) - planos[j].f(q) : planos[j].f(q) - a.f(q)); if (p.length) peca(a.f, a.g, a.k, p); });
  /* (a cumeeira fora do meio: a mesma altura, os dois caimentos diferentes) */
  const em = Math.max(0.12, Math.min(0.88, T.cumeeira_em != null ? +T.cumeeira_em : 0.5)), sr = s0 + (s1 - s0) * em, k0 = H / (sr - s0), k1 = H / (s1 - sr);
  const L0 = { f: q => h + k0 * (S(q) - s0), g: g(0, 1), k: k0 }, L1 = { f: q => h + k1 * (s1 - S(q)), g: g(0, -1), k: k1 };
  const E0 = kk => ({ f: q => h + kk * (X(q) - t0), g: g(1, 0), k: kk }), E1 = kk => ({ f: q => h + kk * (t1 - X(q)), g: g(-1, 0), k: kk });
  base.alto = h + H; base.sr = sr; base.t0 = t0; base.t1 = t1; base.s0 = s0; base.s1 = s1; base.X = X; base.S = S; base.ts = ts; base.L0 = L0; base.L1 = L1;
  if (forma === 'uma') { const cai = T.cai || 'frente';
    const F = { frente: { f: q => h + k * (q[1] - b.y0), g: [0, 1] }, fundo: { f: q => h + k * (b.y1 - q[1]), g: [0, -1] }, esq: { f: q => h + k * (q[0] - b.x0), g: [1, 0] }, dir: { f: q => h + k * (b.x1 - q[0]), g: [-1, 0] } }[['frente', 'fundo', 'esq', 'dir'].includes(cai) ? cai : 'frente'];
    peca(F.f, F.g, k, polB); base.alto = h + k * (cai === 'esq' || cai === 'dir' ? b.x1 - b.x0 : b.y1 - b.y0); return base; }
  /* (`vezes`: n telhados de duas águas em fila, encostados um no outro, com a calha entre eles — o ginásio do clube) */
  if (forma === 'duas' && T.vezes > 1) { const n = Math.round(T.vezes), w = (s1 - s0) / n, kk = k; for (let i = 0; i < n; i++) { const a = s0 + w * i, m2 = a + w / 2, z = a + w; let p = polB; if (i) p = cortar(p, q => S(q) - a); if (i < n - 1 && p.length) p = cortar(p, q => z - S(q)); if (!p.length) continue; peca(q => h + kk * (S(q) - a), g(0, 1), kk, cortar(p, q => m2 - S(q))); peca(q => h + kk * (z - S(q)), g(0, -1), kk, cortar(p, q => S(q) - m2)); } base.alto = h + kk * w / 2; return base; }
  if (forma === 'duas') { pelos([L0, L1], 'min'); return base; }
  if (forma === 'quatro' || forma === 'piramide') { const kt = forma === 'piramide' ? 2 * H / (t1 - t0) : k; pelos([L0, L1].concat(livre(lt0) ? [E0(kt)] : [], livre(lt1) ? [E1(kt)] : []), 'min'); return base; }
  if (forma === 'tres') { pelos([L0, L1, T.oitao === 'frente' ? E1(k) : E0(k)], 'min'); return base; }
  if (forma === 'meio_quadril') { const hc = H * (1 - (T.corte != null ? +T.corte : 0.45)); pelos([L0, L1, { f: q => h + hc + k * 1.4 * (X(q) - t0), g: g(1, 0), k: k * 1.4 }, { f: q => h + hc + k * 1.4 * (t1 - X(q)), g: g(-1, 0), k: k * 1.4 }], 'min'); return base; }
  if (forma === 'mansarda') { const ks = Math.tan((T.pe_graus || 65) * Math.PI / 180), hm = T.altura || 2.2, lado = [[q => S(q) - s0, g(0, 1)], [q => s1 - S(q), g(0, -1)], [q => X(q) - t0, g(1, 0)], [q => t1 - X(q), g(-1, 0)]], kb = Math.min(k, 0.3);
    pelos(lado.map(([d, gr]) => ({ f: q => h + ks * d(q), g: gr, k: ks })).concat(lado.map(([d, gr]) => ({ f: q => h + hm + kb * (d(q) - hm / ks), g: gr, k: kb }))), 'min'); base.alto = h + hm + kb * Math.min(t1 - t0, s1 - s0) / 2; return base; }
  if (forma === 'borboleta') { const sm = s0 + (s1 - s0) * em; pelos([{ f: q => h + k * (S(q) - sm), g: g(0, 1), k }, { f: q => h + k * (sm - S(q)), g: g(0, -1), k }], 'max'); base.alto = h + k * Math.max(s1 - sm, sm - s0); return base; }
  if (forma === 'holandes') { /* (as quatro águas nas pontas até q; dali a cumeeira segue, com o oitãozinho em pé) */
    const q = Math.min((s1 - s0) / 4, T.recuo_oitao || (s1 - s0) * 0.22), pon = [L0, L1, E0(k), E1(k)], meioP = cortar(cortar(polB, p => X(p) - (t0 + q)), p => (t1 - q) - X(p));
    for (const a of [L0, L1]) peca(a.f, a.g, a.k, cortar(meioP, p => (a === L0 ? L1 : L0).f(p) - a.f(p)));
    for (const [pt, e] of [[cortar(polB, p => (t0 + q) - X(p)), pon[2]], [cortar(polB, p => X(p) - (t1 - q)), pon[3]]]) for (const a of [L0, L1, e]) { let p = pt; for (const o of [L0, L1, e]) if (o !== a && p.length) p = cortar(p, z => o.f(z) - a.f(z)); if (p.length) peca(a.f, a.g, a.k, p); }
    const hq = h + k * q; for (const tt of [t0 + q, t1 - q]) base.faces.push({ m: 'parede', pts: [[...ts(tt, s0 + (hq - h) / k0), hq], [...ts(tt, s1 - (hq - h) / k1), hq], [...ts(tt, sr), h + H]] });
    return base; }
  if (forma === 'desencontrado') { /* (a água de baixo sobe até o meio; a outra passa por cima dela, com a janela no degrau) */
    const sm = s0 + (s1 - s0) * (T.cumeeira_em != null ? em : 0.45), deg = T.degrau || 0.7, alta = T.alta || 'fundo', zF = h + k * (sm - s0), zT = h + k * (s1 - sm);
    const zA = alta === 'fundo' ? zF : zT + deg, zB = alta === 'fundo' ? zF + deg : zT, kA = (zA - h) / (sm - s0), kB = (zB - h) / (s1 - sm), over = 0.35;
    const fA = q => h + kA * (S(q) - s0), fB = q => h + kB * (s1 - S(q));
    peca(fA, g(0, 1), kA, cortar(polB, p => sm + (alta === 'fundo' ? 0 : over) - S(p))); peca(fB, g(0, -1), kB, cortar(polB, p => S(p) - sm + (alta === 'fundo' ? over : 0)));
    const z0 = Math.min(zA, zB), z1 = Math.max(zA, zB); base.faces.push({ m: 'claraboia', pts: [[...ts(t0, sm), z0], [...ts(t1, sm), z0], [...ts(t1, sm), z1], [...ts(t0, sm), z1]] });
    base.alto = z1; base.semCapa = true; return base; }
  if (forma === 'serra') { const n = Math.max(2, Math.round(T.dentes || (s1 - s0) / 5)), w = (s1 - s0) / n, kk = (T.caimento != null ? +T.caimento : 45) / 100, H1 = kk * w * 0.82, inv = T.vidro === 'frente';
    for (let i = 0; i < n; i++) { const a = s0 + w * i, fim = a + w * 0.82, f = inv ? (q => h + H1 * (1 - (S(q) - a - w * 0.18) / (w * 0.82))) : (q => h + H1 * (S(q) - a) / (w * 0.82)), gg = inv ? g(0, -1) : g(0, 1);
      const lo = i ? a : -1e9, hi = i === n - 1 ? 1e9 : a + w;
      if (inv) { peca(f, gg, H1 / (w * 0.82), cortar(cortar(polB, p => S(p) - (a + w * 0.18)), p => hi - S(p))); peca(() => h, g(0, 1), 0, cortar(cortar(polB, p => S(p) - lo), p => a + w * 0.18 - S(p))); base.faces.push({ m: 'claraboia', pts: [[...ts(t0, a + w * 0.18), h], [...ts(t1, a + w * 0.18), h], [...ts(t1, a + w * 0.18), h + H1], [...ts(t0, a + w * 0.18), h + H1]] }); }
      else { peca(f, gg, H1 / (w * 0.82), cortar(cortar(polB, p => S(p) - lo), p => fim - S(p))); peca(() => h, g(0, 1), 0, cortar(cortar(polB, p => S(p) - fim), p => hi - S(p))); base.faces.push({ m: 'claraboia', pts: [[...ts(t0, fim), h], [...ts(t1, fim), h], [...ts(t1, fim), h + H1], [...ts(t0, fim), h + H1]] }); } }
    base.alto = h + H1; base.semCapa = true; return base; }
  if (forma === 'arco' || forma === 'curvo') { const n = 16, W = s1 - s0, fl = (T.flecha != null ? +T.flecha : forma === 'arco' ? W * 0.22 : W * 0.3), cai = T.cai || 'frente', R = (W * W / 4 + fl * fl) / (2 * fl), sm = (s0 + s1) / 2;
    const zArco = s => h + Math.sqrt(Math.max(0, R * R - (s - sm) * (s - sm))) - (R - fl), zCur = s => { const t = (s - s0) / W, u = cai === 'frente' || cai === 'esq' ? t : 1 - t; return h + fl * Math.sin(Math.PI / 2 * u); }, z = forma === 'arco' ? zArco : zCur;
    for (let i = 0; i < n; i++) { const a = s0 + W * i / n, c = s0 + W * (i + 1) / n, za = z(a), zc = z(c), kk = (zc - za) / (c - a), f = q => za + kk * (S(q) - a); let p = polB; if (i) p = cortar(p, q => S(q) - a); if (i < n - 1 && p.length) p = cortar(p, q => c - S(q)); if (p.length) peca(f, kk >= 0 ? g(0, 1) : g(0, -1), Math.abs(kk), p); }
    base.alto = h + fl; base.semCapa = true; return base; }
  if (forma === 'cone' || forma === 'cupula') { const cc = [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2], r = Math.min(b.x1 - b.x0, b.y1 - b.y0) / 2, Hc = T.altura != null ? +T.altura : forma === 'cone' ? r * (T.caimento != null ? k : 1.1) : r * 0.9; base.centro = cc; base.raio = r; base.Hc = Hc; base.alto = h + Hc; base.sobre = true; return base; }
  pelos([L0, L1], 'min'); return base; }

/* ---- OS TELHADOS DE UM ANDAR: um por retângulo da planta, quando ela é em L ou T ---- */
export function retangulosDaPlanta(pol) { const xs = [...new Set(pol.map(p => +p[0].toFixed(2)))].sort((a, b) => a - b), ys = [...new Set(pol.map(p => +p[1].toFixed(2)))].sort((a, b) => a - b), A = Math.abs(area(pol));
  if (xs.length < 2 || ys.length < 2 || xs.length > 12 || ys.length > 12) return null;
  const nx = xs.length - 1, ny = ys.length - 1, C = []; let cheio = 0;
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const d = dentro(pol, (xs[i] + xs[i + 1]) / 2, (ys[j] + ys[j + 1]) / 2); C.push(d); if (d) cheio += (xs[i + 1] - xs[i]) * (ys[j + 1] - ys[j]); }
  if (cheio > A * 1.06 || cheio < A * 0.94) return null;                                     /* (a planta não é de ângulos retos) */
  const ok = (i, j) => C[i * ny + j], coberto = new Uint8Array(nx * ny), out = [];
  for (let volta = 0; volta < 4; volta++) { let m = null;
    for (let i0 = 0; i0 < nx; i0++) for (let j0 = 0; j0 < ny; j0++) for (let i1 = i0; i1 < nx; i1++) { for (let j1 = j0; j1 < ny; j1++) { let bom = true, novo = 0;
          for (let i = i0; i <= i1 && bom; i++) for (let j = j0; j <= j1; j++) { if (!ok(i, j)) { bom = false; break; } if (!coberto[i * ny + j]) novo += (xs[i + 1] - xs[i]) * (ys[j + 1] - ys[j]); }
          if (!bom) break; const a = (xs[i1 + 1] - xs[i0]) * (ys[j1 + 1] - ys[j0]); if (novo > 0.02 && (!m || novo > m.novo + 1e-6 || (Math.abs(novo - m.novo) < 1e-6 && a > m.a))) m = { novo, a, i0, i1, j0, j1 }; } }
    if (!m || (volta && m.novo < A * 0.04)) break;
    for (let i = m.i0; i <= m.i1; i++) for (let j = m.j0; j <= m.j1; j++) coberto[i * ny + j] = 1;
    out.push({ x0: xs[m.i0], x1: xs[m.i1 + 1], y0: ys[m.j0], y1: ys[m.j1 + 1] }); if ([...coberto].every((c, q) => c || !C[q])) break; }
  return out.length ? out : null; }
/* `semBeiral`: os lados com a platibanda na frente (o beiral passaria por ela) */
export function telhadosDoAndar(pol, h, T = {}, semBeiral = []) {
  if (PLANAS.has(T.forma) || T.forma === 'cone' || T.forma === 'cupula' || T.inteiro || T.giro) return [planejarTelhado(pol, h, T, { semBeiral })];
  const R = pol.length > 4 ? retangulosDaPlanta(pol) : null;
  if (!R || R.length < 2) return [planejarTelhado(pol, h, T, { semBeiral })];
  const ret = r => [[r.x0, r.y0], [r.x1, r.y0], [r.x1, r.y1], [r.x0, r.y1]], P = R[0], larg = P.x1 - P.x0, prof = P.y1 - P.y0;
  const eP = T.cumeeira === 'paralela' ? 'x' : T.cumeeira === 'travessa' ? 'y' : larg >= prof ? 'x' : 'y', minY = Math.min(...R.map(r => r.y0)), sb = r => semBeiral.filter(l => l !== 'y0' || r.y0 < minY + 0.05), out = [planejarTelhado(ret(P), h, T, { eixo: eP, semBeiral: sb(P) })];
  for (const r0 of R.slice(1)) { const r = Object.assign({}, r0), soltas = new Set(['x0', 'x1', 'y0', 'y1']);
    /* (a ala entra no telhado do corpo até a cumeeira dele, e corre pra fora) */
    const dy = r.y0 < P.y0 ? 'y1' : r.y1 > P.y1 ? 'y0' : null, dx = r.x0 < P.x0 ? 'x1' : r.x1 > P.x1 ? 'x0' : null;
    let e; if (dy && (r.y1 - r.y0 >= r.x1 - r.x0 || !dx)) { e = 'y'; const mm = (P.y0 + P.y1) / 2; if (dy === 'y1') r.y1 = Math.min(r.y1, mm); else r.y0 = Math.max(r.y0, mm); soltas.delete(dy); }
    else if (dx) { e = 'x'; const mm = (P.x0 + P.x1) / 2; if (dx === 'x1') r.x1 = Math.min(r.x1, mm); else r.x0 = Math.max(r.x0, mm); soltas.delete(dx); }
    else e = r.x1 - r.x0 >= r.y1 - r.y0 ? 'x' : 'y';
    if (r.x1 - r.x0 < 0.5 || r.y1 - r.y0 < 0.5) continue;
    out.push(planejarTelhado(ret(r), h, Object.assign({}, T, T.forma === 'uma' ? {} : {}), { eixo: e, soltas: [...soltas], semBeiral: sb(r) })); }
  return out; }

/* ---- O ALTO DA PAREDE: o perfil [x, z] de cima da parede de a a b (na planta), pelos telhados em cima dela ---- */
export function perfilDaParede(telhados, a, b, h) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.02) return [[0, h], [L, h]];
  const tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L, nx = -ty, ny = tx, em = x => [a[0] + tx * x + nx * 0.012, a[1] + ty * x + ny * 0.012];   /* (1,2 cm pra dentro: a planta é anti-horária) */
  const pecas = telhados.filter(t => !t.plano && !t.sobre).flatMap(t => t.pecas); if (!pecas.length) return [[0, h], [L, h]];
  const xs = [0, L], p0 = em(0), p1 = em(L);
  for (const pc of pecas) for (let i = 0; i < pc.p.length; i++) { const c = pc.p[i], d = pc.p[(i + 1) % pc.p.length], ex = d[0] - c[0], ey = d[1] - c[1], fx = p1[0] - p0[0], fy = p1[1] - p0[1], den = fx * ey - fy * ex; if (Math.abs(den) < 1e-9) continue;
    const t = ((c[0] - p0[0]) * ey - (c[1] - p0[1]) * ex) / den, u = ((c[0] - p0[0]) * fy - (c[1] - p0[1]) * fx) / den; if (t > 0 && t < 1 && u >= -1e-6 && u <= 1 + 1e-6) xs.push(t * L); }
  xs.sort((p, q) => p - q); const out = [], z = (pc, x) => { const q = [a[0] + tx * x, a[1] + ty * x]; return pc.f(q); };
  for (let i = 0; i < xs.length - 1; i++) { const x0 = xs[i], x1 = xs[i + 1]; if (x1 - x0 < 1e-4) continue; const m = em((x0 + x1) / 2), cob = pecas.filter(pc => dentro(pc.p, m[0], m[1]));
    let z0 = h, z1 = h; if (cob.length) { let mel = -Infinity; for (const pc of cob) { const zm = z(pc, (x0 + x1) / 2); if (zm > mel) { mel = zm; z0 = z(pc, x0); z1 = z(pc, x1); } } z0 = Math.max(h, z0); z1 = Math.max(h, z1); }
    out.push([x0, z0], [x1, z1]); }
  const lim = []; for (const p of out) { const q = lim[lim.length - 1]; if (q && Math.abs(q[0] - p[0]) < 1e-4 && Math.abs(q[1] - p[1]) < 1e-3) continue; lim.push(p); }
  const fim = lim.filter((p, i) => { const q = lim[i - 1], r = lim[i + 1]; if (!q || !r || Math.abs(r[0] - q[0]) < 1e-6) return true; return Math.abs(q[1] + (r[1] - q[1]) * (p[0] - q[0]) / (r[0] - q[0]) - p[1]) > 1e-3 || Math.abs(p[0] - q[0]) < 1e-4; });
  return fim.length >= 2 ? fim : [[0, h], [L, h]]; }

/* ---- O DESENHO ---- */
const naBorda = (pol, p, r) => { const mx = (p[0] + r[0]) / 2, my = (p[1] + r[1]) / 2; for (let i = 0; i < pol.length; i++) { const a = pol[i], b = pol[(i + 1) % pol.length], dx = b[0] - a[0], dy = b[1] - a[1], q = dx * dx + dy * dy || 1e-9, t = Math.max(0, Math.min(1, ((mx - a[0]) * dx + (my - a[1]) * dy) / q)); if (Math.hypot(mx - a[0] - dx * t, my - a[1] - dy * t) < 0.015) return i; } return -1; };
/* `c`: as cores e os materiais: { telha: [material, cor], capa, forro, testeira, parede, laje, borda, vidro } */
export function desenharTelhado(B, q, t, c) { const P = (x, y, z) => q.P(x, -y, z), T = t.T;
  if (t.plano) { desenharPlano(B, q, t, c); return; }
  if (t.sobre) { desenharTorre(B, q, t, c); return; }
  const e = t.tl.esp, tes = T.testeira != null ? +T.testeira : (t.tl.capa === 'telha' ? 0.16 : 0.12), [mT, cT] = c.telha;
  for (const pc of t.pecas) { const sl = Math.sqrt(1 + pc.k * pc.k), [gx, gy] = pc.g;
    B.plano(mT, pc.p, null, (x, y) => P(x, y, pc.f([x, y]) + e), cT, (x, y) => [x * gy - y * gx, (x * gx + y * gy) * sl]);
    B.plano(c.forro[0], pc.p, null, (x, y) => P(x, y, pc.f([x, y]) - 0.01), c.forro[1]);
    for (let i = 0; i < pc.p.length; i++) { const a = pc.p[i], b = pc.p[(i + 1) % pc.p.length], za = pc.f(a), zb = pc.f(b), iB = naBorda(t.polB, a, b);
      if (iB >= 0) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); B.quad(c.testeira[0], P(a[0], a[1], za - tes + e), P(b[0], b[1], zb - tes + e), P(b[0], b[1], zb + e), P(a[0], a[1], za + e), c.testeira[1], [0, 0], [L, 0], [L, tes], [0, tes]); } } }
  /* as capas da cumeeira e dos espigões (e a calha da borboleta): onde dois pedaços se encontram */
  if (!t.semCapa && t.tl.capa) { const cap = c.capa || c.telha, w = t.tl.capa === 'telha' ? 0.24 : 0.32, hh = t.tl.capa === 'telha' ? 0.1 : 0.05, usadas = new Set();
    for (let i = 0; i < t.pecas.length; i++) for (let j = i + 1; j < t.pecas.length; j++) { const A = t.pecas[i], C = t.pecas[j];
        for (let m = 0; m < A.p.length; m++) { const a = A.p[m], b = A.p[(m + 1) % A.p.length]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) < 0.15 || naBorda(t.polB, a, b) >= 0) continue; const id = i + ':' + m; if (usadas.has(id)) continue;
          const toca = C.p.some((p, n) => { const r = C.p[(n + 1) % C.p.length]; return (Math.hypot(p[0] - b[0], p[1] - b[1]) < 0.02 && Math.hypot(r[0] - a[0], r[1] - a[1]) < 0.02); }); if (!toca || Math.abs(A.f(a) - C.f(a)) > 0.02) continue; usadas.add(id);
          const g = t.forma === 'borboleta' ? [c.calha || ['metal', '#8d9296']][0] : cap; barra(B, g[0], P(a[0], a[1], A.f(a) + e + (t.forma === 'borboleta' ? 0.005 : hh / 3)), P(b[0], b[1], A.f(b) + e + (t.forma === 'borboleta' ? 0.005 : hh / 3)), w, g[1], hh); } } }
  for (const f of t.faces) { const m = f.m === 'claraboia' ? c.vidro : c.parede; B.leque(m[0], f.pts.map(p => P(p[0], p[1], p[2])), m[1], f.pts.map((p, i) => [i ? Math.hypot(p[0] - f.pts[0][0], p[1] - f.pts[0][1]) : 0, p[2]]));
    if (f.m === 'claraboia') { const a = f.pts[0], b = f.pts[1], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.2)); for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, y = a[1] + (b[1] - a[1]) * i / n; barra(B, c.esquadria[0], P(x, y, a[2]), P(x, y, f.pts[2][2]), 0.06, c.esquadria[1]); } } }
  calhas(B, q, t, c); emCima(B, q, t, c); }
/* a calha na beira das águas (`calha: true`) */
function calhas(B, q, t, c) { if (!t.T.calha) return; const P = (x, y, z) => q.P(x, -y, z), g = c.calha || ['metal', '#d9dadb'];
  for (const pc of t.pecas) for (let i = 0; i < pc.p.length; i++) { const a = pc.p[i], b = pc.p[(i + 1) % pc.p.length]; if (naBorda(t.polB, a, b) < 0 || Math.abs(pc.f(a) - pc.f(b)) > 0.05) continue;
    if ((pc.f(a) + pc.f(b)) / 2 > t.h + 0.05) continue; const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / L * 0.07, ny = -(b[0] - a[0]) / L * 0.07;
    barra(B, g[0], P(a[0] + nx, a[1] + ny, pc.f(a)), P(b[0] + nx, b[1] + ny, pc.f(b)), 0.13, g[1], 0.11); } }
/* o que vai em cima da água: a chaminé, a claraboia, a trapeira, o lanternim */
function emCima(B, q, t, c) { const T = t.T, P = (x, y, z) => q.P(x, -y, z), e = t.tl.esp, pecaEm = p => { let m = null; for (const pc of t.pecas) if (dentro(pc.p, p[0], p[1])) { const z = pc.f(p); if (!m || z > m.z) m = { z, pc }; } return m; };
  const { x0, x1, y0, y1 } = bbox(t.pol), W = x1 - x0, D = y1 - y0;
  const caixaPl = (m, cor, xa, xb, ya, yb, za, zb) => { const V = [[xa, ya], [xb, ya], [xb, yb], [xa, yb]]; for (let i = 0; i < 4; i++) { const a = V[i], b = V[(i + 1) % 4]; B.quad(m, P(a[0], a[1], za), P(b[0], b[1], za), P(b[0], b[1], zb), P(a[0], a[1], zb), cor, [0, za], [Math.hypot(b[0] - a[0], b[1] - a[1]), za], [Math.hypot(b[0] - a[0], b[1] - a[1]), zb], [0, zb]); } B.quad(m, P(xa, ya, zb), P(xb, ya, zb), P(xb, yb, zb), P(xa, yb, zb), cor); };
  /* a chaminé: { x (0 a 1), y (0 da frente a 1 do fundo), w, h (acima do telhado), forma: 'simples' | 'chapeu' | 'dupla' } */
  for (const ch of [].concat(T.chamine || [])) { if (!ch) continue; const o = ch === true ? {} : ch, x = x0 + W * (o.x != null ? o.x : 0.25), y = y0 + D * (o.y != null ? o.y : 0.45), w = o.w || 0.6, r = pecaEm([x, y]), zb = r ? r.z : t.h, zt = zb + (o.h || 1.0), cc = c.chamine || c.parede, dp = o.forma === 'dupla' ? w * 1.7 : w;
    caixaPl(cc[0], o.cor || cc[1], x - w / 2, x + w / 2, y - dp / 2, y + dp / 2, zb - 0.8, zt); caixaPl('concreto', '#b9b2a7', x - w / 2 - 0.06, x + w / 2 + 0.06, y - dp / 2 - 0.06, y + dp / 2 + 0.06, zt, zt + 0.08);
    if (o.forma === 'chapeu') { for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) barra(B, 'metal', P(x + sx * w * 0.4, y + sy * dp * 0.4, zt), P(x + sx * w * 0.4, y + sy * dp * 0.4, zt + 0.3), 0.05, '#7d8184'); caixaPl('metal', '#7d8184', x - w / 2 - 0.1, x + w / 2 + 0.1, y - dp / 2 - 0.1, y + dp / 2 + 0.1, zt + 0.3, zt + 0.36); }
    else for (const dy of o.forma === 'dupla' ? [-dp / 4, dp / 4] : [0]) caixaPl('ceramica_lisa', '#a5583e', x - w * 0.22, x + w * 0.22, y + dy - w * 0.22, y + dy + w * 0.22, zt + 0.08, zt + 0.3); }
  /* a claraboia: { n, w, l, y } na água da frente (ou `fundo: true`), rente à telha */
  if (T.claraboia) { const o = T.claraboia === true ? {} : T.claraboia, n = o.n || 1, w = o.w || 0.8, l = o.l || 1.2, fy = o.y != null ? o.y : 0.28;
    for (let i = 0; i < n; i++) { const x = x0 + W * (n === 1 ? (o.x != null ? o.x : 0.5) : (i + 0.5) / n), y = y0 + D * (o.fundo ? 1 - fy : fy), r = pecaEm([x, y]); if (!r) continue; const f = r.pc.f, z = (a, b) => f([a, b]) + e + 0.05, cx = [x - w / 2, x + w / 2], cy = [y - l / 2, y + l / 2];
      B.quad(c.vidro[0], P(cx[0], cy[0], z(cx[0], cy[0])), P(cx[1], cy[0], z(cx[1], cy[0])), P(cx[1], cy[1], z(cx[1], cy[1])), P(cx[0], cy[1], z(cx[0], cy[1])), '#c7d6dc'); for (const [a, b] of [[[cx[0], cy[0]], [cx[1], cy[0]]], [[cx[1], cy[0]], [cx[1], cy[1]]], [[cx[1], cy[1]], [cx[0], cy[1]]], [[cx[0], cy[1]], [cx[0], cy[0]]]]) barra(B, c.esquadria[0], P(a[0], a[1], z(...a)), P(b[0], b[1], z(...b)), 0.08, c.esquadria[1]); } }
  /* a trapeira (a janela que sai do telhado): { n, w, h, forma: 'duas' | 'uma' | 'arco' | 'plana', y } na água da frente */
  if (T.trapeira && t.L0) { const o = T.trapeira === true ? {} : T.trapeira, n = o.n || 1, w = o.w || 1.5, hd = o.h || 1.1, k = t.L0.k, sd = t.s0 + (t.sr - t.s0) * (o.y != null ? o.y : 0.3), fz = s => t.h + k * (s - t.s0) + e, forma = o.forma || 'duas', hr = forma === 'plana' ? 0.05 : forma === 'uma' ? hd * 0.35 : w * 0.3;
    for (let i = 0; i < n; i++) { const tt = t.t0 + (t.t1 - t.t0) * (n === 1 ? (o.x != null ? o.x : 0.5) : (i + 0.5) / n), z0 = fz(sd), zP = z0 + hd, zR = zP + hr, sB = t.s0 + (zR - e - t.h) / k, sP = t.s0 + (zP - e - t.h) / k, V = (a, s, z) => P(...t.ts(a, s), z), par = c.parede;
      const frente = forma === 'arco' ? [[tt - w / 2, z0], [tt + w / 2, z0], ...Array.from({ length: 9 }, (_, j) => [tt + (w / 2) * Math.cos(Math.PI * j / 8), zP + hr * Math.sin(Math.PI * j / 8)])] : forma === 'duas' ? [[tt - w / 2, z0], [tt + w / 2, z0], [tt + w / 2, zP], [tt, zR], [tt - w / 2, zP]] : forma === 'uma' ? [[tt - w / 2, z0], [tt + w / 2, z0], [tt + w / 2, zR], [tt - w / 2, zR]] : [[tt - w / 2, z0], [tt + w / 2, z0], [tt + w / 2, zR], [tt - w / 2, zR]];
      B.leque(par[0], frente.map(p => V(p[0], sd, p[1])), par[1], frente); B.quad('vidro', V(tt - w * 0.32, sd - 0.03, z0 + 0.2), V(tt + w * 0.32, sd - 0.03, z0 + 0.2), V(tt + w * 0.32, sd - 0.03, zP - 0.12), V(tt - w * 0.32, sd - 0.03, zP - 0.12), '#54636e'); for (const a of [-0.34, 0, 0.34]) barra(B, c.esquadria[0], V(tt + w * a, sd - 0.05, z0 + 0.18), V(tt + w * a, sd - 0.05, zP - 0.1), 0.06, c.esquadria[1]);
      const zL = forma === 'duas' || forma === 'arco' ? zP : zR, sL = forma === 'duas' || forma === 'arco' ? sP : sB; for (const sg of [-1, 1]) B.tri(par[0], V(tt + sg * w / 2, sd, z0), V(tt + sg * w / 2, sd, zL), V(tt + sg * w / 2, sL, zL), par[1], [0, z0], [0, zL], [sL - sd, zL]);
      const te = c.telha, bo = 0.18, topo = frente.slice(2); for (let j = 0; j < topo.length - 1; j++) { const [a, za] = topo[j], [b, zb] = topo[j + 1], sa = t.s0 + (za - e - t.h) / k, sb = t.s0 + (zb - e - t.h) / k; B.quad(te[0], V(a, sd - bo, za + 0.06), V(b, sd - bo, zb + 0.06), V(b, sb, zb + 0.06), V(a, sa, za + 0.06), te[1], [0, 0], [Math.hypot(b - a, zb - za), 0], [Math.hypot(b - a, zb - za), sb - sd], [0, sa - sd]); } } }
  /* o lanternim do galpão: a tampa em cima da cumeeira, com a veneziana dos lados: { w, h, folga (nas pontas) } */
  if (T.lanternim) { const o = T.lanternim === true ? {} : T.lanternim, w = o.w || 1.4, hl = o.h || 0.6, fg = o.folga != null ? o.folga : 1, z0 = t.h + (t.L0.k * (t.sr - t.s0)) + e - 0.12, V = (a, s, z) => P(...t.ts(a, s), z), a0 = t.t0 + fg, a1 = t.t1 - fg;
    for (const sg of [-1, 1]) { const s = t.sr + sg * w / 2; B.quad(c.esquadria[0], V(a0, s, z0), V(a1, s, z0), V(a1, s, z0 + hl), V(a0, s, z0 + hl), '#6d7174', [0, 0], [a1 - a0, 0], [a1 - a0, hl], [0, hl]); B.quad(c.telha[0], V(a0 - 0.2, t.sr, z0 + hl + 0.2), V(a1 + 0.2, t.sr, z0 + hl + 0.2), V(a1 + 0.2, t.sr + sg * (w / 2 + 0.3), z0 + hl), V(a0 - 0.2, t.sr + sg * (w / 2 + 0.3), z0 + hl), c.telha[1], [0, 0], [a1 - a0, 0], [a1 - a0, 1], [0, 1]); }
    for (const a of [a0, a1]) B.leque(c.parede[0], [V(a, t.sr - w / 2, z0), V(a, t.sr + w / 2, z0), V(a, t.sr + w / 2, z0 + hl), V(a, t.sr, z0 + hl + 0.2), V(a, t.sr - w / 2, z0 + hl)], c.parede[1]); } }

/* ---- OS PLANOS ---- */
const parapeito = (B, q, pol, z0, h, esp, c, capa) => { const P = (x, y, z) => q.P(x, -y, z), dentroP = deslocar(pol, -esp) || pol, fora = deslocar(pol, 0.03) || pol, dent2 = deslocar(pol, -esp - 0.03) || dentroP;
  for (let i = 0; i < pol.length; i++) { const j = (i + 1) % pol.length, a = pol[i], b = pol[j], ai = dentroP[i], bi = dentroP[j], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    B.quad(c[0], P(a[0], a[1], z0), P(b[0], b[1], z0), P(b[0], b[1], z0 + h), P(a[0], a[1], z0 + h), c[1], [0, z0], [L, z0], [L, z0 + h], [0, z0 + h]);
    B.quad(c[0], P(bi[0], bi[1], z0), P(ai[0], ai[1], z0), P(ai[0], ai[1], z0 + h), P(bi[0], bi[1], z0 + h), c[1], [0, z0], [L, z0], [L, z0 + h], [0, z0 + h]);
    const fa = fora[i], fb = fora[j], da = dent2[i], db = dent2[j]; B.quad(capa[0], P(fa[0], fa[1], z0 + h + 0.03), P(fb[0], fb[1], z0 + h + 0.03), P(db[0], db[1], z0 + h + 0.03), P(da[0], da[1], z0 + h + 0.03), capa[1], [0, 0], [L, 0], [L, esp], [0, esp]);
    B.quad(capa[0], P(fa[0], fa[1], z0 + h - 0.02), P(fb[0], fb[1], z0 + h - 0.02), P(fb[0], fb[1], z0 + h + 0.03), P(fa[0], fa[1], z0 + h + 0.03), capa[1]); } };
function desenharPlano(B, q, t, c) { const { pol, h, T, forma } = t, P = (x, y, z) => q.P(x, -y, z), laje = (p, z, m = c.laje) => B.plano(m[0], p, null, (x, y) => P(x, y, z), m[1]);
  const capa = c.rufo || ['concreto', '#cfcac0'];
  if (forma === 'nenhum') { laje(pol, h + 0.01); return; }
  if (forma === 'laje_aba') { const bb = T.beiral != null ? +T.beiral : 0.6, esp = T.esp || 0.16, p2 = deslocar(pol, bb) || pol; laje(p2, h + esp); laje(p2, h - 0.005, c.forro);
    for (let i = 0; i < p2.length; i++) { const a = p2[i], b = p2[(i + 1) % p2.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); B.quad(c.borda[0], P(a[0], a[1], h - 0.005), P(b[0], b[1], h - 0.005), P(b[0], b[1], h + esp), P(a[0], a[1], h + esp), c.borda[1], [0, 0], [L, 0], [L, esp], [0, esp]); } return; }
  const pb = T.platibanda && T.platibanda.h ? +T.platibanda.h : (T.peitoril != null ? +T.peitoril : forma === 'laje' || forma === 'laje_coberta' ? 0.35 : forma === 'terraco' ? 1.05 : 0.9);
  if (forma === 'embutido') { const dentroP = deslocar(pol, -0.16) || pol, bb = bbox(dentroP), tl = Object.assign({ forma: 'uma', telha: 'fibro', caimento: 7, beiral: 0, cai: 'fundo' }, T.dentro || {}), t2 = planejarTelhado(dentroP, h + 0.08, tl); const alto = t2.alto - h; const pp = Math.max(pb, alto + 0.25);
    laje(pol, h + 0.02); desenharTelhado(B, q, t2, Object.assign({}, c, { telha: c.telhaDentro || c.telha, testeira: c.laje })); parapeito(B, q, pol, h, pp, 0.15, c.parede, capa); void bb; return; }
  laje(pol, h + 0.02);
  if (pb > 0.02 && T.guarda !== false) { if (forma === 'terraco' && T.guarda && T.guarda !== 'alvenaria') { t.guardaDoTerraco = { pol, z: h, tipo: T.guarda, h: pb }; parapeito(B, q, pol, h, 0.18, 0.15, c.parede, capa); } else parapeito(B, q, pol, h, pb, 0.15, c.parede, capa); }
  if (forma === 'laje_coberta') { const b = bbox(pol), o = T.cobertura || {}, x0 = b.x0 + (b.x1 - b.x0) * (o.de != null ? o.de : 0.05), x1 = b.x0 + (b.x1 - b.x0) * (o.ate != null ? o.ate : 0.95), y0 = b.y0 + (b.y1 - b.y0) * (o.y0 != null ? o.y0 : 0.35), y1 = b.y0 + (b.y1 - b.y0) * (o.y1 != null ? o.y1 : 0.98), z0 = h + (o.h || 2.3);
    const r = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], t2 = planejarTelhado(r, z0, Object.assign({ forma: 'uma', telha: 'fibro', caimento: 10, beiral: 0.35, cai: 'fundo' }, o.telhado || {})); desenharTelhado(B, q, t2, Object.assign({}, c, { telha: c.telhaDentro || c.telha }));
    const nx = Math.max(1, Math.round((x1 - x0) / 3.2)), ny = Math.max(1, Math.round((y1 - y0) / 3.2)); for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) { if (i && j && i < nx && j < ny) continue; const x = x0 + (x1 - x0) * i / nx, y = y0 + (y1 - y0) * j / ny, zt = Math.max(...t2.pecas.map(pc => dentro(pc.p, x, y) ? pc.f([x, y]) : -1e9)); barra(B, o.poste === 'madeira' ? 'madeira' : 'concreto', P(x, y, h), P(x, y, zt), o.poste === 'madeira' ? 0.12 : 0.15, o.poste === 'madeira' ? '#7a5b3f' : '#b3ada2'); }
    if (o.paredes) for (let i = 0; i < 4; i++) { const a = r[i], b2 = r[(i + 1) % 4]; if (i === 0) continue; const L = Math.hypot(b2[0] - a[0], b2[1] - a[1]); B.quad(c.parede[0], P(a[0], a[1], h), P(b2[0], b2[1], h), P(b2[0], b2[1], h + 1.1), P(a[0], a[1], h + 1.1), c.parede[1], [0, 0], [L, 0], [L, 1.1], [0, 1.1]); } } }
/* o cone e a cúpula da torre */
function desenharTorre(B, q, t, c) { const P = (x, y, z) => q.P(x, -y, z), [cx, cy] = t.centro, be = t.T.beiral != null ? +t.T.beiral : 0.35, p = deslocar(t.pol, be) || t.pol, z0 = t.h - (t.forma === 'cone' ? be * t.Hc / t.raio : 0), [mT, cT] = c.telha, N = p.length;
  const M = t.forma === 'cone' ? 1 : 6, anelK = k => { const a = Math.PI / 2 * k / M, r = t.forma === 'cone' ? 1 - k : Math.cos(a), z = t.forma === 'cone' ? z0 + (t.h + t.Hc - z0) * k : z0 + t.Hc * Math.sin(a); return p.map(v => [cx + (v[0] - cx) * r, cy + (v[1] - cy) * r, z]); };
  let s = 0; for (let i = 0; i < N; i++) { const L = Math.hypot(p[(i + 1) % N][0] - p[i][0], p[(i + 1) % N][1] - p[i][1]); for (let k = 0; k < M; k++) { const A = anelK(k), C = anelK(k + 1), j = (i + 1) % N, h0 = Math.hypot(A[i][0] - C[i][0], A[i][1] - C[i][1], A[i][2] - C[i][2]); B.quad(mT, P(...A[i]), P(...A[j]), P(...C[j]), P(...C[i]), cT, [s, k * h0], [s + L, k * h0], [s + L, (k + 1) * h0], [s, (k + 1) * h0]); } s += L; }
  B.plano(c.forro[0], p, null, (x, y) => P(x, y, z0 - 0.01), c.forro[1]);
  for (let i = 0; i < N; i++) { const a = p[i], b = p[(i + 1) % N]; B.quad(c.testeira[0], P(a[0], a[1], z0 - 0.12), P(b[0], b[1], z0 - 0.12), P(b[0], b[1], z0 + 0.03), P(a[0], a[1], z0 + 0.03), c.testeira[1]); }
  if (t.forma === 'cone') barra(B, 'metal', P(cx, cy, t.h + t.Hc - 0.05), P(cx, cy, t.h + t.Hc + 0.35), 0.08, '#8a8f93'); }
