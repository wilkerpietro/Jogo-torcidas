/* =========================================================
   peca3d.js — A FAIXA E A BANDEIRA NA BRIGA, EM 3D (dono, 28/12/2026: "o ato de tomar a bandeira deve ser mais bem trabalhado")

   O combate (js/diajogo/combate.js, O ATO DE TOMAR) diz quem está com a peça e o que acontece com ela; aqui é o pano:
     · esperando ser recolhida: a bandeira no mastro fincado, a faixa entre dois bambus;
     · na mão da dona: a bandeira no mastro, por cima das cabeças; a faixa esticada entre dois, ou enrolada no ombro de um só;
     · a puxada: o pano esticado de uma mão à outra;
     · arrancou: erguida com as duas mãos por cima da cabeça;
     · na mão de quem tomou: a mesma coisa, DE CABEÇA PRA BAIXO, até o fim;
     · largada no chão.
   O pano é uma malha de 15 × 6 pontos escrita na conta (presa onde está a mão, com barriga e ondas), sem simulação: são no máximo umas
   poucas peças por cena e custa nada no computador sem placa. A arte é a que `F.img` trouxer.

     const P = criarPecas(THREE);  P.quadro(scene, J, dt, {figuras, pos});  P.limpar();
   ========================================================= */
const NX = 14, NY = 5, ALTURA = 34 / 1.75;      // (o boneco tem 34 unidades e 1,75 m)
const LADO_BANDEIRA = 1.25, ALTO_FAIXA = 0.78;  // metros

