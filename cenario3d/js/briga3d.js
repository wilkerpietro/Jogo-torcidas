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
import { criarBarras } from './barras_vida.js?v=f3ef1d39cc';
import { OSSOS, MOVIMENTOS } from '../dados/movimentos_cmu.js?v=f3ef1d39cc';
import { criarMotor } from './movimentos3d.js?v=f3ef1d39cc';
import { GLTFLoader } from './GLTFLoader.js?v=f3ef1d39cc';
import { ondasDe } from './ondas3d.js?v=f3ef1d39cc';
import { DRACOLoader } from './DRACOLoader.js?v=f3ef1d39cc';
import { folhaDosPanos } from './panos3d.js?v=f3ef1d39cc';
import { folhasDaParede, coresDaCasa } from './paredes3d.js?v=f3ef1d39cc';
import { vizinhanca, horizonte } from './horizonte3d.js?v=f3ef1d39cc';
import { CENAS } from '../dados/cenas_blender.js?v=f3ef1d39cc';
import { ehSalao, cenarioDoSalao } from './salao3d.js?v=f3ef1d39cc';
import { criarEsticador } from './esticador3d.js?v=f3ef1d39cc';
import { juntarRua, corBarata, aquecerRua } from './rua_junta3d.js?v=f3ef1d39cc';
import { fichaDaChegada, montarNaHora, adiantar } from './chegada3d.js?v=f3ef1d39cc';

const M = 13;                         // px do tabuleiro por metro
const ANDAR = 3.0 * M;                // a altura de um andar
const LOTE = 8.5 * M;                 // a largura de um lote de casa
const ESCALA_BONECO = 0.82;           // o boneco com ~1,75 m nesta escala
/* as câmeras: a distância (px), a inclinação (rad) e a altura do ponto olhado (px) */
const VISTAS = { perto: { dist: 15 * M, el: 0.42, mira: 1.55 * M }, alto: { dist: 26 * M, el: 0.95, mira: 0.8 * M } };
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
const FIGURAS = { multidao: 45, minima: 28, processador: 9 };      // (sem placa eram 16, com a câmera a 7 m do líder; a que mostra o bonde todo fica a uns 19)
const CENAS_3D = /^(rua|bar|sede|subsede|rua-media|rua-nobre|praca|treta-[a-z]+|bairro-[a-z0-9-]+|emb-[a-z]+)$/;

const ligado = () => {
  try {
    const q = new URLSearchParams(location.search).get('briga3d');
    if (q != null) return q !== '0';
    return localStorage.getItem('to.briga3d') !== '0';
  } catch (e) { return true; }
};

/* NENHUMA BRIGA VOLTA PRA VISTA DE CIMA (dono, 28/12/2026: "existem cenas que ainda não são geradas em 3d, precisamos corrigir isso"). Até aqui,
   três segundos abaixo de 7 quadros desligavam o 3D por uma semana: um engasgo do computador bastava. A marca antiga é apagada */
try { for (const k of ['to.briga3d.decima', 'to.briga3d.decima2']) localStorage.removeItem(k); } catch (e) {}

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
  /* A PICHAÇÃO (o muro do bairro): em uma fachada de cada três, cada uma com a sua letra, a sua altura e a sua cor
     (o mesmo rabisco se repetia em todo muro — 23/12/2026) */
  if (Math.floor(semente / 17) % 3 === 0) {
    const nomes = ['ZIKA', 'TREM', 'RV 13', 'KZK', 'VIDA', 'DZ7', 'NÓIS', 'PIVETE', '100 DÓ', 'SKP', 'OS+1', 'VULTO'], tintas = ['#141414', '#141414', '#7c1f1f', '#1f3f7c', '#e9e6dc'];
    c.save(); c.translate(14 + r(6) * 70, H / 2 + 46 + r(7) * 12); c.rotate((r(8) - 0.5) * 0.12); c.scale(0.62 + r(9) * 0.3, 1.15 + r(21) * 0.5);
    c.globalAlpha = 0.85; c.lineWidth = 1.6; c.lineJoin = 'miter'; c.strokeStyle = tintas[Math.floor(r(5) * tintas.length)];
    c.font = '700 ' + Math.round(15 + r(22) * 8) + 'px Impact, "Arial Narrow", sans-serif'; c.strokeText(nomes[Math.floor(r(23) * nomes.length)], 0, 0);
    c.restore();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  return t;
}

const PRACA_DE_BAIRRO = /^bairro-(m1|m1-rua|n1)$/;
/* o cenário inteiro de uma cena: devolve {grupo, alturaEm(x, y), postes, liberar()} */
function montarCenario(A, foto) {
  const { COLS, ROWS, CEL, W, H } = A, malha = A.malha;
  const grupo = new THREE.Group(); grupo.name = 'cenario da briga';
  const liberar = [];
  /* a foto: o chão e o telhado */
  const tf = new THREE.CanvasTexture(foto);
  tf.colorSpace = THREE.SRGBColorSpace; tf.anisotropy = 8;
  liberar.push(tf);
  const matFoto = new THREE.MeshLambertMaterial({ map: tf }), matChao = new THREE.MeshLambertMaterial({ map: tf });
  paredeQueAbre(matFoto); chaoComGrao(matChao);
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(W, H), matChao);
  chao.rotation.x = -Math.PI / 2; chao.position.set(W / 2, 0, H / 2);
  grupo.add(chao);
  /* fora do tabuleiro: o asfalto até a névoa */
  const fora = new THREE.Mesh(new THREE.PlaneGeometry(W * 8, H * 8), new THREE.MeshLambertMaterial({ color: '#56524b' }));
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
    /* (na praça de bairro, o que está solto no meio — a academia, o quiosque, o espelho d'água — não é fileira de casas) */
    const solto = PRACA_DE_BAIRRO.test(A.D && A.D.id) && x0 > 1 && y0 > 1 && x1 < COLS - 2 && y1 < ROWS - 2;
    if (solto && area >= 20) for (const i of cel) alt[i] = (area < 70 ? 2.6 : 0.8) * M;
    else if (area < 6) for (const i of cel) alt[i] = 1.0 * M;               // o carro, o banco, o guarda-sol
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
  const NV = 9, mats = [], paredes = [];
  for (let v = 0; v < NV; v++) {
    const t = texturaDeFachada(1000 + v * 17); liberar.push(t);
    mats.push(new THREE.MeshLambertMaterial({ map: t })); paredeQueAbre(mats[v]);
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
  /* A VIZINHANÇA (23/12/2026: em volta da cena era um chão preto, e a borda do mapa aparecia): quatro fileiras de casas em
     volta, com a rua de fora aberta onde dá pra andar até a borda, e árvores onde a borda é mato */
  const mato = [];
  {
    const LADO = 9 * M, FUNDO = 11 * M, TELHAS = [[0.55, 0.27, 0.18], [0.47, 0.24, 0.17], [0.42, 0.41, 0.39], [0.36, 0.35, 0.34], [0.5, 0.48, 0.45]];
    const borda = (lado, a, b) => {      // o que é a borda naquele trecho: a parte andável e a parte verde
      let n = 0, anda = 0, verdes = 0;
      const max = lado < 2 ? COLS : ROWS, qual = q => tipo[lado === 0 ? q : lado === 1 ? (ROWS - 1) * COLS + q : lado === 2 ? q * COLS : q * COLS + COLS - 1];
      for (let q = Math.max(0, Math.floor(a / CEL)); q < Math.min(max, Math.ceil(b / CEL)); q++) {
        const i = lado === 0 ? q : lado === 1 ? (ROWS - 1) * COLS + q : lado === 2 ? q * COLS : q * COLS + COLS - 1;
        n++; if (tipo[i] === 0) anda++; else if (tipo[i] === 2) verdes++;
      }
      /* a rua que corre rente à borda não é saída: do outro lado dela também tem casa */
      const meio = Math.max(0, Math.min(max - 1, Math.floor((a + b) / 2 / CEL)));
      if (anda > n * 0.25 && !qual(meio)) { let p = meio, u = meio; while (p > 0 && !qual(p - 1)) p--; while (u < max - 1 && !qual(u + 1)) u++; if ((u - p) * CEL > 26 * M) anda = 0; }
      return n ? [anda / n, verdes / n] : [0, 0];
    };
    const casa = (x0, z0, x1, z1, sem) => {
      const h0 = hash(sem, 41), h = (h0 < 0.45 ? 1 : h0 < 0.88 ? 2 : 3) * ANDAR + 0.4 * M, P = paredes[Math.floor(hash(sem, 43) * NV)];
      for (const [a, b, n] of [[[x1, z0], [x0, z0], [0, 0, -1]], [[x0, z1], [x1, z1], [0, 0, 1]], [[x0, z0], [x0, z1], [-1, 0, 0]], [[x1, z1], [x1, z0], [1, 0, 0]]]) {
        const u = Math.hypot(b[0] - a[0], b[1] - a[1]) / LARG_TEX;
        const o = quad(P.p, P.u, P.n, [a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], h, b[1]], [a[0], h, a[1]], [0, 0], [u, 0], [u, h / ALT_TEX], [0, h / ALT_TEX], n);
        P.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
      }
      const o = baixos.p.length / 3, cc = TELHAS[Math.floor(hash(sem, 47) * TELHAS.length)];
      baixos.p.push(x0, h, z1, x1, h, z1, x1, h, z0, x0, h, z0);
      for (let q = 0; q < 4; q++) { baixos.c.push(...cc); baixos.n.push(0, 1, 0); }
      baixos.i.push(o, o + 1, o + 2, o, o + 2, o + 3);
    };
    let sem = 7000;
    for (let lado = 0; lado < 4; lado++) {
      const comp2 = lado < 2 ? W : H, n = Math.round((comp2 + FUNDO * 8) / LADO), ini = -FUNDO * 4;
      for (let k = 0; k < n; k++) {
        const a = ini + k * LADO, b = a + LADO, dentroDoLado = b > 0 && a < comp2;
        /* (os cantos são de quem corre deitado) */
        if (lado >= 2 && !dentroDoLado) continue;
        const [anda, verdes] = dentroDoLado ? borda(lado, a, b) : [0, 0];
        if (anda > 0.25) continue;
        for (let f = 0; f < 4; f++) {
          sem++;
          const d0 = 1.6 * M + f * FUNDO + (f > 1 ? 7 * M : 0), d1 = d0 + FUNDO - 2 * M;
          if (verdes > 0.4 && f < 2) { mato.push({ lado, a: a + LADO * hash(sem, 3), d: d0 + FUNDO * 0.4 * hash(sem, 5), s: sem }); continue; }
          if (lado === 0) casa(a, -d1, b - 0.1 * M, -d0, sem); else if (lado === 1) casa(a, H + d0, b - 0.1 * M, H + d1, sem);
          else if (lado === 2) casa(-d1, a, -d0, b - 0.1 * M, sem); else casa(W + d0, a, W + d1, b - 0.1 * M, sem);
        }
      }
    }
  }
  /* O POSTO (23/12/2026: a cena do posto não tinha posto): a cobertura em cima das bombas, os pilares e o totem na calçada */
  if (A.D && A.D.id === 'emb-posto') {
    const cx = 776, cz = 522, lar = 620, fun = 210, alto = 6.2 * M, bloco = (x, y, z, l, h, f, cor) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(l, h, f), new THREE.MeshLambertMaterial({ color: cor })); paredeQueAbre(m.material); m.position.set(x, y, z); grupo.add(m); return m;
    };
    bloco(cx, alto, cz, lar, 0.25 * M, fun, '#e8e6df');
    bloco(cx, alto + 0.45 * M, cz + fun / 2, lar, 1.0 * M, 0.2 * M, '#b3261e'); bloco(cx, alto + 0.45 * M, cz - fun / 2, lar, 1.0 * M, 0.2 * M, '#b3261e');
    bloco(cx - lar / 2, alto + 0.45 * M, cz, 0.2 * M, 1.0 * M, fun, '#e9b52a'); bloco(cx + lar / 2, alto + 0.45 * M, cz, 0.2 * M, 1.0 * M, fun, '#e9b52a');
    for (const x of [606, 946]) for (const dx of [-60, 60]) {
      bloco(x + dx, alto / 2, cz, 0.4 * M, alto, 0.4 * M, '#d9d6cc');
      bloco(x + dx * 0.55, 1.0 * M, cz, 0.7 * M, 1.7 * M, 0.55 * M, '#c23a2c'); bloco(x + dx * 0.55, 1.45 * M, cz, 0.74 * M, 0.45 * M, 0.59 * M, '#20262b');
    }
    const c = document.createElement('canvas'); c.width = 128; c.height = 256; const q = c.getContext('2d');
    q.fillStyle = '#b3261e'; q.fillRect(0, 0, 128, 256); q.fillStyle = '#e9b52a'; q.fillRect(0, 84, 128, 10);
    q.fillStyle = '#fff'; q.textAlign = 'center'; q.font = '900 34px Impact, sans-serif'; q.fillText('POSTO', 64, 38); q.fillText('24 H', 64, 74);
    q.font = '700 24px sans-serif'; ['GAS  5,89', 'ETA  3,99', 'DIE  6,05'].forEach((x, k) => q.fillText(x, 64, 134 + k * 42));
    const tt = new THREE.CanvasTexture(c); tt.colorSpace = THREE.SRGBColorSpace; liberar.push(tt);
    const to = bloco(500, 4.6 * M, 852, 2.0 * M, 4.0 * M, 0.35 * M, '#ffffff'); to.material.map = tt; bloco(500, 1.3 * M, 852, 0.4 * M, 2.6 * M, 0.3 * M, '#8d8a82');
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
    const mb = new THREE.MeshLambertMaterial({ vertexColors: true }); paredeQueAbre(mb);
    grupo.add(new THREE.Mesh(g, mb));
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
  { let vi = -1; for (let i = 0; i < N && vi < 0; i++) if (tipo[i] === 2 && lum(i) <= 95) vi = i;
    if (vi >= 0) for (const a of mato) { const fora = a.lado % 2 ? (a.lado === 1 ? H : W) + a.d : -a.d;
      arvores.push({ x: a.lado < 2 ? a.a : fora, z: a.lado < 2 ? fora : a.a, i: vi, h: (6 + hash(a.s, 9) * 4) * M }); } }
  if (arvores.length) {
    const tronco = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.14 * M, 0.2 * M, 1, 6), new THREE.MeshLambertMaterial({ color: '#4a3a2c' }), arvores.length); copaQueAbre(tronco.material);
    const copa = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshLambertMaterial({ color: '#ffffff', flatShading: true }), arvores.length * 2); copaQueAbre(copa.material);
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
  return { grupo, alturaEm, postes, abre: true, liberar() { for (const x of liberar) x.dispose(); } };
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
/* O GRÃO DO CHÃO (23/12/2026): a foto de cima, esticada no tamanho da cena, ficava lisa e borrada de perto; a pedrinha e a
   mancha do asfalto entram por cima dela, sem textura nova */
