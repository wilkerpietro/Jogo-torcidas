/* O DIA DE JOGO DO LADO DE FORA (dono, 28/12/2026: "Então você vai fazer inclusive os detalhes de dia de jogo do lado de fora: barraquinha, espetinho, etc").

   `diaDeJogo(ficha, quarteirao, cores)` devolve as peças (a chave `pecas` da ficha: [nome, u, v, rumo, cores]) que enchem a calçada do quarteirão do estádio:
   · em cada entrada: as catracas, o funil de gradil, as tendas de revista; na da casa, a bilheteria; na visitante, a polícia (viatura, van do choque, cavalaria);
   · na calçada, pra cada lado das entradas da casa, a fila de barracas: espetinho, cerveja, camisa, pipoca, caldo, isopor, mesa de plástico;
   · e a miudeza: banheiro químico, lixeira, saco de lixo, cone, orelhão, placa.
   Tudo cabe dentro do meio-fio (`quarteirao.contorno`), desvia dos blocos do estádio e das outras peças, e deixa livre o corredor de cada entrada. O sorteio é sempre o
   mesmo pro mesmo estádio. O que a ficha puser em `pecas` vem primeiro, e o sorteado desvia dele; `diaDeJogo: false` na ficha desliga. */
import { PECAS } from '../../cenario3d/dados/pecas3d/_catalogo.js';
import { daRua } from './fachadas_rua.mjs';
import { GRANDES } from './dentro.mjs';
const RAD = Math.PI / 180;
/* AS ENTRADAS DA FICHA, ou, na falta delas, OS PORTÕES QUE O DONO MARCOU na prancheta (marcas_do_dono.mjs), passados pro quadro da ficha: o rumo do mapa pode ser o oposto, e
   o meio do campo pode não cair no centro das marcas. Ficam de fora os estádios em que a sessão dos arredores já fez o quarteirão */
const DOS_ARREDORES = new Set(['estadio-presidente-vargas', 'estadio-vila-belmiro']);   /* (o Castelão entrou em 28/12/2026: o dono mandou refazer a imagem de dentro com a ficha de agora) */
export function comEntradas(ficha, marcas, ajustes) { const id = ficha.id.split('@')[0]; if (ficha.entradas || DOS_ARREDORES.has(id)) return ficha.entradas ? daRua(ficha) : null; const m = ((marcas || {})[id] || ficha.marcas); if (!m || !m.pontos) return null;
  const g = (m.rumo - (ficha.norte == null ? m.rumo : ficha.norte)) * RAD, c = Math.cos(g), s = Math.sin(g), [mu, mv] = ({ ...(ficha.ajusteArredores || {}), ...((ajustes || {})[id] || {}) }).meioDoCampo || [0, 0];
  const pontos = m.pontos.filter(p => p.k === 'entrada').map(p => ({ k: 'entrada', de: p.de, u: p.u * c - p.v * s - mu, v: p.u * s + p.v * c - mv })); return pontos.length ? daRua({ ...ficha, entradas: { rumo: ficha.norte, pontos } }) : null; }
const dentroDe = (P, u, v) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, b] = P[i], [c, e] = P[j]; if ((b > v) !== (e > v) && u < (c - a) * (v - b) / (e - b) + a) d = !d; } return d; };
/* o ponto mais perto na volta do quarteirão, e a normal pra fora dali */
const naBeira = (P, u, v) => { let m = null, s = 0; for (let i = 0; i < P.length; i++) { const [a, b] = P[i], [c, e] = P[(i + 1) % P.length], L = Math.hypot(c - a, e - b) || 1e-6, t = Math.max(0, Math.min(1, ((u - a) * (c - a) + (v - b) * (e - b)) / (L * L))), x = a + (c - a) * t, y = b + (e - b) * t, d = Math.hypot(x - u, y - v);
    if (!m || d < m.d) { let nx = (e - b) / L, ny = -(c - a) / L; if (dentroDe(P, x + nx * 0.5, y + ny * 0.5)) { nx = -nx; ny = -ny; } m = { d, x, y, nx, ny, s: s + t * L }; } s += L; } m.volta = s; return m; };
