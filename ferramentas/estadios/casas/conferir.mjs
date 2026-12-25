/* =========================================================
   A CONFERÊNCIA DA FICHA, sem desenhar nada:

     node ferramentas/estadios/casas/conferir.mjs <id> [casa,casa,...]

   Lê arredores/<id>.casa_a_casa.json (e o .chao.json, se já tem), monta cada casa como a cena monta, e diz:
     - o erro de cada casa que não monta, e o aviso de cada peça que ficou sem lugar (a janela que não achou parede, o muro, a
       planta ou o portão de nome desconhecido);
     - a parede que passa da linha do muro pra cima da calçada, e quanto (o telhado medido com o beiral junto, a casa fora do
       lugar): a foto diz qual dos dois está errado;
     - no chão: a largura de cada calçada de 10 em 10 pedaços, os trechos, a peça de meio-fio longe do meio-fio e o item que
       caiu no asfalto sem dizer `na_rua`;
     - o peso (os triângulos) de cada casa.
   ========================================================= */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as N from './nucleo.mjs';
import * as C from './chao.mjs';
import * as U from './rua.mjs';
import { casa } from './casa.mjs';
const AR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'arredores'), id = process.argv[2], so = process.argv[3] ? new Set(process.argv[3].split(',')) : null;
if (!id) { console.log('uso: node ferramentas/estadios/casas/conferir.mjs <id> [casa,casa,...]'); process.exit(1); }
/* (o pouco do three que a malha usa, sem navegador) */
N.usar({ Color: class { constructor(h) { const n = parseInt(String(h).slice(1), 16); this.r = ((n >> 16) & 255) / 255; this.g = ((n >> 8) & 255) / 255; this.b = (n & 255) / 255; } }, Vector2: class { constructor(x, y) { this.x = x; this.y = y; } }, ShapeUtils: { triangulateShape: c => Array.from({ length: Math.max(0, c.length - 2) }, (_, i) => [0, i + 1, i + 2]) } });
const le = n => fs.existsSync(path.join(AR, n)) ? JSON.parse(fs.readFileSync(path.join(AR, n))) : null, fichas = (le(id + '.casa_a_casa.json') || { casas: {} }).casas, ch = le(id + '.chao.json');
let mapa = null; for (const n of [id + '.perto.mjs', id + '.osm.mjs']) if (!mapa && fs.existsSync(path.join(AR, n))) mapa = (await import(path.join(AR, n))).default;
const pts = Object.fromEntries(((mapa && mapa.predios) || []).map((p, i) => [String(p.id != null ? p.id : i), p.pts])), ruas = C.ruasDoChao((mapa && mapa.ruas) || [], ch), P = ch ? C.prepararChao(ch, ruas) : null, pesos = []; let boas = 0;
for (const [k, f0] of Object.entries(fichas)) { if (so && !so.has(k)) continue; if (!f0.formato || f0.fora) { if (so) console.log('casa ' + k + ': sem formato'); continue; } const f = Object.assign({}, f0, { contorno: f0.contorno || pts[k] || null }), g = P ? C.casaNoChao(f, P) : f, B = new N.Malha(); let pl;
  try { pl = casa(B, g, null); boas++; } catch (e) { console.log('casa ' + k + ': NÃO MONTA — ' + e.stack.split('\n').slice(0, 3).join(' | ')); continue; } pesos.push([B.n, k]); for (const a of pl.avisos || []) console.log('casa ' + k + ': ' + a);
  if (P) { let pior = 0; for (const w of pl.paredes) { if (w.z0 > 2.2 || (w.volume && /^(sacada|marquise|cobertura|tenda)$/.test(w.volume.t))) continue; for (let i = 0; i <= 8; i++) { const x = w.a[0] + (w.b[0] - w.a[0]) * i / 8, y = w.a[1] + (w.b[1] - w.a[1]) * i / 8, [u, v] = pl.q.uv(x, -y); for (const c of P.cal) if (c.c.muro && N.dentro(c.contorno(), u, v)) pior = Math.max(pior, Math.min(c.W.perto([u, v]).d, c.K.perto([u, v]).d + 9)); } } if (pior > 0.35) console.log('casa ' + k + ': a parede passa ' + pior.toFixed(1) + ' m da linha do muro, em cima da calçada'); } }
pesos.sort((a, b) => b[0] - a[0]); console.log(boas + ' casas montam · ' + pesos.reduce((s, p) => s + p[0], 0) + ' triângulos · as mais pesadas: ' + pesos.slice(0, 4).map(p => p[1] + ' (' + p[0] + ')').join(', '));
if (P && !so) { for (const c of P.cal) { const l = []; for (let i = 0; i <= 10; i++) l.push(c.larg(c.K.L * i / 10).toFixed(1)); console.log('calçada ' + (c.c.nome || '?') + ': ' + c.K.L.toFixed(0) + ' m, largura ' + l.join(' ') + ' · ' + c.trechos.map(t => t.piso + ' ' + (t.s1 - t.s0).toFixed(0)).join(', ')); for (const t of c.trechos) if (t.s1 - t.s0 < 0.6) console.log('   trecho de ' + t.piso + ' com ' + (t.s1 - t.s0).toFixed(1) + ' m: o `ate` está fora de ordem?'); }
  const B = new N.Malha(), av = [], aviso = x => av.push(x); C.desenharChao(B, P, ruas, { aviso }); const n0 = B.n, perto = (u, v) => { let m = null; for (const c of P.cal) { const r = c.K.perto([u, v]); if (!m || r.d < m.d) { const n = c.nor(c.K.t(r.s)); m = { d: r.d, s: r.s, p: c.K.p(r.s), fora: [-n[0], -n[1]] }; } } return m; }, noCanteiro = (u, v) => P.canteiros.some(c => N.dentro(c.pol, u, v));
  for (const o of ch.itens || []) { const q = o.t + ' em ' + o.u + ', ' + o.v; try { U.itemDaRua(B, o, { perto, noAlto: P.noAlto, noCanteiro, aviso }); } catch (e) { console.log(q + ': NÃO MONTA — ' + e.message); } const guia = /^(boca_de_lobo|bueiro_guia|grelha|rampa_carro)$/.test(o.t); if (guia && P.cal.length && perto(o.u, o.v).d > 1.6) console.log(q + ': a ' + perto(o.u, o.v).d.toFixed(1) + ' m do meio-fio'); else if (!guia && !o.na_rua && !P.noAlto(o.u, o.v) && !noCanteiro(o.u, o.v) && ruas.some(r => { const K = C.linha(r.pts); return r.tipo !== 'service' && K.perto([o.u, o.v]).d < r.larg / 2; })) console.log(q + ': no asfalto (sem `na_rua`)'); }
  for (const x of new Set(av)) console.log('chão: ' + x); console.log('o chão: ' + n0 + ' triângulos · ' + (ch.itens || []).length + ' itens: ' + (B.n - n0)); }
