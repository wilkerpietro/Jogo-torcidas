/* =========================================================
   A BRIGA EM 3D, EM TERCEIRA PESSOA (dono, 21/12/2026)

   O dono: "Minha ideia principal para esse jogo, nesse momento que ele
   está, é torná-lo 3D, que seja leve e que as cenas que existem hoje
   rodem nesses ambientes 3D com visão em terceira pessoa do boneco, como
   a visão do GTA." E, nas respostas: "o jogo vai seguir rodando
   normalmente com o feed de notícias. Quando as cenas de brigas abrirem,
   que vai abrir esse ambiente 3D"; os controles "iguais aos de hoje".

   O que é: o renderizador que a ponte (jogo.js, `ponte.montar`) aceita
   no lugar da cena de cima — o contrato de sempre (montar, desenhar,
   vetorDoTeclado, deltaDaTela, pontoDaTela, trocarCamera, MODOS,
   limparDeCima). A briga é a MESMA: o combate, o HUD, os botões (Pra
   cima / Segura / Corre, Chamar, Bomba), o joystick no líder. Muda o
   desenho e a câmera.

   O CENÁRIO SAI DA FOTO DA CENA (leve: uma foto e uma malha). A cena do
   jogo é uma foto de drone de cima (1536 × 1024 px) com a máscara de onde
   se anda (arredores.js, `malha`, células de 8 px). Aqui:
   - o CHÃO é a foto, deitada;
   - o que NÃO se anda e não é verde vira VOLUME: a casa sobe com a foto
     de telhado em cima e uma fachada desenhada nas paredes (reboco,
     janela com grade, portão de aço, pichação). As casas grandes são
     fatiadas em lotes de uns 8 m, cada lote com 1 a 3 andares: a rua
     tem a linha de casas de alturas diferentes. O pequeno (banca,
     guarda-sol, carro) vira um bloco baixo;
   - o verde escuro (copa de árvore) vira árvore; o verde claro (grama,
     canteiro) vira um canteiro baixo;
   - os POSTES vão na beira das calçadas; à noite os mais perto da
     câmera acendem (poças de luz âmbar) e o resto some na névoa.
   1 m = 13 px do tabuleiro (a rua da foto: a pista com calçada tem uns
   9 m e 120 px).

   A CÂMERA (V troca): PERTO — atrás do líder, um pouco acima da cabeça,
   como no GTA; o arrasto no canvas gira em volta dele, a roda aproxima;
   andando pra frente ela volta devagar pra trás dele; encostou numa
   parede, ela chega mais perto em vez de atravessar. ALTO — a briga de
   cima, inclinada. O joystick e o WASD são da câmera: pra cima é pra
   onde ela olha.

   OS BONECOS são os do jogo (bonecos3_cena.js), numa instância só deste
   palco (o import com `&palco=briga3d`: a camada de bonecos da cena de
   cima segue intacta), com os MOVIMENTOS GRAVADOS da CMU por cima da
   pose escrita (movimentos3d.js, `criarMotor`).

   Desliga: localStorage 'to.briga3d' = '0' (ou ?briga3d=0 na página) —
   a briga volta pra cena de cima.
   ========================================================= */
import * as THREE from '../../js/lib/three-0.160.0/three.module.min.js';
import { OSSOS, MOVIMENTOS } from '../dados/movimentos_cmu.js?v=dd907bc762';
import { criarMotor } from './movimentos3d.js?v=dd907bc762';
import { GLTFLoader } from './GLTFLoader.js?v=dd907bc762';
import { ondasDe } from './ondas3d.js?v=dd907bc762';
import { DRACOLoader } from './DRACOLoader.js?v=dd907bc762';
import { CENAS } from '../dados/cenas_blender.js?v=dd907bc762';

const M = 13;                         // px do tabuleiro por metro
const ANDAR = 3.0 * M;                // a altura de um andar
const LOTE = 8.5 * M;                 // a largura de um lote de casa
const ESCALA_BONECO = 0.82;           // o boneco com ~1,75 m nesta escala
/* as câmeras: a distância (px), a inclinação (rad) e a altura do ponto olhado (px) */
const VISTAS = { perto: { dist: 7.2 * M, el: 0.34, mira: 1.55 * M }, alto: { dist: 26 * M, el: 0.95, mira: 0.8 * M } };
/* O VISUAL NOVO (dono, 22/12/2026: "eu quero que o jogo tenha esse nível de detalhe gráficos e suavidade, desenvolvido em
   threejs usando o blender pra modelar"; aprovado na prova da Rua B: "Aprovo. Faça tudo que falta"): a cena do Blender com as
   texturas de foto, o material PBR inteiro (o relevo e a aspereza da foto), o céu de foto refletindo nas coisas, o tom de
   cinema (ACES), a sombra macia do sol seguindo o líder, a névoa de distância e o borrão quando o líder corre.
   ?visual=antigo volta ao de antes (o Lambert, sem sombra).
   A QUALIDADE: no computador, a sombra de 2048 num quadrado de 70 m e o borrão; no celular (tela estreita ou dedo), a sombra
   de 1024 num de 50 m e sem borrão; ?qualidade=baixa tira a sombra também. Sem pedido no endereço, a briga desce sozinha quando não
   anda (`vigiar`, no palco): a sombra, depois os bonecos de longe em peças, depois menos ainda e os pontos na tela. O nível a que ela
   desceu fica guardado por uma semana. */
const PARAM = (() => { try { return new URLSearchParams(location.search); } catch (e) { return new Map(); } })();
const VISUAL_NOVO = PARAM.get('visual') !== 'antigo';
const CELULAR = (() => { try { return innerWidth < 800 || matchMedia('(pointer: coarse)').matches; } catch (e) { return false; } })();
/* (`?material=completo` põe de volta o material completo em tudo: é pra comparar) */
const COMPLETO = PARAM.get('material') === 'completo';
/* O COMPUTADOR SEM PLACA DE VÍDEO (o do dono: 28/12/2026, "no pc tá 1 fps"). O navegador faz o 3D no processador, e o que pesa é a conta de cada
   ponto da tela. Ele ganha um modo só dele, `processador`: a luz calculada nos cantos das paredes e não ponto a ponto (`deProcessador`), a
   sombra do cenário guardada e só refeita quando a câmera anda, a mancha no pé dos bonecos no lugar da sombra deles, e a tela com menos
   pontos, que sobe e desce sozinha conforme a máquina aguenta. O nome da placa conta: SwiftShader e llvmpipe são programas; o Basic Render é
   o do Windows sem driver. (O navegador dos testes não tem placa: `webdriver` passa direto, menos com `?semplaca=1`, que é pra testar isto.) */
const TESTE = navigator.webdriver && PARAM.get('semplaca') !== '1';
let placaDaTela = null;
function placa() {
  if (placaDaTela) return placaDaTela;
  let nome = '';
  try {
    const gl = document.createElement('canvas').getContext('webgl2'), x = gl && gl.getExtension('WEBGL_debug_renderer_info');
    nome = gl ? String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '') : '';
    const solta = gl && gl.getExtension('WEBGL_lose_context'); if (solta) solta.loseContext();
  } catch (e) {}
  return (placaDaTela = { nome, falta: /swiftshader|llvmpipe|softpipe|basic render|software/i.test(nome) });
}
const PROC = VISUAL_NOVO && (PARAM.get('qualidade') === 'processador' || (!PARAM.get('qualidade') && !TESTE && placa().falta));
const NIVEIS = ['minima', 'multidao', 'baixa', 'media', 'alta'], GUARDADO = 'to.briga3d.nivel';
const FIXA = NIVEIS.includes(PARAM.get('qualidade'));
let QUALIDADE = PROC ? 'processador' : FIXA ? PARAM.get('qualidade') : (() => {
  const n = CELULAR ? 'media' : 'alta';
  try { const g = JSON.parse(localStorage.getItem(GUARDADO) || 'null'); if (g && Date.now() - g.em < 6048e5 && NIVEIS.indexOf(g.n) >= 0 && NIVEIS.indexOf(g.n) < NIVEIS.indexOf(n)) return g.n; } catch (e) {}
  return n;
})();
const comSombra = () => PROC || NIVEIS.indexOf(QUALIDADE) >= 3;
/* quantos bonecos inteiros por nível: os mais perto do meio da câmera; o resto da multidão em peças, com a pose de cada um */
const FIGURAS = { multidao: 45, minima: 28, processador: 16 };
const CENAS_3D = /^(rua|rua-media|rua-nobre|praca|treta-[a-z]+|bairro-[a-z0-9-]+|emb-[a-z]+)$/;

const ligado = () => {
  try {
    const q = new URLSearchParams(location.search).get('briga3d');
    if (q != null) return q !== '0';
    return localStorage.getItem('to.briga3d') !== '0';
  } catch (e) { return true; }
};

/* O APARELHO QUE NEM ASSIM ANDA: abaixo de 8 quadros no nível mais leve (`vigiar`), as próximas brigas abrem na vista de cima por uma semana.
   `?briga3d=1` no endereço abre em 3D de qualquer jeito */
/* (o `2`: a marca gravada antes do modo sem placa não vale mais) */
const DE_CIMA = 'to.briga3d.decima2', PEDIU_3D = PARAM.get('briga3d') === '1';
function porQueDeCima() {
  if (PEDIU_3D || TESTE || (TO.jogo3d && TO.jogo3d.semTrava)) return '';
  try { if (Date.now() - +(localStorage.getItem(DE_CIMA) || 0) < 6048e5) return 'lento'; } catch (e) {}
  return '';
}
let recadoDado = false;
function recadoDeCima() {
  if (recadoDado) return;
  recadoDado = true;
  const T = t => { try { return TO.i18n && TO.i18n.t ? TO.i18n.t(t) : t; } catch (e) { return t; } }, d = document.createElement('div'), p = document.createElement('span'), b = document.createElement('button');
  d.id = 'recadoDeCima'; d.setAttribute('role', 'status');
  d.style.cssText = 'position:fixed;left:50%;bottom:max(76px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:9000;width:min(520px,calc(100vw - 24px));box-sizing:border-box;display:flex;gap:12px;align-items:center;' +
    'background:#14181d;color:#ecebe4;border:1px solid #39404b;padding:12px 14px;font:14px/1.4 system-ui,sans-serif';
  p.textContent = T('O 3D ficou lento demais neste aparelho: a briga abriu na vista de cima.');
  b.type = 'button'; b.textContent = T('Entendi'); b.style.cssText = 'flex:none;min-height:40px;padding:0 14px;border:0;background:#58b97c;color:#08130c;font:600 14px system-ui,sans-serif;cursor:pointer';
  b.onclick = () => d.remove(); d.append(p, b); document.body.appendChild(d);
}

/* =========================================================
   O CENÁRIO: a foto, a máscara, os volumes
   ========================================================= */
const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

/* as fachadas: 8 m de largura e dois andares por textura (o térreo com
   portão e porta, o de cima com janelas); cores de casa de bairro */
