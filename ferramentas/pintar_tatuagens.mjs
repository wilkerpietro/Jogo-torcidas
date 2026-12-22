/* PINTA AS TATUAGENS NA TEXTURA DA PELE (dono, 22/12/2026: "faz as tatuagens
   de pescoço e braço"). A textura da pele tem o tronco e as pernas, que a roupa
   sempre cobre: é nesse espaço que os desenhos entram, e o jogo não ganha
   textura nova. Lê a pele de dentro
   de img/boneco_leve.glb e grava img/pele_tatuada.jpg, que
   ferramentas/afinar_cabeca.mjs põe dentro do boneco. As casas estão em
   ferramentas/casas_tatuagem.mjs. As letras são fontes da casa.

   Uso: node ferramentas/pintar_tatuagens.mjs [copia grande.png]   (precisa do playwright) */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { CASAS, BRACO_CM, PESCOCO_CM } from './casas_tatuagem.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const b64 = f => fs.readFileSync(path.join(RAIZ, f)).toString('base64');
function peleDoModelo() {
  const b = fs.readFileSync(path.join(RAIZ, 'img/boneco_leve.glb')), n = b.readUInt32LE(12), j = JSON.parse(b.slice(20, 20 + n)), v = j.bufferViews[j.images[0].bufferView], o = 28 + n + (v.byteOffset || 0);
  return b.slice(o, o + v.byteLength).toString('base64');
}
const nav = await chromium.launch(), pg = await nav.newPage();
const [jpg, grande] = await pg.evaluate(async ({ pele, fontes, CASAS, BRACO_CM, PESCOCO_CM }) => {
  for (const [n, d] of fontes) { const f = new FontFace(n, `url(data:font/woff2;base64,${d})`); await f.load(); document.fonts.add(f); }
  const im = new Image(); im.src = 'data:image/png;base64,' + pele; await im.decode();
  const E = 6, L = 512, cv = document.createElement('canvas'); cv.width = cv.height = L * E; const c = cv.getContext('2d');
  c.drawImage(im, 0, 0, L * E, L * E);
  const p1 = document.createElement('canvas'); p1.width = p1.height = 1; const q1 = p1.getContext('2d'); q1.drawImage(im, 0.02 * im.width - 2, 0.02 * im.height - 2, 4, 4, 0, 0, 1, 1); const [r, g, b] = q1.getImageData(0, 0, 1, 1).data;
  const T = a => `rgba(22,27,36,${a})`, PI = Math.PI;
  let semente = 7; const rnd = () => (semente = (semente * 16807) % 2147483647) / 2147483647;
  const forma = (f, cor, lin, w) => { c.beginPath(); f(); if (cor) { c.fillStyle = cor; c.fill(); } if (lin) { c.strokeStyle = lin; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.stroke(); } };
  const em = (x, y, a, s, f) => { c.save(); c.translate(x, y); c.rotate(a); c.scale(s, s); f(); c.restore(); };
  const PELE = `rgb(${r},${g},${b})`;
  /* sombra esfumada */
  const fumo = (x, y, R, a) => { const q = c.createRadialGradient(x, y, 0, x, y, R); q.addColorStop(0, T(a)); q.addColorStop(1, T(0)); c.fillStyle = q; c.fillRect(x - R, y - R, 2 * R, 2 * R); };
  /* a rosa de raio 1: as pétalas de fora pra dentro, escuras no fundo e claras na beira */
  const rosa = (x, y, R, giro = 0) => em(x, y, giro, R, () => {
    for (const [n, d, t, o] of [[6, 0.56, 0.50, 0], [5, 0.36, 0.42, 0.5], [4, 0.19, 0.30, 0.2]]) for (let k = 0; k < n; k++) em(0, 0, (k + o) * 2 * PI / n, 1, () => {
      const q = c.createRadialGradient(d - t * 0.9, 0, 0, d, 0, t * 1.1); q.addColorStop(0, T(0.95)); q.addColorStop(0.55, T(0.42)); q.addColorStop(1, T(0.08));
      forma(() => { c.moveTo(d - t, 0); c.bezierCurveTo(d - t * 0.7, -t * 1.25, d + t * 0.75, -t * 1.0, d + t * 0.82, -0.04); c.bezierCurveTo(d + t * 0.85, t * 1.0, d - t * 0.7, t * 1.25, d - t, 0); }, PELE);
      forma(() => { c.moveTo(d - t, 0); c.bezierCurveTo(d - t * 0.7, -t * 1.25, d + t * 0.75, -t * 1.0, d + t * 0.82, -0.04); c.bezierCurveTo(d + t * 0.85, t * 1.0, d - t * 0.7, t * 1.25, d - t, 0); }, q, T(0.95), 0.075);
    });
    forma(() => { c.arc(0, 0, 0.13, 0, 5); }, T(0.9)); 
  });
  const folha = (x, y, R, a) => em(x, y, a, R, () => { const f = () => { c.moveTo(0, 0); c.quadraticCurveTo(0.5, -0.45, 1.25, 0); c.quadraticCurveTo(0.5, 0.45, 0, 0); }; forma(f, PELE); forma(f, T(0.55), T(0.95), 0.08); forma(() => { c.moveTo(0, 0); c.lineTo(1.1, 0); }, null, PELE, 0.06); });
  const estrela = (x, y, R, cheia = 1) => em(x, y, -PI / 2, R, () => { for (let k = 0; k < 5; k++) em(0, 0, k * 2 * PI / 5, 1, () => { forma(() => { c.moveTo(0, 0); c.lineTo(1, 0); c.lineTo(0.4 * Math.cos(PI / 5), 0.4 * Math.sin(PI / 5)); }, T(0.95 * cheia), T(0.95), 0.07); forma(() => { c.moveTo(0, 0); c.lineTo(1, 0); c.lineTo(0.4 * Math.cos(PI / 5), -0.4 * Math.sin(PI / 5)); }, PELE, T(0.95), 0.07); }); });
  const cruz = (x, y, h) => em(x, y, 0, h, () => { const f = () => { const w = 0.085, m = 0.13; c.moveTo(-w, -0.5); c.lineTo(0, -0.58); c.lineTo(w, -0.5); c.lineTo(w * 0.8, -0.24); c.lineTo(0.30, -0.24 - 0.02); c.lineTo(0.37, -0.16); c.lineTo(0.30, -0.07); c.lineTo(w * 0.8, -0.08); c.lineTo(w, 0.5); c.lineTo(0, 0.6); c.lineTo(-w, 0.5); c.lineTo(-w * 0.8, -0.08); c.lineTo(-0.30, -0.07); c.lineTo(-0.37, -0.16); c.lineTo(-0.30, -0.26); c.lineTo(-w * 0.8, -0.24); c.closePath(); }; forma(f, T(0.92), T(1), 0.03); forma(() => { c.moveTo(0, -0.46); c.lineTo(0, 0.46); c.moveTo(-0.27, -0.16); c.lineTo(0.27, -0.16); }, null, PELE, 0.028); });
  const caveira = (x, y, R) => em(x, y, 0, R, () => {
    const cr = () => { c.moveTo(-0.45, 0.45); c.bezierCurveTo(-0.95, 0.25, -0.95, -0.95, 0, -0.98); c.bezierCurveTo(0.95, -0.95, 0.95, 0.25, 0.45, 0.45); c.lineTo(0.38, 0.88); c.quadraticCurveTo(0, 1.05, -0.38, 0.88); c.closePath(); };
    forma(cr, PELE); const q = c.createRadialGradient(-0.1, -0.35, 0.2, 0, 0, 1.1); q.addColorStop(0, T(0)); q.addColorStop(1, T(0.75)); forma(cr, q, T(1), 0.085);
    for (const s of [-1, 1]) forma(() => c.ellipse(s * 0.34, -0.02, 0.25, 0.27, s * 0.25, 0, 7), T(0.97)); forma(() => { c.moveTo(0, 0.22); c.lineTo(-0.12, 0.44); c.lineTo(0.12, 0.44); c.closePath(); }, T(0.97));
    for (let k = -3; k <= 3; k++) forma(() => { c.moveTo(k * 0.11, 0.58); c.lineTo(k * 0.10, 0.92); }, null, T(0.95), 0.045); forma(() => { c.moveTo(-0.36, 0.73); c.lineTo(0.36, 0.73); }, null, T(0.95), 0.045);
  });
  const relogio = (x, y, R) => em(x, y, 0, R, () => { forma(() => c.arc(0, 0, 1, 0, 7), PELE); const q = c.createRadialGradient(0, 0, 0.4, 0, 0, 1); q.addColorStop(0, T(0.05)); q.addColorStop(1, T(0.6)); forma(() => c.arc(0, 0, 1, 0, 7), q, T(1), 0.13); forma(() => c.arc(0, 0, 0.8, 0, 7), null, T(0.9), 0.04); c.fillStyle = T(1); c.font = '0.30px germ'; c.textAlign = 'center'; c.textBaseline = 'middle'; ['XII', 'III', 'VI', 'IX'].forEach((t, k) => c.fillText(t, 0.6 * Math.sin(k * PI / 2), -0.6 * Math.cos(k * PI / 2))); forma(() => { c.moveTo(0, 0); c.lineTo(0.12, -0.55); c.moveTo(0, 0); c.lineTo(-0.36, 0.2); }, null, T(1), 0.09); });
  const andorinha = (x, y, R, s) => { c.save(); c.translate(x, y); c.scale(R * s, R); const f = () => { c.moveTo(1.0, -0.12); c.quadraticCurveTo(0.7, -0.36, 0.42, -0.2); c.quadraticCurveTo(0.2, -1.0, -0.55, -1.05); c.quadraticCurveTo(-0.15, -0.6, -0.2, -0.05); c.quadraticCurveTo(-0.7, 0.3, -1.1, 0.75); c.lineTo(-0.62, 0.55); c.lineTo(-0.75, 1.0); c.quadraticCurveTo(-0.2, 0.55, 0.12, 0.3); c.quadraticCurveTo(0.3, 0.75, 0.05, 1.0); c.quadraticCurveTo(0.75, 0.75, 0.62, 0.12); c.closePath(); }; forma(f, T(0.9), T(1), 0.06); forma(() => { c.moveTo(0.5, -0.05); c.quadraticCurveTo(0.2, -0.1, -0.1, 0.12); c.moveTo(0.2, -0.35); c.lineTo(-0.2, -0.75); c.moveTo(0.32, 0.25); c.lineTo(0.35, 0.65); }, null, PELE, 0.07); c.restore(); };
  const letras = (t, x, y, h, fonte, esp = 0, larg) => { c.save(); c.translate(x, y); c.font = `${h}px ${fonte}`; c.textAlign = 'center'; c.textBaseline = 'middle'; if (larg) { const w = c.measureText(t).width; c.scale(larg / w, 1); } if (esp) { c.strokeStyle = T(1); c.lineWidth = esp; c.lineJoin = 'round'; c.strokeText(t, 0, 0); } c.fillStyle = T(1); c.fillText(t, 0, 0); c.restore(); };
  const conta = (P, R) => { for (const [x, y] of P) forma(() => c.arc(x, y, R, 0, 7), T(0.95)); };
  /* o lugar do desenho, em centímetros; o que passa da lateral volta do outro lado */
  const casa = ([x, y, w, h], [W, H], desenho) => { c.save(); c.beginPath(); c.rect((x - 1) * E, (y - 1) * E, (w + 2) * E, (h + 2) * E); c.clip(); c.fillStyle = PELE; c.fillRect((x - 1) * E, (y - 1) * E, (w + 2) * E, (h + 2) * E); for (const d of [-1, 1, 0]) { semente = 7; c.save(); c.translate((x + d * w) * E, y * E); c.scale(w * E / W, h * E / H); desenho(W, H); c.restore(); } c.restore(); };
  /* (a sombra some no alto e termina numa faixa no punho) */
  const acabar = (W, H, y) => { const q = c.createLinearGradient(0, 0, 0, 2.4); q.addColorStop(0, `rgba(${r},${g},${b},1)`); q.addColorStop(1, `rgba(${r},${g},${b},0)`); c.fillStyle = q; c.fillRect(-1, -1, W + 2, 3.4); c.fillStyle = PELE; c.fillRect(-1, H - y, W + 2, y + 1); c.fillStyle = T(0.95); c.fillRect(-1, H - y, W + 2, 0.7); };
  const BRACOS = [
    /* fechado de rosas */
    (W, H) => { for (const [x, y, R] of [[4, 6, 7], [18, 4, 7], [24, 14, 7], [10, 15, 7], [3, 23, 7], [18, 24, 7], [10, 30, 6], [25, 31, 6]]) fumo(x, y, R, 0.75);
      for (const [x, y, R, a] of [[7, 3, 3, 0.4], [21, 9, 3.2, 2.6], [5, 11, 3, -0.6], [16, 10, 3, 1.2], [22, 19, 3.2, 0.4], [4, 18.5, 3, 2.4], [14, 21, 3, 3.6], [7, 28, 2.8, 1.8], [20, 29, 2.8, -0.3], [26, 25, 2.8, 2.2], [13, 32, 2.2, 0.2]]) folha(x, y, R, a);
      rosa(14, 5.6, 4.3, 0.3); rosa(1, 8, 3.7, 1); rosa(21, 14.6, 4.3, 0.9); rosa(9, 15.6, 4.5, 0.1); rosa(1, 22.5, 3.7, 0.5); rosa(16, 25, 4.3, 0.7); rosa(24, 28, 2.8, 0.2); rosa(7.5, 29.3, 3.1, 1.2);
      acabar(W, H, 1.9); },
    /* tribal */
    (W, H) => { const gancho = (x, y, a, s) => em(x, y, a, s, () => forma(() => { c.moveTo(0, 0); c.bezierCurveTo(2.6, -0.6, 4.4, -3.2, 3.6, -7.2); c.bezierCurveTo(3.2, -4.6, 1.6, -3.4, 0.2, -3.2); c.bezierCurveTo(1.6, -4.6, 1.6, -6.6, 0.4, -8.4); c.bezierCurveTo(0.6, -5.4, -1.4, -3.6, -2.4, -0.6); c.closePath(); }, T(0.97)));
      for (let k = 0; k < 4; k++) { const x = 3.5 + k * W / 4; gancho(x, 11.5, 0.05, 1.12); gancho(x + 3.5, 13, PI + 0.05, 1.12); em(x + 1.6, 12.2, 0.78, 1, () => { c.fillStyle = PELE; c.fillRect(-0.7, -0.7, 1.4, 1.4); }); forma(() => { c.moveTo(x - 1, 26); c.quadraticCurveTo(x + 0.6, 23, x, 18.5); c.quadraticCurveTo(x + 3.6, 22, x + 2, 26.5); c.quadraticCurveTo(x + 1.4, 30, x + 0.2, 33); c.quadraticCurveTo(x + 0.8, 29, x - 1, 26); }, T(0.97)); }
      c.fillStyle = T(0.97); c.fillRect(-1, 16, W + 2, 1.1); c.fillRect(-1, 17.7, W + 2, 0.45); },
    /* letra gótica ao longo do braço, cruz com terço e estrelas */
    (W, H) => { fumo(7, 9, 8, 0.45); fumo(7, 25, 8, 0.45); fumo(20, 10, 8, 0.4); fumo(20, 27, 8, 0.45); em(7.2, 17, -PI / 2, 1, () => letras('Lealdade', 0, 0, 8.6, 'olde', 0.25, 30));
      const P = []; for (let k = 0; k <= 30; k++) { const a = -PI * 0.5 + (k / 30 - 0.5) * PI * 1.7; P.push([20 + 5.2 * Math.cos(a), 9 + 6 * Math.sin(a)]); } conta(P, 0.42); conta([[20.4, 15.2], [20, 16.6], [20, 18]], 0.42); cruz(20, 24.5, 11);
      estrela(20, 8.6, 2.6); estrela(14.8, 20, 1.3); estrela(25.6, 19.4, 1.3); estrela(15.4, 31.5, 1.2); estrela(25, 31.5, 1.2); },
    /* caveira, relógio, rosa e fumaça */
    (W, H) => { for (let k = 0; k < 16; k++) fumo(rnd() * W, 2 + rnd() * (H - 5), 5 + rnd() * 3, 0.6); folha(4, 17, 4, 2.8); folha(10, 19, 4, 0.2); folha(18, 18, 3.4, 2.6); folha(24, 20, 3.4, 0.5);
      caveira(8, 9, 6.6); relogio(21.6, 8.6, 5.0); rosa(20.8, 20.6, 4.8, 0.4); caveira(21, 30, 3.0); rosa(7, 23.6, 4.6, 0.9); rosa(1, 30, 2.6, 0.2); rosa(12.6, 30.4, 2.8, 0.1); acabar(W, H, 1.9); }
  ];
  /* pescoço: a frente é a emenda; o lado direito dele em W/4, a nuca no meio, o esquerdo em 3W/4 */
  const PESCOCOS = [
    (W, H) => { for (const x of [W * 0.225, W * 0.775]) { fumo(x, 8.4, 5, 0.3); letras('Só Deus', x, 7.5, 3.0, 'olde', 0.12, 8.4); letras('pode julgar', x, 10.1, 3.0, 'olde', 0.12, 10.4); estrela(x - 5.4, 8, 0.8); estrela(x + 5.2, 8, 0.8); } cruz(W / 2, 7.6, 9); fumo(W / 2, 8, 5, 0.3); for (const s of [-1, 1]) for (let k = 0; k < 5; k++) forma(() => { c.moveTo(W / 2 + s * 0.9, 6.4 + k * 0.5); c.quadraticCurveTo(W / 2 + s * 2.4, 3.2 + k * 0.7, W / 2 + s * (4.0 - k * 0.45), 4.4 + k * 1.25); c.quadraticCurveTo(W / 2 + s * 2.4, 5.6 + k * 0.9, W / 2 + s * 0.9, 7.0 + k * 0.6); }, T(0.7), T(1), 0.16); },
    (W, H) => { for (const x of [W * 0.25, W * 0.75]) { fumo(x, 8.6, 5.4, 0.55); folha(x - 1.6, 7.4, 3.2, 3.4); folha(x + 1.6, 7.6, 3.2, -0.2); folha(x - 1, 10.8, 3.2, 2.7); folha(x + 1, 10.8, 3.2, 0.5); rosa(x, 8.6, 3.4, x); } andorinha(W / 2, 7.6, 4.2, 1); estrela(W / 2 - 5, 12, 1); estrela(W / 2 + 5, 4.4, 1); },
    (W, H) => { fumo(W / 2, 8, 9, 0.3); letras('Família', W / 2, 7.2, 6.6, 'olde', 0.2, 14); forma(() => { c.moveTo(W / 2 - 7, 11.4); c.quadraticCurveTo(W / 2, 13.6, W / 2 + 7, 11.4); }, null, T(1), 0.35); for (const s of [-1, 1]) { caveira(W / 2 + s * 11.4, 9.3, 2.7); estrela(W / 2 + s * 15.4, 9.8, 1.2); estrela(W / 2 + s * 8, 13.4, 1.0); } }
  ];
  CASAS.braco.forEach((q, k) => casa(q, BRACO_CM, BRACOS[k])); CASAS.pescoco.forEach((q, k) => casa(q, PESCOCO_CM, PESCOCOS[k]));
  const s = document.createElement('canvas'); s.width = s.height = L; const d = s.getContext('2d'); d.imageSmoothingQuality = 'high'; const m = document.createElement('canvas'); m.width = m.height = L * 2; const e = m.getContext('2d'); e.imageSmoothingQuality = 'high'; e.drawImage(cv, 0, 0, L * 2, L * 2); d.drawImage(m, 0, 0, L, L);
  return [s.toDataURL('image/jpeg', 0.88), cv.toDataURL('image/png')];
}, { pele: peleDoModelo(), fontes: [['olde', b64('css/fontes/olde-english.woff2')], ['germ', b64('css/fontes/germanica.woff2')]], CASAS, BRACO_CM, PESCOCO_CM });
fs.writeFileSync(path.join(RAIZ, 'img/pele_tatuada.jpg'), Buffer.from(jpg.split(',')[1], 'base64'));
if (process.argv[2]) fs.writeFileSync(process.argv[2], Buffer.from(grande.split(',')[1], 'base64'));
await nav.close();
