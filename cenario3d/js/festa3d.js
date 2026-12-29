/* =========================================================
   A ARENA DA FESTA EM 3D (a festa de aniversário da torcida, 23/11/2026)

   O dono escolheu a festa como cena 3D ao vivo, e depois de ver a
   primeira (de blocos lisos e, na segunda, com jogo de luz e varal de
   lâmpadas) pediu: "retire o jogo de luz, retire essas lâmpadas
   pequenas no meio. O cenário precisa ser similar ao cenário antigo do
   mapa 3d. Tenha cuidado com o piso, dê mais realismo". Então a arena é
   montada com o MESMO kit do mapa 3D antigo (detalhe3d.js): o piso de
   placa de concreto com junta, mancha e rachadura, o muro pré-moldado,
   o poste, a mesa de plástico com as cadeiras, o freezer, o isopor, a
   lixeira, o sofá e a sombra de contato embaixo de cada peça — e as
   peças da festa (o palco com o grid de treliça, os telões, a torre de
   som, as tendas dos bares, o camarote elevado) no mesmo jeito: metro,
   textura pintada no canvas e luz parada.

   O chão é 3D (a placa de concreto da arena, a rua em volta); o que tem
   altura entra na mesma cena e na mesma câmera dos bonecos
   (bonecos3_cena.js, `porCenario`), com a câmera de cima e o
   cisalhamento de sempre — a frente e o topo das peças aparecem.

   A PLANTA É A DA CENA. Cada peça vem da lista `pecas` da cena
   (jogo.js, cena `festa`): tipo, pegada no tabuleiro (x, y, w, h, em
   px) e para onde a frente olha (`frente`: n, s, e, w). O tabuleiro
   tem 24 px por metro, e as peças são feitas em METROS, com a origem no
   chão, no centro, e a frente para +Z. Desde 28/12/2026 são as peças
   modeladas da oficina (pecas3d.js), no lugar dos blocos do kit.
   ========================================================= */
import * as THREE from '../../js/lib/three-0.160.0/three.module.min.js';
import * as K from './detalhe3d.js?v=401f4c74bb';

const M = 24;                                   // px do tabuleiro por metro
const ROT = { s: 0, n: Math.PI, e: Math.PI / 2, w: -Math.PI / 2 };
const PI = Math.PI;

/* ---------- materiais ---------- */
const { fosco, brilho, pintado, TEX } = K;
/* o que é só desta montagem (as placas e os telões com o nome da
   torcida): sai da placa de vídeo quando a montagem troca */
let proprios = [];
function painel(g, w, h, x, y, z, pintar, px = 512, ry = 0) {
  const cv = document.createElement('canvas');
  cv.width = px; cv.height = Math.max(16, Math.round(px * h / w));
  pintar(cv.getContext('2d'), cv.width, cv.height);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const mt = new THREE.MeshLambertMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.55 });
  proprios.push(mt);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mt);
  m.position.set(x, y + h / 2, z); m.rotation.y = ry;
  g.add(m); return m;
}
/* o texto cabe na largura (`larg`), com um contorno escuro pra ler de longe */
const texto = (c, t, x, y, tam, cor, peso = 900, larg = 0) => {
  const fonte = n => `${peso} ${n}px "Archivo Black","IBM Plex Sans",sans-serif`;
  c.font = fonte(tam);
  if (larg) { const w = c.measureText(t).width; if (w > larg) { tam = Math.floor(tam * larg / w); c.font = fonte(tam); } }
  c.textAlign = 'center'; c.textBaseline = 'middle';
  c.lineJoin = 'round'; c.lineWidth = Math.max(2, tam * 0.1); c.strokeStyle = 'rgba(0,0,0,.5)';
  c.strokeText(t, x, y);
  c.fillStyle = cor; c.fillText(t, x, y);
};
/* a cor do texto sobre a cor 1 da torcida: a 2, ou branco/preto se der igual */
function contraste(o) {
  if (o.cor2 && o.cor2.toLowerCase() !== String(o.cor1).toLowerCase()) return o.cor2;
  const c = new THREE.Color(o.cor1); return (c.r + c.g + c.b) / 3 > 0.55 ? '#111111' : '#ffffff';
}
/* o telão do show: a imagem parada (escura, com a faixa na cor da torcida) */
function fundoDeTelao(c, w, h, o) {
  const gr = c.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, '#101826'); gr.addColorStop(1, '#05070c');
  c.fillStyle = gr; c.fillRect(0, 0, w, h);
  c.fillStyle = o.cor1; c.globalAlpha = 0.85; c.fillRect(0, h * 0.62, w, h * 0.22); c.globalAlpha = 1;
}

