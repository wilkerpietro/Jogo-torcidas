/* OS CORTES DE MALANDRO (o dono, 22/12/2026: "coloque esses cortes de cabelo
   de malandro na cabeça dos bonecos", com seis fotos). Cada corte é uma casca
   em volta da cabeça, feita em colunas (o ângulo: 0 = testa, pi = nuca) e
   fileiras (da borda ao alto). A borda desenha o pezinho; o degradê, as luzes
   e o platinado vão gravados no vértice, em `_MISTURA`: quanto ele puxa pra
   cor da pele e quanto pra cor das luzes. O jogo mistura com a pele e o cabelo
   de cada boneco. O risquinho é uma fita fina, na cor da pele, por cima.
   Quem chama é ferramentas/afinar_cabeca.mjs. Alturas em metros, a partir
   do olho. */
const passo = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const entre = (P, a) => { for (let k = 1; k < P.length; k++) if (a <= P[k][0]) { const [x0, y0] = P[k - 1], [x1, y1] = P[k]; return y0 + (y1 - y0) * (a - x0) / (x1 - x0 || 1); } return P[P.length - 1][1]; };
const ruido = (i, j) => { const s = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return s - Math.floor(s); };

/* o pezinho: testa reta, canto vivo na têmpora, costeleta, volta da orelha e nuca */
const RETO = [[0, 0.068], [0.70, 0.066], [0.71, 0.040], [0.98, 0.030], [1.02, 0.008], [1.26, 0.006], [1.38, 0.030], [1.92, 0.030], [2.12, 0.004], [2.5, -0.012], [3.15, -0.014]];
const NUCA_LONGA = RETO.slice(0, 8).concat([[2.08, 0.000], [2.4, -0.034], [3.15, -0.046]]);
const COM_V = [[0, 0.068], [0.52, 0.066], [0.66, 0.088], [0.80, 0.046], [0.98, 0.034]].concat(RETO.slice(4));
const REDONDO = [[0, 0.066], [0.16, 0.074], [0.45, 0.074], [0.72, 0.056], [0.98, 0.028]].concat(RETO.slice(4));

/* borda: o contorno; degrade: por ângulo, até que altura é só pele e a partir
   de qual é só cabelo; grosso(a, t, i, j): a espessura; luz(a, t, i, j): 0 a 1 */
