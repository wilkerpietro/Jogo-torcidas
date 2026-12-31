/* =========================================================
   O ESTÁDIO POR DENTRO, EM 3D (28/12/2026)

   O dono: "o jogo vai ser no 3d, refaça a visão". O jogo assistido (a partida no cartão, com a torcida no setor dela) sai da foto de cima e abre dentro do estádio.

   DE ONDE VEM O ESTÁDIO. Da ficha, montado na hora pelo mesmo gerador que faz a foto de cima (ferramentas/estadios/estadio_lowpoly.mjs): nenhum arquivo novo por estádio, os 102 já servem, e o que a sessão dos
   estádios melhorar aparece aqui sozinho. As medidas batem: o mundo deste palco é o tabuleiro da cena de cima, em px (x, y → x, z), e o estádio entra na escala dela.

   O QUE ELE PÕE. O estádio com as malhas juntas e as cadeiras simples; a altura do degrau em cada ponto (tirada de uma foto de profundidade de cima); o público nas cadeiras; os bonecos de verdade da torcida
   (bonecos3_cena.js); as faixas de `J.faixas` penduradas na parede da arquibancada; e a pirotecnia no pé dela.

   SEM PLACA DE VÍDEO (é o caso do dono): o fundo parado é desenhado uma vez e guardado (ver FD, no palco). `?semplaca=1` testa.

   Entra pela porta de sempre (`TO.jogo3d.palcoDe`), só com `config.assistir`. `?estadio3d=0` no endereço desliga.
   ========================================================= */
import * as THREE from '../../js/lib/three-0.160.0/three.module.min.js';
import { pirotecniaDoJogo } from './pirotecnia3d.js?v=8c302157ba';
import { criarFestas } from './festas_dentro3d.js?v=8c302157ba';
import { faixaAmarrada, bandeiraNoBambu, panoTomado } from './panos_estadio3d.js?v=8c302157ba';
import { criarGente } from './gente3d.js?v=8c302157ba';
import { criarJogadores } from './jogadores3d.js?v=8c302157ba';
import { PROC, CEU, LUZ, deProcessador } from './briga3d.js?v=8c302157ba';

const W = 3072, H = 2048, GER = '../../ferramentas/estadios/';
const Q = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new Map(); } })();
const CEL = (() => { try { return innerWidth < 800 || matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } })();
const PUBLICO = PROC ? 15000 : CEL ? 5000 : 22000, PULAM = 420;
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/* A LUZ DO ESTÁDIO POR DENTRO, UMA SÓ (29/12/2026): o jogo assistido e a briga na arquibancada (`clima`, no briga3d.js) leem daqui, pra quem desce pra briga e volta não ver a luz mudar. De noite são os refletores:
   o gramado e o degrau claros, o céu escuro. `min`: a hora da bola, em minutos do dia (sem ela, quatro da tarde) */
function luzDoJogo(min) {
  const h = ((typeof min === 'number' ? min : 16 * 60) / 60) % 24, noite = Q.get('noite') === '1' || (Q.get('noite') !== '0' && (h >= 18.4 || h < 5.5));
  return noite ? { noite, ceu: '#05070c', nevoa: '#05070c', hemi: ['#aebbd0', '#2c3226', 1.15], sol: ['#dfe8ff', 1.25], rumo: [-.5, .9, .45] } : { noite, ceu: '#8fbbe2', nevoa: '#b9d2e6', hemi: ['#dbe6f2', '#6f6a58', 1.5], sol: ['#fff3df', 2.3], rumo: [-.5, .9, .45] };
}
function vestirDeLuz(l, cena, hemi, sol, esc) { cena.background = new THREE.Color(l.ceu); cena.fog = new THREE.Fog(l.nevoa, 130 * esc, 420 * esc); hemi.color.set(l.hemi[0]); hemi.groundColor.set(l.hemi[1]); hemi.intensity = l.hemi[2]; sol.color.set(l.sol[0]); sol.intensity = l.sol[1]; sol.position.set(...l.rumo); }

/* ---------- o estádio ---------- */
let gerador = null;
const pegarGerador = () => gerador || (gerador = Promise.all(['estadio_lowpoly.mjs', 'fichas.mjs', 'dentro.mjs', 'pirotecnia.mjs'].map(a => import(GER + a))).then(([g, f, d, p]) => ({ ...g, FICHAS: f.FICHAS, comDentro: d.comDentro, comPirotecnia: p.comPirotecnia })));
const feitos = new Map();

/* EMENDAR OS DEGRAUS (29/12/2026, dono: "tome medidas gráficas de otimização da renderização do jogo sem perder tanta qualidade"). O gerador corta cada degrau de 0,5 em 0,5 m, porque ali vai uma cadeira; na malha pronta
   são dezenas de retângulos iguais, lado a lado. Os de mesma cor e mesmo plano, em fila, viram um só, de até 12 m, desde que nenhum canto do meio fuja 2 cm da reta (na curva emenda menos); na parede de mais de 55 cm, 6 mm, porque o vidro da mureta fica quase
   colado nela. As pontas são cantos que
   já existiam, então nada muda de lugar. `P`, `N` e `C`: três cantos por triângulo, e cada retângulo do gerador são dois triângulos seguidos (a b c, a c d). Devolve quantos cantos sobraram */
const FUGA = .02, FUGA_ALTA = .006, FILA = 12, JUNTOU = [0, 0];
function emendar(P, N, C, n) {
  const ids = new Map(), A = new Map(), Qs = [], id = k => { const c = Math.round(P[k] * 1000) + 5e5, d = Math.round(P[k + 1] * 1000) + 5e4, e = Math.round(P[k + 2] * 1000) + 5e5, q = (c * 1048576 + e) * 262144 + d; let r = ids.get(q); if (r === undefined) ids.set(q, r = ids.size); return r; };
  let i = 0; const fica = []; while (i < n) { const k = i * 3; let ret = i + 6 <= n; for (let z = 0; z < 3 && ret; z++) ret = P[k + z] === P[k + 9 + z] && P[k + 6 + z] === P[k + 12 + z] && C[k + z] === C[k + 3 + z] && C[k + z] === C[k + 6 + z] && C[k + z] === C[k + 15 + z] && Math.abs(N[k + z] - N[k + 9 + z]) < 3; if (ret) { Qs.push(k); i += 6; } else { fica.push(k); i += 3; } }
  const m = Qs.length, V = new Int32Array(m * 4), usado = new Uint8Array(m), chave = (a, b) => a < b ? a * 4194304 + b : b * 4194304 + a, D = [0, 3, 6, 15];
  for (let q = 0; q < m; q++) for (let e = 0; e < 4; e++) V[q * 4 + e] = id(Qs[q] + D[e]);
  for (let q = 0; q < m; q++) for (let e = 0; e < 4; e++) { const c = chave(V[q * 4 + e], V[q * 4 + (e + 1) % 4]), l = A.get(c); if (l === undefined) A.set(c, q); else if (typeof l === 'number') A.set(c, [l, q]); else l.push(q); }
  const pt = (q, e) => Qs[q] + D[e & 3], igual = (a, b) => { const x = Qs[a], y = Qs[b]; return C[x] === C[y] && C[x + 1] === C[y + 1] && C[x + 2] === C[y + 2] && N[x] * N[y] + N[x + 1] * N[y + 1] + N[x + 2] * N[y + 2] > .984 * Math.hypot(N[x], N[x + 1], N[x + 2]) * Math.hypot(N[y], N[y + 1], N[y + 2]); };   /* (até uns 10 graus) */
  /* o vizinho do outro lado da beira `e` do retângulo `q`, e qual beira dele é a de lá */
  const viz = (q, e) => { const a = V[q * 4 + (e & 3)], b = V[q * 4 + (e + 1 & 3)], l = A.get(chave(a, b)); if (typeof l === 'number') return null; for (const r of l) if (r !== q && !usado[r] && igual(q, r)) for (let f = 0; f < 4; f++) if (V[r * 4 + f] === b && V[r * 4 + (f + 1) % 4] === a) return [r, f + 2 & 3]; return null; };
  const longe = (p, a, b) => { const ux = P[b] - P[a], uy = P[b + 1] - P[a + 1], uz = P[b + 2] - P[a + 2], L = Math.hypot(ux, uy, uz) || 1, vx = P[p] - P[a], vy = P[p + 1] - P[a + 1], vz = P[p + 2] - P[a + 2], t = (vx * ux + vy * uy + vz * uz) / L; return t < 0 || t > L ? 9 : Math.sqrt(Math.max(0, vx * vx + vy * vy + vz * vz - t * t)); };
  /* a fila que sai de `q` pela beira `e`: os dois trilhos vão dos cantos da beira oposta até os da última */
  const fila = (q, e) => { const a0 = pt(q, e + 3), b0 = pt(q, e + 2), T = [], l = [q], fuga = Math.abs(N[Qs[q] + 1]) > 64 || Math.hypot(P[a0] - P[b0], P[a0 + 1] - P[b0 + 1], P[a0 + 2] - P[b0 + 2]) < .55 ? FUGA : FUGA_ALTA; let a = pt(q, e), b = pt(q, e + 1), c = q, f = e; for (let z = 0; z < 60; z++) { const v = viz(c, f); if (!v || l.includes(v[0])) break; const na = pt(v[0], v[1]), nb = pt(v[0], v[1] + 1); T.push(a, b); if (Math.hypot(P[na] - P[a0], P[na + 1] - P[a0 + 1], P[na + 2] - P[a0 + 2]) > FILA) break; let ok = true; for (let y = 0; y < T.length && ok; y += 2) ok = longe(T[y], a0, na) < fuga && longe(T[y + 1], b0, nb) < fuga; if (!ok) break; c = v[0]; f = v[1]; a = na; b = nb; l.push(c); } return { l, k: [a0, a, b, b0] }; };
  const oP = [], oN = [], oC = [], poe = (k, x, y, z, w) => { oP.push(P[k], P[k + 1], P[k + 2]); oN.push(x, y, z); oC.push(C[w], C[w + 1], C[w + 2]); };
  for (const k of fica) for (let z = 0; z < 9; z += 3) poe(k + z, N[k + z], N[k + z + 1], N[k + z + 2], k + z);
  for (let q0 = 0; q0 < m; q0++) { if (usado[q0]) continue; let q = q0, me = null;
    for (let e = 0; e < 2; e++) { /* (volta até a ponta da fila, e sai de lá) */ let c = q0, f = e + 2, z = 0; for (; z < 60; z++) { const v = viz(c, f); if (!v || v[0] === q0) break; c = v[0]; f = v[1]; } const r = fila(c, f + 2 & 3); if (!me || r.l.length > me.l.length) me = r; }
    if (!me.l.includes(q0)) me = [0, 1, 2, 3].map(e => fila(q0, e)).sort((a, b) => b.l.length - a.l.length)[0];
    for (const r of me.l) usado[r] = 1; const [a, b, c, d] = me.k, w = Qs[me.l[0]], g = Qs[me.l[me.l.length >> 1]]; for (const k of [a, b, c, a, c, d]) poe(k, N[g], N[g + 1], N[g + 2], w); }
  P.set(oP); N.set(oN); C.set(oC); return oP.length / 3;
}
/* as peças de cor chapada viram uma malha só, com a cor no vértice: de umas 500 malhas sobram umas 60 */
function juntar(raiz) {
  const L = new Map(), tirar = [], v = new THREE.Vector3(), nm = new THREE.Matrix3();
  raiz.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || Array.isArray(o.material)) return; const m = o.material, g = o.geometry; for (let p = o; p; p = p.parent) if (!p.visible) return;
    if (m.map || m.normalMap || m.transparent || m.alphaTest > 0 || !m.color || (m.emissive && m.emissive.r + m.emissive.g + m.emissive.b > .01) || !(m.isMeshLambertMaterial || m.isMeshStandardMaterial)) return;
    const k = m.side + '|' + (m.polygonOffset ? m.polygonOffsetFactor : 0); if (!L.has(k)) L.set(k, { m, l: [], n: 0 }); const G = L.get(k); G.l.push(o); G.n += g.index ? g.index.count : g.attributes.position.count; tirar.push(o);
  });
  for (const { m, l, n } of L.values()) {
    const P = new Float32Array(n * 3), N = new Int8Array(n * 3), C = new Uint8Array(n * 3); let k = 0;
    for (const o of l) { const g = o.geometry, p = g.attributes.position, I = g.index, q = g.attributes.color, c = o.material.color; if (!g.attributes.normal) g.computeVertexNormals(); const no = g.attributes.normal; nm.getNormalMatrix(o.matrixWorld);
      for (let i = 0, t = I ? I.count : p.count; i < t; i++, k += 3) { const j = I ? I.getX(i) : i; v.fromBufferAttribute(p, j).applyMatrix4(o.matrixWorld); P[k] = v.x; P[k + 1] = v.y; P[k + 2] = v.z; v.fromBufferAttribute(no, j).applyMatrix3(nm).normalize(); N[k] = v.x * 127; N[k + 1] = v.y * 127; N[k + 2] = v.z * 127;
        const w = o.material.vertexColors && q; C[k] = 255 * Math.min(1, c.r * (w ? q.getX(j) : 1)); C[k + 1] = 255 * Math.min(1, c.g * (w ? q.getY(j) : 1)); C[k + 2] = 255 * Math.min(1, c.b * (w ? q.getZ(j) : 1)); } }
    const nn = emendar(P, N, C, n); JUNTOU[0] += n / 3; JUNTOU[1] += nn / 3; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P.slice(0, nn * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(N.slice(0, nn * 3), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(C.slice(0, nn * 3), 3, true));
    const mt = new THREE.MeshLambertMaterial({ vertexColors: true, side: m.side, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits }), o = new THREE.Mesh(g, mt); o.name = 'junto'; raiz.add(o);
  }
  for (const o of tirar) { o.removeFromParent(); o.geometry.dispose(); }
}
/* a cadeira de longe: assento e encosto (4 triângulos no lugar de até 160) */
function simplificarCadeiras(raiz) {
  const L = []; raiz.traverse(o => { if (o.isInstancedMesh && /^cadeira/.test(o.name || '')) L.push(o); });
  for (const o of L) {
    if (!/_t$/.test(o.name) || o.count < 1) { if (L.some(x => /_t$/.test(x.name))) { o.visible = false; continue; } }
    const g = o.geometry; g.computeBoundingBox(); const b = g.boundingBox, y = b.min.y + (b.max.y - b.min.y) * .48, x0 = b.min.x, x1 = b.max.x, xm = x0 + (x1 - x0) * .18;
    const n = new THREE.BufferGeometry(); n.setAttribute('position', new THREE.Float32BufferAttribute([xm, y, b.min.z, x1, y, b.min.z, x1, y, b.max.z, xm, y, b.max.z, x0, b.max.y, b.min.z, xm, y, b.min.z, xm, y, b.max.z, x0, b.max.y, b.max.z], 3)); n.setIndex([0, 2, 1, 0, 3, 2, 4, 6, 5, 4, 7, 6]); n.computeVertexNormals();
    o.geometry = n; o.material = new THREE.MeshLambertMaterial({ color: o.material.color.clone(), side: THREE.DoubleSide }); o.castShadow = false; o.frustumCulled = false;
  }
}
/* A ALTURA DO CHÃO: uma foto de profundidade tirada de cima, sem a cobertura; 3 px do tabuleiro por ponto */
const GC = W / 3 | 0, GL = Math.ceil(H / 3);
function lerAlturas(renderer, cena, esc, so) {
  const rt = new THREE.WebGLRenderTarget(GC, GL, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), cam = new THREE.OrthographicCamera(-W / 2 / esc, W / 2 / esc, H / 2 / esc, -H / 2 / esc, 1, 200); cam.position.set(0, 101, 0); cam.up.set(0, 0, -1); cam.lookAt(0, 0, 0);
  const mt = new THREE.ShaderMaterial({ side: THREE.DoubleSide, vertexShader: 'varying float h; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); h = w.y; gl_Position = projectionMatrix * viewMatrix * w; }', fragmentShader: 'varying float h; void main(){ float k = clamp((h + 10.0) / 90.0, 0.0, .9999) * 255.0; gl_FragColor = vec4(floor(k) / 255.0, fract(k), 0.0, 1.0); }' });
  const s = new THREE.Scene(), escondidos = []; cena.traverse(o => { if (o.visible && ((so && o.isMesh && o !== so) || o.isInstancedMesh || (o.isMesh && [].concat(o.material)[0].transparent))) { escondidos.push(o); o.visible = false; } }); s.add(cena); s.overrideMaterial = mt;
  const cor = renderer.getClearColor(new THREE.Color()), al = renderer.getClearAlpha(), tm = renderer.toneMapping; renderer.toneMapping = THREE.NoToneMapping; renderer.setClearColor(new THREE.Color(28 / 255, 0, 0).convertSRGBToLinear(), 1); renderer.setRenderTarget(rt); renderer.clear(); renderer.render(s, cam);
  const px = new Uint8Array(GC * GL * 4); renderer.readRenderTargetPixels(rt, 0, 0, GC, GL, px); renderer.setRenderTarget(null); renderer.setClearColor(cor, al); renderer.toneMapping = tm; rt.dispose(); mt.dispose(); s.remove(cena); for (const o of escondidos) o.visible = true;
  const A = new Float32Array(GC * GL); for (let r = 0; r < GL; r++) for (let c = 0; c < GC; c++) { const i = ((GL - 1 - r) * GC + c) * 4; A[r * GC + c] = (px[i] + px[i + 1] / 255) / 255 * 90 - 10; } return A;
}

