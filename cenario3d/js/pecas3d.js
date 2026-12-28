/* =========================================================
   AS PEÇAS 3D — os veículos, a polícia e os objetos da rua (25/12/2026)

   Modeladas no Blender (ferramentas/modelos) e guardadas uma por arquivo (dados/pecas3d/<nome>.js): só baixa a que se pede.
   Não importa o three: quem usa passa o dele. Serve no palco da briga, nos bonecos da cena de cima e na bancada dos estádios.

     import * as Pecas from '.../cenario3d/js/pecas3d.js';
     Pecas.usar(THREE);
     await Pecas.carregar(['viatura', 'onibus']);                      // (sem lista: todas)
     cena.add(Pecas.peca('viatura'));                                  // um Group: X é a frente, Y pra cima, em metros
     cena.add(Pecas.peca('hatch', { cor: '#7d1512' }));                // `cor` e `cor2`: as duas tintas
     cena.add(Pecas.espalhar([{ nome: 'seda', x, z, rumo, cor }]));    // muitas: uma chamada de desenho por material de cada peça
     Pecas.peca('faixa_gradil', { imagem: 'img/faixas/x.webp' });       // a estampa de verdade da torcida
     Pecas.giroflex(grupo, segundos);                                  // pisca o vermelho e o azul

   `rumo`: radianos, 0 olha pro +X, cresce no sentido anti-horário visto de cima (o rotation.y do three).
   PECAS[nome] diz as medidas e a `pegada` no chão ([x pra frente, y pra esquerda]).
   ========================================================= */