const espeto = (a, t, i, j) => (i + j) % 2 ? (0.010 + 0.010 * ruido(i, j)) * passo(t, 0.12, 0.35) * (1 - passo(t, 0.85, 0.97)) * (a > 1.2 && a < 2.7 ? passo(t, 0.42, 0.62) : 1) : 0;
export const CORTES = {
  /* 1: moicano disfarçado, espetado em cima e comprido na nuca, com dois riscos */
  cabelo_disfarcado: { borda: NUCA_LONGA, degrade: [[0.6, 0, 0.001], [0.71, 0.026, 0.042], [1.0, 0.032, 0.062], [1.5, 0.036, 0.080], [1.9, 0.018, 0.052], [2.15, -0.02, 0.012], [2.4, -0.06, -0.04], [3.2, -0.07, -0.06]], luz: () => 0,
    grosso: (a, t, i, j) => 0.004 + 0.007 * passo(t, 0.1, 0.45) + 0.005 * passo(a, 2.2, 2.9) + espeto(a, t, i, j),
    riscos: [[[1.76, 0.062], [1.98, 0.046], [2.14, 0.034], [2.52, 0.026]], [[1.90, 0.040], [2.10, 0.020], [2.48, 0.010]]] },
  /* 2: nevou: platinado baixo, com o V na têmpora e dois riscos subindo da orelha */
  cabelo_nevou: { borda: COM_V, degrade: [[0.95, -0.02, -0.01], [1.1, 0.004, 0.026], [1.5, 0.028, 0.044], [1.9, 0.022, 0.036], [2.2, -0.03, -0.02], [3.2, -0.04, -0.03]], luz: () => 1, grosso: (a, t) => 0.0045 + 0.0035 * passo(t, 0, 0.5),
    riscos: [[[1.62, 0.034], [1.80, 0.044], [1.95, 0.062], [2.03, 0.088]], [[1.88, 0.034], [2.04, 0.044], [2.16, 0.066]]] },
  /* 3: platinado crespo, com a raiz escura na costeleta e na nuca */
  cabelo_platinado: { borda: REDONDO, degrade: null, luz: (a, t, i, j) => (0.22 + 0.78 * passo(t, a > 0.9 ? 0.0 : -0.2, a > 0.9 ? 0.30 : 0.0)) * (0.80 + 0.20 * ruido(i, j)), grosso: (a, t, i, j) => 0.007 + 0.005 * passo(t, 0, 0.4) + 0.0035 * ruido(i + 3, j) },
  /* 4: topete com luzes grisalhas e degradê alto */
  cabelo_luzes: { borda: RETO, degrade: [[0.6, 0, 0.001], [0.71, 0.026, 0.042], [1.0, 0.032, 0.060], [1.5, 0.038, 0.076], [2.2, 0.024, 0.066], [3.2, 0.012, 0.058]],
    luz: (a, t, i, j) => passo(t, 0.0, 0.3) * (ruido(i * 1.7 + 5, Math.floor(j / 2)) > 0.42 ? 0.65 + 0.35 * ruido(j, i) : 0.10 + 0.2 * ruido(i, j)),
    grosso: (a, t, i, j) => 0.004 + 0.012 * passo(t, 0.15, 0.5) + 0.018 * Math.max(0, Math.cos(a)) * passo(t, 0.05, 0.35) * (1 - 0.6 * passo(t, 0.6, 1)) + 0.005 * ruido(i, j) * passo(t, 0.2, 0.5) * (1 - passo(t, 0.6, 0.9)) },
  /* 5: luzes em mechas, baixinho */
  cabelo_mechas: { borda: REDONDO, degrade: [[0.6, 0, 0.001], [0.75, 0.030, 0.048], [1.0, 0.018, 0.044], [1.5, 0.030, 0.062], [2.2, 0.006, 0.044], [3.2, -0.008, 0.034]],
    luz: (a, t, i, j) => passo(t, -0.06, 0.16) * ((i + j) % 2 ? 0.7 + 0.3 * ruido(i, j) : 0.55 * ruido(j + 9, i) ** 2), grosso: (a, t, i, j) => 0.005 + 0.004 * passo(t, 0.1, 0.5) + 0.002 * ruido(i, j) },
  /* 6: o corte do jaca: pezinho quadrado e degradê baixo */
  cabelo_jaca: { borda: RETO, degrade: [[0.6, 0, 0.001], [0.75, 0.020, 0.034], [1.0, 0.012, 0.038], [1.5, 0.030, 0.058], [2.2, 0.002, 0.040], [3.2, -0.012, 0.026]], luz: () => 0, grosso: (a, t) => 0.005 + 0.0045 * passo(t, 0.05, 0.5) }
};

/* (no alto as colunas se juntam: as mechas viram a média delas, senão fazem uma estrela na coroa) */
const luzDe = (K, a, t, i, j) => { const q = passo(t, 0.5, 0.84); let m = 0; if (q > 0) for (let k = 0; k < 24; k++) m += K.luz(0.5, 0.6, k, k % 5) / 24; return K.luz(a, t, i, j) * (1 - q) + (m * 0.92 + 0.08 * ruido(i + 7, j)) * q; };

