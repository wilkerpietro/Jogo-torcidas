/* =========================================================
   OS PANOS DA TORCIDA NO CENÁRIO DO BLENDER (dono, 23/12/2026:
   "Faça o pano de faixa e bandeira pra preencher nos ambientes da
   torcida")

   O modelo traz os panos (ferramentas/blender/panos.py) num material só,
   `panos`, cada um num pedaço da mesma folha de 1024 × 1024. Aqui a folha
   é desenhada com a torcida DONA do lugar: quatro faixas dela (a de
   verdade, quando existe: patrimonio.js), a bandeira, a listrada, o escudo
   pintado e o nome. Os pedaços têm de ser os mesmos do panos.py.
   Uma folha, um material, um desenho por quadro: serve pro PC fraco.
   ========================================================= */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';
import { coresDaCasa } from './paredes3d.js?v=dc2be77038';

const L = 1024;
const LETRA = '"Barlow Condensed", "Arial Narrow", system-ui, sans-serif';
const claro = c => { const [r, g, b] = new THREE.Color(c).toArray(); return 0.21 * r + 0.72 * g + 0.07 * b; };

/* `o`: a ficha da torcida; `lugar`: o que vai escrito na fachada da subsede. Devolve { textura, conferir(), liberar() } */
export function folhaDosPanos(o, lugar) {
  const cv = document.createElement('canvas'); cv.width = cv.height = L;
  const x = cv.getContext('2d'), P = TO.patrimonio, W = TO.mundo;
  const k = W.coresDaTorcida(o) || {}, c1 = k.cor || '#555555';
  let c2 = k.cor2 || '#f4f4f4';
  if (Math.abs(claro(c1) - claro(c2)) < 0.03) c2 = claro(c1) > 0.3 ? '#141414' : '#f4f4f4';
  const c3 = k.cor3 || c2, nome = String(o.nome || '').toUpperCase(), sigla = String((W.siglaTorcida && W.siglaTorcida(o)) || nome.slice(0, 3)).toUpperCase();
  /* (o nome vai direto na parede: as cores são as da casa) */
  const casa = coresDaCasa(o), fundo = casa[0] || c1, tinta = casa.find(c => Math.abs(claro(c) - claro(fundo)) > 0.12) || (claro(fundo) > 0.3 ? '#141414' : '#f4f4f4');
  const faixas = [0, 1, 2, 3].map(i => P && P.imagemDaFaixaObj ? P.imagemDaFaixaObj(o, 'faixa', i) : null);
  const band = P && P.imagemDaFaixaObj ? P.imagemDaFaixaObj(o, 'bandeira', 0) : null;
  let escudo = null, versao = '';
  const esc = TO.dados && TO.dados.escudos && TO.dados.escudos.torcidas;
  if (esc && o.id && esc[o.id]) {
    const c = `img/escudos/torcida-${o.id}.png`, im = new Image();
    im.onload = () => { escudo = im; versao = ''; };
    im.src = (window.__EMBUTIDOS && window.__EMBUTIDOS[c]) || c;
  }
  const texto = (t, cx, cy, larg, px, cor, borda) => {
    x.textAlign = 'center'; x.textBaseline = 'middle';
    do { x.font = `700 ${px}px ${LETRA}`; px -= 2; } while (x.measureText(t).width > larg && px > 10);
    if (borda) { x.lineJoin = 'round'; x.lineWidth = Math.max(4, px * 0.12); x.strokeStyle = borda; x.strokeText(t, cx, cy); }
    x.fillStyle = cor; x.fillText(t, cx, cy);
  };
  function pintar() {
    x.clearRect(0, 0, L, L);
    faixas.forEach((f, i) => {
      x.fillStyle = c1; x.fillRect(0, i * 128, L, 128);
      if (!f) { texto(nome, L / 2, i * 128 + 66, L - 60, 96, c2); return; }
      /* (a arte lisa: o pano do modelo já tem a dobra. A que não é de 8 pra 1 fica no meio, com a cor da torcida dos lados) */
      const a = f._lisa || f, e = Math.min(L / a.width, 128 / a.height), w = a.width * e, h = a.height * e;
      /* (a gerada tem 4 pra 1: no pano comprido, o nome é escrito de novo, largo) */
      if (!f.real && a.width / a.height < 4.2) {
        x.strokeStyle = c2; x.lineWidth = 6; x.strokeRect(7, i * 128 + 7, L - 14, 114);
        const d = P.dizerDaFaixa ? P.dizerDaFaixa(o, i).grande : nome; texto(d, L / 2, i * 128 + 68, L - 80, 92, c2);
      } else x.drawImage(a, (L - w) / 2, i * 128 + (128 - h) / 2, w, h);
    });
    if (band) x.drawImage(band, 0, 512, 320, 320); else { x.fillStyle = c1; x.fillRect(0, 512, 320, 320); }
    for (let i = 0; i < 5; i++) { x.fillStyle = i % 2 ? c2 : c1; x.fillRect(320, 512 + i * 64, 320, 64); }
    if (escudo) x.drawImage(escudo, 400, 592, 160, 160); else texto(sigla, 480, 676, 250, 130, c2, c1);
    /* o escudo pintado: o anel, o nome em cima, a sigla */
    const mx = 832, my = 704;
    for (const [r, c] of [[186, c2], [174, c1], [122, c2], [114, c1]]) { x.fillStyle = c; x.beginPath(); x.arc(mx, my, r, 0, 7); x.fill(); }
    const T = nome.length > 20 ? sigla : nome, passo = Math.min(0.24, 2.7 / T.length);
    x.fillStyle = c2; x.font = `700 ${Math.min(44, passo * 190)}px ${LETRA}`; x.textAlign = 'center'; x.textBaseline = 'middle';
    for (let i = 0; i < T.length; i++) { const a = (i - (T.length - 1) / 2) * passo; x.save(); x.translate(mx + Math.sin(a) * 148, my - Math.cos(a) * 148); x.rotate(a); x.fillText(T[i], 0, 0); x.restore(); }
    for (let i = -2; i <= 2; i++) { const a = Math.PI + i * 0.3; x.save(); x.translate(mx + Math.sin(a) * 148, my - Math.cos(a) * 148); x.fillText('★', 0, 0); x.restore(); }
    if (escudo) x.drawImage(escudo, mx - 80, my - 80, 160, 160); else texto(sigla, mx, my + 4, 190, 120, c2);
    [c1, c2, c3].forEach((c, i) => { x.fillStyle = c; x.fillRect(i * 64, 832, 64, 64); });
    if (lugar) texto(lugar, 416, 866, 436, 54, tinta, claro(tinta) > 0.3 ? '#101010' : '#f4f4f4');
    texto(nome, L / 2, 964, L - 40, 112, tinta, claro(tinta) > 0.3 ? '#101010' : '#f4f4f4');
  }
  const t = new THREE.CanvasTexture(cv); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  const agora = () => (escudo ? 'e' : '') + faixas.concat(band).map(c => c ? (c.versao || 0) + (c.real ? 'r' : '') : '-').join();
  return {
    textura: t,
    /* (a faixa de verdade e o escudo chegam depois: quando chegam, a folha é pintada de novo) */
    conferir() { const v = agora(); if (v === versao) return; versao = v; pintar(); t.needsUpdate = true; },
    liberar() { t.dispose(); }
  };
}
