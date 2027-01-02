/* =========================================================
   O ASSALTO NA ESTRADA, NO JEITO DO GTA 6 (02/01/2027)

   Por cima do motor do assalto do jogo (`cenario3d/js/assalto.js`, sem mexer nele). O que muda é como se toma o caixa:

   1. APONTAR (segurado) pra atendente, à vista e a até 7 m: ela levanta as mãos e o medo dela sobe. AMEAÇAR sobe mais
      depressa, mas faz barulho.
   2. Com o medo cheio, ela mesma abre o caixa e ENCHE A SACOLA, maço por maço. Parou de apontar, ela para; e se for
      corajosa, aperta o alarme.
   3. Sacola na mão, dá pra pedir o CÓDIGO DO COFRE. Ela fala quase sempre; se não falar, o cofre abre na força, bem mais devagar.
   4. A GRAVAÇÃO das câmeras fica na sala de trás: quem não leva sai reconhecido.
   5. Fuga: ela liga pra polícia assim que você sai (1 estrela); reconhecido na gravação, mais uma; se a PM chegou a te ver, mais uma; e a parada fica fechada uns dias.
   A casa abandonada não tem ninguém: é só revirar.
   ========================================================= */
import { criarAssalto, passoAssalto } from '../../cenario3d/js/assalto.js';
export const REGRA = { alcance: 7, medo: 0.42, ameaca: 0.3, ameacaCada: 1.2, barulho: 6, macos: 4, maco: 1.3, larga: 1.6, codigo: 0.85, comCodigo: 1.4, fechada: 3 };
const perto = (a, x, z) => Math.hypot(a.x - x, a.y - z);

export function criarNaEstrada(mapa, cfg) { const J = criarAssalto(mapa, cfg), r = J.rnd; J.est = { medo: 0, macos: 0, tMaco: 0, tAmeaca: -9, largou: 0, sacola: false, codigo: null, corajosa: r() < (cfg.corajosa ?? 0.2), fala: r() < REGRA.codigo, item: [], estado: 'normal' }; J.est.ela = J.povo.find(o => o.papel === 'caixa') || null; return J; }

export function passoNaEstrada(J, dt, ent = {}) { const S = J.est, R = REGRA, M = J.M, L = J.lider, ela = S.ela, e = { ...ent }, antes = new Set(J.saque.filter(s => s.vazio).map(s => s.id)); J.dicaEstrada = '';
  if (ela && !S.sacola && !J.fim) { const caixa = J.saque.find(s => s.dono === 'caixa' && !s.vazio && (s.id === 'caixa' || s.id === 'gaveta')), mira = !!ent.apontar && L.vivo && !ela.fora && ela.estado !== 'fugindo' && perto(L, ela.x, ela.y) < R.alcance * M && J.G.enxerga(L.x, L.y, ela.x, ela.y);
    if (mira) { S.largou = 0; if (!J.anunciado) e.anunciar = true; L.rumo = Math.atan2(ela.x - L.x, ela.y - L.y); S.estado = S.medo < 1 ? 'mãos ao alto' : 'enchendo a sacola';
      if (ent.ameacar && J.t - S.tAmeaca > R.ameacaCada) { S.tAmeaca = J.t; S.medo += R.ameaca; J.exposicao = Math.min(100, J.exposicao + R.barulho); J.aviso('"ANDA LOGO! ENCHE A SACOLA!"', '#ffd35a'); }
      if (S.medo < 1) S.medo = Math.min(1, S.medo + R.medo * dt); else if (caixa) { S.tMaco += dt; if (S.tMaco >= R.maco) { S.tMaco = 0; S.macos++; const v = Math.round(caixa.valor / R.macos); J.butim += v; L.carrega += v; J.aviso('Maço na sacola: +R$ ' + v.toLocaleString('pt-BR'), '#9be7a0'); if (S.macos >= R.macos) { caixa.vazio = true; S.sacola = true; S.estado = 'entregou a sacola'; J.aviso('Ela entregou a sacola.', '#9be7a0'); } } }
      e.acao = false; }
    else if (J.anunciado) { S.largou += dt; S.estado = 'esperando'; if (S.largou > R.larga && S.corajosa && !J.alerta && !S.apertou) { S.apertou = true; J.silencio = J.t; J.aviso('Ela apertou o alarme quando você parou de apontar!', '#ff5252'); } } }
  /* o código: depois da sacola, com ela à vista */
  if (S.sacola && ent.pedirCodigo && S.codigo == null && ela && perto(L, ela.x, ela.y) < R.alcance * M) { S.codigo = S.fala; const c = J.saque.find(s => s.codigo); if (S.fala && c) c.tempo = R.comCodigo; J.aviso(S.fala ? '"É 1-9-1-2, pelo amor de Deus!" O cofre abre na hora.' : '"Só o dono sabe o código." Só na força.', '#ffd35a'); }
  passoAssalto(J, dt, e);
  for (const s of J.saque) if (s.vazio && !antes.has(s.id) && s.item) { S.item.push(s.item); J.aviso('Levou: ' + s.item, '#9be7a0'); }
  return J; }

/* o que fica depois: procurado (0 a 5), se te reconheceram, e quantos dias a parada fica fechada */
export function saldo(J) { const filmou = J.cameras.length > 0 && !J.camerasDesligadas && J.anunciado, caiu = J.equipe.some(d => d.preso); return { levou: J.butim, itens: J.est.item, reconhecido: filmou, procurado: Math.min(5, (J.est.ela && J.anunciado ? 1 : 0) + (filmou ? 1 : 0) + (J.pmChegou ? 1 : 0)), fechada: J.est.ela && J.anunciado ? REGRA.fechada : 0, preso: caiu, fim: J.fim }; }
