/* =========================================================
   RELAÇÃO COM O CLUBE (pedido do dono, 18/09/2026)

   Um medidor à parte de moral e prestígio, na régua de 0 a
   100: mede o quanto a TORCIDA está alinhada com o CLUBE que
   ela apoia — presença nos jogos, disciplina no dia de jogo,
   e o que ela diz da diretoria e da temporada quando alguém
   pergunta. A régua de 0–20 de `indicadores` não serve aqui:
   o dono pediu 0 a 100 de propósito, e os quatro degraus de
   benefício (25/50/75/100) pedem números redondos que só a
   escala cheia dá.

   NASCE EM 50 — nem torcida contra, nem torcida de joelhos.
   Sobe com presença em jogo, desce com bagunça e crítica
   pública; os BENEFÍCIOS (ingresso, loja, caravana) só saem
   daqui — quem lê o nível e aplica é cada sistema por conta
   própria (financeiro pro comércio e pra caravana, o feed pro
   dia de jogo em casa).
   ========================================================= */
window.TO = window.TO || {};

TO.relacaoClube = (function(){
  const U = TO.util;

  const PRECO_INGRESSO = 10;

  /* =======================================================
     OS QUATRO DEGRAUS (tabela do dono, 18/09/2026)
     0–25 não dá nada; dali pra cima, ingresso sempre sobe
     junto — e só nos dois de cima é que loja e caravana
     entram.
     ======================================================= */
  const FAIXAS = [
    {min:0,  max:25,  ingressos:0,    lojaBuff:0,    caravana:0,
     rot:_t('ruim')},
    {min:26, max:50,  ingressos:0.10, lojaBuff:0,    caravana:0,
     rot:_t('morna')},
    {min:51, max:75,  ingressos:0.30, lojaBuff:0.05, caravana:0,
     rot:_t('boa')},
    {min:76, max:100, ingressos:0.60, lojaBuff:0.15, caravana:0.20,
     rot:_t('ótima')}
  ];
  function faixaDe(v){
    for(const f of FAIXAS) if(v <= f.max) return f;
    return FAIXAS[FAIXAS.length - 1];
  }

  function nivel(E){
    if(!E) return 50;
    if(E.relacaoClube == null) E.relacaoClube = 50;
    return E.relacaoClube;
  }

  /* o livro da relação com o clube, no mesmo espírito do livro de
     moral e prestígio (`TO.estado.mexerIndicador`) — motivo sempre
     junto, é o que a sub-tela mostra item a item */
  /* `tipo` É PRA QUEM LÊ, `motivo` É PRA QUEM OLHA (21/09/2026).
     A pauta da entrevista perguntava "teve briga recente?" rodando
     /^Briga/ no motivo — quer dizer, decidindo estado de jogo pela
     redação de uma frase de tela. Trocar "Briga nos arredores" por
     "Confusão nos arredores" apagava a pergunta sem erro nenhum:
     ela só deixava de aparecer. Quem grava agora diz o tipo. */
  function mexer(E, delta, motivo, tipo){
    if(!E || !delta) return 0;
    const antes = nivel(E);
    E.relacaoClube = U.limitar(antes + delta, 0, 100);
    const real = Math.round((E.relacaoClube - antes) * 10) / 10;
    if(real){
      E.relacaoClubeHistorico = E.relacaoClubeHistorico || [];
      E.relacaoClubeHistorico.unshift({
        dia:`${E.data.semana}/${E.data.dia}`, ano:E.data.ano,
        delta: real, motivo: motivo || '', t: tipo || ''});
      if(E.relacaoClubeHistorico.length > 200)
        E.relacaoClubeHistorico.pop();
    }
    return real;
  }

  /* OS ACORDOS DA REUNIÃO COM O CLUBE (dono, 23/11/2026), que valem até o fim da temporada (`acordoClube.ano`): o repasse
     pra torcida menor corta 20% da nossa cota, e a promessa de menos briga na arquibancada dá 10% a mais — até a primeira
     briga na arquibancada (`quebrada`). A doação de material soma 15% na loja por 60 dias (`doacaoClubeAte`). */
  const acordo = E => { const a = E && E.acordoClube; return a && E.data && a.ano === E.data.ano ? a : null; };
  const multIngressos = E => { const a = acordo(E); return a ? (a.repasse ? 0.8 : 1) * (a.promessa && !a.quebrada ? 1.10 : 1) : 1; };
  const doacaoAtiva = E => !!E && (E.doacaoClubeAte || 0) > ((E.data && E.data.absoluto) || 0);
  const multLoja      = E => 1 + faixaDe(nivel(E)).lojaBuff + (doacaoAtiva(E) ? 0.15 : 0);
  const abateCaravana = E => faixaDe(nivel(E)).caravana;
  const pctIngressos  = E => faixaDe(nivel(E)).ingressos;

  /* QUANTOS INGRESSOS A TORCIDA VENDE PROS PRÓPRIOS MEMBROS, num jogo
     em casa: a fatia da faixa vezes o efetivo total (não só quem foi
     de fato — é venda antecipada, o critério é ser membro). */
  function ingressosDoJogo(E){
    const pct = pctIngressos(E);
    if(!pct) return {n:0, valor:0, pct:0};
    const n = Math.round((E.membros || []).length * pct * multIngressos(E));
    return {n, valor: n * PRECO_INGRESSO, pct};
  }

  /* =======================================================
     PRESENÇA EM JOGO (tabela do dono, 18/09/2026)
     Em casa só a faixa de cima paga; fora, o degrau mais alto
     que a caravana alcançou — não soma os três, é o teto.
     ======================================================= */
  function pontosPorPresenca(E, pct, casa){
    let delta = 0;
    if(casa){
      if(pct > 0.8) delta = 2;
    } else {
      if(pct > 0.6) delta = 6;
      else if(pct > 0.4) delta = 4;
      else if(pct > 0.2) delta = 1;
    }
    if(delta) mexer(E, delta, casa
      ? _t('Casa cheia: {pct}% dos membros no estádio', {pct:Math.round(pct*100)})
      : _t('Caravana forte: {pct}% dos membros na viagem', {pct:Math.round(pct*100)}));
    return delta;
  }

  /* =======================================================
     BRIGA EM DIA DE JOGO (tabela do dono, 18/09/2026)
     Nos arredores incomoda menos que dentro da arquibancada —
     é a arena do clube, não a rua — e em casa pesa mais que
     fora, porque é a imagem da torcida na frente da própria
     cidade.
     ======================================================= */
  const PONTOS_BRIGA = {
    arredores:    {casa:-6,  fora:-4},
    arquibancada: {casa:-10, fora:-6}
  };
  function pontosPorBriga(E, tipo, casa){
    const t = PONTOS_BRIGA[tipo];
    if(!t) return 0;
    const delta = casa ? t.casa : t.fora;
    /* a briga na arquibancada quebra a promessa da reunião: o bônus de ingressos acaba */
    const ac = tipo === 'arquibancada' ? acordo(E) : null;
    if(ac && ac.promessa && !ac.quebrada){ ac.quebrada = true;
      if(TO.feed && TO.feed.propor) TO.feed.propor(E, {kind:'clube', peso:'info', tipo:'ruim', voz:'diretor', chave:`promessa-quebrada|${E.data.ano}`,
        texto:_t('A briga na arquibancada quebrou o acordo com o clube: os 10% a mais de ingressos acabaram nesta temporada.')}); }
    mexer(E, delta, tipo === 'arquibancada'
      ? (casa ? _t('Briga na arquibancada, jogo em casa') : _t('Briga na arquibancada, jogo fora'))
      : (casa ? _t('Briga nos arredores do estádio, jogo em casa') : _t('Briga nos arredores do estádio, jogo fora')),
      'briga');
    return delta;
  }

  /* =======================================================
     A SEQUÊNCIA DO CLUBE EM CAMPO
     Guarda o resultado de cada jogo (V/E/D), o suficiente pra
     saber se o protesto na porta do CT faz sentido: 3 ou mais
     derrotas nos últimos 5 jogos. Régua do autor — o dono não
     cravou o número, e esta é a leitura mais direta do "observe
     a sequência ruim na tabela" que ele pediu.
     ======================================================= */
  function registrarResultadoClube(E, venceu, perdeu){
    E.sequenciaClube = E.sequenciaClube || [];
    E.sequenciaClube.unshift(venceu ? 'V' : perdeu ? 'D' : 'E');
    if(E.sequenciaClube.length > 8) E.sequenciaClube.length = 8;
  }
  function sequenciaRuim(E){
    const s = (E.sequenciaClube || []).slice(0, 5);
    return s.filter(x => x === 'D').length >= 3;
  }
  const derrotasRecentes = E => (E.sequenciaClube || []).slice(0, 5)
    .filter(x => x === 'D').length;

  return {PRECO_INGRESSO, FAIXAS, faixaDe, nivel, mexer,
          multLoja, abateCaravana, pctIngressos, ingressosDoJogo, acordo, multIngressos, doacaoAtiva,
          pontosPorPresenca, pontosPorBriga,
          registrarResultadoClube, sequenciaRuim, derrotasRecentes};
})();

