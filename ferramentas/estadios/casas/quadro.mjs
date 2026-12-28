/* =========================================================
   DO QUADRO DO LEVANTAMENTO PRO DA CENA (25/12/2026)

   As fichas das casas (arredores/<id>.casa_a_casa.json) e do chão (.chao.json) são lidas no quadro do mapa do levantamento
   (<id>.osm.mjs), que é o das fotos do Street View. A cena é desenhada no quadro da ficha do estádio, que pode estar girado e andado
   em relação a ele (arredores_marcas.mjs: o `norte` da ficha e o `meioDoCampo` — a Vila Belmiro: 4,6 graus e 5,5 m). `lev`, no
   `arredores` da ficha: { c, s, mu, mv }. As medidas da planta de cada casa não mudam: só a parede da frente e o contorno.
   ========================================================= */
export function daCena(lev) { if (!lev) return null; const { c, s, mu, mv } = lev; return { p: q => { const x = q[0] - mu, y = q[1] - mv; return [x * c - y * s, x * s + y * c]; }, v: q => [q[0] * c - q[1] * s, q[0] * s + q[1] * c] }; }
const lista = (T, l) => l && l.map(T.p), ponto = q => Array.isArray(q) && q.length === 2 && q.every(x => typeof x === 'number');
export function casasNaCena(casas, T) { if (!T || !casas) return casas; const o = {}; for (const [k, f] of Object.entries(casas)) { const g = Object.assign({}, f); for (const c of ['frente', 'contorno']) if (g[c]) g[c] = lista(T, g[c]); if (g.desvio) g.desvio = T.v(g.desvio); o[k] = g; } return o; }
export function chaoNaCena(ch, T) { if (!T || !ch) return ch; const g = Object.assign({}, ch), um = x => ponto(x) ? T.p(x) : x, solto = o => { const q = Object.assign({}, o); if (q.u != null) [q.u, q.v] = T.p([q.u, q.v]); for (const c of ['pts', 'pol']) if (q[c]) q[c] = lista(T, q[c]); for (const c of ['de', 'ate']) q[c] = um(q[c]); for (const c of ['topo', 'rumo']) if (ponto(q[c])) q[c] = T.v(q[c]); return q; };
  if (ch.inclinacao) g.inclinacao = T.v(ch.inclinacao); if (ch.tirar) g.tirar = lista(T, ch.tirar); if (ch.ruas) { g.ruas = {}; for (const [n, l] of Object.entries(ch.ruas)) g.ruas[n] = l.map(r => Object.assign({}, r, { eixo: lista(T, r.eixo) })); }
  g.calcadas = (ch.calcadas || []).map(c => Object.assign({}, c, { fio: lista(T, c.fio) }, c.muro ? { muro: lista(T, c.muro) } : {}, c.trechos ? { trechos: c.trechos.map(t => Object.assign({}, t, { ate: um(t.ate) }, t.aves ? { aves: t.aves.map(um) } : {})) } : {}, c.rebaixos ? { rebaixos: c.rebaixos.map(r => r.map(um)) } : {}));
  for (const k of ['canteiros', 'remendos', 'pintura', 'itens']) if (ch[k]) g[k] = ch[k].map(solto); if (ch.fios) g.fios = ch.fios.map(f => Array.isArray(f) ? lista(T, f) : solto(f)); return g; }
/* a vista [u, altura, v, alvo u, alvo altura, alvo v, abertura] */
export const vistaNaCena = (V, T) => { if (!T) return V; const a = T.p([V[0], V[2]]), b = T.p([V[3], V[5]]); return [a[0], V[1], a[1], b[0], V[4], b[1], ...V.slice(6)]; };
