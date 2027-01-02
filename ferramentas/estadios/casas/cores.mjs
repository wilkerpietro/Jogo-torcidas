/* =========================================================
   AS CORES DA CASA — a parte 2 do passo a passo

   Na ficha, `cores` diz cada parte por um texto: a superfície e a cor, em qualquer ordem — "tijolo", "reboco palha",
   "#e6dab9", "tijolo pintado branco gelo", "pedra irregular", "azul colonial" —, com o nome da PALETA ou o hex da foto:
     parede, parede2, lados (as paredes dos lados), fundo, andares { "0": …, "1": … }, faixas [{ z0, z1, x0, x1, cor, relevo, lado, volume, cru, sobe }],
     barrado { h, cor } (o rodapé pintado, tão comum), platibanda, base, telha (TELHAS_COR ou a superfície e a cor), capa (a
     cumeeira), testeira, forro, calha, laje, rufo, coluna, guarda, grade, madeira, marquise, borda, chamine, escada,
     volumes { "torre": …, "1": … } (pelo tipo ou pela ordem), manchas: limpa | leve | media | forte (o respingo no pé da
     parede e o escorrido de cima)
   ========================================================= */
import { caixa, ret, ehHex, escurecer, clarear, misturar } from './nucleo.mjs';
import { GESSO, quadroDe } from './formato.mjs';
import { leitor } from './leitura.mjs';

const semAcento = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[_-]+/g, ' ').replace(/\s+/g, ' ');
/* as cores de tinta de fachada brasileira */
export const PALETA = {
  'branco': '#f3f1ea', 'branco neve': '#f8f7f3', 'branco gelo': '#e9eae4', 'branco sujo': '#ddd9cd', 'marfim': '#f0e7d2', 'creme': '#f1e3bf', 'palha': '#e8d9ae', 'perola': '#e9e0cf', 'areia': '#d9c9a5', 'bege': '#d3bf9c', 'bege rosado': '#d9bfa8', 'camurca': '#c6a97d', 'amendoa': '#bd9c78',
  'amarelo claro': '#f3e39a', 'amarelo canario': '#f1d24a', 'amarelo ouro': '#e6b22e', 'amarelo queimado': '#d59a35', 'ocre': '#c98a3a', 'mostarda': '#b98a2b',
  'pessego': '#f0c39c', 'salmao': '#e59a7a', 'laranja': '#de7a2f', 'laranja queimado': '#c0602a', 'terracota': '#b8603f', 'telha': '#a95339',
  'rosa claro': '#efc7c1', 'rosa antigo': '#d9a29a', 'goiaba': '#d9706a', 'rosa choque': '#d2507e', 'vermelho': '#b3322c', 'vermelho queimado': '#8f2f28', 'vinho': '#6e2630', 'bordo': '#5c1f2a',
  'caramelo': '#a9764a', 'marrom': '#7a5237', 'chocolate': '#553a2a', 'tabaco': '#6b4a30', 'cafe': '#4a3326',
  'verde agua': '#c4e0d1', 'verde menta': '#a9d4b8', 'verde claro': '#a7c98b', 'verde limao': '#a6c23c', 'verde musgo': '#6e7a45', 'verde oliva': '#7d7d45', 'verde folha': '#4f8a4a', 'verde bandeira': '#1f7a46', 'verde escuro': '#2c5440', 'verde petroleo': '#1f5a58',
  'azul claro': '#bcd4e4', 'azul ceu': '#92bedd', 'azul bebe': '#a9cbe2', 'azul piscina': '#5fb3c8', 'turquesa': '#3fa6a0', 'azul': '#3a72ad', 'azul royal': '#2a5aa8', 'azul colonial': '#2f5d8f', 'azul petroleo': '#23566b', 'azul marinho': '#233a5e',
  'lilas': '#c4b0d6', 'lavanda': '#b3a6cf', 'roxo': '#6f4a87', 'ameixa': '#5a3346',
  'gelo': '#e3e5e0', 'cinza claro': '#c7c6c0', 'cinza': '#a3a29c', 'cinza medio': '#8b8a85', 'cinza chumbo': '#6b6c6c', 'grafite': '#4a4c4e', 'preto': '#2a2b2c', 'concreto': '#a8a49a', 'cimento': '#9c988e', 'prata': '#b8bcbe', 'dourado': '#b08a3e', 'cobre': '#a0674a', 'bronze': '#5f4a36' };
