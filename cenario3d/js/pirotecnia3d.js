/* =========================================================
   A PIROTECNIA DA TORCIDA (28/12/2026)

   O dono mandou a referência e pediu "esse nível de pirotecnia no jogo": a fumaça grossa colorida, o chafariz de faísca, o leque de cometas e a bomba de cor.

     import { criarPirotecnia, pirotecniaDoJogo } from './pirotecnia3d.js';
     const P = criarPirotecnia({ M: 13 });                  // M: quantos px do mundo tem um metro
     cena.add(P.grupo);
     P.fumaca(x, y, z, '#d01028', { dura: 14 });            // a tocha de fumaça no chão
     P.chafariz(x, y, z, { dura: 6 });                      // a fonte de faísca dourada
     P.leque(x, y, z, { n: 3, cor: '#ff2030' });            // cometas em leque; a cor é a do estouro na ponta (sem ela, só o rastro)
     P.bomba(x, y, z, ['#ff2848', '#ffd23c']);              // sobe e abre no céu, a cor de fora e a do miolo
     P.quadro(dt);                                          // a cada quadro, dt em segundos de verdade
     P.vivo                                                 // false: não há nada no ar
     P.limpar();

   COMO É FEITO. Duas malhas só (duas chamadas de desenho): a fumaça, ordenada do fundo pra frente, e o fogo, que soma luz. Cada grão é um retângulo virado pra câmera, montado no
   shader, então serve pra câmera de cima da arquibancada e pra de perto. A folha da fumaça (ferramentas/pirotecnia/fumaca.py) traz a luz de três lados gravada. O fogo clareia a fumaça perto dele.

   `pirotecniaDoJogo(cena, J, D)` é o maestro da arquibancada: diz quem acende, onde e quando (ver embaixo).
   ========================================================= */
import * as THREE from '../../js/lib/three-0.160.0/three.module.min.js';

const FOLHA = new URL('../img/texturas/pirotecnia/fumaca.webp', import.meta.url).href;
let folha = null;
const cel = (() => { try { return innerWidth < 800 || matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } })();
const MAXF0 = cel ? 420 : 900, MAXG0 = cel ? 1600 : 4200, CORTE0 = cel ? 0.6 : 1;
const az = (a, b) => a + Math.random() * (b - a), PI2 = Math.PI * 2;
const lin = c => { const k = new THREE.Color(c); return [k.r, k.g, k.b]; };

function malha(max, extras, material) {
  const g = new THREE.InstancedBufferGeometry(), B = {};
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
  for (const [n, k] of Object.entries(extras)) { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * k), k); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, a); B[n] = a; }
  g.instanceCount = 0; const m = new THREE.Mesh(g, material); m.frustumCulled = false; m.B = B; return m;
}
/* a cor sai já multiplicada pelo alfa; o fogo sai com alfa quase zero, e assim soma na tela mesmo no canvas transparente por cima da foto */
const MISTURA = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.OneFactor, blendDstAlpha: THREE.OneMinusSrcAlphaFactor, side: THREE.DoubleSide };

const VS_FUMACA = `attribute vec4 lugar; attribute vec4 cor; attribute vec3 jeito; attribute vec3 brasa; varying vec2 vUv; varying vec2 vQ; varying vec4 vCor; varying vec3 vBrasa; varying float vA; varying float vLonge; uniform float umMetro;
void main(){ float c = cos(jeito.x), s = sin(jeito.x); vec2 q = position.xy; vec4 mv = modelViewMatrix * vec4(lugar.xyz, 1.0); mv.xy += mat2(c, s, -s, c) * q * lugar.w; gl_Position = projectionMatrix * mv;
  float t = jeito.y; vUv = (vec2(mod(t, 4.0), 1.0 - floor(t / 4.0)) + q * .5 + .5) / vec2(4.0, 2.0); vQ = q; vCor = cor; vBrasa = brasa; vA = jeito.x; vLonge = -mv.z / umMetro; }`;
