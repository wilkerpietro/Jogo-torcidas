/* =========================================================
   A CHEGADA AO ESTÁDIO, MONTADA A PARTIR DA FICHA (29/12/2026)

   O dono: "existem cenas que ainda não são geradas em 3d, precisamos corrigir isso". A mesma cena da foto de cima, montada em 3D, pra um estádio só: o jogo monta na hora com esta conta
   (cenario3d/js/chegada3d.js), e o mascaras3d.js confere com ela. Nada aqui depende da página.
   ========================================================= */
import { construir } from './estadio_lowpoly.mjs';
import { FICHAS } from './fichas.mjs';
import { preparar, construirArredores } from './arredores.mjs';
import { pecasDaBorda, PECAS_DA_BORDA } from './borda.mjs';
import { arredoresPadrao, COM_PADRAO } from './arredores_padrao.mjs';
import { prontas as texturasDasCasas, semRelevo } from './casas/casa.mjs';
import { daCena, casasNaCena, chaoNaCena } from './casas/quadro.mjs';
import { UNICOS, arredoresUnicos, casasNaPlanta, quarteiraoUnico, entradasUnicas, soDentro } from './arredores_unico.mjs';
import * as Pecas from '../../cenario3d/js/pecas3d.js';

/* o que a montagem pede no meio do caminho, pedido antes (chegada3d.js, com o jogo parado) */
export const adiantarPecas = THREE => { Pecas.usar(THREE); return Promise.all([import('./marcas_do_dono.mjs'), Pecas.carregar(PECAS_DA_BORDA, true)]); };
export { semRelevo };
const aqui = a => new URL(a, import.meta.url).href;
/* os arredores de uma ficha: o que está escrito nela; o que sai das marcas do dono, com o mapa; ou o padrão */
async function comArredores(id) {
  const f = FICHAS[id]; if (!f) throw new Error('sem ficha: ' + id); if (f.arredores) return f;
  const { MARCAS } = await import('./marcas_do_dono.mjs'), M = MARCAS[id] || f.marcas;
  /* (o formato único, arredores_unico.mjs: as ruas são as da planta-base) */
  if (UNICOS[id]) return f.arredores = arredoresUnicos(f, M), f;
  if (M && !COM_PADRAO.has(id)) { const { arredoresDasMarcas, AJUSTES } = await import('./arredores_marcas.mjs'), aj = Object.assign({}, f.ajusteArredores || {}, AJUSTES[id] || {}), mapa = await import('./arredores/' + id + (aj.perto ? '.perto' : '.osm') + '.mjs');
    f.arredores = arredoresDasMarcas(f, mapa.default, Object.assign({ nome: f.nome }, M), mapa.PEDACOS ? Object.assign({}, aj, { pedacos: mapa.PEDACOS }, mapa.ENTORNO ? { entorno: mapa.ENTORNO, reservas: mapa.RESERVAS, tiras: mapa.TIRAS, entornoAndado: true } : {}) : aj); }
  else if (f.arredoresPadrao || COM_PADRAO.has(id)) f.arredores = arredoresPadrao(f);
  if (!f.arredores) throw new Error('sem arredores: ' + id); return f;
}
/* quem tem a ficha casa a casa (arredores/<id>.casa_a_casa.json). Pedir a que não existe dava 404 em 19 estádios; `testar.mjs pacote` confere esta lista com a pasta */
export const COM_CASAS = new Set(['estadio-aflitos', 'estadio-beira-rio', 'estadio-mineirao', 'estadio-arena-mrv', 'estadio-arena-do-gremio', 'estadio-morumbi', 'estadio-arena-fonte-nova', 'estadio-ilha-do-retiro', 'estadio-allianz-parque', 'estadio-arena-da-baixada', 'estadio-arruda', 'estadio-brinco-de-ouro', 'estadio-castelao', 'estadio-couto-pereira', 'estadio-independencia', 'estadio-maracana', 'estadio-nilton-santos', 'estadio-presidente-vargas', 'estadio-sao-januario', 'estadio-vila-belmiro']);
const lidos = new Map();
async function comCasas(f) { const id = f.id; if (f.arredores.padrao) return f;
  if (!lidos.has(id)) { const le = async s => { const r = await fetch(aqui('./arredores/' + id + s)).catch(() => null); return r && r.ok ? r.json() : null; }, [c, h] = await Promise.all([COM_CASAS.has(id) ? le('.casa_a_casa.json') : null, le('.chao.json')]); lidos.set(id, { casas: c && c.casas, chao: h }); }
  const L = lidos.get(id), T = daCena(f.arredores.lev); if (f.arredores.unico) { f.arredores.casas = casasNaPlanta(id, L.casas || {}, f.arredores.unico).casas; return f; } if (L.casas) f.arredores.casas = casasNaCena(L.casas, T); if (L.chao) f.arredores.chao = chaoNaCena(L.chao, T); return f; }

