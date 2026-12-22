/* REFAZ A PELE, O ROSTO E OS CABELOS DOS DOIS NÍVEIS DO BONECO DO JOGO
   (cenario3d/dados/boneco_glb.js) a partir do original, img/boneco_leve.glb.

   O dono, 22/12/2026: "ficou esquisito os rostos dos bonecos, porque é?
   parece cena de terror". A afinação de antes juntava os triângulos sem olhar
   o desenho da pele: a sobrancelha esticava até a orelha, a pálpebra fechava
   por cima do olho, a boca abria, e o cabelo comprido virava um triângulo.
   Aqui o afinador pesa a UV e a normal (`simplifyWithAttributes`), só usa
   vértice que existe no original, e a cabeça, as mãos e o resto do corpo têm
   conta separada: o rosto fica com quase tudo que tinha.

   Os cortes de malandro são outra peça: ferramentas/cortes_malandro.mjs.
   A textura da pele é img/pele_tatuada.jpg (ferramentas/pintar_tatuagens.mjs).
   A roupa, o tênis e os acessórios do corpo ficam como estavam.

   Uso (numa pasta com `npm i meshoptimizer@0.22.0`):
     node ferramentas/afinar_cabeca.mjs <pasta com node_modules>            */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { MeshoptSimplifier: M } = await import(pathToFileURL(path.resolve(process.argv[2] || '.', 'node_modules/meshoptimizer/meshopt_simplifier.module.js')));
const { fazerCortes } = await import('./cortes_malandro.mjs');
await M.ready; M.useExperimentalFeatures = true;

/* triângulos por parte da pele, e quanto fica de cada cabelo e do olho */
const NIVEIS = {
  bonecoPertoGLB: { rosto: 900, nuca: 360, maos: 520, corpo: 420, cabelo: 1, olho: 1, folga: 0.0015 },
  bonecoLongeGLB: { rosto: 380, nuca: 230, maos: 200, corpo: 230, cabelo: 0.62, olho: 0.45, folga: 0.004 }
};
const REFAZ = /^(corpo|cabelo_|barba_|rosto_|bone|bandana|touca|oculos)/;

const abrir = b => { const n = b.readUInt32LE(12), j = JSON.parse(b.slice(20, 20 + n)); return { j, bin: b.slice(20 + n + 8) }; };
const TAM = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }, TIPO = { 5121: Uint8Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array };
function ler({ j, bin }, i) {
  const a = j.accessors[i], v = j.bufferViews[a.bufferView], T = TIPO[a.componentType], n = a.count * TAM[a.type], o = (v.byteOffset || 0) + (a.byteOffset || 0);
  if (v.byteStride && v.byteStride !== TAM[a.type] * T.BYTES_PER_ELEMENT) throw new Error('intercalado');
  return new T(bin.buffer.slice(bin.byteOffset + o, bin.byteOffset + o + n * T.BYTES_PER_ELEMENT));
}
/* o afinador com a UV e a normal pesando: o índice que sobra */
function afinar(idx, A, alvo, pesoUV, trava) {
  if (idx.length / 3 <= alvo) return idx;
  const n = A.POSITION.length / 3, k = A.TEXCOORD_0 ? 5 : 3, at = new Float32Array(n * k);
  for (let i = 0; i < n; i++) {
    for (let e = 0; e < 3; e++) at[i * k + e] = A.NORMAL[i * 3 + e];
    if (k > 3) { at[i * k + 3] = A.TEXCOORD_0[i * 2]; at[i * k + 4] = A.TEXCOORD_0[i * 2 + 1]; }
  }
  return M.simplifyWithAttributes(idx, A.POSITION, 3, at, k, [0.12, 0.12, 0.12, pesoUV, pesoUV].slice(0, k), trava, Math.round(alvo) * 3, 1, [])[0];
}
/* =======================================================
   O CABELO SEM BURACO (dono, 22/12/2026: "tente resolver esse problema de
   buraco no cabelo dos bonecos"). No original o cabelo é uma casca dupla
   recortada pela face da malha: a borda sai em degraus, as entradas eram dois
   quadrados cortados da testa e o comprido, uma caixa solta com um vão. Aqui
   fica só o lado de fora da casca, cortado numa linha lisa em volta da
   cabeça, e a borda desce até dentro da pele, fechada. As coordenadas são as
   do boneco em repouso, em metros: y pra cima, +z na frente.
   ======================================================= */