/* =======================================================
   AS PEÇAS (28/12/2026) — modeladas na oficina (ferramentas/modelos/festa.py e as da rua), em metros, com a frente no +X; aqui a frente
   é +Z, então cada uma entra girada. `L` é a largura da pegada, `P` a profundidade. O que leva o nome da torcida (a faixa do palco, os
   telões, as placas) é pintado na hora e encosta no quadro preto que a peça já tem.
   ======================================================= */
let oficina = null;                                       // o módulo das peças, quando chega
const flutua = a => { const n = a.count, k = a.itemSize, f = new Float32Array(n * k), l = ['getX', 'getY', 'getZ']; for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) f[i * k + j] = a[l[j]](i); return new THREE.BufferAttribute(f, k); };
const geoLisa = new Map();                                // a geometria da peça em ponto flutuante, pra juntar tudo numa malha só
/* a peça `nome` em (x, y, z) de `g`, virada `giro` a mais; o material vira o fosco do kit (a cena dos bonecos não tem céu pra refletir) */
function por(g, nome, o, x = 0, y = 0, z = 0, giro = 0, esc = null, frente = true) {
  const q = oficina.peca(nome, { cor: o.cor1, cor2: o.cor2 }), c = new THREE.Group();
  for (const m of [...q.children]) {
    if (!geoLisa.has(m.geometry)) { const n = new THREE.BufferGeometry(), v = m.geometry; for (const a of ['position', 'normal', 'uv']) if (v.attributes[a]) n.setAttribute(a, flutua(v.attributes[a])); n.setIndex(v.index); geoLisa.set(v, n); }
    const s = oficina.MATERIAIS[m.name] || {}, cor = new THREE.Color(m.material.userData.cor || m.material.color).getStyle().replace(/ /g, '');
    let mt;
    if (s.folha) { const k = 'folhaDaFesta' + (s.dupla ? '2' : ''); mt = folhas[k] || (folhas[k] = new THREE.MeshLambertMaterial({ map: m.material.map, alphaTest: 0.5, side: s.dupla ? THREE.DoubleSide : THREE.FrontSide, polygonOffset: true, polygonOffsetFactor: -1 })); }
    else if (s.luz) mt = K.luz(cor);
    else mt = s.met > 0.5 || s.asp < 0.36 ? brilho(cor, 45, '#555555') : fosco(cor);
    c.add(new THREE.Mesh(geoLisa.get(m.geometry), mt));
  }
  if (esc) c.scale.set(...esc);
  c.position.set(x, y, z); c.rotation.y = (frente ? -PI / 2 : 0) + giro; g.add(c); return c;
}
const folhas = {};
const PECAS = {
  /* o palco de 13,3 × 6,7 m: a faixa na saia e o telão do fundo */
  palco(g, L, P, o) {
    por(g, 'palco_show', o, 0, 0, 0, 0, [P / 6.67, 1, L / 13.33]);
    painel(g, L, 0.9, 0, 0.62, P / 2 + 0.11, (c, w, h) => {
      c.fillStyle = o.cor1; c.fillRect(0, 0, w, h);
      texto(c, o.nome.toUpperCase(), w / 2, h / 2, h * 0.62, contraste(o), 900, w * 0.6);
    }, 1024);
    painel(g, L * 0.8, 6.2, 0, 2.0, -P / 2 + 0.76, (c, w, h) => {
      fundoDeTelao(c, w, h, o);
      texto(c, `${o.anos} ANOS`, w / 2, h * 0.36, h * 0.32, '#ffffff', 900, w * 0.6);
      texto(c, o.nome.toUpperCase(), w / 2, h * 0.73, h * 0.13, contraste(o), 900, w * 0.8);
    }, 1024);
    add(g, K.sombra(L, P, 0, 0, 0, 0.5));
  },
  telao(g, L, P, o) {
    por(g, 'telao_torre', o);
    painel(g, 5, 4.2, 0, 3.4, 0.075, (c, w, h) => {
      fundoDeTelao(c, w, h, o);
      texto(c, o.sigla || o.nome, w / 2, h * 0.36, h * 0.34, '#ffffff', 900, w * 0.8);
      texto(c, `${o.anos} ANOS`, w / 2, h * 0.73, h * 0.14, contraste(o), 900, w * 0.8);
    }, 512);
    add(g, K.sombra(3, P, 0, 0, 0, 0.4));
  },
  /* a grade de contenção: módulos de 2 m */
  gradil(g, L, P, o) { const n = Math.max(1, Math.round(L / 2.04)); for (let i = 0; i < n; i++) por(g, 'gradil', o, -L / 2 + (i + 0.5) * L / n, 0, 0, 0, [1, 1, L / n / 2.04]); },
  'torre-som'(g, L, P, o) {
    por(g, 'torre_som', o);
    painel(g, L, 0.8, 0, 1.35, P / 2 + 0.05, (c, w, h) => { c.fillStyle = o.cor1; c.fillRect(0, 0, w, h); texto(c, o.sigla || '', w / 2, h / 2, h * 0.65, contraste(o), 900, w * 0.85); }, 256);
    add(g, K.sombra(L, P, 0, 0, 0, 0.45));
  },
  'tenda-bar'(g, L, P, o) { por(g, 'tenda_bar', o); add(g, K.sombra(L, P, 0, 0, 0, 0.45)); },
  mesa(g, L, P, o, p) { por(g, 'mesa_bar', { cor1: '#eceae5' }, 0, 0, 0, Math.round(p.x * 7 + p.y) % 6); add(g, K.sombra(1.6, 1.6, 0, 0, 0, 0.3, true)); },
  /* o camarote elevado; a placa na ponta sul (o +X), que é a que a câmera vê */
  'camarote-alto'(g, L, P, o) {
    por(g, 'camarote', o);
    painel(g, P * 0.7, 1.0, 0, 4.5, 0, (c, w, h) => {
      c.fillStyle = '#121214'; c.fillRect(0, 0, w, h);
      c.fillStyle = o.cor1; c.fillRect(0, h * 0.82, w, h * 0.18);
      texto(c, 'CAMAROTE', w / 2, h * 0.42, h * 0.55, '#f2f0ea', 900, w * 0.9);
    }, 512, PI / 2).position.x = L / 2 + 0.04;
    add(g, K.sombra(L, P, 0, 0, 0, 0.4));
  },
  escada(g, L, P, o) { por(g, 'escada_camarote', o); },
  'banheiro-quimico'(g, L, P, o) { const n = Math.max(2, Math.floor(L / 1.2)); for (let i = 0; i < n; i++) por(g, 'banheiro', o, -L / 2 + (i + 0.5) * L / n); add(g, K.sombra(L, P, 0, 0, 0, 0.45)); },
  /* a barraca do espetinho, com o toldo nas cores */
  espetinho(g, L, P, o) { por(g, 'espetinho', maisViva(o)); add(g, K.sombra(L * 0.85, P, 0, 0, 0, 0.45)); },
  catraca(g, L, P, o) { por(g, 'catraca', o); add(g, K.sombra(L * 0.6, P * 0.8, 0, 0, 0, 0.35)); },
  /* o muro da arena: o pré-moldado em módulos de 2,5 m, com a faixa da torcida pendurada aqui e ali */
  tapume(g, L, P, o) {
    const n = Math.max(1, Math.round(L / 2.5));
    for (let i = 0; i < n; i++) por(g, 'muro_placa', o, -L / 2 + (i + 0.5) * L / n, 0, 0, 0, [1, 1, L / n / 2.5]);
    const k = Math.floor(L / 12);
    for (let i = 0; i < k; i++) painel(g, 4.2, 1.0, -L / 2 + (i + 0.5) * L / k, 1.1, 0.10, (c, w, h) => {
      c.fillStyle = o.cor1; c.fillRect(0, 0, w, h);
      c.fillStyle = contraste(o); c.fillRect(0, h * 0.08, w, h * 0.06); c.fillRect(0, h * 0.86, w, h * 0.06);
      texto(c, o.sigla || o.nome, w / 2, h / 2, h * 0.55, contraste(o), 900, w * 0.9);
    }, 256);
  },
  /* o pórtico da entrada, com o arco de balões */
  portico(g, L, P, o) {
    por(g, 'portico_festa', o);
    painel(g, L - 1.2, 1.3, 0, 3.1, 0.245, (c, w, h) => {
      c.fillStyle = o.cor1; c.fillRect(0, 0, w, h);
      texto(c, `FESTA DOS ${o.anos} ANOS`, w / 2, h * 0.36, h * 0.38, contraste(o), 900, w * 0.9);
      texto(c, o.nome.toUpperCase(), w / 2, h * 0.76, h * 0.24, contraste(o), 700, w * 0.9);
    }, 768);
    for (const x of [-L / 2 + 0.3, L / 2 - 0.3]) add(g, K.sombra(0.6, 0.6, x, 0, 0, 0.4));
  },
  /* a mesa do bolo: os anos na frente da toalha */
  bolo(g, L, P, o) {
    por(g, 'mesa_bolo', o);
    painel(g, 2.5, 0.5, 0, 0.2, 0.5, (c, w, h) => { c.fillStyle = o.cor2; c.fillRect(0, 0, w, h); texto(c, `${o.anos} ANOS`, w / 2, h / 2, h * 0.75, o.cor1 === o.cor2 ? contraste(o) : o.cor1, 900, w * 0.95); }, 512);
    add(g, K.sombra(3.4, 1.6, 0, 0, 0, 0.4));
  },
  /* o poste de iluminação: `giro` é pra onde os refletores olham */
  poste(g, L, P, o, p) { por(g, 'poste_festa', o, 0, 0, 0, (p && p.giro) || 0, null, false); },
  lixeira(g, L, P, o) { por(g, 'lixeira', o); }
};
/* a cor mais viva na frente (o toldo de uma torcida branca e azul sai azul) */
const viva = c => { const h = {}; new THREE.Color(c).getHSL(h); return h.s * (1 - Math.abs(2 * h.l - 1)); };
const maisViva = o => viva(o.cor2) > viva(o.cor1) ? { ...o, cor1: o.cor2, cor2: o.cor1 } : o;
const add = (g, m) => { g.add(m); return m; };
const DA_OFICINA = ['palco_show', 'telao_torre', 'gradil', 'torre_som', 'tenda_bar', 'mesa_bar', 'camarote', 'escada_camarote', 'banheiro', 'espetinho', 'catraca', 'muro_placa', 'portico_festa', 'mesa_bolo', 'poste_festa', 'lixeira'];

