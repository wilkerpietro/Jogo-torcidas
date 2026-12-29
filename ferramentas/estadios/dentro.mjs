/* A BEIRA DO CAMPO, com as peças da sessão dos modelos (docs/secoes/dentro-do-estadio.md; dono, 28/12/2026: "aplique as peças de dentro do estádio nas fichas, pela chave pecas").
   `beiraDoCampo({...})` devolve a lista pra chave `pecas` da ficha. Metros do meio do campo; o campo é 105 × 68. A frente das peças olha pro campo; `dentro: true` diz ao gerador que a
   peça fica no nível do gramado (nos estádios de campo enterrado, o chão de fora é mais alto).
     muro    o meio-tamanho do retângulo do muro da frente [a, b, raio do canto]: nada passa dele
     bancos  o lado dos bancos, +1 (v > 0) ou -1, e os dois `u` do meio de cada um
     cores   as duas do clube */
const D = o => ({ dentro: true, y: 0.12, ...o });
/* uma fila de módulos entre x0 e x1, com vãos [de, ate]; `f(x, i)` faz a peça */
const FILA = (x0, x1, passo, f, vaos = []) => { const n = Math.floor((x1 - x0) / passo + 0.01), o = (x0 + x1 - n * passo) / 2; return Array.from({ length: n }, (_, i) => o + passo * (i + 0.5)).filter(x => !vaos.some(([a, b]) => x + passo / 2 > a && x - passo / 2 < b)).map(f); };
export function beiraDoCampo({ muro, bancos = { lado: -1, u: [-13, 13] }, cores = ['#1b2a4a', '#c8302a'], placas = 'led', banco = 'banco_reservas', trave = 'trave_gol', tunel = true, mais = [] }) {
  const [a, b, r] = muro, s = bancos.lado, [c1, c2] = cores, P = placas === 'led' ? 'placa_led_' : 'placa_jogo_', L = placas === 'led' ? 6 : 5, k = i => P + (i % 6 + 1), vF = Math.min(b - 1.6, 38.4), uF = Math.min(a - 2, 58.6), reta = Math.min(a - r, 48), topo = Math.min(b - r, 27);
  const olha = s > 0 ? -90 : 90, vB = s * (b - 1.7), entre = Math.max(...bancos.u.map(Math.abs)) + 6;
  return [
    ...[1, -1].map(g => [trave, g * 52.5, 0, g > 0 ? 180 : 0, D({})]), ...[1, -1].flatMap(g => [1, -1].map(h => ['bandeira_escanteio', g * 52.5, h * 34, g > 0 ? 200 : 20, D({ cor: c2 })])),
    /* as placas: a lateral da frente das câmeras inteira, o fundo dos dois gols e as pontas da lateral dos bancos */
    ...FILA(-reta, reta, L, (u, i) => [k(i), u, -s * vF, s > 0 ? 90 : -90, D({ cor: c1 })]), ...[1, -1].flatMap(g => FILA(-topo, topo, L, (v, i) => [k(i + (g > 0 ? 2 : 5)), g * uF, v, g > 0 ? 180 : 0, D({ cor: c1 })])),
    ...FILA(-reta, reta, L, (u, i) => [k(i + 3), u, s * vF, olha, D({ cor: c1 })], [[-entre - 12, entre + 8]]),
    ...bancos.u.map(u => [banco, u, vB, olha, D({ cor: c1, cor2: c2 })]), ['mesa_arbitro', 4.4, s * 36.6, olha, D({ cor: c1, cor2: c2 })], ...(tunel ? [['tunel_vestiario', 0, s * (b - 2.8), olha, D({ cor: c1, cor2: c2, escala: 0.92 })]] : []),
    ['carrinho_maca', -entre - 4, s * (b - 2.2), 0, D({})], ['painel_entrevista', -entre - 9, s * (b - 1.3), olha, D({})], ['material_treino', entre + 3.5, s * (b - 2.4), 0, D({})],
    ...[1, -1].flatMap(g => [['tapete_jogo', g * 54.4, 9.6, 0, D({})], ['tapete_jogo', g * 54.4, -9.6, 0, D({})], ['camera_tv', g * 56.2, g * 15.5, g > 0 ? 200 : 20, D({})]]), ['camera_tv', 0, -s * 36.4, -olha, D({})], ['pedestal_bola', -2.2, s * 34.9, olha, D({ cor: c2 })], ['bola', 0, 0, 0, D({ y: 0.14 })],
    ...mais ];
}
/* o guarda-corpo de vidro na frente de um anel, no contorno de canto redondo {a, b, r}, de `a0` a `a1` graus (sem dar a volta no zero), na altura `y` */
export function guardaCorpo({ a, b, r }, a0, a1, y) { const pts = [], q = [[a - r, b - r, 0], [r - a, b - r, 90], [r - a, r - b, 180], [a - r, r - b, 270]]; for (const [cx, cy, g] of q) for (let i = 0; i <= 24; i++) { const t = (g + 90 * i / 24) * Math.PI / 180; pts.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); } pts.push(pts[0]);
  const o = []; let ant = pts[0]; for (let i = 1; i < pts.length; i++) { const [x0, y0] = pts[i - 1], [x1, y1] = pts[i], Lg = Math.hypot(x1 - x0, y1 - y0); for (let t = 0; t < Lg; t += 0.1) { const p = [x0 + (x1 - x0) * t / Lg, y0 + (y1 - y0) * t / Lg]; if (Math.hypot(p[0] - ant[0], p[1] - ant[1]) < 3) continue;
    const u = (p[0] + ant[0]) / 2, v = (p[1] + ant[1]) / 2, g = (Math.atan2(v, u) * 180 / Math.PI + 360) % 360; if (g > a0 && g < a1) o.push(['guarda_corpo', u, v, Math.atan2(p[1] - ant[1], p[0] - ant[0]) * 180 / Math.PI + 90, D({ y })]); ant = p; } } return o; }