import { PECAS, MATERIAIS, CORES } from '../dados/pecas3d/_catalogo.js?v=84edfa1f04';
export { PECAS, MATERIAIS, CORES };
const AQUI = new URL(import.meta.url), VERSAO = AQUI.search;
let THREE = null, leve = false, folha = null;
const geos = new Map(), mats = new Map(), pedidas = new Map(), esperas = [];
/* `leve`: o Lambert no lugar do PBR (o celular sem folga) */
export function usar(t, opc = {}) { if (THREE !== t || leve !== !!opc.leve) { THREE = t; leve = !!opc.leve; mats.clear(); geos.clear(); estampas.clear(); gastas.clear(); folha = null; } }
export const temCor = m => (MATERIAIS[m] || {}).tinta || 0;
function daFolha() {
  if (folha) return folha;
  esperas.push(new Promise(ok => { folha = new THREE.TextureLoader().load(new URL('../' + MATERIAIS.pecas.folha.replace('cenario3d/', ''), AQUI).href + VERSAO, ok, undefined, () => { console.error('a folha das peças não veio'); ok(); }); }));
  folha.colorSpace = THREE.SRGBColorSpace; folha.anisotropy = 8; return folha;
}
/* o DESGASTE (ferramentas/modelos/desgaste.py): seis texturas pequenas divididas por todas as peças; a cor do material se corrige pela média delas */
const gastas = new Map();
function gasta(nome) {
  if (gastas.has(nome)) return gastas.get(nome); let t;
  esperas.push(new Promise(ok => { t = new THREE.TextureLoader().load(new URL('../img/texturas/pecas/' + nome + '.webp', AQUI).href + VERSAO, ok, undefined, () => { console.error('a textura de desgaste não veio: ' + nome); ok(); }); }));
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; gastas.set(nome, t); return t;
}
export function material(nome, cor) {
  const chave = nome + (cor || ''); if (mats.has(chave)) return mats.get(chave);
  const s = MATERIAIS[nome] || MATERIAIS.plastico, op = { color: cor || s.cor, vertexColors: true };
  if (s.folha) { op.map = daFolha(); op.alphaTest = 0.5; op.polygonOffset = true; op.polygonOffsetFactor = -1; }
  if (s.tex) { op.map = gasta(s.tex); op.color = s.propria ? new THREE.Color('#ffffff') : new THREE.Color(op.color); if (!s.propria) op.color.setRGB(op.color.r / s.media[0], op.color.g / s.media[1], op.color.b / s.media[2], THREE.LinearSRGBColorSpace); }
  if (s.transp) { op.transparent = true; op.opacity = s.transp; op.depthWrite = false; op.side = THREE.DoubleSide; }
  if (s.luz) { op.emissive = s.luz; op.emissiveIntensity = s.forca || 1; if (s.luzfolha) op.emissiveMap = op.map; }
  const m = leve ? new THREE.MeshLambertMaterial(op) : new THREE.MeshStandardMaterial(Object.assign(op, { roughness: s.asp, metalness: (s.met || 0) * (s.met > 0.8 ? 0.8 : 1) }));
  if (!leve) m.envMapIntensity = /^(vidro|cromo|espelho|lataria)/.test(nome) ? 0.9 : 0.4;
  if (s.dupla || nome === 'fresta' || /_dupla$/.test(nome)) m.side = THREE.DoubleSide;
  /* (a folha vista por trás não inverte a normal: a copa clareia como um volume, sem cartão preto no meio) */
  if (nome === 'copa' || nome === 'malha') m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); };
  m.userData.cor = cor || s.cor; m.name = 'peca_' + nome; mats.set(chave, m); return m;
}
/* a estampa (a faixa, a bandeira): `imagem` é uma textura do three ou o endereço de um arquivo */
const estampas = new Map();
function estampa(im) {
  if (estampas.has(im)) return estampas.get(im);
  let t = im; if (typeof im === 'string') { esperas.push(new Promise(ok => { t = new THREE.TextureLoader().load(im, ok, undefined, ok); })); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; }
  const m = leve ? new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.4 }) : new THREE.MeshStandardMaterial({ map: t, alphaTest: 0.4, roughness: 0.9 }); m.name = 'peca_estampa'; estampas.set(im, m); return m;
}
/* baixa as peças; a textura também, com `folha` (pra quem fotografa) */
export async function carregar(nomes = Object.keys(PECAS), comFolha = false) {
  await Promise.all([].concat(nomes).map(n => {
    if (!PECAS[n]) return Promise.reject(new Error('peça que não existe: ' + n));
    if (!pedidas.has(n)) pedidas.set(n, import('../dados/pecas3d/' + n + '.js' + VERSAO).then(m => m.default));
    return pedidas.get(n).then(d => montar(n, d));
  }));
  if (comFolha) { daFolha(); await Promise.all(esperas); }
}
export const texturasProntas = () => Promise.all(esperas);
export const pronta = n => geos.has(n);
function montar(nome, d) {
  if (geos.has(nome)) return;
  const t = atob(d.dados), b = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) b[i] = t.charCodeAt(i);
  let o = 0; const le = n => { const q = b.slice(o, o + n).buffer; o += n; return q; }, partes = [];
  for (const [mat, nv, nt, tex] of d.partes) {
    const g = new THREE.BufferGeometry(), p = new Int16Array(le(nv * 6)), f = new Float32Array(p.length); for (let i = 0; i < p.length; i++) f[i] = p[i] * (d.mm || 1) / 1000;
    g.setAttribute('position', new THREE.BufferAttribute(f, 3)); const n = new Int8Array(le(nv * 3)), nn = new Int8Array(nv * 4); for (let i = 0; i < nv; i++) { nn[i * 4] = n[i * 3]; nn[i * 4 + 1] = n[i * 3 + 1]; nn[i * 4 + 2] = n[i * 3 + 2]; }
    g.setAttribute('normal', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(nn, 4), 3, 0, true));
    if (MATERIAIS[mat].folha || MATERIAIS[mat].imagem) g.setAttribute('uv', new THREE.BufferAttribute(new Uint16Array(le(nv * 4)), 2, true));
    else if (tex) { const u = new Int16Array(le(nv * 4)), v = new Float32Array(u.length); for (let i = 0; i < u.length; i++) v[i] = u[i] / 700; g.setAttribute('uv', new THREE.BufferAttribute(v, 2)); }
    const so = new Uint8Array(nv * 4).fill(255); if (d.sombra) { const s = new Uint8Array(le(nv)); for (let i = 0; i < nv; i++) so[i * 4] = so[i * 4 + 1] = so[i * 4 + 2] = s[i]; } g.setAttribute('color', new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(so, 4), 3, 0, true));
    g.setIndex(new THREE.BufferAttribute(new Uint16Array(le(nt * 6)), 1)); g.computeBoundingSphere(); partes.push([mat, g]);
  }
  geos.set(nome, partes);
}
const corDe = (nome, mat, o) => !temCor(mat) ? null : temCor(mat) === 1 ? (o.cor || (PECAS[nome].cores || [])[0] || null) : (o.cor2 || (PECAS[nome].cores || [])[1] || null);
export function peca(nome, o = {}) {
  const G = new THREE.Group(); G.name = nome; if (!geos.has(nome)) throw new Error('peça sem carregar: ' + nome);
  for (const [mat, g] of geos.get(nome)) { const m = new THREE.Mesh(g, o.imagem && MATERIAIS[mat].imagem ? estampa(o.imagem) : material(mat, corDe(nome, mat, o))); m.castShadow = mat !== 'fresta' && mat !== 'pecas'; m.receiveShadow = true; m.name = mat; G.add(m); }
  if (o.rumo) G.rotation.y = o.rumo; if (o.escala) G.scale.setScalar(o.escala); G.position.set(o.x || 0, o.y || 0, o.z || 0); return G;
}
export function espalhar(lista) {
  const G = new THREE.Group(), por = new Map(), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Vector3(0, 1, 0), C = new THREE.Color(); G.name = 'peças espalhadas';
  for (const q of lista) { if (!por.has(q.nome)) por.set(q.nome, []); por.get(q.nome).push(q); }
  for (const [nome, qs] of por) for (const [mat, g] of geos.get(nome)) {
    const m = new THREE.InstancedMesh(g, material(mat, temCor(mat) ? '#ffffff' : null), qs.length); m.castShadow = mat !== 'fresta' && mat !== 'pecas'; m.receiveShadow = true; m.name = nome + ' ' + mat;
    qs.forEach((q, i) => { const e = q.escala || 1; M.compose(new THREE.Vector3(q.x || 0, q.y || 0, q.z || 0), Q.setFromAxisAngle(E, q.rumo || 0), new THREE.Vector3(e, e, e)); m.setMatrixAt(i, M); if (temCor(mat)) m.setColorAt(i, C.set(corDe(nome, mat, q) || MATERIAIS[mat].cor)); });
    m.computeBoundingSphere(); G.add(m);
  }
  return G;
}
/* o giroflex: cada grupo com luz ganha a dele (o material é clonado uma vez) */
export function giroflex(grupo, t, ligado = true) {
  grupo.traverse(m => { const n = m.name; if (n !== 'giro_vm' && n !== 'giro_az') return;
    if (!m.userData.giro) { m.userData.giro = true; m.material = m.material.clone(); }
    const f = Math.floor(t * 9) % 6, lado = f < 3 ? 'giro_vm' : 'giro_az', aceso = ligado && n === lado && f % 3 !== 1; m.material.emissiveIntensity = aceso ? 2.2 : 0.08; });
}
/* os carros comuns, com o peso de cada um na rua, pro sorteio de quem enche a cena */
export const FROTA = [['hatch_popular', 5], ['hatch', 5], ['seda_popular', 4], ['seda', 2], ['suv', 3], ['hatch_velho', 2], ['perua', 2], ['picape_pequena', 2], ['picape', 1], ['minivan', 1], ['besouro', 0.6], ['kombi', 0.8], ['furgao', 0.8]];
export function sortearCarro(R = Math.random) { let s = 0; for (const x of FROTA) s += x[1]; let r = R() * s; for (const [n, p] of FROTA) { r -= p; if (r <= 0) return { nome: n, cor: CORES[Math.min(CORES.length - 1, Math.floor(R() * CORES.length))] }; } return { nome: 'hatch', cor: CORES[0] }; }