/* o ponto da volta a `s` metros do começo, `rec` metros pra dentro do meio-fio */
const naVolta = (P, s, rec) => { let T = 0; const n = P.length, L = P.map(([a, b], i) => Math.hypot(P[(i + 1) % n][0] - a, P[(i + 1) % n][1] - b)), V = L.reduce((x, y) => x + y, 0); s = ((s % V) + V) % V;
  for (let i = 0; i < n; i++) { if (s <= T + L[i] || i === n - 1) { const t = (s - T) / L[i], [a, b] = P[i], [c, e] = P[(i + 1) % n], x = a + (c - a) * t, y = b + (e - b) * t; let nx = (e - b) / L[i], ny = -(c - a) / L[i]; if (dentroDe(P, x + nx * 0.5, y + ny * 0.5)) { nx = -nx; ny = -ny; } return { x: x - nx * rec, y: y - ny * rec, nx, ny, quina: Math.min(s - T, T + L[i] - s) }; } T += L[i]; } };
export function diaDeJogo(ficha, quarteirao, cores) {
  const feitas = ficha.pecas || []; if (ficha.diaDeJogo === false || !quarteirao || !quarteirao.contorno || !ficha.entradas) return feitas;
  const P = ficha.feira || quarteirao.feira || quarteirao.contorno, [C1, C2] = cores && cores.length ? [cores[0], cores[1] || '#f0efe9'] : ['#b3201b', '#f0efe9'], out = [], ocup = [], corr = [];
  let s0 = 0; for (const c of ficha.id) s0 = (s0 * 31 + c.charCodeAt(0)) % 2147483647; s0 = s0 || 7; const R = () => (s0 = s0 * 16807 % 2147483647) / 2147483647, um = l => l[Math.floor(R() * l.length)];
  /* o que já está no chão: os blocos do estádio (os que chegam ao chão e têm corpo) e o próprio estádio */
  const caixas = (ficha.blocos || []).filter(b => !(b.y > 2.4) && b.h > 0.3 && !b.cobertura).map(b => { const g = (b.giro || 0) * RAD; return { u: b.u, v: b.v, w: b.w / 2, d: b.d / 2, c: Math.cos(g), s: Math.sin(g) }; });
  /* (e o que a ficha põe em volta: casa, prédio, piscina, quadra, estacionamento, tronco de árvore marcada) */
  const troncos = []; for (const e of ficha.entorno || []) { const cx = (u, v, w, d, g) => caixas.push({ u, v, w: w / 2, d: d / 2, c: Math.cos((g || 0) * RAD), s: Math.sin((g || 0) * RAD) });
    if (e.tipo === 'casas') for (let i = 0; i < (e.nu || 1); i++) for (let j = 0; j < (e.nv || 1); j++) cx(e.u + (i - ((e.nu || 1) - 1) / 2) * e.passo, e.v + (j - ((e.nv || 1) - 1) / 2) * e.passo, e.passo * 0.84 + 0.8, e.passo * 0.84 + 0.8); else if (e.tipo === 'predios') for (const q of e.lista || []) cx(q[0], q[1], q[2], q[3]);
    else if (['predio', 'piscina', 'quadra', 'estacionamento', 'agua'].includes(e.tipo)) cx(e.u, e.v, e.w, e.d, e.giro); else if (e.tipo === 'cupula') cx(e.u, e.v, e.r * 2, e.r * 2); else if (e.tipo === 'arvores' && e.pts) for (const q of e.pts) troncos.push([q[0], q[1]]); }
  for (const q of ficha.refletores || []) troncos.push([q[0], q[1]]);
  const bate = (u, v, r) => caixas.some(b => { const x = u - b.u, y = v - b.v, p = Math.abs(x * b.c + y * b.s) - b.w, q = Math.abs(-x * b.s + y * b.c) - b.d; return p < r && q < r; }) || troncos.some(t => Math.hypot(t[0] - u, t[1] - v) < r + 0.5);
  const raioNo = (c, a) => c.forma === 'raios' ? c.raios[Math.round(a * 2) % 720] : c.forma === 'elipse' ? 1 / Math.sqrt(Math.cos(a * RAD) ** 2 / c.a ** 2 + Math.sin(a * RAD) ** 2 / c.b ** 2) : Math.min(c.a / Math.max(1e-6, Math.abs(Math.cos(a * RAD))), c.b / Math.max(1e-6, Math.abs(Math.sin(a * RAD))));
  /* (o lado aberto, sem arquibancada: até a beira do primeiro lance é campo e pista) */
  const noEstadio = (u, v, r) => { const a = ((Math.atan2(v, u) / RAD) % 360 + 360) % 360, d = Math.hypot(u, v), k0 = raioNo(ficha.aneis[0].dentro, a); if (k0 < 200 && d < k0 + r + 2) return true; if (ficha.casca && d < raioNo(ficha.casca, a) + r) return true;   /* (`casca`: a parede de fora, onde ela passa da arquibancada) */
    return ficha.aneis.some(n => { const k = raioNo(n.fora, a); return n.trechos.some(t => t.tipo !== 'vazio' && t.fora == null && ((a - t.de) % 360 + 360) % 360 <= t.ate - t.de) && k < 200 && d < k + r; }); };
  const cabe = (u, v, r, livre = true) => { if (!dentroDe(P, u, v) || bate(u, v, r) || noEstadio(u, v, r * 0.8)) return false; if (ocup.some(o => Math.hypot(o[0] - u, o[1] - v) < o[2] + r)) return false; return !livre || !corr.some(c => { const x = u - c.u, y = v - c.v, p = x * c.cx + y * c.cy, q = Math.abs(-x * c.cy + y * c.cx); return p > -3 && p < c.L + 6 && q < 4.4 + r; }); };
  const raio = n => { const p = PECAS[n]; return Math.min(p.comp, p.larg) / 2 + (Math.max(p.comp, p.larg) - Math.min(p.comp, p.larg)) / 4 + 0.15; };
  const por = (n, u, v, g, o = {}, livre = true, r = null) => { r = r == null ? raio(n) : r; if (!cabe(u, v, r, livre)) return false; ocup.push([u, v, r]); out.push([n, u, v, g, o]); return true; };
  for (const q of feitas) ocup.push([q[1], q[2], raio(q[0])]);
  const E = ficha.entradas.pontos.map((p, i) => { const b = naBeira(P, p.u, p.v), dentro = dentroDe(P, p.u, p.v), D = dentro ? b.d : 0, k = D > 3 ? [(b.x - p.u) / b.d, (b.y - p.v) / b.d] : [b.nx, b.ny], L = Math.max(3, Math.min(20, D)), base = dentro ? [p.u, p.v] : [b.x - b.nx * 3, b.y - b.ny * 3]; return { i, vis: p.de === 'visitante', u: base[0], v: base[1], cx: k[0], cy: k[1], L, b, g: Math.atan2(k[1], k[0]) / RAD }; });
  corr.push(...E);
  for (const e of E) { const at = (x, y) => [e.u + e.cx * x - e.cy * y, e.v + e.cy * x + e.cx * y], vai = (n, x, y, g, o, r) => { const [u, v] = at(x, y); return por(n, u, v, e.g + (g || 0), o || {}, false, r); };
    /* a boca: as catracas, as duas tendas de revista e o funil de gradil */
    if (e.L >= 6) { vai('catracas', 1.8, 0, 0, {}, 0.6); vai('tenda_revista', 7.2, -1.9, 0, { cor: e.vis ? '#3a4048' : C1, cor2: e.vis ? '#3a4048' : C1 }, 0.9); vai('tenda_revista', 7.2, 1.9, 0, { cor: e.vis ? '#3a4048' : C1, cor2: e.vis ? '#3a4048' : C1 }, 0.9);
      for (const s of [-1, 1]) for (let k = 0; k * 2.06 < Math.min(12, e.L - 1); k++) vai('gradil', 1 + k * 2.06, s * (3.7 + k * 0.1), 90 + s * 3, {}, 0.25); }
    else for (const s of [-1, 1]) for (let k = 0; k < 4; k++) vai(k % 2 ? 'gradil_leve' : 'gradil', 1.6, s * (3.2 + k * 2.06), 0, {}, 0.4);
    const Y = l => l.some(y => vai('bilheteria', 2.4, y, 0, { cor: '#e6e4dc', cor2: C1 }, 2.6)); if (!e.vis && e.L >= 5) Y([9, -9, 12.5, -12.5, 16]);
    if (e.vis) { const lado = R() < 0.5 ? 1 : -1; for (const [n, x, y, g] of [['choque_van', 4, 8.6, 90], ['viatura', 4.6, 15, 88], ['viatura_picape', 8.6, 12, 92], ['base_movel', 5, -10, 90], ['cavalaria', 9.4, 6.4, 20], ['cavalaria', 9.4, 8.2, -10], ['moto_pm', 9, -6, 60], ['barreira', 11, 5.6, 0], ['barreira', 11, -5.6, 0]]) vai(n, Math.min(x, Math.max(1.6, e.L - 1.6)), y * lado, g) || vai(n, Math.min(x, Math.max(1.6, e.L - 1.6)), -y * lado, g); }
    else { vai(GRANDES.has(ficha.id.split('@')[0]) ? 'viatura' : 'viatura_hatch', Math.max(1.8, e.L - 2), 24 * (e.i ? 1 : -1), 90); vai('isopor', 5, 6.2, 0); vai('isopor', 6.4, -6.4, 0); }
    /* o totem da entrada e, na principal, os três mastros; na da visitante, a placa pendurada no alto da frente das tendas */
    if (!e.vis) { [10.4, -10.4, 14, -14].some(y => vai('totem_entrada', Math.min(3, e.L - 1), y, 0, { cor: C1 })); if (e.i === 0 && e.L >= 5) [18, -18, 22, -22].some(y => vai('mastros', 2.2, y, 0, { cor: C1, cor2: C2 })); } else if (e.L >= 6) { const [u, v] = at(8.75, 0); out.push(['placa_visitante', u, v, e.g, { y: 2.55 }]); }
    vai('cone', 2.6, 5.4, 0, {}, 0.2); vai('cone', 2.6, -5.4, 0, {}, 0.2); }
  /* OS CARROS DA PORTA (29/12/2026; as peças que ninguém usava): a ambulância perto da entrada principal, encostada na guia; do lado da visitante, o ônibus do choque nos estádios grandes e o micro-ônibus da
     caravana nos outros; e o número do portão no alto das tendas da casa (o da visitante já tem a placa dela). Tudo fora do corredor das entradas */
  const grande = GRANDES.has(ficha.id.split('@')[0]), AO_LADO = d0 => Array.from({ length: 20 }, (_, k) => [d0 + k * 4, -d0 - k * 4]).flat();
  for (const e of E) { const para = (n, ds, rec, o) => ds.some(d => { const w = PECAS[n].comp, q = naVolta(P, e.b.s + d, PECAS[n].larg / 2 + rec); return q.quina > w / 2 && por(n, q.x, q.y, Math.atan2(q.nx, -q.ny) / RAD, o || {}, true, PECAS[n].larg / 2 + (w - PECAS[n].larg) / 3); });
    if (e.vis) { para(grande ? 'choque_onibus' : 'micro', AO_LADO(20), 0.5); if (!grande) para('van', AO_LADO(28), 0.5); }
    else { if (e.i === 0 || !E.some(x => x.i === 0 && !x.vis)) para('ambulancia', AO_LADO(14), 0.5); if (e.L >= 6) { const n = E.filter(x => !x.vis && x.i < e.i).length + 1; out.push(['placa_portao_' + Math.min(8, n), e.u + e.cx * 8.75, e.v + e.cy * 8.75, e.g, { y: 2.55 }]); } } }
  /* as barracas: na calçada, pros dois lados das entradas da casa, de frente pro estádio */
  const LONA = [[C1, C2], ['#b3201b', '#f0efe9'], [C2, C1], ['#e8b21a', '#b3201b'], ['#1d5fa8', '#f0efe9'], ['#2f7a45', '#f0efe9']], TIPOS = ['espetinho', 'cerveja', 'camelo', 'isopor', 'espetinho', 'pipoca', 'mesa_sol', 'varal_camisas', 'banca_caldo', 'lanche', 'cerveja', 'mesa_bar', 'barraca_pastel', 'camelo', 'barraca_milho', 'barraca_coco', 'isopor', 'espetinho', 'barraca_churros'];
  let k = Math.floor(R() * TIPOS.length);
  for (const e of E) { const alc = e.vis ? 26 : 62; for (const s of [-1, 1]) for (let d = 9; d < alc; ) { const n = TIPOS[k++ % TIPOS.length], w = PECAS[n].larg, q = naVolta(P, e.b.s + s * (d + w / 2), Math.max(1.5, PECAS[n].comp / 2 + 0.5)), g = Math.atan2(-q.ny, -q.nx) / RAD, L = um(LONA), clube = n === 'camelo' || n === 'varal_camisas';
      /* (na calçada estreita, onde a barraca não cabe entre o muro e o meio-fio, entra o que é pequeno: isopor, pipoca, espetinho de carrinho) */
      const poe = R() < (e.vis ? 0.4 : 0.84) && q.quina > w / 2, tenta = [n, ...['pipoca', 'barraca_churros', 'isopor', 'mesa_bar'].sort((x, y) => (x + k).charCodeAt(1) - (y + k).charCodeAt(2))]; let deu = false;
      for (let t = 0; poe && !deu && t < tenta.length; t++) { const m = tenta[t], z = t ? naVolta(P, e.b.s + s * (d + w / 2), Math.max(0.75, PECAS[m].comp / 2 + 0.2)) : q; deu = por(m, z.x, z.y, g + R() * 8 - 4, clube ? { cor: C1, cor2: C2 } : { cor: L[0], cor2: L[1] }) && !t; if (!deu && t && ocup.length && ocup[ocup.length - 1][0] === z.x) break; }
      if (deu) { if (R() < 0.4) { const t = naVolta(P, e.b.s + s * (d + w / 2), 5.2); por(um(['mesa_bar', 'mesa_sol', 'isopor', 'lixeira', 'churrasqueira', 'caixa_som', 'engradados']), t.x, t.y, g + R() * 60 - 30, { cor: L[0], cor2: L[1] }); } }
      d += w + 0.7 + R() * 1.6; } }
  /* A REDE NA CALÇADA: em todo lugar das fotos da rua há poste e fio. Um poste a cada 30 m, a meio metro da guia, com a luminária pra rua, em dois dos quatro rumos de rua
     do quarteirão; o fio entre os que ficaram de pé */
  { const lados = [Math.floor(R() * 4), 0]; lados[1] = (lados[0] + 1) % 4; for (const G of quarteirao.guia || []) { let ant = null, i = 0, t = 0, p = G[0]; const pts = [];
      for (let k = 0; k < G.length - 1; k++) { const [a, b] = G[k], [c, d] = G[k + 1], L = Math.hypot(c - a, d - b); for (let s = 0; s < L; s += 0.25) pts.push([a + (c - a) * s / L, b + (d - b) * s / L, (c - a) / L, (d - b) / L]); }
      for (const q of pts) { if (ant && Math.hypot(q[0] - ant[0], q[1] - ant[1]) < 30) continue; if (!ant && t++ < 24) continue; let nx = -q[3], ny = q[2]; if (dentroDe(quarteirao.contorno, q[0] + nx * 0.6, q[1] + ny * 0.6)) { nx = -nx; ny = -ny; }
        const rumo = Math.atan2(ny, nx) / RAD, quad = Math.floor(((rumo + 45) % 360 + 360) % 360 / 90), u = q[0] - nx * 0.55, v = q[1] - ny * 0.55; const de = ant; ant = [q[0], q[1], u, v, false];
        if (!lados.includes(quad) || caixas.some(b => { const x = u - b.u, y = v - b.v; return Math.abs(x * b.c + y * b.s) < b.w + 0.3 && Math.abs(-x * b.s + y * b.c) < b.d + 0.3; }) || ocup.some(o => Math.hypot(o[0] - u, o[1] - v) < o[2] + 0.3) || corr.some(c => { const x = u - c.u, y = v - c.v; return x * c.cx + y * c.cy > 0 && Math.abs(-x * c.cy + y * c.cx) < 3.4 && x * c.cx + y * c.cy < c.L + 3; })) continue;
        ant[4] = true; ocup.push([u, v, 0.35]); out.push([i++ % 4 === 1 ? 'poste_trafo' : 'poste_rede', u, v, rumo - 90]); if (de && de[4]) { const dx = u - de[2], dy = v - de[3], D = Math.hypot(dx, dy); if (D > 28.6 && D < 31.4) out.push(['fiacao_30', (u + de[2]) / 2, (v + de[3]) / 2, Math.atan2(dy, dx) / RAD]); } } } }
  /* a miudeza, espalhada pela volta inteira do quarteirão */
  const V = naBeira(P, P[0][0], P[0][1]).volta, SOLTAS = ['lixeira', 'placa_proibido', 'sacos_lixo', 'orelhao', 'banheiros', 'lixeira', 'container_lixo', 'bicicletario', 'banco_madeira', 'frades', 'cacamba', 'banca_jornal', 'floreira', 'hidrante', 'faixa_gradil', 'banco_concreto', 'grades_pilha', 'motos_fila'];
  for (let d = R() * 10, i = Math.floor(R() * 9); d < V; d += 11 + R() * 12, i++) { const n = SOLTAS[i % SOLTAS.length], q = naVolta(P, d, Math.max(0.9, PECAS[n].comp / 2 + 0.35)), g = Math.atan2(-q.ny, -q.nx) / RAD; if (q.quina > PECAS[n].larg / 2 + 0.4) por(n, q.x, q.y, g, n === 'faixa_gradil' ? { cor: C1, cor2: C2 } : {}); }
  /* (`piso`: a esplanada elevada; o que cai dentro dela sobe) */
  if (ficha.piso) for (const q of out) if (dentroDe(ficha.piso.contorno, q[1], q[2])) q[4] = { ...(q[4] || {}), y: ((q[4] || {}).y || 0) + ficha.piso.h };
  return [...feitas, ...out];
}
/* A CALÇADA do quarteirão (`guia`: só onde ele encosta em rua): a guia branca e a faixa de `larg` metros pra dentro, pra cena de fora saber onde acaba o que é do estádio */
export function calcadaDoQuarteirao(quarteirao, larg = 3, nivel = 0) { const P = quarteirao && quarteirao.contorno, out = []; if (!P) return out;
  for (const G of quarteirao.guia || [[...P, P[0]]]) { const L = [0]; for (let i = 1; i < G.length; i++) L.push(L[i - 1] + Math.hypot(G[i][0] - G[i - 1][0], G[i][1] - G[i - 1][1])); const V = L[L.length - 1], m = Math.max(1, Math.round(V / 3)); let k = 0; const a = [], b = [], c = [];
    const nor = q => { const [x, y] = G[q], [z, w] = G[q + 1], l = Math.hypot(z - x, w - y) || 1, nx = (w - y) / l, ny = -(z - x) / l, mx = (x + z) / 2, my = (y + w) / 2; return dentroDe(P, mx + nx * 0.4, my + ny * 0.4) ? [nx, ny] : [-nx, -ny]; }, N = G.slice(1).map((_, q) => nor(q));
    for (let i = 0; i <= m; i++) { const s = V * i / m; while (k < N.length - 1 && L[k + 1] < s) k++; const t = (s - L[k]) / Math.max(1e-6, L[k + 1] - L[k]), x = G[k][0] + (G[k + 1][0] - G[k][0]) * t, y = G[k][1] + (G[k + 1][1] - G[k][1]) * t, o = s - L[k] < 1.5 && k ? N[k - 1] : L[k + 1] - s < 1.5 && k < N.length - 1 ? N[k + 1] : N[k]; let nx = N[k][0] + o[0], ny = N[k][1] + o[1]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l; a.push([x, y]); b.push([x + nx * 0.2, y + ny * 0.2]); c.push([x + nx * larg, y + ny * larg]); }
    const pt = (z, h) => [z[0], z[1], h + nivel], vira = ((G[1][0] - G[0][0]) * N[0][1] - (G[1][1] - G[0][1]) * N[0][0]) < 0, o = l => vira ? l.map(r => r.slice().reverse()) : l;
    out.push({ cor: '#c9c6bd', malha: o(a.map((z, i) => [pt(z, 0.02), pt(z, 0.16), pt(b[i], 0.16)])) }, { cor: i => i % 2 ? '#aaa69c' : '#a19d93', malha: o(b.map((z, i) => [pt(z, 0.15), pt(c[i], 0.13)])) }); }
  return out; }
/* A PEGADA NO CHÃO de cada peça (pra cena de fora travar o andar): [[u, v], ...] por polígono, já no lugar e no rumo */
export const pegadasDe = pecas => pecas.flatMap(([n, u, v, g, o]) => { const c = Math.cos((g || 0) * RAD), s = Math.sin((g || 0) * RAD), e = (o && o.escala) || 1; return ((PECAS[n] || {}).pegada || []).map(P => P.map(([x, y]) => [u + (x * c - y * s) * e, v + (x * s + y * c) * e])); });