/* (entre uma parte e outra a tela respira: a montagem pode rodar com o itinerário aberto) */
const respira = () => new Promise(r => setTimeout(r, 30));
function fazerEstadio(id, D, esc, renderer) { const base = id.split('@')[0]; if (!feitos.has(base)) { const p = montarEstadio(base, esc, renderer); feitos.set(base, p); p.catch(() => feitos.delete(base)); for (const k of feitos.keys()) if (feitos.size > 2 && k !== base) feitos.delete(k); } return feitos.get(base); }
/* O LUGAR DA PIROTECNIA MARCADO NO CHÃO (ferramentas/estadios/pirotecnia.mjs, o mesmo da vista de cima): o tapete e as caixas de areia nos espaços da cena; a placa, a câmera ou o tapete do jogo que estava em cima sai */
function comTapete(G, ficha, base, esc) {
  const LP = window.TO && TO.dados && TO.dados.estadiosLowPoly && TO.dados.estadiosLowPoly[base], P = LP && LP.cena && LP.cena.pirotecnia; if (!P || !G.comPirotecnia) return ficha;
  const m = ([x, y]) => [(x - W / 2) / esc, (H / 2 - y) / esc], usados = Object.values(P).filter(q => q && q.de && q.ate).map(q => { const a = m(q.de), b = m(q.ate); return { a, b, p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n: [q.dir[0], -q.dir[1]], L: Math.hypot(b[0] - a[0], b[1] - a[1]) }; });
  const saem = []; (ficha.pecas || []).forEach(([n, u, v], i) => { if (/^(placa_|tapete_jogo|carrinho_maca|camera_tv|painel_entrevista|material_treino|pedestal_bola)/.test(n) && usados.some(q => { const x = u - q.p[0], y = v - q.p[1]; return Math.abs(x * q.n[0] + y * q.n[1]) < 1.1 && Math.abs(-x * q.n[1] + y * q.n[0]) < q.L / 2 + 2; })) saem.push(i); });
  return G.comPirotecnia(ficha, saem, usados);
}
async function montarEstadio(base, esc, renderer) {
  const T = [], marca = k => T.push(k + ' ' + Math.round(performance.now())); marca('ini');
  const G = await pegarGerador(), F0 = G.FICHAS[base]; if (!F0) throw new Error('sem ficha: ' + base); const ficha = comTapete(G, G.comDentro(F0), base, esc);
  await G.carregarPecas(THREE, [ficha]); try { await G.prepararGramado(THREE, ficha, G.solDe(ficha)); } catch (e) { console.warn('gramado:', e); }
  marca('peças'); await respira(); const { cena, coberturas } = G.construir(THREE, ficha); marca('construir'); await respira(); cena.updateMatrixWorld(true); coberturas.updateMatrixWorld(true);
  const alturas = lerAlturas(renderer, cena, esc);
  /* SÓ O DEGRAU (29/12/2026, dono: "tem torcedores em cima da casinha que fica no meio da arquibancada do barradão e tem disciplinadores voadores também"): a primeira foto vê o que estiver por cima, e o teto da cabine contava como lugar.
     A segunda é só da malha da arquibancada (a maior das malhas soltas); onde as duas não batem, tem uma peça em cima do degrau: ali não se senta */
  const arq = cena.children.filter(o => o.isMesh && !o.isInstancedMesh && !o.material.map && o.material.vertexColors).sort((a, b) => b.geometry.attributes.position.count - a.geometry.attributes.position.count)[0];
  const degraus = arq ? lerAlturas(renderer, cena, esc, arq) : alturas; marca('alturas'); await respira(); juntar(cena); juntar(coberturas); simplificarCadeiras(cena); marca('juntar'); await respira();
  const g = new THREE.Group(); g.add(cena, coberturas); g.scale.setScalar(esc); g.position.set(W / 2, 0, H / 2); g.updateMatrixWorld(true); g.traverse(o => { o.matrixAutoUpdate = false; });
  const degrau = (x, y) => { const c = Math.max(0, Math.min(GC - 1, x / 3 | 0)), r = Math.max(0, Math.min(GL - 1, y / 3 | 0)); return degraus[r * GC + c] * esc; };
  const altura = (x, y) => { const c = Math.max(0, Math.min(GC - 1, x / 3 | 0)), r = Math.max(0, Math.min(GL - 1, y / 3 | 0)); return alturas[r * GC + c] * esc; };
  /* O PÉ DE QUEM ESTÁ NA CENA: no degrau, e não em cima do muro ou da cabine que estiver sobre ele */
  const pe = (x, y) => { const a = altura(x, y), d = degrau(x, y); return a - d > .35 * esc && d > .2 * esc ? d : a; };
  /* (em cima de mureta: dos dois lados o chão cai) */
  const naMureta = (x, y, a) => { const q = .7 * esc; for (const [p, r] of [[q, 0], [0, q], [q * .7, q * .7], [q * .7, -q * .7]]) if (a - altura(x + p, y + r) > .6 * esc && a - altura(x - p, y - r) > .6 * esc) return true; return false; };
  const sentavel = (x, y) => { const a = altura(x, y), d = degrau(x, y); return a >= .25 * esc && d >= .2 * esc && a - d <= .35 * esc && !naMureta(x, y, a); };
  /* o chão de uma grade: o degrau livre ou o piso; em cima de peça (telhado, placar, muro, copa de árvore), nada */
  const chaoDaGrade = (x, y) => { const a = altura(x, y), d = degrau(x, y); if (d > .2 * esc) return a - d > 1.3 * esc ? null : naMureta(x, y, d) ? null : d; return a > .6 * esc ? null : a; };
  /* os lugares: um ponto a cada 85 cm de arquibancada */
  const lugares = [], passo = .85; { const l = G.limites(ficha).fora, m = Math.max(l.a || 0, ...(l.raios || [0])) + 4, n = Math.max(l.b || 0, l.a ? 0 : m) + 4, U = Math.min(W / 2 / esc, m), V = Math.min(H / 2 / esc, n); let i = 0;
    let linha = 0; for (let v = -V; v < V; v += passo) { if (++linha % 40 === 0) await respira(); for (let u = -U; u < U; u += passo * .8) { i++; if (!G.naArquibancada(ficha, u, v) || G.naBoca(ficha, u, v)) continue; const x = W / 2 + u * esc + (hash(i, 1) - .5) * .5 * esc, y = H / 2 - v * esc + (hash(i, 2) - .5) * .32 * esc; if (!sentavel(x, y)) continue; lugares.push(x, y, altura(x, y), hash(i, 3)); } } } marca('lugares');
  const cad = []; g.traverse(o => { if (o.isInstancedMesh && o.visible && o.count * (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) > 9000) cad.push(o); if (PROC && !o.isGroup) o.layers.set(1); });
  const R = { cadeiras: v => { for (const o of cad) o.visible = v; }, grupo: g, altura, degrau, pe, chaoDaGrade, lugares, coberturas, ficha, triangulos: JUNTOU.splice(0, 2, 0, 0), tempos: T.map((q, i) => i ? q.split(' ')[0] + ' ' + (q.split(' ')[1] - T[i - 1].split(' ')[1]) : '').filter(Boolean).join(', ') }; return R;
}

