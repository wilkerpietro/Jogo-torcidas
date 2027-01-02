/* =========================================================
   A CENA DE ARREDORES LEVE, PRO PALCO 3D (28/12/2026)

   A cena da foto de cima tem até mil malhas, uma chamada de desenho cada, e o estádio inteiro por dentro. Aqui:
   1. `coletar`: tudo vira triângulo solto no mundo, junto por material (a cor chapada vai no vértice: novecentas malhas do Maracanã viram uma);
   2. `podar`: de pontos da rua, a cada PASSO metros, olha em volta e marca o que aparece; o que não aparece de lugar nenhum sai (a arquibancada por
      dentro, os fundos das casas). A conta é por bloquinho de 2 m e por lado, pra não sobrar buraco de triângulo miúdo;
   3. `pedacos`: o que tem muito triângulo se divide em quadras de CELULA metros, pra placa só desenhar o que a câmera vê;
   4. `grades`: a altura das paredes (a câmera não entra nelas) e a do piso, nas células de 8 px do palco.
   O quadro sai com o canto de cima e da esquerda no (0, 0), em metros.
   ========================================================= */
const PASSO = 24, CELULA = 130, BLOCO = 2, ALTOS = [2.2, 9];

export function coletar(THREE, scene, ox, oz) {
  const L = new Map(), v = new THREE.Vector3(), n = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), cor = new THREE.Color(), cv = new THREE.Color(), MI = new THREE.Matrix4(), NM = new THREE.Matrix3(), uv = new THREE.Vector2(), w = [0, 1, 2].map(() => new THREE.Vector3()), t = [0, 0, 0];
  scene.traverse(o => {
    if (!o.isMesh) return; let doPortao = false; for (let p = o; p; p = p.parent) { if (!p.visible) return; if (p.name === 'pórticos') doPortao = true; }
    const g = o.geometry, P = g.attributes.position, N = g.attributes.normal, C = g.attributes.color, U = g.attributes.uv, I = g.index, mats = [].concat(o.material), total = I ? I.count : P.count;
    const partes = mats.length > 1 && g.groups.length ? g.groups : [{ start: 0, count: total, materialIndex: 0 }];
    for (const parte of partes) { const m = mats[parte.materialIndex || 0]; if (!m || m.visible === false || m.isShadowMaterial) continue;
      const chapado = !m.map && !m.normalMap && !m.transparent, solto = m.transparent || m.alphaTest > 0, liso = m.roughness != null && m.roughness < 0.6, brilho = m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > 0.01;
      const k = chapado ? 'chapado|' + (brilho ? m.emissive.getHexString() : liso ? 'liso' : 'fosco') : [m.isMeshBasicMaterial ? 'luz' : 'foto', m.map && m.map.source.uuid, m.normalMap && m.normalMap.source.uuid, m.roughnessMap && m.roughnessMap.source.uuid, m.transparent ? 'v' + Math.round(m.opacity * 4) : liso ? 'liso' : 'fosco', (m.metalness || 0) > .4, m.transparent, m.alphaTest > 0].join('|');
      if (!L.has(k)) L.set(k, { m, chapado, solto, liso, brilho, com: !!m.map || !!m.normalMap, p: [], n: [], c: [], u: [], alt: [] }); const G = L.get(k), T = m.map || m.normalMap; if (T && T.matrixAutoUpdate) T.updateMatrix();
      const camada = m.polygonOffset ? Math.min(6, Math.abs(m.polygonOffsetFactor || 1)) * 0.003 : 0, parede = !solto && !o.isInstancedMesh && !doPortao;
      const ini = parte.start, fim = Math.min(total, parte.start + parte.count), q = i => I ? I.getX(i) : i;
      for (let k2 = 0; k2 < (o.isInstancedMesh ? o.count : 1); k2++) {
        MI.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(k2, MI); MI.premultiply(o.matrixWorld); } NM.getNormalMatrix(MI); const vira = MI.determinant() < 0;
        cor.copy(m.color || cor.set(1, 1, 1)); if (o.isInstancedMesh && o.instanceColor) { o.getColorAt(k2, cv); cor.multiply(cv); }
        for (let i = ini; i + 2 < fim; i += 3) { t[0] = q(i); t[1] = q(vira ? i + 2 : i + 1); t[2] = q(vira ? i + 1 : i + 2); for (let j = 0; j < 3; j++) w[j].fromBufferAttribute(P, t[j]).applyMatrix4(MI);
          a.subVectors(w[1], w[0]); b.subVectors(w[2], w[0]); n.crossVectors(a, b); if (n.lengthSq() < 1e-12) continue; n.normalize();
          for (let j = 0; j < 3; j++) { G.p.push(w[j].x - ox, w[j].y + camada, w[j].z - oz); if (N) { v.fromBufferAttribute(N, t[j]).applyMatrix3(NM).normalize(); if (vira) v.negate(); if (v.dot(n) < -0.2) v.copy(n); } else v.copy(n); G.n.push(v.x, v.y, v.z);
            if (m.vertexColors && C) G.c.push(cor.r * C.getX(t[j]), cor.g * C.getY(t[j]), cor.b * C.getZ(t[j])); else G.c.push(cor.r, cor.g, cor.b);
            if (G.com) { uv.set(U ? U.getX(t[j]) : 0, U ? U.getY(t[j]) : 0); if (T) uv.applyMatrix3(T.matrix); G.u.push(uv.x, uv.y); } }
          G.alt.push(parede ? 1 : 0); } } }
  }); return [...L.values()];
}

