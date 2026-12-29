/* =========================================================
   AS FESTAS DA TORCIDA DENTRO DO ESTÁDIO EM 3D (28/12/2026)

   O mosaico, o mosaico 3D, o bandeirão, os trapos e o papel picado que a torcida compra na loja (js/gestao/festas.js), no palco do estádio por dentro (estadio3d.js). As regras são as da vista de cima
   (js/diajogo/festas_cena.js, os pedidos do dono de 11/10/2026): o roteiro vem de `F.janelas`, as cores de `F.paleta`, e aqui só muda o jeito de desenhar, porque se vê de frente.

     const V = criarFestas({ E, esc, foco, F, leve });   // o estádio, px por metro, de quem é o lugar, o `J.festa`; `leve`: sem placa de vídeo
     cena.add(V.g); V.quadro(t); V.gol(); V.fim();

   O PEDAÇO DA FESTA: em volta da nossa torcida, na largura do setor, do degrau da frente ao de trás do mesmo lance (para onde o piso dá um salto: o anel de cima é outro lugar).
   ========================================================= */
import * as THREE from '../../js/lib/three-0.160.0/three.module.min.js';

const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const suave = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
/* 0 antes, sobe em `e` segundos, fica, desce em `s` */
const fase = (t, [a, b], e, s) => t <= a || t >= b ? 0 : Math.min(suave((t - a) / e), suave((b - t) / s));
const luz = c => { const k = new THREE.Color(c); return .299 * k.r + .587 * k.g + .114 * k.b; };
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d', { willReadFrequently: true })]; };
const pronta = im => im && (im._ok || im.naturalWidth > 0 || im instanceof HTMLCanvasElement);
const FONTE = '"Anton","Archivo Black","Arial Black",sans-serif';

