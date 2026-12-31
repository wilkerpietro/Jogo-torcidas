/* =========================================================
   A CHEGADA AO ESTÁDIO EM 3D, MONTADA NA HORA (29/12/2026)

   O dono: "existem cenas que ainda não são geradas em 3d, precisamos corrigir isso". O Castelão e o Maracanã têm modelo gravado (dados/cena3d_arr3d_*.js). Os outros saem da ficha, pelo mesmo
   gerador da foto de cima (ferramentas/estadios/chegada.mjs): nenhum arquivo novo por estádio, e o que a ficha melhorar aparece aqui sozinho.

   A MÁSCARA É A DA CENA DE CIMA, ampliada pra escala do palco: a parede de perto tira só 0,2% dela no arredor padrão (medido em cinco estádios), e as chegadas, os portões e as filas já
   foram jogados nela.

   O PESO. Tudo vira malha junta por material e por quadra; o detalhe miúdo (a esquadria, a grade, a folha) vai separado, em malhas marcadas `miudo`, e o palco só o desenha de perto.
   ========================================================= */
import * as THREE from '../../js/lib/three-0.160.0/three.module.min.js';
import CORTADAS from '../dados/chegadas3d.js?v=8c302157ba';
const GER = '../../ferramentas/estadios/', PX = 13, CEL = 8;

const corridas = (txt, cols) => { const l = txt.split(';'), g = new Uint8Array(l.length * cols); l.forEach((q, r) => { let k = 0, v = 0; for (const n of q.split(',')) { if (v) g.fill(1, r * cols + k, r * cols + k + (+n)); k += +n; v ^= 1; } }); return g; };
/* (o carimbo da cena de cima: muda quando ela é regravada com outro chão) */
export const carimbo = R => { let h = 5381; for (const x of [R.mascara, JSON.stringify([R.entradas, R.spawns])]) for (let i = 0; i < x.length; i++) h = (h * 33 ^ x.charCodeAt(i)) >>> 0; return h.toString(36); };
/* a ficha da cena no palco, na hora e sem baixar nada: o tamanho e a máscara saem da cena de cima */
export function fichaDaChegada(base, R, semCorte) {
  /* (onde a parede de perto fecha mais de 1% do chão, ou um portão, vale a máscara cortada de ferramentas/estadios/mascaras3d.js — se for da cena de agora) */
  const X = !semCorte && CORTADAS[base]; if (X && X.cena === carimbo(R)) return { id: base + '-3d', base, arredores: true, naHora: true, nome: R.nome, largura: X.largura, altura: X.altura, celula: CEL, escala: PX, mascara: X.mascara, imagem: R.imagem, postes: [] };
  const c0 = Math.round(R.largura / R.celula), r0 = Math.round(R.altura / R.celula), m0 = corridas(R.mascara, c0), cols = Math.round(R.largura / R.escala * PX / CEL), rows = Math.round(R.altura / R.escala * PX / CEL), linhas = [];
  for (let r = 0; r < rows; r++) { const a = Math.min(r0 - 1, Math.floor((r + .5) * r0 / rows)) * c0, l = []; let v = 0, n = 0; for (let c = 0; c < cols; c++) { const x = m0[a + Math.min(c0 - 1, Math.floor((c + .5) * c0 / cols))]; if (x !== v) { l.push(n); n = 0; v = x; } n++; } l.push(n); linhas.push(l.join(',')); }
  return { id: base + '-3d', base, arredores: true, naHora: true, nome: R.nome, largura: cols * CEL, altura: rows * CEL, celula: CEL, escala: PX, mascara: linhas.join(';'), imagem: R.imagem, postes: [] };
}

