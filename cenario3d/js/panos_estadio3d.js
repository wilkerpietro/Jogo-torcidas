/* =========================================================
   OS PANOS DA TORCIDA NO ESTÁDIO POR DENTRO (29/12/2026)

   O dono: "o ato de tomar a bandeira deve ser mais bem trabalhado, bem como a forma como ela ou a faixa é estendida no estádio". Aqui é a peça no estádio (estadio3d.js):
   - `faixaAmarrada`: o pano preso com corda na grade de metro e meio em metro e meio; entre uma amarra e outra ele faz barriga, a dobra nasce na amarra e abre pra baixo, a barra é torta, e às vezes um canto soltou e caiu;
   - `bandeiraNoBambu`: a bandeira num bambu fincado na mureta, balançando;
   - `panoTomado`: a faixa ou a bandeira que a torcida tomou, aberta no meio dela, DE CABEÇA PRA BAIXO, na mão da galera: aparece embolada, abre do meio pras pontas com um tranco e fica sacudindo.
   A arte é a de sempre (as telas do patrimônio.js); a dobra é geometria com a sombra pintada no canto da malha, então também aparece no fundo guardado do PC sem placa.
   ========================================================= */
import * as THREE from '../../js/lib/three-0.160.0/three.module.min.js';
const semente = s => { let h = 2166136261; for (const c of String(s)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0; return () => (h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0, h ^= h >>> 13, (h >>> 0) / 4294967296); };
const textura = img => { const t = new THREE.CanvasTexture(img); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
const pano = (t, luz = .3) => new THREE.MeshLambertMaterial({ map: t, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: luz, vertexColors: true, side: THREE.DoubleSide, alphaTest: .4 });
function malha(nu, nv, mat) {
  const n = (nu + 1) * (nv + 1), g = new THREE.BufferGeometry(), ix = [], uv = new Float32Array(n * 2); for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j * (nu + 1) + i; uv[k * 2] = i / nu; uv[k * 2 + 1] = 1 - j / nv; if (i && j) ix.push(k - nu - 2, k - 1, k, k - nu - 2, k, k - nu - 1); }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3)); g.setIndex(ix); const m = new THREE.Mesh(g, mat); m.frustumCulled = false; return m;
}
const corda = new THREE.MeshLambertMaterial({ color: '#e8e2cf' });

