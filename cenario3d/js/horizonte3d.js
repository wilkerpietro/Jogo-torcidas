/* =========================================================
   A CENA QUE CONTINUA (dono, 22/12/2026)

   O dono, na foto da rua: "observe no fundo da imagem que a cena tem um
   fim claro, gostaria que ela passasse a impressão de continuidade mesmo
   se for necessário ampliar o espaço dela só pra dar essa noção de
   profundidade".

   As cenas do Blender acabam 45 m depois do tabuleiro (a pista, 60 m): no
   fim da rua era céu. Duas coisas tapam o fim, sem baixar nada a mais:
   - O BAIRRO EM VOLTA (`vizinhanca`): a própria cena repetida nos oito
     lados, numa versão leve. Emenda sem corte porque a rua que sai por um
     lado está no mesmo lugar da que entra pelo outro (as ruas de rua.py e
     praca.py vão retas até a beira). A versão leve joga fora o miúdo (a
     grade da janela, a esquadria, a cadeira do bar), troca a caixa d'água
     redonda por um caixote e junta o resto em poucas malhas. Não faz
     sombra e não se anda lá: o tabuleiro é o mesmo.
   - O HORIZONTE (`horizonte`): um anel com a silhueta da cidade (o morro,
     os prédios, a caixa d'água alta) da cor da névoa, sempre à mesma
     distância da câmera. À noite, as luzinhas das janelas.
   ========================================================= */
import * as THREE from '../../js/lib/three-0.160.0/three.module.min.js';

/* o miúdo que não se vê a mais de 45 m */
const MIUDO = /^(ferro|ferro_br|aluminio|plastico_\w+|vermelho|laranja|lixo|isopor|farol|lanterna|lampada|flor|verde_gasto|amarelo|tela|pneu)$/;
/* o que divide a mesma textura: a cor de cada um vai no vértice */
const FAMILIA = [[/^reboco/, 'reboco'], [/^(concreto|laje|meiofio|meiofio_br|fibro|bloco|viela)$/, 'cimento']];
const CHAO = /^(asfalto|calcada|intertravado|terra|grama|paralelepipedo|quadra|quadra_az)$/;
const nomeDe = m => String(m.name || '').replace(/\.\d+$/, '');

/* a cor média de uma textura (linear) */
export function corMedia(mapa) {
  const c = new THREE.Color(1, 1, 1);
  if (!mapa || !mapa.image) return c;
  try {
    const cv = document.createElement('canvas'); cv.width = cv.height = 8;
    const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(mapa.image, 0, 0, 8, 8);
    const d = x.getImageData(0, 0, 8, 8).data; let r = 0, g = 0, b = 0;
    let n = 0;                                                        /* (o vazado da folha não conta) */
    for (let i = 0; i < d.length; i += 4) { const w = d[i + 3] / 255; n += w * 255; r += d[i] * w; g += d[i + 1] * w; b += d[i + 2] * w; }
    if (n) c.setRGB(r / n, g / n, b / n, THREE.SRGBColorSpace);
  } catch (e) { /* (sem a imagem na mão: branco, a cor do material manda) */ }
  return c;
}
/* as peças soltas de uma malha: a peça de cada vértice e a caixa (no mundo) de cada peça */
function pecas(g, mw) {
  const p = g.attributes.position, ix = g.index, pai = new Int32Array(p.count), v = new THREE.Vector3(), por = new Map();
  const raiz = i => { while (pai[i] !== i) i = pai[i] = pai[pai[i]]; return i; };
  for (let i = 0; i < p.count; i++) {
    const k = Math.round(p.getX(i) * 100) + ',' + Math.round(p.getY(i) * 100) + ',' + Math.round(p.getZ(i) * 100);
    if (por.has(k)) pai[i] = por.get(k); else { por.set(k, i); pai[i] = i; }
  }
  for (let i = 0; i < ix.count; i += 3) { const a = raiz(ix.getX(i)); pai[raiz(ix.getX(i + 1))] = a; pai[raiz(ix.getX(i + 2))] = a; }
  const caixas = new Map(), de = new Int32Array(p.count);
  for (let i = 0; i < p.count; i++) {
    const r = de[i] = raiz(i);
    if (!caixas.has(r)) caixas.set(r, new THREE.Box3());
    caixas.get(r).expandByPoint(v.fromBufferAttribute(p, i).applyMatrix4(mw));
  }
  return { de, caixas };
}
const maiorLado = b => Math.max(b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z);

