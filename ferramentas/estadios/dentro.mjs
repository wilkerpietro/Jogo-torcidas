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
