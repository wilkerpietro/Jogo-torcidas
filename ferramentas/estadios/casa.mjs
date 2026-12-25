/* ferramentas/estadios/casa.mjs — O PRÉDIO DA CASA MEDIDA (casas_streetview.py): a parede até a altura medida, a fachada, o
   muro da frente e o telhado visto de cima. Usado pela cena dos arredores (arredores.mjs, predioDaCasa).

   O TELHADO (o tipo e a cor vistos de cima, no satélite):
     telha    o de barro, em duas águas: a cumeeira no meio do retângulo justo do contorno, no sentido comprido, com 27° de
              caimento (até 4 m), e os oitões da cor da parede;
     fibro    o de amianto, em duas águas baixas (10°); metal: o galpão, quase plano (7°);
     laje     plana, com a platibanda de 0,9 m (a beira de cima na cor da parede, que de cima desenha o contorno do prédio) e a
              caixa d'água: a de concreto (com a casa de máquinas) no prédio de 4 andares ou mais, a de plástico na casa.
   A fachada da foto pode mudar o telhado (`fachada.telhado`, abaixo): a cumeeira paralela ou de través à rua, uma, duas ou
   quatro águas, o beiral, a chaminé, a platibanda da frente.

   A FACHADA (25/12/2026; o dono, vendo as casas da 1ª fileira do Brinco de Ouro da rua: "As casas todas saindo lowpoly e
   nada a ver com a casa mesmo?", e depois: "Você tá com preguiça de modelar casa por casa, refaça tudo isso olhando pro
   padrão que o street view oferece pra fazer detalhadamente" e "Amplie o cardápio de detalhes das casas se for preciso"):
   · A casa com `fachada` na ficha (casas_revisao.json, pela foto de frente dela no Street View — casas_fachadas.py) sai peça
     por peça, como a foto mostra: o muro da frente, cada andar com o revestimento e cada porta, janela, portão, vitrine,
     sacada, toldo, letreiro, coluna no lugar dele, e o telhado. O CARDÁPIO está em COMO_MODELAR.md ("A fachada peça por
     peça") e no fim deste arquivo (ITENS).
   · A casa sem `fachada` sai pelo térreo da ficha, como o Blender (fachada_casa e predio_casa, ferramentas/blender/
     arredores.py), em quadros de cor: a loja de porta de enrolar com o letreiro e às vezes o toldo, a vitrine, a garagem, a
     portaria com a porta de vidro e a grade, a grade na frente, o pilotis, o muro com o portão, a escola, o galpão, a casa com
     a porta, a janela de grade e o portão; os andares de cima com a beira da laje, a janela de alumínio com o peitoril, a
     varanda corrida, a sacada do prédio; a segunda cor onde a revisão diz (`onde2`).
   · A frente é a parede que dá pra rua (o meio dela, 4 m pra fora, cai na rua ou no piso) e a da foto do Street View
     (`frente` da ficha: a parede paralela com o meio mais perto, a até 6 m). O prédio de 4 andares ou mais tem janela em
     volta toda, menos na empena (a parede colada no vizinho).
   · De cima, a pino, como o jogo mostra os arredores, quase nada disso aparece: é pra casa ser a da rua de qualquer ângulo. */

export const anel = pts => { const a = pts.map(q => [q[0], q[1]]); if (a.length > 2 && Math.hypot(a[0][0] - a[a.length - 1][0], a[0][1] - a[a.length - 1][1]) < 1e-6) a.pop(); return a; };
const area2 = pts => { let s = 0; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; s += a[0] * b[1] - b[0] * a[1]; } return s; };
/* o retângulo de menor área que cobre o contorno (pelas direções das paredes): o meio, o eixo comprido e a meia largura curta */
export function retanguloJusto(pts) { let m = null;
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.4) continue;
    const tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L; let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
    for (const q of pts) { const x = q[0] * tx + q[1] * ty, y = -q[0] * ty + q[1] * tx; a0 = Math.min(a0, x); a1 = Math.max(a1, x); b0 = Math.min(b0, y); b1 = Math.max(b1, y); }
    const area = (a1 - a0) * (b1 - b0); if (!m || area < m.area) m = { area, tx, ty, a0, a1, b0, b1 }; }
  const ac = (m.a0 + m.a1) / 2, bc = (m.b0 + m.b1) / 2, cu = ac * m.tx - bc * m.ty, cv = ac * m.ty + bc * m.tx;
  return (m.a1 - m.a0 >= m.b1 - m.b0) ? { cu, cv, ex: m.tx, ey: m.ty, comp: (m.a1 - m.a0) / 2, meia: (m.b1 - m.b0) / 2 } : { cu, cv, ex: -m.ty, ey: m.tx, comp: (m.b1 - m.b0) / 2, meia: (m.a1 - m.a0) / 2 }; }
/* o retângulo do contorno alinhado a uma direção (tx, ty): com a cumeeira paralela a ela (`junto`) ou de través */
function retanguloNaDirecao(pts, tx, ty, junto) {
  let a0 = Infinity, a1 = -Infinity, b0 = Infinity, b1 = -Infinity;
  for (const q of pts) { const x = q[0] * tx + q[1] * ty, y = -q[0] * ty + q[1] * tx; a0 = Math.min(a0, x); a1 = Math.max(a1, x); b0 = Math.min(b0, y); b1 = Math.max(b1, y); }
  const ac = (a0 + a1) / 2, bc = (b0 + b1) / 2, cu = ac * tx - bc * ty, cv = ac * ty + bc * tx;
  return junto ? { cu, cv, ex: tx, ey: ty, comp: (a1 - a0) / 2, meia: (b1 - b0) / 2 } : { cu, cv, ex: -ty, ey: tx, comp: (b1 - b0) / 2, meia: (a1 - a0) / 2 }; }
/* o pedaço do contorno onde f >= 0 (Sutherland–Hodgman, um semiplano) */
export const cortar = (pts, f) => { const out = []; for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], fa = f(a), fb = f(b);
    if (fa >= 0) out.push(a); if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return out; };
export const misturar = (h1, h2, t) => { const a = parseInt(h1.slice(1), 16), b = parseInt(h2.slice(1), 16), c = k => Math.round(((a >> k) & 255) * (1 - t) + ((b >> k) & 255) * t);
  return '#' + ((c(16) << 16) | (c(8) << 8) | c(0)).toString(16).padStart(6, '0'); };
/* o contorno anti-horário andado `d` metros pra fora (d < 0: pra dentro), parede por parede; null se alguma parede vira ao
   contrário ou o contorno some (a ponta fina que não cabe o recuo) */
function deslocar(pts, d) {
  const N = pts.length, L = [];
  for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N], c = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9, tx = (b[0] - a[0]) / c, ty = (b[1] - a[1]) / c;
    L.push({ x: a[0] + ty * d, y: a[1] - tx * d, tx, ty }); }
  const out = [];
  for (let i = 0; i < N; i++) { const l1 = L[(i - 1 + N) % N], l2 = L[i], den = l1.tx * l2.ty - l1.ty * l2.tx;
    if (Math.abs(den) < 1e-6) { out.push([l2.x, l2.y]); continue; }
    const t = ((l2.x - l1.x) * l2.ty - (l2.y - l1.y) * l2.tx) / den; out.push([l1.x + l1.tx * t, l1.y + l1.ty * t]); }
  for (let i = 0; i < N; i++) { const a = out[i], b = out[(i + 1) % N]; if ((b[0] - a[0]) * L[i].tx + (b[1] - a[1]) * L[i].ty <= 0.05) return null; }
  const A0 = area2(pts), A1 = area2(out); if (A1 <= 0 || (d < 0 && A1 < 0.3 * A0)) return null;
  return out; }

/* ---- AS CORES DAS PEÇAS ---- */
export const CF = { vidroCasa: '#343d46', aluminioBr: '#dcdcd7', concreto: '#b9b5ab', grade: '#2d2f32', vidro: '#41505c', aluminio: '#a8acaf',
  enrolar: '#a3a7ab', enrolarAz: '#4d6d95', portaoBr: '#e2e1dc', portaoCz: '#878a8e', ferroBr: '#e8e7e3', ferro: '#3e4043', madeira: '#6c4a2f',
  escuro: '#2b2a28', dentro: '#2f2b27', laje: '#bcb7ac', gradil: '#4a4c50', branco: '#efefea', lonaAz: '#2c5d9c', lonaVm: '#b3332d',
  lonaVd: '#2e7a46', amarelo: '#ddb23a', forro: '#e6e2d8', verde: '#4f7a3a', verde2: '#3d6530', tijoloAparente: '#a5573a', telhinha: '#a5583e' };
/* (o sorteio da casa, pelo lugar dela: a mesma casa sai sempre igual) */
function sorteador(u, v) { let s = (Math.round(u * 10) * 73856093) ^ (Math.round(v * 10) * 19349663);
  return () => { s = (s + 0x6D2B79F5) | 0; let x = Math.imul(s ^ (s >>> 15), 1 | s); x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x; return ((x ^ (x >>> 14)) >>> 0) / 4294967296; }; }