/* O modelo em poucas malhas: { malhas: [[geometria, material, nome]], chao, limpar }. Sem `inteiro`, a versão leve do bairro em
   volta; com ele, a da própria cena: só saem o ferro curto da janela (de longe é serrilha) e a face
   de baixo, e o fio fica numa malha à parte */
export function juntar(raiz, inteiro) {
  const lotes = new Map(), limpar = [], medias = new Map();
  const media = t => { if (!medias.has(t)) medias.set(t, corMedia(t)); return medias.get(t); };
  let chao = null;
  raiz.traverse(o => {
    if (!o.isMesh || Array.isArray(o.material)) return;
    const m = o.material, nome0 = nomeDe(m), nome = nome0.replace(/^teto_/, '');
    /* (o chão da cena: o asfalto na rua, a terra no campo, o cimento no beco) */
    if (/^(asfalto|terra|viela|concreto)$/.test(nome)) { const b = new THREE.Box3().setFromObject(o); chao = chao ? chao.union(b) : b; }
    if (inteiro ? nome === 'lampada' : MIUDO.test(nome)) return;
    const fam = FAMILIA.find(([r]) => r.test(nome));
    const n = o.geometry.index ? o.geometry.index.count : 0;
    /* (o lote pequeno, fora do chão e da folha recortada, vai liso com a cor média: menos desenhos) */
    /* (o teto que some fica à parte, pra poder sumir também no leve) */
    const k = (inteiro && nome !== nome0 ? 'teto:' : '') + (inteiro && (nome === 'fio' || /^folh/.test(nome)) ? nome : !m.map || (!fam && n < 1500 && !CHAO.test(nome) && !m.alphaTest) ? 'liso' : fam ? fam[1] : nome);
    if (!lotes.has(k)) lotes.set(k, []);
    lotes.get(k).push({ o, m, nome, n });
  });
  if (!chao) return null;
  const LISO = new THREE.MeshStandardMaterial({ roughness: 0.9, flatShading: true, side: THREE.DoubleSide, envMapIntensity: 0.4 }); limpar.push(LISO);
  const v = new THREE.Vector3(), va = new THREE.Vector3(), vb = new THREE.Vector3(), vc = new THREE.Vector3(), nm = new THREE.Matrix3(), malhas = [];
  for (const [k, L] of lotes) {
    /* a textura do lote é a de quem tem mais malha; os outros se tingem pela diferença da média */
    const base = L.reduce((a, b) => (b.n > a.n ? b : a)), solto = /^(teto:)?(liso|fio)$/.test(k), mb = solto ? LISO : base.m, junto = solto || L.length > 1;
    const P = [], N = [], U = [], C = [], I = [];
    for (const { o, m, nome } of L) {
      const g = o.geometry; if (!g.index) continue;
      const cor = m.color.clone();
      if (solto) { if (m.map) cor.multiply(media(m.map)); }
      else if (m !== mb) { const a = media(m.map), b = media(mb.map); cor.setRGB(cor.r * a.r / Math.max(b.r, 0.02), cor.g * a.g / Math.max(b.g, 0.02), cor.b * a.b / Math.max(b.b, 0.02)); }
      const S = CHAO.test(nome) ? null : pecas(g, o.matrixWorld);
      if (nome === 'azul_caixa') {
        for (const b of S.caixas.values()) {
          const t = b.getSize(new THREE.Vector3()), c = b.getCenter(new THREE.Vector3());
          if (Math.min(t.x, t.z) < 5 || t.y < 5) continue;            /* (o cano e a tampa) */
          const q = new THREE.CylinderGeometry(t.x / 2, t.x * 0.42, t.y, 5, 1); q.translate(c.x, c.y, c.z);
          const b0 = P.length / 3; P.push(...q.attributes.position.array); N.push(...q.attributes.normal.array); U.push(...q.attributes.uv.array);
          for (let i = 0; i < q.attributes.position.count; i++) C.push(cor.r, cor.g, cor.b);
          for (let i = 0; i < 45; i++) I.push(b0 + q.index.array[i]);   /* (os lados e a tampa; o fundo não) */
          q.dispose();
        }
        continue;
      }
      const p = g.attributes.position, n = g.attributes.normal, u = g.attributes.uv, novo = new Int32Array(p.count).fill(-1), ix = g.index;
      /* fica só a peça de 1,5 m pra cima, sem a face virada pro chão, e da laje só a de cima (o fio e o poste ficam: são
         eles que dão a fuga da rua). O modelo vem sem normal: o lado da face sai dos três pontos, e a face de baixo é a
         deitada que está na metade de baixo da peça */
      const tudo = !S || nome === 'fio' || !!m.alphaTest;
      const fora = (a, b, c) => {
        if (tudo) return false;
        const cx = S.caixas.get(S.de[a]);
        if (maiorLado(cx) < (inteiro ? (nome === 'ferro' ? 21 : 0) : 19)) return true;
        va.fromBufferAttribute(p, a).applyMatrix4(o.matrixWorld); vb.fromBufferAttribute(p, b).applyMatrix4(o.matrixWorld); vc.fromBufferAttribute(p, c).applyMatrix4(o.matrixWorld);
        const y = (va.y + vb.y + vc.y) / 3, ny = Math.abs(vb.sub(va).cross(vc.sub(va)).normalize().y);
        if (ny > 0.95) return cx.max.y - cx.min.y > 0.5 && y < (cx.max.y + cx.min.y) / 2;
        return !inteiro && nome === 'laje' && cx.max.y - cx.min.y < 4;
      };
      nm.getNormalMatrix(o.matrixWorld);
      const por = i => {
        if (novo[i] >= 0) return novo[i];
        novo[i] = P.length / 3;
        v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); P.push(v.x, v.y, v.z);
        if (n) v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); else v.set(0, 1, 0); N.push(v.x, v.y, v.z);
        U.push(u ? u.getX(i) : 0, u ? u.getY(i) : 0); C.push(cor.r, cor.g, cor.b);
        return novo[i];
      };
      for (let i = 0; i < ix.count; i += 3) {
        const a = ix.getX(i), b = ix.getX(i + 1), c = ix.getX(i + 2);
        if (fora(a, b, c)) continue;
        I.push(por(a), por(b), por(c));
      }
    }
    if (!I.length) continue;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
    let mat = mb;                                                     /* (o chão usa o material da própria cena: a mancha dele segue pelo mundo) */
    if (junto) {
      g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
      mat = solto ? LISO : mb.clone(); mat.vertexColors = true; mat.color.set('#ffffff'); mat.normalMap = null;
      if (mat.emissive) mat.emissive.set('#000000');
      limpar.push(mat);
    }
    g.computeBoundingSphere(); limpar.push(g); malhas.push([g, mat, k]);
  }
  return { malhas, chao, limpar };
}