const CORES_FACHADA = ['#d9cdb4', '#e3cf7e', '#c98d6e', '#93b2c4', '#e6e3da', '#a3b98e', '#a8a49c', '#b86f52', '#d8b0a6', '#c7c0a0'];
function texturaDeFachada(semente) {
  const W = 256, H = 192, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const c = cv.getContext('2d'), r = k => hash(semente, k);
  const base = CORES_FACHADA[Math.floor(r(1) * CORES_FACHADA.length)];
  c.fillStyle = base; c.fillRect(0, 0, W, H);
  /* o reboco manchado */
  for (let i = 0; i < 260; i++) {
    c.fillStyle = `rgba(${r(10 + i) < 0.5 ? '0,0,0' : '255,255,255'},${0.03 + r(300 + i) * 0.05})`;
    c.fillRect(r(600 + i) * W, r(900 + i) * H, 4 + r(1200 + i) * 30, 3 + r(1500 + i) * 18);
  }
  /* a sujeira de baixo e a linha da laje entre os andares */
  const g = c.createLinearGradient(0, H * 0.78, 0, H);
  g.addColorStop(0, 'rgba(40,30,20,0)'); g.addColorStop(1, 'rgba(40,30,20,0.45)');
  c.fillStyle = g; c.fillRect(0, H * 0.78, W, H * 0.22);
  c.fillStyle = 'rgba(0,0,0,0.18)'; c.fillRect(0, H / 2 - 3, W, 4);
  c.fillStyle = 'rgba(255,255,255,0.12)'; c.fillRect(0, 0, W, 3);
  const janela = (x, y, w, h) => {
    c.fillStyle = '#2a2d30'; c.fillRect(x, y, w, h);
    c.fillStyle = 'rgba(160,190,210,0.25)'; c.fillRect(x + 2, y + 2, w * 0.45, h - 4);
    c.strokeStyle = '#1a1a1a'; c.lineWidth = 2;
    for (let k = 1; k < 4; k++) { c.beginPath(); c.moveTo(x + k * w / 4, y); c.lineTo(x + k * w / 4, y + h); c.stroke(); }
    c.beginPath(); c.moveTo(x, y + h / 2); c.lineTo(x + w, y + h / 2); c.stroke();
    c.fillStyle = 'rgba(0,0,0,0.25)'; c.fillRect(x - 2, y + h, w + 4, 3);
  };
  /* o andar de cima: duas janelas */
  janela(30, 22, 52, 46); janela(W - 92, 22, 52, 46);
  /* o térreo: portão de garagem (aço, ondulado), porta e janela */
  const tipo = Math.floor(r(2) * 3);
  if (tipo !== 2) {
    const px = 18, pw = 108, py = H / 2 + 18, ph = H / 2 - 22;
    c.fillStyle = r(3) < 0.5 ? '#5d6268' : '#7a4a34'; c.fillRect(px, py, pw, ph);
    c.fillStyle = 'rgba(0,0,0,0.25)'; for (let y = py; y < py + ph; y += 6) c.fillRect(px, y, pw, 2);
  } else janela(26, H / 2 + 26, 60, 44);
  c.fillStyle = '#3b2f28'; c.fillRect(W - 86, H / 2 + 22, 40, H / 2 - 26);
  c.fillStyle = '#1e1e1e'; c.fillRect(W - 86, H / 2 + 22, 40, 3);
  if (tipo === 1) janela(W - 40, H / 2 + 30, 30, 36);
  /* A PICHAÇÃO (o muro do bairro): os traços pretos altos e retos */
  if (r(4) < 0.55) {
    c.strokeStyle = r(5) < 0.8 ? 'rgba(15,15,15,0.85)' : 'rgba(150,20,20,0.85)'; c.lineWidth = 3; c.lineCap = 'round';
    let x = 10 + r(6) * 60; const y0 = H / 2 + 12 + r(7) * 10, n = 5 + Math.floor(r(8) * 7);
    for (let i = 0; i < n; i++) {
      const h = 16 + r(20 + i) * 14, w = 6 + r(40 + i) * 9;
      c.beginPath(); c.moveTo(x, y0 + h);
      c.lineTo(x + w * 0.2, y0); c.lineTo(x + w * 0.8, y0 + (r(60 + i) < 0.5 ? h : h * 0.4)); c.lineTo(x + w, y0);
      c.stroke(); x += w + 4;
    }
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}

/* o cenário inteiro de uma cena: devolve {grupo, alturaEm(x, y), postes, liberar()} */
function montarCenario(A, foto) {
  const { COLS, ROWS, CEL, W, H } = A, malha = A.malha;
  const grupo = new THREE.Group(); grupo.name = 'cenario da briga';
  const liberar = [];
  /* a foto: o chão e o telhado */
  const tf = new THREE.CanvasTexture(foto);
  tf.colorSpace = THREE.SRGBColorSpace; tf.anisotropy = 8;
  liberar.push(tf);
  const matFoto = new THREE.MeshLambertMaterial({ map: tf });
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(W, H), matFoto);
  chao.rotation.x = -Math.PI / 2; chao.position.set(W / 2, 0, H / 2);
  grupo.add(chao);
  /* fora do tabuleiro: o asfalto até a névoa */
  const fora = new THREE.Mesh(new THREE.PlaneGeometry(W * 8, H * 8), new THREE.MeshLambertMaterial({ color: '#2f2e2b' }));
  fora.rotation.x = -Math.PI / 2; fora.position.set(W / 2, -0.6, H / 2);
  grupo.add(fora);

  /* a cor de cada célula (a média da foto nela) */
  const ctx = foto.getContext('2d', { willReadFrequently: true });
  const px = ctx.getImageData(0, 0, foto.width, foto.height).data, fx = foto.width / W, fy = foto.height / H;
  const cor = new Float32Array(COLS * ROWS * 3);
  for (let r = 0; r < ROWS; r++) for (let k = 0; k < COLS; k++) {
    let sr = 0, sg = 0, sb = 0, n = 0;
    for (let yy = 1; yy < CEL; yy += 3) for (let xx = 1; xx < CEL; xx += 3) {
      const X = Math.min(foto.width - 1, Math.floor((k * CEL + xx) * fx)), Y = Math.min(foto.height - 1, Math.floor((r * CEL + yy) * fy)), i = (Y * foto.width + X) * 4;
      sr += px[i]; sg += px[i + 1]; sb += px[i + 2]; n++;
    }
    const i = (r * COLS + k) * 3; cor[i] = sr / n; cor[i + 1] = sg / n; cor[i + 2] = sb / n;
  }
  const verde = i => { const r = cor[i * 3], g = cor[i * 3 + 1], b = cor[i * 3 + 2]; return g > r + 6 && g > b + 2; };
  const lum = i => 0.3 * cor[i * 3] + 0.59 * cor[i * 3 + 1] + 0.11 * cor[i * 3 + 2];

  /* o que é cada célula: 0 anda, 1 volume, 2 verde */
  const N = COLS * ROWS, tipo = new Uint8Array(N);
  for (let i = 0; i < N; i++) tipo[i] = malha[i] ? 0 : verde(i) ? 2 : 1;
  /* os volumes, juntos por vizinhança; a altura sai do tamanho */
  const comp = new Int32Array(N).fill(-1), alt = new Float32Array(N), pilha = [];
  let nComp = 0;
  for (let s = 0; s < N; s++) {
    if (tipo[s] !== 1 || comp[s] >= 0) continue;
    const cel = []; pilha.push(s); comp[s] = nComp;
    let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
    while (pilha.length) {
      const i = pilha.pop(); cel.push(i);
      const k = i % COLS, r = (i / COLS) | 0;
      x0 = Math.min(x0, k); x1 = Math.max(x1, k); y0 = Math.min(y0, r); y1 = Math.max(y1, r);
      for (const j of [k > 0 ? i - 1 : -1, k < COLS - 1 ? i + 1 : -1, r > 0 ? i - COLS : -1, r < ROWS - 1 ? i + COLS : -1])
        if (j >= 0 && tipo[j] === 1 && comp[j] < 0) { comp[j] = nComp; pilha.push(j); }
    }
    const area = cel.length * CEL * CEL / (M * M);       // m²
    if (area < 6) for (const i of cel) alt[i] = 1.0 * M;               // o carro, o banco, o guarda-sol
    else if (area < 70) for (const i of cel) alt[i] = 2.9 * M;         // a banca, o quiosque, o coreto
    else {
      /* a fileira de casas: lotes ao longo do lado comprido, 1 a 3 andares */
      const deitado = (x1 - x0) >= (y1 - y0), ofs = hash(nComp, 7) * LOTE;
      for (const i of cel) {
        const k = i % COLS, r = (i / COLS) | 0, s0 = deitado ? k * CEL : r * CEL;
        const lote = Math.floor((s0 + ofs) / LOTE), h = hash(nComp * 131 + lote, 3);
        alt[i] = (h < 0.45 ? 1 : h < 0.85 ? 2 : 3) * ANDAR + 0.5 * M;
      }
    }
    nComp++;
  }
  /* o canteiro: o verde claro sobe um palmo */
  for (let i = 0; i < N; i++) if (tipo[i] === 2) alt[i] = 0.3 * M;
  const altCel = (k, r) => (k < 0 || r < 0 || k >= COLS || r >= ROWS) ? 0 : alt[r * COLS + k];

  /* O TELHADO: uma faixa por linha de células da mesma altura, com a foto */
  const tp = [], tu = [], tn = [], ti = [];
  const quad = (P, U, Nn, a, b, c, d, ua, ub, uc, ud, n) => {
    const o = P.length / 3;
    P.push(...a, ...b, ...c, ...d); U.push(...ua, ...ub, ...uc, ...ud);
    for (let q = 0; q < 4; q++) Nn.push(...n);
    return o;
  };
  for (let r = 0; r < ROWS; r++) {
    let k = 0;
    while (k < COLS) {
      const h = alt[r * COLS + k];
      if (!h) { k++; continue; }
      let e = k; while (e + 1 < COLS && alt[r * COLS + e + 1] === h) e++;
      const xa = k * CEL, xb = (e + 1) * CEL, za = r * CEL, zb = (r + 1) * CEL;
      const o = quad(tp, tu, tn, [xa, h, za], [xb, h, za], [xb, h, zb], [xa, h, zb],
        [xa / W, 1 - za / H], [xb / W, 1 - za / H], [xb / W, 1 - zb / H], [xa / W, 1 - zb / H], [0, 1, 0]);
      ti.push(o, o + 2, o + 1, o, o + 3, o + 2);
      k = e + 1;
    }
  }
  const geoT = new THREE.BufferGeometry();
  geoT.setAttribute('position', new THREE.Float32BufferAttribute(tp, 3));
  geoT.setAttribute('uv', new THREE.Float32BufferAttribute(tu, 2));
  geoT.setAttribute('normal', new THREE.Float32BufferAttribute(tn, 3));
  geoT.setIndex(ti);
  grupo.add(new THREE.Mesh(geoT, matFoto));

  /* AS PAREDES: onde o vizinho é mais baixo, do topo dele ao meu; uma
     fachada por lote (as do canteiro e do bloco baixo: a cor da foto) */
  const NV = 6, mats = [], paredes = [];
  for (let v = 0; v < NV; v++) {
    const t = texturaDeFachada(1000 + v * 17); liberar.push(t);
    mats.push(new THREE.MeshLambertMaterial({ map: t }));
    paredes.push({ p: [], u: [], n: [], i: [] });
  }
  const baixos = { p: [], c: [], n: [], i: [] };
  const LARG_TEX = 8 * M, ALT_TEX = 2 * ANDAR;
  const DIRS = [[0, -1, [0, 0, -1]], [0, 1, [0, 0, 1]], [-1, 0, [-1, 0, 0]], [1, 0, [1, 0, 0]]];
  for (let r = 0; r < ROWS; r++) for (let k = 0; k < COLS; k++) {
    const i = r * COLS + k, h = alt[i];
    if (!h) continue;
    const lote = comp[i] >= 0 ? Math.floor(((k + r) * CEL) / LOTE) : 0;
    for (const [dx, dz, n] of DIRS) {
      const hv = altCel(k + dx, r + dz);
      if (hv >= h) continue;
      /* a aresta da célula daquele lado */
      let a, b;
      const x0 = k * CEL, x1 = x0 + CEL, z0 = r * CEL, z1 = z0 + CEL;
      if (dz === -1) { a = [x1, z0]; b = [x0, z0]; }
      else if (dz === 1) { a = [x0, z1]; b = [x1, z1]; }
      else if (dx === -1) { a = [x0, z0]; b = [x0, z1]; }
      else { a = [x1, z1]; b = [x1, z0]; }
      if (h > 1.5 * M) {
        const v = Math.floor(hash(comp[i] * 53 + lote, 11) * NV), P = paredes[v];
        const ua = (dz ? a[0] : a[1]) / LARG_TEX * (dz === 1 || dx === -1 ? 1 : -1), ub = ua + CEL / LARG_TEX;
        const o = quad(P.p, P.u, P.n, [a[0], hv, a[1]], [b[0], hv, b[1]], [b[0], h, b[1]], [a[0], h, a[1]],
          [ua, hv / ALT_TEX], [ub, hv / ALT_TEX], [ub, h / ALT_TEX], [ua, h / ALT_TEX], n);
        P.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
      } else {
        const ci = i * 3, esc = tipo[i] === 2 ? 0.75 : 0.62;
        const cc = [cor[ci] / 255 * esc, cor[ci + 1] / 255 * esc, cor[ci + 2] / 255 * esc];
        const o = baixos.p.length / 3;
        baixos.p.push(a[0], hv, a[1], b[0], hv, b[1], b[0], h, b[1], a[0], h, a[1]);
        for (let q = 0; q < 4; q++) { baixos.c.push(...cc); baixos.n.push(...n); }
        baixos.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
      }
    }
  }
  paredes.forEach((P, v) => {
    if (!P.i.length) return;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(P.p, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(P.u, 2));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(P.n, 3));
    g.setIndex(P.i);
    grupo.add(new THREE.Mesh(g, mats[v]));
  });
  if (baixos.i.length) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(baixos.p, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(baixos.c, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(baixos.n, 3));
    g.setIndex(baixos.i);
    grupo.add(new THREE.Mesh(g, new THREE.MeshLambertMaterial({ vertexColors: true })));
  }

  /* AS ÁRVORES: no verde escuro, uma a cada 4,5 m no máximo */
  const arvores = [];
  const PASSO = 3;
  for (let r = 1; r < ROWS - 1; r += PASSO) for (let k = 1; k < COLS - 1; k += PASSO) {
    const kk = Math.min(COLS - 1, k + Math.floor(hash(k, r) * PASSO)), rr = Math.min(ROWS - 1, r + Math.floor(hash(r, k) * PASSO)), i = rr * COLS + kk;
    if (tipo[i] !== 2 || lum(i) > 95) continue;
    const x = (kk + 0.5) * CEL, z = (rr + 0.5) * CEL;
    if (arvores.some(a => Math.hypot(a.x - x, a.z - z) < 4.5 * M)) continue;
    arvores.push({ x, z, i, h: (5 + hash(kk, rr + 9) * 4) * M });
    if (arvores.length >= 140) break;
  }
  if (arvores.length) {
    const tronco = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14 * M, 0.2 * M, 1, 6), new THREE.MeshLambertMaterial({ color: '#4a3a2c' }), arvores.length);
    const copa = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }), arvores.length * 2);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), p = new THREE.Vector3(), cc = new THREE.Color();
    arvores.forEach((a, j) => {
      m4.compose(p.set(a.x, a.h * 0.3, a.z), q.identity(), s.set(1, a.h * 0.6, 1)); tronco.setMatrixAt(j, m4);
      const ci = a.i * 3; cc.setRGB(cor[ci] / 255 * 0.9, cor[ci + 1] / 255 * 0.95, cor[ci + 2] / 255 * 0.85, THREE.SRGBColorSpace);
      const R = a.h * 0.3;
      m4.compose(p.set(a.x, a.h * 0.72, a.z), q.setFromAxisAngle(s.set(0, 1, 0), hash(j, 5) * 6), s.set(R, R * 0.8, R)); copa.setMatrixAt(j * 2, m4); copa.setColorAt(j * 2, cc);
      m4.compose(p.set(a.x + R * 0.4, a.h * 0.88, a.z - R * 0.3), q, s.set(R * 0.7, R * 0.6, R * 0.7)); copa.setMatrixAt(j * 2 + 1, m4); copa.setColorAt(j * 2 + 1, cc.multiplyScalar(1.1));
    });
    grupo.add(tronco, copa);
  }

  /* OS POSTES: na calçada, rente ao volume, um a cada ~22 m */
  const postes = [];
  for (let r = 1; r < ROWS - 1; r += 2) for (let k = 1; k < COLS - 1; k += 2) {
    const i = r * COLS + k;
    if (tipo[i] !== 0) continue;
    let perto = 0;
    for (const [dx, dz] of [[2, 0], [-2, 0], [0, 2], [0, -2]]) if (tipo[(r + dz) * COLS + k + dx] === 1) { perto = [dx, dz]; break; }
    if (!perto) continue;
    const x = (k + 0.5) * CEL, z = (r + 0.5) * CEL;
    if (postes.some(p => Math.hypot(p.x - x, p.z - z) < 22 * M)) continue;
    postes.push({ x, z, dx: -perto[0] / 2, dz: -perto[1] / 2 });
    if (postes.length >= 40) break;
  }
  if (postes.length) {
    const haste = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.07 * M, 0.1 * M, 7 * M, 6), new THREE.MeshLambertMaterial({ color: '#55585a' }), postes.length);
    const braco = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08 * M, 0.08 * M, 1.6 * M), new THREE.MeshLambertMaterial({ color: '#55585a' }), postes.length);
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), p = new THREE.Vector3();
    postes.forEach((po, j) => {
      m4.compose(p.set(po.x, 3.5 * M, po.z), q.identity(), s); haste.setMatrixAt(j, m4);
      const ang = Math.atan2(po.dx, po.dz);
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), ang);
      m4.compose(p.set(po.x + po.dx * 0.8 * M, 6.9 * M, po.z + po.dz * 0.8 * M), q, s); braco.setMatrixAt(j, m4);
      po.lx = po.x + po.dx * 1.5 * M; po.lz = po.z + po.dz * 1.5 * M;
    });
    grupo.add(haste, braco);
  }

  grupo.traverse(o => { if (o.geometry) liberar.push(o.geometry); if (o.material) liberar.push(o.material); });
  const alturaEm = (x, z) => altCel(Math.floor(x / CEL), Math.floor(z / CEL));
  return { grupo, alturaEm, postes, liberar() { for (const x of liberar) x.dispose(); } };
}