const escolhe = (r, l) => l[Math.min(l.length - 1, Math.floor(r() * l.length))];
const cor = (c, padrao) => (typeof c === 'string' && /^#[0-9a-fA-F]{6}$/.test(c)) ? c.toLowerCase() : padrao;

/* ---- O QUADRO DA PAREDE: a parede de a a b, vista da rua — x da esquerda (0) pra direita (L), d pra fora, z pra cima ---- */
export function quadroDaParede(T, P, a, b, sg) {
  if (sg < 0) { const c = a; a = b; b = c; }
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1e-9, tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L, ox = ty, oy = -tx;
  const uv = (x, d) => [a[0] + tx * x + ox * d, a[1] + ty * x + oy * d];
  const Q = (x, d, z) => { const q = uv(x, d); return P(q[0], q[1], z); };
  const ret = (x0, x1, z0, z1, d, c) => { if (x1 - x0 < 1e-4 || z1 - z0 < 1e-4) return; T.quad(Q(x0, d, z0), Q(x1, d, z0), Q(x1, d, z1), Q(x0, d, z1), c); };
  /* a caixa: x de xc − w/2 a xc + w/2, d de d0 a d0 + dd, z de z0 a z0 + hh (sem a face de trás, colada na parede) */
  const caixa = (xc, d0, z0, w, dd, hh, c, atras) => { const x0 = xc - w / 2, x1 = xc + w / 2, d1 = d0 + dd, z1 = z0 + hh;
    ret(x0, x1, z0, z1, d1, c); T.quad(Q(x0, d0, z1), Q(x1, d0, z1), Q(x1, d1, z1), Q(x0, d1, z1), c); T.quad(Q(x0, d0, z0), Q(x1, d0, z0), Q(x1, d1, z0), Q(x0, d1, z0), c);
    T.quad(Q(x0, d0, z0), Q(x0, d1, z0), Q(x0, d1, z1), Q(x0, d0, z1), c); T.quad(Q(x1, d0, z0), Q(x1, d1, z0), Q(x1, d1, z1), Q(x1, d0, z1), c);
    if (atras) ret(x0, x1, z0, z1, d0, c); };
  /* o polígono convexo no plano da parede (pontos [x, z]) a `d` da parede */
  const poli = (q, d, c) => { for (let i = 1; i < q.length - 1; i++) T.tri(Q(q[0][0], d, q[0][1]), Q(q[i][0], d, q[i][1]), Q(q[i + 1][0], d, q[i + 1][1]), c); };
  return { L, Q, uv, ret, caixa, poli, tri: T.tri, quad: T.quad, a, b, tx, ty, ox, oy };
}

/* ---- AS PEÇAS ---- */
/* o arco (o meio-círculo de cima) em pontos [x, z], da direita pra esquerda */
const arco = (xc, zb, r, n = 10) => { const o = []; for (let k = 0; k <= n; k++) { const t = Math.PI * k / n; o.push([xc + r * Math.cos(t), zb + r * Math.sin(t)]); } return o; };
/* o vão (retângulo, de arco em cima ou redondo) cheio na cor, a `d` da parede */
function vao(W, xc, z, w, h, forma, d, c) {
  if (forma === 'redonda') { const r = w / 2, m = [xc, z + r]; const q = arco(xc, z + r, r, 12).concat(arco(xc, z + r, r, 12).map(p => [p[0], 2 * (z + r) - p[1]]).reverse());
    for (let i = 0; i < q.length - 1; i++) W.tri(W.Q(m[0], d, m[1]), W.Q(q[i][0], d, q[i][1]), W.Q(q[i + 1][0], d, q[i + 1][1]), c); return; }
  if (forma === 'arco' && h > w / 2) { const r = w / 2, zb = z + h - r; W.ret(xc - r, xc + r, z, zb, d, c); W.poli([[xc, zb]].concat(arco(xc, zb, r)), d, c); return; }
  W.ret(xc - w / 2, xc + w / 2, z, z + h, d, c); }
/* a moldura em volta do vão (a esquadria, o friso, o requadro), de largura e, a `d` */
function moldura(W, xc, z, w, h, forma, e, d, c, semBaixo) {
  if (forma === 'redonda') { const r = w / 2, m = z + r, A = arco(xc, m, r + e, 16), B = arco(xc, m, r, 16);
    for (const s of [1, -1]) for (let k = 0; k < A.length - 1; k++) { const f = p => [p[0], m + s * (p[1] - m)];
      const a0 = f(A[k]), a1 = f(A[k + 1]), b0 = f(B[k]), b1 = f(B[k + 1]); W.quad(W.Q(a0[0], d, a0[1]), W.Q(a1[0], d, a1[1]), W.Q(b1[0], d, b1[1]), W.Q(b0[0], d, b0[1]), c); } return; }
  const x0 = xc - w / 2, x1 = xc + w / 2;
  if (forma === 'arco' && h > w / 2) { const r = w / 2, zb = z + h - r, A = arco(xc, zb, r + e), B = arco(xc, zb, r);
    for (let k = 0; k < A.length - 1; k++) W.quad(W.Q(A[k][0], d, A[k][1]), W.Q(A[k + 1][0], d, A[k + 1][1]), W.Q(B[k + 1][0], d, B[k + 1][1]), W.Q(B[k][0], d, B[k][1]), c);
    W.ret(x0 - e, x0, z, zb, d, c); W.ret(x1, x1 + e, z, zb, d, c); if (!semBaixo) W.ret(x0 - e, x1 + e, z - e, z, d, c); return; }
  W.ret(x0 - e, x1 + e, z + h, z + h + e, d, c); W.ret(x0 - e, x0, z, z + h, d, c); W.ret(x1, x1 + e, z, z + h, d, c); if (!semBaixo) W.ret(x0 - e, x1 + e, z - e, z, d, c); }
/* as barras verticais (a grade, o portão de barras), de x0 a x1, a cada `passo`, com as travessas */
function barras(W, x0, x1, z0, z1, d, c, passo = 0.12, travessas = [0, 1]) {
  for (let x = x0 + passo / 2; x < x1; x += passo) W.ret(x - 0.012, x + 0.012, z0, z1, d, c);
  for (const t of travessas) { const z = z0 + (z1 - z0) * t; W.ret(x0, x1, Math.max(z0, z - 0.03), Math.min(z1, z + 0.03), d + 0.002, c); } }
/* as ripas (a veneziana, o lambri, o portão de lâminas): as linhas de sombra a cada `passo` */
function ripas(W, x0, x1, z0, z1, d, c, passo = 0.1, vertical = false) {
  if (vertical) { for (let x = x0 + passo; x < x1 - 0.01; x += passo) W.ret(x - 0.008, x + 0.008, z0, z1, d, c); return; }
  for (let z = z0 + passo; z < z1 - 0.01; z += passo) W.ret(x0, x1, z - 0.008, z + 0.008, d, c); }

/* a janela: o vidro, a esquadria (o caixilho, os montantes das folhas, a bandeira), o peitoril, a grade, a veneziana aberta dos
   lados ou fechada por cima, a moldura em volta — reta, de arco, redonda, basculante (a do banheiro, de lâminas) ou alta */
function janela(W, xc, z, w, hj, o = {}) {
  const forma = o.forma || 'reta', esq = cor(o.esquadria, CF.aluminioBr), vid = cor(o.vidro, CF.vidroCasa), e = 0.055;
  vao(W, xc, z, w, hj, forma, 0.01, vid);
  if (forma === 'basculante') { ripas(W, xc - w / 2, xc + w / 2, z, z + hj, 0.013, esq, 0.1); moldura(W, xc, z, w, hj, 'reta', e, 0.015, esq); W.caixa(xc, 0, z - 0.06, w + 0.12, 0.1, 0.06, CF.concreto); return; }
  moldura(W, xc, z, w, hj, forma, e, 0.016, esq);
  const zr = forma === 'arco' ? z + hj - w / 2 : z + hj;
  if (forma !== 'redonda') {
    const nf = o.folhas || (w >= 0.9 ? 2 : 1); for (let k = 1; k < nf; k++) { const x = xc - w / 2 + w * k / nf; W.ret(x - 0.025, x + 0.025, z, zr, 0.017, esq); }
    if (o.bandeira) { const zb = z + (zr - z) * 0.72; W.ret(xc - w / 2, xc + w / 2, zb - 0.025, zb + 0.025, 0.017, esq); }
    if (o.fechada) { const c = cor(o.fechada, CF.madeira); W.ret(xc - w / 2, xc + w / 2, z, zr, 0.03, c); ripas(W, xc - w / 2, xc + w / 2, z, zr, 0.032, misturar(c, '#000000', 0.25), 0.08); }
    if (o.grade) barras(W, xc - w / 2, xc + w / 2, z, zr, 0.07, cor(o.grade, CF.grade), 0.12, [0.5]);
    if (o.veneziana) { const c = cor(o.veneziana, CF.madeira);
      for (const sx of [-1, 1]) { const x0 = xc + sx * (w / 2 + e), x1 = x0 + sx * w / 2, a0 = Math.min(x0, x1), a1 = Math.max(x0, x1);
        W.ret(a0, a1, z, zr, 0.03, c); ripas(W, a0, a1, z, zr, 0.032, misturar(c, '#000000', 0.22), 0.08); } }
    if (!o.semPeitoril) W.caixa(xc, 0, z - 0.07, w + 0.16, 0.13, 0.07, cor(o.peitoril, CF.concreto)); }
  if (o.moldura) moldura(W, xc, z - (forma === 'redonda' ? 0 : 0.07), w + 2 * e, hj + e + (forma === 'redonda' ? 0 : 0.07), forma, 0.12, 0.02, cor(o.moldura, CF.branco)); }
/* a porta: madeira (de almofadas), almofadada, vidro (de alumínio), chapa (de frisos), grade, dupla; de arco; com bandeira de
   vidro em cima; com o batente ou a moldura */
function porta(W, xc, w, hp, o = {}, z = 0) {
  const tipo = o.tipo || 'madeira', base = tipo === 'vidro' ? CF.vidro : tipo === 'grade' ? CF.dentro : tipo === 'chapa' ? CF.ferroBr : CF.madeira;
  const c = cor(o.cor, base), forma = o.arco ? 'arco' : 'reta', esc = misturar(c, '#000000', 0.28), cla = misturar(c, '#ffffff', 0.12);
  const hb = o.bandeira ? Math.min(0.5, hp * 0.2) : 0, hf = hp - hb;
  vao(W, xc, z, w, hp, forma, 0.01, tipo === 'grade' ? CF.dentro : c);
  if (hb) { W.ret(xc - w / 2, xc + w / 2, z + hf, z + hf + 0.05, 0.015, esc); vao(W, xc, z + hf + 0.05, w, hb - 0.05, forma, 0.012, CF.vidro); }
  const zt = z + (forma === 'arco' ? Math.min(hf, hp - w / 2) : hf);
  if (tipo === 'vidro') { W.ret(xc - 0.025, xc + 0.025, z, zt, 0.016, CF.aluminio); W.ret(xc - w / 2, xc + w / 2, z + 0.95, z + 1.0, 0.016, CF.aluminio); }
  else if (tipo === 'grade') barras(W, xc - w / 2, xc + w / 2, z, zt, 0.03, cor(o.cor, CF.ferro), 0.11, [0.02, 0.5, 0.98]);
  else if (tipo === 'chapa') ripas(W, xc - w / 2, xc + w / 2, z, zt, 0.014, esc, 0.13, true);
  else { const dupla = tipo === 'dupla' || w > 1.25, nf = dupla ? 2 : 1, na = tipo === 'almofadada' ? 3 : 2;
    for (let f = 0; f < nf; f++) { const fx0 = xc - w / 2 + w * f / nf, fw = w / nf;
      for (let k = 0; k < na; k++) { const z0 = z + 0.12 + (zt - z - 0.24) * k / na, z1 = z + 0.12 + (zt - z - 0.24) * (k + 1) / na - 0.08;
        W.ret(fx0 + 0.09, fx0 + fw - 0.09, z0, z1, 0.014, k % 2 ? esc : cla); } }
    if (dupla) W.ret(xc - 0.012, xc + 0.012, z, zt, 0.016, esc); }
  moldura(W, xc, z, w, hp, forma, 0.06, 0.018, cor(o.moldura, tipo === 'vidro' ? CF.aluminio : esc), true); }
/* o portão: de enrolar (aberto de 0 a 1), basculante, de barras, de chapa (frisos verticais), de lambri (lâminas deitadas),
   vazado (chapa embaixo, barras em cima), de madeira, de lança; `d`: a frente da parede ou do muro */
function portao(W, xc, w, hp, o = {}, d = 0) {
  const tipo = o.tipo || 'enrolar', c = cor(o.cor, tipo === 'enrolar' ? CF.enrolar : tipo === 'madeira' ? CF.madeira : tipo === 'lanca' ? CF.ferro : CF.portaoBr);
  const x0 = xc - w / 2, x1 = xc + w / 2, esc = misturar(c, '#000000', 0.25), cla = misturar(c, '#ffffff', 0.15);
  if (tipo === 'enrolar') { const zA = hp * (o.aberta || 0);
    if (zA > 0.05) W.ret(x0, x1, 0, zA, d + 0.005, CF.dentro);
    if (zA < hp - 0.05) { W.ret(x0, x1, zA, hp, d + 0.02, c); ripas(W, x0, x1, zA, hp, d + 0.024, esc, 0.22); }
    W.caixa(xc, d, hp, w + 0.1, 0.22, 0.28, cla); W.ret(x0 - 0.06, x0, 0, hp, d + 0.03, CF.aluminio); W.ret(x1, x1 + 0.06, 0, hp, d + 0.03, CF.aluminio); return; }
  if (tipo === 'barras' || tipo === 'lanca') {
    barras(W, x0, x1, 0.05, hp, d + 0.03, c, tipo === 'lanca' ? 0.12 : 0.1, tipo === 'lanca' ? [0.08, 0.82] : [0.03, 0.5, 0.97]);
    if (tipo === 'lanca') for (let x = x0 + 0.06; x < x1; x += 0.12) W.poli([[x - 0.03, hp], [x + 0.03, hp], [x, hp + 0.12]], d + 0.03, c);
    W.ret(x0 - 0.05, x0, 0, hp + 0.05, d + 0.035, c); W.ret(x1, x1 + 0.05, 0, hp + 0.05, d + 0.035, c); return; }
  if (tipo === 'vazado') { const zm = hp * 0.62; W.ret(x0, x1, 0.05, zm, d + 0.02, c); ripas(W, x0, x1, 0.05, zm, d + 0.022, esc, 0.14, true); barras(W, x0, x1, zm, hp, d + 0.03, c, 0.1, [0, 1]); }
  else { W.ret(x0, x1, 0.04, hp, d + 0.02, c);
    if (tipo === 'chapa') ripas(W, x0, x1, 0.04, hp, d + 0.022, esc, 0.14, true);
    else if (tipo === 'lambri') ripas(W, x0, x1, 0.04, hp, d + 0.022, esc, 0.11);
    else if (tipo === 'madeira') ripas(W, x0, x1, 0.04, hp, d + 0.022, esc, 0.15, true);
    else { ripas(W, x0, x1, 0.04, hp, d + 0.022, esc, 0.55); } }
  if (w > 2.2 && tipo !== 'basculante') W.ret(xc - 0.015, xc + 0.015, 0.04, hp, d + 0.024, esc);
  moldura(W, xc, 0.04, w, hp - 0.04, 'reta', 0.06, d + 0.026, esc, true); }
/* o toldo de lona: a água que sai `fundo` da parede, a sanefa e os lados; `listras`: a segunda cor, em listras de 30 cm */
function toldo(W, xc, w, z, c, listras, fundo = 1.1) {
  const x0 = xc - w / 2, x1 = xc + w / 2, zt = z + 0.7, zb = z + 0.25;
  const n = listras ? Math.max(1, Math.round(w / 0.3)) : 1;
  for (let k = 0; k < n; k++) { const a = x0 + w * k / n, b = x0 + w * (k + 1) / n, ck = listras && k % 2 ? listras : c;
    W.quad(W.Q(a, 0.02, zt), W.Q(b, 0.02, zt), W.Q(b, fundo, zb), W.Q(a, fundo, zb), ck); W.ret(a, b, z, zb, fundo, misturar(ck, '#000000', 0.12)); }
  W.tri(W.Q(x0, 0.02, zt), W.Q(x0, fundo, zb), W.Q(x0, 0.02, zb), c); W.tri(W.Q(x1, 0.02, zt), W.Q(x1, fundo, zb), W.Q(x1, 0.02, zb), c); }
/* a grade da frente (o gradil, a `dist` da parede) */
function gradil(W, dist, hg, x0 = 0.1, x1 = W.L - 0.1) {
  for (let x = x0; x <= x1 + 1e-6; x += 0.2) W.ret(x - 0.02, x + 0.02, 0, hg, dist, CF.gradil);
  W.ret(x0, x1, hg - 0.06, hg, dist, CF.gradil); W.ret(x0, x1, 0.05, 0.11, dist, CF.gradil); }
/* o revestimento, pintado no retângulo da parede: tijolo (as juntas deitadas a cada fiada), pedra (os cacos de três tons, em
   fiadas), pastilha e azulejo (a grade das juntas), madeira (as ripas em pé), granito e concreto (as placas, as juntas das
   fôrmas), vidro (a pele de vidro com os montantes), cobogó (o elemento vazado: os quadrados escuros) */
function revestir(W, x0, x1, z0, z1, d, rev, c, R) {
  if (x1 - x0 < 0.05 || z1 - z0 < 0.05) return;
  W.ret(x0, x1, z0, z1, d, c);
  const esc = misturar(c, '#000000', 0.18), cla = misturar(c, '#ffffff', 0.18);
  if (rev === 'tijolo') { for (let z = z0 + 0.21; z < z1 - 0.02; z += 0.21) W.ret(x0, x1, z - 0.011, z + 0.011, d + 0.001, cla); return; }
  if (rev === 'pedra') { let z = z0, fila = 0;
    while (z < z1 - 0.02) { const hz = Math.min(z1 - z, 0.22 + 0.12 * R()); let x = x0 + (fila % 2 ? 0.25 : 0);
      if (fila % 2) W.ret(x0, x, z + 0.02, z + hz - 0.02, d + 0.001, misturar(c, '#ffffff', 0.08));
      while (x < x1 - 0.02) { const wx = Math.min(x1 - x, 0.3 + 0.45 * R()), t = R(); W.ret(x + 0.02, x + wx - 0.02, z + 0.02, z + hz - 0.02, d + 0.001, t < 0.33 ? esc : t < 0.66 ? cla : misturar(c, '#8a7a66', 0.2)); x += wx; }
      z += hz; fila++; } return; }
  if (rev === 'pastilha' || rev === 'azulejo') { const p = rev === 'pastilha' ? 0.3 : 0.2;
    for (let z = z0 + p; z < z1 - 0.01; z += p) W.ret(x0, x1, z - 0.006, z + 0.006, d + 0.001, esc);
    for (let x = x0 + p; x < x1 - 0.01; x += p) W.ret(x - 0.006, x + 0.006, z0, z1, d + 0.001, esc); return; }
  if (rev === 'madeira') { ripas(W, x0, x1, z0, z1, d + 0.001, esc, 0.12, true); return; }
  if (rev === 'granito' || rev === 'concreto') { const pw = rev === 'granito' ? 0.6 : 1.2, ph = rev === 'granito' ? 0.6 : 0.6;
    for (let z = z0 + ph; z < z1 - 0.01; z += ph) W.ret(x0, x1, z - 0.008, z + 0.008, d + 0.001, esc);
    for (let x = x0 + pw; x < x1 - 0.01; x += pw) W.ret(x - 0.008, x + 0.008, z0, z1, d + 0.001, esc); return; }
  if (rev === 'vidro') { for (let x = x0; x <= x1 + 1e-6; x += Math.max(0.6, (x1 - x0) / Math.max(1, Math.round((x1 - x0) / 1.25)))) W.ret(x - 0.03, x + 0.03, z0, z1, d + 0.002, CF.aluminio);
    for (let z = z0; z <= z1 + 1e-6; z += Math.max(0.8, (z1 - z0) / Math.max(1, Math.round((z1 - z0) / 1.5)))) W.ret(x0, x1, z - 0.03, z + 0.03, d + 0.002, CF.aluminio); return; }
  if (rev === 'cobogo') { const p = 0.2, q = 0.12; for (let z = z0 + (p - q) / 2; z + q <= z1; z += p) for (let x = x0 + (p - q) / 2; x + q <= x1; x += p) W.ret(x, x + q, z, z + q, d + 0.001, CF.dentro); return; }
  /* (a chapa ondulada do galpão: as ondas em pé; a veneziana industrial: as palhetas deitadas, com o escuro entre elas) */
  if (rev === 'chapa') { for (let x = x0 + 0.09; x < x1 - 0.02; x += 0.18) W.ret(x - 0.025, x + 0.025, z0, z1, d + 0.001, esc); return; }
  if (rev === 'veneziana') { W.ret(x0, x1, z0, z1, d + 0.001, misturar(c, '#1a1a1a', 0.55)); for (let z = z0 + 0.03; z < z1 - 0.06; z += 0.14) W.ret(x0, x1, z, z + 0.08, d + 0.002, cla); return; } }

/* ---- O MURO DA FRENTE ----
   A casa recuada da calçada (de 1,2 a 14 m, sem outro prédio no meio) tem o muro na beira da calçada, na frente dela e pros
   lados até onde o terreno vai. Pelo térreo da ficha (a casa sem `fachada`): o muro alto (o térreo de muro e metade das casas,
   na cor da casa ou na segunda, se a revisão diz que ela é do muro), a mureta com a grade (o térreo de grade e a outra metade
   das casas), o gradil alto da portaria, o muro da garagem com os portões dos carros (recuo de 4 m ou mais). A loja, a
   vitrine, o galpão, o posto e o pilotis ficam abertos pra rua. Pela `fachada.muro`, como a foto mostra (o cardápio, abaixo) */
function recuoDaParede(ctx, a, b, sg, eu) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), ox = (b[1] - a[1]) / L * sg, oy = -(b[0] - a[0]) / L * sg; let r = null;
  for (const f of [0.25, 0.5, 0.75]) { const mx = a[0] + (b[0] - a[0]) * f, my = a[1] + (b[1] - a[1]) * f; let s = null;
    for (let k = 2; k <= 140; k++) { const x = mx + ox * k / 10, y = my + oy * k / 10;
      if (ctx.naRua(x, y)) { s = k / 10; break; }
      if (k % 4 === 0 && ctx.colado(x, y, eu)) return null; }
    if (s == null) return null; r = r == null ? s : Math.min(r, s); }
  return r; }