/* O PORTÃO DE PERTO: a marca da entrada cai dentro da fachada, e o portão da cena de cima fica enterrado nela. Aqui um pórtico na frente da parede: o vão escuro, os
   pilares, a viga com o nome virado pra rua e as catracas. A parede se acha com cinco raios que vêm de fora, na altura do peito (o do meio: a treliça e o poste não enganam) */
/* (os triângulos a menos de 30 m de cada portão, e o raio neles: o Raycaster olhava todos os da cena a cada raio, e levava de 1 a 4 s) */
function pertoDosPortoes(THREE, alvos, portoes) {
  const v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), L = portoes.map(() => []), R = 30, caixa = new THREE.Box3();
  for (const o of alvos) { const g = o.geometry, P = g.attributes.position, I = g.index, n = I ? I.count : P.count, m = o.material, lado = Array.isArray(m) ? THREE.DoubleSide : m.side; if (!g.boundingBox) g.computeBoundingBox(); caixa.copy(g.boundingBox).applyMatrix4(o.matrixWorld);
    const dele = portoes.map((p, i) => i).filter(i => { const p = portoes[i]; return caixa.min.x < p.u + R && caixa.max.x > p.u - R && caixa.min.z < -p.v + R && caixa.max.z > -p.v - R; }); if (!dele.length) continue;
    for (let i = 0; i + 2 < n; i += 3) { a.fromBufferAttribute(P, I ? I.getX(i) : i).applyMatrix4(o.matrixWorld); b.fromBufferAttribute(P, I ? I.getX(i + 1) : i + 1).applyMatrix4(o.matrixWorld); c.fromBufferAttribute(P, I ? I.getX(i + 2) : i + 2).applyMatrix4(o.matrixWorld);
      if (Math.min(a.y, b.y, c.y) > 4.1 || Math.max(a.y, b.y, c.y) < 1.2) continue; for (const k of dele) { const p = portoes[k]; if (Math.min(a.x, b.x, c.x) > p.u + R || Math.max(a.x, b.x, c.x) < p.u - R || Math.min(a.z, b.z, c.z) > -p.v + R || Math.max(a.z, b.z, c.z) < -p.v - R) continue; L[k].push([a.clone(), b.clone(), c.clone(), lado]); } } }
  return (k, raio) => { let m = Infinity; for (const [a, b, c, lado] of L[k]) { const h = lado === THREE.BackSide ? raio.intersectTriangle(c, b, a, true, v) : raio.intersectTriangle(a, b, c, lado === THREE.FrontSide, v); if (h) m = Math.min(m, v.distanceTo(raio.origin)); } return m; };
}
export function porticos(THREE, scene, portoes) {
  const g = new THREE.Group(), rc = new THREE.Raycaster(), alvos = []; g.name = 'pórticos'; scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o.visible && !o.material.transparent && !(o.material.alphaTest > 0)) alvos.push(o); }); rc.far = 26; const lista = [], bate = pertoDosPortoes(THREE, alvos, portoes);
  for (const p of portoes) { const dl = Math.hypot(p.dir[0], p.dir[1]) || 1, du = p.dir[0] / dl, dv = p.dir[1] / dl, larg = Math.min(p.larg || 9, 9), d = [];
    for (const f of [-.4, -.2, 0, .2, .4]) for (const y of [1.3, 2.4, 4]) { rc.set(new THREE.Vector3(p.u - du * 16 - dv * f * larg, y, -(p.v - dv * 16 + du * f * larg)), new THREE.Vector3(du, 0, -dv)); const h = bate(portoes.indexOf(p), rc.ray); if (h <= rc.far) d.push(h); }
    d.sort((x, y) => x - y); const s = d.length > 4 ? Math.min(17, d[Math.floor(d.length * .3)]) - 16 : 0, base = new THREE.Group(); base.position.set(p.u + du * s, 0, -(p.v + dv * s)); base.rotation.y = Math.atan2(-du, dv);
    const cx = (w, h, e, cor, x, y, z) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, e), new THREE.MeshLambertMaterial({ color: cor })); m.position.set(x, y, z); base.add(m); };
    /* (o +z do grupo olha pra rua) */
    cx(larg, 3.4, .3, '#101214', 0, 1.7, .35); for (const l of [-1, 1]) cx(.6, 4.6, 1.5, '#d9dbd6', l * (larg / 2 + .3), 2.3, .75); cx(larg + 1.8, 1.3, 1.7, p.cor || '#1f6a45', 0, 4.05, .85); for (let k = 0; k <= 4; k++) cx(.16, 1.05, 1.2, '#9aa0a5', (k / 4 - .5) * (larg - .6), .52, 1.5); for (let k = 0; k < 4; k++) cx((larg - .6) / 4 * .5, .05, .05, '#c8ccd0', ((k + .25) / 4 - .5) * (larg - .6) + .15, .9, 1.5);
    const cv = document.createElement('canvas'); cv.width = 512; cv.height = 64; const x = cv.getContext('2d'); x.fillStyle = '#f4f5f0'; x.font = '700 50px Arial, Helvetica, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('PORTÃO ' + p.n, 256, 34); const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; const pl = new THREE.Mesh(new THREE.PlaneGeometry(7.6, .95), new THREE.MeshBasicMaterial({ map: tex, transparent: true })); pl.position.set(0, 4.05, 1.72); base.add(pl); g.add(base); lista.push('portão ' + p.n + ' ' + (d.length ? s.toFixed(1) + ' m' : 'sem parede')); }
  scene.add(g); g.updateMatrixWorld(true); return lista;
}

