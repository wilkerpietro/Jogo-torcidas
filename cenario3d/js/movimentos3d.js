/* =========================================================
   OS MOVIMENTOS GRAVADOS NO BONECO (dono, 21/12/2026)

   O dono: "Faça uma análise de todos os movimentos dos bonecos pra
   refazer de forma mais próxima com um movimento humano. Busque algum
   repositório no github que tenha esses movimentos gravados."

   Os clipes vêm de `ferramentas/importar_movimentos.py` (captura de
   movimento em BVH → a rotação de MUNDO de cada um dos 16 ossos, 30 por
   segundo). Este módulo põe essas rotações no esqueleto do boneco do
   jogo (o mesmo GLB de bonecos3_cena.js).

   A CONTA (por osso). Os dois esqueletos não têm o mesmo repouso: o do
   mocap está em T (braço na horizontal), o boneco em A (braço caído).
   Copiar a rotação direto torceria tudo. Então, no repouso de cada um,
   monta-se um referencial "anatômico" do osso — o eixo do osso (dele
   até o filho) e a frente do corpo (pros pés, o alto) — e a correção é
   a rotação de um pro outro:
       W_boneco(t) = Giro · W_mocap(t) · (F_mocap · F_boneco⁻¹) · W_boneco_repouso
   e a rotação local do osso é a do pai desfeita: L = W_pai⁻¹ · W.
   `Giro` vira o clipe pra frente do boneco (a média da direção do
   quadril no clipe vai pra frente do boneco: quem anda de lado na
   gravação anda de frente aqui).

   O quadril leva a altura gravada (o corpo desce na guarda, cai, sobe);
   o deslocamento no chão vai junto só quando `noLugar` é falso — no
   jogo quem anda é o disco do combate, e o clipe só mexe o corpo.
   ========================================================= */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

const _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _v = new THREE.Vector3();
const ALTO = new THREE.Vector3(0, 1, 0);

/* o referencial do osso: y no eixo do osso, z pra "frente" (r sem a parte do eixo) */
function referencial(dir, r){
  const y = dir.clone().normalize();
  const z = r.clone().addScaledVector(y, -r.dot(y));
  if(z.lengthSq() < 1e-6) z.set(0, 0, 1).addScaledVector(y, -y.z);
  z.normalize();
  const x = new THREE.Vector3().crossVectors(y, z);
  return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
}
const ehPe = o => o.startsWith('pe.');
const nomeNoThree = o => o.replace('.', '');      // o GLTFLoader tira o ponto ("ombro.D" → "ombroD")

/* o esqueleto do boneco, uma vez por modelo: o repouso de cada osso no espaço do modelo */
export function prepararBoneco(modelo, OSSOS){
  const m0 = modelo.matrix.clone(), pai = modelo.parent;
  if(pai) pai.remove(modelo);
  modelo.position.set(0, 0, 0); modelo.quaternion.identity(); modelo.scale.set(1, 1, 1);
  modelo.updateMatrixWorld(true);
  const ossos = {}, repouso = {}, eixo = {};
  for(const o of OSSOS){
    const b = modelo.getObjectByName(nomeNoThree(o));
    if(!b) throw new Error('sem osso ' + o);
    ossos[o] = b;
    repouso[o] = b.getWorldQuaternion(new THREE.Quaternion());
    eixo[o] = ALTO.clone().applyQuaternion(repouso[o]);
  }
  const arm = ossos.pelvis.parent;
  const armQ = arm.getWorldQuaternion(new THREE.Quaternion());
  const armInv = arm.matrixWorld.clone().invert();
  /* a frente: perpendicular à linha dos quadris (do direito pro esquerdo), no chão —
     a mesma conta do importar_movimentos.py */
  const esq = ossos['quadril.E'].getWorldPosition(new THREE.Vector3()).sub(ossos['quadril.D'].getWorldPosition(new THREE.Vector3()));
  const frente = new THREE.Vector3().crossVectors(esq, ALTO); frente.y = 0; frente.normalize();
  const pelvisRep = ossos.pelvis.getWorldPosition(new THREE.Vector3());
  const ref = {};
  for(const o of OSSOS) ref[o] = referencial(eixo[o], ehPe(o) ? ALTO : frente);
  /* o pai de cada osso, entre os 16 (a pélvis: o nó do esqueleto, que não mexe) */
  const paiDe = {};
  for(const o of OSSOS){
    const p = ossos[o].parent;
    paiDe[o] = OSSOS.find(k => ossos[k] === p) || null;
  }
  modelo.matrix.copy(m0); m0.decompose(modelo.position, modelo.quaternion, modelo.scale);
  if(pai) pai.add(modelo);
  modelo.updateMatrixWorld(true);
  return {ossos, repouso, ref, frente, armQ, armInv, pelvisRep, paiDe, OSSOS, cache: new Map()};
}