const FS_FUMACA = `uniform sampler2D folha; uniform sampler2D prof; uniform vec3 tela; uniform vec3 ceu; uniform vec3 sol; uniform vec2 rumo; varying vec2 vUv; varying vec2 vQ; varying vec4 vCor; varying vec3 vBrasa; varying float vA; varying float vLonge;
void main(){ if (tela.z > .5 && gl_FragCoord.z > texture2D(prof, gl_FragCoord.xy / tela.xy).r) discard; vec4 t = texture2D(folha, vUv); /* (colada na câmera ela some: senão a tela inteira vira fumaça) */ float a = t.a * vCor.a * smoothstep(5.0, 13.0, vLonge) * smoothstep(1.0, .8, max(abs(vQ.x), abs(vQ.y))); if (a < .004) discard;
  float c = cos(vA), s = sin(vA); vec2 L = vec2(c * rumo.x + s * rumo.y, -s * rumo.x + c * rumo.y); float baixo = 1.0 - t.r * .8;
  float luz = (max(L.y, 0.0) * t.r + max(-L.y, 0.0) * baixo + max(L.x, 0.0) * t.g + max(-L.x, 0.0) * t.b) / (abs(L.x) + abs(L.y) + .001);
  luz = smoothstep(.04, .95, luz); vec3 k = vCor.rgb * (ceu * (.42 + .58 * luz) + sol * luz * 1.5) + (vCor.rgb * .92 + .06) * vBrasa * (.35 + .65 * luz);
  gl_FragColor = vec4(k, 1.0); 
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * a, a); }`;
/* o fogo: o risco na direção do movimento, com o miolo branco e o halo */
const VS_FOGO = `attribute vec4 lugar; attribute vec4 cor; attribute vec4 vel; varying vec2 vQ; varying vec4 vCor; varying float vL;
void main(){ vec4 mv = modelViewMatrix * vec4(lugar.xyz, 1.0); vec2 d = (modelViewMatrix * vec4(vel.xyz, 0.0)).xy; float n = length(d); vec2 u = n > .001 ? d / n : vec2(0.0, 1.0); float comp = lugar.w + n * .5;
  mv.xy += -u * n * .5 + u * position.y * comp + vec2(u.y, -u.x) * position.x * lugar.w; gl_Position = projectionMatrix * mv; vQ = vec2(position.x, position.y * comp / lugar.w); vL = comp / lugar.w - 1.0; vCor = cor; }`;
const FS_FOGO = `varying vec2 vQ; varying vec4 vCor; varying float vL;
void main(){ vec2 q = vec2(vQ.x, max(abs(vQ.y) - vL, 0.0)); float r = length(q); if (r > 1.0) discard; float miolo = smoothstep(.34, .16, r), halo = pow(1.0 - r, 3.0);
  vec3 k = vCor.rgb * halo * .55 + mix(vCor.rgb, vec3(1.0), .3 * smoothstep(.3, .05, r)) * miolo; gl_FragColor = vec4(min(k, vec3(1.0)), 1.0);
  #include <colorspace_fragment>
  gl_FragColor = vec4(gl_FragColor.rgb * vCor.a, min(1.0, miolo * .9 + halo * .25) * vCor.a); }`;