const mult = (a, b) => { const o = []; for (let c = 0; c < 4; c++) for (let l = 0; l < 4; l++) { let v = 0; for (let k = 0; k < 4; k++) v += a[k * 4 + l] * b[c * 4 + k]; o[c * 4 + l] = v; } return o; };
function local(n) {
  if (n.matrix) return n.matrix;
  const [x, y, z, w] = n.rotation || [0, 0, 0, 1], [sx, sy, sz] = n.scale || [1, 1, 1], [tx, ty, tz] = n.translation || [0, 0, 0];
  return [(1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0, 2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0,
    2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0, tx, ty, tz, 1];
}
function mundo(j, i) { let m = local(j.nodes[i]), f = i; for (;;) { const p = j.nodes.findIndex(n => (n.children || []).includes(f)); if (p < 0) return m; m = mult(local(j.nodes[p]), m); f = p; } }
/* (os nós daqui só giram e andam: a volta é a transposta) */
const ir = (m, v, w = 1) => [0, 1, 2].map(l => m[l] * v[0] + m[4 + l] * v[1] + m[8 + l] * v[2] + m[12 + l] * w);
const voltar = (m, v, w = 1) => { const d = [0, 1, 2].map(l => v[l] - m[12 + l] * w); return [0, 1, 2].map(c => m[c * 4] * d[0] + m[c * 4 + 1] * d[1] + m[c * 4 + 2] * d[2]); };
const passo = (x, a, b) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
/* o meio da cabeça e a altura dos olhos */
function medirCabeca(fonte) {
  const j = fonte.j, no = n => j.nodes.findIndex(q => q.name === n), io = no('rosto_olhos'), mo = mundo(j, io);
  const P = ler(fonte, j.meshes[j.nodes[io].mesh].primitives[0].attributes.POSITION); let olhos = 0, n = 0;
  for (let i = 0; i < P.length; i += 3) { olhos += ir(mo, [P[i], P[i + 1], P[i + 2]])[1]; n++; }
  olhos /= n;
  const c = j.meshes[j.nodes[no('corpo')].mesh].primitives.find(p => j.materials[p.material].name === 'pele'), Q = ler(fonte, c.attributes.POSITION);
  let z0 = 9, z1 = -9; for (let i = 0; i < Q.length; i += 3) if (Q[i + 1] > olhos + 0.03) { z0 = Math.min(z0, Q[i + 2]); z1 = Math.max(z1, Q[i + 2]); }
  return { olhos, z: (z0 + z1) / 2, atras: z0 };
}
/* a altura da linha do cabelo no ângulo `a` (0 = testa, pi = nuca) */
function linha(nome, a, C) {
  const f = Math.max(0, Math.cos(a)), t = Math.max(0, -Math.cos(a)), s = Math.abs(a);
  let h = 0.071 * f + 0.022 * (1 - f) - 0.021 * t;
  if (nome === 'cabelo_franja') h = 0.049 * f + 0.022 * (1 - f) - 0.021 * t;
  if (nome === 'cabelo_comprido') h = 0.071 * f + 0.022 * (1 - f) - 0.045 * t;
  /* as entradas: sobem dos dois lados da testa, em curva, e o bico fica no meio */
  if (nome === 'cabelo_entradas') h += 0.034 * passo(s, 0.14, 0.52) * (1 - passo(s, 0.62, 1.15));
  return C.olhos + h;
}
function cabelo(nome, idx, A, m, C, N) {
  const n = A.POSITION.length / 3, V = [], L = [];
  for (let i = 0; i < n; i++) { const p = ir(m, [...A.POSITION.slice(i * 3, i * 3 + 3)]), q = ir(m, [...A.NORMAL.slice(i * 3, i * 3 + 3)], 0); V.push([p, q]); }
  /* um vértice por lugar */
  const lugar = new Map(), de = V.map(([p, q], i) => { const k = p.map(e => Math.round(e * 2e4)).join(); if (!lugar.has(k)) { lugar.set(k, L.length); L.push([p, [0, 0, 0]]); } return lugar.get(k); });
  const meio = [0, C.olhos + 0.035, C.z];
  let T = [];
  for (let t = 0; t < idx.length; t += 3) {
    const v = [de[idx[t]], de[idx[t + 1]], de[idx[t + 2]]], [a, b, c] = v.map(i => L[i][0]), u = b.map((e, k) => e - a[k]), w = c.map((e, k) => e - a[k]);
    const nf = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], g = [0, 1, 2].map(k => (a[k] + b[k] + c[k]) / 3 - meio[k]);
    /* só o lado de fora */
    if ((nf[0] * g[0] + nf[1] * g[1] + nf[2] * g[2]) / (Math.hypot(...nf) * Math.hypot(...g) + 1e-12) < -0.25) continue;
    T.push(v); for (const i of v) for (let k = 0; k < 3; k++) L[i][1][k] += nf[k];
  }
  for (const l of L) { const h = Math.hypot(...l[1]) || 1; l[1] = l[1].map(e => e / h); l[0] = l[0].map((e, k) => e + l[1][k] * N.folga); }
  /* o corte liso: cada triângulo que a linha atravessa é dividido nela */
  const acima = i => { const p = L[i][0]; return p[1] - linha(nome, Math.atan2(p[0], p[2] - C.z), C); }, corte = new Map();
  const cortar = (i, k) => { const id = i < k ? i + '|' + k : k + '|' + i; if (!corte.has(id)) { const a = acima(i), b = acima(k), t = a / (a - b), e = (x, y) => x.map((q, o) => q + (y[o] - q) * t); const q = e(L[i][1], L[k][1]), h = Math.hypot(...q) || 1; corte.set(id, L.length); L.push([e(L[i][0], L[k][0]), q.map(o => o / h)]); } return corte.get(id); };
  const F = [];
  for (const v of T) {
    const d = v.map(i => acima(i) >= 0), q = d.filter(Boolean).length;
    if (q === 3) F.push(...v);
    else if (q) {
      const p = []; for (let k = 0; k < 3; k++) { const a = v[k], b = v[(k + 1) % 3]; if (d[k]) p.push(a); if (d[k] !== d[(k + 1) % 3]) p.push(cortar(a, b)); }
      for (let k = 1; k + 1 < p.length; k++) F.push(p[0], p[k], p[k + 1]);
    }
  }
  let I = maiorPedaco(F, L.length);
  const alvo = Math.round(I.length / 3 * N.cabelo);
  const P = new Float32Array(L.flatMap(l => l[0])), Q = new Float32Array(L.flatMap(l => l[1]));
  I = [...afinar(Uint32Array.from(I), { POSITION: P, NORMAL: Q }, alvo, 1, null)];
  /* a borda desce até dentro da pele: fecha a casca por baixo */
  const arestas = new Map(); for (let t = 0; t < I.length; t += 3) for (let k = 0; k < 3; k++) arestas.set(I[t + k] + '|' + I[t + (k + 1) % 3], [I[t + k], I[t + (k + 1) % 3]]);
  const dentro = new Map(), fundo = i => { if (!dentro.has(i)) { const [p, q] = L[i], x = p[0], z = p[2] - C.z, r = Math.hypot(x, z) || 1; dentro.set(i, L.length); L.push([[p[0] - x / r * N.borda[nome] , p[1] - 0.002, p[2] - z / r * N.borda[nome]], [q[0] * 0.4, -0.9, q[2] * 0.4]]); } return dentro.get(i); };
  for (const [id, [a, b]] of arestas) { if (arestas.has(b + '|' + a)) continue; const a2 = fundo(a), b2 = fundo(b); I.push(b, a, a2, b, a2, b2); }
  return guardar(L, I, m);
}
/* (o pedaço de cima da cabeça; os outros são fiapos da orelha) */
function maiorPedaco(F, n) {
  const pai = Array.from({ length: n }, (_, i) => i), raiz = i => { while (pai[i] !== i) i = pai[i] = pai[pai[i]]; return i; };
  for (let t = 0; t < F.length; t += 3) { pai[raiz(F[t])] = raiz(F[t + 1]); pai[raiz(F[t + 2])] = raiz(F[t + 1]); }
  const conta = new Map(); for (let t = 0; t < F.length; t += 3) conta.set(raiz(F[t]), (conta.get(raiz(F[t])) || 0) + 1);
  const maior = [...conta].sort((a, b) => b[1] - a[1])[0][0];
  return F.filter((_, k) => raiz(F[k - k % 3]) === maior);
}
/* A MECHA DO CABELO COMPRIDO: uma cortina curva em volta da nuca, de uma
   orelha à outra, por fora e por dentro */