/* =======================================================
   O CHÃO: a rua de asfalto em volta e a arena de placa de concreto,
   com a mancha grande por cima (a terra que o povo traz no pé), as
   manchas de bebida e de óleo, as rachaduras e a areia
   soprada perto da entrada. Tudo pintado uma vez e repetido por metro
   (as TEX do kit).
   ======================================================= */
function chao(raiz, D) {
  const g = new THREE.Group(); g.scale.setScalar(M);
  const W = (D.largura || 1536) / M, H = (D.altura || 1024) / M;
  const r = K.sorteio(2311);
  raiz.add(g);
  g.add(K.chao(W + 20, H + 20, pintado('asfalto', TEX.asfalto()), 4, W / 2, -0.03, H / 2));
  const x0 = 30 / M, z0 = 30 / M, x1 = W - 30 / M, z1 = H - 22 / M;
  g.add(K.chao(x1 - x0, z1 - z0, pintado('concretoArena', TEX.concreto(), { cor: '#c9c3b8' }), 6, (x0 + x1) / 2, -0.015, (z0 + z1) / 2));
  g.add(K.folhaNoChao(x1 - x0, z1 - z0, K.decalque('manchasArena', TEX.manchasLonge(), '#ffffff', 0.55), (x0 + x1) / 2, -0.01, (z0 + z1) / 2));
  const dec = (tex, chave, op, x, z, s, ry) => g.add(K.folhaNoChao(s, s, K.decalque(chave, tex, '#ffffff', op), x, -0.005, z, ry));
  for (let i = 0; i < 14; i++) dec(TEX.oleo(), 'oleoArena', 0.35, (210 + r() * 260) / M, (380 + r() * 600) / M, 0.8 + r() * 1.4, r() * PI);
  for (let i = 0; i < 10; i++) dec(TEX.oleo(), 'oleoArena', 0.3, (420 + r() * 700) / M, (360 + r() * 580) / M, 0.6 + r() * 1.0, r() * PI);
  for (let i = 0; i < 12; i++) dec(TEX.rachadura(), 'rachaArena', 0.6, (100 + r() * 1300) / M, (120 + r() * 820) / M, 1.5 + r() * 2.5, r() * PI);
  for (let i = 0; i < 4; i++) dec(TEX.areiaSolta(), 'areiaArena', 0.55, (700 + r() * 140) / M, (920 + r() * 60) / M, 3 + r() * 2, r() * PI);
  raiz.remove(g);
  const j = K.juntar(g, 'chao');
  raiz.add(j);
}

