/* =========================================================
   PATRIMÔNIO — o que a torcida tem e o que ela pode comprar
   ---------------------------------------------------------
   Duas coisas diferentes moram aqui, e é de propósito que
   estejam juntas: as duas saem do mesmo caixa.

   ESTRUTURA é imóvel: sede, bar, loja, subsede, fábrica.
   Rende e custa todo mês, e o financeiro já sabia somar isso
   — o que faltava era onde comprar.

   MATERIAL é o que a torcida leva pro estádio: bateria,
   faixa, bandeirão, bandeira, bomba. Não rende dinheiro;
   rende festa, e festa é satisfação do torcedor comum e
   prestígio na rua. Bomba é a exceção: ela vira estoque do
   dia de jogo.

   PREÇOS. Todos vêm do GDD V4 §8.1 e §8.3, com uma exceção
   anotada no lugar (subsede, que o GDD não precifica).
   Imóvel neste jogo é caro de propósito: um bar custa uns
   dois anos do que ele rende (a régua caiu de cinco anos na
   reforma do comércio, dono, 24/08/2026), então comprar é
   decisão de temporada e não de semana.
   ========================================================= */
window.TO = window.TO || {};

TO.patrimonio = (function(){
  const U = TO.util;
  const F = () => TO.financeiro;

  /* -------------------------------------------------------
     ESTRUTURA
     ------------------------------------------------------- */

  /* Ampliar a sede é a compra que destrava as outras: teto de
     membros, diretoria, treino e quantos pontos comerciais cabem —
     e não só quantos, também de que nível. GDD V4 §8.1. */
  const SEDE = [null,
    /* A PRIMEIRA SEDE É OBRA (decisão do dono, 22/09/2026): a torcida
       pequena começa no ponto de encontro (nível 0) e constrói a sede */
    {custo: 30000,  rot:_t('Sede nível {n}', {n:1})},
    {custo: 40000,  rot:_t('Sede nível {n}', {n:2})},
    {custo:100000,  rot:_t('Sede nível {n}', {n:3})},
    {custo:200000,  rot:_t('Sede nível {n}', {n:4})},
    {custo:400000,  rot:_t('Sede nível {n}', {n:5})},
    /* o COMPLEXO (dono, 02/09/2026): um milhão pra virar império */
    {custo:1000000, rot:_t('Sede nível {n}', {n:6})}
  ];

  /* Quanto de cada coisa cabe por nível de sede (GDD V4 §8.1). Duas
     dimensões, não uma: `qtd` é quantos pontos, `nivel` é até que
     nível eles podem chegar. Bar nível 3 só existe em sede nível 5. */
  const TETO = {
    bar:     [{qtd:0, nivel:0}, {qtd:1, nivel:1}, {qtd:1, nivel:1}, {qtd:1, nivel:2},
                    {qtd:2, nivel:2}, {qtd:2, nivel:3}, {qtd:3, nivel:3}],
    loja:    [{qtd:0, nivel:0}, {qtd:0, nivel:0}, {qtd:1, nivel:1}, {qtd:1, nivel:2},
                    {qtd:2, nivel:2}, {qtd:2, nivel:3}, {qtd:3, nivel:3}],
    /* subsede na cidade e fora somadas: a cena não distingue as duas
       ainda, então o teto é a soma das duas colunas do GDD */
    /* O COMPLEXO VIROU IMPÉRIO (dono, 12/10/2026): a ordem de 02/09
       ("o nível 6 não abre ponto comercial novo") caiu — a sede 6
       ganha mais um bar, mais uma loja e mais 4 subsedes */
    subsede: [{qtd:0, nivel:0}, {qtd:0, nivel:1}, {qtd:1, nivel:1}, {qtd:2, nivel:1},
                    {qtd:5, nivel:1}, {qtd:8, nivel:1}, {qtd:12, nivel:1}]
  };

  /* GDD V4 §8.3. O preço de cada nível é o preço de ter o ponto
     naquele nível, então ampliar custa o cheio do nível novo. */
  /* =======================================================
     OS ANEXOS DA SEDE (pacote do dono, 02/09/2026)
     Obras únicas, cada uma com a sua porta por nível de sede:
     - ENFERMARIA (nv4): ferido volta em 3–9 dias, não 5–15.
     - GALPÃO (nv3): bomba 15% mais barata e o saque no nosso bar
       leva 30% menos (o material fica trancado).
     - COFRE BLINDADO (nv5): metade do prejuízo de saque não existe —
       o dinheiro grande não dorme no balcão.
     ======================================================= */
  const ANEXOS = {
    enfermaria: {rot:_t('Enfermaria da sede'), custo:150000, mes:1200, sede:4,
      nota:_t('ferido volta em 3 a 9 dias em vez de 5 a 15')},
    galpao:     {rot:_t('Galpão de material'), custo:150000, mes:600,  sede:3,
      nota:_t('bomba 15% mais barata e o saque no nosso bar leva 30% menos')},
    cofre:      {rot:_t('Cofre blindado'),     custo:300000, mes:0,    sede:5,
      nota:_t('metade do prejuízo de qualquer saque fica guardada')},
  };

  /* a perda de saque passa por aqui: galpão corta 30%, cofre corta
     metade do que sobrar */
  function protegerPerda(E, v){
    const px = (E && E.patrimonio) || {};
    if(px.galpao) v *= 0.7;
    if(px.cofre)  v *= 0.5;
    return Math.round(v);
  }

  const PONTO = {
    bar: {
      rot:_t('Bar'), plural:'bares',
      abrir:_t('Abrir bar'),
      rotAmpliar: n => _t('Ampliar bar para nível {n}', {n}),
      emBairro: bairro => _t('Bar em {bairro}', {bairro}),
      compra: 40000,
      /* ampliar baixou na reforma do comércio (dono, 24/08/2026):
         era 80/150 mil — a ampliação nunca se pagava */
      /* escala progressiva (ordem do dono, 02/09/2026): cada nível
         custa o dobro do anterior */
      ampliar:[null, 60000, 120000, null]
    },
    loja: {
      rot:_t('Loja'), plural:'lojas',
      abrir:_t('Abrir loja'),
      rotAmpliar: n => _t('Ampliar loja para nível {n}', {n}),
      emBairro: bairro => _t('Loja em {bairro}', {bairro}),
      compra: 50000,
      /* idem: era 100/150 mil */
      ampliar:[null, 70000, 140000, null]
    },
    subsede: {
      rot:_t('Subsede'), plural:'subsedes',
      abrir:_t('Abrir subsede'),
      rotAmpliar: n => _t('Ampliar subsede para nível {n}', {n}),
      emBairro: bairro => _t('Subsede em {bairro}', {bairro}),
      /* ÚNICO PREÇO INFERIDO: o GDD V4 §8.3 descreve o que a subsede
         faz mas não diz quanto custa. Ela rende 600/mês contra 90 de
         manutenção e dobra o recrutamento da zona — na escala que os
         pontos tinham antes da reforma de 24/08/2026 (bar 40k pra
         680/mês), 30k era o equivalente, e o preço ficou. */
      /* 90 mil (reajuste do dono, 02/09/2026): o preço da filial —
         subsede é subsede, na cidade ou fora */
      compra: 90000,
      ampliar:[null, null]
    }
  };

  /* =======================================================
     A FILIAL — subsede em OUTRA CIDADE (aprovado pelo dono,
     25/08/2026). R$ 90 mil pra abrir, R$ 70 mil por nível, e
     cada nível comporta 20/40/80 membros do núcleo local.
     Só abre com prestígio 60 (na régua de 100) e a sede-mãe
     dita quantas: nível 3 permite 1, nível 4 permite 3 e a
     sede 5 permite 8. Abre onde o clube tem torcedor.
     ======================================================= */
  const FILIAL = {
    compra: 90000,
    ampliar: [null, 70000, 140000, null],  // progressiva (dono, 02/09)
    teto:    [0, 20, 40, 80],
    /* a coluna da sede 6 faltava (conserto de 03/09/2026): sem ela
       o Complexo lia `undefined` e voltava a permitir ZERO filiais,
       fechando a porta pra quem mais tinha condição de abrir. Fica
       em 8, o teto da nv5 — a ordem do dono foi que o nível 6 não
       abre ponto comercial novo. */
    /* a sede 6 banca mais 4 (dono, 12/10/2026) */
    porSede: [0, 0, 0, 1, 3, 8, 12],
    prestigioMin: 12            // 60 na régua de 0 a 100
  };
  const filiaisDe = E => F().patrimonio(E).filiais || [];
  const temFilialEm = (E, cidade) =>
    !!cidade && filiaisDe(E).some(f=>f.cidade === cidade);
  /* cidades onde o NOSSO clube tem torcedor, sem filial ainda e fora
     da nossa praça — as candidatas, da maior base pra menor */
  function cidadesCandidatas(E){
    const clube = E.torcida.clubeId, nossas = new Set(
      filiaisDe(E).map(f=>f.cidade).concat([E.torcida.mapa]));
    const fora = [];
    for(const c of (TO.dados.cidades||[])){
      if(nossas.has(c.id)) continue;
      const t = (c.times||[]).find(x=>x.clubeId === clube);
      const n = t ? TO.mundo.torcedoresDoClubeNa(c.id, clube) : 0;
      if(n > 0) fora.push({cidade:c.id, nome:c.nome, torcedores:n});
    }
    return fora.sort((a,b)=>b.torcedores - a.torcedores);
  }

  /* A fábrica não corta material: ela é fábrica de produto de loja.
     Triplica o faturamento das lojas e derruba o insumo em 60%
     (GDD V4 §8.3), e só existe em sede nível 5. */
  /* A FÁBRICA REPENSADA (ordem do dono, 02/09/2026): nada de
     triplicar faturamento — ela corta 50% do CUSTO da loja
     (manutenção e insumo). Produto próprio sai mais barato. */
  const FABRICA = {custo:400000, sede:5, corteCusto:0.5, rot:_t('Fábrica')};

  /* A ÁREA DE TREINO (ordem do dono, 02/09/2026): obra em três
     níveis, cada um esticando as vagas de treino da sede */
  /* o QUARTO nível (dono, 12/10/2026) é do Complexo: R$ 1 milhão,
     +100%, e só em sede nível 6 */
  const AREA_TREINO = {
    custo: [null, 100000, 200000, 500000, 1000000],
    bonus: [0, 25, 50, 75, 100],
    sede:  [0, 0, 0, 0, 6]
  };

  const nivelSede = E => E.torcida.sedeNivel;
  /* qual sede é preciso ter pra caber o enésimo ônibus/professor */
  function proximaSedeQueCabe(n){
    const T = F().TETO_SEDE;
    for(let i = 1; i < T.length; i++) if(T[i] >= n) return _t('cabe na sede nível {n}', {n:i});
    return _t('não cabe em sede nenhuma');
  }
  const cont = (E, tipo) => (F().patrimonio(E)[PONTO[tipo].plural] || []).length;

  /* =======================================================
     A TABELA DA ESTRUTURA
     Um mês de cada ponto, com receita, despesa e o que sobra.
     Mensal e não semanal porque é assim que se compara com o
     preço de compra — o fechamento semanal continua sendo um
     quarto disto, como sempre foi.
     ======================================================= */
  function linhas(E){
    const p = F().patrimonio(E);
    /* a moral entra na conta da tabela igual entra no fechamento
       (régua do dono, 24/08/2026) — sem isso a tela mentiria */
    const fator = F().fatorComercial(E) * F().multMoral(E);
    const mult = b => TO.mundo.multiplicador(
      TO.mundo.bairro(E.torcida.mapa, b));
    /* os números do GDD moram no financeiro; puxar de lá é o que
       impede a tabela de mentir quando o balanço mudar */
    const REC = F().RECEITA, MAN = F().MANUT, INSUMO = F().INSUMO;
    const fora = [];
    /* o corte (hoje 15%) do bairro de rival (dono, 30/09/2026), igual ao
       do fechamento: a tabela não pode prometer o que o caixa não paga */
    const D = TO.dominio, eu = E.torcida.id, minha = E.torcida.mapa;
    /* (e a torcida do bairro, 01/10/2026: o ponto rende pelo tanto de
       torcida do clube ali; a festa da sede não) */
    const corte = (cid, b) => D ? D.fator(E, eu, cid, b) * (D.fatorTorcida ? D.fatorTorcida(E, eu, cid, b) : 1) : 1;
    const notaCorte = (cid, b) => D ? [D.notaDoCorte(E, eu, cid, b), D.notaDaTorcida ? D.notaDaTorcida(E, eu, cid, b) : ''].filter(Boolean).join(' · ') : '';
    const notaSede = (cid, b) => D ? D.notaDoCorte(E, eu, cid, b) : '';
    const junta = (a, b) => [a, b].filter(Boolean).join(' · ') || undefined;

    const bSede = ((D && D.sedeDe(eu, minha)) || TO.mundo.bairroDaSede(E.torcida) || {}).nome || '';
    fora.push({tipo:'sede', rot:_t('Sede (nível {n})', {n:nivelSede(E)}),
               bairro:bSede,
               nota: notaSede(minha, bSede) ? _t('{nota}: a festa rende 15% menos', {nota:notaSede(minha, bSede)}) : undefined,
               receita:0, despesa:F().MANUT_SEDE[nivelSede(E)]});
    for(const chave of Object.keys(ANEXOS))
      if(p[chave]) fora.push({tipo:'anexo', rot:ANEXOS[chave].rot,
        bairro:'', nota:ANEXOS[chave].nota,
        receita:0, despesa:ANEXOS[chave].mes});
    const nArea = (E.patrimonio && E.patrimonio.areaTreino) || 0;
    if(nArea) fora.push({tipo:'anexo',
      rot:_t('Área de treino (nível {n})', {n:nArea}), bairro:'',
      nota:_t('+{p}% de membros treinando por dia', {p:AREA_TREINO.bonus[nArea]}),
      receita:0, despesa:0});

    const hojeAbs = (E.data && E.data.absoluto) || 0;
    for(const b of p.bares){
      /* bar quebrado no ataque rende metade por 45 dias (dono, 10/09/2026) */
      const dd = F().diasDeDano ? F().diasDeDano(b, hojeAbs) : 0;
      fora.push({tipo:'bar',
        rot:_t('Bar (nível {n})', {n:b.nivel}) + (b.gratis ? ' · ' + _t('da sede') : ''), bairro:b.bairro,
        nota: junta(dd ? _tn(dd, 'quebrado no ataque: metade da receita por mais {n} dia',
                           'quebrado no ataque: metade da receita por mais {n} dias') : '', notaCorte(minha, b.bairro)),
        receita: REC.bar[b.nivel]*mult(b.bairro)*fator*(F().multDano ? F().multDano(b, hojeAbs) : 1)*corte(minha, b.bairro),
        despesa: MAN.bar[b.nivel]});
    }
    const fab = p.fabrica ? FABRICA : null;
    for(const l of p.lojas) fora.push({tipo:'loja',
      rot:_t('Loja (nível {n})', {n:l.nivel}) +
          (l.semInsumo ? ' · ' + _t('sem insumo') : fab ? ' · ' + _t('fábrica') : ''),
      bairro:l.bairro, nota: notaCorte(minha, l.bairro) || undefined,
      receita: l.semInsumo ? 0 : REC.loja[l.nivel]*mult(l.bairro)*fator*(TO.relacaoClube ? TO.relacaoClube.multLoja(E) : 1)*corte(minha, l.bairro),
      despesa: (MAN.loja[l.nivel] + REC.loja[l.nivel]*INSUMO)
               * (fab ? 1-fab.corteCusto : 1)});
    for(const f of (p.filiais||[])) fora.push({tipo:'filial',
      rot:_t('Subsede de {cidade} (nível {n})', {cidade:F().nomeCidade(f.cidade), n:f.nivel}),
      bairro:F().nomeCidade(f.cidade),
      nucleo: (E.membros||[]).filter(m=>m.filial === f.cidade).length,
      teto: FILIAL.teto[f.nivel],
      nota: D ? (notaCorte(f.cidade, D.bairroDaFilial(eu, f.cidade)) || undefined) : undefined,
      receita: REC.subsede * F().multFilial(E, f) * fator * (D ? corte(f.cidade, D.bairroDaFilial(eu, f.cidade)) : 1),
      despesa: MAN.subsede[f.nivel] || MAN.subsede[1]});
    for(const s of p.subsedes) fora.push({tipo:'subsede', rot:_t('Subsede'), bairro:s.bairro,
      nota: notaCorte(minha, s.bairro) || undefined,
      receita: REC.subsede*mult(s.bairro)*fator*corte(minha, s.bairro),
      despesa: MAN.subsede[s.nivel || 1]});

    const frota = F().onibusDe(E);
    if(frota) fora.push({tipo:'onibus',
      rot: frota === 1 ? _t('Ônibus da torcida') : _t('Ônibus da torcida ({n})', {n:frota}),
      bairro:'',
      nota:_t('combustível e manutenção · a caravana sai {p}% mais barata',
              {p:Math.round(F().descontoCaravana(E)*100)}),
      receita:0, despesa:F().ONIBUS_MES * frota});

    const profs = F().professoresDe(E);
    if(profs) fora.push({tipo:'mma',
      rot: profs === 1 ? _t('Professor de MMA') : _t('Professores de MMA ({n})', {n:profs}),
      bairro:'',
      nota:_t('força e defesa evoluem +{p}% no treino', {p:Math.round((F().ganhoDoTreino(E)-1)*100)}),
      receita:0, despesa:F().MMA_MES * profs});

    /* o escritório aparece na Estrutura como a comissão técnica
       (correção do dono, 31/08/2026: contratou, tem que registrar) */
    const advs = F().advogadosDe(E);
    if(advs) fora.push({tipo:'advogado',
      rot: advs === 1 ? _t('Advogado') : _t('Advogados ({n})', {n:advs}),
      bairro:'',
      nota: advs === 1
        ? _t('corta {n} dias de cadeia de todo membro preso', {n:F().ADVOGADO_DIAS})
        : _t('cortam {n} dias de cadeia de todo membro preso', {n:advs * F().ADVOGADO_DIAS}),
      receita:0, despesa:F().ADVOGADO_MES * advs});

    /* A LINHA DE MATERIAL POR MEMBRO SAIU do financeiro, e sai daqui
       junto: a tabela de patrimônio mostrava a mesma despesa que as
       contas cobravam, e deixar a sombra dela aqui faria a tela cobrar
       um custo que o caixa não paga mais. */

    for(const f of fora){
      f.receita = Math.round(f.receita);
      f.despesa = Math.round(f.despesa);
      f.saldo   = f.receita - f.despesa;
    }
    return fora;
  }

  /* ONDE ABRIR O PONTO NOVO (o domínio dos bairros, 30/09/2026): o
     jogador escolhe o bairro. A lista começa pelo de sempre (o bairro
     sorteado fora da zona da sede, GDD §7.2), depois os nossos, os sem
     dona e os das outras; cada linha diz de quem é o bairro, e o de
     dona rival avisa o corte de 30% na receita. A estrutura nova soma
     presença ali (TO.dominio.estrutura). */
  function bairrosParaAbrir(E, tipo){
    const D = TO.dominio, cid = E.torcida.mapa, eu = E.torcida.id;
    const padrao = TO.mundo.bairro(cid, F().bairroDeFora(E, tipo+'-'+(cont(E,tipo)+1)));
    const bs = D ? D.bairros(E, cid)
                 : TO.mundo.bairrosDe(cid).map(b=>({id:b.id, nome:b.nome, zona:b.zona, dono:null}));
    const ordem = b => (padrao && b.id === padrao.id) ? 0 : b.dono === eu ? 1 : !b.dono ? 2
                     : (D && D.fator(E, eu, cid, b.id) < 1) ? 4 : 3;
    /* A TORCIDA DO BAIRRO (01/10/2026): cada linha diz quanto da gente
       do bairro é do nosso clube e quanto o ponto rende por isso; dentro
       de cada grupo, o que rende mais vem primeiro */
    const fT = b => D && D.fatorTorcida ? D.fatorTorcida(E, eu, cid, b.id) : 1;
    const varias = D && D.cidadesDa ? D.cidadesDa(cid).length > 1 : false;
    return bs.slice().sort((a, b)=> ordem(a) - ordem(b) || fT(b) - fT(a) || a.nome.localeCompare(b.nome))
      .map(b=>{
        const dona = !b.dono ? _t('sem dona')
          : b.dono === eu ? _t('nosso ({v} de 7)', {v:b.v})
          : _t('da {sigla} ({v} de 7)', {sigla:D.siglaDe(b.dono), v:b.v});
        const corte = D && D.fator(E, eu, cid, b.id) < 1 ? ' · ' + _t('rende 15% menos') : '';
        const onde = varias && b.cidade ? _t('{bairro} ({cidade})', {bairro:b.nome, cidade:b.cidade}) : b.nome;
        const torcida = D && D.parteDaTorcida
          ? ' · ' + _t('{clube} {p}% · rende ×{f}', {clube:E.torcida.clube || '', p:Math.round(D.parteDaTorcida(eu, cid, b.id) * 100),
                                                     f:D.duas ? D.duas(fT(b)) : fT(b).toFixed(2)})
          : '';
        /* (a praça sem zona — três cidades ou mais —: o bairro e a cidade dele, sem zona) */
        const rot = b.semZona ? _t('{bairro} · {dona}', {bairro:onde, dona}) : _t('{bairro} (zona {zona}) · {dona}', {bairro:onde, zona:_t(b.zona), dona});
        return {id:b.id, rot:rot + torcida + corte};
      });
  }

  /* =======================================================
     O QUE DÁ PRA COMPRAR
     Cada opção diz o preço e, quando não dá, diz por quê —
     botão cinza sem explicação é o que faz o jogador achar
     que o jogo travou.
     ======================================================= */
  function opcoes(E){
    const p = F().patrimonio(E);
    const n = nivelSede(E);
    const lista = [];
    const trava = (custo, extra)=> extra ? extra
      : E.dinheiro < custo ? _t('falta caixa') : null;

    /* a faixa (dono, 09/09/2026): R$ 5.000, quantas quiser */
    lista.push({id:'faixa', rot:_t('Faixa nova'),
      nota:_t('{n} na sede · é a que a torcida expõe quando é atacada', {n:faixasDe(E).nossas.length}),
      custo:FAIXA.custo, trava:trava(FAIXA.custo)});
    /* a bandeira (dono, 09/09/2026): R$ 2.000 */
    lista.push({id:'bandeira', rot:_t('Bandeira nova'),
      nota:_t('{n} na sede · quadrada, com o escudo; sai no lugar da faixa no bar e na concentração, e junto dela no estádio',
              {n:bandeirasDe(E).nossas.length}),
      custo:BANDEIRA.custo, trava:trava(BANDEIRA.custo)});

    if(SEDE[n+1]) lista.push({
      id:'sede', rot: n === 0 ? _t('Construir a sede') : _t('Ampliar a sede para o nível {n}', {n:n+1}),
      nota: n === 0 ? _t('o ponto de encontro vira sede: {n} membros, treino, festa e os três turnos', {n:TO.membros.SEDE[1].membros})
                    : _t('mais membros, mais diretoria, mais pontos comerciais'),
      custo:SEDE[n+1].custo, trava:trava(SEDE[n+1].custo)});

    for(const tipo of ['bar','loja','subsede']){
      const cfg = PONTO[tipo], tem = cont(E,tipo), teto = TETO[tipo][n];
      lista.push({id:'comprar:'+tipo, rot:cfg.abrir,
        nota: n === 0 ? _t('sem sede não há ponto comercial')
                      : _t('{tem} de {max} pela sede nível {n}', {tem, max:teto.qtd, n}),
        custo:cfg.compra,
        /* ONDE ABRIR (o domínio dos bairros, 30/09/2026). Com o domínio
           desligado (18/11/2026) não se escolhe: o ponto vai pro bairro de
           sempre (`bairroDeFora`, sorteado fora da zona da sede) */
        escolhas: n > 0 && TO.dominio && TO.dominio.ligado && TO.dominio.ligado() ? bairrosParaAbrir(E, tipo) : null,
        trava:trava(cfg.compra, tem>=teto.qtd ? _t('a sede não comporta mais') : null)});

      /* ampliar o ponto mais fraco de cada tipo: é o que o jogador
         faria de qualquer jeito, e evita uma lista de dez botões */
      const pontos = p[cfg.plural] || [];
      const alvo = pontos.filter(x=>cfg.ampliar[x.nivel])
                         .sort((a,b)=>a.nivel-b.nivel)[0];
      if(alvo) lista.push({
        id:'ampliar:'+tipo, rot:cfg.rotAmpliar(alvo.nivel+1),
        nota:alvo.bairro ? _t('em {bairro}', {bairro:alvo.bairro}) : '',
        custo:cfg.ampliar[alvo.nivel],
        trava:trava(cfg.ampliar[alvo.nivel],
          alvo.nivel+1 > teto.nivel ? _t('sede nível {n} não comporta {ponto} nível {nivel}',
            {n, ponto:cfg.rot.toLowerCase(), nivel:alvo.nivel+1}) : null)});
    }

    /* A FROTA (régua do dono, 20/08/2026): até TRÊS ônibus, cada um
       por R$ 100 mil e R$ 1.500/mês de combustível e manutenção, com
       1% ao mês por ônibus de uma manutenção séria de R$ 15 mil. Um
       tira 30% do custo da caravana, dois tiram 60%, três deixam a
       estrada de graça. Avião continua pago: ônibus não voa. */
    const temOnibus = F().onibusDe(E);
    if(temOnibus < F().onibusMax(E)){
      const proximo = temOnibus + 1;
      const desc = Math.round(F().DESCONTO_ONIBUS[proximo]*100);
      lista.push({
        id:'onibus',
        rot: temOnibus ? _t('Comprar mais um ônibus ({n}º)', {n:proximo})
                       : _t('Comprar o ônibus da torcida'),
        nota:(proximo === 4
               ? _t('a estrada já é de graça com três: o quarto dá lugar sentado pra todo mundo e +{p}% da torcida topa a caravana',
                    {p:Math.round(F().VONTADE_ONIBUS4*100)})
               : proximo === 3
               ? _tn(proximo, 'com {n} ônibus a caravana de estrada sai {p}% mais barata — frota cheia, estrada de graça e o rateio vira receita',
                              'com {n} ônibus a caravana de estrada sai {p}% mais barata — frota cheia, estrada de graça e o rateio vira receita', {p:desc})
               : _tn(proximo, 'com {n} ônibus a caravana de estrada sai {p}% mais barata',
                              'com {n} ônibus a caravana de estrada sai {p}% mais barata', {p:desc}))+
             ' · ' + _t('{valor}/mês por ônibus · rota de avião continua paga', {valor:U.dinheiro(F().ONIBUS_MES)}),
        custo:F().ONIBUS_CUSTO, trava:trava(F().ONIBUS_CUSTO)});
    } else if(F().onibusMax(E) < F().ONIBUS_MAX){
      /* dinheiro não é o que falta: falta garagem */
      const cabem = F().onibusMax(E);
      lista.push({id:'onibus', rot:_t('Comprar mais um ônibus'),
        nota:_tn(cabem, 'a sede nível {nivel} guarda {n} ônibus',
                                   'a sede nível {nivel} guarda {n} ônibus', {nivel:nivelSede(E)})+
             ' · ' + proximaSedeQueCabe(F().onibusMax(E)+1),
        custo:F().ONIBUS_CUSTO, trava:_t('a garagem da sede está cheia')});
    }

    /* A COMISSÃO TÉCNICA (dono, 18/08/2026; escada em 20/08/2026):
       até três professores, R$ 2.000 por mês cada, cobrados no
       fechamento — e o treino rende +30%, +60% e +100%. */
    const temProf = F().professoresDe(E);
    if(temProf >= F().mmaMax(E) && F().mmaMax(E) < F().MMA_MAX){
      const cabem = F().mmaMax(E);
      lista.push({id:'mma', rot:_t('Contratar mais um professor de MMA'),
        nota:_tn(cabem, 'a sede nível {nivel} comporta {n} professor',
                                'a sede nível {nivel} comporta {n} professores', {nivel:nivelSede(E)})+
             ' · ' + proximaSedeQueCabe(F().mmaMax(E)+1),
        custo:F().MMA_MES, trava:_t('a sala de treino da sede está cheia')});
    } else if(temProf < F().mmaMax(E)){
      const proximo = Math.round((F().GANHO_MMA[temProf+1]-1)*100);
      lista.push({
        id:'mma',
        rot: temProf ? _t('Contratar mais um professor de MMA ({n}º)', {n:temProf+1})
                     : _t('Contratar professor de MMA'),
        nota:(temProf
               ? _t('força e defesa evoluem +{p}% no treino (hoje +{hoje}%)',
                    {p:proximo, hoje:Math.round((F().ganhoDoTreino(E)-1)*100)})
               : _t('força e defesa evoluem +{p}% no treino', {p:proximo}))+
             ' · ' + _t('{valor} fixos por mês por professor, cobrados no fechamento',
                        {valor:U.dinheiro(F().MMA_MES)}),
        custo:F().MMA_MES, trava:trava(F().MMA_MES)});
    }
    if(temProf) lista.push({
      id:'mma-fora',
      rot: temProf === 1 ? _t('Dispensar o professor de MMA')
                         : _t('Dispensar um professor de MMA'),
      nota: temProf === 1
        ? _t('o treino volta ao ritmo normal e a mensalidade de {valor} para de cobrar no próximo fechamento',
             {valor:U.dinheiro(F().MMA_MES)})
        : _t('o treino cai pra +{p}% e a folha desce pra {valor} por mês',
             {p:Math.round((F().GANHO_MMA[temProf-1]-1)*100), valor:U.dinheiro(F().MMA_MES*(temProf-1))}),
      custo:0, trava:null});

    /* O ESCRITÓRIO DE ADVOCACIA (pedido do dono, 31/08/2026): cada
       advogado custa R$ 5.000 por mês e corta 10 dias da cadeia de
       todo membro preso. Escada própria da sede: nv2 um, nv3 dois,
       nv4 quatro, nv5 oito. */
    const temAdv = F().advogadosDe(E);
    const maxAdv = F().advogadosMax(E);
    if(temAdv >= maxAdv && n < 6){
      lista.push({id:'advogado',
        rot: maxAdv ? _t('Contratar mais um advogado') : _t('Contratar advogado'),
        nota:_tn(maxAdv, 'a sede nível {nivel} comporta {n} advogado — a nível {prox} comporta {m}',
                         'a sede nível {nivel} comporta {n} advogados — a nível {prox} comporta {m}',
                 {nivel:n, prox:n+1, m:F().ADVOGADOS_SEDE[n+1]}),
        custo:F().ADVOGADO_MES,
        trava: maxAdv ? _t('o escritório da sede está cheio')
                      : _t('a sede nível 1 não comporta advogado')});
    } else if(temAdv < maxAdv){
      lista.push({id:'advogado',
        rot: temAdv ? _t('Contratar mais um advogado ({n}º)', {n:temAdv+1})
                    : _t('Contratar advogado'),
        nota:_t('cada advogado corta {dias} dias de cadeia de todo membro preso — na contratação e em toda prisão nova',
                {dias:F().ADVOGADO_DIAS})+
             ' · ' + _t('{valor} fixos por mês por advogado, cobrados no fechamento',
                        {valor:U.dinheiro(F().ADVOGADO_MES)}),
        custo:F().ADVOGADO_MES, trava:trava(F().ADVOGADO_MES)});
    }
    if(temAdv) lista.push({
      id:'advogado-fora',
      rot: temAdv === 1 ? _t('Demitir o advogado') : _t('Demitir um advogado'),
      nota: temAdv === 1
        ? _t('os {valor} param de cobrar no próximo fechamento — quem está preso cumpre a pena que já tem',
             {valor:U.dinheiro(F().ADVOGADO_MES)})
        : _t('a folha desce pra {valor} por mês — as penas já cortadas ficam cortadas',
             {valor:U.dinheiro(F().ADVOGADO_MES*(temAdv-1))}),
      custo:0, trava:null});

    /* bomba também se compra pelo Financeiro (pedido do dono,
       18/08/2026): caixa com 5, direto pro estoque que as cenas usam */
    lista.push({
      id:'bombas', rot:_t('Comprar bombas (caixa com 5)'),
      nota:_t('estoque atual: {n} · {valor} cada', {n:bombas(E), valor:U.dinheiro(precoBomba(E))}),
      custo:5*precoBomba(E), trava:trava(5*precoBomba(E))});

    /* AS FILIAIS: um botão só com o dropdown do destino (pedido do
       dono, 26/08/2026), candidatas da maior base pra menor, e a
       ampliação da filial mais fraca. A população sai SEM o "mil":
       o número da planilha é o número de verdade. */
    {
      const fs = p.filiais || [];
      const limite = FILIAL.porSede[n] || 0;
      const travaF =
        n < 3 ? _t('precisa de sede nível {n}', {n:3}) :
        (E.indicadores.prestigio < FILIAL.prestigioMin)
          ? _t('precisa de {n} de prestígio', {n:FILIAL.prestigioMin*5}) :
        fs.length >= limite
          ? _tn(limite, 'a sede nível {nivel} banca {n} filial', 'a sede nível {nivel} banca {n} filiais', {nivel:n})
          : null;
      const cands = cidadesCandidatas(E);
      const clube = (TO.mundo.time(E.torcida.clubeId)||{}).nome || _t('clube');
      if(cands.length) lista.push({
        id:'filial', rot:_t('Abrir subsede em outra cidade'),
        nota:_t('núcleo local de até {n} membros no nível 1 · recruta, defende e ataca na cidade dela',
                {n:FILIAL.teto[1]}),
        custo:FILIAL.compra, trava:trava(FILIAL.compra, travaF),
        escolhas: cands.map(c=>({id:c.cidade,
          rot:_t('{cidade} — {n} torcedores do {clube}', {cidade:c.nome, n:U.numero(c.torcedores), clube})}))});
      /* QUAL SUBSEDE AMPLIAR É ESCOLHA (pedido do dono, 17/09/2026):
         era sempre a mais fraca; agora é um botão com o dropdown das
         que ainda sobem, da mais fraca pra mais forte, cada uma com o
         preço do nível seguinte na própria linha. O preço da vitrine
         acompanha a escolha. */
      const sobem = fs.filter(f=>FILIAL.ampliar[f.nivel])
                      .sort((a,b)=>a.nivel-b.nivel);
      if(sobem.length) lista.push({id:'ampliar-filial',
        rot:_t('Ampliar uma subsede de outra cidade'),
        nota:_t('nível 2 cabe {a} membros, nível 3 cabe {b}', {a:FILIAL.teto[2], b:FILIAL.teto[3]}),
        custo:FILIAL.ampliar[sobem[0].nivel],
        trava:trava(FILIAL.ampliar[sobem[0].nivel]),
        escolhas: sobem.map(f=>({id:f.cidade, custo:FILIAL.ampliar[f.nivel],
          rot:_t('{cidade} — nível {de} → {para} · {valor}', {cidade:F().nomeCidade(f.cidade),
              de:f.nivel, para:f.nivel+1, valor:U.dinheiro(FILIAL.ampliar[f.nivel])})}))});
    }

    /* A FAIXA DA SUBSEDE TOMADA (dono, 11/10/2026: "se ela for tomada aí
       surge a necessidade de comprar outra faixa"): a subsede sem faixa
       aparece aqui, uma por vez no dropdown, pelo preço da faixa */
    {
      const semFaixa = ((F().patrimonio(E).filiais) || []).filter(f => !temFaixaDaSubsede(E, f));
      if(semFaixa.length) lista.push({id:'faixa-filial', rot:_t('Faixa nova pra uma subsede'),
        nota:_t('a faixa da subsede foi tomada · a nova sai com o nome da torcida e a cidade'),
        custo:FAIXA.custo, trava:trava(FAIXA.custo),
        escolhas: semFaixa.map(f => ({id:f.cidade,
          rot:textoDaFaixaDaSubsede(E.torcida, F().nomeCidade(f.cidade))}))});
    }

    /* O PRESENTE PRO ALIADO (pedido do dono, 17/09/2026): dois
       dropdowns — qual aliado e qual melhoria (sede, loja, bar ou
       subsede em outra cidade). O preço e a trava dependem dos dois,
       então vão na tabela `precos[aliado][tipo]` e a vitrine lê na hora. */
    {
      const R = TO.relacoes, X = TO.eixos;
      const aliados = (X && X.aliadosNossos) ? X.aliadosNossos(E) : [];
      const precos = {};
      for(const a of aliados){
        precos[a.id] = {};
        for(const tipo of R.PRESENTES) precos[a.id][tipo] = R.presenteDe(E, a.id, tipo);
      }
      const primeiro = aliados[0] && precos[aliados[0].id].sede;
      lista.push({id:'presente', rot:_t('Dar uma melhoria de presente a um aliado'),
        nota:_t('a gente paga, o patrimônio é dele · a relação com ele sobe +50'),
        custo:(primeiro && primeiro.custo) || PONTO.loja.compra,
        trava: aliados.length ? null : _t('nenhum aliado (relação de 20 ou mais)'),
        escolhas: aliados.map(a=>({id:a.id,
          rot:_t('{nome} — relação {n}', {nome:a.nome, n:Math.round(R.nivel(E, a.id))})})),
        escolhas2: R.PRESENTES.map(t=>({id:t, rot:_t(R.ROTULO_PRESENTE[t])})),
        precos});
    }

    if(!p.fabrica) lista.push({
      id:'fabrica', rot:FABRICA.rot,
      nota:_t('corta {p}% do custo das lojas — manutenção e insumo', {p:Math.round(FABRICA.corteCusto*100)}),
      custo:FABRICA.custo,
      trava:trava(FABRICA.custo,
        n < FABRICA.sede ? _t('precisa de sede nível {n}', {n:FABRICA.sede}) : null)});

    /* a área de treino: um degrau por vez, até o nível 3 — e o 4 na sede 6 */
    const nAT = (E.patrimonio && E.patrimonio.areaTreino) || 0;
    if(AREA_TREINO.custo[nAT+1]) lista.push({
      id:'area-treino',
      rot: nAT ? _t('Ampliar a área de treino — nível {n}', {n:nAT+1})
               : _t('Ampliar a área de treino'),
      nota: AREA_TREINO.bonus[nAT]
        ? _t('+{p}% de membros treinando por dia (hoje: +{hoje}%)',
             {p:AREA_TREINO.bonus[nAT+1], hoje:AREA_TREINO.bonus[nAT]})
        : _t('+{p}% de membros treinando por dia (hoje: a régua da sede)',
             {p:AREA_TREINO.bonus[nAT+1]}),
      custo:AREA_TREINO.custo[nAT+1],
      trava:trava(AREA_TREINO.custo[nAT+1],
        n < AREA_TREINO.sede[nAT+1] ? _t('precisa de sede nível {n}', {n:AREA_TREINO.sede[nAT+1]}) : null)});

    /* os anexos da sede, um botão cada, enquanto não existirem */
    for(const chave of Object.keys(ANEXOS)){
      const a = ANEXOS[chave];
      if(p[chave]) continue;
      lista.push({id:'anexo:'+chave, rot:a.rot,
        nota:a.nota + ' · ' + (a.mes ? _t('{valor}/mês', {valor:U.dinheiro(a.mes)})
                                     : _t('sem mensalidade')),
        custo:a.custo,
        trava:trava(a.custo,
          n < a.sede ? _t('precisa de sede nível {n}', {n:a.sede}) : null)});
    }

    /* A NATUREZA de cada item (a Loja do dono, 09/09/2026): a tela
       agrupa por ela — material de cena, sede, pontos comerciais,
       subsedes de fora, pessoal e frota */
    for(const o of lista) o.natureza = naturezaDe(o.id);
    return lista;
  }
  function naturezaDe(id){
    if(/^(faixa|bandeira|bombas)$/.test(id)) return 'material';
    if(/^(sede|anexo:|area-treino|fabrica)/.test(id)) return 'sede';
    if(/^(comprar|ampliar):(bar|loja|subsede)$/.test(id)) return 'pontos';
    if(/^(filial|ampliar-filial|faixa-filial)/.test(id)) return 'filiais';
    if(id === 'presente') return 'aliados';
    if(/^(mma|advogado)/.test(id)) return 'pessoal';
    if(id === 'onibus') return 'frota';
    return 'outros';
  }

  /* =======================================================
     AS FAIXAS (pedido do dono, 09/09/2026)
     Toda torcida nasce com uma faixa. Quem é ATACADO na praça, no
     estádio ou no bar expõe a dela na cena; dois membros correm pra
     recolher (3 s), um fica com ela na mão, e se esse cai a faixa é
     tomada: −10 de prestígio pra quem perdeu, +5 pra quem tomou (na
     régua de 0 a 100). Faixa nova custa R$ 5.000 aqui na loja. O
     Patrimônio mostra as nossas e as que tomamos — estas de cabeça
     pra baixo. A imagem de cada faixa é desenhada com as cores e o
     nome da torcida; `TO.dados.faixas[id]` (data-URI) substitui.
     ======================================================= */
  /* (10/10/2026: o dono quer o pano como o bem mais precioso — o dobro
     de prestígio e moral junto; tudo na régua de 0 a 100) */
  const FAIXA = {custo:5000, ganho:10, perda:20, moralGanho:5, moralPerda:15};
  /* A BANDEIRA (pedido do dono, 09/09/2026): quadrada, nas
     cores da torcida. O desenho é de 28/12/2026 (bandeiras.js). R$ 2.000. Um membro só recolhe. Tomada como a faixa, mas
     vale menos: −5 pra quem perde, +2 pra quem toma. */
  const BANDEIRA = {custo:2000, ganho:5, perda:10, moralGanho:3, moralPerda:10};
  function faixasDe(E){
    const p = F().patrimonio(E);
    if(!p.faixas) p.faixas = {nossas:[{n:1, desde:(E.data||{}).ano||2026}], tomadas:[]};
    if(!p.faixas.bandeiras) p.faixas.bandeiras = {nossas:[{n:1, desde:(E.data||{}).ano||2026}], tomadas:[]};
    return p.faixas;
  }
  const bandeirasDe = E => faixasDe(E).bandeiras;
  /* A CARA DA FAIXA (régua do dono, 09/09/2026): fundo na cor
     PRIMÁRIA da torcida, texto na SECUNDÁRIA, o escudo da torcida à
     esquerda do nome e o escudo do clube à direita. Os escudos são
     imagens e chegam depois: a faixa nasce só com cor e nome e é
     redesenhada no MESMO canvas quando eles carregam — quem guardou o
     canvas (a cena) vê a versão nova sozinho; quem precisa de URL
     (o Patrimônio) recebe um aviso pra trocar o `src`. */
  const FAIXA_W = 400, FAIXA_H = 100, BAND_W = 400;
  const telasFaixa = new Map();        // chave → canvas (com .versao)
  const escudoSrc = (tipo, id) => {
    const m = (TO.dados && TO.dados.escudos || {})[tipo === 'c' ? 'clubes' : 'torcidas'];
    if(!m || !id || !m[id]) return null;
    const caminho = `img/escudos/${tipo === 'c' ? 'clube' : 'torcida'}-${id}.png`;
    return TO.imagem(caminho);
  };
  /* O PANO NO VARAL (referência do dono, 09/09/2026): a faixa não é
     reta — está presa em TRÊS pontos (esquerda, meio, direita), como
     num varal com três pregadores que não aparecem, e o tecido cai
     entre eles. A tela final é mais alta que a arte (margem
     transparente em cima e embaixo) e a arte lisa entra nela em fatias:
     cada fatia desce conforme a distância ao pregador mais perto, a
     barra de baixo cai um pouco mais que o topo, e o declive pinta a
     dobra — sombra leve descendo do pregador, brilho subindo pro outro. */
  const FAIXA_HP = 124;
  /* (a tela da faixa de verdade é da largura dela: a arte lisa e as
     margens do pano vêm do tamanho da tela, não das constantes) */
  function ondularPano(lisa, c, semente){
    const x = c.getContext('2d'), LW = lisa.width, LH = lisa.height, k = LH / FAIXA_H;
    x.clearRect(0, 0, c.width, c.height);
    let sd = 0; for(const ch of String(semente || '')) sd = (sd*31 + ch.charCodeAt(0)) >>> 0;
    /* quanto cai entre os pregadores: 6 a 9 px no topo, e a barra de
       baixo cai mais 3 a 5 px — varia um pouco por faixa (em 100 px de
       arte; a mais alta cai na mesma proporção) */
    const queda = (6 + (sd % 4))*k, extra = (3 + ((sd >> 2) % 3))*k;
    const N = 100, fw = LW/N, margem = (c.height - LH)/2;
    /* 0 nos pregadores (t = 0, 0,5 e 1), 1 no meio de cada vão — em
       cosseno, que chega redondo no pregador: o seno partido em dois
       vãos fazia um bico no meio com costura de sombra */
    const cai = t => (1 - Math.cos(4*Math.PI*t))/2;
    for(let i=0;i<N;i++){
      const t = (i+0.5)/N, s = cai(t);
      const dy = queda*s, hh = LH + extra*s;
      const y0 = margem + dy;
      x.drawImage(lisa, i*fw, 0, fw, LH, i*fw - 0.5, y0, fw + 1, hh);
      const decl = (cai(t + 0.01) - cai(t - 0.01))/0.02;
      const a = Math.max(-0.14, Math.min(0.14, decl*0.035));
      x.fillStyle = a > 0 ? `rgba(0,0,0,${a})` : `rgba(255,255,255,${-a*0.55})`;
      x.fillRect(i*fw - 0.5, y0, fw + 1, hh);
    }
  }
  /* AS VARIAÇÕES DE TEXTO (pedido do dono, 09/09/2026): pra não ser
     sempre o nome, a faixa k de cada torcida sai com um dos dizeres —
     o nome, "DESDE {fundação}" ou "SEMPRE COM O {mascote do clube}" —
     rodando por um hash do id, pra torcidas diferentes não repetirem
     o mesmo dizer na mesma faixa. */
  function dizerDaFaixa(o, k){
    /* A FAIXA DA SUBSEDE (dono, 11/10/2026: "toda subsede criada surge com
       uma faixa própria — CEARAMOR NATAL, CEARAMOR RECIFE, MANCHA VERDE
       BELÉM"): a variante 'sub:<cidade>' é o nome da torcida e a cidade */
    if(typeof k === 'string' && k.indexOf('sub:') === 0) return {grande:textoDaFaixaDaSubsede(o, k.slice(4)), pequeno:''};
    const t = (TO.mundo && TO.mundo.time && o.clubeId) ? TO.mundo.time(o.clubeId) : null;
    const nome = String(o.nome || '').toUpperCase();
    const opcoes = [{grande:nome, pequeno:''}];
    if(o.fundacao) opcoes.push({grande:_t('DESDE {ano}', {ano:o.fundacao}), pequeno:nome});
    if(t && t.mascote){
      const m = String(t.mascote).toUpperCase();
      const fem = /A$/.test(m) && !/HOMEM$/.test(m);
      opcoes.push({grande: fem ? _t('SEMPRE COM A {mascote}', {mascote:m})
                               : _t('SEMPRE COM O {mascote}', {mascote:m}), pequeno:nome});
    }
    let h = 0; for(const ch of String(o.id || o.nome || '')) h = (h*31 + ch.charCodeAt(0)) >>> 0;
    return opcoes[(h + (k||0)) % opcoes.length];
  }
  /* a arte lisa de uma tela: a auxiliar, do tamanho da arte (a da faixa
     de verdade é a largura dela e 128 de altura; a gerada, 400 × 100) */
  function lisaDe(c){
    if(!c._lisa){
      const l = document.createElement('canvas');
      l.width = c.largArte || FAIXA_W; l.height = c.altArte || FAIXA_H;
      c._lisa = l;
    }
    return c._lisa;
  }
  function pintarFaixa(c, o, escudos, variante){
    /* a arte lisa vai numa tela auxiliar; o pano ondulado é o que sai */
    const lisa = lisaDe(c);
    pintarFaixaLisa(lisa, o, escudos, variante);
    ondularPano(lisa, c, `${o.id || o.nome}|${variante||0}`);
  }
  function pintarFaixaLisa(c, o, escudos, variante){
    const x = c.getContext('2d'), W = c.width, H = c.height, k = H / FAIXA_H;
    const cores = (TO.mundo && TO.mundo.coresDaTorcida) ? TO.mundo.coresDaTorcida(o) : {};
    const c1 = cores.cor || '#555', c2 = cores.cor2 || (c1.toLowerCase() === '#ffffff' ? '#141414' : '#f4f4f4');
    x.clearRect(0, 0, W, H);
    x.fillStyle = c1; x.fillRect(0, 0, W, H);
    x.strokeStyle = c2; x.lineWidth = 4*k; x.strokeRect(2*k, 2*k, W-4*k, H-4*k);
    const E = 72*k, M = 12*k;
    const temT = !!(escudos && escudos.t), temC = !!(escudos && escudos.c);
    if(temT) x.drawImage(escudos.t, M, (H-E)/2, E, E);
    if(temC) x.drawImage(escudos.c, W-M-E, (H-E)/2, E, E);
    const esq = temT ? M+E+8*k : 14*k, dir = temC ? W-M-E-8*k : W-14*k;
    const larg = dir - esq;
    const dz = dizerDaFaixa(o, variante);
    const nome = dz.grande;
    const yG = dz.pequeno ? H/2 + 8*k : H/2;
    let px = (dz.pequeno ? 40 : 44)*k;
    x.textAlign = 'center'; x.textBaseline = 'middle';
    do { x.font = `700 ${px}px "Barlow Condensed", system-ui, sans-serif`; px -= 2; }
    while(x.measureText(nome).width > larg && px > 12);
    x.fillStyle = 'rgba(0,0,0,.35)'; x.fillText(nome, (esq+dir)/2 + 1.5*k, yG + 1.5*k);
    x.fillStyle = c2; x.fillText(nome, (esq+dir)/2, yG);
    if(dz.pequeno){
      let ps = 16*k;
      do { x.font = `600 ${ps}px "Barlow Condensed", system-ui, sans-serif`; ps -= 1; }
      while(x.measureText(dz.pequeno).width > larg && ps > 9);
      x.fillStyle = c2; x.globalAlpha = 0.9; x.fillText(dz.pequeno, (esq+dir)/2, 22*k); x.globalAlpha = 1;
    }
  }
  /* AS FAIXAS DE VERDADE (pedido do dono, 29/09/2026: "atualize as
     faixas das torcidas pra ser conforme essas, vai ter uns times
     faltando, esses que faltam vão ser genéricos ainda"): a arte que o
     dono mandou, uma TIRA por torcida (img/faixas/<id>.webp, a faixa k
     na linha k, 128 px de altura; ferramentas/importar_faixas.py) e o
     manifesto `TO.dados.faixasReais[id]`, a largura de cada uma. A
     faixa k da torcida é a arte k dela (dando a volta quando ela tem
     mais faixa que arte), na proporção da arte, sem esticar; a torcida
     fora do manifesto segue com a gerada (as cores e o nome). */
  const ALT_REAL = 128;
  function faixaReal(o, variante){
    if(typeof variante === 'string') return null;     // a da subsede é sempre a gerada
    const L = o && o.id && TO.dados && TO.dados.faixasReais && TO.dados.faixasReais[o.id];
    if(!Array.isArray(L) || !L.length) return null;
    const n = L.length, k = (((variante || 0) % n) + n) % n;
    const caminho = `img/faixas/${o.id}.webp`;
    return {src: TO.imagem(caminho),
            k, n, w: L[k], h: ALT_REAL, y: ALT_REAL*k, proporcao: L[k]/ALT_REAL};
  }
  /* quanto a faixa k é mais comprida que alta (a arte, sem a margem do
     pano) — null: a gerada, que cada cena põe na proporção dela */
  /* quantas artes diferentes a torcida tem (as do dono, ou os três dizeres da gerada): o alambrado inteiro usa todas */
  const quantasArtes = o => { const r = faixaReal(o, 0); return r ? r.n : 3; };
  const proporcaoDaFaixa = (o, variante) => { const r = faixaReal(o, variante); return r ? r.proporcao : null; };
  /* a tira carrega uma vez por torcida (a cena, o Patrimônio e a loja
     pedem juntos) */
  const tiras = new Map();
  function carregarTira(src, pronta, falhou){
    let t = tiras.get(src);
    if(!t){
      t = {img: new Image(), ok: false, erro: false, fila: []};
      tiras.set(src, t);
      t.img.onload = ()=>{ t.ok = true; const f = t.fila; t.fila = []; f.forEach(q=>q[0](t.img)); };
      t.img.onerror = ()=>{ t.erro = true; const f = t.fila; t.fila = []; f.forEach(q=>q[1] && q[1]()); };
      t.img.src = src;
    }
    if(t.ok) pronta(t.img); else if(t.erro){ if(falhou) falhou(); } else t.fila.push([pronta, falhou]);
  }
  /* a bandeira: o desenho é do js/diajogo/bandeiras.js (o fundo, o mascote ou o brasão, os dizeres e o pano). Cada imagem que chega
     pinta de novo, no mesmo canvas; e as letras, que são arquivo, também */
  const temBandeiras = () => !!(TO.bandeiras && TO.diaJogo && TO.diaJogo.camisas && TO.dados && TO.dados.mascotes);
  function pintarBandeira(c, o){
    const chegou = ()=>{ try{ TO.bandeiras.pintar(c, o, chegou); }catch(err){ console.warn('bandeira: ' + err.message); } c.versao++; avisar(c); };
    if(temBandeiras()) TO.bandeiras.pintar(c, o, chegou);
    else {   /* (o desenho desce depois do menu, com as roupas dos bonecos: até lá, a cor da torcida) */
      const x = c.getContext('2d'), k = (TO.mundo && TO.mundo.coresDaTorcida) ? TO.mundo.coresDaTorcida(o) : {};
      x.fillStyle = k.cor2 || '#f4f4f4'; x.fillRect(0, 0, c.width, c.height); x.fillStyle = k.cor || '#555'; x.fillRect(c.width*0.05, c.width*0.05, c.width*0.9, c.height*0.9);
    }
    if(typeof document === 'undefined') return;
    c.pendentes++; let n = 0;
    (function espera(){
      if(!temBandeiras() && n++ < 200) return void setTimeout(espera, 300);
      if(!temBandeiras()){ c.pendentes--; avisar(c); return; }
      /* as letras são arquivo: pinta outra vez quando elas chegam */
      Promise.race([TO.bandeiras.letras(o), new Promise(ok=>setTimeout(ok, 4000))]).then(()=>{ c.pendentes--; chegou(); });
    })();
  }
  function telaDaFaixa(o, tipo, variante){
    if(!o) return null;
    tipo = tipo || 'faixa';
    variante = variante || 0;
    const chave = `${tipo}|${o.id || o.nome}|${variante}`;
    if(telasFaixa.has(chave)) return telasFaixa.get(chave);
    if(typeof document === 'undefined') return null;
    const bandeira = tipo === 'bandeira';
    const real = bandeira ? null : faixaReal(o, variante);
    const c = document.createElement('canvas');
    if(real){
      /* a de verdade: a tela na proporção da arte, com a margem do pano
         na mesma razão da gerada (124 pra 100) */
      c.largArte = real.w; c.altArte = real.h;
      c.width = real.w; c.height = Math.round(real.h * FAIXA_HP / FAIXA_H);
      c.proporcao = real.proporcao;
    } else {
      c.width = bandeira ? BAND_W : FAIXA_W; c.height = bandeira ? BAND_W : FAIXA_HP;
    }
    /* `pendentes`: as imagens que ainda vão chegar (a tira, os escudos) —
       quem pediu a URL é avisado a cada uma, até a última */
    c.versao = 1; c.avisos = []; c.pendentes = 0;
    const pinta = (esc) => bandeira ? pintarBandeira(c, o) : pintarFaixa(c, o, esc, variante);
    const dado = !real && TO.dados && TO.dados[bandeira ? 'bandeiras' : 'faixas'];
    const pronta = dado && dado[o.id];
    if(pronta){
      /* arte do dono, quando chegar: entra inteira no lugar */
      const im = new Image();
      c.pendentes++;
      im.onload = ()=>{ const x = c.getContext('2d'); x.clearRect(0,0,c.width,c.height);
        x.drawImage(im, 0, 0, c.width, c.height); c.pendentes--; c.versao++; avisar(c); };
      im.onerror = ()=>{ c.pendentes--; avisar(c); };
      im.src = pronta;
    }
    /* (a gerada vai na tela enquanto a de verdade não chega — e fica,
       se a tira não carregar) */
    pinta(null);
    if(real && typeof Image !== 'undefined'){
      c.pendentes++;
      carregarTira(real.src, im => {
        /* (a tira pode vir encolhida — um pacote que a comprime —: o
           recorte vai na escala dela) */
        const l = lisaDe(c), x = l.getContext('2d'), e = (im.naturalHeight || im.height) / (ALT_REAL * real.n) || 1;
        x.clearRect(0, 0, l.width, l.height);
        x.drawImage(im, 0, real.y * e, real.w * e, real.h * e, 0, 0, l.width, l.height);
        ondularPano(l, c, `${o.id}|${variante}`);
        c.real = true; c.pendentes--; c.versao++; avisar(c);
      }, () => { c.pendentes--; avisar(c); });
    }
    const escudos = {};
    for(const [t, id] of [['t', o.id], ['c', o.clubeId]]){
      if(bandeira) continue;
      const src = escudoSrc(t, id);
      if(!src || typeof Image === 'undefined') continue;
      const im = new Image();
      c.pendentes++;
      im.onload = ()=>{ escudos[t] = im; c.pendentes--; if(!pronta && !c.real){ pinta(escudos); c.versao++; } avisar(c); };
      im.onerror = ()=>{ c.pendentes--; avisar(c); };
      im.src = src;
    }
    telasFaixa.set(chave, c);
    return c;
  }
  /* avisa quem pediu a URL (o Patrimônio, a loja) da versão nova; a fila
     só esvazia quando não falta chegar mais nada */
  function avisar(c){
    const fila = c.avisos || [];
    if(!c.pendentes) c.avisos = [];
    if(!fila.length) return;
    let url = null;
    try{ url = c.toDataURL('image/png'); }catch(_){}
    if(url) for(const f of fila){ try{ f(url); }catch(_){} }
  }
  /* a faixa como URL (Patrimônio). `aoAtualizar(url)` é chamado quando
     os escudos chegarem depois. */
  function imagemDaFaixa(o, aoAtualizar, tipo, variante){
    const c = telaDaFaixa(o, tipo, variante);
    if(!c) return null;
    if(aoAtualizar && c.pendentes > 0) c.avisos.push(aoAtualizar);
    try{ return c.toDataURL('image/png'); }catch(_){ return null; }
  }
  const imagemDaBandeira = (o, aoAtualizar) => imagemDaFaixa(o, aoAtualizar, 'bandeira');
  /* a mesma faixa como canvas, pra cena desenhar com drawImage */
  function imagemDaFaixaObj(o, tipo, variante){ return telaDaFaixa(o, tipo, variante); }
  /* o dizer da faixa da subsede: o nome da torcida (a sigla, se o nome
     é comprido demais pro pano) e a cidade, tudo em maiúscula */
  function textoDaFaixaDaSubsede(o, cidade){
    const nome = String((o && o.nome) || '').toUpperCase();
    const curto = nome.length <= 16 ? nome
      : String((TO.mundo && TO.mundo.siglaTorcida ? TO.mundo.siglaTorcida(o) : '') || nome).toUpperCase();
    return `${curto} ${String(cidade || '').toUpperCase()}`.trim();
  }
  /* a faixa da subsede existe? (nasce com ela; some quando é tomada; a
     nossa volta na loja, a da IA volta sozinha em 4 semanas) */
  function temFaixaDaSubsede(E, f){
    if(!f) return false;
    if(f.faixa !== false) return true;
    if(f.faixaDe != null && (E.data.absoluto || 0) >= f.faixaDe){ f.faixa = true; delete f.faixaDe; return true; }
    return false;
  }
  /* a filial de uma torcida (nossa ou da IA) numa cidade */
  function filialDe(E, tid, cidade){
    const lista = tid === E.torcida.id ? ((F().patrimonio(E).filiais) || [])
      : ((((TO.relacoes && TO.relacoes.mundo(E)) || {})[tid] || {}).filiais || []);
    return lista.find(x => x.cidade === cidade) || null;
  }
  /* as faixas das IAs vivem na ficha viva do mundo */
  function faixasIA(E, id){
    const t = TO.relacoes && TO.relacoes.mundo(E)[id];
    if(!t) return null;
    if(t.faixas == null) t.faixas = 1;
    if(!t.faixasTomadas) t.faixasTomadas = [];
    if(t.bandeiras == null) t.bandeiras = 1;
    if(!t.bandeirasTomadas) t.bandeirasTomadas = [];
    return t;
  }

  /* a compra que deu certo vira post na hora (dono, 01/10/2026): o feed
     compara o patrimônio com a foto de antes e celebra o que entrou */
  function comprar(E, id){
    const r = comprarSemPost(E, id);
    if(r && r.ok && TO.feed && TO.feed.nossaCasaNoFeed){
      try{ TO.feed.nossaCasaNoFeed(E); }catch(err){ console.warn('post da compra: ' + err.message); }
    }
    return r;
  }
  function comprarSemPost(E, id){
    if(id === 'faixa'){
      if(E.dinheiro < FAIXA.custo) return {ok:false, msg:_t('Não dá: falta caixa.')};
      faixasDe(E).nossas.push({n: faixasDe(E).nossas.length + 1, desde:(E.data||{}).ano||2026});
      TO.estado.lancar(E, _t('Faixa nova'), -FAIXA.custo);
      return {ok:true, msg:_t('Faixa nova na sede.')};
    }
    if(id === 'bandeira'){
      if(E.dinheiro < BANDEIRA.custo) return {ok:false, msg:_t('Não dá: falta caixa.')};
      bandeirasDe(E).nossas.push({n: bandeirasDe(E).nossas.length + 1, desde:(E.data||{}).ano||2026});
      TO.estado.lancar(E, _t('Bandeira nova'), -BANDEIRA.custo);
      return {ok:true, msg:_t('Bandeira nova na sede.')};
    }
    const p = F().patrimonio(E);
    let o = opcoes(E).find(x=>x.id===id);
    /* a filial vem do dropdown: o id chega como 'filial:cidade', mas a
       opção na vitrine é uma só, com as escolhas dentro */
    if(!o && id.indexOf('filial:') === 0){
      const f = opcoes(E).find(x=>x.id === 'filial');
      if(f && (f.escolhas||[]).some(c=>c.id === id.slice(7))) o = f;
    }
    /* a faixa nova da subsede também ('faixa-filial:cidade') */
    if(!o && id.indexOf('faixa-filial:') === 0) o = opcoes(E).find(x=>x.id === 'faixa-filial');
    /* a ampliação da subsede e o presente também chegam com a escolha
       colada no id ('ampliar-filial:cidade', 'presente:aliado:tipo') */
    if(!o && id.indexOf('ampliar-filial:') === 0) o = opcoes(E).find(x=>x.id === 'ampliar-filial');
    /* o ponto novo chega com o bairro escolhido ('comprar:bar:bairro') */
    if(!o && id.indexOf('comprar:') === 0) o = opcoes(E).find(x=>x.id === id.split(':').slice(0, 2).join(':'));
    if(!o && id.indexOf('presente:') === 0) o = opcoes(E).find(x=>x.id === 'presente');
    if(!o) return {ok:false, msg:_t('Opção que não existe.')};
    if(o.trava) return {ok:false, msg:_t('Não dá: {motivo}.', {motivo:o.trava})};

    const [acao, tipo, extra] = id.split(':');
    if(acao==='presente'){
      const R = TO.relacoes;
      if(!(o.escolhas||[]).some(a=>a.id === tipo) || !R.PRESENTES.includes(extra))
        return {ok:false, msg:_t('Escolha que não existe.')};
      const pr = R.presenteDe(E, tipo, extra);
      if(pr.trava) return {ok:false, msg:_t('Não dá: {motivo}.', {motivo:_t(pr.trava)})};
      if(E.dinheiro < pr.custo) return {ok:false, msg:_t('Não dá: falta caixa.')};
      const nome = (TO.mundo.torcida(tipo)||{}).nome || tipo;
      const r = R.presentear(E, tipo, extra);
      if(!r) return {ok:false, msg:_t('Não deu.')};
      TO.estado.lancar(E, _t('Presente pra {nome}: {item}', {nome, item:_t(r.rot)}), -r.custo);
      return {ok:true, msg:_t('{nome} ganhou {item}. Relação +{n}.', {nome, item:_t(r.rot), n:r.ganho})};
    }
    if(acao==='filial'){
      p.filiais = p.filiais || [];
      /* a subsede nasce com a faixa dela, "{TORCIDA} {CIDADE}" (11/10/2026) */
      p.filiais.push({cidade:tipo, nivel:1, faixa:true});
      /* a subsede de fora ganha presença no bairro dela lá (o domínio) */
      if(TO.dominio) TO.dominio.estrutura(E, E.torcida.id, 'filial', tipo, null);
      TO.estado.lancar(E, _t('Subsede em {cidade}', {cidade:F().nomeCidade(tipo)}), -o.custo);
      /* A FUNDAÇÃO DESCE COM GENTE DA SEDE (ordem do dono, 31/08/2026;
         ampliada em 09/09/2026): um diretor, dois linha de frente e
         CINCO componentes saem destacados pra abrir a subsede — ela já
         nasce com 8. São os aptos de ficha mais fraca de cada cargo,
         pra não desfalcar o bonde principal. */
      const aptosDe = cargo => E.membros
        /* (o presidente fica: é o boneco do jogador, e destacado ele some das cenas) */
        .filter(m=>m.cargo === cargo && !m.ferido && !m.preso && !m.filial && !m.presidente)
        .sort((a,b)=>(a.forca+a.defesa)-(b.forca+b.defesa));
      const destacados = aptosDe('diretoria').slice(0,1)
        .concat(aptosDe('frente').slice(0,2))
        .concat(aptosDe('componente').slice(0,5));
      for(const m of destacados){
        m.filial = tipo;
        /* com o tipo ao lado, como `membros.anotar` (a frase já nasce
           no idioma do jogador) */
        m.historico.push({t:'filial',
          x:_t('Destacado pra fundar a subsede de {cidade}', {cidade:F().nomeCidade(tipo)})});
      }
      E.inauguracao = {tipo:'subsede', bairro:F().nomeCidade(tipo),
                       quando:(E.data||{}).absoluto || 0, contada:false};
      return {ok:true, msg: destacados.length
        ? _t('Subsede aberta em {cidade} — {n} da sede destacados pra lá.',
             {cidade:F().nomeCidade(tipo), n:destacados.length})
        : _t('Subsede aberta em {cidade}.', {cidade:F().nomeCidade(tipo)})};
    }
    if(acao==='faixa-filial'){
      const f = (p.filiais||[]).find(x=>x.cidade === tipo);
      if(!f || temFaixaDaSubsede(E, f)) return {ok:false, msg:_t('Essa subsede já tem faixa.')};
      if(E.dinheiro < FAIXA.custo) return {ok:false, msg:_t('Não dá: falta caixa.')};
      f.faixa = true; delete f.faixaDe;
      TO.estado.lancar(E, _t('Faixa nova da subsede de {cidade}', {cidade:F().nomeCidade(tipo)}), -FAIXA.custo);
      return {ok:true, msg:_t('Faixa {texto} pendurada na subsede.', {texto:textoDaFaixaDaSubsede(E.torcida, F().nomeCidade(tipo))})};
    }
    if(acao==='ampliar-filial'){
      const f = (p.filiais||[]).find(x=>x.cidade === tipo);
      if(!f || !FILIAL.ampliar[f.nivel]) return {ok:false, msg:_t('Essa subsede não sobe mais.')};
      const custo = FILIAL.ampliar[f.nivel];
      if(E.dinheiro < custo) return {ok:false, msg:_t('Não dá: falta caixa.')};
      f.nivel++;
      TO.estado.lancar(E, _t('Ampliação da subsede de {cidade} — nível {n}',
                             {cidade:F().nomeCidade(tipo), n:f.nivel}), -custo);
      return {ok:true, msg:_t('Subsede de {cidade} no nível {n}.', {cidade:F().nomeCidade(tipo), n:f.nivel})};
    }
    if(acao==='sede'){
      E.torcida.sedeNivel++;
      TO.estado.lancar(E, _t('Ampliação da sede — nível {n}', {n:E.torcida.sedeNivel}), -o.custo);
      /* a inauguração é EFEMÉRIDE (feed 9.4), e quem sabe que ela
         aconteceu é quem comprou. O feed lê este carimbo e conta. */
      E.inauguracao = {tipo:'sede', nivel:E.torcida.sedeNivel,
                       quando:(E.data||{}).absoluto || 0, contada:false};
    } else if(acao==='fabrica'){
      p.fabrica = true;
      TO.estado.lancar(E, _t('Fábrica de material'), -o.custo);
    } else if(acao==='anexo'){
      p[tipo] = true;
      TO.estado.lancar(E, ANEXOS[tipo].rot, -o.custo);
    } else if(acao==='area-treino'){
      E.patrimonio.areaTreino = ((E.patrimonio.areaTreino||0) + 1);
      TO.estado.lancar(E, _t('Área de treino — nível {n}', {n:E.patrimonio.areaTreino}), -o.custo);
    } else if(acao==='onibus'){
      const tinha = F().onibusDe(E);
      E.onibus = {desde:(E.onibus && E.onibus.desde) || (E.data||{}).absoluto || 0,
                  n: Math.min(F().onibusMax(E), tinha + 1)};
      TO.estado.lancar(E, tinha ? _t('Ônibus da torcida ({n}º)', {n:tinha+1})
                                : _t('Ônibus da torcida'), -o.custo);
    } else if(acao==='mma'){
      /* nada sai do caixa agora: a mensalidade cobra no fim do mês */
      const tinha = F().professoresDe(E);
      E.professorMMA = {
        desde:(E.professorMMA && E.professorMMA.desde) || (E.data||{}).absoluto || 0,
        n: Math.min(F().mmaMax(E), tinha + 1)};
    } else if(acao==='mma-fora'){
      /* dispensa na hora: sem multa, sem cobrança no próximo fecho */
      const fica = F().professoresDe(E) - 1;
      E.professorMMA = fica > 0
        ? {desde:(E.professorMMA && E.professorMMA.desde) || 0, n:fica} : null;
    } else if(acao==='advogado'){
      /* nada sai do caixa agora: a mensalidade cobra no fim do mês.
         O advogado já chega trabalhando — 10 dias a menos pra cada
         membro que está preso hoje. */
      const tinha = F().advogadosDe(E);
      E.advogados = {
        desde:(E.advogados && E.advogados.desde) || (E.data||{}).absoluto || 0,
        n: Math.min(F().advogadosMax(E), tinha + 1)};
      if(TO.membros.aliviarPena)
        TO.membros.aliviarPena(E, F().ADVOGADO_DIAS);
    } else if(acao==='advogado-fora'){
      /* demite na hora: sem multa, sem cobrança no próximo fecho —
         e pena já cortada não volta */
      const fica = F().advogadosDe(E) - 1;
      E.advogados = fica > 0
        ? {desde:(E.advogados && E.advogados.desde) || 0, n:fica} : null;
    } else if(acao==='bombas'){
      estoquePiro(E).bombas += 5;
      TO.estado.lancar(E, _t('Bombas ×{n}', {n:5}), -o.custo);
    } else if(acao==='comprar'){
      const cfg = PONTO[tipo];
      /* o bairro escolhido na vitrine; sem escolha, o de sempre */
      const escolhido = extra ? TO.mundo.bairro(E.torcida.mapa, extra) : null;
      const bairro = escolhido ? escolhido.nome : F().bairroDeFora(E, tipo+'-'+(cont(E,tipo)+1));
      p[cfg.plural].push({nivel:1, bairro});
      TO.estado.lancar(E, cfg.emBairro(bairro), -o.custo);
      /* A ESTRUTURA NOVA SOMA PRESENÇA NO BAIRRO (o dono, 30/09/2026) */
      if(TO.dominio) TO.dominio.estrutura(E, E.torcida.id, tipo, E.torcida.mapa, bairro);
      /* subsede nova tem batismo (feed 9.5); bar e loja não — quem se
         reúne na subsede é a torcida, e é isso que vira data */
      if(tipo === 'subsede')
        E.inauguracao = {tipo:'subsede', bairro,
                         quando:(E.data||{}).absoluto || 0, contada:false};
      /* INAUGURAÇÃO É RECADO (pedido do dono, 19/09/2026): abrir
         porta nova na cidade pode ser só abrir, ou pode ser desfile.
         Quem pergunta é o cartão do feed. */
      if(TO.feed && TO.feed.registrarObra)
        TO.feed.registrarObra(E, {tipo:'obra', torcida:E.torcida.id,
                                  item:tipo, bairro});
    } else if(acao==='ampliar'){
      const cfg = PONTO[tipo];
      const alvo = (p[cfg.plural]||[]).filter(x=>cfg.ampliar[x.nivel])
                                      .sort((a,b)=>a.nivel-b.nivel)[0];
      if(!alvo) return {ok:false, msg:_t('Não há o que ampliar.')};
      alvo.nivel++;
      TO.estado.lancar(E, _t('Ampliação — {ponto} {bairro} (n{n})',
                             {ponto:cfg.rot, bairro:alvo.bairro, n:alvo.nivel}), -o.custo);
      /* a ampliação NOSSA também é notícia (21/09/2026): só a compra
         avisava o feed, então "ampliou o bar" era coisa que só as
         outras torcidas faziam no jornal */
      if(TO.feed && TO.feed.registrarObra)
        TO.feed.registrarObra(E, {tipo:'obra', torcida:E.torcida.id,
                                  item:'ampliar:'+tipo, bairro:alvo.bairro});
    }
    return {ok:true, msg:o.rot};
  }

  /* =======================================================
     BOMBAS
     O catálogo de materiais saiu do jogo (decisão do autor).
     O que sobrou de consumível é a bomba: ela é comprada na
     hora do planejamento do ataque e vai pro estoque que a
     cena gasta.
     ======================================================= */
  /* R$ 400 a unidade (reajuste do dono, 31/08/2026 — era 120);
     com o GALPÃO a compra sai 15% mais barata (pacote de 02/09/2026) */
  const PRECO_BOMBA = 400;
  const precoBomba = E => (E && E.patrimonio && E.patrimonio.galpao)
    ? Math.round(PRECO_BOMBA * 0.85) : PRECO_BOMBA;

  function estoquePiro(E){
    if(!E.estoque) E.estoque = {bombas:0};
    if(E.estoque.bombas == null) E.estoque.bombas = 0;
    return E.estoque;
  }
  const bombas = E => estoquePiro(E).bombas;

  function comprarBombas(E, qtd){
    qtd = Math.max(0, Math.round(qtd||0));
    if(!qtd) return {ok:true, compradas:0};
    const custo = qtd * precoBomba(E);
    if(E.dinheiro < custo) return {ok:false, msg:_t('falta caixa')};
    estoquePiro(E).bombas += qtd;
    TO.estado.lancar(E, _t('Bombas ×{n}', {n:qtd}), -custo);
    return {ok:true, compradas:qtd, custo};
  }

  return {textoDaFaixaDaSubsede, temFaixaDaSubsede, filialDe, FAIXA, BANDEIRA, faixasDe, bandeirasDe, imagemDaFaixa, imagemDaBandeira, imagemDaFaixaObj, dizerDaFaixa, faixasIA,
          faixaReal, proporcaoDaFaixa, quantasArtes,
          SEDE, TETO, PONTO, FABRICA, FILIAL,
          filiaisDe, temFilialEm, cidadesCandidatas,
          linhas, opcoes, comprar,
          PRECO_BOMBA, precoBomba, bombas, comprarBombas,
          ANEXOS, AREA_TREINO, protegerPerda};
})();
