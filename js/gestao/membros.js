/* =========================================================
   MEMBROS — hierarquia, XP, treino, promoção, baixas
   GDD §5. Este é o módulo que a costura com o dia de jogo usa:
   é daqui que saem os discos, e é aqui que as baixas voltam.
   ========================================================= */
window.TO = window.TO || {};

TO.membros = (function(){
  const U = TO.util;

  /* GDD §5.1 e §5.2 */
  const CARGOS = {
    novato:     {nome:_t('Novato'),          teto:8,  mensalidade:20,  ordem:0,
                 xpPromo:40,  forcaPromo:8,  custoPromo:0},
    componente: {nome:_t('Componente'),      teto:12, mensalidade:50,  ordem:1,
                 xpPromo:100, forcaPromo:12, custoPromo:1000},
    frente:     {nome:_t('Linha de Frente'), teto:18, mensalidade:100, ordem:2,
                 xpPromo:300, forcaPromo:18, custoPromo:5000},
    diretoria:  {nome:_t('Diretoria'),       teto:20, mensalidade:100, ordem:3,
                 xpPromo:null}
  };
  const ACIMA = {novato:'componente', componente:'frente', frente:'diretoria'};
  /* A FICHA DE ENTRADA por cargo, força e defesa sorteadas cada uma
     (régua do dono, 06/10/2026): o novato chega com 3 a 8 — o
     recrutado, o do elenco inicial e o das rivais; os outros cargos
     seguem com a base do cargo + 0..3. relacoes.js (carregado antes
     deste) e combate.js usam a mesma régua. */
  const FICHA_NOVA = {novato:[3,8], componente:[5,8], frente:[10,13], diretoria:[14,17]};
  const fichaNova = cargo => U.inteiro(...(FICHA_NOVA[cargo] || FICHA_NOVA.novato));

  /* =======================================================
     O QUE TIRA FICHA (régua do dono, 20/08/2026)

     Até aqui a ficha era catraca de mão única: treino somava e
     nada nunca subtraía. Agora a rua cobra — sequela de briga,
     ferrugem de cadeia, paz demais e idade.

     TUDO PASSA POR `perder`, que desconta primeiro da fração
     acumulada e só depois morde o inteiro. Sem isso um −0,3
     sumia no arredondamento e a régua do dono não valia nada.
     ======================================================= */
  const IDADE_MIN = 16, IDADE_MAX = 45;
  const IDADE_DECLINIO = 35;      // daqui em diante o ano cobra
  const IDADE_SAIDA    = 46;      // aqui ele pendura a bandeira
  const DESGASTE_ANO   = 0.6;     // por virada de ano, dos 35 em diante
  /* O DESCONTO DE FICHA CAIU PRA 30% (régua do dono, 24/08/2026):
     ferido e preso seguem saindo de cena e pagando moral, mas a marca
     na força e na defesa vale 30% do que valia — a sequela foi de
     0,2–0,5 pra 0,06–0,15 e a tabela da cadeia de 0,5/1/1,5/2 pra
     0,15/0,3/0,45/0,6. O espelho das IAs (relacoes.js) foi junto. */
  const SEQUELA = {chance:0.15, min:0.06, max:0.15};
  /* a cadeia enferruja pela pena cumprida (tabela do dono, a 30%) */
  const CADEIA = [{ate:30, perda:0.15}, {ate:60, perda:0.3},
                  {ate:89, perda:0.45}, {ate:Infinity, perda:0.6}];
  const perdaDaCadeia = dias => (CADEIA.find(f => dias <= f.ate) || CADEIA[0]).perda;

  /* =======================================================
     DESGASTE PERMANENTE × FERRUGEM

     Aqui mora a diferença que faz as quatro cobranças valerem
     alguma coisa. Quem está no teto do cargo — e depois de
     alguns anos é quase todo mundo — recuperava no treino
     seguinte tudo o que a rua tinha tirado: perdia 0,6 de
     idade na virada do ano e no dia seguinte o treino devolvia.

     Então há duas naturezas de perda:
     · SEQUELA e IDADE derrubam o TETO da pessoa (`m.desgaste`).
       Não voltam com treino nenhum — é o joelho que não é mais
       o mesmo, é a perna que não corre mais.
     · CADEIA e FERRUGEM DA PAZ derrubam só a ficha de agora.
       Voltam treinando, e é isso que elas querem dizer: o cara
       está destreinado, não está acabado.
     ======================================================= */
  const tetoDe = m => Math.max(1,
    CARGOS[m.cargo].teto + (m.veterano?2:0) - (m.desgaste || 0));

  /* põe o atributo exatamente no teto quando ele passou dele */
  function limitarNoTeto(m, campo, frac, teto){
    if(m[campo] + (m[frac]||0) <= teto) return;
    m[campo] = Math.floor(teto);
    m[frac]  = Math.round((teto - m[campo])*1000)/1000;
  }

  /* tira `quanto` de um atributo, fração primeiro, inteiro depois.
     Nunca desce de 1: ninguém fica com ficha zerada. */
  function perderDe(m, campo, frac, quanto){
    let resta = quanto;
    const tinha = m[frac] || 0;
    const daFracao = Math.min(tinha, resta);
    m[frac] = tinha - daFracao;
    resta -= daFracao;
    while(resta > 0 && m[campo] > 1){
      m[campo]--;
      m[frac] = (m[frac] || 0) + 1;
      const leva = Math.min(m[frac], resta);
      m[frac] -= leva;
      resta -= leva;
    }
    return quanto - resta;
  }
  /* desconta dos dois atributos e devolve o que saiu, arredondado
     pro texto do histórico */
  function perder(m, quanto, permanente){
    /* o teto desce junto, e SÓ ISSO: a subtração da ficha logo abaixo
       já leva quem estava no teto pro teto novo. Baixar o teto e ainda
       cortar a ficha nele cobraria a mesma perda duas vezes. */
    if(permanente) m.desgaste = (m.desgaste || 0) + quanto;
    const f = perderDe(m, 'forca',  'fracForca',  quanto);
    const d = perderDe(m, 'defesa', 'fracDefesa', quanto);
    return {forca:Math.round(f*10)/10, defesa:Math.round(d*10)/10};
  }

  /* GDD §8.1 — limites por nível de sede */
  const SEDE = [
    /* O NÍVEL 0 É O PONTO DE ENCONTRO (decisão do dono, 22/09/2026): a
       torcida pequena (até 30 na fonte) começa sem sede — a esquina não
       cabe mais de 30, treina um por dia, não custa nada. A primeira
       sede é uma obra (patrimonio.SEDE[1]). */
    /* LOTAÇÃO NOVA (dono, 11/10/2026): 30/60/100/160/220/380/550, e a
       esquina passa a treinar 1 — sem isso a torcida pequena só
       enferrujava */
    {membros:30,  diretoria:2,  treino:1},
    {membros:60,  diretoria:2,  treino:2},
    {membros:100, diretoria:4,  treino:4},
    {membros:160, diretoria:6,  treino:8},
    {membros:220, diretoria:10, treino:12},
    {membros:380, diretoria:15, treino:20},
    /* o COMPLEXO (sede nível 6, régua do dono, 02/09/2026) */
    {membros:550, diretoria:20, treino:30}
  ];

  /* ferido volta em 5 a 15 dias, sorteado na hora (decisão do dono,
     18/08/2026) — o 30 fixo do GDD §17.2 saiu */
  const FERIDO_MIN = 5, FERIDO_MAX = 15;

  /* -------------------------------------------------------
     CRIAÇÃO
     ------------------------------------------------------- */
  /* O BANCO DE NOMES SEGUE O PAÍS DA TORCIDA (pedido do dono,
     23/08/2026). Quem comanda uma barra recruta gente de lá: o membro
     sai do banco hispano-americano — 200 nomes, 200 sobrenomes e 150
     apelidos —, e não do brasileiro. O apelido continua sendo o nome de
     rua que aparece na lista e na briga; nome e sobrenome ficam na
     ficha. Torcida brasileira não muda nada. */
  function bancoDe(E){
    const N = TO.dados.nomes;
    const meu = E && E.torcida && E.torcida.clubeId;
    const t = meu && TO.mundo ? TO.mundo.time(meu) : null;
    const pais = (t && t.pais) || 'Brasil';
    return (pais !== 'Brasil' && N.hispano) ? N.hispano : N;
  }

  function criar(E, opc){
    opc = opc || {};
    const N = TO.dados.nomes;
    const B = bancoDe(E);
    const cargo = opc.cargo || 'novato';
    /* O NOME DE RUA (régua do dono, 27/08/2026): ~60% dos membros
       atendem pelo próprio nome — Thales, Pedro — e só o resto tem
       apelido. Quando a rua chama pelo nome, a ficha bate com ele. */
    const nomeProprio = B.nomes ? U.escolher(B.nomes) : '';
    const m = {
      id: E.proximoId++,
      apelido: opc.apelido ||
        (nomeProprio && U.rng() < 0.6 ? nomeProprio : U.escolher(B.apelidos)),
      sobrenome: U.escolher(B.sobrenomes),
      /* nome de batismo: quando o nome de rua É o nome, os dois batem */
      nome: nomeProprio,
      cargo,
      /* O NOVATO RECRUTADO (régua do dono, 06/10/2026): chega com 3 a 8
         de força e 3 a 8 de defesa, sorteadas cada uma — do moleque cru
         ao que já chega no teto do cargo. Era 1 a 3. */
      forca:  opc.forca  !== undefined ? opc.forca  : fichaNova(cargo),
      defesa: opc.defesa !== undefined ? opc.defesa : fichaNova(cargo),
      fracForca:0, fracDefesa:0,
      /* IDADE (régua do dono, 20/08/2026): 16 a 45 na entrada. Dos 35
         em diante a virada do ano cobra o seu; aos 46 ele pendura a
         bandeira e vai pra Velha Guarda. */
      idade: opc.idade !== undefined ? opc.idade : U.inteiro(IDADE_MIN, IDADE_MAX),
      xp: opc.xp || 0,
      /* MORAL DE MEMBRO EXTINTA (ordem do dono, 24/08/2026): só existe
         a moral da torcida. O campo fica parado na ficha por causa de
         save antigo e da cena, mas nada mais o move nem o mostra. */
      moral: 12,
      arquetipo: (opc.arquetipo || U.escolher(N.arquetipos)).id
                 || U.escolher(N.arquetipos).id,
      veterano:false,
      ferido:null,        // {ate:{semana,dia}} enquanto está fora
      preso:false,
      olheiro:false,
      naFila:false,       // fila de treino
      entrou:{semana:E.data.semana, dia:E.data.dia},
      /* núcleo: null é a sede-mãe; id de cidade é a filial de lá */
      filial: opc.filial || null,
      historico:[]
    };
    return m;
  }

  /* Nome de tela. Só a Diretoria usa sobrenome — dá ar de liderança
     sem custo nenhum (GDD §5.1). */
  function nomeDe(m){
    return m.cargo==='diretoria' ? `${m.apelido} ${m.sobrenome||''}`.trim() : m.apelido;
  }
  /* o rótulo do cargo na tela: o presidente é presidente, e não "um da
     diretoria" (pedido do dono, 22/09/2026) */
  function cargoNome(m){
    return m && m.presidente ? _t('Presidente') : CARGOS[(m||{}).cargo] ? CARGOS[m.cargo].nome : '';
  }

  /* =======================================================
     O PRESIDENTE DA TORCIDA (pedido do dono, 22/09/2026)
     O jogador tem nome e ficha: é um membro da diretoria, batizado
     na abertura do save. É ele o boneco que o jogador controla nas
     cenas; preso, ferido ou fora da escalação, o controle passa ao
     membro mais forte que estiver de pé (`combate.criarEstado`).
     Presidente não pendura a bandeira por idade (`envelhecer`).
     ======================================================= */
  function nomearPresidente(E, nome){
    nome = String(nome || '').replace(/\s+/g, ' ').trim().slice(0, 28);
    let m = E.membros.filter(x=>x.cargo==='diretoria')
      .sort((a,b)=>(b.forca+b.defesa)-(a.forca+a.defesa) || b.xp-a.xp)[0];
    if(!m){
      m = criar(E, {cargo:'diretoria', forca:14, defesa:14, xp:400});
      E.membros.unshift(m);
    }
    for(const x of E.membros) if(x.presidente && x !== m) delete x.presidente;
    m.presidente = true;
    if(nome){
      const partes = nome.split(' ');
      m.apelido = partes[0]; m.nome = partes[0];
      m.sobrenome = partes.slice(1).join(' ');
    }
    /* presidente de 19 anos não existe: quem manda tem estrada */
    if(m.idade == null || m.idade < 26) m.idade = U.inteiro(28, 42);
    E.presidenteId = m.id;
    anotar(m, 'presidente', _t('Presidente da torcida'));
    return m;
  }
  /* save de antes do presidente existir: o mais forte da diretoria
     assume, com o nome que já tinha */
  function garantirPresidente(E){
    if(!E || !E.membros) return null;
    const atual = E.presidenteId != null ? E.membros.find(m=>m.id === E.presidenteId) : null;
    if(atual){ atual.presidente = true; atual.filial = null; return atual; }
    return nomearPresidente(E, '');
  }
  const presidente = E => (E && E.membros || []).find(m=>m.id === E.presidenteId) || null;
  /* um nome pra sugerir na abertura, no banco do país do clube */
  function nomeSugerido(clubeId){
    const N = TO.dados.nomes;
    const t = clubeId && TO.mundo ? TO.mundo.time(clubeId) : null;
    const B = (t && t.pais && t.pais !== 'Brasil' && N.hispano) ? N.hispano : N;
    const nome = U.escolher(B.nomes || N.nomes), sob = U.escolher(B.sobrenomes || N.sobrenomes);
    return `${nome} ${sob}`;
  }

  /* O ELENCO DE RUA DE CADA TORCIDA (pedido do dono, 27/08/2026):
     os figurantes de TODA torcida — brasileira ou estrangeira — têm
     nome FIXO, sorteado por hash do nome da torcida e da posição na
     fila: o membro nº 7 da Jovem Fla se chama igual em todo save.
     A régua é a mesma da nossa: ~60% nome próprio, o resto apelido,
     no banco do PAÍS da torcida (hispano pra barra de fora). O nome
     decorado de filial ("X Sub-Sede Y") acha a torcida-mãe pelo
     prefixo. */
  function nomesDaTorcida(nomeTorcida, inicio, qtd){
    const N = TO.dados.nomes;
    /* a bancada (arredores.html) não carrega mapa.js: o hash FNV-1a
       vem de lá quando existe, e daqui quando não */
    const H = (TO.mapa && TO.mapa.hash) || (txt=>{
      let h = 2166136261;
      for(let i=0;i<txt.length;i++){ h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); }
      return h >>> 0;
    });
    let B = N;
    if(nomeTorcida && TO.mundo && TO.mundo.jogaveis){
      const o = TO.mundo.jogaveis().find(x => x.nome &&
        (nomeTorcida === x.nome || nomeTorcida.indexOf(x.nome) === 0));
      const t = o && TO.mundo.time(o.clubeId);
      if(t && t.pais && t.pais !== 'Brasil' && N.hispano) B = N.hispano;
    }
    const fora = [];
    for(let i = inicio; i < inicio + qtd; i++){
      const chave = `rua|${nomeTorcida || 'povo'}|${i}`;
      fora.push(H(chave) % 100 < 60 && B.nomes
        ? B.nomes[H(chave + '|n') % B.nomes.length]
        : B.apelidos[H(chave + '|a') % B.apelidos.length]);
    }
    return fora;
  }

  /* o nome de batismo, pra ficha: "Adrián González". Sem primeiro nome
     (é o caso do banco brasileiro) devolve vazio, e a linha não aparece. */
  function nomeCompletoDe(m){
    return m && m.nome ? `${m.nome} ${m.sobrenome}` : '';
  }

  /* nomes de cargo como a fonte da era Unity escreve */
  const DA_FONTE = {povao:'novato', componentes:'componente',
                    frente:'frente', diretoria:'diretoria'};

  /* A sede tem de caber a torcida que a fonte descreve — tanto o efetivo
     quanto a Diretoria. Sem isso o jogo abre já estourando o próprio teto. */
  function nivelQueCabe(membros, diretores){
    for(let i=1;i<SEDE.length;i++)
      if(SEDE[i].membros >= (membros||0) && SEDE[i].diretoria >= (diretores||0)) return i;
    return SEDE.length-1;
  }
  /* O NÍVEL INICIAL DA SEDE, numa função só pro `estado.novo` e pra
     ficha da seleção (as duas repetiam a fórmula): até 30 membros na
     fonte é nível 0, o ponto de encontro; acima, a sede sobe até caber
     o efetivo e a diretoria da fonte. */
  const PEQUENA_MAX = 30;
  function nivelInicialDaSede(f){
    f = f || {};
    if((f.membros || 34) <= PEQUENA_MAX) return 0;
    return Math.max(f.sedeNivel || 1,
      nivelQueCabe(f.membros || 34, (f.cargos||{}).diretoria || 0));
  }

  /* =======================================================
     A PIRÂMIDE DA PEQUENA (ordem do dono, 10/09/2026)
     "Quero que as torcidas menores surjam com mais membros da
     diretoria, linha de frente e componentes, pra compensar a falta
     de membros e serem mais competitivas contra as grandes."
     A fonte dá 5/15/30/50 pra todo mundo, do bonde de 20 ao de 250 —
     e numa briga o que conta é efetivo × ficha média, então a pequena
     entrava com o mesmo 5,7 de média e um décimo do efetivo.
     Agora a pirâmide dela é mais pesada em cima: até 25 membros vale
     a régua cheia (12% diretoria, 28% frente, 35% componente, o resto
     de novato), de 150 pra cima nada muda, e no meio o peso cai em
     escala logarítmica — 20 e 40 membros são mundos diferentes, 200 e
     220 não. O que sobe sai do POVÃO: o efetivo total não muda.
     ======================================================= */
  const PIRAMIDE_COMPENSADA = {diretoria:0.12, frente:0.28, componente:0.35};
  const COMP_CHEIA = 25, COMP_ZERO = 150;
  function compensacaoDe(total){
    if(!(total > 0) || total >= COMP_ZERO) return 0;
    if(total <= COMP_CHEIA) return 1;
    return Math.log(COMP_ZERO/total) / Math.log(COMP_ZERO/COMP_CHEIA);
  }
  /* A DIRETORIA NÃO PASSA DO QUE A SEDE COMPORTA: o excedente vira
     linha de frente. Sem isso a compensação empurraria 58 das 140
     torcidas pra uma sede maior, com a manutenção que vem junto — e
     medido, a ficha média fica praticamente a mesma (7,90 contra
     7,91 na faixa até 30). */
  function compensarPequena(plano, total, sedeNivel){
    const k = compensacaoDe(total);
    if(!k) return plano;
    const p = {};
    for(const [c, n] of plano) p[c] = (p[c] || 0) + n;
    for(const c of ['diretoria','frente','componente']){
      const alvo = Math.round(PIRAMIDE_COMPENSADA[c] * total);
      if(alvo > (p[c] || 0)) p[c] = (p[c] || 0) + Math.round(k * (alvo - (p[c] || 0)));
    }
    const teto = (SEDE[U.limitar(sedeNivel == null ? 1 : sedeNivel, 0, SEDE.length-1)] || {}).diretoria || 2;
    if(p.diretoria > teto){ p.frente = (p.frente || 0) + (p.diretoria - teto); p.diretoria = teto; }
    const cima = (p.diretoria||0) + (p.frente||0) + (p.componente||0);
    /* o efetivo é o que a fonte diz: quem sobe sai do povão, e se o
       topo passar do total (não acontece com 12+28+35=75%, mas save
       torto existe) o excesso volta pro fim da fila */
    if(cima > total){
      let sobra = cima - total;
      for(const c of ['componente','frente','diretoria']){
        const leva = Math.min(sobra, p[c] || 0);
        p[c] -= leva; sobra -= leva;
        if(!sobra) break;
      }
    }
    p.novato = Math.max(0, total - (p.diretoria||0) - (p.frente||0) - (p.componente||0));
    return ['diretoria','frente','componente','novato']
      .filter(c => p[c] > 0).map(c => [c, p[c]]);
  }

  /* Quantos de cada cargo. Vem da fonte quando ela diz; a proporção do
     GDD §5.1 (50/30/15/5) só entra quando não há dado nenhum. A
     pequena leva a compensação por cima, seja qual for a origem. */
  function planoDeCargos(total, cargos, sedeNivel){
    const plano = [];
    if(cargos && Object.keys(cargos).length){
      for(const chave of ['diretoria','frente','componentes','povao']){
        const n = cargos[chave] || cargos[DA_FONTE[chave]] || 0;
        if(n > 0) plano.push([DA_FONTE[chave] || chave, n]);
      }
      const soma = plano.reduce((s,[,n])=>s+n, 0);
      /* a fonte arredonda os percentuais; a sobra engrossa os novatos */
      if(total > soma){
        const novatos = plano.find(p=>p[0]==='novato');
        if(novatos) novatos[1] += total - soma;
        else plano.push(['novato', total - soma]);
      }
      if(plano.length) return compensarPequena(plano, total, sedeNivel);
    }
    const p = [
      ['diretoria', Math.max(2, Math.round(total*0.05))],
      ['frente',    Math.round(total*0.15)],
      ['componente',Math.round(total*0.30)]
    ];
    p.push(['novato', Math.max(0, total - p[0][1] - p[1][1] - p[2][1])]);
    return compensarPequena(p, total, sedeNivel);
  }

  function povoarInicial(E, total, cargos, sedeNivel){
    const plano = planoDeCargos(total || 34, cargos, sedeNivel);
    /* SEM BÔNUS DE PODER (decisão do dono, 18/08/2026): a ficha inicial
       sai só do cargo, a mesma régua das IAs — o que separa a Gaviões
       de uma organizada de interior é o tamanho e a pirâmide, não um
       +3 de berço em cada membro. */
    for(const [cargo, n] of plano){
      const c = CARGOS[cargo];
      for(let i=0;i<n;i++){
        E.membros.push(criar(E, {
          cargo,
          forca:  Math.min(c.teto, fichaNova(cargo)),
          defesa: Math.min(c.teto, fichaNova(cargo)),
          xp: cargo==='novato' ? U.inteiro(0,30)
            : cargo==='componente' ? U.inteiro(40,95)
            : cargo==='frente' ? U.inteiro(100,290) : U.inteiro(300,500)
        }));
      }
    }
  }

  /* -------------------------------------------------------
     CONSULTA
     ------------------------------------------------------- */
  const disponivel = m => !m.ferido && !m.preso;
  /* GDD §6.2: a campanha de recrutamento estica o teto da sede em 50%
     enquanto dura — agência pro jogador quando o gargalo é a estrutura */
  const emCampanha = E => !!(E.campanha && E.campanha.ate >= E.data.semana);
  /* AS FILIAIS SOMAM NO TETO (aprovado pelo dono, 25/08/2026): sede
     nível 4 + subsede de fora nível 1 = 200 + 20 de potencial. A
     campanha de recrutamento estica só a sede-mãe. */
  const filiais = E => ((E.patrimonio||{}).filiais)||[];
  const tetoFilial = f =>
    (TO.patrimonio ? TO.patrimonio.FILIAL.teto[f.nivel] : 0) || 0;
  const capacidadeMatriz = E => Math.round(SEDE[E.torcida.sedeNivel].membros
                                     * (emCampanha(E) ? 1.5 : 1));
  const capacidade = E => capacidadeMatriz(E) +
    filiais(E).reduce((s,f)=>s+tetoFilial(f), 0);
  const naMatriz = m => !m.filial;
  const daFilial = (E, cidade) => E.membros.filter(m=>m.filial === cidade);
  /* A ÁREA DE TREINO AMPLIADA (ordem do dono, 02/09/2026): três
     níveis de obra — 100/200/500 mil — que aumentam as vagas de
     treino por dia em 25%, 50% e 75% sobre a régua da sede */
  /* e o quarto, +100%, só na sede 6 (dono, 12/10/2026) */
  const AREA_TREINO = [1, 1.25, 1.50, 1.75, 2.00];
  const capTreino  = E => Math.round(SEDE[E.torcida.sedeNivel].treino *
    AREA_TREINO[(E.patrimonio && E.patrimonio.areaTreino) || 0]);
  const capDiretoria = E => SEDE[E.torcida.sedeNivel].diretoria;

  function contar(E){
    const c = {total:E.membros.length, feridos:0, presos:0, aptos:0};
    for(const cg of Object.keys(CARGOS)) c[cg]=0;
    for(const m of E.membros){
      c[m.cargo]++;
      if(m.ferido) c.feridos++;
      else if(m.preso) c.presos++;
      else c.aptos++;
    }
    return c;
  }

  /* -------------------------------------------------------
     PROGRESSÃO
     ------------------------------------------------------- */
  function darXP(m, xp){
    m.xp += xp;
  }

  function podePromover(E, m){
    const acima = ACIMA[m.cargo];
    if(!acima) return {ok:false, motivo:_t('já é Diretoria')};
    const c = CARGOS[m.cargo];
    if(m.xp < c.xpPromo) return {ok:false, motivo:_t('precisa de {n} XP', {n:c.xpPromo})};
    if(m.forca < c.forcaPromo || m.defesa < c.forcaPromo)
      return {ok:false, motivo:_t('precisa de {n} de Força e Defesa', {n:c.forcaPromo})};
    if(E.dinheiro < c.custoPromo)
      return {ok:false, motivo:_t('custa {valor}', {valor:U.dinheiro(c.custoPromo)})};
    if(acima==='diretoria'){
      const n = E.membros.filter(x=>x.cargo==='diretoria').length;
      if(n >= capDiretoria(E)) return {ok:false, motivo:_t('Diretoria lotada'), veterano:true};
    }
    return {ok:true, custo:c.custoPromo, para:acima};
  }

  function promover(E, m){
    const r = podePromover(E, m);
    if(!r.ok){
      /* GDD §5.2: 300 XP sem vaga na Diretoria vira Veterano.
         Sem isso, em cinco temporadas a torcida teria 50 diretores. */
      if(r.veterano && !m.veterano){
        m.veterano = true;
        m.forca += 2; m.defesa += 2;
        anotar(m, 'promovido', _t('Virou Veterano: sem vaga na Diretoria, +2/+2'));
        return {ok:true, veterano:true};
      }
      return r;
    }
    if(r.custo) TO.estado.lancar(E, _t('Promoção de {nome}', {nome:nomeDe(m)}), -r.custo);
    m.cargo = r.para;
    anotar(m, 'promovido', _t('Promovido a {cargo}', {cargo:CARGOS[r.para].nome}));
    return {ok:true, para:r.para};
  }

  /* =======================================================
     A FICHA DO MEMBRO GUARDA O TIPO, NÃO SÓ A FRASE
     (conserto de 21/09/2026)

     O histórico era uma lista de frases, e a tela contava a
     carreira passando regex por cima da prosa. Contava errado,
     e dava pra medir: uma lesão com sequela virava DUAS feridas
     (a linha do machucado e a da sequela casavam as duas
     `/ferid|sequela/`); uma prisão virava DUAS (a da pena e a
     do "voltou da cadeia"); e "Pendurou a bandeira aos 38 anos"
     — aposentadoria — casava `/faixa|bandeira/` e era contada
     como FAIXA PRODUZIDA, pintada de ouro na linha do tempo.

     Agora cada evento nasce com o tipo ao lado do texto. A
     frase continua sendo o que a tela mostra; o tipo é o que
     ela conta. Save antigo tem string pura, e a tela sabe ler
     os dois — ver `tipoDoEvento` em main.js.
     ======================================================= */
  function anotar(m, tipo, texto){
    (m.historico = m.historico || []).push({t:tipo, x:texto});
  }

  /* GDD §5.4: ganho fracionário de 0.0 a 0.3 por sessão.
     O atributo só sobe de inteiro quando a fração acumula. */
  function treinar(E, m){
    if(!disponivel(m)) return false;
    const teto = tetoDe(m);
    /* A COMISSÃO TÉCNICA (dono, 18/08/2026; escada em 20/08/2026):
       um professor faz o treino render +30%, dois +60%, três +100% —
       o dobro só com a sala cheia. */
    const ganho = E && TO.financeiro ? TO.financeiro.ganhoDoTreino(E) : 1;
    /* O PADRINHO DE TREINO (pedido do dono, 24/08/2026): um veterano
       da velha guarda no tatame rende +15% na sessão e ensina novato
       em dobro — vale no dia em que a gratificação foi paga. */
    const pad = !!(E && E.data && E.padrinhoAbs === E.data.absoluto);
    const fator = ganho * (pad ? 1.15 : 1);
    m.fracForca  += U.entre(0, 0.3) * fator;
    m.fracDefesa += U.entre(0, 0.3) * fator;
    while(m.fracForca >= 1 && m.forca < teto){ m.fracForca -= 1; m.forca++; }
    while(m.fracDefesa >= 1 && m.defesa < teto){ m.fracDefesa -= 1; m.defesa++; }
    /* O TETO PODE SER QUEBRADO: sequela e idade tiram 0,5, 0,6 — o
       teto de quem se machucou não é inteiro. Encostar nele é parar
       nele exatamente, e não pular pro inteiro de cima. */
    limitarNoTeto(m, 'forca',  'fracForca',  teto);
    limitarNoTeto(m, 'defesa', 'fracDefesa', teto);
    darXP(m, pad && m.cargo === 'novato' ? 2 : 1);
    return true;
  }

  function treinarFila(E){
    const fila = E.membros.filter(m=>m.naFila && disponivel(m)).slice(0, capTreino(E));
    for(const m of fila) treinar(E, m);
    return fila.length;
  }

  /* Quanto falta pro teto do cargo. É o "plano de treinamento" do GDD
     §5.4 visto de perto: cada sessão rende de 0.0 a 0.3, então dá pra
     dizer quantas sessões faltam pra estourar o teto. */
  function planoDeTreino(m){
    /* o teto é o DELE: sequela e idade já podem ter derrubado */
    const teto = tetoDe(m);
    const faltaF = Math.max(0, teto - m.forca  - m.fracForca);
    const faltaD = Math.max(0, teto - m.defesa - m.fracDefesa);
    /* (o resto de conta com vírgula — 0,0000000000000004 — não é treino que falta) */
    const falta  = Math.max(faltaF, faltaD) < 0.005 ? 0 : Math.max(faltaF, faltaD);
    return {teto, faltaF, faltaD,
            /* 0,15 é o ganho médio por sessão */
            sessoes: falta ? Math.ceil(falta/0.15) : 0,
            noTeto: falta <= 0};
  }

  /* A fila se renova sozinha toda semana: quem manda no treino é a
     diretoria, não o jogador escolhendo nome por nome. Entra primeiro
     quem ainda tem o que ganhar, e o sorteio decide o resto. */
  function sortearFila(E){
    for(const m of E.membros) m.naFila = false;
    const podem = E.membros.filter(m=>disponivel(m) && !planoDeTreino(m).noTeto);
    const resto = E.membros.filter(m=>disponivel(m) && planoDeTreino(m).noTeto);
    const fila = U.embaralhar(podem).concat(U.embaralhar(resto))
                  .slice(0, capTreino(E));
    for(const m of fila) m.naFila = true;
    return fila.length;
  }

  /* -------------------------------------------------------
     BAIXAS — o retorno do dia de jogo
     ------------------------------------------------------- */
  /* O MOTIVO VEM DE QUEM CHAMOU.
     As duas funções escreviam "no dia de jogo" fixo no histórico, e isso
     era verdade enquanto ferido e preso só saíam da cena de sábado. Com
     esbarrão de rua e assalto numa terça qualquer, o texto fixo passou a
     mentir na ficha do sujeito. Sem motivo, o padrão continua sendo o
     dia de jogo, que é de onde vem a maioria. */
  function ferir(E, m, dias, motivo){
    if(m.ferido) return;
    /* a ENFERMARIA da sede encurta a cama (pacote do dono, 02/09/2026):
       com ela o ferido volta em 3 a 9 dias em vez de 5 a 15 */
    const temEnfermaria = E && E.patrimonio && E.patrimonio.enfermaria;
    const d = dias || (temEnfermaria ? U.inteiro(3, 9)
                                     : U.inteiro(FERIDO_MIN, FERIDO_MAX));
    m.ferido = { dias:d };
    m.naFila = false;
    anotar(m, 'ferido', _t('{motivo}, {d} dias fora',
      {motivo: motivo || _t('Ferido no dia de jogo'), d}));
    /* SEQUELA (régua do dono, 20/08/2026): parte das lesões deixa
       marca — pouca coisa por vez, mas não volta nunca. */
    if(U.rng() < SEQUELA.chance){
      const q = U.entre(SEQUELA.min, SEQUELA.max);
      const saiu = perder(m, q, true);        // sequela não volta no treino
      m.sequelas = (m.sequelas || 0) + 1;
      /* sequela é consequência da MESMA lesão: tipo próprio, pra não
         ser contada como uma segunda ferida */
      anotar(m, 'sequela', _t('Ficou a sequela: −{v} de força e defesa',
                           {v:U.numero(saiu.forca, 1)}));
      return {sequela: saiu};
    }
  }

  /* TODA PRISÃO TEM PRAZO. Na briga o teto segue 90 dias, sorteado na
     hora; pena EXPLÍCITA de quem chamou pode ir a 360 — é a régua dos
     assaltos do dono (banco = 360 dias). A tela mostra quantos dias
     faltam pra sair da cadeia. */
  const PENA_MAX = 90;
  const PENA_TETO = 360;
  function prender(E, m, dias, motivo){
    if(m.preso) return;
    const txt = motivo || _t('Preso no dia de jogo');
    let pena = dias ? Math.min(PENA_TETO, dias)
                    : Math.min(PENA_MAX, U.inteiro(15, PENA_MAX));
    /* O ADVOGADO CORTA A PENA (pedido do dono, 31/08/2026): 10 dias
       a menos por advogado contratado, com piso de 1 — preso entrou,
       a ficha registra. */
    const advs = TO.financeiro && TO.financeiro.advogadosDe
      ? TO.financeiro.advogadosDe(E) : 0;
    const corte = Math.min(pena - 1, advs * 10);
    if(corte > 0) pena -= corte;
    m.preso = { dias: pena, total: pena, motivo: txt,
                desde: (E && E.data && E.data.absoluto) || 0 };
    m.naFila = false;
    anotar(m, 'preso', corte > 0
      ? _t('{motivo} — {n} dias (o advogado cortou {corte})', {motivo:txt, n:pena, corte})
      : _t('{motivo} — {n} dias', {motivo:txt, n:pena}));
  }
  /* quantos dias faltam pra sair. Save antigo pode ter prisão sem
     prazo: ganha um na primeira leitura. */
  const diasPresos = m => {
    if(!m.preso) return null;
    if(typeof m.preso !== 'object') m.preso = {dias:PENA_MAX/2, motivo:_t('Preso')};
    if(m.preso.dias == null) m.preso.dias = Math.round(PENA_MAX/2);
    return m.preso.dias;
  };

  /* GDD §17.2: preso fica até resgate (dinheiro) ou soltura.
     Com pena de tabela a fiança acompanha o que falta cumprir: tirar
     alguém de uma pena de 60 dias por R$ 800 apagaria o preço do
     assalto, que é justamente o que a pena existe pra cobrar. */
  function fianca(m){
    const d = diasPresos(m) || 0;
    return Math.round((800 + m.xp * 2) * (1 + d/20));
  }

  /* quantos dias ele CUMPRIU até agora — é o que a ferrugem cobra,
     não a pena que o juiz deu: sair no terceiro dia com fiança não
     enferruja como cumprir noventa. */
  function cumpridos(m){
    if(!m.preso) return 0;
    const total = m.preso.total != null ? m.preso.total : m.preso.dias;
    return Math.max(0, total - (m.preso.dias || 0));
  }
  /* A CADEIA ENFERRUJA (tabela do dono, 20/08/2026): até 30 dias
     cobra 0,5; até 60, 1; até 89, 1,5; de 90 em diante, 2. */
  function enferrujarNaCadeia(m, dias){
    if(!dias) return null;
    const saiu = perder(m, perdaDaCadeia(dias));
    /* a volta NÃO é uma prisão nova: é o fim da mesma */
    anotar(m, 'volta', _t('Voltou enferrujado da cadeia ({dias} dias): −{v} de força e defesa',
                       {dias, v:U.numero(saiu.forca, 1)}));
    return saiu;
  }

  /* A CHEGADA DO ADVOGADO ALIVIA QUEM JÁ ESTÁ DENTRO (pedido do dono,
     31/08/2026): contratou, todo preso perde os dias na hora; quem
     zera sai já — e a ferrugem cobra só o que ele de fato cumpriu. */
  function aliviarPena(E, dias){
    const soltos = [];
    for(const m of E.membros){
      if(!m.preso) continue;
      diasPresos(m);
      const cumpriu = cumpridos(m);
      m.preso.dias -= dias;
      if(m.preso.dias <= 0){
        m.preso = null;
        anotar(m, 'advogado', _t('Solto pelo trabalho do advogado'));
        enferrujarNaCadeia(m, cumpriu);
        soltos.push(m);
      } else {
        anotar(m, 'advogado', _t('O advogado cortou {dias} dias da pena', {dias}));
      }
    }
    return soltos;
  }

  function resgatar(E, m){
    if(!m.preso) return {ok:false, motivo:_t('não está preso')};
    const custo = fianca(m);
    if(E.dinheiro < custo) return {ok:false, motivo:_t('fiança de {valor}', {valor:U.dinheiro(custo)})};
    TO.estado.lancar(E, _t('Fiança de {nome}', {nome:nomeDe(m)}), -custo);
    const cumpriu = cumpridos(m);
    m.preso = null;
    anotar(m, 'advogado', _t('Solto sob fiança'));
    enferrujarNaCadeia(m, cumpriu);
    return {ok:true, custo};
  }

  function passarDia(E){
    for(const m of E.membros){
      if(m.ferido){
        m.ferido.dias--;
        if(m.ferido.dias <= 0){
          m.ferido = null;
          anotar(m, 'volta', _t('Recuperado, de volta'));
        }
      }
      /* a pena desce um dia por dia; no zero ele sai sozinho */
      else if(m.preso){
        diasPresos(m);
        m.preso.dias--;
        if(m.preso.dias <= 0){
          const cumpriu = cumpridos(m);
          m.preso = null;
          anotar(m, 'volta', _t('Cumpriu a pena, de volta'));
          enferrujarNaCadeia(m, cumpriu);
        }
      }
    }
  }

  /* =======================================================
     A VIRADA DO ANO: TODO MUNDO FAZ ANIVERSÁRIO
     (régua do dono, 20/08/2026)

     Dos 35 em diante o ano cobra 0,6 de força e de defesa. Aos
     46 o sujeito pendura a bandeira: sai da lista de membros e
     vira VELHA GUARDA — não briga mais, não paga mensalidade,
     não conta pro ranking, mas fica registrado com o que fez.

     É este o ralo que faltava. Sem ele a torcida era um
     acumulador de mão única e, em vinte anos, todo mundo
     encostava no teto do cargo.
     ======================================================= */
  function envelhecer(E){
    const ficam = [], penduraram = [];
    for(const m of E.membros){
      m.idade = (m.idade != null ? m.idade : U.inteiro(IDADE_MIN, IDADE_MAX)) + 1;
      /* o presidente não pendura a bandeira: é o jogador (22/09/2026) */
      if(m.idade >= IDADE_SAIDA && !m.presidente){ penduraram.push(m); continue; }
      if(m.idade >= IDADE_DECLINIO){
        const saiu = perder(m, DESGASTE_ANO, true);   // idade não volta
        if(saiu.forca > 0)
          anotar(m, 'idade', _t('{idade} anos: −{v} de força e defesa',
                                {idade:m.idade, v:U.numero(saiu.forca, 1)}));
      }
      ficam.push(m);
    }
    if(!penduraram.length) return {penduraram:[]};
    E.membros = ficam;
    E.velhaGuarda = E.velhaGuarda || [];
    for(const m of penduraram){
      /* aposentadoria, e não faixa: era esta linha que a tela contava
         como faixa produzida, por causa da palavra "bandeira" */
      anotar(m, 'aposentou', _t('Pendurou a bandeira aos {idade} anos', {idade:m.idade}));
      /* na cadeia ou no hospital não se pendura bandeira: sai limpo */
      m.ferido = null; m.preso = null; m.naFila = false;
      E.velhaGuarda.unshift({
        id:m.id, apelido:m.apelido, sobrenome:m.sobrenome, nome:m.nome||'',
        cargo:m.cargo,
        idade:m.idade, forca:m.forca, defesa:m.defesa, xp:m.xp,
        veterano:!!m.veterano, sequelas:m.sequelas || 0,
        arquetipo:m.arquetipo, historico:m.historico,
        ano:(E.data||{}).ano, entrou:m.entrou});
    }
    if(E.velhaGuarda.length > 400) E.velhaGuarda.length = 400;
    return {penduraram};
  }

  /* -------------------------------------------------------
     A COSTURA
     Quem está apto a sair, e o que volta depois.
     ------------------------------------------------------- */
  /* quem sai na rua da CIDADE-MÃE: membro de filial mora longe e só
     entra em cena na cidade dele (dono, 25/08/2026) */
  function aptosParaOEstadio(E){
    return E.membros.filter(m=>disponivel(m) && !m.filial);
  }
  function aptosDaFilial(E, cidade){
    return E.membros.filter(m=>disponivel(m) && m.filial === cidade);
  }

  /* Recebe o resultado da cena e devolve o resumo do que mudou.
     É aqui que disco vira ficha vermelha de novo (GDD §17.2). */
  /* o tamanho da briga: os dois lados somados, contra a régua de 50 */
  function fatorDoTamanho(res){
    const ef = (res && res.efetivo) || {};
    const total = (ef.mandante || 0) + (ef.visitante || 0);
    if(!total) return 1;
    return U.limitar(total / 50, 0.4, 2);
  }
  /* APANHAR EM MENOR NÚMERO PESA MENOS (dono, 11/10/2026: "brigas em
     que eu estou numa quantidade menor eu preciso perder menos moral e
     prestígio; algumas emboscadas eu chego a perder 30 de moral mesmo
     com o oponente tendo o triplo"). O peso da derrota é nossos÷deles,
     entre 0,25 e 1: parelho ou maior paga cheio; contra o dobro, metade;
     contra o triplo, um terço. Vale pra moral e prestígio da noite, pro
     "fugimos sem defender" e pra faixa/bandeira perdida. */
  function pesoDaDerrota(res){
    const ef = (res && res.efetivo) || {};
    const nosso = res && res.nossoLado;
    if(!nosso) return 1;
    const outro = nosso === 'mandante' ? 'visitante' : 'mandante';
    const n = ef[nosso] || 0, d = ef[outro] || 0;
    if(!n || !d) return 1;
    return U.limitar(n / d, 0.25, 1);
  }
  function aplicarResultadoDaNoite(E, res){
    const porId = new Map(E.membros.map(m=>[m.id,m]));
    const resumo = {feridos:[], presos:[], entraram:[], xpTotal:0};

    for(const r of res.membros){
      const m = porId.get(r.id);
      if(!m) continue;
      if(r.preso){ prender(E, m); resumo.presos.push(m); }
      else if(r.caido){ ferir(E, m); resumo.feridos.push(m); }
      else if(r.entrou){ resumo.entraram.push(m); }

      darXP(m, r.xp || 0);
      resumo.xpTotal += r.xp || 0;
      /* o r.moral da ficha morreu com a moral de membro (dono,
         24/08/2026) — quem sente a noite é a torcida, logo abaixo */
    }

    /* indicadores da torcida. O prestígio da noite fala na escala de
       0 a 100 (teto ±10, decisão do dono); o indicador vive em 0–20,
       então divide por 5 — e o limitador é o cinto de segurança.
       Os dois movimentos passam pelo livro, com motivo. O que ENTROU
       de verdade fica carimbado no res (na régua de 0-100): é o que a
       linha do ocorrido mostra, pra nunca prometer crédito que o teto
       de 100 não deixou entrar (revisão do dono, 27/08/2026). */
    /* O TAMANHO DA BRIGA PESA (pedido do dono, 10/10/2026: "dar mais
       moral e prestígio nas brigas grandes e menos nas brigas
       pequenas"): o fator sai de quantos eram, somando os dois lados —
       50 é a briga de régua (×1); 10 contra 10 vale ×0,4; 50 contra 50
       vale ×2. Pesa na moral e no prestígio da noite; o teto do
       prestígio vai a ±20 (na régua de 0 a 100) só nas grandes. */
    const fator = fatorDoTamanho(res);
    res.fatorTamanho = fator;
    /* na derrota, o tamanho é o da briga que a gente aguentava (o nosso
       bonde contra o mesmo tanto) — senão apanhar de 60 sendo 20 pesava
       ×1,6, mais do que perder um parelho — e ainda leva o peso da
       desvantagem */
    const peso = pesoDaDerrota(res);
    res.pesoDerrota = peso;
    const ef = res.efetivo || {};
    const menor = Math.min(ef.mandante || 0, ef.visitante || 0);
    const fatorPerda = (menor ? U.limitar(menor * 2 / 50, 0.4, 2) : fator) * peso;
    let pNoite = res.prestigio || 0;
    if(pNoite > 0) pNoite = Math.max(1, Math.round(pNoite * fator));
    else if(pNoite < 0) pNoite = -Math.max(1, Math.round(-pNoite * fatorPerda));
    res.prestigio = U.limitar(pNoite, -20, 20);
    res.prestigioAplicado = TO.estado.mexerIndicador(E, 'prestigio',
      U.limitar(res.prestigio/5, -4, 4), _t('Resultado da briga')) * 5;
    res.moralAplicada = TO.estado.mexerIndicador(E, 'moral',
      Math.round((res.moralTorcida||0) * ((res.moralTorcida||0) < 0 ? fatorPerda : fator) * 100)/100, _t('Resultado da briga'));

    E.historicoNoites.unshift({
      semana:E.data.semana,
      prestigio:res.prestigio,
      feridos:resumo.feridos.length,
      presos:resumo.presos.length,
      entraram:resumo.entraram.length
    });
    return resumo;
  }

  return {fatorDoTamanho, pesoDaDerrota,
    CARGOS, ACIMA, SEDE, AREA_TREINO, FERIDO_MIN, FERIDO_MAX, DA_FONTE, FICHA_NOVA, fichaNova,
    criar, nomeDe, nomeCompletoDe, cargoNome, bancoDe, povoarInicial, planoDeCargos, nivelQueCabe, nivelInicialDaSede, PEQUENA_MAX,
    nomearPresidente, garantirPresidente, presidente, nomeSugerido,
    compensacaoDe, PIRAMIDE_COMPENSADA,
    disponivel, capacidade, capacidadeMatriz, capTreino, capDiretoria,
    contar, emCampanha, naMatriz, daFilial, aptosDaFilial,
    darXP, podePromover, promover, treinar, treinarFila,
    perder, tetoDe, envelhecer, enferrujarNaCadeia, perdaDaCadeia,
    IDADE_MIN, IDADE_MAX, IDADE_DECLINIO, IDADE_SAIDA, DESGASTE_ANO, SEQUELA,
    planoDeTreino, sortearFila,
    ferir, prender, diasPresos, fianca, resgatar, aliviarPena, passarDia,
    aptosParaOEstadio, aplicarResultadoDaNoite, nomesDaTorcida
  };
})();