/* AS PEÇAS NO TERRENO DA CENA DE FORA (29/12/2026): das peças do quarteirão, só fica a que não atrapalha a rua medida. A barraca, a revista e a viatura entram e viram obstáculo (a máscara
   perde a pegada delas); nada fica no asfalto, na boca do portão nem onde um bonde nasce; o muro, a cerca e o portão só entram onde ninguém anda. A catraca, o gradil da fila, o poste e o
   fio desta cena são os dela */
export function noTerreno(prep, ar, pecas, blocos, pegadasDe) {
  const anda0 = prep.andavel, perto = (u, v, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], t = Math.max(0, Math.min(1, ((u - a[0]) * dx + (v - a[1]) * dy) / (dx * dx + dy * dy || 1e-9))); return Math.hypot(u - a[0] - dx * t, v - a[1] - dy * t); };
  const naRua = (u, v) => prep.ruas.some(r => !r.tunel && r.pts.some((p, k) => k && perto(u, v, r.pts[k - 1], p) < r.larg / 2 + 0.3)), naBoca = (u, v) => (ar.portoes || []).some(g => { const L = Math.hypot(g.dir[0], g.dir[1]) || 1, x = -((u - g.u) * g.dir[0] + (v - g.v) * g.dir[1]) / L, y = ((v - g.v) * g.dir[0] - (u - g.u) * g.dir[1]) / L; return x > -8 && x < 20 && Math.abs(y) < (g.larg || 9) / 2 + 2.5; }) || Object.values(ar.bondes || {}).some(b => b.de && Math.hypot(b.de[0] - u, b.de[1] - v) < 9);
  const beira = P => P.flatMap((a, k) => { const b = P[(k + 1) % P.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 1.5)); return Array.from({ length: n }, (_, i) => [a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n]); }), feitas = [], out = [];
  /* (nem no campo de treino, na quadra ou na piscina do clube) */
  const lazer = (prep.entorno || []).filter(e => /^(grama|quadra|piscina)$/.test(e.tipo) && e.w && e.d), doMapa = prep.osm.areas.filter(a => /pitch|swimming/.test(a.tipo) && a.pts.length > 3), noLazer = (u, v) => doMapa.some(a => { let x = false; for (let i = 0, j = a.pts.length - 1; i < a.pts.length; j = i++) { const [p, q] = a.pts[i], [r, t] = a.pts[j]; if ((q > v) !== (t > v) && u < (r - p) * (v - q) / (t - q) + p) x = !x; } return x; }) || lazer.some(e => { const g = (e.giro || 0) * Math.PI / 180, x = u - e.u, y = v - e.v; return Math.abs(x * Math.cos(g) + y * Math.sin(g)) < e.w / 2 && Math.abs(y * Math.cos(g) - x * Math.sin(g)) < e.d / 2; });
  /* (no formato único, o dia de jogo fica do lado de dentro da rua) */
  if (ar.unico) pecas = pecas.filter(q => { const [a, , c] = ar.unico.dentro; return q[1] > a[0] + 1 && q[1] < c[0] - 1 && q[2] > a[1] + 1 && q[2] < c[1] - 1; });
  for (const q of pecas) { const P = pegadasDe([q]), pts = [[q[1], q[2]], ...P.flatMap(beira)]; if (Math.hypot(q[1], q[2]) < 62 || (Math.hypot(q[1], q[2]) < 150 && (q[4] || {}).y > 4)) { out.push(q); continue; }
    if (/^(catracas|gradil|poste|fiacao|onibus|palmeira)/.test(q[0]) || pts.some(([u, v]) => naRua(u, v) || noLazer(u, v))) continue; const chao = pts.some(([u, v]) => anda0(u, v));
    if (/^(cerca|portao|mastros|guarda_corpo)/.test(q[0])) { if (!chao) out.push(q); continue; } if (pts.some(([u, v]) => naBoca(u, v))) continue; out.push(q); if (chao) feitas.push(...P); }
  const muros = blocos.filter(b => { const g = (b.giro || 0) * Math.PI / 180, c = Math.cos(g), s = Math.sin(g), w = b.w / 2, d = b.d / 2, P = [[-w, -d], [w, -d], [w, d], [-w, d]].map(([x, y]) => [b.u + x * c - y * s, b.v + x * s + y * c]); return !beira(P).some(([u, v]) => anda0(u, v) || naRua(u, v)); });
  const caixas = feitas.map(P => [Math.min(...P.map(q => q[0])), Math.min(...P.map(q => q[1])), Math.max(...P.map(q => q[0])), Math.max(...P.map(q => q[1])), P]);
  if (caixas.length) prep.andavel = (u, v) => anda0(u, v) && !caixas.some(([a, b, c, d, P]) => { if (u < a || u > c || v < b || v > d) return false; let x = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) if ((P[i][1] > v) !== (P[j][1] > v) && u < (P[j][0] - P[i][0]) * (v - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) x = !x; return x; });
  return { pecas: out, blocos: muros.map(b => Object.assign({}, b, { arredores: true })), obstaculos: feitas.length };
}
/* o dia de jogo em volta dos realistas (as barracas, a revista, as viaturas e o muro da sessão dos estádios), como na foto de cima */
async function diaDeJogoFora(f, prep) {
  const ar = f.arredores; if (ar.padrao || f.diaDeJogo === false) return { pecas: [], blocos: [] };
  const [D, { QUARTEIROES }, { MARCAS }, { AJUSTES }] = await Promise.all([import('./dia_de_jogo.mjs'), import('./quarteiroes.mjs'), import('./marcas_do_dono.mjs'), import('./arredores_marcas.mjs')]), Q = ar.unico ? quarteiraoUnico(QUARTEIROES[f.id], ar.unico) : QUARTEIROES[f.id], fE0 = Q && D.comEntradas(f, MARCAS, AJUSTES), fE = fE0 && ar.unico ? entradasUnicas(fE0, ar) : fE0; if (!fE) return { pecas: [], blocos: [] };
  const comQ = Object.assign({}, fE, { quarteirao: Q }), r = noTerreno(prep, ar, D.diaDeJogo(comQ, Q, Q.cores), (comQ.blocos || []).filter(b => b.arredores === false), D.pegadasDe); r.pecas = r.pecas.filter(q => Math.hypot(q[1], q[2]) >= 62 && (q[4] || {}).y == null); return r;
}
/* a cena montada: { estadio, fora, quadro, portoes, postes }, em metros, com o meio do campo no zero */
export async function montarChegada(THREE, id, respira) {
  const pausa = respira || (() => {}), f = await comCasas(await comArredores(String(id).split('@')[0])), ar = f.arredores, prep = preparar(f), dia = await diaDeJogoFora(f, prep); await pausa();
  const { cena, coberturas } = construir(THREE, Object.assign({}, f, { entorno: ar.unico ? [] : (prep.entorno || []).filter(e => !(e.tipo === 'arvores' && e.pts)), telhados: (ar.unico ? soDentro(f.telhados, ar) : f.telhados || []).filter(t => t.arredores !== false), blocos: (ar.unico ? soDentro(f.blocos, ar) : f.blocos || []).filter(b => b.arredores !== false).concat(dia.blocos) })); await pausa();
  const estadio = new THREE.Group(); estadio.add(cena, coberturas);
  /* (os portões de perto são os pórticos do leve3d.mjs) */
  const guardados = ar.portoes; ar.portoes = []; let fora; try { fora = construirArredores(THREE, f, prep).grupo; } finally { ar.portoes = guardados; } fora.position.y = (f.chao && f.chao.nivel) || 0; await pausa();
  if (dia.pecas.length) { Pecas.usar(THREE); await Pecas.carregar([...new Set(dia.pecas.map(q => q[0]))], true); fora.add(Pecas.espalhar(dia.pecas.filter(q => Pecas.pronta(q[0])).map(([nome, u, v, g, o]) => Object.assign({}, o, { nome, x: u, z: -v, rumo: (g || 0) * Math.PI / 180 })))); }
  const l = pecasDaBorda(prep); if (l.length) { Pecas.usar(THREE); await Pecas.carregar(PECAS_DA_BORDA, true); fora.add(Pecas.espalhar(l)); } await texturasDasCasas();
  return { ficha: f, estadio, fora, quadro: ar.quadro, portoes: ar.portoes || [], postes: ((ar.chao && ar.chao.itens) || []).filter(i => /^poste/.test(i.t) && i.u != null).map(i => [i.u, i.v]).concat((ar.padrao && ar.entorno || []).filter(d => d.tipo === 'poste').map(d => [d.u, d.v])) };
}
