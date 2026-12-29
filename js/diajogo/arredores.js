
/* =========================================================
   ARREDORES — cena sobre a foto aérea
   ---------------------------------------------------------
   Responsabilidades:
     · carregar e desenhar a imagem de fundo
     · manter a malha de caminhabilidade (asfalto e calçada)
     · resolver colisão de qualquer coisa que anda na cena
     · desenhar as sobreposições (spawns, portões, grades)
     · editor visual (F2) para pintar a malha e mover marcadores

   Nada aqui conhece discos, moral ou briga. Isso é combate.js.
   ========================================================= */
window.TO = window.TO || {};
TO.diaJogo = TO.diaJogo || {};

TO.diaJogo.arredores = (function(){
  const U = TO.util;
  /* SEM Math.hypot (medição de 17/09/2026): a versão nativa protege de
     overflow e custa dez vezes a raiz direta; aqui são milhares de
     chamadas por quadro. Três argumentos ainda caem no nativo. */
  const hyp = (x,y,z)=> z===undefined ? Math.sqrt(x*x+y*y) : Math.hypot(x,y,z);
  /* A cena dos arredores é a padrão; praça e rua entram por usarCena().
     Todas têm o mesmo tamanho de tela e a mesma célula, então a malha e
     todo o resto do combate não precisam saber qual está no ar. */
  let D = TO.dados.cenaArredores;

  /* A CENA PODE SER MAIOR QUE A TELA (dono, 14/11/2026: "deixe os estádios
     maiores em proporção aos bonecos"): o estádio low-poly vem com o dobro
     do tamanho (3072 × 2048), a mesma célula. Largura, altura e a malha
     deixam de ser fixas — `redimensionar` troca tudo quando a cena muda,
     e quem está de fora lê sempre o valor do momento (A.W, A.H). */
  let W = D.largura, H = D.altura; const CEL = D.celula;
  let COLS = Math.ceil(W/CEL), ROWS = Math.ceil(H/CEL);

  /* 1 = dá pra pisar. 0 = prédio, muro, canteiro, terreno. */
  let malha = new Uint8Array(COLS*ROWS);
  function redimensionar(){
    const w = D.largura || 1536, h = D.altura || 1024;
    if(w === W && h === H) return;
    W = w; H = h; COLS = Math.ceil(W/CEL); ROWS = Math.ceil(H/CEL);
    malha = new Uint8Array(COLS*ROWS); malhaCorpo = new Uint8Array(COLS*ROWS); memoriaLivre = null;
  }

  let imagem=null, imagemOk=false, imagemErro=false;

  /* =======================================================
     MALHA
     ======================================================= */
  function construirMalhaDosPoligonos(){
    malha.fill(0);
    for(let r=0;r<ROWS;r++){
      const y=(r+0.5)*CEL;
      for(let c=0;c<COLS;c++){
        const x=(c+0.5)*CEL;
        let ok=false;
        for(const p of D.poligonos.caminhavel)
          if(U.pontoEmPoligono(x,y,p.pontos)){ok=true;break;}
        if(ok) for(const p of D.poligonos.bloqueio)
          if(U.pontoEmPoligono(x,y,p.pontos)){ok=false;break;}
        malha[r*COLS+c]=ok?1:0;
      }
    }
  }

  function codificarMascara(){
    const linhas=[];
    for(let r=0;r<ROWS;r++){
      const runs=[]; let atual=0, cont=0;
      for(let c=0;c<COLS;c++){
        const v=malha[r*COLS+c];
        if(v===atual) cont++;
        else {runs.push(cont); atual=v; cont=1;}
      }
      runs.push(cont);
      linhas.push(runs.join(','));
    }
    return linhas.join(';');
  }

  function decodificarMascara(txt){
    const linhas=txt.split(';');
    malha.fill(0);
    for(let r=0;r<Math.min(ROWS,linhas.length);r++){
      const runs=linhas[r].split(',').map(Number);
      let c=0, valor=0;
      for(const n of runs){
        for(let k=0;k<n && c<COLS;k++,c++) malha[r*COLS+c]=valor;
        valor = valor?0:1;
      }
    }
  }

  function reconstruir(){
    if(D.mascara) decodificarMascara(D.mascara);
    else construirMalhaDosPoligonos();
    if(D.copias) paredeDasCopias();
    podarIlhas();            // quintal marcado por engano não é rua
    construirMalhaCorpo();   // onde o corpo cabe, base das rotas
    limparCampos();          // a navegação depende da malha
    fugas = fugasDaMao() || soNaBorda(acharFugas());   // por onde se some, quando se corre
  }

  /* =======================================================
     PODA DAS ILHAS
     As máscaras editadas à mão trazem manchas andáveis DENTRO
     de quintal e telhado — ilhas que não encostam na rua. Um
     disco que nasce ou é empurrado pra lá é "válido" pra
     malha, mas não alcança a briga nem é alcançado, e segura o
     fim da cena pra sempre. Aqui a malha fica só com o que se
     conecta aos spawns e portões da cena: o resto vira parede,
     e aí o nascimento e a rede de segurança fazem o trabalho
     deles.
     ======================================================= */
  function podarIlhas(){
    const sementes = [];
    const semear = (x, y)=>{
      const c0 = U.limitar(Math.floor(x/CEL), 0, COLS-1);
      const r0 = U.limitar(Math.floor(y/CEL), 0, ROWS-1);
      if(malha[r0*COLS+c0]){ sementes.push(r0*COLS+c0); return; }
      /* âncora fora do chão: pega a célula andável mais perto */
      for(let a=1; a<=8; a++)
        for(let dr=-a; dr<=a; dr++) for(let dc=-a; dc<=a; dc++){
          if(Math.max(Math.abs(dr), Math.abs(dc)) !== a) continue;
          const c = c0+dc, r = r0+dr;
          if(c<0||r<0||c>=COLS||r>=ROWS) continue;
          if(malha[r*COLS+c]){ sementes.push(r*COLS+c); return; }
        }
    };
    for(const s of (D.spawns   || [])) semear(s.x, s.y);
    for(const e of (D.entradas || [])) semear(e.x, e.y);
    for(const p of (D.pmPostos || [])) semear(p.x, p.y);
    if(!sementes.length) return;              // cena sem âncora: não mexe

    const visto = new Uint8Array(COLS*ROWS);
    const fila = [...new Set(sementes)];
    for(const i of fila) visto[i] = 1;
    while(fila.length){
      const i = fila.pop();
      const c = i % COLS, r = (i / COLS) | 0;
      for(let dr=-1; dr<=1; dr++) for(let dc=-1; dc<=1; dc++){
        if(!dr && !dc) continue;
        const nc = c+dc, nr = r+dr;
        if(nc<0||nr<0||nc>=COLS||nr>=ROWS) continue;
        const j = nr*COLS+nc;
        if(visto[j] || !malha[j]) continue;
        visto[j] = 1; fila.push(j);
      }
    }
    for(let i=0; i<malha.length; i++)
      if(malha[i] && !visto[i]) malha[i] = 0;
  }

  /* =======================================================
     POR ONDE SE SOME
     Quem debanda corre até sair da tela, e sair da tela é
     chegar numa boca de rua. Estas não se marcam à mão: são
     lidas da própria malha, e por isso caem sempre em cima de
     rua — chão que encosta na borda da área andável é boca de
     rua, por construção.

     A borda usada é a da MANCHA, não a da imagem: foto 16:9
     entra numa tela 3:2 com faixa de quintal em cima e embaixo,
     então a linha 0 nunca é chão e as transversais que sobem
     pro topo ficariam de fora.
     ======================================================= */
  let fugas = [];
  function acharFugas(){
    let c0 = COLS, c1 = -1, r0 = ROWS, r1 = -1;
    for(let r=0; r<ROWS; r++) for(let c=0; c<COLS; c++){
      if(malha[r*COLS+c] !== 1) continue;
      if(c<c0) c0=c; if(c>c1) c1=c;
      if(r<r0) r0=r; if(r>r1) r1=r;
    }
    if(c1<0) return [];

    /* corridas contínuas de chão em cada uma das quatro linhas de borda */
    const achados = [];
    const varrer = (n, pega, dentro)=>{
      let ini = -1;
      for(let i=0; i<=n; i++){
        const tem = i<n && pega(i);
        if(tem && ini<0) ini = i;
        else if(!tem && ini>=0){
          if(i-ini >= 3) achados.push(dentro((ini+i-1)/2));   // 24 px de vão
          ini = -1;
        }
      }
    };
    const livreEm = (c,r)=> malha[r*COLS+c] === 1;
    varrer(COLS, c=>livreEm(c,r0), c=>({x:(c+0.5)*CEL, y:(r0+1.5)*CEL}));
    varrer(COLS, c=>livreEm(c,r1), c=>({x:(c+0.5)*CEL, y:(r1-0.5)*CEL}));
    varrer(ROWS, r=>livreEm(c0,r), r=>({x:(c0+1.5)*CEL, y:(r+0.5)*CEL}));
    varrer(ROWS, r=>livreEm(c1,r), r=>({x:(c1-0.5)*CEL, y:(r+0.5)*CEL}));

    /* o ponto tem de ser pisável de verdade, não a beirada da célula */
    return achados.map(p=>{
      const q = cabe(p.x, p.y, 9) ? p : pontoLivreMaisProximo(p.x, p.y, 9);
      return {x:Math.round(q.x), y:Math.round(q.y), raio:34};
    });
  }
  /* PONTO DE FUGA MARCADO À MÃO
     A leitura da máscara é boa regra e péssimo detalhe: ela acha TODA
     boca da borda, inclusive a que o dono não quer que sirva de saída
     (o túnel do rival, o canto que na foto é muro). Quando a cena
     declara `fugas`, é ela que vale, e o automático nem roda. O ponto
     ainda reencosta no chão mais perto, porque marcador de mão cai em
     cima de parede o tempo todo. */
  function fugasDaMao(){
    const lista = D.fugas;
    if(!lista || !lista.length) return null;
    return lista.map(f=>{
      const q = cabe(f.x, f.y, 9) ? f : pontoLivreMaisProximo(f.x, f.y, 9);
      return {x:Math.round(q.x), y:Math.round(q.y), raio:f.raio||34, mao:true};
    });
  }

  /* FUGA SÓ NA PONTA DA CENA (dono, 30/09/2026): "todos os pontos de
     fuga nas pontas da cena e sempre no meio da rua" — na casa de
     piscina o bonde corria pra beira da piscina e sumia ali. As cenas
     abertas trazem as saídas marcadas no eixo da rua (`RUA`, em
     dados/cenas.js); pra cena sem marcação, a leitura automática só
     vale a até 60 px da borda da IMAGEM — a boca achada na borda da
     mancha no meio da cena (quintal, pátio) sai da lista. A cena
     fechada, sem chão chegando na borda (o galpão, o campo de terra, a
     arquibancada), fica com as que tem. */
  function naBorda(p){
    return p.x <= 60 || p.y <= 60 || p.x >= W - 60 || p.y >= H - 60;
  }
  function soNaBorda(lista){
    if(!lista) return lista;
    const b = lista.filter(naBorda);
    return b.length ? b : lista;
  }

  /* a mais perto de quem está correndo */
  function fugaMaisPerto(x, y){
    let melhor=null, md=Infinity;
    for(const f of fugas){
      const d=(f.x-x)*(f.x-x)+(f.y-y)*(f.y-y);
      if(d<md){md=d; melhor=f;}
    }
    return melhor;
  }

  /* =======================================================
     CONSULTA
     ======================================================= */
  function celulaLivre(c,r){
    if(c<0||r<0||c>=COLS||r>=ROWS) return false;
    return malha[r*COLS+c]===1;
  }
  function caminhavel(x,y){
    return celulaLivre(Math.floor(x/CEL), Math.floor(y/CEL));
  }
  /* o corpo inteiro cabe? amostra o centro e 8 pontos na borda */
  /* (a lista corrida é a mesma bússola, sem desmontar um par a cada uma das milhares de consultas do quadro — 29/12/2026) */
  const BUSSOLA_L=[1,0, 0.7,0.7, 0,1, -0.7,0.7, -1,0, -0.7,-0.7, 0,-1, 0.7,-0.7];
  const BUSSOLA=[[1,0],[0.7,0.7],[0,1],[-0.7,0.7],[-1,0],[-0.7,-0.7],[0,-1],[0.7,-0.7]];
  function cabe(x,y,r){
    if(!caminhavel(x,y)) return false;
    for(let i=0;i<16;i+=2) if(!caminhavel(x+BUSSOLA_L[i]*r, y+BUSSOLA_L[i+1]*r)) return false;
    return true;
  }

  /* célula caminhável mais próxima — usada para destravar quem
     ficou preso dentro de um prédio (spawn mal posto, empurrão) */
  /* O anel se percorre pela BORDA, não pelo quadrado cheio. A primeira
     versão varria (2a+1)² células e jogava fora o miolo, o que faz o custo
     crescer com o cubo do raio: com a esplanada cheia — 510 discos, efetivo
     de verdade — isso deu 0,6 ms por chamada e 5 quadros por segundo,
     medido. Pela borda são 8a células por anel. */
  /* Memória da busca padrão. A resposta só depende da célula de partida
     e da malha, então quem está encalhado numa calçada estreita repetia
     a mesma varredura funda todo quadro pra receber a mesma resposta.
     -1 = ainda não perguntaram; -2 = não existe saída. Zerada junto com
     a malha de corpo, que é a única coisa que pode mudá-la. */
  let memoriaLivre=null;

  function pontoLivreMaisProximo(x,y,r){
    /* A partida entra na grade na marra. Slot de formação e mira de IA
       caem fora da cena o tempo todo, e de fora o anel gasta dezenas de
       voltas só pra reencontrar o mapa — sem nunca poder guardar o
       resultado, porque a célula de origem não existe. Preso à borda, a
       resposta é a mesma e sai na primeira volta. */
    const c0=U.limitar(Math.floor(x/CEL), 0, COLS-1);
    const r0=U.limitar(Math.floor(y/CEL), 0, ROWS-1);
    const raio = r ? Math.min(r, CEL*0.62) : 0;
    /* O disco de tamanho padrão responde por quase todas as chamadas, e
       para ele a resposta já está pronta na malha de corpo: uma leitura
       de vetor no lugar das nove sondagens de livrePara() por célula. */
    const padrao = raio === raioMalha(7);

    if(padrao && memoriaLivre){
      const guardado = memoriaLivre[r0*COLS+c0];
      if(guardado === -2) return {x,y};
      if(guardado >= 0)
        return {x:((guardado%COLS)+0.5)*CEL, y:((guardado/COLS|0)+0.5)*CEL};
    }

    const serve = (c,rr)=>{
      if(padrao) return cabeCorpo(c,rr) ? rr*COLS+c : -1;
      if(!celulaLivre(c,rr)) return -1;
      const px=(c+0.5)*CEL, py=(rr+0.5)*CEL;
      if(raio && !livrePara(px,py,raio)) return -1;
      return rr*COLS+c;
    };
    const buscar = ()=>{
      let i = serve(c0,r0);
      if(i>=0) return i;
      for(let a=1; a<60; a++){
        /* as duas linhas de cima e de baixo */
        for(let dc=-a; dc<=a; dc++){
          i = serve(c0+dc, r0-a); if(i>=0) return i;
          i = serve(c0+dc, r0+a); if(i>=0) return i;
        }
        /* e as duas colunas, sem repetir as quinas */
        for(let dr=-a+1; dr<=a-1; dr++){
          i = serve(c0-a, r0+dr); if(i>=0) return i;
          i = serve(c0+a, r0+dr); if(i>=0) return i;
        }
      }
      return -2;
    };

    const achou = buscar();
    if(padrao && memoriaLivre) memoriaLivre[r0*COLS+c0]=achou;
    if(achou < 0) return {x,y};
    return {x:((achou%COLS)+0.5)*CEL, y:((achou/COLS|0)+0.5)*CEL};
  }

  /* =======================================================
     COLISÃO

     O raio usado contra a malha é menor que o raio de desenho.
     Com o raio cheio, um disco encostado no meio-fio não encontra
     NENHUMA posição vizinha válida e trava parado na borda — que
     era o bug. Contra a malha ele é mais magro; entre discos, o
     raio cheio continua valendo (separar()).
     ======================================================= */
  const raioMalha = r => Math.min(r||7, CEL*0.62);

  function livrePara(x,y,r){
    if(!caminhavel(x,y)) return false;
    for(let i=0;i<16;i+=2) if(!caminhavel(x+BUSSOLA_L[i]*r, y+BUSSOLA_L[i+1]*r)) return false;
    return true;
  }

  /* Tenta um deslocamento; devolve se andou. */
  function tentar(ent,dx,dy,r){
    const nx=ent.x+dx, ny=ent.y+dy;
    if(!livrePara(nx,ny,r)) return false;
    ent.x=nx; ent.y=ny; return true;
  }

  /* Escada de tentativas: reto, depois deslizando pelo eixo livre,
     depois em diagonal contornando a quina. Só desiste no fim. */
  const GIROS=[Math.PI/4,-Math.PI/4,Math.PI/2,-Math.PI/2];
  function mover(ent, dx, dy){
    if(!dx && !dy) return true;
    const r=raioMalha(ent.r);

    if(tentar(ent,dx,dy,r)) return true;
    // desliza pelo meio-fio: um eixo trava, o outro passa
    const soX = dx && tentar(ent,dx,0,r);
    const soY = !soX && dy && tentar(ent,0,dy,r);
    if(soX||soY) return true;
    // contorna a quina: mesma velocidade, direção girada
    const m=hyp(dx,dy);
    if(m>0.01){
      for(const a of GIROS){
        const cs=Math.cos(a), sn=Math.sin(a);
        if(tentar(ent, dx*cs-dy*sn, dx*sn+dy*cs, r)) return true;
      }
    }
    // encurralado de verdade
    if(ent.vx!==undefined){ent.vx*=0.2; ent.vy*=0.2;}
    if(!livrePara(ent.x,ent.y,r)){
      /* (sai da parede no passo dele: posto de uma vez no chão livre, o boneco "teleportava" uns 2 a 4 m na tela — 23/12/2026) */
      const p=pontoLivreMaisProximo(ent.x,ent.y,r), qx=p.x-ent.x, qy=p.y-ent.y, qd=hyp(qx,qy), ps=Math.max(1.5, m*1.8);
      if(qd<=ps){ ent.x=p.x; ent.y=p.y; } else { ent.x+=qx/qd*ps; ent.y+=qy/qd*ps; }
    }
    return false;
  }

  /* Empurrão de separação: só reto ou pelo eixo livre, nunca girando.
     Usar o mover completo aqui faz o disco encostado na parede deslizar
     de lado a cada empurrãozinho, e a aglomeração nunca assenta. */
  function empurrar(ent,dx,dy){
    const r=raioMalha(ent.r);
    if(tentar(ent,dx,dy,r)) return true;
    if(dx && tentar(ent,dx,0,r)) return true;
    if(dy && tentar(ent,0,dy,r)) return true;
    return false;
  }

  /* Um segmento cruza alguma grade em pé? Serve pra PM não
     tentar perseguir quem está do outro lado da barreira. */
  function atravessaGrade(x1,y1,x2,y2,mods){
    if(!mods) return false;
    const passos=Math.max(2,Math.ceil(U.dist(x1,y1,x2,y2)/6));
    const xa=x1<x2?x1:x2, xb=x1<x2?x2:x1, ya=y1<y2?y1:y2, yb=y1<y2?y2:y1;
    for(const m of mods){
      if(m.hp<=0) continue;
      /* (o módulo fora da caixa do segmento não é cruzado: não precisa andar ponto a ponto) */
      const al=m.meia+m.esp+3;
      if(m.x<xa-al||m.x>xb+al||m.y<ya-al||m.y>yb+al) continue;
      for(let i=0;i<=passos;i++){
        const t=i/passos, x=x1+(x2-x1)*t, y=y1+(y2-y1)*t;
        const ao=Math.abs((x-m.x)*m.ux + (y-m.y)*m.uy);
        const at=Math.abs((x-m.x)*(-m.uy) + (y-m.y)*m.ux);
        if(ao<=m.meia && at<=m.esp+2) return true;
      }
    }
    return false;
  }

  /* linha de visada: dois pontos se enxergam sem prédio no meio.
     Serve para mira de projétil e para escolher alvo. */
  function livre(x1,y1,x2,y2){
    const d=U.dist(x1,y1,x2,y2);
    const passos=Math.max(2, Math.ceil(d/(CEL*0.7)));
    for(let i=1;i<passos;i++){
      const t=i/passos;
      if(!caminhavel(x1+(x2-x1)*t, y1+(y2-y1)*t)) return false;
    }
    return true;
  }

  /* =======================================================
     CAMPO DE FLUXO
     BFS a partir de um destino sobre as células caminháveis.
     Cada disco só olha a célula vizinha de menor distância —
     contorna prédio sozinho, sem pathfinding por unidade.
     ======================================================= */
  const VIZ8=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],
              [1,1,1.41],[1,-1,1.41],[-1,1,1.41],[-1,-1,1.41]];

  /* Grade em pé é PAREDE no cálculo de rota, não caminho caro.
     Com custo, a volta longa às vezes sai mais cara que atravessar,
     o campo mandava passar por dentro, e o disco empacava encostado
     nela pra sempre. Como parede, ele dá a volta sempre que existir
     volta — e quando não existir, o campo devolve 'sem rota' e quem
     decide é o combate: aí sim vai pra cima da grade. */
  function celulasDeGrades(mods){
    const bloq=new Uint8Array(COLS*ROWS);
    if(!mods) return bloq;
    for(const m of mods){
      if(m.hp<=0) continue;
      const alcance=m.meia+m.esp+8;
      const c0=Math.max(0,Math.floor((m.x-alcance)/CEL));
      const c1=Math.min(COLS-1,Math.floor((m.x+alcance)/CEL));
      const r0=Math.max(0,Math.floor((m.y-alcance)/CEL));
      const r1=Math.min(ROWS-1,Math.floor((m.y+alcance)/CEL));
      for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){
        const x=(c+0.5)*CEL-m.x, y=(r+0.5)*CEL-m.y;
        const ao=Math.abs(x*m.ux + y*m.uy);
        const at=Math.abs(x*(-m.uy) + y*m.ux);
        if(ao<=m.meia+2 && at<=m.esp+4) bloq[r*COLS+c]=1;
      }
    }
    return bloq;
  }

  /* OBSTÁCULO VIVO NO MAPA DE ROTA (correção do dono, 24/08/2026).
     O policial é obstáculo físico — `separar` não deixa ninguém
     atravessar PM —, mas o campo de fuga não o via: o disco em fuga
     escolhia o corredor do cordão e passava a cena inteira empurrando
     policial, parado no lugar (o vídeo do dono, na arquibancada).
     Marca as células num raio corpo+folga de cada um; quem monta o
     campo soma isto às grades e a rota dá a volta no cordão. */
  function celulasDeDiscos(lista, folga, base){
    const bloq = base ? base.slice() : new Uint8Array(COLS*ROWS);
    for(const p of (lista||[])){
      const alc = (p.r||10) + (folga||10);
      const c0=Math.max(0,Math.floor((p.x-alc)/CEL)),
            c1=Math.min(COLS-1,Math.floor((p.x+alc)/CEL)),
            r0=Math.max(0,Math.floor((p.y-alc)/CEL)),
            r1=Math.min(ROWS-1,Math.floor((p.y+alc)/CEL));
      for(let r=r0;r<=r1;r++)for(let c=c0;c<=c1;c++){
        const x=(c+0.5)*CEL-p.x, y=(r+0.5)*CEL-p.y;
        if(x*x+y*y<=alc*alc) bloq[r*COLS+c]=1;
      }
    }
    return bloq;
  }

  /* Células onde o CORPO cabe, não só onde o pé pisa.
     A rota tem que ser calculada sobre isto: se o campo aponta pra uma
     célula de asfalto onde o disco não cabe, ele fica a vida inteira
     empurrando o meio-fio, apontando pra uma direção impossível.
     Recalculada junto com a malha. */
  const VIZ_C=VIZ8.map(v=>v[0]), VIZ_R=VIZ8.map(v=>v[1]), VIZ_P=VIZ8.map(v=>v[2]);
  let ondaPassa=null, ondaFila=new Int32Array(1<<16);
  let malhaCorpo=new Uint8Array(COLS*ROWS);
  function construirMalhaCorpo(){
    const r=raioMalha(7);
    for(let y=0;y<ROWS;y++)for(let x=0;x<COLS;x++)
      malhaCorpo[y*COLS+x]=livrePara((x+0.5)*CEL,(y+0.5)*CEL,r)?1:0;
    if(!memoriaLivre) memoriaLivre=new Int32Array(COLS*ROWS);
    memoriaLivre.fill(-1);
  }
  const cabeCorpo=(c,r)=>
    !(c<0||r<0||c>=COLS||r>=ROWS) && malhaCorpo[r*COLS+c]===1;

  function criarCampo(alvoX, alvoY, bloq){
    const dist=new Float32Array(COLS*ROWS).fill(Infinity);
    const passavel=(c,r)=>{
      if(!cabeCorpo(c,r)) return false;
      return !(bloq && bloq[r*COLS+c]);
    };
    /* O destino tem que nascer numa célula onde o corpo caiba. Um portão
       encostado no muro do estádio cai numa célula pisável mas apertada;
       semear ali fazia o campo nascer vazio e TODO mundo receber
       'sem rota' — e ir bater na grade em vez de entrar. */
    let c0=-1, r0=-1;
    {
      const ci=Math.floor(alvoX/CEL), ri=Math.floor(alvoY/CEL);
      let md=Infinity;
      for(let dr=-6;dr<=6;dr++)for(let dc=-6;dc<=6;dc++){
        const c=ci+dc, r=ri+dr;
        if(!passavel(c,r)) continue;
        const q=dc*dc+dr*dr;
        if(q<md){md=q; c0=c; r0=r;}
      }
    }
    const vazio={dist, alvo:{x:alvoX,y:alvoY},
                 passo:()=>({dx:0,dy:0,semRota:true})};
    if(c0<0) return vazio;

    dist[r0*COLS+c0]=0;
    /* A ONDA (29/12/2026): era uma lista de pares nova por camada, e cada célula criava um par; a rota sozinha era um décimo da briga cheia. A fila agora é
       corrida e de inteiros, visitada na MESMA ordem de antes: o campo sai igual, número por número */
    const n=COLS*ROWS;
    if(!ondaPassa || ondaPassa.length!==n) ondaPassa=new Uint8Array(n);
    const passa=ondaPassa;
    if(bloq) for(let i=0;i<n;i++) passa[i]=malhaCorpo[i]===1 && !bloq[i] ? 1 : 0; else for(let i=0;i<n;i++) passa[i]=malhaCorpo[i]===1 ? 1 : 0;
    let le=0, poe=0; ondaFila[poe++]=r0*COLS+c0;
    while(le<poe){
      const k=ondaFila[le++], r=(k/COLS)|0, c=k-r*COLS, base=dist[k];
      const temE=c>0, temD=c<COLS-1, temC=r>0, temB=r<ROWS-1;
      if(poe+8>ondaFila.length){ const maior=new Int32Array(ondaFila.length*2); maior.set(ondaFila); ondaFila=maior; }
      for(let q=0;q<8;q++){
        const dc=VIZ_C[q], dr=VIZ_R[q];
        if((dc>0&&!temD)||(dc<0&&!temE)||(dr>0&&!temB)||(dr<0&&!temC)) continue;
        const i=k+dr*COLS+dc;
        if(!passa[i]) continue;
        // não corta quina na diagonal
        if(dc&&dr&&(!passa[k+dc]||!passa[k+dr*COLS])) continue;
        const nd=base+VIZ_P[q];
        if(nd<dist[i]-0.001){ dist[i]=nd; ondaFila[poe++]=i; }
      }
    }

    return {
      dist, alvo:{x:alvoX,y:alvoY},
      /* direção a seguir. semRota:true = não há caminho daqui até o
         destino sem derrubar alguma coisa. */
      passo(x,y){
        const c=Math.floor(x/CEL), r=Math.floor(y/CEL);
        if(c<0||r<0||c>=COLS||r>=ROWS) return {dx:0,dy:0,semRota:true};
        let melhor=dist[r*COLS+c];

        // encostado na grade: procura a célula útil mais perto e vai nela
        if(melhor===undefined||melhor===Infinity){
          let alvo=null, md=Infinity;
          for(let dr=-3;dr<=3;dr++)for(let dc=-3;dc<=3;dc++){
            const nc=c+dc, nr=r+dr;
            if(nc<0||nr<0||nc>=COLS||nr>=ROWS) continue;
            const v=dist[nr*COLS+nc];
            if(v===Infinity) continue;
            const q=dc*dc+dr*dr;
            /* A MAIS PERTO, E SÓ DEPOIS A MAIS ADIANTADA (16/11/2026): a conta
               era `v + q*0.5`, e a distância ao destino pesava mais que a
               distância até a célula. Encostado num gradil comprido — três
               células de espessura no mapa de rota —, a célula "melhor" era a
               do OUTRO lado dele, que fica mais perto do portão: o disco
               passava a noite empurrando o gradil, e atrás dele se formava
               uma fila (medido no Serejão: seis parados a 11 px um do outro). */
            const k=q*1e6+v;
            if(k<md){md=k; alvo=[dc,dr];}
          }
          if(!alvo) return {dx:0,dy:0,semRota:true};
          const d=hyp(alvo[0],alvo[1])||1;
          return {dx:alvo[0]/d, dy:alvo[1]/d};
        }

        let melhorC=0, melhorR=0;
        for(let q=0;q<8;q++){
          const dc=VIZ_C[q], dr=VIZ_R[q], nc=c+dc, nr=r+dr;
          if(nc<0||nr<0||nc>=COLS||nr>=ROWS) continue;
          const v=dist[nr*COLS+nc];
          if(!(v<melhor)) continue;                  // (a que não serve sai antes de perguntar se passa)
          if(!passavel(nc,nr)) continue;
          if(dc&&dr&&(!passavel(c+dc,r)||!passavel(c,r+dr))) continue;
          {melhor=v;melhorC=dc;melhorR=dr;}
        }
        if(!melhorC&&!melhorR) return {dx:0,dy:0};
        const d=hyp(melhorC,melhorR)||1;
        return {dx:melhorC/d, dy:melhorR/d};
      }
    };
  }

  /* Um campo por portão. Recalcula quando a malha muda (editor) ou
     quando uma grade cai — a rota barata passa a ser outra. */
  const campos={};
  let versaoGrades=-1, custoAtual=null;

  function campoDaEntrada(id, mods, versao){
    if(versao!==undefined && versao!==versaoGrades){
      versaoGrades=versao; custoAtual=celulasDeGrades(mods);
      for(const k of Object.keys(campos)) delete campos[k];
    }
    if(campos[id]) return campos[id];
    const e=D.entradas.find(x=>x.id===id) || D.entradas[0];
    campos[id]=criarCampo(e.x, e.y, custoAtual);
    return campos[id];
  }
  /* O MESMO CAMPO, PARA UM PONTO QUALQUER DA CENA.
     Na arquibancada não existe portão pra onde marchar: o que existe é
     o setor do rival do outro lado do gradil. O campo é o mesmo do
     portão — com o custo das grades DE PÉ —, então enquanto houver
     volta ele manda dar a volta, e só quando não houver é que `semRota`
     acende e a grade vira alvo. */
  /* DE ONDE DÁ PRA SAIR (28/12/2026): a partir de um ponto, até onde o corpo de alguém chega, em até `raio` px. Serve pro nascimento: num mapa de rua de
     verdade sobram vãos fechados entre os prédios e recantos mais estreitos que uma pessoa, e quem nascia ali segurava a cena até o prazo */
  function alcancaveis(x, y, raio){
    const q0 = pontoLivreMaisProximo(x, y, 7), c0 = U.limitar(Math.floor(q0.x/CEL), 0, COLS-1), l0 = U.limitar(Math.floor(q0.y/CEL), 0, ROWS-1), R = Math.ceil(raio/CEL);
    const visto = new Uint8Array(COLS*ROWS), fila = [l0*COLS+c0]; visto[fila[0]] = 1;
    for(let i=0;i<fila.length;i++){
      const c = fila[i]%COLS, l = fila[i]/COLS|0;
      for(const [dc,dl] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const c2=c+dc, l2=l+dl;
        if(c2<0||l2<0||c2>=COLS||l2>=ROWS||Math.abs(c2-c0)>R||Math.abs(l2-l0)>R) continue;
        const k=l2*COLS+c2;
        if(visto[k]||!cabeCorpo(c2,l2)) continue;
        visto[k]=1; fila.push(k);
      }
    }
    return q => { const c=Math.floor(q.x/CEL), l=Math.floor(q.y/CEL); return c>=0&&l>=0&&c<COLS&&l<ROWS&&visto[l*COLS+c]===1; };
  }
  function campoDoPonto(id, x, y, mods, versao){
    if(versao!==undefined && versao!==versaoGrades){
      versaoGrades=versao; custoAtual=celulasDeGrades(mods);
      for(const k of Object.keys(campos)) delete campos[k];
    }
    const k='pt:'+id;
    if(campos[k]) return campos[k];
    campos[k]=criarCampo(x, y, custoAtual);
    return campos[k];
  }
  function limparCampos(){
    for(const k of Object.keys(campos)) delete campos[k];
    versaoGrades=-1; custoAtual=null;
  }

  /* =======================================================
     GRADES DE PROTEÇÃO — módulos quebráveis
     ======================================================= */
  function montarGrades(){
    const mods=[];

    /* grades de organizar fila: polilinha fatiada em módulos, sólidas
       e inquebráveis. Entram na mesma lista das outras porque colisão,
       rota e desenho já sabem lidar com módulo — muda só o tipo. */
    for(const f of D.filas||[]){
      const pts=f.pontos;
      for(let i=1;i<pts.length;i++){
        const ax=pts[i-1][0], ay=pts[i-1][1], bx=pts[i][0], by=pts[i][1];
        const vx=bx-ax, vy=by-ay, comp=hyp(vx,vy)||1;
        const n=Math.max(1,Math.round(comp/22));
        const meia=(comp/n)/2;
        for(let k=0;k<n;k++){
          const t=(k+0.5)/n;
          mods.push({
            grade:f.id, tipo:'fila',
            x:ax+vx*t, y:ay+vy*t,
            ux:vx/comp, uy:vy/comp,
            meia, esp:(f.espessura||9)/2,
            hpMax:1, hp:1, tremor:0
          });
        }
      }
    }

    for(const g of D.grades){
      const n=g.modulos;
      const vx=g.ate.x-g.de.x, vy=g.ate.y-g.de.y;
      const comp=hyp(vx,vy)||1;
      const meia=(comp/n)/2;
      for(let i=0;i<n;i++){
        const t=(i+0.5)/n;
        mods.push({
          grade:g.id, tipo:'cordao',
          x:g.de.x+vx*t, y:g.de.y+vy*t,
          ux:vx/comp, uy:vy/comp,          // direção da grade
          meia, esp:(g.espessura||10)/2,
          hpMax:1, hp:1, tremor:0,         // hp real vem de P.vidaMureta
          /* a porta de sala da sede (`cenaDaSede`): a vida é uma fração da grade, e a bomba derruba */
          porta:!!g.porta, vida:g.vida||1, nome:g.nome||null
        });
      }
    }
    return mods;
  }

  /* empurra um corpo para fora de um módulo de grade intacto.
     A grade é uma caixa girada: trabalha no frame local dela
     (ao longo × atravessado) e devolve o resultado pro mundo. */
  /* OS MÓDULOS DE GRADE PERTO DE UM PONTO (29/12/2026): cada corpo, a cada passo, perguntava a TODOS os módulos do estádio. Eles não saem do lugar
     (caem, e aí `hp` é 0), então a lista de cada casa de 96 px se faz uma vez, na mesma ordem da lista inteira, com 64 px de sobra em volta */
  const CASA_MOD=96, SOBRA_MOD=64, modulosDe=new WeakMap(), SEM_MODULO=[];
  function modulosPerto(mods, x, y){
    if(!mods || mods.length<24) return mods || SEM_MODULO;
    let g=modulosDe.get(mods);
    if(!g || g.n!==mods.length){
      g={n:mods.length, casas:new Map()};
      for(const m of mods){
        const al=m.meia+m.esp+SOBRA_MOD, c0=Math.floor((m.x-al)/CASA_MOD), c1=Math.floor((m.x+al)/CASA_MOD), r0=Math.floor((m.y-al)/CASA_MOD), r1=Math.floor((m.y+al)/CASA_MOD);
        for(let c=c0;c<=c1;c++) for(let r=r0;r<=r1;r++){ const k=c*100003+r; let l=g.casas.get(k); if(!l) g.casas.set(k, l=[]); l.push(m); }
      }
      modulosDe.set(mods, g);
    }
    return g.casas.get(Math.floor(x/CASA_MOD)*100003+Math.floor(y/CASA_MOD)) || SEM_MODULO;
  }
  function barrarGrades(ent, mods){
    const r=ent.r||7;
    for(const m of modulosPerto(mods, ent.x, ent.y)){
      if(m.hp<=0) continue;

      const dx=ent.x-m.x, dy=ent.y-m.y;
      /* (longe: o canto do módulo mais o raio não alcança — é quase sempre) */
      const al=m.meia+m.esp+r+1; if(dx>al||dx<-al||dy>al||dy<-al) continue;
      const ao = dx*m.ux   + dy*m.uy;        // eixo da grade
      const at = dx*(-m.uy)+ dy*m.ux;        // perpendicular

      const lo = U.limitar(ao, -m.meia, m.meia);
      const lt = U.limitar(at, -m.esp,  m.esp);
      const ex=lo-ao, ey=lt-at;
      const d  = Math.sqrt(ex*ex+ey*ey);
      if(d>=r) continue;

      if(d<0.01){
        // centro dentro da grade: sai pelo lado perpendicular mais perto
        const sinal = at>=0 ? 1 : -1;
        const fora  = m.esp + r;
        ent.x = m.x + m.ux*lo + (-m.uy)*fora*sinal;
        ent.y = m.y + m.uy*lo + ( m.ux)*fora*sinal;
      } else {
        // ponto mais próximo da caixa, no mundo
        const px = m.x + m.ux*lo + (-m.uy)*lt;
        const py = m.y + m.uy*lo + ( m.ux)*lt;
        const ox = ent.x-px, oy = ent.y-py;
        const od = hyp(ox,oy)||1;
        ent.x = px + ox/od*r;
        ent.y = py + oy/od*r;
      }
      if(ent.vx!==undefined){ent.vx*=0.45; ent.vy*=0.45;}
    }
  }

  /* =======================================================
     DESENHO
     ======================================================= */
  /* O SEGUNDO ÔNIBUS NA FOTO (23/12/2026): `copias` recorta o contorno do ônibus da foto (`poly`) e pinta de novo
     noutro lugar (`dx`, `dy`, com `vira` de frente pro outro lado); na malha a cópia é parede, igual ao primeiro */
  const naCopia = q => { const cx = q.poly.reduce((a,p)=>a+p[0],0)/q.poly.length, cy = q.poly.reduce((a,p)=>a+p[1],0)/q.poly.length, k = q.vira ? -1 : 1;
    return {cx, cy, k, poly:q.poly.map(([x,y])=>[cx+q.dx+(x-cx)*k, cy+q.dy+(y-cy)*k])}; };
  function comCopias(img){
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); c.drawImage(img, 0, 0, W, H);
    for(const q of D.copias){
      const {cx, cy, k, poly} = naCopia(q), traco = (l, x=0, y=0) => { c.beginPath(); l.forEach((p,i)=>i ? c.lineTo(p[0]+x, p[1]+y) : c.moveTo(p[0]+x, p[1]+y)); c.closePath(); };
      c.save(); c.filter = 'blur(6px)'; c.fillStyle = 'rgba(0,0,0,.5)'; traco(poly, q.sombra[0], q.sombra[1]); c.fill(); c.restore();
      c.save(); traco(poly); c.clip(); c.translate(cx+q.dx, cy+q.dy); c.scale(k, k); c.drawImage(img, -cx, -cy, W, H); c.restore();
    }
    return cv;
  }
  function paredeDasCopias(){
    for(const q of D.copias){ const l = naCopia(q).poly;
      for(let r=0;r<ROWS;r++) for(let c=0;c<COLS;c++){ const x = (c+0.5)*CEL, y = (r+0.5)*CEL; let d = false;
        for(let i=0,j=l.length-1;i<l.length;j=i++) if((l[i][1]>y) !== (l[j][1]>y) && x < (l[j][0]-l[i][0])*(y-l[i][1])/(l[j][1]-l[i][1])+l[i][0]) d = !d;
        if(d) malha[r*COLS+c] = 0; } }
  }
  /* a emboscada com mais gente do que cabe num ônibus: a mesma foto com dois */
  const LOTACAO = 45, DOIS_ONIBUS = {
    'emb-posto':  {copias:[{poly:[[612,712],[622,706],[1012,706],[1024,716],[1024,802],[1012,810],[622,810],[611,800]], dx:0, dy:-366, vira:true, sombra:[-8,14]}],
                   saidas:[[1000,456,1],[778,456,1]]},
    'emb-onibus': {copias:[{poly:[[562,460],[574,447],[900,470],[1000,476],[1001,566],[975,574],[800,560],[572,540],[561,530]], dx:474, dy:0, sombra:[14,22]}],
                   saidas:[[1124,432,-1],[1354,440,-1]]}
  };
  function cenaDaEmboscada(id, gente){
    /* (a cena feita no Blender já tem os dois ônibus: a caravana grande abre as portas do segundo também) */
    const D3 = TO.dados.cenas[id]; if(D3 && D3.saidas2){ if(!(gente > LOTACAO)) return id; const n3 = id + '-2'; if(!TO.dados.cenas[n3]) TO.dados.cenas[n3] = Object.assign({}, D3, {id:n3, saidas2:null, saidasOnibus:D3.saidasOnibus.concat(D3.saidas2)}); return n3; }
    const q = DOIS_ONIBUS[id], base = q && TO.dados.cenas[id]; if(!base || !(gente > LOTACAO)) return id;
    const novo = id + '-2'; if(!TO.dados.cenas[novo]) TO.dados.cenas[novo] = Object.assign({}, base, {id:novo, base:id, copias:q.copias, saidasOnibus:base.saidasOnibus.concat(q.saidas.map(([x,y,dy])=>({x, y, dx:0, dy})))});
    return novo;
  }
  function carregarImagem(){
    if(!D.imagem) return;
    imagem=new Image();
    const esta = imagem; imagem.onload =()=>{ if(imagem !== esta) return; if(D.copias) imagem = comCopias(esta); imagemOk=true; };
    imagem.onerror=()=>{imagemErro=true;};
    imagem.src=D.imagem;
  }
  /* Troca a cena no ar. O combate chama isto antes de montar: encontro na
     rua abre a rua, encontro na praça abre a praça, e o resto do dia de
     jogo continua nos arredores. */
  function usarCena(id, estadio){
    /* (os arredores do estádio que tem os quarteirões de verdade modelados entram no lugar da cena genérica) */
    const AR = TO.dados.arredoresReais || {}, reais = AR[estadio] || AR[String(estadio || '').split('@')[0]];
    const nova = (id && id !== 'arredores' && TO.dados.cenas)
      ? TO.dados.cenas[id] : (reais || TO.dados.cenaArredores);
    if(!nova || nova === D) { reconstruir(); return D; }
    D = nova;
    redimensionar();
    imagem = null; imagemOk = false; imagemErro = false;
    if(D.imagem) carregarImagem();
    reconstruir();
    return D;
  }

  /* usada pelo editor quando você arrasta um arquivo na tela */
  function usarImagemLocal(arquivo){
    const url=URL.createObjectURL(arquivo);
    const nova=new Image();
    nova.onload=()=>{imagem=nova;imagemOk=true;imagemErro=false;};
    nova.src=url;
  }

  function desenharFundo(c){
    if(imagemOk){ c.drawImage(imagem,0,0,W,H); return; }
    /* cena desenhada: praça e rua se pintam sozinhas */
    if(TO.diaJogo.cenario && TO.diaJogo.cenario.pintar(c, D, W, H)) return;

    // sem a foto: desenha a malha para dar pra trabalhar mesmo assim
    c.fillStyle='#14150f'; c.fillRect(0,0,W,H);
    c.fillStyle='#3f3e39';
    for(let r=0;r<ROWS;r++)for(let cx=0;cx<COLS;cx++)
      if(malha[r*COLS+cx]) c.fillRect(cx*CEL,r*CEL,CEL,CEL);
    c.font='600 15px "IBM Plex Mono",monospace';
    c.textAlign='center'; c.fillStyle='#e0b040';
    c.fillText(imagemErro? _t('img/cenas/arredores.png não encontrada — usando a malha')
                         : _t('carregando fundo…'), W/2, 40);
  }

  const COR_LADO={mandante:'#c0392b', visitante:'#2a5fa8'};
  const COR_RGB ={mandante:'192,57,43', visitante:'42,95,168'};

  /* Portão. Em jogo é só a barra no chão, atravessada no sentido de
     entrada — a foto já diz que ali é portão, o resto era enfeite.
     No editor ganha alcance, etiqueta e alça, que aí servem pra
     posicionar. */
  function desenharPortao(c,e,t,editor){
    const cor=COR_LADO[e.lado]||'#8a6a2a';
    const rgb=COR_RGB[e.lado]||'138,106,42';
    const d=e.dir||[0,-1];
    const larg=21;

    c.save();
    c.translate(e.x,e.y);

    if(editor){
      const pulso=(Math.sin(t*2.2)+1)/2;
      c.strokeStyle=`rgba(${rgb},${.18+pulso*.14})`;
      c.lineWidth=1.4; c.setLineDash([4,7]);
      c.beginPath(); c.arc(0,0,e.raio||34,0,7); c.stroke(); c.setLineDash([]);
    }

    c.rotate(Math.atan2(d[1],d[0]));
    c.fillStyle='rgba(0,0,0,.45)'; c.fillRect(-3,-larg+2,6,larg*2);
    c.fillStyle=cor;               c.fillRect(-4,-larg,7,larg*2);
    c.restore();

    if(editor) etiqueta(c, e.rot, e.x-d[0]*52, e.y-d[1]*52, cor);
  }

  function etiqueta(c,txt,x,y,cor){
    c.font='600 10px "IBM Plex Mono",monospace';
    c.textAlign='center';
    const l=c.measureText(txt).width+10;
    c.fillStyle='#0c0c0bdd'; c.fillRect(x-l/2,y-8,l,15);
    c.strokeStyle=cor; c.lineWidth=1; c.strokeRect(x-l/2,y-8,l,15);
    c.fillStyle=cor; c.fillText(txt,x,y+3);
  }

  function desenharSobreposicoes(c, mods, opc){
    opc=opc||{};
    /* as cadeiras da reunião da diretoria (22/09/2026): a foto da sede
       não as tem, o jogo desenha uma por diretor em cima dela — só na
       reunião (e no editor, pra arrastar); na briga da praça não há
       cadeira no largo (30/09/2026) */
    if(D.cadeiras && (opc.reuniao || opc.editor) && TO.diaJogo.cenario && TO.diaJogo.cenario.cadeira)
      for(const k of D.cadeiras) TO.diaJogo.cenario.cadeira(c, k);

    /* ---- spawns: invisíveis em jogo. São ponto de partida, não
       informação que o jogador precise ver a noite toda. Só o editor
       mostra, porque lá é preciso enxergar pra arrastar. */
    if(opc.editor) for(const s of D.spawns){
      const cor=COR_LADO[s.lado]||'#8a6a2a';
      const rgb=COR_RGB[s.lado]||'138,106,42';
      const naBorda = s.x<60?'oeste' : s.x>W-60?'leste' : s.y>H-60?'sul':'norte';
      const vert = naBorda==='oeste'||naBorda==='leste';
      const x0 = vert ? s.x-7 : s.x-40, y0 = vert ? s.y-40 : s.y-7;
      const lg = vert ? 14 : 80,        al = vert ? 80 : 14;

      c.fillStyle=`rgba(${rgb},.20)`;  c.fillRect(x0,y0,lg,al);
      c.strokeStyle=`rgba(${rgb},.75)`; c.lineWidth=1.5;
      c.setLineDash([5,4]); c.strokeRect(x0+.5,y0+.5,lg-1,al-1); c.setLineDash([]);
      // ponta cheia encostada na borda, pra ler de onde vem
      c.fillStyle=`rgba(${rgb},.85)`;
      if(vert) c.fillRect(naBorda==='oeste'?x0:x0+lg-3, y0, 3, al);
      else     c.fillRect(x0, naBorda==='sul'?y0+al-3:y0, lg, 3);

      if(s.jogador){
        c.strokeStyle='rgba(224,176,64,.9)'; c.lineWidth=2;
        c.setLineDash([3,4]);
        c.beginPath(); c.arc(s.x,s.y,26,0,7); c.stroke(); c.setLineDash([]);
      }
      const ex = naBorda==='oeste'? s.x+80 : naBorda==='leste'? s.x-80 : s.x;
      const ey = naBorda==='sul'  ? s.y-32 : naBorda==='norte'? s.y+32 : s.y;
      etiqueta(c,s.rot,ex,ey,cor);
    }

    // ---- portões
    for(const e of D.entradas) desenharPortao(c,e,opc.t||0,opc.editor);

    // ---- grades
    /* com os bonecos em 3D o gradil de aço é desenhado lá (bonecos3,
       11/10/2026); aqui sobra só a barrinha de vida do módulo */
    const grade3d = !!opc.semCorpo;
    for(const m of mods){
      const px=-m.uy, py=m.ux;
      if(grade3d){
        if(m.tipo==='fila' || m.hp<=0) continue;
        const ax=m.x-m.ux*m.meia, ay=m.y-m.uy*m.meia, bx=m.x+m.ux*m.meia, by=m.y+m.uy*m.meia;
        const p=m.hp/m.hpMax;
        if(p >= 1) continue;
        c.strokeStyle='rgba(0,0,0,.5)'; c.lineWidth=3;
        c.beginPath(); c.moveTo(ax+px*10,ay+py*10); c.lineTo(bx+px*10,by+py*10); c.stroke();
        c.strokeStyle = p>0.5?'#5fa87d' : p>0.25?'#c8a03c' : '#b6432f';
        c.beginPath(); c.moveTo(ax+px*10,ay+py*10);
        c.lineTo(ax+(bx-ax)*p+px*10, ay+(by-ay)*p+py*10); c.stroke();
        continue;
      }
      const ax=m.x-m.ux*m.meia, ay=m.y-m.uy*m.meia;
      const bx=m.x+m.ux*m.meia, by=m.y+m.uy*m.meia;

      // grade de organizar fila: aço, sem barra de vida, não quebra
      if(m.tipo==='fila'){
        c.lineCap='round';
        c.strokeStyle='rgba(0,0,0,.45)'; c.lineWidth=m.esp*2+3;
        c.beginPath(); c.moveTo(ax+2,ay+3); c.lineTo(bx+2,by+3); c.stroke();
        c.strokeStyle='#9aa0a6'; c.lineWidth=m.esp*2;
        c.beginPath(); c.moveTo(ax,ay); c.lineTo(bx,by); c.stroke();
        c.strokeStyle='rgba(235,240,245,.55)'; c.lineWidth=1.6;
        c.beginPath(); c.moveTo(ax,ay); c.lineTo(bx,by); c.stroke();
        c.lineCap='butt';
        continue;
      }

      if(m.hp<=0){
        c.strokeStyle='rgba(110,117,123,.45)'; c.lineWidth=3;
        c.setLineDash([4,6]);
        c.beginPath(); c.moveTo(ax,ay); c.lineTo(bx,by); c.stroke();
        c.setLineDash([]);
        continue;
      }
      const tx=m.tremor?(Math.random()-0.5)*m.tremor:0;
      const ty=m.tremor?(Math.random()-0.5)*m.tremor:0;
      const p=m.hp/m.hpMax;
      c.lineCap='round';
      c.strokeStyle='rgba(0,0,0,.45)'; c.lineWidth=m.esp*2+3;
      c.beginPath(); c.moveTo(ax+tx+2,ay+ty+2); c.lineTo(bx+tx+2,by+ty+2); c.stroke();
      /* o gradil de aço do jogo 3D (11/10/2026), não mais o amarelo */
      c.strokeStyle = p>0.6?'#aab2b6' : p>0.3?'#8e969b' : '#6d757b';
      c.lineWidth=m.esp*2;
      c.beginPath(); c.moveTo(ax+tx,ay+ty); c.lineTo(bx+tx,by+ty); c.stroke();
      c.lineCap='butt';
      // barrinha de vida do módulo
      c.strokeStyle='rgba(0,0,0,.5)'; c.lineWidth=3;
      c.beginPath(); c.moveTo(ax+px*10,ay+py*10); c.lineTo(bx+px*10,by+py*10); c.stroke();
      c.strokeStyle = p>0.5?'#5fa87d' : p>0.25?'#c8a03c' : '#b6432f';
      c.beginPath(); c.moveTo(ax+px*10,ay+py*10);
      c.lineTo(ax+(bx-ax)*p+px*10, ay+(by-ay)*p+py*10); c.stroke();
    }

    // ---- malha por cima, só quando pedida
    if(opc.mostrarMalha){
      c.fillStyle='rgba(90,200,255,.20)';
      for(let r=0;r<ROWS;r++)for(let cx=0;cx<COLS;cx++)
        if(malha[r*COLS+cx]) c.fillRect(cx*CEL,r*CEL,CEL,CEL);
      c.fillStyle='rgba(220,60,50,.22)';
      for(let r=0;r<ROWS;r++)for(let cx=0;cx<COLS;cx++)
        if(!malha[r*COLS+cx]) c.fillRect(cx*CEL,r*CEL,CEL,CEL);
    }
    if(opc.mostrarPostos){
      for(const p of D.pmPostos){
        c.fillStyle='rgba(63,125,90,.85)';
        c.beginPath(); c.arc(p.x,p.y,9,0,7); c.fill();
        c.strokeStyle='#0c0c0b'; c.lineWidth=1.5;
        c.beginPath(); c.arc(p.x,p.y,9,0,7); c.stroke();
      }
    }

    /* ---- por onde se some e por onde a tropa entra: invisíveis em
       jogo (quem corre não vê placa), desenhados só no editor, que é
       onde eles são marcados. */
    if(opc.editor){
      for(const f of fugas){
        const cor = f.mao ? '#e0b040' : 'rgba(224,176,64,.45)';
        c.strokeStyle=cor; c.lineWidth=2;
        c.setLineDash([4,4]);
        c.beginPath(); c.arc(f.x,f.y,f.raio||34,0,7); c.stroke();
        c.setLineDash([]);
        c.beginPath(); c.arc(f.x,f.y,5,0,7); c.fillStyle=cor; c.fill();
        if(f.mao) etiqueta(c,'FUGA',f.x,f.y-(f.raio||34)-8,'#e0b040');
      }
      if(D.tropaEm){
        const t=D.tropaEm;
        c.strokeStyle='#5fa87d'; c.lineWidth=2;
        c.beginPath(); c.arc(t.x,t.y,16,0,7); c.stroke();
        c.beginPath(); c.moveTo(t.x-9,t.y); c.lineTo(t.x+9,t.y);
        c.moveTo(t.x,t.y-9); c.lineTo(t.x,t.y+9); c.stroke();
        etiqueta(c,'TROPA',t.x,t.y-26,'#5fa87d');
      }
    }
  }

  /* =======================================================
     API
     ======================================================= */
  reconstruir();
  carregarImagem();

  return {
    get D(){return D;}, get W(){return W;}, get H(){return H;}, CEL, get COLS(){return COLS;}, get ROWS(){return ROWS;}, get malha(){return malha;}, usarCena,
    reconstruir, construirMalhaDosPoligonos,
    codificarMascara, decodificarMascara,
    caminhavel, cabe, celulaLivre, cabeCorpo, pontoLivreMaisProximo,
    get fugas(){return fugas;}, fugaMaisPerto,
    /* o editor mexe na lista de bocas sem repintar a malha: refazer a
       cena inteira ali jogaria fora o que o pincel acabou de pintar */
    recarregarFugas(){ fugas = fugasDaMao() || soNaBorda(acharFugas()); return fugas; },
    cenaDaEmboscada, mover, empurrar, livre, livrePara, raioMalha, atravessaGrade,
    criarCampo, modulosPerto, campoDaEntrada, campoDoPonto, alcancaveis, limparCampos, celulasDeGrades,
    celulasDeDiscos,
    montarGrades, barrarGrades,
    desenharFundo, desenharSobreposicoes,
    usarImagemLocal,
    get imagemOk(){return imagemOk;},
    pintar(x,y,raio,valor){
      const c0=Math.floor(x/CEL), r0=Math.floor(y/CEL);
      const n=Math.max(0,Math.round(raio/CEL));
      for(let dr=-n;dr<=n;dr++)for(let dc=-n;dc<=n;dc++){
        if(dc*dc+dr*dr>n*n+n) continue;
        const c=c0+dc, r=r0+dr;
        if(c<0||r<0||c>=COLS||r>=ROWS) continue;
        malha[r*COLS+c]=valor?1:0;
      }
      construirMalhaCorpo();
    }
  };
})();
