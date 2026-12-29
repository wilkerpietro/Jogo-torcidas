/* =========================================================
   GENTE DE ARQUIBANCADA (29/12/2026)

   O torcedor leve do estádio por dentro (estadio3d.js): uma malha só de uns 150 triângulos, e a multidão inteira num desenho só. Quem mexe braço, corpo e pulo é o shader, por pessoa: cada uma tem a sua pose, o seu
   ritmo, a sua fase, a sua altura e as suas cores. Nasceu porque o boneco de peças custa uns 3 mil triângulos e 13 desenhos por pessoa, e com todo mundo em pose o PC sem placa de vídeo caía pra 8 quadros.

     const G = criarGente(n); cena.add(G.malha);
     G.por(i, { x, y, z, rumo, metro, pose: 'pula', fase, ritmo, altura, camisa, faixa, calca, pele, cabelo });  G.pronto();
     G.quadro(segundos, empolgacao);                  // 0 calmo, 1 gol
     G.pose(i, 'festa', ritmo, fase);
   ========================================================= */
import * as THREE from '../../js/lib/three-0.160.0/three.module.min.js';

export const POSES = { palma: 0, braco: 1, festa: 2, pula: 3, soco: 4, peito: 5, cruzado: 6, conversa: 7, celular: 8, sentado: 9, parado: 10, corre: 11 };
let forma = null;
function fazerForma() {
  if (forma) return forma; const P = [], N = [], J = [], I = [];
  /* `parte`: 0 camisa, 1 faixa da camisa, 2 calção, 3 pele, 4 cabelo, 5 tênis; `junta`: 0 corpo, 1 braço, 2 antebraço, 3 coxa, 4 canela; `lado`: -1, 0, 1 (z) */
  const poe = (g, parte, junta, lado) => { const p = g.attributes.position, n = g.attributes.normal, b = P.length / 3; for (let i = 0; i < p.count; i++) { P.push(p.getX(i), p.getY(i), p.getZ(i)); N.push(n.getX(i), n.getY(i), n.getZ(i)); J.push(parte, junta, lado); } for (const k of g.index.array) I.push(b + k); };
  const tubo = (r1, r2, y0, y1, l = 6, tampa = false) => new THREE.CylinderGeometry(r1, r2, y1 - y0, l, 1, !tampa).translate(0, (y0 + y1) / 2, 0);
  poe(tubo(.185, .165, .86, 1.1).scale(.72, 1, 1.14), 0, 0, 0); poe(tubo(.195, .185, 1.1, 1.2).scale(.72, 1, 1.14), 1, 0, 0); poe(tubo(.12, .195, 1.2, 1.44, 6, true).scale(.74, 1, 1.16), 0, 0, 0);
  poe(tubo(.172, .18, .72, .88).scale(.8, 1, 1.12), 2, 0, 0);
  for (const s of [-1, 1]) {
    poe(tubo(.085, .075, .46, .76, 5).translate(0, 0, s * .095), 2, 3, s); poe(tubo(.058, .045, .07, .47, 5).translate(0, 0, s * .095), 3, 4, s); poe(new THREE.BoxGeometry(.24, .08, .1).translate(.045, .04, s * .095), 5, 4, s);
    poe(tubo(.062, .055, 1.1, 1.38, 5).translate(0, 0, s * .235), 0, 1, s); poe(tubo(.042, .036, .86, 1.12, 5, true).translate(0, 0, s * .235), 3, 2, s);
  }
  poe(new THREE.SphereGeometry(.108, 7, 5).scale(1, 1.18, .92).translate(.01, 1.575, 0), 3, 0, 0); poe(new THREE.SphereGeometry(.12, 7, 3, 0, 6.2832, 0, 1.5).scale(1, 1.12, .95).translate(-.012, 1.6, 0), 4, 0, 0);
  forma = { P: new THREE.Float32BufferAttribute(P, 3), N: new THREE.Float32BufferAttribute(N, 3), J: new THREE.Float32BufferAttribute(J, 3), I: new THREE.Uint16BufferAttribute(I, 1) }; return forma;
}
const VERT = `attribute vec3 jt; attribute vec4 iPose; attribute vec3 iCam; attribute vec3 iFx; attribute vec3 iCal; attribute vec3 iPele; attribute vec3 iCab; uniform float uT; uniform float uF; varying vec3 vTinta;
mat2 gira(float a){ float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
void posar(inout vec3 p, inout vec3 n){
  float id = floor(iPose.x + .5), w = uT * iPose.z + iPose.y, s1 = sin(w), bt = abs(s1), L = jt.z, om = .12, co = .15, ab = .08, pulo = 0.0, tomba = .03 * sin(w * .5), inc = 0.0, senta = 0.0, perna = 0.0, joelho = 0.0;
  if (id < .5) { om = 2.65; co = .35; ab = -.22 + .34 * bt; }
  else if (id < 1.5) { if (L > 0.0) { om = 2.5 + .4 * s1; co = .25; ab = .1; } else { om = .15; co = .3; } }
  else if (id < 2.5) { om = 2.85; co = .12; ab = .32 + .1 * s1; tomba = .13 * sin(w * .5); }
  else if (id < 3.5) { om = 2.7; co = .3; ab = .15; pulo = .24 * pow(bt, .8); }
  else if (id < 4.5) { if (L > 0.0) { float q = max(0.0, s1); om = 1.2 + 1.35 * q; co = 1.5 - 1.3 * q; } else { om = .3; co = 1.1; } inc = .08; }
  else if (id < 5.5) { om = .95; co = 1.15; ab = -.34 + .24 * bt; }
  else if (id < 6.5) { om = .5; co = 1.95; ab = -.42; tomba = .02 * sin(uT * .6 + iPose.y); }
  else if (id < 7.5) { if (L > 0.0) { om = .55 + .25 * sin(uT * 2.3 + iPose.y); co = 1.5 + .35 * sin(uT * 3.1 + iPose.y * 1.7); } else { om = .1; } }
  else if (id < 8.5) { if (L > 0.0) { om = .7; co = 1.75; ab = -.25; } else { om = .15; co = .4; } inc = .1; }
  else if (id < 9.5) { senta = 1.0; om = .55; co = .8; ab = -.12; inc = .1 + .04 * s1; }
  /* (quem corre: a perna de um lado com o braço do outro, o joelho dobra quando a coxa volta) */
  else if (id > 10.5) { float q = s1 * L; om = -.75 * q + .1; co = 1.35; ab = .05; inc = .16; pulo = .05 * abs(cos(w)); tomba = 0.0; perna = .8 * q; joelho = .35 + .75 * max(0.0, -cos(w) * L); }
  /* no gol, quem não está sentado nem de braço cruzado pula */
  if (id < 5.5) { pulo = max(pulo, uF * .22 * pow(bt, .8)); if (uF > .5 && jt.y > .5 && jt.y < 2.5) { om = mix(om, 2.75, uF); co = mix(co, .3, uF); } }
  float j = jt.y;
  if (j > .5 && j < 2.5) { if (j > 1.5) { p.xy = gira(co) * (p.xy - vec2(0.0, 1.11)) + vec2(0.0, 1.11); n.xy = gira(co) * n.xy; } vec3 o = vec3(0.0, 1.36, .2 * L); p -= o; p.zy = gira(-ab * L) * p.zy; n.zy = gira(-ab * L) * n.zy; p.xy = gira(om) * p.xy; n.xy = gira(om) * n.xy; p += o; }
  if (senta > .5) { if (j > 3.5) { p.xy += vec2(.36, 0.0); } else if (j > 2.5) { p.xy = gira(1.45) * (p.xy - vec2(0.0, .76)) + vec2(0.0, .5); n.xy = gira(1.45) * n.xy; } else p.y -= .3; }
  if (id > 10.5 && j > 2.5) { if (j > 3.5) { p.xy = gira(-joelho) * (p.xy - vec2(0.0, .46)) + vec2(0.0, .46); n.xy = gira(-joelho) * n.xy; } p.xy = gira(perna) * (p.xy - vec2(0.0, .76)) + vec2(0.0, .76); n.xy = gira(perna) * n.xy; }
  if (j < 2.5) { p.xy = gira(-inc) * (p.xy - vec2(0.0, .8)) + vec2(0.0, .8); }
  p.zy = gira(tomba) * p.zy; p.y += pulo; p *= iPose.w;
  float t = jt.x; vTinta = t < .5 ? iCam : t < 1.5 ? iFx : t < 2.5 ? iCal : t < 3.5 ? iPele : t < 4.5 ? iCab : vec3(.12);
}`;
export function criarGente(n) {
  const f = fazerForma(), g = new THREE.BufferGeometry(), A = {}; n = Math.max(1, n); g.setAttribute('position', f.P); g.setAttribute('normal', f.N); g.setAttribute('jt', f.J); g.setIndex(f.I);
  for (const [k, q] of [['iPose', 4], ['iCam', 3], ['iFx', 3], ['iCal', 3], ['iPele', 3], ['iCab', 3]]) { A[k] = new THREE.InstancedBufferAttribute(new Float32Array(n * q), q); g.setAttribute(k, A[k]); }
  const uT = { value: 0 }, uF = { value: 0 }, m = new THREE.MeshLambertMaterial(); m.onBeforeCompile = s => { s.uniforms.uT = uT; s.uniforms.uF = uF; s.vertexShader = VERT + '\n' + s.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 pG = position, nG = normal; posar(pG, nG); vec3 objectNormal = nG;').replace('#include <begin_vertex>', 'vec3 transformed = pG;'); s.fragmentShader = 'varying vec3 vTinta;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= vTinta;'); };
  const o = new THREE.InstancedMesh(g, m, n); o.frustumCulled = false; o.count = 0; o.name = 'gente'; const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Vector3(), v = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color();
  const cor = (k, i, h) => { c.set(h || '#888888'); A[k].setXYZ(i, c.r, c.g, c.b); };
  return { malha: o,
    /* (`rumo`: pra onde olha, como nos bonecos: atan2(x, z); a frente da malha é +x) */
    por(i, d) { q.setFromAxisAngle(up, (d.rumo || 0) - Math.PI / 2); M.compose(v.set(d.x, d.y, d.z), q, e.setScalar(d.metro || 1)); o.setMatrixAt(i, M); A.iPose.setXYZW(i, POSES[d.pose] ?? 10, d.fase || 0, d.ritmo || 5, d.altura || 1); cor('iCam', i, d.camisa); cor('iFx', i, d.faixa || d.camisa); cor('iCal', i, d.calca); cor('iPele', i, d.pele); cor('iCab', i, d.cabelo); if (i >= o.count) o.count = i + 1; },
    pose(i, nome, ritmo, fase) { A.iPose.setX(i, POSES[nome] ?? 10); if (fase != null) A.iPose.setY(i, fase); if (ritmo) A.iPose.setZ(i, ritmo); A.iPose.needsUpdate = true; },
    /* (quem anda: só o lugar e o rumo; `andou` manda pra placa de uma vez) */
    mover(i, x, y, z, rumo, metro) { q.setFromAxisAngle(up, rumo - Math.PI / 2); M.compose(v.set(x, y, z), q, e.setScalar(metro)); o.setMatrixAt(i, M); }, andou() { o.instanceMatrix.needsUpdate = true; },
    pronto() { o.instanceMatrix.needsUpdate = true; for (const a of Object.values(A)) a.needsUpdate = true; }, quadro(t, forca) { uT.value = t; uF.value = forca; }, fim() { o.removeFromParent(); g.dispose(); m.dispose(); o.dispose(); } };
}
