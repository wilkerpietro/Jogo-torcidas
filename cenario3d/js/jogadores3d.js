/* =========================================================
   jogadores3d.js — OS DOIS TIMES EM CAMPO, NO ESTÁDIO POR DENTRO (29/12/2026)

   O dono: "pode por antes do apito e com relógio esperando a festa". Antes do apito os times entram correndo: o nosso vai até a frente da
   nossa torcida e saúda, o deles vai pro lado dele. Quando a festa está acabando, cada um corre pro seu lugar; com a bola rolando eles tocam,
   marcam e atacam, e no gol a bola vai pra rede certa e quem fez comemora.

   É SÓ A CENA: o placar já saiu na conta do jogo (main.js), e nada daqui volta pra ela.

   São 22 jogadores e 3 da arbitragem com o torcedor leve (gente3d.js, a pose `corre`): um desenho pra todos, um pras sombras, um pra bola.
   O campo é o da ficha do estádio; `u` corre no comprimento e `v` na largura, em metros, com o zero no meio.
   ========================================================= */
import * as THREE from '../../js/lib/three-0.160.0/three.module.min.js';
import { criarGente } from './gente3d.js?v=c89933c34f';

/* o 4-4-2, de quem ataca pro +u: o lugar no próprio campo, de -1 (o gol) a 0 (o meio), e na largura */
const LUGAR = [[-.96, 0], [-.68, -.62], [-.74, -.2], [-.74, .2], [-.68, .62], [-.4, -.66], [-.46, -.2], [-.44, .22], [-.38, .66], [-.13, -.2], [-.1, .24]];
const PELE = ['#8d5a3b', '#6b4229', '#c58c65', '#e0ac84', '#4c2f1f', '#a87350'], CAB = ['#15110f', '#2a1c14', '#0d0d0f', '#4a3322', '#1b1b1d'];
const cor = h => new THREE.Color(h), longe = (a, b) => { const x = cor(a), y = cor(b); return Math.hypot(x.r - y.r, x.g - y.g, x.b - y.b); };

/* o uniforme: a primeira cor do clube na camisa, a segunda na faixa e no calção. O de fora troca quando as duas camisas se confundem */
export function uniformes(casa, fora) {
  const c = casa && casa.length ? casa : ['#d8d8d8', '#222222'], f = fora && fora.length ? fora : ['#3a66a8', '#ffffff'], a = { camisa: c[0], faixa: c[1] || c[0], calca: c[1] || '#f2f2f2' };
  let b = { camisa: f[0], faixa: f[1] || f[0], calca: f[1] || '#f2f2f2' };
  if (longe(a.camisa, b.camisa) < .35) { const troca = [f[1], '#f4f4f4', '#1d2230'].find(q => q && longe(a.camisa, q) >= .35); b = { camisa: troca, faixa: f[0], calca: troca }; }
  return [a, b];
}