/* A MESMA BEIRA EM QUALQUER FICHA (dono, 28/12/2026: "ficou bonito [...] faça os outros estádios"): `comDentro(ficha)` mede o que sobra entre a linha e a beira do primeiro anel e põe só o
   que cabe, sem encostar em bloco nenhum da ficha. A caixa que fazia de banco vira o banco de verdade, no mesmo lugar; o banco que a ficha já desenhou em detalhe fica. `beira: false` na ficha
   desliga; `beira: { bancos, lado, tunel, placas, trave }` ajusta. ESCOLHA MINHA: placa de LED, túnel e banco coberto nas séries A e B e nas arenas; placa inclinada e banco simples nos demais */
import { raioDe } from './estadio_lowpoly.mjs';
import { QUARTEIROES } from './quarteiroes.mjs';
import { PECAS } from '../../cenario3d/dados/pecas3d/_catalogo.js';
export const GRANDES = new Set('sul-40 castelao neo-quimica-arena arena-do-gremio arena-da-baixada allianz-parque arena-mrv arena-pantanal arena-fonte-nova arena-das-dunas maracana mineirao beira-rio independencia morumbi nilton-santos sao-januario vila-belmiro couto-pereira barradao ilha-do-retiro mangueirao serrinha oba antonio-accyoly heriberto-hulse arena-conda da-ressacada orlando-scarpelli maiao curuzu aflitos arruda alfredo-jaconi brinco-de-ouro moises-lucarelli jorge-ismael-de-biasi rei-pele presidente-vargas castelao-ma nabi-abi-chedid joaquim-portugal arena-joinville germano-kruger'.split(' ').map(i => 'estadio-' + i));
const RAD = Math.PI / 180, noArco = (a, t) => ((a - t.de) % 360 + 360) % 360 <= t.ate - t.de, angDe = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
const caixaBanco = (b, l) => !b.y && !b.texto && !b.redondo && b.w >= 4.4 && b.w <= 26 && b.d >= 1.3 && b.d <= 4.2 && b.h >= 1.1 && b.h <= 2.7 && Math.abs(b.giro || 0) % 180 < 12 && Math.abs(b.u) < 44 && Math.abs(b.v) > l / 2 + 0.8 && Math.abs(b.v) < l / 2 + 25;
export function comDentro(f) {
  const pc = f.pecas || [], o = f.beira || {}, id = f.id.split('@')[0]; if (f.beira === false || pc.some(q => /^trave_gol/.test(q[0]))) return f;
  const cp = f.campo || {}, c = cp.c || 105, l = cp.l || 68, A0 = f.aneis[0], grande = GRANDES.has(id), cores = (QUARTEIROES[id] || {}).cores || ['#1b2a4a', '#c8302a'], [c1, c2] = [cores[0], cores[1] || '#e9e9e9'];
  const beira = a => { const t = A0.trechos.find(t => t.tipo !== 'vazio' && noArco(a, t)); return raioDe(a, (t && t.dentro) || A0.dentro); };
  const bancos = o.bancos === false ? [] : (f.blocos || []).filter(b => caixaBanco(b, l)), detalhe = (f.blocos || []).filter(b => !bancos.includes(b) && !b.y && b.w >= 5 && b.w <= 26 && b.h >= 1.4 && b.h <= 2.4 && Math.abs(b.u) < 40 && Math.abs(b.v) > l / 2 && Math.abs(b.v) < l / 2 + 24);
  const base = bancos.length ? bancos : detalhe, lado = o.lado || (base.length ? Math.sign(base.reduce((x, b) => x + b.v, 0)) || -1 : -1), olha = lado > 0 ? -90 : 90;
  const obst = (f.blocos || []).filter(b => !bancos.includes(b) && !b.cobertura && (b.y || 0) < 2.2 && b.h > 0.2 && Math.hypot(b.u, b.v) < 110).map(b => ({ u: b.u, v: b.v, a: b.w / 2 + 0.15, b: b.d / 2 + 0.15, g: (b.giro || 0) * RAD })), postas = [];
  const em = (q, u, v) => { const x = u - q.u, y = v - q.v, k = Math.cos(q.g), s = Math.sin(q.g); return Math.abs(x * k + y * s) < q.a && Math.abs(-x * s + y * k) < q.b; };
  const pontos = (nome, u, v, g, e) => { const p = PECAS[nome], a = p.comp / 2 * e, b = p.larg / 2 * e, k = Math.cos(g * RAD), s = Math.sin(g * RAD), r = []; for (let i = -1; i <= 1; i++) for (let j = -3; j <= 3; j++) r.push([u + k * a * i - s * b * j / 3, v + s * a * i + k * b * j / 3]); return r; };
  const cabe = (nome, u, v, g, e = 1, solto = false) => pontos(nome, u, v, g, e).every(([x, y]) => (solto || Math.hypot(x, y) < beira(angDe(x, y)) - 0.1) && (Math.abs(x) > c / 2 + 0.05 || Math.abs(y) > l / 2 + 0.05) && ![...(solto ? [] : obst), ...postas].some(q => em(q, x, y)));
  const out = [], por = (nome, u, v, g, ob = {}, solto = false) => { const e = ob.escala || 1; if (!PECAS[nome] || !cabe(nome, u, v, g, e, solto)) return false; const p = PECAS[nome]; postas.push({ u, v, a: p.comp / 2 * e + 0.1, b: p.larg / 2 * e - 0.2, g: g * RAD }); out.push([nome, u, v, g, D(ob)]); return true; };
  /* as traves e as bandeirinhas sempre entram; a rede reserva o lugar dela */
  for (const g of [1, -1]) { out.push([o.trave || (grande ? 'trave_gol' : 'trave_gol_antiga'), g * c / 2, 0, g > 0 ? 180 : 0, D({})]); postas.push({ u: g * (c / 2 + 1.2), v: 0, a: 1.3, b: 4.2, g: 0 }); for (const h of [1, -1]) out.push(['bandeira_escanteio', g * c / 2, h * l / 2, g > 0 ? 200 : 20, D({ cor: c2 })]); }
  /* os bancos: no lugar da caixa; sem banco nenhum na ficha, dois do lado de baixo */
  const troca = grande ? 'banco_reservas' : 'banco_simples'; let centros = [];
  const banco = (u, v, w, sg) => { const nome = w < 7.4 ? (grande ? 'banco_reservas_7' : 'banco_simples') : troca, L = PECAS[nome].larg, n = Math.max(1, Math.floor(w / L + 0.1)), antes = centros.length; for (let i = 0; i < n; i++) if (por(nome, u + (i - (n - 1) / 2) * (L + 0.2), v, sg > 0 ? -90 : 90, { cor: c1, cor2: c2 }, true)) centros.push(u); return centros.length > antes; };
  const saem = new Set(bancos.filter(b => banco(b.u, b.v, b.w, Math.sign(b.v))));
  if (!base.length && o.bancos !== false) for (const u of [-13, 13]) { const g = beira(angDe(u, lado * 40)) * Math.abs(Math.sin(angDe(u, lado * 40) * RAD)); banco(u, lado * Math.min(g - 1.3, l / 2 + 7), 8.2, lado); }
  const meio = Math.max(8, ...(centros.length ? centros : base.map(b => b.u)).map(Math.abs)), sobraV = s => beira(s > 0 ? 90 : 270) - l / 2, sobraU = s => beira(s > 0 ? 0 : 180) - c / 2;
  /* a mesa do árbitro, o túnel, a maca e o painel: no primeiro lugar em que couberem */
  const tenta = (nome, us, vs, g, ob) => us.some(u => vs.some(v => por(nome, u, lado * v, g, ob))), fundo = Math.min(sobraV(lado), 9);
  tenta('mesa_arbitro', [4.4, -4.4, 0], [l / 2 + 2.2, l / 2 + 1.6], olha, { cor: c1, cor2: c2 }); if (grande && o.tunel !== false) tenta('tunel_vestiario', [0, -1.5, 1.5], [l / 2 + fundo - 2.9, l / 2 + 3.6], olha, { cor: c1, cor2: c2, escala: 0.92 });
  tenta('carrinho_maca', [-meio - 9, meio + 9, -meio - 14, meio + 14], [l / 2 + Math.min(fundo - 1, 4), l / 2 + 1.6], 0, {}); if (grande) tenta('painel_entrevista', [-meio - 13, meio + 13, -meio - 18], [l / 2 + fundo - 1.2, l / 2 + 2], olha, {}); tenta('material_treino', [meio + 7.5, -meio - 7.5], [l / 2 + Math.min(fundo - 1.4, 5)], 0, {});
  /* as placas, em volta: a um metro e pouco da beira, no máximo a 4,4 m da linha */
  const led = (o.placas || (grande ? 'led' : 'jogo')) === 'led', P = led ? 'placa_led_' : 'placa_jogo_', L = led ? 6 : 5.05, ob = led ? { cor: c1 } : {}; let k = 0; const longe = s => Math.max(1, Math.min(4.4, s - 0.7));
  for (const g of [1, -1]) { for (const h of [1, -1]) por('tapete_jogo', g * (c / 2 + 1.35), h * 9.4, 0, {}); por('camera_tv', g * (c / 2 + 2.6), g * 16, g > 0 ? 200 : 20, {}); }
  for (const s of grande ? [-lado, lado] : [-lado]) for (const [x] of FILA(-Math.floor(c / 2 / L) * L, Math.floor(c / 2 / L) * L, L, x => [x])) por(P + (k++ % 6 + 1), x, s * (l / 2 + longe(sobraV(s))), s > 0 ? -90 : 90, ob);
  for (const s of [1, -1]) for (const [y] of FILA(-30.3, 30.3, L, y => [y])) por(P + (k++ % 6 + 1), s * (c / 2 + longe(sobraU(s))), y, s > 0 ? 180 : 0, ob);
  /* o guarda-corpo de vidro na frente dos anéis de cima */
  f.aneis.slice(1).forEach(n => n.trechos.forEach(t => { const h0 = (t.h || n.h || [0])[0]; if (['vazio', 'passagem'].includes(t.tipo) || h0 < 4 || t.guarda === false) return; let ant = null; const q = t.dentro || n.dentro; for (let a = t.de; a <= t.ate; a += 0.05) { const r = raioDe(((a % 360) + 360) % 360, q), p = [Math.cos(a * RAD) * r, Math.sin(a * RAD) * r]; if (!ant) { ant = p; continue; } if (Math.hypot(p[0] - ant[0], p[1] - ant[1]) < 3) continue;
    out.push(['guarda_corpo', (p[0] + ant[0]) / 2, (p[1] + ant[1]) / 2, Math.atan2(p[1] - ant[1], p[0] - ant[0]) / RAD + 90, D({ y: h0 + 0.6 })]); ant = p; } }));
  return { ...f, pecas: [...pc, ...out], blocos: (f.blocos || []).filter(b => !saem.has(b)), corrimaos: f.corrimaos == null ? !f.aneis.some(n => n.trechos.some(t => t.alcas)) : f.corrimaos };
}