/* os grupos do leve3d viram malhas: por quadra (`quadra` 0: tudo junto, que a rua_junta3d.js divide do jeito dela), com o miúdo à parte, e o ponto repetido de triângulos vizinhos aproveitado */
function malhas(grupos, quadra) {
  const raiz = new THREE.Group(), MIUDO = .6; let nm = 0;
  for (const G of grupos) { const m = G.m, n = G.p.length / 9; if (!n) continue;
    const base = m.isMeshBasicMaterial && !G.chapado ? new THREE.MeshBasicMaterial() : new THREE.MeshStandardMaterial({ roughness: G.chapado ? (G.liso ? .45 : .92) : m.roughness == null ? .95 : m.roughness, metalness: G.chapado ? 0 : m.metalness || 0 });
    base.vertexColors = true; base.side = THREE.DoubleSide; if (G.brilho) base.emissive.copy(m.emissive);
    if (!G.chapado) { const limpa = t => { if (!t) return null; const q = t.clone(); q.repeat.set(1, 1); q.offset.set(0, 0); q.rotation = 0; q.needsUpdate = true; return q; }; base.map = limpa(m.map); if (!m.isMeshBasicMaterial) { base.normalMap = limpa(m.normalMap); if (m.normalScale) base.normalScale.copy(m.normalScale); } base.transparent = m.transparent; base.opacity = m.opacity; base.alphaTest = m.alphaTest; base.depthWrite = m.depthWrite; }
    const nome = (G.chapado ? 'cor' : 'foto') + nm++, fino = base.clone(); base.name = nome; fino.name = 'miudo_' + nome;
    const P = G.p, N = G.n, Q = G.c, V = G.com ? G.u : null, cestos = new Map();
    for (let t = 0; t < n; t++) { const o = t * 9, x0 = P[o], y0 = P[o + 1], z0 = P[o + 2], x1 = P[o + 3], y1 = P[o + 4], z1 = P[o + 5], x2 = P[o + 6], y2 = P[o + 7], z2 = P[o + 8], q = Math.max((x0 - x1) ** 2 + (y0 - y1) ** 2 + (z0 - z1) ** 2, (x1 - x2) ** 2 + (y1 - y2) ** 2 + (z1 - z2) ** 2, (x2 - x0) ** 2 + (y2 - y0) ** 2 + (z2 - z0) ** 2);
      const mi = (q < MIUDO * MIUDO || (G.solto && y0 < 1.6)) ? 1 : 0, L = mi ? quadra / 2 : quadra, k = quadra ? (mi * 4096 + Math.floor(x0 / L) + 1024) * 4096 + Math.floor(z0 / L) + 1024 : mi; let l = cestos.get(k); if (!l) cestos.set(k, l = { mi, l: [] }); l.l.push(t); }
    for (const { mi, l } of cestos.values()) { const nt = l.length * 3, pos = new Float32Array(nt * 3), nor = new Int8Array(nt * 3), cor = new Uint16Array(nt * 3), uv = V && new Float32Array(nt * 2), ix = new Uint32Array(nt), ua = new Int32Array(6).fill(-1), uq = new Int32Array(6); let i = 0, tot = 0, gira = 0;
      for (const t of l) for (let j = 0; j < 3; j++) { const a = (t * 3 + j) * 3, u = (t * 3 + j) * 2; let achou = -1;
        for (let z = 0; z < 6; z++) { const b = ua[z]; if (b < 0 || P[a] !== P[b] || P[a + 1] !== P[b + 1] || P[a + 2] !== P[b + 2] || N[a] !== N[b] || N[a + 1] !== N[b + 1] || N[a + 2] !== N[b + 2] || Q[a] !== Q[b] || Q[a + 1] !== Q[b + 1]) continue; const c = b / 3 * 2; if (!V || (V[u] === V[c] && V[u + 1] === V[c + 1])) { achou = uq[z]; break; } }
        if (achou < 0) { achou = tot++; for (let z = 0; z < 3; z++) { pos[achou * 3 + z] = P[a + z]; nor[achou * 3 + z] = N[a + z] * 127; cor[achou * 3 + z] = Math.min(1, Q[a + z]) * 65535; } if (V) { uv[achou * 2] = V[u]; uv[achou * 2 + 1] = V[u + 1]; } ua[gira] = a; uq[gira] = achou; gira = (gira + 1) % 6; }
        ix[i++] = achou; }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos.slice(0, tot * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor.slice(0, tot * 3), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(cor.slice(0, tot * 3), 3, true)); if (V) g.setAttribute('uv', new THREE.BufferAttribute(uv.slice(0, tot * 2), 2));
      g.setIndex(new THREE.BufferAttribute(tot < 65536 ? new Uint16Array(ix) : ix, 1)); const o = new THREE.Mesh(g, mi ? fino : base); o.name = o.material.name; if (mi) o.userData.miudo = true; raiz.add(o); } }
  return raiz;
}