export function criarPirotecnia({ M = 1, vento = [0.55, 0.18], ceu = '#8d98a6', sol = '#fff2dc', rumo = [-0.5, 0.86], acesa = 1, leve = false } = {}) {
  /* (`leve`: o aparelho sem placa de vídeo. Menos tufos, maiores, e menos faísca) */
  const MAXF = leve ? 230 : MAXF0, MAXG = leve ? 1100 : MAXG0, CORTE = leve ? .42 : CORTE0, GORDO = leve ? 1.22 : 1;
  if (!folha) { folha = new THREE.TextureLoader().load(FOLHA); folha.colorSpace = THREE.NoColorSpace; folha.generateMipmaps = true; folha.anisotropy = 2; }
  const grupo = new THREE.Group(); grupo.name = 'pirotecnia';
  const mf = new THREE.ShaderMaterial({ vertexShader: VS_FUMACA, fragmentShader: FS_FUMACA, uniforms: { umMetro: { value: M }, prof: { value: null }, tela: { value: new THREE.Vector3(1, 1, 0) }, folha: { value: folha }, ceu: { value: new THREE.Color(ceu) }, sol: { value: new THREE.Color(sol) }, rumo: { value: new THREE.Vector2(...rumo) } }, ...MISTURA });
  const mg = new THREE.ShaderMaterial({ vertexShader: VS_FOGO, fragmentShader: FS_FOGO, ...MISTURA });
  const F = malha(MAXF, { lugar: 4, cor: 4, jeito: 3, brasa: 3 }, mf), G = malha(MAXG, { lugar: 4, cor: 4, vel: 4 }, mg); F.renderOrder = 20; G.renderOrder = 21; grupo.add(F, G);
  let tufos = [], graos = [], bocas = [], T = 0; const luzes = [], v3 = new THREE.Vector3(), olho = new THREE.Vector3(0, 1, 0);
  /* a fumaça tem de saber de onde é vista, pra ir do fundo pra frente */
  F.onBeforeRender = (r, c, cam) => { cam.getWorldDirection(olho); };

  const tufo = o => { if (tufos.length < MAXF) tufos.push(Object.assign({ t: 0, vida: 6, r0: .5, r1: 3.4, a: .9, ang: az(0, PI2), gira: az(-.25, .25), q: Math.random() * 8 | 0, s: Math.random() * 100, freio: .5 }, o)); };
  const grao = o => { if (graos.length < MAXG) graos.push(Object.assign({ t: 0, vida: 1, r: .1, a: 1, g: 9.8, freio: .3, risco: .03, pisca: 0 }, o)); };

  /* ---- as bocas: cada uma solta grão enquanto dura ---- */
  const boca = (x, y, z, dura, f, fim) => { const b = { x: x / M, y: y / M, z: z / M, t: 0, dura, f, fim, resto: {} }; bocas.push(b); return b; };
  const solta = (b, nome, porSeg, dt, f) => { b.resto[nome] = (b.resto[nome] || 0) + porSeg * dt * CORTE; while (b.resto[nome] >= 1) { b.resto[nome]--; f(); } };

  function fumaca(x, y, z, cor, { dura = 14, forca = 1, vento: vt = vento } = {}) {
    const c = lin(cor), claro = .299 * c[0] + .587 * c[1] + .114 * c[2];
    /* preto puro some e branco puro estoura: a fumaça de verdade é cinza escura e cinza clara */
    const k = claro < .02 ? [.085, .095, .105] : claro > .7 ? [.62, .64, .66] : c;
    return boca(x, y, z, dura, (b, dt) => {
      const p = Math.min(1, b.t / 1.2) * Math.min(1, (b.dura - b.t) / 2.5 + .25) * forca;
      solta(b, 'f', 15 * (.4 + .6 * p), dt, () => tufo({ vt, x: b.x + az(-.12, .12), y: b.y + .3, z: b.z + az(-.12, .12), vx: az(-.35, .35), vy: az(4.2, 5.6) * (.55 + .45 * p), vz: az(-.35, .35), c: k, vida: az(6, 9), r0: .55, r1: az(2.6, 4.2) * (.6 + .4 * p), a: 1, sobe: .55 }));
      solta(b, 'l', 2.2 * p, dt, () => tufo({ x: b.x, y: b.y + az(1, 5), z: b.z, vt, vx: vt[0] * 2 + az(-.6, .6), vy: az(.4, 1.4), vz: vt[1] * 2 + az(-.6, .6), c: k.map(v => v * .8 + .1), vida: az(6, 10), r0: 1.8, r1: az(5, 7.5), a: .26, sobe: .1 }));
    });
  }
  function chafariz(x, y, z, { dura = 6, alto = 1, cor = '#ffca58', tomba = [0, 0] } = {}) {
    const c = lin(cor);
    return boca(x, y, z, dura, (b, dt) => {
      const p = Math.min(1, b.t / .3) * Math.min(1, (b.dura - b.t) / .5);
      solta(b, 'g', 150 * p, dt, () => { const v = az(7, 13.5) * Math.sqrt(alto), a = az(0, PI2), i = az(0, .24); grao({ x: b.x, y: b.y + .2, z: b.z, vx: (Math.cos(a) * i + tomba[0]) * v, vy: v, vz: (Math.sin(a) * i + tomba[1]) * v, c, vida: az(.5, 1.05), r: az(.1, .19), g: 7, freio: 1.1, risco: .035, pisca: .4 }); });
      if (p > .3) { grao({ x: b.x, y: b.y + .5, z: b.z, c, vida: dt * 1.01 + .001, r: az(.55, .8), a: .45, g: 0, fixo: 1 }); luzes.push(b.x, b.y + 1.5, b.z, 1.0 * p, 5); }
      solta(b, 'f', 1.1, dt, () => tufo({ x: b.x, y: b.y + .5, z: b.z, vx: az(-.2, .2), vy: az(1, 2), vz: az(-.2, .2), c: [.5, .5, .52], vida: az(4, 6), r0: .4, r1: az(1.6, 2.6), a: .22, sobe: .3 }));
    });
  }
  /* um cometa: a cabeça sobe e deixa o rastro; na ponta, o estouro de cor (se tiver) */
  function cometa(x, y, z, vx, vy, vz, cor, { vida = 1.25, branco = true } = {}) {
    const ouro = lin('#ffb347'), cab = lin(branco ? '#fff6e0' : '#ffd890');
    const b = boca(x, y, z, vida, (b, dt) => {
      b.vy -= 7.5 * dt; const f = Math.exp(-.45 * dt); b.vx *= f; b.vy *= f; b.vz *= f; const px = b.x, py = b.y, pz = b.z; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      grao({ x: b.x, y: b.y, z: b.z, vx: b.vx, vy: b.vy, vz: b.vz, c: cab, vida: dt * 1.01 + .001, r: .26, a: 1, g: 0, fixo: 1, risco: .1 });
      solta(b, 'r', 95, dt, () => { const u = Math.random(); grao({ x: px + (b.x - px) * u, y: py + (b.y - py) * u, z: pz + (b.z - pz) * u, vx: b.vx * .08 + az(-.4, .4), vy: b.vy * .05 + az(-.6, .3), vz: b.vz * .08 + az(-.4, .4), c: branco ? lin('#ffe2a4') : ouro, vida: az(.5, 1.3), r: az(.08, .15), g: 2.4, freio: 1, risco: .02, pisca: .5 }); });
      luzes.push(b.x, b.y, b.z, .5, 6);
    }, b => { if (!cor) return; const c = lin(cor); for (let i = 0; i < 12 * CORTE; i++) { const a = az(0, PI2), h = az(-1, 1), q = Math.sqrt(1 - h * h), v = az(1.4, 3); grao({ x: b.x, y: b.y, z: b.z, vx: b.vx * .3 + Math.cos(a) * q * v, vy: b.vy * .3 + h * v, vz: b.vz * .3 + Math.sin(a) * q * v, c, vida: az(.8, 1.7), r: az(.2, .3), g: 2.2, freio: 1.4, risco: .02 }); } });
    b.vx = vx; b.vy = vy; b.vz = vz; return b;
  }
  /* o leque abre de lado pro campo: `lado` é a direção (x, z) da linha da torcida */
  function leque(x, y, z, { n = 3, cor = null, alto = 1, lado = [1, 0], abre = .3, tomba = null } = {}) {
    for (let i = 0; i < n; i++) { const a = n > 1 ? (i / (n - 1) - .5) * 2 * abre + az(-.04, .04) : az(-.1, .1), v = az(20, 23.5) * Math.sqrt(alto) * (cor ? 1.22 : 1), h = Math.sin(a) * v, k = Math.cos(a) * v, tb = tomba ? Math.hypot(...tomba) : 0, sb = Math.cos(tb) * k, f = tb ? Math.sin(tb) * k / tb : 0; cometa(x, y, z, h * lado[0] + (tb ? tomba[0] * f : 0) + az(-.5, .5), sb, h * lado[1] + (tb ? tomba[1] * f : 0) + az(-.5, .5), cor, { vida: az(1.05, 1.35) * (cor ? 1.15 : 1), branco: !cor }); }
    for (let i = 0; i < 26 * CORTE; i++) { const a = az(0, PI2), v = az(2, 7); grao({ x: x / M, y: y / M + .3, z: z / M, vx: Math.cos(a) * v * .4, vy: v * 1.3, vz: Math.sin(a) * v * .4, c: lin('#ffe6b0'), vida: az(.2, .5), r: az(.12, .22), g: 6 }); }
  }
  function bomba(x, y, z, cores, { alto = 38, raio = 1, tomba = [0, 0] } = {}) {
    const [fora, miolo] = [cores[0], cores[1] || cores[0]].map(lin), ouro = lin('#ffb347'), v0 = Math.sqrt(2 * 9.8 * alto) * 1.06, sobe = v0 / 9.8 * .93;
    const b = boca(x, y, z, sobe, (b, dt) => {
      b.vy -= 9.8 * dt; const py = b.y; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      grao({ x: b.x, y: b.y, z: b.z, vx: b.vx, vy: b.vy, vz: b.vz, c: ouro, vida: dt * 1.01 + .001, r: .24, g: 0, fixo: 1, risco: .06 });
      solta(b, 'r', 40, dt, () => grao({ x: b.x, y: az(py, b.y), z: b.z, vx: az(-.3, .3), vy: az(-.5, .5), vz: az(-.3, .3), c: ouro, vida: az(.4, .9), r: az(.07, .13), g: 2, pisca: .6 }));
    }, b => {
      const esfera = (n, v, c, vida) => { for (let i = 0; i < n; i++) { const h = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - h * h), a = i * 2.39996 + az(-.08, .08), w = v * az(.95, 1.05); grao({ x: b.x, y: b.y, z: b.z, vx: Math.cos(a) * q * w, vy: h * w + 1, vz: Math.sin(a) * q * w, c, vida: vida * az(.85, 1.15), r: .34, g: 1.8, freio: 1.7, risco: .05, pisca: .15 }); } };
      esfera(Math.round(110 * CORTE), 17 * raio, fora, 2.0); esfera(Math.round(46 * CORTE), 8 * raio, miolo, 1.7);
      grao({ x: b.x, y: b.y, z: b.z, c: [1, .95, .85], vida: .16, r: 6 * raio, a: .9, g: 0 }); luzes.push(b.x, b.y, b.z, 4, 24); b.clarao = 1;
      for (let i = 0; i < 6; i++) tufo({ x: b.x + az(-1.5, 1.5), y: b.y + az(-1.5, 1.5), z: b.z + az(-1.5, 1.5), vx: az(-.8, .8), vy: az(-.2, .5), vz: az(-.8, .8), c: [.34, .35, .38], vida: az(6, 9), r0: 1.4, r1: az(3.4, 5), a: .3, sobe: 0 });
    });
    b.vx = az(-1.2, 1.2) + tomba[0] * v0; b.vy = v0; b.vz = az(-1.2, 1.2) + tomba[1] * v0; return b;
  }

  function quadro(dt) {
    dt = Math.min(.05, Math.max(0, dt || 0)); T += dt; luzes.length = 0;
    for (const b of bocas) { b.t += dt; b.f(b, dt); if (b.t >= b.dura) { b.morta = true; if (b.fim) b.fim(b); } } bocas = bocas.filter(b => !b.morta);
    /* a fumaça: sobe, perde força, e o vento leva */
    for (const p of tufos) {
      p.t += dt; const u = p.t / p.vida, alt = Math.min(1, p.y / 9), k = Math.exp(-p.freio * dt); p.vx += ((p.vt || vento)[0] * 3 * alt - p.vx) * (1 - k); p.vz += ((p.vt || vento)[1] * 3 * alt - p.vz) * (1 - k); p.vy += ((p.sobe || 0) * 1.6 - p.vy) * (1 - k);
      const w = .9 * Math.min(1, p.t); p.x += (p.vx + w * Math.sin(p.y * .55 + p.s * .03 + T * .9)) * dt; p.y += p.vy * dt; p.z += (p.vz + w * .7 * Math.cos(p.y * .45 + T * .7 + p.s * .03)) * dt;
      p.ang += p.gira * dt; p.r = p.r0 + (p.r1 - p.r0) * (1 - Math.pow(1 - u, 1.7)); p.al = p.a * Math.min(1, p.t * 6) * Math.min(1, Math.pow(1 - u, .9) * 1.25); p.f = p.x * olho.x + p.y * olho.y + p.z * olho.z;
    }
    tufos = tufos.filter(p => p.t < p.vida); tufos.sort((a, b) => b.f - a.f);
    { const { lugar, cor, jeito, brasa } = F.B; let i = 0; for (const p of tufos) {
      lugar.setXYZW(i, p.x * M, p.y * M, p.z * M, p.r * M * 1.25 * GORDO); const g = Math.min(1, p.t / p.vida * 1.1) * .22; cor.setXYZW(i, p.c[0] + (.55 - p.c[0]) * g, p.c[1] + (.55 - p.c[1]) * g, p.c[2] + (.57 - p.c[2]) * g, p.al); jeito.setXYZ(i, p.ang, p.q, 0);
      let l = 0; for (let j = 0; j < luzes.length; j += 5) { const dx = p.x - luzes[j], dy = p.y - luzes[j + 1], dz = p.z - luzes[j + 2], R = luzes[j + 4]; l += luzes[j + 3] / (1 + (dx * dx + dy * dy + dz * dz) / (R * R) * 6); } l = Math.min(.9, l * .42) * acesa; brasa.setXYZ(i, l, l * .74, l * .42); i++; }
      F.geometry.instanceCount = i; for (const a of [lugar, cor, jeito, brasa]) a.needsUpdate = true; F.visible = i > 0; }
    let n = 0; const { lugar, cor, vel } = G.B;
    for (const p of graos) {
      if (n < MAXG) { const u = p.t / p.vida, pi = p.pisca ? 1 - p.pisca * Math.random() : 1, a = p.a * pi * (p.fixo ? 1 : Math.min(1, (1 - u) * 2.2)); lugar.setXYZW(n, p.x * M, p.y * M, p.z * M, p.r * M * 2.6 * (p.fixo ? 1 : 1 - .35 * u)); cor.setXYZW(n, p.c[0], p.c[1], p.c[2], a); const k = p.risco * M; vel.setXYZW(n, (p.vx || 0) * k, (p.vy || 0) * k, (p.vz || 0) * k, 0); n++; }
      p.t += dt; if (!p.fixo) { const k = Math.exp(-p.freio * dt); p.vx = (p.vx || 0) * k; p.vz = (p.vz || 0) * k; p.vy = (p.vy || 0) * k - p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < 0) p.t = p.vida; }
    }
    graos = graos.filter(p => p.t < p.vida); G.geometry.instanceCount = n; for (const a of [lugar, cor, vel]) a.needsUpdate = true; G.visible = n > 0;
  }
  const limpar = () => { tufos = []; graos = []; bocas = []; F.geometry.instanceCount = G.geometry.instanceCount = 0; };
  return { grupo, malhaFumaca: F, malhaFogo: G, fumaca, chafariz, cometa, leque, bomba, quadro, limpar, fim: () => { limpar(); grupo.removeFromParent(); F.geometry.dispose(); G.geometry.dispose(); mf.dispose(); mg.dispose(); },
    luz(c, s, forte) { mf.uniforms.ceu.value.set(c); mf.uniforms.sol.value.set(s); if (forte != null) acesa = forte; }, get vivo() { return bocas.length + tufos.length + graos.length > 0; }, get conta() { return { tufos: tufos.length, graos: graos.length, bocas: bocas.length }; } };
}

