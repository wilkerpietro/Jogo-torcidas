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
import { prontas as texturasDasCasas } from './casas/casa.mjs';
import { daCena, casasNaCena, chaoNaCena } from './casas/quadro.mjs';
import * as Pecas from '../../cenario3d/js/pecas3d.js';

const aqui = a => new URL(a, import.meta.url).href;
/* os arredores de uma ficha: o que está escrito nela; o que sai das marcas do dono, com o mapa; ou o padrão */
async function comArredores(id) {
  const f = FICHAS[id]; if (!f) throw new Error('sem ficha: ' + id); if (f.arredores) return f;
  const { MARCAS } = await import('./marcas_do_dono.mjs'), M = MARCAS[id] || f.marcas;
  if (M && !COM_PADRAO.has(id)) { const { arredoresDasMarcas, AJUSTES } = await import('./arredores_marcas.mjs'), aj = Object.assign({}, f.ajusteArredores || {}, AJUSTES[id] || {}), mapa = await import('./arredores/' + id + (aj.perto ? '.perto' : '.osm') + '.mjs');
    f.arredores = arredoresDasMarcas(f, mapa.default, Object.assign({ nome: f.nome }, M), mapa.PEDACOS ? Object.assign({}, aj, { pedacos: mapa.PEDACOS }, mapa.ENTORNO ? { entorno: mapa.ENTORNO, reservas: mapa.RESERVAS, tiras: mapa.TIRAS, entornoAndado: true } : {}) : aj); }
  else if (f.arredoresPadrao || COM_PADRAO.has(id)) f.arredores = arredoresPadrao(f);
  if (!f.arredores) throw new Error('sem arredores: ' + id); return f;
}
/* quem tem a ficha casa a casa (arredores/<id>.casa_a_casa.json). Pedir a que não existe dava 404 em 19 estádios; `testar.mjs pacote` confere esta lista com a pasta */
export const COM_CASAS = new Set(['estadio-brinco-de-ouro', 'estadio-castelao', 'estadio-presidente-vargas', 'estadio-vila-belmiro']);
const lidos = new Map();
async function comCasas(f) { const id = f.id; if (f.arredores.padrao) return f;
  if (!lidos.has(id)) { const le = async s => { const r = await fetch(aqui('./arredores/' + id + s)).catch(() => null); return r && r.ok ? r.json() : null; }, [c, h] = await Promise.all([COM_CASAS.has(id) ? le('.casa_a_casa.json') : null, le('.chao.json')]); lidos.set(id, { casas: c && c.casas, chao: h }); }
  const L = lidos.get(id), T = daCena(f.arredores.lev); if (L.casas) f.arredores.casas = casasNaCena(L.casas, T); if (L.chao) f.arredores.chao = chaoNaCena(L.chao, T); return f; }

/* a cena montada: { estadio, fora, quadro, portoes, postes }, em metros, com o meio do campo no zero */
export async function montarChegada(THREE, id, respira) {
  const pausa = respira || (() => {}), f = await comCasas(await comArredores(String(id).split('@')[0])), ar = f.arredores, prep = preparar(f); await pausa();
  const { cena, coberturas } = construir(THREE, Object.assign({}, f, { entorno: (prep.entorno || []).filter(e => !(e.tipo === 'arvores' && e.pts)), telhados: (f.telhados || []).filter(t => t.arredores !== false), blocos: (f.blocos || []).filter(b => b.arredores !== false) })); await pausa();
  const estadio = new THREE.Group(); estadio.add(cena, coberturas);
  /* (os portões de perto são os pórticos do leve3d.mjs) */
  const guardados = ar.portoes; ar.portoes = []; let fora; try { fora = construirArredores(THREE, f, prep).grupo; } finally { ar.portoes = guardados; } fora.position.y = (f.chao && f.chao.nivel) || 0; await pausa();
  const l = pecasDaBorda(prep); if (l.length) { Pecas.usar(THREE); await Pecas.carregar(PECAS_DA_BORDA, true); fora.add(Pecas.espalhar(l)); } await texturasDasCasas();
  return { ficha: f, estadio, fora, quadro: ar.quadro, portoes: ar.portoes || [], postes: ((ar.chao && ar.chao.itens) || []).filter(i => /^poste/.test(i.t) && i.u != null).map(i => [i.u, i.v]).concat((ar.padrao && ar.entorno || []).filter(d => d.tipo === 'poste').map(d => [d.u, d.v])) };
}
