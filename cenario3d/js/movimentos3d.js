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
import * as THREE from '../../js/lib/three-0.160.0/three.module.min.js';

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
export function prepararBoneco(modelo, OSSOS, JR){
  const m0 = modelo.matrix.clone(), pai = modelo.parent;
  if(pai) pai.remove(modelo);
  modelo.position.set(0, 0, 0); modelo.quaternion.identity(); modelo.scale.set(1, 1, 1);
  /* (`JR`: os ossos do boneco com a local de repouso — o `c.J` do
     bonecos3_cena.js. O boneco que já está em pose volta ao repouso pra
     medir, e depois volta à pose) */
  const guardados = [];
  if(JR) for(const v of Object.values(JR)) for(const j of [].concat(v)) if(j && j.b && j.Lrest){ guardados.push([j.b, j.b.quaternion.clone(), j.b.position.clone()]); j.b.quaternion.copy(j.Lrest); }
  const pelvisPos0 = JR && JR.pelvis && JR.pelvis.Prest;
  if(pelvisPos0) JR.pelvis.b.position.copy(pelvisPos0);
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
  for(const [b, q, p] of guardados){ b.quaternion.copy(q); b.position.copy(p); }
  modelo.matrix.copy(m0); m0.decompose(modelo.position, modelo.quaternion, modelo.scale);
  if(pai) pai.add(modelo);
  modelo.updateMatrixWorld(true);
  return {ossos, repouso, ref, frente, armQ, armInv, pelvisRep, paiDe, OSSOS, cache: new Map(),
          pelvisPos0: ossos.pelvis.position.clone()};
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
/* o quadro do instante `t` (s) do clipe, sem pôr no boneco: a rotação
   LOCAL de cada osso (`saida.q`, na ordem de OSSOS) e o lugar da pélvis
   (`saida.p`, no espaço do pai dela) */
export function novaAmostra(OSSOS){ return {q: OSSOS.map(() => new THREE.Quaternion()), p: new THREE.Vector3()}; }
export function amostrar(rig, clipe, t, saida, opc = {}){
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
  for(let j = 0; j < OSS.length; j++){
    const o = OSS[j], p = rig.paiDe[o], L = saida.q[j];
    if(p) L.copy(_W[p]).invert().multiply(_W[o]);
    else L.copy(rig.armQ).invert().multiply(_W[o]);
  }
  /* o quadril */
  const nb = OSS.length * 4;
  const x = A[nb] + (B[nb] - A[nb]) * k, y = A[nb+1] + (B[nb+1] - A[nb+1]) * k, z = A[nb+2] + (B[nb+2] - A[nb+2]) * k;
  _v.set(opc.noLugar ? 0 : x - c.x0, y, opc.noLugar ? 0 : z - c.z0).applyQuaternion(c.giro);
  _v.x += rig.pelvisRep.x; _v.z += rig.pelvisRep.z;
  _v.applyMatrix4(rig.armInv);
  saida.p.copy(_v);
  return saida;
}
/* põe o quadro do instante `t` (s) do clipe no boneco */
const _amostras = new WeakMap();
export function aplicarClipe(rig, clipe, t, opc = {}){
  let a = _amostras.get(rig);
  if(!a){ a = novaAmostra(rig.OSSOS); _amostras.set(rig, a); }
  amostrar(rig, clipe, t, a, opc);
  rig.OSSOS.forEach((o, j) => rig.ossos[o].quaternion.copy(a.q[j]));
  rig.ossos.pelvis.position.copy(a.p);
}

export function duracao(clipe){ return (clipe.quadros.length - 1) / clipe.fps; }

/* =========================================================
   O MOTOR: O CLIPE PELO ESTADO DO DISCO (a briga em 3D, 21/12/2026)

   O dono: "a briga em 3D aberta a partir do jogo de feed, com câmera
   atrás do líder no estilo GTA e com esses movimentos já no boneco".

   A cada quadro, depois da pose escrita (bonecos3_cena.js), o motor lê o
   estado do disco do combate e escolhe um clipe — ou nenhum, e a pose
   escrita fica. A mistura:
   - O PESO (0 a 1): sobe quando há clipe e desce quando não há, em uns
     0,15 s; com peso 1 o corpo é todo do clipe, com 0 é todo da pose
     escrita. A reação à pancada (`f.impacto`) e a esquiva baixam o peso
     da parte de cima, e a pose escrita (o tranco) aparece por baixo.
   - A TROCA DE CLIPE: o anterior segue andando e some em 0,2 s (o golpe
     entra em 0,08 s: ele tem pressa).
   - O ANDAR E O CORRER têm o passo na velocidade do disco (o clipe roda
     mais rápido ou mais devagar): o pé não patina.
   - O GOLPE casa o auge do clipe (a mão ou o pé no máximo da velocidade,
     `picos` do importar_movimentos.py) com o instante em que o combate
     dá o impacto (`ataque.impacto`).
   - Cada um começa os laços num ponto diferente: a multidão não respira
     junto.
   O que não tem gravação boa (agarrar, segurar, preso, sentado, socorrer,
   se cobrir, arremessar, provocar, chamar, torcer, a queda curta do
   `derrubado`) fica com a pose escrita.
   ========================================================= */
export function criarMotor(MOVIMENTOS, OSSOS){
  const C = {};
  for(const m of MOVIMENTOS) C[m.id] = m;
  const dur = id => C[id] ? duracao(C[id]) : 0;
  const nO = OSSOS.length;
  const A1 = novaAmostra(OSSOS), A2 = novaAmostra(OSSOS);
  const SUPERIOR = OSSOS.map(o => !/^(pelvis|quadril|joelho|pe)/.test(o));
  /* a velocidade de passo do clipe (m/s do boneco): o caminho do quadril
     no chão, do primeiro ao último quadro */
  const velNat = {};
  for(const id of ['andar', 'correr']){
    const m = C[id]; if(!m) continue;
    const a = m.quadros[0], b = m.quadros[m.quadros.length - 1];
    velNat[id] = Math.max(0.3, Math.hypot(b[nO*4] - a[nO*4], b[nO*4 + 2] - a[nO*4 + 2]) / duracao(m));
  }
  const pico = (id, k, i) => { const p = C[id] && C[id].picos && C[id].picos[k]; return p && p.length ? p[Math.min(i || 0, p.length - 1)] : null; };
  const _s = new THREE.Vector3();
  let rigs = new WeakMap();

  function escolher(c, f, d, J, M){
    if(f.gestoForcado != null || d.jeito || d.sentado || d.naArquibancada) return null;
    if(!d.vivo && !d.longe){
      if(d.preso || !C.cair) return null;
      if(M.caiuEm == null) M.caiuEm = J.t;
      return {id: 'cair', tempo: Math.min(J.t - M.caiuEm, dur('cair')), fade: 0.1};
    }
    M.caiuEm = null;
    if(d.derrubado > 0) return null;
    if(d.atordoado > 0) return C.cambalear ? {id: 'cambalear', rate: 1} : null;
    if(d.arremesso) return null;
    if(d.ataque){
      const at = d.ataque, tipo = (f.ataque && f.ataque.ref === at && f.ataque.tipo) || at.tipo;
      const imp = at.impacto != null ? at.impacto : at.dur * 0.4;
      let id = null, pk = null;
      if(tipo === 'joelhada'){ id = 'joelhada'; pk = pico('joelhada', 'joelhoD'); }
      else if(tipo === 'chute' || tipo === 'chuteBaixo'){ id = 'chutar'; pk = pico('chutar', 'peD'); }
      else if(/^(jab|direto|gancho|uppercut|soco|contra)$/.test(tipo)){ id = 'socar'; pk = pico('socar', 'maoD', M.soco & 1); }
      if(!id || pk == null || !C[id]) return null;
      if(M.golpe !== at){ M.golpe = at; M.soco = (M.soco || 0) + 1; }
      return {id, tempo: pk - imp + at.t, fade: 0.08, chave: at};
    }
    if(d.puxando || (!f._andando && (d.ergueAte > J.t || d.vibraAte > J.t || d.senteAte > J.t))) return null;      // (a disputa da faixa: `poseDaPeca`)
    if(d.segurando || d.seguradoPor || d.chamou > J.t - 1.3 || (J.reuniao && J.falante) || d.socorrendo || d.tirando || f.provoca) return null;
    if((d.defendendo > 0 || d.apanhou > 0) && !f._andando) return null;
    if(f._naLuta) return null;             // o passo de briga (de lado, pra trás) é da pose escrita
    if(f._andando){
      c.modelo.getWorldScale(_s);
      const v = (f._vel || 0) / (_s.x || 1);                 // m/s do boneco
      const id = (f._corre || v > 2.6) && C.correr ? 'correr' : 'andar';
      if(!C[id]) return null;
      return {id, rate: Math.max(0.55, Math.min(1.9, v / velNat[id]))};
    }
    if(d.hostil > 0 && !f._corre) return C.guardaCalma ? {id: 'guardaCalma', rate: 1} : null;
    if(d.linha === 'retaguarda' && !J.paz && !f._leve) return null;
    return C.parado ? {id: 'parado', rate: 1} : null;
  }

  function aplicar(c, f, d, J, dt){
    let M = f._mov;
    if(!M || M.modelo !== c.modelo){
      M = f._mov = {modelo: c.modelo, rig: rigs.get(c.modelo), ativo: null, ant: null, fade: 1, fadeDur: 0.2, peso: 0, ofs: Math.random()};
      if(!M.rig){ M.rig = prepararBoneco(c.modelo, OSSOS, c.J); rigs.set(c.modelo, M.rig); }
    }
    dt = dt + (f._dtMov || 0); f._dtMov = 0;
    const q = escolher(c, f, d, J, M);
    if(q){
      const a = M.ativo;
      if(!a || a.id !== q.id || (q.chave && a.chave !== q.chave)){
        M.ant = a ? {id: a.id, t: a.t, rate: q.chave ? 0 : a.rate} : null;
        const D = dur(q.id);
        M.ativo = {id: q.id, t: q.tempo != null ? q.tempo : C[q.id].laco ? M.ofs * D : 0, rate: q.rate || 1, chave: q.chave || null};
        M.fade = a ? 0 : 1; M.fadeDur = q.fade || 0.2;
      } else {
        if(q.tempo != null) a.t = q.tempo; else { a.rate = q.rate || 1; a.t += dt * a.rate; }
      }
    }
    if(M.ant){ M.ant.t += dt * M.ant.rate; }
    M.fade = Math.min(1, M.fade + dt / M.fadeDur);
    if(M.fade >= 1) M.ant = null;
    const alvo = q ? 1 : 0;
    M.peso += (alvo - M.peso) * Math.min(1, dt * (alvo ? 9 : 6));
    if(!q && M.peso < 0.02){
      M.peso = 0;
      if(M.ativo){ M.ativo = null; M.ant = null; M.rig.ossos.pelvis.position.copy(M.rig.pelvisPos0); }
      return;
    }
    if(!M.ativo) return;
    const rig = M.rig;
    amostrar(rig, C[M.ativo.id], M.ativo.t, A1, {noLugar: true});
    if(M.ant && M.fade < 1){
      amostrar(rig, C[M.ant.id], M.ant.t, A2, {noLugar: true});
      const k = M.fade * M.fade * (3 - 2 * M.fade);
      for(let j = 0; j < nO; j++) A1.q[j].slerpQuaternions(A2.q[j], A1.q[j], k);
      A1.p.lerpVectors(A2.p, A1.p, k);
    }
    /* a pancada e a esquiva por cima: a parte de cima volta pra pose escrita */
    const reage = !!f.impacto || d.esquivou > 0;
    const w = M.peso;
    for(let j = 0; j < nO; j++){
      const ww = reage && SUPERIOR[j] ? w * 0.35 : w;
      rig.ossos[OSSOS[j]].quaternion.slerp(A1.q[j], ww);
    }
    rig.ossos.pelvis.position.lerpVectors(rig.pelvisPos0, A1.p, w);
    /* o giro e o deslocamento do corpo inteiro da pose escrita (o tombo,
       o agachar) saem na medida do peso: o clipe já traz os dele */
    c.modelo.rotation.x *= (1 - w); c.modelo.rotation.z *= (1 - w);
    c.modelo.position.multiplyScalar(1 - w);
  }
  return {aplicar, clipes: C};
}