/* `raiz`: o modelo já na escala do jogo; `postes`: os da ficha. Devolve { grupo, noite(b), liberar } */
export function vizinhanca(raiz, postes) {
  const feito = juntar(raiz, false); if (!feito) return null;
  const { malhas, chao, limpar } = feito, grupo = new THREE.Group();
  const W = chao.max.x - chao.min.x, H = chao.max.z - chao.min.z, luz = [];
  /* (o chão tem que ser do tamanho da cena, senão o quarteirão repetido cai em cima dela: na praia as casas saíam na areia) */
  const cx = new THREE.Box3().setFromObject(raiz);
  if (W < (cx.max.x - cx.min.x) * 0.9 || H < (cx.max.z - cx.min.z) * 0.9) { for (const x of limpar) x.dispose(); return null; }
  for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) {
    if (!i && !j) continue;
    for (const [g, mat] of malhas) {
      const m = new THREE.Mesh(g, mat);
      m.position.set(i * W, 0, j * H); m.updateMatrix(); m.matrixAutoUpdate = false; m.userData.longe = true;
      grupo.add(m);
    }
    for (const p of postes || []) luz.push(p.lx + i * W, p.ly || 94, p.lz + j * H);
  }
  /* as lâmpadas dos postes de lá, à noite: um ponto de luz cada, tudo num desenho só */
  let pontos = null;
  if (luz.length) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(luz, 3));
    const c = document.createElement('canvas'); c.width = c.height = 32;
    const x = c.getContext('2d'), r = x.createRadialGradient(16, 16, 0, 16, 16, 16);
    r.addColorStop(0, 'rgba(255,230,190,1)'); r.addColorStop(0.3, 'rgba(255,190,120,.5)'); r.addColorStop(1, 'rgba(255,160,80,0)');
    x.fillStyle = r; x.fillRect(0, 0, 32, 32);
    const t = new THREE.CanvasTexture(c);
    const m = new THREE.PointsMaterial({ map: t, size: 30, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false, opacity: 0.55 });
    pontos = new THREE.Points(g, m); pontos.visible = false; pontos.userData.longe = true; pontos.frustumCulled = false;
    grupo.add(pontos); limpar.push(g, t, m);
  }
  return { grupo, noite(b) { if (pontos) pontos.visible = b; }, liberar() { for (const x of limpar) x.dispose(); } };
}

