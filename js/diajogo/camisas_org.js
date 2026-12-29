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
    /* a da Independente: letras gordas e tortas, uma de cada cor, com contorno
       branco. O dono pediu a Westwood LET, que é paga e não pode ir no
       repositório: o nome e o ano dela são um letreiro pronto, em imagem
       (LETREIRO); o resto do texto vai na Ultra, que é livre */
    talhada:   {f:'"Ultra", '+FONTE, k:1.08, talho:['#CC1414', '#141414']},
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
  /* onde está cada palavra em img/letreiros/independente.webp: a linha e o
     começo e a largura de cada letra, em pixels */
  const LETREIRO = {'INDEPENDENTE':{y:0, h:51, w:469, x:[[3,24],[27.5,41],[69,43.5],[113,37],[150.5,38.5],[189.5,37],[227,41],[268.5,43.5],[312.5,37],[350,41],[391.5,37],[429,37]]}, '1972':{y:65, h:51, w:146.5, x:[[3,26],[29.5,41.5],[71.5,36],[108,35.5]]}};
  let letreiroIm = null;
  /* a palavra inteira, com a maiúscula na altura `alt` */
  function letreiro(c, txt, alt, largMax){
    const q = letreiroIm && LETREIRO[txt]; if(!q) return false;
    const h = alt*1.34, w = Math.min(largMax*1.04, q.w*h/q.h); c.imageSmoothingQuality = 'high';
    c.drawImage(letreiroIm, 0, q.y, q.w, q.h, -w/2, -h/2, w, h); return true;
  }
  function talhar(c, L, tam, ch, i, y, passo){
    if(passo){ c.fillStyle = L.talho[i%2]; c.fillText(ch, 0, y); }
    else { c.strokeStyle = '#FFFFFF'; c.lineJoin = 'miter'; c.miterLimit = 3; c.lineWidth = tam*0.26; c.strokeText(ch, 0, y); }
  }
  const MODELOS = ['faixas', 'mascotes', 'arco', 'brasao', 'peito', 'sigla', 'cruz', 'ano', 'numero', 'raglan', 'verticais', 'centro', 'marca', 'tarja', 'emblema', 'fita', 'lema', 'trio', 'retro', 'polo', 'patrulha', 'bloco', 'pichado', 'placa', 'listrada', 'camuflada', 'dupla', 'salpicada', 'medalha', 'coluna', 'fachada', 'letreiro', 'pala'];
  /* os que só a torcida da foto veste, fora do sorteio */
  const SO_DA_FOTO = ['mastro', 'correntes', 'louros', 'uniao', 'arame', 'trilho', 'patch', 'azulejo', 'beisebol', 'tribo'];
  /* as torcidas de que o dono mandou foto: o modelo e o corte são os da
     camisa delas. `tinta` é a cor da estampa quando a paleta do jogo não
     dá a da foto; `troca` põe a 3ª cor na faixa de cima. */
  const FIXOS = {
    remista:         {modelo:'letreiro', corte:'regata',   gola:'v', letra:'college', lema:['COM O', 'POR TODA ETERNIDADE'],
                      bandeira:'para', fitas:['POR AMOR AO', 'CLUBE DO REMO']},
    gavioes:         {modelo:'arco',     corte:'camiseta'},
    mancha_verde:    {modelo:'mascotes', corte:'camiseta'},
    independente:    {modelo:'faixas',   corte:'regata', letra:'talhada'},
    dragoes_da_real: {modelo:'brasao',   corte:'regata'},
    leoes_da_tuf:    {modelo:'peito',    corte:'camiseta', troca:true, listras:true, letraAno:'college', frase:'FORÇA DA GALERA'},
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
    furia_independente: {modelo:'dupla', corte:'camiseta', par:['#CC1414', '#1A40CC'], letra:'bebas'},
    mancha_azul:     {modelo:'salpicada', corte:'camiseta', tinta:'#1B3FA8', letra:'marcador'},
    gavioes_alvinegros: {modelo:'medalha', corte:'regata', gola:'careca', frase:'100% DISPOSIÇÃO'},
    torcida_jovem_do_gremio: {modelo:'coluna', corte:'camiseta', tinta:'#FFFFFF', par:['#5BB8F0', '#101010'], linhas:['T. JOVEM', 'JOVEM']},
    camisa_12_do_inter: {modelo:'fachada', corte:'regata', gola:'careca', letra:'college', linhas:['CAMISA 12', '']},
    terror_bicolor:  {modelo:'pala',     corte:'camiseta', friso:'#F5B800', letra:'marcador', frase:'PODER E SUPREMACIA NUNCA QUESTIONADOS'},
    /* a 7ª leva de fotos: os cinco modelos são só delas, pra não embaralhar
       o que as outras torcidas já vestem */
    jovem_garra_tricolor: {modelo:'mastro', corte:'camiseta', par:['#D01C22', '#FFFFFF'], letra:'college', linhas:['JOVEM', 'GARRA TRICOLOR']},
    mofi:            {modelo:'correntes', corte:'camiseta', letra:'grafite', rosto:['mofi-3', 0.5, 0.2, 0.25]},
    esquadrao_vilanovense: {modelo:'louros', corte:'camiseta', letra:'fraktur', letraAno:'college', numero:'43'},
    forca_jovem_goias: {modelo:'uniao',  corte:'camiseta', claraNaFoto:true, letraAno:'college', chamada:'A UNIÃO FAZ A', linhas:['FORÇA', 'JOVEM']},
    ira_jovem_do_gama: {modelo:'arame',  corte:'regata',   gola:'careca', letra:'grafite', linhas:['IRA JOVEM', ''], alto:'G.R.C.S.T', frase:'O PÂNICO DE VOCÊS'},
    faccao_brasiliense: {modelo:'trilho', corte:'camiseta', tinta:'#FFFFFF', tintaSoNaFoto:true, escura:'#007A30', letra:'marcador', frase:'RESPEITO, HUMILDADE E DETERMINAÇÃO'},
    furia_icasiana:  {modelo:'patch',    corte:'camiseta', letra:'germanica', letraAno:'fraktur'},
    fanautico:       {modelo:'azulejo',  corte:'camiseta', letra:'college', frase:'ATITUDE E DISCIPLINA'},
    jovem_ponte:     {modelo:'beisebol', corte:'camiseta', letra:'grafite', letraAno:'college', linhas:['TORCIDA', 'JOVEM']},
    furia_independente_do_guarani: {modelo:'tribo', corte:'camiseta', letra:'marcador', linhas:['FÚRIA', 'INDEPENDENTE'], frase:'CAMPINAS TEM DONO'}
  };

  function hash(txt){
    let h = 2166136261; const s = String(txt);
    for(let i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return Math.abs(h | 0);
  }
  const luz = c => { const n = [1,3,5].map(i=>parseInt(String(c).slice(i,i+2),16)); return (n[0]*0.3 + n[1]*0.59 + n[2]*0.11)/255; };
  /* A TINTA ESCURA DA CASA (dono, 22/12/2026: "algumas calças estão saindo com
     o nome da torcida na cor preta igual a JGT", e depois o mesmo nas
     camisas): preto só em quem tem preto. Nas outras, a cor colorida que se
     lê no fundo; se nenhuma se lê, a `escura` do cadastro (a do escudo) ou a
     cor da casa escurecida. `casa` é a torcida que está sendo pintada. */
  let casa = {vivas:[], preto:true, escura:null};
  function aCasa(id, cores){
    const L = [cores.cor, cores.cor2, cores.cor3].filter(q => /^#[0-9a-f]{6}$/i.test(q || ''));
    casa = {preto: !L.length || L.some(q => luz(q) < 0.1 && !viva(q)), vivas: L.filter(viva), escura: (FIXOS[id] || {}).escura || null};
  }
  function viva(q){ const n = [1,3,5].map(i=>parseInt(q.slice(i,i+2),16)); return Math.max(...n)-Math.min(...n) > 60; }
  function tintaEscura(fundo){
    const ve = q => q && luz(fundo)-luz(q) > 0.28;
    if(casa.preto) return '#101010';
    return casa.vivas.find(ve) || [casa.escura, ...casa.vivas.map(q => maisClara(q, -0.5))].find(ve) || '#101010';
  }
  /* a cor que se lê em cima de `fundo`: a primeira com contraste */
  function legivel(fundo, ...cands){
    const l = luz(fundo);
    return cands.find(c => c && Math.abs(luz(c) - l) > 0.28) || (l > 0.5 ? tintaEscura(fundo) : '#FFFFFF');
  }

  /* as imagens chegam depois: o pedaço é pintado já, sem elas, e outra
     vez quando chegam */
  const imagens = new Map();
  let faltam = 0;
  /* a raiz do projeto, seja qual for a página (o jogo mora em cenario3d/) */
  const RAIZ = document.currentScript && document.currentScript.src ? new URL('../../', document.currentScript.src).href : '';
  function imagem(caminho, aoChegar, fonte){
    let r = imagens.get(caminho);
    if(!r){
      const im = new Image();
      r = {im, ok:false, espera:[]};
      imagens.set(caminho, r);
      const embutida = (window.__EMBUTIDOS && window.__EMBUTIDOS[caminho]) || null, doArquivo = fonte || RAIZ + caminho;
      faltam++;
      im.onload = ()=>{ faltam--; r.ok = true; const e = r.espera; r.espera = null; for(const f of new Set(e)) f(); };
      /* o arquivo primeiro (o embutido pode ser de antes do recorte do fundo) */
      im.onerror = ()=>{ if(embutida && im.src !== embutida){ im.src = embutida; return; } faltam--; r.espera = null; };
      /* (o link de teste do ramo busca a imagem em outro servidor: sem o pedido, ela não entra na textura 3D) */
      if(/^https?:/.test(doArquivo)) im.crossOrigin = 'anonymous';
      im.src = doArquivo;
    }
    if(r.ok) return r.im;
    if(r.espera && aoChegar) r.espera.push(aoChegar);
    return null;
  }

  /* A COLEÇÃO (dono, 22/12/2026: "cada torcida deve ter 4 modelos distintos: 1
     moletom, 1 camiseta, 2 camisas normais, fora a camisa do time"). Camiseta
     é a regata; camisa normal, a de manga curta. O modelo da foto fica no
     corte da foto; os outros saem do id, sem repetir. */
  const MOLETONS = ['comando', 'ninja', 'sede', 'faixa'];
  const MOLETOM_FIXO = {furia_independente:'comando', jovem_sport:'ninja', jovem_chape:'sede'};
  const DE_REGATA = ['faixas', 'arco', 'brasao', 'sigla', 'ano', 'numero', 'verticais', 'centro', 'marca', 'lema', 'trio', 'pichado', 'placa', 'listrada', 'camuflada', 'medalha', 'fachada', 'letreiro'];
  const DE_CAMISA = ['mascotes', 'arco', 'brasao', 'peito', 'sigla', 'cruz', 'raglan', 'verticais', 'tarja', 'emblema', 'fita', 'retro', 'polo', 'patrulha', 'bloco', 'camuflada', 'dupla', 'salpicada', 'coluna', 'fachada', 'pala', 'listrada', 'lema'];
  const PARTES = [['moletom', 0.16], ['regata', 0.30], ['camisa1', 0.30], ['camisa2', 0.24]];
  const colecoes = new Map();
  function colecaoDe(id){
    let q = colecoes.get(id); if(q) return q;
    const usados = new Set(), fixo = FIXOS[id];
    const tirar = (lista, sal) => { const L = lista.filter(m => !usados.has(m)), m = L[hash(id+'|'+sal) % L.length]; usados.add(m); return m; };
    q = {moletom:{corte:'moletom', modelo: MOLETOM_FIXO[id] || MOLETONS[hash(id+'|moletom') % MOLETONS.length]}};
    if(fixo) usados.add(fixo.modelo);
    q.regata  = {corte:'regata',   modelo: fixo && fixo.corte === 'regata' ? fixo.modelo : tirar(DE_REGATA, 'regata')};
    q.camisa1 = {corte:'camiseta', modelo: fixo && fixo.corte !== 'regata' ? fixo.modelo : tirar(DE_CAMISA, 'camisa1')};
    q.camisa2 = {corte:'camiseta', modelo: tirar(DE_CAMISA, 'camisa2')};
    colecoes.set(id, q); return q;
  }
  /* a peça de quem sorteou `v` (0 a 1) */
  function pecaDe(v){ for(const [n, k] of PARTES){ if(v < k) return n; v -= k; } return 'camisa1'; }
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
    c.translate(x, y);
    if(L.talho && letreiro(c, txt, dy*2, largMax)){ c.restore(); return; }
    c.scale(k, 1);
    if(L.talho){
      /* letra por letra: primeiro todos os contornos, depois a tinta */
      const W = [...txt].map(ch => c.measureText(ch).width);
      for(const passo of [0,1]){ let q = -w/2; [...txt].forEach((ch, i)=>{ c.save(); c.translate(q+W[i]/2, i%2 ? tam*0.05 : -tam*0.05); c.rotate(i%2 ? 0.07 : -0.06); talhar(c, L, tam, ch, i, dy, passo); c.restore(); q += W[i]; }); }
      c.restore(); return;
    }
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
    const pronta = F.talho && letreiroIm && LETREIRO[txt], hp = dy*2*1.34;
    if(pronta) pronta.x.forEach((q, i)=>{ L[i] = q[1]*hp/pronta.h; });
    const total = L.reduce((a,b)=>a+b, 0), k = Math.min(1, abre*r/total);
    for(const passo of contorno || F.talho ? [0,1] : [1]){
      let s = -total*k/2;
      [...txt].forEach((ch,i)=>{
        const a = (s + L[i]*k/2)/r; s += L[i]*k;
        c.save(); c.translate(x, y);
        if(embaixo){ c.rotate(-a); c.translate(0, r); } else { c.rotate(a); c.translate(0, -r); }
        c.scale(k, 1);
        if(pronta){ if(passo){ c.imageSmoothingQuality = 'high'; c.drawImage(letreiroIm, pronta.x[i][0], pronta.y, pronta.x[i][1], pronta.h, -L[i]/2, -hp/2, L[i], hp); } }
        else if(F.talho){ c.rotate(i%2 ? 0.07 : -0.06); talhar(c, F, tam, ch, i, dy, passo); }
        else if(passo) tinta(c, F, tam, cor, ch, dy);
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
  /* OS DESENHOS DE MASCOTE (dono, 22/12/2026: "quero adicionar mais elementos
     nos uniformes como foto dos mascotes, outras logos e desenhos pra dar
     mais profundidade"). A lista é dados/mascotes.js. Cada peça da coleção
     leva um desenho diferente, enquanto houver; sem desenho, vai o brasão. */
  function mascotesDe(id){ return (TO.dados && TO.dados.mascotes && TO.dados.mascotes[id]) || {costas:[]}; }
  function mascote(id, i, aoChegar){ const L = mascotesDe(id).costas; return L.length ? imagem(`img/mascotes/${id}-${L[i % L.length]}.webp`, aoChegar) : null; }
  /* adesivo: o desenho com um contorno da cor `cor`, pra não sumir no pano */
  const adesivos = new Map();
  function adesivo(im, cor){
    const k = im.src+'|'+cor; let t = adesivos.get(k); if(t) return t;
    const g = Math.max(3, Math.round(Math.max(im.width, im.height)*0.017)), sil = silhueta(im, cor);
    t = document.createElement('canvas'); t.width = im.width+g*2; t.height = im.height+g*2;
    const x = t.getContext('2d'); for(let a=0;a<16;a++) x.drawImage(sil, g+Math.cos(a*Math.PI/8)*g, g+Math.sin(a*Math.PI/8)*g);
    x.drawImage(im, g, g); adesivos.set(k, t); return t;
  }
  /* a marca d'água do mascote: uma cor só, clara no pano escuro e escura no
     claro, com os traços do desenho saindo na transparência */
  const aguas = new Map();
  function tomDe(im, claro){
    const k = im.src+'|'+claro; let t = aguas.get(k); if(t) return t;
    t = document.createElement('canvas'); t.width = im.width; t.height = im.height;
    const x = t.getContext('2d'); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, t.width, t.height), p = d.data, v = claro ? 255 : 16;
    for(let i=0;i<p.length;i+=4){ const L = (p[i]*0.3 + p[i+1]*0.59 + p[i+2]*0.11)/255; p[i+3] *= 0.3 + 0.7*(claro ? L : 1-L); p[i] = p[i+1] = p[i+2] = v; }
    x.putImageData(d, 0, 0); aguas.set(k, t); return t;
  }
  /* o desenho grande das costas: a sombra de outro desenho atrás, o mascote
     por cima e o brasão pequeno no canto. `lado` é o tamanho que o brasão teria */
  function destaque(c, o, y, lado){
    if(!o.masc) return figura(c, o.brasao, 0, y, lado);
    if(o.masc2){ c.save(); c.globalAlpha = luz(o.c1) < 0.12 ? 0.2 : 0.13; figura(c, silhueta(o.masc2, luz(o.c1) < 0.12 ? '#FFFFFF' : '#101010'), 0, Y(114), 40); c.restore(); }
    const im = adesivo(o.masc, luz(o.c1) > 0.5 ? '#141414' : '#FFFFFF'), alt = lado*1.2, k = Math.min(alt/im.height, (o.regata ? 25 : 30)/im.width);
    /* a cabeça fica onde começaria o brasão, pra não cobrir a frase em arco; sobra embaixo */
    c.drawImage(im, -im.width*k/2, y - lado*0.47 + Math.max(0, (alt - im.height*k)/2), im.width*k, im.height*k);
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

  /* TORCIDA DE LISTRAS (dono, 22/12/2026: "camisa da tuf sempre tem as duas
     listras igual o modelo importado"): com `listras` em FIXOS, toda peça leva
     as duas faixas da foto no mesmo lugar do peito, e nas mangas. O que muda
     de uma peça pra outra é o que vai em cima e embaixo delas. */
  function frenteListras(c, t, o, txt, agua){
    const {brasao, escudo, sigla} = o, time = String(o.clube).replace(/\/.*/, '').toUpperCase();
    agua(102.4, 17);
    faixasDoPeito(c, o, 118.5);
    if(o.regata){
      letra(c, time, 0, Y(123.2), 5, 22, txt);
      figura(c, escudo, -6.4, Y(129.6), 5.4); figura(c, brasao, 6.4, Y(129.6), 5.6);
    } else {
      letra(c, sigla, 0, Y(125), 8.4, 17, txt, '#FFFFFF', 1.4);
      figura(c, escudo, -11.4, Y(125), 5.4); figura(c, brasao, 11.4, Y(125), 5.6);
    }
  }
  /* as duas faixas na manga curta, com o escudo em cima */
  function mangaListras(c, o){
    const [a, b] = o.troca ? [o.c3, o.c2] : [o.c2, o.c3];
    for(const s of [-1,1]){ const x = s>0 ? 16.4 : -30; c.fillStyle = a; c.fillRect(x, Y(137), 13.6, 2.3); c.fillStyle = b; c.fillRect(x, Y(133.2), 13.6, 2.3); figura(c, o.escudo, s*21, Y(134), 5.6); }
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
  function camuflagem(c, c1, id, forca = 1){
    const claro = luz(c1) < 0.12, tons = [-0.62, 0.2, -0.38, -0.62].map(k => maisClara(c1, (claro ? Math.abs(k)*0.55 : k)*forca));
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
  /* a pala: o ombro e as mangas numa cor, em bico no meio do peito */
  function pala(c, cor, friso, y){
    for(const [k, g] of [[friso, 1], [cor, 0]]){
      c.fillStyle = k; c.beginPath(); c.moveTo(-30, -2); c.lineTo(30, -2); c.lineTo(30, Y(y+7)+g); c.lineTo(16.2, Y(y+7)+g);
      c.quadraticCurveTo(9, Y(y+3)+g, 0, Y(y)+g); c.quadraticCurveTo(-9, Y(y+3)+g, -16.2, Y(y+7)+g); c.lineTo(-30, Y(y+7)+g); c.closePath(); c.fill();
    }
    c.fillStyle = cor; for(const s of [-1,1]) c.fillRect(s>0 ? 16.2 : -30, -2, 13.8, Y(126)+2);
  }
  /* a bandeira do Pará, pequena, no peito */
  function bandeiraPara(c, x, y, w){
    const h = w*0.68; c.save(); c.translate(x-w/2, y-h/2); c.beginPath(); c.rect(0, 0, w, h); c.clip();
    c.fillStyle = '#D0202A'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#fff'; c.beginPath(); c.moveTo(0, 0); c.lineTo(w*0.2, 0); c.lineTo(w, h*0.72); c.lineTo(w, h); c.lineTo(w*0.8, h); c.lineTo(0, h*0.28); c.fill();
    estrela(c, w/2, h/2, h*0.17, '#1B3FA8'); c.restore();
  }
  /* A 7ª LEVA (dono, 22/12/2026): os traços da Jovem Garra, da Mofi, do
     Esquadrão do Vila, da Força Jovem do Goiás e da Ira do Gama */
  /* a faixa de cima a baixo, que entorta pra fora embaixo, com filete */
  function mastro(c, cor, filete, x){
    for(const [k, g] of [[filete, 0.6], [cor, 0]]){
      c.fillStyle = k; c.beginPath(); c.moveTo(x-2.9-g, -1); c.lineTo(x-2.9-g, Y(118)); c.quadraticCurveTo(x-2.6-g, Y(106), x-0.8-g, Y(92));
      c.lineTo(x+5+g, Y(92)); c.quadraticCurveTo(x+3+g, Y(106), x+2.9+g, Y(118)); c.lineTo(x+2.9+g, -1); c.closePath(); c.fill();
    }
  }
  /* a faixa que desce pelo ombro até o punho */
  function ombreira(c, cor, filete){
    for(const s of [-1,1]) for(const [k, g] of [[filete, 0.5], [cor, 0]]){ c.fillStyle = k; c.fillRect(s*22-3-g, -1, 6+g*2, Y(125)+1); }
  }
  /* a corrente da cintura, elo por elo, caída no meio */
  function corrente(c, y, cor, sombra){
    c.save(); c.lineCap = 'round';
    for(let k=-9;k<=9;k++){
      const x = k*2.1, h = y - 3*(1-Math.min(1, Math.abs(x)/18)**2), deitado = k%2 === 0;
      for(const [cr, w] of [[sombra, 1.3], [cor, 0.7]]){ c.strokeStyle = cr; c.lineWidth = w; c.beginPath(); if(deitado) c.ellipse(x, Y(h), 1.35, 0.85, -x*0.018, 0, 7); else { c.moveTo(x-0.9, Y(h)); c.lineTo(x+0.9, Y(h)); } c.stroke(); }
    }
    c.restore();
  }
  /* a lança prateada do ombro até a cintura */
  function lancas(c, claro, pano){
    for(const s of [-1,1]) for(const [cor, g] of [[claro, 0], [pano, 0.7], [maisClara(claro, -0.28), 1.3]]){
      c.fillStyle = cor; c.beginPath(); c.moveTo(s*(5.4+g), -1); c.lineTo(s*(14.6-g), -1); c.quadraticCurveTo(s*(13.6-g), Y(120), s*2.2, Y(98+g*3)); c.quadraticCurveTo(s*(6.6+g), Y(121), s*(5.4+g), -1); c.fill();
    }
  }
  function caveira(c, x, y, r, cor, pano){
    c.fillStyle = pano; c.beginPath(); c.arc(x, y, r*1.25, 0, 7); c.fill();
    c.fillStyle = cor; c.beginPath(); c.ellipse(x, y-r*0.2, r*0.86, r*0.8, 0, 0, 7); c.fill(); c.fillRect(x-r*0.5, y+r*0.3, r, r*0.75);
    c.fillStyle = pano; for(const s of [-1,1]){ c.beginPath(); c.ellipse(x+s*r*0.36, y-r*0.06, r*0.26, r*0.2, s*0.5, 0, 7); c.fill(); c.fillRect(x+s*r*0.18-r*0.04, y+r*0.62, r*0.08, r*0.5); }
    c.beginPath(); c.moveTo(x, y+r*0.16); c.lineTo(x-r*0.12, y+r*0.42); c.lineTo(x+r*0.12, y+r*0.42); c.fill();
  }
  /* os louros: dois ramos abertos em volta do número */
  function louros(c, x, y, r, cor){
    c.save(); c.translate(x, y); c.strokeStyle = c.fillStyle = cor; c.lineWidth = r*0.05;
    for(const s of [-1,1]){
      c.beginPath(); c.arc(0, 0, r, s>0 ? -0.55 : Math.PI-0.95, s>0 ? 0.95+0.5 : Math.PI+0.55, false); if(s>0) c.stroke();
      if(s<0){ c.beginPath(); c.arc(0, 0, r, Math.PI-1.45, Math.PI+0.55); c.stroke(); }
      for(let i=0;i<8;i++){
        const a = 1.4 - i*0.29, px = s*Math.cos(a)*r, py = Math.sin(a)*r;
        for(const q of [-1,1]){ c.save(); c.translate(px, py); c.rotate(Math.atan2(-Math.cos(a), s*-Math.sin(a)*-1) + q*0.62); c.beginPath(); c.ellipse(r*0.13, 0, r*0.17, r*0.065, 0, 0, 7); c.fill(); c.restore(); }
      }
    }
    c.restore();
  }
  function escudoLouros(c, x, y, r, num, txt, pano, baixo){
    louros(c, x, y, r, txt);
    letra(c, num, x, y, r*1.02, r*1.5, txt, txt, r*0.36); letra(c, num, x, y, r*1.02, r*1.5, txt, pano, r*0.2);
    for(let k=-1;k<=1;k++) estrela(c, x+k*r*0.42, y-r*(k ? 0.86 : 1.02), r*(k ? 0.16 : 0.2), txt);
    if(baixo) arco(c, baixo, x, y-r*0.1, r*1.42, r*0.24, 1.6, txt, null, true);
  }
  /* os três trilhos com fio escuro: deitados no peito ou em pé nas costas */
  function trilhos(c, cor, fio, y){
    for(let i=0;i<3;i++) for(const [k, g] of [[fio, 0.3], [cor, 0]]){ c.fillStyle = k; if(y) c.fillRect(-30, Y(y-i*2.7)-g, 60, 1.7+g*2); else c.fillRect(-4.4+i*3.3-g, -1, 2.2+g*2, 60); }
  }
  /* as pontas de espinho no ombro, uma fila que desce pela manga */
  function espinhos(c, cor){
    c.fillStyle = cor;
    for(const s of [-1,1]) for(let i=0;i<5;i++){
      const x = s*(13.4+i*3), y = Y(143.4-i*2.6); c.save(); c.translate(x, y); c.rotate(s*0.7);
      c.beginPath(); c.moveTo(-1.7, -1.5); c.lineTo(-0.5, -0.9); c.lineTo(0, -2.3); c.lineTo(0.6, -0.9); c.lineTo(1.8, -1.4); c.lineTo(1.1, 0.2); c.lineTo(1.9, 1.7); c.lineTo(0.3, 1); c.lineTo(-0.5, 2.4); c.lineTo(-0.9, 0.9); c.lineTo(-2, 0.9); c.lineTo(-1.1, -0.1); c.closePath(); c.fill(); c.restore();
    }
  }
  /* o escudo repetido no pano todo, tom sobre tom */
  function azulejo(c, im, c1, passo, lado, forca, ate = 60){
    for(let l=0;l<Math.ceil(56/passo);l++) for(let k=-6;k<=6;k++){ const x = k*passo+(l%2 ? passo/2 : 0); if(Math.abs(x) < ate) marcaDagua(c, im, c1, x, 1+l*passo*0.9, lado, forca); }
  }
  function bandeiraPE(c, x, y, w){
    const h = w*0.68; c.fillStyle = '#F4F4F4'; c.fillRect(x-w/2, y-h/2, w, h); c.fillStyle = '#1B3FA8'; c.fillRect(x-w/2, y-h/2, w, h*0.62);
    c.fillStyle = '#F7D117'; c.beginPath(); c.arc(x, y-h*0.05, h*0.16, 0, 7); c.fill(); c.fillStyle = '#D0202A'; c.fillRect(x-h*0.05, y+h*0.18, h*0.1, h*0.28);
  }
  /* o ombro e as mangas de outra cor, com o corte reto no peito */
  function beisebol(c, cor){
    c.fillStyle = cor; c.beginPath(); c.moveTo(-30, -2); c.lineTo(30, -2); c.lineTo(30, Y(122)); c.lineTo(15.6, Y(124)); c.quadraticCurveTo(13.6, Y(131.6), 9, Y(132.4)); c.lineTo(-9, Y(132.4)); c.quadraticCurveTo(-13.6, Y(131.6), -15.6, Y(124)); c.lineTo(-30, Y(122)); c.closePath(); c.fill();
    for(const s of [-1,1]) c.fillRect(s>0 ? 16.2 : -30, -2, 13.8, Y(126)+2);
  }

  /* a sigla na manga, na letra do ano: em grafite não se lê nesse tamanho */
  function naManga(c, txt, cor){ const L = letraNome; letraNome = letraAno; for(const s of [-1,1]) letra(c, txt, s*20.6, Y(133), 4.4, 8, cor); letraNome = L; }
  /* o arame farpado por trás do nome */
  function arame(c, y, cor){
    c.save(); c.strokeStyle = cor; c.lineWidth = 0.32;
    for(const [h, amp, f] of [[y+5, 1.3, 0], [y+1.4, 1.8, 1.2], [y-3.4, 1.4, 2.6]]){
      c.beginPath(); for(let x=-18;x<=18;x+=1) c.lineTo(x, Y(h+Math.sin(x*0.3+f)*amp)); c.stroke();
      for(let x=-15;x<=15;x+=5){ const v = Y(h+Math.sin(x*0.3+f)*amp); c.beginPath(); c.moveTo(x-0.9, v-1.1); c.lineTo(x+0.9, v+1.1); c.moveTo(x+0.9, v-1.1); c.lineTo(x-0.9, v+1.1); c.stroke(); }
    }
    c.restore();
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
  /* a marca d'água do mascote no pano `pano`; sem mascote, a do brasão */
  function molhar(c, o, pano, x, y, lado, forca){
    if(!o.agua) return marcaDagua(c, o.brasao, pano, x, y, lado, forca/1.5);
    c.save(); c.globalAlpha = forca; figura(c, tomDe(o.agua, luz(pano) < 0.24), x, y, lado); c.restore();
  }
  const par = o => o.par || [legivel(o.c1, o.c2, o.c3), o.c3 !== o.c2 && Math.abs(luz(o.c3)-luz(o.c1)) > 0.1 ? o.c3 : o.c2];
  const maisClara = (cor, k) => { const n = [1,3,5].map(i=>parseInt(cor.slice(i,i+2),16)); return '#'+n.map(v=>Math.round(k>0 ? v+(255-v)*k : v*(1+k)).toString(16).padStart(2,'0')).join(''); };

  /* ---------- a frente ---------- */
  function frente(c, t, o){
    const {c1, c2, c3, nome, ano, brasao, escudo, modelo, sigla, frase} = o;
    const txt = o.tinta || legivel(c1, c2, c3), borda = [c3, c2, '#FFFFFF', '#101010'].find(x => x && Math.abs(luz(x)-luz(txt)) > 0.28);
    const contorno = txt === c1 ? null : borda;
    const [n1, n2] = linhasDoNome(nome);
    /* o mascote em marca d'água também na frente (dono, 22/12/2026: "pode
       virar marca d'água na frente também"), fraco, por trás do nome e do
       escudo; nos modelos sem espaço livre (centro, listrada, mascotes) não */
    const agua = (y, lado, forca, x) => { if(o.agua) molhar(c, o, c1, x || 0, Y(y), lado, (forca || 0.2)*1.5); };
    if(o.listras && modelo !== 'peito') return frenteListras(c, t, o, txt, agua);
    if(modelo === 'faixas'){
      molhar(c, o, c1, 6.5, Y(103), 19, 0.3);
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
      agua(107, 30, 0.16);
      arco(c, n1, 0, Y(103.5), 23.2, n2 ? 5 : 6, 1.02, txt, contorno);
      figura(c, brasao, 0, Y(114.4), 17);
      if(n2) letra(c, n2, 0, Y(103.6), 5, 21, txt, contorno);
      figura(c, escudo, 0, Y(n2 ? 98 : 102), 5.5);
    } else if(modelo === 'peito'){
      /* o vivo da gola até a axila, o ano e o brasão no alto, as duas
         faixas embaixo com filete */
      vivo(c, txt); agua(102.4, 17);
      faixasDoPeito(c, o, 118.5);
      letra(c, String(ano).slice(-2), -7.4, Y(127.2), 5.6, 7, c2, null);
      figura(c, brasao, 7.4, Y(127), 7.2);
    } else if(modelo === 'sigla'){
      if(o.agua) agua(105.4, 23, 0.24);
      else if(escudo){ c.save(); c.globalAlpha = 0.45; figura(c, chapado(escudo, txt), -10, Y(103), 24); c.restore(); }
      /* as pinceladas por trás da sigla */
      c.fillStyle = txt;
      for(let i=0;i<14;i++){ const q = hash(t.id+'|p'+i), s = i%2 ? 1 : -1; c.fillRect(s>0 ? 6 : -6-5-q%4, Y(127.5)+(i>>1)*1.25, 5+q%4, 0.35+(q%5)*0.09); }
      letra(c, sigla, 0, Y(124.4), 9, 21, txt, c1, 2.6);
      letra(c, sigla, 0, Y(124.4), 9, 21, txt === '#FFFFFF' ? '#C9CDD2' : c2, txt, 1);
      letra(c, frase || String(nome).toUpperCase(), 0, Y(117.6), 2.3, 19, txt);
    } else if(modelo === 'cruz'){
      cruz(c, txt, borda2(c1, txt), 126.5);
      figura(c, brasao, 0, Y(126.5), 9.6);
      if(o.agua) agua(105, 22);
      else if(brasao) for(let l=0;l<3;l++) for(let k=-3;k<=3;k++) if(k){ c.save(); c.globalAlpha = 0.28; figura(c, chapado(brasao, luz(c1) > 0.5 ? '#303030' : '#101010'), k*4.4+(l%2?1.2:-0.6), Y(106.5-l*4), 3.2); c.restore(); }
      for(const s of [-1,1]) figura(c, escudo, s*21.2, Y(131), 6.4);
    } else if(modelo === 'ano'){
      laterais(c, c2, o.friso || (c3 !== c2 ? c3 : c1));
      molhar(c, o, c1, 0, Y(107), 23, 0.3);
      const a = String(ano);
      letra(c, a.slice(0,2), -8, Y(123.6), 7, 6.4, txt, borda, 0.9);
      letra(c, a.slice(2), 8, Y(123.6), 7, 6.4, txt, borda, 0.9);
      figura(c, brasao, 0, Y(123.8), 9.8);
    } else if(modelo === 'numero'){
      c.fillStyle = maisClara(c1, luz(c1) > 0.5 ? -0.16 : 0.2);
      for(let k=-6;k<=6;k++) c.fillRect(k*2.6-0.15, -1, 0.3, 60);
      agua(108, 30, 0.16);
      laterais(c, txt, null);
      figura(c, brasao, -3.4, Y(127.6), 6.6); figura(c, escudo, 3.6, Y(127.6), 6.2);
      letra(c, String(ano).slice(-2), 0, Y(114.4), 15, 21, txt, maisClara(c1, luz(c1) > 0.5 ? -0.3 : 0.4), 2.2);
    } else if(modelo === 'raglan'){
      molhar(c, o, c1, 0, Y(110), 28, 0.3);
      raglan(c, c2, c3 !== c2 ? c3 : txt);
      figura(c, brasao, -6.6, Y(126), 6.8); figura(c, escudo, 6.6, Y(126), 6.8);
      for(let k=-1;k<=1;k++) estrela(c, 6.6+k*2, Y(130.6), 0.75, '#E8C020');
    } else if(modelo === 'verticais'){
      molhar(c, o, c1, 4, Y(109), 20, 0.27);
      const [a, b] = par(o); verticais(c, a, b, -11.6, 2.9, 106);
      figura(c, brasao, -8.4, Y(125), 7);
      letra(c, String(ano).slice(-2), 0.6, Y(125), 5.6, 6, txt, borda, 0.7);
      figura(c, escudo, 8.2, Y(125), 6.8);
    } else if(modelo === 'centro'){
      if(brasao) for(let l=0;l<8;l++) for(let k=-4;k<=4;k++) marcaDagua(c, brasao, c1, k*4.6+(l%2?2.3:0), Y(140-l*5), 4, 0.13);
      const [a, b] = par(o);
      c.fillStyle = a; c.fillRect(-4.6, -1, 4.6, 60); c.fillStyle = b; c.fillRect(0, -1, 4.6, 60);
      figura(c, brasao, 0, Y(125.4), 9.6);
      const cor = Math.abs(luz(a)-luz(c1)) > 0.2 ? c1 : '#FFFFFF';   // o nome na cor do pano só quando se lê
      letra(c, n1, 0, Y(115.6), 5.4, 24, cor, a, 1.5);
      if(n2) letra(c, n2, 0, Y(110), 5.4, 24, cor, a, 1.5);
    } else if(modelo === 'marca'){
      molhar(c, o, c1, 0, Y(108), 25, 0.36);
      figura(c, brasao, -7, Y(126.4), 7); figura(c, escudo, 7, Y(126.4), 7);
    } else if(modelo === 'tarja'){
      molhar(c, o, c1, 0, Y(105.5), 19, 0.45);
      c.fillStyle = txt; c.beginPath(); c.moveTo(-18, Y(129.6)); c.quadraticCurveTo(0, Y(126.6), 18, Y(129.6)); c.lineTo(18, Y(121.4)); c.quadraticCurveTo(0, Y(124.4)+6, -18, Y(121.4)); c.fill();
      c.fillStyle = '#B9BDC4';
      for(let i=0;i<16;i++){ const q = hash(t.id+'|t'+i); const x = -16+(i*2.15), y = Y(127)+(q%4); c.beginPath(); c.ellipse(x, y, 1.6+(q>>3)%3*0.4, 0.7+(q>>5)%3*0.2, (q%7)*0.4, 0, 7); c.fill(); }
      c.fillStyle = txt === '#FFFFFF' ? c1 : c2; c.fillRect(-18, Y(130.2), 36, 0.35);
      figura(c, brasao, 0, Y(124.6), 11.4);
      figura(c, escudo, 10, Y(125.2), 5.6); letra(c, sigla, -10, Y(125.2), 3.4, 7, legivel(txt, c1), txt, 0.8);
      for(const s of [-1,1]){ c.fillStyle = txt; c.fillRect(s>0 ? 13.2 : -13.8, Y(121), 0.6, 30); }
    } else if(modelo === 'emblema'){
      const om = o.ombro || c2;
      molhar(c, o, c1, 7, Y(102.5), 11, 0.24);
      raglan(c, om, c2);
      figura(c, escudo, -6.6, Y(121), 7); figura(c, brasao, 6.6, Y(121), 7.4);
      letra(c, String(ano).slice(-2), 0, Y(121), 7.4, 7, om, c1, 1.6);
      for(const s of [-1,1]){ c.strokeStyle = om; c.lineWidth = 0.6; c.beginPath(); c.moveTo(s*14, Y(112)); c.lineTo(s*10, Y(93)); c.stroke(); c.strokeStyle = c2; c.beginPath(); c.moveTo(s*14.4, Y(108)); c.lineTo(s*11.4, Y(93)); c.stroke(); }
    } else if(modelo === 'fita'){
      const s2 = String(ano).slice(-2), cor = legivel(txt, c1);
      molhar(c, o, c1, 0, Y(108.5), 24, 0.45);
      fita(c, txt, borda2(c1, txt), 127.4, 6);
      figura(c, brasao, -9.6, Y(124.4), 5.4); letra(c, String(ano), 0, Y(124.4), 4.8, 11, cor); figura(c, escudo, 9.6, Y(124.4), 5.4);
      for(const s of [-1,1]) letra(c, s2, s*20.6, Y(131), 4.8, 6, cor);
    } else if(modelo === 'lema'){
      const tom = o.ombro || txt, b = c3 !== c1 && Math.abs(luz(c3)-luz(tom)) > 0.08 ? c3 : borda === '#101010' ? tintaEscura(c1) : borda;
      molhar(c, o, c1, 0, Y(104), 21, 0.30);
      if(n2){ letraCheia(c, n1, 0, Y(125), 4.2, 15, tom, c1, b); letraCheia(c, n2, 0, Y(119.8), 4.2, 15, tom, c1, b); }
      else letraCheia(c, n1, 0, Y(122.4), 6.8, 15, tom, c1, b);
      figura(c, escudo, -11.2, Y(122.4), 6); figura(c, brasao, 11.2, Y(122.4), 6.6);
      letra(c, typeof o.lema === 'string' ? o.lema : `DESDE ${ano}`, 0, Y(116.2), 2.8, 18, b, c1, 0.7);
    } else if(modelo === 'trio'){
      const [a, b] = par(o); agua(103.4, 20);
      c.fillStyle = b; c.fillRect(-30, Y(123.6), 60, 8.2); c.fillStyle = a; c.fillRect(-30, Y(122.2), 60, 5.4);
      for(const x of [-9.4, 0, 9.4]){
        c.fillStyle = c1; c.beginPath(); c.arc(x, Y(119.5), x ? 4.5 : 5, 0, 7); c.fill();
        figura(c, x ? brasao : escudo, x, Y(119.5), x ? 8.4 : 8);
      }
    } else if(modelo === 'retro'){
      const [a, b] = par(o), cinza = luz(c1) > 0.5 ? '#8A8D92' : '#C9CDD2'; agua(108, 28, 0.16);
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
      const [a, b] = o.linhas || [n1, n2]; agua(106, 24);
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
      agua(100.6, 15);
      if(l2) letraCheia(c, l2, 0, Y(122), 4.2, 15, b, c1, a);
      figura(c, escudo, 0, Y(113.8), 9);
    } else if(modelo === 'bloco'){
      const [l1, l2] = o.linhas || [n1, n2]; agua(104, 20);
      arco(c, l1, 0, Y(100), 26.8, 6, 0.72, txt, maisClara(c1, luz(c1) > 0.5 ? -0.3 : 0.2));
      letra(c, String(ano).slice(-2), 0, Y(120.6), 5.8, 7, txt, maisClara(c1, luz(c1) > 0.5 ? -0.3 : 0.2), 1.2);
      figura(c, escudo, -6.6, Y(120.6), 5.6); figura(c, brasao, 6.6, Y(120.6), 6);
      if(l2) letra(c, l2, 0, Y(115.6), 2.6, 12, txt);
    } else if(modelo === 'pichado'){
      agua(108, 30, 0.16);
      figura(c, brasao, -7, Y(125.8), 6.8); figura(c, escudo, 7, Y(125.8), 6.6);
      const s2 = String(ano).slice(-2);
      letra(c, s2, 0, Y(113.6), 15, 20, txt);
      escorrido(c, s2, 0, Y(113.6), 15, 20, txt, t.id);
      figura(c, escudo, 9, Y(99), 3.4);
    } else if(modelo === 'placa'){
      const claro = maisClara(txt, 0.55);
      agua(108, 30, 0.14);
      lateraisEscritas(c, txt, luz(txt) > 0.5 ? tintaEscura(txt) : '#FFFFFF', sigla);
      figura(c, brasao, -6.6, Y(125.4), 7); figura(c, escudo, 6.6, Y(125.4), 6.8);
      c.fillStyle = claro; for(const h of [118.6, 115.4, 112.2]) c.fillRect(-12.4, Y(h), 24.8, 1.6);
      letra(c, String(ano), 0, Y(115), 9.4, 20, txt, c1, 2.2); letra(c, String(ano), 0, Y(115), 9.4, 20, txt, claro, 0.7);
      letra(c, frase || String(nome).toUpperCase(), 0, Y(107.4), 2.7, 19, txt);
    } else if(modelo === 'listrada'){
      listrada(c, par(o)[0] === txt ? c2 : par(o)[0]);
      figura(c, brasao, -7, Y(123.6), 8.4); figura(c, o.escudoLiso && escudo ? silhueta(escudo, txt) : escudo, 7, Y(123.6), 7.6);
    } else if(modelo === 'camuflada'){
      camuflagem(c, c1, t.id); agua(105.6, 22, 0.3);
      const [l1, l2] = o.linhas || [n1, n2], txt = luz(c1) < 0.74 ? '#FFFFFF' : tintaEscura(c1);
      arco(c, l1, 0, Y(92), 33.4, 6.4, o.regata ? 0.6 : 0.72, txt, maisClara(c1, luz(c1) > 0.5 ? -0.75 : -0.7));
      letra(c, l2 || `desde ${ano}`, 0, Y(119.6), l2 ? 4.6 : 3, l2 ? 20 : 13, txt, maisClara(c1, -0.7), 0.7);
    } else if(modelo === 'dupla'){
      const [a, b] = par(o); agua(105, 22);
      arco(c, n1, -7.2, Y(116), 13.4, 3.5, 0.74, a, null);
      letra(c, n2 || String(ano), -7.2, Y(126.4), 1.9, 9.6, b); figura(c, brasao, -7.2, Y(121.4), 7);
      figura(c, escudo, 7.2, Y(124.4), 7.6);
      for(const s of [-1,1]) figura(c, brasao, s*21, Y(131.6), 5.4);
    } else if(modelo === 'salpicada'){
      /* o escudo do clube espalhado só no alto, um maior no meio; o resto é liso */
      if(escudo) espalhado(c, escudo, 127);
      c.fillStyle = c1; c.beginPath(); c.arc(0, Y(126), 5.2, 0, 7); c.fill();
      figura(c, escudo, 0, Y(126), 9); agua(107, 24);
      for(const s of [-1,1]){ c.fillStyle = c1; c.beginPath(); c.arc(s*21, Y(131.4), 4, 0, 7); c.fill(); figura(c, brasao, s*21, Y(131.4), 7); }
    } else if(modelo === 'medalha'){
      if(brasao) for(let l=0;l<9;l++) for(let k=-3;k<=3;k++) marcaDagua(c, brasao, c1, k*6.4+(l%2?3.2:0), Y(138-l*5.4), 4.4, 0.1);
      if(o.agua){ c.fillStyle = c1; c.fillRect(-11, Y(115), 22, 22); agua(104.6, 19); }
      laterais(c, txt, null);
      figura(c, brasao, 0, Y(121.6), 12.4);
    } else if(modelo === 'coluna'){
      const [a, b] = par(o), l1 = (o.linhas || [String(nome).toUpperCase()])[0];
      agua(111.4, 18, 0.2, -6.4);
      c.fillStyle = a; c.fillRect(3.6, -1, 3.8, 60); c.fillStyle = b; c.fillRect(7.4, -1, 5.8, 60);
      c.save(); c.translate(10.3, Y(113.4)); c.rotate(Math.PI/2); letra(c, l1, 0, 0, 4.6, 31, legivel(b, txt, c1)); c.restore();
      figura(c, escudo, -6.6, Y(125), 8); figura(c, brasao, -6.6, Y(100), 6);
    } else if(modelo === 'fachada'){
      const [l1, l2] = o.linhas || [n1, n2], fora = c3 !== txt && c3 !== c1 ? c3 : maisClara(txt, luz(txt) > 0.5 ? -0.55 : -0.5);
      agua(106, 28, 0.15);
      arco(c, 'TORCIDA ORGANIZADA', 0, Y(92), 34.4, 1.7, 0.42, txt);
      arco(c, l1, 0, Y(92), 29.8, 6.2, 0.86, txt, null);
      if(l2) letra(c, l2, 0, Y(116.6), 4, 20, txt, null);
      const y = l2 ? 110 : 114.4;
      figura(c, brasao, -4.4, Y(y), 7.6); figura(c, escudo, 4.4, Y(y), 7.4);
      for(const s of [-1,1]){ c.fillStyle = txt; c.beginPath(); c.moveTo(s*18, Y(112)); c.quadraticCurveTo(s*13, Y(103), s*11.4, Y(93)); c.lineTo(s*18, Y(93)); c.fill(); }
    } else if(modelo === 'letreiro'){
      const time = String(o.clube).replace(/\/.*/, '').toUpperCase(), [s1, s2] = Array.isArray(o.lema) ? o.lema : [String(nome).toUpperCase(), `DESDE ${ano}`];
      const sombra = maisClara(c1, luz(c1) > 0.5 ? -0.35 : 0.42);
      agua(106, 28, 0.16);
      if(o.bandeira) bandeiraPara(c, -7.6, Y(126.6), 4.2); else figura(c, escudo, -7.4, Y(126.4), 5.6);
      figura(c, brasao, 7.4, Y(126.4), 7);
      letra(c, s1, 0, Y(121.4), 2.4, 14, txt, sombra, 0.8);
      letra(c, time, 0, Y(116.6), 7.4, 23, txt, sombra, 2); letra(c, time, 0, Y(116.6), 7.4, 23, txt, c1, 0.7);
      letra(c, s2, 0, Y(111.4), 2.4, 20, txt, sombra, 0.8);
      figura(c, escudo, 9, Y(99.6), 6);
    } else if(modelo === 'trilho'){
      agua(106, 24, 0.17);
      trilhos(c, txt, '#1A1A1A', 128.4);
      for(const s of [-1,1]){ c.fillStyle = c1; c.fillRect(s>0 ? 16.2 : -30, Y(136), 13.8, 14); figura(c, s>0 ? escudo : brasao, s*21, Y(132), 7); }
      figura(c, brasao, -7, Y(124.8), 8.4); figura(c, escudo, 7, Y(124.8), 8);
    } else if(modelo === 'patch'){
      molhar(c, o, c1, 0, Y(108), 31, 0.34); espinhos(c, txt);
      c.fillStyle = txt; c.beginPath(); c.arc(0, Y(126.4), 3.4, 0, 7); c.fill();
      c.strokeStyle = maisClara(txt, -0.4); c.lineWidth = 0.4; c.beginPath(); c.arc(0, Y(126.4), 2.8, 0, 7); c.stroke();
      letra(c, String(nome)[0].toUpperCase(), 0, Y(126.4), 3.6, 4, maisClara(txt, 0.75));
    } else if(modelo === 'azulejo'){
      azulejo(c, escudo, c1, 6.4, 5.2, 0.3);
      figura(c, brasao, 0, Y(125.6), 8.2);
      letra(c, nome.toUpperCase(), 0, Y(115.6), 6.4, 29, c1, txt, 2.2);
    } else if(modelo === 'beisebol'){
      const om = c2 !== c1 ? c2 : '#101010', cl = legivel(om, c1);
      if(o.agua) agua(110, 32, 0.24); else marcaDagua(c, brasao, c1, 0, Y(110), 27, 0.24);
      beisebol(c, om);
      figura(c, escudo, -7, Y(125.4), 7); letra(c, String(ano).slice(-2), 7, Y(125), 5.4, 7, om, c1, 1.2); letra(c, sigla, 7, Y(129.4), 2.4, 7, om);
      naManga(c, sigla, cl);
    } else if(modelo === 'tribo'){
      azulejo(c, o.agua ? tomDe(o.agua, false) : brasao, c1, 6.2, 5, 0.13);
      figura(c, brasao, 0, Y(125.6), 8.6);
      for(const s of [-1,1]){ letra(c, String(ano).slice(-2), s*20.8, Y(133), 5.6, 7, txt, maisClara(txt, -0.5), 0.8); letra(c, sigla, s*20.8, Y(129.2), 2, 7, txt); }
    } else if(modelo === 'mastro'){
      const [a, b] = par(o), fil = [b, '#FFFFFF', '#101010'].find(q => Math.abs(luz(q)-luz(a)) > 0.2 && Math.abs(luz(q)-luz(c1)) > 0.2) || '#FFFFFF';
      agua(107, 25, 0.24, -5);
      vivo(c, fil); ombreira(c, a, fil); mastro(c, a, fil, 7.4);
      figura(c, brasao, -7, Y(126), 7); figura(c, escudo, 7.4, Y(127.4), 6.4);
      [...(o.linhas || [n1])[0]].forEach((ch, i, L)=>{ const p = Math.min(4.8, 23/L.length); letra(c, ch, 7.3+i*0.24, Y(121-i*p), p*0.92, 5, fil, legivel(fil, c1), 0.7); });
    } else if(modelo === 'correntes'){
      const claro = [c2, c3, '#D8DCE2'].find(q => Math.abs(luz(q)-luz(c1)) > 0.4) || '#D8DCE2', prata = luz(claro) > 0.9 ? '#D3D7DC' : claro;
      agua(110, 20, 0.2);
      lancas(c, prata, c1); corrente(c, 103, prata, c1); caveira(c, 0, Y(99.6), 2.9, prata, c1);
      letra(c, nome.toUpperCase(), 0, Y(123.6), 8, 22, prata, c1, 2.6); letra(c, nome.toUpperCase(), 0, Y(123.6), 8, 22, '#FFFFFF', o.c3 !== c2 ? c3 : c1, 0.8);
      for(const s of [-1,1]) figura(c, s>0 ? escudo : brasao, s*21, Y(131.6), 6.4);
    } else if(modelo === 'louros'){
      agua(106, 23, 0.17);
      escudoLouros(c, -7, Y(123.4), 4.1, o.numero || String(ano).slice(-2), txt, c1); figura(c, escudo, 7, Y(123), 7);
      for(let k=-1;k<=1;k++) estrela(c, 7+k*2, Y(128.2+(k ? 0 : 0.5)), 0.85, txt);
      c.fillStyle = maisClara(c1, luz(c1) > 0.5 ? -0.14 : 0.2); c.fillRect(-1.5, Y(140), 3, 13);
      c.fillStyle = txt; for(const h of [134.4, 130.2]){ c.beginPath(); c.arc(0, Y(h), 0.45, 0, 7); c.fill(); }
      for(const s of [-1,1]) louros(c, s*21, Y(133), 3, txt);
    } else if(modelo === 'uniao'){
      const [l1, l2] = o.linhas || [n1, n2];
      camuflagem(c, luz(c1) > 0.5 ? maisClara(c1, -0.04) : c1, t.id, 0.34); laterais(c, txt, null); agua(105, 23, 0.18);
      figura(c, escudo, 7, Y(122.6), 6.2); arco(c, l1, 7, Y(122.6), 4.9, 2.3, 2.2, txt); arco(c, l2, 7, Y(122.6), 4.9, 2.3, 2.2, txt, null, true);
      figura(c, brasao, -7, Y(122.6), 7.4);
    } else if(modelo === 'arame'){
      camuflagem(c, c1, t.id); agua(103, 21, 0.24);
      const tx = luz(c1) < 0.74 ? '#FFFFFF' : tintaEscura(c1), fora = maisClara(c1, -0.75), l = (o.linhas || [nome.toUpperCase()])[0];
      arame(c, 118, maisClara(tx, tx === '#FFFFFF' ? -0.18 : 0.2));
      figura(c, brasao, -3.6, Y(125.8), 7); figura(c, escudo, 3.8, Y(125.6), 6.2);
      letra(c, l, 0, Y(118.4), 7.4, 23.5, tx, fora, 2.4);
    } else if(modelo === 'pala'){
      const claro = c2 !== c1 ? c2 : txt;
      c.fillStyle = claro; c.fillRect(-30, -2, 60, 62);
      molhar(c, o, claro, 0, Y(105.6), 20, 0.30);
      pala(c, c1, o.friso || (c3 !== claro ? c3 : borda2(c1, claro)), 114.8);
      figura(c, brasao, 0, Y(123.2), 11.4);
      for(const s of [-1,1]) letra(c, sigla, s*20.8, Y(132), 3.4, 7.4, txt);
    } else {
      agua(106, 30, 0.15);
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
    if(modelo === 'salpicada'){
      destaque(c, o, Y(118.4), 23);
      letra(c, String(nome).toUpperCase(), 0, Y(102.6), 5.6, 25, txt);
      for(const s of [-1,1]) figura(c, brasao, s*21, Y(131.4), 7);
      return;
    }
    if(modelo === 'medalha'){
      const [l1, l2] = o.linhas || linhasDoNome(nome);
      laterais(c, txt, null);
      arco(c, l1, 0, Y(114.6), 13.4, 4, 1.5, txt); destaque(c, o, Y(116.6), 17);
      letra(c, l2 || sigla, 0, Y(104.4), 4.4, 21, txt); letra(c, frase || `DESDE ${o.ano}`, 0, Y(100.2), 2.2, 16, txt);
      return;
    }
    if(modelo === 'coluna'){
      const [a, b] = par(o), l = (o.linhas || [])[1] || String(nome).toUpperCase();
      c.fillStyle = a; c.fillRect(-16.2, Y(127), 32.4, 4.6); c.fillStyle = b; c.fillRect(-16.2, Y(122.4), 32.4, 5.6);
      destaque(c, o, Y(118.6), 21); letra(c, l, 0, Y(103.4), 6.4, 24, txt, b === c1 ? a : b, 1.6);
      return;
    }
    if(modelo === 'fachada'){
      const [l1, l2] = o.linhas || linhasDoNome(nome);
      arco(c, l1, 0, Y(94), 35.4, 5.6, o.regata ? 0.48 : 0.66, txt, null);
      destaque(c, o, Y(114.8), 21.5);
      letra(c, l2 || `DESDE ${o.ano}`, 0, Y(100.4), 3.8, 20, txt, null);
      for(const s of [-1,1]){ c.fillStyle = txt; c.beginPath(); c.moveTo(s*18, Y(112)); c.quadraticCurveTo(s*14.5, Y(103), s*13, Y(93)); c.lineTo(s*18, Y(93)); c.fill(); }
      return;
    }
    if(modelo === 'letreiro'){
      const [f1, f2] = o.fitas || [String(nome).toUpperCase(), String(clube).replace(/\/.*/, '').toUpperCase()];
      const pano = maisClara(txt, luz(txt) > 0.5 ? -0.12 : 0.2);
      if(o.masc) destaque(c, o, Y(115), 18); else figura(c, escudo, 0, Y(115), 16);
      pergaminho(c, f1, Y(126.6), 19, 4.2, 0.9, pano, c1); pergaminho(c, f2, Y(103.4), 22, 4.2, -0.9, pano, c1);
      return;
    }
    if(modelo === 'trilho'){
      trilhos(c, txt, '#1A1A1A');
      for(const s of [-1,1]) figura(c, s>0 ? brasao : escudo, s*21, Y(132), 7);
      bandeiraBrasil(c, 0, Y(136.6), 4.4);
      if(o.masc) destaque(c, o, Y(117.4), 24); else figura(c, brasao, 0, Y(118), 28);
      letra(c, frase || String(nome).toUpperCase(), 0, Y(101.4), 2.9, 23.5, txt, '#1A1A1A', 0.9);
      return;
    }
    if(modelo === 'patch'){
      /* o medalhão tomando as costas: o nome em arco e o mascote dentro */
      const claro = legivel(txt, '#FFFFFF', c1);
      espinhos(c, txt);
      for(const [q, R] of [[txt, 15.6], [claro, 15], [txt, 14.5]]){ c.fillStyle = q; c.beginPath(); c.arc(0, Y(116.4), R, 0, 7); c.fill(); }
      arco(c, String(nome).toUpperCase(), 0, Y(116.4), 11.8, 4.2, 2.5, claro, maisClara(txt, -0.55));
      if(o.masc){ const im = adesivo(o.masc, claro), k = Math.min(19/im.height, 24/im.width); c.drawImage(im, -im.width*k/2, Y(124.6), im.width*k, im.height*k); } else figura(c, escudo, 0, Y(115), 14);
      for(const s of [-1,1]) estrela(c, s*11.8, Y(110.4), 1.2, '#F0B020');
      letra(c, `DESDE ${o.ano}`, 0, Y(104.6), 3.6, 17, claro, maisClara(txt, -0.55), 1.1);
      return;
    }
    if(modelo === 'azulejo'){
      const [f1, f2] = linhasDoNome(frase || nome);
      azulejo(c, escudo, c1, 6.4, 5.2, 0.3);
      c.fillStyle = txt; c.fillRect(-6.4, -1, 12.8, 60);
      bandeiraBrasil(c, -3.6, Y(137), 3.4); bandeiraPE(c, 3.6, Y(137), 3.4); figura(c, escudo, 0, Y(137), 3.4);
      if(o.masc) destaque(c, o, Y(119.6), 23); else figura(c, brasao, 0, Y(119.6), 28);
      letra(c, f1, 0, Y(103), 4, 25, c1, txt, 1.8); letra(c, f2, 0, Y(98.6), 4, 25, c1, txt, 1.8);
      return;
    }
    if(modelo === 'beisebol'){
      const om = c2 !== c1 ? c2 : '#101010', [l1, l2] = o.linhas || linhasDoNome(nome);
      beisebol(c, om);
      naManga(c, sigla, legivel(om, c1));
      letra(c, l1, 0, Y(129), 4.6, 18, om, c1, 1.6); letra(c, l2, 0, Y(123.6), 6.4, 22, om, c1, 1.8);
      destaque(c, o, Y(111), 18); figura(c, escudo, -11, Y(105), 5); letra(c, String(o.ano), 11, Y(105), 3.2, 6.4, om);
      return;
    }
    if(modelo === 'tribo'){
      const [l1, l2] = o.linhas || linhasDoNome(nome), [f1, f2] = linhasDoNome(frase || `DESDE ${o.ano}`), fora = maisClara(txt, -0.55);
      letra(c, `DESDE ${o.ano}`, 0, Y(135.4), 2, 10, fora);
      arco(c, `${l1} ${l2}`, 0, Y(108), 23.4, 4.4, 1.16, txt, null);
      destaque(c, o, Y(117), 20.5);
      letra(c, f1, 0, Y(103.6), 4.2, 22, txt, c1, 1); letra(c, f2, 0, Y(99), 4.2, 22, txt, c1, 1);
      for(const s of [-1,1]) letra(c, String(o.ano).slice(-2), s*20.8, Y(132), 5.6, 7, txt, fora, 0.8);
      return;
    }
    if(modelo === 'mastro'){
      const [a, b] = par(o), fil = [b, '#FFFFFF', '#101010'].find(q => Math.abs(luz(q)-luz(a)) > 0.2 && Math.abs(luz(q)-luz(c1)) > 0.2) || '#FFFFFF', [l1, l2] = o.linhas || linhasDoNome(nome);
      vivo(c, fil); ombreira(c, a, fil);
      arco(c, l1, 0, Y(98), 32, 6.4, 0.62, fil, a); destaque(c, o, Y(115), 20.5);
      c.fillStyle = fil; c.fillRect(-13.4, Y(104.2), 26.8, 5.4); c.fillStyle = a; c.fillRect(-13.4, Y(103.7), 26.8, 4.4);
      letra(c, l2 || sigla, 0, Y(101.5), 3.5, 24, legivel(a, fil, c1));
      return;
    }
    if(modelo === 'correntes'){
      /* o rosto do mascote tomando as costas inteiras */
      if(o.rostoIm){
        const im = o.rostoIm, [, fx, fy, fw] = o.rosto, w = im.width*fw, h = w*1.24, L = 31;
        /* a beirada some no pano, pra não ficar um retângulo colado */
        const m = document.createElement('canvas'), q = m.getContext('2d'); m.width = 200; m.height = 248;
        q.drawImage(im, im.width*fx-w/2, Math.max(0, im.height*fy-h*0.5), w, h, 0, 0, 200, 248);
        q.globalCompositeOperation = 'destination-in';
        for(const [x1, y1, corte1] of [[200, 0, 0.12], [0, 248, 0.2]]){ const g = q.createLinearGradient(0, 0, x1, y1); g.addColorStop(0, x1 ? 'transparent' : '#000'); g.addColorStop(corte1, '#000'); g.addColorStop(1-corte1, '#000'); g.addColorStop(1, 'transparent'); q.fillStyle = g; q.fillRect(0, 0, 200, 248); }
        c.drawImage(m, -L/2, Y(136), L, L*1.24);
      } else destaque(c, o, Y(117), 26);
      for(const s of [-1,1]) figura(c, s>0 ? brasao : escudo, s*21, Y(131.6), 6.4);
      return;
    }
    if(modelo === 'louros'){
      if(o.masc){ letra(c, sigla, 0, Y(131), 3, 10, txt); destaque(c, o, Y(116), 21); }
      else escudoLouros(c, 0, Y(119), 10.6, o.numero || String(o.ano).slice(-2), txt, c1, String(clube).replace(/\/.*/, '')+' Futebol Clube');
      for(const s of [-1,1]) louros(c, s*21, Y(133), 3, txt);
      return;
    }
    if(modelo === 'uniao'){
      const [l1, l2] = o.linhas || linhasDoNome(nome), fora = legivel(txt, c1, '#FFFFFF');
      camuflagem(c, luz(c1) > 0.5 ? maisClara(c1, -0.04) : c1, t.id+'|costas', 0.34); laterais(c, txt, null);
      bandeiraBrasil(c, 0, Y(136.4), 4.4);
      letra(c, o.chamada || `DESDE ${o.ano}`, 0, Y(131.6), 2.8, 19, txt, fora, 0.8);
      letra(c, l1, 0, Y(126.2), 7.4, 23, txt, fora, 1.6); destaque(c, o, Y(113), 18.5);
      letra(c, l2, 0, Y(101), 5.6, 21, txt, fora, 1.4);
      return;
    }
    if(modelo === 'arame'){
      const tx = luz(c1) < 0.74 ? '#FFFFFF' : tintaEscura(c1), fora = maisClara(c1, -0.75), l = (o.linhas || [nome.toUpperCase()])[0];
      camuflagem(c, c1, t.id+'|costas');
      letra(c, o.alto || sigla, 0, Y(131.4), 2.8, 12, tx, fora, 0.8);
      letra(c, l, 0, Y(126), 6.6, 20, tx, fora, 2.2); destaque(c, o, Y(113), 18.5);
      c.fillStyle = tx; c.fillRect(-11.5, Y(103.4), 23, 0.5); c.fillRect(-11.5, Y(99), 23, 0.5);
      letra(c, frase || `DESDE ${o.ano}`, 0, Y(101.4), 2.9, 21, tx, fora, 0.7);
      return;
    }
    if(modelo === 'pala'){
      const claro = c2 !== c1 ? c2 : txt, [l1, l2] = o.linhas || linhasDoNome(nome), fr = o.friso || (c3 !== claro ? c3 : borda2(c1, claro));
      c.fillStyle = claro; c.fillRect(-30, -2, 60, 62);
      pala(c, c1, fr, 121);
      arco(c, l1, 0, Y(96), 34, 6, 0.6, txt, maisClara(c1, -0.6)); destaque(c, o, Y(114.6), 19);
      letra(c, l2 || sigla, 0, Y(102.6), 5.6, 24, c1, maisClara(c1, -0.6), 1.2);
      if(frase) letra(c, frase, 0, Y(98.4), 1.9, 23, maisClara(c1, -0.4));
      for(const s of [-1,1]) letra(c, sigla, s*20.8, Y(132), 3.4, 7.4, txt);
      return;
    }
    if(modelo === 'listrada'){
      listrada(c, par(o)[0] === txt ? c2 : par(o)[0]);
      arco(c, String(nome).toUpperCase(), 0, Y(88), 42, 5.2, o.regata ? 0.42 : 0.56, txt, luz(txt) > 0.5 ? '#101010' : '#FFFFFF');
      destaque(c, o, Y(115), 20);
      pergaminho(c, frase || 'AMOR ETERNO', Y(102.2), 21, 3.8, -0.9, txt, luz(txt) > 0.5 ? tintaEscura(txt) : '#FFFFFF');
      return;
    }
    if(modelo === 'camuflada'){
      const [l1, l2] = o.linhas || linhasDoNome(nome), fora = maisClara(c1, -0.7), txt = luz(c1) < 0.74 ? '#FFFFFF' : tintaEscura(c1);
      camuflagem(c, c1, t.id+'|costas');
      arco(c, l1, 0, Y(92), 36.6, 7.2, o.regata ? 0.5 : 0.72, txt, fora);
      destaque(c, o, Y(114.4), 21);
      if(l2) letra(c, l2, 0, Y(101), 5, 23, txt, fora, 1.1);
      return;
    }
    if(modelo === 'dupla'){
      const [a, b] = par(o), [l1, l2] = linhasDoNome(nome);
      arco(c, l1, 0, Y(100), 30, 7, 0.7, a, null);
      letra(c, l2 || String(o.ano), 0, Y(124.4), 3.6, 21, b); destaque(c, o, Y(112), 19);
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
      destaque(c, o, Y(114.6), 20.5);
      pergaminho(c, frase || 'AMOR ETERNO', Y(102.2), 21, 3.8, -0.9, o.ombro || txt, c1);
      return;
    }
    if(modelo === 'patrulha'){
      const [a, b] = par(o);
      espalhado(c, brasao, 119);
      c.fillStyle = a; c.fillRect(-30, Y(117.4), 60, 3.6); c.fillStyle = b; c.fillRect(-30, Y(113.8), 60, 3.6);
      c.fillStyle = c1; c.fillRect(-30, Y(110.2), 60, 20);
      c.beginPath(); c.arc(0, Y(119), 12.6, 0, 7); c.fill();
      destaque(c, o, Y(119), 24);
      return;
    }
    if(modelo === 'bloco'){
      const [l1, l2] = o.linhas || linhasDoNome(nome), fora = maisClara(c1, luz(c1) > 0.5 ? -0.3 : 0.2);
      arco(c, l1, 0, Y(104), 28.4, 7, 0.74, txt, fora);
      destaque(c, o, Y(117.4), 17.5);
      letra(c, l2 || sigla, 0, Y(104), 7, 23, txt, fora, 1.6);
      return;
    }
    if(modelo === 'placa'){
      lateraisEscritas(c, txt, luz(txt) > 0.5 ? tintaEscura(txt) : '#FFFFFF', sigla);
      destaque(c, o, Y(116), 23.5);
      return;
    }
    if(modelo === 'retro'){ const [a, b] = par(o); arcoDuplo(c, String(nome).toUpperCase(), Y(111), 20, 5.6, 1.1, a, b); if(o.masc) destaque(c, o, Y(110), 20); return; }
    if(modelo === 'polo'){
      arco(c, String(nome).toUpperCase(), 0, Y(94), 36, 4.4, 0.6, txt); destaque(c, o, Y(115.5), 17);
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
      destaque(c, o, Y(alto ? 118.4 : 120), alto ? 18.5 : 21);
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
      destaque(c, o, Y(118.5), 22);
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
      destaque(c, o, Y(116.5), 20);
      c.fillStyle = txt; c.fillRect(-6.4, Y(103.6), 12.8, 5.2);
      c.fillStyle = c1; c.fillRect(-6, Y(103.2), 12, 4.4);
      letra(c, sigla, 0, Y(100.9), 3.8, 11, txt);
      return;
    }
    arco(c, String(nome).toUpperCase(), 0, Y(94), 38, 5.2, o.regata ? 0.46 : 0.62, txt, txt === c1 ? null : borda);
    figura(c, escudo, 0, Y(116.8), 14);
    const fundo = luz(txt) > 0.5 ? txt : '#F4F0E4', tinta = luz(c1) < 0.45 ? c1 : luz(txt) < 0.45 ? txt : tintaEscura(fundo);
    if(modelo !== 'faixas') pergaminho(c, 'AMOR ETERNO', Y(126), 19, 3.6, 0.8, fundo, tinta);
    pergaminho(c, String(clube).replace(/\/.*/, '').toUpperCase(), Y(105.5), 21, 4.2, -0.9, fundo, tinta);
  }

  /* ---------- O MOLETOM ----------
     O mesmo quadrado da camisa, com duas zonas a mais: a manga comprida é a
     tira de cada lado (x de 17,4 a 27, do ombro ao punho em 88 cm), e a
     malha da gola é o retalho em cima do decote, na frente (x ±5, y de 0 a 6). */
  function bandeiraBrasil(c, x, y, w){
    const h = w*0.68; c.fillStyle = '#1E9C46'; c.fillRect(x-w/2, y-h/2, w, h);
    c.fillStyle = '#F7D117'; c.beginPath(); c.moveTo(x-w*0.42, y); c.lineTo(x, y-h*0.4); c.lineTo(x+w*0.42, y); c.lineTo(x, y+h*0.4); c.fill();
    c.fillStyle = '#1B3FA8'; c.beginPath(); c.arc(x, y, h*0.22, 0, 7); c.fill();
  }
  function moletom(c, t, o, atras){
    const {c1, c2, c3, nome, ano, brasao, escudo, sigla, frase} = o, modelo = o.modelo;
    const txt = o.tinta || legivel(c1, c2, c3), [a, b] = par(o), sombra = luz(c1) < 0.12 ? 'rgba(255,255,255,.16)' : 'rgba(0,0,0,.2)';
    const contorno = [c3, c2, '#FFFFFF', '#101010'].find(q => q && q !== txt && Math.abs(luz(q)-luz(txt)) > 0.2);
    const l = o.linhas || linhasDoNome(nome), curto = String(nome).replace(/^Torcida | d[oa] .*$/g, '').toUpperCase();
    const mangas = fn => { for(const s of [-1,1]){ c.save(); c.beginPath(); c.rect(s>0 ? 17 : -27, Y(133), 10, 46); c.clip(); c.translate(s*22.2, 0); fn(s); c.restore(); } };
    if(modelo === 'comando'){
      /* liso, com o nome descendo pela manga e o brasão tomando as costas */
      mangas(()=>{ c.translate(0, Y(112)); c.rotate(Math.PI/2); letra(c, curto, 0, 0, 5.4, 32, txt, contorno, 0.7); });
      if(atras) destaque(c, o, Y(117.5), 26);
      else { figura(c, brasao, 7, Y(126), 7.4); letra(c, String(ano), -7, Y(126), 4, 8, txt); }
    } else if(modelo === 'ninja'){
      /* a malha de escamas, a manga em duas cores e a listra dupla nas costas */
      c.save(); c.strokeStyle = maisClara(c1, luz(c1) < 0.12 ? 0.22 : -0.16); c.lineWidth = 0.35;
      for(let q=-22;q<22;q++){ c.beginPath(); c.moveTo(q*3, Y(148)); c.lineTo(q*3+28, Y(120)); c.moveTo(q*3, Y(148)); c.lineTo(q*3-28, Y(120)); c.stroke(); } c.restore();
      mangas(s=>{ c.fillStyle = a; c.fillRect(-5, Y(128), 10, 50); c.fillStyle = b; c.fillRect(s>0 ? -5 : 1.6, Y(128), 3.4, 50); figura(c, o.masc2 ? adesivo(o.masc2, '#FFFFFF') : brasao, s*0.6, Y(112), 8.8); });
      if(atras){
        c.fillStyle = a; c.fillRect(-5, -1, 5, 60); c.fillStyle = b; c.fillRect(0, -1, 5, 60);
        arco(c, curto, 0, Y(100), 31, 5, 0.86, txt === a ? a : txt, c1); destaque(c, o, Y(116.4), 20);
        pergaminho(c, `DESDE ${ano}`, Y(103), 17, 3.6, -0.7, c1, txt);
      } else { bandeiraBrasil(c, -7, Y(126.4), 4.6); figura(c, brasao, 7, Y(126), 7.4); }
    } else if(modelo === 'sede'){
      /* o da foto da Chape: brasão e escudo no peito, bandeira na manga, o ano no bolso */
      mangas(s=>{ if(s>0) bandeiraBrasil(c, 0, Y(126), 4.6); else figura(c, escudo, 0, Y(126), 5.2); });
      if(atras){ letra(c, String(ano), 0, Y(133), 3, 9, txt); destaque(c, o, Y(117.6), 21); letra(c, frase || (curto.length > 15 ? l[0] : curto), 0, Y(103.4), 3.6, 21, txt); }
      else { figura(c, brasao, -7, Y(125.6), 7.6); figura(c, escudo, 7, Y(125.6), 7.4); }
    } else {
      /* a faixa grossa no peito, que passa pela manga na mesma altura */
      for(const [cor, y, h] of [[b, 127, 11.6], [a, 125.6, 8.8]]){ c.fillStyle = cor; c.fillRect(-17, Y(y), 34, h); }
      mangas(()=>{ c.fillStyle = b; c.fillRect(-5, Y(127), 10, 11.6); c.fillStyle = a; c.fillRect(-5, Y(125.6), 10, 8.8); });
      const cor = legivel(a, c1, b);
      if(atras){ letra(c, curto, 0, Y(121.2), 6.4, 27, cor); destaque(c, o, Y(106.4), 15); letra(c, sigla, 0, Y(133), 3.6, 11, txt); }
      else { letra(c, l[0], l[1] ? -1 : 0, Y(121.2), 6, 25, cor); figura(c, brasao, 7.4, Y(133), 5.6); }
    }
    if(o.listras){ const [p, q] = o.troca ? [c3, c2] : [c2, c3]; mangas(()=>{ c.fillStyle = p; c.fillRect(-5, Y(119.4), 10, 4); c.fillStyle = q; c.fillRect(-5, Y(112.4), 10, 4); }); }
    if(!atras){
      if(o.listras) faixasDoPeito(c, o, 119.4);
      else if(o.agua && modelo !== 'faixa') molhar(c, o, c1, 0, Y(119), 19, 0.26);
      /* o bolso */
      c.strokeStyle = sombra; c.lineWidth = 0.5; c.lineJoin = 'round';
      c.beginPath(); c.moveTo(-6.6, Y(109.6)); c.lineTo(6.6, Y(109.6)); c.lineTo(10.6, Y(103)); c.lineTo(10.6, Y(98.4)); c.lineTo(-10.6, Y(98.4)); c.lineTo(-10.6, Y(103)); c.closePath(); c.stroke();
      if(modelo === 'sede') letra(c, String(ano), 0, Y(104), 5, 12, txt);
      /* a malha da gola: o retalho em cima do decote */
      c.fillStyle = c1; c.fillRect(-5.4, -1, 10.8, 7.2); c.fillStyle = sombra; c.fillRect(-5.4, -1, 10.8, 7.2);
      for(let k=-8;k<=8;k++) c.fillRect(k*0.6-0.12, -1, 0.24, 7.2);
    }
    c.fillStyle = sombra; c.fillRect(-17, Y(97.6), 34, 5); mangas(()=> c.fillRect(-5, Y(91.4), 10, 6));   // a sanfona
  }

  /* O UNIFORME DO CLUBE (dono, 22/12/2026: "alguns bonecos da torcida
     podem usar o uniforme do time pra não ficar uma padronização chata").
     A arte vem pronta de dados/uniformes.js, já no recorte de 108 × 54. */
  /* (só pede o escudo que existe: o São Raimundo do Amazonas não tem o arquivo — 28/12/2026) */
  const escudoDe = (grupo, id, aoChegar) => { const m = ((TO.dados && TO.dados.escudos) || {})[grupo+'s']; return id && (!m || m[id]) ? imagem(`img/escudos/${grupo}-${id}.png`, aoChegar) : null; };
  const uniforme = t => ((TO.dados && TO.dados.uniformes) || {})[t.clubeId] || null;
  function pintarUniforme(ctx, x, y, lado, t, cores, aoChegar){
    const u = uniforme(t);
    const im = imagem('uniforme:'+t.clubeId, aoChegar, 'data:image/svg+xml,'+encodeURIComponent(u.svg));
    /* o escudo do clube no peito, do lado do coração (dono, 22/12/2026: "os
       bonecos que vestem camisa do time deve ter o escudo do time no peito") */
    const esc = escudoDe('clube', t.clubeId, aoChegar);
    const pano = document.createElement('canvas'); pano.width = lado*2; pano.height = lado;
    const c = pano.getContext('2d');
    c.fillStyle = cores.cor || '#888888'; c.fillRect(0, 0, lado*2, lado);
    if(im) c.drawImage(im, 0, 0, lado*2, lado);
    c.setTransform(lado/LADO, 0, 0, lado/LADO, lado/2, 0);
    figura(c, esc, 7, Y(127.4), 6.6);
    ctx.save(); ctx.clearRect(x, y, lado*2, lado);
    ctx.globalAlpha = 128/255; ctx.drawImage(pano, x, y); ctx.restore();
  }

  /* a camisa da foto que é a clara da casa (a da Força Jovem do Goiás): só ela
     troca o pano com a segunda cor, e só quando a cena não mudou a cor da
     torcida pra separar de outra igual; as outras peças seguem a cor de sempre */
  function coresDaPeca(t, cores, opc){
    const f = FIXOS[t.id], dela = (t.cores || [])[0];
    if(!f || !f.claraNaFoto || (opc.modelo || f.modelo) !== f.modelo || !cores.cor2 || String(cores.cor).toUpperCase() !== String(dela).toUpperCase()) return cores;
    return {...cores, cor:cores.cor2, cor2:cores.cor};
  }

  /* pinta frente e costas em (x, y) do atlas; `lado` em pixels por face.
     modo: 'cores'    — corte, debrum e faixas, sem estampa
           'estampa'  — a camiseta de sempre, com a estampa
           'completa' — o corte e a estampa;
           'time'     — o uniforme do clube. */
  function pintar(ctx, x, y, lado, t, cores, opc, aoChegar){
    if(opc.modo === 'time') return pintarUniforme(ctx, x, y, lado, t, cores, aoChegar);
    cores = coresDaPeca(t, cores, opc); aCasa(t.id, cores);
    const c1 = cores.cor || '#C0392B', c2 = cores.cor2 || legivel(c1), c3 = cores.cor3 || c2;
    const modo = opc.modo;
    const o = {c1, c2, c3, nome:t.nome, ano:t.fundacao || '', clube:t.clube || '', sigla:String(t.siglaTorcida || t.sigla || '').toUpperCase(),
               ...(FIXOS[t.id] || {}), modelo: opc.modelo || modeloDe(t.id),
               brasao: modo === 'cores' ? null : escudoDe('torcida', t.id, aoChegar),
               escudo: modo === 'cores' ? null : escudoDe('clube', t.clubeId, aoChegar)};
    /* branco no amarelo só se lê com o fio preto da camisa da foto */
    if(o.tintaSoNaFoto && o.modelo !== FIXOS[t.id].modelo) delete o.tinta;
    /* a peça da coleção escolhe o desenho */
    const col = colecaoDe(t.id), vez = Math.max(0, ['camisa1', 'moletom', 'regata', 'camisa2'].sort((a, b) => (FIXOS[t.id] && col[b].modelo === FIXOS[t.id].modelo) - (FIXOS[t.id] && col[a].modelo === FIXOS[t.id].modelo)).findIndex(k => col[k].modelo === o.modelo && col[k].corte === (opc.corte || corteDe(t.id))));
    if(modo !== 'cores'){ o.masc = mascote(t.id, vez, aoChegar); o.masc2 = mascotesDe(t.id).costas.length > 1 ? mascote(t.id, vez+1, aoChegar) : null; o.agua = o.masc2 || o.masc; if(o.rosto && mascotesDe(t.id).costas.length) o.rostoIm = imagem(`img/mascotes/${o.rosto[0]}.webp`, aoChegar); }
    const regata = o.regata = corte(t, opc) === 'regata', casaco = corte(t, opc) === 'moletom';
    const deb = debrum(cores, t.id), deb2 = cores.cor3 && cores.cor3 !== deb ? cores.cor3 : null;
    [letraNome, letraAno] = letraDe(t); letreiroIm = letraNome.talho && modo !== 'cores' ? imagem('img/letreiros/independente.webp', aoChegar) : null;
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
      } else if(casaco) moletom(c, t, o, lado2 === 1);
      else (lado2 ? costas : frente)(c, t, o);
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
      } else if(!casaco){
        if(o.listras && modo !== 'cores') mangaListras(c, o);
        /* a manga da camiseta é lisa: a estampa não passa do ombro */
        else if(modo === 'cores' || !/^(mascotes|cruz|raglan|emblema|fita|patrulha|listrada|camuflada|dupla|salpicada|pala|mastro|correntes|louros|uniao|trilho|patch|azulejo|beisebol|tribo)$/.test(o.modelo)) for(const s of [-1,1]){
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
  function debrum(cores, id){ aCasa(id, cores); return (FIXOS[id] && FIXOS[id].tinta) || legivel(cores.cor || '#C0392B', cores.cor2, cores.cor3); }
  function corte(t, opc){ return opc.modo === 'estampa' || opc.modo === 'time' ? 'camiseta' : (opc.corte || corteDe(t.id)); }

  /* ---------- O CALÇÃO E A CALÇA (dono, 22/12/2026: "modelos de calção e
     calça pra aplicar") ----------
     Uma casa do atlas por torcida serve aos dois. Em cm, 108 × 54:
       frente  0–41 | costas 41–82 | lado 82–108, da cintura (96 cm do chão)
               à barra (59), y de 0 a 37;
       a canela da calça, deitada, embaixo (y 37–54): o lado em 0–54 e a
               frente/costas em 54–108, da barra (59) ao tornozelo (5);
       as costas são iguais dos dois lados e usam só a metade 61,5–82: na
       outra (41–61,5) vai a frente da canela direita, com o escudo.
     TODO calção de torcida é estilizado (dono, 22/12/2026: "os calções devem
     ser todos estilizados da forma que te mandei podendo ser calção ou
     calça"). A cor de fundo é a do jogo (`base`, a regra de 06/09/2026 que
     separa as torcidas na cena); quem tem foto usa a cor da foto, menos
     quando a cena já trocou a cor dela por causa de outra torcida igual. */
  const BAIXO = {TOPO:96, BARRA:59, FRENTE:[0,41], COSTAS:[41,41], LADO:[82,26], CANELA_L:0, CANELA_F:54, CANELA_D:[41,20.5], MEIO:45.5};
  const CALCOES = ['nba', 'painel', 'praia', 'viva'];
  const CALCAO_FIXO = {
    gang_da_ilha:   {modelo:'nba',    letra:'college', lateral:'GANG', tinta:'#F0C22C', base:'#141414', fundo:'#141414'},
    independente:   {modelo:'painel', letra:'talhada', lateral:'INDEPENDENTE', base:'#141414'},
    terror_bicolor: {modelo:'viva',   letra:'fraktur', friso:'#F5B800'}
  };
  function calcaoDaTorcida(id){ return CALCAO_FIXO[id] ? CALCAO_FIXO[id].modelo : CALCOES[hash(id+'|calcao') % CALCOES.length]; }
  /* as letras empilhadas, uma embaixo da outra */
  function empilhada(c, txt, x, y0, y1, tam, larg, cor, contorno){
    const L = [...txt], passo = Math.min(tam*1.12, (y1-y0)/L.length), k = Math.min(1, passo/(tam*1.12)), ini = (y0+y1)/2 - passo*(L.length-1)/2;
    L.forEach((ch, i)=> letra(c, ch, x, ini+i*passo, tam*k, larg, cor, contorno, contorno ? tam*k*0.26 : 0));
  }
  /* a cor do nome em cima de `fundo` (dono, 22/12/2026: "algumas calças estão
     saindo com o nome da torcida na cor preta igual a JGT"): uma cor DA
     TORCIDA, a colorida antes da neutra. Preto só em quem tem preto; se
     nenhuma se lê, a cor da casa mais escura ou mais clara. */
  function corDoNome(fundo, cores, base){
    const L = [cores.cor, cores.cor2, cores.cor3, base].filter((q, i, a) => q && a.indexOf(q) === i), dif = q => Math.abs(luz(q)-luz(fundo));
    const ve = L.filter(q => dif(q) > 0.2), cor = ve.find(viva) || (casa.escura && dif(casa.escura) > 0.28 ? casa.escura : null); if(cor) return cor;
    const neutra = ve.sort((a, b) => dif(b)-dif(a))[0]; if(neutra) return neutra;
    const dela = L.find(viva); return dela ? maisClara(dela, luz(fundo) > 0.5 ? -0.5 : 0.75) : legivel(fundo);
  }
  function pintarBaixo(ctx, x, y, lado, t, cores, base, aoChegar){
    const fx = CALCAO_FIXO[t.id] || {}, modelo = fx.modelo || calcaoDaTorcida(t.id); aCasa(t.id, cores);
    if(fx.base && base === cores.cor) base = fx.base;
    const brasao = escudoDe('torcida', t.id, aoChegar);
    /* as cores da casa que se veem em cima do fundo */
    const cand = [cores.cor, cores.cor2, cores.cor3].filter((c, i, a) => c && a.indexOf(c) === i && Math.abs(luz(c)-luz(base)) > 0.14);
    const a = cand[0] || legivel(base), escuro = tintaEscura(base),
          b = fx.friso || cand.find(c => c !== a) || (luz(base) <= 0.5 ? '#FFFFFF' : escuro !== a ? escuro : maisClara(a, -0.5));
    [letraNome, letraAno] = letraDe(t); if(fx.letra) letraNome = letraAno = LETRAS[fx.letra];
    letreiroIm = letraNome.talho ? imagem('img/letreiros/independente.webp', aoChegar) : null;
    const inteiro = String(t.nome).replace(/^Torcida /, ''), nome = fx.lateral || (inteiro.length <= 16 ? inteiro : inteiro.replace(/ d[oa] .*$/, '')).toUpperCase();
    /* o contorno só entra se destaca da letra */
    const contornoDe = (cor, ...L) => L.find(q => q && Math.abs(luz(q)-luz(cor)) > 0.3) || null;
    const pano = document.createElement('canvas'); pano.width = lado*2; pano.height = lado;
    const c = pano.getContext('2d'), E = lado/LADO;
    c.setTransform(E, 0, 0, E, 0, 0); c.fillStyle = base; c.fillRect(0, 0, 108, 54);
    /* cada parte com o zero no meio, em cima; a canela segue o mesmo y */
    const parte = ([x0, w], fn)=>{ c.save(); c.beginPath(); c.rect(x0, 0, w, 37); c.clip(); c.translate(x0+w/2, 0); fn(false); c.restore(); };
    const canela = (x0, fn)=>{ c.save(); c.beginPath(); c.rect(x0, 37, 54, 17); c.clip(); c.transform(0, 1, 1, 0, x0, BAIXO.MEIO); c.translate(0, -37); fn(true); c.restore(); };
    /* a frente da canela direita da calça, em pé na metade livre das costas */
    const canelaD = fn => { const [x0, w] = BAIXO.CANELA_D; c.save(); c.beginPath(); c.rect(x0, 0, w, 37); c.clip(); c.translate(x0+w/2, 0); c.scale(1, 37/54); c.translate(0, -37); fn(); c.restore(); };
    /* O NOME, deitado ou empilhado, numa largura `larg` do lado: o curto vai
       letra embaixo de letra, o comprido desce deitado em duas linhas */
    const nomeDoLado = (larg, tin, borda) => parte(BAIXO.LADO, ()=>{
      if(nome.length <= 7 && modelo !== 'painel') return empilhada(c, nome, 0, 5, 36, 7, larg*0.8, tin, nome.length < 6 ? borda : null);
      const L = nome.length > 13 ? linhasDoNome(nome) : [nome], k = L[1] ? larg*0.42 : Math.min(7, larg*0.62);
      c.translate(0, 20.4); c.rotate(Math.PI/2);
      L.filter(Boolean).forEach((l, i, T)=> letra(c, l, 0, T.length > 1 ? (i-0.5)*k*1.12 : 0, k, 30, tin, T.length > 1 ? null : borda, k*0.2));
    });
    const dosDois = fn => { parte(BAIXO.LADO, fn); canela(BAIXO.CANELA_L, fn); };
    const cos = c.createLinearGradient(0, 0, 0, 3.4); cos.addColorStop(0, 'rgba(0,0,0,.28)'); cos.addColorStop(1, 'rgba(0,0,0,.06)');
    if(modelo === 'nba'){
      /* o painel de outra cor do lado, os dois fios e o nome empilhado */
      const fundo = fx.fundo || a, tin = fx.tinta || corDoNome(fundo, cores, base), fio = [fx.fundo ? cand[0] : b, base, '#FFFFFF'].find(q => q && q !== fundo);
      dosDois(()=>{ c.fillStyle = fundo; c.fillRect(-7, 0, 14, 92); c.fillStyle = fio; for(const s of [-1,1]) c.fillRect(s*6.6-0.4, 0, 0.8, 92); });
      nomeDoLado(12, tin, contornoDe(tin, fio));
    } else if(modelo === 'painel'){
      /* o painel claro debruado, com o nome deitado, e o brasão na coxa */
      const claro = luz(base) > 0.5 ? a : '#F4F2EC', borda = [a, b, ...cand].find(q => q !== claro && Math.abs(luz(q)-luz(claro)) > 0.14) || b;
      dosDois(()=>{ c.fillStyle = borda; c.fillRect(-7.4, 0, 14.8, 92); c.fillStyle = claro; c.fillRect(-5.4, 0, 10.8, 92); });
      nomeDoLado(10.4, corDoNome(claro, cores, base), null);
    } else if(modelo === 'praia'){
      /* o lado da cor do pano, com o nome entre dois fios */
      dosDois(()=>{ for(const [x, q] of [[-7.4, a], [6, b]]){ c.fillStyle = q; c.fillRect(x, 0, 1.4, 92); } });
      const tin = corDoNome(base, cores, base); nomeDoLado(11.4, tin, contornoDe(tin, a, b));
    } else {
      /* o lado de outra cor, com o vivo em curva */
      const claro = a, tin = corDoNome(claro, cores, base), vivo2 = b;
      dosDois(()=>{ c.fillStyle = claro; c.fillRect(-13, 0, 26, 92); });
      for(const [P, s2] of [[BAIXO.FRENTE, 1], [BAIXO.COSTAS, 1]]) parte(P, ()=>{
        for(const s of [-1,1]) for(const [cor, g] of [[vivo2, 0], [claro, 0.9]]){
          c.fillStyle = cor; c.beginPath(); c.moveTo(s*(14.6+g), 0); c.quadraticCurveTo(s*(17.4+g), 20, s*(15+g), 37); c.lineTo(s*21, 37); c.lineTo(s*21, 0); c.fill();
        }
      });
      const curva = ()=>{ for(const [cor, g] of [[vivo2, 0], [claro, 0.9]]){   // +x é o lado de fora da perna
        c.fillStyle = cor; c.beginPath(); c.moveTo(3.8+g, 36); c.quadraticCurveTo(2+g, 47, -9, 54+g*1.3); c.lineTo(-10.3, 54+g*1.3); c.lineTo(-10.3, 92); c.lineTo(10.3, 92); c.lineTo(10.3, 36); c.fill(); } };
      canela(BAIXO.CANELA_F, curva);
      canelaD(()=>{ c.fillStyle = base; c.fillRect(-11, 36, 22, 57); c.scale(-1, 1); curva(); });
      nomeDoLado(15, tin, null);
    }
    if(modelo !== 'viva') canelaD(()=>{ c.fillStyle = base; c.fillRect(-11, 36, 22, 57); });
    /* SÓ O NOME E O ESCUDO (dono, 22/12/2026: "as calças e calções só tem o
       nome na lateral e o escudo da torcida na parte inferior da frente da
       perna direita"): no calção, perto da barra; na calça, na canela. A
       perna direita é a do boneco, o −x. */
    parte(BAIXO.FRENTE, ()=> figura(c, brasao, -10.2, 28.6, 10));
    canelaD(()=> figura(c, brasao, 0.9, 71, 9.6));
    for(const P of [BAIXO.FRENTE, BAIXO.COSTAS, BAIXO.LADO]) parte(P === BAIXO.COSTAS ? [61.5, 20.5] : P, ()=>{ c.fillStyle = cos; c.fillRect(-21, 0, 42, 3.4); });   // o cós
    for(const x0 of [BAIXO.CANELA_L, BAIXO.CANELA_F]) canela(x0, ()=>{ c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(-9, 86, 18, 6); });
    canelaD(()=>{ c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(-11, 86, 22, 6); });  // o elástico
    ctx.save(); ctx.clearRect(x, y, lado*2, lado); ctx.globalAlpha = 128/255; ctx.drawImage(pano, x, y); ctx.restore();
  }

  /* ---------- A FARDA DA PM (dono, 22/12/2026: "refaça o estilo do policial
     militar", com a foto de um policial de São Paulo) ----------
     Camisa cinza-azulada de manga curta, colete cinza por cima, calça cinza
     escura. As peças de volume (o colete, a boina, o cinto, o coturno) são
     malha, em roupas3.js; aqui é só o pano. O distintivo é inventado — um
     resplendor dourado com PM no meio —, e não o brasão de um estado: a mesma farda serve
     ao país inteiro. O recorte do colete é o de `COLETE`, em cm. */
  const FARDA = {camisa:'#8b94a5', colete:'#747a86', calca:'#4d525d', boina:'#8b93a5', gola:'#474b54', preto:'#17181c', ouro:'#d0a63c'};
  const COLETE = {
    barra:103,
    cava:[[118,30],[121,17.4],[127,13.8],[134,12.6],[150,12.2]],      // altura → até que x vai o colete
    gola:{x:9.6, y:148, frente:9.6, costas:5.2}
  };
  /* (o primeiro era um escudo preto com uma estrela no meio, e o dono: "a logo da polícia ficou parecida a do botafogo") */
  function distintivo(c, x, y, h){
    c.save(); c.translate(x, y); c.scale(h, h);
    const raio = (R, r2, n, cor) => { c.beginPath(); for(let k=0;k<n*2;k++){ const a = -Math.PI/2 + k*Math.PI/n, q = k%2 ? r2 : R; c[k?'lineTo':'moveTo'](Math.cos(a)*q, Math.sin(a)*q); } c.closePath(); c.fillStyle = cor; c.fill(); };
    raio(0.60, 0.44, 8, '#5b4413'); raio(0.55, 0.40, 8, FARDA.ouro);
    for(const [R, cor] of [[0.385, '#5b4413'], [0.355, '#f0dda0'], [0.315, '#23407c']]){ c.beginPath(); c.arc(0, 0, R, 0, 7); c.fillStyle = cor; c.fill(); }
    escrita(c, 'PM', 0, 0.025, 0.40, 0.46, '#FFFFFF');
    c.restore();
  }
  function escrita(c, txt, x, y, tam, larg, cor){ c.save(); c.font = tam+'px '+FONTE; c.textAlign = 'center'; c.textBaseline = 'middle'; c.translate(x, y); c.scale(Math.min(1.15, larg/c.measureText(txt).width), 1); c.fillStyle = cor; c.fillText(txt, 0, 0); c.restore(); }
  function contornoColete(c, d){
    const L = COLETE.cava, P = [[17.4, COLETE.barra+d], ...L.map(([y, x]) => [Math.min(30, x)-d, y])], q = COLETE.gola;
    c.beginPath(); c.moveTo(-30, Y(COLETE.barra+d)); c.lineTo(30, Y(COLETE.barra+d));
    for(const [x, y] of P.slice(1)) c.lineTo(x, Y(y)); for(const [x, y] of P.slice(1).reverse()) c.lineTo(-x, Y(y)); c.closePath();
  }
  function pintarFarda(ctx, x, y, lado){
    for(const atras of [0, 1]){
      const cv = document.createElement('canvas'); cv.width = cv.height = lado; const c = cv.getContext('2d'), F = FARDA;
      c.setTransform(lado/LADO, 0, 0, lado/LADO, lado/2, 0);
      c.fillStyle = F.camisa; c.fillRect(-LADO, -1, LADO*2, LADO+2);
      /* a sombra que o colete faz na camisa, o pano dele e a costura da beira */
      contornoColete(c, -1.4); c.fillStyle = 'rgba(20,22,30,.34)'; c.fill();
      contornoColete(c, 0); c.fillStyle = maisClara(F.colete, -0.32); c.fill();
      contornoColete(c, 1); c.fillStyle = F.colete; c.fill();
      c.save(); contornoColete(c, 1); c.clip();
      const q = COLETE.gola; c.beginPath(); c.ellipse(0, Y(q.y), q.x+1.1, (atras ? q.costas : q.frente)+1.1, 0, 0, 7); c.fillStyle = F.gola; c.fill();
      c.strokeStyle = 'rgba(20,22,30,.5)'; c.lineWidth = 0.45;
      const bolso = (bx, by, w, h) => { c.fillStyle = maisClara(F.colete, -0.10); c.fillRect(bx-w/2, Y(by), w, h); c.strokeRect(bx-w/2, Y(by), w, h); c.fillStyle = maisClara(F.colete, 0.12); c.fillRect(bx-w/2+0.3, Y(by)+0.3, w-0.6, h*0.3); c.beginPath(); c.moveTo(bx-w/2, Y(by)+h*0.34); c.lineTo(bx+w/2, Y(by)+h*0.34); c.stroke(); };
      if(!atras){
        for(const l of [-1, 1]) bolso(l*8.6, 119.5, 9, 10.5);
        distintivo(c, 7.4, Y(128), 7.4);
        c.fillStyle = F.preto; c.fillRect(-11.6, Y(128.6), 8.6, 2.8); escrita(c, 'POLÍCIA', -7.3, Y(127.1), 2.1, 7.4, '#FFFFFF');
        /* a barriga do colete: a dobra e a sombra de baixo */
        const g = c.createLinearGradient(0, Y(110), 0, Y(COLETE.barra)); g.addColorStop(0, 'rgba(20,22,30,0)'); g.addColorStop(1, 'rgba(20,22,30,.22)'); c.fillStyle = g; c.fillRect(-20, Y(110), 40, 8);
      } else {
        c.fillStyle = F.preto; c.fillRect(-12, Y(134), 24, 13.2);
        escrita(c, 'POLÍCIA', 0, Y(130.5), 6.4, 21.6, '#FFFFFF'); escrita(c, 'MILITAR', 0, Y(124), 5.4, 21.6, '#FFFFFF');
        for(const yb of [116, 111]){ c.fillStyle = maisClara(F.colete, -0.22); c.fillRect(-20, Y(yb), 40, 2); }
      }
      c.restore();
      /* a manga: a divisa com o distintivo, uma por braço (só na metade da frente, senão de lado se viam duas) */
      if(!atras) for(const l of [-1, 1]){ c.fillStyle = maisClara(F.camisa, -0.45); c.beginPath(); c.roundRect(l*21.6-3.2, Y(137.8), 6.4, 8, 1); c.fill(); distintivo(c, l*21.6, Y(133.8), 6); }
      ctx.save(); ctx.clearRect(x + atras*lado, y, lado, lado); ctx.globalAlpha = 128/255; ctx.drawImage(cv, x + atras*lado, y); ctx.restore();
    }
  }
  /* a calça da farda, no mesmo molde do `pintarBaixo`: lisa, com o bolso do lado e o vinco */
  function pintarCalcaFarda(ctx, x, y, lado){
    const cv = document.createElement('canvas'); cv.width = lado*2; cv.height = lado; const c = cv.getContext('2d'), B = BAIXO, cor = FARDA.calca;
    c.setTransform(lado/LADO, 0, 0, lado/LADO, 0, 0); c.fillStyle = cor; c.fillRect(0, 0, 108, 54);
    const lx = B.LADO[0] + B.LADO[1]/2, by = B.TOPO - 78;
    c.fillStyle = maisClara(cor, -0.14); c.fillRect(lx-8, by, 16, 15); c.fillStyle = maisClara(cor, 0.10); c.fillRect(lx-8.5, by-1, 17, 4.6);
    c.strokeStyle = 'rgba(10,11,16,.55)'; c.lineWidth = 0.5; c.strokeRect(lx-8, by, 16, 15); c.strokeRect(lx-8.5, by-1, 17, 4.6);
    ctx.save(); ctx.clearRect(x, y, lado*2, lado); ctx.globalAlpha = 128/255; ctx.drawImage(cv, x, y); ctx.restore();
  }

  return {FARDA, COLETE, pintarFarda, pintarCalcaFarda, pendentes: () => faltam, colecaoDe, pecaDe, BAIXO, CALCAO_FIXO, CALCOES, calcaoDaTorcida, pintarBaixo, LETRAS, pintar, uniforme, FIXOS, debrum, corte, corteDe, modeloDe, MODELOS, SO_DA_FOTO, LADO, TOPO,
    /* os traços soltos, pra parede do bar (cenario3d/js/paredes3d.js) */
    /* e pra bandeira (bandeiras.js). `comLetra`: a letra da torcida vale enquanto `f` desenha */
    desenhos: {camuflagem, imagem, letra, arco, estrela, figura, adesivo, mascote, mascotesDe, legivel, luz,
      comLetra(t, K, aoChegar, f){ const antes = [letraNome, letraAno, letreiroIm]; aCasa(t.id, {cor:K.a, cor2:K.b, cor3:K.c}); [letraNome, letraAno] = letraDe(t);
        letreiroIm = letraNome.talho ? imagem('img/letreiros/independente.webp', aoChegar) : null; try{ f(letraNome, letraAno); } finally { [letraNome, letraAno, letreiroIm] = antes; } }}};
})();
