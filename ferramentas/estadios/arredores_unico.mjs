/* =========================================================
   O FORMATO ÚNICO DOS ARREDORES (29/12/2026)

   O dono: "to com vontade é de remodelar o formato de todas as ruas pra ficar padrão mas aproveitando as casas que o jogo mostra pra gerar uma identificação com o jogador".
   A referência é dele também: "Deixe o mapa da vila Belmiro assim com essa calda oeste sendo o ponto de spawn do visitante, pra você ter uma ideia de como é o padrão que eu quero pros demais".

   A PLANTA-BASE sai da Vila Belmiro, no quadro da ficha: quatro ruas em volta do quarteirão do estádio, a cauda da visitante no noroeste e cinco bocas (a do norte, a do nordeste, a do
   leste, a do sul e a do sudoeste). Do estádio entram só o contorno e os portões. A identidade vem das CASAS DE VERDADE: os blocos de casas já lidos nas fotos (arredores/<id>.casa_a_casa.json)
   vão inteiros, girados, pros lados da planta — `BLOCOS`, na ordem e do lado do estádio que têm na vida real. O que não coube ficou de fora; o lote que sobra leva a casa inventada do padrão.
   Quem não está em UNICOS continua com o mapa dele.
   ========================================================= */
import { arredoresDasMarcas, AJUSTES } from './arredores_marcas.mjs';
import { solidoDe } from './arredores_padrao.mjs';
const r1 = x => Math.round(x * 10) / 10, r2 = x => Math.round(x * 100) / 100;
/* as medidas da Vila Belmiro, em metros: o asfalto, a calçada, do muro do estádio ao meio-fio, a cauda, e o quanto se vê das casas atrás do muro */
export const MEDIDAS = { rua: 11, calcada: 3.8, folga: 7, cauda: 112, casas: 25 };
/* a linha de casas de cada bloco, no quadro do mapa do levantamento, da esquerda pra direita de quem olha as casas */
const CAST_PR = [[279, 205], [274, 176], [269, 146], [266, 130], [262, 104], [259, 86], [256, 70], [253, 44], [249, 20], [243, 2], [239, -16], [234, -32], [224, -56], [222, -72], [208, -98], [198, -113], [184, -135], [172, -146], [157, -164], [143, -182], [116, -213]], CAST_PS = [[154, -163.4], [168, -172], [200, -190.6], [213, -198], [234, -209.6]];
export const UNICOS = {
  /* Castelão. O leste é a Paulino Rocha, do norte pro sul; o que não coube nele dobra a esquina: o começo (o muro pintado) vai pro norte e o fim (o armazém e os sobrados da Pedro Sampaio), pro sul.
     `chegadas`: o índice da marca do dono → o lugar na planta. A casa e a visitante nascem a uns 300 m uma da outra,
     como na Vila, e cada uma perto do portão dela. Com o Ceará em casa os portões trocam de lado: a Cearamor vem do sudoeste, a visitante do sul, e a MOFI e a Aliança da cauda */
  'estadio-castelao': {
    nomes: { norte: 'Rua do Castelão', leste: 'Avenida Deputado Paulino Rocha', sul: 'Rua Doutor Pedro Sampaio', oeste: 'Avenida Alberto Craveiro', boca_n: 'Rua Amâncio Pereira', boca_l: 'Rua Trajano de Morais', boca_s: 'Rua Regina de Fátima' },
    calcada: { piso: 'ladrilho_vermelho', cor: '#9c6a5f' }, avanco: 26,      /* (os pilares e o piso listrado em volta deles) */
    chegadas: { 7: 'sul', 8: 'cauda', 9: 'sudoeste', 10: 'cauda', 11: 'cauda', 12: 'norte', 13: 'nordeste' },
    blocos: [
      { linha: CAST_PR, de: 0, ate: 40, lado: 'norte_l' },
      { linha: CAST_PR, de: 118, ate: 163, lado: 'leste_n' }, { linha: CAST_PR, de: 183, ate: 268, lado: 'leste_n' },
      { linha: CAST_PR, de: 283, ate: 317, lado: 'leste_s' }, { linha: CAST_PR, de: 330, ate: 399, lado: 'leste_s' },
      { linha: CAST_PS, de: 35, ate: 88, lado: 'sul_l', recuo: -4 }] }
};
const L = P => P.slice(1).reduce((s, p, i) => s + Math.hypot(p[0] - P[i][0], p[1] - P[i][1]), 0);
const em = (P, s) => { let a = 0; for (let i = 1; i < P.length; i++) { const p = P[i - 1], q = P[i], d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (s <= a + d || i === P.length - 1) { const t = (s - a) / d; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; } a += d; } };
const naLinha = (P, u, v) => { let a = 0, m = null; for (let i = 1; i < P.length; i++) { const p = P[i - 1], q = P[i], d = Math.hypot(q[0] - p[0], q[1] - p[1]), tx = (q[0] - p[0]) / d, ty = (q[1] - p[1]) / d, x = u - p[0], y = v - p[1], s = x * tx + y * ty, c = Math.max(0, Math.min(d, s)), k = Math.hypot(x - tx * c, y - ty * c); if (!m || k < m.k - 1e-6) m = { k, s: a + s, y: -x * ty + y * tx }; a += d; } return m; };
/* o canto redondo: cada quina vira um arco de raio `r` */
const redondo = (P, r, fecha) => { const n = P.length, o = []; for (let i = 0; i < n; i++) { const p = P[i], a = P[(i + n - 1) % n], b = P[(i + 1) % n]; if (!fecha && (!i || i === n - 1)) { o.push(p); continue; } const A = [a[0] - p[0], a[1] - p[1]], B = [b[0] - p[0], b[1] - p[1]], la = Math.hypot(...A), lb = Math.hypot(...B), k = Math.min(r, la / 2, lb / 2); for (let j = 0; j <= 6; j++) { const t = j / 6, q = [p[0] + A[0] / la * k, p[1] + A[1] / la * k], z = [p[0] + B[0] / lb * k, p[1] + B[1] / lb * k]; o.push([r2((1 - t) ** 2 * q[0] + 2 * t * (1 - t) * p[0] + t * t * z[0]), r2((1 - t) ** 2 * q[1] + 2 * t * (1 - t) * p[1] + t * t * z[1])]); } } return o; };
/* a paralela a `d` metros, pra esquerda de quem anda */
const paralela = (P, d, fecha) => P.map((p, i) => { const n = P.length, a = P[(i + n - 1) % n], b = P[(i + 1) % n], N = (q, r) => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1; return [-(r[1] - q[1]) / l, (r[0] - q[0]) / l]; }; const n0 = !fecha && !i ? N(p, b) : N(a, p), n1 = !fecha && i === n - 1 ? n0 : N(p, b), k = 1 + n0[0] * n1[0] + n0[1] * n1[1]; return [p[0] + (n0[0] + n1[0]) * d / k, p[1] + (n0[1] + n1[1]) * d / k]; });