/* =========================================================
   O MAESTRO DA ARQUIBANCADA: a pirotecnia no jogo assistido (`J.assistir`), em volta do que o combate já sabe.

   - ONDE: no pé do alambrado, do lado do campo, ao longo do setor de cada torcida (`D.faixas[setor]`: o ponto, a direção do campo e as pontas do setor).
     O ESPAÇO DEDICADO (dono, 28/12/2026: "cada estádio dedicar um espaço pra pirotecnia pra cada escalão e visitante"): se a cena tem `D.pirotecnia[setor] = { de: [x, y], ate: [x, y], dir: [x, y], teto }`, é ali e só ali que
     aquela torcida acende. `teto` (metros, opcional): há cobertura em cima, e a bomba e o cometa que passariam dela não sobem.
   - QUEM E QUANDO: só a nossa, e só o que foi contratado (dono, 28/12/2026: "nem todo jogo vai ter fumaça, só quando eu contratar"). Com `fumaca` comprada na loja, a fumaça cobre o
     setor inteiro na entrada do time; com `fogos`, tem o show (chafariz, leque de cometa e bomba no céu). No gol nosso, acende de novo: `J.golPiro = { nosso, n }` (n sobe a cada gol).
     Sem festa contratada não sobe nada, nem dos rivais.
   O relógio é o de verdade: a festa não acelera com o jogo no 4x.
   ========================================================= */
