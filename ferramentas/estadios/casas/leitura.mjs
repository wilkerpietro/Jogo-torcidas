/* =========================================================
   A LEITURA DA FACHADA — do que se lê na elevação retificada (casas_fotos.py, prancha_a.jpg) pro lugar na parede

   A elevação é uma foto posta no plano `lido.fachada` (y = 0 da régua da planta): o que está na parede de verdade, um pouco mais
   pra trás ou mais pra frente, sai na escala errada — a peça lida em (x, z) está na linha que sai da câmera (`camera`: [x, y]
   na planta, 2,5 m de altura) e passa por lá. `leitor` anda por essa linha até o plano da peça: a parede da frente (o zero da
   planta da casa, `pl.o`), o muro (`lido.muro`), ou o que a peça disser (`em`: o y da planta).
   `dx`: o quanto a foto está deslocada da planta (o GPS do carro erra até uns 4 m): o canto da parede lido na elevação menos o
   medido no satélite; anda tudo o que se lê e a câmera da comparação junto.
   `solo`: a altura do pé da casa na foto (o terreno mais alto que a rua): a cena é plana, a casa desce isso.
   ========================================================= */
const ALT = 2.5;                                                        /* (a câmera do Street View) */
/* O DESVIO E A LINHA DO MURO (25/12/2026): `spec.desvio_planta` [dx, dy], o quanto a câmera de verdade está longe de onde o Google
   disse, na planta da casa (casas_fotos.py alinhar): a leitura foi feita com a câmera errada, mas a DIREÇÃO de cada peça na
   foto está certa; então a câmera e o plano da régua andam juntos, e a peça sai no lugar certo. `spec.linha`, [[[x, y], ...], ...]:
   as linhas de dentro das calçadas (o pé dos muros, chao.mjs) na planta: o muro, o portão e o que se prende neles vão onde
   o raio da foto encontra essa linha. */
