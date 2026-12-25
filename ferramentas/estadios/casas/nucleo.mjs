/* =========================================================
   O NÚCLEO DAS CASAS — a conta de geometria que todas as partes usam

   (25/12/2026; o dono: "o formato antigo das casas dos modelos antigos do estádio e do mapa 3d que existia devem ser
   descartados pra serem refeitos do zero com o passo a passo que citei acima" — primeiro o formato das casas, depois as
   cores, depois as janelas, depois a vegetação na frente, depois o acabamento, a calçada e os itens da calçada.)

   Os módulos desta pasta, na ordem do passo a passo:
     formato.mjs    1. o formato: a planta da casa, os andares, os volumes, os telhados (telhado.mjs)
     cores.mjs      2. as cores e os materiais (com as texturas CC0)
     janelas.mjs    3. as janelas e as portas, no vão da parede
     verde.mjs      4. a vegetação na frente
     acabamento.mjs 5. os muros, as grades, os portões, os detalhes
     chao.mjs       6. a rua e a calçada, trecho por trecho (o meio-fio, o desenho da pedra, a pintura do asfalto)
     rua.mjs        7. os itens da calçada (postes, bueiros, tampas, placas...)
     casa.mjs       junta tudo; modelos.mjs, as casas inventadas dos lotes; cardapio.mjs, a lista de tudo

   Aqui: o contorno no chão (u, v, em metros do quadro da ficha), o quadro da parede (x da esquerda pra direita de quem
   olha de fora, d pra fora, z pra cima) e a malha, um pedaço por material, com a cor no vértice e a textura em metros.
   No three: X = u, Y = altura, Z = −v.
   ========================================================= */
let THREE = null;
export const usar = t => { THREE = t; };
export const RAD = Math.PI / 180;

/* ---- O CONTORNO NO CHÃO ---- */
export const dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
export const anel = pts => { const a = pts.map(q => [q[0], q[1]]); if (a.length > 2 && dist(a[0], a[a.length - 1]) < 1e-6) a.pop(); return a; };
export const area = pts => { let s = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; s += a[0] * b[1] - b[0] * a[1]; } return s / 2; };
export const antiHorario = pts => { const a = anel(pts); return area(a) < 0 ? a.reverse() : a; };
export const meio = pts => { const A = area(pts); if (Math.abs(A) < 1e-9) { let x = 0, y = 0; for (const p of pts) { x += p[0]; y += p[1]; } return [x / pts.length, y / pts.length]; }
  let x = 0, y = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], k = a[0] * b[1] - b[0] * a[1]; x += (a[0] + b[0]) * k; y += (a[1] + b[1]) * k; }
  return [x / (6 * A), y / (6 * A)]; };
export const dentro = (pts, u, v) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1]; if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) c = !c; } return c; };
/* o pedaço onde f >= 0 (um semiplano; f linear), Sutherland–Hodgman */
export function cortar(pts, f) { const out = [];
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], fa = f(a), fb = f(b);
    if (fa >= 0) out.push(a); if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }
  const limpo = out.filter((p, i) => dist(p, out[(i + 1) % out.length]) > 1e-5); return limpo.length >= 3 && Math.abs(area(limpo)) > 1e-4 ? limpo : []; }
/* o contorno anti-horário andado `d` metros pra fora (d < 0: pra dentro), parede por parede (`d` pode ser uma lista, um valor
   por parede); null se o contorno some */
export function deslocar(pts, d) { const N = pts.length, de = i => Array.isArray(d) ? d[i] : d, L = [];
  for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N], c = dist(a, b) || 1e-9, tx = (b[0] - a[0]) / c, ty = (b[1] - a[1]) / c; L.push({ x: a[0] + ty * de(i), y: a[1] - tx * de(i), tx, ty }); }
  const out = [];
  for (let i = 0; i < N; i++) { const l1 = L[(i - 1 + N) % N], l2 = L[i], den = l1.tx * l2.ty - l1.ty * l2.tx;
    if (Math.abs(den) < 0.02) { out.push([l2.x, l2.y]); continue; }
    const t = ((l2.x - l1.x) * l2.ty - (l2.y - l1.y) * l2.tx) / den; out.push([l1.x + l1.tx * t, l1.y + l1.ty * t]); }
  for (let i = 0; i < N; i++) { const a = out[i], b = out[(i + 1) % N]; if ((b[0] - a[0]) * L[i].tx + (b[1] - a[1]) * L[i].ty <= 0.01) return null; }
  const A0 = area(pts), A1 = area(out); if (A1 <= 0.05 || A1 < 0.2 * A0) return null;
  return out; }

