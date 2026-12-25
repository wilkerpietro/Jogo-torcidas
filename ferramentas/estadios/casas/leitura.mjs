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
export function leitor(spec, pl) { const o = pl.o || [0, 0], cam = spec.camera, tem = cam && spec.lido, f = (y, plano) => (y - cam[1]) / (plano - cam[1]);
  const k = (y, plano) => tem ? f(y, plano) : 1, yw = o[1], yf = tem ? spec.lido.fachada || 0 : 0, ym = tem ? spec.lido.muro || 0 : 0;
  const dx = +spec.dx || 0, proj = (x, z, y, plano) => { const kk = k(y, plano); return [tem ? cam[0] + (x - cam[0]) * kk + dx : x, tem ? ALT + (z - ALT) * kk : z]; };
  const s0 = spec.solo ? proj(0, spec.solo, yw, yf)[1] : 0, desc = pl.T ? (pl.T.contorno_da === 'parede' ? 0 : 0) : 0; void desc;
  const alvo = (w, em) => em != null ? em : w && w.volume && w.volume.v ? w.volume.v.y0 != null ? w.volume.v.y0 + o[1] : yw : yw;
  /* O LUGAR DE UMA PEÇA DO JARDIM, DO MURO OU DA CALÇADA, lida no plano do muro (ou no da fachada, com `plano: 'fachada'`):
     `b`      o z lido no pé dela (onde toca o chão): dá a distância — a câmera está a 2,5 m do chão, então a peça que toca o
              chão em z = b está a 2,5 ÷ (2,5 − b) da distância do plano;
     `y`      o y da planta, no lugar do `b`; `topo`: o z lido no alto (a altura sai na escala certa); `lw`: a largura lida.
     Com `lim` (o y da beira de dentro da calçada), a peça que a conta poria na rua fica nele, com o tamanho lido ali (o terreno
     mais baixo que a rua, ou o GPS da foto): na foto e no jogo ela fica do mesmo tamanho. Com `y` e `b` juntos, `b` é o chão dela
     (o terreno mais alto): a altura é a do topo até ele.
     Devolve x, x0, x1 na régua da parede da casa, d (quanto pra rua, + pra fora) e h, w em metros */
  const lugar = (p, yp, lim) => { if (p.cru || !tem) { const h0 = p.topo != null ? p.topo - (p.b || 0) : p.h; return { x: p.x, x0: p.x0, x1: p.x1, d: -(p.y != null ? p.y : yp != null ? yp : -0.4), h: h0, w: p.w, k: 1, z: z => z, alt: z => z - (p.cru ? 0 : p.b || 0) }; }
    const pl0 = p.plano === 'fachada' ? yf : ym; let y = p.y != null ? p.y : p.b != null ? cam[1] + (pl0 - cam[1]) * ALT / Math.max(0.35, ALT - p.b) : yp != null ? yp + o[1] : pl0; const preso = p.y != null || (lim != null && y < lim); if (p.y == null && lim != null) y = Math.max(y, lim);
    const kk = (y - cam[1]) / (pl0 - cam[1]), X = x => x == null ? undefined : cam[0] + (x - cam[0]) * kk + dx - o[0], Z = z => ALT + (z - ALT) * kk, chaoZ = preso && p.b != null ? Z(p.b) : p.solo ? Z(p.solo) : 0;
    return { x: X(p.x), x0: X(p.x0), x1: X(p.x1), d: -(y - o[1]), h: p.topo != null ? Math.max(0.1, Z(p.topo) - chaoZ) : p.h, w: p.lw != null ? p.lw * kk : p.w, k: kk, z: Z, alt: z => Z(z) - chaoZ }; };
  return { ativo: tem, lugar, x: (x, w, em) => proj(x, 0, alvo(w, em), yf)[0] - o[0], z: (z, w, em) => Math.max(0, proj(0, z, alvo(w, em), yf)[1] - s0), w: (v, w, em) => v * k(alvo(w, em), yf),
    /* o mesmo no plano do muro (as leituras de elevacao_muro.jpg) */
    muro: { x: (x, em) => proj(x, 0, em != null ? em : ym, ym)[0] - o[0], z: (z, em) => Math.max(0, proj(0, z, em != null ? em : ym, ym)[1] - (spec.solo_muro != null ? proj(0, spec.solo_muro, em != null ? em : ym, ym)[1] : 0)), w: (v, em) => v * k(em != null ? em : ym, ym), y: ym } }; }
