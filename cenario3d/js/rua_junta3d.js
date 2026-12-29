/* =========================================================
   rua_junta3d.js — A RUA EM POUCAS ORDENS DE DESENHO, sem placa de vídeo (29/12/2026)

   A chegada tem centenas de malhas à vista, uma por foto e por quadra, e sem placa cada ordem de desenho custa quase o mesmo que a malha.
   Aqui tudo o que é parado e tem o mesmo jeito vira uma malha só:
     - as fotos vão pra uma pilha (textura em camadas), e cada ponto diz qual é a camada dele;
     - os triângulos ficam em blocos de 24 m, e só os blocos que a câmera vê entram na lista, do mais perto pro mais longe;
     - a peça miúda e o mato rasteiro saem da lista quando estão longe.
   O que acende à noite, o que tem jeito próprio e a foto grande demais ficam como estavam.

     import { juntarRua } from './rua_junta3d.js';
     await juntarRua(cenario, { R, sol, M, LUZ });
   ========================================================= */
import * as THREE from '../../js/lib/three-0.160.0/three.module.min.js';

const BLOCO = 12, MIUDO = 45, MATO = 60, FOLGA = 4;

/* a rua se avisa da câmera antes de cada desenho: é só pra isso que ela é um LOD */
class Rua extends THREE.LOD {
  constructor(R, sol, M, LUZ) {
    super(); this.LUZ = LUZ; this.noite = false;
    const S = sol.shadow, U = this.comuns = { solCor: LUZ.solCor, posteCor: LUZ.posteCor, posteEm: LUZ.posteEm, somM: { value: S.matrix }, somN: { value: S.normalBias }, somBias: { value: S.bias }, somMapa: { value: null }, tudoM: { value: new THREE.Matrix4() }, nevoaCor: { value: new THREE.Color() }, nevoa: { value: 0 } };
    /* (o mapa da sombra nasce no primeiro quadro, e a névoa muda com a hora) */
    this.antes = (R, cena, cam) => { U.tudoM.value.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); U.somMapa.value = S.map ? S.map.texture : null; if (cena.fog) { cena.fog.color.getRGB(U.nevoaCor.value, THREE.SRGBColorSpace); U.nevoa.value = cena.fog.density || 0; } };
    this.R = R; this.sol = sol; this.M = M; this.tipos = []; this.idade = 1e9; this.fov = 0; this.p0 = new THREE.Vector3(); this.r0 = new THREE.Quaternion(); this.p = new THREE.Vector3(); this.r = new THREE.Quaternion(); this.mt = new THREE.Matrix4(); this.f = new THREE.Frustum(); this.e = new THREE.Vector3(); this.d = new THREE.Vector3(); }
  update(cam) {
    const { M, p, r, d } = this, sm = this.R.shadowMap, sombra = sm.enabled && this.sol.castShadow && (sm.needsUpdate || sm.autoUpdate), fov = cam.fov * cam.aspect;
    cam.getWorldPosition(p); cam.getWorldQuaternion(r);
    if (this.noite !== this.LUZ.deNoite.value > .5) { this.noite = !this.noite; for (const { m } of this.tipos) { if (this.noite) m.material.defines.NOITE = 1; else delete m.material.defines.NOITE; m.material.needsUpdate = true; } }
    if (!sombra && !this.comSombra && ++this.idade < 60 && this.fov === fov && p.distanceTo(this.p0) < 1.5 * M && r.angleTo(this.r0) < .02) return;
    this.idade = 0; this.fov = fov; this.p0.copy(p); this.r0.copy(r); this.comSombra = sombra;
    const F = this.f.setFromProjectionMatrix(this.mt.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)).planes, folga = FOLGA * M, s = this.sol.target.position, raio = sombra ? this.sol.shadow.camera.right * 1.415 : 0;
    /* (na névoa mais fechada da noite, a peça some mais cedo) */
    const nv = this.comuns.nevoa.value * M, perto = nv > .0088 ? Math.max(.8, .0088 / nv) : 1;
    if (sombra) this.e.subVectors(this.sol.position, s).normalize();
    for (const t of this.tipos) {
      const L = [];
      for (const b of t.blocos) {
        const q = Math.hypot(b.x - p.x, b.y - p.y, b.z - p.z) - b.r; let ve = !b.ate || q < b.ate * perto; if (ve) for (const f of F) if (f.normal.x * b.x + f.normal.y * b.y + f.normal.z * b.z + f.constant < -b.r - folga) { ve = false; break; }
        /* (no quadro em que a sombra é refeita entra também quem está atrás da câmera e faz sombra na cena) */
        if (!ve && sombra && t.sombra) { d.set(b.x - s.x, b.y - s.y, b.z - s.z); ve = d.cross(this.e).length() < raio + b.r; }
        if (ve) { b.d = q; L.push(b); }
      }
      /* (o que é inteiro vai de perto pra longe, e a parede da frente poupa a de trás; a pintura do chão, uma por cima da outra, na ordem em que veio) */
      if (t.ordem) L.sort((a, b) => a.k - b.k || a.d - b.d); else L.sort((a, b) => a.d - b.d);
      const ix = t.m.geometry.index; let k = 0; for (const b of L) { ix.array.set(b.I, k); k += b.I.length; }
      t.m.geometry.setDrawRange(0, k); t.m.visible = k > 0; if (k) { ix.clearUpdateRanges(); ix.addUpdateRange(0, k); ix.needsUpdate = true; }
    }
  }
}