/* =========================================================
   O CENÁRIO FEITO NO BLENDER (21/12/2026)
   O dono: "É melhor usar as imagens atuais só como modelo pra se
   inspirar em refazer a cena do zero, construindo todos os detalhes da
   cena na mão (...). Use blender pra construí-los." As cenas saem de
   ferramentas/blender/ (rua.py: três ruas — bairro, comércio, favela),
   e a ficha de cada uma (dados/cenas_blender.js) traz a máscara, a
   altura de cada célula, o piso e os postes. O modelo é um GLB com
   Draco num módulo à parte, importado só quando a briga abre ali.
   ========================================================= */
const DECODER_DRACO = new URL('../../js/lib/three-0.160.0/draco/', import.meta.url).href;
let _carregador = null;
function carregador() {
  if (_carregador) return _carregador;
  const draco = new DRACOLoader(); draco.setDecoderPath(DECODER_DRACO);
  _carregador = new GLTFLoader(); _carregador.setDRACOLoader(draco);
  return _carregador;
}
/* a grade linha a linha, `valor*vezes` (a altura em dm, o piso em cm) */
function lerGrade(txt, cols, rows) {
  const a = new Float32Array(cols * rows);
  String(txt || '').split(';').forEach((linha, r) => {
    if (r >= rows) return;
    let k = 0;
    for (const p of linha.split(',')) {
      const i = p.indexOf('*'), v = +(i < 0 ? p : p.slice(0, i)), n = i < 0 ? 1 : +p.slice(i + 1);
      a.fill(v, r * cols + k, r * cols + Math.min(cols, k + n)); k += n;
    }
  });
  return a;
}
/* O CHÃO SEM REPETIÇÃO (o dono, 22/12/2026: "As texturas no chão estão muito
   repetidas, corrija"). A textura do chão repete a cada poucos metros; aqui
   cada ladrilho dela é espelhado ao acaso (em u, em v ou nos dois — a textura
   emenda sem costura de qualquer jeito, e as juntas da calçada e do piso
   continuam alinhadas) e uma mancha larga de tom (o ruído em duas escalas,
   pela posição no mundo) clareia e encarde o chão em manchas de 10 a 40 m. */
const CHAO = /^(asfalto|calcada|intertravado|terra|grama|paralelepipedo|viela|quadra|quadra_az|concreto)(\.\d+)?$/;
function chaoSemRepeticao(mat) {
  mat.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vMundoChao;')
      .replace('#include <worldpos_vertex>', '#include <worldpos_vertex>\nvMundoChao = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vMundoChao;
float hChao(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float rChao(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hChao(i), hChao(i + vec2(1, 0)), f.x), mix(hChao(i + vec2(0, 1)), hChao(i + vec2(1, 1)), f.x), f.y);
}`)
      .replace('#include <map_fragment>', `#ifdef USE_MAP
  vec2 uvC = vMapUv, cel = floor(uvC), fr = fract(uvC);
  vec2 sg = vec2(hChao(cel) > 0.5 ? -1.0 : 1.0, hChao(cel + 17.3) > 0.5 ? -1.0 : 1.0);
  fr = mix(fr, 1.0 - fr, step(sg, vec2(0.0)));
  vec2 gx = dFdx(uvC) * sg, gy = dFdy(uvC) * sg;
  vec4 sampledDiffuseColor = textureGrad(map, fr, gx, gy);
  vec2 pm = vMundoChao.xz / ${M.toFixed(1)};
  float mancha = rChao(pm / 23.0) * 0.65 + rChao(pm / 7.0) * 0.35;
  sampledDiffuseColor.rgb *= mix(0.78, 1.14, mancha);
  diffuseColor *= sampledDiffuseColor;
#endif`);
  };
  mat.customProgramCacheKey = () => 'chaoSemRepeticao';
}
/* A SUPERFÍCIE FOSCA SAI MAIS BARATA (dono, 28/12/2026: "otimização da renderização [...] sem perder tanta qualidade"). O asfalto, a parede e a
   telha passavam pelo material completo, que em cada ponto da tela busca o reflexo do céu numa textura e calcula o brilho de cada luz; em
   coisa fosca isso vira só uma claridade. A claridade do céu cabe em nove cores (harmônicos esféricos), calculadas uma vez da mesma foto, e o
   brilho rasante, num clarinho fixo. A cor e o relevo da foto ficam. O que é liso ou de metal (carro, vidro, placa) segue no material completo. */