/* as superfícies pelo nome que a ficha usa → a do materiais.mjs e a cor de fábrica (medias.json, da própria textura) */
export const REVESTIMENTOS = {
  'reboco': ['reboco'], 'textura': ['grafiato'], 'grafiato': ['grafiato'], 'chapisco': ['chapisco', '#a8a196'], 'descascado': ['descascado', '#8b877d'], 'cimento queimado': ['cimento', '#a29f97'],
  'tijolo': ['tijolo', '#a2755f'], 'tijolo pintado': ['tijolo_pintado'], 'tijolinho': ['tijolo', '#a9674b'], 'tijolo baiano': ['baiano', '#b07f64'], 'bloco': ['bloco', '#b3aea3'], 'bloco pintado': ['bloco_pintado'],
  'pedra': ['pedra', '#9a8566'], 'pedra sao tome': ['pedra', '#c3b193'], 'pedra arrimo': ['pedra_arrimo', '#8a8268'], 'pedra irregular': ['pedra_irregular', '#8d7e54'], 'pedra junta': ['pedra_junta', '#a3a5a6'], 'canjiquinha': ['filete', '#a99a82'], 'filete': ['filete', '#a99a82'], 'pedra ferro': ['filete', '#6b5a48'],
  'madeira': ['madeira', '#7c5538'], 'lambri': ['lambri', '#7a5a3e'], 'ripado': ['ripado', '#8a6244'], 'amadeirado': ['lambri', '#95704e'],
  'azulejo': ['azulejo'], 'ceramica': ['ceramica10', '#cfc6b6'], 'pastilha': ['pastilha'], 'porcelanato': ['porcelanato', '#c9c2b6'], 'pedra clara': ['pedra_clara', '#cdb693'], 'granito': ['granito', '#8c8a86'], 'marmore': ['marmore', '#e4e1da'],
  'concreto': ['concreto', '#b2aea5'], 'concreto aparente': ['concreto_placas', '#8f8b83'], 'acm': ['acm'], 'metal': ['metal_liso', '#a3a6a8'], 'chapa': ['trapezoidal', '#9ba0a3'], 'vidro': ['vidro', '#3c4b57'], 'laje': ['laje', '#8e887d'], 'brise': ['enrolar', '#c5c4be'], 'veneziana': ['enrolar', '#d9d8d2'], 'terra': ['terra', '#8f7a5f'], 'lona': ['lona'] };
export const TELHAS_COR = {
  'barro': ['telha_colonial', '#97604a'], 'barro novo': ['telha_colonial', '#b06a4c'], 'barro claro': ['telha_colonial', '#b98462'], 'barro escuro': ['telha_colonial', '#7a4c3b'], 'barro envelhecido': ['telha_envelhecida', '#7c5444'], 'barro limo': ['telha_envelhecida', '#5f5145'],
  'romana': ['telha_romana', '#a8654b'], 'romana clara': ['telha_romana', '#bf8263'], 'esmaltada marrom': ['telha_esmaltada', '#4c3329'], 'esmaltada preta': ['telha_esmaltada', '#2b2c30'], 'esmaltada branca': ['telha_esmaltada', '#dcdad3'], 'concreto cinza': ['telha_esmaltada', '#787570'], 'concreto grafite': ['telha_esmaltada', '#494848'],
  'amianto': ['fibro', '#9c978e'], 'amianto encardido': ['fibro', '#706b61'], 'galvanizada': ['metal', '#a9adb0'], 'sanduiche branca': ['acm', '#e7e7e2'], 'metalica azul': ['trapezoidal', '#3d6ea3'], 'metalica verde': ['trapezoidal', '#3b7a52'], 'metalica vermelha': ['trapezoidal', '#a2463c'], 'metalica cinza': ['trapezoidal', '#8d9194'],
  'policarbonato': ['vidro', '#b9c7cc'], 'shingle': ['shingle', '#6a6b66'], 'shingle marrom': ['shingle', '#6d5847'], 'laje': ['laje', '#8e887d'], 'laje limpa': ['laje', '#b3aea3'], 'manta preta': ['laje', '#4c4b49'], 'manta aluminizada': ['metal_liso', '#c2c5c6'], 'grama': ['laje', '#6b8f4a'], 'palha': ['madeira', '#b39a63'] };