function mecha(m, C) {
  const L = [], I = [], NA = 12, NY = 4, A0 = 1.78, rx = 0.074, rz = Math.abs(C.atras - C.z) - 0.010;
  for (const lado of [1, -1]) {
    const ini = L.length, g = lado > 0 ? 0 : 0.012;
    for (let a = 0; a <= NA; a++) for (let y = 0; y <= NY; y++) {
      const an = A0 + (2 * Math.PI - 2 * A0) * a / NA, t = y / NY, meio = 1 - Math.abs(a / NA * 2 - 1), sx = Math.sin(an), cz = Math.cos(an);
      const k = (1 - 0.26 * t + 0.14 * t * t) * (1 - 0.16 * (1 - t) ** 3) - (1 - passo(meio, 0, 0.3)) * 0.05, h = C.olhos + 0.018 - t * (0.105 + 0.030 * passo(meio, 0, 0.7)) - (a % 2 && y === NY ? 0.006 : 0);
      L.push([[sx * (rx * k - g), h, C.z + cz * (rz * k - g)], [sx * lado, 0.1, cz * lado]]);
    }
    for (let a = 0; a < NA; a++) for (let y = 0; y < NY; y++) { const o = ini + a * (NY + 1) + y, d = o + NY + 1; if (lado > 0) I.push(o, o + 1, d, d, o + 1, d + 1); else I.push(o, d, o + 1, d, d + 1, o + 1); }
  }
  /* as beiradas: embaixo e dos dois lados */
  const M = (NA + 1) * (NY + 1), fechar = (a, b) => I.push(a, a + M, b, b, a + M, b + M, a, b, a + M, b, b + M, a + M);
  for (let a = 0; a < NA; a++) fechar(a * (NY + 1) + NY, (a + 1) * (NY + 1) + NY);
  for (let y = 0; y < NY; y++) { fechar(y, y + 1); fechar(NA * (NY + 1) + y, NA * (NY + 1) + y + 1); }
  return guardar(L, I, m);
}
const guardar = (L, I, m) => ({ idx: Uint32Array.from(I), A: { POSITION: new Float32Array(L.flatMap(l => voltar(m, l[0]))), NORMAL: new Float32Array(L.flatMap(l => { const h = Math.hypot(...l[1]) || 1; return voltar(m, l[1].map(e => e / h), 0); })) } });
/* quais são cascas em volta da cabeça (o resto do cabelo é enfeite: a crista, o coque, o rabo) */
const CASCA = /^cabelo_(curto|raspado|black|cacheado|degrade|topete|franja|entradas|moicano|comprido|rabo|coque)$/;
const BORDA = { cabelo_black: 0.034, cabelo_cacheado: 0.020, cabelo_franja: 0.015, cabelo_comprido: 0.013 };

