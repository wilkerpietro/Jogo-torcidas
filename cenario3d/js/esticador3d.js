/* =========================================================
   esticador3d.js — A IMAGEM LISA NO COMPUTADOR SEM PLACA (dono, 28/12/2026, com o print da praça em blocos: "tente deixar sem esse ruído
   mas mantendo toda essa quantidade de fps").

   Sem placa de vídeo o 3D é desenhado com menos pontos que a tela. Até aqui quem esticava era o navegador, e o Chrome do Windows sem placa
   estica repetindo o ponto: cada um virava um quadrado de quase 3 × 3. Agora o navegador recebe o quadro do tamanho certo, e o jogo faz a conta:

     1. a cena sai pequena, num canto da própria tela (assim o tom e a cor são os de sempre);
     2. o canto vai pra uma textura e a beirada em escada é alisada (FXAA: só onde há contraste, o resto passa reto);
     3. a textura é esticada até o tamanho da tela, com o ponto no meio dos quatro vizinhos.

   Medido nesta máquina, com a tela de 1059 × 762: alisar, 4 a 5 ms; esticar, 5 ms.

     import { criarEsticador } from './esticador3d.js';
     const X = criarEsticador(renderer);          // o renderizador com setPixelRatio(1) e a tela do tamanho real
     X.quadro(0.55, () => renderer.render(cena, cam));   // desenha com 55% de cada lado
     X.larg, X.alt                                // o tamanho do canto (o gl_FragCoord dos materiais é nele)
   ========================================================= */
import * as THREE from '../../js/lib/three-0.160.0/three.module.min.js';

const VS = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const ALISA = `uniform sampler2D t; uniform vec2 px; varying vec2 vUv;
float luz(vec3 c) { return dot(c, vec3(0.299, 0.587, 0.114)); }
void main() {
  vec3 m = texture2D(t, vUv).rgb;
  float a = luz(texture2D(t, vUv + vec2(-0.5, -0.5) * px).rgb), b = luz(texture2D(t, vUv + vec2(0.5, -0.5) * px).rgb), c = luz(texture2D(t, vUv + vec2(-0.5, 0.5) * px).rgb), d = luz(texture2D(t, vUv + vec2(0.5, 0.5) * px).rgb), e = luz(m);
  float mn = min(e, min(min(a, b), min(c, d))), mx = max(e, max(max(a, b), max(c, d)));
  if (mx - mn < max(0.035, mx * 0.1)) { gl_FragColor = vec4(m, 1.0); return; }
  vec2 r = vec2((c + d) - (a + b), (a + c) - (b + d));
  r = clamp(r / (min(abs(r.x), abs(r.y)) + max((a + b + c + d) * 0.03, 0.008)), -6.0, 6.0) * px;
  vec3 A = 0.5 * (texture2D(t, vUv - r * 0.16667).rgb + texture2D(t, vUv + r * 0.16667).rgb), B = A * 0.5 + 0.25 * (texture2D(t, vUv - r * 0.5).rgb + texture2D(t, vUv + r * 0.5).rgb);
  float l = luz(B); gl_FragColor = vec4(l < mn || l > mx ? A : B, 1.0);
}`;
const ESTICA = 'uniform sampler2D t; varying vec2 vUv; void main() { gl_FragColor = vec4(texture2D(t, vUv).rgb, 1.0); }';

export function criarEsticador(R) {
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), cena = new THREE.Scene(), px = { value: new THREE.Vector2() }, zero = new THREE.Vector2(), tam = new THREE.Vector2();
  const mat = (f, u) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader: f, uniforms: u, depthTest: false, depthWrite: false, toneMapped: false });
  const alisa = mat(ALISA, { t: { value: null }, px }), estica = mat(ESTICA, { t: { value: null } });
  const folha = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), alisa); folha.frustumCulled = false; cena.add(folha);
  let crua = null, lisa = null;
  const X = {
    larg: 0, alt: 0, ligado: true,
    quadro(nitidez, pintar) {
      R.getSize(tam); const W = tam.x, H = tam.y, w = Math.max(2, Math.round(W * nitidez)), h = Math.max(2, Math.round(H * nitidez));
      if (!crua || X.larg !== w || X.alt !== h) {
        X.fim(); X.larg = w; X.alt = h;
        crua = new THREE.FramebufferTexture(w, h); crua.minFilter = crua.magFilter = THREE.LinearFilter; crua.generateMipmaps = false;
        lisa = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false, generateMipmaps: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter });
        alisa.uniforms.t.value = crua; estica.uniforms.t.value = lisa.texture; px.value.set(1 / w, 1 / h);
      }
      R.setViewport(0, 0, w, h); R.setScissor(0, 0, w, h); R.setScissorTest(true);
      try { pintar(); } finally { R.setScissorTest(false); R.setViewport(0, 0, W, H); }
      R.copyFramebufferToTexture(zero, crua);
      const limpa = R.autoClear, conta = R.info.autoReset; R.autoClear = false; R.info.autoReset = false;
      folha.material = alisa; R.setRenderTarget(lisa); R.render(cena, cam);
      folha.material = estica; R.setRenderTarget(null); R.render(cena, cam);
      R.autoClear = limpa; R.info.autoReset = conta;
    },
    fim() { if (crua) crua.dispose(); if (lisa) lisa.dispose(); crua = lisa = null; }
  };
  return X;
}