export function criarPecas(THREE) {
  const pecas = new Map(), texturas = new WeakMap(), V = () => new THREE.Vector3();
  const A = V(), B = V(), U = V(), D = V(), N = V(), h0 = V(), h1 = V(), g0 = V(), g1 = V(), cima = new THREE.Vector3(0, 1, 0), t1 = V(), vento = new THREE.Vector3(0.8, 0, 0.6);
  let geoVara = null, geoRolo = null;

  function texturaDe(img) {
    if (!img || !(img.naturalWidth || img.width) || img.complete === false) return null;
    let t = texturas.get(img);
    if (!t) { t = new THREE.CanvasTexture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; texturas.set(img, t); }
    return t;
  }
  function nova(F) {
    const n = (NX + 1) * (NY + 1), geo = new THREE.BufferGeometry(), idx = [];
    for (let r = 0; r < NY; r++) for (let c = 0; c < NX; c++) { const i = r * (NX + 1) + c; idx.push(i, i + NX + 1, i + 1, i + 1, i + NX + 1, i + NX + 2); }
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2)); geo.setIndex(idx);
    const mat = new THREE.MeshLambertMaterial({ color: (F.cores && F.cores.cor) || '#888888', side: THREE.DoubleSide });
    const grupo = new THREE.Group(), pano = new THREE.Mesh(geo, mat); pano.frustumCulled = false;
    geoVara = geoVara || new THREE.CylinderGeometry(0.022, 0.03, 1, 6); geoRolo = geoRolo || new THREE.CylinderGeometry(0.12, 0.12, 1, 10);
    const mv = new THREE.MeshLambertMaterial({ color: '#c9b27a' }), varas = [0, 1].map(() => { const v = new THREE.Mesh(geoVara, mv); v.visible = false; grupo.add(v); return v; });
    const rolo = new THREE.Mesh(geoRolo, mat); rolo.visible = false; grupo.add(pano, rolo);
    return { grupo, pano, mat, mv, varas, rolo, fase: (F.semente || 0) + 1, vira: null, vel: V(), ant: V(), dir: V().set(1, 0, 0) };
  }
  /* o pano: preso na beira de cima de `A` até `A`+`U`, descendo por `D`. `barriga` cai no meio, `solta` cai na ponta livre; `onda` é pro lado de `N` */
  function escrever(p, m, t, o) {
    const pos = p.pano.geometry.attributes.position, a = pos.array, w = o.ritmo || 5; let k = 0;
    N.crossVectors(U, D).normalize();
    for (let r = 0; r <= NY; r++) for (let c = 0; c <= NX; c++) {
      const u = c / NX, v = r / NY, cai = ((o.barriga || 0) * Math.sin(Math.PI * u) * (0.55 + 0.45 * v) + (o.solta || 0) * u * u) * m;
      const livre = o.mastro ? u : 0.25 + 0.75 * v, on = (o.onda || 0) * m * livre * (Math.sin(u * 7 - t * w + p.fase) + 0.45 * Math.sin(u * 13 + v * 3 - t * w * 1.7));
      a[k] = A.x + U.x * u + D.x * v + N.x * on; a[k + 1] = Math.max(p.piso + 0.04 * m, A.y + U.y * u + D.y * v + N.y * on - cai); a[k + 2] = A.z + U.z * u + D.z * v + N.z * on; k += 3;
    }
    pos.needsUpdate = true; p.pano.geometry.computeVertexNormals();
  }
  function virar(p, sim) {
    if (p.vira === sim) return; p.vira = sim;
    const uv = p.pano.geometry.attributes.uv; let i = 0;
    for (let r = 0; r <= NY; r++) for (let c = 0; c <= NX; c++) { const u = c / NX, v = r / NY; uv.setXY(i++, sim ? 1 - u : u, sim ? v : 1 - v); }
    uv.needsUpdate = true;
  }
  /* uma vara de `a` a `b` */
  function vara(p, i, a, b, m) {
    const v = p.varas[i]; t1.subVectors(b, a); const L = t1.length() || 1;
    v.visible = true; v.position.copy(a).addScaledVector(t1, 0.5); v.scale.set(m, L, m); v.quaternion.setFromUnitVectors(cima, t1.divideScalar(L));
  }

  function quadro(scene, J, dt, o) {
    const vivas = new Set();
    for (const F of J.faixas || []) {
      const naMao = F.estado === 'tomada' ? F.tomador : F.estado === 'na-mao' ? F.portador : null, naParede = F.estado === 'exposta' || F.estado === 'recolhendo';
      if (naParede && J.assistir) continue;                                   // (a do jogo assistido é da arquibancada: estadio3d.js)
      if (!F.puxada && !F.noChao && !naParede && (!naMao || naMao.sumiu || naMao.entrou)) continue;
      vivas.add(F);
      let p = pecas.get(F); if (!p) { p = nova(F); pecas.set(F, p); }
      if (p.grupo.parent !== scene) scene.add(p.grupo);
      const tex = texturaDe(F.img); if (tex && p.mat.map !== tex) { p.mat.map = tex; p.mat.color.set('#ffffff'); p.mat.needsUpdate = true; }
      p.varas[0].visible = p.varas[1].visible = p.rolo.visible = false; p.pano.visible = true;
      desenhar(p, F, J, dt, o, naMao, naParede);
    }
    for (const [F, p] of pecas) if (!vivas.has(F)) { tirar(p); pecas.delete(F); }
  }
  /* onde está o disco e as mãos dele, pelo esqueleto; sem o esqueleto fresco (longe da tela), na conta */
  let m = 1;
  function maos(o, d, a, b) {
    const q = o.pos(d.x, d.y, d), x = q.x, y = q.y, z = q.z, fg = o.figuras.get(d), c = fg && fg.corpo;
    const yaw = fg && fg.f && typeof fg.f.yaw === 'number' ? fg.f.yaw : (d.rumo || 0);
    if (c && c.raiz) m = c.raiz.scale.y * ALTURA;
    let ok = false;
    if (c && c.raiz.visible && c.J && c.J.mao && c.J.mao[0] && c.J.mao[1]) {
      c.J.mao[0].b.getWorldPosition(a); c.J.mao[1].b.getWorldPosition(b);
      ok = Math.hypot(a.x - x, a.z - z) < 1.6 * m && Math.hypot(b.x - x, b.z - z) < 1.6 * m && a.y > y && b.y > y;
    }
    if (!ok) { const s = Math.sin(yaw), k = Math.cos(yaw); a.set(x + s * 0.4 * m - k * 0.25 * m, y + 1.15 * m, z + k * 0.4 * m + s * 0.25 * m); b.set(x + s * 0.4 * m + k * 0.25 * m, y + 1.15 * m, z + k * 0.4 * m - s * 0.25 * m); }
    return { x, y, z, yaw };
  }
  function desenhar(p, F, J, dt, o, d, naParede) {
    const t = J.t, band = F.tipo === 'bandeira';
    virar(p, F.estado === 'tomada' && !F.noChao && !F.puxada);
    if (F.puxada) {
      const P = F.puxada, qa = maos(o, P.a, h0, h1), qb = maos(o, P.b, g0, g1); p.piso = qa.y;
      /* de uma mão à outra: o pano estica e treme na força, e cede quando um dos dois ganha terreno */
      const alto = (band ? 0.95 : ALTO_FAIXA) * m; A.copy(h0).add(h1).multiplyScalar(0.5); B.copy(g0).add(g1).multiplyScalar(0.5);
      U.subVectors(B, A); D.set(0, -alto, 0); A.y += alto * 0.4;
      const forca = 0.5 + 0.5 * Math.sin((t - P.ini) * 7.5);
      escrever(p, m, t, { barriga: 0.05 + 0.1 * (1 - forca), onda: 0.035, ritmo: 16 });
      if (band) { t1.set(B.x, qb.y + 0.45 * m, B.z); A.set(B.x, qb.y + 2.3 * m, B.z); vara(p, 0, t1.clone(), A, m); }
      return;
    }
    if (F.noChao) {
      const q = o.pos(F.x, F.y, F), L = (band ? LADO_BANDEIRA : 2.6) * m, a = p.fase; p.piso = q.y;
      A.set(q.x - Math.cos(a) * L / 2, q.y + 0.06 * m, q.z - Math.sin(a) * L / 2); U.set(Math.cos(a) * L, 0, Math.sin(a) * L); D.set(-Math.sin(a), 0, Math.cos(a)).multiplyScalar((band ? LADO_BANDEIRA : ALTO_FAIXA) * m);
      escrever(p, m, 0, { onda: 0.05 });
      return;
    }
    if (naParede) {
      const q = o.pos(F.x, F.y, F), dir = F.dir || [0, -1]; p.piso = q.y; const fg = J.discos[0] && o.figuras.get(J.discos[0]); if (fg) m = fg.corpo.raiz.scale.y * ALTURA;
      const desce = F.estado === 'recolhendo' && F.tChegou != null ? Math.min(1, (t - F.tChegou) / 3) : 0, topo = (band ? 2.7 : 2.0) - desce * (band ? 1.2 : 0.9), L = band ? LADO_BANDEIRA * m : Math.min(4.2 * m, Math.max(2.4 * m, (F.w || 60) * m / 13));
      U.set(-dir[1], 0, dir[0]).normalize().multiplyScalar(L); A.set(q.x - (band ? 0 : U.x / 2), q.y + topo * m, q.z - (band ? 0 : U.z / 2)); D.set(0, -(band ? LADO_BANDEIRA : ALTO_FAIXA) * m, 0);
      h0.set(A.x, q.y, A.z); h1.set(A.x, q.y + (band ? 2.8 : 2.1) * m, A.z); vara(p, 0, h0, h1, m);
      if (!band) { h0.x += U.x; h0.z += U.z; h1.x += U.x; h1.z += U.z; vara(p, 1, h0, h1, m); }
      escrever(p, m, t, band ? { mastro: true, solta: 0.22, onda: 0.09 } : { barriga: 0.1, onda: 0.04, ritmo: 3 });
      return;
    }
    /* NA MÃO */
    const q = maos(o, d, h0, h1), s = Math.sin(q.yaw), k = Math.cos(q.yaw); p.piso = q.y;
    if (dt > 0) { t1.set((q.x - p.ant.x) / dt, 0, (q.z - p.ant.z) / dt); if (t1.length() < 14 * m) p.vel.lerp(t1, Math.min(1, dt * 5)); } p.ant.set(q.x, 0, q.z);
    if (d.ergueAte > t) {
      /* ERGUIDA: as duas mãos na beira de cima, o pano aberto por cima da cabeça, sacudido */
      U.subVectors(h1, h0); U.y = 0; if (U.length() < 0.05 * m) U.set(k, 0, -s); U.normalize();
      const L = (band ? 1.35 : 2.3) * m; A.copy(h0).add(h1).multiplyScalar(0.5); A.y = Math.max(A.y, q.y + 1.95 * m) + 0.3 * m; A.addScaledVector(U, -L / 2); U.multiplyScalar(L);
      { const sac = 0.12 * Math.sin(t * 9 + p.fase); D.set(-s * 0.93, -0.3 + sac, -k * 0.93).normalize(); } A.addScaledVector(D, -0.35 * m); D.multiplyScalar((band ? 1.2 : ALTO_FAIXA) * m);
      escrever(p, m, t, { barriga: -0.05, onda: 0.08, ritmo: 11 });
      return;
    }
    if (band) {
      /* O MASTRO na mão, um pouco pra frente e balançando; o pano voa pra trás de quem anda, ou no vento */
      const b = 0.1 * Math.sin(t * 2.3 + p.fase); D.set(s * 0.16 + k * b, 1, k * 0.16 - s * b).normalize();
      h1.copy(h0).addScaledVector(D, -0.45 * m); g0.copy(h0).addScaledVector(D, 1.95 * m); vara(p, 0, h1, g0, m);
      const v = Math.min(1, p.vel.length() / (4 * m)); t1.copy(vento).multiplyScalar(0.5).addScaledVector(p.vel, -0.6 / m).normalize(); p.dir.lerp(t1, Math.min(1, dt * 4));
      U.copy(p.dir).addScaledVector(D, -p.dir.dot(D)).normalize().multiplyScalar(LADO_BANDEIRA * m); A.copy(g0).addScaledVector(D, -0.05 * m); D.multiplyScalar(-LADO_BANDEIRA * m);
      escrever(p, m, t, { mastro: true, solta: 0.34 - 0.24 * v, onda: 0.08 + 0.04 * v, ritmo: 6 + 5 * v });
      return;
    }
    const seg = F.segundo;
    if (seg && !seg.sumiu && !seg.entrou && Math.hypot(seg.x - d.x, seg.y - d.y) < 62) {
      /* DOIS: cada um numa ponta, o pano entre as mãos de dentro */
      const q2 = maos(o, seg, g0, g1), px = q2.x - q.x, pz = q2.z - q.z;
      A.copy((h0.x - q.x) * px + (h0.z - q.z) * pz > (h1.x - q.x) * px + (h1.z - q.z) * pz ? h0 : h1); B.copy((g0.x - q2.x) * px + (g0.z - q2.z) * pz < (g1.x - q2.x) * px + (g1.z - q2.z) * pz ? g0 : g1);
      A.y = Math.max(A.y, q.y + 1.2 * m); B.y = Math.max(B.y, q2.y + 1.2 * m);
      /* (a arte se lê de frente pra onde eles vão) */
      if ((B.x - A.x) * k - (B.z - A.z) * s > 0) { t1.copy(A); A.copy(B); B.copy(t1); }
      U.subVectors(B, A); D.set(0, -ALTO_FAIXA * m, 0);
      escrever(p, m, t, { barriga: Math.max(0.05, 0.42 - 0.12 * U.length() / m), onda: 0.05, ritmo: 7 });
      return;
    }
    /* UM SÓ: enrolada no ombro, com a ponta solta balançando atrás */
    const y = q.y + 1.52 * m, ox = q.x - k * 0.2 * m, oz = q.z + s * 0.2 * m;
    p.rolo.visible = true; p.rolo.position.set(ox, y, oz); p.rolo.scale.set(m, 1.3 * m, m); D.set(s, 0.12, k).normalize(); p.rolo.quaternion.setFromUnitVectors(cima, D);
    A.set(ox - s * 0.62 * m - k * 0.12 * m, y - 0.05 * m, oz - k * 0.62 * m + s * 0.12 * m); U.set(k, 0, -s).multiplyScalar(0.3 * m); D.set(-s * 0.25, -0.75, -k * 0.25).multiplyScalar(m);
    escrever(p, m, t, { onda: 0.07, ritmo: 8 });
  }
  function tirar(p) { p.grupo.removeFromParent(); p.pano.geometry.dispose(); p.mat.dispose(); p.mv.dispose(); }
  return { quadro, limpar() { for (const p of pecas.values()) tirar(p); pecas.clear(); }, get _dbg() { return pecas; } };
}