/* =======================================================
   A MONTAGEM: o chão, e uma peça por item da planta, no lugar e na
   escala do tabuleiro (metros × 24), virada pra `frente`. Cada peça sai
   juntada por material (`juntar` do kit): a arena inteira fica em
   poucas chamadas de desenho.
   ======================================================= */
let atual = null;
export function cenarioDaFesta(D) {
  if (!D || !Array.isArray(D.pecas)) return null;
  const TO = window.TO || {}, E = TO.estado && TO.estado.E;
  const cores = E && E.torcida && TO.mundo ? TO.mundo.coresDaTorcida(E.torcida) : { cor: '#c0392b', cor2: '#f1f1f1', cor3: null };
  const P = (E && E.festaAniv) || {};
  const o = {
    cor1: cores.cor || '#c0392b', cor2: cores.cor2 || '#f1f1f1', cor3: cores.cor3 || null,
    nome: (E && E.torcida && E.torcida.nome) || 'Torcida',
    sigla: E && E.torcida && TO.mundo ? TO.mundo.siglaTorcida(E.torcida) : '',
    anos: P.idade || ''
  };
  liberar(atual);
  proprios = [];
  const raiz = new THREE.Group();
  raiz.name = 'festa3d';
  /* a festa é à noite: a luz da cena baixa um pouco (bonecos3_cena.js) */
  raiz.userData.luz = 0.84;
  /* o chão que sobe: o deque do camarote e as escadas (em px do tabuleiro) */
  const alturas = D.alturas || [];
  raiz.userData.alturaEm = (x, y) => {
    for (const a of alturas)
      if (x >= a.x && x <= a.x + a.w && y >= a.y && y <= a.y + a.h)
        return (a.rampa === 'x' ? (x - a.x) / a.w : 1) * a.alt * M;
    return 0;
  };
  chao(raiz, D);
  /* o chão aparece na hora; as peças, assim que baixam (uma vez por sessão). Se a festa fechou no meio, não montam */
  atual = raiz;
  raiz.userData.pronto = carregarPecas().then(() => { if (atual === raiz) montarPecas(raiz, D, o); }).catch(e => console.error('as peças da festa não vieram:', e));
  return raiz;
}
const carregarPecas = () => import('./pecas3d.js?v=401f4c74bb').then(async m => { m.usar(THREE); await m.carregar(DA_OFICINA); oficina = m; });
function montarPecas(raiz, D, o) {
  for (const p of D.pecas) {
    const f = PECAS[p.tipo];
    if (!f || p.sem3d) continue;
    const giro = ROT[p.frente || 's'] || 0;
    const deLado = p.frente === 'e' || p.frente === 'w';
    /* o gradil e o muro correm no lado mais comprido da pegada */
    const comprido = (p.tipo === 'gradil' || p.tipo === 'tapume') && p.h > p.w;
    const L = (deLado || comprido ? p.h : p.w) / M, Pz = (deLado || comprido ? p.w : p.h) / M;
    const g = new THREE.Group();
    g.position.set(p.x + p.w / 2, 0, p.y + p.h / 2);
    g.rotation.y = comprido && !deLado ? PI / 2 : giro;
    g.scale.setScalar(M);
    raiz.add(g);
    const k = new THREE.Group();
    g.add(k);
    f(k, L, Pz, o, p);
    const j = K.juntar(k);
    g.remove(k);
    g.add(j);
  }
}
/* o que é só desta montagem sai da placa: as malhas juntadas (geometria
   própria) e os materiais com o nome da torcida. O material do kit é
   guardado e serve à próxima montagem: fica. */
function liberar(g) {
  if (!g) return;
  g.traverse(m => { if ((m.isMesh || m.isLineSegments) && m.geometry) m.geometry.dispose(); });
  for (const mt of proprios) { if (mt.map) mt.map.dispose(); mt.dispose(); }
  proprios = [];
}
export { M as PX_POR_METRO };