function chaoComGrao(mat) {
  mat.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundoChao;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvMundoChao = (modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vMundoChao;
float hGrao(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float rGrao(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(hGrao(i), hGrao(i + vec2(1, 0)), f.x), mix(hGrao(i + vec2(0, 1)), hGrao(i + vec2(1, 1)), f.x), f.y); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
  { vec2 pm = vMundoChao.xz / ${M.toFixed(1)}; float perto = 1.0 - smoothstep(0.02, 0.12, length(fwidth(pm)));
    diffuseColor.rgb *= 1.0 + perto * ((rGrao(pm * 14.0) - 0.5) * 0.34 + (rGrao(pm * 5.0) - 0.5) * 0.16) + (rGrao(pm * 0.6) - 0.5) * 0.14; }`);
  };
  mat.customProgramCacheKey = () => 'chaoComGrao';
}
/* A COPA QUE ABRE (22/12/2026): com a câmera longe, a árvore da praça tapava o líder. A folha que está entre a câmera e o
   bonde some numa roda em volta dele, aos tufos. `janela`: o centro na tela (px), o raio (px) e a profundidade do líder */
const janela = { value: new THREE.Vector4(0, 0, 0, 0) };
const FOLHA = /^(folh|copa)/;      // (as cenas do gerador novo chamam a folha de `copa`)
/* (a copa abre aos tufos: a folha colada na câmera some inteira) */
const JANELA_GLSL = `
bool naJanela(vec3 lugar, float fundo) {
  if (fundo > janela.w) return false;
  if (fundo < janela.w * 0.55) return true;
  float d = distance(gl_FragCoord.xy, janela.xy) / max(1.0, janela.z);
  vec3 q = floor(lugar / 7.0);
  return d + fract(sin(dot(q, vec3(12.99, 78.23, 37.72))) * 43758.5) * 0.35 < 1.1;
}`;
function copaQueAbre(mat) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.janela = janela;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vLugar; varying float vFundo;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvLugar = (modelMatrix * vec4(transformed, 1.0)).xyz;\n#ifdef USE_INSTANCING\nvLugar = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;\n#endif\nvFundo = -mvPosition.z;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLugar; varying float vFundo; uniform vec4 janela;' + JANELA_GLSL)
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (naJanela(vLugar, vFundo)) discard;');
  };
  mat.customProgramCacheKey = () => 'copaQueAbre';
}
/* a parede e o telhado da cena de foto abrem do mesmo jeito, mas num corte redondo e limpo (aos tufos, a parede virava caco) */
function paredeQueAbre(mat) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.janela = janela;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vFundo;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvFundo = -mvPosition.z;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFundo; uniform vec4 janela;')
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
{ float dj = distance(gl_FragCoord.xy, janela.xy) / max(1.0, janela.z), gj = fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584))));
  if (vFundo < janela.w - gj * 45.0 && (dj + gj * 0.22 < 1.15 || vFundo < janela.w * 0.3)) discard; }`);
  };
  mat.customProgramCacheKey = () => 'paredeQueAbre';
}
/* O TETO QUE SOME (23/12/2026): na cena de dentro (o bar), o que fica por cima do salão vem com o material `teto_*`. Quando o
   líder chega perto do prédio ele some em grão, por meio segundo, e volta quando ele se afasta */
function tetoQueSome(mat, some) {
  mat.onBeforeCompile = sh => {
    sh.uniforms.some = some;
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float some;')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (some > 0.0 && fract(52.98 * fract(dot(gl_FragCoord.xy, vec2(0.0671, 0.00584)))) < some) discard;');
  };
  mat.customProgramCacheKey = () => 'tetoQueSome';
}
/* (a cor pura do escudo estoura ou vira buraco na parede: o preto sobe um pouco e o branco desce) */
function tintaDaParede(alvo, c) {
  alvo.set(c); const h = alvo.getHSL({});
  alvo.setHSL(h.h, Math.min(h.s, 0.75), Math.max(0.05, Math.min(0.72, h.l)));
}
/* O PISO XADREZ NAS CORES DA DONA (dono, 23/12/2026: "Prefiro que a cor do piso mude de acordo com a cor da torcida"): a cor mais
   escura numa pedra e a mais clara na outra, as duas mais calmas que a parede, pro boneco não sumir em cima. Duas cores
   de claridade parecida (o vermelho e o preto, o azul e o verde): a clara puxa mais pro creme, senão não se vê o xadrez */
function tintaDoPiso(escuras, claras, c1, c2) {
  if (!escuras.length || !c1) return;
  const luz = c => 0.21 * c.r + 0.72 * c.g + 0.07 * c.b, creme = new THREE.Color(0.62, 0.57, 0.48);
  let a = new THREE.Color(c1), b = new THREE.Color(c2 || '#f2f2f2'); if (luz(a) > luz(b)) [a, b] = [b, a];
  for (const c of [a, b]) { const h = c.getHSL({}); c.setHSL(h.h, h.s * 0.72, h.l); }
  if (luz(a) < 0.012) a.lerp(creme, 0.03);
  if (luz(a) > 0.3) a.multiplyScalar(0.3 / luz(a));
  b.lerp(creme, 0.35); for (let i = 0; i < 6 && luz(b) - luz(a) < 0.16; i++) b.lerp(creme, 0.3);
  if (luz(b) > 0.6) b.multiplyScalar(0.6 / luz(b));
  if (luz(b) - luz(a) < 0.16) a.multiplyScalar(0.5);
  for (const m of escuras) m.color.copy(a); for (const m of claras) m.color.copy(b);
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
/* o material que já tem um jeito próprio (a copa que abre, o teto que some, o chão): quem o troca por um mais barato leva o jeito junto */
const temJeito = m => Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey');
const FOSCO = m => m.isMeshStandardMaterial && m.metalness < 0.2 && aspereza(m) >= 0.53;
function fosco(m) {
  const n = new THREE.MeshLambertMaterial({ color: m.color, map: m.map, normalMap: m.normalMap, emissive: m.emissive, emissiveMap: m.emissiveMap, emissiveIntensity: m.emissiveIntensity,
    alphaTest: m.alphaTest, transparent: m.transparent, opacity: m.opacity, vertexColors: m.vertexColors, side: m.side, depthWrite: m.depthWrite, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits });
  n.name = m.name; n.alphaMap = m.alphaMap; n.aoMap = m.aoMap; n.aoMapIntensity = m.aoMapIntensity; if (m.normalScale) n.normalScale.copy(m.normalScale);
  const antes = temJeito(m) ? m.onBeforeCompile : null, jeito = antes ? m.customProgramCacheKey() : '';
  n.onBeforeCompile = sh => {
    if (antes) antes(sh);
    sh.uniforms.ceuSH = { value: CEU.sh }; sh.uniforms.ceuForca = CEU.forca;
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 ceuSH[9];\nuniform float ceuForca;')
      .replace('#include <specularmap_fragment>', '#include <specularmap_fragment>\ndiffuseColor.rgb = diffuseColor.rgb * 0.97 + 0.022;')
      .replace('#include <lights_fragment_maps>', '#include <lights_fragment_maps>\nif (ceuForca > 0.0) irradiance += max(vec3(0.0), getLightProbeIrradiance(ceuSH, normal)) * ceuForca;');
  };
  n.customProgramCacheKey = () => 'fosco+' + jeito;
  return n;
}
/* O MATERIAL DO MODO SEM PLACA: a mesma foto e a mesma luz (o céu, o sol, a claridade de cima), mas calculada em cada canto da malha; no ponto da
   tela fica só a foto vezes a luz, com uma amostra da sombra. As lâmpadas da rua, de noite, entram por distância */
const LUZ = { hemiCeu: { value: new THREE.Color() }, hemiChao: { value: new THREE.Color() }, solCor: { value: new THREE.Color() }, solRumo: { value: new THREE.Vector3(0, 1, 0) },
  posteCor: { value: new THREE.Color() }, posteEm: { value: Array.from({ length: 5 }, () => new THREE.Vector4(0, -1e6, 0, 0)) }, deNoite: { value: 0 } };
/* A LUZ ASSADA (28/12/2026): parede não anda e o sol também não, durante a briga. A luz de cada canto (`luzV`: a claridade em rgb, o quanto o sol pega em a)
   é calculada uma vez, aqui, quando a cena chega ou a hora muda, e o quadro só lê. Eram 8 de 57 ms por quadro. Quem é repetido por instância fica na conta de sempre */
const ASSADA = 2;      // (a claridade vai de 0 a 2 num byte)
function assarLuz(raiz) {
  const v = new THREE.Vector3(), n3 = new THREE.Matrix3(), feitos = new Map(), S = CEU.sh, hc = LUZ.hemiCeu.value, hb = LUZ.hemiChao.value, sr = LUZ.solRumo.value, cf = CEU.forca.value;
  raiz.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || !o.geometry.attributes.normal || ![].concat(o.material).every(m => m.userData.luzV)) return;
    const g = o.geometry, n = g.attributes.normal, e = o.matrixWorld.elements, chave = e.slice(0, 11).map(q => q.toFixed(4)).join();
    let L = feitos.get(n); if (!L) feitos.set(n, L = new Map());
    let a = L.get(chave);
    if (!a) {
      const D = new Uint8Array(n.count * 4), visto = new Map(); n3.setFromMatrix4(o.matrixWorld);
      for (let i = 0; i < n.count; i++) {
        const x = n.getX(i), y = n.getY(i), z = n.getZ(i), k = (Math.round(x * 127) + 128) * 65536 + (Math.round(y * 127) + 128) * 256 + Math.round(z * 127) + 128; let q = visto.get(k);
        if (q === undefined) {
          v.set(x, y, z).applyMatrix3(n3).normalize(); const t = v.y * 0.5 + 0.5, c = [0, 0, 0];
          for (const [p, w] of [['x', 'r'], ['y', 'g'], ['z', 'b']]) {
            const ceu = S[0][p] * 0.886227 + S[1][p] * 1.023328 * v.y + S[2][p] * 1.023328 * v.z + S[3][p] * 1.023328 * v.x + S[4][p] * 0.858086 * v.x * v.y + S[5][p] * 0.858086 * v.y * v.z + S[6][p] * (0.743125 * v.z * v.z - 0.247708) + S[7][p] * 0.858086 * v.x * v.z + S[8][p] * 0.429043 * (v.x * v.x - v.y * v.y);
            c['xyz'.indexOf(p)] = Math.min(255, Math.round((hb[w] + (hc[w] - hb[w]) * t + Math.max(ceu, 0) * cf) / Math.PI / ASSADA * 255));
          }
          visto.set(k, q = [c[0], c[1], c[2], Math.round(Math.max(0, v.dot(sr)) * 255)]);
        }
        D[i * 4] = q[0]; D[i * 4 + 1] = q[1]; D[i * 4 + 2] = q[2]; D[i * 4 + 3] = q[3];
      }
      L.set(chave, a = new THREE.BufferAttribute(D, 4, true));
    }
    /* (a malha que serve a dois lugares virados pra lados diferentes: cada um com a sua luz) */
    if (g.attributes.luzV && g.attributes.luzV !== a && g.userData.luzDe === assarLuz.vez) { const q = new THREE.BufferGeometry(); for (const k in g.attributes) q.setAttribute(k, g.attributes[k]); q.setIndex(g.index); q.boundingBox = g.boundingBox; q.boundingSphere = g.boundingSphere; q.setAttribute('luzV', a); q.userData.luzDe = assarLuz.vez; o.geometry = q; }
    else { g.setAttribute('luzV', a); g.userData.luzDe = assarLuz.vez; }
  });
  assarLuz.vez++;
}
assarLuz.vez = 1;
/* OS FIOS DE LUZ, sem placa: têm 3 cm, menos que um ponto da tela, e viravam pontinhos pretos piscando no céu e na rua. Sai o triângulo comprido e fino que
   está acima de 3 m (o fio, o varal); a grade e o poste ficam */
function semFios(raiz) {
  const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), L = new THREE.Vector3(), Q = new THREE.Vector3(); let fora = 0;
  raiz.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || !o.geometry.index || o.geometry.groups.length) return;
    const ix = o.geometry.index, p = o.geometry.attributes.position, fica = [];
    for (let i = 0; i < ix.count; i += 3) {
      const a = ix.getX(i), b = ix.getX(i + 1), c = ix.getX(i + 2);
      A.fromBufferAttribute(p, a).applyMatrix4(o.matrixWorld);
      if (A.y > 3 * M) {
        B.fromBufferAttribute(p, b).applyMatrix4(o.matrixWorld); C.fromBufferAttribute(p, c).applyMatrix4(o.matrixWorld);
        const m = Math.max(A.distanceToSquared(B), B.distanceToSquared(C), C.distanceToSquared(A)) ** 0.5, area2 = L.subVectors(B, A).cross(Q.subVectors(C, A)).length();
        if (m > 1.2 * M && area2 / m < 0.055 * M && Math.min(A.y, B.y, C.y) > 3 * M) { fora++; continue; }
      }
      fica.push(a, b, c);
    }
    if (fica.length === ix.count) return;
    const g = new THREE.BufferGeometry(); for (const k in o.geometry.attributes) g.setAttribute(k, o.geometry.attributes[k]);
    g.setIndex(p.count < 65536 ? new THREE.Uint16BufferAttribute(fica, 1) : new THREE.Uint32BufferAttribute(fica, 1)); o.geometry = g; if (!fica.length) o.visible = false;
  });
  return fora;
}
/* AS MIUDEZAS, sem placa (28/12/2026): cadeira, bicicleta, lixeira, barra de grade. Juntas são mais da metade dos triângulos da rua, e a mais de 45 m cada uma tem
   dois ou três pontos na tela: custam igual e viram ruído. Aqui cada malha é separada em duas pelo tamanho do pedaço solto (menos de 1,8 m na diagonal é miudeza);
   as miúdas vão pra pedaços de 30 m, e o `peloLonge` esconde os que ficam longe da câmera */