/* O CÉU POR ÚLTIMO: o do Three pinta a tela inteira antes, e a câmera olha quase só pra chão e casa. Aqui ele só pinta onde não ficou nada na frente */
function abobada() {
  const L = 48, A = 24, P = [], U = [], I = []; for (let j = 0; j <= A; j++) for (let i = 0; i <= L; i++) { const a = (i / L - .5) * 2 * Math.PI, b = (j / A - .5) * Math.PI; P.push(Math.cos(a) * Math.cos(b), Math.sin(b), Math.sin(a) * Math.cos(b)); U.push(i / L, j / A); if (i < L && j < A) { const k = j * (L + 1) + i; I.push(k, k + 1, k + L + 1, k + 1, k + L + 2, k + L + 1); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
  const o = new THREE.Mesh(g, new THREE.ShaderMaterial({ name: 'céu da rua', side: THREE.DoubleSide, depthWrite: false, toneMapped: false, uniforms: { t: { value: null } },
    vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * vec4(mat3(viewMatrix) * position * 100.0, 1.0); gl_Position.z = gl_Position.w * 0.999999; }',
    fragmentShader: 'uniform sampler2D t; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(t, vUv).rgb, 1.0);\n#include <colorspace_fragment>\n}' }));
  o.name = 'céu da rua'; o.renderOrder = 1; o.frustumCulled = false; o.visible = false; o.matrixAutoUpdate = false; return o;
}
/* O MATERIAL DA RUA: a mesma conta do `deProcessador` (a luz assada em cada canto, a sombra de um ponto só, os postes de noite, a névoa), sem o que a rua não usa.
   O geral do Three, por ponto da tela, custava quase o dobro */
/* (a cor do canto passa de 1 na parede pintada por cima da foto do reboco: vai guardada em quartos) */
const VS = `#include <common>
attribute vec4 luzV, camada; attribute vec3 color; attribute vec2 uvP; uniform mat4 somM, tudoM; uniform float somN; uniform vec3 solCor;
varying vec3 vSom; varying float vLonge; flat varying vec3 vCam;
#ifdef FOTO
varying vec2 vUv; varying vec3 vCor, vClaro; varying float vSol;
#else
varying vec3 vNaSombra, vDoSol;
#endif
#ifdef NOITE
varying vec3 vOnde, vTinta;
#endif
void main() {
  vCam = vec3(camada.x, camada.y * 0.001, camada.z / 255.0); vSom = (somM * vec4(position + normal * somN, 1.0)).xyz; float sol = luzV.a * RECIPROCAL_PI; vec3 cor = color * 3.8802;
  /* (sem foto, a cor já sai pronta do canto: na sombra e o que o sol soma) */
  #ifdef FOTO
  vUv = uvP; vCor = cor; vClaro = luzV.rgb * 2.0; vSol = sol;
  #else
  vNaSombra = (cor + vCam.y) * luzV.rgb * 2.0; vDoSol = (cor + vCam.y) * solCor * sol;
  #endif
  #ifdef NOITE
  vOnde = position; vTinta = cor + vCam.y;
  #endif
  gl_Position = tudoM * vec4(position, 1.0); vLonge = gl_Position.w;
}`;
const FS = `#include <common>
#include <packing>
uniform vec3 nevoaCor, solCor; uniform float nevoa, somBias; uniform sampler2D somMapa; varying vec3 vSom; varying float vLonge; flat varying vec3 vCam;
#ifdef FOTO
varying vec2 vUv; varying vec3 vCor, vClaro; varying float vSol; uniform mediump sampler2DArray pilha;
#else
varying vec3 vNaSombra, vDoSol;
#endif
#ifdef NOITE
varying vec3 vOnde, vTinta; uniform vec3 posteCor; uniform vec4 posteEm[5];
#endif
void main() {
  float s = 1.0, a = vCam.z;
  #ifdef SOMBRA
  vec2 q = abs(vSom.xy - 0.5); s = max(q.x, q.y) > 0.5 ? 1.0 : step(vSom.z + somBias, unpackRGBAToDepth(texture2D(somMapa, vSom.xy)));
  #endif
  #ifdef FOTO
  vec4 f = texture(pilha, vec3(vUv, vCam.x)); a *= f.a;
  #ifdef RECORTE
  if (a < RECORTE) discard; a = 1.0;
  #endif
  vec3 tinta = f.rgb * vCor + vCam.y, c = tinta * (vClaro + solCor * (vSol * s));
  #else
  vec3 c = vNaSombra + vDoSol * s;
  #endif
  #ifdef NOITE
  #ifndef FOTO
  vec3 tinta = vTinta;
  #endif
  vec3 luz = vec3(0.0); for (int i = 0; i < 5; i++) { vec3 d = posteEm[i].xyz - vOnde; float q = dot(d, d) * posteEm[i].w, k = clamp(1.0 - q * q, 0.0, 1.0); luz += posteCor * (k * k * 0.62); }
  c += tinta * luz;
  #endif
  gl_FragColor = vec4(c, a);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  float e = nevoa * vLonge; gl_FragColor.rgb = mix(nevoaCor, gl_FragColor.rgb, exp(-e * e));
}`;
/* a sombra da folha recortada pega a foto na mesma pilha */
function sombraNaPilha(m, foto) {
  m.onBeforeCompile = sh => { sh.uniforms.pilha = { value: foto };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 camada; attribute vec2 uvP; flat varying float vCam; varying vec2 vPilha;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvCam = camada.x; vPilha = uvP;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nflat varying float vCam; varying vec2 vPilha; uniform mediump sampler2DArray pilha;').replace('#include <map_fragment>', 'diffuseColor *= texture(pilha, vec3(vPilha, vCam));'); };
  m.customProgramCacheKey = () => 'sombra na pilha'; return m;
}
/* a cor da tela sem a potência, que é das contas mais caras sem placa: três raízes, com erro de menos de um tom em 255 fora do quase preto. Vale pra tudo o que
   este Three desenha a partir daqui */
export function corBarata() {
  const C = THREE.ShaderChunk, a = C.colorspace_pars_fragment, b = a.replace(/(vec4 sRGBTransferOETF\( in vec4 value \) \{)[\s\S]*?\n\}/, `$1
	vec3 a = sqrt( max( value.rgb, vec3( 0.0 ) ) ), b = sqrt( a ), c = sqrt( b ); return vec4( max( 0.662002687 * a + 0.684122060 * b - 0.323583601 * c - 0.0225411470 * value.rgb, vec3( 0.0 ) ), value.a );
}`);
  C.colorspace_pars_fragment = b; return a !== b;
}

/* os programas da rua compilados antes de ela chegar: o navegador compila ao lado enquanto a página monta a cena, e o primeiro quadro não espera. Ficam vivos com o renderizador */
export function aquecerRua(R, cena, cam, sol) {
  const g = new THREE.BufferGeometry(), grupo = new THREE.Group(); g.setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(9), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(12), 4, true));
  for (const d of [{}, { FOTO: 1 }, { FOTO: 1, RECORTE: '0.420' }]) grupo.add(new THREE.Mesh(g, new THREE.ShaderMaterial({ name: 'rua', vertexShader: VS, fragmentShader: FS, defines: sol.castShadow ? { ...d, SOMBRA: 1 } : d, side: THREE.DoubleSide })));
  R.compile(grupo, cam, cena); return grupo;
}