/* o muro pela ficha (o térreo): o quadro W0 é o da parede da casa; o muro fica a s − 0,1 m dela */
function muroDoTerreo(T, P, ctx, W0, s, tipo, c, portaoC, R, eu) {
  const M = { alto: { tipo: 'liso', h: 2.2 }, garagem: { tipo: 'liso', h: 2.2 }, grade: { tipo: 'mureta_grade', h: 1.9, mureta: 0.55 }, gradil: { tipo: 'gradil', h: 2.3 } }[tipo];
  const L = W0.L, carro = L > 5 && s >= 3, itens = [];
  if (tipo === 'garagem') { const ng = Math.max(1, Math.floor((L - 1.4) / 3.2)), wv = (L - 1.4) / ng, pc = portaoC || escolhe(R, [CF.portaoBr, CF.portaoBr, CF.portaoCz]);
    for (let k = 0; k < ng; k++) itens.push({ t: 'portao', xm: 0.2 + wv * (k + 0.5), w: Math.min(2.7, wv - 0.4), h: 2.1, tipo: 'enrolar', cor: pc });
    itens.push({ t: 'porta', xm: L - 0.7, w: 0.85, tipo: 'chapa', cor: escolhe(R, [CF.ferroBr, CF.ferro]) }); }
  else if (tipo === 'alto') { if (carro) itens.push({ t: 'portao', x: 0.3, w: Math.min(2.8, L * 0.4), h: 2.1, tipo: escolhe(R, ['enrolar', 'chapa', 'barras']), cor: portaoC || escolhe(R, [CF.portaoBr, CF.portaoBr, CF.portaoCz]) });
    else if (L > 3) itens.push({ t: 'portao', x: 0.3, w: Math.min(1.6, L * 0.3), h: 1.9, tipo: 'lanca' });
    itens.push({ t: 'porta', x: 0.75, w: 0.85, tipo: escolhe(R, ['chapa', 'grade']), cor: escolhe(R, [CF.ferroBr, CF.ferro]) }); }
  else if (tipo === 'grade' && carro) itens.push({ t: 'portao', x: 0.3, w: Math.min(2.8, L * 0.4), h: 1.9, tipo: 'lanca', cor: portaoC || CF.gradil });
  muroDetalhado(T, P, ctx, W0, s, Object.assign({ cor: c, grade_cor: portaoC || CF.gradil, itens }, M), R, eu); }
/* o muro pelo cardápio (`fachada.muro`, ou o do térreo acima): o corpo dele em trechos entre os portões e as portas, os
   pilares, o topo, os portões, as portas e as miudezas, e os lados até a casa */