;

/* =========================================================
   A FESTA DE ANIVERSÁRIO DA TORCIDA (pedido do dono, 23/11/2026)
   Uma por ano, no aniversário da torcida, numa casa de festas
   alugada: R$ 8.000 de aluguel mais o cachê da atração, e o ingresso
   de R$ 10 a 80. O público sai da moral, do preço e da fama da
   atração (a previsão aparece antes de confirmar); a receita é o
   ingresso mais o bar. Na festa as aliadas ficam nos camarotes — as
   que são rivais entre si em lados opostos —, o presidente sobe no
   palco e escolhe o discurso, e duas aliadas rivais podem sair na
   mão (10%; 4% se o discurso pediu união). Depois, a mensagem: de que
   lado a gente fica.
   ========================================================= */
TO.festaAniv = (function(){
  const U = TO.util;
  const ALUGUEL = 8000;
  const PRECO_MIN = 10, PRECO_MAX = 80, PRECO_PADRAO = 30;
  const BAR_POR_CABECA = 5;            // o que o bar deixa limpo por pessoa
  const CHANCE_BRIGA = 0.10, CHANCE_BRIGA_UNIAO = 0.04;
  const TREGUA_CUSTO = 5000;
  const GENEROS = [
    {id:'funk',      nome:'Funk'},
    {id:'pagode',    nome:'Pagode'},
    {id:'sertanejo', nome:'Sertanejo'},
    {id:'forro',     nome:'Forró'},
    {id:'rap',       nome:'Rap'}
  ];
  /* trinta atrações inventadas: 10 de funk, 5 de pagode, 5 de
     sertanejo, 5 de forró e 5 de rap. Fama de 1 a 5 estrelas; o cachê
     sobe com ela */
  const ARTISTAS = [
    {id:'mc-vulto',        nome:'MC Vulto do Asfalto',      genero:'funk',      fama:5, cache:60000},
    {id:'mc-lumi',         nome:'MC Lumi Lunar',            genero:'funk',      fama:4, cache:40000},
    {id:'mc-trovaozinho',  nome:'MC Trovãozinho da Laje',   genero:'funk',      fama:4, cache:34000},
    {id:'dj-tamborzao',    nome:'DJ Tamborzão Neon',        genero:'funk',      fama:3, cache:22000},
    {id:'mc-juju',         nome:'MC Juju do Morro Alto',    genero:'funk',      fama:3, cache:18000},
    {id:'mc-kaka',         nome:'MC Kaká Turbina',          genero:'funk',      fama:3, cache:15000},
    {id:'mc-lele',         nome:'MC Lelê Rajada',           genero:'funk',      fama:2, cache:9000},
    {id:'dj-grave',        nome:'DJ Grave de Concreto',     genero:'funk',      fama:2, cache:7000},
    {id:'mc-biel',         nome:'MC Biel Faixa Preta',      genero:'funk',      fama:1, cache:4000},
    {id:'mc-nando',        nome:'MC Nando Pipa Alta',       genero:'funk',      fama:1, cache:3000},
    {id:'roda-de-bamba',   nome:'Grupo Roda de Bamba',      genero:'pagode',    fama:5, cache:50000},
    {id:'batuque-na-laje', nome:'Batuque na Laje',          genero:'pagode',    fama:4, cache:30000},
    {id:'samba-de-sobra',  nome:'Samba de Sobra',           genero:'pagode',    fama:3, cache:16000},
    {id:'beco-estreito',   nome:'Pagode do Beco Estreito',  genero:'pagode',    fama:2, cache:8000},
    {id:'cavaquinho',      nome:'Cavaquinho de Fundo',      genero:'pagode',    fama:1, cache:3000},
    {id:'dalvan-delmiro',  nome:'Dalvan & Delmiro',         genero:'sertanejo', fama:5, cache:70000},
    {id:'edinho-viola',    nome:'Edinho Viola Branca',      genero:'sertanejo', fama:4, cache:36000},
    {id:'bras-bruninho',   nome:'Brás & Bruninho',          genero:'sertanejo', fama:3, cache:18000},
    {id:'lara-lauro',      nome:'Lara Moura & Lauro',       genero:'sertanejo', fama:2, cache:9000},
    {id:'ze-porteira',     nome:'Zé Porteira',              genero:'sertanejo', fama:1, cache:3000},
    {id:'pe-de-brasa',     nome:'Forró Pé de Brasa',        genero:'forro',     fama:5, cache:45000},
    {id:'xote-eletrico',   nome:'Trio Xote Elétrico',       genero:'forro',     fama:4, cache:26000},
    {id:'mandacaru-neon',  nome:'Banda Mandacaru Neon',     genero:'forro',     fama:3, cache:14000},
    {id:'lia-sanfona',     nome:'Lia Sanfona',              genero:'forro',     fama:2, cache:7000},
    {id:'ze-do-fole',      nome:'Zé do Fole Rachado',       genero:'forro',     fama:1, cache:2500},
    {id:'kalibre-norte',   nome:'Kalibre Norte',            genero:'rap',       fama:5, cache:55000},
    {id:'preta-verso',     nome:'Preta Verso',              genero:'rap',       fama:4, cache:30000},
    {id:'rima-de-concreto',nome:'Rima de Concreto',         genero:'rap',       fama:3, cache:15000},
    {id:'vandalo-sul',     nome:'Vândalo Sul',              genero:'rap',       fama:2, cache:8000},
    {id:'marmita-lirica',  nome:'Marmita Lírica',           genero:'rap',       fama:1, cache:3000}
  ];
  const artista = id => ARTISTAS.find(a => a.id === id) || null;

  /* os quatro discursos do presidente no palco */
  const DISCURSOS = [
    {id:'exaltar',  rot:'Exaltar a torcida',            nota:'+5 de moral'},
    {id:'provocar', rot:'Provocar o rival',             nota:'+4 de moral · −10 com o maior rival · mais chance de ataque no próximo mês'},
    {id:'uniao',    rot:'Pedir união dos aliados',      nota:'+6 com cada aliada presente · a chance de briga entre elas cai de 10% pra 4%'},
    {id:'cobrar',   rot:'Cobrar a diretoria do clube',  nota:'+3 de moral · −8 de relação com o clube'}
  ];

  /* A PREVISÃO (o que a tela mostra antes de confirmar). O público
     possível sai do tamanho da torcida (cada membro traz uns três), do
     bairro, do prestígio e da fama da atração; quem vai de fato sai da
     moral (o interesse) e do preço (caro afasta, barato atrai). Atração
     famosa segura melhor o ingresso caro. */
  function previsao(E, idArtista, preco){
    const a = artista(idArtista);
    if(!a) return null;
    const p = U.limitar(Math.round(+preco || PRECO_PADRAO), PRECO_MIN, PRECO_MAX);
    const membros = (E.membros || []).filter(m => !m.preso).length;
    const prest = (E.indicadores && E.indicadores.prestigio) || 0;            // 0 a 20
    const moral = ((E.indicadores && E.indicadores.moral) || 0) / 20;        // 0 a 1
    const potencial = Math.round(membros * 4 + 250 + a.fama * 140 + prest * 15);
    const interesse = U.limitar(0.35 + moral * 0.45 + a.fama * 0.04, 0.2, 1);
    const kPreco = U.limitar(1.25 - (p - PRECO_MIN) / (PRECO_MAX - PRECO_MIN) * 0.95
                             + a.fama * 0.03 * (p / PRECO_MAX), 0.25, 1.25);
    const publico = Math.round(potencial * U.limitar(interesse * kPreco, 0.05, 1));
    const ingressos = publico * p, bar = publico * BAR_POR_CABECA;
    const custo = ALUGUEL + a.cache;
    /* a moral do show (na escala de 0 a 100): a fama da atração, e
       casa cheia ainda soma */
    const lotacao = publico / Math.max(1, potencial);
    const moralShow = a.fama * 2 + (lotacao >= 0.7 ? 2 : 0);
    return {artista:a, preco:p, potencial, publico, ingressos, bar, receita:ingressos + bar,
            custo, lucro:ingressos + bar - custo, moral:moralShow, lotacao};
  }

  /* a festa do ano (marcada na pauta do aniversário) */
  const plano = E => (E && E.festaAniv) || null;
  function marcar(E, o){
    const pv = previsao(E, o.artista, o.preco);
    if(!pv) return {ok:false, msg:_t('Escolhe a atração.')};
    if(E.dinheiro < pv.custo) return {ok:false, msg:_t('Falta caixa: o aluguel e o cachê saem {valor}.', {valor:U.dinheiro(pv.custo)})};
    TO.estado.lancar(E, _t('Festa de aniversário — aluguel e cachê'), -pv.custo);
    E.festaAniv = {ano:o.anoCivil, idade:o.idade, data:o.data, artista:pv.artista.id, preco:pv.preco,
                   custo:pv.custo, previsto:pv.publico, feita:false};
    return {ok:true, pv};
  }

  /* AS ALIADAS CONVIDADAS: Aliado ou Irmandade (relação ≥ 20) e as
     irmãs de clube, as quatro mais próximas */
  function aliadasConvidadas(E){
    const R = TO.relacoes, M = TO.mundo;
    return M.jogaveis()
      .filter(o => o.id !== E.torcida.id && !o.incompleta &&
                   (R.nivel(E, o.id) >= 20 || (M.saoIrmas && M.saoIrmas(E.torcida.id, o.id))))
      .sort((a, b) => R.nivel(E, b.id) - R.nivel(E, a.id))
      .slice(0, 4)
      .map(o => ({id:o.id, nome:o.nome, membros:(R.mundo(E) || {})[o.id] ? Math.round(R.mundo(E)[o.id].membros || o.membros || 20) : (o.membros || 20)}));
  }
  const rivaisEntreSi = (E, a, b) => TO.relacoes.ehMaiorRival(E, a, b) || TO.relacoes.relacaoDelas(E, a, b) < -15;
  /* OS CAMAROTES: dois de cada lado (oeste e leste). Aliada que é
     rival de outra vai pro lado oposto ao dela */
  function lugaresDasAliadas(E, aliadas){
    const lado = {oeste:[], leste:[]};
    for(const a of aliadas){
      const rivalNoOeste = lado.oeste.some(x => rivaisEntreSi(E, x.id, a.id));
      const rivalNoLeste = lado.leste.some(x => rivaisEntreSi(E, x.id, a.id));
      let l = rivalNoOeste && !rivalNoLeste ? 'leste'
            : rivalNoLeste && !rivalNoOeste ? 'oeste'
            : lado.oeste.length <= lado.leste.length ? 'oeste' : 'leste';
      if(lado[l].length >= 2) l = l === 'oeste' ? 'leste' : 'oeste';
      if(lado[l].length >= 2) continue;
      lado[l].push(a);
    }
    const fora = [];
    lado.oeste.forEach((a, i) => fora.push(Object.assign({camarote: i ? 'so' : 'no'}, a)));
    lado.leste.forEach((a, i) => fora.push(Object.assign({camarote: i ? 'se' : 'ne'}, a)));
    return fora;
  }
  /* a briga entre aliadas: só entre duas presentes que são rivais entre
     si. Quem parte pra cima é sorteado */
  function sortearBriga(E, aliadas, discurso){
    const pares = [];
    for(let i = 0; i < aliadas.length; i++)
      for(let j = i + 1; j < aliadas.length; j++)
        if(rivaisEntreSi(E, aliadas[i].id, aliadas[j].id)) pares.push([aliadas[i], aliadas[j]]);
    if(!pares.length) return null;
    if(U.rng() >= (discurso === 'uniao' ? CHANCE_BRIGA_UNIAO : CHANCE_BRIGA)) return null;
    const par = U.escolher(pares), k = U.rng() < 0.5 ? 0 : 1;
    return {agressora:par[k], vitima:par[1 - k]};
  }

  /* o maior rival (pro discurso que provoca): o de relação mais baixa
     entre os maiores rivais; sem nenhum, o de relação mais baixa */
  function maiorRival(E){
    const R = TO.relacoes;
    const todas = TO.mundo.jogaveis().filter(o => o.id !== E.torcida.id && !o.incompleta);
    const maiores = todas.filter(o => R.ehMaiorRival(E, E.torcida.id, o.id));
    const lista = (maiores.length ? maiores : todas).sort((a, b) => R.nivel(E, a.id) - R.nivel(E, b.id));
    return lista[0] || null;
  }
  /* depois de provocar no palco, o rival vem com mais vontade no mês */
  const provocou = (E, id) => !!(E && E.provocacaoFesta && E.provocacaoFesta.id === id &&
                                 (E.provocacaoFesta.ate || 0) > ((E.data && E.data.absoluto) || 0));

  /* O DISCURSO: o efeito na hora, e as linhas pro resumo */
  function discursar(E, id, aliadas){
    const R = TO.relacoes, linhas = [];
    const moral = (d, motivo) => { TO.estado.mexerIndicador(E, 'moral', d / 5, motivo); linhas.push(_t('Moral da torcida: +{d}', {d})); };
    if(id === 'exaltar') moral(5, _t('Discurso na festa: exaltou a torcida'));
    else if(id === 'provocar'){
      moral(4, _t('Discurso na festa: provocou o rival'));
      const r = maiorRival(E);
      if(r){
        R.hostilidade(E, r.id, 10);
        E.provocacaoFesta = {id:r.id, ate:((E.data && E.data.absoluto) || 0) + 30};
        linhas.push(_t('Relação com a {nome}: −10 · eles vêm com mais vontade no próximo mês', {nome:r.nome}));
      }
    } else if(id === 'uniao'){
      for(const a of aliadas){ R.hostilidade(E, a.id, -6); linhas.push(_t('Relação com a {nome}: +6', {nome:a.nome})); }
      if(!aliadas.length) linhas.push(_t('Nenhuma aliada na festa pra ouvir.'));
    } else if(id === 'cobrar'){
      moral(3, _t('Discurso na festa: cobrou a diretoria do clube'));
      if(TO.relacaoClube) TO.relacaoClube.mexer(E, -8, _t('Cobrou a diretoria no palco da festa'));
      linhas.push(_t('Relação com o clube: −8'));
    }
    return linhas;
  }

  /* O FIM DA FESTA: receita, moral do show, a aliada que veio e, se
     teve briga, o que ela custou. `r`: {discurso, briga:{agressora,
     vitima, desfecho:'fora'|'ganhou'|'perdeu'}, cedo}. Devolve as linhas
     do resumo. */
  function fechar(E, r){
    const P = plano(E);
    if(!P || P.feita) return {linhas:[]};
    P.feita = true;
    const pv = previsao(E, P.artista, P.preco) || {publico:P.previsto || 0, preco:P.preco, moral:0};
    const linhas = [];
    /* o público de verdade: a previsão com um sorteio de ±10%; a briga
       que esvaziou a casa leva o bar junto */
    let publico = Math.round(pv.publico * U.entre(0.9, 1.1));
    const ingressos = publico * pv.preco;
    let bar = publico * BAR_POR_CABECA;
    if(r && r.cedo) bar = Math.round(bar * 0.6);
    TO.estado.lancar(E, _t('Festa de aniversário da torcida — receita'), ingressos + bar);
    linhas.push(_t('Público: {n} pessoas', {n:U.numero(publico)}));
    linhas.push(_t('Ingressos e bar: {valor}', {valor:U.dinheiro(ingressos + bar)}));
    linhas.push(_t('Saldo da festa: {valor}', {valor:U.dinheiro(ingressos + bar - (P.custo || 0))}));
    if(pv.moral){
      TO.estado.mexerIndicador(E, 'moral', pv.moral / 5, _t('Festa de aniversário da torcida'));
      linhas.push(_t('Moral do show: +{d}', {d:pv.moral}));
    }
    for(const a of (r && r.aliadas) || []){
      TO.relacoes.hostilidade(E, a.id, -3);
      TO.relacoes.marcarAjuda(E, a.id);
    }
    if(r && r.aliadas && r.aliadas.length)
      linhas.push(_tn(r.aliadas.length, '{n} aliada veio: +3 de relação', '{n} aliadas vieram: +3 de relação com cada'));
    const b = r && r.briga;
    if(b){
      if(b.desfecho === 'fora'){
        const quebra = U.inteiro(2000, 5000);
        TO.estado.lancar(E, _t('Quebra-quebra na festa de aniversário'), -quebra);
        TO.estado.mexerIndicador(E, 'moral', -3 / 5, _t('A festa acabou em briga'));
        linhas.push(_t('A {a} e a {v} quebraram a casa: {valor} de prejuízo · moral −3', {a:b.agressora.nome, v:b.vitima.nome, valor:U.dinheiro(-quebra)}));
      } else if(b.desfecho === 'ganhou'){
        TO.relacoes.hostilidade(E, b.agressora.id, 10);
        TO.relacoes.hostilidade(E, b.vitima.id, -5);
        TO.estado.mexerIndicador(E, 'moral', 3 / 5, _t('Separou a briga na nossa festa'));
        linhas.push(_t('A gente separou e pôs a {a} pra fora: relação −10 com ela, +5 com a {v} · moral +3', {a:b.agressora.nome, v:b.vitima.nome}));
      } else if(b.desfecho === 'perdeu'){
        TO.relacoes.hostilidade(E, b.agressora.id, 15);
        TO.estado.mexerIndicador(E, 'moral', -3 / 5, _t('Apanhou separando a briga na nossa festa'));
        linhas.push(_t('A {a} levou a melhor até em cima da gente: relação −15 · moral −3', {a:b.agressora.nome}));
      }
    }
    return {linhas, publico, receita:ingressos + bar};
  }

  /* O DIA SEGUINTE DA BRIGA (a mensagem do feed): de que lado a gente fica */
  function decidirBriga(E, d, op){
    const R = TO.relacoes, a = d.agressora, v = d.vitima;
    if(op === 'lado-a'){ R.hostilidade(E, a.id, -10); R.hostilidade(E, v.id, 20);
      return _t('Ficamos com a {a}: +10 com ela, −20 com a {v}.', {a:a.nome, v:v.nome}); }
    if(op === 'lado-v'){ R.hostilidade(E, v.id, -10); R.hostilidade(E, a.id, 20);
      return _t('Ficamos com a {v}: +10 com ela, −20 com a {a}.', {a:a.nome, v:v.nome}); }
    if(op === 'cortar'){ R.hostilidade(E, a.id, 30); R.hostilidade(E, v.id, 30);
      return _t('Cortamos com as duas: −30 de relação com a {a} e com a {v}.', {a:a.nome, v:v.nome}); }
    if(op === 'tregua'){
      if(E.dinheiro < TREGUA_CUSTO) return null;
      TO.estado.lancar(E, _t('Trégua paga entre a {a} e a {v}', {a:a.nome, v:v.nome}), -TREGUA_CUSTO);
      R.moverRelacao(E, a.id, v.id, 25);
      R.hostilidade(E, a.id, -3); R.hostilidade(E, v.id, -3);
      return _t('Pagamos a trégua ({valor}): as duas se acertam (+25 entre elas) e sobem +3 com a gente.', {valor:U.dinheiro(-TREGUA_CUSTO)});
    }
    return '';
  }

  return {ALUGUEL, PRECO_MIN, PRECO_MAX, PRECO_PADRAO, BAR_POR_CABECA, TREGUA_CUSTO, GENEROS, ARTISTAS, DISCURSOS,
          artista, previsao, plano, marcar, aliadasConvidadas, lugaresDasAliadas, sortearBriga, rivaisEntreSi,
          maiorRival, provocou, discursar, fechar, decidirBriga};
})();