const CEU = { sh: Array.from({ length: 9 }, () => new THREE.Vector3()), forca: { value: 0 } };
function luzDoCeu(img) {
  const L = 128, A = 64, c = document.createElement('canvas'); c.width = L; c.height = A;
  const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, L, A);
  const D = x.getImageData(0, 0, L, A).data, b = new Array(9), v = new THREE.Vector3(), cor = new THREE.Color(); let peso = 0;
  for (const q of CEU.sh) q.set(0, 0, 0);
  for (let j = 0; j < A; j++) for (let i = 0; i < L; i++) {
    /* (o contrário de `equirectUv`, do Three.js) */
    const fi = ((i + 0.5) / L - 0.5) * 2 * Math.PI, y = Math.sin((0.5 - (j + 0.5) / A) * Math.PI), h = Math.sqrt(1 - y * y), k = (j * L + i) * 4;
    v.set(Math.cos(fi) * h, y, Math.sin(fi) * h); cor.setRGB(D[k] / 255, D[k + 1] / 255, D[k + 2] / 255, THREE.SRGBColorSpace);
    THREE.SphericalHarmonics3.getBasisAt(v, b); peso += h;
    for (let n = 0; n < 9; n++) { CEU.sh[n].x += cor.r * b[n] * h; CEU.sh[n].y += cor.g * b[n] * h; CEU.sh[n].z += cor.b * b[n] * h; }
  }
  for (const q of CEU.sh) q.multiplyScalar(4 * Math.PI / peso);
}
/* (com mapa de aspereza, vale a média dele: o canal verde, lido numa cópia de 8 × 8) */
const asperezas = new WeakMap();
function aspereza(m) {
  const t = m.roughnessMap, img = t && t.image;
  if (!img) return m.roughness;
  if (!asperezas.has(img)) {
    let v = 0;
    try { const c = document.createElement('canvas'); c.width = c.height = 8; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, 8, 8); const D = x.getImageData(0, 0, 8, 8).data; for (let i = 1; i < D.length; i += 4) v += D[i]; v /= 64 * 255; } catch (e) {}
    asperezas.set(img, v);
  }
  return m.roughness * asperezas.get(img);
}
const FOSCO = m => m.isMeshStandardMaterial && m.metalness < 0.2 && aspereza(m) >= 0.53;
function fosco(m) {
  const n = new THREE.MeshLambertMaterial({ color: m.color, map: m.map, normalMap: m.normalMap, emissive: m.emissive, emissiveMap: m.emissiveMap, emissiveIntensity: m.emissiveIntensity,
    alphaTest: m.alphaTest, transparent: m.transparent, opacity: m.opacity, vertexColors: m.vertexColors, side: m.side, depthWrite: m.depthWrite, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits });
  n.name = m.name; n.alphaMap = m.alphaMap; n.aoMap = m.aoMap; n.aoMapIntensity = m.aoMapIntensity; if (m.normalScale) n.normalScale.copy(m.normalScale);
  const antes = m.customProgramCacheKey() === 'chaoSemRepeticao' ? m.onBeforeCompile : null;
  n.onBeforeCompile = sh => {
    if (antes) antes(sh);
    sh.uniforms.ceuSH = { value: CEU.sh }; sh.uniforms.ceuForca = CEU.forca;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 ceuSH[9];\nuniform float ceuForca;')
      .replace('#include <specularmap_fragment>', '#include <specularmap_fragment>\ndiffuseColor.rgb = diffuseColor.rgb * 0.97 + 0.022;')
      .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\nif (ceuForca > 0.0) irradiance += max(vec3(0.0), getLightProbeIrradiance(ceuSH, normal)) * ceuForca;');
  };
  n.customProgramCacheKey = () => 'fosco' + (antes ? '+chaoSemRepeticao' : '');
  return n;
}
/* O MATERIAL DO MODO SEM PLACA: a mesma foto e a mesma luz (o céu, o sol, a claridade de cima), mas calculada em cada canto da malha; no ponto da
   tela fica só a foto vezes a luz, com uma amostra da sombra. As lâmpadas da rua, de noite, entram por distância */
const LUZ = { hemiCeu: { value: new THREE.Color() }, hemiChao: { value: new THREE.Color() }, solCor: { value: new THREE.Color() }, solRumo: { value: new THREE.Vector3(0, 1, 0) },
  posteCor: { value: new THREE.Color() }, posteEm: { value: Array.from({ length: 5 }, () => new THREE.Vector4(0, -1e6, 0, 0)) }, deNoite: { value: 0 } };
