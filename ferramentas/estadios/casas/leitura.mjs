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
  return { ativo: tem, x: (x, w, em) => proj(x, 0, alvo(w, em), yf)[0] - o[0], z: (z, w, em) => Math.max(0, proj(0, z, alvo(w, em), yf)[1] - s0), w: (v, w, em) => v * k(alvo(w, em), yf),
    /* o mesmo no plano do muro (as leituras de elevacao_muro.jpg) */
    muro: { x: (x, em) => proj(x, 0, em != null ? em : ym, ym)[0] - o[0], z: (z, em) => Math.max(0, proj(0, z, em != null ? em : ym, ym)[1] - (spec.solo_muro != null ? proj(0, spec.solo_muro, em != null ? em : ym, ym)[1] : 0)), w: (v, em) => v * k(em != null ? em : ym, ym), y: ym } }; }