/* (a máscara do palco: linhas de corridas, começando pelo que não se anda) */
export function andavel(txt, cols, rows) { const g = new Uint8Array(cols * rows); txt.split(';').forEach((l, r) => { let k = 0, x = 0; for (const n of l.split(',')) { if (x) g.fill(1, r * cols + k, r * cols + k + (+n)); k += +n; x ^= 1; } }); return g; }

export function podar(THREE, renderer, grupos, anda, cols, rows, cel) {
  /* o bloquinho de cada triângulo */
  const nomes = new Map(), dos = grupos.map((G, gi) => { const n = G.p.length / 9, r = new Uint32Array(n); for (let t = 0; t < n; t++) { const o = t * 9, x = (G.p[o] + G.p[o + 3] + G.p[o + 6]) / 3, y = (G.p[o + 1] + G.p[o + 4] + G.p[o + 7]) / 3, z = (G.p[o + 2] + G.p[o + 5] + G.p[o + 8]) / 3, nx = G.n[o], ny = G.n[o + 1], nz = G.n[o + 2], ax = Math.abs(nx), ay = Math.abs(ny), az = Math.abs(nz);
      const lado = ay > ax && ay > az ? (ny > 0 ? 0 : 1) : ax > az ? (nx > 0 ? 2 : 3) : nz > 0 ? 4 : 5, k = gi + ',' + lado + ',' + Math.floor(x / BLOCO) + ',' + Math.floor(y / BLOCO) + ',' + Math.floor(z / BLOCO); let id = nomes.get(k); if (!id) nomes.set(k, id = nomes.size + 1); r[t] = id; } return r; });
  const ficam = new Uint8Array(nomes.size + 2), cena = new THREE.Scene(), mat = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'attribute vec4 quem; varying vec4 vq; void main(){ vq=quem; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0); }', fragmentShader: 'varying vec4 vq; void main(){ gl_FragColor=vec4(vq.rgb,1.0); }', toneMapped: false }), lixo = [];
  grupos.forEach((G, gi) => { if (G.solto) { for (const id of dos[gi]) ficam[id] = 1; return; } const cestos = new Map(), n = dos[gi].length;
    for (let t = 0; t < n; t++) { const k = Math.floor(G.p[t * 9] / 60) + ',' + Math.floor(G.p[t * 9 + 2] / 60); let l = cestos.get(k); if (!l) cestos.set(k, l = []); l.push(t); }
    for (const l of cestos.values()) { const p = new Float32Array(l.length * 9), q = new Uint8Array(l.length * 12); l.forEach((t, i) => { for (let j = 0; j < 9; j++) p[i * 9 + j] = G.p[t * 9 + j]; const id = dos[gi][t]; for (let j = 0; j < 3; j++) { q[i * 12 + j * 4] = id & 255; q[i * 12 + j * 4 + 1] = (id >> 8) & 255; q[i * 12 + j * 4 + 2] = (id >> 16) & 255; q[i * 12 + j * 4 + 3] = 255; } });
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('quem', new THREE.BufferAttribute(q, 4, true)); lixo.push(g); cena.add(new THREE.Mesh(g, mat)); } });
  const TW = 768, TH = 512, rt = new THREE.WebGLRenderTarget(TW, TH, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), px = new Uint8Array(TW * TH * 4), cam = new THREE.PerspectiveCamera(75, TW / TH, 0.2, 900), pt = Math.round(PASSO / cel); let olhadas = 0;
  const antes = [renderer.getClearColor(new THREE.Color()), renderer.getClearAlpha()]; renderer.setClearColor(0, 0);
  for (let r0 = 0; r0 < rows; r0 += pt) for (let c0 = 0; c0 < cols; c0 += pt) { let achou = null, dm = 1e9; for (let r = r0; r < Math.min(rows, r0 + pt); r++) for (let c = c0; c < Math.min(cols, c0 + pt); c++) if (anda[r * cols + c]) { const d = (r - r0 - pt / 2) ** 2 + (c - c0 - pt / 2) ** 2; if (d < dm) { dm = d; achou = [(c + .5) * cel, (r + .5) * cel]; } }
    if (!achou) continue;
    for (const y of ALTOS) for (let k = 0; k < 4; k++) { const an = k * Math.PI / 2 + (olhadas % 8 < 4 ? 0 : Math.PI / 4); cam.position.set(achou[0], y, achou[1]); cam.lookAt(achou[0] + Math.cos(an), y + (y < 4 ? .22 : -.05), achou[1] + Math.sin(an)); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(cena, cam); renderer.readRenderTargetPixels(rt, 0, 0, TW, TH, px); olhadas++; for (let i = 0; i < px.length; i += 4) { const id = px[i] | (px[i + 1] << 8) | (px[i + 2] << 16); if (id) ficam[id] = 1; } } }
  renderer.setRenderTarget(null); renderer.setClearColor(antes[0], antes[1]); rt.dispose(); mat.dispose(); lixo.forEach(g => g.dispose());
  let antesT = 0, depoisT = 0; grupos.forEach((G, gi) => { G.fica = []; for (let t = 0; t < dos[gi].length; t++) { antesT++; if (ficam[dos[gi][t]]) { G.fica.push(t); depoisT++; } } }); return { antes: antesT, depois: depoisT, olhadas };
}