function deProcessador(m, chao) {
  const n = new THREE.MeshLambertMaterial({ color: m.color, map: m.map, emissive: m.emissive, emissiveMap: m.emissiveMap, emissiveIntensity: m.emissiveIntensity, alphaTest: m.alphaTest, transparent: m.transparent,
    opacity: m.opacity, vertexColors: m.vertexColors, side: m.side, depthWrite: m.depthWrite, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits });
  n.name = m.name; n.alphaMap = m.alphaMap;
  /* (o que era liso ou de metal perde o reflexo; um pouco de claro no lugar, senão o carro e o vidro escurecem) */
  const claro = (m.metalness > 0.2 ? 0.05 : 0.022).toFixed(3);
  n.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, LUZ, { ceuSH: { value: CEU.sh }, ceuForca: CEU.forca });
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
uniform vec3 ceuSH[9]; uniform float ceuForca; uniform vec3 hemiCeu, hemiChao, solCor, solRumo; varying vec3 vClaro, vSol, vOnde;
vec3 doCeu(vec3 n) { return ceuSH[0] * 0.886227 + ceuSH[1] * 1.023328 * n.y + ceuSH[2] * 1.023328 * n.z + ceuSH[3] * 1.023328 * n.x + ceuSH[4] * 0.858086 * n.x * n.y + ceuSH[5] * 0.858086 * n.y * n.z
  + ceuSH[6] * (0.743125 * n.z * n.z - 0.247708) + ceuSH[7] * 0.858086 * n.x * n.z + ceuSH[8] * 0.429043 * (n.x * n.x - n.y * n.y); }`)
      .replace('#include <fog_vertex>', `#include <fog_vertex>
{ vec3 nm = normalize(mat3(modelMatrix) * objectNormal);
  vSol = solCor * max(dot(nm, solRumo), 0.0) * RECIPROCAL_PI;
  vClaro = (mix(hemiChao, hemiCeu, nm.y * 0.5 + 0.5) + max(doCeu(nm), vec3(0.0)) * ceuForca) * RECIPROCAL_PI;
  vOnde = (modelMatrix * vec4(transformed, 1.0)).xyz; }`);
    const de = sh.fragmentShader.indexOf('#include <normal_fragment_begin>'), fim = '#include <aomap_fragment>', ate = sh.fragmentShader.indexOf(fim) + fim.length;
    sh.fragmentShader = (sh.fragmentShader.slice(0, de) + `
  diffuseColor.rgb = diffuseColor.rgb * 0.97 + ${claro};
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
  float aoSol = receiveShadow ? getShadow(directionalShadowMap[0], directionalLightShadows[0].shadowMapSize, directionalLightShadows[0].shadowBias, 1.0, vDirectionalShadowCoord[0]) : 1.0;
  #else
  float aoSol = 1.0;
  #endif
  vec3 luz = vClaro + vSol * aoSol;
  if (deNoite > 0.5) for (int i = 0; i < 5; i++) { vec3 d = posteEm[i].xyz - vOnde; float q = dot(d, d) * posteEm[i].w, c = clamp(1.0 - q * q, 0.0, 1.0); luz += posteCor * (c * c * 0.62); }
  reflectedLight.indirectDiffuse = diffuseColor.rgb * luz;` + sh.fragmentShader.slice(ate))
      .replace('#include <common>', '#include <common>\nvarying vec3 vClaro, vSol, vOnde; uniform vec3 posteCor; uniform vec4 posteEm[5]; uniform float deNoite;');
  };
  n.customProgramCacheKey = () => 'processador' + claro;
  return n;
}
/* SEM PLACA, O CENÁRIO EM PEDAÇOS DE 60 M: as malhas vêm em quadras de 120 m, e bastava um canto dentro da câmera pra quadra toda ser calculada, ponto por
   ponto. Cortadas, o que está atrás ou do lado da câmera não custa nada. Os pontos são os mesmos (só a lista de triângulos é dividida). Com placa não
   compensa: seriam mais desenhos por quadro */
function emPedacos(raiz) {
  const L = 60 * M, v = new THREE.Vector3(), todas = [];
  raiz.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.geometry.index && o.geometry.index.count >= 900 && !o.geometry.groups.length) todas.push(o); });
  for (const o of todas) {
    const g = o.geometry, ix = g.index, p = g.attributes.position, b = new Map();
    g.computeBoundingSphere(); if (g.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() < 30 * M) continue;
    for (let i = 0; i < ix.count; i += 3) {
      v.fromBufferAttribute(p, ix.getX(i)).applyMatrix4(o.matrixWorld);
      const k = Math.floor(v.x / L) + '|' + Math.floor(v.z / L); let l = b.get(k); if (!l) b.set(k, l = []);
      l.push(ix.getX(i), ix.getX(i + 1), ix.getX(i + 2));
    }
    if (b.size < 2) continue;
    for (const l of b.values()) {
      const n = new THREE.BufferGeometry(); for (const k in g.attributes) n.setAttribute(k, g.attributes[k]);
      n.setIndex(p.count < 65536 ? new THREE.Uint16BufferAttribute(l, 1) : new THREE.Uint32BufferAttribute(l, 1));
      const cx = new THREE.Box3(); for (const q of l) cx.expandByPoint(v.fromBufferAttribute(p, q)); n.boundingBox = cx; n.boundingSphere = cx.getBoundingSphere(new THREE.Sphere());
      const m = new THREE.Mesh(n, o.material); m.name = o.name; m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale); o.parent.add(m);
    }
    o.parent.remove(o);
  }
}
async function montarCenarioBlender(F, anisotropia) {
  const mod = await import('../dados/' + F.modelo + '?v=dd907bc762');
  const txt = atob(mod.default), bin = new Uint8Array(txt.length);
  for (let i = 0; i < txt.length; i++) bin[i] = txt.charCodeAt(i);
  const gltf = await new Promise((ok, erro) => carregador().parse(bin.buffer, '', ok, erro));
  const grupo = new THREE.Group(), raiz = gltf.scene;
  raiz.scale.setScalar(M); grupo.add(raiz);
  const liberar = [], acesas = [], trocas = new Map();
  /* o Lambert no lugar do PBR (o celular agradece); a lâmpada guarda o brilho pra noite */
  const lambert = m => {
    if (trocas.has(m)) return trocas.get(m);
    if (VISUAL_NOVO) {
      /* (o PBR do glTF fica: a cor, o relevo e a aspereza da foto, o céu refletindo) */
      m.side = THREE.DoubleSide; m.envMapIntensity = 0.4;
      if (m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > 0.01) acesas.push(m);
      /* (a filtragem fina é das mais caras: inteira no chão, que se vê de raspão; metade na parede; nenhuma no relevo, onde não se nota) */
      for (const k of ['map', 'normalMap', 'roughnessMap']) if (m[k]) { m[k].anisotropy = k !== 'map' ? 1 : CHAO.test(m.name || '') || /^foto/.test(m.name || '') ? anisotropia : Math.min(2, anisotropia); liberar.push(m[k]); }
      if (m.map && CHAO.test(m.name || '')) chaoSemRepeticao(m);
      if (PROC) for (const k of ['map', 'emissiveMap']) if (m[k]) { m[k].anisotropy = 1; m[k].minFilter = THREE.LinearMipmapNearestFilter; m[k].needsUpdate = true; }
      const n = PROC ? deProcessador(m) : FOSCO(m) && !COMPLETO ? fosco(m) : m;
      if (n !== m) { const i = acesas.indexOf(m); if (i >= 0) acesas[i] = n; m.dispose(); }
      liberar.push(n); trocas.set(m, n);
      return n;
    }
    const n = new THREE.MeshLambertMaterial({ color: m.color, map: m.map || null, side: THREE.DoubleSide, alphaTest: m.alphaTest || 0, transparent: false });
    if (m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > 0.01) { n.emissive.copy(m.emissive); acesas.push(n); }
    if (n.map) { n.map.anisotropy = anisotropia; liberar.push(n.map); }
    if (n.map && CHAO.test(m.name || '')) chaoSemRepeticao(n);
    liberar.push(n); m.dispose(); trocas.set(m, n);
    return n;
  };
  if (PROC) { raiz.updateMatrixWorld(true); emPedacos(raiz); }
  raiz.traverse(o => {
    if (!o.isMesh) return;
    o.material = Array.isArray(o.material) ? o.material.map(lambert) : lambert(o.material);
    if (VISUAL_NOVO) o.castShadow = o.receiveShadow = true;
    /* (a camada 1 é a da passada de fundo, `pintar`: o que é inteiro, sem folha recortada nem vidro) */
    if (![].concat(o.material).some(m => m.alphaTest > 0 || m.transparent || m.depthWrite === false)) o.layers.enable(1);
    liberar.push(o.geometry);
  });
  raiz.updateMatrixWorld(true);
  raiz.traverse(o => { o.matrixAutoUpdate = false; });
  /* (sem placa, o mato da calçada e a folha solta somem a mais de 45 m) */
  const mato = []; if (PROC) raiz.traverse(o => { if (o.isMesh && [].concat(o.material).some(m => m.alphaTest > 0)) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const e = o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld); if (e.center.y < 1.2 * M) mato.push([o, e]); } });
  const COLS = Math.round(F.largura / F.celula), ROWS = Math.round(F.altura / F.celula), C = F.celula;
  const alt = lerGrade(F.alturas, COLS, ROWS), piso = lerGrade(F.pisos, COLS, ROWS);
  const cel = (g, x, z) => {
    const k = Math.max(0, Math.min(COLS - 1, Math.floor(x / C))), r = Math.max(0, Math.min(ROWS - 1, Math.floor(z / C)));
    return g[r * COLS + k];
  };
  const postes = (F.postes || []).map(([x, z, lx, lz]) => ({ x, z, lx, lz, ly: 7.25 * M }));
  return {
    grupo, postes, acesas, blender: true, ondas: ondasDe(raiz, M),
    alturaEm: (x, z) => cel(alt, x, z) / 10 * M,
    pisoEm: (x, z) => cel(piso, x, z) / 100 * M,
    peloLonge(c) { for (const [o, e] of mato) o.visible = e.distanceToPoint(c.position) < 45 * M; },
    liberar() { for (const x of liberar) x.dispose(); }
  };
}
/* as variações de cada cena do jogo (a "rua" tem três) */
const VARIANTES = {};
for (const [id, f] of Object.entries(CENAS)) { if (f.arredores) continue; const k = f.familia || f.base; (VARIANTES[k] = VARIANTES[k] || []).push(id); }
/* a ficha vira cena do jogo: o que é da cena-base (o gatilho, a saída, os textos) fica */
function registrarCenas() {
  const T = window.TO && TO.dados && TO.dados.cenas;
  if (!T) return;
  for (const [id, f] of Object.entries(CENAS)) {
    if (f.arredores) { registrarArredores(id, f, T); continue; }
    if (T[id] || !T[f.base]) continue;
    T[id] = Object.assign({}, T[f.base], {
      id, blender: id, largura: f.largura, altura: f.altura, celula: f.celula, imagem: f.imagem, mascara: f.mascara,
      spawns: f.spawns, entradas: f.entradas, fugas: f.fugas, pmPostos: f.pmPostos,
      blocos: [], poligonos: { caminhavel: [], bloqueio: [] }, grades: [], varais: [], enfeites: [], foto: true
    }, f.textos || {});
  }
}

/* OS ARREDORES DE VERDADE EM 3D (o Castelão, 22/12/2026): a cena do Blender (o chão, os prédios do mapa onde estão, o estádio)
   vale pra cada variação da cena de fora do estádio (quem é mandante muda os bondes, as entradas e as fugas). Os marcadores
   vêm da cena 2D de verdade, ampliados pros 13 px/m do 3D e postos na célula andável mais perto da planta nova (que é mais
   fiel: não se anda no terreno das casas nem através de cerca). O resto da cena (soFora, os textos) fica como é. */
function gradeDeAndar(txt, cols) {
  const linhas = String(txt || '').split(';'), g = new Uint8Array(linhas.length * cols);
  linhas.forEach((l, r) => { let k = 0, v = 0; for (const n of l.split(',')) { const c = +n || 0; if (v) g.fill(1, r * cols + k, r * cols + k + c); k += c; v ^= 1; } });
  return g;
}
function registrarArredores(id, f, T) {
  const AR = (TO.dados && TO.dados.arredoresReais) || {};
  const C = f.celula, cols = Math.round(f.largura / C), rows = Math.round(f.altura / C);
  let anda = null;
  const livre = p => {
    anda = anda || gradeDeAndar(f.mascara, cols);
    const c0 = Math.floor(p.x / C), r0 = Math.floor(p.y / C), ok = (r, c) => r >= 0 && r < rows && c >= 0 && c < cols && anda[r * cols + c];
    if (ok(r0, c0)) return p;
    for (let raio = 1; raio < 60; raio++)
      for (let dr = -raio; dr <= raio; dr++)
        for (let dc = -raio; dc <= raio; dc++) {
          if (Math.max(Math.abs(dr), Math.abs(dc)) !== raio || !ok(r0 + dr, c0 + dc)) continue;
          return Object.assign({}, p, { x: (c0 + dc + 0.5) * C, y: (r0 + dr + 0.5) * C });
        }
    return p;
  };
  for (const [k, R] of Object.entries(AR)) {
    if (k.split('@')[0] !== f.base) continue;
    const nome = id + k.slice(f.base.length);
    if (T[nome]) continue;
    const e = M / (R.escala || M), xy = v => Math.round(v * e);
    const ponto = p => Object.assign({}, p, { x: xy(p.x), y: xy(p.y) }, p.raio ? { raio: xy(p.raio) } : {});
    T[nome] = Object.assign({}, R, {
      blender: id, largura: f.largura, altura: f.altura, celula: C, escala: M, imagem: f.imagem, mascara: f.mascara,
      spawns: (R.spawns || []).map(p => livre(ponto(p))), entradas: (R.entradas || []).map(p => livre(ponto(p))),
      fugas: (R.fugas || []).map(p => livre(ponto(p))), pmPostos: (R.pmPostos || []).map(p => livre(ponto(p))),
      /* (um lugar da arquibancada por bonde, pelo nome do spawn; `raio` e `dir` ali são rumos, não medidas) */
      assentos: R.assentos && Object.fromEntries(Object.entries(R.assentos).map(([s, q]) => [s, Object.assign({}, q, { x: xy(q.x), y: xy(q.y), prof: xy(q.prof || 0) })])),
      filas: (R.filas || []).map(q => Object.assign({}, q, { pontos: (q.pontos || []).map(([x, y]) => [xy(x), xy(y)]), espessura: xy(q.espessura || 8) })),
      grades: (R.grades || []).map(g => Object.assign({}, g, { de: ponto(g.de), ate: ponto(g.ate), espessura: xy(g.espessura || 8) })),
      poligonos: { caminhavel: [], bloqueio: [] }, blocos: [], foto: true
    });
  }
}

/* =========================================================
   O PALCO
   ========================================================= */
function criarPalco(B, motor) {
  let montado = false, renderer = null, tela = null, cvJogo = null;
  const cena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(55, 1, 0.3 * M, 260 * M), camera = cam;
  const hemi = new THREE.HemisphereLight('#b8c8d8', '#4a4036', 1.6);
  const sol = new THREE.DirectionalLight('#fff1dc', 2.0);
  sol.position.set(-0.5, 1, -0.35);
  cena.add(hemi, sol, sol.target);
  /* A PASSADA DE FUNDO (28/12/2026): antes de pintar, o cenário vai uma vez só com a distância, sem cor. Aí a parede que está atrás de outra
     não é mais pintada inteira pra depois ser coberta: um quarto a menos de trabalho, e a imagem é a mesma, ponto por ponto. Só no
     computador: o chip do celular já separa o que está escondido sozinho, e lá ela só somaria */
  const deFundo = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false, fog: false });
  function pintar(cam = camera) {
    if (CELULAR || (PROC && PARAM.get('fundo') !== '1') || !VISUAL_NOVO || !cenario || !cenario.blender || COMPLETO) { renderer.render(cena, cam); return; }
    const camadas = cam.layers.mask, ceuDeFundo = cena.background, sombra = renderer.shadowMap.needsUpdate, sozinha = renderer.shadowMap.autoUpdate;
    renderer.shadowMap.autoUpdate = renderer.shadowMap.needsUpdate = false;
    cam.layers.set(1); cena.overrideMaterial = deFundo; cena.background = null;
    renderer.render(cena, cam);
    cam.layers.mask = camadas; cena.overrideMaterial = null; cena.background = ceuDeFundo;
    renderer.shadowMap.autoUpdate = sozinha; renderer.shadowMap.needsUpdate = sombra;
    renderer.autoClearDepth = false; renderer.render(cena, cam); renderer.autoClearDepth = true;
  }
  /* O BORRÃO DE QUEM CORRE (o visual novo, no computador): quando o que a câmera segue passa de uns 5 m/s, a cena vai pra
     uma textura e volta pra tela borrada pra fora do meio — o meio fica nítido, as bordas esticam, como nos jogos de rua */
  const _alvoAnt = new THREE.Vector3(); let borrao = 0, rtBorrao = null, telaBorrao = null;
  const camBorrao = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  function borrar(dt) {
    const v = _alvoAnt.lengthSq() ? orb.alvo.distanceTo(_alvoAnt) / M / Math.max(dt, 1e-3) : 0;
    _alvoAnt.copy(orb.alvo);
    /* (de 5 a 9 m/s vai de nada ao máximo; acima de 25 é a câmera pulando de lugar, não alguém correndo) */
    const quer = v > 25 ? 0 : Math.max(0, Math.min(1, (v - 5) / 4));
    borrao += (quer - borrao) * Math.min(1, dt * 4);
    if (borrao < 0.04) return false;
    const tam = renderer.getDrawingBufferSize(new THREE.Vector2());
    if (!rtBorrao) {
      rtBorrao = new THREE.WebGLRenderTarget(tam.x, tam.y, { type: THREE.HalfFloatType, samples: 4 });
      telaBorrao = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
        uniforms: { t: { value: rtBorrao.texture }, k: { value: 0 } }, depthTest: false, depthWrite: false,
        vertexShader: 'varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
        fragmentShader: `uniform sampler2D t; uniform float k; varying vec2 vUv;