/* as fotos numa textura em camadas, todas do mesmo tamanho. Vai direto pra memória da placa, sem passar por lista de números: são até 100 MB */
export const noTamanho = (i, W, H, vira) => { if (i.data) i = new ImageData(new Uint8ClampedArray(i.data), i.width, i.height); return i.width === W && i.height === H && !vira && !(i instanceof ImageData) ? i : createImageBitmap(i, { resizeWidth: W, resizeHeight: H, resizeQuality: 'high', premultiplyAlpha: 'none', colorSpaceConversion: 'none', imageOrientation: vira ? 'flipY' : 'none' }); };
async function empilhar(R, fotos, W, H, pausa) {
  /* (a foto que veio da segunda linha já é a imagem pronta, no tamanho) */
  const imgs = await Promise.all(fotos.map(t => t.isTexture ? noTamanho(t.image, W, H, t.flipY) : t));
  const gl = R.getContext(), g = gl.createTexture(), T = gl.TEXTURE_2D_ARRAY, niveis = Math.floor(Math.log2(Math.max(W, H))) + 1;
  /* (depois de cada pausa a página pode ter desenhado outra coisa: tudo se liga de novo) */
  const liga = () => { R.state.activeTexture(gl.TEXTURE0); R.state.bindTexture(T, g); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); };
  liga();
  gl.texStorage3D(T, niveis, gl.SRGB8_ALPHA8, W, H, imgs.length);
  for (let k = 0; k < imgs.length; k++) { if (pausa && k && await pausa()) liga(); gl.texSubImage3D(T, 0, 0, 0, k, W, H, 1, gl.RGBA, gl.UNSIGNED_BYTE, imgs[k]); }
  gl.generateMipmap(T);
  gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_NEAREST); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.REPEAT);
  R.state.unbindTexture();
  const t = new THREE.DataArrayTexture(null, W, H, imgs.length), P = R.properties.get(t); P.__webglTexture = g; P.__webglInit = true; P.__version = t.version;
  imgs.forEach((i, k) => { if (i !== fotos[k].image && i.close) i.close(); });
  return { t, fim() { gl.deleteTexture(g); R.properties.remove(t); } };
}