/* ---------- o público: tronco, cabeça e, em um terço, os braços pro alto ---------- */
function fazerPublico(E, j, D, esc, cores, foraDe, teto = 0) {
  const n0 = E.lugares.length / 4, L = []; /* cada ponto do alambrado com torcida visitante puxa a cor dela em volta */
  const dos = j.discos.filter(d => !d.sumiu), ocup = new Map(), vis = dos.filter(d => d.lado !== cores.casa), vc = vis.length ? [vis.reduce((s, d) => s + d.x, 0) / vis.length, vis.reduce((s, d) => s + d.y, 0) / vis.length] : null, raio = vis.length ? Math.max(90, ...vis.map(d => Math.hypot(d.x - vc[0], d.y - vc[1]))) + 25 : 0;
  for (const d of dos) { const k = (d.x / 14 | 0) + '|' + (d.y / 14 | 0); if (!ocup.has(k)) ocup.set(k, []); ocup.get(k).push(d); }
  /* (o público também não é tabuleiro: um ruído liso faz grupo e buraco) */
  const liso = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, s = v => v * v * (3 - 2 * v), h1 = hash(i, j) + (hash(i + 1, j) - hash(i, j)) * s(a), h2 = hash(i, j + 1) + (hash(i + 1, j + 1) - hash(i, j + 1)) * s(a); return h1 + (h2 - h1) * s(b); };
  for (let i = 0; i < n0; i++) { const x = E.lugares[i * 4], y = E.lugares[i * 4 + 1], a = E.lugares[i * 4 + 2], s = E.lugares[i * 4 + 3]; if (s > .42 + .64 * liso(x / 42, y / 42) || (foraDe && Math.hypot(x - foraDe.x, y - foraDe.z) < 4.5 * esc)) continue; let perto = false; for (let p = -1; p < 2 && !perto; p++) for (let q = -1; q < 2; q++) if ((ocup.get((x / 14 | 0) + p + '|' + ((y / 14 | 0) + q)) || []).some(d => Math.hypot(d.x - x, d.y - y) < .62 * esc)) { perto = true; break; } if (perto) continue;
    const d = vc ? Math.hypot(x - vc[0], y - vc[1]) : 1e9; if (d < raio + 60 && d > raio) continue; L.push([x, y, a, d <= raio ? 1 : 0, s]); }
  /* quem está em volta das torcidas aparece de perto: é gente de verdade (gente3d.js), com pose e pulo; o resto, a figura simples. Sem placa, só uns PULAM mexem, e os outros vão no fundo guardado */
  const pertoDe = [[cores.meio, 24], [vc, 13]].filter(q => q[0]), de = L.filter(q => pertoDe.some(([c, m]) => Math.hypot(q[0] - c[0], q[1] - c[1]) < m * esc)), dela = new Set(de.slice(0, 2600)); { const k = L.filter(q => !dela.has(q)); L.length = 0; for (const q of k) L.push(q); }
  const pula = Math.max(1, L.length / (teto || PUBLICO)), P = []; for (let k = 0; k < L.length; k += pula) P.push(L[k | 0]); const n = P.length; for (let i = n - 1; i > 0; i--) { const k = Math.floor(hash(i, 77) * (i + 1)), q = P[i]; P[i] = P[k]; P[k] = q; }   // (embaralhado: tirar gente ralea por igual)
  const mt = () => { const m = new THREE.MeshLambertMaterial(); m.onBeforeCompile = s => { s.uniforms.uT = tempo; s.uniforms.uF = festa; s.vertexShader = 'uniform float uT; uniform vec2 uF;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      float fz = fract(sin(dot(instanceMatrix[3].xz, vec2(12.9898, 78.233))) * 43758.5453); float forca = instanceColor.r + 1.0 > 0.0 ? uF.x : 0.0; transformed.y += pow(abs(sin(uT * (4.2 + fz * .8) + fz * 6.28)), 1.5) * forca * (.5 + fz * .5);`); }; return m; };
  const tempo = { value: 0 }, festa = { value: new THREE.Vector2(.05, 0) }, cx = (w, h, d, y, x = 0) => { const g = new THREE.BoxGeometry(d, h, w); g.translate(x, y, 0); return g; };
  const bracos = (() => { const a = cx(.1, .62, .1, 1.72), b = cx(.1, .62, .1, 1.72); a.translate(0, 0, .27); b.translate(0, 0, -.27); const g = new THREE.BufferGeometry(); for (const k of ['position', 'normal']) { const u = new Float32Array(a.attributes[k].array.length * 2); u.set(a.attributes[k].array); u.set(b.attributes[k].array, a.attributes[k].array.length); g.setAttribute(k, new THREE.BufferAttribute(u, 3)); } const I = [...a.index.array]; g.setIndex(I.concat(I.map(i => i + a.attributes.position.count))); return g; })();
  const quem = P.filter(p => p[4] < .25), tronco = new THREE.InstancedMesh(new THREE.CylinderGeometry(.2, .16, .64, 6).scale(.8, 1, 1.25).translate(0, 1.08, 0), mt(), n), cab = new THREE.InstancedMesh(new THREE.SphereGeometry(.13, 5, 4).scale(1, 1.2, 1).translate(0, 1.55, 0), mt(), n), pernas = new THREE.InstancedMesh(cx(.34, .8, .22, .4), mt(), n), br = new THREE.InstancedMesh(bracos, mt(), Math.max(1, quem.length));
  const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Vector3(), p3 = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0), c = new THREE.Color(), PELE = ['#8d5a3b', '#6b4229', '#c58c65', '#e0ac84', '#4c2f1f', '#a87350'], OUTRAS = ['#d8d8d4', '#22262c', '#3c4a63', '#8a8f96', '#e9e6dc'];
  const por = (m, l, cor) => { l.forEach((p, i) => { const s = esc * (.86 + hash(Math.round(p[0] * 3), Math.round(p[1] * 3)) * .22); q.setFromAxisAngle(up, -Math.atan2(H / 2 - p[1], (W / 2 - p[0]) * .6) + (hash(Math.round(p[0]), 7) + hash(Math.round(p[1]), 5) - 1) * .9); M.compose(p3.set(p[0], p[2], p[1]), q, e.set(s, s, s)); m.setMatrixAt(i, M); m.setColorAt(i, c.set(cor(p, i))); }); m.count = l.length; m.frustumCulled = false; };
  const roupa = (p, i) => { const r = hash(i, 9), k = p[3] ? cores.fora : cores.time; return r < .82 ? k[Math.floor(hash(i, 11) * k.length)] : OUTRAS[Math.floor(hash(i, 12) * 5)]; }, pele = (p, i) => PELE[Math.floor(hash(Math.round(p[0] * 7), Math.round(p[1] * 5)) * 6)];
  por(tronco, P, roupa); por(pernas, P, (p, i) => ['#1b1e24', '#2b3548', '#e2e1da', '#3a3a3c'][Math.floor(hash(i, 21) * 4)]); por(cab, P, pele); por(br, quem, pele); const g = new THREE.Group(); g.add(tronco, cab, pernas, br);
  const G = [...dela], nd = PROC ? Math.min(PULAM, G.length) : G.length, Gv = criarGente(nd), Gp = G.length > nd ? criarGente(G.length - nd) : null, CAB = ['#15110f', '#2a1c14', '#0d0d0f', '#4a3322', '#c8c4bb', '#1b1b1d'], CAL = ['#1b1e24', '#2b3548', '#e2e1da', '#3a3a3c'];
  for (let i = G.length - 1; i > 0; i--) { const k = Math.floor(hash(i, 78) * (i + 1)), q = G[i]; G[i] = G[k]; G[k] = q; }
  G.forEach((p, i) => { const a = i < nd ? Gv : Gp, k = p[3] ? cores.fora : cores.time, u = hash(i, 31), c1 = roupa(p, i); a.por(i < nd ? i : i - nd, { x: p[0], y: p[2], z: p[1], metro: esc, altura: .9 + hash(i, 32) * .17, rumo: Math.atan2((W / 2 - p[0]) * .6, H / 2 - p[1]) + (hash(i, 33) + hash(i, 34) - 1) * .9, pose: u < .2 ? 'sentado' : u < .34 ? 'parado' : u < .45 ? 'cruzado' : u < .54 ? 'conversa' : u < .6 ? 'celular' : u < .72 ? 'peito' : u < .82 ? 'palma' : u < .9 ? 'braco' : u < .96 ? 'festa' : 'pula',
    ritmo: 4.6 + hash(i, 35) * 1.9, fase: hash(i, 36) * 6.28, camisa: c1, faixa: hash(i, 37) < .5 ? k[1 % k.length] : c1, calca: CAL[Math.floor(hash(i, 38) * 4)], pele: PELE[Math.floor(hash(i, 39) * 6)], cabelo: hash(i, 40) < .2 ? k[0] : CAB[Math.floor(hash(i, 41) * 6)] }); });
  Gv.pronto(); g.add(Gv.malha); if (Gp) { Gp.pronto(); Gp.malha.layers.set(1); g.add(Gp.malha); } if (PROC) for (const m of [tronco, cab, pernas, br]) m.layers.set(1); const vivos = Gv.malha, nv = nd, estes = [tronco, cab, pernas, br].concat(Gp ? [Gp.malha] : []);
  return { g, n, vivos, nv, fundo(k) { for (const m of estes) m.count = Math.floor((m._n || (m._n = m.count)) * k); }, ralear(k) { for (const m of [tronco, cab, pernas, br]) m.count = Math.floor(m.count * k); }, quadro(t, f) { Gv.quadro(t, f > .3 ? 1 : 0); tempo.value = t; festa.value.x += (f - festa.value.x) * .04; }, fim() { g.removeFromParent(); Gv.fim(); if (Gp) Gp.fim(); for (const m of [tronco, cab, pernas, br]) { m.geometry.dispose(); m.material.dispose(); m.dispose(); } } };
}

/* ---------- a parede da arquibancada na frente de um ponto do alambrado ---------- */
function paredeEm(E, esc, x, y, dir) {
  /* vem do campo pra arquibancada: do ponto baixo mais perto até o primeiro degrau ou mureta */
  const em = k => E.altura(x + dir[0] * k, y + dir[1] * k); let k = 2 * esc, h = 0; while (k < 36 * esc && em(k) > .3 * esc) k += 2; if (k >= 36 * esc) k = 4 * esc; const chao = Math.min(em(k), .6 * esc); for (; k > -24 * esc; k -= 2) { h = em(k); if (h > chao + .35 * esc && h < 30 * esc) break; } if (k <= -24 * esc) return { x, y, k: 0, alt: 1.2 * esc, achou: false };
  let alto = h; for (let q = 0; q < 1.2 * esc; q += 2) alto = Math.max(alto, Math.min(h + 1.5 * esc, E.altura(x + dir[0] * (k - q), y + dir[1] * (k - q)))); return { x: x + dir[0] * k, y: y + dir[1] * k, k, alt: alto, achou: true };
}
/* vários pontos de uma vez: o que cai num túnel ou numa escada (muito mais fundo, ou mais pra fora, que os outros) vale o típico */
function paredes(E, esc, L, liso) {
  const P = L.map(([x, y, d]) => ({ ...paredeEm(E, esc, x, y, d), x0: x, y0: y, d })), bons = P.filter(p => p.achou); if (!bons.length) return P; const meio = c => bons.map(p => p[c]).sort((a, b) => a - b)[bons.length >> 1], k = meio('k'), alt = meio('alt');
  for (const p of P) if (!p.achou || Math.abs(p.k - k) > 1.6 * esc) { p.k = k; p.alt = alt; p.x = p.x0 + p.d[0] * k; p.y = p.y0 + p.d[1] * k; }
  /* (`liso`: a altura é lida de 3 em 3 px, e a parede sai em dentes; o pano vai pela ponta deles, alisado, senão some por trás aqui e ali) */
  if (liso) { const jan = (v, i, n, f) => f(v.slice(Math.max(0, i - n), i + n + 1)), ks = P.map(p => p.k), mx = ks.map((_, i) => jan(ks, i, 2, a => Math.max(...a))), md = mx.map((_, i) => jan(mx, i, 2, a => a.reduce((s, v) => s + v, 0) / a.length)); P.forEach((p, i) => { p.k = Math.max(md[i], ks[i]); p.alt = alt; p.x = p.x0 + p.d[0] * p.k; p.y = p.y0 + p.d[1] * p.k; }); }
  return P;
}
/* a faixa: um pano em pé, colado na parede, dobrado na curva dela */
function fazerFaixa(E, esc, F) {
  const dir = F.dir || [0, -1], R = [dir[1], -dir[0]], n = F.arco ? 14 : 8, pts = [], h = Math.min(F.h, 2.3 * esc), w = F.w;
  for (let i = 0; i <= n; i++) { const s = (i / n - .5) * w; let x = F.x + R[0] * s, y = F.y + R[1] * s, d = dir;
    if (F.arco) { const [cx, cy] = F.arco, r = Math.hypot(F.x - cx, F.y - cy), a0 = Math.atan2(F.y - cy, F.x - cx), sg = Math.sign(-Math.sin(a0) * R[0] + Math.cos(a0) * R[1]) || 1, a = a0 + sg * s / r; x = cx + Math.cos(a) * r; y = cy + Math.sin(a) * r; d = [-Math.cos(a), -Math.sin(a)]; }
    pts.push([x, y, d]); }
  /* (o pano vai preso na grade ou na mureta: o topo é o da parede, sem passar de 1,15 m de vão embaixo) */
  const PP = paredes(E, esc, pts, true), alt = Math.max(...PP.map(p => p.alt)), topo = Math.max(.45 * esc, Math.min(alt - h, 1.15 * esc)) + h, linha = s => { const a = Math.max(0, Math.min(n, s * n)), k = Math.min(n - 1, a | 0), f = a - k, p = PP[k], q = PP[k + 1]; return { x: p.x + (q.x - p.x) * f + p.d[0] * .3 * esc, z: p.y + (q.y - p.y) * f + p.d[1] * .3 * esc, d: p.d }; };
  const m = faixaAmarrada({ img: F.img, larg: w, alt: h, topo, linha, esc, chave: F.x + '|' + F.y }); m.versao = F.img.versao; return m;
}

/* =========================================================
   O ESTÁDIO COMO CENÁRIO DA BRIGA (29/12/2026)
   O dono: "existem cenas que ainda não são geradas em 3d, precisamos corrigir isso". A briga na arquibancada (o descer pra briga e a invasão) abria de cima. Quem luta, a câmera e os comandos são os do palco da briga
   (briga3d.js); aqui ele ganha o mesmo estádio do jogo assistido, na medida do tabuleiro: o chão de cada degrau (`pisoEm`), o que tapa a câmera (`alturaEm`), as faixas penduradas e o público em volta, que abre a roda.
   A câmera anda, então nada de fundo guardado: tudo é cortado em blocos, e só se calcula o que está na frente dela.
   ========================================================= */