void main() {
  vec2 c = vec2(0.5, 0.55), d = vUv - c; vec3 s = vec3(0.0);
  for (int i = 0; i < 10; i++) s += texture2D(t, c + d * (1.0 - k * float(i) / 9.0)).rgb;
  gl_FragColor = vec4(s / 10.0, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}` }));
      telaBorrao.frustumCulled = false;
    }
    if (rtBorrao.width !== tam.x || rtBorrao.height !== tam.y) rtBorrao.setSize(tam.x, tam.y);
    telaBorrao.material.uniforms.k.value = borrao * 0.025;
    renderer.setRenderTarget(rtBorrao); pintar(); renderer.setRenderTarget(null);
    renderer.render(telaBorrao, camBorrao);
    return true;
  }
  /* (o visual novo: o rumo do sol, a sombra dele num quadrado de 70 m em volta do líder, o céu de foto) */
  const rumoSol = new THREE.Vector3(-0.5, 1, -0.35).normalize();
  let ceu = null, ceuEnv = null, sombrasEm = 0, sombraEm = null, quadroLonge = 0;
  if (VISUAL_NOVO && comSombra()) {
    const lado = PROC ? 48 : QUALIDADE === 'alta' ? 35 : 25, px = QUALIDADE === 'alta' ? 2048 : 1024;
    sol.castShadow = true; sol.shadow.mapSize.set(px, px);
    const sc = sol.shadow.camera; sc.left = sc.bottom = -lado * M; sc.right = sc.top = lado * M; sc.near = 1 * M; sc.far = 200 * M; sc.updateProjectionMatrix();
    sol.shadow.bias = PROC ? -0.0012 : -0.0004; sol.shadow.normalBias = (PROC ? 0.14 : 0.03) * M; sol.shadow.radius = 4;
  }
  /* as luzes dos postes (sempre as mesmas cinco: mudar a conta de luzes recompila tudo) */
  const LUZES = [];
  for (let i = 0; i < 5; i++) { const l = new THREE.PointLight('#ffb46a', 0, 24 * M, 0); cena.add(l); LUZES.push(l); }
  /* (as luzes também na camada da passada de fundo: se a conta delas mudasse entre as duas passadas, o Three.js refaria todo material a cada quadro) */
  for (const l of [hemi, sol, ...LUZES]) l.layers.enable(1);
  const brilhos = [];
  let texBrilho = null;
  const bonecos = B.entrarEm(cena, {
    escala: ESCALA_BONECO,
    pos: (x, y, d) => { PB.x = x; PB.y = (d && d.alt != null ? d.alt : 0) + (cenario && cenario.pisoEm ? cenario.pisoEm(x, y) : 0); PB.z = y; return PB; },
    rumo: d => d.rumo,
    camera: cam, alturaTela: () => (tela && tela.clientHeight) || innerHeight
  });
  const PB = { x: 0, y: 0, z: 0 };
  let cenario = null, cenaFeita = null, noite = false;
  /* a câmera */
  const orb = { az: 0, el: VISTAS.perto.el, dist: VISTAS.perto.dist, zoom: 1, alvo: new THREE.Vector3(), distReal: VISTAS.perto.dist, mexeuEm: -99, pronta: false };
  let modo = 'perto';

  const J = () => (window.TO && TO.diaJogo && TO.diaJogo.J) || null;
  const ladoDoJogador = j => { const Cb = TO.diaJogo && TO.diaJogo.combate; return j && Cb && Cb.ladoDoJogador ? Cb.ladoDoJogador(j) : 'mandante'; };
  function lider(j) {
    if (!j) return null;
    const l = ladoDoJogador(j), de = d => d.lado === l && d.vivo && !d.sumiu && !d.entrou;
    return j.discos.find(d => d.lider && de(d)) || j.discos.find(de) || null;
  }

  /* ---------- o arrasto e a roda (no canvas do jogo, que pega o mouse) ---------- */
  let arrasto = null;
  const aoDescer = e => {
    if (!montado || e.button > 0) return;
    arrasto = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  const aoMover = e => {
    if (!arrasto || e.pointerId !== arrasto.id) return;
    const dx = e.clientX - arrasto.x, dy = e.clientY - arrasto.y;
    arrasto.x = e.clientX; arrasto.y = e.clientY;
    orb.az -= dx * 0.0065;
    orb.el = Math.max(0.08, Math.min(1.35, orb.el + dy * 0.004));
    orb.mexeuEm = performance.now() / 1000;
  };
  const aoSoltar = e => { if (arrasto && e.pointerId === arrasto.id) arrasto = null; };
  const aoRodar = e => { if (!montado) return; orb.zoom = Math.max(0.45, Math.min(2.4, orb.zoom * Math.exp(e.deltaY * 0.0015))); };

  /* (sem placa, a nitidez começa no meio e anda pros dois lados: `NITIDEZ` é quanto de cada lado da tela é desenhado) */
  const NITIDEZ = [0.36, 0.45, 0.55, 0.7, 0.85, 1], GUARDADA = 'to.briga3d.nitidez';
  let degrau = 1, tetoDoDegrau = 5;
  if (PROC) try { const g = JSON.parse(localStorage.getItem(GUARDADA) || 'null'); if (g && Date.now() - g.em < 6048e5 && NITIDEZ[g.n]) degrau = g.n; } catch (e) {}
  let nitidez = PROC ? +PARAM.get('nitidez') || NITIDEZ[degrau] : 1;
  function ajustarTela() {
    if (!tela || !cvJogo) return;
    const w = cvJogo.offsetWidth, h = cvJogo.offsetHeight;
    tela.style.left = cvJogo.offsetLeft + 'px'; tela.style.top = cvJogo.offsetTop + 'px';
    tela.style.width = w + 'px'; tela.style.height = h + 'px';
    const pr = PROC ? nitidez : Math.min(window.devicePixelRatio || 1, QUALIDADE === 'minima' ? 1 : innerWidth < 800 ? 1.25 : 1.5) * nitidez;
    if (renderer.getPixelRatio() !== pr) renderer.setPixelRatio(pr);
    const sz = renderer.getSize(new THREE.Vector2());
    if (w && h && (sz.x !== w || sz.y !== h)) { renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  }

  /* ---------- o cenário da cena (quando a foto chega) ---------- */
  let pedido = null;
  /* (a briga escolheu a cena: o modelo já começa a descomprimir enquanto o jogo monta) */
  function pedirCenario(id) {
    if (pedido && pedido.id === id) return;
    const aniso = renderer ? Math.min(4, renderer.capabilities.getMaxAnisotropy()) : 4;
    pedido = { id, p: montarCenarioBlender(CENAS[id], aniso) };
    pedido.p.catch(() => {});
  }
  const semBlender = new Set();
  function trocarCenario() {
    const A = TO.diaJogo.arredores, D = A && A.D;
    if (!D || D === cenaFeita) return;
    const F = D.blender && !semBlender.has(D.blender) && CENAS[D.blender];
    if (F) {
      if (cenario) { cena.remove(cenario.grupo); cenario.liberar(); cenario = null; }
      cenaFeita = D;
      pedirCenario(D.blender);
      const meu = pedido; pedido = null;
      meu.p.then(c => {
        if (cenaFeita !== D) { c.liberar(); return; }
        cenario = c; cena.add(c.grupo); clima(J());
      }).catch(e => {
        /* sem o modelo (o decodificador não veio?): a cena sobe da foto, como as outras */
        console.error('briga 3D, o cenário do Blender:', e);
        semBlender.add(D.blender); if (cenaFeita === D) cenaFeita = null;
      });
      clima(J());
      return;
    }
    /* a foto (ou a pintura da cena desenhada): espera a foto carregar */
    if (D.imagem && !A.imagemOk) return;
    const foto = document.createElement('canvas'); foto.width = A.W; foto.height = A.H;
    A.desenharFundo(foto.getContext('2d'));
    if (cenario) { cena.remove(cenario.grupo); cenario.liberar(); cenario = null; }
    try { cenario = montarCenario(A, foto); cena.add(cenario.grupo); }
    catch (e) { console.error('briga 3D, o cenário:', e); }
    cenaFeita = D;
    clima(J());
  }
  /* o dia, o fim de tarde e a noite: pela hora da briga */
  function clima(j) {
    const min = j && typeof j.horaIni === 'number' ? j.horaIni : 18 * 60, h = (min / 60) % 24;
    noite = h >= 18.6 || h < 5.5;
    const tarde = !noite && h >= 16.5;
    const fundo = noite ? '#0b0f16' : tarde ? '#b9aea4' : '#a9bccb';
    cena.background = new THREE.Color(fundo);
    cena.fog = new THREE.Fog(fundo, (noite ? 22 : 45) * M, (noite ? 70 : 150) * M);
    if (VISUAL_NOVO) {
      /* (a névoa de distância, da cor do horizonte; de dia o céu de foto no fundo e refletindo) */
      cena.fog = new THREE.FogExp2(noite ? '#0b0f16' : tarde ? '#d6c7b6' : '#c3cfdb', (noite ? 0.016 : 0.0065) / M);
      if (!noite && ceu) cena.background = ceu;
      cena.environment = noite ? null : ceuEnv;
      CEU.forca.value = !noite && ceuEnv ? 0.4 : 0;
    }
    hemi.color.set(noite ? '#4a5a78' : tarde ? '#dfe0e6' : '#c4d4e4'); hemi.groundColor.set(noite ? '#16130f' : '#4a4036');
    hemi.intensity = noite ? 0.55 : tarde ? 1.45 : 1.6;
    sol.color.set(noite ? '#8aa0c8' : tarde ? '#ffd2a0' : '#fff1dc');
    sol.intensity = noite ? 0.35 : tarde ? 1.6 : 2.0;
    sol.position.set(tarde ? -1 : -0.5, tarde ? 0.45 : 1, -0.35);
    /* (no visual novo o sol da tarde fica mais alto, uns 35 graus: a sombra das casas pega metade da rua, não a rua toda) */
    if (VISUAL_NOVO && tarde) sol.position.set(-1, 0.78, -0.55);
    rumoSol.copy(sol.position).normalize();
    if (VISUAL_NOVO) { hemi.intensity *= 0.45; sol.intensity *= 1.7; }
    /* (de dia as cinco saem da conta: apagadas, elas ainda eram calculadas em cada ponto da tela) */
    for (const l of LUZES) { l.intensity = noite ? 2.4 : 0; l.visible = noite; }
    LUZ.hemiCeu.value.copy(hemi.color).multiplyScalar(hemi.intensity); LUZ.hemiChao.value.copy(hemi.groundColor).multiplyScalar(hemi.intensity);
    LUZ.solCor.value.copy(sol.color).multiplyScalar(sol.intensity); LUZ.solRumo.value.copy(rumoSol); LUZ.posteCor.value.set('#ffb46a').multiplyScalar(2.4 / Math.PI); LUZ.deNoite.value = noite ? 1 : 0;
    sombraEm = null;
    if (cenario && cenario.acesas) for (const m of cenario.acesas) m.emissiveIntensity = noite ? 1.6 : 0;
    for (const b of brilhos) b.visible = noite;
  }
  /* à noite, as cinco lâmpadas mais perto do que a câmera olha acendem */
  const _lp = [];
  function luzesDosPostes() {
    if (!noite || !cenario) return;
    const P = cenario.postes;
    if (!texBrilho) {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, 'rgba(255,230,190,1)'); g.addColorStop(0.3, 'rgba(255,190,120,.5)'); g.addColorStop(1, 'rgba(255,160,80,0)');
      x.fillStyle = g; x.fillRect(0, 0, 64, 64);
      texBrilho = new THREE.CanvasTexture(c);
    }
    while (brilhos.length < P.length) {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texBrilho, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true }));
      s.scale.set(2.4 * M, 2.4 * M, 1); cena.add(s); brilhos.push(s);
    }
    P.forEach((p, i) => { brilhos[i].position.set(p.lx, (p.ly || 6.85 * M) - 0.1 * M, p.lz); brilhos[i].visible = true; });
    for (let i = P.length; i < brilhos.length; i++) brilhos[i].visible = false;
    _lp.length = 0;
    for (const p of P) _lp.push([Math.hypot(p.lx - orb.alvo.x, p.lz - orb.alvo.z), p]);
    _lp.sort((a, b) => a[0] - b[0]);
    LUZES.forEach((l, i) => {
      const p = _lp[i] && _lp[i][1];
      LUZ.posteEm.value[i].set(p ? p.lx : 0, p ? (p.ly || 6.85 * M) - 0.35 * M : -1e6, p ? p.lz : 0, 1 / (24 * M * 24 * M));
      if (!p) { l.intensity = 0; return; }
      l.intensity = 2.4; l.position.set(p.lx, (p.ly || 6.85 * M) - 0.35 * M, p.lz);
    });
  }

  /* ---------- a câmera atrás do líder ---------- */
  const _v = new THREE.Vector3();
  function rumoInicial(j, l) {
    /* de frente pro bonde deles */
    const nl = ladoDoJogador(j), eles = j.discos.filter(d => d.lado !== nl && d.vivo && d.lado !== 'pm');
    if (!eles.length) return Math.PI;
    let x = 0, y = 0; for (const d of eles) { x += d.x; y += d.y; } x /= eles.length; y /= eles.length;
    return Math.atan2(-(x - l.x), -(y - l.y));
  }
  function seguir(j, dt) {
    const l = lider(j);
    const V = VISTAS[modo];
    if (l) {
      if (!orb.pronta) { orb.az = rumoInicial(j, l); orb.alvo.set(l.x, V.mira, l.y); orb.pronta = true; }
      const k = 1 - Math.exp(-dt * 7);
      orb.alvo.x += (l.x - orb.alvo.x) * k; orb.alvo.z += (l.y - orb.alvo.z) * k;
      orb.alvo.y += (V.mira + (l.alt || 0) - orb.alvo.y) * k;
      /* andando pra frente, a câmera volta pra trás dele, devagar (o arrasto manda por 1,5 s) */
      const vx = l.vx || 0, vy = l.vy || 0, vel = Math.hypot(vx, vy);
      if (modo === 'perto' && vel > 12 && performance.now() / 1000 - orb.mexeuEm > 1.5) {
        const az = Math.atan2(-vx, -vy);
        let d = az - orb.az; d = Math.atan2(Math.sin(d), Math.cos(d));
        if (Math.abs(d) < 1.2) orb.az += d * Math.min(1, dt * 0.9);
      }
    }
    /* o tremor (chute forte, bomba, queda do líder) */
    const tr = j && j.fase === 'ativo' ? (j.tremorCam || 0) : 0;
    const sx = tr > 0.03 ? (Math.random() * 2 - 1) * 0.25 * M * tr : 0, sz = tr > 0.03 ? (Math.random() * 2 - 1) * 0.25 * M * tr : 0;
    const dist = V.dist * orb.zoom, el = orb.el;
    const ox = Math.sin(orb.az) * Math.cos(el), oy = Math.sin(el), oz = Math.cos(orb.az) * Math.cos(el);
    /* a parede no caminho: a câmera chega mais perto */
    let livre = dist;
    if (cenario) {
      for (let s = 1; s <= 24; s++) {
        const t = dist * s / 24, x = orb.alvo.x + ox * t, y = orb.alvo.y + oy * t, z = orb.alvo.z + oz * t;
        if (cenario.alturaEm(x, z) + 0.4 * M > y) { livre = Math.max(1.2 * M, t - 0.6 * M); break; }
      }
    }
    orb.distReal = livre < orb.distReal ? livre : orb.distReal + (livre - orb.distReal) * Math.min(1, dt * 2.5);
    const dr = orb.distReal;
    cam.position.set(orb.alvo.x + ox * dr + sx, Math.max(0.5 * M, orb.alvo.y + oy * dr), orb.alvo.z + oz * dr + sz);
    _v.copy(orb.alvo); _v.x += sx * 0.5; _v.z += sz * 0.5;
    cam.lookAt(_v);
    /* (no visual novo quem põe o sol no lugar é o `desenhar`) */
    if (!VISUAL_NOVO) sol.target.position.copy(orb.alvo), sol.position.copy(orb.alvo).add(_v.set(noite ? 60 * M : -60 * M, 90 * M, -40 * M));
  }

  /* ---------- o que o boneco não desenha: o nome do líder, o objetivo, a mira ---------- */
  let rotulo = null, anel = null, mira = null;
  const _p = new THREE.Vector3();
  /* o ponto do mundo no palco: em px do canvas do palco (os rótulos vão
     dentro dele, na mesma camada — fora, a tela cheia da cena os cobria) */
  function naTela(x, y, z) {
    _p.set(x, y, z).project(cam);
    return { x: tela.offsetLeft + (_p.x + 1) / 2 * tela.offsetWidth, y: tela.offsetTop + (1 - _p.y) / 2 * tela.offsetHeight, frente: _p.z < 1 && _p.z > -1 };
  }
  const noPalco = el => { el.style.position = 'absolute'; el.style.zIndex = '4'; (tela.parentElement || document.body).appendChild(el); return el; };
  function desenharLider(j) {
    const l = lider(j);
    if (!rotulo) return;
    if (!l || !l.lider) { rotulo.hidden = true; return; }
    const a = naTela(l.x, (l.alt || 0) + 2.15 * M, l.y);
    if (!a.frente) { rotulo.hidden = true; return; }
    rotulo.hidden = false;
    rotulo.style.left = Math.round(a.x) + 'px'; rotulo.style.top = Math.round(a.y) + 'px';
    const nome = String(l.nome || ''), vida = l.hpMax ? Math.max(0, Math.min(1, l.hp / l.hpMax)) : 1;
    if (rotulo.dataset.nome !== nome) { rotulo.dataset.nome = nome; rotulo.firstChild.textContent = nome; }
    rotulo.lastChild.firstChild.style.width = Math.round(vida * 100) + '%';
  }
  function desenharObjetivo(j) {
    const A = TO.diaJogo.arredores, D = A && A.D, l = ladoDoJogador(j), e = D && (D.entradas || []).find(x => x.lado === l);
    if (!e) { if (anel) anel.visible = false; return; }
    if (!anel) {
      anel = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 40), new THREE.MeshBasicMaterial({ color: '#e0b040', transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false, fog: false }));
      anel.rotation.x = -Math.PI / 2; cena.add(anel);
    }
    const r = Math.max(1.2 * M, (e.raio || 46) * 0.8);
    anel.visible = true; anel.position.set(e.x, 0.08 * M, e.y); anel.scale.set(r, r, 1);
    anel.material.opacity = 0.45 + 0.3 * Math.sin(j.t * 3.2);
  }
  function montarMira() {
    const cor = (c, op) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, fog: false });
    const zona = new THREE.Mesh(new THREE.CircleGeometry(1, 48), cor('#e25028', 0.2));
    const aro = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 64), cor('#ff7846', 0.9));
    for (const m of [zona, aro]) { m.rotation.x = -Math.PI / 2; m.renderOrder = 12; }
    const R = (TO.diaJogo.ponte.alcanceBomba || 210), pts = [];
    for (let i = 0; i <= 72; i++) pts.push(new THREE.Vector3(Math.cos(i / 72 * 2 * Math.PI) * R, 0, Math.sin(i / 72 * 2 * Math.PI) * R));
    const alcance = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color: '#ffffff', transparent: true, opacity: 0.4, dashSize: 0.35 * M, gapSize: 0.45 * M, depthWrite: false, fog: false }));
    alcance.computeLineDistances(); alcance.renderOrder = 12;
    const arco = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(33 * 3), 3)),
      new THREE.LineDashedMaterial({ color: '#ffdc5a', transparent: true, opacity: 0.95, dashSize: 0.25 * M, gapSize: 0.18 * M, depthWrite: false, fog: false }));
    arco.frustumCulled = false; arco.renderOrder = 13;
    const g = new THREE.Group(); g.add(zona, aro, alcance, arco); cena.add(g);
    const dica = document.createElement('div');
    dica.className = 'j3d-mira'; dica.hidden = true;
    dica.textContent = 'clique joga · 3 joga · Esc cancela';
    noPalco(dica);
    return { g, zona, aro, alcance, arco, dica };
  }
  function desenharMira(j) {
    const Pt = TO.diaJogo && TO.diaJogo.ponte, m = Pt && Pt.mira, l = m && lider(j);
    if (!m || !l || !l.lider) { if (mira) { mira.g.visible = false; mira.dica.hidden = true; } return; }
    if (!mira) mira = montarMira();
    mira.g.visible = true;
    const raio = Pt.raioBomba || 92, pul = 0.5 + 0.5 * Math.sin(performance.now() / 140), y = 0.08 * M;
    mira.zona.position.set(m.x, y, m.y); mira.zona.scale.set(raio, raio, 1); mira.zona.material.opacity = 0.14 + 0.1 * pul;
    mira.aro.position.set(m.x, y + 0.01, m.y); mira.aro.scale.set(raio, raio, 1); mira.aro.material.opacity = 0.65 + 0.3 * pul;
    mira.alcance.position.set(l.x, y, l.y);
    const P = mira.arco.geometry.attributes.position, y0 = 1.5 * M, dist = Math.hypot(m.x - l.x, m.y - l.y), h = Math.max(1.2 * M, dist * 0.3);
    for (let i = 0; i <= 32; i++) { const k = i / 32; P.setXYZ(i, l.x + (m.x - l.x) * k, y0 + (y - y0) * k + 4 * h * k * (1 - k), l.y + (m.y - l.y) * k); }
    P.needsUpdate = true; mira.arco.geometry.computeBoundingSphere(); mira.arco.computeLineDistances();
    const t = naTela(m.x + Math.sin(orb.az) * raio, y, m.y + Math.cos(orb.az) * raio);
    mira.dica.hidden = !t.frente;
    if (t.frente) { mira.dica.style.left = Math.round(t.x) + 'px'; mira.dica.style.top = Math.round(t.y + 8) + 'px'; }
  }

  /* ---------- A BRIGA QUE NÃO ANDA DESCE A QUALIDADE (28/12/2026) ----------
     Os arredores do Castelão e do Maracanã abrem em 3D em todo aparelho. A média de 3 segundos de cena abaixo de 25 quadros por segundo desce
     um nível; a carga da cena, a aba escondida e a troca de nível não contam. Só desce: subir de volta daria um vaivém na tela. */
  function bonecosDoNivel() { const n = FIGURAS[QUALIDADE] || 0; if (n && !(B.cfg.tetoFiguras > 0 && B.cfg.tetoFiguras <= n)) B.cfg.tetoFiguras = n; }
  function descerPara(q) {
    if (q === QUALIDADE || !NIVEIS.includes(q)) return;
    console.warn('briga 3D: de ' + QUALIDADE + ' pra ' + q + ' (a briga não andava)');
    QUALIDADE = q;
    if (!comSombra()) { sol.castShadow = false; if (renderer) renderer.shadowMap.enabled = false; }
    else { sol.shadow.mapSize.set(1024, 1024); if (sol.shadow.map) { sol.shadow.map.dispose(); sol.shadow.map = null; } }
    bonecosDoNivel();
    cena.traverse(o => { if (o.isMesh && o.receiveShadow && o.material) for (const m of [].concat(o.material)) m.needsUpdate = true; });
    try { localStorage.setItem(GUARDADO, JSON.stringify({ n: q, em: Date.now() })); } catch (e) {}
  }
  const vigia = { t: 0, n: 0, ini: 0, folga: 0, antes: 0, semGanho: false };
  function vigiar() {
    const t = performance.now(), d = t - vigia.t; vigia.t = t;
    if (FIXA || (PROC && PARAM.get('nitidez'))) return;
    if (!cenario || d > 4000 || document.hidden) { vigia.ini = 0; vigia.folga = t + 2500; return; }
    if (t < vigia.folga) { vigia.ini = 0; return; }
    if (!vigia.ini) { vigia.ini = t; vigia.n = 0; return; }
    vigia.n++;
    const s = (t - vigia.ini) / 1000;
    if (s < 3 || vigia.n < 3) return;
    const fps = vigia.n / s; vigia.ini = 0;
    if (PROC) {
      const era = degrau;
      if (fps < 15 && degrau > 0) { tetoDoDegrau = Math.max(0, degrau - 1); degrau--; }
      else if (fps > 27 && degrau < tetoDoDegrau) degrau++;
      else if (fps < 7 && !degrau && !TESTE) { try { localStorage.setItem(DE_CIMA, String(Date.now())); } catch (e) {} }
      if (era !== degrau) { nitidez = NITIDEZ[degrau]; vigia.folga = t + 800; try { localStorage.setItem(GUARDADA, JSON.stringify({ n: degrau, em: Date.now() })); } catch (e) {} }
      return;
    }
    /* PRIMEIRO A NITIDEZ (28/12/2026): abaixo de 45 quadros a cena é desenhada com menos pontos (85%, depois 70% de cada lado) e esticada: com a tela
       andando mal se nota. Se não ajudou, o que segura não é a placa: volta a nitidez toda e não tenta mais */
    if (vigia.antes) {
      if (fps < vigia.antes * 1.07) { nitidez = 1; vigia.semGanho = true; }
      vigia.antes = 0;
    }
    if (fps < 45 && !vigia.semGanho && nitidez > 0.71) { vigia.antes = fps; nitidez = nitidez > 0.9 ? 0.85 : 0.7; vigia.folga = t + 600; return; }
    if (fps < 8 && QUALIDADE === 'minima' && !TESTE) { try { localStorage.setItem(DE_CIMA, String(Date.now())); } catch (e) {} }
    if (fps >= 25 || QUALIDADE === 'minima') return;
    descerPara(NIVEIS[NIVEIS.indexOf(QUALIDADE) - 1]);
    vigia.folga = t + 2500;
  }
  bonecosDoNivel(); if (PROC) B.cfg.nivelLeve = true;

  /* ---------- a tela → o tabuleiro ---------- */
  const frenteDaCamera = () => { const fx = -Math.sin(orb.az), fz = -Math.cos(orb.az); return { fx, fz, rx: -fz, rz: fx }; };
  const ray = new THREE.Raycaster(), plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), _n = new THREE.Vector2(), _hit = new THREE.Vector3();

  const R = {
    MODOS: [{ nome: 'perto', rot: 'câmera atrás do líder' }, { nome: 'alto', rot: 'a briga do alto' }],
    get ativo() { return montado; },
    get qualidade() { return QUALIDADE + (nitidez < 1 ? ' ' + Math.round(nitidez * 100) + '%' : ''); },
    montar(cv) {
      if (!cv || !cv.parentElement) return false;
      try {
        if (!renderer) {
          tela = document.createElement('canvas');
          tela.id = 'djBriga3d';
          tela.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;display:block;image-rendering:auto';
          renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: !PROC, powerPreference: 'high-performance' });
          renderer.outputColorSpace = THREE.SRGBColorSpace;
          if (VISUAL_NOVO) {
            renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.9;
            renderer.shadowMap.enabled = comSombra(); renderer.shadowMap.type = PROC ? THREE.BasicShadowMap : THREE.PCFSoftShadowMap;
            new THREE.TextureLoader().load('img/ceu_dia.jpg?v=dd907bc762', t => {
              t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; ceu = t;
              luzDoCeu(t.image); const pm = new THREE.PMREMGenerator(renderer); ceuEnv = pm.fromEquirectangular(t).texture; pm.dispose();
              clima(J());
            });
          }
        }
      } catch (e) { console.warn('briga 3D sem WebGL:', e); renderer = null; tela = null; return false; }
      cvJogo = cv;
      if (tela.parentElement !== cv.parentElement) cv.parentElement.insertBefore(tela, cv.nextSibling);
      tela.hidden = false;
      montado = true; orb.pronta = false; orb.zoom = 1; modo = 'perto'; orb.el = VISTAS.perto.el; orb.distReal = VISTAS.perto.dist;
      cv.addEventListener('pointerdown', aoDescer);
      addEventListener('pointermove', aoMover);
      addEventListener('pointerup', aoSoltar); addEventListener('pointercancel', aoSoltar);
      cv.addEventListener('wheel', aoRodar, { passive: true });
      document.body.classList.add('briga3d');
      rotulo = document.createElement('div');
      rotulo.className = 'j3d-lider'; rotulo.hidden = true;
      rotulo.innerHTML = '<span></span><i><b></b></i>';
      noPalco(rotulo);
      bonecos.limpar();
      return true;
    },
    desenhar(j, o) {
      if (!montado || !renderer) return;
      const dt = Math.min(0.1, (o && o.dt) || 0.016);
      vigiar();
      ajustarTela();
      trocarCenario();
      if (cenario && cenario.ondas) cenario.ondas(performance.now() / 1000);
      if (cenario && cenario.peloLonge && ++quadroLonge % 12 === 1) cenario.peloLonge(cam);
      if (j) {
        seguir(j, dt);
        luzesDosPostes();
        try { bonecos.atualizar(j, dt); } catch (e) { console.error('briga 3D, os bonecos:', e); }
        desenharLider(j); desenharObjetivo(j); desenharMira(j);
      }
      if (VISUAL_NOVO) {
        /* (a sombra acompanha o que a câmera olha; os bonecos novos ganham sombra de tempos em tempos) */
        if (PROC) {
          /* (sem placa: a sombra é só do cenário, que não anda, e a mesma serve enquanto a câmera não sai do meio dela) */
          if (!sombraEm || !cenario || sombraEm.c !== cenario || sombraEm.p.distanceTo(orb.alvo) > 14 * M) {
            sombraEm = { c: cenario, p: orb.alvo.clone() };
            sol.target.position.copy(orb.alvo); sol.position.copy(orb.alvo).addScaledVector(rumoSol, 90 * M);
            renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
          }
          pintar(); return;
        }
        sol.target.position.copy(orb.alvo); sol.position.copy(orb.alvo).addScaledVector(rumoSol, 90 * M);
        if (++sombrasEm % 30 === 1) cena.traverse(o => {
          if (!o.isMesh || o.castShadow || o.isSprite) return;
          /* (a argola no chão, o rótulo e o que é transparente não fazem sombra, e eram metade dos desenhos dela) */
          const m = Array.isArray(o.material) ? o.material[0] : o.material;
          if (m && !m.isMeshBasicMaterial && !m.isShaderMaterial && !m.transparent) o.castShadow = true;
        });
        /* a sombra é refeita um quadro sim, um não: ninguém percebe, e ela é quase metade do que se desenha */
        renderer.shadowMap.autoUpdate = false; if (sombrasEm % 2) renderer.shadowMap.needsUpdate = true;
        if (QUALIDADE === 'alta' && borrar(dt)) return;
      }
      pintar();
    },
    vetorDoTeclado(t) {
      let dx = 0, dy = 0;
      if (t['a'] || t['arrowleft']) dx--;
      if (t['d'] || t['arrowright']) dx++;
      if (t['w'] || t['arrowup']) dy--;
      if (t['s'] || t['arrowdown']) dy++;
      if (!dx && !dy) return null;
      const q = R.deltaDaTela(dx, dy), m = Math.hypot(q.x, q.y) || 1;
      return { x: q.x / m, y: q.y / m };
    },
    /* (px de tela: x pra direita, y pra baixo) → o tabuleiro: pra cima da tela é pra onde a câmera olha */
    deltaDaTela(dx, dy) {
      const { fx, fz, rx, rz } = frenteDaCamera();
      return { x: rx * dx - fx * dy, y: rz * dx - fz * dy };
    },
    pontoDaTela(sx, sy) {
      if (!montado || !tela) return null;
      const r = tela.getBoundingClientRect();
      if (!r.width || !r.height) return null;
      _n.set((sx - r.left) / r.width * 2 - 1, -((sy - r.top) / r.height * 2 - 1));
      ray.setFromCamera(_n, cam);
      if (!ray.ray.intersectPlane(plano, _hit)) return null;
      return { x: _hit.x, y: _hit.z };
    },
    trocarCamera() {
      modo = modo === 'perto' ? 'alto' : 'perto';
      orb.el = VISTAS[modo].el; orb.zoom = 1;
      return modo;
    },
    limparDeCima() {
      if (!montado) return;
      montado = false;
      document.body.classList.remove('briga3d');
      if (cvJogo) { cvJogo.removeEventListener('pointerdown', aoDescer); cvJogo.removeEventListener('wheel', aoRodar); }
      removeEventListener('pointermove', aoMover); removeEventListener('pointerup', aoSoltar); removeEventListener('pointercancel', aoSoltar);
      arrasto = null;
      if (tela) tela.hidden = true;
      if (rotulo) { rotulo.remove(); rotulo = null; }
      if (mira) { mira.dica.remove(); cena.remove(mira.g); mira.g.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) x.material.dispose(); }); mira = null; }
      try { bonecos.limpar(); } catch (e) { console.error('briga 3D:', e); }
      /* o cenário fica guardado: a próxima briga no mesmo lugar abre na hora */
    },
    pedirCenario,
    /* (os testes) */
    get _dbg() { return { cena, cam, orb, renderer, cenario, bonecos, clima, pintar, get modo() { return modo; } }; }
  };
  return R;
}

/* =========================================================
   A PORTA: o jogo pergunta (`TO.jogo3d.palcoDe`) e o palco responde
   ========================================================= */
window.TO = window.TO || {};
let palco = null;
const pronto = (async () => {
  /* a instância dos bonecos só deste palco (o `&palco=` faz o navegador carregar outro módulo) */
  const B = await import('./bonecos3_cena.js?v=dd907bc762&palco=briga3d');
  B.cfg.afinarCelulas = 72;
  const motor = criarMotor(MOVIMENTOS, OSSOS);
  B.cfg.gravado = (c, f, d, J, dt) => motor.aplicar(c, f, d, J, dt);
  palco = criarPalco(B, motor);
  return palco;
})().catch(e => { console.error('a briga em 3D não carregou:', e); return null; });

TO.jogo3d = TO.jogo3d || {};
const ultima = {};
TO.jogo3d.palcoDe = (local, config) => {
  if (!palco || !ligado()) return null;
  { const motivo = porQueDeCima(); if (motivo) { recadoDeCima(); return null; } }
  let id = local === 'rua-livre' ? 'rua' : String(local || '');
  /* (a briga nos arredores de um estádio que tem os arredores de verdade em 3D: a cena dele, na variação do mandante) */
  if ((!id || id === 'arredores') && config && config.estadioLP) {
    registrarCenas();
    const lp = String(config.estadioLP), base = lp.split('@')[0];
    const achada = Object.entries(CENAS).find(([, c]) => c.arredores && c.base === base);
    const nome = achada && achada[0] + lp.slice(base.length);
    if (nome && TO.dados.cenas[nome]) {
      try { palco.pedirCenario(achada[0]); } catch (e) { console.error(e); }
      return { renderizador: palco, local: nome, falhou() { console.warn('os arredores em 3D não montaram: a cena de cima'); } };
    }
  }
  if (!CENAS_3D.test(id) && !CENAS[id] && !VARIANTES[id]) return null;
  /* a cena que tem variação feita no Blender sorteia uma (sem repetir a última); `?cena3d=rua-b` escolhe */
  registrarCenas();
  const vs = (VARIANTES[id] || []).filter(v => TO.dados.cenas[v]);
  if (vs.length) {
    let pedida = null;
    try { pedida = new URLSearchParams(location.search).get('cena3d'); } catch (e) {}
    const resto = vs.length > 1 ? vs.filter(v => v !== ultima[id]) : vs;
    const v = vs.includes(pedida) ? pedida : resto[Math.floor(Math.random() * resto.length)];
    ultima[id] = v; id = v;
    try { palco.pedirCenario(v); } catch (e) { console.error(e); }
  }
  const D = TO.dados && TO.dados.cenas && TO.dados.cenas[id];
  if (!D || !(D.imagem || D.pintura)) return null;
  return { renderizador: palco, local: id, falhou() { console.warn('a briga em 3D não montou: a cena de cima'); } };
};
TO.jogo3d.briga3d = { pronto, placa, get palco() { return palco; } };
/* (as cenas do Blender entram já: a pista é local do jogo, e o 2D também abre nela) */
registrarCenas();
/* (pra outro palco usar o mesmo modo sem placa: o estádio por dentro, `estadio3d.js`. Importar com o mesmo `?v=` do jogo, senão carrega outra cópia) */
export { placa, PROC, CEU, LUZ, luzDoCeu, deProcessador, emPedacos };
