/* =========================================================
   OS MATERIAIS DAS CASAS — um por superfície (o reboco, o tijolo, a telha, o vidro...); a cor vem no vértice da malha
   (nucleo.mjs) e a textura, em metros. As texturas saem de texturas/gerar.py (as fotos são CC0, do ambientCG; o LEIAME de lá
   diz qual é qual): a cor é neutra (a média é 1, na metade da escala), então a tinta da casa dá a cor e a textura, a
   variação e o relevo.
   ========================================================= */
let THREE = null, base = '';
const cargas = [];
export const usarMateriais = (t, pasta) => { THREE = t; if (pasta) base = pasta.replace(/\/?$/, '/'); };
/* espera as texturas chegarem (antes de desenhar a cena) */
export const prontas = () => Promise.all(cargas);
/* a superfície: `cor` e `rel` (os arquivos texturas/<nome>_cor.jpg e _rel.jpg; `tex` é os dois), `m` (o tamanho da textura em
   metros; [largura, altura] se for diferente), `asp` (a aspereza), `met` (o metal), `f` (a força do relevo) */
export const SUPERFICIES = {
  reboco: { tex: 'reboco', m: 2.6, asp: 0.95, f: 0.5 }, grafiato: { tex: 'grafiato', m: 1.4, asp: 0.97, f: 1 }, chapisco: { cor: 'reboco', rel: 'reboco', m: 0.7, asp: 1, f: 2.2 }, descascado: { tex: 'descascado', m: 2.6, asp: 0.97 },
  cimento: { tex: 'concreto', m: 2.6, asp: 0.9, f: 0.7 }, concreto: { tex: 'concreto', m: 2.6, asp: 0.95 }, concreto_placas: { tex: 'concreto_placas', m: 3.6, asp: 0.93 }, laje: { tex: 'laje', m: 3.4, asp: 0.98, f: 0.6 },
  tijolo: { tex: 'tijolo', m: 1.8, asp: 0.95 }, tijolo_pintado: { cor: 'reboco', rel: 'tijolo', m: 1.8, asp: 0.9 }, baiano: { tex: 'baiano', m: 1.2, asp: 1 }, bloco: { tex: 'bloco', m: 1.6, asp: 1 }, bloco_pintado: { cor: 'reboco', rel: 'bloco', m: 1.6, asp: 0.92 },
  pedra: { tex: 'pedra', m: 1.5, asp: 0.95 }, pedra_arrimo: { tex: 'pedra_arrimo', m: 2.2, asp: 0.95 }, pedra_irregular: { tex: 'pedra_irregular', m: 1.9, asp: 0.92 }, filete: { tex: 'filete', m: 1.1, asp: 0.95 }, pedra_junta: { tex: 'pedra_junta', m: 1.8, asp: 0.92 },
  madeira: { tex: 'madeira_tabua', m: 1.2, asp: 0.75, f: 0.8 }, lambri: { tex: 'madeira_lambri', m: 1.8, asp: 0.75 }, ripado: { tex: 'ripado', m: 0.96, asp: 0.7 },
  azulejo: { tex: 'azulejo', m: 1.2, asp: 0.3 }, ceramica10: { tex: 'ceramica10', m: 1, asp: 0.35 }, pastilha: { tex: 'pastilha', m: 0.5, asp: 0.35 }, porcelanato: { tex: 'porcelanato60', m: 2.4, asp: 0.35 }, pedra_clara: { tex: 'porcelanato', m: 2.6, asp: 0.8 },
  granito: { tex: 'granito', m: 1.2, asp: 0.35 }, marmore: { tex: 'marmore', m: 2, asp: 0.25 }, acm: { tex: 'acm', m: 2.4, asp: 0.35, met: 0.2 },
  telha_colonial: { tex: 'telha_colonial', m: 4, asp: 0.9, f: 1.3 }, telha_envelhecida: { tex: 'telha_envelhecida', m: 4, asp: 0.95, f: 1.3 }, telha_romana: { tex: 'telha_romana', m: 4, asp: 0.85, f: 1.3 }, telha_esmaltada: { tex: 'telha_esmaltada', m: 4, asp: 0.35, f: 1.2 }, shingle: { tex: 'shingle', m: 2.4, asp: 0.95 },
  fibro: { tex: 'fibro', m: 1.77, asp: 0.97, f: 1.4 }, metal: { tex: 'metal', m: 3, asp: 0.5, met: 0.45, f: 1.2 }, trapezoidal: { tex: 'trapezoidal', m: 2, asp: 0.5, met: 0.3 }, enrolar: { tex: 'enrolar', m: 1.4, asp: 0.45, met: 0.3 },
  pintura: { asp: 0.55 }, telha_lisa: { asp: 0.9 }, metal_liso: { asp: 0.5, met: 0.3 }, ceramica_lisa: { asp: 0.9 }, terra: { cor: 'concreto', rel: 'reboco', m: 1.4, asp: 1, f: 1.5 }, lona: { asp: 0.75 },
  sebe: { tex: 'sebe', m: 1.5, asp: 0.9 }, hera: { tex: 'hera', m: 1.3, asp: 0.85 }, folhagem: { tex: 'folhagem', m: 1.6, asp: 0.8 }, grama: { tex: 'grama', m: 1.6, asp: 1 }, casca: { tex: 'casca', m: 0.9, asp: 1 }, casca_palmeira: { cor: 'casca', rel: 'enrolar', m: [0.9, 1.6], asp: 1, f: 0.45 }, v_liso: { asp: 0.7 },
  ...Object.fromEntries(['buxo', 'folhas', 'miuda', 'coracao', 'rubra', 'conifera', 'palma', 'leque', 'dracena', 'moita', 'espada', 'banana', 'flores', 'fios'].map(k => ['v_' + k, { folha: 'v_' + k, asp: 0.75 }])),
  /* o chão (texturas/pisos.py e ladrilhos.py): os pisos da calçada, o asfalto, a tinta gasta e as tampas (recortadas) */
  portuguesa: { tex: 'portuguesa', m: 1.5, asp: 0.9 }, caquinho: { tex: 'caquinho', m: 1.2, asp: 0.6 }, p_riscado: { tex: 'p_riscado', m: 1.2, asp: 0.95 }, p_ladrilho: { tex: 'p_ladrilho', m: 0.8, asp: 0.9 }, p_onda: { tex: 'p_onda', m: 2.5, asp: 0.9 }, p_xadrez: { tex: 'p_xadrez', m: 2.4, asp: 0.9 }, p_tatil_alerta: { tex: 'p_tatil_alerta', m: 0.5, asp: 0.85 }, p_tatil_rumo: { tex: 'p_tatil_rumo', m: 0.5, asp: 0.85 },
  p_espinha: { tex: 'p_espinha', m: 1.6, asp: 0.95 }, p_sextavado: { tex: 'p_sextavado', m: 1.4, asp: 0.95 }, p_ondulado: { tex: 'p_ondulado', m: 1.3, asp: 0.95 }, p_placas: { tex: 'p_placas', m: 2.4, asp: 0.95 }, p_osso: { tex: 'p_osso', m: 1.6, asp: 0.95 }, p_placas_mato: { tex: 'p_placas_mato', m: 2.5, asp: 0.97 }, p_concregrama: { tex: 'p_concregrama', m: 1.8, asp: 1 }, p_paralelo: { tex: 'p_paralelo', m: 1.6, asp: 0.95 }, p_paralelo_mato: { tex: 'p_paralelo_mato', m: 1.6, asp: 0.97 }, p_pedra: { tex: 'p_pedra', m: 3, asp: 0.92 }, p_seixo: { tex: 'p_seixo', m: 1, asp: 0.9 }, p_leque: { tex: 'p_leque', m: 2.2, asp: 0.95 },
  asfalto: { tex: 'asfalto', m: 6, asp: 0.96 }, asfalto_liso: { tex: 'asfalto_liso', m: 5, asp: 0.95 }, cimento_velho: { tex: 'cimento_velho', m: 2.6, asp: 0.97 }, brita: { tex: 'brita', m: 1.3, asp: 1, f: 1.6 }, terra_batida: { tex: 'terra_batida', m: 2, asp: 1 },
  r_tinta: { recorte: 'p_tinta', m: 1.7, op: 1, asp: 0.8 }, ...Object.fromEntries(['redonda', 'ferro', 'quadrada', 'dupla'].map(k => ['t_' + k, { recorte: 't_' + k, asp: 0.7, met: 0.2 }])),
  sujeira_leve: { alfa: 'respingo', op: 0.5 }, sujeira_media: { alfa: 'respingo', op: 0.85 }, sujeira_forte: { alfa: 'respingo', op: 1 }, escorrido_leve: { alfa: 'escorrido', op: 0.4 }, escorrido_media: { alfa: 'escorrido', op: 0.7 }, escorrido_forte: { alfa: 'escorrido', op: 1 },
  vidro: { asp: 0.06, met: 0.55 }, vidro_claro: { asp: 0.05, met: 0.2, transp: 0.35 }, vidro_espelho: { asp: 0.03, met: 0.95 }, vidro_fosco: { asp: 0.55, met: 0 }, vidro_canelado: { rel: 'enrolar', m: 0.4, asp: 0.35, f: 1.5 } };
