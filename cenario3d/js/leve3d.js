/* =========================================================
   O MODO LEVE DA BRIGA EM 3D (dono, 22/12/2026)

   O dono, num computador sem placa de vídeo: 1 quadro por segundo. Ali
   quem desenha é o processador, e o que custa é a conta de cada ponto da
   tela (medido: 1.250 ms por quadro; o relevo e o reflexo das paredes,
   as cinco luzes de poste e a sombra eram dois terços). No modo leve:
   - A LUZ JÁ VEM PINTADA (`assar`): a claridade do sol, do céu e dos
     postes é calculada uma vez, por canto de parede, e vai na cor do
     vértice; o material vira o mais simples que existe (a textura vezes a
     cor). A casa é a mesma, sem o relevo e sem o reflexo.
   - sem sombra (fica o disco escuro no pé do boneco), sem luz de poste de
     verdade, e com 3/4 dos pontos da tela (as beiras seguem suavizadas).
   - a cena em poucas malhas, pintada da rua pra dentro; o bairro em volta
     em cor lisa, por blocos, e só os que a câmera vê.
   Quem liga é o briga3d.js: na hora, quando o navegador diz que não há
   placa de vídeo; ou depois de medir, quando a briga não anda.
   ========================================================= */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
import { corMedia } from './horizonte3d.js?v=d1f64c00a4';

/* o navegador está desenhando no processador? */
export function semPlaca() {
  try {
    const g = document.createElement('canvas').getContext('webgl2'); if (!g) return true;
    const e = g.getExtension('WEBGL_debug_renderer_info'), nome = String(g.getParameter(e ? e.UNMASKED_RENDERER_WEBGL : g.RENDERER) || '');
    const p = g.getExtension('WEBGL_lose_context'); if (p) p.loseContext();
    return /swiftshader|llvmpipe|softpipe|software|basic render/i.test(nome);
  } catch (e) { return false; }
}

/* o tom de cinema (ACES) do three, pra uma cor */
function cinema(r, g, b, e) {
  e /= 0.6; r *= e; g *= e; b *= e;
  const f = v => (v * (v + 0.0245786) - 0.000090537) / (v * (0.983729 * v + 0.432951) + 0.238081);
  const x = f(0.59719 * r + 0.35458 * g + 0.04823 * b), y = f(0.076 * r + 0.90834 * g + 0.01566 * b), z = f(0.0284 * r + 0.13383 * g + 0.83777 * b);
  return [1.60475 * x - 0.53108 * y - 0.07367 * z, -0.10208 * x + 1.10813 * y - 0.00605 * z, -0.00327 * x - 0.07276 * y + 1.07602 * z];
}
const naTela = v => (v <= 0 ? 0 : v >= 1 ? 1 : v < 0.0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - 0.055);

/* O MATERIAL: a textura vezes a cor do vértice, e a névoa. A conta de cor inteira (a luz, o tom de cinema, a passagem pra cor
   da tela) já foi feita no vértice, em cima da cor média da textura: por ponto da tela sobra uma leitura e uma mistura */
const VERT = `attribute vec3 cor; varying vec3 vCor; varying vec2 vUv2; varying float vProf;
#ifdef FIO
attribute vec3 lado; uniform float porPonto;
#endif
#ifdef FOLHA
varying vec3 vLugar;
#endif
void main() {
  vec4 p = modelViewMatrix * vec4(position, 1.0);
#ifdef FIO
  /* (o fio nunca fica mais fino que um ponto da tela: fino, ele vira um tracejado que pisca) */
  p.xyz += normalize((modelViewMatrix * vec4(lado, 0.0)).xyz) * max(0.0, -p.z * porPonto * 0.55 - 0.2);
#endif
#ifdef FOLHA
  vLugar = (modelMatrix * vec4(position, 1.0)).xyz;
#endif
  vCor = cor; vProf = -p.z; vUv2 = uv; gl_Position = projectionMatrix * p;
}`;
/* (a copa que abre em volta do líder: briga3d.js) */
export const JANELA_GLSL = `
bool naJanela(vec3 lugar, float fundo) {
  if (fundo > janela.w) return false;
  /* (a câmera dentro da copa: a folha colada nela some inteira, na tela toda) */
  if (fundo < janela.w * 0.55) return true;
  float d = distance(gl_FragCoord.xy, janela.xy) / max(1.0, janela.z);
  vec3 q = floor(lugar / 7.0);
  return d + fract(sin(dot(q, vec3(12.99, 78.23, 37.72))) * 43758.5) * 0.35 < 1.1;
}`;
const FRAG = `uniform vec3 corNevoa; uniform float nevoa; varying vec3 vCor; varying vec2 vUv2; varying float vProf;
#ifdef COM_MAPA
uniform sampler2D mapa;
#endif
#ifdef FOLHA
varying vec3 vLugar; uniform vec4 janela;${JANELA_GLSL}
#endif
void main() {
#ifdef FOLHA
  if (naJanela(vLugar, vProf)) discard;
#endif
  vec3 c = vCor;
#ifdef COM_MAPA
  vec4 t = texture2D(mapa, vUv2);
  #ifdef RECORTE
  if (t.a < 0.5) discard;
  #endif
  c *= t.rgb;
#endif
  float d = vProf * nevoa;
  gl_FragColor = vec4(mix(corNevoa, c, exp(-d * d)), 1.0);
}`;