/* A PLANTA: do contorno do estádio, as ruas, as calçadas, o limite e os lados onde as casas ficam */
export function plantaUnica(id, solido, avanco = 0) {
  const U = UNICOS[id], M = Object.assign({}, MEDIDAS, U.medidas || {}), R = M.rua, C = M.calcada, us = solido.map(p => p[0]), vs = solido.map(p => p[1]), N = Object.assign({ norte: 'Rua do Estádio', leste: 'Rua da Torcida', sul: 'Rua de Baixo', oeste: 'Rua da Frente', boca_n: 'Travessa do Norte', boca_l: 'Travessa do Leste', boca_s: 'Travessa do Sul' }, U.nomes || {});
  const fo = M.folga + avanco, x0 = r1(Math.min(...us) - fo), x1 = r1(Math.max(...us) + fo), y0 = r1(Math.min(...vs) - fo), y1 = r1(Math.max(...vs) + fo), X0 = x0 - R, X1 = x1 + R, Y0 = y0 - R, Y1 = y1 + R, sai = C + M.casas, fora = sai + 14;
  const bn = r1(x0 + (x1 - x0) * .62), bl = r1(y0 + (y1 - y0) * .4), bs = r1(x0 + (x1 - x0) * .48), h = R / 2;
  const eixo = (nome, pts) => ({ nome, larg: R, pts: pts.map(p => p.map(r1)) });
  const ruas = [eixo(N.norte, [[X0 - M.cauda - 14, Y1 - h], [X1 + fora, Y1 - h]]), eixo(N.sul, [[x0 - h, y0 - h], [x1 + h, y0 - h]]), eixo(N.leste, [[x1 + h, Y1 - h], [x1 + h, y0 - h]]), eixo(N.oeste, [[x0 - h, Y1 - h], [x0 - h, Y0 - fora]]),
    eixo(N.boca_n, [[bn, Y1 - h], [bn, Y1 + fora]]), eixo(N.boca_l, [[x1 + h, bl], [X1 + fora, bl]]), eixo(N.boca_s, [[bs, y0 - h], [bs, Y0 - fora]])];
  /* os quarteirões de fora, cada um pela beira dele, com a rua à direita de quem anda (as casas à esquerda) */
  const beiras = {
    no: [[X0 - M.cauda - 14, Y1], [bn - h, Y1], [bn - h, Y1 + fora]], ne: [[bn + h, Y1 + fora], [bn + h, Y1], [X1 + fora, Y1]],
    le: [[X1 + fora, y1], [X1, y1], [X1, bl + h], [X1 + fora, bl + h]], se: [[X1 + fora, bl - h], [X1, bl - h], [X1, Y0], [bs + h, Y0], [bs + h, Y0 - fora]],
    so: [[bs - h, Y0 - fora], [bs - h, Y0], [x0, Y0], [x0, Y0 - fora]], oe: [[X0, Y0 - fora], [X0, y1], [X0 - M.cauda - 14, y1]] };
  const T = [Object.assign({ piso: 'cimento_velho', cor: '#b3aea2', mato: .2 }, U.calcada_fora || {})], calcadas = Object.entries(beiras).map(([k, P]) => ({ nome: 'O quarteirão ' + k, fio: redondo(P, 4), muro: redondo(paralela(P, C), 1), trechos: T }));
  const I = [[x0, y0], [x0, y1], [x1, y1], [x1, y0]]; /* (o quarteirão do estádio: a rua à esquerda) */
  const roda = redondo(I, 9, true), k0 = roda.length >> 3; calcadas.push({ nome: 'A calçada do estádio', fio: [...roda, roda[0]], muro: (q => [...q, q[0]])(redondo(paralela(I, -C, true), 6, true)), trechos: [Object.assign({ mato: .1 }, U.calcada || { piso: 'cimento', cor: '#b3aea2' })], fundo: 0 });
  /* os lados, no pé dos muros: da esquerda pra direita de quem está na rua olhando as casas */
  const lados = { cauda_n: [[X0 - M.cauda, Y1 + C], [X0, Y1 + C]], norte_o: [[X0, Y1 + C], [bn - h - C, Y1 + C]], norte_l: [[bn + h + C, Y1 + C], [X1 + sai, Y1 + C]], leste_n: [[X1 + C, y1 - C], [X1 + C, bl + h + C]], leste_s: [[X1 + C, bl - h - C], [X1 + C, Y0 - C]],
    sul_l: [[X1, Y0 - C], [bs + h + C, Y0 - C]], sul_o: [[bs - h - C, Y0 - C], [x0 + C, Y0 - C]], oeste: [[X0 - C, Y0 - sai], [X0 - C, y1 - C]], cauda_s: [[X0 - C, y1 - C], [X0 - M.cauda, y1 - C]] };
  /* (onde nasce o primeiro bonde e pra que lado ficam os outros: 13 m mais perto do estádio cada um) */
  const chegadas = { cauda: [X0 - M.cauda + 16, Y1 - h, 1, 0], norte: [bn, Y1 + sai - 13, 0, -1], nordeste: [X1 + sai - 13, Y1 - h, -1, 0], leste: [X1 + sai - 13, bl, -1, 0], sul: [bs, Y0 - sai + 13, 0, 1], sudoeste: [x0 - h, Y0 - sai + 13, 0, 1] };
  const limite = [[X0 - M.cauda, y1 - C - M.casas], [X0 - M.cauda, Y1 + sai], [X1 + sai, Y1 + sai], [X1 + sai, Y0 - sai], [X0 - sai, Y0 - sai], [X0 - sai, y1 - C - M.casas]].map(p => p.map(r1));
  /* o chão pintado e os postes: a tracejada no meio, as faixas nas quinas, um poste a cada 30 m com a fiação */
  const pintura = [], itens = [], fios = []; for (const r of ruas) pintura.push({ t: 'tracejada_amarela', pts: r.pts, w: .12, traco: 2, vao: 4 });
  const faixa = (a, b) => pintura.push({ t: 'faixa_pedestre', de: a.map(r1), ate: b.map(r1), n: 9, larg: 3.4, w: .42, barra: [Math.abs(a[0] - b[0]) > .1 ? 0 : 1, Math.abs(a[0] - b[0]) > .1 ? 1 : 0] });
  for (const u of [x0 + 12, x1 - 12]) { faixa([u, y1 + .5], [u, Y1 - .5]); faixa([u, y0 - .5], [u, Y0 + .5]); } for (const v of [y0 + 12, y1 - 12]) { faixa([x0 - .5, v], [X0 + .5, v]); faixa([x1 + .5, v], [X1 - .5, v]); }
  for (const [a, b] of [[[X0 - M.cauda + 4, Y1 + .8], [bn - h - 5, Y1 + .8]], [[X1 + .8, y1 - 6], [X1 + .8, bl + h + 5]], [[X1 + .8, bl - h - 5], [X1 + .8, Y0 + 2]], [[bs - h - 5, Y0 - .8], [x0 + 5, Y0 - .8]]]) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(d / 30)), q = []; for (let i = 0; i <= n; i++) { const p = [r2(a[0] + (b[0] - a[0]) * i / n), r2(a[1] + (b[1] - a[1]) * i / n)]; q.push(p); itens.push({ t: i % 4 === 2 ? 'poste_trafo' : i % 2 ? 'poste_luz' : 'poste', u: p[0], v: p[1], pe: false }); } fios.push({ pts: q, telefone: 4 }); }
  const chao = { sobre: 'A planta-base do formato único (arredores_unico.mjs)', cor_quintal: '#a39c8c', ruas: Object.fromEntries(ruas.map(r => [r.nome, [{ eixo: r.pts, larg: R }]])), calcadas, canteiros: [], remendos: [], pintura, itens, fios };
  /* O FUNDO: uma segunda fileira, simples, atrás do que se vê (o terreno do posto e o quintal vazio davam no nada, da rua). Fica fora do limite: ninguém chega nela */
  const fundo = []; { let h0 = 7; for (const ch of id) h0 = (h0 * 31 + ch.charCodeAt(0)) >>> 0; const R_ = () => { h0 = (Math.imul(h0, 1664525) + 1013904223) >>> 0; return h0 / 4294967296; }, livre = q => !ruas.some(r => r.pts.some((p, i) => { if (!i) return false; const a = r.pts[i - 1], d = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, t = Math.max(0, Math.min(1, ((q[0] - a[0]) * (p[0] - a[0]) + (q[1] - a[1]) * (p[1] - a[1])) / (d * d))); return Math.hypot(q[0] - a[0] - (p[0] - a[0]) * t, q[1] - a[1] - (p[1] - a[1]) * t) < R / 2 + C; }));
    const f0 = M.casas + 3, w0 = X0 - M.cauda - 10, voltas = [[[w0, Y1 + C + f0], [X1 + C + f0, Y1 + C + f0]], [[X1 + C + f0, Y1 + C + f0], [X1 + C + f0, Y0 - C - f0]], [[X1 + C + f0, Y0 - C - f0], [X0 - C - f0, Y0 - C - f0]], [[X0 - C - f0, Y0 - C - f0], [X0 - C - f0, y1 - C - f0]], [[X0 - C - f0 - 2, y1 - C - f0], [w0, y1 - C - f0]]];
    for (const [a, b] of voltas) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / d, ty = (b[1] - a[1]) / d, nx = -ty, ny = tx; for (let k = 2; k < d - 6;) { const w = 9 + R_() * 7, q = 10 + R_() * 6, y = R_() * 4, n = R_(), alto = n < .5 ? 1 : n < .9 ? 2 : 3 + Math.floor(R_() * 4); const pol = [[k, y], [k + w, y], [k + w, y + q], [k, y + q]].map(([x, z]) => [r1(a[0] + tx * x + nx * z), r1(a[1] + ty * x + ny * z)]); if (pol.every(livre)) fundo.push({ nome: '', tipo: alto > 2 ? 'apartments' : 'house', andares: alto, pts: [...pol, pol[0]] }); k += w + 1 + R_() * 4; } } }
  return { M, fundo, ruas, chao, lados, chegadas, limite, dentro: I, roda, quadro: { u0: r1(X0 - M.cauda - 10), u1: r1(X1 + sai + 10), v0: r1(Y0 - sai - 10), v1: r1(Y1 + sai + 10) } };
}