const feitos = new Map(), imagens = new Map();
/* (quem desenha sem relevo nem baixa a foto dele: o computador sem placa) */
let relevo = true; export const semRelevo = () => { relevo = false; };
function imagem(arq, srgb) { const k = arq + (srgb ? 's' : ''); if (imagens.has(k)) return imagens.get(k); let ok, no; cargas.push(new Promise((a, b) => { ok = a; no = b; }));
  const t = new THREE.TextureLoader().load(base + arq, ok, undefined, () => { console.error('textura: ' + base + arq); ok(); }); void no; t.wrapS = THREE.RepeatWrapping; t.wrapT = /\.(png|webp)$/.test(arq) ? THREE.ClampToEdgeWrapping : THREE.RepeatWrapping; t.anisotropy = 8; if (srgb) t.colorSpace = THREE.SRGBColorSpace; imagens.set(k, t); return t; }
export function material(nome) { if (feitos.has(nome)) return feitos.get(nome); const s = SUPERFICIES[nome] || { asp: 0.95 };
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: s.asp != null ? s.asp : 0.95, metalness: s.met || 0 }); m.name = nome;
  const usa = (arq, srgb) => { const t = imagem(arq, srgb).clone(); t.repeat.set(1 / (Array.isArray(s.m) ? s.m[0] : s.m), 1 / (Array.isArray(s.m) ? s.m[1] : s.m)); return t; };
  if (s.tex || s.cor) { m.map = usa((s.cor || s.tex) + '_cor.jpg', true); m.color.setRGB(2, 2, 2); }
  if (relevo && (s.tex || s.rel)) { m.normalMap = usa((s.rel || s.tex) + '_rel.jpg', false); const f = s.f != null ? s.f : 1; m.normalScale.set(f, f); }
  if (s.alfa) { m.map = imagem(s.alfa + '.png', true); m.transparent = true; m.opacity = s.op; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -1; m.userData.semSombra = true; }
  /* (a tinta e as tampas do chão: a transparência da textura; a tinta se repete, a tampa não) */
  if (s.recorte) { const t = imagem(s.recorte + '.webp', true); if (s.m) { const c = t.clone(); c.wrapS = c.wrapT = THREE.RepeatWrapping; c.repeat.set(1 / s.m, 1 / s.m); m.map = c; } else m.map = t; m.color.setRGB(2, 2, 2); m.transparent = true; m.depthWrite = false; m.polygonOffset = true; m.polygonOffsetFactor = -1; }
  /* (a folhagem: recortada pela transparência, e a normal da copa vale dos dois lados do cartão) */
  if (s.folha) { m.map = imagem(s.folha + '.webp', true); m.color.setRGB(2, 2, 2); m.alphaTest = 0.42; }
  if (s.folha || /^(sebe|hera|folhagem|casca|v_liso)/.test(nome)) m.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')); };
  if (/^vidro/.test(nome)) m.envMapIntensity = nome === 'vidro_fosco' ? 0.3 : 1.1; else m.envMapIntensity = 0.25;
  if (s.transp) { m.transparent = true; m.opacity = s.transp; m.depthWrite = false; }
  feitos.set(nome, m); return m; }