const respira = () => new Promise(r => setTimeout(r, 0));
let pecas = null;
export const baixar = () => pecas || (pecas = Promise.all([import(GER + 'chegada.mjs'), import(GER + 'leve3d.mjs')]).catch(e => { pecas = null; throw e; }));
/* (o gerador e as fichas descem com o jogo já aberto e parado, pra chegada não esperar por eles) */
export const adiantar = semPlaca => setTimeout(() => (window.requestIdleCallback || (f => f()))(() => (semPlaca ? pedir({}) : baixar()).catch(() => {}), { timeout: 20000 }), 5000);
/* monta a cena da ficha F e completa nela o que o palco precisa: a altura das paredes e do piso, e os postes */
export async function montarNaHora(F, semPlaca, inteira) {
  const T = [performance.now()], [C, L] = await baixar(); T.push(performance.now());
  if (semPlaca) C.semRelevo(); const M = await C.montarChegada(THREE, F.base, respira), q = M.quadro, ox = (q.cu || 0) - q.u, oz = -((q.cv || 0) + q.v), cena = new THREE.Scene(); cena.add(M.estadio, M.fora); cena.updateMatrixWorld(true); T.push(performance.now()); await respira();
  const cols = F.largura / CEL, rows = F.altura / CEL; L.porticos(THREE, cena, M.portoes); const G = L.coletar(THREE, cena, ox, oz); T.push(performance.now()); await respira();
  const g = L.grades(G, corridas(F.mascara, cols), cols, rows, CEL / PX); F.alturas = g.alturas; F.pisos = g.pisos; F.postes = M.postes.map(([u, v]) => [(u - ox) * PX, (-v - oz) * PX, (u - ox) * PX, (-v - oz) * PX]).filter(p => p[0] > 0 && p[1] > 0 && p[0] < F.largura && p[1] < F.altura); await respira();
  const raiz = malhas(G, inteira ? 0 : semPlaca ? 60 : 130); T.push(performance.now()); cena.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  raiz.userData.tempos = ['baixar', 'montar', 'juntar', 'malhas'].map((k, i) => k + ' ' + Math.round(T[i + 1] - T[i])).join(', '); return raiz;
}

/* ---------- a segunda linha do navegador (chegada_linha.js): a mesma montagem, sem parar a página ---------- */
let linha = null, nPedido = 0; const esperam = new Map();
function abrirLinha() {
  if (linha) return linha;
  linha = new Worker(new URL('./chegada_linha.js?v=8c302157ba', import.meta.url), { type: 'module' });
  linha.onmessage = e => { const q = esperam.get(e.data.n); if (!q) return; if (e.data.grupo) { q.grupos.push(e.data.grupo); return; } esperam.delete(e.data.n); if (e.data.erro) q.no(new Error(e.data.erro)); else q.ok(e.data); };
  linha.onerror = e => { const l = [...esperam.values()]; esperam.clear(); linha = null; for (const q of l) q.no(new Error('a segunda linha caiu: ' + (e.message || 'sem motivo'))); };
  return linha;
}
const pedir = o => new Promise((ok, no) => { const n = ++nPedido, l = abrirLinha(), q = { grupos: [] }; esperam.set(n, { ok: r => { r.grupos = q.grupos; ok(r); }, no, grupos: q.grupos }); l.postMessage({ n, ...o }); });
/* a cena da ficha F com a rua já junta: em `userData.rua`, as contas (rua_junta3d.js); em `raiz`, só o que ficou de fora delas; em `userData.fora`, a altura das casas da beira */
export async function montarNaLinha(F, M) {
  const r = await pedir({ F, M }); Object.assign(F, r.ficha); const raiz = new THREE.Group(); await respira();
  const fotos = r.fotos.map(f => { const t = new THREE.Texture(f.imagem); t.flipY = false; t.wrapS = f.wrapS; t.wrapT = f.wrapT; t.colorSpace = f.cor; t.needsUpdate = true; return t; });
  const mats = r.materiais.map(d => { const m = d.luz ? new THREE.MeshBasicMaterial() : new THREE.MeshStandardMaterial({ roughness: d.aspereza, metalness: d.metal }); m.name = d.nome; m.vertexColors = d.cores; m.color.fromArray(d.cor); m.side = d.side; if (d.brilho) m.emissive.setHex(d.brilho); if (d.foto >= 0) m.map = fotos[d.foto]; m.transparent = d.transparent; m.opacity = d.opacity; m.alphaTest = d.alphaTest; m.depthWrite = d.depthWrite; return m; });
  for (const o of r.malhas) { const g = new THREE.BufferGeometry(); for (const [k, a, d, n] of o.pontos) g.setAttribute(k, new THREE.BufferAttribute(a, d, n)); g.setIndex(new THREE.BufferAttribute(o.lista, 1)); const q = new THREE.Mesh(g, mats[o.material]); q.name = q.material.name; if (o.miudo) q.userData.miudo = true; q.applyMatrix4(new THREE.Matrix4().fromArray(o.lugar)); raiz.add(q); }
  raiz.userData.rua = { grupos: r.grupos, fixas: new Set() }; raiz.userData.fora = r.fora; raiz.userData.grades = r.grades; await respira(); raiz.userData.tempos = r.tempos; return raiz;
}