/* AS CASAS DE VERDADE NOS LOTES: cada bloco anda inteiro (gira e desloca), a parede da frente no pé do muro da planta. As fichas não mudam: só `frente`, `contorno` e `desvio` */
export function casasNaPlanta(id, casas, PL) {
  const U = UNICOS[id], out = {}, usado = {}, sobras = []; let n = 0;
  /* (na vida real a quina é aberta de outro jeito: o muro que vira a esquina, ou a parede, que cairia na rua ou na calçada da planta não vai) */
  const naVia = q => PL.ruas.some(r => r.pts.some((p, i) => { if (!i) return false; const a = r.pts[i - 1], d = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1, t = Math.max(0, Math.min(1, ((q[0] - a[0]) * (p[0] - a[0]) + (q[1] - a[1]) * (p[1] - a[1])) / (d * d))); return Math.hypot(q[0] - a[0] - (p[0] - a[0]) * t, q[1] - a[1] - (p[1] - a[1]) * t) < r.larg / 2 + PL.M.calcada - 1.6; }));
  /* um bloco com o começo em `ini` metros do lado */
  const poe = (b, lado, ini) => { const A = em(b.linha, b.de), B = em(b.linha, b.ate), P = em(lado, ini), Q = em(lado, ini + 1), g = Math.atan2(Q[1] - P[1], Q[0] - P[0]) - Math.atan2(B[1] - A[1], B[0] - A[0]), c = Math.cos(g), s = Math.sin(g), T = q => [r2(P[0] + (q[0] - A[0]) * c - (q[1] - A[1]) * s), r2(P[1] + (q[0] - A[0]) * s + (q[1] - A[1]) * c)], r = {}; let casa = 0, tudo = 0;
    for (const [k, f] of Object.entries(casas)) { if (f.fora || !f.frente) continue; const m = [(f.frente[0][0] + f.frente[1][0]) / 2, (f.frente[0][1] + f.frente[1][1]) / 2], q = naLinha(b.linha, m[0], m[1]); if (q.s < b.de - .5 || q.s > b.ate + .5 || q.y < (b.recuo || -1.8) || q.y > (b.fundo || 26) || q.k > (b.fundo || 26) + 3) continue;
      const vazio = (f.formato || {}).vazio, z = Object.assign({}, f, { frente: f.frente.map(T) }); if (f.contorno) z.contorno = f.contorno.map(T); if (f.desvio) z.desvio = [f.desvio[0] * c - f.desvio[1] * s, f.desvio[0] * s + f.desvio[1] * c]; delete z.linha_uv; tudo += vazio ? 0 : 1;
      const [fa, fb] = z.frente, pts = [0, .25, .5, .75, 1].map(t => [fa[0] + (fb[0] - fa[0]) * t, fa[1] + (fb[1] - fa[1]) * t]).concat(vazio ? [] : z.contorno || []); if (pts.some(naVia)) continue; r[k] = z; casa += vazio ? .1 : 1; }
    return { r, casa, tudo }; };
  for (const b of U.blocos) { const lado = PL.lados[b.lado], tam = b.ate - b.de, i0 = usado[b.lado] == null ? 1 : usado[b.lado] + 2.5, livre = Math.max(0, L(lado) - i0 - tam); let m = null;
    /* (desliza até uns 12 m, atrás do lugar em que mais casa cabe sem invadir a esquina) */
    for (let d = 0; d <= Math.min(12, livre); d += 1) { const q = poe(b, lado, i0 + d); if (!m || q.casa > m.casa + 1e-6) m = Object.assign(q, { ini: i0 + d }); }
    usado[b.lado] = m.ini + tam; if (i0 + tam > L(lado) + 1.5) sobras.push(b.lado + ' ' + b.de + '–' + b.ate + ': passa ' + r1(i0 + tam - L(lado)) + ' m'); Object.assign(out, m.r); n += Object.keys(m.r).length; }
  return { casas: out, n, sobras };
}
/* (o que a ficha punha em volta do estádio, no lugar de verdade, não vai: a volta agora é a da planta) */
export const soDentro = (l, ar) => (l || []).filter(b => { if (b.u == null) return true; const [a, , c] = ar.unico.dentro; return b.u > a[0] && b.u < c[0] && b.v > a[1] && b.v < c[1]; });
/* o quarteirão do estádio e os portões na planta (pro dia de jogo se espalhar nele) */
export const entradasUnicas = (fE, ar) => Object.assign({}, fE, { blocos: soDentro(fE.blocos, ar), telhados: soDentro(fE.telhados, ar), entradas: { rumo: fE.norte, pontos: ar.portoes.map(g => ({ k: 'entrada', de: ar.bondes.visitante1 && ar.bondes.visitante1.portao === g.n ? 'visitante' : 'casa', u: g.u - g.dir[0] * 3, v: g.v - g.dir[1] * 3 })) } });
export const quarteiraoUnico = (Q, PL) => Q && Object.assign({}, Q, { contorno: PL.roda, guia: [[...PL.roda, PL.roda[0]]] });