const semSombra = o => { Object.defineProperty(o, 'castShadow', { get: () => false, set() {}, configurable: true }); return o; };
function emBlocos(origem, lado, destino) {
  const v = new THREE.Vector3(), M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), novos = []; origem.updateMatrixWorld(true);
  origem.traverse(o => {
    if (!o.isMesh || !o.visible) return; for (let p = o.parent; p; p = p.parent) if (!p.visible) return; const g = o.geometry;
    if (o.isInstancedMesh) {
      const b = new Map(); for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); M.premultiply(o.matrixWorld); v.setFromMatrixPosition(M); const k = Math.floor(v.x / lado) + '|' + Math.floor(v.z / lado); let l = b.get(k); if (!l) b.set(k, l = []); l.push(i); }
      const props = Object.keys(g.attributes).filter(k => g.attributes[k].isInstancedBufferAttribute);
      for (const l of b.values()) { let q = g; if (props.length) { q = new THREE.BufferGeometry(); q.setIndex(g.index); for (const k in g.attributes) { const a = g.attributes[k]; if (!a.isInstancedBufferAttribute) { q.setAttribute(k, a); continue; } const s = a.itemSize, c = new Float32Array(l.length * s); l.forEach((i, j) => { for (let z = 0; z < s; z++) c[j * s + z] = a.array[i * s + z]; }); q.setAttribute(k, new THREE.InstancedBufferAttribute(c, s)); } novos.push(q); }
        const n = new THREE.InstancedMesh(q, o.material, l.length); l.forEach((i, j) => { o.getMatrixAt(i, M); n.setMatrixAt(j, M2.multiplyMatrices(o.matrixWorld, M)); if (o.instanceColor) n.setColorAt(j, _cor.fromArray(o.instanceColor.array, i * 3)); }); n.computeBoundingSphere(); n.boundingSphere.radius *= 1.1; n.name = o.name; destino.add(semSombra(n)); novos.push(n); }
      return;
    }
    const p = g.attributes.position, ix = g.index, total = ix ? ix.count : p.count; if (Array.isArray(o.material) || total < 1500) { const n = new THREE.Mesh(g, o.material); n.applyMatrix4(o.matrixWorld); n.name = o.name; destino.add(semSombra(n)); return; }
    const b = new Map(); for (let i = 0; i < total; i += 3) { const a = ix ? ix.getX(i) : i; v.fromBufferAttribute(p, a).applyMatrix4(o.matrixWorld); const k = Math.floor(v.x / lado) + '|' + Math.floor(v.z / lado); let l = b.get(k); if (!l) b.set(k, l = []); l.push(a, ix ? ix.getX(i + 1) : i + 1, ix ? ix.getX(i + 2) : i + 2); }
    for (const l of b.values()) { const q = new THREE.BufferGeometry(), m = new Map(), lista = []; const idx = l.map(i => { let k = m.get(i); if (k == null) { k = lista.length; m.set(i, k); lista.push(i); } return k; });
      for (const k in g.attributes) { const a = g.attributes[k], s = a.itemSize, c = new a.array.constructor(lista.length * s); lista.forEach((i, j) => { for (let z = 0; z < s; z++) c[j * s + z] = a.array[i * s + z]; }); q.setAttribute(k, new THREE.BufferAttribute(c, s, a.normalized)); } q.setIndex(lista.length < 65536 ? new THREE.Uint16BufferAttribute(idx, 1) : new THREE.Uint32BufferAttribute(idx, 1)); q.computeBoundingSphere();
      const n = new THREE.Mesh(q, o.material); n.applyMatrix4(o.matrixWorld); n.name = o.name; destino.add(semSombra(n)); novos.push(q); }
  });
  return novos;
}
const _cor = new THREE.Color();
/* NUM DESENHO SÓ (29/12/2026, sem placa de vídeo; o dono: "mantendo toda essa quantidade de fps"). O concreto (as malhas `junto`) e o público de longe davam umas 230 ordens de desenho por quadro, e cada ordem tem
   um custo fixo, tenha ela 20 triângulos ou 2.000. Aqui os triângulos de todos vão pra um vetor só por tipo de material, divididos em blocos de 10 m (e 8 de altura), e a cada quadro a lista do que desenhar leva só os blocos que a
   câmera vê, do mais perto pro mais longe (o que está atrás nem se pinta). São os mesmos triângulos, a mesma cor e a mesma luz. O público não pula na briga, por isso pode ser parado.
   `Recorte` é um LOD do Three só pra ser avisado da câmera antes de cada desenho. */
/* A COR PRONTA (29/12/2026, o Castelão). A luz do estádio não muda durante a briga, e cada retângulo tem uma cor só. Então a conta inteira (o céu, o sol, o tom e a gama: a mesma do `deProcessador` e do Three) é feita
   aqui uma vez por canto, e de novo só se a luz, a exposição ou o destino do desenho mudar. No quadro sobra a névoa. Metade do tempo do concreto era essa conta repetida em cada ponto da tela */
const PRONTA = { vs: 'attribute vec3 cor; varying vec3 vCor; varying float vLonge;\n#ifdef DUAS\nattribute vec3 corAtras; varying vec3 vAtras;\n#endif\nvoid main() {\n#ifdef DUAS\nvAtras = corAtras;\n#endif\n vec4 mv = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mv; vCor = cor; vLonge = mv.z; }',
  /* (a névoa é em cada ponto: há peça de 100 m, e com a névoa só nos cantos ela saía enevoada até do lado da câmera) */
  fs: 'varying vec3 vCor; varying float vLonge;\n#ifdef DUAS\nvarying vec3 vAtras;\n#endif\n#ifdef USE_FOG\nuniform vec3 fogColor;\n#ifdef FOG_EXP2\nuniform float fogDensity;\n#else\nuniform float fogNear, fogFar;\n#endif\n#endif\nvoid main() { vec3 c = vCor;\n#ifdef DUAS\nif (!gl_FrontFacing) c = vAtras;\n#endif\ngl_FragColor = vec4(c, 1.0);\n#ifdef USE_FOG\n#ifdef FOG_EXP2\nfloat f = 1.0 - exp(-fogDensity * fogDensity * vLonge * vLonge);\n#else\nfloat f = smoothstep(fogNear, fogFar, -vLonge);\n#endif\ngl_FragColor.rgb = mix(c, fogColor, f);\n#endif\n}' };
