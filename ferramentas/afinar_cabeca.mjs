/* REFAZ A PELE, O ROSTO E OS CABELOS DOS DOIS NÍVEIS DO BONECO DO JOGO
   (cenario3d/dados/boneco_glb.js) a partir do original, img/boneco_leve.glb.

   O dono, 22/12/2026: "ficou esquisito os rostos dos bonecos, porque é?
   parece cena de terror". A afinação de antes juntava os triângulos sem olhar
   o desenho da pele: a sobrancelha esticava até a orelha, a pálpebra fechava
   por cima do olho, a boca abria, e o cabelo comprido virava um triângulo.
   Aqui o afinador pesa a UV e a normal (`simplifyWithAttributes`), só usa
   vértice que existe no original, e a cabeça, as mãos e o resto do corpo têm
   conta separada: o rosto fica com quase tudo que tinha.

   A roupa, o tênis e os acessórios do corpo ficam como estavam.

   Uso (numa pasta com `npm i meshoptimizer@0.22.0`):
     node ferramentas/afinar_cabeca.mjs <pasta com node_modules>            */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL, fileURLToPath } from 'node:url';
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { MeshoptSimplifier: M } = await import(pathToFileURL(path.resolve(process.argv[2] || '.', 'node_modules/meshoptimizer/meshopt_simplifier.module.js')));
await M.ready; M.useExperimentalFeatures = true;

/* triângulos por parte da pele, e quanto fica de cada cabelo e do olho */
const NIVEIS = {
  bonecoPertoGLB: { rosto: 900, nuca: 360, maos: 520, corpo: 420, cabelo: 1, olho: 1, folga: 0.002 },
  bonecoLongeGLB: { rosto: 380, nuca: 230, maos: 200, corpo: 230, cabelo: 0.6, olho: 0.45, folga: 0.0045 }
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
/* os fiapos do cabelo: pedaços soltos que sobraram no nariz e na orelha */
function semFiapos(idx, P) {
  const n = P.length / 3, dono = new Map(), pai = Array.from({ length: n }, (_, i) => i), raiz = i => { while (pai[i] !== i) i = pai[i] = pai[pai[i]]; return i; };
  for (let i = 0; i < n; i++) { const k = [0, 1, 2].map(e => Math.round(P[i * 3 + e] * 1e4)).join(); if (dono.has(k)) pai[raiz(i)] = raiz(dono.get(k)); else dono.set(k, i); }
  for (let t = 0; t < idx.length; t += 3) { pai[raiz(idx[t])] = raiz(idx[t + 1]); pai[raiz(idx[t + 2])] = raiz(idx[t + 1]); }
  const conta = new Map(); for (let t = 0; t < idx.length; t += 3) conta.set(raiz(idx[t]), (conta.get(raiz(idx[t])) || 0) + 1);
  const maior = Math.max(...conta.values());
  return idx.filter((_, k) => conta.get(raiz(idx[k - k % 3])) > maior * 0.15);
}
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
/* o GLB de novo, com as peças trocadas e sem os pedaços que ninguém usa mais */
function refazer(alvo, fonte, N) {
  const j = alvo.j, novos = new Map();                       // accessor → {dados, tipo}
  let antes = 0, depois = 0;
  for (const no of fonte.j.nodes) {
    if (no.mesh == null || !REFAZ.test(no.name)) continue;
    const meu = j.nodes.find(q => q.name === no.name); if (!meu) continue;
    /* (a mecha comprida nasceu no meio do pescoço, na frente da orelha: vai pra trás dele) */
    if (no.name === 'cabelo_comprido_nuca') meu.translation = [no.translation[0], no.translation[1], no.translation[2] - 0.045];
    const P = fonte.j.meshes[no.mesh].primitives, Q = j.meshes[meu.mesh].primitives, nome = (q, p) => q.materials[p.material].name;
    for (const p of P) {
      const m = nome(fonte.j, p), q = Q.find(e => nome(j, e) === m);
      if (!q || (no.name === 'corpo' && m !== 'pele')) continue;
      const A = {}; for (const k in p.attributes) A[k] = ler(fonte, p.attributes[k]);
      let idx = Uint32Array.from(ler(fonte, p.indices));
      antes += j.accessors[q.indices].count / 3;
      if (m === 'pele') idx = pele(idx, A, N);
      else { if (/^cabelo_/.test(no.name)) idx = semFiapos(idx, A.POSITION);
        const r = m === 'olho' ? N.olho : N.cabelo; if (r < 1 && idx.length > 180) idx = afinar(idx, A, idx.length / 3 * r, 1, null); }
      depois += idx.length / 3;
      /* (a cabeça e o cabelo afinados se cruzavam, e a pele furava o raspado: o cabelo sai uns milímetros) */
      if (/^cabelo_/.test(no.name) && !/nuca/.test(no.name)) A.POSITION = A.POSITION.map((v, i) => v + A.NORMAL[i] * N.folga);
      const novo = new Map(), de = [], out = new Uint16Array(idx.length);
      idx.forEach((i, t) => { if (!novo.has(i)) { novo.set(i, de.length); de.push(i); } out[t] = novo.get(i); });
      q.attributes = {};
      const por = (dados, molde) => { j.accessors.push({ ...molde, count: dados.length / TAM[molde.type], min: undefined, max: undefined, bufferView: undefined, byteOffset: undefined }); novos.set(j.accessors.length - 1, dados); return j.accessors.length - 1; };
      for (const k in p.attributes) {
        const a = fonte.j.accessors[p.attributes[k]], d = TAM[a.type], arr = new A[k].constructor(de.length * d);
        de.forEach((i, t) => { for (let e = 0; e < d; e++) arr[t * d + e] = A[k][i * d + e]; });
        const id = q.attributes[k] = por(arr, a);
        if (k === 'POSITION') { const L = [0, 1, 2].map(e => [...arr].filter((_, t) => t % 3 === e)); j.accessors[id].min = L.map(l => Math.min(...l)); j.accessors[id].max = L.map(l => Math.max(...l)); }
      }
      q.indices = por(out, { ...fonte.j.accessors[p.indices], componentType: 5123 });
    }
  }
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
  for (const im of j.images) { const v = alvo.j.bufferViews[im.bufferView]; im.bufferView = por(Buffer.from(alvo.bin.slice(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength))); }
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
