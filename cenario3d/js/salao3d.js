/* =========================================================
   salao3d.js — A SEDE E A FESTA COMO CENÁRIO DO PALCO DA BRIGA (29/12/2026)

   O dono: "existem cenas que ainda não são geradas em 3d, precisamos corrigir isso". A sede por dentro (a invasão e a reunião) e a festa de
   aniversário já tinham o modelo em 3D, mas só na vista de cima (sede3d_cena.js e festa3d.js, junto dos bonecos). Aqui o mesmo modelo entra
   no palco da briga (briga3d.js): a câmera, os comandos e o boneco são os de lá.

   · A ESCALA. Estas duas cenas têm 24 px por metro; as outras do palco, 13. `esc` diz quanto, e o palco aumenta junto o boneco e a distância da câmera.
   · A PAREDE CORTADA. Na vista de cima ela some acima de 2,3 m por um corte no material. Aqui o triângulo é cortado de vez, logo acima do miolo
     que a sede já traz: vale pra qualquer material e custa menos.
   · O QUE TAPA A CÂMERA (`alturaEm`) sai do próprio modelo, em casas de 8 px.
   ========================================================= */
import * as THREE from '../../js/lib/three-0.160.0/three.module.min.js';
import { cenarioDaSede } from './sede3d_cena.js?v=430863a26f';
import { cenarioDaFesta } from './festa3d.js?v=430863a26f';

const PX = 24, C = 8;
export const ehSalao = id => id === 'sede-cena' || id === 'festa';

/* corta a malha na altura `y` do mundo: fica o que está embaixo */
function cortar(o, y) {
  const g0 = o.geometry, g = g0.index ? g0.toNonIndexed() : g0, nomes = Object.keys(g.attributes), P = g.attributes.position, v = new THREE.Vector3(), h = new Float32Array(P.count);
  for (let i = 0; i < P.count; i++) h[i] = v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld).y;
  let muda = false; for (let i = 0; i < h.length && !muda; i++) muda = h[i] > y; if (!muda) return;
  const sai = Object.fromEntries(nomes.map(k => [k, []])), ponto = (a, b, f) => { for (const k of nomes) { const A = g.attributes[k], s = A.itemSize; for (let c = 0; c < s; c++) { const p = A.array[a * s + c]; sai[k].push(p + (A.array[b * s + c] - p) * f); } } };
  for (let i = 0; i < P.count; i += 3) {
    const T = [i, i + 1, i + 2], L = []; if (T.every(k => h[k] > y)) continue;
    for (let k = 0; k < 3; k++) { const a = T[k], b = T[(k + 1) % 3]; if (h[a] <= y) L.push([a, a, 0]); if ((h[a] <= y) !== (h[b] <= y)) L.push([a, b, (y - h[a]) / (h[b] - h[a])]); }
    for (let k = 1; k + 1 < L.length; k++) { ponto(...L[0]); ponto(...L[k]); ponto(...L[k + 1]); }
  }
  const n = new THREE.BufferGeometry(); for (const k of nomes) n.setAttribute(k, new THREE.BufferAttribute(new g.attributes[k].array.constructor(sai[k]), g.attributes[k].itemSize, g.attributes[k].normalized));
  if (g !== g0) g.dispose(); g0.dispose(); o.geometry = n; if (!sai.position.length) o.visible = false;
}

/* a altura do que há em cada casa de 8 px, sem o chão */
function alturasDe(raiz, W, H, chao) {
  const cols = Math.ceil(W / C), rows = Math.ceil(H / C), G = new Float32Array(cols * rows), T = [0, 1, 2].map(() => new THREE.Vector3());
  raiz.traverse(o => {
    if (!o.isMesh || !o.visible || [].concat(o.material).some(m => m.transparent)) return; const p = o.geometry.attributes.position, ix = o.geometry.index, n = ix ? ix.count : p.count;
    for (let i = 0; i < n; i += 3) {
      for (let k = 0; k < 3; k++) T[k].fromBufferAttribute(p, ix ? ix.getX(i + k) : i + k).applyMatrix4(o.matrixWorld);
      if (Math.max(T[0].y, T[1].y, T[2].y) < chao) continue; const q = Math.min(400, Math.ceil(Math.max(T[0].distanceTo(T[1]), T[1].distanceTo(T[2]), T[2].distanceTo(T[0])) / (C * .8))) || 1;
      for (let a = 0; a <= q; a++) for (let b = 0; b <= q - a; b++) { const c = q - a - b, x = (T[0].x * a + T[1].x * b + T[2].x * c) / q, z = (T[0].z * a + T[1].z * b + T[2].z * c) / q; if (x < 0 || z < 0 || x >= W || z >= H) continue; const y = (T[0].y * a + T[1].y * b + T[2].y * c) / q, k = (z / C | 0) * cols + (x / C | 0); if (y > G[k]) G[k] = y; }
    }
  });
  return (x, z) => x < 0 || z < 0 || x >= W || z >= H ? 0 : G[(z / C | 0) * cols + (x / C | 0)];
}

