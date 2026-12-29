/* =========================================================
   A CHEGADA AO ESTÁDIO EM 3D, MONTADA NA HORA (29/12/2026)

   O dono: "existem cenas que ainda não são geradas em 3d, precisamos corrigir isso". O Castelão e o Maracanã têm modelo gravado (dados/cena3d_arr3d_*.js). Os outros saem da ficha, pelo mesmo
   gerador da foto de cima (ferramentas/estadios/chegada.mjs): nenhum arquivo novo por estádio, e o que a ficha melhorar aparece aqui sozinho.

   A MÁSCARA É A DA CENA DE CIMA, ampliada pra escala do palco: a parede de perto tira só 0,2% dela no arredor padrão (medido em cinco estádios), e as chegadas, os portões e as filas já
   foram jogados nela.

   O PESO. Tudo vira malha junta por material e por quadra; o detalhe miúdo (a esquadria, a grade, a folha) vai separado, em malhas marcadas `miudo`, e o palco só o desenha de perto.
   ========================================================= */
import * as THREE from '../../js/lib/three-0.160.0/three.module.min.js';
import CORTADAS from '../dados/chegadas3d.js?v=f1d7528797';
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
let pecas = null; const baixar = () => pecas || (pecas = Promise.all([import(GER + 'chegada.mjs'), import(GER + 'leve3d.mjs')]).catch(e => { pecas = null; throw e; }));
/* (o gerador e as fichas descem com o jogo já aberto e parado, pra chegada não esperar por eles) */
export const adiantar = semPlaca => setTimeout(() => (window.requestIdleCallback || (f => f()))(() => baixar().then(([C]) => { if (semPlaca) return C.adiantarPecas(THREE); }).catch(() => {}), { timeout: 20000 }), 5000);
/* monta a cena da ficha F e completa nela o que o palco precisa: a altura das paredes e do piso, e os postes */
export async function montarNaHora(F, semPlaca, inteira) {
  const T = [performance.now()], [C, L] = await baixar(); T.push(performance.now());
  if (semPlaca) C.semRelevo(); const M = await C.montarChegada(THREE, F.base, respira), q = M.quadro, ox = (q.cu || 0) - q.u, oz = -((q.cv || 0) + q.v), cena = new THREE.Scene(); cena.add(M.estadio, M.fora); cena.updateMatrixWorld(true); T.push(performance.now()); await respira();
  const cols = F.largura / CEL, rows = F.altura / CEL; L.porticos(THREE, cena, M.portoes); const G = L.coletar(THREE, cena, ox, oz); T.push(performance.now()); await respira();
  const g = L.grades(G, corridas(F.mascara, cols), cols, rows, CEL / PX); F.alturas = g.alturas; F.pisos = g.pisos; F.postes = M.postes.map(([u, v]) => [(u - ox) * PX, (-v - oz) * PX, (u - ox) * PX, (-v - oz) * PX]).filter(p => p[0] > 0 && p[1] > 0 && p[0] < F.largura && p[1] < F.altura); await respira();
  const raiz = malhas(G, inteira ? 0 : semPlaca ? 60 : 130); T.push(performance.now()); cena.traverse(o => { if (o.geometry) o.geometry.dispose(); });
  raiz.userData.tempos = ['baixar', 'montar', 'juntar', 'malhas'].map((k, i) => k + ' ' + Math.round(T[i + 1] - T[i])).join(', '); return raiz;
}
