
/* =========================================================
   CENAS DE BRIGA — praça e rua
   ---------------------------------------------------------
   A cena dos arredores nasceu de uma foto aérea. Estas duas
   são desenhadas, e por isso a geometria e a pintura saem da
   MESMA lista de blocos: o que bloqueia a passagem é
   exatamente o que aparece na tela. Não há como o disco andar
   por cima de um muro que existe só no desenho.

   Mesmo tamanho de tela e mesma célula da cena dos arredores,
   pra o resto do dia de jogo não precisar saber de nada.
   ========================================================= */
TO.dados = TO.dados || {};

TO.dados.cenas = (function(){
  const W = 1536, H = 1024, CEL = 8;

  const retangulo = b => ({rot:b.tipo, pontos:[
    [b.x, b.y], [b.x+b.w, b.y], [b.x+b.w, b.y+b.h], [b.x, b.y+b.h]]});

  /* o chão inteiro é pisável; o que tira o chão é a lista de blocos */
  const montar = cena => Object.assign({
    largura:W, altura:H, celula:CEL, imagem:null,
    poligonos:{
      caminhavel:[{rot:'chão', pontos:[[0,0],[W,0],[W,H],[0,H]]}],
      bloqueio: cena.blocos.map(retangulo)
    }
  }, cena);

  /* =======================================================
     PRAÇA
     Praça de bairro de cidade grande do Nordeste: um largo
     aberto, pouca árvore, coreto no meio e o comércio nas
     bordas — boteco, quiosque, banca. A rua contorna os
     quatro lados e uma transversal chega no meio de cada
     borda: são quatro esquinas, uma por lado. Espaço aberto
     é o que a briga pede; canteiro fechado só atrapalha.
     ======================================================= */
  const blocosPraca = [];
  const bp = (x,y,w,h,tipo,extra)=>blocosPraca.push(
    Object.assign({x,y,w,h,tipo}, extra||{}));

  /* A régua da praça, a mesma que cenario.js usa pra pintar:
     fachada → rua de contorno → largo → rua de contorno → fachada.
     A boca de cada transversal é o vão no meio de cada borda: são as
     quatro esquinas, uma por lado. */
  const P_VAO = 190;              // largura da boca de cada transversal
  const P_MX = 226, P_MY = 250;   // do canto da tela até a borda do largo
  const P_FX = 96,  P_FY = 120;   // fundo da fachada (leste-oeste / norte-sul)
  const P_CX = W/2, P_CY = H/2;
  const vaoX0 = P_CX - P_VAO/2, vaoX1 = P_CX + P_VAO/2;
  const vaoY0 = P_CY - P_VAO/2, vaoY1 = P_CY + P_VAO/2;

  bp(0,       0, vaoX0,   P_FY, 'igreja');            // norte-oeste
  bp(vaoX1,   0, W-vaoX1, P_FY, 'predio');            // norte-leste
  bp(0,     H-P_FY, vaoX0,   P_FY, 'predio');         // sul-oeste
  bp(vaoX1, H-P_FY, W-vaoX1, P_FY, 'boteco');         // sul-leste: os botecos
  bp(0,     P_FY, P_FX, vaoY0-P_FY, 'predio');        // oeste-norte
  bp(0,     vaoY1, P_FX, H-P_FY-vaoY1, 'predio');     // oeste-sul
  bp(W-P_FX, P_FY, P_FX, vaoY0-P_FY, 'predio');       // leste-norte
  bp(W-P_FX, vaoY1, P_FX, H-P_FY-vaoY1, 'sobrado');   // leste-sul

  /* o coreto no centro, oitavado — desenhado como bloco redondo */
  bp(P_CX-60, P_CY-60, 120, 120, 'coreto', {redondo:true});

  /* pouca árvore: dois canteiros compridos, encostados na borda, e só.
     O miolo fica limpo — é lá que a briga acontece. */
  bp(320, 300, 150, 74, 'canteiro');
  bp(1066, 650, 150, 74, 'canteiro');

  /* o comércio da borda, que é o que dá cara de praça de bairro:
     quiosque de pipoca, banca de jornal e o carrinho de lanche */
  bp(320, 660, 128, 72, 'quiosque');
  bp(1160, 292, 112, 72, 'banca');
  bp(940, 292, 130, 72, 'quiosque');

  /* carros no meio-fio da rua de contorno, sem tampar as bocas */
  for(const [cx,cy] of [[200,180],[1244,180],[200,834],[1244,834]])
    bp(cx, cy, 92, 46, 'carro');

  const praca = montar({
    id:'praca', nome:'Praça',
    /* onde a faixa fica estendida (dono, 09/09/2026): o ponto é no chão,
       na frente da parede/alambrado; `dir` aponta pra parede, e o topo
       da faixa vira pra lá — virada pro campo, ela fica vertical na
       lateral e deitada atrás do gol */
    faixas:{mandante:{x:207, y:490, len:150, dir:[-1,0]}, visitante:{x:1306, y:493, len:150, dir:[1,0]}}, pintura:'praca', blocos:blocosPraca,
    /* A REUNIÃO DA TORCIDA SEM SEDE (decisão do dono, 22/09/2026): a
       pequena senta na praça do bairro — o C de cadeiras no largo do
       meio (o retângulo livre da malha, conferido), o presidente à
       direita */
    ...(()=>{ const c = cadeirasEmC(620, 440, 920, 620); return {cadeiras:c.cadeiras, presidente:c.presidente}; })(),
    /* aqui não se entra em estádio nenhum: quem sai da praça sai pela rua */
    local:'Na praça',
    /* praça de bairro não tem operação montada: quem responde é a PM
       do posto, e ela vem a pé (GDD §12) */
    tropaChoque:false,
    saida:{perto:'Sair pela rua', longe:'Saída (leve o líder)',
           feito:'sua torcida saiu da praça com a rua na mão',
           dica:'Leve o líder até a boca de rua da sua torcida.'},
    /* postes e mobiliário só de desenho, que o corpo desvia sozinho */
    enfeites:[
      {tipo:'poste', x:300, y:290}, {tipo:'poste', x:1236, y:290},
      {tipo:'poste', x:300, y:734}, {tipo:'poste', x:1236, y:734},
      {tipo:'orelhao', x:1276, y:420},
      {tipo:'lixeira', x:700, y:290}, {tipo:'lixeira', x:836, y:734},
      {tipo:'banco', x:560, y:512, ang:0}, {tipo:'banco', x:976, y:512, ang:0},
      {tipo:'banco', x:768, y:360, ang:1}, {tipo:'banco', x:768, y:664, ang:1},
      /* as mesas do boteco da borda sul, viradas pro largo */
      {tipo:'mesa', x:900, y:742}, {tipo:'mesa', x:1000, y:754},
      {tipo:'mesa', x:1100, y:742}
    ],
    /* varal de bandeirinha atravessando a praça, de poste a poste */
    varais:[[[300,290],[1236,290]], [[300,734],[1236,734]]],
    spawns:[
      /* cada bonde entra por uma esquina; as outras duas ficam livres
         pra quem quiser flanquear */
      {id:'mandante1', rot:'1º ESCALÃO', lado:'mandante', x:110, y:512, jogador:true,
       entrada:'esquina_leste'},
      {id:'mandante2', rot:'2º ESCALÃO', lado:'mandante', x:768, y:950,
       entrada:'esquina_leste'},
      {id:'visitante1',rot:'BONDE RIVAL',lado:'visitante',x:1426, y:512,
       guarda:true, entrada:'esquina_oeste'},
      {id:'visitante2',rot:'RETAGUARDA',  lado:'visitante',x:768, y:74,
       guarda:true, entrada:'esquina_oeste'}
    ],
    /* Eles estão na praça deles e não vieram atrás de ninguém: só se
       mexem quando o outro bonde chega perto. Aqui o gatilho é
       distância e não lugar — praça não tem porta pra vigiar. */
    gatilho:{lado:'mandante', perto:260, rot:'DE OLHO',
             espera:'eles ainda não se mexeram',
             aviso:'eles viram o bonde e vieram'},
    /* quatro esquinas, uma em cada borda: as duas do meio são objetivo,
       as de cima e de baixo servem de fuga e de entrada da PM */
    entradas:[
      {id:'esquina_oeste', rot:'ESQUINA OESTE', lado:'visitante', x:48,   y:512, raio:46, dir:[-1,0]},
      {id:'esquina_leste', rot:'ESQUINA LESTE', lado:'mandante',  x:1488, y:512, raio:46, dir:[1,0]},
      {id:'esquina_norte', rot:'ESQUINA NORTE', lado:'neutro',    x:768,  y:40,  raio:46, dir:[0,-1]},
      {id:'esquina_sul',   rot:'ESQUINA SUL',   lado:'neutro',    x:768,  y:984, raio:46, dir:[0,1]}
    ],
    /* a viatura para na rua de contorno, longe das bocas */
    pmPostos:[
      {x:420, y:185}, {x:1116, y:185}, {x:420, y:839}, {x:1116, y:839}
    ],
    /* gradil de canteiro: quebra e vira arma, como no GDD §12 */
    grades:[
      {id:'gradil_norte', rot:'GRADIL DO CANTEIRO',
       de:{x:310,y:290}, ate:{x:480,y:290}, modulos:3, espessura:9},
      {id:'gradil_sul',   rot:'GRADIL DO CANTEIRO',
       de:{x:1056,y:640}, ate:{x:1226,y:640}, modulos:3, espessura:9}
    ]
  });

  /* =======================================================
     AS TRÊS RUAS
     Mesma planta nas três: pista larga atravessando a tela,
     calçada larga dos dois lados e uma transversal em cada
     ponta — duas esquinas de cada lado. O que muda é o bairro
     em volta, porque esbarrão no Pirambu não pode abrir a
     mesma tela do esbarrão na Aldeota. A tática continua a
     mesma de propósito; o cenário é que conta de onde é.
     ======================================================= */
  const PONTA = 250;              // largura da transversal de cada ponta

  function fazRua(cfg){
    const blocos = [];
    const br = (x,y,w,h,tipo,extra)=>blocos.push(
      Object.assign({x,y,w,h,tipo}, extra||{}));

    /* as duas fileiras, cada uma parando antes das pontas */
    const fila = (cima)=>{
      const L = cima ? cfg.norte : cfg.sul;
      let x = PONTA, i = cima ? 0 : 40;
      while(x < W-PONTA){
        const larg = Math.min(L.larg + ((i*97) % L.varia), W-PONTA-x);
        if(larg < 40) break;
        const fundo = L.fundo + ((i*53) % 60);
        br(x, cima ? 0 : H-fundo, larg-8, fundo, L.tipos[i % L.tipos.length], {n:i});
        x += larg; i++;
      }
    };
    fila(true); fila(false);

    /* as quatro quinas das transversais */
    const q = cfg.quinas;
    br(0, 0, PONTA-40, 190, q[0], {n:80});
    br(W-PONTA+40, 0, PONTA-40, 190, q[1], {n:81});
    br(0, H-190, PONTA-40, 190, q[2], {n:82});
    br(W-PONTA+40, H-190, PONTA-40, 190, q[3], {n:83});

    /* o mobiliário do meio-fio: é o que muda de bairro pra bairro */
    for(const b of cfg.mobilia || []) br(...b);
    /* carros nas duas faixas de estacionamento */
    for(const [cx,cy] of cfg.carros) br(cx, cy, 96, 46, 'carro');

    return montar(Object.assign({
      blocos, tropaChoque:false,
      saida:{perto:'Furar pra fora', longe:'Boca da rua (leve o líder)',
             feito:'sua torcida furou o cerco e sumiu na rua',
             dica:'Leve o líder até a ponta da rua que é sua.'},
      varais:[],
      spawns:[
        /* cada bonde entra por uma ponta; as transversais das quinas dão
           a volta, então dá pra flanquear em vez de bater de frente */
        {id:'mandante1', rot:'1º ESCALÃO', lado:'mandante', x:120, y:512, jogador:true,
         entrada:'boca_leste'},
        {id:'mandante2', rot:'2º ESCALÃO', lado:'mandante', x:120, y:290,
         entrada:'boca_leste'},
        {id:'visitante1',rot:'BONDE RIVAL',lado:'visitante',x:1416, y:512,
         guarda:true, entrada:'boca_oeste'},
        {id:'visitante2',rot:'RETAGUARDA', lado:'visitante',x:1416, y:740,
         guarda:true, entrada:'boca_oeste'}
      ],
      /* parados na ponta deles até o bonde chegar perto — a mesma
         regra da praça, porque é a mesma situação */
      gatilho:{lado:'mandante', perto:260, rot:'DE OLHO',
               espera:'eles ainda não se mexeram',
               aviso:'eles viram o bonde e vieram'},
      entradas:[
        {id:'boca_oeste', rot:'BOCA DA RUA', lado:'visitante', x:40,   y:512, raio:48, dir:[-1,0]},
        {id:'boca_leste', rot:'FIM DA RUA',  lado:'mandante',  x:1496, y:512, raio:48, dir:[1,0]}
      ],
      /* a PM fecha as duas pontas, que é onde a rua tem saída */
      pmPostos:[{x:150, y:700}, {x:1400, y:300}, {x:880, y:430}],
      grades:[]
    }, cfg.cena));
  }

  /* --- periferia: favela e classe baixa --------------------------------
     Asfalto remendado, muro pichado, boteco com mesa de plástico na
     porta, caçamba de entulho e quintal de terra batida atrás. */
  const rua = fazRua({
    norte:{larg:150, varia:110, fundo:210, tipos:['casa','sobrado','casa','casa']},
    sul:  {larg:150, varia:110, fundo:200, tipos:['casa','casa','boteco','casa','casa']},
    quinas:['sobrado','casa','casa','boteco'],
    mobilia:[[420, 690, 150, 70, 'cacamba'], [980, 286, 150, 70, 'cacamba']],
    carros:[[320,290],[700,290],[1160,290],[330,700],[760,700],[1150,700]],
    cena:{
      id:'rua', nome:'Rua', pintura:'rua', local:'Na rua',
      enfeites:[
        {tipo:'poste', x:340, y:330}, {tipo:'poste', x:780, y:330},
        {tipo:'poste', x:1200, y:330},
        {tipo:'poste', x:400, y:694}, {tipo:'poste', x:880, y:694},
        {tipo:'poste', x:1240, y:694},
        {tipo:'lixeira', x:560, y:330}, {tipo:'lixeira', x:1040, y:694},
        {tipo:'mesa', x:1180, y:756}, {tipo:'mesa', x:1256, y:768},
        {tipo:'lombada', x:768, y:512}
      ],
      varais:[[[340,330],[400,694]], [[880,694],[1200,330]]]
    }
  });

  /* --- classe média ----------------------------------------------------
     Casa de muro baixo com garagem e jardim na frente, predinho de três
     andares, padaria na esquina e árvore nova plantada no meio-fio. */
  const ruaMedia = fazRua({
    norte:{larg:170, varia:80, fundo:220, tipos:['casa-media','casa-media','predinho']},
    sul:  {larg:170, varia:80, fundo:214, tipos:['casa-media','predinho','casa-media']},
    quinas:['padaria','casa-media','casa-media','predinho'],
    /* a árvore de calçada é obstáculo: é o que muda a briga de bairro */
    mobilia:[[360, 260, 54, 54, 'arvore-rua'], [700, 260, 54, 54, 'arvore-rua'],
             [1040, 260, 54, 54, 'arvore-rua'],
             [470, 706, 54, 54, 'arvore-rua'], [810, 706, 54, 54, 'arvore-rua'],
             [1150, 706, 54, 54, 'arvore-rua'],
             [560, 700, 120, 60, 'ponto-onibus']],
    /* aqui o carro fica na vaga pintada, não em cima da calçada */
    carros:[[440,344],[820,344],[1160,344],[330,630],[930,630],[1250,630]],
    cena:{
      id:'rua-media', nome:'Rua de classe média', pintura:'rua-media',
      local:'Na rua, bairro de classe média',
      enfeites:[
        {tipo:'poste', x:300, y:340}, {tipo:'poste', x:900, y:340},
        {tipo:'poste', x:1290, y:340},
        {tipo:'poste', x:380, y:684}, {tipo:'poste', x:990, y:684},
        {tipo:'poste', x:1300, y:684},
        {tipo:'lixeira', x:640, y:340}, {tipo:'lixeira', x:1080, y:684},
        {tipo:'mesa', x:196, y:760}, {tipo:'mesa', x:196, y:840},
        {tipo:'lombada', x:768, y:512}
      ]
    }
  });

  /* --- classe alta -----------------------------------------------------
     Muro alto com cerca elétrica, guarita em cada portão, torre com
     piscina na cobertura e mangueira grande sombreando a calçada. */
  const ruaNobre = fazRua({
    norte:{larg:250, varia:60, fundo:230, tipos:['torre','jardim-alto','torre']},
    sul:  {larg:250, varia:60, fundo:226, tipos:['jardim-alto','torre','jardim-alto']},
    quinas:['torre','jardim-alto','jardim-alto','torre'],
    mobilia:[[330, 250, 68, 68, 'arvore-grande'], [700, 250, 68, 68, 'arvore-grande'],
             [1070, 250, 68, 68, 'arvore-grande'],
             [420, 706, 68, 68, 'arvore-grande'], [790, 706, 68, 68, 'arvore-grande'],
             [1160, 706, 68, 68, 'arvore-grande'],
             [560, 252, 70, 64, 'guarita'], [960, 706, 70, 64, 'guarita']],
    carros:[[470,344],[860,344],[1230,344],[300,630],[900,630],[1270,630]],
    cena:{
      id:'rua-nobre', nome:'Rua de classe alta', pintura:'rua-nobre',
      local:'Na rua, bairro nobre',
      enfeites:[
        {tipo:'poste', x:250, y:346}, {tipo:'poste', x:640, y:346},
        {tipo:'poste', x:1010, y:346}, {tipo:'poste', x:1380, y:346},
        {tipo:'poste', x:250, y:678}, {tipo:'poste', x:640, y:678},
        {tipo:'poste', x:1010, y:678}, {tipo:'poste', x:1380, y:678},
        {tipo:'lixeira', x:880, y:346}, {tipo:'lixeira', x:1240, y:678}
      ]
    }
  });

  /* =======================================================
     BAR DA RIVAL
     Esquina de bairro com o bar da outra torcida. A rua de
     sempre atravessando o quadro e uma transversal descendo
     da borda de cima: é ela que faz a esquina, e o bar é o
     prédio da quina a leste dela.

     O bar aqui não é bloco maciço — é SALÃO. Parede em volta
     com uma porta virada pra rua, e dentro balcão, sinuca,
     freezer e pilha de engradado. A briga entra: quem ataca
     desce a transversal e toma o salão; quem defende está lá
     dentro e só descobre o ataque quando um rival aparece na
     frente do bar (D.gatilho), porque olhar através de parede
     seria trapaça dos dois lados.
     ======================================================= */
  const blocosBar = [];
  const bb = (x,y,w,h,tipo,extra)=>blocosBar.push(
    Object.assign({x,y,w,h,tipo}, extra||{}));

  /* a transversal: x 885..1050, da borda de cima até a rua */
  const BAR_X0 = 1050, BAR_X1 = 1420;   // parede oeste e leste do salão
  const BAR_Y0 = 140,  BAR_Y1 = 450;    // fundo e frente
  const PAR = 22;                       // espessura da parede
  const PORTA = [1150, 1215];           // o vão da porta, na parede da frente

  /* as quatro paredes do salão, com o vão da porta na da frente */
  bb(BAR_X0, BAR_Y0, BAR_X1-BAR_X0, PAR, 'parede-bar');
  bb(BAR_X0, BAR_Y0, PAR, BAR_Y1-BAR_Y0, 'parede-bar');
  bb(BAR_X1-PAR, BAR_Y0, PAR, BAR_Y1-BAR_Y0, 'parede-bar');
  bb(BAR_X0, BAR_Y1-PAR, PORTA[0]-BAR_X0, PAR, 'parede-bar');
  bb(PORTA[1], BAR_Y1-PAR, BAR_X1-PORTA[1], PAR, 'fachada-bar');

  /* o que tem dentro, e que também é obstáculo */
  bb(1090, 176, 290, 34, 'balcao');       // balcão encostado no fundo
  bb(1180, 262, 124, 68, 'sinuca');       // sinuca no meio do salão
  /* freezer e engradado encostados nas laterais, nunca na frente da
     porta: o vão é estreito e móvel atravessado ali fecha a invasão */
  bb(1076, 296, 58, 46, 'freezer');
  bb(1076, 354, 58, 46, 'freezer');
  bb(1330, 352, 64, 56, 'engradado');

  /* o sobrado em cima do bar e o vizinho de parede, a leste */
  bb(1050, 0, 486, 130, 'sobrado', {n:80});
  bb(1430, 140, 106, 310, 'casa', {n:81});

  /* a vizinhança: casa e sobrado dos dois lados da rua. Em cima a
     fileira para na transversal; embaixo atravessa, que a esquina é T. */
  for(let k=0;k<5;k++) bb(k*180, 0, 165, 210 + (k%3)*40, k%3===1?'sobrado':'casa', {n:k});
  for(let k=0;k<7;k++) bb(k*222, 860, 204, 164, k%4===2?'boteco':'casa', {n:k+20});

  /* o que vira arma: caçamba, carro no meio-fio e engradado de cerveja */
  bb(620, 690, 150, 70, 'cacamba');
  for(const [cx,cy] of [[300,300],[700,300],[430,700],[1140,780]])
    bb(cx, cy, 96, 46, 'carro');
  /* engradado empilhado na ponta do deck, do lado de fora */
  bb(1442, 476, 70, 60, 'engradado');
  bb(1442, 544, 70, 60, 'engradado');

  const bar = montar({
    id:'bar', nome:'Bar',
    /* onde a faixa fica estendida (dono, 09/09/2026): o ponto é no chão,
       na frente da parede/alambrado; `dir` aponta pra parede, e o topo
       da faixa vira pra lá — virada pro campo, ela fica vertical na
       lateral e deitada atrás do gol */
    faixas:{mandante:{x:324, y:190, len:130, dir:[-1,0]}, visitante:{x:900, y:500, len:130, dir:[1,0]}}, pintura:'bar', blocos:blocosBar,
    local:'No bar deles',
    saida:{perto:'Tomar o bar', longe:'Balcão do bar (leve o líder)',
           feito:'sua torcida tomou o bar deles',
           dica:'Leve o líder pra dentro, até o balcão.'},
    enfeites:[
      {tipo:'poste', x:520, y:430}, {tipo:'poste', x:980, y:430},
      {tipo:'poste', x:1340, y:760},
      {tipo:'lixeira', x:840, y:430},
      {tipo:'mesa', x:1090, y:505}, {tipo:'mesa', x:1200, y:520},
      {tipo:'mesa', x:1310, y:500}, {tipo:'mesa', x:1150, y:548},
      {tipo:'orelhao', x:640, y:434}
    ],
    /* a bandeirinha do bar, pendurada de poste a poste na frente dele */
    varais:[[[980,430],[1340,430]]],
    spawns:[
      /* a gente desce a transversal; eles já estão dentro do salão */
      {id:'mandante1', rot:'1º ESCALÃO', lado:'mandante', x:944, y:132, jogador:true,
       entrada:'porta_bar'},
      {id:'mandante2', rot:'2º ESCALÃO', lado:'mandante', x:966, y:250,
       entrada:'porta_bar'},
      {id:'visitante1',rot:'DONOS DA CASA',  lado:'visitante', x:1140, y:236, guarda:true,
       entrada:'fuga_oeste'},
      {id:'visitante2',rot:'NA MESA DE TRÁS',lado:'visitante', x:1344, y:262, guarda:true,
       entrada:'fuga_oeste'}
    ],
    entradas:[
      /* o alvo é o balcão, lá no fundo: com o salão caminhável, parar na
         porta seria tomar a calçada e chamar de bar. Tem de atravessar. */
      {id:'porta_bar',  rot:'BALCÃO DO BAR', lado:'mandante', x:1240, y:236, raio:44, dir:[0,-1]},
      {id:'fuga_oeste', rot:'FIM DA RUA',   lado:'visitante', x:40,   y:512, raio:46, dir:[-1,0]}
    ],
    /* Eles estão de costas pra rua até alguém aparecer na porta. O
       gatilho é geográfico de propósito: acordar por linha de visão
       faria a torcida enxergar através da parede do salão, e acordar
       no relógio faria eles saberem antes de haver o que saber. */
    gatilho:{x:1182, y:520, raio:150, lado:'mandante',
             rot:'FRENTE DO BAR',
             espera:'os donos da casa ainda não te viram',
             aviso:'gritaram lá dentro — o bar inteiro veio pra porta'},
    /* o gradil da calçada é o que segura a investida — e quebra */
    grades:[
      {id:'gradil_bar', rot:'GRADIL DA CALÇADA',
       de:{x:1040, y:568}, ate:{x:1436, y:568}, modulos:6, espessura:9}
    ],
    pmPostos:[{x:400, y:512}, {x:760, y:840}, {x:1450, y:770}]
  });

  /* =======================================================
     ALVO COMERCIAL
     Rua de comércio de centro: joalheria com porta de aço,
     agência bancária com vestíbulo de caixa eletrônico,
     vitrine de loja de roupa e guarita de segurança. Aqui
     quem enfrenta a torcida é segurança particular, e a PM
     chega mais rápido do que em briga de bonde.
     ======================================================= */
  const blocosCom = [];
  const bc = (x,y,w,h,tipo,extra)=>blocosCom.push(
    Object.assign({x,y,w,h,tipo}, extra||{}));

  /* fileira norte: loja de roupa, joalheria no meio, mercadinho */
  bc(0,   0, 380, 250, 'vitrine', {rot:'MODAS'});
  bc(400, 0, 380, 250, 'joalheria');
  bc(800, 0, 330, 250, 'vitrine', {rot:'MERCADINHO'});
  bc(1150,0, 386, 250, 'predio');
  /* fileira sul: a agência, com o vestíbulo do caixa eletrônico */
  bc(0,    790, 420, 234, 'predio');
  bc(440,  760, 460, 264, 'banco');
  bc(920,  790, 616, 234, 'predio');
  /* guarita, banca e o carro-forte parado no meio-fio */
  bc(1230, 300, 80, 80, 'guarita');
  bc(250,  690, 150, 70, 'cacamba');
  bc(600,  650, 180, 76, 'carroforte');
  for(const [cx,cy] of [[120,300],[900,300],[1000,660],[1330,660]])
    bc(cx, cy, 96, 46, 'carro');

  const comercio = montar({
    id:'comercio', nome:'Comércio', pintura:'comercio', blocos:blocosCom,
    local:'No comércio',
    saida:{perto:'Arrombar e levar', longe:'Porta de aço (leve o líder)',
           feito:'a porta de aço cedeu e a turma levou o que deu',
           dica:'Leve o líder até a porta de aço da joalheria.'},
    enfeites:[
      {tipo:'poste', x:300, y:290}, {tipo:'poste', x:780, y:290},
      {tipo:'poste', x:1180, y:740}, {tipo:'poste', x:420, y:740},
      {tipo:'lixeira', x:960, y:290}, {tipo:'lixeira', x:700, y:742},
      {tipo:'lombada', x:768, y:512}
    ],
    varais:[],
    spawns:[
      {id:'mandante1', rot:'1º ESCALÃO', lado:'mandante', x:110, y:512, jogador:true,
       entrada:'porta_aco'},
      {id:'mandante2', rot:'CAMPANA',    lado:'mandante', x:170, y:640,
       entrada:'porta_aco'},
      /* segurança particular: pouca gente, mas armada de cassetete */
      {id:'visitante1',rot:'SEGURANÇA',  lado:'visitante', x:1290, y:420,
       entrada:'fuga_leste'},
      {id:'visitante2',rot:'REFORÇO',    lado:'visitante', x:1400, y:560,
       entrada:'fuga_leste'}
    ],
    entradas:[
      {id:'porta_aco',  rot:'PORTA DE AÇO', lado:'mandante',  x:590, y:262, raio:50, dir:[0,-1]},
      {id:'fuga_leste', rot:'FIM DA RUA',   lado:'visitante', x:1496, y:512, raio:46, dir:[1,0]}
    ],
    /* a grade de proteção da vitrine: cai depois de muita pancada */
    grades:[
      {id:'grade_vitrine', rot:'GRADE DA VITRINE',
       de:{x:400, y:302}, ate:{x:780, y:302}, modulos:5, espessura:10}
    ],
    /* comércio tem câmera e botão de pânico: a PM já está na esquina */
    pmPostos:[{x:200, y:512}, {x:1350, y:512}, {x:768, y:400}, {x:768, y:640}]
  });

  /* =======================================================
     CT DO CLUBE
     O centro de treinamento: muro alto, portão de chapa,
     campo de treino, vestiário, arquibancadinha de torcedor
     e o ônibus da delegação parado. Pressionar o clube é
     furar o portão e chegar no gramado onde o elenco treina.
     ======================================================= */
  const blocosCT = [];
  const bt2 = (x,y,w,h,tipo,extra)=>blocosCT.push(
    Object.assign({x,y,w,h,tipo}, extra||{}));

  /* o muro do CT fecha os quatro lados, com o portão a oeste */
  bt2(0,    0, W, 96, 'muro');
  bt2(0, H-96, W, 96, 'muro');
  bt2(0,   96, 60, 300, 'muro');
  bt2(0,  628, 60, 300, 'muro');
  bt2(W-60, 96, 60, H-192, 'muro');

  /* vestiário e sala de imprensa, no fundo leste */
  bt2(1180, 200, 296, 240, 'vestiario');
  bt2(1180, 580, 296, 240, 'vestiario');
  /* a arquibancadinha de quem vê o treino */
  bt2(300, 130, 620, 80, 'arquibancada');
  /* o ônibus da delegação, parado no saibro de frente pro portão */
  bt2(130, 690, 210, 96, 'onibus');
  /* material de treino: o carrinho de bola e os manequins de barreira */
  bt2(980, 470, 70, 90, 'engradado');
  for(const [cx,cy] of [[820,300],[880,300],[940,300]])
    bt2(cx, cy, 26, 26, 'manequim');

  const ct = montar({
    id:'ct', nome:'CT', pintura:'ct', blocos:blocosCT,
    local:'No CT do clube',
    saida:{perto:'Chegar no elenco', longe:'Gramado (leve o líder)',
           feito:'a torcida chegou no gramado e o elenco ouviu o que tinha de ouvir',
           dica:'Leve o líder até o meio do gramado.'},
    enfeites:[
      {tipo:'poste', x:180, y:420}, {tipo:'poste', x:180, y:620},
      {tipo:'poste', x:1120, y:420}, {tipo:'poste', x:1120, y:620},
      {tipo:'lixeira', x:1000, y:640}
    ],
    varais:[],
    spawns:[
      {id:'mandante1', rot:'1º ESCALÃO', lado:'mandante', x:120, y:512, jogador:true,
       entrada:'gramado'},
      {id:'mandante2', rot:'2º ESCALÃO', lado:'mandante', x:150, y:620,
       entrada:'gramado'},
      /* seguranças do clube: linha na frente do vestiário */
      {id:'visitante1',rot:'SEGURANÇA DO CT', lado:'visitante', x:1120, y:420,
       entrada:'portao_ct'},
      {id:'visitante2',rot:'ROUPEIRO E CIA',  lado:'visitante', x:1120, y:640,
       entrada:'portao_ct'}
    ],
    entradas:[
      {id:'gramado',   rot:'MEIO DO GRAMADO', lado:'mandante',  x:700, y:512, raio:60, dir:[1,0]},
      {id:'portao_ct', rot:'PORTÃO DE CHAPA', lado:'visitante', x:30,  y:512, raio:48, dir:[-1,0]}
    ],
    /* o alambrado que separa a área do treino do estacionamento */
    grades:[
      {id:'alambrado', rot:'ALAMBRADO DO CAMPO',
       de:{x:360, y:250}, ate:{x:360, y:790}, modulos:7, espessura:10}
    ],
    /* CT tem segurança e a PM demora: é propriedade privada, longe da rua */
    pmPostos:[{x:120, y:300}, {x:120, y:760}]
  });

  /* =======================================================
     O LOTE DE 19/08 (pedido do dono): as tretas com palco
     próprio, as duas emboscadas de estrada, e os três
     estádios por capacidade. Todas nascem SEM desenho — o
     chão é a foto e a máscara vem dela (importar_cena_foto);
     as coordenadas aqui são aproximadas de propósito, porque
     o puxador reencosta cada marcador no chão mais perto.
     ======================================================= */
  const cenaDeFoto = cfg => montar(Object.assign({
    blocos:[], enfeites:[], varais:[], grades:[], pintura:null
  }, cfg));

  /* 5x5: a viela entre os quintais — corredor de ponta a ponta */
  const tretaBeco = cenaDeFoto({
    id:'treta-beco', nome:'Beco', local:'No beco, treta marcada',
    saida:{perto:'Furar pra fora', longe:'Boca do beco (leve o líder)',
           feito:'sua torcida furou pra fora do beco',
           dica:'Leve o líder até a boca do beco que é sua.'},
    spawns:[
      {id:'mandante1', rot:'NOSSO BONDE', lado:'mandante', x:140, y:512,
       jogador:true, entrada:'boca_leste'},
      {id:'visitante1',rot:'BONDE DELES', lado:'visitante', x:1400, y:512,
       guarda:true, entrada:'boca_oeste'}
    ],
    gatilho:{lado:'mandante', perto:260, rot:'DE OLHO',
             espera:'eles ainda não se mexeram',
             aviso:'eles viram o bonde e vieram'},
    entradas:[
      {id:'boca_oeste', rot:'BOCA DO BECO', lado:'visitante', x:40,   y:512, raio:46, dir:[-1,0]},
      {id:'boca_leste', rot:'FIM DO BECO',  lado:'mandante',  x:1496, y:512, raio:46, dir:[1,0]}
    ],
    pmPostos:[{x:150, y:640}, {x:1400, y:380}]
  });

  /* 7x7: o pátio murado do galpão */
  const tretaGalpao = cenaDeFoto({
    id:'treta-galpao', nome:'Galpão', local:'No pátio do galpão, treta marcada',
    saida:{perto:'Furar pra fora', longe:'Saída do pátio (leve o líder)',
           feito:'sua torcida saiu do pátio por cima',
           dica:'Leve o líder até a saída do pátio.'},
    spawns:[
      {id:'mandante1', rot:'NOSSO BONDE', lado:'mandante', x:350, y:620,
       jogador:true, entrada:'boca_leste'},
      {id:'visitante1',rot:'BONDE DELES', lado:'visitante', x:1050, y:400,
       guarda:true, entrada:'boca_oeste'}
    ],
    gatilho:{lado:'mandante', perto:260, rot:'DE OLHO',
             espera:'eles ainda não se mexeram',
             aviso:'eles viram o bonde e vieram'},
    entradas:[
      {id:'boca_oeste', rot:'CANTO DO PÁTIO', lado:'visitante', x:200,  y:280, raio:46, dir:[-1,0]},
      {id:'boca_leste', rot:'SAÍDA DO PÁTIO', lado:'mandante',  x:1240, y:700, raio:46, dir:[1,0]}
    ],
    pmPostos:[{x:280, y:300}, {x:1180, y:720}]
  });

  /* 10x10: o campo de terra murado — a arena inteira */
  const tretaCampo = cenaDeFoto({
    id:'treta-campo', nome:'Campo de terra', local:'No campo de terra, treta marcada',
    saida:{perto:'Furar pra fora', longe:'Canto do campo (leve o líder)',
           feito:'sua torcida saiu do campo por cima',
           dica:'Leve o líder até o canto do campo.'},
    spawns:[
      {id:'mandante1', rot:'NOSSO BONDE', lado:'mandante', x:480, y:600,
       jogador:true, entrada:'boca_leste'},
      {id:'visitante1',rot:'BONDE DELES', lado:'visitante', x:1050, y:440,
       guarda:true, entrada:'boca_oeste'}
    ],
    gatilho:{lado:'mandante', perto:280, rot:'DE OLHO',
             espera:'eles ainda não se mexeram',
             aviso:'eles viram o bonde e vieram'},
    entradas:[
      {id:'boca_oeste', rot:'CANTO NORTE', lado:'visitante', x:330,  y:300, raio:46, dir:[-1,0]},
      {id:'boca_leste', rot:'CANTO SUL',   lado:'mandante',  x:1200, y:720, raio:46, dir:[1,0]}
    ],
    pmPostos:[{x:520, y:280}, {x:1050, y:760}]
  });

  /* emboscada 1: o pátio do posto — a caravana parada nas bombas e
     eles descendo por todo lado. Quem defende é o visitante (nós). */
  /* AS DUAS EMBOSCADAS SÃO A MESMA CENA, com dois cenários: quem é
     atacado fica em volta do ônibus, no meio da tela, e quem ataca
     desce por uma ponta, em turma única (régua do dono, 22/08/2026 —
     antes eram duas pontas). Daí os dois
     dois spawns do lado emboscado e o `espalharBonde`, que reparte o
     bonde entre eles em vez de deixar um ponto vazio.

     E ali não se corre de ver o tamanho do outro: emboscada é gente
     que veio pra isso e caravana que não tem pra onde ir. Corre-se de
     sangue, pelo preço de sempre (30% no chão).

     QUEM ATACA VEM EM UMA TURMA SÓ (correção do dono, 22/08/2026): o
     bonde de emboscada desce junto, por um ponto só. O segundo ponto
     deles saiu das duas cenas, e o `espalharBonde` agora nomeia o lado
     que se espalha — o emboscado, em volta do ônibus. */
  const embPosto = cenaDeFoto({
    id:'emb-posto', nome:'Posto', local:'No posto, na parada da caravana',
    /* QUEM ARMA EMBOSCADA NÃO RECUA DA PM (correção do dono,
       23/08/2026). O recuo por alerta foi calibrado pros arredores do
       estádio, onde existe cordão pra abrir distância. Na estrada não
       existe cordão: quem fechou a pista escolheu o lugar e a hora, e
       virava as costas assim que o alerta passava de 78 — medido, em
       2 de 6 emboscadas o atacante recuava sem levar um soco. A PM
       segue carregando e prendendo; o que ela não faz é cancelar a
       emboscada. */
    espalharBonde:'visitante', semFugaPorMinoria:true, marchaAoInimigo:true,
    semRecuoPM:true, saidasOnibus:[{x:639, y:672, dx:0, dy:-1}, {x:858, y:672, dx:0, dy:-1}], firmaEm:{x:480, y:640}, sangue:0.5,
    saida:{perto:'Voltar pro ônibus', longe:'Ônibus (leve o líder)',
           feito:'a torcida voltou pro ônibus e a caravana seguiu',
           dica:'Leve o líder de volta pro ônibus.'},
    spawns:[
      {id:'mandante1', rot:'ELES, PELA PISTA',  lado:'mandante', x:200,  y:820,
       entrada:'ent_mandante'},
      {id:'visitante1',rot:'NÓS, NAS BOMBAS',   lado:'visitante', x:700, y:640,
       jogador:true, entrada:'ent_visitante'},
      {id:'visitante2',rot:'NÓS, NO ÔNIBUS',    lado:'visitante', x:830, y:700,
       entrada:'ent_visitante'}
    ],
    entradas:[
      {id:'ent_mandante',  rot:'PISTA',  lado:'mandante',  x:40,   y:900, raio:48, dir:[-1,0]},
      {id:'ent_visitante', rot:'ÔNIBUS', lado:'visitante', x:1496, y:880, raio:48, dir:[1,0]}
    ],
    /* (a dupla de ronda longe de quem ataca: ela estava no caminho deles e acabava com a emboscada aos 3 s) */
    pmPostos:[{x:1400, y:500}, {x:1380, y:880}]
  });

  /* emboscada 2: a estrada com o ônibus parado no meio da pista */
  const embOnibus = cenaDeFoto({
    id:'emb-onibus', nome:'Estrada', local:'Na estrada, pista fechada',
    /* mesma razão do posto: na pista não há cordão de onde recuar */
    espalharBonde:'visitante', semFugaPorMinoria:true, marchaAoInimigo:true,
    semRecuoPM:true, saidasOnibus:[{x:650, y:432, dx:0, dy:-1}, {x:880, y:432, dx:0, dy:-1}],
    saida:{perto:'Voltar pro ônibus', longe:'Ônibus (leve o líder)',
           feito:'a torcida voltou pro ônibus e a caravana seguiu',
           dica:'Leve o líder de volta pro ônibus.'},
    spawns:[
      {id:'mandante1', rot:'ELES, NA PISTA',    lado:'mandante', x:150,  y:500,
       entrada:'ent_mandante'},
      {id:'visitante1',rot:'NÓS, NO ÔNIBUS',    lado:'visitante', x:700, y:560,
       jogador:true, entrada:'ent_visitante'},
      {id:'visitante2',rot:'NÓS, ATRÁS',        lado:'visitante', x:850, y:600,
       entrada:'ent_visitante'}
    ],
    entradas:[
      {id:'ent_mandante',  rot:'PISTA OESTE', lado:'mandante',  x:40,   y:512, raio:48, dir:[-1,0]},
      {id:'ent_visitante', rot:'PISTA LESTE', lado:'visitante', x:1496, y:512, raio:48, dir:[1,0]}
    ],
    pmPostos:[{x:1490, y:330}, {x:1490, y:720}]
  });

  /* Os três estádios, com os SETORES das imagens do dono (estadio
     nivel 1/2/3.jpg, 19/08/2026): a briga é NA ARQUIBANCADA. Cada
     escalão é uma torcida do clube, da maior pra menor (1º escalão =
     a maior da praça — e isso vira se outra passar). PM e divisórias
     (gradil) separam os setores como o dono marcou. As posições são
     aproximadas: o puxador reencosta tudo no chão da foto. */
  const fazEstadio = cfg => cenaDeFoto(Object.assign({
    local:'Na arquibancada', gradesDaFoto:true,
    /* na bancada ninguém corre do tamanho do outro — está tudo cercado
       de grade. Corre-se de sangue, e caro: metade do setor no chão
       (régua do dono, 19/08/2026). */
    semFugaPorMinoria:true, debandadaEm:50,
    /* e como está tudo cercado, quem não vê ninguém por perto marcha
       pro setor do rival e derruba o gradil no caminho — sem isso os
       setores ficavam a 900 px um do outro sem nunca se encontrarem */
    marchaAoInimigo:true, semRecuoPM:true,
    /* na bancada não se "entra pelo portão": o fim da briga é sumir
       pelo túnel do próprio setor, com o líder no ponto */
    saida:{perto:'Sair pelo túnel', longe:'Túnel (leve o líder)',
           feito:'sua torcida saiu pelo túnel com a bancada na mão',
           dica:'Leve o líder até o túnel do seu setor.'}
  }, cfg));

  const estadio10 = fazEstadio({
    id:'estadio-10', nome:'Estádio de 10 mil',
    /* onde a faixa fica estendida (dono, 09/09/2026): o ponto é no chão,
       na frente da parede/alambrado; `dir` aponta pra parede, e o topo
       da faixa vira pra lá — virada pro campo, ela fica vertical na
       lateral e deitada atrás do gol */
    /* âncoras medidas na borda do gramado (ajuste de 10/09/2026): a
       quina do mandante 1 é reta neste trecho — o arco que havia não
       acompanhava o muro */
    faixas:{mandante1:{x:1232, y:300, len:150, dir:[-1,0]}, mandante2:{x:1000, y:845, len:150, dir:[0,-1]}, mandante3:{x:523, y:844, len:150, dir:[0,-1]},
            visitante1:{x:515, y:197, len:150, dir:[0,1]}, visitante2:{x:655, y:201, len:150, dir:[0,1]}},
    spawns:[
      {id:'mandante1', rot:'MANDANTE 1º ESCALÃO', lado:'mandante', x:1290, y:300,
       jogador:true, entrada:'portao_mandante'},
      {id:'mandante2', rot:'MANDANTE 2º ESCALÃO', lado:'mandante', x:1000, y:865,
       entrada:'portao_mandante'},
      {id:'mandante3', rot:'MANDANTE 3º ESCALÃO', lado:'mandante', x:505,  y:838,
       entrada:'portao_mandante'},
      {id:'visitante1',rot:'VISITANTE 1º ESCALÃO',lado:'visitante', x:470, y:140,
       entrada:'portao_visitante'},
      {id:'visitante2',rot:'VISITANTE 2º ESCALÃO',lado:'visitante', x:640, y:140,
       entrada:'portao_visitante'}
    ],
    entradas:[
      {id:'portao_mandante',  rot:'TÚNEL MANDANTE',  lado:'mandante',
       x:1320, y:480, raio:40, dir:[1,0]},
      {id:'portao_visitante', rot:'TÚNEL VISITANTE', lado:'visitante',
       x:350, y:110, raio:40, dir:[0,-1]}
    ],
    pmPostos:[{x:768, y:140}],
    grades:[
      {id:'div_norte1', rot:'DIVISÓRIA', de:{x:730, y:96},  ate:{x:730, y:190},
       modulos:4, espessura:10},
      {id:'div_norte2', rot:'DIVISÓRIA', de:{x:838, y:96},  ate:{x:838, y:190},
       modulos:4, espessura:10}
    ]
  });

  const estadio20 = fazEstadio({
    id:'estadio-20', nome:'Estádio de 20 mil',
    /* onde a faixa fica estendida (dono, 09/09/2026): o ponto é no chão,
       na frente da parede/alambrado; `dir` aponta pra parede, e o topo
       da faixa vira pra lá — virada pro campo, ela fica vertical na
       lateral e deitada atrás do gol */
    /* âncoras medidas na linha das placas (34 px fora do gramado —
       ajuste de 10/09/2026); atrás do gol a placa faz um degrau, e a
       faixa encurta pra 110 pra não atravessar o degrau; a quina dos
       visitantes é um arco de centro (453,320) */
    faixas:{mandante1:{x:1191, y:516, len:150, dir:[-1,0]}, mandante2:{x:675, y:802, len:110, dir:[0,-1]}, mandante3:{x:875, y:221, len:110, dir:[0,1]},
            visitante1:{x:349, y:516, len:150, dir:[1,0]}, visitante2:{x:382, y:242, len:150, dir:[0.68,0.73], arco:[453,318]}, visitante3:{x:358, y:274, len:150, dir:[0.89,0.46], arco:[453,323]}},
    spawns:[
      {id:'mandante1', rot:'MANDANTE 1º ESCALÃO', lado:'mandante', x:1290, y:490,
       jogador:true, entrada:'portao_mandante'},
      {id:'mandante2', rot:'MANDANTE 2º ESCALÃO', lado:'mandante', x:675,  y:830,
       entrada:'portao_mandante'},
      {id:'mandante3', rot:'MANDANTE 3º ESCALÃO', lado:'mandante', x:875,  y:175,
       entrada:'portao_mandante'},
      {id:'visitante1',rot:'VISITANTE 1º ESCALÃO',lado:'visitante', x:275, y:490,
       entrada:'portao_visitante'},
      {id:'visitante2',rot:'VISITANTE 2º ESCALÃO',lado:'visitante', x:385, y:165,
       entrada:'portao_visitante'},
      {id:'visitante3',rot:'VISITANTE 3º ESCALÃO',lado:'visitante', x:260, y:275,
       entrada:'portao_visitante'}
    ],
    entradas:[
      {id:'portao_mandante',  rot:'TÚNEL MANDANTE',  lado:'mandante',
       x:1310, y:705, raio:40, dir:[1,0]},
      {id:'portao_visitante', rot:'TÚNEL VISITANTE', lado:'visitante',
       x:245, y:390, raio:40, dir:[-1,0]}
    ],
    pmPostos:[{x:570, y:185}, {x:230, y:635}],
    grades:[
      {id:'div_norte1', rot:'DIVISÓRIA', de:{x:515, y:92},  ate:{x:515, y:225},
       modulos:5, espessura:10},
      {id:'div_norte2', rot:'DIVISÓRIA', de:{x:640, y:92},  ate:{x:640, y:225},
       modulos:5, espessura:10},
      {id:'div_oeste',  rot:'DIVISÓRIA', de:{x:205, y:570}, ate:{x:330, y:585},
       modulos:5, espessura:10}
    ]
  });

  const estadio40 = fazEstadio({
    id:'estadio-40', nome:'Estádio de 40 mil',
    /* onde a faixa fica estendida (dono, 09/09/2026): o ponto é no chão,
       na frente da parede/alambrado; `dir` aponta pra parede, e o topo
       da faixa vira pra lá — virada pro campo, ela fica vertical na
       lateral e deitada atrás do gol */
    /* âncoras medidas na frente do anel caminhável, amostrada ao longo
       da curva (ajuste de 10/09/2026): neste trecho de 150 px o anel é
       reto dentro de 4 px, só o visitante 3 curva */
    faixas:{mandante1:{x:1252, y:371, len:150, dir:[-0.94,0.33]}, mandante2:{x:521, y:148, len:150, dir:[0.28,0.96]},
            visitante1:{x:368, y:808, len:110, dir:[0.53,-0.85]}, visitante2:{x:269, y:583, len:150, dir:[0.99,-0.14]}, visitante3:{x:436, y:697, len:150, dir:[0.79,-0.61], arco:[532,623]}},
    spawns:[
      {id:'mandante1', rot:'MANDANTE 1º ESCALÃO', lado:'mandante', x:1310, y:360,
       jogador:true, entrada:'portao_mandante'},
      {id:'mandante2', rot:'MANDANTE 2º ESCALÃO', lado:'mandante', x:505,  y:125,
       entrada:'portao_mandante'},
      {id:'visitante1',rot:'VISITANTE 1º ESCALÃO',lado:'visitante', x:360, y:815,
       entrada:'portao_visitante'},
      {id:'visitante2',rot:'VISITANTE 2º ESCALÃO',lado:'visitante', x:215, y:590,
       entrada:'portao_visitante'},
      {id:'visitante3',rot:'VISITANTE 3º ESCALÃO',lado:'visitante', x:400, y:718,
       entrada:'portao_visitante'}
    ],
    entradas:[
      {id:'portao_mandante',  rot:'TÚNEL MANDANTE',  lado:'mandante',
       x:1350, y:250, raio:40, dir:[1,0]},
      {id:'portao_visitante', rot:'TÚNEL VISITANTE', lado:'visitante',
       x:300, y:900, raio:40, dir:[0,1]}
    ],
    pmPostos:[{x:170, y:512}, {x:338, y:630}, {x:515, y:753}, {x:445, y:855}],
    grades:[
      {id:'div_v23', rot:'DIVISÓRIA', de:{x:280, y:585}, ate:{x:345, y:660},
       modulos:4, espessura:10},
      {id:'div_v31', rot:'DIVISÓRIA', de:{x:430, y:700}, ate:{x:490, y:775},
       modulos:4, espessura:10}
    ]
  });

  /* =======================================================
     QUANDO EXISTE FOTO
     A cena desenhada é o rascunho; quando a foto aérea chega,
     ela manda. A imagem vira o chão e a máscara tirada dela
     (ferramentas/importar_cena_foto.py) vira a colisão — bloco
     e enfeite desenhados saem, senão apareceria muro em cima
     de casa que já está na foto.

     Os marcadores são puxados pro chão mais perto: a foto nunca
     cai exatamente onde a planta imaginou, e spawn dentro de
     telhado é bonde que nasce presd.
     ======================================================= */
  /* A máscara em RLE vira um teste de chão livre — mas não basta estar
     livre: tem de estar no chão GRANDE. Recorte de cor deixa poço de uma
     célula solta no meio de telhado, e pincel de editor deixa respingo.
     Marcador que cai num poço desses nasce emparedado sem nunca tocar
     muro, que é pior de achar do que nascer dentro da parede. */
  function puxador(cena, mascara){
    const C = cena.celula, COLS = cena.largura/C, ROWS = cena.altura/C;
    const m = new Uint8Array(COLS*ROWS);
    mascara.split(';').forEach((linha, r)=>{
      let c = 0, v = 0;
      for(const n of linha.split(',')){
        for(let k=0; k<+n && c<COLS; k++, c++) m[r*COLS+c] = v;
        v ^= 1;
      }
    });
    /* a maior ilha de chão é a rua: é ela que liga boca a boca */
    const ilha = new Int32Array(COLS*ROWS).fill(-1);
    const fila = new Int32Array(COLS*ROWS);
    let maior = -1, maiorTam = 0;
    for(let i=0, n=0; i<m.length; i++){
      if(m[i] !== 1 || ilha[i] >= 0) continue;
      let cabeca = 0, cauda = 0, tam = 0;
      ilha[i] = n; fila[cauda++] = i;
      while(cabeca < cauda){
        const j = fila[cabeca++], c = j % COLS, r = (j - c) / COLS;
        tam++;
        if(c > 0)      { const k = j-1;    if(m[k]===1 && ilha[k]<0){ ilha[k]=n; fila[cauda++]=k; } }
        if(c < COLS-1) { const k = j+1;    if(m[k]===1 && ilha[k]<0){ ilha[k]=n; fila[cauda++]=k; } }
        if(r > 0)      { const k = j-COLS; if(m[k]===1 && ilha[k]<0){ ilha[k]=n; fila[cauda++]=k; } }
        if(r < ROWS-1) { const k = j+COLS; if(m[k]===1 && ilha[k]<0){ ilha[k]=n; fila[cauda++]=k; } }
      }
      if(tam > maiorTam){ maiorTam = tam; maior = n; }
      n++;
    }
    const livre = (x, y)=>{
      const c = Math.floor(x/C), r = Math.floor(y/C);
      return c>=0 && r>=0 && c<COLS && r<ROWS && ilha[r*COLS+c] === maior;
    };
    const puxa = p=>{
      if(livre(p.x, p.y)) return p;
      for(let raio=C; raio<=460; raio+=C)
        for(let a=0; a<32; a++){
          const x = p.x + Math.cos(a*Math.PI/16)*raio;
          const y = p.y + Math.sin(a*Math.PI/16)*raio;
          if(livre(x, y)){ p.x = Math.round(x); p.y = Math.round(y); return p; }
        }
      return p;
    };
    puxa.livre = livre;
    return puxa;
  }

  function sobreFoto(cena, f){
    if(!f) return cena;
    cena.imagem = f.imagem;
    cena.mascara = f.mascara;
    cena.foto = true;
    delete cena.pintura;                 // quem pinta agora é a foto
    cena.blocos = []; cena.enfeites = []; cena.varais = [];
    cena.poligonos = {caminhavel:[], bloqueio:[]};
    /* railing modelado é coisa de cena desenhada: na foto não dá pra
       saber onde o gradil está sem marcar na mão. A exceção é a cena
       que declara gradesDaFoto — as divisórias da arquibancada foram
       marcadas na mão pelo dono (imagens de 19/08/2026). */
    if(!cena.gradesDaFoto) cena.grades = [];

    const puxa = puxador(cena, f.mascara);
    /* a pista da foto não cai na mesma altura da desenhada — mas numa
       cena de DENTRO (as sedes) não há pista: `semMeio` (22/09/2026) */
    if(f.meio && !cena.semMeio) for(const s of cena.spawns)
      if(Math.abs(s.y - cena.altura/2) < 40) s.y = f.meio;
    /* as bocas são régua de RUA (transversal em cada ponta); a casa
       de piscina tem a rua inteira caminhável de borda a borda e a
       boca "mais próxima" (x=420) puxava o fim da rua pro meio dela */
    if(f.bocas && !cena.semBocas) for(const e of cena.entradas){
      if(e.x < cena.largura*0.2) e.x = f.bocas[0];
      if(e.x > cena.largura*0.8) e.x = f.bocas[1];
      if(f.meio && Math.abs(e.y - cena.altura/2) < 40) e.y = f.meio;
    }
    cena.spawns.forEach(puxa);
    cena.entradas.forEach(puxa);
    cena.pmPostos.forEach(puxa);
    return cena;
  }

  /* =======================================================
     E QUANDO A MÃO PASSA POR CIMA
     O importador acerta o grosso e erra o fino: ele corta por
     cor, então calçada clara vira parede e laje clara vira
     chão. Quem abre a cena no editor (F2) e pinta a malha
     manda mais que ele — dados/cenas_editadas.js entra aqui,
     depois da foto, e o que estiver escrito lá troca.
     ======================================================= */
  function sobreEdicao(cena, e){
    if(!e) return cena;
    if(e.mascara) cena.mascara = e.mascara;
    /* cópia, não o mesmo objeto: o marcador da cena é mexido em jogo
       (reencostado aqui, arrastado no editor) e isso ia comendo por
       baixo o arquivo que devia ser a fonte */
    const copia = (o)=>JSON.parse(JSON.stringify(o));
    /* Marcador com id entra MESCLADO, não trocado: o remendo é do
       editor e diz onde o marcador fica; a cena é que diz o que ele é.
       Trocando inteiro, um remendo exportado antes de existir o campo
       `guarda` apagava o comportamento junto com a posição — e a
       torcida atacada voltava a sair andando no primeiro segundo. */
    for(const campo of ['spawns', 'entradas'])
      if(e[campo]) cena[campo] = cena[campo].map(o=>{
        const novo = e[campo].find(x=>x.id===o.id);
        return novo ? Object.assign({}, o, copia(novo)) : o;
      }).concat(e[campo].filter(x=>!cena[campo].some(o=>o.id===x.id)).map(copia));
    /* Estes vêm inteiros do editor: quem edita apaga e cria, e mesclar
       por id devolveria a grade que a mão tirou. `fugas` só existe
       quando a mão marcou — sem ela a cena segue lendo as bocas da
       máscara, como sempre. */
    for(const campo of ['pmPostos', 'grades', 'fugas'])
      if(e[campo]) cena[campo] = copia(e[campo]);
    if(e.tropaEm) cena.tropaEm = copia(e.tropaEm);
    if(e.poligonos) cena.poligonos = copia(e.poligonos);
    /* a zona que acorda a casa é coordenada como qualquer marcador, e
       muda junto com eles quando a foto tem outra planta */
    if(e.gatilho) cena.gatilho = copia(e.gatilho);
    /* Marcador que veio da mão fica onde a mão pôs — desde que dê pra
       ficar de pé ali. Quem pinta a malha mexe na planta inteira e nem
       sempre volta pra arrastar os quatro marcadores atrás: na praça,
       fechar o quarteirão deixou dois bondes e uma boca dentro de
       telhado. Então o que sobrar em cima de parede reencosta no chão
       mais perto, exatamente como quando a foto chegou. */
    if(e.mascara) {
      const puxa = puxador(cena, e.mascara);
      for(const campo of ['spawns', 'entradas', 'pmPostos', 'fugas'])
        if(cena[campo]) cena[campo].forEach(puxa);
      if(cena.tropaEm) puxa(cena.tropaEm);
    }
    return cena;
  }

  /* =======================================================
     CASA DE PISCINA (pedido do dono, 21/09/2026)
     A resenha de uma zona da torcida numa casa de praia. A foto é
     zenital: rua de areia embaixo, lote murado no meio — garagem e
     casa na esquerda, quintal com dois carros, deck com piscina na
     direita, portão na quina de baixo/direita. A máscara vem da
     foto com as paredes ditas na mão (importar_cena_foto.py); o
     acabamento fino fica pro editor (F2), como em toda cena.

     Quem é atacado nasce ESPALHADO pelos cinco pontos (80% no deck,
     em volta da piscina; 20% dentro da casa) e fica de guarda até o
     invasor pisar no portão — só o portão acorda a casa (`soZona`):
     ver alguém pela porta não conta, a resenha está de costas pra
     rua. A faixa fica estendida no muro do fundo do deck; quem a
     recolhe corre pro depósito, no canto de dentro da casa
     (`faixaAbrigo`), e ali se tranca. O atacante entra pelo portão,
     atravessa o quintal e toma o deck; a passagem atrás da casa
     liga o deck à porta dos fundos, que dá no hall e na sala.
     ======================================================= */
  const casaPiscina = cenaDeFoto({
    id:'casa-piscina', nome:'Casa de piscina',
    local:'Na resenha deles, numa casa de piscina',
    saida:{perto:'Tomar a casa', longe:'Beira da piscina (leve o líder)',
           feito:'sua torcida tomou a resenha deles',
           dica:'Leve o líder até a beira da piscina.'},
    /* o muro do fundo do deck: o ponto é no chão, na frente dele */
    faixas:{visitante:{x:983, y:210, len:130, dir:[0,-1]}},
    /* onde quem recolheu a faixa se esconde: o depósito da casa */
    faixaAbrigo:{x:522, y:429, raio:44, rot:'DEPÓSITO'},
    /* um bonde só de quem defende, repartido pelos cinco pontos */
    espalharBonde:'visitante',
    /* a rua vai de borda a borda: o fim dela é a borda, não uma boca */
    semBocas:true,
    spawns:[
      {id:'mandante1', rot:'1º ESCALÃO', lado:'mandante', x:1152, y:760,
       jogador:true, entrada:'piscina'},
      /* longe do portão: a 998 a grade do 2º escalão da bancada (sem
         bonde, os dois spawns dividem o efetivo) nascia dentro da zona
         do gatilho e a casa acordava no primeiro segundo */
      {id:'mandante2', rot:'2º ESCALÃO', lado:'mandante', x:1290, y:790,
       entrada:'piscina'},
      {id:'visitante1', rot:'DECK, LADO DA CASA', lado:'visitante', x:860, y:237,
       guarda:true, entrada:'fim_rua'},
      {id:'visitante2', rot:'CHURRASQUEIRA', lado:'visitante', x:1114, y:252,
       guarda:true, entrada:'fim_rua'},
      {id:'visitante3', rot:'BEIRA DA PISCINA', lado:'visitante', x:860, y:444,
       guarda:true, entrada:'fim_rua'},
      {id:'visitante4', rot:'ESPREGUIÇADEIRAS', lado:'visitante', x:1106, y:444,
       guarda:true, entrada:'fim_rua'},
      {id:'visitante5', rot:'NA SALA', lado:'visitante', x:737, y:406,
       guarda:true, entrada:'fim_rua'}
    ],
    entradas:[
      {id:'piscina', rot:'BEIRA DA PISCINA', lado:'mandante', x:998, y:463, raio:56, dir:[0,-1]},
      {id:'fim_rua', rot:'FIM DA RUA', lado:'visitante', x:40, y:770, raio:46, dir:[-1,0]}
    ],
    /* só o portão acorda a casa: nem a distância, nem a linha de visão */
    gatilho:{x:960, y:655, raio:110, lado:'mandante', soZona:true,
             rot:'PORTÃO DA CASA',
             espera:'a resenha ainda não te viu',
             aviso:'gritaram no portão — a casa inteira veio pra cima'},
    pmPostos:[{x:80, y:780}, {x:1470, y:780}]
  });

  /* =======================================================
     A SUBSEDE (dono, 11/10/2026: "preciso que as nossas subsedes também
     sejam atacadas tanto pelas torcidas da praça como as demais subsedes
     rivais da cidade"). A foto é do dono, no Flow (prompt em
     img/cenas/PROMPT-SUBSEDE.md): a subsede sem telhado entre as casas da
     rua, a porta de enrolar na fachada à esquerda, o pátio com as mesas
     encostadas nas paredes e o corredor livre no meio, o balcão de granito
     em L com o vão do lado esquerdo, o barzinho atrás com o telão do jogo.
     Quem ataca desce da rua; o núcleo da subsede está no pátio e no
     barzinho e só levanta quando o bonde chega na porta. A faixa fica na
     frente do balcão.
     ======================================================= */
  const subsede = cenaDeFoto({
    id:'subsede', nome:'Subsede', local:'Na subsede, com o jogo no telão',
    saida:{perto:'Tomar a subsede', longe:'Balcão do bar (leve o líder)',
           feito:'sua torcida tomou a subsede deles',
           dica:'Leve o líder até o balcão do bar.'},
    faixas:{visitante:{x:810, y:420, len:140, dir:[0,-1]}},
    faixaAbrigo:{x:880, y:330, raio:40, rot:'BARZINHO'},
    espalharBonde:'visitante',
    semBocas:true, semMeio:true,
    spawns:[
      {id:'mandante1', rot:'1º ESCALÃO', lado:'mandante', x:1180, y:868,
       jogador:true, entrada:'balcao'},
      {id:'mandante2', rot:'2º ESCALÃO', lado:'mandante', x:1360, y:880,
       entrada:'balcao'},
      {id:'visitante1', rot:'NA PORTA', lado:'visitante', x:690, y:660,
       guarda:true, entrada:'fim_rua'},
      {id:'visitante2', rot:'MEIO DO PÁTIO', lado:'visitante', x:770, y:560,
       guarda:true, entrada:'fim_rua'},
      {id:'visitante3', rot:'MESAS DA ESQUERDA', lado:'visitante', x:700, y:470,
       guarda:true, entrada:'fim_rua'},
      {id:'visitante4', rot:'MESAS DA DIREITA', lado:'visitante', x:840, y:470,
       guarda:true, entrada:'fim_rua'},
      /* SAIU DE TRÁS DO BALCÃO (dono, 12/10/2026: "os membros que
         spawnam atrás do balcão atrapalham o desenrolar da cena; ficam se
         movendo em círculos sem parar e não participam da briga"): o
         balcão em L fecha o barzinho e o grupo não achava o vão — agora
         ele nasce no pátio, entre o meio e as mesas da direita */
      {id:'visitante5', rot:'PERTO DAS MESAS', lado:'visitante', x:860, y:610,
       guarda:true, entrada:'fim_rua'}
    ],
    entradas:[
      {id:'balcao', rot:'BALCÃO DO BAR', lado:'mandante', x:770, y:428, raio:50, dir:[0,-1]},
      {id:'fim_rua', rot:'FIM DA RUA', lado:'visitante', x:40, y:870, raio:46, dir:[-1,0]}
    ],
    /* a porta de enrolar acorda a subsede */
    gatilho:{x:670, y:740, raio:90, lado:'mandante', soZona:true,
             rot:'PORTA DA SUBSEDE',
             espera:'a subsede ainda não te viu',
             aviso:'gritaram na porta — o núcleo inteiro veio pra cima'},
    pmPostos:[{x:80, y:900}, {x:1470, y:900}]
  });

  /* =======================================================
     AS SEDES (fotos do dono: nível 1 em 10/09, 2 a 5 em 22/09/2026)
     Uma cena por nível de sede, sobre a foto de zênite do quarteirão
     sem telhado — o nível 6 usa a foto do 5. É NELAS que a reunião
     da diretoria acontece, no pátio (decisão do dono, 22/09/2026, no
     lugar de uma sala própria): as cadeiras em C QUADRADO — quatro
     no fundo, quatro em cima, quatro embaixo, a abertura pra direita
     —, todas viradas pra dentro, e o presidente em pé sozinho do lado
     direito, virado pra eles. O retângulo do pátio de cada nível foi
     medido na foto; `cadeirasEmC` distribui as cadeiras nele e diz
     onde o presidente fica. O combate lê `D.cadeiras` e
     `D.presidente` (`sentarNaRoda`); o desenho das cadeiras por cima
     da foto é do `arredores.desenharSobreposicoes`.

     O spawn é o lugar do presidente; a entrada é o portão da rua, que
     a máscara liga ao pátio pela conectividade — `conferirPortoes`
     avisa no console se a foto não deixou o portão passar (aí é F2).
     `semMeio`/`semBocas`: a régua de rua do `sobreFoto` (a pista no
     meio, as bocas nas pontas) não vale numa cena de dentro.
     ======================================================= */
  function cadeirasEmC(x0, y0, x1, y1){
    /* o C não cresce sem limite num pátio grande: fica centrado */
    const wMax = 300, hMax = 230;
    if(x1 - x0 > wMax){ const c = (x0+x1)/2; x0 = c - wMax/2; x1 = c + wMax/2; }
    if(y1 - y0 > hMax){ const c = (y0+y1)/2; y0 = c - hMax/2; y1 = c + hMax/2; }
    const w = x1 - x0, h = y1 - y0;
    const mx = Math.max(14, Math.min(24, w*0.08)), my = Math.max(14, Math.min(24, h*0.10));
    const xc = x0 + mx;                              // a coluna do fundo
    const xp = x1 - mx;                              // o presidente
    const xa0 = xc + Math.max(34, w*0.16), xa1 = xp - Math.max(50, w*0.24);
    const olhaDireita = Math.atan2(1, 0), olhaBaixo = 0, olhaCima = Math.PI;
    const R = Math.round;
    const cadeiras = [];
    for(let i=0;i<4;i++) cadeiras.push({x:R(xc), y:R(y0 + my + (h - 2*my)*i/3), rumo:olhaDireita});
    for(let i=0;i<4;i++){
      const x = R(xa0 + (xa1 - xa0)*i/3);
      cadeiras.push({x, y:R(y0 + my), rumo:olhaBaixo});
      cadeiras.push({x, y:R(y1 - my), rumo:olhaCima});
    }
    return {cadeiras, presidente:{x:R(xp), y:R((y0+y1)/2), rumo:Math.atan2(-1, 0)}};
  }
  TO.dados.cadeirasEmC = cadeirasEmC;
  const SEDE_SAIDA = {perto:'Sair da sede', longe:'Portão da rua (leve o líder)',
                      feito:'a reunião acabou',
                      dica:'A reunião acaba pelo botão de encerrar.'};
  /* o pátio de cada nível, em pixel da tela (medido na foto, 22/09/2026),
     e o portão da rua */
  const SEDES = [
    {n:1, patio:[430, 200, 770, 540], portao:600},
    {n:2, patio:[632, 434, 930, 569], portao:765},
    {n:3, patio:[538, 491, 768, 660], portao:732},
    {n:4, patio:[452, 499, 646, 680], portao:610},
    {n:5, patio:[472, 540, 682, 670], portao:585}
  ];
  const sedes = {};
  for(const sd of SEDES){
    const c = cadeirasEmC(...sd.patio);
    sedes['sede-'+sd.n] = cenaDeFoto({
      id:'sede-'+sd.n, nome:`Sede nível ${sd.n}`, local:'Na sede, reunião da diretoria',
      cadeiras:c.cadeiras, presidente:c.presidente,
      saida:SEDE_SAIDA, semBocas:true, semMeio:true, tropaChoque:false,
      spawns:[
        {id:'mandante1', rot:'DIRETORIA', lado:'mandante', x:c.presidente.x, y:c.presidente.y,
         jogador:true, entrada:'portao'}
      ],
      entradas:[
        {id:'portao', rot:'PORTÃO DA RUA', lado:'mandante', x:sd.portao, y:880, raio:40, dir:[0,1]}
      ],
      pmPostos:[]
    });
  }

  /* AS LOJAS DO ASSALTO (10/10/2026): uma foto por nível, os pontos do
     motor em dados/assaltos.js. Pra cena, só o que a ponte pede: a
     equipe nasce na calçada, junto da van, e entra pela porta da loja */
  const ASL = (typeof TO !== 'undefined' && TO.dados && TO.dados.assaltos) || {};
  const NOME_LOJA = {roupas:'Loja de roupas', mercadinho:'Mercadinho', posto:'Posto de gasolina',
                     supermercado:'Supermercado', joalheria:'Joalheria', banco:'Banco'};
  const lojas = {};
  for(const tipo in ASL){
    const a = ASL[tipo];
    lojas['assalto-'+tipo] = cenaDeFoto({
      id:'assalto-'+tipo, nome:'Assalto — '+(NOME_LOJA[tipo] || tipo), local:'No assalto',
      semBocas:true, semMeio:true, tropaChoque:false,
      saida:{perto:'', longe:'', feito:'a operação acabou', dica:''},
      spawns:[{id:'mandante1', rot:'EQUIPE', lado:'mandante', x:a.carro.x, y:a.carro.y - 40,
               jogador:true, entrada:'porta'}],
      entradas:[{id:'porta', rot:'PORTA DA LOJA', lado:'mandante', x:a.porta.x, y:a.porta.y + 18,
                 raio:30, dir:[0,1]}],
      pmPostos:[]
    });
  }


  /* =======================================================
     AS BRIGAS DE BAIRRO (fotos do dono, 15/10/2026): uma cena por
     classe e situação (img/cenas/PROMPT-BAIRRO.md). O chão vem da
     foto (importar_cena_foto, receitas `bairro-*`). `bairro-m1-rua` e
     `bairro-n3-bar` são pedaços das fotos da quadra e do society, pra
     briga pequena: o recorte da máscara fecha o resto da foto e as
     fugas ficam na ponta da rua do pedaço (pedido do dono: "utilizar
     parte da imagem pra gerar cenas de brigas com menos membros,
     ajustando o ponto de fuga"). Nós somos sempre o `mandante`.
     ======================================================= */
  const BAIRRO_CENAS = {};
  BAIRRO_CENAS['bairro-f4'] = cenaDeFoto({
    id:'bairro-f4', nome:'Pracinha', local:'Na pracinha do bairro',
    saida:{perto:'Furar pra fora', longe:'Ponta da rua (leve o líder)',
           feito:'sua torcida saiu da pracinha por cima',
           dica:'Leve o líder até a ponta de uma das ruas.'},
    spawns:[
      {id:'mandante1', rot:'NOSSO BONDE', lado:'mandante', x:768, y:897,
       jogador:true, entrada:'boca_leste'},
      {id:'visitante1',rot:'BONDE DELES', lado:'visitante', x:768, y:469,
       guarda:true, entrada:'boca_oeste'}
    ],
    gatilho:{lado:'mandante', perto:280, rot:'DE OLHO',
             espera:'eles ainda não se mexeram',
             aviso:'eles viram o bonde e vieram'},
    entradas:[
      {id:'boca_oeste', rot:'SAÍDA DELES', lado:'visitante', x:123, y:109, raio:46, dir:[1,0]},
      {id:'boca_leste', rot:'NOSSA SAÍDA', lado:'mandante',  x:768, y:927, raio:46, dir:[-1,0]}
    ],
    pmPostos:[{x:461, y:597}, {x:1075, y:340}]
  });
  BAIRRO_CENAS['bairro-f2'] = cenaDeFoto({
    id:'bairro-f2', nome:'Bar da lagoa', local:'No bar da lagoa',
    saida:{perto:'Furar pra fora', longe:'Ponta da estrada (leve o líder)',
           feito:'sua torcida saiu do bar da lagoa por cima',
           dica:'Leve o líder até a ponta da estrada.'},
    spawns:[
      {id:'mandante1', rot:'NOSSO BONDE', lado:'mandante', x:154, y:709,
       jogador:true, entrada:'boca_leste'},
      {id:'visitante1',rot:'BONDE DELES', lado:'visitante', x:768, y:469,
       guarda:true, entrada:'boca_oeste'}
    ],
    gatilho:{lado:'mandante', perto:280, rot:'DE OLHO',
             espera:'eles ainda não se mexeram',
             aviso:'eles viram o bonde e vieram'},
    entradas:[
      {id:'boca_oeste', rot:'SAÍDA DELES', lado:'visitante', x:1505, y:709, raio:46, dir:[1,0]},
      {id:'boca_leste', rot:'NOSSA SAÍDA', lado:'mandante',  x:31, y:709, raio:46, dir:[-1,0]}
    ],
    pmPostos:[{x:461, y:709}, {x:1075, y:554}]
  });
  BAIRRO_CENAS['bairro-f3'] = cenaDeFoto({
    id:'bairro-f3', nome:'Becos', local:'Nos becos da favela',
    saida:{perto:'Furar pra fora', longe:'Saída do beco (leve o líder)',
           feito:'sua torcida furou pra fora dos becos',
           dica:'Leve o líder até a saída de um dos becos.'},
    spawns:[
      {id:'mandante1', rot:'NOSSO BONDE', lado:'mandante', x:154, y:512,
       jogador:true, entrada:'boca_leste'},
      {id:'visitante1',rot:'BONDE DELES', lado:'visitante', x:799, y:486,
       guarda:true, entrada:'boca_oeste'}
    ],
    gatilho:{lado:'mandante', perto:280, rot:'DE OLHO',
             espera:'eles ainda não se mexeram',
             aviso:'eles viram o bonde e vieram'},
    entradas:[
      {id:'boca_oeste', rot:'SAÍDA DELES', lado:'visitante', x:1505, y:512, raio:46, dir:[1,0]},
      {id:'boca_leste', rot:'NOSSA SAÍDA', lado:'mandante',  x:31, y:512, raio:46, dir:[-1,0]}
    ],
    pmPostos:[{x:384, y:512}, {x:1229, y:512}]
  });
  BAIRRO_CENAS['bairro-m1'] = cenaDeFoto({
    id:'bairro-m1', nome:'Quadra do parque', local:'Na quadra do parque',
    saida:{perto:'Furar pra fora', longe:'Ponta da rua (leve o líder)',
           feito:'sua torcida saiu do parque por cima',
           dica:'Leve o líder até a ponta da rua ou de um caminho do parque.'},
    spawns:[
      {id:'mandante1', rot:'NOSSO BONDE', lado:'mandante', x:461, y:880,
       jogador:true, entrada:'boca_leste'},
      {id:'visitante1',rot:'BONDE DELES', lado:'visitante', x:768, y:340,
       guarda:true, entrada:'boca_oeste'}
    ],
    gatilho:{lado:'mandante', perto:280, rot:'DE OLHO',
             espera:'eles ainda não se mexeram',
             aviso:'eles viram o bonde e vieram'},
    entradas:[
      {id:'boca_oeste', rot:'SAÍDA DELES', lado:'visitante', x:1505, y:512, raio:46, dir:[1,0]},
      {id:'boca_leste', rot:'NOSSA SAÍDA', lado:'mandante',  x:31, y:880, raio:46, dir:[-1,0]}
    ],
    pmPostos:[{x:461, y:512}, {x:1075, y:683}]
  });
  BAIRRO_CENAS['bairro-m1-rua'] = cenaDeFoto({
    id:'bairro-m1-rua', nome:'Rua do parque', local:'Na rua do parque',
    saida:{perto:'Furar pra fora', longe:'Ponta da rua (leve o líder)',
           feito:'sua torcida saiu da rua do parque por cima',
           dica:'Leve o líder até a ponta da rua.'},
    spawns:[
      {id:'mandante1', rot:'NOSSO BONDE', lado:'mandante', x:307, y:880,
       jogador:true, entrada:'boca_leste'},
      {id:'visitante1',rot:'BONDE DELES', lado:'visitante', x:952, y:854,
       guarda:true, entrada:'boca_oeste'}
    ],
    gatilho:{lado:'mandante', perto:280, rot:'DE OLHO',
             espera:'eles ainda não se mexeram',
             aviso:'eles viram o bonde e vieram'},
    entradas:[
      {id:'boca_oeste', rot:'SAÍDA DELES', lado:'visitante', x:1505, y:880, raio:46, dir:[1,0]},
      {id:'boca_leste', rot:'NOSSA SAÍDA', lado:'mandante',  x:31, y:880, raio:46, dir:[-1,0]}
    ],
    pmPostos:[{x:614, y:880}, {x:1229, y:880}]
  });
  BAIRRO_CENAS['bairro-m2'] = cenaDeFoto({
    id:'bairro-m2', nome:'Praça do lago', local:'Na praça do lago',
    saida:{perto:'Furar pra fora', longe:'Ponta da rua (leve o líder)',
           feito:'sua torcida saiu da praça do lago por cima',
           dica:'Leve o líder até a ponta de uma das ruas.'},
    spawns:[
      {id:'mandante1', rot:'NOSSO BONDE', lado:'mandante', x:461, y:794,
       jogador:true, entrada:'boca_leste'},
      {id:'visitante1',rot:'BONDE DELES', lado:'visitante', x:645, y:512,
       guarda:true, entrada:'boca_oeste'}
    ],
    gatilho:{lado:'mandante', perto:280, rot:'DE OLHO',
             espera:'eles ainda não se mexeram',
             aviso:'eles viram o bonde e vieram'},
    entradas:[
      {id:'boca_oeste', rot:'SAÍDA DELES', lado:'visitante', x:261, y:100, raio:46, dir:[1,0]},
      {id:'boca_leste', rot:'NOSSA SAÍDA', lado:'mandante',  x:46, y:794, raio:46, dir:[-1,0]}
    ],
    pmPostos:[{x:384, y:340}, {x:845, y:683}]
  });
  BAIRRO_CENAS['bairro-m3'] = cenaDeFoto({
    id:'bairro-m3', nome:'Quiosque da praça', local:'No quiosque da praça',
    saida:{perto:'Furar pra fora', longe:'Ponta da rua (leve o líder)',
           feito:'sua torcida saiu do quiosque por cima',
           dica:'Leve o líder até a ponta da rua ou do calçadão.'},
    spawns:[
      {id:'mandante1', rot:'NOSSO BONDE', lado:'mandante', x:154, y:769,
       jogador:true, entrada:'boca_leste'},
      {id:'visitante1',rot:'BONDE DELES', lado:'visitante', x:768, y:554,
       guarda:true, entrada:'boca_oeste'}
    ],
    gatilho:{lado:'mandante', perto:280, rot:'DE OLHO',
             espera:'eles ainda não se mexeram',
             aviso:'eles viram o bonde e vieram'},
    entradas:[
      {id:'boca_oeste', rot:'SAÍDA DELES', lado:'visitante', x:1505, y:469, raio:46, dir:[1,0]},
      {id:'boca_leste', rot:'NOSSA SAÍDA', lado:'mandante',  x:31, y:769, raio:46, dir:[-1,0]}
    ],
    pmPostos:[{x:384, y:512}, {x:1229, y:769}]
  });
  BAIRRO_CENAS['bairro-n1'] = cenaDeFoto({
    id:'bairro-n1', nome:'Praça nobre', local:'Na praça do bairro nobre',
    saida:{perto:'Furar pra fora', longe:'Ponta da avenida (leve o líder)',
           feito:'sua torcida saiu da praça por cima',
           dica:'Leve o líder até a ponta de uma das avenidas.'},
    spawns:[
      {id:'mandante1', rot:'NOSSO BONDE', lado:'mandante', x:768, y:794,
       jogador:true, entrada:'boca_leste'},
      {id:'visitante1',rot:'BONDE DELES', lado:'visitante', x:614, y:383,
       guarda:true, entrada:'boca_oeste'}
    ],
    gatilho:{lado:'mandante', perto:280, rot:'DE OLHO',
             espera:'eles ainda não se mexeram',
             aviso:'eles viram o bonde e vieram'},
    entradas:[
      {id:'boca_oeste', rot:'SAÍDA DELES', lado:'visitante', x:1490, y:246, raio:46, dir:[1,0]},
      {id:'boca_leste', rot:'NOSSA SAÍDA', lado:'mandante',  x:46, y:790, raio:46, dir:[-1,0]}
    ],
    pmPostos:[{x:384, y:512}, {x:1152, y:512}]
  });
  /* A PRAIA E O METRÔ (28/12/2026): só o 3D (as três variações de cada saem do Blender, cenas_blender.js); a praia é das cidades com
     `temPraia`, o metrô das com `temMetro` (quem sorteia é o feed) */
  BAIRRO_CENAS['bairro-praia'] = cenaDeFoto({
    id:'bairro-praia', nome:'Praia', local:'Na beira da praia',
    saida:{perto:'Furar pra fora', longe:'Ponta da orla (leve o líder)',
           feito:'sua torcida saiu da praia por cima',
           dica:'Leve o líder até a ponta da orla.'},
    spawns:[
      {id:'mandante1', rot:'NOSSO BONDE', lado:'mandante', x:154, y:624,
       jogador:true, entrada:'boca_leste'},
      {id:'visitante1',rot:'BONDE DELES', lado:'visitante', x:780, y:455,
       guarda:true, entrada:'boca_oeste'}
    ],
    gatilho:{lado:'mandante', perto:280, rot:'DE OLHO',
             espera:'eles ainda não se mexeram',
             aviso:'eles viram o bonde e vieram'},
    entradas:[
      {id:'boca_oeste', rot:'SAÍDA DELES', lado:'visitante', x:1505, y:630, raio:46, dir:[1,0]},
      {id:'boca_leste', rot:'NOSSA SAÍDA', lado:'mandante',  x:31, y:630, raio:46, dir:[-1,0]}
    ],
    pmPostos:[{x:461, y:640}, {x:1229, y:770}]
  });
  BAIRRO_CENAS['bairro-metro'] = cenaDeFoto({
    id:'bairro-metro', nome:'Estação do metrô', local:'Na estação do metrô',
    saida:{perto:'Furar pra fora', longe:'Ponta da rua (leve o líder)',
           feito:'sua torcida saiu da estação por cima',
           dica:'Leve o líder até a ponta de uma das ruas.'},
    spawns:[
      {id:'mandante1', rot:'NOSSO BONDE', lado:'mandante', x:156, y:600,
       jogador:true, entrada:'boca_leste'},
      {id:'visitante1',rot:'BONDE DELES', lado:'visitante', x:767, y:440,
       guarda:true, entrada:'boca_oeste'}
    ],
    gatilho:{lado:'mandante', perto:280, rot:'DE OLHO',
             espera:'eles ainda não se mexeram',
             aviso:'eles viram o bonde e vieram'},
    entradas:[
      {id:'boca_oeste', rot:'SAÍDA DELES', lado:'visitante', x:1500, y:560, raio:46, dir:[1,0]},
      {id:'boca_leste', rot:'NOSSA SAÍDA', lado:'mandante',  x:36, y:560, raio:46, dir:[-1,0]}
    ],
    pmPostos:[{x:420, y:770}, {x:1130, y:470}]
  });
  BAIRRO_CENAS['bairro-n2'] = cenaDeFoto({
    id:'bairro-n2', nome:'Corredor comercial', local:'No corredor comercial',
    saida:{perto:'Furar pra fora', longe:'Esquina (leve o líder)',
           feito:'sua torcida saiu do corredor por cima',
           dica:'Leve o líder até uma das esquinas do corredor.'},
    spawns:[
      {id:'mandante1', rot:'NOSSO BONDE', lado:'mandante', x:230, y:512,
       jogador:true, entrada:'boca_leste'},
      {id:'visitante1',rot:'BONDE DELES', lado:'visitante', x:922, y:512,
       guarda:true, entrada:'boca_oeste'}
    ],
    gatilho:{lado:'mandante', perto:280, rot:'DE OLHO',
             espera:'eles ainda não se mexeram',
             aviso:'eles viram o bonde e vieram'},
    entradas:[
      {id:'boca_oeste', rot:'SAÍDA DELES', lado:'visitante', x:1490, y:512, raio:46, dir:[1,0]},
      {id:'boca_leste', rot:'NOSSA SAÍDA', lado:'mandante',  x:46, y:512, raio:46, dir:[-1,0]}
    ],
    pmPostos:[{x:538, y:512}, {x:1229, y:512}]
  });
  BAIRRO_CENAS['bairro-n3'] = cenaDeFoto({
    id:'bairro-n3', nome:'Campo society', local:'No campo society',
    saida:{perto:'Furar pra fora', longe:'Ponta da rua (leve o líder)',
           feito:'sua torcida saiu do society por cima',
           dica:'Leve o líder até a ponta da rua.'},
    spawns:[
      {id:'mandante1', rot:'NOSSO BONDE', lado:'mandante', x:461, y:889,
       jogador:true, entrada:'boca_leste'},
      {id:'visitante1',rot:'BONDE DELES', lado:'visitante', x:768, y:400,
       guarda:true, entrada:'boca_oeste'}
    ],
    gatilho:{lado:'mandante', perto:280, rot:'DE OLHO',
             espera:'eles ainda não se mexeram',
             aviso:'eles viram o bonde e vieram'},
    entradas:[
      {id:'boca_oeste', rot:'SAÍDA DELES', lado:'visitante', x:1505, y:889, raio:46, dir:[1,0]},
      {id:'boca_leste', rot:'NOSSA SAÍDA', lado:'mandante',  x:31, y:889, raio:46, dir:[-1,0]}
    ],
    pmPostos:[{x:614, y:700}, {x:1229, y:889}]
  });
  BAIRRO_CENAS['bairro-n3-bar'] = cenaDeFoto({
    id:'bairro-n3-bar', nome:'Barzinho do society', local:'No barzinho do society',
    saida:{perto:'Furar pra fora', longe:'Ponta da rua (leve o líder)',
           feito:'sua torcida saiu do barzinho por cima',
           dica:'Leve o líder até a ponta da rua.'},
    spawns:[
      {id:'mandante1', rot:'NOSSO BONDE', lado:'mandante', x:307, y:889,
       jogador:true, entrada:'boca_leste'},
      {id:'visitante1',rot:'BONDE DELES', lado:'visitante', x:845, y:700,
       guarda:true, entrada:'boca_oeste'}
    ],
    gatilho:{lado:'mandante', perto:280, rot:'DE OLHO',
             espera:'eles ainda não se mexeram',
             aviso:'eles viram o bonde e vieram'},
    entradas:[
      {id:'boca_oeste', rot:'SAÍDA DELES', lado:'visitante', x:1505, y:889, raio:46, dir:[1,0]},
      {id:'boca_leste', rot:'NOSSA SAÍDA', lado:'mandante',  x:31, y:889, raio:46, dir:[-1,0]}
    ],
    pmPostos:[{x:614, y:700}, {x:1229, y:889}]
  });

  /* =======================================================
     A FESTA DE ANIVERSÁRIO, O SHOW (23/11/2026). As voltas do dono no
     mesmo dia, com fotos de show: "precisa ter um visual mais de festa,
     com palco com grid, iluminação, camarote elevado ao lado direito,
     bares do lado esquerdo"; "retire o jogo de luz, retire essas
     lâmpadas pequenas no meio. O cenário precisa ser similar ao cenário
     antigo do mapa 3d" (as peças saem do kit do mapa, festa3d.js); e
     "deixe o tamanho da cena da festa menor [...] tire a área vip, pra
     poder dar maior densidade. diminua o palco, deixe o tamanho em
     torno de 2:1".
     A arena tem 48 × 32 m (a cena é de 1152 × 768 px, não a de sempre),
     a céu aberto, à noite, cercada de muro pré-moldado: o palco de
     16 × 8 m no fundo (norte), com o grid de treliça e os telões dos
     dois lados; a torre de som no meio da pista; as tendas dos bares à
     esquerda, com as aliadas daquele lado em pé na frente delas; à
     direita o camarote elevado (3 m), com duas escadas; os banheiros
     químicos, os espetinhos, as mesas, os postes e o pórtico.
     A lista `pecas` é a planta: o chão (pintura `festa`) e as peças em
     3D (festa3d.js, com os bonecos) saem dela; as que ocupam chão viram
     bloqueio. `alturas` é o chão que sobe: o palco (a banda), o tablado
     da bateria, o deque do camarote e as escadas (bonecos3_cena.js,
     `porCenario`). 24 px por metro.
     ======================================================= */
  const festa = (()=>{
    /* A ARENA ENCOLHE PELA ESCALA (dono, 23/11/2026: "ajustar o tamanho do
       espaço da festa pra ficar menor pra dar ainda mais sensação de casa
       cheia"): a planta abaixo é desenhada em 1152 × 768 e sai multiplicada
       por K — 960 × 640 px, 40 × 26,7 m. O boneco, a mesa e o poste seguem
       no tamanho de verdade; o palco, as tendas e o camarote encolhem junto
       (o palco fica com 13,3 × 6,7 m, ainda 2:1). A vida da festa lê o
       mesmo K (`escala`). */
    const K = 5 / 6;
    const FW = Math.round(1152 * K), FH = Math.round(768 * K);
    const pecas = [];
    const pc = (tipo, x, y, w, h, extra) => pecas.push(Object.assign({tipo, x, y, w, h}, extra || {}));
    /* só bloqueio (o desenho é de outra peça) */
    const trava = (x, y, w, h) => pc('trava', x, y, w, h, {sem3d:true});
    /* o muro em volta, com o vão da entrada embaixo */
    pc('tapume', 16, 16, 1120, 14);
    pc('tapume', 16, 16, 14, 740);
    pc('tapume', 1122, 16, 14, 740);
    pc('tapume', 16, 742, 490, 14);
    pc('tapume', 646, 742, 490, 14);
    /* o palco (16 × 8 m) com o grid, os dois telões e a grade da frente.
       Não é bloqueio: a banda fica em cima dele; quem segura o povo é a
       trava em volta e a grade */
    pc('palco', 384, 70, 384, 192, {frente:'s', chao:true});
    trava(384, 64, 384, 8); trava(378, 70, 8, 192); trava(768, 70, 8, 192); trava(384, 260, 384, 8);
    pc('telao', 220, 150, 96, 90, {frente:'s'});
    pc('telao', 836, 150, 96, 90, {frente:'s'});
    pc('gradil', 360, 286, 432, 8);
    /* a mesa do bolo (3,4 × 1,6 m), no canto entre os bares e o telão */
    pc('bolo', 72, 176, 98, 46, {frente:'s'});
    /* a torre de som no meio da pista */
    pc('torre-som', 546, 490, 60, 60, {frente:'n'});
    /* as tendas dos bares, à esquerda, viradas pra pista */
    for(const y of [300, 430, 560]) pc('tenda-bar', 30, y, 130, 110, {frente:'e'});
    /* o camarote elevado, à direita: o deque a 3 m, as escadas do lado
       da pista e o guarda-corpo (o bloqueio dele é a `trava`) */
    pc('camarote-alto', 900, 300, 230, 380, {frente:'w', chao:true, vaos:[[-4.58 * K, -2.92 * K], [2.92 * K, 4.58 * K]]});
    pc('escada', 852, 380, 48, 40, {frente:'w', chao:true});
    pc('escada', 852, 560, 48, 40, {frente:'w', chao:true});
    trava(900, 300, 8, 80); trava(900, 420, 8, 140); trava(900, 600, 8, 80);
    trava(1122, 300, 8, 380); trava(900, 300, 230, 8); trava(900, 672, 230, 8);
    trava(908, 486, 214, 8);
    trava(852, 372, 48, 8); trava(852, 420, 48, 8);
    trava(852, 552, 48, 8); trava(852, 600, 48, 8);
    /* os banheiros químicos, os espetinhos, a portaria */
    pc('banheiro-quimico', 930, 704, 200, 40, {frente:'n'});
    pc('espetinho', 200, 660, 96, 44, {frente:'n'});
    pc('espetinho', 700, 660, 96, 44, {frente:'n'});
    pc('catraca', 530, 700, 28, 36, {frente:'n'});
    pc('catraca', 594, 700, 28, 36, {frente:'n'});
    pc('portico', 506, 736, 140, 10, {frente:'s', chao:true});
    /* os postes, as mesas de plástico e as lixeiras */
    for(const [x, y, giro] of [[40, 40, -0.8], [1100, 40, -2.4], [40, 716, 0.8], [860, 716, 2.4]])
      pc('poste', x, y, 12, 12, {giro});
    for(const [x, y] of [[330, 680], [430, 690], [812, 600]]) pc('mesa', x, y, 30, 30);
    for(const [x, y] of [[176, 690], [500, 712], [652, 712], [840, 470]]) pc('lixeira', x, y, 16, 16);
    /* a escala: tudo vezes K; o que é parede fina não fica mais fino que
       a célula da malha (8 px), senão o povo vaza por ela */
    const ek = v => Math.round(v * K);
    for(const p of pecas){
      p.x = ek(p.x); p.y = ek(p.y); p.w = ek(p.w); p.h = ek(p.h);
      if(/^(trava|gradil|tapume)$/.test(p.tipo)){ p.w = Math.max(8, p.w); p.h = Math.max(8, p.h); }
    }
    const blocos = pecas.filter(p => !p.chao).map(p => ({x:p.x, y:p.y, w:p.w, h:p.h, tipo:p.tipo}));
    /* o tablado da bateria é a peça do palco (4 × 3 m, em metros: não
       encolhe), no meio dele e 1,2 m pra trás */
    const PX = ek(384), PY = ek(70), PW = ek(384), PH = ek(192);
    const alturas = [
      {x:PX + PW / 2 - 48, y:PY + PH / 2 - 29 - 36, w:96, h:72, alt:2.2},   // o tablado da bateria
      {x:PX, y:PY, w:PW, h:PH, alt:1.8},                                     // o palco
      {x:ek(900), y:ek(300), w:ek(230), h:ek(380), alt:3},                   // o camarote
      {x:ek(852), y:ek(380), w:ek(48), h:ek(40), alt:3, rampa:'x'},
      {x:ek(852), y:ek(560), w:ek(48), h:ek(40), alt:3, rampa:'x'}
    ];
    const lugar = o => Object.assign({}, o, {x:ek(o.x), y:ek(o.y)});
    const retangulo = b => ({rot:b.tipo, pontos:[[b.x, b.y], [b.x+b.w, b.y], [b.x+b.w, b.y+b.h], [b.x, b.y+b.h]]});
    return montar({
      id:'festa', nome:'Festa de aniversário', pintura:'festa', local:'Na festa de aniversário',
      largura:FW, altura:FH, escala:K,
      poligonos:{caminhavel:[{rot:'chão', pontos:[[0,0],[FW,0],[FW,FH],[0,FH]]}], bloqueio:blocos.map(retangulo)},
      blocos, pecas, alturas, enfeites:[], varais:[], grades:[],
      saida:{perto:'Sair da festa', longe:'Portaria (leve o líder)', feito:'a festa acabou',
             dica:'Curta a festa. O discurso e o fim da festa ficam na faixa de cima.'},
      pmPostos:[],
      spawns:[
        {id:'entrada', rot:'A DIRETORIA', lado:'mandante', x:576, y:690, jogador:true, entrada:'portaria'},
        {id:'palco', rot:'A BANDA', lado:'mandante', x:576, y:220, guarda:true, entrada:'portaria'},
        {id:'staff', rot:'QUEM TRABALHA', lado:'mandante', x:576, y:720, guarda:true, entrada:'portaria'},
        {id:'pista1', rot:'NA PISTA', lado:'mandante', x:480, y:330, guarda:true, entrada:'portaria'},
        {id:'pista2', rot:'NA PISTA', lado:'mandante', x:672, y:330, guarda:true, entrada:'portaria'},
        {id:'pista3', rot:'NA PISTA', lado:'mandante', x:440, y:440, guarda:true, entrada:'portaria'},
        {id:'pista4', rot:'NA PISTA', lado:'mandante', x:712, y:440, guarda:true, entrada:'portaria'},
        {id:'pista5', rot:'NA PISTA', lado:'mandante', x:470, y:590, guarda:true, entrada:'portaria'},
        {id:'pista6', rot:'NA PISTA', lado:'mandante', x:690, y:590, guarda:true, entrada:'portaria'},
        {id:'bar1', rot:'NO BAR', lado:'mandante', x:180, y:350, guarda:true, entrada:'portaria'},
        {id:'bar2', rot:'NO BAR', lado:'mandante', x:180, y:610, guarda:true, entrada:'portaria'},
        {id:'cam-no', rot:'ALIADAS', lado:'mandante', x:265, y:380, guarda:true, entrada:'portaria'},
        {id:'cam-so', rot:'ALIADAS', lado:'mandante', x:265, y:580, guarda:true, entrada:'portaria'},
        {id:'cam-ne', rot:'CAMAROTE', lado:'mandante', x:1015, y:390, guarda:true, entrada:'portaria'},
        {id:'cam-se', rot:'CAMAROTE', lado:'mandante', x:1015, y:590, guarda:true, entrada:'portaria'}
      ].map(lugar),
      entradas:[
        {id:'portaria', rot:'PORTARIA', lado:'mandante', x:576, y:762, raio:40, dir:[0,1]}
      ].map(lugar)
    });
  })();

  const cenas = {praca, rua, 'rua-media':ruaMedia, 'rua-nobre':ruaNobre, ...lojas,
                 bar, comercio, ct, 'casa-piscina':casaPiscina, subsede, ...sedes,
                 'treta-beco':tretaBeco, 'treta-galpao':tretaGalpao,
                 'treta-campo':tretaCampo,
                 'emb-posto':embPosto, 'emb-onibus':embOnibus,
                 'estadio-10':estadio10, 'estadio-20':estadio20,
                 'estadio-40':estadio40, festa, ...BAIRRO_CENAS};
  /* OS ESTÁDIOS LOW-POLY (dono, 14/11/2026: "cada estádio do jogo [...] as
     cenas continuam ocorrendo vistas de cima, mas agora não mais numa
     imagem e sim nesses estádios lowpoly"): cada estádio modelado é uma
     cena de arquibancada própria — os bondes, os túneis, as divisórias da
     visitante, os postos da PM e as faixas saem da ficha dele
     (ferramentas/estadios/fichas.mjs); a foto e a máscara entram logo
     abaixo, como em qualquer cena de foto. */
  {
    const LP = (typeof TO !== 'undefined' && TO.dados && TO.dados.estadiosLowPoly) || {};
    for(const id in LP) cenas[id] = fazEstadio(Object.assign({id, largura: LP[id].largura || W, altura: LP[id].altura || H}, JSON.parse(JSON.stringify(LP[id].cena))));
  }

  /* =======================================================
     AS RUAS EM 3D
     A foto, logo abaixo, apaga os blocos da cena desenhada — e
     é dos blocos que a versão 3D levanta parede, telhado e
     poste. Então cada rua ganha uma cópia ANTES da foto passar,
     com a mesma planta, os mesmos spawns e a mesma malha que o
     desenho tinha: `rua-3d` é a rua de periferia vista de
     perto, e o combate roda nela sem saber que é 3D.
     ======================================================= */
  const copia3d = o => JSON.parse(JSON.stringify(o));
  for(const id of ['rua', 'rua-media', 'rua-nobre']){
    if(!cenas[id]) continue;
    const c = copia3d(cenas[id]);
    c.base = id; c.tres = true;
    c.id = id + '-3d';
    c.nome = (cenas[id].nome || id) + ' em 3D';
    cenas[c.id] = c;
  }

  /* Quem manda é a ordem: desenho, depois foto, depois mão. As duas
     últimas varrem o que existir — cena que ganhar foto amanhã entra
     sozinha, sem ninguém lembrar de acrescentar a linha aqui (o bar
     ficou uma sessão inteira rodando no desenho por causa disso). */
  const FOTO = (typeof TO !== 'undefined' && TO.dados && TO.dados.cenasFoto) || {};
  for(const id in FOTO) if(cenas[id]) sobreFoto(cenas[id], FOTO[id]);

  const MAO = (typeof TO !== 'undefined' && TO.dados && TO.dados.cenasEditadas) || {};
  for(const id in MAO) if(cenas[id]) sobreEdicao(cenas[id], MAO[id]);

  /* FUGA NO MEIO DA RUA, NA PONTA DA CENA (dono, 30/09/2026)
     A leitura automática das bocas pegava vão entre lojas, a beira da
     calçada e, na casa de praia, até a borda do quintal — o boneco
     corria pra lá e sumia no meio do cenário. Cada cena aberta ganha
     aqui as saídas de verdade: o eixo de cada rua onde ela cruza a
     borda da foto. Marcação do editor (F2) com pontos continua
     mandando; lista vazia do editor não conta como marcação. As cenas
     fechadas (galpão, campo de terra, estádios) seguem com as bocas
     que a máscara tem, porque nelas o chão não chega na borda. */
  const RUA = {
    arredores:     [[268,20],[1256,20],[20,260],[20,668],[1516,264],[1516,660],[700,1004],[836,1004]],
    praca:         [[20,187],[20,847],[1516,187],[1516,847],[280,96],[1228,96],[280,928],[1228,928]],
    rua:           [[20,512],[1516,512],[40,96],[40,928],[1495,96],[1495,928]],
    'rua-media':   [[20,508],[1516,508],[56,96],[56,928],[1470,96],[1470,928]],
    'rua-nobre':   [[20,536],[1516,536],[73,96],[73,928],[1467,96],[1467,928]],
    bar:           [[20,845],[1516,845],[460,96],[1130,96]],
    comercio:      [[20,512],[1516,512]],
    ct:            [[20,860],[1516,860]],
    'casa-piscina':[[20,750],[1516,750]],
    subsede:       [[20,870],[1516,870]],
    'sede-1':      [[20,780],[1516,780]],
    'sede-2':      [[20,816],[1516,816]],
    'sede-3':      [[20,820],[1516,820]],
    'sede-4':      [[20,840],[1516,840]],
    'sede-5':      [[20,830],[1516,830]],
    'treta-beco':  [[20,512],[1516,512]],
    'emb-posto':   [[20,975],[1516,975]],
    'emb-onibus':  [[20,512],[1516,512]],
    /* as brigas de bairro: a ponta de cada rua do pedaço (15/10/2026) */
    'bairro-f4':     [[108,90],[1244,90],[1516,794],[768,935]],
    'bairro-f2':     [[20,709],[1516,709]],
    'bairro-f3':     [[20,512],[1516,512],[538,90],[1029,90],[783,935]],
    'bairro-m1':     [[20,880],[1516,880],[61,516],[1516,512]],
    'bairro-m1-rua': [[20,880],[1516,880]],
    'bairro-m2':     [[261,90],[261,935],[20,794],[1413,794]],
    'bairro-m3':     [[20,769],[1516,769],[20,469],[1516,469]],
    'bairro-n1':     [[20,246],[1516,246],[20,790],[1516,790],[384,90],[1152,90],[384,935],[1152,935]],
    'bairro-n2':     [[46,90],[46,935],[1490,90],[1490,935]],
    'bairro-n3':     [[20,889],[1516,889]],
    'bairro-n3-bar': [[20,889],[1516,889]],
    'bairro-praia':  [[20,630],[1516,630]],
    'bairro-metro':  [[20,560],[1516,560]]
  };
  for(const id in RUA){
    const c = id === 'arredores'
      ? (typeof TO !== 'undefined' && TO.dados && TO.dados.cenaArredores)
      : cenas[id];
    if(!c || (c.fugas && c.fugas.length)) continue;
    c.fugas = RUA[id].map(([x,y])=>({x, y, raio:34}));
  }

  /* A REUNIÃO DA ZONA NA PRAÇA (pedido do dono, 01/10/2026: "ataque à
     reunião na praça — nova cena de briga com até 20 membros de cada
     lado, todos pertencentes à mesma zona do ataque, na imagem da praça,
     como se estivessem reunidos em uma reunião de alinhamento do
     bairro/zona, e sofrem ataque"). É a praça de sempre — a mesma foto,
     o mesmo chão, as mesmas fugas, copiadas depois da foto e da mão —
     com outro roteiro: a zona atacada (`visitante`) em roda no largo do
     meio, onde fica o C de cadeiras da reunião da torcida sem sede, e a
     zona que ataca (`mandante`) chegando pela esquina leste. Quem está
     na roda só levanta quando o bonde chega no largo (`soZona`). Na
     defesa (a IA atacando a nossa reunião) os papéis são os mesmos: nós
     somos o `visitante`, na roda. */
  if(cenas.praca){
    const P = cenas.praca, CX = 770, CY = 530, R = 105;
    const roda = [0, 1, 2, 3, 4, 5].map(k => {
      const a = k * Math.PI / 3 + Math.PI / 6;
      return {id:'visitante' + (k + 1), rot: k ? 'NA RODA' : 'QUEM PUXA A REUNIÃO', lado:'visitante',
              x:Math.round(CX + Math.cos(a) * R), y:Math.round(CY + Math.sin(a) * R * 0.8),
              guarda:true, entrada:'esquina_oeste'};
    });
    cenas['praca-reuniao'] = Object.assign({}, P, {
      id:'praca-reuniao', base:'praca', nome:'Reunião na praça',
      local:'Na praça, na reunião da zona',
      saida:Object.assign({}, P.saida, {feito:'sua torcida desfez a reunião deles na praça'}),
      espalharBonde:'visitante',
      spawns:[
        {id:'mandante1', rot:'1º ESCALÃO', lado:'mandante', x:1400, y:512, jogador:true, entrada:'esquina_leste'},
        {id:'mandante2', rot:'2º ESCALÃO', lado:'mandante', x:1400, y:330, entrada:'esquina_leste'}
      ].concat(roda),
      gatilho:{x:CX, y:CY, raio:300, lado:'mandante', soZona:true,
               rot:'A RODA DA REUNIÃO',
               espera:'a reunião ainda não te viu',
               aviso:'gritaram na roda — a zona inteira levantou'}
    });
  }

  return cenas;
})();