/* as colunas de um lado e as fileiras, por nível */
const GRADE = {
  perto: { a: [0, 0.14, 0.28, 0.42, 0.56, 0.70, 0.71, 0.84, 0.98, 1.02, 1.14, 1.26, 1.38, 1.54, 1.72, 1.92, 2.10, 2.30, 2.50, 2.72, 2.94], t: [0, 0.10, 0.22, 0.36, 0.52, 0.70, 0.86], risco: 0.0048, passos: 7 },
  longe: { a: [0, 0.24, 0.48, 0.70, 0.71, 0.98, 1.02, 1.26, 1.38, 1.62, 1.92, 2.20, 2.55, 2.90], t: [0, 0.16, 0.36, 0.60, 0.82], risco: 0.0065, passos: 4 }
};

/* `peles`: os triângulos da pele (cantos em metros); C: o meio da cabeça */
export function fazerCortes(C, peles, folga, nivel) {
  const G = GRADE[nivel], M = [0, C.olhos + 0.035, C.z];
  const T = peles.map(([a, b, c]) => { const e = b.map((v, k) => v - a[k]), g = c.map((v, k) => v - a[k]), s = M.map((v, k) => v - a[k]); return { e, g, s, w: [s[1] * e[2] - s[2] * e[1], s[2] * e[0] - s[0] * e[2], s[0] * e[1] - s[1] * e[0]] }; });
  const dir = (a, e) => [Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)];
  const guarda = new Map();
  const raio = (a, e) => {
    const id = a.toFixed(4) + '|' + e.toFixed(4); if (guarda.has(id)) return guarda.get(id);
    const d = dir(a, e); let r = 0;
    for (const { e: p, g, s, w } of T) {
      const h = [d[1] * g[2] - d[2] * g[1], d[2] * g[0] - d[0] * g[2], d[0] * g[1] - d[1] * g[0]], D = p[0] * h[0] + p[1] * h[1] + p[2] * h[2]; if (Math.abs(D) < 1e-14) continue;
      const u = (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]) / D; if (u < -1e-6 || u > 1 + 1e-6) continue;
      const v = (d[0] * w[0] + d[1] * w[1] + d[2] * w[2]) / D; if (v < -1e-6 || u + v > 1 + 1e-6) continue;
      r = Math.max(r, (g[0] * w[0] + g[1] * w[1] + g[2] * w[2]) / D);
    }
    /* (a ponta da orelha não é cabeça) */
    r = Math.min(r || 0.09, 0.0865 / Math.max(0.05, Math.abs(d[0]))); guarda.set(id, r); return r;
  };
  /* a elevação em que a pele está na altura h */
  const naAltura = (a, h) => { let lo = -0.9, hi = 1.5; for (let k = 0; k < 16; k++) { const m = (lo + hi) / 2; if (0.035 + Math.sin(m) * raio(a, m) < h) lo = m; else hi = m; } return (lo + hi) / 2; };
  const saida = [];
  for (const nome in CORTES) {
    const K = CORTES[nome], L = [], I = [], mix = [];
    const A = [...G.a.map(a => [a, 1]), [Math.PI, 1], ...G.a.slice(1).reverse().map(a => [a, -1])], n = A.length, nt = G.t.length;
    const nu = (a, e, extra) => { const d = dir(a, e), r = raio(Math.abs(a), e) + extra; return d.map((v, k) => M[k] + v * r); };
    const linhaE = A.map(([a]) => naAltura(a, entre(K.borda, a)));
    /* a altura da pele acima da borda diz o degradê */
    const mistura = (a, e, t, i, j) => { const h = 0.035 + Math.sin(e) * raio(a, e), D = K.degrade, k = q => D.map(d => [d[0], d[q]]), p = D && a >= D[0][0] ? 1 - passo(h, entre(k(1), a), entre(k(2), a)) : 0; return [p, luzDe(K, a, t, i, j) * (1 - p)]; };
    const grossura = (a, e, t, i, j) => { const [p] = mistura(a, e, t, i, j); return folga + 0.0012 + K.grosso(a, t, i, j) * (1 - 0.92 * p); };
    A.forEach(([a, s], c) => { const i = Math.min(c, n - c); for (let j = 0; j < nt; j++) { const t = G.t[j], e = linhaE[c] + (Math.PI / 2 - linhaE[c]) * t; L.push(nu(a * s, e, grossura(a, e, t, i, j))); mix.push(mistura(a, e, t, i, j)); } });
    const topo = L.length; L.push(nu(0, Math.PI / 2, grossura(0, Math.PI / 2, 1, 0, nt))); mix.push([0, luzDe(K, 0, 1, 0, nt)]);
    const id = (c, j) => (c % n) * nt + j;
    for (let c = 0; c < n; c++) {
      for (let j = 0; j + 1 < nt; j++) { const [a, b, d, e] = [id(c, j), id(c + 1, j), id(c + 1, j + 1), id(c, j + 1)]; if (ruido(c, j + 40) > 0.5) I.push(a, b, d, a, d, e); else I.push(a, b, e, b, d, e); }
      I.push(id(c, nt - 1), id(c + 1, nt - 1), topo);
    }
    /* a normal da casca, e depois a barra que fecha a borda até dentro da pele */
    const N = L.map(() => [0, 0, 0]);
    for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [L[I[t]], L[I[t + 1]], L[I[t + 2]]], u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k]), f = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; for (let k = 0; k < 3; k++) for (let q = 0; q < 3; q++) N[I[t + k]][q] += f[q]; }
    const barra = L.length; for (let c = 0; c < n; c++) { const [a, s] = A[c]; L.push(nu(a * s, linhaE[c] - 0.015, -0.006)); N.push([...N[id(c, 0)]]); mix.push([...mix[id(c, 0)]]); }
    for (let c = 0; c < n; c++) { const d = barra + (c + 1) % n; I.push(barra + c, d, id(c, 0), id(c + 1, 0), id(c, 0), d); }
    /* os riscos, dos dois lados, um tiquinho por cima do cabelo */
    for (const R of K.riscos || []) for (const s of [1, -1]) {
      const P = [], ini = L.length; for (let k = 0; k <= G.passos; k++) { const q = k / G.passos * (R.length - 1), o = Math.min(R.length - 2, Math.floor(q)), f = q - o; P.push([R[o][0] + (R[o + 1][0] - R[o][0]) * f, R[o][1] + (R[o + 1][1] - R[o][1]) * f]); }
      const pontos = P.map(([a, h]) => { const e = naAltura(a, h), t = Math.max(0, (e - naAltura(a, entre(K.borda, a))) / (Math.PI / 2 - naAltura(a, entre(K.borda, a)))); return { p: nu(a * s, e, grossura(a, e, t, 0, 0) + 0.0016), d: dir(a * s, e) }; });
      pontos.forEach(({ p, d }, k) => {
        const a = pontos[Math.max(0, k - 1)].p, b = pontos[Math.min(pontos.length - 1, k + 1)].p, u = b.map((v, q) => v - a[q]), l = [u[1] * d[2] - u[2] * d[1], u[2] * d[0] - u[0] * d[2], u[0] * d[1] - u[1] * d[0]], h = Math.hypot(...l), w = G.risco / 2 * (k === pontos.length - 1 ? 0.25 : 1);
        for (const z of [1, -1]) { L.push(p.map((v, q) => v + l[q] / h * w * z)); N.push(d); mix.push([1, 0]); }
      });
      for (let k = 0; k < G.passos; k++) { const o = ini + k * 2; if (s > 0) I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); else I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    }
    /* todo triângulo virado pra fora */
    for (let t = 0; t < I.length; t += 3) { const [a, b, c] = [L[I[t]], L[I[t + 1]], L[I[t + 2]]], u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k]), f = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], o = f.reduce((v, q, k) => v + q * (a[k] - M[k]), 0); if (o < 0) [I[t + 1], I[t + 2]] = [I[t + 2], I[t + 1]]; }
    saida.push({ nome, L: L.map((p, k) => [p, N[k]]), I, mix });
  }
  return saida;
}