/* `linha(s)`: o ponto da parede a `s` (0 a 1) da faixa, { x, z, d: [dx, dz] } com `d` pro campo; `topo` e `alt` em px do mundo */
export function faixaAmarrada({ img, larg, alt, topo, linha, esc, chave }) {
  const R = semente(chave), na = Math.max(2, Math.round(larg / (1.6 * esc))), nu = Math.min(64, na * 6), nv = 7, m = malha(nu, nv, pano(textura(img))), P = m.geometry.attributes.position, C = m.geometry.attributes.color, solto = R() < .3 ? (R() < .5 ? 0 : na) : -1, fundo = Array.from({ length: na }, () => (.05 + R() * .11) * esc), fz = Array.from({ length: na + 1 }, () => R() * 6.28);
  const cordas = [];
  for (let i = 0; i <= nu; i++) {
    const s = i / nu, a = s * na, k = Math.min(na - 1, a | 0), f = a - k, q = linha(s), bar = 4 * f * (1 - f), dq = solto < 0 ? 9 : Math.abs(a - solto), cai = dq < 1 ? (1 - dq) ** 1.6 * alt * .55 : 0;
    for (let j = 0; j <= nv; j++) {
      const r = j / nv, v = j * (nu + 1) + i, /* a dobra: funda perto da amarra, larga embaixo */ o1 = Math.sin(a * 6.28 + fz[k]) * (.018 + .05 * r), o2 = Math.sin(a * 14.5 + fz[k + 1] + r * 2) * .02 * (.4 + r), sai = (.03 + .05 * r + o1 + o2 + (cai ? .14 * r : 0)) * esc;
      const y = topo - fundo[k] * bar * (1 - r * .45) - cai * (1 - r * .35) - r * alt * (1 + .025 * Math.sin(a * 3.1 + fz[k])) + (j === nv ? Math.sin(a * 5 + fz[k]) * .025 * esc : 0);
      P.setXYZ(v, q.x + q.d[0] * sai, y, q.z + q.d[1] * sai); const sombra = Math.max(.62, Math.min(1.12, .97 + (o1 + o2) * 4.2 - (r < .08 ? .1 * bar : 0) - (cai ? .1 * (1 - dq) : 0))); C.setXYZ(v, sombra, sombra, sombra);
    }
  }
  for (let k = 0; k <= na; k++) if (k !== solto) { const q = linha(k / na), g = new THREE.Mesh(new THREE.CylinderGeometry(.018 * esc, .018 * esc, .3 * esc, 4), corda); g.position.set(q.x + q.d[0] * .05 * esc, topo + .1 * esc, q.z + q.d[1] * .05 * esc); g.rotation.z = (k % 2 ? .35 : -.3); cordas.push(g); m.add(g); }
  m.geometry.computeVertexNormals(); return m;
}
/* a bandeira no bambu fincado na mureta: o pano solta do mastro e o vento leva pro lado `l` */
export function bandeiraNoBambu({ img, lado, base, d, l, esc, chave }) {
  const R = semente(chave), g = new THREE.Group(), h = lado * 1.75, tomba = .22 + R() * .1, fz = R() * 6.28, v = new THREE.Mesh(new THREE.CylinderGeometry(.03 * esc, .045 * esc, h, 6), new THREE.MeshLambertMaterial({ color: '#c9a35a' })), eixo = new THREE.Vector3(d[0] * Math.sin(tomba), Math.cos(tomba), d[1] * Math.sin(tomba)); v.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), eixo); g.add(v);
  const nu = 12, nv = 8, m = malha(nu, nv, pano(textura(img), .2)), P = m.geometry.attributes.position, C = m.geometry.attributes.color; g.add(m); const b = new THREE.Vector3(...base), t1 = new THREE.Vector3(), e2 = new THREE.Vector3();
  return { g, quadro(t) {
    const bal = .1 * Math.sin(t * .9 + fz); e2.copy(eixo).applyAxisAngle(new THREE.Vector3(d[0], 0, d[1]), bal); v.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), e2); v.position.copy(b).addScaledVector(e2, h / 2); t1.copy(b).addScaledVector(e2, h * .98);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const s = i / nu, r = j / nv, k = j * (nu + 1) + i, on = Math.sin(t * 3.4 - s * 5.2 + r * 1.1 + fz), z = on * .16 * s * lado, cai = s * s * lado * (.2 + .06 * Math.sin(t * 1.3 + fz)); P.setXYZ(k, t1.x - e2.x * r * lado + l[0] * s * lado * .95 + d[0] * z, t1.y - e2.y * r * lado - cai, t1.z - e2.z * r * lado + l[1] * s * lado * .95 + d[1] * z); const c = Math.max(.66, Math.min(1.12, .96 + .2 * Math.cos(t * 3.4 - s * 5.2 + r * 1.1 + fz) * s)); C.setXYZ(k, c, c, c); }
    P.needsUpdate = C.needsUpdate = true; m.geometry.computeVertexNormals(); } };
}
/* o pano tomado, na mão da galera: `centro` [x, y, z] é o meio da barra de baixo; `l`, a direita de quem olha do campo */
export function panoTomado({ img, larg, alt, centro, d, l, esc, chave, abre = 1.5 }) {
  const R = semente(chave), nu = Math.max(14, Math.min(40, Math.round(larg / (.35 * esc)))), nv = 6, m = malha(nu, nv, pano(textura(img), .34)), P = m.geometry.attributes.position, C = m.geometry.attributes.color, U = m.geometry.attributes.uv, fz = R() * 6.28, maos = Math.max(3, Math.round(larg / (1.5 * esc)));
  for (let i = 0; i < U.count; i++) U.setXY(i, 1 - U.getX(i), 1 - U.getY(i)); U.needsUpdate = true;                       // (virado de ponta-cabeça: a ofensa)
  return { g: m, larg, quadro(t) {
    m.visible = t > abre; if (!m.visible) return; const q = Math.min(1, (t - abre) / 1.1), ab = q < 1 ? 1 - Math.pow(1 - q, 3) * Math.cos(q * 7) : 1, tranco = Math.exp(-(t - abre) * 1.6), sobe = Math.min(1, (t - abre) / .6);
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const s = i / nu - .5, r = j / nv, k = j * (nu + 1) + i, a = (s + .5) * maos, f = a - Math.floor(a), bar = 4 * f * (1 - f), ag = Math.sin(t * 4.2 + Math.floor(a + .5) * 2.1 + fz) * .07 + .1 * Math.sin(t * 2.3 + s * 6), on = Math.sin(t * 5 - s * 14 + r * 2 + fz) * (.08 + .3 * tranco) * (.3 + r), aperta = .12 + .88 * Math.max(0, Math.min(1, ab)), u = s * larg * aperta, dobra = (1 - aperta) * .35 * Math.sin(i * 1.9);
      const y = centro[1] + (alt * (1 - r) * (.35 + .65 * aperta) - bar * .1 * esc * (1 - r) + ag * esc) * sobe, z = (on + dobra) * esc; P.setXYZ(k, centro[0] + l[0] * u + d[0] * z, y, centro[2] + l[1] * u + d[1] * z); const c = Math.max(.6, Math.min(1.14, .98 + (on + dobra) * 1.1)); C.setXYZ(k, c, c, c); }
    P.needsUpdate = C.needsUpdate = true; m.geometry.computeVertexNormals(); } };
}
