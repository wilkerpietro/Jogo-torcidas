/* =========================================================
   A PAREDE DA TORCIDA (dono, 23/12/2026: "As paredes também ficam com a
   cor primária da torcida e podem ter variação de desenho na parede igual
   construímos as camisas")

   O bar do Blender traz as paredes em dois materiais, `parede_fora` e
   `parede_dentro`. A folha de cada um tem 12,8 m de comprido (e repete)
   por 3,25 m de alto, o pé-direito. O fundo é a cor da torcida
   (`coresDaCasa`). O desenho
   sai da camisa: por fora, o modelo que a torcida veste (camisas_org.js);
   por dentro, o de outra peça da coleção dela. Muito modelo de camisa é só
   letra e brasão, que na parede não vira estampa: a tabela DESENHO diz o
   que cada um vira.
   A metade de baixo é mais apagada, que é onde o boneco aparece na frente.
   ========================================================= */
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

const LARG = 12.8, ALTO = 3.25, PX = 100;
const DESENHO = {
  faixas: 'faixas', trio: 'faixas', dupla: 'faixas', peito: 'faixas', trilho: 'faixas', retro: 'faixas', lema: 'faixas', fita: 'fita', letreiro: 'fita', faixa: 'fita', sede: 'fita',
  verticais: 'verticais', coluna: 'verticais', mastro: 'verticais', numero: 'verticais', listrada: 'listrada',
  tarja: 'tarja', sigla: 'tarja', placa: 'tarja', uniao: 'tarja', correntes: 'tarja',
  pala: 'pala', bloco: 'pala', raglan: 'pala', beisebol: 'pala', fachada: 'pala', polo: 'pala', louros: 'pala', ano: 'pala',
  camuflada: 'camuflada', arame: 'camuflada', patrulha: 'camuflada', ninja: 'camuflada',
  salpicada: 'salpicada', pichado: 'salpicada', tribo: 'salpicada', comando: 'salpicada',
  azulejo: 'azulejo', medalha: 'azulejo', emblema: 'azulejo', brasao: 'azulejo', centro: 'azulejo', patch: 'azulejo',
  cruz: 'cruz', mascotes: 'mascote', marca: 'mascote', arco: 'mascote'
};
/* (a cor pura do escudo estoura ou vira buraco na parede: como na `tintaDaParede`, briga3d.js) */
function naParede(c) {
  const k = new THREE.Color(c), h = k.getHSL({});
  return '#' + k.setHSL(h.h, Math.min(h.s, 0.75), Math.max(0.05, Math.min(0.86, h.l))).getHexString();
}
/* AS CORES DA CASA: o cadastro de meia torcida começa pelo branco (Mancha Verde, Jovem Fla, TUF: é o pano da camisa), e a
   parede saía branca. Aqui o branco dá a vez à primeira cor viva, e vai pro desenho; a de branco e preto fica branca */