/* A ORDEM DE PINTAR: o que já está coberto não se pinta de novo. `longe(x, z)` diz a quantos metros da rua está um ponto; os
   triângulos de cada malha vão do mais perto da rua (a fachada) pro mais longe (o miolo do quarteirão, que ela cobre) */
function daRuaPraDentro(P, I, mw, longe) {
  const v = new THREE.Vector3(), n = I.length / 3, k = new Float32Array(n), o = new Uint32Array(n), J = new Uint32Array(I.length);
  for (let i = 0; i < n; i++) {
    let m = 1e9; o[i] = i;
    for (let c = 0; c < 3; c++) { const w = I[i * 3 + c] * 3; v.set(P[w], P[w + 1], P[w + 2]).applyMatrix4(mw); m = Math.min(m, longe(v.x, v.z)); }
    k[i] = m;
  }
  o.sort((a, b) => k[a] - k[b]);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) J[i * 3 + c] = I[o[i] * 3 + c];
  return J;
}
/* a distância até a rua, da grade de alturas da ficha (onde não tem casa é 0), em unidades do jogo */
export function distanciaDaRua(alt, cols, rows, cel) {
  const d = new Float32Array(cols * rows);
  for (let i = 0; i < d.length; i++) d[i] = alt[i] > 5 ? 1e6 : 0;
  const ve = (i, r, c) => { if (r >= 0 && r < rows && c >= 0 && c < cols) d[i] = Math.min(d[i], d[r * cols + c] + 1); };
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const i = r * cols + c; ve(i, r - 1, c); ve(i, r, c - 1); }
  for (let r = rows - 1; r >= 0; r--) for (let c = cols - 1; c >= 0; c--) { const i = r * cols + c; ve(i, r + 1, c); ve(i, r, c + 1); }
  return (x, z) => {
    const cx = Math.max(0, Math.min(cols - 1, Math.floor(x / cel))), cz = Math.max(0, Math.min(rows - 1, Math.floor(z / cel)));
    return d[cz * cols + cx] * cel + Math.abs(x - (cx + 0.5) * cel) + Math.abs(z - (cz + 0.5) * cel);
  };
}
/* o céu de foto numa bola, pintado depois das casas (o do three é pintado antes de tudo, e quase todo ele é coberto) */
export function bolaDoCeu(foto, raio) {
  const t = foto.clone(); t.mapping = THREE.UVMapping; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true;
  const g = new THREE.SphereGeometry(raio, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.56); g.scale(-1, 1, 1); g.rotateY(Math.PI);
  const o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: t, fog: false, depthWrite: false, side: THREE.DoubleSide }));
  o.renderOrder = 9; o.frustumCulled = false; o.userData.longe = true;
  return o;
}

/* O BAIRRO EM VOLTA NO MODO LEVE: tudo numa cor lisa (a média da textura: a mais de 45 m não se vê o tijolo), cortado em 3 × 3
   blocos por lado. Um bloco é um desenho só, e o que está fora da câmera ou no fundo da névoa não se desenha */
