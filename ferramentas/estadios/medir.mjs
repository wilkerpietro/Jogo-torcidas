/* AS RÉGUAS DE QUEM MEDE UM ESTÁDIO PONTO A PONTO (25/12/2026, o Arruda): os ajudantes que as fichas medidas no satélite dividem.
   Quem usa importa daqui (`import { CURVA, ... } from '../medir.mjs'`), em vez de copiar pra dentro da ficha. */
/* um contorno que passa pelos pontos (curva suave), em raios de meio em meio grau */
export const CURVA = (pts, a, b) => { const n = pts.length, dens = [];
  for (let i = 0; i < n; i++) { const p0 = pts[(i + n - 1) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    for (let k = 0; k < 10; k++) { const t = k / 10, t2 = t * t, t3 = t2 * t; dens.push([0, 1].map(c => 0.5 * (2 * p1[c] + (p2[c] - p0[c]) * t + (2 * p0[c] - 5 * p1[c] + 4 * p2[c] - p3[c]) * t2 + (3 * p1[c] - p0[c] - 3 * p2[c] + p3[c]) * t3))); } }
  const raios = Array.from({ length: 720 }, (_, i) => { const t = i * Math.PI / 360, dx = Math.cos(t), dy = Math.sin(t); let r = 0;
    for (let k = 0; k < dens.length; k++) { const [x1, y1] = dens[k], [x2, y2] = dens[(k + 1) % dens.length], ex = x2 - x1, ey = y2 - y1, den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue;
      const q = (x1 * ey - y1 * ex) / den, w = (x1 * dy - y1 * dx) / den; if (q > 0 && w >= -1e-6 && w <= 1 + 1e-6) r = Math.max(r, q); }
    return Math.round(r * 100) / 100; });
  return { forma: 'raios', a, b, raios }; };
export const RAIO = (c, ang) => { const p = (((ang % 360) + 360) % 360) * 2, i = Math.floor(p), f = p - i; return c.raios[i % 720] * (1 - f) + c.raios[(i + 1) % 720] * f; };
export const noAng = (c, a, d) => { const r = RAIO(c, a) + (d || 0); return [r * Math.cos(a * Math.PI / 180), r * Math.sin(a * Math.PI / 180)]; };
/* o ângulo do PÉ da perpendicular de um ponto na beira de um contorno (as colunas saem em esquadro com a beira) */
export const PE = (c, [u, v]) => { let m = null; for (let a = 0; a < 360; a += 0.25) { const q = noAng(c, a), d = Math.hypot(q[0] - u, q[1] - v); if (!m || d < m.d) m = { a, d }; } return m.a; };
export const entre = (c0, c1, f, a, b) => ({ forma: 'raios', a, b, raios: c0.raios.map((r, i) => Math.round((r + (c1.raios[i] - r) * f) * 100) / 100) });

/* a FUNDURA de `c0` a `c1`, em esquadro com a beira de `c0`, no ângulo do pé (a mesma conta das colunas do gerador) */
export const FUNDURA = (c0, c1, ang) => { const [x, y] = noAng(c0, ang), [ax, ay] = noAng(c0, ang - 3), [bx, by] = noAng(c0, ang + 3), L = Math.hypot(bx - ax, by - ay), nx = (by - ay) / L, ny = -(bx - ax) / L;
  let s = 0; while (s < 90) { const u = x + nx * s, v = y + ny * s; if (Math.hypot(u, v) >= RAIO(c1, Math.atan2(v, u) * 180 / Math.PI)) break; s += 0.1; } return s; };
/* o ponto está dentro do polígono? */
export const dentro = (pol, x, y) => { let d = false; for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) { const [a, b] = pol[i], [c, e] = pol[j]; if ((b > y) !== (e > y) && x < (c - a) * (y - b) / (e - b) + a) d = !d; } return d; };
/* A PINTURA POR POLÍGONOS lidos no satélite, pra chave `pintaEm` do trecho: `lista` de [cor, polígono], `h0` e `h1` a altura da
   frente e do fundo do lance, `[ku, kv]` quanto o alto anda no satélite por metro de altura */
export const tinta = (lista, base, h0, h1, [ku, kv] = [0, 0]) => (u, v, f) => { const h = h0 + (h1 - h0) * f, x = u + ku * h, y = v + kv * h; for (const [c, pol] of lista) if (dentro(pol, x, y)) return c; return base; };
/* a faixa entre duas divisas (cada uma da frente pro fundo) */
export const faixa = (a, b) => [...a, ...b.slice().reverse()];
/* A TORRE DE LUZ DE TRELIÇA: três lances de quadro com xis, cada um mais estreito, e o painel dos refletores virado pro campo.
   `TORRE(u, v, { h, base, topo, painel: [largura, altura], cores: [de baixo, de cima] })` devolve `blocos` */