const claro = c => { const k = new THREE.Color(c || '#888'); return .299 * k.r + .587 * k.g + .114 * k.b; };
const vivas = L => { const s = [...new Set(L.filter(Boolean).map(c => c.toLowerCase()))]; return s.length ? s : ['#c81a2a']; };
export function pirotecniaDoJogo(cena, J, D, O = {}) {
  if (!J || !J.assistir || !D || !D.faixas || !J.setores) return null;
  const TO = window.TO, E = TO.estado && TO.estado.E, P = criarPirotecnia({ M: O.M || 12, ceu: '#9aa4b0', sol: '#fff0d8', acesa: .5, vento: [.5, -.12], ...(O.luz || {}), leve: !!O.leve }); cena.add(P.grupo);
  const tem = id => !!(J.festa && (J.festa.lista || []).includes(id)), agenda = []; let pulou = false, t = 0, ant = performance.now(), gol = 0;
  const em = (s, f) => agenda.push([t + s, f]), lados = [];
  for (const [sid, b] of Object.entries(J.setores)) {
    let F = D.faixas[sid]; if (!b || !F || !F.dir || !F.de || !F.ate) continue; const Q = D.pirotecnia && D.pirotecnia[sid], proprio = !!(Q && Q.de && Q.ate);
    if (proprio) F = { dir: Q.dir || F.dir, de: Q.de, ate: Q.ate, teto: Q.teto || 0 };
    else {   /* sem espaço dedicado: quem divide o mesmo trecho (as visitantes) reparte, na ordem em que estão no alambrado, e ninguém acende na frente do outro */
      const eixo = G => { const p = G.x != null ? G : { x: G.de[0], y: G.de[1] }; return (p.x - F.de[0]) * (F.ate[0] - F.de[0]) + (p.y - F.de[1]) * (F.ate[1] - F.de[1]); }, junto = Object.keys(J.setores).filter(s => J.setores[s] && D.faixas[s] && String(D.faixas[s].de) === String(F.de) && String(D.faixas[s].ate) === String(F.ate)).sort((a, c) => eixo(D.faixas[a]) - eixo(D.faixas[c])), i = junto.indexOf(sid), n = junto.length;
      if (n > 1) { const em = k => [F.de[0] + (F.ate[0] - F.de[0]) * k, F.de[1] + (F.ate[1] - F.de[1]) * k]; const c = Math.hypot(F.ate[0] - F.de[0], F.ate[1] - F.de[1]) || 1; let nx = -(F.ate[1] - F.de[1]) / c, ny = (F.ate[0] - F.de[0]) / c; if (nx * F.dir[0] + ny * F.dir[1] < 0) { nx = -nx; ny = -ny; }   // (na curva cada faixa olha pra um lado: aqui vale a direção do trecho, igual pra todas)
        F = { dir: [nx, ny], de: em((i + .06) / n), ate: em((i + .94) / n) }; }
    } const id = b.nossa ? E && E.torcida.id : b.id; if (lados.some(l => l.id === id)) continue;
    const gente = J.discos.filter(d => d.spawn === sid).length; if (!b.nossa && gente < 15) continue;
    const o = (TO.mundo && TO.mundo.torcida(id)) || b, c = TO.mundo.coresDaTorcida ? TO.mundo.coresDaTorcida(o) : b, cores = vivas([c.cor3, c.cor, c.cor2]).sort((x, y) => sat(y) - sat(x));
    /* a linha dos fogos: um passo pra dentro do campo, na frente da faixa */
    const p = u => { const k = .06 + .88 * u, x = F.de[0] + (F.ate[0] - F.de[0]) * k, z = F.de[1] + (F.ate[1] - F.de[1]) * k; if (O.lugar) return proprio ? [x, .3 * O.M, z] : O.lugar(x, z, F.dir); return proprio ? [x, 0, z] : [x + F.dir[0] * 40, 0, z + F.dir[1] * 40]; };   // (encostada na arquibancada: dono, 28/12/2026)
    const comp = Math.hypot(F.ate[0] - F.de[0], F.ate[1] - F.de[1]) || 1; lados.push({ dir: F.dir, teto: F.teto || 0, sid, proprio, id, nossa: !!b.nossa, gente, p, cores, lado: [(F.ate[0] - F.de[0]) / comp, (F.ate[1] - F.de[1]) / comp], comp });
  }
  function sat(c) { const h = {}; new THREE.Color(c).getHSL(h); return h.s * (1 - Math.abs(h.l * 2 - 1)); }
  const fogo = L => { const v = L.cores.filter(c => claro(c) > .04); return v.length ? v : ['#ffd23c']; };
  /* (com o mosaico ou o bandeirão no alto, a nossa fumaça sai das pontas, pra não tapar a arte) */
  /* (a fila da entrada — festas_cena.js, `roteiro`: a fumaça e os fogos sobem depois do mosaico e do bandeirão, então ocupam o setor inteiro sem tapar a arte) */
  const RT = (J.festa && J.festa.roteiro) || {}, vao = (L, u) => u;
  const fumacas = (L, n, dura, s0 = 0) => { for (let i = 0; i < n; i++) em(s0 + Math.random() * .8, () => P.fumaca(...L.p(vao(L, n > 1 ? i / (n - 1) : .5)), L.cores[i % L.cores.length], { dura, vento: O.dentro ? [L.lado[0] * .6 - L.dir[0] * .1, L.lado[1] * .6 - L.dir[1] * .1] : [L.dir[0] * .75 + .1, L.dir[1] * .75 - .08] })); };
  const show = (L, s0, forte) => {
    const bomba = (...a) => { if (!L.teto || L.teto > 40) P.bomba(...a); }, leque = (x, y, z, o) => { if (!L.teto || L.teto > 8) P.leque(x, y, z, L.teto ? { ...o, alto: Math.min(1, L.teto / 24) } : o); };
    const n = Math.max(3, Math.min(7, Math.round(L.comp / 56))), q = i => L.p(i / (n - 1)), C = fogo(L), fora = q,
      /* na câmera de cima o que sobe reto vira um risco só: tudo sai inclinado pro campo, como a torcida aponta de verdade (pra longe da arquibancada) */
      T = L.dir.map(v => v * (O.dentro ? .12 : .85)), B = L.dir.map(v => v * (O.dentro ? .02 : .3));
    for (let i = 0; i < n; i++) em(s0 + i * .12, () => P.chafariz(...q(i), { dura: forte ? 11 : 5, tomba: L.dir.map(v => v * (O.dentro ? 0 : .35)) }));
    const leques = (s, par, o) => { for (let i = par; i < n; i += 2) em(s0 + s + i * .07, () => leque(...q(i), { lado: L.lado, tomba: T, ...o })); };
    leques(1.6, 0, { n: 3 }); leques(2.8, 1, { n: 3 }); em(s0 + 1.4, () => bomba(...fora(0), [C[0]], { alto: 30, tomba: B })); em(s0 + 3, () => bomba(...fora(n - 1), ['#ffffff', '#ffd23c'], { alto: 33, tomba: B }));
    if (!forte) return;
    leques(4.2, 0, { n: 4 }); leques(5, 0, { n: 2, cor: C[0] }); leques(5.2, 1, { n: 2, cor: C[0] }); em(s0 + 4.6, () => bomba(...fora(n >> 1), [C[0], C[1] || '#ffd23c'], { alto: 35, tomba: B }));
    leques(6.6, 1, { n: 4 }); leques(7.6, 0, { n: 3, cor: C[1] || C[0] }); em(s0 + 6.4, () => bomba(...fora(1), [C[0], '#ffffff'], { alto: 31, tomba: B })); em(s0 + 7.4, () => bomba(...fora(n - 2), [C[1] || '#ffd23c'], { alto: 34, tomba: B }));
    for (let i = 0; i < n; i++) em(s0 + 9.2, () => leque(...q(i), { n: 3, lado: L.lado, tomba: T, cor: C[i % C.length] })); em(s0 + 9.4, () => bomba(...fora(n >> 1), [C[0], '#ffd23c'], { alto: 38, tomba: B, raio: 1.25 }));
  };
  for (const L of lados) { if (!L.nossa) continue; if (tem('fumaca') && RT.fumaca != null) fumacas(L, Math.max(3, Math.min(7, Math.round(L.comp / 62))), 12, RT.fumaca); if (tem('fogos') && RT.fogos != null) show(L, RT.fogos, true); }
  return {
    P, lados,
    quadro() {
      const h = performance.now(), dt = Math.min(.1, (h - ant) / 1000); ant = h; t += dt;
      if (J.golPiro && J.golPiro.n !== gol) { gol = J.golPiro.n; const L = lados.find(l => l.nossa === !!J.golPiro.nosso); if (L && L.nossa) { if (tem('fumaca')) fumacas(L, 5, 9); if (tem('fogos')) show(L, .2, false); } }
      if (J.festa && J.festa.pulou && !pulou) { pulou = true; agenda.length = 0; }
      for (let i = agenda.length - 1; i >= 0; i--) if (t >= agenda[i][0]) agenda.splice(i, 1)[0][1]();
      if (P.vivo) for (let s = dt; s > 0; s -= .05) P.quadro(Math.min(.05, s));
    },
    fim() { P.fim(); },
  };
}
/* o que a cena dos bonecos chama a cada quadro (bonecos3_cena.js): monta quando entra um jogo assistido, troca com a cena e se desmonta sozinha */
let atual = null, deQuem = null, naCena = null;
export function quadroDaPirotecnia(cena, J, D) {
  if (J && J.piroPropria) return null;   // (o palco do estádio por dentro tem a dele: estadio3d.js)
  if (J !== deQuem || cena !== naCena) { if (atual) atual.fim(); deQuem = J; naCena = cena; atual = null; esperou = performance.now(); }
  if (!atual && J && J.assistir && esperou && performance.now() - esperou > 300) { esperou = 0; atual = pirotecniaDoJogo(cena, J, D); }   // (a lista da festa chega logo depois da cena)
  if (atual) atual.quadro();
  return atual;
}
let esperou = 0;
export const ultimo = () => atual;
