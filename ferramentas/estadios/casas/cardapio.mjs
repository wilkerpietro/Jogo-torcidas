/* =========================================================
   O CARDÁPIO DAS CASAS — tudo o que uma casa pode ter, item por item, por parte do passo a passo
   (dono, 25/12/2026: "Adicione pelo menos mais 300 itens pro cardápio de casas ficar mais variado")

   Cada item: { parte, grupo, id, nome, ex: a ficha de exemplo, vista: 'rua' | 'alto' | 'cima' }. O mostruário
   (mostruario.html, node mostruario.js) desenha cada um numa casinha; a ficha de uma casa de verdade
   (arredores/<id>.casa_a_casa.json) usa os mesmos nomes. A lista em markdown: CARDAPIO.md (gerado por mostruario.js).
   ========================================================= */
import { MODELOS } from './modelos.mjs';
import { PALETA, REVESTIMENTOS, TELHAS_COR } from './cores.mjs';
import { PLANTAS } from './verde.mjs';
import { MUROS, GRADIS, TOPOS, PORTOES, ITENS } from './acabamento.mjs';
import { PISOS, FIOS, PINTURAS } from './chao.mjs';
import { ITENS_RUA } from './rua.mjs';
import { JANELAS as JAN, PORTAS as POR, VIDROS as VID, ESQUADRIAS as ESQ, GRADES as GRA, MOLDURAS as MOL } from './janelas.mjs';
const W = 8, D = 10, R = (w = W, d = D) => [[0, 0], [w, 0], [w, d], [0, d]];
/* a casa de exemplo: 8 × 10 m, a parede no contorno */
export const exemplo = (formato, o = {}) => Object.assign({ contorno: R(o.w, o.d), contorno_da: 'parede', formato: Object.assign({ telhado: { forma: 'quatro', telha: 'ceramica' } }, formato) }, o.extra || {});
const I = (parte, grupo, itens, vista) => itens.map(([id, nome, ex, v]) => ({ parte, grupo, id, nome, ex, vista: v || vista || 'rua' }));

const TELHADOS = I(1, 'Telhado', [
  ['duas_paralela', 'Duas águas, cumeeira paralela à rua', exemplo({ telhado: { forma: 'duas', cumeeira: 'paralela' } })],
  ['duas_travessa', 'Duas águas, oitão pra rua', exemplo({ telhado: { forma: 'duas', cumeeira: 'travessa' } })],
  ['quatro', 'Quatro águas', exemplo({ telhado: { forma: 'quatro' } })],
  ['tres', 'Três águas', exemplo({ telhado: { forma: 'tres', cumeeira: 'travessa' } })],
  ['uma_frente', 'Uma água, cai pra rua', exemplo({ telhado: { forma: 'uma', cai: 'frente', telha: 'fibro', caimento: 15 } })],
  ['uma_lado', 'Uma água, cai pro lado', exemplo({ telhado: { forma: 'uma', cai: 'dir', telha: 'fibro', caimento: 15 } })],
  ['piramide', 'Pirâmide (planta quadrada)', exemplo({ telhado: { forma: 'piramide' } }, { w: 9, d: 9 })],
  ['cumeeira_deslocada', 'Cumeeira fora do meio', exemplo({ telhado: { forma: 'duas', cumeeira: 'paralela', cumeeira_em: 0.28 } })],
  ['meio_quadril', 'Oitão cortado (meio quadril)', exemplo({ telhado: { forma: 'meio_quadril', cumeeira: 'travessa', caimento: 45 } })],
  ['holandes', 'Holandês (quatro águas com oitãozinho)', exemplo({ telhado: { forma: 'holandes', cumeeira: 'travessa', caimento: 45 } }, { d: 13 })],
  ['mansarda', 'Mansarda', exemplo({ telhado: { forma: 'mansarda' } })],
  ['desencontrado', 'Águas desencontradas, com janela no degrau', exemplo({ telhado: { forma: 'desencontrado', cumeeira: 'paralela' } })],
  ['borboleta', 'Borboleta (as águas caem pro meio)', exemplo({ telhado: { forma: 'borboleta', cumeeira: 'travessa', telha: 'metal', caimento: 14 } })],
  ['curvo', 'Chapa curva', exemplo({ telhado: { forma: 'curvo', cai: 'frente', telha: 'metal' } })],
  ['arco', 'Abóbada (arco)', exemplo({ h: 4.5, telhado: { forma: 'arco', cumeeira: 'travessa', telha: 'metal' } })],
  ['serra', 'Serra (dentes de galpão)', exemplo({ h: 4.5, telhado: { forma: 'serra', cumeeira: 'paralela', telha: 'metal', dentes: 3 } }, { d: 14 }), 'alto'],
  ['laje', 'Laje', exemplo({ telhado: { forma: 'laje' } }), 'alto'],
  ['laje_aba', 'Laje com aba de concreto', exemplo({ telhado: { forma: 'laje_aba', beiral: 0.9 } })],
  ['embutido', 'Telhado embutido na platibanda', exemplo({ telhado: { forma: 'embutido' } }), 'alto'],
  ['terraco', 'Terraço na laje', exemplo({ telhado: { forma: 'terraco' } }), 'alto'],
  ['laje_coberta', 'Laje com cobertura leve', exemplo({ telhado: { forma: 'laje_coberta', cobertura: { de: 0, ate: 0.6 } } }), 'alto'],
  ['em_l', 'Casa em L (os telhados se encaixam)', exemplo({ corpo: [[0, 10, 3, 10], [0, 4.5, 0, 10]], telhado: { forma: 'duas', cumeeira: 'paralela' } }, { w: 10 }), 'alto'],
  ['em_fila', 'Duas águas em fila (ginásio)', exemplo({ h: 5, telhado: { forma: 'duas', vezes: 4, cumeeira: 'travessa', telha: 'metal', caimento: 20 }, platibanda: { forma: 'reta', h: 1 } }, { w: 16, d: 14 }), 'alto'],
  ['redonda', 'Casa redonda de telhado em cone', exemplo({ circulo: [5, 5, 5], h: 3.2, telhado: { forma: 'cone', caimento: 35 } }), 'alto'],
  ['lote_torto', 'Telhado do lote torto (a frente segue a rua)', exemplo({ contorno_xy: [[0, 0], [8, 0], [11, 11], [3, 11]], telhado: { forma: 'duas', cumeeira: 'travessa', giro: -15 } }), 'alto'],
  ['em_t', 'Casa em T de quatro águas', exemplo({ corpo: [[0, 11, 3, 9], [3.2, 7.8, 0, 9]], telhado: { forma: 'quatro', cumeeira: 'paralela' } }, { w: 11 }), 'alto']], 'alto');