/* os arredores da ficha no formato único: os portões são os das marcas do dono, encostados no estádio; as chegadas, as da planta */
export function arredoresUnicos(f, M) {
  const id = f.id, U = UNICOS[id], aj = Object.assign({}, f.ajusteArredores || {}, AJUSTES[id] || {}), solido = aj.solido || solidoDe(f, true), pil = f.fachada && f.fachada.pilares ? (f.fachada.pilares.pe || 9) + 3 : 0, PL = plantaUnica(id, solido, U.avanco == null ? pil : U.avanco), [mu, mv] = aj.meioDoCampo || [0, 0], g = ((f.norte - M.rumo) % 360 + 360) % 360 * Math.PI / 180, c = Math.cos(g), s = Math.sin(g);
  /* (em linha reta da marca pro meio do campo, como no mapa de verdade: o portão cai no mesmo rumo, e o setor da arquibancada atrás dele não muda) */
  const encosta = (u, v) => { const l = Math.hypot(u, v) || 1, du = u / l, dv = v / l; let k = 0; for (let i = 0; i < solido.length; i++) { const a = solido[i], b = solido[(i + 1) % solido.length], ex = b[0] - a[0], ey = b[1] - a[1], D = du * ey - dv * ex; if (Math.abs(D) < 1e-9) continue; const t = (a[0] * ey - a[1] * ex) / D, w = (a[0] * dv - a[1] * du) / D; if (t > k && w >= 0 && w <= 1) k = t; } return [r1(du * (k + 3.5)), r1(dv * (k + 3.5))]; };
  const pontos = M.pontos.map((p, i) => { if (p.k === 'entrada') { const x = p.u - mu, y = p.v - mv, [u, v] = encosta(x * c - y * s, x * s + y * c); return Object.assign({}, p, { u, v }); } const q = PL.chegadas[(U.chegadas || {})[i] || (p.de === 'visitante' ? 'cauda' : 'leste')]; return Object.assign({}, p, { u: q[0], v: q[1] }); });
  const Q = PL.quadro, mapa = { fonte: 'planta-base', norte: f.norte, meia: [Math.max(-Q.u0, Q.u1), Math.max(-Q.v0, Q.v1)], ruas: PL.ruas.map(r => ({ nome: r.nome, tipo: 'residential', larg: r.larg, pts: r.pts })), trilhos: [], predios: PL.fundo, areas: [] };
  const ar = arredoresDasMarcas(f, mapa, { nome: f.nome, rumo: f.norte, pontos, corte: [[Q.u0, Q.v0], [Q.u0, Q.v1], [Q.u1, Q.v1], [Q.u1, Q.v0]] }, { quadro: Q, limite: PL.limite, calcadao: 5, pisos: [{ pts: PL.dentro, cor: '#b3ada0' }], portaoNaParede: true, ...(aj.unir ? { unir: aj.unir } : {}), ...(aj.sel ? { sel: aj.sel } : {}), ...(aj.variantes ? { variantes: aj.variantes } : {}), ...(aj.solido ? { solido: aj.solido } : {}), ...(aj.soFora ? { soFora: true } : {}) });
  /* (o bonde sem chegada própria nascia 15 m atrás do outro, já fora do mapa: aqui os da mesma boca ficam em fila, pra dentro) */
  for (const B of [ar.bondes, ...Object.values(ar.variantes || {}).map(v => v.bondes)]) { const fila = {}; for (const k of ['mandante1', 'mandante2', 'mandante3', 'visitante1', 'visitante2', 'visitante3']) { const b = B[k]; if (!b) continue; let q = null; for (const c of Object.values(PL.chegadas)) { const d = Math.hypot(c[0] - b.de[0], c[1] - b.de[1]); if (!q || d < q.d) q = { d, c }; } const n = fila[q.c] || 0; fila[q.c] = n + 1; b.de = [r1(q.c[0] + q.c[2] * 13 * n), r1(q.c[1] + q.c[3] * 13 * n)]; } }
  ar.unico = PL; ar.chao = PL.chao; return ar;
}
