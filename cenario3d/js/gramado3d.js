/* =========================================================
   O GRAMADO (28/12/2026) — a grama, o corte da máquina, o desgaste, a cal e a margem

     import { gramado, chaoDoCampo } from '.../cenario3d/js/gramado3d.js';
     const g = await gramado(THREE, { comp: 105, larg: 68, corte: 'xadrez', estado: 'comum', margem: 5, tipoMargem: 'rala' });
     cena.add(g);                                        // a origem no meio do campo, +X ao longo dele, y = 0 no chão, em metros
     g.getObjectByName('falhas').visible = false;        // as camadas: 'grama', 'falhas', 'linhas', 'margem'

   Não há shader: é textura, cor por vértice e normal. Por isso sai igual na imagem do estádio e no arquivo 3D (GLB), com qualquer material do three.
   AS FAIXAS DO CORTE são a grama deitada pra um lado e pro outro: a NORMAL tomba no sentido em que a máquina andou e a luz faz a diferença (mais um
   nada de brilho na cor, `brilho`, pra faixa não sumir quando o sol vem de lado). O verde é um só.
   As texturas (ferramentas/modelos/gramado.py) ficam em img/texturas/gramado/.
   ========================================================= */
const AQUI = new URL(import.meta.url), PASTA = new URL('../img/texturas/gramado/', AQUI).href;
/* quantos metros cada textura cobre, e a cor média da grama (linear), que o verde pedido compensa */
export const METROS = { grama: 4, rala: 12, terra: 12, sintetica: 3, cal: 8 };
const MEDIA = [0.604, 0.673, 0.571];
export const CORTES = ['atravessado', 'ao_longo', 'xadrez', 'diagonal', 'circulos', 'liso'];
const ESTADOS = { arena: { mancha: 0.55, seco: 0, faixa: 1 }, comum: { mancha: 1, seco: 0.10, faixa: 0.85, falhas: 'falhas_comum' }, castigado: { mancha: 1.5, seco: 0.30, faixa: 0.45, falhas: 'falhas_castigado' } };