export function leitor(spec, pl) { const o = pl.o || [0, 0], c0 = spec.camera, tem = c0 && spec.lido, dv = spec.desvio_planta || [+spec.dx || 0, 0], cam = tem ? [c0[0] + dv[0], c0[1] + dv[1]] : [0, -8], yw = o[1], yf = tem ? (spec.lido.fachada || 0) + dv[1] : 0, ym = tem ? (spec.lido.muro || 0) + dv[1] : 0;
  const k = (y, plano) => tem ? (y - cam[1]) / (plano - cam[1]) : 1, proj = (x, z, y, plano) => { const kk = k(y, plano); return [tem ? cam[0] + (x - c0[0]) * kk : x, tem ? ALT + (z - ALT) * kk : z]; };
  const s0 = spec.solo ? proj(0, spec.solo, yw, yf)[1] : 0, alvo = (w, em) => em != null ? em : w && w.volume && w.volume.v ? w.volume.v.y0 != null ? w.volume.v.y0 + o[1] : yw : yw;
  /* o raio da foto pelo x lido, até a linha do muro: o ponto, o k (a escala) e o rumo da linha ali */
  const linhas = (spec.linha || []).filter(l => l.length > 1), raio = (x, plano) => { const dx = x - c0[0], dy = plano - cam[1]; let m = null; for (let li = 0; li < linhas.length; li++) for (let i = 0; i < linhas[li].length - 1; i++) { const a = linhas[li][i], b = linhas[li][i + 1], ex = b[0] - a[0], ey = b[1] - a[1], det = dx * ey - dy * ex; if (Math.abs(det) < 1e-9) continue; const t = ((a[0] - cam[0]) * ey - (a[1] - cam[1]) * ex) / det, u = ((a[0] - cam[0]) * dy - (a[1] - cam[1]) * dx) / det; if (t > 0.05 && u >= -0.001 && u <= 1.001 && (!m || t < m.k)) m = { k: t, x: cam[0] + dx * t, y: cam[1] + dy * t, li, i, u }; } return m; };
  /* O LUGAR DE UMA PEÇA DO JARDIM, DO MURO OU DA CALÇADA, lida no plano do muro (ou no da fachada, com `plano: 'fachada'`):
     `b`      o z lido no pé dela (onde toca o chão): dá a distância — a câmera está a 2,5 m do chão, então a peça que toca o
              chão em z = b está a 2,5 ÷ (2,5 − b) da distância do plano;
     `y`      o y da planta, no lugar do `b`; `topo`: o z lido no alto (a altura sai na escala certa); `lw`: a largura lida.
     Com `lim` (o y da beira de dentro da calçada), a peça que a conta poria na rua fica nele, com o tamanho lido ali (o terreno
     mais baixo que a rua): na foto e no jogo ela fica do mesmo tamanho. Com `y` e `b` juntos, `b` é o chão dela (o terreno mais
     alto): a altura é a do topo até ele. Com `naLinha`, a peça vai na linha do muro (e `y` só vale se estiver a mais de 1,2 m
     dela: o muro recuado).
     Devolve x, x0, x1 na régua da parede da casa, d (quanto pra rua, + pra fora), h e w em metros; na linha, também `cam`: os
     pontos [x, y] por onde a peça passa */
  /* A CASA NA RÉGUA DIRETA (`regua: true` na ficha, sem `camera`): tudo o que se lê na `faixa` (casas_fotos.py) já está em metros de
     verdade — x da ponta esquerda da `frente`, y pro fundo (0 = o pé do muro), z do chão —, e nada passa por foto.
     `regua: true`: a peça medida direto na régua da planta (x e y da prancha, do mosaico ou da faixa do horizonte; a altura de
     verdade), sem passar pela foto; `cru: true`: o mesmo, contando do canto da frente da casa */
  const lugar = (p, yp, lim, naLinha) => { if (p.regua || (spec.regua && !p.cru)) { const X = x => x == null ? undefined : x - o[0]; return { x: X(p.x), x0: X(p.x0), x1: X(p.x1), d: -((p.y != null ? p.y : -0.4) - o[1]), h: p.topo != null ? p.topo - (p.b || 0) : p.h, w: p.w, k: 1, z: z => z, alt: z => z - (p.b || 0) }; }
    if (p.cru || !tem) { const h0 = p.topo != null ? p.topo - (p.b || 0) : p.h; return { x: p.x, x0: p.x0, x1: p.x1, d: -(p.y != null ? p.y : yp != null ? yp : -0.4), h: h0, w: p.w, k: 1, z: z => z, alt: z => z - (p.cru ? 0 : p.b || 0) }; }
    const pl0 = p.plano === 'fachada' ? yf : ym;
    if (naLinha && linhas.length) { const xs = p.x0 != null && p.x1 != null ? [Math.min(p.x0, p.x1), Math.max(p.x0, p.x1)] : [p.x != null ? p.x : p.x0], r = xs.map(x => raio(x, pl0)); if (r.every(Boolean) && (p.y == null || Math.abs(p.y + dv[1] - (r[0].y + r[r.length - 1].y) / 2) < 1.2)) { const kk = (r[0].k + r[r.length - 1].k) / 2, Z = z => ALT + (z - ALT) * kk, chaoZ = Math.max(0, p.b != null ? Z(p.b) : p.solo ? Z(p.solo) : 0), cm = [[r[0].x, r[0].y]]; if (r.length > 1) { if (r[0].li === r[1].li && r[0].i !== r[1].i) { const l = linhas[r[0].li], s = r[1].i > r[0].i ? 1 : -1; for (let i = s > 0 ? r[0].i + 1 : r[0].i; s > 0 ? i <= r[1].i : i > r[1].i; i += s) cm.push(l[i].slice()); } cm.push([r[1].x, r[1].y]); }
        const lin = linhas[r[0].li], a = lin[r[0].i], b = lin[r[0].i + 1]; return { naLinha: true, cam: cm.map(q => [q[0] - o[0], q[1] - o[1]]), rumo: [b[0] - a[0], b[1] - a[1]], x: r[0].x - o[0], x0: r[0].x - o[0], x1: r[r.length - 1].x - o[0], d: -(r[0].y - o[1]), h: p.topo != null ? Math.max(0.1, Z(p.topo) - chaoZ) : p.h, w: p.lw != null ? p.lw * kk : p.w, k: kk, z: Z, alt: z => Z(z) - chaoZ, em: x => { const q = raio(x, pl0); return q ? [q.x - o[0], q.y - o[1]] : null; } }; } }
    let y = p.y != null ? p.y : p.b != null ? cam[1] + (pl0 - cam[1]) * ALT / Math.max(0.35, ALT - p.b) : yp != null ? yp + o[1] : pl0; const preso = p.y != null || (lim != null && y < lim); if (p.y == null && lim != null) y = Math.max(y, lim); if (p.y == null && p.b != null && !p.fundo) y = Math.min(y, Math.max(yw - 0.35, ym));
    const kk = (y - cam[1]) / (pl0 - cam[1]), X = x => x == null ? undefined : cam[0] + (x - c0[0]) * kk - o[0], Z = z => ALT + (z - ALT) * kk, chaoZ = preso && p.b != null ? Z(p.b) : p.solo ? Z(p.solo) : 0;
    return { x: X(p.x), x0: X(p.x0), x1: X(p.x1), d: -(y - o[1]), h: p.topo != null ? Math.max(0.1, Z(p.topo) - chaoZ) : p.h, w: p.lw != null ? p.lw * kk : p.w, k: kk, z: Z, alt: z => Z(z) - chaoZ }; };
  /* (a beira de dentro da calçada em frente, na planta: pra o que não pode ir pra rua) */
  const limite = linhas.length && tem ? (() => { const r = raio(c0[0] + (yf - cam[1]) * 0, ym) || raio(c0[0] + 2, ym) || raio(c0[0] - 2, ym); return r ? r.y : null; })() : null;
  return { ativo: tem, lugar, limite, ym, x: (x, w, em) => proj(x, 0, alvo(w, em), yf)[0] - o[0], z: (z, w, em) => Math.max(0, proj(0, z, alvo(w, em), yf)[1] - s0), w: (v, w, em) => v * k(alvo(w, em), yf),
    /* o mesmo no plano do muro (as leituras de elevacao_muro.jpg) */
    muro: { x: (x, em) => proj(x, 0, em != null ? em : ym, ym)[0] - o[0], z: (z, em) => Math.max(0, proj(0, z, em != null ? em : ym, ym)[1] - (spec.solo_muro != null ? proj(0, spec.solo_muro, em != null ? em : ym, ym)[1] : 0)), w: (v, em) => v * k(em != null ? em : ym, ym), y: ym } }; }