export function coresDaCasa(o) {
  const k = TO.mundo.coresDaTorcida(o) || {}, L = [k.cor, k.cor2, k.cor3].filter(Boolean), h = c => new THREE.Color(c).getHSL({});
  if (L.length && h(L[0]).l > 0.85) { const i = L.findIndex(c => { const q = h(c); return q.s > 0.4 && q.l < 0.8; }); if (i > 0) L.unshift(L.splice(i, 1)[0]); }
  return L;
}
function sorteio(txt) {
  let s = 2166136261; for (const c of String(txt)) s = Math.imul(s ^ c.charCodeAt(0), 16777619);
  return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t ^= t + Math.imul(t ^ t >>> 7, 61 | t); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
/* o desenho de fora e o de dentro, que nunca são o mesmo */
export function desenhosDa(id) {
  const C = TO.diaJogo && TO.diaJogo.camisas; if (!C) return ['faixas', 'pala'];
  const fora = DESENHO[C.modeloDe(id)] || 'mascote', q = C.colecaoDe(id);
  const outros = ['camisa2', 'camisa1', 'regata', 'moletom'].map(k => DESENHO[q[k].modelo] || 'mascote');
  return [fora, outros.find(d => d !== fora) || (fora === 'faixas' ? 'pala' : 'faixas')];
}

/* `o`: a ficha da torcida. Devolve { fora, dentro (texturas), conferir(), liberar() } */
export function folhasDaParede(o) {
  const C = TO.diaJogo && TO.diaJogo.camisas, D = C && C.desenhos, L = coresDaCasa(o), fixo = (C && C.FIXOS[o.id]) || {};
  const cor = L[0] || '#555555';
  /* (o desenho tem de se ler na cor 1; o que não se lê vira o mesmo tom, mais claro ou mais escuro) */
  const luz = c => { const q = new THREE.Color(c).convertLinearToSRGB(); return 0.3 * q.r + 0.59 * q.g + 0.11 * q.b; };
  const cand = L.slice(1).filter(c => Math.abs(luz(c) - luz(cor)) > 0.12), tom = '#' + new THREE.Color(cor).lerp(new THREE.Color(luz(cor) > 0.35 ? '#000000' : '#ffffff'), 0.3).getHexString();
  const c1 = naParede(cor), c2 = naParede(cand[0] || tom), c3 = naParede(cand[1] || cand[0] || tom);
  let suja = true; const chegou = () => { suja = true; };
  const doisTons = {};
  /* a figura de um tom só, como a marca d'água da camisa */
  const chapada = (im, c) => {
    const q = document.createElement('canvas'), e = 260 / Math.max(im.width, im.height); q.width = Math.ceil(im.width * e); q.height = Math.ceil(im.height * e);
    const g = q.getContext('2d'); g.drawImage(im, 0, 0, q.width, q.height); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.72; g.fillStyle = c; g.fillRect(0, 0, q.width, q.height); return q;
  };
  const figura = (chave, caminho) => { if (doisTons[chave]) return doisTons[chave]; const im = D && D.imagem(caminho, chegou); return im ? doisTons[chave] = chapada(im, c2) : null; };
  const masc = ((TO.dados.mascotes || {})[o.id] || { costas: [] }).costas, temEscudo = TO.dados.escudos && TO.dados.escudos.torcidas && TO.dados.escudos.torcidas[o.id];
  const oEscudo = () => temEscudo ? figura('e', `img/escudos/torcida-${o.id}.png`) : null;
  const oMascote = i => masc.length ? figura('m' + i % masc.length, `img/mascotes/${o.id}-${masc[i % masc.length]}.webp`) : oEscudo();
  const por = (x, im, cx, cy, lado, forca) => { if (!im) return; const e = lado / Math.max(im.width, im.height), w = im.width * e, h = im.height * e; x.save(); x.globalAlpha = forca; x.drawImage(im, cx - w / 2, cy - h / 2, w, h); x.restore(); };
  const faixa = (x, c, y, h) => { x.fillStyle = c; x.fillRect(0, y, LARG, h); };
  const DES = {
    faixas(x) {
      const t = fixo.troca;
      for (const [c, y] of [[t ? c3 : c2, 0.72], [t ? c2 : c3, 1.14]]) { faixa(x, 'rgba(225,225,225,.55)', y - 0.03, 0.36); faixa(x, c, y, 0.3); }
    },
    fita(x) { faixa(x, c3, 0.62, 0.62); faixa(x, c2, 0.69, 0.48); for (let i = 0; i < 4; i++) por(x, oEscudo(), 1.6 + i * 3.2, 0.93, 0.42, 1); },
    verticais(x) {
      for (let i = 0; i < 4; i++) [[c2, 0.9], [c3, 1.34]].forEach(([c, dx]) => {
        const a = i * 3.2 + dx; x.fillStyle = c; x.fillRect(a, 0, 0.38, 1.9);
        for (let j = 0; j < 4; j++) { const y = 1.95 + j * 0.13; x.beginPath(); x.moveTo(a, y + 0.08); x.lineTo(a + 0.38, y); x.lineTo(a + 0.38, y + 0.08); x.lineTo(a, y + 0.16); x.fill(); }
      });
    },
    listrada(x) { x.fillStyle = c2; for (let i = 0; i < 8; i++) x.fillRect(i * 1.6 + 0.55, 0, 0.5, ALTO); },
    tarja(x) {
      for (let i = -1; i < 4; i++) for (const [c, dx, w] of [[c2, 0, 0.62], [c3, 0.78, 0.16]]) {
        const a = i * 3.2 + dx; x.fillStyle = c; x.beginPath(); x.moveTo(a + 2.6, 0); x.lineTo(a + 2.6 + w, 0); x.lineTo(a + w, ALTO); x.lineTo(a, ALTO); x.fill();
      }
    },
    pala(x) { faixa(x, c2, 0, 0.72); faixa(x, c3, 0.72, 0.09); faixa(x, c2, 0.93, 0.05); },
    cruz(x) {
      for (const [c, g] of [[c3, 0.07], [c2, 0]]) { x.fillStyle = c; for (let i = 0; i < 2; i++) x.fillRect(i * 6.4 + 1.4 - g, 0, 0.42 + g * 2, ALTO); x.fillRect(0, 0.82 - g, LARG, 0.42 + g * 2); }
      x.fillStyle = c2; for (let i = 0; i < 2; i++) x.fillRect(i * 6.4 + 1.4, 0, 0.42, ALTO);
    },
    camuflada(x) { for (let i = 0; i < 4; i++) { x.save(); x.beginPath(); x.rect(i * 3.2, 0, 3.2, ALTO); x.clip(); x.translate(i * 3.2 + 1.6, 0); x.scale(0.0585, 0.0585); if (D) D.camuflagem(x, c1, o.id, 0.75); x.restore(); } },
    /* (a camisa salpicada vira pincelada: o respingo vermelho na parede branca parecia sangue) */
    salpicada(x) {
      for (let i = 0; i < 9; i++) for (const d of [-LARG, 0, LARG]) {
        const q = sorteio(o.id + i), cx = i * LARG / 9 + q() * 0.5 + d, cy = 0.45 + q() * 0.9, w = 1.1 + q() * 0.9;
        x.save(); x.translate(cx, cy); x.rotate(-0.35 - q() * 0.2); x.fillStyle = i % 3 === 2 ? c3 : c2;
        for (let j = 0; j < 11; j++) { const a = q() * 0.35, f = q() * 0.5; x.fillRect(-w / 2 + a, -0.2 + j * 0.036, w - a - f, 0.024 + q() * 0.016); }
        x.restore();
      }
    },
    azulejo(x) { for (let l = 0; l < 3; l++) for (let i = 0; i < 8; i++) por(x, oEscudo() || oMascote(0), i * 1.6 + (l % 2 ? 1.2 : 0.4), 0.55 + l * 0.8, 0.62, 0.5); },
    mascote(x) { for (let i = 0; i < 3; i++) por(x, oMascote(i), i * LARG / 3 + 2.1, 1.28, 2.1, 0.55); }
  };
  const pares = desenhosDa(o.id).map((nome, i) => {
    const cv = document.createElement('canvas'); cv.width = LARG * PX; cv.height = Math.round(ALTO * PX);
    const t = new THREE.CanvasTexture(cv); t.flipY = false; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4;
    /* (torcida de listras na camisa tem as listras na parede também, nas duas) */
    return { x: cv.getContext('2d'), t, nome: fixo.listras && !i ? 'faixas' : nome, i };
  });
  function pintar() {
    for (const { x, t, nome, i } of pares) {
      x.setTransform(PX, 0, 0, PX, 0, 0); x.globalAlpha = 1; x.fillStyle = c1; x.fillRect(0, 0, LARG, ALTO);
      DES[nome](x);
      /* embaixo o desenho desbota pra cor da parede; e o rolo, a mão e o pé deixam a marca */
      let g = x.createLinearGradient(0, 1.2, 0, 2.2); g.addColorStop(0, c1 + '00'); g.addColorStop(1, c1 + '8c'); x.fillStyle = g; x.fillRect(0, 1.2, LARG, ALTO);
      g = x.createLinearGradient(0, 2.0, 0, ALTO); g.addColorStop(0, 'rgba(30,24,18,0)'); g.addColorStop(1, 'rgba(30,24,18,.3)'); x.fillStyle = g; x.fillRect(0, 2, LARG, ALTO);
      const r = sorteio(o.id + i);
      for (let n = 0; n < 70; n++) { x.fillStyle = n % 2 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.045)'; x.fillRect(r() * LARG, r() * ALTO, 0.1 + r() * 0.5, 0.2 + r() * 0.9); }
      t.needsUpdate = true;
    }
  }
  return {
    fora: pares[0].t, dentro: pares[1].t,
    conferir() { if (suja) { suja = false; pintar(); } },
    liberar() { for (const p of pares) p.t.dispose(); }
  };
}