/* a pele, parte por parte: o vértice que duas partes dividem não se mexe */
function pele(idx, A, N) {
  const y = i => A.POSITION[i * 3 + 1], z = i => A.POSITION[i * 3 + 2], x = i => A.POSITION[i * 3], n = A.POSITION.length / 3;
  /* (o osso que mais pesa: 6 e 9 são as mãos) */
  const osso = i => { let b = 0; for (let e = 1; e < 4; e++) if (A.WEIGHTS_0[i * 4 + e] > A.WEIGHTS_0[i * 4 + b]) b = e; return A.JOINTS_0[i * 4 + b]; };
  const parte = t => {
    const v = [idx[t], idx[t + 1], idx[t + 2]], my = (y(v[0]) + y(v[1]) + y(v[2])) / 3, mz = (z(v[0]) + z(v[1]) + z(v[2])) / 3, mx = Math.abs(x(v[0]) + x(v[1]) + x(v[2])) / 3;
    if (v.filter(i => osso(i) === 6 || osso(i) === 9).length > 1) return 'maos';
    if (my > 1.50) return mz > 0.0 && mx < 0.085 && my < 1.68 ? 'rosto' : 'nuca';
    return 'corpo';
  };
  const G = { rosto: [], nuca: [], maos: [], corpo: [] };
  for (let t = 0; t < idx.length; t += 3) G[parte(t)].push(idx[t], idx[t + 1], idx[t + 2]);
  const lugar = i => [0, 1, 2].map(e => Math.round(A.POSITION[i * 3 + e] * 1e5)).join();
  const deQuem = new Map();
  for (const g in G) for (const i of G[g]) { const k = lugar(i); if (!deQuem.has(k)) deQuem.set(k, new Set()); deQuem.get(k).add(g); }
  const trava = new Uint8Array(n); for (let i = 0; i < n; i++) { const d = deQuem.get(lugar(i)); if (d && d.size > 1) trava[i] = 1; }
  const saida = [], conta = {};
  for (const g in G) { const r = afinar(Uint32Array.from(G[g]), A, N[g], g === 'rosto' ? 3 : 1, trava); conta[g] = G[g].length / 3 + '→' + r.length / 3; saida.push(...r); }
  console.log('   pele', JSON.stringify(conta));
  return Uint32Array.from(saida);
}
/* O LUGAR DAS TATUAGENS (dono, 22/12/2026: "faz as tatuagens de pescoço e
   braço"): cada vértice do braço e do pescoço ganha em `_TATUAGEM` a parte (1 o
   braço direito, 2 o esquerdo, 3 o pescoço) e a volta e a altura dele, de 0 a
   1. A emenda da volta — por dentro do braço, na garganta — tem vértice em
   dobro. O jogo põe esse lugar na casa do desenho que o boneco tiver. */