/* A PAREDE FECHA O CAMINHO: na cena de cima dá pra pisar até o limite do mapa; de perto, o bonde atravessava o muro. A célula cortada por uma parede na altura do
   peito deixa de ser chão, e o que ficou atrás dela, sem ligação com os bondes, também. Em volta do portão (7 m) nada se fecha. Volta os portões que ficaram sem caminho */
export function fechar(grupos, anda, cols, rows, cel, cena) {
  const muro = new Uint8Array(cols * rows), H = 1.1;
  for (const G of grupos) { if (G.solto) continue; for (let t = 0; t < G.alt.length; t++) { if (!G.alt[t]) continue; const o = t * 9, c = []; for (let j = 0; j < 3; j++) { const a = o + j * 3, b = o + ((j + 1) % 3) * 3, ya = G.p[a + 1], yb = G.p[b + 1]; if ((ya < H) === (yb < H)) continue; const f = (H - ya) / (yb - ya); c.push([(G.p[a] + (G.p[b] - G.p[a]) * f) / cel, (G.p[a + 2] + (G.p[b + 2] - G.p[a + 2]) * f) / cel]); }
      if (c.length < 2) continue; const n = Math.ceil(Math.hypot(c[1][0] - c[0][0], c[1][1] - c[0][1]) * 2) + 1; if (n > 4000) continue; for (let i = 0; i <= n; i++) { const x = Math.floor(c[0][0] + (c[1][0] - c[0][0]) * i / n), y = Math.floor(c[0][1] + (c[1][1] - c[0][1]) * i / n); if (x >= 0 && y >= 0 && x < cols && y < rows) muro[y * cols + x] = 1; } } }
  /* (poste, tronco e placa não fecham rua: só o que tem mais de uns 3 m) */
  const visto = new Uint8Array(muro.length), viz = (k, f) => { const x = k % cols, y = (k / cols) | 0; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) if ((dx || dy) && x + dx >= 0 && x + dx < cols && y + dy >= 0 && y + dy < rows) f(k + dy * cols + dx, dx && dy); };
  for (let k = 0; k < muro.length; k++) if (muro[k] && !visto[k]) { const l = [k]; visto[k] = 1; for (let i = 0; i < l.length; i++) viz(l[i], q => { if (muro[q] && !visto[q]) { visto[q] = 1; l.push(q); } }); if (l.length < 6) for (const q of l) muro[q] = 0; }
  const de = p => [Math.floor(p.x / 8), Math.floor(p.y / 8)], novo = anda.slice(); for (let k = 0; k < novo.length; k++) if (muro[k]) novo[k] = 0;
  for (const e of cena.entradas) { const [x, y] = de(e), r = 12; for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (dx * dx + dy * dy <= r * r && x + dx >= 0 && x + dx < cols && y + dy >= 0 && y + dy < rows) { const k = (y + dy) * cols + x + dx; novo[k] = anda[k]; } }
  /* (o gradil da fila e o do cordão, que no jogo ninguém atravessa: `cena.grades`, [x0, y0, x1, y1, espessura] em px. Não tiram chão, mas o caminho não passa por eles) */
  const gradil = new Uint8Array(novo.length); for (const [x0, y0, x1, y1, e] of cena.grades || []) { const L = Math.hypot(x1 - x0, y1 - y0) || 1, ux = (x1 - x0) / L, uy = (y1 - y0) / L, a = e / 2 + 5; for (let r = Math.max(0, Math.floor((Math.min(y0, y1) - a) / 8)); r <= Math.min(rows - 1, Math.floor((Math.max(y0, y1) + a) / 8)); r++) for (let c = Math.max(0, Math.floor((Math.min(x0, x1) - a) / 8)); c <= Math.min(cols - 1, Math.floor((Math.max(x0, x1) + a) / 8)); c++) { const x = c * 8 + 4 - x0, y = r * 8 + 4 - y0, ao = x * ux + y * uy; if (ao > -3 && ao < L + 3 && Math.abs(y * ux - x * uy) <= a) gradil[r * cols + c] = 1; } }
  /* (com folga: só passa por onde as oito vizinhas também são chão; vão de uma célula não passa bonde) */
  const folga = k => { let ok = novo[k] && !gradil[k]; viz(k, q => { if (!novo[q]) ok = 0; }); return ok; };
  const perna = (e, R = 12) => { const [x, y] = de(e); let melhor = -1, dm = 1e9; for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) { const k = (y + dy) * cols + x + dx, d = dx * dx + dy * dy; if (x + dx >= 0 && x + dx < cols && y + dy >= 0 && y + dy < rows && d < dm && folga(k)) { dm = d; melhor = k; } } return melhor; };
  const enche = (k0, g = new Uint8Array(novo.length)) => { if (k0 < 0 || g[k0]) return g; const fila = [k0]; g[k0] = 1; for (let i = 0; i < fila.length; i++) viz(fila[i], (q, quina) => { if (!quina && !g[q] && folga(q)) { g[q] = 1; fila.push(q); } }); return g; };
  /* CADA CHEGADA ALCANÇA O PORTÃO DELA (o cordão divide o mapa de propósito: mandante de um lado, visitante do outro). Se a parede fechou, abre um corredor pelo chão da cena de cima,
     o mais curto, furando o menos de parede que der */
  const falta = [], pares = new Map(); for (const s of cena.spawns) { const e = s.alvo || cena.entradas.find(x => x.id === s.entrada); if (e) pares.set(de(s) + '|' + de(e), [s, e]); }
  for (const [s, e] of pares.values()) { const liga = () => { const k = perna(e, 6), a = perna(s); return k >= 0 && a >= 0 && enche(k)[a] === 1; }; if (liga()) continue;
    const a = perna(s), chega = enche(a), [x, y] = de(e); let k0 = -1, d0 = 1e9; for (let dy = -12; dy <= 12; dy++) for (let dx = -12; dx <= 12; dx++) { const q = (y + dy) * cols + x + dx, d = dx * dx + dy * dy; if (d < d0 && x + dx >= 0 && x + dx < cols && anda[q] && !gradil[q]) { d0 = d; k0 = q; } }
    const custo = new Map([[k0, 0]]), pai = new Map(), nv = [[k0]]; let fim = -1; if (k0 >= 0 && a >= 0) for (let d = 0; d < 6000 && fim < 0; d++) { for (let i = 0; i < (nv[d] || []).length && fim < 0; i++) { const k = nv[d][i]; if (custo.get(k) < d) continue; if (chega[k]) { fim = k; break; } let colado = 0; viz(k, q => { colado |= gradil[q]; }); viz(k, (q, quina) => { if (quina || gradil[q] || (!anda[q] && !muro[q])) return; const c = d + (novo[q] ? 1 : anda[q] ? 4 : 40) + (colado ? 8 : 0); if (custo.has(q) && custo.get(q) <= c) return; custo.set(q, c); pai.set(q, k); (nv[c] = nv[c] || []).push(q); }); } nv[d] = null; }
    for (let k = fim; k >= 0 && k != null; k = pai.get(k)) { const cx = k % cols, cy = (k / cols) | 0, fura = !anda[k]; for (let dy = -6; dy <= 6; dy++) for (let dx = -6; dx <= 6; dx++) { const q = (cy + dy) * cols + cx + dx; if (dx * dx + dy * dy <= 36 && cx + dx >= 0 && cx + dx < cols && cy + dy >= 0 && cy + dy < rows && (anda[q] || (!dx && !dy) || (fura && muro[q] && dx * dx + dy * dy <= 12))) novo[q] = 1; } }
    if (!liga()) falta.push((s.id || 'chegada') + ' → ' + e.id); }
  /* (o que fica do outro lado do gradil continua sendo chão: só sai o que a parede separou) */
  const pes = [...cena.spawns, ...cena.entradas].map(q => perna(q)); gradil.fill(0); const chega = new Uint8Array(novo.length); for (const k of pes) enche(k, chega);
  for (let k = 0; k < chega.length; k++) if (chega[k] === 1) viz(k, q => { if (novo[q] && !chega[q]) chega[q] = 2; });
  for (let k = 0; k < chega.length; k++) if (chega[k]) chega[k] = 1; let n0 = 0, n1 = 0; for (let k = 0; k < anda.length; k++) { n0 += anda[k]; n1 += chega[k]; }
  const linhas = []; for (let r = 0; r < rows; r++) { const l = []; let v = 0, n = 0; for (let c = 0; c < cols; c++) { if (chega[r * cols + c] !== v) { l.push(n); n = 0; v ^= 1; } n++; } l.push(n); linhas.push(l.join(',')); }
  return { anda: chega, mascara: linhas.join(';'), falta, de: n0, para: n1 };
}

