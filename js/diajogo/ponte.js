
/* =========================================================
   PONTE — laço, HUD, entrada do jogador e editor de cena
   Liga arredores.js + combate.js a uma tela concreta.
   ========================================================= */
window.TO = window.TO || {};
TO.diaJogo = TO.diaJogo || {};

TO.diaJogo.ponte = (function(){
  const U = TO.util;
  const A = TO.diaJogo.arredores;
  const C = TO.diaJogo.combate;
  const P = TO.diaJogo.P;
  /* A cena pode trocar no ar (arredores, praça, rua), então D não pode ser
     uma referência congelada no carregamento do módulo. */
  const D = new Proxy({}, {
    get:(_, k)=>A.D[k],
    set:(_, k, v)=>{ A.D[k] = v; return true; },
    has:(_, k)=>k in A.D,
    ownKeys:()=>Reflect.ownKeys(A.D),
    getOwnPropertyDescriptor:(_, k)=>
      Object.getOwnPropertyDescriptor(A.D, k) ||
      {configurable:true, enumerable:true, value:A.D[k]}
  });

  /* nos arredores o objetivo é o portão; nas cenas de rua a cena diz o seu */
  const SAIDA_PADRAO = {perto:'Entrar pelo portão', longe:'Portão (leve o líder)',
                        feito:'sua torcida entrou pelo portão',
                        dica:'Leve o líder até o portão da sua torcida.'};

  let cv, ctx, J=null, teclas={}, rodando=false, ant=0;
  /* A VERSÃO DE PERTO. A mesma ponte, o mesmo combate, o mesmo HUD — só
     quem desenha muda. `tres` liga quando a cena é uma das `*-3d` ou
     quando quem monta pede; T é o renderizador (js/diajogo/tres.js).
     `bonecos` é a outra ponta do mesmo renderizador: a cena continua
     sendo a de cima, e um canvas WebGL transparente por cima dela põe
     boneco no lugar do disco. */
  let tres=false, T=null, dtQuadro=0.016, bonecos=false;
  /* o renderizador veio de quem montou (o palco na cidade, no jogo 3D):
     quando a cena fecha, ele sai junto (`parar`) */
  let externo=false;
  let aoTerminar=null;
  /* chamado a cada quadro enquanto a cena roda: quem monta a cena usa
     isso pra continuar o relógio da rua e mandar pra cá o bonde que
     acabou de chegar na esplanada */
  let aCadaQuadro=null;

  /* editor */
  const ED={ativo:false, modo:'pincel', pincel:16, pintando:0,
            pegou:null, mostrarMalha:true, mostrarPostos:true, sujo:false,
            sel:null, aviso:''};

  /* =======================================================
     MONTAGEM
     ======================================================= */
  function montar(opc){
    opc=opc||{};
    cv  = opc.canvas || document.getElementById('djPrincipal');
    ctx = null;
    aoTerminar = opc.aoTerminar || null;
    aCadaQuadro = opc.aCadaQuadro || null;

    /* rua, praça ou arredores: a cena vem do encontro que abriu a tela */
    let local = (opc.config||{}).local;
    tres = !!opc.tres || /-3d$/.test(String(local||''));
    if(tres){
      /* O PALCO NA CIDADE (jogo 3D, 27/09/2026): quem monta pode trazer o
         próprio renderizador — a reunião na sala da sede, a briga na casa
         de veraneio —, com o mesmo contrato do tres.js (montar, desenhar,
         vetorDoTeclado, trocarCamera, limparDeCima) */
      if(externo && T && T !== opc.renderizador && T.limparDeCima){ try{ T.limparDeCima(); }catch(e){ registrarErro('palco', e); } }
      T = opc.renderizador || TO.diaJogo.tres;
      externo = !!opc.renderizador;
      if(!T || !T.montar(cv, opc.sobre || document.getElementById('djSobre'))){
        externo = false;
        /* sem WebGL: a mesma briga, vista de cima */
        tres = false; T = null;
        local = String(local||'').replace(/-3d$/, '');
        if(opc.config) opc.config.local = local;
        console.warn('cena 3D indisponível: abrindo a cena 2D');
      }
    }
    if(!tres && !ctx){
      ctx = cv.getContext('2d');
      if(!ctx) throw new Error('o canvas da cena já é WebGL; a cena 2D precisa de outro canvas');
    }
    /* os bonecos por cima do 2D: só quando quem monta passa o canvas e
       pede — e some quando não pede, porque no jogo o canvas é o mesmo
       elemento que a cena de perto usa */
    const sg = opc.sobreGL || null;
    bonecos = false;
    if(sg){
      sg.classList.remove('tres');
      /* o boneco em Three.js (bonecos3.js) quando a biblioteca está
         carregada; o renderizador próprio (tres.js) de reserva */
      const B3 = TO.diaJogo.bonecos3;
      if(!tres && opc.bonecos && B3 && B3.montar(sg)){
        bonecos = true; T = B3;
        sg.classList.add('sobre-gl'); sg.hidden = false;
      } else if(!tres && opc.bonecos && TO.diaJogo.tres && TO.diaJogo.tres.montar(sg, null)){
        bonecos = true; T = TO.diaJogo.tres;
        sg.classList.add('sobre-gl'); sg.hidden = false;
      } else if(!tres){ sg.classList.remove('sobre-gl'); sg.hidden = true; }
    }
    if(tres && cv) cv.classList.remove('sobre-gl');

    const nossaGente = (((opc.config||{}).bondes||[]).find(b=>b.nossa)||{}).n || 0;
    A.usarCena(A.cenaDaEmboscada(local, nossaGente), (opc.config||{}).estadioLP);
    /* O CENÁRIO EM 3D (a casa de festas, 23/11/2026): as peças com altura
       entram na cena dos bonecos; as outras cenas tiram o que estava */
    { const B3 = TO.diaJogo.bonecos3;
      if(B3 && B3.cenario) B3.cenario(bonecos && T === B3 ? String(local || '') : null, A.D); }
    montarBotoes();
    atualizarBotaoVelocidade();
    acharHudDeBancada();
    /* O PAD NA CENA DE PERTO, em qualquer largura. Na de cima ele só
       entra no celular; na de perto entra sempre, porque a cena é
       jogada olhando pro boneco e não pro teclado — e a cruz escreve
       nas mesmas teclas, que o renderizador converte pro rumo da
       câmera. */
    /* NO CELULAR A CENA É A TELA INTEIRA, aproximada no líder (ver
       `ajustarCanvasCelular`); a pinça de dois dedos ajusta o zoom
       (`ligarPinca`). */
    ajustarCanvasCelular();
    if(!redimensionarLigado){ redimensionarLigado=true; addEventListener('resize', ajustarCanvasCelular); }
    if(estreito() || tres){ montarPad(); ajustarCanvasCelular(); }   // o pad tira altura da cena: mede de novo
    else {
      const pad=$('djPad'); if(pad){ pad.hidden=true; if(pad.parentElement) pad.parentElement.classList.remove('com-pad'); }
      if(cv.parentElement) cv.parentElement.classList.remove('com-pad');
    }
    montarSliders();
    ligarEntrada();
    novaNoite(opc.config||{});
    if(!rodando){rodando=true; ant=performance.now(); requestAnimationFrame(quadro);}
  }

  let config={};
  function novaNoite(cfg){
    const fim=$('djFim'); if(fim) fim.remove();
    if(cfg) config=cfg;
    J = C.criarEstado(config); mira=null;
    TO.diaJogo.J = J;
    pausado = false; corrArmadaEm = -9; escolhendo = false; document.body.classList.remove('no-bote'); perguntarBote();
    if(!velocidadesDe().includes(velocidade)){ velocidade = 1; atualizarBotaoVelocidade(); }
    atualizarBotoes();
    atualizarComandos();
  }

  /* =======================================================
     LAÇO
     ======================================================= */
  /* =======================================================
     1× E 2× — SUB-PASSOS, NUNCA PASSO MAIOR

     O `dt` que vai pro `C.passo` é o passo da FÍSICA: colisão, dano,
     projétil, empurrão. Dobrá-lo não acelera o relógio, acelera a
     simulação com metade da resolução — disco atravessa parede, pedra
     erra a colisão e o dano por quadro dobra. É por isso que o
     `if(dt>0.05)` existe desde sempre.

     Em 2× o quadro chama `C.passo` DUAS VEZES com o mesmo `dt`. Custa o
     dobro de CPU de simulação e a física fica idêntica à de 1×.
     ======================================================= */
  let velocidade = 1;
  /* (nos três comandos tem 4× e pausa: o jogador assiste e manda, e a
     briga de trezentos é comprida) */
  const velocidadesDe = () => (J && C.comandosAtivos(J)) ? [1, 2, 4] : [1, 2];
  let pausado = false;
  function alternarVelocidade(){
    const velocidades = velocidadesDe();
    velocidade = velocidades[(velocidades.indexOf(velocidade)+1) % velocidades.length];
    atualizarBotaoVelocidade();
    return velocidade;
  }
  function atualizarBotaoVelocidade(){
    const b = $('djVelocidade');
    if(!b) return;
    b.textContent = velocidade + '×';
    b.classList.toggle('rapido', velocidade > 1);
  }

  /* A CENA NÃO MORRE NUM QUADRO. Uma exceção dentro do
     requestAnimationFrame matava o laço: o canvas ficava com o último
     quadro (ou em branco, se a placa de vídeo tinha acabado de perder o
     contexto) e a briga congelava sem aviso — foi o que o dono viu na
     emboscada (06/09/2026). Agora cada parte do quadro é cercada: a
     simulação e o desenho 2D registram o erro e o laço continua; a
     camada dos bonecos, que é a mais pesada, se desliga no primeiro
     erro e a cena segue com o disco. */
  let errosDoQuadro = 0;
  function registrarErro(onde, e){
    errosDoQuadro++;
    if(errosDoQuadro <= 5 || errosDoQuadro % 200 === 0)
      console.error(`cena (${onde}, erro ${errosDoQuadro}):`, e && e.stack || e);
  }
  function desligarBonecos(motivo){
    if(!bonecos) return;
    bonecos = false;
    try{ if(T && T.limparDeCima) T.limparDeCima(); }catch(_){}
    const sg = $('djPrincipal3d') || $('djSobreGL');
    if(sg && sg !== cv){ sg.hidden = true; sg.classList.remove('sobre-gl'); }
    T = null;
    console.warn('bonecos desligados: ' + motivo);
    if(J) C.aviso(J, _t('Bonecos desligados — a cena segue com os discos'), '#e0b040');
  }
  /* O LAÇO PARA QUANDO A CENA FECHA (crash do celular, 07/09/2026).
     Ele nunca parava: com o palco escondido, a simulação e as duas
     camadas de desenho seguiam rodando por trás do feed até fechar a
     aba — e foi num quadro desses, com o canvas sem caixa, que o
     buffer WebGL cresceu até estourar o iPhone. Quem esconde o palco
     chama `parar`; e o próprio laço se desliga se a briga acabou e o
     canvas saiu da tela. `montar` religa. */
  function parar(){
    rodando=false;
    /* O PALCO NA CIDADE SAI COM A CENA (jogo 3D, 28/09/2026): a reunião
       na sala da sede ficava montada depois de encerrada — a vida da sede
       parada e os discos da reunião na cidade. Quem fecha a cena chama
       `parar`; o palco desmonta (a câmera e a vida voltam) */
    if(externo && T && T.limparDeCima){ try{ T.limparDeCima(); }catch(e){ registrarErro('palco', e); } }
    externo=false;
  }
  function cenaSumiu(){
    return !!(J && J.fase==='fim' && cv && !cv.getClientRects().length);
  }
  /* A MÁQUINA LENTA (o dono, jogando o jogo 3D num navegador sem placa de
     vídeo — "Microsoft Basic Render Driver", 1 a 3 quadros por segundo):
     o passo da briga segue de no máximo 0,05 s — ninguém teleporta —, mas
     o quadro longo dá até 4 passos, e a briga anda perto do tempo de
     verdade (antes, a 1 quadro por segundo, ela andava 20 vezes mais
     devagar e parecia não sair do lugar). A aba que perdeu o foco volta
     sem salto grande: no máximo 0,2 s de uma vez */
  const PASSO_MAX = 0.05, PASSOS_MAX = 4;
  /* A BOLA DE CONTROLE NA CENA 3D (o dono, 07/10/2026: "o controle de andar
     em algumas cenas de briga não faz sentido. O boneco não vai na direção
     apontada pelo joystick"). A bola é a TELA — pra cima é pra onde a
     câmera olha, a direita é a direita dela — e ia crua pro tabuleiro, que
     só por acaso coincide com a tela: quando a câmera abre alinhada com a
     cena e ninguém gira ela. Na rua que corre torta na tela, ou com a
     câmera girada, o líder andava pra outro lado (52° de câmera girada
     davam 46 a 57° de erro). Quem passa da tela pro tabuleiro é o mesmo
     `deltaDaTela` do arrasto da bomba; sem ele (o palco da reunião), a
     bola segue crua, como no jogo de cima. */
  function vetorDaCena(){
    const ex = teclas.eixo;
    if(ex && (ex.x || ex.y) && T.deltaDaTela){
      const q = T.deltaDaTela(ex.x, ex.y), m = Math.hypot(q.x, q.y);
      return m ? {x:q.x/m, y:q.y/m} : null;
    }
    return T.vetorDoTeclado(teclas);
  }
  function quadro(agora){
    if(!rodando) return;
    if(cenaSumiu()){ rodando=false; return; }
    const bruto=Math.max(0, (agora-ant)/1000); ant=agora;
    const passos=Math.max(1, Math.min(PASSOS_MAX, Math.ceil(bruto/PASSO_MAX - 1e-9)));
    const dt=Math.min(PASSO_MAX, bruto/passos);
    dtQuadro=dt*passos;
    try{
      /* na cena de perto o WASD é relativo à câmera: o renderizador resolve
         (e a bola de controle também — `vetorDaCena`) */
      teclas.vetor = (tres && T) ? vetorDaCena() : null;
      /* (o cenário 3D ainda está chegando: a briga espera por ele, em vez de começar no vazio — 23/12/2026) */
      if(J && !ED.ativo && !pausado && !escolhendo && !(tres && T && T.carregando && T.carregando())){
        for(let p=0; p<passos && !(J.acabou && J.fase==='acabando'); p++)
          for(let i=0; i<velocidade; i++) C.passo(J,dt,teclas,true);
        /* a rua não para porque a briga começou: quem ainda estava andando
           chega no meio dela */
        if(aCadaQuadro)
          for(const b of (aCadaQuadro(dt*passos*velocidade, J) || [])) C.reforcar(J, b);
      }
      /* a briga pode acabar sozinha: um lado sem ninguém de pé. Quem
         decide isso é o combate; aqui só se abre a tela. */
      if(J && J.acabou && J.fase==='acabando') encerrar(J.acabou.motivo);
    }catch(e){ registrarErro('simulação', e); }
    try{ desenhar(); }catch(e){ registrarErro('desenho', e); }
    /* o som e o tremor da câmera (12/11/2026): o combate só anota */
    if(J && TO.som) TO.som.escoar(J);
    tremerPalco();
    try{ atualizarHUD(); }catch(e){ registrarErro('hud', e); }
    requestAnimationFrame(quadro);
  }

  /* O TREMOR DA CÂMERA (12/11/2026): chute forte, queda do líder e
     bomba balançam o palco por um instante (`J.tremorCam`, de 0 a 1,
     que o combate acende e apaga sozinho). Vale pros canvas da cena,
     não pro HUD. */
  let tremia = false;
  function tremerPalco(){
    const f = J && J.fase === 'ativo' ? (J.tremorCam || 0) : 0;
    if(f < 0.03 && !tremia) return;
    tremia = f >= 0.03;
    const tr = tremia ? `translate(${((Math.random()*2-1)*7*f).toFixed(1)}px,${((Math.random()*2-1)*7*f).toFixed(1)}px)` : '';
    for(const id of ['djPrincipal','djPrincipal3d','djSobre']){ const el = document.getElementById(id); if(el) el.style.transform = tr; }
  }

  /* =======================================================
     ZOOM PELA RODINHA

     Em 1× a cena inteira cabe no canvas, como sempre coube. Rolando
     pra cima a escala cresce até 4× e a câmera passa a seguir o disco
     do jogador — é ele que anda com WASD, então é ele que não pode
     sair do quadro. Sem líder de pé, segue quem sobrou do nosso lado.
     O `paraCena` continua certo de graça: ele lê `escala`, e a escala
     devolvida por `ajustar` já carrega o zoom e o deslocamento.
     ======================================================= */
  let zoom=1;
  const ZOOM_MAX=5;
  /* CENA MAIOR QUE A TELA (estádio low-poly com o dobro do tamanho,
     14/11/2026): o `zoom` continua contado na régua da cena comum — em 1×
     o boneco aparece do tamanho de sempre, e a cena grande já abre com a
     câmera seguindo o líder. `kMundo` é quantas vezes a cena é maior; a
     rodinha (ou a pinça) afasta até 1/kMundo, que é o estádio inteiro. */
  const kMundo = () => Math.max(1, (A.W || 1536) / 1536);
  /* MAIS PERTO (pedido do dono, 08/09/2026): com a briga refinada nos
     bonecos, 2,4× já não deixava ler quem bate em quem. 3,4× no celular;
     o teto sobe junto pra pinça ainda ter pra onde ir. */
  const ZOOM_CELULAR=3.4;
  /* CELULAR: A CENA É A TELA INTEIRA (pedido do dono, 05/09/2026).
     O palco vira tela cheia pelo CSS (cenas.css, ≤900 px) e o pad fica
     por cima dela; aqui o canvas ganha a resolução da tela (até 1,5×
     de densidade) e o zoom sobe até a cena preencher a tela sem
     barra preta — o que, seguindo o líder, é a visão de perto que se
     queria. Volta ao tamanho original em tela larga. O canvas dos
     bonecos por cima segue o tamanho mostrado sozinho
     (tres.ajustarTamanho). */
  let redimensionarLigado=false, dprUsado=null;
  function ajustarCanvasCelular(){
    if(!cv || tres) return;
    cv._original = cv._original || {w:cv.width, h:cv.height};
    if(!estreito()){
      if(cv.width!==cv._original.w || cv.height!==cv._original.h){ cv.width=cv._original.w; cv.height=cv._original.h; }
      return;
    }
    /* A CAMADA 2D FICA NA DENSIDADE CHEIA (correção do dono, 08/09/2026):
       ela chegou a acompanhar a densidade adaptativa dos bonecos, e o
       nome do líder saía pixelado. Medido, a camada 2D não pesa; quem
       pesa é a 3D, e só ela desce de densidade. */
    const dpr = Math.min(1.5, devicePixelRatio||1);
    dprUsado = dpr;
    /* a caixa vem do CSS (a faixa fica com o topo, o resto é canvas);
       o buffer segue a caixa pra imagem não esticar */
    const rc = cv.getBoundingClientRect();
    const w = Math.round((rc.width||innerWidth)*dpr), h = Math.round((rc.height||innerHeight)*dpr);
    if(cv.width!==w || cv.height!==h){ cv.width=w; cv.height=h; }
    /* preencher: o zoom mínimo é o que faz a menor razão alcançar a maior */
    const enche = Math.max(w/A.W, h/A.H) / Math.min(w/A.W, h/A.H);
    zoom = U.limitar(Math.max(zoom, ZOOM_CELULAR, enche/kMundo()), 1/kMundo(), ZOOM_MAX);
  }
  function focoDoZoom(){
    if(!J) return null;
    /* NA REUNIÃO A CÂMERA OLHA PRA RODA (fase B, 22/09/2026): o líder
       está em pé na ponta direita do C, e centrar nele deixava a
       coluna do fundo fora do quadro no celular. O foco é o meio
       entre a cadeira mais à esquerda e o presidente. */
    if(J.reuniao && A.D.cadeiras && A.D.cadeiras.length){
      const xs = A.D.cadeiras.map(k=>k.x), ys = A.D.cadeiras.map(k=>k.y);
      const px = A.D.presidente ? A.D.presidente.x : Math.max(...xs);
      return {x:(Math.min(...xs) + px)/2, y:(Math.min(...ys) + Math.max(...ys))/2};
    }
    const l=J.discos.find(d=>d.lider&&d.vivo);
    if(l) return l;
    const meu=C.ladoDoJogador(J);
    return J.discos.find(d=>d.lado===meu&&d.vivo) || null;
  }

  /* A CÂMERA NOS TRÊS COMANDOS segue a linha de frente — o meio entre o
     presidente e o rival mais perto —, devagar, e não o líder: o jogador
     assiste a briga, não o boneco dele */
  let focoCmd = null;
  function focoDaCamera(){
    if(J && C.comandosAtivos(J)){
      const f = C.frenteDaBriga(J);
      if(f){
        if(!focoCmd || focoCmd.J !== J) focoCmd = {J, x:f.x, y:f.y};
        const k = Math.min(1, (dtQuadro || 0.016)*2.5);
        focoCmd.x += (f.x - focoCmd.x)*k; focoCmd.y += (f.y - focoCmd.y)*k;
        return focoCmd;
      }
    }
    return focoDoZoom();
  }
  function ajustar(c,alvo,W,H){
    const zz=Math.max(1, zoom*kMundo());   /* (zoom afastado numa cena grande não encolhe a cena comum que vier depois) */
    const s=Math.min(alvo.width/W, alvo.height/H)*zz;
    let cx=W/2, cy=H/2;
    if(zz>1){ const f=focoDaCamera(); if(f){cx=f.x; cy=f.y;} }
    /* o ponto de foco vai pro centro do canvas, mas a câmera não passa
       da borda da cena: encostou no canto, o foco sai do centro */
    let ox=alvo.width/2 - cx*s, oy=alvo.height/2 - cy*s;
    ox = W*s<=alvo.width  ? (alvo.width -W*s)/2 : U.limitar(ox, alvo.width -W*s, 0);
    oy = H*s<=alvo.height ? (alvo.height-H*s)/2 : U.limitar(oy, alvo.height-H*s, 0);
    c.setTransform(1,0,0,1,0,0);
    c.fillStyle='#0e0e0d'; c.fillRect(0,0,alvo.width,alvo.height);
    c.setTransform(s,0,0,s,ox,oy);
    return {s, ox, oy};
  }
  let escala={s:1,ox:0,oy:0};

  function desenhar(){
    if(!J) return;
    if(tres && T){ T.desenhar(J, {dt:dtQuadro}); return; }
    escala=ajustar(ctx,cv,A.W,A.H);
    C.desenhar(J,ctx,{editor:ED.ativo,
                      mostrarMalha:ED.ativo&&ED.mostrarMalha,
                      mostrarPostos:ED.ativo&&ED.mostrarPostos,
                      semCorpo:bonecos,
                      /* com boneco por cima, o nome e a marca do líder
                         vão pra camada de cima (desenharSobre) */
                      semNomeDoLider:bonecos});
    /* sem boneco por cima, a festa vai no próprio canvas da cena */
    if(!bonecos && J.festa && TO.diaJogo.festas){
      try{ TO.diaJogo.festas.desenhar(ctx, J); }catch(e){ registrarErro('festas', e); }
    }
    if(mira && !ED.ativo) desenharMira(ctx);
    if(ED.ativo) desenharEditor(ctx);
    ctx.setTransform(1,0,0,1,0,0);
    setaDoRival(ctx);
    /* o editor pinta a malha e arrasta marcador: ali o boneco atrapalha */
    if(bonecos && T){
      /* a placa de vídeo perdeu o contexto (bonecos3 avisa por `ativo`):
         o disco volta e a briga não para */
      if(T.ativo === false){ desligarBonecos('contexto WebGL perdido'); return; }
      try{
        if(!ED.ativo) T.desenharDeCima(J, {escala, cw:cv.width, ch:cv.height, dt:dtQuadro});
        else T.limparDeCima();
      }catch(e){ registrarErro('bonecos', e); desligarBonecos('erro no desenho: '+(e && e.message)); }
      try{ desenharSobre(); }catch(e){ registrarErro('sobre', e); }
    }
  }

  /* =======================================================
     A MARCA DO LÍDER POR CIMA DE TUDO (pedido do dono, 08/09/2026)
     O anel e o nome do líder eram pintados na camada 2D, que fica
     POR BAIXO dos bonecos: no meio da briga os outros corpos cobriam
     a marca e não dava pra saber quem se controla. Agora a camada
     `djSobre` — o canvas que fica acima da 3D — recebe, a cada
     quadro, um anel duplo no pé, uma seta pulsando sobre a cabeça e
     o nome numa etiqueta escura. Só pra quem o jogador controla: o
     mesmo disco que a câmera segue (`focoDoZoom`). Densidade cheia,
     sem pixel.
     ======================================================= */
  let sobreCtx = null, sobreCv = null;
  function desenharSobre(){
    const sc = $('djSobre');
    if(!sc) return;
    if(sobreCv !== sc){ sobreCv = sc; sobreCtx = sc.getContext('2d'); }
    if(!sobreCtx) return;
    if(sc.width !== cv.width || sc.height !== cv.height){ sc.width = cv.width; sc.height = cv.height; }
    /* a caixa CSS acompanha a do canvas principal (no celular ele não
       ocupa o palco inteiro: a faixa fica em cima e o pad embaixo) */
    if(sc.hidden) sc.hidden = false;
    /* em retângulos de tela, relativos ao pai posicionado da camada: o
       offsetParent do canvas principal não é o mesmo em toda largura */
    const rc = cv.getBoundingClientRect();
    const rp = sc.offsetParent ? sc.offsetParent.getBoundingClientRect() : {left:0, top:0};
    const l = Math.round(rc.left - rp.left)+'px', t = Math.round(rc.top - rp.top)+'px';
    const w = Math.round(rc.width)+'px', h = Math.round(rc.height)+'px';
    if(sc.style.left!==l || sc.style.top!==t || sc.style.width!==w || sc.style.height!==h){
      sc.style.left=l; sc.style.top=t; sc.style.width=w; sc.style.height=h;
    }
    const c = sobreCtx;
    c.setTransform(1,0,0,1,0,0);
    c.clearRect(0,0,sc.width,sc.height);
    /* as festas da arquibancada (dono, 11/10/2026): por cima dos bonecos */
    if(J && J.festa && TO.diaJogo.festas){
      c.setTransform(escala.s,0,0,escala.s,escala.ox,escala.oy);
      try{ TO.diaJogo.festas.desenhar(c, J); }catch(e){ registrarErro('festas', e); }
      c.setTransform(1,0,0,1,0,0);
    }
    const f = focoDoZoom();
    if(!f || !f.vivo || ED.ativo) return;
    const s = escala.s;
    c.setTransform(s,0,0,s,escala.ox,escala.oy);
    const x=f.x, y=f.y, r=f.r||7;
    /* o anel amarelo e o halo no pé saíram (pedido do dono, 09/09/2026):
       ficam a seta e o nome */
    /* a seta pulsando sobre a cabeça, grande o bastante pra achar no bolo */
    const tt = (J && J.t) || 0, sobe = Math.sin(tt*5)*2;
    const ay = y - r - 25 + sobe, aw = 8, ah = 9.5;
    c.beginPath(); c.moveTo(x, ay+ah); c.lineTo(x-aw, ay); c.lineTo(x+aw, ay); c.closePath();
    c.fillStyle='#ffd35a'; c.fill();
    c.lineWidth = 1.8; c.strokeStyle='rgba(0,0,0,.85)'; c.stroke();
    /* o nome numa etiqueta escura; a letra tem teto pra não virar
       cartaz no zoom de 3,4× do celular */
    const nome = String(f.nome||'').toUpperCase();
    if(nome){
      const px = Math.max(9, Math.min(12, 33/s));
      c.font = `700 ${px}px "IBM Plex Mono",monospace`; c.textAlign='center'; c.textBaseline='middle';
      const tw = c.measureText(nome).width + 8, th = px + 5;
      const bx = x - tw/2, by = ay - th - 3;
      c.fillStyle='rgba(12,12,12,.82)';
      c.beginPath(); if(c.roundRect) c.roundRect(bx, by, tw, th, 2); else c.rect(bx, by, tw, th); c.fill();
      c.fillStyle='#ffd35a'; c.fillText(nome, x, by + th/2 + 0.5);
    }
    c.setTransform(1,0,0,1,0,0);
  }

  /* =======================================================
     A SETA DA BORDA (pedido do dono, 22/08/2026)

     Com a câmera perto, o bonde deles sai do quadro — e sem saber pra
     que lado correr o jogador anda em círculo. A seta encosta na borda
     do palco, no rumo do MIOLO do bonde inimigo (a média de quem ainda
     está de pé), e sai da tela no instante em que eles aparecem: seta
     apontando pra quem já se vê é enfeite.

     Desenhada em coordenada de TELA, depois de o mundo já ter sido
     pintado — por isso a matriz volta ao normal antes.
     ======================================================= */
  const MARGEM_SETA = 26;   // px de TELA entre a seta e a borda do palco
  /* onde a seta parou no último quadro (null = não teve seta). Serve de
     janela pra quem testa e pra quem depura: pixel não se pergunta. */
  let ultimaSeta = null;
  function corDoOutroBonde(){
    if(!J) return '#d9705f';
    const meu = C.ladoDoJogador(J);
    const b = (J.bondes_||[]).find(x=>x.lado !== meu);
    return (b && b.cor) || '#d9705f';
  }
  function setaDoRival(c){
    ultimaSeta = null;
    if(!J || J.fase === 'acabando' || ED.ativo) return;
    const eu = focoDoZoom();
    if(!eu) return;
    const meu = C.ladoDoJogador(J);
    let sx = 0, sy = 0, n = 0;
    for(const d of J.discos)
      if(d.vivo && d.lado !== meu){ sx += d.x; sy += d.y; n++; }
    if(!n) return;
    const alvo = {x: sx/n, y: sy/n};
    const px = alvo.x*escala.s + escala.ox, py = alvo.y*escala.s + escala.oy;
    /* já dá pra ver o miolo deles: a seta não tem o que dizer */
    if(px >= 0 && px <= c.canvas.width && py >= 0 && py <= c.canvas.height) return;

    const ex = eu.x*escala.s + escala.ox, ey = eu.y*escala.s + escala.oy;
    const dx = px - ex, dy = py - ey;
    const m = Math.hypot(dx, dy) || 1;
    /* caminha do disco do jogador na direção deles até bater na moldura */
    const L = MARGEM_SETA *
      (c.canvas.width / (cv.getBoundingClientRect().width || c.canvas.width));
    const W = c.canvas.width - L, H = c.canvas.height - L;
    let t = Infinity;
    if(dx > 0) t = Math.min(t, (W - ex)/dx);
    if(dx < 0) t = Math.min(t, (L - ex)/dx);
    if(dy > 0) t = Math.min(t, (H - ey)/dy);
    if(dy < 0) t = Math.min(t, (L - ey)/dy);
    if(!isFinite(t) || t < 0) return;
    const ax = U.limitar(ex + dx*t, L, W), ay = U.limitar(ey + dy*t, L, H);
    const ang = Math.atan2(dy, dx);
    ultimaSeta = {x:ax, y:ay, ang, alvo};

    /* O TAMANHO É DA TELA DE VERDADE, e não do buffer: o canvas tem
       1140 px de largura e aparece com 500 no celular, então uma seta
       desenhada em "pixels de buffer" chegaria ao dedo com menos da
       metade do tamanho. Aqui ela é medida em pixel de tela e
       convertida. */
    const k = c.canvas.width / (cv.getBoundingClientRect().width || c.canvas.width);
    c.save();
    c.translate(ax, ay);
    c.rotate(ang);
    c.scale(k, k);
    /* um disco escuro por baixo: a seta vive sobre telhado claro,
       asfalto e areia, e não pode sumir em nenhum dos três */
    c.fillStyle = 'rgba(0,0,0,.6)';
    c.beginPath(); c.arc(0, 0, 15, 0, 7); c.fill();
    c.fillStyle = corDoOutroBonde();
    c.strokeStyle = 'rgba(255,255,255,.9)';
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(13, 0); c.lineTo(-7, -10); c.lineTo(-3, 0); c.lineTo(-7, 10);
    c.closePath(); c.fill(); c.stroke();
    c.restore();
  }


  /* =======================================================
     A MIRA DA BOMBA
     A bomba não sai mais no aperto: o aperto abre a mira, e a mira é
     um arco do líder até onde a bomba vai cair, com o raio de dano
     desenhado no chão — no espírito do Angry Birds, a grosso modo.
     Três jeitos de apontar, todos caindo no mesmo `mira`:
       · mouse: E abre, o ponto segue o mouse, clique (ou E de novo) joga;
       · pad/toque: segura BOMBA e arrasta — o ponto anda com o dedo
         (1,5 px de cena por px de tela) — e solta pra jogar;
       · toque curto no BOMBA: abre a mira; o próximo toque na cena é
         onde ela cai.
     Esc cancela. Fora do alcance o ponto é puxado pra borda do
     alcance, que aparece tracejada em volta do líder. A cena de perto
     do tres.js continua jogando direto.

     NA CIDADE (o jogo 3D, o dono, 28/09/2026: "Adicione uma forma de
     mirar a bomba com o mouse no 3d"): o palco que sabe achar o ponto
     do tabuleiro debaixo do cursor (`T.pontoDaTela`) ganha a mesma
     mira — 3 (ou o BOMBA) abre, o alvo anda no chão com o mouse, o
     clique na cidade joga, 3 de novo joga, Esc ou o botão direito
     cancela. Quem desenha a mira no chão é o palco (lê `ponte.mira`);
     no pad, o arrasto do BOMBA vira pro rumo da câmera
     (`T.deltaDaTela`).
     ======================================================= */
  let mira=null;   // {x,y, arrasto:{x0,y0,mexeu}|null}
  /* o palco da cidade mira com o mouse (sem ele, a cena de perto joga direto) */
  const miraNoPalco = ()=> tres && T && typeof T.pontoDaTela === 'function';
  const liderVivo = ()=> J && J.discos.find(d=>d.lider&&d.vivo);
  function pontoAdiante(l){
    const a=P.alcanceBomba*0.55;
    return {x:l.x+Math.sin(l.rumo)*a, y:l.y+Math.cos(l.rumo)*a};
  }
  function limitarMira(){
    const l=liderVivo(); if(!l){ mira=null; return; }
    const dx=mira.x-l.x, dy=mira.y-l.y, d=Math.hypot(dx,dy);
    if(d>P.alcanceBomba){ mira.x=l.x+dx/d*P.alcanceBomba; mira.y=l.y+dy/d*P.alcanceBomba; }
  }
  function abrirMira(arrasto){
    if(!J) return false;
    if(tres && !miraNoPalco()){ C.arremessar(J,'bomba'); return false; }
    if(!C.podeArremessar(J,'bomba')){
      C.aviso(J, J.bombas<=0 ? _t('Sem bomba na mochila.') : _t('Bomba recarregando.'), '#e0b040');
      return false;
    }
    const l=liderVivo(); if(!l) return false;
    const ini = (!arrasto && ultimoMouse) ? ultimoMouse : pontoAdiante(l);
    mira={x:ini.x, y:ini.y, arrasto:arrasto||null};
    limitarMira();
    return true;
  }
  function moverMira(x,y){ if(!mira) return; mira.x=x; mira.y=y; limitarMira(); }
  function soltarBomba(){
    if(!mira) return;
    limitarMira();
    if(mira) C.arremessar(J,'bomba',{x:mira.x, y:mira.y});
    mira=null;
  }
  function cancelarMira(){ mira=null; }
  /* E: abre a mira; com ela aberta, joga */
  function alternarMira(){ if(mira) soltarBomba(); else abrirMira(null); }
  let ultimoMouse=null;

  function desenharMira(c){
    const l=liderVivo(); if(!l){ mira=null; return; }
    limitarMira(); if(!mira) return;
    const alc=P.alcanceBomba, raio=C.RAIO_BOMBA||92;
    const puls=0.5+0.5*Math.sin(performance.now()/140);
    c.save();
    /* até onde dá pra jogar */
    c.setLineDash([4,7]); c.lineWidth=1; c.strokeStyle='rgba(255,255,255,.22)';
    c.beginPath(); c.arc(l.x,l.y,alc,0,7); c.stroke();
    /* a zona onde ela cai */
    c.setLineDash([]);
    c.fillStyle=`rgba(226,80,40,${0.10+0.08*puls})`;
    c.beginPath(); c.arc(mira.x,mira.y,raio,0,7); c.fill();
    c.lineWidth=2; c.strokeStyle=`rgba(255,120,70,${0.7+0.3*puls})`; c.stroke();
    c.fillStyle=`rgba(226,40,30,${0.22+0.10*puls})`; c.beginPath(); c.arc(mira.x,mira.y,C.MIOLO_BOMBA||46,0,7); c.fill(); c.stroke();
    c.strokeStyle='rgba(255,220,90,.95)'; c.lineWidth=1.5;
    c.beginPath(); c.moveTo(mira.x-7,mira.y-7); c.lineTo(mira.x+7,mira.y+7);
    c.moveTo(mira.x+7,mira.y-7); c.lineTo(mira.x-7,mira.y+7); c.stroke();
    /* o arco: mesma altura aparente que a bomba voando usa (36 px) */
    c.setLineDash([5,4]); c.lineWidth=2; c.strokeStyle='rgba(255,220,90,.9)';
    c.beginPath();
    for(let i=0;i<=24;i++){
      const k=i/24;
      const x=l.x+(mira.x-l.x)*k, y=l.y+(mira.y-l.y)*k - Math.sin(k*Math.PI)*36;
      if(i) c.lineTo(x,y); else c.moveTo(x,y);
    }
    c.stroke();
    c.setLineDash([]);
    c.fillStyle='#c8562f'; c.beginPath(); c.arc(l.x,l.y-14,5,0,7); c.fill();
    /* a dica fica pequena, junto do ponto — o aviso grande do HUD é
       pra coisa que acontece, não pra instrução */
    c.font='bold 11px system-ui, sans-serif'; c.textAlign='center';
    c.fillStyle='rgba(0,0,0,.55)';
    const dica = mira.arrasto ? _t('solte pra jogar') : _t('clique · E joga · Esc cancela');
    const tw=c.measureText(dica).width+10;
    c.fillRect(mira.x-tw/2, mira.y+raio+6, tw, 16);
    c.fillStyle='#ffd35a'; c.fillText(dica, mira.x, mira.y+raio+18);
    c.restore();
  }

  /* converte posição do mouse para coordenada da cena */
  function paraCena(e){
    const r=cv.getBoundingClientRect();
    const x=((e.clientX-r.left)*(cv.width/r.width)  - escala.ox)/escala.s;
    const y=((e.clientY-r.top )*(cv.height/r.height)- escala.oy)/escala.s;
    return {x,y};
  }

  /* =======================================================
     HUD
     ======================================================= */
  const $=id=>document.getElementById(id);

  /* =======================================================
     A HUD ENCOLHE COM O PALCO (22/08/2026)

     Com a cena cabendo na tela, o palco de um celular deitado tem 553
     px de largura — e as três placas somam mais que isso: elas se
     montavam umas sobre as outras. Container query resolveria, mas
     `container-type:inline-size` tira a largura do palco das mãos do
     conteúdo, e é justamente do conteúdo (o canvas) que ela vem. Então
     a medida é feita aqui, uma vez por mudança de tamanho, e vira uma
     classe. */
  let palcoLargo = null;
  function medirPalco(){
    if(!cv) return;
    const pai = cv.parentElement;
    if(!pai) return;
    const l = Math.round(cv.getBoundingClientRect().width);
    if(l === palcoLargo) return;
    palcoLargo = l;
    pai.classList.toggle('hud-mini', l < 760);
    medirFaixa();
  }
  /* =======================================================
     UMA LINHA OU DUAS, MAS SEMPRE ALINHADA (correção do dono,
     22/08/2026)

     Deixar o `flex-wrap` decidir sozinho dava o pior dos dois mundos:
     a faixa quebrava onde calhava e a segunda linha nascia empurrada
     pra direita, com um vão escuro à esquerda. Alinhamento não é
     acidente.

     Então a quebra passa a ser uma DECISÃO: mede-se o que a faixa
     precisa (a soma dos três assuntos, cada um sem quebra por dentro)
     contra o que ela tem. Não coube, entra a classe `duas` e a faixa
     vira duas linhas inteiras — tempo e PM ocupando a primeira de
     ponta a ponta, o placar sozinho na segunda. Cada linha cheia, sem
     sobra de um lado só.
     ======================================================= */
  let faixaChave = null;
  /* (as duas medidas perguntam ao navegador o tamanho das coisas; quatro vezes por segundo basta, e na hora quando a janela muda) */
  let mediuFaixaEm = 0, mediuPadEm = 0;
  function medirFaixa(){
    const agora = performance.now();
    if(faixaChave && agora - mediuFaixaEm < 250) return;
    mediuFaixaEm = agora;
    const f = $('djFaixa');
    if(!f || !f.clientWidth) return;
    const pl = $('djPlacar');
    /* a conta só é refeita quando muda o que ela mede: a largura da
       faixa ou o texto do placar (nome novo, número que encolheu) */
    const bz = $('djBalanca');
    const chave = `${f.clientWidth}|${pl ? pl.textContent : ''}|${bz && !bz.hidden ? bz.textContent : ''}`;
    if(chave === faixaChave) return;
    faixaChave = chave;
    /* MEDIR É PERGUNTAR QUANTO PRECISA, e não quanto está ocupando: em
       linha única os assuntos se espremem pra caber e a soma daria
       sempre "coube"; em duas linhas a PM se estica e daria sempre
       "não coube" — a classe nunca mais sairia. Com `medindo` ninguém
       encolhe nem estica, e o transbordo diz a verdade. */
    f.classList.add('medindo');
    const precisa = f.scrollWidth > f.clientWidth;
    f.classList.remove('medindo');
    f.classList.toggle('duas', precisa);
  }
  /* =======================================================
     O PAD INTEIRO TEM DE CABER (correção do dono, 22/08/2026)

     Em pé, a tela tem 420 px e o pad pede mais: a fileira de ações
     cresceu (pedra, bomba, recuar, fugir, sair) e empurrou as
     formações 1–4 pra fora da tela — some o botão, some a formação. E
     como o número de ações MUDA com a cena (treta não tem pedra nem
     bomba), um corte fixo de largura acertaria numa cena e erraria na
     outra.

     Então é medida, e não chute: o que as duas colunas precisam contra
     o que a tela tem. Não cabendo lado a lado, as formações sobem pra
     uma linha só delas — a mesma régua da faixa lá em cima.
     ======================================================= */
  let padChave = null;
  /* O PAD É O RODAPÉ DA CENA (pedido do dono, 08/09/2026): uma linha
     só com os nove botões, embaixo do canvas e fora dele, e a bola de
     controle abaixo. Não há mais duas colunas pra medir — a linha
     divide a largura em partes iguais (mobile.css). A função fica
     porque é chamada do laço; não faz nada. */
  function medirPad(){ ajustarRotulosDoPad(); }
  /* o rótulo cabe ou o corpo desce: sem a fonte condensada carregada
     "DEFENDER" não entra em 38 px a 9 px, e rótulo cortado é botão sem
     nome. Mede uma vez por largura. */
  let rotulosChave = null;
  function ajustarRotulosDoPad(){
    const agora = performance.now();
    if(rotulosChave && agora - mediuPadEm < 250) return;
    mediuPadEm = agora;
    const pad = $('djPad');
    if(!pad || pad.hidden || !pad.clientWidth) return;
    const bts = [...pad.querySelectorAll('.pad-acoes .pad-bt')];
    if(!bts.length) return;
    const chave = pad.clientWidth + '|' + bts.length + '|' + bts.map(b=>b.textContent).join(',');
    if(chave === rotulosChave) return;
    rotulosChave = chave;
    for(const b of bts) b.style.fontSize = '';
    const corta = () => bts.some(b => b.scrollWidth > b.clientWidth);
    let tam = 9;
    while(corta() && tam > 6.5){ tam -= 0.5; for(const b of bts) b.style.fontSize = tam + 'px'; }
  }

  addEventListener('resize', ()=>{
    palcoLargo = null; faixaChave = null; padChave = null; rotulosChave = null; medirPalco();
  });

  function atualizarHUD(){
    if(!J) return;
    medirPalco();
    const el=id=>$(id);

    if(el('djRelogio')){
      /* a hora da cena: a da cidade, no palco 3D (`horaIni`, em minutos do
         dia, que o palco põe); nas cenas da foto, a noite de sempre, às 18h */
      const h0 = typeof J.horaIni === 'number' ? J.horaIni : typeof D.horaIni === 'number' ? D.horaIni : 18*60;
      const m=(h0+Math.floor(J.t*0.6))%1440;
      el('djRelogio').textContent=
        `${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
    }
    if(el('djBarraAlerta')) el('djBarraAlerta').style.width=J.alerta+'%';
    /* na furtiva a barra é o barulho (o que acorda a casa), não a PM */
    { const ra = el('djAlerta') && el('djAlerta').querySelector('.rot');
      if(ra){ const t = J.furtiva ? (J.acordou ? _t('ACORDOU') : _t('BARULHO')) : 'PM'; if(ra.textContent !== t) ra.textContent = t; }
      /* sem PM na cena (a sede, a festa) a barra da PM some: ali ela não mede nada */
      const ba = el('djAlerta'); if(ba){ const some = J.semPM && !J.furtiva; if(ba.style.display !== (some ? 'none' : '')) ba.style.display = some ? 'none' : ''; } }
    if(el('djBarraPressao')){
      const bp=Math.min(100,J.sobPressao/P.aguentaPM*100);
      el('djBarraPressao').style.width=bp+'%';
      /* a fita da pressão só existe quando existe pressão */
      const faixa = el('djBarraPressao').parentElement;
      if(faixa) faixa.style.opacity = bp>0 ? 1 : 0;
      const rot = el('djRotPressao');
      if(rot) rot.style.opacity=(J.fracPM>0.05||bp>0)?1:0.35;
    }

    const btP=el('djBtPedra'), btB=el('djBtBomba');
    /* cena sem armas (treta marcada): os botões de arremesso somem */
    if(btP) btP.style.display = J.semArmas ? 'none' : '';
    if(btB) btB.style.display = J.semArmas ? 'none' : '';
    if(btP && !J.semArmas){const r=C.restaCd(J,'pedra'); btP.disabled=r>0;
      btP.firstChild.textContent=(r>0?_t('Pedra {s}s', {s:r.toFixed(1)}):_t('Pedra'))+' ';}
    const btQ=el('djBtBater'); if(btQ) btQ.style.display = '';
    /* (a câmera só troca no palco 3D que tem duas: a reunião tem uma só) */
    const btV=el('djBtCamera');
    if(btV){ const v = tres && T && T.trocarCamera && (T.MODOS||[]).length > 1 ? '' : 'none'; if(btV.style.display !== v) btV.style.display = v; }
    if(btB && !J.semArmas){const r=C.restaCd(J,'bomba'); btB.disabled=J.bombas<=0||r>0;
      btB.firstChild.textContent=(r>0?_t('Bomba {s}s', {s:r.toFixed(1)}):_t('Bomba'))+' ';}
    if(el('djQtdBomba')) el('djQtdBomba').textContent=J.bombas;

    atualizarPad();
    atualizarComandos();

    const be=el('djBtEntrar');
    if(be) be.style.display = D.semSaida ? 'none' : '';
    if(be && !D.semSaida){
      const s = D.saida || SAIDA_PADRAO;
      if(entradaDeVerdade()){
        /* nos arredores a ordem vale sempre, inclusive no meio da briga:
           o botão não fica cinza esperando o líder chegar no portão */
        be.disabled = !!J.entrando;
        be.firstChild.textContent = (J.entrando ? _t('Indo pro portão')
                                                : _t('Entrar pelo portão')) + ' ';
      } else {
        const perto=!!C.noPortao(J); be.disabled=!perto;
        /* os textos da saída são dado da cena (dados/cenas.js): traduz aqui */
        be.firstChild.textContent=_t(perto?s.perto:s.longe)+' ';
      }
    }

    const cg=el('djCarga');
    if(cg){
      if(!J.rompido){cg.textContent='';cg.className='';}
      else if(J.cargaEm===null){
        /* sem tropa de choque: o que aperta é a PM que já estava na cena */
        cg.textContent = J.t<J.cargaAte ? _t('PM EM CIMA') : _t('LINHA RECOMPOSTA');
        cg.className = J.t<J.cargaAte ? 'quente' : '';
      }
      else if(!J.tropaVeio){
        cg.textContent=_t('TROPA CHEGA EM {s}s', {s:Math.max(0,J.cargaEm-J.t).toFixed(1)}); cg.className='quente';
      } else if(J.t<J.cargaAte){
        cg.textContent=_t('CARGA EM CURSO · {s}s', {s:Math.max(0,J.cargaAte-J.t).toFixed(0)}); cg.className='quente';
      } else {cg.textContent=_t('LINHA RECOMPOSTA'); cg.className='';}
    }

    if(el('djPlacar') && !J.reuniao){
      const ent=(J.entraram.mandante||0)+(J.entraram.visitante||0);
      /* O PLACAR FALA O NOME DAS TORCIDAS (pedido do dono, 18/08/2026):
         MANDANTE/VISITANTE é convenção interna dos lados, não coisa que
         se lê na rua. O nome vem do bonde do lado; no ataque ao bar o
         defensor não tem bonde e o nome é o da dona (rivalInfo). Só a
         bancada, que monta cena sem identidade, cai no rótulo antigo. */
      const nomeDoLado = lado=>{
        const b=(J.bondes_||[]).find(x=>x.lado===lado);
        if(b && b.nome) return b.nome;
        const nosso=(((J.bondes_||[]).find(x=>x.nossa))||{}).lado||'mandante';
        if(lado!==nosso && J.rivalInfo && J.rivalInfo.nome) return J.rivalInfo.nome;
        return lado==='mandante'?_t('MANDANTE'):_t('VISITANTE');
      };
      /* O PLACAR É UM PLACAR DE TRANSMISSÃO (pedido do dono,
         22/08/2026): duas linhas de time com a tarja da cor do bonde,
         o nome e o número de pé alinhado à direita, e embaixo uma fita
         fina com o resto. Antes eram quatro linhas de texto solto com
         cor no atributo `style` — parecia depuração, não TV.
         A COR SAI DO BONDE quando o bonde tem cor: o placar passa a
         casar com as camisas em campo, em vez de dois tons fixos. */
      /* A TARJA É A CAMISA (régua do dono, 22/08/2026): as três cores
         da torcida, e não uma. A primária no corpo da tarja, a
         secundária na borda de cima e a terciária na de baixo — é
         assim que a faixa de uma organizada é. Torcida de duas cores
         repete a que tem; de uma só, a tarja fica lisa. */
      const padraoDoLado = lado => lado==='mandante' ? '#c0392b' : '#2a5fa8';
      /* =====================================================
         CADA TORCIDA NA SUA LINHA (correção do dono, 22/08/2026)

         O placar mostrava UMA torcida por lado e somava o resto nela:
         no Castelão, os 30 da Jovem Garra Tricolor entravam na conta da
         TUF e a faixa dizia "Leões da TUF 187". Mas na arquibancada
         quem está lá são três torcidas, e cada uma responde pelo seu
         número.

         A conta sai do disco, que já sabe de que torcida é
         (`d.torcida`, posto em `nascerGrupo`), e a lista é montada com
         TODOS os discos, vivos ou não: torcida que foi inteira ao chão
         continua na faixa com zero. Sumir do placar seria a faixa
         contando outra história que a cena.
         ===================================================== */
      const ladoNosso = C.ladoDoJogador(J) || 'mandante', ladoDeles = ladoNosso === 'mandante' ? 'visitante' : 'mandante';
      const torcidasNaCena = ()=>{
        const fora = [];
        for(const d of J.aBordo && J.aBordo.length ? J.discos.concat(J.aBordo) : J.discos){
          const nome = d.torcida || nomeDoLado(d.lado);
          let g = fora.find(x=>x.nome === nome && x.lado === d.lado);
          if(!g) fora.push(g = {nome, lado:d.lado, n:0, total:0,
                                c1: d.cor || padraoDoLado(d.lado),
                                c2: d.cor2 || d.cor || padraoDoLado(d.lado),
                                c3: d.cor3 || d.cor2 || d.cor ||
                                    padraoDoLado(d.lado)});
          g.total++;
          if(d.vivo) g.n++;
        }
        /* a gente primeiro, como na barra NÓS | ELES (era o mandante: jogando fora, o placar e a barra ficavam
           trocados — 23/12/2026); dentro do lado, o maior */
        return fora.sort((a,b)=>
          (a.lado===ladoNosso?0:1) - (b.lado===ladoNosso?0:1) ||
          b.total - a.total);
      };
      const linhaDoTime = g =>
        `<div class="pl-time" style="--c1:${g.c1};--c2:${g.c2};--c3:${g.c3}">`+
          `<span class="pl-nome">${g.nome}</span>`+
          `<span class="pl-n">${g.n}</span></div>`;
      const rodape = [
        `<span class="pl-dado"><i>${_t('caídos')}</i>`+
        `${J.caidos[ladoNosso]}–${J.caidos[ladoDeles]}</span>`];
      /* "entraram" só existe onde há portão pra entrar */
      if(entradaDeVerdade())
        rodape.push(`<span class="pl-dado"><i>${_t('entraram')}</i>${ent}</span>`);
      /* NA FAIXA É TUDO UMA LINHA (22/08/2026): os dois times lado a
         lado e o resto emendado à direita, em vez do bloco de duas
         fileiras que a placa flutuante usava. */
      el('djPlacar').innerHTML=
        `<div class="pl-times">`+
        `${torcidasNaCena().map(linhaDoTime).join('')}</div>`+
        `<div class="pl-rodape">${rodape.join('')}`+
        `<span class="pl-clima ${J.paz?'calmo':'pesado'}">`+
        `<span class="rot-clima">${_t('clima')} </span>`+
        `${J.paz?_t('tranquilo'):_t('pesado')}</span></div>`;
      /* nome e número mudam de largura no meio da briga (10 → 9, um
         escalão que some): a conta da quebra é refeita junto */
      medirFaixa();
    }

    const av=el('djAviso');
    if(av){
      if(J.aviso && J.t<J.avisoAte){av.textContent=J.aviso.txt;av.style.color=J.aviso.cor;av.style.opacity=1;}
      else av.style.opacity=0;
    }

    atualizarHudDeBancada();
  }

  /* =======================================================
     A HUD QUE SÓ A BANCADA TEM

     Local, log, subrelógio e a tira de dicas saíram do palco do jogo:
     eram `hidden` no `index.html` e o `atualizarHUD` continuava
     escrevendo neles a sessenta quadros por segundo — elemento
     invisível que o código atualiza é dívida disfarçada.

     Na bancada eles são a razão de a bancada existir, então continuam
     lá. Os nós são resolvidos UMA vez por cena e o bloco inteiro sai do
     quadro quando não existem, em vez de quatro `if` que nunca dão em
     nada. */
  let hudBancada = null;
  function acharHudDeBancada(){
    const n = {sub:$('djSubrelogio'), local:$('djLocal'),
               log:$('djLog'), dica:$('djDica')};
    hudBancada = (n.sub || n.local || n.log || n.dica) ? n : null;
  }
  function atualizarHudDeBancada(){
    if(!hudBancada) return;
    const n = hudBancada;
    if(n.sub) n.sub.textContent = ED.ativo
      ? _t('editor de cena — jogo pausado')
      : (D.nome ? _t('na {lugar}', {lugar:_t(D.nome).toLowerCase()}) : _t('nos arredores'));
    /* nome e local são dado da cena (dados/cenas.js): traduz aqui */
    if(n.local) n.local.textContent = D.local ? _t(D.local) : _t('Nos arredores');
    if(n.log && n.log.dataset.n != String(J.log.length)){
      n.log.dataset.n = String(J.log.length);
      n.log.innerHTML = J.log.map(l=>`<div class="${l.cor}">${l.txt}</div>`).join('');
    }
    /* cena de invasão: enquanto a casa não acordou, isso é o que
       importa saber — e some no instante em que gritam lá dentro */
    const espera = D.gatilho && !J.acordou && D.gatilho.espera;
    if(n.dica) n.dica.innerHTML = ED.ativo
      ? _t('<kbd>F2</kbd> sair do editor')
      : C.comandosAtivos(J)
      ? _t('<kbd>WASD</kbd> líder · <kbd>1</kbd> pra cima · <kbd>2</kbd> segura · <kbd>3</kbd> corre (duas vezes) · <kbd>C</kbd> chamar · <kbd>E</kbd> mira da bomba (clique joga) · <kbd>espaço</kbd> pausa')
      : espera
      ? `<b style="color:var(--ouro)">${_t(espera).toUpperCase()}</b> · `+
        _t('<kbd>WASD</kbd> líder · <kbd>1</kbd>–<kbd>4</kbd> formação')
      : tres && miraNoPalco()
      ? _t('<kbd>WASD</kbd> líder (pra onde a câmera olha) · <kbd>Q</kbd> bater · <kbd>F</kbd> agarrar · <kbd>C</kbd> chamar · <kbd>2</kbd> pedra · <kbd>3</kbd> mira da bomba (clique joga) · <kbd>R</kbd> recuar · <kbd>X</kbd> fugir · <kbd>V</kbd> câmera · arrastar gira · roda aproxima')
      : tres
      ? _t('<kbd>WASD</kbd> líder (pra onde a câmera olha) · <kbd>Q</kbd> bater · <kbd>F</kbd> agarrar · <kbd>C</kbd> chamar · <kbd>2</kbd> pedra · <kbd>3</kbd> bomba · <kbd>R</kbd> recuar · <kbd>X</kbd> fugir · <kbd>V</kbd> câmera · arrastar gira · roda aproxima')
      : _t('<kbd>WASD</kbd> líder · <kbd>Q</kbd> bater · <kbd>F</kbd> agarrar · <kbd>C</kbd> chamar · <kbd>2</kbd> pedra · <kbd>3</kbd> mira da bomba (clique joga) · <kbd>R</kbd> recuar · <kbd>X</kbd> fugir · rodinha = zoom · <kbd>F2</kbd> editor de cena');
  }

  /* =======================================================
     BOTÕES E ENTRADA
     ======================================================= */
  /* a cena tem portão de estádio de verdade? só os arredores. Na
     arquibancada (estadio-*) o mesmo botão é a SAÍDA pelo túnel, com
     os textos que a cena declara. */
  const entradaDeVerdade = () => !A.D.id || A.D.id === 'arredores';

  function montarBotoes(){
    const cf=$('djFormacoes');
    if(cf && !cf.childElementCount && Object.keys(C.FORMACOES).length > 1){
      for(const [id,f] of Object.entries(C.FORMACOES)){
        const b=document.createElement('button');
        b.className='form-btn'; b.dataset.f=id;
        b.innerHTML=`${_t(f.nome)}<small>${f.tecla}</small>`;
        b.onclick=()=>{J.form=id;atualizarBotoes();};
        cf.appendChild(b);
      }
    }
    const liga=(id,fn)=>{const e=$(id); if(e) e.onclick=fn;};
    liga('djBtPedra', ()=>C.arremessar(J,'pedra'));
    liga('djBtBomba', alternarMira);
    liga('djBtBater', ()=>{ if(J) C.bater(J, liderVivo(), null, true); });
    liga('djBtRecuar',()=>{C.alternarRecuo(J);atualizarBotoes();});
    liga('djBtPostura',()=>{ if(J && !J.reuniao){ C.alternarPostura(J); atualizarBotoes(); } });
    liga('djBtFugir', mandarCorrer);
    liga('djBtCamera', trocarCamera3d);
    liga('djVelocidade', alternarVelocidade);
    liga('djBtEntrar', mandarEntrarOuSair);
  }
  /* =======================================================
     OS TRÊS COMANDOS NA TELA (23/11/2026)
     Nas brigas o painel de baixo vira três botões grandes — Pra cima,
     Segura, Corre —, a pausa e, nos arredores, a ordem de entrar; na
     faixa de cima, a barra de quem está ganhando e, com a PM no meio,
     quantos metros faltam pra ela acabar de afastar os dois (ou o aviso do vão no cordão).
     Some o resto: bater, pedra, bomba, postura, recuar, fugir e o pad
     do celular (`#djPalco.comandos`, jogo.css).
     ======================================================= */
  let corrArmadaEm = -9;
  const CORRE_ARMADO = 2200;
  /* OS ÍCONES DOS BOTÕES (dono, 28/12/2026: a HUD "nesse formato", com "a identidade visual do jogo"): traço nosso, na cor do botão */
  const icone = d => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICONES = {
    pracima: icone('<path d="M5 12l7-7 7 7M5 19l7-7 7 7"/>'),
    segura:  icone('<path d="M12 3l7.5 2.8v5.4c0 4.9-3.1 8-7.5 9.8-4.4-1.8-7.5-4.9-7.5-9.8V5.8z"/><path d="M8.5 12h7"/>'),
    corre:   icone('<circle cx="15.5" cy="4.2" r="1.9"/><path d="M8 9.5l4-2 3 2.5 3.5.5M12 7.5l-1.5 6 4 2.5v5M10.5 13.5l-2 4H4.5"/>'),
    bater:   icone('<path d="M6.5 11V8.5a1.5 1.5 0 013 0V7a1.5 1.5 0 013 0v.2a1.5 1.5 0 013 0v1.3a1.5 1.5 0 013 0V14a6 6 0 01-6 6h-1a5 5 0 01-5-5v-2.5A1.5 1.5 0 018 11h4.5a1.5 1.5 0 010 3H10M9.5 8.5V11M12.5 7.2V11M15.5 8.5V11"/>'),
    chamar:  icone('<path d="M4 10v4h3l8 4V6l-8 4zM18 9a4 4 0 010 6M8 14.5l1 5h2.2l-.9-4"/>'),
    bomba:   icone('<circle cx="10.5" cy="14.5" r="6"/><path d="M15 10l2-2M17 8c.6-2.2 2-1 3.5-3.5M7.5 13a3.5 3.5 0 012-2"/>'),
    entrar:  icone('<path d="M13 4h6v16h-6M4 12h10M10.5 8.5L14 12l-3.5 3.5"/>')
  };
  /* até onde os botões sobem, em px da janela: o APERTO e o AGORA ficam acima deles no celular em pé; nas telas largas os botões moram nos
     cantos e o meio de baixo é livre */
  function topoDosBotoes(){
    const palco = $('djPalco'), pr = palco.getBoundingClientRect(); if(pr.width > pr.height) return pr.bottom;
    let m = pr.bottom; for(const x of palco.querySelectorAll('#djCmd .cmd:not(.cmd-pausa), #djPad .pad-bola, #djPad .pad-bt')){ const q = x.getBoundingClientRect(); if(q.height) m = Math.min(m, q.top); }
    return m;
  }
  /* quanto da altura da cena os botões cobrem embaixo, no celular em pé (0 a 1): a câmera do palco 3D sobe a briga pra parte livre */
  let cobertoEm = -9, coberto = 0;
  function cobertoEmbaixo(){
    const t = performance.now(); if(t - cobertoEm < 400) return coberto; cobertoEm = t;
    const palco = $('djPalco'); if(!palco || !palco.classList.contains('comandos')) return coberto = 0;
    const pr = palco.getBoundingClientRect(); return coberto = pr.height ? Math.max(0, Math.min(0.45, (pr.bottom - topoDosBotoes()) / pr.height)) : 0;
  }
  function montarPainelDeComandos(){
    const palco = $('djPalco');
    if(!palco) return null;
    let p = $('djCmd');
    if(!p){
      p = document.createElement('div');
      p.id = 'djCmd'; p.hidden = true;
      const bt = (c, rot, tecla) => `<button class="cmd cmd-${c}" data-c="${c}">${ICONES[c] || ''}<span>${rot}</span><small>${tecla}</small></button>`;
      /* (O JOYSTICK DE VOLTA, 13/12/2026: Chamar e Bomba, as duas ações
         que o líder guardou; no celular elas ficam no pad, junto da bola) */
      p.innerHTML = bt('entrar', _t('Entrar pelo portão'), 'enter') +
                    '<div class="cmd-grade">' + bt('pracima', _t('Pra cima'), '1') + bt('segura', _t('Segura'), '2') + bt('corre', _t('Corre'), '3') +
                    bt('chamar', _t('Chamar'), 'C') + bt('bomba', _t('Bomba'), 'E') + bt('bater', _t('Bater'), 'Q') + '</div>' +
                    bt('pausa', '❚❚', _t('espaço'));
      p.addEventListener('click', e => { const b = e.target.closest('button[data-c]'); if(b && b.dataset.c !== 'bater') tocarComando(b.dataset.c); });
      /* (o bater responde no toque, não na soltura: é ele que se aperta em sequência) */
      p.addEventListener('pointerdown', e => { const b = e.target.closest('button[data-c="bater"]'); if(b && !b.disabled){ e.preventDefault(); tocarComando('bater'); } });
      palco.appendChild(p);
    }
    const fx = $('djFaixa');
    if(!$('djBalanca') && fx){
      const bz = document.createElement('div');
      bz.id = 'djBalanca'; bz.className = 'fx fx-balanca'; bz.hidden = true;
      bz.innerHTML = '<span class="rot nos"></span><div class="barra"><i></i></div><span class="rot eles"></span><em class="pm-segura"></em>';
      fx.insertBefore(bz, $('djPlacar') || null);
    }
    return p;
  }
  /* as duas cores da barra: a mais forte de cada torcida (branco quase
     toda torcida tem, e a barra virava uma faixa branca só) e, se der a
     mesma dos dois lados, a outra cor de quem está do lado de lá */
  function coresDaBalanca(J, meu){
    const rgb = c => { const h = String(c || '').replace('#',''); if(!/^[0-9a-f]{6}$/i.test(h)) return null;
      return [parseInt(h.slice(0,2),16), parseInt(h.slice(2,4),16), parseInt(h.slice(4,6),16)]; };
    const luz = c => { const v = rgb(c); return v ? (v[0]*299 + v[1]*587 + v[2]*114)/1000 : 255; };
    const perto = (a, b) => { const x = rgb(a), y = rgb(b); return !x || !y || Math.hypot(x[0]-y[0], x[1]-y[1], x[2]-y[2]) < 90; };
    const doLado = l => { const d = J.discos.find(o => (l === meu ? o.lado === meu : o.lado !== meu) && o.cor);
      const cs = d ? [d.cor, d.cor2, d.cor3].filter(c => rgb(c)) : [];
      return cs.slice().sort((a, b) => luz(a) - luz(b)); };
    const n = doLado(meu), e = doLado('eles');
    const nos = n.find(c => luz(c) < 200) || n[0] || '#d9a441';
    const eles = e.find(c => luz(c) < 200 && !perto(c, nos)) || e.find(c => !perto(c, nos)) || (perto('#c94f3d', nos) ? '#2a5fa8' : '#c94f3d');
    return [nos, eles];
  }
  function tocarComando(c){
    if(!J) return;
    if(c === 'pausa'){ alternarPausa(); return; }
    if(c === 'entrar'){ if(entradaDeVerdade()) mandarEntrarOuSair(); return; }
    if(c === 'bater'){ const l = liderVivo(); if(l && !pausado && !C.emFuga(J)) C.bater(J, l, null, true); return; }
    if(c === 'chamar'){ if(!C.emFuga(J)) C.chamar(J, C.ladoDoJogador(J)); atualizarComandos(); return; }
    if(c === 'bomba'){ if(!C.emFuga(J)) alternarMira(); atualizarComandos(); return; }
    if(c === 'corre' && J.comando !== 'corre' && !C.emFuga(J)){
      /* correr não tem volta: o botão pede o segundo toque */
      const agora = performance.now();
      if(agora - corrArmadaEm > CORRE_ARMADO){
        corrArmadaEm = agora;
        C.aviso(J, _t('CORRER? Toque de novo pra confirmar'), '#d9705f');
        atualizarComandos(); return;
      }
    }
    corrArmadaEm = -9;
    if(C.darComando(J, c) && c === 'corre') marcarFugaNoPad();
    atualizarComandos();
  }
  function alternarPausa(){
    if(!J || !C.comandosAtivos(J)) return;
    pausado = !pausado;
    /* (o aviso fica na tela enquanto o relógio da cena está parado) */
    if(pausado) C.aviso(J, _t('PAUSA'), '#f0d68a'); else J.avisoAte = J.t + 0.2;
    atualizarComandos();
  }
  /* O APERTO NA TELA: o que fazer, quanto já foi e quanto tempo resta. O cartão inteiro é botão (no celular aperta nele) */
  function desenharAperto(){
    const a = J && J.aperto, palco = $('djPalco');
    let e = $('djAperto');
    if(!a){ if(e && !e.hidden) e.hidden = true; return; }
    if(!e){
      if(!palco) return;
      e = document.createElement('button'); e.id = 'djAperto'; e.type = 'button';
      e.innerHTML = '<b></b><span></span><i class="feito"><u></u></i><i class="tempo"><u></u></i>';
      e.addEventListener('pointerdown', ev => { ev.preventDefault(); if(J && J.aperto && !pausado) C.bater(J, J.aperto.l, null, true); });
      palco.appendChild(e);
    }
    e.hidden = false;
    if(e._a !== a){
      e._a = a; e._n = -1;
      e.children[0].textContent = a.tipo === 'soltar' ? _t('TE AGARRARAM!') : a.tipo === 'levantar' ? _t('VOCÊ CAIU!') : a.tipo === 'pano' ? _t('PUXA O PANO!') : _t('PEGOU ELE!');
      const bb = document.querySelector('#djCmd .cmd-bater');
      /* (o pad existe no PC também: é o dedo se o Bater está no pad ou a tela é de toque) */
      const dedo = !!(bb && !bb.offsetParent) || !!(window.matchMedia && matchMedia('(hover: none)').matches);
      /* acima dos botões, seja qual for a altura deles */
      e.style.bottom = Math.round(palco.getBoundingClientRect().bottom - topoDosBotoes() + (dedo ? 14 : 70)) + 'px';
      e.children[1].textContent = a.tipo === 'soltar' ? (dedo ? _t('Toque sem parar pra se soltar') : _t('Aperte Q sem parar pra se soltar'))
        : a.tipo === 'levantar' ? (dedo ? _t('Toque sem parar pra levantar') : _t('Aperte Q sem parar pra levantar'))
        : a.tipo === 'pano' ? (a.F.puxada && a.F.puxada.b === a.l ? (dedo ? _t('Toque sem parar pra não largar') : _t('Aperte Q sem parar pra não largar'))
                                                                  : (dedo ? _t('Toque sem parar pra tomar') : _t('Aperte Q sem parar pra tomar')))
        : (dedo ? _t('Toque sem parar pra derrubar') : _t('Aperte Q sem parar pra derrubar'));
    }
    if(e._n !== a.feitos){
      e._n = a.feitos; e.children[2].firstChild.style.width = Math.min(100, a.feitos/a.precisa*100).toFixed(0) + '%';
      e.classList.toggle('bate', a.feitos % 2 === 1);
    }
    e.children[3].firstChild.style.width = Math.max(0, (a.ate - J.t)/a.dur*100).toFixed(1) + '%';
  }
  /* =======================================================
     COMO VAI SER O BOTE (dono, 23/12/2026): a tela antes da briga que é nossa — a forma e o sinal. O que o plano
     da semana já disse (`config.bote`) vale sem perguntar; a última escolha abre marcada. A briga espera.
     ======================================================= */
  let escolhendo = false, ultimoBote = {forma:'junto', sinal:'mando'};
  /* o desenho de cada forma: a rua de cima, nós em amarelo e eles em vermelho */
  const DESENHO_BOTE = (() => {
    const n = (x,y,w=16,h=16,op=1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#f0d68a" opacity="${op}"/>`;
    const e = (x,y,w=16,h=16) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#d9705f"/>`;
    const s = d => `<path d="${d}" fill="none" stroke="#f0ede4" stroke-width="2" marker-end="url(#btSeta)"/>`;
    const v = d => `<path d="${d}" fill="none" stroke="#d9705f" stroke-width="2" stroke-dasharray="4 3"/>`;
    const casa = (x,y,w,h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#55524a"/>`;
    const cx = c => `<svg viewBox="0 0 120 56" aria-hidden="true"><defs><marker id="btSeta" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L8 4L0 8z" fill="#f0ede4"/></marker></defs><rect width="120" height="56" rx="4" fill="#2b2a27"/>${c}</svg>`;
    return {
      junto:   cx(n(12,16,24,24)+e(84,16,24,24)+s('M42 28H76')),
      pontas:  cx(n(8,20)+n(96,20)+e(50,16,20,24)+s('M28 28H44')+s('M92 28H76')),
      tocaia:  cx(casa(38,0,34,18)+n(8,30)+n(50,2,14,12,.75)+e(88,26,20,24)+s('M28 38H80')+s('M68 12Q92 10 96 22')),
      esquina: cx(casa(0,0,34,30)+casa(62,0,58,30)+n(39,4,18,20,.75)+e(90,34)+v('M88 42H20')+s('M48 27V36')),
      rabeira: cx(casa(0,0,34,30)+casa(62,0,58,30)+n(39,4,18,20,.75)+e(12,35,14,14)+e(30,35,14,14)+e(56,35,14,14)+s('M52 26L60 33')),
      bomba:   cx(n(8,16,20,24)+e(84,16,24,24)+`<circle cx="84" cy="28" r="17" fill="none" stroke="#e8a04a" stroke-width="2"/><circle cx="84" cy="28" r="8" fill="#e8a04a"/>`+s('M34 20Q56 2 74 20'))
    };
  })();
  function perguntarBote(){
    const velho = $('djBote'); if(velho) velho.hidden = true;
    const agora = $('djAgora'); if(agora) agora.hidden = true;
    if(!C.cabeBote(J)) return;
    const plano = config.bote;
    /* (o lugar não deixa a forma do plano: pergunta de novo) */
    if(plano && plano.forma && !C.travaDoBote(J, plano.forma) && C.lugarDaForma(J, plano.forma)){ C.armarBote(J, plano.forma, plano.sinal); return; }
    escolhendo = true; document.body.classList.add('no-bote');
    /* (quem abriu a cena ainda diz quem atacou quem logo depois de montar: a pergunta sai no quadro seguinte) */
    const este = J;
    requestAnimationFrame(() => { if(J !== este) return; if(!C.cabeBote(J) || !$('djPalco')){ escolhendo = false; document.body.classList.remove('no-bote'); return; } desenharBote(); });
  }
  function desenharBote(){
    const palco = $('djPalco'); let e = $('djBote');
    if(!e){
      e = document.createElement('div'); e.id = 'djBote'; e.setAttribute('role', 'dialog');
      e.addEventListener('click', ev => {
        const b = ev.target.closest('button'); if(!b || b.disabled) return;
        if(b.dataset.f) ultimoBote.forma = b.dataset.f; else if(b.dataset.s) ultimoBote.sinal = b.dataset.s;
        else { escolherBote(); return; }
        desenharBote();
      });
      palco.appendChild(e);
    }
    const travaDaForma = id => C.travaDoBote(J, id) || (C.lugarDaForma(J, id) ? '' : _t('este lugar não deixa'));
    if(travaDaForma(ultimoBote.forma)) ultimoBote.forma = 'junto';
    const f = C.BOTES.find(x=>x.id === ultimoBote.forma), rola = e.scrollTop;
    e.innerHTML = `<h3>${_t('Como vai ser o bote?')}</h3><div class="formas">` + C.BOTES.map(b => { const t = travaDaForma(b.id);
        return `<button data-f="${b.id}" class="${b.id === f.id ? 'on' : ''}"${t ? ' disabled' : ''}>${DESENHO_BOTE[b.id]}<b>${_t(b.nome)}</b><small>${t || _t(b.nota)}</small></button>`; }).join('') + '</div>' +
      `<div class="pe">` + (f.sinal ? `<span class="rot">${_t('O sinal')}</span><button data-s="mando" class="${ultimoBote.sinal === 'mando' ? 'on' : ''}">${_t('Eu mando')}</button><button data-s="auto" class="${ultimoBote.sinal === 'auto' ? 'on' : ''}">${_t('Sozinho, na hora boa')}</button>` : '') +
      `<button class="vai">${_t('Começar')}</button></div>`;
    e.hidden = false; e.scrollTop = rola;
  }
  function escolherBote(){
    const e = $('djBote'); if(e) e.hidden = true;
    escolhendo = false; document.body.classList.remove('no-bote'); if(J) C.armarBote(J, ultimoBote.forma, ultimoBote.sinal);
    ant = performance.now(); atualizarComandos();
  }
  /* O SINAL: o botão grande, enquanto tem gente escondida esperando */
  function desenharAgora(){
    const B = J && J.bote, mostra = !!(B && B.fase === 'espera' && B.sinal === 'mando' && J.fase === 'ativo' && !escolhendo), palco = $('djPalco');
    let e = $('djAgora');
    if(!mostra){ if(e && !e.hidden) e.hidden = true; return; }
    if(!e){
      if(!palco) return;
      e = document.createElement('button'); e.id = 'djAgora'; e.type = 'button';
      e.addEventListener('pointerdown', ev => { ev.preventDefault(); if(J && !pausado) C.soltarBote(J); });
      palco.appendChild(e);
    }
    if(e._J !== J){
      e._J = J; const dedo = !!(window.matchMedia && matchMedia('(hover: none)').matches);
      e.innerHTML = `<b>${_t('AGORA!')}</b><span>${B.forma === 'tocaia' ? _t('solta a outra metade') : B.forma === 'rabeira' ? _t('espera a frente deles passar') : _t('espera eles chegarem perto')}${dedo ? '' : ' · G'}</span>`;
      e.style.bottom = Math.round(palco.getBoundingClientRect().bottom - topoDosBotoes() + 14) + 'px';
    }
    if(e.hidden) e.hidden = false;
  }
  function atualizarComandos(){
    if(!J) return;
    desenharAperto(); desenharAgora();
    const on = C.comandosAtivos(J);
    const palco = $('djPalco');
    if(palco && palco.classList.contains('comandos') !== on) palco.classList.toggle('comandos', on);
    const p = $('djCmd') || (on ? montarPainelDeComandos() : null);
    const bz = $('djBalanca');
    if(p && p.hidden === on) p.hidden = !on;
    if(bz && bz.hidden === on) bz.hidden = !on;
    if(!on){ pausado = false; return; }
    if(!p) return;
    const meu = C.ladoDoJogador(J);
    const correu = J.comando === 'corre' || C.emFuga(J) || !!(J.debandou && J.debandou[meu]);
    const armada = performance.now() - corrArmadaEm < CORRE_ARMADO;
    for(const b of p.querySelectorAll('button[data-c]')){
      const c = b.dataset.c, rot = b.querySelector('span');
      if(c === 'pausa'){ b.classList.toggle('on', pausado); const t = pausado ? '▶' : '❚❚'; if(rot.textContent !== t) rot.textContent = t; continue; }
      if(c === 'entrar'){
        const vale = entradaDeVerdade() && !D.semSaida;
        if(b.style.display !== (vale ? '' : 'none')) b.style.display = vale ? '' : 'none';
        b.disabled = !!J.entrando || correu || J.fase !== 'ativo';
        continue;
      }
      if(c === 'bater'){ b.disabled = J.fase !== 'ativo' || correu; continue; }
      if(c === 'chamar'){
        const falta = Math.ceil(((J.chamouEm && J.chamouEm[meu]) ?? -99) + C.CD_CHAMAR - J.t);
        const t = falta > 0 ? _t('{s}s', {s:falta}) : 'C';
        const sm = b.querySelector('small'); if(sm && sm.textContent !== t) sm.textContent = t;
        b.disabled = J.fase !== 'ativo' || correu || falta > 0;
        continue;
      }
      if(c === 'bomba'){
        const r = C.restaCd(J, 'bomba');
        const t = r > 0 ? _t('{s}s', {s:Math.ceil(r)}) : '×' + J.bombas + ' · E';
        const sm = b.querySelector('small'); if(sm && sm.textContent !== t) sm.textContent = t;
        if(b.style.display !== (J.semArmas ? 'none' : '')) b.style.display = J.semArmas ? 'none' : '';
        b.classList.toggle('on', !!mira);
        b.disabled = J.fase !== 'ativo' || correu || J.bombas <= 0 || r > 0;
        continue;
      }
      b.classList.toggle('on', J.comando === c || (c === 'corre' && correu));
      b.classList.toggle('armado', c === 'corre' && armada && !correu);
      b.disabled = J.fase !== 'ativo' || correu;
    }
    if(bz){
      const s = C.balancaDaBriga(J);
      const i = bz.querySelector('i');
      if(i) i.style.width = (50 + s*50).toFixed(1) + '%';
      if(bz._J !== J){
        bz._J = J;
        const cb = coresDaBalanca(J, meu);
        bz.style.setProperty('--cor-nos', cb[0]);
        bz.style.setProperty('--cor-eles', cb[1]);
        bz.querySelector('.nos').textContent = _t('NÓS');
        bz.querySelector('.eles').textContent = _t('ELES');
      }
      const em = bz.querySelector('.pm-segura'), ap = J.aparta;
      const faltam = ap ? Math.ceil((C.ALCANCE_BOMBA() + C.APARTA.alem - (ap.vaoDosLados||0))/13) : 0;
      const txt = !ap || ap.quietoDesde == null || J.fase !== 'ativo' ? '' : ap.brecha ? _t('VÃO NO CORDÃO')
        : ap.fase !== 'dispersa' ? _t('PM NO MEIO')
        : faltam > 0 ? _t('PM dispersa · faltam {n} m', {n:faltam}) : _t('PM DISPERSA');
      if(em.textContent !== txt) em.textContent = txt;
    }
  }
  /* O botão e o ENTER fazem a MESMA coisa.
     Antes o atalho tinha caminho próprio — `noPortao` e encerra —, e
     enquanto o portão do jogador estava selado isso nunca rodava, então
     ninguém viu. Com a rota aberta, apertar ENTER nos arredores voltaria
     a acabar a cena com o líder entrando sozinho, que é exatamente o que
     a ordem de entrar veio corrigir. */
  function mandarEntrarOuSair(){
    /* a reunião acaba pelo botão de encerrar (fase B): o portão não é
       saída de reunião, e o pad do celular também chega por aqui */
    if(J && J.reuniao) return;
    /* na festa a saída é o botão da faixa de cima */
    if(J && J.festaAniv && !J.brigaFesta) return;
    if(D.semSaida) return;
    const s = D.saida || SAIDA_PADRAO;
    /* NOS ARREDORES O BOTÃO É UMA ORDEM.
       Todo mundo caminha pro próprio portão e a cena fecha quando
       todos entraram — quem encerra é `conferirEntrada`, no combate.
       Nas outras cinco cenas não há portão pra entrar: ali o mesmo
       botão continua sendo a SAÍDA da cena, com o líder no ponto e os
       textos que a cena declara. */
    if(entradaDeVerdade()){
      if(!C.mandarEntrar(J)) C.logar(J, _t('Não sobrou ninguém pra entrar.'), 'p');
      atualizarBotoes();
      return;
    }
    if(!C.noPortao(J)){ C.logar(J, _t(s.dica), 'p'); return; }
    const l=J.discos.find(d=>d.lider&&d.vivo);
    if(l) C.entrarNoEstadio(J, l);
    /* o motivo vai pra tela de relatório já na língua do jogo */
    encerrar(_t(s.feito), {objetivo:true});
  }
  /* A ORDEM DE CORRER, do botão e da tecla F: quem manda é o combate,
     aqui só se pinta o que sobrou de escolha. */
  function mandarCorrer(){
    if(!J) return;
    if(!C.mandarFugir(J)) C.logar(J, _t('Não sobrou ninguém pra correr.'), 'p');
    atualizarBotoes();
    marcarFugaNoPad();
  }
  function atualizarBotoes(){
    U.$$('.form-btn').forEach(b=>b.classList.toggle('on', b.dataset.f===J.form));
    /* A POSTURA DO BONDE (16/10/2026): o botão diz a de agora */
    const bp=$('djBtPostura');
    if(bp && J){
      bp.innerHTML = `${_t(C.NOME_POSTURA[J.postura] || 'Massacrar')} <b>${tres ? 'B' : 'V'}</b>`;
      bp.style.borderColor = J.postura !== 'massacrar' ? 'var(--ouro)' : '#3d3d39';
      bp.style.color = J.postura !== 'massacrar' ? 'var(--ouro)' : 'var(--texto)';
      bp.style.display = J.reuniao ? 'none' : '';
    }
    const br=$('djBtRecuar');
    if(br&&br.firstChild){
      br.firstChild.textContent=(J.recuando?_t('Voltar pra briga'):_t('Recuar'))+' ';
      br.style.borderColor=J.recuando?'var(--ouro)':'#3d3d39';
      br.style.color=J.recuando?'var(--ouro)':'var(--texto)';
    }
    /* dada a ordem, não há o que desfazer: o bonde já virou as costas.
       Os botões de briga apagam junto, senão ficam prometendo pedra e
       recuo pra quem está correndo. */
    const correndo = C.emFuga(J);
    for(const id of ['djBtFugir','djBtRecuar','djBtPedra','djBtBomba','djBtBater','djBtPostura']){
      const b = $(id);
      if(b){ b.disabled = correndo; b.classList.toggle('gasto', correndo); }
    }
  }
  function marcarFugaNoPad(){
    const pad = $('djPad');
    if(!pad || !J) return;
    const correndo = C.emFuga(J);
    pad.querySelectorAll('.pad-x, .pad-r, .pad-2, .pad-3, .pad-q, .pad-f, .pad-c').forEach(b=>{
      b.disabled = correndo; b.classList.toggle('gasto', correndo);
    });
  }

  /* =======================================================
     OS SLIDERS SÃO DA BANCADA, E O "NOVA NOITE" VAI COM ELES

     O botão era anexado a `cs.parentElement`, e no jogo o pai do
     `#djSliders` é o próprio `#djPalco`: os sliders sumiam porque o
     painel estava `hidden`, e o botão ficava plantado no meio da cena.
     Remontar a noite é o ponto da bancada; no jogo a noite é uma só, e
     recomeçá-la não quer dizer nada.
     ======================================================= */
  function montarSliders(){
    const cs=$('djSliders');
    if(!cs || cs.hidden || cs.childElementCount) return;
    if(getComputedStyle(cs).display === 'none') return;
    const LISTA=[
      ['efetivo',_t('Efetivo mandante'),6,120,2,v=>v],
      ['efetivoRival',_t('Efetivo visitante'),6,120,2,v=>v],
      ['velocidade',_t('Velocidade'),30,160,2,v=>v],
      ['dano',_t('Intensidade do dano'),0.5,3,0.1,v=>v.toFixed(1)+'×'],
      ['vidaGrade',_t('Resistência da grade'),150,900,25,v=>v],
      ['forcaPM',_t('Força do cassetete'),10,60,2,v=>v],
      ['debandada',_t('Debandada em'),20,80,5,v=>v+'%'],
      ['atrasoCarga',_t('Demora da carga'),0,20,1,v=>v+'s'],
      ['tropaCarga',_t('Tropa de choque'),2,16,1,v=>_t('{n} PM', {n:v})],
      /* a barra enche nesse tempo de pressão; ela não recua mais o bonde
         sozinho — quem recua é o jogador, ou a debandada por baixas */
      ['aguentaPM',_t('Tempo pra barra de pressão encher'),3,20,1,v=>v+'s'],
      ['chancePaz',_t('Chance de noite tranquila'),0,100,5,v=>v+'%'],
      ['cdPedra',_t('Recarga da pedra'),0.5,6,0.1,v=>v.toFixed(1)+'s'],
      ['alcancePedra',_t('Alcance da pedra'),80,320,10,v=>v+'px'],
      /* o relógio da cena anda 0,6 min por segundo: 150 min são 4 min
         de espera até o pessoal entrar. Baixar isto é o jeito de ver a
         noite tranquila inteira sem esperar a noite inteira. */
      ['minutosAteJogo',_t('Falta pro jogo'),10,240,10,v=>v+' min']
    ];
    for(const [k,rot,mi,ma,pa,fmt] of LISTA){
      const d=document.createElement('div'); d.className='slider';
      d.innerHTML=`<label>${rot}<b>${fmt(P[k])}</b></label>
        <input type="range" min="${mi}" max="${ma}" step="${pa}" value="${P[k]}">`;
      const i=d.querySelector('input');
      i.oninput=()=>{P[k]=parseFloat(i.value); d.querySelector('b').textContent=fmt(P[k]);};
      cs.appendChild(d);
    }
    const b=document.createElement('button');
    b.className='acao-btn'; b.style.marginTop='6px';
    b.textContent=_t('Nova noite');
    b.onclick=novaNoite;
    cs.parentElement.appendChild(b);
  }

  /* =======================================================
     O PAD DE TOQUE (só em tela estreita)

     No celular não dá pra apertar tecla com o jogo rodando. O pad NÃO
     implementa lógica nenhuma: cada botão escreve no MESMO objeto
     `teclas` que o teclado alimenta, e as ações de uma tecolada só (Q, E,
     R, formação) chamam exatamente o que `montarBotoes` já chama. Por
     isso `combate.js` quase não sabe que existe celular: as ações passam
     todas pelo mesmo `teclas`. A ÚNICA coisa que ele aprendeu foi a ler
     `teclas.eixo` — a bola de controle (pedido do dono, 22/08/2026)
     entrega um VETOR, e não quatro liga-desliga, então o líder anda em
     qualquer ângulo e não só nos oito da cruz antiga.

     `pointerdown` e não `click`: click só dispara quando o gesto termina,
     e pedra e bomba têm de sair no toque. `setPointerCapture` por botão
     faz o multitoque valer e garante que o dedo que escorrega pra fora
     solte a tecla — sem isso W fica presa e o líder anda sozinho.
     ======================================================= */
  /* =======================================================
     A BOLA DE CONTROLE (pedido do dono, 22/08/2026)

     A cruz de WASD saiu do celular. No lugar dela um direcional de
     joystick: o dedo encosta em qualquer ponto da base, o núcleo
     acompanha até a borda e o que sai daí é um VETOR — direção livre,
     qualquer ângulo, e não os oito cantos que quatro botões davam.

     O vetor mora em `teclas.eixo`, o mesmo objeto que o teclado
     alimenta, então nada além de `moverLider` precisou mudar. Soltar o
     dedo zera o vetor e devolve o núcleo ao centro; sem isso o líder
     sairia andando sozinho, que é o mesmo mal que o `setPointerCapture`
     evitava na cruz.

     A ZONA MORTA existe porque dedo em vidro treme: um toque parado no
     centro não pode virar caminhada. Fora dela a velocidade é cheia —
     direção é do jogador, passo é do jogo.
     ======================================================= */
  const BOLA_RAIO = 46;     // px do centro até a borda do curso
  const BOLA_MORTA = 0.16;  // fração do curso que não conta como direção

  function bolaDeControle(){
    const base = document.createElement('div');
    base.className = 'pad-bola';
    const nucleo = document.createElement('div');
    nucleo.className = 'pad-bola-nucleo';
    for(const lado of ['n','l','s','o'])
      base.appendChild(el2('div', 'pad-bola-seta seta-'+lado));
    base.appendChild(nucleo);

    let dedo = null;
    const parar = ()=>{
      dedo = null;
      teclas.eixo = null;
      base.classList.remove('apertado');
      nucleo.style.transform = 'translate(-50%, -50%)';
    };
    const mirar = ev=>{
      const r = base.getBoundingClientRect();
      let x = ev.clientX - (r.left + r.width/2);
      let y = ev.clientY - (r.top + r.height/2);
      const d = Math.hypot(x, y);
      /* o núcleo para na borda, mas o dedo pode passar dela: o ângulo
         continua valendo com o dedo longe, que é como joystick funciona */
      if(d > BOLA_RAIO){ x = x/d*BOLA_RAIO; y = y/d*BOLA_RAIO; }
      nucleo.style.transform = `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`;
      const f = Math.min(1, d / BOLA_RAIO);
      teclas.eixo = f < BOLA_MORTA ? null : {x: x/(d||1), y: y/(d||1)};
    };
    base.addEventListener('pointerdown', ev=>{
      ev.preventDefault();
      try{ base.setPointerCapture(ev.pointerId); }catch(_){}
      dedo = ev.pointerId;
      base.classList.add('apertado');
      mirar(ev);
    });
    base.addEventListener('pointermove', ev=>{
      if(dedo === null || ev.pointerId !== dedo) return;
      ev.preventDefault();
      mirar(ev);
    });
    for(const q of ['pointerup','pointercancel','lostpointercapture'])
      base.addEventListener(q, ev=>{ if(ev) ev.preventDefault(); parar(); });
    base.addEventListener('contextmenu', ev=>ev.preventDefault());
    return base;
  }
  const el2 = (tag, cls)=>{
    const n = document.createElement(tag); n.className = cls; return n;
  };

  const LIMIAR_ESTREITO = 900;
  /* (o celular grande deitado passa de 900 px de largura, e caía na tela de computador, sem a bola de andar) */
  const estreito = () => innerWidth <= LIMIAR_ESTREITO || (innerHeight <= 500 && matchMedia('(pointer: coarse)').matches);
  let padMontado = false;

  function montarPad(){
    if(!cv) return;
    /* o pad mora no PALCO, depois do canvas, e não dentro da caixa dos
       canvases: é o rodapé da coluna faixa → cena → pad (mobile.css) */
    const pai = $('djPalco') || cv.parentElement || document.body;
    if(!pai) return;
    if(padMontado){
      const pad=$('djPad');
      if(pad){ pad.hidden=false; if(pad.parentElement!==pai) pai.appendChild(pad); }
      pai.classList.add('com-pad');
      return;
    }
    padMontado = true;
    /* com o pad na tela, o HUD de comandos vira só o botão do portão
       (ver cenas.css): pedra, bomba, recuar e formação já estão no pad */
    pai.classList.add('com-pad');

    const caixa = document.createElement('div');
    caixa.id = 'djPad'; caixa.className = 'dj-pad';

    const botao = (rot, cls, aoTocar, aoSoltar)=>{
      const b = document.createElement('button'), ic = /\bpad-q\b/.test(cls) ? ICONES.bater : /\bpad-c\b/.test(cls) ? ICONES.chamar : '';
      b.className = 'pad-bt ' + cls;
      b.innerHTML = ic + '<span></span>'; b.lastChild.textContent = rot;
      b.addEventListener('pointerdown', ev=>{
        ev.preventDefault();
        try{ b.setPointerCapture(ev.pointerId); }catch(_){}
        b.classList.add('apertado');
        aoTocar();
      });
      const solta = ev=>{
        if(ev) ev.preventDefault();
        b.classList.remove('apertado');
        if(aoSoltar) aoSoltar();
      };
      b.addEventListener('pointerup', solta);
      b.addEventListener('pointercancel', solta);
      b.addEventListener('lostpointercapture', solta);
      b.addEventListener('contextmenu', ev=>ev.preventDefault());
      return b;
    };
    /* tecla de disparo: o mesmo caminho do botão do HUD */
    const disparo = (k, rot, fn) => botao(rot, 'pad-acao pad-'+k, ()=>{
      teclas[k]=true; fn();
      setTimeout(()=>{teclas[k]=false;}, 60);
    });

    const acoes = document.createElement('div');
    acoes.className = 'pad-acoes';
    /* BOMBA é segurar e arrastar: o ponto de queda anda com o dedo e
       a bomba sai quando solta. Toque curto só abre a mira — aí o
       próximo toque na cena é onde ela cai (ver A MIRA DA BOMBA). */
    const bomba = document.createElement('button');
    bomba.className = 'pad-bt pad-acao pad-e'; bomba.textContent = _t('BOMBA');
    bomba.addEventListener('pointerdown', ev=>{
      ev.preventDefault();
      try{ bomba.setPointerCapture(ev.pointerId); }catch(_){}
      bomba.classList.add('apertado');
      teclas.e=true; setTimeout(()=>{teclas.e=false;}, 60);
      if(mira){ soltarBomba(); return; }
      abrirMira({x0:ev.clientX, y0:ev.clientY, mexeu:false});
    });
    bomba.addEventListener('pointermove', ev=>{
      if(!mira || !mira.arrasto) return;
      const a=mira.arrasto, l=liderVivo(); if(!l) return;
      const dx=ev.clientX-a.x0, dy=ev.clientY-a.y0;
      if(Math.hypot(dx,dy)>10) a.mexeu=true;
      if(!a.mexeu) return;
      /* na cidade a tela está girada com a câmera: o arrasto vira o rumo dela */
      const q = miraNoPalco() && T.deltaDaTela ? T.deltaDaTela(dx*1.5, dy*1.5) : {x:dx*1.5, y:dy*1.5};
      moverMira(l.x+q.x, l.y+q.y);
    });
    const soltaBomba = ev=>{
      if(ev) ev.preventDefault();
      bomba.classList.remove('apertado');
      if(!mira || !mira.arrasto) return;
      if(mira.arrasto.mexeu) soltarBomba();
      else mira.arrasto=null;
    };
    bomba.addEventListener('pointerup', soltaBomba);
    bomba.addEventListener('pointercancel', soltaBomba);
    bomba.addEventListener('contextmenu', ev=>ev.preventDefault());
    /* Q bate, F agarra, R recua; pedra e bomba ficam do outro lado,
       nos números 2 e 3. A DEFESA SAIU (dono, 16/10/2026): o lugar dela
       na linha de cima ficou pro AGARRAR */
    /* OS MAIS USADOS NA LINHA DE CIMA, MAIORES (pedido do dono,
       08/09/2026): bater, agarrar, pedra e bomba; o resto embaixo */
    const principais = document.createElement('div');
    principais.className = 'pad-acoes pad-principais';
    principais.append(
      disparo('q',_t('BATER'), ()=>{ if(J){ const l=liderVivo(); if(l) C.bater(J, l, null, true); } }),
      disparo('f',_t('AGARRAR'),()=>{ if(J){ const l=liderVivo(); if(l) C.agarrar(J, l); } }));
    acoes.append(
      disparo('r',_t('RECUAR'),()=>{ if(J){ C.alternarRecuo(J); atualizarBotoes(); } }),
      disparo('v',_t('POSTURA'),()=>{ if(J){ C.alternarPostura(J); atualizarBotoes(); } }),
      disparo('c',_t('CHAMAR'),()=>{ if(J) C.chamar(J, C.ladoDoJogador(J)); }),
      /* FUGIR SAIU DO F (que virou agarrar) e foi pro X */
      disparo('x',_t('FUGIR'), ()=>{ mandarCorrer(); }),
      /* O PORTÃO/SAÍDA VEIO PRO PAD (decisão do dono, 22/08/2026): ele
         era o último botão em cima do palco, com o rótulo comprido
         atravessado no meio da briga. Aqui o rótulo é curto e o estado
         (ligado/desligado) sai do mesmo lugar que o do HUD. */
      disparo('enter',_t('SAIR'), ()=>{ mandarEntrarOuSair(); }));
    /* pedra e bomba fecham a mesma linha (os números 2 e 3 são do
       teclado, não dizem nada no dedo) */
    const pedra = botao(_t('PEDRA'), 'pad-acao pad-2', ()=>{ if(J) C.arremessar(J,'pedra'); });
    bomba.className = 'pad-bt pad-acao pad-3'; bomba.innerHTML = ICONES.bomba + '<span></span><em class="pad-qt"></em>'; bomba.children[1].textContent = _t('BOMBA');
    principais.append(pedra, bomba);
    const linhas = document.createElement('div');
    linhas.className = 'pad-linhas';
    linhas.append(principais, acoes);
    const linhaBola = document.createElement('div');
    linhaBola.className = 'pad-bola-linha';
    linhaBola.appendChild(bolaDeControle());
    caixa.append(linhas, linhaBola);
    pai.appendChild(caixa);
  }

  function marcarFormacaoNoPad(){ /* só existe o Quadrado */ }

  /* a recarga da pedra e o estoque de bomba aparecem no pad, como no HUD */
  function atualizarPad(){
    const pad = $('djPad');
    if(!pad || !J) return;
    const q = pad.querySelector('.pad-2'), e = pad.querySelector('.pad-3');
    if(q){ q.style.display = J.semArmas ? 'none' : '';
           q.classList.toggle('gasto', C.restaCd(J,'pedra') > 0); }
    if(e){ e.style.display = J.semArmas ? 'none' : '';
           e.classList.toggle('gasto', J.bombas <= 0 || C.restaCd(J,'bomba') > 0);
           const qt = e.querySelector('.pad-qt'), n = String(J.bombas || 0); if(qt && qt.textContent !== n) qt.textContent = n; }
    /* o botão de sair do pad espelha o do HUD: mesmo estado, mesma
       porta — nos arredores a ordem vale sempre, nas outras cenas só
       com o líder no ponto */
    const sai = pad.querySelector('.pad-enter');
    if(sai){
      const be = $('djBtEntrar');
      sai.disabled = be ? be.disabled : false;
      sai.classList.toggle('gasto', sai.disabled);
      sai.lastChild.textContent = entradaDeVerdade() ? _t('PORTÃO') : _t('SAIR');
    }
    marcarFormacaoNoPad();
    marcarFugaNoPad();
    medirPad();
  }

  /* UMA VEZ SÓ. `montar` roda a cada cena aberta — troca de aba na
     bancada, cada briga do jogo — e os ouvintes iam se empilhando no
     mesmo canvas e na mesma janela: com duas cenas abertas, uma tecla
     Q jogava duas pedras, a rodinha dava zoom dobrado e o F2 abria e
     fechava o editor no mesmo aperto (que foi como isto apareceu). */
  /* a câmera da briga em 3D (o V e o botão "Câmera V" da barra) */
  function trocarCamera3d(){
    if(!(tres && T && J && T.trocarCamera)) return;
    const nm = T.trocarCamera(), md = (T.MODOS||[]).find(m=>m.nome===nm);
    C.aviso(J, md && md.rot ? md.rot : 'câmera '+nm, '#e0b040');
  }
  let entradaLigada=false;
  function ligarEntrada(){
    if(entradaLigada) return;
    entradaLigada=true;
    addEventListener('keydown',e=>{
      const k=e.key.toLowerCase();
      teclas[k]=true;
      if(k==='f2'){e.preventDefault(); alternarEditor(); return;}
      /* A CÂMERA DO 3D NO V (a varredura 2D × 3D, 29/09/2026): ela ficava
         no C e roubava o "chamar" — no PC não dava pra chamar pelo
         teclado, e o botão da tela seguia dizendo "Chamar C". O C volta a
         chamar, como no jogo de feed */
      if(k==='v' && tres && T && J){ trocarCamera3d(); return; }
      if(ED.ativo){
        if(k==='[') ED.pincel=Math.max(4,ED.pincel-4);
        if(k===']') ED.pincel=Math.min(80,ED.pincel+4);
        if(k==='m') ED.mostrarMalha=!ED.mostrarMalha;
        if((k==='delete'||k==='backspace') && ED.mouse) apagarSob(ED.mouse.x, ED.mouse.y);
        return;
      }
      if(!J) return;
      /* na reunião só se anda: bater, chamar, correr, pedra, bomba e o
         ENTER do portão não têm o que fazer numa roda de cadeiras */
      if(J.reuniao) return;
      if(escolhendo){ if(k==='enter' && $('djBote') && !$('djBote').hidden){ e.preventDefault(); escolherBote(); } return; }
      if(k==='g' && J.bote && J.bote.fase==='espera'){ if(!pausado) C.soltarBote(J); return; }
      /* OS TRÊS COMANDOS: 1, 2 e 3 (o 3 duas vezes), espaço pausa; o resto
         do teclado da briga não vale — o presidente vai sozinho */
      if(C.comandosAtivos(J)){
        if(k==='q'){ if(!e.repeat) tocarComando('bater'); }
        else if(k==='1') tocarComando('pracima');
        else if(k==='2') tocarComando('segura');
        else if(k==='3') tocarComando('corre');
        /* (o joystick de volta, 13/12/2026: o WASD anda com o líder — as
           teclas já foram marcadas acima —, C chama e E mira a bomba) */
        else if(k==='c') tocarComando('chamar');
        else if(k==='e') tocarComando('bomba');
        else if(k==='escape') cancelarMira();
        else if(k===' ' || k==='p'){ e.preventDefault(); alternarPausa(); }
        /* (o Enter também não passa adiante, como o espaço: com um botão do
           painel em foco o navegador o apertava de novo — o teste das
           cenas, 24/12/2026) */
        else if(k==='enter' && entradaDeVerdade()){ e.preventDefault(); mandarEntrarOuSair(); }
        return;
      }
      if(k==='r'){C.alternarRecuo(J);atualizarBotoes();}
      /* a postura também no B: no 3D o V é da câmera */
      if(k==='v'||k==='b'){C.alternarPostura(J);atualizarBotoes();}
      if(k==='x'){C.mandarFugir(J);atualizarBotoes();}
      if(k==='q'){ const l=liderVivo(); if(l) C.bater(J, l); }
      if(k==='f'){ const l=liderVivo(); if(l) C.agarrar(J, l); }
      if(k==='c'){ C.chamar(J, C.ladoDoJogador(J)); }
      if(k==='2') C.arremessar(J,'pedra');
      if(k==='3') alternarMira();
      if(k==='escape') cancelarMira();
      if(k==='enter') mandarEntrarOuSair();
    });
    addEventListener('keyup',e=>{ teclas[e.key.toLowerCase()]=false; });
    /* NA CIDADE, com a mira aberta, o clique na cidade joga a bomba ali —
       antes de a cidade pegar o clique pra arrastar a câmera (a escuta é
       na captura) — e o botão direito cancela. O que é do HUD (os
       botões, o pad) segue com o clique dele */
    addEventListener('pointerdown',e=>{
      if(!mira || ED.ativo || !miraNoPalco() || !(e.target instanceof HTMLCanvasElement)) return;
      if(e.button===2){ e.preventDefault(); e.stopImmediatePropagation(); cancelarMira(); return; }
      if(e.button!==0) return;
      e.preventDefault(); e.stopImmediatePropagation();
      const q=T.pontoDaTela(e.clientX, e.clientY);
      if(q) moverMira(q.x, q.y);
      soltarBomba();
    }, true);

    /* rodinha = zoom. `passive:false` porque sem o preventDefault a
       página rola junto e o zoom vira briga com o scroll. O passo é
       exponencial pra rodinha de degrau (±100) e trackpad (deltas
       miúdos) andarem na mesma velocidade percebida. */
    cv.addEventListener('wheel',e=>{
      e.preventDefault();
      zoom=U.limitar(zoom*Math.exp(-e.deltaY*0.0018), 1/kMundo(), ZOOM_MAX);
    },{passive:false});

    ligarPinca();
    cv.addEventListener('contextmenu',e=>{if(ED.ativo)e.preventDefault();});
    cv.addEventListener('pointerdown',e=>{
      if(mira && !ED.ativo && e.button===0){
        e.preventDefault();
        const p=paraCena(e); moverMira(p.x,p.y); soltarBomba();
        return;
      }
      if(!ED.ativo) return;
      e.preventDefault();
      const p=paraCena(e);
      const apagando = (e.button===2 || e.shiftKey);
      if(ED.modo!=='pincel'){
        if(apagando){ apagarSob(p.x,p.y); return; }
        if(ED.modo==='marcador'){ ED.pegou=acharMarcador(p.x,p.y); return; }
        if(ED.modo==='grade'){
          const g=novaGrade(p.x,p.y); selecionar(g);
          ED.pegou={mover:(nx,ny)=>{ g.ate.x=Math.round(nx); g.ate.y=Math.round(ny);
                                    ajustarModulos(g); regrade(); pintarBarraGrade(); }};
          ED.sujo=true; return;
        }
        if(ED.modo==='pm'){
          D.pmPostos.push({x:Math.round(p.x), y:Math.round(p.y)});
          ED.sujo=true; return;
        }
        if(ED.modo==='fuga'){
          (D.fugas = D.fugas || []).push({x:Math.round(p.x), y:Math.round(p.y), raio:34});
          mexeuNasFugas(); return;
        }
        if(ED.modo==='tropa'){
          D.tropaEm={x:Math.round(p.x), y:Math.round(p.y)};
          ED.sujo=true; return;
        }
      }
      ED.pintando = (e.button===2||e.shiftKey) ? 2 : 1;
      A.pintar(p.x,p.y,ED.pincel, ED.pintando===1);
      ED.sujo=true;
    });
    addEventListener('pointermove',e=>{
      if(!ED.ativo){
        if(e.pointerType!=='touch'){
          /* na cidade, o ponto do chão debaixo do cursor (no céu, nenhum) */
          const q = miraNoPalco() ? T.pontoDaTela(e.clientX, e.clientY) : paraCena(e);
          if(q) ultimoMouse = q;
          if(q && mira && !mira.arrasto) moverMira(q.x, q.y);
        }
        return;
      }
      const p=paraCena(e);
      ED.mouse=p;
      if(ED.pegou){ ED.pegou.mover(p.x,p.y); ED.sujo=true; return; }
      if(ED.pintando){ A.pintar(p.x,p.y,ED.pincel, ED.pintando===1); ED.sujo=true; }
    });
    addEventListener('pointerup',()=>{
      if(!ED.ativo) return;
      if(ED.pintando||ED.pegou) A.limparCampos();   // navegação depende da malha
      ED.pintando=0; ED.pegou=null;
    });

    /* arrastar imagem pra dentro da tela */
    addEventListener('dragover',e=>{e.preventDefault(); mostrarAlvoSolta(true);});
    addEventListener('dragleave',()=>mostrarAlvoSolta(false));
    addEventListener('drop',e=>{
      e.preventDefault(); mostrarAlvoSolta(false);
      const f=e.dataTransfer.files&&e.dataTransfer.files[0];
      if(f&&f.type.startsWith('image/')) A.usarImagemLocal(f);
    });
  }

  /* A PINÇA: dois dedos no canvas mudam o zoom, na mesma escala da
     rodinha. Um dedo só continua sendo mira/editor; os dedos são
     acompanhados por pointerId, e a pinça só conta enquanto houver
     exatamente dois no canvas. */
  function ligarPinca(){
    const dedos=new Map(); let dist0=0, zoom0=1;
    const afast=()=>{ const [a,b]=[...dedos.values()]; return Math.hypot(a.x-b.x,a.y-b.y); };
    cv.addEventListener('pointerdown',e=>{
      if(e.pointerType!=='touch') return;
      dedos.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(dedos.size===2){ dist0=afast(); zoom0=zoom; cancelarMira(); }
    });
    const solta=e=>{ dedos.delete(e.pointerId); };
    cv.addEventListener('pointerup',solta); cv.addEventListener('pointercancel',solta);
    cv.addEventListener('pointermove',e=>{
      if(e.pointerType!=='touch' || !dedos.has(e.pointerId)) return;
      dedos.set(e.pointerId,{x:e.clientX,y:e.clientY});
      if(dedos.size!==2 || dist0<10) return;
      zoom=U.limitar(zoom0*afast()/dist0, 1/kMundo(), ZOOM_MAX);
    });
  }

  function mostrarAlvoSolta(on){
    let el=$('alvoSolta');
    if(on&&!el){
      el=document.createElement('div');
      el.id='alvoSolta'; el.textContent=_t('solte a imagem pra usar de fundo');
      document.body.appendChild(el);
    } else if(!on&&el) el.remove();
  }

  /* =======================================================
     O QUE VALE UMA FUGA

     Pouco, e menos ainda quanto maior era a vantagem. Correr de quem
     chegou com o triplo não é façanha de ninguém e o jogo não paga por
     isso; o outro lado amarelar numa briga parelha vale alguma coisa;
     e o bonde grande que virou as costas pro bonde pequeno é o teto.

     A conta é `arredonda(BASE × deles/seus)`, presa entre 1 e 6. A
     escala normal de prestígio vai de −13 a +45, então 1 a 6 é entre
     "nada" e "uma noite fraca de briga de verdade" — se a fuga pagasse
     como vitória o jogador caçaria fuga em vez de briga, e a briga é o
     jogo.

     BASE 12 e não 3,5, e a razão é medida. O gatilho da fuga dispara em
     40% (combate.js, MINORIA) porque em 50% quatro de cada dez
     esbarrões de rua acabavam sem contato. Isso prende a razão
     deles/seus abaixo de 0,40 — quem foge nunca foi mais da metade da
     sua gente, por definição do gatilho. Com BASE 3,5 toda fuga pagaria
     arredonda(≤1,4) = 1, uma constante, e o pedido era justamente que
     pagasse menos quando a vantagem era maior. BASE 12 devolve a faixa:
     eles com 8% da sua gente vale 1; com 25%, 3; encostando no limiar,
     5. O 6 fica reservado pro dia em que um bonde correr de outro sem
     estar em minoria — hoje nenhum gatilho produz isso.
     ======================================================= */
  const BASE_FUGA = 12;
  function prestigioDaFuga(J){
    const meu = C.ladoDoJogador(J), outro = C.OUTRO_LADO[meu];
    const meus  = Math.max(1, J.total[meu]);
    const deles = Math.max(0, J.total[outro]);
    return U.limitar(Math.round(BASE_FUGA * (deles/meus)), 1, 6);
  }

  function encerrar(motivo, opc){
    if(!J||J.fase==='fim') return;
    J.fase='fim';
    /* A REUNIÃO NÃO É BRIGA (fase B, 22/09/2026): fecha sem XP, sem
       moral, sem prestígio e sem ficha de caído — quem decide o que a
       mesa rendeu é `fecharReuniao`, no feed. O resultado só diz que
       foi reunião, pra quem montou a cena fechar a tela certa. */
    if(J.reuniao){
      const r={motivo, reuniao:true, membros:[], prestigio:0, moralTorcida:0,
               caidosMandante:0, caidosVisitante:0, presosMandante:0, presosVisitante:0};
      J.resultado=r; J.falante=null;
      C.logar(J,_t('Encerrado ({motivo}).', {motivo}),'p');
      if(aoTerminar) aoTerminar(r);
      return;
    }
    /* chegar no objetivo é o sucesso da ação — tomar o bar, levar a
       loja, chegar no gramado. Nos arredores não: lá entrar pelo portão
       é o fim normal da noite e não uma vitória sobre ninguém, então
       ali quem decide continua sendo quem caiu de cada lado. */
    const noObjetivo = !!(opc && opc.objetivo) && !(!D.id || D.id==='arredores');

    /* GDD §5.3 — XP de briga por escala: a média do tamanho dos dois
       lados. Substitui a divisão binária briga grande / briga pequena,
       que não resolvia casos como 8×12. */
    const escala=(J.total.mandante+J.total.visitante)/2;
    const xpBase = escala<=10?3 : escala<=30?6 : escala<=60?10 : 15;
    /* Se a briga acabou por si — um lado sem ninguém de pé —, quem
       venceu é quem sobrou, e não quem derrubou mais. Sair de pé com
       menos baixas do que o outro é a mesma coisa só na maioria dos
       casos, não em todos: dá pra derrubar mais e ainda assim ser
       corrido de lá. */
    const venceu = J.acabou ? J.acabou.venceu
                 : noObjetivo ? true
                 : J.caidos.visitante > J.caidos.mandante;
    /* eles amarelaram e saíram inteiros: nem vitória nem noite calma */
    const correram = !!(J.acabou && J.acabou.correram);
    /* noite sem ninguém no chão é noite tranquila, tenha ela acabado
       pelo portão ou por a cena esvaziar */
    const tranquila = !correram && ((J.acabou && J.acabou.tranquila) ||
                      J.caidos.mandante + J.caidos.visitante === 0);
    /* VENCEU É DO PONTO DE VISTA DO MANDANTE, e nem sempre o mandante
       somos nós: quando eles vêm pro nosso bar, quem desce a rua é o
       lado `mandante` e a gente é o dono da casa. Pra XP e moral da
       ficha o que vale é se NÓS ganhamos — senão o time inteiro sai
       comemorando a derrota. O resto do relatório continua na
       convenção antiga, que é a que `fecharCena` lê. */
    /* QUEM É O NOSSO LADO tem uma função só, em `combate.js`, e é ela
       que vale: ela olha o líder primeiro (o disco que o jogador
       dirige) e só depois a marca do bonde. Aqui estava a terceira
       cópia da mesma pergunta, e ela não conhecia o líder. */
    const nossoLado = C.ladoDoJogador(J);
    const outroLado = C.OUTRO_LADO[nossoLado];
    /* a PM separou sem ninguém por cima: não é vitória nem derrota de lado nenhum */
    const empatou = !!(J.acabou && J.acabou.empatou);
    const ganhamos = empatou ? false : nossoLado === 'mandante' ? venceu : !venceu;
    const xpNoite = Math.round(xpBase * (ganhamos?1.5:1));

    /* ficha por ficha: é isto que vira Ferido e Preso na gestão */
    const membros=[];
    for(const d of J.discos){
      if(d.membroId==null) continue;
      membros.push({
        id:d.membroId,
        caido:d.caido, preso:d.preso, entrou:d.entrou,
        naRua:false,
        xp: xpNoite + (d.entrou?1:0),
        moral: d.preso?-4 : d.caido?-3 : ganhamos?+1.5 : empatou?0 : -0.5
      });
    }

    const r={
      motivo,
      /* FERIDO É FERIDO, PRESO É PRESO (correção do dono, 24/08/2026):
         `prender()` soma o preso também em J.caidos — dentro do
         combate "caído" é baixa total, e as réguas de debandada
         precisam disso. Mas AQUI é a fronteira do relatório, e todo
         mundo lá fora soma caídos + presos de novo: um bonde de 20
         com 15 no chão e 5 no camburão saía como "20 feridos e 5
         presos" — 25 baixas em 20 homens. O simulado sempre separou;
         a cena passa a entregar a mesma conta. */
      caidosMandante:  Math.max(0, J.caidos.mandante  - J.presosPor.mandante),
      caidosVisitante: Math.max(0, J.caidos.visitante - J.presosPor.visitante),
      presosMandante:J.presosPor.mandante, presosVisitante:J.presosPor.visitante,
      /* a escolta da aliada que desceu com a gente: quantos dela caíram
         ou foram presos (13/10/2026) — a linha do dia desconta dela */
      /* AS BAIXAS DE CADA TORCIDA (dono, 13/10/2026: "na briga do estádio
         com até seis torcidas tudo se embaralha no relatório"): o lado
         soma todo mundo; aqui vai torcida por torcida, boneco por boneco */
      porTorcida: (()=>{
        const g = new Map();
        for(const d of J.discos){
          const k = d.torcidaId || d.torcida;
          if(!k) continue;
          const x = g.get(k) || g.set(k, {id:d.torcidaId || null, nome:d.torcida || '', lado:d.lado,
            cor:d.cor || null, nossa:!!d.nossaTorcida, envolvidos:0, feridos:0, presos:0}).get(k);
          x.envolvidos++;
          if(d.preso) x.presos++; else if(d.caido) x.feridos++;
        }
        return [...g.values()];
      })(),
      baixasJunto: J.discos.some(d => d.junto)
        ? J.discos.filter(d => d.junto && (d.caido || d.preso)).length : null,
      rompido:J.rompido,
      entraram:J.entraram,
      /* A AÇÃO DA POLÍCIA NA CENA (dono, 14/11/2026: o Futebol e Porrada
         conta o que a PM fez, "sempre condizente com o que realmente
         aconteceu"): só fatos que a cena viu — se havia PM, até que degrau
         ela subiu (1 mandou dispersar, 2 avançou em linha, 3 bomba de
         efeito moral, 4 carga), quantas bombas jogou, se pediu reforço, se
         o cordão rompeu e a tropa de choque entrou, se o reforço chegou (de viatura ou a pé),
         com quantos, se fez linha no meio e se foi ela que acabou a briga */
      pm: {tinha: J.policiais.length > 0, degrau: J.pmFaseMax || 0, gas: J.gasJogados || 0,
           acuada: !!J.pmAcuou, choque: !!J.tropaVeio, rompido: !!J.rompido,
           reforco: !!(J.viatura && J.viatura.chegou), aPe: !!(J.viatura && J.viatura.aPe),
           pms: (J.viatura && J.viatura.pms) || 0, noMeio: !!(J.viatura && J.viatura.noMeio),
           apartou: !!(J.acabou && J.acabou.apartada)},
      venceu, ganhamos, empatou, nossoLado, xpNoite,
      tranquila, correram,
      /* quantos eram de cada lado, pro cartaz poder dizer de que
         tamanho era o bonde que amarelou */
      efetivo: {mandante:J.total.mandante, visitante:J.total.visitante},
      bombasUsadas: Math.max(0, (J.bombasIniciais||0) - J.bombas),
      /* o que saiu da mão de cada lado, e quem correu pra fora da cena */
      armas: J.armas,
      sumiram: J.sumiram,
      /* A MORAL É NOSSA, NÃO DO MANDANTE (correção do dono,
         24/08/2026): a linha usava `venceu`, que é do ponto de vista
         do mandante — ganhar de visitante DESCONTAVA moral e perder
         pagava +1. Vale `ganhamos`, e a debandada que pesa é a NOSSA. */
      /* (simétrica desde 10/10/2026: +1 na vitória, −1 na derrota, −2 na
         debandada — o +1/−0,5 deixava a moral subir só de brigar; o
         tamanho da briga multiplica em aplicarResultadoDaNoite) */
      moralTorcida: empatou ? 0 : ganhamos ? +1
                  : (J.debandou && J.debandou[nossoLado]) ? -2 : -1,
      /* a faixa (dono, 09/09/2026): tomada ou não, e por quem */
      faixa: C.fimDaFaixa ? C.fimDaFaixa(J, venceu) : null,
      /* no estádio são duas, uma por lado */
      faixas: C.fimDasFaixas ? C.fimDasFaixas(J, venceu) : null,
      /* o `|| 0` não é enfeite: Math.round(-0.5) é -0, e a tela
         escrevia "Prestígio -0" numa noite que deu em nada */
      /* O PRESTÍGIO É NOSSO, e a conta era do mandante: derrubar 80
         deles jogando como visitante dava −120, e `aplicarResultado`
         soma isso ao indicador sem virar nada — ganhar fora custava
         prestígio e ainda fazia perder material. A fórmula continua a
         mesma; o que muda é de quem são os caídos. */
      /* O PRESTÍGIO FALA NA ESCALA DE 0 A 100 (decisão do dono,
         17/08/2026): vitória rende no máximo +10, derrota tira no
         máximo −10 — e o −10 é só quando o prejuízo de feridos e
         presos é grande. A conta de caídos continua dando o degrau;
         o ÷3 e o teto seguram a banalização (um 51×0 dava +102). */
      /* e a conta usa ferido SEM o preso, como o simulado: com
         J.caidos cru o preso pesava 1,5 de caído MAIS 2 de preso —
         3,5 por cabeça, e só na cena jogada (24/08/2026) */
      prestigio: empatou ? 0 : correram ? prestigioDaFuga(J)
        : (U.limitar(Math.round(((J.caidos[outroLado]-J.presosPor[outroLado])*2
                      - (J.caidos[nossoLado]-J.presosPor[nossoLado])*1.5
                      - J.presosPor[nossoLado]*2 + (J.rompido?6:0)) / 3),
                     -10, 10) || 0),
      membros
    };
    J.resultado=r;
    C.logar(J,_t('Encerrado ({motivo}). Prestígio {n}.', {motivo, n:(r.prestigio>0?'+':'')+r.prestigio}),'p');
    if(aoTerminar) aoTerminar(r); else mostrarFimNaCena(r);
  }

  /* =======================================================
     O RESUMO NA PRÓPRIA CENA
     No jogo quem mostra o fim é a tela de relatório. Na bancada
     não existe tela nenhuma depois da cena, e a briga acabava
     em silêncio — daí este mesmo cartaz, com os mesmos números,
     desenhado por cima do palco.
     ======================================================= */
  function mostrarFimNaCena(r){
    const palco=$('djPalco');
    if(!palco) return;
    const velho=$('djFim'); if(velho) velho.remove();
    /* o lado é o da cena, não o do campeonato: numa emboscada a nossa
       torcida entra como visitante (correção do dono, 24/08/2026) */
    const nosso = r.nossoLado === 'visitante' ? 'visitante' : 'mandante';
    const dele  = nosso === 'mandante' ? 'visitante' : 'mandante';
    const Cap = l => l === 'mandante' ? 'Mandante' : 'Visitante';
    const ganhou = r.ganhamos !== undefined ? !!r.ganhamos : !!r.venceu;
    const a=(r.armas&&r.armas[nosso])||{pedra:0,bomba:0};
    /* mesmas três palavras da tela de relatório do jogo, e nesta ordem:
       ter vencido diz mais que a noite ter sido calma */
    const titulo = r.correram ? _t('ELES CORRERAM')
                 : r.empatou ? _t('EMPATE')
                 : ganhou ? _t('SAÍMOS POR CIMA')
                 : r.tranquila ? _t('NOITE TRANQUILA') : _t('SAÍMOS POR BAIXO');
    const dado=(rot,val)=>`<div class="dado-cena"><span>${rot}</span><b>${val}</b></div>`;
    const ef = r.efetivo || {};
    const cx=document.createElement('div');
    cx.id='djFim';
    cx.innerHTML=
      `<div class="cartaz-cena ${r.correram||r.empatou?'neutra':ganhou?'boa':'ruim'}">
         <h3>${titulo}</h3>
         <div class="dados-cena">
           ${dado(_t('Feridos deles'), r['caidos'+Cap(dele)]||0)}
           ${dado(_t('Feridos nossos'), r['caidos'+Cap(nosso)]||0)}
           ${r.correram ? dado(_t('Eram deles'), ef[dele]||0) +
                          dado(_t('Éramos nós'), ef[nosso]||0) +
                          dado(_t('Escaparam'), (r.sumiram||{})[dele]||0)
                        : dado(_t('Armas empregadas'),
                               _tn(a.pedra||0, '{n} pedra', '{n} pedras')+' · '+
                               _tn(a.bomba||0, '{n} bomba', '{n} bombas')) +
                          dado(_t('Presos'), r.presosMandante+r.presosVisitante) +
                          dado(_t('Chegaram no alvo'), (r.entraram||{})[nosso]||0)}
           ${dado(_t('Prestígio'), (r.prestigio>0?'+':'')+r.prestigio)}
         </div>
         <small>${r.motivo}</small>
         <button class="acao-btn" id="djOutraNoite">${_t('Nova noite')}</button>
       </div>`;
    palco.appendChild(cx);
    $('djOutraNoite').onclick=()=>{ cx.remove(); novaNoite(); };
  }

  /* =======================================================
     EDITOR DE CENA
     ======================================================= */
  function alternarEditor(){
    /* o editor pinta a malha na tela de cima; em 3D não há onde pintar */
    if(tres){ if(J) C.aviso(J, _t('o editor é da cena de cima'), '#e0b040'); return; }
    ED.ativo=!ED.ativo;
    if(ED.ativo) montarBarraEditor(); else { const b=$('editorBarra'); if(b) b.remove(); }
  }

  function acharMarcador(x,y){
    const perto=(a,b,r)=>U.dist(x,y,a,b)<r;
    for(const s of D.spawns)   if(perto(s.x,s.y,30)) return {mover:(nx,ny)=>{s.x=Math.round(nx);s.y=Math.round(ny);}};
    for(const e of D.entradas) if(perto(e.x,e.y,30)) return {mover:(nx,ny)=>{e.x=Math.round(nx);e.y=Math.round(ny);}};
    for(const p of D.pmPostos) if(perto(p.x,p.y,16)) return {mover:(nx,ny)=>{p.x=Math.round(nx);p.y=Math.round(ny);}};
    for(const g of D.grades){
      if(perto(g.de.x,g.de.y,18))  return {mover:(nx,ny)=>{g.de.x=Math.round(nx); g.de.y=Math.round(ny); selecionar(g); regrade();}};
      if(perto(g.ate.x,g.ate.y,18))return {mover:(nx,ny)=>{g.ate.x=Math.round(nx);g.ate.y=Math.round(ny);selecionar(g); regrade();}};
    }
    for(const f of (D.fugas||[])) if(perto(f.x,f.y,20))
      return {mover:(nx,ny)=>{f.x=Math.round(nx); f.y=Math.round(ny); mexeuNasFugas();}};
    if(D.tropaEm && perto(D.tropaEm.x,D.tropaEm.y,20))
      return {mover:(nx,ny)=>{D.tropaEm.x=Math.round(nx); D.tropaEm.y=Math.round(ny);}};
    return null;
  }

  /* =======================================================
     MARCAR À MÃO: GRADE, POSTO DE PM, BOCA DE FUGA E A TROPA
     Até aqui o editor só movia o que já existia — e a lista de
     marcadores de uma cena é decisão de quem desenha a cena, não
     coisa pra pedir por mensagem. Cada modo da barra põe um tipo de
     marcador; o botão direito, em qualquer um deles, tira o que
     estiver embaixo do cursor (menos bonde e portão, que são a
     identidade da cena e saem só do arquivo).
     ======================================================= */
  function selecionar(g){ ED.sel = g; pintarBarraGrade(); }

  /* comprimento vira número de módulos: 22 px por módulo é o passo que
     as grades da praça e dos estádios já usam */
  const compr = g => Math.hypot(g.ate.x-g.de.x, g.ate.y-g.de.y);
  function ajustarModulos(g){
    g.modulos = Math.max(1, Math.round(compr(g)/22));
  }
  function novaGrade(x,y){
    let n=1; const usado=id=>D.grades.some(g=>g.id===id);
    while(usado('grade_'+n)) n++;
    const g={id:'grade_'+n, rot:'GRADE', de:{x:Math.round(x),y:Math.round(y)},
             ate:{x:Math.round(x),y:Math.round(y)}, modulos:1, espessura:10};
    D.grades.push(g);
    return g;
  }

  /* a lista de bocas de fuga é lida uma vez e guardada; mexeu, recarrega
     — e o campo de rota da fuga é indexado pela versão das grades */
  function mexeuNasFugas(){
    A.recarregarFugas();
    if(J) J.versaoGrades++;
    ED.sujo=true;
    conferirFugas();
  }

  /* AVISO NA HORA: boca de fuga em lugar sem rota é bonde correndo pra
     parede pelo resto da noite. Confere-se do jeito que o jogo confere
     na hora de correr: campo até a boca, com as grades de pé, e cada
     bonde da cena tem de ter caminho. */
  function conferirFugas(){
    const lista = (D.fugas||[]);
    if(!lista.length){ ED.aviso=''; pintarAviso(); return; }
    const bloq = A.celulasDeGrades(J ? J.grades : A.montarGrades());
    const ruins = [];
    for(const f of A.fugas){
      const campo = A.criarCampo(f.x, f.y, bloq);
      const sem = D.spawns.filter(s=>campo.passo(s.x,s.y).semRota).map(s=>s.rot||s.id);
      if(sem.length) ruins.push(`${Math.round(f.x)},${Math.round(f.y)} sem rota de ${sem.join(' e ')}`);
    }
    ED.aviso = ruins.length
      ? 'FUGA SEM ROTA · ' + ruins.join(' · ')
      : `${A.fugas.length} boca(s) de fuga à mão — todas com rota`;
    pintarAviso();
  }

  function apagarSob(x,y){
    const perto=(a,b,r)=>U.dist(x,y,a,b)<r;
    for(let i=0;i<D.grades.length;i++){
      const g=D.grades[i];
      if(perto(g.de.x,g.de.y,18) || perto(g.ate.x,g.ate.y,18) ||
         U.dist(x,y,(g.de.x+g.ate.x)/2,(g.de.y+g.ate.y)/2) < 18){
        if(ED.sel===g) selecionar(null);
        D.grades.splice(i,1); regrade(); ED.sujo=true; return true;
      }
    }
    for(let i=0;i<D.pmPostos.length;i++)
      if(perto(D.pmPostos[i].x,D.pmPostos[i].y,16)){
        D.pmPostos.splice(i,1); ED.sujo=true; return true; }
    const fg=D.fugas||[];
    for(let i=0;i<fg.length;i++)
      if(perto(fg[i].x,fg[i].y,20)){ fg.splice(i,1); mexeuNasFugas(); return true; }
    if(D.tropaEm && perto(D.tropaEm.x,D.tropaEm.y,20)){
      D.tropaEm=null; ED.sujo=true; return true; }
    return false;
  }
  function regrade(){ if(J){ const hp=P.vidaGrade;
    J.grades=A.montarGrades(); for(const g of J.grades){g.hpMax=hp;g.hp=hp;} } }

  function desenharEditor(c){
    // pontas arrastáveis das grades
    for(const g of D.grades){
      for(const p of [g.de,g.ate]){
        c.fillStyle='#e0b040'; c.beginPath(); c.arc(p.x,p.y,7,0,7); c.fill();
        c.strokeStyle='#0c0c0b'; c.lineWidth=2; c.beginPath(); c.arc(p.x,p.y,7,0,7); c.stroke();
      }
    }
    // cursor do pincel
    if(ED.modo==='pincel'&&ED.mouse){
      c.strokeStyle='rgba(224,176,64,.9)'; c.lineWidth=2;
      c.beginPath(); c.arc(ED.mouse.x,ED.mouse.y,ED.pincel,0,7); c.stroke();
    }
  }

  /* a grade que a mão está mexendo ganha os dois números que não dá
     pra arrastar: quantos módulos ela tem e quão grossa ela é */
  function pintarBarraGrade(){
    const cx=$('edGrade'); if(!cx) return;
    const g=ED.sel;
    if(!g || !D.grades.includes(g)){ cx.innerHTML=''; return; }
    cx.innerHTML=
      `<span style="color:#e0b040">${g.id}</span>`+
      `<button data-g="mod-">módulos −</button><b id="edMod">${g.modulos}</b><button data-g="mod+">+</button>`+
      `<button data-g="esp-">espessura −</button><b id="edEsp">${g.espessura}</b><button data-g="esp+">+</button>`;
    cx.querySelectorAll('[data-g]').forEach(bt=>bt.onclick=()=>{
      const a=bt.dataset.g;
      if(a==='mod-') g.modulos=Math.max(1,g.modulos-1);
      if(a==='mod+') g.modulos=Math.min(40,g.modulos+1);
      if(a==='esp-') g.espessura=Math.max(4,g.espessura-1);
      if(a==='esp+') g.espessura=Math.min(24,g.espessura+1);
      regrade(); ED.sujo=true; pintarBarraGrade();
    });
  }
  function pintarAviso(){
    const n=$('edAviso'); if(!n) return;
    const ruim = ED.aviso.startsWith('FUGA SEM ROTA');
    n.style.color = ruim ? '#d9705f' : 'var(--fraco)';
    n.textContent = ED.aviso;
  }

  function montarBarraEditor(){
    if($('editorBarra')) return;
    const b=document.createElement('div');
    b.id='editorBarra';
    b.innerHTML=`
      <b>EDITOR DE CENA</b>
      <div class="grupo">
        <button data-modo="pincel" class="on">Pincel</button>
        <button data-modo="marcador">Marcadores</button>
      </div>
      <div class="grupo">
        <button data-modo="grade">Grade nova</button>
        <button data-modo="pm">Posto de PM</button>
        <button data-modo="fuga">Boca de fuga</button>
        <button data-modo="tropa">Entrada da tropa</button>
      </div>
      <div class="grupo" id="edGrade"></div>
      <div class="grupo">
        <button id="edMalha" class="on">Malha (M)</button>
        <button id="edRefazer">Refazer dos polígonos</button>
        <button id="edExportar">Exportar arquivo</button>
      </div>
      <div class="dica" id="edDica"></div>
      <div class="dica" id="edAviso"></div>`;
    document.body.appendChild(b);
    b.querySelectorAll('[data-modo]').forEach(bt=>bt.onclick=()=>{
      ED.modo=bt.dataset.modo;
      b.querySelectorAll('[data-modo]').forEach(o=>o.classList.toggle('on',o===bt));
      pintarDica();
    });
    pintarDica(); pintarBarraGrade(); conferirFugas();
    $('edMalha').onclick=e=>{ED.mostrarMalha=!ED.mostrarMalha;e.target.classList.toggle('on',ED.mostrarMalha);};

    /* cada ferramenta explica a si mesma: a barra é a única
       documentação que quem desenha a cena tem na frente */
    function pintarDica(){
      const d=$('edDica'); if(!d) return;
      const comum='<b>direito/shift</b> ou <b>Delete</b> = apagar o que estiver sob o cursor · F2 sai';
      d.innerHTML = ({
        pincel:'clique = libera passagem · shift/direito = bloqueia · <b>[</b> <b>]</b> tamanho do pincel<br>'+
               'arraste uma imagem pra usar de fundo · F2 sai',
        marcador:'arraste bonde, portão, posto de PM, ponta de grade, boca de fuga ou a tropa<br>'+comum,
        grade:'aperte e arraste pra traçar a grade — o número de módulos sai do comprimento<br>'+comum,
        pm:'clique põe um posto de PM (é de lá que sai reforço, e a viatura volta pra lá)<br>'+comum,
        fuga:'clique marca por onde se some quando debanda. Marcou uma, as automáticas da máscara desligam<br>'+comum,
        tropa:'clique marca por onde a tropa de choque entra. Sem marcador, ela entra pelo buraco da grade<br>'+comum
      })[ED.modo] || comum;
    }
    $('edRefazer').onclick=()=>{D.mascara=null;A.reconstruir();ED.sujo=true;};
    $('edExportar').onclick=exportar;
  }

  /* Duas saídas, porque são dois arquivos diferentes:

     - arredores é cena própria, mora inteira em dados/cena_arredores.js
       e o editor devolve o arquivo pronto pra substituir;
     - praça, rua e as outras nascem de dados/cenas.js com a foto por
       cima (dados/cenas_foto.js, que é gerado e se perde na próxima
       importação). Pra essas o editor devolve só o remendo, pra colar
       em dados/cenas_editadas.js — que é da mão e entra por último. */
  function nomeDoArquivo(){
    return (D.id && D.id !== 'arredores') ? 'cenas_editadas.js' : 'cena_arredores.js';
  }

  function gerarRemendo(){
    const j=(o)=>JSON.stringify(o);
    const lista=(v)=>v.map(o=>'      '+j(o)).join(',\n');
    return `  /* ${D.nome || D.id} — recortado do editor (F2) em cima da foto.
     Cole dentro de TO.dados.cenasEditadas, em dados/cenas_editadas.js,
     trocando a entrada '${D.id}' que já estiver lá. */
  '${D.id}': {
    mascara:${j(A.codificarMascara())},

    spawns:[
${lista(D.spawns)}
    ],

    entradas:[
${lista(D.entradas)}
    ],

    pmPostos:[
${lista(D.pmPostos)}
    ],

    grades:[
${lista(D.grades)}
    ],

    fugas:[
${lista(D.fugas||[])}
    ]${D.tropaEm ? ',\n\n    tropaEm:'+j(D.tropaEm) : ''}
  },
`;
  }

  /* gera o dados/cena_arredores.js completo, pronto pra substituir */
  function gerarArquivo(){
    if(D.id && D.id !== 'arredores') return gerarRemendo();
    const j=(o)=>JSON.stringify(o);
    const pol=(lista)=>lista.map(p=>
      `      {nome:${j(p.nome)},\n       pontos:${j(p.pontos)}}`).join(',\n');
    return `/* =========================================================
   CENA DOS ARREDORES — gerado pelo editor (F2)
   Coordenadas no espaço da imagem: ${D.largura} x ${D.altura}.
   ========================================================= */
TO.dados.cenaArredores = {

  imagem:${j(D.imagem)},
  largura:${D.largura},
  altura:${D.altura},
  celula:${D.celula},

  poligonos:{
    caminhavel:[
${pol(D.poligonos.caminhavel)}
    ],
    bloqueio:[
${pol(D.poligonos.bloqueio)}
    ]
  },

  /* malha pintada no editor — tem prioridade sobre os polígonos */
  mascara:${j(A.codificarMascara())},

  spawns:[
${D.spawns.map(s=>'    '+j(s)).join(',\n')}
  ],

  entradas:[
${D.entradas.map(e=>'    '+j(e)).join(',\n')}
  ],

  pmPostos:[
${D.pmPostos.map(p=>'    '+j(p)).join(',\n')}
  ],

  grades:[
${D.grades.map(g=>'    '+j(g)).join(',\n')}
  ],

  fugas:[
${(D.fugas||[]).map(f=>'    '+j(f)).join(',\n')}
  ]${D.tropaEm ? ',\n\n  tropaEm:'+j(D.tropaEm) : ''}
};
`;
  }

  function exportar(){
    const txt=gerarArquivo();
    const arq=nomeDoArquivo();
    let cx=$('editorSaida');
    if(cx) cx.remove();
    cx=document.createElement('div');
    cx.id='editorSaida';
    cx.innerHTML=`
      <div class="linha">
        <span>dados/${arq} — baixe e suba no repositório, ou copie e cole</span>
        <button class="bt" id="edBaixar">Baixar arquivo</button>
        <button class="bt" id="edCopiar">Copiar</button>
        <button class="bt" id="edFechar">Fechar</button>
      </div>
      <textarea spellcheck="false"></textarea>`;
    document.body.appendChild(cx);
    cx.querySelector('textarea').value=txt;
    $('edFechar').onclick=()=>cx.remove();
    $('edCopiar').onclick=()=>{cx.querySelector('textarea').select();document.execCommand('copy');};
    $('edBaixar').onclick=()=>{
      const a=document.createElement('a');
      a.href=URL.createObjectURL(new Blob([txt],{type:'text/javascript'}));
      a.download=arq; a.click();
    };
  }

  return {montar, parar, novaNoite, encerrar, alternarEditor, gerarArquivo,
          get tres(){ return tres; }, get bonecos(){ return bonecos; },
          /* quem desenha a cena de perto (o tres.js, ou o palco do jogo 3D) */
          get renderizador(){ return tres ? T : null; },
          /* a mira da bomba aberta ({x, y} no tabuleiro, ou null): o palco
             da cidade desenha ela no chão; e o alcance e o raio de dano (px) */
          get mira(){ return mira && !ED.ativo ? mira : null; },
          get alcanceBomba(){ return P.alcanceBomba; },
          cobertoEmbaixo,
          get raioBomba(){ return C.RAIO_BOMBA || 92; },
          get mioloBomba(){ return C.MIOLO_BOMBA || 46; },
          abrirMira: ()=>abrirMira(null), soltarBomba, cancelarMira,
          alternarVelocidade,
          get zoom(){return zoom;},
          set zoom(v){ zoom=U.limitar(+v||1, 1/kMundo(), ZOOM_MAX); },
          get velocidade(){return velocidade;},
          /* (a lista é a do momento — `velocidadesDe` —: o setter lia uma
             `velocidades` que não existe aqui e o botão Relógio da bancada
             da chegada caía em ReferenceError; o teste das cenas, 24/12/2026) */
          set velocidade(v){ velocidade = velocidadesDe().includes(v) ? v : 1;
                             atualizarBotaoVelocidade(); },
          get config(){return config;},
          /* o vetor da bola de controle, pra quem quiser conferir de fora */
          get eixo(){return teclas.eixo || null;},
          /* a régua cena→canvas do último quadro (s, ox, oy) e o canvas:
             é com isso que os balões da reunião se ancoram no boneco */
          get escala(){return escala;},
          get canvas(){return cv;},
          /* a seta da borda do último quadro, ou null se não teve */
          get seta(){return ultimaSeta;},
          /* a foto da briga do feed não troca a cena com a briga rodando */
          get rodando(){return rodando;},
          get J(){return J;}};
})();
