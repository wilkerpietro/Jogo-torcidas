
/* =========================================================
   COMBATE — discos, formações, moral, debandada
   Roda sobre a cena de arredores.js: toda locomoção passa
   pela malha de caminhabilidade, ninguém anda em cima de casa.
   ========================================================= */
window.TO = window.TO || {};
TO.diaJogo = TO.diaJogo || {};

/* ---------- parâmetros de calibragem ---------- */
/* Os números que ficaram depois de calibrar na bancada. Efetivo é o
   único que não é padrão de verdade: no jogo ele vem da escalação da
   semana e do tamanho do bonde rival, e o valor aqui só serve pra
   cena aberta solta. */
TO.diaJogo.P = {
  efetivo:34, efetivoRival:30,
  velocidade:60, dano:1.0,
  vidaGrade:420, forcaPM:18, debandada:30,
  atrasoCarga:7, tropaCarga:8, duracaoCarga:18, aguentaPM:10,
  cdPedra:2, cdBomba:2.5, alcancePedra:170, alcanceBomba:210,
  bombas:4, bombasRival:2, chancePaz:50,
  /* noite tranquila nos arredores: o relógio da cena anda 0,6 min por
     segundo, e o pessoal fica de conversa em volta do próprio ponto até
     faltar isto pra bola rolar.
     raioVadiagem era 200, feito pra trinta discos. Com o efetivo de
     verdade — 250 da Gaviões — duzentos pixels são um formigueiro: é o
     mesmo espaço pra oito vezes mais gente. */
  minutosAteJogo:150, entrarFaltando:[25,20], raioVadiagem:800
};