function separarMiudezas(raiz) {
  const v = new THREE.Vector3(), feitas = [];
  raiz.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || !o.geometry.index || o.geometry.groups.length || o.geometry.index.count < 360 || [].concat(o.material).some(m => m.alphaTest > 0 || m.transparent || CHAO.test(m.name || ''))) return;
    const g = o.geometry, ix = g.index, p = g.attributes.position, canto = new Map(), de = new Int32Array(p.count).fill(-1), pai = [], raizDe = i => { while (pai[i] !== i) i = pai[i] = pai[pai[i]]; return i; };
    const c = i => { if (de[i] < 0) { const k = p.getX(i).toFixed(3) + '|' + p.getY(i).toFixed(3) + '|' + p.getZ(i).toFixed(3); let q = canto.get(k); if (q === undefined) { q = pai.length; pai.push(q); canto.set(k, q); } de[i] = q; } return de[i]; };
    for (let i = 0; i < ix.count; i += 3) { const a = raizDe(c(ix.getX(i))), b = raizDe(c(ix.getX(i + 1))); pai[b] = a; pai[raizDe(c(ix.getX(i + 2)))] = a; }
    const caixa = new Map(); for (let i = 0; i < p.count; i++) { if (de[i] < 0) continue; const k = raizDe(de[i]); let q = caixa.get(k); if (!q) caixa.set(k, q = new THREE.Box3()); q.expandByPoint(v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)); }
    const miudo = new Set(); for (const [k, q] of caixa) if (q.getSize(v).length() < 1.8 * M) miudo.add(k);
    const A = [], B = []; for (let i = 0; i < ix.count; i += 3) (miudo.has(raizDe(de[ix.getX(i)])) ? B : A).push(ix.getX(i), ix.getX(i + 1), ix.getX(i + 2));
    if (B.length >= 180) feitas.push([o, A, B]);
  });
  for (const [o, A, B] of feitas) {
    const nova = l => { const q = new THREE.BufferGeometry(); for (const k in o.geometry.attributes) q.setAttribute(k, o.geometry.attributes[k]); q.setIndex(o.geometry.attributes.position.count < 65536 ? new THREE.Uint16BufferAttribute(l, 1) : new THREE.Uint32BufferAttribute(l, 1)); return q; };
    const m = new THREE.Mesh(nova(B), o.material); m.name = o.name; m.userData.miudo = true; m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale); o.parent.add(m);
    if (A.length) o.geometry = nova(A); else o.parent.remove(o);
  }
  raiz.updateMatrixWorld(true);
}
function deProcessador(m, chao) {
  const n = new THREE.MeshLambertMaterial({ color: m.color, map: m.map, emissive: m.emissive, emissiveMap: m.emissiveMap, emissiveIntensity: m.emissiveIntensity, alphaTest: m.alphaTest, transparent: m.transparent,
    opacity: m.opacity, vertexColors: m.vertexColors, side: m.side, depthWrite: m.depthWrite, polygonOffset: m.polygonOffset, polygonOffsetFactor: m.polygonOffsetFactor, polygonOffsetUnits: m.polygonOffsetUnits });
  n.name = m.name; n.alphaMap = m.alphaMap;
  /* (o que era liso ou de metal perde o reflexo; um pouco de claro no lugar, senão o carro e o vidro escurecem) */
  /* (`exato`, na arquibancada: a cor é a do jogo assistido, sem esse claro) */
  const claro = (chao === 'exato' ? 0 : m.metalness > 0.2 ? 0.05 : 0.022).toFixed(3), cheia = chao === 'exato' ? '1.0' : '0.97', atras = chao === 'exato' && m.side === THREE.DoubleSide;      // (`atras`: a peça de duas faces vista pelas costas, o forro e a cadeira, recebe a luz do outro lado, como no Three)
  /* (o que abre em volta do líder continua abrindo; o chão sem repetição fica de fora, que é conta em cada ponto) */
  const jeito = temJeito(m) ? m.customProgramCacheKey() : '', antes = jeito && jeito !== 'chaoSemRepeticao' ? m.onBeforeCompile : null, assada = chao === 'assada';
  if (assada) n.userData.luzV = true;
  n.onBeforeCompile = sh => {
    if (antes) antes(sh);
    Object.assign(sh.uniforms, LUZ, { ceuSH: { value: CEU.sh }, ceuForca: CEU.forca });
    if (assada) sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
attribute vec4 luzV; uniform vec3 solCor; varying vec3 vClaro, vSol, vOnde;`)
      .replace('#include <fog_vertex>', `#include <fog_vertex>
vClaro = luzV.rgb * ${ASSADA.toFixed(1)}; vSol = solCor * luzV.a * RECIPROCAL_PI; vOnde = (modelMatrix * vec4(transformed, 1.0)).xyz;`);
    else sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
uniform vec3 ceuSH[9]; uniform float ceuForca; uniform vec3 hemiCeu, hemiChao, solCor, solRumo; varying vec3 vClaro, vSol, vOnde;
vec3 doCeu(vec3 n) { return ceuSH[0] * 0.886227 + ceuSH[1] * 1.023328 * n.y + ceuSH[2] * 1.023328 * n.z + ceuSH[3] * 1.023328 * n.x + ceuSH[4] * 0.858086 * n.x * n.y + ceuSH[5] * 0.858086 * n.y * n.z
  + ceuSH[6] * (0.743125 * n.z * n.z - 0.247708) + ceuSH[7] * 0.858086 * n.x * n.z + ceuSH[8] * 0.429043 * (n.x * n.x - n.y * n.y); }`)
      .replace('#include <fog_vertex>', `#include <fog_vertex>
{ ${chao === 'exato' ? `
  #ifdef USE_INSTANCING
  vec3 nm = normalize(mat3(modelMatrix) * mat3(instanceMatrix) * objectNormal);
  #else
  vec3 nm = normalize(mat3(modelMatrix) * objectNormal);
  #endif` : 'vec3 nm = normalize(mat3(modelMatrix) * objectNormal);'}
  vSol = solCor * max(dot(nm, solRumo), 0.0) * RECIPROCAL_PI;
  vClaro = (mix(hemiChao, hemiCeu, nm.y * 0.5 + 0.5) + max(doCeu(nm), vec3(0.0)) * ceuForca) * RECIPROCAL_PI;
  vOnde = (modelMatrix * vec4(transformed, 1.0)).xyz;${atras ? `
  vAtras = (mix(hemiChao, hemiCeu, 0.5 - nm.y * 0.5) + max(doCeu(-nm), vec3(0.0)) * ceuForca + solCor * max(-dot(nm, solRumo), 0.0)) * RECIPROCAL_PI;` : ''} }`);
    if (atras) sh.vertexShader = 'varying vec3 vAtras;\n' + sh.vertexShader;
    const de = sh.fragmentShader.indexOf('#include <normal_fragment_begin>'), fim = '#include <aomap_fragment>', ate = sh.fragmentShader.indexOf(fim) + fim.length;
    sh.fragmentShader = (sh.fragmentShader.slice(0, de) + `
  diffuseColor.rgb = diffuseColor.rgb * ${cheia} + ${claro};
  #if defined(USE_SHADOWMAP) && NUM_DIR_LIGHT_SHADOWS > 0
  float aoSol = receiveShadow ? getShadow(directionalShadowMap[0], directionalLightShadows[0].shadowMapSize, directionalLightShadows[0].shadowBias, 1.0, vDirectionalShadowCoord[0]) : 1.0;
  #else
  float aoSol = 1.0;
  #endif
  vec3 luz = ${atras ? 'gl_FrontFacing ? vClaro + vSol * aoSol : vAtras' : 'vClaro + vSol * aoSol'};
  if (deNoite > 0.5) for (int i = 0; i < 5; i++) { vec3 d = posteEm[i].xyz - vOnde; float q = dot(d, d) * posteEm[i].w, c = clamp(1.0 - q * q, 0.0, 1.0); luz += posteCor * (c * c * 0.62); }
  reflectedLight.indirectDiffuse = diffuseColor.rgb * luz;` + sh.fragmentShader.slice(ate))
      .replace('#include <common>', '#include <common>\n' + (atras ? 'varying vec3 vAtras; ' : '') + 'varying vec3 vClaro, vSol, vOnde; uniform vec3 posteCor; uniform vec4 posteEm[5]; uniform float deNoite;');
  };
  n.customProgramCacheKey = () => 'processador' + (assada ? '+' : '') + (chao === 'exato' ? 'e' : '') + (atras ? 'x' : '') + claro + (antes ? jeito : '');
  return n;
}
/* SEM PLACA, O CENÁRIO EM PEDAÇOS DE 60 M: as malhas vêm em quadras de 120 m, e bastava um canto dentro da câmera pra quadra toda ser calculada, ponto por
   ponto. Cortadas, o que está atrás ou do lado da câmera não custa nada. Os pontos são os mesmos (só a lista de triângulos é dividida). Com placa não
   compensa: seriam mais desenhos por quadro */
function emPedacos(raiz) {
  const v = new THREE.Vector3(), todas = [];
  raiz.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.geometry.index && o.geometry.index.count >= (o.userData.miudo ? 90 : 900) && !o.geometry.groups.length) todas.push(o); });
  for (const o of todas) {
    const L = (o.userData.miudo ? 30 : 60) * M, g = o.geometry, ix = g.index, p = g.attributes.position, b = new Map();
    g.computeBoundingSphere(); if (g.boundingSphere.radius * o.matrixWorld.getMaxScaleOnAxis() < L / 2) continue;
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
      const m = new THREE.Mesh(n, o.material); m.name = o.name; m.userData.miudo = o.userData.miudo; m.position.copy(o.position); m.quaternion.copy(o.quaternion); m.scale.copy(o.scale); o.parent.add(m);
    }
    o.parent.remove(o);
  }
}
/* AS CASAS DE FORA DO MAPA (28/12/2026): o modelo tem casa até uns 30 m além da beira da cena, mas o mapa de alturas para na beira. Com o líder num beco do canto, a câmera
   ia pra trás dele, fora do mapa, e ficava dentro de uma casa que ela não sabia que existia. Aqui a altura do que há lá fora, em casas de 1 m, tirada do próprio modelo */
const L_FORA = M;
function alturasDeFora(raiz, W, H) {
  const g = new Map(), A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3(), sai = p => p.x < 0 || p.z < 0 || p.x > W || p.z > H;
  raiz.traverse(o => {
    if (!o.isMesh || o.isInstancedMesh || !o.geometry.index || o.userData.miudo || [].concat(o.material).some(m => m.alphaTest > 0)) return;
    const ix = o.geometry.index, p = o.geometry.attributes.position;
    for (let i = 0; i < ix.count; i += 3) {
      A.fromBufferAttribute(p, ix.getX(i)).applyMatrix4(o.matrixWorld); B.fromBufferAttribute(p, ix.getX(i + 1)).applyMatrix4(o.matrixWorld); C.fromBufferAttribute(p, ix.getX(i + 2)).applyMatrix4(o.matrixWorld);
      if (Math.max(A.y, B.y, C.y) < 2.2 * M || !(sai(A) || sai(B) || sai(C))) continue;
      const n = Math.min(60, Math.ceil(Math.max(A.distanceTo(B), B.distanceTo(C), C.distanceTo(A)) / (0.8 * M)));
      if (Math.max(A.distanceTo(B), B.distanceTo(C), C.distanceTo(A)) < 0.6 * M) continue;
      for (let u = 0; u <= n; u++) for (let v = 0; v <= n - u; v++) { const w = n - u - v, x = (A.x * u + B.x * v + C.x * w) / n, z = (A.z * u + B.z * v + C.z * w) / n; if (x >= 0 && z >= 0 && x <= W && z <= H) continue; const y = (A.y * u + B.y * v + C.y * w) / n, k = Math.floor(x / L_FORA) + '|' + Math.floor(z / L_FORA); if (y > (g.get(k) || 0)) g.set(k, y); }
    }
  });
  return g;
}
async function montarCenarioBlender(F, anisotropia) {
  /* (a chegada que não tem modelo gravado sai da ficha do estádio: chegada3d.js) */
  let raiz;
  if (F.naHora) raiz = await montarNaHora(F, PROC, PROC && PARAM.get('rua') !== 'solta');
  else {
    const mod = await import('../dados/' + F.modelo + '?v=f3ef1d39cc');
    const txt = atob(mod.default), bin = new Uint8Array(txt.length);
    for (let i = 0; i < txt.length; i++) bin[i] = txt.charCodeAt(i);
    const gltf = await new Promise((ok, erro) => carregador().parse(bin.buffer, '', ok, erro));
    raiz = gltf.scene;
  }
  const grupo = new THREE.Group();
  raiz.scale.setScalar(M); grupo.add(raiz);
  const liberar = [], acesas = [], trocas = new Map(), some = { value: 0 }, tetos = [], tintas = { 1: [], 2: [], 3: [], es: [], cl: [] };
  const TETO = /^teto_/, daCena = m => { const n = m.name || '', t = n.match(/torcida([123])/); if (TETO.test(n)) tetoQueSome(m, some); if (t) tintas[t[1]].push(m); if (/^parede_/.test(n)) tintas[1].push(m); const p = n.match(/^xadrez_(es|cl)/); if (p) tintas[p[1]].push(m); };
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
      if (FOLHA.test(m.name || '')) copaQueAbre(m);
      daCena(m);
      const n = PROC ? deProcessador(m, repetidas.has(m) ? '' : 'assada') : FOSCO(m) && !COMPLETO ? fosco(m) : m;
      if (n !== m) { const i = acesas.indexOf(m); if (i >= 0) acesas[i] = n; for (const k in tintas) { const q = tintas[k].indexOf(m); if (q >= 0) tintas[k][q] = n; } m.dispose(); }
      liberar.push(n); trocas.set(m, n);
      return n;
    }
    const n = new THREE.MeshLambertMaterial({ color: m.color, map: m.map || null, side: THREE.DoubleSide, alphaTest: m.alphaTest || 0, transparent: false });
    n.name = m.name;
    if (m.emissive && (m.emissive.r + m.emissive.g + m.emissive.b) > 0.01) { n.emissive.copy(m.emissive); acesas.push(n); }
    if (n.map) { n.map.anisotropy = anisotropia; liberar.push(n.map); }
    if (n.map && CHAO.test(m.name || '')) chaoSemRepeticao(n);
    if (FOLHA.test(m.name || '')) copaQueAbre(n);
    daCena(n);
    liberar.push(n); m.dispose(); trocas.set(m, n);
    return n;
  };
  const repetidas = new Set(); if (PROC) { raiz.updateMatrixWorld(true); raiz.traverse(o => { if (o.isInstancedMesh || (o.isMesh && !o.geometry.attributes.normal)) for (const m of [].concat(o.material)) repetidas.add(m); }); semFios(raiz); if (!F.naHora) { separarMiudezas(raiz); emPedacos(raiz); } }
  raiz.traverse(o => {
    if (!o.isMesh) return;
    o.material = Array.isArray(o.material) ? o.material.map(lambert) : lambert(o.material);
    if (VISUAL_NOVO) o.castShadow = o.receiveShadow = true;
    if (TETO.test(o.material.name || '')) tetos.push(o);
    /* (a camada 1 é a da passada de fundo, `pintar`: o que é inteiro, sem folha recortada nem vidro) */
    if (![].concat(o.material).some(m => TETO.test(m.name || '') || FOLHA.test(m.name || '') || m.alphaTest > 0 || m.transparent || m.depthWrite === false)) o.layers.enable(1);
    liberar.push(o.geometry);
  });
  raiz.updateMatrixWorld(true);
  /* os panos da torcida saem do modelo pra cá: o bairro repetido não os copia (panos3d.js) */
  const panos = []; let folha = null;
  raiz.traverse(o => { if (o.isMesh && /^(teto_)?panos/.test(o.material.name || '')) panos.push(o); });
  for (const o of panos) {
    const m = new THREE.MeshLambertMaterial({ map: o.material.map, alphaTest: 0.5, side: THREE.DoubleSide }); m.name = o.material.name;
    if (TETO.test(m.name)) tetoQueSome(m, some);
    grupo.attach(o); o.material = m; o.castShadow = false; liberar.push(m);
  }
  raiz.traverse(o => { o.matrixAutoUpdate = false; });
  /* (sem placa, o mato da calçada e a folha solta somem a mais de 45 m) */
  const mato = []; if (PROC || F.naHora) raiz.traverse(o => { if (o.isMesh && (o.userData.miudo || (PROC && [].concat(o.material).some(m => m.alphaTest > 0)))) { if (!o.geometry.boundingSphere) o.geometry.computeBoundingSphere(); const e = o.geometry.boundingSphere.clone().applyMatrix4(o.matrixWorld); if (o.userData.miudo || e.center.y < 1.2 * M) mato.push([o, e]); } });
  const COLS = Math.round(F.largura / F.celula), ROWS = Math.round(F.altura / F.celula), C = F.celula;
  const alt = lerGrade(F.alturas, COLS, ROWS), piso = lerGrade(F.pisos, COLS, ROWS);
  const cel = (g, x, z) => {
    const k = Math.max(0, Math.min(COLS - 1, Math.floor(x / C))), r = Math.max(0, Math.min(ROWS - 1, Math.floor(z / C)));
    return g[r * COLS + k];
  };
  const fora = alturasDeFora(raiz, COLS * C, ROWS * C);
  const postes = (F.postes || []).map(([x, z, lx, lz]) => ({ x, z, lx, lz, ly: 7.25 * M }));
  /* (o bairro continua em volta: horizonte3d.js. Os arredores de verdade têm o seu próprio tamanho, e o computador sem placa fica sem ele) */
  const volta = F.arredores || PROC ? null : vizinhanca(raiz, postes);
  if (volta) { grupo.add(volta.grupo); liberar.push({ dispose: volta.liberar }); }
  /* as paredes também saem, mas depois de o bairro repetido copiar as dele: a daqui leva o desenho da torcida (paredes3d.js) */
  const paredes = [], barato = (m, nome) => { m.name = nome; return PROC ? deProcessador(m) : m; }; let pintura = null;
  raiz.traverse(o => { if (o.isMesh && /^parede_/.test(o.material.name || '')) paredes.push(o); });
  for (const o of paredes) {
    const m = barato(new THREE.MeshLambertMaterial({ map: o.material.map, color: o.material.color, side: THREE.DoubleSide }), o.material.name); tintas[1].push(m);
    grupo.attach(o); o.material = m; o.castShadow = o.receiveShadow = true; o.updateMatrixWorld(true); liberar.push(m);
  }
  return {
    grupo, postes, acesas, volta, blender: true, tempos: raiz.userData.tempos, ondas: ondasDe(raiz, M),
    peloLonge(c) { for (const [o, e] of mato) o.visible = e.distanceToPoint(c.position) < (PROC ? 45 : 90) * M; },
    alturaEm: (x, z) => x < 0 || z < 0 || x >= COLS * C || z >= ROWS * C ? fora.get(Math.floor(x / L_FORA) + '|' + Math.floor(z / L_FORA)) || 0 : cel(alt, x, z) / 10 * M,
    pisoEm: (x, z) => cel(piso, x, z) / 100 * M,
    /* (a cada quadro: o teto some com o líder a 7 m do prédio, e só volta a 10) */
    tetos, corDe: '',
    dentroDe: (x, y) => { const d = F.dentro, f = 1.5 * M; return !!d && x > d[0] - f && x < d[2] + f && y > d[1] - f && y < d[3] + f; },
    abrirTeto(l, dt) {
      const d = F.dentro; if (!d || !tetos.length || !l) return;
      const longe = Math.hypot(Math.max(d[0] - l.x, 0, l.x - d[2]), Math.max(d[1] - l.y, 0, l.y - d[3])) / M;
      const quer = longe < (some.value > 0 ? 10 : 7) ? 1 : 0;
      some.value = quer > some.value ? Math.min(1, some.value + dt * 2) : quer < some.value ? Math.max(0, some.value - dt * 2) : some.value;
      for (const o of tetos) o.visible = some.value < 1;
    },
    /* (o bar é da torcida atacada: a parede na cor dela) */
    pintar(c1, c2) { for (const [k, c] of [[1, c1], [2, c2]]) if (c) for (const m of tintas[k]) tintaDaParede(m.color, c); tintaDoPiso(tintas.es, tintas.cl, c1, c2); this.corDe = c1 + c2; },
    temTinta: tintas[1].length > 0,
    vestir(o, lugar) {
      if (!o) return;
      if (paredes.length) {
        const k = coresDaCasa(o); [k[0], k[1] || '#f2f2f2', k[2] || k[1] || k[0]].forEach((c, i) => { if (k[0]) for (const m of tintas[i + 1]) tintaDaParede(m.color, c); });
        if (pintura) pintura.liberar();
        pintura = folhasDaParede(o); pintura.conferir();
        for (const p of paredes) { p.material.map = /fora/.test(p.material.name) ? pintura.fora : pintura.dentro; p.material.color.set('#ffffff'); p.material.needsUpdate = true; }
      }
      if (!panos.length) return;
      if (folha) folha.liberar();
      folha = folhaDosPanos(o, lugar); folha.conferir();
      for (const p of panos) { p.material.map = folha.textura; p.material.needsUpdate = true; }
    },
    conferirPanos() { if (folha) folha.conferir(); if (pintura) pintura.conferir(); },
    liberar() { if (folha) folha.liberar(); if (pintura) pintura.liberar(); for (const x of liberar) x.dispose(); }
  };
}
adiantar(PROC);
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
    /* (a loja do assalto: só a foto de cima e a máscara; o resto é da cena de sempre) */
    if (f.so_foto) { T[id] = Object.assign({}, T[f.base], { id, imagem: f.imagem, mascara: f.mascara, celula: f.celula, blocos: [], poligonos: { caminhavel: [], bloqueio: [] } }); continue; }
    T[id] = Object.assign({}, T[f.base], {
      id, blender: id, largura: f.largura, altura: f.altura, celula: f.celula, imagem: f.imagem, mascara: f.mascara,
      spawns: f.spawns, entradas: f.entradas, fugas: f.fugas, pmPostos: f.pmPostos, dentro: f.dentro || null,
      blocos: [], poligonos: { caminhavel: [], bloqueio: [] }, grades: [], varais: [], enfeites: [], foto: true
    }, f.textos || {});
  }
}

/* A REUNIÃO DA ZONA NA PRAÇA EM 3D (23/12/2026): a praça do Blender com o roteiro da reunião — a zona atacada em roda no
   meio, quem ataca chegando pela rua. Devolve o nome da cena, ou null se não há praça em 3D */
function pracaDaReuniao() {
  registrarCenas();
  const T = TO.dados.cenas, R = T['praca-reuniao'], vs = (VARIANTES.praca || []).filter(v => T[v]);
  if (!R || !vs.length) return null;
  const v = vs[Math.floor(Math.random() * vs.length)], P = T[v], nome = 'reuniao-' + v;
  if (T[nome]) return nome;
  const f = CENAS[v], C = f.celula, cols = Math.round(f.largura / C), rows = Math.round(f.altura / C), g = gradeDeAndar(f.mascara, cols);
  const folga = (x, y, n) => { const c0 = Math.floor(x / C), r0 = Math.floor(y / C); for (let r = r0 - n; r <= r0 + n; r++) for (let c = c0 - n; c <= c0 + n; c++) if (r < 0 || c < 0 || r >= rows || c >= cols || !g[r * cols + c]) return false; return true; };
  /* o canto livre mais perto do meio da praça em que a roda cabe */
  let meio = null, raio = 5 * M;
  for (; !meio && raio > 1.5 * M; raio *= 0.8) {
    let nota = 1e9;
    for (let y = C * 4; y < f.altura; y += C * 3) for (let x = C * 4; x < f.largura; x += C * 3) {
      const d = Math.hypot(x - f.largura / 2, y - f.altura / 2);
      if (d < nota && folga(x, y, Math.ceil(raio / C))) { nota = d; meio = { x, y }; }
    }
  }
  if (!meio) return null;
  const ent = (P.entradas || [])[0], roda = (R.spawns || []).filter(s => s.lado === 'visitante');
  const longe = (P.spawns || []).filter(s => s.lado === 'mandante').sort((a, b) => Math.hypot(b.x - meio.x, b.y - meio.y) - Math.hypot(a.x - meio.x, a.y - meio.y)).slice(0, 2);
  if (!longe.length) return null;
  T[nome] = Object.assign({}, P, {
    id: nome, blender: v, nome: R.nome, local: R.local, saida: R.saida, espalharBonde: R.espalharBonde,
    spawns: longe.map((s, i) => Object.assign({}, s, { id: 'mandante' + (i + 1), jogador: !i })).concat(roda.map((s, k) => {
      const a = k * Math.PI / 3 + Math.PI / 6;
      return Object.assign({}, s, { x: Math.round(meio.x + Math.cos(a) * raio * 0.8), y: Math.round(meio.y + Math.sin(a) * raio * 0.8), entrada: ent && ent.id });
    })),
    gatilho: Object.assign({}, R.gatilho, { x: meio.x, y: meio.y, raio: 14 * M })
  });
  return nome;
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
  let montado = false, renderer = null, tela = null, cvJogo = null, esticador = null;
  const cena = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(55, 1, 0.3 * M, (PROC ? 175 : 330) * M), camera = cam;
  /* (o anel do horizonte: só nas cenas com o bairro em volta) */
  const fundoLonge = horizonte(285 * M); fundoLonge.grupo.visible = false; cena.add(fundoLonge.grupo);
  const hemi = new THREE.HemisphereLight('#b8c8d8', '#4a4036', 1.6);
  const sol = new THREE.DirectionalLight('#fff1dc', 2.0);
  sol.position.set(-0.5, 1, -0.35);
  cena.add(hemi, sol, sol.target);
  /* A PASSADA DE FUNDO (28/12/2026): antes de pintar, o cenário vai uma vez só com a distância, sem cor. Aí a parede que está atrás de outra
     não é mais pintada inteira pra depois ser coberta: um quarto a menos de trabalho, e a imagem é a mesma, ponto por ponto. Só no
     computador: o chip do celular já separa o que está escondido sozinho, e lá ela só somaria */
  const deFundo = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, colorWrite: false, fog: false });
  function pintar(cam = camera) {
    if (PROC && esticador && cam === camera) { esticador.quadro(nitidez * aperto(), () => renderer.render(cena, cam)); return; }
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
    chaoDaGrade: () => cenario && cenario.chaoDaGrade,      // (só na arquibancada)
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
  /* (a cena virou a tela inteira, 28/12/2026: sem placa, o que se desenha segue com os pontos do palco de antes, 945 × 680; o esticador faz o resto) */
  const aperto = () => PROC && tela ? Math.min(1, Math.sqrt(945 * 680 / Math.max(1, tela.width * tela.height))) : 1;
  let coberto = 0;
  function ajustarTela() {
    if (!tela || !cvJogo) return;
    const w = cvJogo.offsetWidth, h = cvJogo.offsetHeight;
    tela.style.left = cvJogo.offsetLeft + 'px'; tela.style.top = cvJogo.offsetTop + 'px';
    tela.style.width = w + 'px'; tela.style.height = h + 'px';
    const pr = PROC ? 1 : Math.min(window.devicePixelRatio || 1, QUALIDADE === 'minima' ? 1 : innerWidth < 800 ? 1.25 : 1.5) * nitidez;
    if (renderer.getPixelRatio() !== pr) renderer.setPixelRatio(pr);
    const sz = renderer.getSize(new THREE.Vector2());
    const cb = w && h && TO.diaJogo.ponte.cobertoEmbaixo ? TO.diaJogo.ponte.cobertoEmbaixo() : 0, mudou = Math.abs(cb - coberto) > 0.01;
    if (w && h && (sz.x !== w || sz.y !== h || mudou)) {
      if (sz.x !== w || sz.y !== h) renderer.setSize(w, h, false);
      /* (no celular em pé os botões cobrem embaixo: o meio da briga vai pro meio do que sobra) */
      coberto = cb; cam.aspect = w / h; if (cb) cam.setViewOffset(w, h, 0, Math.round(h * cb * 0.42), w, h); else cam.clearViewOffset(); cam.updateProjectionMatrix();
    }
  }

  /* ---------- o cenário da cena (quando a foto chega) ---------- */
  let pedido = null;
  /* (a briga escolheu a cena: o modelo já começa a descomprimir enquanto o jogo monta) */
  /* (a chegada, sem placa: a rua inteira em poucas ordens de desenho; `?rua=solta` deixa como era, pra comparar) */
  async function montarCena(id) {
    const F = CENAS[id], junta = PROC && F.arredores && PARAM.get('rua') !== 'solta'; if (junta && !renderer) try { criarTela(); } catch (e) { renderer = tela = null; }
    const c = await montarCenarioBlender(F, renderer ? Math.min(4, renderer.capabilities.getMaxAnisotropy()) : 4);
    if (junta && renderer && !c.rua) try { await juntarRua(c, { R: renderer, sol, M, LUZ }); } catch (e) { console.error('briga 3D, a rua junta:', e); }
    return c;
  }
  function pedirCenario(id) {
    if (pedido && pedido.id === id) return;
    if (adiantada && adiantada.id === id) { pedido = adiantada; adiantada = null; return; }
    pedido = { id, p: montarCena(id) };
    pedido.p.catch(() => {});
  }
  /* A CHEGADA ADIANTADA, sem placa (29/12/2026): enquanto o jogador ainda lê o itinerário, a rua do estádio de hoje já se monta. Uma guardada por vez: a que ninguém abriu sai quando
     vem a do jogo seguinte. No celular e com placa não vale: lá ela abre depressa, e montar à toa gastaria memória */
  let adiantada = null, aquecida = null, quadrosVindo = 0;
  function adiantarCena(id) {
    if (!PROC || !CENAS[id] || (pedido && pedido.id === id) || (cenario && cenaFeita && cenaFeita.blender === id)) return null;
    if (adiantada) { if (adiantada.id === id) return adiantada.p; adiantada.p.then(c => c.liberar()).catch(() => {}); }
    const a = adiantada = { id, p: montarCena(id) }; a.p.catch(e => { console.warn('a chegada adiantada:', e); if (adiantada === a) adiantada = null; }); return a.p;
  }
  const semBlender = new Set();
  const corDoDono = j => { const a = TO.diaJogo.arredores, l = (a && a.D && a.D.donos) || 'visitante', d = j && j.discos.find(q => q.lado === l && q.cor); return d ? [d.cor, d.cor2 || '#f2f2f2'] : null; };
  /* quantas vezes o metro desta cena é o das outras: a sede e a festa têm 24 px por metro, e não 13 */
  const metro = () => (cenario && cenario.esc) || 1;
  /* O CENÁRIO QUE AINDA VEM (29/12/2026): no computador lento o Castelão leva mais de 12 s pra montar, e a briga andava com a torcida em pé no céu. Enquanto ele vem, a briga
     espera até 45 s; se deu erro, vale o prazo curto de antes */
  let vindo = null; const chegou = D => { if (vindo === D) vindo = null; };
  function trocarCenario() {
    const eb = ESCALA_BONECO * metro(); if (cenario && B.bonecos.escala !== eb) B.bonecos.escala = eb;
    const A = TO.diaJogo.arredores, D = A && A.D;
    /* (outro dono na mesma cena: ela monta de novo, na cor dele) */
    const dono = corDoDono(J());
    if (D && D === cenaFeita && cenario && cenario.temTinta && dono && (cenario.corDe !== dono[0] + dono[1] || cenario.dono !== donoDoLugar || cenario.escrito !== escritoNoLugar)) cenaFeita = null;
    if (!D || D === cenaFeita) return;
    /* A SEDE POR DENTRO E A FESTA (29/12/2026): o modelo que já existia, no palco (salao3d.js) */
    if (ehSalao(D.id)) {
      if (cenario) { cena.remove(cenario.grupo); cenario.liberar(); cenario = null; }
      cenaFeita = vindo = D; clima(J());
      cenarioDoSalao(D, { PROC, deProcessador }).then(c => { chegou(D); if (cenaFeita !== D) { c.liberar(); return; } cenario = c; cena.add(c.grupo); clima(J()); orb.pronta = false; })
        .catch(e => { chegou(D); console.error('briga 3D, o salão:', e); });
      return;
    }
    /* A BRIGA NA ARQUIBANCADA (29/12/2026): o cenário é o estádio do jogo assistido, que o estadio3d.js entrega pronto */
    const E3 = TO.jogo3d && TO.jogo3d.estadio3d;
    if (E3 && /^estadio-/.test(D.id || '') && !D.blender && E3.temEstadio && E3.temEstadio(D.id)) {
      if (cenario) { cena.remove(cenario.grupo); cenario.liberar(); cenario = null; }
      cenaFeita = vindo = D; clima(J());
      E3.cenarioDaBriga(D, J()).then(c => { chegou(D); if (cenaFeita !== D) { c.liberar(); return; } cenario = c; cena.add(c.grupo); clima(J()); orb.pronta = false; })
        .catch(e => { chegou(D); console.error('briga 3D, o estádio:', e); });
      return;
    }
    const F = D.blender && !semBlender.has(D.blender) && CENAS[D.blender];
    if (F) {
      if (cenario) { cena.remove(cenario.grupo); cenario.liberar(); cenario = null; }
      cenaFeita = vindo = D;
      pedirCenario(D.blender);
      const meu = pedido; pedido = null;
      meu.p.then(c => {
        chegou(D); if (cenaFeita !== D) { c.liberar(); return; }
        cenario = c; cena.add(c.grupo);
        const cores = c.temTinta && corDoDono(J()); if (cores) c.pintar(cores[0], cores[1]);
        try { if (c.vestir) { const e = TO.estado.E; c.vestir(e && e.torcida.id === donoDoLugar ? e.torcida : donoDoLugar && TO.mundo.torcida(donoDoLugar), escritoNoLugar); c.dono = donoDoLugar; c.escrito = escritoNoLugar; } } catch (e) { console.error('os panos:', e); }
        clima(J());
        orb.pronta = false;      // (a câmera se ajeita de novo, agora sabendo onde estão as casas)
      }).catch(e => {
        /* sem o modelo (o decodificador não veio?): a cena sobe da foto, como as outras */
        chegou(D);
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
    try { cenario = montarCenario(A, foto); cena.add(cenario.grupo); orb.pronta = false; }
    catch (e) { console.error('briga 3D, o cenário:', e); }
    cenaFeita = D;
    clima(J());
  }
  /* NA ARQUIBANCADA, A LUZ É A DA PARTIDA (29/12/2026): a mesma função do jogo assistido (`luzDoJogo`, no estadio3d.js), na mesma hora, sem o céu de foto nem o tom de cinema das ruas. Quem desce pra briga e volta
     não vê a luz mudar, e de noite os refletores estão acesos. Vale desde a espera, antes de o estádio chegar */
  const longeDaCamera = v => { if (cam.far !== v) { cam.far = v; cam.updateProjectionMatrix(); } };
  function climaDoEstadio(j) {
    const D = cenaFeita, E3 = TO.jogo3d && TO.jogo3d.estadio3d; if (!VISUAL_NOVO || !D || !E3 || !E3.luzDoJogo || !(cenario ? cenario.estadio : /^estadio-/.test(D.id || '') && !D.blender && E3.temEstadio && E3.temEstadio(D.id))) return false;
    const l = E3.luzDoJogo(j && j.horaIni), LP = TO.dados.estadiosLowPoly, esc = (LP[D.id] || LP[String(D.id).split('@')[0]] || {}).escala || 9; noite = l.noite; E3.vestirDeLuz(l, cena, hemi, sol, esc); longeDaCamera(420 * esc); rumoSol.copy(sol.position).normalize();
    if (renderer) renderer.toneMapping = THREE.NoToneMapping; cena.environment = null; CEU.forca.value = 0; for (const q of LUZES) { q.intensity = 0; q.visible = false; }
    LUZ.hemiCeu.value.copy(hemi.color).multiplyScalar(hemi.intensity); LUZ.hemiChao.value.copy(hemi.groundColor).multiplyScalar(hemi.intensity); LUZ.solCor.value.copy(sol.color).multiplyScalar(sol.intensity); LUZ.solRumo.value.copy(rumoSol); LUZ.deNoite.value = 0;
    sombraEm = null; for (const b of brilhos) b.visible = false; fundoLonge.grupo.visible = false; return true;
  }
  /* o dia, o fim de tarde e a noite: pela hora da briga */
  function clima(j) {
    if (climaDoEstadio(j)) return;
    if (renderer && VISUAL_NOVO && renderer.toneMapping !== THREE.ACESFilmicToneMapping) renderer.toneMapping = THREE.ACESFilmicToneMapping; longeDaCamera((PROC ? 175 : 330) * M);
    const min = j && typeof j.horaIni === 'number' ? j.horaIni : 18 * 60, h = (min / 60) % 24;
    noite = h >= 18.6 || h < 5.5; if (cenario && cenario.noiteFechada) noite = true;
    const tarde = !noite && h >= 16.5;
    const fundo = noite ? '#0b0f16' : tarde ? '#b9aea4' : '#a9bccb';
    cena.background = new THREE.Color(fundo);
    cena.fog = new THREE.Fog(fundo, (noite ? 22 : 45) * M, (noite ? 70 : 150) * M);
    if (VISUAL_NOVO) {
      /* (a névoa de distância, da cor do horizonte; de dia o céu de foto no fundo e refletindo) */
      cena.fog = new THREE.FogExp2(noite ? '#0b0f16' : tarde ? '#d6c7b6' : '#c3cfdb', (noite ? 0.016 : PROC ? 0.0088 : 0.0065) / M);      // (sem placa, mais fechada: o que está a mais de 175 m não se desenha)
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
    /* A NOITE QUE DÁ PRA VER (29/12/2026): na chegada das 21h30 a torcida virava silhueta preta, e onde não há poste por perto (Neo Química, Couto Pereira) só se viam os anéis.
       A lua e o clarão da cidade ficam mais fortes; o céu e a sombra continuam de noite */
    if (VISUAL_NOVO && noite && !(cenario && cenario.salao)) { hemi.color.set('#b4b8c4'); hemi.groundColor.set('#4a4540'); hemi.intensity = 1.2; sol.color.set('#d2d8e6'); sol.intensity = 1.05; }
    /* (de dia as cinco saem da conta: apagadas, elas ainda eram calculadas em cada ponto da tela) */
    for (const l of LUZES) { l.intensity = noite ? 2.4 : 0; l.visible = noite; }
    /* (a festa é à noite, com a luz do palco e das tendas) */
    if (noite && cenario && cenario.salao && !cenario.claro) { hemi.intensity *= 3.2; sol.intensity *= 2.2; cena.fog.density *= 0.5; }      // (a invasão de madrugada: escuro, mas dá pra ver a parede e a porta)
    if (noite && cenario && cenario.claro) { hemi.color.set('#ffe9cf'); hemi.groundColor.set('#5a4b3c'); hemi.intensity = 1.5; sol.color.set('#ffe2bd'); sol.intensity = 1.3; cena.fog.density *= 0.35; }
    LUZ.hemiCeu.value.copy(hemi.color).multiplyScalar(hemi.intensity); LUZ.hemiChao.value.copy(hemi.groundColor).multiplyScalar(hemi.intensity);
    LUZ.solCor.value.copy(sol.color).multiplyScalar(sol.intensity); LUZ.solRumo.value.copy(rumoSol); LUZ.posteCor.value.set('#ffb46a').multiplyScalar(2.4 / Math.PI); LUZ.deNoite.value = noite ? 1 : 0;
    sombraEm = null; if (PROC && cenario && cenario.blender) { cenario.grupo.updateMatrixWorld(true); assarLuz(cenario.grupo); }
    if (cenario && cenario.acesas) for (const m of cenario.acesas) m.emissiveIntensity = noite ? 1.6 : 0;
    if (cenario && cenario.rua) cenario.rua.levaCeu(cena);
    for (const b of brilhos) b.visible = noite;
    fundoLonge.clima(cena.fog.color, noite); fundoLonge.grupo.visible = !!(cenario && cenario.volta);
    /* (o bairro repetido são até um milhão de triângulos: sai junto com a sombra quando o aparelho não anda) */
    if (cenario && cenario.volta) { cenario.volta.noite(noite); cenario.volta.grupo.visible = comSombra(); }
  }
  /* à noite, as cinco lâmpadas mais perto do que a câmera olha acendem */
  const _lp = [];
  function luzesDosPostes() {
    if (!noite || !cenario || cenario.estadio) return;      // (no estádio quem ilumina são os refletores)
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
  /* O BONDE TODO NA TELA (dono, 22/12/2026: "mais longe do boneco ainda (dê pra ver o bonde da torcida todo)"): a câmera de
     perto mede até onde vai o bonde em volta do líder — pra trás e pros lados — e recua o que faltar, de 15 até 27 m, com o
     líder um pouco pra cima do meio. Quem ficou a mais de 22 m não conta */
  let bondeAtras = 0, bondeLado = 0;
  function medirBonde(j, l, dt) {
    const sx = Math.sin(orb.az), sz = Math.cos(orb.az); let a = 0, b = 0;
    for (const d of j.discos) {
      if (d.lado !== l.lado || !d.vivo || d.sumiu || d.entrou || d.caido) continue;
      const x = d.x - l.x, z = d.y - l.y; if (x * x + z * z > 484 * M * M * metro() * metro()) continue;
      a = Math.max(a, x * sx + z * sz); b = Math.max(b, Math.abs(x * sz - z * sx));
    }
    /* (abre depressa, pra ninguém ficar de fora; fecha devagar) */
    const k = v => 1 - Math.exp(-dt * (v > 0 ? 5 : 0.8));
    bondeAtras += (a - bondeAtras) * k(a - bondeAtras); bondeLado += (b - bondeLado) * k(b - bondeLado);
  }
  /* A CASA NO CAMINHO: longe assim, a câmera passa por cima da casa do outro lado, e o telhado tapava o bonde. Ela sobe o
     que for preciso pra ver, por cima, o líder e o bonde (o fundo e os dois lados dele), até quase a pino. Antes ela parava nos 69 graus e, com a parede ainda
     no caminho, chegava a 1,2 m do líder: num beco a tela virava só chão ou só muro, indo e voltando (28/12/2026; dono: "deixe a câmera longe, com o bonde inteiro
na tela") */
  let subida = 0, subidaQuer = 0, subidaEm = 0, fechado = false;
  function tapado(x, y, z, cx, cy, cz) {
    for (let s = 1; s <= 24; s++) { const t = s / 24, a = x + (cx - x) * t, b = z + (cz - z) * t; if (cenario.alturaEm(a, b) + 0.4 * M > y + (cy - y) * t) return true; }
    return false;
  }
  /* (COM A PAREDE NAS COSTAS não há altura que resolva: ela gira pro ângulo mais perto em que o líder aparece. Quem está arrastando a câmera manda nela) */
  let giroQuer = 0;
  function paraOndeGira(dist, l) {
    const chao = l && chaoPerto([l.x, l.y]), y = orb.alvo.y; if (!chao) return 0;
    for (let g = 0.3; g < 3.2; g += 0.3) for (const s of [1, -1]) { const az = orb.az + g * s, e = Math.max(orb.el, 0.6), c = Math.cos(e) * dist;
      if (!tapado(chao[0], y, chao[1], orb.alvo.x + Math.sin(az) * c, y + Math.sin(e) * dist, orb.alvo.z + Math.cos(az) * c)) return g * s; }
    return 0;
  }
  /* (quem está encostado na parede cai em cima dela no mapa: vale o chão livre mais perto. Antes ele não contava, e a câmera ficava baixa atrás do muro) */
  const chaoPerto = q => { for (const p of [0, 0.6, 1.2, 1.8]) for (let a = 0; a < (p ? 8 : 1); a++) { const x = q[0] + Math.cos(a * 0.7854) * p * M, z = q[1] + Math.sin(a * 0.7854) * p * M; if (cenario.alturaEm(x, z) < 0.5 * M) return [x, z]; } return null; };
  function quantoSobe(dist, atras, l) {
    const A = orb.alvo, sx = Math.sin(orb.az), sz = Math.cos(orb.az), y = A.y;
    const pts = [l ? [l.x, l.y] : [A.x, A.z], [A.x + sx * atras, A.z + sz * atras]];
    for (const l of [-0.7, 0.7]) pts.push([A.x + sx * atras * 0.5 + sz * bondeLado * l, A.z + sz * atras * 0.5 - sx * bondeLado * l]);
    const val = pts.map(chaoPerto), dono = val[0];
    let melhor = 0, menos = 99; fechado = false;
    const teto = cenario.abre ? Math.max(orb.el, 0.8) : 1.46;      // (a parede que abre dispensa a câmera a pino)
    for (let e = orb.el; e <= teto; e += 0.07) {
      const c = Math.cos(e) * dist, cx = A.x + sx * c, cy = y + Math.sin(e) * dist, cz = A.z + sz * c;
      /* (o líder vale mais que o resto) */
      let n = 0, ele = false; for (const q of val) if (q && tapado(q[0], y, q[1], cx, cy, cz)) { n += q === dono ? 5 : 1; ele = ele || q === dono; }
      if (n < menos) { menos = n; melhor = e - orb.el; fechado = ele; if (!n) break; }
    }
    if (melhor + orb.el > 1.1) fechado = true;      // (quase a pino a briga vira um mapa: melhor girar pro lado)
    return melhor;
  }
  /* O NOSSO BONDE JÁ SAIU DA CENA (correu ou caiu todo): a câmera vai pra quem ficou, em vez de olhar a rua vazia */
  const sobra = { x: 0, y: 0, vx: 0, vy: 0, lado: '' };
  function quemFicou(j, l) {
    if (!j || j.t < 3) return l;
    const nl = ladoDoJogador(j), aqui = d => d.vivo && !d.sumiu && !d.entrou && !d.caido;
    if (j.discos.some(d => d.lado === nl && aqui(d))) return l;
    let x = 0, y = 0, n = 0; for (const d of j.discos) if (d.lado !== nl && aqui(d)) { x += d.x; y += d.y; n++; }
    if (!n) return l;
    x /= n; y /= n; let p = null, m = 1e9; for (const d of j.discos) if (d.lado !== nl && aqui(d)) { const q = Math.hypot(d.x - x, d.y - y); if (q < m) { m = q; p = d; } }
    sobra.x = p.x; sobra.y = p.y; sobra.lado = p.lado; return sobra;
  }
  /* A ESPERA DO BOTE (23/12/2026): escondido na esquina, a câmera colava na parede e não se via o rival chegar. Enquanto
     o líder está escondido ela sobe e mostra os dois: ele e quem vem; no sinal, desce de volta */
  let espreita = 0; const espAlvo = new THREE.Vector3(), espPos = new THREE.Vector3();
  function espreitar(j, l, dt, nova) {
    const quer = l && l.tocaia && j.bote && j.bote.fase === 'espera';
    espreita += ((quer ? 1 : 0) - espreita) * (nova ? 1 : 1 - Math.exp(-dt * 4)); if (espreita < 0.01) { espreita = 0; return; }
    if (quer) {
      let x = 0, z = 0, n = 0; for (const d of j.discos) if (d.vivo && d.lado !== l.lado) { x += d.x; z += d.y; n++; }
      if (n) {
        x /= n; z /= n; const r = Math.hypot(x - l.x, z - l.y), t = Math.tan(cam.fov * Math.PI / 360) * Math.min(1, cam.aspect);
        const dist = Math.min(62 * M, Math.max(24 * M, (Math.min(r, 34 * M) * 0.5 + 6 * M) / t / 0.8)), k = r > 34 * M ? 34 * M / r * 0.5 : 0.5, s = espreita < 0.05 || nova ? 1 : 1 - Math.exp(-dt * 5);
        /* (a mira desce um pouco: embaixo da tela ficam os botões, e o bonde escondido sumia atrás deles) */
        const desce = dist * Math.tan(cam.fov * Math.PI / 360) * 0.34;
        _v.set(l.x + (x - l.x) * k + Math.sin(orb.az) * desce, M, l.y + (z - l.y) * k + Math.cos(orb.az) * desce); espAlvo.lerp(_v, s);
        _v.set(espAlvo.x + Math.sin(orb.az) * dist * 0.2, M + dist * 0.98, espAlvo.z + Math.cos(orb.az) * dist * 0.2); espPos.lerp(_v, s);
      }
    }
  }
  /* TOMARAM A PEÇA (29/12/2026): por um instante a câmera anda de lado na direção de quem ergueu. Não chega perto nem gira: o bonde
     continua na tela (dono: "deixe a câmera longe, com o bonde inteiro na tela") e o comando segue do jogador */
  const olha = new THREE.Vector3();
  function olharPeca(j, l, dt, nova) {
    const p = j && j.olhaPeca, vale = l && p && j.t < p.ate && !p.d.sumiu; let x = 0, z = 0;
    if (vale) { x = p.d.x - l.x; z = p.d.y - l.y; const q = Math.hypot(x, z) || 1, k = Math.min(q * 0.5, 7 * M) / q; x *= k; z *= k; }
    const a = nova ? 1 : 1 - Math.exp(-dt * (vale ? 5 : 3)); olha.x += (x - olha.x) * a; olha.z += (z - olha.z) * a;
    cam.position.x += olha.x; cam.position.z += olha.z;
  }
  function seguir(j, dt) {
    const l = quemFicou(j, lider(j));
    const V0 = VISTAS[modo], U = metro() * M, V = metro() === 1 ? V0 : { dist: V0.dist * metro() * (cenario.aperta || 1), el: V0.el, mira: V0.mira * metro() };
    let recuo = 0, distBonde = 0; const nova = !orb.pronta; if (nova) subidaEm = 0;
    if (l) {
      if (!orb.pronta) { bondeAtras = bondeLado = 0; medirBonde(j, l, 9); }
      else medirBonde(j, l, dt);
      if (modo === 'perto') {
        recuo = cenario && cenario.adiante ? -cenario.adiante : Math.min(5 * M, bondeAtras * 0.4);
        /* (o chão que aparece embaixo na tela começa a uns 0,42 da distância; o de lado, pela largura da tela) */
        const meia = Math.tan(cam.fov * Math.PI / 360) * cam.aspect;
        distBonde = Math.min(((cenario && cenario.longe) || 27) * U, Math.max((bondeAtras - recuo + 4.4 * U) / 0.56 / (1 - coberto * 0.6), (bondeLado + 0.8 * U) / meia + (bondeAtras - recuo) * 0.5));
      }
      if (!orb.pronta) { orb.az = rumoInicial(j, l); if (cenario && cenario.doCampo) { const q = cenario.doCampo(l); if (q != null) orb.az = q; } orb.alvo.set(l.x, V.mira + chaoSob(l.x, l.y), l.y); orb.pronta = true; }
      const k = 1 - Math.exp(-dt * 7);
      const ax = l.x + Math.sin(orb.az) * recuo, az0 = l.y + Math.cos(orb.az) * recuo;
      orb.alvo.x += (ax - orb.alvo.x) * k; orb.alvo.z += (az0 - orb.alvo.z) * k;
      orb.alvo.y += (V.mira + (l.alt || 0) + chaoSob(l.x, l.y) - orb.alvo.y) * k;
      /* andando pra frente, a câmera volta pra trás dele, devagar (o arrasto manda por 1,5 s) */
      const vx = l.vx || 0, vy = l.vy || 0, vel = Math.hypot(vx, vy);
      if (modo === 'perto' && vel > 12 && performance.now() / 1000 - orb.mexeuEm > 1.5) {
        const az = Math.atan2(-vx, -vy);
        let d = az - orb.az; d = Math.atan2(Math.sin(d), Math.cos(d));
        if (Math.abs(d) < 1.2 && !(cenario && cenario.estadio)) orb.az += d * Math.min(1, dt * 0.9);
      }
    }
    /* o tremor (chute forte, bomba, queda do líder) */
    const tr = j && j.fase === 'ativo' ? (j.tremorCam || 0) : 0;
    const sx = tr > 0.03 ? (Math.random() * 2 - 1) * 0.25 * M * tr : 0, sz = tr > 0.03 ? (Math.random() * 2 - 1) * 0.25 * M * tr : 0;
    const dist = Math.max(V.dist, distBonde) * orb.zoom;
    if (modo !== 'perto' || !cenario || cenario.adiante) subidaQuer = 0;
    else if (++subidaEm % 6 === 1) subidaQuer = quantoSobe(dist, Math.max(0, bondeAtras - recuo), l);
    /* (DENTRO DO BAR: encostado na parede não havia ângulo livre e a câmera colava nela. Ali o teto já sumiu: ela olha de cima) */
    const noSalao = !!(l && cenario && modo === 'perto' && cenario.dentroDe && cenario.dentroDe(l.x, l.y));
    if (noSalao) subidaQuer = Math.max(subidaQuer, 0.9 - orb.el);
    if (modo === 'perto' && cenario && !cenario.abre && !noSalao && subidaEm % 6 === 1) giroQuer = fechado && performance.now() / 1000 - orb.mexeuEm > 1.5 ? paraOndeGira(dist, l) : 0;
    if (!cenario) giroQuer = 0;      // (a cena trocou e o cenário novo ainda não chegou)
    if (giroQuer) { const g = nova ? giroQuer : giroQuer * (1 - Math.exp(-dt * 2.2)); orb.az += g; giroQuer -= g; if (nova) subidaQuer = quantoSobe(dist, Math.max(0, bondeAtras - recuo), l); }
    if (nova) subida = subidaQuer; else subida += (subidaQuer - subida) * (1 - Math.exp(-dt * 2.5));
    const el = orb.el + subida;
    const ox = Math.sin(orb.az) * Math.cos(el), oy = Math.sin(el), oz = Math.cos(orb.az) * Math.cos(el);
    /* a parede no caminho: a câmera chega mais perto */
    /* (o ponto que ela olha fica atrás do líder, e pode cair dentro de um quiosque: a parede só conta depois de sair dele) */
    let livre = dist, saiu = false;
    if (cenario && cenario.abre && modo === 'perto') { /* (a parede no caminho abre: não precisa chegar mais perto) */ }
    else if (cenario && modo === 'perto') {
      /* (ela já subiu o que precisa pra ver: aqui só não fica dentro de uma casa. Chegar perto de repente, no meio da subida, era
         um mergulho atrás do quiosque) */
      for (let s = 24; s > 8; s--) { const t = dist * s / 24; if (cenario.alturaEm(orb.alvo.x + ox * t, orb.alvo.z + oz * t) + 0.4 * M <= orb.alvo.y + oy * t) { livre = t; break; } }
    } else if (cenario) {
      for (let s = 1; s <= 24; s++) {
        const t = dist * s / 24, x = orb.alvo.x + ox * t, y = orb.alvo.y + oy * t, z = orb.alvo.z + oz * t;
        if (cenario.alturaEm(x, z) + 0.4 * M <= y) saiu = true;
        else if (saiu) { livre = Math.max(1.2 * M, t - 0.6 * M); break; }
      }
    }
    orb.distReal = livre < orb.distReal ? livre : orb.distReal + (livre - orb.distReal) * Math.min(1, dt * 2.5);
    const dr = orb.distReal;
    cam.position.set(orb.alvo.x + ox * dr + sx, Math.max(0.5 * M, orb.alvo.y + oy * dr), orb.alvo.z + oz * dr + sz);
    olharPeca(j, l, dt, nova);
    if (cenario && cenario.estadio) cam.position.y = Math.max(cam.position.y, chaoSob(cam.position.x, cam.position.z) + 1.6 * M);
    espreitar(j, l, dt, nova);
    _v.copy(orb.alvo); _v.x += olha.x; _v.z += olha.z; _v.x += sx * 0.5; _v.z += sz * 0.5;
    if (espreita) { cam.position.lerp(espPos, espreita); _v.lerp(espAlvo, espreita); }
    cam.lookAt(_v);
    if (l && renderer) {
      cam.updateMatrixWorld();
      const nt = nitidez * aperto(), alt = PROC ? tela.height * nt : renderer.domElement.height, larg = PROC ? tela.width * nt : renderer.domElement.width, f = alt / 2 / Math.tan(cam.fov * Math.PI / 360);
      const fundo = -_v.set(l.x, (l.alt || 0) + M, l.y).applyMatrix4(cam.matrixWorldInverse).z;
      _v.set((l.x + orb.alvo.x) / 2, M, (l.y + orb.alvo.z) / 2).project(cam);
      janela.value.set((_v.x + 1) / 2 * larg, (_v.y + 1) / 2 * alt, (Math.max(bondeAtras * 0.5, bondeLado) + 2.5 * M) * f / Math.max(M, dr), modo === 'perto' ? fundo - 0.5 * M : 0);
    }
    /* (no visual novo quem põe o sol no lugar é o `desenhar`) */
    if (!VISUAL_NOVO) sol.target.position.copy(orb.alvo), sol.position.copy(orb.alvo).add(_v.set(noite ? 60 * M : -60 * M, 90 * M, -40 * M));
  }

  /* ---------- o que o boneco não desenha: o nome do líder, o objetivo, a mira ---------- */
  const tx = s => typeof window._t === 'function' ? window._t(s) : s;
  let rotulo = null, anel = null, mira = null, espera = null, esperaDesde = 0;
  const barras = criarBarras(THREE, M), _cab = { x: 0, y: 0, z: 0 }; cena.add(barras.malha);
  const cabeca = d => { _cab.x = d.x; _cab.y = (d.alt || 0) + 2.1 * M; _cab.z = d.y; return _cab; };
  const _p = new THREE.Vector3();
  /* o ponto do mundo no palco: em px do canvas do palco (os rótulos vão
     dentro dele, na mesma camada — fora, a tela cheia da cena os cobria) */
  /* (só na arquibancada: a altura do degrau embaixo de um ponto; a rua é plana) */
  function chaoSob(x, z) { return cenario && (cenario.estadio || cenario.salao) ? cenario.pisoEm(x, z) : 0; }
  /* (onde está o boneco na tela, pros balões da reunião: a cabeça e o pé, em px da janela — main.js, `posicionarBaloesDaReuniao`) */
  function projetar(d) {
    const u = M * metro(), p = chaoSob(d.x, d.y) + (d.alt || 0), a = naTela(d.x, p + (d.sentado ? 1.4 : 1.85) * u, d.y); if (!a.frente) return null;
    const b = naTela(d.x, p, d.y), r = (tela.offsetParent || document.body).getBoundingClientRect(); return { x: a.x + r.left, cima: a.y + r.top, baixo: b.y + r.top };
  }
  projetar.chave = () => cam.position.toArray().concat(cam.quaternion.toArray()).map(v => v.toFixed(2)).join() + tela.offsetWidth + '|' + tela.offsetHeight;
  function naTela(x, y, z) {
    _p.set(x, y, z).project(cam);
    return { x: tela.offsetLeft + (_p.x + 1) / 2 * tela.offsetWidth, y: tela.offsetTop + (1 - _p.y) / 2 * tela.offsetHeight, frente: _p.z < 1 && _p.z > -1 };
  }
  const noPalco = el => { el.style.position = 'absolute'; el.style.zIndex = '4'; (tela.parentElement || document.body).appendChild(el); return el; };
  function desenharLider(j) {
    const l = lider(j);
    if (!rotulo) return;
    if (!l || !l.lider || quemFicou(j, l) !== l) { rotulo.hidden = true; return; }
    const a = naTela(l.x, (l.alt || 0) + chaoSob(l.x, l.y) + 2.15 * M * metro(), l.y);
    if (!a.frente) { rotulo.hidden = true; return; }
    rotulo.hidden = false;
    rotulo.style.left = Math.round(a.x) + 'px'; rotulo.style.top = Math.round(a.y) + 'px';
    if (TO.diaJogo.J && l.ergueAte > TO.diaJogo.J.t) { rotulo.hidden = true; return; }      // (erguendo a peça: o nome tapava o pano)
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
    /* o miolo: o círculo do meio, onde a bomba machuca muito mais (acompanha o tamanho da zona) */
    const fm = (TO.diaJogo.ponte.mioloBomba || 46) / (TO.diaJogo.ponte.raioBomba || 92);
    const miolo = new THREE.Mesh(new THREE.CircleGeometry(fm, 40), cor('#e01c14', 0.42)), aroM = new THREE.Mesh(new THREE.RingGeometry(fm * 0.93, fm, 48), cor('#ffd04a', 0.9));
    miolo.position.z = 0.02; aroM.position.z = 0.03; miolo.renderOrder = aroM.renderOrder = 13; zona.add(miolo, aroM);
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
    dica.textContent = matchMedia('(pointer: coarse)').matches ? tx('solte pra jogar') : tx('clique · E joga · Esc cancela');
    noPalco(dica);
    return { g, zona, aro, alcance, arco, dica };
  }
  function desenharMira(j) {
    const Pt = TO.diaJogo && TO.diaJogo.ponte, m = Pt && Pt.mira, l = m && lider(j);
    if (!m || !l || !l.lider) { if (mira) { mira.g.visible = false; mira.dica.hidden = true; } return; }
    if (!mira) mira = montarMira();
    mira.g.visible = true;
    const raio = Pt.raioBomba || 92, pul = 0.5 + 0.5 * Math.sin(performance.now() / 140);
    /* (no piso mais alto da roda: na praça e na calçada, mais altas que a rua, a zona ficava enterrada) */
    const chao = (x, z, r) => { let a = 0; if (cenario && cenario.pisoEm) for (let i = 0; i < 9; i++) a = Math.max(a, cenario.pisoEm(x + (i ? Math.cos(i * 0.785) * r : 0), z + (i ? Math.sin(i * 0.785) * r : 0)) || 0); return a; };
    const y = chao(m.x, m.y, raio * 0.8) + 0.08 * M;
    mira.zona.position.set(m.x, y, m.y); mira.zona.scale.set(raio, raio, 1); mira.zona.material.opacity = 0.14 + 0.1 * pul;
    mira.aro.position.set(m.x, y + 0.01, m.y); mira.aro.scale.set(raio, raio, 1); mira.aro.material.opacity = 0.65 + 0.3 * pul;
    mira.alcance.position.set(l.x, chao(l.x, l.y, (Pt.alcanceBomba || 210) * 0.95) + 0.08 * M, l.y);
    const P = mira.arco.geometry.attributes.position, y0 = 1.5 * M, dist = Math.hypot(m.x - l.x, m.y - l.y), h = Math.max(1.2 * M, dist * 0.3);
    for (let i = 0; i <= 32; i++) { const k = i / 32; P.setXYZ(i, l.x + (m.x - l.x) * k, y0 + (y - y0) * k + 4 * h * k * (1 - k), l.y + (m.y - l.y) * k); }
    P.needsUpdate = true; mira.arco.geometry.computeBoundingSphere(); mira.arco.computeLineDistances();
    const t = naTela(m.x + Math.sin(orb.az) * raio, y, m.y + Math.cos(orb.az) * raio);
    mira.dica.hidden = !t.frente;
    /* (sem sair do palco: no celular a dica ficava cortada na borda) */
    if (t.frente) { const w = mira.dica.offsetWidth / 2 + 6; mira.dica.style.left = Math.round(Math.max(tela.offsetLeft + w, Math.min(tela.offsetLeft + tela.offsetWidth - w, t.x))) + 'px'; mira.dica.style.top = Math.round(t.y + 8) + 'px'; }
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
    bonecosDoNivel(); if (cenario && cenario.volta) cenario.volta.grupo.visible = comSombra();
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
    if (fps >= 25 || QUALIDADE === 'minima') return;
    descerPara(NIVEIS[NIVEIS.indexOf(QUALIDADE) - 1]);
    vigia.folga = t + 2500;
  }
  bonecosDoNivel(); if (PROC) { B.cfg.nivelLeve = true; B.cfg.pecasTri = 0.25; B.cfg.grade = 0.055; B.cfg.pecasPerto = 6; B.cfg.album = 8; B.cfg.nitidez = () => nitidez * aperto(); B.cfg.tetoCheio = 4; }

  /* =========================================================
     A FOTO DO TROFÉU (dono, 28/12/2026: "essa imagem de tomar bandeira tá muito simples"). Eram quatro bonecos vistos de cima e um quadrado. Agora é a foto que a
     torcida tira de verdade: no lugar da briga, em 3D, o bonde junto, dois segurando a peça tomada DE CABEÇA PRA BAIXO, o resto comemorando atrás, e a câmera na altura
     do peito. O cenário é o da briga, que fica guardado depois do fim; o quadro sai uma vez, grande e encolhido (as beiradas ficam lisas), então serve pro
     computador sem placa também.
     `opc`: { pano (imagem ou canvas), tipo: 'bandeira' | 'faixa', torcida: { id, cor, cor2, cor3 }, nomes: [...], onde: { x, y } }
     ========================================================= */
  function ondePosar(onde, largura, dist) {
    const A = TO.diaJogo.arredores, livre = (x, z) => A.caminhavel(x, z) && (cenario.estadio || cenario.alturaEm(x, z) < 0.5 * M), sx = rumoSol.x, sz = rumoSol.z, sl = Math.hypot(sx, sz) || 1; let melhor = null;
    for (let r = 0; r <= 42 * M; r += 2.2 * M) for (let a = 0; a < (r ? 14 : 1); a++) {
      const x = onde.x + Math.cos(a / 14 * 6.283) * r, z = onde.y + Math.sin(a / 14 * 6.283) * r; if (!livre(x, z)) continue;
      for (let g = 0; g < 12; g++) {
        const az = g / 12 * 6.283, fx = Math.sin(az), fz = Math.cos(az), lx = fz, lz = -fx; let ok = true;      // (f: do bonde pra câmera)
        for (let u = -1; u <= 1 && ok; u += 0.5) for (const v of [-1.4, 0, 1.2]) if (!livre(x + lx * u * largura / 2 + fx * v * M, z + lz * u * largura / 2 + fz * v * M)) { ok = false; break; }
        if (!ok) continue;
        let longe = 0; while (longe < 10 && livre(x + fx * (longe + 1) * M, z + fz * (longe + 1) * M)) longe++; if (longe < dist / M + 0.8) continue;      // (o caminho até a câmera livre: nem parede, nem mureta)
        /* (na arquibancada a câmera fica do lado de baixo: atrás da turma, o degrau que sobe) */
        if (cenario.estadio && chaoSob(x + fx * 3 * M, z + fz * 3 * M) > chaoSob(x, z) - 0.3 * M) continue;
        /* (de frente pro sol; com um respiro atrás; perto de onde a peça foi tomada) */
        let atras = 0; while (atras < 14 && livre(x - fx * (atras + 1.5) * M, z - fz * (atras + 1.5) * M)) atras++;
        const nota = (fx * sx + fz * sz) / sl * 1.4 + Math.min(atras, 8) * 0.09 - r / M * 0.05; if (!melhor || nota > melhor.nota) melhor = { nota, x, z, fx, fz, lx, lz };
      }
    }
    return melhor;
  }
  /* o pano: preso nos pontos `P` (a linha de cima, da esquerda pra direita), cai com o peso dele; entre dois pontos a beirada faz barriga e as dobras nascem neles */
  function panoPreso(P, alto, img, frente) {
    const NX = 48, NY = 26, g = new THREE.PlaneGeometry(1, 1, NX, NY), p = g.attributes.position, uv = g.attributes.uv, n = P.length - 1, v = new THREE.Vector3();
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
      const k = j * (NX + 1) + i, u = i / NX, d = j / NY, q = Math.min(n - 1, Math.floor(u * n)), t = u * n - q, vao = P[q].distanceTo(P[q + 1]), barriga = 4 * t * (1 - t), perto = 1 - Math.min(1, barriga * 1.4);
      v.lerpVectors(P[q], P[q + 1], t); v.y -= barriga * vao * 0.075 * (1 - d * 0.45) + d * alto;
      const onda = (Math.sin(u * 17 + d * 2.4) * 0.030 + Math.sin(u * 7.3 - d * 3.1 + 1.7) * 0.045) * (0.25 + d) + perto * Math.sin(d * 9 + u * 5) * 0.02 + Math.sin(u * 3.1 + 0.4) * 0.03;
      v.addScaledVector(frente, (onda + 0.03) * M); p.setXYZ(k, v.x, v.y, v.z);
      uv.setXY(k, 1 - u, d);      // (de cabeça pra baixo: é assim que se mostra a peça dos outros)
    }
    g.computeVertexNormals();
    const c = document.createElement('canvas'), esc = Math.min(2, 1024 / Math.max(img.width, img.height)); c.width = Math.round(img.width * esc); c.height = Math.round(img.height * esc);
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(img, 0, 0, c.width, c.height);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const m0 = new THREE.MeshStandardMaterial({ map: t, roughness: 0.92, side: THREE.DoubleSide, alphaTest: 0.4 }), m = PROC ? deProcessador(m0) : m0, malha = new THREE.Mesh(g, m);
    malha.castShadow = malha.receiveShadow = true; malha.userData.fim = () => { g.dispose(); t.dispose(); m.dispose(); m0.dispose(); }; return malha;
  }
  async function fotoDoTrofeu(opc) {
    if (!renderer || !cenario || !VISUAL_NOVO || !B.temBoneco || !B.temBoneco() || !opc || !opc.pano) return null;
    const bandeira = opc.tipo === 'bandeira', dela = (opc.pano.width || 4) / (opc.pano.height || 1), alto = (bandeira ? 1.42 : 1.02) * M, largo = bandeira ? alto : Math.min(5.4 * M, alto * dela), quantos = bandeira ? 2 : Math.max(4, Math.min(6, Math.round(largo / M / 1.05)));
    const larg = 1280, alt = 720, FOTO = 33, dist = (largo / M + (bandeira ? 3.1 : 1.9)) * M / 2 / Math.tan(FOTO * Math.PI / 360) / (larg / alt);
    const L = ondePosar(opc.onde || { x: orb.alvo.x, y: orb.alvo.z }, largo + 2.6 * M, dist); if (!L) return null;
    const T = opc.torcida || {}, nomes = opc.nomes && opc.nomes.length ? opc.nomes : ['Tico', 'Rafinha', 'Bidu', 'Neguinho'], rumo = Math.atan2(L.fx, L.fz), y0 = cenario.pisoEm ? cenario.pisoEm(L.x, L.z) : 0, chaoDe = (x, z) => cenario.estadio ? chaoSob(x, z) : y0;
    const frente = new THREE.Vector3(L.fx, 0, L.fz), lado = new THREE.Vector3(L.lx, 0, L.lz);
    /* os jeitos da turma: os dois braços no alto, um punho no alto, apontando pra peça, a mão na cabeça de quem não acredita, palma */
    const JEITO = [
      p => { p.ombro = [-2.75, -2.6]; p.ombroZ = [-0.36, -0.3]; p.cotovelo = [-0.2, -0.16]; p.punho = [1, 1]; p.olhaX = -0.18; },
      p => { p.ombro[0] = -2.8; p.ombroZ[0] = -0.2; p.cotovelo[0] = -0.2; p.punho[0] = 1; p.olhaX = -0.1; p.tomba = 0.05; },
      p => { p.ombro[1] = -1.0; p.ombroZ[1] = 0.1; p.cotovelo[1] = -0.3; p.inclina = 0.12; p.olhaX = 0.2; },
      p => { p.ombro[1] = -2.7; p.ombroZ[1] = -0.26; p.cotovelo[1] = -0.2; p.punho[1] = 1; p.ombro[0] = -0.5; p.cotovelo[0] = -1.5; p.punho[0] = 1; p.olhaX = -0.2; },
      p => { p.ombro = [-0.8, -0.8]; p.cotovelo = [-1.1, -1.1]; p.maoZ = [0.5, 0.5]; p.ombroZ = [0.15, 0.15]; p.pulso = [-0.2, -0.2]; }];
    const tirar = () => {
      const g = new THREE.Group(), gente = [], fora = [];
      const poe = (i, dx, dz, gira, montar) => { const q = B.bonecoPosado({ nome: nomes[i % nomes.length] + (i >= nomes.length ? '|' + i : ''), lado: 'mandante', torcida: T.id, cor: T.cor, cor2: T.cor2, cor3: T.cor3 || null, lider: false }, i, montar); q.raiz.position.set(L.x + lado.x * dx * M + frente.x * dz * M, 0, L.z + lado.z * dx * M + frente.z * dz * M); q.raiz.position.y = chaoDe(q.raiz.position.x, q.raiz.position.z); q.raiz.rotation.y = rumo + gira; g.add(q.raiz); gente.push(q); return q; };
      const visiveis = []; for (const o of cena.children) if (o.visible && !o.isLight && o !== cenario.grupo && o !== fundoLonge.grupo && o !== sol.target) { visiveis.push(o); o.visible = false; }
      const antes = { tam: renderer.getSize(new THREE.Vector2()), pr: renderer.getPixelRatio(), auto: renderer.shadowMap.autoUpdate, exp: renderer.toneMappingExposure, sombra: sol.shadow.camera.right }, abre = v => { const q = sol.shadow.camera; q.left = q.bottom = -v; q.right = q.top = v; q.updateProjectionMatrix(); };
      let url = null;
      try {
        let i = 0; const segura = [];
        if (bandeira) {
          /* dois na ponta, cada um com o braço de dentro esticado; o outro braço, no alto */
          for (const s of [-1, 1]) segura.push([poe(i++, s * (largo / M / 2 + 0.6), 0.05, -s * 0.12, (p, f) => { const k = s < 0 ? 1 : 0, o = 1 - k; p.ombro[k] = -0.3; p.ombroZ[k] = -1.22; p.cotovelo[k] = -0.12; p.punho[k] = 1; p.ombro[o] = -2.8; p.ombroZ[o] = -0.22; p.cotovelo[o] = -0.22; p.punho[o] = 1; p.olhaX = -0.12; p.olhaY = -s * 0.25; }), s]);
          for (const [dx, dz] of [[-0.6, -0.6], [0.02, -0.7], [0.62, -0.58]]) poe(i++, dx, dz, (i % 3 - 1) * 0.12, JEITO[[0, 3, 1][i % 3]]);
        } else for (let k = 0; k < quantos; k++) segura.push([poe(i++, (k / (quantos - 1) - 0.5) * (largo / M - 0.25), -0.12, 0, (p, f) => { p.ombro = [-1.15, -1.15]; p.ombroZ = [0.16, 0.16]; p.cotovelo = [-0.42, -0.42]; p.maoZ = [0.1, 0.1]; p.punho = [1, 1]; p.olhaX = k % 3 === 1 ? 0.18 : -0.06; p.olhaY = (k % 3 - 1) * 0.22; }), 0]);
        /* a turma de trás e as beiradas: braço no alto, provocando, apontando pra peça */
        const lg = largo / M / 2, atras = bandeira ? [-1.85, -1.1, -0.32, 0.4, 1.12, 1.9] : Array.from({ length: Math.max(5, quantos + 1) }, (_, k, n = Math.max(5, quantos + 1)) => (k / (n - 1) - 0.5) * (largo / M + 0.9));
        for (const dx of atras) poe(i++, dx + ((i * 37) % 10 - 5) * 0.02, -1.25 - (i % 2) * 0.32, (i % 3 - 1) * 0.15, JEITO[[1, 0, 3, 0, 4, 1][i % 6]]);
        for (const s of [-1, 1]) poe(i++, s * (lg + (bandeira ? 1.5 : 1.15)), 0.15 + (s > 0 ? 0.15 : 0), -s * 0.42, (p, f, J) => { if (s > 0) { p.ombro[0] = -1.2; p.ombroZ[0] = -0.5; p.cotovelo[0] = -0.08; p.punho[0] = 1; p.inclina = 0.08; p.olhaY = 0.3; } else { f.provoca = { t: 0.5, dur: 1, tipo: 4 }; J.provocar(p, f, 1.4, 0); } });
        g.updateMatrixWorld(true); cena.add(g);
        /* o pano, preso onde as mãos estão */
        const pts = []; for (const [q, s] of segura) for (const [k, b] of q.maos.entries()) if (b && (!bandeira || k === (s < 0 ? 1 : 0))) pts.push(b.getWorldPosition(new THREE.Vector3()));
        pts.sort((a, b) => a.dot(lado) - b.dot(lado));
        const ym = pts.reduce((s, q) => s + q.y, 0) / pts.length; for (const q of pts) { q.y = ym + (q.y - ym) * 0.4; q.addScaledVector(frente, 0.07 * M); }
        const pano = panoPreso(pts, Math.min(alto, ym - y0 - 0.02 * M), opc.pano, frente); g.add(pano); fora.push(pano);
        g.traverse(o => { if (o.isMesh && !o.material.transparent) o.castShadow = true; });
        const F = 1.5, cf = new THREE.PerspectiveCamera(FOTO, larg / alt, 0.2 * M, cam.far);
        cf.position.set(L.x + frente.x * dist - lado.x * 0.5 * M, y0 + 1.42 * M, L.z + frente.z * dist - lado.z * 0.5 * M); cf.lookAt(L.x, y0 + 1.12 * M, L.z);
        sol.target.position.set(L.x, y0, L.z); sol.position.copy(sol.target.position).addScaledVector(rumoSol, 90 * M); sol.target.updateMatrixWorld(); abre(8 * M); renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;
        renderer.setPixelRatio(1); renderer.setSize(larg * F, alt * F, false); if (noite) renderer.toneMappingExposure = antes.exp * 1.9;
        renderer.render(cena, cf);
        const c = document.createElement('canvas'); c.width = larg; c.height = alt; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; 
        /* (a turma na sombra sai escura: a foto clareia até o meio do quadro ficar numa luz boa) */
        const mini = document.createElement('canvas'); mini.width = 32; mini.height = 18; const xm = mini.getContext('2d', { willReadFrequently: true }); xm.drawImage(renderer.domElement, 0, 0, 32, 18);
        const D = xm.getImageData(6, 4, 20, 12).data; let luz = 0; for (let k = 0; k < D.length; k += 4) luz += (D[k] * 0.3 + D[k + 1] * 0.59 + D[k + 2] * 0.11) / 255; luz /= D.length / 4;
        x.filter = `brightness(${Math.max(1, Math.min(1.32, 0.36 / Math.max(luz, 0.05))).toFixed(2)}) contrast(1.04)`; x.drawImage(renderer.domElement, 0, 0, larg, alt); x.filter = 'none';
        const v = x.createRadialGradient(larg / 2, alt * 0.52, alt * 0.45, larg / 2, alt * 0.52, larg * 0.62); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(0,0,0,.42)'); x.fillStyle = v; x.fillRect(0, 0, larg, alt);
        url = c.toDataURL('image/jpeg', 0.9);
      } finally {
        cena.remove(g); for (const q of gente) q.soltar(); for (const q of fora) q.userData.fim(); for (const o of visiveis) o.visible = true;
        renderer.setPixelRatio(antes.pr); renderer.setSize(antes.tam.x, antes.tam.y, false); renderer.shadowMap.autoUpdate = antes.auto; renderer.toneMappingExposure = antes.exp; abre(antes.sombra); sombraEm = null;
      }
      return url;
    };
    return B.fotoVestida(tirar);
  }
  /* ---------- a tela → o tabuleiro ---------- */
  const frenteDaCamera = () => { const fx = -Math.sin(orb.az), fz = -Math.cos(orb.az); return { fx, fz, rx: -fz, rz: fx }; };
  const ray = new THREE.Raycaster(), plano = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0), _n = new THREE.Vector2(), _hit = new THREE.Vector3();

  /* (a tela e o renderizador: na primeira cena, ou antes dela, com a chegada adiantada) */
  function criarTela() {
    tela = document.createElement('canvas');
    tela.id = 'djBriga3d';
    tela.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;display:block;image-rendering:auto';
    renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: !PROC, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace; if (PROC) renderer.debug.checkShaderErrors = false;      // (perguntar se cada material compilou para tudo até a resposta: meio segundo na abertura)
    if (PROC) esticador = criarEsticador(renderer);
    if (VISUAL_NOVO) {
      if (PROC && PARAM.get('rua') !== 'solta') corBarata();
      renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.9;
      renderer.shadowMap.enabled = comSombra(); renderer.shadowMap.type = PROC ? THREE.BasicShadowMap : THREE.PCFSoftShadowMap;
      new THREE.TextureLoader().load('img/ceu_dia.jpg?v=f3ef1d39cc', t => {
        t.mapping = THREE.EquirectangularReflectionMapping; t.colorSpace = THREE.SRGBColorSpace; ceu = t;
        luzDoCeu(t.image); const pm = new THREE.PMREMGenerator(renderer); ceuEnv = pm.fromEquirectangular(t).texture; pm.dispose();
        clima(J());
      });
    }
  }

  const R = {
    MODOS: [{ nome: 'perto', rot: 'câmera atrás do líder' }, { nome: 'alto', rot: 'a briga do alto' }],
    get ativo() { return montado; },
    get qualidade() { return QUALIDADE + (nitidez < 1 ? ' ' + Math.round(nitidez * 100) + '%' : ''); },
    montar(cv) {
      if (!cv || !cv.parentElement) return false;
      try {
        if (!renderer) criarTela();
      } catch (e) { console.warn('briga 3D sem WebGL:', e); renderer = null; tela = null; return false; }
      cvJogo = cv;
      if (tela.parentElement !== cv.parentElement) cv.parentElement.insertBefore(tela, cv.nextSibling);
      tela.hidden = false;
      montado = true; esperaDesde = performance.now(); orb.pronta = false; orb.zoom = 1; modo = 'perto'; orb.el = VISTAS.perto.el; orb.distReal = VISTAS.perto.dist;
      cv.addEventListener('pointerdown', aoDescer);
      addEventListener('pointermove', aoMover);
      addEventListener('pointerup', aoSoltar); addEventListener('pointercancel', aoSoltar);
      cv.addEventListener('wheel', aoRodar, { passive: true });
      document.body.classList.add('briga3d');
      if (rotulo) rotulo.remove(); if (espera) espera.remove();
      rotulo = document.createElement('div');
      rotulo.className = 'j3d-lider'; rotulo.hidden = true;
      rotulo.innerHTML = '<span></span><i><b></b></i>';
      noPalco(rotulo);
      espera = document.createElement('div'); espera.className = 'j3d-espera'; espera.textContent = tx('Montando a cena…');
      noPalco(espera);
      bonecos.limpar();
      return true;
    },
    /* o cenário ainda não chegou: quem roda a cena segura a briga (no máximo 12 s, ou 45 com ele a caminho; depois ela anda assim mesmo) */
    carregando() {
      const D = TO.diaJogo.arredores && TO.diaJogo.arredores.D;
      return montado && !(cenario && cenaFeita === D) && performance.now() - esperaDesde < (vindo && vindo === D ? 45000 : 12000);
    },
    desenhar(j, o) {
      if (!montado || !renderer) return;
      const vem = R.carregando(); if (espera && espera.hidden === vem) espera.hidden = !vem;
      const dt = Math.min(0.1, (o && o.dt) || 0.016);
      if (!(vem && PROC)) vigiar();
      ajustarTela();
      trocarCenario();
      /* (sem placa, com o "Montando a cena…" na frente: cada quadro do palco vazio custava mais que um pedaço da montagem, e os dois disputavam a mesma linha) */
      if (vem && PROC && R.carregando()) { try { if (j) bonecos.atualizar(j, dt); } catch (e) { console.error('briga 3D, os bonecos:', e); }
        if (++quadrosVindo === 4) try { if (!aquecida) aquecida = aquecerRua(renderer, cena, cam, sol); renderer.compile(cena, cam); } catch (e) { console.warn('briga 3D, compilar antes:', e); }
        return; }
      quadrosVindo = 0;
      if (cenario && cenario.ondas) cenario.ondas(performance.now() / 1000);
      if (cenario && cenario.peloLonge && ++quadroLonge % 12 === 1) cenario.peloLonge(cam);
      if (j) {
        if (cenario && cenario.abrirTeto) { cenario.abrirTeto(lider(j), dt); cenario.conferirPanos(); }
        seguir(j, dt); fundoLonge.seguir(cam);
        luzesDosPostes();
        B.cfg.anelPorCima = cenario && cenario.estadio ? 0.6 * M : 0;
        try { bonecos.atualizar(j, dt); } catch (e) { console.error('briga 3D, os bonecos:', e); }
        desenharLider(j); barras.desenhar(j, cabeca); desenharObjetivo(j); desenharMira(j);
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
          if (!o.isMesh || o.castShadow || o.isSprite || o.userData.longe) return;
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
      plano.constant = -chaoSob(orb.alvo.x, orb.alvo.z);      // (na arquibancada o dedo aponta pro degrau de quem a câmera segue)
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
      if (espera) { espera.remove(); espera = null; }
      if (mira) { mira.dica.remove(); cena.remove(mira.g); mira.g.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) x.material.dispose(); }); mira = null; }
      try { bonecos.limpar(); } catch (e) { console.error('briga 3D:', e); }
      /* o cenário fica guardado: a próxima briga no mesmo lugar abre na hora */
    },
    pedirCenario, adiantarCena,
    fotoDoTrofeu: opc => fotoDoTrofeu(opc),
    /* (os testes) */
    projetar,
    get _dbg() { return { esticador, porNitidez(n) { nitidez = n; }, cena, cam, orb, renderer, cenario, bonecos, clima, pintar, get modo() { return modo; }, get nivel() { return QUALIDADE; } }; }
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
  const B = await import('./bonecos3_cena.js?v=f3ef1d39cc&palco=briga3d');
  B.cfg.afinarCelulas = 72;
  /* (o bonde deles no fim da rua: boneco inteiro até uns 50 m, e dali pra lá a estátua com a roupa dele, não o de blocos) */
  B.cfg.estatuas = true; B.cfg.miniEntra = 15;
  const motor = criarMotor(MOVIMENTOS, OSSOS);
  B.cfg.gravado = (c, f, d, J, dt) => motor.aplicar(c, f, d, J, dt);
  palco = criarPalco(B, motor);
  return palco;
})().catch(e => { console.error('a briga em 3D não carregou:', e); return null; });

TO.jogo3d = TO.jogo3d || {};
const ultima = {};
let escritoNoLugar = '';            /* (o letreiro da subsede: "SUBSEDE RECIFE") */
let donoDoLugar = null;             /* (a torcida do lugar atacado: os panos são dela) */
/* O NOSSO BAR ATACADO (23/12/2026): a cena é feita pra quem ataca, e com o atacado sendo a gente o rival nascia dentro do nosso
   bar e nós na rua. Aqui os lados trocam: nós no salão e na varanda, eles descendo a transversal, todo mundo já acordado */
function nossaCasa(id) {
  const D = TO.dados.cenas[id]; if (!D || !D.dentro) return id;
  const nid = id + '-nosso'; if (TO.dados.cenas[nid]) return nid;
  const outro = l => l === 'mandante' ? 'visitante' : 'mandante', S = D.spawns, N = Object.assign({}, D, { id: nid, donos: 'mandante' });
  const dele = S.find(s => s.lado === 'mandante' && s.jogador), nosso = S.find(s => s.lado === 'visitante');
  N.spawns = S.map(s => { const n = Object.assign({}, s, { lado: outro(s.lado), id: s.id.replace(/^[a-z]+/, outro(s.lado)) }); delete n.guarda; delete n.jogador; if (s === nosso) n.jogador = true; return n; });
  if (!dele) return id;
  N.spawns.sort((a, b) => (a.lado === 'mandante' ? 0 : 1) - (b.lado === 'mandante' ? 0 : 1));
  N.entradas = D.entradas.map(e => Object.assign({}, e, { lado: outro(e.lado) }));
  if (D.faixas) N.faixas = { mandante: D.faixas.visitante, visitante: D.faixas.mandante };
  delete N.gatilho;
  TO.dados.cenas[nid] = N; return nid;
}
/* O TAMANHO DO BAR É O NÍVEL DELE (dono, 23/12/2026: "Os bares tem nível, isso quer dizer tamanhos diferentes"): o do bar
   que a briga atinge — o mais visado, o mesmo que sai quebrado e saqueado no fim (TO.financeiro.barMaisVisado) */
function nivelDoBar(id) {
  const E = TO.estado && TO.estado.E; if (!E || !id) return 1;
  const p = id === E.torcida.id ? E.patrimonio : TO.relacoes && TO.relacoes.mundo && TO.relacoes.mundo(E)[id];
  const b = TO.financeiro && TO.financeiro.barMaisVisado ? TO.financeiro.barMaisVisado(p && p.bares) : null;
  return Math.max(1, Math.min(3, (b && b.nivel) || 1));
}
/* a sede: cinco prédios; o nível 6 usa o do 5 */
function nivelDaSede(id) {
  const E = TO.estado && TO.estado.E; if (!E || !id) return 1;
  const m = id === E.torcida.id ? { sede: E.torcida.sedeNivel } : (TO.relacoes && TO.relacoes.mundo && TO.relacoes.mundo(E)[id]) || {};
  return Math.max(1, Math.min(5, Math.round(m.sede || 1)));
}
/* a subsede também: o nível da filial daquela cidade */
function nivelDaSubsede(FS) {
  const E = TO.estado && TO.estado.E, f = E && FS && TO.patrimonio.filialDe(E, FS.torcidaId, FS.cidade);
  return Math.max(1, Math.min(3, (f && f.nivel) || 1));
}
/* a cena 3D da chegada de um estádio (o nome dela em CENAS). Sem modelo gravado, a ficha nasce aqui, da cena de cima */
function cenaDaChegada(lp) {
  registrarCenas(); const base = String(lp).split('@')[0], achada = Object.entries(CENAS).find(([, c]) => c.arredores && c.base === base); if (achada) return achada[0];
  const R = (TO.dados.arredoresReais || {})[base]; if (!R || R.padrao === false || !R.mascara) return null;
  const f = fichaDaChegada(base, R); CENAS[f.id] = f; registrarArredores(f.id, f, TO.dados.cenas); return f.id;
}
/* (o itinerário do dia de jogo abriu: main.js) */
TO.jogo3d.adiantarChegada = lp => { if (!palco || !ligado() || !lp) return null; const id = cenaDaChegada(lp); return id ? palco.adiantarCena(id) : null; };
TO.jogo3d.palcoDe = (local, config) => {
  if (!palco || !ligado()) return null;
  let id = local === 'rua-livre' ? 'rua' : String(local || '');
  /* (a briga nos arredores de um estádio que tem os arredores de verdade em 3D: a cena dele, na variação do mandante) */
  if ((!id || id === 'arredores') && config && config.estadioLP) {
    const lp = String(config.estadioLP), achada = cenaDaChegada(lp), nome = achada && achada + lp.slice(lp.split('@')[0].length);
    if (nome && TO.dados.cenas[nome]) {
      try { palco.pedirCenario(achada); } catch (e) { console.error(e); }
      return { renderizador: palco, local: nome, falhou() { console.warn('os arredores em 3D não montaram: a cena de cima'); } };
    }
  }
  if (ehSalao(id) && TO.dados.cenas[id]) return { renderizador: palco, local: id, falhou() { console.warn('o salão em 3D não montou: a cena de cima'); } };
  if (id === 'praca-reuniao') id = pracaDaReuniao() || id;
  if (id === 'comercio') id = 'rua';
  if (/^reuniao-/.test(id)) {
    try { palco.pedirCenario(TO.dados.cenas[id].blender); } catch (e) { console.error(e); }
    return { renderizador: palco, local: id, falhou() { console.warn('a reunião em 3D não montou: a cena de cima'); } };
  }
  /* (dentro do estádio: a arquibancada em 3D, estadio3d.js) */
  { const E3 = TO.jogo3d.estadio3d; if (/^estadio-/.test(id) && !(config && config.assistir) && E3 && E3.temEstadio && E3.temEstadio(id)) return { renderizador: palco, local: id, falhou() { console.warn('a briga na arquibancada em 3D não montou: a cena de cima'); } }; }
  if (!CENAS_3D.test(id) && !CENAS[id] && !VARIANTES[id]) return null;
  /* (o ataque à SEDE vem como 'bar': a cena é a da sede, com o prédio do mapa 3D) */
  if (id === 'bar' && config && config.alvoTipo === 'sede') id = 'sede';
  /* (outro alvo que veio parar no bar luta no bar mesmo, em 3D: antes abria a cena de cima) */
  else if (id === 'bar' && config && config.alvoTipo === 'subsede') id = 'subsede';
  /* a cena que tem variação feita no Blender sorteia uma (sem repetir a última); `?cena3d=rua-b` escolhe */
  registrarCenas();
  let vs = (VARIANTES[id] || []).filter(v => TO.dados.cenas[v]);
  if (vs.length) {
    let pedida = null;
    try { pedida = new URLSearchParams(location.search).get('cena3d'); } catch (e) {}
    if (/^(bar|sede|subsede)$/.test(id) && !vs.includes(pedida)) {
      const quem = config && config.faixaDefensor === 'nos' ? TO.estado.E.torcida.id : config && config.rivalId;
      const n = id === 'subsede' ? nivelDaSubsede(config && config.faixaSub) : id === 'sede' ? nivelDaSede(quem) : nivelDoBar(quem), dele = vs.filter(v => CENAS[v].nivel === n);
      if (dele.length) vs = dele;
    }
    const resto = vs.length > 1 ? vs.filter(v => v !== ultima[id]) : vs;
    const v = vs.includes(pedida) ? pedida : resto[Math.floor(Math.random() * resto.length)];
    ultima[id] = v; id = v;
    try { palco.pedirCenario(v); } catch (e) { console.error(e); }
    escritoNoLugar = local === 'subsede' ? ('SUBSEDE ' + ((config && config.faixaSub && config.faixaSub.cidadeNome) || '')).trim().toUpperCase() : '';
    /* (na emboscada, o que tem tinta e pano é o ônibus: é de quem vem na caravana, o visitante) */
    const caravana = /^emb-/.test(local) && ((config && config.bondes) || []).find(b => b.lado === 'visitante');
    donoDoLugar = (caravana ? caravana.nossa : config && config.faixaDefensor === 'nos') ? TO.estado.E.torcida.id : (config && config.rivalId) || null;
    if (config && config.faixaDefensor === 'nos' && !/^(emb|treta)-/.test(local)) id = nossaCasa(v);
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