export function criarFestas({ E, esc, foco, F, leve = false }) {
  const g = new THREE.Group(); g.name = 'festas'; const { p, dir, meio } = foco, l = [dir[1], -dir[0]];   // (`l` é a direita de quem olha do campo)
  const paleta = [...new Set((F.paleta || ['#c22', '#fff', '#111']).map(c => String(c).toLowerCase()))]; if (paleta.length < 2) paleta.push(luz(paleta[0]) > .4 ? '#141414' : '#f4f4f4');
  const ponto = (u, d) => [p.x + l[0] * u - dir[0] * d, p.y + l[1] * u - dir[1] * d], alt = (u, d) => { const q = ponto(u, d); return E.altura(q[0], q[1]); };
  /* ---- o pedaço ---- */
  const rel = [meio[0] - p.x, meio[1] - p.y], um = rel[0] * l[0] + rel[1] * l[1], dm = Math.max(2 * esc, -(rel[0] * dir[0] + rel[1] * dir[1])), Lw = Math.max(24 * esc, Math.min(52 * esc, (foco.larg || 40 * esc) * .94));
  /* os lances: fileiras de lugares seguidas; um corredor de mais de 1,6 m (ou o vão entre um anel e outro) separa. Vale o lance da torcida; se ele for raso demais pra uma arte, o maior que estiver perto */
  const PASSO = .4 * esc, cx = []; for (let i = 0; i < E.lugares.length; i += 4) { const x = E.lugares[i] - p.x, y = E.lugares[i + 1] - p.y, u = x * l[0] + y * l[1], d = -(x * dir[0] + y * dir[1]); if (Math.abs(u - um) < 9 * esc && d > 0 && d < 60 * esc) { const k = d / PASSO | 0; cx[k] = (cx[k] || 0) + 1; } }
  const lances = []; { let ini = -1, ult = -9, ant = 0; for (let k = 0; k <= cx.length; k++) if (cx[k] > 2) { const a = alt(um + 3 * esc, k * PASSO); if (ini < 0 || k - ult > 4 || a - ant > 1.9 * esc) { if (ini >= 0) lances.push([ini, ult]); ini = k; } ult = k; ant = a; } if (ini >= 0) lances.push([ini, ult]); }
  const longe = ([a, b]) => Math.max(0, a * PASSO - dm, dm - b * PASSO), fundo = ([a, b]) => (b - a) * PASSO, cand = lances.filter(q => fundo(q) > 7 * esc && longe(q) < 14 * esc).sort((a, b) => longe(a) - longe(b)), lance = cand[0] || lances.slice().sort((a, b) => fundo(b) - fundo(a))[0] || [dm / PASSO - 10, dm / PASSO + 10];
  let d0 = lance[0] * PASSO, d1 = (lance[1] + 1) * PASSO; if (d1 - d0 > 20 * esc) { const m = Math.max(d0 + 10 * esc, Math.min(d1 - 10 * esc, dm)); d0 = m - 10 * esc; d1 = m + 10 * esc; } const H = d1 - d0, u0 = um - Lw / 2;
  const partes = [], jogar = []; const guarda = o => { jogar.push(o); return o; };

  /* ---------- a arte ---------- */
  function arteDoMosaico(cv, x, W, A) {
    const n = 9, vert = F.oriListras !== 'horizontal', cor = i => paleta[i % paleta.length]; x.clearRect(0, 0, W, A);
    if (F.modoMosaico === 'frase') { x.fillStyle = paleta[0]; x.fillRect(0, 0, W, A); /* (cada papel é um ponto: letra com menos de 6 papéis de largura não se lê. O nome em uma ou duas linhas; não coube, a sigla) */
      const cabe = Lw / esc / .68 / 6, ps = F.nome.split(' '), pares = ps.map((_, i) => [ps.slice(0, i).join(' '), ps.slice(i).join(' ')].filter(Boolean)).sort((a, b) => Math.max(...a.map(q => q.length)) - Math.max(...b.map(q => q.length))), melhor = F.nome.length <= cabe ? [F.nome] : pares[0], txt = melhor && Math.max(...melhor.map(q => q.length)) <= cabe && melhor.length * 8 <= H / esc / .8 ? melhor : [F.sigla || F.nome];
      x.fillStyle = luz(paleta[1]) > luz(paleta[0]) - .15 && luz(paleta[1]) < luz(paleta[0]) + .15 ? '#fff' : paleta[1]; let px = A * .92 / txt.length; x.textAlign = 'center'; x.textBaseline = 'middle'; do { x.font = `900 ${px}px "Arial Black","Archivo Black",Arial,sans-serif`; px -= 1; } while (Math.max(...txt.map(q => x.measureText(q).width)) > W * .96 && px > 6); txt.forEach((q, i) => x.fillText(q, W / 2, A * (i + .54) / txt.length)); return; }
    for (let i = 0; i < n; i++) { x.fillStyle = cor(i); if (vert) x.fillRect(W * i / n, 0, W / n + 1, A); else x.fillRect(0, A * i / n, W, A / n + 1); }
    if (F.modoMosaico === 'escudo' && pronta(F.escudo)) { const e = F.escudo, r = (e.naturalWidth || e.width) / (e.naturalHeight || e.height), h = A * .94, w = h * r; /* (direto nas listras, sem bola atrás: dono, 12/10/2026) */ x.drawImage(e, W / 2 - w / 2, A / 2 - h / 2, w, h); }
  }
  function artePano(W, A) {
    /* a mesma arte da vista de cima: os raios nas cores, o escudo grande e o nome na faixa de baixo */
    const [cv, x] = tela(W, A); const pinta = () => { x.fillStyle = paleta[0]; x.fillRect(0, 0, W, A); x.save(); x.translate(W / 2, A * .42); for (let i = 0; i < 16; i++) { x.rotate(Math.PI / 8); x.beginPath(); x.moveTo(0, 0); x.lineTo(W, -W * .12); x.lineTo(W, W * .12); x.closePath(); x.fillStyle = paleta[i % paleta.length]; x.globalAlpha = .55; x.fill(); } x.restore(); x.globalAlpha = 1;
      const b = F.escudo, tem = pronta(b); if (tem) { const r = (b.naturalWidth || b.width) / (b.naturalHeight || b.height), h = A * .7, w = h * r; x.drawImage(b, W / 2 - w / 2, A * .05, w, h); }
      const f0 = paleta[2] || paleta[1], fc = paleta.find(c => c !== f0 && Math.abs(luz(c) - luz(f0)) > .2) || (luz(f0) > .4 ? '#111' : '#fff'); x.fillStyle = f0; x.fillRect(0, A * .8, W, A * .2);
      const txt = F.nome || F.sigla || ''; let px = A * .15; x.textAlign = 'center'; x.textBaseline = 'middle'; do { x.font = `900 ${px}px ${FONTE}`; px -= 2; } while (x.measureText(txt).width > W * .92 && px > 10); x.fillStyle = fc; x.fillText(txt, W / 2, A * .905); if (!tem && F.sigla) { x.font = `900 ${A * .4}px ${FONTE}`; x.fillStyle = luz(paleta[0]) > .4 ? '#111' : '#fff'; x.fillText(F.sigla, W / 2, A * .42); } };
    pinta(); const t = guarda(new THREE.CanvasTexture(cv)); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { t, pinta: () => { pinta(); t.needsUpdate = true; } };
  }
  /* (o escudo é imagem e chega depois) */
  const esperando = []; const quandoChegar = (im, f) => { if (im && !pronta(im)) esperando.push([im, f]); };

  /* ---------- O MOSAICO: um papel por lugar, na mão, do degrau da frente pro fundo, em onda ---------- */
  if (F.janelas.mosaico) {
    const L = []; for (let i = 0; i < E.lugares.length; i += 4) { const x = E.lugares[i] - p.x, y = E.lugares[i + 1] - p.y, u = x * l[0] + y * l[1], d = -(x * dir[0] + y * dir[1]); if (u > u0 && u < u0 + Lw && d >= d0 - .5 * esc && d <= d1) L.push([E.lugares[i], E.lugares[i + 1], E.lugares[i + 2], (u - u0) / Lw, (d - d0) / H]); }
    const geo = guarda(new THREE.PlaneGeometry(.8, .68)), mt = guarda(new THREE.MeshLambertMaterial({ side: THREE.DoubleSide, emissive: '#ffffff', emissiveIntensity: 0 })), m = new THREE.InstancedMesh(geo, mt, Math.max(1, L.length)); m.count = L.length; m.frustumCulled = false;
    const uP = { value: 0 }, uT = { value: 0 }; mt.onBeforeCompile = s => { s.uniforms.uP = uP; s.uniforms.uT = uT; s.vertexShader = 'uniform float uP; uniform float uT; attribute float fundo;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat q = clamp((uP * 1.7 - fundo * .7) / .5, 0.0, 1.0); q = q * q * (3.0 - 2.0 * q); float fz = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453); transformed.y *= q; transformed.x *= step(.02, q); transformed.y += -1.1 * (1.0 - q) + .035 * sin(uT * 3.0 + fz * 6.28);'); };
    geo.setAttribute('fundo', new THREE.InstancedBufferAttribute(new Float32Array(L.map(q => q[4])), 1)); const M = new THREE.Matrix4(), rot = new THREE.Quaternion().setFromEuler(new THREE.Euler(-.3, Math.atan2(dir[0], dir[1]), 0, 'YXZ')), e = new THREE.Vector3(esc, esc, esc), v = new THREE.Vector3(), c = new THREE.Color();
    L.forEach((q, i) => { M.compose(v.set(q[0], q[2] + 2.05 * esc, q[1]), rot, e); m.setMatrixAt(i, M); });
    const W = 160, A = Math.max(24, Math.round(W * H * 1.12 / Lw)), [cv, x] = tela(W, A), pintar = () => { arteDoMosaico(cv, x, W, A); const px = x.getImageData(0, 0, W, A).data; L.forEach((q, i) => { const a = Math.min(W - 1, q[3] * W | 0), b = Math.min(A - 1, (1 - q[4]) * A | 0), k = (b * W + a) * 4; m.setColorAt(i, c.setRGB(px[k] / 255, px[k + 1] / 255, px[k + 2] / 255, THREE.SRGBColorSpace)); }); if (m.instanceColor) m.instanceColor.needsUpdate = true; };
    pintar(); quandoChegar(F.escudo, pintar); g.add(m); partes.push(t => { const q = fase(t, F.janelas.mosaico, 1.6, 1.2); uP.value = q; uT.value = t; m.visible = q > 0; });
  }

  /* uma malha de pano sobre a arquibancada: a altura de cada ponto é a do degrau, alisada */
  const NU = leve ? 26 : 44, NV = leve ? 16 : 26;
  function pano(u1, larg, a, b) {
    const n = (NU + 1) * (NV + 1), base = new Float32Array(n), geo = guarda(new THREE.BufferGeometry()), pos = new Float32Array(n * 3), uv = new Float32Array(n * 2), ix = []; for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const k = j * (NU + 1) + i; let s = 0; for (const q of [-.5, 0, .5]) s += alt(u1 + larg * i / NU, a + (b - a) * j / NV + q * esc); base[k] = s / 3; uv[k * 2] = i / NU; uv[k * 2 + 1] = j / NV; if (i && j) ix.push(k - NU - 2, k - NU - 1, k, k - NU - 2, k, k - 1); }
    /* (a boca e a escada são buraco: o pano passa por cima, na altura dos vizinhos) */
    for (let r = 0; r < 3; r++) for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const k = j * (NU + 1) + i, e = base[k - (i ? 1 : 0)], d = base[k + (i < NU ? 1 : 0)]; if (base[k] < (e + d) / 2 - .4 * esc || base[k] > (e + d) / 2 + 1.2 * esc) base[k] = (e + d) / 2; }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(ix); return { geo, pos, base, n };
  }

  /* ---------- O BANDEIRÃO: sobe do alambrado pro fundo, por cima das cabeças, e ondula ---------- */
  if (F.janelas.bandeirao) {
    const larg = Math.min(Lw * .8, H * 1.7), a = d0 + .6 * esc, b = d1 - .6 * esc, u1 = um - larg / 2, P = pano(u1, larg, a, b), src = pronta(F.bandeira) ? F.bandeira : null; let tx; if (src) { tx = guarda(new THREE.CanvasTexture(src)); tx.colorSpace = THREE.SRGBColorSpace; } else tx = artePano(512, 300).t; tx.anisotropy = 4;
    const m = new THREE.Mesh(P.geo, guarda(new THREE.MeshLambertMaterial({ map: tx, side: THREE.DoubleSide }))); m.frustumCulled = false; g.add(m); let ver = src && src.versao;
    partes.push(t => { const q = fase(t, F.janelas.bandeirao, 3, 1.8); m.visible = q > 0; if (!q) return; if (src && src.versao !== ver) { ver = src.versao; tx.needsUpdate = true; } for (let j = 0; j <= NV; j++) for (let i = 0; i <= NU; i++) { const k = j * (NU + 1) + i, r = j / NV, s = i / NU, rr = Math.min(r, q * 1.02), frac = rr * NV, j0 = Math.min(NV - 1, frac | 0), h = P.base[j0 * (NU + 1) + i] + (P.base[(j0 + 1) * (NU + 1) + i] - P.base[j0 * (NU + 1) + i]) * (frac - j0), beira = Math.min(s, 1 - s, .12) / .12;
      const w = (.42 * Math.sin(t * 2.1 - r * 9 + s * 3) + .2 * Math.sin(t * 3.4 + s * 14 - r * 5)) * beira, c = ponto(u1 + larg * s + .4 * esc * Math.sin(t * .9), a + (b - a) * rr); P.pos[k * 3] = c[0]; P.pos[k * 3 + 1] = h + (2.75 + w - (1 - beira) * .5) * esc; P.pos[k * 3 + 2] = c[1]; } P.geo.attributes.position.needsUpdate = true; P.geo.computeVertexNormals(); });
  }

  /* ---------- O MOSAICO 3D: a bandeira gigante em pé, atrás da torcida, que desenrola de cima pra baixo ---------- */
  if (F.janelas.mosaico3d) {
    const larg = Math.min(Lw * .62, 26 * esc), h = larg * .56, A = artePano(768, 430), dd = d1 - .4 * esc, y0 = alt(um, dd) + 2.7 * esc, n = leve ? 14 : 24, geo = guarda(new THREE.PlaneGeometry(1, 1, n, 8)), m = new THREE.Mesh(geo, guarda(new THREE.MeshLambertMaterial({ map: A.t, side: THREE.DoubleSide, emissive: '#ffffff', emissiveMap: A.t, emissiveIntensity: .18 }))), P = geo.attributes.position, uv = geo.attributes.uv; m.frustumCulled = false; g.add(m); quandoChegar(F.escudo, A.pinta);
    const corda = guarda(new THREE.CylinderGeometry(.05 * esc, .05 * esc, 1, 5)), mc = guarda(new THREE.MeshLambertMaterial({ color: '#d8d2c0' })), cs = [-.5, 0, .5].map(k => { const o = new THREE.Mesh(corda, mc), c = ponto(um + larg * k, dd + 2 * esc); o.position.set(c[0], y0 + h / 2 + 1.5 * esc, c[1]); o.scale.y = h + 3 * esc; g.add(o); return o; });
    partes.push(t => { const q = fase(t, F.janelas.mosaico3d, 2.4, 1.4); m.visible = q > 0; for (const o of cs) o.visible = q > 0; if (!q) return; for (let i = 0; i < P.count; i++) { const s = uv.getX(i), r = uv.getY(i), y = 1 - (1 - r) * q, w = (.22 * Math.sin(t * 1.7 + s * 8 + r * 3)) * (1 - r * .6), c = ponto(um + larg * (s - .5), dd + (y * 1.8 - w) * esc); P.setXYZ(i, c[0], y0 + h * y, c[1]); } P.needsUpdate = true; geo.computeVertexNormals(); });
  }

  /* ---------- OS TRAPOS: tiras de pano do fundo ao alambrado, o jogo inteiro ---------- */
  if (F.janelas.trapos) {
    const n = Math.max(5, Math.round(Lw / (4.4 * esc))), larg = 1.5 * esc, NJ = 22, tiras = []; for (let k = 0; k < n; k++) { const u = u0 + Lw * (k + .5) / n, pos = [], ix = []; let hs = []; for (let j = 0; j <= NJ; j++) hs.push(alt(u, d0 - .3 * esc + (H + .3 * esc) * j / NJ)); hs = hs.map((v, j) => { const e = hs[Math.max(0, j - 1)], d = hs[Math.min(NJ, j + 1)]; return v < (e + d) / 2 - .5 * esc ? (e + d) / 2 : v; });
      for (let j = 0; j <= NJ; j++) for (const s of [-.5, .5]) { const c = ponto(u + s * larg, d0 - .3 * esc + (H + .3 * esc) * j / NJ); pos.push(c[0], hs[j] + (2.15 - .28 * Math.sin(j * 1.35 + k) * .5) * esc, c[1]); if (j && s > 0) { const q = j * 2; ix.push(q - 2, q - 1, q + 1, q - 2, q + 1, q); } }
      /* (a ponta da frente cai por cima da mureta) */
      { const c0 = ponto(u - larg / 2, d0 - .5 * esc), c1 = ponto(u + larg / 2, d0 - .5 * esc), q = pos.length / 3; pos.push(c0[0], hs[0] + .5 * esc, c0[1], c1[0], hs[0] + .5 * esc, c1[1]); ix.push(q, q + 1, 1, q, 1, 0); }
      const geo = guarda(new THREE.BufferGeometry()); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setIndex(ix); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, guarda(new THREE.MeshLambertMaterial({ color: paleta[k % paleta.length], side: THREE.DoubleSide }))); m.frustumCulled = false; g.add(m); tiras.push(m); }
    /* (enquanto o mosaico ou o bandeirão está no alto, as tiras saem, como na vista de cima) */
    partes.push(t => { const ocupa = ['mosaico', 'bandeirao', 'mosaico3d'].some(k => F.janelas[k] && t > F.janelas[k][0] - .4 && t < F.janelas[k][1] + .4); for (const m of tiras) m.visible = !ocupa; }); }

  /* ---------- O PAPEL PICADO: uma nuvem que cai girando; recomeça a cada gol nosso ---------- */
  let chuva = null;
  if (F.temPapel) {
    const n = leve ? 700 : 2600, geo = guarda(new THREE.PlaneGeometry(.36, .22)), mt = guarda(new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), m = new THREE.InstancedMesh(geo, mt, n), uT = { value: 0 }, M = new THREE.Matrix4(), c = new THREE.Color(), s = new Float32Array(n * 3); m.frustumCulled = false; m.visible = false;
    mt.onBeforeCompile = q => { q.uniforms.uT = uT; q.uniforms.uM = { value: esc }; q.uniforms.uD = { value: new THREE.Vector2(...dir) }; q.vertexShader = 'uniform float uT; uniform float uM; uniform vec2 uD; attribute vec3 jeito;\n' + q.vertexShader.replace('#include <begin_vertex>', `float vt = uT - jeito.x * 3.2; float a = vt * (3.0 + jeito.y * 5.0) + jeito.z * 6.28; vec3 transformed = position * uM * step(0.0, vt) * step(vt, 11.0);
      transformed = vec3(transformed.x * cos(a) - transformed.y * sin(a) * .4, transformed.x * sin(a) + transformed.y * cos(a) * .7, transformed.y * sin(a * 1.3)); float cai = vt * (.62 + jeito.y * .42); transformed += uM * vec3(uD.x * vt * .7 + sin(vt * 2.2 + jeito.z * 9.0) * .5, 5.6 * (1.0 - exp(-vt * 1.6)) - cai, uD.y * vt * .7 + cos(vt * 1.9 + jeito.y * 9.0) * .5);`); };
    for (let i = 0; i < n; i++) { const u = u0 + Lw * hash(i, 1), d = d0 + H * hash(i, 2), q = ponto(u, d); M.makeTranslation(q[0], alt(u, d) + (2.2 + hash(i, 3) * 2) * esc, q[1]); m.setMatrixAt(i, M); m.setColorAt(i, c.set(paleta[i % paleta.length])); s[i * 3] = hash(i, 4); s[i * 3 + 1] = hash(i, 5); s[i * 3 + 2] = hash(i, 6); } geo.setAttribute('jeito', new THREE.InstancedBufferAttribute(s, 3)); g.add(m);
    const filas = F.depois ? [] : [.2]; if (F.janelas.mosaico3d) filas.push(6.5); let de = -99, agora = 0; chuva = () => filas.push(agora); partes.push(t => { agora = t; while (filas.length && t >= filas[0]) { de = filas.shift(); } uT.value = t - de; m.visible = t - de < 14.4; });
  }

  return { g, regiao: { u0, Lw, d0, d1 }, gol() { if (chuva) chuva(); }, quadro(t) { for (let i = esperando.length - 1; i >= 0; i--) if (pronta(esperando[i][0])) esperando.splice(i, 1)[0][1](); for (const f of partes) f(t); }, fim() { g.removeFromParent(); g.traverse(o => { if (o.isInstancedMesh) o.dispose(); }); for (const o of jogar) o.dispose(); } };
}