TO.diaJogo.combate = (function(){
  const OUTRO_LADO = {mandante:'visitante', visitante:'mandante'};
  const U = TO.util;
  /* SEM Math.hypot (medição de 17/09/2026): a versão nativa protege de
     overflow e custa dez vezes a raiz direta; aqui são milhares de
     chamadas por quadro. Três argumentos ainda caem no nativo. */
  const hyp = (x,y,z)=> z===undefined ? Math.sqrt(x*x+y*y) : Math.hypot(x,y,z);
  const A = TO.diaJogo.arredores;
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

  /* SÓ O QUADRADO (decisão do dono, 05/09/2026): das quatro formações a
     única que prestava era o bloco fechado atrás do líder. As outras
     saíram junto com as teclas 1–4, que agora são das armas. */
  const FORMACOES={
    investida:{nome:'Quadrado', tecla:null, desc:'bloco fechado atrás do líder'}
  };

  const inimigos=(a,b)=> a!==b;

  /* =======================================================
     O RUMO
     O disco não é uma bola: tem frente e costas. A frente é um
     cone de 140° em volta do rumo; fora dele não se acerta
     ninguém. O rumo acompanha o andar (quem anda olha pra onde
     vai) e, parado, gira pra quem se quer bater ou pra quem
     bateu por trás — devagar o bastante pra virar as costas
     ter custo.
     ======================================================= */
  const CONE_FRENTE = Math.cos(70*Math.PI/180);
  const GIRO = 6.5;            // rad/s parado, virando pra alguém
  const GIRO_ANDANDO = 11;     // rad/s acompanhando o próprio passo
  const rumoPara = (d,o)=>Math.atan2(o.x-d.x, o.y-d.y);
  function naFrente(d,o){
    const dx=o.x-d.x, dy=o.y-d.y, l=hyp(dx,dy)||1;
    return (Math.sin(d.rumo)*dx + Math.cos(d.rumo)*dy)/l >= CONE_FRENTE;
  }
  /* gira o rumo em direção a `alvo` no máximo `vel·dt`; true quando chegou */
  function girarRumo(d, alvo, dt, vel){
    let df=alvo-d.rumo;
    while(df>Math.PI) df-=Math.PI*2;
    while(df<-Math.PI) df+=Math.PI*2;
    const passo=vel*dt;
    if(Math.abs(df)<=passo){ d.rumo=alvo; return true; }
    d.rumo+=Math.sign(df)*passo;
    return false;
  }
  /* apanhou de `de`: de frente segura a virada; por trás, sem ninguém
     batendo na frente há um instante, vira pra quem bateu */
  function levouDe(J, d, de){
    if(naFrente(d, de)) d.frenteEm=J.t;
    else if(J.t - d.frenteEm > 0.4) d.viraPara = rumoPara(d, de);
  }

  /* =======================================================
     DISCO
     ======================================================= */
  class Disco{
    constructor(nome,lado,spawn,x,y,lider){
      this.nome=nome; this.lado=lado;
      this.spawn=spawn.id; this.entrada=spawn.entrada;
      this.escalao=spawn.rot;
      /* quem nasce de guarda está no lugar dele, não indo pra lugar
         nenhum: fica onde nasceu até a cena acordar (D.gatilho).
         `guarda` cai quando a casa acorda; `daCasa` não cai nunca — é
         quem tem pra onde voltar quando a briga acaba. */
      this.guarda=!!spawn.guarda;
      this.daCasa=!!spawn.guarda;
      this.x=x; this.y=y; this.vx=0; this.vy=0;
      this.r=lider?9:7; this.lider=!!lider;
      /* O LÍDER É 20/20 E SÓ (decisão do autor): topo da régua dos
         membros, mas a MESMA régua — nada de vida extra nem bônus
         escondido que o faça valer por três. */
      this.forca  = lider?20:5+U.inteiro(0,8);
      this.defesa = lider?20:4+U.inteiro(0,8);
      this.hpMax  = lider?90+20*7:150; this.hp=this.hpMax;
      this.moral=12;
      this.caido=false; this.preso=false; this.fugindo=false; this.entrou=false;
      this.entrando=false;  // recebeu ordem de ir pro portão do escalão
      this.correEm=null;    // debandou, mas ainda não virou as costas
      this.agarrado=0;      // segundos de mão em cima enquanto foge
      this.sumiu=false;     // debandou e saiu da cena por uma boca de rua
      this.comemorando=false;  // a briga acabou pro lado dele: parado, provocando
      this.vadiando=false;  // noite tranquila: fica de conversa até a hora
      this.sentado=false;   // na roda da reunião: não anda, não é empurrado
      this.atordoado=0; this.tremor=0; this.golpe=0; this.hostil=0;
      /* sinais só de desenho: a cena de perto e a de cima leem e animam,
         ninguém decide nada por eles. `apanhou` acende quando leva
         pancada; `arremesso` marca quem acabou de jogar (e o quê);
         `_alvo` é em quem se está batendo. */
      this.apanhou=0; this.arremesso=null; this._alvo=null;
      /* PRA ONDE ESTÁ VIRADO. Não é enfeite: só se bate em quem está no
         cone da frente. Quem está nas costas não leva dano deste disco —
         e este disco, se apanha pelas costas sem ninguém batendo na
         frente, vira pra quem bateu. `viraPara` é o rumo que ele está
         girando pra alcançar; `frenteEm` é a última vez que apanhou de
         frente, que é o que segura a virada. */
      this.rumo=0; this.viraPara=null; this.frenteEm=-9;
      /* LINHA DE FRENTE E RETAGUARDA (ver `conferirLinhas`). Nem todo
         mundo procura contato: quem tem mais briga nas costas vai pra
         frente, o resto fica atrás da linha e alguns dali tacam pedra
         e bomba (`arremessador`, com cadência própria em `cdBracoAte`).
         `fugaBomba` é a bomba no chão de que este disco está correndo. */
      this.linha='frente'; this.arremessador=false; this.cdBracoAte=0;
      /* o posto de cada um na retaguarda: a que distância do inimigo
         e quanto pro lado (ver `postoDaRetaguarda`) */
      this.recuo=130; this.desvio=0; this.recuoAte=0;
      this.fugaBomba=null; this.bombaVista=null; this.reageBombaEm=0;
      /* BATER E DEFENDER (decisão do dono, 05/09/2026). Dano não é mais
         contato contínuo: é golpe. `ataque` é o golpe em curso ({t, dur,
         alvo}), com o impacto aos 0,15 s; `cdBater` o instante em que
         pode bater de novo. A DEFESA SAIU (dono, 16/10/2026): golpe que
         chega entra; `defendendo` fica sempre em 0. `esquivou`,
         `inimigoPerto` e `provoca` são só de desenho. O líder bate no Q
         (mira sozinho e sempre entra) e agarra no F; todos os outros
         decidem sozinhos (`iaLuta`). */
      this.ataque=null; this.cdBater=0; this.defendendo=0; this.esquivou=0;
      /* DERRUBADO (pedido do dono, 06/09/2026): o chute que entra põe
         no chão por uns segundos — `derrubado` é o que falta pra
         levantar, `derrubadoDur` o total (o desenho lê os dois). Quem
         apanha no chão fica no chão (vira `caido`). `chutador` é a
         fatia dos golpes deste disco que sai de perna. */
      this.derrubado=0; this.derrubadoDur=0; this.quedas=0;
      /* NO CHÃO PRECISANDO DE SOCORRO (dono, 06/09/2026: "quem cai por
         chute morre logo"): apanhou deitado não morre — fica no chão
         sem levantar sozinho até um companheiro chegar e puxar
         (`socorrista`, 1,2 s parado em cima dele), ou até 2 s depois
         do último golpe que levou (régua do dono, 07/09/2026). No chão leva 1,2× e morre
         pelo HP como todo mundo. */
      this.noChao=false; this.sozinho=0; this.socorro=0; this.socorrista=null; this.socorrendo=null;
      this.noChaoQuieto=0;  // segundos no chão sem apanhar: o teto de espera por socorro
      /* OS COMANDOS (dono, 06/09/2026): contragolpe (soltar o E na hora
         do impacto), agarrar (segurar o inimigo pros outros baterem),
         cerco (inimigo dos dois lados) e chamar (o bonde inteiro pra
         cima). O que cada um sabe fazer vem do CARGO (`perfilDe`). */
      this.cargo=null;          // preenchido pela escalação; sem ficha, inferido da força
      this.soltouEm=-9;         // quando soltou a defesa (o contragolpe lê)
      this.contra=0;            // contragolpe: saiu com a defesa (16/10/2026)
      this.segurando=null; this.seguradoPor=null; this.seguraAte=0; this.cdAgarrar=0;
      this.cercado=false; this.chamado=0; this.chamou=-9;
      this.chutador = lider ? 0.30 : U.entre(0.06, 0.22);
      /* nem todo mundo bate em quem está no chão: esta é a chance de
         cada um ir em cima (o resto espera o cara levantar ou procura
         outro de pé) */
      this.pisoteia = U.entre(0.08, 0.40);
      this.folego=3+U.inteiro(0,3); this.golpesDados=0; this.inimigoPerto=999; this.provoca=null;
      this.membroId=null;   // costura com a gestão
    }
    get vivo(){return !this.caido && !this.preso && !this.entrou && !this.sumiu;}
  }

  class Policial{
    constructor(posto){
      this.postoX=posto.x; this.postoY=posto.y;
      this.x=posto.x; this.y=posto.y; this.vx=0; this.vy=0;
      this.r=9; this.hpMax=340; this.hp=this.hpMax;
      this.caido=false; this.giro=U.entre(0,7); this.cooldown=0; this.carga=false;
    }
    get vivo(){return !this.caido;}
  }

  const RAIO_BOMBA = 92;   // raio de dano da bomba, em px de cena
  class Projetil{
    constructor(x,y,ax,ay,tipo,lado){
      this.x=x; this.y=y; this.ox=x; this.oy=y; this.tipo=tipo; this.lado=lado;
      const dx=ax-x, dy=ay-y, d=hyp(dx,dy)||1;
      const v = tipo==='pedra'?430:300;
      this.vx=dx/d*v; this.vy=dy/d*v;
      this.t=0; this.dur=d/v; this.morto=false;
      /* A BOMBA NÃO ESTOURA AO CAIR. Cai, o pavio queima de 1 a 1,5 s
         e só então explode. `parada` é o instante em que caiu,
         `explodeEm` o do estouro — e nesse meio tempo quem está no raio
         tem chance de sair dele (ver `fugirDaBomba`). */
      this.parada=null; this.explodeEm=null;
      this.pavio = tipo==='bomba' ? 1 + U.rng()*0.5 : 0;
    }
    get noChao(){ return this.parada!==null && !this.morto; }
  }

  /* =======================================================
     ESTADO
     ======================================================= */
  /* BOMBA EM TODO CONFRONTO (régua do dono, 18/08/2026): o estoque
     inteiro da torcida está na mochila em qualquer cena — rua, praça,
     arredores, bar, sede, CT, bairro —, planejada ou não. A única
     exceção é a cena declarada sem armas (a reunião e a arquibancada só
     de assistir). A treta 5×5/7×7/10×10 saiu do jogo em 15/10/2026 e a
     briga de bairro que ficou no lugar dela tem pedra e bomba. */
  function bombasDaCena(cfg){
    if(cfg.semArmas) return 0;
    const base = cfg.bombas !== undefined ? cfg.bombas : P.bombas;
    const E = TO.estado && TO.estado.E;
    const estoque = (E && E.estoque && E.estoque.bombas) || 0;
    return Math.max(base || 0, estoque);
  }

  function criarEstado(cfg){
    cfg=cfg||{};
    /* campo de fluxo é geometria da cena que estava no ar. Trocar de
       cena sem limpar faz o bonde de 'mandante1' andar pro spawn da
       cena anterior, que na nova é dentro de um prédio. */
    for(const k in camposSpawn) delete camposSpawn[k];
    cacheFuga = {versao:-1, lista:null};
    const J={
      t:0, fase:'ativo',
      discos:[], policiais:[], projeteis:[], grades:A.montarGrades(),
      form:'investida',
      /* a postura do nosso bonde (dono, 16/10/2026): 'massacrar' (o de
         sempre), 'faixa' (uns vão atrás da faixa deles) ou 'proteger'
         (fecham em volta do nosso material e defendem mais que batem) */
      postura:'massacrar',
      /* o estoque da noite vem do planejamento da semana */
      /* cena combinada não tem projétil de lado nenhum: nem pedra, nem
         bomba, nem braço automático (decisão do dono, 17/08/2026) */
      semArmas: !!cfg.semArmas,
      bombas: bombasDaCena(cfg),
      bombasIniciais: bombasDaCena(cfg),
      /* do outro lado também tem quem junte pedra: sem isso a briga é
         um lado bombardeando e o outro correndo pra cima na mão */
      /* metade do que você levou, no mínimo uma — mas SÓ se você levou.
         O mínimo de uma valia até pra cena declarada sem bomba (treta é
         mano a mano), e uma bomba única no bonde pareado de 7 atordoava
         o lado inteiro por 1,1 s com o deles batendo por cima: medido,
         era ela que virava o 7×7 em 7×0 contra nós. Briga sem bomba
         nossa é briga sem bomba deles. */
      rivalInfo: cfg.rival || null,
      /* o estoque DELES agora existe (decisão do dono, 18/08/2026): a
         metade-do-nosso continua sendo o teto da cena, mas ninguém
         joga bomba que não comprou — se o perfil da torcida diz
         quantas ela tem no paiol, a cena não passa disso. Perfil sem
         estoque declarado (bancada, cena solta) segue a regra velha. */
      bombasRival: cfg.bombasRival!==undefined ? cfg.bombasRival
                 : (n => {
                     const meia = n>0 ? Math.max(1, Math.ceil(n/2)) : 0;
                     const perfil = cfg.perfilRival ||
                       (((cfg.bondes||[]).find(b=>!b.nossa))||{}).perfil;
                     const paiol = perfil ? perfil.bombas : null;
                     return paiol == null ? meia : Math.min(meia, paiol);
                   })(bombasDaCena(cfg)),
      /* ele não começa jogando: nos primeiros segundos o bonde ainda
         está em coluna no spawn, e uma bomba ali derruba doze de uma
         vez antes de o jogador ter chance de abrir a formação */
      cdRival:8,
      alerta: 12 + (cfg.intencao==='atacar' ? 8 : 0), rompido:false, reforco:0,
      cargaEm:null, cargaAte:0, tropaVeio:false,
      sobPressao:0, fracPM:0, avisouPM:false,
      recuando:false, recuoVisitante:false,
      /* quem sai pra atacar não tem noite tranquila (GDD §15.4) */
      /* Nos arredores a noite SEMPRE começa tranquila: ninguém desce do
         ônibus batendo, e quem veio disposto ainda vai levar um tempo
         pra ir atrás. Nas outras cenas o interruptor continua sendo da
         cena inteira, porque lá a briga já é o motivo de estar ali. */
      paz: cfg.paz!==undefined ? cfg.paz
         : !D.id ? true
         : cfg.intencao==='atacar' ? false : U.rng()*100 < P.chancePaz,
      intencao: cfg.intencao || 'paz', cdClima:0,
      /* ASSISTIR AO JOGO (pedido do dono, 10/10/2026): a arquibancada
         dentro da mensagem do dia de jogo. Cada torcida no seu setor,
         ninguém briga, a PM fica parada e a cena não acaba sozinha —
         quem a desmonta é o fim da partida ou a tensão que estoura (aí
         abre a cena de briga de verdade, em tela cheia). */
      assistir: !!cfg.assistir,
      config_perfilRival: cfg.perfilRival || null,
      /* fichas prontas pro lado deles (a zona deles na casa de piscina):
         cada grupo tira a sua fatia, na ordem, em vez de cada spawn
         receber o topo do plantel de novo */
      config_fichasRival: cfg.fichasRival || null, _fichasIdx:0,
      /* onde a briga cai: arredores do estádio, praça ou rua. Muda o
         tamanho do bonde rival e a pressa da PM (GDD §12). */
      local: cfg.local || 'arredores',
      efetivoRival: cfg.efetivoRival || P.efetivoRival,
      /* Quem de fato chegou na esplanada, vindo do mapa da cidade: cada
         bonde traz o efetivo que sobrou da caminhada e a cor da torcida.
         Sem isso a cena inventava 30 discos genéricos por lado. */
      bondes_: cfg.bondes || null,
      cdPedraAte:0, cdBombaAte:0,
      entraram:{}, presos:0,
      caidos:{mandante:0, visitante:0}, presosPor:{mandante:0, visitante:0},
      sumiram:{mandante:0, visitante:0},
      armas:{mandante:{pedra:0,bomba:0}, visitante:{pedra:0,bomba:0}},
      total:{mandante:0, visitante:0},
      debandou:{}, debandouPor:{}, entrando:false, entrarAte:0,
      log:[], aviso:null, avisoAte:0,
      versaoGrades:0,
      /* cena com gatilho começa dormindo: quem defende está dentro e
         ainda não sabe de nada. Sem gatilho, tudo acordado, como sempre. */
      acordou: !D.gatilho,
      /* nos arredores o humor não é da cena, é de cada bonde */
      bondes:{}
    };

    for(const g of J.grades){ g.hpMax=P.vidaGrade; g.hp=P.vidaGrade; }
    /* a reunião não tem PM (a praça tem posto; a roda não) */
    if(!cfg.reuniao) for(const p of D.pmPostos) J.policiais.push(new Policial(p));

    /* ---- povoa cada spawn ----
       Com escalação, cada disco É um membro: nome, força, defesa e moral
       vêm da ficha, e o id volta no fim pra virar Ferido ou Preso.
       Sem escalação (página solta da cena), gera gente fictícia. */
    /* o apelido do figurante segue o país da nossa torcida: numa treta
       em Buenos Aires o disco se chama Zurdo, não Pitbull */
    const nomes=U.embaralhar(bancoDeApelidos());

    /* Quem cria disco é o BONDE, não o portão. Um portão pode receber dois
       bondes num clássico, e cada um traz a sua cor e o seu efetivo: se a
       Gaviões veio com 250 do mapa da cidade, nascem 250. Sem bonde — a
       página solta da cena — cada portão gera pelo efetivo do parâmetro,
       que é como era antes. */
    const porLado = {mandante:[], visitante:[]};
    for(const b of (J.bondes_ || [])) (porLado[b.lado] || porLado.mandante).push(b);
    /* DE QUE LADO NÓS ESTAMOS, antes de existir disco pra perguntar:
       quem diz é o bonde marcado `nossa`. Atacando em viagem ele vem
       como visitante, e é isso que faz a escalação nascer nos spawns
       certos. Sem bonde nenhum — a página solta da cena —, mandante,
       que é como sempre foi. */
    const ladoCfg = ((J.bondes_ || []).find(b=>b.nossa) || {}).lado || 'mandante';
    J.ladoNosso = ladoCfg;
    /* o nosso primeiro na fila: é dele o portão do jogador. EXCETO na
       cena de setores (arquibancada, 19/08/2026): lá o spawn é o
       ESCALÃO — a fila já vem ordenada por tamanho e o líder continua
       no bonde `nossa`, onde quer que ele sente. */
    const iNosso = porLado[ladoCfg].findIndex(b=>b.nossa);
    if(iNosso > 0 && !cfg.setores)
      porLado[ladoCfg].unshift(porLado[ladoCfg].splice(iNosso, 1)[0]);

    const temEscalacao = !!(cfg.escalacao && cfg.escalacao.length);
    const grupos = [];
    for(const lado of ['mandante','visitante']){
      const spawns = D.spawns.filter(s=>s.lado === lado);
      if(!spawns.length) continue;
      const fila = porLado[lado];
      if(fila.length){
        /* portão do jogador na frente, pra casar com o nosso bonde */
        const ordem = spawns.slice().sort((a,b)=>(b.jogador?1:0)-(a.jogador?1:0));
        /* UM BONDE, DOIS PONTOS (cenas de emboscada, régua do dono
           20/08/2026): quem é atacado fica espalhado em volta do ônibus
           — a cena marca dois spawns pra isso. Sem espalhar, um bonde
           tomava um spawn só e o outro ficava vazio.
           MAS QUEM ATACA VEM EM UMA TURMA SÓ (correção do dono,
           22/08/2026): emboscada é bonde que desce junto, não dois
           grupos entrando por pontas opostas. Por isso o `espalharBonde`
           deixou de ser interruptor da cena inteira e passa a dizer QUAL
           LADO se espalha — nas duas emboscadas, só o lado emboscado. */
        const espalha = D.espalharBonde === true || D.espalharBonde === lado;
        if(espalha && fila.length === 1 && ordem.length > 1){
          const b = fila[0], k = ordem.length;
          const base = Math.floor(Math.max(k, Math.round(b.n)) / k);
          const sobra = Math.max(k, Math.round(b.n)) - base*k;
          ordem.forEach((s, i)=> grupos.push({s, bonde:b,
                                              qtd: base + (i < sobra ? 1 : 0)}));
        } else {
          /* a escolta da aliada na linha do dia (`colado`, 13/10/2026)
             chega junto com a gente: nasce no portão do nosso bonde,
             não num ponto à parte */
          let k = 0;
          fila.forEach(b=> grupos.push({s: b.colado ? ordem[0] : ordem[k++ % ordem.length], bonde:b,
                                        qtd:Math.max(1, Math.round(b.n))}));
        }
      } else {
        /* com escalação e sem bonde, quem diz o tamanho é a escalação */
        /* sem bonde vindo do mapa, o nosso lado é o que a cena marcou
           como do jogador — e não o mandante por decreto */
        const base = (lado === ladoCfg && temEscalacao) ? 0
          : Math.max(1, Math.round(
              (lado===ladoCfg?P.efetivo:J.efetivoRival)/contarSpawns(lado)));
        /* `efetivoPorSpawn` (a bancada, 11/10/2026): crava o efetivo de um
           spawn — "500 no 1º escalão visitante" pra testar o setor cheio */
        const fixo = cfg.efetivoPorSpawn || {};
        for(const s of spawns) grupos.push({s, bonde:null, qtd: fixo[s.id] != null ? fixo[s.id] : base});
      }
    }

    /* QUAL BONDE SENTA EM QUAL SETOR (dono, 09/09/2026): é por aqui que
       cada setor do estádio sabe de que torcida é a faixa dele */
    J.setores = {};
    for(const g of grupos) if(g.bonde) J.setores[g.s.id] = g.bonde;

    /* A escalação diz quem tem NOME — força, defesa, ficha e consequência
       depois da briga. Ela não diz quantos foram: o resto é povão, sem
       ficha, que é o que o povão é. Quando o bonde veio do mapa os
       escalados são todos NOSSOS; sem bonde, se espalham pelos portões de
       casa, como era antes. */
    const nossos = grupos.filter(g=>g.bonde ? g.bonde.nossa : g.s.lado === ladoCfg);
    const alvo = nossos.length ? nossos : grupos.filter(g=>g.s.lado === ladoCfg);
    /* O LÍDER VAI NO BONDE `nossa`, e não no spawn que o dado marcou
       como do jogador: `jogador:true` está cravado em `mandante1` no
       `cena_arredores.js`, e atacando em viagem o nosso bonde nasce do
       lado visitante. A bandeira do dado vira reserva, pra a página
       solta da cena, que não tem bonde nenhum. */
    const grupoLider = alvo.find(g=>g.bonde && g.bonde.nossa)
                    || alvo.find(g=>g.s.jogador) || alvo[0] || null;
    const fichas = new Map();
    if(temEscalacao && grupoLider){
      /* O LÍDER É O PRESIDENTE (pedido do dono, 22/09/2026): o boneco
         que o jogador controla é o membro batizado na abertura. Preso,
         ferido ou fora desta escalação (a zona da casa de piscina, o
         núcleo da filial), o controle passa ao mais forte que desceu —
         força e defesa, e o mais rodado no desempate. */
      const pres = (TO.estado && TO.estado.E) ? TO.estado.E.presidenteId : null;
      const fila=[...cfg.escalacao].sort((a,b)=>
        ((b.forca||0)+(b.defesa||0))-((a.forca||0)+(a.defesa||0)) || (b.xp||0)-(a.xp||0));
      const iP = pres != null ? fila.findIndex(m=>m.id === pres) : -1;
      const chefe = iP >= 0 ? fila.splice(iP, 1)[0] : fila.shift();
      fichas.set(grupoLider, [chefe]);
      let k=0;
      for(const m of fila){
        const g = alvo[k++ % alvo.length];
        if(!fichas.has(g)) fichas.set(g, []);
        fichas.get(g).push(m);
      }
    }

    /* o líder não depende da escalação: `grupoLider` sai do grupo do
       nosso portão, e a escalação só decide se ele tem NOME e ficha.
       Conferido com escalação vazia: líder existe e anda. */
    /* a grade de isolamento anda conforme o tamanho do visitante */
    if(D.id && /^estadio-/.test(D.id)) ajustarIsolamento(J, grupos);
    for(const g of grupos)
      nascerGrupo(J, g, fichas.get(g) || [], g === grupoLider, nomes);

    /* =======================================================
       O HUMOR DE CADA BONDE (só nos arredores)
       Ali não há dois lados numa briga marcada: há vários bondes
       chegando pro mesmo jogo, e cada um vem com a sua intenção. A
       noite SEMPRE começa tranquila — ninguém sai do ônibus batendo —,
       mas quem veio disposto vai procurar o rival em algum momento, e
       é a tensão entre as torcidas que diz quantos vieram assim.

       O seu bonde fica de fora do sorteio: ele te segue, é o que você
       manda, e não tem programação própria nenhuma.
       ======================================================= */
    if(fugaPelaEntrada()){
      const tensao = cfg.tensao!==undefined ? cfg.tensao : 20;
      /* Calmaria quase não gera hostil; Guerra gera quase todo mundo */
      const chance = Math.min(90, 3 + tensao*0.85);
      const ateJogo = P.minutosAteJogo/0.6;
      for(const s of D.spawns){
        /* DE QUEM É O BONDE: de quem nasceu nele. `jogador:true` está
           cravado em `mandante1` nos dados da cena, e jogando de visitante
           o nosso bonde nasce em `visitante1` (16/11/2026, o dono na
           bancada da chegada: "não ocorre hostilidade por parte do
           atacado"): o 1º escalão da casa ficava marcado como nosso —
           nunca vinha disposto e, atacado, não revidava nem corria — e o
           nosso de verdade entrava no sorteio de humor da IA. A marca do
           dado fica de reserva, pra cena sem ninguém nascido no ponto. */
        const nascidos = J.discos.filter(d=>d.spawn===s.id);
        const doJogador = nascidos.length ? nascidos.some(d=>d.doJogador) : !!s.jogador;
        const b = {id:s.id, rot:s.rot||s.id, lado:s.lado,
                   jogador:doJogador, humor:'paz', agirEm:Infinity};
        if(!doJogador && U.rng()*100 < chance){
          b.humor='atacar';
          /* e mesmo esse não sai atrás de ninguém no primeiro segundo:
             espera, mistura-se, e só depois vai. A noite começa igual
             pros dois casos — o que muda é como ela termina.

             A janela para em 55% do caminho: quem sai depois disso
             chega no ponto do rival quando o rival já entrou, e a
             hostilidade não vira nada. */
          b.agirEm = U.entre(0.20, 0.55) * ateJogo;
          const inimigos = D.spawns.filter(o=>o.lado!==s.lado);
          if(inimigos.length) b.alvo = U.escolher(inimigos).id;
        }
        J.bondes[s.id]=b;
      }
    }

    /* =======================================================
       NOITE TRANQUILA NOS ARREDORES
       Sem briga, ninguém marcha pro portão no primeiro segundo: fica
       de conversa em volta de onde chegou e entra na hora de entrar.
       E não entram todos juntos — cada escalão tem o seu momento
       dentro da janela, e dentro do escalão cada um sai com alguns
       segundos de diferença. Torcida inteira partindo no mesmo quadro
       é a coisa mais artificial que essa cena pode fazer.
       ======================================================= */
    if(fugaPelaEntrada()){
      const grupos=D.spawns.map(s=>s.id);
      const [cedo, tarde]=P.entrarFaltando;
      /* a janela é fechada: o primeiro escalão sai faltando 25 min e o
         último tem de estar dentro faltando 20, contando o sorteio de
         cada um. Por isso o passo entre grupos para 1,5 min antes do
         fim da janela — é esse 1,5 que o sorteio individual gasta. */
      const FOLGA=1.5;
      for(const d of J.discos){
        if(d.lider) continue;      // o líder é do jogador, ele decide
        const g=Math.max(0, grupos.indexOf(d.spawn));
        const passo=grupos.length>1 ? (cedo-tarde-FOLGA)/(grupos.length-1) : 0;
        /* relógio curto (a bancada baixa isto pra dar pra ver a cena
           sem esperar a noite) não pode pedir que entrem antes de a
           cena começar: a janela encolhe junto */
        const faltando=Math.min(cedo - g*passo, P.minutosAteJogo*0.7);
        d.vadiando=true;
        d.entraEm=(P.minutosAteJogo - faltando)/0.6 + U.entre(0, FOLGA/0.6);
      }
    }

    /* PEDRA NOSSA É SEMPRE MANUAL (decisão do dono, 17/08/2026): o
       braço automático existe SÓ do lado da IA — o nosso arremesso é
       decisão do jogador, nas teclas Q e E. E em cena sem armas
       (treta marcada) ninguém taca nada. */
    J.bracos = {};
    if(!J.semArmas){
      const ladoIA = (J.ladoNosso||'mandante')==='mandante'
                   ? 'visitante' : 'mandante';
      const doLado=J.discos.filter(d=>d.lado===ladoIA);
      if(doLado.length){
        /* o braço principal sai da retaguarda: quem está no contato usa a mão */
        const atras=doLado.filter(d=>d.linha==='retaguarda');
        const braco=(atras.length?atras:doLado).reduce((a,b)=> b.forca>a.forca ? b : a);
        braco.arremessador=true;
        J.bracos[ladoIA]=braco;
      }
    }
    J.bracoRival = J.bracos[(J.ladoNosso||'mandante')==='mandante'
                            ? 'visitante' : 'mandante'] || null;
    conferirPortoes(J);
    J.faixas = montarFaixas(J, cfg);
    /* `J.faixa` continua apontando pra faixa de quem defende (a
       primeira): é o nome que a ponte e os testes conhecem */
    J.faixa = J.faixas[0] || null;
    /* A REUNIÃO É SÓ NOSSA (22/09/2026): na praça a cena tem portão do
       outro lado e nasceria rival; na roda não há rival nem PM */
    if(cfg.reuniao){
      J.discos = J.discos.filter(d=>d.doJogador);
      J.total = {mandante:J.discos.filter(d=>d.lado==='mandante').length,
                 visitante:J.discos.filter(d=>d.lado==='visitante').length};
    }
    /* SÓ A REUNIÃO SENTA (correção do dono, 30/09/2026): a praça ganhou
       as cadeiras da reunião da torcida sem sede, e toda briga nela — o
       ataque à concentração, a treta da praça — sentava o nosso bonde
       em C e tirava da cena quem não coube. As cadeiras são da cena; a
       roda é da reunião. */
    if(cfg.reuniao && D.cadeiras && D.cadeiras.length) sentarNaRoda(J);
    return J;
  }

  /* =======================================================
     AS CADEIRAS DA REUNIÃO (pedido do dono, 22/09/2026)
     Cena sem briga: a diretoria sentada nas cadeiras — em C quadrado,
     com a abertura pra direita (correção do dono, 22/09/2026) — e o
     presidente — o líder, o boneco do jogador — em pé sozinho do lado
     direito, virado pra eles. A forma é da CENA: cada cadeira de
     `D.cadeiras` tem posição e rumo (pra onde o sentado olha), na
     ordem em que se senta; `D.presidente` é o lugar dele. Quem não
     coube nas cadeiras sai da cena: reunião é da diretoria, não do
     bonde inteiro.
     ======================================================= */
  function sentarNaRoda(J){
    const nossos = J.discos.filter(d=>d.doJogador && d.vivo);
    const lider = nossos.find(d=>d.lider) || null;
    const resto = nossos.filter(d=>d!==lider);
    const cad = D.cadeiras.slice();
    /* a mesma cadeira pro mesmo membro toda reunião: pela ficha */
    resto.sort((a,b)=>(a.membroId||0)-(b.membroId||0));
    const ficam = resto.slice(0, cad.length), saem = resto.slice(cad.length);
    ficam.forEach((d, i)=>{
      const c = cad[i];
      d.x = c.x; d.y = c.y; d.vx = d.vy = 0;
      d.rumo = c.rumo != null ? c.rumo : Math.atan2(A.W/2 - c.x, A.H/2 - c.y);
      d.sentado = true; d.guarda = false; d.vadiando = false;
    });
    for(const d of saem){ d.vivo = false; d.sumiu = true; }
    J.discos = J.discos.filter(d=>!saem.includes(d));
    if(lider && D.presidente){
      lider.x = D.presidente.x; lider.y = D.presidente.y; lider.vx = lider.vy = 0;
      lider.rumo = D.presidente.rumo != null ? D.presidente.rumo
                 : Math.atan2(A.W/2 - lider.x, A.H/2 - lider.y);
    }
    J.reuniao = true;
    /* quem está com a palavra (o balão aberto): quem monta a cena põe
       o disco aqui e o boneco gesticula; os outros viram a cabeça */
    J.falante = null;
    return ficam.length;
  }

  /* PORTÃO SELADO É BUG DE ARTE, E BUG DE ARTE TEM DE APARECER.
     A cena pode ser repintada, a máscara pode ganhar um prédio e uma
     grade de fila pode crescer dois módulos — qualquer uma dessas
     coisas fecha um funil e deixa um escalão sem caminho até o portão
     dele. Foi o que aconteceu com a `fila_m1`, e o sintoma foi um botão
     cinza que ninguém sabia explicar. Então, ao montar a cena, cada
     spawn pergunta se chega no portão que lhe deram; quem não chega vai
     pro log da cena e pro console, com nome e sobrenome. Custa quatro
     BFS de 24 mil células, uma vez por cena — e os campos ficam no
     cache, que o combate ia construir de qualquer jeito. */
  /* MENOS NA ARQUIBANCADA, ONDE NINGUÉM VAI PRO PORTÃO.
     Lá o túnel é objetivo do LÍDER, não rota de todo mundo: quem
     debanda some pelas bocas da máscara e quem está de pé marcha pro
     setor rival. Divisória entre setores da casa é coisa que existe em
     estádio, e o 3º escalão não chegar ao túnel do 1º não é bug de
     arte — só o setor do jogador precisa da rota. */
  function conferirPortoes(J){
    const selados=[];
    const soDoJogador = !fugaPelaEntrada();
    for(const s of D.spawns){
      if(soDoJogador && !s.jogador) continue;
      const e=D.entradas.find(x=>x.id===s.entrada);
      if(!e){ selados.push({spawn:s.id, portao:s.entrada||'(nenhum)',
                            motivo:'portão não existe na cena'}); continue; }
      const campo=A.campoDaEntrada(e.id, J.grades, J.versaoGrades);
      if(campo.passo(s.x, s.y).semRota)
        selados.push({spawn:s.id, portao:e.id, motivo:'sem rota'});
    }
    for(const p of selados){
      const msg=`cena '${D.id||'arredores'}': ${p.spawn} não tem rota até `+
                `${p.portao} (${p.motivo})`;
      console.warn('[cena] PORTÃO SELADO —', msg);
      logar(J, 'PORTÃO SELADO: '+msg, 'r');
    }
    J.portoesSelados=selados;
    return selados;
  }
  function contarSpawns(lado){
    return D.spawns.filter(s=>s.lado===lado).length||1;
  }

  /* =======================================================
     NASCER UM GRUPO NA CENA

     Um bonde vira discos aqui. Fica separado de `montar` porque a
     esplanada não é uma foto: quem ainda estava na rua quando a briga
     começou chega no meio dela, e chega por este mesmo caminho.
     ======================================================= */
  /* A FICHA GERADA DO RIVAL (decisão do autor): o disco deles replica
     os dados dos membros da torcida dele — a mesma distribuição de
     cargos da fonte e o mesmo bônus de poder que geram os NOSSOS
     membros em povoarInicial. Força dá dano, defesa segura dano, dos
     dois lados pela mesma régua. */
  const ESCADA_CARGO = ['diretoria', 'frente', 'componente', 'novato'];
  function fichasDoPerfil(perfil, qtd){
    const p = perfil || {};
    const CARGOS = TO.membros.CARGOS;
    /* O PLANTEL INTEIRO PRIMEIRO, os melhores depois. O nosso lado leva
       os N mais rodados da torcida; sortear o lado deles da
       distribuição crua punha a nossa elite contra novato — medido,
       5×5 terminava 5×0 sempre. Quem marca treta também leva os
       melhores que tem: gera o plantel do tamanho da torcida deles e
       corta o topo, que é a MESMA seleção que fazemos. */
    const tamanho = Math.max(qtd, Math.min(p.membros || 60, 250));
    /* O QUADRO VIVO DELAS manda (régua do dono, 20/08/2026): quem
       treinou e promovou chega na cena com a ficha que ganhou, e não
       com a pirâmide congelada da fonte. Perfil sem quadro (bancada,
       cena solta, tela de seleção) segue a conta antiga. */
    const q = p.quadro;
    const plano = q ? ESCADA_CARGO
        .map(c => [c, Math.round((q.cargos[c] || 0) * tamanho /
                                 Math.max(1, q.total))])
        .filter(([,n]) => n > 0)
      : TO.membros.planoDeCargos(tamanho, p.cargos);
    /* SEM BÔNUS DE PODER (decisão do dono, 18/08/2026): a ficha do
       rival sai só do cargo, a mesma régua da média do ranking. */
    /* professor de MMA delas (decisão do dono, 18/08/2026): torcida
       que paga o professor tem gente mais treinada — +1 por cabeça,
       o espelho do treino em dobro do jogador */
    const mma = p.mma ? 1 : 0;
    /* a moral deles vem da moral viva da torcida no mundo (a mesma
       régua do nosso povoarInicial: indicador ±3), não de um 12 fixo */
    const moralBase = Math.round(p.moral !== undefined ? p.moral : 12);
    /* a ficha de entrada é a régua de TO.membros.FICHA_NOVA (novato
       de 3 a 8, régua do dono de 06/10/2026), + o professor */
    const nova = cargo => TO.membros.fichaNova(cargo) + mma;
    const fora = [];
    for(const [cargo, n] of plano){
      const teto = (CARGOS[cargo] || CARGOS.novato).teto;
      /* com quadro vivo, a ficha nasce em volta da média TREINADA do
         cargo; o professor já está dentro dela, pelo treino em dobro */
      const media = q && q.forca[cargo] != null ? q.forca[cargo] : null;
      const tira = () => media != null
        ? U.limitar(Math.round(media + U.entre(-1.5, 1.5)), 1, teto)
        : Math.min(teto, nova(cargo));
      for(let i=0;i<n && fora.length<tamanho;i++)
        fora.push({cargo, forca: tira(), defesa: tira(),
          moral:  U.limitar(moralBase + U.inteiro(-3,3), 1, 20)});
    }
    while(fora.length < tamanho)
      fora.push({cargo:'novato', forca:Math.min(CARGOS.novato.teto, nova('novato')),
                 defesa:Math.min(CARGOS.novato.teto, nova('novato')), moral:moralBase});
    return fora.sort((a,b)=>(b.forca+b.defesa)-(a.forca+a.defesa))
               .slice(0, qtd);
  }

  /* A ZONA DELES (régua do dono, 22/09/2026): o plantel inteiro da
     torcida é gerado, repartido nas quatro zonas — a fila ordenada por
     força, um pra cada zona, na roda — e a zona pedida leva os seus
     mais fortes, até `qtd`. É a mesma régua da nossa zona
     (`acoes.bondeDaZona`): os mais fortes DAQUELA zona, não da torcida. */
  function fichasDaZona(perfil, zonaIdx, qtd){
    const p = perfil || {};
    const tamanho = Math.max(qtd, Math.min(p.membros || 60, 250));
    const todos = fichasDoPerfil(p, tamanho);
    const nZ = 4, z = ((zonaIdx|0) % nZ + nZ) % nZ;
    const daZona = todos.filter((f, i) => i % nZ === z);
    return (daZona.length ? daZona : todos).slice(0, qtd);
  }

  function bancoDeApelidos(){
    const N = TO.dados.nomes;
    if(!N) return ['TROVÃO'];
    const B = (TO.membros && TO.membros.bancoDe)
      ? TO.membros.bancoDe(TO.estado && TO.estado.E) : N;
    return (B && B.apelidos) || N.apelidos || ['TROVÃO'];
  }

  /* =======================================================
     A GRADE DE ISOLAMENTO ANDA (dono, 11/10/2026: "é possível a grade
     se ajustar de acordo com o tamanho do visitante? Isso resolveria o
     problema"). Como no estádio de verdade, o isolamento é móvel: antes
     de alguém nascer, conta-se quantos lugares (passo de 18 px) o setor
     visitante tem, fechado pelas grades. Se não cabe o visitante (com 5%
     de folga), a grade da divisa vai sendo empurrada pra fora do setor, 18
     px por vez, uma de cada vez, e a cada passo ela se estica de ponta a
     ponta do chão naquela linha (no estádio a divisória atravessa o lance
     de degraus inteiro; sem isso ela vazava pela ponta). Uma grade só anda
     se o setor ganha lugar e se não engole o ponto de nascimento de outro
     bonde; para quando coube ou quando nenhuma anda mais.
     ======================================================= */
  function ajustarIsolamento(J, grupos){
    if(!J.grades || !J.grades.length || !A.atravessaGrade) return;
    const vis = grupos.filter(g => g.s.lado === 'visitante');
    const nVis = vis.reduce((a, g) => a + Math.max(0, g.qtd || 0), 0);
    if(nVis < 40) return;
    const need = Math.ceil(nVis * 1.05), PASSO = 18;
    const fontes = [...new Set(vis.map(g => g.s))];
    const outros = D.spawns.filter(sp => sp.lado !== 'visitante');
    const k = q => `${Math.round(q.x/PASSO)}|${Math.round(q.y/PASSO)}`;
    /* a enchente do setor: quantos lugares e se encosta noutro spawn */
    const encher = (limite) => {
      const vistos = new Set(), fila = [], pts = [];
      for(const sp of fontes){
        const o = A.caminhavel(sp.x, sp.y) ? {x:sp.x, y:sp.y} : A.pontoLivreMaisProximo(sp.x, sp.y, 7);
        if(!vistos.has(k(o))){ vistos.add(k(o)); fila.push(o); }
      }
      let invade = false;
      while(fila.length && pts.length < limite){
        const q = fila.shift(); pts.push(q);
        /* folga do bonde dos outros: o setor não encosta no spawn deles */
        for(const sp of outros) if(Math.hypot(sp.x - q.x, sp.y - q.y) < 110) invade = true;
        for(const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
          const r = {x:q.x + dx*PASSO, y:q.y + dy*PASSO}, kr = k(r);
          if(vistos.has(kr)) continue; vistos.add(kr);
          if(r.x < 4 || r.y < 4 || r.x > A.W-4 || r.y > A.H-4) continue;
          if(!A.caminhavel(r.x, r.y)) continue;
          if(A.atravessaGrade(q.x, q.y, r.x, r.y, J.grades)) continue;
          fila.push(r);
        }
      }
      return {cap: pts.length, pts, invade};
    };
    let atual = encher(need);
    if(atual.cap >= need) return;
    const ids = [...new Set(J.grades.filter(m => m.tipo !== 'fila').map(m => m.grade))];
    const modsDe = id => J.grades.filter(m => m.grade === id);
    /* o comprimento de cada grade como veio da cena: a que, andando,
       fica bem mais comprida saiu do lance dela (passou da quina) */
    const compOrig = {};
    for(const id of ids) compOrig[id] = modsDe(id).reduce((a, m) => a + m.meia * 2, 0);
    /* a grade inteira numa linha nova: o centro, a direção, esticada de
       ponta a ponta do chão ao longo dela (até 260 px pra cada lado) */
    const refazer = (id, cx, cy, ux, uy, base) => {
      const ate = sentido => {
        let ult = 0;
        for(let t = 6; t <= 260; t += 6){
          if(A.caminhavel(cx + ux*t*sentido, cy + uy*t*sentido)) ult = t;
          else if(t - ult > 18) break;
        }
        return ult + 8;
      };
      const t0 = -ate(-1), t1 = ate(1), comp = t1 - t0, n = Math.max(1, Math.round(comp / 22)), meia = comp / n / 2;
      const novos = [];
      for(let i = 0; i < n; i++){
        const t = t0 + comp * (i + 0.5) / n;
        novos.push(Object.assign({}, base, {x:cx + ux*t, y:cy + uy*t, ux, uy, meia, movida:true}));
      }
      return novos;
    };
    for(let volta = 0; volta < 60 && atual.cap < need; volta++){
      let andou = false;
      for(const id of ids){
        const ms = modsDe(id);
        if(!ms.length) continue;
        const cx = ms.reduce((a, m) => a + m.x, 0) / ms.length, cy = ms.reduce((a, m) => a + m.y, 0) / ms.length;
        const ux = ms[0].ux, uy = ms[0].uy;
        /* só a grade que faz divisa com o setor: algum lugar dele encostado nela */
        const perto = atual.pts.some(p => {
          const ao = Math.abs((p.x-cx)*ux + (p.y-cy)*uy), at = Math.abs((p.x-cx)*(-uy) + (p.y-cy)*ux);
          return at < PASSO*1.6 && ao < ms.length * ms[0].meia + PASSO;
        });
        if(!perto) continue;
        /* pra fora do setor: o lado oposto ao miolo dos lugares dele */
        const mx = atual.pts.reduce((a, p) => a + p.x, 0) / atual.pts.length;
        const my = atual.pts.reduce((a, p) => a + p.y, 0) / atual.pts.length;
        let nx = -uy, ny = ux;
        if((cx - mx)*nx + (cy - my)*ny < 0){ nx = -nx; ny = -ny; }
        /* a grade paralela logo à frente (a divisória e o gradil do lado,
           a 40 px uma da outra no estádio de 10 mil) anda junto: sem isso
           uma travava a outra e o setor parava no meio */
        const bloco = [id];
        for(const id2 of ids){
          if(id2 === id) continue;
          const m2 = modsDe(id2);
          if(!m2.length || Math.abs(m2[0].ux*ux + m2[0].uy*uy) < 0.9) continue;
          const c2x = m2.reduce((a, m) => a + m.x, 0) / m2.length, c2y = m2.reduce((a, m) => a + m.y, 0) / m2.length;
          const frente = (c2x - cx)*nx + (c2y - cy)*ny, lado = Math.abs((c2x - cx)*ux + (c2y - cy)*uy);
          if(frente > 0 && frente <= PASSO*3 && lado < ms.length * ms[0].meia * 2) bloco.push(id2);
        }
        let novos = [];
        for(const b of bloco){
          const mb = modsDe(b);
          const bx = mb.reduce((a, m) => a + m.x, 0) / mb.length, by = mb.reduce((a, m) => a + m.y, 0) / mb.length;
          novos = novos.concat(refazer(b, bx + nx*PASSO, by + ny*PASSO, mb[0].ux, mb[0].uy, mb[0]));
        }
        const longa = bloco.some(b => novos.filter(m => m.grade === b).reduce((a, m) => a + m.meia * 2, 0) > compOrig[b] * 1.8);
        if(longa) continue;
        const antes = J.grades;
        J.grades = J.grades.filter(m => !bloco.includes(m.grade)).concat(novos);
        const r = encher(need);
        if(r.invade || r.cap <= atual.cap){ J.grades = antes; continue; }
        atual = r; andou = true;
        if(atual.cap >= need) break;
      }
      if(!andou) break;
    }
    J.isolamentoAjustado = atual.cap;
    J.versaoGrades = (J.versaoGrades || 0) + 1;
  }

  /* os lugares do bonde dentro do setor dele: enchente a partir do spawn
     no passo dado, só por chão andável, sem cruzar grade de pé e sem
     cair em lugar já tomado; o passo aperta até caber */
  function lugaresNoSetor(J, s, qtd, ocupados, chave){
    const origem = A.caminhavel(s.x, s.y) ? {x:s.x, y:s.y} : A.pontoLivreMaisProximo(s.x, s.y, 7);
    let melhor = null;
    for(const passo of [18, 16, 14, 12, 10]){
      const vistos = new Set(), fila = [origem], fora = [];
      const k = q => `${Math.round(q.x/passo)}|${Math.round(q.y/passo)}`;
      vistos.add(k(origem));
      while(fila.length && fora.length < qtd){
        /* sempre o mais perto do spawn primeiro: o bloco sai redondo */
        let bi = 0, bd = Infinity;
        for(let i=0;i<fila.length;i++){ const d = (fila[i].x-s.x)**2 + (fila[i].y-s.y)**2; if(d < bd){ bd = d; bi = i; } }
        const q = fila.splice(bi, 1)[0];
        if(!ocupados.has(chave(q))) fora.push(q);
        for(const [dx, dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
          const r = {x:q.x + dx*passo, y:q.y + dy*passo};
          const kr = k(r);
          if(vistos.has(kr)) continue;
          vistos.add(kr);
          if(r.x < 4 || r.y < 4 || r.x > A.W-4 || r.y > A.H-4) continue;
          if(!A.caminhavel(r.x, r.y)) continue;
          if(A.atravessaGrade(q.x, q.y, r.x, r.y, J.grades)) continue;
          /* a grade nem sempre fecha o setor de ponta a ponta (sobra vão
             no pé da escada, na mureta): sem esta régua a enchente
             contornava a ponta dela e enchia o setor vizinho. O lugar
             tem de "ver" o spawn sem cruzar grade nenhuma. */
          if(A.atravessaGrade(s.x, s.y, r.x, r.y, J.grades)) continue;
          fila.push(r);
        }
      }
      if(!melhor || fora.length > melhor.length) melhor = fora;
      if(fora.length >= qtd) break;
    }
    /* nem no passo de 10 coube: quem sobra divide os lugares do setor
       (empilha, mas não atravessa a grade) */
    if(melhor.length && melhor.length < qtd)
      for(let i = melhor.length, n = melhor.length; i < qtd; i++) melhor.push(melhor[i % n]);
    return melhor.length ? melhor : null;
  }
  function nascerGrupo(J, g, escalados, temLider, nomes){
    const s = g.s;
    const qtd = Math.max(g.qtd, escalados.length);
    if(qtd <= 0) return;
    /* só o nosso bonde tem ficha de verdade; o resto joga com a ficha
       gerada do perfil da própria torcida */
    const meuLado = g.bonde ? !!g.bonde.nossa : !!s.jogador;
    /* O ELENCO FIXO DA TORCIDA (pedido do dono, 27/08/2026): o
       figurante tem nome sorteado por hash da PRÓPRIA torcida — o
       mesmo bonde traz os mesmos nomes em todo save, no banco do país
       dele (a barra argentina se chama Zurdo e Adrián, não Pitbull).
       O contador por torcida evita nome repetido dentro da cena sem
       quebrar a fila fixa. */
    const donoDoNome = g.bonde || (!meuLado && J.rivalInfo) || null;
    const rotN = donoDoNome ? donoDoNome.nome
      : (meuLado && TO.estado && TO.estado.E ? TO.estado.E.torcida.nome : '');
    if(TO.membros && TO.membros.nomesDaTorcida){
      const idx = (J._nomeIdx = J._nomeIdx || {});
      const de = idx[rotN] || 0;
      nomes = TO.membros.nomesDaTorcida(rotN, de, qtd);
      idx[rotN] = de + qtd;
    } else nomes = nomes || U.embaralhar(bancoDeApelidos());
    const perfil = (g.bonde && g.bonde.perfil) || J.config_perfilRival || null;
    let geradas = null;
    if(!meuLado){
      const prontas = J.config_fichasRival;
      const fatia = prontas ? prontas.slice(J._fichasIdx, J._fichasIdx + qtd) : [];
      if(prontas) J._fichasIdx += qtd;
      geradas = fatia.length ? fatia : fichasDoPerfil(perfil, qtd);
    }
    /* só o nosso bonde obedece à formação; aliado que divide o portão não */
    const meu = g.bonde ? !!g.bonde.nossa : !!s.jogador;
    /* LADO A LADO, COMO NO QUADRADO (pedido do dono, 19/08/2026).
       A nuvem redonda sorteada espalhava o bonde como se cada um
       tivesse chegado por conta própria; torcida chega junta, em
       bloco. A grade é a mesma do botão 3: `cols` pela raiz do
       efetivo e passo de 18 px, que é o diâmetro do disco mais um
       fio — encostado, sem sobrepor. Fica centrada no ponto do spawn,
       e quem não couber (rua estreita, degrau da arquibancada) é
       reencostado pelo `pontoLivreMaisProximo`, como sempre foi. */
    const PASSO = 18;
    const cols = Math.max(1, Math.ceil(Math.sqrt(qtd)));
    const linhas = Math.ceil(qtd/cols);
    const x0 = s.x - (cols-1)*PASSO/2, y0 = s.y - (linhas-1)*PASSO/2;
    /* E QUANDO O BONDE NÃO CABE NA RUA?
       Uma rua não é uma esplanada: 800 px de raio não existem ali. Duas
       saídas eram possíveis — cortar o efetivo pro que cabe, ou deixar
       nascer todo mundo e quem não achou lugar se empilha na boca da
       rua, entrando conforme abre espaço. Ficou a segunda: é o que o
       `pontoLivreMaisProximo` já faz sozinho (procura em anéis a partir
       do sorteio e para no primeiro vão livre), é realista, e faz o
       corredor virar gargalo tático em vez de sumir com gente.

       Medido antes de fechar, com 400 discos — mais do que qualquer
       bonde que o jogo produz — nas cinco cenas:
         rua 96 FPS · rua-media 99 · rua-nobre 97 · praça 88 · arredores 117.
       Com 140 discos: 181 / 186 / 179 / 150 / 218. Nenhuma cena chega
       perto de 60, então não há motivo de desempenho pra cortar
       ninguém. */
    /* UM LUGAR POR CABEÇA. O reencosto no vão livre não sabe de quem
       já nasceu: quando a grade bate em parede — degrau de
       arquibancada, muro de beco — ele devolve o MESMO vão pra vários,
       e os discos nascem empilhados no mesmo pixel. O registro de
       ocupados desempata, procurando o vizinho livre em anéis da
       célula da malha. Vale pra cena inteira, porque dois bondes podem
       dividir o mesmo portão. */
    /* a reserva é do TAMANHO DO DISCO (18 px, o passo da grade), e não
       da célula de 8 da malha: reservando célula, dois discos cabiam
       em quadrados vizinhos e nasciam sobrepostos pela metade */
    const CEL = PASSO;
    const ocupados = (J._ocupadosNasc = J._ocupadosNasc || new Set());
    const chave = q => `${Math.round(q.x/CEL)}|${Math.round(q.y/CEL)}`;
    const vago = q => A.caminhavel(q.x, q.y) && !ocupados.has(chave(q));
    const nascidos=[];
    /* O BONDE CABE NO SETOR DELE (dono, 11/10/2026: "em jogos com muitos
       membros a torcida fica para além da grade de divisão — sempre tem
       que caber no seu espaço devido"). O quadrado centrado no spawn não
       sabe de grade: com 300, ele passava por cima da divisória e o
       reencosto no vão livre punha gente no setor vizinho. Em cena com
       grade, os lugares saem de uma enchente a partir do spawn que nunca
       atravessa grade de pé, na ordem da distância (o bloco continua
       junto); se o setor não comporta todo mundo no passo de 18, o passo
       aperta (16, 14, 12, 10) — torcida espremida, mas no lugar dela. */
    const lugares = (J.grades && J.grades.some(m => m.hp > 0) && A.atravessaGrade)
      ? lugaresNoSetor(J, s, qtd, ocupados, chave) : null;
    for(let i=0;i<qtd;i++){
      let p = lugares && lugares[i] ? lugares[i] : A.pontoLivreMaisProximo(x0 + (i%cols)*PASSO,
                                    y0 + Math.floor(i/cols)*PASSO, 7);
      if(!(lugares && lugares[i])){
      /* NINGUÉM NASCE EM CIMA DE CASA. Quando a rua está lotada na hora
         do nascimento, a busca em anéis falha e devolve o ponto do
         sorteio — que pode ser um telhado, e disco em telhado não anda,
         não briga e trava o fim da cena. O bonde que não coube se
         empilha na boca do próprio spawn, que é sempre rua. */
      if(!A.caminhavel(p.x, p.y)){
        const q = A.pontoLivreMaisProximo(s.x, s.y, 7);
        p = A.caminhavel(q.x, q.y) ? q : {x:s.x, y:s.y};
      }
      if(!vago(p)){
        busca: for(let anel=1; anel<=14; anel++)
          for(let dy=-anel; dy<=anel; dy++)
            for(let dx=-anel; dx<=anel; dx++){
              if(Math.max(Math.abs(dx), Math.abs(dy)) !== anel) continue;
              const q = {x:p.x + dx*CEL, y:p.y + dy*CEL};
              if(vago(q)){ p = q; break busca; }
            }
      }
      }
      ocupados.add(chave(p));
      const m = escalados[i];
      const lider = temLider && i===0;
      const d=new Disco(
        m ? m.apelido.toUpperCase()
          : String(nomes[i%nomes.length]||'ZÉ').toUpperCase(),
        s.lado, s, p.x, p.y, lider);
      /* DE QUEM É O DISCO (festas na arquibancada, 11/10/2026): o
         mosaico, o bandeirão e os trapos só vestem a NOSSA torcida, e
         no setor dividido com aliado é por aqui que se separa */
      d.nossaTorcida = meu;
      d.torcidaId = g.bonde ? g.bonde.id : null;
      if(m){
        d.membroId=m.id;
        d.forca=m.forca; d.defesa=m.defesa;
        /* A MORAL É DA TORCIDA (conserto de 11/10/2026): a de membro
           morreu em 24/08 e o campo da ficha ficou parado em 12 — o
           nosso bonde atendia o "chamar" sempre com 12, enquanto o
           rival usava a moral viva da torcida dele. Agora os dois
           lados saem da mesma régua: moral da torcida ±3. */
        const Em = TO.estado && TO.estado.E;
        d.moral = Em && Em.indicadores
          ? U.limitar(Math.round(Em.indicadores.moral) + U.inteiro(-3,3), 1, 20)
          : m.moral;
        /* defesa vira resistência: quem apanha melhor cai depois */
        d.hpMax = 90 + m.defesa*7;
        d.hp=d.hpMax;
        d.cargo=m.cargo;
      } else if(geradas){
        /* o disco rival com a ficha da torcida dele: mesma régua nossa */
        const v = geradas[i % geradas.length];
        d.forca=v.forca; d.defesa=v.defesa; d.moral=v.moral;
        d.hpMax = 90 + v.defesa*7;
        d.hp=d.hpMax;
        d.cargo=v.cargo;
      }
      /* o líder é sempre 20/20, pela mesma régua de hp de todo mundo */
      if(lider){
        d.forca=20; d.defesa=20;
        d.hpMax = 90 + 20*7; d.hp = d.hpMax;
      }
      /* TODAS as cores da torcida vão pro disco (pedido do dono,
         18/08/2026). O rival das cenas de ação não vem como bonde —
         os defensores se espalham pelos pontos da cena —, então a
         identidade dele chega por cfg.rival: sem isto o bar da
         Falange Coral descia com cor de time nenhum. */
      /* nasce olhando pro meio da cena, que é de onde o outro lado vem */
      d.rumo = Math.atan2(A.W/2 - p.x, A.H/2 - p.y);
      const dono = g.bonde || (!meu && J.rivalInfo) || null;
      d.cor  = dono ? dono.cor  : null;
      d.cor2 = dono ? dono.cor2 : null;
      d.cor3 = dono ? dono.cor3 : null;
      d.torcida = dono ? dono.nome : null;
      /* bonde `controlado` é o aliado escoltado (dono, 28/08/2026):
         cor e ficha dele, mas o comando é do jogador — os discos
         seguem a formação do nosso líder e obedecem R e F */
      d.doJogador = meu || !!(g.bonde && g.bonde.controlado);
      /* a escolta da aliada na linha do dia (13/10/2026): as baixas dela
         são contadas à parte, pra não sair do nosso bonde */
      d.junto = !!(g.bonde && g.bonde.controlado);
      J.discos.push(d);
      nascidos.push(d);
    }
    J.total[s.lado] += qtd;
    repartirLinhas(nascidos, meu);
  }

  /* =======================================================
     QUEM VAI PRA FRENTE
     Numa briga de torcida a maioria não procura contato de cara:
     fica atrás da linha de frente, e são normalmente os de menos
     experiência. A régua aqui é força+defesa com um pouco de sorte
     pra não cortar reto; os 40% de cima do bonde vão pro contato,
     o resto segura atrás (ver `postoDaRetaguarda`) e entra conforme
     a frente vai caindo (`conferirLinhas`). Bonde pequeno (até 5)
     vai todo mundo — não tem "atrás" com quatro pessoas.

     Dali de trás saem os arremessadores: os mais fortes da
     retaguarda, entre um e quatro. Só do lado da IA — a pedra e a
     bomba nossas são sempre manuais (decisão do dono, 17/08/2026). */
  const FRACAO_FRENTE = 0.4;
  function repartirLinhas(nascidos, meu){
    const ordem = nascidos.filter(d=>!d.lider);
    for(const d of ordem) d._sorte = U.rng()*5;
    ordem.sort((a,b)=>(b.forca+b.defesa+b._sorte)-(a.forca+a.defesa+a._sorte));
    const nFrente = nascidos.length<=5 ? ordem.length
                  : Math.max(2, Math.round(ordem.length*FRACAO_FRENTE));
    ordem.forEach((d,i)=>{ d.linha = i<nFrente ? 'frente' : 'retaguarda'; });
    const atras = ordem.filter(d=>d.linha==='retaguarda');
    if(!meu && atras.length){
      const n = Math.min(3, Math.max(1, Math.round(atras.length*0.25)));
      atras.sort((a,b)=>b.forca-a.forca).slice(0,n).forEach(d=>{ d.arremessador=true; });
    }
  }

  /* A frente vai caindo e a retaguarda entra no lugar: a linha de
     frente de cada lado tem de ter pelo menos 40% de quem está de pé
     (mínimo 3), e quem sobrou com cinco ou menos entra todo mundo.
     Sobe primeiro o mais forte, e o arremessador por último — ele
     rende mais tacando pedra. */
  function conferirLinhas(J){
    for(const lado of ['mandante','visitante']){
      const vivos=[];
      for(const d of J.discos)
        if(d.lado===lado && d.vivo && !d.fugindo && !d.entrando) vivos.push(d);
      if(!vivos.length) continue;
      const min = vivos.length<=5 ? vivos.length
                : Math.max(3, Math.ceil(vivos.length*FRACAO_FRENTE));
      let frente=0;
      for(const d of vivos) if(d.linha==='frente') frente++;
      if(frente>=min) continue;
      const fila = vivos.filter(d=>d.linha==='retaguarda')
        .sort((a,b)=>(b.forca+b.defesa-(b.arremessador?50:0))
                    -(a.forca+a.defesa-(a.arremessador?50:0)));
      for(const d of fila){ if(frente>=min) break; d.linha='frente'; frente++; }
    }
  }

  /* =======================================================
     REFORÇO: QUEM CHEGOU COM A BRIGA JÁ ROLANDO

     A esplanada não é uma foto. Se o jogador desceu com três dos seis
     bondes, os outros três continuam andando na rua e chegam no meio do
     tumulto. Quem é de torcida metida no confronto entra nele; quem não
     tem nada com aquilo atravessa e vai pro próprio portão — é o que o
     humor do bonde já sabe fazer, então aqui só se diz qual é.
     ======================================================= */
  function reforcar(J, bonde){
    if(!J || J.fase === 'acabando' || !bonde || !(bonde.n > 0)) return null;
    const lado = bonde.lado === 'visitante' ? 'visitante' : 'mandante';
    const spawns = D.spawns.filter(x=>x.lado === lado);
    if(!spawns.length) return null;
    /* o portão de quem chega atrasado é o do lado dele, o menos usado */
    const uso = {};
    for(const d of J.discos) if(d.spawn) uso[d.spawn] = (uso[d.spawn]||0)+1;
    const s = spawns.slice().sort((x,y)=>(uso[x.id]||0)-(uso[y.id]||0))[0];

    nascerGrupo(J, {s, bonde, qtd: Math.max(1, Math.round(bonde.n))}, [], false);

    /* O humor: entra na briga quem tem lado nela. Bonde do jogador é
       sempre do jogador; o resto, se a cena já não está em paz e ele é
       de um dos lados envolvidos, chega batendo. */
    J.bondes[s.id] = J.bondes[s.id] || {};
    const b = J.bondes[s.id];
    b.nome = bonde.nome; b.jogador = !!bonde.nossa;
    b.humor = (!J.paz && !bonde.nossa) ? 'atacar' : (b.humor || 'paz');
    b.agirEm = J.t;
    b.entraEm = b.entraEm || (J.t + 90);
    if(b.humor === 'atacar') J.paz = false;
    logar(J, _t('{nome} chegou na esplanada.', {nome:bonde.nome}), bonde.nossa ? 'v' : 'a');
    return s.id;
  }

  /* =======================================================
     PASSO
     ======================================================= */
  function passo(J,dt,teclas,podeControlar){
    /* 'comemorando' é o respiro entre a briga acabar e a tela de fim:
       ninguém mais se pega, e quem sobrou de pé fica onde está,
       provocando (ver `comemorar`) */
    if(J.fase!=='ativo' && J.fase!=='comemorando') return;
    J.t+=dt;
    J._quadro = (J._quadro||0) + 1;
    refazerGrade(J);      // uma vez por quadro, antes de qualquer busca
    if(J.fase==='comemorando'){
      moverDiscos(J,dt);
      separar(J);
      if(J.t >= J.comemorarAte) J.fase = 'acabando';
      return;
    }
    /* ASSISTINDO NINGUÉM ANDA (correção do dono, 10/10/2026: "as demais
       torcidas IA irão ficar paradas com os bonecos fazendo a animação de
       torcer. Atualmente elas fogem do estádio sem explicação"): sem a IA
       de luta, o movimento levava cada bonde pra saída do setor. Cada um
       fica onde nasceu — a festa e a torcida são só do corpo (bonecos3) */
    if(J.assistir){ for(const d of J.discos){ d.vx = 0; d.vy = 0; } return; }
    /* O CRONÔMETRO POR ETAPA (medição de 17/09/2026): com `J._perfil`
       ligado, cada etapa soma o seu tempo em `J._tempos` — é o que
       diz onde uma cena de 600 gasta o quadro. Desligado, custa um
       `if` por etapa. */
    const PF = J._perfil ? (J._tempos = J._tempos || {}) : null;
    let t0 = PF ? performance.now() : 0;
    const marca = PF ? nome => { const t = performance.now(); PF[nome] = (PF[nome]||0) + (t - t0); t0 = t; } : null;
    destravarEncalhados(J, dt);
    conferirGatilho(J);
    conferirBondes(J);
    conferirLinhas(J);
    if(PF) marca('conferir');
    moverLider(J,dt,teclas,podeControlar);
    moverDiscos(J,dt);
    if(PF) marca('moverDiscos');
    moverPoliciais(J,dt);
    passoPM(J,dt); passoMoral(J,dt);
    if(PF) marca('moverPoliciais');
    iaLuta(J,dt); if(PF) marca('iaLuta');
    socorrer(J,dt); conferirAgarroes(J); iaChamar(J);
    if(PF) marca('socorro+agarrao+chamar');
    atualizarFaixas(J,dt);
    if(J.postura==='faixa' && J.t - (J._tCaca||0) > 1.5){ J._tCaca = J.t; repartirCacadores(J); }
    if(PF) marca('faixas');
    contatos(J,dt);
    if(PF) marca('contatos');
    iaArremesso(J,dt);
    moverProjeteis(J,dt);
    medirClima(J,dt);
    passoCarga(J,dt);
    pressaoSobreMim(J,dt);
    iaRecuo(J);
    if(PF) marca('arremesso+clima+carga+pressao+recuo');
    separar(J);
    if(PF) marca('separar');
    checarDebandada(J);
    conferirEntrada(J);
    conferirFim(J);
    if(PF) marca('debandada+entrada+fim');
  }

  /* =======================================================
     NINGUÉM MORA EM CIMA DE CASA
     A rede de segurança do nascimento e do empurra-empurra: um
     disco vivo parado em célula que não é rua não anda, não
     briga e segura o fim da cena pra sempre. Uma vez por
     segundo a cena confere e devolve o encalhado pra rua — no
     vão livre mais próximo, ou na boca do próprio spawn.
     ======================================================= */
  function destravarEncalhados(J, dt){
    J.tDestravar = (J.tDestravar || 0) + dt;
    if(J.tDestravar < 1) return;
    J.tDestravar = 0;
    for(const d of J.discos){
      if(!d.vivo || A.caminhavel(d.x, d.y)) continue;
      const q = A.pontoLivreMaisProximo(d.x, d.y, d.r || 7);
      if(A.caminhavel(q.x, q.y)){ d.x = q.x; d.y = q.y; continue; }
      const s = D.spawns.find(x=>x.id===d.spawn) ||
                D.spawns.find(x=>x.lado===d.lado);
      if(s){ d.x = s.x; d.y = s.y; }
    }
  }

  /* =======================================================
     QUANDO A BRIGA ACABA SOZINHA
     Não é o relógio nem o botão: acabou quando um dos dois
     lados não tem mais ninguém em pé na cena — caiu, foi
     preso, entrou ou correu pra fora. Antes disso a tela de
     fim só vinha se o jogador andasse até a saída, o que
     deixava o vencedor sozinho no cenário sem nada pra fazer.
     ======================================================= */
  const dePe = (J,lado)=> J.discos.filter(d=>d.lado===lado && d.vivo).length;
  /* quem este disco escolta: o portador da faixa do lado dele, quando a
     cena tem abrigo (casa de piscina), a faixa está na mão, o lado dele
     está em menor número e não há inimigo a 110 px — com inimigo em
     cima, briga como sempre. O líder do jogador fica de fora: ele é
     quem manda. */
  /* =======================================================
     A POSTURA DO BONDE (pedido do dono, 16/10/2026)
     "definir o que os membros da minha torcida por si só devem fazer
     na briga": a tecla V troca, no meio da cena, entre
       · MASSACRAR — o de sempre: todo mundo vai em quem estiver perto;
       · TOMAR A FAIXA — até 5 (no máximo um terço do bonde) largam a
         briga do meio e vão atrás de quem segura a faixa ou a bandeira
         deles; no estádio, contornam pelos setores. A peça passa a ser
         nossa como sempre: derrubando quem a carrega;
       · PROTEGER O MATERIAL — o bonde fecha em volta da nossa faixa
         (ou do líder, sem peça na cena), não sai caçando, defende mais
         e bate menos. É a postura de quem está em minoria.
     ======================================================= */
  const POSTURAS = ['massacrar', 'faixa', 'proteger'];
  const NOME_POSTURA = {massacrar:'Massacrar', faixa:'Tomar a faixa', proteger:'Proteger o material'};
  const CACA_MAX = 5;
  const faixasDeles = J => {
    const meu = ladoDoJogador(J);
    return (J.faixas || []).filter(F => F.lado !== meu && F.estado !== 'tomada');
  };
  const podeCacar = d => d.doJogador && d.vivo && !d.lider && !d.comFaixa && !d.faixaIndo && !d.fugindo &&
    !d.caido && !d.preso && !d.sumiu && !d.entrando && !d.entrou && !d.sentado;
  /* completa a turma da faixa (quem caiu é trocado); fora da postura, desfaz */
  function repartirCacadores(J){
    const todos = J.discos.filter(d => d.cacaFaixa);
    if(J.postura !== 'faixa' || !faixasDeles(J).length){
      for(const d of todos) d.cacaFaixa = false;
      return 0;
    }
    for(const d of todos) if(!podeCacar(d)) d.cacaFaixa = false;
    const nossos = J.discos.filter(podeCacar);
    const n = Math.min(CACA_MAX, Math.max(1, Math.floor(nossos.length / 3)));
    let tem = nossos.filter(d => d.cacaFaixa).length;
    /* os mais inteiros vão: quem tem mais força e defesa somadas */
    const livres = nossos.filter(d => !d.cacaFaixa).sort((a, b) => (b.forca + b.defesa) - (a.forca + a.defesa));
    while(tem < n && livres.length){ livres.shift().cacaFaixa = true; tem++; }
    return tem;
  }
  function alternarPostura(J){
    if(!J) return null;
    const i = POSTURAS.indexOf(J.postura);
    J.postura = POSTURAS[(i + 1) % POSTURAS.length];
    const n = repartirCacadores(J);
    J._tCaca = J.t;
    const nome = _t(NOME_POSTURA[J.postura]);
    if(J.postura === 'faixa' && !n)
      aviso(J, _t('{postura}: não tem faixa deles aqui', {postura:nome}), '#e0b040');
    else if(J.postura === 'faixa')
      aviso(J, _t('{postura}: {n} vão atrás da faixa deles', {postura:nome, n}), '#e0b040');
    else aviso(J, nome, '#e0b040');
    logar(J, _t('Postura do bonde: {postura}.', {postura:nome}), 'p');
    return J.postura;
  }
  /* pra onde vai quem caça a faixa: quem a segura, quem a recolhe ou,
     ainda no muro, a própria peça — a mais perto dele */
  function alvoDaFaixa(J, d){
    let melhor = null, md = Infinity;
    for(const F of faixasDeles(J)){
      let quem = null;
      if(F.estado === 'na-mao' && F.portador && F.portador.vivo && !F.portador.sumiu) quem = F.portador;
      else if(F.estado === 'recolhendo'){
        const eq = (F.equipe || []).filter(x => x.vivo && !x.caido && !x.sumiu);
        if(eq.length) quem = eq.reduce((a, b) => U.dist2(d.x,d.y,a.x,a.y) <= U.dist2(d.x,d.y,b.x,b.y) ? a : b);
      }
      const x = quem ? quem.x : F.x, y = quem ? quem.y : F.y;
      const q = U.dist2(d.x, d.y, x, y);
      if(q < md){ md = q; melhor = {F, quem, x, y}; }
    }
    return melhor;
  }
  /* O ARRODEIO DO ESTÁDIO: o próximo ponto do anel, andando no sentido
     que não passa pelo bonde deles. O centro é o do gramado (o meio da
     foto); o raio, o da arquibancada entre quem caça e a faixa. Perto o
     bastante da faixa (menos de ~35°), vai direto. */
  const NORM = a => { a %= Math.PI*2; return a < 0 ? a + Math.PI*2 : a; };
  function arrodeio(J, d, cf){
    /* empacou no contorno (grade de setor, divisória do anel)? larga o
       contorno uns segundos e vai reto */
    if(d._semVolta && J.t < d._semVolta) return null;
    const alvoD = Math.hypot(d.x-cf.x, d.y-cf.y);
    if(!d._voltaMelhor || alvoD < d._voltaMelhor.v - 25) d._voltaMelhor = {v:alvoD, t:J.t};
    else if(J.t - d._voltaMelhor.t > 2.5){ d._semVolta = J.t + 6; d._voltaMelhor = null; d._volta = null; return null; }
    if(d._volta && J.t - d._volta.t < 1) return d._volta.p;
    const cx = A.W/2, cy = A.H/2;
    const th = Math.atan2(d.y-cy, d.x-cx), tt = Math.atan2(cf.y-cy, cf.x-cx);
    const eles = J.discos.filter(o => o.lado !== d.lado && o.vivo && !o.caido && !o.sumiu && !o.entrou);
    let p = null;
    const ccw = NORM(tt - th);
    if(Math.min(ccw, Math.PI*2 - ccw) > 0.6 && eles.length){
      const ex = eles.reduce((a,o)=>a+o.x,0)/eles.length, ey = eles.reduce((a,o)=>a+o.y,0)/eles.length;
      const te = Math.atan2(ey-cy, ex-cx);
      /* o bonde deles está no arco anti-horário? então vai pelo horário */
      const dir = NORM(te - th) < ccw ? -1 : 1;
      const resta = dir > 0 ? ccw : Math.PI*2 - ccw;
      const ang = th + dir*Math.min(0.85, resta);
      /* na mesma banda do anel em que ele já está: a divisória entre o
         anel de baixo e o de cima é parede */
      const r = Math.hypot(d.x-cx, d.y-cy);
      let x = cx + Math.cos(ang)*r, y = cy + Math.sin(ang)*r;
      if(!A.livrePara(x, y, A.raioMalha(d.r))){ const q = A.pontoLivreMaisProximo(x, y, d.r); x = q.x; y = q.y; }
      p = {x, y};
    }
    d._volta = {t:J.t, p};
    return p;
  }

  /* onde fica quem protege: em roda da nossa peça (na parede ou na mão
     de quem a carrega); sem peça na cena, null — e o bonde segue o líder */
  function pontoDeGuarda(J, d){
    const F = (J.faixas || []).find(F => F.lado === d.lado && F.estado !== 'tomada' && (F.nossa || F.estado === 'na-mao'));
    if(!F) return null;
    /* a roda é no lugar da peça, não em quem a carrega: o portador fica
       atrás do bonde, e seguir o portador fazia o bloco inteiro andar pra
       trás atrás dele, fugindo da briga sem bater (medido) */
    const c = F.base || F;
    const a = ((d._ord || 0) * 2.39996) % (Math.PI * 2), r = 46 + ((d._ord || 0) % 3) * 16;
    let x = c.x + Math.cos(a) * r, y = c.y + Math.sin(a) * r;
    if(!A.livrePara(x, y, A.raioMalha(d.r))){ const q = A.pontoLivreMaisProximo(x, y, d.r); x = q.x; y = q.y; }
    return {x, y};
  }

  function escoltaDaFaixa(J, d){
    if(!D.faixaAbrigo || d.comFaixa || d.fugindo || d.noChao || d.lider || d.entrou || d.sumiu) return null;
    const F = (J.faixas || []).find(F => F.lado === d.lado && F.estado === 'na-mao' &&
                                     F.portador && F.portador.vivo && !F.portador.sumiu);
    if(!F) return null;
    if(dePe(J, d.lado) >= dePe(J, OUTRO_LADO[d.lado])) return null;
    if(inimigoAlcancavel(J, d, 110)) return null;
    return F.portador;
  }

  /* =======================================================
     QUEM ESTÁ DISPOSTO A BATER
     O seu bonde sempre está: ele te segue e briga onde você
     brigar. Os outros dependem do humor do próprio bonde e da
     hora dele. Cena que não tem bondes (praça, rua, bar) cai no
     interruptor de sempre, que lá continua sendo da cena inteira.
     ======================================================= */
  function agressivo(J, d){
    /* quem recebeu ordem de entrar não revida: largar o pau e ir pro
       portão é uma decisão, e decisão que o disco desobedece no quadro
       seguinte não é decisão nenhuma */
    if(d.entrando) return false;
    if(d.doJogador) return true;
    const b=J.bondes[d.spawn];
    if(!b) return !J.paz;
    return b.humor==='atacar' && J.t>=b.agirEm;
  }

  /* Levou pancada: o bonde decide na hora se revida ou se corre pro
     portão. Quem não foi tocado não muda de vida — é o vizinho vendo
     briga do outro lado da esplanada e continuando na fila. */
  function atacado(J, d){
    const b=J.bondes[d.spawn];
    if(!b || b.jogador || b.humor!=='paz') return;
    const meus=J.discos.filter(x=>x.spawn===b.id && x.vivo);
    if(!meus.length) return;
    let emCima=0;
    for(const x of J.discos){
      if(!x.vivo || !inimigos(x.lado,b.lado)) continue;
      if(meus.some(m=>U.dist(m.x,m.y,x.x,x.y)<220)) emCima++;
    }
    /* moral saiu da briga (decisão do dono): a decisão de revidar é
       aritmética de cabeça contada, igual pros dois lados */
    const reage = meus.length >= emCima*0.75;
    b.humor = reage ? 'atacar' : 'fugir';
    b.agirEm = J.t;
    /* correr aqui é entrar: o portão é a saída de quem não quer briga */
    if(!reage) for(const m of meus) m.entraEm = J.t;
    logar(J, reage ? _t('{bonde}: veio pra cima.', {bonde:_t(b.rot)})
                   : _t('{bonde}: correu pro portão.', {bonde:_t(b.rot)}),
          b.lado===ladoDoJogador(J)?'r':'a');
  }

  /* O clima da cena passa a ser a soma dos humores, e não um
     interruptor: basta um bonde partir pra cima pra noite deixar de
     ser tranquila, e os outros continuam na programação deles. */
  function conferirBondes(J){
    const ids=Object.keys(J.bondes);
    if(!ids.length) return;
    const brigando=ids.some(k=>{
      const b=J.bondes[k];
      return b.humor==='atacar' && !b.jogador && J.t>=b.agirEm;
    });
    if(J.paz && brigando){
      J.paz=false;
      logar(J,_t('O clima virou — tem bonde procurando briga.'),'r');
    }
    if(!J.paz && !brigando && J.caidos.mandante+J.caidos.visitante===0) J.paz=true;
  }

  function conferirFim(J){
    if(J.fase!=='ativo') return;
    /* a reunião não acaba por briga: acaba pelo botão de encerrar
       (22/09/2026) */
    if(J.reuniao) return;
    /* Nos arredores o fim é outro e é mais simples: acabou quando o
       presidente entrou pelo portão. Lá não se toma nada de ninguém —
       o que se faz é chegar e entrar, e depois disso não há mais cena
       pra jogar, mesmo que sobre gente de pé na esplanada. */
    /* Com a ordem de entrar dada, quem fecha a cena é `conferirEntrada`:
       esperar a torcida inteira é justamente o ponto. Sem esta guarda o
       presidente cruzando o portão encerraria tudo em oito segundos e os
       outros 249 sumiriam junto com a tela, que era o defeito. */
    if(fugaPelaEntrada() && !J.entrando){
      const l=J.discos.find(d=>d.lider);
      if(l && l.entrou){
        J.fase='acabando';
        const venceu = J.caidos.visitante >= J.caidos.mandante;
        /* `venceu` segue a convenção do MANDANTE — é a ponte que a
           vira pro nosso lado. O que estava errado era o `lado`. */
        J.acabou={lado:ladoDoJogador(J), venceu,
                  tranquila: J.caidos.mandante+J.caidos.visitante===0,
                  motivo:_t('o presidente entrou pelo portão')};
        logar(J, J.acabou.motivo, 'p');
        return;
      }
    }
    const m=dePe(J,'mandante'), v=dePe(J,'visitante');
    if(m>0 && v>0) return;
    const lado = m>0 ? 'mandante' : (v>0 ? 'visitante' : null);

    /* QUEM GANHOU FICA E PROVOCA (pedido do dono, 06/10/2026). O
       defensor que ganhava voltava pro salão antes de a tela subir, e
       o resto, sem rival à vista, andava pra própria entrada — o bonde
       vencedor saía correndo de volta pro ponto de onde veio. Agora,
       em toda cena, quem sobrou de pé para onde está e provoca por
       uns segundos; só então a tela de fim abre. */
    if(lado && houveBriga(J, OUTRO_LADO[lado])){ comemorar(J, lado); return; }
    acabar(J, lado);
  }

  /* o outro lado brigou de verdade: caiu alguém dele, ou ele correu */
  function houveBriga(J, outro){
    return (J.caidos[outro]||0) > 0 || !!J.debandou[outro];
  }
  /* sem nenhum rival de pé encarando — os que restam estão correndo */
  function semRivalNaBriga(J, lado){
    const outro = OUTRO_LADO[lado];
    if(!houveBriga(J, outro)) return false;
    for(const o of J.discos)
      if(o.lado === outro && o.vivo && !o.fugindo) return false;
    return true;
  }
  const TEMPO_DE_COMEMORAR = 5;
  function comemorar(J, lado){
    acabar(J, lado);
    J.fase = 'comemorando';
    J.comemorarAte = J.t + TEMPO_DE_COMEMORAR;
    for(const d of J.discos){
      if(!d.vivo || d.lado !== lado) continue;
      d.comemorando = true; d.entrando = false; d.recuando = false;
    }
  }

  /* =======================================================
     ENTRAR NO ESTÁDIO É UMA ORDEM, NÃO UM ENCERRAMENTO

     O botão fazia outra coisa do que o nome prometia: exigia o LÍDER no
     raio do portão, marcava só o líder como entrado e fechava a tela na
     hora. O resto da torcida não entrava em lugar nenhum — sumia junto
     com a cena.

     Agora ele manda todo mundo pro portão de cada um e a cena fecha
     quando todos entraram. Vale a qualquer momento, inclusive no meio
     da briga: largar o pau e entrar é decisão legítima, e o resultado
     da noite conta quem caiu de cada lado, não quem desistiu.
     ======================================================= */
  const TEMPO_DE_ENTRAR = 90;      // segundos de escape, como o `voltando`

  /* O portão de cada disco é o do escalão dele, e ponto. Houve aqui um
     `portaoAlcancavel()` que mandava o disco pro portão do mesmo lado
     mais perto que tivesse rota, porque do spawn do jogador não havia
     caminho até `ent_mandante1`: a `fila_m1` deixava 21 px entre a
     ponta dela e a parede, e 21 px não passa um disco de raio 7. Era
     contorno de bug de arte, e contorno silencioso — o botão "Entrar
     pelo portão" vivia cinza e nada dizia por quê. A fila foi encurtada
     (dados/cena_arredores.js), o contorno saiu, e no lugar dele ficou o
     `conferirPortoes()` lá embaixo, que grita quando uma cena sela um
     portão. */
  function mandarEntrar(J){
    if(J.fase !== 'ativo' || J.entrando) return 0;
    let n = 0;
    for(const d of J.discos){
      if(!d.vivo || !d.doJogador || d.fugindo) continue;
      d.entrando = true; d.recuando = false;
      n++;
    }
    if(!n) return 0;
    J.entrando = true;
    /* (no mapa com o estádio no meio a caminhada é mais comprida: o prazo de escape é maior) */
    J.entrarAte = J.t + (D.assentos ? 150 : TEMPO_DE_ENTRAR);
    logar(J, _t('Ordem de entrar: todo mundo pro portão.'), 'v');
    aviso(J, _t('TODO MUNDO PRO PORTÃO'), '#d9a441');
    return n;
  }

  /* Acabou quando não sobrou nenhum nosso de pé fora do portão. O
     escape por emperramento é o mesmo do `voltando`: dez discos não
     cabem no mesmo raio de portão, e quem trava contra os próprios
     companheiros já entrou pra todos os efeitos. */
  const PAROU = 1.2;
  const PERTO_DO_PORTAO = 130;
  function pertoDoPortao(d){
    const e = D.entradas.find(x=>x.id===d.entrada) ||
              D.entradas.find(x=>x.lado===d.lado);
    return !!e && U.dist(d.x, d.y, e.x, e.y) < PERTO_DO_PORTAO;
  }
  function conferirEntrada(J){
    /* CHEGOU NO PORTÃO, ENTRA (dono, 16/11/2026: "quando a torcida chega no
       seu ponto de entrada no estádio ela spawna automaticamente pro seu
       local na arquibancada"; e, na bancada da chegada, com o bonde parado
       na boca do portão: "não dá pra entrar na minha entrada também"). Na
       cena que tem o estádio no mapa, o líder pisar no portão dele É a
       ordem de entrar: o bonde inteiro vai atrás, sem botão. Só não vale
       com rival por perto (220 px) — passar correndo pelo portão no meio
       da briga não é desistir dela; aí a ordem continua sendo do botão. */
    if(!J.entrando && J.fase === 'ativo' && D.assentos && !J.reuniao){
      const l = J.discos.find(d=>d.lider && d.vivo);
      const e = l && (D.entradas.find(x=>x.id===l.entrada) || null);
      if(e && U.dist(l.x,l.y,e.x,e.y) < (e.raio||34)+8 &&
         !J.discos.some(o=>o.vivo && inimigos(o.lado,l.lado) && U.dist2(o.x,o.y,l.x,l.y) < 220*220))
        mandarEntrar(J);
    }
    if(!J.entrando || J.fase !== 'ativo') return;
    const fora = J.discos.filter(d=>d.entrando && d.vivo);
    /* emperrado conta como entrado só JUNTO DO PORTÃO: dez discos não
       cabem no mesmo raio de entrada e quem trava contra os próprios
       companheiros ali já entrou pra todos os efeitos. Travar no meio
       da esplanada, contra o cordão, não é ter entrado — é estar
       empurrando. */
    const emperrados = fora.filter(d=>(d.travado||0) > PAROU && pertoDoPortao(d));
    if(fora.length && fora.length > emperrados.length && J.t < J.entrarAte) return;
    for(const d of emperrados){ d.porEmperro = true; entrarNoEstadio(J, d); }
    /* estourou o tempo com gente ainda andando: entra quem faltou */
    for(const d of J.discos)
      if(d.entrando && d.vivo){ d.porEmperro = true; entrarNoEstadio(J, d); }
    J.fase = 'acabando';
    J.acabou = {lado:ladoDoJogador(J),
                venceu: J.caidos.visitante >= J.caidos.mandante,
                tranquila: J.caidos.mandante + J.caidos.visitante === 0,
                entrou:true, motivo:_t('sua torcida entrou pelo portão')};
    logar(J, J.acabou.motivo, 'p');
  }

  function acabar(J, lado){
    /* noite tranquila acaba pelo mesmo caminho — todo mundo entrou —,
       e aí não houve vencido: dizer que a cena esvaziou porque não
       sobrou ninguém de pé seria mentir sobre uma noite sem briga */
    const semBriga = lado===null && J.caidos.mandante+J.caidos.visitante===0;
    /* `venceu` É DO PONTO DE VISTA DO MANDANTE, e continua sendo: é a
       ponte que o vira pro nosso lado (`ganhamos`), e virar duas vezes
       daria o resultado trocado de novo, agora pro outro lado. O
       `'mandante'` aqui é o nome do lado, não sinônimo de nós. */
    const venceu = lado ? lado==='mandante'
                        : J.caidos.visitante >= J.caidos.mandante;
    /* O TERCEIRO FIM: ELES CORRERAM.
       A cena podia esvaziar de dois jeitos e só sabia contar um. Se o
       outro lado saiu inteiro pela boca da rua, ninguém tomou nada de
       ninguém — anunciar vitória com zero caído é a tela dizer uma
       coisa e o número dizer outra. Então isto é um fim próprio, como
       a noite tranquila já era.

       O corte é o que o jogador viu acontecer: eles debandaram, saíram
       da cena correndo, e não ficou nenhum deles caído nem preso. Segurar
       um só já muda a história — aí houve briga, e vale o fim de sempre.
       Correr NÓS continua sendo derrota: este fim é o do outro lado. */
    const outro = lado ? OUTRO_LADO[lado] : null;
    const correram = !!outro && lado === ladoDoJogador(J) &&
      !!J.debandou[outro] && (J.sumiram[outro]||0) > 0 &&
      J.caidos[outro] + J.presosPor[outro] === 0;
    J.fase='acabando';       // a ponte vê isto e abre a tela de fim
    J.acabou={lado, venceu, correram, tranquila:semBriga && !correram, motivo:
        correram ? _t('eles correram sem ninguém encostar em ninguém')
      : semBriga ? _t('a noite foi tranquila e todo mundo entrou')
      : lado===null ? _t('não sobrou ninguém de pé dos dois lados')
      /* O TEXTO É DO NOSSO PONTO DE VISTA, e `venceu` é do mandante:
         ganhando como visitante, `venceu` é falso e a tela dizia "sua
         torcida foi corrida do lugar" pra uma briga que a gente venceu.
         Quem sobrou de pé é `lado`; se for o nosso, sobramos nós. */
      : lado === ladoDoJogador(J) ? _t('não sobrou ninguém deles na cena')
               : _t('sua torcida foi corrida do lugar')};
    /* nada de faixa na cena aqui: quem conta o resultado é a tela de
       resumo, e um aviso piscando por cima do palco no mesmo instante
       só fazia perguntar qual dos dois era o resultado de verdade */
    logar(J, J.acabou.motivo, semBriga?'p':venceu?'v':'r');
  }

  function logar(J,txt,cor){
    J.log.unshift({t:J.t, txt, cor:cor||''});
    if(J.log.length>90) J.log.pop();
  }
  function aviso(J,txt,cor){ J.aviso={txt,cor}; J.avisoAte=J.t+1.7; }

  /* moral saiu da briga (decisão do dono, 17/08/2026): dano, velocidade
     e reação não olham mais pra ela. A escada fica só pra quem exibe. */
  const nivelMoral = () => 1;

  /* ---------- líder ---------- */
  function moverLider(J,dt,teclas,podeControlar){
    const l=J.discos.find(d=>d.lider&&d.vivo);
    if(!l||l.fugindo||l.entrando||!podeControlar) return;
    if(l.segurando||l.seguradoPor||l.derrubado>0){ l.vx=l.vy=0; return; }
    let dx=0,dy=0;
    /* A CENA 3D MANDA UM VETOR, NÃO TECLAS. Lá o W é "pra onde a câmera
       olha", e quem sabe pra onde a câmera olha é o renderizador — ele
       já converte pro eixo da cena e entrega aqui. Sem vetor, as
       teclas valem no eixo do mapa, como sempre. */
    if(teclas.vetor){ dx=teclas.vetor.x; dy=teclas.vetor.y; }
    /* A BOLA DE CONTROLE (pedido do dono, 22/08/2026): no celular a
       direção não sai mais de quatro botões, sai de um vetor livre —
       qualquer ângulo, e não só os oito da cruz. Quando o vetor existe
       é ele que manda; o teclado segue exatamente como estava. */
    const eixo = teclas.eixo;
    if(eixo && (eixo.x || eixo.y)){ dx = eixo.x; dy = eixo.y; }
    else {
      if(teclas['a']||teclas['arrowleft'])  dx--;
      if(teclas['d']||teclas['arrowright']) dx++;
      if(teclas['w']||teclas['arrowup'])    dy--;
      if(teclas['s']||teclas['arrowdown'])  dy++;
    }
    const m=hyp(dx,dy);
    if(!m) return;
    /* o jogador corre atrás no mesmo passo de quem foge — a mesma
       regra dos discos, e pelo mesmo motivo (ver `inimigoFugindo`) */
    const cacando = J.discos.some(o=>o.vivo && o.fugindo && inimigos(l.lado,o.lado));
    /* A DEFESA SAIU DO JOGO (dono, 16/10/2026). No meio do golpe o pé
       planta: anda a 35% até o braço voltar */
    const v = P.velocidade * (cacando ? 1.25 : 1) * (l.ataque ? 0.35 : 1) * (l.gas > J.t ? 0.6 : 1);
    const px=l.x, py=l.y;
    A.mover(l, dx/m*v*dt, dy/m*v*dt);
    A.barrarGrades(l,J.grades);
    const mx=l.x-px, my=l.y-py;
    if(hyp(mx,my) > v*dt*0.2){ girarRumo(l, Math.atan2(mx,my), dt, GIRO_ANDANDO); l.viraPara=null; }
  }

  /* ---------- slots de formação ---------- */
  function slots(form,n,dx,dy){
    const s=[], e=22, px=-dy, py=dx;
    for(let i=0;i<n;i++){
      let a=0,b=0;
      switch(form){
        case 'bonde':    {const f=Math.floor(i/2)+1,l=i%2?1:-1; a=-f*e*0.8; b=l*e*0.42; break;}
        case 'muralha':  {const c=i-(n-1)/2; a=-e*0.3+(i%2)*(-e*0.42); b=c*e*0.72; break;}
        case 'investida':{
          /* QUADRADO ATRÁS DO LÍDER (decisão do autor): bloco cerrado,
             lado = raiz do efetivo, todo mundo às costas de quem manda */
          const cols=Math.max(1, Math.ceil(Math.sqrt(n)));
          const f=Math.floor(i/cols)+1, c=(i%cols)-(cols-1)/2;
          a=-f*e*0.75; b=c*e*0.75; break;}
        case 'espalhar': {const c=i-(n-1)/2; a=-(i%3)*e*0.7; b=c*e*1.05; break;}
      }
      s.push({x:dx*a+px*b, y:dy*a+py*b});
    }
    return s;
  }

  /* =======================================================
     O GATILHO DA CASA
     Cena de invasão não pode começar com os dois lados sabendo
     um do outro: quem está dentro do bar não vê a rua, e quem
     vem pela transversal não vê o salão. A cena declara uma
     zona (D.gatilho) na frente da porta — rival pisou ali, a
     casa acordou.

     Linha de visão entra como segundo caminho, e não como o
     único, justamente porque ela é honesta: A.livre() não
     atravessa parede, então de dentro do salão só se enxerga
     quem já está no vão da porta. Sem a zona, a casa só
     acordaria com o invasor em cima — e sem a visão, uma
     invasão pelos fundos pegaria todo mundo de costas pra
     sempre. Os dois juntos cobrem os dois casos.
     ======================================================= */
  function conferirGatilho(J){
    if(J.acordou) return;
    const g=D.gatilho;
    const atacantes=J.discos.filter(d=>d.vivo && d.lado===(g.lado||'mandante'));
    let por=null;
    /* dois jeitos de a cena declarar o gatilho, porque são duas
       situações: no bar o que importa é o LUGAR (a porta), na praça e
       na rua o que importa é a DISTÂNCIA — não há porta pra vigiar,
       eles só reagem quando o outro bonde chega perto. */
    /* SÓ A ZONA (casa de piscina, 21/09/2026): a resenha está de
       costas pra rua e só percebe quem pisa no portão — nem a
       distância nem a linha de visão pela porta acordam a casa */
    const soZona = !!g.soZona;
    if(g.perto && !soZona){
      const parados=J.discos.filter(d=>d.vivo && d.guarda);
      for(const d of parados){
        for(const a of atacantes)
          if(U.dist(a.x,a.y,d.x,d.y) <= g.perto){ por='perto'; break; }
        if(por) break;
      }
    }
    if(!por && g.raio) for(const a of atacantes)
      if(U.dist(a.x,a.y,g.x,g.y) <= g.raio){ por='zona'; break; }
    if(!por && !soZona) for(const d of J.discos){
      if(!d.vivo || !d.guarda) continue;
      if(inimigoAlcancavel(J,d,170)){ por='visao'; break; }
    }
    if(!por) return;
    J.acordou=true; J.acordouPor=por; J.acordouEm=J.t;
    for(const d of J.discos) d.guarda=false;
    logar(J, g.aviso ? _t(g.aviso) : _t('a casa acordou'), 'r');
    aviso(J, g.aviso ? _t(g.aviso) : _t('A CASA ACORDOU'), 'r');
  }

  /* =======================================================
     A GRADE ESPACIAL
     Procurar inimigo varrendo todos os discos é O(n²), e com o
     efetivo de verdade na esplanada — 250 da Gaviões mais os
     rivais — são 510 discos. A grade divide o palco em células
     de 96 px e cada busca só olha as nove células em volta.
     Refeita uma vez por quadro, que é mais barato que mantê-la
     incremental.

     Sinceridade sobre o ganho: isto foi o primeiro palpite pros
     5 quadros por segundo e, medido, NÃO mudou nada — a busca
     de inimigo não era o gargalo. Fica porque é o jeito certo
     de procurar vizinho e porque a separação e os contatos
     passaram a depender dela. Quem custava era
     pontoLivreMaisProximo (arredores.js) e a varredura par a
     par de separar().
     ======================================================= */
  /* 64 e não 96 (medição de 17/09/2026): com raio de busca de 130 a
     célula de 96 puxava até 16 células — quatro vezes a área do
     círculo; com 64 são 25 células menores, metade dos candidatos */
  const CELULA = 64;
  /* A GRADE COM CHAVE NUMÉRICA (medição de 17/09/2026): a chave era
     texto ("3,7"), montada e comparada a cada consulta — e são
     milhares por quadro numa cena de 600. Agora é um inteiro (coluna
     × 4096 + linha, com folga pra coordenada negativa), os baldes são
     reaproveitados de um quadro pro outro e cada disco guarda a
     própria ordem na lista, que o escalonamento das buscas usa. */
  const GRADE_K = 4096, GRADE_FOLGA = 8;
  function refazerGrade(J){
    let g = J._grade;
    if(!g) g = J._grade = new Map();
    else for(const l of g.values()){ l.length = 0; for(const k in l.porLado) l.porLado[k].length = 0; }
    let maior = 8;
    const ds = J.discos;
    for(let i=0;i<ds.length;i++){
      const o = ds[i];
      o._ord = i;
      if(!o.vivo) continue;
      const k = (((o.x/CELULA)|0)+GRADE_FOLGA)*GRADE_K + (((o.y/CELULA)|0)+GRADE_FOLGA);
      let l = g.get(k); if(!l){ l=[]; l.porLado={}; g.set(k,l); }
      l.push(o);
      /* o balde também é dividido por lado: quem procura inimigo só
         olha o lado de lá */
      (l.porLado[o.lado] || (l.porLado[o.lado] = [])).push(o);
      if(o.r > maior) maior = o.r;
    }
    /* o maior raio da cena: quem procura vizinho precisa dele pra saber
       até onde olhar sem varrer a lista inteira */
    J._raioMax = maior;
  }
  /* todos os discos vivos num raio, sem varrer a lista inteira */
  function porPerto(J, x, y, raio){
    const g = J._grade;
    if(!g) return J.discos;
    const c0=(((x-raio)/CELULA)|0)+GRADE_FOLGA, c1=(((x+raio)/CELULA)|0)+GRADE_FOLGA;
    const r0=(((y-raio)/CELULA)|0)+GRADE_FOLGA, r1=(((y+raio)/CELULA)|0)+GRADE_FOLGA;
    const fora=[];
    for(let c=c0;c<=c1;c++){
      const base = c*GRADE_K;
      for(let r=r0;r<=r1;r++){
        const l=g.get(base+r);
        if(l) for(let i=0;i<l.length;i++) fora.push(l[i]);
      }
    }
    return fora;
  }

  /* os três mais perto, sem ordenar a lista inteira: inserção direta
     em três vagas (a ordenação de cem candidatos por disco era o item
     mais caro da simulação) */
  function inimigoAlcancavel(J,d,raio){
    const r2 = raio*raio;
    let q0=Infinity, q1=Infinity, q2=Infinity, o0=null, o1=null, o2=null;
    const g = J._grade;
    const x=d.x, y=d.y, meuLado=d.lado;
    const c0=(((x-raio)/CELULA)|0)+GRADE_FOLGA, c1=(((x+raio)/CELULA)|0)+GRADE_FOLGA;
    const r0=(((y-raio)/CELULA)|0)+GRADE_FOLGA, r1=(((y+raio)/CELULA)|0)+GRADE_FOLGA;
    for(let c=c0;c<=c1;c++){
      const base = c*GRADE_K;
      for(let r=r0;r<=r1;r++){
        const l = g && g.get(base+r);
        if(!l) continue;
        for(const lado in l.porLado){
          if(lado === meuLado) continue;
          const lista = l.porLado[lado];
          for(let i=0;i<lista.length;i++){
            const o = lista[i];
            const dx=o.x-x, dy=o.y-y, q=dx*dx+dy*dy;
            if(q>r2 || !o.vivo) continue;
            if(q<q0){ q2=q1; o2=o1; q1=q0; o1=o0; q0=q; o0=o; }
            else if(q<q1){ q2=q1; o2=o1; q1=q; o1=o; }
            else if(q<q2){ q2=q; o2=o; }
          }
        }
      }
    }
    if(!o0) return null;
    if(A.livre(d.x,d.y,o0.x,o0.y)) return o0;
    if(o1 && A.livre(d.x,d.y,o1.x,o1.y)) return o1;
    if(o2 && A.livre(d.x,d.y,o2.x,o2.y)) return o2;
    return null;
  }

  /* A BUSCA LONGA É ESCALONADA (medição de 17/09/2026): o disco sem
     inimigo a 130 px procurava a 240 px TODO quadro — 25 células, e
     numa esplanada cheia são centenas de candidatos por disco. Agora
     ele refaz essa busca a cada três quadros (as vezes se revezam
     pela ordem na lista) e, nos outros dois, reaproveita o alvo se
     ele ainda está de pé e a menos de 260 px. Alvo não muda em 33 ms. */
  function buscaLonga(J, d, raio, chave){
    const c = d[chave];
    const vez = (((J._quadro||0) + (d._ord||0)) % 3) === 0;
    if(!vez && c && c.vivo && U.dist2(d.x,d.y,c.x,c.y) <= (raio+20)*(raio+20)) return c;
    const a = inimigoAlcancavel(J, d, raio);
    d[chave] = a;
    return a;
  }

  /* o inimigo que já virou as costas, que se enxerga de longe */
  const RAIO_CACA = 420;
  function inimigoFugindo(J,d,raio){
    let melhor=null, md=raio*raio;
    for(const o of porPerto(J,d.x,d.y,raio)){
      if(!o.vivo || !o.fugindo || !inimigos(d.lado,o.lado)) continue;
      const q=U.dist2(d.x,d.y,o.x,o.y);
      if(q<md && A.livre(d.x,d.y,o.x,o.y)){ md=q; melhor=o; }
    }
    return melhor;
  }

  function entrarNoEstadio(J,d){
    if(d.entrou) return;
    d.entrou=true; d.vx=d.vy=0;
    J.entraram[d.lado]=(J.entraram[d.lado]||0)+1;
    /* QUEM ENTRA APARECE NO LUGAR DELE NA ARQUIBANCADA (dono, 16/11/2026:
       "quando a torcida chega no seu ponto de entrada no estádio ela
       spawna automaticamente pro seu local na arquibancada"). A cena de
       arredores que traz o estádio desenhado no meio diz onde é o lugar
       de cada escalão (`assentos`, gravado pela bancada a partir do
       setor da ficha): quem cruza o portão sai da rua e surge lá, de pé,
       em fileiras, comemorando. Ele continua fora da conta — `entrou`
       tira de `vivo`, então ninguém briga com ele, a PM não o prende e o
       fim da cena é o de sempre; `naArquibancada` só avisa o desenho de
       que este "entrou" ainda aparece. Cena sem `assentos` (a genérica,
       a rua): some como sempre sumiu. */
    const as = D.assentos && D.assentos[d.spawn];
    if(as){
      J.sentados = J.sentados || {}; J.doBonde = J.doBonde || {};
      const k = J.sentados[d.spawn] = (J.sentados[d.spawn]||0) + 1, P = 9;
      /* o bloco é mais largo que fundo, como torcida em arquibancada: umas três vezes mais colunas que fileiras, e nunca
         mais fileiras do que o lance tem de fundura (numa coluna só, do alambrado ao fundo, o bonde virava uma fila) */
      const N = J.doBonde[d.spawn] || (J.doBonde[d.spawn] = J.discos.filter(o=>o.spawn===d.spawn).length);
      const R = Math.max(1, Math.min(Math.floor((as.prof||40)*0.7/P), Math.round(Math.sqrt(N/3)))), fila = (k-1) % R, col = Math.floor((k-1)/R);
      const lado = col % 2 ? 1 : -1, n = (col+1) >> 1, f = (fila - (R-1)/2) * P;
      d.x = as.x + as.dir[0]*lado*n*P + as.raio[0]*f; d.y = as.y + as.dir[1]*lado*n*P + as.raio[1]*f;
      d.naArquibancada = true; d.comemorando = true;
    }
  }

  /* dá pra ir em linha reta de um ponto ao outro sem pisar fora do chão? */
  function visadaLivre(x1,y1,x2,y2){
    const n = Math.max(1, Math.ceil(U.dist(x1,y1,x2,y2)/12));
    for(let k=1;k<n;k++) if(!A.caminhavel(x1+(x2-x1)*k/n, y1+(y2-y1)*k/n)) return false;
    return true;
  }
  /* a rota até o líder: um campo só, refeito quando ele muda de quadra
     (48 px) ou quando uma grade cai */
  function campoDoLider(J, lider){
    let qx = Math.round(lider.x/48)*48, qy = Math.round(lider.y/48)*48;
    const c = J._campoLider;
    if(c && c.qx===qx && c.qy===qy && c.v===J.versaoGrades) return c.campo;
    let px = qx, py = qy;
    if(!A.caminhavel(px,py)){ const q = A.pontoLivreMaisProximo(lider.x, lider.y, 7); px = q.x; py = q.y; }
    J._campoLider = {qx, qy, v:J.versaoGrades, campo:A.criarCampo(px, py, A.celulasDeGrades(J.grades))};
    return J._campoLider.campo;
  }

  /* ---------- discos ---------- */
  function moverDiscos(J,dt){
    /* quem já tem inimigo ao alcance neste quadro. Sai de graça daqui,
       onde a busca já é feita, e é o que `checarDebandada` usa pra
       saber se um lado chegou perto o bastante pra ver o tamanho do
       outro — ver MINORIA. */
    J.encostou = {};
    /* Tem gente fugindo neste quadro? Uma varredura O(n) aqui evita
       `inimigoFugindo` — que olha 420 px, nove por nove células da
       grade — em todo disco que não tem inimigo por perto. Medido: sem
       esta guarda, 430 discos numa rua caíam de 91 pra 68 quadros por
       segundo, e na esmagadora maioria dos quadros não há ninguém
       fugindo pra procurar. */
    const fugindo = {mandante:false, visitante:false};
    for(const d of J.discos)
      if(d.vivo && d.fugindo) fugindo[d.lado] = true;
    /* lado sem rival encarando: quem não está caçando fica e provoca */
    const venceu = J.fase === 'comemorando' ? null :
      {mandante: semRivalNaBriga(J,'mandante'), visitante: semRivalNaBriga(J,'visitante')};
    const lider = J.discos.find(d=>d.lider&&d.vivo);
    /* formação é coisa do SEU bonde. Os outros escalões — inclusive os do
       mesmo clube — têm portão próprio e vão sozinhos. */
    const meus  = J.discos.filter(d=>d.doJogador&&d.vivo&&!d.lider);
    let dirX=0, dirY=-1;
    if(lider){
      const c=A.campoDaEntrada(lider.entrada,J.grades,J.versaoGrades).passo(lider.x,lider.y);
      if(c.dx||c.dy){dirX=c.dx;dirY=c.dy;}
    }
    const sl=slots(J.form, Math.max(meus.length,1), dirX, dirY);

    const PF = J._perfil ? (J._tempos = J._tempos || {}) : null;
    let tq = 0;
    const marca = PF ? nome => { const t = performance.now(); PF[nome] = (PF[nome]||0) + (t - tq); tq = t; } : null;
    for(const d of J.discos){
      if(!d.vivo) continue;
      if(PF) tq = performance.now();
      /* sentado na roda (reunião da diretoria, 22/09/2026): fica na
         cadeira, e ponto */
      if(d.sentado){ d.vx=d.vy=0; d._ramo='sentado'; continue; }

      if(d.segurando || d.seguradoPor){ d.vx=d.vy=0; d._ramo='agarrao'; continue; }
      if(d.derrubado>0){
        d.vx=d.vy=0;
        if(d.noChao){
          /* QUEM APANHA NO CHÃO LEVANTA 2 S DEPOIS DO ÚLTIMO GOLPE (régua
             do dono, 07/09/2026), tenha ou não inimigo por perto. A
             versão anterior esperava 2,5 s sem "inimigo alcançável", e
             a conta incluía inimigo deitado ou fugindo: dois caídos de
             lados opostos se seguravam no chão pra sempre e a cena
             virava eterna (TUF × Cearamor na rua). Agora o que prende
             no chão é só o golpe — cada soco zera o relógio
             (`acertar`). O socorro do companheiro (1,2 s) continua
             sendo o caminho mais curto. */
          d.noChaoQuieto+=dt; if(d.noChaoQuieto>=NO_CHAO_LEVANTA) levantar(J,d);
        } else {
          d.derrubado-=dt;
          if(d.derrubado<=0){ d.derrubado=0; d.derrubadoDur=0; d.cdBater=Math.max(d.cdBater, J.t+0.4); }
        }
        continue;
      }
      if(d.atordoado>0){
        d.atordoado-=dt; d.vx*=0.85; d.vy*=0.85;
        A.mover(d, d.vx*dt, d.vy*dt); A.barrarGrades(d,J.grades);
        continue;
      }
      /* o líder é do jogador e não anda sozinho — MENOS quando a ordem
         de entrar foi dada: aí o presidente vai pro portão como todo
         mundo, senão a cena fica esperando um disco que só o teclado
         move e a torcida inteira já entrou.
         E MENOS QUANDO O BONDE CORRE (correção do dono, 22/08/2026):
         quebrada a torcida, o presidente não fica plantado no meio da
         rua olhando o pessoal sumir. Ele corre junto, pela mesma rota.
         Sem isto a cena nem acabava: `dePe` contava o líder parado e a
         briga ficava de pé esperando um disco que só o teclado move —
         e o teclado, em fuga, não move ele (ver `moverLider`). */
      /* A BRIGA ACABOU PRA ESTE LADO: para onde está e provoca. Sem
         isto, quem ficava sem rival à vista caía no padrão de andar
         pra própria entrada, e o bonde vencedor corria de volta pro
         ponto de onde veio. Caçar quem corre ainda vale enquanto
         houver alguém correndo à vista. */
      /* o presidente segue no teclado enquanto a cena corre: só provoca
         quando o jogador o deixa parado (o bonecos3 olha `andando`) */
      if(d.lider && J.fase !== 'comemorando' && !d.entrando && !d.fugindo){
        d.comemorando = !!venceu[d.lado]; continue;
      }
      if(J.fase === 'comemorando' || (venceu[d.lado] && !d.fugindo && !d.entrando &&
         !d.comFaixa && !d.faixaIndo &&
         !(agressivo(J,d) && fugindo[OUTRO_LADO[d.lado]] && inimigoFugindo(J, d, RAIO_CACA)))){
        if(d.vivo && !d.fugindo) d.comemorando = true;
        d._cacando = false; d._ramo = 'comemora'; d._alvo = null;
        d.vx *= 0.7; d.vy *= 0.7;
        if(hyp(d.vx,d.vy) < 3.5){ d.vx = 0; d.vy = 0; }
        else { A.mover(d, d.vx*dt, d.vy*dt); A.barrarGrades(d,J.grades); }
        continue;
      }
      d.comemorando = false;
      if(d.lider && !d.entrando && !d.fugindo) continue;
      d._cacando = false;

      const recua = d.fugindo || recuando(J, d.lado);

      let ax,ay, usarCampo=false, campo=null, ramo=null, escolta=null, cf=null, gp=null;
      d._olhaPara=null;

      /* de guarda: fica no posto. Sem isto o dono do bar sai andando
         pro fim da rua no primeiro segundo, porque o padrão de quem
         não tem inimigo à vista é caminhar pra própria saída. */
      /* guarda que debandou não é mais guarda: sem o `!d.fugindo`,
         o dono do posto ficava plantado no lugar mesmo em fuga —
         o ramo de guarda rodava antes do ramo de correr (24/08/2026) */
      if(d.guarda && !J.acordou && !d.fugindo && !d.faixaIndo && !d.comFaixa){
        d._ramo='guarda'; d._alvo=null;
        d.vx*=0.82; d.vy*=0.82;
        A.mover(d, d.vx*dt, d.vy*dt);
        continue;
      }

      /* BOMBA NO CHÃO, PAVIO ACESO: quem está no raio larga tudo e
         corre — pra fora do raio e pra longe do rival, que é de onde
         vem a próxima. Vale pra qualquer um, inclusive quem está no
         meio da troca de socos: é assim que bomba abre roda. */
      const fuga = fugirDaBomba(J, d);
      d.fugaBomba = fuga ? fuga.bomba : null;
      if(fuga){
        ax = d.x + fuga.dx*140; ay = d.y + fuga.dy*140; ramo='bomba';
        d.acomodado=false; d.melhorDist=undefined; d.semGanho=0;
      } else if(d.socorrendo && d.socorrendo.vivo && d.socorrendo.noChao){
        /* SOCORRO: vai até o companheiro no chão e fica em cima dele
           até ele levantar (ver `socorrer`) */
        const c=d.socorrendo; ramo='socorro'; d._olhaPara=c;
        if(U.dist(d.x,d.y,c.x,c.y) < d.r+c.r+8){
          d.vx*=0.7; d.vy*=0.7; A.mover(d, d.vx*dt, d.vy*dt);
          d._ramo='socorro'; d._alvo=null;
          c.socorro+=dt; if(c.socorro>=1.2) levantar(J,c);
          continue;
        }
        ax=c.x; ay=c.y;
      } else if(d.faixaIndo && d.faixaIndo.estado==='recolhendo' && !d.fugindo && !d.noChao){
        /* A FAIXA: vai até ela e fica ali tirando (ver atualizarFaixa).
           `d.faixaIndo` é a própria faixa — no estádio há uma por lado */
        const F=d.faixaIndo; ramo='faixa'; d._olhaPara=null;
        if(U.dist(d.x,d.y,F.x,F.y) < d.r+16){
          d.vx*=0.7; d.vy*=0.7; A.mover(d, d.vx*dt, d.vy*dt);
          d._ramo='faixa'; d._alvo=null;
          continue;
        }
        /* pelo campo de fluxo: em linha reta ele esbarrava na mesa do
           bar e ficava oscilando a 60 px da faixa (correção, 09/09/2026) */
        campo = A.campoDoPonto('faixa:'+F.torcidaId+':'+F.tipo, F.x, F.y, J.grades, J.versaoGrades);
        usarCampo = true;
      } else if(d.comFaixa && !d.fugindo && D.faixaAbrigo){
        /* O ABRIGO DA FAIXA (casa de piscina, 21/09/2026): a cena diz
           onde a peça se esconde — o depósito da casa — e quem a tirou
           corre pra lá e fica, em vez de acompanhar o bonde. Pra tomar
           a faixa o atacante tem de entrar na casa e derrubá-lo ali. */
        const ab = D.faixaAbrigo;
        if(U.dist(d.x,d.y,ab.x,ab.y) < (ab.raio||40)){
          d.vx*=0.7; d.vy*=0.7; A.mover(d, d.vx*dt, d.vy*dt);
          d._ramo='faixa-abrigo'; d._alvo=null;
          continue;
        }
        campo = A.campoDoPonto('faixa-abrigo', ab.x, ab.y, J.grades, J.versaoGrades);
        usarCampo = true; ramo='faixa-abrigo'; d._olhaPara=null;
      } else if(d.comFaixa && !d.fugindo){
        /* QUEM CARREGA A FAIXA VAI JUNTO, MAS ATRÁS (correção do dono,
           09/09/2026): acompanha a aglomeração dos seus e fica no fundo
           dela, do lado oposto ao inimigo, sem agredir — antes ficava
           plantado no spawn, longe da briga */
        /* a aglomeração é quem está TROCANDO: os nossos com inimigo a
           menos de 200 px; sem briga aberta, o grupo inteiro (régua do
           dono, 09/09/2026: 200 px e 150 px atrás) */
        /* os SEUS: o próprio bonde (mesmo setor) antes do lado inteiro —
           no estádio o bonde da torcida dele pode estar trocando num
           setor e outro bonde aliado noutro, atrás de grade */
        const doLado = J.discos.filter(x=>x.lado===d.lado && x!==d && x.vivo && !x.comFaixa && !x.fugindo);
        const doBonde = d.spawn ? doLado.filter(x=>x.spawn===d.spawn) : [];
        const vivos = doBonde.length ? doBonde : doLado;
        const eles = J.discos.filter(x=>x.lado!==d.lado && x.vivo);
        /* distância REAL ao inimigo mais perto: `inimigoPerto` só enxerga
           a vizinhança de 90 px da grade, e a régua aqui é 200 */
        /* pela grade, não pela lista inteira (medição de 17/09/2026):
           varrer os 300 inimigos pra cada um dos nossos, por portador,
           era um par de milhões de distâncias por segundo; a 300 px
           ou menos a grade responde, e mais longe que isso "longe" já
           serve pras três réguas que usam esta conta */
        const maisPerto = (x)=>{ let m=1e9;
          const perto = porPerto(J, x.x, x.y, 300);
          for(let i=0;i<perto.length;i++){ const e=perto[i]; if(e.lado===d.lado || !e.vivo) continue;
            const q=U.dist(x.x,x.y,e.x,e.y); if(q<m) m=q; }
          return m; };
        const brigando = vivos.filter(x=>maisPerto(x) < 200);
        const meus = brigando.length ? brigando : vivos;
        let tx, ty;
        if(meus.length){
          const cm = meus.reduce((a,x)=>({x:a.x+x.x, y:a.y+x.y}), {x:0,y:0});
          cm.x /= meus.length; cm.y /= meus.length;
          if(eles.length){
            const ce = eles.reduce((a,x)=>({x:a.x+x.x, y:a.y+x.y}), {x:0,y:0});
            ce.x /= eles.length; ce.y /= eles.length;
            let bx = cm.x - ce.x, by = cm.y - ce.y; const n = hyp(bx,by) || 1; bx/=n; by/=n;
            tx = cm.x + bx*150; ty = cm.y + by*150;
          } else { tx = cm.x; ty = cm.y; }
        } else {
          const s=D.spawns.find(x=>x.id===d.spawn)||D.spawns[0]; tx = s.x; ty = s.y;
        }
        ramo='faixa-atras'; d._olhaPara=null;
        /* E FOGE DE QUEM CHEGA PERTO (pedido do dono, 09/09/2026): um
           inimigo pode se aproximar do portador sem estar trocando com
           ninguém dos nossos, e aí o ponto "atrás da aglomeração" não
           protege nada. Com inimigo a menos de 200 px ele tenta se
           afastar: soma a repulsão de cada um (mais forte quanto mais
           perto) com um quarto de puxão pro ponto atrás dos seus, pra
           não fugir do próprio bonde, e anda 120 px nessa direção. */
        let evadindo = false;
        if(maisPerto(d) < FAIXA_AFASTA){
          let rx=0, ry=0;
          for(const e of eles){
            const q=U.dist(d.x,d.y,e.x,e.y); if(q >= FAIXA_AFASTA) continue;
            const w=(FAIXA_AFASTA-q)/Math.max(q,8); rx += (d.x-e.x)*w; ry += (d.y-e.y)*w;
          }
          const rn=hyp(rx,ry)||1; rx/=rn; ry/=rn;
          let gx=tx-d.x, gy=ty-d.y; const gn=hyp(gx,gy)||1; gx/=gn; gy/=gn;
          let mx=rx*0.75+gx*0.25, my=ry*0.75+gy*0.25; const mn=hyp(mx,my)||1; mx/=mn; my/=mn;
          /* a direção ideal pode dar em muro, grade ou fora da cena — o
             portador encostado na parede do fundo andava PRO inimigo
             porque o alvo caía fora do mapa. Sonda um leque de rumos em
             volta do ideal, só aceita ponto onde o corpo cabe, e fica
             com o que deixa o inimigo mais longe (desempate: o rumo
             mais parecido com o ideal). Se nenhum rumo afasta, não
             sai do lugar. */
          const a0 = Math.atan2(my,mx); let melhor=null, mScore=maisPerto(d)+4;
          for(const off of [0,25,-25,50,-50,75,-75,100,-100,125,-125,150,-150,180]){
            const a=a0+off*Math.PI/180, px=d.x+Math.cos(a)*110, py=d.y+Math.sin(a)*110;
            if(!A.livrePara(px,py,A.raioMalha(d.r))) continue;
            const sc = maisPerto({x:px,y:py}) - Math.abs(off)*0.15;
            if(sc>mScore){ mScore=sc; melhor=[px,py]; }
          }
          if(melhor){ tx=melhor[0]; ty=melhor[1]; evadindo=true; ramo='faixa-evade'; }
          else { d.vx*=0.7; d.vy*=0.7; A.mover(d, d.vx*dt, d.vy*dt); d._ramo='faixa-encurralado'; d._alvo=null; continue; }
        }
        if(!evadindo && U.dist(d.x,d.y,tx,ty) < 34){
          d.vx*=0.7; d.vy*=0.7; A.mover(d, d.vx*dt, d.vy*dt);
          d._ramo='faixa-atras'; d._alvo=null;
          continue;
        }
        /* pelo campo de fluxo, que contorna grade e escada — o alvo é
           quantizado em células de 64 px pra reaproveitar os campos */
        let qx = Math.round(tx/64)*64, qy = Math.round(ty/64)*64, achou = A.caminhavel(qx, qy);
        if(!achou) for(const [ox,oy] of [[32,0],[-32,0],[0,32],[0,-32],[32,32],[-32,-32],[32,-32],[-32,32],[64,0],[-64,0],[0,64],[0,-64]]){
          if(A.caminhavel(qx+ox, qy+oy)){ qx+=ox; qy+=oy; achou=true; break; } }
        if(achou){
          campo = A.campoDoPonto('faixa:'+qx+':'+qy, qx, qy, J.grades, J.versaoGrades);
          usarCampo = true;
        } else { ax=tx; ay=ty; }
      } else if(d.fugindo){
        /* debandada é fuga, não recuo: corre até sumir da tela. */
        const rota = rotaDeFuga(J, d);
        const destino = rota && rota.destino;
        if(destino){
          /* 46 px de folga: no gargalo do portão dez discos convergem
             pro mesmo ponto e não cabem todos dentro do raio marcado —
             sem a folga a fila para ali e ninguém some nunca */
          const perto = Math.max(destino.raio||34, 46);
          if(U.dist(d.x,d.y,destino.x,destino.y) < perto){
            /* nos arredores fugir é entrar: some pro estádio, e é isso
               que o placar de quem entrou tem de contar */
            if(destino.entrada) entrarNoEstadio(J,d); else sumir(J,d);
            continue;
          }
          campo = rota.campo; usarCampo=true;
        } else {
          const s=D.spawns.find(x=>x.id===d.spawn)||D.spawns[0];
          campo = campoDoSpawn(s); usarCampo=true;
        }
      } else if(d.entrando){
        /* ORDEM DE ENTRAR: cada um pro SEU portão.
           O caminho já existe e é o mesmo que a debandada nos arredores
           usa, onde fugir é entrar — só que aqui ninguém está fugindo:
           é a torcida inteira indo pra arquibancada porque o presidente
           mandou. */
        const id = d.entrada;
        const e = D.entradas.find(x=>x.id===id) ||
                  D.entradas.find(x=>x.lado===d.lado);
        if(e && U.dist(d.x,d.y,e.x,e.y) < (e.raio||34)+8){
          entrarNoEstadio(J,d); continue;
        }
        campo = A.campoDaEntrada(id, J.grades, J.versaoGrades);
        usarCampo = true;
      } else if((escolta = escoltaDaFaixa(J, d))){
        /* A ESCOLTA DA FAIXA (pedido do dono, 21/09/2026): na casa de
           piscina, a torcida atacada em MENOR NÚMERO não sai caçando —
           fecha em volta de quem carrega a faixa, dentro da casa, e
           briga ali. Quem tem inimigo em cima continua brigando (ver
           `escoltaDaFaixa`); o resto vai pro portador e para a 70 px. */
        if(U.dist(d.x,d.y,escolta.x,escolta.y) < 70){
          d.vx*=0.7; d.vy*=0.7; A.mover(d, d.vx*dt, d.vy*dt);
          d._ramo='escolta-faixa'; d._alvo=null; d._olhaPara=null;
          continue;
        }
        let qx = Math.round(escolta.x/64)*64, qy = Math.round(escolta.y/64)*64, achou = A.caminhavel(qx, qy);
        if(!achou) for(const [ox,oy] of [[32,0],[-32,0],[0,32],[0,-32],[32,32],[-32,-32],[32,-32],[-32,32]]){
          if(A.caminhavel(qx+ox, qy+oy)){ qx+=ox; qy+=oy; achou=true; break; } }
        if(achou){ campo = A.campoDoPonto('escolta:'+qx+':'+qy, qx, qy, J.grades, J.versaoGrades); usarCampo=true; }
        else { ax=escolta.x; ay=escolta.y; }
        ramo='escolta-faixa';
      } else if(recua){
        // recuo mandado pelo jogador: volta pro próprio spawn e espera
        const s=D.spawns.find(x=>x.id===d.spawn)||D.spawns[0];
        campo = campoDoSpawn(s); usarCampo=true;
      } else if(d.cacaFaixa && J.postura==='faixa' && (cf = alvoDaFaixa(J, d))){
        /* TOMAR A FAIXA (16/10/2026): passa pela briga do meio sem parar
           e vai em quem segura a peça; de perto, direto nele, de longe
           pelo campo de fluxo — no estádio é ele que contorna os setores */
        ramo='caca-faixa'; d._alvoFaixa = cf.quem || null; d._olhaPara = cf.quem || null;
        /* o portador foge com a peça na mesma velocidade: perto dele, quem
           caça corre como quem persegue bonde em fuga (+25%) */
        const dq = cf.quem ? U.dist(d.x,d.y,cf.quem.x,cf.quem.y) : Infinity;
        d._cacando = dq < 340;
        /* NO ESTÁDIO, ARRODEIA (dono, 16/10/2026: "uns 5 membros vão
           arrudear o estádio pra abordar os detentores da faixa"): em vez
           da reta, que cruza o bonde deles no meio da arquibancada, vai
           pelo lado do anel em que eles não estão, de ponto em ponto */
        const volta = !(cf.quem && dq < 160) && /^estadio-/.test(D.id || '') ? arrodeio(J, d, cf) : null;
        if(cf.quem && dq < 160){ ax=cf.quem.x; ay=cf.quem.y; }
        else {
          const px = volta ? volta.x : cf.x, py = volta ? volta.y : cf.y;
          let qx = Math.round(px/64)*64, qy = Math.round(py/64)*64, achou = A.caminhavel(qx, qy);
          if(!achou) for(const [ox,oy] of [[32,0],[-32,0],[0,32],[0,-32],[32,32],[-32,-32],[32,-32],[-32,32]]){
            if(A.caminhavel(qx+ox, qy+oy)){ qx+=ox; qy+=oy; achou=true; break; } }
          if(achou){ campo = A.campoDoPonto('caca:'+qx+':'+qy, qx, qy, J.grades, J.versaoGrades); usarCampo=true; }
          else { ax=px; ay=py; }
        }
      } else if(d.vadiando && !agressivo(J,d) && J.t < d.entraEm){
        vadiar(J, d); ax=d.vagoX; ay=d.vagoY;
      } else {
        /* MESMO ALCANCE PROS DOIS LADOS (era 110 nosso × 130 deles), e
           com briga armada o nosso disco não larga o inimigo próximo
           pra voltar pro slot da formação — era isso que fazia o bonde
           pareado apanhar de 7×0: os nossos recuavam no meio da troca
           e os deles ficavam em cima (medido). */
        /* MESMA VISTA PROS DOIS LADOS: com briga armada, QUALQUER disco
           disposto enxerga inimigo a 240 px — era só o nosso, e a
           assimetria de caça pesava a briga pareada pro jogador */
        /* a busca curta também se reveza (medição de 17/09/2026): num
           quadro sim, num não, com o alvo do quadro anterior valendo
           enquanto estiver de pé e a menos de 150 px */
        if(PF) marca('md:antes-busca');
        let alvo;
        {
          const c = d._alvoCurto;
          const vez = (((J._quadro||0) + (d._ord||0)) & 1) === 0;
          if(!vez && c && c.vivo && U.dist2(d.x,d.y,c.x,c.y) <= 150*150) alvo = c;
          else alvo = d._alvoCurto = inimigoAlcancavel(J,d, 130);
        }
        /* quem protege o material não sai caçando: só o que chegar perto */
        const protege = J.postura==='proteger' && d.doJogador;
        if(!alvo && !J.paz && agressivo(J,d) && !protege)
          alvo = buscaLonga(J,d, 240, '_alvoLongo');
        if(alvo && !alvo.fugindo){
          J.encostou[d.lado]=true; J.encostou[alvo.lado]=true;
        }
        /* CORRER ATRÁS.
           Bonde que vira as costas é visível de muito mais longe que o
           inimigo que está te encarando: é um bloco inteiro correndo
           pra mesma boca de rua. Por isso quem persegue enxerga a 420
           px e corre no mesmo passo de quem foge.

           Sem isso a fuga por inferioridade seria aritmética e nada
           mais: eles quebram a 260 px (o alcance do gatilho da cena),
           correm a 1,25 da velocidade e ninguém alcança ninguém nunca
           — o jogador que rastreou o rival pela cidade inteira abriria
           a cena pra assistir ela terminar sozinha. Correndo igual,
           quem decide não é a corrida: é o gargalo. Doze discos não
           passam juntos por uma boca de 48 px, e quem chega junto da
           fila segura os últimos. */
        if(!alvo && fugindo[OUTRO_LADO[d.lado]] && agressivo(J,d) && !protege)
          alvo = inimigoFugindo(J, d, RAIO_CACA);
        d._cacando = !!(alvo && alvo.fugindo);
        const meuBonde = J.bondes[d.spawn];
        /* RETAGUARDA: vê o inimigo, mas não vai nele. Fica a uns 130 px
           do mais próximo — atrás de quem está no contato — olhando pra
           ele, e só entra quando é promovido (`conferirLinhas`) ou
           quando o contato chega até ele (`contatos`). */
        /* PROVOCADO, REVIDA (decisão do dono, 05/09/2026). A retaguarda
           segura atrás, mas NUNCA anda pra trás de inimigo chegando —
           era isso que lia como "não dá dano": o jogador chegava, o
           disco recuava olhando pra ele, e ninguém encostava em
           ninguém. Agora, mais perto que o posto dele, ele fica parado
           de frente pro inimigo: quem encosta leva (`contatos` não olha
           a linha), e quem bate nele o tira da retaguarda de vez —
           pancada, pedra ou bomba. Mais longe que o posto, avança até
           o posto. */
        const retaguarda = d.linha==='retaguarda' && !d._cacando && !J.paz && agressivo(J,d);
        const visto = retaguarda ? (alvo || buscaLonga(J,d,RAIO_VISTA_RETAGUARDA,'_vistoLongo')) : null;
        if(retaguarda && visto && !visto.fugindo){
          const q = postoDaRetaguarda(J, d, visto);
          ax=q.x; ay=q.y; ramo='retaguarda'; d._olhaPara=visto;
        }
        else if(alvo && agressivo(J,d)){ ax=alvo.x; ay=alvo.y; }
        /* PROTEGER O MATERIAL: sem ninguém em cima, volta pra roda da peça */
        else if(protege && (gp = pontoDeGuarda(J, d))){ ax=gp.x; ay=gp.y; ramo='guarda-material'; }
        /* veio pra brigar e não tem ninguém por perto: vai até onde o
           rival está. Sem isto ele só ficava disposto — andava pro
           próprio portão e a hostilidade não encontrava ninguém. */
        else if(agressivo(J,d) && meuBonde && meuBonde.alvo){
          const s=D.spawns.find(x=>x.id===meuBonde.alvo);
          if(s){ campo=campoDoSpawn(s); usarCampo=true; }
        }
        /* o seu bonde te segue sempre, com ou sem briga no ar: ele não
           tem programação própria, ele tem você */
        else if(d.doJogador && lider){
          const i=meus.indexOf(d), s=sl[i<0?0:i]||{x:0,y:0};
          /* O slot é geometria pura e pode cair em cima de prédio, ou
             fora da cena quando o líder está colado numa borda. Nesse
             caso puxa pro ponto válido mais perto.
             Só nesse caso: pontoLivreMaisProximo devolve CENTRO DE
             CÉLULA, então puxar sempre faria vários seguidores mirarem
             exatamente o mesmo ponto, empilhando e se empurrando. */
          ax=lider.x+s.x; ay=lider.y+s.y;
          if(!A.livrePara(ax,ay,A.raioMalha(d.r))){
            const q=A.pontoLivreMaisProximo(ax,ay,d.r);
            ax=q.x; ay=q.y;
          }
          /* QUEM FICOU PRA TRÁS VEM PELO CAMINHO (16/11/2026, o dono na
             bancada da chegada: "os meus membros da torcida não vão pra
             cima junto comigo"). O seguidor anda em linha reta pro lugar
             dele na formação e, se não ganha terreno, desiste e para —
             bom na esplanada aberta, ruim nos arredores com gradil: o
             líder passa pela abertura, o bonde bate no gradil e fica.
             Sem ganhar terreno e longe do lugar dele, ele troca a linha
             reta pela rota até o líder (a mesma que o campo dos portões
             usa, com as grades de pé no caminho) e volta pra formação
             quando chega perto. */
          {
            const longe = U.dist2(d.x,d.y,ax,ay) > 70*70;
            if(longe && (d.semGanho||0) > 0.3) d._pelaRota = J.t + 2.5;
            if(d._pelaRota && !longe) d._pelaRota = 0;
            if(d._pelaRota && J.t >= d._pelaRota){
              /* venceu o prazo: se já dá pra ir reto, vai; senão segue na rota */
              const livre = !A.atravessaGrade(d.x,d.y,ax,ay,J.grades) && visadaLivre(d.x,d.y,ax,ay);
              d._pelaRota = livre ? 0 : J.t + 2.5;
              if(livre){ d.semGanho = 0; d.melhorDist = undefined; }
            }
            if(d._pelaRota){
              const cl = campoDoLider(J, lider);
              if(cl){ campo = cl; usarCampo = true; ramo = 'atras-do-lider'; }
            }
          }
        }
        /* na bancada ninguém espera o rival vir: vai-se por cima da
           grade, que é a única coisa entre um setor e o outro */
        else if(D.marchaAoInimigo && agressivo(J,d) && setorInimigo(J,d)){
          const s=setorInimigo(J,d);
          campo=A.campoDoPonto('setor:'+s.id, s.x, s.y, J.grades, J.versaoGrades);
          usarCampo=true;
        } else {
          campo=A.campoDaEntrada(d.entrada,J.grades,J.versaoGrades); usarCampo=true;
          const e=D.entradas.find(x=>x.id===d.entrada);
          if(e && U.dist(d.x,d.y,e.x,e.y)<(e.raio||34)){ entrarNoEstadio(J,d); continue; }
        }
      }

      if(PF) marca('md:decisao');
      // rastro de diagnóstico: qual decisão e qual alvo, por disco
      d._ramo = ramo || (recua?'recuo' : usarCampo?'campo' : (d.doJogador&&lider)?'formacao':'inimigo');
      d._alvo = usarCampo?null:[Math.round(ax),Math.round(ay)];

      let dirx,diry;
      if(usarCampo && campo){
        let c=campo.passo(d.x,d.y);
        /* CADA UM NA SUA RAIA (16/11/2026, o dono na bancada da chegada: "os
           bonecos caminham em fila indiana"). O campo aponta, de cada célula,
           pra vizinha mais perto do destino, e todas as linhas dele se juntam
           numa só — o caminho mais curto, colado na quina e no gradil. Quem
           segue o campo ao pé da letra acaba em cima dessa linha, um atrás do
           outro. Agora cada disco tem uma raia, um desvio de lado fixo (de 26
           a 90 px pra um lado ou pro outro, conforme o tamanho do bonde): ele lê o campo no ponto que estaria
           SEM o desvio, e com isso anda em paralelo à linha, do lado dele. A
           raia encolhe perto do destino (no portão cabe um de cada vez), vira
           pro outro lado quando o lado dela é parede, e some no aperto. */
        if(!c.semRota && (c.dx||c.dy)){
          if(d._raia===undefined){
            /* (a largura da faixa cresce com o bonde: uns seis lado a lado num bonde de 35, nunca menos que dois) */
            const h=Math.imul((d._ord||0)+1, 2654435761)>>>0, nb=(J.doBonde=J.doBonde||{});
            const N=nb[d.spawn] || (nb[d.spawn]=J.discos.filter(o=>o.spawn===d.spawn).length);
            d._raia=((h%2001)/1000-1)*Math.max(26, Math.min(90, 10.5*Math.sqrt(N)));
          }
          const al=campo.alvo, falta=al ? hyp(al.x-d.x, al.y-d.y) : 1e9;
          let o=d._raia*Math.min(1, Math.max(0, (falta-60)/150));
          if(Math.abs(o)>3 && campo.dist){
            /* (parede, gradil e grade de pé são células sem distância no próprio campo:
               é por elas que se sabe se um lado está tapado, sem varrer as grades) */
            const nx=-c.dy, ny=c.dx, sg=o<0?-1:1, CELm=A.CEL, COLSm=A.COLS, dd=campo.dist;
            const passa=(x,y)=>{ const cc=Math.floor(x/CELm), rr=Math.floor(y/CELm); if(cc<0||rr<0||cc>=COLSm) return false;
              const v=dd[rr*COLSm+cc]; return v!==undefined && v!==Infinity; };
            if(!passa(d.x+nx*sg*16, d.y+ny*sg*16)) o = passa(d.x-nx*sg*16, d.y-ny*sg*16) ? -o : 0;
            if(o){
              const n=Math.max(1, Math.ceil(Math.abs(o)/CELm)); let ok=true;
              for(let k=1;k<=n && ok;k++) ok=passa(d.x-nx*o*k/n, d.y-ny*o*k/n);
              if(ok){
                const c2=campo.passo(d.x-nx*o, d.y-ny*o);
                if(!c2.semRota && (c2.dx||c2.dy)) c=c2;
              }
            }
          }
        }
        dirx=c.dx; diry=c.dy;
        /* Sem caminho até o portão sem derrubar nada: só então a grade
           vira alvo. Enquanto houver volta, o campo já mandou dar a volta. */
        if(c.semRota){
          let g=null, md=1e9;
          for(const x of J.grades){
            if(x.hp<=0 || x.tipo==='fila') continue;
            const dd=U.dist(d.x,d.y,x.x,x.y);
            if(dd<md){md=dd;g=x;}
          }
          if(g){
            const gx=g.x-d.x, gy=g.y-d.y, gd=hyp(gx,gy)||1;
            dirx=gx/gd; diry=gy/gd;
          }
        }
        if(recua && !d.fugindo){
          const s=D.spawns.find(x=>x.id===d.spawn);
          if(s && U.dist(d.x,d.y,s.x,s.y)<40){dirx=0;diry=0;}
        }
      } else {
        const ddx=ax-d.x, ddy=ay-d.y, dist=hyp(ddx,ddy)||1;
        /* Histerese: chega com 9, só volta a andar depois de 22. Sem as
           duas soleiras ele oscila em cima do limite — para com 8, a
           separação empurra pra 10, anda de novo — e é isso que faz o
           bonde inteiro parecer inquieto parado no lugar. */
        if(d.acomodado && dist>22) d.acomodado=false;
        if(dist<=9) d.acomodado=true;
        if(d.acomodado){
          dirx=0; diry=0; d.melhorDist=undefined; d.semGanho=0;
        } else {
          /* Desistência: se em 0,8 s ele não encostou nem 2 px mais perto,
             o alvo é inalcançável daqui. Para, em vez de empurrar pedra.
             Se o alvo se afasta muito, é porque mudou — recomeça a contar. */
          if(d.melhorDist===undefined || dist<d.melhorDist-2){
            d.melhorDist=dist; d.semGanho=0;
          } else if(dist>d.melhorDist+25){
            d.melhorDist=dist; d.semGanho=0;
          } else {
            d.semGanho=(d.semGanho||0)+dt;
          }
          if(d.semGanho>0.8){dirx=0;diry=0;}
          else {dirx=ddx/dist; diry=ddy/dist;}
        }
      }

      /* quem está de conversa anda devagar: é passeio, não deslocamento */
      const passeio = d.vadiando && !agressivo(J,d) && J.t < d.entraEm;
      /* quem corre atrás corre igual — ver `inimigoFugindo` */
      /* (quem é do bonde do jogador e ficou pra trás aperta o passo até alcançar o líder: os dois andam na mesma
         velocidade, e sem isso quem saiu atrasado chegava na briga depois de o líder já ter caído sozinho) */
      const alcancando = d.doJogador && lider && !d.lider && !d.entrando && !recua && U.dist2(d.x,d.y,lider.x,lider.y) > 100*100;
      const vel=P.velocidade*(d.fugindo||d._cacando||d.fugaBomba?1.25:recua?1.15:passeio?0.5:alcancando?1.22:1);
      if(!dirx && !diry && d.acomodado){
        /* Chegou: para de verdade. Deixar o steering rodando com alvo
           a 8 px mantém micromovimento que, com 60 discos na tela,
           lê como uma multidão inquieta. Quem chegou, chegou. */
        d.vx=0; d.vy=0; d.travado=0;
        continue;
      }
      if(!dirx && !diry){
        /* chegou onde queria: freia e assenta. Decaimento exponencial
           sozinho nunca chega a zero, e o disco fica vibrando de leve —
           com 60 deles na tela isso vira inquietação visível. */
        d.vx*=0.70; d.vy*=0.70;
        if(hyp(d.vx,d.vy)<3.5){d.vx=0; d.vy=0;}
      } else {
        d.vx += (dirx*vel-d.vx)*Math.min(1,dt*6);
        d.vy += (diry*vel-d.vy)*Math.min(1,dt*6);
      }
      if(PF) marca('md:direcao');
      const px=d.x, py=d.y;
      A.mover(d, d.vx*dt, d.vy*dt);
      A.barrarGrades(d,J.grades);
      if(PF) marca('md:mover');
      /* progresso medido na posição real. O retorno do mover mente:
         ele pode "andar" 0,9 px e ser desfeito logo depois por um
         empurrão, e aí o disco nunca é considerado travado. */
      const andou = hyp(d.x-px, d.y-py) > vel*dt*0.25;
      /* quem anda olha pra onde vai */
      if(andou){
        /* a retaguarda recua de frente pro inimigo; o resto olha pra onde vai */
        const olha = d._olhaPara ? rumoPara(d, d._olhaPara) : Math.atan2(d.x-px, d.y-py);
        girarRumo(d, olha, dt, GIRO_ANDANDO); d.viraPara=null;
      }

      /* Rede de segurança: se nem deslizando nem contornando ele saiu
         do lugar, larga o steering e vai direto pela célula que o campo
         de fluxo aponta. Melhor andar torto que ficar parado na borda. */
      if(andou){ d.travado=0; }
      else {
        d.travado=(d.travado||0)+dt;
        if(d.travado>0.45){
          const guia = campo || A.campoDaEntrada(d.entrada,J.grades,J.versaoGrades);
          const st=guia.passo(d.x,d.y);
          if(st.dx||st.dy){
            d.vx=st.dx*vel; d.vy=st.dy*vel;
            A.mover(d, st.dx*vel*dt*1.6, st.dy*vel*dt*1.6);
          }
          /* FUGA EMPERRADA TROCA DE SAÍDA (correção do dono,
             24/08/2026): quase um segundo parado a caminho de uma
             saída é a saída entupida — cordão de PM, aglomeração,
             tanto faz. Este disco risca ELA do mapa por 5s e a
             `rotaDeFuga` escolhe outra no quadro seguinte; se não
             existir outra, a própria rotaDeFuga volta pra riscada.
             O teletransporte de 2s continua embaixo, de rede final. */
          if(d.fugindo && d.travado>0.9 && d._fugaChave){
            d.fugaEvita = {chave:d._fugaChave, ate:J.t+5};
            d.travado = 0.5;
          }
          if(d.travado>2.0){
            const q=A.pontoLivreMaisProximo(d.x,d.y,d.r);
            d.x=q.x; d.y=q.y; d.vx=d.vy=0; d.travado=0;
          }
        }
      }
    }
  }

  /* =======================================================
     CORRER DA BOMBA
     A bomba caiu perto e o pavio está aceso. A saída é pra fora do
     raio E na direção oposta ao rival — quem sai correndo pra cima de
     quem tacou não sai da área, sai da briga. Primeiro tenta a soma
     das duas direções; se dá em parede, só pra longe do rival; se
     ainda dá em parede, só pra longe da bomba. `ox/oy` é de onde a
     bomba saiu, e serve de rival quando não se vê nenhum.
     ======================================================= */
  const FOLGA_BOMBA = 16;
  function fugirDaBomba(J, d){
    let bomba=null, md=1e9;
    for(const p of J.projeteis){
      if(p.tipo!=='bomba' || !p.noChao || !inimigos(p.lado,d.lado)) continue;
      const q=U.dist(d.x,d.y,p.x,p.y);
      if(q < RAIO_BOMBA+FOLGA_BOMBA && q<md){ md=q; bomba=p; }
    }
    if(!bomba){ d.bombaVista=null; return null; }
    /* NINGUÉM VÊ A BOMBA NA HORA. Leva de 0,2 a 0,6 s pra perceber que
       aquilo no chão é uma bomba — e quem está no meio da troca de socos
       demora mais. Sem isto, com 1 a 1,5 s de pavio, TODO MUNDO saía do
       raio (medido: zero atingidos em seis bombas em cima de sete
       juntos) e a bomba virava só barulho. */
    if(d.bombaVista!==bomba){
      d.bombaVista=bomba;
      d.reageBombaEm = J.t + U.entre(0.2,0.6) + (J.t - d.frenteEm < 0.5 ? 0.3 : 0);
    }
    if(J.t < d.reageBombaEm) return null;
    let rx=bomba.ox, ry=bomba.oy, mr=1e9;
    for(const o of porPerto(J,d.x,d.y,260)){
      if(!o.vivo || !inimigos(d.lado,o.lado)) continue;
      const q=U.dist2(d.x,d.y,o.x,o.y);
      if(q<mr){ mr=q; rx=o.x; ry=o.y; }
    }
    const norma = (x,y)=>{ const l=hyp(x,y); return l<1e-3 ? null : [x/l,y/l]; };
    const nb = norma(d.x-bomba.x, d.y-bomba.y) || norma(Math.cos(d.rumo), -Math.sin(d.rumo)) || [1,0];
    const nr = norma(d.x-rx, d.y-ry) || nb;
    const opcoes = [norma(nb[0]+1.3*nr[0], nb[1]+1.3*nr[1]) || nr, nr, nb,
                    [nb[1],-nb[0]], [-nb[1],nb[0]]];
    const r = A.raioMalha(d.r);
    for(const o of opcoes)
      if(A.livrePara(d.x+o[0]*36, d.y+o[1]*36, r)) return {bomba, dx:o[0], dy:o[1]};
    return {bomba, dx:nb[0], dy:nb[1]};
  }

  /* O POSTO DA RETAGUARDA. Na linha do inimigo mais perto até mim,
     a uma distância que é de cada um — de 55 px (colado nas costas de
     quem está brigando) a 170 (o mais assustado) — e um tanto pro
     lado. Com todo mundo a exatos 130 px saía um arco perfeito em
     volta do inimigo, que lia como fila e não como aglomeração (foto
     do dono, 05/09/2026). A distância e o desvio são sorteados de
     novo a cada 3 a 8 s: gente parada atrás de briga dá um passo pra
     frente, volta, troca de lugar. */
  const RAIO_VISTA_RETAGUARDA = 260;
  function postoDaRetaguarda(J, d, visto){
    if(J.t >= d.recuoAte){
      d.recuo = U.entre(55, 170); d.desvio = U.entre(-60, 60);
      d.recuoAte = J.t + U.entre(3, 8);
    }
    const dx=d.x-visto.x, dy=d.y-visto.y, l=hyp(dx,dy)||1;
    /* mais perto que o posto: fica onde está, de frente pra ele */
    if(l <= d.recuo){ d.viraPara = rumoPara(d, visto); return {x:d.x, y:d.y}; }
    const ux=dx/l, uy=dy/l;
    let x=visto.x+ux*d.recuo - uy*d.desvio, y=visto.y+uy*d.recuo + ux*d.desvio;
    if(!A.livrePara(x,y,A.raioMalha(d.r))){
      const q=A.pontoLivreMaisProximo(x,y,d.r);
      /* o vão livre pode estar do lado de lá do inimigo: nesse caso fica */
      if(U.dist(q.x,q.y,visto.x,visto.y) >= l*0.9) { x=q.x; y=q.y; }
      else { x=d.x; y=d.y; }
    }
    return {x,y};
  }

  /* Anda um pouco, para um pouco, sempre em volta do próprio ponto.
     O alvo é sorteado dentro do raio a cada troca, e a parada é o que
     tira a cara de formiga em fila — gente esperando jogo fica em roda,
     não andando em linha reta o tempo todo. */
  function vadiar(J, d){
    if(d.vagoAte===undefined || J.t > d.vagoAte){
      d.vagoParado = !d.vagoParado;
      d.vagoAte = J.t + (d.vagoParado ? U.entre(2,6) : U.entre(1.5,4));
      if(!d.vagoParado){
        const s=D.spawns.find(x=>x.id===d.spawn)||D.spawns[0];
        const a=U.rng()*Math.PI*2, r=U.entre(20, P.raioVadiagem);
        const q=A.pontoLivreMaisProximo(s.x+Math.cos(a)*r, s.y+Math.sin(a)*r, d.r);
        d.vagoX=q.x; d.vagoY=q.y;
      }
    }
    if(d.vagoParado || d.vagoX===undefined){ d.vagoX=d.x; d.vagoY=d.y; }
  }

  const camposSpawn={};
  function campoDoSpawn(s){
    if(!camposSpawn[s.id]) camposSpawn[s.id]=A.criarCampo(s.x,s.y);
    return camposSpawn[s.id];
  }

  /* =======================================================
     MARCHAR PRO SETOR DO RIVAL (arquibancada)
     Nos arredores quem veio disposto tem um bonde com alvo sorteado;
     na briga de rua os dois lados nascem colados e a hostilidade
     resolve tudo. Na bancada não é nem uma coisa nem outra: os setores
     nascem a 900 px um do outro e cercados de grade, e sem uma ordem
     de marcha cada disco andava pro PRÓPRIO túnel — a briga que o
     clima abriu terminava com zero baixas e o relógio correndo à toa
     (medido: 0 de 31 módulos tocados em 20 s).

     Marcha-se pro setor rival mais perto que ainda tem gente de pé,
     porque setor vazio é marchar pra parede.
     ======================================================= */
  function setoresDePe(J){
    if(J._setoresT === J.t && J._setoresPe) return J._setoresPe;
    const m={};
    for(const o of J.discos)
      if(o.vivo && !o.fugindo && !o.entrou) m[o.spawn]=(m[o.spawn]||0)+1;
    J._setoresPe=m; J._setoresT=J.t;
    return m;
  }
  function setorInimigo(J, d){
    const pe=setoresDePe(J);
    let melhor=null, md=1e9;
    for(const s of D.spawns){
      if(!inimigos(d.lado, s.lado) || !pe[s.id]) continue;
      const q=U.dist2(d.x,d.y,s.x,s.y);
      if(q<md){md=q; melhor=s;}
    }
    return melhor;
  }

  /* =======================================================
     DEBANDADA: SAIR DA CENA
     Quem debanda não recua pro spawn e fica parado ali — corre
     até sumir. O destino é a boca de rua mais perto, lida da
     malha por arredores.js, então cai sempre em cima de rua.

     Nos arredores é diferente e de propósito: ali não se corre
     pra rua, se entra pro estádio. A cena não tem id (é a
     padrão) e é a única assim, o que serve de teste.
     ======================================================= */
  const fugaPelaEntrada = ()=> !D.id || D.id === 'arredores';

  /* Um campo de fluxo por boca de rua, e todos respeitando a grade:
     cerca de CT e cordão de PM fecham caminho de verdade, e um campo
     que os ignora manda o bonde empurrar o alambrado pra sempre.
     Custa uma varredura por boca, então só se constrói quando alguém
     debanda — e se refaz quando uma grade cai. */
  /* O CORDÃO DA PM TAMBÉM É PAREDE NA FUGA (correção do dono,
     24/08/2026, vídeo da arquibancada): a rota de fuga contornava
     grade mas atravessava policial — que fisicamente não se atravessa
     (`separar`). O disco escolhia o corredor do cordão e ficava a
     cena inteira empurrando PM, parado. Cada saída ganhou DOIS
     campos: `desvia`, que trata PM viva como parede e dá a volta no
     cordão, e `campo`, o antigo, só com grades — o plano B de quando
     a única rota passa por cima da PM mesmo. Como a PM anda (carga,
     reforço), o cache expira a cada 1,2s além de expirar com grade
     caída. */
  let cacheFuga = {versao:-1, ate:-1, lista:null, saidaDe:null};
  function camposDeFuga(J){
    if(cacheFuga.versao !== J.versaoGrades || J.t > cacheFuga.ate)
      cacheFuga = {versao:J.versaoGrades, ate:J.t + 1.2, lista:null, saidaDe:null};
    if(!cacheFuga.lista){
      const bloq = A.celulasDeGrades(J.grades);
      const comPM = A.celulasDeDiscos(J.policiais.filter(p=>p.vivo), 12, bloq);
      cacheFuga.lista = A.fugas.map(f=>({f, chave:f.x+'|'+f.y,
        desvia:A.criarCampo(f.x, f.y, comPM),
        campo: A.criarCampo(f.x, f.y, bloq)}));
    }
    return cacheFuga.lista;
  }

  /* QUEM CORRE, CORRE PRO LADO CONTRÁRIO AO DE QUEM ESTÁ VINDO
     (régua do dono, 17/09/2026)

     A fuga escolhia a boca mais PERTO — e, desde 09/09, a entrada por
     onde o bonde chegou. Nenhuma das duas olha onde está o atacante:
     quando o outro bonde desce por cima vindo do lado do nosso spawn,
     a debandada corria PRA DENTRO deles, e o que era fuga virava mais
     uma leva de caído. Agora toda boca é medida pelo rumo: o cosseno
     entre "daqui pra saída" e "daqui pro inimigo". Perto de +1 a saída
     é passar por dentro deles; perto de −1 é o lado oposto, que é o que
     se quer. Boca com rumo acima de `FUGA_PRA_CIMA` só entra em campo
     quando não sobrou nenhuma outra com rota — correr pro lado errado
     ainda é melhor do que ficar parado apanhando.

     O centro do inimigo é o dos que ainda estão DE PÉ: se os dois
     bondes correram, o que importa é de onde veio a pressão, e quem
     também está fugindo não empurra ninguém. */
  const FUGA_PRA_CIMA = 0.2;
  let cacheInimigo = {t:-1, por:null};
  function centroDoInimigo(J, lado){
    if(cacheInimigo.t !== J.t) cacheInimigo = {t:J.t, por:{}};
    if(cacheInimigo.por[lado] !== undefined) return cacheInimigo.por[lado];
    const outros = J.discos.filter(d=>d.vivo && !d.sumiu && d.lado !== lado);
    const dePe = outros.filter(d=>!d.fugindo);
    const lista = dePe.length ? dePe : outros;
    const c = lista.length
      ? {x: lista.reduce((a,d)=>a+d.x,0)/lista.length,
         y: lista.reduce((a,d)=>a+d.y,0)/lista.length} : null;
    cacheInimigo.por[lado] = c;
    return c;
  }
  /* −1 = a saída fica no lado oposto ao inimigo; +1 = é atravessá-los */
  function rumoAoInimigo(x, y, alvo, inimigo){
    if(!inimigo || !alvo) return -1;
    const ax = alvo.x - x, ay = alvo.y - y;
    const ix = inimigo.x - x, iy = inimigo.y - y;
    const na = hyp(ax, ay), ni = hyp(ix, iy);
    if(na < 1 || ni < 1) return 0;
    return (ax*ix + ay*iy) / (na*ni);
  }

  /* CADA LADO FOGE PRA UM CANTO (correção do dono, 24/08/2026).
     Quando os DOIS bondes correm, os dois escolhiam a mesma boca — a
     mais perto — e a tela mostrava caçador e caça fugindo abraçados
     pela mesma rua. Agora cada lado em fuga tem a SUA saída: a mais
     perto do centro do bonde; se os dois escolherem a mesma e houver
     outra com rota, o lado que debandou POR ÚLTIMO pega a segunda —
     quem quebrou primeiro já estava correndo, não muda de rua no meio.
     Com uma boca só, fica todo mundo nela mesmo: porta é porta. */
  function saidasPorLado(J){
    const lista = camposDeFuga(J);
    if(cacheFuga.saidaDe) return cacheFuga.saidaDe;
    const saida = {};
    const lados = ['mandante','visitante'].filter(l=>
      J.discos.some(d=>d.vivo && !d.sumiu && d.fugindo && d.lado===l));
    const escolha = {};
    for(const l of lados){
      const fugindo = J.discos.filter(d=>d.vivo && !d.sumiu && d.fugindo && d.lado===l);
      const cx = fugindo.reduce((s,d)=>s+d.x,0)/fugindo.length;
      const cy = fugindo.reduce((s,d)=>s+d.y,0)/fugindo.length;
      /* SÓ BOCA COM ROTA entra na fila do lado — e a rota que vale é a
         que DESVIA da PM: escolher a boca mais perto sem olhar o
         cordão devolvia o bonde pro corredor tampado (regressão pega
         pelo fuga-cordao). Sem nenhuma desviável, vale a de grades;
         sem nenhuma, o lado fica sem preferência e cada disco se vira. */
      /* a mais perto ENTRE AS QUE NÃO VÃO PRA CIMA DELES: as outras
         caem pro fim da fila e só servem de último recurso */
      const ini = centroDoInimigo(J, l);
      const praCima = o => rumoAoInimigo(cx, cy, o.f, ini) >= FUGA_PRA_CIMA;
      const fila = lista.slice().sort((a,b)=>
        (praCima(a)?1:0) - (praCima(b)?1:0) ||
        U.dist2(cx,cy,a.f.x,a.f.y) - U.dist2(cx,cy,b.f.x,b.f.y));
      const passa = o => !o.desvia.passo(cx,cy).semRota;
      const passaGrade = o => !o.campo.passo(cx,cy).semRota;
      escolha[l] = fila.filter(passa);
      if(!escolha[l].length) escolha[l] = fila.filter(passaGrade);
      saida[l] = escolha[l][0] ? escolha[l][0].chave : null;
    }
    if(lados.length === 2 && lista.length > 1 &&
       saida[lados[0]] && saida[lados[0]] === saida[lados[1]]){
      /* quem debandou por último cede a boca */
      const ordem = lados.slice().sort((a,b)=>
        (J.correuEm && J.correuEm[a] || 0) - (J.correuEm && J.correuEm[b] || 0));
      const cede = ordem[1];
      const alt = escolha[cede].find(o=>o.chave !== saida[ordem[0]]);
      if(alt) saida[cede] = alt.chave;
    }
    cacheFuga.saidaDe = saida;
    return saida;
  }

  /* A saída mais perto QUE TEM CAMINHO. Sem o teste de rota, o disco
     escolhe a boca do outro lado do muro e vai morrer de empurrar
     parede — foi o que travou dez discos no CT e onze nos arredores.
     A ordem de preferência é: rota que DESVIA da PM pra qualquer
     saída (a mais perto), depois rota que passa pela PM (plano B),
     sempre pulando a saída que este disco marcou como emperrada
     (`fugaEvita`, ver o movimento) enquanto a marca vale. */
  function rotaDeFuga(J, d){
    /* O PONTO DE FUGA É O SPAWN (pedido do dono, 09/09/2026): quem
       debanda corre pra entrada por onde chegou, em toda cena; só cai
       nas outras bocas se dali não houver rota */
    const ini = centroDoInimigo(J, d.lado);
    {
      const e = D.entradas.find(x=>x.id===d.entrada) ||
                D.entradas.find(x=>x.lado===d.lado);
      /* a entrada de origem continua sendo a primeira escolha — mas só
         enquanto voltar por ela não for entrar no meio deles */
      /* ...e só se ela fica na PONTA da cena (pedido do dono, 30/09/2026):
         entrada no miolo (a piscina da casa de praia, a porta do bar)
         fazia o boneco sumir no meio do cenário. Nos arredores o
         portão do estádio segue valendo — ali sumir é entrar no jogo */
      const naPonta = e && (fugaPelaEntrada() || e.x <= 60 || e.y <= 60 ||
                            e.x >= A.W - 60 || e.y >= A.H - 60);
      if(naPonta && rumoAoInimigo(d.x, d.y, e, ini) < FUGA_PRA_CIMA){
        const c = A.campoDaEntrada(e.id, J.grades, J.versaoGrades);
        if(!c.passo(d.x,d.y).semRota)
          return {destino:{x:e.x, y:e.y, raio:e.raio||34, entrada:e.id}, campo:c};
      }
    }
    const evita = (d.fugaEvita && d.fugaEvita.ate > J.t) ? d.fugaEvita.chave : null;
    /* a boca do MEU lado primeiro: é o que separa as duas debandadas */
    const minha = saidasPorLado(J)[d.lado] || null;
    const acha = (qualCampo, pulaEvitada, soDoLado, soContraria)=>{
      let melhor=null, md=Infinity;
      for(const o of camposDeFuga(J)){
        if(pulaEvitada && o.chave === evita) continue;
        if(soDoLado && o.chave !== minha) continue;
        if(soContraria && rumoAoInimigo(d.x, d.y, o.f, ini) >= FUGA_PRA_CIMA) continue;
        const c = o[qualCampo];
        if(c.passo(d.x,d.y).semRota) continue;
        const q=U.dist2(d.x,d.y,o.f.x,o.f.y);
        if(q<md){md=q; melhor={destino:o.f, campo:c, chave:o.chave};}
      }
      return melhor;
    };
    /* a boca do lado só vale enquanto ela desvia do cordão: se daqui
       deste disco só se chega nela empurrando PM, cai na régua normal */
    /* primeiro o que foge DELES; a boca pra cima do inimigo é o último
       recurso, quando nenhuma outra tem rota */
    const r = (minha && minha !== evita && acha('desvia', false, true)) ||
              acha('desvia', !!evita, false, true) ||
              acha('campo',  !!evita, false, true) ||
              acha('desvia', !!evita) || acha('campo', !!evita) ||
              (evita && (acha('desvia', false) || acha('campo', false))) || null;
    if(r) d._fugaChave = r.chave;
    return r;
  }
  /* usada pelos testes e pelo editor: só o destino, sem o campo */
  function alvoDeFuga(J, d){ const r=rotaDeFuga(J,d); return r && r.destino; }

  function sumir(J,d){
    if(d.sumiu) return;
    d.sumiu=true; d.vx=d.vy=0;
    J.sumiram[d.lado]=(J.sumiram[d.lado]||0)+1;
  }

  /* ---------- polícia ---------- */
  function procurandoConflito(J,d){
    if(!d.vivo||d.fugindo||d.entrou) return false;
    if(recuando(J, d.lado)) return false;
    /* levou cassetete de ronda: sai de perto da PM por uns segundos */
    if(d.dispersa > J.t) return false;
    return d.hostil>0;
  }

  function moverPoliciais(J,dt){
    const buracos=J.grades.filter(g=>g.hp<=0);
    for(const p of J.policiais){
      if(!p.vivo) continue;
      p.cooldown=Math.max(0,p.cooldown-dt);
      p.golpe=Math.max(0,(p.golpe||0)-dt);   // o cassetete, só pra cena de perto
      let ax,ay,vel=54;

      if(p.carga){
        /* O ALVO DA CARGA É REFEITO A CADA 15 QUADROS (medição de
           17/09/2026): a conta varre todos os discos hostis com uma
           vizinhança cada — por policial, por quadro. Um quarto de
           segundo de atraso na escolha não muda a carga. */
        /* A LINHA CARREGA JUNTA (12/11/2026): o alvo é um só pra tropa
           inteira, e cada um toma o seu lugar na linha, de través ao
           rumo — a briga é empurrada pra um lado só */
        let alvo = J._alvoCarga;
        if(!alvo || !procurandoConflito(J,alvo) || J.t >= (J._alvoCargaEm||0)){
          alvo = J._alvoCarga = alvoDaCarga(J,p); J._alvoCargaEm = J.t + 0.25;
        }
        if(alvo){
          const q = hyp(alvo.x-p.x, alvo.y-p.y) || 1, lugar = ((J.policiais.indexOf(p) % 7) - 3) * 15;
          const perto = q < 60 ? q/60 : 1;      // colado no alvo, a linha fecha em cima dele
          ax = alvo.x + (-(alvo.y-p.y)/q)*lugar*perto; ay = alvo.y + ((alvo.x-p.x)/q)*lugar*perto; vel=96;
        } else {ax=p.postoX;ay=p.postoY;vel=76;}
        for(const d of porPerto(J,p.x,p.y,40)){
          if(!procurandoConflito(J,d)) continue;
          if(U.dist(d.x,d.y,p.x,p.y)>d.r+p.r+8) continue;
          if(p.cooldown>0) break;
          /* a guarnição da viatura dispersa, não massacra: cassetete de
             ronda (1×, a cada 2 s); o 1,4× é da tropa de choque */
          p.cooldown=p.daViatura?2.0:1.25;
          d.hp-=P.forcaPM*P.dano*(p.daViatura?1:1.4); d.atordoado=1.0; d.tremor=6;
          if(p.hpMax<380) d.dispersa=J.t+3; d._pm=p;
          d.apanhou=0.5; p.golpe=0.3; levouDe(J, d, p);
          if(d.hp<=0) prender(J,d);
          break;
        }
      } else if(buracos.length){
        let alvo=buracos[0], md=1e9;
        for(const b of buracos){const dd=U.dist(b.x,b.y,p.x,p.y); if(dd<md){md=dd;alvo=b;}}
        ax=alvo.x; ay=alvo.y; vel=64;
      } else {
        /* o posto anda com a linha (degraus 2 e 3) e vira o bloco quando
           a PM está acuada */
        const av = J.pmAvanco || 0, dir = J.pmDir;
        const ex = J.pmAcuada && J.pmBloco ? J.pmBloco.x + (p.postoX-J.pmBloco.x)*0.25 : p.postoX + (dir ? dir.x*av : 0);
        const ey = J.pmAcuada && J.pmBloco ? J.pmBloco.y + (p.postoY-J.pmBloco.y)*0.25 : p.postoY + (dir ? dir.y*av : 0);
        const guia = J.pmAcuada ? 34 : 80;
        let perto=null, pd=1e9;
        for(const d of porPerto(J,p.x,p.y,80)){
          if(!procurandoConflito(J,d)) continue;
          const dd=U.dist(d.x,d.y,p.x,p.y);
          if(dd>=80||dd>=pd) continue;
          // atrás da grade não se persegue: o cordão é pra ser segurado
          if(A.atravessaGrade(p.x,p.y,d.x,d.y,J.grades)) continue;
          pd=dd; perto=d;
        }
        if(perto){
          ax=perto.x; ay=perto.y; vel=70;
          const fx=ax-ex, fy=ay-ey, f=hyp(fx,fy);
          if(f>guia){ax=ex+fx/f*guia; ay=ey+fy/f*guia;}
          if(p.cooldown<=0 && pd<perto.r+p.r+8){
            p.cooldown=2.0;
            perto.hp-=P.forcaPM*P.dano; perto.atordoado=0.6; perto.tremor=5;
            perto.dispersa=J.t+3; perto._pm=p;
            perto.apanhou=0.5; p.golpe=0.3; levouDe(J, perto, p);
            if(perto.hp<=0) prender(J,perto);
          }
        } else if(p.algema && !J.pmAcuada){
          /* ninguém pra enfrentar: vai algemar quem ficou no chão */
          ax=p.algema.d.x; ay=p.algema.d.y; vel=64;
        } else {
          ax=ex; ay=ey+(av>4||J.pmAcuada ? 0 : Math.sin(J.t*0.55+p.giro)*26); vel=av>4?52:42;
        }
      }

      const dx=ax-p.x, dy=ay-p.y, dist=hyp(dx,dy)||1;
      if(dist>6){
        p.vx=dx/dist*vel; p.vy=dy/dist*vel;
        const andou=A.mover(p, p.vx*dt, p.vy*dt);
        A.barrarGrades(p, J.grades);
        // empacou tentando alcançar algo inalcançável: volta pro posto
        p.travado = andou ? 0 : (p.travado||0)+dt;
        if(p.travado>1.0){
          const v=A.pontoLivreMaisProximo(p.postoX,p.postoY,p.r);
          const bx=v.x-p.x, by=v.y-p.y, bd=hyp(bx,by)||1;
          A.mover(p, bx/bd*vel*dt, by/bd*vel*dt);
          if(p.travado>2.5){p.x=v.x; p.y=v.y; p.travado=0;}
        }
      } else {p.vx=p.vy=0; p.travado=0;}
    }
    const vv=J.policiais.filter(p=>p.vivo);
    for(let i=0;i<vv.length;i++)for(let j=i+1;j<vv.length;j++){
      const a=vv[i],b=vv[j],dx=b.x-a.x,dy=b.y-a.y;
      const d=hyp(dx,dy)||0.01, min=a.r+b.r;
      if(d<min){const e=(min-d)/2,nx=dx/d,ny=dy/d;a.x-=nx*e;a.y-=ny*e;b.x+=nx*e;b.y+=ny*e;}
    }
  }

  function alvoDaCarga(J,p){
    let melhor=null, melhorN=-1;
    for(const d of J.discos){
      if(!procurandoConflito(J,d)) continue;
      if(A.atravessaGrade(p.x,p.y,d.x,d.y,J.grades)) continue;
      let n=0;
      for(const o of porPerto(J,d.x,d.y,70))
        if(procurandoConflito(J,o)&&U.dist(o.x,o.y,d.x,d.y)<70) n++;
      const nota=n-U.dist(d.x,d.y,p.x,p.y)/90;
      if(nota>melhorN){melhorN=nota;melhor=d;}
    }
    return melhor;
  }

  /* ---------- contatos ---------- */
  /* =======================================================
     BATER, DEFENDER, ESQUIVAR
     O soco é um evento: 0,36 s de golpe, impacto aos 0,15. O alvo é
     quem estava na frente e ao alcance quando o golpe saiu, e tem de
     continuar na frente e ao alcance na hora do impacto — quem deu
     um passo pra trás não leva. Quem está DEFENDENDO de frente pro
     golpe esquiva de 3 em 4 e leva um terço do quarto. Sem ninguém
     na frente o golpe sai no ar mesmo (é o jogador apertando Q).
     O dano por golpe é a mesma régua de antes (força contra defesa)
     vezes 0,55: com um golpe a cada ~0,6 s dá o dano por segundo
     que o contato contínuo dava.
     ======================================================= */
  /* O QUE CADA CARGO SABE (dono, 06/09/2026): novato só bate e
     defende; componente chuta; linha de frente chuta, agarra e dá o
     contragolpe; diretoria (e o líder) tudo. Sem ficha, a força diz. */
  const PERFIS = {
    novato:     {chuta:false, agarra:false, contra:false},
    componente: {chuta:true,  agarra:false, contra:false},
    frente:     {chuta:true,  agarra:true,  contra:true},
    diretoria:  {chuta:true,  agarra:true,  contra:true}
  };
  function perfilDe(d){
    if(d.lider) return PERFIS.diretoria;
    const c = d.cargo || (d.forca>=10 ? 'frente' : d.forca>=5 ? 'componente' : 'novato');
    return PERFIS[c] || PERFIS.novato;
  }
  const DUR_GOLPE = 0.36, IMPACTO_EM = 0.15, CD_GOLPE = 0.18;
  /* sem bloqueio nem esquiva, cada golpe entra: o dano por golpe cai
     10% (10×14 no bairro: 55 s com defesa, uns 45 s sem; medido em
     16/10/2026) */
  const DANO_SEM_DEFESA = 0.9;
  const DUR_AGARRAO = 0.5, IMPACTO_AGARRAO = 0.22;
  /* O CHUTE (pedido do dono, 06/09/2026): uma parte dos golpes — do Q
     e da IA — sai de perna. É mais lento (dá mais tempo de ver vindo
     e defender), bate mais forte, e SE ENTRA derruba: o atingido vai
     ao chão e leva uns segundos pra levantar. Quem apanha no chão não
     levanta mais. Defendido (não esquivado) o chute só machuca, não
     derruba. Em cima de quem já está no chão ninguém chuta: é soco. */
  const DUR_CHUTE = 0.58, IMPACTO_CHUTE = 0.28, CD_CHUTE = 0.42;
  /* UM SEGUNDO NO CHÃO (régua do dono, 06/09/2026): derrubado que não
     apanhou no chão levanta em 1 s. Quem apanha lá embaixo vira
     `noChao` e fica esperando socorro — isso não mudou. */
  const QUEDA_MIN = 1.0, QUEDA_MAX = 1.0;
  /* apanhou no chão: levanta 2 s depois do último golpe (dono, 07/09/2026) */
  const NO_CHAO_LEVANTA = 2.0;
  /* o ferido fica no chão CAIDO_FICA s, esvanece por CAIDO_SOME s e some */
  const CAIDO_FICA = 3.0, CAIDO_SOME = 1.5, CAIDO_SOME_EM = CAIDO_FICA + CAIDO_SOME;
  function alcanceDe(a,b){ return a.r+b.r+9; }
  function alvoNaFrente(J, a, soDePe){
    let melhor=null, md=1e9, chao=null, mc=1e9;
    for(const b of porPerto(J,a.x,a.y,a.r+(J._raioMax||8)+10)){
      if(a===b||!b.vivo||!inimigos(a.lado,b.lado)) continue;
      const q=U.dist(a.x,a.y,b.x,b.y);
      if(q>alcanceDe(a,b) || !naFrente(a,b)) continue;
      /* quem está de pé vem antes de quem está no chão */
      if(b.derrubado>0){ if(q<mc){ mc=q; chao=b; } continue; }
      if(q<md){ md=q; melhor=b; }
    }
    return melhor || (soDePe ? null : chao);
  }
  function podeBater(J,d){
    return d.vivo && !d.ataque && J.t>=d.cdBater && d.defendendo<=0 && d.derrubado<=0 && !d.seguradoPor &&
           !d.fugindo && d.atordoado<=0 && !d.fugaBomba && !d.entrando && !d.preso &&
           !(d.gas > J.t) && !(d.hesita > J.t && !d.lider);
  }
  function bater(J,d,tipo){
    /* o jogador apertou de novo com o braço ainda indo: guarda o golpe
       pro fim deste (a sequência sai sem buraco) */
    if(d.lider && d.doJogador && d.ataque && d.ataque.tipo!=='agarrar' && d.ataque.t > d.ataque.impacto*0.5){ d.filaGolpe = true; return false; }
    if(!podeBater(J,d)) return false;
    const pf = perfilDe(d);
    /* segurando alguém: o golpe é a joelhada nele, e sempre entra */
    if(d.segurando){
      const b = d.segurando;
      d.ataque = {t:0, dur:0.42, impacto:0.2, tipo:'joelhada', alvo:b, bateu:false};
      d.golpe = 0.42; d.hostil = 3.0; d._alvo = b; d.golpesDados++;
      return true;
    }
    /* o boneco do jogador mira sozinho: vira pro inimigo mais perto ao
       alcance e o golpe entra (ver `alvoDoJogador`) */
    const meu = d.lider && d.doJogador;
    const b = meu ? alvoDoJogador(J,d) : alvoNaFrente(J,d);
    if(meu && b) d.rumo = rumoPara(d,b);
    if(!tipo) tipo = (pf.chuta && U.rng() < d.chutador && !(b && b.derrubado>0)) ? 'chute' : 'soco';
    const chute = tipo==='chute';
    /* A SEQUÊNCIA (dono, 16/10/2026): golpe emendado em menos de 0,7 s
       é o próximo da série — o desenho faz jab, direto, gancho */
    d.serie = J.t - (d.fimGolpe||-9) < 0.7 ? (d.serie||0) + 1 : 0;
    d.ataque = {t:0, dur: chute?DUR_CHUTE:DUR_GOLPE, impacto: chute?IMPACTO_CHUTE:IMPACTO_EM, tipo, alvo:b, bateu:false, serie:d.serie, meu};
    d.golpe = d.ataque.dur; d.hostil = 3.0; d._alvo = b; d.golpesDados++;
    if(b){ b.linha='frente'; }
    return true;
  }
  /* O ALVO DO JOGADOR (dono, 16/10/2026: "o meu boneco precisa dar dano
     sempre que for bater em alguém"): o inimigo de pé mais perto até
     1,8 vez o alcance, de qualquer lado — o boneco vira pra ele no
     ato. Sem ninguém de pé, quem está no chão. */
  const ALCANCE_JOGADOR = 1.8;
  function alvoDoJogador(J, a){
    let melhor=null, md=1e9, chao=null, mc=1e9;
    for(const b of porPerto(J,a.x,a.y,(a.r+(J._raioMax||8)+9)*ALCANCE_JOGADOR)){
      if(a===b||!b.vivo||!inimigos(a.lado,b.lado)) continue;
      const q=U.dist(a.x,a.y,b.x,b.y);
      if(q>alcanceDe(a,b)*ALCANCE_JOGADOR) continue;
      if(b.derrubado>0){ if(q<mc){ mc=q; chao=b; } continue; }
      if(q<md){ md=q; melhor=b; }
    }
    return melhor || chao;
  }
  /* A DEFESA SAIU DO JOGO (dono, 16/10/2026: "tirando a opção de
     defender do jogo"): ninguém mais bloqueia, esquiva ou dá
     contragolpe. Os dois nomes ficam como casca vazia pra quem ainda
     chama. A ficha de defesa continua: segura dano e vira HP. */
  function defender(){ return false; }
  /* CONTRAGOLPE: soltar o E (ou o botão) na hora do golpe vindo — até
     0,16 s antes do impacto — esquiva na certa e abre 0,6 s pra um soco
     mais rápido (0,28 s), mais forte (1,8×) e que não se defende. Só
     quem tem o perfil (linha de frente, diretoria, líder). */
  function soltarDefesa(){}

  /* AGARRAR (tecla F): pega quem está na frente de pé. Entra com
     0,5 + (força − defesa)/40 (20% a 85%); segurado, o outro não bate,
     não defende e leva 1,5× de quem chegar — e quem segura só dá
     joelhada nele e leva 1,3× dos outros. Solta em 1,6–2,4 s (menos se
     é mais fraco), se levar um golpe de 9+ ou se alguém cair. */
  function podeAgarrar(J,d){
    return podeBater(J,d) && !d.segurando && J.t>=d.cdAgarrar && perfilDe(d).agarra;
  }
  function agarrar(J,d){
    if(!podeAgarrar(J,d)) return false;
    const meu = d.lider && d.doJogador;
    let b = meu ? alvoDoJogador(J,d) : alvoNaFrente(J,d,true);
    if(b && b.derrubado>0) b = null;
    if(!b || b.seguradoPor || b.segurando) return false;
    if(meu) d.rumo = rumoPara(d,b);
    d.ataque = {t:0, dur:DUR_AGARRAO, impacto:IMPACTO_AGARRAO, tipo:'agarrar', alvo:b, bateu:false};
    d.golpe = DUR_AGARRAO; d.hostil = 3.0; d._alvo = b;
    return true;
  }
  function resolverAgarrao(J,a,b){
    a.cdAgarrar = J.t + 1.0;
    if(!b || !b.vivo || b.derrubado>0 || b.seguradoPor || b.segurando) return;
    const meu = a.lider && a.doJogador;
    if(U.dist(a.x,a.y,b.x,b.y) > alcanceDe(a,b)*(meu ? ALCANCE_JOGADOR : 1.25) || (!meu && !naFrente(a,b))) return;
    /* MAIS EFETIVO (dono, 16/10/2026): entra com 0,75 + (força −
       defesa)/40, de 55% a 95%, e segura de 2,4 a 3,4 s */
    const chance = U.limitar(0.75 + (a.forca - b.defesa)/40, 0.55, 0.95);
    if(U.rng() > chance){ b.esquivou = 0.3; return; }
    a.segurando = b; b.seguradoPor = a;
    a.seguraAte = J.t + U.entre(2.4, 3.4) * (a.forca >= b.forca ? 1 : 0.8);
    /* puxa pra perto: os dois colados */
    { const q = U.dist(a.x,a.y,b.x,b.y)||1, cola = a.r+b.r+2;
      if(q > cola){ A.mover(b, (a.x-b.x)/q*(q-cola), (a.y-b.y)/q*(q-cola)); A.barrarGrades(b,J.grades); } }
    a.rumo = rumoPara(a,b);
    b.ataque = null; b.defendendo = 0; b.linha = 'frente'; b.hostil = 3; a.hostil = 3;
    b.viraPara = rumoPara(b,a); levouDe(J, b, a); atacado(J,b);
    if(b.lider) aviso(J,_t('Te agarraram — o bonde solta'),'#d9705f');
  }
  function soltar(J,a){
    const b = a.segurando; if(!b) return;
    a.segurando = null; b.seguradoPor = null;
    a.cdAgarrar = J.t + 1.5; a.cdBater = Math.max(a.cdBater, J.t + 0.3); b.cdBater = Math.max(b.cdBater, J.t + 0.3);
  }
  function conferirAgarroes(J){
    for(const a of J.discos){
      if(!a.segurando) continue;
      const b = a.segurando;
      if(!a.vivo || !b.vivo || a.derrubado>0 || b.derrubado>0 || a.fugindo || b.fugindo || J.t >= a.seguraAte) soltar(J,a);
    }
  }

  /* CHAMAR (tecla C, 20 s de espera): quem chama puxa o bonde inteiro
     pra cima. Cada um atende com 25% + 60%·moral/20 — moral alta, quase
     todo mundo vem. Se atendeu gente bastante pra ficar em MAIS que os
     inimigos à vista (300 px), o outro lado recua 2,5 s. A IA chama
     também (`iaChamar`). */
  const CD_CHAMAR = 20;
  function chamar(J,lado){
    J.chamouEm = J.chamouEm || {}; J.recuoChamado = J.recuoChamado || {};
    if(J.fase!=='ativo' || J.t < (J.chamouEm[lado]||-99) + CD_CHAMAR) return null;
    const meus = J.discos.filter(d=>d.lado===lado && d.vivo && !d.fugindo && !d.entrando);
    if(!meus.length) return null;
    const quem = meus.find(d=>d.lider) || meus.reduce((m,d)=>(d.forca+d.defesa)>(m.forca+m.defesa)?d:m, meus[0]);
    J.chamouEm[lado] = J.t; quem.chamou = J.t;
    let atenderam = 0;
    for(const d of meus){
      if(d===quem || d.derrubado>0 || d.preso) continue;
      const p = 0.25 + U.limitar((d.moral||12)/20, 0, 1)*0.6;
      if(U.rng() < p){ atenderam++; d.chamado = J.t + 5; d.linha = 'frente'; d.hostil = Math.max(d.hostil, 3); d.respirou = false; }
    }
    const outro = OUTRO_LADO[lado];
    const inimigosVista = J.discos.filter(d=>d.lado===outro && d.vivo && !d.fugindo && U.dist(d.x,d.y,quem.x,quem.y) < 300).length;
    const recuou = atenderam + 1 > inimigosVista && inimigosVista > 0;
    if(recuou) J.recuoChamado[outro] = J.t + 2.5;
    const nosso = lado === ladoDoJogador(J);
    if(nosso) aviso(J, recuou ? _t('CHAMOU! {n} atenderam · o rival recua', {n:atenderam})
                              : _t('CHAMOU! {n} atenderam', {n:atenderam}), recuou ? '#7fc2a0' : '#f0d68a');
    else aviso(J, recuou ? _t('O rival chamou — recua um pouco') : _t('O rival chamou'), '#d9705f');
    logar(J, nosso ? _t('Chamou: {n} de {total} atenderam.', {n:atenderam, total:meus.length-1}) : _t('O rival chamou o bonde dele.'), nosso ? 'r' : 'pm');
    return {atenderam, recuou};
  }
  function iaChamar(J){
    const ladoIA = OUTRO_LADO[ladoDoJogador(J)];
    if(J.t < (J._iaChamaEm||8)) return;
    J._iaChamaEm = J.t + U.entre(4, 7);
    const deles = J.discos.filter(d=>d.lado===ladoIA && d.vivo && !d.fugindo);
    const nossos = J.discos.filter(d=>d.lado!==ladoIA && d.vivo && !d.fugindo);
    if(!deles.length || !deles.some(d=>d.hostil>0)) return;
    const moral = deles.reduce((a,d)=>a+(d.moral||12),0)/deles.length;
    if(deles.length >= nossos.length*0.8 && moral >= 9 && U.rng() < 0.6) chamar(J, ladoIA);
  }

  function acertar(J,a,b){
    const chute = !!(a.ataque && a.ataque.tipo==='chute');
    const joelhada = !!(a.ataque && a.ataque.tipo==='joelhada');
    /* no chão não se defende — e quem apanha no chão fica lá */
    if(b.derrubado>0){
      b.hp -= Math.max(1,(a.forca*U.entre(0.8,1.2))-b.defesa*0.5)*P.dano*0.55*2.6;
      b.apanhou=0.35; b.tremor=Math.min(6,b.tremor+2.4); b.sozinho=0; b.noChaoQuieto=0;
      /* O BONECO DO JOGADOR SEMPRE LEVANTA EM 1 S (régua do dono,
         06/09/2026), mesmo apanhando no chão: o soco lá embaixo machuca,
         mas não o prende esperando socorro — é o único da cena assim. */
      const doJogador = b.lider && b.doJogador;
      if(!b.noChao && !doJogador){ b.noChao=true; b.socorro=0; }
      b.linha='frente'; atacado(J,b);
      if(b.hp<=0) derrubar(J,b);
      return;
    }
    /* SEM DEFESA (dono, 16/10/2026): golpe que chega, entra. A ficha de
       defesa segura parte do dano; quem protege o material (postura
       Proteger) fecha a guarda e leva 20% menos. */
    const guardando = J.postura==='proteger' && b.doJogador && !b.lider;
    const bruto=(a.forca*U.entre(0.8,1.2))-b.defesa*0.5;
    const dano = Math.max(1,bruto)*P.dano*0.55*DANO_SEM_DEFESA*(b.fugindo?1.6:1)*(chute?1.3:1)
                 *(joelhada?1.5:1)*(b.seguradoPor?1.8:1)*(b.segurando?1.3:1)*(b.cercado && !b.gargalo?1.3:1)*(a.chamado>J.t?1.1:1)*(guardando?0.8:1)
                 *(a.furia>J.t?1.15:1)*(b.gargalo?0.85:1);
    b.hp-=dano;
    som(J, chute || joelhada ? 'chute' : 'soco');
    if(chute && (a.lider || b.lider)) tremerCamera(J, 0.45);
    /* quem segura só larga com pancada grande (14+) */
    if(b.segurando && dano >= 14) soltar(J,b);
    b.tremor=Math.min(6,b.tremor+2.4); b.apanhou=0.35; levouDe(J, b, a);
    /* O CORPO SENTE (dono, 16/10/2026): o golpe empurra quem apanha pra
       trás — soco um passo curto, chute mais —, menos quem está preso
       num agarrão */
    if(!b.seguradoPor && !b.segurando){
      const q = U.dist(a.x,a.y,b.x,b.y)||1, k = (chute ? 9 : joelhada ? 0 : 4) * (b.hp>0 ? 1 : 1.5);
      if(k){ A.mover(b, (b.x-a.x)/q*k, (b.y-a.y)/q*k); A.barrarGrades(b,J.grades); }
    }
    /* o chute derruba de 50% a 75% das vezes (menos em quem tem defesa) */
    if(chute && b.hp>0 && U.rng() < U.limitar(0.75 - b.defesa/80, 0.5, 0.75)){
      if(b.seguradoPor) soltar(J, b.seguradoPor);
      if(b.segurando) soltar(J, b);
      b.derrubadoDur = b.derrubado = U.entre(QUEDA_MIN, QUEDA_MAX);
      b.quedas++; b.ataque=null; b.defendendo=0; b.esquivou=0; b.vx=b.vy=0;
      b.caiuDe = a; b.linha='frente'; atacado(J,b);
      return;
    }
    /* o contato chegou até a retaguarda: agora ele está na briga */
    b.linha='frente';
    atacado(J,b);
    /* ALCANÇOU, PEGOU — só pra quem correu sem brigar (ver a nota
       histórica em `derrubar`): dois golpes em cima e ele fica */
    if(b.fugindo && J.debandouPor[b.lado]==='minoria'){
      b.agarrado=(b.agarrado||0)+0.7;
      if(b.agarrado>=1.2 && b.hp>0) derrubar(J,b);
    }
    if(b.hp<=0){ tombo(J,a,b); derrubar(J,b); }
  }

  function levantar(J,c){
    if(!c.vivo || c.derrubado<=0) return;
    c.noChao=false; c.sozinho=0; c.socorro=0; c.noChaoQuieto=0;
    c.derrubado = (c.derrubadoDur||1.6)*0.38;      // o resto é o levantar, no desenho
    if(c.socorrista){ c.socorrista.socorrendo=null; c.socorrista=null; }
  }
  /* quem está no chão precisando: o companheiro livre mais perto (sem
     inimigo a 45 px, sem golpe no ar, a até 110 px) vai lá e puxa. O
     líder também levanta: basta parar em cima do caído sem bater. Se o
     socorrista apanha ou o inimigo chega nele, larga — outro tenta. */
  function socorrer(J,dt){
    const lider = J.discos.find(d=>d.lider&&d.vivo);
    for(const c of J.discos){
      if(!c.vivo || !c.noChao) continue;
      if(lider && lider!==c && lider.lado===c.lado && !lider.ataque && lider.derrubado<=0 && U.dist(lider.x,lider.y,c.x,c.y) < lider.r+c.r+8){
        c.socorro+=dt; if(c.socorro>=1.2){ levantar(J,c); continue; }
      }
      const s=c.socorrista;
      if(s && (!s.vivo || s.socorrendo!==c || s.apanhou>0 || s.inimigoPerto<30 || s.fugindo || s.derrubado>0)){
        s.socorrendo=null; c.socorrista=null; c.socorro=0;
      }
      if(c.socorrista) continue;
      let melhor=null, md=1e9;
      for(const d of porPerto(J,c.x,c.y,110)){
        if(d===c || d.lado!==c.lado || !d.vivo || d.lider || d.fugindo || d.derrubado>0 || d.socorrendo || d.fugaBomba || d.entrando || d.ataque) continue;
        /* quem carrega faixa/bandeira ou está tirando não socorre: ia
           parar na frente da briga com a peça na mão */
        if(d.comFaixa || d.faixaIndo) continue;
        if(d.inimigoPerto<45) continue;
        const q=U.dist(d.x,d.y,c.x,c.y); if(q<md){ md=q; melhor=d; }
      }
      if(melhor){ melhor.socorrendo=c; c.socorrista=melhor; c.socorro=0; }
    }
  }

  /* quem não é o líder decide sozinho: bate quando pode e tem alguém
     na frente; defende quando vê o golpe vindo (e quanto melhor a
     defesa, mais vê); respira a cada tantos golpes. Vale pro nosso
     bonde também — só o líder é teclado. */
  function iaLuta(J,dt){
    const g = J._grade;
    for(const d of J.discos){
      if(!d.vivo) continue;
      /* o inimigo mais perto, pro desenho provocar e pra decidir */
      /* PELA GRADE, DIRETO (medição de 17/09/2026): sem montar a lista
         de vizinhos e com a distância ao quadrado antes da raiz — a
         raiz só sai pra quem está mesmo a 90 px */
      let perto=null, md=1e9, aliados=0;
      /* A VARREDURA SE REVEZA (medição de 17/09/2026): num quadro sim,
         num não, cada disco refaz a vizinhança; no outro, reaproveita
         o inimigo mais perto (com a distância medida de novo), a conta
         de aliados e o "cercado" do quadro anterior. A decisão de
         bater ou defender continua sendo tomada todo quadro. */
      const vez = (((J._quadro||0) + (d._ord||0)) & 1) === 0;
      const cache = d._vizinhos;
      if(!vez && cache && (!cache.perto || cache.perto.vivo)){
        perto = cache.perto; aliados = cache.aliados;
        md = perto ? U.dist(d.x,d.y,perto.x,perto.y) : 1e9;
        d.cercado = cache.cercado;
      } else {
        const angs = [];
        const x=d.x, y=d.y, meuLado=d.lado;
        const c0=(((x-90)/CELULA)|0)+GRADE_FOLGA, c1=(((x+90)/CELULA)|0)+GRADE_FOLGA;
        const r0=(((y-90)/CELULA)|0)+GRADE_FOLGA, r1=(((y+90)/CELULA)|0)+GRADE_FOLGA;
        for(let c=c0;c<=c1;c++){
          const base = c*GRADE_K;
          for(let r=r0;r<=r1;r++){
            const l = g && g.get(base+r);
            if(!l) continue;
            for(let i=0;i<l.length;i++){
              const o = l[i];
              if(o===d) continue;
              const dx=o.x-x, dy=o.y-y, q2=dx*dx+dy*dy;
              if(q2 > 8100 || !o.vivo) continue;
              if(o.lado===meuLado){ if(q2<1600) aliados++; continue; }
              const q=Math.sqrt(q2);
              if(q<md){ md=q; perto=o; }
              if(q < alcanceDe(d,o)*1.4) angs.push(Math.atan2(dy, dx));
            }
          }
        }
        /* CERCADO: inimigo ao alcance dos dois lados (110° ou mais entre dois deles) */
        let cercado = false;
        for(let i=0;i<angs.length && !cercado;i++) for(let j=i+1;j<angs.length;j++){
          let df = Math.abs(angs[i]-angs[j]); if(df > Math.PI) df = 2*Math.PI - df;
          if(df >= 1.92){ cercado = true; break; }
        }
        d.cercado = cercado;
        d._vizinhos = {perto, aliados, cercado};
      }
      /* quem caça a faixa bate em quem a segura, se ele estiver ao alcance */
      if(d.cacaFaixa && d._alvoFaixa && d._alvoFaixa.vivo && !d._alvoFaixa.caido){
        const q = U.dist(d.x,d.y,d._alvoFaixa.x,d._alvoFaixa.y);
        if(q <= alcanceDe(d,d._alvoFaixa)*1.3){ perto = d._alvoFaixa; md = q; }
      }
      d.inimigoPerto = perto ? md : 999; d.aliadosPerto = aliados;
      if(d.lider) continue;
      if(d.fugindo || d.atordoado>0 || d.derrubado>0 || d.fugaBomba || d.entrando) continue;
      if(!agressivo(J,d)) continue;
      /* RECUADO BATE DE COSTAS (correção do dono, 27/08/2026): recuar
         reposiciona, não desarma. O recuado não vai atrás de golpe —
         mas quem COLAR nele leva o soco normal. */
      if(recuando(J, d.lado) && !(perto && md <= alcanceDe(d,perto))) continue;
      /* o portador da faixa também não caça: só bate em quem colar */
      if(d.comFaixa && !(perto && md <= alcanceDe(d,perto))) continue;
      if(!perto) continue;
      const alcance = alcanceDe(d,perto);
      const pf = perfilDe(d);
      const guardando = J.postura==='proteger' && d.doJogador;
      if(md > alcance) continue;
      if(!naFrente(d,perto)){ if(d.viraPara==null) d.viraPara = rumoPara(d,perto); continue; }
      /* agarra quando tem companheiro do lado pra aproveitar */
      if(pf.agarra && !d.segurando && !perto.seguradoPor && perto.derrubado<=0 && d.aliadosPerto>=1 && podeAgarrar(J,d) && U.rng() < 0.2*Math.min(1, dt*30)){ agarrar(J,d); continue; }
      if(podeBater(J,d)){
        /* só tem gente no chão na frente: uns vão em cima, outros esperam */
        if(perto.derrubado>0 && !alvoNaFrente(J,d,true) && U.rng() > d.pisoteia){ d.cdBater = J.t + U.entre(0.3, 0.6); continue; }
        /* respira: a cada `folego` golpes, meio segundo a um em guarda */
        if(d.golpesDados>0 && d.golpesDados % d.folego === 0 && !d.respirou && !(d.chamado > J.t) && !d.segurando){
          d.respirou = true; d.cdBater = J.t + U.entre(0.45, 1.0); continue;
        }
        d.respirou = false;
        /* protegendo, segura a mão: uma oportunidade em duas vira guarda */
        if(guardando && U.rng() < 0.25){ d.cdBater = J.t + U.entre(0.25, 0.5); continue; }
        bater(J,d);
      }
    }
  }

  function contatos(J,dt){
    const vivos=J.discos.filter(d=>d.vivo);
    for(const a of vivos){
      /* o golpe em curso anda e, na hora, acerta (ou não) */
      if(a.ataque){
        const at=a.ataque; at.t+=dt;
        /* O PASSO DE ENTRADA (dono, 16/10/2026: "o movimento precisa ser
           mais similar à realidade"): até o impacto, quem bate leva o
           corpo pra frente, encurtando a distância pro alvo — ninguém
           soca parado no lugar. O jogador ainda vira pro alvo. */
        if(!at.bateu && at.alvo && at.alvo.vivo && !a.segurando && !a.seguradoPor && at.tipo!=='joelhada'){
          const o=at.alvo, q=U.dist(a.x,a.y,o.x,o.y)||1, cola=a.r+o.r+3;
          const falta=Math.max(0.03, at.impacto-(at.t-dt));
          const anda=Math.min(Math.max(0,q-cola), (at.meu?16:8)) * Math.min(1, dt/falta);
          if(anda>0.05){ A.mover(a, (o.x-a.x)/q*anda, (o.y-a.y)/q*anda); A.barrarGrades(a,J.grades); }
          if(at.meu) a.rumo = rumoPara(a,o);
        }
        if(!at.bateu && at.t>=at.impacto){
          at.bateu=true;
          let b=at.alvo;
          /* o golpe do jogador entra em quem ele mirou, se ainda estiver a
             1,8 alcance (de qualquer lado: ele já virou) */
          if(at.meu){ if(!(b && b.vivo && U.dist(a.x,a.y,b.x,b.y)<=alcanceDe(a,b)*ALCANCE_JOGADOR)) b=alvoDoJogador(J,a); }
          else if(!(b && b.vivo && U.dist(a.x,a.y,b.x,b.y)<=alcanceDe(a,b)*1.25 && naFrente(a,b))) b=alvoNaFrente(J,a);
          if(at.tipo==='agarrar') resolverAgarrao(J,a,b);
          else if(b && !a.fugindo && a.atordoado<=0) acertar(J,a,b);
        }
        if(at.t>=at.dur){
          a.ataque=null; a.fimGolpe=J.t;
          /* CANSADO (12/11/2026): abaixo de 30% de vida o braço demora mais a voltar */
          const cansado = a.hp < a.hpMax*0.3 ? 0.14 : 0;
          a.cdBater=J.t+cansado+(at.meu ? (at.tipo==='chute'?CD_CHUTE*0.6:0.06) : (at.tipo==='chute'?CD_CHUTE:CD_GOLPE)+U.rng()*0.2);
          /* o Q apertado no meio do golpe fica guardado e sai em seguida */
          if(at.meu && a.filaGolpe){ a.filaGolpe=false; a.cdBater=J.t; bater(J,a); }
        }
      }
      if(a.fugindo||a.atordoado>0||a.derrubado>0||a.fugaBomba) continue;
      if(recuando(J, a.lado)) continue;

      const bate = agressivo(J,a);
      if(bate || a.entrando) for(const g of J.grades){
        if(g.hp<=0 || g.tipo==='fila') continue;   // fila não quebra
        if(U.dist(g.x,g.y,a.x,a.y)>a.r+g.meia+4) continue;
        g.hp-=a.forca*P.dano*dt*1.6;
        g.tremor=Math.min(5,g.tremor+0.5); a.hostil=3.5;
        if(g.hp<=0){
          g.hp=0; J.versaoGrades++; J.alerta=Math.min(100,J.alerta+13);
          logar(J,_t('Um módulo da grade foi ao chão.'),'pm');
          romperCordao(J);
        }
      }

      /* Só quem está procurando conflito se pega com a PM. Passar do lado
         de um policial a caminho do portão não é enfrentamento — sem esta
         guarda, a atenção policial ia a 100 em segundos só de todo mundo
         andar pela rua, e a IA recuava sem que nada tivesse acontecido. */
      if(procurandoConflito(J,a))
      for(const p of J.policiais){
        if(!p.vivo) continue;
        if(U.dist(p.x,p.y,a.x,a.y)>a.r+p.r+5) continue;
        p.hp-=a.forca*P.dano*dt*0.55; a.hostil=4.0;
        J.alerta=Math.min(100,J.alerta+7*dt);
        if(p.hp<=0){p.caido=true; J.alerta=Math.min(100,J.alerta+18); logar(J,_t('Um PM foi ao chão.'),'pm');}
        if(p.cooldown<=0){
          p.cooldown=1.9; a.hp-=P.forcaPM*P.dano; a.atordoado=0.7; a.tremor=5;
          a.apanhou=0.5; p.golpe=0.3; levouDe(J, a, p);
          if(a.hp<=0) prender(J,a);
        }
      }
    }
    for(const d of J.discos){
      d.tremor=Math.max(0,d.tremor-dt*9);
      d.golpe =Math.max(0,d.golpe-dt);
      if(d.apanhou) d.apanhou=Math.max(0,d.apanhou-dt);
      if(d.arremesso){ d.arremesso.t-=dt; if(d.arremesso.t<=0) d.arremesso=null; }
      /* a virada: pra quem se quer bater, ou pra quem bateu por trás.
         Quem foge ou está atordoado não vira — corre, ou cambaleia. */
      if(d.viraPara!=null){
        if(!d.vivo || d.fugindo || d.atordoado>0 || d.derrubado>0) d.viraPara=null;
        else if(girarRumo(d, d.viraPara, dt, GIRO)) d.viraPara=null;
      }
      d.hostil=Math.max(0,d.hostil-dt);
      if(d.defendendo>0) d.defendendo=Math.max(0,d.defendendo-dt);
      if(d.esquivou>0) d.esquivou=Math.max(0,d.esquivou-dt);
      if(d.agarrado) d.agarrado=Math.max(0,d.agarrado-dt);
    }
    for(const g of J.grades) g.tremor=Math.max(0,g.tremor-dt*8);
    J.alerta=Math.max(0,J.alerta-dt*1.2);

    if(J.alerta>=100&&J.reforco<3&&!J.rompido&&D.pmPostos&&D.pmPostos.length){
      J.reforco++;
      const base=D.pmPostos[U.inteiro(0,D.pmPostos.length-1)];
      for(let i=0;i<3;i++) J.policiais.push(new Policial(base));
      /* o reset fica ABAIXO do limiar de desarme do recuo (62): com 64,
         o reforço chegava e ainda segurava o visitante recuado uns
         segundos à toa (ordem do dono, 31/08/2026) */
      J.alerta=56; logar(J,_t('Chegou reforço da PM.'),'pm');
    }
  }

  function derrubar(J,d){
    if(d.caido||d.preso) return;
    d.caido=true; d.caiuEm=J.t; d.hp=0; d.vx=d.vy=0; d.derrubado=0; d.ataque=null;
    d.faixaIndo=false; d.tirando=false;
    if(d.socorrista){ d.socorrista.socorrendo=null; d.socorrista=null; }
    if(d.socorrendo){ d.socorrendo.socorrista=null; d.socorrendo=null; }
    if(d.segurando) soltar(J,d);
    if(d.seguradoPor) soltar(J,d.seguradoPor);
    J.caidos[d.lado]++;
    abaloDaQueda(J, d); som(J, 'queda');
    if(d.lider) tremerCamera(J, 1);
    /* a cascata de moral saiu junto com a moral da briga (decisão do
       dono): cada caído derrubava o lado dele e subia o outro, e era
       ela que transformava a primeira queda em varrida */
    if(d.lider){logar(J,_t('Seu líder caiu.'),'r'); aviso(J,_t('Líder caiu'),'#d9705f');}
  }
  function prender(J,d){
    if(d.caido||d.preso) return;
    d.preso=true; d.hp=0; d.vx=d.vy=0;
    J.presos++; J.caidos[d.lado]++; J.presosPor[d.lado]++;
    logar(J,_t('{nome} foi preso.', {nome:d.nome}),'pm');
  }


  /* =======================================================
     A POLÍCIA EM DEGRAUS (dono, 12/11/2026)
     "Aprimorar a atuação da polícia nas brigas": a PM saltava de parada
     pra carga. Agora ela sobe um degrau de cada vez, pelo alerta —
       0 parada · 1 manda dispersar (45) · 2 avança em linha (70) ·
       3 bomba de efeito moral (85) · 4 carga (grade rompida) —
     e desce com folga (30 / 55 / 72), pra não ficar piscando.
     Junto: a linha anda inteira no mesmo rumo (`J.pmDir`, `J.pmAvanco`),
     a PM em minoria grande fecha em bloco e pede reforço (`J.pmAcuada`),
     o policial algema quem ficou no chão (`algemar`), a nuvem de gás
     atordoa e espalha os dois lados (`J.gases`) e a viatura chega depois
     de um tempo e serve de relógio da briga (`J.viatura`).
     ======================================================= */
  const PM_SOBE = [45, 70, 85], PM_DESCE = [30, 55, 72];
  const PM_AVANCO_MAX = 170, PM_AVANCO_VEL = 14;
  const GAS = {raio:78, pavio:0.9, dura:6, cd:7, alcance:420};
  const ALGEMA = {raio:30, tempo:1.2, busca:110};
  const VIATURA = {de:26, ate:36, pms:3, dura:16, vem:9, para:170};
  /* por onde a viatura entra e onde para: da boca de rua mais perto da briga
     (mas a mais de 420 px dela, pra dar pra ver chegando), pelo campo de rota
     até a briga, parando a `VIATURA.para` px do centro dela */
  function rotaDaViatura(J){
    let c = centroDaBriga(J);
    if(!c){
      /* ninguém se pegando ainda: o meio de quem veio disposto, ou de todo mundo que está na rua */
      const disp = J.discos.filter(d=>d.vivo && !d.doJogador && agressivo(J,d)), lista = disp.length ? disp : J.discos.filter(d=>d.vivo);
      if(!lista.length) return null;
      c = {x:lista.reduce((a,d)=>a+d.x,0)/lista.length, y:lista.reduce((a,d)=>a+d.y,0)/lista.length};
      const q = A.pontoLivreMaisProximo(c.x, c.y, 12); c = {x:q.x, y:q.y};
    }
    const campo = A.criarCampo(c.x, c.y, A.celulasDeGrades(J.grades));
    if(!campo.dist) return null;
    const CEL = A.CEL, COLS = A.COLS;
    let boca = null, md = Infinity;
    for(const s of [].concat(A.fugas || [], D.spawns || [])){
      const q = A.pontoLivreMaisProximo(s.x, s.y, 12), v = campo.dist[Math.floor(q.y/CEL)*COLS + Math.floor(q.x/CEL)];
      if(v === undefined || v === Infinity || v*CEL < 420) continue;
      if(v < md){ md = v; boca = q; }
    }
    if(!boca) return null;
    const pts = [{x:boca.x, y:boca.y, s:0}]; let p = pts[0];
    for(let k = 0; k < 4000; k++){
      if(U.dist(p.x, p.y, c.x, c.y) <= VIATURA.para) break;
      const st = campo.passo(p.x, p.y);
      if(st.semRota || (!st.dx && !st.dy)) break;
      const n = {x:p.x + st.dx*CEL, y:p.y + st.dy*CEL, s:p.s + CEL};
      pts.push(n); p = n;
    }
    if(pts.length < 8) return null;
    return {pts, total:p.s};
  }
  const temPM = J => J.policiais.some(p => p.vivo);
  function som(J, nome){ (J.sons = J.sons || []).push(nome); if(J.sons.length > 24) J.sons.shift(); }
  function tremerCamera(J, forca){ J.tremorCam = Math.max(J.tremorCam || 0, forca); }
  /* o meio da confusão: a média de quem está procurando conflito */
  function centroDaBriga(J){
    let x = 0, y = 0, n = 0;
    for(const d of J.discos){ if(!procurandoConflito(J, d)) continue; x += d.x; y += d.y; n++; }
    return n ? {x:x/n, y:y/n, n} : null;
  }
  /* preso no chão: quem já estava caído vira preso sem contar duas vezes */
  function algemar(J, d){
    if(d.preso) return;
    if(!d.caido){ prender(J, d); return; }
    d.preso = true; J.presos++; J.presosPor[d.lado]++;
    logar(J, _t('{nome} foi algemado no chão.', {nome:d.nome}), 'pm');
  }
  function passoPM(J, dt){
    J.gases = J.gases || [];
    if(J.reuniao || J.assistir) return;
    const vivos = J.policiais.filter(p => p.vivo);
    /* ---- o degrau ---- */
    const havia = J.pmFase || 0;
    let f = Math.min(havia, 3);
    if(!vivos.length) f = 0;
    else if(J.rompido && J.t <= (J.cargaAte || 0)) f = 4;
    else if(J.viatura && J.viatura.chegou && J.t <= J.viatura.ate) f = 4;
    else {
      while(f < 3 && J.alerta >= PM_SOBE[f]) f++;
      while(f > 0 && J.alerta < PM_DESCE[f-1]) f--;
    }
    if(f !== havia){
      J.pmFase = f;
      if(f > havia && f < 4){
        const txt = [null, _t('A PM mandou dispersar'), _t('A PM avança em linha'), _t('Bomba de efeito moral')][f];
        aviso(J, txt, '#5fa87d'); logar(J, txt + '.', 'pm');
        if(f === 1) som(J, 'apito');
      }
    }
    /* ---- o rumo da linha e a PM acuada (duas vezes por segundo) ---- */
    if(J.t >= (J._pmPensa || 0)){
      J._pmPensa = J.t + 0.5;
      const c = centroDaBriga(J);
      J._nHostis = c ? c.n : 0;
      let px = 0, py = 0, n = 0;
      for(const p of vivos){ if(p.hpMax >= 380 || p.daViatura) continue; px += p.postoX; py += p.postoY; n++; }
      if(n && c){
        px /= n; py /= n;
        const q = hyp(c.x - px, c.y - py) || 1;
        J.pmDir = {x:(c.x - px)/q, y:(c.y - py)/q, dist:q};
        let perto = 0;
        for(const d of J.discos) if(procurandoConflito(J, d) && U.dist(d.x, d.y, px, py) < 170) perto++;
        const acuada = !J.rompido && !J.tropaVeio && !(J.viatura && J.viatura.chegou) && perto >= 10 && perto >= n*5;
        if(acuada && !J.pmAcuada){ aviso(J, _t('A PM fechou em bloco e pediu reforço'), '#5fa87d'); logar(J, _t('Em minoria, a PM fechou em bloco e pediu reforço.'), 'pm'); }
        J.pmAcuada = acuada; J.pmBloco = {x:px, y:py};
      } else { J.pmDir = null; J.pmAcuada = false; }
    }
    if(J.pmAcuada) J.alerta = Math.min(100, J.alerta + 5*dt);
    /* A BRIGA À VISTA DA PM ESQUENTA O ALERTA (até 88: o reforço dos 100
       continua sendo de quem encosta na PM ou derruba grade). Sem isto,
       na praça sem grade a polícia assistia à briga inteira parada. */
    if(J.pmDir && J.pmDir.dist < 300 && J._nHostis >= 6 && J.alerta < 88) J.alerta = Math.min(88, J.alerta + 2.6*dt);
    J.pmAvanco = U.limitar((J.pmAvanco || 0) + (f >= 2 && f < 4 && !J.pmAcuada ? PM_AVANCO_VEL : -20)*dt, 0,
                           Math.min(PM_AVANCO_MAX, Math.max(0, ((J.pmDir && J.pmDir.dist) || 0) - 40)));
    /* ---- a bomba de efeito moral ---- */
    if(f >= 3 && vivos.length && J.t >= (J.cdGas || 0)){
      let alvo = null, nota = 1;
      for(const d of J.discos){
        if(!procurandoConflito(J, d)) continue;
        let perto = false;
        for(const p of vivos) if(U.dist(p.x, p.y, d.x, d.y) < GAS.alcance){ perto = true; break; }
        if(!perto) continue;
        let n = 0;
        for(const o of porPerto(J, d.x, d.y, GAS.raio)) if(procurandoConflito(J, o)) n++;
        if(n > nota){ nota = n; alvo = d; }
      }
      if(alvo){
        let de = vivos[0], md = 1e9;
        for(const p of vivos){ const q = U.dist(p.x, p.y, alvo.x, alvo.y); if(q < md){ md = q; de = p; } }
        J.gases.push({x:alvo.x, y:alvo.y, ox:de.x, oy:de.y, r:GAS.raio, nasce:J.t, estoura:J.t + GAS.pavio,
                      ate:J.t + GAS.pavio + GAS.dura, estourou:false});
        de.golpe = 0.3; J.cdGas = J.t + GAS.cd;
      } else J.cdGas = J.t + 1;
    }
    for(const g of J.gases){
      if(J.t < g.estoura) continue;
      const estouro = !g.estourou;
      if(estouro){ g.estourou = true; som(J, 'gas'); tremerCamera(J, 0.5); }
      for(const d of porPerto(J, g.x, g.y, g.r)){
        if(!d.vivo) continue;
        const q = U.dist(d.x, d.y, g.x, g.y);
        if(q > g.r) continue;
        if(estouro){ d.atordoado = Math.max(d.atordoado, 1.0); d.tremor = 6; d.ataque = null; }
        d.gas = J.t + 0.5;
        /* quem não é o jogador sai da nuvem tossindo */
        if(!(d.lider && d.doJogador) && d.derrubado <= 0 && !d.seguradoPor){
          const k = q || 1;
          A.mover(d, (d.x - g.x)/k*62*dt, (d.y - g.y)/k*62*dt); A.barrarGrades(d, J.grades);
        }
      }
    }
    if(J.gases.length && J.t > J.gases[0].ate) J.gases = J.gases.filter(g => J.t <= g.ate);
    /* ---- a algema: quem ficou no chão perto de um PM ---- */
    for(const p of vivos){
      if(p.cooldown > 0.6){ p.algema = null; continue; }
      let a = p.algema;
      if(a && (a.d.preso || a.d.entrou || a.d.sumiu || U.dist(p.x, p.y, a.d.x, a.d.y) > ALGEMA.busca ||
               (a.d.caido ? J.t - a.d.caiuEm > CAIDO_SOME_EM : !a.d.noChao))) a = p.algema = null;
      if(!a && f >= 1 && ((J._quadro + (p.postoX|0)) % 12 === 0)){
        let melhor = null, md = ALGEMA.busca;
        for(const d of J.discos){
          if(d.preso || d.entrou || d.sumiu) continue;
          const noChao = d.caido ? (J.t - d.caiuEm < CAIDO_SOME_EM - ALGEMA.tempo) : (d.noChao && !(d.lider && d.doJogador));
          if(!noChao) continue;
          const q = U.dist(p.x, p.y, d.x, d.y);
          if(q < md && !vivos.some(o => o !== p && o.algema && o.algema.d === d)){ md = q; melhor = d; }
        }
        if(melhor) a = p.algema = {d:melhor, t:0};
      }
      if(a && U.dist(p.x, p.y, a.d.x, a.d.y) < ALGEMA.raio){
        a.t += dt;
        if(a.t >= ALGEMA.tempo){ algemar(J, a.d); p.algema = null; p.cooldown = 1.0; }
      }
    }
    /* ---- a viatura: o relógio da briga ---- */
    const caidos = J.caidos.mandante + J.caidos.visitante;
    if(!J.viatura && !J.paz && (f >= 1 || caidos >= 1))
      J.viatura = {chamadaEm:J.t, chegaEm:J.t + U.entre(VIATURA.de, VIATURA.ate), chegou:false, avisou:false};
    const v = J.viatura;
    if(v && !v.chegou){
      if(!v.avisou && v.chegaEm - J.t <= 10){ v.avisou = true; aviso(J, D.semRecuoPM ? _t('O reforço da PM está chegando') : _t('Sirene: a viatura está chegando'), '#e0b040'); logar(J, _t('Dá pra ouvir a sirene: a viatura está chegando.'), 'pm'); som(J, 'sirene'); }
      /* A VIATURA VEM PELA RUA E PARA PERTO DA BRIGA (16/11/2026, o dono na
         bancada da chegada: "a viatura aparece mas não fica na cena"). Ela
         surgia já parada no primeiro posto da PM — o que serve na esplanada
         de uma tela só, e não nos arredores com o estádio no mapa, quatro
         vezes maiores: lá o posto pode estar a duas telas da confusão, e o
         carro que "chegou" ninguém via. Nesses mapas ela entra por uma boca
         de rua nos últimos segundos da contagem, roda pelo caminho que o
         campo de rota dá (sem atravessar gradil nem grade de pé), para a uns
         25 m da briga e fica ali, de giroflex ligado, até o fim da cena. */
      if(!v.rota && v.rota !== null && D.assentos && !D.semRecuoPM && v.chegaEm - J.t <= VIATURA.vem){
        v.rota = rotaDaViatura(J);
        if(v.rota){ v.saiuEm = Math.max(J.t, v.chegaEm - Math.min(VIATURA.vem, Math.max(3, v.rota.total/240))); }
      }
      if(v.rota && J.t >= v.saiuEm){
        const k = Math.min(1, (J.t - v.saiuEm)/Math.max(0.1, v.chegaEm - v.saiuEm)), alvo = v.rota.total*k, P2 = v.rota.pts;
        let i = 1; while(i < P2.length - 1 && P2[i].s < alvo) i++;
        const a = P2[i-1], b = P2[i], f = (alvo - a.s)/Math.max(0.001, b.s - a.s);
        v.x = a.x + (b.x - a.x)*f; v.y = a.y + (b.y - a.y)*f;
        const j = Math.min(P2.length - 1, i + 5), e0 = P2[Math.max(0, i - 3)];
        if(P2[j].x !== e0.x || P2[j].y !== e0.y) v.rumo = Math.atan2(P2[j].x - e0.x, P2[j].y - e0.y);
        v.andando = true;
      }
      if(J.t >= v.chegaEm){
        v.chegou = true; v.ate = J.t + VIATURA.dura;
        /* por onde ela entra: a boca marcada pra tropa, um posto da PM, ou
           a boca de rua mais longe da confusão */
        const c = centroDaBriga(J) || {x:A.W/2, y:A.H/2};
        let porta = D.tropaEm || (D.pmPostos && D.pmPostos[0]) || null;
        if(!porta){
          let md = -1;
          for(const s of [].concat(A.fugas || [], D.spawns || [])){
            const q = U.dist(s.x, s.y, c.x, c.y); if(q > md){ md = q; porta = s; }
          }
        }
        porta = porta || {x:A.W/2, y:A.H/2};
        if(!v.rota){
          const q0 = A.pontoLivreMaisProximo(porta.x, porta.y, 12);
          v.x = q0.x; v.y = q0.y; v.rumo = Math.atan2(c.x - v.x, c.y - v.y);
        }
        v.andando = false;
        /* dentro do setor não entra carro: é o reforço a pé */
        v.aPe = !!D.semRecuoPM;
        for(let i = 0; i < VIATURA.pms; i++){
          const pm = new Policial({x:v.x, y:v.y});
          const q = A.pontoLivreMaisProximo(v.x + U.entre(-40, 40), v.y + U.entre(-40, 40), 10);
          pm.x = q.x; pm.y = q.y; pm.carga = true; pm.daViatura = true;
          J.policiais.push(pm);
        }
        J.alerta = Math.max(J.alerta, 85);
        aviso(J, v.aPe ? _t('O reforço da PM entrou') : _t('A viatura chegou'), '#5fa87d'); som(J, 'sirene');
        logar(J, v.aPe ? _t('O reforço da PM entrou no setor: {n} PMs dispersando os dois lados.', {n:VIATURA.pms})
                       : _t('A viatura chegou: {n} PMs desceram dispersando os dois lados.', {n:VIATURA.pms}), 'pm');
      }
    } else if(v && v.chegou && !v.recolheu && J.t > v.ate){
      v.recolheu = true;
      for(const p of J.policiais) if(p.daViatura) p.carga = false;
    }
  }

  /* =======================================================
     A MORAL EM CENA, O GARGALO E O TOMBO (dono, 12/11/2026)
     Ver o companheiro cair mexe com quem está do lado: novato hesita
     (não bate e dá uns passos pra trás), a linha de frente e a
     diretoria ficam com raiva (batem 15% mais forte). Quem briga
     espremido entre duas paredes — beco, portão, corredor — segura o
     gargalo: leva 15% menos e não conta como cercado. E quem cai
     esbarra em quem está logo atrás.
     ======================================================= */
  function abaloDaQueda(J, d){
    for(const o of porPerto(J, d.x, d.y, 130)){
      if(o === d || !o.vivo || o.lado !== d.lado || o.lider || o.fugindo) continue;
      const c = o.cargo || (o.forca >= 10 ? 'frente' : o.forca >= 5 ? 'componente' : 'novato');
      if(c === 'novato'){ if(U.rng() < 0.6) o.hesita = J.t + U.entre(1.2, 2.6); }
      else if(c === 'frente' || c === 'diretoria'){ if(U.rng() < 0.7) o.furia = J.t + U.entre(2, 3.5); }
    }
  }
  function passoMoral(J, dt){
    for(const d of J.discos){
      if(!d.vivo) continue;
      /* o gargalo: parede dos dois lados do corpo (medido de vez em quando) */
      if(((J._quadro + (d._ord || 0)) % 24) === 0){
        const px = Math.cos(d.rumo), py = -Math.sin(d.rumo), k = d.r + 22;
        d.gargalo = !A.caminhavel(d.x + px*k, d.y + py*k) && !A.caminhavel(d.x - px*k, d.y - py*k);
      }
      /* O CASSETETE DISPERSA (12/11/2026): quem levou da PM de ronda abre
         distância dela em vez de ficar apanhando até ser preso */
      if(d.dispersa > J.t && d._pm && !d.lider && d.derrubado <= 0 && !d.seguradoPor && !d.segurando){
        const q = U.dist(d.x, d.y, d._pm.x, d._pm.y) || 1;
        if(q < 150){ A.mover(d, (d.x - d._pm.x)/q*58*dt, (d.y - d._pm.y)/q*58*dt); A.barrarGrades(d, J.grades); }
      }
      if(d.hesita > J.t && !d.lider && d.derrubado <= 0 && !d.seguradoPor && !d.segurando){
        const o = d._vizinhos && d._vizinhos.perto;
        if(o && o.vivo && d.inimigoPerto < 80){
          const q = U.dist(d.x, d.y, o.x, o.y) || 1;
          A.mover(d, (d.x - o.x)/q*46*dt, (d.y - o.y)/q*46*dt); A.barrarGrades(d, J.grades);
        }
      }
    }
    if(J.tremorCam) J.tremorCam = Math.max(0, J.tremorCam - dt*2.4);
  }
  /* quem cai esbarra em quem está logo atrás, no rumo do golpe */
  function tombo(J, a, b){
    const q = U.dist(a.x, a.y, b.x, b.y) || 1, ux = (b.x - a.x)/q, uy = (b.y - a.y)/q;
    b.caiuRumo = Math.atan2(ux, uy);
    for(const o of porPerto(J, b.x, b.y, 26)){
      if(o === b || o === a || !o.vivo || o.derrubado > 0) continue;
      const dx = o.x - b.x, dy = o.y - b.y;
      if(dx*ux + dy*uy <= 0 || dx*dx + dy*dy > 26*26) continue;
      o.tremor = Math.min(6, o.tremor + 3); o.apanhou = Math.max(o.apanhou || 0, 0.25);
      A.mover(o, ux*5, uy*5); A.barrarGrades(o, J.grades);
    }
  }

  /* Tropa de choque é coisa de operação montada: existe no cordão do
     estádio e no comércio, que tem botão de pânico. Em praça de bairro,
     rua, bar e CT quem responde é a PM que já estava ali — a linha
     avança, mas ninguém manda batalhão. */
  const temChoque = () => D.tropaChoque !== false;

  function romperCordao(J){
    if(J.rompido) return;
    J.rompido=true; J.alerta=100;
    const choque = temChoque();
    J.cargaEm = choque ? J.t+P.atrasoCarga : null;
    J.cargaAte= J.t + (choque ? P.atrasoCarga : 0) + P.duracaoCarga;
    for(const p of J.policiais) p.carga=true;
    aviso(J,_t('Grade rompida'),'#e0b040');
    logar(J, choque
      ? _t('Romperam a grade. Tropa de choque a caminho ({s}s).', {s:Math.round(P.atrasoCarga)})
      : _t('Romperam a grade. A PM que estava ali partiu pra cima.'), 'pm');
  }

  function passoCarga(J,dt){
    /* O ALERTA SOLTA QUANDO A CARGA ACABA (ordem do dono, 31/08/2026).
       O rompido cravava 100 a cada tique até o fim da noite, e o recuo
       do visitante — que só desarma com alerta < 62 — virava catraca:
       nos arredores, onde romper a grade é rotina (entrar no estádio
       empurra o cordão), o rival recuava e nunca mais voltava. Agora o
       100 vale enquanto a carga dura; recomposta a linha, o alerta
       decai normal e a briga pode voltar. */
    if(J.rompido && J.t<=J.cargaAte) J.alerta=100;
    if(J.cargaEm!==null&&!J.tropaVeio&&J.t>=J.cargaEm){
      J.tropaVeio=true;
      J.cargaAte=Math.max(J.cargaAte, J.t+P.duracaoCarga);
      const n=Math.round(P.tropaCarga);
      /* POR ONDE A TROPA ENTRA. Sem marcador ela entra pelo buraco que
         abriram na grade — é de onde a cena vem sozinha. Quando a cena
         marca `tropaEm` (editor F2), a tropa entra sempre dali: cena
         com portão de serviço, túnel ou boca de rua tem lugar certo
         pra caminhão de choque parar, e nascer no meio da briga é
         teletransporte. */
      const porta = D.tropaEm || J.grades.find(g=>g.hp<=0)
                 || J.grades[0] || D.pmPostos[0] || D.spawns[0];
      for(let i=0;i<n;i++){
        const p=new Policial({x:porta.x, y:porta.y});
        const q=A.pontoLivreMaisProximo(porta.x+U.entre(-70,70), porta.y+U.entre(-70,70), 10);
        p.x=q.x; p.y=q.y; p.carga=true; p.hpMax=380; p.hp=380; p.r=10;
        J.policiais.push(p);
      }
      aviso(J,_t('Tropa de choque entrou'),'#5fa87d');
      logar(J,_tn(n, '{n} PM entrou dispersando os dois lados.', '{n} PMs entraram dispersando os dois lados.'),'pm');
    }
    if(J.tropaVeio&&J.t>J.cargaAte){
      let voltou=false;
      for(const p of J.policiais) if(p.carga){p.carga=false;voltou=true;}
      if(voltou) logar(J,_t('A tropa recompôs a linha.'),'pm');
    }
  }

  function medirClima(J,dt){
    /* nos arredores quem diz o clima é conferirBondes: lá a cena não
       vira de uma vez, vira bonde por bonde */
    if(!J.paz || Object.keys(J.bondes).length) return;
    J.cdClima=(J.cdClima||0)-dt;
    if(J.cdClima>0) return;
    J.cdClima=0.35;
    let motivo=null;
    if(J.rompido) motivo=_t('romperam a grade');
    else if(J.caidos.mandante+J.caidos.visitante>0) motivo=_t('caiu gente');
    else if(J.alerta>45) motivo=_t('a PM se mexeu');
    else if(J.projeteis.some(p=>!p.morto)) motivo=_t('voou pedra');
    else{
      const vivos=J.discos.filter(d=>d.vivo);
      for(const a of vivos){
        if(motivo) break;
        for(const b of vivos){
          if(b===a||!inimigos(a.lado,b.lado)) continue;
          if(U.dist(a.x,a.y,b.x,b.y)<110&&A.livre(a.x,a.y,b.x,b.y)){motivo=_t('os bondes se encostaram');break;}
        }
      }
    }
    if(motivo){
      J.paz=false;
      logar(J,_t('O clima virou — {motivo}. Ninguém mais entra em paz.', {motivo}),'r');
      aviso(J,_t('O clima virou'),'#d9705f');
    }
  }

  function ameacaPM(J,d){
    for(const p of J.policiais){
      if(!p.vivo) continue;
      const dist=U.dist(p.x,p.y,d.x,d.y);
      if(p.carga && dist<120) return true;
      if(!p.carga && dist<46 && J.alerta>55) return true;
    }
    return false;
  }
  /* PRESSÃO DA PM — mede e avisa, NÃO manda no seu bonde.

     Antes ela recuava sozinha depois de P.aguentaPM segundos com mais de
     35% do bonde perto de PM em carga. Na prática isso disparava
     exatamente no melhor momento da noite: romper a grade põe TODA a PM
     em carga de uma vez, e a carga ameaça a 120 px em vez de 46 — o
     bonde estava colado no cordão, porque foi ele que derrubou a grade,
     e dez segundos depois virava as costas sozinho.

     Quem manda no bonde é o jogador (R pra recuar). A única coisa que o
     quebra sem ordem é o preço de sangue combinado: a debandada em
     P.debandada por cento de baixas, em checarDebandada(). A pressão
     continua pesando onde deve — derruba a moral, e moral baixa é o que
     leva à debandada. */
  function pressaoSobreMim(J,dt){
    const meu = ladoDoJogador(J);
    const meus=J.discos.filter(d=>d.lado===meu&&d.vivo&&!d.fugindo);
    if(!meus.length){J.fracPM=0;return;}
    const frac=meus.filter(d=>ameacaPM(J,d)).length/meus.length;
    J.fracPM=frac;
    if(frac>0.35&&!J.recuando){
      J.sobPressao+=dt;
      if(!J.avisouPM&&J.sobPressao>1.2){
        J.avisouPM=true;
        aviso(J,_t('PM em cima do seu bonde'),'#5fa87d');
        logar(J,_t('A PM encostou no seu pessoal. R pra recuar.'),'pm');
      }
    } else {
      J.sobPressao=Math.max(0,J.sobPressao-dt*1.6);
      if(J.sobPressao<=0) J.avisouPM=false;
    }
  }
  function iaRecuo(J){
    const g=J.discos.filter(d=>d.lado===ladoDeles(J)&&d.vivo);
    if(!g.length) return;
    const sob=g.filter(d=>ameacaPM(J,d)).length/g.length;
    /* NA ARQUIBANCADA NÃO SE RECUA DA PM (régua do dono, 19/08/2026).
       O alerta foi calibrado pra rua, onde dá pra abrir distância do
       cordão; no setor a PM está DENTRO do curral, todo mundo nasce
       colado nela e o alerta ia a 100 antes do primeiro soco — o
       rival virava as costas e a briga que o clima abriu terminava
       0×0 (medido: 0 caídos em 17 s, 8 corridas). Lá a PM continua
       carregando e prendendo; o que ela não faz é cancelar a briga. */
    if(D.semRecuoPM) return;
    if(!J.recuoVisitante && J.alerta>78 && sob>0.22){
      J.recuoVisitante=true; J.recuoVisitanteAte=J.t+9;
      logar(J,_t('Os visitantes recuaram.'),'pm');
    } else if(J.recuoVisitante && J.t>J.recuoVisitanteAte && J.alerta<62){
      J.recuoVisitante=false;
    }
  }

  /* ---------- projéteis ---------- */
  function moverProjeteis(J,dt){
    for(const p of J.projeteis){
      if(p.morto) continue;
      p.t+=dt;
      if(p.parada===null){
        p.x+=p.vx*dt; p.y+=p.vy*dt;
        const bateu = p.t>0.07 && p.t<p.dur && !A.caminhavel(p.x,p.y);
        if(bateu && p.tipo==='pedra'){p.morto=true;continue;}
        if(!bateu && p.t<p.dur) continue;
        if(p.tipo==='bomba'){
          /* caiu (ou bateu na parede e caiu ali): pavio aceso */
          p.parada=p.t; p.explodeEm=p.t+p.pavio; p.vx=p.vy=0;
          continue;
        }
      } else if(p.t < p.explodeEm) continue;
      p.morto=true;

      const alvos=J.discos.filter(d=>d.vivo&&inimigos(p.lado,d.lado));
      if(p.tipo==='pedra'){
        for(const d of alvos) if(U.dist(d.x,d.y,p.x,p.y)<32){
          d.hp-=22*P.dano; d.tremor=5; d.apanhou=0.4; d.linha='frente'; atacado(J,d); som(J,'pedra');
          if(J.t - d.frenteEm > 0.4) d.viraPara = Math.atan2(p.x-d.x, p.y-d.y);
          if(d.hp<=0) derrubar(J,d); break;
        }
        for(const g of J.grades) if(g.hp>0&&g.tipo!=='fila'&&U.dist(g.x,g.y,p.x,p.y)<26){g.hp-=30;g.tremor=4;break;}
      } else {
        p.explosao=0; som(J,'bomba'); tremerCamera(J,1);
        for(const d of alvos){
          const dist=U.dist(d.x,d.y,p.x,p.y);
          if(dist<RAIO_BOMBA){
            d.hp-=(58-dist*0.4)*P.dano; d.atordoado=1.1; d.tremor=6; d.apanhou=0.5; d.linha='frente'; atacado(J,d);
            const a=Math.atan2(d.y-p.y,d.x-p.x);
            d.vx=Math.cos(a)*150; d.vy=Math.sin(a)*150;
            if(d.hp<=0) derrubar(J,d);
          }
        }
        for(const g of J.grades){
          if(g.tipo==='fila') continue;
          const dist=U.dist(g.x,g.y,p.x,p.y);
          if(g.hp>0&&dist<RAIO_BOMBA){
            g.hp-=110-dist*0.6; g.tremor=5;
            if(g.hp<=0){g.hp=0; J.versaoGrades++; J.alerta=Math.min(100,J.alerta+13); romperCordao(J);}
          }
        }
        J.alerta=Math.min(100,J.alerta+16);
      }
    }
    for(const p of J.projeteis) if(p.morto&&p.explosao!==undefined) p.explosao+=dt;
    J.projeteis=J.projeteis.filter(p=>!p.morto||(p.explosao!==undefined&&p.explosao<0.45));
  }

  const FOLGA=1.5;      // sobreposição tolerada, em px
  const MACIEZ=0.45;    // fração da sobreposição resolvida por quadro

  /* Resolver a sobreposição inteira todo quadro faz o par bater e
     voltar pra sempre. Com folga e resolução parcial, eles encostam
     e acomodam — que é como gente parada em aglomeração fica.

     O empurrão não é aplicado aqui: fica somado no disco e sai num
     movimento só no fim da varredura. No meio da aglomeração cada
     disco encosta em cinco ou seis vizinhos, e mover um pouquinho a
     cada par custava dez colisões contra a malha por disco por quadro
     — além de dar resultado diferente conforme a ordem da lista.
     Somado, os empurrões opostos se cancelam antes de custar nada. */
  function resolverPar(a,b){
    const lim=a.r+b.r-FOLGA;
    const dx=b.x-a.x; if(dx>lim||dx<-lim) return;
    const dy=b.y-a.y; if(dy>lim||dy<-lim) return;
    const q=dx*dx+dy*dy;
    if(q>=lim*lim) return;
    const d=Math.sqrt(q)||0.01;
    const e=(lim-d)*MACIEZ, nx=dx/d*e, ny=dy/d*e;
    /* O líder é âncora (GDD §16.2): não é empurrado pelos próprios
       seguidores. Sem isso ele deriva, os slots da formação vão
       junto, e o bonde inteiro persegue a si mesmo sem parar. */
    if(a.lider)      { b._edx+=nx*2; b._edy+=ny*2; }
    else if(b.lider) { a._edx-=nx*2; a._edy-=ny*2; }
    else { a._edx-=nx; a._edy-=ny; b._edx+=nx; b._edy+=ny; }
  }

  /* Grade própria da separação. A de busca de inimigo tem célula de
     96 px — grossa demais aqui, porque dois discos só se empurram a
     uns 15 px um do outro. A célula certa é do tamanho do maior disco:
     aí basta comparar cada célula consigo mesma e com quatro vizinhas.
     São quatro e não oito de propósito — as outras quatro chegam pelo
     outro lado, e comparar o par duas vezes dobraria o empurrão.
     Com a esplanada cheia isso troca 288 mil comparações por quadro
     por algumas dezenas por disco. */
  const VIZ_SEP=[[1,0],[-1,1],[0,1],[1,1]];
  let _baldes=[], _bCol=0, _bLin=0, _bCel=0;
  function baldesDeSeparacao(t, raioMax){
    const cel=Math.max(16, raioMax*2+2);
    const nc=Math.ceil(D.largura/cel)+1, nr=Math.ceil(D.altura/cel)+1;
    if(cel!==_bCel||nc!==_bCol||nr!==_bLin){
      _bCel=cel; _bCol=nc; _bLin=nr;
      _baldes=new Array(nc*nr);
      for(let i=0;i<_baldes.length;i++) _baldes[i]=[];
    } else for(let i=0;i<_baldes.length;i++) _baldes[i].length=0;
    for(const d of t){
      const c=U.limitar((d.x/cel)|0,0,nc-1), r=U.limitar((d.y/cel)|0,0,nr-1);
      _baldes[r*nc+c].push(d);
    }
    return _baldes;
  }

  function separar(J){
    const t=J.discos.filter(d=>d.vivo);
    for(const d of t){ d._edx=0; d._edy=0; }
    const baldes=baldesDeSeparacao(t, J._raioMax||8);
    const nc=_bCol, nr=_bLin;
    for(let r=0;r<nr;r++) for(let c=0;c<nc;c++){
      const aqui=baldes[r*nc+c];
      if(!aqui.length) continue;
      for(let i=0;i<aqui.length;i++){
        const a=aqui[i];
        for(let j=i+1;j<aqui.length;j++) resolverPar(a, aqui[j]);
        for(const [dc,dr] of VIZ_SEP){
          const c2=c+dc, r2=r+dr;
          if(c2<0||c2>=nc||r2>=nr) continue;
          const la=baldes[r2*nc+c2];
          for(let j=0;j<la.length;j++) resolverPar(a, la[j]);
        }
      }
    }
    /* ninguém atravessa policial: a PM é obstáculo mesmo pra quem
       está só de passagem — desviar dela é o que faz o posto importar */
    const pms=J.policiais.filter(p=>p.vivo);
    for(const a of t) for(const p of pms){
      const dx=a.x-p.x, dy=a.y-p.y, min=a.r+p.r;
      const q2=dx*dx+dy*dy;
      if(q2 >= (min-FOLGA)*(min-FOLGA)) continue;     // longe: nem raiz
      const d=Math.sqrt(q2)||0.01;
      if(d<min-FOLGA){
        const e=(min-FOLGA-d)*MACIEZ;
        a._edx+=dx/d*e; a._edy+=dy/d*e;
      }
    }
    /* e agora o movimento, um por disco — quem está sentado na roda é
       obstáculo pros outros e não sai da cadeira (22/09/2026) */
    for(const d of t)
      if((d._edx || d._edy) && !d.sentado) A.empurrar(d, d._edx, d._edy);
  }

  /* =======================================================
     DEBANDADA — dois motivos pra um bonde quebrar

     1. PREÇO DE SANGUE: passou de `P.debandada` por cento de caídos.
        Vale pros dois lados, inclusive o do jogador — é o combinado.
     2. INFERIORIDADE NUMÉRICA: o lado tem 40% ou menos de gente de pé
        que o outro (ver MINORIA). Corre no primeiro quadro em que
        reconhece o tamanho do outro bonde, sem ninguém
        encostar em ninguém: bonde de doze não encara bonde de quarenta
        pra ver no que dá, e fingir que encara era o que fazia a rua
        parecer um simulador em vez de uma rua.

     Três travas no gatilho novo:

     · NÃO VALE PRO BONDE DO JOGADOR. Quem manda nele é ele; a única
       coisa que o quebra sem ordem é o preço de sangue combinado. IA
       decidindo por conta própria que a sua torcida vai correr é
       exatamente o que já foi consertado uma vez aqui.
     · PISO DE SEIS, o mesmo do preço de sangue: numa briga de três
       contra seis "metade" não quer dizer nada.
     · DE PERTO. Eles não correm de longe: deixam o bonde chegar, veem
       o tamanho a um passo, e aí viram as costas — `J.encostou`, que é
       ter inimigo dentro do alcance de busca (110/130 px). Disparar no
       instante em que a cena acorda (260 px, o alcance do gatilho)
       punha os dois bondes longe demais pra alguém alcançar alguém, e
       aí não existia briga nenhuma pra jogar.
     · FORA DOS ARREDORES SÓ, E COM A CENA ACORDADA. Nos arredores
       ninguém está brigando — está todo mundo indo pro portão —, e um
       visitante em minoria fugir na abertura acabaria com a cena antes
       de ela começar. Na cena com gatilho (bar, comércio, CT) quem
       defende está dentro e ainda não viu ninguém: não se corre de um
       bonde que você não sabe que chegou.

     Os dois disparam uma vez e não voltam atrás: sem isso o lado
     entraria e sairia do estado a cada disco que cai e cada disco que
     se levanta, e debandada não se desfaz.
     ======================================================= */
  /* O LIMIAR, E POR QUE NÃO É METADE.
     O projeto pedia metade. Medido nos encontros que o mapa produz de
     verdade — 80 esbarrões de rua em 120 dias de jogo de três praças —,
     metade fazia 39% deles acabarem em fuga antes de alguém encostar em
     alguém, e o teto combinado era um terço: passar disso é a rua voltar
     a ser vazia por outro caminho, depois de o RAIO_ENCONTRO ter sido
     subido justamente pra ela ter briga. A 40% dá 29%, que cabe. Os
     outros cortes medidos: 1/3 → 20%, 30% → 15%, 25% → 12,5%. */
  const MINORIA = 0.40;     // 40% ou menos de pé que o outro lado

  /* De quem é o bonde do jogador. O líder é o disco que ele dirige;
     sem líder na cena, vale a marca que o mapa pôs no bonde dele.

     ESTA FUNÇÃO EXISTIA E NÃO ERA CHAMADA. Oito pontos do arquivo
     tinham `'mandante'` cravado como sinônimo de "o nosso lado", e o
     jogo nunca reparou porque o jogador sempre foi o mandante. Atacar
     em viagem (§8.28) inverte isso, e aí o vencedor saía trocado, a
     tecla R não recuava ninguém, a barra da PM media o bonde deles e a
     debandada dizia "os visitantes correram" quando quem correu era o
     nosso pessoal. Nenhum `'mandante'` literal sobrou como sinônimo de
     nosso — os que restam são o nome do lado, e só. */
  function ladoDoJogador(J){
    const l = J.discos.find(d=>d.lider);
    if(l) return l.lado;
    const meu = J.discos.find(d=>d.doJogador);
    return meu ? meu.lado : (J.ladoNosso || 'mandante');
  }
  const ladoDeles = J => OUTRO_LADO[ladoDoJogador(J)];

  /* recuar é do LADO, e cada lado tem a sua bandeira: a nossa é a tecla
     R (`J.recuando`), a deles é a decisão da IA (`J.recuoVisitante`) */
  const recuando = (J, lado) => (lado === ladoDoJogador(J)
    ? !!J.recuando : !!J.recuoVisitante) || !!(J.recuoChamado && J.t < (J.recuoChamado[lado]||0));

  function checarDebandada(J){
    const meuLado = ladoDoJogador(J);
    const pe = {mandante:dePe(J,'mandante'), visitante:dePe(J,'visitante')};
    for(const lado of ['mandante','visitante']){
      if(J.debandou[lado]) continue;
      const total=J.total[lado], caidos=J.caidos[lado];
      if(total < 6) continue;
      let motivo = null;
      /* NA ARQUIBANCADA SE BRIGA (régua do dono, 19/08/2026): o setor
         é curral cercado de grade — não existe olhar o tamanho do outro
         e sair andando. Lá a cena declara `debandadaEm` (50% de baixas,
         o dobro do preço de sangue de rua) e `semFugaPorMinoria`, e por
         isso o confronto sempre acontece. */
      const precoDeSangue = D.debandadaEm || P.debandada;
      if(caidos/total >= precoDeSangue/100) motivo = 'baixas';
      else if(!D.semFugaPorMinoria &&
              lado !== meuLado && !fugaPelaEntrada() && J.acordou &&
              (J.encostou||{})[lado] && pe[lado] > 0 &&
              pe[lado] <= pe[OUTRO_LADO[lado]] * MINORIA) motivo = 'minoria';
      if(!motivo) continue;
      J.debandou[lado]=true;
      J.debandouPor[lado]=motivo;
      /* A FAIXA SAI ANTES DO BONDE (correção do dono, 09/09/2026):
         quem corre logo de cara recolhe a faixa e a bandeira primeiro —
         dois vão tirar, e só depois fogem com ela na mão */
      recolherAntesDeFugir(J, lado);
      (J.correuEm=J.correuEm||{})[lado]=J.correuEm[lado]??J.t;
      const meu = lado === meuLado;
      const txt = motivo==='minoria'
        ? (meu ? _t('Seu pessoal viu o tamanho deles e correu.')
               : _t('Eles viram o tamanho do bonde e correram.'))
        : (meu ? _t('Seu pessoal correu.') : _t('Os visitantes correram.'));
      logar(J, txt, meu?'r':'a');
      aviso(J, meu?_t('Seu pessoal correu'):_t('Eles correram'), meu?'#d9705f':'#7098d9');
    }
    soltarFuga(J);
  }

  /* =======================================================
     NINGUÉM VIRA AS COSTAS NO MESMO QUADRO

     Debandada não é coreografia. Uns entendem na hora, outros ainda
     estão olhando pro lado quando o bonde já saiu andando — e é essa
     ponta atrasada que dá ao jogador a chance de segurar alguém.

     Sem ela a fuga é aritmética fechada e o resultado é sempre o
     mesmo: eles quebram no alcance do gatilho da cena (260 px), a boca
     de rua deles fica a 80 px do posto onde nasceram, e ninguém
     alcança ninguém em cena nenhuma — o jogador que rastreou o rival
     pela cidade abre a briga pra assistir ela terminar sozinha. Com
     2,2 s de rabo, quem persegue (que corre no mesmo passo, ver
     `inimigoFugindo`) chega na boca da rua antes dos últimos.
     ======================================================= */
  const ATRASO_FUGA = 2.6;
  function recolherAntesDeFugir(J, lado){
    for(const F of (J.faixas || [])){
      if(F.lado !== lado || F.estado !== 'exposta') continue;
      F.estado = 'recolhendo'; escolherRecolhedores(J, F);
      logar(J, F.tipo === 'bandeira' ? _t('A {nome} recolhe a bandeira antes de sair.', {nome:F.nome})
                                     : _t('A {nome} recolhe a faixa antes de sair.', {nome:F.nome}), 'a');
    }
  }
  function soltarFuga(J){
    for(const d of J.discos){
      if(!d.vivo || d.fugindo || !J.debandou[d.lado]) continue;
      /* quem está tirando a faixa não vira as costas ainda: termina de
         tirar e corre com ela (ver atualizarFaixa) */
      if(d.faixaIndo) continue;
      /* quem chegou depois num lado que já quebrou também tem o seu
         instante — o retardatário entra na cena e vê o bonde correndo */
      if(d.correEm == null){
        /* e o rabo não é sorteio puro: quem está de frente pro outro
           bonde é o último a virar as costas, porque antes precisa se
           desvencilhar. Quem está no fundo já saiu andando. É esse
           atraso da linha de frente que dá ao perseguidor os dois
           segundos de que ele precisa pra cobrir os 130 px do alcance
           de busca — sem ele, dois discos na mesma velocidade nunca se
           encontram. */
        const encarando = !!inimigoAlcancavel(J, d, 160);
        d.correEm = J.t + (encarando ? ATRASO_FUGA : 0) + U.rng()*0.6;
      }
      else if(J.t >= d.correEm) d.fugindo = true;
    }
  }

  /* =======================================================
     A ORDEM DE CORRER (pedido do dono, 22/08/2026)

     Debandada é o bonde quebrando sozinho, por sangue ou por medo do
     tamanho do outro. ISTO É OUTRA COISA: é o presidente mandando
     correr antes de tomar prejuízo — poupar ficha custa a briga, e a
     conta é do jogador.

     Por isso não tem rabo: `soltarFuga` dá 2,6 s de atraso a quem está
     encarando o outro bonde, porque quem quebra sozinho demora a virar
     as costas. Ordem dada é ordem cumprida — todo mundo vira de uma
     vez, o líder inclusive, e cada um sai pela rota do seu spawn. A
     cena fecha sozinha quando o último sumir, pelo caminho de sempre.
     ======================================================= */
  function mandarFugir(J){
    if(!J || J.fase !== 'ativo') return 0;
    const meu = ladoDoJogador(J);
    let n = 0;
    for(const d of J.discos){
      if(!d.vivo || d.lado !== meu || d.fugindo) continue;
      d.fugindo = true;
      d.correEm = J.t;
      d.entrando = false;
      n++;
    }
    if(!n) return 0;
    J.debandou[meu] = true;
    J.debandouPor[meu] = 'ordem';
    (J.correuEm=J.correuEm||{})[meu]=J.correuEm[meu]??J.t;
    J.fugaOrdenada = true;
    /* recuo ligado junto da fuga só atrapalha: são duas ordens de andar
       pra trás no mesmo bonde, e a fuga é a que vale */
    J.recuando = false;
    logar(J, _t('Ordem de correr: todo mundo pra saída.'), 'r');
    aviso(J, _t('TODO MUNDO CORRENDO'), '#d9705f');
    return n;
  }
  /* o bonde correndo não bate, não recua e não joga pedra */
  const emFuga = J => !!(J && J.fugaOrdenada);

  /* ---------- ações do jogador ---------- */
  function restaCd(J,tipo){
    return Math.max(0,(tipo==='pedra'?J.cdPedraAte:J.cdBombaAte)-J.t);
  }
  /* dá pra jogar agora? (a cena de cima pergunta antes de abrir a mira) */
  function podeArremessar(J,tipo){
    if(!J || J.fase!=='ativo' || J.semArmas || emFuga(J) || restaCd(J,tipo)>0) return false;
    if(tipo==='bomba' && J.bombas<=0) return false;
    return !!J.discos.find(d=>d.lider&&d.vivo);
  }
  /* `mira` é o ponto escolhido pelo jogador (a mira em arco da cena de
     cima); sem ela, joga no inimigo mais perto, como sempre */
  function arremessar(J,tipo,mira){
    if(J.fase!=='ativo'||J.semArmas||emFuga(J)||restaCd(J,tipo)>0) return;
    const l=J.discos.find(d=>d.lider&&d.vivo);
    if(!l) return;
    const alcance = tipo==='pedra'?P.alcancePedra:P.alcanceBomba;

    let alvo=mira ? {x:mira.x, y:mira.y} : null, md=1e9;
    if(!alvo)
    for(const o of porPerto(J,l.x,l.y,alcance*1.6)){
      if(!o.vivo||!inimigos(l.lado,o.lado)) continue;
      const d=U.dist(l.x,l.y,o.x,o.y);
      if(d<md){md=d;alvo=o;}
    }
    if(!mira && (!alvo||md>alcance*1.6)){
      let g=null; md=1e9;
      for(const x of J.grades){
        if(x.hp<=0) continue;
        const d=U.dist(l.x,l.y,x.x,x.y);
        if(d<md){md=d;g=x;}
      }
      alvo=g;
    }
    if(!alvo){logar(J,_t('Não tem em quem jogar daqui.'),'p');return;}

    let ax=alvo.x, ay=alvo.y;
    const dx=ax-l.x, dy=ay-l.y, dist=hyp(dx,dy)||1;
    if(dist>alcance){ax=l.x+dx/dist*alcance; ay=l.y+dy/dist*alcance;}

    if(tipo==='bomba'){ if(J.bombas<=0) return; J.bombas--; }
    if(tipo==='pedra') J.cdPedraAte=J.t+P.cdPedra; else J.cdBombaAte=J.t+P.cdBomba;
    l.hostil=4.0; l.arremesso={t:0.55, tipo};
    J.armas[l.lado][tipo]++;
    J.projeteis.push(new Projetil(l.x,l.y,ax,ay,tipo,l.lado));
  }

  /* =======================================================
     O BRAÇO DELES
     A mesma arma, a mesma física e o mesmo alcance do jogador —
     o que muda é quem decide. Ele joga bomba só quando compensa
     (três ou mais juntos no raio) e pedra no resto do tempo, com
     cadência mais lenta que a sua: a vantagem do jogador deixa
     de ser ter pedra e passa a ser saber quando jogar.
     ======================================================= */
  function iaArremesso(J, dt){
    if(J.semArmas) return;
    J.cdBraco = J.cdBraco || {};
    const ladoIA = (J.ladoNosso||'mandante')==='mandante' ? 'visitante' : 'mandante';
    if(J.t < (J.cdBraco._varredura||0)) return;
    J.cdBraco._varredura = J.t + 0.15;   // seis olhadas por segundo bastam

    let alvos=null;
    for(const b of J.discos){
      if(b.lado!==ladoIA || !b.arremessador || !b.vivo || b.fugindo || b.fugaBomba) continue;
      if(b.atordoado>0 || b.derrubado>0 || J.t < (b.cdBracoAte||0)) continue;
      if(!agressivo(J,b)) continue;
      if(b.guarda && !J.acordou) continue;
      /* já está no contato: usa a mão, não a pedra */
      if(b.linha==='frente' && inimigoAlcancavel(J,b,40)) continue;
      if(!alvos){
        alvos=J.discos.filter(d=>d.vivo && inimigos(ladoIA,d.lado) && !d.fugindo);
        if(!alvos.length) return;
      }

      /* bomba automática é só da IA: a nossa bomba é decisão do
         jogador, na tecla E. Ela sai quando compensa — quatro ou mais
         juntos no raio — e nunca em cima do próprio pé. Uma por vez
         por lado: `cdBraco[lado]` é o intervalo entre bombas do lado. */
      let melhor=null, maior=0;
      if(J.bombasRival>0 && J.t >= (J.cdBraco[ladoIA]||0)) for(const a of alvos){
        const da=U.dist(b.x,b.y,a.x,a.y);
        if(da > P.alcanceBomba*0.6 || da < RAIO_BOMBA*0.8) continue;
        if(!A.livre(b.x,b.y,a.x,a.y)) continue;
        let n=0;
        for(const o of alvos) if(U.dist(o.x,o.y,a.x,a.y)<80) n++;
        if(n>maior){maior=n; melhor=a;}
      }
      let tipo=null, alvo=null;
      if(melhor && maior>=4){ tipo='bomba'; alvo=melhor; }
      else {
        let md=1e9;
        for(const a of alvos){
          const da=U.dist(b.x,b.y,a.x,a.y);
          if(da<md && da<=P.alcancePedra && da>28 && A.livre(b.x,b.y,a.x,a.y)){md=da; alvo=a;}
        }
        if(alvo) tipo='pedra';
      }
      if(!alvo) continue;

      /* mira torta: ele erra mais que o jogador, e erro de bomba é o
         que impede que um único braço decida a briga sozinho */
      const erro = tipo==='bomba' ? 34 : 22;
      const ax = alvo.x + U.entre(-erro,erro), ay = alvo.y + U.entre(-erro,erro);
      if(tipo==='bomba'){ J.bombasRival--; J.cdBraco[ladoIA] = J.t + P.cdBomba*1.5; }
      /* cada braço tem a cadência dele, bem mais lenta que a do jogador:
         com três tacando, o lado da IA soma uma pedra a cada 2,5 s.
         Medido na bancada: com 2,4–3,6× eram 20 pedras por briga contra
         5 do braço único de antes, e o lado do jogador — cuja pedra é
         manual — não ganhava mais nenhuma. */
      b.cdBracoAte = J.t + (tipo==='bomba' ? P.cdBomba*2.2 : P.cdPedra*U.entre(3.2,4.8));
      b.hostil=4.0; b.arremesso={t:0.55, tipo};
      b.viraPara = rumoPara(b, {x:ax, y:ay});
      J.armas[b.lado][tipo]++;
      J.projeteis.push(new Projetil(b.x,b.y,ax,ay,tipo,b.lado));
      if(tipo==='bomba'){
        J.alerta=Math.min(100,J.alerta+10);
        logar(J,_t('Bomba deles.'),'a');
      }
    }
  }
  function alternarRecuo(J){
    if(J.fase!=='ativo'||emFuga(J)) return;
    J.recuando=!J.recuando;
    logar(J, J.recuando?_t('Recuando pro ponto de saída.'):_t('De volta pra cima.'),'r');
  }
  function noPortao(J){
    const l=J.discos.find(d=>d.lider&&d.vivo);
    if(!l) return null;
    const e=D.entradas.find(x=>x.id===l.entrada);
    if(!e) return null;
    return U.dist(l.x,l.y,e.x,e.y) < (e.raio||34)+8 ? e : null;
  }

  /* =======================================================
     DESENHO
     ======================================================= */
  function corLado(l,claro){
    if(l==='visitante') return claro?'#e8e8e8':'#2a5fa8';
    return claro?'#e8e4dc':'#c0392b';
  }
  /* O DISCO TEM DUAS CORES, E AS DUAS SÃO DA TORCIDA.
     Círculo externo na primária, miolo na secundária — que é o que a
     camisa faz. Antes só a externa era da torcida e o miolo caía no tom
     claro genérico do lado, então a segunda cor não aparecia em lugar
     nenhum do jogo e duas torcidas de primária igual viravam o mesmo
     disco. Torcida sem segunda cor de verdade (paleta de uma cor só, ou
     com a primária repetida) continua com o miolo genérico, e nas cenas
     soltas da bancada as duas camadas continuam sendo as do lado. */
  const corDisco = (d, claro) => claro ? (d.cor2 || corLado(d.lado, true))
                                       : (d.cor  || corLado(d.lado, false));
  function desenharDisco(c,d){
    /* O TREMOR É 70% MENOR NO DESENHO (pedido do dono, 18/08/2026):
       a amplitude cheia (±3px por eixo, a cada quadro) virava chiado
       na hora do contato e ninguém entendia a briga — pior ainda com
       o zoom. O `tremor` em si continua igual pra quem o lê como
       estado (decaimento, acúmulo por golpe); só a sacudida encolhe. */
    const tx=d.tremor?(Math.random()-0.5)*d.tremor*0.3:0;
    const ty=d.tremor?(Math.random()-0.5)*d.tremor*0.3:0;
    const x=d.x+tx, y=d.y+ty;
    if(!d.vivo){
      if(d.entrou) return;
      c.globalAlpha=d.preso?.5:.33;
      c.fillStyle='#000'; c.beginPath(); c.ellipse(x,y,d.r,d.r*.6,0,0,7); c.fill();
      c.strokeStyle=d.preso?'#5fa87d':corDisco(d,false); c.lineWidth=2.5;
      c.beginPath(); c.ellipse(x,y,d.r,d.r*.6,0,0,7); c.stroke();
      c.globalAlpha=1; return;
    }
    c.fillStyle='rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(x+2,y+4,d.r,d.r*.82,0,0,7); c.fill();
    /* O DISCO VESTE A CAMISA DA TORCIDA (pedido do dono, 18/08/2026):
       base na primária; com TRÊS cores, duas listras finas no meio —
       secundária e terciária, camisa do São Paulo; com DUAS, só a
       borda na secundária; com uma, sólido. O miolo escuro saiu de
       todas, e o miolo claro genérico (que dava cor de time nenhum)
       só sobrevive nas cenas da bancada, sem torcida de verdade. */
    const base = d.cor || corLado(d.lado, false);
    const sec  = d.cor ? d.cor2 : corLado(d.lado, true);
    const ter  = d.cor ? d.cor3 : null;
    c.fillStyle=base; c.beginPath(); c.arc(x,y,d.r,0,7); c.fill();
    /* UM PADRÃO SÓ, EM CENA NENHUMA DIFERENTE (pedido do dono,
       20/08/2026): base na primária e a camisa em LISTRA FINA na
       borda — uma listra pra quem tem duas cores, duas pra quem tem
       três, e a MESMA grossura nos dois casos. O que muda de uma
       torcida pra outra é quantas listras, nunca a espessura delas.

       Antes a borda comia o disco: 2 px de anel num raio de 7
       deixavam um miolo de 3 px de primária, e num tricolor sobravam
       menos ainda — o disco lia como alvo de tiro, e a cor que a
       torcida usa pra se chamar era a que menos aparecia. A listra é
       fração do raio (20%, subido de 16% a pedido do dono em
       20/08/2026), então o líder, que é maior, tem a mesma proporção
       do resto: o padrão não muda nem por disco nem por cena. */
    const LISTRA = Math.max(1.2, d.r*0.20);
    if(sec){
      c.strokeStyle=sec; c.lineWidth=LISTRA;
      c.beginPath(); c.arc(x,y,d.r-LISTRA/2,0,7); c.stroke();
      if(ter){
        c.strokeStyle=ter; c.lineWidth=LISTRA;
        c.beginPath(); c.arc(x,y,d.r-LISTRA*1.5,0,7); c.stroke();
      }
    }
    /* contorno fino: o disco tem de se ler sobre qualquer chão */
    c.strokeStyle='rgba(0,0,0,.45)'; c.lineWidth=1.2;
    c.beginPath(); c.arc(x,y,d.r,0,7); c.stroke();
    /* o bico: pra onde está virado, que é pra onde bate */
    { const fx=Math.sin(d.rumo||0), fy=Math.cos(d.rumo||0), px=-fy, py=fx, r=d.r;
      c.fillStyle='rgba(255,255,255,.85)'; c.beginPath();
      c.moveTo(x+fx*(r+2.5), y+fy*(r+2.5));
      c.lineTo(x+fx*(r-2)+px*2.4, y+fy*(r-2)+py*2.4);
      c.lineTo(x+fx*(r-2)-px*2.4, y+fy*(r-2)-py*2.4);
      c.closePath(); c.fill(); }
    if(d.lider){c.strokeStyle='#e0b040';c.lineWidth=3;c.beginPath();c.arc(x,y,d.r+3,0,7);c.stroke();}
    if(d.golpe>0){c.strokeStyle=`rgba(255,235,190,${d.golpe*6})`;c.lineWidth=2;
      c.beginPath();c.arc(x,y,d.r+6,0,7);c.stroke();}
    desenharRotulo(c,d,x,y);
  }
  /* vida e nome ficam no 2D mesmo quando o corpo é boneco por cima —
     salvo o nome e o anel do líder, que a ponte passa pra camada de
     cima com `semNomeDoLider` (pedido do dono, 08/09/2026) */
  let semNomeDoLider = false;
  function desenharRotulo(c,d,x,y){
    if(x===undefined){ x=d.x; y=d.y; }
    /* ESTUDO (06/09/2026): a sombra da torcida no chão, na 2ª cor —
       por baixo do boneco, que a camada 3D desenha por cima */
    /* o anel no chão mora na camada 3D (bonecos3.anelNoChao), no pé
       do boneco; aqui ficou só nome e vida */
    if(d.hp<d.hpMax){
      const w=d.r*2, p=Math.max(0,d.hp/d.hpMax);
      c.fillStyle='rgba(0,0,0,.6)'; c.fillRect(x-w/2,y-d.r-9,w,3);
      c.fillStyle=p>.5?'#6a9c4a':p>.25?'#c8a03c':'#b6432f'; c.fillRect(x-w/2,y-d.r-9,w*p,3);
    }
    if(d.lider && !semNomeDoLider){
      c.font='600 10px "IBM Plex Mono",monospace'; c.textAlign='center';
      c.fillStyle='rgba(0,0,0,.75)'; c.fillText(d.nome,x+1,y-d.r-13);
      c.fillStyle='#e0b040';         c.fillText(d.nome,x,y-d.r-14);
      c.strokeStyle='rgba(224,176,64,.9)'; c.lineWidth=2;
      c.beginPath(); c.arc(x,y,d.r+5,0,7); c.stroke();
    }
  }
  function desenharPolicial(c,p,t){
    if(!p.vivo){
      c.globalAlpha=.3; c.fillStyle='#1e3a2c';
      c.beginPath(); c.ellipse(p.x,p.y,p.r,p.r*.6,0,0,7); c.fill(); c.globalAlpha=1; return;
    }
    c.fillStyle='rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(p.x+1.5,p.y+3,p.r,p.r*.85,0,0,7); c.fill();
    c.fillStyle='#1e3a2c'; c.beginPath(); c.arc(p.x,p.y,p.r,0,7); c.fill();
    c.fillStyle='#3f7d5a'; c.beginPath(); c.arc(p.x,p.y,p.r*.62,0,7); c.fill();
    c.fillStyle='#0f1a14'; c.beginPath(); c.arc(p.x,p.y,p.r*.32,0,7); c.fill();
    const b=(Math.sin(t*6+p.giro)+1)/2;
    c.strokeStyle=`rgba(${b>0.5?'220,70,60':'80,140,235'},.8)`; c.lineWidth=2;
    c.beginPath(); c.arc(p.x,p.y,p.r+4,0,7); c.stroke();
    if(p.carga){
      c.strokeStyle='rgba(95,168,125,.55)'; c.lineWidth=1.5;
      c.beginPath(); c.arc(p.x,p.y,p.r+9,0,7); c.stroke();
      c.fillStyle='rgba(232,228,220,.75)'; c.fillRect(p.x-7,p.y-p.r-6,14,4);
    }
  }
  function desenharProjetil(c,p){
    if(p.noChao){
      /* no chão, pavio queimando: a zona de perigo aparece pra todo
         mundo, e a faísca pisca mais rápido perto do estouro */
      const k = 1 - (p.explodeEm - p.t)/p.pavio;
      c.setLineDash([6,5]); c.lineWidth=1.5;
      c.strokeStyle=`rgba(226,80,40,${0.3+0.4*k})`;
      c.beginPath(); c.arc(p.x,p.y,RAIO_BOMBA,0,7); c.stroke(); c.setLineDash([]);
      c.fillStyle=`rgba(226,80,40,${0.05+0.08*k})`; c.fill();
      c.fillStyle='rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(p.x,p.y+3,6,3,0,0,7); c.fill();
      c.fillStyle='#c8562f'; c.beginPath(); c.arc(p.x,p.y-2,7,0,7); c.fill();
      if(Math.sin(p.t*(30+k*70))>0){
        c.fillStyle='#ffd35a'; c.beginPath(); c.arc(p.x+5,p.y-9,2.5,0,7); c.fill();
      }
      return;
    }
    if(p.morto){
      if(p.explosao!==undefined){
        const k=p.explosao/0.45;
        c.strokeStyle=`rgba(226,140,60,${1-k})`; c.lineWidth=4*(1-k);
        c.beginPath(); c.arc(p.x,p.y,20+k*76,0,7); c.stroke();
      }
      return;
    }
    const alt=Math.sin((p.t/p.dur)*Math.PI)*36;
    c.fillStyle='rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(p.x,p.y,5,3,0,0,7); c.fill();
    c.fillStyle=p.tipo==='pedra'?'#8d8880':'#c8562f';
    c.beginPath(); c.arc(p.x,p.y-alt,p.tipo==='pedra'?5:7,0,7); c.fill();
  }

  /* =======================================================
     A FAIXA NA CENA (pedido do dono, 09/09/2026)
     Na praça, no estádio e no bar a torcida ATACADA expõe a faixa
     dela, no pé do spawn de guarda. Quando o inimigo chega perto (ou
     a briga estoura), dois dos dela largam o que estão fazendo e vão
     recolher: chegando, ficam 3 s tirando; um dos dois sai com ela na
     mão. Se o portador cai (ferido ou preso), a faixa é tomada pelo
     outro lado — e é isso que o fechamento cobra em prestígio. A cena
     fecha com a faixa ainda no muro e o lado dela derrotado sem
     ninguém de pé: tomada também.
     ======================================================= */
  const CENAS_FAIXA = /^(bar|praca|estadio-|casa-piscina|subsede|sede3d)/;
  /* FAIXA_AFASTA: o portador tenta ficar a pelo menos isto de qualquer inimigo */
  const FAIXA_TIRAR = 3.0, FAIXA_ALCANCE = 180, FAIXA_AFASTA = 200;
  /* O QUE CADA CENA EXPÕE (pedido do dono, 09/09/2026): no bar, bandeira
     em 70% das vezes e faixa nas outras; na concentração (a praça),
     meio a meio; no estádio, faixa E bandeira lado a lado — e TODO
     setor de toda torcida presente estende as suas. */
  const CHANCE_BANDEIRA = {bar:0.7, praca:0.5, casa:0.5};
  function montarFaixas(J, cfg){
    if(!cfg || !D.id || !CENAS_FAIXA.test(D.id)) return [];
    const PAT = TO.patrimonio, E = TO.estado && TO.estado.E;
    if(!PAT || !E) return [];
    const estadio = /^estadio-/.test(D.id);
    const fora = [];
    if(estadio){
      /* um par por SETOR: cada bonde com torcida conhecida estende */
      const meu = ladoDoJogador(J);
      const vistos = new Set();
      for(const [sid, b] of Object.entries(J.setores || {})){
        if(!b) continue;
        const id = b.nossa ? E.torcida.id : b.id;
        if(!id) continue;
        const sp = D.spawns.find(x=>x.id === sid);
        if(!sp) continue;
        /* dois setores do mesmo bonde (bonde espalhado): uma faixa só */
        if(vistos.has(id)) continue; vistos.add(id);
        const lado = sp.lado;
        const fx = montarUma(J, cfg, id, lado, sp, 'faixa');
        const bd = montarUma(J, cfg, id, lado, sp, 'bandeira');
        if(fx) fora.push(fx);
        if(bd) fora.push(bd);
      }
      /* a de quem defende primeiro (a ponte e os testes olham J.faixa) */
      const def = cfg.faixaDefensor === 'eles' ? OUTRO_LADO[meu] : meu;
      fora.sort((x,y)=>(x.lado===def?0:1)-(y.lado===def?0:1) || (x.tipo==='faixa'?0:1)-(y.tipo==='faixa'?0:1));
      return fora;
    }
    const quem = cfg.faixaDefensor;
    if(!quem) return [];
    const meu = ladoDoJogador(J), outro = OUTRO_LADO[meu];
    /* NA SUBSEDE, A FAIXA DELA (dono, 11/10/2026): "{TORCIDA} {CIDADE}",
       só ela, e só se a subsede ainda tem a dela */
    const FS = cfg.faixaSub;
    if(/^subsede/.test(D.id) && FS){
      if(!FS.tem) return [];
      const lado = quem === 'nos' ? meu : outro;
      const F = montarUma(J, cfg, FS.torcidaId, lado, null, 'faixa', {variante:'sub:' + (FS.cidadeNome || ''), subsede:FS.cidade});
      return F ? [F] : [];
    }
    const ordem = quem === 'ambos' ? ['nos','eles'] : [quem];
    for(const q of ordem){
      const lado = q === 'nos' ? meu : outro;
      const id = q === 'nos' ? E.torcida.id : cfg.rivalId;
      if(!id) continue;
      const chave = D.id === 'bar' ? 'bar' : D.id === 'casa-piscina' ? 'casa' : 'praca';
      const querBandeira = U.rng() < (CHANCE_BANDEIRA[chave] || 0);
      const ordemTipos = querBandeira ? ['bandeira','faixa'] : ['faixa','bandeira'];
      for(const tipo of ordemTipos){
        const F = montarUma(J, cfg, id, lado, null, tipo);
        if(F){ fora.push(F); break; }
      }
    }
    return fora;
  }
  /* monta UMA peça (faixa ou bandeira) de uma torcida num lado/setor;
     null se a torcida não tem a peça */
  function montarUma(J, cfg, id, lado, spawn, tipo, sub){
    const PAT = TO.patrimonio, E = TO.estado.E;
    const nossa = id === E.torcida.id;
    let o, quantas = 1;
    if(sub){
      o = nossa ? E.torcida : TO.mundo.torcida(id);
      if(!o) return null;
    } else if(nossa){
      const lista = tipo === 'bandeira' ? PAT.bandeirasDe(E).nossas : PAT.faixasDe(E).nossas;
      if(!lista.length) return null;
      o = E.torcida; quantas = lista.length;
    } else {
      o = TO.mundo.torcida(id);
      if(!o) return null;
      const t = PAT.faixasIA(E, o.id);
      if(!t || (tipo === 'bandeira' ? t.bandeiras : t.faixas) <= 0) return null;
      quantas = tipo === 'bandeira' ? t.bandeiras : t.faixas;
    }
    /* qual das faixas da torcida sai hoje: sorteio entre as que ela tem
       (cada uma tem o seu dizer — ver `dizerDaFaixa`) */
    const variante = sub ? sub.variante : Math.floor(U.rng() * Math.max(1, quantas));
    const guardas = D.spawns.filter(sp=>sp.lado===lado && sp.guarda);
    const doLado = D.spawns.filter(sp=>sp.lado===lado);
    const base = spawn ? [spawn] : guardas.length ? guardas
               : doLado.length ? [doLado.find(sp=>sp.jogador) || doLado[0]] : [];
    if(!base.length) return null;
    const cx = base.reduce((a,sp)=>a+sp.x,0)/base.length;
    const cy = base.reduce((a,sp)=>a+sp.y,0)/base.length;
    const cores = TO.mundo.coresDaTorcida ? TO.mundo.coresDaTorcida(o) : {};
    const bandeira = tipo === 'bandeira';
    const F = {tipo, lado, spawn: spawn ? spawn.id : null, torcidaId:o.id, nome:o.nome, nossa, cores,
            x: U.limitar(cx, 60, A.W-60), y: U.limitar(cy-30, 24, A.H-24),
            w: bandeira ? 19 : 76, h:19, dir:null, estado:'exposta', equipe:[], portador:null,
            equipeN: bandeira ? 1 : 2, semente: (U.rng()*6.28),
            tChegou:null, tEscolha:0, tomadaPor:null, variante, subsede: sub ? sub.subsede : null,
            img: PAT.imagemDaFaixaObj ? PAT.imagemDaFaixaObj(o, tipo, variante) : null};
    /* A FAIXA DE VERDADE (a arte do dono, 29/09/2026) tem a proporção
       dela: a altura sai da tela (que já traz a margem do pano), não do
       1/6 da gerada */
    const telaReal = !bandeira && F.img && F.img.proporcao ? F.img : null;
    if(telaReal) F.h = Math.max(8, Math.round(F.w * telaReal.height / telaReal.width));
    /* ESTENDIDA NA PAREDE (dono, 09/09/2026): a cena diz onde fica a
       parede (ou o alambrado) de cada lado ou de cada setor; a faixa
       pendura ali, e a bandeira fica ao lado dela na mesma parede */
    const lugar = D.faixas && ((spawn && D.faixas[spawn.id]) || D.faixas[lado]);
    if(lugar){
      F.dir = lugar.dir || null;
      F.campo = /^estadio-/.test(D.id);
      F.arco = lugar.arco || null;
      const len = lugar.len || 140;
      if(bandeira){
        /* a bandeira: quadrada, do tamanho de duas alturas de faixa, ao
           lado da faixa (deslocada ao longo da parede) */
        F.w = F.h = Math.round(len/6*1.8);
        const t = F.dir ? [-F.dir[1], F.dir[0]] : [1,0];
        const off = len/2 + F.w/2 + 10;
        /* de um lado ou do outro da faixa — o que tiver chão (o setor
           norte do estádio de 10 mil acaba antes do lado esquerdo) */
        const cand = [[lugar.x + t[0]*off, lugar.y + t[1]*off], [lugar.x - t[0]*off, lugar.y - t[1]*off]];
        const ok = cand.find(([x,y]) => A.livrePara(x, y, 8)) || [lugar.x, lugar.y];
        F.x = ok[0]; F.y = ok[1];
      } else {
        F.x = lugar.x; F.y = lugar.y;
        /* a tela da faixa tem margem transparente em cima e embaixo
           (o pano ondula): a altura sobe na mesma proporção pra que o
           tecido visível continue com 1/6 do comprimento (a de verdade,
           na proporção da arte dela) */
        F.w = len; F.h = telaReal ? Math.round(len * telaReal.height / telaReal.width) : Math.round(len/6 * 1.24);
      }
    }
    /* o lugar da peça na parede: é em volta dele que o bonde fecha
       quando a postura é proteger o material (16/10/2026) */
    F.base = {x:F.x, y:F.y};
    return F;
  }
  /* QUEM SAI DA EQUIPE LARGA A FAIXA (correção do dono, 09/09/2026): o
     recolhedor que debandou, caiu ou sumiu era tirado da equipe mas
     continuava marcado `faixaIndo`/`tirando` — ficava plantado na faixa
     "tirando" pra sempre, e a equipe vazia nunca achava outro. */
  const aptoARecolher = d => d.vivo && !d.fugindo && d.derrubado<=0 && !d.noChao && !d.sumiu;
  function peneirarEquipe(F){
    const fora = (F.equipe||[]).filter(d=>!aptoARecolher(d));
    for(const d of fora){ d.faixaIndo=false; d.tirando=false; }
    F.equipe = (F.equipe||[]).filter(aptoARecolher);
  }
  function escolherRecolhedores(J, F){
    peneirarEquipe(F);
    const n = F.equipeN || 2;
    const cands = J.discos.filter(d=>d.lado===F.lado && (!F.spawn || d.spawn===F.spawn) && d.vivo && !d.lider && !d.fugindo &&
      d.derrubado<=0 && !d.noChao && !d.entrando && !d.sumiu && !d.faixaIndo && !d.comFaixa && !F.equipe.includes(d))
      .sort((a,b)=>U.dist2(a.x,a.y,F.x,F.y)-U.dist2(b.x,b.y,F.x,F.y));
    while(F.equipe.length < n && cands.length) F.equipe.push(cands.shift());
    for(const d of F.equipe) d.faixaIndo = F;
    F.tEscolha = J.t;
  }
  function atualizarFaixas(J, dt){
    for(const F of (J.faixas || [])) atualizarFaixa(J, F, dt);
  }
  function atualizarFaixa(J, F, dt){
    if(!F || F.estado==='tomada') return;
    const inimigo = OUTRO_LADO[F.lado];
    if(F.estado==='exposta'){
      /* na casa de piscina ninguém corre pra faixa antes de a casa
         acordar: a resenha não sabe que tem bonde na rua */
      if(D.gatilho && D.gatilho.soZona && !J.acordou) return;
      const perto = J.discos.some(d=>d.lado===inimigo && d.vivo && !d.entrou && !d.sumiu &&
                                    U.dist(d.x,d.y,F.x,F.y) < FAIXA_ALCANCE);
      if(perto || (!J.paz && J.t > 1.5)){
        F.estado='recolhendo'; escolherRecolhedores(J, F);
        if(F.tipo !== 'bandeira') logar(J, _t('A {nome} corre pra recolher a faixa.', {nome:F.nome}), 'a');
      }
      return;
    }
    if(F.estado==='recolhendo'){
      const antes = F.equipe.length;
      peneirarEquipe(F);
      if(F.equipe.length < (F.equipeN||2) && J.t - F.tEscolha > 0.5) escolherRecolhedores(J, F);
      const noLugar = F.equipe.filter(d=>U.dist(d.x,d.y,F.x,F.y) < d.r+(F.dir ? 30 : 18));
      for(const d of F.equipe) d.tirando = noLugar.includes(d);
      if(noLugar.length){
        if(F.tChegou==null) F.tChegou = J.t;
        if(J.t - F.tChegou >= FAIXA_TIRAR){
          const p = noLugar[0];
          const equipe = F.equipe.slice();
          for(const d of F.equipe){ d.faixaIndo=false; d.tirando=false; }
          F.equipe = []; F.estado='na-mao'; F.portador=p; p.comFaixa=F;
          logar(J, F.tipo === 'bandeira'
            ? _t('{quem} saiu com a bandeira da {nome} na mão.', {quem:p.nome, nome:F.nome})
            : _t('{quem} saiu com a faixa da {nome} na mão.', {quem:p.nome, nome:F.nome}), 'a');
          /* o bonde já correu: quem tirou corre agora, com a peça */
          if(J.debandou && J.debandou[F.lado]) for(const d of equipe) d.fugindo = true;
        }
      } else if(antes && !F.equipe.length) F.tChegou = null;
      return;
    }
    if(F.estado==='na-mao'){
      const p = F.portador;
      if(!p) { F.estado='exposta'; return; }
      F.x = p.x; F.y = p.y;
      /* `vivo` é falso também pra quem SAIU pelo túnel — e quem saiu
         levou a peça. Só entrega quem cai ferido ou preso. */
      if(p.caido || p.preso){
        p.comFaixa=false; F.estado='tomada'; F.tomadaPor=inimigo; F.tTomada=J.t;
        logar(J, F.tipo === 'bandeira' ? _t('Tomaram a bandeira da {nome}!', {nome:F.nome})
                                       : _t('Tomaram a faixa da {nome}!', {nome:F.nome}), 'r');
        aviso(J, F.tipo === 'bandeira' ? _t('Bandeira tomada!') : _t('Faixa tomada!'), '#ffd35a');
      }
    }
  }
  /* o que a cena devolve no fim, peça a peça: tomada ou não, e por quem */
  function fimDeUmaFaixa(J, F, venceuMandante){
    if(!F) return null;
    const inimigo = OUTRO_LADO[F.lado];
    let tomada = F.estado==='tomada', por = F.tomadaPor;
    if(!tomada && F.estado!=='na-mao'){
      /* SÓ PERDE A PEÇA QUEM CAI (correção do dono, 09/09/2026): a
         faixa ainda na parede só é tomada se a torcida dona não tem
         NINGUÉM de pé — quem fugiu vivo pelo túnel levou a faixa
         junto; antes, o time que debandava inteiro entregava todas */
      const donaViva = J.discos.some(d=>d.lado===F.lado && (!F.spawn || d.spawn===F.spawn) && !d.caido && !d.preso);
      const inimigoVenceu = inimigo==='mandante' ? venceuMandante : !venceuMandante;
      if(!donaViva && inimigoVenceu){ tomada = true; por = inimigo; }
    }
    return {tomada, por, tipo:F.tipo || 'faixa', lado:F.lado, torcidaId:F.torcidaId, nome:F.nome, nossa:F.nossa, estado:F.estado,
            variante:F.variante || 0, subsede:F.subsede || null};
  }
  function fimDasFaixas(J, venceuMandante){
    return (J.faixas || []).map(F=>fimDeUmaFaixa(J, F, venceuMandante)).filter(Boolean);
  }
  /* a de quem defende (a primeira) — o nome antigo, pra ponte e testes */
  function fimDaFaixa(J, venceuMandante){
    const todas = fimDasFaixas(J, venceuMandante);
    return todas.find(f=>f.tomada) || todas[0] || null;
  }
  function desenharFaixas(c, J){
    for(const F of (J.faixas || [])) desenharFaixa(c, J, F);
  }
  /* =======================================================
     O DESENHO DA PEÇA ESTENDIDA
     Nunca reta demais (régua do dono, 09/09/2026): o pano é
     desenhado em fatias, o topo preso na corda e a barra de baixo
     caindo mais no meio, com uma ondinha pra parecer tecido.
     ======================================================= */
  /* A SOMBRA DO PANO SEM `filter` (10/09/2026). Desenhar o pano em preto
     com `c.filter='brightness(0)'` é o jeito curto e é o jeito caro: o
     filtro do canvas 2D força um caminho de composição à parte, e ele
     era pago em CADA fatia de CADA faixa de CADA quadro. Medido no
     estádio de 40 mil, 8 faixas na tela: 1,98 ms por quadro só de pano,
     dos quais 1,51 ms eram o filtro.
     No lugar dele vai uma silhueta preta pré-rendida uma vez por
     imagem, guardada num WeakMap — a sombra vira um `drawImage` comum.
     Não se guarda silhueta de imagem ainda sem tamanho: a faixa chega
     por `Image` e pode não ter carregado no primeiro quadro. */
  const _silhuetas = new WeakMap();
  function silhuetaDe(img){
    const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
    if(!iw || !ih) return null;
    const guardado = _silhuetas.get(img);
    if(guardado && guardado.w === iw && guardado.h === ih) return guardado.cv;
    const cv = document.createElement('canvas'); cv.width = iw; cv.height = ih;
    const x = cv.getContext('2d');
    x.drawImage(img, 0, 0, iw, ih);
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = '#000'; x.fillRect(0, 0, iw, ih);
    _silhuetas.set(img, {w:iw, h:ih, cv});
    return cv;
  }
  /* o pano é liso (o dono reprovou a barriga em 09/09/2026), então
     `dySag` devolve 0 sempre e as 28 fatias desenham o mesmo retângulo
     lado a lado — um `drawImage` só dá o MESMO pixel por 1/20 do custo.
     A conta fica genérica: se a queda for zero, uma fatia basta. */
  function panoLiso(dySag){
    return dySag(0) === 0 && dySag(0.5) === 0 && dySag(1) === 0;
  }
  function fatiasDoPano(c, F, w, h, N, dySag, sombra){
    /* desenha no referencial já transladado/girado: topo em -h/2.
       `sombra`: o mesmo pano em preto, deslocado — a sombra acompanha a
       ondulação em vez de ser um retângulo atrás */
    const img = (F.img && (F.img.naturalWidth || F.img.width)) ? F.img : null;
    const iw = img ? (img.naturalWidth || img.width) : 0, ih = img ? (img.naturalHeight || img.height) : 0;
    if(img && panoLiso(dySag)) N = 1;
    const fw = w/N;
    if(sombra && img){
      const sil = silhuetaDe(img);
      c.save(); c.globalAlpha = 0.5; c.translate(1.5, 3);
      if(sil) for(let i=0;i<N;i++){ const x0 = -w/2 + i*fw; c.drawImage(sil, i*iw/N, 0, iw/N, ih, x0 - 0.6, -h/2, fw + 1.2, h); }
      else { c.fillStyle='rgba(0,0,0,.55)'; c.fillRect(-w/2-1.5, -h/2-1.5, w+3, h+3); }
      c.restore();
    } else if(sombra){ c.fillStyle='rgba(0,0,0,.55)'; c.fillRect(-w/2-1.5, -h/2-1.5, w+3, h+3); }
    for(let i=0;i<N;i++){
      const t = (i+0.5)/N;
      const dy = dySag(t);
      const x0 = -w/2 + i*fw;
      if(img) c.drawImage(img, i*iw/N, 0, iw/N, ih, x0 - 0.6, -h/2, fw + 1.2, h + dy);
      else { c.fillStyle = F.cores.cor || '#555'; c.fillRect(x0 - 0.6, -h/2, fw + 1.2, h + dy); }
    }
    if(!img){
      c.fillStyle=F.cores.cor2 || '#fff'; c.font=`700 ${Math.max(6, h*0.5)}px "Barlow Condensed",sans-serif`; c.textAlign='center'; c.textBaseline='middle';
      c.fillText(F.tipo === 'bandeira' ? '' : String(F.nome||'').toUpperCase().slice(0,18), 0, 0.5);
    }
  }
  /* SEM DEFORMAÇÃO (ordem do dono, 09/09/2026): a barriga e a ondinha
     do pano foram testadas e reprovadas — a faixa fica lisa; o que dá
     naturalidade é acompanhar a curva do alambrado */
  const caidaDoPano = () => () => 0;
  function desenharFaixa(c, J, F){
    if(!F || F.estado==='tomada') return;
    const bandeira = F.tipo === 'bandeira';
    let N = bandeira ? 10 : 28;
    if((F.estado==='exposta' || F.estado==='recolhendo') && F.arco && F.dir){
      /* CURVADA NO ALAMBRADO: a grade é um arco com centro em `arco`;
         o topo da faixa fica na grade e o corpo pende pro campo (pra
         dentro do arco), fatiada pra acompanhar a curva */
      const d = F.dir, beira = 10;
      const gx = F.x + d[0]*beira, gy = F.y + d[1]*beira;   // o ponto da grade
      const cx = F.arco[0], cy = F.arco[1];
      const R = Math.max(40, hyp(gx-cx, gy-cy));
      const a0 = Math.atan2(gy-cy, gx-cx);
      const w = F.w, h = F.h, vao = w / R;
      /* QUANTAS FATIAS A CURVA PEDE (10/09/2026). 28 era um número
         redondo, não uma conta. Cada fatia é uma corda do arco, e o que
         se vê é a flecha dela: s = R·(1−cos(vão/2N)) ≈ R·vão²/8N². Pra
         flecha abaixo de 0,35 unidade — menos de meio pixel na tela —
         basta N = vão·√(R/2,8). No alambrado do estádio de 20 mil isso
         dá 7 fatias no lugar de 28. Piso de 6 e teto no valor antigo. */
      N = U.limitar(Math.ceil(vao * Math.sqrt(R/2.8)), 6, N);
      const rm = R - h/2 - 2;
      const cai = caidaDoPano(F, h);
      c.save();
      const img = (F.img && (F.img.naturalWidth || F.img.width)) ? F.img : null;
      const iw = img ? (img.naturalWidth || img.width) : 0, ih = img ? (img.naturalHeight || img.height) : 0;
      if(!img || bandeira){
        c.strokeStyle='rgba(0,0,0,.55)'; c.lineWidth=h+3;
        c.beginPath(); c.arc(cx, cy, rm, a0 - vao/2, a0 + vao/2); c.stroke();
      }
      /* duas passadas: a sombra (o pano em preto, 3 px pro campo) e o pano */
      /* aqui as fatias são necessárias — cada uma gira um pouco pra
         acompanhar a curva do alambrado —, mas a sombra sai da
         silhueta pré-rendida, e não do filtro do canvas */
      const sil = img && !bandeira ? silhuetaDe(img) : null;
      for(const passo of (sil ? ['sombra','pano'] : ['pano'])){
        const fonte = passo === 'sombra' ? sil : img;
        c.save();
        if(passo === 'sombra') c.globalAlpha = 0.5;
        for(let i=0;i<N;i++){
          const t = (i+0.5)/N, a = a0 + vao*(t - 0.5);
          c.save();
          c.translate(cx + rm*Math.cos(a), cy + rm*Math.sin(a));
          c.rotate(a + Math.PI/2);
          if(passo === 'sombra') c.translate(0, 3);
          const fw = w/N, dy = cai(t);
          if(fonte) c.drawImage(fonte, i*iw/N, 0, iw/N, ih, -fw/2 - 0.6, -h/2, fw + 1.2, h + dy);
          else { c.fillStyle = F.cores.cor || '#555'; c.fillRect(-fw/2 - 0.6, -h/2, fw + 1.2, h + dy); }
          c.restore();
        }
        c.restore();
      }
      if(!img && !bandeira){
        c.save(); c.translate(cx + rm*Math.cos(a0), cy + rm*Math.sin(a0)); c.rotate(a0 + Math.PI/2);
        c.fillStyle=F.cores.cor2 || '#fff'; c.font=`700 ${Math.max(6, h*0.5)}px "Barlow Condensed",sans-serif`; c.textAlign='center'; c.textBaseline='middle';
        c.fillText(String(F.nome||'').toUpperCase().slice(0,18), 0, 0.5); c.restore();
      }
      if(F.estado==='recolhendo'){
        c.strokeStyle=`rgba(255,211,90,${0.5+0.4*Math.sin(J.t*8)})`; c.lineWidth=2;
        c.beginPath(); c.arc(cx, cy, rm + h/2 + 3, a0 - vao/2 - 3/R, a0 + vao/2 + 3/R); c.stroke();
        c.beginPath(); c.arc(cx, cy, rm - h/2 - 3, a0 - vao/2 - 3/R, a0 + vao/2 + 3/R); c.stroke();
      }
      c.restore();
    } else if(F.estado==='exposta' || F.estado==='recolhendo'){
      /* na parede: desloca pra dentro dela e gira. Na lateral o topo
         vira pra parede (leste +90°, oeste −90°); nas paredes de
         cima/baixo fica deitada e legível — de cabeça pra baixo é faixa
         TOMADA, não faixa pendurada */
      const d = F.dir;
      let ang = 0, x = F.x, y = F.y;
      if(d && F.campo){
        /* ESTENDIDA NO ALAMBRADO (correção do dono, 09/09/2026): o topo
           fica na grade e o corpo pende pro lado do campo, como quem vê
           do gramado — na lateral leste lê de cima pra baixo, na oeste
           de baixo pra cima; atrás do gol norte fica deitada; atrás do
           gol sul, de cabeça pra baixo — é o que a foto aérea mostra */
        const beira = 10;
        x = F.x + d[0]*(beira + F.h/2 + 2); y = F.y + d[1]*(beira + F.h/2 + 2);
        ang = Math.atan2(-d[1], -d[0]) + Math.PI/2;
      } else if(d){
        /* na parede do bar e da praça: topo na parede, corpo pra dentro
           do salão/calçada, onde está quem vê */
        ang = d[0] ? Math.atan2(d[1], d[0]) + Math.PI/2 : 0;
        x = F.x + d[0]*(F.h/2+3); y = F.y + d[1]*(F.h/2+3);
      }
      const w = F.w, h = F.h;
      c.save(); c.translate(x, y); c.rotate(ang);
      if(d){ c.fillStyle='rgba(0,0,0,.35)'; c.fillRect(-w/2-2, h/2, w+4, 4); }
      if(bandeira){ c.fillStyle='rgba(0,0,0,.55)'; c.fillRect(-w/2-1.5, -h/2-1.5, w+3, h+3); }
      fatiasDoPano(c, F, w, h, N, caidaDoPano(F, h), !bandeira);
      if(F.estado==='recolhendo'){
        c.strokeStyle=`rgba(255,211,90,${0.5+0.4*Math.sin(J.t*8)})`; c.lineWidth=2;
        c.strokeRect(-w/2-3, -h/2-3, w+6, h+6);
      }
      c.restore();
    } else if(F.estado==='na-mao' && F.portador){
      const p = F.portador;
      const w = bandeira ? 10 : 30, h = bandeira ? 10 : 8;
      c.save(); c.globalAlpha = 0.95; c.translate(p.x + p.r + 9, p.y - p.r - 2);
      c.fillStyle='rgba(0,0,0,.55)'; c.fillRect(-w/2-1.5, -h/2-1.5, w+3, h+3);
      if(F.img && (F.img.naturalWidth || F.img.width)) c.drawImage(F.img, -w/2, -h/2, w, h);
      else { c.fillStyle = F.cores.cor || '#555'; c.fillRect(-w/2, -h/2, w, h); }
      c.restore();
    }
  }

  function desenhar(J,c,opc){
    semNomeDoLider = !!(opc && opc.semNomeDoLider);
    A.desenharFundo(c);
    A.desenharSobreposicoes(c,J.grades,Object.assign({t:J.t, reuniao:!!J.reuniao},opc||{}));
    desenharFaixas(c, J);
    /* `semCorpo`: os bonecos da vista de cima (tres.js) desenham gente,
       PM e projétil num canvas por cima; aqui fica só nome e vida */
    const corpo = !(opc && opc.semCorpo);
    if(corpo) for(const p of J.policiais) desenharPolicial(c,p,J.t);
    const ord=[...J.discos].sort((a,b)=>a.y-b.y);
    /* O FERIDO SOME (régua do dono, 06/09/2026): fica uns segundos no
       chão e desaparece — com muita gente caída não se sabia quem
       estava de pé. A conta (J.caidos) não muda; só o desenho. */
    if(corpo) for(const d of ord) if(!d.vivo && !(d.caido && J.t-(d.caiuEm||0) > CAIDO_SOME_EM)) desenharDisco(c,d);
    for(const d of ord) if(d.vivo || d.naArquibancada){ if(corpo) desenharDisco(c,d); else if(d.vivo) desenharRotulo(c,d); }
    if(corpo) for(const p of J.projeteis) desenharProjetil(c,p);
    desenharPM2(c, J);
  }
  /* a viatura parada na boca de rua e a nuvem da bomba de efeito moral
     (12/11/2026): do chão, valem com ou sem os bonecos por cima */
  function desenharPM2(c, J){
    const v = J.viatura;
    if(v && (v.chegou || v.andando) && !v.aPe){
      c.save(); c.translate(v.x, v.y); c.rotate(-v.rumo);
      c.fillStyle='rgba(0,0,0,.35)'; c.fillRect(-13, -24, 28, 50);
      c.fillStyle='#e8e4dc'; c.fillRect(-12, -25, 24, 48);
      c.fillStyle='#1e3a2c'; c.fillRect(-12, -9, 24, 16);
      c.fillStyle='#10161a'; c.fillRect(-10, 9, 20, 8); c.fillRect(-10, -20, 20, 6);
      const pisca = Math.sin(J.t*9) > 0;
      c.fillStyle = pisca ? '#dc463c' : '#3a1512'; c.fillRect(-9, -3, 8, 4);
      c.fillStyle = pisca ? '#12233a' : '#508ceb'; c.fillRect(1, -3, 8, 4);
      c.restore();
      const g = c.createRadialGradient(v.x, v.y, 4, v.x, v.y, 70);
      g.addColorStop(0, pisca ? 'rgba(220,70,60,.20)' : 'rgba(80,140,235,.20)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g; c.beginPath(); c.arc(v.x, v.y, 70, 0, 7); c.fill();
    }
    for(const g of (J.gases || [])){
      if(J.t < g.estoura){
        /* a lata no ar, do PM ao alvo */
        const k = (J.t - g.nasce)/(g.estoura - g.nasce);
        const x = g.ox + (g.x - g.ox)*k, y = g.oy + (g.y - g.oy)*k - Math.sin(k*Math.PI)*26;
        c.fillStyle='#cfd3d6'; c.beginPath(); c.arc(x, y, 3, 0, 7); c.fill();
        c.setLineDash([5,5]); c.strokeStyle='rgba(207,211,214,.35)'; c.lineWidth=1.5;
        c.beginPath(); c.arc(g.x, g.y, g.r, 0, 7); c.stroke(); c.setLineDash([]);
        continue;
      }
      const vida = (J.t - g.estoura)/(g.ate - g.estoura), a = 0.5*(1 - vida*vida);
      for(let i = 0; i < 7; i++){
        const ang = i*0.9 + J.t*0.25*(i%2 ? 1 : -1), rr = g.r*(0.25 + 0.1*(i%3));
        const x = g.x + Math.cos(ang)*rr*(0.6 + vida*0.5), y = g.y + Math.sin(ang)*rr*(0.6 + vida*0.5);
        const gr = c.createRadialGradient(x, y, 2, x, y, g.r*0.62);
        gr.addColorStop(0, `rgba(226,228,222,${a.toFixed(3)})`); gr.addColorStop(1, 'rgba(226,228,222,0)');
        c.fillStyle = gr; c.beginPath(); c.arc(x, y, g.r*0.62, 0, 7); c.fill();
      }
    }
  }

  return {FORMACOES, Disco, criarEstado, passo, desenhar, reforcar, fimDaFaixa, fimDasFaixas, recolherAntesDeFugir,
          /* o simulador precisa das MESMAS fichas que a cena geraria:
             simular não pode dar ao rival um bonde diferente */
          fichasDoPerfil, fichasDaZona,
          naFrente, rumoPara, RAIO_BOMBA, podeArremessar, bater, defender, DUR_GOLPE, CAIDO_FICA, CAIDO_SOME,
          soltarDefesa, agarrar, podeAgarrar, chamar, perfilDe, CD_CHAMAR,
          ladoDoJogador, ladoDeles, OUTRO_LADO,
          arremessar, alternarRecuo, noPortao, entrarNoEstadio,
          restaCd, logar, aviso, nivelMoral, romperCordao, conferirGatilho,
          iaArremesso, alvoDeFuga, conferirFim, dePe, agressivo, atacado,
          mandarEntrar, mandarFugir, emFuga, conferirPortoes,
          POSTURAS, NOME_POSTURA, alternarPostura, repartirCacadores,
          passoPM, algemar, centroDaBriga, GAS, VIATURA};
})();