;

/* =========================================================
   A INVASÃO DE SEDE (pedido do dono, 23/11/2026)
   "uma torcida pode fazer uma missão de recuperar a faixa ou a bandeira
   tomada pela nossa torcida invadindo a nossa sede e indo no armário na
   parte de patrimônio tentar recuperar". De forma AGRESSIVA (5 deles
   entram e enfrentam os 6 a 12 nossos que estão na sede) ou FURTIVA (de
   madrugada; só se sabe de manhã o que levaram, não quem).
   A chance no ano vem do material de rival que a gente guarda: nenhum,
   0; 1–2, 5%; 3–5, 10%; 6–8, 20%; 9 ou mais, 30%. Sem sede (nível 0),
   nada. Quem vem é uma das donas do material, a de relação pior.
   ========================================================= */
TO.invasao = (function(){
  const U = TO.util;
  const PAT = () => TO.patrimonio;
  const ATACANTES = 5, DEFESA = [6, 12];
  /* o material de rival guardado nas nossas tomadas */
  function tomadasNossas(E){
    const P = PAT(), fora = [];
    (P.faixasDe(E).tomadas || []).forEach((x, i)=>fora.push({tipo:'faixa', i, de:x.de, nome:x.nome, variante:x.variante || 0}));
    (P.bandeirasDe(E).tomadas || []).forEach((x, i)=>fora.push({tipo:'bandeira', i, de:x.de, nome:x.nome, variante:x.variante || 0}));
    return fora;
  }
  const chanceNoAno = n => n <= 0 ? 0 : n <= 2 ? 0.05 : n <= 5 ? 0.10 : n <= 8 ? 0.20 : 0.30;
  const nivelSede = E => Math.min(5, Math.round((E.torcida && E.torcida.sedeNivel != null) ? E.torcida.sedeNivel : 1));
  /* O PLANO DO ANO: na primeira vez que o ano é olhado, o dado diz se tem
     invasão, em que semana e dia, de que jeito e de quem */
  function planoDoAno(E){
    const ano = E.data.ano, I = (E.invasoes = E.invasoes || {});
    if(I[ano]) return I[ano];
    const lista = tomadasNossas(E);
    const p = nivelSede(E) >= 1 ? chanceNoAno(lista.length) : 0;
    const vai = U.rng() < p;
    const semanaHoje = E.data.semana || 1;
    I[ano] = {vai, chance:p, semana: vai ? U.inteiro(Math.min(52, semanaHoje + 1), 52) : null, dia:U.inteiro(1, 7),
              modo: U.rng() < 0.5 ? 'agressiva' : 'furtiva', feita:false};
    return I[ano];
  }
  /* quem vem: entre as donas do material, a de relação pior (rival, não aliada) */
  function quemInvade(E){
    const R = TO.relacoes, lista = tomadasNossas(E).filter(x=>x.de && x.de !== E.torcida.id && TO.mundo.torcida(x.de));
    const cands = lista.filter(x=>R.nivel(E, x.de) < 20 && !(TO.mundo.saoIrmas && TO.mundo.saoIrmas(E.torcida.id, x.de)));
    if(!cands.length) return null;
    cands.sort((a, b)=>R.nivel(E, a.de) - R.nivel(E, b.de));
    return cands[0];
  }
  /* quantos dos nossos estão na sede na hora: de 6 a 12, dos disponíveis */
  function defensores(E){
    const disp = (E.membros || []).filter(TO.membros.disponivel);
    const n = Math.min(disp.length, U.inteiro(DEFESA[0], DEFESA[1]));
    return U.embaralhar(disp.slice()).slice(0, n);
  }
  /* O FIM: o material saiu (eles levaram) ou ficou (a gente segurou) */
  function fechar(E, inv, levaram, res){
    const P = PAT(), R = TO.relacoes, m = inv.material;
    const bandeira = m.tipo === 'bandeira', V = bandeira ? P.BANDEIRA : P.FAIXA;
    const linhas = [];
    const o = TO.mundo.torcida(m.de) || {nome:m.nome};
    if(levaram){
      const lista = bandeira ? P.bandeirasDe(E).tomadas : P.faixasDe(E).tomadas;
      const i = lista.findIndex(x=>x.de === m.de && (x.variante || 0) === (m.variante || 0));
      if(i >= 0) lista.splice(i, 1);
      const t = P.faixasIA(E, m.de);
      if(t) t[bandeira ? 'bandeiras' : 'faixas'] += 1;
      const motivo = bandeira ? _t('A {nome} invadiu a sede e levou a bandeira de volta', {nome:o.nome})
                              : _t('A {nome} invadiu a sede e levou a faixa de volta', {nome:o.nome});
      TO.estado.mexerIndicador(E, 'prestigio', -V.ganho / 5, motivo);
      TO.estado.mexerIndicador(E, 'moral', -V.moralGanho / 5, motivo);
      R.mover(E, m.de, 'prestigio', V.ganho / 5); R.mover(E, m.de, 'moral', V.moralGanho / 5);
      linhas.push(bandeira ? _t('A {nome} levou a bandeira dela de volta: prestígio −{p}, moral −{m}', {nome:o.nome, p:V.ganho, m:V.moralGanho})
                           : _t('A {nome} levou a faixa dela de volta: prestígio −{p}, moral −{m}', {nome:o.nome, p:V.ganho, m:V.moralGanho}));
    } else {
      const motivo = _t('Seguramos a sede contra a {nome}', {nome:o.nome});
      TO.estado.mexerIndicador(E, 'prestigio', 3 / 5, motivo);
      TO.estado.mexerIndicador(E, 'moral', 5 / 5, motivo);
      R.mover(E, m.de, 'prestigio', -1); R.mover(E, m.de, 'moral', -1);
      linhas.push(_t('Seguramos a sede: a {nome} saiu sem nada. Prestígio +3, moral +5', {nome:o.nome}));
    }
    R.hostilidade(E, m.de, 10);
    if(res && TO.membros.aplicarResultadoDaNoite){
      const r2 = TO.membros.aplicarResultadoDaNoite(E, res);
      void r2;
    }
    inv.feita = true; inv.levaram = !!levaram;
    return linhas;
  }
  /* sem cena: o dado, 5 deles contra os nossos que estão lá */
  function simular(E, inv, n){
    const p = U.limitar(0.65 - (n - 6) * 0.07, 0.2, 0.65);
    return U.rng() < p;
  }
  /* =======================================================
     A INVASÃO FURTIVA DA NOSSA SEDE (dono, 23/11/2026): de madrugada,
     ninguém na sede. Levam dinheiro do caixa e peças do armário do
     patrimônio, e a mensagem da manhã não diz quem foi. Pra saber, a
     investigação: ouvir a rua (de graça, 30 dias, 35%), mandar um
     olheiro (R$ 3.000, 7 dias, 60%) ou a câmera do vizinho (R$ 8.000,
     na hora, 85% — só com comércio no bairro da sede). Sem resposta, a
     lista de suspeitos; acusar a errada custa relação e prestígio.
     ======================================================= */
  const INVESTIGAR = {
    rua:     {custo:0,    dias:30, chance:0.35},
    olheiro: {custo:3000, dias:7,  chance:0.60},
    camera:  {custo:8000, dias:0,  chance:0.85}
  };
  const roubos = E => (E.roubos = E.roubos || []);
  const roubo = (E, id) => roubos(E).find(r=>r.id === id) || null;
  /* tem comércio no bairro da sede? (é ele que tem câmera na rua) */
  function temComercioPerto(E){
    const b = E.torcida && E.torcida.bairroSede;
    if(!b || !TO.mapa || !TO.mapa.estruturas) return false;
    const NEUTRO = new Set((TO.mapa.TIPOS_NEUTRO || []).filter(t=>t !== 'hospital'));
    try{ return TO.mapa.estruturas(E).some(x=>x.bairro === b && NEUTRO.has(x.tipo)); }catch(err){ return false; }
  }
  /* tira a peça das nossas tomadas e põe na mão de quem levou */
  function levarTomada(E, ladrao, x){
    const P = PAT(), bandeira = x.tipo === 'bandeira', V = bandeira ? P.BANDEIRA : P.FAIXA;
    const lista = bandeira ? P.bandeirasDe(E).tomadas : P.faixasDe(E).tomadas;
    const i = lista.findIndex(y=>y.de === x.de && (y.variante || 0) === (x.variante || 0));
    if(i < 0) return false;
    lista.splice(i, 1);
    const t = P.faixasIA(E, ladrao);
    if(t){
      if(x.de === ladrao) t[bandeira ? 'bandeiras' : 'faixas'] += 1;
      else t[bandeira ? 'bandeirasTomadas' : 'faixasTomadas'].push({de:x.de, nome:x.nome, ano:E.data.ano, variante:x.variante || 0});
    }
    const motivo = _t('Roubaram o armário do patrimônio');
    TO.estado.mexerIndicador(E, 'prestigio', -V.ganho / 5, motivo);
    TO.estado.mexerIndicador(E, 'moral', -V.moralGanho / 5, motivo);
    return true;
  }
  /* O ROUBO: o que some na madrugada. A peça da dona (a que veio buscar),
     às vezes mais uma de outra (pra embaralhar quem foi), às vezes a nossa
     bandeira, e um pedaço do caixa */
  function roubar(E, pl){
    const ladrao = pl.material.de, pecas = [];
    if(levarTomada(E, ladrao, pl.material)) pecas.push({tipo:pl.material.tipo, de:pl.material.de, nome:pl.material.nome});
    const outras = tomadasNossas(E).filter(x=>x.de !== ladrao);
    if(outras.length && U.rng() < 0.6){
      const x = U.escolher(outras);
      if(levarTomada(E, ladrao, x)) pecas.push({tipo:x.tipo, de:x.de, nome:x.nome});
    }
    const P = PAT(), nossas = P.bandeirasDe(E).nossas;
    if(nossas.length && U.rng() < 0.3){
      nossas.pop();
      const t = P.faixasIA(E, ladrao);
      if(t) t.bandeirasTomadas.push({de:E.torcida.id, nome:E.torcida.nome, ano:E.data.ano, variante:0});
      const motivo = _t('Roubaram a nossa bandeira da sede');
      TO.estado.mexerIndicador(E, 'prestigio', -P.BANDEIRA.perda / 5 * 0.5, motivo);
      TO.estado.mexerIndicador(E, 'moral', -P.BANDEIRA.moralPerda / 5 * 0.5, motivo);
      pecas.push({tipo:'bandeira', de:E.torcida.id, nome:E.torcida.nome, nossa:true});
    }
    const caixa = Math.max(0, E.dinheiro || 0);
    const dinheiro = Math.min(30000, Math.round(caixa * U.entre(0.10, 0.25) / 100) * 100);
    if(dinheiro > 0) TO.estado.lancar(E, _t('Roubo na sede, de madrugada'), -dinheiro);
    TO.relacoes.mover(E, ladrao, 'prestigio', 1);
    const r = {id:'roubo-' + E.data.ano + '-' + (E.data.absoluto || 0), ano:E.data.ano, abs:E.data.absoluto || 0,
               ladrao, pecas, dinheiro, suspeitos:suspeitosDe(E, ladrao, pecas), tentou:[], investigacao:null, fim:null};
    roubos(E).push(r);
    pl.feita = true; pl.levaram = true; pl.roubo = r.id;
    return r;
  }
  /* OS SUSPEITOS: quem levou, as donas das outras peças levadas e as
     rivais da cidade de relação pior, até quatro, embaralhados */
  function suspeitosDe(E, ladrao, pecas){
    const R = TO.relacoes, ids = new Set([ladrao]);
    for(const p of pecas) if(!p.nossa && p.de) ids.add(p.de);
    const daCidade = (TO.mundo.torcidasEm(E.torcida.mapa) || [])
      .filter(o=>o.id !== E.torcida.id && !ids.has(o.id) && R.nivel(E, o.id) < 20
                && !(TO.mundo.saoIrmas && TO.mundo.saoIrmas(E.torcida.id, o.id)))
      .sort((a, b)=>R.nivel(E, a.id) - R.nivel(E, b.id));
    for(const o of daCidade){ if(ids.size >= 4) break; ids.add(o.id); }
    return U.embaralhar([...ids]);
  }
  /* manda investigar: paga, marca o dia da resposta (a câmera é na hora) */
  function investigar(E, id, modo){
    const r = roubo(E, id), I = INVESTIGAR[modo];
    if(!r || !I || r.fim) return {ok:false, msg:_t('Esse assunto já passou.')};
    if(r.investigacao) return {ok:false, msg:_t('Já tem uma investigação andando.')};
    if(modo === 'camera' && !temComercioPerto(E)) return {ok:false, msg:_t('Não tem comércio com câmera perto da sede.')};
    if(I.custo && (E.dinheiro || 0) < I.custo) return {ok:false, msg:_t('Falta caixa: {valor}.', {valor:U.dinheiro(I.custo)})};
    if(I.custo) TO.estado.lancar(E, modo === 'camera' ? _t('As imagens da câmera do vizinho') : _t('O olheiro atrás de quem roubou a sede'), -I.custo);
    r.tentou.push(modo);
    r.investigacao = {modo, ate:(E.data.absoluto || 0) + I.dias, achou: U.rng() < I.chance, entregue:false};
    return {ok:true, r};
  }
  /* ACUSAR: a certa vira guerra aberta (e a revanche); a errada custa */
  function acusar(E, id, alvo){
    const r = roubo(E, id);
    if(!r || r.fim) return null;
    const R = TO.relacoes, o = TO.mundo.torcida(alvo) || {nome:alvo};
    r.acusada = alvo;
    if(alvo === r.ladrao){
      r.fim = 'acertou'; r.culpada = alvo;
      R.hostilidade(E, alvo, 15);
      const motivo = _t('Cobramos a {nome} pelo roubo da sede', {nome:o.nome});
      TO.estado.mexerIndicador(E, 'prestigio', 1, motivo);
      TO.estado.mexerIndicador(E, 'moral', 1, motivo);
      R.mover(E, alvo, 'prestigio', -1);
      return _t('Cobramos a {nome} na frente de todo mundo, e ela não negou. Relação −15, prestígio +5, moral +5. A conta fica pra revanche.', {nome:o.nome});
    }
    r.fim = 'errou';
    R.hostilidade(E, alvo, 15);
    const motivo = _t('Acusamos a {nome} sem prova', {nome:o.nome});
    TO.estado.mexerIndicador(E, 'prestigio', -1, motivo);
    TO.estado.mexerIndicador(E, 'moral', -0.4, motivo);
    return _t('A {nome} jura que não foi, e a rua acredita nela: relação −15, prestígio −5, moral −2. Quem roubou segue rindo.', {nome:o.nome});
  }
  const largar = (E, id)=>{ const r = roubo(E, id); if(r && !r.fim) r.fim = 'largou'; };
  /* =======================================================
     A NOSSA INVASÃO (dono, 23/11/2026). Uma mensagem solta da diretoria
     sugere, e ela abre o planejamento: AGRESSIVA (4 a 8 dos nossos contra
     6 a 12 deles, na cena da sede deles) ou FURTIVA (2 ou 3, de
     madrugada, na sede escura: o vigia cochila, o barulho acorda; o
     armário e o cofre). Só vale contra quem guarda material nosso, contra
     a que roubou a nossa sede ou, pra roubar, contra rival da cidade.
     ======================================================= */
  const AGRESSIVA = [4, 8], FURTIVA = [2, 3], DEFESA_DELES = [6, 12];
  const nivelDeles = (E, id) => {
    const t = TO.relacoes.mundo(E)[id], o = TO.mundo.torcida(id) || {};
    return Math.round(t && t.sede != null ? t.sede : (o.sedeNivel || 0));
  };
  const rivalDeVerdade = (E, id) => TO.relacoes.nivel(E, id) < 20 && !(TO.mundo.saoIrmas && TO.mundo.saoIrmas(E.torcida.id, id));
  /* os alvos possíveis, do mais justo pro menos: o resgate (ela guarda
     peça nossa), a revanche (ela roubou a nossa sede) e o furto (rival da
     cidade, a faixa dela e o cofre) */
  function alvosDaNossa(E){
    const P = PAT(), M = TO.relacoes.mundo(E) || {}, fora = [], ja = new Set();
    for(const id of Object.keys(M)){
      if(id === E.torcida.id || !TO.mundo.torcida(id) || !rivalDeVerdade(E, id) || nivelDeles(E, id) < 1) continue;
      const t = P.faixasIA(E, id); if(!t) continue;
      const f = (t.faixasTomadas || []).find(x=>x.de === E.torcida.id), b = (t.bandeirasTomadas || []).find(x=>x.de === E.torcida.id);
      if(f || b){ fora.push({id, motivo:'resgate', material:{tipo:f ? 'faixa' : 'bandeira', torcidaId:E.torcida.id, nome:E.torcida.nome, variante:(f || b).variante || 0, nossa:true}}); ja.add(id); }
    }
    const culpadas = roubos(E).filter(r=>r.fim === 'acertou' && r.culpada && !r.vingado).map(r=>r.culpada);
    const daCidade = (TO.mundo.torcidasEm(E.torcida.mapa) || []).map(o=>o.id);
    for(const id of new Set(culpadas.concat(daCidade))){
      if(ja.has(id) || id === E.torcida.id || !rivalDeVerdade(E, id) || nivelDeles(E, id) < 1) continue;
      const t = P.faixasIA(E, id) || {}, o = TO.mundo.torcida(id) || {nome:id};
      const tipo = (t.faixas || 0) > 0 ? 'faixa' : (t.bandeiras || 0) > 0 ? 'bandeira' : null;
      fora.push({id, motivo:culpadas.includes(id) ? 'revanche' : 'furto',
                 material:tipo ? {tipo, torcidaId:id, nome:o.nome, variante:0, nossa:false} : null});
    }
    const ordem = {resgate:0, revanche:1, furto:2};
    return fora.sort((a, b)=>ordem[a.motivo] - ordem[b.motivo] || TO.relacoes.nivel(E, a.id) - TO.relacoes.nivel(E, b.id));
  }
  /* quantos deles na sede, na agressiva: de 6 a 12, mais pra sede maior */
  const defesaDeles = (E, id) => U.limitar(5 + nivelDeles(E, id) + U.inteiro(0, 2), DEFESA_DELES[0], DEFESA_DELES[1]);
  /* o dinheiro do cofre deles: de 10 a 25% do caixa, no máximo R$ 30.000 */
  function cofreDeles(E, id){
    const t = TO.relacoes.mundo(E)[id];
    return Math.min(30000, Math.round(Math.max(0, (t && t.caixa) || 0) * U.entre(0.10, 0.25) / 100) * 100);
  }
  /* O FIM DA NOSSA: o que veio, o que custou. `r`: {modo, pegouMaterial,
     dinheiro (o que saiu do cofre), viram (a casa acordou / foi na marra),
     res (a noite dos membros)} */
  function fecharNossa(E, alvo, r){
    const P = PAT(), R = TO.relacoes, o = TO.mundo.torcida(alvo.id) || {nome:alvo.id}, linhas = [];
    const m = alvo.material;
    if(r.pegouMaterial && m){
      const bandeira = m.tipo === 'bandeira', V = bandeira ? P.BANDEIRA : P.FAIXA, t = P.faixasIA(E, alvo.id);
      if(m.nossa){
        const lista = t && t[bandeira ? 'bandeirasTomadas' : 'faixasTomadas'];
        const i = lista ? lista.findIndex(x=>x.de === E.torcida.id) : -1;
        if(i >= 0) lista.splice(i, 1);
        (bandeira ? P.bandeirasDe(E) : P.faixasDe(E)).nossas.push({n:1, desde:E.data.ano, resgatada:true});
        const motivo = bandeira ? _t('Trouxemos a nossa bandeira de volta da sede da {nome}', {nome:o.nome})
                                : _t('Trouxemos a nossa faixa de volta da sede da {nome}', {nome:o.nome});
        TO.estado.mexerIndicador(E, 'prestigio', V.ganho / 5, motivo);
        TO.estado.mexerIndicador(E, 'moral', V.moralGanho / 5, motivo);
        R.mover(E, alvo.id, 'prestigio', -V.ganho / 5);
        linhas.push(bandeira ? _t('A nossa bandeira voltou pra casa: prestígio +{p}, moral +{m}', {p:V.ganho, m:V.moralGanho})
                             : _t('A nossa faixa voltou pra casa: prestígio +{p}, moral +{m}', {p:V.ganho, m:V.moralGanho}));
      } else {
        if(t) t[bandeira ? 'bandeiras' : 'faixas'] = Math.max(0, (t[bandeira ? 'bandeiras' : 'faixas'] || 0) - 1);
        (bandeira ? P.bandeirasDe(E) : P.faixasDe(E)).tomadas.push({de:alvo.id, nome:o.nome, quando:{ano:E.data.ano, semana:E.data.semana}, variante:m.variante || 0});
        const motivo = bandeira ? _t('Tiramos a bandeira da sede da {nome}', {nome:o.nome}) : _t('Tiramos a faixa da sede da {nome}', {nome:o.nome});
        TO.estado.mexerIndicador(E, 'prestigio', V.ganho / 5, motivo);
        TO.estado.mexerIndicador(E, 'moral', V.moralGanho / 5, motivo);
        R.mover(E, alvo.id, 'prestigio', -V.perda / 5); R.mover(E, alvo.id, 'moral', -V.moralPerda / 5);
        linhas.push(bandeira ? _t('A bandeira da {nome} tá no nosso armário: prestígio +{p}, moral +{m}', {nome:o.nome, p:V.ganho, m:V.moralGanho})
                             : _t('A faixa da {nome} tá no nosso armário: prestígio +{p}, moral +{m}', {nome:o.nome, p:V.ganho, m:V.moralGanho}));
      }
    } else if(m) linhas.push(_t('O material ficou na sede da {nome}.', {nome:o.nome}));
    if(r.dinheiro > 0){
      const t = TO.relacoes.mundo(E)[alvo.id];
      if(t){ t.caixa = (t.caixa || 0) - r.dinheiro; if(TO.relacoes.lancarIA) TO.relacoes.lancarIA(E, alvo.id, _t('Roubo na sede, de madrugada'), -r.dinheiro); }
      TO.estado.lancar(E, _t('O cofre da sede da {nome}', {nome:o.nome}), r.dinheiro);
      linhas.push(_t('Do cofre deles: {valor}', {valor:U.dinheiro(r.dinheiro)}));
    }
    const ganhou = r.pegouMaterial || r.dinheiro > 0;
    if(!ganhou){
      const motivo = _t('Fomos na sede da {nome} e voltamos sem nada', {nome:o.nome});
      TO.estado.mexerIndicador(E, 'prestigio', -1, motivo);
      TO.estado.mexerIndicador(E, 'moral', -1, motivo);
      R.mover(E, alvo.id, 'prestigio', 1);
      linhas.push(_t('Voltamos de mãos vazias: prestígio −5, moral −5'));
    }
    /* a furtiva que ninguém viu não vira guerra: eles só acham o armário vazio */
    if(r.viram){ R.hostilidade(E, alvo.id, 10); linhas.push(_t('Eles viram quem foi: relação −10 com a {nome}', {nome:o.nome})); }
    else if(r.modo === 'furtiva' && ganhou) linhas.push(_t('Ninguém viu a gente: a {nome} acorda com o armário vazio e não sabe de quem cobrar.', {nome:o.nome}));
    if(alvo.motivo === 'revanche') for(const x of roubos(E)) if(x.culpada === alvo.id) x.vingado = true;
    if(r.res && TO.membros.aplicarResultadoDaNoite) TO.membros.aplicarResultadoDaNoite(E, r.res);
    return linhas;
  }
  /* sem cena: o dado */
  function simularNossa(E, alvo, modo, n){
    if(modo === 'furtiva'){
      const viram = U.rng() < (n >= 3 ? 0.4 : 0.3);
      const pega = U.rng() < (viram ? 0.35 : 0.85);
      return {modo, viram, pegouMaterial:!!alvo.material && pega, dinheiro:(pega && U.rng() < 0.6) ? cofreDeles(E, alvo.id) : 0};
    }
    const def = defesaDeles(E, alvo.id);
    const p = U.limitar(0.5 + (n - def) * 0.06, 0.15, 0.8);
    return {modo, viram:true, pegouMaterial:!!alvo.material && U.rng() < p, dinheiro:0};
  }
  return {tomadasNossas, chanceNoAno, planoDoAno, quemInvade, defensores, fechar, simular, ATACANTES, nivelSede,
          INVESTIGAR, temComercioPerto, roubar, roubo, roubos, investigar, acusar, largar,
          AGRESSIVA, FURTIVA, nivelDeles, alvosDaNossa, defesaDeles, cofreDeles, fecharNossa, simularNossa};
})();