export function criarJogadores({ esc, centro, campo, p, dir, nosso, cores, entrada }) {
  const MU = (campo.c || 105) / 2, MV = (campo.l || 68) / 2, chao = .12 * esc, px = (u, v) => [centro[0] + u * esc, centro[1] + v * esc], g = new THREE.Group(), kits = uniformes(cores[0], cores[1]), r = Math.random;
  const lim = (v, m) => Math.max(-m, Math.min(m, v)), G = criarGente(25), J = [];
  /* a frente da nossa torcida: 21 m pra dentro do alambrado, sem sair do campo */
  const s0 = [(p[0] - centro[0]) / esc, (p[1] - centro[1]) / esc], frente = [lim(s0[0] + dir[0] * 21, MU - 7), lim(s0[1] + dir[1] * 21, MV - 6)], ao = [-dir[1], dir[0]], outra = [lim(-frente[0], MU - 8), lim(-frente[1], MV - 8)];
  /* (o time da casa ataca pro lado contrário do da nossa torcida quando ela está atrás de um gol: a bola vem mais pra perto dela) */
  const paraDe = t => (t === 0 ? 1 : -1) * (s0[0] >= 0 ? 1 : -1) * (nosso === 0 ? 1 : -1);
  const casaDe = (t, i) => { const s = paraDe(t); return [LUGAR[i][0] * MU * s, LUGAR[i][1] * MV * s]; };
  for (let t = 0; t < 2; t++) for (let i = 0; i < 11; i++) {
    const meu = t === nosso, d = (i - 5) * 1.5, h = casaDe(t, i), lado = d >= 0 ? 1 : -1, F = meu ? frente : outra, eixo = meu ? ao : [0, 1];
    const fila = [F[0] + eixo[0] * d, F[1] + eixo[1] * d], de = [fila[0] + eixo[0] * 19 * (meu ? 1 : lado), fila[1] + eixo[1] * 19 * (meu ? 1 : lado)], k = i ? kits[t] : { camisa: t ? '#f0c419' : '#35a15a', faixa: '#1c1f26', calca: '#1c1f26' };
    J.push({ t, i, casa: h, fila, x: entrada ? de[0] : h[0], y: entrada ? de[1] : h[1], sai: meu ? (10 - i) * .16 : r() * .8, v: 0, rumo: 0, pose: '', kit: k, giro: r() * 6.28 });
  }
  for (let i = 0; i < 3; i++) { const h = [[2, 3], [MU * .45, -MV - 1], [-MU * .45, MV + 1]][i]; J.push({ t: 2, i, casa: h, fila: h, x: h[0], y: h[1], sai: 0, v: 0, rumo: 0, pose: '', kit: { camisa: '#1b1b1e', faixa: '#e8d21d', calca: '#1b1b1e' }, giro: 0 }); }
  const por = (q, n) => { const [x, z] = px(q.x, q.y); G.por(n, { x, y: chao, z, metro: esc, altura: .97 + (n * 7 % 10) * .012, rumo: q.rumo, pose: 'parado', fase: q.giro, ritmo: 5, camisa: q.kit.camisa, faixa: q.kit.faixa, calca: q.kit.calca, pele: PELE[n * 5 % 6], cabelo: CAB[n * 3 % 5] }); };
  J.forEach(por); G.pronto(); g.add(G.malha);
  const sombra = new THREE.InstancedMesh(new THREE.CircleGeometry(.42 * esc, 10).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: .28, depthWrite: false }), 26), M = new THREE.Matrix4(); sombra.frustumCulled = false; g.add(sombra);
  const bola = new THREE.Mesh(new THREE.SphereGeometry(.17 * esc, 8, 6), new THREE.MeshLambertMaterial({ color: '#f6f6f2' })); g.add(bola);
  /* a bola: de quem é, pra onde vai, e o gol que está sendo mostrado */
  const B = { x: 0, y: 0, z: 0, dono: null, para: null, solta: 0, prox: 1 }; let gol = null, rolando = !entrada, saudou = 0;
  const poe = (q, n, nome, ritmo) => { if (q.pose === nome) return; q.pose = nome; G.pose(n, nome, ritmo, q.giro); };
  function anda(q, alvo, vel, dt) {
    const dx = alvo[0] - q.x, dy = alvo[1] - q.y, d = Math.hypot(dx, dy), quer = d > .25 ? Math.min(vel, d * 2.2) : 0; q.v += (quer - q.v) * Math.min(1, dt * 5);
    if (d > .02) { const a = Math.min(d, q.v * dt); q.x += dx / d * a; q.y += dy / d * a; if (q.v > .8) q.rumo = Math.atan2(dx, dy); } return d;
  }
  /* o lugar de cada um com a bola em (x, y): o time inteiro anda com ela */
  const lugarCom = (q, x, y) => [lim(q.casa[0] + (x + MU * .16 * paraDe(q.t)) * .8, MU - 5), lim(q.casa[1] * .8 + y * .3, MV - 3)], comeco = () => paraDe(nosso) * MU * .7;
  function jogar(dt, ritmo) {
    /* o passe: pra um companheiro perto, de preferência mais à frente; de vez em quando o outro time rouba */
    /* (a jogada começa no ataque do nosso time, do lado da nossa torcida: é o que a câmera vê) */
    if (!B.dono && !B.para) { B.dono = J[nosso * 11 + 9 + (r() < .5 ? 1 : 0)]; B.x = comeco(); B.y = (r() - .5) * 18; B.para = B.dono; B.dono = null; }
    if (B.para) { const a = B.para, dx = a.x - B.x, dy = a.y - B.y, d = Math.hypot(dx, dy), k = Math.min(d, 19 * ritmo * dt); if (d < .9) { B.dono = a; B.para = null; B.prox = .5 + r() * 1.3; } else { B.x += dx / d * k; B.y += dy / d * k; B.z = Math.min(2.2, d * .06); } }
    else { const q = B.dono, s = paraDe(q.t); B.x += (q.x + s * .55 - B.x) * Math.min(1, dt * 9); B.y += (q.y - B.y) * Math.min(1, dt * 9); B.z = 0; B.prox -= dt * ritmo;
      if (B.prox <= 0) { const t = r() < .2 ? 1 - q.t : q.t, L = J.filter(o => o.t === t && o !== q && Math.hypot(o.x - q.x, o.y - q.y) < 34).sort((a, b) => (b.x - a.x) * s * .5 + (r() - .5) * 26); B.para = L[0] || J[q.t * 11 + 6]; B.dono = null; } }
    const perto = [null, null]; for (const q of J) if (q.t < 2 && q.i) { const d = Math.hypot(q.x - B.x, q.y - B.y); if (!perto[q.t] || d < perto[q.t][0]) perto[q.t] = [d, q]; }
    J.forEach((q, n) => {
      let alvo; if (q.t === 2) alvo = q.i ? [lim(B.x, MU) , q.casa[1]] : [B.x - 6, B.y + 7]; else if (!q.i) alvo = [q.casa[0], lim(B.y * .12, 3)];
      else if (q === B.dono) alvo = [lim(q.x + paraDe(q.t) * 9, MU - 9), lim(q.y - q.y * .12, MV - 3)]; else if (perto[q.t][1] === q && !B.para) alvo = [B.x - paraDe(q.t) * 1.2, B.y]; else alvo = lugarCom(q, B.x, B.y);
      anda(q, alvo, (q === B.dono ? 6.2 : 6.8) * ritmo, dt); poe(q, n, q.v > 1 ? 'corre' : 'parado', q.v > 1 ? 11 : 4); if (q.v < 1) q.rumo = Math.atan2(B.x - q.x, B.y - q.y);
    });
  }
  function comemorar(dt) {
    gol.t += dt; const s = paraDe(gol.time), rede = [s * (MU + 1.1), gol.y]; const dx = rede[0] - B.x, dy = rede[1] - B.y, d = Math.hypot(dx, dy), k = Math.min(d, 30 * dt); if (d > .1) { B.x += dx / d * k; B.y += dy / d * k; } B.z = d > 1 ? 1.1 : 0;
    const canto = gol.time === nosso ? frente : [s * (MU - 6), gol.lado * (MV - 9)];      // (o nosso gol se comemora na frente da nossa torcida)
    J.forEach((q, n) => { if (q.t === gol.time && q.i) { const a = q.i * 2.4, e = anda(q, [canto[0] + Math.cos(a) * (1 + q.i * .22), canto[1] + Math.sin(a) * (1 + q.i * .22)], 9, dt); poe(q, n, e < 2.5 ? 'pula' : 'corre', e < 2.5 ? 6 : 12); if (e < 2.5) q.rumo = Math.atan2(canto[0] - q.x, canto[1] - q.y); } else { anda(q, q.casa, q.t === 2 ? 4 : 2.6, dt); poe(q, n, q.v > 1 ? 'corre' : 'cruzado', 8); } });
    if (gol.t > 3.2) { gol = null; B.x = B.y = B.z = 0; B.dono = B.para = null; }
  }
  return {
    g, J, B, get rolando() { return rolando; },
    /* `t`: segundos da entrada; `falta`: quanto falta pra bola rolar (null com o jogo andando); `ritmo`: a velocidade escolhida no placar */
    quadro(t, dt, falta, ritmo) {
      if (falta != null) {
        B.x = comeco(); B.y = 0;
        J.forEach((q, n) => {
          if (t < q.sai) return; const indo = falta > 3 || t < 6 && falta > 1.4, d = anda(q, indo ? q.fila : q.t < 2 && q.i ? lugarCom(q, B.x, 0) : q.casa, indo ? 6.4 : 8.5, dt);
          if (q.t < 2 && indo && d < .5) { saudou++; poe(q, n, ['braco', 'palma', 'festa', 'palma'][q.i % 4], 5.2); q.rumo = q.t === nosso ? Math.atan2(-dir[0], -dir[1]) : Math.atan2(q.fila[0], q.fila[1]); } else poe(q, n, q.v > 1 ? 'corre' : 'parado', q.v > 1 ? 11 : 4);
        });
      } else { rolando = true; const k = Math.min(1.9, .85 + .26 * (ritmo || 1)); if (gol) comemorar(dt); else jogar(dt, k); }
      J.forEach((q, n) => { const [x, z] = px(q.x, q.y); G.mover(n, x, chao, z, q.rumo, esc); sombra.setMatrixAt(n, M.makeTranslation(x, chao + .02 * esc, z)); });
      const [x, z] = px(B.x, B.y); bola.position.set(x, chao + (.17 + B.z) * esc, z); sombra.setMatrixAt(25, M.makeScale(.4, 1, .4).setPosition(x, chao + .02 * esc, z)); sombra.instanceMatrix.needsUpdate = true; G.andou(); G.quadro(t, 0);
    },
    gol(time) { gol = { time, t: 0, y: (r() - .5) * 5, lado: r() < .5 ? 1 : -1 }; },
    fim() { G.fim(); g.removeFromParent(); for (const o of [sombra, bola]) { o.geometry.dispose(); o.material.dispose(); } sombra.dispose(); },
  };
}