function muroDetalhado(T, P, ctx, W0, s, M, R, eu) {
  const L = W0.L, dd = Math.max(0.3, s - 0.1), W = quadroDaParede(T, P, W0.uv(0, dd), W0.uv(L, dd), 1);
  const h = M.h || 2.0, c = cor(M.cor, '#e6e2d8'), gc = cor(M.grade_cor, CF.gradil), tipo = M.tipo || 'liso';
  const X = it => it.xm != null ? it.xm : (it.x != null ? it.x : 0.5) * L;
  const livre = x => { const q = W.uv(x, -0.05); return !ctx.naRua(q[0], q[1]) && !ctx.colado(q[0], q[1], eu); };
  /* (até onde o muro vai pros lados: o que a ficha pedir — `alem`, `alem_esq`, `alem_dir` — ou 1 m; nunca na rua nem dentro de
     outro prédio; e até cobrir os portões que a foto põe do lado da casa) */
  const itens = M.itens || [];
  let pe = M.alem_esq != null ? M.alem_esq : (M.alem != null ? M.alem : 1.0), pd = M.alem_dir != null ? M.alem_dir : (M.alem != null ? M.alem : 1.0);
  for (const it of itens) { const x = X(it), w = it.w || 1; pe = Math.max(pe, -(x - w / 2) + 0.3); pd = Math.max(pd, x + w / 2 - L + 0.3); }
  let e0 = 0, e1 = 0; while (e0 < Math.min(pe, 12) && livre(-e0 - 0.25)) e0 += 0.25; while (e1 < Math.min(pd, 12) && livre(L + e1 + 0.25)) e1 += 0.25;
  const x0 = -e0, x1 = L + e1;
  /* os vãos dos portões e das portas */
  const vaos = itens.filter(it => it.t === 'portao' || it.t === 'porta').map(it => { const x = X(it), w = it.w || (it.t === 'porta' ? 0.9 : 2.6); return [Math.max(x0, x - w / 2), Math.min(x1, x + w / 2), it]; }).filter(v => v[1] > v[0]).sort((a, b) => a[0] - b[0]);
  const trechos = []; let x = x0; for (const v of vaos) { if (v[0] > x + 0.02) trechos.push([x, v[0]]); x = Math.max(x, v[1]); } if (x1 > x + 0.02) trechos.push([x, x1]);
  const corpo = (a, b, z0, z1, cc, rev) => { if (b - a < 0.02) return; W.caixa((a + b) / 2, -0.15, z0, b - a, 0.15, z1 - z0, cc, true); if (rev) revestir(W, a, b, z0, z1, 0.002, rev, cc, R); };
  const topoMuro = (a, b, z) => { W.caixa((a + b) / 2, -0.19, z, b - a + 0.04, 0.23, 0.05, cor(M.capa, misturar(c, '#ffffff', 0.35)));
    const t = M.topo;
    if (t === 'grade' || t === 'lancas') { barras(W, a, b, z + 0.05, z + (t === 'grade' ? 0.6 : 0.4), -0.07, gc, 0.13, t === 'grade' ? [1] : []);
      if (t === 'lancas') for (let xx = a + 0.065; xx < b; xx += 0.13) W.poli([[xx - 0.025, z + 0.4], [xx + 0.025, z + 0.4], [xx, z + 0.5]], -0.07, gc); }
    else if (t === 'cerca_eletrica') { for (let xx = a + 0.05; xx < b; xx += 2.5) W.ret(xx - 0.02, xx + 0.02, z, z + 0.65, -0.07, '#2a2a2a');
      for (let k = 1; k <= 4; k++) W.ret(a, b, z + 0.15 * k - 0.006, z + 0.15 * k + 0.006, -0.07, '#5a5a5a'); }
    else if (t === 'concertina') { for (let xx = a; xx < b - 0.05; xx += 0.35) W.poli([[xx, z + 0.05], [xx + 0.35, z + 0.05], [xx + 0.3, z + 0.42], [xx + 0.05, z + 0.42]], -0.07, '#6f7174'); }
    else if (t === 'telhinha') { const cc = cor(M.topo_cor, CF.telhinha); W.quad(W.Q(a, -0.25, z + 0.05), W.Q(b, -0.25, z + 0.05), W.Q(b, -0.075, z + 0.2), W.Q(a, -0.075, z + 0.2), cc);
      W.quad(W.Q(a, 0.1, z + 0.05), W.Q(b, 0.1, z + 0.05), W.Q(b, -0.075, z + 0.2), W.Q(a, -0.075, z + 0.2), cc); } };
  for (const [a, b] of trechos) {
    if (tipo === 'grade' || tipo === 'gradil') { corpo(a, b, 0, 0.2, c); barras(W, a, b, 0.2, h, -0.07, gc, tipo === 'gradil' ? 0.2 : 0.12, [1]);
      if (tipo === 'gradil') for (let xx = a + 0.05; xx < b; xx += 2) W.caixa(xx, -0.11, 0, 0.08, 0.08, h, gc); }
    else if (tipo === 'mureta_grade' || tipo === 'vidro' || tipo === 'elemento_vazado') { const zm = M.mureta || 0.6; corpo(a, b, 0, zm, c, M.rev); topoMuro(a, b, zm);
      if (tipo === 'mureta_grade') barras(W, a, b, zm + 0.05, h, -0.07, gc, 0.12, [1]);
      else if (tipo === 'vidro') { W.ret(a, b, zm + 0.05, h, -0.07, '#9fb4bf'); for (let xx = a; xx <= b + 1e-6; xx += 1.5) W.ret(xx - 0.025, xx + 0.025, zm, h, -0.065, CF.aluminio); }
      else { corpo(a, b, zm + 0.05, h, c); revestir(W, a, b, zm + 0.05, h, 0.002, 'cobogo', c, R); } }
    else if (tipo === 'tela') { /* (o alambrado: os postes, o tubo de cima e a tela em losango) */
      W.ret(a, b, h - 0.05, h, -0.05, gc); W.ret(a, b, 0.1, 0.14, -0.05, gc);
      for (let xx = a + 0.03; xx < b; xx += 2.5) W.caixa(xx, -0.09, 0, 0.06, 0.06, h + 0.05, gc, true);
      const p = 0.28, e = 0.012, ch = misturar(gc, '#b0b4b0', 0.35), zlo = 0.14, zhi = h - 0.05;
      for (let k = -Math.ceil(h / p) - 1; a + k * p < b + h; k++) for (const sg of [1, -1]) {
        /* (a linha x = c0 + sg·z, cortada no trecho [a, b] e entre o tubo de baixo e o de cima) */
        const c0 = a + k * p, zA = Math.max(zlo, sg > 0 ? a - c0 : c0 - b), zB = Math.min(zhi, sg > 0 ? b - c0 : c0 - a);
        if (zB - zA < 0.05) continue; const u0 = c0 + sg * zA, u1 = c0 + sg * zB;
        W.poli([[u0 - e, zA], [u0 + e, zA], [u1 + e, zB], [u1 - e, zB]], -0.05, ch); } }
    else if (tipo === 'cerca_viva') { for (let xx = a; xx < b - 0.02; xx += 1.4) { const hh = h + (R() - 0.5) * 0.3, bb = Math.min(b, xx + 1.4);
        W.caixa((xx + bb) / 2, -0.55, 0, bb - xx + 0.1, 0.75, hh, R() < 0.5 ? CF.verde : CF.verde2, true); } }
    else { corpo(a, b, 0, h, c, tipo === 'liso' || tipo === 'chapisco' ? M.rev : tipo); if (tipo !== 'chapisco' || M.topo) topoMuro(a, b, h); } }
  /* os pilares: a cada `cada` metros, nas pontas e dos lados dos portões */
  if (M.pilares) { const pc = cor(M.pilares.cor, misturar(c, '#000000', 0.1)), pl = M.pilares.larg || 0.4, ph = (M.pilares.h || h + 0.12), xs = new Set([x0 + pl / 2, x1 - pl / 2]);
    const cada = M.pilares.cada || 0; if (cada > 0.5) for (const [a, b] of trechos) { const n = Math.max(1, Math.round((b - a) / cada)); for (let k = 1; k < n; k++) xs.add(a + (b - a) * k / n); }
    for (const v of vaos) { xs.add(v[0] - pl / 2); xs.add(v[1] + pl / 2); }
    for (const xx of xs) { if (xx < x0 - 0.01 || xx > x1 + 0.01) continue; W.caixa(xx, -0.2, 0, pl, 0.25, ph, pc, true); W.caixa(xx, -0.23, ph, pl + 0.06, 0.31, 0.06, misturar(pc, '#ffffff', 0.25)); if (M.pilares.rev) revestir(W, xx - pl / 2, xx + pl / 2, 0, ph, 0.052, M.pilares.rev, pc, R); } }
  /* os portões, as portas e as miudezas */
  for (const v of vaos) { const it = v[2], xc = (v[0] + v[1]) / 2, w = v[1] - v[0];
    if (it.t === 'portao') portao(W, xc, w, it.h || Math.min(h, 2.1), it, -0.1);
    else porta(W, xc, w, it.h || Math.min(2.1, h), Object.assign({ tipo: 'chapa' }, it), 0); }
  for (const it of itens) { const xc = X(it);
    if (it.t === 'caixa_correio') W.caixa(xc, 0, it.z || 1.2, 0.35, 0.12, 0.25, cor(it.cor, '#d9d6cf'));
    else if (it.t === 'interfone') W.caixa(xc, 0, it.z || 1.4, 0.12, 0.05, 0.2, '#8d8f91');
    else if (it.t === 'numero') W.ret(xc - 0.15, xc + 0.15, (it.z || 1.7), (it.z || 1.7) + 0.15, 0.01, cor(it.cor, '#f2f0ea'));
    else if (it.t === 'relogio_luz') { W.caixa(xc, 0, it.z || 1.0, 0.45, 0.2, 0.55, '#c8c9c6'); W.ret(xc - 0.12, xc + 0.12, (it.z || 1.0) + 0.2, (it.z || 1.0) + 0.4, 0.205, '#3a3f44'); }
    else if (it.t === 'placa') { const pw = it.w || 0.8, pz = it.z || 1.3, phh = it.h || 0.5; W.ret(xc - pw / 2, xc + pw / 2, pz, pz + phh, 0.015, cor(it.cor, '#f2f0ea'));
      if (it.texto) letras(W, xc, pw, pz, phh, 0.017, cor(it.texto, '#222222'), R, it.cores); }
    else if (it.t === 'arvore' || it.t === 'arbusto') { const r = it.w || (it.t === 'arvore' ? 3 : 1.2), hh = it.h || (it.t === 'arvore' ? 5 : 1.2);
      if (it.t === 'arvore') W.caixa(xc, 0.4, 0, 0.3, 0.3, hh * 0.5, '#5b4632', true);
      W.caixa(xc, 0.6 - r / 2 + 0.3, it.t === 'arvore' ? hh * 0.45 : 0, r, r, it.t === 'arvore' ? hh * 0.55 : hh, R() < 0.5 ? CF.verde : CF.verde2, true); } }
  /* a sebe: a cerca viva baixa no canteiro, na frente do muro (menos na frente dos portões e das portas) */
  if (M.sebe) { const sh = M.sebe.h || 0.8, sf = M.sebe.fundo || 0.6, sc = cor(M.sebe.cor, CF.verde), d0 = M.sebe.atras ? -0.2 - sf : 0.02;
    for (const [a, b] of trechos) for (let xx = a; xx < b - 0.05; xx += 1.2) { const bb = Math.min(b, xx + 1.2);
      W.caixa((xx + bb) / 2, d0, 0, bb - xx + 0.05, sf, sh + (R() - 0.5) * 0.15, R() < 0.5 ? sc : misturar(sc, '#1e3a18', 0.3), true); } }
  /* a cobertura do portão até a casa: o arco de policarbonato ou de chapa (`forma: 'arco'`) ou a laje reta, na largura e na
     altura dadas, do muro à parede da casa */
  for (const it of itens) { if (it.t !== 'cobertura') continue;
    const xc = X(it), w = it.w || 3, z0 = it.h || 2.4, sobe = it.forma === 'reta' ? 0 : (it.sobe != null ? +it.sobe : w * 0.22), cc = cor(it.cor, '#cfd6d8'), da = -0.2, db = -Math.max(0.5, dd - 0.05), N = sobe ? 10 : 1;
    for (let k = 0; k < N; k++) { const xa = xc - w / 2 + w * k / N, xb = xc - w / 2 + w * (k + 1) / N, za = z0 + sobe * Math.sin(Math.PI * k / N), zb = z0 + sobe * Math.sin(Math.PI * (k + 1) / N);
      W.quad(W.Q(xa, da, za), W.Q(xb, da, zb), W.Q(xb, db, zb), W.Q(xa, db, za), cc); }
    W.poli([[xc - w / 2, z0 - 0.08], [xc + w / 2, z0 - 0.08], [xc + w / 2, z0], [xc - w / 2, z0]], da + 0.01, misturar(cc, '#000000', 0.25));
    if (it.colunas !== false) for (const xx of [xc - w / 2 + 0.05, xc + w / 2 - 0.05]) W.caixa(xx, da - 0.08, 0, 0.08, 0.08, z0, misturar(cc, '#000000', 0.35), true); }
  /* os lados: o muro que volta da calçada até a frente da casa, nas duas pontas */
  if (M.lados) for (const xx of [x0 + 0.075, x1 - 0.075]) { const ld = quadroDaParede(T, P, W0.uv(xx, 0), W0.uv(xx, dd), 1);
    if (tipo === 'grade' || tipo === 'gradil' || tipo === 'mureta_grade') { ld.caixa(ld.L / 2, -0.075, 0, ld.L, 0.15, tipo === 'mureta_grade' ? (M.mureta || 0.6) : 0.2, c, true); barras(ld, 0, ld.L, tipo === 'mureta_grade' ? (M.mureta || 0.6) : 0.2, h, 0, gc, 0.12, [1]); barras(ld, 0, ld.L, tipo === 'mureta_grade' ? (M.mureta || 0.6) : 0.2, h, -0.001, gc, 0.12, [1]); }
    else ld.caixa(ld.L / 2, -0.075, 0, ld.L, 0.15, h, tipo === 'cerca_viva' ? CF.verde2 : c, true); } }