const materialPronto = mt => new THREE.ShaderMaterial({ vertexShader: PRONTA.vs, fragmentShader: PRONTA.fs, uniforms: THREE.UniformsUtils.clone(THREE.UniformsLib.fog), fog: true, toneMapped: false, defines: mt.side === THREE.DoubleSide ? { DUAS: '' } : {}, side: mt.side, polygonOffset: mt.polygonOffset, polygonOffsetFactor: mt.polygonOffsetFactor, polygonOffsetUnits: mt.polygonOffsetUnits });
/* (`lado` -1: as costas da peça de duas faces, que no jogo assistido recebem a luz do outro lado; o forro do Castelão saía claro) */
function pintarCantos(N, C, cor, exposicao, naTela, cinema, lado = 1) {
  const S = CEU.sh, hc = LUZ.hemiCeu.value, hb = LUZ.hemiChao.value, sc = LUZ.solCor.value, sr = LUZ.solRumo.value, cf = CEU.forca.value, K = ['x', 'y', 'z'], Q = ['r', 'g', 'b'], L = new Map(), ex = exposicao / .6, ap = v => (v * (v + .0245786) - .000090537) / (v * (.983729 * v + .432951) + .238081), g = v => 255 * (v <= 0 ? 0 : v >= 1 ? 1 : v < .0031308 ? v * 12.92 : 1.055 * Math.pow(v, 1 / 2.4) - .055);
  const luz = (nx, ny, nz) => { const m = Math.hypot(nx, ny, nz) || 1, x = nx / m, y = ny / m, z = nz / m, h = y * .5 + .5, s = Math.max(0, x * sr.x + y * sr.y + z * sr.z); return K.map((k, i) => { const q = Q[i], c = S[0][k] * .886227 + S[1][k] * 1.023328 * y + S[2][k] * 1.023328 * z + S[3][k] * 1.023328 * x + S[4][k] * .858086 * x * y + S[5][k] * .858086 * y * z + S[6][k] * (.743125 * z * z - .247708) + S[7][k] * .858086 * x * z + S[8][k] * .429043 * (x * x - y * y); return (hb[q] + (hc[q] - hb[q]) * h + Math.max(0, c) * cf + sc[q] * s) / Math.PI; }); };
  for (let i = 0; i < N.length; i += 3) {
    const k = (N[i] + 128) * 65536 + (N[i + 1] + 128) * 256 + N[i + 2] + 128; let l = L.get(k); if (!l) L.set(k, l = luz(N[i] * lado, N[i + 1] * lado, N[i + 2] * lado));
    let r = (C[i] / 65535) * l[0], v = (C[i + 1] / 65535) * l[1], a = (C[i + 2] / 65535) * l[2];
    if (naTela && !cinema) { r = g(r); v = g(v); a = g(a); } else if (naTela) { r *= ex; v *= ex; a *= ex; const x = ap(.59719 * r + .35458 * v + .04823 * a), y = ap(.076 * r + .90834 * v + .01566 * a), z = ap(.0284 * r + .13383 * v + .83777 * a); r = g(1.60475 * x - .53108 * y - .07367 * z); v = g(-.10208 * x + 1.10813 * y - .00605 * z); a = g(-.00327 * x - .07276 * y + 1.07602 * z); } else { r *= 255; v *= 255; a *= 255; }
    const o = i / 3 * 4; cor[o] = r; cor[o + 1] = v; cor[o + 2] = a;
  }
}
class Recorte extends THREE.LOD {
  constructor() { super(); this.tipos = []; this.quem = null; this.p0 = new THREE.Vector3(1e9, 0, 0); this.r0 = new THREE.Quaternion(); this.q0 = null; this.idade = 0; this.fov = 0; this._p = new THREE.Vector3(); this._r = new THREE.Quaternion(); this._m = new THREE.Matrix4(); this._f = new THREE.Frustum(); }
  por(material, blocos, nv, ni) {
    const P = new Float32Array(nv * 3), N = new Int8Array(nv * 3), C = new Uint16Array(nv * 3); let a = 0; for (const b of blocos) { P.set(b.P, a * 3); N.set(b.N, a * 3); C.set(b.C, a * 3); b.I = Uint32Array.from(b.I, i => i + a); if (b.L) b.L = Uint32Array.from(b.L, i => i + a); a += b.P.length / 3; b.P = b.N = b.C = null; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); const cor = new THREE.BufferAttribute(new Uint8ClampedArray(nv * 4), 4, true); g.setAttribute('cor', cor); const atras = material.side === THREE.DoubleSide ? new THREE.BufferAttribute(new Uint8ClampedArray(nv * 4), 4, true) : null; if (atras) g.setAttribute('corAtras', atras); g.setIndex(new THREE.BufferAttribute(new Uint32Array(ni), 1).setUsage(THREE.DynamicDrawUsage)); g.setDrawRange(0, 0);
    const m = semSombra(new THREE.Mesh(g, material)); m.name = 'junto'; m.frustumCulled = false; m.onBeforeRender = R => { this.R = R; }; this.add(m); this.tipos.push({ m, blocos, N, C, cor, atras }); return g;
  }
  /* o que fica atrás da arquibancada (a fachada, vista de dentro): some se o degrau tapa o alto do bloco em sete pontos, de uma ponta à outra, com meio metro de sobra.
     Só o degrau conta: o que fica no ar (a aba do teto, um pilar) tem fresta embaixo, e por ela se via o céu no lugar da fachada */
  tapado(b, p) {
    const dx = b.x - p.x, dz = b.z - p.z, D = Math.hypot(dx, dz) || 1, px = -dz / D * b.h, pz = dx / D * b.h, passo = 6 / D;
    for (const l of [0, 1, -1, .66, -.66, .33, -.33]) { const x = b.x + px * l, z = b.z + pz * l; let tapa = false; for (let t = passo; t < 1 - b.h / D && !tapa; t += passo) tapa = this.altura(p.x + (x - p.x) * t, p.z + (z - p.z) * t) > p.y + (b.topo - p.y) * t + .5 * this.esc; if (!tapa) return false; } return true;
  }
  luz() {
    const R = this.R, naTela = !R || !R.getRenderTarget(), ex = R ? R.toneMappingExposure : .9, cinema = !!R && R.toneMapping !== THREE.NoToneMapping, c = q => q.r + ',' + q.g + ',' + q.b, k = [naTela, cinema, ex, c(LUZ.hemiCeu.value), c(LUZ.hemiChao.value), c(LUZ.solCor.value), LUZ.solRumo.value.x, LUZ.solRumo.value.y, CEU.forca.value, CEU.sh[0].x, CEU.sh[1].y, CEU.sh[2].z].join('|');
    if (k === this.k) return; this.k = k; for (const t of this.tipos) { pintarCantos(t.N, t.C, t.cor.array, ex, naTela, cinema); t.cor.needsUpdate = true; if (t.atras) { pintarCantos(t.N, t.C, t.atras.array, ex, naTela, cinema, -1); t.atras.needsUpdate = true; } }
  }
  update(cam) {
    this.luz(); cam.getWorldPosition(this._p); cam.getWorldQuaternion(this._r); const l = this.quem;
    /* (cada bloco entra com 4 m de folga: enquanto a câmera anda menos que isso, a lista serve) */
    if (++this.idade < 40 && this.fov === cam.fov * cam.aspect && this._p.distanceTo(this.p0) < 1.5 * this.esc && this._r.angleTo(this.r0) < .02 && (l === this.q0 || (l && this.q0 && Math.hypot(l.x - this.q0.x, l.y - this.q0.y) < 1.5 * this.esc))) return;
    this.idade = 0; this.fov = cam.fov * cam.aspect; this.p0.copy(this._p); this.r0.copy(this._r); this.q0 = l && { x: l.x, y: l.y }; const F = this._f.setFromProjectionMatrix(this._m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)).planes, folga = 4 * this.esc, p = this._p;
    for (const { m, blocos } of this.tipos) {
      const L = []; for (const b of blocos) { if (b.ate && l) { const q = Math.hypot(b.x - l.x, b.z - l.y); if (q >= b.ate || q <= b.de) continue; } let ve = true; for (const f of F) if (f.normal.x * b.x + f.normal.y * b.y + f.normal.z * b.z + f.constant < -b.r - folga) { ve = false; break; } if (ve && !(b.fora && this.tapado(b, p))) { b.d = Math.hypot(b.x - p.x, b.y - p.y, b.z - p.z) - b.r; L.push(b); } }
      L.sort((a, b) => a.d - b.d); const ix = m.geometry.index; let k = 0; for (const b of L) { const I = b.L && b.d > 30 * this.esc ? b.L : b.I; ix.array.set(I, k); k += I.length; }
      m.geometry.setDrawRange(0, k); m.visible = k > 0; if (k) { ix.clearUpdateRanges(); ix.addUpdateRange(0, k); ix.needsUpdate = true; }
    }
  }
}
/* tira do grupo o que pode ir junto e devolve o Recorte; `partes`: [grupo, nome que serve, de quantos a quantos px do líder] */
function numDesenhoSo(partes, esc, E) {
  /* (a beira de fora da arquibancada em cada rumo: o lugar mais longe do meio) */
  const beira = new Float32Array(72), rumo = (x, y) => ((Math.atan2(y - H / 2, x - W / 2) / Math.PI * 36 + 72) | 0) % 72, raio = (x, y) => Math.hypot(x - W / 2, y - H / 2); for (let i = 0; i < E.lugares.length; i += 4) { const a = rumo(E.lugares[i], E.lugares[i + 1]); beira[a] = Math.max(beira[a], raio(E.lugares[i], E.lugares[i + 1])); }
  const fora = (x, y) => { const b = beira[rumo(x, y)]; return b > 0 && raio(x, y) > b + 3 * esc; };
  const T = new Map(), tirar = [], v = new THREE.Vector3(), M = new THREE.Matrix4(), nm = new THREE.Matrix3(), c = new THREE.Color();
  /* A FIGURA DE LONGE (29/12/2026, o Castelão): a mais de 30 m da câmera a pessoa do público tem poucos pontos na tela; o tronco vira de quatro lados e a cabeça, uma caixa. As pernas e os braços ficam */
  const LONGE = { CylinderGeometry: new THREE.CylinderGeometry(.21, .17, .64, 4).rotateY(Math.PI / 4).scale(.95, 1, 1.35).translate(0, 1.08, 0), SphereGeometry: new THREE.BoxGeometry(.22, .29, .22).translate(0, 1.55, 0) };
  for (const { grupo, serve, celula, de, ate } of partes) { grupo.updateMatrixWorld(true); grupo.traverse(o => {
    if (!o.isMesh || !serve(o)) return; const mt = o.material, k0 = mt.side + '|' + (mt.polygonOffset ? mt.polygonOffsetFactor + '/' + mt.polygonOffsetUnits : 0); let t = T.get(k0); if (!t) T.set(k0, t = { mt: null, B: new Map() }); if (!t.mt || mt.vertexColors) t.mt = mt; tirar.push(o); const longe = o.isInstancedMesh && LONGE[o.geometry.type];
    for (let n = 0; n < (o.isInstancedMesh ? o.count : 1); n++) {
      M.copy(o.matrixWorld); if (o.isInstancedMesh) { o.getMatrixAt(n, M); M.premultiply(o.matrixWorld); c.fromArray(o.instanceColor.array, n * 3); } nm.getNormalMatrix(M); const cel = o.isInstancedMesh && Math.floor(M.elements[12] / celula) + '|' + Math.floor(M.elements[14] / celula) + '|p';
      for (const [g, lista] of longe ? [[o.geometry, 'I'], [longe, 'L']] : [[o.geometry, o.isInstancedMesh ? 'IL' : 'I']]) { const p = g.attributes.position, no = g.attributes.normal, cr = mt.vertexColors && g.attributes.color, ix = g.index, total = ix ? ix.count : p.count; for (let i = 0; i < total; i += 3) {
        /* (do público, que está a mais de 21 m, não entram o fundo do tronco e da cabeça nem as tampas das pernas: ninguém vê) */
        if (o.isInstancedMesh) { const y = (no.getY(ix ? ix.getX(i) : i) + no.getY(ix ? ix.getX(i + 1) : i + 1) + no.getY(ix ? ix.getX(i + 2) : i + 2)) / 3; if (y < -.7 || (y > .9 && g === o.geometry && g.type === 'BoxGeometry')) continue; }
        const V = []; for (let z = 0; z < 3; z++) { const a = ix ? ix.getX(i + z) : i + z; v.fromBufferAttribute(p, a).applyMatrix4(M); const q = [v.x, v.y, v.z]; v.fromBufferAttribute(no, a).applyMatrix3(nm).normalize(); q.push(Math.round(v.x * 127), Math.round(v.y * 127), Math.round(v.z * 127)); const w = cr ? [cr.getX(a), cr.getY(a), cr.getZ(a)] : null, u = o.isInstancedMesh ? c : mt.color; q.push(Math.round(65535 * Math.min(1, u.r * (w ? w[0] : 1))), Math.round(65535 * Math.min(1, u.g * (w ? w[1] : 1))), Math.round(65535 * Math.min(1, u.b * (w ? w[2] : 1)))); V.push(q); }
        const ch = cel || Math.floor(V[0][0] / celula) + '|' + Math.floor(V[0][2] / celula) + '|' + Math.floor((V[0][1] + V[1][1] + V[2][1]) / 3 / (8 * esc)); let b = t.B.get(ch); if (!b) t.B.set(ch, b = { P: [], N: [], C: [], I: [], L: cel ? [] : null, ult: [], n: 0, de: de || 0, ate: ate || 0 });
        /* (o canto repetido entra uma vez: as duas metades de um retângulo dividem dois) */
        for (const q of V) { let k = -1; for (const [j, r] of b.ult) { let igual = true; for (let z = 0; z < 9 && igual; z++) igual = r[z] === q[z]; if (igual) { k = j; break; } } if (k < 0) { k = b.n++; b.P.push(q[0], q[1], q[2]); b.N.push(q[3], q[4], q[5]); b.C.push(q[6], q[7], q[8]); b.ult.push([k, q]); if (b.ult.length > 12) b.ult.shift(); } for (const z of lista) b[z].push(k); }
      } } } }); }
  const R = new Recorte(), geos = []; R.esc = esc; R.altura = (x, z) => x < 0 || z < 0 || x >= W || z >= H ? -99 : E.degrau(x, z); R.name = 'num desenho só';
  for (const { mt, B } of T.values()) { const L = [...B.values()]; let nv = 0, ni = 0; for (const b of L) { const m = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9]; for (let i = 0; i < b.P.length; i += 3) for (let z = 0; z < 3; z++) { m[z] = Math.min(m[z], b.P[i + z]); m[z + 3] = Math.max(m[z + 3], b.P[i + z]); } b.x = (m[0] + m[3]) / 2; b.y = (m[1] + m[4]) / 2; b.z = (m[2] + m[5]) / 2; b.r = Math.hypot(m[3] - m[0], m[4] - m[1], m[5] - m[2]) / 2; b.h = Math.hypot(m[3] - m[0], m[5] - m[2]) / 2; b.topo = m[4]; b.fora = !b.ate && fora(b.x, b.z); b.ult = null; nv += b.n; ni += b.I.length; } const n = materialPronto(mt); geos.push(n, R.por(n, L, nv, ni)); }
  for (const k in LONGE) LONGE[k].dispose(); for (const o of tirar) { o.removeFromParent(); if (o.isInstancedMesh) o.dispose(); } return { recorte: R, novos: geos };
}
async function cenarioDaBriga(D, j) {
  const id = String(D.id), LP = TO.dados.estadiosLowPoly[id] || TO.dados.estadiosLowPoly[id.split('@')[0]], esc = LP.escala, E = await palco.pegar(id), grupo = new THREE.Group(); let novos = emBlocos(E.grupo, 20 * esc, grupo);
  /* o público do lance continua lá, mas abre a roda: ninguém a menos de 9 m de quem está no setor */
  const E0 = TO.estado && TO.estado.E, cores = l => { const b = Object.entries(j && j.setores || {}).find(([s, q]) => q && s.startsWith(l)), o = b && (TO.mundo.torcida(b[1].nossa ? E0.torcida.id : b[1].id) || b[1]), c = o ? TO.mundo.coresDaTorcida(o) || {} : {}, q = o && TO.mundo.time && TO.mundo.time(o.clubeId); return [...((q && q.cores) || []).slice(0, 2), c.cor, c.cor2].filter(Boolean).concat(b ? [] : ['#d8d8d4']); };
  const perto = (j ? j.discos : []).filter((d, i) => i % 3 === 0), roda = 9 * esc, celas = new Set(); for (const d of perto) for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) celas.add((Math.floor(d.x / roda) + a) + '|' + (Math.floor(d.y / roda) + b));
  const L = []; for (let i = 0; i < E.lugares.length; i += 4) if (!celas.has(Math.floor(E.lugares[i] / roda) + '|' + Math.floor(E.lugares[i + 1] / roda))) L.push(E.lugares[i], E.lugares[i + 1], E.lugares[i + 2], E.lugares[i + 3]);
  const pub = fazerPublico({ lugares: L }, { discos: [], setores: {} }, D, esc, { casa: 'mandante', time: cores('mandante'), fora: cores('visitante') }, null, PROC ? 2600 : 0), g2 = new THREE.Group(); novos = novos.concat(emBlocos(pub.g, 11 * esc, g2)); grupo.add(g2);
  let recorte = null; if (PROC) { const q = numDesenhoSo([{ grupo, serve: o => o.name === 'junto' && !o.isInstancedMesh, celula: 10 * esc }, { grupo: g2, serve: o => o.isInstancedMesh && !o.name && !!o.instanceColor && !!o.geometry.attributes.normal, celula: 11 * esc, de: 21 * esc, ate: 48 * esc }], esc, E); recorte = q.recorte; novos = novos.concat(q.novos); grupo.add(recorte); grupo.updateMatrixWorld(true); grupo.traverse(o => { o.matrixAutoUpdate = false; }); grupo.matrixAutoUpdate = true; }
  /* (sem placa: a luz calculada no canto da malha, como nas outras cenas da briga; a do jogo assistido passa por cada lâmpada em cada ponto da tela) */
  if (PROC) { const T = new Map(); grupo.traverse(o => { if (!o.isMesh || Array.isArray(o.material) || o.material.isShaderMaterial) return; let n = T.get(o.material); if (!n) { n = deProcessador(o.material, 'exato'); if (n.map) { n.map.anisotropy = 1; } T.set(o.material, n); novos.push(n); } o.material = n; }); }
  /* as faixas da cena, na parede do alambrado */
  const panos = []; for (const f of (j && j.faixas) || []) for (const q of [f, ...(f.linha || [])]) if (q.img && q.img.width && f.dir) { try { const m = fazerFaixa(E, esc, Object.assign({}, { dir: f.dir }, q)); m.dona = f; m.img = q.img; m.versao = q.img.versao; m.traverse(semSombra); panos.push(m); grupo.add(m); } catch (e) { console.warn('faixa na briga:', e); } }
  let conta = 0; const miudos = []; for (const [g, a] of [[grupo, PROC ? 13 : 90], [g2, PROC ? 48 : 160]]) g.traverse(o => { if (o.isInstancedMesh && (g !== grupo || o.parent === grupo)) { o._ate = a * esc; o._de = g === g2 ? 21 * esc : 0; miudos.push(o); } });
  const media = (x, y) => { let s = 0; for (const [a, b] of [[0, 0], [4, 0], [-4, 0], [0, 4], [0, -4]]) s += E.pe(x + a, y + b); return s / 5; };
  /* (a câmera começa do lado do campo: atrás de quem está na arquibancada só tem degrau subindo e o muro dos fundos) */
  const doCampo = l => { const F = (D.faixas || {})[l && l.spawn] || Object.values(D.faixas || {})[0]; return F && F.dir ? Math.atan2(F.dir[0], F.dir[1]) : null; };
  return { grupo, doCampo, chaoDaGrade: E.chaoDaGrade, alturaEm: (x, y) => E.altura(x, y), pisoEm: media, postes: [], acesas: [], estadio: true,
    ondas() {
      /* (o que é miúdo e está longe de quem a câmera segue não se desenha: a cadeira, o corrimão e o público) */
      const J0 = TO.diaJogo && TO.diaJogo.J; if (J0 && (++conta % 5 === 1)) { const l = J0.discos.find(d => d.lider && d.vivo) || J0.discos[0]; if (l && recorte) recorte.quem = l; if (l) for (const o of miudos) { const c = o.boundingSphere.center; const q = Math.hypot(c.x - l.x, c.z - l.y); o.visible = q < o._ate && q > o._de; } }
      for (const m of panos) { m.visible = m.dona.estado === 'exposta'; if (m.img.versao !== m.versao) { m.versao = m.img.versao; m.material.map.needsUpdate = true; } } },
    liberar() { for (const o of novos) o.dispose(); pub.fim(); for (const m of panos) { m.geometry.dispose(); m.material.map.dispose(); m.material.dispose(); } } };
}

/* =========================================================
   O PALCO
   ========================================================= */