/* =========================================================
   A SEDE COMO CENA (a invasão de sede, 23/11/2026)
   O dono: "importe as sedes do antigo mapa 3d pra virar cenário de
   briga" e, perguntado se a cena seria uma foto, "prefiro que seja o
   modelo 3d vivo mesmo". A cena sai da planta da sede (js/sede3d.js,
   `TO.diaJogo.plantaDaSede`): as paredes (com o vão das portas) e os
   móveis que bloqueiam viram o bloqueio; os cômodos dão onde quem está
   dentro fica; o armário das TOMADAS (o material dos rivais) é o alvo
   de quem invade; o portão dá pra calçada e pra rua, que é por onde se
   chega e por onde se foge. O desenho é o modelo vivo
   (js/sede3d_cena.js), na cena dos bonecos.
   `o`: {nivel, torcida (a dona da sede, no formato da sede3d), guardados,
   noite}. Devolve a cena (e guarda em TO.dados.cenas['sede-cena']).
   ========================================================= */
TO.dados.cenaDaSede = function(o){
  const P = TO.diaJogo && TO.diaJogo.plantaDaSede;
  if(!P) return null;
  const MUNDO = 34 / 1.75, K = 24 / MUNDO, CEL = 8;
  /* O TAMANHO DE VERDADE (o dono, 23/11/2026: "voce ta distorcendo o
     tamanho das sedes pra caber na cena. tem que preservar o tamanho de
     cada uma"): o terreno que o mapa 3D (planta.html) dá pra cada nível,
     medido lá — o nível 1 é o barracão de 250 × 180 do canto da quadra
     (12,9 × 9,3 m), o 2 a fatia de 16,2 m, o 3 e o 4 o terreno de 22,1 m
     e o 5 o quarteirão inteiro (30,6 m); o fundo é o da quadra, 12,8 m */
  const TAM = {1:[250 / MUNDO, 180 / MUNDO], 2:[16.2, 12.8], 3:[22.1, 12.8], 4:[22.1, 12.8], 5:[30.6, 12.8]};
  const nivel = Math.max(1, Math.min(5, Math.round(o.nivel || 1)));
  const [Lm, Am] = TAM[nivel];
  const sede = {area:{x0:0, x1:Lm * MUNDO, y0:0, y1:Am * MUNDO}, frente:'s', nivel, lado:'mandante',
                torcida:o.torcida || null, guardados:o.guardados || null};
  let r;
  try{ r = P(sede); }catch(err){ console.error('a planta da sede:', err); return null; }
  const pl = r.planta2d || [];
  const bx1 = Math.max(...pl.map(p=>p.x1)), by1 = Math.max(...pl.map(p=>p.y1));
  /* A CENA TEM TAMANHO FIXO (40 × 26,7 m, a régua da festa): a sede fica
     no meio da quadra, do tamanho dela, com as casas dos vizinhos dos
     lados e a calçada e a rua na frente — a de nível 1 aparece pequena e a
     de nível 5 grande, como são. Nada estica pra encher a tela */
  const W = 960, H = 640, RUA = 250;
  const T = {w:bx1 * K, h:by1 * K};
  const ML = Math.round((W - T.w) / 2), MT = Math.round(H - RUA - T.h);
  T.x = ML; T.y = MT;
  const tb = (x, z) => [ML + x * K, MT + z * K];
  /* o bloqueio: parede (a de dentro, de 15 cm, engorda até a célula da
     malha, senão o povo passa por ela) e móvel */
  const blocos = [];
  for(const p of pl){
    if(p.tipo !== 'parede' && p.tipo !== 'movel') continue;
    let x = ML + p.x0 * K, y = MT + p.y0 * K, w = (p.x1 - p.x0) * K, h = (p.y1 - p.y0) * K;
    if(p.tipo === 'parede'){
      if(w < CEL){ x -= (CEL - w) / 2; w = CEL; }
      if(h < CEL){ y -= (CEL - h) / 2; h = CEL; }
    }
    blocos.push({x, y, w, h, tipo:p.tipo});
  }
  /* os vizinhos: dos lados e no fundo do terreno ninguém passa */
  blocos.push({x:0, y:0, w:W, h:MT - 2, tipo:'vizinho'});
  blocos.push({x:0, y:0, w:ML - 2, h:MT + T.h, tipo:'vizinho'});
  blocos.push({x:ML + T.w + 2, y:0, w:W - ML - T.w - 2, h:MT + T.h, tipo:'vizinho'});
  /* as casas dos vizinhos (o desenho): lotes de 8 a 10 m de frente dos
     dois lados, do fundo da quadra até a calçada */
  const vizinhos = [];
  for(const [a, b, rumo] of [[0, ML - 2, -1], [ML + T.w + 2, W, 1]]){
    let x = rumo < 0 ? b : a, i = 0;
    while(rumo < 0 ? x > a + 40 : x < b - 40){
      const larg = (8 + ((i * 7 + nivel * 3) % 5) * 0.5) * 24;
      const x0 = rumo < 0 ? Math.max(a, x - larg) : x, x1 = rumo < 0 ? x : Math.min(b, x + larg);
      vizinhos.push({x0, x1, y0:Math.max(0, MT - 120), y1:MT + T.h, i:i + (rumo > 0 ? 10 : 0)});
      x = rumo < 0 ? x0 : x1; i++;
    }
  }
  /* onde fica cada coisa */
  const com = r.comodos || [];
  const centro = c => tb((c.x0 + c.x1) / 2, (c.z0 + c.z1) / 2);
  const patio = com.find(c=>c.tipo === 'patio' && !c.andar) || com[0];
  /* (as salas de porta fechada ficam de fora: quem defende não nasce trancado) */
  const outro = com.find(c=>!c.andar && c.tipo === 'bar') || patio;
  const fundo = com.find(c=>!c.andar && c.tipo === 'presidencia') || outro;
  const portao = (r.entradas && r.entradas.portao) ? tb(r.entradas.portao.x, r.entradas.portao.z) : [W / 2, MT + T.h];
  /* o armário do alvo: o das tomadas (o material dos outros) ou, no furto,
     o do patrimônio (o material da própria dona) */
  const arm = (r.armarios || []).find(a=>a.tipo === (o.armario || 'tomadas')) || (r.armarios || []).find(a=>a.tipo === 'tomadas') || (r.armarios || [])[0];
  const alvo = arm ? tb(arm.boca.x, arm.boca.z) : centro(outro);
  /* quem chega nasce na calçada, longe da saída (a borda de baixo da rua) */
  const yRua = MT + T.h + RUA * 0.3;
  const [pcx, pcy] = centro(patio), [ocx, ocy] = centro(outro), [fcx, fcy] = centro(fundo);
  /* os lugares de quem está dentro (sentado, no balcão, no churrasco): a vida da sede */
  const lugares = (r.lugares || []).filter(l=>!l.andar).map(l=>{ const [x, y] = tb(l.x, l.z); return {x, y, gesto:l.gesto, sentado:l.sentado, rumo:l.rumo, comodo:l.comodo}; });
  const retangulo = b => ({rot:b.tipo, pontos:[[b.x, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x, b.y + b.h]]});
  /* AS PORTAS DAS SALAS (o dono, 23/11/2026: "as portas dos compartimentos
     da sede ficam fechadas e tem que ficar batendo até quebrar, igual
     ocorre nas grades das arquibancadas, ou então pode jogar bomba que a
     porta vai quebrar"): cada porta com nome (patrimônio, presidência,
     academia...) é uma grade de um módulo só, fechando o vão. Na mão ela
     aguenta uns segundos de pancada; a bomba que cai perto derruba
     (`porta:true`, no combate) */
  const grades = (r.portasSalas || []).map((p, i)=>{
    const [ax, ay] = tb(p.de.x, p.de.z), [bx, by] = tb(p.ate.x, p.ate.z);
    /* (a grade passa um pouco do vão dos dois lados, pra não sobrar fresta na parede engordada) */
    const ux = bx - ax, uy = by - ay, n = Math.hypot(ux, uy) || 1, f = 3;
    return {id:'porta:' + i, nome:p.nome, porta:true, modulos:1, vida:0.55,
            de:{x:ax - ux / n * f, y:ay - uy / n * f}, ate:{x:bx + ux / n * f, y:by + uy / n * f},
            espessura:Math.max(CEL, (p.esp || 0) * K)};
  });
  const D = {
    id:'sede-cena', nome:'Sede', pintura:'sede-cena', local:'Na sede',
    largura:W, altura:H, celula:CEL, imagem:null,
    poligonos:{caminhavel:[{rot:'chão', pontos:[[0, 0], [W, 0], [W, H], [0, H]]}], bloqueio:blocos.map(retangulo)},
    blocos, enfeites:[], varais:[], grades, pmPostos:[], portasQuebram:grades.length > 0,
    sede, sedeNoTabuleiro:T, vizinhos, patioDaSede:(([a, b], [c, d])=>({x0:a, y0:b, x1:c, y1:d}))(tb(patio.x0, patio.z0), tb(patio.x1, patio.z1)), noite:!!o.noite, nivelSede:nivel, lugares,
    /* o armário das tomadas: é a ele que quem invade vai */
    armario:{x:alvo[0], y:alvo[1]},
    /* a saída com o material: a rua. Quem chega nela com a peça na mão levou */
    faixaAbrigo:{x:portao[0], y:H - 40, raio:36, encerra:true},
    saida:{perto:'Sair pela rua', longe:'Rua (leve o líder)', feito:'saíram da sede', dica:'O material está no armário do patrimônio.'},
    /* não tem "sair": quem defende ganharia escondido no fundo; quem invade sai com a peça */
    semSaida:true, semRecuoPM:true,
    /* a bomba de quem invade é pra arrombar porta, não pra jogar no povo
       (sem isso, três bombas no pátio cheio decidiam a invasão sozinhas) */
    bombaSoNaPorta:true,
    /* QUEM INVADE NÃO FICA NA CALÇADA (dono, 23/11/2026): quem não vai no
       armário marcha pra onde estão os de dentro (`marchaAoInimigo` só do
       lado de quem invade); sem isto, na sede grande, ficavam parados na rua */
    marchaAoInimigo:'visitante',
    spawns:[
      {id:'casa1', rot:'NO PÁTIO', lado:'mandante', x:Math.round(pcx), y:Math.round(pcy), guarda:true, entrada:'fundo'},
      {id:'casa2', rot:'LÁ DENTRO', lado:'mandante', x:Math.round(ocx), y:Math.round(ocy), guarda:true, entrada:'fundo'},
      {id:'rua1', rot:'NA RUA', lado:'visitante', x:Math.round(portao[0]), y:Math.round(yRua), jogador:true, entrada:'rua'}
    ],
    entradas:[
      {id:'rua', rot:'A RUA', lado:'visitante', x:Math.round(portao[0]), y:H - 6, raio:30, dir:[0, 1]},
      {id:'fundo', rot:'OS FUNDOS', lado:'mandante', x:Math.round(fcx), y:Math.round(fcy), raio:30, dir:[0, -1]}
    ],
    /* quem está dentro só levanta quando alguém passa pelo portão */
    gatilho:{x:Math.round(portao[0]), y:Math.round(portao[1] - 20), raio:70, lado:'visitante', rot:'O PORTÃO',
             espera:'a sede ainda não viu ninguém', aviso:'invadiram a sede!'}
  };
  /* A FURTIVA (a nossa invasão de madrugada, 23/11/2026): a sede escura,
     ninguém de pé. O vigia cochila sentado perto do portão e os outros
     dois dormem lá dentro; quem acorda a casa é o BARULHO (no combate,
     `conferirBarulho`), não o portão. O cofre fica na presidência (sem
     ela, no bar). A saída é a rua: o líder no portão encerra */
  if(o.furtiva){
    delete D.gatilho;
    D.semSaida = false;
    D.saida = {perto:'Sair pela rua', longe:'Rua (leve o líder)', feito:'saímos da sede', dica:'Pra sair, leve o líder até a rua.'};
    const sentados = lugares.filter(l=>l.sentado);
    const dist = (l, x, y) => Math.hypot(l.x - x, l.y - y);
    const vig = sentados.slice().sort((a, b)=>dist(a, portao[0], portao[1]) - dist(b, portao[0], portao[1]))[0];
    /* os outros dois dormem longe do portão, mas fora da presidência (o
       cofre) e do patrimônio (o armário): na hospedagem, quando tem */
    const fora = l => l !== vig && !['presidencia', 'patrimonio'].includes(l.comodo);
    const longe = sentados.filter(fora).sort((a, b)=>(b.comodo === 'hospedagem') - (a.comodo === 'hospedagem') || dist(b, portao[0], portao[1]) - dist(a, portao[0], portao[1]));
    const hosp = com.find(c=>!c.andar && c.tipo === 'hospedagem');
    const sp = (l, dx) => l ? {x:l.x, y:l.y, rumo:l.rumo} : hosp ? (([x, y])=>({x:x + dx, y, rumo:0}))(centro(hosp)) : {x:pcx + dx, y:pcy - 40, rumo:0};
    D.dormir = [sp(vig, 0), sp(longe[0], -18), sp(longe[1], 18)];
    const pres = com.find(c=>!c.andar && c.tipo === 'presidencia') || com.find(c=>!c.andar && c.tipo === 'bar');
    if(pres){ const [x, y] = centro(pres); D.cofre = {x, y}; }
  }
  TO.dados.cenas['sede-cena'] = D;
  return D;
};

