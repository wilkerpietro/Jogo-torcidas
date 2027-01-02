/* =========================================================
   FEED — o esqueleto do jogo, e nada além dele
   ---------------------------------------------------------
   Reescrito do zero. Este feed carrega SOMENTE as mensagens
   do fluxo-base definido pelo dono do jogo:

   · o OLHEIRO, que nunca falha, nas três situações — (1)
     mandantes contra rival, (2) outro jogo com rival na
     cidade, (3) visitantes contra clube de torcida rival —
     sempre com estimativa de efetivo e as opções de ataque;
   · a convocação de IR PRA GUERRA no dia do ataque marcado;
   · o ataque-surpresa SOFRIDO (bar/loja em dia comum,
     concentração em casa, pista a caminho do jogo, estrada
     na caravana);
   · o RESULTADO de todo confronto, com feridos de cada lado
     e quem saiu vencedor;
   · o PLACAR do nosso jogo na noite dele;
   · o RESUMO dos jogos do dia, nossa cidade primeiro, com o
     caminho pra Ver Competições;
   · a briga da ESCOLTA: aliado hospedado/escoltado atacado
     na nossa cidade.

   NENHUMA outra notícia entra aqui sem passar pelo crivo do
   dono. Toda notícia colateral futura é aditiva e jamais
   atrasa, substitui ou se sobrepõe a estas.

   O RITMO: cada mensagem dropada segura a próxima por 1,5s
   (quem cronometra é a casca em main.js — aqui mora a fila).
   Decisão sem resposta trava o relógio do jogo.
   ========================================================= */
window.TO = window.TO || {};

TO.feed = (function(){
  const U = TO.util;
  const M  = () => TO.mundo;
  const PL = () => TO.planejamento;

  const INTERVALO_DROP = 1500;      // ms entre uma mensagem e a próxima
  /* o corte da provocação do rival, na régua de 0 a 100 do dono:
     abaixo disso a briga foi pequena demais pra render recado */
  const PROVOCA_REGUA = 3.5;

  /* -------------------------------------------------------
     A CAIXA DE MENSAGENS
     `E.feed` é o histórico (a mais nova primeiro); `E.feedFila`
     é o que já nasceu e ainda não caiu na tela.
     ------------------------------------------------------- */
  function caixas(E){
    if(!Array.isArray(E.feed)) E.feed = [];
    if(!Array.isArray(E.feedFila)) E.feedFila = [];
    if(!Array.isArray(E.mensagens)) E.mensagens = [];
    E.feedSeq = E.feedSeq || 1;
    return E;
  }

  /* =======================================================
     MENSAGENS ENTRE TORCIDAS (pedido do dono, 08/09/2026)
     O recado de outra torcida não é notícia do feed: mora numa
     caixa própria (Notícias → Mensagens), com remetente, data e
     texto. Provocação, convite de aniversário, agradecimento pela
     presença na festa, agradecimento por receber na nossa cidade e
     o "estamos juntos" de quem recebe a gente na cidade dela. A
     casca (main.js) pendura em `aoChegarMensagem` o aviso ao lado
     do ícone e o número vermelho.
     ======================================================= */
  const ganchos = {aoChegarMensagem:null, aoSairTreta:null};
  function mensagemDe(E, torcidaId, texto, tipo, extra){
    caixas(E);
    const o = M().torcida(torcidaId);
    if(!o || !texto) return null;
    extra = extra || {};
    /* chave: a mesma mensagem não sai duas vezes (pedido da semana, trégua do ano) */
    if(extra.chave && (E.mensagens.some(x=>x.chave === extra.chave) ||
       (E.mensagensAgendadas||[]).some(x=>(x.extra||{}).chave === extra.chave))) return null;
    /* O POST DE DEPOIS (feed de rede social, pedido do dono, 30/09/2026):
       o agradecimento pela recepção sai no dia seguinte ao jogo, o da
       festa no dia seguinte à festa — "no último sábado" só é verdade
       depois do sábado. `em` é o dia absoluto em que o post aparece. */
    if(extra.em && extra.em > (E.data.absoluto||0)){
      E.mensagensAgendadas = E.mensagensAgendadas || [];
      E.mensagensAgendadas.push({de:torcidaId, texto, tipo:tipo||'recado', em:extra.em,
        extra:{chave:extra.chave || null, dados:extra.dados || null, publico:!!extra.publico,
               zona:extra.zona || null, arte:extra.arte || null}});
      return null;
    }
    /* a mesma torcida não repete o mesmo recado no mesmo dia (duas
       brigas com ela no mesmo dia davam a mesma provocação em dobro) */
    const abs = E.data.absoluto||0;
    if(E.mensagens.some(x=>x.de===torcidaId && x.texto===texto && (x.quando||{}).abs===abs))
      return null;
    const m = {id: E.feedSeq++, de:torcidaId, nome:o.nome, texto, tipo:tipo||'recado',
               chave: extra.chave || null, dados: extra.dados || null, resposta:null,
               quando:{ano:E.data.ano, semana:E.data.semana, dia:E.data.dia,
                       abs:E.data.absoluto||0}, lida:false};
    m.curtidas = curtidasDe(E, torcidaId, m.id);
    /* post PÚBLICO (a zoeira entre as outras): está no feed, mas não é
       recado pra gente — não acende o número vermelho nem avisa */
    if(extra.publico){ m.publico = true; m.lida = true; }
    /* o perfil da ZONA da torcida (30/09/2026): "Leões da TUF · Zona Sul" */
    if(extra.zona) m.zona = extra.zona;
    /* a imagem do post (01/10/2026): os dados do cartaz, desenhado na tela */
    if(extra.card) m.card = extra.card;
    /* os números da arte do post (04/10/2026): placar, anos, local */
    if(extra.arte) m.arte = extra.arte;
    E.mensagens.unshift(m);
    aparar(E);
    if(!m.publico) try{ if(ganchos.aoChegarMensagem) ganchos.aoChegarMensagem(E, m); }catch(_){}
    return m;
  }
  /* A RESPOSTA VIRA COMENTÁRIO (dono, 01/10/2026): "a mensagem se
     vangloriando e a mensagem pedindo vingança deixam o feed muito
     cheio; melhor se a da Aliança aparecesse como um comentário da
     postagem, igual ao Instagram". Quem apanhou não posta mais: comenta
     no post de quem venceu (`pai.comentarios`). */
  function comentar(E, pai, torcidaId, texto, zona){
    if(!pai || !texto) return null;
    const o = M().torcida(torcidaId);
    if(!o) return null;
    pai.comentarios = pai.comentarios || [];
    if(pai.comentarios.some(c => c.de === torcidaId && c.texto === texto)) return null;
    const c = {de:torcidaId, nome:o.nome, texto, zona:zona || null, abs:E.data.absoluto || 0,
               ano:E.data.ano, semana:E.data.semana, dia:E.data.dia};
    pai.comentarios.push(c);
    return c;
  }
  /* 300 posts no máximo; o que sai primeiro é o público mais velho —
     pedido e trégua esperando resposta não somem por causa de zoeira */
  function aparar(E){
    while(E.mensagens.length > 300){
      let i = -1;
      for(let k = E.mensagens.length - 1; k >= 0; k--) if(E.mensagens[k].publico){ i = k; break; }
      E.mensagens.splice(i >= 0 ? i : E.mensagens.length - 1, 1);
    }
  }
  const mensagensNaoLidas = E => (caixas(E), E.mensagens.filter(m=>!m.lida).length);
  function lerMensagens(E){ caixas(E); for(const m of E.mensagens) m.lida = true; }
  /* =======================================================
     PARAR DE SEGUIR E MOSTRAR MENOS (pedido do dono, 30/09/2026)
     O menu do post (⋯, à direita do cabeçalho). Só vale pro post
     PÚBLICO — o recado que é pra gente (pedido de casa, trégua,
     convite) chega sempre. `E.feedPrefs.naoSigo` guarda o perfil
     (a torcida, a zona dela ou o jornal); `E.feedPrefs.menos` guarda
     a NATUREZA do post e quantas vezes o jogador pediu menos dela:
     post de torcida distante é "longe" inteiro (o exemplo do dono:
     a zoeira de Pelotas pra quem é de Fortaleza), o de perto vai
     pelo assunto (brigas, futebol, agenda), o jornal por jornal.
     Cada pedido esconde mais: seis, oito, depois 19 em cada 20 —
     sempre os mesmos posts (sorte fixa por post), e desfazível.
     ======================================================= */
  const ASSUNTO = {zoeira:'brigas', resposta:'brigas', provocacao:'brigas', treta:'brigas', tbt:'brigas',
                   comemoracao:'futebol', reclamacao:'futebol', protesto:'futebol',
                   convocacao:'futebol', noticia:'futebol',
                   caravana:'agenda', resenha:'agenda', convite:'agenda',
                   agradecimento:'agenda', juntos:'agenda'};
  const CORTE_MENOS = [0, 60, 80, 95];
  function prefs(E){
    E.feedPrefs = E.feedPrefs || {};
    E.feedPrefs.naoSigo = E.feedPrefs.naoSigo || {};
    E.feedPrefs.menos = E.feedPrefs.menos || {};
    /* o FILTRO da rede (dono, 01/10/2026): quem o jogador deixou de
       seguir, por torcida (some tudo o que ela e as zonas dela postam),
       por clube (some a notícia de jornal SOBRE ele) e por jornal */
    E.feedPrefs.torcidas = E.feedPrefs.torcidas || {};
    E.feedPrefs.clubes = E.feedPrefs.clubes || {};
    E.feedPrefs.jornais = E.feedPrefs.jornais || {};
    return E.feedPrefs;
  }
  /* "sobre quem" é a notícia do jornal: o clube do foco do cartaz; no
     clássico sem foco, os dois — e ela só some se os dois saíram */
  function clubesDaNoticia(m){
    const c = m && m.card;
    if(!c || c.t !== 'jogo') return [];
    return c.foco ? [c.foco] : [c.c, c.f].filter(Boolean);
  }
  function seguindo(E, tipo, id){
    const P = E.feedPrefs || {};
    const mapa = tipo === 'torcida' ? P.torcidas : tipo === 'clube' ? P.clubes : P.jornais;
    return !(mapa && mapa[id]);
  }
  function seguir(E, tipo, id, sim){
    if(tipo === 'torcida' && id === E.torcida.id) return {ok:false};
    if(tipo === 'clube' && id === E.torcida.clubeId) return {ok:false};
    const P = prefs(E);
    const mapa = tipo === 'torcida' ? P.torcidas : tipo === 'clube' ? P.clubes : P.jornais;
    if(sim) delete mapa[id]; else mapa[id] = true;
    return {ok:true};
  }
  function seguirTodos(E, tipo){
    const P = prefs(E);
    if(tipo === 'torcida') P.torcidas = {}; else if(tipo === 'clube') P.clubes = {}; else P.jornais = {};
    return {ok:true};
  }
  const perfilDe = m => m.jornal ? 'j:' + m.jornal : 't:' + m.de + (m.zona ? ':' + m.zona : '');
  function naturezaDe(E, m){
    if(m.jornal) return 'jornal:' + m.jornal;
    if(m.de === E.torcida.id) return null;
    const t = M().torcida(m.de) || {};
    if(saltosDaNossa(E, t.mapa) > 1) return 'longe';
    return ASSUNTO[m.tipo] || 'outros';
  }
  const podeEsconder = (E, m) => !!m.publico && m.de !== E.torcida.id;
  function oculto(E, m){
    if(!podeEsconder(E, m) || !E.feedPrefs) return false;
    const P = E.feedPrefs;
    if(P.naoSigo && P.naoSigo[perfilDe(m)]) return true;
    if(m.jornal && P.jornais && P.jornais[m.jornal]) return true;
    if(m.de && P.torcidas && P.torcidas[m.de]) return true;
    if(m.jornal && P.clubes){
      const cs = clubesDaNoticia(m);
      if(cs.length && cs.every(id => P.clubes[id])) return true;
    }
    const n = P.menos && P.menos[naturezaDe(E, m)];
    if(!n) return false;
    return TO.mapa.hash(`menos|${m.id}`) % 100 < CORTE_MENOS[Math.min(3, n)];
  }
  function pararDeSeguir(E, idMsg){
    const m = (E.mensagens || []).find(x => x.id === idMsg);
    if(!m || !podeEsconder(E, m)) return {ok:false};
    const k = perfilDe(m);
    prefs(E).naoSigo[k] = {nome:m.jornal ? (JORNAIS[m.jornal] || {}).nome : m.nome, zona:m.zona || null};
    return {ok:true, perfil:k};
  }
  function voltarASeguir(E, perfil){ delete prefs(E).naoSigo[perfil]; return {ok:true}; }
  function mostrarMenos(E, idMsg){
    const m = (E.mensagens || []).find(x => x.id === idMsg);
    if(!m || !podeEsconder(E, m)) return {ok:false};
    const nat = naturezaDe(E, m);
    if(!nat) return {ok:false};
    const P = prefs(E);
    P.menos[nat] = Math.min(3, (P.menos[nat] || 0) + 1);
    return {ok:true, natureza:nat, nivel:P.menos[nat]};
  }
  function mostrarNormal(E, nat){ delete prefs(E).menos[nat]; return {ok:true}; }

  /* os posts marcados pra depois caem no dia deles, na ordem em que nasceram */
  function publicarAgendadas(E){
    const fila = E.mensagensAgendadas;
    if(!Array.isArray(fila) || !fila.length) return;
    const hoje = E.data.absoluto || 0;
    E.mensagensAgendadas = fila.filter(x=>x.em > hoje);
    for(const x of fila) if(x.em <= hoje) mensagemDe(E, x.de, x.texto, x.tipo, x.extra);
  }

  /* AS CURTIDAS (pedido do dono, 30/09/2026): o post de uma torcida é
     curtido pela gente dela e pela das aliadas — "a TUF tem 150 membros
     e os aliados somam 400, vai ter em torno de 300 curtidas". A conta
     é 55% da soma, com ±15% de sorte por post (fixa: o hash do post).
     Aliada é relação de 20 pra cima, a régua das festas, ou irmã de
     clube; os membros são os de hoje (a IA cresce e encolhe). A conta
     é feita quando o post nasce e fica nele. */
  const ALIADA = 20, FATOR_CURTIDA = 0.55;
  function membrosHoje(E, id){
    if(id === E.torcida.id) return (E.membros||[]).length;
    const t = (TO.relacoes.mundo(E)||{})[id];
    return Math.max(0, Math.round((t && t.membros) || (M().torcida(id)||{}).membros || 0));
  }
  function relacaoEntre(E, a, b){
    if(a === E.torcida.id) return TO.relacoes.nivel(E, b);
    if(b === E.torcida.id) return TO.relacoes.nivel(E, a);
    return TO.relacoes.relacaoDelas(E, a, b);
  }
  function curtidasDe(E, id, semente){
    let soma = membrosHoje(E, id);
    for(const o of M().jogaveis()){
      if(o.id === id || o.incompleta) continue;
      const irma = M().saoIrmas && M().saoIrmas(id, o.id);
      if(irma || relacaoEntre(E, id, o.id) >= ALIADA) soma += membrosHoje(E, o.id);
    }
    const sorte = 0.85 + (TO.mapa.hash(`curtidas|${semente}|${id}`) % 31)/100;
    return Math.max(1, Math.round(soma * FATOR_CURTIDA * sorte));
  }

  /* A NOSSA CURTIDA (dono, 01/10/2026): "não faz sentido uma curtida num
     post de rival". O coração vermelho é a curtida DA NOSSA torcida, e
     ela só vai em post nosso, de aliada (a mesma régua das curtidas:
     irmã ou relação de aliada) e em notícia do nosso clube — o jogo
     dele na Gazeta, ou a briga que a gente venceu no Porrada. O resto
     mostra a contagem com o coração vazio. */
  function curtimos(E, m){
    if(!m) return false;
    const nos = E.torcida.id, clube = E.torcida.clubeId;
    if(m.de && m.de === nos) return true;
    const c = m.card;
    if(m.jornal){
      if(c && c.t === 'jogo') return c.c === clube || c.f === clube;
      if(c && c.t === 'briga')
        return (c.a.id === nos && c.venceuA === true) || (c.b.id === nos && c.venceuA === false);
      return false;
    }
    if(!m.de) return false;
    const irma = M().saoIrmas && M().saoIrmas(nos, m.de);
    return !!irma || relacaoEntre(E, nos, m.de) >= ALIADA;
  }

  /* O JEITO DE POST (feed de rede social, pedido do dono, 30/09/2026):
     os recados viraram posts públicos — quem posta fala da praça dela,
     do clube, da competição e do dia. As peças de frase moram aqui. */
  const nomeDaPraca = mapa => ((M().cidade(mapa)||{}).nome) || mapa || '';
  const emPraca = mapa => TO.genero.em('cidade', nomeDaPraca(mapa));
  /* "Brasileirão Série D" vira "Série D", como se fala */
  const competicaoCurta = nome => String(nome || '').replace(/^Brasileirão\s+/, '');
  /* (em inglês a competição vai com "in the": "in the Série D") */
  const pelaCompeticao = nome => !nome ? ''
    : ' ' + (TO.i18n.idioma === 'en' ? TO.genero.em : TO.genero.por)('competicao', competicaoCurta(nome));
  /* "no último sábado", "na última quarta": o dia da semana tem gênero */
  const NO_ULTIMO = [null, _t('na última segunda'), _t('na última terça'), _t('na última quarta'),
                     _t('na última quinta'), _t('na última sexta'), _t('no último sábado'),
                     _t('no último domingo')];
  const noUltimoDia = dia => NO_ULTIMO[dia] || NO_ULTIMO[6];
  /* "no sábado", "na quarta" — o dia que ainda vem */
  const NO_DIA = [null, _t('na segunda'), _t('na terça'), _t('na quarta'), _t('na quinta'),
                  _t('na sexta'), _t('no sábado'), _t('no domingo')];

  /* =======================================================
     OS PERFIS DOS JORNAIS (pedido do dono, 30/09/2026)
     A Gazeta dos Sports e o Futebol e Porrada postam as matérias
     como se tivessem perfil próprio: quando a notícia cai no feed,
     o jornal posta o chapéu, a manchete e o olho dela, com o
     caminho pra ler a página inteira. A Gazeta posta o nosso jogo
     e o almanaque; o Porrada, as nossas brigas, as obras e a LNT —
     e, de vez em quando, a maior briga do dia pelo país.
     ======================================================= */
  const JORNAIS = {
    gazeta:  {nome:'Gazeta dos Sports', arroba:'@gazetadossports'},
    porrada: {nome:'Futebol e Porrada', arroba:'@futeboleporrada'}
  };
  const semTags = t => String(t || '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
  /* a curtida do jornal: a média das curtidas de quem a matéria cita */
  function curtidasDoJornal(E, ids, semente){
    const v = (ids || []).filter(Boolean).map(id => curtidasDe(E, id, semente));
    return v.length ? Math.round(v.reduce((a,b)=>a+b, 0) / v.length) : 0;
  }
  function postDoJornal(E, jornal, texto, extra){
    caixas(E);
    const J = JORNAIS[jornal];
    if(!J || !texto) return null;
    extra = extra || {};
    if(extra.chave && E.mensagens.some(x=>x.chave === extra.chave)) return null;
    const m = {id: E.feedSeq++, de:null, jornal, nome:J.nome, texto, tipo:'noticia',
               chave: extra.chave || null, dados: extra.dados || null, resposta:null,
               quando:{ano:E.data.ano, semana:E.data.semana, dia:E.data.dia,
                       abs:E.data.absoluto||0}, lida:true, publico:true};
    m.curtidas = curtidasDoJornal(E, extra.citadas || [E.torcida.id], m.id);
    if(extra.card) m.card = extra.card;
    E.mensagens.unshift(m);
    aparar(E);
    return m;
  }
  /* a notícia do feed que acabou de cair vira post do jornal dela */
  function postDaMateria(E, m){
    if(!m) return;
    const P = TO.porrada, G = TO.gazeta;
    let jornal = null, pg = null;
    if(m.kind === 'rodada' && G){ jornal = 'gazeta'; pg = G.montar(E, m); }
    else if(m.kind === 'almanaque'){ jornal = 'gazeta'; pg = (m.dados||{}).pagina; }
    else if(m.kind === 'confronto' && P){ jornal = 'porrada'; pg = P.montar(E, m); }
    else if(m.kind === 'obra' && P && P.montarObra){ jornal = 'porrada'; pg = P.montarObra(E, m); }
    if(!jornal || !pg || !pg.manchete) return;
    const chapeu = semTags(pg.chapeu), manchete = semTags(pg.manchete), olho = semTags(pg.olho);
    const texto = (chapeu ? chapeu.toUpperCase() + ' · ' : '') + manchete +
                  (/[.!?]$/.test(manchete) ? '' : '.') + (olho ? ' ' + olho : '');
    const d = m.dados || {};
    let card = null;
    if(m.kind === 'rodada' && d.nosso) card = cartazDoJogo(d.nosso, E.torcida.clubeId);
    else if(m.kind === 'confronto' && d.a && d.b){
      const a = d.a, b = d.b;
      const empate = !!d.empatou || !d.ganhamos && (a.caidos||0) === (b.caidos||0) && ((a.caidos||0) || (b.caidos||0) || (a.n||0));
      card = cartazDaBriga(a, b, empate ? null : !!d.ganhamos, NOMES_CENA[d.cena] || 'na rua',
                           d.cena || 'rua', d.bairro || '');
    }
    postDoJornal(E, jornal, texto, {chave:`jornal|${m.id}`,
      dados:{materia:m.id, aba: m.kind === 'confronto' ? 'tretas' : 'arquivo'},
      citadas:[E.torcida.id, d.torcidaId || (d.b||{}).id].filter(Boolean), card});
  }

  /* =======================================================
     AS BRIGAS DO MUNDO NO FEED (pedido do dono, 30/09/2026)
     Quem vence uma briga entre as outras posta zoando quem perdeu —
     torcidas do mesmo país, e primeiro as da nossa praça e das
     vizinhas: na nossa cidade quase sempre, a uma estrada muitas
     vezes, longe quase nunca. Uma zoeira por dia no máximo, a mais
     perto; às vezes quem apanhou responde. E o Porrada posta, em um
     dia de cada três, a maior briga do dia pelo país (ou pelo mundo).
     ======================================================= */
  const _saltos = new Map();
  function saltosDaNossa(E, mapa){
    const nossa = E.torcida.mapa;
    if(!mapa) return 9;
    if(mapa === nossa) return 0;
    const k = nossa + '>' + mapa;
    if(!_saltos.has(k)){
      let s = 9;
      try{ s = PL().saltosEntre(E, nossa, mapa); }catch(_){}
      _saltos.set(k, s);
    }
    return _saltos.get(k);
  }
  /* OS NOSSOS MAIORES RIVAIS (dono, 30/09/2026): o que acontece com
     eles — briga ganha ou perdida, clássico, título, queda — aparece no
     feed mesmo quando a regra da distância deixaria de fora */
  function nossosRivais(E){
    const o = M().torcida(E.torcida.id) || {};
    return new Set((o.maioresRivais || []).filter(id => id !== E.torcida.id));
  }
  function rivalDoClubeNosso(E, clubeId){
    if(!clubeId || clubeId === E.torcida.clubeId) return null;
    for(const id of nossosRivais(E)){
      const t = M().torcida(id);
      if(t && t.clubeId === clubeId) return t;
    }
    return null;
  }
  /* (o rótulo pode ter sido gravado já traduzido: vale nas duas formas) */
  const eh = (j, k) => j === k || j === _t(k);
  const tipoDaBriga = reg => {
    const j = String(reg.jogo || '');
    if(/×/.test(j)) return 'jogo';
    if(eh(j, 'treta marcada')) return 'treta';
    if(eh(j, 'briga de bairro')) return 'bairro';
    if(eh(j, 'ataque ao bar')) return 'bar';
    if(eh(j, 'ataque-surpresa')) return 'surpresa';
    if(eh(j, 'emboscada na estrada')) return 'estrada';
    return 'rua';
  };
  /* ONDE FOI A BRIGA (dono, 30/09/2026): o registro da briga de dia de
     jogo não guarda o ponto; ele sai fixo por briga — concentração,
     pista, arredores ou arquibancada —, pelo hash dela */
  const PONTOS_DO_JOGO = ['concentracao', 'concentracao', 'concentracao', 'pista', 'pista', 'pista',
                          'arredores', 'arredores', 'arredores', 'arquibancada'];
  function ondeDaBriga(reg){
    const t = tipoDaBriga(reg);
    if(t === 'jogo'){
      const k = PONTOS_DO_JOGO[TO.mapa.hash(`onde|${reg.ano}|${reg.semana}|${reg.dia}|${(reg.a||{}).id}|${(reg.b||{}).id}`) % PONTOS_DO_JOGO.length];
      return k === 'concentracao' ? _t('na concentração') : k === 'pista' ? _t('na pista')
           : k === 'arredores' ? _t('nos arredores do estádio') : _t('na arquibancada');
    }
    return t === 'bar' ? _t('no ataque ao bar') : t === 'treta' ? _t('na treta marcada') : t === 'bairro' ? _t('numa briga de bairro')
         : t === 'surpresa' ? _t('no ataque-surpresa') : t === 'estrada' ? _t('na estrada') : _t('na rua');
  }
  /* =======================================================
     O CARTAZ DO POST (pedido do dono, 01/10/2026)
     Os posts da Gazeta (o jogo) e do Porrada (a briga) levam uma
     imagem 2:1 que explica a notícia — escudos e placar no
     jogo; as duas torcidas, os números e a foto dos bonecos no lugar
     da briga. O post guarda só os DADOS (`m.card`); quem desenha é a
     tela (js/ui/cartaz.js), em qualquer idioma.
     ======================================================= */
  const LUGAR_ONDE = {concentracao:'na concentração', pista:'na pista', arredores:'nos arredores do estádio',
                      arquibancada:'na arquibancada', bar:'no bar', treta:'na treta marcada', bairro:'numa briga de bairro',
                      surpresa:'no ataque-surpresa', estrada:'na estrada', rua:'na rua'};
  const LUGAR_CENA = {concentracao:'praca', pista:'arredores', arredores:'arredores', arquibancada:'estadio-20',
                      bar:'bar', treta:'treta-beco', bairro:'treta-campo', surpresa:'rua', estrada:'emb-onibus', rua:'rua'};
  function lugarDaBriga(reg){
    const t = tipoDaBriga(reg);
    if(t === 'jogo')
      return PONTOS_DO_JOGO[TO.mapa.hash(`onde|${reg.ano}|${reg.semana}|${reg.dia}|${(reg.a||{}).id}|${(reg.b||{}).id}`) % PONTOS_DO_JOGO.length];
    return t;
  }
  const cartazDoJogo = (j, foco) => ({t:'jogo', c:j.c, f:j.f, gc:j.gc, gf:j.gf,
    comp:competicaoCurta(j.compNome || j.comp || ''), rod:j.rodada || j.rod || 0, fase:j.fase || '',
    pen:j.pen ? {c:j.pen.c, f:j.pen.f} : null, venceu:j.venceu || '', foco:foco || null,
    neutro:!!j.neutro});
  const ladoDoCartaz = x => ({id:x.id || x.torcidaId || null, nome:x.nome || '', n:x.n || 0,
    feridos:x.feridos != null ? x.feridos : (x.caidos || 0), presos:x.presos || 0});
  /* `venceuA`: true, false ou null (empate) */
  function cartazDaBriga(a, b, venceuA, onde, cena, cidade){
    return {t:'briga', a:ladoDoCartaz(a || {}), b:ladoDoCartaz(b || {}), venceuA,
            onde:onde || 'na rua', cena:cena || 'rua', cidade:cidade || ''};
  }
  function cartazDaBrigaIA(r){
    const k = lugarDaBriga(r);
    return cartazDaBriga(r.a, r.b, r.vencedor ? !!r.ganhouA : null, LUGAR_ONDE[k], LUGAR_CENA[k], r.cidade || '');
  }

  function textoDaZoeira(reg, P, h){
    P.onde = reg.onde || ondeDaBriga(reg);
    const venceuQuemAtacou = !!reg.ganhouA;
    const pano = reg.pano && reg.pano.para === P.nome ? reg.pano : null;
    /* texto do dono (30/09/2026) */
    /* o pano tomado é humilhação pesada (dono, 04/10/2026: "uma postagem
       pesada humilhando o rival") — a frase do dono de 30/09 segue entre elas */
    if(pano) return (pano.tipo === 'bandeira' ? [
        _t('A partir de hoje a bandeira da {perdedor} é nossa. A cidade é nossa!', P),
        _t('BANDEIRA TOMADA! A bandeira da {perdedor} agora mora na sede da {nome}, de cabeça pra baixo, que é como bandeira de quem corre fica. Quem quiser de volta sabe onde a gente está.', P),
        _t('Olha o que a {nome} trouxe pra casa: a bandeira da {perdedor}. Chegaram cheios de marra e voltaram sem nada. Vai ficar de ponta-cabeça na nossa parede pra cidade inteira ver.', P),
        _t('Bandeira de quem foge a gente pendura de cabeça pra baixo. {perdedor}, o símbolo de vocês virou troféu da {nome}. Podem chorar nos comentários.', P)] : [
        _t('A partir de hoje a faixa da {perdedor} é nossa. A cidade é nossa!', P),
        _t('FAIXA TOMADA! O pano da {perdedor} agora mora na sede da {nome}, de cabeça pra baixo, que é como pano de quem corre fica. Quem quiser de volta sabe onde a gente está.', P),
        _t('Olha o que a {nome} trouxe pra casa: a faixa da {perdedor}. Chegaram cheios de marra e voltaram sem o pano. Vai ficar de ponta-cabeça na nossa parede pra cidade inteira ver.', P),
        _t('Pano de quem foge a gente estende de cabeça pra baixo. {perdedor}, a faixa de vocês virou troféu da {nome}. Podem chorar nos comentários.', P)])[(h >>> 7) % 4];
    const t = tipoDaBriga(reg);
    let op;
    if(t === 'jogo') op = [
      _t('Dia de {jogo} e a {perdedor} achou que ia fazer a festa {onde} {emCidade}. Saíram correndo antes do apito. Respeita a {nome}!', P),
      _t('No {jogo} quem jogou bonito foi a {nome}: {n} contra {m} {onde}, e a {perdedor} voltou pra casa mais cedo.', P)];
    else if(t === 'treta') op = [
      _t('Treta marcada é pra quem aguenta. A {perdedor} topou, apareceu {emCidade} e saiu no prejuízo: {n} contra {m}, e deu {nome}.', P)];
    else if(t === 'bar') op = venceuQuemAtacou
      ? [_t('Passamos no bar da {perdedor} {emCidade} e ninguém segurou. A {nome} mandou lembranças!', P)]
      : [_t('A {perdedor} veio tomar o nosso bar {emCidade} e voltou correndo. Aqui é a casa da {nome}!', P)];
    else if(t === 'surpresa') op = venceuQuemAtacou
      ? [_t('Pegamos a {perdedor} de surpresa {emCidade}. Nem deu tempo de correr. Abraço da {nome}!', P)]
      : [_t('A {perdedor} tentou pegar a gente de surpresa {emCidade} e tomou o troco na hora. A {nome} não dorme!', P)];
    else if(t === 'estrada') op = venceuQuemAtacou
      ? [_t('Emboscada na estrada: a caravana da {perdedor} não chegou inteira. Assinado, {nome}.', P)]
      : [_t('Armaram emboscada na estrada pra gente e se deram mal. A {perdedor} que aprenda: a {nome} viaja pronta.', P)];
    else op = [];
    /* a emboscada é na estrada, não na cidade do jogo: sem o genérico
       do "hoje em {cidade} a rua foi da..." */
    if(t === 'estrada') return op[h % op.length];
    /* "tragam mais gente" só quando eles vieram em menor número */
    if(P.m < P.n) op.push(_t('Recado pra {perdedor}: da próxima vez tragam mais gente. Foi {n} contra {m} {onde}, {emCidade}, e deu {nome}.', P));
    op.push(_t('A {perdedor} veio com {m} {onde} e voltou pra casa contando os feridos. Hoje {emCidade} a rua foi da {nome}.', P));
    return op[h % op.length];
  }
  function brigasDoMundoHoje(E){
    /* as brigas que ainda não viraram post — pelo contador de brigas da
       IA, e não pela data: a guerra das subsedes roda no fechamento da
       semana, depois deste passo, e pela data ela ficaria sem post */
    const total = E.brigasIATotal || 0;
    if(E.brigasNoFeedAte == null || E.brigasNoFeedAte > total) E.brigasNoFeedAte = total;
    const novas = Math.min(total - E.brigasNoFeedAte, (E.brigasIA || []).length);
    E.brigasNoFeedAte = total;
    const hoje = (E.brigasIA || []).slice(0, novas).filter(r =>
      r.a && r.b && r.a.id !== E.torcida.id && r.b.id !== E.torcida.id);
    if(!hoje.length) return;
    const R = TO.relacoes, H = TO.mapa.hash, abs = E.data.absoluto || 0;
    const nossoPais = R.paisDaTorcida(E.torcida.id);
    const pais = id => R.paisDaTorcida(id);
    /* A ZOEIRA DE TODA BRIGA (dono, 30/09/2026): "qualquer tipo de briga
       gera mensagem na rede social" — toda briga em que uma das torcidas é
       da nossa praça ou de uma vizinha (uma estrada) vira post de quem
       venceu; as de longe e as de outro país não aparecem */
    const cands = [], rivais = nossosRivais(E);
    for(const r of hoje){
      if(!r.vencedor) continue;
      const V = r.ganhouA ? r.a : r.b, D = r.ganhouA ? r.b : r.a;
      if(pais(V.id) !== pais(D.id) || pais(V.id) !== nossoPais) continue;
      const mapaV = (M().torcida(V.id)||{}).mapa, mapaD = (M().torcida(D.id)||{}).mapa;
      const s = Math.min(saltosDaNossa(E, mapaV), saltosDaNossa(E, mapaD));
      /* briga de um dos nossos maiores rivais passa em qualquer distância */
      const rival = rivais.has(V.id) || rivais.has(D.id);
      if(s > 1 && !rival) continue;
      cands.push({r, V, D, s:rival ? -1 : s, rivalPerdeu:rivais.has(D.id)});
    }
    cands.sort((x, y) => x.s - y.s);
    /* MENOS ZOEIRA (o dono, 02/10/2026: "as brigas tendo menos volume no
       feed, pro foco ser primeiramente na logística ao redor do jogo"):
       eram mais de uma por dia, mais da metade da rede. Agora só a briga
       da NOSSA cidade ou de um rival nosso, uma por dia e três por semana;
       o Porrada segue contando as do país */
    const ZS = E.zoeiraSemana = (E.zoeiraSemana && E.zoeiraSemana[0] === `${E.data.ano}|${E.data.semana}`)
      ? E.zoeiraSemana : [`${E.data.ano}|${E.data.semana}`, 0];
    const postar = ZS[1] < 3 ? cands.filter(c => c.s <= 0).slice(0, 1) : [];
    ZS[1] += postar.length;
    for(const c of postar){
      const {r, V, D} = c;
      const h = H(`zoeira-texto|${abs}|${V.id}|${D.id}`);
      const P = {nome:V.nome, perdedor:D.nome, n:V.n, m:D.n, jogo:r.jogo || '',
                 emCidade:TO.genero.em('cidade', r.cidade || nomeDaPraca((M().torcida(V.id)||{}).mapa))};
      /* bote no bar e ataque-surpresa são coisa de zona: metade das
         vezes quem posta é a zona que foi */
      const tb = tipoDaBriga(r);
      const zona = (tb === 'bar' || tb === 'surpresa') && (h >> 3) % 2 ? ZONAS_T[(h >> 6) % 4] : null;
      if(zona) P.nome = zonaDe(V.nome, zona);
      /* O BAIRRO DA BRIGA (02/10/2026): quem venceu se gaba do bairro e
         dos pontos de domínio que levou ali */
      const dom = r.dominio && r.dominio.bairro && r.dominio.tid === V.id ? r.dominio : null;
      const gaba = dom ? ' ' + _t('{bairro} tá cada vez mais nosso: +{g} na barra.',
        {bairro:dom.bairro, g:U.numero ? U.numero(dom.ganho, 1) : dom.ganho}) : '';
      /* a foto do post (04/10/2026): o lugar da briga, quem apanhou e o pano */
      const arte = {cena:LUGAR_CENA[lugarDaBriga(r)] || 'rua', perd:D.id, bairro:nomeDoBairro((r.dominio || {}).bairro) || nomeDoBairro(r.bairro),
                    pano:r.pano && r.pano.para === V.nome ? r.pano.tipo : null};
      const pai = mensagemDe(E, V.id, textoDaZoeira(r, P, h) + gaba, 'zoeira', {publico:true, zona, chave:`zoeira|${abs}|${V.id}|${D.id}`, arte});
      if(zona) P.nome = V.nome;
      /* às vezes quem apanhou responde (o nosso rival, quase sempre) */
      if((h >> 5) % 100 < (c.rivalPerdeu ? 70 : 30)){
        const op = V.n > D.n
          ? [_t('Ganharam na covardia, {n} contra {m}. A {perdedor} não esquece, {nome}. A volta vem.', P),
             _t('Fácil ganhar com {n} contra {m}, né, {nome}? Marca um dia de igual pra igual com a {perdedor} e vamos ver.', P)]
          : [_t('Hoje foi de vocês, {nome}. Aproveitem, porque a {perdedor} volta e a conta vem cara.', P),
             _t('Uma briga não é a guerra, {nome}. A {perdedor} já está se organizando.', P)];
        const txt = op[(h >> 9) % op.length];
        comentar(E, pai, D.id, txt);
      }
    }
    /* o Porrada: a maior briga do dia no país, um dia em três (as de
       outro país não aparecem — dono, 30/09/2026) */
    if(H(`porrada-dia|${abs}`) % 100 >= 35) return;
    const tam = r => (r.a.n || 0) + (r.b.n || 0);
    /* só as brigas que o feed mostra: as de longe não aparecem nem no jornal */
    const doPais = cands.map(c => c.r).sort((x, y) => tam(y) - tam(x));
    const r = doPais[0];
    if(!r) return;
    const V = r.ganhouA ? r.a : r.b, D = r.ganhouA ? r.b : r.a;
    const t = tipoDaBriga(r);
    const P = {vencedor:V.nome, perdedor:D.nome, nV:V.n, nD:D.n,
               feridos:(r.a.feridos || 0) + (r.b.feridos || 0), jogo:r.jogo || '',
               emCidade:TO.genero.em('cidade', r.cidade || ''),
               k:hoje.filter(x => pais(x.a.id) === nossoPais && x.vencedor).length};
    const chapeu = _t('PORRADA PELO PAÍS');
    P.onde = ondeDaBriga(r);
    const como = t === 'jogo' ? _t('A {vencedor} levou a melhor sobre a {perdedor} {onde} {emCidade}, no dia de {jogo}.', P)
      : t === 'treta' ? _t('A {vencedor} levou a melhor sobre a {perdedor} numa treta marcada {emCidade}.', P)
      : t === 'bairro' ? _t('A {vencedor} levou a melhor sobre a {perdedor} numa briga de bairro {emCidade}.', P)
      : t === 'bar' ? _t('A {vencedor} levou a melhor no ataque ao bar {emCidade}, contra a {perdedor}.', P)
      : t === 'surpresa' ? _t('A {vencedor} levou a melhor sobre a {perdedor} num ataque-surpresa {emCidade}.', P)
      : t === 'estrada' ? _t('A {vencedor} levou a melhor sobre a {perdedor} numa emboscada na estrada.', P)
      : _t('A {vencedor} levou a melhor sobre a {perdedor} {emCidade}.', P);
    let texto = `${chapeu} · ${como} ` + _t('Foram {nV} contra {nD}, com {feridos} feridos.', P);
    if(r.dominio && r.dominio.bairro)
      texto += ' ' + _t('A briga foi em {bairro}: a {vencedor} somou {g} de domínio ali.',
        Object.assign({}, P, {bairro:r.dominio.bairro, g:U.numero ? U.numero(r.dominio.ganho, 1) : r.dominio.ganho}));
    if(r.pano) texto += ' ' + (r.pano.tipo === 'bandeira'
      ? _t('E a bandeira da {perdedor} trocou de dono.', P)
      : _t('E a faixa da {perdedor} trocou de dono.', P));
    if(P.k > 1) texto += ' ' + _t('Ao todo, {k} brigas pelo país hoje.', P);
    postDoJornal(E, 'porrada', texto, {chave:`porrada-dia|${abs}`, dados:{aba:'brigas'}, citadas:[V.id, D.id],
      card:cartazDaBrigaIA(r)});
  }

  /* =======================================================
     A CIDADE NO FEED (pedido do dono, 30/09/2026)
     - a Gazeta posta os jogos dos OUTROS times da nossa praça;
     - torcida de time em má fase protesta em público (3 derrotas
       nos últimos 5), e na má fase extrema (4 derrotas sem vitória,
       ou 3 com o time na zona de queda) pede a saída da diretoria —
       a nossa pelo nosso perfil, as outras primeiro na nossa praça
       e nas vizinhas;
     - as ZONAS das torcidas têm perfil: convocam pro jogo, chamam
       pra resenha e se zoam nos ataques às casas de piscina;
     - o nosso perfil posta como os outros: a caravana, o convite do
       nosso aniversário, a zoeira de quem vence com a gente.
     ======================================================= */
  const ZONAS_T = ['Norte', 'Sul', 'Leste', 'Oeste'];
  const zonaDe = (nome, zona) => _t('Zona {zona} da {nome}', {zona:_t(zona), nome});
  const nomeClube = id => (M().time(id) || {}).nome || id;
  const golsDe = (j, id) => j.c === id ? j.gc : j.gf;
  const torcidaMaior = (E, clubeId) => M().torcidasDe(clubeId).filter(o=>!o.incompleta)
    .sort((a,b)=>membrosHoje(E, b.id) - membrosHoje(E, a.id))[0] || null;
  function ligaDo(E, id){
    const cs = ((E.temporada || {}).competicoes || []).filter(c => !c.copa && (c.clubes||[]).includes(id));
    return cs.find(c => /Série|Serie|Primera|Liga/.test(c.nome || '')) || cs[0] || null;
  }
  function posicaoDe(E, id){
    const c = ligaDo(E, id);
    try{ return c ? (TO.competicoes.posicaoNaTabela(E, c.id, id) || 0) : 0; }catch(_){ return 0; }
  }
  function naZonaDeQueda(E, id){
    const c = ligaDo(E, id), pos = posicaoDe(E, id);
    if(!c || !pos || !TO.competicoes.emJogo) return false;
    const t = TO.competicoes.emJogo(c) || {};
    const nTab = (c.grupos && c.grupos.length > 1)
      ? (c.grupos.find(g => g.includes(id)) || c.clubes).length : (c.clubes || []).length;
    return !!(t.caem && pos > nTab - t.caem);
  }
  /* os últimos resultados de qualquer clube, do mais novo pro mais velho */
  function ultimosResultados(E, id, n){
    const fora = [];
    for(const comp of ((E.temporada || {}).competicoes || []))
      for(const et of [...(comp.rodadas || []), ...(comp.mata || [])])
        for(const j of (et.jogos || [])){
          if((j.c !== id && j.f !== id) || j.gc == null || j.gf == null) continue;
          const g = golsDe(j, id), h = j.c === id ? j.gf : j.gc;
          fora.push({ord:(j.s || et.semana || 0) * 10 + (j.d || et.dia || 0), r: g > h ? 'V' : g < h ? 'D' : 'E'});
        }
    return fora.sort((a,b)=>b.ord - a.ord).slice(0, n).map(x=>x.r);
  }

  /* --- a Gazeta e os outros times da cidade --- */
  function gazetaDaCidade(E, jogos){
    const meu = E.torcida.clubeId, nossa = E.torcida.mapa, abs = E.data.absoluto || 0;
    const mapa = id => (M().time(id) || {}).mapa;
    const daCidade = (jogos || []).filter(j => j.gc != null && j.gf != null && j.c !== meu && j.f !== meu &&
      (mapa(j.c) === nossa || mapa(j.f) === nossa));
    for(const j of daCidade.slice(0, 3)){
      const classico = mapa(j.c) === nossa && mapa(j.f) === nossa;
      const time = mapa(j.c) === nossa ? j.c : j.f, adv = time === j.c ? j.f : j.c;
      const g1 = golsDe(j, time), g2 = golsDe(j, adv);
      /* em casa ou fora, e a rodada ou a fase de qual competição (dono, 30/09/2026) */
      const nomeComp = competicaoCurta(j.compNome || j.comp);
      const daComp = TO.genero.d('competicao', nomeComp);
      const rodada = j.fase
        ? _t('{pelaFase} {daComp}', {pelaFase:TO.genero.por('fase', j.fase), daComp})
        : j.rodada ? _t('pela {n}ª rodada {daComp}', {n:j.rodada, daComp})
        : TO.genero.por('competicao', nomeComp);
      const P = {time:nomeClube(time), adv:nomeClube(adv), g1, g2, A:nomeClube(j.c), B:nomeClube(j.f),
                 ga:j.gc, gb:j.gf, rodada,
                 onde: j.neutro ? _t('em campo neutro') : time === j.c ? _t('em casa') : _t('fora de casa')};
      let texto = classico ? _t('CLÁSSICO DA CIDADE · {A} {ga} x {gb} {B}, {rodada}.', P)
        : g1 > g2 ? _t('O FUTEBOL DA CIDADE · {time} vence {adv} por {g1} a {g2}, {onde}, {rodada}.', P)
        : g1 < g2 ? _t('O FUTEBOL DA CIDADE · {time} perde para {adv} por {g2} a {g1}, {onde}, {rodada}.', P)
        : _t('O FUTEBOL DA CIDADE · {time} empata com {adv} em {g1} a {g2}, {onde}, {rodada}.', P);
      if(j.pen && j.venceu && M().time(j.venceu)) texto += ' ' + _t('Nos pênaltis, deu {v}.', {v:nomeClube(j.venceu)});
      else if(!j.fase && j.comp){
        /* a posição na tabela DA competição do jogo, não da liga do clube */
        let pos = 0;
        try{ pos = TO.competicoes.posicaoNaTabela(E, j.comp, time) || 0; }catch(_){}
        if(pos) texto += ' ' + _t('Com o resultado, {time} fica em {pos}º lugar.', {time:P.time, pos});
      }
      const citadas = M().torcidasDe(time).map(o=>o.id).slice(0, 2);
      postDoJornal(E, 'gazeta', texto, {chave:`gazeta-cidade|${abs}|${j.c}|${j.f}`,
        citadas: citadas.length ? citadas : [E.torcida.id], card:cartazDoJogo(j, classico ? null : time)});
    }
  }

  /* --- a convocação das zonas pro jogo em casa --- */
  function convocacoesDeHoje(E, jogos){
    const abs = E.data.absoluto || 0, H = TO.mapa.hash, nossa = E.torcida.mapa;
    /* só jogo EM CASA, e quem posta é o perfil oficial da torcida
       (texto do dono, 30/09/2026) */
    const grito = o => _t('UH {nome}!', {nome:String(o.nome || '').toUpperCase()});
    const j = E.proximoJogo;
    if(j && j.casa && j.dia === E.data.dia){
      const P = {clube:nomeClube(E.torcida.clubeId), adv:(j.visitante || {}).nome || '',
                 comp:pelaCompeticao(j.competicao), nome:E.torcida.nome, grito:grito(E.torcida)};
      mensagemDe(E, E.torcida.id, _t('Dia de {clube} x {adv}{comp}! A {nome} vai dominar a pista e a arquibancada mostrando que a cidade é nossa. {grito}', P),
        'convocacao', {publico:true, chave:`convoca|${abs}|${E.torcida.id}`,
         arte:{c:E.torcida.clubeId, f:j.advId || null, estadio:j.estadio || '', hora:j.hora || ''}});
    }
    let n = 0;
    for(const g of (jogos || [])){
      if(n >= 1 || g.c === E.torcida.clubeId || (M().time(g.c) || {}).mapa !== nossa) continue;
      if(H(`convoca-outra|${abs}|${g.c}`) % 100 >= 50) continue;
      const o = torcidaMaior(E, g.c);
      if(!o) continue;
      const P = {clube:nomeClube(g.c), adv:nomeClube(g.f), comp:pelaCompeticao(g.compNome || g.comp),
                 nome:o.nome, grito:grito(o)};
      mensagemDe(E, o.id, _t('Dia de {clube} x {adv}{comp}! A {nome} vai dominar a pista e a arquibancada mostrando que a cidade é nossa. {grito}', P),
        'convocacao', {publico:true, chave:`convoca|${abs}|${o.id}`,
         arte:{c:g.c, f:g.f, estadio:M().estadioDoJogo(g.c, g.f).nome, hora:g.hora || ''}});
      n++;
    }
  }

  /* --- a resenha da sexta: uma zona da nossa praça chama --- */
  function resenhaDaSemana(E){
    if(E.data.dia !== 5) return;
    const abs = E.data.absoluto || 0, H = TO.mapa.hash;
    if(H(`resenha|${abs}`) % 100 >= 60) return;
    const daPraca = M().torcidasEm(E.torcida.mapa).filter(o => !o.incompleta);
    if(!daPraca.length) return;
    const o = H(`resenha-quem|${abs}`) % 3 === 0
      ? M().torcida(E.torcida.id) : daPraca[H(`resenha-qual|${abs}`) % daPraca.length];
    if(!o) return;
    const zona = ZONAS_T[H(`resenha-zona|${abs}`) % 4];
    const op = [
      _t('Sábado tem resenha da Zona {zona} na casa de piscina. Só quem é de verdade: traz a camisa e a disposição!', {zona:_t(zona)}),
      _t('Resenha confirmada! A Zona {zona} se reúne no sábado na casa de piscina. Churrasco, bateria e a nossa gente.', {zona:_t(zona)})];
    mensagemDe(E, o.id, op[(H(`resenha-txt|${abs}`) >> 2) % op.length], 'resenha',
      {publico:true, zona, chave:`resenha|${abs}|${o.id}`});
  }

  /* O QUE É IMPORTANTE PRA NÓS (dono, 01/10/2026): com a rede recolhida,
     só isto vira aviso no canto — "as notícias que envolvem o clube e a
     torcida, ou provocações diretas ao clube e à torcida". O teste é
     pelos dados, não pelo texto (o nome do clube às vezes é o da
     cidade): post nosso; jornal com o nosso jogo ou a nossa briga no
     cartaz; post cuja chave carrega o nosso clube ou a nossa torcida
     (clássico, goleada, queda, zoeira da nossa briga); e o que cita a
     nossa torcida pelo nome. */
  function importante(E, m){
    if(!m) return false;
    const nos = E.torcida;
    if(m.de && m.de === nos.id) return true;
    const c = m.card;
    if(c && c.t === 'jogo' && (c.c === nos.clubeId || c.f === nos.clubeId)) return true;
    if(c && c.t === 'briga' && ((c.a || {}).id === nos.id || (c.b || {}).id === nos.id)) return true;
    const partes = String(m.chave || '').split('|');
    if(partes.includes(nos.id) || partes.includes(nos.clubeId)) return true;
    return String(m.texto || '').indexOf(nos.nome) >= 0;
  }

  /* PROTESTO E RECLAMAÇÃO SÃO DA NOSSA CIDADE (dono, 01/10/2026): a
     cobrança pública da torcida contra o próprio time — o protesto da
     má fase, a reclamação do clássico perdido, da goleada e da queda —
     só sai de torcida da nossa praça (a nossa inclusive). A zoeira e a
     provocação de rival de fora continuam. */
  const daNossaCidade = (E, o) => !!o && (o.id === E.torcida.id || o.mapa === E.torcida.mapa);

  /* --- o protesto do time em má fase (segunda-feira) --- */
  function protestosDaSemana(E){
    if(E.data.dia !== 1 || !E.temporada) return;
    E.protestos = E.protestos || {};
    const abs = E.data.absoluto || 0, H = TO.mapa.hash, R = TO.relacoes;
    const nossoPais = R.paisDaTorcida(E.torcida.id), meu = E.torcida.clubeId;
    const clubes = new Set();
    for(const o of M().jogaveis())
      if(o.clubeId && !o.incompleta && R.paisDaTorcida(o.id) === nossoPais) clubes.add(o.clubeId);
    const cands = [];
    for(const id of clubes){
      if(E.protestos[id] && abs - E.protestos[id] < 21) continue;
      const ult = ultimosResultados(E, id, 5);
      if(ult.length < 5) continue;
      const d = ult.filter(r => r === 'D').length, v = ult.filter(r => r === 'V').length;
      if(d < 3) continue;
      const queda = naZonaDeQueda(E, id);
      const extrema = (d >= 4 && !v) || (queda && d >= 3);
      const s = id === meu ? -1 : saltosDaNossa(E, (M().time(id) || {}).mapa);
      const chance = s < 0 ? 1 : s === 0 ? 0.8 : s === 1 ? 0.45 : s === 2 ? 0.2 : 0.05;
      if((H(`protesto|${abs}|${id}`) % 1000) >= chance * 1000) continue;
      cands.push({id, d, v, queda, extrema, s});
    }
    cands.sort((a,b) => a.s - b.s);
    let postados = 0;
    for(const c of cands){
      if(postados >= 2) break;
      const o = c.id === meu ? M().torcida(E.torcida.id) : torcidaMaior(E, c.id);
      if(!o || !daNossaCidade(E, o)) continue;
      postados++;
      const P = {nome:o.nome, clube:nomeClube(c.id), d:c.d, j:5};
      const sit = c.queda ? _t('{d} derrotas nos últimos {j} jogos e o time na zona de rebaixamento.', P)
                          : _t('{d} derrotas nos últimos {j} jogos.', P);
      const h = H(`protesto-txt|${abs}|${c.id}`);
      const op = c.extrema ? [
        _t('FORA, DIRETORIA! A {nome} exige a saída imediata da diretoria do {clube}. {sit} Não dá mais pra aceitar esse descaso com o clube.', Object.assign({sit}, P)),
        _t('A paciência acabou. A {nome} convoca a torcida do {clube}: é hora de a diretoria entregar os cargos. {sit}', Object.assign({sit}, P))
      ] : [
        _t('Chega de vexame! A {nome} cobra publicamente jogadores e comissão técnica do {clube}: {d} derrotas nos últimos {j} jogos não é o time que a gente carrega no peito. Queremos raça em campo!', P),
        _t('Recado da {nome} pro elenco do {clube}: a arquibancada não vai aceitar mais uma sequência dessas. {d} derrotas em {j} jogos. Honrem a camisa!', P)
      ];
      mensagemDe(E, o.id, op[(h >> 3) % op.length], 'protesto',
        {publico:true, chave:`protesto|${abs}|${c.id}`});
      E.protestos[c.id] = abs;
    }
  }

  /* --- o nosso perfil: a caravana e o convite do nosso aniversário --- */
  function nossoPerfilHoje(E){
    const abs = E.data.absoluto || 0, nos = E.torcida;
    const j = E.proximoJogo;
    if(j && !j.casa && j.dia && E.data.dia === Math.max(1, j.dia - 2) && j.mapaAdv){
      mensagemDe(E, nos.id, _t('Caravana confirmada! A {nome} estará {emCidade} {dia} pro jogo do {clube}{comp}. Quem vai, confirma presença com a diretoria!',
        {nome:nos.nome, emCidade:emPraca(j.mapaAdv), dia:NO_DIA[j.dia] || NO_DIA[6],
         clube:nomeClube(nos.clubeId), comp:pelaCompeticao(j.competicao)}),
        'caravana', {publico:true, chave:`caravana|${j.chave || abs}`,
         arte:{c:nos.clubeId, f:j.advId || null, mapa:j.mapaAdv, cidade:(M().cidade(j.mapaAdv) || {}).nome || '', dia:NO_DIA[j.dia] || NO_DIA[6]}});
    }
    const o = M().torcida(nos.id) || nos;
    const fund = o.fundacao || nos.fundacao;
    if(!fund) return;
    const hoje = dataDeHoje(E);
    let aniv = dataDoAniversario(nos.id, hoje.getFullYear(), nos);
    if(aniv < hoje) aniv = dataDoAniversario(nos.id, hoje.getFullYear() + 1, nos);
    const falta = Math.round((aniv - hoje) / 864e5);
    const idade = aniv.getFullYear() - fund;
    if(falta === 7 && idade > 0)
      mensagemDe(E, nos.id, _t('Passando aqui pra convidar todos os nossos aliados pra nossa festa de comemoração dos nossos {n} anos de história! Vai ser {data} aqui {emCidade}. Contamos com a presença de vocês.',
        {n:idade, data:fmtDia(aniv), emCidade:emPraca(nos.mapa)}),
        'convite', {publico:true, chave:`convite-nosso|${aniv.getFullYear()}`, arte:{n:idade, data:fmtDia(aniv)}});
  }

  /* =======================================================
     A RIVALIDADE NO FEED (pedido do dono, 30/09/2026)
     A torcida do rival provoca quando o outro é goleado ou rebaixado;
     quem ganha o clássico principal comemora zoando; quem sofre
     reclama em público. E a torcida comemora o acesso, o clássico e
     o título. O CLÁSSICO PRINCIPAL não existe nos dados: sai das
     torcidas — o clube rival de um clube é o que mais aparece entre
     os "maiores rivais" das torcidas dele (a Aliança, do Ceará, tem
     como maiores rivais duas torcidas do Fortaleza: Ceará × Fortaleza).
     ======================================================= */
  let _rivalDoClube = null;
  function rivalDoClube(id){
    if(!_rivalDoClube){
      _rivalDoClube = new Map();
      const conta = new Map();
      for(const o of M().jogaveis()){
        if(!o.clubeId || o.incompleta) continue;
        for(const rid of (o.maioresRivais || [])){
          const r = M().torcida(rid);
          if(!r || !r.clubeId || r.clubeId === o.clubeId) continue;
          const c = conta.get(o.clubeId) || new Map();
          c.set(r.clubeId, (c.get(r.clubeId) || 0) + 1 + (r.mapa === o.mapa ? 0.5 : 0));
          conta.set(o.clubeId, c);
        }
      }
      for(const [cl, c] of conta)
        _rivalDoClube.set(cl, [...c.entries()].sort((a,b)=>b[1]-a[1])[0][0]);
    }
    return _rivalDoClube.get(id) || null;
  }
  const ehClassico = (a, b) => rivalDoClube(a) === b || rivalDoClube(b) === a;
  /* quem fala por um clube: a nossa torcida pelo nosso, a maior pelos outros */
  const vozDoClube = (E, id) => id === E.torcida.clubeId ? M().torcida(E.torcida.id)
    : (rivalDoClubeNosso(E, id) || torcidaMaior(E, id));
  function pertoDeNos(E, ids){
    if(ids.includes(E.torcida.clubeId)) return -1;
    /* clube de um dos nossos maiores rivais: sai sempre */
    if(ids.some(id => rivalDoClubeNosso(E, id))) return -0.5;
    return Math.min(...ids.map(id => saltosDaNossa(E, (M().time(id) || {}).mapa)));
  }
  const CHANCE_RIVAL = s => s < 0 ? 1 : s === 0 ? 0.85 : s === 1 ? 0.5 : s === 2 ? 0.25 : 0.05;

  /* o clássico e a goleada de hoje: até dois casos por dia, os mais perto */
  function rivalidadesDoDia(E, jogos){
    const abs = E.data.absoluto || 0, H = TO.mapa.hash, casos = [];
    for(const j of (jogos || [])){
      if(j.gc == null || j.gf == null || j.gc === j.gf) continue;
      const V = j.gc > j.gf ? j.c : j.f, D = V === j.c ? j.f : j.c;
      const gv = Math.max(j.gc, j.gf), gd = Math.min(j.gc, j.gf);
      let caso = null;
      /* SÓ O CLÁSSICO VENCIDO (dono, 04/10/2026: "Deixe de criar post da
         torcida informando vitória, derrota ou empate do time do coração e
         de provocação do rival tomar goleada. Só vai existir a provocação
         de ganhar um clássico e quando o rival for rebaixado, e de
         comemoração quando o time subir de divisão ou ser campeão"): a
         goleada e o lamento de quem perdeu o clássico saíram */
      if(ehClassico(V, D)) caso = {tipo:'classico', V, D, ids:[V, D]};
      if(!caso) continue;
      caso.s = pertoDeNos(E, caso.ids);
      if((H(`rival-dia|${abs}|${j.c}|${j.f}`) % 1000) >= CHANCE_RIVAL(caso.s) * 1000) continue;
      Object.assign(caso, {gv, gd, comp:pelaCompeticao(j.compNome || j.comp), chave:`${abs}|${j.c}|${j.f}`,
                         arte:{c:j.c, f:j.f, gc:j.gc, gf:j.gf}});
      casos.push(caso);
    }
    casos.sort((a,b) => a.s - b.s);
    for(const c of casos.slice(0, 2)){
      const oV = vozDoClube(E, c.V), oD = vozDoClube(E, c.D);
      const h = H(`rival-txt|${c.chave}`);
      if(c.tipo === 'classico'){
        const P = {nome:oV && oV.nome, deles:oD && oD.nome, clube:nomeClube(c.V), rival:nomeClube(c.D),
                   gv:c.gv, gd:c.gd, comp:c.comp};
        if(oV){
          const op = [
            _t('O CLÁSSICO É NOSSO! {clube} {gv} x {gd} {rival}{comp}. A cidade tem dono, e a {deles} que aguente a zoeira até o próximo.', P),
            _t('Quem manda na cidade? {clube} {gv} x {gd} {rival}{comp}. A {nome} faz a festa e manda um abraço pra {deles}!', P)];
          mensagemDe(E, oV.id, op[h % op.length], 'comemoracao', {publico:true, chave:`classico-v|${c.chave}`, arte:c.arte});
        }
      }
    }
  }

  /* o título: a torcida do campeão comemora (uma vez por competição) */
  function titulosDoDia(E){
    if(!E.temporada) return;
    E.titulosNoFeed = E.titulosNoFeed || {};
    const H = TO.mapa.hash;
    for(const comp of (E.temporada.competicoes || [])){
      if(!comp.campeao) continue;
      const chave = `${E.temporada.ano}|${comp.id || comp.nome}`;
      if(E.titulosNoFeed[chave]) continue;
      E.titulosNoFeed[chave] = true;
      const s = pertoDeNos(E, [comp.campeao]);
      const nacional = !comp.regional && !/Estadual|Paulist|Carioc|Mineir|Gauch|Paranaense|Catarinense/.test(comp.nome || '');
      if(!nacional && (H(`titulo|${chave}`) % 1000) >= CHANCE_RIVAL(s) * 1000) continue;
      const o = vozDoClube(E, comp.campeao);
      if(!o) continue;
      const P = {nome:o.nome, clube:nomeClube(comp.campeao), comp:TO.genero.o('competicao', comp.nome),
                 naComp:TO.genero.em('competicao', comp.nome), ano:E.temporada.ano};
      const op = [
        _t('É CAMPEÃO! {clube} levanta {comp} de {ano}! A {nome} faz a festa: obrigado, elenco, a taça é nossa!', P),
        _t('CAMPEÃO! Deu {clube} {naComp}! A {nome} vai pra rua comemorar. Quem duvidou, que engula o grito!', P)];
      mensagemDe(E, o.id, op[H(`titulo-txt|${chave}`) % op.length], 'comemoracao', {publico:true, chave:`titulo|${chave}`});
    }
  }

  /* a virada do ano: quem subiu comemora, quem caiu reclama, e o
     rival de quem caiu provoca (a lista vem de `estado.js`) */
  function viradaDoAno(E){
    const mov = E.sobeDesceNoFeed;
    if(!Array.isArray(mov)) return;
    E.sobeDesceNoFeed = null;
    const H = TO.mapa.hash, abs = E.data.absoluto || 0;
    const casos = mov.map(m => ({m, s:pertoDeNos(E, [m.id, rivalDoClube(m.id)].filter(Boolean))}))
      .filter(c => (H(`virada|${abs}|${c.m.id}`) % 1000) < CHANCE_RIVAL(c.s) * 1000 * 1.5)
      .sort((a,b) => a.s - b.s).slice(0, 6);
    for(const {m} of casos){
      const sobe = TO.competicoes.subiu(m.de, m.para);
      const o = vozDoClube(E, m.id);
      const div = competicaoCurta(m.para);
      const P = {nome:o && o.nome, clube:nomeClube(m.id), naDivisao:TO.genero.em('competicao', div),
                 pelaDivisao:TO.genero.por('competicao', div)};
      const h = H(`virada-txt|${abs}|${m.id}`);
      if(sobe){
        if(o) mensagemDe(E, o.id, [
          _t('ACESSO! {clube} vai jogar {naDivisao}! A {nome} agradece a cada um que empurrou o time o ano inteiro. Ano que vem tem mais!', P),
          _t('SUBIU! {clube} está {naDivisao} e a {nome} não cabe em si. Foi na raça, foi na arquibancada!', P)][h % 2],
          'comemoracao', {publico:true, chave:`acesso|${m.ano}|${m.id}`});
        continue;
      }
      /* (o lamento de quem caiu saiu: fica só o "tchau" do rival, 04/10/2026) */
      const R = rivalDoClube(m.id), oR = R && vozDoClube(E, R);
      if(oR) mensagemDe(E, oR.id, [
        _t('Tchau, {clube}! Boa viagem {pelaDivisao}. A {nome} manda um abraço pra {deles}: a gente se vê daqui a uns anos.', Object.assign({deles:o ? o.nome : P.clube}, P, {nome:oR.nome})),
        _t('Caiu! {clube} vai conhecer {naDivisao}, e a {nome} vai lembrar disso por muito tempo.', Object.assign({}, P, {nome:oR.nome}))][(h >> 3) % 2],
        'provocacao', {publico:true, chave:`queda-r|${m.ano}|${m.id}`});
    }
  }

  /* =======================================================
     O NOSSO PERFIL NO RITMO DOS OUTROS (pedido do dono, 30/09/2026)
     "Falta a gente postar com a mesma frequência dos demais": além da
     convocação, da caravana, da resenha e da zoeira de briga, o perfil
     oficial da nossa torcida posta (o resultado de todo jogo do clube
     saiu em 04/10/2026) a chegada na cidade do jogo fora, e a vida da casa — sede ampliada,
     bar, loja e subsede inaugurados, faixa e bandeira novas, e cada
     marco de membros. A casa é lida por diferença contra a foto do dia
     anterior (`E.nossaFotoNoFeed`), sem gancho em cada compra.
     ======================================================= */
  /* (O POST DO RESULTADO SAIU — o nosso e o das outras torcidas —, pedido
     do dono, 04/10/2026: "Deixe de criar post da torcida informando
     vitória, derrota ou empate do time do coração". Da bola, a torcida
     só posta o clássico vencido, o "tchau" ao rival rebaixado, o acesso e
     o título. O anúncio do "é só lazer" continua, e anota as visitas do
     mesmo jeito.) */

  /* =======================================================
     O #TBT DA QUINTA (pedido do dono, 04/10/2026: "Faça um post no
     estilo de TBT lembrando alguma briga grande que venceu por grande
     vantagem e lembrando faixas tomadas de rivais também"). Toda quinta,
     uma torcida — a nossa, uma da nossa praça ou um maior rival nosso —
     lembra:
       · uma briga que venceu com folga (o outro lado com 3 feridos a mais
         e o dobro dos dela), de quatro semanas pra trás (`E.brigasIA`,
         onde a nossa briga também entra);
       · ou uma faixa/bandeira que tomou (`faixasTomadas` e
         `bandeirasTomadas` da IA; as nossas no Patrimônio).
     As vitórias com folga ficam em `E.brigasMemoraveis` (relacoes.js),
     porque `E.brigasIA` só segura as últimas semanas.
     A mesma lembrança não volta (`E.tbtUsados`). A arte é #TBT com a
     data, e a foto é a da briga (vencedores sobre os caídos) ou a do
     pano de cabeça pra baixo.
     ======================================================= */
  const semanaAbs = (ano, semana) => (ano || 0) * 53 + (semana || 0);
  function lembrancasDe(E, tid){
    const agora = semanaAbs(E.data.ano, E.data.semana), out = [];
    const vistas = new Set();
    for(const r of (E.brigasMemoraveis || []).concat(E.brigasIA || [])){
      if(!r.a || !r.b || r.ganhouA == null || !r.ano || vistas.has(r)) continue;
      vistas.add(r);
      const V = r.ganhouA ? r.a : r.b, D = r.ganhouA ? r.b : r.a;
      if(V.id !== tid || !D.id || D.id === tid) continue;
      if(semanaAbs(r.ano, r.semana) > agora - 4) continue;
      const fv = V.feridos || 0, fp = D.feridos || 0;
      if(fp - fv < 3 || fp < 2 * Math.max(1, fv)) continue;
      out.push({k:`b|${r.ano}|${r.semana}|${r.dia}|${D.id}`, tipo:'briga', r, V, D, fv, fp,
                peso:fp - fv + (V.n < D.n ? 3 : 0), ano:r.ano, semana:r.semana, dia:r.dia});
    }
    const panos = [];
    if(tid === E.torcida.id && TO.patrimonio){
      const P2 = TO.patrimonio;
      for(const [tp, lista] of [['faixa', (P2.faixasDe(E) || {}).tomadas], ['bandeira', (P2.bandeirasDe(E) || {}).tomadas]])
        for(const x of (lista || [])) panos.push({tp, de:x.de, nome:x.nome, ano:(x.quando || {}).ano, semana:(x.quando || {}).semana});
    } else if(TO.patrimonio && TO.patrimonio.faixasIA){
      const t = TO.patrimonio.faixasIA(E, tid) || {};
      for(const x of (t.faixasTomadas || [])) panos.push({tp:'faixa', de:x.de, nome:x.nome, ano:x.ano});
      for(const x of (t.bandeirasTomadas || [])) panos.push({tp:'bandeira', de:x.de, nome:x.nome, ano:x.ano});
    }
    for(const x of panos){
      if(!x.de || !x.ano) continue;
      /* (tomada de save antigo não tem semana: vale, que é do passado) */
      if(x.semana && semanaAbs(x.ano, x.semana) > agora - 4) continue;
      out.push({k:`p|${x.tp}|${x.de}|${x.ano}|${x.semana || 0}`, tipo:'pano', tp:x.tp, D:{id:x.de, nome:x.nome},
                peso:x.tp === 'faixa' ? 9 : 7, ano:x.ano, semana:x.semana});
    }
    return out.filter(l => !(E.tbtUsados || []).includes(`${tid}|${l.k}`));
  }
  /* `txt` vai na frase ("em março de 2026"), `rot` na arte ("março de 2026") */
  function quandoDe(l){
    if(l.semana){
      const d = TO.estado.dataDaSemana(l.ano, l.semana, l.dia || 1), Q = {mes:MESES[d.getMonth()], ano:d.getFullYear()};
      return {txt:_t('em {mes} de {ano}', Q), rot:_t('{mes} de {ano}', Q)};
    }
    return {txt:_t('em {ano}', {ano:l.ano}), rot:String(l.ano)};
  }
  function tbtDaSemana(E){
    if(E.data.dia !== 4) return;
    const chave = `tbt|${E.data.ano}|${E.data.semana}`;
    if(E.mensagens.some(m => m.chave === chave)) return;
    const H = TO.mapa.hash, nos = E.torcida.id, nossa = E.torcida.mapa;
    const ids = [nos, ...(M().torcidasEm(nossa) || []).filter(o => o && o.id !== nos && !o.incompleta).map(o => o.id),
                 ...nossosRivais(E)];
    const cands = [];
    for(const id of [...new Set(ids)]){
      const ls = lembrancasDe(E, id);
      if(!ls.length) continue;
      ls.sort((a, b) => b.peso - a.peso);
      cands.push({id, l:ls[H(`tbt-l|${chave}|${id}`) % Math.min(3, ls.length)]});
    }
    if(!cands.length) return;
    /* a nossa entra em uma quinta de cada três, quando tem lembrança */
    const nossaC = cands.find(c => c.id === nos);
    const outras = cands.filter(c => c.id !== nos);
    const c = nossaC && (!outras.length || H(`tbt-nos|${chave}`) % 3 === 0) ? nossaC
            : outras[H(`tbt-qual|${chave}`) % outras.length];
    const o = M().torcida(c.id), l = c.l;
    if(!o) return;
    const Q = quandoDe(l);
    const P = {nome:o.nome, perdedor:l.D.nome, quando:Q.txt, n:(l.V || {}).n || 0, m:l.D.n || 0,
               fp:l.fp || 0, fv:l.fv || 0,
               onde:l.r && l.r.cidade ? ' ' + TO.genero.em('cidade', l.r.cidade) : ''};
    const h = H(`tbt-txt|${chave}`);
    const texto = l.tipo === 'pano' ? (l.tp === 'bandeira' ? [
        _t('#TBT: {quando}, o dia em que a bandeira da {perdedor} veio morar na sede da {nome}. Até hoje está lá, de cabeça pra baixo. Saudade, {perdedor}?', P),
        _t('#TBT do troféu: a bandeira da {perdedor}, tomada {quando}, segue pendurada de ponta-cabeça na nossa parede. Tem coisa que não se devolve.', P)] : [
        _t('#TBT: {quando}, o dia em que a faixa da {perdedor} veio morar na sede da {nome}. Até hoje está lá, de cabeça pra baixo. Saudade, {perdedor}?', P),
        _t('#TBT do troféu: a faixa da {perdedor}, tomada {quando}, segue pendurada de ponta-cabeça na nossa parede. Tem coisa que não se devolve.', P)])[h % 2]
      : [
        _t('#TBT {quando}{onde}: {n} da {nome} contra {m} da {perdedor}. No fim, {fp} deles no chão e {fv} dos nossos. Tem lembrança que a gente guarda com carinho.', P),
        _t('#TBT de respeito: {quando}{onde}, a {perdedor} achou que dava e voltou pra casa contando {fp} feridos. A {nome} saiu com {fv}. Quem viu, não esquece.', P),
        _t('#TBT pra {perdedor} lembrar: {quando}{onde}, {fp} a {fv} em feridos. A rua tem memória, e a da {nome} é boa.', P)][h % 3];
    const m = mensagemDe(E, o.id, texto, 'tbt', {publico:true, chave, arte:{k:'tbt', perd:l.D.id,
      quando:Q.rot, pano:l.tipo === 'pano' ? l.tp : null,
      cena:l.r ? (LUGAR_CENA[lugarDaBriga(l.r)] || 'rua') : 'praca'}});
    if(m){ E.tbtUsados = (E.tbtUsados || []).concat(`${c.id}|${l.k}`).slice(-200); }
  }

  /* =======================================================
     "<CIDADE> É SÓ LAZER" (pedido do dono, 04/10/2026: "Quando uma
     torcida for numa cidade que possui maior rival e não acontece briga
     ou vence a briga em território inimigo, a torcida faz um post
     provocativo de 'Recife é só lazer'… No texto do post deve ter a frase
     'entro e saio numa boa'"). No apito final, cada torcida que posta o
     resultado (a nossa, as da praça, os maiores rivais) e jogou FORA, na
     cidade de um maior rival dela, fica anotada; no dia seguinte, com as
     brigas do dia já contadas, se ela não perdeu pra esse rival ali (no
     dia do jogo ou na véspera), posta. As nossas brigas vêm de
     `E.nossasBrigas`; as das outras, de `E.brigasIA`.
     ======================================================= */
  function anotarLazer(E, jogos){
    const meu = E.torcida.clubeId, nossa = E.torcida.mapa;
    for(const j of (jogos || [])){
      if(j.gc == null || j.neutro || !j.c || !j.f) continue;
      const casa = M().time(j.c) || {};
      /* visita é em OUTRA praça: o clássico da própria cidade não conta */
      if(!casa.mapa || (M().time(j.f) || {}).mapa === casa.mapa) continue;
      let o = null;
      if(j.f === meu) o = M().torcida(E.torcida.id);
      else if((M().time(j.f) || {}).mapa === nossa || rivalDoClubeNosso(E, j.f))
        o = rivalDoClubeNosso(E, j.f) || torcidaMaior(E, j.f);
      if(!o) continue;
      const rivais = (o.maioresRivais || []).filter(id => {
        const r = M().torcida(id); return r && r.mapa === casa.mapa && r.clubeId !== j.f; });
      if(!rivais.length) continue;
      E.lazerPendente = (E.lazerPendente || []).filter(x => x.o !== o.id);
      E.lazerPendente.push({o:o.id, mapa:casa.mapa, cidade:casa.cidade || nomeDaPraca(casa.mapa), rivais,
                            ano:E.data.ano, semana:E.data.semana, dia:E.data.dia, abs:E.data.absoluto || 0});
    }
  }
  function lazerDeOntem(E){
    const abs = E.data.absoluto || 0, H = TO.mapa.hash;
    const pend = E.lazerPendente || [];
    /* a nossa espera a volta: a emboscada do caminho de casa pode ser no
       dia seguinte ao jogo — a nossa só decide dois dias depois */
    const espera = x => x.o === E.torcida.id ? 1 : 0;
    const prontos = pend.filter(x => x.abs < abs - espera(x));
    E.lazerPendente = pend.filter(x => x.abs >= abs - espera(x));
    for(const x of prontos){
      const naHora = r => r.ano === x.ano && r.semana === x.semana && (r.dia === x.dia || r.dia === x.dia - 1) && r.mapa === x.mapa;
      let perdeu = false, venceu = null;
      if(x.o === E.torcida.id){
        /* ENROLADA NA VIAGEM NÃO É LAZER (dono, 04/10/2026: "Se minha
           torcida participa de uma emboscada seja na ida ou na volta e
           perde a briga ela não posta que foi lazer, porque se envolveu
           em confusão na viagem"): emboscada perdida da véspera ao dia
           seguinte do jogo, com quem for, cancela o post */
        const naViagem = r => r.emb && r.abs != null && r.abs >= x.abs - 1 && r.abs <= x.abs + 1;
        if((E.nossasBrigas || []).some(r => naViagem(r) && !r.ganhamos)) continue;
        for(const r of (E.nossasBrigas || []).filter(naHora)){
          if(!x.rivais.includes(r.rival)) continue;
          if(r.ganhamos) venceu = venceu || r.rival; else perdeu = true;
        }
      } else {
        for(const r of (E.brigasIA || []).filter(naHora)){
          if(!r.a || !r.b || r.ganhouA == null) continue;
          const lado = r.a.id === x.o ? 'a' : r.b.id === x.o ? 'b' : null;
          const outro = lado === 'a' ? r.b.id : lado === 'b' ? r.a.id : null;
          if(!lado || !x.rivais.includes(outro)) continue;
          if((lado === 'a') === !!r.ganhouA) venceu = venceu || outro; else perdeu = true;
        }
      }
      if(perdeu) continue;
      const o = M().torcida(x.o);
      if(!o) continue;
      const rival = venceu || x.rivais[H(`lazer-r|${x.abs}|${x.o}`) % x.rivais.length];
      const P = {nome:o.nome, cidade:x.cidade, rival:(M().torcida(rival) || {}).nome || '',
                 emCidade:TO.genero.em('cidade', x.cidade)};
      const h = H(`lazer-t|${x.abs}|${x.o}`);
      /* (a da praia só onde tem praia: Juazeiro do Norte não tem) */
      const praia = !!(M().cidade(x.mapa) || {}).temPraia;
      const texto = venceu ? [
          _t('{cidade} é só lazer! A {rival} até tentou receber a gente, mas a {nome} bateu, cantou e voltou pra casa: entro e saio numa boa.', P),
          _t('Território inimigo? Só se for pra {rival}. A {nome} foi {emCidade}, resolveu na rua e curtiu o resto do passeio. {cidade} é só lazer: entro e saio numa boa.', P)][h % 2]
        : [
          _t('{cidade} é só lazer! A {nome} foi {emCidade}, passeou, cantou o jogo inteiro e cadê a {rival}? Entro e saio numa boa.', P),
          _t('Passeio, praia e arquibancada cheia. A {rival} sumiu, e a {nome} fez a festa {emCidade} e foi embora: entro e saio numa boa. {cidade} é só lazer!', P),
          _t('Mais uma visita {emCidade} e nenhum sinal da {rival}. Pra {nome}, {cidade} é só lazer: entro e saio numa boa.', P)]
          .filter((t, i) => praia || i !== 1)[h % (praia ? 3 : 2)];
      mensagemDe(E, o.id, texto, 'provocacao', {publico:true, chave:`lazer|${x.abs}|${x.o}`,
        arte:{k:'lazer', cidade:x.cidade, mapa:x.mapa, perd:rival}});
    }
  }

  /* (o post da chegada — "Caravana na área! A {nome} chegou em…" — saiu,
     pedido do dono, 05/10/2026) */


  const MARCO = n => n < 1000 ? 50 : 100;
  function fotoDaCasa(E){
    const p = TO.financeiro.patrimonio(E), PT = TO.patrimonio, F = TO.financeiro;
    const fx = PT && PT.faixasDe ? PT.faixasDe(E) : null;
    const niveis = l => (l || []).map(x => ({bairro:x.bairro || '', nivel:x.nivel || 1}));
    return {sede:E.torcida.sedeNivel || 0,
            bares:niveis(p.bares), lojas:niveis(p.lojas), subsedes:niveis(p.subsedes),
            filiais:(p.filiais || []).map(f => ({cidade:f.cidade, nivel:f.nivel || 1})),
            faixas:fx ? fx.nossas.length : 0, bandeiras:PT && PT.bandeirasDe ? PT.bandeirasDe(E).nossas.length : 0,
            onibus:F.onibusDe ? F.onibusDe(E) : 0, fabrica:!!p.fabrica,
            enfermaria:!!p.enfermaria, galpao:!!p.galpao, treino:p.areaTreino || 0,
            membros:(E.membros || []).length};
  }
  /* save da versão anterior guardou só o NÚMERO de bares, lojas e
     filiais: vira lista sem bairro, e a primeira comparação não posta
     de mentira uma inauguração que já existia */
  function fotoVelha(f, agora){
    if(!f) return null;
    const lista = (v, atual) => Array.isArray(v) ? v
      : atual.slice(0, typeof v === 'number' ? v : atual.length);
    return Object.assign({}, agora, f, {
      bares:lista(f.bares, agora.bares), lojas:lista(f.lojas, agora.lojas),
      subsedes:lista(f.subsedes || agora.subsedes, agora.subsedes),
      filiais:Array.isArray(f.filiais) ? f.filiais.map(x => typeof x === 'string' ? {cidade:x, nivel:1} : x) : agora.filiais,
      onibus:f.onibus != null ? f.onibus : agora.onibus, fabrica:f.fabrica != null ? f.fabrica : agora.fabrica,
      enfermaria:f.enfermaria != null ? f.enfermaria : agora.enfermaria,
      galpao:f.galpao != null ? f.galpao : agora.galpao, treino:f.treino != null ? f.treino : agora.treino});
  }
  /* A CONQUISTA DO PATRIMÔNIO VIRA POST (pedido do dono, 01/10/2026):
     bar, loja, subsede e ônibus novos, sede, bar, loja e subsede
     ampliados, fábrica, enfermaria, galpão e área de treino. A compra
     chama isto na hora (patrimonio.comprar); a virada do dia também,
     pra pegar o que entrou por outro caminho. */
  function nossaCasaNoFeed(E){
    const agora = fotoDaCasa(E), antes = fotoVelha(E.nossaFotoNoFeed, agora);
    E.nossaFotoNoFeed = agora;
    if(!antes) return;
    const abs = E.data.absoluto || 0, nos = E.torcida;
    const P = {nome:nos.nome, clube:nomeClube(nos.clubeId), emCidade:emPraca(nos.mapa)};
    let k = 0;
    const posta = (texto, chave, arte) => mensagemDe(E, nos.id, texto, 'inauguracao', {publico:true, chave:`${chave}|${abs}|${k++}`, arte:arte || null});
    const comBairro = (b, comB, semB) => b ? comB(Object.assign({bairro:b}, P)) : semB(P);
    if(agora.sede > antes.sede)
      posta(_t('A {nome} ampliou a sede {emCidade}! Mais espaço pra reunião, pra bateria e pra nossa gente. Obrigado a todo mundo que colaborou.', P), 'sede');
    /* os pontos: o que é novo (a lista cresceu) e o que subiu de nível */
    const pontos = (velho, novo, aoAbrir, aoAmpliar, chave) => {
      for(let i = velho.length; i < novo.length; i++) aoAbrir(novo[i].bairro, chave + '-novo');
      for(let i = 0; i < Math.min(velho.length, novo.length); i++)
        if(novo[i].nivel > velho[i].nivel) aoAmpliar(novo[i].bairro, chave + '-ampliado');
    };
    pontos(antes.bares, agora.bares,
      (b, c)=>posta(comBairro(b, Q=>_t('Inauguração! A {nome} abriu bar novo no bairro {bairro}. Cerveja gelada e só a nossa gente. Chega junto!', Q),
                                 Q=>_t('Inauguração! A {nome} abriu bar novo. Cerveja gelada e só a nossa gente. Chega junto!', Q)), c),
      (b, c)=>posta(comBairro(b, Q=>_t('O bar da {nome} no bairro {bairro} cresceu! Ampliação pronta: mais espaço, mais mesa e a mesma resenha de sempre.', Q),
                                 Q=>_t('O bar da {nome} cresceu! Ampliação pronta: mais espaço, mais mesa e a mesma resenha de sempre.', Q)), c), 'bar');
    pontos(antes.lojas, agora.lojas,
      (b, c)=>posta(comBairro(b, Q=>_t('Loja nova da {nome} no bairro {bairro}! Camisa, boné e faixa: vista a torcida.', Q),
                                 Q=>_t('Loja nova da {nome}! Camisa, boné e faixa: vista a torcida.', Q)), c),
      (b, c)=>posta(comBairro(b, Q=>_t('A loja da {nome} no bairro {bairro} ganhou ampliação. Mais camisa, mais boné, mais orgulho de vestir a torcida.', Q),
                                 Q=>_t('A loja da {nome} ganhou ampliação. Mais camisa, mais boné, mais orgulho de vestir a torcida.', Q)), c), 'loja');
    pontos(antes.subsedes, agora.subsedes,
      (b, c)=>posta(comBairro(b, Q=>_t('Subsede nova da {nome} no bairro {bairro}! Mais um ponto de encontro da nossa gente {emCidade}.', Q),
                                 Q=>_t('Subsede nova da {nome}! Mais um ponto de encontro da nossa gente {emCidade}.', Q)), c),
      (b, c)=>posta(comBairro(b, Q=>_t('A subsede da {nome} no bairro {bairro} foi ampliada. A família da quebrada não para de crescer.', Q),
                                 Q=>_t('A subsede da {nome} foi ampliada. A família da quebrada não para de crescer.', Q)), c), 'subsede-bairro');
    for(const f of agora.filiais){
      const v = antes.filiais.find(x => x.cidade === f.cidade);
      const Q = Object.assign({emOutra:emPraca(f.cidade)}, P);
      if(!v) posta(_t('A {nome} agora tem subsede {emOutra}! A nossa bandeira fincada em mais uma cidade.', Q), 'subsede');
      else if(f.nivel > v.nivel)
        posta(_t('A subsede da {nome} {emOutra} foi ampliada! A família de lá não para de crescer.', Q), 'subsede-ampliada');
    }
    if(agora.onibus > antes.onibus)
      posta(agora.onibus === 1
        ? _t('Busão próprio na garagem! A {nome} agora tem o seu ônibus: caravana com a nossa cara, do jeito que a gente sempre quis.', P)
        : _t('Mais um ônibus na frota da {nome}! Agora são {n}: a caravana vai cada vez maior.', Object.assign({n:agora.onibus}, P)), 'onibus');
    if(agora.fabrica && !antes.fabrica)
      posta(_t('A {nome} agora tem fábrica própria de material! Faixa, bandeira e camisa feitas em casa.', P), 'fabrica');
    if(agora.enfermaria && !antes.enfermaria)
      posta(_t('A sede da {nome} ganhou enfermaria: quem se machuca em nome da torcida é cuidado em casa.', P), 'enfermaria');
    if(agora.galpao && !antes.galpao)
      posta(_t('Galpão novo na sede da {nome}: o material da torcida agora tem casa própria.', P), 'galpao');
    if(agora.treino > antes.treino)
      posta(antes.treino
        ? _t('A área de treino da {nome} foi ampliada. O bonde vai chegar mais preparado do que nunca.', P)
        : _t('A {nome} inaugurou a área de treino na sede! Preparo físico em dia pro que vier.', P), 'treino');
    if(agora.faixas > antes.faixas)
      posta(_t('Faixa nova da {nome} pronta! Estreia no próximo jogo do {clube}.', P), 'faixa-nova');
    if(agora.bandeiras > antes.bandeiras)
      posta(_t('Bandeira nova da {nome} pronta! Vai tremular no próximo jogo do {clube}.', P), 'bandeira-nova');
    const m0 = Math.floor(antes.membros / MARCO(antes.membros)), m1 = Math.floor(agora.membros / MARCO(agora.membros));
    if(agora.membros > antes.membros && m1 > m0 && agora.membros >= 50){
      const n = m1 * MARCO(agora.membros);
      posta(_t('Somos {n}! A {nome} chegou a {n} membros. Bem-vindos, novatos: aqui é família.', Object.assign({n}, P)), 'marco', {n});
    }
  }

  /* =======================================================
     SEM SPOILER (correção do dono, 01/10/2026): "a rede social gera
     notícias do placar do jogo antes de eu clicar em Iniciar partida".
     Os jogos do dia são sorteados quando o dia abre, o nosso inclusive;
     enquanto o cartão da nossa partida não tiver apito final, o que
     depende de RESULTADO do dia — a Gazeta da cidade, o nosso post de
     resultado, clássico e goleada, título, protesto — fica guardado em
     `E.feedDepoisDoJogo` e sai no fim da partida (encerrarPartida). O
     que é de antes do jogo (convocação, chegada da caravana, resenha)
     sai na hora. `partidaPendente` é a mesma pergunta pras telas.
     ======================================================= */
  function partidaPendente(E){
    if(!E || !E.data) return false;
    caixas(E);
    const hoje = `partida|${E.data.ano}|${E.data.semana}|${E.data.dia}|`;
    const pend = m => m && m.kind === 'partida' && !m.respondido && String(m.chave || '').indexOf(hoje) === 0;
    return E.feed.some(pend) || E.feedFila.some(pend);
  }
  const jogoLeve = j => ({c:j.c, f:j.f, gc:j.gc, gf:j.gf, comp:j.comp, compNome:j.compNome,
                          rodada:j.rodada, fase:j.fase, pen:j.pen || null, venceu:j.venceu || '',
                          neutro:!!j.neutro});
  function postsDeResultado(E, jogos){
    passo('gazeta da cidade', ()=>gazetaDaCidade(E, jogos));
    passo('protestos',   ()=>protestosDaSemana(E));
    passo('rivalidade',  ()=>rivalidadesDoDia(E, jogos));
    passo('títulos',     ()=>titulosDoDia(E));
    passo('anotar lazer', ()=>anotarLazer(E, jogos));
  }
  /* o apito final solta o que estava guardado (e o dia seguinte, por
     garantia, se a partida tiver morrido no caminho) */
  function soltarDepoisDoJogo(E){
    const g = E.feedDepoisDoJogo;
    if(!g) return;
    E.feedDepoisDoJogo = null;
    postsDeResultado(E, g.jogos || []);
  }
  function cidadeNoFeed(E, ctx){
    const jogos = ctx.jogos || [];
    passo('convocação',  ()=>convocacoesDeHoje(E, jogos));
    if(partidaPendente(E))
      E.feedDepoisDoJogo = {abs:E.data.absoluto || 0, jogos:jogos.map(jogoLeve)};
    else postsDeResultado(E, jogos);
    passo('resenha',     ()=>resenhaDaSemana(E));
    passo('tbt',         ()=>tbtDaSemana(E));
    passo('lazer',       ()=>lazerDeOntem(E));
    passo('nosso perfil',()=>nossoPerfilHoje(E));
    passo('virada',      ()=>viradaDoAno(E));
    passo('nossa casa',  ()=>nossaCasaNoFeed(E));
  }

  /* --- a zoeira das zonas na casa de piscina, e a nossa quando
     vencemos (chamadas de registrarConfronto) --- */
  const jogoDaCena = c => /^treta-/.test(c) ? 'briga de bairro' : c === 'bar' ? 'ataque ao bar'
    : /^emb-/.test(c) ? 'emboscada na estrada' : '';
  /* o bairro vem como nome (a briga da IA) ou como o objeto do domínio */
  const nomeDoBairro = x => !x ? '' : typeof x === 'string' ? x : (x.nome || '');
  function postsDaNossaBriga(E, d, a, b, cena, vale, extra){
    extra = extra || {};
    if(!d.torcidaId || !b.nome) return;
    const abs = E.data.absoluto || 0, H = TO.mapa.hash;
    const nos = {id:E.torcida.id, nome:E.torcida.nome, n:a.n || 0}, eles = {id:d.torcidaId, nome:b.nome, n:b.n || 0};
    if(cena === 'casa-piscina' && d.zona){
      const V = d.ganhamos ? nos : eles, Dr = d.ganhamos ? eles : nos;
      const atacouVenceu = !!d.ganhamos === !!d.atacamos;
      const P = {nome:zonaDe(V.nome, d.zona), perdedor:zonaDe(Dr.nome, d.zona), n:V.n, m:Dr.n};
      /* A ZONA SE GABA (dono, 30/09/2026): a vitória na resenha é post
         de comemoração — e a faixa ou a bandeira tomada é o troféu */
      const pano = d.pano && d.pano.nossa === !d.ganhamos ? d.pano : null;
      const h = H(`zona-casa-txt|${abs}|${V.id}`);
      const op = pano ? (pano.tipo === 'bandeira' ? [
          _t('A {nome} foi na resenha da {perdedor} e voltou com a bandeira deles. Já está pendurada na nossa sede. Quem quiser, vem buscar!', P),
          _t('Resenha encerrada e bandeira no bolso! A {perdedor} vai ter que costurar outra. Assinado: {nome}.', P)] : [
          _t('A {nome} foi na resenha da {perdedor} e voltou com a faixa deles. Já está pendurada na nossa sede. Quem quiser, vem buscar!', P),
          _t('Resenha encerrada e faixa no bolso! A {perdedor} vai ter que pintar outra. Assinado: {nome}.', P),
          _t('FAIXA TOMADA na resenha da {perdedor}! O pano de vocês já está de cabeça pra baixo na sede da {nome}. Resenha de quem não segura nem a própria faixa.', P)])
        : atacouVenceu ? [
          _t('A {nome} passou na resenha da {perdedor} e ninguém segurou. Resenha encerrada mais cedo!', P),
          _t('Hoje a {nome} fez a festa na casa de piscina da {perdedor}: chegamos com {n}, ninguém segurou e a resenha acabou no grito!', P),
          _t('Resenha da {perdedor}? Só se for a que a {nome} encerrou hoje. Passamos, e ninguém ficou pra contar história.', P)]
        : [
          _t('A {perdedor} veio invadir a nossa resenha e voltou correndo. Aqui é a {nome}, e aqui ninguém entra!', P),
          _t('A {perdedor} achou que ia levar a nossa faixa e saiu sem nada. Na casa da {nome} a resenha continua!', P),
          _t('Tentaram, mas a {nome} segurou a resenha inteira. A {perdedor} voltou pra casa sem faixa e sem moral.', P)];
      const pai = mensagemDe(E, V.id, op[h % op.length], 'comemoracao', {publico:true, zona:d.zona, chave:`zona-casa|${abs}|${V.id}`,
        arte:{cena:'casa-piscina', perd:Dr.id, pano:pano ? pano.tipo : null}});
      /* e a zona que perdeu sempre responde — no comentário do post dela */
      comentar(E, pai, Dr.id, atacouVenceu
          ? _t('Pegaram a nossa resenha desprevenida. A {perdedor} não esquece, e a volta vai ser na casa de vocês.', P)
          : _t('Hoje a {nome} segurou. Mas a {perdedor} conhece o caminho da casa de vocês.', P), d.zona);
      return;
    }
    /* A BRIGA COM A GENTE NO FEED (dono, 30/09/2026): toda briga nossa
       vira post público de quem venceu, perto ou longe de casa — a
       nossa zoeira quando ganhamos; a DELES quando perdemos (a emboscada
       na estrada da caravana, o bar invadido) —, e quem perdeu responde.
       Empate não tem dono da rua: ninguém posta. */
    if(extra.empatou) return;
    const tregua = TO.relacoes.emTregua && TO.relacoes.emTregua(E, eles.id);
    const V = d.ganhamos ? nos : eles, Dr = d.ganhamos ? eles : nos;
    const reg = {jogo:jogoDaCena(cena), ganhouA:!!d.ganhamos === !!d.atacamos,
                 onde:extra.onde || '', pano:d.pano && d.pano.nossa === !d.ganhamos
                   ? {tipo:d.pano.tipo, para:V.nome} : null};
    const P = {nome:V.nome, perdedor:Dr.nome, n:V.n, m:Dr.n, jogo:'',
               emCidade:TO.genero.em('cidade', cidadeDeHoje(E))};
    const h = H(`nossa-zoeira|${abs}|${eles.id}`);
    const Q = {nome:eles.nome, nossa:nos.nome};
    /* quando ELES vencem briga que valeu, metade das vezes o post é o
       deboche aprovado pelo dono (18/08/2026) em vez da zoeira do lugar */
    const DEBOCHE = [
      _t('Hoje a {nossa} conheceu de perto o bonde da {nome}. Anota a placa aí: teu terror tem nome!', Q),
      _t('Correram igual galinha! Cadê a {nossa}? Ninguém sabe, ninguém viu. Hoje a rua foi da {nome}.', Q),
      _t('Contamos os da {nossa} que correram hoje: faltou dedo pra contar. Da próxima, fiquem em casa.', Q)
    ];
    const texto = !d.ganhamos && vale && !reg.pano && (h >> 4) % 2
      ? DEBOCHE[(h >> 5) % DEBOCHE.length] : textoDaZoeira(reg, P, h);
    const pai = (d.ganhamos || !tregua)
      ? mensagemDe(E, V.id, texto, 'zoeira', {publico:true, chave:`nossa-zoeira|${abs}|${V.id}|${Dr.id}`,
          arte:{cena:String(cena || 'rua').replace(/-3d$/, ''), perd:Dr.id, pano:reg.pano ? reg.pano.tipo : null,
                bairro:nomeDoBairro((d.dominio || {}).bairro) || nomeDoBairro(d.local && d.local.bairro) || ''}})
      : null;
    /* a resposta de quem perdeu: a deles sempre que a briga valeu
       prestígio (os textos de volta aprovados pelo dono, 18/08/2026),
       e às vezes nas miúdas; a nossa resposta fica com o jogador */
    if(!d.ganhamos || tregua) return;
    if(!vale && (h >> 7) % 100 >= 40) return;
    const VOLTA = [
      _t('A {nossa} que aproveite o dia de hoje, porque isso não fica assim. O bonde da {nome} volta pesado.', Q),
      _t('Recado pra {nossa}: podem ficar tranquilos que a cobrança vem, e vem cara!', Q),
      _t('Riram hoje, vão chorar depois. A {nome} não esquece: o revide vai ser pesado.', Q)
    ];
    comentar(E, pai, eles.id, VOLTA[H(`provoca|${abs}|${eles.id}`) % VOLTA.length]);
  }

  /* =======================================================
     O LOTE DE BRIGAS DO DIA DE JOGO (pedido do dono, 08/09/2026)
     Três brigas num itinerário eram três notícias. Com o lote
     aberto (a linha do dia abre e fecha), `registrarConfronto`
     faz TUDO o que fazia — anota a briga, tira as baixas deles
     de circulação, alimenta o almanaque, manda a provocação — e
     só guarda a notícia. No fim do dia sai UMA: a página é da
     maior briga, as outras vão numa lista dentro dela, e a linha
     de consequência SOMA os efeitos de todas, indicador por
     indicador. Os efeitos em si já foram aplicados em cada
     fechamento de cena; aqui é só o registro.
     ======================================================= */
  function abrirLote(E){
    caixas(E);
    if(E.loteBrigas && E.loteBrigas.aberto) fecharLote(E);
    E.loteBrigas = {aberto:true, brigas:[]};
  }
  const somarEfeitos = lista =>{
    const soma = new Map();
    for(const ef of lista) for(const x of (ef||[])){
      const k = `${x.ind}|${x.dono||''}`;
      const cur = soma.get(k) || {ind:x.ind, dono:x.dono, delta:0};
      cur.delta = Math.round((cur.delta + (x.delta||0))*100)/100;
      soma.set(k, cur);
    }
    return [...soma.values()].filter(x=>x.delta);
  };
  function fecharLote(E){
    caixas(E);
    const L = E.loteBrigas;
    if(!L || !L.aberto) return null;
    E.loteBrigas = null;
    const brigas = L.brigas || [];
    if(!brigas.length) return null;
    if(brigas.length === 1) return propor(E, brigas[0]);
    /* a maior briga manda na página; as outras vão dentro dela */
    const tam = m => ((m.dados.a||{}).n||0) + ((m.dados.b||{}).n||0);
    const ord = brigas.slice().sort((x,y)=>tam(y)-tam(x));
    const principal = ord[0], outras = ord.slice(1);
    const ganhas = brigas.filter(m=>m.dados.ganhamos).length;
    const efeitos = somarEfeitos(brigas.map(m=>m.efeitos));
    const fA = brigas.reduce((s,m)=>s+((m.dados.a||{}).caidos||0),0);
    const fB = brigas.reduce((s,m)=>s+((m.dados.b||{}).caidos||0),0);
    const pA = brigas.reduce((s,m)=>s+((m.dados.a||{}).presos||0),0);
    const rivais = [...new Set(brigas.map(m=>m.dados.b && m.dados.b.nome).filter(Boolean))];
    return propor(E, Object.assign({}, principal, {
      tipo: ganhas*2 >= brigas.length ? 'boa' : 'ruim',
      texto: (rivais.length
               ? _t('Dia de jogo com {n} brigas ({rivais})', {n:brigas.length, rivais:rivais.join(', ')})
               : _t('Dia de jogo com {n} brigas', {n:brigas.length}))+
             ': '+_tn(fA, '{n} ferido nosso', '{n} feridos nossos')+', '+
             _t('{n} do lado deles', {n:fB})+
             (pA ? ', '+_tn(pA, '{n} preso nosso', '{n} presos nossos') : '')+
             '. '+_t('Levamos a melhor em {g} de {n}.', {g:ganhas, n:brigas.length}),
      efeitos,
      consequencia: linhaDeConsequencia(efeitos),
      dados: Object.assign({}, principal.dados, {
        outrasNossas: outras.map(m=>Object.assign({}, m.dados, {efeitos:m.efeitos})),
        totalNoite:{brigas:brigas.length, ganhas, feridosNossos:fA, feridosDeles:fB, presosNossos:pA}
      })
    }));
  }

  /* traduzido aqui: o nome do mês vai pro save (a dívida) e só é mostrado */
  const MES_NOME = TO.i18n.tl(['janeiro','fevereiro','março','abril','maio','junho','julho',
                    'agosto','setembro','outubro','novembro','dezembro']);
  /* a cidade onde a briga de hoje aconteceu: na viagem, a deles */
  function cidadeDeHoje(E){
    const j = E.proximoJogo;
    if(j && !j.casa && j.cidadeAdv && Math.abs(E.data.dia - (j.dia||6)) <= 1)
      return j.cidadeAdv;
    return TO.financeiro.nomeCidade ? TO.financeiro.nomeCidade(E.torcida.mapa) : E.torcida.mapa;
  }

  /* RESPOSTA A UMA MENSAGEM COM BOTÕES (pedido de recepção, trégua) */
  function responderMensagemDe(E, idMsg, escolha){
    caixas(E);
    const m = E.mensagens.find(x=>x.id === idMsg);
    if(!m || m.resposta) return {ok:false};
    const d = m.dados || {};
    if(m.tipo === 'pedido'){
      PL().definirRecepcao(E, m.de, escolha);
      const r = PL().recepcaoDe(escolha);
      m.resposta = escolha;
      m.consequencia = `${_t(r.rot)}: ${r.porCabeca ? _t('{valor} no dia do jogo', {valor:U.dinheiro(r.porCabeca * (d.n||0))}) + ' · ' : ''}`+
                       _t('{n} de relação', {n:`${r.relacao>0?'+':''}${r.relacao}`});
      return {ok:true};
    }
    if(m.tipo === 'tregua'){
      E.relacoes = E.relacoes || {};
      if(escolha === 'aceitar'){
        E.treguas = E.treguas || {};
        E.treguas[m.de] = E.data.ano;
        E.relacoes[m.de] = U.limitar(TO.relacoes.nivel(E, m.de) + 15, -100, 100);
        /* trégua apaga a dívida dos dois lados */
        if(E.dividas) delete E.dividas[m.de];
        if(TO.relacoes.quitarDividaIA) TO.relacoes.quitarDividaIA(E, m.de, E.torcida.id);
        m.consequencia = _t('Trégua até o fim do ano: ninguém procura ninguém. Relação +15.');
      } else {
        E.relacoes[m.de] = U.limitar(TO.relacoes.nivel(E, m.de) - 5, -100, 100);
        m.consequencia = _t('Recusada. Relação −5 — e eles sabem.');
      }
      m.resposta = escolha;
      return {ok:true};
    }
    return {ok:false};
  }

  const horaDe = (E, chave) => {
    const h = TO.mapa.hash(`${E.data.absoluto}|${chave}`);
    return `${String(8 + h % 15).padStart(2,'0')}:${String(h % 60).padStart(2,'0')}`;
  };

  /* põe uma mensagem na fila. `msg`: {kind, peso:'info'|'decisao',
     texto, tipo, voz, botoes, links, efeitos, dados} */
  /* =======================================================
     O BOTÃO DE SIMULAR (pedido do dono, 23/08/2026)

     "Um botão de simular em todas as ações de confronto." Em vez de
     escrever o gêmeo à mão em cada mensagem — e esquecer de um —, ele
     nasce aqui, na porta por onde TODA mensagem entra: achou botão que
     abre cena de briga, entra o par dele. Mensagem nova de confronto
     já ganha o Simular sem ninguém lembrar.

     Ficam de fora as que NÃO SÃO a briga, e sim o plano dela:
     `tela-caravana` é a viagem inteira e `tela-ataque` é a emboscada
     marcada pro dia do jogo. Nas duas o confronto nasce lá na frente, e
     um Simular apertado aqui ficaria de pé esperando — na melhor das
     hipóteses simulando a briga errada. Quem pergunta nessas é a
     própria cena, na hora em que ela vai abrir.
     ======================================================= */
  const ACOES_DE_BRIGA = new Set([
    'cena-guerra', 'cena-defesa', 'cena-escolta', 'cena-bairro',
    'atacar-bar-rival', 'atacar-casa-rival', 'atacar-reuniao-rival'
  ]);

  function comSimular(botoes){
    if(!botoes || !botoes.length) return botoes;
    const fora = [];
    for(const b of botoes){
      fora.push(b);
      if(!ACOES_DE_BRIGA.has(b.acao) || b.simular) continue;
      fora.push(Object.assign({}, b, {
        id: b.id + '-sim', rot: _t('Simular'), simular: true,
        /* a dica diz o que muda e o que não muda */
        dica: _t('Roda o duelo sem abrir a cena. As consequências são as mesmas.')
      }));
    }
    return fora;
  }

  /* (a briga de bairro voltou em 18/11/2026: a reunião e o bar, sem domínio) */
  const FORA_DO_FEED = new Set(['veredicto', 'protesto-ct', 'status', 'entrevista', 'convites']);
  /* o que o feed deixa passar antes do primeiro dia de jogo */
  const ANTES_DA_ESTREIA = new Set(['tutorial', 'dica', 'almanaque', 'semana', 'investida-cidade', 'guerra', 'confronto']);
  function propor(E, msg){
    caixas(E);
    /* antes do primeiro dia de jogo o feed fica calado (13/11/2026) — menos
       as dicas da diretoria, que voltaram (dono, 14/11/2026) */
    /* (e a véspera de cada competição, do Almanaque: é o começo da temporada) */
    /* (e o planejamento — dono, 14/11/2026: "Gere também as mensagens de
       planejamento dos outros jogos da praça e do nosso time, antes do
       primeiro jogo": o cartão da semana, a pergunta da diretoria sobre o
       jogo dos outros, o "Ir pra Guerra" do dia e a briga que sair dele) */
    if(calado(E) && !(msg && ANTES_DA_ESTREIA.has(msg.kind))) return null;
    /* MENOS MENSAGENS ENTRE OS JOGOS (dono, 13/11/2026): entre um jogo e
       outro só os ataques que sofremos e as sugestões da diretoria. As
       decisões que não são nem uma coisa nem outra não nascem mais. */
    if(msg && FORA_DO_FEED.has(msg.kind)) return null;
    if(msg && msg.botoes) msg = Object.assign({}, msg,
                                              {botoes: comSimular(msg.botoes)});
    const m = Object.assign({
      id: E.feedSeq++,
      quando: {ano:E.data.ano, semana:E.data.semana, dia:E.data.dia,
               abs:E.data.absoluto||0},
      hora: horaDe(E, msg.kind || 'msg'),
      peso: 'info', tipo:'', botoes:null, links:null,
      respondido:null
    }, msg);
    /* nunca a mesma chave duas vezes */
    if(m.chave && (E.feed.some(x=>x.chave===m.chave) ||
                   E.feedFila.some(x=>x.chave===m.chave))) return null;
    E.feedFila.push(m);
    return m;
  }

  /* a casca chama num timer: move UMA mensagem da fila pro feed */
  function dropar(E){
    caixas(E);
    if(travado(E)) return null;
    /* O PROTESTO NA PORTA DO CT SÓ SAI DA FILA SE AINDA VALE (correção
       do dono, 21/09/2026): "meu time ganhou o jogo e mesmo assim
       gerou a mensagem". Ele nasce num dia comum, com 3 derrotas em 5,
       e fica na fila atrás de outra decisão; quando enfim aparece, o
       time já pode ter ganhado — e aparecia em cima da vitória, com a
       sequência velha. Agora, ao sair da fila: se a sequência já não
       é ruim, a mensagem morre; em dia de jogo nosso ela espera (vai
       pro fim da fila — a bola ainda vai rolar); e o texto é reescrito
       com a sequência de hoje. */
    let m = null;
    for(let k = E.feedFila.length; k > 0 && !m; k--){
      const c = E.feedFila.shift();
      if(!c) break;
      if(c.kind === 'protesto-ct'){
        if(TO.relacaoClube && !TO.relacaoClube.sequenciaRuim(E)) continue;
        if(!diaComumFeed(E, E.data.dia)){ E.feedFila.push(c); continue; }
        Object.assign(c, textoDoProtesto(E));
      }
      m = c;
    }
    if(!m) return null;
    E.feed.unshift(m);
    try{ postDaMateria(E, m); }catch(err){ if(window.console) console.error('[feed] post do jornal', err); }
    /* A NOTÍCIA DE TRETA NÃO PASSA PELO FEED (pedido do dono, 08/09/2026):
       ela continua na história (é dela que o Futebol e Porrada e o
       arquivo lêem), mas quem a mostra é Notícias → Tretas. Nasce
       não lida, pro número vermelho e pro balão no ícone. */
    if(m.kind === 'confronto'){
      m.lida = false;
      try{ if(ganchos.aoSairTreta) ganchos.aoSairTreta(E, m); }catch(_){}
    }
    return m;
  }
  const pendentes = E => (caixas(E), E.feedFila.length);
  /* as tretas nossas que ainda não foram abertas em Notícias */
  const tretas = E => (caixas(E), E.feed.filter(m => m.kind === 'confronto'));
  const tretasNaoLidas = E => tretas(E).filter(m => m.lida === false).length;
  function lerTretas(E){ for(const m of tretas(E)) if(m.lida === false) m.lida = true; }

  /* decisão dropada e sem resposta = tempo parado */
  function travado(E){
    caixas(E);
    return E.feed.some(m => m.peso === 'decisao' && !m.respondido);
  }
  const decisaoAberta = E =>
    (caixas(E), E.feed.find(m => m.peso === 'decisao' && !m.respondido) || null);

  /* A RESPOSTA POR ALIADA na lista mensal de aniversários (dono,
     08/09/2026). O efeito é exatamente o dos botões antigos
     (`aniv-ir` / `aniv-nao`, mantidos pra save antigo): ir lança
     −R$ 2.000 no caixa e soma REL.irAniversario na relação; não ir
     tira REL.furarAniversario e −2 de prestígio (−0,4 na régua
     interna). A mensagem fecha quando a última aliada tiver resposta. */
  function responderAniversario(E, idMsg, torcidaId, ir){
    caixas(E);
    const m = E.feed.find(x=>x.id === idMsg);
    if(!m || m.kind !== 'aniversarios' || m.respondido) return {ok:false};
    const lista = ((m.dados||{}).lista||[]);
    const r = responderFesta(E, lista, torcidaId, ir);
    if(!r) return {ok:false};
    m.consequencia = r.consequencia;
    if(r.todas) m.respondido = {botao:'lista', rot:r.rot};
    return {ok:true, fechou: !!m.respondido};
  }
  /* O EFEITO DE UMA RESPOSTA, por aliada — o mesmo pro cartão antigo
     e pra pauta da reunião (dono, 22/09/2026). Devolve a linha de
     consequência da lista inteira e se todas já têm resposta. */
  function responderFesta(E, lista, torcidaId, ir){
    const item = lista.find(x=>x.torcida === torcidaId);
    if(!item || item.resposta) return null;
    E.relacoes = E.relacoes || {};
    const REL = TO.relacoes.REL;
    if(ir){
      TO.estado.lancar(E, _t('Presença na festa da {nome}', {nome:item.nome}), -2000);
      /* o ganho encolhe a cada festa da mesma torcida no ano (17/09/2026) */
      item.ganho = TO.relacoes.ganhoRepetido(E, E.torcida.id, torcidaId,
                                            'festa', REL.irAniversario);
      E.relacoes[torcidaId] = Math.max(-100, Math.min(100,
        TO.relacoes.nivel(E, torcidaId) + item.ganho));
      TO.relacoes.marcarAjuda(E, torcidaId);
      item.resposta = 'ir';
      /* o agradecimento é post do dia seguinte à festa */
      const hojeD = dataDeHoje(E);
      let dFesta = new Date(hojeD.getFullYear(), (item.mes||1) - 1, item.dia||1);
      if(dFesta - hojeD < -180*864e5) dFesta = new Date(hojeD.getFullYear() + 1, (item.mes||1) - 1, item.dia||1);
      const faltam = Math.max(0, Math.round((dFesta - hojeD) / 864e5));
      mensagemDe(E, torcidaId, item.idade
        ? _t('A {nome} agradece de coração a presença dos irmãos da {nossa} na festa dos nossos {n} anos! Vocês deixaram a noite completa. Aqui a casa é sempre de vocês.',
             {nome:item.nome, nossa:E.torcida.nome, n:item.idade})
        : _t('A {nome} agradece de coração a presença dos irmãos da {nossa} na nossa festa de aniversário! Vocês deixaram a noite completa. Aqui a casa é sempre de vocês.',
             {nome:item.nome, nossa:E.torcida.nome}),
        'agradecimento', {em:(E.data.absoluto||0) + faltam + 1, arte:item.idade ? {n:item.idade} : null});
    } else {
      E.relacoes[torcidaId] = Math.max(-100, Math.min(100,
        TO.relacoes.nivel(E, torcidaId) - REL.furarAniversario));
      TO.estado.mexerIndicador(E, 'prestigio', -0.4,
        _t('Furamos o aniversário da {nome}', {nome:item.nome}));
      item.resposta = 'nao';
    }
    const foi = lista.filter(x=>x.resposta==='ir').length;
    const furou = lista.filter(x=>x.resposta==='nao').length;
    const ganhos = lista.filter(x=>x.resposta==='ir')
      .map(x=>x.ganho != null ? x.ganho : REL.irAniversario);
    const somaG = ganhos.reduce((a,b)=>a+b, 0);
    const consequencia =
      (foi ? _tn(foi, '{n} festa', '{n} festas')+`: ${U.dinheiro(-2000*foi)} · `+
             (foi === 1 ? _t('+{g} de relação com ela.', {g:somaG})+' '
                        : _t('+{g} de relação no total ({lista}).', {g:somaG, lista:ganhos.join(', ')})+' ') : '') +
      (furou ? (furou === 1
                 ? _t('1 furada: −{r} de relação com ela · Prestígio −{p}.', {r:REL.furarAniversario, p:2*furou})
                 : _t('{n} furadas: −{r} de relação com cada uma · Prestígio −{p}.', {n:furou, r:REL.furarAniversario, p:2*furou})) : '');
    return {consequencia, todas: lista.every(x=>x.resposta),
            rot:_tn(foi, '{n} festa', '{n} festas')+', '+_tn(furou, '{n} furada', '{n} furadas')};
  }
  /* a resposta por aliada DENTRO DA PAUTA da reunião: a pauta fecha
     (decidida) quando a última aliada tiver resposta */
  function responderFestaDaPauta(E, idItem, torcidaId, ir){
    const it = caixaReuniao(E).pauta.find(x=>x.id === idItem);
    if(!it || it.decidido || !it.festas) return {ok:false};
    const r = responderFesta(E, it.festas, torcidaId, ir);
    if(!r) return {ok:false};
    it.consequencia = r.consequencia;
    if(r.todas) it.decidido = {botao:'lista', rot:r.rot};
    return {ok:true, fechou: !!it.decidido};
  }

  /* -------------------------------------------------------
     A LINHA DE CONSEQUÊNCIA — sai dos efeitos aplicados,
     nunca do texto.
     ------------------------------------------------------- */
  const NOME_IND = {relacao:_t('Relação'), moral:_t('Moral'), prestigio:_t('Prestígio'),
                    dinheiro:_t('Caixa'), efetivo:_t('Efetivo'), bombas:_t('Bombas')};
  function linhaDeConsequencia(efeitos){
    if(!efeitos || !efeitos.length) return '';
    return efeitos.map(e=>{
      const nome = NOME_IND[e.ind] || e.ind;
      /* (a moral também, desde a varredura de 10/10/2026: a linha
         mostrava o interno e o histórico o ×5) */
      /* PRESTÍGIO FALA A RÉGUA DO DONO (correção de 18/08/2026): o
         indicador vive em 0-20, mas toda tela fala 0-100 — a linha
         mostrava o +0,6 interno onde o jogador esperava +3 */
      const v = e.ind === 'dinheiro'   ? U.dinheiro(Math.abs(e.delta))
              : e.ind === 'prestigio' || e.ind === 'moral' ? Math.abs(Math.round(e.delta*5*10)/10)
              : Math.abs(Math.round(e.delta*10)/10);
      const sobe = e.delta > 0;
      const dono = e.dono ? ` ${e.dono}` : '';
      return `${nome}${dono} ${sobe?'+':'−'}${v}`;
    }).join(' · ');
  }

  /* A BRIGA ANUNCIADA DIZ O BAIRRO E QUANTO MEXE NO DOMÍNIO (o dono,
     02/10/2026: "reformular todas as mensagens que informam nova briga
     pra poder dizer o bairro e, além dos efeitos de moral, prestígio e
     relação, informar quanto mexe na dinâmica de dominação"). `d` tem a
     forma do `registrarConfronto` (torcidaId, atacamos, local, tam...),
     e a conta é a de js/mundo/dominio.js (ondeDaBriga / previaBriga). */
  function previaDaBriga(E, d){
    const D = TO.dominio;
    let pv = null;
    if(D && D.previaBriga){ try{ pv = D.previaBriga(E, d); }catch(e){ pv = null; } }
    return {pv, bairro: pv ? pv.bairro.nome : '', onde: pv ? D.ondeEmTexto(pv) : '',
            linha: pv ? D.linhaDaPrevia(E, pv) : ''};
  }
  /* o bote da reunião (bar, reunião, treta, casa) na forma da briga */
  const CENA_DO_BOTE = {bar:'bar', reuniao:'praca-reuniao', treta:'treta-beco', casa:'casa-piscina'};
  const previaDoBote = (E, b) => previaDaBriga(E, {torcidaId:b.rival || b.torcida, atacamos:true, alvoTipo:b.tipo,
    tam:b.tam, local:{cena:CENA_DO_BOTE[b.tipo] || 'rua', bairro:b.bairro || '', cidade:b.mapa || null}});
  /* a nota do botão de brigar com a linha do domínio no fim */
  const comDominio = (nota, linha) => linha ? (nota ? nota + ' · ' : '') + linha : nota;
  /* a frase do bairro no fim do anúncio */
  const noBairro = pv => pv && pv.onde ? ' ' + _t('No bairro {onde}.', {onde:pv.onde}) : '';

  /* =======================================================
     OS PRODUTORES DO DIA
     `eventosDoDia` roda uma vez por dia, depois de o estado
     simular os jogos do dia. A ordem aqui é a ordem em que as
     mensagens caem.
     ======================================================= */
  /* A PROPOSTA DE TRÉGUA (mensagens entre torcidas, 08/09/2026): rival
     com quem já houve 3 brigas no ano, relação de −55 pra baixo, manda
     "muito sangue esse ano" — uma vez por ano, por rival. Aceitar ou
     recusar é na tela de Mensagens. */
  function treguasDoDia(E){
    const bc = E.brigasCom || {};
    for(const [id, c] of Object.entries(bc)){
      if(c.ano !== E.data.ano || c.n < 3) continue;
      if(TO.relacoes.emTregua && TO.relacoes.emTregua(E, id)) continue;
      if(TO.relacoes.nivel(E, id) > TO.relacoes.QUENTE) continue;
      const o = M().torcida(id);
      if(!o) continue;
      mensagemDe(E, id, _t('Muito sangue em {ano}. Foram {n} brigas contra a {nossa}, e tem gente no hospital dos dois lados. A {nome} propõe publicamente uma trégua até o fim da temporada. A resposta é com vocês.',
          {ano:E.data.ano, n:c.n, nossa:E.torcida.nome, nome:o.nome}), 'tregua',
        {chave:`tregua|${E.data.ano}|${id}`, dados:{ano:E.data.ano}});
    }
  }

  /* CADA PASSO DO DIA CORRE SOZINHO (correção do dono, 11/09/2026)
     O dia era uma fila de chamadas cruas: bastava UMA estourar — um
     save antigo sem um campo novo, por exemplo — pra todas as
     seguintes não acontecerem, `avancarDia` sair pela metade e o
     relógio da tela nunca ser reagendado. O jogo ficava parado sem
     nada pra responder, que é exatamente o que não pode acontecer.
     Agora o passo que quebra quebra sozinho: o erro vai pro console
     com o nome do passo, e o dia segue. */
  function passo(nome, fn){
    try{ fn(); }
    catch(err){
      if(window.console) console.error(`[dia] o passo "${nome}" falhou:`, err);
    }
  }

  /* A ESTREIA (dono, 13/11/2026: "Eu quero que nada aconteça no feed antes
     da primeira experiência ser o primeiro dia de jogo"). Até o primeiro
     dia de jogo do clube passar, o feed fica calado: os passos que criam
     acontecimento (bote, ataque sofrido, briga de bairro, pauta, assalto,
     olheiro…) não rodam, e `propor` descarta o que tentar entrar. O mundo
     anda por baixo, o expediente roda e o apoio do jogo fora é pedido. No
     dia do jogo (e nos dias de caravana dele) tudo vale. */
  function diaDoNossoJogo(E){
    const meu = M().time(E.torcida.clubeId);
    if(meu && TO.competicoes.jogosDaSemana(E, meu.id, E.data.semana)
                .some(j => j.dia === E.data.dia)) return true;
    return TO.financeiro.diasDeCaravana(E).includes(E.data.dia);
  }
  const calado = E => E.estreou === false && !diaDoNossoJogo(E);
  const PASSOS_DA_ESTREIA = new Set(['tutorial', 'diplomacia delas', 'recepções', 'apoio fora', 'placar', 'mundo', 'dica', 'almanaque',
                                       /* o planejamento: o cartão de segunda, a pergunta da diretoria e o dia da investida */
                                       'semana', 'investida na cidade', 'dia de jogo']);

  function eventosDoDia(E, ctx){
    ctx = ctx || {};
    const silencio = calado(E);
    const jogoHoje = E.estreou === false && !silencio && (() => {
      const meu = M().time(E.torcida.clubeId);
      return !!(meu && TO.competicoes.jogosDaSemana(E, meu.id, E.data.semana).some(j => j.dia === E.data.dia));
    })();
    const filtrado = (nome, fn) => { if(!silencio || PASSOS_DA_ESTREIA.has(nome)) passo(nome, fn); };
    try{ eventosDoDiaCru(E, ctx, filtrado); }
    finally{ if(jogoHoje) E.estreou = true; }
  }
  function eventosDoDiaCru(E, ctx, passo){
    passo('tutorial',       ()=>conviteDoTutorial(E));
    passo('resultado guardado', ()=>soltarDepoisDoJogo(E));
    passo('posts do dia',   ()=>publicarAgendadas(E));
    passo('tréguas',        ()=>treguasDoDia(E));
    passo('status',         ()=>statusDeHoje(E));
    passo('eixos',          ()=>eixosDoDia(E));
    /* a mesa das OUTRAS: elas se aproximam, pacificam e se afastam
       entre si sem passar pelo nosso feed (dono, 11/09/2026) */
    passo('diplomacia delas', ()=>{ if(TO.eixos) TO.eixos.diplomaciaDelas(E); });
    passo('reunião',        ()=>reuniaoDeHoje(E));
    passo('pauta solta',    ()=>pautaSoltaDeHoje(E));
    passo('semana',         ()=>semanaDeHoje(E));
    passo('olheiro',        ()=>olheiroDoDia(E));
    passo('dia de jogo',    ()=>guerraDeHoje(E));
    passo('investida na cidade', ()=>investidaDaCidadeHoje(E));
    passo('trimestre',      ()=>eventoDoTrimestreHoje(E));
    passo('ataque sofrido', ()=>ataqueSofridoHoje(E));
    passo('briga de bairro', ()=>bairroDeHoje(E));
    passo('escolta',        ()=>escoltaDeHoje(E));
    passo('assunto do clube',()=>assuntoClubeDeHoje(E));
    passo('reunião com o clube', ()=>reuniaoClubeDeHoje(E));
    passo('oferta do clube', ()=>ofertaDoClubeHoje(E));
    passo('bote do dia',    ()=>boteDeHoje(E));
    passo('assalto do dia', ()=>assaltoDeHoje(E));
    passo('patrimônio da cidade', ()=>obraDeHoje(E));
    passo('veredicto da campanha', ()=>veredictoDeHoje(E));
    passo('aniversários',   ()=>aniversariosDeHoje(E));
    passo('invasão da sede', ()=>invasaoDeHoje(E));
    passo('investigação do roubo', ()=>investigacaoDeHoje(E));
    passo('sugestão de invasão', ()=>sugestaoDeInvasaoHoje(E));
    passo('festa no prejuízo', ()=>festaNoPrejuizoHoje(E));
    passo('fechamento do mês', ()=>fechamentoDoMesHoje(E));
    passo('sugestão de compra', ()=>sugestaoDeCompraHoje(E));
    /* a recepção do aliado vira dinheiro no dia do jogo dele (dono,
       28/08/2026) */
    passo('recepções',      ()=>{ if(PL().cobrarRecepcoes) PL().cobrarRecepcoes(E); });
    /* sempre pedimos apoio em jogo fora (dono, 13/11/2026; era opção da ideologia) */
    passo('apoio fora',     ()=>{ if(PL().pedirApoioDaSemana) PL().pedirApoioDaSemana(E); });
    passo('filial',         ()=>filialDeHoje(E));
    passo('olheiro da filial', ()=>filialSugestaoDeHoje(E));
    passo('caravana da filial', ()=>caravanaDasFiliais(E));
    passo('bote na caravana',   ()=>boteNaCaravanaRival(E));
    passo('hospedagem da filial', ()=>hospedagemDaFilialSemana(E));
    /* o cartão da nossa partida entra na fila ANTES do mundo: o
       "fulano é campeão da Libertadores" de hoje esperava na frente
       dele e saía antes de a bola rolar (sem spoiler, 01/10/2026) */
    passo('placar',         ()=>placarDoDia(E, ctx.jogos || []));
    passo('mundo',          ()=>mundoDeHoje(E, ctx));
    passo('almanaque',      ()=>almanaqueDoDia(E));
    passo('dica',           ()=>dicaDeHoje(E));
    passo('brigas do mundo no feed', ()=>brigasDoMundoHoje(E));
    passo('a cidade no feed', ()=>cidadeNoFeed(E, ctx));
    passo('hora do dia',    ()=>horasEmOrdem(E));
  }

  /* A HORA DO DIA EM ORDEM (o jogo 3D, 27/09/2026): a `hora` de cada
     mensagem era um sorteio por tipo (8h a 22h), fora da ordem da fila —
     e ninguém lia. No jogo 3D o dia passa na tela e a mensagem cai na hora
     dela: as do dia ganham horas crescentes, das 8h às 21h30, na ordem em
     que vão cair (a da fila), cada uma num pedaço do dia, com um tanto de
     acaso dentro dele. O jogo de feed segue igual. */
  function horasEmOrdem(E){
    const hoje = E.data.absoluto || 0;
    const doDia = (E.feedFila || []).filter(m => m.quando && m.quando.abs === hoje);
    const n = doDia.length;
    if(!n) return;
    const ini = 8*60, fim = 21*60 + 30, pedaco = (fim - ini) / n;
    doDia.forEach((m, i) => {
      if(m.horaFixa) return;
      const h = TO.mapa.hash(`${hoje}|${m.kind || 'msg'}|${i}`);
      const min = Math.round(ini + pedaco*(i + 0.15 + 0.7*((h % 1000)/1000)));
      m.hora = `${String(Math.floor(min/60)).padStart(2,'0')}:${String(min%60).padStart(2,'0')}`;
    });
    /* a hora marcada (a operação do assalto, 30/09/2026) fica onde está,
       e a fila do dia anda na ordem das horas */
    if(doDia.some(m => m.horaFixa)){
      const minDe = m => { const r = /^(\d\d?):(\d\d)/.exec(m.hora || ''); return r ? +r[1]*60 + +r[2] : 0; };
      doDia.sort((a, b) => minDe(a) - minDe(b));
      E.feedFila = doDia.concat(E.feedFila.filter(m => !(m.quando && m.quando.abs === hoje)));
    }
  }

  /* =======================================================
     A VIDA DA FILIAL (aprovado pelo dono, 25/08/2026)
     Bem menos frequente que a cidade-sede, e tudo no feed
     normal: a filial apanha e se vira sozinha, o olheiro de
     lá sugere descida de vez em quando, e aliado que joga na
     cidade dela é hospedado pelo núcleo.
     ======================================================= */
  /* A NOSSA SUBSEDE ATACADA, NA CENA DELA (dono, 11/10/2026: "preciso
     que as nossas subsedes também sejam atacadas tanto pelas torcidas
     da praça como as demais subsedes rivais da cidade"). Era a defesa
     sozinha por simulação (25/08/2026); agora é o ataque marcado de
     sempre — o aviso no feed, Segurar ou Largar — e a cena da subsede
     (a foto do dono), com o NÚCLEO de lá defendendo: os membros da
     filial, e mais ninguém (sem bonde de socorro, a ordem continua).
     Quem pode vir: as torcidas DA PRAÇA da filial e as SUBSEDES de
     torcidas de fora que também têm filial naquela cidade (com o
     núcleo delas). A dose segue a de antes: 0,3% ao dia por filial. */
  function quemAtacaASubsede(E, cidade){
    const fora = [];
    const ok = o => o && o.id !== E.torcida.id && !o.incompleta &&
      !(M().saoIrmas && M().saoIrmas(E.torcida.id, o.id)) &&
      !(TO.relacoes.emTregua && TO.relacoes.emTregua(E, o.id)) &&
      TO.relacoes.nivel(E, o.id) <= -15 &&
      !TO.relacoes.desistiu(E, o.id, E.torcida.id);
    for(const o of M().torcidasEm(cidade))
      if(ok(o) && TO.relacoes.disponiveisIA(E, o.id) >= 6) fora.push({o, filial:null});
    const mt = E.mundoTorcidas || {};
    for(const o of M().jogaveis()){
      if(o.mapa === cidade || !ok(o)) continue;
      const f = ((mt[o.id] || {}).filiais || []).find(x => x.cidade === cidade);
      if(f && (f.membros || 0) >= 6) fora.push({o, filial:f});
    }
    return fora.sort((a, b) => TO.relacoes.nivel(E, a.o.id) - TO.relacoes.nivel(E, b.o.id));
  }
  function filialDeHoje(E){
    if(!TO.patrimonio) return;
    const a = E.ataqueMarcado;
    if(a && !a.resolvido && a.semana === E.data.semana) return;
    const pj = E.proximoJogo;
    if(pj && pj.semana === E.data.semana && (pj.dia || 6) === E.data.dia) return;
    for(const f of (((E.patrimonio||{}).filiais)||[])){
      if(U.rng() >= 0.005 * TO.relacoes.FREIO_BRIGA) continue;   // 0,3% ao dia (dono, 08/09/2026)
      const nucleo = TO.membros.aptosDaFilial(E, f.cidade);
      if(nucleo.length < 4) continue;
      const lista = quemAtacaASubsede(E, f.cidade);
      if(!lista.length) continue;
      /* a pior relação primeiro, mas não sempre a mesma: das três piores */
      const x = lista[Math.floor(U.rng() * Math.min(3, lista.length))];
      const cid = TO.financeiro.nomeCidade(f.cidade);
      const nome = x.filial ? `${x.o.nome} Sub-Sede ${cid}` : x.o.nome;
      E.ataqueMarcado = {torcida:x.o.id, nome, alvo:'subsede', cena:'subsede',
                         filial: !!x.filial, efetivo: x.filial ? x.filial.membros : undefined,
                         cidadeFilial:f.cidade, cidadeNome:cid, bairro:cid, mapa:f.cidade,
                         ano:E.data.ano, semana:E.data.semana, dia:E.data.dia};
      if(TO.relacoes.hostilidade && TO.relacoes.REL) TO.relacoes.hostilidade(E, x.o.id, TO.relacoes.REL.ataqueMarcado || 8);
      /* o passo do ataque sofrido já rodou hoje: o aviso sai daqui */
      ataqueSofridoHoje(E);
      return;
    }
  }

  /* a sugestão esporádica do olheiro da filial — texto e dose do dono
     (26/08/2026): mais ou menos a cada 12 semanas por filial */
  function filialSugestaoDeHoje(E){
    const fs = ((E.patrimonio||{}).filiais)||[];
    if(!fs.length) return;
    const sa = TO.relacoes.semanaAbs(E);
    const H = TO.mapa.hash;
    for(const f of fs){
      if((sa + H('fsug|'+f.cidade)) % 12 !== 0) continue;
      if((H(`fsug|${f.cidade}|${sa}`) % 7) + 1 !== E.data.dia) continue;
      const nucleo = TO.membros.aptosDaFilial(E, f.cidade);
      if(nucleo.length < 6) continue;
      /* O ALVO: o bar de uma torcida da praça ou — desde 11/10/2026 (dono:
         "nossa subsede vai poder atacar outras subsedes? Sim, na mesma
         frequência das sugestões de hoje") — a SUBSEDE de uma torcida de
         fora que também tem filial naquela cidade, na cena da subsede,
         contra o núcleo dela. Os dois no mesmo balde, pela pior relação;
         o hash da semana escolhe entre as três piores. */
      const hostil = o => o && o.id !== E.torcida.id && !o.incompleta &&
        !(M().saoIrmas && M().saoIrmas(E.torcida.id, o.id)) &&
        !(TO.relacoes.emTregua && TO.relacoes.emTregua(E, o.id)) &&
        TO.relacoes.nivel(E, o.id) <= -15;
      const balde = M().torcidasEm(f.cidade).filter(hostil).map(o => ({o, tipo:'bar'}));
      const mt = E.mundoTorcidas || {};
      for(const o of M().jogaveis()){
        if(o.mapa === f.cidade || !hostil(o)) continue;
        const fl = ((mt[o.id] || {}).filiais || []).find(x => x.cidade === f.cidade);
        if(fl && (fl.membros || 0) >= 4) balde.push({o, tipo:'subsede', membros:fl.membros});
      }
      if(!balde.length) continue;
      balde.sort((a, b) => TO.relacoes.nivel(E, a.o.id) - TO.relacoes.nivel(E, b.o.id));
      const esc = balde[H(`fsug|${f.cidade}|${sa}|alvo`) % Math.min(3, balde.length)];
      const alvo = esc.o, naSubsede = esc.tipo === 'subsede';
      const cid = TO.financeiro.nomeCidade(f.cidade);
      /* o bairro da subsede naquela cidade (o mesmo do fecho, 02/10/2026) */
      const pvF = previaDaBriga(E, {torcidaId:alvo.id, atacamos:true, local:{cena:naSubsede ? 'subsede' : 'bar', bairro:cid}});
      propor(E, {
        kind:'filial-ataque', peso:'decisao', voz:'olheiro', tipo:'ruim',
        chave:`fsug|${f.cidade}|${sa}`,
        texto:(naSubsede
          ? _t('Chefe, o pessoal da nossa Sub-Sede {cidade} mapeou a subsede da {nome} aqui na cidade. São {n} dos nossos contra uns {m} deles. Manda descer?',
               {cidade:cid, nome:alvo.nome, n:nucleo.length, m:esc.membros})
          : _t('Chefe, o pessoal da nossa Sub-Sede {cidade} mapeou o bar da {nome}. São {n} dos nossos na cidade. Manda descer?',
               {cidade:cid, nome:alvo.nome, n:nucleo.length})) + noBairro(pvF),
        dados:{cidade:f.cidade, rival:alvo.id, tipo:esc.tipo},
        botoes:[{id:'desce',  rot:_t('Atacar'), acao:'filial-ataque', nota:pvF.linha || undefined},
                {id:'quieto', rot:_t('Não atacar'), acao:'nada'}]});
    }
  }

  /* A CARAVANA SILENCIOSA DA SUBSEDE (ordem do dono, 31/08/2026): no
     dia do NOSSO jogo — em casa e fora — o núcleo de cada filial tenta
     se deslocar pra praça da partida. Sem mensagem e sem parada de
     itinerário: só a transação do custo (rota mais curta, padrão da
     caravana normal, frota abatendo) e, de vez em quando, a estrada
     cobra — uma emboscada resolvida por simulação que cai no feed como
     briga normal, com ferido e preso no pessoal que viajou. Sem caixa
     pro frete, ninguém embarca. */
  function caravanaDasFiliais(E){
    const j = E.proximoJogo;
    if(!j || E.data.dia !== (j.dia || 6)) return;
    if(!PL().caravanaDaFilial || !TO.diaJogo || !TO.diaJogo.simular) return;
    const destino = j.casa ? E.torcida.mapa : (j.mapaAdv || E.torcida.mapa);
    /* a mesma lista que o efetivo da saída soma (12/10/2026): quem
       paga o frete aqui é quem aparece no estádio */
    for(const c of PL().filiaisNoJogo(E, destino)){
      const f = c.f, custo = c.custo;
      if(c.local) continue;                    // a da cidade do jogo vai a pé
      if(custo > 0) TO.estado.lancar(E,
        _t('Caravana da subsede {cidade} ({n} cabeças)', {cidade:TO.financeiro.nomeCidade(f.cidade), n:c.n}), -custo);
      /* a estrada tem dono de vez em quando */
      if(U.rng() >= 0.05 * TO.relacoes.FREIO_BRIGA) continue;   // 3% (dono, 08/09/2026)
      const rival = M().torcidasEm(destino)
        .filter(o=>o.id !== E.torcida.id && !o.incompleta &&
                   !(M().saoIrmas && M().saoIrmas(E.torcida.id, o.id)) &&
                   TO.relacoes.nivel(E, o.id) <= -15)
        .sort((a,b)=>TO.relacoes.nivel(E,a.id) - TO.relacoes.nivel(E,b.id))[0];
      if(!rival) continue;
      const deles = Math.max(4, Math.round(c.n * U.entre(0.8, 1.4)));
      const res = TO.diaJogo.simular.rodar({config:{
        escalacao: c.membros, efetivoRival: deles,
        bondes:[{nossa:true, lado:'mandante', n:c.n}]}});
      if(!res.prestigio && !res.empatou) res.prestigio = res.ganhamos ? 1 : -1;
      TO.membros.aplicarResultadoDaNoite(E, res);
      TO.acoes.fecharCena(E, {acao:'defender', alvo:{
        torcidaId:rival.id, nome:rival.nome, tipo:'caravana',
        cena:'emb-onibus', bairro:'',
        /* a estrada é a entrada da praça do jogo (02/10/2026) */
        mapa:destino, chave:`emb|${destino}|filial|${f.cidade}`,
        nossos:c.n, efetivo:deles}}, res);
    }
  }

  /* O BOTE NA CARAVANA RIVAL (ordem do dono, 31/08/2026): quando o
     clube de uma torcida hostil joga na cidade de uma subsede NOSSA,
     a caravana deles está na pista ou na praça — e o olheiro de lá
     propõe a descida. O efetivo rival da cena é o que VIAJOU
     (caravanaDe), não a torcida inteira. */
  function boteNaCaravanaRival(E){
    const fs = ((E.patrimonio||{}).filiais)||[];
    if(!fs.length || !E.temporada) return;
    const H = TO.mapa.hash;
    for(const f of fs){
      const nucleo = TO.membros.aptosDaFilial(E, f.cidade);
      if(nucleo.length < 6) continue;
      for(const comp of E.temporada.competicoes)
        for(const etapa of [...comp.rodadas, ...comp.mata]){
          for(const jg of etapa.jogos){
            /* a semana é a do jogo, não a da rodada: jogo adiado tem
               `j.s` (correção do dono, 21/09/2026) */
            if((jg.s || etapa.semana) !== E.data.semana) continue;
            if(!jg.f) continue;
            if((jg.d || etapa.dia || 6) !== E.data.dia) continue;
            const casa = M().time(jg.c), vis = M().time(jg.f);
            if(!casa || !vis || casa.mapa !== f.cidade) continue;
            /* A INVESTIDA MARCADA NA SEGUNDA (cartão da semana, dono,
               10/09/2026): o bote só existe se a aba da subsede marcou
               Investir naquele jogo — no alvo e no ponto escolhidos. O
               "Manda dar o bote?" sem plano saiu do feed por ordem do
               dono, no mesmo dia. O alvo pode ser a caravana rival que
               viajou ou a torcida local do mandante (dono, 10/09/2026):
               a local pisa na rua com o mesmo 60% que a pauta estima. */
            const inv = PL().investidaDe(E,
              chaveDoJogoDaFilial(f.cidade, E.data.semana, casa.id, vis.id));
            if(!inv || !inv.alvo) continue;
            for(const o of [...M().torcidasDe(casa.id), ...M().torcidasDe(vis.id)]){
              if(o.id === E.torcida.id || o.incompleta) continue;
              if(M().saoIrmas && M().saoIrmas(E.torcida.id, o.id)) continue;
              if(inv.alvo !== o.id) continue;
              const local = o.mapa === f.cidade;
              const t = (E.mundoTorcidas||{})[o.id];
              const n = local
                ? Math.round(((t && t.membros) || o.membros || 20) * 0.6)
                : PL().caravanaDe(o, (E.relacoes||{})[o.id], E, f.cidade);
              if(n < 5) continue;                    // caravana pequena não viaja
              const cena = inv && inv.alvo
                ? (inv.como === 'ida' && inv.olheiro === 'praca' ? 'praca' : 'rua')
                : (H(`bote|${f.cidade}|${o.id}|${E.data.absoluto}`) % 2
                    ? 'praca' : 'rua');
              const cid = TO.financeiro.nomeCidade(f.cidade);
              const pvF = previaDaBriga(E, {torcidaId:o.id, atacamos:true, local:{cena:cena === 'praca' ? 'praca' : 'rua', bairro:cid}});
              propor(E, {
                kind:'filial-caravana', peso:'decisao', voz:'olheiro',
                tipo:'ruim',
                chave:`bote|${f.cidade}|${o.id}|${E.data.ano}|${E.data.semana}`,
                /* texto AGUARDANDO O CRIVO do dono (31/08/2026) */
                texto: (local
                  ? (cena === 'praca'
                    ? _t('Chefe, como combinado na segunda: a {nome} vai estar na praça em {cidade} pro jogo de hoje — uns {n}. O pessoal da nossa Sub-Sede tá com {nossos}, pronto pro bote.', {nome:o.nome, cidade:cid, n, nossos:nucleo.length})
                    : _t('Chefe, como combinado na segunda: a {nome} vai estar na pista em {cidade} pro jogo de hoje — uns {n}. O pessoal da nossa Sub-Sede tá com {nossos}, pronto pro bote.', {nome:o.nome, cidade:cid, n, nossos:nucleo.length}))
                  : inv && inv.alvo
                  ? (cena === 'praca'
                    ? _t('Chefe, como combinado na segunda: a caravana da {nome} desceu em {cidade} pro jogo de hoje — uns {n} na praça. O pessoal da nossa Sub-Sede tá com {nossos}, pronto pro bote.', {nome:o.nome, cidade:cid, n, nossos:nucleo.length})
                    : _t('Chefe, como combinado na segunda: a caravana da {nome} desceu em {cidade} pro jogo de hoje — uns {n} na pista. O pessoal da nossa Sub-Sede tá com {nossos}, pronto pro bote.', {nome:o.nome, cidade:cid, n, nossos:nucleo.length}))
                  : (cena === 'praca'
                    ? _t('Chefe, a caravana da {nome} desceu em {cidade} pro jogo de hoje — uns {n} na praça. O pessoal da nossa Sub-Sede tá com {nossos}. Manda dar o bote?', {nome:o.nome, cidade:cid, n, nossos:nucleo.length})
                    : _t('Chefe, a caravana da {nome} desceu em {cidade} pro jogo de hoje — uns {n} na pista. O pessoal da nossa Sub-Sede tá com {nossos}. Manda dar o bote?', {nome:o.nome, cidade:cid, n, nossos:nucleo.length}))) + noBairro(pvF),
                dados:{cidade:f.cidade, rival:o.id, n, cena},
                botoes:[{id:'bote', rot:_t('Atacar'), acao:'filial-caravana', nota:pvF.linha || undefined},
                        {id:'quieto', rot:_t('Não atacar'), acao:'nada'}]});
            }
          }
        }
    }
  }

  /* aliado jogando na cidade da filial é hospedado pelo núcleo:
     +2 de relação, calado — o registro fica na Diplomacia */
  function hospedagemDaFilialSemana(E){
    if(E.data.dia !== 2) return;
    const fs = ((E.patrimonio||{}).filiais)||[];
    if(!fs.length || !E.temporada) return;
    const cidades = new Set(fs.map(f=>f.cidade));
    const piso = PL().RELACAO_ALIADO || 20;
    for(const comp of (E.temporada.competicoes||[])){
      for(const etapa of [...(comp.rodadas||[]), ...(comp.mata||[])]){
        for(const j of (etapa.jogos||[])){
          /* a semana é a do jogo, não a da rodada (dono, 21/09/2026) */
          if((j.s || etapa.semana) !== E.data.semana) continue;
          if(!j.f) continue;
          const casa = M().time(j.c);
          if(!casa || !cidades.has(casa.mapa)) continue;
          for(const o of M().torcidasDe(j.f)){
            if(o.mapa === casa.mapa) continue;          // mora lá, não é visita
            const v = (E.relacoes||{})[o.id];
            if(v === undefined || v < piso) continue;
            E.relacoes[o.id] = U.limitar(v + 2, -100, 100);
            if(TO.relacoes.marcarAjuda) TO.relacoes.marcarAjuda(E, o.id);
          }
        }
      }
    }
  }

  /* -------------------------------------------------------
     7. AS DICAS DA DIRETORIA (pedido do dono, 19/08/2026)
        Duas por mês — semana ímpar, dia 2 —, cada uma
        explicando uma regra do jogo. São 40, na ordem em que
        um jogador novo precisa delas, e recomeçam do zero
        quando acabam. Números sempre na régua das telas.
     ------------------------------------------------------- */
  const DICAS = [
    _t('O prestígio vive numa régua de 0 a 100 e é o nome da torcida na rua: entra no ranking com peso dobrado e sobe com briga vencida, título e ação no bairro.'),
    _t('A relação com cada torcida vai de −100 a +100: abaixo de −70 é Maior Rival, abaixo de −15 é Rival, até 20 é Neutro, até 70 é Aliado e de 70 pra cima é Irmandade.'),
    _t('Seus membros treinam sozinhos todo dia: a fila é sorteada com prioridade pra quem ainda não bateu o teto do cargo. As vagas de treino vêm da sede — 2, 4, 8, 12 ou 20 por dia, conforme o nível.'),
    _t('Cada professor de MMA custa R$ 2.000 por mês: um faz o treino render +30% de força e defesa, dois +60% e três +100%. Contrata e dispensa no Financeiro → Patrimônio.'),
    _t('Cada cargo tem teto de ficha: novato vai até 8, componente até 12, linha de frente até 18 e diretoria até 20. Promoção pede XP e força — e cargo maior paga mensalidade maior.'),
    _t('A mensalidade entra toda semana: R$ 20 por novato, R$ 50 por componente e R$ 100 por linha de frente e diretoria. Torcida grande é caixa forte.'),
    _t('O ranking de torcidas soma disponíveis + prestígio×2, multiplica pela média de força e defesa dos membros e ainda pela situação financeira. Feridos e presos saem da conta.'),
    _t('A situação financeira multiplica o ranking: Endividado corta pra 0,6×, e a escada sobe até Rico, que paga 1,6×. Caixa saudável é ranking alto.'),
    _t('A festa na sede custa R$ 700 e rende R$ 4,80 a 6,40 por presente. Com uns 150 disponíveis ela sempre dá lucro; abaixo disso é vaquinha.'),
    _t('Bar e loja rendem toda semana e pagam manutenção. Dá pra ampliar cada um por nível — e a fábrica corta o custo de insumo da loja e multiplica a receita dela.'),
    _t('A subsede é presença no bairro: rende toda semana e aumenta o alcance da torcida. Compra e ampliação moram no Financeiro → Patrimônio.'),
    _t('O ônibus custa R$ 100 mil e muda a estrada: a viagem sai de graça e o rateio dos embarcados vira RECEITA. Em troca, R$ 1.500 de manutenção por mês — e vez ou outra um conserto de R$ 15 mil.'),
    _t('Na caravana de estrada quem embarca paga rateio. Sem ônibus, o rateio abate o custo da viagem; de avião a viagem é sempre paga.'),
    _t('Reforçar o elenco do clube custa por ponto de força: de R$ 20 mil no time fraco a R$ 320 mil no gigante, teto 100. Time forte ganha mais, e vitória enche o recrutamento.'),
    _t('Assalto tem tabela: do mercadinho (10% de chance de cadeia, 45 dias) ao banco (50% e 180 dias). O sorteio é um só pro bonde inteiro — ou todos voltam com a partilha, ou todos caem.'),
    _t('Bombas custam R$ 600 o lote de 5 no Patrimônio. O estoque inteiro vai junto pra TODA briga — só a treta marcada é limpa, sem pedra nem bomba.'),
    _t('Na cena, o rival responde com até metade das suas bombas — mas nunca joga mais do que tem no paiol dele. Bomba jogada sai do estoque dos dois lados.'),
    _t('Treta marcada tem palco pelo tamanho: 5x5 no beco, 7x7 no galpão, 10x10 no campo de terra. Vencer paga +3/+4/+5 de prestígio; perder custa −1; recusar custa −1 de prestígio.'),
    _t('Ataque a bar tem teto: no máximo 60 atacantes contra 40 defensores. E o bonde só sai pra UM ataque manual por semana.'),
    _t('Ferido volta em 5 a 15 dias; preso fica de 15 a 90. Enquanto estão fora, não treinam, não brigam e não contam no ranking.'),
    _t('Quando um aliado hospedado apanha na sua cidade e você entra na briga, o prestígio da noite é DELE — pra você ficam +10 de relação na hora e a gratidão.'),
    _t('A recepção de aliado vai de R$ 25 a R$ 75 por cabeça: hospedar dá +2 de relação, escoltar +5, churrasco com escolta +12. Não receber cobra −5.'),
    _t('Aniversário de aliado: ir custa R$ 2.000 e rende +3 de relação; furar tira −3 de relação e −2 de prestígio. Só aliado e irmã de clube convidam.'),
    _t('No aniversário da torcida e do clube, a festa grande custa mais e rende mais; a simples é segura; não fazer nada derruba a moral. Os números estão na própria decisão.'),
    _t('Pra ir à guerra, marque o ataque na semana: o olheiro diz em quantos bondes o rival sai e por onde. Emboscar na ida pega o bonde deles quebrado em pedaços.'),
    _t('O olheiro erra: a confiança da leitura cai quando o rival está cauteloso e quando ele se divide em muitos bondes. Rival num bonde só é tudo ou nada.'),
    _t('Na estrada, rota curta pode cruzar praça de rival — e a caravana vira alvo de emboscada no posto ou na pista. Rota longa e avião custam mais e arriscam menos.'),
    _t('O prestígio de uma briga vai até ±20 por noite, contado pelos caídos e presos de cada lado. Fazer o rival correr sem briga rende de 1 a 6.'),
    _t('Vencer em menor número vale mais: o prestígio da vitória é multiplicado pela razão dos efetivos, de 0,5× (esmagando) a 2× (de zebra).'),
    _t('Nas brigas do mundo o favorito é efetivo × ficha média — e vence 70% das vezes. A zebra acontece, e quem ganha por baixo leva mais prestígio e moral.'),
    _t('Caixa no vermelho derruba a moral toda semana, pra você e pra qualquer torcida do mundo. Moral baixa esvazia a saída e piora a briga.'),
    _t('O recrutamento do expediente joga o dado do regime do clube: fase normal rende pouco, janela de título ou acesso enche a praça, rebaixamento seca tudo.'),
    _t('A praça tem um bolo fixo de torcedores do seu clube: as organizadas irmãs dividem esse bolo. Cidade pequena não sustenta torcida gigante.'),
    _t('A sede dita tudo: teto de membros, vagas de treino por dia e o que dá pra construir. Ampliar sede é o investimento que destrava os outros.'),
    _t('As outras torcidas jogam o mesmo jogo: têm caixa, expediente, compram bar, loja, ônibus, professor de MMA e bombas — e investem no elenco do clube delas.'),
    _t('Na cena de briga: WASD move o líder, 1 a 4 trocam a formação, Q pedra, E bomba, R recua, ENTER entra pelo portão — e a rodinha do mouse dá zoom.'),
    _t('Formação é ferramenta: BONDE anda junto, MURALHA segura linha, QUADRADO protege o meio, ESPALHAR foge de bomba e cerca. Trocar na hora certa vira briga.'),
    _t('A PM esquenta com briga e arma na rua: o alerta enche, a pressão empurra, e grade rompida chama a tropa de choque. Recuar a tempo é sair inteiro — e decisão no feed segura o relógio até você responder.'),
    _t('Na partida ao vivo, o cartão do clima do estádio vai de tranquilo a esquentando e tenso: rival de relação muito ruim na arquibancada esquenta rápido, e aliado presente segura o jogo inteiro em tranquilo. Se ficar TENSO, a arquibancada se pega e a cena abre.'),
    _t('Na briga de arquibancada cada torcida senta no setor do seu escalão — 1º escalão é a maior torcida do clube, 2º a seguinte, e isso vira quando uma passa a outra. Vencer paga de +1 a +3 de prestígio (mais se você estava em menor número); perder tira de −1 a −3.')
  ];
  /* AS DICAS DO COMEÇO (dono, 14/11/2026: "Volte com as dicas antes do
     primeiro jogo"): as quatro que o dono escreveu, uma por dia, nos
     primeiros dias da partida — o expediente, o financeiro, as promoções e
     o ataque a rival que vem à cidade pro jogo dos outros.
     Depois delas, as de sempre (semanas 1 e 3). */
  const DICAS_DO_COMECO = [
    _t('Você pode definir a rotina da sede da torcida em Calendário > Expediente da Sede, cada ação em um turno produz algo pra torcida.'),
    _t('Chefe, é importante ficar monitorando o financeiro da torcida pra ver o que tá dando prejuízo, e às vezes nem precisa levar a torcida toda na caravana, já que a gente tem custo com cada um.'),
    _t('Chefe, é bom sempre ficar monitorando quais membros estão aptos pra ser promovidos, assim nossa torcida fica mais forte.'),
    _t('Chefe, nós podemos atacar rivais que estejam na cidade mesmo que eles não estejam em um jogo contra o nosso time. Se eles vierem pra um jogo contra o rival a gente pode emboscar. Vai aparecer a oportunidade em Planejamento.')
  ];
  /* O CONVITE DO TUTORIAL (dono, 18/11/2026: "Vamos voltar com a
     mensagem de início do jogo perguntando se quer tutorial"): a primeira
     mensagem da partida nova, antes do cartão do planejamento (é o
     primeiro passo do dia). Quem abre o tutorial não recebe as dicas de
     antes da estreia — o conteúdo é o mesmo. Save antigo (já estreado)
     não recebe o convite; o tutorial fica no menu Jogo. */
  function conviteDoTutorial(E){
    if(E.estreou !== false || E.tutorialConvite) return null;
    if((E.data.absoluto || 0) < (E.inicioAbs || 0)) return null;   // os dias pulados até o começo
    const mt = propor(E, {kind:'tutorial', peso:'decisao', voz:'diretor', chave:'tutorial|convite',
      texto:_t('Bem-vindo ao Torcida Organizada, presidente. Quer ver o tutorial de como o jogo funciona?'),
      botoes:[{id:'sim', rot:_t('📖 Quero o tutorial'), acao:'tutorial-abrir'},
              {id:'nao', rot:_t('Já sei jogar'), acao:'tutorial-nao'}]});
    if(mt) E.tutorialConvite = true;
    return mt;
  }
  function dicaDeHoje(E){
    const n0 = E.dicasDoComeco || 0;
    /* O RELÓGIO DAS DICAS É O DA PARTIDA, não o do ano (18/11/2026): a
       partida agora abre perto do primeiro jogo do clube (`inicioAbs`),
       que pode ser a semana 6 do ano */
    const desde = (E.data.absoluto || 0) - (E.inicioAbs || 0);
    /* (os dias pulados até o começo da partida não dão dica: elas sairiam
       e seriam apagadas junto com o resto do feed calado) */
    if(desde < 0) return;
    /* (antes da estreia, dica só pra quem respondeu "Já sei jogar": quem
       abriu o tutorial já leu tudo, e no dia do convite ainda não há resposta) */
    if(E.estreou === false && E.tutorialConvite && E.tutorialNovo !== 'nao') return;
    /* MENOS DICAS ATÉ O PRIMEIRO JOGO (dono, 18/11/2026): antes da estreia
       saem só duas, no dia em que a partida abre e três dias depois; as
       outras da lista vêm depois do primeiro jogo, uma a cada três dias.
       (Só nas seis primeiras semanas: quem já joga há tempo não recebe
       dica de começo quando a lista ganha uma nova.) */
    if(n0 < DICAS_DO_COMECO.length && desde <= 42){
      const antes = E.estreou === false;
      if(antes ? (n0 >= 2 || desde % 3 !== 0) : (desde - (E.dicaUltimaAbs != null ? E.dicaUltimaAbs - (E.inicioAbs || 0) : -99)) < 3) return;
      const m0 = propor(E, {kind:'dica', peso:'info', voz:'diretor',
        chave:`dica-comeco|${n0}`, texto: DICAS_DO_COMECO[n0]});
      if(m0){ E.dicasDoComeco = n0 + 1; E.dicaUltimaAbs = E.data.absoluto || 0; }
      return;
    }
    if(E.estreou === false) return;
    const sa = Math.floor(desde / 7) + 1;
    /* SÓ NO PRIMEIRO MÊS (pedido do dono, 08/09/2026): a dica a cada
       duas semanas virava ruído depois que o jogador já sabe jogar.
       Saem as das semanas 1 e 3 e mais nenhuma; o "Como funciona" do
       menu do Jogo continua com todas. */
    if(sa > 4) return;
    if(sa % 2 !== 1 || E.data.dia !== 2) return;
    const i = (E.dicaSeq || 0) % DICAS.length;
    const m = propor(E, {kind:'dica', peso:'info', voz:'diretor',
      chave:`dica|${E.data.ano}|${E.data.semana}`,
      texto: DICAS[i]});
    if(m) E.dicaSeq = (E.dicaSeq || 0) + 1;
  }

  /* -------------------------------------------------------
     3e. ANIVERSÁRIOS (textos do dono, 18/08/2026)
         A fonte só guarda o ANO de fundação; o dia e o mês
         nascem do hash do id — a mesma torcida faz aniversário
         na mesma data em toda partida.
         · 10 dias antes do aniversário de OUTRA torcida, ela
           convida: ir custa R$ 2.000 e rende +3 de relação;
           não ir custa −3.
         · 10 dias antes do NOSSO e do aniversário do CLUBE, um
           diretor pergunta o tamanho da festa; o custo e a
           moral saem na decisão, a receita sai no dia.
     ------------------------------------------------------- */
  /* A DATA DE VERDADE MANDA (correção do dono, 19/08/2026): a fonte
     das torcidas guarda fundacaoDia/fundacaoMes — a TUF faz 17/02, e o
     hash sorteava outra data por cima. O sorteio fica só de reserva,
     pra quem não tem a data na fonte (3 torcidas e quase todo clube). */
  const fonteDe = (id, o) => o || M().torcida(id) || null;
  const dataDoAniversario = (id, anoCivil, o) => {
    const f = fonteDe(id, o);
    if(f && f.fundacaoDia && f.fundacaoMes)
      return new Date(anoCivil, f.fundacaoMes - 1, f.fundacaoDia);
    return new Date(anoCivil, 0, 1 + TO.mapa.hash(`${id}|aniv`) % 364);
  };
  const fmtDia = d =>
    `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}`;
  const mesmoDia = (a, b) =>
    a.getDate() === b.getDate() && a.getMonth() === b.getMonth();

  /* a tabela do dono: custo, potencial de receita e moral */
  const FESTA_ANIV = {
    torcida: {grande:{custo:20000, min:20000, max:40000, moral:2},
              simples:{custo:5000,  min:4000,  max:8000,  moral:1},
              nada:{moral:-2}},
    clube:   {grande:{custo:10000, min:10000, max:20000, moral:2},
              simples:{custo:3000,  min:2000,  max:5000,  moral:1},
              nada:{moral:-2}}
  };

  function aniversariosDeHoje(E){
    const hoje = TO.estado.dataDaSemana(E.data.ano, E.data.semana, E.data.dia);

    /* OS CONVITES DAS ALIADAS FORAM PRA REUNIÃO (pedido do dono,
       22/09/2026): a lista do mês nasce como pauta no dia 5
       (`pautaFestas`), com o Ir / Não ir de cada aliada dentro do
       balão. O cartão solto de antes (`aniversarios`) só existe em
       save antigo, e continua respondendo por `responderAniversario`. */

    /* a nossa festa e a do clube */
    const meus = [];
    if(E.torcida.fundacao)
      meus.push({tipo:'torcida', id:E.torcida.id, fundacao:E.torcida.fundacao,
                 fonte:E.torcida});
    const time = M().time(E.torcida.clubeId);
    if(time && time.fundacao)
      meus.push({tipo:'clube', id:'clube|'+E.torcida.clubeId,
                 fundacao:time.fundacao, nome:time.nome, fonte:time});
    /* O DIA DA FESTA DE ANIVERSÁRIO (23/11/2026): a festa marcada no
       planejamento vira mensagem — ir pra festa (a cena) ou só o resultado */
    {
      const P = TO.festaAniv && TO.festaAniv.plano(E);
      /* (de hoje ou de ontem: quem marca a festa no próprio dia do aniversário já passou por aqui, e com a comparação de dia
         igual a festa paga nunca acontecia) */
      const dP = P && P.data ? new Date(...String(P.data).split('-').map((x, i)=>i === 1 ? x - 1 : +x)) : null;
      if(P && !P.feita && dP && dP <= hoje){
        const a = TO.festaAniv.artista(P.artista);
        propor(E, {
          kind:'festa-aniv', peso:'decisao', voz:'diretor',
          chave:`festa-aniv|${P.ano}`,
          texto:_t('Hoje é a festa dos {n} anos! A casa tá montada, {artista} no palco e as aliadas confirmadas nos camarotes. Bora?', {n:P.idade, artista:a ? a.nome : ''}),
          dados:{ano:P.ano},
          botoes:[
            {id:'ir', rot:_t('Ir pra festa'), acao:'festa-ir', nota:_t('a cena da festa, com o discurso no palco')},
            {id:'simular', rot:_t('Só o resultado'), acao:'festa-simular', nota:_t('escolhe o discurso e vê o saldo')}
          ]
        });
      }
    }
    for(const q of meus){
      const F = FESTA_ANIV[q.tipo];
      /* a pergunta "que festa vamos fazer?" foi pra reunião do dia 5
         (pautaAniversarios, pedido do dono, 22/09/2026); aqui fica só
         o dia da festa */
      /* o dia da festa: a receita sai do potencial */
      const anivHoje = dataDoAniversario(q.id, hoje.getFullYear(), q.fonte);
      if(anivHoje <= hoje){   // (a marcada sai da lista quando acontece: não repete)
        const chave = `festa-${q.tipo}|${hoje.getFullYear()}`;
        const marcada = (E.festasAniversario||{})[chave];
        if(marcada && F[marcada] && F[marcada].custo){
          delete E.festasAniversario[chave];
          const v = U.inteiro(F[marcada].min, F[marcada].max);
          TO.estado.lancar(E, q.tipo === 'torcida'
            ? _t('Festa de aniversário da torcida — receita')
            : _t('Festa de aniversário do clube — receita'), v);
          propor(E, {
            kind:'aniversario', peso:'info', tipo:'boa', voz:'diretor',
            chave:`festa-fim|${q.tipo}|${hoje.getFullYear()}`,
            texto: q.tipo === 'torcida'
              ? _t('A festa dos nossos anos rendeu {valor}.', {valor:U.dinheiro(v)})
              : _t('A festa do aniversário do {clube} rendeu {valor}.', {clube:q.nome, valor:U.dinheiro(v)})
          });
        }
      }
    }
  }

  /* -------------------------------------------------------
     3d. O ALMANAQUE (pedido do dono, 21/08/2026)
         Duas portas, o mesmo jornal:
         · a VIRADA — sobe e desce, torcida do ano, rei da
           pista, a janela e o balanço de patrimônio — sai da
           colheita que o fecho da temporada deixou guardada;
         · o CAMPEÃO — uma edição por competição que o NOSSO
           clube jogou, na hora em que o campeão é decidido.
     ------------------------------------------------------- */
  function almanaqueDoDia(E){
    if(!TO.almanaque) return;

    /* 1. as páginas da virada, guardadas pelo fecho da temporada */
    const fila = E.almanaquePendente || [];
    if(fila.length){
      /* A RETROSPECTIVA (pedido do dono, 09/09/2026): as páginas da
         virada não caem mais em Mensagens — viram uma tela própria,
         aberta em 01/01, uma página por assunto. O main.js abre. */
      E.retrospectiva = {ano: fila[0].ano || (E.data.ano - 1),
                         paginas: fila, vista:false};
      E.almanaquePendente = null;
    }

    /* 2. A VÉSPERA: sete dias antes de a bola rolar, uma vez por
       competição em que o NOSSO clube está. O calendário do jogo é
       semana × dia, então "daqui a sete dias" é a MESMA posição da
       semana que vem. */
    const hoje = (E.data.semana - 1) * 7 + E.data.dia;
    E.aberturasVistas = E.aberturasVistas || {};
    for(const comp of ((E.temporada||{}).competicoes || [])){
      /* a Copa do Brasil não tem rodada nenhuma: a estreia dela é a
         primeira fase do mata-mata */
      const e0 = TO.competicoes.estreiaDe(comp);
      if(!e0) continue;
      const estreia = (e0.semana - 1) * 7 + e0.dia;
      if(estreia - hoje !== 7) continue;
      const chave = `${E.temporada.ano}|${comp.nome}`;
      if(E.aberturasVistas[chave]) continue;
      E.aberturasVistas[chave] = true;
      const pg = TO.almanaque.abertura(E, comp);
      if(pg) proporAlmanaque(E, pg, `almanaque|abertura|${chave}`);
    }

    /* 3. o campeão de cada competição nossa, uma vez só */
    const meu = E.torcida.clubeId;
    E.campeoesVistos = E.campeoesVistos || {};
    for(const comp of ((E.temporada||{}).competicoes || [])){
      if(!comp.campeao) continue;
      const chave = `${E.temporada.ano}|${comp.nome}`;
      if(E.campeoesVistos[chave]) continue;
      const pg = TO.almanaque.campeao(E, comp);
      /* competição que o nosso clube não jogou não vira notícia — mas
         fica marcada, senão a gente reavalia ela todo dia */
      E.campeoesVistos[chave] = true;
      if(pg) proporAlmanaque(E, pg, `almanaque|campeao|${chave}`);
    }
  }

  function proporAlmanaque(E, pg, chave){
    propor(E, {
      kind:'almanaque', peso:'info', voz:'jornal', tipo: pg.tom || '',
      chave,
      /* o texto corrido continua valendo: é ele que aparece na busca,
         no arquivo de Notícias e em qualquer save que não saiba
         desenhar a página */
      texto:`${pg.chapeu}: ${pg.manchete}. ${pg.olho}`,
      dados:{pagina:pg}
    });
  }

  /* AS BRIGAS DA SEMANA SAÍRAM DO FEED (decisão do dono, 21/08/2026).
     O resumo de segunda-feira deixou de existir: quem conta briga
     agora é o Futebol e Porrada, que sai a cada briga NOSSA e leva
     dentro dele as outras do mesmo dia. As brigas do mundo continuam
     sendo registradas em `E.brigasIA` do mesmo jeito e continuam
     inteiras em Notícias → Brigas — o que acabou foi a mensagem. */

  /* -------------------------------------------------------
     3c. A SUGESTÃO DE ASSALTO (decisão do dono, 17/08/2026):
         de tempos em tempos um diretor chega com alvo mapeado.
         NOVE POR ANO (dono, 12/09/2026) — eram 13, uma semana em
         cada 4 —, em dia comum, e só se há diretor de pé e gente
         disponível pro menor dos alvos.
     ------------------------------------------------------- */
  const ASSALTOS_ANO = 9, SEMANAS_DO_ANO = 52;
  /* `assaltoDeHoje` saiu (22/09/2026): a lista de alvos virou pauta da
     reunião do dia 5 (`pautaAssalto`). O cartão antigo de save velho
     continua respondendo por `tela-assalto`. */

  /* =========================================================
     A RELAÇÃO COM O CLUBE, UMA VEZ POR MÊS (pedido do dono,
     18/09/2026)

     Doze vezes por ano — a mesma régua do assalto, só que com
     12 em vez de 9 — um assunto do clube bate à porta.

     A ENTREVISTA É DE DOIS EM DOIS MESES (pedido do dono,
     21/09/2026). Ela era a porta padrão: com o time bem, saía
     todo mês, doze por ano. Agora cada assunto é de um dos
     dois, alternando:

       mês par  → ENTREVISTA, sempre. Seis por ano.
       mês ímpar → PROTESTO NA PORTA DO CT, e só se o time vem
                   de sequência ruim (3 derrotas ou mais nos
                   últimos 5 jogos). Sem isso o mês passa calado
                   — protesto sem time mal não tem o que cobrar.

     Saiu o sorteio de meio a meio que decidia entre os dois:
     ele existia porque os dois dividiam o mesmo mês, e agora
     cada um tem o seu. Com ele no lugar, o protesto comia
     metade das entrevistas justamente na temporada ruim, e
     "de dois em dois meses" viraria "de quatro em quatro".
     ========================================================= */
  const ASSUNTOS_CLUBE_ANO = 12;
  /* =======================================================
     A REUNIÃO COM O CLUBE (dono, 23/11/2026: "Reunião com o clube (40%
     de chance de ocorrer em uma temporada e se ocorrer é 1x no ano)").
     A mensagem chama pra reunião; o botão abre a janela que passa as
     pautas uma por uma e, no fim, mostra o que mudou
     (`abrirReuniaoClube`, na casca). As pautas:
       · a torcida menor do clube quer o mesmo repasse de ingressos da de
         primeiro escalão — apoiar (+10 com ela, −3 de moral, e o clube
         atende em metade das vezes: a nossa cota cai 20% até o fim da
         temporada) ou rejeitar (−12 com ela, +3 de moral);
       · mais ingressos (+10% até o fim da temporada) se a torcida
         prometer menos briga na arquibancada — a primeira briga lá
         acaba com o bônus (`TO.relacaoClube.pontosPorBriga`);
       · a doação de uniforme e acessórios pra loja vender (+15% de
         faturamento por 60 dias), só com a relação boa ou ótima.
     ======================================================= */
  const DOACAO_DIAS = 60;
  function planoReuniaoClube(E){
    const P = (E.reuniaoClube = E.reuniaoClube || {});
    if(!P[E.data.ano]){ const h = TO.mapa.hash(`reuniao-clube|${E.data.ano}|${E.torcida.id}`);
      /* (numa semana entre a 14ª e a 37ª: de abril a setembro) */
      P[E.data.ano] = {vai: h % 100 < 40, semana: 14 + Math.floor(h / 100) % 24}; }
    return P[E.data.ano];
  }
  /* a torcida menor do nosso clube que vai pedir o repasse: a maior das menores */
  function torcidaMenorDoClube(E){
    const meu = (E.membros || []).length;
    const outras = M().jogaveis().filter(o => o.clubeId === E.torcida.clubeId && o.id !== E.torcida.id && !o.incompleta)
      .map(o => ({o, n: TO.acoes.efetivoDePe(E, o) || 0})).filter(x => x.n > 0 && x.n < meu).sort((a, b) => b.n - a.n);
    return outras.length ? outras[0].o : null;
  }
  function pautasDaReuniaoClube(E){
    const p = [], menor = torcidaMenorDoClube(E);
    if(menor) p.push({tipo:'repasse', id:menor.id, nome:menor.nome});
    p.push({tipo:'promessa'});
    if(TO.relacaoClube.nivel(E) >= 51) p.push({tipo:'doacao'});
    return p;
  }
  function reuniaoClubeDeHoje(E){
    if(E.estreou === false || !TO.relacaoClube || !E.torcida.clubeId) return null;
    const pl = planoReuniaoClube(E);
    if(!pl.vai || pl.feita || E.data.semana < pl.semana) return null;
    if(!diaComumFeed(E, E.data.dia)) return null;
    pl.feita = true;
    const clube = (M().time(E.torcida.clubeId) || {}).nome || _t('clube');
    return propor(E, {kind:'reuniao-clube', peso:'decisao', voz:'diretor', chave:`reuniao-clube|${E.data.ano}`,
      texto:_t('Chefe, a diretoria do {clube} chamou as torcidas pra uma reunião. Tem pauta que mexe com a gente.', {clube}),
      dados:{pautas: pautasDaReuniaoClube(E)},
      botoes:[{id:'ir', rot:_t('Ir à reunião'), acao:'reuniao-clube'}]});
  }
  /* a pauta como a janela mostra: o texto e as escolhas, com o efeito no botão */
  function pautaClubeParaTela(E, pt){
    const clube = (M().time(E.torcida.clubeId) || {}).nome || _t('clube');
    if(pt.tipo === 'repasse') return {titulo:_t('Repasse de ingressos'),
      texto:_t('A {nome} quer receber o mesmo repasse de ingressos que a torcida de primeiro escalão. A diretoria do {clube} quer ouvir a gente antes de decidir.', {nome:pt.nome, clube}),
      opcoes:[{id:'apoiar', rot:_t('Apoiar o pedido'), nota:_t('+10 com a {nome} · −3 de moral · o clube decide', {nome:pt.nome})},
              {id:'rejeitar', rot:_t('Rejeitar o pedido'), nota:_t('−12 com a {nome} · +3 de moral', {nome:pt.nome})}]};
    if(pt.tipo === 'promessa') return {titulo:_t('Mais ingressos, menos briga'),
      texto:_t('O {clube} libera 10% a mais de ingressos até o fim da temporada se a torcida prometer menos briga na arquibancada.', {clube}),
      opcoes:[{id:'aceitar', rot:_t('Prometer'), nota:_t('+10% de ingressos · a primeira briga na arquibancada acaba com o bônus')},
              {id:'recusar', rot:_t('Não prometer'), nota:_t('sem efeito')}]};
    return {titulo:_t('Material pra loja'),
      texto:_t('O {clube} quer doar uniformes e acessórios oficiais pra torcida vender na loja.', {clube}),
      opcoes:[{id:'aceitar', rot:_t('Aceitar a doação'), nota:_t('loja +15% de faturamento por 60 dias')}]};
  }
  /* a escolha numa pauta: aplica e devolve o texto e o que mudou (pro resumo do fim) */
  function decidirPautaClube(E, pt, op){
    const R = TO.relacoes, ef = {moral:0, rel:{}, outros:[]};
    const moral = (d, motivo) => { TO.estado.mexerIndicador(E, 'moral', d / 5, motivo); ef.moral += d; };
    const a = TO.relacaoClube.acordo(E) || (E.acordoClube = {ano:E.data.ano});
    if(pt.tipo === 'repasse'){
      if(op === 'apoiar'){
        R.hostilidade(E, pt.id, -10); ef.rel[pt.id] = {nome:pt.nome, d:10};
        moral(-3, _t('Apoiou o repasse de ingressos pra {nome}', {nome:pt.nome}));
        const atende = U.rng() < 0.5;
        if(atende){ a.repasse = true; ef.outros.push(_t('nossa cota de ingressos −20% até o fim da temporada')); }
        return {texto: atende
          ? _t('A gente apoiou e o clube atendeu: a {nome} passa a receber a cota de primeiro escalão, e a nossa cai 20% até o fim da temporada.', {nome:pt.nome})
          : _t('A gente apoiou, mas o clube não atendeu: as cotas ficam como estão.'), ef};
      }
      R.hostilidade(E, pt.id, 12); ef.rel[pt.id] = {nome:pt.nome, d:-12};
      moral(3, _t('Rejeitou o repasse de ingressos pra {nome}', {nome:pt.nome}));
      return {texto:_t('A gente bateu o pé: cota de primeiro escalão é de quem enche o estádio. O clube deixou como está.'), ef};
    }
    if(pt.tipo === 'promessa'){
      if(op === 'aceitar'){ a.promessa = true; a.quebrada = false;
        ef.outros.push(_t('+10% de ingressos até o fim da temporada, enquanto não houver briga na arquibancada'));
        return {texto:_t('Fechado: menos briga na arquibancada, e o clube libera 10% a mais de ingressos até o fim da temporada.'), ef}; }
      return {texto:_t('A gente não prometeu nada. Os ingressos seguem como estão.'), ef};
    }
    if(pt.tipo === 'doacao'){
      E.doacaoClubeAte = (E.data.absoluto || 0) + DOACAO_DIAS;
      ef.outros.push(_t('loja +15% de faturamento por 60 dias'));
      return {texto:_t('O material chega nesta semana: a loja fatura 15% a mais nos próximos 60 dias.'), ef};
    }
    return {texto:'', ef};
  }

  /* =======================================================
     O CLUBE BANCA A FESTA OU A CARAVANA (dono, 23/11/2026: "Clube pode
     querer bancar festas em jogos importantes. Clube pode querer bancar
     caravana em jogos importantes fora de casa"). Jogo importante:
     mata-mata, as duas últimas rodadas ou o clássico (o clube de um dos
     nossos maiores rivais). Com a relação boa ou ótima, 30% de chance,
     uns dias antes do jogo: em casa o clube dá um mosaico (sobe no
     próximo jogo com a torcida no estádio); fora, banca a caravana — sem
     custo de estrada, e o rateio de quem embarca vira receita.
     ======================================================= */
  function jogoImportante(E, j){
    if(j.mata) return true;
    if(j.rodadas && j.rodada && j.rodada >= j.rodadas - 1) return true;
    const eu = M().torcida(E.torcida.id) || E.torcida;
    return (eu.maioresRivais || []).some(id => (M().torcida(id) || {}).clubeId === j.adversario);
  }
  function ofertaDoClubeHoje(E){
    if(E.estreou === false || !TO.relacaoClube || !E.torcida.clubeId) return null;
    if(TO.relacaoClube.nivel(E) < 51) return null;
    const meu = M().time(E.torcida.clubeId); if(!meu) return null;
    const hoje = (E.data.semana - 1) * 7 + E.data.dia;
    const of = (E.ofertasClube = E.ofertasClube || {});
    for(const k of Object.keys(of)) if(!k.startsWith(E.data.ano + '|')) delete of[k];
    const jogos = [E.data.semana, E.data.semana + 1].flatMap(sm => TO.competicoes.jogosDaSemana(E, meu.id, sm)).filter(j => !j.jogado);
    for(const j of jogos){
      const falta = (j.semana - 1) * 7 + j.dia - hoje;
      if(falta < 2 || falta > 5) continue;
      /* sem estrada não há caravana pra bancar: o clássico na nossa cidade e o campo neutro */
      if(!j.casa && (j.neutro || (M().time(j.adversario) || {}).mapa === E.torcida.mapa)) continue;
      const k = `${E.data.ano}|${j.semana}|${j.dia}|${j.adversario}`;
      if(of[k] != null) continue;
      of[k] = jogoImportante(E, j) && TO.mapa.hash(`oferta-clube|${k}|${E.torcida.id}`) % 100 < 30 ? 1 : 0;
      if(!of[k]) continue;
      const adv = (M().time(j.adversario) || {}).nome || '';
      if(j.casa) return propor(E, {kind:'clube', peso:'decisao', voz:'diretor', chave:`oferta-clube|${k}`,
        texto:_t('Chefe, o {clube} quer bancar a festa da torcida no jogo contra o {adv}: um mosaico por conta do clube, pra empurrar o time.', {clube:meu.nome, adv}),
        botoes:[{id:'aceitar', rot:_t('Aceitar'), acao:'clube-festa', nota:_t('+1 mosaico no estoque')}]});
      return propor(E, {kind:'clube', peso:'decisao', voz:'diretor', chave:`oferta-clube|${k}`,
        texto:_t('Chefe, o {clube} vai bancar a nossa caravana pro jogo contra o {adv}. Sem custo de estrada: o rateio de quem embarca fica todo com a gente.', {clube:meu.nome, adv}),
        dados:{chave:`${E.data.ano}-${j.semana}-${j.adversario}`},
        botoes:[{id:'aceitar', rot:_t('Aceitar'), acao:'clube-caravana', nota:_t('caravana sem custo')}]});
    }
    return null;
  }

  function assuntoClubeDeHoje(E){
    if(!TO.relacaoClube || !E.torcida.clubeId) return;
    const sa = TO.relacoes.semanaAbs(E);
    const H = TO.mapa.hash;
    const n = sa + H(`clube|${E.torcida.id}`) % SEMANAS_DO_ANO;
    const deg = k => Math.floor(k * ASSUNTOS_CLUBE_ANO / SEMANAS_DO_ANO);
    const mes = deg(n);
    if(mes === deg(n - 1)) return;
    let dia = 1 + H(`clube|d|${sa}|${E.torcida.id}`) % 7;
    for(let k=0; k<7 && !diaComumFeed(E, dia); k++) dia = (dia % 7) + 1;
    if(dia !== E.data.dia) return;
    /* `mes` só cresce — não é módulo do ano —, então a alternância
       atravessa a virada sem repetir nem pular */
    /* AS ENTREVISTAS SAÍRAM DO JOGO (dono, 13/11/2026: "Remova as
       entrevistas do jogo. É desnecessário."): o mês par fica calado */
    if(mes % 2 === 0) return;
    if(TO.relacaoClube.sequenciaRuim(E)) protestoNoCT(E, sa);
  }

  /* -------------------------------------------------------
     O PROTESTO NA PORTA DO CT (pedido do dono, 18/09/2026)
     Só sai quando o time vem mal — 3 derrotas ou mais nos
     últimos 5 jogos —, com a sequência real na manchete. Duas
     saídas, cada uma com o preço dela: cobrar da diretoria
     custa 8 pontos de relação com o clube mas rende prestígio
     de rua; segurar a torcida poupa a relação e ainda soma um
     pouco, à custa de moral — quem queria ir e ficou quieto
     não gosta.
     ------------------------------------------------------- */
  /* o texto do protesto lê a sequência DE AGORA: a mensagem pode
     esperar dias na fila atrás de outra decisão, e o placar anda */
  function textoDoProtesto(E){
    const der = TO.relacaoClube.derrotasRecentes(E);
    const seq = (E.sequenciaClube || []).slice(0, 5).join('');
    const time = M().time(E.torcida.clubeId);
    return {
      texto: time
        ? _t('Chefe, o time tá jogando mal — {derrotas} nos últimos 5 jogos ({seq}) — e um grupo já fala em ir pra porta do CT cobrar satisfação do {clube}. Encabeçamos o protesto?',
             {derrotas:_tn(der, '{n} derrota', '{n} derrotas'), seq, clube:time.nome})
        : _t('Chefe, o time tá jogando mal — {derrotas} nos últimos 5 jogos ({seq}) — e um grupo já fala em ir pra porta do CT cobrar satisfação do clube. Encabeçamos o protesto?',
             {derrotas:_tn(der, '{n} derrota', '{n} derrotas'), seq}),
      dados:{sequencia:seq, derrotas:der}};
  }
  function protestoNoCT(E, sa){
    const t = textoDoProtesto(E);
    propor(E, {
      kind:'protesto-ct', peso:'decisao', voz:'diretor',
      chave:`protesto-ct|${E.data.ano}|${sa}`,
      texto: t.texto,
      dados: t.dados,
      botoes:[
        {id:'protestar', rot:_t('Encabeçar o protesto'),
         dica:_t('−8 de relação com o clube · +2 de prestígio'),
         acao:'protesto-ct'},
        {id:'segurar', rot:_t('Segurar a torcida, não é hora'),
         dica:_t('+2 de relação com o clube · −3 de moral: eles queriam ir'),
         acao:'protesto-ct'}
      ]
    });
  }

  /* -------------------------------------------------------
     A ENTREVISTA (pedido do dono, 18/09/2026)
     Um jornalista de um jornal fictício da cidade liga atrás
     de posição. Cada pergunta tem a resposta própria, e a
     mensagem só fecha quando todas estiverem respondidas — a
     mesma régua da lista de aniversários.

     AS PERGUNTAS RODAM (pedido do dono, 19/09/2026): eram
     sempre as mesmas quatro, todo mês, e o dono avisou que
     isso enche o saco. Agora há um BANCO de perguntas — uma
     parte sobre o clube, outra sobre a rua — e cada entrevista
     sorteia duas de cada, sem repetir o que saiu no mês
     passado, quando dá. Hoje são 8 de clube por 5 de rua: 28
     duplas por 10, 280 entrevistas diferentes. Saíram do banco,
     a pedido do dono, "como anda a sede" e "quantos membros
     vocês têm" — pergunta sem consequência nenhuma pro jogo.

     O TETO DO ELOGIO (régua do autor, 19/09/2026): o dono
     mediu +9 de relação por mês só de elogiar diretoria e
     elenco em fase boa e pediu nerf. Duas travas, não uma:
     os números caíram (elogio vale 1, 2 ou 3, não 4 e 5) e
     ELOGIO NÃO PASSA DE 70. Daí pra cima — justo a faixa dos
     benefícios grandes, 76–100 — só presença no estádio
     sobe, que é a régua que o dono escreveu pro motor. Falar
     bonito no jornal leva a relação até "boa"; a faixa
     "ótima" se ganha na arquibancada. As perdas seguem
     inteiras: criticar continua custando o que custava.
     ------------------------------------------------------- */
  const JORNAIS_CLUBE = ['Diário da Bola', 'Jornal da Arquibancada',
                         'Rádio Torcida FM'];
  const TETO_ELOGIO = 70;

  /* O QUE A VIRADA DE ANO FEZ COM O ELENCO (pedido do dono,
     19/09/2026). `E.elencoVirada` é gravado em `estado.js` no fecho da
     temporada; aqui ele só vale enquanto for notícia — o primeiro
     terço do ano novo, que é quando a arquibancada ainda está julgando
     a lista. Menos de 2 pontos de força não vira pauta: é ruído da
     evolução, não "o elenco piorou". */
  const JANELA_VIRADA = 18;      // semanas de vida útil da pauta
  function viradaDoElenco(E){
    const v = E.elencoVirada;
    if(!v) return null;
    if(E.data.ano !== v.ano + 1 || E.data.semana > JANELA_VIRADA) return null;
    const delta = v.para - v.de;
    if(Math.abs(delta) < 2) return null;
    return {de:v.de, para:v.para, delta};
  }

  /* A OUTRA ORGANIZADA DO MESMO CLUBE (pedido do dono, 19/09/2026):
     a maior das outras, que é a que tem voz pra disputar quem
     representa a massa. Clube de uma torcida só não gera a pergunta. */
  function coirmaDaEntrevista(E){
    const outras = M().torcidasDe(E.torcida.clubeId)
      .filter(o => o.id !== E.torcida.id && !o.incompleta);
    if(!outras.length) return null;
    const tam = o => o.membros || 0;
    const maior = outras.reduce((a,b) => tam(b) > tam(a) ? b : a);
    return {id:maior.id, nome:maior.nome};
  }

  /* O TOMBO DO CLUBE DELES (pedido do dono, 19/09/2026 — sugestão B1):
     o último jogo JÁ JOGADO do clube da torcida rival, se tiver sido
     derrota por 2 ou mais. Lê das rodadas da nossa própria agenda de
     competições, que é onde os placares do país estão gravados. */
  function tomboDoRival(E, outra){
    if(!outra || !outra.rival) return null;
    const o = M().torcida(outra.id);
    const clube = o && o.clubeId;
    if(!clube) return null;
    let achado = null;
    for(const comp of ((E.temporada || {}).competicoes || [])){
      for(const r of (comp.rodadas || [])){
        for(const j of (r.jogos || [])){
          if(j.gc == null || j.gf == null) continue;
          if(j.c !== clube && j.f !== clube) continue;
          const seq = (j.s || r.semana || 0);   // jogo adiado tem semana própria
          if(achado && seq <= achado.semana) continue;
          const levou = j.c === clube ? j.gf - j.gc : j.gc - j.gf;
          achado = {semana:seq, levou,
                    placar: j.c === clube ? _t('{a} a {b}', {a:j.gc, b:j.gf}) : _t('{a} a {b}', {a:j.gf, b:j.gc})};
        }
      }
    }
    if(!achado || achado.levou < 2) return null;
    const t = M().time(clube);
    return {nome:outra.nome, id:outra.id,
            clube:(t && t.nome) || _t('o time deles'), placar:achado.placar};
  }

  /* O RANKING DO JOGO (pedido do dono, 19/09/2026 — sugestão B6 ajustada):
     a posição de verdade, do ranking nacional que a tela já mostra —
     não um número inventado pra pergunta. */
  function nossoRanking(E){
    const lista = (TO.relacoes.rankingDoPais
      ? TO.relacoes.rankingDoPais(E) : TO.relacoes.ranking(E)) || [];
    if(!lista.length) return null;
    const eu = lista.find(x => x.nossa) ||
               lista.find(x => x.id === E.torcida.id);
    if(!eu) return null;
    const primeiro = lista[0];
    return {pos:eu.pos, total:lista.length,
            liderNome:primeiro.nome, liderId:primeiro.id,
            lider: primeiro.id === E.torcida.id};
  }

  function alvoDaEntrevista(E){
    const outras = M().jogaveis().filter(o=>o.id !== E.torcida.id && !o.incompleta);
    if(!outras.length) return null;
    let pior = null, melhor = null;
    for(const o of outras){
      const r = TO.relacoes.nivel(E, o.id);
      if(!pior || r < pior.r) pior = {o, r};
      if(!melhor || r > melhor.r) melhor = {o, r};
    }
    const rival = pior && pior.r <= -15;
    const alvo = rival ? pior : (melhor && melhor.r >= 20 ? melhor : pior);
    return alvo && {id:alvo.o.id, nome:alvo.o.nome, rival: !!rival};
  }

  /* o efeito de um elogio, e a nota que o botão mostra ANTES do
     clique — as duas leem o mesmo teto, então a nota nunca promete
     o que o clique não entrega */
  const elogio = (n, moralSeMal) => ({clube:n, elogio:true, moralSeMal:moralSeMal||0});
  /* A PERGUNTA EM QUE A RUA JÁ É CONTRA (régua do dono, 19/09/2026):
     mando de campo e preço de ingresso não têm dois lados na
     arquibancada — a torcida É contra, e pronto. Ficar do lado do
     clube nessas duas rende relação e CUSTA MORAL SEMPRE, com o time
     bem ou mal. `moral` é a perda fixa; `moralSeMal` continua sendo a
     perda que só existe quando o time vem mal, e as duas não se
     somam na mesma opção — seria cobrar duas vezes pelo mesmo voto. */
  const votarComOClube = (n, moral) => ({clube:n, elogio:true, moral:moral});
  function notaElogio(c, n, moralSeMal, moralFixa){
    const real = Math.min(n, c.espaco);
    const perda = moralFixa || ((c.timeMal && moralSeMal) ? moralSeMal : 0);
    const m = perda ? ' · ' + _t('−{n} de moral', {n:Math.round(perda*5)}) : '';
    return (real > 0
      ? _t('+{n} relação com o clube · elogio só sobe até {teto}', {n:real, teto:TETO_ELOGIO})
      : _t('sem efeito: a relação já passou de {teto}, e daí pra cima só presença no estádio sobe', {teto:TETO_ELOGIO})) + m;
  }

  /* =======================================================
     O BANCO DE PERGUNTAS
     `grupo` separa o que mexe na relação com o clube do que é
     assunto de rua; `quando` tira da roda a pergunta que não
     faz sentido no mês (não há rival, não houve confusão).
     Cada opção carrega o próprio efeito em `ef` — quem aplica
     é um laço só, e pergunta nova é dado, não código.
     ======================================================= */
  const PERGUNTAS_ENTREVISTA = [
    /* ---------------- sobre o clube ---------------- */
    {id:'diretoria', grupo:'clube', monta: c => ({
      texto:_t('O que a torcida acha do trabalho da diretoria do {clube}?', {clube:c.nomeClube}),
      opcoes:[
        {id:'elogiar', rot:_t('Elogiar a gestão'), nota:notaElogio(c, 2, 0.6),
         resumo:_t('elogiou a gestão'), ef:elogio(2, 0.6)},
        {id:'cobrar', rot:_t('Cobrar mais investimento'), nota:_t('−5 relação · +1 prestígio'),
         resumo:_t('cobrou a diretoria'), ef:{clube:-5, prestigio:0.2}},
        {id:'saida', rot:_t('Pedir a saída da diretoria'), nota:_t('−20 relação · +3 prestígio'),
         resumo:_t('pediu a saída da diretoria'), ef:{clube:-20, prestigio:0.6}}
      ]})},

    {id:'temporada', grupo:'clube', monta: c => ({
      texto: c.pos
        ? _t('E da temporada? Hoje o {clube} está em {pos}º na tabela.', {clube:c.nomeClube, pos:c.pos})
        : _t('E da temporada do {clube} até aqui?', {clube:c.nomeClube}),
      opcoes:[
        {id:'elogiar', rot:_t('Elogiar a campanha'), nota:notaElogio(c, 1, 0.4),
         resumo:_t('elogiou a campanha'), ef:elogio(1, 0.4)},
        {id:'criticar', rot:_t('Criticar duramente'), nota:_t('−6 relação · +1 prestígio'),
         resumo:_t('criticou a campanha'), ef:{clube:-6, prestigio:0.2}},
        {id:'neutro', rot:_t('Ficar em cima do muro'), nota:_t('sem efeito'),
         resumo:_t('ficou em cima do muro'), ef:{}}
      ]})},

    {id:'tecnico', grupo:'clube', monta: c => ({
      texto: c.timeMal
        ? _t('Tem gente pedindo a cabeça do técnico do {clube}. A organizada embarca?', {clube:c.nomeClube})
        : _t('E o trabalho do técnico do {clube}?', {clube:c.nomeClube}),
      opcoes:[
        {id:'bancar', rot:_t('Bancar o técnico'), nota:notaElogio(c, 2, 0.4),
         resumo:_t('bancou o técnico'), ef:elogio(2, 0.4)},
        {id:'demissao', rot:_t('Pedir a demissão'), nota:_t('−4 relação · +1 prestígio'),
         resumo:_t('pediu a demissão do técnico'), ef:{clube:-4, prestigio:0.2}},
        {id:'muro', rot:_t('Quem decide é a diretoria'), nota:_t('sem efeito'),
         resumo:_t('passou a bola pra diretoria'), ef:{}}
      ]})},

    {id:'ingresso', grupo:'clube', monta: c => ({
      texto:_t('O {clube} subiu o preço do ingresso e a arquibancada inteira está reclamando. A organizada banca o clube?', {clube:c.nomeClube}),
      opcoes:[
        {id:'engolir', rot:_t('Bancar: o clube precisa arrecadar'),
         nota:notaElogio(c, 2, 0, 0.6),
         resumo:_t('bancou o aumento do ingresso contra a própria arquibancada'),
         ef:votarComOClube(2, 0.6)},
        {id:'reclamar', rot:_t('Dizer que é caro pra quem vai sempre'),
         nota:_t('−5 relação · +1 prestígio'),
         resumo:_t('reclamou do preço do ingresso'), ef:{clube:-5, prestigio:0.2}},
        {id:'muro', rot:_t('Não entrar nessa'), nota:_t('sem efeito'),
         resumo:_t('não entrou na discussão do ingresso'), ef:{}}
      ]})},

    {id:'elenco', grupo:'clube', monta: c => ({
      texto:_t('Tem jogador do {clube} que a arquibancada não quer mais. Vocês cobram nome a nome?', {clube:c.nomeClube}),
      opcoes:[
        {id:'defender', rot:_t('Defender o elenco inteiro'), nota:notaElogio(c, 1, 0.4),
         resumo:_t('defendeu o elenco'), ef:elogio(1, 0.4)},
        {id:'cobrar', rot:_t('Cobrar nome a nome'), nota:_t('−3 relação · +1 prestígio'),
         resumo:_t('cobrou o elenco nome a nome'), ef:{clube:-3, prestigio:0.2}},
        {id:'muro', rot:_t('Cobrança é dentro do vestiário'), nota:_t('sem efeito'),
         resumo:_t('disse que cobrança é dentro do vestiário'), ef:{}}
      ]})},

    {id:'mando', grupo:'clube', monta: c => ({
      texto:_t('O {clube} quer vender mando de campo e jogar longe da cidade. Não tem um na arquibancada que seja a favor. E a organizada, fecha com o clube?', {clube:c.nomeClube}),
      opcoes:[
        {id:'apoiar', rot:_t('Fechar com o clube: ele precisa do dinheiro'),
         nota:notaElogio(c, 2, 0, 0.6),
         resumo:_t('apoiou a venda do mando contra a vontade da arquibancada'),
         ef:votarComOClube(2, 0.6)},
        /* 0,4 e não 0,3 (varredura de 21/09/2026): prestígio é interno de
           0 a 20 e a tela mostra ×5, então a grade da tabela inteira é
           0,2 → +1 · 0,4 → +2 · 0,6 → +3. Este 0,3 era o único fora
           dela: a dica prometia +2 e o clique entregava +1,5. */
        {id:'condenar', rot:_t('Condenar: jogo é aqui'), nota:_t('−5 relação · +2 prestígio'),
         resumo:_t('condenou a venda do mando'), ef:{clube:-5, prestigio:0.4}},
        {id:'muro', rot:_t('A torcida vai de qualquer jeito'), nota:_t('sem efeito'),
         resumo:_t('disse que a torcida vai de qualquer jeito'), ef:{}}
      ]})},

    {id:'socio', grupo:'clube', monta: c => ({
      texto:_t('E o programa de sócio do {clube}, como está pra quem é da organizada?', {clube:c.nomeClube}),
      opcoes:[
        {id:'apoiar', rot:_t('Dizer que vale a pena'), nota:notaElogio(c, 2, 0.4),
         resumo:_t('defendeu o programa de sócio'), ef:elogio(2, 0.4)},
        {id:'criticar', rot:_t('A mensalidade não cabe no bolso'),
         nota:_t('−4 relação · +1 prestígio'),
         resumo:_t('criticou a mensalidade do sócio'), ef:{clube:-4, prestigio:0.2}},
        {id:'muro', rot:_t('Sem opinião formada'), nota:_t('sem efeito'),
         resumo:_t('não opinou sobre o sócio'), ef:{}}
      ]})},

    {id:'confusao', grupo:'clube', quando: c => c.brigaRecente, monta: c => ({
      texto:_t('Depois da confusão do último jogo a imprensa está em cima. A torcida se explica?'),
      opcoes:[
        {id:'assumir', rot:_t('Assumir e prometer paz no estádio'),
         nota:notaElogio(c, 3, 0) + ' · ' + _t('−1 prestígio'),
         resumo:_t('assumiu a confusão e prometeu paz'), ef:{clube:3, elogio:true, prestigio:-0.2}},
        {id:'provocacao', rot:_t('Foi provocação, a gente se defendeu'),
         nota:_t('−3 relação · +2 prestígio'),
         resumo:_t('disse que foi provocação'), ef:{clube:-3, prestigio:0.4}},
        {id:'silencio', rot:_t('Não comentar'), nota:_t('sem efeito'),
         resumo:_t('não comentou a confusão'), ef:{}}
      ]})},

    /* O ELENCO DA TEMPORADA NOVA (pedido do dono, 19/09/2026): duas
       perguntas irmãs, uma pra cada direção da virada. A de baixo é a
       única do banco em que ficar com o clube custa moral SEM o time
       ter jogado nada ainda — a rua quer reforço em janeiro, não em
       maio. A de cima é o contrário: quando a lista melhorou, elogiar
       a diretoria é de graça, porque a arquibancada também gostou. */
    {id:'elenco-piorou', grupo:'clube',
     quando: c => c.virada && c.virada.delta < 0, monta: c => ({
      texto:_t('Saiu a lista pra temporada e a impressão é que o elenco do {clube} piorou — {de} pra {para} de força. A torcida cobra reforço?',
               {clube:c.nomeClube, de:c.virada.de, para:c.virada.para}),
      opcoes:[
        {id:'cobrar', rot:_t('Cobrar reforço na porta da diretoria'),
         nota:_t('−4 relação · +1 prestígio'),
         resumo:_t('cobrou reforço pra temporada'), ef:{clube:-4, prestigio:0.2}},
        {id:'bancar', rot:_t('Dizer que o que veio dá conta'),
         nota:notaElogio(c, 2, 0, 0.4),
         resumo:_t('bancou o elenco que a diretoria montou'),
         ef:votarComOClube(2, 0.4)},
        {id:'esperar', rot:_t('Esperar a bola rolar'), nota:_t('sem efeito'),
         resumo:_t('preferiu esperar a bola rolar'), ef:{}}
      ]})},

    {id:'elenco-melhorou', grupo:'clube',
     quando: c => c.virada && c.virada.delta > 0, monta: c => ({
      texto:_t('O {clube} se reforçou pra temporada — no papel o elenco está melhor, {de} pra {para} de força. A torcida dá o crédito à diretoria?',
               {clube:c.nomeClube, de:c.virada.de, para:c.virada.para}),
      opcoes:[
        {id:'creditar', rot:_t('Dar o crédito à diretoria'),
         nota:notaElogio(c, 2, 0),
         resumo:_t('deu o crédito da montagem à diretoria'), ef:elogio(2, 0)},
        {id:'conter', rot:_t('Conter a euforia: no papel ganha todo mundo'),
         nota:_t('sem efeito'),
         resumo:_t('conteve a euforia com a montagem'), ef:{}},
        {id:'cobrar', rot:_t('Dizer que agora é título ou nada'),
         nota:_t('−2 relação · +1 prestígio'),
         resumo:_t('disse que agora é título ou nada'), ef:{clube:-2, prestigio:0.2}}
      ]})},

    /* ---------------- sobre a rua ---------------- */
    {id:'coirma', grupo:'rua', quando: c => !!c.coirma, monta: c => ({
      alvo:c.coirma.id,
      texto:_t('A {nome} anda dizendo por aí que quem representa a massa do {clube} são eles. Vocês respondem?', {nome:c.coirma.nome, clube:c.nomeClube}),
      opcoes:[
        {id:'peitar', rot:_t('Peitar: quem representa a massa somos nós'),
         nota:_t('+2 prestígio · piora a relação com a {nome}', {nome:c.coirma.nome}),
         resumo:_t('peitou a {nome} pela massa do clube', {nome:c.coirma.nome}),
         ef:{outra:-1, prestigio:0.4}},
        {id:'caber', rot:_t('Dizer que cabe todo mundo na arquibancada'),
         nota:_t('melhora a relação com a {nome}', {nome:c.coirma.nome}),
         resumo:_t('disse que cabe todo mundo ao lado da {nome}', {nome:c.coirma.nome}),
         ef:{outra:1}},
        {id:'ignorar', rot:_t('Não dar palco'), nota:_t('sem efeito'),
         resumo:_t('não deu palco à briga por quem representa a massa'), ef:{}}
      ]})},

    {id:'rival', grupo:'rua', quando: c => !!c.outra, monta: c => ({
      alvo:c.outra.id,
      texto:_t('E como está a relação de vocês com a {nome}?', {nome:c.outra.nome}),
      opcoes:[
        {id:'paz', rot:_t('Dizer que está em paz com a {nome}', {nome:c.outra.nome}),
         nota:_t('melhora um pouco a relação com ela'),
         resumo:_t('disse que está em paz com a {nome}', {nome:c.outra.nome}), ef:{outra:1}},
        {id:'guerra', rot:_t('Dizer que é rixa de verdade'),
         nota:_t('piora um pouco a relação com ela · +1 prestígio'),
         resumo:_t('disse que a rixa com a {nome} é de verdade', {nome:c.outra.nome}),
         ef:{outra:-1, prestigio:0.2}}
      ]})},

    /* B1: o clube deles tomou. Peitar rende MORAL — a rua adora ver a
       diretoria provocando — e custa relação com eles. A saída amena
       não faz nada, que é a régua do dono pra toda provocação. */
    {id:'tombo', grupo:'rua', quando: c => !!c.tombo, monta: c => ({
      alvo:c.tombo.id,
      texto:_t('O {clube} tomou de {placar} no fim de semana. Recado pra {nome}?', {clube:c.tombo.clube, placar:c.tombo.placar, nome:c.tombo.nome}),
      opcoes:[
        {id:'esfregar', rot:_t('Esfregar na cara deles, e sem dó'),
         nota:_t('+3 de moral · piora muito a relação com a {nome}', {nome:c.tombo.nome}),
         resumo:_t('esfregou o tombo na cara da {nome}', {nome:c.tombo.nome}),
         ef:{outra:-2, moralGanho:0.6}},
        {id:'humor', rot:_t('Provocar na base do deboche'),
         nota:_t('+2 de moral · piora a relação com a {nome}', {nome:c.tombo.nome}),
         resumo:_t('debochou do tombo da {nome}', {nome:c.tombo.nome}),
         ef:{outra:-1, moralGanho:0.4}},
        {id:'nada', rot:_t('Futebol é assim, não comentar'), nota:_t('sem efeito'),
         resumo:_t('não comentou o tombo deles'), ef:{}}
      ]})},

    /* B6: a posição no ranking do jogo, lida do ranking de verdade */
    {id:'ranking', grupo:'rua', quando: c => !!c.ranking, monta: c => ({
      alvo: c.ranking.lider ? null : c.ranking.liderId,
      texto: c.ranking.lider
        ? _t('Vocês estão em 1º no ranking das organizadas do país. Dá pra dizer que são a maior do Brasil?')
        : _t('Saiu o ranking das organizadas: vocês em {pos}º de {total}, com a {nome} na frente. Satisfeitos?',
             {pos:c.ranking.pos, total:c.ranking.total, nome:c.ranking.liderNome}),
      opcoes:[
        {id:'cravar', rot: c.ranking.lider
           ? _t('Cravar: somos a maior do Brasil')
           : _t('Cravar que o ranking está errado, os maiores somos nós'),
         nota:_t('+3 de moral · piora a relação com quem está na frente'),
         resumo:_t('cravou que a maior do país é a gente'),
         ef:{outra:-1, moralGanho:0.6}},
        {id:'raca', rot:_t('Dizer que número não mede raça'), nota:_t('sem efeito'),
         resumo:_t('disse que número não mede raça'), ef:{}},
        {id:'reconhecer', rot: c.ranking.lider
           ? _t('Dizer que posição a gente devolve em campo')
           : _t('Reconhecer a {nome} na frente', {nome:c.ranking.liderNome}),
         nota: c.ranking.lider ? _t('sem efeito')
             : _t('melhora a relação com a {nome}', {nome:c.ranking.liderNome}),
         resumo:_t('reconheceu quem está na frente'),
         ef: c.ranking.lider ? {} : {outra:1}}
      ]})},

    /* O BAR QUEBRADO VIROU PAUTA DE JORNAL (pedido do dono,
       19/09/2026): era um cartão por ocorrência, e o mundo quebra bar
       o tempo todo — virava "sem parar". Aqui ele concorre com as
       outras perguntas da rua e sai no máximo uma vez por mês. O
       texto muda conforme o bar seja nosso ou dos outros. */
    {id:'bar-quebrado', grupo:'rua', quando: c => !!c.barQuebrado,
     monta: c => {
      const b = c.barQuebrado;
      const nomeDe = id => (M().torcida(id) || {}).nome || _t('eles');
      const atk = b.atacante ? nomeDe(b.atacante) : null;
      if(b.dono === c.E.torcida.id) return {
        alvo:b.atacante || null,
        texto: atk
          ? _t('Quebraram o bar de vocês — obra da {nome}. O jornal quer a versão da organizada.', {nome:atk})
          : _t('Quebraram o bar de vocês. O jornal quer a versão da organizada.'),
        opcoes:[
          {id:'resposta', rot:_t('Avisar que vai ter resposta, e logo'),
           nota: atk ? _t('+3 de moral · piora muito a relação com a {nome}', {nome:atk}) : _t('+3 de moral'),
           resumo:_t('prometeu resposta pelo bar quebrado'),
           ef:atk ? {outra:-2, moralGanho:0.6} : {moralGanho:0.6}},
          {id:'levantar', rot:_t('Dizer que o bar já está de pé de novo'),
           nota:_t('sem efeito'), resumo:_t('disse que o bar já está de pé'), ef:{}},
          {id:'calar', rot:_t('Não falar de bar com jornalista'),
           nota:_t('sem efeito'), resumo:_t('não falou do bar quebrado'), ef:{}}
        ]};
      const dono = nomeDe(b.dono);
      /* QUANDO O BONDE FOI NOSSO o jornalista não pergunta o que a
         gente "acha" — ele cobra confirmação. Perguntar a opinião da
         torcida sobre a própria descida saía falso. */
      if(b.atacante === c.E.torcida.id) return {
        alvo:b.dono,
        texto:_t('Quebraram o bar da {nome} e a cidade toda aponta pra cá. O jornal quer confirmação.', {nome:dono}),
        opcoes:[
          {id:'assumir', rot:_t('Assumir: fomos nós, e com orgulho'),
           nota:_t('+3 de moral · piora muito a relação com a {nome}', {nome:dono}),
           resumo:_t('assumiu a descida no bar da {nome}', {nome:dono}),
           ef:{outra:-2, moralGanho:0.6}},
          {id:'negar', rot:_t('Negar que tenha sido a gente'), nota:_t('sem efeito'),
           resumo:_t('negou a descida no bar'), ef:{}},
          {id:'calar', rot:_t('Não falar de bar com jornalista'), nota:_t('sem efeito'),
           resumo:_t('não falou do bar com a imprensa'), ef:{}}
        ]};
      const inimiga = TO.relacoes.nivel(c.E, b.dono) <= -LIMIAR_INTERESSE;
      return {
        alvo:b.dono,
        texto: atk
          ? _t('Quebraram o bar da {nome}, obra da {atk}. O que a organizada acha disso?', {nome:dono, atk})
          : _t('Quebraram o bar da {nome}. O que a organizada acha disso?', {nome:dono}),
        opcoes:[
          {id:'onda', rot: inimiga
             ? _t('Tirar onda: bem feito, e que venha mais')
             : _t('Dizer que a {nome} não soube defender o que era dela', {nome:dono}),
           nota:_t('+2 de moral · piora muito a relação com a {nome}', {nome:dono}),
           resumo:_t('tirou onda do bar quebrado da {nome}', {nome:dono}),
           ef:{outra:-2, moralGanho:0.4}},
          {id:'respeito', rot:_t('Dizer que bar de torcida não se mexe'),
           nota:_t('melhora a relação com a {nome}', {nome:dono}),
           resumo:_t('disse que bar de torcida não se mexe'), ef:{outra:1}},
          {id:'calar', rot:_t('Não comentar bar dos outros'), nota:_t('sem efeito'),
           resumo:_t('não comentou o bar dos outros'), ef:{}}
        ]};
     }},

    {id:'boato', grupo:'rua', monta: () => ({
      texto:_t('Rolou um boato de que vocês pediram a um aliado pra se afastar ou se aproximar de outra torcida. É verdade?'),
      opcoes:[
        {id:'confirmar', rot:_t('Confirmar'), nota:_t('+1 prestígio · transparência'),
         resumo:_t('confirmou o boato'), ef:{prestigio:0.2}},
        {id:'negar', rot:_t('Negar, é balela'), nota:_t('sem efeito'),
         resumo:_t('negou o boato'), ef:{}}
      ]})},

    {id:'fama', grupo:'rua', monta: () => ({
      texto:_t('O jornal quer falar da fama de violenta que a organizada carrega. Como a gente responde?'),
      opcoes:[
        {id:'negar', rot:_t('Negar: a gente é festa'), nota:_t('sem efeito'),
         resumo:_t('negou a fama de violenta'), ef:{}},
        {id:'defesa', rot:_t('A gente só se defende'), nota:_t('+1 prestígio'),
         resumo:_t('disse que a torcida só se defende'), ef:{prestigio:0.2}},
        {id:'assumir', rot:_t('Assumir: somos o que somos'),
         nota:_t('+2 prestígio · −3 relação com o clube'),
         resumo:_t('assumiu a fama de violenta'), ef:{prestigio:0.4, clube:-3}}
      ]})},

    {id:'faixa', grupo:'rua', monta: c => ({
      texto:_t('Vão levar faixa de cobrança pro próximo jogo do {clube}?', {clube:c.nomeClube}),
      opcoes:[
        {id:'sim', rot:_t('Vamos, e bem grande'), nota:_t('+2 prestígio · −3 relação com o clube'),
         resumo:_t('prometeu faixa de cobrança'), ef:{prestigio:0.4, clube:-3}},
        {id:'nao', rot:_t('Não, o momento é de apoiar'), nota:notaElogio(c, 1, 0.6),
         resumo:_t('descartou a faixa de cobrança'), ef:elogio(1, 0.6)},
        {id:'talvez', rot:_t('Depende do que acontecer em campo'), nota:_t('sem efeito'),
         resumo:_t('deixou a faixa em aberto'), ef:{}}
      ]})},

    {id:'arquibancada', grupo:'rua', monta: c => ({
      texto:_t('O que a arquibancada prepara pro próximo jogo do {clube}?', {clube:c.nomeClube}),
      opcoes:[
        {id:'mosaico', rot:_t('Prometer mosaico e festa'), nota:notaElogio(c, 1, 0),
         resumo:_t('prometeu festa na arquibancada'), ef:elogio(1, 0)},
        {id:'surpresa', rot:_t('Dizer que é surpresa'), nota:_t('+1 prestígio'),
         resumo:_t('disse que é surpresa'), ef:{prestigio:0.2}},
        {id:'nada', rot:_t('Sem resultado não tem festa'), nota:_t('−2 relação · +1 prestígio'),
         resumo:_t('disse que sem resultado não tem festa'), ef:{clube:-2, prestigio:0.2}}
      ]})}
  ];

  /* UMA de cada grupo — duas perguntas por entrevista (pedido do dono,
     22/09/2026; eram duas de cada, quatro no total) —, sem repetir o
     mês passado quando o banco permite. A ordem sai de um hash da
     chave da entrevista: o mesmo mês sorteia sempre igual (repintar o
     feed não troca a pergunta), e meses diferentes sorteiam diferente. */
  function escolherPerguntas(c, sa){
    const anteriores = c.E.entrevistaUltimas || [];
    const doGrupo = (grupo, n)=>{
      const todas = PERGUNTAS_ENTREVISTA
        .filter(q => q.grupo === grupo && (!q.quando || q.quando(c)));
      const frescas = todas.filter(q => !anteriores.includes(q.id));
      const base = frescas.length >= n ? frescas : todas;
      return base
        .map(q => ({q, k: TO.mapa.hash(
          `entrevista|${c.E.torcida.id}|${c.E.data.ano}|${sa}|${q.id}`)}))
        .sort((a,b) => a.k - b.k)
        .slice(0, n).map(x => x.q);
    };
    return doGrupo('clube', 1).concat(doGrupo('rua', 1));
  }

  function entrevistaDeHoje(E, sa){
    const time = M().time(E.torcida.clubeId);
    const nomeClube = time ? time.nome : _t('clube');
    const comp = ((E.temporada || {}).competicoes || [])
      .find(c => !c.copa && (c.clubes||[]).includes(E.torcida.clubeId));
    const pos = comp ? TO.competicoes.posicaoNaTabela(E, comp.id, E.torcida.clubeId) : 0;
    /* O TIME INDO MAL (pedido do dono, 19/09/2026): ou vem de sequência
       ruim, ou está no quarto de baixo da tabela. É o que faz a
       arquibancada querer sangue — e o que torna elogio público um
       tapa na cara de quem queria protesto. */
    const totalClubes = comp ? (comp.clubes || []).length : 0;
    const timeMal = TO.relacaoClube.sequenciaRuim(E) ||
      !!(pos && totalClubes && pos > totalClubes * 0.75);
    /* confusão recente: o próprio livro da relação com o clube já
       registra toda briga de dia de jogo. O `t` é o que vale; o
       /^Briga/ fica só pra save gravado antes de 21/09/2026, que não
       tem o campo. */
    const brigaRecente = (E.relacaoClubeHistorico || []).slice(0, 6)
      .some(h => h.t ? h.t === 'briga' : /^Briga/.test(h.motivo || ''));
    const jornal = JORNAIS_CLUBE[H_(`clube-jornal|${E.torcida.id}`, JORNAIS_CLUBE.length)];
    const ctx = {E, nomeClube, pos, totalClubes, timeMal, brigaRecente,
      outra: alvoDaEntrevista(E),
      coirma: coirmaDaEntrevista(E),
      ranking: nossoRanking(E),
      barQuebrado: barQuebradoRecente(E),
      virada: viradaDoElenco(E),
      espaco: Math.max(0, TETO_ELOGIO - TO.relacaoClube.nivel(E))};
    ctx.tombo = tomboDoRival(E, ctx.outra);
    const perguntas = escolherPerguntas(ctx, sa)
      .map(q => Object.assign({id:q.id, resposta:null}, q.monta(ctx)));
    if(!perguntas.length) return;
    const quantas = ['', _t('Uma pergunta rápida'), _t('Duas perguntas rápidas'),
      _t('Três perguntas rápidas'), _t('Quatro perguntas rápidas')][perguntas.length]
      || _t('{n} perguntas rápidas', {n:perguntas.length});
    const m = propor(E, {
      kind:'entrevista', peso:'decisao', voz:'jornal',
      chave:`entrevista-clube|${E.data.ano}|${sa}`,
      texto:_t('O {jornal} ligou atrás de uma entrevista sobre a torcida e o {clube}. {quantas} — o que a gente responde?',
               {jornal, clube:nomeClube, quantas}) +
            (timeMal ? ' ' + _t('O time vem mal, e a rua quer cobrança: passar a mão na cabeça da diretoria agora custa moral.') : ''),
      dados:{jornal, perguntas, timeMal, moralPerdida:0, tetoBateu:false}
    });
    /* só marca como "saiu este mês" o que de fato virou mensagem — a
       proposta recusada por repetição não pode queimar as perguntas */
    if(m) E.entrevistaUltimas = perguntas.map(p => p.id);
  }
  /* uma escolha estável por chave, sem sortear de novo a cada leitura */
  function H_(chave, n){ return TO.mapa.hash(chave) % n; }

  /* a resposta de cada pergunta da entrevista, uma de cada vez — a
     mensagem só fecha quando todas tiverem resposta (mesma régua
     de `responderAniversario`). O efeito vem da própria opção: é um
     laço só, e pergunta nova não pede código novo aqui. */
  function responderEntrevista(E, idMsg, idPergunta, idOpcao){
    caixas(E);
    const m = E.feed.find(x=>x.id === idMsg);
    if(!m || m.kind !== 'entrevista' || m.respondido) return {ok:false};
    const perguntas = (m.dados||{}).perguntas || [];
    const p = perguntas.find(x=>x.id === idPergunta);
    if(!p || p.resposta) return {ok:false};
    const opc = (p.opcoes||[]).find(x=>x.id === idOpcao);
    if(!opc) return {ok:false};
    p.resposta = idOpcao;
    const RC = TO.relacaoClube, ef = opc.ef || {};
    const rot = opc.resumo || opc.rot;
    const timeMal = !!(m.dados||{}).timeMal;
    if(ef.clube){
      let n = ef.clube;
      /* O TETO DO ELOGIO: palavra bonita leva a relação até 70 e para
         ali. A faixa de cima, a dos benefícios grandes, se ganha no
         estádio. A nota do botão foi escrita com esta mesma conta. */
      if(n > 0 && ef.elogio) n = Math.min(n, Math.max(0, TETO_ELOGIO - RC.nivel(E)));
      if(n) RC.mexer(E, n, _t('Entrevista: {resp}', {resp:rot}));
      else m.dados.tetoBateu = true;
    }
    if(ef.prestigio)
      TO.estado.mexerIndicador(E, 'prestigio', ef.prestigio, _t('Entrevista: {resp}', {resp:rot}));
    /* PEITAR SOBE A MORAL (régua do dono, 19/09/2026): a rua gosta de
       ver a diretoria provocando. É o outro lado da mesma moeda de
       `moral`, que desce quando a gente passa a mão na cabeça do clube. */
    if(ef.moralGanho)
      TO.estado.mexerIndicador(E, 'moral', ef.moralGanho, _t('Entrevista: {resp}', {resp:rot}));
    /* PASSAR A MÃO NA CABEÇA DO CLUBE CUSTA MORAL
       (pedido do dono, 19/09/2026): os membros querem cobrança, e ver
       o presidente da torcida defendendo o clube no jornal é ficar do
       lado errado do balcão. `moralSeMal` só pesa quando o time vem
       mal; `moral` pesa sempre, e é das perguntas em que a rua já é
       contra de saída — mando de campo e preço de ingresso. */
    const perdaMoral = ef.moral || ((ef.moralSeMal && timeMal) ? ef.moralSeMal : 0);
    if(perdaMoral){
      TO.estado.mexerIndicador(E, 'moral', -perdaMoral,
        ef.moral ? _t('Entrevista: {resp}', {resp:rot})
                 : _t('Entrevista: {resp} com o time indo mal', {resp:rot}));
      m.dados.moralPerdida = (m.dados.moralPerdida || 0) + perdaMoral * 5;
    }
    if(ef.outra && p.alvo){
      E.relacoes = E.relacoes || {};
      const v = TO.relacoes.nivel(E, p.alvo);
      E.relacoes[p.alvo] = U.limitar(
        v + ef.outra * TO.relacoes.REL.aproximar, -100, 100);
    }
    if(perguntas.every(x=>x.resposta)){
      m.respondido = {botao:'entrevista', rot:_t('Entrevista dada')};
      const perdida = Math.round((m.dados.moralPerdida || 0) * 10) / 10;
      const frases = perguntas.map(x=>{
        const o = (x.opcoes||[]).find(y=>y.id === x.resposta);
        return (o && o.resumo) || x.resposta;
      });
      m.consequencia = frases.join('; ') + '.' +
        (m.dados.tetoBateu
          ? ' ' + _t('O elogio não mexeu na relação com o clube: acima de {teto} só presença no estádio sobe.', {teto:TETO_ELOGIO}) : '') +
        (perdida ? ' ' + _t('A rua não gostou de ver o clube defendido: −{n} de moral.', {n:perdida}) : '');
    }
    return {ok:true, fechou: perguntas.every(x=>x.resposta)};
  }


  /* =======================================================
     O NOTICIÁRIO DE PATRIMÔNIO DA CIDADE
     (pedido do dono, 19/09/2026)

     As IAs SEMPRE compraram bar, loja e subsede — está em
     `ROTULO_COMPRA`, com extrato e tudo — e SEMPRE tiveram o
     bar quebrado quando alguém descia nelas. Nada disso
     aparecia em lugar nenhum: o mundo se mexia em silêncio.
     Agora cada obra e cada bar quebrado que interessa à gente
     vira cartão no feed, com duas saídas, na régua do dono:

       AGRESSIVA — provocar, marcar território, exercer a
       liderança na cidade. Piora a relação com eles e SOBE a
       moral: a rua gosta de ver a diretoria peitando.
       AMENA — deixar quieto. Não faz nada, e não custa nada.

     Quem grava é quem faz a obra (`registrarObra`, chamado de
     relacoes.js, patrimonio.js e acoes.js); quem publica é o
     `eventosDoDia`, um por dia, do mais novo pro mais velho.
     A fila é curta de propósito: obra velha não é notícia.
     ======================================================= */
  const OBRAS_NA_FILA = 12;
  /* O BAR QUEBRADO SAIU DO CARTÃO DIÁRIO (pedido do dono, 19/09/2026):
     o mundo quebra bar o tempo todo, e um cartão por vez virava
     "sem parar". Vira pauta do jornalista — uma das perguntas da
     entrevista do mês —, que é onde comentário de rua cabe sem
     interromper o dia. A fila é curta: bar quebrado há dois meses
     não é mais assunto de ninguém.

     A JANELA SEGUIU A ENTREVISTA (21/09/2026). Eram 8 semanas, com a
     entrevista saindo todo mês — sobrava folga. Agora ela sai de dois
     em dois meses, que são ~8,7 semanas: um bar quebrado logo depois
     de uma entrevista vencia ANTES da próxima e nunca virava pergunta.
     12 semanas cobrem o novo intervalo com margem, e continuam
     jogando fora o que é velho demais pra alguém comentar. */
  const BARES_NA_FILA = 6;
  const BAR_FRESCO = 12;         // semanas em que ainda é pergunta
  /* o que interessa: o que acontece na NOSSA cidade, e o que
     acontece com quem a gente ama ou odeia, esteja onde estiver */
  const LIMIAR_INTERESSE = 25;

  /* o que o jornal escreve de cada obra. Quem não está aqui não vira
     notícia: ônibus, bomba e advogado não são porta que abre na rua. */
  /* a frase inteira é a chave de tradução (docs/I18N.md): o sujeito
     entra como {nome}, com o artigo dentro; cada item é função pra
     a ferramenta de tradução enxergar a chave no `_t` */
  const VERBO_OBRA = {
    bar: nome => _t('A {nome} abriu um bar novo na cidade', {nome}),
    loja: nome => _t('A {nome} abriu uma loja nova na cidade', {nome}),
    subsede: nome => _t('A {nome} inaugurou uma subsede nova na cidade', {nome}),
    sede: nome => _t('A {nome} ampliou a sede', {nome}),
    'ampliar:bar': nome => _t('A {nome} ampliou o bar', {nome}),
    'ampliar:loja': nome => _t('A {nome} ampliou a loja', {nome}),
    'ampliar:subsede': nome => _t('A {nome} ampliou a subsede', {nome}),
    fabrica: nome => _t('A {nome} montou uma fábrica de material próprio', {nome}),
    /* a cidade vem logo atrás, então "fora da praça" sobrava:
       "abriu uma subsede fora da praça no Rio de Janeiro" */
    filial: nome => _t('A {nome} abriu uma subsede', {nome}),
    /* o presente de aliada (dono, 11/10/2026): a frase completa, com
       quem deu, é montada no cartão */
    'presente-sede': nome => _t('A {nome} ganhou uma sede nova de presente', {nome})
  };
  /* A VOZ É UMA SÓ, E É A TERCEIRA PESSOA (correção do dono,
     21/09/2026). Havia aqui uma tabela de verbos em primeira pessoa
     — "abrimos um bar novo na praça" — pra obra nossa. O dono cortou:
     o jornal fala de todo mundo pelo nome, inclusive da gente. Uma
     tabela de verbos, e o `VERBO_OBRA` acima serve a nós também. */
  /* O BAIRRO SÓ ONDE ELE QUER DIZER ALGO. Fábrica e sede não abrem
     porta nova na rua, e a filial é em OUTRA cidade — "subsede fora
     da praça em Salvador, no bairro Meireles" dizia dois lugares
     diferentes pro mesmo endereço. */
  const COM_BAIRRO = {bar:1, loja:1, subsede:1,
                      'ampliar:bar':1, 'ampliar:loja':1, 'ampliar:subsede':1};

  /* o mundo avisa daqui: `tipo` é 'obra' ou 'bar-quebrado'. Guarda só
     o que vale notícia pra nós — sem isso a fila encheria de obra de
     torcida que a gente nunca ouviu falar, em cidade que nunca
     visitou. */
  function registrarObra(E, ev){
    if(!E || !ev || !ev.tipo) return null;
    const reg = Object.assign({ano:E.data.ano, semana:E.data.semana}, ev);
    /* OBRA SÓ DA PRAÇA, JÁ NA PORTA DE ENTRADA (19/09/2026): obra de
       torcida de fora não vira linha nenhuma, e deixá-la entrar só
       gastava vaga na fila — 12 lugares — e podia empurrar pra fora
       uma obra daqui antes de ela ser publicada. O bar quebrado
       continua entrando de qualquer lugar: quem lê aquilo é a
       entrevista, e lá a aliada de outro estado ainda interessa. */
    if(ev.tipo === 'obra' && ev.torcida !== E.torcida.id &&
       !naPraca(E, ev.torcida)) return null;
    /* duas filas, dois consumidores: obra vira cartão do dia, bar
       quebrado espera o jornalista ligar */
    if(ev.tipo === 'bar-quebrado'){
      E.baresQuebrados = E.baresQuebrados || [];
      E.baresQuebrados.unshift(reg);
      if(E.baresQuebrados.length > BARES_NA_FILA) E.baresQuebrados.pop();
      return ev;
    }
    E.obrasDaCidade = E.obrasDaCidade || [];
    E.obrasDaCidade.unshift(reg);
    if(E.obrasDaCidade.length > OBRAS_NA_FILA) E.obrasDaCidade.pop();
    return ev;
  }

  /* o bar quebrado mais recente que ainda é notícia, pra entrevista */
  function barQuebradoRecente(E){
    for(const b of (E.baresQuebrados || [])){
      const semanas = (E.data.ano - b.ano) * SEMANAS_DO_ANO +
                      (E.data.semana - b.semana);
      if(semanas >= 0 && semanas <= BAR_FRESCO) return b;
    }
    return null;
  }

  /* o filtro mora aqui e não em quem chama: quem faz a obra não tem
     de saber o que é notícia pra nós */
  /* A PRAÇA É `mapa`, NÃO `cidade` (correção do dono, 19/09/2026): a
     praça do jogador é o mapa em que ele joga, e é assim que o resto
     do jogo mede vizinhança (`torcidasEm`, main.js:908). Comparar o
     campo `cidade` deixava passar torcida de fora, e a notícia saía
     dizendo "aqui na cidade" de obra que aconteceu longe. */
  const naPraca = (E, idTorcida) => {
    const o = M().torcida(idTorcida), nossa = M().torcida(E.torcida.id);
    return !!(o && nossa && o.mapa === nossa.mapa);
  };
  function obraInteressa(E, idTorcida){
    if(!idTorcida || idTorcida === E.torcida.id) return true;
    const o = M().torcida(idTorcida);
    if(!o || o.incompleta) return false;
    if(naPraca(E, idTorcida)) return true;
    return Math.abs(TO.relacoes.nivel(E, idTorcida)) >= LIMIAR_INTERESSE;
  }

  /* A LINHA DO JORNAL SOBRE UMA OBRA DA FILA (régua do dono,
     19/09/2026: "obra nossa, aliada ou qualquer outra torcida da praça
     sai só notícia").

     Não sobrou decisão nenhuma aqui, e é o certo: obra é fato
     consumado. A nossa já foi paga e construída na tela de
     patrimônio; a dos outros a gente nem opinou. Perguntar depois
     "inaugura como?" era inventar uma escolha em cima de coisa já
     feita. O Futebol e Porrada noticia, e ponto — inclusive a nossa,
     que é o jornal da praça falando da praça. */
  /* QUEM TEM O QUÊ NA PRAÇA. A conta é daqui e não do jornal: o
     jornal escreve, não sabe onde o jogo guarda patrimônio — e são
     dois lugares diferentes, `E.patrimonio` pro jogador e
     `E.mundoTorcidas` pras outras, com `subsedes` número de um lado
     e lista do outro. */
  function pontosDe(E, id){
    const n = x => Array.isArray(x) ? x.length : (x ? Math.round(x) : 0);
    let p;
    if(id === E.torcida.id){
      p = TO.financeiro.patrimonio(E);
    }else{
      p = (E.mundoTorcidas || {})[id];
      if(!p) return {bares:0, lojas:0, subsedes:0, total:0};
    }
    const bares = n(p.bares), lojas = n(p.lojas), subsedes = n(p.subsedes);
    /* a sede conta como ponto: é a porta principal */
    return {bares, lojas, subsedes, total: 1 + bares + lojas + subsedes};
  }

  /* quem tem mais pontos na praça, tirando a gente */
  function maiorDaPraca(E){
    const nossa = M().torcida(E.torcida.id);
    if(!nossa) return null;
    let melhor = null;
    for(const o of M().torcidasEm(nossa.mapa)){
      if(o.id === E.torcida.id || o.incompleta) continue;
      const p = pontosDe(E, o.id);
      if(!melhor || p.total > melhor.pontos.total)
        melhor = {id:o.id, nome:o.nome, pontos:p};
    }
    return melhor;
  }

  function cartaoDaObra(E, ev){
    const nome = (M().torcida(ev.torcida) || {}).nome || _t('eles');
    const v = VERBO_OBRA[ev.item];
    if(!v) return null;               // item sem notícia (ônibus, bomba…)
    /* a cidade só aparece quando é a da obra: subsede de fora */
    const cidadeNome = ev.cidade && TO.financeiro.nomeCidade
      ? TO.financeiro.nomeCidade(ev.cidade) : '';
    /* "em Rio de Janeiro" era o que saía: cidade tem gênero como o
       resto, e a metade desta lista é região ("no Interior de SP") */
    const cidadeEm = cidadeNome ? TO.genero.em('cidade', cidadeNome) : '';
    const nossa = ev.torcida === E.torcida.id;
    const deNome = ev.de ? ((M().torcida(ev.de) || {}).nome || '') : '';
    const frase = (ev.item === 'filial' && cidadeEm)
      ? _t('A {nome} abriu uma subsede {onde}', {nome, onde:cidadeEm})
      : (ev.item === 'presente-sede' && deNome)
        ? _t('A {de} deu de presente uma sede nova pra aliada {nome}', {de:deNome, nome})
        : v(nome);
    const texto = frase + '.';
    return {
      chave:`obra|noticia|${ev.ano}|${ev.semana}|${ev.torcida}|${ev.item}`,
      texto,
      /* O JORNAL PRECISA DOS FATOS, NÃO DA FRASE (dono, 21/09/2026):
         a obra saía como uma linha de texto no feed e agora tem
         página no Futebol e Porrada, com o quadro da praça do lado.
         `texto` fica: é o que o ticker lê e o que aparece em save
         antigo, que não tem `dados`. */
      dados:{
        torcida:ev.torcida, nome, nossa,
        nomeNossa:(M().torcida(E.torcida.id) || {}).nome || _t('nós'),
        item:ev.item, cidade:ev.cidade || null, cidadeNome, cidadeEm, deNome,
        bairro: COM_BAIRRO[ev.item] ? (ev.bairro || null) : null,
        naPraca: nossa || naPraca(E, ev.torcida),
        /* obra nossa compara com quem tem mais rua na praça hoje —
           é a régua que interessa a quem lê: a gente passou quem? */
        rival: nossa ? maiorDaPraca(E) : null,
        frase,
        eles: pontosDe(E, ev.torcida),
        nos:  pontosDe(E, E.torcida.id)
      }
    };
  }

  function obraDeHoje(E){
    const fila = E.obrasDaCidade || [];
    /* drena até achar uma que renda cartão: obra de torcida de fora
       entra na fila (o bar quebrado dela ainda interessa) mas não
       vira notícia daqui, e não pode travar a fila atrás dela */
    while(fila.length){
      const ev = fila.shift();
      const c = cartaoDaObra(E, ev);
      if(!c) continue;
      propor(E, {kind:'obra', peso:'info', voz:'porrada',
                 chave:c.chave, texto:c.texto, dados:c.dados});
      return;
    }
  }

  /* PEITAR SOBE A MORAL E DERRUBA A RELAÇÃO (régua do dono,
     19/09/2026). A opção amena não faz nada de propósito: é o preço
     de não fazer nada, que é zero — quem quiser moral, paga com
     relação. */
  function responderObra(E, m, idBotao){
    const d = m.dados || {};
    const ef = idBotao === 'bravo' ? d.bravo : d.ameno;
    if(!ef){ m.consequencia = _t('Deixamos passar.'); return; }
    if(idBotao !== 'bravo'){
      m.consequencia = _t('Deixamos quieto. Nada mudou.');
      return;
    }
    const partes = [];
    if(ef.moral){
      TO.estado.mexerIndicador(E, 'moral', ef.moral, _t('Peitou a cidade'));
      partes.push(_t('+{n} de moral', {n:Math.round(ef.moral*5)}));
    }
    if(ef.clube && TO.relacaoClube){
      const r = TO.relacaoClube.mexer(E, ef.clube, _t('Inauguração com a cidade toda'));
      if(r) partes.push(_t('+{n} de relação com o clube', {n:r}));
    }
    const mexer = (id, quanto)=>{
      if(!id || !quanto) return;
      E.relacoes = E.relacoes || {};
      E.relacoes[id] = U.limitar(
        TO.relacoes.nivel(E, id) + quanto, -100, 100);
    };
    if(ef.relacao && d.alvo){
      mexer(d.alvo, ef.relacao);
      const nm = (M().torcida(d.alvo) || {}).nome || _t('eles');
      partes.push(_t('{n} com a {nome}', {n:`${ef.relacao > 0 ? '+' : ''}${ef.relacao}`, nome:nm}));
    }
    if(ef.tambem && ef.relacaoTambem){
      mexer(ef.tambem, ef.relacaoTambem);
      const nm = (M().torcida(ef.tambem) || {}).nome || _t('eles');
      partes.push(_t('{n} com a {nome}', {n:ef.relacaoTambem, nome:nm}));
    }
    /* "OS RIVAIS" SÃO OS DA NOSSA CIDADE (correção, 19/09/2026): a
       primeira versão pegava todo rival do país e uma inauguração de
       subsede piorava a relação com 59 torcidas de uma vez. Desfile
       na rua é recado pra quem mora na rua — o resto do Brasil nem
       fica sabendo. */
    if(ef.rivais){
      let n = 0;
      for(const o of M().jogaveis()){
        if(o.id === E.torcida.id || o.incompleta) continue;
        if(!naPraca(E, o.id)) continue;
        if(TO.relacoes.nivel(E, o.id) > -LIMIAR_INTERESSE) continue;
        mexer(o.id, ef.rivais); n++;
      }
      if(n) partes.push(_tn(n, '{d} com {n} rival', '{d} com {n} rivais', {d:ef.rivais}));
    }
    m.consequencia = _t('Fomos pra cima: {efeitos}.', {efeitos:partes.join(' · ')});
  }


  /* =======================================================
     O VEREDICTO DA COMPETIÇÃO (régua do dono, 19/09/2026)

     Assim que a participação do clube numa competição acaba
     — não no fim do ano, no DIA em que acaba —, a torcida
     julga a campanha contra o que se esperava dela.

     O ESPERADO é a força do elenco: `TO.competicoes.porForca`
     ordena os participantes do mais forte pro mais fraco, e a
     posição do clube nessa fila é a posição que a rua esperava.
     3º elenco mais forte esperava 3º lugar.

     DEU RUIM quando:
       · terminou 8 posições ou mais abaixo do esperado;
       · foi REBAIXADO (automático, sem olhar o esperado);
       · caiu na copa pra um time 8 ou mais de força ABAIXO.
     DEU BOM quando:
       · terminou 8 posições ou mais acima do esperado;
       · foi CAMPEÃO ou PROMOVIDO (automático).

     O cartão ruim é um protesto na porta do CT, e as duas
     saídas doem: ir custa relação com o clube e SOBE a moral;
     não ir só derruba a moral — a relação você preserva, e é
     esse o prêmio de segurar a rua. O cartão bom é uma festa
     que custa dinheiro e devolve caixa e moral.
     ======================================================= */
  const QUEDA_QUE_DOI  = 8;     // posições abaixo do esperado
  const SUBIDA_QUE_ANIMA = 8;   // e acima
  const FORCA_ZEBRA    = 8;     // força a menos do time que nos eliminou
  const FESTA_CUSTO    = 10000;
  const FESTA_MIN      = 9000;
  const FESTA_MAX      = 16000;
  const FESTA_MORAL    = 1.0;   // +5 na régua que a tela mostra

  const temPlacar = j => j && j.gc !== undefined && j.gc !== null;

  /* "do Mineiro" mas "da Copa do Nordeste", e "nas Quartas" mas "na
     Final". Era cópia da régua do jornal, e as cópias já tinham
     divergido entre si; agora as duas consultam dados/genero.js. */
  const dComp   = n => TO.genero.d('competicao', n, _t('da competição'));
  /* sem fase devolve null: quem chama usa a frase "Caímos fora …" */
  const naFaseF = f => {
    const b = String(f || '').toLowerCase();
    if(!b) return null;
    if(b === 'grupos') return _t('na fase de grupos');
    return TO.genero.em('fase', b);
  };
  /* "3º" em português, "3.º" em espanhol, "3rd" em inglês */
  const ordFeed2 = n => {
    const lang = (TO.i18n && TO.i18n.idioma) || 'pt';
    if(lang === 'en'){
      const r = n % 100;
      return n + ((r >= 11 && r <= 13) ? 'th' : ({1:'st', 2:'nd', 3:'rd'}[n % 10] || 'th'));
    }
    return n + (lang === 'es' ? '.º' : 'º');
  };

  /* o torneio de verdade por trás da competição-sombra da agenda: a
     chave da Conmebol mora em `E.conmebol`, e o `campeao` da sombra
     é o vencedor do NOSSO confronto, não o do torneio */
  function torneioReal(E, comp){
    if(comp.id === 'libertadores-de-fora') return (E.conmebol||{}).libertadores;
    if(comp.id === 'sulamericana-de-fora') return (E.conmebol||{}).sulamericana;
    return null;
  }

  /* a participação do clube acabou? e terminando como? Devolve null
     enquanto ainda há o que jogar. */
  function desfechoDaCompeticao(E, comp){
    const meu = E.torcida.clubeId;
    const C = TO.competicoes;
    const real = torneioReal(E, comp);

    /* --- o que a rua esperava: a fila de força ---
       O ESPERADO SE MEDE NO MESMO UNIVERSO DA POSIÇÃO (correção,
       19/09/2026): num estadual de grupos, a posição final é dentro do
       grupo e a fila de força era da competição inteira — 4º de 5 no
       grupo contra "3º elenco de 20" não é comparação, é ruído. */
    const grupoNosso = (comp.grupos && comp.grupos.length > 1)
      ? comp.grupos.find(g => g.includes(meu)) : null;
    let fila = C.porForca(E, comp) || [];
    if(grupoNosso) fila = fila.filter(x => grupoNosso.includes(x.id));
    const iEsperado = fila.findIndex(x => x.id === meu);
    if(iEsperado < 0) return null;            // o clube nem joga isto
    const esperado = iEsperado + 1;

    /* O VEREDICTO ESPERA A BOLA ROLAR (correção do dono, 21/09/2026).
       O dia é simulado na virada, ANTES de o relógio chegar na hora do
       jogo — a chave já sabia quem caiu às 8 da manhã e a rua ia pra
       porta do CT com a partida ainda marcada pra 21h30 no plano. Com
       jogo NOSSO nesta competição hoje, ainda não há desfecho a julgar:
       amanhã a chave é a mesma e o julgamento sai. */
    if(C.jogosDaSemana(E, meu, E.data.semana)
        .some(j => j.dia === E.data.dia && j.compId === comp.id)) return null;

    /* --- mata-mata: caímos? ---
       A CHAVE DE VERDADE MANDA (conserto de 21/09/2026). A competição
       na agenda do jogador é uma SOMBRA: pra Libertadores ela guarda
       só os confrontos que a gente jogou — 8 clubes, não 32. Contando
       a colocação ali, perder a FINAL dava "5º de 8" em vez de vice,
       o `posicao > 2` que protege a decisão não pegava, e a torcida
       ia pra porta do CT por ter sido vice da Libertadores. Quando
       existe torneio real (`E.conmebol`), é dele que saem a chave e a
       lista de clubes; a sombra fica só pras competições que são elas
       mesmas (Copa do Brasil, estaduais). */
    const chave = (real && real.mata && real.mata.length) ? real.mata : (comp.mata || []);
    const universo = (real && (real.clubes || []).length)
      ? (real.clubes || []) : null;
    for(let i = chave.length - 1; i >= 0; i--){
      const m = chave[i];
      const j = (m.jogos || []).find(x => x.c === meu || x.f === meu);
      if(!j || !j.venceu) continue;
      if(j.venceu === meu) break;             // essa a gente passou
      const algoz = j.venceu === j.c ? j.c : j.f;
      /* A COLOCAÇÃO SAI DO TAMANHO DA RODADA, e de mais nada.
         (terceira versão, 21/09/2026 — as duas anteriores estão
         registradas porque as duas erraram.)

         1ª: contei quem já tinha caído e somei um. Ficou ao
             contrário — perder a final virava "107º".
         2ª: `total − caídos`. Certo na Copa do Brasil, errado na
             Libertadores: lá a fase de grupos elimina SEM deixar
             linha de mata com `venceu`, então os caídos vinham
             subestimados e o vice saía em 18º.

         A conta que não depende de histórico nenhum: numa rodada de
         mata-mata com N confrontos, N×2 clubes ainda estão vivos.
         Final → 1 confronto → 2 vivos → somos o 2º. Semi → 4. Quartas
         → 8. Vale igual na chave cheia e na sombra, com ida e volta ou
         jogo único, e não precisa saber o nome da fase. */
      const confrontos = (m.jogos || []).filter(x => x.c && x.f).length;
      /* na fila de força entram todos os inscritos do torneio, e a
         colocação tem de ser lida contra esse mesmo total */
      const filaToda = universo
        ? universo.map(id => ({id, forca:C.forcaDe(E, id)}))
                  .sort((a,b) => b.forca - a.forca)
        : (grupoNosso ? (C.porForca(E, comp) || []) : fila);
      const iMeu = filaToda.findIndex(x => x.id === meu);
      const esperadoNaCopa = iMeu >= 0 ? iMeu + 1 : esperado;
      return {tipo:'mata', esperado:esperadoNaCopa, total:filaToda.length,
              posicao:Math.max(2, confrontos * 2),
              algoz, fase:(m.fase || '').replace(/ · (ida|volta)$/, ''),
              forcaAlgoz:C.forcaDe(E, algoz), forcaNossa:C.forcaDe(E, meu)};
    }

    /* --- campeão --- */
    const campeao = real ? real.campeao : comp.campeao;
    if(campeao === meu)
      return {tipo:'titulo', esperado, total:fila.length, campeao:true};

    /* --- liga de pontos corridos: a última rodada foi jogada? --- */
    if(!comp.copa && (comp.rodadas || []).length){
      const faltou = comp.rodadas.some(r =>
        (r.jogos || []).some(x => (x.c === meu || x.f === meu) && !temPlacar(x)));
      if(faltou) return null;
      const pos = C.posicaoNaTabela(E, comp.id, meu);
      if(!pos) return null;
      const t = C.emJogo(comp) || {sobem:0, caem:0};
      const nTab = (comp.grupos && comp.grupos.length > 1)
        ? (comp.grupos.find(g => g.includes(meu)) || comp.clubes).length
        : (comp.clubes || []).length;
      return {tipo:'liga', esperado, total:fila.length, posicao:pos, nTab,
              rebaixado: !!(t.caem && pos > nTab - t.caem),
              promovido: !!(t.sobem && pos <= t.sobem)};
    }
    return null;
  }

  /* o julgamento em si: 'ruim', 'bom' ou nada */
  function julgarCampanha(d){
    if(!d) return null;
    if(d.tipo === 'titulo') return {lado:'bom', motivo:'título'};
    if(d.tipo === 'liga'){
      if(d.rebaixado) return {lado:'ruim', motivo:'rebaixamento'};
      if(d.promovido) return {lado:'bom', motivo:'acesso'};
      if(d.posicao - d.esperado >= QUEDA_QUE_DOI)
        return {lado:'ruim', motivo:`${d.posicao}º com elenco de ${d.esperado}º`};
      if(d.esperado - d.posicao >= SUBIDA_QUE_ANIMA)
        return {lado:'bom', motivo:`${d.posicao}º com elenco de ${d.esperado}º`};
      return null;
    }
    if(d.tipo === 'mata'){
      /* A ZEBRA TEM DE SER PRECOCE (palavra do dono): cair pra time
         muito mais fraco é fracasso, mas PERDER A FINAL não é cair
         cedo — é chegar lá. Vice não vai pra porta do CT, mesmo que o
         campeão fosse mais fraco no papel. Da semifinal pra trás,
         vale. */
      if(d.posicao > 2 && d.forcaNossa - d.forcaAlgoz >= FORCA_ZEBRA)
        return {lado:'ruim', motivo:'zebra'};
      if(d.posicao - d.esperado >= QUEDA_QUE_DOI)
        return {lado:'ruim', motivo:`${d.posicao}º com elenco de ${d.esperado}º`};
      if(d.esperado - d.posicao >= SUBIDA_QUE_ANIMA)
        return {lado:'bom', motivo:`${d.posicao}º com elenco de ${d.esperado}º`};
      return null;
    }
    return null;
  }

  /* o cartão ruim: protesto na porta do CT, e nenhuma saída é de graça */
  function cartaoDeFracasso(E, comp, d, jd){
    const nm = id => (M().time(id) || {}).nome || _t('eles');
    const clube = nm(E.torcida.clubeId);
    const fase = naFaseF(d.fase);
    const p = {fase, comp:dComp(comp.nome), algoz:nm(d.algoz),
               esperado:ordFeed2(d.esperado), posicao:ordFeed2(d.posicao || 0),
               forca:d.forcaNossa - d.forcaAlgoz};
    let texto;
    if(jd.motivo === 'rebaixamento')
      texto = _t('Acabou: o {clube} está rebaixado. A rua está em pedaços.', {clube});
    else if(jd.motivo === 'zebra')
      texto = fase
        ? _t('Caímos {fase} {comp} pro {algoz}, que tem {forca} de força a menos que a gente. A torcida está possessa.', p)
        : _t('Caímos fora {comp} pro {algoz}, que tem {forca} de força a menos que a gente. A torcida está possessa.', p);
    else if(d.tipo === 'mata')
      texto = fase
        ? _t('Caímos {fase} {comp} pro {algoz}. Com o {esperado} elenco da competição, cair aí é pouco, e a rua sabe.', p)
        : _t('Caímos fora {comp} pro {algoz}. Com o {esperado} elenco da competição, cair aí é pouco, e a rua sabe.', p);
    else
      texto = _t('Fim {comp}: {posicao} lugar, com o {esperado} elenco da competição. Era pra ser muito melhor, e a rua sabe.', p);
    propor(E, {
      kind:'veredicto', peso:'decisao', voz:'na rua',
      chave:`veredicto|ruim|${E.data.ano}|${comp.id}`,
      texto: _t('{texto} Vamos pra porta do CT?', {texto}),
      dados:{lado:'ruim'},
      botoes:[
        {id:'protestar', rot:_t('Encabeçar o protesto no CT'),
         dica:_t('+5 de moral · −15 de relação com o clube'), acao:'veredicto'},
        {id:'recusar', rot:_t('Não é hora, a gente segura'),
         dica:_t('−5 de moral · a relação com o clube fica de pé'),
         acao:'veredicto'}
      ]
    });
  }

  /* o cartão bom: a festa */
  function cartaoDeFesta(E, comp, d, jd){
    const clube = (M().time(E.torcida.clubeId) || {}).nome || _t('o time');
    const fase = naFaseF(d.fase);
    const p = {clube, fase, comp:dComp(comp.nome),
               esperado:ordFeed2(d.esperado), posicao:ordFeed2(d.posicao || 0)};
    const o = jd.motivo === 'título'
      ? _t('CAMPEÃO. O {clube} levantou a taça {comp}.', p)
      : jd.motivo === 'acesso'
      ? _t('ACESSO. O {clube} subiu de divisão.', p)
      : d.tipo === 'mata'
      ? (fase
        ? _t('Caímos {fase} {comp}, mas com o {esperado} elenco da competição chegar até aí foi muito mais do que a rua esperava.', p)
        : _t('Caímos fora {comp}, mas com o {esperado} elenco da competição chegar até aí foi muito mais do que a rua esperava.', p))
      : _t('Fim {comp}: {posicao} lugar com o {esperado} elenco da competição — muito acima do que a rua esperava.', p);
    propor(E, {
      kind:'veredicto', peso:'decisao', voz:'na rua',
      chave:`veredicto|bom|${E.data.ano}|${comp.id}`,
      texto:_t('{texto} A rua quer festa na sede. A gente banca?', {texto:o}),
      dados:{lado:'bom'},
      botoes:[
        {id:'festa', rot:_t('Fazer a festa ({valor})', {valor:U.dinheiro(FESTA_CUSTO)}),
         dica:_t('+5 de moral · volta de {min} a {max} em bar, camisa e rifa',
                 {min:U.dinheiro(FESTA_MIN), max:U.dinheiro(FESTA_MAX)}),
         acao:'veredicto'},
        {id:'sem-festa', rot:_t('Comemorar sem gastar'), dica:_t('sem efeito'),
         acao:'veredicto'}
      ]
    });
  }

  /* uma vez por competição por ano, no dia em que acaba */
  function veredictoDeHoje(E){
    if(!E.temporada) return;
    E.veredictosVistos = E.veredictosVistos || {};
    for(const comp of (E.temporada.competicoes || [])){
      const ch = `${E.data.ano}|${comp.id}`;
      if(E.veredictosVistos[ch]) continue;
      const d = desfechoDaCompeticao(E, comp);
      if(!d) continue;
      E.veredictosVistos[ch] = true;      // acabou é acabou, julgue ou não
      const jd = julgarCampanha(d);
      if(!jd) continue;
      if(jd.lado === 'ruim') cartaoDeFracasso(E, comp, d, jd);
      else cartaoDeFesta(E, comp, d, jd);
    }
  }

  function responderVeredicto(E, m, idBotao){
    const RC = TO.relacaoClube;
    if(idBotao === 'protestar'){
      const r = RC.mexer(E, -15, _t('Protesto no CT depois da campanha fracassada'));
      TO.estado.mexerIndicador(E, 'moral', 1.0, _t('Encabeçou o protesto no CT'));
      m.consequencia = _t('Fomos pra porta do CT e a rua foi junto. +5 de moral · {r} de relação com o clube.', {r});
      return;
    }
    if(idBotao === 'recusar'){
      /* SEGURAR SÓ CUSTA MORAL (régua do dono): a relação com o clube
         não sobe — ela apenas não cai, e é esse o prêmio. */
      TO.estado.mexerIndicador(E, 'moral', -1.0, _t('Segurou a torcida depois do fracasso'));
      m.consequencia = _t('Seguramos a rua. −5 de moral, e a relação com o clube ficou de pé.');
      return;
    }
    if(idBotao === 'festa'){
      if(E.dinheiro < FESTA_CUSTO){
        m.consequencia = _t('Não deu: faltou caixa pra bancar a festa.');
        return;
      }
      TO.estado.lancar(E, _t('Festa da campanha'), -FESTA_CUSTO);
      const volta = Math.round(FESTA_MIN + U.rng() * (FESTA_MAX - FESTA_MIN));
      TO.estado.lancar(E, _t('Festa da campanha: bar, camisa e rifa'), volta);
      TO.estado.mexerIndicador(E, 'moral', FESTA_MORAL, _t('Festa da campanha'));
      const saldo = volta - FESTA_CUSTO;
      m.consequencia = _t('Festa na sede. Custou {custo} e voltou {volta} — saldo de {saldo} · +5 de moral.',
        {custo:U.dinheiro(FESTA_CUSTO), volta:U.dinheiro(volta),
         saldo:`${saldo >= 0 ? '+' : ''}${U.dinheiro(saldo)}`});
      return;
    }
    m.consequencia = _t('Comemoramos do nosso jeito, sem gastar.');
  }

  /* -------------------------------------------------------
     3f. O BAR DO RIVAL DÁ SOPA (texto do dono, 18/08/2026):
         em torno de 8 vezes no ano (eram 15 até 24/08/2026,
         quando o dono mandou cortar pela metade a dose de bar
         e de treta marcada), um diretor aponta o bar
         de um rival DA CIDADE e pergunta se o bonde desce.
         Atacar abre a mesma cena do ataque manual — com o
         mesmo limite de um bonde por semana.
     ------------------------------------------------------- */
  /* O BOTE NASCE NA REUNIÃO (pedido do dono, 22/09/2026). A sugestão
     semanal solta — o cartão do bar e o da casa de piscina caindo num
     dia comum ao acaso — deixou de existir: os botes do mês são
     PROPOSTOS na reunião da diretoria (`pautaBote`), com o dia e o
     alvo, e o aceito fica marcado no calendário (`E.botes`); no dia,
     o cartão de hoje abre a mesma cena de sempre (`boteDeHoje`). O
     que ficou aqui são os dois escolhedores de alvo, que a pauta usa. */
  function alvoDoBar(E, sem){
    const H = TO.mapa.hash;
    const alvos = (TO.acoes.alvosDeAtaque(E) || []).filter(a =>
      a.tipo === 'bar' && TO.relacoes.nivel(E, a.torcidaId) <= -15);
    if(!alvos.length) return null;
    const alvo = alvos[H(`barrival|a|${sem}`) % alvos.length];
    return {alvo: alvo.id, torcida: alvo.torcidaId, nome: alvo.deQuem,
            bairro: alvo.bairro || ''};
  }
  /* a resenha na casa de piscina (texto do dono, 21/09/2026): uma zona
     da rival da praça, com a faixa ou a bandeira estendida — sem peça
     não há resenha pra invadir */
  function alvoDaCasa(E, sem){
    const H = TO.mapa.hash;
    const rival = TO.relacoes.rivalDaPraca(E, `casarival|${sem}`);
    if(!rival) return null;
    const t = TO.patrimonio.faixasIA(E, rival.id);
    if(!t || (t.faixas <= 0 && t.bandeiras <= 0)) return null;
    const peca = t.faixas > 0 ? 'faixa' : 'bandeira';
    const zonas = M().ZONAS || ['Norte','Sul','Leste','Oeste'];
    const zona = zonas[H(`casarival|z|${sem}`) % zonas.length];
    const doLado = (M().bairrosPorZona(rival.mapa || E.torcida.mapa) || {})[zona] || [];
    const bairro = doLado.length ? doLado[H(`casarival|b|${sem}`) % doLado.length].nome : '';
    return {rival: rival.id, torcida: rival.id, nome: rival.nome, zona, bairro, peca};
  }

  /* dia sem jogo do clube e sem caravana — mesma régua dos eventos do
     trimestre, reimplementada aqui porque a de lá é privada */
  function diaComumFeed(E, dia){
    const meu = M().time(E.torcida.clubeId);
    if(meu && TO.competicoes.jogosDaSemana(E, meu.id, E.data.semana)
                .some(j=>j.dia === dia)) return false;
    return !TO.financeiro.diasDeCaravana(E).includes(dia);
  }

  /* -------------------------------------------------------
     0. A ABERTURA DA PARTIDA: uma decisão, uma vez só, antes de o
        tempo correr — o Expediente da Sede. A mensagem de boas-vindas
        com o tutorial e a da ideologia saíram (dono, 13/11/2026).
     ------------------------------------------------------- */
  function abertura(E){
    /* nada na abertura (13/11/2026): o Expediente já nasce configurado e o
       feed fica calado até o primeiro dia de jogo */
    return null;
  }


  /* -------------------------------------------------------
     1. O OLHEIRO — dois dias antes de cada jogo relevante
        da semana (no mínimo no dia 1, se o jogo é cedo).
        JAMAIS falha: toda partida das três situações gera
        exatamente um relatório com estimativas e opções.
     ------------------------------------------------------- */
  const ehHostil = (E, id) => {
    if(M().saoIrmas(E.torcida.id, id)) return false;
    const base = M().relacaoBase(E.torcida.id, id);
    if(base === 'Rival' || base === 'Maior Rival') return true;
    return TO.relacoes.nivel(E, id) <= -15;
  };

  const diaDoOlheiro = diaJogo => Math.max(1, diaJogo - 2);
  /* "pela Copa do Nordeste", "pelo Paulistão". Esta era a quinta
     cópia da regra e a mais curta de todas — só `/^Copa/i`, então
     "Libertadores" e "Série B" saíam no masculino. */
  const pelaComp = n => n ? ', ' + TO.genero.por('competicao', n) : '';
  /* só rótulo de tela (ninguém compara), então já nasce traduzido */
  const NOME_DIA = [null, ...['segunda','terça','quarta','quinta','sexta',
                    'sábado','domingo'].map(d => _t(d))];

  /* UM RELATÓRIO POR DIA (decisão do dono): todos os jogos relevantes
     que reportam hoje entram na MESMA mensagem, cada um com suas
     estimativas. O jogo fora entra no mesmo relatório quando cai no
     mesmo dia — o botão da caravana vem junto. */
  /* =======================================================
     O OLHEIRO SÓ SUGERE (pedido do dono, 08/09/2026)
     O relatório semanal com tabela e três botões saiu do feed. O
     planejamento virou coisa que o jogador faz quando quer, em
     Notícias → Mensagens ("Planejar ataque"). No feed fica só a
     SUGESTÃO do olheiro, e ela só aparece com OPORTUNIDADE do
     calendário: rival na nossa cidade (jogo dela aqui), ou a gente
     na cidade dela (nosso jogo fora). A DÍVIDA passa na frente:
     apanhou dela em outra praça, o olheiro cobra a vingança na
     primeira oportunidade. A caravana continua no feed, sempre.
     Nada aqui inventa jogo: tudo sai do calendário da temporada.
     ======================================================= */
  /* quanto das oportunidades vira sugestão do olheiro (dono, 08/09/2026).
     Segunda volta do dono no mesmo dia: maior rival cai pela metade
     (0,7 → 0,35), EXCETO o maior rival de sede do mesmo nível que a
     nossa, que continua em 0,7; rival comum cai mais 30% (0,4 → 0,28). */
  const FREIO_OLHEIRO = {rival:0.28, maior:0.35, maiorParelho:0.7};

  function olheiroDoDia(E){
    const hoje = E.data.dia;
    const meu = E.torcida.clubeId;
    const cidadeNossa = TO.financeiro.nomeCidade
      ? TO.financeiro.nomeCidade(E.torcida.mapa) : E.torcida.mapa;
    const dividas = E.dividas || {};
    /* a régua de "quem vale a sugestão": dívida > maior rival > relação */
    const nota = id => (dividas[id] ? 1000 : 0)
      + (TO.relacoes.ehMaiorRival && TO.relacoes.ehMaiorRival(E, E.torcida.id, id) ? 100 : 0)
      - TO.relacoes.nivel(E, id);
    const emTregua = id => TO.relacoes.emTregua && TO.relacoes.emTregua(E, id);
    /* vale sugestão: dívida, rivalidade declarada (rival ou maior rival)
       ou relação de −45 pra baixo — hostil de −15 não faz o olheiro
       parar o dia */
    const valeSugestao = id => !emTregua(id) && (!!dividas[id] ||
      ['Rival','Maior Rival'].includes(M().relacaoBase(E.torcida.id, id)) ||
      TO.relacoes.nivel(E, id) <= -45);
    /* O FREIO DO OLHEIRO (pedido do dono, 08/09/2026): ele sugere menos.
       Contra rival comum (ou hostil de −45) só 40% das oportunidades
       viram sugestão (−60%); contra maior rival, 70% (−30%). A dívida
       passa sempre: vingança não é sugestão, é cobrança. O sorteio é
       por hash da chave da mensagem, então o mesmo dia dá sempre a
       mesma resposta e a oportunidade perdida não volta no dia seguinte. */
    const freio = (id, chave) => {
      if(dividas[id]) return true;
      const maior = TO.relacoes.ehMaiorRival && TO.relacoes.ehMaiorRival(E, E.torcida.id, id);
      /* o maior rival "parelho" é o de sede do mesmo nível que a nossa */
      const t = (E.mundoTorcidas||{})[id];
      const parelho = maior && t && Number(t.sede) === Number(E.torcida.sedeNivel);
      const teto = parelho ? FREIO_OLHEIRO.maiorParelho
                 : maior ? FREIO_OLHEIRO.maior : FREIO_OLHEIRO.rival;
      return (TO.mapa.hash(`freio-olheiro|${chave}`) % 1000) / 1000 < teto;
    };

    /* AS SUGESTÕES DE ATAQUE SAÍRAM (ordem do dono, 10/09/2026): com o
       planejamento de volta no cartão de segunda, o olheiro não para
       mais o dia pra sugerir ataque em jogo da praça nem cobrar dívida
       na viagem — quem decide é o cartão. Ficam o relatório de quem
       está na pista do jogo fora e o pedido de casa da aliada. */
    const SUGESTOES_DO_OLHEIRO = false;
    /* situações 1 e 2: os jogos da NOSSA praça que reportam hoje */
    for(const j of SUGESTOES_DO_OLHEIRO ? TO.praca.jogosDaPraca(E) : []){
      if(diaDoOlheiro(j.dia) !== hoje) continue;
      const nosso = j.casa.id === meu || j.vis.id === meu;
      const hostis = estimativasDaRua(E, j.dia, j)
        .filter(x=>x.hostil && valeSugestao(x.id))
        .sort((a,b)=>nota(b.id)-nota(a.id));
      if(!hostis.length) continue;
      const alvo = hostis[0];
      const chave = `olheiro|${E.data.ano}|${E.data.semana}|${j.dia}|${j.casa.id}|${j.vis.id}`;
      if(!freio(alvo.id, chave)) continue;
      const chaveJogo = nosso ? null : chaveDoJogoDaPraca(E, j);
      const grupos = [{dia:j.dia, chaveJogo, casa:j.casa.id, vis:j.vis.id}];
      const dv = dividas[alvo.id];
      /* de fora entrando na cidade, ou da nossa praça na pista do jogo
         dela (textos do dono, 08/09/2026) */
      const oAlvo = M().torcida(alvo.id) || {};
      const daCidade = oAlvo.mapa === E.torcida.mapa;
      const clubeDela = oAlvo.clube || (M().time(oAlvo.clubeId) || {}).nome || '';
      const pt = {nome:alvo.nome, cidade:cidadeNossa, dia:NOME_DIA[j.dia],
                  clube:clubeDela, onde:dv && dv.cidade, mes:dv && dv.mes};
      const texto = dv
        ? _t('Chefe, a gente ainda não engoliu o que esses caras da {nome} fizeram com a gente em {onde}. Eles vão jogar em {cidade} {dia}. É uma oportunidade de vingar o que eles fizeram com a gente em {mes}.', pt)
        : daCidade
        ? _t('Chefe, vai ter jogo do {clube} {dia} e a {nome} vai estar na pista. Acho interessante a gente bolar um ataque pra cima deles.', pt)
        : _t('Chefe, a {nome} vai jogar aqui em {cidade} {dia}. Acho interessante a gente bolar um ataque pra cima deles, esses vermes na nossa cidade não tem vez.', pt);
      propor(E, {
        kind:'olheiro', peso:'decisao', voz:'olheiro', chave,
        texto, dados:{grupos, alvo:alvo.id, divida:!!dv},
        botoes:[
          {id:'atacar', rot: dv ? _t('Vingar') : _t('Bolar o ataque'), acao:'tela-ataque',
           args:{ctx:{grupos}}},
          {id:'paz', rot:_t('Deixar quieto'), acao:'paz-grupo', args:{grupos}}
        ]
      });
    }

    /* situação 3: nosso jogo fora que reporta hoje — a caravana sempre.
       A SUGESTÃO DE VIAGEM SAIU (pedido do dono, 08/09/2026): "como
       vamos viajar pra X, bora pegar os vermes da Y na casa deles" era
       redundante com o planejamento da caravana, que já oferece o
       ataque. Só a DÍVIDA continua falando: apanhou dela na praça
       dela, o olheiro cobra a vingança quando o calendário leva a gente
       de volta lá. */
    const jf = E.proximoJogo;
    const fora = (jf && !jf.casa && jf.mapaAdv && jf.mapaAdv !== E.torcida.mapa &&
                  diaDoOlheiro(jf.dia||6) === hoje) ? jf : null;
    if(fora){
      /* O RELATÓRIO DA PISTA DE LÁ SAIU (ordem do dono, 11/09/2026):
         com a caravana e o alvo fechados no cartão de segunda, dizer
         de novo quem estará na pista virou repetição. */
      const hostis = PL().alvosDaViagem(E, {advId:fora.advId})
        .filter(a=>!a.aliada && ehHostil(E, a.id) && !!dividas[a.id] && !emTregua(a.id))
        .sort((a,b)=>nota(b.id)-nota(a.id));
      const chaveFora = hostis.length ? `olheiro|${E.data.ano}|${E.data.semana}|fora|${hostis[0].id}` : '';
      if(SUGESTOES_DO_OLHEIRO && hostis.length){
        const alvo = hostis[0], dv = dividas[alvo.id];
        const texto = _t('Chefe, a gente ainda não engoliu o que esses caras da {nome} fizeram com a gente em {onde}. A gente vai jogar em {cidade} {dia}. É uma oportunidade de vingar o que eles fizeram com a gente em {mes}.',
          {nome:alvo.nome, onde:dv.cidade, cidade:fora.cidadeAdv, dia:NOME_DIA[fora.dia||6], mes:dv.mes});
        propor(E, {
          kind:'olheiro', peso:'decisao', voz:'olheiro',
          chave: chaveFora,
          texto, dados:{fora:true, alvo:alvo.id, divida:!!dv},
          botoes:[
            {id:'atacar', rot:_t('Vingar'), acao:'tela-ataque',
             args:{ctx:{fora:true, advId:fora.advId}}},
            {id:'paz', rot:_t('Deixar quieto'), acao:'paz-grupo', args:{grupos:[]}}
          ]
        });
      }
    }

    /* O PEDIDO DA ALIADA (mensagens entre torcidas, 08/09/2026): quem
       vem pra nossa cidade esta semana pede casa — a resposta, com os
       quatro níveis de recepção, é na tela de Mensagens. O bloco de
       recepção saiu da mensagem do olheiro. */
    for(const a of PL().aliadosNaCidade(E, E.data.semana)){
      if(diaDoOlheiro(a.dia) !== hoje) continue;
      mensagemDe(E, a.id, _t('Caravana confirmada! A {nome} estará {emCidade} {dia} pro jogo do {clube}{comp}, uns {n} de bonde. Contamos com os irmãos da {nossa} pra receber a gente!',
        {nome:a.torcida.nome, emCidade:emPraca(E.torcida.mapa), dia:NO_DIA[a.dia] || NO_DIA[6],
         clube:a.clube.nome, comp:pelaCompeticao(a.comp), n:a.estimativa, nossa:E.torcida.nome}), 'pedido',
        {chave:`pedido|${E.data.ano}|${E.data.semana}|${a.id}`,
         dados:{n:a.estimativa, dia:a.dia, clube:a.clube.nome}});
    }
  }

  /* =======================================================
     A PAUTA DA SEMANA (pedido do dono, 09/09/2026)
     A tabela que o olheiro mandava todo dia de jogo — cada jogo da
     praça nos próximos dias, com as torcidas que pisam na rua e a
     estimativa de cada uma — volta, mas em Notícias → Mensagens, e
     cobrindo a semana inteira de uma vez: é de lá que o jogador pode
     bolar ataque contra qualquer torcida que passe pela cidade, e não
     só contra a que o olheiro sugeriu. Vem também o nosso jogo fora
     (a caravana e a praça deles) e os aliados que chegam.
     ======================================================= */
  function pautaDosJogos(E){
    const meu = E.torcida.clubeId;
    const corDe = id => {
      const o = M().torcida(id);
      return (o && M().coresDaTorcida(o).cor) || '#888';
    };
    const linhas = [];
    for(const j of TO.praca.jogosDaPraca(E)){
      if(j.dia < E.data.dia) continue;                 // já passou
      const nosso = j.casa.id === meu || j.vis.id === meu;
      const ests = estimativasDaRua(E, j.dia, j);
      const chaveJogo = nosso ? null : chaveDoJogoDaPraca(E, j);
      linhas.push({
        tipo: nosso ? 'nosso' : 'praca',
        grupo:{dia:j.dia, chaveJogo, casa:j.casa.id, vis:j.vis.id},
        comp: j.comp, diaN: j.dia, dia: NOME_DIA[j.dia],
        clubes: [{id:j.casa.id, nome:j.casa.nome, cor:(j.casa.cores||[])[0]||'#888'},
                 {id:j.vis.id, nome:j.vis.nome, cor:(j.vis.cores||[])[0]||'#888'}],
        torcidas: ests.map(x=>({id:x.id, nome:x.nome, cor:corDe(x.id), faixa:x.faixa, hostil:x.hostil})),
        temAlvo: ests.some(x=>x.hostil)
      });
    }
    const jf = E.proximoJogo;
    const fora = (jf && !jf.casa && jf.mapaAdv && jf.mapaAdv !== E.torcida.mapa) ? jf : null;
    if(fora){
      const alvos = PL().alvosDaViagem(E, {advId:fora.advId, crua:true});
      linhas.push({
        tipo:'fora', advId: fora.advId, cidade: fora.cidadeAdv,
        comp: fora.competicao || _t('fora de casa'), diaN: fora.dia||6, dia: NOME_DIA[fora.dia||6],
        clubes: [{id:fora.mandante.id, nome:fora.mandante.nome, cor:(fora.mandante.cores||[])[0]||'#888'},
                 {id:fora.visitante.id, nome:fora.visitante.nome, cor:(fora.visitante.cores||[])[0]||'#888'}],
        torcidas: alvos.map(a=>({id:a.id, nome:a.nome, cor:corDe(a.id), faixa:a.faixa, hostil:!a.aliada})),
        temAlvo: alvos.some(a=>!a.aliada)
      });
    }
    linhas.sort((a,b)=>a.diaN - b.diaN);
    const jogosDaSemana = linhas.filter(l=>l.tipo!=='fora');
    const aliados = PL().aliadosNaCidade(E, E.data.semana)
      .filter(a=>jogosDaSemana.some(l=>l.grupo.vis === a.clube.id && l.grupo.dia === a.dia))
      .map(a=>({id:a.id, nome:a.torcida.nome, n:a.estimativa, dia:a.dia, clube:a.clube.nome}));
    return {linhas, aliados};
  }

  /* =======================================================
     A PAUTA DE UMA CIDADE (planejamento por subsede, dono, 10/09/2026)
     A mesma leitura de `pautaDosJogos`, pra QUALQUER praça em que a
     torcida tenha pé: a sede e cada subsede. Na nossa praça a rua sai
     de `naRuaEm`, que já sabe quem pisa nela; numa praça de subsede
     não há modelo de rua, então a estimativa é a das torcidas do
     mandante (efetivo de casa) mais a caravana de cada visitante,
     pela mesma régua `caravanaDe` que o mundo usa.
     ======================================================= */
  function pautaDaCidade(E, cidadeId, semana, ano){
    const meu = E.torcida.clubeId;
    const emCasa = cidadeId === E.torcida.mapa;
    /* a pauta é DA SEMANA DO CARTÃO: o cartão de uma segunda passada
       continua no feed e mostra a semana dele, já toda passada, sem
       controle nenhum — o de hoje é o único vivo */
    if(semana == null) semana = E.data.semana;
    if(ano == null) ano = E.data.ano;
    const vigente = ano === E.data.ano && semana === E.data.semana;
    const passada = ano < E.data.ano || (ano === E.data.ano && semana < E.data.semana);
    const passou = dia => passada || (vigente && dia < E.data.dia);
    const corDe = id => {
      const o = M().torcida(id);
      return (o && M().coresDaTorcida(o).cor) || '#888';
    };
    const ruaDe = (j) => {
      if(emCasa) return estimativasDaRua(E, j.dia, j);
      const fora = [];
      for(const o of M().torcidasDe(j.casa.id)){
        if(o.id === E.torcida.id || o.incompleta || o.mapa !== cidadeId) continue;
        const t = (E.mundoTorcidas||{})[o.id];
        const n = t ? Math.round((t.membros||20) * 0.6) : (o.membros||20);
        fora.push({id:o.id, nome:o.nome, n, faixa:PL().faixaDeEfetivo(E, n, o.id), hostil:ehHostil(E, o.id)});
      }
      for(const o of M().torcidasDe(j.vis.id)){
        if(o.id === E.torcida.id || o.incompleta || o.mapa === cidadeId) continue;
        const n = PL().caravanaDe(o, (E.relacoes||{})[o.id], E, cidadeId);
        if(n < 5) continue;
        fora.push({id:o.id, nome:o.nome, n, faixa:PL().faixaDeEfetivo(E, n, o.id), hostil:ehHostil(E, o.id), deFora:true});
      }
      return fora;
    };
    const linhas = [];
    for(const j of TO.praca.jogosDaPraca(E, semana, cidadeId)){
      const nosso = emCasa && (j.casa.id === meu || j.vis.id === meu);
      const ests = ruaDe(j);
      /* na subsede a chave é da praça de lá: é ela que o bote do dia do
         jogo lê (`boteNaCaravanaRival`) pra achar a investida marcada */
      const chaveJogo = nosso ? null
        : emCasa ? chaveDoJogoDaPraca(E, j)
        : chaveDoJogoDaFilial(cidadeId, semana, j.casa.id, j.vis.id);
      linhas.push({
        tipo: nosso ? 'nosso' : 'praca',
        grupo:{dia:j.dia, chaveJogo, casa:j.casa.id, vis:j.vis.id},
        comp:j.comp, diaN:j.dia, dia:NOME_DIA[j.dia], hora:j.hora || '',
        estadio: M().estadioDoJogo(j.casa.id, j.vis.id).nome, passou: passou(j.dia),
        clubes:[{id:j.casa.id, nome:j.casa.nome, cor:(j.casa.cores||[])[0]||'#888'},
                {id:j.vis.id, nome:j.vis.nome, cor:(j.vis.cores||[])[0]||'#888'}],
        torcidas: ests.map(x=>({id:x.id, nome:x.nome, cor:corDe(x.id), faixa:x.faixa, hostil:x.hostil, deFora:!!x.deFora})),
        temAlvo: ests.some(x=>x.hostil)
      });
    }
    /* TODO JOGO NOSSO FORA ENTRA NA ABA DA SEDE (correção do dono,
       21/09/2026): é de lá que a caravana sai. Antes só o `proximoJogo`
       entrava — numa semana com a copa no meio e o campeonato no fim, o
       jogo fora do meio da semana (a Sul-Americana em Bogotá) sumia do
       cartão. Agora a lista vem da agenda do clube, jogo a jogo, com a
       semana e o dia já arbitrados (`j.s`, `j.d`). O da viagem planejada
       (`proximoJogo`) ganha o plano; o outro entra como linha sem
       controle. */
    const clube = M().time(meu);
    if(emCasa && clube && ano === E.data.ano){
      for(const g of TO.competicoes.jogosDaSemana(E, meu, semana)){
        if(g.casa) continue;
        const adv = M().time(g.adversario);
        if(!adv || adv.mapa === E.torcida.mapa) continue;   // esse está na pauta da praça
        const cAdv = M().cidade(adv.mapa);
        const alvos = vigente ? PL().alvosDaViagem(E, {advId:adv.id, crua:true}) : [];
        linhas.push({
          tipo:'fora', advId:adv.id, cidade: cAdv ? cAdv.nome : (adv.cidade || ''), mapaAdv:adv.mapa,
          comp:g.comp || _t('fora de casa'), diaN:g.dia||6, dia:NOME_DIA[g.dia||6],
          hora:g.hora || '', estadio:M().estadioDoJogo(adv.id, clube.id).nome, passou:passou(g.dia||6),
          clubes:[{id:adv.id, nome:adv.nome, cor:(adv.cores||[])[0]||'#888'},
                  {id:clube.id, nome:clube.nome, cor:(clube.cores||[])[0]||'#888'}],
          torcidas: alvos.map(a=>({id:a.id, nome:a.nome, cor:corDe(a.id), faixa:a.faixa, hostil:!a.aliada})),
          temAlvo: alvos.some(a=>!a.aliada)
        });
      }
    }
    linhas.sort((a,b)=>a.diaN - b.diaN);
    const aliados = !emCasa || !vigente ? [] : PL().aliadosNaCidade(E, semana)
      .filter(a=>linhas.some(l=>l.tipo!=='fora' && l.grupo.vis === a.clube.id && l.grupo.dia === a.dia))
      .map(a=>({id:a.id, nome:a.torcida.nome, n:a.estimativa, dia:a.dia, clube:a.clube.nome}));
    return {cidade:cidadeId, emCasa, vigente, passada, linhas, aliados};
  }

  /* =======================================================
     MUDANÇA DE STATUS PEDE O AVAL DO DONO (pedido do dono, 11/09/2026)
     A relação é um número, e o status (rival, neutro, aliada) é o corte
     dele. Quando o número cruza o corte pra NEUTRO — rival que esfriou,
     aliada que sumiu — a torcida manda um cartão de decisão no feed:
     concorda com o novo status ou não? Recusando, o número volta pra
     beira do status antigo e ela só volta a perguntar depois de 12
     semanas. Subir de status (neutro → aliada, neutro → rival) não
     pergunta: é o jogo andando. `E.statusRel.visto` é o status que o
     dono reconheceu por último; nasce do valor corrente no save antigo.
     ======================================================= */
  const RECUSA_STATUS = 12;                       // semanas
  const grupoDoStatus = st =>
    (st === 'Maior Rival' || st === 'Rival') ? 'rival'
    : st === 'Neutro' ? 'neutro' : 'aliado';
  const BEIRA = {rival:-16, aliado:20};           // onde o recusado fica
  /* SÓ PERGUNTA QUEM TEM LAÇO (correção do dono, 15/09/2026)
     A conversa de encerrar treta ou encerrar aliança só faz sentido com
     quem a gente conhece: torcida da nossa praça, torcida de cidade
     onde a gente tem filial, torcida que já veio pra cima ou já andou
     junto, quem está declarado na nossa ficha desde o começo e quem
     divide eixo com a gente. Com essas, a pergunta chega. O resto do
     mundo — barra de outro país que a gente nunca viu — muda de status
     CALADO: a mudança vale, mas não vira cartão no feed. */
  function temLacoConosco(E, id){
    const t = M().torcida(id); if(!t) return false;
    if(M().relacaoBase(E.torcida.id, id) !== 'Neutro') return true;
    if(t.mapa && t.mapa === E.torcida.mapa) return true;
    if(TO.patrimonio && TO.patrimonio.temFilialEm && t.mapa &&
       TO.patrimonio.temFilialEm(E, t.mapa)) return true;
    if(E.brigasCom && E.brigasCom[id]) return true;
    if(TO.eixos && TO.eixos.de(E, E.torcida.id)
        .some(x => (x.membros || []).includes(id))) return true;
    return false;
  }
  /* UMA POR SEMANA (correção do dono, 15/09/2026): mesmo entre as que
     têm laço, duas mudanças no mesmo dia viram duas perguntas iguais
     coladas. Sai uma por semana; quem ficou na fila espera a vez, e se
     o status voltar sozinho no meio-tempo a pergunta nem chega a
     existir. A da nossa praça passa na frente — é com ela que a gente
     se pega de verdade. */
  function statusDeHoje(E){
    const S = E.statusRel = E.statusRel || {};
    S.visto = S.visto || {}; S.recusa = S.recusa || {};
    const R = TO.relacoes, sa = R.semanaAbs(E);
    const pendente = id => [...E.feed, ...E.feedFila]
      .some(m => m.kind === 'status' && !m.respondido && m.dados && m.dados.de === id);
    const fila = [];
    for(const o of M().jogaveis()){
      if(o.id === E.torcida.id || o.incompleta) continue;
      const agora = grupoDoStatus(M().statusDoValor(R.nivel(E, o.id)));
      const antes = S.visto[o.id];
      if(antes === undefined){ S.visto[o.id] = agora; continue; }
      if(agora === antes) continue;
      const cai = agora === 'neutro' && (antes === 'rival' || antes === 'aliado');
      if(!cai){ S.visto[o.id] = agora; continue; }
      /* sem laço: a mudança vale, mas em silêncio */
      if(!temLacoConosco(E, o.id)){ S.visto[o.id] = agora; continue; }
      if(pendente(o.id)) continue;
      /* recusou há pouco: segura na beira do status antigo, sem perguntar */
      if(S.recusa[o.id] && sa - S.recusa[o.id] < RECUSA_STATUS){
        E.relacoes[o.id] = BEIRA[antes]; continue;
      }
      fila.push({o, antes});
    }
    if(!fila.length) return;
    if(S.ultima !== undefined && sa - S.ultima < 1) return;   // uma por semana
    fila.sort((x, y) => (y.o.mapa === E.torcida.mapa ? 1 : 0) -
                        (x.o.mapa === E.torcida.mapa ? 1 : 0));
    S.ultima = sa;
    {
      const o = fila[0].o, antes = fila[0].antes;
      const nos = E.torcida.nome;
      propor(E, {
        kind:'status', peso:'decisao', voz:'torcida',
        chave:`status|${o.id}|${antes}|${sa}`,
        texto: antes === 'rival'
          ? _t('Fala, {nos}. Faz tempo que a gente não se pega na rua, e da nossa parte a treta esfriou. Dá pra tratar como neutro daqui pra frente. Fechado?', {nos})
          : _t('Fala, {nos}. Faz um tempão que ninguém ajuda ninguém, e a rua já nota. Melhor cada um pro seu lado, sem mágoa. Encerra a aliança?', {nos}),
        dados:{de:o.id, nome:o.nome, antes},
        botoes: antes === 'rival'
          ? [{id:'sim', rot:_t('Fechado, neutro'), acao:'status-sim',
              nota:_t('a treta acaba: ninguém procura ninguém')},
             {id:'nao', rot:_t('Rival continua rival'), acao:'status-nao',
              nota:_t('a relação volta pra −16 e eles perguntam de novo em 12 semanas')}]
          : [{id:'sim', rot:_t('Encerrar a aliança'), acao:'status-sim',
              nota:_t('vira neutra: sem ajuda, sem convite')},
             {id:'nao', rot:_t('A aliança fica'), acao:'status-nao',
              nota:_t('a relação segura em +20 — mas precisa de ajuda pra se manter')}]
      });
    }
  }

  /* =======================================================
     A ALIADA APRESENTA UMA ALIADA DELA (pedido do dono, 11/09/2026)
     Umas duas vezes por ano, uma aliada nossa oferece aproximar a gente
     de uma torcida que é aliada dela, neutra com a gente e que não é
     maior rival de nenhuma aliada nossa — de preferência numa praça
     onde a gente não tem ninguém. Aceitando, a torcida vira aliada
     (relação sobe a pelo menos +20) e a intermediária ganha +3; recusando,
     a intermediária perde 3. Dose por hash: a cada 26 semanas, num dia
     da semana sorteado, como a sugestão da filial.
     ======================================================= */
  function pautaAproximacao(E, forcar){
    const R = TO.relacoes, H = TO.mapa.hash, sa = R.semanaAbs(E);
    /* DUAS VEZES POR ANO (dono, 11/09/2026): a pauta nasce na mesa, não
       no dia. O divisor era 6 para DOZE reuniões; com a mesa bimestral
       (12/09/2026) são SEIS por ano, e 1 em 3 devolve as duas. */
    if(!forcar && (H(`aprox|${E.data.ano}|${mesDe(E)}`) % 3) !== 0) return null;
    const todas = M().jogaveis().filter(o=>o.id !== E.torcida.id && !o.incompleta);
    const st = id => grupoDoStatus(M().statusDoValor(R.nivel(E, id)));
    const aliadas = todas.filter(o=>st(o.id) === 'aliado');
    if(!aliadas.length) return null;
    const pracas = new Set(aliadas.map(a=>a.mapa));
    const cands = [];
    for(const a of aliadas) for(const c of todas){
      if(c.id === a.id || st(c.id) !== 'neutro') continue;
      if(M().saoIrmas && M().saoIrmas(E.torcida.id, c.id)) continue;
      if(grupoDoStatus(M().statusDoValor(R.relacaoDelas(E, a.id, c.id))) !== 'aliado') continue;
      if(aliadas.some(x=>R.ehMaiorRival(E, x.id, c.id))) continue;
      cands.push({a, c, semAliada: !pracas.has(c.mapa)});
    }
    if(!cands.length) return null;
    const nota = x => H(`interm|${sa}|${x.a.id}|${x.c.id}`) % 1000;
    cands.sort((x,y)=>(y.semAliada?1:0) - (x.semAliada?1:0) || nota(x) - nota(y));
    /* A LEALDADE VEM ANTES (correção do dono, 12/09/2026): ninguém se
       aproxima de quem é maior rival de uma aliada — dos dois lados */
    /* e o CÍRCULO EM COMUM (dono, 12/09/2026): a gente só se aproxima
       de quem já anda com mais da metade da nossa turma */
    const cacheA = new Map();
    const passa = cands.slice(0, 8).find(x=>!TO.eixos || (
      TO.eixos.circuloEmComum(E, E.torcida.id, x.c.id, cacheA).ok &&
      !TO.eixos.trancaDeAliado(E, E.torcida.id, x.c.id)));
    if(!passa) return null;
    const {a, c, semAliada} = passa;
    const cid = TO.financeiro.nomeCidade ? TO.financeiro.nomeCidade(c.mapa) : c.mapa;
    return {tipo:'aproximacao', chave:`interm|${a.id}|${c.id}|${E.data.ano}`,
      rot:_t('Aproximação'), voz:a.nome, de:a.id, nome:a.nome, alvo:c.id, alvoNome:c.nome,
      texto: semAliada
        ? _t('Fala irmão. A gente é de boa com a {nome} ({cidade}), e vocês não têm ninguém lá. Se quiser, a gente senta os dois pra aproximar. Topa?', {nome:c.nome, cidade:cid})
        : _t('Fala irmão. A gente é de boa com a {nome} ({cidade}). Se quiser, a gente senta os dois pra aproximar. Topa?', {nome:c.nome, cidade:cid}),
      botoes:[{id:'sim', rot:_t('Aproximar'), acao:'interm-sim',
               nota:_t('a {nome} vira aliada (+25 no mínimo) · +3 com a {inter}', {nome:c.nome, inter:a.nome})},
              {id:'nao', rot:_t('Deixar como está'), acao:'interm-nao',
               nota:_t('−3 com a {inter}', {inter:a.nome})}]};
  }

  /* =======================================================
     A ALIADA PEDE PAZ POR UM RIVAL NOSSO (pedido do dono, 11/09/2026)
     O outro lado da intermediação: umas TRÊS vezes por ano, uma aliada
     nossa senta pra pedir que a gente baixe a treta com um RIVAL nosso
     que é aliado dela — ela está no meio de duas turmas que se pegam e
     quer o corredor livre. Quem decide é o dono: aceitando, a treta
     zera (a relação sobe pro neutro) e a intermediária ganha +3;
     recusando, ela perde 3 e o rival segue rival.

     Maior rival não entra nessa conversa: é ódio de nascença, da fonte,
     e nem a aliada mais próxima senta essa mesa. A dose é por hash — a
     cada 17 semanas, num dia sorteado da semana —, o mesmo relógio da
     sugestão da filial, e o par não se repete no mesmo ano.
     ======================================================= */
  function pautaPaz(E, forcar){
    const R = TO.relacoes, H = TO.mapa.hash, sa = R.semanaAbs(E);
    /* TRÊS VEZES POR ANO (dono, 11/09/2026); com a mesa bimestral são
       seis reuniões, então 1 em 2 (era 1 em 4, para doze) */
    if(!forcar && (H(`paz|${E.data.ano}|${mesDe(E)}`) % 2) !== 0) return null;
    const todas = M().jogaveis().filter(o=>o.id !== E.torcida.id && !o.incompleta);
    const st = id => grupoDoStatus(M().statusDoValor(R.nivel(E, id)));
    const aliadas = todas.filter(o=>st(o.id) === 'aliado');
    if(!aliadas.length) return null;
    const cands = [];
    for(const a of aliadas) for(const c of todas){
      if(c.id === a.id || st(c.id) !== 'rival') continue;
      if(R.ehMaiorRival(E, E.torcida.id, c.id)) continue;
      if(grupoDoStatus(M().statusDoValor(R.relacaoDelas(E, a.id, c.id))) !== 'aliado') continue;
      cands.push({a, c, quente: R.nivel(E, c.id)});
    }
    if(!cands.length) return null;
    const nota = x => H(`paz|${sa}|${x.a.id}|${x.c.id}`) % 1000;
    cands.sort((x,y)=>(y.quente - x.quente) || nota(x) - nota(y));
    /* A LEALDADE VEM ANTES (correção do dono, 12/09/2026): não se
       encerra treta com quem é maior rival de uma aliada nossa — nem
       com quem tem uma aliada que nos tem como maior rival */
    const passa = cands.slice(0, 8).find(x=>!TO.eixos ||
      !TO.eixos.trancaDeAliado(E, E.torcida.id, x.c.id));
    if(!passa) return null;
    const {a, c} = passa;
    const cid = TO.financeiro.nomeCidade ? TO.financeiro.nomeCidade(c.mapa) : c.mapa;
    return {tipo:'paz', chave:`paz|${a.id}|${c.id}|${E.data.ano}`,
      rot:_t('Fim de treta'), voz:a.nome, de:a.id, nome:a.nome, alvo:c.id, alvoNome:c.nome,
      valor: Math.round(R.nivel(E, c.id)),
      texto:_t('Fala irmão. A {nome} ({cidade}) anda junto com a gente, e vocês dois se pegando põe a gente no meio — a gente não quer escolher lado. Se vocês toparem, a gente senta os dois e encerra essa treta: ninguém vira aliado de ninguém, mas ninguém procura ninguém também. Topa?',
               {nome:c.nome, cidade:cid}),
      botoes:[{id:'sim', rot:_t('Encerrar a treta'), acao:'paz-sim',
               nota:_t('a {nome} vira neutra · +3 com a {inter}', {nome:c.nome, inter:a.nome})},
              {id:'nao', rot:_t('Rival continua rival'), acao:'paz-nao',
               nota:_t('−3 com a {inter} · nada muda com a {nome}', {nome:c.nome, inter:a.nome})}]};
  }

  /* =======================================================
     A ALIADA PEDE QUE A GENTE LARGUE OUTRA ALIADA
     (pedido do dono, 12/09/2026)

     O terceiro lado da mesa, e o espelho do que as IAs já faziam entre
     si: `eixos.mesaDela` tem a jogada AFASTAR — a parceira que anda com
     um maior rival do eixo é cobrada a largar. Faltava o mesmo chegando
     em NÓS. Umas duas vezes por ano uma aliada senta e diz que não dá
     pra andar com ela e com a outra ao mesmo tempo, porque as duas se
     pegam de verdade.

     Quem pede tem que ser aliada nossa; a cobrada também tem que ser
     ALIADA NOSSA — largar quem já é neutro não custa nada —, e as duas
     precisam ser RIVAIS entre si. Irmã não se larga (`saoIrmas`), que
     é a mesma trava da jogada das IAs.

     Aceitar zera a relação com a cobrada (neutro, nunca rival: a gente
     para de andar junto, não vira inimigo) e rende +3 com quem pediu.
     Recusar custa 3 com quem pediu e não mexe com a outra — a mesma
     régua da aproximação e do fim de treta.
     ======================================================= */
  function pautaAfastar(E, forcar){
    const R = TO.relacoes, H = TO.mapa.hash, sa = R.semanaAbs(E);
    /* DUAS VEZES POR ANO, em seis reuniões */
    if(!forcar && (H(`afasta|${E.data.ano}|${mesDe(E)}`) % 3) !== 0) return null;
    const todas = M().jogaveis().filter(o=>o.id !== E.torcida.id && !o.incompleta);
    const st = id => grupoDoStatus(M().statusDoValor(R.nivel(E, id)));
    const aliadas = todas.filter(o=>st(o.id) === 'aliado');
    if(aliadas.length < 2) return null;
    const cands = [];
    for(const a of aliadas) for(const c of aliadas){
      if(c.id === a.id) continue;
      if(M().saoIrmas && M().saoIrmas(E.torcida.id, c.id)) continue;
      const entre = R.relacaoDelas(E, a.id, c.id);
      if(grupoDoStatus(M().statusDoValor(entre)) !== 'rival') continue;
      cands.push({a, c, entre, maior: R.ehMaiorRival(E, a.id, c.id)});
    }
    if(!cands.length) return null;
    const nota = x => H(`afasta|${sa}|${x.a.id}|${x.c.id}`) % 1000;
    /* o maior rival dela vem primeiro: é a cobrança que mais dói */
    cands.sort((x,y)=>(y.maior?1:0) - (x.maior?1:0) || (x.entre - y.entre) || nota(x) - nota(y));
    const {a, c, maior} = cands[0];
    const cid = TO.financeiro.nomeCidade ? TO.financeiro.nomeCidade(c.mapa) : c.mapa;
    return {tipo:'afastar', chave:`afasta|${a.id}|${c.id}|${E.data.ano}`,
      rot:_t('Cobrança de aliada'), voz:a.nome, de:a.id, nome:a.nome,
      alvo:c.id, alvoNome:c.nome,
      texto: maior
        ? _t('Fala irmão. Vocês andam com a {nome} ({cidade}), e a gente se pega com eles desde sempre. Não dá pra ficar de bem com os dois lados: ou é a gente, ou é eles. Larga a {nome}?', {nome:c.nome, cidade:cid})
        : _t('Fala irmão. Vocês andam com a {nome} ({cidade}), e a gente não se bica com eles. Não dá pra ficar de bem com os dois lados: ou é a gente, ou é eles. Larga a {nome}?', {nome:c.nome, cidade:cid}),
      botoes:[{id:'sim', rot:_t('Largar a {nome}', {nome:c.nome}), acao:'afastar-sim',
               nota:_t('a {nome} vira neutra · +3 com a {inter}', {nome:c.nome, inter:a.nome})},
              {id:'nao', rot:_t('Continuar com as duas'), acao:'afastar-nao',
               nota:_t('−3 com a {inter}', {inter:a.nome})}]};
  }

  /* =======================================================
     OS EIXOS DE ALIANÇA NO FEED (pedido do dono, 11/09/2026)
     O modelo (eixos.js) decide quem entra e quem funda; aqui vira
     cartão: o convite ao dono é decisão com a voz do eixo, e o resto
     é notícia da rua — quem entrou onde, e o eixo que nasceu.
     ======================================================= */
  function eixosDoDia(E, forcar){
    const X = TO.eixos; if(!X) return [];
    const evs = X.eventosDoDia(E, forcar);
    const nome = id => (M().torcida(id)||{}).nome || id;
    for(const ev of evs){
      const x = X.eixo(E, ev.eixo); if(!x) continue;
      if(ev.tipo === 'saida'){
        /* rival não convive no eixo (dono, 17/09/2026): só vira cartão
           quando é conosco — a gente saindo, ou alguém do nosso eixo */
        const nos = E.torcida.id;
        if(ev.torcida !== nos && !x.membros.includes(nos)) continue;
        propor(E, {
          kind:'eixo-saida', peso:'info', tipo:'ruim', voz:'eixo',
          chave:`eixo-saida|${x.id}|${ev.torcida}|${E.data.ano}|${E.data.semana}`,
          dados:{de:x.id, nome:x.nome},
          texto: ev.torcida === nos
            ? _t('A gente saiu do {eixo}: virou rival da {outra}, e o eixo ficou com quem é mais próximo dele. Quem fica leva −20 com a gente.',
                 {eixo:x.nome, outra:nome(ev.outra)})
            : _t('A {nome} saiu do {eixo}: virou rival da {outra}, e o eixo ficou com quem é mais próximo. Sair custou −20 com cada um de nós.',
                 {nome:nome(ev.torcida), eixo:x.nome, outra:nome(ev.outra)})
        });
        continue;
      }
      if(ev.tipo === 'convite'){
        const rivais = X.maioresRivaisDoEixo(E, x).filter(r=>TO.relacoes.nivel(E, r) > -15);
        const outros = x.membros.filter(m=>m !== ev.porta);
        const pc = {porta:nome(ev.porta), eixo:x.nome, outros:outros.map(nome).join(', '),
                    rivais:rivais.map(nome).join(', '), n:x.membros.length, r:rivais.length};
        const texto = outros.length
          ? (rivais.length
            ? _t('Fala irmão, aqui é a {porta}. O pessoal do {eixo} sentou e o nome de vocês saiu na mesa: {outros} e a gente queremos vocês dentro. Entrando, vocês são aliados de todos nós — e rivais de quem é maior rival da gente: {rivais}. Fecha?', pc)
            : _t('Fala irmão, aqui é a {porta}. O pessoal do {eixo} sentou e o nome de vocês saiu na mesa: {outros} e a gente queremos vocês dentro. Entrando, vocês são aliados de todos nós. Fecha?', pc))
          : (rivais.length
            ? _t('Fala irmão, aqui é a {porta}. O pessoal do {eixo} sentou e o nome de vocês saiu na mesa: a gente queremos vocês dentro. Entrando, vocês são aliados de todos nós — e rivais de quem é maior rival da gente: {rivais}. Fecha?', pc)
            : _t('Fala irmão, aqui é a {porta}. O pessoal do {eixo} sentou e o nome de vocês saiu na mesa: a gente queremos vocês dentro. Entrando, vocês são aliados de todos nós. Fecha?', pc));
        pautar(E, {
          tipo:'eixo-convite', rot:_t('Convite de eixo'), voz:nome(ev.porta),
          chave:`eixo-convite|${x.id}|${E.data.ano}|${E.data.semana}`,
          texto,
          de:x.id, nomeEixo:x.nome, porta:ev.porta, rivais,
          botoes:[{id:'sim', rot:_t('Entrar no {eixo}', pc), acao:'eixo-sim',
                   nota: rivais.length ? _t('aliada de {n} torcidas · rival de {r}', pc)
                                       : _t('aliada de {n} torcidas', pc)},
                  {id:'nao', rot:_t('Ficar de fora'), acao:'eixo-nao',
                   nota:_t('−3 com a {porta} · eles voltam a chamar em meio ano', pc)}]
        });
      } else if(ev.tipo === 'proposta'){
        /* NO NOSSO EIXO O DONO DÁ O AVAL (dono, 11/09/2026): o eixo põe
           o nome na mesa e a gente concorda ou veta — na reunião do mês. */
        const o = M().torcida(ev.torcida) || {};
        const cid = TO.financeiro.nomeCidade ? TO.financeiro.nomeCidade(o.mapa) : o.mapa;
        pautar(E, {
          tipo:'eixo-proposta', rot:_t('Nome na mesa'), voz:nome(ev.porta),
          chave:`eixo-proposta|${x.id}|${ev.torcida}|${E.data.ano}|${E.data.semana}`,
          texto:_t('Fala irmão, aqui é a {porta}. O {eixo} sentou pra falar da {nome}, de {cidade}. O pessoal quer eles dentro do eixo — com vocês também, claro. Tá fechado pra vocês?',
                   {porta:nome(ev.porta), eixo:x.nome, nome:o.nome || '', cidade:cid}),
          de:x.id, nomeEixo:x.nome, torcida:ev.torcida, porta:ev.porta,
          botoes:[{id:'sim', rot:_t('Aceitar no eixo'), acao:'eixo-aceita',
                   nota:_t('a {nome} vira aliada de todo o eixo', {nome:o.nome || ''})},
                  {id:'nao', rot:_t('Vetar'), acao:'eixo-veta',
                   nota:_t('o nome sai da mesa por meio ano')}]
        });
      }
      /* ENTRADA E FUNDAÇÃO ALHEIAS NÃO VÃO PRO FEED (ordem do dono,
         11/09/2026): o feed só trata do NOSSO eixo, e desde a reunião
         mensal nem isso — o que é nosso vira pauta da mesa do dia 5.
         O mundo inteiro aparece na lista de novidades da aba Eixos. */
    }
    return evs;
  }

  /* =======================================================
     A REUNIÃO MENSAL DE DIPLOMACIA (pedido do dono, 11/09/2026)
     Toda diplomacia que pedia decisão estava espalhada pelo feed, um
     cartão por assunto, no dia em que o assunto nascia. O dono pediu
     mesa: TODO DIA 5 a diretoria senta e decide tudo de uma vez —
     as aproximações que as aliadas oferecem, o fim de treta que elas
     intermedeiam, os convites e os nomes que os eixos põem na mesa, e
     a nossa própria jogada (fundar um eixo ou pedir entrada num).

     O que nasce fora do dia 5 — um convite de eixo, por exemplo — fica
     GUARDADO em `E.reuniao.pauta` até a reunião. Nada disso volta a
     virar cartão solto: o feed tem um cartão por bimestre, e ele abre a
     tela da reunião.
     ======================================================= */
  /* só rótulo de tela, então já nasce traduzido */
  const MESES = ['janeiro','fevereiro','março','abril','maio','junho','julho',
                 'agosto','setembro','outubro','novembro','dezembro'].map(m => _t(m));
  const dataDeHoje = E => TO.estado.dataDaSemana(E.data.ano, E.data.semana, E.data.dia);
  const mesDe = E => dataDeHoje(E).getMonth() + 1;

  function caixaReuniao(E){
    if(!E.reuniao) E.reuniao = {pauta:[], seq:1, ultima:null};
    E.reuniao.pauta = E.reuniao.pauta || [];
    E.reuniao.seq = E.reuniao.seq || 1;
    return E.reuniao;
  }
  /* QUEM TRAZ A PAUTA (pedido do dono, 22/09/2026): cada assunto da
     mesa é a fala de UM diretor — é em cima dele que o balão abre na
     cena da roda. A escolha é pelo número do assunto, rodando pela
     diretoria de pé; o presidente não pauta, ele decide. */
  function diretorDaPauta(E, n){
    const dir = (E.membros||[]).filter(m=>m.cargo==='diretoria' && !m.presidente && !m.preso);
    const lista = dir.length ? dir : (E.membros||[]).filter(m=>!m.presidente);
    if(!lista.length) return null;
    return lista[n % lista.length].id;
  }
  /* guarda um assunto pra próxima mesa; a mesma chave não entra duas vezes */
  function pautar(E, item){
    const Rn = caixaReuniao(E);
    if(item.chave && Rn.pauta.some(x=>x.chave === item.chave)) return null;
    const it = Object.assign({id:Rn.seq++, decidido:null, consequencia:''}, item);
    if(it.quem == null) it.quem = diretorDaPauta(E, it.id);
    Rn.pauta.push(it);
    return it;
  }
  const pautaAberta = E => caixaReuniao(E).pauta.filter(x=>!x.decidido);

  /* A MESA PRA CENA DA RODA: o presidente, os diretores nas cadeiras e
     cada pauta com o diretor que a traz. É o que a cena desenha
     (docs/PLANO-REUNIAO-DIRETORIA.md) e o que a tela provisória lê. */
  function mesaDaReuniao(E){
    const Mb = TO.membros;
    const pres = Mb.presidente ? Mb.presidente(E) : null;
    const ficha = m => m ? {id:m.id, nome:Mb.nomeDe(m), cargo:Mb.cargoNome ? Mb.cargoNome(m) : m.cargo,
                            preso:!!m.preso, ferido:!!m.ferido} : null;
    const diretores = (E.membros||[]).filter(m=>m.cargo==='diretoria' && !m.presidente).map(ficha);
    const porId = new Map((E.membros||[]).map(m=>[m.id, m]));
    const pautas = caixaReuniao(E).pauta.map(it=>Object.assign({}, it, {diretor: ficha(porId.get(it.quem))}));
    return {presidente: ficha(pres), diretores, pautas};
  }

  /* O CARTÃO DA REUNIÃO: TODO MÊS (pedido do dono, 22/09/2026) — no
     dia 5 até 30/09/2026; desde então num dia sorteado do mês
     (`diaDaReuniao`, logo abaixo).
     Foi mensal, virou bimestral (12/09) e volta a ser mensal: agora é a
     REUNIÃO DA DIRETORIA, e não só de diplomacia — é nela que os botes
     do mês são propostos, com dia e alvo. O que nasce entre uma e outra
     continua guardado em `E.reuniao.pauta` e espera a próxima; nada
     vira cartão solto. */
  /* O DIA DA REUNIÃO (pedido do dono, 30/09/2026): "manter a reunião
     da diretoria mensal, mas em um dia aleatório de cada mês". O dia
     sai do hash do mês e da torcida — o mesmo save dá sempre o mesmo
     dia, e o calendário já mostra —, entre o dia 2 e o 27. Caindo num
     jogo nosso ou numa viagem, a mesa senta no primeiro dia comum
     depois. As listas que iam "até a véspera da próxima mesa" (as
     festas das aliadas, os nossos aniversários) vão até a véspera da
     próxima de verdade. A marca do mês é a do ano do calendário: o ano
     do jogo (364 dias) vira um dia antes, e em 31 de dezembro a mesa
     do mês sentaria de novo. */
  const diaDaReuniao = (E, ano, mes) => 2 + TO.mapa.hash(`reuniao|dia|${ano}|${mes}|${E.torcida.id}`) % 26;
  function vesperaDaProximaReuniao(E, hoje){
    const ano = hoje.getFullYear() + (hoje.getMonth() === 11 ? 1 : 0), mes = (hoje.getMonth() + 1) % 12;
    return new Date(ano, mes, diaDaReuniao(E, ano, mes) - 1, 23, 59);
  }
  function reuniaoDeHoje(E){
    const Rn = caixaReuniao(E);
    const d = dataDeHoje(E);
    if(d.getDate() < diaDaReuniao(E, d.getFullYear(), d.getMonth())) return null;
    if(!diaComumFeed(E, E.data.dia)) return null;
    const marca = `${d.getFullYear()}|${mesDe(E)}`;
    if(Rn.ultima === marca) return null;
    Rn.ultima = marca;
    /* CONVITE SEM RESPOSTA É FESTA FURADA (22/09/2026): a lista de
       festas de uma mesa vai até a véspera da mesa seguinte, então o
       que ficou sem resposta na pauta antiga já passou — e furar
       afasta e queima, como sempre. A pauta fecha e sai na ata. */
    for(const it of Rn.pauta){
      /* aniversário sem resposta até a mesa seguinte: passou em branco */
      if(!it.decidido && it.tipo === 'aniversario' && it.dados){
        const F = FESTA_ANIV[it.dados.tipo] || FESTA_ANIV.torcida;
        it.consequencia = aplicarFestaAniv(E, it.dados, 'nada');
        it.decidido = {botao:'nada', rot:_t('Não fazer nada')};
        void F; continue;
      }
      /* alvos de assalto sem resposta: a lista envelheceu, sai calada */
      if(!it.decidido && it.tipo === 'assalto'){ it.decidido = {botao:'nada', rot:_t('Deixar quieto')}; it.consequencia = _t('Ficou quieto.'); continue; }
      if(it.decidido || !it.festas || it.chave === `festas|${E.data.ano}|${mesDe(E)}`) continue;
      let r = null;
      for(const a of it.festas) if(!a.resposta) r = responderFesta(E, it.festas, a.torcida, false) || r;
      if(r){ it.consequencia = r.consequencia; if(r.todas) it.decidido = {botao:'lista', rot:r.rot}; }
    }
    /* O MODO RÁPIDO (pedido do dono, 10/10/2026): não há mesa. Os
       assuntos do mês nascem do mesmo jeito — diplomacia das aliadas,
       os botes no bar e na casa de piscina (35% cada, como antes dos
       alvos de domínio), festas, aniversários e assalto — e cada um sai
       como mensagem solta do diretor que o traz, um por dia
       (`pautaSoltaDeHoje`). Sem alvo de domínio e sem bairro de
       recrutamento: o domínio não existe nesse modo. */
    if(TO.estado.rapido(E)){
      fecharReuniao(E);
      for(const x of [pautaAproximacao(E), pautaPaz(E), pautaAfastar(E)]) if(x) pautar(E, x);
      for(const tipo of ['bar', 'casa']){ const b = pautaBote(E, tipo); if(b) pautar(E, b); }
      { const fe = pautaFestas(E); if(fe) pautar(E, fe); }
      for(const pa of pautaAniversarios(E)) pautar(E, pa);
      { const as = pautaAssalto(E); if(as) pautar(E, as); }
      return null;
    }
    /* o que as aliadas trazem nasce na própria mesa */
    const a = pautaAproximacao(E); if(a) pautar(E, a);
    const p = pautaPaz(E);         if(p) pautar(E, p);
    const f = pautaAfastar(E);     if(f) pautar(E, f);
    /* os botes do mês: o bar e a casa de piscina, cada um no seu dado
       (os alvos do mês saíram em 15/10/2026: o domínio é das brigas de
       bairro, `bairroDeHoje`) */
    for(const tipo of ['bar', 'casa']){ const b = pautaBote(E, tipo); if(b) pautar(E, b); }
    /* e o bairro do recrutamento do mês */
    if(TO.dominio && TO.dominio.ligado && TO.dominio.ligado()){ const rc = pautaRecrutamento(E); if(rc) pautar(E, rc); }
    /* os convites de festa das aliadas até a próxima reunião — e a
       mensagem única do mês, com a peça da agenda (14/10/2026) */
    { const fe = pautaFestas(E); const it = fe && pautar(E, fe); if(it) mensagemDosConvites(E, it, false); }
    /* a nossa festa de aniversário e a do clube, e os alvos de assalto */
    for(const pa of pautaAniversarios(E)) pautar(E, pa);
    { const as = pautaAssalto(E); if(as) pautar(E, as); }
    const abertos = pautaAberta(E);
    const X = TO.eixos;
    const mesa = X && X.cabemosEmMais(E) && !X.esperaDaMesa(E);
    /* mesa vazia e sem jogada nossa possível: não se chama reunião */
    if(!abertos.length && !mesa) return null;
    const quantos = abertos.length;
    return propor(E, {
      kind:'reuniao', peso:'decisao', voz:'diretor',
      chave:`reuniao|${marca}`,
      texto: quantos
        ? (mesa
          ? _tn(quantos, 'Reunião da diretoria — {mes}. {n} assunto na mesa, e a nossa jogada nos eixos em aberto.',
                         'Reunião da diretoria — {mes}. {n} assuntos na mesa, e a nossa jogada nos eixos em aberto.', {mes:MESES[d.getMonth()]})
          : _tn(quantos, 'Reunião da diretoria — {mes}. {n} assunto na mesa.',
                         'Reunião da diretoria — {mes}. {n} assuntos na mesa.', {mes:MESES[d.getMonth()]}))
        : (mesa
          ? _t('Reunião da diretoria — {mes}. Nada na mesa este mês, e a nossa jogada nos eixos em aberto.', {mes:MESES[d.getMonth()]})
          : _t('Reunião da diretoria — {mes}. Nada na mesa este mês.', {mes:MESES[d.getMonth()]})),
      dados:{ano:E.data.ano, mes:mesDe(E), assuntos:quantos},
      botoes:[{id:'abrir', rot:_t('Sentar com a diretoria'), acao:'abrir-reuniao'}]
    });
  }

  /* A PAUTA SOLTA DO MODO RÁPIDO (10/10/2026): um assunto por dia vira
     mensagem do diretor, com os mesmos botões e os mesmos efeitos da
     mesa (`decidirPauta`). Os botes saem primeiro, porque têm dia
     marcado; o convite de festa sai como uma mensagem por aliada. Os
     assuntos que chegam no meio do mês (eixos) entram na fila e saem
     no dia seguinte. */
  const ORDEM_SOLTA = {bote:0, assalto:1, aniversario:2, festas:3};
  function pautaSoltaDeHoje(E){
    if(!TO.estado.rapido(E)) return null;
    const Rn = caixaReuniao(E);
    /* o bote só sai em dia sem jogo nem caravana: ele é pra hoje */
    const livreHoje = diaComumFeed(E, E.data.dia);
    const fila = Rn.pauta.filter(x=>!x.decidido && !x.solta && (x.tipo !== 'bote' || livreHoje))
      .sort((a,b)=>((ORDEM_SOLTA[a.tipo] ?? 9) - (ORDEM_SOLTA[b.tipo] ?? 9)) || a.id - b.id);
    const it = fila[0];
    if(!it) return null;
    it.solta = true;
    /* O BOTE SEM DATA NO MODO RÁPIDO (pedido do dono, 10/10/2026): não
       existe "marcar o ataque". A sugestão do diretor é pra agora —
       aceitou, a cena abre; deixou quieto, −1 de moral, como sempre. */
    if(it.tipo === 'bote' && it.bote){
      it.decidido = {botao:'solta', rot:_t('Virou sugestão')};
      const b = Object.assign({}, it.bote, {ano:E.data.ano, semana:E.data.semana, dia:E.data.dia, feito:true});
      return cartaoDoBote(E, b, true);
    }
    /* OS CONVITES DO MÊS NUMA MENSAGEM SÓ (dono, 14/10/2026): era uma
       decisão por aliada; agora é uma, com a peça da agenda e o Ir /
       Não ir de cada uma dentro dela */
    if(it.festas){
      mensagemDosConvites(E, it, true);
      return it;
    }
    /* A PAUTA QUE VEM DE OUTRA TORCIDA (dono, 15/10/2026): fim de treta,
       aproximação, cobrança — quem fala é a aliada, e o título diz
       "Mensagem da Mancha Azul do CSA", não "Diretoria" */
    const deFora = it.de && it.nome && it.de !== E.torcida.id;
    return propor(E, {kind:'pauta', peso:'decisao', voz: deFora ? 'torcida' : 'diretor',
      chave:`pauta|${it.id}|${it.chave || it.tipo || ''}`,
      texto: it.texto,
      dados: deFora ? {item:it.id, de:it.de, nome:it.nome, mensagem:true} : {item:it.id},
      /* "Ver os alvos" do assalto abre a tela de sempre, pela porta do
         cartão antigo */
      botoes:(it.botoes||[]).map(b=>({id:b.id, rot:b.rot, nota:b.nota,
        acao: b.acao === 'assalto-ver' || b.acao === 'assalto-planejar' ? 'tela-assalto'
            : b.acao === 'festa-planejar' ? 'festa-planejar' : 'pauta'}))});
  }

  /* =======================================================
     OS CONVITES DE FESTA NA REUNIÃO (pedido do dono, 22/09/2026)
     Era um cartão solto no começo de cada mês (08/09); agora é
     pauta da reunião do dia 5, com as aliadas — Aliado ou Irmandade
     (relação ≥ 20) e as irmãs de clube — cujo aniversário cai da
     reunião até o dia 4 do mês seguinte, ou seja, até a próxima
     mesa. Cada aliada tem o seu Ir / Não ir dentro do balão
     (`responderFestaDaPauta`); ir custa R$ 2.000 e aproxima, furar
     afasta e queima na rua; a pauta fecha quando todas tiverem
     resposta. A mensagem de cada aliada sai no mesmo dia.
     ======================================================= */
  function pautaFestas(E){
    /* OS CONVITES DE FESTA DEIXARAM DE EXISTIR (dono, 13/11/2026): nem
       pauta, nem mensagem, nem efeito na relação */
    return null;
    const hoje = dataDeHoje(E);
    const fim = vesperaDaProximaReuniao(E, hoje);
    const lista = [];
    for(const o of M().jogaveis()){
      if(o.id === E.torcida.id || o.incompleta || !o.fundacao) continue;
      const irma = M().saoIrmas && M().saoIrmas(E.torcida.id, o.id);
      if(!irma && TO.relacoes.nivel(E, o.id) < 20) continue;
      /* o aniversário neste ano civil ou no próximo (a mesa de
         dezembro cobre até 4 de janeiro) */
      let aniv = dataDoAniversario(o.id, hoje.getFullYear());
      if(aniv < hoje) aniv = dataDoAniversario(o.id, hoje.getFullYear() + 1);
      if(aniv < hoje || aniv > fim) continue;
      const idade = aniv.getFullYear() - o.fundacao;
      if(idade <= 0) continue;
      lista.push({torcida:o.id, nome:o.nome, data:fmtDia(aniv), dia:aniv.getDate(),
                  mes:aniv.getMonth()+1, idade, resposta:null});
    }
    if(!lista.length) return null;
    lista.sort((a,b)=>(a.mes*40 + a.dia) - (b.mes*40 + b.dia));
    /* (o post de convite de cada aliada na rede social saiu em 14/10/2026:
       os convites do mês chegam juntos, na mensagem da diretoria) */
    return {
      chave:`festas|${E.data.ano}|${mesDe(E)}`, rot:_t('Convites de festa'), voz:_t('Diretoria'),
      tipo:'festas', festas:lista, botoes:[],
      texto:_tn(lista.length,
        'Os convites chegaram: {n} aliada faz aniversário até a próxima reunião. Ir custa R$ 2.000 por festa e aproxima; furar afasta e queima na rua. Em quais a gente aparece?',
        'Os convites chegaram: {n} aliadas fazem aniversário até a próxima reunião. Ir custa R$ 2.000 por festa e aproxima; furar afasta e queima na rua. Em quais a gente aparece?')
    };
  }

  /* =======================================================
     OS CONVITES DO MÊS NUMA MENSAGEM SÓ (pedido do dono, 14/10/2026)
     "Junte os convites dos aliados em uma mensagem só por mês,
     respeitando a identidade visual nova do jogo." Era um post de
     convite por aliada na rede social (e, no modo rápido, uma decisão
     por aliada). Agora é UMA mensagem da diretoria por mês: a peça
     "CONVITES DO MÊS" no molde dos posts (escudo, anos e dia de cada
     aliada) e, embaixo, cada aliada com o seu Ir / Não ir.

     A resposta é a MESMA da pauta da reunião (`responderFestaDaPauta`):
     responder aqui marca lá, e vice-versa. No jogo completo a mensagem
     é aviso (quem decide em cima da hora é a mesa); no modo rápido,
     que não tem mesa, é decisão e segura o tempo até a última resposta.
     A lista viaja em `dados.lista` e é ressincronizada com a pauta a
     cada leitura — a pauta é a dona da resposta.
     ======================================================= */
  function mensagemDosConvites(E, it, decisao){
    if(!it || !it.festas || !it.festas.length) return null;
    const mes = MESES[dataDeHoje(E).getMonth()];
    return propor(E, {kind:'convites', peso: decisao ? 'decisao' : 'info', voz:'diretor',
      chave:`convites|${it.chave || it.id}`,
      texto:_tn(it.festas.length,
        'Os convites do mês chegaram: {n} aliada faz aniversário até a próxima reunião. Ir custa R$ 2.000 por festa e aproxima; furar afasta e queima na rua.',
        'Os convites do mês chegaram: {n} aliadas fazem aniversário até a próxima reunião. Ir custa R$ 2.000 por festa e aproxima; furar afasta e queima na rua.'),
      dados:{item:it.id, mes, lista:it.festas.map(a=>Object.assign({}, a))}});
  }
  /* a lista viva: a da pauta, quando ela ainda existe */
  function convitesDe(E, m){
    if(!m || m.kind !== 'convites' || !m.dados) return [];
    const it = caixaReuniao(E).pauta.find(x=>x.id === m.dados.item);
    if(it && it.festas){
      m.dados.lista = it.festas.map(a=>Object.assign({}, a));
      if(it.consequencia) m.consequencia = it.consequencia;
      if(it.decidido && !m.respondido) m.respondido = {botao:'lista', rot:it.decidido.rot};
    }
    return m.dados.lista || [];
  }
  function responderConvite(E, idMsg, torcidaId, ir){
    caixas(E);
    const m = E.feed.find(x=>x.id === idMsg);
    if(!m || m.kind !== 'convites' || m.respondido) return {ok:false};
    const r = responderFestaDaPauta(E, (m.dados||{}).item, torcidaId, ir);
    if(!r.ok) return r;
    convitesDe(E, m);
    return {ok:true, fechou: !!m.respondido};
  }

  /* =======================================================
     OS BOTES DO MÊS (pedido do dono, 22/09/2026)
     Um diretor propõe, na reunião, o bote no bar rival e/ou na
     resenha da casa de piscina — QUANDO (um dia do mês sem jogo
     do clube e sem caravana) e CONTRA QUEM. Cada tipo tem o seu
     dado: 35% ao mês, ≈ 8 botes por ano, a dose de sempre. O
     aceito entra em `E.botes` e no calendário; no dia, o cartão
     de hoje abre a cena pela porta de sempre.
     ======================================================= */
  const CHANCE_BOTE = 35;
  const todoDia = dia => dia >= 6 ? _t('todo {dia}', {dia:NOME_DIA[dia]})
                                  : _t('toda {dia}', {dia:NOME_DIA[dia]});
  /* a peça muda o gênero da frase em espanhol (el trapo, la bandera):
     uma chave inteira pra cada peça */
  const porPeca = (peca, faixa, bandeira) => peca === 'bandeira' ? bandeira : faixa;
  const dataCurtaDe = d => `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}`;

  /* dia livre: sem jogo do clube e fora da véspera e do dia seguinte de
     um jogo em outra cidade — vale pra qualquer semana do ano, não só a
     corrente (que é o que `diaComumFeed` lê) */
  function diaLivre(E, semana, dia){
    const meu = M().time(E.torcida.clubeId);
    if(!meu || !E.temporada) return true;
    const abs = (semana-1)*7 + (dia-1);
    for(const j of TO.competicoes.agendaDoClube(E, meu.id)){
      if(j.semana === semana && j.dia === dia) return false;
      if(TO.financeiro.diasDaViagem(E, j).includes(abs)) return false;
    }
    return true;
  }
  const absDe = (semana, dia) => (semana-1)*7 + (dia-1);
  /* dois dias de folga entre um bote e outro */
  const boteColado = (E, semana, dia, extra) =>
    (E.botes||[]).some(b=>!b.feito && b.ano===E.data.ano && Math.abs(absDe(b.semana, b.dia) - absDe(semana, dia)) <= 2) ||
    (extra||[]).some(b=>Math.abs(absDe(b.semana, b.dia) - absDe(semana, dia)) <= 2);

  function diaDoBote(E, tipo, sem){
    const hoje = dataDeHoje(E);
    const ultimo = new Date(hoje.getFullYear(), hoje.getMonth()+1, 0).getDate();
    const outros = caixaReuniao(E).pauta.filter(x=>x.bote && !x.decidido).map(x=>x.bote);
    const cands = [];
    for(let dm = hoje.getDate()+2; dm <= ultimo; dm++){
      const d = new Date(hoje.getFullYear(), hoje.getMonth(), dm);
      const sd = TO.estado.semanaDiaDe(d);
      if(!sd || sd.ano !== E.data.ano || sd.semana > 52) continue;
      if(!diaLivre(E, sd.semana, sd.dia)) continue;
      if(boteColado(E, sd.semana, sd.dia, outros)) continue;
      cands.push({ano:sd.ano, semana:sd.semana, dia:sd.dia,
                  dataTxt: dataCurtaDe(d), nomeDia: NOME_DIA[sd.dia]});
    }
    if(!cands.length) return null;
    return cands[TO.mapa.hash(`bote|dia|${tipo}|${sem}|${E.torcida.id}`) % cands.length];
  }

  function pautaBote(E, tipo){
    const sem = `${E.data.ano}|${mesDe(E)}`;
    if(TO.mapa.hash(`bote|${tipo}|${sem}|${E.torcida.id}`) % 100 >= CHANCE_BOTE) return null;
    const alvo = tipo === 'bar' ? alvoDoBar(E, sem) : alvoDaCasa(E, sem);
    if(!alvo) return null;
    const quando = diaDoBote(E, tipo, sem);
    if(!quando) return null;
    const bote = Object.assign({tipo}, alvo, quando);
    const q = _t('{dia}, dia {data}', {dia:quando.nomeDia, data:quando.dataTxt});
    /* textos do dono (26/08 e 21/09/2026), com o dia e o alvo na fala */
    const pb = {nome:alvo.nome, todo:todoDia(quando.dia), quando:q, zona:_t(alvo.zona || '')};
    const texto = tipo === 'bar'
      ? _t('Chefe, chegou a informação que o bar da {nome} fica cheio deles {todo}. A gente quer dar o bote neles {quando} e roubar o caixa do bar.', pb)
      : porPeca(alvo.peca,
        _t('Chefe, vimos nas redes sociais que a Zona {zona} da {nome} faz resenha numa casa com piscina e a faixa deles fica estendida lá. A gente quer dar o bote neles {quando} e tomar a faixa.', pb),
        _t('Chefe, vimos nas redes sociais que a Zona {zona} da {nome} faz resenha numa casa com piscina e a bandeira deles fica estendida lá. A gente quer dar o bote neles {quando} e tomar a bandeira.', pb));
    return {
      chave:`bote|${tipo}|${sem}`, rot: tipo === 'bar' ? _t('Bote no bar') : _t('Bote na casa de piscina'),
      voz:_t('Diretoria'), tipo:'bote', bote, texto,
      botoes:[
        {id:'marcar', rot: tipo === 'bar' ? _t('Marcar o bote no bar') : _t('Marcar o bote'), acao:'bote-marcar',
         nota: tipo === 'bar'
           ? _t('Prestígio até ±20 · ganhando, R$ 60 por defensor + 22% do caixa · Relação −20 (perdendo, −17)')
           : porPeca(alvo.peca,
               _t('Prestígio até ±20 · tomando a faixa, prestígio a mais · Relação −20 (perdendo, −17)'),
               _t('Prestígio até ±20 · tomando a bandeira, prestígio a mais · Relação −20 (perdendo, −17)'))},
        {id:'nada', rot:_t('Deixar quieto'), acao:'bote-nao', nota:_t('Prestígio −1 · Moral −5')}
      ]
    };
  }

  /* O RECRUTAMENTO ESCOLHIDO NA LISTA (02/10/2026): qualquer bairro da
     cidade, os três sugeridos no topo */
  function opcoesDeRecrutamento(E){
    const D = TO.dominio;
    if(!D || !D.bairrosPraRecrutar) return [];
    const cid = E.torcida.mapa, n = D.bairrosDe(cid).length;
    return D.bairrosPraRecrutar(E, E.torcida.id, cid, n).map((x, i) => Object.assign({}, x, {
      sugerido: i < 3, parte: Math.round((D.parteDaTorcida(E.torcida.id, cid, x.id) || 0) * 100)}));
  }
  function escolherRecrutamento(E, idItem, bid){
    const it = caixaReuniao(E).pauta.find(x => x.id === idItem);
    if(!it || it.decidido) return {ok:false};
    const x = TO.dominio && TO.dominio.bairro(E.torcida.mapa, bid);
    if(!x) return {ok:false};
    aplicarPauta(E, it, {id:'escolha', acao:'recruta-bairro', bairro:x.id});
    it.decidido = {botao:'escolha', rot:x.nome};
    return {ok:true, item:it};
  }

  /* ONDE A GENTE RECRUTA (pedido do dono, 01/10/2026: "a opção de
     recrutar vai ser inteligente e definida na reunião qual bairro iremos
     recrutar"): a diretoria traz os três bairros que mais valem — onde
     o clube tem mais torcida morando, pesado pelo que o bairro vale no
     domínio — e o presidente escolhe. Vale até a próxima escolha; o
     recrutamento do expediente rende +0,2 por dia de domínio lá. */
  function pautaRecrutamento(E){
    const D = TO.dominio;
    if(!D || !D.bairrosPraRecrutar) return null;
    const sem = `${E.data.ano}|${mesDe(E)}`;
    const l = D.bairrosPraRecrutar(E, E.torcida.id, E.torcida.mapa, 3);
    if(!l.length) return null;
    const atual = E.recrutamento && E.recrutamento.bairro ? D.bairro(E.torcida.mapa, E.recrutamento.bairro) : null;
    const clube = (M().time(E.torcida.clubeId) || {}).nome || '';
    return {
      chave:`recruta|${sem}`, rot:_t('Onde a gente recruta'), voz:_t('Diretoria'), tipo:'recruta',
      texto: atual
        ? _t('Chefe, o recrutamento tá em {atual}. A diretoria olhou os bairros: onde mais tem torcedor do {clube} morando e o que cada um vale pra gente dominar a cidade. Onde a gente recruta este mês?', {atual:atual.nome, clube})
        : _t('Chefe, a diretoria olhou os bairros: onde mais tem torcedor do {clube} morando e o que cada um vale pra gente dominar a cidade. Onde a gente recruta este mês?', {clube}),
      botoes: l.map((x, i) => ({id:'b' + i, rot:x.nome, acao:'recruta-bairro', bairro:x.id,
        nota:_t('{p}% do bairro é do {clube} · nossa barra {n}% · +0,2 por dia', {
          p:Math.round((D.parteDaTorcida(E.torcida.id, E.torcida.mapa, x.id) || 0) * 100), clube, n:Math.round(x.minha)})}))
    };
  }

  /* o próximo dia livre depois do marcado: a agenda pode ter posto um
     jogo em cima (o árbitro adia jogo) */
  function proximoDiaLivre(E, b){
    for(let k=1;k<=10;k++){
      const abs = absDe(b.semana, b.dia) + k;
      const semana = Math.floor(abs/7)+1, dia = (abs%7)+1;
      if(semana > 52) return null;
      if(!diaLivre(E, semana, dia)) continue;
      const d = TO.estado.dataDaSemana(b.ano, semana, dia);
      return {semana, dia, dataTxt: dataCurtaDe(d), nomeDia: NOME_DIA[dia]};
    }
    return null;
  }

  /* O DIA DO BOTE: o cartão de hoje, com a mesma ação dos cartões de
     sempre — `atacar-bar-rival` e `atacar-casa-rival` abrem a cena. Um
     botão só: o bote foi decidido na reunião, hoje ele acontece. */
  function boteDeHoje(E){
    const lista = E.botes || [];
    if(!lista.length) return;
    const hojeAbs = absDe(E.data.semana, E.data.dia);
    E.botes = lista.filter(b => !(b.feito && (b.ano < E.data.ano ||
      (b.ano === E.data.ano && hojeAbs - absDe(b.semana, b.dia) > 60))));
    for(const b of E.botes){
      if(b.feito || b.ano !== E.data.ano || b.semana !== E.data.semana || b.dia !== E.data.dia) continue;
      /* o bote de treta e o de reunião eram dos alvos do mês (saíram em 15/10/2026) */
      if(b.tipo === 'treta' || b.tipo === 'reuniao'){ b.feito = true; continue; }
      if(!diaComumFeed(E, E.data.dia)){
        const prox = proximoDiaLivre(E, b);
        if(prox){ Object.assign(b, prox); continue; }
      }
      b.feito = true;
      cartaoDoBote(E, b, false);
    }
  }
  /* o cartão do bote: o do dia marcado (detalhista) ou a sugestão de
     agora (modo rápido, `agora`), que leva também o Deixar quieto */
  function cartaoDoBote(E, b, agora){
    {
      const pvb = previaDoBote(E, b);
      const quieto = (acao) => agora
        ? [{id:'nada', rot:_t('Deixar quieto'), acao, nota:_t('Prestígio −1 · Moral −5')}] : [];
      if(b.tipo === 'bar'){
        return propor(E, {
          kind:'barrival', peso:'decisao', voz:'diretor',
          chave:`bote|dia|${b.ano}|${b.semana}|${b.dia}|bar`,
          texto:(agora
            ? _t('Chefe, chegou a informação que o bar da {nome} tá cheio deles agora. Bora descer e levar o caixa?', {nome:b.nome})
            : _t('Hoje é o dia, chefe: o bar da {nome} tá cheio deles. O bonde desce e leva o caixa.', {nome:b.nome})) + noBairro(pvb),
          /* o bar do ALVO (o bairro da pauta), não o primeiro bar deles */
          dados:{alvo:b.alvo, nome:b.nome, bairro:b.bairro || ''},
          botoes:[{id:'atacar', rot:_t('Descer no bar'), acao:'atacar-bar-rival',
                   nota:comDominio(_t('Prestígio até ±20 · ganhando, R$ 60 por defensor + 22% do caixa · Relação −20 (perdendo, −17)'), pvb.linha)},
                  ...quieto('ignorar-bar-rival')]
        });
      } else {
        const zp = {zona:_t(b.zona || ''), nome:b.nome};
        return propor(E, {
          kind:'casarival', peso:'decisao', voz:'diretor',
          chave:`bote|dia|${b.ano}|${b.semana}|${b.dia}|casa`,
          texto: (agora
            ? porPeca(b.peca,
              _t('Chefe, a Zona {zona} da {nome} tá agora na resenha da casa com piscina, com a faixa estendida. Bora dar o bote e tomar a faixa?', zp),
              _t('Chefe, a Zona {zona} da {nome} tá agora na resenha da casa com piscina, com a bandeira estendida. Bora dar o bote e tomar a bandeira?', zp))
            : porPeca(b.peca,
              _t('Hoje é o dia, chefe: a Zona {zona} da {nome} tá na resenha da casa com piscina, com a faixa estendida. Bora dar o bote e tomar a faixa.', zp),
              _t('Hoje é o dia, chefe: a Zona {zona} da {nome} tá na resenha da casa com piscina, com a bandeira estendida. Bora dar o bote e tomar a bandeira.', zp))) + noBairro(pvb),
          dados:{rival:b.rival, nome:b.nome, zona:b.zona, bairro:b.bairro, peca:b.peca},
          botoes:[{id:'atacar', rot:_t('Dar o bote'), acao:'atacar-casa-rival',
                   nota: comDominio(porPeca(b.peca,
                     _t('Prestígio até ±20 · tomando a faixa, prestígio a mais · Relação −20 (perdendo, −17)'),
                     _t('Prestígio até ±20 · tomando a bandeira, prestígio a mais · Relação −20 (perdendo, −17)')), pvb.linha)},
                  ...quieto('ignorar-casa-rival')]
        });
      }
    }
  }

  /* a decisão de UM item da pauta, com o mesmo efeito que o cartão solto
     tinha antes: quem aplica é o `responder` de sempre, por `acao` */
  function decidirPauta(E, idItem, idBotao){
    const Rn = caixaReuniao(E);
    const it = Rn.pauta.find(x=>x.id === idItem);
    if(!it || it.decidido) return {ok:false};
    const b = (it.botoes||[]).find(x=>x.id === idBotao);
    if(!b) return {ok:false};
    const r = aplicarPauta(E, it, b);
    it.decidido = {botao:idBotao, rot:b.rot};
    return Object.assign({ok:true, item:it}, r || {});
  }
  /* os efeitos, um por ação — os mesmos números dos cartões antigos */
  function aplicarPauta(E, it, b){
    const nome = id => (M().torcida(id)||{}).nome || id;
    switch(b.acao){
      case 'interm-sim': {
        const S = E.statusRel = E.statusRel || {visto:{}, recusa:{}};
        S.visto = S.visto || {}; S.recusa = S.recusa || {};
        const v = TO.relacoes.nivel(E, it.alvo);
        E.relacoes[it.alvo] = U.limitar(Math.max(v + 15, 25), -100, 100);
        E.relacoes[it.de]   = U.limitar(TO.relacoes.nivel(E, it.de) + 3, -100, 100);
        S.visto[it.alvo] = 'aliado';
        it.consequencia = _t('A {nome} sentou os dois: a {alvo} agora é aliada ({v}) · +3 com a {nome}.',
          {nome:it.nome, alvo:it.alvoNome, v:Math.round(E.relacoes[it.alvo])});
        return {};
      }
      case 'interm-nao':
        E.relacoes[it.de] = U.limitar(TO.relacoes.nivel(E, it.de) - 3, -100, 100);
        it.consequencia = _t('Ficou como está. A {nome} não gostou: −3.', {nome:it.nome});
        return {};
      case 'paz-sim': {
        const S = E.statusRel = E.statusRel || {visto:{}, recusa:{}};
        S.visto = S.visto || {}; S.recusa = S.recusa || {};
        E.relacoes[it.alvo] = 0;
        E.relacoes[it.de]   = U.limitar(TO.relacoes.nivel(E, it.de) + 3, -100, 100);
        S.visto[it.alvo] = 'neutro';
        it.consequencia = _t('A {nome} sentou os dois: a treta com a {alvo} acabou — neutro daqui pra frente · +3 com a {nome}.',
          {nome:it.nome, alvo:it.alvoNome});
        return {};
      }
      case 'paz-nao':
        E.relacoes[it.de] = U.limitar(TO.relacoes.nivel(E, it.de) - 3, -100, 100);
        it.consequencia = _t('A treta com a {alvo} fica de pé. A {nome} não gostou: −3.', {nome:it.nome, alvo:it.alvoNome});
        return {};
      case 'afastar-sim': {
        const S = E.statusRel = E.statusRel || {visto:{}, recusa:{}};
        S.visto = S.visto || {}; S.recusa = S.recusa || {};
        /* neutro, nunca rival: a gente para de andar junto, não vira inimigo */
        E.relacoes[it.alvo] = 0;
        E.relacoes[it.de]   = U.limitar(TO.relacoes.nivel(E, it.de) + 3, -100, 100);
        S.visto[it.alvo] = 'neutro';
        it.consequencia = _t('A gente largou a {alvo} — neutro daqui pra frente · +3 com a {nome}.', {nome:it.nome, alvo:it.alvoNome});
        return {};
      }
      case 'afastar-nao':
        E.relacoes[it.de] = U.limitar(TO.relacoes.nivel(E, it.de) - 3, -100, 100);
        it.consequencia = _t('A gente fica com as duas. A {nome} não gostou: −3.', {nome:it.nome});
        return {};
      case 'eixo-sim': {
        const r = TO.eixos.entrar(E, it.de, E.torcida.id);
        it.consequencia = !r ? _t('Não rolou.')
          : [_t('Dentro do {eixo}.', {eixo:it.nomeEixo}),
             r.novasAliadas.length ? _t('Novas aliadas: {lista}.', {lista:r.novasAliadas.map(nome).join(', ')})
                                   : _t('Já éramos aliados de todos.'),
             r.novosRivais.length ? _t('Novos rivais: {lista}.', {lista:r.novosRivais.map(nome).join(', ')}) : '']
            .filter(Boolean).join(' ');
        return {};
      }
      case 'eixo-nao':
        TO.eixos.recusar(E, it.de, it.porta);
        it.consequencia = _t('A gente ficou de fora do {eixo}.', {eixo:it.nomeEixo});
        return {};
      case 'eixo-aceita': {
        const r = TO.eixos.entrar(E, it.de, it.torcida);
        it.consequencia = !r ? _t('Não rolou.')
          : (r.novasAliadas.includes(E.torcida.id) || TO.relacoes.nivel(E, it.torcida) >= 20)
            ? _t('A {nome} está dentro do {eixo}. Aliada nossa agora.', {nome:nome(it.torcida), eixo:it.nomeEixo})
            : _t('A {nome} está dentro do {eixo}.', {nome:nome(it.torcida), eixo:it.nomeEixo});
        return {};
      }
      case 'eixo-veta':
        TO.eixos.vetar(E, it.de, it.torcida);
        it.consequencia = _t('A gente vetou a {nome} no {eixo}.', {nome:nome(it.torcida), eixo:it.nomeEixo});
        return {};
      /* o bote do mês (dono, 22/09/2026): marcado, entra no calendário */
      case 'bote-marcar': {
        const b = it.bote; if(!b) return {};
        E.botes = E.botes || [];
        if(!E.botes.some(x=>x.ano===b.ano && x.semana===b.semana && x.dia===b.dia && x.tipo===b.tipo))
          E.botes.push(Object.assign({}, b, {feito:false,
            marcadoEm:{ano:E.data.ano, semana:E.data.semana, dia:E.data.dia}}));
        const pm = {dia:b.nomeDia, data:b.dataTxt, nome:b.nome, zona:_t(b.zona || ''), bairro:b.bairro || '', n:b.tam || 5};
        it.consequencia = b.tipo==='bar'
          ? _t('Marcado pra {dia}, {data}: o bar da {nome}. Está no calendário.', pm)
          : b.tipo==='reuniao'
          ? _t('Marcado pra {dia}, {data}: a reunião da Zona {zona} da {nome} na praça, em {bairro}. Está no calendário.', pm)
          : b.tipo==='treta'
          ? _t('Marcado pra {dia}, {data}: treta com a {nome} em {bairro}, {n} contra {n}. Está no calendário.', pm)
          : _t('Marcado pra {dia}, {data}: a resenha da Zona {zona} da {nome}. Está no calendário.', pm);
        return {};
      }
      case 'aniv-festa':
        it.consequencia = aplicarFestaAniv(E, it.dados || {}, b.id);
        return {};
      case 'assalto-nao':
        it.consequencia = _t('Ficou quieto.');
        return {};
      case 'recruta-bairro': {
        const D = TO.dominio, x = D && D.bairro(E.torcida.mapa, b.bairro);
        if(!x) return {};
        E.recrutamento = {bairro:x.id, ano:E.data.ano, semana:E.data.semana};
        it.consequencia = _t('O recrutamento vai pra {bairro} até a próxima escolha: +0,2 por dia no domínio de lá, e a chance de novato pesa pela torcida que mora nele.', {bairro:x.nome});
        return {};
      }
      case 'bote-nao':
        TO.estado.mexerIndicador(E, 'prestigio', -0.2, _t('Deixamos o bote quieto'));
        TO.estado.mexerIndicador(E, 'moral', -1, _t('Deixamos o bote quieto'));
        it.consequencia = _t('Deixamos quieto. Prestígio −1 · Moral −5.');
        return {};
    }
    return {};
  }
  /* A FESTA DE ANIVERSÁRIO, o efeito de cada escolha — o mesmo pro
     cartão antigo (save velho) e pra pauta da reunião */
  function aplicarFestaAniv(E, d, idBotao){
    const F = FESTA_ANIV[d.tipo] || FESTA_ANIV.torcida;
    const f = F[idBotao];
    if(!f) return '';
    const daTorcida = d.tipo === 'torcida';
    if(idBotao === 'nada'){
      TO.estado.mexerIndicador(E, 'moral', f.moral, daTorcida
        ? _t('Aniversário da torcida passou em branco') : _t('Aniversário do clube passou em branco'));
      return _t('Ninguém fez nada. −10 de moral.');
    }
    const rotFesta = daTorcida ? _t('Festa de aniversário da torcida') : _t('Festa de aniversário do clube');
    TO.estado.lancar(E, rotFesta, -f.custo);
    TO.estado.mexerIndicador(E, 'moral', f.moral, rotFesta);
    (E.festasAniversario = E.festasAniversario || {})[`festa-${d.tipo}|${d.anoCivil}`] = idBotao;
    return idBotao === 'grande'
      ? _t('Festa grande marcada: {valor} agora, a receita sai no dia.', {valor:U.dinheiro(-f.custo)})
      : _t('Festa simples marcada: {valor} agora, a receita sai no dia.', {valor:U.dinheiro(-f.custo)});
  }
  /* AS PAUTAS DO ANIVERSÁRIO NOSSO E DO CLUBE (pedido do dono,
     22/09/2026): a pergunta "que festa vamos fazer?" — antes um cartão
     dez dias antes — entra na reunião do dia 5 quando o aniversário
     cai da mesa até a véspera da próxima (dia 4 do mês seguinte). */
  function pautaAniversarios(E){
    const hoje = dataDeHoje(E);
    const fim = vesperaDaProximaReuniao(E, hoje);
    const meus = [];
    if(E.torcida.fundacao)
      meus.push({tipo:'torcida', id:E.torcida.id, fundacao:E.torcida.fundacao, fonte:E.torcida});
    const time = M().time(E.torcida.clubeId);
    if(time && time.fundacao)
      meus.push({tipo:'clube', id:'clube|'+E.torcida.clubeId, fundacao:time.fundacao, nome:time.nome, fonte:time});
    const fora = [];
    for(const q of meus){
      let aniv = dataDoAniversario(q.id, hoje.getFullYear(), q.fonte);
      if(aniv < hoje) aniv = dataDoAniversario(q.id, hoje.getFullYear() + 1, q.fonte);
      if(aniv < hoje || aniv > fim) continue;
      const anoCivil = aniv.getFullYear(), idade = anoCivil - q.fundacao;
      if(idade <= 0) continue;
      const F = FESTA_ANIV[q.tipo];
      /* A FESTA DE ANIVERSÁRIO DA TORCIDA (dono, 23/11/2026): a pauta abre
         o planejamento — a atração, o ingresso e a previsão — e a festa
         vira cena no dia (`TO.festaAniv`). O aniversário do clube segue
         com a festa grande / simples de sempre */
      if(q.tipo === 'torcida'){
        const FA = TO.festaAniv;
        fora.push({
          chave:`aniv-${q.tipo}|${anoCivil}`, tipo:'aniversario', voz:_t('Diretoria'),
          rot:_t('Aniversário da torcida'),
          texto:_t('Dia {d} a torcida completa {n} anos. Bora fazer a festa numa casa de festas: palco, bar, camarote pras aliadas e uma atração. Escolhe a atração e o preço do ingresso.', {d:fmtDia(aniv), n:idade}),
          dados:{tipo:q.tipo, anoCivil, idade, data:`${aniv.getFullYear()}-${aniv.getMonth()+1}-${aniv.getDate()}`, dia:fmtDia(aniv)},
          botoes:[
            {id:'planejar', rot:_t('Planejar a festa'), acao:'festa-planejar',
             nota:_t('aluguel de {aluguel} + o cachê da atração · ingresso de {min} a {max}',
                     {aluguel:U.dinheiro(FA.ALUGUEL), min:U.dinheiro(FA.PRECO_MIN), max:U.dinheiro(FA.PRECO_MAX)})},
            {id:'nada', rot:_t('Não fazer nada'), acao:'aniv-festa', nota:_t('{moral} de moral', {moral:F.nada.moral*5})}
          ]
        });
        continue;
      }
      fora.push({
        chave:`aniv-${q.tipo}|${anoCivil}`, tipo:'aniversario', voz:_t('Diretoria'),
        rot: q.tipo === 'torcida' ? _t('Aniversário da torcida') : _t('Aniversário do {clube}', {clube:q.nome}),
        texto: q.tipo === 'torcida'
          ? _t('Dia {d} a torcida completa {n} anos. Que festa vamos fazer?', {d:fmtDia(aniv), n:idade})
          : _t('Dia {d} o {clube} completa {n} anos. Que festa vamos fazer?', {d:fmtDia(aniv), n:idade, clube:q.nome}),
        dados:{tipo:q.tipo, anoCivil},
        botoes:[
          {id:'grande',  rot:_t('Festa grande'), acao:'aniv-festa',
           nota:_t('{custo} · potencial de {min} a {max} · +{moral} de moral',
                   {custo:`R$ ${U.numero(F.grande.custo)}`, min:U.dinheiro(F.grande.min),
                    max:U.dinheiro(F.grande.max), moral:F.grande.moral*5})},
          {id:'simples', rot:_t('Festa simples'), acao:'aniv-festa',
           nota:_t('{custo} · potencial de {min} a {max} · +{moral} de moral',
                   {custo:`R$ ${U.numero(F.simples.custo)}`, min:U.dinheiro(F.simples.min),
                    max:U.dinheiro(F.simples.max), moral:F.simples.moral*5})},
          {id:'nada',    rot:_t('Não fazer nada'), acao:'aniv-festa', nota:_t('{moral} de moral', {moral:F.nada.moral*5})}
        ]
      });
    }
    return fora;
  }
  /* O ASSALTO NA REUNIÃO (pedido do dono, 22/09/2026): a lista de
     alvos deixa de ser cartão solto numa semana sorteada e vira pauta
     da mesa — nove meses em doze, pela mesma dose de sempre (9 por
     ano), decididos pelo hash do mês. "Ver os alvos" abre a tela do
     assalto por cima da cena e o resultado fecha a pauta. */
  /* ATÉ TRÊS POR ANO, E SÓ DEPOIS DO PRIMEIRO JOGO (dono, 13/11/2026):
     cada mês tem a sua chance pelo hash (4 em 12), e o ano para na
     terceira sugestão. `E.assaltosNoAno[ano]` conta as que saíram. */
  const ASSALTOS_POR_ANO = 3;
  function pautaAssalto(E){
    const H = TO.mapa.hash;
    if(E.estreou === false) return null;
    const conta = (E.assaltosNoAno = E.assaltosNoAno || {});
    if((conta[E.data.ano] || 0) >= ASSALTOS_POR_ANO) return null;
    /* OS TRÊS MESES DO ANO (23/11/2026): era um dado por mês (`hash % 12 < 4`) e havia ano em que nenhum mês passava — o
       de 2027 da TUF ficou sem assalto. Agora, na primeira vez que a pauta é olhada no ano, saem três meses entre os que
       ainda faltam (do de hoje ao fim do ano), pelo hash, e ficam guardados */
    const MA = (E.assaltoMeses = E.assaltoMeses || {});
    if(!MA[E.data.ano]){ const hoje = mesDe(E), resto = [];
      for(let m = hoje; m <= 12; m++) resto.push(m);
      MA[E.data.ano] = resto.sort((a, b)=>H(`assalto|${E.data.ano}|${a}|${E.torcida.id}`) - H(`assalto|${E.data.ano}|${b}|${E.torcida.id}`)).slice(0, ASSALTOS_POR_ANO); }
    if(!MA[E.data.ano].includes(mesDe(E))) return null;
    const dir = E.membros.find(m=>m.cargo === 'diretoria' && !m.presidente && TO.membros.disponivel(m));
    if(!dir) return null;
    if(E.membros.filter(TO.membros.disponivel).length < 2) return null;
    conta[E.data.ano] = (conta[E.data.ano] || 0) + 1;
    return {
      chave:`assalto|${E.data.ano}|${mesDe(E)}`, tipo:'assalto', voz:_t('Diretoria'), quem:dir.id,
      rot:_t('Alvos de assalto'),
      /* O SORTEIO DE NOVO (dono, 23/11/2026): o botão abre a tela do alvo
         e de quantos vão, e o dado resolve na hora (`abrirAssaltoSorteio`) */
      texto:_t('Chefe, mapeei uns alvos na praça — do mercadinho ao banco, cada um com o que rende e o risco de cadeia. Escolhe o alvo e quantos vão.'),
      botoes:[
        {id:'ver',  rot:_t('Ver os alvos'), acao:'assalto-planejar'},
        {id:'nada', rot:_t('Deixar quieto'), acao:'assalto-nao', nota:_t('sem efeito')}
      ]
    };
  }
  /* A INVASÃO DA NOSSA SEDE (23/11/2026): no dia marcado do ano, a
     agressiva chega como mensagem — defender (a cena na sede) ou deixar
     com quem está lá (o dado). A furtiva é de madrugada (`furtivaDeHoje`) */
  function invasaoDeHoje(E){
    const IV = TO.invasao;
    if(!IV || E.estreou === false) return null;
    const pl = IV.planoDoAno(E);
    if(!pl.vai || pl.feita || pl.avisada || pl.semana !== E.data.semana || pl.dia !== E.data.dia) return null;
    const m = IV.quemInvade(E);
    if(!m){ pl.feita = true; return null; }
    pl.material = m; pl.avisada = true;
    if(pl.modo === 'furtiva') return furtivaDeHoje(E, pl);
    const o = TO.mundo.torcida(m.de) || {nome:m.nome};
    return propor(E, {
      kind:'invasao-sede', peso:'decisao', voz:'diretor',
      chave:`invasao|${E.data.ano}|${m.de}`,
      texto: m.tipo === 'bandeira'
        ? _t('Chefe, a {nome} tá na porta da nossa sede! Vieram buscar a bandeira deles que tá no armário do patrimônio. Tem uns dos nossos lá dentro.', {nome:o.nome})
        : _t('Chefe, a {nome} tá na porta da nossa sede! Vieram buscar a faixa deles que tá no armário do patrimônio. Tem uns dos nossos lá dentro.', {nome:o.nome}),
      dados:{ano:E.data.ano, de:m.de},
      botoes:[
        {id:'defender', rot:_t('Defender a sede'), acao:'invasao-defender', nota:_t('a cena na sede: 5 deles contra quem está lá')},
        {id:'deixar', rot:_t('Deixar com quem está lá'), acao:'invasao-simular', nota:_t('o dado resolve')}
      ]
    });
  }
  /* A FURTIVA (23/11/2026): de madrugada, com a sede vazia. A mensagem
     chega de manhã, diz o que sumiu e não diz quem foi; os botões são a
     investigação (`TO.invasao.investigar`) */
  const NOMES_INVESTIGAR = () => ({
    rua:     {rot:_t('Ouvir a rua'),        nota:_t('de graça · 30 dias · 35% de achar')},
    olheiro: {rot:_t('Mandar um olheiro'),  nota:_t('{valor} · 7 dias · 60% de achar', {valor:U.dinheiro(3000)})},
    camera:  {rot:_t('Câmera do vizinho'),  nota:_t('{valor} · na hora · 85% de achar', {valor:U.dinheiro(8000)})}
  });
  function botoesDeInvestigar(E, r){
    const IV = TO.invasao, N = NOMES_INVESTIGAR(), fora = [];
    for(const modo of ['rua', 'olheiro', 'camera']){
      if(r.tentou.includes(modo)) continue;
      if(modo === 'camera' && !IV.temComercioPerto(E)) continue;
      fora.push({id:'inv-' + modo, rot:N[modo].rot, acao:'roubo-investigar', modo, nota:N[modo].nota});
    }
    return fora;
  }
  function furtivaDeHoje(E, pl){
    const IV = TO.invasao, r = IV.roubar(E, pl);
    const partes = [];
    if(r.dinheiro > 0) partes.push(_t('{valor} do caixa', {valor:U.dinheiro(r.dinheiro)}));
    const doArmario = r.pecas.filter(p=>!p.nossa).length;
    if(doArmario === 1) partes.push(_t('uma peça do armário do patrimônio'));
    else if(doArmario > 1) partes.push(_t('{n} peças do armário do patrimônio', {n:doArmario}));
    if(r.pecas.some(p=>p.nossa)) partes.push(_t('a nossa bandeira'));
    const lista = partes.length > 1 ? partes.slice(0, -1).join(', ') + _t(' e ') + partes[partes.length - 1] : (partes[0] || _t('o que acharam'));
    const botoes = botoesDeInvestigar(E, r).concat([{id:'largar', rot:_t('Deixar pra lá'), acao:'roubo-largar', nota:_t('sem custo; ninguém paga pelo roubo')}]);
    return propor(E, {
      kind:'invasao-furtiva', peso:'decisao', voz:'diretor', hora:'06:' + String(10 + (r.abs % 40)).padStart(2, '0'),
      chave:`roubo|${r.id}`,
      texto:_t('Chefe, arrombaram a sede de madrugada. A porta dos fundos tá no chão e o armário do patrimônio aberto: levaram {lista}. Ninguém viu nada. Quer que a gente vá atrás de quem foi?', {lista}),
      dados:{roubo:r.id},
      botoes
    });
  }
  /* O RESULTADO DA INVESTIGAÇÃO: achou (cobrar ou deixar quieto) ou não
     (a lista de suspeitos, e o que ainda dá pra tentar) */
  function resultadoDoRoubo(E, r){
    const nome = id => (TO.mundo.torcida(id) || {nome:id}).nome;
    const inv = r.investigacao;
    inv.entregue = true;
    const COMO = {rua:_t('A rua falou'), olheiro:_t('O olheiro voltou'), camera:_t('As imagens da câmera chegaram')};
    if(inv.achou){
      return propor(E, {
        kind:'roubo-resultado', peso:'decisao', voz:'diretor', chave:`roubo-achou|${r.id}`,
        texto:_t('{como}: quem roubou a sede foi a {nome}. Tem gente deles com a nossa coisa na mão.', {como:COMO[inv.modo], nome:nome(r.ladrao)}),
        dados:{roubo:r.id},
        botoes:[
          {id:'cobrar', rot:_t('Cobrar a {nome}', {nome:nome(r.ladrao)}), acao:'roubo-acusar', alvo:r.ladrao, nota:_t('relação −15 · prestígio +5 · moral +5')},
          {id:'quieto', rot:_t('Deixar quieto'), acao:'roubo-largar', nota:_t('sem efeito')}
        ]
      });
    }
    r.investigacao = null;
    const acusar = r.suspeitos.map(id=>({id:'acusar-' + id, rot:_t('Acusar a {nome}', {nome:nome(id)}), acao:'roubo-acusar', alvo:id,
                                         nota:_t('se errar: relação −15, prestígio −5')}));
    return propor(E, {
      kind:'roubo-resultado', peso:'decisao', voz:'diretor', chave:`roubo-nada|${r.id}|${inv.modo}`,
      texto:_t('{como}, e não deu em nada. Na boca do povo, os suspeitos são: {lista}. Dá pra acusar uma, tentar de outro jeito ou deixar pra lá.',
               {como:COMO[inv.modo], lista:r.suspeitos.map(nome).join(', ')}),
      dados:{roubo:r.id},
      botoes: acusar.concat(botoesDeInvestigar(E, r), [{id:'largar', rot:_t('Deixar pra lá'), acao:'roubo-largar', nota:_t('sem efeito')}])
    });
  }
  /* A NOSSA INVASÃO (23/11/2026): a diretoria sugere, de vez em quando,
     ir na sede de uma rival — buscar o que é nosso, devolver o roubo ou
     roubar. A mensagem abre o planejamento (`invasao-nossa-planejar`) */
  function sugestaoDeInvasaoHoje(E){
    const IV = TO.invasao;
    if(!IV || E.estreou === false || E.data.dia !== 3) return null;
    const N = (E.invasaoNossa = E.invasaoNossa || {});
    const hoje = E.data.absoluto || 0;
    if(N.ultima != null && hoje - N.ultima < 42) return null;
    const alvos = IV.alvosDaNossa(E);
    if(!alvos.length) return null;
    const a = alvos[0];
    if(U.rng() >= (a.motivo === 'resgate' ? 0.35 : a.motivo === 'revanche' ? 0.3 : 0.12)) return null;
    N.ultima = hoje;
    const o = TO.mundo.torcida(a.id) || {nome:a.id}, P = {nome:o.nome};
    const texto = a.motivo === 'resgate'
      ? (a.material.tipo === 'bandeira'
          ? _t('Chefe, a {nome} tá com a nossa bandeira pendurada no armário da sede deles. Dá pra ir buscar: na marra, com o bonde, ou de madrugada, sem ninguém ver.', P)
          : _t('Chefe, a {nome} tá com a nossa faixa pendurada no armário da sede deles. Dá pra ir buscar: na marra, com o bonde, ou de madrugada, sem ninguém ver.', P))
      : a.motivo === 'revanche'
        ? _t('Chefe, foi a {nome} que roubou a nossa sede, e eles seguem rindo. Dá pra devolver o favor: invadir a sede deles, na marra ou de madrugada.', P)
        : _t('Chefe, a sede da {nome} tá dando mole: de madrugada fica um vigia só, cochilando. Tem material deles no armário e dinheiro no cofre.', P);
    return propor(E, {
      kind:'invasao-nossa', peso:'decisao', voz:'diretor', chave:`invasao-nossa|${hoje}|${a.id}`,
      texto, dados:{alvo:a.id, motivo:a.motivo},
      botoes:[
        {id:'planejar', rot:_t('Planejar a invasão'), acao:'invasao-nossa-planejar', nota:_t('agressiva ou furtiva, e quem vai')},
        {id:'nao', rot:_t('Deixar quieto'), acao:'invasao-nossa-nao', nota:_t('sem efeito')}
      ]
    });
  }
  /* o dia da resposta da investigação que demora (a rua, o olheiro) */
  function investigacaoDeHoje(E){
    const hoje = E.data.absoluto || 0;
    for(const r of (E.roubos || [])){
      const inv = r.investigacao;
      if(r.fim || !inv || inv.entregue || inv.ate > hoje) continue;
      return resultadoDoRoubo(E, r);
    }
    return null;
  }

  /* A BRIGA NA NOSSA FESTA (23/11/2026): no dia seguinte, a mensagem —
     de que lado a gente fica, cortar com as duas ou pagar a trégua */
  function mensagemBrigaNaFesta(E, b){
    const FA = TO.festaAniv, P = {a:b.agressora.nome, v:b.vitima.nome};
    return propor(E, {
      kind:'festa-briga', peso:'decisao', voz:'diretor',
      chave:`festa-briga|${E.data.ano}|${b.agressora.id}|${b.vitima.id}`,
      texto:_t('A {a} partiu pra cima da {v} na nossa festa. As duas são aliadas nossas e as duas cobram uma posição. O que a gente faz?', P),
      dados:{agressora:b.agressora, vitima:b.vitima},
      botoes:[
        {id:'lado-a', rot:_t('Ficar com a {a}', P), acao:'festa-briga', nota:_t('+10 com a {a} · −20 com a {v}', P)},
        {id:'lado-v', rot:_t('Ficar com a {v}', P), acao:'festa-briga', nota:_t('+10 com a {v} · −20 com a {a}', P)},
        {id:'cortar', rot:_t('Cortar com as duas'), acao:'festa-briga', nota:_t('−30 com cada uma')},
        {id:'tregua', rot:_t('Pagar a trégua'), acao:'festa-briga', nota:_t('{valor} · +25 entre elas e +3 com a gente', {valor:U.dinheiro(FA.TREGUA_CUSTO)})}
      ]
    });
  }
  /* a festa marcada pela tela do planejamento fecha a pauta do aniversário */
  function fecharPautaFesta(E, idItem, pv){
    const it = caixaReuniao(E).pauta.find(x=>x.id === idItem);
    if(!it || it.decidido) return {ok:false};
    it.decidido = {botao:'planejar', rot:_t('Festa marcada')};
    it.consequencia = _t('Festa marcada pro dia {d}: {artista}, ingresso a {preco}. Previsão de {n} pessoas. {custo} pagos agora.',
      {d:(it.dados || {}).dia || '', artista:pv.artista.nome, preco:U.dinheiro(pv.preco), n:U.numero(pv.publico), custo:U.dinheiro(-pv.custo)});
    return {ok:true, item:it};
  }
  /* o assalto feito pela tela fecha a pauta com o resultado dele */
  function fecharPautaAssalto(E, idItem, r){
    const it = caixaReuniao(E).pauta.find(x=>x.id === idItem);
    if(!it || it.decidido) return {ok:false};
    /* a operação marcada pela tela do planejamento */
    if(r && r.op){
      it.decidido = {botao:'ver', rot:_t('Assalto marcado')};
      it.consequencia = textoDaOperacao(r.op);
      return {ok:true};
    }
    /* a operação feita na hora (modo rápido): o texto do fim */
    if(r && r.texto != null){
      it.decidido = {botao:'ver', rot:_t('Assalto feito')};
      it.consequencia = r.texto;
      return {ok:true};
    }
    it.decidido = {botao:'ver', rot: r.caiu ? _t('Deu ruim') : _t('Assalto feito')};
    it.consequencia = r.caiu ? _tn(r.n, '{n} preso por {pena} dias — e o dinheiro ficou lá.',
                                        '{n} presos por {pena} dias — e o dinheiro ficou lá.', {pena:r.pena})
                             : _t('{valor} na conta.', {valor:U.dinheiro(r.valor)});
    return {ok:true};
  }

  /* a operação numa linha: o dia, o alvo, a equipe, o jeito e a hora */
  function textoDaOperacao(o){
    const A = TO.acoes, f = A.fichaDoAssalto(o.alvo, o.n, o.horario);
    if(!f) return '';
    return _t('Marcado pra {dia}, {data}: {alvo} · {n} membros · {jeito} · {hora}. Está no calendário.',
              {dia:_t(o.nomeDia || ''), data:o.dataTxt || '', alvo:_t(f.a.nome), n:o.n,
               jeito:_t((A.ABORDAGENS[o.abordagem] || A.ABORDAGENS.rapido).nome).toLowerCase(),
               hora:_t(f.H.nome).toLowerCase()});
  }

  /* O DIA DA OPERAÇÃO (pedido do dono, 30/09/2026): "OPERAÇÃO EM
     ANDAMENTO" — o alvo, a equipe, a recompensa potencial, a exposição
     e a suspeita (ainda zeradas: ela não começou) e o estado. No 2D o
     jogador comanda a equipe dentro da loja vista de cima (assalto2d.js); em qualquer um dá pra
     deixar a equipe fazer (a conta de acoes.js) ou cancelar. Dia de
     jogo ou de viagem empurra a operação pro próximo dia livre, como o
     bote. O cartão cai na hora marcada (abertura, tarde ou fechamento). */
  function assaltoDeHoje(E){
    if(TO.acoes.esfriarCalor) TO.acoes.esfriarCalor(E);
    const lista = E.assaltos || [];
    for(const o of lista){
      if(o.feito || o.cancelado || o.aberto || o.ano !== E.data.ano || o.semana !== E.data.semana || o.dia !== E.data.dia) continue;
      if(!diaComumFeed(E, E.data.dia)){
        const prox = proximoDiaLivre(E, o);
        if(prox){ Object.assign(o, prox); continue; }
      }
      const A = TO.acoes, f = A.fichaDoAssalto(o.alvo, o.n, o.horario);
      if(!f){ o.cancelado = true; continue; }
      const aptos = E.membros.filter(TO.membros.disponivel).length;
      if(aptos < o.n){
        o.cancelado = true;
        propor(E, {kind:'assalto', peso:'info', tipo:'ruim', voz:'diretor',
          texto:_t('A operação {local} caiu: faltou gente — só {n} disponíveis pra uma equipe de {m}.', {local:f.a.no, n:aptos, m:o.n})});
        continue;
      }
      o.aberto = true;
      const R = A.riscoDoAssalto(E, o);
      const botoes = [];
      botoes.push({id:'comandar', rot:_t('Comandar a equipe'), acao:'assalto-cena',
                   nota:_t('você leva a equipe pra dentro da loja')});
      botoes.push({id:'equipe', rot:_t('Deixar a equipe fazer'), acao:'assalto-simular',
                   nota:_t('risco {r} · a equipe se vira sem você', {r:A.rotuloDoRisco(R.policia).toLowerCase()})});
      botoes.push({id:'cancelar', rot:_t('Cancelar a operação'), acao:'assalto-cancelar', nota:_t('sem efeito')});
      propor(E, {
        kind:'assalto-dia', peso:'decisao', voz:'diretor', horaFixa:true, hora:f.H.hora,
        chave:`assalto|dia|${o.id}`,
        texto:_t('OPERAÇÃO EM ANDAMENTO — {alvo}. A equipe de {n} está no carro, na esquina: {jeito}, {quando}. Recompensa potencial de {valor}.',
                 {alvo:_t(f.a.nome), n:o.n, jeito:_t(A.ABORDAGENS[o.abordagem].nome).toLowerCase(),
                  quando:f.H.quando, valor:U.dinheiro(f.potencial)}),
        dados:{op:o.id, alvo:o.alvo, n:o.n, abordagem:o.abordagem, horario:o.horario, potencial:f.potencial},
        botoes
      });
    }
  }
  /* a operação do cartão de hoje */
  const operacaoDe = (E, m) => (E.assaltos || []).find(o=>o.id === (m && m.dados && m.dados.op)) || null;
  /* deixar a equipe fazer: a conta e o fim, na hora */
  function assaltoSimulado(E, o){
    const A = TO.acoes;
    const grupo = A.equipeDoAssalto(E, o);
    if(!grupo){ o.cancelado = true; return {texto:_t('Faltou gente: a operação caiu.')}; }
    const r = A.simularAssalto(E, o, grupo);
    return A.fecharAssalto(E, o, r) || {texto:''};
  }

  /* a mesa levanta: o que não foi decidido fica pra próxima */
  function fecharReuniao(E){
    const Rn = caixaReuniao(E);
    const feitos = Rn.pauta.filter(x=>x.decidido);
    Rn.pauta = Rn.pauta.filter(x=>!x.decidido);
    return {decididos: feitos.length, sobrou: Rn.pauta.length};
  }

  /* O CARTÃO DE SEGUNDA (pedido do dono, 10/09/2026): o planejamento
     da semana mora no feed, uma tela por semana, sempre na segunda. O
     cartão é DECISÃO quando há jogo nosso — o relógio espera o plano
     fechar, como esperava a caravana —, e informação na semana de
     folga. O conteúdo é montado pelo cartão, que lê a pauta de cada
     cidade na hora; aqui só se registra a semana. */
  function semanaDeHoje(E){
    if(E.data.dia !== 1) return;
    if(!E.temporada) return;
    const temJogo = !!E.proximoJogo;
    const cidades = [E.torcida.mapa].concat(
      ((E.patrimonio||{}).filiais||[]).map(f=>f.cidade));
    /* SEM JOGO NENHUM NA PRAÇA, NÃO HÁ CARTÃO (ordem do dono,
       11/09/2026): a semana de folga em que também não rola nada na
       sede nem nas subsedes não tem o que planejar — o cartão só
       dizia "nenhum jogo nesta praça na semana". */
    const temPauta = temJogo ||
      cidades.some(c => TO.praca.jogosDaPraca(E, E.data.semana, c).length);
    if(!temPauta) return;
    propor(E, {
      kind:'semana', voz:'diretor', peso: temJogo ? 'decisao' : 'info',
      chave:`semana|${E.data.ano}|${E.data.semana}`,
      texto: temJogo ? '' : _t('Semana de folga do time.'),
      dados:{cidades, semana:E.data.semana, ano:E.data.ano},
      botoes: temJogo
        ? [{id:'fechar', rot:_t('Fechar o planejamento'), acao:'fechar-semana'}]
        : null
    });
  }

  /* a lista de estimativas DAQUELE JOGO: as torcidas dos dois clubes
     que pisam na rua naquele dia */
  function estimativasDaRua(E, dia, jogo){
    const doJogo = jogo
      ? new Set([...M().torcidasDe(jogo.casa.id), ...M().torcidasDe(jogo.vis.id)]
                  .map(o=>o.id))
      : null;
    return TO.praca.naRuaEm(E, dia)
      .filter(b => !b.nossa)
      .filter(b => !doJogo || doJogo.has(b.id))
      .map(b => ({id:b.id, nome:b.nome, n:b.n,
                  faixa: PL().faixaDeEfetivo(E, b.n, b.id),
                  hostil: ehHostil(E, b.id)}));
  }

  const chaveDoJogoDaFilial = (cidade, semana, casa, vis) =>
    `sub|${cidade}|${semana}|${casa}|${vis}`;
  function chaveDoJogoDaPraca(E, j){
    const o = PL().outrosJogosNaCidade(E, E.data.semana)
      .find(x => x.casa.id === j.casa.id && x.vis.id === j.vis.id);
    return o ? o.chave : `${j.casa.id}|${j.vis.id}|${E.data.semana}`;
  }

  /* SITUAÇÃO 3 — nosso jogo fora: não há mais cartão nenhum. O
     `olheiroFora` dizia quem estava na pista de lá e o tamanho da
     caravana; o cartão de segunda já decide os dois, e o dono mandou
     tirar (11/09/2026). Quem quiser ver a pista de lá abre o cartão da
     semana, que lista as torcidas de cada jogo. */

  /* -------------------------------------------------------
     1b. A CAMPANA DO OLHEIRO (Inteligência — pedido do dono,
         24/08/2026). Com a diária paga no expediente, o
         olheiro tem 50% de chance de prever cada emboscada e
         ataque que vem (100% na campana dupla). O sorteio é
         por hash: a mesma fita nunca é re-sorteada, e a chave
         segura a mensagem de sair duas vezes. Os textos-base
         são do dono, palavra por palavra, com nome e praça
         entrando no lugar dos exemplos.
     ------------------------------------------------------- */
  function nivelDaCampana(E){
    const c = E.campana;
    if(!c) return 0;
    const abs = (E.data && E.data.absoluto) || 0;
    /* a diária cobre a viagem: o expediente não roda em dia de
       caravana nem de jogo, então o último pagamento vale 7 dias */
    if(abs - (c.pagoAbs || 0) > 7) return 0;
    return c.nivel || 0;
  }
  function avisoDoOlheiro(E, av){
    /* filial na praça é olheiro fixo (dono, 25/08/2026): com `forcar`
       o aviso sai SEMPRE, pago ou não o expediente de Inteligência */
    const nivel = av.forcar ? 2 : nivelDaCampana(E);
    if(!nivel) return;
    const chave = 'campana|' + av.chave;
    if(nivel < 2 && TO.mapa.hash(chave) % 2) return;   // 50% na simples
    const LUGAR = {concentracao:_t('na concentração'),
                   pista:_t('na pista a caminho do estádio')};
    const texto = av.alvo === 'emboscada'
      ? (av.chegada
         ? _t('Fala presida, me passaram a fita de que os caras da {nome} vai atacar a gente assim que chegarmos em {cidade}. Vale ficar de olho.',
              {nome:av.nome, cidade:av.cidade})
         : _t('Chefe, descobri que a {nome} vai atacar a gente quando passarmos por {cidade}. Bora se preparar pra esse ataque deles.',
              {nome:av.nome, cidade:av.cidade}))
      : av.alvo === 'bar'
      ? _t('Fala presida, me passaram a fita de que os caras da {nome} vai atacar o nosso bar hoje. Vale ficar de olho.',
           {nome:av.nome})
      : av.alvo === 'reuniao'
      ? _t('Fala presida, me passaram a fita de que os caras da {nome} vão pegar a reunião da Zona {zona} na praça hoje. Vale ficar de olho.',
           {nome:av.nome, zona:_t(av.zona || 'Sul')})
      : av.alvo === 'casa'
      ? _t('Fala presida, me passaram a fita de que os caras da {nome} vai dar o bote na resenha da Zona {zona} hoje, na casa de piscina. Vale ficar de olho.',
           {nome:av.nome, zona:av.zona || 'Sul'})
      : _t('Fala presida, me passaram a fita de que os caras da {nome} vai atacar a gente {lugar} no dia do jogo. Vale ficar de olho.',
           {nome:av.nome, lugar:LUGAR[av.alvo] || _t('na rua')});
    const cobranca = av.cobranca
      ? ' ' + _t('É cobrança: eles não engoliram a surra que levaram da gente.') : '';
    propor(E, {kind:'campana', peso:'info', tipo:'ruim', voz:'olheiro',
               chave, texto: texto + cobranca});
  }

  /* -------------------------------------------------------
     2. O DIA DA GUERRA — o ataque que o jogador marcou
     ------------------------------------------------------- */
  function guerraDeHoje(E){
    const p = PL().plano(E);
    const hoje = E.data.dia;
    const f = PL().efetivoDoAtaque(E);
    /* a mochila leva o estoque inteiro (`bombasDaCena`): o cartão dizia "0 bombas" e a briga abria com 4 */
    const bombas = Math.max(p.bombas || 0, (E.estoque || {}).bombas || 0);
    const nota = _tn(bombas, '{vao} dos nossos · {n} bomba', '{vao} dos nossos · {n} bombas', {vao:f.vao});

    /* O DIA DO NOSSO JOGO É DO ITINERÁRIO (régua do dono, 20/08/2026).
       A investida que o planejamento marcou não vira mais um cartão
       solto no feed: ela aparece como PARADA da linha do dia, no ponto
       combinado (concentração, pista ou arredores), e abre a mesma
       cena de lá. As investidas nos OUTROS jogos da praça continuam
       aqui embaixo, que essas não são do nosso dia. */
    /* ataque marcado num jogo alheio da praça */
    for(const og of PL().outrosJogosNaCidade(E, E.data.semana)){
      if((og.dia||6) !== hoje) continue;
      const inv = PL().investidaDe(E, og.chave);
      if(!inv || !inv.alvo || inv.jogada) continue;
      const o = M().torcida(inv.alvo);
      const chave = `guerra|${E.data.ano}|${E.data.semana}|praca|${og.chave}`;
      /* o lugar é o mesmo que `encontroDaPraca` abre (02/10/2026) */
      const lg = TO.praca.lugarPlanejado(E, TO.mapa.modelo(E),
        {alvo: inv.como === 'ida' ? (inv.olheiro || 'praca') : 'arredores'}) || {};
      const pv = o ? previaDaBriga(E, {torcidaId:o.id, atacamos:true,
        local:{cena:lg.local || 'rua', bairro:lg.bairro || '', cidade:E.torcida.mapa}}) : {};
      propor(E, {
        kind:'guerra', peso:'decisao', chave, voz:'diretor', tipo:'ruim',
        texto:_t('Hoje é o dia. A {nome} vai estar na praça pro {casa} × {vis}, e a gente vai pra cima.',
                 {nome:o?o.nome:'', casa:og.casa.nome, vis:og.vis.nome}) + noBairro(pv),
        dados:{tipo:'praca', chaveJogo:og.chave, dia:og.dia, nota},
        botoes:[{id:'guerra', rot:_t('Ir pra Guerra'), acao:'cena-guerra',
                 args:{tipo:'praca', chaveJogo:og.chave, dia:og.dia},
                 nota: comDominio(nota + ' · ' + _t('a briga vale até ±20 de prestígio'), pv.linha)}]
      });
    }
  }

  /* -------------------------------------------------------
     A FESTA NO PREJUÍZO (dono, 13/11/2026: "se as festas na sede estão
     dando prejuízo, deve aparecer a mensagem da diretoria dizendo isso,
     pra ajudar o jogador a entender porque o caixa tá ficando no
     vermelho"). O expediente já nasce com duas festas por dia; quando
     as últimas festas (pelo menos 6) somam prejuízo de R$ 200 ou mais (ou
     qualquer prejuízo com o caixa no vermelho), a diretoria
     explica: quanto saiu, quanto entrou, quantos foram e quantos
     precisam ir pra festa se pagar — e oferece trocar o turno. Avisa de
     novo só depois de 21 dias, e só se o prejuízo continua.
     ------------------------------------------------------- */
  /* O CAIXA CHEIO VIRA SUGESTÃO DE COMPRA (dono, 18/11/2026: "Quando a
     torcida acumular dinheiro deve aparecer uma mensagem sugerindo
     comprar alguma coisa e na mensagem o botão de ir pra loja"). Depois
     do primeiro jogo, em dia comum, no máximo uma a cada 30 dias: com o
     caixa de R$ 15 mil pra cima, o diretor aponta a compra de estrutura
     que cabe no caixa sem mexer na reserva (quatro semanas de despesa,
     no mínimo R$ 5 mil) — a sede primeiro, depois bar e loja, a frota,
     a subsede e o pessoal; dentro da mesma natureza, a mais cara que
     cabe. O botão leva pra loja, já na seção da compra. */
  const NAT_DA_SUGESTAO = ['sede', 'pontos', 'frota', 'filiais', 'pessoal'];
  function sugestaoDeCompraHoje(E){
    if(E.estreou === false || !TO.patrimonio || !TO.patrimonio.opcoes) return null;
    if(!diaComumFeed(E, E.data.dia)) return null;
    const hoje = E.data.absoluto || 0;
    if(hoje - (E.avisoCompra != null ? E.avisoCompra : -999) < 30) return null;
    const caixa = E.dinheiro || 0;
    if(caixa < 15000) return null;
    const semana = (E.ultimaSemana && E.ultimaSemana.despesa) || 0;
    const reserva = Math.max(5000, Math.round(semana * 4));
    let ops = [];
    try{ ops = TO.patrimonio.opcoes(E) || []; }catch(_){ return null; }
    const cabe = ops.filter(o => NAT_DA_SUGESTAO.includes(o.natureza) && !o.trava && o.custo > 0 && o.custo <= caixa - reserva);
    if(!cabe.length) return null;
    cabe.sort((a, b) => NAT_DA_SUGESTAO.indexOf(a.natureza) - NAT_DA_SUGESTAO.indexOf(b.natureza) || b.custo - a.custo);
    const o = cabe[0];
    E.avisoCompra = hoje;
    const item = String(o.rot || '');
    return propor(E, {
      kind:'compra', peso:'info', voz:'diretor', tipo:'bom',
      chave:`compra|${hoje}`,
      texto:_t('Chefe, o caixa tá em {caixa} e o dinheiro tá parado. Dá pra investir: {item} sai por {custo} e ainda sobra {sobra} pro dia a dia.',
               {caixa:U.dinheiro(caixa), item: item.charAt(0).toLowerCase() + item.slice(1), custo:U.dinheiro(o.custo), sobra:U.dinheiro(caixa - o.custo)}),
      dados:{item:o.id, custo:o.custo, natureza:o.natureza},
      links:[{rot:_t('Ir pra loja'), botao:true, nota:o.nota ? String(o.nota).split(' · ')[0] : undefined,
              acao:'painel', args:{pagina:'financeiro', sub:'loja', secao:o.natureza}}]
    });
  }

  /* O FECHAMENTO DO MÊS NO FEED (dono, 18/11/2026: "Faça uma mensagem
     breve do resumo financeiro do último mês com um design condizente
     com o visual atual do jogo"). Quando o mês fecha (`fecharMes`, no
     fim da última semana dele), sai uma mensagem curta do tesoureiro
     com o cartão do mês: receitas, despesas e o saldo, a maior entrada
     e a maior saída, e o caixa de antes e de agora. O botão abre o
     Financeiro. Só o fechamento novo: um save antigo não recebe o mês
     que já passou. */
  function fechamentoDoMesHoje(E){
    const r = E.ultimoFechamento;
    if(!r || !r.mensal) return null;
    const chave = `mes-fin|${r.ano}|${r.semanaAte}`;
    if(E.fechamentoAvisado === chave) return null;
    E.fechamentoAvisado = chave;
    const semAbs = (E.data.ano - r.ano) * 52 + E.data.semana - r.semanaAte;
    if(semAbs > 1) return null;
    const mes = MESES[TO.estado.dataDaSemana(r.ano, r.semanaAte, 4).getMonth()];
    const rec = (r.receitas || [])[0], des = (r.despesas || [])[0];
    return propor(E, {
      kind:'mes-financeiro', peso:'info', voz:'diretor', tipo: r.saldo >= 0 ? 'bom' : 'ruim',
      chave,
      texto: r.saldo >= 0
        ? _t('Fechou {mes}: o mês deu {saldo} de lucro.', {mes, saldo:U.dinheiro(r.saldo)})
        : _t('Fechou {mes}: o mês deu {saldo} de prejuízo.', {mes, saldo:U.dinheiro(-r.saldo)}),
      dados:{mes, receita:r.receita, despesa:r.despesa, saldo:r.saldo,
             caixaAntes:r.caixaAntes, caixaDepois:r.caixaDepois,
             maiorReceita: rec ? {rot:rec.rot, v:rec.v} : null,
             maiorDespesa: des ? {rot:des.rot, v:des.v} : null},
      links:[{rot:_t('Ver o financeiro'), acao:'painel', args:{pagina:'financeiro', sub:'resumo'}}]
    });
  }

  function festaNoPrejuizoHoje(E){
    const exp = E.expediente || {};
    const turnos = ['manha', 'tarde', 'noite'].filter(t => exp[t] === 'festa').length;
    if(!turnos) return null;
    const hist = (E.acoes && E.acoes.festas) || [];
    if(hist.length < 6) return null;
    const hoje = E.data.absoluto || 0;
    if(hoje - (E.avisoFesta || -999) < 21) return null;
    const ult = hist.slice(-Math.min(hist.length, 6 * turnos));
    const gasto = ult.reduce((a, f) => a + f.custo, 0);
    const entrou = ult.reduce((a, f) => a + f.receita, 0);
    const saldo = entrou - gasto;
    /* prejuízo miúdo com o caixa no azul não vale parar o dia: só a partir
       de R$ 200, ou qualquer prejuízo com o caixa já no vermelho */
    if(saldo >= 0 || (saldo > -200 && E.dinheiro >= 0)) return null;
    E.avisoFesta = hoje;
    const publico = Math.round(ult.reduce((a, f) => a + f.publico, 0) / ult.length);
    const nivel = (E.torcida && E.torcida.sedeNivel) || 1;
    const piso = TO.financeiro.pisoDaFesta ? TO.financeiro.pisoDaFesta(nivel) : null;
    return propor(E, {
      kind:'festa-prejuizo', peso:'decisao', voz:'diretor', tipo:'ruim',
      chave:`festa-prejuizo|${hoje}`,
      texto:_tn(ult.length,
        'Chefe, a festa na sede tá dando prejuízo. Na última festa gastamos {gasto} e entraram {entrou}: {saldo} no caixa. Vieram uns {publico} por noite, e pra festa se pagar precisa de uns {piso}. É por isso que o caixa tá descendo.',
        'Chefe, as festas na sede estão dando prejuízo. Nas últimas {n} festas gastamos {gasto} e entraram {entrou}: {saldo} no caixa. Vêm uns {publico} por noite, e pra festa se pagar precisa de uns {piso}. É por isso que o caixa tá descendo.',
        {n:ult.length, gasto:U.dinheiro(gasto), entrou:U.dinheiro(entrou), saldo:U.dinheiro(saldo),
         publico, piso: piso != null ? piso : '—'}),
      dados:{gasto, entrou, saldo, publico, piso, festas:ult.length},
      botoes:[{id:'expediente', rot:_t('Mudar o Expediente'), acao:'painel-expediente',
               nota:_t('trocar a festa por outra ação no turno')},
              {id:'manter', rot:_t('Manter as festas'), acao:'ciente',
               nota:_t('o prejuízo continua saindo do caixa')}]
    });
  }

  /* -------------------------------------------------------
     2b. A DIRETORIA PERGUNTA NOS OUTROS JOGOS DA CIDADE
        (dono, 13/11/2026: "Em outros jogos da cidade só podemos atacar
        se a relação for alta e deve haver a mensagem da diretoria
        perguntando se podemos atacar"). Na véspera de cada jogo de
        outros clubes na nossa praça, se vem torcida com quem a relação
        está de −55 pra baixo (guerra aberta), a diretoria pergunta.
        Sim marca a investida (o dia do jogo traz o "Ir pra Guerra");
        não deixa passar. Uma pergunta por jogo, a pior relação primeiro.
     ------------------------------------------------------- */
  function investidaDaCidadeHoje(E){
    const hoje = E.data.dia;
    for(const og of PL().outrosJogosNaCidade(E, E.data.semana)){
      const dia = og.dia || 6;
      if(Math.max(1, dia - 1) !== hoje || dia < hoje) continue;
      const inv = PL().investidaDe(E, og.chave);
      if(inv && (inv.alvo || inv.jogada)) continue;
      const alvos = og.visitantes
        .filter(v => !v.aliada && !(M().saoIrmas && M().saoIrmas(E.torcida.id, v.id)) &&
                     !(TO.relacoes.emTregua && TO.relacoes.emTregua(E, v.id)) &&
                     TO.relacoes.nivel(E, v.id) <= PL().RELACAO_QUENTE &&
                     TO.relacoes.disponiveisIA(E, v.id) > 0)
        .sort((a, b) => TO.relacoes.nivel(E, a.id) - TO.relacoes.nivel(E, b.id));
      if(!alvos.length) continue;
      const alvo = alvos[0], rel = Math.round(TO.relacoes.nivel(E, alvo.id));
      /* (a torcida que é da nossa cidade não "vem pra cá": ela já está aqui — o dono, 23/11/2026, com a Falange Coral no
         Ceará × Ferroviário) */
      const daqui = ((M().torcida(alvo.id) || alvo.torcida || {}).mapa) === E.torcida.mapa;
      const P0 = {nome:alvo.torcida.nome, dia:NO_DIA[dia] || NO_DIA[6], casa:og.casa.nome, vis:og.vis.nome, comp:pelaComp(og.comp), rel};
      propor(E, {
        kind:'investida-cidade', peso:'decisao', voz:'diretor', tipo:'ruim',
        chave:`investida-cidade|${E.data.ano}|${E.data.semana}|${og.chave}`,
        texto: daqui
          ? _t('Chefe, a {nome} vai estar na rua {dia} pro {casa} × {vis}{comp}. A gente tá em guerra com eles (relação {rel}). Podemos ir pra cima?', P0)
          : _t('Chefe, a {nome} vem pra cá {dia} pro {casa} × {vis}{comp}. A gente tá em guerra com eles (relação {rel}). Podemos ir pra cima?', P0),
        dados:{chaveJogo:og.chave, alvo:alvo.id, dia},
        botoes:[{id:'atacar', rot:_t('Pode atacar'), acao:'investida-cidade',
                 args:{chaveJogo:og.chave, alvo:alvo.id},
                 nota:_t('no dia do jogo o bonde vai até eles nos arredores')},
                {id:'passar', rot:_t('Deixa passar'), acao:'paz-praca',
                 args:{chaveJogo:og.chave}, nota:_t('nada muda')}]
      });
    }
  }

  /* -------------------------------------------------------
     3. O ATAQUE SOFRIDO — bar/loja em dia comum, concentração
        em dia de jogo em casa, pista a caminho do estádio,
        estrada na caravana.
     ------------------------------------------------------- */
  const SOFRIDO = {
    bar:          {texto:o=>_t('Invadiram nosso bar! A {nome} tá na porta quebrando tudo.', {nome:o}),
                   brigar:_t('Descer pra briga'), fugir:_t('Deixar quebrarem')},
    concentracao: {texto:o=>_t('A {nome} caiu em cima da nossa concentração antes do jogo!', {nome:o}),
                   brigar:_t('Pra cima deles'), fugir:_t('Recuar pra sede')},
    pista:        {texto:o=>_t('A {nome} fechou a gente na pista, a caminho do estádio!', {nome:o}),
                   brigar:_t('Pra cima deles'), fugir:_t('Furar e seguir pro jogo')},
    emboscada:    {texto:o=>_t('Pegaram a caravana na estrada. A {nome} fechou a pista.', {nome:o}),
                   brigar:_t('Descer pra treta'), fugir:_t('Mandar seguir viagem')},
    casa:         {texto:(o,a)=>_t('A {nome} tá invadindo a resenha da Zona {zona} na casa de piscina! Querem levar a nossa faixa.',
                                   {nome:o, zona:(a&&a.zona)||'Sul'}),
                   brigar:_t('Segurar a casa'), fugir:_t('Largar a resenha')},
    /* a reunião da zona na praça (01/10/2026) */
    reuniao:      {texto:(o,a)=>a && a.bairro
                     ? _t('A {nome} chegou na praça de {bairro} em cima da reunião da Zona {zona}! Querem o bairro.',
                          {nome:o, zona:_t(a.zona || 'Sul'), bairro:a.bairro})
                     : _t('A {nome} chegou na praça em cima da reunião da Zona {zona}!',
                          {nome:o, zona:_t((a&&a.zona)||'Sul')}),
                   brigar:_t('Segurar a roda'), fugir:_t('Desfazer a reunião')},
    /* a nossa subsede de outra cidade (11/10/2026) */
    subsede:      {texto:(o,a)=>_t('Invadiram a nossa subsede de {cidade}! A {nome} tá na porta, e lá só tem o nosso núcleo.',
                                   {nome:o, cidade:(a && a.cidadeNome) || ''}),
                   brigar:_t('Segurar a subsede'), fugir:_t('Largar a subsede')}
  };

  function ataqueSofridoHoje(E){
    const a = TO.relacoes.ataqueDeHoje(E);
    if(!a || a.avisado) return;
    /* concentração, pista e estrada acontecem DENTRO do itinerário do
       dia de jogo (régua do dono, 20/08/2026) — o feed não pergunta
       duas vezes. O ataque ao BAR continua aqui: é de dia comum. */
    if(a.alvo === 'concentracao' || a.alvo === 'pista' ||
       a.alvo === 'emboscada') return;
    a.avisado = true;
    const cfg = SOFRIDO[a.alvo] || SOFRIDO.bar;
    const chave = `sofrido|${E.data.ano}|${E.data.semana}|${a.torcida}|${a.alvo}`;
    /* o bairro: o que o ataque marcou (a reunião, a casa), senão o do
       bar que eles vão quebrar — o mesmo que `fecharDefesa` usa */
    const barAlvo = a.alvo === 'bar' && TO.financeiro && TO.financeiro.barMaisVisado
      ? TO.financeiro.barMaisVisado((E.patrimonio || {}).bares) : null;
    const pv = previaDaBriga(E, {torcidaId:a.torcida, atacamos:false, tipoDefesa:a.alvo,
      local:{cena:a.cena || a.alvo, bairro:a.bairro || (barAlvo && barAlvo.bairro) || '', cidade:a.mapa || null}});
    propor(E, {
      kind:'sofrido', peso:'decisao', chave, voz:'diretor', tipo:'ruim',
      texto: cfg.texto(a.nome, a) + (a.alvo === 'reuniao' && a.bairro ? '' : noBairro(pv)),
      dados:{torcida:a.torcida, alvo:a.alvo, cena:a.cena},
      botoes:[
        {id:'brigar', rot:cfg.brigar, acao:'cena-defesa',
         nota:comDominio(_t('Segurando, Moral +7,5 · Prestígio +3,5; perdendo, Moral −15 · Prestígio −3,5'), pv.linha)},
        {id:'fugir',  rot:cfg.fugir,  acao:'fugir-defesa',
         /* (o texto acompanha `fecharDefesa`: moral −3 e prestígio −0,7 no indicador de 0 a 20, que a tela mostra ×5, e
            `REL.defesaPerdida`; no bar, 60 por cabeça até 40 + 22% do caixa, menos o que o galpão e o cofre seguram) */
         nota:_t('ninguém desce: Moral −15 · Prestígio −3,5 · Relação −13')+
              (a.alvo === 'bar' ? ' · ' + _t('levam até R$ 2.400 da gaveta + 22% do caixa') : '')}
      ]
    });
  }

  /* =======================================================
     AS BRIGAS DE BAIRRO (pedido do dono, 15/10/2026)
     "Chefe, os caras da Cearamor do Antônio Bezerra tão fazendo uma
     reunião na praça, dá pra gente chegar pra acabar com isso. Ganhar
     essa luta aumenta nossos pontos de domínio e nos ajuda a tomar o
     bairro pra gente." No lugar da treta apostada e da LNT, por mês:
       · 1 CHANCE NOSSA: a dona de um bairro da cidade que não é aliada
         nem irmã (filial de fora conta) — a reunião dela na praça (o
         campo), a turma vendo o jogo do clube dela (o galpão, só no dia
         em que o clube dela joga fora) ou os de bobeira (o beco).
         Deixar quieto não custa nada;
       · 2 ATAQUES CONTRA NÓS, num bairro nosso (sem bairro nosso, o da
         sede): a reunião nossa na praça ou os nossos de bobeira. Ninguém
         descer dá 1 ponto ali pra eles e custa o de sempre (Moral −3 ·
         Prestígio −3,5 · Relação −6).
     O alvo é sempre a DONA do bairro. Quem defende é quem mora ali
     (até 15; no beco, 7) e quem ataca traz até 20 (no beco, 7). Os dias
     saem no começo do mês; caiu em dia de jogo ou de caravana, espera o
     próximo dia comum.
     ======================================================= */
  const CENA_BAIRRO = {praca:'treta-campo', jogo:'treta-galpao', bobeira:'treta-beco'};
  /* A CENA PELA CLASSE DO BAIRRO (fotos do dono, 15/10/2026): uma ou
     duas por classe e situação (img/cenas/PROMPT-BAIRRO.md). Favela e
     Classe Baixa dividem as populares. Com duas, o bairro fixa qual abre
     (o mesmo bairro, sempre o mesmo cenário). Cena que não existir
     (foto que não chegou) cai na de antes. */
  const CENAS_POR_CLASSE = {
    popular: {praca:['bairro-f4'], jogo:['bairro-f2'], bobeira:['bairro-f3']},
    media:   {praca:['bairro-m1', 'bairro-m2'], jogo:['bairro-m3'], bobeira:['bairro-m1-rua']},
    nobre:   {praca:['bairro-n1', 'bairro-n3'], jogo:['bairro-n3-bar'], bobeira:['bairro-n2']}
  };
  function cenaDoBairro(cid, bid, tipo){
    tipo = CENA_BAIRRO[tipo] ? tipo : 'praca';
    const b = TO.dominio && TO.dominio.bairro ? TO.dominio.bairro(cid, bid) : null;
    const c = String((b && b.classe) || '');
    const grupo = c === 'Nobre' ? 'nobre' : c === 'Classe Média' ? 'media' : c ? 'popular' : null;
    const C = (TO.dados && TO.dados.cenas) || {};
    /* A PRAIA E O METRÔ (28/12/2026): numa cidade de praia, um bairro em cada três faz a reunião na areia; numa que tem metrô, outro terço
       junta a turma na estação. As duas só existem em 3D (as variações entram com o palco): sem ele, a cena de sempre */
    const cd = M().cidade(cid) || {}, terco = TO.mapa.hash(`cenaPraiaMetro|${cid}|${bid}`) % 3;
    if(terco === 0 && tipo === 'praca' && cd.temPraia && C['bairro-praia-a']) return 'bairro-praia';
    if(terco === 1 && tipo !== 'jogo' && cd.temMetro && C['bairro-metro-a']) return 'bairro-metro';
    const lista = grupo ? CENAS_POR_CLASSE[grupo][tipo].filter(id => C[id]) : [];
    if(!lista.length) return CENA_BAIRRO[tipo];
    return lista[TO.mapa.hash(`cenaBairro|${cid}|${bid}`) % lista.length];
  }
  /* "no Antônio Bezerra", "na Maraponga": a primeira palavra terminada
     em "a" é feminina (a régua do cartaz) */
  const noBairroNome = b => /a$/i.test(String(b || '').trim().split(/\s+/)[0] || '')
    ? _t('na {bairro}', {bairro:b}) : _t('no {bairro}', {bairro:b});
  function planoDosBairros(E){
    const mes = `${E.data.ano}|${mesDe(E)}`;
    const P = E.bairrosMes;
    if(P && P.mes === mes) return P;
    const H = TO.mapa.hash, hoje = dataDeHoje(E);
    const ultimo = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0).getDate();
    const dias = [];
    for(let d = hoje.getDate(); d <= ultimo; d++) dias.push(d);
    const pega = (k, longe) => {
      for(let t = 0; t < 40; t++){
        const d = dias[H(`${E.semente}|bairros|${mes}|${k}|${t}`) % dias.length];
        if(!longe.some(x => Math.abs(x - d) < 3)) return d;
      }
      return dias[H(`${E.semente}|bairros|${mes}|${k}`) % dias.length];
    };
    const usados = [];
    const nossa = pega('nossa', usados); usados.push(nossa);
    const c1 = pega('contra1', usados);
    /* (um ataque contra nós por mês desde 18/11/2026: eram dois, quando
       havia também o "de bobeira" e a barra de domínio pra defender) */
    E.bairrosMes = {mes, vez:[{q:'nossa', dia:nossa}, {q:'contra', dia:c1}]};
    return E.bairrosMes;
  }
  /* o clube da torcida joga fora HOJE? */
  function jogaForaHoje(E, tid){
    const o = M().torcida(tid);
    if(!o || !o.clubeId || !TO.competicoes || !TO.competicoes.agendaDoClube) return false;
    return TO.competicoes.agendaDoClube(E, o.clubeId).some(j => j.semana === E.data.semana && j.dia === E.data.dia && j.casa === false);
  }
  /* A REUNIÃO E O BAR, SEM DOMÍNIO (dono, 18/11/2026: "vamos voltar a
     adicionar no feed o ataque à reunião e o ataque ao bar", e o domínio
     sai do jogo por enquanto). As brigas de bairro voltam ao feed só nos
     dois jeitos que ele pediu, e sem ponto de bairro nenhum:
       · A NOSSA CHANCE (1 por mês): a reunião deles na praça, ou a turma
         deles no bar — vendo o jogo do clube quando ele joga fora hoje,
         de resenha nos outros dias;
       · CONTRA NÓS (1 por mês): a nossa reunião na praça.
     O lado atacado é uma torcida da cidade que não é aliada nem irmã
     (sem trégua e com gente de pé), a pior relação primeiro, com rival
     declarada na frente; o hash do dia escolhe entre as três piores. O
     bairro é um dos três em que mais mora gente do lado atacado. Quem
     defende é quem mora ali (até 15) e quem ataca traz até 60% a mais. */
  function hostisNaCidade(E, cid){
    const D = TO.dominio, meu = E.torcida.id;
    return D.torcidasDaCidade(cid).map(o => o.id).filter(t => {
      const o = M().torcida(t);
      return t !== meu && o && !o.incompleta && !D.amigas(E, meu, t) &&
        !(TO.relacoes.emTregua && TO.relacoes.emTregua(E, t)) &&
        (TO.elenco ? TO.elenco.maisFortes(E, t, cid, 3).length >= 2 : true);
    });
  }
  function escolherRival(E, cid, ch){
    const D = TO.dominio, meu = E.torcida.id, H = TO.mapa.hash;
    const ids = hostisNaCidade(E, cid);
    if(!ids.length) return null;
    const nota = t => -TO.relacoes.nivel(E, t) / 20 + (D.rivais(E, meu, t) ? 3 : 0) +
      Math.min(3, D.membrosDe(E, t) / 100) + (H(`rival|${ch}|${t}`) % 100) / 40;
    const ord = ids.sort((x, y) => nota(y) - nota(x));
    return ord[H(`rival|${ch}`) % Math.min(3, ord.length)];
  }
  /* o bairro: um dos três em que mais mora gente da torcida (sem
     ninguém listado, o da sede dela) */
  function bairroDaTurma(E, tid, cid, ch){
    const D = TO.dominio, EL = TO.elenco, meu = E.torcida.id;
    let lista = [];
    if(EL){
      if(tid === meu){ EL.garantirNossos(E); lista = (E.membros || []).filter(m => !m.filial); }
      else lista = EL.fila(E, tid, cid) || [];
    }
    const conta = {};
    for(const m of lista) if(m.bairro) conta[m.bairro] = (conta[m.bairro] || 0) + 1;
    const top = Object.keys(conta).sort((a, b) => conta[b] - conta[a] || (a < b ? -1 : 1)).slice(0, 3);
    const bid = top.length ? top[TO.mapa.hash(`turma|${ch}|${tid}`) % top.length] : ((D.sedeDe(tid, cid) || {}).id);
    const b = bid && D.bairro(cid, bid);
    return b ? {id:b.id, nome:b.nome} : null;
  }
  function bairroDeHoje(E){
    if(!TO.dominio || !TO.elenco || !E.torcida) return;
    const P = planoDosBairros(E);
    const hoje = dataDeHoje(E).getDate();
    const vez = P.vez.find(v => !v.feito && v.dia <= hoje);
    if(!vez) return;
    if(!diaComumFeed(E, E.data.dia)) return;        // dia de jogo ou caravana: espera
    vez.feito = true;
    const H = TO.mapa.hash, ch = `${E.data.ano}|${E.data.semana}|${E.data.dia}`, cid = E.torcida.mapa;
    const nossa = vez.q === 'nossa';
    const rival = escolherRival(E, cid, ch + '|' + vez.q);
    if(!rival) return;
    const b = bairroDaTurma(E, nossa ? rival : E.torcida.id, cid, ch);
    if(!b) return;
    const nome = TO.elenco.nomeNaCidade(rival, cid);
    if(nossa){
      const tipo = jogaForaHoje(E, rival) ? 'jogo' : H(`tipo|${ch}`) % 5 < 3 ? 'praca' : 'bar';
      const local = cenaDoBairro(cid, b.id, tipo === 'bar' ? 'jogo' : tipo);
      const mor = TO.elenco.noBairro(E, rival, cid, b.id, 15).length;
      const P2 = {nome, noBairro:noBairroNome(b.nome), lugar:nomeDaCena(local)};
      const texto = tipo === 'praca'
          ? _t('Chefe, os caras da {nome} tão fazendo uma reunião {lugar} {noBairro}. Dá pra gente chegar e acabar com isso.', P2)
        : tipo === 'jogo'
          ? _t('Chefe, o pessoal da {nome} se juntou {lugar} {noBairro} pra assistir o jogo deles. Bora dar o bote?', P2)
          : _t('Chefe, a turma da {nome} tá de resenha {lugar} {noBairro}. Bora dar o bote no bar?', P2);
      const ate = TO.elenco.ataqueContra(mor);
      return propor(E, {
        kind:'bairro', peso:'decisao', voz:'diretor', tipo:'neutro',
        chave:`bairro|nosso|${ch}`, texto,
        dados:{tipo: tipo === 'bar' ? 'jogo' : tipo, rival, nome, bairro:b.nome, bairroId:b.id, cid, atacamos:true},
        botoes:[
          {id:'ir', rot:_t('Ir pra cima'), acao:'cena-bairro',
           nota:_t('Até {a} nossos contra os {n} que estão ali · vencendo, Prestígio +4 · Moral +4 · Relação −10', {a:ate, n:mor})},
          {id:'nada', rot:_t('Deixar quieto'), acao:'nada', nota:_t('nada muda')}]
      });
    }
    const local = cenaDoBairro(cid, b.id, 'praca');
    const mor = TO.elenco.noBairro(E, E.torcida.id, cid, b.id, 15).length;
    const P2 = {nome, noBairro:noBairroNome(b.nome), lugar:nomeDaCena(local)};
    return propor(E, {
      kind:'bairro', peso:'decisao', voz:'diretor', tipo:'ruim',
      chave:`bairro|contra|${ch}`,
      texto:_t('Chefe, a gente tava fazendo uma reunião {lugar} {noBairro} e uns membros da {nome} desceram pra cima! Bora segurar?', P2),
      dados:{tipo:'praca', rival, nome, bairro:b.nome, bairroId:b.id, cid, atacamos:false},
      botoes:[
        {id:'descer', rot:_t('Abrir a cena'), acao:'cena-bairro',
         nota:_t('Os {n} nossos que estão na reunião contra até {a} deles · segurando, Prestígio +4 · Moral +4 · Relação −10', {n:mor, a:TO.elenco.ataqueContra(mor)})},
        {id:'ninguem', rot:_t('Ninguém desce'), acao:'bairro-ninguem',
         nota:_t('Moral −3 · Prestígio −3,5 · Relação −6')}]
    });
  }

  /* -------------------------------------------------------
     3b. O CALENDÁRIO DO TRIMESTRE — a treta marcada em rua e
         o ataque ao bar, nas doses do dono: a cada 13 semanas,
         2 a 4 tretas e 1 a 2 ataques, sempre em dia comum.
         Texto da treta aprovado pelo dono.
     ------------------------------------------------------- */
  function eventoDoTrimestreHoje(E){
    const ev = TO.relacoes.eventoDeHoje(E);
    if(!ev || ev.tipo === 'treta') return;
    /* a treta sorteia entre TODAS as hostis da praça, nanica incluída
       (decisão do dono, 17/08/2026) — os efetivos são idênticos, então
       tamanho não desequilibra; o bar continua vindo da maior rival */
    const rival = TO.relacoes.rivalDaPraca(E,
      ev.tipo === 'treta' ? ev.chave : null);
    if(!rival) return;
    /* o ataque é iniciativa dela: se já desistiu de vir atrás da gente
       (três tentativas sem dar certo), o bar e a casa ficam em paz */
    if(ev.tipo !== 'treta' && TO.relacoes.desistiu(E, rival.id, E.torcida.id)) return;
    /* em trégua ela não vem no bar nem na casa (paridade, 12/10/2026) */
    if(ev.tipo !== 'treta' && TO.relacoes.emTregua && TO.relacoes.emTregua(E, rival.id)) return;

    if(ev.tipo === 'bar' || ev.tipo === 'casa'){
      /* o ataque ao bar entra pelo caminho de sempre: marca o ataque e
         a convocação de defesa monta a mensagem. A CASA DE PISCINA
         (dono, 21/09/2026) entra pela mesma porta: é a resenha de uma
         zona nossa que eles invadem, atrás da nossa faixa — e sem
         faixa nem bandeira estendida não há resenha pra invadir. */
      const casa = ev.tipo === 'casa';
      if(casa){
        const PAT = TO.patrimonio;
        if(!PAT.faixasDe(E).nossas.length && !PAT.bandeirasDe(E).nossas.length) return;
      }
      /* SEM BAR NÃO HÁ ATAQUE AO BAR (o dono, 29/09/2026: "Torcidas que
         ainda não tem bar não dá pra atacar assim"): a torcida que ainda
         não comprou o dela passa o trimestre sem essa visita */
      else if(TO.acoes.temBar && !TO.acoes.temBar(E, E.torcida.id)) return;
      const zonas = M().ZONAS || ['Norte','Sul','Leste','Oeste'];
      const zona = casa ? zonas[TO.mapa.hash(ev.chave + '|z') % zonas.length] : null;
      if(E.ataqueMarcado && !E.ataqueMarcado.resolvido &&
         E.ataqueMarcado.semana === E.data.semana) return;
      /* ataque de nanica não existe (decisão do dono, 17/08/2026): se
         nem a maior rival da praça tem metade do nosso efetivo, o bar
         fica em paz neste trimestre — melhor sem cena do que uma cena
         que acaba com eles correndo na largada */
      /* de pé, sem ferido nem preso, dos dois lados (dono, 27/08/2026) */
      const vivoR = TO.relacoes.disponiveisIA(E, rival.id);
      if(vivoR < TO.membros.aptosParaOEstadio(E).length * 0.5) return;
      /* A CASA TEM ENDEREÇO (02/10/2026): o bairro da zona em que a gente
         é mais forte — é lá que a resenha acontece, e é lá que a barra mexe */
      let bairroCasa = '';
      if(casa && TO.dominio){
        const bs = TO.dominio.bairros(E, E.torcida.mapa).filter(x => x.zona === zona);
        const parte = x => ((x.partes || []).find(p => p.t === E.torcida.id) || {}).v || 0;
        const o = bs.sort((x, y) => parte(y) - parte(x) || (x.id < y.id ? -1 : 1))[0];
        if(o) bairroCasa = o.nome;
      }
      E.ataqueMarcado = {torcida:rival.id, nome:rival.nome,
                         alvo: casa ? 'casa' : 'bar', bairro: bairroCasa || undefined,
                         cena: casa ? 'casa-piscina' : 'bar', zona,
                         ano:E.data.ano, semana:E.data.semana,
                         dia:E.data.dia};
      avisoDoOlheiro(E, {chave:`${ev.tipo}|${E.data.ano}|${E.data.semana}|${rival.id}`,
                         alvo: casa ? 'casa' : 'bar', nome:rival.nome, zona});
      return;
    }

    /* a treta marcada (apostada) saiu do jogo em 15/10/2026 */
  }

  /* -------------------------------------------------------
     3d. O MUNDO DE FORA (pedido do dono, 23/08/2026)

     Três notícias e nada mais: o nosso clube na Libertadores ou na
     Sul-Americana, o campeão de cada uma delas, e o resumo dos nove
     países quando o ano fecha. As ligas de fora não viram mensagem
     rodada a rodada — isso seria uma enxurrada de trinta linhas por
     semana sobre gente que o jogador não conhece. Quem quiser a
     classificação abre Competições → América do Sul.
     ------------------------------------------------------- */
  function mundoDeHoje(E, ctx){
    if(!TO.conmebol || !E.conmebol) return;
    campeoesDaConmebol(E);
    fechamentoDoMundo(E);
  }

  const CM_NOME = {libertadores:'Copa Libertadores',
                   sulamericana:'Copa Sul-Americana'};

  /* --- 1 · o nosso clube jogou lá fora ---
     SAIU (pedido do dono, 17/09/2026). O cartão "Fortaleza 3 × 1
     Orense, nas oitavas da Sul-Americana. Passamos de fase." nascia no
     mesmo dia da volta, ANTES de o jogador entrar em campo, e o placar
     era o AGREGADO das duas pernas — não batia com a partida que ele ia
     ver em seguida. Todo jogo nosso na Conmebol já está na agenda e sai
     pelo cartão de partida, com o desfecho depois da cena; o título e
     o vice continuam saindo pelo cartão de campeão logo abaixo. */
  /* --- 2 · o campeão da América --- */
  function campeoesDaConmebol(E){
    for(const chave of ['libertadores','sulamericana']){
      const c = E.conmebol[chave];
      if(!c || !c.campeao) continue;
      const nosso = c.campeao === E.torcida.clubeId;
      propor(E, {
        kind:'conmebol-fim', peso:'info', voz:'jornal',
        tipo: nosso ? 'bom' : 'neutro',
        chave:`cm-fim|${chave}|${E.data.ano}`,
        texto: nosso
          ? _t('{time} é campeão da {copa}. O título é nosso também.',
               {time:(M().time(c.campeao)||{}).nome, copa:CM_NOME[chave]})
          : _t('{time} levantou a {copa}, com {vice} no vice.',
               {time:(M().time(c.campeao)||{}).nome, copa:CM_NOME[chave],
                vice:(M().time(c.vice)||{}).nome}),
        dados:{torneio:CM_NOME[chave], campeao:c.campeao, vice:c.vice},
        links:[{rot:_t('Ver a chave'), args:{pagina:'competicoes',
                nivel:'internacional', comp:chave}}]
      });
    }
  }

  /* --- 3 · o resumo dos nove países, uma vez por ano --- */
  /* "a, b, c e d" — a vírgula até a penúltima, "e" antes da última */
  const emLista = l => l.length < 2 ? (l[0] || '')
    : _t('{lista} e {ultimo}', {lista:l.slice(0, -1).join(', '), ultimo:l[l.length-1]});
  function fechamentoDoMundo(E){
    const h = (E.ligasHistorico || [])[0];
    if(!h) return;
    const nomeT = id => (M().time(id)||{}).nome || '—';
    const linhas = [];
    for(const pais of Object.keys(h.paises)){
      const primeira = h.paises[pais][0];
      if(primeira && primeira.campeao)
        linhas.push(`${_t(pais)}: ${nomeT(primeira.campeao)}`);
    }
    if(!linhas.length) return;
    propor(E, {
      kind:'mundo-fim', peso:'info', voz:'jornal', tipo:'neutro',
      chave:`mundo-fim|${h.ano}`,
      texto:_t('Fecharam as ligas da América do Sul: {lista}.', {lista:emLista(linhas)}),
      dados:{ano:h.ano, linhas},
      links:[{rot:_t('Ver as ligas'), args:{pagina:'competicoes',
              nivel:'nacional', pais:'Argentina'}}]
    });
  }

  /* a emboscada da rota, agendada quando a caravana pega a estrada:
     estado chama isto no primeiro dia de viagem */
  function emboscadaDaViagem(E){
    /* A ESTRADA É DO ITINERÁRIO (régua do dono, 20/08/2026): cada
       praça por onde a caravana passa tem a sua chance, na ida e na
       volta (planejamento.emboscadaNaPraca), e a linha do dia abre a
       cena na parada daquela praça. Uma emboscada só pra viagem
       inteira, marcada aqui na véspera, virou duas contas do mesmo
       fato — esta some, e a função fica porque o calendário chama. */
    if(TO.itinerario) return;
    if(E.ataqueMarcado && !E.ataqueMarcado.resolvido &&
       E.ataqueMarcado.semana === E.data.semana) return;
    const emb = PL().emboscadaDaRota(E);
    if(!emb) return;
    E.ataqueMarcado = {torcida:emb.torcida, nome:emb.nome, alvo:'emboscada',
                       /* a emboscada da estrada abre num dos dois
                          cenários do dono (19/08/2026): o pátio do
                          posto ou a pista fechada com o ônibus */
                       cena: TO.mapa.hash(`embcena|${E.data.absoluto}`) % 2
                             ? 'emb-posto' : 'emb-onibus',
                       cidade:emb.cidade,
                       ano:E.data.ano, semana:E.data.semana, dia:E.data.dia};
  }

  /* -------------------------------------------------------
     4. A BRIGA DA ESCOLTA — aliado que hospedamos/escoltamos
        é atacado na nossa cidade; nossos membros estão juntos
        e o jogador controla os dois efetivos na cena.
     ------------------------------------------------------- */
  function escoltaDeHoje(E){
    for(const a of PL().aliadosNaCidade(E, E.data.semana)){
      if(a.dia !== E.data.dia) continue;
      const nivel = PL().nivelDe(E, a.id);
      if(nivel !== 'escolta' && nivel !== 'churrasco') continue;
      /* quem cai em cima do aliado: a torcida da praça com pior relação
         com ELE — determinístico por dia */
      const rivaisDoAliado = M().torcidasEm(E.torcida.mapa)
        .filter(o=>o.id !== E.torcida.id && !o.incompleta &&
                   !M().saoIrmas(a.id, o.id))
        .map(o=>({o, rel: M().valorInicial(M().relacaoBase(a.id, o.id))}))
        .filter(x=>x.rel <= -15)
        .sort((x,y)=>x.rel - y.rel);
      if(!rivaisDoAliado.length) continue;
      const chave = `escolta|${E.data.ano}|${E.data.semana}|${a.id}`;
      const h = TO.mapa.hash(chave);
      if(h % 100 >= 35) continue;                 // nem toda visita dá briga
      const rival = rivaisDoAliado[h % rivaisDoAliado.length].o;
      const escolta = TO.praca.escoltaDe(E, E.torcida, a.torcida);
      /* a escolta é na rua do estádio da nossa cidade (02/10/2026) */
      const pv = previaDaBriga(E, {torcidaId:rival.id, atacamos:false, local:{cena:'rua', bairro:'', cidade:E.torcida.mapa}});
      propor(E, {
        kind:'escolta', peso:'decisao', chave, voz:'diretor', tipo:'ruim',
        texto:_t('A {rival} caiu em cima da {aliado} aqui na nossa cidade — e nossos {n} da escolta estão junto com eles. Vamos entrar nessa?',
                 {rival:rival.nome, aliado:a.torcida.nome, n:escolta}) + noBairro(pv),
        dados:{aliado:a.id, rival:rival.id, escolta,
               aliados: a.estimativa},
        botoes:[
          {id:'entrar', rot:_t('Entrar na briga'), acao:'cena-escolta',
           nota:comDominio(_t('Relação +10 com o aliado · o prestígio da noite (até ±20) vai pra ele'), pv.linha)},
          {id:'fora',   rot:_t('Ficar de fora'),   acao:'abandonar-escolta',
           nota:_t('−{n} de relação com o aliado', {n:TO.relacoes.REL.largarAliado})}
        ]
      });
      break;
    }
  }

  /* -------------------------------------------------------
     5 e 6. O PLACAR DO NOSSO JOGO e O RESUMO DO DIA
     ------------------------------------------------------- */
  function placarDoDia(E, jogos){
    if(!jogos || !jogos.length) return;
    const meu = E.torcida.clubeId;
    const nome = id => (M().time(id)||{}).nome || id;
    const mapaDe = id => (M().time(id)||{}).mapa;

    /* A PARTIDA AO VIVO (decisão do dono, 17/08/2026): antes do placar
       sair, o nosso jogo chega como decisão com o botão INICIAR
       PARTIDA. O resultado já existe — foi simulado no fechamento do
       dia —, mas fica escondido: os gols saem conforme a barra de
       minutos avança, com a maior parte caindo dos 30 aos 45 e dos
       75 aos 90. Como decisão, ela segura o relógio: o placar e o
       resumo da rodada só dropam depois do apito final, então nada
       vaza o resultado. */
    /* A DISPUTA VAI DENTRO DA PARTIDA (régua do dono, 21/08/2026):
       se o mata-mata do dia foi pros pênaltis, a série viaja na própria
       mensagem e sai depois do apito. Sem tela separada.
       A SÉRIE É DO JOGO DELA, E DE MAIS NENHUM (correção do dono,
       22/08/2026): a disputa chega aqui numa vaga solta do estado, e
       antes bastava ser um jogo nosso pra ela grudar. Se a vaga
       sobrasse — dois jogos nossos no mesmo dia, um deles de pontos
       corridos — os pênaltis apareciam numa partida de rodada, que não
       decide nada. Agora ela só entra no jogo dos MESMOS DOIS CLUBES
       que a disputaram, e a vaga é esvaziada de qualquer jeito: ou a
       série sai no jogo dela, ou não sai. */
    const meus = jogos.filter(j => j.c === meu || j.f === meu);
    const pendente = E.penaltisPendente;
    const daSerie = pendente && meus.find(j =>
      (pendente.a === j.c && pendente.b === j.f) ||
      (pendente.a === j.f && pendente.b === j.c));
    var penDoDia = daSerie ? pendente : null;
    E.penaltisPendente = null;
    /* o jogo que foi pros pênaltis é o do dia; sem ele, o primeiro */
    const nosso = daSerie || meus[0];
    if(nosso){
      const minutoDeGol = () => {
        const r = U.rng();
        return r < 0.35 ? U.inteiro(30, 45)
             : r < 0.70 ? U.inteiro(75, 90)
             : r < 0.85 ? U.inteiro(1, 29)
             :            U.inteiro(46, 74);
      };
      const gols = [];
      for(let i=0;i<(nosso.gc||0);i++) gols.push({min:minutoDeGol(), lado:'c'});
      for(let i=0;i<(nosso.gf||0);i++) gols.push({min:minutoDeGol(), lado:'f'});
      gols.sort((a,b)=>a.min - b.min);
      /* a posição dos dois na tabela e o palco (pedido do dono,
         17/08/2026) — em fase de mata-mata não há posição, e a frase
         volta ao formato antigo */
      /* A POSIÇÃO É A DE ANTES DA BOLA ROLAR (correção do dono,
         22/08/2026): a mensagem é escrita depois de o dia já ter sido
         simulado, e a tabela lida sem cuidado já trazia o resultado de
         hoje — quem decorava a classificação sabia o placar antes do
         apito. A rodada de hoje não conta pra esta frase. */
      const hoje = {semana:E.data.semana, dia:E.data.dia};
      const p1 = TO.competicoes.posicaoNaTabela(E, nosso.comp, nosso.c, hoje);
      const p2 = TO.competicoes.posicaoNaTabela(E, nosso.comp, nosso.f, hoje);
      const estadio = M().estadioDoJogo(nosso.c, nosso.f).nome;
      /* "no Mineirão" / "en el Mineirão" / "at Mineirão" */
      const noEstadio = estadio ? TO.genero.em('estadio', estadio) : '';
      /* A ETAPA NA FRASE (reformulação do dono, 18/08/2026): grupos
         falam "pela 3ª rodada da Copa do Nordeste"; mata-mata fala a
         fase — "pela semifinal (ida)", "pelas quartas", "pela final". */
      const deComp = TO.genero.d('competicao', nosso.compNome, '');
      let etapa = '';
      if(nosso.fase){
        /* O NOME DA FASE É DADO: a perna ("· ida"/"· volta") sai dele
           antes, a fase é traduzida sozinha e a perna volta traduzida
           entre parênteses */
        const cru = String(nosso.fase);
        const perna = cru.includes(' · ida') ? ' ' + _t('(ida)')
                    : cru.includes(' · volta') ? ' ' + _t('(volta)') : '';
        const base = cru.replace(' · ida', '').replace(' · volta', '');
        const contada = /clubes$/i.test(base);
        let rot = contada ? _t('fase de {n} clubes', {n:parseInt(base, 10) || base})
                          : _t(base);
        /* o gênero sai do nome da fase sem o "(ida)"/"(volta)"; a
           "fase de 16 clubes" é montada aqui e não está na tabela */
        const plural = !contada && TO.genero.de('fase', base) === 'fp';
        const pela = TO.i18n.idioma === 'pt' ? (plural ? 'pelas' : 'pela')
                   : TO.genero.artigo('por', 'fase', contada ? rot : base);
        etapa = `, ${pela} `+
                `${rot.charAt(0).toLowerCase()}${rot.slice(1)}${perna}`;
      } else if(nosso.rodada){
        etapa = ', ' + _t('pela {n}ª rodada', {n:nosso.rodada});
      }
      const abertura = etapa && deComp ? `${etapa} ${deComp}`
                     : pelaComp(nosso.compNome);
      /* QUEM PÕE GENTE NO ESTÁDIO (pedido do dono, 18/08/2026): uma
         linha com o efetivo de cada torcida dos dois clubes. Jogo na
         nossa praça usa a MESMA conta da rua (naRuaEm — escolta e
         caravana inclusas); jogo fora refaz com as mesmas réguas:
         todo o efetivo de pé pra torcida da casa, caravana pra quem
         viaja (a régua do jogador nos dois casos — ordem do dono,
         31/08/2026), e a nossa saída é a que o planejamento diz. */
      const idsCasa = new Set((M().torcidasDe(nosso.c)||[]).map(o=>o.id));
      const casaMapa = (M().time(nosso.c)||{}).mapa;
      let presentes = [];
      if(casaMapa === E.torcida.mapa && TO.praca && TO.praca.naRuaEm){
        presentes = TO.praca.naRuaEm(E, E.data.dia)
          .filter(b => b.partida && b.partida.casa.id === nosso.c &&
                       b.partida.vis.id === nosso.f)
          .map(b => ({id:b.id, nome:b.nome, n:b.n, casa: idsCasa.has(b.id)}));
      }
      if(!presentes.length){
        for(const lado of ['c','f'])
          for(const o of (M().torcidasDe(nosso[lado])||[])){
            let n;
            if(o.id === E.torcida.id) n = TO.planejamento.efetivoDaSaida(E, {mapa: casaMapa});
            /* ferido e preso da IA ficam em casa (dono, 27/08/2026) */
            else if(o.mapa === casaMapa)
              n = TO.relacoes.disponiveisIA(E, o.id);
            else {
              n = TO.planejamento.caravanaDe(o, (E.relacoes||{})[o.id], E, casaMapa);
              if(n < 5) continue;   // caravana pequena demais não viaja
            }
            if(n > 0) presentes.push({id:o.id, nome:o.nome, n, casa: lado==='c'});
          }
      }
      /* A LISTA VIROU TABELA (pedido do dono, 26/08/2026): as torcidas
         presentes saem do texto corrido e vão pra uma linha única de
         colunas, cada uma com a cor primária na borda esquerda —
         quem desenha é o cartão da mensagem, lendo `dados.presenca` */
      /* A RELAÇÃO COM O CLUBE LÊ A PRESENÇA (pedido do dono,
         18/09/2026): quem foi é quem já está em `presentes` —
         mesma conta que monta a linha da torcida no cartão. Em casa
         só a faixa de cima soma, e é o dia em que a torcida vende
         ingresso pros próprios membros, pela fatia que a relação
         atual dá direito (10/30/60%, R$ 10 cada). Fora, é a
         caravana que decide o degrau. */
      if(TO.relacaoClube){
        const nossaLinha = presentes.find(x => x.id === E.torcida.id);
        const totalMembros = E.membros.length || 1;
        const pct = nossaLinha ? nossaLinha.n / totalMembros : 0;
        TO.relacaoClube.pontosPorPresenca(E, pct, nosso.c === meu);
        if(nosso.c === meu){
          const ing = TO.relacaoClube.ingressosDoJogo(E);
          if(ing.valor){
            TO.estado.lancar(E, _t('Venda de ingressos aos sócios ({n} · R$ {preco} cada)',
              {n:ing.n, preco:TO.relacaoClube.PRECO_INGRESSO}), ing.valor);
          }
        }
      }
      propor(E, {
        kind:'partida', peso:'decisao', voz:'jornal',
        chave:`partida|${E.data.ano}|${E.data.semana}|${E.data.dia}|${meu}`,
        texto:_t('Hoje tem {casa} × {fora}{abertura}.',
                 {casa:nome(nosso.c), fora:nome(nosso.f), abertura}) + ' ' +
              (p1 && p2 ? _t('O {casa} está em {p1}º na tabela e o {fora} em {p2}º.',
                             {casa:nome(nosso.c), fora:nome(nosso.f), p1, p2}) + ' ' : '')+
              (estadio ? _t('A bola vai rolar {onde}.', {onde:noEstadio})
                       : _t('A bola vai rolar.')),
        dados:{casa:nome(nosso.c), fora:nome(nosso.f),
               /* os clubes, pro placar de TV da arquibancada (10/10/2026) */
               casaId:nosso.c, foraId:nosso.f,
               gc:nosso.gc, gf:nosso.gf, comp:nosso.compNome || '', gols,
               /* as festas que a torcida montou pra este jogo (TO.festas) */
               festas: (nosso.festas || []).slice(),
               /* o clima do estádio lê quem está lá (dono, 19/08/2026) */
               somosCasa: nosso.c === meu,
               /* a praça e o estádio: a briga da arquibancada é no bairro
                  dele (02/10/2026) */
               mapa: mapaDe(nosso.c) || null, estadio: estadio || null,
               presenca: presentes,
               /* a disputa de pênaltis, na orientação DESTE jogo */
               pen: penDoDia ? (penDoDia.a === nosso.c
                     ? penDoDia.pen
                     : {c:penDoDia.pen.f, f:penDoDia.pen.c,
                        cobrancas:(penDoDia.pen.cobrancas||[]).map(x=>
                          ({...x, lado: x.lado === 'c' ? 'f' : 'c'}))}) : null},
        botoes:[{id:'iniciar', rot:_t('Iniciar partida'), acao:'iniciar-partida'}]
      });
    }
    /* A LINHA "RESULTADO" SAIU (decisão do dono, 22/08/2026): ela dizia
       "Bragantino 1 × 1 Corinthians, pelo Paulistão." logo acima de um
       jornal cuja MANCHETE é esse mesmo placar. Nasceu quando não havia
       jornal nenhum; com a Gazeta na frente, virou eco. O placar do
       nosso jogo continua saindo — na primeira página, que é o lugar
       dele. */

    /* o resumo agrupado, nossa cidade primeiro, com Ver Competições */
    const daCidade = jogos.filter(j => mapaDe(j.c) === E.torcida.mapa && j !== nosso);
    const deFora   = jogos.filter(j => mapaDe(j.c) !== E.torcida.mapa && j !== nosso);
    const linha = j => `${nome(j.c)} ${j.gc} × ${j.gf} ${nome(j.f)}`;
    const ordenados = [...daCidade, ...deFora];
    if(!ordenados.length) return;
    /* O JORNAL SÓ SAI EM DIA DE JOGO NOSSO (decisão do dono,
       21/08/2026): a manchete é o jogo do clube da torcida, então
       rodada em que ele não entrou em campo não vira edição. */
    if(!nosso) return;
    const MOSTRA = 8;
    const resto = ordenados.length - MOSTRA;
    /* A RODADA VIRA PRIMEIRA PÁGINA (régua do dono, 20/08/2026): a
       mensagem passa a carregar os jogos do dia em forma curta, e quem
       arma o jornal é `TO.gazeta`. O `texto` continua aqui — é ele que
       aparece em save antigo, na busca e em qualquer lugar que só saiba
       ler texto corrido. */
    /* O PLACAR DA SÉRIE VIAJA NA MENSAGEM (correção do dono,
       22/08/2026): `pen` era um SIM/NÃO, e o jornal não tinha como
       dizer "5 a 4 na marca da cal" nem quem passou — por isso a
       notícia saía falando só do empate. Vão os dois números; o
       roteiro cobrança a cobrança fica no jogo, que é onde ele serve. */
    const curto = j => ({c:j.c, f:j.f, gc:j.gc, gf:j.gf,
                         comp:j.compNome || '', rod:j.rodada || 0,
                         fase:j.fase || '',
                         pen: j.pen ? {c:j.pen.c, f:j.pen.f} : null,
                         venceu:j.venceu || ''});
    propor(E, {
      kind:'rodada', peso:'info', voz:'jornal',
      chave:`rodada|${E.data.ano}|${E.data.semana}|${E.data.dia}`,
      texto: resto > 0
        ? _tn(resto, 'Os jogos de {dia}: {jogos} e mais {n} jogo.',
                     'Os jogos de {dia}: {jogos} e mais {n} jogos.',
              {dia:_t(NOME_DIA[E.data.dia]), jogos:ordenados.slice(0, MOSTRA).map(linha).join(', ')})
        : _t('Os jogos de {dia}: {jogos}.',
             {dia:_t(NOME_DIA[E.data.dia]), jogos:ordenados.slice(0, MOSTRA).map(linha).join(', ')}),
      dados:{ diaRot: NOME_DIA[E.data.dia],
              nosso: nosso ? curto(nosso) : null,
              jogos: [...(nosso?[nosso]:[]), ...ordenados].map(curto) },
      links:[{rot:_t('Ver Competições'), acao:'painel', args:{pagina:'competicoes'}}]
    });
  }

  /* -------------------------------------------------------
     7. O RESULTADO DE TODO CONFRONTO
        A porta única: todo fecho de cena passa por aqui.
     ------------------------------------------------------- */
  /* o que a NOSSA vingança frustrada custa a mais, na régua interna de
     0–20 (−5 de moral e −5 de prestígio na régua de 0 a 100) */
  const VINGANCA_NOSSA = {moral:1.0, prestigio:1.0};
  function registrarConfronto(E, d){
    if(!d) return;
    /* toda briga zera o relógio da paz — é ele que deprecia prestígio
       e moral depois de 20 dias parados (decisão do dono) */
    E.ultimaBriga = E.data.absoluto || 0;
    /* o placar de brigas do ano dos dois lados (pedido do dono,
       20/08/2026): é o saldo que aparece no ranking */
    if(TO.relacoes.anotarBriga && !d.empatou){
      TO.relacoes.anotarBriga(E, E.torcida.id, !!d.ganhamos);
      const outro = (d.b || {}).torcidaId;
      if(outro && outro !== E.torcida.id)
        TO.relacoes.anotarBriga(E, outro, !d.ganhamos);
    }
    const cena = (d.local && d.local.cena) || '';
    /* nomeDaCena já devolve a frase traduzida */
    const onde = cena ? nomeDaCena(cena) : _t('na rua');
    let bairro = cabeBairro(cena, d.local && d.local.bairro)
                 ? ', ' + _t('no bairro {bairro}', {bairro:d.local.bairro}) : '';
    const a = d.a || {}, b = d.b || {};
    /* as baixas DELES saem de circulação de verdade (conferência do
       dono, 18/08/2026): todo fechamento de briga nossa passa por
       aqui, então é aqui que o ferido e o preso do rival entram nos
       lotes que o ranking e as brigas do mundo já descontam */
    if(b.torcidaId && b.torcidaId !== E.torcida.id && TO.relacoes.baixasIA)
      TO.relacoes.baixasIA(E, b.torcidaId, b.caidos || 0, b.presos || 0);
    /* EMPATE NÃO TEM VENCEDOR (revisão do dono, 22/08/2026): a linha
       lia só `ganhamos`, então briga que saiu igual — as duas fichas
       com o mesmo tanto de ferido — era anunciada como vitória DELES.
       A conta é a mesma que o Futebol e Porrada usa pra decidir a
       manchete, e agora as duas dizem a mesma coisa. */
    const empatou = !!d.empatou || !d.ganhamos && (a.caidos||0) === (b.caidos||0) &&
                    ((a.caidos||0) || (b.caidos||0) || (a.n||0));
    /* O DOMÍNIO DO BAIRRO (o dono, 30/09/2026): quem ganhou soma na barra
       do bairro da briga e quem perdeu perde ali (js/mundo/dominio.js).
       A estrada da caravana não é bairro de ninguém. */
    /* TODA BRIGA TEM BAIRRO (o dono, 02/10/2026): a estrada é a entrada
       da praça de passagem, a arquibancada é o bairro do estádio — e a
       mensagem diz qual e quanto a barra mexeu ali */
    let ondeDom = null;
    if(TO.dominio){
      try{
        ondeDom = TO.dominio.ondeDaBriga(E, d);
        d.dominio = TO.dominio.confronto(E, Object.assign({}, d, {empatou:!!empatou}));
      }
      catch(e){ d.dominio = null; }
    }
    if(ondeDom && ondeDom.b){
      const fora = ondeDom.cid !== E.torcida.mapa;
      const cidade = fora ? ((TO.dominio.indice().cidade.get(ondeDom.cid) || {}).nome || '') : '';
      bairro = ', ' + (cidade && cidade !== ondeDom.b.nome
        ? _t('no bairro {bairro} ({cidade})', {bairro:ondeDom.b.nome, cidade})
        : _t('no bairro {bairro}', {bairro:ondeDom.b.nome}));
    }
    const linhaDom = d.dominio && TO.dominio.linhaDoResultado ? TO.dominio.linhaDoResultado(E, d.dominio)
                   : ondeDom && empatou ? _t('Domínio em {bairro}: empate, os pontos não mexeram', {bairro:ondeDom.b.nome}) : '';
    /* A DÍVIDA (pedido do dono, 08/09/2026): apanhou deles, fica anotado
       onde e quando; o olheiro cobra a vingança na próxima oportunidade
       do calendário. Ganhar deles quita. E o contador de brigas do ano
       com cada uma é o que faz o rival propor trégua. */
    if(d.torcidaId && d.torcidaId !== E.torcida.id){
      E.dividas = E.dividas || {};
      /* e a dívida DELA com a gente: apanhou, anota; nos bateu, quita.
         QUEM TENTA SE VINGAR E SE DÁ MAL DEIXA QUIETO (regra do dono,
         08/09/2026): se ela veio cobrar (ataque marcado com `cobranca`)
         e perdeu, a dívida some em vez de renascer, e a derrota custa
         mais — moral e prestígio a mais na ficha dela. */
      const R = TO.relacoes;
      if(R.anotarDividaIA){
        const devia = !!R.dividaIA(E, d.torcidaId, E.torcida.id);
        if(d.empatou){ /* ninguém deve nada a ninguém */ }
        else if(d.ganhamos && devia){
          R.quitarDividaIA(E, d.torcidaId, E.torcida.id);
          if(d.cobranca && R.mover){
            R.mover(E, d.torcidaId, 'moral', -R.VINGANCA_FRUSTRADA.moral);
            R.mover(E, d.torcidaId, 'prestigio', -R.VINGANCA_FRUSTRADA.prestigio);
            d.vingancaFrustrada = 'deles';
          }
        }
        else if(d.ganhamos) R.anotarDividaIA(E, d.torcidaId, E.torcida.id);
        else if(!empatou) R.quitarDividaIA(E, d.torcidaId, E.torcida.id);
      }
      /* a NOSSA vingança frustrada: fomos cobrar (atacamos com dívida
         aberta) e apanhamos — deixa quieto, e paga a mais */
      if(!d.ganhamos && !empatou && E.dividas[d.torcidaId] && d.atacamos){
        delete E.dividas[d.torcidaId];
        const dm = TO.estado.mexerIndicador(E, 'moral', -VINGANCA_NOSSA.moral, _t('Vingança frustrada'));
        const dp = TO.estado.mexerIndicador(E, 'prestigio', -VINGANCA_NOSSA.prestigio, _t('Vingança frustrada'));
        d.efeitos = d.efeitos || [];
        if(dm) d.efeitos.push({ind:'moral', delta:Math.round(dm*10)/10, dono:_t('nossa (vingança frustrada)')});
        if(dp) d.efeitos.push({ind:'prestigio', delta:Math.round(dp*10)/10, dono:_t('nosso (vingança frustrada)')});
        d.vingancaFrustrada = 'nossa';
      }
      if(d.ganhamos) delete E.dividas[d.torcidaId];
      else if(!empatou && d.vingancaFrustrada !== 'nossa'){
        const dt = TO.estado.dataDaSemana(E.data.ano, E.data.semana, E.data.dia);
        E.dividas[d.torcidaId] = {ano:E.data.ano, semana:E.data.semana,
          mes: MES_NOME[dt.getMonth()], cidade: cidadeDeHoje(E), onde};
      }
      E.brigasCom = E.brigasCom || {};
      const bc = E.brigasCom[d.torcidaId];
      E.brigasCom[d.torcidaId] = (bc && bc.ano === E.data.ano) ? {ano:E.data.ano, n:bc.n+1}
                                                                : {ano:E.data.ano, n:1};
      /* O RETROSPECTO CONTRA CADA UMA (o portal, 13/11/2026): vitórias,
         derrotas e empates da gente contra ela, desde que o save conta */
      E.retrospecto = E.retrospecto || {};
      const rt = E.retrospecto[d.torcidaId] || (E.retrospecto[d.torcidaId] = {v:0, d:0, e:0});
      if(empatou) rt.e++; else if(d.ganhamos) rt.v++; else rt.d++;
    }
    const vencedor = empatou ? '' : d.ganhamos ? (a.nome || E.torcida.nome)
                                               : (b.nome || '');
    const presosTxt = (a.presos || 0) > 0
      ? ' ' + _t('{n} dos nossos presos.', {n:a.presos}) : '';
    /* ninguém desceu pra segurar: não houve briga, houve prejuízo */
    const semResistencia = !d.ganhamos && !(a.caidos||0) && !(b.caidos||0)
                        && !(a.n||0);
    /* a nossa briga entra na conta da treta do ano pela mesma porta que
       o mundo usa: `brigasIA` não guarda as nossas, então é aqui */
    if(TO.almanaque && TO.almanaque.anotarTreta)
      TO.almanaque.anotarTreta(E, {
        semana:E.data.semana, dia:E.data.dia,
        /* A CIDADE É A CIDADE, NÃO A FRASE DESCASCADA (conserto de
           21/09/2026). Aqui se arrancava a preposição do texto da cena
           — `onde.replace(/^n[ao]s? /,'')` — e o resultado ia pro campo
           `cidade`. Briga na arquibancada gravava cidade "arquibancada";
           no bar, "bar"; na estrada, "estrada". O ticker escrevia "se
           pegaram em bar" e `linkCidadePorNome` tentava achar uma
           cidade chamada "arquibancada" no mapa.
           `cidadeDeHoje` já existia e já faz a conta certa: cidade do
           adversário em jogo fora, a nossa praça no resto — e é o mesmo
           campo que o lado das IAs grava (relacoes.js:2253), que sempre
           foi nome de cidade de verdade. O lugar da briga continua
           inteiro em `local`, pra quem quiser a frase. */
        cidade: cidadeDeHoje(E),
        local: onde + bairro,
        ganhouA: !!d.ganhamos,
        a:{id:E.torcida.id, nome:a.nome || E.torcida.nome, n:a.n || 0,
           feridos:a.caidos || 0, presos:a.presos || 0},
        b:{id:d.torcidaId, nome:b.nome || _t('Rival'), n:b.n || 0,
           feridos:b.caidos || 0, presos:b.presos || 0}
      });
    /* AS NOSSAS BRIGAS TAMBÉM FICAM NA MEMÓRIA (04/10/2026): `brigasIA`
       não guarda as nossas — a vitória com folga vai pra lista do #TBT
       (`E.brigasMemoraveis`), e toda briga nossa vai pra uma lista leve
       (`E.nossasBrigas`, as 40 últimas), que o "é só lazer" lê pra saber
       se apanhamos na casa do rival */
    if(d.torcidaId){
      const pracaHoje = (()=>{ const j = E.proximoJogo;
        return j && !j.casa && j.mapaAdv && Math.abs(E.data.dia - (j.dia || 6)) <= 1 ? j.mapaAdv : E.torcida.mapa; })();
      E.nossasBrigas = (E.nossasBrigas || []);
      E.nossasBrigas.unshift({ano:E.data.ano, semana:E.data.semana, dia:E.data.dia, abs:E.data.absoluto || 0,
                              mapa:pracaHoje, rival:d.torcidaId, ganhamos:!!d.ganhamos, empatou:!!empatou,
                              emb:/^emb-/.test(cena)});
      if(E.nossasBrigas.length > 40) E.nossasBrigas.pop();
      const fv = a.caidos || 0, fp = b.caidos || 0;
      if(d.ganhamos && !empatou && fp - fv >= 3 && fp >= 2 * Math.max(1, fv)){
        E.brigasMemoraveis = E.brigasMemoraveis || [];
        E.brigasMemoraveis.unshift({ano:E.data.ano, semana:E.data.semana, dia:E.data.dia,
          cidade:cidadeDeHoje(E), mapa:pracaHoje, jogo:jogoDaCena(cena), ganhouA:true,
          a:{id:E.torcida.id, nome:a.nome || E.torcida.nome, n:a.n || 0, feridos:fv},
          b:{id:d.torcidaId, nome:b.nome || '', n:b.n || 0, feridos:fp}});
        if(E.brigasMemoraveis.length > 120) E.brigasMemoraveis.pop();
      }
    }
    const noLote = !!(E.loteBrigas && E.loteBrigas.aberto);
    (noLote ? (m=>E.loteBrigas.brigas.push(m)) : (m=>propor(E, m)))({
      kind:'confronto', peso:'info', tipo: d.ganhamos ? 'boa' : 'ruim',
      voz:'diretor',
      texto: semResistencia
        ? _t('A {nome} quebrou tudo {onde} e foi embora sem encontrar resistência.',
             {nome:b.nome, onde:onde + bairro})
        : _tn(a.caidos||0,
              '{nos} e {eles} se pegaram {onde}: {n} ferido nosso, {deles} do lado deles.',
              '{nos} e {eles} se pegaram {onde}: {n} feridos nossos, {deles} do lado deles.',
              {nos:a.nome || E.torcida.nome, eles:b.nome, onde:onde + bairro, deles:b.caidos||0}) +
          `${presosTxt} `+
          (vencedor ? _t('A {nome} levou a melhor.', {nome:vencedor}) : _t('Ninguém levou a melhor.')),
      efeitos: d.efeitos || [],
      consequencia: [linhaDeConsequencia(d.efeitos || []), linhaDom].filter(Boolean).join(' · '),
      /* O JORNAL DA BRIGA LÊ DAQUI (pedido do dono, 21/08/2026): a
         mensagem guarda o lugar e o dia junto das baixas, pra Futebol
         e Porrada montar a página sem adivinhar nada. */
      /* O NÚMERO DA EDIÇÃO É CARIMBADO NA HORA: jornal velho não muda
         de número. Se fosse contado no desenho, a briga de janeiro
         apareceria com o número de dezembro. */
      dados:{torcidaId:d.torcidaId, ganhamos:!!d.ganhamos, empatou:!!empatou,
             edicao: (E.brigasNossasTotal = (E.brigasNossasTotal || 0) + 1),
             cena, bairro:(ondeDom && ondeDom.b && ondeDom.b.nome) || (d.local && d.local.bairro) || '',
             dominio: d.dominio ? {cid:d.dominio.cid, bairro:d.dominio.bairro.id, tid:d.dominio.tid,
                                   ganho:d.dominio.ganho} : null,
             semResistencia,
             /* o que a PM fez na cena (só brigas jogadas: a simulada não tem) */
             pm: E.pmDaCena || null,
             /* quando descemos pelo aliado escoltado, o jornal precisa
                do nome dele: a manchete é de apoio, não de treta nossa */
             aliado: d.aliado || null,
             a:{nome:a.nome || E.torcida.nome, id:E.torcida.id,
                n:a.n, caidos:a.caidos, presos:a.presos},
             b:{nome:b.nome, id:b.torcidaId,
                n:b.n, caidos:b.caidos, presos:b.presos}}
    });

    /* A PROVOCAÇÃO DO RIVAL (pedido do dono, 18/08/2026): briga
       concluída, o outro lado manda recado — deboche quando ELES
       venceram, promessa de volta quando apanharam. Cai logo depois
       da mensagem do confronto, sem decisão, só veneno.

       SÓ EM BRIGA QUE VALEU PRESTÍGIO (régua do dono, 21/08/2026):
       ninguém manda recado por causa de treta marcada de 5 contra 5.
       A conta é o maior movimento de prestígio da noite — nosso ou
       deles, pra cima ou pra baixo — na régua de 0 a 100 do dono, e
       o corte é 3,5. Isso deixa de fora a treta marcada (1 ponto) e a
       briga de arquibancada miúda (1 a 3), e deixa passar a guerra de
       bar e a cena grande, que chegam a 10. */
    const swingRegua = Math.max(0, ...(d.efeitos || [])
      .filter(x => x.ind === 'prestigio')
      .map(x => Math.abs(x.delta || 0) * 5));
    passo('posts da nossa briga', ()=>postsDaNossaBriga(E, d, a, b, cena, swingRegua >= PROVOCA_REGUA,
      {empatou:!!empatou, onde}));
  }

  const NOMES_CENA = {
    arredores:'nos arredores do estádio', praca:'na praça',
    rua:'numa rua de periferia', 'rua-media':'numa rua de classe média',
    'rua-nobre':'numa rua de classe alta', bar:'no bar', comercio:'no comércio',
    ct:'no CT', sede:'na sede', loja:'na loja', subsede:'na subsede',
    /* as cenas que faltavam: sem elas toda briga de arquibancada, de
       treta marcada e de emboscada caía no 'na rua' e ainda ganhava um
       ", no bairro arquibancada" atrás (correção do dono, 21/08/2026).
       Os nomes saem da própria cena, que já traz a linha do local */
    'estadio-10':'na arquibancada', 'estadio-20':'na arquibancada',
    'estadio-40':'na arquibancada',
    'treta-beco':'no beco', 'treta-galpao':'no pátio do galpão',
    'treta-campo':'no campo de terra',
    'bairro-f4':'na pracinha',
    'bairro-f2':'no bar da lagoa',
    'bairro-f3':'nos becos',
    'bairro-m1':'na quadra do parque',
    'bairro-m1-rua':'na rua do parque',
    'bairro-m2':'na praça do lago',
    'bairro-m3':'no quiosque da praça',
    'bairro-n1':'na praça',
    'bairro-n2':'no corredor comercial',
    'bairro-n3':'no campo society',
    'bairro-n3-bar':'no barzinho do society',
    'bairro-praia':'na praia',
    'bairro-metro':'na estação do metrô',
    'emb-posto':'no posto', 'emb-onibus':'na estrada',
    'casa-piscina':'na casa de piscina', 'praca-reuniao':'na praça'
  };
  /* os valores ficam em português (cabeBairro compara com eles);
     a frase sai traduzida daqui */
  const nomeDaCena = c => _t(NOMES_CENA[c] || 'na rua');
  /* ONDE NÃO EXISTE BAIRRO: arquibancada e estrada não são endereço de
     bairro nenhum, então a briga que acontece nelas fecha a frase no
     nome do lugar. Nas outras o bairro entra como complemento */
  const CENA_SEM_BAIRRO = ['estadio-10','estadio-20','estadio-40','emb-onibus'];
  for(const id in ((TO.dados && TO.dados.estadiosLowPoly) || {})){ NOMES_CENA[id] = NOMES_CENA['estadio-40']; CENA_SEM_BAIRRO.push(id); }
  const cabeBairro = (cena, bairro) =>
    !!bairro && CENA_SEM_BAIRRO.indexOf(cena) < 0 &&
    NOMES_CENA[cena] !== `na ${bairro}` && NOMES_CENA[cena] !== `no ${bairro}`;

  /* =======================================================
     AS RESPOSTAS
     `responder` executa o que dá pra executar aqui (estado) e
     devolve uma diretiva de tela pra casca abrir.
     ======================================================= */
  function responder(E, idMsg, idBotao){
    caixas(E);
    const m = E.feed.find(x=>x.id === idMsg);
    if(!m || !m.botoes) return {ok:false};
    const b = m.botoes.find(x=>x.id === idBotao);
    if(!b || m.respondido) return {ok:false};

    const marcar = rot => { m.respondido = {botao:idBotao, rot:rot || b.rot}; };

    switch(b.acao){
      /* A REUNIÃO ABRE TELA E NÃO SE RESPONDE AQUI (dono, 11/09/2026):
         quem responde é o Encerrar a reunião, por `confirmarDecisao`.
         Fechar a tela sem encerrar deixa a mesa de pé. */
      case 'abrir-reuniao':
        return {ok:true, abrir:{tela:'tela-reuniao', msg:m, cancelavel:true, botao:idBotao}};
      /* a reunião com o clube abre a janela das pautas; quem responde é o fim dela (`confirmarDecisao`) */
      case 'reuniao-clube':
        return {ok:true, abrir:{tela:'reuniao-clube', msg:m, cancelavel:true, botao:idBotao}};
      /* A FESTA DE ANIVERSÁRIO (23/11/2026): o planejamento (pauta solta), a
         festa no dia e a mensagem da briga entre aliadas */
      /* a invasão da nossa sede: a cena abre na casca, e quem fecha é o fim dela */
      case 'invasao-defender':
      case 'invasao-simular': {
        const pl = TO.invasao && (E.invasoes || {})[(m.dados || {}).ano];
        if(!pl || pl.feita){ marcar(); m.consequencia = _t('Já passou.'); return {ok:true}; }
        return {ok:true, abrir:{tela:'invasao-sede', msg:m, cancelavel:true, botao:idBotao, args:{simular: b.acao === 'invasao-simular'}}};
      }
      case 'festa-planejar':
        return {ok:true, abrir:{tela:'festa-plano', msg:m, cancelavel:true, botao:idBotao}};
      /* A FURTIVA (23/11/2026): a investigação, a acusação e o deixar pra lá */
      case 'roubo-investigar': {
        const IV = TO.invasao, id = (m.dados || {}).roubo;
        const r0 = IV.investigar(E, id, b.modo);
        if(!r0.ok) return {ok:false, msg:r0.msg};
        marcar();
        const I = IV.INVESTIGAR[b.modo];
        if(!I.dias){ resultadoDoRoubo(E, r0.r); m.consequencia = _t('Pagamos as imagens da câmera: a resposta tá no feed.'); }
        else m.consequencia = b.modo === 'rua'
          ? _t('A gente vai ouvir a rua. Em 30 dias a resposta chega, se chegar.')
          : _t('O olheiro saiu atrás ({valor}). Em 7 dias ele volta.', {valor:U.dinheiro(I.custo)});
        return {ok:true};
      }
      case 'roubo-acusar': {
        const txt = TO.invasao.acusar(E, (m.dados || {}).roubo, b.alvo);
        marcar();
        m.consequencia = txt || _t('Esse assunto já passou.');
        return {ok:true};
      }
      /* A NOSSA INVASÃO: o planejamento abre na casca; quem fecha é o fim dela */
      case 'invasao-nossa-planejar': {
        const a = TO.invasao.alvosDaNossa(E).find(x=>x.id === (m.dados || {}).alvo);
        if(!a){ marcar(); m.consequencia = _t('Já passou.'); return {ok:true}; }
        return {ok:true, abrir:{tela:'invasao-nossa', msg:m, cancelavel:true, botao:idBotao}};
      }
      case 'invasao-nossa-nao':
        marcar();
        m.consequencia = _t('Ficou quieto.');
        return {ok:true};
      case 'roubo-largar':
        TO.invasao.largar(E, (m.dados || {}).roubo);
        marcar();
        m.consequencia = _t('Deixamos pra lá.');
        return {ok:true};
      case 'festa-ir':
      case 'festa-simular': {
        const P = TO.festaAniv.plano(E);
        if(!P || P.feita){ marcar(); m.consequencia = _t('A festa já passou.'); return {ok:true}; }
        return {ok:true, abrir:{tela:'festa-aniv', msg:m, cancelavel:true, botao:idBotao,
                                args:{simular: b.acao === 'festa-simular'}}};
      }
      case 'festa-briga': {
        const txt = TO.festaAniv.decidirBriga(E, m.dados || {}, idBotao);
        if(txt === null) return {ok:false, msg:_t('Falta caixa pra trégua: {valor}.', {valor:U.dinheiro(TO.festaAniv.TREGUA_CUSTO)})};
        marcar();
        m.consequencia = txt;
        return {ok:true};
      }
      case 'clube-festa': {
        marcar();
        const est = TO.festas.estoque(E); est.mosaico = (est.mosaico || 0) + 1;
        m.consequencia = _t('Mosaico no estoque, por conta do clube: sobe no próximo jogo com a torcida no estádio.');
        return {ok:true};
      }
      case 'clube-caravana': {
        marcar();
        const d = m.dados || {};
        if(d.chave) (E.caravanaBancada = E.caravanaBancada || {})[d.chave] = true;
        m.consequencia = _t('Caravana bancada pelo clube: sem custo de estrada, e o rateio de quem embarca vira receita.');
        return {ok:true};
      }
      /* a pauta solta do modo rápido (10/10/2026): o efeito é o da mesa */
      case 'pauta': {
        const r = decidirPauta(E, (m.dados||{}).item, idBotao);
        marcar();
        m.consequencia = r.ok ? (r.item.consequencia || '') : _t('Esse assunto já passou.');
        return {ok:true};
      }
      case 'pauta-festa': {
        const d = m.dados || {};
        const it = caixaReuniao(E).pauta.find(x=>x.id === d.item);
        const r = responderFestaDaPauta(E, d.item, d.torcida, idBotao === 'ir');
        marcar();
        const a = r.ok && it && it.festas ? it.festas.find(x=>x.torcida === d.torcida) : null;
        m.consequencia = !r.ok ? _t('Esse assunto já passou.')
          : idBotao === 'ir' ? _t('Confirmado: a gente vai na festa da {nome}.', {nome:a ? a.nome : ''})
          : _t('A gente não vai na festa da {nome}.', {nome:a ? a.nome : ''});
        return {ok:true};
      }
      /* --- as que resolvem aqui --- */
      case 'nada':
        marcar();
        return {ok:true};
      /* O JOGO DA CIDADE NO 3D (o jogo 3D, 28/09/2026): "Ver na cidade"
         abre o dia de jogo da praça — as torcidas do jogo, da sede ao
         estádio, e a briga que o mundo sorteou entre elas, se teve */
      case 'jogo-praca':
        marcar();
        return {ok:true, abrir:{tela:'jogo-praca', msg:m}};
      /* O RECADO DO JOGO 3D (o dia livre, a panfletagem atacada; 07/10/2026):
         a resposta é do jogo 3D (jogo3d.js `responder`) */
      case 'jogo3d':
        marcar();
        return {ok:true, abrir:{tela:'jogo3d', msg:m, botao:idBotao}};
      /* SÓ PRA SAVE ANTIGO (19/09/2026): obra virou notícia sem botão
         no mesmo dia em que nasceu como decisão, mas um save feito
         no meio do caminho pode ter um cartão de obra ainda aberto —
         e cartão de decisão sem resposta trava o relógio. O caso e o
         `responderObra` ficam de pé só pra esses; código novo não
         gera mais cartão de obra com botão. */
      case 'obra': {
        marcar();
        responderObra(E, m, idBotao);
        return {ok:true};
      }
      /* o veredicto da campanha (dono, 19/09/2026) */
      case 'veredicto': {
        marcar();
        responderVeredicto(E, m, idBotao);
        return {ok:true};
      }
      /* O PROTESTO NA PORTA DO CT (pedido do dono, 18/09/2026): duas
         saídas, sem tela própria — cobrar da diretoria custa relação
         com o clube e rende prestígio de rua; segurar a torcida poupa
         a relação (e ainda soma um pouco pela cabeça fria) à custa de
         moral, porque quem queria ir e ficou quieto reclama. */
      case 'protesto-ct': {
        marcar();
        const RC = TO.relacaoClube;
        if(idBotao === 'protestar'){
          const r = RC.mexer(E, -8, _t('Protesto na porta do CT'));
          TO.estado.mexerIndicador(E, 'prestigio', 0.4, _t('Protesto na porta do CT'));
          m.consequencia = _t('Fomos pra porta do CT cobrar satisfação. {r} de relação com o clube · +2 de prestígio.',
                              {r});
        } else {
          /* IR PELA GESTÃO E NÃO PELOS MEMBROS CUSTA (pedido do dono,
             19/09/2026): eles queriam ir pra porta do CT, e quem
             segurou foi a diretoria da torcida. −3 de moral, não −1. */
          const r = RC.mexer(E, 2, _t('Segurou a torcida, não foi ao CT'));
          TO.estado.mexerIndicador(E, 'moral', -0.6,
            _t('Segurou a torcida a favor da diretoria do clube'));
          m.consequencia = _t('Seguramos a torcida — não é hora de desgaste com a diretoria. +{r} de relação com o clube · −3 de moral: o pessoal queria ir e ficou com a impressão de que a gente joga pro outro lado.',
                              {r});
        }
        return {ok:true};
      }
      /* o tutorial saiu (13/11/2026): mensagem de save antigo só fecha */
      case 'tutorial':
        marcar();
        E.tutorial = {feito:true, pulou:true};
        return {ok:true};
      case 'tela-assalto':
        /* a lista de alvos também dá pra fechar sem assaltar */
        return {ok:true, abrir:{tela:'tela-assalto', msg:m,
                                cancelavel:true, botao:idBotao}};
      /* O DIA DA OPERAÇÃO (30/09/2026): comandar abre a loja em 3D e só
         responde no fim dela (`confirmarDecisao`); deixar a equipe fazer
         e cancelar resolvem aqui */
      case 'assalto-3d': {
        const o = operacaoDe(E, m);
        if(!o || o.feito || o.cancelado){ marcar(); return {ok:true}; }
        return {ok:true, abrir:{tela:'assalto-3d', msg:m, args:{op:o.id}, cancelavel:true, botao:idBotao}};
      }
      case 'assalto-simular': {
        marcar();
        const o = operacaoDe(E, m);
        if(!o || o.feito || o.cancelado) return {ok:true};
        m.consequencia = assaltoSimulado(E, o).texto;
        return {ok:true};
      }
      case 'assalto-cancelar': {
        marcar();
        const o = operacaoDe(E, m);
        if(o && !o.feito){ o.cancelado = true; m.consequencia = _t('Operação cancelada. A equipe voltou pra sede.'); }
        return {ok:true};
      }
      case 'iniciar-partida':
        /* O DIA COMEÇA, A BOLA NÃO (correção do dono, 20/08/2026): este
           botão abre o ITINERÁRIO — concentração, pista, arredores. A
           partida só começa quando a linha chegar na parada do jogo, e
           quem acende `iniciada` é ela. Ligar o cronômetro aqui fazia o
           relógio do jogo correr durante a concentração inteira, e a
           gente chegava no estádio com o jogo no segundo tempo.
           NÃO marca respondido: o relógio do feed segue preso até o
           apito final, que chega por encerrarPartida(). */
        m.dados = m.dados || {};
        m.dados.dia = true;
        return {ok:true};
      case 'paz':
        PL().definirIntencao(E, 'paz');
        marcar();
        return {ok:true};
      case 'ciente':
        marcar();
        return {ok:true};
      /* o convite do tutorial (18/11/2026; `E.tutorial` é o do tutorial
         antigo, de save velho — o novo mora em `E.tutorialNovo`) */
      case 'tutorial-abrir':
        marcar(); E.tutorialNovo = 'visto';
        return {ok:true, abrir:{tela:'tutorial'}};
      case 'tutorial-nao':
        marcar(); E.tutorialNovo = 'nao';
        m.consequencia = _t('Fechado, chefe. O tutorial fica no menu Jogo.');
        return {ok:true};
      case 'investida-cidade':
        PL().definirInvestida(E, b.args.chaveJogo, {alvo:b.args.alvo, como:'arredores', olheiro:null});
        marcar();
        m.consequencia = _t('Marcado: no dia do jogo a gente vai pra cima deles nos arredores.');
        return {ok:true};
      case 'paz-praca':
        PL().definirInvestida(E, b.args.chaveJogo, null);
        marcar();
        return {ok:true};
      case 'paz-grupo':
        /* paz em tudo que o relatório do dia cobria */
        PL().definirIntencao(E, 'paz');
        for(const g of (b.args.grupos||[]))
          if(g.chaveJogo) PL().definirInvestida(E, g.chaveJogo, null);
        marcar();
        return {ok:true};
      case 'padrao-grupo': {
        const pol = PL().politicas(E);
        const feito = PL().aplicarPolitica(E);
        const nomes = [];
        if(feito.alvo) nomes.push(feito.alvo);
        for(const g of (b.args.grupos||[])){
          if(!g.chaveJogo) continue;
          const og = PL().outrosJogosNaCidade(E, E.data.semana)
            .find(x=>x.chave === g.chaveJogo);
          if(!og) continue;
          const alvos = PL().alvosDaPolitica(E, og.visitantes, pol.outros);
          if(alvos.length){
            PL().definirInvestida(E, og.chave,
              {alvo:alvos[0].id, como:'arredores', olheiro:null});
            nomes.push(alvos[0].torcida.nome);
          }
        }
        marcar(nomes.length ? _t('Seguir padrão — atacar {alvos}', {alvos:nomes.join(', ')})
                            : _t('Seguir padrão — ir em paz'));
        return {ok:true};
      }
      case 'seguir-padrao': {
        const feito = PL().aplicarPolitica(E);
        marcar(feito.alvo ? _t('Seguir padrão — atacar {alvos}', {alvos:feito.alvo})
                          : _t('Seguir padrão — ir em paz'));
        return {ok:true};
      }
      case 'seguir-padrao-praca': {
        const pol = PL().politicas(E);
        const og = PL().outrosJogosNaCidade(E, E.data.semana)
          .find(x=>x.chave === b.args.chaveJogo);
        if(og){
          const alvos = PL().alvosDaPolitica(E, og.visitantes, pol.outros);
          const alvo = alvos.length ? alvos[0] : null;
          if(alvo) PL().definirInvestida(E, og.chave,
            {alvo:alvo.id, como:'arredores', olheiro:null});
          marcar(alvo ? _t('Seguir padrão — cair em cima da {nome}', {nome:alvo.torcida.nome})
                      : _t('Seguir padrão — deixar passar'));
        }else marcar(_t('Seguir padrão — deixar passar'));
        return {ok:true};
      }
      case 'fugir-defesa': {
        marcar();
        naoDesceu(E, E.ataqueMarcado);
        return {ok:true};
      }
      case 'abandonar-escolta': {
        /* deixar o aliado apanhando sozinho cobra a relação */
        const d = m.dados || {};
        if(d.aliado){
          E.relacoes[d.aliado] = U.limitar(
            (E.relacoes[d.aliado]||0) - TO.relacoes.REL.largarAliado, -100, 100);
          mensagemDe(E, d.aliado, _t('A {nome} vem a público lamentar: nosso pessoal apanhou {emCidade} e a {nossa}, que se diz aliada, não desceu. Viemos de longe confiando. Fica registrado.',
            {nome:(M().torcida(d.aliado)||{}).nome || '', emCidade:emPraca(E.torcida.mapa), nossa:E.torcida.nome}), 'cobranca');
        }
        marcar();
        return {ok:true};
      }

      /* o bar do rival da cidade (texto do dono, 18/08/2026): abre a
         mesma cena do ataque manual, com o mesmo limite semanal */
      case 'atacar-bar-rival': {
        const r = TO.acoes.executar(E, 'atacar', {alvo:(m.dados||{}).alvo, bairro:(m.dados||{}).bairro || ''});
        if(!(r && r.ok)){
          marcar(_t('Atacar o bar — não rolou'));
          m.consequencia = r && r.msg ? _t('Não rolou: {motivo}', {motivo:r.msg}) : _t('Não rolou.');
          return {ok:true};
        }
        marcar();
        return {ok:true, abrir:{tela:'cena-acao', args:{cena:r.cena},
                                simular: !!b.simular}};
      }

      /* O BOTE NA RESENHA (texto do dono, 21/09/2026): a nossa zona
         (até 20) desce na casa de piscina onde a zona deles (até 20)
         está de resenha com a faixa estendida. Abre a cena direto,
         como a descida da filial, e fecha por `fecharAtaque` — sem
         saque, que casa de praia não tem caixa; o prêmio é a faixa. */
      case 'atacar-casa-rival': {
        const d = m.dados || {};
        const rival = M().torcida(d.rival);
        if(!rival){
          marcar(_t('Dar o bote — não rolou'));
          m.consequencia = _t('Não rolou: a torcida sumiu do mapa.');
          return {ok:true};
        }
        /* DAR O BOTE SEMPRE ABRE A CENA (ordem do dono, 21/09/2026): a
           resenha é uma oportunidade que a diretoria trouxe, não o
           ataque manual da semana — o limite de um bonde por semana do
           `atacar` não vale aqui, e este bote também não gasta a vez
           dele. Antes, com bar ou casa já atacados na semana, o botão
           respondia "não rolou" e o dono não entendeu a mensagem. */
        const zona = TO.acoes.bondeDaZona(E, d.zona);
        if(zona.length < 4){
          marcar(_t('Dar o bote — não rolou'));
          m.consequencia = _t('Não rolou: a zona não tem gente de pé.');
          return {ok:true};
        }
        const deles = TO.acoes.efetivoDaZona(E, rival);
        marcar();
        return {ok:true, abrir:{tela:'cena-acao', args:{cena:{
          cena:'casa-piscina', acao:'atacar',
          escalacao: zona, efetivoRival: deles,
          alvo:{torcidaId:rival.id, nome:rival.nome, deQuem:rival.nome,
                tipo:'casa', cena:'casa-piscina', zona:d.zona,
                bairro:d.bairro || '',
                nossos:zona.length, efetivo:deles}}},
          simular: !!b.simular}};
      }
      /* A REUNIÃO DA ZONA DELES NA PRAÇA (pedido do dono, 01/10/2026): a
         nossa zona (até 20) chega na praça onde a zona deles (até 20) está
         reunida em roda. A mesma régua da casa de piscina, na cena
         `praca-reuniao`; os pontos de domínio caem no bairro do alvo. */
      case 'atacar-reuniao-rival': {
        const d = m.dados || {};
        const rival = M().torcida(d.rival);
        if(!rival){
          marcar(_t('Pegar a reunião — não rolou'));
          m.consequencia = _t('Não rolou: a torcida sumiu do mapa.');
          return {ok:true};
        }
        const zona = TO.acoes.bondeDaZona(E, d.zona);
        if(zona.length < 4){
          marcar(_t('Pegar a reunião — não rolou'));
          m.consequencia = _t('Não rolou: a zona não tem gente de pé.');
          return {ok:true};
        }
        const deles = TO.acoes.efetivoDaZona(E, rival);
        marcar();
        return {ok:true, abrir:{tela:'cena-acao', args:{cena:{
          cena:'praca-reuniao', acao:'atacar',
          escalacao: zona, efetivoRival: deles,
          alvo:{torcidaId:rival.id, nome:rival.nome, deQuem:rival.nome,
                tipo:'reuniao', cena:'praca-reuniao', zona:d.zona,
                bairro:d.bairro || '', mapa:d.mapa || null,
                nossos:zona.length, efetivo:deles}}},
          simular: !!b.simular}};
      }
      case 'ignorar-casa-rival': {
        marcar();
        TO.estado.mexerIndicador(E, 'prestigio', -0.2,
          _t('Deixamos a resenha do rival quieta'));
        TO.estado.mexerIndicador(E, 'moral', -1,
          _t('Deixamos a resenha do rival quieta'));
        m.consequencia = _t('Deixamos quieto. Prestígio −1 · Moral −5.');
        return {ok:true};
      }

      /* a descida do núcleo da SUB-SEDE (dono, 26/08/2026; cena jogável
         por ordem do dono, 31/08/2026): o olheiro de lá sugeriu, o
         chefe mandou — o "Atacar" ABRE A CENA do ataque a bar com a
         escalação do núcleo da sub-sede, e o fechamento segue pela
         porta de sempre (fecharAtaque), valendo prestígio como
         qualquer ataque a bar. */
      case 'filial-ataque': {
        const d = m.dados || {};
        const rival = M().torcida(d.rival);
        const nucleo = TO.membros.aptosDaFilial(E, d.cidade);
        if(!rival || nucleo.length < 4){
          marcar(_t('Atacar — não rolou'));
          m.consequencia = _t('Não rolou: o núcleo de lá não tem gente de pé.');
          return {ok:true};
        }
        /* a subsede rival (11/10/2026): quem está lá é o núcleo dela */
        const naSubsede = d.tipo === 'subsede';
        const fl = naSubsede ? (((E.mundoTorcidas || {})[rival.id] || {}).filiais || []).find(x => x.cidade === d.cidade) : null;
        if(naSubsede && !fl){
          marcar(_t('Atacar — não rolou'));
          m.consequencia = _t('Não rolou: a subsede deles fechou as portas.');
          return {ok:true};
        }
        const ef = TO.acoes.efetivoDePe(E, rival) || 30;
        const defensores = naSubsede ? Math.max(4, Math.round(fl.membros || 4))
                                     : Math.min(40, Math.max(4, Math.round(ef * 0.35)));
        const cena = naSubsede ? 'subsede' : 'bar';
        const cid = TO.financeiro.nomeCidade(d.cidade);
        marcar();
        return {ok:true, abrir:{tela:'cena-acao', args:{cena:{
          cena, acao:'atacar',
          escalacao: nucleo, efetivoRival: defensores,
          alvo:{torcidaId:rival.id, nome: naSubsede ? `${rival.nome} Sub-Sede ${cid}` : rival.nome, deQuem:rival.nome,
                tipo: naSubsede ? 'subsede' : 'bar', cena,
                bairro:cid, subsedeCidade: naSubsede ? d.cidade : null,
                nossos:nucleo.length, efetivo:defensores}}}}};
      }

      /* O BOTE NA CARAVANA RIVAL (ordem do dono, 31/08/2026): a cena
         abre na pista ou na praça, o nosso lado é o núcleo da
         sub-sede e o rival é a caravana QUE VIAJOU — o número da
         mensagem, não a torcida inteira. */
      case 'filial-caravana': {
        const d = m.dados || {};
        const rival = M().torcida(d.rival);
        const nucleo = TO.membros.aptosDaFilial(E, d.cidade);
        if(!rival || nucleo.length < 4){
          marcar(_t('Atacar — não rolou'));
          m.consequencia = _t('Não rolou: o núcleo de lá não tem gente de pé.');
          return {ok:true};
        }
        const viajaram = Math.max(4, d.n || 10);
        marcar();
        return {ok:true, abrir:{tela:'cena-acao', args:{cena:{
          cena: d.cena === 'praca' ? 'praca' : 'rua', acao:'atacar',
          escalacao: nucleo, efetivoRival: viajaram,
          /* a praça da sub-sede (o jogo 3D só tem a nossa em 3D) */
          foraDeCasa: d.cidade && d.cidade !== E.torcida.mapa ? d.cidade : null,
          alvo:{torcidaId:rival.id, nome:rival.nome, deQuem:rival.nome,
                tipo:'caravana', cena: d.cena === 'praca' ? 'praca' : 'rua',
                bairro:TO.financeiro.nomeCidade(d.cidade),
                nossos:nucleo.length, efetivo:viajaram}}}}};
      }

      /* recusas com preço (dono, 19/08/2026) */
      /* NINGUÉM DESCEU NA BRIGA DE BAIRRO (15/10/2026): o ponto vai pra eles
         e a conta é a de sempre de quem não desce */
      case 'bairro-ninguem': {
        marcar();
        const d = m.dados || {};
        const r = TO.dominio ? TO.dominio.transferir(E, d.cid, d.bairroId, d.rival, E.torcida.id, 'ninguem') : null;
        TO.estado.mexerIndicador(E, 'moral', -0.6, _t('Ninguém desceu em {bairro}', {bairro:d.bairro || ''}));
        TO.estado.mexerIndicador(E, 'prestigio', -0.7, _t('Ninguém desceu em {bairro}', {bairro:d.bairro || ''}));
        if(TO.relacoes.hostilidade) TO.relacoes.hostilidade(E, d.rival, 6);
        m.consequencia = _t('Ninguém desceu. Moral −3 · Prestígio −3,5 · Relação −6.') +
          (r && TO.dominio.linhaDoResultado ? ' ' + TO.dominio.linhaDoResultado(E, r) + '.' : '');
        return {ok:true};
      }
      /* a treta apostada e a LNT saíram (15/10/2026): o cartão de save
         antigo fecha sem efeito */
      case 'ignorar-treta': case 'lnt-wo': case 'cena-treta': {
        marcar();
        m.consequencia = _t('Esse assunto já passou.');
        return {ok:true};
      }
      case 'assalto-cena': {
        const o = operacaoDe(E, m);
        if(!o || o.feito || o.cancelado){ marcar(); return {ok:true}; }
        return {ok:true, abrir:{tela:'assalto-cena', msg:m, args:{op:o.id}, cancelavel:true, botao:idBotao}};
      }
      case 'ignorar-bar-rival': {
        marcar();
        TO.estado.mexerIndicador(E, 'prestigio', -0.2,
          _t('Deixamos o bar do rival quieto'));
        TO.estado.mexerIndicador(E, 'moral', -1,
          _t('Deixamos o bar do rival quieto'));
        m.consequencia = _t('Deixamos quieto. Prestígio −1 · Moral −5.');
        return {ok:true};
      }

      /* --- aniversários (textos do dono, 18/08/2026) --- */
      case 'aniv-ir': {
        marcar();
        const id = (m.dados||{}).torcida;
        mensagemDe(E, id, _t('A {nome} agradece de coração a presença dos irmãos da {nossa} na nossa festa de aniversário! Vocês deixaram a noite completa. Aqui a casa é sempre de vocês.',
          {nome:(m.dados||{}).nome || '', nossa:E.torcida.nome}), 'agradecimento', {em:(E.data.absoluto||0) + 1});
        TO.estado.lancar(E, _t('Presença na festa da {nome}', {nome:(m.dados||{}).nome}), -2000);
        E.relacoes = E.relacoes || {};
        const ganhoF = TO.relacoes.ganhoRepetido(E, E.torcida.id, id, 'festa',
                                                 TO.relacoes.REL.irAniversario);
        E.relacoes[id] = Math.max(-100, Math.min(100,
          TO.relacoes.nivel(E, id) + ganhoF));
        /* aparecer na festa é gesto: zera o relógio da indiferença */
        TO.relacoes.marcarAjuda(E, id);
        m.consequencia = _t('Fomos. +{n} de relação com a {nome}.',
                            {n:ganhoF, nome:(m.dados||{}).nome});
        return {ok:true};
      }
      case 'aniv-nao': {
        marcar();
        const id = (m.dados||{}).torcida;
        E.relacoes = E.relacoes || {};
        E.relacoes[id] = Math.max(-100, Math.min(100,
          TO.relacoes.nivel(E, id) - TO.relacoes.REL.furarAniversario));
        /* furar aniversário de aliado queima na rua (régua do dono,
           18/08/2026): −2 de prestígio na régua de 0-100 */
        TO.estado.mexerIndicador(E, 'prestigio', -0.4,
          _t('Furamos o aniversário da {nome}', {nome:(m.dados||{}).nome}));
        m.consequencia = _t('Ficamos em casa. −{n} de relação com a {nome} · Prestígio nosso −2.',
                            {n:TO.relacoes.REL.furarAniversario, nome:(m.dados||{}).nome});
        return {ok:true};
      }
      case 'aniv-festa': {
        marcar();
        m.consequencia = aplicarFestaAniv(E, m.dados || {}, idBotao);
        return {ok:true};
      }
      /* --- as telas que DÃO PRA CANCELAR (correção do dono,
         21/08/2026): abrir não é responder. Estas não marcam nada
         aqui — quem marca é o Confirmar delas. Fechar volta pro feed
         com a decisão ainda de pé e o relógio parado, que é o que o
         `travado(E)` faz enquanto a mensagem não tem resposta.
         Antes elas marcavam na abertura, e fechar a tela valia como
         ter decidido: o turno era consumido sem nada ter acontecido. */
      case 'status-sim': {
        const S = E.statusRel = E.statusRel || {visto:{}, recusa:{}};
        S.visto[b.args && b.args.de || m.dados.de] = 'neutro';
        marcar();
        m.consequencia = m.dados.antes === 'rival'
          ? _t('A treta com a {nome} esfriou de vez: neutras.', {nome:m.dados.nome})
          : _t('A aliança com a {nome} acabou: neutras.', {nome:m.dados.nome});
        return {ok:true};
      }
      case 'status-nao': {
        const S = E.statusRel = E.statusRel || {visto:{}, recusa:{}};
        const id = m.dados.de, antes = m.dados.antes;
        E.relacoes[id] = BEIRA[antes];
        S.visto[id] = antes;
        S.recusa[id] = TO.relacoes.semanaAbs(E);
        marcar();
        m.consequencia = antes === 'rival'
          ? _t('A {nome} segue rival (−16). Se nada mudar, eles perguntam de novo em {n} semanas.',
               {nome:m.dados.nome, n:RECUSA_STATUS})
          : _t('A aliança com a {nome} fica (+20). Sem ajuda, ela esfria de novo.', {nome:m.dados.nome});
        return {ok:true};
      }
      case 'interm-sim': {
        const d = m.dados || {};
        const S = E.statusRel = E.statusRel || {visto:{}, recusa:{}};
        const v = TO.relacoes.nivel(E, d.alvo);
        /* +25 no mínimo: a +20 cravado, dois meses secos já devolviam a
           pergunta de "encerra a aliança?" */
        E.relacoes[d.alvo] = U.limitar(Math.max(v + 15, 25), -100, 100);
        E.relacoes[d.de]   = U.limitar(TO.relacoes.nivel(E, d.de) + 3, -100, 100);
        S.visto[d.alvo] = 'aliado';
        marcar();
        m.consequencia = _t('A {nome} sentou os dois: a {alvo} agora é aliada ({v}) · +3 com a {nome}.',
          {nome:d.nome, alvo:d.alvoNome, v:Math.round(E.relacoes[d.alvo])});
        return {ok:true};
      }
      case 'interm-nao': {
        const d = m.dados || {};
        E.relacoes[d.de] = U.limitar(TO.relacoes.nivel(E, d.de) - 3, -100, 100);
        marcar();
        m.consequencia = _t('Ficou como está. A {nome} não gostou: −3.', {nome:d.nome});
        return {ok:true};
      }
      case 'paz-sim': {
        const d = m.dados || {};
        const S = E.statusRel = E.statusRel || {visto:{}, recusa:{}};
        S.visto = S.visto || {}; S.recusa = S.recusa || {};
        /* a treta ZERA: o rival vai pro meio do neutro. Zerando o número
           o status já é "Neutro", e `visto` anda junto pra mudança não
           voltar como pergunta de status no dia seguinte. */
        E.relacoes[d.alvo] = 0;
        E.relacoes[d.de]   = U.limitar(TO.relacoes.nivel(E, d.de) + 3, -100, 100);
        S.visto[d.alvo] = 'neutro';
        marcar();
        m.consequencia = _t('A {nome} sentou os dois: a treta com a {alvo} acabou — neutro daqui pra frente · +3 com a {nome}.',
          {nome:d.nome, alvo:d.alvoNome});
        return {ok:true};
      }
      case 'paz-nao': {
        const d = m.dados || {};
        E.relacoes[d.de] = U.limitar(TO.relacoes.nivel(E, d.de) - 3, -100, 100);
        marcar();
        m.consequencia = _t('A treta com a {alvo} fica de pé. A {nome} não gostou: −3.',
          {nome:d.nome, alvo:d.alvoNome});
        return {ok:true};
      }
      case 'eixo-sim': {
        const d = m.dados || {};
        const r = TO.eixos.entrar(E, d.de, E.torcida.id);
        marcar();
        const nome = id => (M().torcida(id)||{}).nome || id;
        m.consequencia = !r ? _t('Não rolou.')
          : _t('Dentro do {eixo}.', {eixo:d.nome}) + ' ' +
            (r.novasAliadas.length ? _t('Novas aliadas: {lista}.', {lista:r.novasAliadas.map(nome).join(', ')}) + ' '
                                   : _t('Já éramos aliados de todos.') + ' ')+
            (r.novosRivais.length ? _t('Novos rivais: {lista}.', {lista:r.novosRivais.map(nome).join(', ')}) : '');
        return {ok:true};
      }
      case 'eixo-aceita': {
        const d = m.dados || {};
        const r = TO.eixos.entrar(E, d.de, d.torcida);
        marcar();
        const nome = id => (M().torcida(id)||{}).nome || id;
        m.consequencia = !r ? _t('Não rolou.')
          : _t('A {nome} está dentro do {eixo}.', {nome:nome(d.torcida), eixo:d.nome}) + ' ' +
            (r.novasAliadas.includes(E.torcida.id) || TO.relacoes.nivel(E, d.torcida) >= 20
              ? _t('Aliada nossa agora.') : '');
        return {ok:true};
      }
      case 'eixo-veta': {
        const d = m.dados || {};
        TO.eixos.vetar(E, d.de, d.torcida);
        marcar();
        const nome = id => (M().torcida(id)||{}).nome || id;
        m.consequencia = _t('A gente vetou a {nome} no {eixo}.', {nome:nome(d.torcida), eixo:d.nome});
        return {ok:true};
      }
      case 'eixo-nao': {
        const d = m.dados || {};
        TO.eixos.recusar(E, d.de, d.porta);
        marcar();
        m.consequencia = _t('Ficamos de fora do {eixo}. −3 com a {nome}.',
                            {eixo:d.nome, nome:(M().torcida(d.porta)||{}).nome || ''});
        return {ok:true};
      }
      case 'fechar-semana': {
        /* o plano já foi escrito pelos controles do cartão; fechar é
           o `confirmar` de sempre — gasta ação, paga recepção e
           investida, e a estrada continua compromisso da semana.
           NUMA SEMANA COM DOIS JOGOS NOSSOS (correção do dono,
           22/09/2026), o botão fecha os DOIS planos — cada um do seu
           jogo, achado pela agenda do clube, não só o do `proximoJogo`. */
        const meu = M().time(E.torcida.clubeId);
        const jogos = (E.temporada && meu)
          ? TO.competicoes.jogosDaSemana(E, meu.id, E.data.semana)
              .map(a => TO.estado.fichaDoJogo(E, a))
          : (E.proximoJogo ? [E.proximoJogo] : []);
        let gasto = 0, investidas = 0;
        for(const jg of jogos){
          const r = PL().confirmar(E, jg);
          if(r){ gasto += r.gasto || 0; investidas += r.investidas || 0; }
        }
        marcar();
        const j = E.proximoJogo, p = PL().plano(E, j);
        const est = j && !j.casa ? PL().estimativaCaravana(E, j) : null;
        const alvo = p.intencao !== 'paz' && p.alvoTorcida ? M().torcida(p.alvoTorcida) : null;
        const outro = jogos.find(jg => j && jg.chave !== j.chave);
        m.consequencia = (est ? _t('Caravana: {n} para {cidade}.', {n:est.vao, cidade:j.cidadeAdv || _t('fora')}) + ' ' : '')+
          (alvo ? _t('Plano: em cima da {nome}.', {nome:alvo.nome}) : _t('Plano: ir em paz.'))+
          (outro ? ' ' + _t('O outro jogo da semana também está fechado.') : '')+
          (gasto ? ' ' + _t('{valor} pagos agora.', {valor:U.dinheiro(gasto)}) : '');
        return {ok:true};
      }
      case 'tela-ataque':
      case 'tela-caravana':
        return {ok:true, abrir:{tela:b.acao, args:b.args || {}, msg:m,
                                simular: !!b.simular,
                                cancelavel:true, botao:idBotao}};

      /* --- as que JÁ SÃO a ação: a cena aconteceu no clique, e as
         duas de abertura não têm o que cancelar (não existe outro
         botão nelas) --- */
      case 'tela-ideologia':
      case 'painel-expediente':
      case 'cena-guerra':
      case 'cena-defesa':
      case 'cena-escolta':
      case 'cena-bairro':
        marcar();
        return {ok:true, abrir:{tela:b.acao, args:b.args || {}, msg:m,
                                simular: !!b.simular}};
      case 'painel':
        /* link informativo não consome nada */
        m.respondido = null;
        return {ok:true, abrir:{tela:'painel', args:b.args || {}}};
    }
    return {ok:false};
  }

  /* A RESPOSTA QUE VEM DA TELA (correção do dono, 21/08/2026): as
     telas canceláveis são abertas sem responder a mensagem, e chamam
     isto no Confirmar delas. Sem isso a decisão ficaria de pé pra
     sempre e o relógio nunca voltaria a andar. */
  function marcarResposta(E, idMsg, idBotao, rot){
    const m = (E.feed || []).find(x => x.id === idMsg);
    if(!m || m.respondido) return false;
    const b = (m.botoes || []).find(x => x.id === idBotao);
    m.respondido = {botao:idBotao, rot: rot || (b && b.rot) || _t('feito')};
    return true;
  }

  /* NÃO DESCER É ENTREGAR: a defesa se resolve como derrota sem cena.
     Mora aqui, e não dentro do botão, porque o itinerário do dia de
     jogo oferece a mesma escolha nas paradas dele — e a conta tem de
     ser a mesma, saindo pela mesma porta. */
  function naoDesceu(E, a){
    if(!a || a.resolvido) return null;
    a.resolvido = true;
    const alvo = alvoDaDefesa(E, a);
    alvo.nossos = 0;                  // ninguém desceu: não houve briga
    return TO.acoes.fecharCena(E, {acao:'defender', alvo},
                               {ganhamos:false, membros:[],
                                caidosMandante:0, caidosVisitante:0});
  }

  /* o alvo que `fecharDefesa` espera, montado do ataque marcado */
  function alvoDaDefesa(E, a){
    const o = M().torcida(a.torcida) || {nome:a.nome};
    const est = TO.planejamento.estimativaCaravana(E);
    /* ataque vindo de FILIAL (dono, 25/08/2026): o nome já vem
       decorado ("Jovem Fla Sub-Sede Fortaleza") e o efetivo é o do
       núcleo local, não o da torcida inteira */
    return {cobranca: !!a.cobranca, torcidaId:a.torcida, nome:a.nome || o.nome,
            tipo: a.alvo === 'emboscada' ? 'emboscada'
                : a.alvo === 'bar' ? 'bar' : a.alvo,
            cena: a.cena,
            /* o bairro do ataque marcado (a reunião, a casa) e, na
               estrada, a chave da entrada da praça (02/10/2026) */
            bairro: a.bairro || '', mapa: a.mapa || null, chave: a.chave || null,
            estadio: a.estadio || null,
            /* a zona da resenha atacada: é ela que aparece no feed */
            zona: a.zona || null,
            efetivo: a.efetivo || TO.acoes.efetivoDePe(E, o) || 30,
            nossos: a.alvo === 'emboscada' && est ? est.vao
                   : TO.membros.aptosParaOEstadio(E).length,
            rateio: a.alvo === 'emboscada' && est ? est.rateio : 0};
  }

  /* o apito final da partida ao vivo: fecha a decisão e libera o
     relógio — quem chama é o cartão, quando a barra chega aos 90' */
  function encerrarPartida(E, idMsg){
    caixas(E);
    const m = E.feed.find(x=>x.id === idMsg);
    if(!m || m.kind !== 'partida' || m.respondido) return {ok:false};
    const d = m.dados || {};
    m.respondido = {botao:'fim', rot:_t('Fim de jogo')};
    /* O FIM DA NOSSA PARTIDA CONTA A VAGA (crivo do dono, 22/08/2026):
       empatou no mata-mata, a linha dizia só o placar do tempo normal e
       o jogador ficava sem saber quem passou. E "pelo Copa do Brasil"
       virou "pela": o artigo agora sai do mesmo `pelaComp` do resto. */
    const pen = d.pen;
    const quemPassa = pen ? (pen.c > pen.f ? d.casa : d.fora) : '';
    /* o "Final: …" guardado à parte: o cartão com o placar de TV o tira */
    d.finalTxt = _t('Final: {casa} {gc} × {gf} {fora}{comp}.',
                    {casa:d.casa, gc:d.gc, gf:d.gf, fora:d.fora,
                     comp:d.comp ? pelaComp(d.comp) : ''});
    m.consequencia = d.finalTxt +
                     (pen ? ' ' + _t('Nos pênaltis, {a} a {b}: quem passa é o {time}.',
                                     {a:Math.max(pen.c,pen.f), b:Math.min(pen.c,pen.f), time:quemPassa}) : '');
    /* apito final: a rede e a Gazeta podem falar dos resultados do dia */
    passo('resultado guardado', ()=>soltarDepoisDoJogo(E));
    return {ok:true};
  }

  return {_filialSugestaoDeHoje: filialSugestaoDeHoje, _filialDeHoje: filialDeHoje, _quemAtacaASubsede: quemAtacaASubsede, INTERVALO_DROP, tbtDaSemana, lembrancasDe, anotarLazer, lazerDeOntem,
          propor, dropar, pendentes, travado, decisaoAberta, pautaClubeParaTela, decidirPautaClube, reuniaoClubeDeHoje, ofertaDoClubeHoje, aniversariosDeHoje,
          abertura, eventosDoDia, emboscadaDaViagem,
          mundoDeHoje,
          registrarConfronto, responder, marcarResposta, responderAniversario, responderFestaDaPauta, convitesDe, responderConvite, pautaFestas, pautaAniversarios, pautaAssalto, fecharPautaAssalto, fecharPautaFesta, mensagemBrigaNaFesta, invasaoDeHoje, investigacaoDeHoje, sugestaoDeInvasaoHoje, diaDaReuniao,
          mensagemDe, mensagensNaoLidas, lerMensagens, ganchos, responderMensagemDe,
          curtidasDe, curtimos, nossaCasaNoFeed, partidaPendente, publicarAgendadas, postDoJornal, brigasDoMundoHoje, JORNAIS,
          oculto, podeEsconder, naturezaDe, perfilDe, pararDeSeguir, voltarASeguir, mostrarMenos, mostrarNormal,
          seguindo, seguir, seguirTodos, clubesDaNoticia, importante,
          frase:{emPraca, pelaCompeticao, noUltimoDia, noDia: dia => NO_DIA[dia] || NO_DIA[6]},
          tretas, tretasNaoLidas, lerTretas, FREIO_OLHEIRO,
          abrirLote, fecharLote,
          avisoDoOlheiro, nivelDaCampana,
          alvoDaDefesa, encerrarPartida, pautaDosJogos, pautaDaCidade, semanaDeHoje,
          statusDeHoje, eixosDoDia, reuniaoDeHoje, bairroDeHoje, planoDosBairros, cenaDoBairro, escolherRival, bairroDaTurma,
          caixaReuniao, pautar, pautaAberta, decidirPauta, fecharReuniao,
          mesaDaReuniao, pautaBote, boteDeHoje, assaltoDeHoje, assaltoSimulado, textoDaOperacao, diaLivre, proximoDiaLivre, alvoDoBar, alvoDaCasa,
          pautaAproximacao, pautaPaz, pautaAfastar,
          linhaDeConsequencia, nomeDaCena, NOME_DIA,
          SOFRIDO, previaDaBriga,
          opcoesDeRecrutamento, escolherRecrutamento, naoDesceu, ataqueSofridoHoje, responderEntrevista, assuntoClubeDeHoje,
          entrevistaDeHoje, protestoNoCT,
          registrarObra, obraInteressa, obraDeHoje, barQuebradoRecente,
          veredictoDeHoje, desfechoDaCompeticao, julgarCampanha};
})();
