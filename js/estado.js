/* =========================================================
   ESTADO — o objeto da partida, save e carga
   ---------------------------------------------------------
   GDD §23.1: localStorage com exportar/importar arquivo. Save
   preso ao navegador é frágil num jogo de dez temporadas.
   ========================================================= */
window.TO = window.TO || {};

TO.estado = (function(){
  const U = TO.util;
  /* (a página de teste da cidade 3D, cidade3d.html, guarda o save dela à parte: `TO.chaveDoSave`) */
  const CHAVE = TO.chaveDoSave || 'torcida-organizada:save';
  /* versão 2: o jogo novo — sem tensão, feed só com o esqueleto.
     Save da versão 1 não abre aqui de propósito. */
  const VERSAO = 2;

  let E = null;                 // estado da partida em curso
  const ouvintes = [];

  /* quem quiser reagir a mudança de estado se inscreve aqui */
  function aoMudar(fn){ ouvintes.push(fn); }
  function mudou(){ for(const f of ouvintes) f(E); }

  /* o fechamento da semana é evento, não estado: a tela precisa saber
     que ele aconteceu pra abrir o relatório uma vez só */
  const ouvintesFecho = [];
  function aoFecharSemana(fn){ ouvintesFecho.push(fn); }

  /* -------------------------------------------------------
     NOVA PARTIDA
     ------------------------------------------------------- */
  function novo(opc){
    opc = opc || {};
    const semente = opc.semente || Math.floor(Math.random()*1e9);
    U.usarSemente(semente);

    E = {
      versao: VERSAO,
      semente,
      criadoEm: opc.agora || 0,
      /* SÓ O MODO RÁPIDO (dono, 13/11/2026: "O modo detalhista deixa de
         existir"): sem reunião mensal — as pautas chegam como mensagem da
         diretoria. O campo fica no save pra quem ainda o lê. */
      modo: 'rapido',

      data:{ ano:2026, semana:1, dia:1, absoluto:0 },   // dia 1..7, jogo no 6

      torcida: Object.assign({
        id:'propria', nome:'Fúria Independente', sigla:'FI',
        clube:_t('seu clube'), clubeId:null, cidade:_t('a cidade'), uf:'BR',
        mapa:null, bairroSede:'', cores:['#9d2222','#e8e8e8'], sedeNivel:1
      }, opc.torcida || {}),

      /* GDD §11.1: cada par tem um valor de −100 a +100. O número
         inicial sai do tipo de relação que veio da fonte; daqui pra
         frente ele se move com confronto, apoio e traição. */
      relacoes:{},

      /* GDD §12: tudo na mesma escala 0–20 */
      indicadores:{ moral:12, prestigio:6 },

      /* A RELAÇÃO COM O CLUBE (pedido do dono, 18/09/2026) é escala
         própria, 0 a 100, nascida no meio — nem contra, nem de
         joelhos. */
      relacaoClube: 50,
      sequenciaClube: [],

      dinheiro: 12000,
      membros: [],
      proximoId: 1,
      transacoes: [],
      estoque:{ bombas:4 },

      acoes:{ usadas:0 },
      /* expediente da sede: manhã, tarde e noite → id de ação */
      /* O EXPEDIENTE JÁ COMEÇA RODANDO (dono, 13/11/2026): recrutar de
         manhã e festa na sede à tarde e à noite; o jogador muda quando
         quiser */
      expediente:{ manha:'recrutar', tarde:'festa', noite:'festa' },
      /* NADA NO FEED ANTES DO PRIMEIRO JOGO (dono, 13/11/2026): a
         primeira experiência é o dia de jogo; `estreou` vira verdadeiro
         quando ele passa (feed.js) */
      estreou: false,
      /* O FEED É O JOGO, e o feed é HISTÓRICO: ele nasce vazio, é salvo
         inteiro e rola pra trás. Aqui morava `avisos:[]`, uma fita
         cortada em 12 itens que a tela consumia e jogava fora — o que
         caísse em rajada sumia pra sempre. */
      feed: [], feedFila: [], feedCtl: null,
      historicoNoites: []
    };

    if(opc.torcida){
      const f = opc.torcida;
      /* O CAIXA INICIAL É O SALDO DA FONTE × 4, piso 4.000 (decisão do
         dono, 22/09/2026): a fórmula lia `dinheiro`, campo que a fonte
         não tem, e todo mundo começava com 16.000 */
      E.dinheiro = Math.max(4000, Math.round((f.saldo||f.dinheiro||1000)*4));
      E.indicadores.prestigio = U.limitar(Math.round((f.prestigio||15)/5),0,20);
      E.indicadores.moral     = U.limitar(Math.round((f.moral||60)/5),0,20);
      E.efetivoAlvo = f.membros || 60;
      /* a torcida entra no jogo do tamanho que a fonte diz, e a sede
         sobe até caber esse tamanho (GDD §8.1) */
      E.torcida.sedeNivel = TO.membros.nivelInicialDaSede(f);

      /* semeia a diplomacia a partir do grafo importado */
      for(const outra of TO.mundo.todasTorcidas){
        if(outra.id===f.id || outra.incompleta) continue;
        const tipo = TO.mundo.relacaoBase(f.id, outra.id);
        if(tipo==='Neutro') continue;
        E.relacoes[outra.id] = TO.mundo.valorInicial(tipo);
      }
    }

    TO.membros.povoarInicial(E, opc.efetivo || E.efetivoAlvo || 34,
                             (opc.torcida||{}).cargos, E.torcida.sedeNivel);
    /* o presidente: o nome que o jogador deu na abertura (22/09/2026) */
    if(TO.membros.nomearPresidente) TO.membros.nomearPresidente(E, opc.presidente || '');
    TO.membros.sortearFila(E);
    E.forcas = {};
    TO.competicoes.usarSave(E);
    E.temporada = TO.competicoes.montarTemporada(E);
    /* a foto do ano zero: sem ela a primeira virada não teria contra o
       que comparar patrimônio, e o balanço sairia vazio */
    if(TO.almanaque) TO.almanaque.tirarFoto(E);
    sortearProximoJogo(E);
    lancar(E, _t('Caixa inicial'), 0);
    adiantarAteOPrimeiroJogo();
    mudou();
    return E;
  }

  /* O JOGO COMEÇA PERTO DO PRIMEIRO JOGO (dono, 18/11/2026: "A data de
     início do jogo deve ter menos mensagens e deve iniciar mais próximo
     do primeiro jogo do time da temporada"). A partida abria em 05/01, e
     o primeiro jogo do clube costuma cair em fevereiro: eram semanas de
     espera com dicas e avisos. Agora ela abre na segunda-feira da semana
     do primeiro compromisso (o jogo, ou a saída da caravana quando é
     fora) — na semana anterior se ele cair antes da quinta, pra sobrar
     tempo de planejar. As semanas puladas correm de verdade, caladas
     (o feed ainda não estreou): os jogos dos outros, as tabelas, o mundo.
     O que é da torcida volta ao que era no começo — o caixa, o extrato,
     os fechamentos, a moral e o prestígio, o expediente (que fica parado
     durante o pulo) — e do feed só fica o que nasceu no dia em que a
     partida abre. */
  function adiantarAteOPrimeiroJogo(){
    const meu = E.torcida && E.torcida.clubeId && TO.mundo.time(E.torcida.clubeId);
    if(!meu || !E.temporada || !TO.competicoes.agendaDoClube) return;
    const emDias = j => (j.semana-1)*7 + (j.dia-1);
    const ag = TO.competicoes.agendaDoClube(E, meu.id).filter(j => j.semana && j.dia).sort((a, b) => emDias(a) - emDias(b));
    if(!ag.length) return;
    const j = ag[0];
    const viagem = TO.financeiro.diasDaViagem ? TO.financeiro.diasDaViagem(E, j) : [];
    const ev = Math.min(emDias(j), ...viagem);
    let alvo = ev - (ev % 7);
    if(ev - alvo < 3) alvo -= 7;
    if(alvo <= 0) return;
    const guarda = {dinheiro:E.dinheiro, indicadores:Object.assign({}, E.indicadores), expediente:E.expediente,
                    membros:E.membros.length};
    E.expediente = {};
    E.inicioAbs = alvo;
    let voltas = 0;
    while((E.data.absoluto || 0) < alvo && voltas++ < 400) avancarDia();
    E.expediente = guarda.expediente;
    E.dinheiro = guarda.dinheiro;
    E.indicadores = guarda.indicadores;
    E.historicoIndicadores = [];
    E.transacoes = [];
    E.resumoMes = {}; E.mesCorrente = null; E.ultimoFechamento = null; E.ultimaSemana = null;
    E.historicoSemanas = []; E.caixaAberturaSemana = E.dinheiro; E.semanasNoVermelho = 0;
    if(E.acoes) E.acoes.feitas = [];
    E.feed = (E.feed || []).filter(m => m.quando && m.quando.abs === alvo);
    E.feedFila = (E.feedFila || []).filter(m => m.quando && m.quando.abs === alvo);
    lancar(E, _t('Caixa inicial'), 0);
  }

  /* -------------------------------------------------------
     CALENDÁRIO — data de verdade, pra bater com o cabeçalho
     ------------------------------------------------------- */
  /* semana 1 é a primeira segunda-feira do ano: assim o calendário do
     jogo bate com o do futebol, estaduais em janeiro (GDD §18.1) */
  const BASE = new Date(2026, 0, 5);
  /* só mostrado (nunca comparado): já sai no idioma do jogador */
  const SEMANA = [_t('Domingo'), _t('Segunda'), _t('Terça'), _t('Quarta'),
                  _t('Quinta'), _t('Sexta'), _t('Sábado')];

  function dataDe(est){
    const d = new Date(BASE.getTime());
    d.setDate(d.getDate() + (est.data.absoluto||0));
    return d;
  }

  /* Ponte entre o calendário do jogo (ano/semana/dia) e o de parede.
     O ano do jogo tem 52 semanas cheias — 364 dias —, então a conta é
     direta e não precisa de bissexto. */
  const DIAS_ANO = 52*7;
  function dataDaSemana(ano, semana, dia){
    const d = new Date(BASE.getTime());
    d.setDate(d.getDate() + (ano-2026)*DIAS_ANO + (semana-1)*7 + (dia-1));
    return d;
  }
  /* caminho inverso: uma data de parede vira semana e dia do jogo */
  function semanaDiaDe(data){
    const abs = Math.round((data - BASE)/86400000);
    if(abs < 0) return null;
    const ano = 2026 + Math.floor(abs/DIAS_ANO);
    const noAno = abs % DIAS_ANO;
    return {ano, semana: Math.floor(noAno/7)+1, dia: (noAno%7)+1};
  }
  /* a mesma data, deslocada em dias — o itinerário do jogo fora
     precisa nomear a véspera e o dia seguinte */
  function dataTextoEm(est, offset){
    const d = dataDe(est||E);
    d.setDate(d.getDate() + (offset||0));
    return {
      curta:`${String(d.getDate()).padStart(2,'0')}/`+
            `${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`,
      semana: SEMANA[d.getDay()]
    };
  }
  function dataTexto(est){
    const d = dataDe(est||E);
    return {
      curta:`${String(d.getDate()).padStart(2,'0')}/`+
            `${String(d.getMonth()+1).padStart(2,'0')}/${d.getFullYear()}`,
      semana: SEMANA[d.getDay()]
    };
  }

  /* =======================================================
     A FICHA DE UM JOGO (extraída em 22/08/2026)

     Era o corpo do `sortearProximoJogo`, e agora é função à parte
     porque outro lugar precisa dela: o itinerário do dia monta a linha
     a partir do jogo DAQUELE dia, e não do "próximo jogo" da semana —
     ver a nota em `itinerario.montar`.
     ======================================================= */
  function fichaDoJogo(est, agenda){
    const M = TO.mundo;
    const meu = M.time(est.torcida.clubeId);
    if(!meu) return null;
    const adv  = agenda ? M.time(agenda.adversario) : M.adversario(meu.id);
    if(!adv) return null;
    const casa = agenda ? agenda.casa : U.rng() < 0.5;
    const mandante = casa ? meu : adv, visitante = casa ? adv : meu;
    const cAdv = M.cidade(adv.mapa);
    return {
      competicao: agenda ? agenda.comp : (meu.divisao || 'Amistoso'),
      fase: agenda ? agenda.fase : '',
      compId: agenda ? agenda.compId : '',
      rodada: agenda ? agenda.rodada : 0, rodadas: agenda ? agenda.rodadas : 0,
      pontosCorridos: !!(agenda && agenda.pontosCorridos),
      mata: !!(agenda && agenda.mata),
      dia: agenda ? agenda.dia : 6,
      neutro: agenda ? agenda.neutro : null,
      casa,
      mandante:{nome:mandante.nome, sigla:mandante.sigla, cores:mandante.cores},
      visitante:{nome:visitante.nome, sigla:visitante.sigla, cores:visitante.cores},
      estadio: M.estadioDoJogo(mandante.id, visitante.id).nome,
      /* a cena dos arredores escolhe o estádio pela capacidade
         (fotos do dono, 19/08/2026) */
      capacidade: M.estadioDoJogo(mandante.id, visitante.id).capacidade,
      /* a hora vem da grade da competição (GDD §18), não de um chute */
      hora: agenda ? agenda.hora : '21:00',
      /* o que a caravana precisa saber (GDD §7.3) */
      advId: adv.id, mapaAdv: adv.mapa,
      cidadeAdv: cAdv ? cAdv.nome : (adv.cidade || ''),
      chave: `${est.data.ano}-${est.data.semana}-${adv.id}`
    };
  }

  /* O jogo da semana sai da tabela (GDD §18), não de sorteio: é o
     calendário do futebol que define a semana da torcida. Semana sem
     jogo é folga, e folga é resposta legítima — o GDD §3.1 prevê. */
  function sortearProximoJogo(est){
    const M = TO.mundo;
    const meu = M.time(est.torcida.clubeId);
    if(!meu){ est.proximoJogo = null; return; }

    const agenda = est.temporada
      ? TO.competicoes.jogoDaSemana(est, meu.id, est.data.semana) : null;
    if(est.temporada && !agenda){
      est.proximoJogo = null;
      est.postura = 'folga';
      return;
    }

    est.proximoJogo = fichaDoJogo(est, agenda);
    /* torcida organizada não falta jogo: a postura é consequência do
       calendário, não escolha (o que se decide é o tamanho da caravana) */
    est.postura = TO.financeiro.postura(est);
  }

  /* O JOGO DA SEMANA ACOMPANHA A AGENDA (correção do dono, 21/09/2026):
     o árbitro da agenda roda todo dia (`jogarDia`) e pode mudar o dia
     do nosso jogo — ou tirá-lo da semana, ou trazer um pra ela. A
     ficha em `E.proximoJogo` era tirada na segunda e nunca mais
     conferida: caravana, ataque no dia de jogo e cobrança da estrada
     liam um dia que já não era o do jogo. Se a ficha não bate mais com
     a agenda, é tirada de novo; a chave do plano é por adversário,
     então o plano feito continua valendo quando só o dia mudou. */
  function conferirProximoJogo(est){
    if(!est.temporada) return;
    const meu = TO.mundo.time(est.torcida.clubeId);
    if(!meu) return;
    const agenda = TO.competicoes.jogosDaSemana(est, meu.id, est.data.semana);
    const pj = est.proximoJogo;
    if(!pj){ if(agenda.length) sortearProximoJogo(est); return; }
    const mesmo = agenda.find(j => j.adversario === pj.advId && !!j.casa === !!pj.casa);
    if(!mesmo){ sortearProximoJogo(est); return; }      // o jogo saiu da semana
    if(mesmo.dia !== pj.dia || (mesmo.hora || '') !== (pj.hora || '')){
      /* só o dia mudou: a ficha é refeita do MESMO jogo, não sorteada de
         novo — trocar de jogo no meio da semana jogaria fora a caravana
         que o jogador já planejou pra esse adversário */
      est.proximoJogo = fichaDoJogo(est, mesmo);
      est.postura = TO.financeiro.postura(est);
    }
  }

  /* -------------------------------------------------------
     FINANCEIRO MÍNIMO (o módulo completo vem depois)
     ------------------------------------------------------- */
  function lancar(est, descricao, valor){
    est = est || E;
    est.dinheiro += valor;
    est.transacoes.unshift({
      dia: `${est.data.semana}/${est.data.dia}`,
      descricao, valor
    });
    if(est.transacoes.length > 200) est.transacoes.pop();
  }

  /* MEXE NO CAIXA AGORA, SEM LINHA NO EXTRATO (decisão do dono,
     18/08/2026): bar, loja e festa poluíam a tela de transações com
     dezenas de linhas iguais — o dinheiro continua entrando na hora,
     mas a linha só sai no resumo do fim do mês. `conta` marca quantos
     eventos o grupo teve (as festas do mês). */
  function lancarNoResumo(est, grupo, valor, conta){
    est = est || E;
    est.dinheiro += valor;
    const r = est.resumoMes = est.resumoMes || {};
    const g = r[grupo] = r[grupo] || {rec:0, des:0, n:0};
    if(valor >= 0) g.rec += valor; else g.des -= valor;
    if(conta) g.n++;
  }

  /* linha de extrato SEM mexer no caixa: o dinheiro do resumo já
     entrou aos poucos pelo lancarNoResumo */
  function registrarLinha(est, descricao, valor){
    est = est || E;
    est.transacoes.unshift({
      dia: `${est.data.semana}/${est.data.dia}`,
      descricao, valor
    });
    if(est.transacoes.length > 200) est.transacoes.pop();
  }

  /* =======================================================
     O LIVRO DE MORAL E PRESTÍGIO (pedido do dono, 17/08/2026)
     Todo movimento de indicador passa por aqui, com motivo —
     é este livro que a sub-tela da Torcida mostra item a item.
     O delta gravado é o REALMENTE aplicado (o limitador de
     0–20 come o resto).
     ======================================================= */
  function mexerIndicador(est, ind, delta, motivo){
    est = est || E;
    if(!delta || !est) return 0;
    const I = est.indicadores;
    const antes = I[ind] || 0;
    I[ind] = U.limitar(antes + delta, 0, 20);
    const real = Math.round((I[ind] - antes)*100)/100;
    if(real){
      est.historicoIndicadores = est.historicoIndicadores || [];
      est.historicoIndicadores.unshift({
        dia:`${est.data.semana}/${est.data.dia}`, ano:est.data.ano,
        ind, delta: real, motivo: motivo || ''});
      if(est.historicoIndicadores.length > 300)
        est.historicoIndicadores.pop();
    }
    return real;
  }

  /* -------------------------------------------------------
     TEMPO
     ------------------------------------------------------- */
  /* O EXPEDIENTE DA SEDE roda todo dia comum: manhã, tarde e noite,
     cada turno com a ação que o jogador escolheu. Dia de jogo do clube
     e dias de caravana ficam de fora — a torcida tem mais o que fazer. */
  function rodarExpediente(est){
    /* dia fora do expediente também fica registrado no "Últimos
       turnos" — sem isso a festa sumia por semanas de calendário
       cheio e parecia bug (pedido do dono, 17/08/2026) */
    const folga = motivo => {
      const exp = est.expediente || {};
      if(!exp.manha && !exp.tarde && !exp.noite) return;
      est.acoes.feitas = est.acoes.feitas || [];
      est.acoes.feitas.push({semana:est.data.semana, dia:est.data.dia,
        id:'folga', ok:false, msg:_t('Expediente de folga: {motivo}.', {motivo})});
      if(est.acoes.feitas.length > 60) est.acoes.feitas.shift();
    };
    const meu = TO.mundo.time(est.torcida.clubeId);
    if(meu && TO.competicoes.jogosDaSemana(est, meu.id, est.data.semana)
                .some(j=>j.dia === est.data.dia))
      return folga(_t('dia de jogo do clube'));
    const cv = TO.financeiro.diasDeCaravana(est);
    if(cv.includes(est.data.dia)) return folga(_t('dia de caravana'));
    TO.acoes.rodarExpediente(est);
  }

  function avancarDia(){
    E.data.dia++;
    E.data.absoluto = (E.data.absoluto||0) + 1;

    /* a dívida cobra a loja: 30 dias no vermelho e uma vai embora
       por R$ 90 mil (ordem do dono, 02/09/2026) */
    if(TO.financeiro.venderLojaSeEndividado)
      TO.financeiro.venderLojaSeEndividado(E);

    let fecho = null;
    if(E.data.dia > 7){
      /* recolhe qualquer jogo que tenha sobrado e avança as fases */
      TO.competicoes.jogarSemana(E, E.data.semana);

      /* TÍTULO FRESCO abre a janela quente do recrutamento por 2
         semanas (tabela do dono) — estadual, copa, o que fechar */
      E.titulosVistos = E.titulosVistos || {};
      for(const c of (E.temporada ? E.temporada.competicoes : [])){
        const k = `${E.data.ano}|${c.id}`;
        if(c.campeao === E.torcida.clubeId && !E.titulosVistos[k]){
          E.titulosVistos[k] = true;
          E.janelaRecruta = {tipo:'titulo',
                             ate: TO.relacoes.semanaAbs(E) + 3};
        }
      }

      fecho = TO.financeiro.fecharSemana(E);
      const meu = TO.mundo.time(E.torcida.clubeId);
      fecho.jogo = meu ? TO.competicoes.jogoDaSemana(E, meu.id, E.data.semana) : null;
      /* (o resultado do clube mexe na moral a cada jogo, no dia dele —
         resultadosDoClubeHoje; aqui ficou só o jogo da semana pro fecho) */

      E.data.dia = 1; E.data.semana++;

      if(E.data.semana > TO.competicoes.SEMANAS_ANO){
        E.data.semana = 1; E.data.ano++;
        /* TODO MUNDO FAZ ANIVERSÁRIO (régua do dono, 20/08/2026): dos
           35 em diante o ano cobra ficha, e aos 46 o sujeito pendura a
           bandeira e vai pra Velha Guarda. O mundo envelhece junto. */
        TO.membros.envelhecer(E);
        if(TO.relacoes.envelhecerDelas) TO.relacoes.envelhecerDelas(E);
        guardarTitulos(E);
        /* o que o clube fez em campo move a moral das torcidas dele */
        for(const c of E.temporada.competicoes){
          if(c.campeao) TO.relacoes.conquistaDoClube(E, c.campeao, 'campeao', c, E.data.ano - 1);
          if(c.vice)    TO.relacoes.conquistaDoClube(E, c.vice, 'vice');
          /* o vice anima a nossa também (paridade, 12/10/2026): era só delas */
          if(c.vice === E.torcida.clubeId)
            mexerIndicador(E, 'moral', 0.8, _t('Vice: {comp}', {comp:c.nome}));
          /* (o nosso título já pagou no dia da conquista —
             resultadosDoClubeHoje; aqui só se ele escapou daquela conta) */
          if(c.campeao === E.torcida.clubeId && !pagouTitulo(E, c, E.data.ano - 1))
            mexerIndicador(E, 'moral', 2.5, _t('Título: {comp}', {comp:c.nome}));
        }
        E.classifAnterior = null;
        /* O ALMANAQUE COLHE ANTES DA VIRADA APAGAR (pedido do dono,
           21/08/2026): o placar de brigas do ano zera quando o ano
           muda, e o ranking do fechamento é o do último dia. Então o
           que a virada vai noticiar é medido AQUI, antes de qualquer
           coisa nova entrar. */
        const anoQueFecha = E.data.ano - 1;
        /* O PLACAR DE BRIGAS É LIDO PRIMEIRO, e a ordem não é gosto:
           `ranking` mede o saldo do ano de cada torcida, e medir o
           saldo ZERA o placar quando o ano virou. Lendo o ranking
           antes, o Rei da Pista saía sempre vazio. */
        /* A FOTO DAS VAGAS DA CONMEBOL sai AQUI, com a temporada
           fechada ainda de pé: a edição nova monta na primeira rodada
           do ano, quando a Série A já virou tabela zerada (correção do
           dono, 24/08/2026 — o campeão da Série B abria o ano na
           Libertadores). */
        if(TO.conmebol && TO.conmebol.fotoDasVagas)
          TO.conmebol.fotoDasVagas(E, anoQueFecha);
        const placarDoAno = TO.almanaque
          ? TO.almanaque.placarDoAnoTodo(E, anoQueFecha) : null;
        const rankingTodo = TO.almanaque ? (TO.relacoes.rankingDoPais
                    ? TO.relacoes.rankingDoPais(E)
                    : TO.relacoes.ranking(E)) : [];
        const colheita = TO.almanaque ? {
          ano: anoQueFecha,
          placar: placarDoAno,
          /* o prêmio de Torcida do Ano é nacional: colher o top 8 do
             MUNDO podia entregar oito barras e deixar o país de fora */
          ranking: rankingTodo.slice(0, 8),
          /* a dona de cada praça e de cada região (dono, 10/10/2026)
             precisa da lista inteira: a melhor de Sergipe não está no
             top 8 do país */
          rankingTodo,
          /* os campeões do ano, lidos antes de a temporada, as ligas e
             as copas da Conmebol serem remontadas */
          campeoes: TO.almanaque.campeoesDoAno
            ? TO.almanaque.campeoesDoAno(E, anoQueFecha) : null
        } : null;
        const movForca = TO.competicoes.evoluirForca(E);
        /* A FOTO DO ELENCO NA VIRADA (pedido do dono, 19/09/2026): o
           quanto o elenco do NOSSO clube andou pra cima ou pra baixo
           na evolução de fim de ano. É disso que a entrevista de
           começo de temporada fala — "a impressão é que o elenco
           piorou" — e é a única leitura honesta disponível: a força
           do elenco só se mexe aqui, uma vez por ano. */
        {
          const meu = movForca.find(x => x.id === E.torcida.clubeId);
          if(meu) E.elencoVirada = {ano:anoQueFecha, de:meu.de, para:meu.para};
        }
        const mov = TO.competicoes.aplicarSobeDesce(E);
        /* o feed das torcidas comemora e reclama no dia seguinte (30/09/2026) */
        E.sobeDesceNoFeed = mov;
        /* a torcida do clube nas cidades é viva (dono, 02/09/2026):
           fase do ano + crescimento vegetativo das praças */
        TO.mundo.evoluirTorcedores(E, mov);
        if(colheita){
          colheita.sobeDesce = mov;
          colheita.forca = movForca;
          /* os prêmios da virada (dono, 09/09/2026): pagos aqui, com o
             ranking e o placar do ano fechado ainda na mão */
          if(TO.almanaque.premiar)
            colheita.premios = TO.almanaque.premiar(E, colheita);
          /* as páginas ficam guardadas: quem as derrama no feed é o
             `eventosDoDia`, junto com o resto do dia */
          E.almanaquePendente = TO.almanaque.fecharAno(E, colheita);
        }
        for(const m of mov)
          TO.relacoes.conquistaDoClube(E, m.id,
            TO.competicoes.subiu(m.de, m.para) ? 'acesso' : 'rebaixado');
        for(const m of mov.filter(x=>x.id===E.torcida.clubeId)){
          const sub = TO.competicoes.subiu(m.de, m.para);
          /* acesso enche a fila do recrutamento; rebaixamento esvazia */
          TO.torcedores.abrirJanela(E, sub ? 1.6 : 0.45, sub ? 4 : 8);
          mexerIndicador(E, 'moral', sub ? 2 : -3,
            sub ? _t('Acesso do clube') : _t('Rebaixamento do clube'));
          /* e abre a janela de 2 semanas da tabela do dono: acesso é
             regime quente, rebaixamento é regime seco */
          E.janelaRecruta = {tipo: sub ? 'titulo' : 'rebaixamento',
                             ate: TO.relacoes.semanaAbs(E) + 2};
        }
        E.temporada = TO.competicoes.montarTemporada(E);
        /* e a foto do ano que começa, pra virada seguinte comparar */
        if(TO.almanaque) TO.almanaque.tirarFoto(E);
      }
      /* O ÁRBITRO DA AGENDA PASSA ANTES DE ESCOLHER O JOGO DA SEMANA
         (correção do dono, 21/09/2026): o `jogarSemana` acima acaba de
         criar a fase seguinte da copa, e a semana nova pode ter ficado
         com três jogos; escolher o jogo da semana antes de o árbitro
         adiar o mais leve era planejar caravana pra jogo que ia mudar
         de data no dia seguinte. */
      if(TO.competicoes.arrumarAgenda) TO.competicoes.arrumarAgenda(E);
      sortearProximoJogo(E);
      /* o mundo anda: economia das 138, relações esfriam e os
         ataques-surpresa da semana nova são agendados */
      const mundo = TO.relacoes.passarSemana(E);
      fecho.ataques = mundo.ataques;
    }

    /* o dia que começa agora */
    E.acoes.usadas = 0;
    /* as panfletagens do dia: quem vai desfazer a de quem (antes do
       expediente: a nossa desfeita não recruta) — js/mundo/dominio.js */
    if(TO.dominio && TO.dominio.panfletagensDoDia){
      try{ TO.dominio.panfletagensDoDia(E); }
      catch(err){ if(window.console) console.error('[dia] as panfletagens:', err); }
    }
    /* e as rodas nossas que a rival vai atacar hoje (o jogo 3D avisa na hora) */
    if(TO.dominio && TO.dominio.rodasDaIA){
      try{ TO.dominio.rodasDaIA(E); }
      catch(err){ if(window.console) console.error('[dia] as rodas:', err); }
    }
    rodarExpediente(E);
    TO.membros.passarDia(E);

    /* TREINO É ROTINA DA DIRETORIA (decisão do dono, 17/08/2026): todo
       dia a fila é sorteada de novo — prioridade pra quem ainda tem o
       que ganhar, sorteio no resto — e treina sozinha, sem botão. */
    TO.membros.sortearFila(E);
    TO.membros.treinarFila(E);

    /* A PAZ PROLONGADA DEPRECIA (decisão do dono, 17/08/2026): a cada
       20 dias sem participar de briga nenhuma, o prestígio cai 1 na
       régua de 0 a 100 (0,2 no indicador) e a moral cai 0,5. Toda
       briga zera o relógio — quem marca é registrarConfronto. */
    if(E.ultimaBriga === undefined) E.ultimaBriga = E.data.absoluto;
    const marcoPaz = Math.max(E.ultimaBriga, E.ultimaDepreciacao || 0);
    if(E.data.absoluto - marcoPaz >= 20){
      E.ultimaDepreciacao = E.data.absoluto;
      mexerIndicador(E, 'prestigio', -0.2, _t('20 dias sem briga'));
      mexerIndicador(E, 'moral', -0.5, _t('20 dias sem briga'));
      /* A FERRUGEM DA PAZ (régua do dono, 20/08/2026): quem não bate
         desaprende. Cada 20 dias parados tiram 0,2 de força e defesa
         de todo mundo — inclusive de quem está de molho, que é
         justamente quem está mais tempo sem rua. */
      for(const m of E.membros) TO.membros.perder(m, 0.2);
    }

    /* GDD §7.3: a caravana é cobrada na véspera do jogo da semana —
       que é também o dia em que a estrada pode ser fechada */
    for(const j of TO.financeiro.viagensDaSemana(E))
      if(E.data.dia === (j.dia||6) - 1) TO.financeiro.cobrarCaravana(E, j);
    if(E.proximoJogo && E.data.dia === (E.proximoJogo.dia||6) - 1){
      if(TO.financeiro.temCaravana(E) && TO.feed)
        TO.feed.emboscadaDaViagem(E);
    }

    /* O MUNDO DE FORA JOGA JUNTO (régua do dono, 23/08/2026): as nove
       ligas sul-americanas e as duas copas da Conmebol andam no mesmo
       dia do jogo. As ligas guardam só a classificação; a Libertadores
       e a Sul-Americana guardam os jogos, porque o clube do jogador
       pode estar nelas e isso é notícia. */
    /* OS JOGOS SAEM ANTES DAS TABELAS (23/08/2026): o país da nossa
       torcida agenda a fecha dele em `E.temporada` e é o `jogarDia`
       que a joga; se as ligas andassem primeiro, elas leriam a fecha
       do dia ainda sem placar e sorteariam por cima. */
    /* SEM SPOILER (correção do dono, 01/10/2026): os jogos do dia são
       sorteados aqui, o nosso inclusive, horas antes de a bola rolar.
       No dia em que o nosso clube joga, as competições ficam guardadas
       como estavam DE MANHÃ — só na memória, fora do save — e as telas
       de resultado (Competições, Calendário) leem esta foto enquanto o
       cartão da partida não tiver apito final (main.js, eSemSpoiler). */
    TO.estado.antesDoJogo = null;
    try{
      const jogaHoje = TO.competicoes.agendaDoClube(E, E.torcida.clubeId)
        .some(j => j.semana === E.data.semana && j.dia === E.data.dia);
      if(jogaHoje){
        const copia = o => o == null ? o
          : (typeof structuredClone === 'function' ? structuredClone(o) : JSON.parse(JSON.stringify(o)));
        TO.estado.antesDoJogo = {abs:E.data.absoluto, temporada:copia(E.temporada),
                                 ligas:copia(E.ligas), conmebol:copia(E.conmebol)};
      }
    }catch(err){ console.warn('foto de antes do jogo: ' + err.message); }
    const jogos = TO.competicoes.jogarDia(E, E.data.semana, E.data.dia);
    conferirProximoJogo(E);
    resultadosDoClubeHoje(E);
    /* PARIDADE (dono, 12/10/2026): o jogo do clube delas mexe na moral
       delas no dia, e o título paga no dia da conquista, como o nosso */
    if(TO.relacoes.resultadosDelasHoje) TO.relacoes.resultadosDelasHoje(E);

    const passoLigas = TO.ligas ? TO.ligas.rodar(E) : null;
    const passoCM    = TO.conmebol ? TO.conmebol.rodar(E) : null;
    /* e onde tem jogo tem torcida na rua: as brigas entre as IAs
       nascem dos jogos do dia (decisão do dono) — nada disso vira
       mensagem no feed; o registro mora na aba Brigas das Notícias */
    if(TO.relacoes.brigasDeHoje) TO.relacoes.brigasDeHoje(E, jogos);
    /* e o resto do mundo vive o dia: expediente das 138, tretas e
       ataques de bar do trimestre delas, surpresas e estrada */
    if(TO.relacoes.mundoDia) TO.relacoes.mundoDia(E, jogos);
    /* O DOMÍNIO DOS BAIRROS (o dono, 30/09/2026): quem domina a cidade
       ganha +0,1 de prestígio e de moral por dia; a primeira e a segunda
       maior que não dominam perdem 0,1 (js/mundo/dominio.js) */
    if(TO.dominio) TO.dominio.dia(E);
    if(TO.feed) TO.feed.eventosDoDia(E, {jogos, ligas:passoLigas,
                                        conmebol:passoCM});

    mudou();
    if(fecho) for(const f of ouvintesFecho) f(fecho, E);
    return fecho;
  }

  /* A PORTA DE ENTRADA DO FEED.
     Era uma fila de recados que a tela consumia e descartava, cortada em
     12 itens. Continua sendo a mesma chamada, do mesmo lugar, com os
     mesmos dois argumentos — o que mudou é o que acontece depois: a
     linha vira mensagem do feed, com categoria, peso e voz, e fica lá
     pra sempre. O terceiro argumento é opcional e serve pra quem sabe
     dizer de que categoria é o que está anotando; quem não passa nada
     cai em "resultado", que é o que a maioria dessas linhas é.

     O corte em 12 saiu: sem histórico, mensagem que cai em rajada some
     pra sempre, e aí a rajada vira perda. */
  function anotar(est, msg){
    /* NENHUMA notícia entra no feed sem passar pelo crivo do dono.
       Quem tinha o hábito de anotar aqui perde a voz: o registro vai
       pro console e não pra tela. */
    if(window.console) console.warn('anotar() aposentado:', msg);
  }

  /* TODO JOGO DO CLUBE MEXE NA MORAL (pedido do dono, 10/10/2026): era
     só o "jogo da semana", e o segundo jogo de uma semana cheia não
     contava. Agora cada jogo nosso paga no dia em que é jogado — e o
     TÍTULO paga no dia da conquista, não na virada do ano. */
  const chaveTitulo = (E, c, ano) => `${ano == null ? E.data.ano : ano}|${c.id}`;
  const pagouTitulo = (E, c, ano) => !!((E.titulosPagos || {})[chaveTitulo(E, c, ano)]);
  function resultadosDoClubeHoje(E){
    const meu = TO.mundo.time(E.torcida.clubeId);
    if(!meu || !E.temporada) return;
    for(const j of TO.competicoes.agendaDoClube(E, meu.id))
      if(j.semana === E.data.semana && j.dia === E.data.dia && j.jogado)
        aplicarResultadoDoClube(E, j);
    for(const c of E.temporada.competicoes){
      if(c.campeao !== meu.id || pagouTitulo(E, c)) continue;
      (E.titulosPagos = E.titulosPagos || {})[chaveTitulo(E, c)] = true;
      mexerIndicador(E, 'moral', 2.5, _t('Título: {comp}', {comp:c.nome}));
    }
  }

  /* o resultado do time mexe na moral da torcida, e é só nela: a
     satisfação do torcedor comum saiu do jogo */
  function aplicarResultadoDoClube(E, j){
    if(!j || !j.jogado) return;
    const venceu = j.gp > j.gc, perdeu = j.gp < j.gc;
    const d = venceu ? 0.6 : perdeu ? -0.6 : 0;
    mexerIndicador(E, 'moral', d,
      venceu ? _t('Vitória do clube em campo') : _t('Derrota do clube em campo'));
    /* o recrutamento olha pro último jogo (tabela do dono): vitória
       anima a praça, derrota esvazia — empate é semana comum */
    E.ultimoJogoClube = {venceu, perdeu};
    /* a sequência que o protesto na porta do CT vai ler (pedido do
       dono, 18/09/2026) */
    if(TO.relacaoClube) TO.relacaoClube.registrarResultadoClube(E, venceu, perdeu);
  }

  function guardarTitulos(E){
    if(!E.temporada) return;
    const t = E.temporada.titulos || [];
    for(const c of E.temporada.competicoes)
      if(c.campeao) t.unshift({ano:E.temporada.ano, comp:c.nome,
                               campeao:c.campeao, vice:c.vice});
    /* ~15 títulos por ano: 200 dava uns 13 anos e o Histórico por
       competição perdia o resto (dono, 25/08/2026) — cabem 800 */
    if(t.length > 800) t.length = 800;
    E.temporada.titulos = t;
  }

  /* -------------------------------------------------------
     SAVE
     ------------------------------------------------------- */
  let bloqueado = false;
  /* GDD §23.1: salvar no meio de cena em tempo real quebra o estado */
  function bloquear(v){ bloqueado = !!v; }
  function estaBloqueado(){ return bloqueado; }

  /* O DIA NA RUA NÃO VAI PRO SAVE, E NÃO PODE IR.
     `E.ruas` era o cache do dia — bondes, rotas, andarilhos, viaturas —,
     e as rotas eram listas de NÓS da malha da cidade, cada nó guardando
     os vizinhos que o guardavam de volta. `JSON.stringify` batia nisso
     e devolvia "Converting circular structure to JSON": o jogo passou um
     tempo sem save nenhum e ninguém viu, porque salvar era Ctrl+S e o
     fechamento de semana engolia o erro.

     O campo não existe mais: a rua deixou de ser simulação e virou
     resolução, e a resolução não guarda estado — ela é chamada, devolve
     o desfecho e acaba. A guarda no `stringify` FICA, e fica de
     propósito: save de partida antiga ainda traz o campo, e escrevê-lo
     de volta seria ressuscitar um cache de um sistema que saiu. */
  /* =======================================================
     O COFRE DE SAVES (pedido do dono, 23/08/2026)

     Era um slot só, escondido atrás de um Ctrl+S, e falhava calado:
     todo `salvar()` devolve `{ok, motivo}` e quase ninguém lia o
     motivo — navegador que recusa o armazenamento derrubava cinco
     anos de jogo sem uma linha na tela.

     Agora são SEIS VAGAS. A vaga `auto` é o autosave e continua na
     chave velha, pra que ninguém perca o que já tinha; as outras
     cinco são do jogador, com nome. Cada vaga guarda o save e um
     cartão pequeno ao lado — torcida, data do jogo, data de verdade
     e tamanho — pra a tela listar sem abrir 300 KB de JSON.

     E toda vaga tem UM ESPELHO FORA DO NAVEGADOR: `paraTexto`
     devolve o save comprimido em base64 e `deTexto` traz de volta.
     É o caminho que sobrevive a tudo — inclusive a página servida em
     sandbox, onde baixar arquivo não funciona.
     ======================================================= */
  /* O SAVE TEM DE CABER (medido em 23/08/2026)

     O feed guarda tudo pra sempre, que é regra do dono, e cada notícia
     de jornal carrega a PÁGINA inteira em `dados` — a rodada da Gazeta
     sozinha é 84% anexo. Medido numa partida corrida até 2031: o save
     chegou a 2.674 KB, dos quais 1.823 KB eram feed, e `localStorage`
     recusou a gravação. É por isso que save sumia ao fechar o jogo:
     estourava a cota, e como quase ninguém lia o `{ok:false}` que
     `salvar()` devolvia, o jogo seguia sem salvar, calado.

     O corte é no ANEXO, nunca na mensagem: notícia com mais de 90 dias
     vai pro save sem a página do jornal e volta como a linha de texto
     dela — que é como ela era antes de os jornais existirem. Nenhuma
     mensagem some, e o histórico continua inteiro. Medido: no ano 3 o
     feed cai de 1.116 KB pra 539 KB.

     Decisão aberta em `dados` NUNCA é tocada: o que ainda vai ser
     respondido carrega o rival, a aposta e a fase da LNT lá dentro. */
  const DIAS_COM_ANEXO = 90;

  function paraGravar(E2){
    const hoje = (E2.data && E2.data.absoluto) || 0;
    const feedLeve = (E2.feed || []).map(m=>{
      if(!m || !m.dados) return m;
      if(!m.respondido && m.peso === 'decisao') return m;
      const quando = (m.quando && m.quando.abs) || 0;
      if(hoje - quando <= DIAS_COM_ANEXO) return m;
      const copia = Object.assign({}, m);
      delete copia.dados;
      copia.semAnexo = true;      // a tela sabe por que não há jornal
      return copia;
    });
    return JSON.stringify(Object.assign({}, E2, {feed:feedLeve}),
                          (k, v) => k === 'ruas' ? undefined : v);
  }

  /* quem quiser gritar quando o save falhar se inscreve aqui: sem isto
     o erro morre no valor de retorno que ninguém lê */
  const ouvintesFalha = [];
  function aoFalharSave(fn){ ouvintesFalha.push(fn); }
  function gritar(r){
    if(r && r.ok) return r;
    for(const f of ouvintesFalha) { try{ f(r); }catch(x){} }
    return r;
  }

  const PASTA  = 'torcida-organizada:vaga:';
  const CARTAO = 'torcida-organizada:cartao:';
  const VAGAS  = ['auto', '1', '2', '3', '4', '5'];
  const chaveDaVaga  = v => v === 'auto' ? CHAVE : PASTA + v;
  const chaveCartao  = v => CARTAO + v;

  /* o armazenamento responde? devolve o porquê quando não */
  function diagnostico(){
    try{
      const k = 'torcida-organizada:teste';
      localStorage.setItem(k, '1');
      const leu = localStorage.getItem(k) === '1';
      localStorage.removeItem(k);
      return leu ? {ok:true}
                 : {ok:false, motivo:_t('o navegador aceitou gravar mas não devolveu o que gravou — o save some ao fechar')};
    }catch(e){
      return {ok:false, motivo:_t('o navegador bloqueou o armazenamento ({erro}). Janela anônima e "bloquear dados de sites" fazem isso. Use o save por texto ou por arquivo.',
              {erro:e.name || _t('erro')})};
    }
  }

  function cartaoDe(E2, nome){
    return {nome: nome || '',
            torcida: (E2.torcida||{}).nome || '—',
            sigla: (E2.torcida||{}).sigla || '',
            clube: (E2.torcida||{}).clube || '',
            ano: E2.data.ano, semana: E2.data.semana, dia: E2.data.dia,
            membros: (E2.membros||[]).length,
            quando: new Date().toISOString()};
  }

  /* o que a tela lista: uma linha por vaga, vazia ou não */
  function listarSaves(){
    return VAGAS.map(v=>{
      let cru = null, cartao = null;
      try{ cru = localStorage.getItem(chaveDaVaga(v)); }catch(e){}
      if(!cru) return {vaga:v, auto:v==='auto', vazia:true};
      try{ cartao = JSON.parse(localStorage.getItem(chaveCartao(v))); }catch(e){}
      if(!cartao){
        /* save antigo, gravado antes das vagas: lê o cartão do próprio
           save uma vez e guarda, pra não reabrir 300 KB toda vez */
        try{
          if(cru.indexOf(MARCA_Z) === 0) throw new Error('comprimido');
          const d = JSON.parse(cru);
          cartao = cartaoDe(d, v === 'auto' ? 'Autosave' : '');
          localStorage.setItem(chaveCartao(v), JSON.stringify(cartao));
        }catch(e){ cartao = {nome: v === 'auto' ? 'Autosave' : 'save', quando:null}; }
      }
      return Object.assign({vaga:v, auto:v==='auto', vazia:false,
                            bytes:cru.length}, cartao);
    });
  }

  /* O SAVE VAI COMPRIMIDO PRO NAVEGADOR (correção do dono, 22/09/2026).
     O `localStorage` tem cota por origem — na casa de 5 milhões de
     caracteres no Chrome —, e um save de 2,8 MB já batia nela com a
     partida na quinta semana. A saída "texto" já comprimia com o gzip
     do próprio navegador (CompressionStream); a vaga passa a guardar o
     MESMO formato (`TO2z:` + base64), que é 6 a 10 vezes menor. A
     compressão é assíncrona: `salvarEm` tira a foto do estado na hora
     (o `cru`), devolve na hora, e a gravação chega logo depois — falha
     de cota continua saindo pelos ouvintes de `aoFalharSave`, que é o
     aviso do canto da tela. Duas gravações seguidas na mesma vaga: só a
     última escreve (`pendentes`). O cartão da vaga é gravado na hora,
     síncrono, pra lista de vagas já mostrar a linha nova.
     `{sincrono:true}` é o caminho do `beforeunload`, que não espera
     promessa: grava o JSON cru — e pula se a última gravação
     assíncrona já cobriu este mesmo estado. Navegador sem
     CompressionStream segue no cru, como sempre. */
  const pendentes = {}, ultimoCru = {};
  function gravar(vaga, txt, tamanhoCru){
    try{
      localStorage.setItem(chaveDaVaga(vaga), txt);
      ultimoCru[vaga] = tamanhoCru.cru;
      return {ok:true, bytes:tamanhoCru.cru.length, gravados:txt.length};
    }catch(e){
      /* cota estourada é o erro mais comum, e o jogador precisa saber
         AGORA: cinco anos de jogo cabem, mas seis saves de 300 KB
         mais o resto do navegador podem não caber */
      const cota = /quota|exceeded|NS_ERROR_DOM_QUOTA/i.test(e.name+e.message);
      return gritar({ok:false, motivo: cota
        ? _t('o save ({kb} KB) não coube: apague uma vaga antiga em Jogo → Vagas, ou guarde esta partida em arquivo/texto',
             {kb:Math.round(txt.length/1024)})
        : _t('o navegador recusou gravar ({erro})', {erro:e.name || _t('erro')})});
    }
  }
  async function comprimir(cru){
    const fluxo = new Blob([cru]).stream()
      .pipeThrough(new CompressionStream('gzip'));
    const bytes = new Uint8Array(await new Response(fluxo).arrayBuffer());
    return MARCA_Z + b64De(bytes);
  }
  function salvarEm(vaga, nome, opts){
    if(!E) return {ok:false, motivo:_t('sem partida')};
    if(bloqueado) return {ok:false, motivo:_t('aguarde chegar ao estádio')};
    if(VAGAS.indexOf(vaga) < 0) return {ok:false, motivo:_t('vaga que não existe')};
    let cru;
    try{
      cru = paraGravar(E);
    }catch(e){
      return gritar({ok:false, motivo:_t('o save não virou texto: {erro}', {erro:e.message})});
    }
    const sincrono = !!(opts && opts.sincrono);
    if(sincrono && ultimoCru[vaga] === cru)
      return {ok:true, bytes:cru.length, repetido:true};   // já está gravado
    try{
      localStorage.setItem(chaveCartao(vaga),
        JSON.stringify(cartaoDe(E, nome || (vaga==='auto' ? 'Autosave' : ''))));
    }catch(e){ /* o cartão é só a etiqueta; o save de verdade vem abaixo */ }
    if(sincrono || typeof CompressionStream === 'undefined')
      return gravar(vaga, cru, {cru});
    const n = pendentes[vaga] = (pendentes[vaga] || 0) + 1;
    comprimir(cru)
      .then(z => { if(pendentes[vaga] === n) gravar(vaga, z, {cru}); })
      .catch(() => { if(pendentes[vaga] === n) gravar(vaga, cru, {cru}); });
    return {ok:true, bytes:cru.length, pendente:true};
  }

  /* o texto guardado (vaga ou colado) vira o JSON cru: comprimido,
     base64 ou cru, o prefixo diz qual é */
  async function destrinchar(txt){
    if(txt.indexOf(MARCA_Z) === 0){
      const fluxo = new Blob([bytesDe(txt.slice(MARCA_Z.length))]).stream()
        .pipeThrough(new DecompressionStream('gzip'));
      return await new Response(fluxo).text();
    }
    if(txt.indexOf(MARCA_J) === 0)
      return decodeURIComponent(escape(atob(txt.slice(MARCA_J.length))));
    return txt;
  }

  /* A CARGA É ASSÍNCRONA (22/09/2026): a vaga pode estar comprimida, e
     descomprimir é promessa. Quem chama espera o `await`. */
  async function carregarDe(vaga){
    let txt = null;
    try{ txt = localStorage.getItem(chaveDaVaga(vaga)); }catch(e){ return null; }
    if(!txt) return null;
    let cru;
    try{ cru = await destrinchar(txt); }catch(e){ return null; }
    return adotar(cru, vaga);
  }

  function apagarSave(vaga){
    try{
      localStorage.removeItem(chaveDaVaga(vaga));
      localStorage.removeItem(chaveCartao(vaga));
      return {ok:true};
    }catch(e){ return {ok:false, motivo:e.message}; }
  }

  /* põe um save de texto de pé, venha de onde vier */
  /* CLUBE QUE SAIU DO JOGO E O QUE ENTROU NA VAGA DELE (o dono,
     03/10/2026: "eu quero tirar o rio negro pra colocar o São
     Raimundo/AM"): o save antigo guarda o id e o nome velhos nas tabelas,
     nos jogos e no feed — trocados no texto, antes de virar objeto */
  const CLUBES_TROCADOS = [
    [/(^|[^a-z0-9-])rio-negro(?![a-z0-9-])/g, '$1sao-raimundo'],
    [/Atlético Rio Negro Clube/g, 'São Raimundo Esporte Clube'],
    [/Rio Negro/g, 'São Raimundo'],
  ];
  function trocarClubes(txt){
    for(const [de, para] of CLUBES_TROCADOS) txt = txt.replace(de, para);
    return txt;
  }

  function adotar(txt, vaga){
    try{
      const dados = JSON.parse(trocarClubes(txt));
      if(dados.versao !== VERSAO) return null;
      E = dados;
      /* de onde esta partida veio, só pra tela marcar a linha */
      E.vaga = vaga || null;
      U.usarSemente(E.semente || 1);
      TO.competicoes.usarSave(E);
      repararSave(E);
      mudou();
      return E;
    }catch(e){ return null; }
  }

  /* =======================================================
     O SAVE FORA DO NAVEGADOR — texto que se copia e se cola

     Comprime com o gzip do próprio navegador (CompressionStream) e
     devolve base64. Um save de 300 KB cabe em uns 25 KB de texto.
     Navegador sem CompressionStream recebe o JSON puro, com um
     prefixo dizendo qual é qual — quem lê não precisa adivinhar.
     ======================================================= */
  const MARCA_Z = 'TO2z:', MARCA_J = 'TO2j:';

  const b64De = bytes =>{
    let s = '';
    for(let i = 0; i < bytes.length; i += 8192)
      s += String.fromCharCode.apply(null, bytes.subarray(i, i+8192));
    return btoa(s);
  };
  const bytesDe = b64 =>{
    const s = atob(b64), a = new Uint8Array(s.length);
    for(let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i);
    return a;
  };

  async function paraTexto(){
    if(!E) return {ok:false, motivo:_t('sem partida')};
    let cru;
    try{ cru = paraGravar(E); }
    catch(e){ return {ok:false, motivo:_t('o save não virou texto: {erro}', {erro:e.message})}; }
    if(typeof CompressionStream === 'undefined')
      return {ok:true, texto: MARCA_J + btoa(unescape(encodeURIComponent(cru))),
              cru: cru.length};
    try{
      const fluxo = new Blob([cru]).stream()
        .pipeThrough(new CompressionStream('gzip'));
      const bytes = new Uint8Array(await new Response(fluxo).arrayBuffer());
      return {ok:true, texto: MARCA_Z + b64De(bytes), cru: cru.length};
    }catch(e){
      return {ok:true, texto: MARCA_J + btoa(unescape(encodeURIComponent(cru))),
              cru: cru.length};
    }
  }

  async function deTexto(txt){
    /* o base64 pode vir quebrado em linhas; o JSON cru não: tirar os
       espaços dele colava os nomes ("Força Azul" virava "ForçaAzul") */
    txt = String(txt||'').trim();
    if(txt[0] !== '{') txt = txt.replace(/\s+/g, '');
    if(!txt) return {ok:false, motivo:_t('não veio texto nenhum')};
    try{
      if(txt.indexOf(MARCA_Z) !== 0 && txt.indexOf(MARCA_J) !== 0 && txt[0] !== '{')
        return {ok:false, motivo:_t('isso não parece um save do jogo')};
      const cru = await destrinchar(txt);     // ou alguém colou o JSON cru
      return adotar(cru) ? {ok:true}
                         : {ok:false, motivo:_t('save de outra versão do jogo')};
    }catch(e){
      return {ok:false, motivo:_t('o texto veio quebrado ({erro})', {erro:e.name || _t('erro')})};
    }
  }

  /* o autosave e o Ctrl+S continuam entrando pela mesma porta: a vaga
     em uso, ou a `auto` quando o jogador não escolheu nenhuma */
  /* O AUTOSAVE NUNCA PISA NUMA VAGA DO JOGADOR (correção medida em
     23/08/2026): a vaga numerada era virando a vaga em uso, e o
     autosave passava por cima dela — quem guardava um ponto de
     retorno na semana 21 e seguia jogando encontrava a semana 31 lá
     quando voltava. Ponto de retorno que anda não é ponto de retorno.

     Agora é simples: o relógio grava SEMPRE na vaga `auto`; vaga
     numerada só muda quando o jogador aperta "Salvar aqui". E uma
     cópia por vez, que gravar em dois lugares dobrava o espaço — e
     espaço é justamente o que falta num save de cinco anos. */
  function salvar(){ return salvarEm('auto'); }

  /* o Continuar antigo: a vaga do autosave. A semente volta com o
     save dentro de `adotar` (mesmo save, mesma semente, mesmo feed). */
  function carregar(){ return carregarDe('auto'); }

  /* CONSERTO DE SAVE FERIDO (18/08/2026): entre a v0.12.0 e a v0.12.2,
     os botões de abertura (ideologia, expediente), ataque, caravana e
     guerra caíam por engano no tratamento do convite de festa — cada
     clique cobrava R$ 2.000 de uma "festa da undefined" e sujava as
     relações com a chave 'undefined'. Aqui o save carregado devolve o
     dinheiro e apaga a sujeira, uma vez só. */
  function repararSave(E){
    /* OS PARES INTOCADOS SAEM DO SAVE (correção do dono, 22/09/2026):
       save gravado antes desta data traz até 74 mil pares de
       `relacoesDelas` iguais ao valor inicial — 2,4 MB de nada. Podados
       na carga, uma vez; a leitura recalcula o inicial sozinha. */
    try{
      const rd = E.relacoesDelas, Mn = TO.mundo;
      if(rd && Mn && Mn.relacaoBase && Mn.valorInicial){
        let podados = 0;
        for(const k of Object.keys(rd)){
          const i = k.indexOf('|');
          if(i < 0) continue;
          if(rd[k] === Mn.valorInicial(Mn.relacaoBase(k.slice(0, i), k.slice(i+1)))){
            delete rd[k]; podados++;
          }
        }
        if(podados) console.info(`[save] ${podados} pares intocados podados de relacoesDelas`);
      }
    }catch(e){ /* a poda nunca pode derrubar a carga */ }
    /* save de antes do presidente (22/09/2026): o mais forte da
       diretoria assume, com o nome que já tinha */
    try{ if(TO.membros && TO.membros.garantirPresidente) TO.membros.garantirPresidente(E); }catch(e){}
    /* OS POSTS QUE SAÍRAM DO JOGO SAEM DO SAVE (dono, 06/10/2026: "o post
       do pixo segue existindo"): apagar a criação não apaga o que já está
       gravado. Na carga, somem da rede os tipos que o dono tirou — o pixo
       coberto e a chegada da caravana (05/10), o resultado de jogo, a
       goleada, o clássico perdido e o rebaixamento próprio (04/10) */
    try{
      const SAIRAM = new Set(['pixo', 'chegada', 'nosso-jogo', 'resultado',
                              'goleada-r', 'goleada-d', 'classico-d', 'queda']);
      const saiu = ch => SAIRAM.has(String(ch || '').split('|')[0]);
      if(Array.isArray(E.mensagens)) E.mensagens = E.mensagens.filter(m => !saiu(m && m.chave));
      if(Array.isArray(E.mensagensAgendadas))
        E.mensagensAgendadas = E.mensagensAgendadas.filter(m => !saiu(((m && m.extra) || {}).chave));
    }catch(e){ /* a faxina nunca derruba a carga */ }
    /* A TRETA APOSTADA E A LNT SAÍRAM (dono, 15/10/2026): o caixote da
       liga sai do save, e a decisão de treta ou de LNT que estava aberta
       fecha sem efeito (decisão aberta segura o tempo) */
    try{
      delete E.lnt;
      for(const m of (E.feed || []))
        if(m && !m.respondido && /^(treta|lnt-treta)$/.test(m.kind || ''))
          m.respondido = {botao:'saiu', rot:_t('Esse assunto já passou.')};
    }catch(e){}
    /* o domínio dos bairros (30/09/2026): a sede do jogador no bairro
       espalhado, quando duas sedes caíam no mesmo bairro; o domínio de
       antes da barra de 7 (15/10/2026) é refeito do zero */
    try{ if(TO.dominio) TO.dominio.reparar(E); }catch(e){}
    try{ if(TO.elenco) TO.elenco.garantirNossos(E); }catch(e){}
    /* as entrevistas saíram (13/11/2026): a que ficou aberta num save
       antigo não segura o dia */
    for(const m of (E.feed || [])) if(!m.respondido && m.kind === 'entrevista') m.respondido = {botao:'x'};
    E.feedFila = (E.feedFila || []).filter(m => m.kind !== 'entrevista');
    /* save de antes de 13/11/2026 já passou da estreia */
    if(E.estreou === undefined) E.estreou = true;
    /* (e quem já estreou não recebe as dicas do começo no meio da temporada) */
    if(E.dicasDoComeco === undefined) E.dicasDoComeco = E.estreou === false ? 0 : 3;
    /* o detalhista deixou de existir (13/11/2026): todo save vira rápido */
    E.modo = 'rapido';
    /* a ideologia saiu (13/11/2026): as regras fixas valem pra todo save */
    try{ if(TO.planejamento && TO.planejamento.politicas) TO.planejamento.politicas(E); }catch(e){}
    /* o tutorial e a ideologia saíram (13/11/2026): as decisões de
       abertura que ficaram sem resposta num save antigo não seguram o dia */
    for(const m of (E.feed || []))
      if(!m.respondido && (m.chave === 'abertura|tutorial' || m.chave === 'abertura|ideologia'))
        m.respondido = {botao:'x'};
    E.feedFila = (E.feedFila || []).filter(m => m.chave !== 'abertura|tutorial' && m.chave !== 'abertura|ideologia');
    try{
      if(E.relacoes) delete E.relacoes['undefined'];
      if(E.marcaAjuda) delete E.marcaAjuda['undefined'];
      const erradas = (E.transacoes||[]).filter(t =>
        /Presença na festa da undefined/.test(t.descricao||''));
      if(erradas.length && !E.estornoFestaFeito){
        E.estornoFestaFeito = true;
        lancar(E, _t('Estorno — cobrança errada de festa'),
               erradas.length * 2000);
      }
    }catch(e){ /* conserto nunca pode derrubar a carga do save */ }
  }

  /* tem save em QUALQUER vaga? o menu acende o Continuar por isto */
  function existeSave(){
    try{
      return VAGAS.some(v=>!!localStorage.getItem(chaveDaVaga(v)));
    }catch(e){ return false; }
  }

  /* a vaga mais recente, que é a que o Continuar abre */
  function saveMaisNovo(){
    const cheias = listarSaves().filter(x=>!x.vazia && x.quando);
    if(!cheias.length){
      const alguma = listarSaves().find(x=>!x.vazia);
      return alguma ? alguma.vaga : null;
    }
    cheias.sort((a,b)=> a.quando < b.quando ? 1 : -1);
    return cheias[0].vaga;
  }

  function exportar(){
    if(!E) return;
    const nome = `torcida-${E.torcida.nome.replace(/\s+/g,'-').toLowerCase()}`+
                 `-s${E.data.semana}.json`;
    const a = document.createElement('a');
    /* o arquivo leva a partida INTEIRA, com os jornais e tudo: quem
       exporta está fazendo arquivo morto, e arquivo não tem cota */
    a.href = URL.createObjectURL(new Blob([JSON.stringify(E,
                                   (k,v)=>k==='ruas'?undefined:v)],
                                          {type:'application/json'}));
    a.download = nome; a.click();
  }

  function importar(arquivo, aoTerminar){
    const fr = new FileReader();
    fr.onload = ()=>{
      try{
        const dados = JSON.parse(trocarClubes(fr.result));
        if(!dados.membros || !dados.data) throw new Error(_t('não parece um save'));
        E = dados;
        U.usarSemente(E.semente || 1);
        TO.competicoes.usarSave(E);
        repararSave(E);
        mudou();
        aoTerminar && aoTerminar({ok:true});
      }catch(e){
        aoTerminar && aoTerminar({ok:false, motivo:e.message});
      }
    };
    fr.readAsText(arquivo);
  }

  return {
    get E(){ return E; },
    /* só existe o modo rápido (13/11/2026) */
    rapido: () => true,
    novo, lancar, lancarNoResumo, registrarLinha,
    mexerIndicador, avancarDia, aoMudar, aoFecharSemana, mudou,
    dataTexto, dataTextoEm, dataDaSemana, semanaDiaDe, sortearProximoJogo,
          fichaDoJogo, anotar,
    DIA_JOGO:6,
    salvar, carregar, existeSave, exportar, importar,
    /* o cofre de saves (dono, 23/08/2026) */
    VAGAS, listarSaves, salvarEm, carregarDe, apagarSave, saveMaisNovo,
    paraTexto, deTexto, diagnostico, aoFalharSave, paraGravar,
    DIAS_COM_ANEXO,
    bloquear, estaBloqueado
  };
})();