export function bairroLeve(volta) {
  const filhos = volta.grupo.children.filter(o => o.isMesh), lugares = [], vistos = new Set(), molde = [];
  for (const o of filhos) {
    const k = o.position.x + ',' + o.position.z; if (!vistos.has(k)) { vistos.add(k); lugares.push(o.position.clone()); }
    if (!molde.some(q => q.geometry === o.geometry)) molde.push(o);
  }
  const cx = new THREE.Box3(), sacos = new Map(), v = [0, 0, 0];
  for (const o of molde) { o.geometry.computeBoundingBox(); cx.union(o.geometry.boundingBox); }
  const W = (cx.max.x - cx.min.x) / 3, H = (cx.max.z - cx.min.z) / 3;
  for (const o of molde) {
    const g = o.geometry, m = o.material, p = g.attributes.position, cv = m.vertexColors && g.attributes.color, md = m.map ? corMedia(m.map) : null, I = g.index;
    if (/^pichacao/.test(m.name || '')) continue;
    for (let i = 0; i < I.count; i += 3) {
      for (let c = 0; c < 3; c++) v[c] = I.getX(i + c);
      const xs = v.map(q => p.getX(q)), zs = v.map(q => p.getZ(q)), largo = Math.max(...xs) - Math.min(...xs) > W * 0.7 || Math.max(...zs) - Math.min(...zs) > H * 0.7;
      const k = largo ? 'chao' : Math.min(2, Math.floor(((xs[0] + xs[1] + xs[2]) / 3 - cx.min.x) / W)) + ',' + Math.min(2, Math.floor(((zs[0] + zs[1] + zs[2]) / 3 - cx.min.z) / H));
      let q = sacos.get(k); if (!q) sacos.set(k, q = { P: [], C: [] });
      for (const w of v) {
        q.P.push(p.getX(w), p.getY(w), p.getZ(w));
        q.C.push(m.color.r * (cv ? cv.getX(w) : 1) * (md ? md.r : 1), m.color.g * (cv ? cv.getY(w) : 1) * (md ? md.g : 1), m.color.b * (cv ? cv.getZ(w) : 1) * (md ? md.b : 1));
      }
    }
  }
  const grupo = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ vertexColors: true }), geos = [], blocos = [];
  for (const [k, q] of sacos) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(q.C, 3));
    geos.push(g);
    for (const l of lugares) { const o = new THREE.Mesh(g, mat); o.position.copy(l); o.userData.longe = true; o.name = 'bairro'; grupo.add(o); if (k !== 'chao') blocos.push(o); }
  }
  for (const o of filhos) o.visible = false;
  volta.grupo.add(grupo);
  const c = new THREE.Vector3();
  return {
    grupo,
    ver(cam, ate) { for (const o of blocos) { const e = o.geometry.boundingSphere; c.copy(e.center).add(o.position); o.visible = Math.hypot(c.x - cam.position.x, c.z - cam.position.z) - e.radius < ate; } },
    liberar() { mat.dispose(); for (const g of geos) g.dispose(); }
  };
}

/* A FOLHA POR TUFO DE 5 M (22/12/2026): com a briga debaixo da árvore, a folha perto da câmera enchia a tela e custava de 100 a
   190 ms por quadro, mesmo sumindo no ponto (`naJanela`): sem placa de vídeo, o ponto já foi calculado. O tufo que está bem mais
   perto da câmera do que o bonde nem se desenha */
