/* =========================================================
   chegada_linha.js — A CHEGADA MONTADA NA SEGUNDA LINHA DO NAVEGADOR (29/12/2026), sem placa de vídeo

   Montar a rua de um estádio leva de 2 a 8 s de conta. Feita na página, o itinerário travava. Aqui roda o mesmo gerador, num worker: a página continua respondendo, e a conta não disputa
   a vez com a gente que também está se preparando.

   Sai daqui: as contas da rua (rua_junta3d.js, `contasDaRua`) com as fotos já lidas e no tamanho, as malhas que ficaram de fora delas, as grades de altura e de piso e os postes.

   Um worker não tem página. O gerador só usa dela duas coisas, trocadas aqui: a tela solta (os letreiros e o nome da rua, com fonte do sistema) e o carregador de fotos.
   Quem chama é `montarNaLinha` (chegada3d.js). Se algo aqui falhar, a página monta sozinha, como antes.
   ========================================================= */
import * as THREE from '../../js/lib/three-0.160.0/three.module.min.js';
import { montarNaHora, baixar, semFios, separarMiudezas, alturasDeFora, lerGrade } from './chegada3d.js?v=e73857c2f6';
import { contasDaRua, noTamanho } from './rua_junta3d.js?v=e73857c2f6';

import { GLTFLoader } from './GLTFLoader.js?v=e73857c2f6';
import { DRACOLoader } from './DRACOLoader.js?v=e73857c2f6';

self.document = { createElement: t => { if (t !== 'canvas') throw new Error('a segunda linha só tem tela solta: ' + t); return new OffscreenCanvas(1, 1); } };
/* (guarda o arquivo como veio e só abre a foto de quem usa: abertas, as de todos os estádios passariam de 100 MB) */
const vindo = new Set();      // (as fotos que ainda estão descendo)
THREE.TextureLoader.prototype.load = function (url, ok, _, erro) {
  const t = new THREE.Texture(), p = fetch(url).then(r => { if (!r.ok) throw new Error(r.status + ' ' + url); return r.blob(); }).then(b => { t.source.data = { arquivo: b }; if (ok) ok(t); }).catch(e => { if (erro) erro(e); }).finally(() => vindo.delete(p)); vindo.add(p); return t;
};