function tatuar(idx, A) {
  const n = A.POSITION.length / 3, P = i => [A.POSITION[i * 3], A.POSITION[i * 3 + 1], A.POSITION[i * 3 + 2]], PI = Math.PI;
  const osso = i => { let b = 0; for (let e = 1; e < 4; e++) if (A.WEIGHTS_0[i * 4 + e] > A.WEIGHTS_0[i * 4 + b]) b = e; return A.JOINTS_0[i * 4 + b]; };
  /* o eixo de cada parte: uma reta (x e z pela altura) */
  const reta = L => { const m = [0, 1, 2].map(k => L.reduce((v, p) => v + p[k], 0) / L.length), d = L.reduce((v, p) => v + (p[1] - m[1]) ** 2, 0); const c = [0, 2].map(k => L.reduce((v, p) => v + (p[1] - m[1]) * (p[k] - m[k]), 0) / d); return y => [m[0] + c[0] * (y - m[1]), m[2] + c[1] * (y - m[1])]; };
  const usados = [...new Set(idx)].map(i => ({ i, p: P(i), o: osso(i) })), eixo = [null, ...[[4, 5], [7, 8]].map(o => reta(usados.filter(u => o.includes(u.o)).map(u => u.p))), y => [0, -0.050 + (y - 1.47) * 0.15]];
  const mao = [6, 9], noPescoco = p => Math.abs(p[0]) < 0.1 && p[1] > 1.405 && p[1] < 1.50 + Math.max(0, 0.02 - p[2]) * 0.62;
  const parte = t => { const v = [0, 1, 2].map(k => idx[t + k]), p = v.map(P), y = (p[0][1] + p[1][1] + p[2][1]) / 3; if (p.every(q => Math.abs(q[0]) > 0.12 && q[1] > 0.835) && y > 0.875 && v.some(i => !mao.includes(osso(i)))) return p[0][0] < 0 ? 1 : 2; return p.every(noPescoco) ? 3 : 0; };
  const faixa = [null, [1.215, 0.865], [1.215, 0.865], [1.58, 1.42]], novo = new Map(), ordem = [], tat = [], out = [];
  for (let t = 0; t < idx.length; t += 3) {
    const q = parte(t), v = [0, 1, 2].map(k => idx[t + k]);
    /* (a volta, contada da emenda: cresce pra direita de quem olha de fora) */
    let u = v.map(i => { if (!q) return 0; const p = P(i), e = eixo[q](p[1]), a = Math.atan2(p[0] - e[0], p[2] - e[1]), de = q === 1 ? PI / 2 : q === 2 ? -PI / 2 : 0; return ((a - de) / (2 * PI) + 2) % 1; });
    if (Math.max(...u) - Math.min(...u) > 0.5) { u = u.map(e => e < 0.5 ? e + 1 : e); const f = u[0] + u[1] + u[2] > 3 ? 1 : 0; u = u.map(e => Math.min(1, Math.max(0, e - f))); }   // (a faixa que cruza a emenda encosta nela: a casa do lado é outro desenho)
    v.forEach((i, k) => {
      const alto = q ? Math.min(1, Math.max(0, (faixa[q][0] - P(i)[1]) / (faixa[q][0] - faixa[q][1]))) : 0, id = [i, q, u[k].toFixed(4)].join();
      if (!novo.has(id)) { novo.set(id, ordem.length); ordem.push(i); tat.push(q, u[k], alto); }
      out.push(novo.get(id));
    });
  }
  const B = {}; for (const k in A) { const d = A[k].length / n; B[k] = new A[k].constructor(ordem.length * d); ordem.forEach((i, t) => { for (let e = 0; e < d; e++) B[k][t * d + e] = A[k][i * d + e]; }); }
  B._TATUAGEM = Float32Array.from(tat);
  console.log('   tatuagem: triângulos por parte', [1, 2, 3].map(q => { let c = 0; for (let t = 0; t < idx.length; t += 3) if (parte(t) === q) c++; return c; }).join(', '), '· vértices', new Set(idx).size, '→', ordem.length);
  return { idx: Uint32Array.from(out), A: B };
}
/* o GLB de novo, com as peças trocadas e sem os pedaços que ninguém usa mais */
function refazer(alvo, fonte, N) {
  const j = alvo.j, novos = new Map();                       // accessor → {dados, tipo}
  let antes = 0, depois = 0; const conta = [];
  let peleFina = null, peleCheia = null;
  const C = medirCabeca(fonte); N.borda = new Proxy(BORDA, { get: (o, k) => (o[k] || 0.010) + N.folga });
  for (const no of fonte.j.nodes) {
    if (no.mesh == null || !REFAZ.test(no.name)) continue;
    const meu = j.nodes.find(q => q.name === no.name); if (!meu) continue;
    const P = fonte.j.meshes[no.mesh].primitives, Q = j.meshes[meu.mesh].primitives, nome = (q, p) => q.materials[p.material].name;
    for (const p of P) {
      const m = nome(fonte.j, p), q = Q.find(e => nome(j, e) === m);
      if (!q || (no.name === 'corpo' && m !== 'pele')) continue;
      /* (as entradas saem do cabelo curto: o delas já vem com os quadrados cortados) */
      let A = {}, de = p, m0 = mundo(fonte.j, fonte.j.nodes.indexOf(no));
      if (no.name === 'cabelo_entradas') { const k = fonte.j.nodes.findIndex(e => e.name === 'cabelo_curto'); de = fonte.j.meshes[fonte.j.nodes[k].mesh].primitives[0]; m0 = mundo(fonte.j, k); }
      for (const k in de.attributes) A[k] = ler(fonte, de.attributes[k]);
      let idx = Uint32Array.from(ler(fonte, de.indices));
      antes += j.accessors[q.indices].count / 3;
      if (m === 'pele') { const cantos = I => { const T = []; for (let t = 0; t < I.length; t += 3) { const v = [0, 1, 2].map(k => ir(m0, [...A.POSITION.slice(I[t + k] * 3, I[t + k] * 3 + 3)])); if (v.some(p => p[1] > C.olhos - 0.08)) T.push(v); } return T; }; peleCheia = cantos(idx); idx = pele(idx, A, N); peleFina = cantos(idx); ({ idx, A } = tatuar(idx, A)); }
      else if (CASCA.test(no.name) || no.name === 'cabelo_comprido_nuca') {
        const c = CASCA.test(no.name) ? cabelo(no.name, idx, A, m0, C, N) : mecha(m0, C);
        /* (a peça volta pro lugar do nó dela, que nas entradas não é o do curto) */
        idx = c.idx; A = c.A;
        if (no.name === 'cabelo_entradas') { const m1 = mundo(fonte.j, fonte.j.nodes.indexOf(no)); for (const k in A) for (let i = 0; i < A[k].length; i += 3) A[k].set(voltar(m1, ir(m0, [...A[k].slice(i, i + 3)], k === 'POSITION' ? 1 : 0), k === 'POSITION' ? 1 : 0), i); }
        for (const k of Object.keys(p.attributes)) if (!A[k]) delete p.attributes[k];
      } else { const r = m === 'olho' ? N.olho : N.cabelo; if (r < 1 && idx.length > 180) idx = afinar(idx, A, idx.length / 3 * r, 1, null); }
      depois += idx.length / 3;
      const novo = new Map(), ordem = [], out = new Uint16Array(idx.length);
      idx.forEach((i, t) => { if (!novo.has(i)) { novo.set(i, ordem.length); ordem.push(i); } out[t] = novo.get(i); });
      q.attributes = {};
      const por = (dados, molde) => { j.accessors.push({ ...molde, count: dados.length / TAM[molde.type], min: undefined, max: undefined, bufferView: undefined, byteOffset: undefined }); novos.set(j.accessors.length - 1, dados); return j.accessors.length - 1; };
      for (const k in p.attributes) {
        const a = fonte.j.accessors[p.attributes[k]], d = TAM[a.type], arr = new A[k].constructor(ordem.length * d);
        ordem.forEach((i, t) => { for (let e = 0; e < d; e++) arr[t * d + e] = A[k][i * d + e]; });
        const id = q.attributes[k] = por(arr, a);
        if (k === 'POSITION') { const L = [0, 1, 2].map(e => [...arr].filter((_, t) => t % 3 === e)); j.accessors[id].min = L.map(l => Math.min(...l)); j.accessors[id].max = L.map(l => Math.max(...l)); }
      }
      if (A._TATUAGEM) { const arr = new Float32Array(ordem.length * 3); ordem.forEach((i, t) => arr.set(A._TATUAGEM.subarray(i * 3, i * 3 + 3), t * 3)); q.attributes._TATUAGEM = por(arr, { componentType: 5126, type: 'VEC3' }); }
      q.indices = por(out, { ...fonte.j.accessors[p.indices], componentType: 5123 });
    }
  }
  /* os cortes de malandro: peças que o original não tem, no lugar do cabelo curto */
  const curto = j.nodes.findIndex(q => q.name === 'cabelo_curto'), pai = j.nodes.find(q => (q.children || []).includes(curto)), mc = mundo(j, curto), mat = j.materials.findIndex(m => m.name === 'cabelo');
  for (const { nome, L, I, mix } of fazerCortes(C, [...peleFina, ...peleCheia], N.folga, N.rosto > 500 ? 'perto' : 'longe')) {
    const { A } = guardar(L, I, mc), por = (dados, type, componentType, extra) => { j.accessors.push({ componentType, type, count: dados.length / TAM[type], ...extra }); novos.set(j.accessors.length - 1, dados); return j.accessors.length - 1; };
    const lado = f => [0, 1, 2].map(e => f(...[...A.POSITION].filter((_, t) => t % 3 === e)));
    let k = j.nodes.findIndex(q => q.name === nome);
    if (k < 0) { k = j.nodes.push({ ...j.nodes[curto], name: nome, mesh: j.meshes.push({ name: nome }) - 1 }) - 1; (pai ? pai.children : j.scenes[0].nodes).push(k); }
    j.meshes[j.nodes[k].mesh].primitives = [{ material: mat, indices: por(Uint16Array.from(I), 'SCALAR', 5123),
      attributes: { POSITION: por(A.POSITION, 'VEC3', 5126, { min: lado(Math.min), max: lado(Math.max) }), NORMAL: por(A.NORMAL, 'VEC3', 5126), _MISTURA: por(new Float32Array(mix.flat()), 'VEC2', 5126) } }];
    conta.push(nome.slice(7) + ' ' + I.length / 3);
  }
  console.log('   cortes', conta.join(', '));
  /* o que é usado, na ordem, num bloco só */
  const usa = new Set(), marca = i => { if (i != null) usa.add(i); };
  for (const m of j.meshes) for (const p of m.primitives) { marca(p.indices); Object.values(p.attributes).forEach(marca); }
  for (const s of j.skins) marca(s.inverseBindMatrices);
  const velhos = j.accessors, views = [], pedacos = [], mapa = new Map(); let o = 0;
  const por = (b, extra) => { views.push({ buffer: 0, byteOffset: o, byteLength: b.length, ...extra }); const f = (4 - b.length % 4) % 4; pedacos.push(b, Buffer.alloc(f)); o += b.length + f; return views.length - 1; };
  j.accessors = [...usa].map((i, k) => {
    mapa.set(i, k); const d = novos.get(i) || ler(alvo, i), a = { ...velhos[i] }; delete a.byteOffset;
    a.bufferView = por(Buffer.from(d.buffer, d.byteOffset, d.byteLength)); return a;
  });
  for (const m of j.meshes) for (const p of m.primitives) { p.indices = mapa.get(p.indices); for (const k in p.attributes) p.attributes[k] = mapa.get(p.attributes[k]); }
  for (const s of j.skins) if (s.inverseBindMatrices != null) s.inverseBindMatrices = mapa.get(s.inverseBindMatrices);
  for (const im of j.images) { const v = alvo.j.bufferViews[im.bufferView]; if (im === j.images[0]) { im.bufferView = por(fs.readFileSync(path.join(RAIZ, 'img/pele_tatuada.jpg'))); im.mimeType = 'image/jpeg'; continue; } im.bufferView = por(Buffer.from(alvo.bin.slice(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength))); }
  j.bufferViews = views; j.buffers = [{ byteLength: o }];
  j.asset.extras = { ...j.asset.extras, cabeca: 'ferramentas/afinar_cabeca.mjs' };
  let t = Buffer.from(JSON.stringify(j)); t = Buffer.concat([t, Buffer.alloc((4 - t.length % 4) % 4, 32)]);
  const bin = Buffer.concat(pedacos), cab = Buffer.alloc(12), c1 = Buffer.alloc(8), c2 = Buffer.alloc(8);
  cab.write('glTF'); cab.writeUInt32LE(2, 4); cab.writeUInt32LE(28 + t.length + bin.length, 8);
  c1.writeUInt32LE(t.length, 0); c1.write('JSON', 4); c2.writeUInt32LE(bin.length, 0); c2.write('BIN\0', 4);
  console.log('   triângulos trocados', antes, '→', depois, '(todos os cabelos somados)');
  return Buffer.concat([cab, c1, t, c2, bin]);
}
const ARQ = path.join(RAIZ, 'cenario3d/dados/boneco_glb.js');
let js = fs.readFileSync(ARQ, 'utf8');
const fonte = abrir(fs.readFileSync(path.join(RAIZ, 'img/boneco_leve.glb')));
for (const nome in NIVEIS) {
  const re = new RegExp(`(${nome} = 'data:model/gltf-binary;base64,)([^']+)'`), b = Buffer.from(re.exec(js)[2], 'base64');
  console.log(nome, b.length);
  const novo = refazer(abrir(b), fonte, NIVEIS[nome]);
  console.log('   bytes', novo.length);
  js = js.replace(re, (_, a) => a + novo.toString('base64') + "'");
  if (process.argv[3]) fs.writeFileSync(path.join(process.argv[3], nome + '.glb'), novo);
}
if (!process.argv[4]) fs.writeFileSync(ARQ, js);