export function tufosDeFolha(grupo) {
  const blocos = [], geos = [], c = new THREE.Vector3(), LADO = 65;
  for (const o of grupo.children.filter(q => q.isMesh && /^folh/.test(q.material.name || ''))) {
    const g = o.geometry, p = g.attributes.position, ix = g.index, sacos = new Map();
    for (let i = 0; i < ix.count; i += 3) {
      const a = ix.getX(i), b = ix.getX(i + 1), d = ix.getX(i + 2), k = Math.floor((p.getX(a) + p.getX(b) + p.getX(d)) / 3 / LADO) + ',' + Math.floor((p.getZ(a) + p.getZ(b) + p.getZ(d)) / 3 / LADO);
      if (!sacos.has(k)) sacos.set(k, []);
      sacos.get(k).push(a, b, d);
    }
    for (const I of sacos.values()) {
      /* (os mesmos vértices: só o índice é do tufo) */
      const q = new THREE.BufferGeometry(); for (const n in g.attributes) q.setAttribute(n, g.attributes[n]);
      q.setIndex(I);
      const cx = new THREE.Box3(); for (const i of I) cx.expandByPoint(c.fromBufferAttribute(p, i));
      q.boundingBox = cx; q.boundingSphere = cx.getBoundingSphere(new THREE.Sphere());
      const m = new THREE.Mesh(q, o.material); m.name = o.name; m.renderOrder = o.renderOrder; m.userData.longe = true; o.parent.add(m); geos.push(q); blocos.push(m);
    }
    o.visible = false;
  }
  return {
    /* `ate`: a distância da câmera até o líder */
    ver(cam, ate) { for (const o of blocos) { const e = o.geometry.boundingSphere; o.visible = !(ate > 0) || c.copy(e.center).applyMatrix4(o.matrixWorld).distanceTo(cam.position) > ate * 0.62 + e.radius * 0.3; } },
    liberar() { for (const g of geos) g.dispose(); }
  };
}

/* `grupos`: o que assar. Troca a malha e o material de cada peça pelos de luz pintada.
   Devolve { pintar(luz), tela(cam, altura), liberar() }; `luz`: { sol, rumo, ceu, chao (cores já na força), postes: [{x,y,z}],
   poste (cor), alcance, exposicao, corNevoa, nevoa } */
