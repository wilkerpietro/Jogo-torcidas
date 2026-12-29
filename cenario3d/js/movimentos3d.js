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
/* A MARCHA EM LAÇO FECHADO (29/12/2026). Os clipes de andar e de correr eram um pedaço qualquer da gravação (2,4 e 1,55 ciclos): a cada volta
   do laço a perna pulava de lado. Aqui se acha o pedaço que tem UM ciclo inteiro — o quadro final mais parecido com o inicial, na pose e na
   velocidade —, emenda a ponta nos últimos quadros e põe o começo no mesmo instante da passada nos dois (a coxa direita à frente), pra
   andar e correr se misturarem sem trocar o pé */
export function fecharLaco(m, OSSOS, minimo, maximo){
  const Q = m.quadros, n = Q.length, nq = OSSOS.length*4, fps = m.fps, EM = 5;
  const dif = (a, b) => { let s = 0; for(let j = 0; j < nq; j += 4){ const d = Math.abs(a[j]*b[j] + a[j+1]*b[j+1] + a[j+2]*b[j+2] + a[j+3]*b[j+3]); s += 1 - Math.min(1, d); } return s; };
  let bom = null;
  for(let L = Math.round(minimo*fps); L <= Math.round(maximo*fps); L++) for(let i = EM; i + L < n; i++){
    const e = dif(Q[i], Q[i + L]) + dif(Q[i - 2], Q[i + L - 2]) + 0.0004*Math.abs(L - (minimo + maximo)*fps/2);
    if(!bom || e < bom.e) bom = {e, i, L};
  }
  if(!bom) return m;
  const {i, L} = bom, A = new THREE.Quaternion(), B = new THREE.Quaternion(), saida = [];
  for(let k = 0; k < L; k++){
    const q = Q[i + k].slice(), w = k - (L - EM);
    if(w > 0){                                       // (os últimos quadros viram, aos poucos, os que vêm antes do começo)
      const o = Q[i + k - L], g = w/(EM + 1), s = g*g*(3 - 2*g);
      for(let j = 0; j < nq; j += 4){ A.fromArray(q, j); B.fromArray(o, j); A.slerp(B, s); A.toArray(q, j); }
      q[nq + 1] += (o[nq + 1] - q[nq + 1])*s;
    }
    saida.push(q);
  }
  /* a fase zero: a coxa direita no ponto mais à frente da esquerda */
  const jD = OSSOS.indexOf('quadril.D')*4, jE = OSSOS.indexOf('quadril.E')*4, rD = new THREE.Vector3().fromArray(m.repouso['quadril.D']), rE = new THREE.Vector3().fromArray(m.repouso['quadril.E']);
  const vai = new THREE.Vector3(Q[n-1][nq] - Q[0][nq], 0, Q[n-1][nq + 2] - Q[0][nq + 2]).normalize(), v = new THREE.Vector3();
  let z = 0, mz = -9;
  saida.forEach((q, k) => { const s = v.copy(rD).applyQuaternion(A.fromArray(q, jD)).dot(vai) - v.copy(rE).applyQuaternion(A.fromArray(q, jE)).dot(vai); if(s > mz){ mz = s; z = k; } });
  const roda = saida.slice(z).concat(saida.slice(0, z)); roda.push(roda[0].slice());
  return {...m, quadros: roda, laco: true, _erro: bom.e};
}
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
  /* (a velocidade sai do clipe inteiro, acima; daqui pra frente vale o laço fechado) */
  if(C.andar) C.andar = fecharLaco(C.andar, OSSOS, 0.95, 1.25);
  if(C.correr) C.correr = fecharLaco(C.correr, OSSOS, 0.62, 0.84);
  const PASSADA = {andar: C.andar ? velNat.andar*duracao(C.andar) : 1, correr: C.correr ? velNat.correr*duracao(C.correr) : 1};     // metros por ciclo
  const A3 = novaAmostra(OSSOS), jTronco = OSSOS.indexOf('tronco'), jCabeca = OSSOS.indexOf('cabeca'), _g = new THREE.Quaternion();
  const degrau = (v, a, b) => { const k = Math.min(1, Math.max(0, (v - a)/(b - a))); return k*k*(3 - 2*k); };
  const misturar = (A, B, k) => { for(let j = 0; j < nO; j++) A.q[j].slerp(B.q[j], k); A.p.lerp(B.p, k); };
  /* A MARCHA: andar e correr na MESMA fase, misturados pela velocidade; bem devagar, o passo encolhe na direção de quem está parado — é o que
     faz arrancar e parar em passos curtos. A fase anda pela distância percorrida: o pé que apoia não escorrega */
  function marcha(rig, a, v, dt, saida){
    const corre = C.correr ? C.andar ? degrau(v, 1.7, 3.0) : 1 : 0, curto = 0.4 + 0.6*degrau(v, 0.1, 1.5);
    const S = (PASSADA.andar*(1 - corre) + PASSADA.correr*corre)*curto*(1 + 0.12*degrau(v, 3.6, 4.8));
    if(dt > 0) a.fase = (a.fase + Math.min(0.24, v*dt/S)) % 1;
    const id = corre > 0.02 ? 'correr' : 'andar';
    amostrar(rig, C[id], a.fase*duracao(C[id]), saida, {noLugar: true});
    if(id === 'correr' && corre < 0.98){ amostrar(rig, C.andar, a.fase*duracao(C.andar), A3, {noLugar: true}); misturar(saida, A3, 1 - corre); }
    if(curto < 0.98 && C.parado){ amostrar(rig, C.parado, a.t0 || 0, A3, {noLugar: true}); misturar(saida, A3, (1 - curto)*0.9); }
    /* os ombros contra o quadril, a cabeça quieta */
    const g = -Math.cos(a.fase*6.2832)*(0.07 + 0.09*corre)*curto;
    saida.q[jTronco].multiply(_g.setFromAxisAngle(ALTO, g)); saida.q[jCabeca].multiply(_g.setFromAxisAngle(ALTO, -g*0.8));
  }
  const pico = (id, k, i) => { const p = C[id] && C[id].picos && C[id].picos[k]; return p && p.length ? p[Math.min(i || 0, p.length - 1)] : null; };
  const _s = new THREE.Vector3();
  let rigs = new WeakMap();

  function escolher(c, f, d, J, M){
    /* (quem torce na arquibancada e entrou na briga, ou só anda, mexe como todo mundo: o gesto de torcer é de quem está parado — 29/12/2026) */
    const briga = d.golpe > 0 || d.apanhou > 0 || d.hostil > 0 || d.fugindo || d._cacando || (f._andando && d.jeito === 'arquibancada');
    if(((f.gestoForcado != null || d.jeito) && !briga) || d.sentado || d.naArquibancada) return null;
    /* (a queda, o golpe e a pancada são escritos: bonecos3_cena.js, A LUTA DE GENTE, 29/12/2026) */
    if((!d.vivo && !d.longe) || d.derrubado > 0 || f.golpe || f.impacto || d.ataque) return null;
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
      return C.andar || C.correr ? {id: 'marcha', v} : null;
    }
    if(d.hostil > 0 && !f._corre) return null;      // (a guarda é escrita: a gravada jogava o corpo pra trás, de mão aberta)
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
        M.ant = a ? {...a, rate: q.chave ? 0 : a.rate} : null;
        const D = dur(q.id), marcha_ = q.id === 'marcha';
        /* (arranca com o pé que estava: a fase da última passada, ou o começo de um passo) */
        M.ativo = {id: q.id, t: marcha_ ? 0 : q.tempo != null ? q.tempo : C[q.id].laco ? M.ofs * D : 0, rate: q.rate || 1, chave: q.chave || null, fase: marcha_ ? (M.fase != null ? M.fase : 0.25) : 0, t0: a && a.id === 'parado' ? a.t : M.ofs*5, v: q.v || 0};
        M.fade = a ? 0 : 1; M.fadeDur = q.fade || 0.2;
      } else {
        if(a.id === 'marcha') a.v = q.v; else if(q.tempo != null) a.t = q.tempo; else { a.rate = q.rate || 1; a.t += dt * a.rate; }
      }
    }
    if(M.ant){ M.ant.t += dt * M.ant.rate; if(M.ant.id === 'marcha') M.ant.v *= Math.exp(-dt*7); }
    M.fade = Math.min(1, M.fade + dt / M.fadeDur);
    if(M.fade >= 1) M.ant = null;
    const alvo = q ? 1 : 0;
    M.peso += (alvo - M.peso) * Math.min(1, dt * (alvo ? 9 : f.golpe || f.impacto || !d.vivo || d.derrubado > 0 ? 24 : 8));
    if(!q && M.peso < 0.02){
      M.peso = 0;
      if(M.ativo){ M.ativo = null; M.ant = null; M.rig.ossos.pelvis.position.copy(M.rig.pelvisPos0); }
      return;
    }
    if(!M.ativo) return;
    const rig = M.rig;
    const tirar = (a, saida) => { if(a.id === 'marcha'){ marcha(rig, a, a.v, dt, saida); M.fase = a.fase; } else amostrar(rig, C[a.id], a.t, saida, {noLugar: true}); };
    tirar(M.ativo, A1);
    if(M.ant && M.fade < 1){
      tirar(M.ant, A2);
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
    /* O PESO DO CORPO POR CIMA DA GRAVAÇÃO: entra na curva, deita na arrancada e segura na freada (`realismo` media, e o clipe apagava) */
    if(f._andando){ c.modelo.rotation.x += w*(f.rAcel || 0)*0.9; c.modelo.rotation.z -= w*Math.max(-0.2, Math.min(0.2, (f.rGiro || 0)*0.045*Math.min(1, (f._vel || 0)/40))); }
  }
  return {aplicar, clipes: C};
}