/* ---- A FACHADA PELO TÉRREO DA FICHA (a casa sem `fachada`) ---- */
const TERREO_ALTO = new Set(['loja', 'garagem', 'pilotis', 'galpao', 'vidro', 'escola']);
function fachadaDaParede(W, ca, h, t0, R, seg, onde2, frente, alto, murado) {
  const L = W.L, n = Math.max(1, Math.round(ca.n || 1)), terreo0 = ca.terreo || 'casa', terreo = murado && (terreo0 === 'muro' || terreo0 === 'garagem') ? 'casa' : terreo0;
  let portaoC = onde2 === 'portao' ? seg : null; const venez = onde2 === 'janelas' ? seg : null;
  const janelaT = (x, z, w, hj, gr) => janela(W, x, z, w, hj, { grade: gr, veneziana: venez });
  const enrolarT = (xc, w, hp, aberta, c) => portao(W, xc, w, hp, { tipo: 'enrolar', aberta, cor: c });
  const portaT = (xc, w, hp, tipo) => porta(W, xc, w, hp, { tipo: tipo === 'ferroBr' ? 'chapa' : tipo === 'ferro' ? 'chapa' : tipo, cor: tipo === 'ferro' ? CF.ferro : tipo === 'ferroBr' ? CF.ferroBr : undefined });
  if (onde2 === 'metade' && frente) W.ret(L / 2, L, 0, h, 0.006, seg);
  if (frente) {
    if (terreo === 'loja' || terreo === 'posto') {
      const nn = Math.max(1, Math.floor((L - 0.6) / 3.4)), w = (L - 0.6) / nn, hp = Math.max(2.0, Math.min(2.8, t0 - 0.9));
      for (let k = 0; k < nn; k++) enrolarT(0.3 + w * (k + 0.5), w - 0.4, hp, escolhe(R, [0, 1, 1, 0.4]), portaoC || escolhe(R, [CF.enrolar, CF.enrolar, CF.enrolarAz]));
      if (L > 2.5) W.caixa(L / 2, 0, hp + 0.3, L - 0.3, 0.12, Math.max(0.3, Math.min(0.7, t0 - hp - 0.35)), onde2 === 'letreiro' ? seg : escolhe(R, [CF.branco, CF.lonaVm, CF.lonaAz, CF.amarelo]));
      if (onde2 === 'letreiro' || R() < 0.3) toldo(W, L / 2, Math.min(L - 0.6, 6.0), hp + 0.15, onde2 === 'letreiro' ? seg : escolhe(R, [CF.lonaAz, CF.lonaVm, CF.lonaVd]));
    } else if (terreo === 'vidro') {
      W.ret(0.2, L - 0.2, 0.1, t0 - 0.4, 0.012, CF.vidro);
      const nk = Math.max(1, Math.floor((L - 0.4) / 1.5)); for (let k = 0; k <= nk; k++) W.caixa(0.2 + k * (L - 0.4) / nk, 0, 0.1, 0.06, 0.06, t0 - 0.5, CF.aluminio);
      W.caixa(L / 2, 0, t0 - 0.45, L - 0.3, 0.08, 0.08, CF.aluminio);
    } else if (terreo === 'garagem') {
      const ng = Math.max(1, Math.floor((L - 1.6) / 3.4)), w = (L - 1.6) / ng;
      for (let k = 0; k < ng; k++) enrolarT(0.3 + w * (k + 0.5), Math.min(2.8, w - 0.5), 2.5, 0, portaoC || escolhe(R, [CF.portaoBr, CF.portaoBr, CF.portaoCz]));
      portaT(L - 0.75, 0.85, 2.1, escolhe(R, ['ferroBr', 'ferro']));
    } else if (terreo === 'portaria') {
      const xm = L > 8 ? L * 0.55 : L / 2;
      W.ret(xm - 1.0, xm + 1.0, 0.05, 2.4, 0.012, CF.vidro); W.caixa(xm, 0, 2.4, 2.2, 0.1, 0.12, CF.aluminio); W.caixa(xm, 0, 0.05, 0.05, 0.05, 2.35, CF.aluminio);
      if (L > 7) enrolarT(1.8, 2.8, 2.4, 0, portaoC || escolhe(R, [CF.portaoBr, CF.portaoCz]));
      if (L > 3 && !murado) gradil(W, 0.9, 2.3);
    } else if (terreo === 'grade') {
      for (let x = 1.0; x < L - 1.0; x += 2.4) janelaT(x + 0.6, 1.0, 1.2, 1.2, true);
      portaT(Math.min(L - 0.8, 1.4), 0.9, 2.1, 'ferroBr');
      if (L > 3 && !murado) gradil(W, 1.2, 2.2);
    } else if (terreo === 'pilotis') {
      W.ret(0, L, 0, t0 - 0.3, 0.01, CF.escuro); W.ret(L * 0.35, L * 0.65, 0.05, 2.5, 0.02, CF.vidro);
      const np = Math.max(1, Math.floor(L / 4.5)); for (let k = 0; k <= np; k++) W.caixa(0.3 + k * (L - 0.6) / np, 0.05, 0, 0.5, 0.5, t0, ca.parede || '#d6d2c6');
      W.caixa(L / 2, 0.05, t0 - 0.35, L, 0.6, 0.35, ca.parede || '#d6d2c6');
    } else if (terreo === 'muro' || terreo === 'escola') {
      if (!murado) {
        if (onde2 === 'muro') W.ret(0, L, 0, Math.min(2.6, t0), 0.008, seg);
        if (L > 4.5) { if (R() < 0.55 || portaoC) enrolarT(L * 0.3, Math.min(2.8, L * 0.4), 2.2, 0, portaoC || escolhe(R, [CF.portaoBr, CF.portaoCz, CF.ferroBr]));
          else portao(W, L * 0.3, Math.min(2.6, L * 0.4), 1.9, { tipo: 'lanca' }, 0.05); } }
      portaT(L > 3 ? L * 0.75 : L / 2, 0.85, 2.0, escolhe(R, ['ferroBr', 'ferro', 'madeira']));
      if (terreo === 'escola') for (let x = 1.0; x < L - 1.2; x += 2.6) janelaT(x + 0.8, 2.0, 1.6, 0.9, true);
    } else if (terreo === 'galpao') {
      if (L > 6) enrolarT(L * 0.4, Math.min(5.0, L * 0.5), Math.min(4.0, h - 0.6), escolhe(R, [0, 0, 1]), portaoC || escolhe(R, [CF.enrolar, CF.enrolarAz]));
    } else {
      /* (a casa: a porta, a janela de grade, às vezes o portão da garagem) */
      for (let x = 0.9; x < L - 0.8;) { const r = R();
        if ((r < 0.3 || portaoC) && x < L - 3.2) { enrolarT(x + 1.3, 2.6, 2.3, 0, portaoC || escolhe(R, [CF.portaoBr, CF.portaoBr, CF.portaoCz])); x += 3.4; portaoC = null; }
        else if (r < 0.55) { portaT(x + 0.45, 0.85, 2.1, escolhe(R, ['madeira', 'ferroBr', 'ferro'])); x += 1.7; }
        else { janelaT(x + 0.6, 1.0, 1.2, 1.1, true); x += 2.2; } }
    } }
  /* (os andares de cima) */
  const passo = n <= 3 ? 2.6 : 2.2, laje = misturar(ca.parede || '#d6d2c6', CF.laje, 0.6);
  for (let a = 1; a < n; a++) { const z = t0 + 2.9 * (a - 1);
    if (onde2 === 'faixas') W.caixa(L / 2, 0, z - 0.25, L + 0.1, 0.12, 0.45, seg); else W.caixa(L / 2, 0, z - 0.12, L + 0.04, 0.1, 0.16, laje);
    if (frente && onde2 === 'varandas' && L > 3.4) {
      W.caixa(L / 2, 0, z - 0.12, L - 0.4, 1.1, 0.14, laje); W.caixa(L / 2, 1.0, z + 0.02, L - 0.4, 0.1, 1.0, seg);
      for (const sx of [0.25, L - 0.25]) W.caixa(sx, 0.1, z + 0.02, 0.1, 1.0, 1.0, seg);
      for (let x = 1.0; x < L - 1.0; x += 2.6) porta(W, x + 0.7, 1.4, 2.2, { tipo: 'vidro' }, z);
      continue; }
    if (frente && onde2 !== 'varandas' && n >= 4 && a % 2 === 1 && L > 6 && R() < 0.5) {
      W.caixa(L * 0.3, 0, z - 0.12, 2.8, 0.9, 0.14, laje);
      for (let k = 0; k < 9; k++) W.caixa(L * 0.3 - 1.35 + 2.7 * k / 8, 0.86, z + 0.02, 0.025, 0.025, 0.95, CF.ferro);
      W.caixa(L * 0.3, 0.86, z + 0.95, 2.8, 0.05, 0.05, CF.ferro); }
    for (let x = 1.0; x < L - 1.0; x += passo) janelaT(x + 0.7, z + 0.9, alto ? 1.4 : 1.2, alto ? 1.3 : 1.1, a === 1 && !alto && R() < 0.5); } }

/* ---- A FACHADA PEÇA POR PEÇA (`fachada` da ficha, pela foto de frente da casa no Street View) ----
   Os andares de baixo pra cima (o térreo é o 0; faltando, os de cima repetem o último dado, e sem nenhum sai o do térreo da
   ficha); em cada um o revestimento e a cor da faixa da parede e os itens, cada um no lugar: `x` de 0 (a ponta esquerda da
   parede, vista da rua) a 1 (a direita) — o meio da peça —, ou `xm` em metros da ponta esquerda; `z` (m) acima do chão do
   andar; `w` e `h` (m). Vários iguais numa fila: `n`, de `de` a `ate` (frações), cada um no meio do seu pedaço. */