/* a correção de um clipe pra um boneco (guardada: os clipes repetem) */
function correcao(rig, clipe){
  let c = rig.cache.get(clipe);
  if(c) return c;
  const fm = new THREE.Vector3().fromArray(clipe.frente);
  const corr = {};
  for(const o of rig.OSSOS){
    const Fm = referencial(new THREE.Vector3().fromArray(clipe.repouso[o]), ehPe(o) ? ALTO : fm);
    corr[o] = Fm.multiply(rig.ref[o].clone().invert());
  }
  /* pra onde o quadril olha, em média, no clipe */
  const media = new THREE.Vector3(), n = clipe.quadros.length;
  for(let k = 0; k < n; k++){
    const q = clipe.quadros[k];
    _q.set(q[0], q[1], q[2], q[3]);
    _v.copy(fm).applyQuaternion(_q); _v.y = 0;
    if(_v.lengthSq() > 1e-6) media.add(_v.normalize());
  }
  if(media.lengthSq() < 1e-6) media.copy(fm);
  media.normalize();
  const giro = new THREE.Quaternion().setFromUnitVectors(media, rig.frente);
  const p0 = clipe.quadros[0];
  const nO = rig.OSSOS.length;
  c = {corr, giro, x0: p0[nO*4], z0: p0[nO*4 + 2]};
  rig.cache.set(clipe, c);
  return c;
}

const _W = {};
/* põe o quadro do instante `t` (s) do clipe no boneco */
export function aplicarClipe(rig, clipe, t, opc = {}){
  const c = correcao(rig, clipe);
  const n = clipe.quadros.length, dur = (n - 1) / clipe.fps;
  let tt = clipe.laco ? ((t % dur) + dur) % dur : Math.min(Math.max(t, 0), dur);
  const f = tt * clipe.fps, i0 = Math.floor(f), i1 = Math.min(i0 + 1, n - 1), k = f - i0;
  const A = clipe.quadros[i0], B = clipe.quadros[i1];
  const OSS = rig.OSSOS;
  for(let j = 0; j < OSS.length; j++){
    const o = OSS[j], b = 4*j;
    _q.set(A[b], A[b+1], A[b+2], A[b+3]);
    _q2.set(B[b], B[b+1], B[b+2], B[b+3]);
    _q.slerp(_q2, k);
    const W = _W[o] || (_W[o] = new THREE.Quaternion());
    W.copy(c.giro).multiply(_q).multiply(c.corr[o]).multiply(rig.repouso[o]);
  }
  for(const o of OSS){
    const p = rig.paiDe[o];
    const L = rig.ossos[o].quaternion;
    if(p) L.copy(_W[p]).invert().multiply(_W[o]);
    else L.copy(rig.armQ).invert().multiply(_W[o]);
  }
  /* o quadril */
  const nb = OSS.length * 4;
  const x = A[nb] + (B[nb] - A[nb]) * k, y = A[nb+1] + (B[nb+1] - A[nb+1]) * k, z = A[nb+2] + (B[nb+2] - A[nb+2]) * k;
  _v.set(opc.noLugar ? 0 : x - c.x0, y, opc.noLugar ? 0 : z - c.z0).applyQuaternion(c.giro);
  _v.x += rig.pelvisRep.x; _v.z += rig.pelvisRep.z;
  _v.applyMatrix4(rig.armInv);
  rig.ossos.pelvis.position.copy(_v);
}

export function duracao(clipe){ return (clipe.quadros.length - 1) / clipe.fps; }