/* ---- AS CORES (hex sRGB) ---- */
const bytes = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
const junta = a => '#' + a.map(x => Math.max(0, Math.min(255, Math.round(x))).toString(16).padStart(2, '0')).join('');
export const misturar = (a, b, t) => { const A = bytes(a), B = bytes(b); return junta(A.map((x, i) => x + (B[i] - x) * t)); };
export const escurecer = (c, t) => misturar(c, '#000000', t);
export const clarear = (c, t) => misturar(c, '#ffffff', t);
export const ehHex = c => typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c);
/* o mesmo tom com o brilho de outro sorteio (o azulejo que não é igual ao do lado, a parede desbotada) */
export const variar = (c, R, q = 0.06) => { const t = (R() - 0.5) * 2 * q; return t < 0 ? escurecer(c, -t) : clarear(c, t); };

/* o sorteio de uma casa, pelo lugar dela: a mesma casa sai sempre igual (`sal`: outro sorteio no mesmo lugar) */
export function sorteador(u, v, sal = 0) { let s = (Math.round(u * 10) * 73856093) ^ (Math.round(v * 10) * 19349663) ^ (sal * 83492791);
  return () => { s = (s + 0x6D2B79F5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
export const escolhe = (R, l) => l[Math.min(l.length - 1, Math.floor(R() * l.length))];
/* o sorteio com pesos: [[peso, valor], ...] */
export const sorteia = (R, l) => { let t = 0; for (const x of l) t += x[0]; let r = R() * t; for (const x of l) { r -= x[0]; if (r <= 0) return x[1]; } return l[l.length - 1][1]; };

/* ---- A MALHA: triângulos por material, com a cor no vértice e a textura em metros ---- */
const _cor = new Map();
const linear = h => { if (Array.isArray(h)) return h; let c = _cor.get(h); if (!c) { const k = new THREE.Color(ehHex(h) ? h : '#cccccc'); c = [k.r, k.g, k.b]; _cor.set(h, c); } return c; };
export class Malha {
  constructor() { this.g = new Map(); this.n = 0; }
  _(m) { let g = this.g.get(m); if (!g) { g = { pos: [], cor: [], uv: [] }; this.g.set(m, g); } return g; }
  /* o quadrado com a normal dada (a folhagem: a luz da copa, não a do cartão): `n` a mesma nos quatro cantos, ou `ns`, uma por canto */
  quadN(m, a, b, c, d, h, ua, ub, uc, ud, n, ns) { const g = this._(m); if (!g.nor) g.nor = new Array(g.pos.length).fill(NaN); const N = ns || [n, n, n, n]; this.quad(m, a, b, c, d, h, ua, ub, uc, ud); const i = g.nor.length - 18, w = k => { const v = N[k], l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }; [0, 1, 2, 0, 2, 3].forEach((k, j) => { const v = w(k); g.nor[i + j * 3] = v[0]; g.nor[i + j * 3 + 1] = v[1]; g.nor[i + j * 3 + 2] = v[2]; }); }
  tri(m, a, b, c, h, ua, ub, uc) { const g = this._(m), k = linear(h), Z = [0, 0]; ua = ua || Z; ub = ub || Z; uc = uc || Z;
    g.pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]); g.cor.push(k[0], k[1], k[2], k[0], k[1], k[2], k[0], k[1], k[2]); g.uv.push(ua[0], ua[1], ub[0], ub[1], uc[0], uc[1]); if (g.nor) g.nor.push(NaN, NaN, NaN, NaN, NaN, NaN, NaN, NaN, NaN); this.n++; }
  quad(m, a, b, c, d, h, ua, ub, uc, ud) { this.tri(m, a, b, c, h, ua, ub, uc); this.tri(m, a, c, d, h, ua, uc, ud); }
  /* o polígono convexo, em leque */
  leque(m, p, h, uv) { for (let i = 1; i < p.length - 1; i++) this.tri(m, p[0], p[i], p[i + 1], h, uv && uv[0], uv && uv[i], uv && uv[i + 1]); }
  /* o polígono qualquer (com furos), num plano: `em(x, y)` → [X, Y, Z]; a textura é o próprio (x, y) ou `uv(x, y)` */
  plano(m, cont, furos, em, h, uv) { const V = p => new THREE.Vector2(p[0], p[1]), c = anel(cont), F = (furos || []).map(anel);
    const T = THREE.ShapeUtils.triangulateShape(c.map(V), F.map(f => f.map(V))), tudo = c.concat(...F), tex = uv || ((x, y) => [x, y]);
    for (const t of T) { const [a, b, d] = t.map(i => tudo[i]); this.tri(m, em(a[0], a[1]), em(b[0], b[1]), em(d[0], d[1]), h, tex(a[0], a[1]), tex(b[0], b[1]), tex(d[0], d[1])); } }
  /* os meshes prontos: um por material */
  grupo(materiais) { const G = new THREE.Group();
    for (const [m, g] of this.g) { if (!g.pos.length) continue; const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(g.pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(g.cor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(g.uv, 2)); geo.computeVertexNormals(); if (g.nor) { const N = geo.attributes.normal.array; for (let i = 0; i < N.length; i++) if (g.nor[i] === g.nor[i]) N[i] = g.nor[i]; }
      const me = new THREE.Mesh(geo, materiais(m)); me.castShadow = !(m === 'vidro' || /^(asfalto|r_|t_|sujeira_|escorrido_|sombra_)/.test(m)); me.receiveShadow = true; if (/^(r_|t_|sujeira_|escorrido_|sombra_)/.test(m)) me.renderOrder = /^r_/.test(m) ? 1 : 2; me.userData.material = m; G.add(me); }
    return G; } }

/* ---- O QUADRO DA PAREDE: de a (a ponta esquerda, vista de fora) a b (a direita) ----
   (no contorno anti-horário, cada parede vai da esquerda pra direita de quem olha de fora) */
export function quadro(a, b) { const L = dist(a, b) || 1e-9, tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L, ox = ty, oy = -tx;
  return { a, b, L, tx, ty, ox, oy, uv: (x, d) => [a[0] + tx * x + ox * d, a[1] + ty * x + oy * d], P: (x, d, z) => [a[0] + tx * x + ox * d, z, -(a[1] + ty * x + oy * d)],
    local: (u, v) => [(u - a[0]) * tx + (v - a[1]) * ty, (u - a[0]) * ox + (v - a[1]) * oy] }; }
/* o mesmo quadro andado: `x` metros pra direita e `d` pra fora */
export const andar = (q, x, d) => { const a = q.uv(x, d); return Object.assign(quadro(a, [a[0] + q.tx * q.L, a[1] + q.ty * q.L]), { L: q.L }); };

/* o retângulo em pé, na parede, a `d` dela */
export function ret(B, q, m, x0, x1, z0, z1, d, c) { if (x1 - x0 < 1e-4 || z1 - z0 < 1e-4) return; B.quad(m, q.P(x0, d, z0), q.P(x1, d, z0), q.P(x1, d, z1), q.P(x0, d, z1), c, [x0, z0], [x1, z0], [x1, z1], [x0, z1]); }
/* a caixa: x0..x1, d0..d1 (d1 pra fora), z0..z1; `faces`: F frente, T trás, C cima, B baixo, E esquerda, D direita */
export function caixa(B, q, m, x0, x1, d0, d1, z0, z1, c, faces = 'FTCBED') { if (x1 - x0 < 1e-4 || d1 - d0 < 1e-4 || z1 - z0 < 1e-4) return; const f = k => faces.includes(k), P = q.P;
  if (f('F')) B.quad(m, P(x0, d1, z0), P(x1, d1, z0), P(x1, d1, z1), P(x0, d1, z1), c, [x0, z0], [x1, z0], [x1, z1], [x0, z1]);
  if (f('T')) B.quad(m, P(x1, d0, z0), P(x0, d0, z0), P(x0, d0, z1), P(x1, d0, z1), c, [x1, z0], [x0, z0], [x0, z1], [x1, z1]);
  if (f('C')) B.quad(m, P(x0, d1, z1), P(x1, d1, z1), P(x1, d0, z1), P(x0, d0, z1), c, [x0, d1], [x1, d1], [x1, d0], [x0, d0]);
  if (f('B')) B.quad(m, P(x0, d0, z0), P(x1, d0, z0), P(x1, d1, z0), P(x0, d1, z0), c, [x0, d0], [x1, d0], [x1, d1], [x0, d1]);
  if (f('E')) B.quad(m, P(x0, d0, z0), P(x0, d1, z0), P(x0, d1, z1), P(x0, d0, z1), c, [d0, z0], [d1, z0], [d1, z1], [d0, z1]);
  if (f('D')) B.quad(m, P(x1, d1, z0), P(x1, d0, z0), P(x1, d0, z1), P(x1, d1, z1), c, [d1, z0], [d0, z0], [d0, z1], [d1, z1]); }
/* a chapa em pé (o polígono [x, z] no plano da parede, a `d`), com furos */
export const chapa = (B, q, m, pts, d, c, furos) => B.plano(m, pts, furos, (x, z) => q.P(x, d, z), c);
/* a prancha deitada (o polígono [x, d]) na altura z */
export const deitada = (B, q, m, pts, z, c, furos) => B.plano(m, pts, furos, (x, d) => q.P(x, d, z), c);
/* o prisma: o polígono [x, z] em pé, de d0 a d1 */
export function prisma(B, q, m, pts, d0, d1, c, tampas = true) { const a = area(pts) < 0 ? pts.slice().reverse() : pts;
  if (tampas) { chapa(B, q, m, a, d1, c); chapa(B, q, m, a, d0, c); }
  let s = 0; for (let i = 0; i < a.length; i++) { const p = a[i], r = a[(i + 1) % a.length], l = Math.hypot(r[0] - p[0], r[1] - p[1]); B.quad(m, q.P(p[0], d1, p[1]), q.P(r[0], d1, r[1]), q.P(r[0], d0, r[1]), q.P(p[0], d0, p[1]), c, [s, d1], [s + l, d1], [s + l, d0], [s, d0]); s += l; } }
/* o cilindro (ou o prisma de n lados) em pé, de raio r (r1 em cima, no cone), no ponto (x, d) */
export function tubo(B, q, m, x, d, z0, z1, r, c, n = 12, r1 = r, tampa = true) { const C = (k, rr, z) => q.P(x + rr * Math.cos(2 * Math.PI * k / n), d + rr * Math.sin(2 * Math.PI * k / n), z), per = 2 * Math.PI * r;
  for (let k = 0; k < n; k++) B.quad(m, C(k, r, z0), C(k + 1, r, z0), C(k + 1, r1, z1), C(k, r1, z1), c, [per * k / n, z0], [per * (k + 1) / n, z0], [per * (k + 1) / n, z1], [per * k / n, z1]);
  if (tampa && r1 > 0.001) for (let k = 0; k < n; k++) B.tri(m, q.P(x, d, z1), C(k, r1, z1), C(k + 1, r1, z1), c, [0, 0], [r1, 0], [r1, r1]); }
/* a barra de seção quadrada (w × w) entre dois pontos do mundo [X, Y, Z] */
export function barra(B, m, p, r, w, c, hh = w) { const dx = r[0] - p[0], dy = r[1] - p[1], dz = r[2] - p[2], L = Math.hypot(dx, dy, dz); if (L < 1e-4) return;
  const t = [dx / L, dy / L, dz / L]; let a = Math.abs(t[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0];
  let n = [t[1] * a[2] - t[2] * a[1], t[2] * a[0] - t[0] * a[2], t[0] * a[1] - t[1] * a[0]]; const ln = Math.hypot(...n); n = n.map(x => x / ln * w / 2);
  let b = [n[1] * t[2] - n[2] * t[1], n[2] * t[0] - n[0] * t[2], n[0] * t[1] - n[1] * t[0]]; const lb = Math.hypot(...b) || 1; b = b.map(x => x / lb * hh / 2);
  const V = (o, i, j) => [o[0] + n[0] * i + b[0] * j, o[1] + n[1] * i + b[1] * j, o[2] + n[2] * i + b[2] * j], S = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
  for (let k = 0; k < 4; k++) { const [i, j] = S[k], [e, f] = S[(k + 1) % 4]; B.quad(m, V(p, i, j), V(r, i, j), V(r, e, f), V(p, e, f), c, [0, k * w], [L, k * w], [L, (k + 1) * w], [0, (k + 1) * w]); }
  B.quad(m, V(p, -1, -1), V(p, 1, -1), V(p, 1, 1), V(p, -1, 1), c); B.quad(m, V(r, -1, -1), V(r, 1, -1), V(r, 1, 1), V(r, -1, 1), c); }
/* o chão: o polígono (u, v) na altura z, com a textura no rumo `dir` (graus) */
export const chao = (B, m, pts, z, c, dir = 0, furos) => { const s = Math.sin(dir * RAD), k = Math.cos(dir * RAD); B.plano(m, pts, furos, (u, v) => [u, z, -v], c, (u, v) => [u * k + v * s, -u * s + v * k]); };
/* o arco em pontos [x, z], da direita pra esquerda (a meia-lua de cima) */
export const arco = (xc, zb, r, n = 12, achatado = 1) => Array.from({ length: n + 1 }, (_, k) => [xc + r * Math.cos(Math.PI * k / n), zb + r * achatado * Math.sin(Math.PI * k / n)]);