const ITENS = {
  janela: { w: 1.2, h: 1.1, z: 1.0, zCima: 0.9 }, porta: { w: 0.9, h: 2.1, z: 0 }, portao: { w: 2.6, h: 2.3, z: 0 }, vitrine: { w: 3, z: 0.1 },
  vao: { w: 3, h: 2.4, z: 0 }, faixa: { z: 0, h: 0.3 }, painel: { w: 2, h: 1, z: 0 }, letreiro: { w: 3, h: 0.6 }, toldo: { w: 3, z: 2.2 },
  marquise: { w: 3, z: 2.7 }, sacada: { w: 2.4, z: 0 }, coluna: { w: 0.3 }, ar: { w: 0.8, h: 0.5, z: 2.1 }, floreira: { w: 1.2, h: 0.4, z: 0 },
  cobogo: { w: 1.6, h: 1.6, z: 0.6 }, numero: { w: 0.3, h: 0.15, z: 2.2 }, luminaria: { w: 0.25, h: 0.3, z: 2.3 }, grafite: { w: 2, h: 1.2, z: 0.4 },
  placa: { w: 0.9, h: 0.6, z: 1.6 }, chamine: {} };
function itensDoAndar(lista) { const out = [];
  for (const it of lista || []) { if (!it || !it.t) continue;
    if (it.n > 1 || (it.n === 1 && (it.de != null || it.ate != null))) { const de = it.de != null ? it.de : 0.05, ate = it.ate != null ? it.ate : 0.95;
      for (let k = 0; k < it.n; k++) { const c = Object.assign({}, it); delete c.n; c.x = de + (ate - de) * (k + 0.5) / it.n; out.push(c); } }
    else out.push(it); }
  return out; }
function fachadaDetalhada(T, P, W, ca, h, R, seg) {
  const F = ca.fachada, L = W.L, n = Math.max(1, Math.round(ca.n || 1)), AN = Array.isArray(F.andares) ? F.andares : [];
  const t0 = n === 1 ? h : Math.min(h, 3.0 + (TERREO_ALTO.has(ca.terreo) ? 0.8 : 0)), parede = cor(ca.parede, '#d6d2c6');
  /* as alturas: a do andar dado, senão o térreo da ficha e 2,9 m nos de cima; o último vai até a altura da parede */
  const niv = []; let z = 0;
  for (let i = 0; i < n; i++) { let hf = (AN[i] && +AN[i].h) || (i === 0 ? t0 : 2.9); if (i === n - 1 || z + hf > h) hf = Math.max(0.3, h - z); niv.push([z, z + hf]); z += hf; if (z >= h - 0.05) break; }
  for (let i = 0; i < niv.length; i++) {
    const [z0, z1] = niv[i], s = AN[i] || (i > 0 && AN.length > 1 ? AN[AN.length - 1] : null);
    if (!s) { andarPadrao(W, ca, i, z0, L, n, R, seg); continue; }
    const cc = cor(s.cor, i === 0 && seg && ca.onde2 === 'terreo' ? seg : parede);
    if (s.cor || s.rev) revestir(W, 0, L, z0, z1, 0.01, s.rev || 'reboco', cc, R);
    for (const it of itensDoAndar(s.itens)) itemDaFachada(W, it, z0, z1, i, L, R, parede); }
  /* os andares sem nada dito: o desenho do térreo da ficha nessa parede (as janelas de alumínio) */
  if (!AN.length) fachadaDaParede(W, ca, h, t0, R, seg, seg ? (ca.onde2 || 'terreo') : null, true, n >= 4, false);
}
/* (o andar sem nada dito na `fachada`: o térreo pelo da ficha; o de cima com a beira da laje e as janelas de alumínio) */
function andarPadrao(W, ca, i, z0, L, n, R, seg) {
  const onde2 = seg ? (ca.onde2 || 'terreo') : null, alto = n >= 4, venez = onde2 === 'janelas' ? seg : null;
  if (i === 0) { fachadaDaParede(Object.assign({}, W, { L }), Object.assign({}, ca, { n: 1 }), z0 + 3, z0 + 3, R, seg, onde2, true, alto, false); return; }
  W.caixa(L / 2, 0, z0 - 0.12, L + 0.04, 0.1, 0.16, misturar(ca.parede || '#d6d2c6', CF.laje, 0.6));
  for (let x = 1.0; x < L - 1.0; x += n <= 3 ? 2.6 : 2.2) janela(W, x + 0.7, z0 + 0.9, alto ? 1.4 : 1.2, alto ? 1.3 : 1.1, { veneziana: venez, grade: i === 1 && !alto && R() < 0.5 }); }
/* as letras do letreiro e da placa: tracinhos na cor do texto (genéricos, nada de marca); `cores`: as cores das manchas do
   desenho da placa, quando ela é colorida */
function letras(W, xc, w, z, h, d, tc, R, cores) {
  if (Array.isArray(cores) && cores.length) for (let k = 0; k < 6; k++) { const a = xc - w / 2 + w * (0.05 + 0.9 * R()), b = Math.min(xc + w / 2 - 0.05, a + w * (0.06 + 0.12 * R())), c0 = z + h * (0.1 + 0.6 * R());
    W.ret(a, b, c0, Math.min(z + h - 0.05, c0 + h * (0.15 + 0.25 * R())), d - 0.001, cor(cores[k % cores.length], '#c33')); }
  const nl = h > 0.7 ? 2 : 1;
  for (let l = 0; l < nl; l++) { const zl = z + h * (0.3 + 0.4 * l) / nl; let x = xc - w * 0.4;
    while (x < xc + w * 0.4) { const lw = Math.min(xc + w * 0.4 - x, 0.12 + 0.35 * R()); W.ret(x, x + lw, zl, zl + h * 0.35 / nl, d, tc); x += lw + 0.08 + (R() < 0.2 ? 0.2 : 0); } } }
function itemDaFachada(W, it, z0, z1, andar, L, R, parede) {
  const D = ITENS[it.t] || {}, xc = it.xm != null ? it.xm : (it.x != null ? it.x : 0.5) * L, w = it.w || D.w || 1;
  const zr = it.z != null ? it.z : (andar > 0 && D.zCima != null ? D.zCima : (D.z != null ? D.z : 0)), z = z0 + zr, hf = z1 - z0;
  const h = it.h || D.h || (it.t === 'vitrine' ? Math.max(1, hf - 0.6) : it.t === 'coluna' ? hf : 1);
  switch (it.t) {
    case 'janela': janela(W, xc, z, w, h, it); break;
    case 'porta': porta(W, xc, w, it.h || D.h, it, z); break;
    case 'portao': { const Wz = Object.assign({}, W, { ret: (a, b, c0, c1, d, c) => W.ret(a, b, c0 + z, c1 + z, d, c), poli: (q, d, c) => W.poli(q.map(p => [p[0], p[1] + z]), d, c),
        caixa: (x, d0, zz, ww, dd, hh, c, at) => W.caixa(x, d0, zz + z, ww, dd, hh, c, at), quad: W.quad, tri: W.tri, Q: (x, d, zz) => W.Q(x, d, zz + z) });
      portao(Wz, xc, w, it.h || D.h, it, 0); break; }
    case 'vitrine': { W.ret(xc - w / 2, xc + w / 2, z, z + h, 0.012, cor(it.vidro, CF.vidro)); const nk = Math.max(1, Math.round(w / (it.passo || 1.25))), esq = cor(it.esquadria, CF.aluminio);
      for (let k = 0; k <= nk; k++) W.caixa(xc - w / 2 + k * w / nk, 0, z, 0.06, 0.06, h, esq);
      W.caixa(xc, 0, z + h - 0.05, w, 0.07, 0.07, esq); W.caixa(xc, 0, z, w, 0.07, 0.06, esq);
      if (it.porta) porta(W, it.porta === true ? xc : xc - w / 2 + it.porta * w, 1.6, Math.min(h, 2.3), { tipo: 'vidro' }, z); break; }
    case 'vao': W.ret(xc - w / 2, xc + w / 2, z, z + h, 0.01, cor(it.cor, CF.escuro)); if (it.moldura) moldura(W, xc, z, w, h, 'reta', 0.12, 0.015, cor(it.moldura, parede), true); break;
    case 'faixa': { const a = it.x != null || it.xm != null ? xc - w / 2 : 0, b = it.x != null || it.xm != null ? xc + w / 2 : L, hh = it.h || D.h;
      if (it.relevo) W.caixa((a + b) / 2, 0, z, b - a, it.relevo, hh, cor(it.cor, CF.branco)); else revestir(W, a, b, z, z + hh, 0.014, it.rev || 'reboco', cor(it.cor, CF.branco), R); break; }
    case 'painel': revestir(W, xc - w / 2, xc + w / 2, z, z + h, 0.013, it.rev || 'reboco', cor(it.cor, parede), R); break;
    case 'letreiro': { const zz = it.z != null ? z : z0 + Math.max(2.2, hf - (it.h || D.h) - 0.25), hh = it.h || D.h, c = cor(it.cor, CF.branco);
      W.caixa(xc, 0, zz, w, 0.1, hh, c);
      if (it.texto) letras(W, xc, w, zz, hh, 0.102, cor(it.texto, '#222222'), R, it.cores);
      break; }
    case 'toldo': toldo(W, xc, w, z, cor(it.cor, CF.lonaAz), it.listras ? cor(it.listras, CF.branco) : null, it.fundo || 1.1); break;
    case 'marquise': { const f = it.fundo || 1.2, c = cor(it.cor, CF.concreto); W.caixa(xc, 0, z, w, f, it.h || 0.15, c);
      if (it.colunas) for (const sx of [-1, 1]) W.caixa(xc + sx * (w / 2 - 0.15), f - 0.3, z0, 0.22, 0.22, z - z0, cor(it.cor_colunas, c)); break; }
    case 'sacada': case 'varanda': {
      /* (a laje que sai `fundo` da parede e o guarda-corpo nas três beiras: grade, balaústre, vidro ou alvenaria) */
      const ww = it.t === 'varanda' && !it.w ? L - 0.2 : w, xx = it.t === 'varanda' && it.x == null && it.xm == null ? L / 2 : xc;
      const f = it.fundo || (it.t === 'varanda' ? 1.2 : 0.9), gh = it.h || 1.0, g = it.guarda || 'grade';
      const gc = cor(it.cor, g === 'balaustre' ? CF.branco : g === 'alvenaria' ? parede : CF.ferro);
      W.caixa(xx, 0, z - 0.12, ww, f, 0.14, cor(it.cor_laje, misturar(parede, CF.laje, 0.5)));
      const beiras = [{ L: ww, Q: (x, d, zz) => W.Q(xx - ww / 2 + x, f - 0.04 + d, zz) },
        { L: f - 0.04, Q: (x, d, zz) => W.Q(xx - ww / 2 + 0.04 - d, x, zz) }, { L: f - 0.04, Q: (x, d, zz) => W.Q(xx + ww / 2 - 0.04 + d, x, zz) }];
      for (const S of beiras) { S.ret = (a0, a1, c0, c1, d, c) => { if (a1 - a0 < 1e-4 || c1 - c0 < 1e-4) return; W.quad(S.Q(a0, d, c0), S.Q(a1, d, c0), S.Q(a1, d, c1), S.Q(a0, d, c1), c); };
        if (g === 'alvenaria') { S.ret(0, S.L, z + 0.02, z + gh, 0, gc); S.ret(0, S.L, z + 0.02, z + gh, -0.08, gc);
          W.quad(S.Q(0, -0.08, z + gh), S.Q(S.L, -0.08, z + gh), S.Q(S.L, 0.01, z + gh), S.Q(0, 0.01, z + gh), misturar(gc, '#ffffff', 0.3)); }
        else if (g === 'vidro') { S.ret(0, S.L, z + 0.05, z + gh, 0, '#a8bcc6'); S.ret(0, S.L, z + gh - 0.03, z + gh + 0.03, 0.005, CF.aluminio); }
        else if (g === 'balaustre') { for (let x = 0.08; x < S.L - 0.04; x += 0.16) { S.ret(x - 0.045, x + 0.045, z + 0.1, z + gh - 0.1, 0, gc); S.ret(x - 0.065, x + 0.065, z + gh * 0.42, z + gh * 0.58, 0.003, gc); }
          S.ret(0, S.L, z + gh - 0.1, z + gh, 0.004, gc); S.ret(0, S.L, z + 0.02, z + 0.1, 0.004, gc); }
        else { for (let x = 0.06; x < S.L; x += 0.12) S.ret(x - 0.012, x + 0.012, z + 0.02, z + gh, 0, gc); S.ret(0, S.L, z + gh - 0.04, z + gh, 0.002, gc); S.ret(0, S.L, z + 0.05, z + 0.09, 0.002, gc); } }
      break; }
    case 'coluna': { const f = it.fundo != null ? it.fundo : 0.2, hh = it.h || hf, c = cor(it.cor, CF.branco);
      if (it.redonda) { const r = w / 2, nn = 8; for (let k = 0; k < nn; k++) { const a0 = 2 * Math.PI * k / nn, a1 = 2 * Math.PI * (k + 1) / nn;
          W.quad(W.Q(xc + r * Math.cos(a0), f + r * Math.sin(a0), z), W.Q(xc + r * Math.cos(a1), f + r * Math.sin(a1), z), W.Q(xc + r * Math.cos(a1), f + r * Math.sin(a1), z + hh), W.Q(xc + r * Math.cos(a0), f + r * Math.sin(a0), z + hh), c); } }
      else W.caixa(xc, f - w / 2, z, w, w, hh, c, true); break; }
    case 'ar': W.caixa(xc, 0, z, w, 0.3, h, '#e9e9e6'); ripas(W, xc - w / 2 + 0.05, xc + w / 2 - 0.05, z + 0.05, z + h - 0.05, 0.302, '#b9bab7', 0.06); break;
    case 'floreira': W.caixa(xc, 0, z, w, 0.4, h, cor(it.cor, CF.concreto)); for (let x = xc - w / 2 + 0.2; x < xc + w / 2; x += 0.35) W.caixa(x, 0.05, z + h, 0.32, 0.3, 0.25 + 0.2 * R(), R() < 0.5 ? CF.verde : CF.verde2); break;
    case 'cobogo': revestir(W, xc - w / 2, xc + w / 2, z, z + h, 0.013, 'cobogo', cor(it.cor, CF.branco), R); break;
    case 'numero': W.ret(xc - w / 2, xc + w / 2, z, z + h, 0.015, cor(it.cor, '#f2f0ea')); break;
    case 'placa': W.ret(xc - w / 2, xc + w / 2, z, z + h, 0.015, cor(it.cor, '#f2f0ea')); break;
    case 'luminaria': W.caixa(xc, 0, z, w, 0.15, h, cor(it.cor, '#3a3a3a')); break;
    case 'grafite': { const cs = ['#d9433a', '#2f6fb3', '#e2b93b', '#3a9a5b', '#1f1f1f']; for (let k = 0; k < 7; k++) { const a = xc - w / 2 + w * R(), b = Math.min(xc + w / 2, a + 0.2 + 0.6 * R()), c0 = z + h * R() * 0.7;
        W.ret(a, b, c0, Math.min(z + h, c0 + 0.12 + 0.35 * R()), 0.012, cs[Math.floor(R() * cs.length)]); } break; }
    default: break; } }