export function assar(grupos, longe, janela) {
  const feitas = new Map(), mats = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  const U0 = { corNevoa: { value: new THREE.Color() }, nevoa: { value: 0 }, porPonto: { value: 0 } }, texturas = [];
  const matDe = (m, fio) => {
    const k = m.uuid + (fio ? 'fio' : '');
    if (mats.has(k)) return mats.get(k);
    const def = {}, un = { corNevoa: U0.corNevoa, nevoa: U0.nevoa, porPonto: U0.porPonto };
    let media = null;
    if (m.map) {
      const x = m.map.clone(); x.colorSpace = THREE.NoColorSpace; x.anisotropy = 1; x.minFilter = THREE.LinearMipmapNearestFilter; x.needsUpdate = true; texturas.push(x);
      un.mapa = { value: x }; def.COM_MAPA = ''; media = corMedia(m.map);
      if (m.alphaTest || m.transparent) def.RECORTE = '';
    }
    if (fio) def.FIO = '';
    if (janela && /^folh/.test(m.name || '')) { def.FOLHA = ''; un.janela = janela; }
    const q = new THREE.ShaderMaterial({ uniforms: un, defines: def, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, toneMapped: false });
    q.name = m.name; mats.set(k, { q, media });
    return mats.get(k);
  };
  for (const grupo of grupos) grupo.updateMatrixWorld(true);
  grupos.forEach((grupo, volta) => grupo.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || o.isSkinnedMesh || Array.isArray(o.material)) return;
    if (!o.material.isMeshStandardMaterial && !o.material.isMeshLambertMaterial) return;
    const g = o.geometry, m = o.material, fio = o.name === 'fio', k = g.uuid + '|' + m.uuid, mt = matDe(m, fio);
    if (!feitas.has(k)) {
      const p = g.attributes.position, u = g.attributes.uv, cv = m.vertexColors && g.attributes.color, ix = g.index, tot = ix ? ix.count : p.count;
      const P = [], U = [], N = [], C = [], I = [], ja = new Map();
      for (let i = 0; i + 2 < tot; i += 3) {
        const t = ix ? [ix.getX(i), ix.getX(i + 1), ix.getX(i + 2)] : [i, i + 1, i + 2];
        a.fromBufferAttribute(p, t[0]).applyMatrix4(o.matrixWorld); b.fromBufferAttribute(p, t[1]).applyMatrix4(o.matrixWorld); c.fromBufferAttribute(p, t[2]).applyMatrix4(o.matrixWorld);
        n.copy(b).sub(a).cross(c.sub(a)).normalize();
        if (n.y < -0.02) n.negate();                                  /* (o telhado vem com a face pra qualquer lado: vale a de cima) */
        /* (o mesmo canto, na face virada pro mesmo lado, é um vértice só) */
        const lado = (Math.round(n.x * 8) + 8) * 289 + (Math.round(n.y * 8) + 8) * 17 + Math.round(n.z * 8) + 8;
        for (const v of t) {
          const kv = v * 4913 + lado; let w = ja.get(kv);
          if (w === undefined) {
            w = P.length / 3; ja.set(kv, w);
            P.push(p.getX(v), p.getY(v), p.getZ(v)); U.push(u ? u.getX(v) : 0, u ? u.getY(v) : 0); N.push(n.x, n.y, n.z);
            C.push(m.color.r * (cv ? cv.getX(v) : 1), m.color.g * (cv ? cv.getY(v) : 1), m.color.b * (cv ? cv.getZ(v) : 1));
          }
          I.push(w);
        }
      }
      const q = new THREE.BufferGeometry();
      q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
      q.setAttribute('cor', new THREE.Float32BufferAttribute(new Float32Array(C.length), 3)); q.setIndex(new THREE.BufferAttribute(longe && !volta ? daRuaPraDentro(P, I, o.matrixWorld, longe) : new Uint32Array(I), 1));
      if (fio) q.setAttribute('lado', new THREE.Float32BufferAttribute(N, 3));
      q.computeBoundingSphere();
      feitas.set(k, { q, N, C, mw: o.matrixWorld.clone(), media: mt.media });
    }
    /* (primeiro os bonecos, que são 0; as casas; o chão, que elas cobrem; e o bairro em volta) */
    o.renderOrder = (volta ? 3 : 1) + (/^(asfalto|calcada|intertravado|terra|grama|paralelepipedo|viela|quadra|quadra_az)/.test(m.name || '') ? 1 : 0);
    o.geometry = feitas.get(k).q; o.material = mt.q; o.castShadow = o.receiveShadow = false;
  }));
  return {
    pintar(L) {
      const um = { r: 1, g: 1, b: 1 };
      for (const f of feitas.values()) {
        const cor = f.q.attributes.cor, p = f.q.attributes.position, T = f.media || um, tr = naTela(T.r) || 1, tg = naTela(T.g) || 1, tb = naTela(T.b) || 1;
        for (let i = 0; i < cor.count; i++) {
          const nx = f.N[i * 3], ny = f.N[i * 3 + 1], nz = f.N[i * 3 + 2], deitada = Math.abs(ny) > 0.99;
          const s = deitada ? L.rumo.y : Math.max(0, nx * L.rumo.x + ny * L.rumo.y + nz * L.rumo.z), h = deitada ? 1 : ny * 0.5 + 0.5;
          let r = L.sol.r * s + L.chao.r + (L.ceu.r - L.chao.r) * h, g = L.sol.g * s + L.chao.g + (L.ceu.g - L.chao.g) * h, z = L.sol.b * s + L.chao.b + (L.ceu.b - L.chao.b) * h;
          if (L.postes.length) {
            a.fromBufferAttribute(p, i).applyMatrix4(f.mw); let l = 0;
            for (const q of L.postes) { const d = Math.hypot(q.x - a.x, q.y - a.y, q.z - a.z) / L.alcance; if (d < 1) l += (1 - d) * (1 - d); }
            l = Math.min(1, l); r += L.poste.r * l; g += L.poste.g * l; z += L.poste.b * l;
          }
          const [x, y, w] = cinema(f.C[i * 3] * r * T.r, f.C[i * 3 + 1] * g * T.g, f.C[i * 3 + 2] * z * T.b, L.exposicao);
          cor.setXYZ(i, naTela(x) / tr, naTela(y) / tg, naTela(w) / tb);
        }
        cor.needsUpdate = true;
      }
      L.corNevoa.getRGB(U0.corNevoa.value, THREE.SRGBColorSpace); U0.nevoa.value = L.nevoa;
    },
    /* o tamanho de um ponto da tela a 1 de distância (pro fio) */
    tela(cam, altura) { U0.porPonto.value = 2 * Math.tan(cam.fov * Math.PI / 360) / Math.max(1, altura); },
    liberar() { for (const f of feitas.values()) f.q.dispose(); for (const m of mats.values()) m.q.dispose(); for (const x of texturas) x.dispose(); }
  };
}