/* A CIDADE EM VOLTA: a cena acaba na beira do tabuleiro, e de perto se via o fim do chão. O chão segue e umas fileiras de casa fecham o horizonte (duas malhas só) */
function emVolta(W, H, rua) {
  const g = new THREE.Group(), L = 260 * PX, chao = new THREE.Mesh(new THREE.PlaneGeometry(L, L).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#7f776a' })); chao.position.set(W / 2, -3, H / 2); g.add(chao);
  if (rua) { const r = new THREE.Mesh(new THREE.PlaneGeometry(L, rua[1] - rua[0]).rotateX(-Math.PI / 2), new THREE.MeshLambertMaterial({ color: '#4b4b4d' })); r.position.set(W / 2, -2, (rua[0] + rua[1]) / 2); g.add(r); }
  const sorte = i => { const q = Math.sin(i * 127.1) * 43758.5453; return q - Math.floor(q); }, casas = []; let n = 0;
  for (let l = 0; l < 9; l++) for (let c = 0; c < 20; c++) { const x = W / 2 + (c - 9.5) * 9.5 * PX, z = H / 2 + (l - 4) * 15 * PX, w = 8.6 * PX, d = 10 * PX; n++;
    if (x + w / 2 > -PX && x - w / 2 < W + PX && z + d / 2 > -PX && z - d / 2 < H + 4 * PX) continue; if (rua && z + d / 2 > rua[0] && z - d / 2 < rua[1]) continue; casas.push([x, z, w, d, (sorte(n) < .3 ? 5.8 : 3.1) * PX, n]); }
  const cx = new THREE.BoxGeometry(1, 1, 1).translate(0, .5, 0), cor = new THREE.Color(), M = new THREE.Matrix4(), PAREDE = ['#d8cdb4', '#c9b79a', '#b8c4b0', '#d3b8a4', '#c2c0b8', '#a9b4bd'], TELHA = ['#9c5a3c', '#8a4f36', '#a7643f', '#8f8a80'];
  const casa = new THREE.InstancedMesh(cx, new THREE.MeshLambertMaterial(), casas.length), telha = new THREE.InstancedMesh(cx, new THREE.MeshLambertMaterial(), casas.length);
  casas.forEach(([x, z, w, d, h, i], k) => { M.makeScale(w, h, d).setPosition(x, 0, z); casa.setMatrixAt(k, M); casa.setColorAt(k, cor.set(PAREDE[Math.floor(sorte(i + .3) * 6)])); M.makeScale(w * 1.05, .25 * PX, d * 1.05).setPosition(x, h, z); telha.setMatrixAt(k, M); telha.setColorAt(k, cor.set(TELHA[Math.floor(sorte(i + .7) * 4)])); });
  g.add(casa, telha); return g;
}

export async function cenarioDoSalao(D, { PROC, deProcessador }) {
  const sede = D.id === 'sede-cena', W = D.largura, H = D.altura, raiz = sede ? cenarioDaSede(D, true) : cenarioDaFesta(D); if (!raiz) throw new Error('sem cenário: ' + D.id);
  if (raiz.userData.pronto) await raiz.userData.pronto;
  const T = D.sedeNoTabuleiro, volta = emVolta(W, H, sede ? [T.y + T.h + 2.2 * PX, H + 2 * PX] : null), novos = []; raiz.updateMatrixWorld(true);
  const pes = raiz.userData.alturaEm || (() => 0), alto = 2.17 * PX;
  if (sede) raiz.traverse(o => { if (o.isMesh && o.parent && o.parent.name !== 'entorno' && o.name !== 'entorno') cortar(o, alto); });
  raiz.updateMatrixWorld(true); const altura = alturasDe(raiz, W, H, .3 * PX);
  raiz.add(volta); raiz.name = 'salao';
  const troca = new Map(); raiz.traverse(o => {
    if (!o.isMesh) return;
    /* (o telão e a faixa têm luz própria: com a do palco por cima estouravam em branco) */
    if (o.material.emissiveMap) { let n = troca.get(o.material); if (!n) { n = new THREE.MeshBasicMaterial({ map: o.material.map, color: '#b4b4b4' }); troca.set(o.material, n); novos.push(n); } o.material = n; return; }
    o.castShadow = o.receiveShadow = !o.material.transparent && !o.isInstancedMesh; if (!PROC || Array.isArray(o.material) || o.material.isMeshBasicMaterial) return;
    let n = troca.get(o.material); if (!n) { n = deProcessador(o.material); if (n.map) n.map.anisotropy = 1; troca.set(o.material, n); novos.push(n); } o.material = n;
  });
  let antes = 0; const emPaz = () => { const J = window.TO && TO.diaJogo && TO.diaJogo.J; return !sede && !(J && !J.paz); };
  return {
    grupo: raiz, esc: PX / 13, postes: sede ? [{ x: T.x + T.w * .85, z: T.y + T.h + 2.2 * PX - 8, lx: T.x + T.w * .85, lz: T.y + T.h + 2.2 * PX - 8 - 1.7 * PX, ly: 7.3 * PX }] : [], acesas: [], abre: false, noiteFechada: !!D.noite || !sede, claro: !sede, 
    /* (na festa em paz a câmera chega perto e olha 7 m à frente, pro palco; estourou a briga, volta a seguir o bonde) */
    get longe() { return emPaz() ? 10 : 20; }, get aperta() { return emPaz() ? .66 : 1; }, get adiante() { return emPaz() ? 7 * PX : 0; },
    /* a festa se vê do meio do povo, olhando pro palco; a reunião, do portão pra dentro */
    doCampo: () => sede && !D.reuniao ? null : 0, salao: true, alturaEm: altura, pisoEm: pes,
    dentroDe: (x, y) => sede ? x > T.x && x < T.x + T.w && y > T.y && y < T.y + T.h : false,
    ondas(t) { const f = raiz.userData.aCadaQuadro, J = window.TO && TO.diaJogo && TO.diaJogo.J; if (f && J) f(J, Math.min(.1, t - antes)); antes = t; /* (sem briga, sem anel no pé) */ if (J) J.semAnel = !!J.paz; },
    liberar() { volta.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } }); raiz.remove(volta); for (const n of novos) n.dispose(); }
  };
}
