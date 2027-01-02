#!/usr/bin/env node
/* OS ESPAÇOS DE PIROTECNIA DOS ESTÁDIOS (28/12/2026): confere, em cada cena de dentro, o espaço de cada escalão da casa e da visitante.
     node ferramentas/pirotecnia/conferir_espacos.mjs [estadio-id ...]        (sem nada: todos)
   Regra de cada `cena.pirotecnia[setor] = { de: [x, y], ate: [x, y], dir: [x, y], teto }` (px da cena; `dir`, de tamanho 1, aponta pro campo; `teto` em metros, opcional):
   os seis setores; 12 m ou mais na casa e 8 m ou mais em cada visitante; de 1 a 6 m pra dentro da faixa do setor, encostado na arquibancada; 2 m ou mais entre um espaço e outro. */
import fs from 'fs'; import vm from 'vm'; import path from 'path'; import { fileURLToPath } from 'url';
const R = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(R, 'cenario3d/dados/estadios_cenas.js'), 'utf8'), ctx);
const E = ctx.window.__ESTADIOS, so = process.argv.slice(2), S = ['mandante1', 'mandante2', 'mandante3', 'visitante1', 'visitante2', 'visitante3'], par = p => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite); let ruins = 0, n = 0;
const perto = (p, a, b) => { const x = b[0] - a[0], y = b[1] - a[1], k = Math.max(0, Math.min(1, ((p[0] - a[0]) * x + (p[1] - a[1]) * y) / (x * x + y * y || 1))); return Math.hypot(p[0] - a[0] - x * k, p[1] - a[1] - y * k); };
const lado = (a, b, c) => Math.sign((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])), cruza = (A, B) => lado(A.de, A.ate, B.de) !== lado(A.de, A.ate, B.ate) && lado(B.de, B.ate, A.de) !== lado(B.de, B.ate, A.ate);
for (const [id, e] of Object.entries(E)) {
  if (so.length && !so.includes(id)) continue; n++; const c = e.cena || {}, P = c.pirotecnia || {}, m = e.escala, erros = [], bons = [];
  if (!c.pirotecnia) erros.push('não tem `pirotecnia`');
  else for (const s of S) { const q = P[s], f = c.faixas[s]; if (!q || !par(q.de) || !par(q.ate) || !par(q.dir)) { erros.push(s + ': falta de, ate ou dir'); continue; } bons.push(s);
    const comp = Math.hypot(q.ate[0] - q.de[0], q.ate[1] - q.de[1]) / m, min = s[0] === 'm' ? 12 : 8; if (comp < min) erros.push(`${s}: ${comp.toFixed(1)} m (o mínimo é ${min})`); if (Math.abs(Math.hypot(...q.dir) - 1) > .02) erros.push(s + ': dir não tem tamanho 1');
    if (f && f.de && f.ate) { const x = (q.de[0] + q.ate[0]) / 2, y = (q.de[1] + q.ate[1]) / 2, d = perto([x, y], f.de, f.ate) / m; if ((x - f.x) * f.dir[0] + (y - f.y) * f.dir[1] <= 0) erros.push(s + ': está do lado da arquibancada'); else if (d < 1 || d > 6) erros.push(`${s}: a ${d.toFixed(1)} m da faixa (de 1 a 6)`); } }
  for (let i = 0; i < bons.length; i++) for (let j = i + 1; j < bons.length; j++) { const A = P[bons[i]], B = P[bons[j]], d = cruza(A, B) ? 0 : Math.min(perto(A.de, B.de, B.ate), perto(A.ate, B.de, B.ate), perto(B.de, A.de, A.ate), perto(B.ate, A.de, A.ate)) / m; if (d < 2) erros.push(`${bons[i]} e ${bons[j]}: ${d.toFixed(1)} m um do outro (o mínimo é 2)`); }
  if (erros.length) { ruins++; console.log(id + '\n   ' + erros.join('\n   ')); }
}
console.log(`${n - ruins} de ${n} com os seis espaços certos`); process.exit(ruins ? 1 : 0);
