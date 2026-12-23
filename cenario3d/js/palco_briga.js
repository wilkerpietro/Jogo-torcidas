/* =========================================================
   O PALCO DA BRIGA NA CIDADE (o jogo 3D, 28/09/2026)

   O dono: "crie uma rua de casas de veraneio em pontas do mapa pra
   criar a cena de ataque à festa na casa com piscina".

   A briga é a MESMA do jogo de feed — o combate, a ponte, o HUD, os
   comandos —, e quem desenha é o cenário: o tabuleiro do combate (1536
   × 1024, em px) é um retângulo do mundo, em cima do lugar da cena (a
   casa da festa na rua de veraneio), e cada disco vira o boneco da
   cidade no ponto do mundo dele. O tabuleiro pode estar girado (a rua
   de veraneio corre de norte a sul numa praça, de leste a oeste em
   outra): `noMundo(x, y)` leva o ponto do tabuleiro pro mundo, `u` e
   `v` são os eixos x e y do tabuleiro no mundo.

   O contrato é o do renderizador da ponte (js/diajogo/tres.js): montar,
   desenhar, vetorDoTeclado, trocarCamera, MODOS, limparDeCima. O palco
   do cenário (`C.vida.palco`) dá os discos, o lugar e o rumo de cada
   um, e a câmera (`seguir`: ela vai atrás do líder, e o WASD é dele).
   O que o 2D da cena desenhava e o boneco não desenha fica aqui: a
   faixa estendida no muro (e enrolada no ombro de quem pegou) e o
   círculo do objetivo no chão.
   ========================================================= */
const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

/* as duas câmeras (V troca — o C é o chamar, como no jogo de feed): perto do líder e a casa inteira do alto (m e rad) */
const VISTAS = { perto: { dist: 21, el: 1.1 }, alto: { dist: 44, el: 1.3 } };

/* =========================================================
   A BRIGA À NOITE (24/11/2026)
   O dono mandou o vídeo de um jogo de rua à noite ("o visual ideal de
   profundidade do 3d, iluminação, jogabilidade e ângulo das cenas") e
   pediu as brigas no mapa 3D antigo, fora do jogo oficial, pra testar
   (a página cidade3d.html). O que o vídeo tem e o palco faz:
   - O ÂNGULO: câmera alta e inclinada (uns 52° do chão), longe e com a
     lente fechada (26°: a imagem achatada de teleobjetiva), olhando a rua
     na diagonal — a fachada do outro lado aparece. Ela segue a linha de
     frente da briga (`frenteDaBriga`, os três comandos), devagar.
   - O ESCURO: o céu e o luar descem a uma fração, o fundo e a névoa são
     quase pretos e a névoa fecha logo atrás da briga (cenario.js,
     `cenaNoturna`): o que a luz não acerta some.
   - AS LUZES (até 8 por quadro, `luzesDaCena`): a luz de poste em cima
     da briga (âmbar, a poça do meio), os SINALIZADORES da torcida (dois
     de cada lado, vermelhos, tremendo; quem cai larga o dele aceso no
     chão), o clarão e o FOGO da bomba (o fogo fica uns 5 s), o GIROFLEX
     da viatura (vermelho e azul).
   - A VINHETA nas bordas e a CHUVA fina.
   localStorage 'briga3d-dia' = '1' volta a briga de dia, como era.
   ========================================================= */
const VISTAS_NOITE = { perto: { dist: 38, el: 0.95 }, alto: { dist: 70, el: 1.1 } };
const NOITE_CENA = { hora: 22.5, fov: 26, ceu: 0.06, lua: 0.05, perto: 0.75, longe: 1.6, cor: '#020305' };
const DIAGONAL = 0.55;        // rad: a câmera olha a rua de lado, na diagonal
const noiteLigada = () => { try { return localStorage.getItem('briga3d-dia') !== '1'; } catch (e) { return true; } };

/* `o`: { C (o cenário), M (unidades por metro), cena (a do combate),
   noMundo(x, y) → [x, z], u, v (os eixos do tabuleiro no mundo), escala
   (unidades do mundo por px do tabuleiro; sem ela, 1), chao(x, y) → m (o
   piso ali), predio: {x, z} (o prédio que perde o telhado), peca (o grupo
   que entra na cena e sai no fim), semLonge (o chão de longe da praça sai
   junto: o palco à parte, na estrada), livre (a câmera sai da área da
   praça), vistas ({perto, alto}: {dist, el}), aoDesmontar(),
   e (a invasão no estádio, invasao.js) eixos(x, y) → {u, v} (os eixos
   do tabuleiro naquele ponto: o tabuleiro que segue a curva do anel),
   aCadaQuadro(j, THREE, grupo) (o que o palco desenha a mais: o gradil),
   posicoes ({ nos, eles }: a briga começa com cada um onde estava na rua,
   e o bonde deles vem pra cima),
   aoLimpar(), semGrades (o boneco não desenha as grades do combate) e
   comDia(discos) (os bonecos do dia de jogo que ficam em volta) } */