/* ---------- o que se conta nas malhas prontas, na página ou na segunda linha ---------- */
/* OS FIOS DE LUZ, sem placa: têm 3 cm, menos que um ponto da tela, e viravam pontinhos pretos piscando no céu e na rua. Sai o triângulo comprido e fino que
   está acima de 3 m (o fio, o varal); a grade e o poste ficam */
export function semFios(raiz, M) {
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), L = new THREE.Vector3(), Q = new THREE.Vector3(); let fora = 0;
  raiz.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || !o.geometry.index || o.geometry.groups.length) return;
    const ix = o.geometry.index, p = o.geometry.attributes.position, fica = [];
    for (let i = 0; i < ix.count; i += 3) {
      const a = ix.getX(i), b = ix.getX(i + 1), c = ix.getX(i + 2);
      A.fromBufferAttribute(p, a).applyMatrix4(o.matrixWorld);
      if (A.y > 3 * M) {
        B.fromBufferAttribute(p, b).applyMatrix4(o.matrixWorld); C.fromBufferAttribute(p, c).applyMatrix4(o.matrixWorld);
        const m = Math.max(A.distanceToSquared(B), B.distanceToSquared(C), C.distanceToSquared(A)) ** 0.5, area2 = L.subVectors(B, A).cross(Q.subVectors(C, A)).length();
        if (m > 1.2 * M && area2 / m < 0.055 * M && Math.min(A.y, B.y, C.y) > 3 * M) { fora++; continue; }
      }
      fica.push(a, b, c);
    }
    if (fica.length === ix.count) return;
    const g = new THREE.BufferGeometry(); for (const k in o.geometry.attributes) g.setAttribute(k, o.geometry.attributes[k]);
    g.setIndex(p.count < 65536 ? new THREE.Uint16BufferAttribute(fica, 1) : new THREE.Uint32BufferAttribute(fica, 1)); o.geometry = g; if (!fica.length) o.visible = false;
  });
  return fora;
}
/* AS CASAS DE FORA DO MAPA (28/12/2026): o modelo tem casa até uns 30 m além da beira da cena, mas o mapa de alturas para na beira. Com o líder num beco do canto, a câmera
   ia pra trás dele, fora do mapa, e ficava dentro de uma casa que ela não sabia que existia. Aqui a altura do que há lá fora, em casas de 1 m, tirada do próprio modelo */
const L_FORA = 13;
/* (numa grade do tamanho do modelo: por nome de casa, a conta levava 1,7 s no Allianz) */
export const foraEm = (f, x, z) => { const c = Math.floor(x / L_FORA) - f.x0, r = Math.floor(z / L_FORA) - f.z0; return c < 0 || r < 0 || c >= f.w || r >= f.h ? 0 : f.g[r * f.w + c]; };
export function alturasDeFora(raiz, W, H, M) {
  const cx = new THREE.Box3().setFromObject(raiz), x0 = Math.floor(cx.min.x / L_FORA) - 1, z0 = Math.floor(cx.min.z / L_FORA) - 1, w0 = cx.isEmpty() ? 1 : Math.min(4000, Math.floor(cx.max.x / L_FORA) - x0 + 2), h0 = cx.isEmpty() ? 1 : Math.min(4000, Math.floor(cx.max.z / L_FORA) - z0 + 2), g = new Float32Array(w0 * h0);
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), sai = p => p.x < 0 || p.z < 0 || p.x > W || p.z > H;
  raiz.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || !o.geometry.index || o.userData.miudo || [].concat(o.material).some(m => m.alphaTest > 0)) return;
    const ix = o.geometry.index, p = o.geometry.attributes.position;
    for (let i = 0; i < ix.count; i += 3) {
      A.fromBufferAttribute(p, ix.getX(i)).applyMatrix4(o.matrixWorld); B.fromBufferAttribute(p, ix.getX(i + 1)).applyMatrix4(o.matrixWorld); C.fromBufferAttribute(p, ix.getX(i + 2)).applyMatrix4(o.matrixWorld);
      if (Math.max(A.y, B.y, C.y) < 2.2 * M || !(sai(A) || sai(B) || sai(C))) continue;
      const n = Math.min(60, Math.ceil(Math.max(A.distanceTo(B), B.distanceTo(C), C.distanceTo(A)) / (0.8 * M)));
      if (Math.max(A.distanceTo(B), B.distanceTo(C), C.distanceTo(A)) < 0.6 * M) continue;
      for (let u = 0; u <= n; u++) for (let v = 0; v <= n - u; v++) { const w = n - u - v, x = (A.x * u + B.x * v + C.x * w) / n, z = (A.z * u + B.z * v + C.z * w) / n; if (x >= 0 && z >= 0 && x <= W && z <= H) continue; const y = (A.y * u + B.y * v + C.y * w) / n, c = Math.floor(x / L_FORA) - x0, r = Math.floor(z / L_FORA) - z0; if (c < w0 && r < h0 && y > g[r * w0 + c]) g[r * w0 + c] = y; }
    }
  });
  return { x0, z0, w: w0, h: h0, g };
}
/* a grade em corridas (`valor*vezes`) aberta em números */
export function lerGrade(txt, cols, rows) {
  const a = new Float32Array(cols * rows);
  String(txt || '').split(';').forEach((linha, r) => {
    if (r >= rows) return;
    let k = 0;
    for (const p of linha.split(',')) {
      const i = p.indexOf('*'), v = +(i < 0 ? p : p.slice(0, i)), n = i < 0 ? 1 : +p.slice(i + 1);
      a.fill(v, r * cols + k, r * cols + Math.min(cols, k + n)); k += n;
    }
  });
  return a;
}
/* AS MIUDEZAS, sem placa (28/12/2026): cadeira, bicicleta, lixeira, barra de grade. Juntas são mais da metade dos triângulos da rua, e a mais de 45 m cada uma tem
   dois ou três pontos na tela: custam igual e viram ruído. Aqui cada malha é separada em duas pelo tamanho do pedaço solto (menos de 1,8 m na diagonal é miudeza);
   as miúdas vão pra pedaços de 30 m, e o `peloLonge` esconde os que ficam longe da câmera */