/* a altura da parede e a do piso em cada célula, antes da poda */
export function grades(grupos, anda, cols, rows, cel) {
  const alto = new Float32Array(cols * rows), piso = new Float32Array(cols * rows);
  /* (o que é transparente ou repetido em série não é parede, mas a rua do arredor padrão é feita assim, e com a face pra baixo: deitado e rente ao chão, conta como piso, seja qual for o lado. Sem isso
     o piso saía zero em 71 estádios, o tênis afundava 9 cm e o anel do boneco sumia debaixo do asfalto — 29/12/2026) */
  for (const G of grupos) { for (let t = 0; t < G.alt.length; t++) { const o = t * 9; if ((G.solto || !G.alt[t]) && (Math.abs(G.n[o + 1]) < .9 || Math.max(G.p[o + 1], G.p[o + 4], G.p[o + 7]) > .16)) continue; const X = [0, 3, 6].map(j => G.p[o + j] / cel), Y = [1, 4, 7].map(j => G.p[o + j]), Z = [2, 5, 8].map(j => G.p[o + j] / cel); const teto = Math.max(...Y); if (teto < -.05) continue; const chao = teto < 0.7;
      if (chao && Math.abs(G.n[o + 1]) < 0.7) continue; const c0 = Math.max(0, Math.floor(Math.min(...X))), c1 = Math.min(cols - 1, Math.floor(Math.max(...X))), r0 = Math.max(0, Math.floor(Math.min(...Z))), r1 = Math.min(rows - 1, Math.floor(Math.max(...Z))), D = (Z[1] - Z[2]) * (X[0] - X[2]) + (X[2] - X[1]) * (Z[0] - Z[2]);
      /* (a parede em pé é uma linha no chão: pinta a linha, não a caixa em volta) */
      if (!chao && Math.abs(G.n[o + 1]) < .15) { const L = [[0, 1], [1, 2], [2, 0]].map(([i, j]) => [i, j, Math.hypot(X[i] - X[j], Z[i] - Z[j])]).sort((p, q) => q[2] - p[2])[0], n = Math.min(4000, Math.ceil(L[2] * 2) + 1); for (let i = 0; i <= n; i++) { const c = Math.floor(X[L[0]] + (X[L[1]] - X[L[0]]) * i / n), r = Math.floor(Z[L[0]] + (Z[L[1]] - Z[L[0]]) * i / n); if (r >= 0 && c >= 0 && r < rows && c < cols && teto > alto[r * cols + c]) alto[r * cols + c] = teto; } continue; }
      const folga = Math.min(.35, 1 / Math.sqrt(Math.abs(D) + 1e-6));
      for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) { let y = teto; const x = c + .5, z = r + .5; if (Math.abs(D) > 1e-4) { const a = ((Z[1] - Z[2]) * (x - X[2]) + (X[2] - X[1]) * (z - Z[2])) / D, b = ((Z[2] - Z[0]) * (x - X[2]) + (X[0] - X[2]) * (z - Z[2])) / D, e = 1 - a - b; if (Math.min(a, b, e) < (chao ? 0 : -folga)) continue; if (chao) y = a * Y[0] + b * Y[1] + e * Y[2]; } else if (chao) continue;
        const k = r * cols + c; if (chao) { if (y > piso[k]) piso[k] = y; } else if (y > alto[k]) alto[k] = y; } } }
  /* (o poste sozinho não segura a câmera, e onde se anda ela passa: debaixo da arquibancada também) */
  const sai = new Float32Array(alto.length); for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const k = r * cols + c; if (anda[k] || alto[k] < 1) continue; let n = 0; for (let dr = -1; dr < 2; dr++) for (let dc = -1; dc < 2; dc++) { const q = (r + dr) * cols + c + dc; if (r + dr >= 0 && r + dr < rows && c + dc >= 0 && c + dc < cols && alto[q] >= 1) n++; } if (n > 3) sai[k] = alto[k]; }
  const corrida = (g, vezes) => { const l = []; for (let r = 0; r < rows; r++) { const p = []; let v = null, n = 0; for (let c = 0; c <= cols; c++) { const x = c < cols ? Math.round(g[r * cols + c] * vezes) : null; if (x === v) { n++; continue; } if (v !== null) p.push(n > 1 ? v + '*' + n : '' + v); v = x; n = 1; } l.push(p.join(',')); } return l.join(';'); };
  return { alturas: corrida(sai, 10), pisos: corrida(piso, 100) };
}