const EM_CIMA = I(1, 'Em cima do telhado', [
  ['chamine', 'Chaminé', exemplo({ telhado: { forma: 'duas', cumeeira: 'paralela', chamine: { x: 0.25, y: 0.3 } } })],
  ['chamine_chapeu', 'Chaminé de chapéu', exemplo({ telhado: { forma: 'duas', cumeeira: 'paralela', chamine: { x: 0.3, y: 0.3, forma: 'chapeu', h: 1.2 } } })],
  ['chamine_dupla', 'Chaminé dupla', exemplo({ telhado: { forma: 'duas', cumeeira: 'paralela', chamine: { x: 0.7, y: 0.35, forma: 'dupla' } } })],
  ['claraboia', 'Claraboias', exemplo({ telhado: { forma: 'duas', cumeeira: 'paralela', claraboia: { n: 2 } } })],
  ['trapeira', 'Trapeira de duas águas', exemplo({ telhado: { forma: 'duas', cumeeira: 'paralela', caimento: 60, trapeira: { n: 2 } } })],
  ['trapeira_uma', 'Trapeira de uma água', exemplo({ telhado: { forma: 'duas', cumeeira: 'paralela', caimento: 60, trapeira: { n: 1, w: 3, forma: 'uma' } } })],
  ['trapeira_arco', 'Trapeira de arco', exemplo({ telhado: { forma: 'duas', cumeeira: 'paralela', caimento: 60, trapeira: { n: 3, w: 1.1, forma: 'arco' } } })],
  ['trapeira_plana', 'Trapeira de laje', exemplo({ telhado: { forma: 'duas', cumeeira: 'paralela', caimento: 60, trapeira: { n: 1, w: 2.4, forma: 'plana' } } })],
  ['lanternim', 'Lanternim de galpão', exemplo({ h: 4.5, telhado: { forma: 'duas', cumeeira: 'travessa', telha: 'metal', lanternim: true } }, { d: 14 })],
  ['calha', 'Calha na beira', exemplo({ telhado: { forma: 'duas', cumeeira: 'paralela', calha: true } })]], 'alto');

const PLATIBANDAS = I(1, 'Platibanda', [['reta', 'Reta'], ['escalonada', 'Escalonada'], ['frontao', 'Frontão'], ['curva', 'Em arco'], ['ondulada', 'Ondulada'], ['recortada', 'Recortada (art déco)'], ['balaustrada', 'Balaustrada'], ['cobogo', 'De cobogó'], ['cornija', 'Com cornija'], ['ameias', 'De ameias']]
  .map(([f, n]) => ['platibanda_' + f, 'Platibanda ' + n.toLowerCase(), exemplo({ h: 3.6, telhado: { forma: 'duas', cumeeira: 'paralela', caimento: 25, beiral: 0.1 }, platibanda: { forma: f, h: f === 'cobogo' || f === 'balaustrada' ? 1 : 1.5 } })]));

const dois = (niveis, o = {}) => exemplo(Object.assign({ andares: 2, niveis, telhado: { forma: 'quatro' } }, o));
const ANDARES = I(1, 'Andares', [
  ['recuo', 'Andar de cima recuado com terraço', dois([{}, { recuo: 2.5, terraco: 'alvenaria' }])],
  ['balanco', 'Andar de cima em balanço', dois([{}, { balanco: 1.1 }])],
  ['balanco_parte', 'Balanço numa parte da frente', dois([{}, { balanco: 1.2, de: 0.4, ate: 1 }], { telhado: { forma: 'embutido' } })],
  ['parcial', 'Andar de cima só de um lado', dois([{}, { de: 0.45, sobra: { forma: 'uma' } }])],
  ['so_na_frente', 'Andar de cima só na frente', dois([{}, { fundo: 5, terraco: 'grade' }]), 'alto'],
  ['sobra_telhado', 'A sobra do térreo coberta de telha', dois([{}, { recuo: 3, sobra: { forma: 'uma', telha: 'ceramica' } }])],
  ['pilotis', 'Térreo em pilotis', dois([{ h: 3, pilotis: { colunas: { tipo: 'redonda', w: 0.4 } } }, {}], { telhado: { forma: 'laje', peitoril: 0.6 } })],
  ['pilotis_v', 'Pilotis de colunas em V', dois([{ h: 3.2, pilotis: { n: 3, colunas: { tipo: 'v', w: 0.25 } } }, {}], { telhado: { forma: 'laje_aba' } })],
  ['arcada', 'Galeria de arcos no térreo', dois([{ h: 3.4, arcada: { n: 3 } }, {}])],
  ['arcada_reta', 'Galeria de vãos retos', dois([{ h: 3.4, arcada: { n: 3, forma: 'reta' } }, {}])],
  ['porao', 'Porão alto', exemplo({ base: 0.9, h: 4.2, telhado: { forma: 'duas', cumeeira: 'paralela' }, platibanda: { forma: 'cornija', h: 0.9 }, volumes: [{ t: 'degraus', x: 0.5, w: 1.4 }] })],
  ['lateral_chanfro', 'Esquina chanfrada', exemplo({ andares: 2, chanfro: { canto: 'dir', m: 2 }, telhado: { forma: 'laje', peitoril: 0.6 } })],
  ['tres_andares', 'Três andares, o último recuado', exemplo({ andares: 3, niveis: [{}, {}, { recuo: 2, terraco: 'vidro' }], telhado: { forma: 'laje' } }), 'alto'],
  ['predio', 'Prédio com caixa de escada no alto', exemplo({ andares: 5, telhado: { forma: 'laje', peitoril: 0.9 }, volumes: [{ t: 'caixa_escada', x: 0.5, y0: 4, w: 3 }] }, { w: 10, d: 14 }), 'alto']]);

