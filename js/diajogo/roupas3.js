/* =========================================================
   AS ROUPAS DA TORCIDA NO BONECO 3D (dono, 22/12/2026: "Vamos colocar tudo
   no jogo substituindo os bonecos")

   camisas_org.js DESENHA a roupa; este arquivo VESTE: escolhe a peça de cada
   boneco, guarda os desenhos num atlas (uma textura só) e corta o pano na
   malha do GLB. É um arquivo só pros dois bonecos do projeto: o da vitrine e
   do `index.html?2d` (js/diajogo/bonecos3.js, Three r147 global) e o do jogo
   (cenario3d/js/bonecos3_cena.js, Three r160 em módulo). Por isso é uma
   fábrica: quem usa passa o Three dele.

   TO.diaJogo.roupas3(THREE, {rosto, material, juntar, lado}) → {vestir,
   filaDe, material, renovar, repintar, comRoupas…}
   ========================================================= */
window.TO = window.TO || {}; TO.diaJogo = TO.diaJogo || {};
TO.diaJogo.roupas3 = function(THREE, H){
  const hash = s => { let h = 2166136261; for(let i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h>>>0; };
  const frac = s => (hash(s)%10007)/10007;
  const camisas = () => TO.diaJogo.camisas;

  /* o que cada boneco veste, e quanto: a coleção da torcida, um em cada cinco
     com o uniforme do time e três em cada dez de calça */
  const estudo = H.estudo || {}, PADRAO = {camisaOrg:'completa', comUniforme:0.2, calcaoOrg:'sim', comCalca:0.3, atlasLado:2048};
  for(const k in PADRAO) if(estudo[k] === undefined) estudo[k] = PADRAO[k];

  /* DE QUE TORCIDA É O BONECO: o disco do jogo traz o nome (ou o id); a do
     jogador pode ter nome trocado, e a subsede leva o nome da mãe na frente */
  let porNome = null, listaDe = null;
  const donas = new Map();
  function torcidaDe(nome){
    const T = (TO.dados && TO.dados.torcidas) || [];
    if(!nome) return null;
    if(listaDe !== T || !porNome || porNome.n !== T.length){ listaDe = T; porNome = new Map(); porNome.n = T.length; for(const t of T){ porNome.set(t.id, t); porNome.set(t.nome, t); } donas.clear(); }
    const E = TO.estado && TO.estado.E, minha = E && E.torcida;
    if(minha && (minha.nome === nome || minha.id === nome)){
      const de = porNome.get(minha.id);
      return de && de.nome === minha.nome ? de : {...(de || {}), ...minha};
    }
    const t = porNome.get(nome); if(t) return t;
    if(!donas.has(nome)) donas.set(nome, T.filter(q => String(nome).startsWith(q.nome+' ')).sort((a, b) => b.nome.length - a.nome.length)[0] || null);
    return donas.get(nome);
  }

  /* =======================================================
     O ATLAS: uma textura só pra cena — o rosto (que já existia) e um pedaço
     por peça de torcida, com a frente e as costas. O boneco continua numa
     malha e numa chamada de desenho; o que muda é a UV da roupa, projetada
     na pose de repouso (o GLB não traz UV de roupa).
     A grade é de 4 × 8; o rosto ocupa duas casas e sobram 30. Uma torcida
     completa usa seis: moletom, regata, duas camisas, o uniforme do time e a
     parte de baixo. As últimas dez são reservadas: quem chega depois ganha
     uma camisa e o calção, em vez de nada. Entre uma cena e outra o atlas se
     esvazia (`renovar`).
     ======================================================= */
  let semFonte = false;
  const ATLAS = {cv:null, ctx:null, tex:null, mat:null, casas:new Map(), livres:[], versao:0};   // `versao`: quantas vezes se esvaziou (quem guardou o lugar de uma casa confere)
  function encherLivres(){ ATLAS.livres = []; for(let l=0;l<8;l++) for(let c=0;c<4;c++) if(c || l>1) ATLAS.livres.push([c*ATLAS.casa*2, l*ATLAS.casa]); }
  function iniciarAtlas(){
    if(ATLAS.cv) return true;
    const rosto = H.rosto();
    if(!rosto || !rosto.image || !rosto.image.width) return false;
    const L = estudo.atlasLado, casa = Math.floor(L/8);
    ATLAS.lado = L; ATLAS.casa = casa;
    ATLAS.cv = document.createElement('canvas'); ATLAS.cv.width = ATLAS.cv.height = L;
    ATLAS.ctx = ATLAS.cv.getContext('2d');
    ATLAS.ctx.drawImage(rosto.image, 0, 0, casa*2, casa*2);
    encherLivres();
    ATLAS.tex = new THREE.CanvasTexture(ATLAS.cv);
    ATLAS.tex.flipY = rosto.flipY; ATLAS.tex.anisotropy = 4;
    ATLAS.mat = H.material(ATLAS.tex);
    /* as letras são fontes da casa: quem foi pintado antes de elas chegarem se pinta de novo */
    semFonte = !!document.fonts;
    if(semFonte) Promise.all(Object.values(camisas().LETRAS).map(l => document.fonts.load('20px '+l.f.split(',')[0]).catch(()=>{}))).then(()=>{ semFonte = false; repintar(); });
    return true;
  }
  /* cena nova: as casas do atlas voltam a ficar livres. Só quando está
     apertado, pra a mesma torcida não se pintar de novo a cada briga */
  function renovar(sempre){
    if(!ATLAS.cv || (!sempre && ATLAS.livres.length > 17)) return false;
    ATLAS.casas.clear(); encherLivres(); ATLAS.versao++;
    return true;
  }
  function abrirCasa(chave, dados, desenhar){
    const [x, y] = ATLAS.livres.shift(), casa = {x, y, chave, ...dados};
    ATLAS.casas.set(chave, casa);
    /* (o desenho que chega depois de a casa mudar de dono não entra) */
    casa.pintar = ()=>{ if(ATLAS.casas.get(chave) !== casa) return; desenhar(x, y, casa.pintar); ATLAS.tex.needsUpdate = true; };
    casa.pintar();
    return casa;
  }
  /* a camisa da ficha: {x, y} da casa no atlas, o corte e a chave — ou null
     (sem torcida, sem dados, sem espaço) */
  function camisaDe(f){
    const C = camisas(); let opc = f.org || (estudo.camisaOrg !== 'nao' ? {modo:estudo.camisaOrg} : null);
    if(!C || !opc || !f.torcida || !H.juntar()) return null;
    const t = torcidaDe(f.torcida);
    if(!t || !iniciarAtlas()) return null;
    const u = C.uniforme(t);
    if(opc.modo === 'time' ? !u : false) return null;
    if(u && opc.modo !== 'time' && frac(f.sem+'un') < estudo.comUniforme) opc = {modo:'time'};
    /* a peça da coleção da torcida: o moletom, a regata ou uma das camisas */
    if(opc.modo === 'completa' && !opc.modelo && !opc.corte){
      const peca = opc.peca || C.pecaDe(frac(f.sem+'peca'));
      opc = {...C.colecaoDe(t.id)[peca], modo:'completa'};
    }
    const cores = {cor:f.camisa, cor2:f.faixa, cor3:f.cor3};
    const chave = [t.id, opc.modo, opc.modelo||'', opc.corte||'', f.camisa, f.faixa, f.cor3||''].join('|');
    let casa = ATLAS.casas.get(chave);
    if(!casa){
      const minhas = [...ATLAS.casas.values()].filter(q => q.dono === t.id);
      if(minhas.length && ATLAS.livres.length <= 10) return minhas[Math.floor(frac(f.sem+'rep')*minhas.length)];
      if(!ATLAS.livres.length) return null;
      const deb = C.debrum(cores, t.id), dados = {dono:t.id, regata: C.corte(t, opc) === 'regata', moletom: C.corte(t, opc) === 'moletom', gola:deb, punho:deb, punho2:null};
      dados.punho2 = f.cor3 && f.cor3 !== deb && !(C.FIXOS[t.id]||{}).tinta ? f.cor3 : deb;
      if(opc.modo === 'time') Object.assign(dados, {gola:u.gola, punho:u.punho, punho2:u.punho2});
      casa = abrirCasa(chave, dados, (x, y, denovo) => C.pintar(ATLAS.ctx, x, y, ATLAS.casa, t, cores, opc, denovo));
    }
    return casa;
  }
  /* o calção de torcida, ou a calça comprida: {x, y, chave, calca}. A casa é
     a mesma pros dois. Quem está com camisa de torcida NUNCA fica de calção
     liso (dono, 22/12/2026), e por isso ele pode usar a reserva do atlas. */
  function baixoDe(f){
    const C = camisas(), quer = f.baixo || (estudo.camisaOrg !== 'nao' && estudo.calcaoOrg !== 'nao' ? 'auto' : null);
    if(!C || !quer || !f.torcida || !H.juntar()) return null;
    const t = torcidaDe(f.torcida);
    if(!t || !iniciarAtlas()) return null;
    const chave = ['baixo', t.id, f.calca, f.camisa, f.faixa, f.cor3||''].join('|');
    let casa = ATLAS.casas.get(chave);
    if(!casa){
      if(!ATLAS.livres.length) return null;
      const cores = {cor:f.camisa, cor2:f.faixa, cor3:f.cor3};
      casa = abrirCasa(chave, {}, (x, y, denovo) => C.pintarBaixo(ATLAS.ctx, x, y, ATLAS.casa, t, cores, f.calca, denovo));
    }
    const calca = quer === 'calca' || (quer === 'auto' && frac(f.sem+'cl') < estudo.comCalca);
    return {x:casa.x, y:casa.y, chave: chave + (calca ? '|calca' : ''), calca};
  }
  /* A ROUPA INTEIRA de uma ficha, ou null: a camisa e a parte de baixo, a
     chave da malha (com o lugar no atlas) e o `tipo` do corte — quem tem o
     mesmo tipo tem a mesma malha */
  function vestir(f){
    const cam = camisaDe(f), baixo = baixoDe(f);
    if(!cam && !baixo) return null;
    return {x: cam ? cam.x : 0, y: cam ? cam.y : 0, camisa: !!cam, regata: !!(cam && cam.regata), moletom: !!(cam && cam.moletom),
            gola: cam && cam.gola, punho: cam && cam.punho, punho2: cam && cam.punho2, baixo, pele: f.pele,
            chave: [cam ? cam.chave+'@'+cam.x+','+cam.y : '', baixo ? baixo.chave+'@'+baixo.x+','+baixo.y : ''].join('|'),
            tipo: (cam ? cam.moletom ? 'm' : cam.regata ? 'r' : 'c' : '-') + (baixo ? baixo.calca ? 'C' : 'c' : '-')};
  }
  /* A FARDA DA PM: a mesma pra todos, em duas casas do atlas (a camisa com o
     colete, e a calça). A malha tem as peças de volume (`fardaDe`). */
  function vestirPM(f){
    const C = camisas(); if(!C || !C.FARDA || !H.juntar() || !iniciarAtlas()) return null;
    const casa = (chave, pintar) => ATLAS.casas.get(chave) || (ATLAS.livres.length ? abrirCasa(chave, {}, (x, y) => pintar(ATLAS.ctx, x, y, ATLAS.casa)) : null);
    const cam = casa('pm|farda', C.pintarFarda), baixo = cam && casa('pm|calca', C.pintarCalcaFarda);
    if(!baixo) return null;
    const cor = C.FARDA.camisa, gola = C.FARDA.gola;
    return {x:cam.x, y:cam.y, camisa:true, farda:true, regata:false, moletom:false, gola, punho:cor, punho2:cor, pele:f.pele,
            baixo:{x:baixo.x, y:baixo.y, chave:'pm|calca', calca:true}, chave:['pm', cam.x, cam.y, baixo.x, baixo.y].join(','), tipo:'pm'};
  }
  function repintar(){ for(const c of [...ATLAS.casas.values()]) c.pintar(); }
  /* a foto sai na hora, e o desenho (o escudo, a fonte) chega depois: tira uma
     vez pra pedir tudo, espera chegar e tira de novo */
  function comRoupas(tirar, espera = 2500){
    const C = camisas(), r = tirar(), falta = () => semFonte || C.pendentes() > 0;
    if(!C || !falta()) return Promise.resolve(r);
    const t0 = Date.now();
    return new Promise(ok => { (function v(){ if(!falta() || Date.now()-t0 > espera) return ok(tirar() || r); setTimeout(v, 60); })(); });
  }

  /* o pano com a UV da projeção: cada triângulo é da frente ou das costas
     pela normal, e do braço pelo osso; o vértice da divisa se duplica.
     Embaixo da axila a manga e o tronco têm o mesmo x, então a manga é
     empurrada pra fora do tronco no desenho. */
  const panosOrg = new WeakMap();
  function panoProjetado(o){
    const g = o.geometry;
    let n = panosOrg.get(g); if(n) return n;
    const pos = g.getAttribute('position'), si = g.getAttribute('skinIndex'), sw = g.getAttribute('skinWeight'), idx = g.getIndex();
    const braco = o.skeleton.bones.map(b => /^(ombro|cotovelo|mao)/.test(b.name));
    const peso = i => [si.getX(i),si.getY(i),si.getZ(i),si.getW(i)].reduce((a,b,k)=>a + (braco[b] ? [sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i)][k] : 0), 0);
    const {LADO, TOPO} = camisas();
    const novo = new Map(), de = [], uv = [], tri = [];
    const nT = idx ? idx.count : pos.count;
    for(let t=0;t<nT;t+=3){
      const v = [0,1,2].map(k => idx ? idx.getX(t+k) : t+k);
      const [ax,ay,bx,by,cx,cy] = v.flatMap(i => [pos.getX(i), pos.getY(i)]);
      const costas = (bx-ax)*(cy-ay) - (by-ay)*(cx-ax) < 0;
      /* (o triângulo comprido do lado do ombro também: a ponta dele caía no desenho do tronco e sujava o braço da regata) */
      const fora = (Math.abs(ax)+Math.abs(bx)+Math.abs(cx))/3, manga = fora > 0.14 && ((ay+by+cy)/3 < 1.30 || (fora > 0.19 && Math.min(ay, by, cy) < 1.27)) && v.reduce((a,i)=>a+peso(i), 0) > 1.5;
      for(const i of v){
        const k = i*4 + (costas?2:0) + (manga?1:0);
        let m = novo.get(k);
        if(m === undefined){
          m = de.length; novo.set(k, m); de.push(i);
          let x = pos.getX(i)*100, y = pos.getY(i)*100;
          if(manga){ x = Math.sign(x)*Math.max(17.8, Math.abs(x)); y = Math.max(127.4, y); }
          const u = 0.5 + (costas ? -x : x)/LADO;
          uv.push((Math.min(0.995, Math.max(0.005, u)) + (costas?1:0))/2, Math.min(0.995, Math.max(0.005, (TOPO - y)/LADO)));
        }
        tri.push(m);
      }
    }
    n = new THREE.BufferGeometry();
    for(const nome of ['position','normal','skinIndex','skinWeight']){
      const a = g.getAttribute(nome), d = a.itemSize, arr = new a.array.constructor(de.length*d);
      de.forEach((i,m)=>{ for(let k=0;k<d;k++) arr[m*d+k] = a.array[i*d+k]; });
      n.setAttribute(nome, new THREE.BufferAttribute(arr, d, a.normalized));
    }
    n.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    n.setIndex(tri);
    panosOrg.set(g, n);
    return n;
  }
  const rampa = (v, P) => { if(v <= P[0][0]) return P[0][1]; for(let i=1;i<P.length;i++) if(v <= P[i][0]) return P[i-1][1] + (P[i][1]-P[i-1][1])*(v-P[i-1][0])/(P[i][0]-P[i-1][0]); return P[P.length-1][1]; };
  /* O MOLETOM: o tronco é a camisa engrossada e a manga comprida é a pele do
     próprio braço, engordada até o punho. A UV é a da camisa, com o braço
     na tira de fora do quadrado (camisas_org.js). */
  const panosCasaco = new WeakMap();
  function bracoDe(o){
    const g = o.geometry, pos = g.getAttribute('position'), si = g.getAttribute('skinIndex'), sw = g.getAttribute('skinWeight');
    const nomes = o.skeleton.bones.map(b => /^(ombro|cotovelo)/.test(b.name) ? 1 : /^mao/.test(b.name) ? 2 : 0);
    const soma = (i, q) => [si.getX(i),si.getY(i),si.getZ(i),si.getW(i)].reduce((a,b,k)=>a + (nomes[b] === q ? [sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i)][k] : 0), 0);
    return i => pos.getY(i) < 1.30 && soma(i, 1) + soma(i, 2) > 0.5 && soma(i, 2) < 0.5;
  }
  function casacoProjetado(o){
    const g = o.geometry; let n = panosCasaco.get(g); if(n) return n;
    const pos = g.getAttribute('position'), nor = g.getAttribute('normal'), idx = g.getIndex(), braco = bracoDe(o), ePele = o.material.name === 'pele';
    const {LADO, TOPO} = camisas(), eixo = [[0.86,0.246],[0.95,0.238],[1.05,0.228],[1.15,0.204],[1.30,0.200]];
    const ponto = i => {
      const y = pos.getY(i), d = braco(i) ? rampa(y, [[0.86,0.006],[0.90,0.012],[0.94,0.024],[1.10,0.022],[1.22,0.020],[1.30,0.012]]) : rampa(y, [[0.95,0.003],[0.99,0.004],[1.03,0.013],[1.30,0.011],[1.40,0.006]]);
      return [pos.getX(i)+nor.getX(i)*d, y + nor.getY(i)*d*0.4, pos.getZ(i)+nor.getZ(i)*d];
    };
    const novo = new Map(), de = [], uv = [], tri = [], P = [], nT = idx ? idx.count : pos.count, lim = v => Math.min(0.995, Math.max(0.005, v));
    for(let t=0;t<nT;t+=3){
      const v = [0,1,2].map(k => idx ? idx.getX(t+k) : t+k), nb = v.filter(braco).length;
      if(ePele && nb < 3) continue;
      const p = v.map(ponto), costas = (p[1][0]-p[0][0])*(p[2][1]-p[0][1]) - (p[1][1]-p[0][1])*(p[2][0]-p[0][0]) < 0, manga = nb > 1;
      v.forEach((i, q)=>{
        const k = i*4 + (costas?2:0) + (manga?1:0); let m = novo.get(k);
        if(m === undefined){
          m = de.length; novo.set(k, m); de.push(i); P.push(...p[q]);
          let x = p[q][0]*100, h = p[q][1]*100;
          if(manga){ const s = Math.sign(x) || 1; x = s*(22.2 + Math.max(-4.7, Math.min(4.6, Math.abs(x) - rampa(p[q][1], eixo)*100))); h = Math.max(94.1, h); }
          else { x = Math.max(-16.8, Math.min(16.8, x)); if(Math.abs(x) < 7.2) h = Math.min(141.4, h); }
          uv.push((lim(0.5 + (costas ? -x : x)/LADO) + (costas?1:0))/2, lim((TOPO - h)/LADO));
        }
        tri.push(m);
      });
    }
    n = copiarAtributos(g, de); n.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); n.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); n.setIndex(tri);
    panosCasaco.set(g, n); return n;
  }
  function copiarAtributos(g, de){
    const n = new THREE.BufferGeometry();
    for(const nome of ['normal','skinIndex','skinWeight']){
      const a = g.getAttribute(nome), d = a.itemSize, arr = new a.array.constructor(de.length*d);
      de.forEach((i,m)=>{ for(let k=0;k<d;k++) arr[m*d+k] = a.array[i*d+k]; });
      n.setAttribute(nome, new THREE.BufferAttribute(arr, d, a.normalized));
    }
    return n;
  }
  /* A GOLA DO MOLETOM: um rolo de malha em volta do pescoço, em metros e na
     pose de repouso. Sem capuz (dono, 22/12/2026: "vamos deixar todos os
     moletons sem capuz, com capuz ficou feio"). */
  let golaMoletom = null;
  function golaDoMoletom(ossos){
    if(golaMoletom) return golaMoletom;
    const P = [], UV = [], SI = [], SW = [], I = [], LADO = camisas().LADO, NU = 18, NV = 6;
    const tronco = Math.max(0, ossos.findIndex(b => b.name === 'tronco'));
    for(let a=0;a<=NU;a++) for(let b=0;b<=NV;b++){
      const t = a/NU*6.2832, w = -b/NV*6.2832, ox = Math.sin(t), oz = -Math.cos(t), R = 0.011, frente = Math.max(0, -Math.cos(t));
      const cx = ox*0.086, cz = -0.036 + oz*0.076, cy = 1.440 - 0.030*frente, f3 = frente**3;
      /* na frente a gola desce e abre um pouco: o decote da malha é em bico, e sem isso aparecia pele */
      const desce = Math.max(0, -Math.sin(w))*f3;
      P.push(cx + ox*Math.cos(w)*R, cy + Math.sin(w)*R*1.5 - desce*0.030, cz + oz*Math.cos(w)*R + desce*0.018 + f3*0.004);
      UV.push((0.5 + ox*4.4/LADO)/2, (0.6 + b/NV*4.8)/LADO); SI.push(tronco,0,0,0); SW.push(1,0,0,0);
    }
    for(let a=0;a<NU;a++) for(let b=0;b<NV;b++){ const q = a*(NV+1)+b; I.push(q, q+NV+1, q+1, q+1, q+NV+1, q+NV+2); }
    const n = new THREE.BufferGeometry();
    n.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); n.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
    n.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); n.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4));
    n.setIndex(I); n.computeVertexNormals();
    return golaMoletom = n;
  }
  /* O CALÇÃO E A CALÇA na projeção de três lados (frente, costas e o lado de
     fora, onde vai o nome empilhado).
     A CALÇA É UMA PEÇA SÓ (dono, 22/12/2026: "ficou esquisita, como se fossem
     duas coisas distintas"). O GLB só tem o calção: abaixo da virilha ele é
     encostado numa forma lisa, a perna da calça (PERNA_CALCA), e dali da
     barra pra baixo desce um tubo com a MESMA forma, a mesma normal e a
     mesma estampa, até o punho no tornozelo. Sem degrau, a emenda some. */
  const PERNA_CALCA = {   // altura: centro x, meia-largura x, centro z, meia-largura z (m)
    cx:[[0.065,0.117],[0.12,0.116],[0.32,0.113],[0.46,0.108],[0.59,0.104],[0.74,0.100]],
    rx:[[0.065,0.045],[0.078,0.050],[0.095,0.063],[0.14,0.066],[0.22,0.072],[0.34,0.077],[0.46,0.080],[0.59,0.088],[0.74,0.095]],
    cz:[[0.065,-0.040],[0.12,-0.044],[0.22,-0.046],[0.34,-0.036],[0.46,-0.011],[0.59,-0.006],[0.74,-0.008]],
    rz:[[0.065,0.053],[0.078,0.057],[0.095,0.068],[0.14,0.071],[0.22,0.078],[0.34,0.085],[0.46,0.088],[0.59,0.097],[0.74,0.102]]
  };
  const LADO_ANG = 0.98;                       // até onde vai o lado, em radianos a partir do meio
  /* o ponto da perna da calça no ângulo `an` (0 = pra fora, + = pra frente) */
  function naPerna(s, an, y){
    const f = (k, h) => rampa(h, PERNA_CALCA[k]), C = Math.cos(an), Z = Math.sin(an), rx = f('rx', y), rz = f('rz', y), e = 0.02;
    const pt = h => [s*(f('cx', h) + C*f('rx', h)), f('cz', h) + Z*f('rz', h)], a = pt(y+e), b = pt(y-e);
    let nx = s*C/rx, nz = Z/rz; const m = Math.hypot(nx, nz); nx /= m; nz /= m;
    const ny = -((a[0]-b[0])*nx + (a[1]-b[1])*nz)/(2*e), q = Math.hypot(1, ny), p = pt(y);
    return {p:[p[0], y, p[1]], n:[nx/q, ny/q, nz/q]};
  }
  let pernasCalca = null;
  function pernasDaCalca(ossos){
    if(pernasCalca) return pernasCalca;
    const B = camisas().BAIXO, P = [], N = [], UV = [], SI = [], SW = [], I = [];
    const osso = n => Math.max(0, ossos.findIndex(b => b.name.replace('.','') === n));
    const H = [0.592,0.55,0.51,0.47,0.43,0.38,0.32,0.25,0.18,0.13,0.095,0.078,0.065];
    const A = Math.PI*2, L = LADO_ANG, tiras = [[2,-L,L,6],[0,L,Math.PI,5],[1,Math.PI,A-L,5]];
    for(const s of [-1,1]){
      const q = osso(s > 0 ? 'quadrilE' : 'quadrilD'), jo = osso(s > 0 ? 'joelhoE' : 'joelhoD'), pe = osso(s > 0 ? 'peE' : 'peD');
      for(const [parte, a0, a1, n] of tiras){
        const ini = P.length/3;
        for(const y of H) for(let k=0;k<=n;k++){
          const an = a0 + (a1-a0)*k/n, v = naPerna(s, an, y);
          P.push(...v.p); N.push(...v.n);
          const j = rampa(y, [[0.40,0.96],[0.44,0.78],[0.48,0.42],[0.53,0.13],[0.60,0.04]]), t = rampa(y, [[0.065,0.5],[0.12,0.12],[0.17,0]]);
          SI.push(q, jo, pe, 0); SW.push(1-j, j*(1-t), j*t, 0);
          /* no lado, a largura do painel acompanha a da perna */
          const ac = parte === 2 ? -s*8.05*Math.sin(an)/Math.sin(L) : s*v.p[0]*100 - 11.2;
          /* a frente da canela direita tem lugar próprio: é onde vai o escudo */
          if(s < 0 && parte === 0) UV.push((B.CANELA_D[0] + B.CANELA_D[1]/2 + Math.max(-9.8, Math.min(9.8, v.p[0]*100 + 11.2)))/108, Math.max(0.3, Math.min(36.7, (B.BARRA - y*100)*37/54))/54);
          else UV.push(((parte === 2 ? B.CANELA_L : B.CANELA_F) + Math.max(0.3, Math.min(53.7, B.BARRA - y*100)))/108, (B.MEIO + Math.max(-8.2, Math.min(8.2, ac)))/54);
        }
        for(let a=0;a<H.length-1;a++) for(let k=0;k<n;k++){
          const o = ini + a*(n+1) + k, d = o+n+1;
          if(s < 0) I.push(o, d, o+1, o+1, d, d+1); else I.push(o, o+1, d, o+1, d+1, d);
        }
      }
    }
    const n = new THREE.BufferGeometry(); n.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); n.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    n.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2)); n.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); n.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4));
    n.setIndex(I);
    /* confere o lado das faces pela normal, em vez de confiar na ordem */
    const v3 = i => new THREE.Vector3(P[i*3], P[i*3+1], P[i*3+2]);
    for(let t=0;t<I.length;t+=3){ const a = v3(I[t]), f = v3(I[t+1]).sub(a).cross(v3(I[t+2]).sub(a)); if(f.x*N[I[t]*3] + f.z*N[I[t]*3+2] < 0){ const x = I[t+1]; I[t+1] = I[t+2]; I[t+2] = x; } }
    n.setIndex(I);
    return pernasCalca = n;
  }
  const panosBaixo = new Map();
  function baixoProjetado(o, calca){
    const g = o.geometry, kG = g.uuid + (calca ? 'c' : ''); let n = panosBaixo.get(kG); if(n) return n;
    const pos = g.getAttribute('position'), nor = g.getAttribute('normal'), idx = g.getIndex(), B = camisas().BAIXO;
    const ponto = i => {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i), n0 = [nor.getX(i), nor.getY(i), nor.getZ(i)];
      const k = calca ? rampa(y, [[0.64,1],[0.75,0]]) : 0;
      if(!k) return {p:[x,y,z], n:n0};
      const s = x < 0 ? -1 : 1, h = y < 0.615 ? 0.590 : y, an = Math.atan2((z - rampa(h, PERNA_CALCA.cz))/rampa(h, PERNA_CALCA.rz), (s*x - rampa(h, PERNA_CALCA.cx))/rampa(h, PERNA_CALCA.rx));
      const a = naPerna(s, an, h), n1 = n0.map((q,e)=> q*(1-k) + a.n[e]*k), m = Math.hypot(...n1) || 1;
      return {p:[x,h,z].map((q,e)=> q*(1-k) + a.p[e]*k), n:n1.map(q=>q/m), an};
    };
    const novo = new Map(), de = [], uv = [], tri = [], P = [], N = [], nT = idx ? idx.count : pos.count, lim = v => Math.min(0.998, Math.max(0.002, v));
    for(let t=0;t<nT;t+=3){
      const v = [0,1,2].map(k => idx ? idx.getX(t+k) : t+k), V = v.map(ponto), p = V.map(q=>q.p);
      const u1 = p[1].map((q,k)=>q-p[0][k]), u2 = p[2].map((q,k)=>q-p[0][k]);
      const nx = u1[1]*u2[2]-u1[2]*u2[1], nz = u1[0]*u2[1]-u1[1]*u2[0], mx = (p[0][0]+p[1][0]+p[2][0])/3, s = mx < 0 ? -1 : 1;
      const parte = Math.abs(nx) > Math.abs(nz)*(calca ? 0.72 : 1) && nx*s > 0 ? 2 : nz < 0 ? 1 : 0;
      v.forEach((i, q)=>{
        const k = i*3 + parte; let m = novo.get(k);
        if(m === undefined){
          m = de.length; novo.set(k, m); de.push(i); P.push(...p[q]); N.push(...V[q].n);
          const x = p[q][0]*100, h = p[q][1]*100, z = p[q][2]*100;
          const [x0, w] = [B.FRENTE, B.COSTAS, B.LADO][parte], de0 = parte === 2 ? -s*(z+0.8) : parte || calca ? Math.abs(x) : x;   // só a frente do calção tem lado: o escudo
          uv.push(lim((x0 + w/2 + Math.max(-w/2+0.3, Math.min(w/2-0.3, de0)))/108), lim(Math.max(0.2, Math.min(36.7, B.TOPO - h))/54));
        }
        tri.push(m);
      });
    }
    n = copiarAtributos(g, de);
    n.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); n.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
    n.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); n.setIndex(tri);
    panosBaixo.set(kG, n);
    return n;
  }
  /* o vértice é da perna, do joelho pra baixo ou perto dele? (pela altura e pelo osso) */
  function pernaDe(o){
    const g = o.geometry, pos = g.getAttribute('position'), si = g.getAttribute('skinIndex'), sw = g.getAttribute('skinWeight');
    const osso = o.skeleton.bones.map(b => /^(quadril|joelho|pe[DE]?$)/.test(b.name));
    return i => pos.getY(i) < 0.64 && [si.getX(i),si.getY(i),si.getZ(i),si.getW(i)].reduce((a,b,k)=>a + (osso[b] ? [sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i)][k] : 0), 0) > 0.5;
  }
  /* a pele sem a perna que virou calça e sem o braço que virou manga: os
     mesmos vértices, outro índice */
  const semPele = new Map();
  function peleSem(o, calca, casaco){
    const kP = o.geometry.uuid + (calca?'c':'') + (casaco?'m':''); let n = semPele.get(kP); if(n) return n;
    const g = o.geometry, idx = g.getIndex(), pe = pernaDe(o), br = bracoDe(o), fora = (calca ? [pe] : []).concat(casaco ? [br] : []), I = [], nT = idx ? idx.count : g.getAttribute('position').count;
    for(let t=0;t<nT;t+=3){ const v = [0,1,2].map(k => idx ? idx.getX(t+k) : t+k); if(!fora.some(q => v.every(q))) I.push(...v); }
    n = new THREE.BufferGeometry(); for(const k in g.attributes) n.setAttribute(k, g.attributes[k]); n.setIndex(I);
    semPele.set(kP, n);
    return n;
  }

  /* =======================================================
     A FARDA EM VOLUME (dono, 22/12/2026: "refaça o estilo do policial
     militar"), em metros e na pose de repouso:
       o COLETE é o pedaço do tronco dentro do recorte (camisas_org.js,
         `COLETE`), cortado da camisa e posto pra fora, com a beira fechada:
         a camisa de baixo dele sai da malha, e a conta fica quase igual;
       a BOINA, o CINTO com o coldre e os porta-trecos e o COTURNO são
         malha nova, na cor do vértice.
     ======================================================= */
  const fardas = new Map();
  function fardaDe(panos, calca, ossos){
    const kF = panos.map(o => o.geometry.uuid).join(); let n = fardas.get(kF); if(n) return n;
    const {LADO, TOPO, COLETE, FARDA} = camisas(), GRO = 0.019, braco = ossos.map(b => /^(ombro|cotovelo|mao)/.test(b.name));
    const osso = k => Math.max(0, ossos.findIndex(b => b.name.replace('.','') === k)), eMao = v => { let q = 0; for(const [b, w] of v.w) if(braco[b]) q += w; return q; };
    /* quanto o ponto está pra dentro de cada linha do recorte (positivo = colete) */
    const linhas = [p => p[1]*100 - COLETE.barra, p => rampa(p[1]*100, COLETE.cava) - Math.abs(p[0])*100,
      p => { const g = COLETE.gola, k = Math.min(1, Math.max(0, (p[2]+0.07)/0.06)); return (Math.hypot(p[0]*100/g.x, (p[1]*100-g.y)/(g.costas+(g.frente-g.costas)*k)) - 1)*6; }];
    const meio = (a, b, t) => { const w = new Map(); for(const [k, q] of a.w) w.set(k, q*(1-t)); for(const [k, q] of b.w) w.set(k, (w.get(k)||0) + q*t); return {p:a.p.map((q,e)=>q+(b.p[e]-q)*t), n:a.n.map((q,e)=>q+(b.n[e]-q)*t), w}; };
    const novaMalha = () => ({P:[], N:[], UV:[], C:[], SI:[], SW:[], I:[], de:new Map()});
    const por = (M, p, nn, uv, w, cor) => { M.P.push(...p); M.N.push(...nn); M.UV.push(...uv); if(cor) M.C.push(cor.r, cor.g, cor.b); const L = [...w].sort((a, b) => b[1]-a[1]).slice(0, 4), T = L.reduce((a, q) => a+q[1], 0) || 1; for(let k=0;k<4;k++){ M.SI.push(L[k] ? L[k][0] : 0); M.SW.push(L[k] ? L[k][1]/T : 0); } return M.P.length/3 - 1; };
    const fechar = (M, cor) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(M.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(M.N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(M.UV, 2)); if(cor) g.setAttribute('color', new THREE.Float32BufferAttribute(M.C, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(M.SI, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(M.SW, 4)); g.setIndex(M.I); return g; };
    const lim = v => Math.min(0.995, Math.max(0.005, v)), id = p => p.map(q => Math.round(q*5000)).join();
    const uvDe = (p, costas, manga) => { let x = p[0]*100, y = p[1]*100; if(manga){ x = Math.sign(x)*Math.max(17.8, Math.abs(x)); y = Math.max(127.4, y); } return [(lim(0.5 + (costas ? -x : x)/LADO) + (costas?1:0))/2, lim((TOPO-y)/LADO)]; };
    const camisa = novaMalha(), colete = novaMalha(), dentro = [], cintura = [];
    for(const o of panos){
      const g = o.geometry, pos = g.getAttribute('position'), nor = g.getAttribute('normal'), si = g.getAttribute('skinIndex'), sw = g.getAttribute('skinWeight'), idx = g.getIndex(), nT = idx ? idx.count : pos.count;
      const V = i => { const w = new Map(); [si.getX(i),si.getY(i),si.getZ(i),si.getW(i)].forEach((b, k) => { const q = [sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i)][k]; if(q) w.set(b, (w.get(b)||0)+q); }); return {p:[pos.getX(i),pos.getY(i),pos.getZ(i)], n:[nor.getX(i),nor.getY(i),nor.getZ(i)], w}; };
      for(let t=0;t<nT;t+=3){
        const v = [0,1,2].map(k => V(idx ? idx.getX(t+k) : t+k)), [a, b, c] = v.map(q => q.p);
        for(const q of v) if(q.p[1] > 0.93 && q.p[1] < 1.0 && Math.abs(q.p[0]) < 0.2) cintura.push([q.p[0], q.p[2]]);
        const costas = (b[0]-a[0])*(c[1]-a[1]) - (b[1]-a[1])*(c[0]-a[0]) < 0, fora = (Math.abs(a[0])+Math.abs(b[0])+Math.abs(c[0]))/3;
        const manga = fora > 0.14 && ((a[1]+b[1]+c[1])/3 < 1.30 || (fora > 0.19 && Math.min(a[1], b[1], c[1]) < 1.27)) && v.reduce((q, e) => q+eMao(e), 0) > 1.5;
        const naCamisa = L => { const I = L.map(q => { const k = id(q.p)+'|'+(costas?1:0)+(manga?1:0); let m = camisa.de.get(k); if(m === undefined) camisa.de.set(k, m = por(camisa, q.p, q.n, uvDe(q.p, costas, manga), q.w)); return m; }); for(let k=1;k<I.length-1;k++) camisa.I.push(I[0], I[k], I[k+1]); };
        if(manga){ naCamisa(v); continue; }
        let L = v;
        for(const f of linhas){
          const den = [], out = [];
          L.forEach((q, k) => { const z = L[(k+1)%L.length], fa = f(q.p), fb = f(z.p); (fa >= 0 ? den : out).push(q); if((fa >= 0) !== (fb >= 0)){ const m = meio(q, z, fa/(fa-fb)); den.push(m); out.push(m); } });
          if(out.length > 2) naCamisa(out);
          L = den; if(L.length < 3) break;
        }
        if(L.length > 2) for(let k=1;k<L.length-1;k++) dentro.push({v:[L[0], L[k], L[k+1]], costas});
      }
    }
    /* o colete: cada ponto sai pela normal; no peito, a placa é mais reta que o corpo */
    const infla = q => { const m = Math.hypot(...q.n) || 1, g = GRO*rampa(q.p[1], [[1.36,1],[1.42,0.5]]), reto = Math.min(1, Math.abs(q.p[0])/0.12), p = q.p.map((e, k) => e + q.n[k]/m*g*(k === 1 && q.p[1] < 1.36 ? 0.4 : k === 0 ? reto : 1)); if(q.n[2] < 0 && Math.abs(q.p[0]) < 0.12) p[2] = Math.min(p[2], -rampa(q.p[1], [[1.03,0.110],[1.12,0.140],[1.22,0.172],[1.32,0.186],[1.38,0.170],[1.44,0.100]]) + 1.6*q.p[0]*q.p[0]);   // (nas costas, a placa tapa o sulco da espinha)
      if(q.n[2] > 0 && Math.abs(q.p[0]) < 0.13){ const alvo = rampa(q.p[1], [[1.02,0.112],[1.12,0.122],[1.27,0.128],[1.36,0.098],[1.42,0.05]]) - 2.1*q.p[0]*q.p[0]; p[2] = Math.max(p[2], alvo - 0.004); } return p; };
    const luz = new Map(), arestas = new Map();
    for(const T of dentro){ T.q = T.v.map(infla); T.k = T.v.map(q => id(q.p)); const [a, b, c] = T.q, u = b.map((e,k)=>e-a[k]), w = c.map((e,k)=>e-a[k]), f = [u[1]*w[2]-u[2]*w[1], u[2]*w[0]-u[0]*w[2], u[0]*w[1]-u[1]*w[0]]; T.k.forEach((k, e) => { const L = luz.get(k) || [0,0,0]; f.forEach((q, i) => L[i] += q); luz.set(k, L); const z = T.k[(e+1)%3]; if(k !== z) arestas.set(k+'>'+z, [T, e]); }); }
    for(const T of dentro){ if(new Set(T.k).size < 3) continue; colete.I.push(...T.k.map((k, e) => { const kv = k+'|'+T.costas; let m = colete.de.get(kv); if(m === undefined){ const L = luz.get(k), h = Math.hypot(...L) || 1; colete.de.set(kv, m = por(colete, T.q[e], L.map(q=>q/h), uvDe(T.v[e].p, T.costas, false), T.v[e].w)); } return m; })); }
    for(const [k, [T, e]] of arestas){ const [ka, kb] = k.split('>'); if(arestas.has(kb+'>'+ka)) continue;
      const z = (e+1)%3, A = T.q[e], B = T.q[z], a = T.v[e], b = T.v[z], u = A.map((q,i)=>q-B[i]), w = a.p.map((q,i)=>q-B[i]), f = [u[1]*w[2]-u[2]*w[1], u[2]*w[0]-u[0]*w[2], u[0]*w[1]-u[1]*w[0]], h = Math.hypot(...f) || 1, nn = f.map(q=>q/h);
      const uv = [uvDe(a.p, T.costas), uvDe(b.p, T.costas)], fundo = q => q.p.map((x, i) => x - q.n[i]*0.004), m = por(colete, B, nn, uv[1], b.w); por(colete, A, nn, uv[0], a.w); por(colete, fundo(a), nn, uv[0], a.w); por(colete, fundo(b), nn, uv[1], b.w); colete.I.push(m, m+1, m+2, m, m+2, m+3); }

    /* ---- as peças na cor do vértice ---- */
    const X = novaMalha(), cor = h => new THREE.Color(h), PRETO = cor(FARDA.preto), COURO = cor('#24262c'), METAL = cor('#8d929b'), OURO = cor(FARDA.ouro), BOINA = cor(FARDA.boina), FITA = cor('#565c6b'), UM = b => [[b, 1]];
    const quatro = (P, w, cr) => { const u = P[1].map((q,i)=>q-P[0][i]), v = P[3].map((q,i)=>q-P[0][i]), f = [u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]], h = Math.hypot(...f) || 1, m = X.P.length/3; for(const p of P) por(X, p, f.map(q=>q/h), [0,0], w, cr); X.I.push(m, m+1, m+2, m, m+2, m+3); };
    /* a caixa: centro, tamanho, pra onde olha (nx, nz) */
    const caixa = (p, [w, h, d], [nx, nz], b, cr, afina = 1) => { const c = (i, j, k) => { const l = i*w/2*(j < 0 ? afina : 1), f = k*d/2; return [p[0] + l*nz + f*nx, p[1] + j*h/2, p[2] - l*nx + f*nz]; };
      for(const F of [[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]], [[1,-1,-1],[-1,-1,-1],[-1,1,-1],[1,1,-1]], [[1,-1,1],[1,-1,-1],[1,1,-1],[1,1,1]], [[-1,-1,-1],[-1,-1,1],[-1,1,1],[-1,1,-1]], [[-1,1,1],[1,1,1],[1,1,-1],[-1,1,-1]], [[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]]) quatro(F.map(q => c(...q)), UM(b), cr); };
    /* anéis de pontos ligados: `A` é uma lista de anéis fechados, de baixo pra cima, vistos no sentido de quem anda da frente pra esquerda dele */
    const tubo = (A, pesos, cr) => { const m0 = X.P.length/3, L = A[0].length, nn = A.flatMap(a => a.map(() => [0,0,0])), P = A.flat(), I = []; for(let a=0;a<A.length-1;a++) for(let k=0;k<L;k++){ const z = (k+1)%L, q = a*L+k, e = a*L+z; I.push([q, e, e+L], [q, e+L, q+L]); }
      for(const t of I){ const [a, b, c] = t.map(i => P[i]), u = b.map((e,k)=>e-a[k]), w = c.map((e,k)=>e-a[k]), f = [u[1]*w[2]-u[2]*w[1], u[2]*w[0]-u[0]*w[2], u[0]*w[1]-u[1]*w[0]]; for(const i of t) f.forEach((q, k) => nn[i][k] += q); }
      P.forEach((p, i) => { const h = Math.hypot(...nn[i]) || 1; por(X, p, nn[i].map(q=>q/h), [0,0], pesos(p), cr); }); for(const t of I) X.I.push(...t.map(i => m0+i)); };
    /* O CINTO: a volta da cintura (o contorno de fora dos pontos dela), 1,6 cm pra fora */
    const g0 = calca.geometry.getAttribute('position'); for(let i=0;i<g0.count;i++) if(g0.getY(i) > 0.90) cintura.push([g0.getX(i), g0.getZ(i)]);
    cintura.sort((a, b) => a[0]-b[0] || a[1]-b[1]); const casco = L => { const H = []; for(const p of L){ while(H.length > 1){ const [a, b] = H.slice(-2); if((b[0]-a[0])*(p[1]-a[1]) - (b[1]-a[1])*(p[0]-a[0]) <= 0) H.pop(); else break; } H.push(p); } H.pop(); return H; }, volta = [...casco(cintura), ...casco([...cintura].reverse())], cz = (Math.min(...volta.map(p=>p[1])) + Math.max(...volta.map(p=>p[1])))/2;
    /* an = 0 na frente, + pra esquerda dele */
    const naCintura = (an, d) => { const s = Math.sin(an), c = Math.cos(an); let R = 0.15; for(let k=0;k<volta.length;k++){ const [a, b] = [volta[k], volta[(k+1)%volta.length]].map(p => [p[0], p[1]-cz]), ex = b[0]-a[0], ez = b[1]-a[1], D = s*ez - c*ex; if(Math.abs(D) < 1e-9) continue; const t = (a[0]*ez - a[1]*ex)/D, u = (a[0]*c - a[1]*s)/D; if(t > 0 && u >= -1e-6 && u <= 1+1e-6) R = t; } return [s*(R+d), cz + c*(R+d)]; };
    const virado = an => { const a = naCintura(an-0.12, 0), b = naCintura(an+0.12, 0), h = Math.hypot(b[0]-a[0], b[1]-a[1]); return [-(b[1]-a[1])/h, (b[0]-a[0])/h]; };
    const pelvis = osso('pelvis'), anel = (y, d) => Array.from({length:22}, (_, k) => { const [x, z] = naCintura(k/22*6.28318, d); return [x, y, z]; });
    tubo([anel(0.937, 0.004), anel(0.939, 0.017), anel(0.987, 0.017), anel(0.989, 0.004)], () => UM(pelvis), PRETO);
    const noCinto = (an, y, t, d, cr, af) => { const [x, z] = naCintura(an, 0.017 + t[2]/2 + (d||0)); caixa([x, y, z], t, virado(an), pelvis, cr, af); };
    noCinto(0, 0.963, [0.052, 0.042, 0.008], 0, METAL); noCinto(0, 0.963, [0.036, 0.026, 0.012], 0, PRETO);
    noCinto(0.62, 0.955, [0.060, 0.078, 0.034], 0, COURO); noCinto(1.05, 0.950, [0.052, 0.095, 0.036], 0, COURO); noCinto(-0.62, 0.957, [0.070, 0.072, 0.032], 0, COURO);
    noCinto(1.75, 0.945, [0.060, 0.120, 0.040], 0, PRETO); noCinto(2.5, 0.955, [0.085, 0.075, 0.034], 0, COURO); noCinto(-2.5, 0.955, [0.085, 0.075, 0.034], 0, COURO);
    /* o coldre na direita: a bainha afina pra baixo, e a coronha sai por cima, pra trás */
    noCinto(-1.62, 0.880, [0.072, 0.175, 0.044], 0.004, PRETO, 0.72); noCinto(-1.62, 0.985, [0.040, 0.060, 0.030], 0.008, COURO); noCinto(-1.80, 1.003, [0.032, 0.074, 0.026], 0.008, PRETO);
    /* O COTURNO: o cano por cima da barra da calça */
    for(const s of [-1, 1]){
      const jo = osso(s > 0 ? 'joelhoE' : 'joelhoD'), pe = osso(s > 0 ? 'peE' : 'peD');
      const cano = L => L.map(([y, d]) => Array.from({length:12}, (_, k) => { const v = naPerna(s, s*(Math.PI/2 - k/12*6.28318), Math.max(0.095, y)); return [v.p[0]+v.n[0]*d, y, v.p[2]+v.n[2]*d]; }));
      const pesa = p => { const t = rampa(p[1], [[0.065,0.6],[0.12,0.25],[0.19,0]]); return [[jo, 1-t], [pe, t]]; };
      tubo(cano([[0.050,0.010],[0.105,0.009],[0.150,0.009],[0.196,0.010],[0.206,0.010],[0.208,-0.004]]), pesa, PRETO);
      /* (a calça presa no cano faz um fole em cima dele) */
      tubo(cano([[0.200,-0.002],[0.203,0.014],[0.222,0.019],[0.250,0.011],[0.285,0.000]]), pesa, cor(FARDA.calca));
    }
    /* A BOINA: a fita na testa, mais alta na frente, e o pano caído pra esquerda dele; o distintivo na direita */
    const cab = osso('cabeca'), C0 = [0, -0.030], NB = 20, tomba = z => 1.700 + (z + 0.03)*0.16;
    const roda = (rx, rz, dy, dx, dz, cai) => Array.from({length:NB}, (_, k) => { const t = k/NB*6.28318, x = Math.sin(t), z = Math.cos(t); return [C0[0] + dx + x*rx, tomba(C0[1] + z*rz) + dy - cai*Math.max(0, x)**1.5, C0[1] + dz + z*rz]; });
    tubo([roda(0.076, 0.101, -0.012, 0, 0, 0), roda(0.0865, 0.1115, -0.011, 0, 0, 0), roda(0.0870, 0.1120, 0.002, 0, 0, 0)], () => UM(cab), FITA);
    tubo([roda(0.0868, 0.1118, 0.001, 0, 0, 0), roda(0.0925, 0.1165, 0.014, 0.003, -0.001, 0.010), roda(0.0985, 0.1190, 0.032, 0.010, -0.003, 0.028), roda(0.0940, 0.1130, 0.051, 0.011, -0.003, 0.040), roda(0.0760, 0.0920, 0.067, 0.007, -0.003, 0.040), roda(0.0420, 0.0520, 0.076, 0.000, -0.003, 0.022), roda(0.001, 0.001, 0.078, -0.004, -0.003, 0)], () => UM(cab), BOINA);
    /* (o distintivo é redondo: um disco dourado e o miolo azul) */
    { const t = -0.40, x = Math.sin(t), z = Math.cos(t), h = Math.hypot(x/0.09, z/0.115), nx = x/0.09/h, nz = z/0.115/h, o = [C0[0] + x*0.094, tomba(0.07) + 0.024, C0[1] + z*0.1165];
      const disco = (R, d) => Array.from({length:10}, (_, k) => { const a = -k/10*6.28318; return [o[0] + nx*d - nz*Math.cos(a)*R, o[1] + Math.sin(a)*R*1.12, o[2] + nz*d + nx*Math.cos(a)*R]; });
      tubo([disco(0.020, -0.006), disco(0.020, 0.005), disco(0.018, 0.007), disco(0.001, 0.007)], () => UM(cab), OURO); tubo([disco(0.012, 0.007), disco(0.011, 0.0095), disco(0.001, 0.0095)], () => UM(cab), cor('#23407c')); }
    fardas.set(kF, n = {camisa:fechar(camisa), colete:fechar(colete), pecas:fechar(X, true)});
    return n;
  }

  /* A FILA DA MALHA: as peças do modelo, trocadas pelas da roupa. Cada uma:
     {o: a peça do GLB, g: a geometria, uv: lê a UV dela, casa: [x, y, w, h] no
     atlas em 0–1, pano: a cor é a do desenho, zona} */
  function filaDe(pecas, org, base){
    const baixo = org.baixo, casaco = org.moletom, calca = !!(baixo && baixo.calca), ossos = base.skeleton.bones, fila = [];
    const uni = (x, y, w, h) => [x, y, w, h].map(q => q/ATLAS.lado), rosto = uni(0, 0, ATLAS.casa*2, ATLAS.casa*2);
    const casaCam = uni(org.x, org.y, ATLAS.casa*2, ATLAS.casa), casaBaixo = baixo && uni(baixo.x, baixo.y, ATLAS.casa*2, ATLAS.casa);
    const camisa = (o, g) => fila.push({o, g, uv:true, casa:casaCam, pano:'camisa'}), pernas = (o, g) => fila.push({o, g, uv:true, casa:casaBaixo, pano:'baixo'});
    if(org.farda){
      const de = k => pecas.filter(o => o.isSkinnedMesh && o.material && o.material.name.replace(/2$/, '') === k), F = fardaDe([...de('camisa'), ...de('faixa')], de('calca')[0], ossos);
      camisa(base, F.camisa); camisa(base, F.colete); camisa(base, golaDoMoletom(ossos));
      /* (a peça na cor do vértice: não é pele, calça nem cabelo, e a multidão não troca a cor dela) */
      fila.push({o:{isSkinnedMesh:true, skeleton:base.skeleton, name:'farda', material:{name:'farda'}}, g:F.pecas, casa:rosto});
      pecas = pecas.filter(o => !/^(camisa|faixa2?)$/.test(o.isSkinnedMesh && o.material ? o.material.name : ''));
    }
    for(const o of pecas){
      const nm = o.isSkinnedMesh && o.material && o.material.name;
      if(baixo && nm === 'calca') pernas(o, baixoProjetado(o, calca));
      else if((calca || casaco) && nm === 'pele'){
        fila.push({o, g:peleSem(o, calca, casaco), casa:rosto});
        if(casaco) camisa(o, casacoProjetado(o));
      }
      else if(casaco && /^(camisa|faixa2?|gola|punho2?)$/.test(nm)) camisa(o, casacoProjetado(o));
      /* a gola e o punho só entram no desenho na regata, onde viram pele */
      else if(org.camisa && (/^(camisa|faixa2?)$/.test(nm) || (org.regata && /^(gola|punho2?)$/.test(nm)))) camisa(o, panoProjetado(o));
      else fila.push({o, g:o.geometry, casa:rosto});
    }
    if(calca) pernas(base, pernasDaCalca(ossos));
    if(casaco) camisa(base, golaDoMoletom(ossos));
    return fila;
  }
  return {estudo, vestir, vestirPM, filaDe, torcidaDe, renovar, repintar, comRoupas, get material(){ return ATLAS.mat; }, get versao(){ return ATLAS.versao; }, get textura(){ return ATLAS.tex; }, get atlas(){ return ATLAS; }};
};
