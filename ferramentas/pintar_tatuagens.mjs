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
  const estrela = (x, y, R, cheia = 1) => em(x, y, -PI / 2, R, () => { for (let k = 0; k < 5; k++) em(0, 0, k * 2 * PI / 5, 1, () => { forma(() => { c.moveTo(0, 0); c.lineTo(1, 0); c.lineTo(0.4 * Math.cos(PI / 5), 0.4 * Math.sin(PI / 5)); }, T(0.95 * cheia), T(0.95), 0.07); forma(() => { c.moveTo(0, 0); c.lineTo(1, 0); c.lineTo(0.4 * Math.cos(PI / 5), -0.4 * Math.sin(PI / 5)); }, PELE, T(0.95), 0.07); }); });
  const cruz = (x, y, h) => em(x, y, 0, h, () => { const f = () => { const w = 0.085, m = 0.13; c.moveTo(-w, -0.5); c.lineTo(0, -0.58); c.lineTo(w, -0.5); c.lineTo(w * 0.8, -0.24); c.lineTo(0.30, -0.24 - 0.02); c.lineTo(0.37, -0.16); c.lineTo(0.30, -0.07); c.lineTo(w * 0.8, -0.08); c.lineTo(w, 0.5); c.lineTo(0, 0.6); c.lineTo(-w, 0.5); c.lineTo(-w * 0.8, -0.08); c.lineTo(-0.30, -0.07); c.lineTo(-0.37, -0.16); c.lineTo(-0.30, -0.26); c.lineTo(-w * 0.8, -0.24); c.closePath(); }; forma(f, T(0.92), T(1), 0.03); forma(() => { c.moveTo(0, -0.46); c.lineTo(0, 0.46); c.moveTo(-0.27, -0.16); c.lineTo(0.27, -0.16); }, null, PELE, 0.028); });
  /* a caveira de cara fechada: órbita em bico, maçã do rosto, queixo quadrado e trinca na testa */
  const caveira = (x, y, R) => em(x, y, 0, R, () => {
    const cr = () => { c.moveTo(-0.50, 0.42); c.lineTo(-0.80, 0.26); c.bezierCurveTo(-0.80, 0.0, -0.98, -0.12, -0.92, -0.42); c.bezierCurveTo(-0.84, -0.9, -0.4, -1.02, 0, -1.02); c.bezierCurveTo(0.4, -1.02, 0.84, -0.9, 0.92, -0.42); c.bezierCurveTo(0.98, -0.12, 0.80, 0.0, 0.80, 0.26); c.lineTo(0.50, 0.42); c.lineTo(0.46, 0.90); c.lineTo(0.22, 1.08); c.lineTo(-0.22, 1.08); c.lineTo(-0.46, 0.90); c.closePath(); };
    forma(cr, PELE); const q = c.createRadialGradient(-0.05, -0.55, 0.1, 0, -0.1, 1.15); q.addColorStop(0, T(0)); q.addColorStop(0.45, T(0.12)); q.addColorStop(1, T(0.85)); forma(cr, q, T(1), 0.1);
    for (const l of [-1, 1]) { forma(() => { c.moveTo(l * 0.10, 0.06); c.lineTo(l * 0.16, -0.10); c.lineTo(l * 0.72, -0.40); c.quadraticCurveTo(l * 0.80, 0.02, l * 0.52, 0.18); c.quadraticCurveTo(l * 0.26, 0.24, l * 0.10, 0.06); }, T(1)); forma(() => { c.moveTo(l * 0.12, -0.24); c.lineTo(l * 0.76, -0.56); }, null, T(0.95), 0.085); forma(() => { c.moveTo(l * 0.70, 0.30); c.lineTo(l * 0.44, 0.46); c.lineTo(l * 0.42, 0.62); }, null, T(0.9), 0.06); }
    forma(() => { c.moveTo(0, 0.14); c.lineTo(-0.15, 0.42); c.lineTo(0, 0.36); c.lineTo(0.15, 0.42); c.closePath(); }, T(1));
    forma(() => { c.moveTo(-0.40, 0.56); c.lineTo(0.40, 0.56); c.lineTo(0.36, 0.90); c.lineTo(-0.36, 0.90); c.closePath(); }, T(0.95)); for (let k = 0; k < 5; k++) for (const y0 of [0.59, 0.75]) forma(() => c.rect(-0.35 + k * 0.143, y0, 0.115, 0.13), PELE);
    forma(() => { c.moveTo(0.30, -1.0); c.lineTo(0.20, -0.78); c.lineTo(0.36, -0.70); c.lineTo(0.26, -0.52); }, null, T(0.95), 0.05);
  });
  const coroa = (x, y, R) => em(x, y, 0, R, () => { forma(() => { c.moveTo(-0.9, 0.42); c.lineTo(-1.08, -0.52); c.lineTo(-0.5, -0.06); c.lineTo(0, -0.82); c.lineTo(0.5, -0.06); c.lineTo(1.08, -0.52); c.lineTo(0.9, 0.42); c.quadraticCurveTo(0, 0.62, -0.9, 0.42); }, PELE); forma(() => { c.moveTo(-0.9, 0.42); c.lineTo(-1.08, -0.52); c.lineTo(-0.5, -0.06); c.lineTo(0, -0.82); c.lineTo(0.5, -0.06); c.lineTo(1.08, -0.52); c.lineTo(0.9, 0.42); c.quadraticCurveTo(0, 0.62, -0.9, 0.42); }, T(0.55), T(1), 0.13); conta([[-1.08, -0.6], [0, -0.92], [1.08, -0.6]], 0.15); forma(() => { c.moveTo(-0.88, 0.14); c.quadraticCurveTo(0, 0.34, 0.88, 0.14); }, null, PELE, 0.09); });
  /* a teia: raios e fios que afundam entre eles; e a aranha */
  const teia = (x, y, R, n = 10, giro = 0) => { const A = k => giro + k * 2 * PI / n, r = k => R * (k % 2 ? 0.9 : 1.08); for (let k = 0; k < n; k++) forma(() => { c.moveTo(x, y); c.lineTo(x + r(k) * Math.cos(A(k)), y + r(k) * Math.sin(A(k))); }, null, T(1), 0.38); for (const f of [0.2, 0.42, 0.66, 0.9]) forma(() => { for (let k = 0; k <= n; k++) { const q = r(k) * f, px = x + q * Math.cos(A(k)), py = y + q * Math.sin(A(k)); if (!k) c.moveTo(px, py); else { const m = R * f * 0.72, a = A(k - 0.5); c.quadraticCurveTo(x + m * Math.cos(a), y + m * Math.sin(a), px, py); } } }, null, T(1), 0.32); };
  const aranha = (x, y, R) => em(x, y, 0, R, () => { for (const l of [-1, 1]) for (const [a, b, d, e] of [[0.7, -1.0, 0.95, -1.7], [1.0, -0.5, 1.6, -0.6], [1.0, 0.3, 1.6, 0.7], [0.7, 0.7, 0.9, 1.7]]) forma(() => { c.moveTo(0, -0.2); c.lineTo(l * a, b); c.lineTo(l * d, e); }, null, T(1), 0.17); forma(() => c.ellipse(0, 0.35, 0.48, 0.68, 0, 0, 7), T(1)); forma(() => c.arc(0, -0.45, 0.33, 0, 7), T(1)); });
  /* o arame farpado dá a volta no braço: dois fios torcidos e as farpas */
  const arame = (W, y) => { for (const f of [0, PI]) forma(() => { for (let k = 0; k <= 80; k++) { const x = -1 + k * (W + 2) / 80, h = y + 0.42 * Math.sin(x * 2 * PI * 4 / W * 1.5 + f) + 0.5 * Math.sin(x * 2 * PI / W); k ? c.lineTo(x, h) : c.moveTo(x, h); } }, null, T(1), 0.42); for (let k = 0; k < 6; k++) { const x = (k + 0.5) * W / 6, h = y + 0.5 * Math.sin(x * 2 * PI / W); forma(() => { c.moveTo(x - 1.1, h - 1.6); c.lineTo(x + 0.8, h + 1.5); c.moveTo(x + 1.1, h - 1.6); c.lineTo(x - 0.8, h + 1.5); }, null, T(1), 0.4); forma(() => c.ellipse(x, h, 0.75, 0.55, 0, 0, 7), T(1)); } };
  const carta = (x, y, h, a, naipe) => em(x, y, a, h, () => { forma(() => c.roundRect(-0.35, -0.5, 0.7, 1, 0.07), PELE, T(1), 0.05); if (!naipe) { forma(() => c.roundRect(-0.27, -0.42, 0.54, 0.84, 0.04), T(0.75)); return; } forma(() => { c.moveTo(0, -0.24); c.bezierCurveTo(0.08, -0.08, 0.26, 0.0, 0.22, 0.13); c.bezierCurveTo(0.18, 0.23, 0.06, 0.2, 0.03, 0.12); c.lineTo(0.09, 0.28); c.lineTo(-0.09, 0.28); c.lineTo(-0.03, 0.12); c.bezierCurveTo(-0.06, 0.2, -0.18, 0.23, -0.22, 0.13); c.bezierCurveTo(-0.26, 0.0, -0.08, -0.08, 0, -0.24); }, T(1)); letras('A', -0.23, -0.37, 0.2, 'olde', 0.012); em(0, 0, PI, 1, () => letras('A', -0.23, -0.37, 0.2, 'olde', 0.012)); });
  /* o dado, visto de quina */
  const dado = (x, y, R, a, n) => em(x, y, a, R, () => { const P = [[0, -1], [0.87, -0.5], [0.87, 0.5], [0, 1], [-0.87, 0.5], [-0.87, -0.5]], f = L => () => { L.forEach((q, k) => k ? c.lineTo(...q) : c.moveTo(...q)); c.closePath(); }; forma(f(P), PELE); forma(f([P[1], P[2], P[3], [0, 0]]), T(0.6)); forma(f([P[5], [0, 0], P[3], P[4]]), T(0.15)); for (const L of [P, [P[5], [0, 0], P[1], P[0]], [[0, 0], P[3]]]) forma(f(L), null, T(1), 0.13); const B = (u, v) => c.ellipse(u, v, 0.13, 0.15, 0, 0, 7); for (const [u, v] of n) forma(() => B(-0.435 + u * 0.27, 0.25 + v * 0.27 + u * 0.15), T(1)); forma(() => c.ellipse(0, -0.5, 0.2, 0.12, 0, 0, 7), T(1)); });
  const SEIS = [[-1, -1], [-1, 0], [-1, 1], [1, -1], [1, 0], [1, 1]], CINCO = [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]];
  /* o punhal, de ponta pra baixo */
  const punhal = (x, y, h) => em(x, y, 0, h, () => { const lam = () => { c.moveTo(-0.085, -0.2); c.lineTo(0.085, -0.2); c.lineTo(0.07, 0.3); c.lineTo(0, 0.5); c.lineTo(-0.07, 0.3); c.closePath(); }; forma(lam, PELE); forma(() => { c.moveTo(0, -0.2); c.lineTo(0.085, -0.2); c.lineTo(0.07, 0.3); c.lineTo(0, 0.5); c.closePath(); }, T(0.72)); forma(lam, null, T(1), 0.022); forma(() => { c.moveTo(-0.2, -0.27); c.quadraticCurveTo(0, -0.2, 0.2, -0.27); c.lineTo(0.18, -0.19); c.quadraticCurveTo(0, -0.14, -0.18, -0.19); c.closePath(); }, T(1), T(1), 0.02); forma(() => c.rect(-0.05, -0.45, 0.1, 0.22), T(1)); for (let k = 0; k < 3; k++) forma(() => { c.moveTo(-0.05, -0.40 + k * 0.055); c.lineTo(0.05, -0.425 + k * 0.055); }, null, PELE, 0.014); forma(() => c.arc(0, -0.47, 0.06, 0, 7), T(1)); });
  /* a corrente por uma linha: elo de frente, elo de lado */
  const corrente = (P, R) => { const D = []; let falta = 0; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], d = Math.hypot(b[0] - a[0], b[1] - a[1]); let t = falta; while (t < d) { D.push([a[0] + (b[0] - a[0]) * t / d, a[1] + (b[1] - a[1]) * t / d, Math.atan2(b[1] - a[1], b[0] - a[0])]); t += R * 1.45; } falta = t - d; } D.forEach(([x, y, a], k) => em(x, y, a, R, () => { if (k % 2) forma(() => c.roundRect(-0.95, -0.24, 1.9, 0.48, 0.24), T(1)); else { forma(() => c.ellipse(0, 0, 0.95, 0.62, 0, 0, 7), null, PELE, 0.62); forma(() => c.ellipse(0, 0, 0.95, 0.62, 0, 0, 7), null, T(1), 0.34); } })); };
  const relogio = (x, y, R) => em(x, y, 0, R, () => { forma(() => c.arc(0, 0, 1, 0, 7), PELE); const q = c.createRadialGradient(0, 0, 0.4, 0, 0, 1); q.addColorStop(0, T(0.05)); q.addColorStop(1, T(0.6)); forma(() => c.arc(0, 0, 1, 0, 7), q, T(1), 0.13); forma(() => c.arc(0, 0, 0.8, 0, 7), null, T(0.9), 0.04); c.fillStyle = T(1); c.font = '0.30px germ'; c.textAlign = 'center'; c.textBaseline = 'middle'; ['XII', 'III', 'VI', 'IX'].forEach((t, k) => c.fillText(t, 0.6 * Math.sin(k * PI / 2), -0.6 * Math.cos(k * PI / 2))); forma(() => { c.moveTo(0, 0); c.lineTo(0.12, -0.55); c.moveTo(0, 0); c.lineTo(-0.36, 0.2); }, null, T(1), 0.09); });
  const letras = (t, x, y, h, fonte, esp = 0, larg) => { c.save(); c.translate(x, y); c.font = `${h}px ${fonte}`; c.textAlign = 'center'; c.textBaseline = 'middle'; if (larg) { const w = c.measureText(t).width; c.scale(larg / w, 1); } if (esp) { c.strokeStyle = T(1); c.lineWidth = esp; c.lineJoin = 'round'; c.strokeText(t, 0, 0); } c.fillStyle = T(1); c.fillText(t, 0, 0); c.restore(); };
  const conta = (P, R) => { for (const [x, y] of P) forma(() => c.arc(x, y, R, 0, 7), T(0.95)); };
  /* o lugar do desenho, em centímetros; o que passa da lateral volta do outro lado */
  const casa = ([x, y, w, h], [W, H], desenho) => { c.save(); c.beginPath(); c.rect((x - 1) * E, (y - 1) * E, (w + 2) * E, (h + 2) * E); c.clip(); c.fillStyle = PELE; c.fillRect((x - 1) * E, (y - 1) * E, (w + 2) * E, (h + 2) * E); for (const d of [-1, 1, 0]) { semente = 7; c.save(); c.translate((x + d * w) * E, y * E); c.scale(w * E / W, h * E / H); desenho(W, H); c.restore(); } c.restore(); };
  /* (a sombra some no alto e termina numa faixa no punho) */
  const acabar = (W, H, y) => { const q = c.createLinearGradient(0, 0, 0, 2.4); q.addColorStop(0, `rgba(${r},${g},${b},1)`); q.addColorStop(1, `rgba(${r},${g},${b},0)`); c.fillStyle = q; c.fillRect(-1, -1, W + 2, 3.4); c.fillStyle = PELE; c.fillRect(-1, H - y, W + 2, y + 1); c.fillStyle = T(0.95); c.fillRect(-1, H - y, W + 2, 0.7); };
  const BRACOS = [
    /* fechado: a caveira de coroa, o relógio, o ás de espadas e os dados, na fumaça */
    (W, H) => { for (let k = 0; k < 18; k++) fumo(rnd() * W, 3 + rnd() * (H - 6), 5 + rnd() * 3, 0.55);
      caveira(8, 12.4, 5.8); coroa(8, 5.7, 3.9); relogio(21.8, 8.2, 5.0);
      carta(4.6, 25, 9.6, -0.42, 0); carta(9.4, 25, 9.6, 0.12, 1); dado(20, 19.4, 3.6, 0.2, SEIS); dado(23.6, 27, 3.8, -0.25, CINCO); dado(16.6, 28.6, 2.5, 0.5, CINCO); acabar(W, H, 1.9); },
    /* a teia no cotovelo, entre dois arames farpados, e a aranha descendo */
    (W, H) => { fumo(W / 2, 16, 11, 0.4); teia(W / 2, 15.6, 9.2, 10, 0.2); arame(W, 3.4); arame(W, 28.6); forma(() => { c.moveTo(2, 4.4); c.lineTo(2, 13); }, null, T(1), 0.3); aranha(2, 15.6, 2.3); },
    /* letra gótica ao longo do braço, cruz com terço e estrelas */
    (W, H) => { fumo(7, 9, 8, 0.45); fumo(7, 25, 8, 0.45); fumo(20, 10, 8, 0.4); fumo(20, 27, 8, 0.45); em(7.2, 17, -PI / 2, 1, () => letras('Vida Loka', 0, 0, 9, 'olde', 0.25, 31));
      const P = []; for (let k = 0; k <= 30; k++) { const a = -PI * 0.5 + (k / 30 - 0.5) * PI * 1.7; P.push([20 + 5.2 * Math.cos(a), 9 + 6 * Math.sin(a)]); } conta(P, 0.42); conta([[20.4, 15.2], [20, 16.6], [20, 18]], 0.42); caveira(20, 9, 3.6); cruz(20, 25, 12); },
    /* o punhal e a corrente enrolada no braço, por baixo dele */
    (W, H) => { fumo(8, 10, 8, 0.45); fumo(8, 25, 8, 0.45); fumo(21, 16, 9, 0.45); for (const d of [-1, 0, 1]) { const P = []; for (let k = 0; k <= 60; k++) P.push([-W + k * 3 * W / 60, 17 + d * 13.5 + (k / 60 - 0.5) * 3 * 13.5]); if (!d) corrente(P, 1.55); }
      em(W / 2, 17, 0, 1, () => { fumo(0, 0, 6, 0.3); punhal(0, 0.9, 28); }); acabar(W, H, 1.9); }
  ];
  /* pescoço: a frente é a emenda; o lado direito dele em W/4, a nuca no meio, o esquerdo em 3W/4 */
  const PESCOCOS = [
    (W, H) => { for (const x of [W * 0.225, W * 0.775]) { fumo(x, 8.4, 5, 0.3); letras('Só Deus', x, 7.5, 3.0, 'olde', 0.12, 8.4); letras('pode julgar', x, 10.1, 3.0, 'olde', 0.12, 10.4); estrela(x - 5.4, 8, 0.8); estrela(x + 5.2, 8, 0.8); } cruz(W / 2, 7.6, 9); fumo(W / 2, 8, 5, 0.3); for (const s of [-1, 1]) for (let k = 0; k < 5; k++) forma(() => { c.moveTo(W / 2 + s * 0.9, 6.4 + k * 0.5); c.quadraticCurveTo(W / 2 + s * 2.4, 3.2 + k * 0.7, W / 2 + s * (4.0 - k * 0.45), 4.4 + k * 1.25); c.quadraticCurveTo(W / 2 + s * 2.4, 5.6 + k * 0.9, W / 2 + s * 0.9, 7.0 + k * 0.6); }, T(0.7), T(1), 0.16); },
    (W, H) => { for (const x of [W * 0.25, W * 0.75]) { fumo(x, 8.6, 6, 0.35); teia(x, 8.8, 5.2, 9, 0.3); } fumo(W / 2, 8, 5, 0.4); caveira(W / 2, 8.8, 3.7); coroa(W / 2, 4.2, 2.6); },
    (W, H) => { fumo(W / 2, 8, 9, 0.3); letras('Família', W / 2, 7.2, 6.6, 'olde', 0.2, 14); forma(() => { c.moveTo(W / 2 - 7, 11.4); c.quadraticCurveTo(W / 2, 13.6, W / 2 + 7, 11.4); }, null, T(1), 0.35); for (const s of [-1, 1]) { caveira(W / 2 + s * 11.4, 9.3, 2.7); } }
  ];
  CASAS.braco.forEach((q, k) => casa(q, BRACO_CM, BRACOS[k])); CASAS.pescoco.forEach((q, k) => casa(q, PESCOCO_CM, PESCOCOS[k]));
  const s = document.createElement('canvas'); s.width = s.height = L; const d = s.getContext('2d'); d.imageSmoothingQuality = 'high'; const m = document.createElement('canvas'); m.width = m.height = L * 2; const e = m.getContext('2d'); e.imageSmoothingQuality = 'high'; e.drawImage(cv, 0, 0, L * 2, L * 2); d.drawImage(m, 0, 0, L, L);
  return [s.toDataURL('image/jpeg', 0.88), cv.toDataURL('image/png')];
}, { pele: peleDoModelo(), fontes: [['olde', b64('css/fontes/olde-english.woff2')], ['germ', b64('css/fontes/germanica.woff2')]], CASAS, BRACO_CM, PESCOCO_CM });
fs.writeFileSync(path.join(RAIZ, 'img/pele_tatuada.jpg'), Buffer.from(jpg.split(',')[1], 'base64'));
if (process.argv[2]) fs.writeFileSync(process.argv[2], Buffer.from(grande.split(',')[1], 'base64'));
await nav.close();