function criarPalco(B) {
  const cena = new THREE.Scene(), cam = new THREE.PerspectiveCamera(46, 1, 3, 4200), hemi = new THREE.HemisphereLight('#dbe6f2', '#6f6a58', 1.5), sol = new THREE.DirectionalLight('#fff3df', 2.3); sol.position.set(-.5, .9, .45); cena.add(hemi, sol, sol.target);
  let montado = false, renderer = null, tela = null, cv = null, E = null, esc = 9, quem = null, publico = null, piro = null, festas = null, festasDe = 0, faixas = null, pronto = null, idAtual = null, t = 0, ant = 0, modo = 'campo', festaAte = 0, golVisto = 0, giro = 0, sobe = 0, perto = 1, pega = null, noite = false, erro = null;
  /* ---------- SEM PLACA DE VÍDEO: O FUNDO GUARDADO ----------
     O dono joga num PC sem placa. Aqui a câmera fica parada quase o tempo todo, então o estádio, as faixas e o público de fundo (a camada 1) são desenhados uma vez, com 1,5 vez a nitidez, e guardados com a
     profundidade. A cada quadro entram o fundo pronto e só o que se mexe: os bonecos, os que pulam, o fogo e a fumaça (esta num quadro de um terço do tamanho, que ela é macia). Enquanto a câmera anda, o fundo é
     refeito ralo, sem as cadeiras; parou, sai o inteiro. */
  const FD = PROC ? (() => {
    /* A TELA É SEMPRE A DE VERDADE (dono, 28/12/2026: "tente deixar sem esse ruído"): o Chrome do Windows sem placa estica a tela pequena repetindo o ponto, e o estádio saía em blocos. O fundo, que só custa
       quando a câmera anda, é desenhado com o dobro dos pontos e encolhido (a torcida de longe para de cintilar). Quando falta fôlego, só o que se mexe sai menor (`nitidez`), num quadro à parte que se estica liso por cima. */
    const nitidez = () => Math.min(1, [1, .85, .62][nivel] / renderer.getPixelRatio()); let Mv = null; let DIV = 3, pior = 0; const cam2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quadro = (fs, u, o) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }', fragmentShader: 'varying vec2 vUv;\n' + fs, toneMapped: false, ...o })); m.frustumCulled = false; const s = new THREE.Scene(); s.add(m); s.u = u; return s; };
    const SR = 'vec3 sr(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }\n';
    const copia = quadro(SR + 'uniform sampler2D t; void main(){ gl_FragColor = vec4(sr(texture2D(t, vUv).rgb), 1.0); }', { t: { value: null } }, { depthTest: false, depthWrite: false }), poe = quadro('uniform sampler2D t; uniform sampler2D p; void main(){ gl_FragColor = texture2D(t, vUv); gl_FragDepth = texture2D(p, vUv).r; }', { t: { value: null }, p: { value: null } }, { depthFunc: THREE.AlwaysDepth });
    const fum = quadro(SR + 'uniform sampler2D t; void main(){ vec4 c = texture2D(t, vUv); if (c.a < .004) discard; gl_FragColor = vec4(sr(c.rgb / c.a) * c.a, c.a); }', { t: { value: null } }, { depthTest: false, depthWrite: false, transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor });
    let A = null, Ar = null, B2 = null, Cn = null, Cp = null, C = null, w = 0, h = 0, feito = null, cheio = false, parado = 0; const chave = new THREE.Matrix4(), k0 = new THREE.Matrix4(), preto = new THREE.Color(0);
    const F = { tempos: {}, piorar() { pior++; w = 0; if (publico && publico.vivos) publico.vivos.count = publico.nv >> pior; }, volta() { if (!pior) return; pior = 0; w = 0; if (publico && publico.vivos) publico.vivos.count = publico.nv; }, sujo() { feito = null; },
      desenhar(dt) {
        const s = renderer.getDrawingBufferSize(new THREE.Vector2()); if (s.x !== w || s.y !== h) { for (const t of [A, Ar, B2, Cn, Cp, Mv]) if (t) t.dispose(); Mv = null; w = s.x; h = s.y; DIV = (w > 1100 ? 3 : w > 700 ? 2.5 : 2) + pior; const FINO = Math.max(1, Math.min(2, 3000 / w)); const alvoDe = k => new THREE.WebGLRenderTarget(w * k | 0, h * k | 0, { type: THREE.HalfFloatType, depthTexture: new THREE.DepthTexture(w * k | 0, h * k | 0, THREE.UnsignedIntType) }); A = alvoDe(FINO); Ar = alvoDe(.5); B2 = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false }); const fumDe = k => new THREE.WebGLRenderTarget(Math.ceil(w / DIV / k), Math.ceil(h / DIV / k), { depthBuffer: false }); Cn = fumDe(1); Cp = fumDe(1.9); feito = null; poe.u.t.value = B2.texture; }
        cam.updateMatrixWorld(); chave.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse); const mudou = !feito || chave.elements.some((v, i) => Math.abs(v - k0.elements[i]) > 1e-5 * (1 + Math.abs(v))); parado = mudou ? 0 : parado + dt;
        if (mudou || (!cheio && parado > .25)) { const ini = performance.now(), ralo = feito && mudou && !corteLimpo; corteLimpo = false; k0.copy(chave); feito = true; cheio = !ralo; if (ralo && publico) publico.fundo(.08); E.cadeiras(!ralo); cam.layers.set(1); const AL = ralo ? Ar : A; copia.u.t.value = AL.texture; poe.u.p.value = AL.depthTexture; renderer.setRenderTarget(AL); renderer.autoClear = true; renderer.render(cena, cam); renderer.setRenderTarget(B2); renderer.render(copia, cam2); renderer.setRenderTarget(null); if (ralo && publico) publico.fundo(1); E.cadeiras(true); F.tempos[ralo ? 'ralo' : 'fundo'] = Math.round(performance.now() - ini); }
        const M2 = piro && piro.P.malhaFumaca, tem = M2 && M2.visible && M2.geometry.instanceCount > 0, fundo = cena.background; cena.background = null; renderer.autoClear = false;
        /* (girando, o fundo já custa: a fumaça sai menor) */
        C = mudou ? Cp : Cn; fum.u.t.value = C.texture;
        if (tem) { const u = M2.material.uniforms; u.prof.value = poe.u.p.value; u.tela.value.set(C.width, C.height, 1); M2.material.depthTest = false; M2.layers.set(2); cam.layers.set(2); renderer.setRenderTarget(C); renderer.setClearColor(preto, 0); renderer.clear(); renderer.render(cena, cam); renderer.setRenderTarget(null); }
        const nz = nitidez(), mw = Math.ceil(w * nz), mh = Math.ceil(h * nz);
        if (nz < .999) {
          if (!Mv || Mv.width !== mw || Mv.height !== mh) { if (Mv) Mv.dispose(); Mv = new THREE.WebGLRenderTarget(mw, mh, { type: THREE.HalfFloatType }); }
          /* (o fundo entra só com a profundidade: quem está atrás da mureta continua atrás) */
          renderer.setRenderTarget(Mv); renderer.setClearColor(preto, 0); renderer.clear(); poe.children[0].material.colorWrite = false; renderer.render(poe, cam2); poe.children[0].material.colorWrite = true; cam.layers.set(0); renderer.render(cena, cam);
          renderer.setRenderTarget(null); renderer.clear(); renderer.render(poe, cam2); const longe = modo === 'torcida' && !foco.deFrente, cola = q => { fum.u.t.value = q.texture; renderer.render(fum, cam2); };
          if (tem && longe) cola(C); cola(Mv); if (tem && !longe) cola(C); renderer.autoClear = true; cena.background = fundo; return;
        }
        renderer.clear(); renderer.render(poe, cam2); cam.layers.set(0); const atras = modo === 'torcida' && !foco.deFrente; if (tem && atras) renderer.render(fum, cam2); renderer.render(cena, cam); if (tem && !atras) renderer.render(fum, cam2); renderer.autoClear = true; cena.background = fundo;
      } };
    return F; })() : null;
  let corteLimpo = false, aviso = null; if (PROC) for (const l of [hemi, sol]) { l.layers.enable(1); l.layers.enable(2); }
  const alvo = new THREE.Vector3(), olho = new THREE.Vector3(), alvoQ = new THREE.Vector3(), olhoQ = new THREE.Vector3(); let corta = true, foco = null;
  const PB = { x: 0, y: 0, z: 0 }; let bonecos = null;
  const J = () => (window.TO && TO.diaJogo && TO.diaJogo.J) || null, D = () => TO.diaJogo.arredores && TO.diaJogo.arredores.D;
  const entrar = () => { bonecos = B.entrarEm(cena, { escala: esc * 1.75 / 27.7, pos: (x, y) => { PB.x = x; PB.y = E ? E.pe(x, y) : 0; PB.z = y; return PB; }, chaoDaGrade: () => E && E.chaoDaGrade, rumo: d => d.rumo, camera: cam, alturaTela: () => (tela && tela.clientHeight) || innerHeight }); };

  function luz(j) {
    const l = luzDoJogo(j && j.horaIni); noite = l.noite; vestirDeLuz(l, cena, hemi, sol, esc);
  }
  let times = null;
  function limparJogo() { animo = null; if (times) times.fim(); times = null; vivosPanos = []; if (leves) leves.G.fim(); leves = null; if (publico) publico.fim(); if (piro) piro.fim(); if (festas) festas.fim(); festas = null; if (faixas) { faixas.removeFromParent(); faixas.traverse(o => { if (o.isMesh) { o.geometry.dispose(); if (o.material.map) { o.material.map.dispose(); o.material.dispose(); } } }); } publico = piro = faixas = null; quem = null; }
  /* de quem é o jogo: o setor da nossa torcida, o ponto do alambrado no meio dela e o rumo do campo */
  function preparar(j) {
    limparJogo(); quem = j; luz(j); const d = D(), meu = Object.entries(j.setores || {}).find(([, b]) => b && b.nossa), F = d.faixas[meu ? meu[0] : 'mandante1'], nossos = j.discos.filter(q => q.nossaTorcida || (meu && q.spawn === meu[0]));
    const L = Math.hypot(...F.dir) || 1, fd = F.dir.map(v => v / L), [bx, by] = F.de && F.ate ? [(F.de[0] + F.ate[0]) / 2, (F.de[1] + F.ate[1]) / 2] : [F.x, F.y], G5 = [0, -9, 9, -18, 18, -27, 27].map(q => [bx - fd[1] * q * esc, by + fd[0] * q * esc, fd]), larg = F.de && F.ate ? Math.hypot(F.ate[0] - F.de[0], F.ate[1] - F.de[1]) : 40 * esc, p = paredes(E, esc, G5)[0], m = nossos.length ? [nossos.reduce((s, q) => s + q.x, 0) / nossos.length, nossos.reduce((s, q) => s + q.y, 0) / nossos.length] : [F.x - F.dir[0] * 60, F.y - F.dir[1] * 60]; foco = { p, larg, dir: fd, meio: m, alt: E.altura(m[0], m[1]) }; foco.junto = lugarJunto();
    const cor = o => { const c = TO.mundo.coresDaTorcida(o) || {}; return [c.cor, c.cor2, c.cor3].filter(Boolean); }, bs = Object.entries(j.setores || {}).filter(([, b]) => b), time = id => { const q = TO.mundo.time && TO.mundo.time(id); return q && (q.cores || []).slice(0, 2); };
    const lado = l => { const b = bs.find(([s]) => s.startsWith(l)); if (!b) return ['#d8d8d4']; const o = TO.mundo.torcida(b[1].nossa ? TO.estado.E.torcida.id : b[1].id) || b[1], q = time(o.clubeId); return q && q.length ? [q[0], q[0], ...q, ...cor(o)] : cor(o); };
    publico = fazerPublico(E, j, d, esc, { meio: foco.meio, casa: 'mandante', time: lado('mandante'), fora: lado('visitante') }, foco.junto[0]); cena.add(publico.g); fazerTorcida(j); if (nivel && !FD) aliviar(); if (FD) FD.sujo();
    faixas = new THREE.Group(); cena.add(faixas); for (const f of j.faixas || []) for (const q of [f, ...(f.linha || [])]) if (q.img && q.img.width) { let m; if (q.tipo === 'bandeira' && q === f) { const L2 = Math.hypot(...f.dir) || 1, d2 = f.dir.map(v => v / L2), p2 = paredes(E, esc, [-8, -4, 0, 4, 8].map(k => [f.x - d2[1] * k * .3 * esc, f.y + d2[0] * k * .3 * esc, d2]), true)[2], b = bandeiraNoBambu({ img: q.img, lado: 2.1 * esc, base: [p2.x + d2[0] * .2 * esc, p2.alt - .3 * esc, p2.y + d2[1] * .2 * esc], d: d2, l: [d2[1], -d2[0]], esc, chave: f.torcidaId }); m = b.g; vivosPanos.push(b); }
        else { m = fazerFaixa(E, esc, Object.assign({}, { dir: f.dir }, q)); if (PROC) m.traverse(o => o.layers.set(1)); }
        m.dona = f; m.img = q.img; m.versao = q.img.versao; faixas.add(m); }
    panosDe = t; abrirTomadas(j, d); reposar();
    /* a pirotecnia no pé da arquibancada: 1,3 m da parede; a fumaça sobe rente a ela e o vento leva pro lado */
    piro = pirotecniaDoJogo(cena, j, d, { M: esc, dentro: true, leve: PROC, luz: noite ? { ceu: '#59616c', sol: '#8b8780', acesa: 1 } : { ceu: '#97a3b1', sol: '#fff0d8', acesa: .5 }, lugar: (x, y, dir) => { const g = [0, -3, 3, -6, 6, -9, 9].map(q => [x - dir[1] * q * esc, y + dir[0] * q * esc, dir]), q = paredes(E, esc, g)[0]; return [q.x + dir[0] * 1.3 * esc, .05 * esc, q.y + dir[1] * 1.3 * esc]; } });
    if (j.festa && Object.values(j.festa.janelas || {}).some(Boolean) || (j.festa && j.festa.temPapel)) { festas = criarFestas({ E, esc, foco, F: j.festa, leve: PROC }); festasDe = t; cena.add(festas.g); if (FD) FD.sujo(); }
    /* os dois times (jogadores3d.js): entram antes do apito; a cena que volta com a bola rolando já os acha no lugar */
    festasDe = t; const T2 = j.timesDoJogo; if (T2) try { const c = id => { const q = TO.mundo.time && TO.mundo.time(id); return q && q.cores; }; times = criarJogadores({ esc, centro: [W / 2, H / 2], campo: E.ficha.campo || {}, p: [foco.p.x, foco.p.y], dir: foco.dir, nosso: T2.somosCasa ? 0 : 1, cores: [c(T2.casa), c(T2.fora)], entrada: !!j.entrada }); cena.add(times.g); } catch (e) { console.warn('os times:', e); }
    golVisto = (j.golPiro || {}).n || 0; festaAte = t + Math.max(8, (j.entrada && j.entrada.dura) || 0) + 6; corta = true; if (bonecos) bonecos.limpar();
  }
  /* JUNTO DA TORCIDA: por trás dela, olhando o campo, do ponto mais alto de onde nada tapa a vista; se o anel de cima fecha tudo, de frente e de lado, perto dela */
  const _rc = new THREE.Raycaster();
  function lugarJunto() {
    const { meio, dir, alt } = foco, l = [-dir[1], dir[0]], V = (a, b, h) => new THREE.Vector3(meio[0] + (dir[0] * a + l[0] * b) * esc, alt + h * esc, meio[1] + (dir[1] * a + l[1] * b) * esc), malhas = []; E.grupo.traverse(o => { if (o.isMesh && o.visible && !o.isInstancedMesh) malhas.push(o); });
    const livre = (a, b) => { const d = b.clone().sub(a), n = d.length(); _rc.set(a, d.normalize()); _rc.near = 0; _rc.far = n * .96; return !_rc.intersectObjects(malhas, false).length; }, gente = quem.discos.filter(d => !d.sumiu), acima = p => p.y > E.altura(p.x, p.z) + 1.3 * esc && !gente.some(d => Math.hypot(d.x - p.x, d.y - p.z, E.altura(d.x, d.y) + 1.4 * esc - p.y) < 5 * esc);
    /* DE FRENTE PRA ELA, de perto, em cima do alambrado: sem placa (por trás a fumaça enche a tela e trava) e com mosaico, bandeirão ou trapos (por trás a câmera fica no meio do pano) */
    const F = quem.festa, arte = F && F.janelas && Object.values(F.janelas).some(Boolean);
    if (PROC || arte) { const dm = Math.hypot(meio[0] - foco.p.x, meio[1] - foco.p.y) / esc, a = Math.max(9, Math.min(17, dm - 1)) + (arte ? 5 : 0); for (const [b, h] of [[6, 6], [-6, 6], [0, 7], [9, 8], [-9, 8], [0, 10]]) { const p = V(a, b, h); if (acima(p) && livre(p, V(0, 0, 1.7))) { foco.deFrente = true; return [p, V(-2, 0, 1.2)]; } } }
    const campo = V(34, 0, 0); campo.y = 2 * esc; for (const [s, h] of [[17, 11.4], [14, 9.4], [11, 7.6]]) { const p = V(-s, 0, h); if (acima(p) && livre(p, V(0, 0, 1.7)) && livre(p, campo)) return [p, campo.lerp(V(0, 0, 0), .15)]; }
    /* (de lado, no próprio degrau: a fumaça sobe na frente e não tapa) */
    for (const [a, b, h] of [[0, 17, 4.5], [0, -17, 4.5], [-3, 13, 4], [-3, -13, 4], [2, 24, 6], [2, -24, 6]]) { const p = V(a, b, h); if (acima(p) && livre(p, V(0, 0, 1.7))) return [p, V(1.5, 0, .6)]; }
    for (const [a, b, h] of [[13, 11, 3.5], [13, -11, 3.5], [17, 8, 5], [17, -8, 5]]) { const p = V(a, b, h); if (acima(p) && livre(p, V(0, 0, 1.7))) return [p, V(0, 0, 1)]; } return [V(20, 6, 6), V(0, 0, 1)];
  }
  /* O ÂNIMO DA TORCIDA: no gol, quem fez levanta, pula e abraça uns segundos, e quem levou para, põe a mão na cabeça ou cruza o braço; depois cada um volta ao seu jeito */
  /* A TORCIDA SEM PLACA: a bateria, o puxador, os bandeirões e os mais perto da câmera são os bonecos de verdade; quem só canta é gente leve, todo mundo num desenho só */
  let leves = null;
  const poseDe = d => { const u = Math.random(), g = d.gestoForcado; if (g) return ({ pula: 'pula', festa: 'festa', soco: 'soco', braco: 'braco', escuta: 'cruzado' })[g] || 'parado'; if (d.sentado) return 'sentado'; if (d.jeito === 'sede') return u < .6 ? 'conversa' : u < .85 ? 'cruzado' : 'parado'; if (d.jeito === 'fila') return u < .4 ? 'celular' : u < .7 ? 'cruzado' : 'parado'; return u < .24 ? 'palma' : u < .46 ? 'braco' : u < .62 ? 'festa' : u < .78 ? 'pula' : u < .9 ? 'soco' : 'peito'; };
  const ritmoDe = d => d.gestoParam || { ritmo: 4.7 + (d._leve % 7) * .26, fase: (d._leve * 1.7) % 6.28 };
  function fazerTorcida(j) {
    if (!PROC) return; const L = j.discos.filter(d => d.papel === 'canta' && !d.lider && d.vivo), G = criarGente(L.length), T = {}, PELE = ['#8d5a3b', '#6b4229', '#c58c65', '#e0ac84', '#4c2f1f', '#a87350'], CAB = ['#15110f', '#2a1c14', '#0d0d0f', '#4a3322', '#1b1b1d'];
    const doSetor = s => T[s] || (T[s] = (() => { const b = (j.setores || {})[s] || {}, o = TO.mundo.torcida(b.nossa ? TO.estado.E.torcida.id : b.id) || b, c = TO.mundo.coresDaTorcida(o) || {}, a = c.cor || '#c22', e = c.cor2 || '#f4f4f4', q = c.cor3 || e; return [[a, e], [a, e], [a, q], [e, a], [q, a], [a, a]]; })());
    L.forEach((d, i) => { d._leve = i; const c = doSetor(d.spawn), k = c[Math.floor(hash(i, 51) * c.length)], z = ritmoDe(d); G.por(i, { x: d.x, y: E.altura(d.x, d.y), z: d.y, metro: esc, altura: .92 + hash(i, 52) * .16, rumo: d.rumoPapel || 0, pose: poseDe(d), ritmo: z.ritmo, fase: z.fase, camisa: hash(i, 53) < .1 ? PELE[i % 6] : k[0], faixa: k[1], calca: hash(i, 54) < .5 ? k[1] : hash(i, 55) < .5 ? '#1c1f26' : k[0], pele: PELE[Math.floor(hash(i, 56) * 6)], cabelo: hash(i, 57) < .3 ? k[0] : CAB[Math.floor(hash(i, 58) * 5)] }); }); G.pronto(); cena.add(G.malha); leves = { G, L, muda: 0, de: null, vistos: null };
  }
  const reposar = () => { if (leves) leves.L.forEach((d, i) => { const z = ritmoDe(d); leves.G.pose(i, poseDe(d), z.ritmo, z.fase); }); };
  /* quem os bonecos de verdade desenham agora: todo mundo que não é leve, e os 12 mais perto da câmera na vista de junto */
  function deVerdade(j) {
    if (!leves) return j.discos; const ch = modo === 'torcida' ? 'perto' : 'longe'; if (leves.de !== ch || leves.n !== j.discos.length) { leves.de = ch; leves.n = j.discos.length; const o = foco.junto[0], p = ch === 'perto' ? leves.L.map((d, i) => [Math.hypot(d.x - o.x, d.y - o.z), i]).sort((a, b) => a[0] - b[0]).slice(0, 12).map(q => q[1]) : [], S = new Set(p.map(i => leves.L[i])), l = new Set(leves.L); leves.vistos = j.discos.filter(d => !l.has(d) || S.has(d));
      const M = new THREE.Matrix4(), Z = new THREE.Matrix4().makeScale(0, 0, 0); leves.L.forEach((d, i) => { if (S.has(d)) { if (!d._m0) { leves.G.malha.getMatrixAt(i, M); d._m0 = M.clone(); } leves.G.malha.setMatrixAt(i, Z); } else if (d._m0) { leves.G.malha.setMatrixAt(i, d._m0); d._m0 = null; } }); leves.G.malha.instanceMatrix.needsUpdate = true; }
    return leves.vistos;
  }
  /* A TOMADA NA MÃO DA GALERA: cada torcida que guarda pano dos outros abre um, de cabeça pra baixo, na frente dela. Se o dono do pano está no estádio, é o dele; senão, o mais novo que ela tem. Quem está embaixo segura, quem está em volta provoca */
  let vivosPanos = [], panosDe = 0;
  function abrirTomadas(j, D0) {
    const PAT = TO.patrimonio, E0 = TO.estado && TO.estado.E; if (!PAT || !E0 || !j.assistir) return; const b = Object.entries(j.setores || {}).filter(([, q]) => q), idDe = q => q.nossa ? E0.torcida.id : q.id, aqui = b.map(([, q]) => idDe(q)), feitas = new Set();
    for (const [sid, q] of b) {
      const id = idDe(q); if (!id || feitas.has(id)) continue; feitas.add(id); const ia = q.nossa ? null : PAT.faixasIA(E0, id), L = q.nossa ? [...PAT.faixasDe(E0).tomadas.map(x => ['faixa', x]), ...PAT.bandeirasDe(E0).tomadas.map(x => ['bandeira', x])] : ia ? [...(ia.faixasTomadas || []).map(x => ['faixa', x]), ...(ia.bandeirasTomadas || []).map(x => ['bandeira', x])] : []; if (!L.length) continue;
      const pr = L.filter(([, x]) => x.de !== id && aqui.includes(x.de)), [tipo, x] = pr.length ? pr[pr.length - 1] : L[L.length - 1], o = x.de === E0.torcida.id ? E0.torcida : TO.mundo.torcida(x.de) || { id: x.de, nome: x.nome }, img = PAT.imagemDaFaixaObj(o, tipo, x.variante || 0), gente = j.discos.filter(d => d.spawn === sid && d.vivo), F = D0.faixas[sid]; if (!img || !img.width || gente.length < 6 || !F) continue;
      const n = Math.hypot(...F.dir) || 1, d = F.dir.map(v => v / n), l = [d[1], -d[0]], cx = gente.reduce((s, g) => s + g.x, 0) / gente.length, cy = gente.reduce((s, g) => s + g.y, 0) / gente.length, alt = (tipo === 'bandeira' ? 2.5 : 1.5) * esc, larg = Math.min(tipo === 'bandeira' ? 2.5 * esc : 10 * esc, alt * img.width / img.height), prof = g => (g.x - cx) * d[0] + (g.y - cy) * d[1], lat = g => (g.x - cx) * l[0] + (g.y - cy) * l[1];
      const frente = gente.map(prof).sort((a, b) => a - b), av = Math.max(1.2 * esc, frente[Math.floor(frente.length * .62)]), x0 = cx + d[0] * av, y0 = cy + d[1] * av, p = panoTomado({ img, larg, alt, centro: [x0, E.altura(x0 - d[0] * .6 * esc, y0 - d[1] * .6 * esc) + 1.85 * esc, y0], d, l, esc, chave: id + x.de }); p.g.dona = { estado: 'exposta', solta: true }; p.g.img = img; p.g.versao = img.versao; faixas.add(p.g); vivosPanos.push(p);
      for (const g of gente) { if (g.papel !== 'canta') continue; const a = Math.abs(lat(g)), b2 = av - prof(g); if (a < larg / 2 + .4 * esc && b2 > -.3 * esc && b2 < 1.9 * esc) { g.gestoForcado = 'festa'; g.jeito = 'arquibancada'; g.sentado = false; g.rumoPapel = Math.atan2(d[0], d[1]); } else if (a < larg / 2 + 5 * esc && Math.abs(b2) < 6 * esc && Math.random() < .45) { g.gestoForcado = Math.random() < .6 ? 'soco' : 'pula'; g.jeito = 'arquibancada'; g.sentado = false; } }
    }
  }
  let animo = null;
  function reagir(j, nosso) {
    if (animo) voltar(); const meu = (j.discos.find(d => d.nossaTorcida) || {}).lado, L = []; for (const d of j.discos) { if (d.papel !== 'canta') continue; const fez = (d.lado === meu) === nosso; L.push([d, d.jeito, d.gestoForcado, d.gestoParam, d.sentado, d.rumoPapel]); d.gestoParam = null; const r = Math.random();
      if (fez) { d.sentado = false; d.jeito = 'arquibancada'; d.gestoForcado = r < .42 ? 'pula' : r < .7 ? 'festa' : r < .86 ? 'soco' : 'braco'; } else { d.jeito = r < .6 ? 'sede' : 'fila'; d.gestoForcado = r < .6 ? 'escuta' : null; } } animo = { L, ate: t + 9 }; reposar();
  }
  const voltar = () => { if (animo) for (const [d, a, b, c, e, f] of animo.L) { d.jeito = a; d.gestoForcado = b; d.gestoParam = c; d.sentado = e; d.rumoPapel = f; } if (animo) { animo = null; reposar(); } };
  const VISTAS = { campo: () => { const { p, dir } = foco, l = [-dir[1], dir[0]], bal = PROC ? 0 : Math.sin(t * .12) * 5; olhoQ.set(p.x + (dir[0] * 50 + l[0] * bal) * esc, 6.5 * esc, p.y + (dir[1] * 50 + l[1] * bal) * esc); alvoQ.set(p.x, 8.5 * esc, p.y); },
    torcida: () => { olhoQ.copy(foco.junto[0]); alvoQ.copy(foco.junto[1]); },
    alto: () => { const { p, dir } = foco, l = [-dir[1], dir[0]]; olhoQ.set(p.x + (dir[0] * 62 + l[0] * 26) * esc, 34 * esc, p.y + (dir[1] * 62 + l[1] * 26) * esc); alvoQ.set(p.x - dir[0] * 4 * esc, 4 * esc, p.y - dir[1] * 4 * esc); } };
  const _d = new THREE.Vector3(), _s = new THREE.Spherical();
  function camera(dt) {
    if (!foco) return; VISTAS[modo](); _d.subVectors(olhoQ, alvoQ); _s.setFromVector3(_d); _s.theta += giro; _s.phi = Math.max(.25, Math.min(1.56, _s.phi + sobe)); _s.radius *= perto; _d.setFromSpherical(_s); olhoQ.copy(alvoQ).add(_d); if (modo !== 'torcida') olhoQ.y = Math.max(olhoQ.y, 1.2 * esc, E.altura(olhoQ.x, olhoQ.z) + 1.5 * esc);
    if (corta) corteLimpo = true; let k = corta ? 1 : 1 - Math.exp(-dt * 4); corta = false; if (PROC && olho.distanceTo(olhoQ) < .02 * esc) k = 1; olho.lerp(olhoQ, k); alvo.lerp(alvoQ, k); cam.position.copy(olho); cam.lookAt(alvo);
  }
  const descer = e => { pega = { x: e.clientX, y: e.clientY }; }, mover = e => { if (!pega) return; giro -= (e.clientX - pega.x) * .005; sobe -= (e.clientY - pega.y) * .004; giro = Math.max(-2.4, Math.min(2.4, giro)); sobe = Math.max(-1.2, Math.min(.35, sobe)); pega = { x: e.clientX, y: e.clientY }; }, soltar = () => { pega = null; }, rodar = e => { perto = Math.max(.35, Math.min(1.7, perto * Math.exp(e.deltaY * .001))); e.preventDefault(); };
  function ajustar() {
    const w = cv.offsetWidth, h = cv.offsetHeight; Object.assign(tela.style, { left: cv.offsetLeft + 'px', top: cv.offsetTop + 'px', width: w + 'px', height: h + 'px' }); const pr = PROC ? Math.min(1.5, Math.max(1, window.devicePixelRatio || 1)) : nivel ? (nivel > 1 ? .8 : 1) : Math.min(window.devicePixelRatio || 1, CEL ? 1.25 : 1.5); if (renderer.getPixelRatio() !== pr) renderer.setPixelRatio(pr);
    const z = renderer.getSize(new THREE.Vector2()); if (w && h && (z.x !== w || z.y !== h)) { renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h < 1.1 ? 58 : 46; cam.updateProjectionMatrix(); }
  }
  /* NÃO ANDOU, ALIVIA: abaixo de 24 quadros por segundo, menos nitidez e metade do público; ainda abaixo, um terço disso e menos bonecos inteiros */
  let nivel = 0; const vg = { ini: 0, n: 0 };
  function vigiar(h) {
    if ((!PROC && navigator.webdriver) || nivel >= 2 || document.hidden) return; if (!vg.ini || h - vg.ult > 1500) { vg.ini = h; vg.n = 0; } vg.ult = h; vg.n++; const s = (h - vg.ini) / 1000; if (s < 4) return; const fps = vg.n / s; vg.ini = 0; if (fps >= (PROC ? 14 : 24)) return;
    nivel++; if (FD) FD.piorar(); else aliviar(); console.warn('estádio 3D: ' + fps.toFixed(0) + ' quadros por segundo, alívio ' + nivel);
  }
  function aliviar() { if (!nivel) return; if (publico) publico.ralear(nivel > 1 ? .18 : .5); B.cfg.tetoFiguras = nivel > 1 ? 14 : 30; }
  function abrir(id) {
    const LP = TO.dados.estadiosLowPoly[id] || TO.dados.estadiosLowPoly[id.split('@')[0]]; idAtual = id; esc = LP.escala; const ini = performance.now(); if (E) { E.grupo.removeFromParent(); E = null; } limparJogo(); erro = null;
    pronto = fazerEstadio(id, null, esc, renderer).then(q => { if (idAtual !== id) return; E = q; cena.add(E.grupo); entrar(); console.info('estádio 3D: ' + id + ' em ' + Math.round(performance.now() - ini) + ' ms (' + q.tempos + ')'); }).catch(e => { erro = e; console.error('o estádio em 3D não montou:', e); });
  }
  const criarTela = () => { if (renderer) return; tela = document.createElement('canvas'); tela.id = 'djEstadio3d'; tela.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;display:block'; renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: !PROC, powerPreference: 'high-performance' }); renderer.outputColorSpace = THREE.SRGBColorSpace; };
  const R = {
    /* monta o estádio antes da hora, com a tela de antes do jogo aberta */
    adiantar(id) { const LP = TO.dados.estadiosLowPoly[id] || TO.dados.estadiosLowPoly[String(id).split('@')[0]]; if (!LP || montado) return null; try { criarTela(); return fazerEstadio(String(id), null, LP.escala, renderer).catch(e => console.warn('estádio 3D, adiantar:', e)); } catch (e) { return null; } },
    /* (o estádio pronto, pra quem mais precisar dele: a briga) */
    pegar(id) { const LP = TO.dados.estadiosLowPoly[id] || TO.dados.estadiosLowPoly[String(id).split('@')[0]]; criarTela(); return fazerEstadio(String(id), null, LP.escala, renderer); },
    MODOS: [{ nome: 'campo', rot: 'do gramado, de frente pra torcida' }, { nome: 'torcida', rot: 'junto da torcida' }, { nome: 'alto', rot: 'do alto' }], get ativo() { return montado; }, id: null,
    montar(c) {
      if (!c || !c.parentElement) return false;
      try { criarTela(); } catch (e) { console.warn('estádio 3D sem WebGL:', e); renderer = tela = null; return false; }
      cv = c; if (tela.parentElement !== c.parentElement) c.parentElement.insertBefore(tela, c.nextSibling); tela.hidden = false; montado = true; if (!aviso) { aviso = document.createElement('div'); aviso.setAttribute('role', 'status'); aviso.style.cssText = 'position:absolute;left:0;right:0;top:46%;z-index:3;text-align:center;color:#f3f1ea;font:600 16px/1.4 var(--corpo,system-ui,sans-serif);text-shadow:0 1px 3px #000;pointer-events:none'; try { aviso.textContent = TO.i18n && TO.i18n.t ? TO.i18n.t('Abrindo o estádio…') : 'Abrindo o estádio…'; } catch (e) { aviso.textContent = 'Abrindo o estádio…'; } } aviso.hidden = false; c.parentElement.appendChild(aviso); giro = sobe = 0; perto = 1; modo = 'campo'; corta = true; ant = performance.now(); quem = null; c.addEventListener('pointerdown', descer); addEventListener('pointermove', mover); addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar); c.addEventListener('wheel', rodar, { passive: false });
      if (idAtual !== R.id || !E) abrir(R.id); return true;
    },
    desenhar(j) {
      if (aviso) { const falta = !E && !erro; aviso.hidden = !falta; }
      if (!montado || !renderer) return; const h = performance.now(), dt = Math.min(.1, (h - ant) / 1000); t += Math.min(.3, (h - ant) / 1000); ant = h; ajustar(); if (!E || !j) { cena.background = cena.background || new THREE.Color('#8fbbe2'); renderer.render(cena, cam); return; }
      if (quem !== j) { j.piroPropria = true; if (!j._visto3d) j._visto3d = h; if (h - j._visto3d < 300) { renderer.render(cena, cam); return; } preparar(j); }
      const g = j.golPiro; if (g && g.n !== golVisto) { golVisto = g.n; festaAte = t + (g.nosso ? 12 : 3); if (g.nosso && festas) festas.gol(); if (times) times.gol(g.nosso === !!(j.timesDoJogo || {}).somosCasa ? 0 : 1); reagir(j, !!g.nosso); } if (animo && t > animo.ate) voltar();
      publico.quadro(t, t < festaAte ? .42 : .06); for (const m of faixas.children) { const v = m.dona.estado === 'exposta'; if (!m.dona.solta && m.visible !== v) { m.visible = v; if (FD) FD.sujo(); } if (m.img.versao !== m.versao) { m.versao = m.img.versao; m.traverse(o => { if (o.isMesh && o.material.map) o.material.map.needsUpdate = true; }); if (FD) FD.sujo(); } }
      if (PROC) B.cfg.tetoFiguras = modo === 'torcida' ? 6 : 16; vigiar(h); for (const p of vivosPanos) p.quadro(t - panosDe); camera(dt); /* (a cena dos bonecos desenha a festa da vista de cima quando o jogo tem uma: aqui dentro quem desenha é o festas_dentro3d.js, senão sai em dobro) */
      if (times) times.quadro(t - festasDe, dt, j.entrada ? Math.max(0, j.entrada.dura - (t - festasDe)) : null, j.velDoJogo);
      if (leves) { leves.G.quadro(t, 0); if (t > leves.muda) { leves.muda = t + .35; const i = Math.floor(Math.random() * leves.L.length), d = leves.L[i]; if (d) { const z = ritmoDe(d); leves.G.pose(i, poseDe(d), z.ritmo, z.fase); } } }
      const fe = j.festa, todos = j.discos; j.festa = null; j.discos = deVerdade(j); try { bonecos.atualizar(j, dt); } catch (e) { if (!erro) console.error('estádio 3D, os bonecos:', e); erro = e; } j.festa = fe; j.discos = todos; if (piro) piro.quadro(); if (festas) festas.quadro(t - festasDe); if (FD) FD.desenhar(dt); else renderer.render(cena, cam);
    },
    /* (há quantos segundos a entrada está na tela; null enquanto o estádio não abriu: main.js, `andarEntrada`) */
    entrada() { return montado && E && quem && quem === J() ? t - festasDe : null; },
    vetorDoTeclado() { return null; }, deltaDaTela(x, y) { return { x, y }; }, pontoDaTela() { return null; },
    trocarCamera() { const L = R.MODOS.map(m => m.nome); modo = L[(L.indexOf(modo) + 1) % L.length]; giro = sobe = 0; perto = 1; corta = true; if (FD) { nivel = 0; FD.volta(); } return modo; },
    limparDeCima() { if (!montado) return; montado = false; cv.removeEventListener('pointerdown', descer); cv.removeEventListener('wheel', rodar); removeEventListener('pointermove', mover); removeEventListener('pointerup', soltar); removeEventListener('pointercancel', soltar); limparJogo(); if (bonecos) bonecos.limpar(); tela.hidden = true; if (aviso) aviso.remove(); },
    get _dbg() { return { porNivel(n) { nivel = n; if (FD) { FD.volta(); for (let i = 0; i < n; i++) FD.piorar(); } }, get nivel() { return nivel; }, FD, festas, tempoDaFesta: t - festasDe, refaz() { quem = null; }, cena, cam, renderer, E, publico, piro, faixas, foco, times, pronto, erro, get modo() { return modo; }, por(m) { modo = m; giro = sobe = 0; perto = 1; corta = true; }, girar(a, b, c) { giro = a; sobe = b; perto = c || 1; } }; },
  };
  return R;
}