const V = (v, f = {}, o = {}) => exemplo(Object.assign({ volumes: [].concat(v) }, f), o);
const VOLUMES = I(1, 'Volumes', [
  ['garagem_aberta', 'Garagem aberta ao lado', V({ t: 'garagem', x0: -3.4, x1: 0, y0: 0, fundo: 5.5, aberta: true, telhado: { forma: 'uma', telha: 'fibro', beiral: 0.2 } })],
  ['garagem_frente', 'Garagem fechada na frente', V({ t: 'garagem', x0: 0, x1: 3.2, y0: -4, fundo: 4.05, h: 2.7, telhado: { forma: 'laje_aba', beiral: 0.15 } })],
  ['varanda_corrida', 'Alpendre em toda a frente', V({ t: 'varanda', fora: 2.2, colunas: { tipo: 'quadrada' } })],
  ['varanda_continua', 'Alpendre no telhado contínuo', V({ t: 'varanda', fora: 2.4, telhado: 'continua', colunas: { tipo: 'madeira' } }, { telhado: { forma: 'duas', cumeeira: 'paralela', caimento: 28 } })],
  ['varanda_mureta', 'Alpendre de mureta', V({ t: 'varanda', de: 0.35, ate: 1, fora: 2, colunas: { tipo: 'toscana' }, mureta: { tipo: 'balaustre', h: 0.8 } })],
  ['torre_redonda', 'Torre redonda', V({ t: 'torre', x: 1, y: 0, r: 1.6, h: 7.5 }, { andares: 2 })],
  ['torre_quadrada', 'Torre quadrada', V({ t: 'torre', x: 0, y: 1, w: 3, h: 8, forma: 'quadrada' }, { andares: 2 })],
  ['torre_octogonal', 'Torre de oito lados', V({ t: 'torre', x: 1, y: 0.5, r: 1.7, h: 7.2, forma: 'octogonal' }, { andares: 2 })],
  ['bay_reta', 'Janela saliente reta', V({ t: 'bay', andar: 1, x: 0.3, w: 2.4, fora: 0.6 }, { andares: 2 })],
  ['bay_angular', 'Janela saliente angular', V({ t: 'bay', x: 0.3, w: 2.8, fora: 0.8, forma: 'angular', telhado: { forma: 'uma', telha: 'ceramica', beiral: 0.15, caimento: 40 } })],
  ['bay_curva', 'Janela saliente curva', V({ t: 'bay', x: 0.3, w: 2.8, fora: 0.8, forma: 'curva' }, { andares: 2 })],
  ['cobertura_reta', 'Cobertura reta na entrada', V({ t: 'cobertura', x: 0.3, w: 3, fora: 3, h: 2.6 })],
  ['cobertura_curva', 'Cobertura curva de policarbonato', V({ t: 'cobertura', forma: 'curva', x0: 0.5, x1: 7.5, fora: 3.5, h: 2.6, alta: 3.9, cor: '#7f9fae' })],
  ['cobertura_arco', 'Cobertura em arco', V({ t: 'cobertura', forma: 'arco', x: 0.3, w: 3.4, fora: 4, h: 2.4, alta: 3.4, cor: '#7f9fae' })],
  ['cobertura_duas', 'Cobertura de duas águas', V({ t: 'cobertura', forma: 'duas', x: 0.3, w: 3.4, fora: 4, h: 2.4, telha: 'telha_lisa' })],
  ['tenda', 'Tenda no quintal', V({ t: 'tenda', x0: 9.5, x1: 14.5, y0: 1, fundo: 5, cores: ['#d9d4c7', '#b9b3a5'] })],
  ['parte_alta', 'Uma parte mais alta que a outra', exemplo({ corpo: [{ x0: 0, x1: 8, y0: 0, y1: 10 }, { x0: 0, x1: 4.5, y0: 1.5, y1: 9, h: 5.6, telhado: { forma: 'quatro' } }], telhado: { forma: 'quatro' } }), 'alto'],
  ['garagem_dentro', 'Garagem aberta embaixo do telhado', exemplo({ niveis: [{ entra: { x0: 0, x1: 4, m: 5 } }], telhado: { forma: 'quatro' } })],
  ['puxadinho', 'Puxadinho na laje', V({ t: 'puxadinho', de: 0.1, ate: 0.6, y0: 1.5, fundo: 4 }, { telhado: { forma: 'laje' } }), 'alto'],
  ['caixa_escada', 'Caixa da escada na laje', V({ t: 'caixa_escada', x: 0.7, w: 2.6, y0: 3 }, { andares: 2, telhado: { forma: 'laje' } }), 'alto'],
  ['caixa_torre', 'Caixa d\'água em pilares', V({ t: 'caixa_torre', x: 0.5, y: 6 }, { andares: 4, telhado: { forma: 'laje', peitoril: 0.9 } }, { w: 10, d: 12 }), 'alto'],
  ['guarita', 'Guarita na frente', V({ t: 'guarita', x: 0.1, fora: 5 }, { andares: 2, telhado: { forma: 'laje' } })],
  ['edicula', 'Edícula no fundo', V({ t: 'edicula', x0: 0, x1: 8, y0: 13, fundo: 3.5, h: 2.6, telhado: { forma: 'uma', telha: 'fibro' } }), 'alto'],
  ['marquise', 'Marquise reta', V({ t: 'marquise', fora: 1.4 }, { andares: 2, telhado: { forma: 'laje' } })],
  ['marquise_inclinada', 'Marquise de telhas', V({ t: 'marquise', forma: 'inclinada', fora: 1.4 }, { andares: 2, telhado: { forma: 'laje' } })],
  ['marquise_curva', 'Marquise curva', V({ t: 'marquise', forma: 'curva', fora: 1.4, de: 0.2, ate: 0.8 }, { andares: 2, telhado: { forma: 'laje' } })],
  ['marquise_tirantes', 'Marquise com tirantes', V({ t: 'marquise', fora: 1.6, tirantes: true }, { andares: 2, telhado: { forma: 'laje' } })],
  ['marquise_colunas', 'Marquise em colunas', V({ t: 'marquise', fora: 2.4, colunas: { tipo: 'redonda', w: 0.2 } }, { andares: 2, telhado: { forma: 'laje' } })],
  ['sacada', 'Sacada', V({ t: 'sacada', andar: 1, x: 0.3, w: 3, fora: 1, guarda: 'grade' }, { andares: 2 })],
  ['sacada_curva', 'Sacada curva', V({ t: 'sacada', andar: 1, x: 0.5, w: 4, fora: 1.4, guarda: 'balaustre', forma: 'curva' }, { andares: 2 })],
  ['sacada_corrida', 'Sacada em toda a frente', V({ t: 'sacada', andar: 1, x: 0.5, w: 8, fora: 1, guarda: 'tubular' }, { andares: 2 })],
  ['escada_lado', 'Escada de fora pro andar de cima', V({ t: 'escada', xm: 0.2, sobe: 'dir', larg: 1, patamar: 1, guarda: 'alvenaria' }, { andares: 2, telhado: { forma: 'laje' } })],
  ['escada_fundo', 'Escada de fora reta pra porta', V({ t: 'escada', xm: 5, sobe: 'fundo', larg: 1.2, z1: 1.2 }, { base: 1.2, h: 4.2 })],
  ['caracol', 'Escada caracol', V({ t: 'caracol', x: 0.9, y: -1.2 }, { andares: 2, telhado: { forma: 'laje' } })],
  ['degraus', 'Degraus na porta', V({ t: 'degraus', x: 0.5, w: 1.6, n: 3, corrimao: true }, { base: 0.5, h: 3.6 })],
  ['degraus_leque', 'Degraus em leque', V({ t: 'degraus', x: 0.5, w: 1.6, n: 4, leque: true }, { base: 0.6, h: 3.7 })],
  ['rampa', 'Rampa da garagem', V({ t: 'rampa', x: 0.25, w: 3, y0: -4, z1: 0.6 }, { base: 0.6, h: 3.7 })],
  ['pergolado', 'Pergolado', V({ t: 'pergolado', x0: 4.5, x1: 8, fora: 3 })],
  ['arrimo', 'Muro de arrimo na frente', V({ t: 'arrimo', x0: -1, x1: 9, y: -3, h: 1.2, pedra: true }, { base: 1.2, h: 4.2 })]]);

