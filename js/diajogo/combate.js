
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
      /* OS CAMPOS QUE A BRIGA PÕE DEPOIS (29/12/2026), declarados aqui, vazios e na mesma ordem: cada um nascia na hora em que acontecia, e 300 bonecos
         viravam 168 formatos de objeto diferentes. Com um formato só, o navegador lê o campo direto em vez de procurar. Campo novo entra na lista */
      this.nossaTorcida=this.torcidaId=this.cor=this.cor2=this.cor3=this.torcida=this.doJogador=this.junto=this._ord=this._provocando=this.passoDeLuta=undefined;
      this.firma=this._vizinhos=this.aliadosPerto=this._edx=this._edy=this.gargalo=this.serie=this._luta=this._olha=this._emCima=this.fimGolpe=undefined;
      this.filaGolpe=this._ramo=this._sorte=this.papel=this.jeito=this.gestoParam=this.rumoPapel=this._longe=this._cacando=this._sentando=this._olhaPara=undefined;
      this._alvoCurto=this._alvoLongo=this.melhorDist=this.semGanho=this.travado=this.acomodado=this._pelaRota=this._raia=this._foraEm=this._bomX=undefined;
      this._bomY=this._campoDe=this._perto=this._pertoEm=this.respirou=this.instrumento=this.gestoForcado=this._pm=this.dispersa=this.bandeirao=undefined;
      this._semRaiaAte=this._vistoLongo=this.faixaIndo=this.tirando=this.comFaixa=this.caiuDe=this._bloco=this._ladoPano=this.gas=this.furia=undefined;
      this.caiuRumo=this.caiuEm=this.hesita=this._praRua=this._voltaPraTras=this.cacaFaixa=this._voltaMelhor=this._semVolta=this._volta=this.tocaia=undefined;
      this.turma=this._lat=this.arranca=this._segue=this.sangue=this._fugaDe=this._furaPM=this._entraDe=this._alvoFaixa=this.vagoAte=this._recuoLugar=undefined;
      this._fugaChave=this._vad=this.ergueAte=this.senteAte=this.vibraAte=this.cacaPeca=this._b3=this._propria=this._op=this._pano3=this._agitadoAte=undefined;
      this._est=this._pecas=this._mini=this._album=this._ensaio=undefined;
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
  const MIOLO_BOMBA = 46;  // o círculo do meio (3,5 m), onde ela machuca muito mais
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
    /* a faixa que andou com o bonde na cena passada volta pro lugar da cena (`abrirEspacoNaArquibancada`) */
    if(D && D._faixasOrig){ D.faixas = D._faixasOrig; D._faixasOrig = null; }
    /* campo de fluxo é geometria da cena que estava no ar. Trocar de
       cena sem limpar faz o bonde de 'mandante1' andar pro spawn da
       cena anterior, que na nova é dentro de um prédio. */
    A.limparCampos();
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
      /* a nossa invasão furtiva (23/11/2026): a casa dorme, o barulho acorda */
      furtiva: !!cfg.furtiva, barulho:0,
      /* OS TRÊS COMANDOS (23/11/2026, ver `darComando`): nas brigas o
         presidente vai sozinho e o jogador só manda — pra cima, segura ou
         corre. O assalto, a furtiva, a reunião e a arquibancada de assistir
         continuam como eram */
      comandos: cfg.comandos != null ? !!cfg.comandos
              : !(cfg.reuniao || cfg.assistir || cfg.furtiva || /^assalto/.test(D.id || '')),
      comando:null, comandoEm:0,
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
      /* A FESTA DE ANIVERSÁRIO (23/11/2026): todo mundo do mesmo lado,
         dançando; a cena não acaba sozinha — só pelo botão ou quando a
         briga entre aliadas (`brigaFesta`, que vira uma delas pro outro
         lado) termina */
      festaAniv: !!cfg.festaAniv, brigaFesta: null,
      /* a cena sem polícia (a invasão de sede: ninguém chama a PM pra dentro da sede) */
      semPM: !!cfg.semPM,
      config_perfilRival: cfg.perfilRival || null,
      /* fichas prontas pro lado deles (a zona deles na casa de piscina):
         cada grupo tira a sua fatia, na ordem, em vez de cada spawn
         receber o topo do plantel de novo */
      config_fichasRival: cfg.fichasRival || null, _fichasIdx:0,
      /* onde a briga cai: arredores do estádio, praça ou rua. Muda o
         tamanho do bonde rival e a pressa da PM (GDD §12). */
      local: cfg.local || 'arredores',
      /* a hora da briga, em minutos do dia (o relógio e a luz da cena): a do evento, quando quem abre a cena sabe */
      horaIni: typeof cfg.horaIni === 'number' ? cfg.horaIni : undefined,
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
      acordou: !D.gatilho && !cfg.festaAniv && !cfg.furtiva,       // (na festa cada um fica no seu lugar até a briga)
      /* nos arredores o humor não é da cena, é de cada bonde */
      bondes:{}
    };

    for(const g of J.grades){ g.hpMax=P.vidaGrade*(g.vida||1); g.hp=g.hpMax; }
    /* a reunião não tem PM (a praça tem posto; a roda não) */
    if(!cfg.reuniao && !cfg.festaAniv) for(const p of D.pmPostos) J.policiais.push(new Policial(p));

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
          /* A TORCIDA QUE TEM LUGAR CERTO (dono, 14/11/2026, o mapa de setores
             da Ilha do Retiro: a Jovem na Sede, a Gang da Ilha na Central): a
             cena diz o setor de cada uma (`setorDaTorcida`); as outras ocupam
             os setores que sobram, na ordem de sempre. */
          let k = 0;
          const lugarCerto = D.setorDaTorcida || null, dono = new Map();
          if(lugarCerto) for(const b of fila){ const sp = lugarCerto[b.id] && ordem.find(s=>s.id === lugarCerto[b.id]); if(sp && ![...dono.values()].includes(sp)) dono.set(b, sp); }
          const livres = ordem.filter(s=>![...dono.values()].includes(s));
          const proximo = () => livres.length ? livres[k++ % livres.length] : ordem[k++ % ordem.length];
          fila.forEach(b=> grupos.push({s: b.colado ? ordem[0] : (dono.get(b) || proximo()), bonde:b,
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
    if(D.id && /^estadio-/.test(D.id)){ abrirEspacoNaArquibancada(J, grupos); ajustarIsolamento(J, grupos); }
    /* (no estádio o nosso bonde senta primeiro: é o lugar dele que manda) */
    const ordemNasc = D.id && /^estadio-/.test(D.id) && grupoLider ? [grupoLider, ...grupos.filter(g => g !== grupoLider)] : grupos;
    for(const g of ordemNasc)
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
    /* O MATERIAL NO ARMÁRIO (a invasão de sede, 23/11/2026): a faixa ou a
       bandeira guardada nas tomadas é a peça de quem invade — eles mandam
       quem tira (uma bandeira, um; uma faixa, dois) e quem sai com ela
       corre pra rua (`D.faixaAbrigo`); chegar lá é levar. Quem defende
       derruba o portador e a peça fica */
    if(cfg.materialArmario && D.armario){
      const m = cfg.materialArmario, o = TO.mundo.torcida(m.torcidaId) || {id:m.torcidaId, nome:m.nome};
      const PAT = TO.patrimonio, bandeira = m.tipo === 'bandeira';
      const F = {tipo:bandeira ? 'bandeira' : 'faixa', lado:'visitante', spawn:null, torcidaId:o.id, nome:m.nome || o.nome, nossa:!!m.nossa,
                 cores:TO.mundo.coresDaTorcida ? TO.mundo.coresDaTorcida(o) : {}, x:D.armario.x, y:D.armario.y,
                 w:bandeira ? 19 : 40, h:19, dir:null, estado:'exposta', equipe:[], portador:null, equipeN:bandeira ? 1 : 2,
                 semente:U.rng() * 6.28, tChegou:null, tEscolha:0, tomadaPor:null, variante:m.variante || 0, subsede:null,
                 img:PAT && PAT.imagemDaFaixaObj ? PAT.imagemDaFaixaObj(o, bandeira ? 'bandeira' : 'faixa', m.variante || 0) : null,
                 doArmario:true};
      F.base = {x:F.x, y:F.y};
      J.faixas.push(F);
      J.faixa = J.faixa || F;
    }
    /* `J.faixa` continua apontando pra faixa de quem defende (a
       primeira): é o nome que a ponte e os testes conhecem */
    J.faixa = J.faixas[0] || null;
    /* A ARQUIBANCADA VIVA (`vidaDaArquibancada`): no estádio, cada torcida
       ganha o puxador, a bateria, os bandeirões e o canto */
    if(/^estadio/.test(D.id || '') && !cfg.arredores) vidaDaArquibancada(J);
    /* A FURTIVA: quem está na sede dorme sentado (o vigia perto do portão,
       os outros lá dentro); dos nossos, um tira a peça do armário e, com
       três, outro abre o cofre (`cofreiro`); com dois, o cofre é do líder */
    if(J.furtiva){
      const lugares = D.dormir || [];
      J.discos.filter(d=>d.lado==='mandante').forEach((d, i)=>{
        const l = lugares[i]; if(!l) return;
        const q = A.cabe(l.x, l.y, d.r||7) ? l : (A.pontoLivreMaisProximo(l.x, l.y, d.r||7) || l);
        d.x = q.x; d.y = q.y; d.sentado = true; d.dormindo = true; d.guarda = true;
        if(typeof l.rumo === 'number') d.rumo = l.rumo;
      });
      for(const F of J.faixas) if(F.doArmario) F.equipeN = 1;
      if(D.cofre){
        const q = A.cabe(D.cofre.x, D.cofre.y, 8) ? D.cofre : A.pontoLivreMaisProximo(D.cofre.x, D.cofre.y, 8);
        if(q) J.cofre = {x:q.x, y:q.y};
        const nossos = J.discos.filter(d=>d.lado==='visitante' && !d.lider);
        if(J.cofre && nossos.length >= 2) nossos[nossos.length - 1].cofreiro = true;
      }
      J.cofreT = 0; J.dinheiroCom = null;
    }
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
    if(J.comandos) J.comando = comandoInicial(J);
    J.semBote = !!(cfg.tutorial || cfg.faixaDefensor === 'nos' || cfg.semBote || (cfg.ruaLivre && cfg.ruaLivre.nosAtacamos === false));
    if(J.comandos) prepararDescida(J);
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
     A TORCIDA GRANDE ABRE ESPAÇO (dono, 18/11/2026: "Se a torcida for
     grande demais pro tamanho destinado a ela, as demais torcidas
     afastam pro lado e inclusive a grade visitante pode afastar
     também"). Antes de alguém nascer, cada bonde vira um trecho do
     alambrado (`s` da `frente`): o meio é o ponto dele e a largura é a
     do bloco que ele forma sozinho, sem grade e sem vizinho. O NOSSO
     bonde não sai do lugar. Quem está em cima dele vai pro lado, e o
     empurrão passa adiante, de vizinho em vizinho. A divisória da
     visitante que fica dentro do nosso trecho anda até a beira dele, e
     a visitante recua junto. Visitante maior que o curral abre as duas
     divisórias. Ninguém é empurrado pra fora do degrau: o ponto novo
     anda até achar arquibancada. A faixa de quem andou vai junto.
     ======================================================= */
  function abrirEspacoNaArquibancada(J, grupos){
    const Fr = frenteDaCena(), Aq = arquibancadaDaCena();
    if(!Fr || !Aq || !grupos.length) return;
    const L = Fr.L, mod = v => ((v % L) + L) % L;
    const dif = (a, b) => { const x = mod(a - b); return x > L/2 ? x - L : x; };
    const VAO = 40, PASSO = 18;
    /* a largura de cada bloco, sozinho */
    const gradesAntes = J.grades; J.grades = [];
    const itens = [];
    try{
      for(const g of grupos){
        const o = Fr.proj(g.s.x, g.s.y); if(!o) continue;
        const lug = lugaresNaArquibancada(J, g.s, Math.max(1, g.qtd || 0), new Set(), () => '', [PASSO]) || [];
        let w = PASSO/2;
        for(const p of lug){ const q = Fr.proj(p.x, p.y); if(q) w = Math.max(w, Math.abs(dif(q.s, o.s)) + PASSO/2); }
        itens.push({g, c:o.s, c0:o.s, d:Math.max(PASSO, o.d), w, nosso:!!(g.bonde && g.bonde.nossa), vis:g.s.lado === 'visitante'});
      }
    } finally { J.grades = gradesAntes; }
    if(!itens.length) return;
    /* as duas divisórias da visitante, como pontos do alambrado */
    const divs = [];
    for(const id of [...new Set((J.grades || []).filter(m => /^div_v/.test(m.grade || '')).map(m => m.grade))]){
      const ms = J.grades.filter(m => m.grade === id);
      const cx = ms.reduce((a, m) => a + m.x, 0) / ms.length, cy = ms.reduce((a, m) => a + m.y, 0) / ms.length;
      const o = Fr.proj(cx, cy); if(o) divs.push({id, c:o.s, c0:o.s, ms});
    }
    const visSp = D.spawns.filter(sp => sp.lado === 'visitante').map(sp => Fr.proj(sp.x, sp.y)).filter(Boolean);
    const lado = dv => { if(!visSp.length) return 1; const m = visSp.reduce((a, o) => a + dif(o.s, dv.c0), 0); return m >= 0 ? 1 : -1; };
    for(const dv of divs) dv.sv = lado(dv);
    /* as grades de escanteio: não separam lado nenhum, só seguram a passagem; a que cai no nosso trecho vai pra beira dele */
    const cantos = [];
    for(const id of [...new Set((J.grades || []).filter(m => /^canto_/.test(m.grade || '')).map(m => m.grade))]){
      const ms = J.grades.filter(m => m.grade === id);
      const cx = ms.reduce((a, m) => a + m.x, 0) / ms.length, cy = ms.reduce((a, m) => a + m.y, 0) / ms.length;
      const o = Fr.proj(cx, cy); if(o) cantos.push({id, c:o.s, c0:o.s, ms});
    }
    const perto = (it, dv) => Math.abs(dif(it.c, dv.c)) < L/4;
    /* o ponto novo tem de cair em degrau: anda no mesmo sentido até achar — sem passar de divisória da visitante
       (Vila Belmiro, 25/12/2026, o teste das cenas: o curral da visitante, colado no vão sem arquibancada do prédio da
       esquina, não cabia o bonde; empurrada pra dentro do vão, a visitante andava pra frente até achar degrau, passava
       por cima da divisória dela e nascia no lance do outro lado do canto, fora do curral). Batendo numa divisória
       antes de achar degrau, procura pro outro lado; sem degrau nenhum, fica onde estava */
    const temDegrau = it => { const p = Fr.em(it.c, it.d); return Fr.temArquibancada(it.c) && (Aq.ok(p.x, p.y) || Aq.perto(p.x, p.y, 40)); };
    const assentar = (it, sentido) => {
      const ini = it.c, bs = divs.map(dv => dv.c);
      /* (alguma divisória entre `ini` e `ate`, andando no sentido `sen`?) */
      const cruza = (ate, sen) => { const y = mod((ate - ini) * sen); return bs.some(b => { const x = mod((b - ini) * sen); return x > 0 && x <= y; }); };
      for(const sen of [sentido, -sentido]){
        it.c = ini;
        for(let k = 0; k < 30; k++){
          if(temDegrau(it)) return;
          const prox = mod(it.c + sen*PASSO);
          if(cruza(prox, sen)) break;
          it.c = prox;
        }
      }
      it.c = it.c0;
    };
    const empurrar = (it, alvo, sentido) => { it.c = mod(alvo); it.mexeu = true; assentar(it, sentido); };
    /* a visitante maior que o curral: as divisórias abrem pros dois lados */
    if(divs.length === 2){
      const vis = itens.filter(it => it.vis);
      const precisa = vis.reduce((a, it) => a + 2*it.w, 0) + VAO*(vis.length + 1);
      const [a, b] = divs, de = a.sv > 0 ? a : b, ate = de === a ? b : a;
      const tem = mod(ate.c - de.c);
      if(vis.length && precisa > tem){ const sobra = (precisa - tem)/2; de.c = mod(de.c - sobra); ate.c = mod(ate.c + sobra); de.mexeu = ate.mexeu = true; }
    }
    /* a divisória dentro do NOSSO trecho anda até a beira dele */
    const nosso = itens.find(it => it.nosso);
    if(nosso) for(const dv of divs){
      if(!perto(nosso, dv)) continue;
      const x = dif(nosso.c, dv.c) * dv.sv;           // >0: o nosso bloco está do lado da visitante
      const dentro = nosso.vis ? -x + nosso.w + VAO/2 : x + nosso.w + VAO/2;
      if(dentro > 0.5){ dv.c = mod(dv.c + (nosso.vis ? -dv.sv : dv.sv) * dentro); dv.mexeu = true; }
    }
    if(nosso) for(const cg of cantos){
      const x = dif(cg.c, nosso.c);
      if(Math.abs(x) < nosso.w + VAO/2){ cg.c = mod(nosso.c + (x >= 0 ? 1 : -1) * (nosso.w + VAO/2)); cg.mexeu = true; }
    }
    /* A CASCATA: do nosso bloco pros dois lados, cada vizinho começa onde o anterior acaba (mais o vão); a divisória é
       barreira — quem vem depois dela começa do outro lado, e quem não cabe antes dela fica espremido ali */
    if(nosso){
      for(const sentido of [1, -1]){
        const rel = x => dif(x, nosso.c) * sentido;
        const fila = itens.filter(it => it !== nosso && rel(it.c) > 0).map(it => ({it, r:rel(it.c)}))
          .concat(divs.map(dv => ({dv, r:rel(dv.c)})).filter(e => e.r > 0))
          .sort((a, b) => a.r - b.r);
        let livre = nosso.w + VAO;
        for(let k = 0; k < fila.length; k++){
          const e = fila[k];
          if(e.dv){ livre = Math.max(livre, e.r + VAO/2); continue; }
          const it = e.it;
          if(e.r - it.w >= livre){ livre = e.r + it.w + VAO; continue; }
          let r = livre + it.w;
          /* (a próxima divisória segura: ninguém atravessa pro lado do outro) */
          const prox = fila.slice(k + 1).find(f => f.dv);
          if(prox && r + it.w > prox.r - VAO/2) r = Math.max(e.r, prox.r - VAO/2 - it.w);
          if(r >= L/2 - it.w) r = Math.max(e.r, L/2 - it.w);
          if(r > e.r + 0.5){ empurrar(it, nosso.c + sentido*r, sentido); e.r = rel(it.c); }
          livre = e.r + it.w + VAO;
        }
      }
    }
    /* o bonde que andou nasce no ponto novo, e a faixa dele vai junto */
    const faixas = D.faixas ? Object.assign({}, D.faixas) : null;
    let faixaMudou = false;
    const movida = new Set();
    for(const it of itens){
      if(!it.mexeu || Math.abs(dif(it.c, it.c0)) < 4) continue;
      let p = Fr.em(it.c, it.d);
      if(!Aq.ok(p.x, p.y)){ const q = Aq.perto(p.x, p.y, 80); if(q) p = {x:q.x, y:q.y, nx:p.nx, ny:p.ny}; }
      it.g.s = Object.assign({}, it.g.s, {x:Math.round(p.x), y:Math.round(p.y)});
      const fx = faixas && faixas[it.g.s.id];
      if(fx && !movida.has(it.g.s.id)){
        movida.add(it.g.s.id);
        const ds = dif(it.c, it.c0), em = (x, y) => { const o = Fr.proj(x, y), q = Fr.em(o.s + ds, o.d); return q; };
        const q = em(fx.x, fx.y), nf = Object.assign({}, fx, {x:Math.round(q.x), y:Math.round(q.y), dir:[+(-q.nx).toFixed(3), +(-q.ny).toFixed(3)]});
        if(fx.de){ const r = em(fx.de[0], fx.de[1]); nf.de = [Math.round(r.x), Math.round(r.y)]; }
        if(fx.ate){ const r = em(fx.ate[0], fx.ate[1]); nf.ate = [Math.round(r.x), Math.round(r.y)]; }
        faixas[it.g.s.id] = nf; faixaMudou = true;
      }
    }
    if(faixaMudou){ D._faixasOrig = D.faixas; D.faixas = faixas; }
    /* a divisória que andou: os mesmos módulos, na mesma fundura, no ponto novo */
    let gradeMudou = false;
    for(const dv of divs.concat(cantos)){
      const ds = dif(dv.c, dv.c0);
      if(!dv.mexeu || Math.abs(ds) < 4) continue;
      const novos = dv.ms.map(m => { const o = Fr.proj(m.x, m.y), q = Fr.em(o.s + ds, o.d), q2 = Fr.em(o.s + ds, o.d + 1);
        let ux = q2.x - q.x, uy = q2.y - q.y; const n = Math.hypot(ux, uy) || 1; ux /= n; uy /= n;
        if(ux*m.ux + uy*m.uy < 0){ ux = -ux; uy = -uy; }
        return Object.assign({}, m, {x:q.x, y:q.y, ux, uy, movida:true}); });
      J.grades = J.grades.filter(m => m.grade !== dv.id).concat(novos);
      gradeMudou = true;
    }
    if(gradeMudou) J.versaoGrades = (J.versaoGrades || 0) + 1;
    J.espacoAberto = itens.filter(it => it.mexeu).map(it => ({id:it.g.s.id, ds:Math.round(dif(it.c, it.c0))}))
      .concat(divs.concat(cantos).filter(dv => dv.mexeu).map(dv => ({id:dv.id, ds:Math.round(dif(dv.c, dv.c0))})));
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

  /* A LINHA DO ALAMBRADO (dono, 17/11/2026, com prints do Barradão e de
     um anel curvo: "o alinhamento da posição das torcidas não fica de
     acordo com a arquibancada nem a faixa fica estendida no
     alambrado"). A cena do estádio low-poly traz `frente`: a beira da
     arquibancada de baixo, do lado do campo, em pixels ([x0,y0,x1,y1…],
     de 2 em 2 graus). Dela saem as coordenadas da arquibancada: `s`
     corre ao longo do alambrado e `d` é a distância dele pra trás, pro
     fundo. Uma fileira é uma curva de `d` constante. */
  let _frente = null;
  /* A VARIAÇÃO COM A LINHA VELHA (28/12/2026): `estadio-x@clube` é o mesmo estádio com os lados trocados. Quando a base é refeita e a variação
     não (o Castelão do Ceará e o do clássico), a linha dela passa por dentro do gramado; a foto é a mesma, e vale a linha da base */
  let _linha = null;
  function linhaDaCena(){
    const id = String(D.id || '');
    /* (a cena seguinte pode vir no mesmo objeto `D`: a chave é o nome e a linha dela) */
    if(_linha && _linha.id === id && _linha.crua === D.frente) return _linha;
    _linha = {id, crua:D.frente, F:D.frente, velha:false};
    const b = id.includes('@') && (TO.dados.estadiosLowPoly || {})[id.split('@')[0]], B = b && b.cena && b.cena.frente;
    if(Array.isArray(B) && Array.isArray(D.frente) && (B.length !== D.frente.length || B.some((v, i) => Math.abs(v - D.frente[i]) > 24))) _linha = {id, crua:D.frente, F:B, sem:b.cena.frenteSem, velha:true};
    return _linha;
  }
  function frenteDaCena(){
    const Li = linhaDaCena(), F = Li.F;
    if(!Array.isArray(F) || F.length < 12) return null;
    if(_frente && _frente.fonte === F) return _frente;
    const n = F.length / 2, P = [];
    for(let i = 0; i < n; i++) P.push([F[2*i], F[2*i+1]]);
    let cx = 0, cy = 0;
    for(const p of P){ cx += p[0]; cy += p[1]; }
    cx /= n; cy /= n;
    const S = [0];
    for(let i = 0; i < n; i++){ const a = P[i], b = P[(i+1)%n]; S.push(S[i] + Math.hypot(b[0]-a[0], b[1]-a[1])); }
    const L = S[n] || 1;
    /* a normal de cada trecho, pra fora (pro fundo da arquibancada), e
       a dos vértices, média das duas vizinhas: a fileira sai lisa */
    const NS = [];
    for(let i = 0; i < n; i++){
      const a = P[i], b = P[(i+1)%n];
      let nx = b[1]-a[1], ny = -(b[0]-a[0]); const q = Math.hypot(nx, ny) || 1; nx /= q; ny /= q;
      if(nx*((a[0]+b[0])/2 - cx) + ny*((a[1]+b[1])/2 - cy) < 0){ nx = -nx; ny = -ny; }
      NS.push([nx, ny]);
    }
    const NV = P.map((_, i) => { const a = NS[(i-1+n)%n], b = NS[i], x = a[0]+b[0], y = a[1]+b[1], q = Math.hypot(x, y) || 1; return [x/q, y/q]; });
    const trecho = s => {
      s = ((s % L) + L) % L;
      let lo = 0, hi = n - 1;
      while(lo < hi){ const m = (lo + hi + 1) >> 1; if(S[m] <= s) lo = m; else hi = m - 1; }
      return [lo, (s - S[lo]) / ((S[lo+1] - S[lo]) || 1)];
    };
    /* o ponto da fileira `d` na altura `s` do alambrado, e a normal ali */
    const em = (s, d) => {
      const [i, t] = trecho(s), a = P[i], b = P[(i+1)%n], na = NV[i], nb = NV[(i+1)%n];
      let nx = na[0] + (nb[0]-na[0])*t, ny = na[1] + (nb[1]-na[1])*t; const q = Math.hypot(nx, ny) || 1; nx /= q; ny /= q;
      return {x:a[0] + (b[0]-a[0])*t + nx*(d||0), y:a[1] + (b[1]-a[1])*t + ny*(d||0), nx, ny};
    };
    /* onde um ponto cai: `s` no alambrado e `d` pra trás dele */
    const proj = (x, y) => {
      let m = null;
      for(let i = 0; i < n; i++){
        const a = P[i], b = P[(i+1)%n], dx = b[0]-a[0], dy = b[1]-a[1], l2 = dx*dx + dy*dy || 1;
        const t = Math.max(0, Math.min(1, ((x-a[0])*dx + (y-a[1])*dy) / l2)), px = a[0] + dx*t, py = a[1] + dy*t, dd = (x-px)**2 + (y-py)**2;
        if(!m || dd < m.dd) m = {dd, s:S[i] + t*Math.sqrt(l2), d:(x-px)*NS[i][0] + (y-py)*NS[i][1]};
      }
      return m;
    };
    /* os trechos sem arquibancada (`frenteSem`, os pontos da linha em
       que a bancada não achou degrau): ali ninguém senta */
    const sem = new Set((Li.velha ? Li.sem : D.frenteSem) || []);
    const temArquibancada = s => { const i = trecho(s)[0]; return !sem.has(i) && !sem.has((i+1)%n); };
    _frente = {fonte:F, L, em, proj, temArquibancada, cx, cy};
    return _frente;
  }
  /* OS LUGARES DO BONDE NAS FILEIRAS. As fileiras são as curvas
     paralelas ao alambrado, uma a cada `passo`, e uma delas passa pelo
     ponto do bonde; na fileira os lugares vão de `passo` em `passo`,
     medidos na própria curva (no anel curvo, a fileira de trás é mais
     comprida). Enche do ponto do bonde pra fora, mais ao longo da
     arquibancada do que pro fundo, só em chão andável, sem cruzar grade
     e sem lugar já tomado; o passo aperta (18 a 10) até caber, como na
     enchente de antes. Cena sem `frente` usa a enchente (`lugaresNoSetor`). */
  /* ONDE SE SENTA (dono, 18/11/2026: "Ainda existem estádios vazando
     torcedor pra fora da arquibancada"): a cena do estádio traz a máscara
     da arquibancada (`arquibancada: {cel, mascara}`, o degrau e os blocos
     retos, sem a grama em volta do campo nem os corredores). O chão
     andável deixava o bloco grande escorrer pra grama do campo e pra fora
     da ponta do lance. */
  let _arq = null;
  function arquibancadaDaCena(){
    const A0 = D.arquibancada;
    if(!A0 || !A0.mascara) return null;
    if(_arq && _arq.fonte === A0) return _arq;
    const cel = A0.cel || 16, linhas = A0.mascara.split(';'), C = Math.ceil(A.W / cel), R = linhas.length;
    const m = new Uint8Array(C * R);
    linhas.forEach((l, y) => { let x = 0, v = 0; for(const n of l.split(',').map(Number)){ if(v) m.fill(1, y*C + x, y*C + x + n); x += n; v ^= 1; } });
    const ok = (x, y) => { const c = Math.floor(x / cel), r = Math.floor(y / cel); return c >= 0 && r >= 0 && c < C && r < R && !!m[r*C + c]; };
    /* o degrau mais perto de um ponto (o miolo da célula), até `max` px */
    const perto = (x, y, max) => {
      const c0 = Math.floor(x / cel), r0 = Math.floor(y / cel), k = Math.ceil(max / cel);
      let melhor = null, bd = Infinity;
      for(let r = r0 - k; r <= r0 + k; r++) for(let c = c0 - k; c <= c0 + k; c++){
        if(c < 0 || r < 0 || c >= C || r >= R || !m[r*C + c]) continue;
        const px = (c + 0.5) * cel, py = (r + 0.5) * cel, dd = (px - x)**2 + (py - y)**2;
        if(dd < bd && A.caminhavel(px, py)){ bd = dd; melhor = {x:px, y:py}; }
      }
      return melhor && bd <= max*max ? melhor : null;
    };
    _arq = {fonte:A0, ok, perto};
    return _arq;
  }
  function lugaresNaArquibancada(J, s, qtd, ocupados, chave, passos, soChao){
    const Fr = frenteDaCena();
    let Aq = soChao ? null : arquibancadaDaCena();
    /* o ponto do bonde fora do degrau (no corredor, na grama da frente, na
       geral): o bloco parte do degrau mais perto, até 150 px; sem degrau
       por perto, vale o chão andável, como antes */
    if(Aq && !Aq.ok(s.x, s.y)){
      const q = Aq.perto(s.x, s.y, 150);
      if(q) s = Object.assign({}, s, {x:q.x, y:q.y}); else Aq = null;
    }
    if(!Fr) return null;
    const o = Fr.proj(s.x, s.y);
    if(!o || o.d <= 0) return null;
    const grade = (x, y) => A.atravessaGrade && J.grades && J.grades.length && A.atravessaGrade(s.x, s.y, x, y, J.grades);
    let melhor = null;
    for(const passo of (passos || [18, 16, 14, 12, 10])){
      const alcance = Math.max(300, Math.sqrt(qtd) * passo * 2.2);
      const cands = [];
      const m0 = Math.ceil((passo*0.6 - o.d) / passo), m1 = Math.floor(alcance / passo);
      for(let m = m0; m <= m1; m++){
        const d = o.d + m*passo;
        /* anda na fileira pros dois lados a partir da altura do bonde,
           de 2 em 2 px de alambrado, e marca um lugar a cada `passo` */
        for(const lado of [1, -1]){
          let ant = Fr.em(o.s, d), acum = 0, alvo = lado > 0 ? 0 : passo;
          if(lado > 0 && Fr.temArquibancada(o.s)) cands.push({x:ant.x, y:ant.y, u:0, v:m*passo});
          for(let t = 2; t <= alcance * 1.6 && Math.abs(acum) <= alcance; t += 2){
            const p = Fr.em(o.s + lado*t, d);
            acum += Math.hypot(p.x - ant.x, p.y - ant.y); ant = p;
            if(acum >= alvo + (lado > 0 ? passo : 0)){ alvo += passo;
              if(Fr.temArquibancada(o.s + lado*t)) cands.push({x:p.x, y:p.y, u:lado*acum, v:m*passo}); }
          }
        }
      }
      /* mais largo que fundo: o bloco abre ao longo da arquibancada */
      cands.sort((a, b) => (a.u*a.u + 1.7*a.v*a.v) - (b.u*b.u + 1.7*b.v*b.v));
      const fora = [];
      for(const q of cands){
        if(fora.length >= qtd) break;
        if(q.x < 4 || q.y < 4 || q.x > A.W-4 || q.y > A.H-4) continue;
        if(!A.caminhavel(q.x, q.y) || (Aq && !Aq.ok(q.x, q.y)) || ocupados.has(chave(q)) || grade(q.x, q.y)) continue;
        fora.push({x:q.x, y:q.y});
      }
      if(!melhor || fora.length > melhor.length) melhor = fora;
      if(fora.length >= qtd) break;
    }
    if(!melhor || !melhor.length) return null;
    for(let i = melhor.length, n = melhor.length; i < qtd; i++) melhor.push(melhor[i % n]);
    return melhor;
  }
  /* os lugares do bonde dentro do setor dele: enchente a partir do spawn
     no passo dado, só por chão andável, sem cruzar grade de pé e sem
     cair em lugar já tomado; o passo aperta até caber */
  function lugaresNoSetor(J, s, qtd, ocupados, chave, passos){
    /* (no estádio com a máscara da arquibancada a enchente só anda no
       degrau, a partir do degrau mais perto do bonde — 18/11/2026) */
    let Aq = arquibancadaDaCena();
    if(Aq && !Aq.ok(s.x, s.y)){ const q = Aq.perto(s.x, s.y, 150); if(q) s = Object.assign({}, s, {x:q.x, y:q.y}); else Aq = null; }
    const origem = A.caminhavel(s.x, s.y) ? {x:s.x, y:s.y} : A.pontoLivreMaisProximo(s.x, s.y, 7);
    /* (na rua, o passo de 18 px pula fresta em que o corpo não passa: só vale lugar de onde se volta andando — 28/12/2026) */
    const sai = !Aq && !(D.id && /^estadio-/.test(D.id)) && A.alcancaveis ? A.alcancaveis(origem.x, origem.y, 1400) : null;
    let melhor = null;
    for(const passo of (passos || [18, 16, 14, 12, 10])){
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
          if(!A.caminhavel(r.x, r.y) || (Aq && !Aq.ok(r.x, r.y)) || (sai && !sai(r))) continue;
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
    const lugares = lugaresNaArquibancada(J, s, qtd, ocupados, chave)
      || ((J.grades && J.grades.some(m => m.hp > 0) && A.atravessaGrade)
      ? lugaresNoSetor(J, s, qtd, ocupados, chave) : null);
    /* (bonde grande na rua se espalha pelos quintais em volta: só vale lugar de onde se sai andando até o ponto dele) */
    const sai = !lugares && qtd >= 30 && A.alcancaveis ? A.alcancaveis(s.x, s.y, 1400) : null;
    const serve = q => vago(q) && (!sai || sai(q));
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
      if(!serve(p)){
        busca: for(let anel=1; anel<=(sai ? 30 : 14); anel++)
          for(let dy=-anel; dy<=anel; dy++)
            for(let dx=-anel; dx<=anel; dx++){
              if(Math.max(Math.abs(dx), Math.abs(dy)) !== anel) continue;
              const q = {x:p.x + dx*CEL, y:p.y + dy*CEL};
              if(serve(q)){ p = q; break busca; }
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
    /* (nos três comandos a pedra nossa também é automática: o nosso bonde ganha braços, como o deles) */
    repartirLinhas(nascidos, meu && !J.comandos);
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
    /* a cena de rua começa andando: com briga armada e o rival longe, o presidente parte pra cima (1 s depois de abrir,
       pra dar tempo de ver a cena). Fora: arredores, estádio, bancada e reunião */
    if(!J._partidaVista && J.t >= 1 && J.fase==='ativo'){
      J._partidaVista = true;
      if(!J.paz && !J.reuniao && D.id && D.id !== 'arredores' && !/^estadio/.test(D.id) && !D.assentos && !D.marchaAoInimigo) partir(J);
    }
    refazerGrade(J);      // uma vez por quadro, antes de qualquer busca
    if(J.fase==='comemorando'){
      moverDiscos(J,dt);
      separar(J);
      correrLonge(J,dt);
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
    if(!J._comecou && J.fase==='ativo'){ J._comecou = true; comecoDaBriga(J); }
    conferirEspera(J);
    if(J.fase==='ativo'){ cuidarDoBote(J); cuidarDaDescida(J); }
    conferirGatilho(J);
    conferirBarulho(J, dt); conferirCofre(J, dt);
    conferirBondes(J);
    conferirLinhas(J);
    passoDaOnda(J);
    if(PF) marca('conferir');
    moverLider(J,dt,teclas,podeControlar);
    moverDiscos(J,dt);
    if(PF) marca('moverDiscos');
    moverPoliciais(J,dt);
    passoPM(J,dt); passoMoral(J,dt);
    if(PF) marca('moverPoliciais');
    iaLuta(J,dt); if(PF) marca('iaLuta');
    socorrer(J,dt); passoAperto(J); conferirAgarroes(J); marcarAlvoDoLider(J); iaChamar(J);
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
    correrLonge(J,dt);
    if(PF) marca('separar');
    checarDebandada(J);
    conferirEntrada(J);
    conferirFim(J); conferirNoitePresa(J);
    if(PF) marca('debandada+entrada+fim');
  }

  /* O RECANTO MAIS ESTREITO QUE O CORPO (29/12/2026): é chão, mas dali o corpo não sai; quem ia pro portão e foi empurrado pra lá segurava a
     entrada até o prazo (2 pessoas em 670 no Mangueirão do Paysandu). Volta, andando, pro lugar mais perto de onde se chega ao ponto do bonde */
  function sairDoRecanto(J, d){
    if(!A.alcancaveis || d._praRua) return;
    const s = D.spawns.find(x=>x.id===d.spawn) || D.spawns.find(x=>x.lado===d.lado), por = J._alcance || (J._alcance = new Map());
    if(!s) return;
    if(!por.has(s.id)) por.set(s.id, A.alcancaveis(s.x, s.y, 6000));
    const sai = por.get(s.id);
    if(sai(d)) return;
    for(let r = 8; r <= 96; r += 8) for(let k = 0; k < 16; k++){
      const q = {x:d.x + Math.cos(k*Math.PI/8)*r, y:d.y + Math.sin(k*Math.PI/8)*r};
      if(sai(q) && A.cabe(q.x, q.y, d.r || 7)){ d._praRua = q; (J._voltando = J._voltando || []).push(d); return; }
    }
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
    /* (quem voltou pra rua anda até ela: de uma vez, pulava até 9 m na tela — 23/12/2026) */
    for(const d of J._voltando || []){
      const q = d._praRua; if(!q) continue;
      const qx = q.x - d.x, qy = q.y - d.y, qd = hyp(qx, qy), ps = 170*dt;
      if(qd <= ps || !d.vivo){ if(d.vivo){ d.x = q.x; d.y = q.y; } d._praRua = null; } else { d.x += qx/qd*ps; d.y += qy/qd*ps; }
    }
    J.tDestravar = (J.tDestravar || 0) + dt;
    if(J.tDestravar < 1) return;
    J._voltando = J.discos.filter(d => d._praRua);
    J.tDestravar = 0;
    for(const d of J.discos){
      if(!d.vivo || d._praRua || A.caminhavel(d.x, d.y)) continue;
      const q = A.pontoLivreMaisProximo(d.x, d.y, d.r || 7);
      if(A.caminhavel(q.x, q.y)){ if(J.t < 0.5){ d.x = q.x; d.y = q.y; } else { d._praRua = q; J._voltando.push(d); } continue; }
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
  const dePe = (J,lado)=> J.discos.filter(d=>d.lado===lado && d.vivo).length + (J.aBordo && lado===ladoDoJogador(J) ? J.aBordo.length : 0);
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
    /* na furtiva, com a casa dormindo, ninguém sai batendo: a pancada acorda */
    if(J.furtiva && !J.acordou) return false;
    if(d.tocaia || d.surpreso > J.t || (J.passa && distraido(J, d))) return false;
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

  /* A BRIGA NA FESTA (23/11/2026): a aliada que parte pra cima vira o
     outro lado da cena, e a festa vira briga de verdade — quem estava
     dançando para, e a cena passa a acabar como toda briga acaba */
  function brigaNaFesta(J, spawnA, spawnV){
    if(!J || !J.festaAniv || J.brigaFesta || J.fase !== 'ativo') return false;
    const deles = J.discos.filter(d=>d.spawn === spawnA && d.vivo);
    if(!deles.length) return false;
    for(const d of deles){ d.lado = 'visitante'; d.guarda = false; }
    /* quem briga é a agressora, a vítima e o nosso bonde (que entrou pra
       separar); o público e as outras aliadas param de dançar e assistem
       do lugar (a guarda só segura enquanto a casa não "acorda") */
    for(const d of J.discos){
      d.jeito = null;
      if(d.spawn === spawnV || d.doJogador) d.guarda = false;
    }
    J.total = {mandante:J.discos.filter(d=>d.lado === 'mandante' && !d.guarda).length, visitante:deles.length};
    J.brigaFesta = {agressora:spawnA, vitima:spawnV, t:J.t};
    J.paz = false;
    /* (nos três comandos o nosso bonde entra pra separar: pra cima) */
    if(J.comandos) J.comando = 'pracima';
    logar(J, _t('Briga na festa: o camarote partiu pra cima do outro.'), 'r');
    return true;
  }

  function conferirFim(J){
    if(J.fase!=='ativo') return;
    /* a reunião não acaba por briga: acaba pelo botão de encerrar
       (22/09/2026) */
    if(J.reuniao) return;
    /* a festa sem briga também não (o botão de encerrar a fecha) */
    if(J.festaAniv && !J.brigaFesta) return;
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
    /* (e o último que saiu correndo chega no ponto dele: até 3 s a mais) */
    J.comemorarAte = J.t + Math.max(TEMPO_DE_COMEMORAR, Math.min(TEMPO_DE_COMEMORAR + 3, correndoAinda(J) + 1));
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
  /* quantos px de rua o último dos que vão entrar ainda tem até o portão dele */
  function caminhoMaisLongo(J){
    let m = 0;
    for(const d of J.discos){
      if(!d.vivo || !d.entrando) continue;
      const campo = A.campoDaEntrada(d.entrada, J.grades, J.versaoGrades);
      const v = campo && campo.dist && campo.dist[Math.floor(d.y/A.CEL)*A.COLS + Math.floor(d.x/A.CEL)];
      if(v < Infinity && v*A.CEL > m) m = v*A.CEL;
    }
    return m;
  }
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
    /* (e o prazo cresce com a rua: na cena 3D, a 13 px por metro, a mesma caminhada é de 1,5 a 4 vezes mais longa: 60 pessoas
       levaram 141 s no mapa do Castelão, e um bonde grande passaria dos 150 s ainda andando) */
    J.entrarAte = J.t + (D.assentos ? Math.max(150, 60 + 1.5*caminhoMaisLongo(J)/P.velocidade) : TEMPO_DE_ENTRAR);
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
    /* (só com o jogador levando o líder: no PRA CIMA quem anda é o piloto, e o caminho até o rival que passa em cima do nosso
       portão recolhia o bonde inteiro sem briga — 25/12/2026, visto no Ary de Oliveira e Souza) */
    const noPiloto = comandosAtivos(J) && J.comando === 'pracima' && J.t - (J._maoNoLider ?? -99) > SOLTO_PILOTO;
    if(!J.entrando && J.fase === 'ativo' && D.assentos && !J.reuniao && !noPiloto){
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
    /* (nos três comandos o presidente anda sozinho — menos com o dedo no
       joystick, ver O JOYSTICK DE VOLTA, abaixo) */
    const auto = comandosAtivos(J);
    if(!l||l.fugindo||l.entrando||!(podeControlar||auto)) return;
    if(l.segurando||l.seguradoPor||l.puxando||l.derrubado>0){ l.vx=l.vy=0; return; }
    /* O JOYSTICK DE VOLTA (dono, 13/12/2026: "quando o rival dá o comando
       de chamar eu fico em desvantagem porque não tenho isso mais. Acho que
       voltar com o joystick controlando o líder e jogar bombas é o melhor
       caminho mas deixando os 3 botões"; "sem bater, isso vai automático").
       Nos três comandos o joystick (ou o WASD) anda com o presidente; o
       golpe continua sozinho. Solto o direcional por `SOLTO_PILOTO`
       segundos, o piloto volta a mandar nele pela ordem do momento */
    if(auto){
      const v = vetorDoJogador(teclas);
      if(v){ J._maoNoLider = J.t; andarLider(J, l, v.x, v.y, dt, 1); return; }
      if(J.t - (J._maoNoLider ?? -99) < SOLTO_PILOTO){
        l.vx = l.vy = 0;
        const m = inimigoMaisPerto(J, l);
        if(m && m.d < 260 && l.viraPara == null && !l.ataque) l.viraPara = rumoPara(l, m.o);
        return;
      }
      const q = pilotarLider(J, l);
      if(q) andarLider(J, l, q.x, q.y, dt, q.fator || 1, q.olha);
      else { l.vx = l.vy = 0; }
      return;
    }
    let dx=0,dy=0;
    /* A CENA 3D MANDA UM VETOR, NÃO TECLAS. Lá o W é "pra onde a câmera
       olha", e quem sabe pra onde a câmera olha é o renderizador — ele
       já converte pro eixo da cena e entrega aqui (o teclado e a bola de
       controle, ponte.js `vetorDaCena`). Sem vetor, as teclas valem no
       eixo do mapa, como sempre.
       O VETOR MANDA SOZINHO (07/10/2026): as teclas cruas eram somadas por
       cima dele, e com a câmera girada o líder andava torto — no meio do
       caminho entre a câmera e o mapa —, ou de lado, com a câmera de
       costas pro norte do mapa (as duas direções se anulavam e sobrava o
       resto). */
    /* A BOLA DE CONTROLE (pedido do dono, 22/08/2026): no celular a
       direção não sai mais de quatro botões, sai de um vetor livre —
       qualquer ângulo, e não só os oito da cruz. Quando o vetor existe
       é ele que manda; o teclado segue exatamente como estava. */
    const eixo = teclas.eixo;
    if(teclas.vetor){ dx=teclas.vetor.x; dy=teclas.vetor.y; }
    else if(eixo && (eixo.x || eixo.y)){ dx = eixo.x; dy = eixo.y; }
    else {
      if(teclas['a']||teclas['arrowleft'])  dx--;
      if(teclas['d']||teclas['arrowright']) dx++;
      if(teclas['w']||teclas['arrowup'])    dy--;
      if(teclas['s']||teclas['arrowdown'])  dy++;
    }
    let m=hyp(dx,dy);
    /* PARTIR PRA CIMA (dono, 18/11/2026: "minha torcida deve também ter a opção de partir pra cima do rival e não ficar
       esperando"): sem comando do jogador, o líder anda sozinho até o rival e o bonde vem na formação; qualquer toque no
       direcional devolve o comando */
    if(m) J.partindo = null;
    else if(J.partindo){ const q = rumoDaPartida(J, l); if(q){ dx = q.x; dy = q.y; m = hyp(dx,dy); } }
    if(!m) return;
    andarLider(J, l, dx, dy, dt, 1);
  }
  /* o direcional do jogador agora (o vetor da cena 3D, a bola ou as teclas), ou nada */
  const SOLTO_PILOTO = 2;
  function vetorDoJogador(teclas){
    if(!teclas) return null;
    let x = 0, y = 0;
    const eixo = teclas.eixo;
    if(teclas.vetor){ x = teclas.vetor.x; y = teclas.vetor.y; }
    else if(eixo && (eixo.x || eixo.y)){ x = eixo.x; y = eixo.y; }
    else {
      if(teclas['a']||teclas['arrowleft'])  x--;
      if(teclas['d']||teclas['arrowright']) x++;
      if(teclas['w']||teclas['arrowup'])    y--;
      if(teclas['s']||teclas['arrowdown'])  y++;
    }
    return hyp(x, y) > 0.01 ? {x, y} : null;
  }
  function andarLider(J, l, dx, dy, dt, fator, olha){
    const m = hyp(dx,dy);
    if(!m || l.tocaia) return;
    l.firma = null;
    /* o jogador corre atrás no mesmo passo de quem foge — a mesma
       regra dos discos, e pelo mesmo motivo (ver `inimigoFugindo`) */
    const cacando = J.discos.some(o=>o.vivo && o.fugindo && inimigos(l.lado,o.lado));
    /* A DEFESA SAIU DO JOGO (dono, 16/10/2026). No meio do golpe o pé
       planta: anda a 35% até o braço voltar */
    const v = P.velocidade * (cacando ? 1.25 : 1) * (l.ataque ? 0.35 : 1) * (l.gas > J.t ? 0.6 : 1) * fator;
    const px=l.x, py=l.y;
    A.mover(l, dx/m*v*dt, dy/m*v*dt);
    A.barrarGrades(l,J.grades);
    const mx=l.x-px, my=l.y-py;
    if(hyp(mx,my) > v*dt*0.2){ girarRumo(l, olha ? rumoPara(l, olha) : Math.atan2(mx,my), dt, GIRO_ANDANDO); l.viraPara=null; }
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
  /* =======================================================
     A ARQUIBANCADA VIVA (dono, 23/11/2026: "veja como era a animação dos
     bonecos no estádio 3d com bandeira, bateria, etc, pra trazer pro nosso
     jogo também"). É a do dia de jogo do jogo 3D (o `arquibancada.js` que
     saiu com a cidade 3D, 28/09/2026), agora na cena do estádio. Em cada
     setor, a torcida que está nele ganha os papéis:
     - o PUXADOR: o da frente, no meio, de COSTAS pro jogo e de frente pra
       ela, regendo o canto (`reger`);
     - a BATERIA: `BATERIA_POR_NIVEL` pelo nível da sede (de 2 no ponto de
       encontro a 12 no complexo), no máximo um quarto da torcida, os do
       meio dela: surdo nos três de dez do meio, repique nos dois das
       pontas, caixa no resto, com o instrumento no corpo (bonecos3);
     - os BANDEIRÕES DE BAMBU: pano de 4 × 4 m num bambu de 6 m, um a cada
       dez (de 1 a 4), espalhados no fundo do setor, no balanço do oito
       (`mastro`, o pano de verdade em bonecos3);
     - o resto CANTA JUNTO (`jeito: 'arquibancada'`): palma, braço, pulo,
       no tempo da bateria da torcida (`gestoParam`).
     Todo mundo olha pro campo, menos o puxador. Na briga e na correria o
     boneco larga o gesto e o instrumento some (bonecos3 cuida disso). */
  const BATERIA_POR_NIVEL = [2, 3, 4, 6, 8, 10, 12];
  function nivelDaSedeDe(id){
    const E = TO.estado && TO.estado.E;
    if(E && E.torcida && id === E.torcida.id) return E.torcida.sedeNivel || 0;
    const t = E && TO.relacoes && TO.relacoes.mundo ? TO.relacoes.mundo(E)[id] : null;
    const o = TO.mundo && TO.mundo.torcida ? TO.mundo.torcida(id) : null;
    return Math.round(t && t.sede != null ? t.sede : (o && o.sedeNivel) || 1);
  }
  function vidaDaArquibancada(J){
    const meioX = (A.W || 1536) / 2, meioY = (A.H || 1024) / 2;
    const porSpawn = new Map();
    for(const d of J.discos){ if(!d.vivo || d.lider) continue; if(!porSpawn.has(d.spawn)) porSpawn.set(d.spawn, []); porSpawn.get(d.spawn).push(d); }
    for(const [sid, gente] of porSpawn){
      const b = J.setores && J.setores[sid];
      if(!b || gente.length < 3) continue;
      const s = D.spawns.find(x=>x.id === sid) || gente[0];
      /* a frente do setor e o rumo do campo: a faixa da cena (a normal dela aponta pro campo); sem faixa, o meio da cena */
      const fx = D.faixas && D.faixas[sid];
      let nx, ny, ox, oy;
      if(fx && fx.dir){ nx = fx.dir[0]; ny = fx.dir[1]; ox = fx.x; oy = fx.y; }
      else { nx = meioX - s.x; ny = meioY - s.y; const q = hyp(nx, ny) || 1; nx /= q; ny /= q; ox = s.x + nx*80; oy = s.y + ny*80; }
      const px = -ny, py = nx;
      const fundo = d => (ox - d.x)*nx + (oy - d.y)*ny;          // quanto atrás da frente
      const lado = d => (d.x - ox)*px + (d.y - oy)*py;            // pro lado, ao longo da frente
      const cx = gente.reduce((a, d)=>a + lado(d), 0) / gente.length;
      const campo = Math.atan2(nx, ny), costas = Math.atan2(-nx, -ny);
      /* o canto da torcida: o mesmo ritmo e a mesma fase pra todo mundo dela */
      const h = [...String(b.id || sid)].reduce((a, c)=>Math.imul(a ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261);
      const canto = {ritmo: 4.9 + (h % 100) / 100 * 1.3, fase: (h % 628) / 100};
      const livre = new Set(gente);
      /* o puxador: o mais da frente, perto do meio */
      const pux = gente.slice().sort((a, c)=>(fundo(a) + 0.35*Math.abs(lado(a) - cx)) - (fundo(c) + 0.35*Math.abs(lado(c) - cx)))[0];
      if(pux){ pux.papel = 'puxador'; pux.jeito = 'puxador'; pux.gestoParam = canto; pux.rumoPapel = costas; livre.delete(pux); }
      /* a bateria: os do meio, uma fileira atrás do puxador */
      const nB = Math.min(BATERIA_POR_NIVEL[U.limitar(nivelDaSedeDe(b.id), 0, 6)], Math.floor(gente.length / 4));
      if(nB > 0){
        const prof = gente.map(fundo).sort((a, c)=>a - c), f0 = prof[Math.floor(prof.length * 0.25)];
        const bat = [...livre].sort((a, c)=>(Math.abs(lado(a) - cx) + Math.abs(fundo(a) - f0)) - (Math.abs(lado(c) - cx) + Math.abs(fundo(c) - f0))).slice(0, nB);
        bat.sort((a, c)=>Math.abs(lado(a) - cx) - Math.abs(lado(c) - cx));
        const corCasco = luzDeCor(b.cor) > 175 ? (b.cor2 || '#1a1a1a') : (b.cor || '#1a1a1a');
        bat.forEach((d, i)=>{
          const fr = i / Math.max(1, bat.length);
          const tipo = fr < 0.3 ? 'surdo' : fr >= 0.8 ? 'repique' : 'caixa';
          d.papel = 'bateria'; d.instrumento = {tipo, cor:corCasco}; d.gestoForcado = tipo; d.jeito = 'arquibancada'; d.gestoParam = canto; d.rumoPapel = campo;
          livre.delete(d);
        });
      }
      /* os bandeirões: no fundo, espalhados ao longo do setor */
      /* (torcida visitante não leva bandeirão — dono, 23/11/2026; o puxador, a bateria e o canto ela leva) */
      const visitante = (b.lado || gente[0].lado) === 'visitante';
      const nBd = gente.length >= 8 && !visitante ? U.limitar(Math.round(gente.length / 10), 1, 4) : 0;
      if(nBd){
        const prof = gente.map(fundo).sort((a, c)=>a - c), fMeio = prof[Math.floor(prof.length * 0.5)];
        const atras = [...livre].filter(d=>fundo(d) >= fMeio).sort((a, c)=>lado(a) - lado(c));
        for(let k = 0; k < nBd && atras.length; k++){
          const d = atras[Math.min(atras.length - 1, Math.floor((k + 0.5) * atras.length / nBd))];
          if(!livre.has(d)) continue;
          d.papel = 'bandeirao'; d.jeito = 'arquibancada'; d.gestoForcado = 'mastro';
          d.gestoParam = {ritmo:canto.ritmo, fase:canto.fase, a:0};
          d.bandeirao = {cor:b.cor || '#c0392b', cor2:b.cor2 || '#f2f2f2', cor3:b.cor3 || null, sigla:b.sigla || '', id:b.id || sid, j:k,
                         /* (o balanço um pouco mais lento e mais curto que o do jogo 3D: visto de cima, o de 0,9 rad em 2,6 s
                            virava um borrão — os 20 quadros de 23/11/2026) */
                         periodo: 3.3 + (h % 7) / 10 + k * 0.17, amp: 0.58 + ((h >> 3) % 15) / 100, fase:(k * 1.9 + canto.fase) % 6.28};
          d.rumoPapel = campo; livre.delete(d);
        }
      }
      /* o resto canta junto, olhando pro campo */
      for(const d of livre){ d.papel = 'canta'; d.jeito = 'arquibancada'; d.gestoParam = canto; d.rumoPapel = campo; }
      desarrumarTorcida(J, gente, [...livre], canto, campo);
    }
  }
  /* GENTE, E NÃO TABULEIRO (dono, 28/12/2026: "a torcida tá posicionada de forma muito certinha na arquibancada, veja"). Os lugares nascem numa grade de passo fixo, pra caber no setor;
     aqui, quem só canta larga a grade e procura um lugar de gente:
     - o miolo apertado em volta da bateria e a beirada rala, com grupinhos e buracos (um ruído liso em cima da distância);
     - o degrau continua sendo degrau (fileira a cada metro), mas na fileira ninguém se alinha com o de trás, e uns poucos ficam na escada e no corredor;
     - cada um no seu ritmo e virado um tanto pro lado; na beirada tem quem converse com o vizinho, olhe o celular, escute de braço cruzado ou esteja sentado (só no jogo assistido).
     Todo lugar é do setor: o degrau da máscara, o chão andável, sem cruzar grade a partir de onde a pessoa estava. Quem não acha lugar fica no que tinha. */
  function desarrumarTorcida(J, gente, soltos, canto, campo){
    const Fr = frenteDaCena(), Aq = arquibancadaDaCena();
    if(!Fr || soltos.length < 6) return;
    const L = Fr.L, dif = (a, b) => { let x = (((a - b) % L) + L) % L; return x > L/2 ? x - L : x; };
    const miolo = gente.filter(d=>d.papel === 'bateria' || d.papel === 'puxador'), de = miolo.length ? miolo : gente;
    const mx = de.reduce((a, d)=>a + d.x, 0) / de.length, my = de.reduce((a, d)=>a + d.y, 0) / de.length;
    const o = Fr.proj(mx, my); if(!o) return;
    const onde = gente.map(d => Fr.proj(d.x, d.y)).filter(Boolean), fundos = onde.map(q => q.d).sort((a, b)=>a - b);
    const meioS = onde.reduce((a, q)=>a + dif(q.s, o.s), 0) / onde.length, d0 = fundos[0] - 5, d1 = fundos[fundos.length - 1] + 16;
    const larg0 = Math.max(40, ...onde.map(q => Math.abs(dif(q.s, o.s) - meioS)));
    /* o ruído liso: uma semente por torcida */
    const sem = Math.floor(U.rng() * 1e6), h2 = (a, b) => { let k = (a * 374761393 + b * 668265263 + sem * 1274126177) | 0; k = Math.imul(k ^ (k >>> 13), 1274126177); return ((k ^ (k >>> 16)) >>> 0) / 4294967296; };
    const liso = (x, y) => { const i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, s = v => v*v*(3 - 2*v), A1 = h2(i, j) + (h2(i+1, j) - h2(i, j))*s(a), B1 = h2(i, j+1) + (h2(i+1, j+1) - h2(i, j+1))*s(a); return A1 + (B1 - A1)*s(b); };
    const PERTO = 6.4, malha = new Map(), ch = (x, y) => Math.floor(x/8) + '|' + Math.floor(y/8);
    const poe = (x, y) => { const k = ch(x, y); if(!malha.has(k)) malha.set(k, []); malha.get(k).push([x, y]); };
    const cabe = (x, y) => { const a = Math.floor(x/8), b = Math.floor(y/8); for(let i=-1;i<2;i++) for(let j=-1;j<2;j++) for(const q of malha.get((a+i) + '|' + (b+j)) || []) if((q[0]-x)**2 + (q[1]-y)**2 < PERTO*PERTO) return false; return true; };
    const solto = new Set(soltos);
    for(const d of J.discos) if(d.vivo && !solto.has(d)) poe(d.x, d.y);
    const grades = J.grades && J.grades.some(m => m.hp > 0) && A.atravessaGrade;
    let lugares = null;
    for(const abre of [1, 1.25, 1.6]){
      const c = [], W = larg0 * abre, H = Math.max(20, d1 - d0);
      for(let v = d0; v <= d1; v += 9) for(let u = -W - U.rng()*14; u <= W; u += 6.6 + U.rng()*U.rng()*9){
        const e = u / W, f = (v - o.d) / H, longe = Math.sqrt(e*e + f*f*0.8), n = liso(u/34, v/26);
        /* o miolo cheio, a beirada rala; no vão do ruído quase ninguém */
        const p = (0.95*Math.exp(-longe*longe*2.6) + 0.13) * (n < 0.34 && longe > 0.3 ? 0.12 : 1);
        if(U.rng() > p) continue;
        const q = Fr.em(o.s + meioS + u, v + (U.rng() - 0.5)*2.6);
        if(!Fr.temArquibancada(o.s + meioS + u) || q.x < 4 || q.y < 4 || q.x > A.W-4 || q.y > A.H-4 || !A.caminhavel(q.x, q.y)) continue;
        if(Aq && !Aq.ok(q.x, q.y) && U.rng() > 0.12) continue;                    /* (a escada e o corredor: uns poucos) */
        c.push({x:q.x, y:q.y, longe, nota: longe + (1 - n)*0.45 + U.rng()*0.3});
      }
      c.sort((a, b)=>a.nota - b.nota);
      const fica = [], antes = [];
      for(const q of c){ if(fica.length >= soltos.length) break; if(!cabe(q.x, q.y) || (grades && A.atravessaGrade(mx, my, q.x, q.y, J.grades))) continue; poe(q.x, q.y); antes.push(q); fica.push(q); }
      if(!lugares || fica.length > lugares.length) lugares = fica;
      if(fica.length >= soltos.length * 0.97) break;
      for(const q of antes){ const l = malha.get(ch(q.x, q.y)); l.splice(l.findIndex(z => z[0] === q.x && z[1] === q.y), 1); }
    }
    if(!lugares || lugares.length < soltos.length * 0.6) return;
    /* cada lugar pra quem está mais perto dele, do miolo pra fora */
    const espera = soltos.slice().sort((a, b)=>U.dist2(a.x, a.y, mx, my) - U.dist2(b.x, b.y, mx, my));
    lugares.sort((a, b)=>a.longe - b.longe).forEach((q, i)=>{ const d = espera[i]; if(d){ d.x = q.x; d.y = q.y; d._longe = q.longe; } });
    /* o jeito de cada um */
    const gira = ()=>(U.rng() + U.rng() - 1) * 0.55;
    for(const d of soltos){
      const longe = d._longe == null ? 0.6 : d._longe, r = U.rng();
      d.rumoPapel = campo + gira();
      d.gestoParam = U.rng() < 0.7 ? {ritmo:canto.ritmo, fase:canto.fase + (U.rng() + U.rng() - 1)*0.9} : null;
      const canta = longe < 0.35 ? 0.92 : longe < 0.75 ? 0.74 : 0.46;
      if(r < canta) continue;
      const viz = soltos.reduce((m, q)=>{ if(q === d) return m; const z = U.dist2(q.x, q.y, d.x, d.y); return z < m[1] ? [q, z] : m; }, [null, 34*34])[0];
      const k = U.rng();
      if(k < 0.5 && viz){ d.jeito = 'sede'; d.rumoPapel = Math.atan2(viz.x - d.x, viz.y - d.y)*1; if(viz.papel === 'canta' && U.rng() < 0.6){ viz.jeito = 'sede'; viz.gestoParam = null; viz.rumoPapel = Math.atan2(d.x - viz.x, d.y - viz.y); } }
      else if(k < 0.78 && J.assistir){ d.jeito = 'sentado'; d.sentado = true; d.sentaNoDegrau = true; }
      else d.jeito = 'fila';
      d.gestoParam = null;
    }
  }
  const luzDeCor = hex => { const v = parseInt(String(hex || '#888888').replace('#', '').slice(0, 6), 16) || 0; return ((v >> 16) & 255)*0.299 + ((v >> 8) & 255)*0.587 + (v & 255)*0.114; };
  /* O BARULHO (a furtiva, 23/11/2026): a casa dorme até o barulho passar
     de 100. Soma: porta apanhando (5/s por quem bate), pedra (30), bomba (150), e
     andar colado em quem dorme (70/s a menos de 34 px; 25/s a menos de
     60). Abaixa sozinho (4/s). Quem dorme e apanha acorda na hora. */
  function conferirBarulho(J, dt){
    if(!J.furtiva || J.acordou) return;
    const dormem = J.discos.filter(d=>d.vivo && d.dormindo);
    for(const a of J.discos){
      if(!a.vivo || a.lado!=='visitante' || a.sumiu) continue;
      for(const z of dormem){
        const q = U.dist(a.x,a.y,z.x,z.y);
        if(q < 34) J.barulho += dt*70; else if(q < 60) J.barulho += dt*25;
      }
    }
    J.barulho = Math.max(0, J.barulho - dt*4);
    J.alerta = Math.min(99, J.barulho);
    const apanhou = dormem.some(d=>d.hp < d.hpMax);
    if(J.barulho < 100 && !apanhou) return;
    J.acordou = true; J.acordouPor = 'barulho'; J.acordouEm = J.t;
    for(const d of J.discos){ d.guarda = false; if(d.dormindo){ d.dormindo = false; d.sentado = false; } }
    logar(J, _t('O vigia acordou!'), 'r');
    aviso(J, _t('O VIGIA ACORDOU'), 'r');
  }
  /* O COFRE: quem dos nossos ficar 4 s em cima dele abre e pega o dinheiro
     (o líder também). Quem pega, se não é o líder, corre pra rua; caído
     ou preso no caminho, o dinheiro fica */
  const COFRE_ABRIR = 4;
  function conferirCofre(J, dt){
    if(!J.furtiva || !J.cofre || J.dinheiroSaiu || J.dinheiroPerdeu) return;
    const h = J.dinheiroCom;
    if(!h){
      const em = J.discos.find(d=>d.vivo && d.lado==='visitante' && !d.noChao && U.dist(d.x,d.y,J.cofre.x,J.cofre.y) < 20);
      if(!em){ J.cofreT = Math.max(0, J.cofreT - dt); return; }
      J.cofreT += dt; if(J.furtiva) J.barulho += dt*6;
      if(J.cofreT < COFRE_ABRIR) return;
      J.dinheiroCom = em; em.comDinheiro = true; em.cofreiro = false;
      logar(J, _t('{quem} abriu o cofre e pegou o dinheiro.', {quem:em.nome || _t('Um dos nossos')}), 'a');
      return;
    }
    if(h.caido || h.preso){ J.dinheiroPerdeu = true; h.comDinheiro = false; J.dinheiroCom = null; logar(J, _t('O dinheiro do cofre ficou pra trás.'), 'r'); fimDaFurtiva(J); return; }
    const ab = D.faixaAbrigo;
    if(!h.lider && ab && U.dist(h.x,h.y,ab.x,ab.y) < (ab.raio||40)){
      J.dinheiroSaiu = true; h.comDinheiro = false; h.vivo = false; h.sumiu = true;
      logar(J, _t('O dinheiro do cofre já tá na rua.'), 'a');
      fimDaFurtiva(J);
    }
  }
  /* a furtiva acaba sozinha quando não falta mais nada: a peça saiu (ou
     ficou de vez) e o cofre também */
  function fimDaFurtiva(J){
    if(!J.furtiva || J.fase !== 'ativo') return;
    const F = (J.faixas || []).find(f=>f.doArmario);
    const faltaPeca = F && F.estado !== 'fora' && F.estado !== 'tomada';
    const faltaCofre = J.cofre && !J.dinheiroSaiu && !J.dinheiroPerdeu && !(J.dinheiroCom && J.dinheiroCom.lider);
    if(faltaPeca || faltaCofre) return;
    /* o líder com o dinheiro na mão: a saída é dele, pelo portão */
    if(J.dinheiroCom && J.dinheiroCom.lider) return;
    acabar(J, 'visitante');
    if(J.acabou) J.acabou.motivo = _t('saímos da sede com o que dava');
  }
  function conferirGatilho(J){
    if(J.acordou) return;
    const g=D.gatilho;
    if(!g) return;                       // (a festa: sem gatilho, quem acorda a casa é a briga)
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
    /* (parado na esquina em SEGURA, ninguém percebia ninguém e a cena não acabava: uma hora alguém olha pra trás) */
    if(!por && J.comandos && !J.furtiva && !J.paz && J.t > 45) por='tempo';
    if(!por) return;
    J.acordou=true; J.acordouPor=por; J.acordouEm=J.t;
    for(const d of J.discos) d.guarda=false;
    /* (quem viu de longe vem pra cima; sem a ordem, levantava e ia embora pela esquina) */
    if(por==='tempo'){
      const eles = J.vemPraCima = OUTRO_LADO[g.lado||'mandante'];
      for(const id of new Set(J.discos.filter(d=>d.lado===eles).map(d=>d.spawn))) J.bondes[id] = Object.assign(J.bondes[id] || {id}, {humor:'atacar', agirEm:0});
    }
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
  /* (29/12/2026: a grade é um vetor corrido, não um mapa: são dezenas de milhares de consultas por passo. `cheios` diz os baldes com gente; os lados
     de cada balde são duas listas paralelas, o nome e os discos) */
  const GRADE_K = 512, GRADE_FOLGA = 8;
  class GradeDeGente { constructor(){ this.v = []; this.cheios = []; } get(k){ return this.v[k]; } }
  function refazerGrade(J){
    let g = J._grade;
    if(!g) g = J._grade = new GradeDeGente();
    else { for(const l of g.cheios){ l.length = 0; for(const q of l.listas) q.length = 0; } g.cheios.length = 0; }
    let maior = 8;
    const ds = J.discos;
    for(let i=0;i<ds.length;i++){
      const o = ds[i];
      o._ord = i;
      if(!o.vivo || o.tocaia) continue;      // (o escondido no bote: ninguém acha)
      const k = (((o.x/CELULA)|0)+GRADE_FOLGA)*GRADE_K + (((o.y/CELULA)|0)+GRADE_FOLGA);
      if(k < 0) continue;
      while(g.v.length <= k) g.v.push(undefined);
      let l = g.v[k]; if(!l){ l=[]; l.nomes=[]; l.listas=[]; g.v[k]=l; }
      if(!l.length) g.cheios.push(l);
      l.push(o);
      /* o balde também é dividido por lado: quem procura inimigo só
         olha o lado de lá */
      let q = l.nomes.indexOf(o.lado); if(q < 0){ q = l.nomes.length; l.nomes.push(o.lado); l.listas.push([]); }
      l.listas[q].push(o);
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

  /* A DISTÂNCIA DO RIVAL MAIS PERTO (29/12/2026): as mesmas casas de `porPerto`, só as listas do outro lado, sem montar lista nenhuma. `basta`: a
     quem só pergunta se há alguém a menos disso, o primeiro que serve responde. Quem carrega a faixa pergunta por cada um dos dele, a cada passo:
     era um décimo da briga cheia */
  function rivalMaisPerto(J, x, y, lado, raio, basta){
    const g = J._grade; let m2 = Infinity;
    const b2 = basta*basta;
    if(!g){ for(const e of J.discos) if(e.lado !== lado && e.vivo){ const q = U.dist2(x,y,e.x,e.y); if(q < m2) m2 = q; } return m2 === Infinity ? 1e9 : Math.sqrt(m2); }
    const c0=(((x-raio)/CELULA)|0)+GRADE_FOLGA, c1=(((x+raio)/CELULA)|0)+GRADE_FOLGA;
    const r0=(((y-raio)/CELULA)|0)+GRADE_FOLGA, r1=(((y+raio)/CELULA)|0)+GRADE_FOLGA;
    for(let c=c0;c<=c1;c++){
      const base = c*GRADE_K;
      for(let r=r0;r<=r1;r++){
        const l = g.get(base+r); if(!l || !l.length) continue;
        for(let k=0;k<l.nomes.length;k++){
          if(l.nomes[k] === lado) continue;
          const L = l.listas[k];
          for(let i=0;i<L.length;i++){ const e = L[i], dx = e.x-x, dy = e.y-y, q = dx*dx+dy*dy; if(q < m2 && e.vivo){ m2 = q; if(q < b2*0.999) return Math.sqrt(q); } }
        }
      }
    }
    return m2 === Infinity ? 1e9 : Math.sqrt(m2);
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
        if(!l || !l.length) continue;
        for(let k=0;k<l.nomes.length;k++){
          if(l.nomes[k] === meuLado) continue;
          const lista = l.listas[k];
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
  /* a mesma visada com a largura do CORPO (25/12/2026): a linha fina passava rente à quina do quiosque da praça, o líder ia
     reto e ficava empurrando a parede a briga inteira, com o bonde esperando atrás dele. O fim da linha (24 px) não conta: ali
     já é o rival, que pode estar encostado num muro */
  function passagemLivre(x1,y1,x2,y2){
    const D = U.dist(x1,y1,x2,y2), n = Math.max(1, Math.ceil(D/8));
    for(let k=1;k<n && D*k/n < D-24;k++) if(!A.cabe(x1+(x2-x1)*k/n, y1+(y2-y1)*k/n, 7)) return false;
    return true;
  }
  /* a célula com caminho mais perto (até 6), sem atravessar grade de pé */
  function saidaDoGradil(J, campo, d){
    const CEL=A.CEL, c0=Math.floor(d.x/CEL), r0=Math.floor(d.y/CEL); let bom=null, md=1e9;
    for(let dr=-6;dr<=6;dr++) for(let dc=-6;dc<=6;dc++){
      const q=dc*dc+dr*dr, c=c0+dc, r=r0+dr;
      if(q>=md || c<0 || r<0 || c>=A.COLS || r>=A.ROWS || !(campo.dist[r*A.COLS+c]<Infinity)) continue;
      const x=(c+0.5)*CEL, y=(r+0.5)*CEL;
      if(A.atravessaGrade(d.x, d.y, x, y, J.grades)) continue;
      md=q; bom=[x,y];
    }
    return bom;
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
  /* =======================================================
     A BRIGA EM BLOCO (dono, 22/12/2026)
     "Como a torcida organizada briga em conjunto, não pode ficar algo tão
     disperso. Os bonecos podem tomar decisão por si só. Mas a decisão de
     recuar, de atacar, de ir para cima, normalmente na briga ela ocorre em
     conjunto."
     Fora do estádio, nas brigas dos três comandos, são duas camadas:
       · O BONDE decide junto (`passoDaOnda`): os dois se chocam, um cede e
         recua em bloco uns metros, de frente pro outro, se junta e volta.
         Caiu um dos fortes, o bonde sente: ou parte pra cima pra revidar,
         ou recua pra se reposicionar. Correr de vez é a debandada de sempre;
       · CADA UM decide o detalhe (`passoDaLuta`): mede a distância de guarda
         alta, anda de lado em volta do rival, entra com uma sequência e sai.
     No estádio e nos arredores (dono, 22/12/2026: "Entram também, inclusive
     as brigas dentro do estádio") o começo e a provocação são os de sempre: a
     briga em bloco vale quando a provocação já virou soco, e só pra quem está
     brigando naquele foco (`naOnda`) — tem mais de um setor na mesma cena.
     A sede por dentro, o assalto e a furtiva continuam como eram.
     ======================================================= */
  const ONDA = {choque:[5,9], abre:[2.2,3.6], volta:4, vao:78, sente:6};
  const LUTA = {raio:84, maximo:2};
  function emBloco(J){
    return comandosAtivos(J) && !J.paz && !J.furtiva && J.fase==='ativo' && !!D.id && D.id !== 'arredores' &&
           !/^estadio/.test(D.id) && !D.assentos && !D.marchaAoInimigo && !D.portasQuebram && !D.faixaAbrigo;
  }
  /* as cenas largas: arquibancada, arredores, a invasão e as brigas do caminho e da estrada, onde o encontro já tem
     jeito próprio (na cidade 3D elas chegam como `invasao@3d`, `arredores@3d`: vale a cena, não o nome). O foco é onde os socos estão saindo (`marcarFoco`) */
  const FOCO = {raio:300, dura:8};
  function cenaLarga(J){
    /* (noite de paz: a etiqueta volta sozinha enquanto ninguém cai; com soco saindo, é briga) */
    const socos = !!J._foco && J.t - J._foco.em < FOCO.dura;
    return comandosAtivos(J) && (!J.paz || socos) && !J.furtiva && J.fase==='ativo' && !emBloco(J) && !D.portasQuebram && !D.faixaAbrigo;
  }
  function marcarFoco(J, x, y){
    if(!J._socoEm || J.t - (J._contatoEm||0) > 12) J._socoEm = J.t;      // o começo deste trecho de briga
    J._contatoEm = J.t;
    const f = J._foco;
    if(!f || J.t - f.em > 2){ J._foco = {x, y, em:J.t}; return; }
    if(U.dist2(f.x, f.y, x, y) > FOCO.raio*FOCO.raio) return;      // outro setor: não puxa este
    f.x += (x - f.x)*0.1; f.y += (y - f.y)*0.1; f.em = J.t;
  }
  const naOnda = (J, d) => !J._larga || (d.hostil > 0 && !!J._foco && U.dist2(d.x, d.y, J._foco.x, J._foco.y) < FOCO.raio*FOCO.raio);
  /* o começo: quem foi procurar a briga vai pra cima; quem foi atacado vem
     também se tem gente parecida, e com menos gente espera em bloco, os
     fortes na frente. `J.nosAtacamos` falso: quem começou foram eles, e eles
     vêm mesmo menores. Bar, sede e casa (gatilho de lugar) seguem no susto */
  /* (em SEGURA os dois ficavam se olhando até o fim da noite: passados uns segundos, quem esperava vem — 23/12/2026) */
  const PARECIDO = 0.8, ESPERA_ATE = 230, ESPERA_DURA = 14;
  /* =======================================================
     O BOTE (dono, 23/12/2026: "planejaria somente a forma e o sinal, a divisão é sempre meio a meio")
     Seis formas de atacar, só quando a briga é nossa:
       · junto   — todo mundo de uma vez, como sempre foi;
       · pontas  — meio bonde de cada lado do rival, que fica sem ter pra onde recuar;
       · tocaia  — metade briga, metade escondida até o sinal;
       · esquina — o bonde inteiro escondido; o rival vem andando sem saber;
       · rabeira — deixa passar e pega os últimos; a frente deles demora a voltar;
       · bomba   — abre com uma bomba e só depois avança (eles jogam uma de volta e a polícia vem antes).
     O sinal é do jogador (o botão AGORA) ou sai sozinho na hora boa. A surpresa dura pouco (`SUSTO`): cedo
     demais ela passa antes do choque, tarde demais eles veem.
     `d.tocaia`: escondido e parado, fora da grade (ninguém acha ele). `d.turma` 1: a outra metade.
     ======================================================= */
  const BOTES = [
    {id:'junto',   nome:'Todo mundo de uma vez', nota:'força total no choque, sem surpresa'},
    {id:'pontas',  nome:'Duas pontas',           nota:'metade de cada lado: eles não têm pra onde recuar, mas cada metade é menor', meio:true},
    {id:'tocaia',  nome:'Tocaia',                nota:'metade briga e metade entra no sinal; até lá você está em menor número', meio:true, sinal:true},
    {id:'esquina', nome:'Esquina',               nota:'todo mundo escondido esperando eles passarem; alguém pode ver antes', sinal:true},
    {id:'rabeira', nome:'Pegar a rabeira',       nota:'deixa passar e pega os últimos; a frente deles volta logo', sinal:true},
    {id:'bomba',   nome:'Bomba primeiro',        nota:'abre com bomba e depois avança; gasta estoque, eles podem jogar de volta e a polícia vem antes', bomba:true}
  ];
  const SUSTO = {esquina:2.2, rabeira:1.1, tocaia:1.6, pontas:3.2}, ARRANCA = 1.45, BOTE_MIN = 6, BOTE_MEIO = 10;
  /* quem apanha dos dois lados se divide e bate mais fraco, até as metades se juntarem */
  const DIVIDIDO = 0.8;
  /* a bomba da abertura: o pavio (dá pra parte deles correr) e a resposta deles, uma, na hora, se tiverem estoque */
  const ABRE = {pavio:1.05, volta:0.5, policia:9};
  const VIU_DE = {esquina:62, rabeira:40};
  /* a cena aceita bote: rua, praça, pista e a briga do caminho, com a gente atacando */
  function cabeBote(J){
    if(!J || J.bote || J._comecou || J.t > 0 || !comandosAtivos(J) || J.paz || J.furtiva || J.semBote || J.nosAtacamos === false) return false;
    if(!D.id || /^(arredores|estadio|treta|emb-|bar|ct|sede|subsede|festa|casa|comercio|invasao)/.test(String(D.base || D.id)) || /^(arredores|estadio|invasao|emb-|treta|bar)/.test(D.id)) return false;
    if(D.assentos || D.portasQuebram || D.faixaAbrigo || D.saidasOnibus || (D.gatilho && !D.gatilho.perto)) return false;
    const nos = J.discos.filter(d=>d.doJogador).length, eles = J.discos.length - nos;
    return nos >= BOTE_MIN && eles >= BOTE_MIN && J.discos.some(d=>d.lider);
  }
  /* o que impede esta forma agora (texto), ou nada */
  function travaDoBote(J, id){
    const f = BOTES.find(x=>x.id === id); if(!f) return _t('não existe');
    if(f.meio && J.discos.filter(d=>d.doJogador).length < BOTE_MEIO) return _t('precisa de {n} no bonde', {n:BOTE_MEIO});
    if(f.bomba && (J.semArmas || !(J.bombas > 0))) return _t('não tem bomba');
    return '';
  }
  const meioDe = l => ({x:l.reduce((a,d)=>a+d.x,0)/(l.length||1), y:l.reduce((a,d)=>a+d.y,0)/(l.length||1)});
  /* (px de caminho até o alvo do campo) */
  const distNo = (campo, x, y) => { const c = Math.floor(x/A.CEL), r = Math.floor(y/A.CEL); const v = c<0||r<0||c>=A.COLS ? undefined : campo.dist[r*A.COLS+c]; return v === undefined ? Infinity : v*A.CEL; };
  /* os pontos do caminho de (x,y) até o alvo do campo, de 16 em 16 px */
  function caminhoNo(campo, x, y){
    const pts = [];
    for(let i=0; i<140; i++){ pts.push({x, y}); const c = campo.passo(x, y); if(c.semRota || !(c.dx || c.dy)) break; x += c.dx*16; y += c.dy*16; if(hyp(campo.alvo.x-x, campo.alvo.y-y) < 20) break; }
    return pts;
  }
  /* um lugar perto de `q`, entre `de` e `ate` px do caminho, que os pontos de `vista` não enxergam e onde cabe gente */
  function pontoEscondido(q, pts, vista, de, ate, campo){
    const r = A.raioMalha(8); let melhor = null, nota = -1e9;
    for(let raio = de; raio <= ate + 60; raio += 22) for(let i=0; i<20; i++){
      const a = i*Math.PI/10, x = q.x + Math.cos(a)*raio, y = q.y + Math.sin(a)*raio;
      if(!A.livrePara(x, y, r) || distNo(campo, x, y) === Infinity) continue;
      let mp = 1e9; for(const p of pts) mp = Math.min(mp, U.dist(p.x, p.y, x, y));
      if(mp < de*0.8 || mp > ate) continue;
      let ve = 0; for(const p of vista) if(A.livre(p.x, p.y, x, y)) ve++;
      let esp = 0; for(let k=0;k<8;k++){ const b = k*Math.PI/4; if(A.livrePara(x+Math.cos(b)*34, y+Math.sin(b)*34, r)) esp++; }
      const n = -ve/(vista.length||1)*3 + Math.min(esp,6)*0.16 - Math.abs(mp - (de+ate)/2)/(ate-de+1)*0.5;
      if(n > nota){ nota = n; melhor = {x, y, visto: ve/(vista.length||1)}; }
    }
    return melhor;
  }
  /* o grupo inteiro em volta de um ponto, sem atravessar parede (enchente de 18 em 18 px) */
  function porGrupo(grupo, x, y, evita){
    const q0 = A.livrePara(x, y, A.raioMalha(7)) ? {x, y} : A.pontoLivreMaisProximo(x, y, 7), fila = [q0], ja = new Set(['0|0']), lug = [];
    q0.i = 0; q0.j = 0;
    while(fila.length && lug.length < grupo.length){
      fila.sort((a,b)=>(a.i*a.i+a.j*a.j)-(b.i*b.i+b.j*b.j)); const p = fila.shift(); lug.push(p);
      for(const [di,dj] of [[1,0],[-1,0],[0,1],[0,-1]]){
        const i = p.i+di, j = p.j+dj, k = i+'|'+j; if(ja.has(k)) continue; ja.add(k);
        const nx = q0.x+i*18, ny = q0.y+j*18; if(!A.livrePara(nx, ny, A.raioMalha(7)) || !A.livre(p.x, p.y, nx, ny)) continue;
        if(evita && evita(nx, ny)) continue;
        fila.push({x:nx, y:ny, i, j});
      }
    }
    if(lug.length < grupo.length*0.8) return false;
    grupo.forEach((d,i)=>{ const l = lug[i] || lug[lug.length-1]; d.x = l.x; d.y = l.y; d.vx = d.vy = 0; });
    return true;
  }
  /* o lugar deixa? Arma, olha e desfaz (a tela de escolha apaga o que não cabe na cena) */
  function lugarDaForma(J, forma){
    const T = J._testeBote = J._testeBote || {}; if(forma in T) return T[forma];
    const g = J.discos.map(d=>[d, d.x, d.y, d.vx, d.vy, d.tocaia, d.turma, d.rumo, d.viraPara, d._lat]);
    armarBote(J, forma, 'auto', true); const ok = !!(J.bote && J.bote.forma === forma);
    J.bote = J.passa = null; J._chamaAntes = 0; for(const [d,x,y,vx,vy,a,b,c,e,f] of g) Object.assign(d, {x, y, vx, vy, tocaia:a, turma:b, rumo:c, viraPara:e, _lat:f});
    return T[forma] = ok;
  }
  /* põe a forma escolhida na cena, antes do primeiro passo. Se o lugar não deixa, vai todo mundo junto */
  function armarBote(J, forma, sinal, teste){
    if(!cabeBote(J)) return false;
    if(travaDoBote(J, forma)) forma = 'junto';
    const nosso = ladoDoJogador(J), dele = OUTRO_LADO[nosso];
    const nos = J.discos.filter(d=>d.lado === nosso), eles = J.discos.filter(d=>d.lado === dele);
    const N = meioDe(nos), R = meioDe(eles), l = nos.find(d=>d.lider);
    const B = J.bote = {forma, sinal: sinal === 'auto' ? 'auto' : 'mando', fase:'solto', duas:false, em:0};
    const junto = porque => { B.forma = 'junto'; B.fase = 'solto'; for(const d of nos){ d.tocaia = false; d.turma = 0; } if(porque && !teste) aviso(J, porque, '#f0d68a'); return true; };
    if(forma === 'junto') return true;
    if(forma === 'bomba'){ B.fase = 'mira'; J._chamaAntes = ABRE.policia; return true; }
    /* meio a meio, com os fortes repartidos; o presidente fica na primeira metade */
    const fila = nos.slice().sort((a,b)=>(b.lider?1:0)-(a.lider?1:0) || (b.forca+b.defesa)-(a.forca+a.defesa));
    const um = fila.filter((d,i)=>i%4 === 0 || i%4 === 3), dois = fila.filter(d=>!um.includes(d));
    const cN = A.criarCampo(N.x, N.y, A.celulasDeGrades(J.grades)), cR = A.criarCampo(R.x, R.y, A.celulasDeGrades(J.grades));
    if(distNo(cN, R.x, R.y) === Infinity && caminhoNo(cN, R.x, R.y).length < 6) return junto(_t('Aqui não dá: vai todo mundo junto'));
    if(forma === 'pontas'){
      const dNR = U.dist(N.x, N.y, R.x, R.y) || 1, ux = (R.x-N.x)/dNR, uy = (R.y-N.y)/dNR; let m = null, nota = -1e9;
      /* do outro lado deles, a uma distância parecida com a da primeira metade */
      const quer = U.limitar(dNR*0.8, 260, 620);
      for(let raio = 220; raio <= 640; raio += 30) for(let i=0;i<24;i++){
        const a = i*Math.PI/12, x = R.x+Math.cos(a)*raio, y = R.y+Math.sin(a)*raio;
        if(!A.livrePara(x, y, A.raioMalha(8))) continue;
        const c = caminhoNo(cR, x, y), anda = c.length*16; if(hyp(c[c.length-1].x-R.x, c[c.length-1].y-R.y) > 60) continue;
        const op = Math.cos(a)*ux + Math.sin(a)*uy; if(op < 0.1) continue;
        const n = Math.min(op, 0.7)*2 + (A.livre(x, y, R.x, R.y) ? 0 : 0.6) - Math.abs(anda-quer)/220; if(n > nota){ nota = n; m = {x, y}; }
      }
      const antes = dois.map(d=>[d.x, d.y]);
      if(!m || !porGrupo(dois, m.x, m.y, (x,y)=>U.dist(x,y,R.x,R.y) < 150)){ dois.forEach((d,i)=>{ d.x = antes[i][0]; d.y = antes[i][1]; }); return junto(_t('Aqui não dá pra cercar: vai todo mundo junto')); }
      for(const d of dois){ d.turma = 1; d.tocaia = true; }
      B.fase = 'espera'; B.sinal = 'auto'; B.lugar = {x:R.x, y:R.y};
    } else if(forma === 'tocaia'){
      const pts = caminhoNo(cR, N.x, N.y), q = pts[Math.min(pts.length-1, Math.round(pts.length*0.46))];
      const e = pontoEscondido(q, pts, pts.slice(Math.round(pts.length*0.5)), 70, 190, cR), antes = dois.map(d=>[d.x, d.y]);
      if(!e || !porGrupo(dois, e.x, e.y)){ dois.forEach((d,i)=>{ d.x = antes[i][0]; d.y = antes[i][1]; }); return junto(_t('Aqui não tem onde esconder: vai todo mundo junto')); }
      for(const d of dois){ d.turma = 1; d.tocaia = true; }
      B.fase = 'espera'; B.lugar = {x:e.x, y:e.y};
    } else {
      /* eles andam sem saber: pra onde a gente estava, ou pro destino deles na briga do caminho */
      const ent = D.id === 'caminhada@3d' ? (D.entradas||[]).find(x=>x.lado === dele) : null;
      const alvo = ent && hyp(ent.x-R.x, ent.y-R.y) > 330 ? A.criarCampo(ent.x, ent.y, A.celulasDeGrades(J.grades)) : cN;
      const pts = caminhoNo(alvo, R.x, R.y); if(pts.length < 14) return junto(_t('Aqui não tem onde esconder: vai todo mundo junto'));
      /* (o melhor lugar do caminho inteiro: a primeira esquina que esconde; na rua reta, a da nossa ponta) */
      const rab = forma === 'rabeira', antes = nos.map(d=>[d.x, d.y]), cand = [];
      const perto = (x,y)=>pts.some(p=>U.dist2(p.x,p.y,x,y) < (rab ? 78*78 : 58*58)) || U.dist(x,y,R.x,R.y) < 190;
      for(const f of rab ? [0.42, 0.5, 0.6] : [0.42, 0.55, 0.68, 0.8, 0.9]){
        const iq = Math.min(pts.length-4, Math.max(13, Math.round(pts.length*f))), q = pts[iq];
        const e = pontoEscondido(q, pts, pts.slice(Math.max(0, iq-32), Math.max(3, iq-5)), rab ? 100 : 76, rab ? 230 : 190, alvo);
        /* (vale o bonde inteiro escondido, não só o meio dele: atrás de um carro só não serve) */
        if(e && e.visto < 0.6 && porGrupo(fila, e.x, e.y, perto)){
          const de = pts.slice(Math.max(0, iq-30), Math.max(4, iq-6)).filter((_,k)=>k%3 === 0); let ve = 0;
          for(const d of fila) for(const p of de) if(A.livre(p.x, p.y, d.x, d.y)) ve++;
          cand.push({q, iq, lug:fila.map(d=>[d.x, d.y]), ve:ve/(fila.length*(de.length||1)), f});
        }
      }
      cand.sort((a,b)=>(a.ve + a.f*0.15) - (b.ve + b.f*0.15));
      const cq = cand[0] && cand[0].ve < 0.34 ? cand[0] : null;
      if(!cq){ nos.forEach((d,i)=>{ d.x = antes[i][0]; d.y = antes[i][1]; }); return junto(_t('Aqui não tem onde esconder: vai todo mundo junto')); }
      fila.forEach((d,i)=>{ d.x = cq.lug[i][0]; d.y = cq.lug[i][1]; });
      const q = cq.q;
      /* longe demais ninguém fica esperando: eles já começam a uns 8 segundos dali */
      if(cq.iq > 32) porGrupo(eles, pts[cq.iq-32].x, pts[cq.iq-32].y);
      for(const d of nos) d.tocaia = true;
      B.fase = 'espera'; B.lugar = {x:q.x, y:q.y}; B.falta = distNo(alvo, q.x, q.y);
      /* eles vêm em coluna, cada um na sua raia */
      const R2 = meioDe(eles), c = alvo.passo(R2.x, R2.y);
      for(const d of eles) d._lat = U.limitar((d.x-R2.x)*-c.dy + (d.y-R2.y)*c.dx, -44, 44);
      J.passa = {lado:dele, campo:alvo, vel:0.95};
      /* alguém pode avisar: o olheiro pago no dia corta o risco */
      const E = TO.estado && TO.estado.E, pago = !!(E && E.campana && E.data && E.campana.pagoAbs === E.data.absoluto);
      if(U.rng() < (pago ? 0.06 : 0.2)) B.avisaEm = 150 + U.rng()*70;
    }
    for(const d of nos) if(d.tocaia) d.rumo = Math.atan2(R.x-d.x, R.y-d.y);
    if(l && l.tocaia) l.viraPara = null;
    return true;
  }
  /* o sinal: quem estava escondido pula, e quem estava perto leva o susto. `visto`: eles viram antes, sem susto */
  function soltarBote(J, visto){
    const B = J.bote; if(!B || B.fase !== 'espera' || J.fase !== 'ativo') return false;
    const nosso = ladoDoJogador(J), eles = J.discos.filter(d=>d.lado !== nosso && d.vivo), sai = J.discos.filter(d=>d.tocaia);
    B.fase = 'solto'; B.em = J.t; B.visto = !!visto;
    for(const d of sai){ d.tocaia = false; d.hostil = 4; if(!visto){ d.furia = J.t + 4; d.arranca = J.t + 3; } d.respirou = false; }
    if(B.forma === 'tocaia' || B.forma === 'pontas') B.duas = sai.length > 2;
    const vai = J.passa; J.passa = null;
    /* (vendo gente dos dois lados, eles param e se fecham: as metades chegam juntas) */
    if(B.forma === 'pontas' && !J._contatoEm) J.espera = OUTRO_LADO[nosso];
    if(!visto){
      const dur = SUSTO[B.forma]; let alvo = eles;
      if(B.forma === 'rabeira' && vai){
        /* os da frente seguem andando mais um pouco, sem ver */
        const f = eles.slice().sort((a,b)=>distNo(vai.campo,a.x,a.y) - distNo(vai.campo,b.x,b.y));
        const frente = f.filter(d=>distNo(vai.campo,d.x,d.y) < B.falta + 2).slice(0, Math.floor(f.length*0.6));
        for(const d of frente) d._segue = J.t + U.entre(2, 3.2);
        J.passa = frente.length ? vai : null; alvo = f.filter(d=>!frente.includes(d));
      }
      for(const d of alvo) if(sai.some(o=>U.dist2(o.x,o.y,d.x,d.y) < 330*330)){ d.surpreso = J.t + dur + 2.2; d.susto = dur*U.entre(0.8, 1.15); }
    }
    if(comandosAtivos(J) && J.comando === 'segura') darComando(J, 'pracima');
    aviso(J, visto ? _t('ELES VIRAM A GENTE!') : B.forma === 'pontas' ? _t('A OUTRA METADE TÁ VINDO!') : _t('AGORA!'), visto ? '#d9705f' : '#f0d68a');
    logar(J, visto ? _t('Eles viram o bonde antes da hora.') : _t('O bonde escondido saiu pra cima.'), visto ? 'a' : 'r');
    return true;
  }
  /* de olho no bote: a hora do sinal sozinho, quem viu, a bomba da abertura e as duas metades que se juntaram */
  function cuidarDoBote(J){
    const B = J.bote; if(!B || B.forma === 'junto') return;
    const nosso = ladoDoJogador(J);
    if(J.passa && B.fase === 'solto' && !J.discos.some(d=>d._segue > J.t && d.vivo)) J.passa = null;
    if(B.fase === 'espera'){
      if(emFuga(J) || J.debandou[nosso]){ for(const d of J.discos) d.tocaia = false; J.passa = null; B.fase = 'solto'; return; }
      if(J.t < (B.olha||0)) return; B.olha = J.t + 0.1;
      const esc = J.discos.filter(d=>d.tocaia && d.vivo), eles = J.discos.filter(d=>d.lado !== nosso && d.vivo && !d.fugindo);
      if(!esc.length || !eles.length){ soltarBote(J, true); return; }
      if(B.forma === 'pontas'){
        /* as duas metades chegam juntas: a de trás vem correndo, e sai quando o tempo dela (pelo caminho) é o da frente */
        const c = meioDe(eles), F = A.campoDoPonto('cerco:'+Math.round(c.x/64)+':'+Math.round(c.y/64), c.x, c.y, J.grades, J.versaoGrades);
        const perto = l => { let q = 1e9; for(const a of l) q = Math.min(q, distNo(F, a.x, a.y)); return q; };
        const a = perto(J.discos.filter(d=>d.lado === nosso && !d.tocaia && d.vivo)), b = perto(esc);
        if(J._contatoEm || b < 110 || (b-90)/(P.velocidade*1.1) >= (a-ESPERA_ATE)/P.velocidade - 1){ soltarBote(J); for(const o of esc) o.arranca = J.t + 14; }
        return;
      }
      if(B.forma === 'tocaia'){
        const luta = J._contatoEm ? (B.brigou = B.brigou || J.t) : 0, fora = J.discos.filter(d=>d.lado === nosso && !d.tocaia), pe = fora.filter(d=>d.vivo).length;
        if(luta && (J.t - luta > (B.sinal === 'auto' ? 3 : 30) || pe < fora.length*0.5)) soltarBote(J);
        else if(eles.some(d=>esc.some(o=>U.dist2(o.x,o.y,d.x,d.y) < 28*28 && A.livre(o.x,o.y,d.x,d.y)))) soltarBote(J);
        return;
      }
      let md = 1e9; for(const d of eles) for(const o of esc){ const q = U.dist2(o.x,o.y,d.x,d.y); if(q < md && (q > 40000 || A.livre(o.x,o.y,d.x,d.y))) md = q; }
      md = Math.sqrt(md);
      const passou = eles.filter(d=>distNo(J.passa.campo,d.x,d.y) < B.falta).length/eles.length;
      if(B.avisaEm && md < B.avisaEm){ soltarBote(J, true); return; }
      if(B.sinal === 'auto' && (B.forma === 'esquina' ? md < 92 || passou >= 0.4 : passou >= 0.5)){ soltarBote(J); return; }
      if(md < VIU_DE[B.forma]) soltarBote(J, true);
      else if(passou > 0.97) soltarBote(J, B.forma === 'esquina');
      return;
    }
    if(B.fase === 'mira'){
      const l = J.discos.find(d=>d.lider && d.vivo); if(!l || !(J.bombas > 0) || J._contatoEm){ B.fase = 'solto'; if(J.comando === 'segura') J.comando = 'pracima'; J.postura = 'massacrar'; return; }
      const eles = J.discos.filter(d=>d.lado !== nosso && d.vivo); let m = null, q = 0, md = 1e9;
      for(const a of eles){ const e = U.dist(a.x,a.y,l.x,l.y); md = Math.min(md, e); if(e > P.alcanceBomba || e < RAIO_BOMBA + 12 || !A.livre(l.x,l.y,a.x,a.y)) continue;
        let n = 0; for(const o of eles) if(U.dist2(o.x,o.y,a.x,a.y) < 70*70) n++; if(n > q){ q = n; m = a; } }
      /* (eles vêm: a gente espera; eles esperam: a gente chega até o alcance) */
      J.comando = J.espera && md > P.alcanceBomba*0.9 ? 'pracima' : 'segura';
      if(m && (q >= Math.min(5, eles.length*0.3) || md < 130)){
        /* (uma só: a segunda ficava sempre sem resposta. As outras o jogador joga no botão) */
        const n0 = J.projeteis.length; J.cdBombaAte = 0; arremessar(J, 'bomba', {x:m.x, y:m.y});
        if(J.projeteis.length > n0) J.projeteis[J.projeteis.length-1].pavio = ABRE.pavio;
        J.alerta = Math.min(100, J.alerta + 10); B.fase = 'voa'; B.em = J.t; logar(J, _t('Bomba nossa.'), 'r');
      }
      return;
    }
    if(B.fase === 'voa' && !B.voltou && J.t - B.em > ABRE.volta){ B.voltou = true; bombaDeVolta(J, nosso); }
    if(B.fase === 'voa' && J.t - B.em > 1.7){ B.fase = 'solto'; if(J.comando === 'segura') darComando(J, 'pracima'); }
    if(B.duas && J.t >= (B.olha||0)){
      B.olha = J.t + (B.pegou || B.forma !== 'pontas' ? 0.5 : 0.15);
      const v = t => J.discos.filter(d=>d.lado === nosso && d.vivo && !d.fugindo && (d.turma||0) === t), a = v(0), b = v(1);
      const p = meioDe(a), q = meioDe(b);
      /* (nas duas pontas, quem é pego pelas costas leva o susto quando a outra metade encosta) */
      if(B.forma === 'pontas' && !B.pegou){
        const eles = J.discos.filter(d=>d.lado !== nosso && d.vivo && !d.fugindo);
        if(eles.some(d=>b.some(o=>U.dist2(o.x,o.y,d.x,d.y) < 90*90))){
          /* (o susto pega o bonde quase inteiro, não só quem estava encostado: as duas pontas ganhavam menos que ir junto — 23/12/2026) */
          B.pegou = true; for(const o of b){ o.furia = J.t + 8; o.arranca = J.t + 1.5; }
          for(const d of eles) if(b.some(o=>U.dist2(o.x,o.y,d.x,d.y) < 300*300)){ d.surpreso = J.t + 3.5; d.susto = SUSTO.pontas*U.entre(0.8, 1.15); }
        }
      }
      if(a.length < 3 || b.length < 3 || (J._contatoEm && U.dist(p.x,p.y,q.x,q.y) < 95) || J.aparta){ B.duas = false; for(const d of J.discos) d.turma = 0; if(J.onda) J.onda.G = null; }
    }
  }
  /* BOMBA PUXA BOMBA, na abertura também: quem recebeu a nossa joga uma de volta no bolo do bonde. Sem resposta, abrir com
     bomba tirava um quinto da vida deles de graça e ganhava 85% das brigas iguais (dono, 23/12/2026: "Equilibrar as duas") */
  function bombaDeVolta(J, nosso){
    if(J.semArmas || !(J.bombasRival > 0)) return false;
    const nos = J.discos.filter(d=>d.vivo && d.lado === nosso && !d.fugindo); let m = null, q = null, n = 0;
    for(const b of J.discos){
      if(!b.vivo || b.lado === nosso || b.fugindo || b.atordoado > 0) continue;
      for(const a of nos){
        const e = U.dist(a.x,a.y,b.x,b.y); if(e > P.alcanceBomba || e < RAIO_BOMBA || !A.livre(b.x,b.y,a.x,a.y)) continue;
        let k = 0; for(const o of nos) if(U.dist2(o.x,o.y,a.x,a.y) < 70*70) k++; if(k > n){ n = k; m = a; q = b; }
      }
    }
    if(!q) return false;
    const x = m.x + U.entre(-34, 34), y = m.y + U.entre(-34, 34), p = new Projetil(q.x, q.y, x, y, 'bomba', q.lado); p.pavio = ABRE.pavio;
    J.bombasRival--; J.armas[q.lado].bomba++; J.projeteis.push(p); J.cdBraco[q.lado] = J.t + P.cdBomba*1.5;
    q.cdBracoAte = J.t + P.cdBomba*2.2; q.hostil = 4; q.arremesso = {t:0.55, tipo:'bomba'}; q.viraPara = rumoPara(q, {x, y});
    J.alerta = Math.min(100, J.alerta + 10); aviso(J, _t('ELES JOGARAM BOMBA DE VOLTA!'), '#d9705f'); logar(J, _t('Bomba deles.'), 'a');
    return true;
  }
  /* as duas metades em cima: o lado de lá não tem pra onde recuar */
  const cercados = (J, lado) => !!(J.bote && J.bote.duas && J.onda && J.onda.G && lado !== ladoDoJogador(J));
  /* o rival que anda sem saber de nada */
  const distraido = (J, d) => !!(J.passa && d.lado === J.passa.lado && (J.bote.fase === 'espera' || d._segue > J.t) && !(d.apanhou > 0) && !d.fugindo);
  function passear(J, d, dt){
    const F = J.passa.campo; let c = F.passo(d.x, d.y); const o = d._lat || 0;
    if(!c.semRota && Math.abs(o) > 4){ const x = d.x + c.dy*o, y = d.y - c.dx*o; if(A.livrePara(x, y, 1)){ const k = F.passo(x, y); if(!k.semRota && (k.dx||k.dy)) c = k; } }
    const perto = hyp(F.alvo.x-d.x, F.alvo.y-d.y) < 50, v = c.semRota || perto ? 0 : P.velocidade*J.passa.vel;
    d.vx += (c.dx*v - d.vx)*Math.min(1, dt*5); d.vy += (c.dy*v - d.vy)*Math.min(1, dt*5);
    A.mover(d, d.vx*dt, d.vy*dt); A.barrarGrades(d, J.grades);
    if(v) girarRumo(d, Math.atan2(d.vx, d.vy), dt, GIRO_ANDANDO);
    d._ramo = 'passeia'; d._alvo = null; d.hostil = 0;
  }

  /* =======================================================
     A DESCIDA DO ÔNIBUS (dono, 23/12/2026: "os membros descendo de duas saídas do ônibus e os rivais jogando
     pedra logo inicialmente, como um ataque a ônibus normalmente ocorre")
     A cena diz as portas (`D.saidasOnibus`, duas por ônibus). Quem ainda está dentro fica em `J.aBordo`, fora
     da cena, e sai um por porta; quem desce firma em bloco na frente da porta. Eles tacam pedra de longe, no
     ônibus e em quem desce, e só avançam quando a maioria já desceu.
     ======================================================= */
  /* (`sangue`: os segundos de sangue quente de quem desceu. Neles a pancada entra 25% mais fraca, ou o que a cena mandar em `D.sangue`: no posto, metade) */
  const DESCE = {dura:7, passo:0.62, pedra:[2, 3.4], dano:15, maximo:42, sangue:15, alcance:310};
  function prepararDescida(J){
    const portas = D.saidasOnibus; if(!portas || !portas.length || J.paz || J.assistir || J.reuniao) return;
    const lado = ladoDoJogador(J), nos = J.discos.filter(d=>d.lado === lado); if(lado !== 'visitante' || !nos.length) return;
    nos.sort((a,b)=>(b.lider?1:0)-(a.lider?1:0) || (b.forca+b.defesa)-(a.forca+a.defesa));
    const S = J.descida = {em:0, prox:portas.map((_,i)=>i*0.2), fila:0, passo:Math.min(DESCE.passo, DESCE.dura/Math.max(1, nos.length/portas.length)), total:nos.length, pedras:0, livre:false, cd:new Map()};
    J.aBordo = nos; J.discos = J.discos.filter(d=>d.lado !== lado);
    /* onde o bonde firma: perto da porta mais próxima deles, com a largura que a tropa pede */
    const R = meioDe(J.discos.filter(d=>d.lado !== lado)), pt = portas.slice().sort((a,b)=>U.dist2(a.x,a.y,R.x,R.y) - U.dist2(b.x,b.y,R.x,R.y));
    S.larg = U.limitar(Math.round(Math.sqrt(nos.length*1.6)), 5, 11);
    const m = pt[1] || pt[0]; S.x = pt[0].x*0.75 + m.x*0.25; S.y = pt[0].y*0.75 + m.y*0.25 + pt[0].dy*(20 + S.larg*11.5);
    /* (a cena pode dizer o lugar: no posto, o pátio aberto na frente do ônibus, e não o corredor das bombas) */
    if(D.firmaEm){ S.x = D.firmaEm.x; S.y = D.firmaEm.y; }
    { const q = U.dist(R.x,R.y,S.x,S.y)||1; S.ex = (R.x-S.x)/q; S.ey = (R.y-S.y)/q; }
    for(let i=0; i<portas.length && J.aBordo.length; i++) descerUm(J, i);
    const c = meioDe(J.discos.filter(d=>d.lado === lado)); for(const d of J.discos) if(d.lado !== lado) d.rumo = Math.atan2(c.x-d.x, c.y-d.y);
    aviso(J, _t('PEDRA NO ÔNIBUS! O bonde tá descendo'), '#d9705f'); S.avisou = false;
  }
  function descerUm(J, i){
    const S = J.descida, p = D.saidasOnibus[i], d = J.aBordo.shift(), k = S.fila++; if(!d) return;
    const q = A.pontoLivreMaisProximo(p.x + (U.rng()-0.5)*8, p.y, 7), larg = S.larg, c0 = k%larg, col = (c0%2 ? 1 : -1)*Math.ceil(c0/2), fil = Math.floor(k/larg);
    d.x = q.x; d.y = q.y; d.vx = p.dx*50; d.vy = p.dy*50; d.rumo = Math.atan2(p.dx, p.dy);
    /* (um bloco só, na frente das portas, de cara pra eles: a primeira fila é a dos fortes) */
    d.firma = A.pontoLivreMaisProximo(S.x - S.ex*fil*23 - S.ey*col*23, S.y - S.ey*fil*23 + S.ex*col*23, 7);
    S.prox[i] = J.t + S.passo*U.entre(0.8, 1.2); J.discos.push(d);
  }
  function cuidarDaDescida(J){
    const S = J.descida; if(!S || S.acabou) return;
    const lado = ladoDoJogador(J), foge = emFuga(J) || J.debandou[lado];
    D.saidasOnibus.forEach((_,i)=>{ if(J.aBordo.length && (foge || J.t >= S.prox[i])) descerUm(J, i); });
    if(foge) while(J.aBordo.length) descerUm(J, J.aBordo.length % D.saidasOnibus.length);
    /* a ordem do jogador (tocar de novo no Pra cima, ou o Corre) solta quem já desceu */
    if(!S.livre && (foge || S.solta || J._contatoEm || (!J.aBordo.length && J.t > S.prox[0] + 0.4))){
      S.livre = true; for(const d of J.discos){ d.firma = null; if(d.lado === lado) d.furia = d.sangue = J.t + DESCE.sangue; }      // (apanharam de pedra: entram de sangue quente)
      if(!foge){ aviso(J, _t('ELES VÊM PRA CIMA!'), '#d9705f'); }
    }
    if(S.livre && !J.aBordo.length) S.acabou = true;
    if(S.livre || J.semArmas) return;
    /* a pedrada: por cima dos carros, parte no vidro e parte em quem desce */
    const nos = J.discos.filter(d=>d.lado === lado && d.vivo), portas = D.saidasOnibus;
    for(const b of J.discos){
      if(b.lado === lado || !b.vivo || S.pedras >= DESCE.maximo) continue;
      if(!S.cd.has(b)) S.cd.set(b, J.t + 0.3 + U.rng()*2); if(J.t < S.cd.get(b)) continue;
      S.cd.set(b, J.t + U.entre(DESCE.pedra[0], DESCE.pedra[1]));
      const gente = nos.length && U.rng() < 0.45, o = gente ? nos[Math.floor(U.rng()*nos.length)] : portas[Math.floor(U.rng()*portas.length)];
      const x = o.x + U.entre(gente ? -26 : -90, gente ? 26 : 90), y = o.y + (gente ? U.entre(-26, 26) : -o.dy*26);
      if(U.dist(b.x,b.y,x,y) > 580) continue;
      const p = new Projetil(b.x, b.y, x, y, 'pedra', b.lado); p.alto = true; p.vidro = !gente; J.projeteis.push(p); S.pedras++; J.armas[b.lado].pedra++;
      b.arremesso = {t:0.55, tipo:'pedra'}; b.viraPara = rumoPara(b, {x, y}); b.hostil = 4;
    }
  }

  function comecoDaBriga(J){
    if(!emBloco(J) || (D.gatilho && !D.gatilho.perto)){ if(J.bote && J.bote.forma !== 'junto') J.acordou = true; return; }
    const nosso = ladoDoJogador(J), dele = OUTRO_LADO[nosso];
    const deles = J.discos.filter(d=>d.lado===dele && d.vivo), nossos = J.discos.filter(d=>d.lado===nosso && d.vivo);
    if(!deles.length || !nossos.length) return;
    const alvo = (nossos.find(d=>d.lider) || nossos[0]).spawn;
    for(const id of new Set(deles.map(d=>d.spawn)))
      J.bondes[id] = Object.assign(J.bondes[id] || {id}, {humor:'atacar', agirEm:0, alvo});
    for(const d of deles) d.guarda = false;
    J.acordou = true;
    /* (no bote de esquina ou de rabeira eles nem sabem: vêm andando) */
    if(J.passa) return;
    const vem = J.nosAtacamos === false || deles.length >= nossos.filter(d=>!d.tocaia).length*PARECIDO;
    if(!vem) J.espera = dele;
    logar(J, vem ? _t('Eles vieram pra cima.') : _t('Eles estão em menor número e esperam em bloco.'), 'a');
    /* os fortes na frente: os mesmos lugares, trocados entre eles */
    const cx = nossos.reduce((a,d)=>a+d.x,0)/nossos.length, cy = nossos.reduce((a,d)=>a+d.y,0)/nossos.length;
    const lugar = deles.map(d=>({x:d.x, y:d.y, q:U.dist2(d.x,d.y,cx,cy)})).sort((a,b)=>a.q-b.q);
    const fila = deles.slice().sort((a,b)=>(a.linha==='frente'?0:1)-(b.linha==='frente'?0:1) || (b.forca+b.defesa)-(a.forca+a.defesa));
    if(new Set(deles.map(d=>d.spawn)).size === 1)
      fila.forEach((d,i)=>{ d.x = lugar[i].x; d.y = lugar[i].y; });
  }
  function conferirEspera(J){
    if(!J.espera) return;
    const eles = J.discos.filter(d=>d.lado===J.espera && d.vivo), nos = J.discos.filter(d=>d.lado!==J.espera && d.vivo);
    if(J._contatoEm || J.caidos[J.espera] || J.debandou[J.espera] || J.debandou[OUTRO_LADO[J.espera]] || eles.some(d=>d.apanhou>0) ||
       eles.some(d=>nos.some(o=>U.dist2(o.x,o.y,d.x,d.y) < ESPERA_ATE*ESPERA_ATE))) J.espera = null;
    else if(J.t > ESPERA_DURA && J.comando !== 'pracima'){
      J.espera = null;
      for(const d of eles) d.hostil = Math.max(d.hostil || 0, 2);
      aviso(J, _t('ELES VIERAM PRA CIMA!'), '#d9705f'); logar(J, _t('Eles cansaram de esperar e vieram pra cima.'), 'a');
    }
  }
  /* a foto da linha de cada lado, quatro vezes por segundo: o meio da frente,
     quantos estão de pé e a força somada, e o eixo da briga (de nós pra eles) */
  function medirLinhas(J){
    const O = J.onda, L = {}, G = J.bote && J.bote.duas ? {x:0, y:0, n:0} : null;
    for(const lado of ['mandante','visitante']) L[lado] = {x:0, y:0, n:0, pe:0, forca:0};
    for(const d of J.discos){
      if(!d.vivo || d.fugindo || d.sumiu || d.preso || d.tocaia || !naOnda(J,d)) continue;
      const l = L[d.lado]; l.pe++; l.forca += (d.forca + d.defesa)*(0.4 + 0.6*d.hp/(d.hpMax||1));
      if(d.linha!=='frente' || d.derrubado>0 || d.comFaixa) continue;
      if(G && d.turma){ G.x += d.x; G.y += d.y; G.n++; continue; }
      l.x += d.x; l.y += d.y; l.n++;
    }
    for(const lado in L){ const l = L[lado], a = O.L && O.L[lado];
      if(!l.n){ if(a){ l.x = a.x; l.y = a.y; } continue; }
      l.x /= l.n; l.y /= l.n;
      if(a && U.dist(a.x,a.y,l.x,l.y) < 90){ l.x = a.x + (l.x-a.x)*0.45; l.y = a.y + (l.y-a.y)*0.45; }
    }
    O.L = L; O.G = null;
    if(G && G.n){ const r = L[OUTRO_LADO[ladoDoJogador(J)]]; G.x /= G.n; G.y /= G.n; G.pe = G.n*2; const q = hyp(r.x-G.x, r.y-G.y)||1; G.ex = (r.x-G.x)/q; G.ey = (r.y-G.y)/q; G.dist = q; O.G = G; }
    const dx = L.visitante.x - L.mandante.x, dy = L.visitante.y - L.mandante.y, q = hyp(dx,dy);
    O.dist = q;
    /* de longe o eixo é o dos dois bondes; no bolo, com as linhas misturadas, vale o que vinha valendo */
    if(q > 14){
      /* (no bolo o rumo entre os dois meios não diz nada: gira bem devagar) */
      const k = O.ex==null || !J._contatoEm ? 1 : q < 110 ? 0.03 : Math.min(0.4, q/400);
      let ex = (O.ex||0)*(1-k) + dx/q*k, ey = (O.ey||0)*(1-k) + dy/q*k; const m = hyp(ex,ey)||1;
      O.ex = ex/m; O.ey = ey/m;
      if(!J._contatoEm || O.e0 == null) O.e0 = {x:O.ex, y:O.ey};      // o rumo da chegada: quem veio de onde
    }
    /* e nunca de través: numa rua, os dois recuam cada um pra uma ponta, não pra uma calçada (22/12/2026) */
    if(O.ex != null && J._contatoEm && J.t >= (O.eixoEm||0)){
      O.eixoEm = J.t + 1;
      const e = eixoComEspaco((L.mandante.x + L.visitante.x)/2, (L.mandante.y + L.visitante.y)/2, O.ex, O.ey, O.e0);
      O.ex = e.x; O.ey = e.y;
    }
  }
  /* o rumo da briga puxado pra onde os dois lados têm chão pra recuar: dezesseis rumos, o mais parecido com o que
     vinha (`ex`,`ey`, de nós pra eles) entre os que têm espaço. De través, quem fica de que lado sai da chegada */
  function eixoComEspaco(x, y, ex, ey, e0){
    const r = A.raioMalha(8), ALEM = 312;
    if(!A.livrePara(x, y, r)){ const q = A.pontoLivreMaisProximo(x, y, 8); x = q.x; y = q.y; }
    const vai = (dx, dy) => { let t = 0; while(t < ALEM && A.livrePara(x + dx*(t+26), y + dy*(t+26), r)) t += 26; return t; };
    let melhor = {x:ex, y:ey}, nota = Math.min(vai(ex, ey), vai(-ex, -ey))/ALEM + 0.55;
    for(let i = 0; i < 8; i++){
      const a = i*Math.PI/8, dx = Math.cos(a), dy = Math.sin(a), n = Math.min(vai(dx, dy), vai(-dx, -dy))/ALEM + 0.5*Math.abs(dx*ex + dy*ey);
      if(n > nota){ nota = n; melhor = {x:dx, y:dy}; }
    }
    let s = melhor.x*ex + melhor.y*ey; if(Math.abs(s) < 0.5 && e0) s = melhor.x*e0.x + melhor.y*e0.y;
    return s < 0 ? {x:-melhor.x, y:-melhor.y} : melhor;
  }
  function passoDaOnda(J){
    J._larga = cenaLarga(J);
    J._viva = emBloco(J) || (J._larga && !!J._foco && J.t - J._foco.em < FOCO.dura);
    /* (a onda é dos dois bondes inteiros: com a PM no meio ou com um lado correndo, fica só a luta de cada um) */
    if(!J._viva || J.aparta || J.debandou.mandante || J.debandou.visitante){ if(J.onda){ J.onda.fase = 'longe'; J.onda.cede = null; J.onda.L = null; } return; }
    const O = J.onda || (J.onda = {fase:'longe', ate:0, cede:null, L:null, sentiu:{}, n:0});
    /* (`!O.L`: a onda que apagou e voltou dentro do mesmo quarto de segundo ficava sem a foto das linhas, e a cena quebrava — 23/12/2026) */
    if(!O.L || J.t >= (O.mede||0)){ O.mede = J.t + 0.25; medirLinhas(J); }
    const L = O.L, poucos = L.mandante.pe < 4 || L.visitante.pe < 4;
    const contato = J._larga ? J._foco.em : J._contatoEm || 0, tocou = contato && J.t - contato < 0.6;
    if(O.fase === 'longe'){ if(tocou){ O.fase = 'choque'; O.ate = J.t + U.entre(ONDA.choque[0], ONDA.choque[1]); } return; }
    if(O.fase === 'choque'){
      if(J.t < O.ate) return;
      if(poucos || !tocou){ O.ate = J.t + 1.5; if(!tocou){ O.fase = 'longe'; } return; }
      const m = L.mandante.forca, v = L.visitante.forca;
      abrirOnda(J, U.rng() < U.limitar(0.5 + (v-m)/(v+m||1)*0.9, 0.2, 0.8) ? 'mandante' : 'visitante');
      return;
    }
    if(O.fase === 'abre' && J.t >= O.ate){
      /* juntou, volta: os dois partem de novo, em bloco */
      O.fase = 'volta'; O.cede = null; O.ate = J.t + ONDA.volta; O.n++;
    }
    if(O.fase === 'volta' && (J.t >= O.ate || contato > O.ate - ONDA.volta + 0.3)) O.fase = 'longe';
  }
  function abrirOnda(J, lado){
    const O = J.onda, L = O.L, outro = OUTRO_LADO[lado];
    /* (cercado nas duas pontas não recua: a briga segue no bolo) */
    if(cercados(J, lado)){ O.fase = 'choque'; O.cede = null; O.ate = J.t + U.entre(3, 5); return; }
    O.fase = 'abre'; O.cede = lado; O.ate = J.t + U.entre(ONDA.abre[0], ONDA.abre[1]);
    /* quem ficou por cima: aperta atrás, ou firma no lugar e provoca (em SEGURA, o nosso firma) */
    O.aperta = !(outro === ladoDoJogador(J) && J.comando === 'segura') && U.rng() < U.limitar(0.35 + (L[outro].forca/(L[lado].forca||1) - 1)*0.8, 0.15, 0.75);
    logar(J, lado === ladoDoJogador(J) ? _t('O nosso bonde recuou junto e se reposiciona.') : _t('Eles recuaram em bloco.'), 'a');
  }
  /* CAIU UM FORTE, O BONDE SENTE (dono, 22/12/2026): tenta revidar logo; se
     não consegue, recua pra se reposicionar. Quem está mais fraco revida menos */
  function sentirQueda(J, d){
    const O = J.onda;
    if(!J._viva || !O || !O.L || J.aparta || d.linha!=='frente' || !naOnda(J,d) || O.fase==='abre' || J.t < (O.sentiu[d.lado]||0)) return;
    const L = O.L, l = L[d.lado], o = L[OUTRO_LADO[d.lado]];
    let soma = 0, n = 0; for(const x of J.discos) if(x.lado===d.lado){ soma += x.forca + x.defesa; n++; }
    if(!d.lider && d.forca + d.defesa < soma/n*1.05) return;
    if(l.pe < 4 || o.pe < 4) return;
    O.sentiu[d.lado] = J.t + ONDA.sente;
    const meu = d.lado === ladoDoJogador(J);
    if(cercados(J, d.lado) || U.rng() < U.limitar(0.5 + (l.forca/(o.forca||1) - 1)*0.5, 0.25, 0.75)){
      for(const x of J.discos) if(x.lado===d.lado && x.vivo && !x.fugindo && naOnda(J,x)){ x.hesita = 0; if(x.linha==='frente') x.furia = Math.max(x.furia||0, J.t + 3); x.hostil = Math.max(x.hostil, 3); x._luta = null; }
      O.fase = 'choque'; O.cede = null; O.ate = J.t + U.entre(3.5, 6);
      aviso(J, meu ? _t('Caiu um forte nosso: o bonde foi pra cima!') : _t('Caiu um forte deles: eles vieram pra cima!'), meu ? '#f0d68a' : '#d9705f');
    } else {
      abrirOnda(J, d.lado);
      aviso(J, meu ? _t('Caiu um forte nosso: o bonde recua') : _t('Caiu um forte deles: eles recuam'), meu ? '#d9705f' : '#7fc2a0');
    }
  }
  /* o passo do BONDE neste instante: {dx, dy, vel} em bloco, ou nada (cada um na sua luta) */
  function passoDoBloco(J, d){
    const O = J.onda;
    if(!J._viva || !O || !O.L || O.ex==null || O.fase!=='abre' || !naOnda(J,d)) return null;
    if(d.turma && O.G){ if(d.lado !== O.cede) return d.linha==='retaguarda' ? null : {dx:0, dy:0, vel:0}; return O.G.dist >= ONDA.vao ? {dx:0, dy:0, vel:0} : {dx:-O.G.ex, dy:-O.G.ey, vel:0.92}; }
    const sg = d.lado==='mandante' ? -1 : 1;                 // pra trás, longe do outro lado
    if(d.lado === O.cede){
      /* aberto o vão, firma de frente; colado, recua — todo mundo no mesmo passo */
      if(O.dist >= ONDA.vao + (O.aperta ? 30 : 0)) return {dx:0, dy:0, vel:0};
      return {dx:sg*O.ex, dy:sg*O.ey, vel:0.92};
    }
    if(d.linha==='retaguarda') return null;
    /* quem firma não corre atrás; quem aperta segue em bloco, um passo atrás */
    if(!O.aperta || O.dist < 52) return {dx:0, dy:0, vel:0};
    return {dx:-sg*O.ex, dy:-sg*O.ey, vel:0.62};
  }
  /* O LUGAR DA RETAGUARDA NO BLOCO: atrás da própria linha de frente, sempre
     o mesmo — quem dita o ritmo é a frente, e o fundo anda com ela. (Antes cada
     um sorteava um lugar novo a cada 3 a 8 s: era o vai e volta sem motivo.) */
  function lugarNoBloco(J, d, visto){
    const O = J.onda, G = d.turma && O && O.G, l = G || (O && O.L && O.L[d.lado]);
    if(!J._viva || !l || !l.n || O.ex==null || !naOnda(J,d)) return null;
    if(visto && U.dist2(d.x,d.y,visto.x,visto.y) < 48*48) return {x:d.x, y:d.y};
    if(d._bloco===undefined){
      const h = Math.imul((d._ord||0)+7, 2654435761)>>>0;
      d._bloco = {atras: d.arremessador ? 58 + h%24 : 32 + h%58, lado: ((h>>>8)%1000)/500 - 1};
    }
    const sg = G || d.lado==='mandante' ? -1 : 1, larg = Math.max(34, Math.min(120, 11*Math.sqrt(l.pe)*1.6)), ex = G ? G.ex : O.ex, ey = G ? G.ey : O.ey;
    let x = l.x + sg*ex*d._bloco.atras - ey*d._bloco.lado*larg, y = l.y + sg*ey*d._bloco.atras + ex*d._bloco.lado*larg;
    if(!A.livrePara(x,y,A.raioMalha(d.r))){ const q = A.pontoLivreMaisProximo(x,y,d.r); x = q.x; y = q.y; }
    return {x, y};
  }
  /* A LUTA DE CADA UM: {x, y, vel} do passo de agora. `entra` vai em cima e bate
     (`iaLuta` só solta a mão nesta fase), `sai` dá um passo atrás de guarda alta,
     `mede` anda de lado em volta do rival. No máximo dois entram no mesmo */
  function passoDaLuta(J, d, o, q){
    let l = d._luta;
    const brio = d.hesita > J.t ? 0.05 : (d.furia > J.t || d.chamado > J.t) ? 1 : U.limitar(((d.forca||8) + (d.moral||12))/36, 0.2, 0.9);
    const vida = d.hp/(d.hpMax||1);
    const nova = (f, ate) => { l = d._luta = {f, ate:J.t+ate, alvo:o, sg:U.rng()<0.5?-1:1, g0:d.golpesDados, n:1 + Math.floor(U.rng()*(1.4 + brio*2.6))}; };
    if(!l || J.t - (l.visto||J.t) > 0.5) nova(U.rng() < 0.45 + brio*0.4 ? 'entra' : 'mede', U.entre(0.2, 0.6) + 1);
    l.visto = J.t;
    if(l.alvo !== o){ l.alvo = o; }
    const chao = o.derrubado>0 || !!o.seguradoPor;
    if(l.f==='entra'){
      if(d.golpesDados - l.g0 >= l.n && !d.ataque && !chao) nova('sai', U.entre(0.28, 0.55) + (vida<0.4 ? 0.25 : 0));
      else if(J.t > l.ate + 1.4 && !d.ataque) nova('mede', U.entre(0.3, 0.7));
    } else if(l.f==='sai'){
      if(J.t > l.ate) nova('mede', U.entre(0.25, 0.9)*(1.35 - brio*0.7)*(vida<0.4 ? 1.4 : 1));
    } else if(J.t > l.ate || chao || (o._luta && o._luta.f==='sai' && U.rng() < 0.05*brio)){
      if((o._emCima||0) < (o.lider && o.doJogador && comandosAtivos(J) ? 1 : LUTA.maximo + (chao ? 1 : 0))){   /* (no presidente, um por vez: é duelo) */ nova('entra', 0.4); o._emCima = (o._emCima||0) + 1; }
      else { l.ate = J.t + U.entre(0.25, 0.5); l.sg = -l.sg; }
    }
    const ux = (d.x-o.x)/q, uy = (d.y-o.y)/q, al = alcanceDe(d,o);
    if(l.f==='entra') return q > al*0.8 ? {x:o.x, y:o.y, vel:1.45} : {x:d.x, y:d.y, vel:0};
    if(l.f==='sai'){
      if(q > al+20) return {x:d.x, y:d.y, vel:0};
      return {x:d.x + ux*40 - uy*l.sg*14, y:d.y + uy*40 + ux*l.sg*14, vel:0.95};
    }
    /* de lado, na distância de guarda; companheiro no caminho, troca de lado */
    const e = (d._edx||0)*-uy + (d._edy||0)*ux;
    if(Math.abs(e) > 0.35) l.sg = e > 0 ? 1 : -1;
    const longe = al + 9, k = q > longe+6 ? -1 : q < longe-4 ? 0.8 : 0;
    return {x:d.x + (-uy*l.sg + ux*k)*40, y:d.y + (ux*l.sg + uy*k)*40, vel: k<0 ? 0.95 : 0.5};
  }

  function moverDiscos(J,dt){
    /* quantos estão entrando em cada um neste quadro (`passoDaLuta`) */
    if(J._viva){
      for(const d of J.discos) d._emCima = 0;
      for(const d of J.discos){ const l = d._luta; if(l && l.f==='entra' && d.vivo && l.alvo && J.t - (l.visto||0) < 0.3) l.alvo._emCima = (l.alvo._emCima||0) + 1; }
    }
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
    const meus  = J.discos.filter(d=>d.doJogador&&d.vivo&&!d.lider&&!d.turma);
    if(J.bote && J.bote.duas && J.t >= (J.bote.mira||0)){
      J.bote.mira = J.t + 0.6; const c = meioDe(J.discos.filter(d=>d.vivo && d.lado !== ladoDoJogador(J) && !d.fugindo)), q = A.pontoLivreMaisProximo(Math.round(c.x/48)*48, Math.round(c.y/48)*48, 8);
      J.onda = J.onda || {fase:'longe', ate:0, cede:null, L:null, sentiu:{}, n:0}; J.onda.alvoDaTurma = {x:Math.round(q.x), y:Math.round(q.y)};
    }
    let dirX=0, dirY=-1;
    if(lider){
      const c=A.campoDaEntrada(lider.entrada,J.grades,J.versaoGrades).passo(lider.x,lider.y);
      if(c.dx||c.dy){dirX=c.dx;dirY=c.dy;}
    }
    const sl=slots(J.form, Math.max(meus.length,1), dirX, dirY);
    /* NA ARQUIBANCADA A FORMAÇÃO SEGUE AS FILEIRAS (dono, 17/11/2026: "o
       alinhamento da posição das torcidas não fica de acordo com a
       arquibancada"). Com o líder num degrau, a formação é a mesma, mas
       desenhada nas coordenadas da arquibancada: a frente dela é o campo,
       o lado corre ao longo do alambrado e cada linha de trás é uma
       fileira de trás — curva junto no anel curvo. Fora da arquibancada
       (na grama, no corredor) volta a ser a de sempre, apontada pro
       caminho do líder. */
    /* Na arquibancada o seguidor não vai pra uma vaga da formação: ele
       senta. Os lugares saem das fileiras em volta do líder (a mesma
       régua do nascimento, a 19 px — o disco tem 18, e a vaga da formação,
       16,5, fazia um empurrar o outro e o bloco tremer), refeitos quando
       o líder anda um lugar. */
    let slArq = null;
    if(lider && meus.length){
      const Fr = frenteDaCena();
      const o = Fr && Fr.proj(lider.x, lider.y);
      /* (na arquibancada: pela linha do alambrado, ou — nos estádios de
         blocos retos, fora dos anéis — pela máscara do degrau) */
      const Aq = arquibancadaDaCena();
      const noDegrau = Aq ? Aq.ok(lider.x, lider.y) : false;
      if((o && o.d > 4 && o.d < 420 && Fr.temArquibancada(o.s)) || noDegrau){
        const k = Math.round(lider.x/19) + '|' + Math.round(lider.y/19) + '|' + meus.length + '|' + J.form;
        if(!J._sentados || J._sentados.k !== k){
          const lug = lugaresNaArquibancada(J, {x:lider.x, y:lider.y}, meus.length + 1, new Set(), () => '', [19, 17, 15])
            || (arquibancadaDaCena() ? lugaresNoSetor(J, {x:lider.x, y:lider.y}, meus.length + 1, new Set(), () => '', [19, 17, 15]) : null);
          const ls = lug ? lug.filter(q => U.dist2(q.x, q.y, lider.x, lider.y) > 12*12).slice(0, meus.length) : null;
          /* cada um pega o lugar livre mais perto dele, do mais perto do
             líder pro mais longe: pela ordem da lista, um atravessava o
             bloco pra chegar no lugar dele e travava nos já sentados */
          let porDisco = null;
          if(ls){
            porDisco = new Map(); const livre = ls.slice();
            for(const m of meus.slice().sort((a, b) => U.dist2(a.x, a.y, lider.x, lider.y) - U.dist2(b.x, b.y, lider.x, lider.y))){
              let bi = -1, bd = Infinity;
              for(let j = 0; j < livre.length; j++){ const dd = U.dist2(livre[j].x, livre[j].y, m.x, m.y); if(dd < bd){ bd = dd; bi = j; } }
              if(bi < 0) break;
              porDisco.set(m, livre.splice(bi, 1)[0]);
            }
          }
          J._sentados = {k, porDisco};
        }
        slArq = J._sentados.porDisco;
      }
    }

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
      if(d.puxando){ d.vx=d.vy=0; d._ramo='puxa-pano'; d._alvo=null; continue; }      // (a disputa do pano: `passoDaPuxada`)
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
        d.comemorando = !!venceu[d.lado] || !!d._provocando; continue;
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
      d._sentando = false;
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
      let luta = null, bloco = null;
      /* O BOTE: o escondido fica parado, o distraído vem andando, o que levou o susto trava */
      if(d.tocaia && !d.fugindo){ d.vx = d.vy = 0; d._ramo='tocaia'; d._alvo=null; if(J.bote.lugar && d.viraPara==null) d.viraPara = rumoPara(d, J.bote.lugar); continue; }
      if(J.passa && !fuga && distraido(J, d)){ passear(J, d, dt); continue; }
      if(d.surpreso > J.t && !fuga && !d.fugindo){
        /* (o relógio do susto só corre com a gente em cima dele) */
        if(d.susto && inimigoAlcancavel(J, d, 46)){ d.surpreso = J.t + d.susto; d.susto = 0; }
        d._ramo='susto'; d._alvo=null; d.vx*=0.8; d.vy*=0.8; A.mover(d, d.vx*dt, d.vy*dt);
        if(d.surpreso - J.t < 0.7){ const v = inimigoAlcancavel(J, d, 200); if(v) d.viraPara = rumoPara(d, v); }
        continue;
      }
      /* A DESCIDA DO ÔNIBUS: quem desceu firma na frente da porta; eles tacam pedra parados */
      if(J.descida && !J.descida.livre && !fuga && !d.fugindo){
        /* (eles param na distância da pedra: quem nasceu mais longe chega até lá) */
        const porta = d.firma ? null : J.descida;
        const q = d.firma || (d.lado !== ladoDoJogador(J) && U.dist(porta.x,porta.y,d.x,d.y) > DESCE.alcance ? porta : null), dx = q ? q.x-d.x : 0, dy = q ? q.y-d.y : 0, m = hyp(dx,dy), v = q && m > 7 ? P.velocidade*1.15 : 0;
        if(q || d.lado !== ladoDoJogador(J)){
          d.vx += ((m?dx/m:0)*v - d.vx)*Math.min(1, dt*8); d.vy += ((m?dy/m:0)*v - d.vy)*Math.min(1, dt*8);
          A.mover(d, d.vx*dt, d.vy*dt); d._ramo = q ? 'desce' : 'apedreja'; d._alvo=null;
          if(v) girarRumo(d, Math.atan2(dx,dy), dt, GIRO_ANDANDO); else if(q && d.viraPara==null){ const o = inimigoMaisPerto(J, d); if(o) d.viraPara = rumoPara(d, o.o); }
          d.hostil = Math.max(d.hostil, 1); continue;
        }
      }
      /* (os que esperam em menor número: parados, em bloco, de frente pro nosso bonde) */
      if(J.espera === d.lado && !fuga && !d.fugindo && !d.socorrendo && !d.faixaIndo && !d.comFaixa){
        d._ramo='espera'; d._alvo=null; d.vx*=0.7; d.vy*=0.7; A.mover(d, d.vx*dt, d.vy*dt);
        if(lider && !d.ataque) d.viraPara = rumoPara(d, lider);
        d.hostil = Math.max(d.hostil, 0.5);
        continue;
      }
      if(d.vibraAte > J.t && !fuga && !d.fugindo && !recua && !d.comFaixa && fecharNaRoda(J, d, dt)) continue;
      if(!fuga && !d.fugindo && !recua && !d.socorrendo && !d.faixaIndo && !d.comFaixa && !d.comDinheiro && !d.cacaFaixa && !(d.cacaPeca && J.t < d.cacaPeca.ate) && !d.entrando) bloco = passoDoBloco(J, d);
      if(bloco){
        /* O BONDE CEDE OU FIRMA JUNTO: o mesmo passo pra todos, de frente pro rival */
        const v = inimigoAlcancavel(J, d, 130) || (d._vistoLongo && d._vistoLongo.vivo ? d._vistoLongo : null);
        ramo='bloco'; d._olhaPara = v || {x:d.x + (d.lado==='mandante'?1:-1)*J.onda.ex*50, y:d.y + (d.lado==='mandante'?1:-1)*J.onda.ey*50};
        ax = d.x + bloco.dx*60; ay = d.y + bloco.dy*60; luta = bloco; d._luta = null;
        d.hostil = Math.max(d.hostil, 1);
        if(v && !v.fugindo){ J.encostou[d.lado]=true; J.encostou[v.lado]=true; }
      } else if(fuga){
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
      } else if(d.cofreiro && J.cofre && !J.dinheiroCom && !J.dinheiroPerdeu && !d.fugindo && !d.noChao){
        /* O COFRE (a furtiva): vai até ele e fica abrindo (`conferirCofre`) */
        const cf=J.cofre; ramo='cofre'; d._olhaPara=null;
        if(U.dist(d.x,d.y,cf.x,cf.y) < 12){
          d.vx*=0.7; d.vy*=0.7; A.mover(d, d.vx*dt, d.vy*dt);
          d._ramo='cofre'; d._alvo=null;
          continue;
        }
        campo = A.campoDoPonto('cofre', cf.x, cf.y, J.grades, J.versaoGrades);
        usarCampo = true;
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
      } else if(d.comFaixa && d.comFaixa.segundo === d && !d.fugindo && (gp = quemTem(d.comFaixa)) && gp !== d){
        /* A OUTRA PONTA DA FAIXA: anda do lado de quem segura a primeira */
        ramo='faixa-segundo'; d._olhaPara=null;
        const a = (gp.rumo || 0) + Math.PI/2, s = d._ladoPano || (d._ladoPano = (d.x-gp.x)*Math.sin(a) + (d.y-gp.y)*Math.cos(a) < 0 ? -1 : 1);
        ax = gp.x + Math.sin(a)*s*38; ay = gp.y + Math.cos(a)*s*38;
        if(!A.livrePara(ax, ay, A.raioMalha(d.r))){ ax = gp.x; ay = gp.y; }
        if(U.dist(d.x,d.y,ax,ay) < 7){ d.vx*=0.7; d.vy*=0.7; A.mover(d, d.vx*dt, d.vy*dt); d._ramo=ramo; d._alvo=null; continue; }
      } else if(((d.comFaixa && d.comFaixa.lado === d.lado) || d.comDinheiro) && !d.fugindo && D.faixaAbrigo){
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
        const maisPerto = x => rivalMaisPerto(J, x.x, x.y, d.lado, 300, 0);
        const brigando = vivos.filter(x=>rivalMaisPerto(J, x.x, x.y, d.lado, 300, 200) < 200);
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
        /* CERCADO PELA PM E PELA GRADE (28/12/2026): sem volta possível, quem foge empurrava o cordão até o fim dos tempos e a briga não
           acabava. Oito segundos sem sair de um raio de 40 px, e a linha deixa passar por 4 s (`separar`) */
        if(!d._fugaDe || U.dist(d.x, d.y, d._fugaDe.x, d._fugaDe.y) > 40) d._fugaDe = {x:d.x, y:d.y, t:J.t};
        else if(J.t - d._fugaDe.t > 8){ d._furaPM = J.t + 4; d._fugaDe = null; }
        if(destino){
          /* 46 px de folga: no gargalo do portão dez discos convergem
             pro mesmo ponto e não cabem todos dentro do raio marcado —
             sem a folga a fila para ali e ninguém some nunca */
          const perto = Math.max(destino.raio||34, 46);
          if(U.dist(d.x,d.y,destino.x,destino.y) < perto){
            /* nos arredores fugir é entrar: some pro estádio, e é isso
               que o placar de quem entrou tem de contar. Nas outras
               cenas a entrada de origem é só a boca por onde o bonde
               veio: quem foge por ela corre (`sumir`, QUEM CORRE NÃO
               SOME) — antes ele "entrava" ali e sumia da rua */
            if(destino.entrada && fugaPelaEntrada()) entrarNoEstadio(J,d); else sumir(J,d);
            continue;
          }
          campo = rota.campo; usarCampo=true;
        } else {
          const s=D.spawns.find(x=>x.id===d.spawn)||D.spawns[0];
          campo = campoDoSpawn(s, J, d); usarCampo=true;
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
        /* (de frente pra um policial parado bem na linha dele, um empurrava o outro até o prazo da entrada: 1 pessoa em 670 no Serra Dourada.
           Quatro segundos sem sair de um raio de 24 px, e ele passa; 29/12/2026) */
        if(!d._entraDe || U.dist(d.x, d.y, d._entraDe.x, d._entraDe.y) > 24) d._entraDe = {x:d.x, y:d.y, t:J.t};
        else if(J.t - d._entraDe.t > 4){ d._furaPM = J.t + 1.5; d._entraDe = null; sairDoRecanto(J, d); }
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
      } else if(J.aparta && J.aparta.meio && !recua && (J.comandos ? separado(J, d) && !d.comFaixa && !d.faixaIndo : tregua(J) && !d.doJogador)){
        /* A POLÍCIA APARTA: quem não é do bonde do jogador se afasta da
           linha da PM, pro lado dele, e fica lá de frente pra ela.
           Nos três comandos, os dois lados — e quem fica na ponta é o
           braço (a pedra tem de chegar do outro lado) e, de quem pressiona,
           a linha de frente; o resto fica atrás, provocando */
        const mp = J.aparta.meio, sg = d.lado === 'mandante' ? 1 : -1;
        const jaFoi = ((d.x - mp.x)*mp.nx + (d.y - mp.y)*mp.ny) * sg;
        const pr = J.aparta.pressiona;
        const fica = !J.comandos ? APARTA.dist
                   : d.arremessador ? APARTA.pontaBraco
                   : (pr && pr[d.lado] && d.linha === 'frente') ? APARTA.pontaFrente : APARTA.dist;
        /* (o braço quase sem folga: a 60–76 px da linha, a pedra de 170 px chega no braço de lá) */
        const posto = fica + (J.comandos ? J.aparta.abre || 0 : 0) + (d.arremessador && J.comandos ? ((d._ord||0) % 3) * 8 : ((d._ord||0) % 5) * 12);
        /* (nos três comandos quem ficou longe demais volta pro posto: os dois
           lados se encaram, e a pedra do braço chega do outro lado) */
        const longe = J.comandos && jaFoi > posto + (d.arremessador ? 20 : 80);
        if(jaFoi >= posto && !longe){
          d.vx*=0.8; d.vy*=0.8; A.mover(d, d.vx*dt, d.vy*dt); A.barrarGrades(d,J.grades);
          d._ramo='apartado'; d._alvo=null;
          d.rumo = Math.atan2(mp.x - d.x, mp.y - d.y);
          if(J.comandos && !d.arremesso) d.comemorando = true;
          continue;
        }
        const pra = longe ? -sg : sg;
        ax = d.x + pra*mp.nx*140; ay = d.y + pra*mp.ny*140; ramo='apartado';
        /* (o alvo anda junto com ele: sem isto o passo desistia em 0,8 s, como de um alvo inalcançável) */
        d.acomodado=false; d.melhorDist=undefined; d.semGanho=0;
      } else if(recua && D.assentos && !d.doJogador && (gp = vadiagem(J, d))){
        /* O RIVAL QUE RECUA VADIA (dono, 17/11/2026: "Quando um rival recuar, ele não recua pro seu ponto de spawn, fica
           vadiando em alguma área ao redor do estádio, é visualmente feio eles agrupados recuados sem fazer nada"): no mapa
           com o estádio, o bonde dele vai pra um canto em volta do estádio, longe da briga, e lá cada um anda pro seu
           lugar, espalhado; de tempos em tempos o canto muda */
        ramo = 'vadia';
        if(U.dist(d.x, d.y, gp.x, gp.y) < 150){ ax = gp.x + d._vad.dx; ay = gp.y + d._vad.dy; }
        else { campo = gp.campo; usarCampo = true; }
      } else if(recua){
        /* O RECUO EM CONJUNTO (dono, 23/11/2026: "o rival deve recuar em
           conjunto para um ponto só, mas sem estar tão agrupado, fica
           visualmente feio"): o bonde volta junto pro ponto dele (o
           spawn), e cada um para no seu lugar de uma roda larga atrás do
           ponto (`lugarNoRecuo`), em vez de todo mundo empilhado nele.
           Longe, vai pelo campo; perto e com a vista livre, direto pro lugar */
        const s=D.spawns.find(x=>x.id===d.spawn)||D.spawns[0];
        const lg=lugarNoRecuo(J, d, s);
        if(U.dist(d.x,d.y,lg.x,lg.y) < 170 && A.livre(d.x,d.y,lg.x,lg.y)){ ax=lg.x; ay=lg.y; ramo='recuo'; }
        else { campo = campoDoSpawn(s, J, d); usarCampo=true; }
      } else if((d.cacaFaixa && J.postura==='faixa' && (cf = alvoDaFaixa(J, d))) || (d.cacaPeca && (cf = alvoDaRetomada(J, d)))){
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
        if(!alvo && !J.paz && agressivo(J,d) && !protege && !separado(J,d))
          alvo = buscaLonga(J,d, 240, '_alvoLongo');
        /* (com a PM apartando, o bonde do jogador só responde a quem está em cima dele) */
        if(separado(J,d) && alvo && U.dist2(d.x,d.y,alvo.x,alvo.y) > 55*55) alvo = null;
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
          const q = lugarNoBloco(J, d, visto) || postoDaRetaguarda(J, d, visto);
          ax=q.x; ay=q.y; ramo='retaguarda'; d._olhaPara=visto;
        }
        else if(alvo && agressivo(J,d)){
          ax=alvo.x; ay=alvo.y;
          /* (com a PM no meio, quem vai no rival passa pelo vão do cordão) */
          const vb = viaBrecha(J, d, ax, ay); if(vb){ ax = vb[0]; ay = vb[1]; }
          else if(J._viva && !alvo.fugindo){
            const q = U.dist(d.x,d.y,ax,ay) || 1;
            if(q < LUTA.raio){ luta = passoDaLuta(J, d, alvo, q); ax = luta.x; ay = luta.y; ramo = 'luta'; d._olhaPara = alvo; }
          }
        }
        /* A OUTRA METADE DO BOTE: vai no rival pelo lado dela, não atrás do presidente */
        else if(d.turma && J.bote && J.bote.duas && J.comando==='pracima' && (gp = J.onda && J.onda.alvoDaTurma)){
          campo = A.campoDoPonto('turma:'+gp.x+':'+gp.y, gp.x, gp.y, J.grades, J.versaoGrades); usarCampo = true; ramo='turma';
        }
        /* PROTEGER O MATERIAL: sem ninguém em cima, volta pra roda da peça */
        else if(protege && (gp = pontoDeGuarda(J, d))){ ax=gp.x; ay=gp.y; ramo='guarda-material'; }
        /* veio pra brigar e não tem ninguém por perto: vai até onde o
           rival está. Sem isto ele só ficava disposto — andava pro
           próprio portão e a hostilidade não encontrava ninguém. */
        else if(agressivo(J,d) && meuBonde && meuBonde.alvo && !separado(J,d)){
          const s=D.spawns.find(x=>x.id===meuBonde.alvo);
          if(s){ campo=campoDoSpawn(s, J, d); usarCampo=true; }
        }
        /* o seu bonde te segue sempre, com ou sem briga no ar: ele não
           tem programação própria, ele tem você */
        else if(d.doJogador && lider){
          const i=meus.indexOf(d), s=sl[i<0?0:i]||{x:0,y:0};
          const qa = slArq && slArq.get(d);
          d._sentando = !!qa;
          /* O slot é geometria pura e pode cair em cima de prédio, ou
             fora da cena quando o líder está colado numa borda. Nesse
             caso puxa pro ponto válido mais perto.
             Só nesse caso: pontoLivreMaisProximo devolve CENTRO DE
             CÉLULA, então puxar sempre faria vários seguidores mirarem
             exatamente o mesmo ponto, empilhando e se empurrando. */
          ax = qa ? qa.x : lider.x+s.x; ay = qa ? qa.y : lider.y+s.y;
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
        else if((D.marchaAoInimigo === true || D.marchaAoInimigo === d.lado || J.vemPraCima === d.lado) && agressivo(J,d) && setorInimigo(J,d)){
          const s=setorInimigo(J,d);
          campo=A.campoDoPonto('setor:'+s.id, s.x, s.y, J.grades, J.versaoGrades);
          usarCampo=true;
        } else {
          campo=A.campoDaEntrada(d.entrada,J.grades,J.versaoGrades); usarCampo=true;
          const e=D.entradas.find(x=>x.id===d.entrada);
          if(e && U.dist(d.x,d.y,e.x,e.y)<(e.raio||34)){
            /* SETOR NÃO É PORTA. Nos arredores o destino é o portão:
               quem chega entra no estádio e sai da cena, e é isso que
               `entrarNoEstadio` faz. Mas numa cena em que a
               ARQUIBANCADA é o cenário, quem chega no setor não tem
               pra onde sair — ele ocupa o lugar e fica. A cena marca
               isso na própria entrada (`fica`); sem a marca vale o de
               sempre, e os arredores não mudam em nada.
               Quem ficou continua contando como "entrou" no placar,
               para de empurrar pro centro do setor e segue de pé,
               disponível pra briga — os ramos de inimigo vêm antes
               deste, então basta o rival chegar. */
            if(!e.fica){ entrarNoEstadio(J,d); continue; }
            if(!d.noSetor){ d.noSetor=true; J.entraram[d.lado]=(J.entraram[d.lado]||0)+1; }
            d._ramo='no setor'; d._alvo=null;
            d.vx*=0.80; d.vy*=0.80;
            A.mover(d, d.vx*dt, d.vy*dt);
            continue;
          }
        }
      }

      if(PF) marca('md:decisao');
      // rastro de diagnóstico: qual decisão e qual alvo, por disco
      d.passoDeLuta = luta ? J.t : -9;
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
          /* QUEM NÃO GANHA CAMINHO LARGA A RAIA (25/12/2026): numa quina, o ponto sem o desvio e o ponto com ele mandam pra lados
             opostos, e o disco ia e vinha no mesmo lugar até o prazo da entrada — um só segurava a cena dos arredores por 150 s.
             Dois segundos sem encurtar o caminho, e ele segue a linha do campo por quatro */
          if(campo.dist){
            const v=campo.dist[Math.floor(d.y/A.CEL)*A.COLS+Math.floor(d.x/A.CEL)];
            if(v===Infinity){
              /* ENCOSTADO NO GRADIL, fora do campo: a célula boa mais perto pode ser a do outro lado dele, e o disco empurrava a
                 grade a noite toda. Um segundo assim, e ele procura a saída do lado em que está (`saidaDoGradil`); se ali não há
                 caminho, é que o aperto o fez atravessar: volta pro último ponto bom por onde passou */
              if(d._foraEm===undefined) d._foraEm=J.t;
              else if(J.t-d._foraEm>1){
                const s=saidaDoGradil(J, campo, d);
                if(s){ const sd=hyp(s[0]-d.x, s[1]-d.y)||1; c={dx:(s[0]-d.x)/sd, dy:(s[1]-d.y)/sd}; }
                else if(d._bomX!==undefined && J.t-d._foraEm>3 && A.caminhavel(d._bomX, d._bomY)){ d.x=d._bomX; d.y=d._bomY; d._foraEm=undefined; }
                d._semRaiaAte=J.t+4;
              }
            } else {
              d._foraEm=undefined; d._bomX=d.x; d._bomY=d.y;
              if(d._campoDe!==campo.alvo || d._perto===undefined || v<d._perto-2){ d._campoDe=campo.alvo; d._perto=v; d._pertoEm=J.t; }
              else if(J.t-d._pertoEm>2){ d._semRaiaAte=J.t+4; d._perto=v; d._pertoEm=J.t; }
            }
            if(J.t<(d._semRaiaAte||0)) o=0;
          }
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
          /* na sede, a porta que importa é a do caminho, e até ela se vai
             pelo corredor (`rumoAtePorta`), não em linha reta pela parede */
          const pt = D.portasQuebram && campo.alvo ? rumoAtePorta(J, d, campo.alvo) : null;
          if(pt){ dirx=pt.dx; diry=pt.dy; }
          else for(const x of J.grades){
            if(x.hp<=0 || x.tipo==='fila') continue;
            const dd=U.dist(d.x,d.y,x.x,x.y);
            if(dd<md){md=dd;g=x;}
          }
          if(g){
            const gx=g.x-d.x, gy=g.y-d.y, gd=hyp(gx,gy)||1;
            dirx=gx/gd; diry=gy/gd;
          }
        }
        if(recua && !d.fugindo && ramo !== 'vadia'){
          const s=D.spawns.find(x=>x.id===d.spawn);
          if(s && U.dist(d.x,d.y,s.x,s.y)<40){dirx=0;diry=0;}
        }
      } else if(luta){
        /* (o passo da briga já vem pronto: sem a folga de chegada nem a desistência) */
        const ddx=ax-d.x, ddy=ay-d.y, dist=hyp(ddx,ddy);
        d.acomodado=false; d.melhorDist=undefined; d.semGanho=0; d.travado=0;
        if(dist > 1 && luta.vel){ dirx=ddx/dist; diry=ddy/dist; } else { dirx=0; diry=0; }
      } else {
        const ddx=ax-d.x, ddy=ay-d.y, dist=hyp(ddx,ddy)||1;
        /* Histerese: chega com 9, só volta a andar depois de 22. Sem as
           duas soleiras ele oscila em cima do limite — para com 8, a
           separação empurra pra 10, anda de novo — e é isso que faz o
           bonde inteiro parecer inquieto parado no lugar. */
        /* (sentando na fileira, chega no lugar: com 9 de folga a fileira saía torta) */
        const sentando = d._sentando && !ramo;
        if(d.acomodado && dist>(sentando ? 12 : 22)) d.acomodado=false;
        if(dist<=(sentando ? 3 : 9)) d.acomodado=true;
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
      const vel=P.velocidade*(d.lider && d.fugindo && J.fugaBloco ? fatorDoPresidente(J, d) : 1)*(d.fugindo||d._cacando||d.fugaBomba?1.25:d.arranca>J.t?ARRANCA:luta?luta.vel*(d.ataque?0.45:1):ramo==='vadia'?(U.dist(d.x,d.y,(gp||d).x,(gp||d).y)<150?0.45:0.9):recua?1.15:passeio?0.5:alcancando?1.22:1);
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
        if(luta && d._olhaPara && !d.ataque) d.viraPara = rumoPara(d, d._olhaPara);
      } else {
        const pega = luta ? 11 : 6;          // na luta o pé responde na hora
        d.vx += (dirx*vel-d.vx)*Math.min(1,dt*pega);
        d.vy += (diry*vel-d.vy)*Math.min(1,dt*pega);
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
      if(andou || luta){ d.travado=0; }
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
            /* (escorrega até o chão livre, no passo dele: o pulo de uma vez aparecia na tela — 23/12/2026) */
            const q=A.pontoLivreMaisProximo(d.x,d.y,d.r), qx=q.x-d.x, qy=q.y-d.y, qd=hyp(qx,qy), ps=Math.max(vel, 70)*1.3*dt;
            if(qd<=ps){ d.x=q.x; d.y=q.y; d.travado=0; } else { d.x+=qx/qd*ps; d.y+=qy/qd*ps; }
            d.vx=d.vy=0;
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

  /* O LUGAR DE CADA UM NO RECUO: uma roda em volta do ponto, empurrada pra
     trás dele (o lado longe do inimigo), com o raio crescendo com o bonde
     (de 60 a 220 px); os lugares saem em espiral (ângulo de ouro), um por
     disco, e caem no chão livre mais perto. Refeita a cada recuo novo
     (20 s), que o inimigo muda de lado */
  function lugarNoRecuo(J, d, s){
    const L = d._recuoLugar;
    if(L && L.sid === s.id && J.t - L.t < 20) return L;
    const meus = J.discos.filter(x=>x.vivo && x.spawn === d.spawn && !x.sumiu);
    const n = Math.max(1, meus.length), k = Math.max(0, meus.indexOf(d));
    const R = U.limitar(20*Math.sqrt(n), 60, 220);
    /* o lado de trás: do meio do inimigo pro ponto */
    let ix = 0, iy = 0, ni = 0;
    for(const x of J.discos) if(x.vivo && inimigos(x.lado, d.lado)){ ix += x.x; iy += x.y; ni++; }
    let ux = 0, uy = 0;
    if(ni){ ux = s.x - ix/ni; uy = s.y - iy/ni; const q = hyp(ux, uy) || 1; ux /= q; uy /= q; }
    const ang = k*2.39996, r = R*Math.sqrt((k + 0.5)/n);
    let x = s.x + ux*R*0.45 + Math.cos(ang)*r, y = s.y + uy*R*0.45 + Math.sin(ang)*r;
    const raio = d.r || 7;
    if(!A.cabe(x, y, raio)){ const q = A.pontoLivreMaisProximo(x, y, raio); if(q){ x = q.x; y = q.y; } else { x = s.x; y = s.y; } }
    d._recuoLugar = {sid:s.id, t:J.t, x, y};
    return d._recuoLugar;
  }
  const camposSpawn={};
  /* A ROTA CONTA COM AS GRADES DE PÉ (28/12/2026, a sessão dos arredores, no Maracanã): sem elas, o bonde que vinha brigar passava rente à
     fachada, dava na grade da fila do portão e ficava ali empurrando. Onde a grade fecha tudo e não há volta, vale a rota sem elas,
     como antes: o bonde vai na grade e quebra */
  function campoDoSpawn(s, J, d){
    if(J && J.grades && J.grades.length){
      const c = A.campoDoPonto('spawn:'+s.id+':'+Math.round(s.x)+':'+Math.round(s.y), s.x, s.y, J.grades, J.versaoGrades);
      if(!c.passo(d.x, d.y).semRota) return c;
    }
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
      const comPM = cacheFuga.comPM || (cacheFuga.comPM = A.celulasDeDiscos(J.policiais.filter(p=>p.vivo), 12, bloq));
      cacheFuga.lista = A.fugas.map(f=>({f, chave:f.x+'|'+f.y,
        desvia:A.criarCampo(f.x, f.y, comPM),
        campo: A.criarCampo(f.x, f.y, bloq)}));
    }
    return cacheFuga.lista;
  }

  /* o caminho até o portão `e` com a PM viva de parede; vale o mesmo 1,2 s das outras bocas */
  function desvioProPortao(J, e){
    if(cacheFuga.versao !== J.versaoGrades || J.t > cacheFuga.ate)
      cacheFuga = {versao:J.versaoGrades, ate:J.t + 1.2, lista:null, saidaDe:null};
    const p = cacheFuga.portao || (cacheFuga.portao = {});
    if(!cacheFuga.comPM) cacheFuga.comPM = A.celulasDeDiscos(J.policiais.filter(p=>p.vivo), 12, A.celulasDeGrades(J.grades));
    return p[e.id] || (p[e.id] = A.criarCampo(e.x, e.y, cacheFuga.comPM));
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
       nas outras bocas se dali não houver rota.
       NO ESTÁDIO É O VOMITÓRIO MAIS PERTO (o dono, 28/09/2026): a cena
       que marca `fugaNaMaisPerto` (a invasão do jogo 3D, invasao.js, com
       os vomitórios como pontos de fuga) pula a entrada de origem e a
       boca do lado: cada um corre pro ponto mais perto dele que não passa
       por dentro do inimigo */
    /* O BONDE CORRE JUNTO (os três comandos, 23/11/2026: "a fuga tá
       esquisita"): cada um pela saída do seu spawn espalhava o bonde em
       três direções. Na ordem CORRE é uma saída só, a que o presidente
       pegaria (`darComando`), pra quem tiver rota até ela */
    const fb = J.fugaBloco;
    if(fb && d.doJogador && !fb.campo.passo(d.x,d.y).semRota) return fb;
    const ini = centroDoInimigo(J, d.lado);
    if(!D.fugaNaMaisPerto){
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
      /* NO MAPA COM O ESTÁDIO, QUEM CORRE VAI PRO PORTÃO DELE (dono, 17/11/2026: "o 'eles correram' deve ser eles fugindo pro
         portão deles, entrando na arquibancada"): mesmo com a briga no caminho, o campo dá a volta nela; só sem rota é que
         cai nas outras bocas */
      if(naPonta && (D.assentos || rumoAoInimigo(d.x, d.y, e, ini) < FUGA_PRA_CIMA)){
        /* (e dá a volta na PM, como as outras bocas: sem isso um fugitivo ficava pra sempre empurrando o cordão, e a briga não acabava,
           28/12/2026) */
        let c = desvioProPortao(J, e);
        if(c.passo(d.x,d.y).semRota) c = A.campoDaEntrada(e.id, J.grades, J.versaoGrades);
        if(!c.passo(d.x,d.y).semRota)
          return {destino:{x:e.x, y:e.y, raio:e.raio||34, entrada:e.id}, campo:c};
      }
    }
    const evita = (d.fugaEvita && d.fugaEvita.ate > J.t) ? d.fugaEvita.chave : null;
    /* a boca do MEU lado primeiro: é o que separa as duas debandadas */
    const minha = D.fugaNaMaisPerto ? null : (saidasPorLado(J)[d.lado] || null);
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
  /* O PRESIDENTE NO MEIO DO BONDE QUE CORRE: com gente demais na frente
     dele, ele aperta o passo; com quase todo mundo atrás, segura um pouco */
  function fatorDoPresidente(J, l){
    if(J.t < (J._fpEm || 0)) return J._fp || 1;
    J._fpEm = J.t + 0.5;
    const ds = J.fugaBloco.destino, dl = U.dist2(l.x, l.y, ds.x, ds.y);
    let frente = 0, n = 0;
    for(const d of J.discos) if(d.doJogador && d.vivo && d.fugindo && !d.lider){ n++; if(U.dist2(d.x, d.y, ds.x, ds.y) < dl) frente++; }
    J._fp = !n ? 1 : frente/n > 0.6 ? 1.15 : frente/n < 0.35 ? 0.88 : 1;
    return J._fp;
  }
  /* usada pelos testes e pelo editor: só o destino, sem o campo */
  function alvoDeFuga(J, d){ const r=rotaDeFuga(J,d); return r && r.destino; }
  /* O CANTO EM QUE O BONDE RECUADO VADIA (17/11/2026): um por bonde (um campo de rota só), escolhido entre pontos de chão a
     300 a 700 px de onde o bonde está, do lado contrário ao da briga e o mais longe dela; troca a cada 10 a 16 s. Cada um
     tem o seu lugar em volta do canto (até 110 px), que também muda de vez em quando: é isso que espalha o bolo. */
  function vadiagem(J, d){
    J.vadia = J.vadia || {};
    const ini = centroDoInimigo(J, d.lado);
    let v = J.vadia[d.spawn];
    if(!v || J.t > v.ate){
      const meus = J.discos.filter(o=>o.vivo && o.spawn===d.spawn);
      const cx = meus.reduce((q,o)=>q+o.x,0)/(meus.length||1), cy = meus.reduce((q,o)=>q+o.y,0)/(meus.length||1);
      let melhor = null, mq = -Infinity;
      for(let k=0;k<48;k++){
        const a = Math.random()*Math.PI*2, r = 300 + Math.random()*400, x = cx + Math.cos(a)*r, y = cy + Math.sin(a)*r;
        if(x < 40 || y < 40 || x > A.W-40 || y > A.H-40 || !A.caminhavel(x, y)) continue;
        const longe = ini ? U.dist(x, y, ini.x, ini.y) : r, contra = ini ? ((x-cx)*(cx-ini.x) + (y-cy)*(cy-ini.y)) / ((r||1)*(U.dist(cx,cy,ini.x,ini.y)||1)) : 0;
        const q = longe + contra*120;
        if(q > mq){ mq = q; melhor = {x, y}; }
      }
      if(!melhor) return null;
      const qx = Math.round(melhor.x/64)*64, qy = Math.round(melhor.y/64)*64;
      const campo = A.campoDoPonto('vadia:'+qx+':'+qy, qx, qy, J.grades, J.versaoGrades);
      if(campo.passo(d.x, d.y).semRota) return null;
      v = J.vadia[d.spawn] = {x:qx, y:qy, campo, ate: J.t + 10 + Math.random()*6};
    }
    if(!d._vad || J.t > d._vad.ate){
      for(let k=0;k<12;k++){ const a = Math.random()*Math.PI*2, r = 20 + Math.random()*90, dx = Math.cos(a)*r, dy = Math.sin(a)*r;
        if(A.caminhavel(v.x+dx, v.y+dy)){ d._vad = {dx, dy, ate: J.t + 4 + Math.random()*5}; break; } }
      if(!d._vad || J.t > d._vad.ate) d._vad = {dx:0, dy:0, ate: J.t + 3};
    }
    return v;
  }

  /* QUEM CORRE SOME DE NOVO (dono, 23/11/2026: "os bonecos quando correm
     devem voltar a sumir do mapa, essa ideia de se espalhar não ficou
     legal"). De 07/10 até aqui, quem chegava na boca de fuga seguia
     correndo uns 290 a 500 px pra fora da briga (`d.longe`) e parava lá,
     virado pra ela — e o bonde que correu ficava espalhado pelo mapa.
     Agora, chegou na boca, sai da cena: `sumiu`, a conta dos `sumiram` e o
     fim, como antes de 07/10. (`correrLonge` fica pra quem ainda tiver
     `d.longe`; ninguém novo ganha um.) */
  const LONGE = {de:290, ate:500, vel:90};
  function sumir(J,d){
    if(d.sumiu) return;
    d.sumiu=true;
    J.sumiram[d.lado]=(J.sumiram[d.lado]||0)+1;
    d.vx=d.vy=0;
  }
  /* quem saiu correndo da briga segue até o ponto dele e para lá, virado pra ela */
  function correrLonge(J,dt){
    for(const d of J.discos){
      const L = d.longe;
      if(!L || L.parado) continue;
      const passo = Math.min(L.resta, LONGE.vel*dt);
      /* (pela física: parede, gradil e grade de pé seguram; quem ficou sem
         ter pra onde ir para ali mesmo, virado pra briga) */
      const ax = d.x, ay = d.y;
      A.mover(d, L.vx/LONGE.vel*passo, L.vy/LONGE.vel*passo);
      A.barrarGrades(d, J.grades);
      d.rumo = Math.atan2(L.vx, L.vy);
      L.resta -= passo;
      L.preso = hyp(d.x-ax, d.y-ay) < passo*0.3 ? (L.preso||0) + dt : 0;
      if(L.preso > 0.35) L.resta = 0;
      if(L.resta <= 1e-3){
        L.parado = true; d.vx = d.vy = 0; d.fugindo = false;
        const c = centroDoInimigo(J, d.lado);
        if(c) d.rumo = Math.atan2(c.x - d.x, c.y - d.y);
      }
    }
  }
  /* quanto falta (s) pro último que corre parar */
  const correndoAinda = J => J.discos.reduce((m,d)=>d.longe && !d.longe.parado ? Math.max(m, d.longe.resta/LONGE.vel) : m, 0);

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
      if(p.arremesso && (p.arremesso.t -= dt) <= 0) p.arremesso = null;

      if(p.dupla && p.dupla.fase !== 'posto'){
        /* A DUPLA (23/12/2026): corre da borda até a distância de arremesso; quem joga para, o outro ainda dá uns passos na frente */
        const G = J.viatura.duplas, st = p.arremesso ? null : G.campo.passo(p.x, p.y);
        if(!st || p.dupla.fase === 'joga' && p === p.dupla.pms[0]){ ax = p.x; ay = p.y; }
        else { ax = p.x + st.dx*40; ay = p.y + st.dy*40; vel = p.dupla.fase === 'joga' ? 34 : DUPLA.vel*(p.ritmo||1); }
        p.postoX = ax; p.postoY = ay;
      } else if(p.carga){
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
      } else if(buracos.length && !(p.aparta && J.aparta)){
        let alvo=buracos[0], md=1e9;
        for(const b of buracos){const dd=U.dist(b.x,b.y,p.x,p.y); if(dd<md){md=dd;alvo=b;}}
        ax=alvo.x; ay=alvo.y; vel=64;
      } else {
        /* o posto anda com a linha (degraus 2 e 3) e vira o bloco quando
           a PM está acuada */
        /* (quem veio apartar fica na vaga dele, na linha do meio: sai dela só
           uns passos, pra quem chega procurando briga) */
        const noMeio = !!(p.aparta && J.aparta);
        const av = noMeio ? 0 : (J.pmAvanco || 0), dir = J.pmDir;
        const ex = noMeio ? p.postoX : J.pmAcuada && J.pmBloco ? J.pmBloco.x + (p.postoX-J.pmBloco.x)*0.25 : p.postoX + (dir ? dir.x*av : 0);
        const ey = noMeio ? p.postoY : J.pmAcuada && J.pmBloco ? J.pmBloco.y + (p.postoY-J.pmBloco.y)*0.25 : p.postoY + (dir ? dir.y*av : 0);
        const guia = noMeio ? 44 : J.pmAcuada ? 34 : 80;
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
        } else if(p.algema && !J.pmAcuada && !(noMeio && J.comandos && U.dist(p.algema.d.x, p.algema.d.y, ex, ey) > 40)){
          /* ninguém pra enfrentar: vai algemar quem ficou no chão */
          ax=p.algema.d.x; ay=p.algema.d.y; vel=64;
        } else {
          ax=ex; ay=ey+(av>4||J.pmAcuada||noMeio ? 0 : Math.sin(J.t*0.55+p.giro)*26); vel=noMeio?(p.dupla && U.dist(p.x,p.y,ex,ey)<36 ? 46 : 112):av>4?52:42;
          if(p.arremesso){ ax=p.x; ay=p.y; }
        }
      }

      /* empacou há pouco: contorna pelo campo de rota em vez de insistir na reta (23/12/2026) */
      if(p.volta){
        const st = p.volta.ate > J.t && U.dist2(ax, ay, p.volta.x, p.volta.y) < 120*120 ? p.volta.campo.passo(p.x, p.y) : null;
        if(st && (st.dx || st.dy) && U.dist2(ax, ay, p.x, p.y) > 30*30){ ax = p.x + st.dx*40; ay = p.y + st.dy*40; } else p.volta = null;
      }
      const dx=ax-p.x, dy=ay-p.y, dist=hyp(dx,dy)||1;
      if(dist>6){
        const p0x=p.x, p0y=p.y;
        p.vx=dx/dist*vel; p.vy=dy/dist*vel;
        A.mover(p, p.vx*dt, p.vy*dt);
        A.barrarGrades(p, J.grades);
        /* empacou tentando alcançar algo inalcançável: dá a volta; nem assim, fica onde está
           (antes voltava pro posto de uma vez, e o policial "teleportava" na tela) */
        p.travado = hyp(p.x-p0x, p.y-p0y) > vel*dt*0.2 ? 0 : (p.travado||0)+dt;
        if(p.travado>0.6 && J.t >= (p.voltaEm||0)){ p.voltaEm = J.t + 2; p.travado = 0; p.volta = voltaDaPM(J, ax, ay); }
      } else {p.vx=p.vy=0; p.travado=0;}
    }
    const vv=J.policiais.filter(p=>p.vivo);
    for(let i=0;i<vv.length;i++)for(let j=i+1;j<vv.length;j++){
      const a=vv[i],b=vv[j],dx=b.x-a.x,dy=b.y-a.y;
      const d=hyp(dx,dy)||0.01, min=a.r+b.r;
      if(d<min){const e=(min-d)/2,nx=dx/d,ny=dy/d;A.empurrar(a,-nx*e,-ny*e);A.empurrar(b,nx*e,ny*e);}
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
  /* `mao`: o jogador apertou BATER (22/12/2026, o dono: "a gente deve voltar com o comando de bater"). Nos três comandos
     o golpe da mão mira sozinho, como antes de eles existirem; sem apertar, o presidente segue batendo no piloto */
  function bater(J,d,tipo,mao){
    if(!d) return false;
    if(mao){
      if(J.aperto){ J._maoNoGolpe = J.t; apertarSequencia(J); return true; }
      /* (sem rival por perto não soca o ar: o golpe planta o pé, e o presidente chegava atrasado na briga) */
      if(comandosAtivos(J) && !d.segurando && !porPerto(J, d.x, d.y, 60).some(o=>o.vivo && inimigos(d.lado,o.lado) && U.dist2(d.x,d.y,o.x,o.y) < 60*60)) return false;
      J._maoNoGolpe = J.t;
    }
    /* o jogador apertou de novo com o braço ainda indo: guarda o golpe
       pro fim deste (a sequência sai sem buraco) */
    const manual = d.lider && d.doJogador && (mao || !comandosAtivos(J));
    if(manual && d.ataque && d.ataque.tipo!=='agarrar' && d.ataque.t > d.ataque.impacto*0.5){ d.filaGolpe = true; return false; }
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
       alcance e o golpe entra (ver `alvoDoJogador`). No piloto dos três
       comandos ele é um disco como os outros: golpe na frente, braço no
       tempo de todo mundo */
    const meu = manual;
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
  /* A MÃO DO JOGADOR VALE (o teste de 23/12/2026: parado, batendo ou chamando, as brigas davam quase no mesmo): o golpe do
     botão pesa mais, derrubar um rival levanta o bonde, e quem atende ao CHAMAR bate mais e aguenta mais por uns segundos */
  const MAO = {dano:2.0, furia:4.5, raio:190}, CHAMADO = {bate:1.35, leva:0.82, dura:7};
  function presidenteDerrubou(J, l){
    let n = 0;
    for(const d of J.discos){
      if(d === l || d.lado !== l.lado || !d.vivo || d.fugindo || d.derrubado > 0 || U.dist2(d.x, d.y, l.x, l.y) > MAO.raio*MAO.raio) continue;
      d.furia = Math.max(d.furia || 0, J.t + MAO.furia); d.hesita = 0; d.hostil = Math.max(d.hostil || 0, 3); n++;
    }
    if(n > 1) aviso(J, _t('VOCÊ DERRUBOU UM: O BONDE CRESCEU!'), '#f0d68a');
  }
  const ALCANCE_JOGADOR = 1.8;
  function alvoDoJogador(J, a){
    let melhor=null, md=1e9, chao=null, mc=1e9;
    for(const b of porPerto(J,a.x,a.y,(a.r+(J._raioMax||8)+9)*ALCANCE_JOGADOR)){
      if(a===b||!b.vivo||!inimigos(a.lado,b.lado)) continue;
      const q=U.dist(a.x,a.y,b.x,b.y);
      if(q>alcanceDe(a,b)*ALCANCE_JOGADOR) continue;
      if(b.derrubado>0){ if(q<mc){ mc=q; chao=b; } continue; }
      /* (quem está por um fio vem antes: a barrinha baixa chama — 22/12/2026) */
      const v = q + 16*b.hp/(b.hpMax||1) - (naFrente(a,b) ? 8 : 0);
      if(v<md){ md=v; melhor=b; }
    }
    return melhor || chao;
  }
  /* =======================================================
     O APERTO: OS BOTÕES EM SEQUÊNCIA (dono, 22/12/2026)
     "Como acontece no GTA [...] quando o jogador é estrangulado por um NPC
     e ele tem que apertar quadrado em sequência [...] para poder derrubar um
     rival ou então levantar rápido." E: "podem acontecer até 3 vezes numa
     mesma briga em momentos tensos".
       · soltar    — agarraram o presidente: soltou, o rival vai pro chão;
       · levantar  — ele caiu: levanta na hora;
       · derrubar  — ele pegou um rival por um fio: apertou tudo, derrubou;
       · pano      — ele está puxando a faixa ou a bandeira (29/12/2026): apertou tudo, é dele. Não conta nas três.
     O bonde segue a ordem que tinha, e durante o aperto o presidente leva 40%
     do dano. Sem apertar nada, vale o que o jogo já fazia. Só nas brigas em
     bloco, no estádio inclusive.
     ======================================================= */
  const APERTO = {max:3, folga:8, soltar:{precisa:9, dur:2.6}, levantar:{precisa:6, dur:2.0}, derrubar:{precisa:10, dur:2.6}, pano:{precisa:9, dur:2.4}};
  function abrirAperto(J, l, tipo, rival){
    const pano = tipo === 'pano';
    if(J.aperto || emFuga(J) || (!pano && ((J.apertos||0) >= APERTO.max || J.t < (J._apertoEm||0) || !J._viva))) return false;
    const c = APERTO[tipo];
    if(!pano) J.apertos = (J.apertos||0) + 1;
    J.aperto = {tipo, l, rival:rival||null, feitos:0, precisa:c.precisa, dur:c.dur, desde:J.t, ate:J.t + c.dur};
    return true;
  }
  function apertarSequencia(J){
    const a = J.aperto; if(!a) return false;
    a.feitos++; a.ultimo = J.t; a.l.tremor = Math.min(3, a.l.tremor + 0.6);
    if(a.feitos >= a.precisa) fecharAperto(J, true);
    return true;
  }
  function aoChao(J, d, dur){
    if(d.seguradoPor) soltar(J, d.seguradoPor);
    if(d.segurando) soltar(J, d);
    d.derrubadoDur = d.derrubado = dur; d.quedas++; d.ataque = null; d.vx = d.vy = 0; d.linha = 'frente';
  }
  function fecharAperto(J, venceu){
    const a = J.aperto; if(!a) return;
    J.aperto = null; J._apertoEm = J.t + APERTO.folga;
    const l = a.l, r = a.rival;
    if(a.tipo === 'pano'){ if(a.F && a.F.puxada){ if(venceu) a.F.puxada.venceu = l.lado; else a.F.puxada.fraco = l.lado; a.F.puxada.ate = J.t; } return; }
    if(a.tipo === 'soltar'){
      if(l.seguradoPor) soltar(J, l.seguradoPor);
      if(venceu){ if(r && r.vivo){ r.caiuDe = l; aoChao(J, r, 1.6); } l.cdBater = J.t; aviso(J, _t('SE SOLTOU!'), '#7fc2a0'); }
    } else if(a.tipo === 'levantar'){
      if(venceu){ l.noChao = false; l.derrubado = Math.min(l.derrubado, 0.25); l.cdBater = J.t + 0.25; aviso(J, _t('DE PÉ!'), '#7fc2a0'); }
    } else {
      if(l.segurando) soltar(J, l);
      if(!r || !r.vivo) return;
      if(venceu){ r.caiuDe = l; tombo(J, l, r); derrubar(J, r); aviso(J, _t('DERRUBOU!'), '#7fc2a0'); }
      else { /* escapou: empurra o presidente e abre um passo */
        r.cdBater = J.t; l.cdBater = J.t + 0.6; l.apanhou = 0.35; l.tremor = 4; aviso(J, _t('Ele escapou'), '#d9705f'); }
    }
  }
  function passoAperto(J){
    const a = J.aperto; if(!a) return;
    const l = a.l;
    if(!l.vivo || l.fugindo || J.fase !== 'ativo'){ if(l.segurando) soltar(J, l); J.aperto = null; return; }
    if(a.tipo === 'pano'){ if(!a.F || !a.F.puxada || l.puxando !== a.F){ J.aperto = null; return; } if(J.t >= a.ate) fecharAperto(J, false); return; }
    if(a.rival && !a.rival.vivo){ J.aperto = null; J._apertoEm = J.t + APERTO.folga; return; }
    if(a.tipo === 'soltar' && !l.seguradoPor){ J.aperto = null; J._apertoEm = J.t + APERTO.folga; return; }
    if(a.tipo === 'levantar' && !(l.derrubado > 0)){ J.aperto = null; J._apertoEm = J.t + APERTO.folga; return; }
    if(J.t >= a.ate) fecharAperto(J, false);
  }
  /* o rival que o golpe da mão pega agora: a barra dele fica marcada */
  function marcarAlvoDoLider(J){
    if(((J._quadro||0) % 4) !== 0) return;
    const l = J.discos.find(d=>d.lider && d.doJogador && d.vivo);
    J.alvoDoLider = J.aperto ? J.aperto.rival : l && !l.fugindo ? alvoDoJogador(J, l) : null;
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
    const meu = d.lider && d.doJogador && !comandosAtivos(J);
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
    if(b.lider && b.doJogador && abrirAperto(J, b, 'soltar', a)) a.seguraAte = J.aperto.ate + 0.1;
    else if(b.lider) aviso(J,_t('Te agarraram — o bonde solta'),'#d9705f');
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
      if(U.rng() < p){ atenderam++; d.chamado = J.t + (lado === ladoDoJogador(J) ? CHAMADO.dura : 5); if(J._viva && d.linha === 'retaguarda') d._voltaPraTras = true; d.linha = 'frente'; d.hostil = Math.max(d.hostil, 3); d.respirou = false; }
    }
    const outro = OUTRO_LADO[lado];
    const inimigosVista = J.discos.filter(d=>d.lado===outro && d.vivo && !d.fugindo && U.dist(d.x,d.y,quem.x,quem.y) < 300).length;
    const recuou = atenderam + 1 > inimigosVista && inimigosVista > 0;
    /* (na briga em bloco quem cede recua junto e de frente, de guarda alta: virar as costas
       2,5 s a cada chamado decidia a briga sozinho — 0 de 10 na praça, medido em 22/12/2026) */
    const O = J.onda;
    if(recuou && J._viva && O && O.L && !J.aparta){ if(O.fase !== 'abre'){ abrirOnda(J, outro); O.aperta = true; } }
    else if(recuou) J.recuoChamado[outro] = J.t + 2.5;
    const nosso = lado === ladoDoJogador(J);
    if(nosso) aviso(J, recuou ? _t('CHAMOU! {n} atenderam · o rival recua', {n:atenderam})
                              : _t('CHAMOU! {n} atenderam', {n:atenderam}), recuou ? '#7fc2a0' : '#f0d68a');
    else aviso(J, recuou ? _t('O rival chamou — recua um pouco') : _t('O rival chamou'), '#d9705f');
    logar(J, nosso ? _t('Chamou: {n} de {total} atenderam.', {n:atenderam, total:meus.length-1}) : _t('O rival chamou o bonde dele.'), nosso ? 'r' : 'pm');
    return {atenderam, recuou};
  }
  /* PARTIR PRA CIMA NO COMEÇO DA CENA (dono, 18/11/2026: "O boneco já avança pra cima do rival logo no início da cena"):
     com o rival longe, o líder anda sozinho (`rumoDaPartida`) até encostar ou até o jogador mexer no direcional, e o bonde
     vem na formação. Nada de botão: a cena já começa andando. */
  const LONGE_PRA_PARTIR = 300;
  function inimigoMaisPerto(J, l){
    let melhor = null, md = Infinity;
    for(const o of J.discos){ if(!o.vivo || o.fugindo || o.preso || o.entrando || o.tocaia || !inimigos(l.lado, o.lado)) continue;
      const q = U.dist2(l.x, l.y, o.x, o.y); if(q < md){ md = q; melhor = o; } }
    return melhor ? {o:melhor, d:Math.sqrt(md)} : null;
  }
  function podePartir(J){
    if(!J || J.fase !== 'ativo' || J.reuniao || J.recuando || J.partindo) return false;
    const l = J.discos.find(d=>d.lider && d.vivo && d.doJogador);
    if(!l || l.fugindo || l.entrando) return false;
    const m = inimigoMaisPerto(J, l);
    return !!m && m.d > LONGE_PRA_PARTIR;
  }
  function partir(J){
    if(!podePartir(J)) return false;
    J.partindo = {desde:J.t};
    for(const d of J.discos) if(d.doJogador && d.vivo && !d.lider){ d.linha = d.linha === 'retaguarda' ? d.linha : 'frente'; d.hostil = Math.max(d.hostil||0, 2); }
    logar(J, _t('O bonde partiu pra cima.'), 'r');
    return true;
  }
  function rumoDaPartida(J, l){
    const m = inimigoMaisPerto(J, l);
    if(!m || m.d < 110 || J.recuando || J.fase !== 'ativo'){ J.partindo = null; return null; }
    const o = m.o;
    if(!A.atravessaGrade(l.x, l.y, o.x, o.y, J.grades) && passagemLivre(l.x, l.y, o.x, o.y)) return {x:o.x - l.x, y:o.y - l.y};
    const qx = Math.round(o.x/64)*64, qy = Math.round(o.y/64)*64, c0 = J._campoPartida;
    let campo = c0 && c0.qx === qx && c0.qy === qy && c0.v === J.versaoGrades ? c0.campo : null;
    if(!campo){ let px = qx, py = qy; if(!A.caminhavel(px, py)){ const q = A.pontoLivreMaisProximo(o.x, o.y, 7); px = q.x; py = q.y; }
      campo = A.criarCampo(px, py, A.celulasDeGrades(J.grades)); J._campoPartida = {qx, qy, v:J.versaoGrades, campo}; }
    const c = campo.passo(l.x, l.y);
    if(c.semRota || !(c.dx || c.dy)){ J.partindo = null; return null; }
    return {x:c.dx, y:c.dy};
  }
  /* =======================================================
     OS TRÊS COMANDOS (dono, 23/11/2026: "e se a dinamica da briga virar
     algo que só tem tres botoes: pra cima, segura e corre? fica algo que
     eu não controlo, igual football manager, eu só planejo tudo e assisto
     dando os comandos com os botões")
     Nas brigas — rua, praça, arredores, estádio, a invasão na marra e a
     briga da festa — o presidente não anda no teclado: vai sozinho, bate
     sozinho em quem estiver ao alcance, e o bonde inteiro segue a ordem
     do momento:
       · PRA CIMA — o presidente anda até o rival mais perto, pelo caminho
         (grade no meio, ele vai nela e o bonde quebra); o bonde massacra e
         os nossos braços tacam pedra — e bomba quando o rival junta gente;
       · SEGURA — o presidente para onde está; o bonde fecha em volta da
         faixa e de quem caiu (a postura Proteger), só bate em quem chega,
         e os braços tacam pedra de longe;
       · CORRE — o bonde inteiro corre junto, pela MESMA saída (a que o
         presidente pegaria). Não tem volta.
     Com a PM no meio ninguém anda pra cima dela: cada lado fica do seu,
     provocando e tacando pedra, e quem está em PRA CIMA procura o vão do
     cordão (`acharBrecha`). O assalto e a invasão furtiva continuam no
     controle do líder (decisão do dono).
     ======================================================= */
  const COMANDOS = ['pracima', 'segura', 'corre'];
  function comandosAtivos(J){
    return !!(J && J.comandos && !J.reuniao && !J.assistir && !(J.festaAniv && !J.brigaFesta));
  }
  /* a ordem com que a cena abre: na rua a briga já é o motivo de estar ali
     (o bonde parte pra cima, como antes); nos arredores, na arquibancada e
     na noite de paz, segura — partir é decisão do jogador */
  function comandoInicial(J){
    if(J.paz) return 'segura';
    if(D.marchaAoInimigo) return (D.marchaAoInimigo === true || D.marchaAoInimigo === J.ladoNosso) ? 'pracima' : 'segura';
    if(!D.id || D.id === 'arredores' || /^estadio/.test(D.id) || D.assentos) return 'segura';
    return 'pracima';
  }
  function darComando(J, c){
    if(!comandosAtivos(J) || J.fase !== 'ativo' || !COMANDOS.includes(c)) return false;
    /* (na espera do bote e na descida do ônibus, Pra cima é o sinal) */
    if(c === 'pracima' && J.t > 0){
      if(J.bote && J.bote.fase === 'espera' && J.bote.forma !== 'tocaia') return soltarBote(J);
      if(J.descida && !J.descida.livre){ J.descida.solta = true; return true; }
    }
    /* correr não tem volta: o bonde já virou as costas */
    if(J.comando === 'corre' || emFuga(J) || J.debandou[ladoDoJogador(J)] || c === J.comando) return false;
    J.comando = c; J.comandoEm = J.t;
    J.recuando = false; J.partindo = null;
    const meus = J.discos.filter(d => d.doJogador && d.vivo && !d.lider);
    if(c === 'pracima'){
      J.postura = 'massacrar';
      J.paz = false;
      repartirCacadores(J);
      for(const d of meus){ d.hostil = Math.max(d.hostil || 0, 2); d.respirou = false; }
      aviso(J, _t('PRA CIMA!'), '#f0d68a');
      logar(J, _t('Ordem: pra cima.'), 'r');
    } else if(c === 'segura'){
      J.postura = 'proteger';
      repartirCacadores(J);
      aviso(J, _t('SEGURA!'), '#7fc2a0');
      logar(J, _t('Ordem: segura — o bonde fecha e só responde.'), 'r');
    } else {
      /* a saída do bonde é uma só: a que o presidente pegaria */
      const l = J.discos.find(d => d.lider && d.vivo && d.doJogador);
      J.fugaBloco = null;
      const r = l ? rotaDeFuga(J, l) : null;
      if(r && r.campo) J.fugaBloco = {destino:r.destino, campo:r.campo, chave:r.chave};
      mandarFugir(J);
    }
    return true;
  }
  /* o presidente no piloto: pra onde ele anda agora (nada: fica parado) */
  function pilotarLider(J, l){
    l._provocando = false;
    if(l.tocaia || l.firma || l.surpreso > J.t) return null;
    const ap = J.aparta;
    /* A PM NO MEIO: cada um do seu lado, de frente pra linha, provocando */
    if(ap && ap.meio && separado(J, l)){
      const mp = ap.meio, sg = l.lado === 'mandante' ? 1 : -1;
      const jaFoi = ((l.x - mp.x)*mp.nx + (l.y - mp.y)*mp.ny) * sg;
      if(jaFoi < (J.comando === 'pracima' ? 100 : APARTA.dist) + (ap.abre || 0)) return {x:sg*mp.nx, y:sg*mp.ny};
      l._provocando = true;
      if(!l.ataque) l.viraPara = Math.atan2(mp.x - l.x, mp.y - l.y);
      return null;
    }
    const m = inimigoMaisPerto(J, l);
    l.passoDeLuta = -9;
    const olha = o => { l.passoDeLuta = J.t; l._olha = o; if(l.viraPara == null && !l.ataque) l.viraPara = rumoPara(l, o); };
    const bl = m && passoDoBloco(J, l);
    if(bl){ l._luta = null; olha(m.o); return bl.vel ? {x:bl.dx, y:bl.dy, fator:bl.vel, olha:m.o} : null; }
    if(m && J._viva && m.d < LUTA.raio && (J.comando === 'pracima' || m.d < 45) && visadaLivre(l.x, l.y, m.o.x, m.o.y)){
      const p = passoDaLuta(J, l, m.o, m.d || 1); olha(m.o);
      const dx = p.x - l.x, dy = p.y - l.y;
      return p.vel && hyp(dx,dy) > 1 ? {x:dx, y:dy, fator:p.vel, olha:m.o} : null;
    }
    if(J.comando !== 'pracima'){
      if(m && m.d < 260 && l.viraPara == null && !l.ataque) l.viraPara = rumoPara(l, m.o);
      return null;
    }
    if(!m) return null;
    const o = m.o;
    /* no contato, para: quem bate é `iaLuta`, como em todo disco */
    if(m.d < alcanceDe(l, o)*1.05){ if(l.viraPara == null && !l.ataque) l.viraPara = rumoPara(l, o); return null; }
    let ax = o.x, ay = o.y;
    const vb = viaBrecha(J, l, ax, ay); if(vb){ ax = vb[0]; ay = vb[1]; }
    /* não vai sozinho na frente: com o bonde muito atrás, espera ele chegar */
    let sx = 0, sy = 0, n = 0;
    for(const d of J.discos) if(d.doJogador && d.vivo && !d.lider && !d.fugindo){ sx += d.x; sy += d.y; n++; }
    const atras = n ? U.dist(l.x, l.y, sx/n, sy/n) : 0;
    const fator = m.d < 150 ? 1 : atras > 170 ? 0.55 : atras > 115 ? 0.85 : 1;
    if(!A.atravessaGrade(l.x, l.y, ax, ay, J.grades) && passagemLivre(l.x, l.y, ax, ay)) return {x:ax - l.x, y:ay - l.y, fator};
    /* pelo caminho, com as grades de pé; sem rota, pelo caminho sem elas:
       ele vai na grade, e quem encosta nela quebra (`contatos`) */
    const qx = Math.round(ax/64)*64, qy = Math.round(ay/64)*64, c0 = J._campoCmd;
    let campo = c0 && c0.qx === qx && c0.qy === qy && c0.v === J.versaoGrades ? c0.campo : null;
    if(!campo){
      let px = qx, py = qy;
      if(!A.caminhavel(px, py)){ const q = A.pontoLivreMaisProximo(ax, ay, 7); px = q.x; py = q.y; }
      campo = A.criarCampo(px, py, A.celulasDeGrades(J.grades));
      if(campo.passo(l.x, l.y).semRota) campo = A.criarCampo(px, py, null);
      J._campoCmd = {qx, qy, v:J.versaoGrades, campo};
    }
    const c = campo.passo(l.x, l.y);
    if(c.semRota || !(c.dx || c.dy)) return {x:ax - l.x, y:ay - l.y, fator};
    return {x:c.dx, y:c.dy, fator};
  }
  /* QUEM ESTÁ GANHANDO (a barra de cima, nos três comandos): de −1 (eles
     por cima) a +1 (nós). A conta é a fração de cada lado que ainda está
     de pé na briga — o bonde de 30 que perdeu 5 está melhor que o de 10
     que perdeu 5 —, mais a faixa tomada e quem correu */
  function balancaDaBriga(J){
    const eu = ladoDoJogador(J), ele = OUTRO_LADO[eu];
    const pe = {mandante:0, visitante:0};
    for(const d of J.discos)
      if(d.vivo && !d.fugindo && !d.sumiu && !(J.festaAniv && d.guarda)) pe[d.lado]++;
    if(J.aBordo) pe[eu] += J.aBordo.length;
    const fr = l => Math.min(1, pe[l] / Math.max(1, J.total[l] || 0));
    let s = (fr(eu) - fr(ele)) * 1.5;
    for(const F of (J.faixas || [])) if(F.estado === 'tomada') s += F.lado === eu ? -0.3 : 0.3;
    if(J.debandou[ele]) s += 0.35;
    if(J.debandou[eu]) s -= 0.35;
    return U.limitar(s, -1, 1);
  }
  /* o meio da briga, pra câmera: entre o presidente e o rival mais perto */
  function frenteDaBriga(J){
    const l = J.discos.find(d => d.lider && d.vivo && d.doJogador);
    if(!l) return null;
    const m = inimigoMaisPerto(J, l);
    if(m && m.d < 420) return {x:(l.x + m.o.x)/2, y:(l.y + m.o.y)/2};
    return {x:l.x, y:l.y};
  }
  function iaChamar(J){
    const ladoIA = OUTRO_LADO[ladoDoJogador(J)];
    /* em bloco: quem atendeu ao chamado volta pro fundo quando ele acaba (ficava na frente até o fim, e em lugar
       aberto o rival cercava o nosso lado), e o rival só chama depois de a briga pegar, não na chegada */
    if(J._viva){
      for(const d of J.discos) if(d._voltaPraTras && d.chamado < J.t){ d._voltaPraTras = false; if(d.vivo && !d.fugindo && !(d.inimigoPerto < 40)) d.linha = 'retaguarda'; }
      if(!J._contatoEm){ J._iaChamaEm = J.t + U.entre(6, 10); return; }
    }
    if(J.t < (J._iaChamaEm||8)) return;
    J._iaChamaEm = J.t + U.entre(4, 7);
    const deles = J.discos.filter(d=>d.lado===ladoIA && d.vivo && !d.fugindo);
    const nossos = J.discos.filter(d=>d.lado!==ladoIA && d.vivo && !d.fugindo);
    if(!deles.length || !deles.some(d=>d.hostil>0)) return;
    const moral = deles.reduce((a,d)=>a+(d.moral||12),0)/deles.length;
    if(deles.length >= nossos.length*0.8 && moral >= 9 && U.rng() < 0.6) chamar(J, ladoIA);
  }

  function acertar(J,a,b){
    /* (a mão entre os dois lados: é o que a linha da PM mede pra fechar a cena separada) */
    if(a.lado !== b.lado) marcarFoco(J, b.x, b.y);
    const chute = !!(a.ataque && a.ataque.tipo==='chute');
    const joelhada = !!(a.ataque && a.ataque.tipo==='joelhada');
    /* no chão não se defende — e quem apanha no chão fica lá */
    if(b.derrubado>0){
      b.hp -= Math.max(1,(a.forca*U.entre(0.8,1.2))-b.defesa*0.5)*P.dano*0.55*2.6*(J.aperto && J.aperto.l===b ? 0.4 : 1);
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
                 *(joelhada?1.5:1)*(b.seguradoPor?1.8:1)*(b.segurando?1.3:1)*(b.cercado && !b.gargalo?1.3:1)*(a.chamado>J.t ? (a.doJogador ? CHAMADO.bate : 1.1) : 1)*(b.chamado>J.t && b.doJogador ? CHAMADO.leva : 1)*(a.ataque && a.ataque.meu ? MAO.dano : 1)*(guardando?0.8:1)
                 *(a.furia>J.t?1.15:1)*(b.surpreso>J.t?1.3:1)*(J.bote && J.bote.pegou && cercados(J, a.lado) ? DIVIDIDO : 1)*(b.sangue>J.t?(D.sangue||0.75):1)*(b.gargalo?0.85:1)*(J.aperto && J.aperto.l===b ? 0.4 : 1);
    b.hp-=dano;
    som(J, chute || joelhada ? 'chute' : 'soco');
    if(chute && (a.lider || b.lider)) tremerCamera(J, 0.45);
    /* quem segura só larga com pancada grande (14+) */
    if(b.segurando && dano >= 14 && !(J.aperto && (J.aperto.l === b || J.aperto.rival === b))) soltar(J,b);
    b.tremor=Math.min(6,b.tremor+2.4); b.apanhou=0.35; levouDe(J, b, a);
    /* O CORPO SENTE (dono, 16/10/2026): o golpe empurra quem apanha pra
       trás — soco um passo curto, chute mais —, menos quem está preso
       num agarrão */
    if(!b.seguradoPor && !b.segurando){
      const q = U.dist(a.x,a.y,b.x,b.y)||1, k = (chute ? 9 : joelhada ? 0 : J._viva ? 6 : 4) * (b.hp>0 ? 1 : 1.5);
      if(k){ A.mover(b, (b.x-a.x)/q*k, (b.y-a.y)/q*k); A.barrarGrades(b,J.grades); }
    }
    /* o chute derruba de 50% a 75% das vezes (menos em quem tem defesa) */
    if(chute && b.hp>0 && U.rng() < U.limitar(0.75 - b.defesa/80, 0.5, 0.75)){
      if(b.seguradoPor) soltar(J, b.seguradoPor);
      if(b.segurando) soltar(J, b);
      b.derrubadoDur = b.derrubado = U.entre(QUEDA_MIN, QUEDA_MAX);
      b.quedas++; b.ataque=null; b.defendendo=0; b.esquivou=0; b.vx=b.vy=0;
      b.caiuDe = a; b.linha='frente'; atacado(J,b);
      if(b.lider && b.doJogador && J.t - Math.max(J._maoNoGolpe ?? -99, J._maoNoLider ?? -99) < 6 && abrirAperto(J, b, 'levantar'))
        b.derrubadoDur = b.derrubado = APERTO.levantar.dur + 0.1;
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
    if(b.hp<=0){ tombo(J,a,b); derrubar(J,b); if(a.ataque && a.ataque.meu && comandosAtivos(J)) presidenteDerrubou(J, a); }
    else if(a.lider && a.doJogador && a.ataque && a.ataque.meu && comandosAtivos(J) && !b.fugindo && !b.seguradoPor && !b.segurando && !a.seguradoPor &&
            b.hp < b.hpMax*0.45 && abrirAperto(J, a, 'derrubar', b)){
      a.segurando = b; b.seguradoPor = a; a.seguraAte = J.aperto.ate + 0.1; b.ataque = null; a.ataque = null; a.golpe = 0;
      a.rumo = rumoPara(a,b); b.viraPara = rumoPara(b,a);
    }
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
      if((d.cacaFaixa || d.cacaPeca) && d._alvoFaixa && d._alvoFaixa.vivo && !d._alvoFaixa.caido){
        const q = U.dist(d.x,d.y,d._alvoFaixa.x,d._alvoFaixa.y);
        if(q <= alcanceDe(d,d._alvoFaixa)*1.3){ perto = d._alvoFaixa; md = q; }
      }
      d.inimigoPerto = perto ? md : 999; d.aliadosPerto = aliados;
      /* (nos três comandos o presidente bate sozinho, como qualquer um) */
      if(d.lider && !comandosAtivos(J)) continue;
      /* (com a mão do jogador no BATER, ou num aperto, o presidente não bate sozinho) */
      if(d.lider && d.doJogador && (J.aperto || J.t - (J._maoNoGolpe ?? -99) < 2)) continue;
      if(d.fugindo || d.atordoado>0 || d.derrubado>0 || d.fugaBomba || d.entrando) continue;
      if(d.puxando) continue;
      if(!agressivo(J,d)) continue;
      if(maoNoBolso(J,d)) continue;
      /* RECUADO BATE DE COSTAS (correção do dono, 27/08/2026): recuar
         reposiciona, não desarma. O recuado não vai atrás de golpe —
         mas quem COLAR nele leva o soco normal. */
      if(recuando(J, d.lado) && !(perto && md <= alcanceDe(d,perto))) continue;
      /* A BRIGA EM BLOCO: a mão sai na hora de entrar; medindo, saindo ou recuando com o bonde, só responde a quem bateu */
      if(J._viva && d._luta && d._luta.f!=='entra' && J.t - d._luta.visto < 0.3 && !(d.apanhou>0) && !d.cercado && !d.segurando) continue;
      if(J._viva && J.onda && J.onda.fase==='abre' && naOnda(J,d) && !(d.apanhou>0) && !d.segurando) continue;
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
        if(d.golpesDados>0 && d.golpesDados % d.folego === 0 && !d.respirou && !(d.chamado > J.t) && !d.segurando && !J._viva){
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
          if(at.meu && a.filaGolpe){ a.filaGolpe=false; a.cdBater=J.t; bater(J,a,null,true); }
        }
      }
      if(a.fugindo||a.atordoado>0||a.derrubado>0||a.fugaBomba) continue;
      if(recuando(J, a.lado)) continue;

      const bate = agressivo(J,a);
      if(bate || a.entrando || (J.furtiva && !J.acordou && a.lado==='visitante')) for(const g of A.modulosPerto(J.grades, a.x, a.y)){
        const al=a.r+g.meia+4, gx=g.x-a.x; if(gx>al || gx<-al) continue;
        if(g.hp<=0 || g.tipo==='fila') continue;   // fila não quebra
        if(U.dist(g.x,g.y,a.x,a.y)>al) continue;
        g.hp-=a.forca*P.dano*dt*1.6;
        g.tremor=Math.min(5,g.tremor+0.5); a.hostil=3.5;
        /* a porta da sede que não cede na mão: quem tem bomba manda uma
           (`bombaNaPorta`: um de trás joga, quem bate sai de perto) */
        if(g.porta && g.hp>0) bombaNaPorta(J, g, a, dt);
        /* arrombar porta de madrugada faz barulho */
        if(J.furtiva) J.barulho += dt*5;
        if(g.hp<=0){
          g.hp=0; J.versaoGrades++;
          /* (a porta da sede não é cordão de PM: não chama a tropa) */
          if(g.porta) logar(J,_t('Arrombaram a porta: {nome}.', {nome:g.nome||''}),'pm');
          else {
            J.alerta=Math.min(100,J.alerta+13);
            logar(J,_t('Um módulo da grade foi ao chão.'),'pm');
            romperCordao(J);
          }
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
    abaloDaQueda(J, d); sentirQueda(J, d); som(J, 'queda');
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
  /* A POLÍCIA APARTA (dono, 14/11/2026: "quando a polícia chega na briga, as
     torcidas tendem a se apartar e ficarem longes uma da outra, e os
     policiais que chegam tentam ficar no meio tentando controlar pra que não
     briguem. Se a situação apaziguar e parar de ter hostilidade, encerra a
     cena"). O reforço (a viatura, ou os PMs a pé dentro do setor) não entra
     mais em carga: faz uma linha no meio, entre o centro de um lado e o do
     outro (`J.aparta.meio`), e bate de cassetete só em quem chega nela
     procurando briga. Quem não é do bonde do jogador se afasta da linha até
     `dist` px do lado dele e fica; o bonde do jogador larga a caça e volta
     pra formação — quem decide se a briga continua é o presidente: enquanto
     ele bate (`J._liderHostil`), os dois lados brigam como sempre. Passados
     `calma` segundos sem ninguém hostil (a hostilidade de cada um dura 3 s
     depois do último golpe), a cena fecha: "a polícia apartou a briga".
     Nos arredores não vale: lá a cena acaba no portão. */
  const APARTA = {dist:150, calma:5, vao:44, pmsMin:3, pmsMax:12, porPm:50,
                  /* (os três comandos) a distância de quem fica na ponta: o braço mais perto, pra pedra chegar do outro lado */
                  pontaBraco:60, pontaFrente:95,
                  /* A DISPERSÃO (dono, 22/12/2026: a PM "dispersa mais" com efeito moral, e a briga encerra quando não há mais
                     distância pra arremessar; no lugar dos 35 s de 23/11). `segura`: o tempo da pedrada por cima da linha antes
                     de ela avançar; `abre`: px por segundo que cada lado cede; `gas`: o intervalo do efeito moral; `bombas`: quantas
                     no mínimo e no `maximo`; `alem`: o quanto os mais perto dos dois lados passam do alcance do braço (a bomba, que vai mais
                     longe que a pedra); `teto`: sem espaço pra afastar mais, fecha assim mesmo */
                  segura:9, abre:8, gas:3.2, bombas:3, maximo:6, alem:20, teto:26, metade:320};
  /* QUANDO A VIATURA É CHAMADA (dono, 22/12/2026: a PM entra "quando a briga demora ou tem ferido demais"): `dura`
     segundos de soco, ou `feridos` de cada cem no chão (e no mínimo `minimo`). Era já no primeiro caído */
  const CHAMA_PM = {dura:16, feridos:0.12, minimo:4, de:10, ate:16};      // e de `de` a `ate` segundos pra chegar
  function brigaEscalou(J){
    const total = (J.total.mandante||0) + (J.total.visitante||0);
    if(J.caidos.mandante + J.caidos.visitante >= Math.max(Math.min(CHAMA_PM.minimo, total), total*CHAMA_PM.feridos)) return true;
    return !!J._socoEm && J.t - J._socoEm >= CHAMA_PM.dura - (J._chamaAntes||0) && J.t - J._contatoEm < 3;
  }
  /* a linha de parede a parede: até onde dá pra andar, dos dois lados do meio (em campo aberto, até `metade`) */
  function larguraDaLinha(mp){
    const r = A.raioMalha(8), vai = sg => {
      let t = 0; while(t < APARTA.metade && A.livrePara(mp.x - mp.ny*sg*(t+13), mp.y + mp.nx*sg*(t+13), r)) t += 13;
      return t; };
    return {de:-vai(-1), ate:vai(1)};
  }
  /* o eixo dos dois lados: na briga em bloco, o que ela vinha medindo (no bolo, a conta das frentes não tem direção) */
  function meioDaBriga(J){
    let cm = centroDoInimigo(J, 'visitante'), cv = centroDoInimigo(J, 'mandante');
    /* (nos três comandos a linha fica entre as FRENTES, não entre os
       centros: o bonde mais espalhado tinha o centro mais longe, a
       linha andava pro lado dele, ele recuava de novo — e a PM ia
       empurrando um lado até a parede) */
    if(J.comandos && cm && cv){ const fm = frenteDoLado(J, 'mandante', cv), fv = frenteDoLado(J, 'visitante', cm); if(fm && fv){ cm = fm; cv = fv; } }
    if(!cm || !cv) return null;
    const q = hyp(cm.x - cv.x, cm.y - cv.y) || 1, O = J.onda;
    const m = {x:(cm.x + cv.x)/2, y:(cm.y + cv.y)/2, nx:(cm.x - cv.x)/q, ny:(cm.y - cv.y)/q};
    if(J.comandos){
      if(O && O.ex != null){ m.nx = -O.ex; m.ny = -O.ey; }
      const e = eixoComEspaco(m.x, m.y, -m.nx, -m.ny, O && O.e0); m.nx = -e.x; m.ny = -e.y;
    }
    return m;
  }
  /* A PM DISPERSA (nos três comandos, com a linha formada): a linha vira duas, cada uma leva um lado; o efeito moral cai
     na frente deles, alternando; e quando nada mais alcança o outro lado, a cena fecha */
  function dispersar(J, ap, vivos){
    /* (com um lado já correndo não há o que separar: a cena acaba pela fuga, como sempre) */
    if((J.debandou.mandante || J.debandou.visitante) && J.t - ap.desde < 45) return;
    const socou = J.t - (J._contatoEm||-9) < 2;
    if(ap.fase !== 'dispersa'){
      if(J.t - ap.quietoDesde < APARTA.segura) return;
      ap.fase = 'dispersa'; ap.dispersaEm = J.t; ap.abre = 0; ap.gasEm = J.t; ap.gasLado = balancaDaBriga(J) >= 0 ? ladoDoJogador(J) : OUTRO_LADO[ladoDoJogador(J)];
      aviso(J, _t('A PM vai dispersar os dois lados'), '#5fa87d'); logar(J, _t('A PM vai dispersar os dois lados.'), 'pm'); som(J, 'apito');
    }
    if(!socou) ap.abre = Math.min(APARTA.metade, ap.abre + APARTA.abre*0.5);
    ap.vaoDosLados = vaoEntreLados(J, ap.meio);
    const mp = ap.meio, fm = frenteDoLado(J, 'mandante', mp), fv = frenteDoLado(J, 'visitante', mp);
    if(fm && fv){
      if(J.t >= ap.gasEm && vivos.length && (ap.gases||0) < APARTA.maximo){
        const lado = ap.gasLado, f = lado === 'mandante' ? fm : fv, sg = lado === 'mandante' ? 1 : -1;
        /* (um passo antes da frente: a nuvem empurra pra trás, e não pro outro lado) */
        const x = f.x - sg*mp.nx*26, y = f.y - sg*mp.ny*26;
        let de = null, md = 1e9;
        for(const p of vivos){ if(p.caido || p.atordoado > 0) continue; const q = U.dist(p.x, p.y, x, y); if(q < md){ md = q; de = p; } }
        if(de && md < GAS.alcance) { jogarGas(J, de, x, y); ap.gases = (ap.gases||0) + 1; }
        ap.gasLado = OUTRO_LADO[lado]; ap.gasEm = J.t + APARTA.gas;
      }
    }
    if(J.entrando || emFuga(J) || socou) return;
    const longe = !fm || !fv || (ap.vaoDosLados >= P.alcanceBomba + APARTA.alem && (ap.gases||0) >= (J.viatura.duplas ? 2 : APARTA.bombas));
    if(!longe) ap.longeDesde = null; else if(ap.longeDesde == null) ap.longeDesde = J.t;
    if((longe && J.t - ap.longeDesde >= 1.5) || J.t - ap.dispersaEm >= APARTA.teto) encerrarSeparada(J);
  }
  /* a distância, através da linha, entre os mais perto de cada lado */
  function vaoEntreLados(J, mp){
    const v = {mandante:[], visitante:[]};
    for(const d of J.discos) if(d.vivo && !d.sumiu && !d.fugindo && !(d.derrubado > 0) && v[d.lado]) v[d.lado].push(((d.x - mp.x)*mp.nx + (d.y - mp.y)*mp.ny) * (d.lado === 'mandante' ? 1 : -1));
    const perto = l => { const a = v[l].sort((x, y) => x - y); return a.length ? a[Math.floor((a.length-1)*0.2)] : 999; };   // (um ou outro preso num canto não segura a cena)
    return perto('mandante') + perto('visitante');
  }
  function jogarGas(J, de, x, y){
    /* (o braço arma, e a lata sai no meio do arremesso) */
    const sai = J.t + 0.28;
    J.gases.push({x, y, ox:de.x, oy:de.y, r:GAS.raio, nasce:sai, estoura:sai + GAS.pavio, ate:sai + GAS.pavio + GAS.dura, estourou:false});
    de.arremesso = {t:0.55}; de.rumo = Math.atan2(x - de.x, y - de.y); J.cdGas = J.t + GAS.cd; J.gasJogados = (J.gasJogados || 0) + 1;
  }
  const apartaVale = () => !fugaPelaEntrada() && !D.semApartar;
  /* =======================================================
     A PM CHEGA DE DOIS EM DOIS (dono, 23/12/2026: "A mecânica da polícia
     deve ser menos robotizada chegando dois policiais por vez, de alguma
     borda do mapa, arremessando bomba pra controlar"). Nos três comandos
     a guarnição não aparece mais inteira num ponto só: cada dupla entra
     correndo por uma borda, para a uma distância de arremesso, um dos dois
     joga o efeito moral na confusão, e aí os dois vão pro meio. A
     separação (`J.aparta`) só começa quando a primeira bomba estoura.
       `entre`: os segundos entre uma dupla e a seguinte; `joga`: a que
       distância da briga ela para; `teto`: o máximo correndo; `perto`: o
       caminho mínimo da borda até a briga (não brota em cima dela);
       `corrida`: ela é chamada esse tanto antes, pra bomba cair na hora em que a viatura chegava */
  const DUPLA = {entre:[1.6, 4.4], vel:118, joga:[150, 230], teto:18, perto:300, minimo:3, erro:22, corrida:6};
  /* o campo de rota de quem empacou, dividido por quem vai pro mesmo canto (criar um por policial pesava) */
  function voltaDaPM(J, x, y){
    const q = A.pontoLivreMaisProximo(x, y, 12), L = J._voltasPM || (J._voltasPM = []);
    let v = L.find(o => o.ver === J.versaoGrades && U.dist2(o.x, o.y, q.x, q.y) < 60*60);
    if(!v){ v = {x:q.x, y:q.y, ver:J.versaoGrades, campo:A.criarCampo(q.x, q.y, A.celulasDeGrades(J.grades))}; L.push(v); if(L.length > 10) L.shift(); }
    return {x:v.x, y:v.y, campo:v.campo, ate:J.t + 5};
  }
  function campoDaPM(J, G, c){
    G.x = c.x; G.y = c.y; G.campoEm = J.t + 2.5;
    G.campo = A.criarCampo(c.x, c.y, A.celulasDeGrades(J.grades));
  }
  /* as bordas por onde dá pra chegar na briga, com o tamanho do caminho */
  function bordasDaPM(G, reserva){
    const CEL = A.CEL, COLS = A.COLS, os = [];
    const poe = l => { for(const s of l){
      if(!s) continue;
      const q = A.pontoLivreMaisProximo(s.x, s.y, 12), v = G.campo.dist && G.campo.dist[Math.floor(q.y/CEL)*COLS + Math.floor(q.x/CEL)];
      if(v === undefined || v === Infinity || os.some(o => U.dist2(o.x, o.y, q.x, q.y) < 60*60)) continue;
      os.push({x:q.x, y:q.y, longe:v*CEL});
    } };
    poe([].concat(D.tropaEm || [], A.fugas || []));
    if(os.length < 2) poe([].concat(D.pmPostos || [], D.spawns || []));
    if(!os.length) return [{x:reserva.x, y:reserva.y, longe:0}];
    os.sort((a, b) => a.longe - b.longe);
    const bons = os.filter(o => o.longe >= DUPLA.perto);
    if(!bons.length) return os.slice(-1);
    /* (a borda do outro lado do mundo deixava a dupla chegar com a briga acabada) */
    const ate = Math.max(900, bons[0].longe*1.6);
    return bons.filter(o => o.longe <= ate);
  }
  function chamarDuplas(J, v, quantas, c){
    const G = v.duplas = {lista:[], faltam:quantas, total:quantas, proxEm:J.t, ultima:null};
    campoDaPM(J, G, c);
    G.bordas = v.rota ? [{x:v.x, y:v.y, longe:0}] : bordasDaPM(G, v);
  }
  function entraDupla(J, v, G){
    /* nunca duas seguidas pela mesma borda, e de preferência por uma que ainda não foi usada */
    let ops = G.bordas.filter(b => b !== G.ultima); if(!ops.length) ops = G.bordas;
    const menos = Math.min(...ops.map(b => b.vezes||0)); ops = ops.filter(b => (b.vezes||0) === menos);
    /* (a primeira vem por uma das duas mais perto: é ela que começa a separar) */
    const b = ops[Math.floor(U.rng()*(G.lista.length ? ops.length : Math.min(2, ops.length)))]; b.vezes = (b.vezes||0) + 1; G.ultima = b;
    const du = {fase:'vem', desde:J.t, joga:U.entre(DUPLA.joga[0], DUPLA.joga[1]), giro:U.entre(0, 7), n:U.entre(16, 36)*(G.lista.length % 2 ? 1 : -1), t:U.entre(-9, 9), torta:U.entre(-14, 14), pms:[]};
    for(let i = 0; i < 2; i++){
      const q = A.pontoLivreMaisProximo(b.x + U.entre(-14, 14), b.y + (i ? 16 : -16), 10), pm = new Policial(q);
      pm.daViatura = true; pm.dupla = du; pm.ritmo = i ? U.entre(0.88, 0.95) : 1;
      J.policiais.push(pm); du.pms.push(pm);
    }
    G.lista.push(du); G.faltam--; G.proxEm = J.t + U.entre(DUPLA.entre[0], DUPLA.entre[1]); v.pms = (v.pms||0) + 2;
  }
  /* onde a bomba da dupla cai: no bolo, se estão se pegando; separados, na frente de quem está mais em cima da linha */
  function alvoDaDupla(J, G, de){
    const ap = J.aparta, mp = ap && ap.meio;
    if(mp && J.t - (J._contatoEm||-9) >= 2){
      const fm = frenteDoLado(J, 'mandante', mp), fv = frenteDoLado(J, 'visitante', mp);
      const perto = f => f ? Math.abs((f.x - mp.x)*mp.nx + (f.y - mp.y)*mp.ny) : 1e9;
      const f = perto(fm) <= perto(fv) ? fm : fv, sg = f === fm ? 1 : -1;
      return f && {x:f.x - sg*mp.nx*26, y:f.y - sg*mp.ny*26};
    }
    let alvo = null, nota = 0;
    for(const d of J.discos){
      if(!procurandoConflito(J, d) || U.dist(d.x, d.y, de.x, de.y) > GAS.alcance) continue;
      let n = 0; for(const o of porPerto(J, d.x, d.y, GAS.raio)) if(procurandoConflito(J, o)) n++;
      if(n > nota){ nota = n; alvo = d; }
    }
    return alvo || (U.dist(G.x, G.y, de.x, de.y) < GAS.alcance ? G : null);
  }
  function passoDuplas(J, v){
    const G = v.duplas;
    if(!G || J.fase !== 'ativo') return;
    const correndo = J.debandou.mandante || J.debandou.visitante;
    /* (com um lado já correndo, quem está na rua termina; ninguém mais entra) */
    if(G.faltam > 0 && !correndo && J.t >= G.proxEm) entraDupla(J, v, G);
    if(J.t >= G.campoEm && G.lista.some(d => d.fase === 'vem')){
      const c = (J.aparta && J.aparta.meio) || centroDaBriga(J);
      if(c && U.dist(c.x, c.y, G.x, G.y) > 80) campoDaPM(J, G, c); else G.campoEm = J.t + 0.5;
    }
    for(const du of G.lista){
      if(du.fase === 'posto') continue;
      const os = du.pms.filter(p => p.vivo && !(p.atordoado > 0));
      if(!os.length) continue;
      if(du.fase === 'vem'){
        const p = os[0];
        if(U.dist(p.x, p.y, G.x, G.y) > du.joga && J.t - du.desde < DUPLA.teto) continue;
        du.fase = 'joga'; du.ate = J.t + 1.3;
        const a = alvoDaDupla(J, G, p);
        if(a) jogarGas(J, p, a.x + U.entre(-DUPLA.erro, DUPLA.erro), a.y + U.entre(-DUPLA.erro, DUPLA.erro));
      } else if(J.t >= du.ate){
        du.fase = 'posto'; for(const p of du.pms){ p.aparta = true; p.postoX = p.x; p.postoY = p.y; }
        if(!J.aparta){ J.aparta = {desde:J.t, calmoDesde:J.t, meio:null}; v.noMeio = true; }
        J._pmPensa = 0;
      }
    }
  }
  /* COM A PM NO MEIO, A MÃO FICA NO BOLSO: só bate quem acabou de apanhar
     (legítima defesa) — e o bonde do jogador, se o presidente seguir
     batendo (`J._liderHostil`: é ele quem decide se a briga continua).
     Medido na praça, 50 × 55: sem isto os dois lados se afastavam trocando,
     e caíam mais 13 nos dez segundos depois de a viatura chegar. */
  /* (a trégua é dos dois lados ou de nenhum: enquanto o presidente bate, a
     rival briga como sempre — senão ela ficaria parada apanhando) */
  /* (nos três comandos o presidente é piloto automático: quem decide se a
     briga continua é a ordem e o vão no cordão, não o soco dele) */
  const tregua = J => !!J.aparta && (J.comandos || !J._liderHostil);
  function maoNoBolso(J, d){
    if(J.comandos ? !separado(J, d) : (!tregua(J) || d.lider)) return false;
    /* (o revide puxava outro revide, e com muita gente a troca não acabava mais: com a linha no meio, só um em cada três segundos) */
    if(J.comandos && J.t - J.aparta.desde > 3 && ((d._ord||0) + Math.floor(J.t)) % 3) return true;
    return !(d.apanhou > 0);
  }
  /* =======================================================
     A PM SEPARA DE VERDADE (dono, 23/11/2026: "A presença da polícia deve
     separar de verdade as torcidas e uma ir pra cada lado, tentando
     hostilidade ainda, se a policia der espaço, e arremessando bombas e
     pedras de longe"). Nos três comandos, com a linha da PM no meio:
       · os DOIS lados (o nosso também) recuam pro seu lado da linha e
         ficam ali, de frente, provocando; os braços ficam na ponta
         (`pontaBraco`) e seguem tacando pedra e bomba por cima da PM;
       · quem PRESSIONA (o nosso em PRA CIMA; o deles quando está maior)
         fica mais perto da linha e procura o VÃO: um trecho da linha sem
         PM firme no posto — entre dois PMs longe um do outro, ou na ponta
         da linha, se ali dá pra passar (`acharBrecha`). Achou, quem está
         perto do vão passa por ele e a briga volta ali; quem está do
         outro lado perto do vão se defende;
       · passados `segura` segundos sem ninguém se pegar na mão, ela DISPERSA
         (`dispersar`): afasta os dois com efeito moral, e quando o braço não
         alcança mais a cena fecha: "a polícia separou", e quem sai por cima
         é quem a barra diz (`balancaDaBriga`).
     ======================================================= */
  /* a frente de um lado: a média dos seus oito mais perto do centro do outro */
  function frenteDoLado(J, lado, alvo){
    const os = [];
    for(const d of J.discos) if(d.vivo && !d.sumiu && !d.fugindo && d.lado === lado) os.push([U.dist2(d.x, d.y, alvo.x, alvo.y), d]);
    if(!os.length) return null;
    os.sort((a, b) => a[0] - b[0]);
    const k = Math.min(8, os.length);
    let x = 0, y = 0;
    for(let i = 0; i < k; i++){ x += os[i][1].x; y += os[i][1].y; }
    return {x:x/k, y:y/k};
  }
  function ladoDaLinha(J, d){
    const mp = J.aparta && J.aparta.meio;
    if(!mp) return 0;
    return ((d.x - mp.x)*mp.nx + (d.y - mp.y)*mp.ny) * (d.lado === 'mandante' ? 1 : -1);
  }
  function naBrecha(J, d){
    const ap = J.aparta, b = ap && ap.brecha;
    /* quem já passou pro lado de lá está na briga, com ou sem vão */
    /* (com a linha fechada ele volta pro lado dele: ficava lá brigando, e a PM quase nunca separava) */
    if(ap && ap.meio && ladoDaLinha(J, d) < -14) return true;
    /* e quem está com um desses em cima se defende: um só que atravessava ficava batendo no meio do bonde parado, ninguém o
       derrubava, e cada soco dele zerava o relógio da PM — a briga não acabava (28/12/2026, 2 em 160 no Alfredo Jaconi) */
    if(ap && ap.meio){
      const o = d._vizinhos && d._vizinhos.perto;
      if(o && o.vivo && ladoDaLinha(J, o) < -14 && U.dist2(d.x, d.y, o.x, o.y) < 70*70) return true;
    }
    if(!b || !ap.pressiona) return false;
    if(ladoDaLinha(J, d) < -14) return true;
    const q = U.dist2(d.x, d.y, b.x, b.y);
    /* de quem pressiona, vão o presidente e a linha de frente (a
       retaguarda e os braços ficam do lado de cá); do outro lado, quem
       está perto do vão se defende */
    if(ap.pressiona[d.lado]) return (d.lider || d.linha === 'frente') && q < 170*170;
    return q < 140*140;
  }
  const separado = (J, d) => tregua(J) && !(J.comandos && naBrecha(J, d));
  /* o caminho até o alvo cruza a linha da PM longe do vão? vai pelo vão */
  function viaBrecha(J, d, ax, ay){
    const ap = J.aparta, mp = ap && ap.meio, b = ap && ap.brecha;
    if(!J.comandos || !mp || !b) return null;
    const s0 = (d.x - mp.x)*mp.nx + (d.y - mp.y)*mp.ny, s1 = (ax - mp.x)*mp.nx + (ay - mp.y)*mp.ny;
    if(s0*s1 > 0 || Math.abs(s0) < 14) return null;
    const k = s0/(s0 - s1), cx = d.x + (ax - d.x)*k, cy = d.y + (ay - d.y)*k;
    if(U.dist2(cx, cy, b.x, b.y) < 28*28) return null;
    return [b.x, b.y];
  }
  /* quem está empurrando a linha: o nosso lado na ordem PRA CIMA; o deles
     quando está bem maior (e não recuando) */
  function pressionaLinha(J, lado){
    if(lado === ladoDoJogador(J)) return J.comando === 'pracima';
    if(recuando(J, lado)) return false;
    const eles = dePe(J, lado), nos = dePe(J, OUTRO_LADO[lado]);
    return eles >= 3 && eles >= nos*1.15;
  }
  /* O VÃO: na linha (as coordenadas ao longo dela), os PMs firmes no posto;
     vão é onde dois vizinhos ficaram a mais de 52 px, ou a ponta da linha
     quando ali é chão livre (a rua mais larga que o cordão). O vão que já
     estava aberto continua sendo o mesmo enquanto existir, pra ninguém
     ficar indo e voltando entre dois */
  function acharBrecha(J, vivos){
    const ap = J.aparta, mp = ap.meio, tx = -mp.ny, ty = mp.nx;
    const ts = [];
    for(const p of vivos){
      if(!p.aparta || p.atordoado > 0 || p.caido) continue;
      if(U.dist(p.x, p.y, p.postoX, p.postoY) > 30) continue;
      ts.push((p.x - mp.x)*tx + (p.y - mp.y)*ty);
    }
    ts.sort((a, b) => a - b);
    const cands = [];
    if(!ts.length || ap.fase === 'dispersa') return null;
    else {
      for(let i = 1; i < ts.length; i++) if(ts[i] - ts[i-1] > (J.viatura.duplas ? 84 : 52)) cands.push((ts[i] + ts[i-1])/2);
      /* (a linha vai de parede a parede: a ponta só é vão se a PM não deu pra fechar a rua) */
      if(ap.larg && !ap.fechada){ if(ts[0] - ap.larg.de > 60) cands.push(ts[0] - 36); if(ap.larg.ate - ts[ts.length-1] > 60) cands.push(ts[ts.length - 1] + 36); }
    }
    const ok = [];
    for(const t of cands){
      if(Math.abs(t) > 280) continue;
      const x = mp.x + tx*t, y = mp.y + ty*t;
      if(!A.livrePara(x, y, A.raioMalha(8))) continue;
      ok.push({x, y, t});
    }
    if(!ok.length) return null;
    const v = ap.brecha;
    if(v){ const mesma = ok.find(c => U.dist2(c.x, c.y, v.x, v.y) < 50*50); if(mesma) return {x:mesma.x, y:mesma.y, desde:v.desde}; }
    ok.sort((a, b) => Math.abs(a.t) - Math.abs(b.t));
    return {x:ok[0].x, y:ok[0].y, desde:J.t};
  }
  /* o vão é curto e raro: 4 s aberto, no máximo dois por briga, e a PM fecha por 8 (ficava aberto metade do tempo, e com 30 ou 40
     de cada lado a briga seguia igual com a PM no meio) */
  function vaoDaLinha(J, ap, vivos){
    if(ap.brecha && J.t - ap.brecha.desde > 4){ ap.fechadoAte = J.t + 8; return null; }
    if(J.t < (ap.fechadoAte||0) || (!ap.brecha && (ap.vaos||0) >= 2)) return null;
    const antes = ap.brecha, b = acharBrecha(J, vivos);
    if(b && antes) b.desde = antes.desde;
    if(b && !antes) ap.vaos = (ap.vaos||0) + 1;
    return b;
  }
  function encerrarSeparada(J){
    if(J.fase !== 'ativo') return;
    const eu = ladoDoJogador(J), s = balancaDaBriga(J);
    const vence = s > 0.1 ? eu : s < -0.1 ? OUTRO_LADO[eu] : null;
    J.fase = 'acabando';
    /* (sem ninguém por cima é empate de verdade: o desempate por caídos dava "derrota" a quem tinha um a mais no chão — 23/12/2026) */
    J.acabou = {lado:null, venceu: vence === 'mandante', empatou: !vence,
                correram:false, apartada:true, separada:true, balanca:s,
                tranquila: J.caidos.mandante + J.caidos.visitante === 0,
                motivo: vence === eu ? _t('a polícia separou, e a gente saiu por cima')
                      : vence ? _t('a polícia separou, e eles saíram por cima')
                      : _t('a polícia separou a briga, sem ninguém por cima')};
    aviso(J, _t('A polícia separou a briga'), '#5fa87d');
    logar(J, J.acabou.motivo, 'pm');
  }
  /* A NOITE NÃO FICA PRESA (23/12/2026): dois minutos sem ninguém se encostar nem cair, com os dois lados em pé — um setor que
     não chega no outro, dois bondes se olhando —, e a polícia manda todo mundo embora */
  const PRESA = 120;
  function conferirNoitePresa(J){
    if(J.fase !== 'ativo' || !J.comandos || J.paz || J.furtiva || J.reuniao || J.entrando) return;
    const k = J.caidos.mandante + J.caidos.visitante + '|' + (J._contatoEm || 0) + '|' + J.discos.reduce((n, d) => n + (d.vivo ? 1 : 0), 0);
    if(k !== J._presaK){ J._presaK = k; J._presaEm = J.t; return; }
    if(J.t - J._presaEm > PRESA) encerrarApartada(J);
  }
  function encerrarApartada(J){
    if(J.fase !== 'ativo') return;
    J.fase = 'acabando';
    J.acabou = {lado:null, venceu: J.caidos.visitante > J.caidos.mandante, empatou: J.caidos.visitante === J.caidos.mandante, correram:false, apartada:true,
                tranquila: J.caidos.mandante + J.caidos.visitante === 0,
                motivo:_t('a polícia apartou a briga')};
    aviso(J, _t('A polícia apartou a briga'), '#5fa87d');
    logar(J, J.acabou.motivo, 'pm');
  }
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
    else if(J.viatura && J.viatura.chegou && !J.viatura.duplas && J.t <= J.viatura.ate && !J.aparta) f = 4;
    else {
      while(f < 3 && J.alerta >= PM_SOBE[f]) f++;
      while(f > 0 && J.alerta < PM_DESCE[f-1]) f--;
    }
    /* NA BRIGA EM BLOCO DA RUA (22/12/2026) a dupla de ronda só apita e pede reforço: bomba e avanço, só com a briga
       escalada (antes a bomba caía 5 s depois do choque). No estádio e nos arredores a PM já está em peso: segue como era */
    if(f > 1 && f < 4 && emBloco(J) && !(J.viatura && J.viatura.chegou)) f = 1;
    if(f > 1 && f < 4 && J.comandos && (J.aparta || J.viatura && J.viatura.duplas)) f = 1;      // (separando, o efeito moral é o da dispersão)
    /* (o que a PM fez de verdade, pro jornal: o degrau mais alto) */
    if(f > (J.pmFaseMax || 0)) J.pmFaseMax = f;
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
      if(J.aparta){
        const ap = J.aparta;
        /* (dispersando, o meio fica onde está: cada lado se afasta dele) */
        const novo = ap.fase === 'dispersa' && ap.meio ? null : meioDaBriga(J);
        if(novo && ap.meio && ap.formada && J.comandos){ novo.nx = ap.meio.nx; novo.ny = ap.meio.ny; }      // formada, a linha não gira mais
        /* (o meio anda devagar: a linha não corre atrás de cada passo dos grupos) */
        if(novo) ap.meio = ap.meio ? {x:ap.meio.x + (novo.x - ap.meio.x)*0.25, y:ap.meio.y + (novo.y - ap.meio.y)*0.25, nx:novo.nx, ny:novo.ny} : novo;
        /* (nunca dentro de um muro: a linha inteira ia parar num ponto só) */
        if(ap.meio && J.comandos && !A.livrePara(ap.meio.x, ap.meio.y, A.raioMalha(8))){ const q = A.pontoLivreMaisProximo(ap.meio.x, ap.meio.y, 8); ap.meio.x = q.x; ap.meio.y = q.y; }
        if(ap.meio){
          const os = vivos.filter(p => p.aparta);
          if(J.comandos && J.viatura.duplas){
            /* (as duplas espalhadas no meio, cada uma num passo diferente, e não mais um cordão reto) */
            const ds = J.viatura.duplas.lista.filter(d => d.fase === 'posto' && d.pms.some(p => p.vivo)), k = ds.length;
            const L = ap.larg = larguraDaLinha(ap.meio), larg = L.ate - L.de, passo = Math.min(APARTA.vao*2, larg/Math.max(1, k));
            ap.fechada = passo*k >= larg - 1; const meioT = ap.fechada ? (L.de + L.ate)/2 : U.limitar(0, L.de + passo*k/2, L.ate - passo*k/2);
            const tx = -ap.meio.ny, ty = ap.meio.nx, noT = d => (d.pms[0].x + d.pms[1].x)*tx + (d.pms[0].y + d.pms[1].y)*ty;
            const sai = ap.fase === 'dispersa' ? 14 + ap.abre*0.6 : 0;
            ds.sort((a, b) => noT(a) - noT(b)).forEach((d, i) => {
              /* dispersando, cada dupla leva um lado */
              const lado = i % 2 ? 1 : -1, t = meioT + (i - (k - 1)/2)*passo + d.t + Math.sin(J.t*0.4 + d.giro)*7;
              const n = sai*lado + d.n*(sai ? 0.4 : 1) + Math.sin(J.t*0.31 + d.giro*2)*8;
              d.pms.forEach((p, m) => {
                const sm = m ? 1 : -1, tt = t + sm*Math.min(11, passo*0.3), nn = n + sm*d.torta;
                const q = A.pontoLivreMaisProximo(ap.meio.x + tx*tt + ap.meio.nx*nn, ap.meio.y + ty*tt + ap.meio.ny*nn, p.r);
                p.postoX = q.x; p.postoY = q.y;
                /* de costas um pro outro, cada um de olho num bonde; dispersando, os dois pro lado que levam */
                const olha = sai ? lado : sm; p.rumo = Math.atan2(ap.meio.nx*olha, ap.meio.ny*olha);
              });
            });
          } else os.forEach((p, i) => {
            const t = (i - (os.length - 1)/2) * 26;
            const q = A.pontoLivreMaisProximo(ap.meio.x - ap.meio.ny*t, ap.meio.y + ap.meio.nx*t, p.r);
            p.postoX = q.x; p.postoY = q.y;
          });
        }
        { const pres = J.discos.find(d => d.lider && d.doJogador && d.vivo); J._liderHostil = !!(pres && pres.hostil > 0); }
        /* (a calma só conta com a linha da PM formada no meio — ou 12 s
           depois de ela chegar, se alguém ficou preso no caminho) */
        const naLinha = vivos.filter(p => p.aparta), noPosto = naLinha.filter(p => U.dist(p.x, p.y, p.postoX, p.postoY) < 45).length;
        const formada = ap.formada = ap.formada && J.comandos || J.t - ap.desde > 12 || noPosto > 0 && noPosto >= naLinha.length*(J.comandos ? 0.7 : 1) && (!J.viatura.duplas || naLinha.length >= Math.min(J.viatura.duplas.total, 3)*2);
        if(J.comandos){
          /* (os três comandos: a pedra por cima da PM não conta — o relógio
             zera com a mão, e com a linha ainda se formando) */
          ap.pressiona = {mandante:pressionaLinha(J, 'mandante'), visitante:pressionaLinha(J, 'visitante')};
          ap.brecha = ap.meio && formada && (ap.pressiona.mandante || ap.pressiona.visitante) ? vaoDaLinha(J, ap, vivos) : null;
          if(!formada || ap.quietoDesde == null) ap.quietoDesde = J.t;
          ap.quietoDesde = Math.max(ap.quietoDesde, J._contatoEm || 0);
          if(ap.meio && formada) dispersar(J, ap, vivos);
        }
        else if(J._nHostis > 0 || !formada) ap.calmoDesde = J.t;
        else if(J.t - ap.calmoDesde >= APARTA.calma && !J.entrando) encerrarApartada(J);
      }
      let px = 0, py = 0, n = 0;
      for(const p of vivos){ if(p.hpMax >= 380 || p.daViatura) continue; px += p.postoX; py += p.postoY; n++; }
      if(n && c){
        px /= n; py /= n;
        const q = hyp(c.x - px, c.y - py) || 1;
        J.pmDir = {x:(c.x - px)/q, y:(c.y - py)/q, dist:q};
        let perto = 0;
        for(const d of J.discos) if(procurandoConflito(J, d) && U.dist(d.x, d.y, px, py) < 170) perto++;
        const acuada = !J.rompido && !J.tropaVeio && !(J.viatura && J.viatura.chegou) && perto >= 10 && perto >= n*5;
        if(acuada && !J.pmAcuada){ J.pmAcuou = true; aviso(J, _t('A PM fechou em bloco e pediu reforço'), '#5fa87d'); logar(J, _t('Em minoria, a PM fechou em bloco e pediu reforço.'), 'pm'); }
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
        jogarGas(J, de, alvo.x, alvo.y);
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
    /* (no gatilho antigo ficam as cenas sem os três comandos) */
    if(!J.viatura && !J.paz && !J.festaAniv && !J.semPM && (J.comandos ? brigaEscalou(J) : f >= 1 || caidos >= 1))
      J.viatura = {chamadaEm:J.t, chegaEm:J.t + (J.comandos ? U.entre(CHAMA_PM.de, CHAMA_PM.ate) - (apartaVale() ? DUPLA.corrida : 0) : U.entre(VIATURA.de, VIATURA.ate)), chegou:false, avisou:false};
    const v = J.viatura;
    if(v && v.duplas) passoDuplas(J, v);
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
        /* (pra apartar vem mais gente quanto maior a briga: de 3 a 8) */
        const aparta = apartaVale();
        let dePeAgora = 0;
        for(const d of J.discos) if(d.vivo && !d.fugindo && !d.entrou) dePeAgora++;
        /* (nos três comandos, os que fecham a passagem: um a cada `vao` px da largura) */
        const mb = aparta && J.comandos ? meioDaBriga(J) : null, lb = mb && larguraDaLinha(mb);
        const nPms = aparta ? U.limitar(Math.max(APARTA.pmsMin + Math.round(dePeAgora/APARTA.porPm), lb ? Math.ceil((lb.ate - lb.de)/APARTA.vao) : 0), APARTA.pmsMin, APARTA.pmsMax) : VIATURA.pms;
        const emDuplas = aparta && J.comandos;
        if(emDuplas){
          /* (sem a rota do carro, a viatura fica fora da cena: ela brotava parada na boca da rua) */
          v.semCarro = !v.rota; v.pms = 0; v.noMeio = false;
          chamarDuplas(J, v, Math.max(DUPLA.minimo, Math.ceil(nPms/2)), mb || c);
        } else {
          for(let i = 0; i < nPms; i++){
            const pm = new Policial({x:v.x, y:v.y});
            const q = A.pontoLivreMaisProximo(v.x + U.entre(-40, 40), v.y + U.entre(-40, 40), 10);
            pm.x = q.x; pm.y = q.y; pm.carga = !aparta; pm.aparta = aparta; pm.daViatura = true;
            J.policiais.push(pm);
          }
          if(aparta){ J.aparta = {desde:J.t, calmoDesde:J.t, meio:null}; J._pmPensa = 0; }
          v.pms = nPms; v.noMeio = aparta;
        }
        J.alerta = Math.max(J.alerta, aparta ? 60 : 85);
        aviso(J, emDuplas ? _t('A PM chegou jogando bomba')
                        : aparta ? (v.aPe ? _t('O reforço da PM entrou pra apartar') : _t('A viatura chegou pra apartar'))
                        : v.aPe ? _t('O reforço da PM entrou') : _t('A viatura chegou'), '#5fa87d'); som(J, 'sirene');
        if(emDuplas) logar(J, _t('A PM chegou: os policiais entram de dois em dois, cada dupla por um lado, jogando efeito moral.'), 'pm');
        else if(aparta) logar(J, v.aPe ? _t('O reforço da PM entrou no setor: {n} PMs no meio, apartando os dois lados.', {n:nPms})
                                  : _t('A viatura chegou: {n} PMs desceram e ficaram no meio, apartando os dois lados.', {n:nPms}), 'pm');
        else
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
      if(!J.avisouPM&&J.sobPressao>1.2&&!(J.aparta&&J.comandos)){      // (separando, ela está mesmo encostada)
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
    /* EM PAZ NINGUÉM RECUA (29/12/2026): na chegada, a PM perto do portão bastava pra "os visitantes recuaram" sem um soco dado; metade da
       visitante já tinha entrado e a outra metade ia vadiar em volta do estádio até a cena fechar */
    if(J.paz){ J.recuoVisitante = false; return; }
    /* COM A PM SEPARANDO, O RIVAL NÃO RECUA SOZINHO (dono, 23/11/2026: "faz
       o rival não recuar sozinho quando a PM separa"). Nos três comandos,
       com a linha no meio, quem afasta cada lado é a PM: o rival fica no
       lado dele da linha, provocando e tacando pedra, em vez de voltar pro
       ponto de onde veio — e o recuo que já estava correndo quando ela
       chegou é cancelado. Correr por baixas (a debandada) continua valendo */
    if(J.comandos && J.aparta){
      if(J.recuoVisitante){ J.recuoVisitante = false; logar(J, _t('Com a PM no meio, os visitantes ficaram do lado deles.'), 'pm'); }
      return;
    }
    /* NEM DA DUPLA DE RONDA, NA BRIGA EM BLOCO DA RUA (22/12/2026): só o rival virava as costas, 9 s ou mais, apanhando de
       graça; onde a ronda ficava perto (rua) a gente ganhava parado, e onde ficava longe (praça) perdia */
    if(J.comandos && emBloco(J)){ J.recuoVisitante = false; return; }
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
        const bateu = !p.alto && p.t>0.07 && p.t<p.dur && !A.caminhavel(p.x,p.y);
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
        if(p.vidro){ som(J,'pedra'); continue; }
        for(const d of alvos) if(U.dist(d.x,d.y,p.x,p.y)<32){
          d.hp-=(p.alto ? DESCE.dano : 22)*P.dano; d.tremor=5; d.apanhou=0.4; d.linha='frente'; atacado(J,d); som(J,'pedra');
          if(J.t - d.frenteEm > 0.4) d.viraPara = Math.atan2(p.x-d.x, p.y-d.y);
          if(d.hp<=0) derrubar(J,d); break;
        }
        if(J.furtiva) J.barulho += 30;
        for(const g of J.grades) if(g.hp>0&&g.tipo!=='fila'&&U.dist(g.x,g.y,p.x,p.y)<26){g.hp-=30;g.tremor=4;
          /* (a porta da sede que cai na pedra abre o caminho na hora) */
          if(g.porta && g.hp<=0){ g.hp=0; J.versaoGrades++; logar(J,_t('Arrombaram a porta: {nome}.', {nome:g.nome||''}),'pm'); }
          break;}
      } else {
        p.explosao=0; som(J,'bomba'); tremerCamera(J,1);
        /* OS DOIS CÍRCULOS (dono, 22/12/2026: "a bomba deve dar bastante dano mesmo [...] dois diâmetros de dano, sendo que
           o central dá mais"): no miolo a pancada é forte e a pessoa fica tonta; em volta, até o raio, machuca menos */
        for(const d of alvos){
          const dist=U.dist(d.x,d.y,p.x,p.y);
          if(dist<RAIO_BOMBA){
            const meio = dist < MIOLO_BOMBA;
            d.hp-=(meio ? 95 - dist*0.45 : 34 - (dist-MIOLO_BOMBA)*0.25)*P.dano;
            d.atordoado = Math.max(d.atordoado||0, meio ? 1.1 : 0.6); d.tremor=6; d.apanhou=0.5; if(meio || !J._viva) d.linha='frente'; atacado(J,d);
            const a=Math.atan2(d.y-p.y,d.x-p.x), k = meio ? 150 : 90;
            d.vx=Math.cos(a)*k; d.vy=Math.sin(a)*k;
            if(d.hp<=0) derrubar(J,d);
          }
        }
        for(const g of J.grades){
          if(g.tipo==='fila') continue;
          const dist=U.dist(g.x,g.y,p.x,p.y);
          if(g.hp>0&&dist<RAIO_BOMBA){
            g.hp-=110-dist*0.6; g.tremor=5;
            /* a porta de sala não aguenta bomba do lado dela */
            if(g.porta && dist<RAIO_BOMBA*0.75) g.hp=0;
            if(g.hp<=0){g.hp=0; J.versaoGrades++;
              if(g.porta) logar(J,_t('A bomba arrancou a porta: {nome}.', {nome:g.nome||''}),'pm');
              else { J.alerta=Math.min(100,J.alerta+13); romperCordao(J); }}
          }
        }
        J.alerta=Math.min(100,J.alerta+16);
        if(J.furtiva) J.barulho += 150;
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
  const _usados=[];
  function baldesDeSeparacao(t, raioMax){
    const cel=Math.max(16, raioMax*2+2);
    const nc=Math.ceil(D.largura/cel)+1, nr=Math.ceil(D.altura/cel)+1;
    if(cel!==_bCel||nc!==_bCol||nr!==_bLin){
      _bCel=cel; _bCol=nc; _bLin=nr;
      _baldes=new Array(nc*nr);
      for(let i=0;i<_baldes.length;i++) _baldes[i]=[];
      _usados.length=0;
    } else for(const i of _usados) _baldes[i].length=0;
    /* (só os baldes com gente: num mapa de estádio são dezenas de milhares, e varrer todos era um terço do tempo do quadro) */
    _usados.length=0;
    for(const d of t){
      const c=U.limitar((d.x/cel)|0,0,nc-1), r=U.limitar((d.y/cel)|0,0,nr-1);
      const b=_baldes[r*nc+c];
      if(!b.length) _usados.push(r*nc+c);
      b.push(d);
    }
    _usados.sort((a,b)=>a-b);   // a mesma ordem de antes: linha a linha
    return _baldes;
  }

  function separar(J){
    const t=J.discos.filter(d=>d.vivo);
    for(const d of t){ d._edx=0; d._edy=0; }
    const baldes=baldesDeSeparacao(t, J._raioMax||8);
    const nc=_bCol, nr=_bLin;
    for(const u of _usados){
      const r=(u/nc)|0, c=u-r*nc, aqui=baldes[u];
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
      if(a._furaPM > J.t && (a.fugindo || a.entrando)) break;         // o fugitivo cercado passa pela linha; quem vai pro portão, pelo policial na frente dele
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
    pe[meuLado] -= J.discos.filter(d=>d.tocaia && d.vivo).length;      // (eles não contam quem está escondido)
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
    if(J.comandos) J.comando = 'corre';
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

    /* OS NOSSOS BRAÇOS TAMBÉM (os três comandos, 23/11/2026): sem o líder
       no teclado não há quem jogue a pedra nossa — o nosso bonde ganhou
       braços (`repartirLinhas`) e eles jogam pela mesma régua da IA, com
       as bombas que a gente levou. Em PRA CIMA e em SEGURA; correndo, não.
       E com a PM no meio a pedra segue voando por cima dela: é a
       hostilidade de longe que sobra a quem foi separado. */
    const nosso = OUTRO_LADO[ladoIA];
    const lados = comandosAtivos(J) && !emFuga(J) ? [ladoIA, nosso] : [ladoIA];
    if(J.cdBraco[nosso] == null) J.cdBraco[nosso] = J.t + 6;
    for(const lado of lados){
    const daIA = lado === ladoIA;
    let alvos=null;
    for(const b of J.discos){
      if(b.lado!==lado || !b.arremessador || !b.vivo || b.fugindo || b.fugaBomba || b.tocaia || b.firma || (J.descida && !J.descida.livre)) continue;
      if(b.atordoado>0 || b.derrubado>0 || J.t < (b.cdBracoAte||0)) continue;
      if(!agressivo(J,b)) continue;
      /* (com a PM no meio ninguém joga pedra nem bomba de longe — menos
         nos três comandos, em que a pedra por cima da linha é o que sobra) */
      if(!J.comandos && maoNoBolso(J,b)) continue;
      if(b.guarda && !J.acordou) continue;
      /* já está no contato: usa a mão, não a pedra */
      if(b.linha==='frente' && inimigoAlcancavel(J,b,40)) continue;
      if(!alvos){
        alvos=J.discos.filter(d=>d.vivo && inimigos(lado,d.lado) && !d.fugindo && !d.tocaia);
        if(!alvos.length) break;
      }

      /* bomba automática é só da IA: a nossa bomba é decisão do
         jogador, na tecla E. Ela sai quando compensa — quatro ou mais
         juntos no raio — e nunca em cima do próprio pé. Uma por vez
         por lado: `cdBraco[lado]` é o intervalo entre bombas do lado. */
      let melhor=null, maior=0;
      /* (na sede, a bomba deles é pra porta: `bombaNaPorta`) */
      /* (a bomba nossa é do jogador, no botão: o nosso braço só taca pedra — O JOYSTICK DE VOLTA, 13/12/2026) */
      /* BOMBA PUXA BOMBA (22/12/2026): na briga em bloco o rival joga a primeira quando quer, e depois uma por uma: a
         segunda dele só depois da nossa segunda. Cada bomba sem resposta valia uns 40 pontos de chance, e quem guardava as suas perdia por isso */
      const paiol = !daIA || (J._viva && J.armas[lado].bomba >= Math.max(1, J.armas[nosso].bomba)) ? 0 : J.bombasRival;
      if(paiol>0 && !D.bombaSoNaPorta && J.t >= (J.cdBraco[lado]||0)) for(const a of alvos){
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
      /* (na briga em bloco a bomba deles sai mais torta: com o miolo forte, a mira de 34 px acertava o meio do bonde sempre) */
      const erro = tipo==='bomba' ? (J._viva ? 62 : 34) : 22;
      const ax = alvo.x + U.entre(-erro,erro), ay = alvo.y + U.entre(-erro,erro);
      if(tipo==='bomba'){ if(daIA) J.bombasRival--; else J.bombas--; J.cdBraco[lado] = J.t + P.cdBomba*1.5; }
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
        logar(J,daIA ? _t('Bomba deles.') : _t('Bomba nossa.'),daIA ? 'a' : 'r');
      }
    }
    }
  }
  /* O CAMINHO ATÉ A PORTA FECHADA (a sede, 23/11/2026). Sem rota até o
     destino, quem está na sede vai à porta que fica no caminho: de cada
     porta de pé, o ponto da frente do lado de cá (o que o campo dele
     alcança) e o de lá; a escolhida é a de menor caminho até a frente
     mais o caminho do lado de lá até o destino (com as portas abertas). Até a frente segue o campo;
     colado nela, vai reto na folha (e bate) */
  function rumoAtePorta(J, d, alvo){
    let melhor=null, mc=Infinity;
    /* o campo até o destino como se toda porta estivesse aberta (um por destino) */
    const kz=Math.round(alvo.x)+':'+Math.round(alvo.y), cs=(J._semPortas=J._semPortas||{});
    const semPortas=cs[kz] || (cs[kz]=A.criarCampo(alvo.x, alvo.y, null));
    for(const g of J.grades){
      if(g.hp<=0 || !g.porta) continue;
      const nx=-g.uy, ny=g.ux, off=g.esp+14;
      for(const sg of [1,-1]){
        const fx=g.x+nx*off*sg, fy=g.y+ny*off*sg;
        const c=A.campoDoPonto('porta:'+g.grade+':'+sg, fx, fy, J.grades, J.versaoGrades);
        const i=Math.floor(d.y/A.CEL)*A.COLS+Math.floor(d.x/A.CEL);
        const dc=c.dist ? c.dist[i] : Infinity;
        if(!(dc<Infinity)) continue;
        /* (do lado de lá até o destino, pelo caminho com as portas abertas) */
        const lx=g.x-nx*off*sg, ly=g.y-ny*off*sg;
        const dl=semPortas.dist[Math.floor(ly/A.CEL)*A.COLS+Math.floor(lx/A.CEL)];
        const custo=dc*A.CEL + (dl<Infinity ? dl*A.CEL : 4*U.dist(lx, ly, alvo.x, alvo.y));
        if(custo<mc){ mc=custo; melhor={g, c, fx, fy}; }
      }
    }
    if(!melhor) return null;
    const {g, c, fx, fy}=melhor;
    if(U.dist(d.x,d.y,fx,fy) > 18){
      const p=c.passo(d.x,d.y);
      if(!p.semRota && (p.dx||p.dy)) return {dx:p.dx, dy:p.dy};
    }
    const gx=g.x-d.x, gy=g.y-d.y, gd=hyp(gx,gy)||1;
    return {dx:gx/gd, dy:gy/gd};
  }
  /* A BOMBA NA PORTA (a sede, 23/11/2026): o lado da IA, depois de uns
     segundos de pancada numa porta de sala, manda uma bomba nela se ainda
     tem no paiol. Joga quem está de 60 a 170 px da porta e a vê; sem
     ninguém nessa distância, segue na mão */
  function bombaNaPorta(J, g, a, dt){
    const ladoIA = (J.ladoNosso||'mandante')==='mandante' ? 'visitante' : 'mandante';
    if(a.lado!==ladoIA || J.semArmas || !(J.bombasRival>0)) return;
    g.apanhando=(g.apanhando||0)+dt;
    if(g.apanhando<2.5 || J.t<(J.cdBraco[ladoIA]||0)) return;
    let quem=null, md=1e9;
    for(const b of J.discos){
      if(b.lado!==ladoIA || !b.vivo || b.fugindo || b.atordoado>0 || b.derrubado>0) continue;
      const dd=U.dist(b.x,b.y,g.x,g.y);
      if(dd<60 || dd>170 || !A.livre(b.x,b.y,g.x,g.y)) continue;
      if(Math.abs(dd-110)<md){ md=Math.abs(dd-110); quem=b; }
    }
    if(!quem) return;
    g.apanhando=0;
    J.bombasRival--; J.cdBraco[ladoIA]=J.t+P.cdBomba*1.5;
    quem.cdBracoAte=J.t+P.cdBomba*2.2; quem.hostil=4.0; quem.arremesso={t:0.55, tipo:'bomba'};
    quem.viraPara=rumoPara(quem, g);
    J.armas[quem.lado].bomba++;
    J.projeteis.push(new Projetil(quem.x,quem.y,g.x,g.y,'bomba',quem.lado));
    J.alerta=Math.min(100,J.alerta+10);
    logar(J,_t('Bomba deles na porta.'),'a');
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
    if(!d.vivo && !d.naArquibancada){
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
      c.beginPath(); c.arc(p.x,p.y,MIOLO_BOMBA,0,7); c.fillStyle=`rgba(226,40,30,${0.12+0.16*k})`; c.fill();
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
  /* A CENA DA FOTO QUE A CENA 3D FAZ (conserto de 29/09/2026, a varredura
     2D × 3D): a faixa olhava só o id da cena, e as cenas do jogo 3D têm o
     id delas ('caminhada@3d', 'invasao@3d') — a briga da concentração e a
     invasão da arquibancada ficavam sem faixa, e ninguém tomava nem
     perdia faixa nelas. O `base` da cena 3D diz qual cena da foto ela faz
     ('praca' na concentração, 'estadio' na invasão; 'rua' na pista, que
     no jogo de feed também não tem faixa) */
  function cenaDaFaixa(){
    const id = D.id || '', b = D.base || '';
    if(/^estadio-/.test(id) || b === 'estadio') return 'estadio';
    if(/^bar(@|$)/.test(id) || b === 'bar') return 'bar';
    if(/^casa-piscina/.test(id)) return 'casa';
    if(CENAS_FAIXA.test(id) || b === 'praca') return 'praca';
    return null;
  }
  function montarFaixas(J, cfg){
    const cena = cenaDaFaixa();
    if(!cfg || !cena) return [];
    /* (a cena 3D diz onde a faixa pendura; a que não diz — a invasão pelo
       corredor, debaixo da arquibancada — não tem onde estender) */
    if(D.tres && !(D.faixas && Object.keys(D.faixas).length)) return [];
    const PAT = TO.patrimonio, E = TO.estado && TO.estado.E;
    if(!PAT || !E) return [];
    const estadio = cena === 'estadio';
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
      estenderNoAlambrado(fora);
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
      /* (o bar do jogo 3D é 'bar@3d', no bar de verdade do mapa: a mesma chance da foto) */
      const chave = cena === 'bar' ? 'bar' : cena === 'casa' ? 'casa' : 'praca';
      const querBandeira = U.rng() < (CHANCE_BANDEIRA[chave] || 0);
      const ordemTipos = querBandeira ? ['bandeira','faixa'] : ['faixa','bandeira'];
      for(const tipo of ordemTipos){
        const F = montarUma(J, cfg, id, lado, null, tipo);
        if(F){ fora.push(F); break; }
      }
    }
    return fora;
  }
  /* A FAIXA PREENCHE O ALAMBRADO (dono, 28/12/2026: "que as faixas preencham os espaços da forma que está disposto na imagem de referência"):
     as artes são as de sempre; em volta da faixa principal (a que se toma), as outras da torcida vão emendadas uma na outra, da mesma altura, até
     a torcida encher a parte dela do setor. `F.linha` são essas: só desenho, e saem do alambrado junto com a principal. */
  function encherOSetor(g, Fr){
    const PAT = TO.patrimonio, EMENDA = 3, BEIRA = 6;
    if(!PAT || !PAT.imagemDaFaixaObj) return false;
    const donos = [];
    for(const p of g.pecas.sort((x, y) => x.u - y.u)){
      let d = donos.find(q => q.id === p.F.torcidaId);
      if(!d) donos.push(d = {id:p.F.torcidaId, faixa:null, band:null, d:p.d});
      if(p.F.tipo === 'bandeira') d.band = p.F; else d.faixa = p.F;
    }
    if(!donos.some(d => d.faixa)) return false;
    const T = trechoLiso(Fr, g), cada = (T.comp - 2*BEIRA) / donos.length;
    donos.forEach((q, i) => {
      const larg = cada - (donos.length > 1 ? 8 : 0), ini = T.ini + BEIRA + cada*i + (cada - larg)/2;
      const pecas = [];
      if(q.faixa){
        const F = q.faixa, o = F.nossa ? TO.estado.E.torcida : (TO.mundo.torcida(F.torcidaId) || {id:F.torcidaId, nome:F.nome});
        /* a altura de todas é a da principal; com o setor curto, encolhe tudo junto */
        const alt = F.h, item = (img, f) => ({F:f || null, img, w: alt * (img.width / img.height), h:alt});
        const meio = F.img && F.img.width ? item(F.img, F) : {F, img:F.img, w:F.w, h:F.h};
        pecas.push(meio);
        let soma = meio.w;
        if(q.band){ pecas.push({F:q.band, img:q.band.img, w:Math.min(q.band.w, alt*1.15), h:Math.min(q.band.h, alt*1.15)}); soma += pecas[1].w + EMENDA; }
        const n = PAT.quantasArtes ? PAT.quantasArtes(o) : 3, v0 = typeof F.variante === 'number' ? F.variante : 0;
        for(let k = 1; k < 16 && soma < larg; k++){
          const img = PAT.imagemDaFaixaObj(o, 'faixa', (v0 + k) % Math.max(1, n));
          if(!img || !img.width) break;
          const it = item(img), falta = larg - soma;
          if(it.w > falta * 1.7 && soma > larg * 0.8) break;
          if(k % 2) pecas.push(it); else pecas.unshift(it);
          soma += it.w + EMENDA;
        }
        const e = Math.min(1.12, larg / soma);
        for(const p of pecas){ p.w *= e; p.h *= e; }
        F.linha = [];
      } else pecas.push({F:q.band, img:q.band.img, w:q.band.w, h:q.band.h});
      const tot = pecas.reduce((t, p) => t + p.w, 0) + EMENDA * (pecas.length - 1);
      let s = ini + Math.max(0, (larg - tot)/2);
      for(const p of pecas){
        const meioS = s + p.w/2, L = lugarNaFrente(Fr, meioS, q.d); s += p.w + EMENDA;
        const alvo = p.F || {tipo:'faixa', img:p.img};
        Object.assign(alvo, L, {w:p.w, h:Math.max(6, p.h)});
        alvo.trilho = trilhoNoAlambrado(Fr, meioS, q.d, alvo.w, alvo.h);
        if(p.F) p.F.base = {x:p.F.x, y:p.F.y}; else q.faixa.linha.push(alvo);
      }
    });
    return true;
  }
  /* O PEDAÇO DO SETOR EM QUE O ALAMBRADO É CONTÍNUO: na quina de alguns estádios (o Castelão) a linha da frente faz um degrau, e a faixa
     emendada ali saía atravessada na escada. O setor se parte onde a linha quebra, vira pro lado de fora ou não tem arquibancada; vale o
     pedaço da torcida ou, se ele for curto demais, o mais comprido perto dela */
  function trechoLiso(Fr, g){
    const PASSO = 12, meio = U.limitar(g.pecas.reduce((q, p) => q + p.u, 0) / g.pecas.length, 0, g.comp), partes = [];
    let ini = 0, fora = 0, u = 0, ant = Fr.em(g.ini, 0);
    while(u < g.comp){
      const v = Math.min(g.comp, u + PASSO), q = Fr.em(g.ini + v, 0), andou = Math.hypot(q.x - ant.x, q.y - ant.y);
      const giro = Math.abs(Math.atan2(ant.nx*q.ny - ant.ny*q.nx, ant.nx*q.nx + ant.ny*q.ny));
      /* (no anel, andando, o campo fica do lado de dentro da curva: a normal abre junto com o passo) */
      const praFora = (q.x - ant.x)*(q.nx - ant.nx) + (q.y - ant.y)*(q.ny - ant.ny) < 0;
      fora = praFora ? fora + giro : Math.max(0, fora - giro);
      /* (o muro que entra pelo vão da escada corre de dentro pra fora do estádio: não é frente de arquibancada) */
      const rx = q.x - Fr.cx, ry = q.y - Fr.cy, radial = Math.abs((q.x - ant.x)*rx + (q.y - ant.y)*ry) / ((andou * hyp(rx, ry)) || 1) > 0.94;
      if(radial || giro > 0.35 || fora > 0.25 || andou < (v - u)*0.8 || !Fr.temArquibancada(g.ini + v)){ if(u > ini) partes.push([ini, u]); ini = v; fora = 0; }
      u = v; ant = q;
    }
    if(g.comp > ini) partes.push([ini, g.comp]);
    let bons = partes.filter(p => p[1] - p[0] >= 80);
    if(!bons.length) bons = partes.filter(p => p[1] - p[0] >= 36).sort((a, b) => (b[1]-b[0]) - (a[1]-a[0])).slice(0, 1);
    if(!bons.length) return g;
    const longe = p => meio < p[0] ? p[0] - meio : meio > p[1] ? meio - p[1] : 0;
    const m = bons.sort((a, b) => (longe(a) - (a[1]-a[0])*0.5*(longe(a) > 0)) - (longe(b) - (b[1]-b[0])*0.5*(longe(b) > 0)))[0];
    return {ini:g.ini + m[0], comp:m[1] - m[0]};
  }
  /* A CENA PRA PIROTECNIA (28/12/2026): a mesma, com as pontas de cada setor no trecho contínuo do alambrado e o rumo do campo medido ali. A fila
     de fumaça e de fogos ia de ponta a ponta do setor e, no Castelão, passava da quina. Nos três estádios genéricos, dos clubes de fora do
     Brasil, não há linha nem pontas: valem as da própria faixa */
  function cenaDaPirotecnia(J){
    if(J._cenaPiro && J._cenaPiro.de === D && J._cenaPiro.id === D.id) return J._cenaPiro.cena;
    const Fr = frenteDaCena(), faixas = Object.assign({}, D.faixas);
    for(const k of Object.keys(faixas)){
      const f = faixas[k];
      if(!f || !f.dir) continue;
      if(Fr && f.de && f.ate){
        const g = setorNaLinha(Fr, f), T = trechoLiso(Fr, {ini:g.ini, comp:g.comp, pecas:[{u:g.u}]});
        /* a fila é reta: abre do ponto da torcida pros lados enquanto a curva não passa de uns 45 graus */
        let u = U.limitar(g.ini + g.u - T.ini, 0, T.comp), a = u, b = u;
        const giro = (x, y) => { const p = Fr.em(T.ini + x, 0), q = Fr.em(T.ini + y, 0); return Math.abs(Math.atan2(p.nx*q.ny - p.ny*q.nx, p.nx*q.nx + p.ny*q.ny)); };
        for(let andou = true; andou;){ andou = false;
          if(a > 0 && giro(Math.max(0, a - 10), b) < 0.8){ a = Math.max(0, a - 10); andou = true; }
          if(b < T.comp && giro(a, Math.min(T.comp, b + 10)) < 0.8){ b = Math.min(T.comp, b + 10); andou = true; } }
        const p = Fr.em(T.ini + a, 0), q = Fr.em(T.ini + b, 0), m = Fr.em(T.ini + (a + b)/2, 0);
        faixas[k] = Object.assign({}, f, {de:[p.x, p.y], ate:[q.x, q.y], dir:[-m.nx, -m.ny]});
      } else if(!f.de || !f.ate){
        const l = (f.len || 150)/2, n = hyp(f.dir[0], f.dir[1]) || 1, tx = -f.dir[1]/n*l, ty = f.dir[0]/n*l;
        faixas[k] = Object.assign({}, f, {de:[f.x - tx, f.y - ty], ate:[f.x + tx, f.y + ty]});
      }
    }
    J._cenaPiro = {de:D, id:D.id, cena:Object.assign({}, D, {faixas})};
    return J._cenaPiro.cena;
  }
  /* o trecho do setor na linha do alambrado, no sentido que contém o ponto da torcida (`u`, a distância dele até o começo) */
  function setorNaLinha(Fr, lug){
    const mod = v => ((v % Fr.L) + Fr.L) % Fr.L;
    const o = Fr.proj(lug.x, lug.y), a = Fr.proj(lug.de[0], lug.de[1]).s, b = Fr.proj(lug.ate[0], lug.ate[1]).s;
    let ini = a, comp = mod(b - a);
    if(mod(o.s - a) > comp){ ini = b; comp = mod(a - b); }
    /* (torcida no anel de cima: o ponto dela pode cair fora das pontas, e o sentido que o contém é a volta inteira no campo) */
    let u = mod(o.s - ini);
    if(comp > Fr.L*0.6){ ini = ini === a ? b : a; comp = Fr.L - comp; const e = mod(o.s - ini); u = e - comp < Fr.L - e ? comp : 0; }
    /* (com a linha velha, o ponto da faixa também é velho: ela vai pro muro) */
    return {ini, comp, u, d:linhaDaCena().velha ? 7 : o.d};
  }
  /* o ponto `s` da frente da arquibancada, a direção do campo e a curva do alambrado ali: o centro do círculo por três pontos dele; reta (raio
     enorme) fica sem `arco` */
  function lugarNaFrente(Fr, s, d){
    const q = Fr.em(s, d), r = {x:q.x, y:q.y, dir:[-q.nx, -q.ny], arco:null};
    const a = Fr.em(s - 60, 0), b = Fr.em(s, 0), c = Fr.em(s + 60, 0);
    const den = 2 * (a.x*(b.y - c.y) + b.x*(c.y - a.y) + c.x*(a.y - b.y));
    if(Math.abs(den) > 1e-6){
      const a2 = a.x*a.x + a.y*a.y, b2 = b.x*b.x + b.y*b.y, c2 = c.x*c.x + c.y*c.y;
      const ux = (a2*(b.y - c.y) + b2*(c.y - a.y) + c2*(a.y - b.y)) / den, uy = (a2*(c.x - b.x) + b2*(a.x - c.x) + c2*(b.x - a.x)) / den;
      const R = Math.hypot(ux - b.x, uy - b.y);
      /* (o centro tem de ficar do lado do campo) */
      if(R < 1400 && (ux - b.x)*r.dir[0] + (uy - b.y)*r.dir[1] > 0) r.arco = [ux, uy];
    }
    return r;
  }
  /* AS PEÇAS ESTENDIDAS NO ALAMBRADO (dono, 17/11/2026: "nem a faixa
     fica estendida no alambrado"). Com a linha do alambrado da cena
     (`frente`), cada peça segue a curva dele: rumo pela normal do
     alambrado (antes era o rumo do centro, e a faixa entortava perto do
     canto), deitada na curva quando o alambrado curva (`arco`, o centro
     da curva) e lado a lado com as outras do mesmo setor — no setor
     visitante com três escalões, as três faixas e as bandeiras caíam
     umas por cima das outras. Quando não cabem no trecho do setor (de
     `de` a `ate`), todas encolhem na mesma proporção. */
  function estenderNoAlambrado(pecas){
    const Fr = frenteDaCena();
    if(!Fr || !pecas.length) return;
    const VAO = 10;
    const grupos = new Map();
    for(const F of pecas){
      const lug = F.spawn && D.faixas && D.faixas[F.spawn];
      if(!lug || !lug.de || !lug.ate) continue;
      const {ini, comp, u, d} = setorNaLinha(Fr, lug);
      const k = Math.round(ini) + '|' + Math.round(comp);
      if(!grupos.has(k)) grupos.set(k, {ini, comp, pecas:[]});
      grupos.get(k).pecas.push({F, u:u + (F.tipo === 'bandeira' ? 0.5 : 0), d});
    }
    for(const g of grupos.values()){
      if(encherOSetor(g, Fr)) continue;
      const ps = g.pecas.sort((x, y) => x.u - y.u);
      const total = ps.reduce((t, p) => t + p.F.w, 0) + VAO * (ps.length - 1);
      const cabe = Math.max(40, g.comp - 16);
      const k = Math.min(1, cabe / total);
      if(k < 1) for(const p of ps){ p.F.w = Math.round(p.F.w * k); p.F.h = Math.max(6, Math.round(p.F.h * k)); }
      const tot = total * k;
      const faixas = ps.filter(p => p.F.tipo !== 'bandeira'), base = faixas.length ? faixas : ps;
      const meio = base.reduce((t, p) => t + p.u, 0) / base.length;
      let u = Math.max(8, Math.min(g.comp - 8 - tot, meio - tot/2));
      for(const p of ps){
        const F = p.F, sc = g.ini + u + F.w/2;
        u += F.w + VAO;
        const q = Fr.em(sc, p.d);
        F.x = q.x; F.y = q.y; F.dir = [-q.nx, -q.ny];
        /* a curva do alambrado ali: o centro do círculo por três pontos
           dele; reta (raio enorme) fica sem `arco` */
        const a = Fr.em(sc - 60, 0), b = Fr.em(sc, 0), c = Fr.em(sc + 60, 0);
        const den = 2 * (a.x*(b.y - c.y) + b.x*(c.y - a.y) + c.x*(a.y - b.y));
        F.arco = null;
        if(Math.abs(den) > 1e-6){
          const a2 = a.x*a.x + a.y*a.y, b2 = b.x*b.x + b.y*b.y, c2 = c.x*c.x + c.y*c.y;
          const ux = (a2*(b.y - c.y) + b2*(c.y - a.y) + c2*(a.y - b.y)) / den, uy = (a2*(c.x - b.x) + b2*(a.x - c.x) + c2*(b.x - a.x)) / den;
          const R = Math.hypot(ux - b.x, uy - b.y);
          /* (o centro tem de ficar do lado do campo) */
          if(R < 1400 && (ux - b.x)*F.dir[0] + (uy - b.y)*F.dir[1] > 0) F.arco = [ux, uy];
        }
        F.trilho = trilhoNoAlambrado(Fr, sc, p.d, F.w, F.h);
        F.base = {x:F.x, y:F.y};
      }
    }
  }
  /* EXATAMENTE NA FRENTE DO ALAMBRADO (dono, 28/12/2026: "tem que ficar exatamente à frente do alambrado"). A linha `frente` é a face do muro do
     lado do campo: a borda de cima do pano encosta nela e o pano pende pro gramado, ponto a ponto pela linha. (O arco de três pontos abria uma
     fresta que crescia na curva.) No anel de cima, onde o ponto da torcida fica longe da linha, vale a paralela que passa por ele. Só desenho:
     o lugar da faixa no jogo (F.x, F.y) é o de sempre */
  function trilhoNoAlambrado(Fr, s, d, w, h){
    /* (quantas fatias: uma no reto; na curva, uma a cada 2 graus e pouco de giro) */
    let giro = 0, ant = Fr.em(s - w/2, 0);
    for(let u = 6; u <= w; u += 6){ const q = Fr.em(s - w/2 + u, 0); giro += Math.abs(ant.nx*q.ny - ant.ny*q.nx); ant = q; }
    const N = Math.max(1, Math.min(Math.ceil(w/6), Math.ceil((giro - 0.01)/0.04))), face = Math.abs(d) < 24 ? 0 : d - 8, pts = [];
    for(let i = 0; i <= N; i++){ const q = Fr.em(s - w/2 + w*i/N, face - h/2 - 0.5); pts.push([q.x, q.y, q.nx, q.ny]); }
    return pts;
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
      d.derrubado<=0 && !d.noChao && !d.entrando && !d.sumiu && !d.faixaIndo && !d.comFaixa && !d.cofreiro && !d.comDinheiro && !F.equipe.includes(d))
      .sort((a,b)=>U.dist2(a.x,a.y,F.x,F.y)-U.dist2(b.x,b.y,F.x,F.y));
    while(F.equipe.length < n && cands.length) F.equipe.push(cands.shift());
    for(const d of F.equipe) d.faixaIndo = F;
    F.tEscolha = J.t;
  }
  function atualizarFaixas(J, dt){
    for(const F of (J.faixas || [])) atualizarFaixa(J, F, dt);
  }
  function atualizarFaixa(J, F, dt){
    if(!F) return;
    if(F.puxada){ passoDaPuxada(J, F, dt); return; }
    if(F.estado==='tomada'){ passoDaTomada(J, F); return; }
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
          { const s = F.tipo !== 'bandeira' && equipe.find(d=>d !== p && aptoARecolher(d) && !d.lider); if(s){ F.segundo = s; s.comFaixa = F; s._ladoPano = 0; } }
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
      /* a saída que encerra (a invasão de sede): o portador chegou na rua com a peça */
      const ab = D.faixaAbrigo;
      if(ab && ab.encerra && F.doArmario && !p.caido && !p.preso && J.fase === 'ativo' && U.dist(p.x, p.y, ab.x, ab.y) < (ab.raio || 40)){
        J.materialSaiu = true;
        /* na furtiva quem saiu some na rua e a cena segue, se ainda falta o cofre */
        if(J.furtiva){
          logar(J, F.tipo === 'bandeira' ? _t('Saíram com a bandeira da {nome}.', {nome:F.nome})
                                         : _t('Saíram com a faixa da {nome}.', {nome:F.nome}), 'a');
          p.comFaixa=false; p.vivo=false; p.sumiu=true; F.estado='fora'; F.portador=null;
          fimDaFurtiva(J);
          return;
        }
        logar(J, F.tipo === 'bandeira' ? _t('Saíram com a bandeira da {nome}.', {nome:F.nome})
                                       : _t('Saíram com a faixa da {nome}.', {nome:F.nome}), 'a');
        acabar(J, F.lado);
        if(J.acabou) J.acabou.motivo = F.tipo === 'bandeira' ? _t('saíram com a bandeira') : _t('saíram com a faixa');
        return;
      }
      /* `vivo` é falso também pra quem SAIU pelo túnel — e quem saiu
         levou a peça. Só entrega quem cai ferido ou preso. */
      if(p.caido || p.preso){ caiuComAPeca(J, F, p); return; }
      arrumarSegundo(J, F, p);
      agarrarOPano(J, F, p);
    }
  }
  /* =======================================================
     O ATO DE TOMAR (dono, 28/12/2026: "o ato de tomar a bandeira deve ser mais bem trabalhado")
     Era num quadro só: o portador caía, a peça virava 'tomada' e sumia da tela. Agora:
       1. AGARRAR — quem encosta no portador de pé pega o pano: um puxa de cada lado por um instante. Ele se solta, ou vai ao
          chão (sem largar a peça). Com o presidente no pano, o BATER decide: apertou tudo, derruba e leva;
       2. A PUXADA — o portador caiu ferido ou preso. Se há gente dos dois lados em cima, dois puxam, e o número de cada
          lado pesa; se só há de um lado, é dele. Com o presidente no pano, o BATER decide;
       3. ARRANCOU — ergue por cima da cabeça, os dele fecham em volta, a dona sente, a câmera olha um instante;
       4. LEVA — a peça fica na mão de quem tomou, de cabeça pra baixo, atrás do bonde dele. Dois ou três da dona correm atrás: se ele
          cair, a puxada é de novo, e ela pode voltar pra casa.
     Continua valendo que SÓ PERDE A PEÇA QUEM CAI (09/09/2026), e `fimDasFaixas` devolve o mesmo de sempre.
     ======================================================= */
  const PANO = {puxa:2.4, perto:110, amigos:110, festa:2.6, roda:135, agarra:1.2, folga:6, caca:7, vantagem:0.88, derruba:0.55};
  const quemTem = F => F.estado === 'tomada' ? F.tomador : F.estado === 'na-mao' ? F.portador : null;
  const inteiro = d => d.vivo && !d.caido && !d.preso && !d.sumiu && !d.entrou && !d.fugindo && !(d.derrubado > 0) && !d.noChao;
  /* quem do `lado` alcança o pano: o presidente do jogador primeiro, depois a outra ponta da faixa, depois o mais perto */
  function maosNoPano(J, F, lado, raio){
    const nota = d => (d.lider && d.doJogador ? -1e6 : 0) + (d === F.segundo ? -1e5 : 0) + U.dist2(d.x, d.y, F.x, F.y);
    return J.discos.filter(d => d.lado === lado && inteiro(d) && !d.puxando && !d.segurando && !d.seguradoPor && (!d.comFaixa || d.comFaixa === F) && !d.faixaIndo &&
                                U.dist2(d.x, d.y, F.x, F.y) < raio*raio).sort((a, b) => nota(a) - nota(b));
  }
  function largarOPano(F){
    for(const d of [F.portador, F.segundo, F.tomador]) if(d && d.comFaixa === F) d.comFaixa = false;
    F.portador = F.segundo = F.tomador = null;
  }
  function soltarPuxada(F){
    const P = F.puxada; if(!P) return;
    for(const d of [P.a, P.b]) if(d && d.puxando === F) d.puxando = null;
    F.puxada = null;
  }
  /* `a`, quem quer a peça; `b`, quem não quer largar. `dono`: o portador de pé, no agarrão */
  function abrirPuxada(J, F, a, b, dur, dono){
    F.puxada = {a, b, ini:J.t, ate:J.t + dur, dono:dono || null, balanco:0};
    for(const d of [a, b]){ d.puxando = F; d.ataque = null; d.vx = d.vy = 0; }
    const l = [a, b].find(d => d.lider && d.doJogador);
    if(l && abrirAperto(J, l, 'pano', l === a ? b : a)){ J.aperto.F = F; F.puxada.ate = J.aperto.ate + 0.05; }
  }
  /* DE PÉ: quem encosta no portador agarra o pano */
  function agarrarOPano(J, F, p){
    if(!inteiro(p) || p.puxando || p.segurando || p.seguradoPor || J.paz || J.t < (F.cdPano || 0)) return;
    const q = porPerto(J, p.x, p.y, 34).filter(d => inimigos(d.lado, p.lado) && d.lado !== 'pm' && inteiro(d) && !d.puxando && !d.segurando && !d.seguradoPor && !d.comFaixa && !(d.atordoado > 0) &&
                                                    U.dist(d.x, d.y, p.x, p.y) < d.r + p.r + 12);
    if(!q.length) return;
    const a = q.find(d => d.lider && d.doJogador) || q[0];
    F.cdPano = J.t + PANO.folga;
    abrirPuxada(J, F, a, p, PANO.agarra, p);
  }
  function passoDaPuxada(J, F, dt){
    const P = F.puxada, lA = P.a.lado, lB = P.b.lado;
    /* quem caiu no meio dá lugar ao próximo do lado dele */
    if(P.dono){
      if(P.b.caido || P.b.preso){ soltarPuxada(F); caiuComAPeca(J, F, P.b); return; }
      if(!inteiro(P.a) || !inteiro(P.b)){ soltarPuxada(F); return; }
    } else for(const k of ['a', 'b']) if(!inteiro(P[k])){
      const lado = P[k].lado; if(P[k].puxando === F) P[k].puxando = null;
      const novo = maosNoPano(J, F, lado, PANO.amigos)[0];
      if(!novo){ const o = P[k === 'a' ? 'b' : 'a']; soltarPuxada(F); if(inteiro(o)) ficarCom(J, F, o); else pecaNoChao(J, F); return; }
      P[k] = novo; novo.puxando = F; novo.ataque = null;
    }
    const a = P.a, b = P.b;
    /* um de cada lado do pano, esticado entre os dois, indo e vindo */
    let dx = b.x - a.x, dy = b.y - a.y; const q = hyp(dx, dy) || 1; dx /= q; dy /= q;
    const falta = 34 - q, passo = Math.max(-60, Math.min(60, falta*4))*dt/2, vai = Math.sin((J.t - P.ini)*7.5)*14*dt;
    A.mover(a, -dx*passo + dx*vai, -dy*passo + dy*vai); A.mover(b, dx*passo + dx*vai, dy*passo + dy*vai);
    a.rumo = Math.atan2(b.x - a.x, b.y - a.y); b.rumo = Math.atan2(a.x - b.x, a.y - b.y); a.viraPara = b.viraPara = null;
    if(P.dono){ F.x = b.x; F.y = b.y; } else { F.x = (a.x + b.x)/2; F.y = (a.y + b.y)/2; }
    if(J.t < P.ate) return;
    soltarPuxada(F);
    if(P.dono){
      if(P.venceu === lA){ b.caiuDe = a; tombo(J, a, b); derrubar(J, b); largarOPano(F); ficarCom(J, F, a); return; }
      /* sem o presidente, o portador se solta na maioria das vezes; senão vai ao chão, com a peça na mão */
      if(P.fraco !== lA && U.rng() < PANO.derruba){ b.caiuDe = a; aoChao(J, b, 1.0); }
      else { a.cdBater = Math.max(a.cdBater, J.t + 0.7); a.tremor = 3; }
      return;
    }
    let ganhou = P.venceu;
    if(!ganhou){
      const nA = maosNoPano(J, F, lA, PANO.perto).length, nB = maosNoPano(J, F, lB, PANO.perto).length;
      const chance = U.limitar(PANO.vantagem + 0.06*(nA - nB) + (P.fraco === lA ? -0.2 : P.fraco === lB ? 0.2 : 0), 0.25, 0.95);
      ganhou = U.rng() < chance ? lA : lB;
    }
    const v = ganhou === lA ? a : b, o = v === a ? b : a;
    o.atordoado = Math.max(o.atordoado, 0.5); o.tremor = 4;
    ficarCom(J, F, v);
  }
  /* quem estava com a peça caiu ferido ou preso */
  function caiuComAPeca(J, F, p){
    const contra = OUTRO_LADO[p.lado];
    F.x = p.x; F.y = p.y;
    const seg = F.segundo; largarOPano(F); if(seg) F.segundo = seg;      // (a outra ponta é a primeira mão dos dela)
    const a = maosNoPano(J, F, contra, PANO.perto)[0], b = maosNoPano(J, F, p.lado, PANO.amigos)[0];
    F.segundo = null;
    if(a && b){ if(F.estado === 'na-mao') F.estado = 'disputa'; abrirPuxada(J, F, a, b, PANO.puxa); }
    else if(a) ficarCom(J, F, a);
    else if(b && p.lado !== F.lado) ficarCom(J, F, b);
    else pecaNoChao(J, F);
  }
  /* sem ninguém em cima: fica no chão, perdida pra dona como sempre foi, até alguém dos dois passar por ela */
  function pecaNoChao(J, F){
    const nova = F.estado !== 'tomada';
    largarOPano(F); F.estado = 'tomada'; F.tomadaPor = OUTRO_LADO[F.lado]; F.noChao = true;
    if(nova) avisarTomada(J, F);
  }
  function avisarTomada(J, F){
    if(F.tTomada != null && J.t - F.tTomada < 3) return;
    F.tTomada = J.t;
    logar(J, F.tipo === 'bandeira' ? _t('Tomaram a bandeira da {nome}!', {nome:F.nome})
                                   : _t('Tomaram a faixa da {nome}!', {nome:F.nome}), 'r');
    aviso(J, F.tipo === 'bandeira' ? _t('Bandeira tomada!') : _t('Faixa tomada!'), '#ffd35a');
  }
  function ficarCom(J, F, d){
    const eraDeles = F.estado === 'tomada' && !F.noChao || !!F.levada;
    largarOPano(F); F.noChao = false; d.comFaixa = F; F.x = d.x; F.y = d.y; F.cdPano = J.t + PANO.folga;
    if(d.lado === F.lado){
      const voltou = F.estado === 'tomada';
      F.estado = 'na-mao'; F.portador = d; F.tomadaPor = null; F.levada = false;
      if(voltou){
        d.ergueAte = J.t + 1.3;
        for(const o of porPerto(J, d.x, d.y, PANO.roda)) if(o.lado === F.lado && o !== d && inteiro(o)){ o.senteAte = 0; o.vibraAte = J.t + 1.2; o.rodaDe = d; }
        logar(J, F.tipo === 'bandeira' ? _t('A {nome} retomou a bandeira!', {nome:F.nome}) : _t('A {nome} retomou a faixa!', {nome:F.nome}), 'a');
        aviso(J, F.tipo === 'bandeira' ? _t('Bandeira retomada!') : _t('Faixa retomada!'), '#7fc2a0');
      }
      return;
    }
    F.estado = 'tomada'; F.tomadaPor = d.lado; F.tomador = d; F.levada = true;
    d.ergueAte = J.t + PANO.festa;
    if(eraDeles) return;                                       // (passou de mão entre os que já tinham tomado)
    avisarTomada(J, F);
    J.olhaPeca = {d, ate:J.t + 1.8, ini:J.t};
    const cacas = J.discos.length > 60 ? 3 : 2; let n = 0;
    for(const o of J.discos.slice().sort((x, y) => U.dist2(x.x, x.y, d.x, d.y) - U.dist2(y.x, y.y, d.x, d.y))){
      const q = U.dist(o.x, o.y, d.x, d.y); if(q > 270) break;
      if(o === d || !inteiro(o)) continue;
      if(o.lado === d.lado){ if(q < PANO.roda && !o.comFaixa){ o.vibraAte = J.t + PANO.festa*0.85; o.rodaDe = d; } }
      else if(o.lado === F.lado){
        if(q < 190) o.senteAte = J.t + 1.7;
        if(n < cacas && !o.lider && !o.comFaixa && !o.faixaIndo){ o.cacaPeca = {F, ate:J.t + PANO.caca}; n++; }
      }
    }
  }
  /* com a peça tomada: quem a leva, a outra ponta dela, a que ficou no chão */
  function passoDaTomada(J, F){
    const d = F.tomador;
    if(d){
      F.x = d.x; F.y = d.y;
      if(d.caido || d.preso){ caiuComAPeca(J, F, d); return; }
      if(!d.vivo || d.sumiu || d.entrou) return;
      /* o presidente ergue e passa pra um dos dele levar pra trás */
      if(d.lider && J.t > d.ergueAte + 0.5){
        const m = maosNoPano(J, F, d.lado, 130).find(x => !x.lider);
        if(m){ largarOPano(F); F.tomador = m; m.comFaixa = F; m.ergueAte = 0; }
      }
      if(J.t > d.ergueAte){ arrumarSegundo(J, F, d); agarrarOPano(J, F, d); }
      return;
    }
    if(!F.noChao) return;
    const q = porPerto(J, F.x, F.y, 40).filter(x => ((x.lado === F.lado && F.levada) || x.lado === OUTRO_LADO[F.lado]) && inteiro(x) && !x.comFaixa && !x.puxando && U.dist(x.x, x.y, F.x, F.y) < x.r + 16)[0];
    if(q){ F.estado = 'tomada'; ficarCom(J, F, q); }
  }
  /* A FAIXA SÃO DOIS: caiu a outra ponta, entra o companheiro mais perto */
  function arrumarSegundo(J, F, p){
    if(F.tipo === 'bandeira') return;
    const s = F.segundo;
    if(s && (!inteiro(s) || p.fugindo || p.sumiu || p.entrou || U.dist(s.x, s.y, p.x, p.y) > 170)){ if(s.comFaixa === F) s.comFaixa = false; F.segundo = null; }
    if(F.segundo || J.t < (F._segEm || 0) || p.fugindo) return;
    F._segEm = J.t + 1;
    const m = maosNoPano(J, F, p.lado, 90).find(x => x !== p && !x.lider && !inimigoAlcancavel(J, x, 60));
    if(m && dePe(J, p.lado) >= 6){ F.segundo = m; m.comFaixa = F; m._ladoPano = 0; }
  }
  /* quem da dona corre atrás da peça tomada */
  function alvoDaRetomada(J, d){
    const c = d.cacaPeca;
    if(!c || J.t > c.ate || c.F.estado !== 'tomada'){ d.cacaPeca = null; return null; }
    const q = c.F.tomador && !c.F.tomador.sumiu && !c.F.tomador.entrou ? c.F.tomador : null;
    if(!q && !c.F.noChao){ d.cacaPeca = null; return null; }
    return {F:c.F, quem:q, x:q ? q.x : c.F.x, y:q ? q.y : c.F.y};
  }
  /* A RODA: os de quem tomou, sem rival por perto, fecham em volta dele e vibram */
  function fecharNaRoda(J, d, dt){
    const c = d.rodaDe; if(!c || !inteiro(c) || !c.comFaixa || inimigoAlcancavel(J, d, 95)){ d.vibraAte = 0; return false; }
    const a = Math.atan2(d.y - c.y, d.x - c.x), x = c.x + Math.cos(a)*38, y = c.y + Math.sin(a)*38, q = U.dist(d.x, d.y, x, y), v = q > 5 ? 85 : 0;
    d.vx += ((q ? (x - d.x)/q : 0)*v - d.vx)*Math.min(1, dt*8); d.vy += ((q ? (y - d.y)/q : 0)*v - d.vy)*Math.min(1, dt*8);
    A.mover(d, d.vx*dt, d.vy*dt); A.barrarGrades(d, J.grades); d.viraPara = rumoPara(d, c); d._ramo = 'roda-peca'; d._alvo = null;
    return true;
  }
  /* o que a cena devolve no fim, peça a peça: tomada ou não, e por quem */
  function fimDeUmaFaixa(J, F, venceuMandante){
    if(!F) return null;
    const inimigo = OUTRO_LADO[F.lado];
    /* (acabou no meio da puxada: quem a tinha caiu, e a peça é perdida, como sempre foi) */
    let tomada = F.estado==='tomada' || F.estado==='disputa', por = F.estado==='disputa' ? inimigo : F.tomadaPor;
    if(!tomada && F.estado!=='na-mao'){
      /* SÓ PERDE A PEÇA QUEM CAI (correção do dono, 09/09/2026): a
         faixa ainda na parede só é tomada se a torcida dona não tem
         NINGUÉM de pé — quem fugiu vivo pelo túnel levou a faixa
         junto; antes, o time que debandava inteiro entregava todas */
      const donaViva = J.discos.some(d=>d.lado===F.lado && (!F.spawn || d.spawn===F.spawn) && !d.caido && !d.preso);
      const inimigoVenceu = inimigo==='mandante' ? venceuMandante : !venceuMandante;
      if(!donaViva && inimigoVenceu){ tomada = true; por = inimigo; }
    }
    return {tomada, por, tipo:F.tipo || 'faixa', lado:F.lado, torcidaId:F.torcidaId, nome:F.nome, nossa:F.nossa, estado:F.estado==='disputa' ? 'tomada' : F.estado,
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
  /* o pano em fatias por cima da linha do alambrado (`trilhoNoAlambrado`): a sombra, a beira escura e o pano */
  function desenharNoTrilho(c, F){
    const P = F.trilho, N = P.length - 1, h = F.h;
    const img = (F.img && (F.img.naturalWidth || F.img.width)) ? F.img : null;
    const iw = img ? (img.naturalWidth || img.width) : 0, ih = img ? (img.naturalHeight || img.height) : 0;
    /* a leitura corre da esquerda pra direita de quem olha do campo */
    const a = P[0], b = P[N], vira = (b[0]-a[0])*(-a[3]) + (b[1]-a[1])*a[2] < 0;
    const fatias = f => { for(let i = 0; i < N; i++){
      const p = P[i], q = P[i+1], k = vira ? N-1-i : i, fw = Math.hypot(q[0]-p[0], q[1]-p[1]);
      c.save(); c.translate((p[0]+q[0])/2, (p[1]+q[1])/2); c.rotate(Math.atan2(p[3]+q[3], p[2]+q[2]) + Math.PI/2); f(k, fw); c.restore(); } };
    const sil = img ? silhuetaDe(img) : null, pw = iw/N;
    /* a fatia passa `m` px de cada lado pra não abrir emenda, e a arte passa junto: só esticar picotava as letras */
    const fatia = (fonte, k, fw, y, m) => { if(!fonte){ c.fillRect(-fw/2 - m, y, fw + 2*m, h); return; }
      const e = m/(fw || 1)*pw, x0 = Math.max(0, k*pw - e), x1 = Math.min(iw, (k+1)*pw + e);
      c.drawImage(fonte, x0, 0, x1 - x0, ih, -fw/2 + (x0 - k*pw)/pw*fw, y, (x1 - x0)/pw*fw, h); };
    c.save(); c.globalAlpha = 0.5; c.fillStyle = '#000';
    fatias((k, fw) => fatia(sil, k, fw, -h/2 + 2.5, 0));
    c.restore();
    c.fillStyle = (F.cores && F.cores.cor) || '#555';
    fatias((k, fw) => fatia(img, k, fw, -h/2, N > 1 ? 0.6 : 0));
  }
  function desenharFaixa(c, J, F){
    if(!F || (F.estado==='tomada' && !F.tomador)) return;
    /* as emendadas em volta da principal */
    if(F.linha && F.estado==='exposta') for(const v of F.linha)
      desenharFaixa(c, J, Object.assign({}, F, v, {linha:null}));
    const bandeira = F.tipo === 'bandeira';
    let N = bandeira ? 10 : 28;
    if(F.estado==='exposta' && F.trilho){ desenharNoTrilho(c, F); return; }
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
    } else if(quemTem(F)){
      const p = quemTem(F); if(p.sumiu || p.entrou) return;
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
    if(v && (v.chegou || v.andando) && !v.aPe && !v.semCarro){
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
      if(J.t < g.nasce) continue;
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

  return {cenaDaPirotecnia,_lugaresNaArquibancada: lugaresNaArquibancada, _lugaresNoSetor: lugaresNoSetor, FORMACOES, Disco, criarEstado, passo, desenhar, reforcar, brigaNaFesta, fimDaFaixa, fimDasFaixas, recolherAntesDeFugir,
          /* o simulador precisa das MESMAS fichas que a cena geraria:
             simular não pode dar ao rival um bonde diferente */
          fichasDoPerfil, fichasDaZona,
          naFrente, rumoPara, RAIO_BOMBA, MIOLO_BOMBA, podeArremessar, bater, defender, DUR_GOLPE, CAIDO_FICA, CAIDO_SOME,
          soltarDefesa, agarrar, podeAgarrar, chamar, partir, perfilDe, CD_CHAMAR,
          ladoDoJogador, ladoDeles, OUTRO_LADO,
          arremessar, alternarRecuo, noPortao, entrarNoEstadio,
          restaCd, logar, aviso, nivelMoral, romperCordao, conferirGatilho,
          iaArremesso, alvoDeFuga, conferirFim, dePe, agressivo, atacado,
          mandarEntrar, mandarFugir, emFuga, conferirPortoes,
          POSTURAS, NOME_POSTURA, alternarPostura, repartirCacadores,
          passoPM, algemar, centroDaBriga, GAS, VIATURA,
          /* os três comandos (23/11/2026) */
          apertarSequencia, APERTO, COMANDOS, comandosAtivos, darComando, BOTES, cabeBote, travaDoBote, lugarDaForma, armarBote, soltarBote, balancaDaBriga, frenteDaBriga, APARTA, ALCANCE_BOMBA:()=>P.alcanceBomba};
})();