/* A REUNIÃO NA SEDE DE VERDADE (23/12/2026, o dono: "Pegue os modelos das
   sedes que existem no jogo que tinha o mapa 3d"): o pátio é o do prédio
   do mapa, o mesmo da invasão, e não mais a foto. As cadeiras vão em C no
   maior vão livre de móvel do pátio; o que ainda cair em cima de um móvel
   escorrega pro lugar livre mais perto. `o`: o da cenaDaSede */
TO.dados.cenaDaReuniao = function(o){
  const antes = TO.dados.cenas['sede-cena'], D = TO.dados.cenaDaSede ? TO.dados.cenaDaSede(o) : null;
  if(!D || !TO.dados.cadeirasEmC){ if(antes) TO.dados.cenas['sede-cena'] = antes; return null; }
  const P = D.patioDaSede, moveis = D.blocos.filter(b=>b.tipo !== 'vizinho');
  const livre = (x, y, f)=>x > P.x0 + f && x < P.x1 - f && y > P.y0 + f && y < P.y1 - f && !moveis.some(b=>x > b.x - f && x < b.x + b.w + f && y > b.y - f && y < b.y + b.h + f);
  /* o retângulo do pátio com menos móvel dentro, do maior pro menor */
  let melhor = null;
  for(const [w, h] of [[250, 200], [220, 180], [190, 170], [165, 160], [150, 145]]) for(let x = P.x0 + 6; x + w <= P.x1 - 6; x += 8) for(let y = P.y0 + 6; y + h <= P.y1 - 6; y += 8){
    const c = TO.dados.cadeirasEmC(x, y, x + w, y + h), n = c.cadeiras.concat([c.presidente]).filter(k=>!livre(k.x, k.y, 8)).length;
    const nota = n * 100 - w * h / 1000 + Math.abs(x + w / 2 - (P.x0 + P.x1) / 2) / 40;
    if(!melhor || nota < melhor.nota) melhor = {nota, c};
  }
  if(!melhor) melhor = {c:TO.dados.cadeirasEmC(P.x0, P.y0, P.x1, P.y1)};
  const postos = [], poe = k=>{
    for(let r = 0; r < 160; r += 4) for(let a = 0; a < 16; a++){
      const x = k.x + Math.cos(a * Math.PI / 8) * r, y = k.y + Math.sin(a * Math.PI / 8) * r;
      if(livre(x, y, 8) && !postos.some(q=>Math.hypot(q.x - x, q.y - y) < 17)){ const n = Object.assign({}, k, {x:Math.round(x), y:Math.round(y)}); postos.push(n); return n; }
      if(!r) break;
    }
    return null;
  };
  D.presidente = poe(melhor.c.presidente) || melhor.c.presidente;
  D.cadeiras = melhor.c.cadeiras.map(poe).filter(Boolean);
  const mx = D.cadeiras.reduce((s, k)=>s + k.x, 0) / D.cadeiras.length, my = D.cadeiras.reduce((s, k)=>s + k.y, 0) / D.cadeiras.length;
  for(const k of D.cadeiras) k.rumo = Math.atan2(mx - k.x + 20, my - k.y);
  const S = TO.dados.cenas['sede-' + D.nivelSede] || {};
  delete D.gatilho; delete D.faixaAbrigo; delete D.marchaAoInimigo;
  Object.assign(D, {local:S.local || D.local, saida:S.saida || D.saida, semSaida:false, semBocas:true, semMeio:true, tropaChoque:false, reuniao:true,
    spawns:[{id:'mandante1', rot:'DIRETORIA', lado:'mandante', x:D.presidente.x, y:D.presidente.y, jogador:true, entrada:'portao'}],
    entradas:[{id:'portao', rot:'PORTÃO DA RUA', lado:'mandante', x:D.entradas[0].x, y:D.entradas[0].y, raio:40, dir:[0, 1]}]});
  return D;
};

/* A cena da sede pelo NÍVEL (22/09/2026): `sede-1` a `sede-5`, e o
   nível 6 (o Complexo) usa a foto do 5 — decisão do dono, 10/09/2026.
   É por aqui que a reunião da diretoria acha o pátio dela. */
TO.dados.sedeCenaDoNivel = function(n){
  const v = Math.round(+n);
  /* sem sede (nível 0), a reunião é na praça do bairro (dono, 22/09/2026) */
  if(!(v > 0)) return TO.dados.cenas.praca && TO.dados.cenas.praca.cadeiras ? 'praca' : 'sede-1';
  const k = Math.max(1, Math.min(5, v));
  return TO.dados.cenas['sede-'+k] ? 'sede-'+k : 'sede-1';
};