const CHAO = /^(asfalto|calcada|intertravado|terra|grama|paralelepipedo|viela|quadra|quadra_az|concreto)(\.\d+)?$/;
export function separarMiudezas(raiz, M) {
  const v = new THREE.Vector3(), feitas = [];
  raiz.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || !o.geometry.index || o.geometry.groups.length || o.geometry.index.count < 360 || [].concat(o.material).some(m => m.alphaTest > 0 || m.transparent || CHAO.test(m.name || ''))) return;
    const g = o.geometry, ix = g.index, p = g.attributes.position, canto = new Map(), de = new Int32Array(p.count).fill(-1), pai = [], raizDe = i => { while (pai[i] !== i) i = pai[i] = pai[pai[i]]; return i; };
    const c = i => { if (de[i] < 0) { const k = p.getX(i).toFixed(3) + '|' + p.getY(i).toFixed(3) + '|' + p.getZ(i).toFixed(3); let q = canto.get(k); if (q === undefined) { q = pai.length; pai.push(q); canto.set(k, q); } de[i] = q; } return de[i]; };
    for (let i = 0; i < ix.count; i += 3) { const a = raizDe(c(ix.getX(i))), b = raizDe(c(ix.getX(i + 1))); pai[b] = a; pai[raizDe(c(ix.getX(i + 2)))] = a; }
    const caixa = new Map(); for (let i = 0; i < p.count; i++) { if (de[i] < 0) continue; const k = raizDe(de[i]); let q = caixa.get(k); if (!q) caixa.set(k, q = new THREE.Box3()); q.expandByPoint(v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)); }
    const miudo = new Set(); for (const [k, q] of caixa) if (q.getSize(v).length() < 1.8 * M) miudo.add(k);
    const A = [], B = []; for (let i = 0; i < ix.count; i += 3) (miudo.has(raizDe(de[ix.getX(i)])) ? B : A).push(ix.getX(i), ix.getX(i + 1), ix.getX(i + 2));
    if (B.length >= 180) feitas.push([o, A, B]);
  });
  for (const [o, A, B] of feitas) {
    const nova = l => { const q = new THREE.BufferGeometry(); for (const k in o.geometry.attributes) q.setAttribute(k, o.geometry.attributes[k]); q.setIndex(o.geometry.attributes.position.count < 65536 ? new THREE.Uint16BufferAttribute(l, 1) : new THREE.Uint32BufferAttribute(l, 1)); return q; };
    const m = new THREE.Mesh(nova(B), o.material); m.name = o.name; m.userData.miudo = true; m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale); o.parent.add(m);
    if (A.length) o.geometry = nova(A); else o.parent.remove(o);
  }
  raiz.updateMatrixWorld(true);
}