export const TORRE = (u, v, o = {}) => { const h = o.h || 45, b = o.base || 7, t = o.topo || 2.6, [pl, pa] = o.painel || [9, 7], [c0, c1] = o.cores || ['#8e9296', '#6d7175'], g = Math.atan2(-v, -u) * 180 / Math.PI, r = g * Math.PI / 180, n = 3, hb = h - pa, out = [];
  for (let k = 0; k < n; k++) { const l = b + (t - b) * k / (n - 1), y = hb * k / n, a = hb / n;
    for (const q of [0, 90, 180, 270]) { const w = (g + q) * Math.PI / 180; out.push({ u: u + Math.cos(w) * l / 2, v: v + Math.sin(w) * l / 2, w: 0.2, d: l, h: a, y, giro: g + q, xis: { n: Math.max(2, Math.round(a / l)), colunas: 1, esp: 0.22 }, cor: k ? c1 : c0 }); } }
  out.push({ u, v, w: 0.5, d: pl, h: pa, y: hb, giro: g, cor: '#3b3e42' });
  const nl = Math.max(2, Math.round(pl / 1.5)), na = Math.max(2, Math.round(pa / 1.5));
  for (let i = 0; i < nl; i++) for (let j = 0; j < na; j++) { const s = (i + 0.5) / nl * pl - pl / 2; out.push({ u: u + Math.cos(r) * 0.4 - Math.sin(r) * s, v: v + Math.sin(r) * 0.4 + Math.cos(r) * s, w: 0.4, d: pl / nl * 0.7, h: pa / na * 0.7, y: hb + (j + 0.15) / na * pa, giro: g, cor: '#dfe3e4' }); }
  return out; };
/* um contorno em POLÍGONO de quinas vivas (o terreno, uma divisa enviesada), em raios de meio em meio grau */
export const POLI = (pts, a, b) => ({ forma: 'raios', a, b, raios: Array.from({ length: 720 }, (_, i) => { const t = i * Math.PI / 360, dx = Math.cos(t), dy = Math.sin(t); let r = 0;
  for (let k = 0; k < pts.length; k++) { const [x1, y1] = pts[k], [x2, y2] = pts[(k + 1) % pts.length], ex = x2 - x1, ey = y2 - y1, den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue;
    const q = (x1 * ey - y1 * ex) / den, w = (x1 * dy - y1 * dx) / den; if (q > 0 && w >= -1e-6 && w <= 1 + 1e-6) r = Math.max(r, q); }
  return Math.round(r * 100) / 100; }) });
/* O LETREIRO DE PONTOS: letras de 5 × 7 pra pintar em cadeira ou degrau. `letraEm(letra, x, y)`: x e y de 0 a 1 dentro da letra
   (y de baixo pra cima) */
const L5 = { A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'], P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'], Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'], S: ['01111', '10000', '10000', '01110', '00001', '00001', '11110'],
  N: ['10001', '11001', '10101', '10101', '10011', '10001', '10001'], D: ['11110', '10001', '10001', '10001', '10001', '10001', '11110'], U: ['10001', '10001', '10001', '10001', '10001', '10001', '01110'], C: ['01111', '10000', '10000', '10000', '10000', '10000', '01111'] };
export const letraEm = (c, x, y) => { const g = L5[c]; if (!g || x < 0 || x >= 1 || y < 0 || y >= 1) return false; return g[6 - Math.floor(y * 7)][Math.floor(x * 5)] === '1'; };
/* O PÁTIO de um estádio de arquibancadas soltas: o piso que vai até o pé de cada arquibancada (`lados`: [de, ate, eixo, valor], em
   graus, e a linha da frente dela: 'u' ou 'v' = valor) e, nos vãos dos cantos, até o muro (`caixa`: [u0, u1, v0, v1]). Ele não
   pode passar por baixo dos degraus: o jogo tira a linha do alambrado de onde o piso acaba */
export const PATIO = (lados, [u0, u1, v0, v1]) => ({ forma: 'raios', a: u1, b: v1, raios: Array.from({ length: 720 }, (_, i) => { const g = i / 2, c = Math.cos(g * Math.PI / 180), s = Math.sin(g * Math.PI / 180);
  const l = lados.find(([de, ate]) => { const x = (((g - de) % 360) + 360) % 360; return x <= ate - de; });
  const r = l ? (l[3] + Math.sign(l[3]) * 0.15) / (l[2] === 'u' ? c : s) : Math.min(c > 1e-9 ? u1 / c : c < -1e-9 ? u0 / c : 1e9, s > 1e-9 ? v1 / s : s < -1e-9 ? v0 / s : 1e9); return Math.round(r * 100) / 100; }) });
/* O CONTORNO DESLOCADO em esquadro: cada ponto da beira de `c` andando `d` metros pra fora (negativo, pra dentro). `foraDe` dá um ponto só */
export const foraDe = (c, ang, d) => { const [x, y] = noAng(c, ang), p = noAng(c, ang - 2), q = noAng(c, ang + 2), L = Math.hypot(q[0] - p[0], q[1] - p[1]); return [x + (q[1] - p[1]) / L * d, y - (q[0] - p[0]) / L * d]; };
export const OFFSET = (c, d, a, b) => POLI(Array.from({ length: 180 }, (_, i) => foraDe(c, i * 2, typeof d === 'function' ? d(i * 2) : d)), a, b);
/* os pontos de um contorno, de `passo` em `passo` graus (pra uma chapa ou um furo) */
export const pontosDe = (c, passo = 3) => Array.from({ length: Math.round(360 / passo) }, (_, i) => noAng(c, i * passo));