/* ---- AS PAREDES DA CASA: quais são frente, a da foto, o muro, a empena ---- */
const MURADO = new Set(['muro', 'escola', 'grade', 'casa', 'portaria', 'garagem']);
/* a parede da foto: a paralela à `frente` da ficha com o meio mais perto (a até 6 m), ou -1 */
function paredeDaFoto(pts, ca) {
  if (!ca.frente || ca.frente.length !== 2) return -1; const [fa, fb] = ca.frente, Lf = Math.hypot(fb[0] - fa[0], fb[1] - fa[1]); if (Lf < 1) return -1;
  const ux = (fb[0] - fa[0]) / Lf, uy = (fb[1] - fa[1]) / Lf, mx = (fa[0] + fb[0]) / 2, my = (fa[1] + fb[1]) / 2; let best = null;
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 2.2) continue;
    if (Math.abs((b[0] - a[0]) / L * ux + (b[1] - a[1]) / L * uy) < 0.9) continue;
    const dm = Math.hypot((a[0] + b[0]) / 2 - mx, (a[1] + b[1]) / 2 - my); if (!best || dm < best[0]) best = [dm, i]; }
  return best && best[0] < 6 ? best[1] : -1; }
function fachadaDaCasa(T, P, pts, ca, h, ctx, eu, lado, iFoto) {
  if (!ctx) return;
  const n = Math.max(1, Math.round(ca.n || 1)), terreo = ca.terreo || 'casa', alto = n >= 4;
  const t0 = (terreo === 'posto' || n === 1) ? h : Math.min(h, 3.0 + (TERREO_ALTO.has(terreo) ? 0.8 : 0));
  const seg = ca.parede2 || null, onde2 = seg ? (ca.onde2 || 'terreo') : null;
  let mu = 0, mv = 0; for (const q of pts) { mu += q[0]; mv += q[1]; } mu /= pts.length; mv /= pts.length;
  const R = sorteador(mu, mv), N = pts.length, frentes = new Set();
  const parede = i => { const a = pts[i], b = pts[(i + 1) % N], L = Math.hypot(b[0] - a[0], b[1] - a[1]); return { a, b, L, tx: (b[0] - a[0]) / (L || 1), ty: (b[1] - a[1]) / (L || 1) }; };
  for (let i = 0; i < N; i++) { const { a, b, L, tx, ty } = parede(i); if (L < 2.2) continue;
    if (ctx.naRua((a[0] + b[0]) / 2 + ty * 4, (a[1] + b[1]) / 2 - tx * 4)) frentes.add(i); }
  if (iFoto >= 0) frentes.add(iFoto);
  if (lado != null && lado >= 0 && lado < N) frentes.add(lado);
  const F = ca.fachada && typeof ca.fachada === 'object' ? ca.fachada : null;
  if (onde2 === 'terreo' && t0 < h) for (let i = 0; i < N; i++) { const { a, b, L } = parede(i); if (L < 0.3) continue; quadroDaParede(T, P, a, b, 1).ret(0, L, 0, t0, 0.006, seg); }
  for (let i = 0; i < N; i++) { const { a, b, L, tx, ty } = parede(i); if (L < 1.2) continue;
    const fr = frentes.has(i);
    if (!fr) { if (!alto || L < 3) continue;
      if (ctx.colado((a[0] + b[0]) / 2 + ty * 0.8, (a[1] + b[1]) / 2 - tx * 0.8, eu)) continue; }
    const W = quadroDaParede(T, P, a, b, 1);
    if (F && i === iFoto) {
      /* a parede da foto, peça por peça; o muro dela, se a ficha diz (`muro: null` — sem muro; sem a chave, pelo térreo) */
      if (F.muro !== undefined) { if (F.muro) { const s = F.recuo != null ? +F.recuo : recuoDaParede(ctx, a, b, 1, eu); if (s != null && s >= 0.6) muroDetalhado(T, P, ctx, W, s, F.muro, R, eu); } }
      else if (MURADO.has(terreo)) { const s = recuoDaParede(ctx, a, b, 1, eu); if (s != null && s >= (terreo === 'garagem' ? 4 : 1.2))
        muroDoTerreo(T, P, ctx, W, s, terreo === 'muro' || terreo === 'escola' ? 'alto' : terreo === 'garagem' ? 'garagem' : terreo === 'grade' ? 'grade' : terreo === 'portaria' ? 'gradil' : (R() < 0.5 ? 'alto' : 'grade'), onde2 === 'muro' ? seg : (ca.parede || '#d6d2c6'), onde2 === 'portao' ? seg : null, R, eu); }
      fachadaDetalhada(T, P, W, ca, h, R, seg);
      continue; }
    let murado = false;
    if (fr && MURADO.has(terreo)) { const s = recuoDaParede(ctx, a, b, 1, eu);
      if (s != null && s >= (terreo === 'garagem' ? 4 : 1.2)) {
        const tipo = terreo === 'muro' || terreo === 'escola' ? 'alto' : terreo === 'garagem' ? 'garagem' : terreo === 'grade' ? 'grade' : terreo === 'portaria' ? 'gradil' : (R() < 0.5 ? 'alto' : 'grade');
        muroDoTerreo(T, P, ctx, W, s, tipo, onde2 === 'muro' ? seg : (ca.parede || '#d6d2c6'), onde2 === 'portao' ? seg : null, R, eu); murado = true; } }
    fachadaDaParede(W, ca, h, t0, R, seg, onde2, fr, alto, murado); } }

/* ---- O PRÉDIO DA CASA ----
   `ctx` (da cena): `naRua(u, v)` e `colado(u, v, contorno)`; `ca.lado`: a parede da frente do lote (a da calçada).
   O TELHADO pela `fachada.telhado` (a foto e o satélite):
     cumeeira   'paralela' (à parede da foto: a água cai pra rua) ou 'travessa' (o oitão pra rua); sem ela, a cumeeira vai no
                sentido comprido do contorno
     aguas      1 (a água só, que cai pra frente — `cai: 'fundo'` pra trás), 2 (o padrão) ou 4 (a de quatro águas, sem oitão)
     caimento   graus (o padrão: telha 27°, fibro 10°, metal 7°)
     beiral     metros do telhado além da parede (a parede entra isso: o contorno do mapa é o do telhado visto de cima), com o
                forro embaixo
     chamine    { x: 0 a 1 ao longo da cumeeira, cor, larg, h (o quanto sobe do telhado), lado: 'fundo' (na água de trás) }
     platibanda metros da parede da foto acima do beiral, escondendo o telhado da rua */