/* ---------- a porta ---------- */
window.TO = window.TO || {}; let palco = null; const TJ = TO.jogo3d = TO.jogo3d || {};
const ligado = () => { if (Q.get('estadio3d') === '0') return false; return true; };
const carregado = import('./bonecos3_cena.js?v=8c302157ba&palco=estadio3d').then(B => { B.cfg.afinarCelulas = 72; B.cfg.tetoFiguras = PROC ? 16 : CEL ? 24 : 70; if (PROC) Object.assign(B.cfg, { nivelLeve: true, pecasTri: 0.45, grade: 0.04, pecasPerto: 6 }); B.cfg.semEstatua = 13; palco = criarPalco(B); return palco; }).catch(e => { console.error('o estádio em 3D não carregou:', e); return null; });
/* aqui se assiste: os comandos da briga (o teclado do celular) não aparecem */
{ const s = document.createElement('style'); s.textContent = '#djPalco.assistindo .dj-pad{display:none !important}#djPalco.assistindo.com-pad #djPrincipal{height:auto}'; document.head.appendChild(s); }
const antes = TJ.palcoDe;
TJ.palcoDe = (local, config) => {
  const LP = (TO.dados && TO.dados.estadiosLowPoly) || {};
  if (palco && config && config.assistir && LP[local] && ligado()) { palco.id = String(local); return { renderizador: palco, local, falhou() { console.warn('o estádio em 3D não montou: a cena de cima'); } }; }
  return antes ? antes(local, config) : null;
};
TJ.estadio3d = { pronto: carregado, temEstadio: id => !!(palco && ligado() && TO.dados && TO.dados.estadiosLowPoly && TO.dados.estadiosLowPoly[id]), cenarioDaBriga, adiantar: id => (palco && ligado() ? palco.adiantar(id) : null), fazerEstadio, paredeEm, luzDoJogo, vestirDeLuz, get palco() { return palco; } };