/* O TAMANHO DE CADA PEÇA SOLTA (triângulos que dividem canto), pra saber até onde ela se nota. `P`: os pontos; `L`: as listas de triângulos; devolve a classe de cada ponto */
const ATE = [[.12, 25], [.3, 45], [.6, 65], [1.2, 90], [1.8, 110], [3, 130], [5, 160]];
/* O TRIÂNGULO FINO (um filete de telha, o lado de uma barra): a partir da distância em que tem menos de meio ponto de largura na tela, ele não desenha nada
   direito, só treme. [largura em metros, até onde] */
const FINO = [[.04, 40], [.08, 75], [.12, 110], [.2, 150]];
function classes(P, n, L, M) {
  let tam = 4; while (tam < n * 2) tam *= 2; const H = new Int32Array(tam).fill(-1), pai = new Int32Array(n), Q = new Int32Array(n * 3), C = new Uint8Array(n), raiz = i => { while (pai[i] !== i) i = pai[i] = pai[pai[i]]; return i; };
  for (let i = 0; i < n; i++) { const x = Q[i * 3] = Math.round(P[i * 3] * 6), y = Q[i * 3 + 1] = Math.round(P[i * 3 + 1] * 6), z = Q[i * 3 + 2] = Math.round(P[i * 3 + 2] * 6); pai[i] = i;
    for (let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791)) & (tam - 1); ; h = (h + 1) & (tam - 1)) { const q = H[h]; if (q < 0) { H[h] = i; break; } if (Q[q * 3] === x && Q[q * 3 + 1] === y && Q[q * 3 + 2] === z) { pai[i] = q; break; } } }
  for (const I of L) for (let i = 0; i < I.length; i += 3) { const a = raiz(I[i]); pai[raiz(I[i + 1])] = a; pai[raiz(I[i + 2])] = a; }
  const B = new Float32Array(n * 6); for (let i = 0; i < n; i++) for (let z = 0; z < 3; z++) { B[i * 6 + z] = 1e9; B[i * 6 + 3 + z] = -1e9; }
  for (let i = 0; i < n; i++) { const r = raiz(i) * 6; for (let z = 0; z < 3; z++) { const v = P[i * 3 + z]; if (v < B[r + z]) B[r + z] = v; if (v > B[r + 3 + z]) B[r + 3 + z] = v; } }
  for (let i = 0; i < n; i++) { const r = raiz(i) * 6, d = Math.hypot(B[r + 3] - B[r], B[r + 4] - B[r + 1], B[r + 5] - B[r + 2]) / M, k = ATE.findIndex(q => d < q[0]); C[i] = k < 0 ? 0 : k + 1; }
  return C;
}
/* (o letreiro comprido, como o nome da rua no asfalto, numa pilha da altura dele: esticado, saía borrado) */
/* (a foto grande, como a folha das peças da rua, vai numa pilha do tamanho dela) */
const gavetaDe = i => i.width <= 512 && i.height <= 512 ? '512x512' : i.width <= 1024 && i.height <= 256 ? '1024x' + (i.height <= 64 ? 64 : i.height <= 128 ? 128 : 256) : i.width + 'x' + i.height;