const guardadas = new Map();
function textura(THREE, nome, repete) {
  if (!guardadas.has(nome)) guardadas.set(nome, new THREE.TextureLoader().loadAsync(PASTA + nome + '.webp' + AQUI.search).then(t => {
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; if (repete) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }));
  return guardadas.get(nome);
}
/* o ruído de valor, liso, com semente: −1 a 1 */
function ruido(semente) {
  const h = (i, j) => { let n = Math.imul(i, 374761393) + Math.imul(j, 668265263) + Math.imul(semente, 1274126177); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 2147483648 - 1; }, s = t => t * t * (3 - 2 * t);
  return (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = s(x - i), b = s(y - j); return (h(i, j) * (1 - a) + h(i + 1, j) * a) * (1 - b) + (h(i, j + 1) * (1 - a) + h(i + 1, j + 1) * a) * b; };
}
/* a grade de vértices de um retângulo: `pinta(x, z)` devolve { cor: [r, g, b], n: [x, y, z] } */
function malha(THREE, x0, x1, z0, z1, passo, metros, y, pinta, gira) {
  const nx = Math.max(1, Math.round((x1 - x0) / passo)), nz = Math.max(1, Math.round((z1 - z0) / passo)), N = (nx + 1) * (nz + 1), P = new Float32Array(N * 3), Q = new Float32Array(N * 3), C = new Float32Array(N * 3), U = new Float32Array(N * 2), I = new Uint32Array(nx * nz * 6);
  for (let j = 0, k = 0; j <= nz; j++) for (let i = 0; i <= nx; i++, k++) {
    const x = x0 + (x1 - x0) * i / nx, z = z0 + (z1 - z0) * j / nz, v = pinta(x, z); P.set([x, y, z], k * 3); Q.set(v.n || [0, 1, 0], k * 3); C.set(v.cor.map(c => Math.min(1, Math.max(0, c))), k * 3); U.set(gira ? [(x * 0.848 - z * 0.530) / metros, (-x * 0.530 - z * 0.848) / metros] : [x / metros, -z / metros], k * 2);
  }
  for (let j = 0, k = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I.set([a, b, a + 1, a + 1, b, b + 1], k); k += 6; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Q, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(new THREE.BufferAttribute(I, 1)); return g;
}
const luzDa = (r, x, z, k) => 1 + k * (0.050 * r(x / 15, z / 15) + 0.035 * r(x / 4.3 + 40, z / 4.3) + 0.022 * r(x / 1.3, z / 1.3 + 90));
function pintorDaGrama(THREE, o, E, r) {
  const v = new THREE.Color(o.verde), base = [v.r / MEDIA[0], v.g / MEDIA[1], v.b / MEDIA[2]];
  return (x, z, brilho = 0) => { const l = luzDa(r, x, z, E.mancha) * (1 + brilho), s = Math.max(0, E.seco * (1 + 0.9 * r(x / 9 + 7, z / 9 + 3))); return [base[0] * l * (1 + 1.15 * s), base[1] * l * (1 + 0.08 * s), base[2] * l * (1 - 0.10 * s)]; };
}
/* pra que lado a grama deita em cada ponto: [dx, dz], com o tamanho de −1 a 1 já embutido */
function deita(o) {
  const n = o.faixas || Math.max(2, Math.round((o.corte === 'ao_longo' ? o.larg : o.comp) / 5.6)), onda = t => { const f = t - Math.floor(t), e = /diagonal|circulos/.test(o.corte) ? Math.max(0.05, o.passo * 1.1 * n / o.comp) : 0.035, s = Math.floor(t) % 2 ? -1 : 1, b = Math.min(f, 1 - f) / e; return b < 1 ? s * b : s; };
  const A = x => onda((x + o.comp / 2) / o.comp * n + 1000 * 2), nz = o.corte === 'ao_longo' ? n : Math.max(2, Math.round(n * o.larg / o.comp)), B = z => onda((z + o.larg / 2) / o.larg * nz + 2000);
  switch (o.corte) {
    case 'liso': return () => [0, 0, 0];
    case 'ao_longo': return (x, z) => { const s = B(z); return [s, 0, s]; };
    case 'xadrez': return (x, z) => { const a = A(x), b = B(z); return [b * 0.6, a * 0.6, (a + b) / 2]; };
    case 'diagonal': { const t = (o.angulo == null ? -45 : o.angulo) * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), l = o.comp / n; return (x, z) => { const k = onda((x * c + z * s) / l + 2000); return [-s * k, c * k, k]; }; }
    case 'circulos': { const l = o.comp / n; return (x, z) => { const d = Math.hypot(x, z) || 1, k = onda(d / l + 2000); return [-z / d * k, x / d * k, k]; }; }
    default: return (x, z) => { const s = A(x); return [0, s, s]; };
  }
}
/* as linhas do campo: fitas que levam a textura da cal ao comprido */
function fitas(THREE, o, y) {
  const P = [], U = [], I = [], C = o.comp / 2, L = o.larg / 2, e = o.linha / 0.70; let corre = 0;
  const fita = (pts, fecha) => { const n = pts.length, k0 = P.length / 3; for (let i = 0; i < n; i++) { const a = pts[fecha ? (i + n - 2) % (n - 1) : Math.max(0, i - 1)], b = pts[fecha ? (i + 1) % (n - 1) : Math.min(n - 1, i + 1)], q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / q * e, nz = (b[0] - a[0]) / q * e; if (i) corre += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); P.push(pts[i][0] - nx, y, pts[i][1] - nz, pts[i][0] + nx, y, pts[i][1] + nz); U.push(corre / METROS.cal, 0, corre / METROS.cal, 1); if (i) { const k = k0 + i * 2; I.push(k - 2, k - 1, k, k, k - 1, k + 1); } } corre += 0.37; };
  const reta = (x0, z0, x1, z1) => { const d = Math.hypot(x1 - x0, z1 - z0) || 1, ux = (x1 - x0) / d * o.linha, uz = (z1 - z0) / d * o.linha; fita([[x0 - ux, z0 - uz], [x1 + ux, z1 + uz]]); };
  const arco = (cx, cz, r, a0, a1) => { const n = Math.max(8, Math.round(Math.abs(a1 - a0) * r / 0.45)), l = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; l.push([cx + r * Math.cos(a), cz + r * Math.sin(a)]); } fita(l, Math.abs(a1 - a0) > 6.28); };
  const ponto = (x, z) => { const r = Math.max(0.11, o.linha * 1.3) * 0.7 / 0.7; fita([[x - r, z], [x + r, z]].map(p => p)); };
  for (const s of [-1, 1]) { reta(-C, s * L, C, s * L); reta(s * C, -L, s * C, L); }
  reta(0, -L, 0, L); arco(0, 0, 9.15, 0, 2 * Math.PI); ponto(0, 0);
  for (const s of [-1, 1]) {
    for (const [d, w] of [[16.5, 20.16], [5.5, 9.16]]) { const w1 = Math.min(w, L - 1); reta(s * (C - d), -w1, s * (C - d), w1); for (const t of [-1, 1]) reta(s * C, t * w1, s * (C - d), t * w1); }
    const a = Math.acos(5.5 / 9.15), m = s > 0 ? Math.PI : 0; arco(s * (C - 11), 0, 9.15, m - a, m + a); ponto(s * (C - 11), 0);
    for (const t of [-1, 1]) { const q = Math.atan2(-t, -s); arco(s * C, t * L, 1, q - Math.PI / 4, q + Math.PI / 4); }
  }
  const g = new THREE.BufferGeometry(), N = P.length / 3, Q = new Float32Array(N * 3); for (let i = 0; i < N; i++) Q[i * 3 + 1] = 1; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Q, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g;
}
const chapa = (THREE, nome, g, op) => { const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial(op)); m.name = nome; m.material.name = 'gramado_' + nome; m.receiveShadow = true; return m; };
const porCima = { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 };