/* O ANEL DO HORIZONTE. `raio` em unidades do jogo */
export function horizonte(raio) {
  let s = 7; const ac = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const L = 2048, A = 256, BASE = 150;                                 /* a linha do horizonte fica em y = BASE */
  const tela = () => { const c = document.createElement('canvas'); c.width = L; c.height = A; return [c, c.getContext('2d')]; };
  const [c1, x] = tela(), [c2, y] = tela();
  /* a bruma: a cor da névoa subindo até sumir no céu */
  const g = x.createLinearGradient(0, 20, 0, BASE); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(255,255,255,.85)');
  x.fillStyle = g; x.fillRect(0, 20, L, BASE - 20);
  const tom = v => `rgb(${v},${v},${v})`;
  const luz = (px, py) => { y.fillStyle = `rgba(255,${190 + ac() * 50 | 0},${120 + ac() * 70 | 0},${0.35 + ac() * 0.5})`; y.fillRect(px, py, 1.6, 1.6); };
  /* os morros, com as casinhas subindo (o desenho fecha a volta: só senos inteiros) */
  const morro = px => { const t = px / L * Math.PI * 2; return Math.max(0, 22 + 20 * Math.sin(3 * t + 1) + 11 * Math.sin(7 * t) + 5 * Math.sin(17 * t + 2)); };
  x.fillStyle = tom(238); for (let i = 0; i < L; i++) { const h = morro(i); x.fillRect(i, BASE - h, 1, h); }
  for (let i = 0; i < 900; i++) { const px = ac() * L, h = morro(px); if (h < 14) continue; const py = BASE - ac() * h * 0.8; x.fillStyle = tom(224 + ac() * 26 | 0); x.fillRect(px, py, 3 + ac() * 4, 2 + ac() * 3); if (ac() < 0.5) luz(px, py); }
  /* a cidade: os prédios em grupos, a caixa d'água alta, a antena */
  for (let px = 0; px < L - 14;) {
    const centro = 0.5 + 0.5 * Math.sin(px / L * Math.PI * 2 * 4 + 0.6), alto = ac() < 0.25 + 0.4 * centro;
    const w = alto ? 6 + ac() * 9 : 10 + ac() * 16, h = alto ? 12 + ac() * (16 + 30 * centro) : 5 + ac() * 7;
    x.fillStyle = tom(alto ? 214 + ac() * 14 | 0 : 206 + ac() * 14 | 0); x.fillRect(px, BASE - h, w, h);
    if (alto && ac() < 0.4) x.fillRect(px + w * 0.3, BASE - h - 3, w * 0.35, 3);
    if (alto && ac() < 0.12) x.fillRect(px + w / 2, BASE - h - 12, 1, 12);
    for (let k = 0; k < h * w / 30; k++) if (ac() < 0.45) luz(px + 1 + ac() * (w - 3), BASE - h + 2 + ac() * (h - 4));
    px += w + (ac() < 0.3 ? ac() * 9 : 0);
  }
  /* embaixo do horizonte, a névoa cheia; o pé da cidade se perde nela */
  const p = x.createLinearGradient(0, BASE - 12, 0, BASE + 2); p.addColorStop(0, 'rgba(255,255,255,0)'); p.addColorStop(1, 'rgba(255,255,255,1)');
  x.fillStyle = p; x.fillRect(0, BASE - 12, L, 14); x.fillStyle = '#fff'; x.fillRect(0, BASE + 1, L, A);
  const alt = raio * 2 * Math.PI * A / L * 0.8, geo = new THREE.CylinderGeometry(raio, raio, alt, 48, 1, true);
  geo.translate(0, alt * (BASE / A - 0.5), 0);
  const grupo = new THREE.Group(), limpar = [geo];
  const anel = (c, extra) => {
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4;
    const m = new THREE.MeshBasicMaterial(Object.assign({ map: t, transparent: true, depthWrite: false, side: THREE.BackSide, fog: false, toneMapped: false }, extra));
    const o = new THREE.Mesh(geo, m); o.userData.longe = true; o.frustumCulled = false; grupo.add(o); limpar.push(t, m); return o;
  };
  const cidade = anel(c1), luzes = anel(c2, { blending: THREE.AdditiveBlending });
  cidade.renderOrder = -2; luzes.renderOrder = -1; luzes.visible = false;
  return {
    grupo,
    clima(corNevoa, noite) { cidade.material.color.copy(corNevoa); luzes.visible = noite; },
    seguir(cam) { grupo.position.set(cam.position.x, 0, cam.position.z); },
    liberar() { for (const o of limpar) o.dispose(); }
  };
}