import { criarBarras } from './barras_vida.js?v=94115d7946';
export function palcoDeBriga(o) {
  const { C, M } = o, K = o.escala || 1, NOITE = noiteLigada(), VIS = NOITE ? VISTAS_NOITE : (o.vistas || VISTAS);
  /* A HORA NO RELÓGIO DA BRIGA (o HUD do jogo de feed, ponte.js): a da
     cidade — o dia de jogo no ar (ou a estrada), senão o relógio da vida da
     praça. Sem ela o relógio da briga começava às 18h, a noite da foto dos
     arredores, com a cidade às 15h (a varredura 2D × 3D) */
  {
    const T = window.TO && TO.jogo3d, h = T && T.dia ? T.dia.hora : null, rel = T && T.vida && T.vida.relogio;
    const min = typeof h === 'number' ? h / 60 : rel && typeof rel.minuto === 'number' ? rel.minuto : null;
    if (o.cena && typeof min === 'number' && isFinite(min)) o.cena.horaIni = ((Math.floor(min) % 1440) + 1440) % 1440;
  }
  let montado = false, THREE = null, grupo = null, modo = 'perto', seguindo = false;
  const PE = {}, PC = {};
  const J = () => (window.TO && TO.diaJogo && TO.diaJogo.J) || null;
  const ladoDoJogador = () => {
    const Cb = TO.diaJogo && TO.diaJogo.combate, j = J();
    return j && Cb && Cb.ladoDoJogador ? Cb.ladoDoJogador(j) : 'mandante';
  };
  /* quem a câmera segue: o líder de pé; sem ele, quem sobrou do nosso lado */
  function lider() {
    const j = J();
    if (!j) return null;
    const l = ladoDoJogador(), de = d => d.lado === l && d.vivo && !d.sumiu && !d.entrou;
    return j.discos.find(d => d.lider && de(d)) || j.discos.find(de) || null;
  }
  /* o tabuleiro no mundo */
  const pos = (x, y, d, P) => { const [wx, wz] = o.noMundo(x, y); P.x = wx; P.z = wz; P.y = o.chao(x, y) * M; return P; };
  /* e o mundo no tabuleiro (a volta do noMundo: a origem e os dois eixos, na escala) */
  const O0 = o.noMundo(0, 0);
  const doMundo = o.doMundo || ((wx, wz) => { const dx = wx - O0[0], dz = wz - O0[1]; return [(dx * o.u[0] + dz * o.u[1]) / K, (dx * o.v[0] + dz * o.v[1]) / K]; });
  const rumoDe = (vx, vy) => Math.atan2(vx * o.u[0] + vy * o.v[0], vx * o.u[1] + vy * o.v[1]);
  /* (no tabuleiro que curva, o rumo de cada um é o dos eixos onde ele está) */
  const EX = {};
  const rumo = d => {
    if (typeof d.rumo !== 'number') return undefined;
    if (!o.eixos) return rumoDe(Math.sin(d.rumo), Math.cos(d.rumo));
    const e = o.eixos(d.x, d.y, EX), vx = Math.sin(d.rumo), vy = Math.cos(d.rumo);
    return Math.atan2(vx * e.u[0] + vy * e.v[0], vx * e.u[1] + vy * e.v[1]);
  };
  /* os eixos perto do líder (o teclado e o arrasto da bomba) */
  const eixosDoLider = () => { const l = o.eixos ? lider() : null; return l ? o.eixos(l.x, l.y, EX) : o; };
  /* A CÂMERA: o alvo vai atrás do líder (macio); a distância e a
     inclinação são da vista, e a roda e o arrasto do cenário continuam
     valendo (girar em volta dele, chegar mais perto) */
  let espera0 = null;
  function seguir(dt, orb) {
    const l = lider();
    if (!l) return;
    /* A ESPERA DO BOTE (23/12/2026): escondido na esquina, a câmera sobe e mostra o bonde e quem vem; no sinal, volta */
    const jb = J(), espera = l.tocaia && jb && jb.bote && jb.bote.fase === 'espera' ? jb.discos.filter(d => d.vivo && d.lado !== l.lado) : [];
    if (espera.length) {
      if (!espera0) espera0 = { dist: orb.dist, el: orb.el };
      const [ax, az] = o.noMundo(l.x, l.y), [bx, bz] = o.noMundo(espera.reduce((a, d) => a + d.x, 0) / espera.length, espera.reduce((a, d) => a + d.y, 0) / espera.length);
      const r = Math.hypot(bx - ax, bz - az), f = r > 34 * M ? 17 * M / r : 0.5, k = 1 - Math.exp(-dt * 4);
      orb.alvo.x += (ax + (bx - ax) * f - orb.alvo.x) * k; orb.alvo.z += (az + (bz - az) * f - orb.alvo.z) * k;
      orb.dist += (Math.max(espera0.dist, Math.min(62 * M, r * 1.1 + 14 * M)) - orb.dist) * k; orb.el += (Math.max(1.3, espera0.el) - orb.el) * k;
      seguindo = true; return;
    }
    if (espera0) {
      const k = 1 - Math.exp(-dt * 4); orb.dist += (espera0.dist - orb.dist) * k; orb.el += (espera0.el - orb.el) * k;
      if (Math.abs(orb.dist - espera0.dist) < 0.5 * M) espera0 = null;
    }
    /* (à noite, com os três comandos: a linha de frente, e mais devagar) */
    const j0 = J(), Cb = TO.diaJogo && TO.diaJogo.combate;
    const fr = NOITE && j0 && Cb && Cb.comandosAtivos && Cb.comandosAtivos(j0) ? Cb.frenteDaBriga(j0) : null;
    const [wx, wz] = fr ? o.noMundo(fr.x, fr.y) : o.noMundo(l.x, l.y);
    const k = seguindo ? 1 - Math.exp(-dt * (fr ? 2.2 : 5)) : 1;
    orb.alvo.x += (wx - orb.alvo.x) * k; orb.alvo.z += (wz - orb.alvo.z) * k;
    /* O TREMOR DA CÂMERA (12/11/2026): chute forte, queda do líder, bomba e
       gás sacodem o alvo por um instante (`J.tremorCam`, de 0 a 1, do
       combate); o seguir macio traz de volta sozinho */
    const j = J(), tr = j && j.fase === 'ativo' ? (j.tremorCam || 0) : 0;
    if (tr > 0.03) { orb.alvo.x += (Math.random() * 2 - 1) * 0.3 * M * tr; orb.alvo.z += (Math.random() * 2 - 1) * 0.3 * M * tr; if (C.pedir) C.pedir(); }
    seguindo = true;
  }
  function vista(nome, voar) {
    modo = nome;
    const v = VIS[nome], orb = C.orb;
    /* na montagem a briga ainda não nasceu (a ponte monta o palco e só
       depois a noite): a câmera voa pro lugar de onde o nosso bonde sai */
    const l = voar ? null : lider(), sp = (o.cena.spawns || []).find(s => s.jogador) || (o.cena.spawns || [])[0];
    const [x, z] = l ? o.noMundo(l.x, l.y) : sp ? o.noMundo(sp.x, sp.y) : [orb.alvo.x, orb.alvo.z];
    /* longe (o palco à parte, na estrada): a câmera salta, não voa por cima de tudo */
    const az = Math.atan2(o.v[0], o.v[1]) + (NOITE ? DIAGONAL : 0);
    if (voar && Math.hypot(x - orb.alvo.x, z - orb.alvo.z) > 800 * M) { seguindo = false; C.olhar(x, z, v.dist * M, v.el, az); }
    else if (voar) { seguindo = false; C.voarPara(x, z, v.dist * M, v.el, az); }
    else { orb.dist = v.dist * M; orb.el = v.el; C.pedir(); }
  }

  /* =====================================================
     O QUE O BONECO NÃO DESENHA: a faixa e o objetivo
     ===================================================== */
  const panos = new Map();
  let anel = null, texturas = new Map(), escondidos = [];
  function texturaDe(F) {
    if (!F.img) return null;
    let t = texturas.get(F.img);
    if (!t) {
      t = new THREE.Texture(F.img);
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
      texturas.set(F.img, t);
    }
    /* (a tela da faixa é redesenhada quando a arte de verdade ou os
       escudos chegam — `versao` sobe — e a textura sobe de novo) */
    const v = F.img.versao || 0;
    if ((!t.version || t.userData.versao !== v) && (F.img.naturalWidth || F.img.width)) { t.userData.versao = v; t.needsUpdate = true; }
    return t;
  }
  function panoDe(F) {
    let p = panos.get(F);
    if (p) return p;
    const cor = (F.cores && F.cores.cor) || '#444';
    const mat = new THREE.MeshLambertMaterial({ color: '#ffffff', side: THREE.DoubleSide, transparent: true, alphaTest: 0.04 });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
    /* o contorno que pisca enquanto recolhem */
    const brilho = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#ffd35a', transparent: true, opacity: 0.5, side: THREE.DoubleSide, depthWrite: false }));
    /* enrolada no ombro de quem pegou: o rolo na cor da torcida */
    const rolo = new THREE.Mesh(new THREE.CylinderGeometry(0.08 * M, 0.08 * M, 1.0 * M, 10), new THREE.MeshLambertMaterial({ color: cor }));
    rolo.rotation.z = Math.PI / 2;
    const suporte = new THREE.Group(); suporte.add(rolo);
    grupo.add(brilho); grupo.add(mesh); grupo.add(suporte);
    p = { mesh, mat, brilho, suporte, cor, semImagem: true };
    panos.set(F, p);
    return p;
  }
  function desenharPanos(j) {
    const vistos = new Set();
    for (const F of j.faixas || []) {
      vistos.add(F);
      const p = panoDe(F);
      const tex = texturaDe(F);
      if (tex && p.mat.map !== tex) { p.mat.map = tex; p.mat.needsUpdate = true; }
      else if (!tex && p.semImagem) { p.mat.color.set(p.cor); p.semImagem = false; }
      const pendurada = F.estado === 'exposta' || F.estado === 'recolhendo', naMao = F.estado === 'na-mao' && F.portador;
      p.mesh.visible = pendurada; p.brilho.visible = pendurada && F.estado === 'recolhendo'; p.suporte.visible = !!naMao;
      if (pendurada) {
        /* NO MURO: o ponto é no chão, na frente dele; `dir` aponta pro muro.
           O pano fica em pé rente ao muro, de frente pra quem está no deck */
        const d = F.dir || [0, -1], enc = (F.encosto != null ? F.encosto : 10) - 1.5;
        /* (o pano é em px do tabuleiro: no mundo, vezes a escala) */
        const [wx, wz] = o.noMundo(F.x + d[0] * enc, F.y + d[1] * enc);
        const nx = -(d[0] * o.u[0] + d[1] * o.v[0]), nz = -(d[0] * o.u[1] + d[1] * o.v[1]);
        const w = F.w * K, h = F.h * K, y0 = o.chao(F.x, F.y) * M + Math.max(0.35 * M, 1.3 * M - h / 2);
        p.mesh.scale.set(w, h, 1); p.mesh.position.set(wx, y0 + h / 2, wz); p.mesh.rotation.set(0, Math.atan2(nx, nz), 0);
        if (p.brilho.visible) {
          p.brilho.scale.set(w + 0.25 * M, h + 0.25 * M, 1);
          p.brilho.position.set(wx - nx * 0.6, y0 + h / 2, wz - nz * 0.6); p.brilho.rotation.copy(p.mesh.rotation);
          p.brilho.material.opacity = 0.35 + 0.35 * Math.sin(j.t * 8);
        }
      } else if (naMao) {
        const q = pos(F.portador.x, F.portador.y, F.portador, PE);
        p.suporte.position.set(q.x, q.y + 1.5 * M, q.z);
        p.suporte.rotation.set(0, C.orb.az, 0);
      }
    }
    for (const [F, p] of panos) if (!vistos.has(F)) {
      grupo.remove(p.mesh); grupo.remove(p.brilho); grupo.remove(p.suporte);
      p.mesh.geometry.dispose(); p.mat.dispose(); p.brilho.geometry.dispose(); p.brilho.material.dispose();
      panos.delete(F);
    }
  }
  /* O NOME DO LÍDER em cima da cabeça, com a barra de vida (a camada 2D
     da cena, que fazia isso, não existe no palco da cidade) */
  let rotulo = null, barras = null;
  const PB = {}, cabeca = d => { const q = pos(d.x, d.y, d, PB); if (q) q.y += 2.02 * M; return q; };
  const PL = {}, QL = {};
  function desenharLider() {
    const l = lider();
    if (!rotulo) return;
    if (!l || !l.lider) { rotulo.hidden = true; return; }
    const q = pos(l.x, l.y, l, PL), a = C.vida.projetar(q.x, q.y + 2.05 * M, q.z, QL);
    if (!a.frente) { rotulo.hidden = true; return; }
    rotulo.hidden = false;
    rotulo.style.left = Math.round(a.x) + 'px'; rotulo.style.top = Math.round(a.y) + 'px';
    const nome = String(l.nome || ''), vida = l.hpMax ? clamp01(l.hp / l.hpMax) : 1;
    if (rotulo.dataset.nome !== nome) { rotulo.dataset.nome = nome; rotulo.firstChild.textContent = nome; }
    rotulo.lastChild.firstChild.style.width = Math.round(vida * 100) + '%';
  }
  const clamp01 = v => Math.max(0, Math.min(1, v || 0));
  /* O OBJETIVO: o círculo dourado no chão onde o líder tem de chegar */
  function desenharObjetivo(j) {
    const D = o.cena, l = ladoDoJogador(), e = (D.entradas || []).find(x => x.lado === l);
    if (!e) { if (anel) anel.visible = false; return; }
    if (!anel) {
      anel = new THREE.Mesh(new THREE.RingGeometry(0.78, 1, 40), new THREE.MeshBasicMaterial({ color: '#e0b040', transparent: true, opacity: 0.6, side: THREE.DoubleSide, depthWrite: false }));
      anel.rotation.x = -Math.PI / 2;
      grupo.add(anel);
    }
    const [wx, wz] = o.noMundo(e.x, e.y), r = Math.max(0.9 * M, (e.raio || 46) * 0.8 * K);
    anel.visible = true;
    anel.position.set(wx, o.chao(e.x, e.y) * M + 0.06 * M, wz);
    anel.scale.set(r, r, 1);
    anel.material.opacity = 0.45 + 0.3 * Math.sin(j.t * 3.2);
  }

  /* A MIRA DA BOMBA (o dono, 28/09/2026: "Adicione uma forma de mirar a
     bomba com o mouse no 3d"): a ponte abre (`ponte.mira`, no tabuleiro)
     e aqui ela vira o chão — a zona onde a bomba cai (o raio de dano), o
     X no meio, o alcance tracejado em volta do líder e o arco da mão
     dele até o ponto; embaixo, a dica */
  let mira = null;
  const PM1 = {}, PM2 = {}, QM = {}, PT = {};
  function montarMira() {
    const cor = (c, op, extra) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: op, depthWrite: false, side: THREE.DoubleSide, ...extra });
    const zona = new THREE.Mesh(new THREE.CircleGeometry(1, 48), cor('#e25028', 0.2));
    const aro = new THREE.Mesh(new THREE.RingGeometry(0.92, 1, 64), cor('#ff7846', 0.9));
    for (const m of [zona, aro]) { m.rotation.x = -Math.PI / 2; m.renderOrder = 12; }
    /* o miolo: o círculo do meio, onde a bomba machuca muito mais (acompanha o tamanho da zona) */
    const fm = (TO.diaJogo.ponte.mioloBomba || 46) / (TO.diaJogo.ponte.raioBomba || 92);
    const miolo = new THREE.Mesh(new THREE.CircleGeometry(fm, 40), cor('#e01c14', 0.42)), aroM = new THREE.Mesh(new THREE.RingGeometry(fm * 0.93, fm, 48), cor('#ffd04a', 0.9));
    miolo.position.z = 0.02; aroM.position.z = 0.03; miolo.renderOrder = aroM.renderOrder = 13; zona.add(miolo, aroM);
    const V = (x, z) => new THREE.Vector3(x, 0, z);
    const xis = new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints([V(-1, -1), V(1, 1), V(1, -1), V(-1, 1)]),
                                       new THREE.LineBasicMaterial({ color: '#ffdc5a', transparent: true, depthWrite: false }));
    xis.renderOrder = 13;
    /* o alcance: o círculo tracejado em volta do líder (em unidade de mundo: o tracejado não estica) */
    const R = (TO.diaJogo.ponte.alcanceBomba || 210) * K, pts = [];
    for (let i = 0; i <= 72; i++) pts.push(new THREE.Vector3(Math.cos(i / 72 * 2 * Math.PI) * R, 0, Math.sin(i / 72 * 2 * Math.PI) * R));
    const alcance = new THREE.Line(new THREE.BufferGeometry().setFromPoints(pts), new THREE.LineDashedMaterial({ color: '#ffffff', transparent: true, opacity: 0.4, dashSize: 0.35 * M, gapSize: 0.45 * M, depthWrite: false }));
    alcance.computeLineDistances(); alcance.renderOrder = 12;
    const arco = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(33 * 3), 3)),
                                new THREE.LineDashedMaterial({ color: '#ffdc5a', transparent: true, opacity: 0.95, dashSize: 0.25 * M, gapSize: 0.18 * M, depthWrite: false }));
    arco.frustumCulled = false; arco.renderOrder = 13;
    const g = new THREE.Group(); g.name = 'mira da bomba';
    g.add(zona, aro, xis, alcance, arco);
    grupo.add(g);
    const dica = document.createElement('div');
    dica.className = 'j3d-mira'; dica.hidden = true;
    dica.textContent = 'clique joga · 3 joga · Esc cancela';
    document.body.appendChild(dica);
    return { g, zona, aro, xis, alcance, arco, dica };
  }
  function desenharMira(j) {
    const Pt = TO.diaJogo && TO.diaJogo.ponte, m = Pt && Pt.mira, l = m && lider();
    if (!m || !l || !l.lider) { if (mira) { mira.g.visible = false; mira.dica.hidden = true; } return; }
    if (!mira) mira = montarMira();
    mira.g.visible = true;
    const raio = (Pt.raioBomba || 92) * K, pul = 0.5 + 0.5 * Math.sin(performance.now() / 140);
    /* o ponto (a ponte já puxa pra dentro do alcance) e o líder, no mundo */
    const q = pos(m.x, m.y, null, PM1), a = pos(l.x, l.y, l, PM2), yq = q.y + 0.06 * M;
    mira.zona.position.set(q.x, yq, q.z); mira.zona.scale.set(raio, raio, 1);
    mira.zona.material.opacity = 0.14 + 0.1 * pul;
    mira.aro.position.set(q.x, yq + 0.01 * M, q.z); mira.aro.scale.set(raio, raio, 1);
    mira.aro.material.opacity = 0.65 + 0.3 * pul;
    const cx = Math.max(0.35 * M, raio * 0.12);
    mira.xis.position.set(q.x, yq + 0.02 * M, q.z); mira.xis.scale.set(cx, 1, cx); mira.xis.rotation.y = C.orb.az;
    mira.alcance.position.set(a.x, a.y + 0.05 * M, a.z);
    /* o arco: da mão do líder (1,5 m) até o chão do ponto, mais alto quanto mais longe */
    const P = mira.arco.geometry.attributes.position, y0 = a.y + 1.5 * M, dist = Math.hypot(q.x - a.x, q.z - a.z), h = Math.max(1.2 * M, dist * 0.3);
    for (let i = 0; i <= 32; i++) {
      const k = i / 32;
      P.setXYZ(i, a.x + (q.x - a.x) * k, y0 + (yq - y0) * k + 4 * h * k * (1 - k), a.z + (q.z - a.z) * k);
    }
    P.needsUpdate = true; mira.arco.geometry.computeBoundingSphere(); mira.arco.computeLineDistances();
    /* a dica, embaixo da zona: na beira dela do lado da câmera */
    const az = C.orb.az, t = C.vida.projetar(q.x + Math.sin(az) * raio, yq, q.z + Math.cos(az) * raio, QM);
    mira.dica.hidden = !t.frente;
    if (t.frente) { mira.dica.style.left = Math.round(t.x) + 'px'; mira.dica.style.top = Math.round(t.y + 8) + 'px'; }
  }

  /* =====================================================
     A BRIGA COMEÇA ONDE ELES ESTÃO (o dono, 07/10/2026: "eu não gosto da
     ideia de parar a cena pra surgir outra cena da briga [...] a cena
     ocorre naturalmente com ela me atacando"): com `o.posicoes` ({ nos,
     eles }: os pontos do mundo de quem vinha andando na rua — o presidente
     primeiro), cada boneco do combate nasce no lugar de um deles, virado
     pro outro lado; quem sobra (o combate traz o efetivo inteiro, mais do
     que se via) entra logo atrás dos seus, e o bonde deles vem pra cima (a
     treta marcada faz o mesmo, main.js) — sem a ordem, quem chegou caçando
     dava meia-volta pra saída dele
     ===================================================== */
  let posicoesPostas = false;
  function porNasPosicoes(j) {
    posicoesPostas = true;
    const P = o.posicoes, A = TO.diaJogo && TO.diaJogo.arredores;
    const W = o.cena.largura || 1536, H = o.cena.altura || 1024;
    const nl = ladoDoJogador();
    const fora = d => d.sumiu || d.entrou || !d.vivo;
    const nossos = j.discos.filter(d => d.lado === nl && !fora(d)).sort((a, b) => (b.lider ? 1 : 0) - (a.lider ? 1 : 0));
    const deles = j.discos.filter(d => d.lado !== nl && !fora(d));
    const tab = l => (l || []).map(q => doMundo(q.x, q.z));
    const pn = tab(P.nos), pe = tab(P.eles);
    const centro = ps => ps.length ? [ps.reduce((a, q) => a + q[0], 0) / ps.length, ps.reduce((a, q) => a + q[1], 0) / ps.length] : null;
    const cn = centro(pn), ce = centro(pe);
    const colocar = (ds, ps, eu, outro) => {
      if (!ps.length || !ds.length) return;
      let ux = 0, uy = 0;
      if (eu && outro) { ux = eu[0] - outro[0]; uy = eu[1] - outro[1]; const l = Math.hypot(ux, uy) || 1; ux /= l; uy /= l; }
      ds.forEach((d, i) => {
        let x, y;
        if (i < ps.length) { x = ps[i][0]; y = ps[i][1]; }
        else {
          const k = i - ps.length, base = ps[k % ps.length], fila = 1 + Math.floor(k / ps.length);
          x = base[0] + ux * fila * 26 + (Math.random() - 0.5) * 24; y = base[1] + uy * fila * 26 + (Math.random() - 0.5) * 24;
        }
        x = Math.max(16, Math.min(W - 16, x)); y = Math.max(16, Math.min(H - 16, y));
        if (A && A.pontoLivreMaisProximo) { const q = A.pontoLivreMaisProximo(x, y, d.r || 7); if (q) { x = q.x; y = q.y; } }
        d.x = x; d.y = y; d.vx = 0; d.vy = 0;
        if (outro) d.rumo = Math.atan2(outro[0] - x, outro[1] - y);
      });
    };
    colocar(nossos, pn, cn, ce);
    colocar(deles, pe, ce, cn);
    /* QUEM ESTÁ NA RUA BRIGA, quem quer que tenha partido pra cima: o bonde
       deles vai no nosso. Sem a ordem, quem ficava longe de todo mundo (sem
       inimigo no raio) andava pra saída do lado dele e "entrava" ali — sumia
       da rua: medido, 16 dos 30 da concentração da TOC em 3 s */
    const alvo = [...new Set(j.discos.filter(d => d.doJogador).map(d => d.spawn))][0] || null;
    for (const sp of [...new Set(deles.map(d => d.spawn))]) j.bondes[sp] = Object.assign(j.bondes[sp] || { id: sp }, { humor: 'atacar', agirEm: 0, alvo });
    for (const d of deles) { d.guarda = false; d.daCasa = false; }
    j.acordou = true; j.paz = false;
  }

  /* =====================================================
     A NOITE: as luzes, os sinalizadores, o fogo, a chuva
     ===================================================== */
  let noite = null;
  function ligarVinheta(on) {
    let v = document.getElementById('brigaVinheta');
    if (on && !v) {
      v = document.createElement('div'); v.id = 'brigaVinheta';
      v.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:1;' +
        'background:radial-gradient(ellipse 75% 70% at 50% 52%, rgba(0,0,0,0) 45%, rgba(0,0,0,.55) 80%, rgba(0,0,0,.85) 100%)';
      const tela = C.vida.camera && document.querySelector('canvas');
      document.body.appendChild(v);
    } else if (!on && v) v.remove();
  }
  /* o brilho redondo (o fogo, a ponta do sinalizador) */
  function texturaDoBrilho() {
    const cv = document.createElement('canvas'); cv.width = cv.height = 64;
    const c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  function montarNoite(j) {
    const tex = texturaDoBrilho();
    const brilho = cor => new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: cor, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, fog: false }));
    /* OS SINALIZADORES: dois de cada lado, de quem fica atrás (o presidente não) */
    const sinais = [];
    for (const lado of ['mandante', 'visitante']) {
      const os = j.discos.filter(d => d.lado === lado && d.vivo && !d.lider);
      const atras = os.filter(d => d.linha === 'retaguarda'), base = atras.length >= 2 ? atras : os;
      for (let i = 0; i < Math.min(2, base.length); i++) {
        const d = base[Math.floor((i + 0.5) * base.length / 2)];
        const s = brilho(0xff3b1e); s.scale.set(0.9 * M, 0.9 * M, 1); grupo.add(s);
        const fumaca = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: 0x5a2a26, transparent: true, opacity: 0.22, depthWrite: false }));
        fumaca.scale.set(2.6 * M, 3.4 * M, 1); grupo.add(fumaca);
        sinais.push({ d, s, fumaca, fase: Math.random() * 10, chao: null });
      }
    }
    /* A CHUVA: riscos finos numa caixa em volta da câmera */
    const N = 700, gp = new Float32Array(N * 6), caixa = { x: 46 * M, y: 22 * M, z: 46 * M };
    const gotas = [];
    for (let i = 0; i < N; i++) gotas.push({ x: (Math.random() - 0.5) * caixa.x, y: Math.random() * caixa.y, z: (Math.random() - 0.5) * caixa.z, v: (16 + Math.random() * 6) * M });
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(gp, 3));
    const chuva = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0x9fb2c8, transparent: true, opacity: 0.18, depthWrite: false, fog: false }));
    chuva.frustumCulled = false; grupo.add(chuva);
    /* OS POSTES DE VERDADE (a planta: a lente da luminária de cada um, no
       mundo): os três mais perto da briga viram luz — poças separadas, com
       o escuro entre elas, como no vídeo */
    let postes = [];
    try {
      const ctx = C.vida.contextoDoDia ? C.vida.contextoDoDia() : null, c0 = o.noMundo(o.cena.largura / 2, o.cena.altura / 2);
      postes = (ctx && ctx.P && ctx.P.luzesDaRua ? ctx.P.luzesDaRua() : []).filter(p => Math.hypot(p.x - c0[0], p.z - c0[1]) < 140 * M);
    } catch (e) { console.error('palco da briga, os postes:', e); }
    noite = { tex, brilho, sinais, fogos: [], vistas: new WeakSet(), chuva, gotas, gp, caixa, t: null, chave: null, postes };
  }
  const PN = {};
  function desenharNoite(j) {
    if (!grupo || !THREE) return;
    if (!noite) { if (!j.discos || !j.discos.length) return; montarNoite(j); }
    const N = noite, t = j.t || 0, dt = N.t == null ? 0 : Math.max(0, Math.min(0.1, t - N.t)); N.t = t;
    const agora = performance.now() / 1000;
    const L = [];
    const luz = (x, y, prio, r, cor, alt) => { const q = pos(x, y, null, PN); L.push({ x: q.x, y: q.y + alt * M, z: q.z, r: r * M, cor, prio }); };
    /* a bomba: o clarão, e o fogo que fica */
    for (const p of j.projeteis || []) {
      if (p.explosao === undefined) continue;
      if (!N.vistas.has(p)) { N.vistas.add(p); N.fogos.push({ x: p.x, y: p.y, ate: t + 5 + Math.random() * 1.5, spr: null }); }
      const k = Math.min(1, p.explosao / 0.45);
      luz(p.x, p.y, 0, 18, [6 * (1 - k), 4.2 * (1 - k), 2.2 * (1 - k)], 1.2);
    }
    N.fogos = N.fogos.filter(f => { if (t < f.ate) return true; if (f.spr) f.spr.removeFromParent(); return false; });
    for (const f of N.fogos) {
      const tremor = 0.8 + 0.25 * Math.sin(agora * 23 + f.x) + 0.15 * Math.sin(agora * 41 + f.y), fim = Math.min(1, (f.ate - t) / 1.5);
      luz(f.x, f.y, 1, 10, [3.0 * tremor * fim, 1.2 * tremor * fim, 0.3 * tremor * fim], 0.8);
      if (!f.spr) { f.spr = N.brilho(0xff7a22); grupo.add(f.spr); }
      const q = pos(f.x, f.y, null, PN); f.spr.position.set(q.x, q.y + 0.5 * M, q.z);
      const sz = (1.4 + 0.4 * tremor) * M * fim; f.spr.scale.set(sz, sz * 1.3, 1);
    }
    /* o giroflex da viatura (vermelho e azul, trocando) */
    const v = j.viatura;
    if (v && v.chegou && typeof v.x === 'number') {
      const fase = Math.floor(agora * 5) % 2;
      luz(v.x, v.y, 1, 15, fase ? [2.4, 0.15, 0.1] : [0.15, 0.4, 2.6], 2.2);
    }
    /* os sinalizadores: na mão de quem o leva; quem cai deixa no chão, aceso (uns 8 s) */
    for (const S of N.sinais) {
      const d = S.d;
      if (!d.vivo && !S.chao) S.chao = { x: d.x, y: d.y, ate: t + 8 };
      const ondeX = S.chao ? S.chao.x : d.x, ondeY = S.chao ? S.chao.y : d.y;
      const aceso = !S.chao || t < S.chao.ate;
      const sumiu = d.sumiu && !S.chao;
      S.s.visible = S.fumaca.visible = aceso && !sumiu;
      if (!aceso || sumiu) continue;
      const tremor = 0.75 + 0.3 * Math.sin(agora * 31 + S.fase) + 0.12 * Math.sin(agora * 57 + S.fase * 2);
      const alt = S.chao ? 0.15 : 1.55;
      luz(ondeX, ondeY, 2, 11, [3.6 * tremor, 0.6 * tremor, 0.3 * tremor], alt + 0.3);
      const q = pos(ondeX, ondeY, null, PN);
      S.s.position.set(q.x, q.y + alt * M, q.z); const sz = (0.75 + 0.25 * tremor) * M; S.s.scale.set(sz, sz, 1);
      S.fumaca.position.set(q.x + 0.4 * M, q.y + (alt + 1.6) * M, q.z);
    }
    /* os postes: os três mais perto do meio da câmera (a lente a uns 7 m; a
       luz sai um pouco abaixo dela, pra poça ficar do tamanho da rua) */
    const alvoC = C.orb ? C.orb.alvo : null;
    if (alvoC && N.postes.length) {
      const perto = N.postes.map(p => [Math.hypot(p.x - alvoC.x, p.z - alvoC.z), p]).filter(a => a[0] < 45 * M).sort((a, b) => a[0] - b[0]).slice(0, 3);
      for (const [, p] of perto) L.push({ x: p.x, y: p.y - 2 * M, z: p.z, r: 12 * M, cor: [3.4, 2.2, 1.0], prio: 3 });
    }
    /* a luz em cima da briga: só um preenchimento pequeno, quando não há
       poste perto da linha de frente (anda devagar atrás dela) */
    const Cb = TO.diaJogo && TO.diaJogo.combate, fr = Cb && Cb.frenteDaBriga ? Cb.frenteDaBriga(j) : null;
    if (fr) {
      if (!N.chave) N.chave = { x: fr.x, y: fr.y };
      const kk = 1 - Math.exp(-dt * 0.6); N.chave.x += (fr.x - N.chave.x) * kk; N.chave.y += (fr.y - N.chave.y) * kk;
      const q = pos(N.chave.x, N.chave.y, null, PN);
      if (!N.postes.some(p => Math.hypot(p.x - q.x, p.z - q.z) < 14 * M)) luz(N.chave.x, N.chave.y, 4, 9, [1.7, 1.05, 0.5], 4);
    }
    L.sort((a, b) => a.prio - b.prio);
    C.vida.luzesDaCena(L);
    /* a chuva anda com a câmera */
    const alvo = C.orb ? C.orb.alvo : { x: 0, z: 0 }, G = N.gotas, gp = N.gp, cx = N.caixa, base = (o.chao ? 0 : 0);
    for (let i = 0; i < G.length; i++) {
      const g = G[i];
      g.y -= g.v * Math.max(dt, 1 / 60);
      if (g.y < 0) { g.y += cx.y; g.x = (Math.random() - 0.5) * cx.x; g.z = (Math.random() - 0.5) * cx.z; }
      const x = alvo.x + g.x, z = alvo.z + g.z, y = base + g.y;
      gp[i * 6] = x; gp[i * 6 + 1] = y; gp[i * 6 + 2] = z;
      gp[i * 6 + 3] = x + 0.08 * M; gp[i * 6 + 4] = y + 0.9 * M; gp[i * 6 + 5] = z;
    }
    N.chuva.geometry.attributes.position.needsUpdate = true;
  }
  /* =====================================================
     O CONTRATO DA PONTE
     ===================================================== */
  const R = {
    MODOS: [{ nome: 'perto', rot: 'câmera perto do líder' }, { nome: 'alto', rot: o.rotAlto || 'a cena inteira, do alto' }],
    montar() {
      if (!C || !C.vida) return false;
      montado = true; seguindo = false;
      document.body.classList.add('palco3d', 'palco-briga');
      /* (o lugar da briga fica anotado: a foto do troféu, no relatório, é tirada nele) */
      if (window.TO && TO.jogo3d) TO.jogo3d.ultimoPalco = { noMundo: o.noMundo, escala: K };
      C.vida.palco = {
        get J() { return J() || { t: 0, discos: [], policiais: [], projeteis: [], grades: [] }; },
        pos, rumo, rumoDe, seguir, semAnel: false, comVida: false, livre: !!o.livre, escala: K,
        semGrades: !!o.semGrades, comDia: o.comDia || null,
        /* o cone do corte: da cabeça do líder até a câmera */
        alvoDoCorte: () => { const l = lider(); return l ? pos(l.x, l.y, l, PC) : null; }
      };
      /* o prédio da cena sem o telhado: de cima se vê dentro da casa */
      if (o.predio) C.vida.abrirPredio(o.predio.x, o.predio.z, 2.2);
      /* a peça do palco à parte (o posto, a estrada) entra na cena do cenário;
         o chão de longe da praça (o mato até o horizonte) sai enquanto ela
         está lá — de perto ele se desenhava por cima do pátio */
      escondidos = [];
      if (o.peca) {
        /* (o que passa da cabeça do líder, na frente da câmera, fica ralo: o teto da loja, o poste) */
        if (C.vida.cortavel) o.peca.traverse(x => { const m = x.material; if (m && !m.userData.cortavel) { C.vida.cortavel(m); m.userData.cortavel = true; m.needsUpdate = true; } });
        C.vida.cena.add(o.peca);
      }
      if (o.semLonge) {
        let raiz = C.vida.cena; while (raiz.parent) raiz = raiz.parent;
        raiz.traverse(x => { if (x.name === 'longe' && x.visible) { x.visible = false; escondidos.push(x); } });
      }
      import(THREE_URL).then(m => {
        THREE = m;
        if (!montado) return;
        grupo = new THREE.Group(); grupo.name = 'palco da briga';
        C.vida.cena.add(grupo);
        barras = criarBarras(THREE, M); grupo.add(barras.malha);
      }).catch(() => {});
      if (NOITE && C.vida.cenaNoturna) { C.vida.cenaNoturna(NOITE_CENA); ligarVinheta(true); }
      rotulo = document.createElement('div');
      rotulo.className = 'j3d-lider'; rotulo.hidden = true;
      rotulo.innerHTML = '<span></span><i><b></b></i>';
      document.body.appendChild(rotulo);
      vista('perto', true);
      return true;
    },
    desenhar(j) {
      if (montado && j && o.posicoes && !posicoesPostas && j.discos && j.discos.length) { try { porNasPosicoes(j); } catch (e) { console.error('palco da briga, as posições:', e); } }
      if (!montado || !j || !grupo) return;
      desenharPanos(j);
      desenharObjetivo(j);
      desenharLider();
      if (barras) barras.desenhar(j, cabeca);
      desenharMira(j);
      if (NOITE) { try { desenharNoite(j); } catch (e) { console.error('palco da briga, a noite:', e); } }
      if (o.aCadaQuadro) { try { o.aCadaQuadro(j, THREE, grupo); } catch (e) { console.error('palco da briga:', e); } }
    },
    /* A MIRA COM O MOUSE: o ponto do tabuleiro debaixo do ponto da tela
       (px CSS) — o raio da câmera até o chão na altura do líder —, ou
       null (o céu) */
    pontoDaTela(sx, sy) {
      if (!montado || !C.vida.chaoNaTela) return null;
      const l = lider(), y = l ? pos(l.x, l.y, l, PT).y : 0;
      const p = C.vida.chaoNaTela(sx, sy, y);
      if (!p) return null;
      const [x, yb] = doMundo(p.x, p.z);
      return { x, y: yb };
    },
    /* o arrasto do BOMBA no pad (px de tela) no tabuleiro: a direita da
       tela é a direita da câmera; pra baixo, pra perto dela */
    deltaDaTela(dx, dy) {
      const az = C.orb.az, fx = -Math.sin(az), fz = -Math.cos(az), rx = Math.cos(az), rz = -Math.sin(az);
      const wx = rx * dx - fx * dy, wz = rz * dx - fz * dy, e = eixosDoLider();
      return { x: wx * e.u[0] + wz * e.u[1], y: wx * e.v[0] + wz * e.v[1] };
    },
    /* o WASD em relação à câmera: pra frente é pra onde ela olha */
    vetorDoTeclado(t) {
      let dx = 0, dy = 0;
      if (t['a'] || t['arrowleft']) dx--;
      if (t['d'] || t['arrowright']) dx++;
      if (t['w'] || t['arrowup']) dy++;
      if (t['s'] || t['arrowdown']) dy--;
      if (!dx && !dy) return null;
      const az = C.orb.az, fx = -Math.sin(az), fz = -Math.cos(az), rx = Math.cos(az), rz = -Math.sin(az);
      const wx = fx * dy + rx * dx, wz = fz * dy + rz * dx, e = eixosDoLider();
      const x = wx * e.u[0] + wz * e.u[1], y = wx * e.v[0] + wz * e.v[1], m = Math.hypot(x, y) || 1;
      return { x: x / m, y: y / m };
    },
    trocarCamera() { vista(modo === 'perto' ? 'alto' : 'perto', false); return modo; },
    limparDeCima() {
      if (!montado) return;
      montado = false;
      document.body.classList.remove('palco3d', 'palco-briga');
      if (NOITE && C.vida.cenaNoturna) { C.vida.luzesDaCena([]); C.vida.cenaNoturna(null); ligarVinheta(false); }
      noite = null;
      if (C.vida.palco && C.vida.palco.seguir === seguir) C.vida.palco = null;
      C.vida.abrirPredio(null);
      if (o.peca) o.peca.removeFromParent();
      for (const x of escondidos) x.visible = true;
      if (rotulo) { rotulo.remove(); rotulo = null; }
      if (mira) { mira.dica.remove(); mira = null; }
      escondidos = [];
      if (o.aoLimpar) { try { o.aoLimpar(); } catch (e) { console.error('palco da briga:', e); } }
      if (grupo) {
        grupo.removeFromParent();
        grupo.traverse(x => { if (x.geometry) x.geometry.dispose(); if (x.material) x.material.dispose(); });
        grupo = null;
      }
      for (const t of texturas.values()) t.dispose();
      texturas = new Map(); panos.clear(); anel = null;
      if (o.aoDesmontar) try { o.aoDesmontar(); } catch (e) { console.error('palco da briga:', e); }
    },
    /* a cabeça do boneco na tela (os balões de fala do jogo) */
    projetar(d) {
      const q = pos(d.x, d.y, d, {});
      const a = C.vida.projetar(q.x, q.y + 1.85 * M, q.z, {});
      if (!a.frente) return null;
      const b = C.vida.projetar(q.x, q.y + 0.2 * M, q.z, {});
      return { x: a.x, cima: a.y, baixo: b.y };
    }
  };
  R.projetar.chave = () => { const c = C.vida.camera; return [c.position.x.toFixed(1), c.position.y.toFixed(1), c.position.z.toFixed(1), innerWidth, innerHeight].join('|'); };
  /* pro teste: os panos das faixas no mundo e na tela (px CSS; `frente`: na frente da câmera) */
  Object.defineProperty(R, 'panos', { get: () => [...panos].map(([F, p]) => {
    const q = p.mesh.position, t = C.vida.projetar(q.x, q.y, q.z, {});
    return { tipo: F.tipo, lado: F.lado, torcida: F.torcidaId, visivel: p.mesh.visible, comImagem: !!p.mat.map,
             tela: { x: Math.round(t.x), y: Math.round(t.y), frente: t.frente }, larg: +(p.mesh.scale.x / M).toFixed(2), alt: +(p.mesh.scale.y / M).toFixed(2),
             mundo: [q.x, q.y, q.z].map(v => +v.toFixed(1)), rumo: +p.mesh.rotation.y.toFixed(3) };
  }) });
  return R;
}