export function predioDaCasa(THREE, T, P, pts0, ca, grupo, mat, sombra, ctx) {
  let pts = anel(pts0); if (pts.length < 3) return;
  const N = pts.length; let lado = ca.lado != null ? ca.lado : null;
  if (area2(pts) < 0) { pts = pts.reverse(); if (lado != null) lado = ((N - 2 - lado) % N + N) % N; }
  const h = ca.h, teto = ca.teto || '#8f8d88', F = ca.fachada && typeof ca.fachada === 'object' ? ca.fachada : null, FT = (F && F.telhado) || {};
  /* (o térreo na segunda cor numa casa de um andar só é a casa inteira nela, como no Blender) */
  const um = (ca.terreo === 'posto' || Math.round(ca.n || 1) <= 1) && ca.parede2 && (ca.onde2 || 'terreo') === 'terreo';
  const parede = (um ? ca.parede2 : ca.parede) || '#d6d2c6';
  const iFoto = paredeDaFoto(pts, ca);
  /* o beiral: a parede entra, o telhado fica no contorno */
  const beiral = ca.telhado !== 'laje' && +FT.beiral > 0 ? Math.min(1.2, +FT.beiral) : 0, ptsP = beiral ? (deslocar(pts, -beiral) || pts) : pts;
  const tris = q => THREE.ShapeUtils.triangulateShape(q.map(x => new THREE.Vector2(x[0], x[1])), []).map(t => t.map(i => q[i]));
  /* a parede, do chão à altura */
  const sh = new THREE.Shape(ptsP.map(q => new THREE.Vector2(q[0], q[1]))), g = new THREE.ExtrudeGeometry(sh, { depth: h, bevelEnabled: false }); g.rotateX(-Math.PI / 2);
  grupo.add(sombra(new THREE.Mesh(g, mat(parede, { flatShading: true }))));
  fachadaDaCasa(T, P, ptsP, ca, h, ctx, pts0, lado, iFoto);
  if (beiral && ptsP !== pts) for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N], c = ptsP[(i + 1) % N], d = ptsP[i];
    T.quad(P(a[0], a[1], h), P(b[0], b[1], h), P(c[0], c[1], h), P(d[0], d[1], h), cor(FT.forro, CF.forro)); }
  /* a platibanda da frente: a parede da foto sobe e esconde o telhado */
  if (+FT.platibanda > 0 && iFoto >= 0) { const W = quadroDaParede(T, P, pts[iFoto], pts[(iFoto + 1) % N], 1), pb = +FT.platibanda;
    W.caixa(W.L / 2, -0.15, h, W.L, 0.15, pb, parede, true); W.caixa(W.L / 2, -0.18, h + pb, W.L + 0.04, 0.21, 0.05, misturar(parede, '#ffffff', 0.3)); }
  if (ca.telhado !== 'laje') {
    let r = retanguloJusto(pts);
    if (FT.cumeeira && iFoto >= 0) { const a = pts[iFoto], b = pts[(iFoto + 1) % N], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      r = retanguloNaDirecao(pts, (b[0] - a[0]) / L, (b[1] - a[1]) / L, FT.cumeeira === 'paralela'); }
    const nx = -r.ey, ny = r.ex, s = q => (q[0] - r.cu) * nx + (q[1] - r.cv) * ny, t = q => (q[0] - r.cu) * r.ex + (q[1] - r.cv) * r.ey;
    const graus = +FT.caimento > 0 ? +FT.caimento : (ca.telhado === 'telha' ? 27 : ca.telhado === 'fibro' ? 10 : 7), inc = Math.tan(graus * Math.PI / 180);
    const aguas = +FT.aguas === 1 ? 1 : +FT.aguas === 4 ? 4 : 2, meia = Math.max(r.meia, 0.5);
    const sobe = Math.min((aguas === 1 ? 2 * meia : meia) * inc, aguas === 1 ? 3 : 4);
    /* a água pra frente, no telhado de uma água: o lado da parede da foto (ou o da frente do lote) é o baixo */
    let sFrente = 1; if (aguas === 1) { const i0 = iFoto >= 0 ? iFoto : (lado != null ? lado : -1);
      if (i0 >= 0) { const a = pts[i0], b = pts[(i0 + 1) % N]; sFrente = s([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]) >= 0 ? 1 : -1; } if (FT.cai === 'fundo') sFrente = -sFrente; }
    const z = aguas === 1 ? (q => h + sobe * (1 - (sFrente * s(q) + meia) / (2 * meia)))
      : aguas === 4 ? (q => h + sobe * Math.max(0, Math.min(1 - Math.abs(s(q)) / meia, (r.comp - Math.abs(t(q))) / meia)))
      : (q => h + sobe * Math.max(0, 1 - Math.abs(s(q)) / meia));
    /* os pedaços planos do telhado: a água só; as duas; as quatro (as duas compridas e as duas pontas, pelos espigões) */
    const dd = r.comp - meia, pedacos = aguas === 1 ? [pts] : aguas === 2 ? [cortar(pts, s), cortar(pts, q => -s(q))]
      : [cortar(cortar(cortar(pts, s), q => dd - t(q) + s(q)), q => dd + t(q) + s(q)), cortar(cortar(cortar(pts, q => -s(q)), q => dd - t(q) - s(q)), q => dd + t(q) - s(q)),
         cortar(cortar(pts, q => t(q) - s(q) - dd), q => t(q) + s(q) - dd), cortar(cortar(pts, q => -t(q) - s(q) - dd), q => -t(q) + s(q) - dd)];
    /* (a parede de oitão: só nas paredes do contorno — não nos cortes de dentro, a cumeeira e os espigões) */
    const naBorda = (p, q) => { const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2;
      for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N], dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1e-9, k = Math.max(0, Math.min(1, ((mx - a[0]) * dx + (my - a[1]) * dy) / L2));
        if (Math.hypot(mx - a[0] - dx * k, my - a[1] - dy * k) < 0.02) return true; } return false; };
    for (const m of pedacos) { if (m.length < 3) continue;
      for (const tr of tris(m)) T.tri(P(tr[0][0], tr[0][1], z(tr[0]) + 0.03), P(tr[1][0], tr[1][1], z(tr[1]) + 0.03), P(tr[2][0], tr[2][1], z(tr[2]) + 0.03), teto);
      for (let i = 0; i < m.length; i++) { const a = m[i], b = m[(i + 1) % m.length], za = z(a), zb = z(b);
        if ((za - h < 0.03 && zb - h < 0.03) || !naBorda(a, b)) continue;
        /* (o oitão fica na linha da parede: com beiral, na parede que entrou) */
        let a2 = a, b2 = b; if (beiral && ptsP !== pts) { const k = (() => { for (let j = 0; j < N; j++) { const p0 = pts[j], p1 = pts[(j + 1) % N], dx = p1[0] - p0[0], dy = p1[1] - p0[1], L2 = dx * dx + dy * dy || 1e-9;
              const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, kk = Math.max(0, Math.min(1, ((mx - p0[0]) * dx + (my - p0[1]) * dy) / L2)); if (Math.hypot(mx - p0[0] - dx * kk, my - p0[1] - dy * kk) < 0.02) return j; } return -1; })();
          if (k >= 0) { const Lk = Math.hypot(pts[(k + 1) % N][0] - pts[k][0], pts[(k + 1) % N][1] - pts[k][1]) || 1, ox = -(pts[(k + 1) % N][1] - pts[k][1]) / Lk * beiral, oy = (pts[(k + 1) % N][0] - pts[k][0]) / Lk * beiral; a2 = [a[0] + ox, a[1] + oy]; b2 = [b[0] + ox, b[1] + oy]; } }
        T.quad(P(a2[0], a2[1], h), P(b2[0], b2[1], h), P(b2[0], b2[1], zb), P(a2[0], a2[1], za), parede); } }
    /* a chaminé: na cumeeira, onde a ficha diz */
    /* (a chaminé fica na água da frente — a que a foto mostra —, `lado: 'fundo'` na de trás; `h`: quanto sobe do telhado) */
    if (FT.chamine) { const ch = typeof FT.chamine === 'object' ? FT.chamine : {}, fx = ch.x != null ? +ch.x : 0.3, cl = +ch.larg > 0 ? +ch.larg : 0.6, chh = +ch.h > 0 ? +ch.h : 1.0;
      let sF = 1; if (iFoto >= 0) { const a = pts[iFoto], b = pts[(iFoto + 1) % N]; sF = s([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]) >= 0 ? 1 : -1; } if (ch.lado === 'fundo') sF = -sF;
      const off = aguas === 1 ? 0 : sF * meia * 0.3;
      const cu = r.cu + r.ex * r.comp * (2 * fx - 1) * 0.85 + nx * off, cv = r.cv + r.ey * r.comp * (2 * fx - 1) * 0.85 + ny * off, zb = z([cu, cv]), cc = cor(ch.cor, CF.tijoloAparente);
      const Wc = quadroDaParede(T, P, [cu - r.ex * cl / 2 - nx * cl / 2, cv - r.ey * cl / 2 - ny * cl / 2], [cu + r.ex * cl / 2 - nx * cl / 2, cv + r.ey * cl / 2 - ny * cl / 2], 1);
      Wc.caixa(cl / 2, -cl, zb - 0.6, cl, cl, chh + 0.6, cc, true); Wc.caixa(cl / 2, -cl - 0.06, zb + chh, cl + 0.12, cl + 0.12, 0.08, misturar(cc, '#000000', 0.2), true); }
    return; }
  /* a laje, a platibanda e a caixa d'água */
  for (const tr of tris(pts)) T.tri(P(tr[0][0], tr[0][1], h + 0.02), P(tr[1][0], tr[1][1], h + 0.02), P(tr[2][0], tr[2][1], h + 0.02), teto);
  const PL = 0.9, LB = 0.35, borda = misturar(parede, '#9a968c', 0.25);
  for (let i = 0; i < N; i++) { const a = pts[i], b = pts[(i + 1) % N], L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.05) continue;
    const ix = -(b[1] - a[1]) / L * LB, iy = (b[0] - a[0]) / L * LB, a2 = [a[0] + ix, a[1] + iy], b2 = [b[0] + ix, b[1] + iy];
    T.quad(P(a[0], a[1], h), P(b[0], b[1], h), P(b[0], b[1], h + PL), P(a[0], a[1], h + PL), parede);
    T.quad(P(a[0], a[1], h + PL), P(b[0], b[1], h + PL), P(b2[0], b2[1], h + PL), P(a2[0], a2[1], h + PL), borda);
    T.quad(P(a2[0], a2[1], h + 0.02), P(b2[0], b2[1], h + 0.02), P(b2[0], b2[1], h + PL), P(a2[0], a2[1], h + PL), misturar(parede, '#6f6c66', 0.3)); }
  /* a caixa d'água, no meio do retângulo justo (ou no meio do maior triângulo, se o meio cair fora), alinhada com ele */
  if (ca.n < 2 || FT.caixa === false) return;
  const r = retanguloJusto(pts), nx = -r.ey, ny = r.ex;
  const grande = ca.n >= 4, cw = grande ? 2.2 : 0.8, cd = grande ? 1.6 : 0.8, chh = grande ? 2.6 : 1.3;
  let cu = r.cu, cv = r.cv;
  const dentro = (u, v) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const xi = pts[i][0], yi = pts[i][1], xj = pts[j][0], yj = pts[j][1]; if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) c = !c; } return c; };
  const cantos = (u, v, k) => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => [u + r.ex * cw * k * a + nx * cd * k * b, v + r.ey * cw * k * a + ny * cd * k * b]);
  if (!dentro(cu, cv)) { let mx = 0; for (const tr of tris(pts)) { const A = Math.abs((tr[1][0] - tr[0][0]) * (tr[2][1] - tr[0][1]) - (tr[2][0] - tr[0][0]) * (tr[1][1] - tr[0][1])); if (A > mx) { mx = A; cu = (tr[0][0] + tr[1][0] + tr[2][0]) / 3; cv = (tr[0][1] + tr[1][1] + tr[2][1]) / 3; } } }
  const k = [1, 0.7, 0.5].find(k => cantos(cu, cv, k).every(q => dentro(q[0], q[1]))); if (!k) return;
  const c = cantos(cu, cv, k), y0 = h + 0.02, y1 = h + chh * (k > 0.6 ? 1 : 0.8);
  const corC = grande ? misturar(parede, '#bdbab2', 0.45) : (Math.round(cu * 7 + cv * 3) & 1 ? '#3f6fa8' : '#a9b0b2');
  T.quad(P(c[0][0], c[0][1], y1), P(c[1][0], c[1][1], y1), P(c[2][0], c[2][1], y1), P(c[3][0], c[3][1], y1), grande ? misturar(teto, '#c9c6be', 0.5) : corC);
  for (let i = 0; i < 4; i++) { const a = c[i], b = c[(i + 1) % 4]; T.quad(P(a[0], a[1], y0), P(b[0], b[1], y0), P(b[0], b[1], y1), P(a[0], a[1], y1), corC); } }