export function pedacos(THREE, grupos, larg, alt) {
  /* (o que fica fora do quadro da cena, a cidade em volta, vai em quatro pedaços só: um por lado) */
  const quadra = (x, z) => x < -15 || z < -15 || x > larg + 15 || z > alt + 15 ? 'fora' + (Math.abs(x / larg - .5) > Math.abs(z / alt - .5) ? (x < larg / 2 ? 'o' : 'l') : z < alt / 2 ? 'n' : 's') : Math.floor(x / CELULA) + ',' + Math.floor(z / CELULA);
  const raiz = new THREE.Group(); let nm = 0;
  for (const G of grupos) { const m = G.m, l = G.fica; if (!l.length) continue;
    const novo = m.isMeshBasicMaterial && !G.chapado ? new THREE.MeshBasicMaterial() : new THREE.MeshStandardMaterial({ roughness: G.chapado ? (G.liso ? 0.45 : 0.92) : m.roughness == null ? 0.95 : m.roughness, metalness: G.chapado ? 0 : m.metalness || 0 });
    novo.vertexColors = true; novo.side = THREE.DoubleSide; novo.name = (G.chapado ? 'cor' : 'foto') + (nm++); if (G.brilho) novo.emissive.copy(m.emissive);
    if (!G.chapado) { const limpa = t => { if (!t) return null; const q = t.clone(); q.repeat.set(1, 1); q.offset.set(0, 0); q.rotation = 0; return q; }; novo.map = limpa(m.map); if (!m.isMeshBasicMaterial) { novo.normalMap = limpa(m.normalMap); if (m.normalScale) novo.normalScale.copy(m.normalScale); } novo.transparent = m.transparent; novo.opacity = m.opacity; novo.alphaTest = m.alphaTest; }
    const cestos = new Map(); if (l.length < 16000) cestos.set('', l); else for (const t of l) { const k = quadra(G.p[t * 9], G.p[t * 9 + 2]); let q = cestos.get(k); if (!q) cestos.set(k, q = []); q.push(t); }
    for (const q of cestos.values()) { const g = new THREE.BufferGeometry(), tira = (o, d, F) => { const a = new Float32Array(q.length * 3 * d); q.forEach((t, i) => { for (let j = 0; j < 3 * d; j++) a[i * 3 * d + j] = o[t * 3 * d + j]; }); return new THREE.BufferAttribute(a, d); };
      g.setAttribute('position', tira(G.p, 3)); g.setAttribute('normal', tira(G.n, 3)); g.setAttribute('color', tira(G.c, 3)); if (G.com) g.setAttribute('uv', tira(G.u, 2)); raiz.add(new THREE.Mesh(g, novo)); } }
  return raiz;
}