const COLUNAS = I(1, 'Colunas', [['quadrada', 'Coluna quadrada'], ['redonda', 'Coluna redonda'], ['metalica', 'Coluna metálica'], ['toscana', 'Coluna toscana'], ['v', 'Coluna em V'], ['cogumelo', 'Coluna cogumelo'], ['tijolo', 'Coluna de tijolo'], ['pedra', 'Coluna de pedra'], ['madeira', 'Coluna de madeira']]
  .map(([t, n]) => ['coluna_' + t, n, V({ t: 'varanda', fora: 2.4, colunas: { tipo: t, n: t === 'v' ? 3 : 4, w: t === 'tijolo' || t === 'pedra' ? 0.4 : undefined } }, { telhado: { forma: 'laje_aba' } })]));
const GUARDAS = I(1, 'Guarda-corpo', [['alvenaria', 'De alvenaria'], ['mureta', 'Mureta com grade'], ['balaustre', 'De balaústres'], ['vidro', 'De vidro'], ['tubular', 'Tubular'], ['madeira', 'De madeira'], ['cobogo', 'De cobogó'], ['grade', 'De grade']]
  .map(([t, n]) => ['guarda_' + t, n, V({ t: 'sacada', andar: 1, x: 0.5, w: 5, fora: 1.2, guarda: t }, { andares: 2 })]));