/* o texto → [superfície, cor]; a cor de fábrica do revestimento quando não vem cor, e `padrao` quando nada casa */
const PAL = new Map(Object.entries(PALETA).map(([k, v]) => [semAcento(k), v])), REV = new Map(Object.entries(REVESTIMENTOS).map(([k, v]) => [semAcento(k), v])), TEL = new Map(Object.entries(TELHAS_COR).map(([k, v]) => [semAcento(k), v]));
const REVS = [...REV.keys()].sort((a, b) => b.length - a.length), PALS = [...PAL.keys()].sort((a, b) => b.length - a.length);
export function ler(s, padrao = ['reboco', PALETA['branco gelo']], telha = false) { if (s == null) return padrao.slice(); if (Array.isArray(s)) return [s[0] || padrao[0], s[1] || padrao[1]]; if (typeof s === 'object') return ler([s.rev || s.m, s.cor || s.c].filter(Boolean).join(' '), padrao, telha);
  let t = String(s), hex = null; const m = t.match(/#[0-9a-fA-F]{6}/); if (m) { hex = m[0].toLowerCase(); t = t.replace(m[0], ' '); } t = ' ' + semAcento(t) + ' ';
  if (telha) { const k = t.trim(); if (TEL.has(k)) { const x = TEL.get(k); return [x[0], hex || x[1]]; } }
  let sup = null, fab = null, cor = hex; const tira = (lista, f) => { for (const k of lista) { const i = t.indexOf(' ' + k + ' '); if (i >= 0) { t = t.slice(0, i) + ' ' + t.slice(i + k.length + 1); f(k); return true; } } return false; };
  tira(REVS, k => { sup = REV.get(k)[0]; fab = REV.get(k)[1] || null; }); if (!cor) tira(PALS, k => { cor = PAL.get(k); });
  if (!sup && !cor) return padrao.slice(); if (!sup && padrao[0] === '') return ['', cor]; return [sup || padrao[0], cor || fab || padrao[1]]; }

/* todas as cores da casa, prontas pro desenho; `R`: o sorteio da casa */
export function coresDaCasa(spec, pl, R) { const c = spec.cores || {}, T = pl.T, vazia = !Object.keys(c).length, padT = { ceramica: 'barro', colonial: 'barro', romana: 'romana', portuguesa: 'romana', concreto: 'concreto cinza', shingle: 'shingle', fibro: 'amianto', metal: 'galvanizada', sanduiche: 'sanduiche branca', policarbonato: 'policarbonato', vidro: 'policarbonato', palha: 'palha' }[T.telha] || 'barro';
  void R; void vazia; const parede = ler(c.parede), clara = clarear(parede[1], 0.25), g = {};
  g.parede = parede; g.parede2 = ler(c.parede2, c.parede2 ? parede : [parede[0], escurecer(parede[1], 0.12)]); g.lados = c.lados ? ler(c.lados) : null; g.fundo = c.fundo ? ler(c.fundo) : null;
  g.andares = {}; for (const [k, v] of Object.entries(c.andares || {})) g.andares[k] = ler(v);
  g.telha = ler(c.telha, TELHAS_COR[padT], true); g.telhaDentro = c.telha2 ? ler(c.telha2, TELHAS_COR.amianto, true) : ['fibro', '#8c877d']; g.capa = c.capa ? ler(c.capa, g.telha, true) : [g.telha[0] === 'vidro' ? 'metal_liso' : g.telha[0], misturar(g.telha[1], '#a9a093', 0.35)];
  g.testeira = ler(c.testeira, /ceramica|colonial|romana|portuguesa/.test(T.telha || 'ceramica') ? ['madeira', '#5b3f2d'] : ['reboco', PALETA['branco gelo']]); g.forro = ler(c.forro, ['reboco', '#e2ddd2']); g.laje = ler(c.laje, TELHAS_COR.laje, true); g.borda = ler(c.borda, ['reboco', clara]); g.rufo = ler(c.rufo, ['concreto', '#c4beb3']);
  g.platibanda = ler(c.platibanda, parede); g.base = ler(c.base, ['reboco', '#8f887c']); g.coluna = ler(c.coluna, parede); g.guarda = ler(c.guarda, parede); g.escada = ler(c.escada, ['concreto', '#a8a196']); g.madeira = ler(c.madeira, ['madeira', '#7c5538']); g.grade = ler(c.grade, ['metal_liso', '#2f3234']); g.marquise = ler(c.marquise, g.borda);
  g.vidro = ['vidro', '#3f4f5a']; g.esquadria = ler(c.esquadria, ['metal_liso', '#d9d9d4']); g.chamine = c.chamine ? ler(c.chamine) : null; g.calha = ler(c.calha, ['metal_liso', '#cfd1d0']); if (g.chamine === null) delete g.chamine; g.volumes = c.volumes || {}; g.manchas = c.manchas || 'leve'; return g; }
/* a cor de uma parede: a do andar, a dos lados, a da frente */
export const corDaParede = (c, w) => (c.andares && c.andares[w.nivel]) || (w.lado !== 'frente' && !w.frente ? (w.lado === 'fundo' && c.fundo) || c.lados || c.parede : c.parede);

/* os pedaços de um retângulo da parede que os vãos não abrem */
export function livres(w, x0, x1, z0, z1) { let r = [[Math.max(0, x0), Math.min(w.L, x1), z0, z1]]; for (const v of w.vaos || []) { const n = []; for (const [a, b, c, d] of r) { if (v.x1 <= a || v.x0 >= b || v.z1 <= c || v.z0 >= d) { n.push([a, b, c, d]); continue; } if (v.x0 > a) n.push([a, v.x0, c, d]); if (v.x1 < b) n.push([v.x1, b, c, d]); const xa = Math.max(a, v.x0), xb = Math.min(b, v.x1); if (v.z0 > c) n.push([xa, xb, c, v.z0]); if (v.z1 < d) n.push([xa, xb, v.z1, d]); } r = n; } return r.filter(q => q[1] - q[0] > 0.02 && q[3] - q[2] > 0.02); }
/* o que se pinta em cima da parede: o barrado, as faixas, a sujeira */
export function pintar(B, pl, spec, c) { const lei = leitor(spec, pl), s = spec.cores || {}, N = { limpa: null, leve: 'leve', media: 'media', forte: 'forte' }, m = N[c.manchas];
  for (const w of pl.paredes) { const Q = quadroDe(pl.q, w), topo = Math.min(...w.perfil.map(p => p[1])), frente = w.lado === 'frente';
    if (s.barrado && w.z0 < 0.3) { const h = s.barrado.h || 0.9, k = ler(s.barrado.cor, [c.parede[0], escurecer(c.parede[1], 0.25)]); for (const [a, b, z0, z1] of livres(w, 0, w.L, w.z0, Math.min(topo, w.z0 + h))) caixa(B, Q, k[0], a, b, 0, 0.02, z0, z1, k[1], 'FC'); }
    /* (a faixa: na frente, como se lê na elevação; nos lados — ou com `cru` —, em metros da quina da frente e do chão; `sobe`
       { n, dz } repete pra cima; `volume`, só num volume; `relevo` grande faz a sacada, o brise) */
    for (const f0 of [].concat(s.faixas || [])) { if (f0.lado !== 'todos' && (f0.lado ? f0.lado !== w.lado : !frente)) continue; if (f0.volume != null && !(w.volume && (pl.volumes.indexOf(w.volume) === f0.volume || w.volume.t === f0.volume))) continue; const cru = f0.cru || (f0.lado && f0.lado !== 'frente' && f0.lado !== 'todos');
      for (let v = 0; v < (f0.sobe ? f0.sobe.n : 1); v++) { const dz = f0.sobe ? f0.sobe.dz * v : 0, f = f0, zb = cru ? (f.z0 || 0) + dz : lei.z((f.z0 || 0) + dz), z0 = Math.max(zb, w.z0), z1 = Math.min(f.z1 != null ? (cru ? f.z1 + dz : lei.z(f.z1 + dz)) : zb + (f.h || 0.3), topo + (w.topo ? 0 : 0.01)); let X0 = f.x0 != null ? (cru ? f.x0 : lei.x(f.x0, w)) : 0, X1 = f.x1 != null ? (cru ? f.x1 : lei.x(f.x1, w)) : w.L; if (cru && w.lado === 'esq' && f.x0 != null) [X0, X1] = [w.L - X1, w.L - X0]; X0 = Math.max(0, X0); X1 = Math.min(w.L, X1);
        if (z1 <= z0 + 0.01 || X1 <= X0) continue; const k = ler(f.cor), rel = f.relevo != null ? f.relevo : 0.012; for (const [a, b, c0, c1] of livres(w, X0, X1, z0, z1)) caixa(B, Q, k[0], a, b, 0, rel, c0, c1, k[1], rel > 0.02 ? 'FCBED' : 'F'); } }
    if (m && w.corpo !== false) { if (w.z0 < 0.3) { const hh = 0.8; for (const [a, b, z0, z1] of livres(w, 0, w.L, w.z0, w.z0 + hh)) if (z0 < w.z0 + 0.05) decalque(B, Q, 'sujeira_' + m, a, b, z0, z1, w.z0, hh, 4, w.a[0] + w.a[1]); }
      const plano = w.perfil.length === 2 && Math.abs(w.perfil[0][1] - w.perfil[1][1]) < 0.02; if (plano && (pl.T.forma === 'laje' || pl.T.forma === 'embutido' || w.nivel < pl.n - 1 || m !== 'leve')) { const hh = Math.min(1.6, topo - w.z0); for (const [a, b, z0, z1] of livres(w, 0, w.L, topo - hh, topo)) decalque(B, Q, 'escorrido_' + m, a, b, z0, z1, topo - hh, hh, 5, w.a[0] * 3); } } } }
/* o decalque: a textura de alfa (4 m de largura por 1 da altura), na faixa [zb, zb + h] */
export function decalque(B, Q, mat, x0, x1, z0, z1, zb, h, larg, fase = 0) { const u = x => (x + fase) / larg, v = z => (z - zb) / h, d = 0.012; B.quad(mat, Q.P(x0, d, z0), Q.P(x1, d, z0), Q.P(x1, d, z1), Q.P(x0, d, z1), '#ffffff', [u(x0), v(z0)], [u(x1), v(z0)], [u(x1), v(z1)], [u(x0), v(z1)]); }
void ret; void GESSO;