/* o que o `deProcessador` pôs de claro no material, em milésimos; 0: tem jeito próprio e fica de fora */
const doProcessador = m => { const c = m.userData.luzV && /^processador\+0\.0\d\d$/.test(m.customProgramCacheKey()) ? m.customProgramCacheKey().slice(12) : 0; return Math.round(c * 1000); };

/* A CONTA DA RUA, sem nada de vídeo: serve na página e na segunda linha (chegada_linha.js). `raiz`: as malhas; `jeito`: o claro do material, ou 0 se ele não entra. As que entram saem de `raiz`.
   Devolve um grupo por tipo de desenho: os pontos, as fotos e os blocos (a tabela e a lista de triângulos, uma só pra todos) */
export function contasDaRua(raiz, M, jeito = doProcessador) {
  const T = new Map(), sai = [], v = new THREE.Vector3(), n3 = new THREE.Matrix3(), fixas = new Set(), CEL = BLOCO * M;
  raiz.updateMatrixWorld(true);
  /* (a foto que não se repete num sentido só entra se ninguém passa da beira dela) */
  const cabe = new Map(), dentro01 = (u, eixo) => { let q = cabe.get(u); if (!q) { const l = [9, -9, 9, -9]; for (let i = 0; i < u.count; i++) { const x = u.getX(i), y = u.getY(i); l[0] = Math.min(l[0], x); l[1] = Math.max(l[1], x); l[2] = Math.min(l[2], y); l[3] = Math.max(l[3], y); } cabe.set(u, q = [l[0] > -.001 && l[1] < 1.001, l[2] > -.001 && l[3] < 1.001]); } return q[eixo]; };
  raiz.traverse(o => {
    if (!o.isMesh) return; const m = o.material, g = o.geometry, a = g.attributes, i = m.map && m.map.image, fica = () => { if (m.map) fixas.add(m.map); };
    if (o.isInstancedMesh || o.isSkinnedMesh || !o.visible || Array.isArray(m) || !g.index || g.groups.length || !a.normal || !a.color || (m.map && !a.uv) || m.alphaMap || o.renderOrder || m.polygonOffset || (m.emissive && m.emissive.getHex()) || !jeito(m)) return fica();
    let gav = 'liso'; if (m.map) { const t = m.map; gav = i ? gavetaDe(i) : ''; if (!gav || t.offset.x || t.offset.y || t.repeat.x !== 1 || t.repeat.y !== 1 || t.rotation || t.colorSpace !== THREE.SRGBColorSpace) return fica();
      if (![t.wrapS, t.wrapT].every((w, e) => w === THREE.RepeatWrapping || (w === THREE.ClampToEdgeWrapping && dentro01(a.uv, e)))) return fica(); }
    const k = gav + '|' + (m.transparent ? 'v' + m.depthWrite : m.alphaTest ? 'r' + m.alphaTest : 'i'); let t = T.get(k); if (!t) T.set(k, t = { gav, m, L: [], fotos: [] });
    let c = 0; if (m.map) { c = t.fotos.indexOf(m.map); if (c < 0) { if (t.fotos.length > 254) return fica(); c = t.fotos.push(m.map) - 1; } }
    t.L.push([o, c]); sai.push(o);
  });
  const grupos = []; for (const t of T.values()) {
    /* os pontos: os pedaços da mesma malha dividem a lista de pontos, e cada ponto usado entra uma vez */
    let total = 0; const donos = new Map(); for (const [o, c] of t.L) { const p = o.geometry.attributes.position; let q = donos.get(p); if (!q) donos.set(p, q = []); let d = q.find(x => x.m === o.material && x.w.equals(o.matrixWorld)); if (!d) q.push(d = { m: o.material, w: o.matrixWorld, de: new Int32Array(p.count).fill(-1), a: o.geometry.attributes, c }); (d.o = d.o || []).push(o); total += o.geometry.index.count; }
    const teto = [...donos.values()].flat().reduce((s, d) => s + d.de.length, 0), nv = Math.min(teto, total), P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), C = new Uint16Array(nv * 4), U = t.fotos.length ? new Float32Array(nv * 2) : null, K = new Uint8Array(nv * 4), B = new Map(); let n = 0;
    /* (o chão: triângulo deitado a menos de meio metro. Devolve a altura, de 2 em 2 cm, a contar de 1) */
    const deitado = (a, b, c) => { const y0 = P[a * 3 + 1], y1 = P[b * 3 + 1], y2 = P[c * 3 + 1], y = Math.max(y0, y1, y2); if (y > .5 * M || y - Math.min(y0, y1, y2) > .06 * M) return 0; const ux = P[b * 3] - P[a * 3], uz = P[b * 3 + 2] - P[a * 3 + 2], vx = P[c * 3] - P[a * 3], vz = P[c * 3 + 2] - P[a * 3 + 2]; return Math.abs(ux * vz - uz * vx) > .02 * M * M ? 1 + Math.max(0, Math.round(y / M * 50)) : 0; };
    const tri = [], marca = []; const transp = t.m.transparent, recorte = t.m.alphaTest > 0; let ordem = 0;
    for (const l of donos.values()) for (const d of l) {
      const { a, de, m } = d, cl = jeito(m), op = Math.round(m.opacity * 255), cor = m.color; n3.getNormalMatrix(d.w); ordem++;
      for (const o of d.o) { const ix = o.geometry.index.array, miudo = !!o.userData.miudo;
        for (let i = 0; i < ix.length; i += 3) {
          for (let z = 0; z < 3; z++) { const q = ix[i + z]; if (de[q] >= 0) continue; const k = de[q] = n++;
            v.fromBufferAttribute(a.position, q).applyMatrix4(d.w); P[k * 3] = v.x; P[k * 3 + 1] = v.y; P[k * 3 + 2] = v.z;
            v.fromBufferAttribute(a.normal, q).applyMatrix3(n3).normalize(); N[k * 4] = Math.round(v.x * 127); N[k * 4 + 1] = Math.round(v.y * 127); N[k * 4 + 2] = Math.round(v.z * 127);
            C[k * 4] = Math.min(65535, a.color.getX(q) * cor.r * 16383); C[k * 4 + 1] = Math.min(65535, a.color.getY(q) * cor.g * 16383); C[k * 4 + 2] = Math.min(65535, a.color.getZ(q) * cor.b * 16383);
            if (U) { U[k * 2] = a.uv.getX(q); U[k * 2 + 1] = a.uv.getY(q); } K[k * 4] = d.c; K[k * 4 + 1] = cl; K[k * 4 + 2] = op; }
          tri.push(de[ix[i]], de[ix[i + 1]], de[ix[i + 2]]); } marca.push([tri.length, ordem, miudo]); } }
    const cls = recorte ? null : classes(P, n, [tri], M);
    /* (a pintura do asfalto, branca no escuro, se nota de mais longe que uma peça do mesmo tamanho) */
    const alcance = (c, a, b, d) => { const x = P[a * 3], y = P[a * 3 + 1], z = P[a * 3 + 2], ux = P[b * 3] - x, uy = P[b * 3 + 1] - y, uz = P[b * 3 + 2] - z, vx = P[d * 3] - x, vy = P[d * 3 + 1] - y, vz = P[d * 3 + 2] - z;
      const lado = Math.sqrt(Math.max(ux * ux + uy * uy + uz * uz, vx * vx + vy * vy + vz * vz, (ux - vx) ** 2 + (uy - vy) ** 2 + (uz - vz) ** 2)), h = Math.hypot(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx) / (lado || 1) / M, f = FINO.find(q => h < q[0]);
      return Math.min(c ? ATE[c - 1][1] : 255, f ? f[1] : 255) % 255; };
    { let i = 0; for (const [fim, ordem, miudo] of marca) for (; i < fim; i += 3) { {
          const A = tri[i], E = tri[i + 1], G = tri[i + 2], x = Math.floor((P[A * 3] + P[E * 3] + P[G * 3]) / 3 / CEL), z = Math.floor((P[A * 3 + 2] + P[E * 3 + 2] + P[G * 3 + 2]) / 3 / CEL);
          const mato = recorte && Math.max(P[A * 3 + 1], P[E * 3 + 1], P[G * 3 + 1]) < .6 * M, chao = !transp && !recorte && !mato && deitado(A, E, G), ate = miudo && !transp ? MIUDO : mato ? MATO : cls ? Math.min(250, Math.round(alcance(cls[A], A, E, G) * (transp ? 1.5 : 1))) : 0, k = ((transp ? ordem : chao) * 256 + ate) * 1048576 + (x + 512) * 1024 + z + 512; let b = B.get(k);
          if (!b) B.set(k, b = { I: [], k: transp ? ordem : -chao, chao: !!chao, ate: ate * M }); b.I.push(A, E, G); } } }
    const blocos = [...B.values()]; for (const b of blocos) { let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (const i of b.I) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; } b.x = (x0 + x1) / 2; b.y = (y0 + y1) / 2; b.z = (z0 + z1) / 2; b.r = Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2; b.I = Uint32Array.from(b.I); }
    /* (a tabela: meio, raio, até onde aparece, ordem, se é chão, e onde começa e quanto tem na lista de triângulos) */
    const tab = new Float64Array(blocos.length * 9), I = new Uint32Array(tri.length); let onde = 0; blocos.forEach((b, i) => { tab.set([b.x, b.y, b.z, b.r, b.ate, b.k, b.chao ? 1 : 0, onde, b.I.length], i * 9); I.set(b.I, onde); onde += b.I.length; });
    grupos.push({ gav: t.gav, fotos: t.fotos, side: t.m.side, transparent: transp, depthWrite: t.m.depthWrite, alphaTest: t.m.alphaTest, P: P.slice(0, n * 3), N: N.slice(0, n * 4), C: C.slice(0, n * 4), U: U && U.slice(0, n * 2), K: K.slice(0, n * 4), tab, I });
  }
  for (const o of sai) { o.removeFromParent(); o.geometry.dispose(); }
  return { grupos, fixas };
}