const LOTE = { casa: { w: 9, d: 18 }, sobrado: { w: 8, d: 18 }, predio: { w: 14, d: 20 }, galpao: { w: 14, d: 22 } };
const MODELO = Object.entries(MODELOS).map(([id, m], i) => { const t = m.galpao ? 'galpao' : m.n >= 3 ? 'predio' : m.n === 2 ? 'sobrado' : 'casa', { w, d } = LOTE[t]; return { parte: 1, grupo: 'Modelo de casa inventada', id: 'modelo_' + id, nome: 'Modelo: ' + m.titulo, modelo: id, lote: { u: w / 2 + i * 0.37, v: i * 1.7, tx: 1, ty: 0, nx: 0, ny: 1, w, d, tipo: t, alt: 12, placa: !!m.comercio }, vista: m.galpao || m.n >= 3 ? 'alto' : 'rua' }; });
/* PARTE 2: as cores e os materiais, numa térrea simples */
const cor = (cores, o = {}) => ({ contorno: R(6.4, 6), contorno_da: 'parede', cores, formato: Object.assign({ andares: 1, h: 3, telhado: { forma: 'duas', cumeeira: 'paralela', caimento: 30, beiral: 0.4 } }, o) }), cap = k => k[0].toUpperCase() + k.slice(1);
const CORES = I(2, 'Cor de parede', Object.keys(PALETA).map(k => ['cor_' + k.replace(/ /g, '_'), cap(k), cor({ parede: 'reboco ' + k })]));
const REVEST = I(2, 'Revestimento', Object.keys(REVESTIMENTOS).map(k => ['rev_' + k.replace(/ /g, '_'), cap(k), cor({ parede: k + (REVESTIMENTOS[k][1] ? '' : ' branco gelo') }), 'perto']));
const TELHA = I(2, 'Telha', Object.keys(TELHAS_COR).map(k => ['telha_' + k.replace(/ /g, '_'), cap(k), cor({ telha: k, parede: 'branco gelo' }), 'alto']));
const DETALHE = I(2, 'Pintura e tempo', [
  ['barrado', 'Barrado de rodapé pintado', cor({ parede: 'creme', barrado: { h: 1, cor: 'marrom' } })], ['barrado_ceramica', 'Barrado de cerâmica', cor({ parede: 'azul claro', barrado: { h: 1.1, cor: 'ceramica branco' } })],
  ['faixa_alta', 'Faixa pintada no alto', cor({ parede: 'branco gelo', faixas: [{ z0: 2.5, z1: 2.75, cor: 'azul royal' }] })], ['faixa_relevo', 'Friso em relevo', cor({ parede: 'pessego', faixas: [{ z0: 2.6, z1: 2.8, cor: 'branco', relevo: 0.08 }] })],
  ['faixa_vertical', 'Painel vertical de pedra', cor({ parede: 'branco gelo', faixas: [{ x0: 0.4, x1: 2, z0: 0, z1: 3, cor: 'canjiquinha', relevo: 0.05 }] })], ['faixa_ripado', 'Painel de ripado', cor({ parede: 'cinza claro', faixas: [{ x0: 3.6, x1: 5.8, z0: 0, z1: 3, cor: 'ripado', relevo: 0.06 }] })],
  ['duas_cores', 'Lados de outra cor', cor({ parede: 'amarelo ouro', lados: 'reboco branco sujo' })], ['andar_cor', 'Andar de cima de outra cor', cor({ parede: 'tijolo', andares: { 1: 'reboco branco gelo' } }, { andares: 2, h: null, pe: 2.8 })],
  ['platibanda_cor', 'Platibanda e cornija de outra cor', cor({ parede: 'rosa antigo', platibanda: 'branco' }, { platibanda: { forma: 'cornija', h: 1.1 } })], ['testeira_cor', 'Testeira pintada', cor({ parede: 'marfim', testeira: 'reboco verde escuro' })],
  ['limpa', 'Parede nova, sem mancha', cor({ parede: 'branco', manchas: 'limpa' })], ['mancha_leve', 'Mancha leve do tempo', cor({ parede: 'branco', manchas: 'leve' })], ['mancha_media', 'Parede encardida', cor({ parede: 'branco', manchas: 'media' })], ['mancha_forte', 'Parede muito manchada', cor({ parede: 'branco', manchas: 'forte' })]]);
