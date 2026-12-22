/* =========================================================
   AS CAMISAS DE TORCIDA ORGANIZADA (estudo, 22/12/2026)
   Só o DESENHO: pinta num canvas a frente e as costas da camisa de uma
   torcida, com o que o jogo já sabe dela (nome, ano, cores, o brasão de
   img/escudos/torcida-<id>.png e o escudo do clube). Quem põe isso no
   corpo é o bonecos3.js (o atlas e a projeção).

   O pedaço é um quadrado de 54 cm de lado por face, na medida do
   boneco: x de −27 a +27 cm, y de 94 a 148 cm do chão. Desenha-se em
   CENTÍMETROS, com o zero no meio do peito e o y pra baixo.

   O ALFA DIZ DE QUEM É A COR, na mesma regra da textura do rosto:
   128 é cor própria (pano, estampa); 255 multiplica a cor do vértice,
   que aqui é a PELE — o decote e as cavas da regata são pele pintada no
   pano, e por isso a mesma textura serve aos nove tons de pele.
   ========================================================= */
window.TO = window.TO || {};
TO.diaJogo = TO.diaJogo || {};

TO.diaJogo.camisas = (function(){
  const LADO = 54, TOPO = 148;                  // cm
  const FONTE = 'Anton, Impact, "Arial Black", "Inter Black", sans-serif';
  /* AS LETRAS (dono, 22/12/2026: "baixe essas fontes pro projeto"), de
     css/fontes/torcida.css. `k` iguala a altura da maiúscula à da Anton;
     `titulo` é a gótica, que só se lê com maiúscula no começo da palavra;
     `grosso` engorda a que é fina demais pra se ver de longe. */
  const LETRAS = {
    anton:     {f:FONTE, k:1},
    college:   {f:'"College Acentuada", '+FONTE, k:1.16},
    bebas:     {f:'"Bebas Neue", '+FONTE, k:1.22},
    inglesa:   {f:'"Olde English", '+FONTE, k:1.24, titulo:true, grosso:0.035},
    germanica: {f:'"Germanica", '+FONTE, k:1.24, titulo:true, grosso:0.05},
    fraktur:   {f:'"UnifrakturCook", '+FONTE, k:1.2, titulo:true},
    marcador:  {f:'"Permanent Marker", '+FONTE, k:1.12},
    grafite:   {f:'"Mostwasted", '+FONTE, k:1.35, grosso:0.03},
    pixo:      {f:'"Pixo Reto", '+FONTE, k:1.1, grosso:0.05}
  };
  /* quem não tem foto sorteia pelo id: [a do nome, a do ano] */
  const SORTEIO = [['anton','anton'], ['anton','college'], ['college','college'], ['college','college'], ['bebas','college'],
                   ['fraktur','fraktur'], ['marcador','marcador'], ['grafite','anton']];
  let letraNome = LETRAS.anton, letraAno = LETRAS.anton;
  function letraDe(t){
    const f = FIXOS[t.id], s = f ? [f.letra || 'anton', f.letraAno || f.letra || 'anton'] : [...SORTEIO[hash(t.id+'|letra') % SORTEIO.length]];
    /* o grafite só se lê em nome curto */
    if(!f && s[0] === 'grafite' && String(t.nome).length > 11) s[0] = 'marcador';
    return s.map(n => LETRAS[n]);
  }
  /* a frase miúda fica sempre na Anton: gótica e pincel somem abaixo de 3 cm */
  const qual = (txt, tam) => /^\d+$/.test(txt) ? letraAno : tam < 3 ? LETRAS.anton : letraNome;
  const emTitulo = txt => txt.toLowerCase().replace(/(^|\s)(\S)(?=\S{2})/g, (m, a, b) => a+b.toUpperCase()).replace(/^\S/, m => m.toUpperCase());
  /* arma a fonte no canvas e devolve quanto descer pra centrar a maiúscula */
  function armar(c, L, tam){
    c.font = `${tam*L.k}px ${L.f}`; c.textAlign = 'center'; c.lineJoin = 'round';
    if(L === LETRAS.anton){ c.textBaseline = 'middle'; return 0; }
    c.textBaseline = 'alphabetic';
    return (c.measureText(L.titulo ? 'E' : 'H').actualBoundingBoxAscent || tam*0.7)/2;
  }
  function tinta(c, L, tam, cor, txt, y){
    c.fillStyle = cor; c.fillText(txt, 0, y);
    if(L.grosso){ c.strokeStyle = cor; c.lineWidth = tam*L.grosso; c.strokeText(txt, 0, y); }
  }
  const MODELOS = ['faixas', 'mascotes', 'arco', 'brasao', 'peito', 'sigla', 'cruz', 'ano', 'numero', 'raglan', 'verticais', 'centro', 'marca', 'tarja', 'emblema', 'fita', 'lema', 'trio', 'retro', 'polo', 'patrulha', 'bloco', 'pichado', 'placa', 'listrada', 'camuflada', 'dupla'];
  /* as torcidas de que o dono mandou foto: o modelo e o corte são os da
     camisa delas. `tinta` é a cor da estampa quando a paleta do jogo não
     dá a da foto; `troca` põe a 3ª cor na faixa de cima. */
  const FIXOS = {
    remista:         {modelo:'arco',     corte:'regata'},
    gavioes:         {modelo:'arco',     corte:'camiseta'},
    mancha_verde:    {modelo:'mascotes', corte:'camiseta'},
    independente:    {modelo:'faixas',   corte:'regata'},
    dragoes_da_real: {modelo:'brasao',   corte:'regata'},
    leoes_da_tuf:    {modelo:'peito',    corte:'camiseta', troca:true, letraAno:'college', frase:'FORÇA DA GALERA'},
    cearamor:        {modelo:'sigla',    corte:'camiseta', tinta:'#FFFFFF', frase:'VIBRAÇÃO, UNIÃO & PODER'},
    mafia_vermelha:  {modelo:'cruz',     corte:'camiseta', frase:'ONTEM, HOJE E SEMPRE'},
    garra_alvinegra: {modelo:'ano',      corte:'regata',   frase:'ABC ATÉ MORRER', friso:'#F5B800', letraAno:'college'},
    faccao_jovem:    {modelo:'raglan',   corte:'camiseta'},
    inferno_coral:   {modelo:'verticais', corte:'camiseta', letraAno:'college', frase:'MAIS FORTE DO QUE NUNCA'},
    jovem_sport:     {modelo:'centro',   corte:'regata',   par:['#101010', '#CC1414'], frase:'SPORT PRO QUE DER E VIER'},
    torcida_jovem_do_galo: {modelo:'marca', corte:'regata', frase:'SOBERANIA, FORÇA E PODER'},
    comando_alvirrubro: {modelo:'tarja', corte:'camiseta', frase:'CRB ATÉ A MORTE'},
    mancha_azul_do_csa: {modelo:'emblema', corte:'camiseta', ombro:'#1B3FA8', letraAno:'college', frase:'A ESSÊNCIA CONTINUA A MESMA'},
    trovao_azul:     {modelo:'fita',     corte:'camiseta', letra:'college', frase:'SOU TROVÃO ATÉ MORRER'},
    bamor:           {modelo:'lema',     corte:'regata',   ombro:'#1B3FA8', lema:'BONDE DO TAZ', letra:'college', frase:'CERCA TUDO E MONITORA'},
    os_imbativeis:   {modelo:'trio',     corte:'regata',   par:['#CC1414', '#101010'], letraAno:'college', frase:'OS BONS SÃO IMBATÍVEIS'},
    young_flu:       {modelo:'retro',    corte:'camiseta', par:['#7A1228', '#0D731A']},
    forca_jovem_vasco: {modelo:'polo',   corte:'camiseta', linhas:['FORÇA', 'JOVEM']},
    jovem_fla:       {modelo:'patrulha', corte:'camiseta', par:['#CC1414', '#101010'], linhas:['TORCIDA', 'JOVEM'], letra:'college'},
    torcida_jovem:   {modelo:'polo',     corte:'camiseta', linhas:['TORCIDA JOVEM', ''], noPeito:'escudo'},
    furia_jovem_botafogo: {modelo:'bloco', corte:'camiseta', tinta:'#FFFFFF', letra:'marcador', linhas:['FÚRIA', 'JOVEM']},
    galoucura:       {modelo:'pichado',  corte:'regata',   gola:'v', letra:'germanica', letraAno:'fraktur', frase:'NÃO PRECISA GOSTAR MAS TEM QUE RESPEITAR'},
    /* o modelo é o da Comando Guerreiro Eldorado, que não existe no jogo:
       fica com a Máfia Azul, do mesmo clube e das mesmas cores */
    mafia_azul:      {modelo:'placa',    corte:'regata',   gola:'v', letraAno:'college'},
    os_fanaticos:    {modelo:'listrada', corte:'regata',   gola:'careca', tinta:'#FFFFFF', letra:'college', escudoLiso:true, frase:'ATLÉTICO ATÉ A MORTE'},
    imperio_alviverde: {modelo:'camuflada', corte:'camiseta', letra:'inglesa', linhas:['IMPÉRIO', '']},
    furia_independente: {modelo:'dupla', corte:'camiseta', par:['#CC1414', '#1A40CC'], letra:'bebas'}
  };

  function hash(txt){
    let h = 2166136261; const s = String(txt);
    for(let i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return Math.abs(h | 0);
  }
  const luz = c => { const n = [1,3,5].map(i=>parseInt(String(c).slice(i,i+2),16)); return (n[0]*0.3 + n[1]*0.59 + n[2]*0.11)/255; };
  /* a cor que se lê em cima de `fundo`: a primeira com contraste */
  function legivel(fundo, ...cands){
    const l = luz(fundo);
    return cands.find(c => c && Math.abs(luz(c) - l) > 0.28) || (l > 0.5 ? '#101010' : '#FFFFFF');
  }

  /* as imagens chegam depois: o pedaço é pintado já, sem elas, e outra
     vez quando chegam */
  const imagens = new Map();
  function imagem(caminho, aoChegar, fonte){
    let r = imagens.get(caminho);
    if(!r){
      const im = new Image();
      r = {im, ok:false, espera:[]};
      imagens.set(caminho, r);
      im.onload = ()=>{ r.ok = true; const e = r.espera; r.espera = null; for(const f of e) f(); };
      im.onerror = ()=>{ r.espera = null; };
      im.src = (window.__EMBUTIDOS && window.__EMBUTIDOS[caminho]) || fonte || caminho;
    }
    if(r.ok) return r.im;
    if(r.espera && aoChegar) r.espera.push(aoChegar);
    return null;
  }

  /* o que cada torcida veste: fixo pelo nome, igual em todo save */
  function modeloDe(id){ return FIXOS[id] ? FIXOS[id].modelo : MODELOS[hash(id+'|modelo') % MODELOS.length]; }
  function corteDe(id){ return FIXOS[id] ? FIXOS[id].corte : hash(id+'|corte') % 5 < 3 ? 'regata' : 'camiseta'; }

  function linhasDoNome(nome){
    const p = String(nome || '').toUpperCase().split(/\s+/).filter(Boolean);
    if(p.length < 2) return [p[0] || '', ''];
    let melhor = 1, dif = 1e9;
    for(let i=1;i<p.length;i++){
      const d = Math.abs(p.slice(0,i).join(' ').length - p.slice(i).join(' ').length);
      if(d < dif){ dif = d; melhor = i; }
    }
    return [p.slice(0,melhor).join(' '), p.slice(melhor).join(' ')];
  }

  /* ---------- traços ---------- */
  function letra(c, txt, x, y, tam, largMax, cor, contorno, grossura){
    if(!txt) return;
    c.save();
    const L = qual(txt, tam), dy = armar(c, L, tam); if(L.titulo) txt = emTitulo(txt);
    const w = c.measureText(txt).width, k = Math.min(1, largMax / w);
    c.translate(x, y); c.scale(k, 1);
    if(contorno){ c.strokeStyle = contorno; c.lineWidth = (grossura || tam*0.24) + (L.grosso || 0)*tam; c.strokeText(txt, 0, dy); }
    tinta(c, L, tam, cor, txt, dy);
    c.restore();
  }
  /* o nome em arco: letra por letra num círculo de raio `r` centrado em
     (x, y); `abre` é o ângulo máximo que o nome pode ocupar */
  function arco(c, txt, x, y, r, tam, abre, cor, contorno, embaixo){
    if(!txt) return;
    c.save();
    const F = qual(txt, tam), dy = armar(c, F, tam); if(F.titulo) txt = emTitulo(txt);
    const folga = tam*0.09, L = [...txt].map(ch => c.measureText(ch).width + folga);
    const total = L.reduce((a,b)=>a+b, 0), k = Math.min(1, abre*r/total);
    for(const passo of contorno ? [0,1] : [1]){
      let s = -total*k/2;
      [...txt].forEach((ch,i)=>{
        const a = (s + L[i]*k/2)/r; s += L[i]*k;
        c.save(); c.translate(x, y);
        if(embaixo){ c.rotate(-a); c.translate(0, r); } else { c.rotate(a); c.translate(0, -r); }
        c.scale(k, 1);
        if(passo) tinta(c, F, tam, cor, ch, dy);
        else { c.strokeStyle = contorno; c.lineWidth = tam*(0.24+(F.grosso || 0)); c.strokeText(ch, 0, dy); }
        c.restore();
      });
    }
    c.restore();
  }
  function estrela(c, x, y, r, cor){
    c.beginPath();
    for(let i=0;i<10;i++){ const a = -Math.PI/2 + i*Math.PI/5, q = i%2 ? r*0.42 : r; c.lineTo(x+Math.cos(a)*q, y+Math.sin(a)*q); }
    c.closePath(); c.fillStyle = cor; c.fill();
  }
  function figura(c, im, x, y, lado){
    if(!im) return;
    const k = lado / Math.max(im.width, im.height);
    c.drawImage(im, x - im.width*k/2, y - im.height*k/2, im.width*k, im.height*k);
  }
  /* o brasão numa cor só (marca d'água, estampa repetida): o cinza dele
     vira sombra de `cor` */
  const chapados = new Map();
  function chapado(im, cor){
    const chave = im.src.slice(-80) + im.src.length + cor;
    let t = chapados.get(chave); if(t) return t;
    t = document.createElement('canvas'); t.width = im.width; t.height = im.height;
    const x = t.getContext('2d');
    x.drawImage(im, 0, 0);
    x.globalCompositeOperation = 'saturation'; x.fillStyle = '#808080'; x.fillRect(0,0,t.width,t.height);
    x.globalCompositeOperation = luz(cor) > 0.5 ? 'multiply' : 'screen'; x.fillStyle = cor; x.fillRect(0,0,t.width,t.height);
    x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0);
    chapados.set(chave, t);
    return t;
  }
  /* o escudo que é só traço, numa cor chapada (o do Athletico some nas listras) */
  function silhueta(im, cor){
    const t = document.createElement('canvas'); t.width = im.width; t.height = im.height;
    const x = t.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = cor; x.fillRect(0, 0, t.width, t.height);
    return t;
  }
  function pergaminho(c, txt, y, larg, alt, curva, fundo, cor){
    /* a faixa ondulada com as pontas dobradas pra trás */
    const m = larg/2;
    c.save(); c.lineJoin = 'round'; c.lineWidth = 0.35; c.strokeStyle = cor;
    for(const s of [-1,1]){
      c.beginPath(); c.moveTo(s*(m-2.2), y+curva*0.7-alt/2+1.4); c.lineTo(s*(m+2.4), y+curva-alt/2+2.2);
      c.lineTo(s*(m+1.2), y+curva+1.6); c.lineTo(s*(m+2.4), y+curva+alt/2+1.8); c.lineTo(s*(m-2.2), y+curva*0.7+alt/2+1.4); c.closePath();
      c.fillStyle = fundo; c.fill(); c.globalAlpha = 0.25; c.fillStyle = cor; c.fill(); c.globalAlpha = 1; c.stroke();
    }
    c.beginPath(); c.moveTo(-m, y+curva-alt/2); c.quadraticCurveTo(0, y-curva-alt/2, m, y+curva-alt/2);
    c.lineTo(m, y+curva+alt/2); c.quadraticCurveTo(0, y-curva+alt/2, -m, y+curva+alt/2); c.closePath();
    c.fillStyle = fundo; c.fill(); c.stroke();
    c.restore();
    letra(c, txt, 0, y+0.1, alt*0.74, larg*0.86, cor);
  }

  /* ---------- o recorte: gola e cavas, em cm ---------- */
  const Y = cm => TOPO - cm;                    // altura do chão → y do desenho
  function caminhoCava(c, s, d){
    /* por fora desta linha é braço; `d` empurra a linha pra dentro */
    c.moveTo(s*(14.6-d), Y(150)); c.bezierCurveTo(s*(13.6-d), Y(143), s*(12.2-d), Y(136), s*(12.9-d), Y(131.5));
    c.bezierCurveTo(s*(13.4-d), Y(128.6), s*(14.4-d*0.7), Y(127.2-d*0.6), s*17, Y(126.2-d));
    c.lineTo(s*30, Y(126.2-d)); c.lineTo(s*30, Y(150)); c.closePath();
  }
  function caminhoGola(c, gola, costas, d){
    const b = 9.4 + d;
    c.moveTo(-b, Y(150));
    if(costas){ c.lineTo(-b, Y(145)); c.bezierCurveTo(-b*0.8, Y(140.6-d), b*0.8, Y(140.6-d), b, Y(145)); }
    else if(gola === 'v'){ c.lineTo(-b, Y(144)); c.lineTo(0, Y(131.5-d*1.7)); c.lineTo(b, Y(144)); }
    else { c.lineTo(-b, Y(144)); c.bezierCurveTo(-b, Y(130.8-d*1.3), b, Y(130.8-d*1.3), b, Y(144)); }
    c.lineTo(b, Y(150)); c.closePath();
  }

  function vivo(c, cor){
    c.save(); c.strokeStyle = cor; c.lineWidth = 0.6;
    for(const s of [-1,1]){ c.beginPath(); c.moveTo(s*8.2, Y(146)); c.quadraticCurveTo(s*11.2, Y(136), s*16.4, Y(127)); c.stroke(); }
    c.restore();
  }
  function faixasDoPeito(c, o, y){
    [[o.troca ? o.c3 : o.c2, y], [o.troca ? o.c2 : o.c3, y-7]].forEach(([cor, h])=>{
      c.fillStyle = '#8A8F98'; c.fillRect(-30, Y(h)-0.25, 60, 4.5);
      c.fillStyle = cor; c.fillRect(-30, Y(h), 60, 4);
    });
  }

  /* a cruz: a haste no meio e o braço que segue pela manga */
  function cruz(c, cor, filete, y){
    for(const [k, g] of [[filete, 0.5], [cor, 0]]){
      c.fillStyle = k; c.fillRect(-2.9-g, -1, 5.8+g*2, 60); c.fillRect(-30, Y(y)-2.7-g, 60, 5.4+g*2);
    }
    c.fillStyle = cor; c.fillRect(-2.9, -1, 5.8, 60);
  }
  /* as listras de cima a baixo, com uma escura no meio */
  function listrada(c, cor){
    c.fillStyle = cor;
    for(let k=-3;k<=3;k++) c.fillRect(k*10.4-2.6, -1, 5.2, 60);
  }
  /* a camuflagem: manchas em três tons da cor do pano, sempre as mesmas */
  function camuflagem(c, c1, id){
    const claro = luz(c1) < 0.12, tons = [-0.62, 0.2, -0.38, -0.62].map(k => maisClara(c1, claro ? Math.abs(k)*0.55 : k));
    let sem = hash(id+'|camuflagem') | 1;
    const n = ()=>{ sem = Math.imul(sem ^ (sem >>> 15), 0x2C1B3C6D); sem = Math.imul(sem ^ (sem >>> 12), 0x297A2D39) + 0x6D2B79F5 | 0; return ((sem ^ (sem >>> 15)) >>> 0)/4294967296; };
    for(let i=0;i<170;i++){
      const x = -30+n()*60, y = -2+n()*58, R = 2+n()*2.6, gira = n()*6.28, P = [];
      for(let k=0;k<8;k++){ const a = gira+k*Math.PI/4, q = R*(0.45+n()*0.85); P.push([x+Math.cos(a)*q*1.35, y+Math.sin(a)*q*0.85]); }
      c.fillStyle = tons[i%4]; c.beginPath();
      P.forEach((a, k)=>{ const b = P[(k+1)%8], m = [(a[0]+b[0])/2, (a[1]+b[1])/2]; if(!k) c.moveTo((P[7][0]+a[0])/2, (P[7][1]+a[1])/2); c.quadraticCurveTo(a[0], a[1], m[0], m[1]); });
      c.fill();
    }
  }
  /* o painel do lado, com o friso */
  function laterais(c, cor, friso){
    for(const s of [-1,1]){
      c.fillStyle = cor; c.fillRect(s>0 ? 12.4 : -18, Y(127), 5.6, 35);
      if(friso){ c.fillStyle = friso; c.fillRect(s>0 ? 12.7 : -13.4, Y(127), 0.7, 35); }
    }
  }
  /* a tinta que escorre do número: só nasce onde o número tem tinta embaixo,
     o que muda de algarismo pra algarismo (por isso ele é medido à parte) */
  function escorrido(c, txt, x, y, tam, largMax, cor, semente){
    const E = 8, m = document.createElement('canvas'); m.width = 30*E; m.height = 30*E;
    const q = m.getContext('2d'); q.setTransform(E, 0, 0, E, 15*E, 15*E); letra(q, txt, 0, 0, tam, largMax, '#000');
    const d = q.getImageData(0, 0, m.width, m.height).data, tinta = (i, j) => d[(j*m.width+i)*4+3] > 128;
    let fim = m.height-1; while(fim > 0){ let tem = false; for(let i=0;i<m.width && !tem;i++) tem = tinta(i, fim); if(tem) break; fim--; }
    const linha = fim - Math.round(E*0.5), cols = []; for(let i=0;i<m.width;i++) if(tinta(i, linha)) cols.push(i);
    c.fillStyle = cor;
    for(let k=0;k<7 && cols.length;k++){
      const h0 = hash(semente+'|e'+k), px = cols[Math.floor((k+0.5)/7*cols.length)]/E-15+x, y0 = linha/E-15+y, h = 1.5+(h0>>4)%5*0.8, w = 0.32+(h0>>7)%3*0.08;
      c.fillRect(px-w, y0, w*2, h); c.beginPath(); c.arc(px, y0+h, w*1.35, 0, 7); c.fill();
    }
  }
  /* o painel do lado com a sigla ou o nome subindo por ele */
  function lateraisEscritas(c, cor, tinta, txt){
    laterais(c, cor, null);
    for(const s of [-1,1]){ c.save(); c.translate(s*14.5, Y(110.5)); c.rotate(s*Math.PI/2); letra(c, txt, 0, 0, 3.4, 29, tinta); c.restore(); }
  }
  /* o brasão espalhado do ombro ao peito, em carreiras desencontradas */
  function espalhado(c, brasao, ate){
    if(!brasao) return;
    for(let l=0; 146-l*4.6 > ate; l++) for(let k=-6;k<=6;k++){
      const x = k*5 + (l%2 ? 2.5 : 0), h = 146-l*4.6;
      if(h > 130 || Math.abs(x) < 15) figura(c, brasao, x, Y(h), 3.5);   // no punho a projeção estica
    }
  }
  /* a manga raglã: a cor do ombro nasce na gola */
  function raglan(c, cor, filete){
    for(const [k, g] of [[filete, 0.5], [cor, 0]]){
      c.fillStyle = k;
      for(const s of [-1,1]){
        c.beginPath(); c.moveTo(s*(8.4-g), Y(149)); c.quadraticCurveTo(s*(11.6-g), Y(137), s*(15.4-g), Y(127));
        c.lineTo(s*30, Y(127)-1); c.lineTo(s*30, Y(90)); c.lineTo(s*17.4, Y(90)); c.lineTo(s*30, Y(110)); c.lineTo(s*30, Y(150)); c.closePath(); c.fill();
      }
    }
    c.fillStyle = cor; for(const s of [-1,1]) c.fillRect(s>0 ? 17.6 : -30, Y(150), 12.4, 26);
  }
  /* o filete entre duas cores: o cinza que separa as duas */
  const borda2 = (a, b) => Math.abs(luz(a)-luz(b)) > 0.2 ? '#7E838B' : '#101010';
  /* duas listras de cima a baixo com a ponta cortada em gomos */
  function verticais(c, a, b, x, larg, fim){
    [[a, x], [b, x+larg+0.5]].forEach(([cor, x0])=>{
      c.fillStyle = cor; c.fillRect(x0, -1, larg, Y(fim)+1);
      for(let i=0;i<4;i++){ const y = Y(fim)+0.7+i*1.9, h = 1.2; c.beginPath(); c.moveTo(x0, y+1.2); c.lineTo(x0+larg, y); c.lineTo(x0+larg, y+h); c.lineTo(x0, y+h+1.2); c.fill(); }
    });
  }
  /* a letra de duas cores: a de cima e a de baixo, cortadas na altura `y`
     (ou no raio `r`, quando o nome vai em arco) */
  function letraDupla(c, txt, x, y, tam, largMax, a, b){
    letra(c, txt, x, y, tam, largMax, a);
    c.save(); c.beginPath(); c.rect(-30, y+0.2, 60, tam); c.clip(); letra(c, txt, x, y, tam, largMax, b); c.restore();
  }
  function arcoDuplo(c, txt, y, r, tam, abre, a, b){
    arco(c, txt, 0, y, r, tam, abre, a);
    c.save(); c.beginPath(); c.arc(0, y, r, 0, 7); c.clip(); arco(c, txt, 0, y, r, tam, abre, b); c.restore();
  }
  /* letra de contorno duplo: a cor, um filete do pano e a outra cor por fora */
  function letraCheia(c, txt, x, y, tam, largMax, cor, pano, fora){
    letra(c, txt, x, y, tam, largMax, cor, fora, tam*0.36); letra(c, txt, x, y, tam, largMax, cor, pano, tam*0.17);
  }
  /* a faixa do peito que continua, mais alta, nas mangas */
  function fita(c, cor, filete, y, alt){
    for(const [k, g] of [[filete, 0.6], [cor, 0]]){
      c.fillStyle = k; c.fillRect(-16.2, Y(y)-g, 32.4, alt+g*2);
      for(const s of [-1,1]) c.fillRect(s>0 ? 16.2 : -30, Y(134)-g, 13.8, alt+g*2);
    }
  }
  function marcaDagua(c, im, c1, x, y, lado, forca){
    if(!im) return;
    c.save(); c.globalAlpha = forca; figura(c, chapado(im, luz(c1) > 0.5 ? '#303030' : luz(c1) < 0.12 ? '#E8E8E8' : '#101010'), x, y, lado); c.restore();
  }
  const par = o => o.par || [legivel(o.c1, o.c2, o.c3), o.c3 !== o.c2 && Math.abs(luz(o.c3)-luz(o.c1)) > 0.1 ? o.c3 : o.c2];
  const maisClara = (cor, k) => { const n = [1,3,5].map(i=>parseInt(cor.slice(i,i+2),16)); return '#'+n.map(v=>Math.round(k>0 ? v+(255-v)*k : v*(1+k)).toString(16).padStart(2,'0')).join(''); };

  /* ---------- a frente ---------- */
  function frente(c, t, o){
    const {c1, c2, c3, nome, ano, brasao, escudo, modelo, sigla, frase} = o;
    const txt = o.tinta || legivel(c1, c2, c3), borda = [c3, c2, '#FFFFFF', '#101010'].find(x => x && Math.abs(luz(x)-luz(txt)) > 0.28);
    const contorno = txt === c1 ? null : borda;
    const [n1, n2] = linhasDoNome(nome);
    if(modelo === 'faixas'){
      if(brasao){ c.save(); c.globalAlpha = 0.20; figura(c, chapado(brasao, luz(c1) > 0.5 ? '#303030' : '#E8E8E8'), 6.5, Y(103), 19); c.restore(); }
      c.fillStyle = c2; c.fillRect(-30, Y(123.4), 60, 4.6);
      c.fillStyle = c3; c.fillRect(-30, Y(116.8), 60, 4.6);
      figura(c, escudo, 0, Y(117.4), 12);
      letra(c, String(ano), -7.6, Y(128.4), 4, 6.5, txt, null);
      if(n2){ letra(c, n1, 7.4, Y(129.5), 2.3, 8.4, txt); letra(c, n2, 7.4, Y(126.9), 2.3, 8.4, txt); }
      else letra(c, n1, 7.4, Y(128.4), 3, 8.4, txt);
      for(let i=-2;i<=2;i++) estrela(c, i*1.9, Y(125.1 + (i===0 ? 1.3 : 0)), 0.95, Math.abs(i)===2 ? '#E8C020' : txt);
    } else if(modelo === 'mascotes'){
      if(brasao){
        const m = chapado(brasao, txt);
        for(let l=0;l<6;l++) for(let k=-7;k<=7;k++) figura(c, m, k*4.3 + (l%2 ? 2.15 : 0), Y(145.5 - l*4.4), 3.7);
      }
      for(const s of [-1,1]){
        c.fillStyle = txt; c.fillRect(s>0 ? 12.6 : -17, Y(126), 4.4, 34);
        c.fillStyle = c3 || borda; c.fillRect(s>0 ? 12.2 : -12.7, Y(126), 0.5, 34);
      }
      c.beginPath(); c.arc(0, Y(116), 9.1, 0, 7); c.fillStyle = c1; c.fill();
      figura(c, brasao, 0, Y(116), 17);
      letra(c, `DESDE ${ano}`, 0, Y(104), 3, 16, txt);
    } else if(modelo === 'arco'){
      arco(c, n1, 0, Y(103.5), 23.2, n2 ? 5 : 6, 1.02, txt, contorno);
      figura(c, brasao, 0, Y(114.4), 17);
      if(n2) letra(c, n2, 0, Y(103.6), 5, 21, txt, contorno);
      figura(c, escudo, 0, Y(n2 ? 98 : 102), 5.5);
    } else if(modelo === 'peito'){
      /* o vivo da gola até a axila, o ano e o brasão no alto, as duas
         faixas embaixo com filete */
      vivo(c, txt);
      faixasDoPeito(c, o, 118.5);
      letra(c, String(ano).slice(-2), -7.4, Y(127.2), 5.6, 7, c2, null);
      figura(c, brasao, 7.4, Y(127), 7.2);
    } else if(modelo === 'sigla'){
      if(escudo){ c.save(); c.globalAlpha = 0.45; figura(c, chapado(escudo, txt), -10, Y(103), 24); c.restore(); }
      /* as pinceladas por trás da sigla */
      c.fillStyle = txt;
      for(let i=0;i<14;i++){ const q = hash(t.id+'|p'+i), s = i%2 ? 1 : -1; c.fillRect(s>0 ? 6 : -6-5-q%4, Y(127.5)+(i>>1)*1.25, 5+q%4, 0.35+(q%5)*0.09); }
      letra(c, sigla, 0, Y(124.4), 9, 21, txt, c1, 2.6);
      letra(c, sigla, 0, Y(124.4), 9, 21, txt === '#FFFFFF' ? '#C9CDD2' : c2, txt, 1);
      letra(c, frase || String(nome).toUpperCase(), 0, Y(117.6), 2.3, 19, txt);
    } else if(modelo === 'cruz'){
      cruz(c, txt, borda2(c1, txt), 126.5);
      figura(c, brasao, 0, Y(126.5), 9.6);
      if(brasao) for(let l=0;l<3;l++) for(let k=-3;k<=3;k++) if(k){ c.save(); c.globalAlpha = 0.28; figura(c, chapado(brasao, luz(c1) > 0.5 ? '#303030' : '#101010'), k*4.4+(l%2?1.2:-0.6), Y(106.5-l*4), 3.2); c.restore(); }
      for(const s of [-1,1]) figura(c, escudo, s*21.2, Y(131), 6.4);
    } else if(modelo === 'ano'){
      laterais(c, c2, o.friso || (c3 !== c2 ? c3 : c1));
      if(brasao){ c.save(); c.globalAlpha = 0.20; figura(c, chapado(brasao, luz(c1) > 0.5 ? '#303030' : '#E8E8E8'), 0, Y(108.5), 20); c.restore(); }
      const a = String(ano);
      letra(c, a.slice(0,2), -8, Y(123.6), 7, 6.4, txt, borda, 0.9);
      letra(c, a.slice(2), 8, Y(123.6), 7, 6.4, txt, borda, 0.9);
      figura(c, brasao, 0, Y(123.8), 9.8);
    } else if(modelo === 'numero'){
      c.fillStyle = maisClara(c1, luz(c1) > 0.5 ? -0.16 : 0.2);
      for(let k=-6;k<=6;k++) c.fillRect(k*2.6-0.15, -1, 0.3, 60);
      laterais(c, txt, null);
      figura(c, brasao, -3.4, Y(127.6), 6.6); figura(c, escudo, 3.6, Y(127.6), 6.2);
      letra(c, String(ano).slice(-2), 0, Y(114.4), 15, 21, txt, maisClara(c1, luz(c1) > 0.5 ? -0.3 : 0.4), 2.2);
    } else if(modelo === 'raglan'){
      if(brasao){ c.save(); c.globalAlpha = 0.22; figura(c, chapado(brasao, luz(c1) > 0.5 ? '#404040' : '#101010'), 0, Y(112), 27); c.restore(); }
      raglan(c, c2, c3 !== c2 ? c3 : txt);
      figura(c, brasao, -6.6, Y(126), 6.8); figura(c, escudo, 6.6, Y(126), 6.8);
      for(let k=-1;k<=1;k++) estrela(c, 6.6+k*2, Y(130.6), 0.75, '#E8C020');
    } else if(modelo === 'verticais'){
      marcaDagua(c, brasao, c1, 4, Y(109), 20, 0.18);
      const [a, b] = par(o); verticais(c, a, b, -11.6, 2.9, 106);
      figura(c, brasao, -8.4, Y(125), 7);
      letra(c, String(ano).slice(-2), 0.6, Y(125), 5.6, 6, txt, borda, 0.7);
      figura(c, escudo, 8.2, Y(125), 6.8);
    } else if(modelo === 'centro'){
      if(brasao) for(let l=0;l<8;l++) for(let k=-4;k<=4;k++) marcaDagua(c, brasao, c1, k*4.6+(l%2?2.3:0), Y(140-l*5), 4, 0.13);
      const [a, b] = par(o);
      c.fillStyle = a; c.fillRect(-4.6, -1, 4.6, 60); c.fillStyle = b; c.fillRect(0, -1, 4.6, 60);
      figura(c, brasao, 0, Y(125.4), 9.6);
      letra(c, n1, 0, Y(115.6), 5.4, 24, c1, a, 1.5);
      if(n2) letra(c, n2, 0, Y(110), 5.4, 24, c1, a, 1.5);
    } else if(modelo === 'marca'){
      marcaDagua(c, brasao, c1, 0, Y(108), 25, 0.24);
      figura(c, brasao, -7, Y(126.4), 7); figura(c, escudo, 7, Y(126.4), 7);
    } else if(modelo === 'tarja'){
      marcaDagua(c, brasao, c1, 0, Y(105.5), 19, 0.3);
      c.fillStyle = txt; c.beginPath(); c.moveTo(-18, Y(129.6)); c.quadraticCurveTo(0, Y(126.6), 18, Y(129.6)); c.lineTo(18, Y(121.4)); c.quadraticCurveTo(0, Y(124.4)+6, -18, Y(121.4)); c.fill();
      c.fillStyle = '#B9BDC4';
      for(let i=0;i<16;i++){ const q = hash(t.id+'|t'+i); const x = -16+(i*2.15), y = Y(127)+(q%4); c.beginPath(); c.ellipse(x, y, 1.6+(q>>3)%3*0.4, 0.7+(q>>5)%3*0.2, (q%7)*0.4, 0, 7); c.fill(); }
      c.fillStyle = txt === '#FFFFFF' ? c1 : c2; c.fillRect(-18, Y(130.2), 36, 0.35);
      figura(c, brasao, 0, Y(124.6), 11.4);
      figura(c, escudo, 10, Y(125.2), 5.6); letra(c, sigla, -10, Y(125.2), 3.4, 7, legivel(txt, c1), txt, 0.8);
      for(const s of [-1,1]){ c.fillStyle = txt; c.fillRect(s>0 ? 13.2 : -13.8, Y(121), 0.6, 30); }
    } else if(modelo === 'emblema'){
      const om = o.ombro || c2;
      marcaDagua(c, brasao, c1, 7, Y(102.5), 11, 0.16);
      raglan(c, om, c2);
      figura(c, escudo, -6.6, Y(121), 7); figura(c, brasao, 6.6, Y(121), 7.4);
      letra(c, String(ano).slice(-2), 0, Y(121), 7.4, 7, om, c1, 1.6);
      for(const s of [-1,1]){ c.strokeStyle = om; c.lineWidth = 0.6; c.beginPath(); c.moveTo(s*14, Y(112)); c.lineTo(s*10, Y(93)); c.stroke(); c.strokeStyle = c2; c.beginPath(); c.moveTo(s*14.4, Y(108)); c.lineTo(s*11.4, Y(93)); c.stroke(); }
    } else if(modelo === 'fita'){
      const s2 = String(ano).slice(-2), cor = legivel(txt, c1);
      marcaDagua(c, brasao, c1, 0, Y(108.5), 24, 0.3);
      fita(c, txt, borda2(c1, txt), 127.4, 6);
      figura(c, brasao, -9.6, Y(124.4), 5.4); letra(c, String(ano), 0, Y(124.4), 4.8, 11, cor); figura(c, escudo, 9.6, Y(124.4), 5.4);
      for(const s of [-1,1]) letra(c, s2, s*20.6, Y(131), 4.8, 6, cor);
    } else if(modelo === 'lema'){
      const tom = o.ombro || txt, b = c3 !== c1 && Math.abs(luz(c3)-luz(tom)) > 0.08 ? c3 : borda;
      marcaDagua(c, brasao, c1, 0, Y(104), 21, 0.2);
      if(n2){ letraCheia(c, n1, 0, Y(125), 4.2, 15, tom, c1, b); letraCheia(c, n2, 0, Y(119.8), 4.2, 15, tom, c1, b); }
      else letraCheia(c, n1, 0, Y(122.4), 6.8, 15, tom, c1, b);
      figura(c, escudo, -11.2, Y(122.4), 6); figura(c, brasao, 11.2, Y(122.4), 6.6);
      letra(c, o.lema || `DESDE ${ano}`, 0, Y(116.2), 2.8, 18, b, c1, 0.7);
    } else if(modelo === 'trio'){
      const [a, b] = par(o);
      c.fillStyle = b; c.fillRect(-30, Y(123.6), 60, 8.2); c.fillStyle = a; c.fillRect(-30, Y(122.2), 60, 5.4);
      for(const x of [-9.4, 0, 9.4]){
        c.fillStyle = c1; c.beginPath(); c.arc(x, Y(119.5), x ? 4.5 : 5, 0, 7); c.fill();
        figura(c, x ? brasao : escudo, x, Y(119.5), x ? 8.4 : 8);
      }
    } else if(modelo === 'retro'){
      const [a, b] = par(o), cinza = luz(c1) > 0.5 ? '#8A8D92' : '#C9CDD2';
      for(const y of [129.4, 114.6]){
        c.fillStyle = cinza; c.fillRect(-12.4, Y(y)-0.45, 10, 0.9); c.fillRect(2.4, Y(y)-0.45, 10, 0.9);
        estrela(c, 0, Y(y), 1.5, cinza);
      }
      [...String(ano)].forEach((d, i)=>{
        const x = -8.7 + i*5.9;
        for(const [q, h] of [[0, 2.6], [1, 1], [2, -1.6], [3, -3]]){ c.fillStyle = h > 0 ? a : b; c.fillRect(x-3-(q%2)*0.4, Y(122+h)-0.3, 1.4, 0.6); }
        letraDupla(c, d, x, Y(122), 10.6, 5, a, b);
      });
      figura(c, brasao, -9.6, Y(100.5), 5);
    } else if(modelo === 'polo'){
      const [a, b] = o.linhas || [n1, n2];
      figura(c, o.noPeito === 'escudo' ? escudo : brasao, 7.2, Y(123.6), 6.6);
      arco(c, a, 7.2, Y(123.6), 4.9, 2.1, 2.3, txt); arco(c, b, 7.2, Y(123.6), 4.9, 2.1, 2.3, txt, null, true);
    } else if(modelo === 'patrulha'){
      /* o brasão espalhado em cima, o nome em duas linhas e as faixas do
         clube embaixo, com o escudo sobre elas */
      const [a, b] = par(o), [l1, l2] = o.linhas || [n1, n2];
      espalhado(c, brasao, 119);
      c.fillStyle = a; c.fillRect(-30, Y(117.4), 60, 3.6); c.fillStyle = b; c.fillRect(-30, Y(113.8), 60, 3.6);
      c.fillStyle = c1; c.fillRect(-30, Y(110.2), 60, 20);
      arco(c, l1, 0, Y(96), 32.6, 4.6, 0.66, a, null); arco(c, l1, 0, Y(96), 32.6, 4.6, 0.66, b, c1);
      if(l2) letraCheia(c, l2, 0, Y(122), 4.2, 15, b, c1, a);
      figura(c, escudo, 0, Y(113.8), 9);
    } else if(modelo === 'bloco'){
      const [l1, l2] = o.linhas || [n1, n2];
      arco(c, l1, 0, Y(100), 26.8, 6, 0.72, txt, maisClara(c1, luz(c1) > 0.5 ? -0.3 : 0.2));
      letra(c, String(ano).slice(-2), 0, Y(120.6), 5.8, 7, txt, maisClara(c1, luz(c1) > 0.5 ? -0.3 : 0.2), 1.2);
      figura(c, escudo, -6.6, Y(120.6), 5.6); figura(c, brasao, 6.6, Y(120.6), 6);
      if(l2) letra(c, l2, 0, Y(115.6), 2.6, 12, txt);
    } else if(modelo === 'pichado'){
      figura(c, brasao, -7, Y(125.8), 6.8); figura(c, escudo, 7, Y(125.8), 6.6);
      const s2 = String(ano).slice(-2);
      letra(c, s2, 0, Y(113.6), 15, 20, txt);
      escorrido(c, s2, 0, Y(113.6), 15, 20, txt, t.id);
      figura(c, escudo, 9, Y(99), 3.4);
    } else if(modelo === 'placa'){
      const claro = maisClara(txt, 0.55);
      lateraisEscritas(c, txt, luz(txt) > 0.5 ? '#101010' : '#FFFFFF', sigla);
      figura(c, brasao, -6.6, Y(125.4), 7); figura(c, escudo, 6.6, Y(125.4), 6.8);
      c.fillStyle = claro; for(const h of [118.6, 115.4, 112.2]) c.fillRect(-12.4, Y(h), 24.8, 1.6);
      letra(c, String(ano), 0, Y(115), 9.4, 20, txt, c1, 2.2); letra(c, String(ano), 0, Y(115), 9.4, 20, txt, claro, 0.7);
      letra(c, frase || String(nome).toUpperCase(), 0, Y(107.4), 2.7, 19, txt);
    } else if(modelo === 'listrada'){
      listrada(c, par(o)[0] === txt ? c2 : par(o)[0]);
      figura(c, brasao, -7, Y(123.6), 8.4); figura(c, o.escudoLiso && escudo ? silhueta(escudo, txt) : escudo, 7, Y(123.6), 7.6);
    } else if(modelo === 'camuflada'){
      camuflagem(c, c1, t.id);
      const [l1, l2] = o.linhas || [n1, n2];
      arco(c, l1, 0, Y(92), 33.4, 6.4, o.regata ? 0.6 : 0.72, txt, maisClara(c1, luz(c1) > 0.5 ? -0.75 : -0.7));
      letra(c, l2 || `desde ${ano}`, 0, Y(119.6), l2 ? 4.6 : 3, l2 ? 20 : 13, txt, maisClara(c1, -0.7), 0.7);
    } else if(modelo === 'dupla'){
      const [a, b] = par(o);
      arco(c, n1, -7.2, Y(116), 13.4, 3.5, 0.74, a, null);
      letra(c, n2 || String(ano), -7.2, Y(126.4), 1.9, 9.6, b); figura(c, brasao, -7.2, Y(121.4), 7);
      figura(c, escudo, 7.2, Y(124.4), 7.6);
      for(const s of [-1,1]) figura(c, brasao, s*21, Y(131.6), 5.4);
    } else {
      figura(c, brasao, 0, Y(117), 20);
      for(const s of [-1,1]) estrela(c, s*12, Y(117), 1.6, txt);
      letra(c, String(ano), 0, Y(103.6), 4.2, 14, txt, contorno);
    }
  }
  /* ---------- as costas ---------- */
  function costas(c, t, o){
    const {c1, c2, c3, nome, clube, escudo, modelo, brasao, sigla, frase} = o;
    const txt = o.tinta || legivel(c1, c2, c3), borda = [c3, c2, '#FFFFFF', '#101010'].find(x => x && Math.abs(luz(x)-luz(txt)) > 0.28);
    if(modelo === 'faixas'){
      c.fillStyle = c2; c.fillRect(-30, Y(123.4), 60, 4.6);
      c.fillStyle = c3; c.fillRect(-30, Y(116.8), 60, 4.6);
    } else if(modelo === 'mascotes'){
      for(const s of [-1,1]){
        c.fillStyle = txt; c.fillRect(s>0 ? 12.6 : -17, Y(126), 4.4, 34);
        c.fillStyle = c3 || borda; c.fillRect(s>0 ? 12.2 : -12.7, Y(126), 0.5, 34);
      }
    }
    if(modelo === 'emblema') raglan(c, o.ombro || c2, c2);
    if(modelo === 'listrada'){
      listrada(c, par(o)[0] === txt ? c2 : par(o)[0]);
      arco(c, String(nome).toUpperCase(), 0, Y(88), 42, 5.2, o.regata ? 0.42 : 0.56, txt, luz(txt) > 0.5 ? '#101010' : '#FFFFFF');
      figura(c, brasao, 0, Y(115), 20);
      pergaminho(c, frase || 'AMOR ETERNO', Y(102.2), 21, 3.8, -0.9, txt, luz(txt) > 0.5 ? '#101010' : '#FFFFFF');
      return;
    }
    if(modelo === 'camuflada'){
      const [l1, l2] = o.linhas || linhasDoNome(nome), fora = maisClara(c1, -0.7);
      camuflagem(c, c1, t.id+'|costas');
      arco(c, l1, 0, Y(92), 36.6, 7.2, o.regata ? 0.5 : 0.72, txt, fora);
      figura(c, brasao, 0, Y(114.4), 21);
      if(l2) letra(c, l2, 0, Y(101), 5, 23, txt, fora, 1.1);
      return;
    }
    if(modelo === 'dupla'){
      const [a, b] = par(o), [l1, l2] = linhasDoNome(nome);
      arco(c, l1, 0, Y(100), 30, 7, 0.7, a, null);
      letra(c, l2 || String(o.ano), 0, Y(124.4), 3.6, 21, b); figura(c, brasao, 0, Y(112), 19);
      for(const s of [-1,1]) figura(c, brasao, s*21, Y(131.6), 5.4);
      return;
    }
    if(modelo === 'verticais' || modelo === 'centro' || modelo === 'marca'){
      const [a, b] = modelo === 'marca' ? [txt, txt] : par(o);
      c.fillStyle = a; c.fillRect(-4.6, -1, 4.3, 60); c.fillStyle = b; c.fillRect(0.3, -1, 4.3, 60);
    }
    if(/^(verticais|marca|tarja|emblema)$/.test(modelo)){
      /* o nome enorme no alto, o brasão tomando as costas e a frase numa
         tarja curva embaixo */
      arco(c, String(nome).replace(/^Torcida | do CSA$/g, '').toUpperCase(), 0, Y(88), 42, 6.6, o.regata ? 0.42 : 0.56, o.ombro || txt, c1);
      figura(c, brasao, 0, Y(114.6), 20.5);
      pergaminho(c, frase || 'AMOR ETERNO', Y(102.2), 21, 3.8, -0.9, o.ombro || txt, c1);
      return;
    }
    if(modelo === 'patrulha'){
      const [a, b] = par(o);
      espalhado(c, brasao, 119);
      c.fillStyle = a; c.fillRect(-30, Y(117.4), 60, 3.6); c.fillStyle = b; c.fillRect(-30, Y(113.8), 60, 3.6);
      c.fillStyle = c1; c.fillRect(-30, Y(110.2), 60, 20);
      c.beginPath(); c.arc(0, Y(119), 12.6, 0, 7); c.fill();
      figura(c, brasao, 0, Y(119), 24);
      return;
    }
    if(modelo === 'bloco'){
      const [l1, l2] = o.linhas || linhasDoNome(nome), fora = maisClara(c1, luz(c1) > 0.5 ? -0.3 : 0.2);
      arco(c, l1, 0, Y(104), 28.4, 7, 0.74, txt, fora);
      figura(c, brasao, 0, Y(117.4), 17.5);
      letra(c, l2 || sigla, 0, Y(104), 7, 23, txt, fora, 1.6);
      return;
    }
    if(modelo === 'placa'){
      lateraisEscritas(c, txt, luz(txt) > 0.5 ? '#101010' : '#FFFFFF', sigla);
      figura(c, brasao, 0, Y(116), 23.5);
      return;
    }
    if(modelo === 'retro'){ const [a, b] = par(o); arcoDuplo(c, String(nome).toUpperCase(), Y(111), 20, 5.6, 1.1, a, b); return; }
    if(modelo === 'polo'){
      arco(c, String(nome).toUpperCase(), 0, Y(94), 36, 4.4, 0.6, txt); figura(c, brasao, 0, Y(115.5), 17);
      return;
    }
    if(/^(fita|lema|trio|pichado)$/.test(modelo)){
      /* o brasão no meio e a frase da casa em duas linhas embaixo dele */
      const tom = modelo === 'trio' ? par(o)[0] : o.ombro || txt, b = [c3, c2, '#101010'].find(x => x !== tom && x !== c1) || borda;
      if(modelo === 'fita') for(const s of [-1,1]){
        c.fillStyle = txt; c.fillRect(s>0 ? 16.2 : -30, Y(134), 13.8, 6);
        letra(c, String(o.ano).slice(-2), s*20.6, Y(131), 4.8, 6, legivel(txt, c1));
      }
      const alto = modelo === 'trio' ? String(o.ano) : modelo !== 'fita' ? String(nome).toUpperCase() : null;
      if(alto) arco(c, alto, 0, Y(108), 24.4, 5.2, 0.8, tom, c1);
      figura(c, brasao, 0, Y(alto ? 118.4 : 120), alto ? 18.5 : 21);
      const [f1, f2] = linhasDoNome(frase || nome);
      /* a frase comprida não vai em gótica nem em pincel: não se lê */
      const L = letraNome; if(L.titulo || L === LETRAS.grafite) letraNome = LETRAS.college;
      letraCheia(c, f1, 0, Y(106.2), 4.2, 23, tom, c1, b); letraCheia(c, f2, 0, Y(100.8), 4.2, 23, tom, c1, b);
      letraNome = L;
      return;
    }
    if(modelo === 'cruz') cruz(c, txt, borda2(c1, txt), 130);
    if(modelo === 'raglan') raglan(c, c2, c3 !== c2 ? c3 : txt);
    if(modelo === 'ano') laterais(c, c2, o.friso || (c3 !== c2 ? c3 : c1));
    if(modelo === 'numero') laterais(c, txt, null);
    if(modelo === 'cruz'){
      figura(c, brasao, 0, Y(118.5), 22);
      letra(c, String(clube).replace(/\/.*/, '').toUpperCase(), 0, Y(104.4), 4.6, 20, txt, c1, 1);
      letra(c, frase || String(nome).toUpperCase(), 0, Y(100.6), 2.4, 20, txt, c1, 0.8);
      for(const s of [-1,1]) figura(c, escudo, s*21.2, Y(131), 6.4);
      return;
    }
    if(/^(peito|sigla|brasao|ano|raglan|numero|centro)$/.test(modelo)){
      /* o brasão toma as costas, com a frase em arco e a sigla embaixo */
      if(modelo === 'peito') vivo(c, txt);
      if(modelo === 'centro'){ c.fillStyle = c1; c.beginPath(); c.arc(0, Y(116.5), 14.2, 0, 7); c.fill(); }
      arco(c, frase || String(nome).toUpperCase(), 0, Y(116.5), 12.2, 2.9, 2.7, txt, txt === c1 ? null : borda);
      figura(c, brasao, 0, Y(116.5), 20);
      c.fillStyle = txt; c.fillRect(-6.4, Y(103.6), 12.8, 5.2);
      c.fillStyle = c1; c.fillRect(-6, Y(103.2), 12, 4.4);
      letra(c, sigla, 0, Y(100.9), 3.8, 11, txt);
      return;
    }
    arco(c, String(nome).toUpperCase(), 0, Y(94), 38, 5.2, o.regata ? 0.46 : 0.62, txt, txt === c1 ? null : borda);
    figura(c, escudo, 0, Y(116.8), 14);
    const fundo = luz(txt) > 0.5 ? txt : '#F4F0E4', tinta = luz(c1) < 0.45 ? c1 : luz(txt) < 0.45 ? txt : '#101010';
    if(modelo !== 'faixas') pergaminho(c, 'AMOR ETERNO', Y(126), 19, 3.6, 0.8, fundo, tinta);
    pergaminho(c, String(clube).replace(/\/.*/, '').toUpperCase(), Y(105.5), 21, 4.2, -0.9, fundo, tinta);
  }

  /* O UNIFORME DO CLUBE (dono, 22/12/2026: "alguns bonecos da torcida
     podem usar o uniforme do time pra não ficar uma padronização chata").
     A arte vem pronta de dados/uniformes.js, já no recorte de 108 × 54. */
  const uniforme = t => ((TO.dados && TO.dados.uniformes) || {})[t.clubeId] || null;
  function pintarUniforme(ctx, x, y, lado, t, cores, aoChegar){
    const u = uniforme(t);
    const im = imagem('uniforme:'+t.clubeId, aoChegar, 'data:image/svg+xml,'+encodeURIComponent(u.svg));
    /* o escudo do clube no peito, do lado do coração (dono, 22/12/2026: "os
       bonecos que vestem camisa do time deve ter o escudo do time no peito") */
    const esc = imagem(`img/escudos/clube-${t.clubeId}.png`, aoChegar);
    const pano = document.createElement('canvas'); pano.width = lado*2; pano.height = lado;
    const c = pano.getContext('2d');
    c.fillStyle = cores.cor || '#888888'; c.fillRect(0, 0, lado*2, lado);
    if(im) c.drawImage(im, 0, 0, lado*2, lado);
    c.setTransform(lado/LADO, 0, 0, lado/LADO, lado/2, 0);
    figura(c, esc, 7, Y(127.4), 6.6);
    ctx.save(); ctx.clearRect(x, y, lado*2, lado);
    ctx.globalAlpha = 128/255; ctx.drawImage(pano, x, y); ctx.restore();
  }

  /* pinta frente e costas em (x, y) do atlas; `lado` em pixels por face.
     modo: 'cores'    — corte, debrum e faixas, sem estampa
           'estampa'  — a camiseta de sempre, com a estampa
           'completa' — o corte e a estampa;
           'time'     — o uniforme do clube. */
  function pintar(ctx, x, y, lado, t, cores, opc, aoChegar){
    if(opc.modo === 'time') return pintarUniforme(ctx, x, y, lado, t, cores, aoChegar);
    const c1 = cores.cor || '#C0392B', c2 = cores.cor2 || legivel(c1), c3 = cores.cor3 || c2;
    const modo = opc.modo;
    const o = {c1, c2, c3, nome:t.nome, ano:t.fundacao || '', clube:t.clube || '', sigla:String(t.siglaTorcida || t.sigla || '').toUpperCase(),
               ...(FIXOS[t.id] || {}), modelo: opc.modelo || modeloDe(t.id),
               brasao: modo === 'cores' ? null : imagem(`img/escudos/torcida-${t.id}.png`, aoChegar),
               escudo: modo === 'cores' ? null : imagem(`img/escudos/clube-${t.clubeId}.png`, aoChegar)};
    const regata = o.regata = corte(t, opc) === 'regata';
    const deb = debrum(cores, t.id), deb2 = cores.cor3 && cores.cor3 !== deb ? cores.cor3 : null;
    [letraNome, letraAno] = letraDe(t);
    const gola = o.gola || (hash(t.id+'|gola') % 2 ? 'v' : 'careca');
    for(const lado2 of [0,1]){
      const pano = document.createElement('canvas'), pele = document.createElement('canvas');
      pano.width = pano.height = pele.width = pele.height = lado;
      const c = pano.getContext('2d'), p = pele.getContext('2d');
      for(const q of [c,p]) q.setTransform(lado/LADO, 0, 0, lado/LADO, lado/2, 0);
      c.fillStyle = c1; c.fillRect(-LADO, -1, LADO*2, LADO+2);
      if(modo === 'cores'){
        c.fillStyle = c2; c.fillRect(-30, Y(123.4), 60, 4.6);
        c.fillStyle = c3; c.fillRect(-30, Y(116.8), 60, 4.6);
      } else (lado2 ? costas : frente)(c, t, o);
      if(regata){
        /* o debrum e, por dentro dele, a pele */
        for(const [d, cor] of deb2 ? [[2.1, deb2],[1.4, deb]] : [[1.5, deb]]){
          c.fillStyle = cor;
          for(const s of [-1,1]){ c.beginPath(); caminhoCava(c, s, d); c.fill(); }
          c.beginPath(); caminhoGola(c, gola, lado2 === 1, d); c.fill();
        }
        p.fillStyle = '#fff';
        for(const s of [-1,1]){ p.beginPath(); caminhoCava(p, s, 0); p.fill(); }
        p.beginPath(); caminhoGola(p, gola, lado2 === 1, 0); p.fill();
        c.setTransform(1,0,0,1,0,0); c.globalCompositeOperation = 'destination-out'; c.drawImage(pele, 0, 0);
      } else {
        /* a manga da camiseta é lisa: a estampa não passa do ombro */
        if(modo === 'cores' || !/^(mascotes|cruz|raglan|emblema|fita|patrulha|listrada|camuflada|dupla)$/.test(o.modelo)) for(const s of [-1,1]){
          c.fillStyle = c1; c.fillRect(s>0 ? 16.2 : -30, -1, 13.8, Y(126)+1);
        }
      }
      const px = x + lado2*lado;
      ctx.clearRect(px, y, lado, lado);
      ctx.save(); ctx.beginPath(); ctx.rect(px, y, lado, lado); ctx.clip();
      ctx.globalAlpha = 128/255; ctx.drawImage(pano, px, y);
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'lighter'; if(regata) ctx.drawImage(pele, px, y);
      ctx.restore();
    }
  }
  /* a cor da gola, das cavas e dos punhos: a que contrasta com o pano */
  function debrum(cores, id){ return (FIXOS[id] && FIXOS[id].tinta) || legivel(cores.cor || '#C0392B', cores.cor2, cores.cor3); }
  function corte(t, opc){ return opc.modo === 'estampa' || opc.modo === 'time' ? 'camiseta' : (opc.corte || corteDe(t.id)); }

  return {LETRAS, pintar, uniforme, FIXOS, debrum, corte, corteDe, modeloDe, MODELOS, LADO, TOPO};
})();