/* O CAMPO PRONTO.
   comp, larg    o campo, em metros
   corte         um dos CORTES; `faixas`: quantas; `angulo`: o da diagonal, em graus
   estado        'arena' (impecável), 'comum' ou 'castigado'
   bancos        de que lado (z) ficam os bancos, pro desgaste da lateral: -1 ou 1
   margem        a largura da margem: um número ou { n, s, l, o } (n = −z, s = +z, l = +x, o = −x); 0 não põe
   tipoMargem    'grama' (a mesma do campo, sem faixa), 'rala', 'terra' ou 'sintetica'
   linha         a MEIA largura da cal: 0,06 é a de verdade; na vista de cima do jogo a fina some, use de 0,15 a 0,30
   verde         a cor da grama; `forca`: quanto a faixa aparece (1); `semente`: outras manchas
   sol           [x, z]: de que lado vem a luz da cena (só a direção), pra o brilho da cor somar com o da normal na faixa do corte
   passo         o tamanho da malha: 0,5 pra gravar o estádio; 1 ou 1,5 na cena 3D do celular */
export async function gramado(THREE, opc = {}) {
  const o = Object.assign({ comp: 105, larg: 68, corte: 'atravessado', estado: 'comum', bancos: -1, margem: 4, tipoMargem: 'grama', linha: 0.06, verde: '#4b9148', forca: 1, brilho: 0.045, sol: [-0.77, -0.64], semente: 7, passo: 0.5 }, opc);
  const E = ESTADOS[o.estado], G = new THREE.Group(), r = ruido(o.semente), cor = pintorDaGrama(THREE, o, E, r), d = deita(o), K = E.faixa * o.forca, C = o.comp / 2, L = o.larg / 2; G.name = 'gramado';
  if (!E) throw new Error('estado do gramado que não existe: ' + o.estado); if (!CORTES.includes(o.corte)) throw new Error('corte que não existe: ' + o.corte);
  let soma = 0; for (let i = 0; i < 400; i++) { const [a, b, s] = d((i * 0.618034 % 1 - 0.5) * o.comp, (i * 0.754878 % 1 - 0.5) * o.larg); soma += s * (a * o.sol[0] + b * o.sol[1]); } const lado = soma < 0 ? -1 : 1;
  const nomes = ['grama', 'cal', ...(E.falhas ? [E.falhas] : []), ...(o.margem && o.tipoMargem !== 'grama' ? [o.tipoMargem] : [])], T = Object.fromEntries(await Promise.all(nomes.map(async n => [n, await textura(THREE, n, !/falhas/.test(n))])));
  G.add(chapa(THREE, 'grama', malha(THREE, -C, C, -L, L, o.passo, METROS.grama, 0, (x, z) => { const [dx, dz, s] = d(x, z), a = dx * 0.17 * K, b = dz * 0.17 * K, q = Math.hypot(a, 1, b); return { cor: cor(x, z, s * lado * o.brilho * K), n: [a / q, 1 / q, b / q] }; }), { map: T.grama, vertexColors: true }));
  if (E.falhas) { const g = new THREE.PlaneGeometry(o.comp, o.larg); g.rotateX(-Math.PI / 2); if (o.bancos > 0) { const u = g.attributes.uv; for (let i = 0; i < u.count; i++) u.setY(i, 1 - u.getY(i)); } g.translate(0, 0.012, 0); const m = chapa(THREE, 'falhas', g, { map: T[E.falhas], ...porCima }); m.renderOrder = 1; G.add(m); }
  const l = chapa(THREE, 'linhas', fitas(THREE, o, 0.024), { map: T.cal, ...porCima }); l.renderOrder = 2; G.add(l);
  if (o.margem) {
    const m = typeof o.margem === 'number' ? { n: o.margem, s: o.margem, l: o.margem, o: o.margem } : Object.assign({ n: 0, s: 0, l: 0, o: 0 }, o.margem), M = new THREE.Group(), verde = o.tipoMargem === 'grama'; M.name = 'margem';
    const pinta = verde ? (x, z) => ({ cor: cor(x, z, -0.03) }) : (x, z) => { const v = 0.90 * luzDa(r, x, z, 1.6); return { cor: [v, v, v] }; }, mt = new THREE.MeshLambertMaterial({ map: T[verde ? 'grama' : o.tipoMargem], vertexColors: true }); mt.name = 'gramado_margem';
    for (const [x0, x1, z0, z1] of [[-C - m.o, C + m.l, -L - m.n, -L], [-C - m.o, C + m.l, L, L + m.s], [-C - m.o, -C, -L, L], [C, C + m.l, -L, L]]) if (x1 - x0 > 0.01 && z1 - z0 > 0.01) { const q = new THREE.Mesh(malha(THREE, x0, x1, z0, z1, Math.max(o.passo, 0.8), METROS[verde ? 'grama' : o.tipoMargem], 0, pinta, !verde), mt); q.receiveShadow = true; M.add(q); }
    G.add(M);
  }
  return G;
}
/* O CHÃO DE FORMA LIVRE, pra margem que não é retângulo (a pista, o canto redondo): `contorno` e `furos` são listas de [x, z] em metros */
export async function chaoDoCampo(THREE, { contorno, furos = [], tipo = 'rala', y = 0, verde = '#4b9148' }) {
  const s = new THREE.Shape(contorno.map(([x, z]) => new THREE.Vector2(x, -z))); for (const f of furos) s.holes.push(new THREE.Path(f.map(([x, z]) => new THREE.Vector2(x, -z)))); const g = new THREE.ShapeGeometry(s), u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < p.count; i++) u.setXY(i, p.getX(i) / METROS[tipo], p.getY(i) / METROS[tipo]); g.rotateX(-Math.PI / 2); g.translate(0, y, 0);
  const v = new THREE.Color(verde), c = tipo === 'grama' ? new THREE.Color(v.r / MEDIA[0], v.g / MEDIA[1], v.b / MEDIA[2]) : new THREE.Color(0.9, 0.9, 0.9); return chapa(THREE, 'margem', g, { map: await textura(THREE, tipo, true), color: c });
}