/* PARTE 3: cada janela e cada porta de perto, numa parede de 3,4 m */
const vao = (j, cores = {}) => ({ contorno: R(3.4, 4), contorno_da: 'parede', cores: Object.assign({ parede: 'branco gelo' }, cores), janelas: [].concat(j), formato: { andares: 1, h: 2.9, telhado: { forma: 'laje', peitoril: 0.2 } } });
const larga = new Set(['fita', 'piso_teto', 'pele', 'vitrine', 'trio_arco', 'camarao', 'vao', 'correr3', 'correr4', 'veneziana_correr', 'fixa']), fina = new Set(['oculo', 'seteira', 'abrir1', 'basculante', 'tijolo_vidro', 'cobogo', 'ogiva']);
const medida = t => t === 'piso_teto' || t === 'vao' ? { x0: 0.5, x1: 2.9, z0: 0.02, z1: 2.5 } : t === 'pele' ? { x0: 0.3, x1: 3.1, z0: 0.05, z1: 2.6 } : t === 'vitrine' ? { x0: 0.4, x1: 3, z0: 0.1, z1: 2.4 } : t === 'fita' ? { x0: 0.3, x1: 3.1, z0: 1.3, z1: 1.95 } : t === 'seteira' ? { x0: 1.6, x1: 1.8, z0: 0.7, z1: 2.3 } : t === 'oculo' ? { x0: 1.25, x1: 2.15, z0: 1, z1: 1.9 } : t === 'meia_lua' ? { x0: 0.9, x1: 2.5, z0: 1.2, z1: 1.95 } : larga.has(t) ? { x0: 0.6, x1: 2.8, z0: 1, z1: 2.2 } : fina.has(t) ? { x0: 1.35, x1: 2.05, z0: 1.1, z1: 1.9 } : { x0: 1, x1: 2.4, z0: 1, z1: 2.2 };
const JANELA = I(3, 'Janela', Object.keys(JAN).map(t => ['janela_' + t, JAN[t], vao(Object.assign({ t, esquadria: ['quadriculada', 'colonial', 'guilhotina'].includes(t) ? 'azul' : ['vitro', 'basculante'].includes(t) ? 'cinza' : t === 'pele' ? 'preta' : undefined, moldura: ['arco', 'trio_arco', 'dupla_arco', 'oculo', 'colonial'].includes(t) ? 'reta' : undefined, cor: t === 'colonial' ? 'azul colonial' : undefined, cortina: ['correr2', 'fixa'].includes(t) ? 'creme' : undefined, aberta: t === 'maximar' ? 1 : undefined }, medida(t))), 'detalhe']));
const PORTA = I(3, 'Porta', Object.keys(POR).map(t => { const g = /enrolar|seccionada|garagem/.test(t); return ['porta_' + t, POR[t], vao(Object.assign({ t, cor: g ? 'cinza claro' : /chapa|ferro|grade/.test(t) ? 'grafite' : undefined, bandeira: t === 'colonial_porta' ? 0.22 : undefined, forma: t === 'colonial_porta' ? 'arco' : undefined, moldura: t === 'colonial_porta' ? 'reta' : undefined }, g ? { x0: 0.45, x1: 2.95, z0: 0.01, z1: 2.4 } : ['dupla', 'colonial_porta', 'vidro_aluminio', 'correr_vidro', 'balcao', 'vidro_temperado'].includes(t) ? { x0: 0.95, x1: 2.45, z0: 0.01, z1: 2.4 } : t === 'pivotante' ? { x0: 1, x1: 2.3, z0: 0.01, z1: 2.5 } : { x0: 1.2, x1: 2.1, z0: 0.01, z1: 2.15 })), 'detalhe']; }));
const J0 = { t: 'correr2', x0: 1, x1: 2.4, z0: 1, z1: 2.2 };
const VIDRO = I(3, 'Vidro', Object.keys(VID).map(v => ['vidro_' + v, 'Vidro ' + v, vao(Object.assign({}, J0, { vidro: v })), 'detalhe']));
const ESQUADRIA = I(3, 'Esquadria', Object.keys(ESQ).map(e => ['esquadria_' + e.replace(/ /g, '_'), 'Esquadria ' + e, vao(Object.assign({}, J0, { t: 'abrir2', esquadria: e })), 'detalhe']));
const GRADEJ = I(3, 'Grade da janela', Object.keys(GRA).map(g => ['grade_' + g, GRA[g], vao(Object.assign({}, J0, { grade: g })), 'detalhe']));
const MOLDURA = I(3, 'Moldura e complemento', Object.keys(MOL).map(m => ['moldura_' + m, MOL[m], vao(Object.assign({}, J0, { moldura: m }), { parede: 'terracota' }), 'detalhe']).concat([
  ['peitoril', 'Peitoril de mármore', vao(Object.assign({}, J0, { peitoril: 'marmore' })), 'detalhe'], ['cortina', 'Com cortina', vao(Object.assign({}, J0, { cortina: 'creme' })), 'detalhe'], ['ar_janela', 'Ar-condicionado de janela', vao(Object.assign({}, J0, { ar: 0.35 })), 'detalhe'],
  ['bandeira', 'Com bandeira de vidro em cima', vao(Object.assign({}, J0, { bandeira: 0.28 })), 'detalhe'], ['floreira', 'Com floreira', vao(Object.assign({}, J0, { floreira: 'tijolo' })), 'detalhe'], ['janela_meio_aberta', 'Maxim-ar aberta', vao({ t: 'maximar', x0: 1, x1: 2.4, z0: 1.2, z1: 2, aberta: 1 }), 'detalhe'],
  ['persiana_meia', 'Persiana pela metade', vao({ t: 'persiana', x0: 1, x1: 2.4, z0: 0.9, z1: 2.2, aberta: 0.5 }), 'detalhe'], ['predio_janelas', 'Fachada de prédio (as janelas repetem)', { contorno: R(10, 10), contorno_da: 'parede', cores: { parede: 'branco gelo', telha: 'laje' }, janelas: [{ t: 'correr2', x0: 1, x1: 2.4, z0: 1, z1: 2.2, n: 3, ate: 7.6, sobe: { n: 5, dz: 2.8 } }, { t: 'vidro_aluminio', x0: 4.2, x1: 5.8, z0: 0, z1: 2.4 }], formato: { andares: 5, pe: 2.8, telhado: { forma: 'laje', peitoril: 0.9 } } }, 'rua']]));