const solta = async i => i instanceof ImageBitmap || i instanceof OffscreenCanvas ? createImageBitmap(i, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }) : i;
/* o modelo gravado (o Castelão e o Maracanã): aberto aqui, com as fotos no endereço de sempre */
let leitor = null;
async function doModelo(F) {
  if (!leitor) { const d = new DRACOLoader(); d.setDecoderPath(new URL('../../js/lib/three-0.160.0/draco/', import.meta.url).href); leitor = new GLTFLoader(); leitor.setDRACOLoader(d); }
  const t = performance.now(), txt = atob((await import('../dados/' + F.modelo + '?v=e73857c2f6')).default), b = new Uint8Array(txt.length); for (let i = 0; i < txt.length; i++) b[i] = txt.charCodeAt(i);
  const raiz = (await new Promise((ok, no) => leitor.parse(b.buffer, new URL('../', import.meta.url).href, ok, no))).scene; raiz.traverse(o => { if (o.isMesh) o.material.side = THREE.DoubleSide; });
  raiz.userData.tempos = 'modelo ' + Math.round(performance.now() - t); return raiz;
}
async function montar({ F, M, n }) {
  const raiz = F.naHora ? await montarNaHora(F, true, true) : await doModelo(F), t0 = performance.now(), abertas = [];
  /* A FOTO QUE AINDA DESCE (29/12/2026): o gerador não espera por elas. Na primeira montagem da sessão, ou com a internet lenta, a foto chegava no meio da conta e a segunda linha
     caía: a página montava sozinha, travando, depois de já ter perdido o tempo daqui */
  for (const ate = performance.now() + 12000; vindo.size && performance.now() < ate;) await Promise.race([Promise.all([...vindo]), new Promise(k => setTimeout(k, 500))]);      // (a que não vem em 12 s: a página monta sozinha)
  /* as fotos de quem aparece */
  const fontes = new Map(); raiz.traverse(o => { if (o.isMesh && o.material.map) fontes.set(o.material.map.source, 1); });
  await Promise.all([...fontes.keys()].map(async s => { const a = s.data && s.data.arquivo; if (!a) return; s.data = await createImageBitmap(a, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); abertas.push([s, a]); }));
  raiz.scale.setScalar(M); raiz.updateMatrixWorld(true); semFios(raiz, M); if (!F.naHora) separarMiudezas(raiz, M);
  const fora = alturasDeFora(raiz, F.largura, F.altura, M), contas = contasDaRua(raiz, M, m => m.metalness > .2 ? 50 : 22), grades = [F.alturas, F.pisos].map(t => lerGrade(t, Math.round(F.largura / F.celula), Math.round(F.altura / F.celula))), leva = [fora.g.buffer, ...grades.map(g => g.buffer)];
  /* (um recado por grupo: num só, a página parava pra abrir o pacote) */
  for (const g of contas.grupos) { g.fotos = await Promise.all(g.fotos.map(async f => { const [W, H] = g.gav.split('x').map(Number), i = await noTamanho(f.image, W, H, f.flipY); return i === f.image ? solta(i) : i; })); postMessage({ n, grupo: g }, [...g.fotos, ...[g.P, g.N, g.C, g.U, g.K, g.tab, g.I].filter(Boolean).map(a => a.buffer)]); }
  /* o que ficou de fora vai como malha comum, na escala do modelo */
  const mats = [], fotos = [], imagens = [], malhas = []; const inv = raiz.matrixWorld.clone().invert(), deFora = []; raiz.traverse(o => { if (o.isMesh && o.visible) deFora.push(o); }); for (const o of deFora) { const m = o.material; let k = mats.indexOf(m); if (k < 0) k = mats.push(m) - 1; if (m.map && !fotos.includes(m.map)) fotos.push(m.map);
    malhas.push({ lugar: inv.clone().multiply(o.matrixWorld).toArray(), material: k, miudo: !!o.userData.miudo, lista: o.geometry.index.array, pontos: Object.entries(o.geometry.attributes).map(([n, a]) => [n, a.array, a.itemSize, a.normalized]) }); }
  for (const t of fotos) { const i = await noTamanho(t.image, t.image.width, t.image.height, t.flipY), q = i === t.image ? await solta(i) : i; imagens.push({ imagem: q, wrapS: t.wrapS, wrapT: t.wrapT, cor: t.colorSpace }); leva.push(q); }
  const bufs = new Set(); for (const o of malhas) { bufs.add(o.lista.buffer); for (const p of o.pontos) bufs.add(p[1].buffer); } leva.push(...bufs);
  for (const [s, a] of abertas) { s.data.close(); s.data = { arquivo: a }; }
  return [{ fora, grades, malhas, fotos: imagens, ficha: { alturas: F.alturas, pisos: F.pisos, postes: F.postes }, tempos: raiz.userData.tempos + ', contas ' + Math.round(performance.now() - t0),
    materiais: mats.map(m => ({ nome: m.name, luz: !!m.isMeshBasicMaterial, aspereza: m.roughness, metal: m.metalness, side: THREE.DoubleSide, cores: m.vertexColors, cor: m.color.toArray(), brilho: m.emissive ? m.emissive.getHex() : 0, foto: m.map ? fotos.indexOf(m.map) : -1, transparent: m.transparent, opacity: m.opacity, alphaTest: m.alphaTest, depthWrite: m.depthWrite })) }, leva];
}
/* (um pedido de cada vez; sem ficha, só baixa o gerador e as peças) */
let vez = Promise.resolve();
self.onmessage = ({ data: d }) => { vez = vez.then(async () => { if (!d.F) { const [C] = await baixar(); await C.adiantarPecas(THREE); postMessage({ n: d.n }); return; } const [r, leva] = await montar(d); r.n = d.n; postMessage(r, leva); }).catch(e => postMessage({ n: d.n, erro: String((e && e.stack) || e).slice(0, 600) })); };