/* a rua montada: as fotos e as malhas na memória de vídeo. `pausa`: devolve a vez pra página, quando ninguém está esperando a cena */
export async function montarRua(cenario, contas, { R, sol, M, LUZ, pausa = () => {} }) {
  const t0 = performance.now(), rua = new Rua(R, sol, M, LUZ), fins = [], raiz = cenario.grupo;
  for (const t of contas.grupos) { const transp = t.transparent, recorte = t.alphaTest > 0;
    const pilha = t.fotos.length ? await empilhar(R, t.fotos, ...t.gav.split('x').map(Number), pausa) : null; if (pilha) fins.push(pilha.fim); await pausa();
    const blocos = []; for (let i = 0; i < t.tab.length; i += 9) { const q = t.tab; blocos.push({ x: q[i], y: q[i + 1], z: q[i + 2], r: q[i + 3], ate: q[i + 4], k: q[i + 5], chao: q[i + 6] === 1, I: t.I.subarray(q[i + 7], q[i + 7] + q[i + 8]) }); }
    const gt = new THREE.BufferGeometry(); gt.setAttribute('position', new THREE.BufferAttribute(t.P, 3)); gt.setAttribute('normal', new THREE.BufferAttribute(t.N, 4, true)); gt.setAttribute('color', new THREE.BufferAttribute(t.C, 4, true));
    if (t.U) gt.setAttribute('uvP', new THREE.BufferAttribute(t.U, 2)); gt.setAttribute('camada', new THREE.BufferAttribute(t.K, 4));
    const defines = {}; if (pilha) defines.FOTO = 1; if (recorte) defines.RECORTE = t.alphaTest.toFixed(3); if (sol.castShadow) defines.SOMBRA = 1;
    const mat = new THREE.ShaderMaterial({ name: 'rua', vertexShader: VS, fragmentShader: FS, defines, side: t.side, transparent: transp, depthWrite: t.depthWrite, uniforms: { ...rua.comuns, pilha: { value: pilha && pilha.t } } }); mat.userData.luzV = true;
    /* (o Three copia o recorte daqui pro material da sombra, a cada sombra refeita: sem ele, a copa fazia sombra de bloco cheio) */
    mat.alphaTest = t.alphaTest;
    /* O CHÃO POR ÚLTIMO, DE CIMA PRA BAIXO: terreno, asfalto e calçada estão um por cima do outro, e casa e gente por cima deles. Pintado antes, cada ponto da tela
       era feito quase quatro vezes */
    for (const doChao of transp || recorte ? [false] : [false, true]) {
    const meus = blocos.filter(b => b.chao === doChao); if (!meus.length) continue; const g = new THREE.BufferGeometry(); for (const k in gt.attributes) g.setAttribute(k, gt.attributes[k]);
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(meus.reduce((s, b) => s + b.I.length, 0)), 1).setUsage(THREE.DynamicDrawUsage)); g.setDrawRange(0, 0);
    const o = new THREE.Mesh(g, mat); o.name = 'rua'; o.renderOrder = doChao ? .5 : recorte ? .3 : 0; o.frustumCulled = false; o.castShadow = !transp; o.matrixAutoUpdate = false; o.onBeforeRender = rua.antes;
    if (recorte) { o.customDepthMaterial = sombraNaPilha(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: t.alphaTest, side: THREE.DoubleSide }), pilha.t); fins.push(() => o.customDepthMaterial.dispose()); }
    rua.add(o); rua.tipos.push({ m: o, blocos: meus, ordem: transp || doChao, sombra: !transp && !doChao }); fins.push(() => { g.dispose(); mat.dispose(); }); }
    await pausa();
  }
  const ab = abobada(); rua.add(ab); fins.push(() => { ab.geometry.dispose(); ab.material.dispose(); });
  rua.levaCeu = cena => { const c = cena.background; ab.visible = !!(c && c.isTexture); if (ab.visible) { ab.material.uniforms.t.value = c; cena.background = cena.fog.color.clone(); } };
  raiz.add(rua); cenario.rua = rua; const antes = cenario.liberar; cenario.liberar = () => { for (const f of fins) f(); antes.call(cenario); };
  rua.demorou = Math.round(performance.now() - t0); return rua;
}

/* as duas coisas em seguida, na página: a cena que já veio com os materiais do palco (o modelo gravado, ou quando a segunda linha não anda) */
export async function juntarRua(cenario, o) {
  if (!o.R.capabilities.isWebGL2) return null; const t0 = performance.now(), contas = contasDaRua(cenario.grupo, o.M), rua = await montarRua(cenario, contas, o);
  /* (a foto que foi pra pilha não precisa mais existir sozinha) */
  for (const t of contas.grupos) for (const f of t.fotos) if (!contas.fixas.has(f)) f.dispose();
  rua.demorou = Math.round(performance.now() - t0); return rua;
}