/* PARTE 4: cada planta na frente de um muro branco baixo */
const FILAS = new Set(['sebe', 'parede', 'cascata', 'chao', 'forracao', 'matinho', 'canteiro', 'jardineira']);
const jardim = (p, L = 3.4, h = 2.2) => ({ contorno: R(L, 0.2), contorno_da: 'parede', cores: { parede: 'branco gelo', laje: 'branco' }, verde: [].concat(p), formato: { andares: 1, h, telhado: { forma: 'nenhum' } } });
const VERDE = I(4, 'Planta', Object.entries(PLANTAS).map(([t, T]) => { const g = (T.h || 0) > 3.4, f = FILAS.has(T.f); return ['planta_' + t, T.n, jardim(f ? (T.f === 'parede' || T.f === 'cascata' ? { t, x0: 0.3, x1: 3.1, y: 0, cru: true } : { t, x0: 0.3, x1: 3.1, y: -0.9, w: T.f === 'chao' ? 1.4 : undefined, cru: true }) : { t, x: 1.7, y: g ? -1.2 : -0.9, z0: T.f === 'barba' ? 1.8 : 0, cru: true }), g ? 'arvore' : 'detalhe']; }));
const VASOS = I(4, 'Vaso', [['barro', 'Vaso de barro'], ['cimento', 'Vaso de cimento'], ['branco', 'Vaso branco'], ['preto', 'Vaso preto']].map(([v, n], i) => ['vaso_' + v, n, jardim({ t: ['ixora', 'agave', 'fenix', 'rafis'][i], x: 1.7, y: -0.9, h: [0.9, 0.8, 1.4, 1.4][i], w: [0.9, 0.9, 1.4, 1][i], vaso: v, cru: true }), 'detalhe']));
/* PARTE 5: o muro, a grade, o portão num trecho de 4 m; o que se prende, numa parede */
const frente = a => ({ contorno: [[0, 7], [4, 7], [4, 7.2], [0, 7.2]], contorno_da: 'parede', formato: { vazio: true }, acabamento: a }), MU = (t, o = {}) => frente({ muro: [Object.assign({ t, x0: 0, x1: 4, y: 0, h: 2, cru: true }, o)] });
const MURO = I(5, 'Muro', [['muro_vazado', 'Muro liso com vazados de cobogó', MU('liso', { h: 2.1, vazados: [{ x0: 1, x1: 2.6, z0: 0.9, z1: 1.5 }, { x0: 4, x1: 5.6, z0: 0.9, z1: 1.5 }] }), 'detalhe']].concat(Object.entries(MUROS).map(([t, n]) => ['muro_' + t, n, MU(t, Object.assign({ h: t === 'arrimo' || t === 'gabiao' ? 1.4 : 2.1 }, t === 'bloquinho' || t === 'tijolo' ? { pilares: { cada: 4, cor: 'branco' } } : t === 'paineis' ? { cor2: 'grafite' } : {})), 'detalhe'])));
const GRADIL = I(5, 'Grade da frente', Object.entries(GRADIS).map(([t, n]) => ['gradil_' + t, n, MU(t, { h: t === 'corrente' ? 0.9 : t === 'cerca_paulista' ? 1.2 : 1.9, cor: /ripas|paulista|bambu/.test(t) ? undefined : ['preto', 'branco', 'verde escuro'][n.length % 3] }), 'detalhe']));
const TOPO = I(5, 'Topo do muro', Object.entries(TOPOS).map(([t, n]) => ['topo_' + t, n, MU('liso', { h: 1.8, topo_t: t }), 'detalhe']).concat([['muro_inclinado', 'Muro de testa inclinada', MU('liso', { h: 1.4, h2: 2.3, x1: 4 }), 'detalhe'], ['muro_barrado', 'Muro com barrado de pedra', MU('liso', { base: { h: 0.8, cor: 'pedra irregular' } }), 'detalhe'], ['pilar_bola', 'Pilares com bola', MU('mureta_grade', { pilares: { cada: 2, bola: true, cor: 'branco' }, cor: 'preto' }), 'detalhe']]));
const PORTAO = I(5, 'Portão', Object.entries(PORTOES).map(([t, n]) => { const p = /^porta_/.test(t), a = p ? 1.5 : 0.5, b = p ? 2.5 : 3.5; return ['portao_' + t, n, frente({ muro: [{ t: 'liso', x0: 0, x1: a, y: 0, h: 2.1, cru: true }, { t: 'liso', x0: b, x1: 4, y: 0, h: 2.1, cru: true }], portoes: [{ t, x0: a, x1: b, y: 0, h: 2.1, cru: true, cor: /volutas|losango|lanca|barras/.test(t) ? 'preto' : undefined }] }), 'detalhe']; }));
const teto = new Set(['placas_solares', 'aquecedor', 'exaustor', 'antena', 'parabolica', 'caixa_dagua', 'caixa_dagua_cinza']), chaoI = new Set(['padrao', 'totem', 'bicicleta', 'botijao', 'torre_antena']);
const ITEM = I(5, 'Item preso', Object.entries(ITENS).map(([t, n]) => teto.has(t) ? ['item_' + t, n, cor({ telha: /caixa|antena|parabolica/.test(t) ? 'laje' : 'barro', parede: 'branco gelo' }, Object.assign({}, /caixa|antena|parabolica/.test(t) ? { telhado: { forma: 'laje' } } : {})), 'alto', t] : ['item_' + t, n, chaoI.has(t) ? Object.assign(MU('liso', { h: 1.9 }), { acabamento: { muro: [{ t: 'liso', x0: 0, x1: 4, y: 0, h: 1.9, cru: true }], itens: [{ t, x: 2, z: 0, y: 0, cru: true, n: undefined }] } }) : frente({ muro: [{ t: 'liso', x0: 0, x1: 4, y: 0, h: 3, cru: true, capa: false }], itens: [{ t, x: 2, z: { varal: 1.9, faixa_pano: 1, letreiro: 1.6, letreiro_luminoso: 1.6, toldo: 1.7, toldo_listrado: 1.7, toldo_fixo: 1.7, painel_grafite: 0.5, grafite: 0.8, ralo_parede: 1, relogio_luz: 0.9, relogio_agua: 0.4, calha_descida: 0 }[t] != null ? { varal: 1.9, faixa_pano: 1, letreiro: 1.6, letreiro_luminoso: 1.6, toldo: 1.7, toldo_listrado: 1.7, toldo_fixo: 1.7, painel_grafite: 0.5, grafite: 0.8, ralo_parede: 1, relogio_luz: 0.9, relogio_agua: 0.4, calha_descida: 0 }[t] : 1.4, y: 0, cru: true, n: t === 'numero' ? 247 : undefined, w: t === 'faixa_pano' ? 3.4 : undefined }] }), chaoI.has(t) && t !== 'bicicleta' && t !== 'botijao' ? 'rua' : 'detalhe'])).map(i => { const t = i.id.slice(5); if (teto.has(t)) i.ex.acabamento = { itens: [{ t, x: 3, y: /solares|aquecedor/.test(t) ? 1.6 : 2.5, no: 'telhado' }] }; return i; });
/* PARTES 6 E 7: um pedaço de rua de 7 m, com a calçada de 3 m (o fio em v = 0, a rua pro lado de baixo) */
const rua = (c = {}, o = {}) => ({ chao: Object.assign({ ruas: { r: [{ eixo: [[-12, -4], [19, -4]], larg: 8 }] }, calcadas: [Object.assign({ fio: [[0, 0], [7, 0]], larg: 3, fundo: 0, piso: 'cimento' }, c)] }, o) });
const PISO = I(6, 'Piso da calçada', Object.entries(PISOS).map(([t, P]) => ['piso_' + t, P.n, rua({ trechos: [{ piso: t }] }), 'chao']));
const FIO = I(6, 'Meio-fio', Object.entries(FIOS).map(([t, n]) => ['fio_' + t, n, rua({ cor_fio: t }), 'chao']).concat([['rebaixo', 'Rebaixo de garagem', rua({ rebaixos: [[2, 5]], piso: 'paver_retangular' }), 'chao'], ['emenda', 'Emenda de dois pisos', rua({ trechos: [{ piso: 'portuguesa_ondas', ate: 3.5 }, { piso: 'paver_espinha' }] }), 'chao'], ['calcada_mato', 'Calçada tomada de mato', rua({ trechos: [{ piso: 'placas_mato', mato: 1.4 }] }), 'chao'], ['canteiro_meio', 'Canteiro do meio da avenida', rua({}, { canteiros: [{ pol: [[0, -3.4], [7, -3.4], [7, -1.4], [0, -1.4]], piso: 'grama', mato: 0.5 }] }), 'chao']]));
const PINTA = I(6, 'Pintura da rua', Object.entries(PINTURAS).map(([t, n]) => { const l = [[-6, -2.6], [13, -2.6]], X = { faixa_pedestre: { de: [1.2, -2.6], ate: [6, -2.6], larg: 3.4 }, retencao: { pts: [[3.5, -0.5], [3.5, -5]] }, texto: { txt: 'PARE', u: 3.5, v: -2.4, topo: [0, 1], larg: 3, h: 2 }, seta: { u: 3.5, v: -2.4, topo: [0, 1], lado: 'dir' }, vaga: { u: 3.5, v: -0.2, topo: [0, -1], h: 1.6 }, vagas: { de: [0.5, -0.4], ate: [6.5, -0.4], n: 3, prof: 3.6, giro: -90 }, vaga_deficiente: { u: 3.5, v: -2.2, topo: [0, 1], w: 1.8 }, zebrado: { pol: [[1, -0.8], [6, -0.8], [6, -3.6], [1, -3.6]], passo: 1.2 }, lombada: { de: [3.5, -0.4], ate: [3.5, -6], w: 1.8 }, ciclofaixa: { pts: [[-6, -1.2], [13, -1.2]] } }[t] || { pts: l }; return ['pintura_' + t, n, rua({}, { pintura: [Object.assign({ t }, X)] }), 'rua_baixo']; }));
const altos = /^(poste|semaforo|ponto_onibus|banca|quiosque|orelhao|cacamba)/, planos = /^(tampa|registro|tatil|gola|grelha|rampa|boca|bueiro)/;
const ITEMR = I(7, 'Item da calçada', Object.entries(ITENS_RUA).map(([t, n]) => ['rua_' + t, n, rua({ piso: 'portuguesa' }, { itens: [Object.assign({ t, u: 3.5, v: /boca|bueiro|grelha|rampa/.test(t) ? 0 : /^(poste|placa|semaforo|lixeira|frade)/.test(t) ? 0.6 : 1.3 }, t === 'placa_rua' ? { txt: 'RUA DAS|TORCIDAS' } : t === 'planta' ? { de: 'arvorezinha' } : {})] }), t === 'poste_praca' ? 'rua_praca' : altos.test(t) ? (/^(poste|semaforo$)/.test(t) ? 'rua_alto' : 'rua_medio') : planos.test(t) ? 'chao' : /^placa_|semaforo_p/.test(t) ? 'rua_medio' : 'rua_perto']).concat([['fiacao', 'A fiação entre os postes', rua({}, { itens: [{ t: 'poste_trafo', u: 0.5, v: 0.6 }, { t: 'poste', u: 22, v: 0.6 }], fios: [[[0.5, 0.6], [22, 0.6]]] }), 'rua_alto']]));
export const CARDAPIO = [...TELHADOS, ...EM_CIMA, ...PLATIBANDAS, ...ANDARES, ...VOLUMES, ...COLUNAS, ...GUARDAS, ...MODELO, ...CORES, ...REVEST, ...TELHA, ...DETALHE, ...JANELA, ...PORTA, ...VIDRO, ...ESQUADRIA, ...GRADEJ, ...MOLDURA, ...VERDE, ...VASOS, ...MURO, ...GRADIL, ...TOPO, ...PORTAO, ...ITEM, ...PISO, ...FIO, ...PINTA, ...ITEMR];
