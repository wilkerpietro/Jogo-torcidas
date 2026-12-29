/* =========================================================
   MAIN — menu, seleção de torcida e as telas de gestão
   Visual segue os mockups em img/cenas/.
   ========================================================= */
(function(){
  const U = TO.util, IC = TO.icones;
  const $ = id => document.getElementById(id);
  const E = () => TO.estado.E;
  /* o modo rápido do save aberto (10/10/2026) */
  const rapidoTela = () => !!(TO.estado.E && TO.estado.rapido());
  const el = (t,p,f)=>U.criar(t,p,f);

  /* =======================================================
     PEÇAS REUSADAS
     ======================================================= */
  function escudo(cores, sigla, classe, marca){
    /* com escudo de verdade no manifesto (['c', clubeId] ou
       ['t', torcidaId]), a imagem entra no lugar do gradiente —
       ordem do dono de 02/09/2026, inclusive na seleção */
    const src = marca && escudoDe(marca[0], marca[1]);
    if(src){
      const i = el('img',{class:'escudo escudo-img '+(classe||'')});
      i.src = src; i.alt = sigla || '';
      return i;
    }
    const [a,b] = cores || ['#9d2222','#e8e8e8'];
    const s = el('span',{class:'escudo '+(classe||''), texto:sigla||''});
    s.style.background = `linear-gradient(135deg, ${a} 0 52%, ${b} 52% 100%)`;
    s.style.textShadow = '0 1px 3px rgba(0,0,0,.85)';
    return s;
  }

  /* =======================================================
     A LISTA DE OPÇÕES COMO DROPDOWN (pedido do dono, 12/09/2026)
     Fileira de botões cresce pro lado e quebra a tela quando as
     opções passam de meia dúzia — o regional tem uma por estado. O
     mesmo conteúdo num `select`: rótulo à esquerda, escolha à direita,
     uma linha só em qualquer largura.
     `itens` é [{id, rot, nota}]; `nota` vira o número entre parênteses.
     ======================================================= */
  function escolha(rotulo, itens, atual, aoTrocar, extraClasse){
    const cx = el('div',{class:'escolha-drop'+(extraClasse?' '+extraClasse:'')});
    if(rotulo) cx.appendChild(el('span',{class:'rot', texto:rotulo}));
    const sel = el('select',{class:'campo'});
    for(const it of itens){
      const o = el('option',{texto: it.rot + (it.nota != null && it.nota !== ''
                                              ? ` (${it.nota})` : '')});
      o.value = it.id;
      if(it.id === atual) o.selected = true;
      sel.appendChild(o);
    }
    sel.onchange = ()=>aoTrocar(sel.value);
    cx.appendChild(sel);
    return cx;
  }

  function cartao(titulo, conta){
    const c = el('div',{class:'cartao'});
    if(titulo){
      c.appendChild(el('h2',{html:
        `${titulo}${conta?`<span class="conta">${conta}</span>`:''}`}));
    }
    const corpo = el('div',{class:'corpo'});
    c.appendChild(corpo);
    c.corpo = corpo;
    c.rodape = (...bts)=>{
      const r = el('div',{class:'rodape'});
      bts.forEach(b=>b && r.appendChild(b));
      c.appendChild(r); return c;
    };
    return c;
  }

  function medida(valor, max){
    const p = U.limitar(valor/max, 0, 1);
    const cls = p>0.66?'' : p>0.33?'media':'baixa';
    return `<span class="medida ${cls}"><span class="n">${Math.round(valor)}</span>
      <span class="barra"><i style="width:${p*100}%"></i></span></span>`;
  }

  function subabas(itens, atual, aoTrocar){
    const cx = el('div',{class:'subabas'});
    for(const it of itens){
      const b = el('button',{texto:it.rot});
      b.classList.toggle('on', it.id===atual);
      b.disabled = !!it.desabilitada;
      b.onclick = ()=>aoTrocar(it.id);
      cx.appendChild(b);
    }
    return cx;
  }

  function emConstrucao(titulo, texto){
    const c = cartao(titulo);
    c.corpo.innerHTML = `<div class="em-construcao"><b>${titulo}</b>${texto}</div>`;
    return c;
  }

  function aviso(txt, tipo){
    const cx = $('notificacoes');
    const n = el('div',{class:'nota '+(tipo||''),
      html:`<small>${TO.estado.dataTexto().curta}</small>${txt}`});
    cx.appendChild(n);
    /* pilha curta: aviso que cobre a tela inteira não é aviso, é estorvo */
    while(cx.children.length > 4) cx.firstChild.remove();
    setTimeout(()=>n.remove(), 4200);
  }

  /* =======================================================
     MENU PRINCIPAL
     ======================================================= */
  function montarMenu(){
    const bc = $('btContinuar');
    bc.disabled = !TO.estado.existeSave();
    /* CONTINUAR ABRE A VAGA MAIS RECENTE (dono, 23/08/2026), e não mais
       só a do autosave: com seis vagas, "continuar" tem de ser o último
       jogo que o jogador tocou, venha da vaga que vier. */
    bc.onclick = async ()=>{
      const v = TO.estado.saveMaisNovo();
      if(v && await TO.estado.carregarDe(v)) return entrarNoJogo();
      if(await TO.estado.carregar()) return entrarNoJogo();
      alert(_t('O save guardado não abriu — pode ser de outra versão do jogo.'));
    };
    $('btNovoJogo').onclick = abrirSelecao;
    $('btCarregar').onclick = abrirCofreNoMenu;
    $('arquivoSave').onchange = ev=>{
      const f = ev.target.files[0];
      if(f) TO.estado.importar(f, r=>{
        if(r.ok) entrarNoJogo(); else alert(_t('Não deu pra importar: {motivo}', {motivo:r.motivo}));
      });
    };
    /* o alarme do armazenamento aparece já na abertura: quem vai jogar
       cinco anos precisa saber ANTES se o navegador guarda ou não */
    const d = TO.estado.diagnostico();
    const lista = $('menuLista');
    if(!d.ok && lista && !$('menuAlarme')){
      const av = el('div',{class:'save-alarme', id:'menuAlarme'});
      av.innerHTML = `<b>${_t('Este navegador não guarda o save.')}</b>`+
                     `<span>${d.motivo}</span>`;
      lista.parentNode.insertBefore(av, lista.nextSibling);
    }
    /* CONFIGURAÇÕES: o idioma (pedido do dono, 24/09/2026) */
    const bCfg = $('btConfiguracoes');
    if(bCfg){ bCfg.disabled = false; bCfg.onclick = abrirConfiguracoes; }
  }

  /* =======================================================
     CONFIGURAÇÕES (pedido do dono, 24/09/2026)
     Por ora, só o idioma: português, español ou english. A escolha é
     do navegador (não do save) e recarrega a página — o texto do jogo
     nasce no idioma em que a página abriu (js/i18n.js).
     ======================================================= */
  function abrirConfiguracoes(){
    const I = TO.i18n;
    const cx = el('div',{class:'config'});
    cx.appendChild(el('div',{class:'fase-rot', texto:_t('Idioma')}));
    const grade = el('div',{class:'config-idiomas'});
    for(const l of I.LINGUAS){
      const b = el('button',{class:'bt config-idioma'+(l.id === I.idioma ? ' destaque' : '')});
      b.innerHTML = `<b>${l.nome}</b>`;
      b.onclick = ()=>{ if(l.id !== I.idioma) I.trocar(l.id); };
      grade.appendChild(b);
    }
    cx.appendChild(grade);
    cx.appendChild(el('p',{class:'nota', texto:
      _t('O idioma vale pro jogo inteiro neste navegador. As mensagens que um save já tinha continuam na língua em que foram escritas.')}));
    /* OS GRÁFICOS (30/09/2026), no jogo 3D: o painel abre por cima do
       menu, com a cidade desenhando atrás */
    let fecharCfg = null;
    if(TO.graficos && TO.graficos.existe){
      cx.appendChild(el('div',{class:'fase-rot', texto:_t('Gráficos')}));
      const bG = el('button',{class:'bt', texto:_t('Abrir as opções de gráfico')});
      bG.onclick = ()=>{ if(fecharCfg) fecharCfg(); TO.graficos.abrir(); };
      cx.appendChild(bG);
      cx.appendChild(el('p',{class:'nota', texto:
        _t('A resolução, a suavização, a luz, a gente na rua e as texturas da cidade em 3D. No computador sem placa de vídeo, é aqui que o jogo fica leve.')}));
    }
    fecharCfg = modal(_t('Configurações'), '', cx, [], 'estreita');
  }

  /* o cofre visto do menu: as vagas, o arquivo e o texto, antes de
     existir partida nenhuma */
  function abrirCofreNoMenu(){
    const cx = el('div');
    const lista = el('div',{class:'menu-vagas'});
    const pintar = ()=>{
      lista.innerHTML = '';
      const vagas = TO.estado.listarSaves().filter(v=>!v.vazia);
      if(!vagas.length){
        lista.appendChild(el('p',{class:'nota', texto:
          _t('Nenhuma vaga ocupada neste navegador. Dá pra trazer um save de arquivo ou de texto aqui embaixo.')}));
        return;
      }
      for(const v of vagas){
        const l = el('div',{class:'save-vaga'});
        const q = v.quando ? new Date(v.quando) : null;
        l.appendChild(el('div',{class:'save-rot', html:
          `<b>${v.auto?_t('Autosave'):_t('Vaga {n}', {n:v.vaga})}</b>`+
          `<small>${v.torcida} · ${v.clube||'—'}</small>`}));
        l.appendChild(el('div',{class:'save-quando', html:
          `<span>${_t('semana {s} de {a}', {s:v.semana, a:v.ano})}</span>`+
          `<small>${q ? `${String(q.getDate()).padStart(2,'0')}/`+
            `${String(q.getMonth()+1).padStart(2,'0')}` : ''}</small>`}));
        const bts = el('div',{class:'save-bts'});
        const ler = el('button',{class:'bt destaque', texto:_t('Jogar')});
        ler.onclick = async ()=>{
          if(await TO.estado.carregarDe(v.vaga)){ fechar(); entrarNoJogo(); }
          else alert(_t('Esse save não abriu — pode ser de outra versão.'));
        };
        bts.appendChild(ler);
        l.appendChild(bts);
        lista.appendChild(l);
      }
    };
    pintar();
    cx.appendChild(lista);

    const fora = el('div',{class:'save-saida'});
    fora.appendChild(el('div',{class:'save-rot', html:
      `<b>${_t('De fora do navegador')}</b><small>${_t('arquivo .json ou texto compactado')}</small>`}));
    const bts = el('div',{class:'save-bts'});
    const bArq = el('button',{class:'bt', texto:_t('De arquivo')});
    bArq.onclick = ()=>$('arquivoSave').click();
    bts.appendChild(bArq);
    const bTxt = el('button',{class:'bt', texto:_t('De texto')});
    bTxt.onclick = ()=>{
      const c2 = el('div');
      c2.appendChild(el('p',{class:'nota', texto:_t('Cole o texto do save.')}));
      const ta = el('textarea',{class:'save-texto'});
      ta.placeholder = 'TO2z:…';
      c2.appendChild(ta);
      modal(_t('Colar um save'), '', c2, [[_t('Carregar'), ()=>{
        TO.estado.deTexto(ta.value).then(r=>{
          if(!r.ok){ alert(_t('Não deu: {motivo}', {motivo:r.motivo})); return; }
          fechar(); entrarNoJogo();
        });
      }]], 'larga');
    };
    bts.appendChild(bTxt);
    fora.appendChild(bts);
    cx.appendChild(fora);

    const fechar = modal(_t('Carregar jogo'), _t('as vagas deste navegador'),
                         cx, [], 'larga');
  }

  /* =======================================================
     SELEÇÃO DE TORCIDA — UMA TELA POR PASSO (dono, 13/11/2026)

     "Onde você torce é o primeiro passo, liga e depois clube. Cada uma
     em uma tela diferente." Os passos:
       1 o país (onde você torce) · 2 a liga · 3 o clube ·
       4 qual torcida daquele clube (só quando ele tem mais de uma) ·
       5 o nome do presidente.
     Tocar num país, numa liga ou num clube já leva ao passo seguinte. A
     tela do modo de jogo saiu: o jogo só tem o modo rápido.
     ======================================================= */
  let buscaSel = '';
  let selPais = null, selLiga = null, selClube = null, escolhida = null;
  let passoSel = 1;

  function abrirSelecao(){
    $('telaMenu').classList.add('oculto');
    $('telaSelecao').classList.remove('oculto');
    selPais = selLiga = selClube = escolhida = null;
    buscaSel = ''; passoSel = 1; nomePresidenteSel = '';
    pintarSelecao();
  }

  function irParaPasso(n){ passoSel = n; buscaSel = ''; pintarSelecao(); }
  const torcidasJogaveis = () => TO.mundo.selecionaveis();
  const torcidasDoClube = id => torcidasJogaveis()
    .filter(o=>o.clubeId===id).map(TO.mundo.ficha)
    .sort((a,b)=>b.membros-a.membros);

  function paisesComTorcida(){
    const conta = {};
    for(const t of TO.mundo.todosTimes){
      const p = TO.competicoes.paisDe(t);
      conta[p] = conta[p] || {pais:p, clubes:0, torcidas:0};
      conta[p].clubes++;
    }
    for(const o of torcidasJogaveis()){
      const t = TO.mundo.time(o.clubeId);
      const p = t ? TO.competicoes.paisDe(t) : 'Brasil';
      if(conta[p]) conta[p].torcidas++;
    }
    return Object.values(conta).sort((a,b)=>
      (b.torcidas - a.torcidas) || (a.pais < b.pais ? -1 : 1));
  }

  function ligasDoPais(pais){
    const conta = {};
    for(const t of TO.mundo.todosTimes){
      if(TO.competicoes.paisDe(t) !== pais) continue;
      const d = t.divisao || '—';
      conta[d] = conta[d] || {liga:d, clubes:0, torcidas:0};
      conta[d].clubes++;
    }
    for(const o of torcidasJogaveis()){
      const t = TO.mundo.time(o.clubeId);
      if(!t || TO.competicoes.paisDe(t) !== pais) continue;
      if(conta[t.divisao]) conta[t.divisao].torcidas++;
    }
    return Object.values(conta).sort((a,b)=>(a.liga < b.liga ? -1 : 1));
  }

  function clubesDaLiga(pais, liga){
    return TO.mundo.todosTimes
      .filter(t=>TO.competicoes.paisDe(t)===pais && t.divisao===liga)
      .map(t=>({time:t, torcidas: torcidasDoClube(t.id).length}))
      .sort((a,b)=> (b.torcidas - a.torcidas) ||
                    (a.time.nome < b.time.nome ? -1 : 1));
  }

  /* a lista de um passo (país, liga ou clube), na tela inteira */
  function coluna(titulo, conta, itens, montar){
    const c = el('div',{class:'sel-coluna'});
    c.appendChild(el('div',{class:'sel-cab', html:
      `<b>${titulo}</b><span>${conta}</span>`}));
    const rolo = el('div',{class:'sel-rolo'});
    if(!itens.length) rolo.appendChild(el('div',{class:'sel-vazio',
      texto:_t('escolha ao lado')}));
    for(const it of itens) rolo.appendChild(montar(it));
    c.appendChild(rolo);
    return c;
  }

  const linhaSel = (cls, esq, nm, cid, dir, off, aoClicar)=>{
    const b = el('button',{class:'torcida-opcao'+(cls||'')+(off?' off':'')});
    b.disabled = !!off;
    if(esq) b.appendChild(esq);
    b.appendChild(el('div',{html:`<div class="nm">${nm}</div>`+
      (cid ? `<div class="cid">${cid}</div>` : '')}));
    if(dir) b.appendChild(el('span',{class:'qt-membros', html:dir}));
    b.onclick = aoClicar;
    return b;
  };
  /* o selo do país na seleção: a bandeira do banco quando há, a sigla
     escrita quando não (ordem do dono, 02/09/2026) */
  const selo = pais => {
    const d = el('div',{class:'sel-bandeira'});
    const img = bandeira(pais);
    if(img) d.innerHTML = img;
    else d.textContent = pais.slice(0,3).toUpperCase();
    return d;
  };

  /* a tela da torcida só existe quando o clube tem mais de uma; a
     numeração fica fixa em cinco (o clube de uma torcida só pula a 4) */
  const variasTorcidas = () => !!(selClube && torcidasDoClube(selClube.id).length > 1);
  const totalPassos = () => 5;
  const numeroDoPasso = n => n;

  function pintarSelecao(){
    const pPres = passoSel === 5 && escolhida;
    const pTor = passoSel === 4 && selClube && !pPres;
    const pLista = !pPres && !pTor;
    $('passo1Sel').classList.toggle('oculto', !pLista);
    $('passo2Sel').classList.toggle('oculto', !pTor);
    $('passo3Sel').classList.toggle('oculto', !pPres);
    /* do país ao clube, o toque na linha já avança: o botão sai */
    $('btAvancarSelecao').classList.add('oculto');
    $('btSelecionarTorcida').classList.toggle('oculto', !pTor);
    $('btSelecionarTorcida').disabled = !escolhida;
    $('btComecarPartida').classList.toggle('oculto', !pPres);
    $('btVoltarMenu').textContent = passoSel > 1 ? _t('Voltar') : _t('Voltar ao menu');
    $('abasSelecao').innerHTML = '';

    const sub = $('subSelecao');
    const de = (n, txt, p) => _t('passo {n} de {total} · {txt}', {n:numeroDoPasso(n), total:totalPassos(), txt:_t(txt, p||{})});
    if(pPres){ sub.textContent = de(5, '{nome} · quem é o presidente', {nome:escolhida.nome}); pintarPasso3(); return; }
    if(pTor){ sub.textContent = de(4, '{nome} · escolha a torcida', {nome:selClube.nome}); pintarPasso2(); return; }
    if(passoSel === 1) sub.textContent = de(1, 'onde você torce · {n} clubes em 10 países', {n:TO.mundo.todosTimes.length});
    else if(passoSel === 2) sub.textContent = de(2, '{pais} · a liga', {pais:_t(selPais)});
    else sub.textContent = de(3, '{liga} · o clube', {liga:selLiga});
    pintarPasso1();
  }

  /* ---------- PASSO 3: o nome do presidente (dono, 22/09/2026) ----------
     O jogador é um membro da diretoria com nome próprio: é o boneco que
     ele controla nas cenas. Vem um nome sorteado no banco do país do
     clube, pra quem não quiser inventar; o campo aceita qualquer um. */
  let nomePresidenteSel = '';
  function pintarPasso3(){
    const cx = $('fichaPresidente'); cx.innerHTML = '';
    if(!nomePresidenteSel) nomePresidenteSel = TO.membros.nomeSugerido(escolhida.clubeId);
    cx.appendChild(el('p',{class:'nota', html:
      _t('Você é o presidente da <b>{nome}</b>. É o seu boneco que desce nas cenas — quando ele estiver preso, ferido ou fora da escalação, você assume o membro mais forte que estiver de pé.',
         {nome:escolhida.nome})}));
    const linha = el('div',{class:'sel-presidente'});
    const campo = el('input',{class:'busca', type:'text', maxlength:'28',
      placeholder:_t('nome do presidente')});
    campo.value = nomePresidenteSel;
    campo.oninput = ev=>{ nomePresidenteSel = ev.target.value; };
    campo.onkeydown = ev=>{ if(ev.key === 'Enter') $('btComecarPartida').click(); };
    const sortear = el('button',{class:'bt', texto:_t('Sortear outro')});
    sortear.onclick = ()=>{ nomePresidenteSel = TO.membros.nomeSugerido(escolhida.clubeId); campo.value = nomePresidenteSel; campo.focus(); };
    linha.append(campo, sortear);
    cx.appendChild(linha);
    setTimeout(()=>{ campo.focus(); campo.select(); }, 30);
  }

  /* ---------- PASSOS 1 A 3: o país, a liga e o clube, cada um na sua tela ---------- */
  function pintarPasso1(){
    const h = document.querySelector('#passo1Sel .cartao h2');
    const titulo = passoSel === 1 ? _t('Onde você torce') : passoSel === 2 ? _t('Liga') : _t('Clube');
    if(h && h.firstChild) h.firstChild.textContent = titulo + ' ';
    const cx = $('listaTorcidas'); cx.innerHTML = '';
    const grade = el('div',{class:'sel-tres sel-uma'});
    const conta = n => { $('contaTorcidas').textContent = String(n); };

    if(passoSel === 1){
      const paises = paisesComTorcida(); conta(paises.length);
      grade.appendChild(coluna(_t('País'), `${paises.length}`, paises, p=>
        linhaSel(selPais===p.pais?' on':'', selo(p.pais),
          _t(p.pais), _t('{n} clubes', {n:p.clubes}),
          p.torcidas ? `${p.torcidas}<small>${_t('torcidas')}</small>`
                     : `<small>${_t('sem torcidas')}</small>`,
          !p.torcidas,
          ()=>{ selPais = p.pais; selLiga = null; selClube = null;
                escolhida = null; irParaPasso(2); })));
    } else if(passoSel === 2){
      const ligas = ligasDoPais(selPais); conta(ligas.length);
      grade.appendChild(coluna(_t('Liga'), `${ligas.length}`, ligas, l=>
        linhaSel(selLiga===l.liga?' on':'', null,
          l.liga.replace('Brasileirão ',''), _t('{n} clubes', {n:l.clubes}),
          l.torcidas ? `${l.torcidas}<small>${_t('torcidas')}</small>`
                     : `<small>${_t('sem torcidas')}</small>`,
          !l.torcidas,
          ()=>{ selLiga = l.liga; selClube = null; escolhida = null;
                irParaPasso(3); })));
    } else {
      const clubes = clubesDaLiga(selPais, selLiga);
      const lista = clubes.filter(c=>!buscaSel ||
        (c.time.nome + c.time.cidade).toLowerCase()
          .includes(buscaSel.toLowerCase()));
      conta(lista.length);
      const colC = coluna(_t('Clube'), `${lista.length}`, lista, c=>
        linhaSel(selClube && selClube.id===c.time.id?' on':'',
          /* `escudo` quer o ARRAY de cores; `coresDaTorcida` devolve
             {cor, cor2, cor3} e não se desestrutura */
          escudo(c.time.cores, c.time.sigla || c.time.nome.slice(0,3),
            null, ['c', c.time.id]),
          c.time.nome, `${c.time.cidade}${c.time.uf?' - '+c.time.uf:''}`,
          c.torcidas ? `${c.torcidas}<small>${c.torcidas===1?_t('torcida'):_t('torcidas')}</small>`
                     : `<small>${_t('sem torcida')}</small>`,
          !c.torcidas,
          ()=>{ selClube = c.time; escolhida = null;
                const t = torcidasDoClube(c.time.id);
                /* clube de uma torcida só não tem o que escolher: vai
                   direto pro presidente com ela na mão */
                if(t.length === 1){ escolhida = t[0]; nomePresidenteSel = ''; irParaPasso(5); }
                else irParaPasso(4); }));
      const bs = el('input',{class:'busca', type:'search',
        placeholder:_t('clube ou cidade…')});
      bs.value = buscaSel;
      bs.oninput = ev=>{ buscaSel = ev.target.value; pintarPasso1();
                         const b2 = $('listaTorcidas').querySelector('input.busca');
                         if(b2){ b2.focus(); b2.setSelectionRange(b2.value.length, b2.value.length); } };
      colC.insertBefore(bs, colC.lastChild);
      grade.appendChild(colC);
    }
    cx.appendChild(grade);
  }

  /* ---------- PASSO 2: qual torcida do clube ---------- */
  function pintarPasso2(){
    const cxF = $('fichaTorcida'); cxF.innerHTML = '';
    $('contaTorcidas').textContent = '';
    const lista = torcidasDoClube(selClube.id);
    if(lista.length > 1){
      const cx = el('div',{class:'sel-torcidas'});
      for(const f of lista){
        cx.appendChild(linhaSel(escolhida && escolhida.id===f.id?' on':'',
          escudo(f.cores, TO.mundo.sigla(f), null, ['t', f.id]), f.nome,
          _t('{cidade} - {uf} · fundada em {ano}', {cidade:f.cidade, uf:f.uf, ano:f.fundacao}),
          `${U.numero(f.membros)}<small>${_t('membros')}</small>`, false,
          ()=>{ escolhida = f; pintarSelecao(); }));
      }
      cxF.appendChild(cx);
    }
    if(!escolhida){
      cxF.appendChild(el('p',{class:'nota',
        texto:_t('Escolha uma das torcidas acima pra ver a ficha.')}));
      return;
    }
    montarFicha(cxF, escolhida);
  }

  function montarFicha(cxF, f){
    const cab = el('div',{class:'ficha-torcida'});
    cab.appendChild(escudo(f.cores, TO.mundo.sigla(f), null, ['t', f.id]));
    cab.appendChild(el('div',{html:
      `<h3>${f.nome}</h3>
       <span>${f.clube} · ${_t('{cidade} - {uf} · fundada em {ano}', {cidade:f.cidade, uf:f.uf, ano:f.fundacao})}</span>`}));
    cxF.appendChild(cab);

    /* o efetivo que a torcida realmente tem, cargo a cargo (GDD §5.1) */
    const nivelSede = TO.membros.nivelInicialDaSede(f);
    const plano = TO.membros.planoDeCargos(f.membros, f.cargos, nivelSede);
    const barras = el('div',{class:'hierarquia-fina'});
    for(const [cargo, n] of plano){
      barras.appendChild(el('div',{html:
        `<span>${_t(TO.membros.CARGOS[cargo].nome)}</span>
         <i style="width:${Math.round(n/f.membros*100)}%"></i>
         <b>${n}</b>`}));
    }
    cxF.appendChild(barras);

    /* A FICHA SÓ DIZ O QUE É VERDADE (limpeza pedida pelo dono,
       22/08/2026). Saíram quatro números e um endereço:
       · **Finanças** mostrava o saldo guardado no arquivo (R$ 200),
         e o jogo começa com `max(4000, saldo×4)` — o número na tela
         não era o dinheiro com que se joga.
       · **Influência** e **Territórios** eram fórmulas do próprio
         efetivo (territórios = membros ÷ 16) que não entram em conta
         nenhuma do jogo: dois algarismos dizendo de novo o que a linha
         "Membros" já dizia.
       · **Mapa da cidade** contava quarteirões de um mapa que foi
         descontinuado.
       · **Bairro da sede** é trivia na hora de escolher: o nome do
         bairro só ganha sentido depois, dentro do jogo.
       A **rivalidade máxima** ficou, mudada: agora é o rival de
       efetivo mais próximo do nosso (ver `rivalPareado`), com o
       tamanho dele ao lado — é o que responde "com quem eu vou brigar
       de igual pra igual". */
    cxF.appendChild(el('div',{class:'grade-atributos', html:
      `<div><span>${_t('Membros')}</span><b>${U.numero(f.membros)}</b></div>
       <div><span>${_t('Sede')}</span><b>${nivelSede > 0 ? _t('nível {n}', {n:nivelSede}) : _t('nenhuma')}</b></div>
       <div><span>${_t('Prestígio')}</span><b>${f.prestigio}/100</b></div>
       <div><span>${_t('Divisão')}</span><b>${f.divisao||'—'}</b></div>
       <div><span>${_t('Estádio')}</span><b>${f.estadio||'—'}</b></div>
       <div><span>${_t('Aliados / Rivais')}</span><b>${f.qtdAliados} / ${f.qtdRivais}</b></div>
       <div class="largo"><span>${_t('Rivalidade máxima')}</span><b>${f.rival}`+
       `${f.rivalMembros ? ` <small>${U.numero(f.rivalMembros)} ${_t('membros')}</small>`
                         : ''}</b></div>`}));
  }

  /* =======================================================
     ENTRADA NO JOGO
     ======================================================= */
  /* os sete itens que o dono do jogo apontou — e mais nenhum */
  const NAV = [
    /* o feed com ícone próprio (pedido do dono, 07/09/2026): o
       megafone era um alto-falante genérico e não dizia "início" */
    /* NO JOGO 3D NÃO TEM FEED (dono, 28/09/2026): o primeiro item fecha o
       painel e leva a câmera até a sala do presidente, onde os recados
       chegam em balão (no dia de jogo, até o nosso bonde) */
    {id:'feed',        rot:_t('Feed'), ic:'feed'},
    /* O MAPA DA CIDADE (o dono, 28/09/2026, no jogo 3D: "Preciso que o
       mapa da cidade seja uma opção no menu lateral do jogo"). Só existe
       com a cidade em 3D (`so3d`): quem abre é o jogo 3D (jogo3d.js), a
       planta da praça inteira, e o clique leva a câmera até lá */
    /* O MAPA COM OS BAIRROS E O BRASIL (o dono, 30/09/2026, no jogo 3D;
       no 2D, 01/10/2026: "implementar o mapa 2d que acabamos de construir
       na versão 3d no jogo"): no 3D é o mapa da planta (mapa3d.js), com a
       aba Brasil; no jogo de feed (`so2d`), a planta da praça assada com a
       dona de cada bairro e a aba Brasil (js/ui/mapa_brasil.js) */
    {id:'mapa',        rot:_t('Mapa'),        ic:'mapa', acao:'mapaBrasil'},
    {id:'torcida',     rot:_t('Torcida'),     ic:'torcida'},
    {id:'financeiro',  rot:_t('Financeiro'),  ic:'dinheiro'},
    {id:'calendario',  rot:_t('Calendário'),  ic:'calendario'},
    /* O PLANEJAMENTO DA SEMANA (o dono, 29/09/2026): o popup, a qualquer
       hora da semana (fechado o plano, ele abre só pra ver) */
    {id:'planejamento', rot:_t('Planejamento'), ic:'prancheta', acao:'planejamento'},
    {id:'competicoes', rot:_t('Competições'), ic:'trofeu'},
    {id:'ranking',     rot:_t('Ranking'),     ic:'medalha'},
    {id:'diplomacia',  rot:_t('Diplomacia'),  ic:'diplomacia'},
    {id:'noticias',    rot:_t('Notícias'),    ic:'jornal'},
    /* O COFRE DE SAVES tem lugar na coluna (pedido do dono, 23/08/2026):
       salvar estava atrás de um Ctrl+S que ninguém adivinha, e uma
       partida de cinco anos precisa de porta com placa. */
    {id:'jogo',        rot:_t('Jogo'),        ic:'disquete'},
    /* OS GRÁFICOS (o dono, 30/09/2026: "crie mecanismos de melhorar o FPS
       em computadores fracos, em um menu de configuração de gráfico"). Só
       com a cidade em 3D: o painel (js/ui/graficos.js) mexe no cenário */
    /* VOLTAR AO MENU PRINCIPAL (pedido do dono, 21/09/2026). Não é
       página: é saída. Fica no fim da coluna, depois do cofre, e
       `acao` é o que separa os dois — item com `acao` executa, item
       sem `acao` abre painel. */
    {id:'sair',        rot:_t('Menu principal'), ic:'saida', acao:'menu'}
  ];
  /* o que um item de `acao` faz */
  const ACAO_NAV = {menu: () => sairParaMenu(),
                    planejamento: () => abrirPlanejamento(),
                    mapaBrasil: () => { if(TO.mapaBrasil) TO.mapaBrasil.abrir(); }};
  /* o item que só existe com a cidade em 3D (`so3d`) e o que só existe sem ela (`so2d`) */
  const com3d = () => !!(TO.jogo3d && TO.jogo3d.abrirMapa);
  /* o mapa da cidade é o mapa do domínio: sai do menu enquanto o
     domínio estiver desligado (dono, 18/11/2026) */
  const temNoMenu = n => (!n.so3d || com3d()) && (!n.so2d || !com3d()) &&
    (n.id !== 'mapa' || !TO.dominio || !TO.dominio.ligado || TO.dominio.ligado());
  /* A TELA PRINCIPAL É O FEED, e agora é a única tela do jogo: o mapa da
     cidade foi descontinuado e o que ele fazia por simulação virou
     resolução. Todo o resto é painel por cima do feed. */
  let pagina = 'feed';

  /* a única chave que sobrou: abrir o relatório mensal sozinho */
  function opc(e){
    e = e || E(); if(!e) return {relatorio:false};
    e.opcoes = e.opcoes || {};
    if(e.opcoes.relatorio === undefined) e.opcoes.relatorio = false;
    /* na cena de cima, boneco no lugar do disco — em todas as cenas
       (pedido do dono, 06/09/2026: o formato da bancada "Cenas de
       Briga de Cima" entra no jogo) */
    if(e.opcoes.bonecos === undefined) e.opcoes.bonecos = true;
    /* a rua vista de perto (tres.js) existe, mas não abre sozinha:
       o jogo é o de cima; a de perto liga por opção do save */
    if(e.opcoes.briga3d === undefined) e.opcoes.briga3d = false;
    return e.opcoes;
  }

  function entrarNoJogo(partidaNova){
    if(ITN && ITN.e !== E()) descartarLinha();
    $('telaMenu').classList.add('oculto');
    $('telaSelecao').classList.add('oculto');
    $('jogo').classList.remove('oculto');
    /* lote de brigas que ficou aberto num save (a aba fechou no meio
       do dia): sai agora, senão as próximas brigas seriam engolidas */
    if(TO.feed.fecharLote) TO.feed.fecharLote(E());
    TO.feed.ganchos.aoChegarMensagem = (e, m)=>{
      atualizarBadges();
      /* com a aba Mensagens aberta a lista já mostra o recado: sem balão */
      if(painel === 'noticias' && subNoticias === 'mensagens'){ redesenhar(); return; }
      /* no jogo 3D o enviado da torcida vem entregar em pessoa (o balão,
         recados3d.js): o aviso no ícone seria o mesmo recado duas vezes */
      if(TO.semFeed) return;
      balaoNoIcone('noticias', _t('Mensagem de {nome}', {nome:m.nome}));
    };
    /* TRETA NÃO NOTIFICA (pedido do dono, 12/09/2026): a briga já foi
       contada no Fim da noite, e a página do Futebol e Porrada fica
       guardada em Notícias → Tretas pra quem quiser ler. Balão no ícone
       e número vermelho por cima disso era a mesma notícia três vezes.
       O gancho fica, só pra repintar a lista se ela estiver aberta. */
    TO.feed.ganchos.aoSairTreta = (e, m)=>{
      if(painel === 'noticias' && subNoticias === 'tretas') redesenhar();
    };
    montarLateral();
    ligarTelaEstreita();
    /* quem saiu pro menu deixou a pausa 'menu' pendurada; sem tirá-la
       aqui o relógio não voltaria a andar ao continuar a partida.
       Some e pronto — quem religa o relógio é o `retomarTempo` do fim
       desta função. */
    pausasT.delete('menu');
    pagina = 'feed';
    opc(E());
    /* partida nova vive o primeiro dia na hora: os jogos de hoje saem e
       o olheiro fala, se houver o que falar */
    if(partidaNova){
      const e = E();
      /* a decisão de abertura vem antes de tudo: o Expediente da Sede
         (o tutorial e a ideologia saíram, 13/11/2026) */
      TO.feed.abertura(e);
      const jogos = TO.competicoes.jogarDia(e, e.data.semana, e.data.dia);
      TO.feed.eventosDoDia(e, {jogos});
    }
    redesenhar();
    retomarTempo('abertura');
  }

  /* A COLUNA DE ÍCONES DO MENU.
     Os mesmos itens do `NAV`, sem rótulo escrito e com o nome no
     `title`, porque são onze e ícone mudo é adivinhação. Ela era montada
     duas vezes, uma na barra do feed e outra dentro do mapa; com o mapa
     fora, é uma só. O parâmetro fica porque a classe é o que a folha de
     estilo usa pra posicionar a coluna.
     Clicar abre a página como painel; clicar de novo fecha. */
  const irPraSalaNo3d = () => { if(TO.semFeed && TO.jogo3d && TO.jogo3d.irPraSala && !document.body.classList.contains('j3d-entre-jogos')) TO.jogo3d.irPraSala(); };
  function montarMenuIcones(classe){
    const cx = el('div',{class: classe || 'feed-menu'});
    for(const n of NAV){
      if(!temNoMenu(n)) continue;
      const b = el('button',{class:'mapa-ic', 'data-pag':n.id,
        html: IC.get(n.ic) + `<span class="menu-rot">${n.rot}</span>` + '<i class="ic-badge" hidden></i>'});
      b.title = n.rot;
      b.setAttribute('aria-label', n.rot);
      if(painel === n.id) b.classList.add('aceso');
      b.onclick = ()=>{
        if(n.acao){ (ACAO_NAV[n.acao] || (()=>{}))(); return; }
        if(n.id === 'feed'){ fecharPainel(); irPraSalaNo3d(); return; }
        if(painel === n.id){ fecharPainel(); return; }
        abrirPainel(n.id);
      };
      cx.appendChild(b);
    }
    return cx;
  }

  function montarLateral(){
    const nav = $('lateral'); nav.innerHTML='';
    for(const n of NAV){
      if(!temNoMenu(n)) continue;
      const b = el('button',{class:'nav-item','data-pag':n.id,
        html:`${IC.get(n.ic)}<span>${n.rot}</span><i class="ic-badge" hidden></i>`});
      b.onclick = ()=>{
        fecharGaveta();
        if(n.acao){ (ACAO_NAV[n.acao] || (()=>{}))(); return; }
        if(n.id === 'feed'){ fecharPainel(); irPraSalaNo3d(); return; }
        abrirPainel(n.id);
      };
      nav.appendChild(b);
    }
  }

  /* SAIR PRO MENU PRINCIPAL.
     Salva antes de qualquer coisa — uma partida de cinco anos não sai
     da tela por causa de um clique — e para o relógio, senão os dias
     correriam atrás do menu, que é o mesmo motivo de painel aberto
     parar o tempo. O save fica na vaga dele e o Continuar do menu
     abre a partida de volta. */
  function sairParaMenu(){
    const e = E();
    let guardou = false;
    try{ if(e && !TO.estado.estaBloqueado()){ TO.estado.salvar(); guardou = true; } }
    catch(x){ guardou = false; }
    modal(_t('Voltar ao menu principal'),
      e ? `${(E().torcida||{}).nome || ''} · ${_t('semana {s} de {a}', {s:e.data.semana, a:e.data.ano})}` : '',
      el('p',{class:'nota', texto: guardou
        ? _t('A partida foi salva agora. Ela continua na vaga dela, e o Continuar do menu abre de onde você parou.')
        : _t('NÃO DEU PRA SALVAR agora. Voltando ao menu, o que não foi salvo antes se perde.')}),
      [[_t('Voltar ao menu'), voltarAoMenu]]);
  }

  function voltarAoMenu(){
    pausarTempo('menu');
    fecharGaveta();
    fecharPainel();
    /* as telas cheias do jogo não podem ficar por cima do menu */
    for(const id of ['telaDiaJogo','telaRelatorio','telaRetro'])
      if($(id)) $(id).classList.add('oculto');
    $('jogo').classList.add('oculto');
    $('telaSelecao').classList.add('oculto');
    $('telaMenu').classList.remove('oculto');
    /* o Continuar nasce desligado quando não há save: com a partida
       recém-gravada ele tem de acender */
    montarMenu();
  }

  function trocarPagina(){
    U.$$('.pagina').forEach(s=>{
      s.classList.toggle('on', s.dataset.pag===pagina);
      s.classList.toggle('painel', s.dataset.pag===painel);
      if(s.dataset.pag===painel) s.classList.add('on');
    });
    U.$$('.nav-item').forEach(b=>
      b.classList.toggle('on', b.dataset.pag===(painel||pagina)));
    U.$$('.mapa-menu .mapa-ic, .feed-menu .mapa-ic').forEach(b=>
      b.classList.toggle('aceso', b.dataset.pag===painel));
    document.body.classList.toggle('com-painel', !!painel);
  }

  /* =======================================================
     PAINÉIS

     A tela principal é o feed. Tudo o mais é painel por cima dele:
     painel é visita, não destino.

     PAINEL ABERTO PARA O TEMPO. O jogador está lendo uma tela de
     gestão, não jogando, e um dia por segundo correndo atrás de uma
     tela opaca é o jogo andando escondido — então painel aberto para o
     relógio, e fechá-lo devolve o dia de onde parou.
     ======================================================= */
  const LIMIAR_ESTREITO = 900;
  const estreito = () => innerWidth <= LIMIAR_ESTREITO;
  let painel = null;

  const PINTOR = {
    feed:pintarFeed,
    torcida:pintarTorcida, financeiro:pintarFinanceiro,
    calendario:pintarCalendario,
    competicoes:pintarCompeticoes, ranking:pintarRanking,
    diplomacia:pintarDiplomacia,
    noticias:pintarNoticias,
    jogo:pintarJogo
  };
  const pintarPagina = id => (PINTOR[id] || (()=>{}))();

  /* A PÁGINA DE FORA (12/10/2026): o protótipo à parte do Desenvolvimento
     da Torcida (desenvolvimento.html, dono: "deve ocupar uma página do
     menu com padrão visual idêntico ao das outras páginas") entra no menu
     por aqui, com as mesmas peças das páginas do jogo. No index.html
     ninguém chama isto: o jogo normal não muda. */
  function registrarPagina(p){
    if(!p || !p.id || typeof p.pintar !== 'function' || NAV.some(n => n.id === p.id)) return;
    const i = NAV.findIndex(n => n.id === (p.antes || 'jogo'));
    NAV.splice(i < 0 ? NAV.length : i, 0, {id:p.id, rot:p.rot, ic:p.ic || 'estrela'});
    PINTOR[p.id] = () => { const pg = U.$(`.pagina[data-pag="${p.id}"]`); if(pg) p.pintar(pg); };
    const irma = U.$('.pagina[data-pag="jogo"]');
    if(irma && !U.$(`.pagina[data-pag="${p.id}"]`)){
      const s = document.createElement('section');
      s.className = 'pagina'; s.dataset.pag = p.id;
      irma.parentNode.insertBefore(s, irma);
    }
    if($('lateral') && $('lateral').children.length) montarLateral();
  }
  TO.ui = Object.assign(TO.ui || {}, {registrarPagina, cartao, subabas, el,
    aviso: (t, tipo) => aviso(t, tipo), redesenhar: () => redesenhar(),
    abrirPainel: id => abrirPainel(id), painelAberto: () => painel});

  function abrirPainel(id){
    if(id === 'feed'){ fecharPainel(); return; }
    pausarTempo('painel');
    painel = id;
    fecharGaveta();
    pintarTopo();
    TO.competicoes.comVeu(E(), ()=> pintarPagina(id));
    trocarPagina();
    pintarCasca();
    montarAtalhos();
  }
  function fecharPainel(){
    if(painel === null) return;
    painel = null;
    /* fechar a tela de ataque sem confirmar cancela também o Simular:
       senão a marca ficava de pé e a PRÓXIMA briga saía simulada sem
       ninguém ter pedido */
    simularProxima = false;
    trocarPagina();
    montarAtalhos();
    /* o tempo volta de onde parou: fechar o painel devolve o feed sem
       perder nem cobrar o tempo em que ele esteve aberto */
    retomarTempo('painel');
  }

  /* =======================================================
     A CASCA DAS TELAS DO MENU (10/10/2026, a mesma do jogo 3D, no molde
     do planejamento): no alto da caixa, o nome da tela em vermelho
     miúdo, a seção aberta (a aba acesa da fileira de cima) com a data,
     e os números da tela em ladrilhos. Cada tela diz os seus em KPIS.
     ======================================================= */
  const kpiDinheiro = v => (v < 0 ? '−' : '') + U.dinheiro(Math.abs(v));
  const diaMes = d => `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}`;
  /* o próximo jogo do nosso clube na agenda (o de hoje conta) */
  function proximoJogoNosso(e){
    if(!e.temporada || !TO.competicoes.agendaDoClube) return null;
    const hoje = TO.estado.dataDaSemana(e.data.ano, e.data.semana, e.data.dia);
    for(const j of TO.competicoes.agendaDoClube(e, e.torcida.clubeId)){
      if(j.jogado) continue;
      const d = TO.estado.dataDaSemana(e.data.ano, j.semana, j.dia);
      if(d >= hoje) return {j, d, adv:TO.mundo.time(j.adversario)};
    }
    return null;
  }
  const textoDoJogo = p => p ? `${diaMes(p.d)} × ${(p.adv && p.adv.sigla) || '—'}` : '—';
  const KPIS = {
    torcida(e){
      const c = TO.membros.contar(e);
      return [[_t('Membros'), U.numero(c.total)],
              [_t('Aptos'), U.numero(c.aptos)],
              [_t('Feridos · presos'), `${c.feridos} · ${c.presos}`, c.feridos + c.presos ? 'negativo' : ''],
              [_t('Moral'), String(Math.round(e.indicadores.moral*5))]];
    },
    financeiro(e){
      const r = TO.financeiro.resumoDaSemana(e) || {}, s = r.saldo || 0;
      return [[_t('Caixa'), kpiDinheiro(e.dinheiro), e.dinheiro < 0 ? 'negativo' : ''],
              [_t('Receitas'), U.dinheiro(r.receita || 0)],
              [_t('Despesas'), U.dinheiro(r.despesa || 0)],
              [_t('Saldo da semana'), (s > 0 ? '+' : '') + kpiDinheiro(s), s > 0 ? 'positivo' : s < 0 ? 'negativo' : '']];
    },
    calendario(e){
      const hoje = TO.estado.dataDaSemana(e.data.ano, e.data.semana, e.data.dia);
      const l = [[_t('Hoje'), diaMes(hoje)], [_t('Próximo jogo'), textoDoJogo(proximoJogoNosso(e))]];
      /* a reunião da diretoria é no dia 5 (só no modo detalhista) */
      if(!TO.estado.rapido(e)){
        const r = hoje.getDate() <= 5 ? new Date(hoje.getFullYear(), hoje.getMonth(), 5)
                                      : new Date(hoje.getFullYear(), hoje.getMonth() + 1, 5);
        l.push([_t('Reunião'), diaMes(r)]);
      }
      return l;
    },
    competicoes(e){
      const C = TO.competicoes, meu = e.torcida.clubeId;
      const agenda = e.temporada ? C.agendaDoClube(e, meu) : [];
      /* a liga: a competição com tabela em que o nosso clube mais joga */
      const conta = {};
      for(const j of agenda) conta[j.compId] = (conta[j.compId] || 0) + 1;
      const comps = ((e.temporada || {}).competicoes || []).filter(c => !c.copa && conta[c.id]);
      comps.sort((a, b) => conta[b.id] - conta[a.id]);
      const liga = comps[0], pos = liga && C.posicaoNaTabela ? C.posicaoNaTabela(e, liga.id, meu) : 0;
      let v = 0, em = 0, d = 0;
      for(const j of agenda) if(j.jogado){
        if(j.gp > j.gc) v++; else if(j.gp < j.gc) d++; else em++;
      }
      return [[liga ? liga.nome : _t('Liga'), pos ? _t('{n}º', {n:pos}) : '—'],
              [_t('Próximo jogo'), textoDoJogo(proximoJogoNosso(e))],
              [_t('Campanha'), _t('{v}V {e}E {d}D', {v, e:em, d})]];
    },
    ranking(e){
      const R = TO.relacoes, nos = R.rankingDoPais(e).find(r => r.nossa);
      const mundo = R.posicaoNoMundo ? R.posicaoNoMundo(e) : 0;
      return [[_t(R.paisDaTorcida(e.torcida.id)), nos ? _t('{n}º', {n:nos.pos}) : '—'],
              [_t('América do Sul'), mundo ? _t('{n}º', {n:mundo}) : '—'],
              [_t('Pontos'), nos ? U.numero(nos.pontos) : '—']];
    },
    diplomacia(e){
      const vals = Object.entries(e.relacoes || {}).filter(([id]) => TO.mundo.torcida(id)).map(([, v]) => v);
      const al = vals.filter(v => v > 0).length, ri = vals.filter(v => v < 0).length;
      return [[_t('Aliadas'), String(al), al ? 'positivo' : ''],
              [_t('Rivais'), String(ri), ri ? 'negativo' : ''],
              [_t('Neutras'), String(TO.mundo.jogaveis().length - 1 - vals.length)]];
    },
    noticias(e){
      const F = TO.feed;
      return [[_t('Não lidas'), String(F.mensagensNaoLidas ? F.mensagensNaoLidas(e) : 0)],
              [_t('Tretas'), String(F.tretas ? F.tretas(e).length : 0)],
              [_t('Brigas'), String((e.brigasIA || []).length)]];
    },
    jogo(e){
      const vagas = TO.estado.listarSaves(), cheias = vagas.filter(v => !v.vazia);
      const ult = cheias.map(v => v.quando ? new Date(v.quando) : null).filter(Boolean).sort((a, b) => b - a)[0];
      const dg = TO.estado.diagnostico();
      return [[_t('Vagas usadas'), _t('{n} de {t}', {n:cheias.length, t:vagas.length})],
              [_t('Último save'), ult ? `${diaMes(ult)} ${String(ult.getHours()).padStart(2,'0')}:${String(ult.getMinutes()).padStart(2,'0')}` : '—'],
              [_t('Navegador'), dg.ok ? _t('grava') : _t('não grava'), dg.ok ? 'positivo' : 'negativo']];
    }
  };
  /* a seção que está na tela: a aba acesa da fileira de cima, sem a
     contagem entre parênteses (a tela sem abas, o Jogo, é o cofre de saves) */
  function pintarCasca(){ return TO.competicoes.comVeu(E(), pintarCascaCrua); }
  function pintarCascaCrua(){
    const e = E();
    if(!e || !painel || !$('painelSobre')) return;
    const pg = U.$(`.pagina[data-pag="${painel}"]`);
    const rot = (NAV.find(n=>n.id===painel)||{}).rot || painel;
    const aba = pg && pg.querySelector(':scope > .titulo-pagina + :is(.subabas, .abas-grandes) button.on,'+
                                       ':scope > .titulo-barra + :is(.subabas, .abas-grandes) button.on');
    const secao = aba ? aba.textContent.replace(/\s*\(\d+\)\s*$/, '').trim()
                : painel === 'jogo' ? _t('Cofre de saves') : rot;
    const dt = TO.estado.dataTexto();
    $('painelSobre').textContent = rot;
    $('painelTitulo').textContent = secao;
    $('painelSub').textContent = `${dt.semana}, ${dt.curta}`;
    let kpis = [];
    try{ kpis = (KPIS[painel] ? KPIS[painel](e) : []).filter(Boolean); }
    catch(x){ kpis = []; }
    const cx = $('painelKpis');
    cx.innerHTML = '';
    for(const [r, v, cls] of kpis){
      const s = el('span');
      s.appendChild(el('small',{texto:r}));
      s.appendChild(el('b',{class:cls||'', texto:v}));
      cx.appendChild(s);
    }
    medirCasca();
  }
  /* o corpo da caixa começa onde o cabeçalho acaba: no celular os números
     descem pra uma segunda linha, e a altura muda com a tela e a língua */
  function medirCasca(){
    const b = $('painelBarra');
    if(!b || !painel) return;
    const h = b.offsetHeight;
    if(h) document.documentElement.style.setProperty('--pnl-topo', h + 'px');
  }

  /* A GAVETA, O ☰ E OS ATALHOS DE CANTO SAÍRAM.
     A coluna de ícones dentro do mapa é a navegação inteira, em qualquer
     largura. A gaveta era a versão de celular dela; os três botões do
     canto — GESTÃO, TORCIDA, MENU — abriam duas páginas que a coluna já
     abre e uma gaveta que não existe mais. `montarAtalhos` sobreviveu
     como função vazia porque `redesenhar` a chama, e um `if` a menos no
     caminho quente é melhor do que um nome espalhado por três arquivos.

     O `#veu` também foi junto: ele só escurecia o fundo da gaveta. O
     painel de gestão nunca usou — ele é opaco e cobre o mapa inteiro. */
  const fecharGaveta = ()=>{ document.body.classList.remove('gaveta'); };
  function montarAtalhos(){}

  function ligarTelaEstreita(){
    const fecha = $('painelFechar');
    if(fecha) fecha.onclick = fecharPainel;
    /* o clique no escuro em volta da caixa fecha, como no planejamento */
    const fundo = $('painelFundo');
    if(fundo) fundo.onclick = fecharPainel;
    addEventListener('keydown', ev=>{
      if(ev.key === 'Escape' && painel) fecharPainel();
    });
    /* a tela repintada (a aba trocada, a busca, o botão que repinta só
       ela) refaz o cabeçalho da casca: quem repinta nem sempre passa por
       `redesenhar` */
    if(window.MutationObserver){
      const obs = new MutationObserver(()=>{ if(painel) pintarCasca(); });
      U.$$('.pagina').forEach(s=>{ if(s.dataset.pag !== 'feed') obs.observe(s, {childList:true}); });
    }
    if(window.ResizeObserver && $('painelBarra'))
      new ResizeObserver(()=>medirCasca()).observe($('painelBarra'));
    /* a coluna do menu existe em qualquer largura, mas o tamanho do
       ícone muda com a altura da tela: mudar de orientação remonta o
       mapa uma vez, que é onde ela é construída */
    addEventListener('resize', ()=>{ if(!painel) redesenhar(); });
  }

  /* =======================================================
     O FEED — A TELA PRINCIPAL

     Uma lista de mensagens. A nova entra sempre no topo e empurra a
     anterior pra segunda linha. O tempo corre sozinho, um dia por
     segundo, e o jogador não clica em nada pra isso acontecer.

     A LISTA NÃO É REMONTADA A CADA DIA. `pintarFeed` monta a moldura
     uma vez; `atualizarFeed` só acrescenta o que chegou e refaz o que
     mudou de estado — respondido ou expirado. Remontar sessenta nós por
     segundo faria a rolagem saltar toda vez que o jogador voltasse pra
     ler o que passou, que é justamente o que o histórico serve pra
     permitir.
     ======================================================= */
  const TETO_LISTA = 60;          // quantas mensagens ficam no DOM
  let tetoFeed = TETO_LISTA;
  /* AS NOTÍCIAS DE TRETA SAÍRAM DO FEED (pedido do dono, 08/09/2026): o
     Fim da noite já conta a briga; a página do Futebol e Porrada mora em
     Notícias → Tretas. A história (`e.feed`) continua com elas — é só o
     rolo do feed que não as desenha. */
  /* O JORNAL MORA NA REDE (pedido do dono, 01/10/2026): "retire as
     notícias da Gazeta dos Sports e do Futebol e Porrada do feed, ficou
     redundante aparecer no feed e na rede social". A matéria que virou
     post do jornal (`jornal|<id>` em E.mensagens — a rodada, o
     almanaque, a LNT, a obra) sai do rolo; a página inteira continua em
     Notícias → Arquivo, aberta pelo "Ler a matéria" do post. Cartão
     que pede decisão nunca sai: o "Hoje tem… Iniciar partida" fica. */
  /* PELO TIPO, NÃO PELO POST (correção do dono, 04/10/2026): o filtro
     olhava se o post do jornal ainda estava na rede — e a rede guarda
     300 posts. Cheia, ela apaga os mais velhos, e a matéria cujo post
     saiu voltava pro feed (numa partida de 400 dias, em 65 deles havia
     uma Gazeta no feed). As matérias de jornal saem do feed sempre; o
     post que a rede ainda tem continua valendo pra qualquer outro tipo. */
  const MATERIA_DE_JORNAL = new Set(['rodada', 'almanaque', 'obra',
                                     /* (os da LNT, que saiu em 15/10/2026: save antigo) */
                                     'lnt-fundacao', 'lnt-fim']);
  /* notícias, balanços e avisos do mundo ficam só em Notícias (dono,
     13/11/2026): a tela do jogo é dos ataques e da diretoria */
  /* (14/11/2026, o dono: "Volte com as dicas antes do primeiro jogo, e as
     notícias do futebol e porrada e gazeta dos sports no feed": a dica, a
     Gazeta da rodada e a página do Futebol e Porrada voltam pra caixa de
     entrada; o resto segue só em Notícias) */
  /* (o Almanaque também: a véspera de cada competição — o começo da
     temporada — e a edição do campeão; o dono sentiu falta delas) */
  const SO_EM_NOTICIAS = new Set(['obra', 'dominio', 'aniversario',
                                  'eixo-saida', 'conmebol-fim', 'mundo-fim', 'lnt-fundacao', 'lnt-fim']);
  const JORNAL_NO_FEED = new Set(['rodada', 'confronto', 'almanaque']);
  function feedVisivel(e){
    const naRede = new Set();
    for(const m of (e.mensagens || [])){
      const k = m.jornal && String(m.chave || '');
      if(k && k.indexOf('jornal|') === 0) naRede.add(+k.slice(7));
    }
    return (e.feed || []).filter(m => !SO_EM_NOTICIAS.has(m.kind) &&
      (m.peso === 'decisao' || JORNAL_NO_FEED.has(m.kind) || !(MATERIA_DE_JORNAL.has(m.kind) || naRede.has(m.id))));
  }
  let noFeedLista = null, noFeedTopo = null, noFeedQuando = null, noFeedTicker = null, noFeedRede = null;
  let feedVistas = new Map();

  function pintarFeed(){
    const e = E(), pg = U.$('.pagina[data-pag="feed"]');
    if(!e || !pg) return;
    pg.innerHTML = '';
    feedVistas = new Map();

    const barra = el('div',{class:'feed-barra'});
    noFeedTopo = el('div',{class:'feed-marca'});

    /* O BLOCO DE DATA COM O ≫, no canto de cima à direita.
       O ≫ tinha sido aposentado quando o tempo passou a correr sozinho
       — não faz sentido "avançar o dia" num jogo em que o dia avança —,
       e volta com outro papel: EMPURRAR o dia que está correndo, pra
       quem não quer esperar o segundo passar. Ele respeita a única
       trava que existe: decisão sem resposta não deixa o tempo andar,
       nem sozinho nem no dedo. */
    noFeedQuando = el('div',{class:'feed-quando'});
    const txtQuando = el('div',{class:'quando-txt'});
    txtQuando.title = _t('Data do jogo — o dia corre sozinho; um painel aberto ou uma decisão pendente param o tempo');
    const bDia = el('button',{class:'mapa-ic', html:'<span class="rot">≫</span>'});
    bDia.title = _t('Empurrar o dia: passa pro dia seguinte sem esperar');
    bDia.setAttribute('aria-label', _t('Empurrar o dia'));
    bDia.onclick = ()=>{
      const at = E(); if(!at) return;
      if(TO.feed.travado(at)){
        /* NO JOGO 3D A DECISÃO VEM PRO BALÃO (conserto de 28/09/2026): sem
           o feed na tela, "responda o que está aberto" sem nada aberto à
           vista era o jogo parado sem saída — o ≫ traz o recado de volta */
        const R3 = TO.jogo3d && TO.jogo3d.recados;
        const naCena3d = TO.semFeed && !document.body.classList.contains('j3d-entre-jogos');
        if(naCena3d && R3 && R3.trazerDecisao) R3.trazerDecisao();
        aviso(naCena3d ? _t('Responda o recado do balão — o tempo está parado.')
                         : _t('Responda o que está aberto — o tempo está parado.'), 'ruim');
        atualizarFeed();
        return;
      }
      /* o jogo da cidade no ar (o jogo 3D): o ≫ volta pra sede antes de
         empurrar o dia — o dia novo não começa com o jogo de ontem na tela */
      const D3 = TO.jogo3d && TO.jogo3d.dia;
      if(D3 && D3.jogoDaCidade) D3.fechar();
      /* o ≫ que não anda tem de dizer por quê (dono, 17/09/2026): antes
         ele voltava calado quando uma cena órfã segurava o dia */
      curarRelogio();
      const antes = at.data.absoluto;
      passarUmDia(at);
      pintarTopo(); atualizarFeed();
      if(at.data.absoluto === antes){
        const por = motivosDoRelogioParado();
        aviso(por.length ? _t('O dia não andou: {motivos}.', {motivos:por.join(', ')})
                         : _t('O dia não andou.'), 'ruim');
      }
    };
    noFeedQuando.append(txtQuando, bDia);

    /* o 1×/2× que já existe controla a velocidade do dia — é o mesmo
       botão da cena, uma velocidade só pro jogo */
    const bVel = el('button',{class:'mapa-ic', html:
      `<span class="rot">${TO.diaJogo.ponte.velocidade}×</span>`});
    bVel.title = _t('Velocidade do tempo (vale pro dia e pra briga) — agora em {v}×; clique pra alternar 1×/2×',
                    {v:TO.diaJogo.ponte.velocidade});
    bVel.onclick = ()=>{ TO.diaJogo.ponte.alternarVelocidade(); redesenhar(); };
    if(TO.diaJogo.ponte.velocidade > 1) bVel.classList.add('aceso');
    barra.append(noFeedTopo, noFeedQuando, bVel);

    /* O JOGO 3D NÃO MOSTRA O FEED (o dono, 28/09/2026: "Exclua a
       exposição do feed na tela. As mensagens sempre vão ser via balões
       de alguém falando com o jogador"): a barra, a fita das manchetes
       e os ícones ficam; o rolo das mensagens não nasce, e quem entrega
       cada uma é o balão do jogo 3D (recados3d.js). Sem a lista,
       `atualizarFeed` não tem o que fazer, e a linha do dia de jogo mora
       no balão. */
    /* ENTRE OS JOGOS O FEED VOLTA (dono, 13/11/2026: "Entre um jogo e
       outro não aparece a cena do boneco na sede [...] Aparece um novo
       visual do jogo, com botões, menus e mensagens maiores na tela. O 3d
       só roda quando as cenas abrem mesmo"): o rolo nasce sempre; com uma
       cena em 3D no ar (jogo3d.js, `j3d-entre-jogos` fora do body) ele
       some e quem fala é o balão. */
    let rolo = null;
    {
      rolo = el('div',{class:'feed-rolo'});
      noFeedLista = el('div',{class:'feed-lista'});
      rolo.appendChild(noFeedLista);
      const hist = feedVisivel(e);
      if(hist.length > janelaDoFeed(e).teto){
        const b = el('button',{class:'bt feed-mais',
          texto:_t('Mostrar mais antigas ({n})', {n:hist.length - janelaDoFeed(e).teto})});
        b.onclick = ()=>{ tetoFeed += TETO_LISTA; pintarFeed(); };
        rolo.appendChild(b);
      }
    }
    /* a coluna de ícones é irmã do corpo, não filha da barra: ela é a
       navegação inteira e vai da borda de cima à de baixo, do mesmo
       jeito que ia dentro do mapa */
    const corpo = el('div',{class:'feed-corpo'});
    /* O TICKER VOLTOU (pedido do dono, 08/09/2026): a fita de manchetes
       logo abaixo do cabeçalho, com as notícias da nossa torcida e do
       nosso clube na frente. Quem a enche é `atualizarTicker`. */
    noFeedTicker = el('div',{class:'feed-ticker', html:
      `<span class="ticker-rot">${_t('Últimas')}</span>`+
      `<div class="ticker-caixa"><div class="ticker-fita"></div></div>`});
    noFeedTicker.addEventListener('click', ev=>{
      const a = ev.target.closest('.ticker-item');
      if(!a) return;
      subNoticias = a.dataset.aba || 'arquivo';
      abrirPainel('noticias');
    });
    tickerAss = null;
    /* A REDE SOCIAL AO LADO DO FEED (pedido do dono, 01/10/2026): parte
       secundária, na coluna da direita — os posts mais novos, com a
       imagem, as curtidas e o menu ⋯; a rede inteira continua em
       Notícias → Mensagens. Abaixo de 1000 px de largura a coluna sai
       (o feed é o jogo; a rede segue a um toque, em Notícias).
       NO JOGO 3D (sem o rolo do feed) a coluna da rede fica sozinha, por
       cima da cidade, na borda da esquerda, ao lado dos ícones (a direita
       é dos recortes de jornal; jogo3d.css). */
    const colunas = el('div',{class:'feed-colunas'});
    /* O PORTAL (dono, 13/11/2026, cenario3d/js/portal.js): o rolo das
       mensagens vira a caixa de entrada, a primeira de três colunas — as
       outras duas são o clube (próximo jogo, agenda, classificação) e a
       torcida (finanças, patrimônio, elenco, relações) */
    if(rolo && TO.portal) TO.portal.montar(colunas, rolo, {abrirPainel: id => (id === 'planejamento' && ACAO_NAV.planejamento ? ACAO_NAV.planejamento() : abrirPainel(id))});
    else if(rolo) colunas.append(rolo);
    /* SÓ O FEED NA TELA (dono, 13/11/2026: notícias, jornais e rede social
       só em Notícias): sem a coluna da rede e sem o ticker */
    corpo.append(barra, colunas);
    pg.append(montarMenuIcones('feed-menu'), corpo);
    atualizarFeed();
    pintarTopo();
  }

  /* =======================================================
     A COLUNA DA REDE SOCIAL (01/10/2026)
     Post novo não aparece de estalo: entra por cima abrindo espaço aos
     poucos (o envelope cresce de 0 à altura dele) e com um fade — um
     scroll leve, que empurra os de baixo. Se o jogador rolou a coluna
     pra ler um post mais velho, a leitura não pula: o post entra sem
     mexer no que está na tela e aparece o aviso "novos posts ↑", que
     sobe suave até o topo.
     ======================================================= */
  /* =======================================================
     QUEM EU SIGO (pedido do dono, 01/10/2026): "um botão ao lado do
     nome Rede social pra filtrar quem eu quero seguir — times, jornais
     ou torcidas". Deixar de seguir uma TORCIDA some com tudo o que ela
     e as zonas dela postam; um TIME, com as notícias dos jornais sobre
     ele; um JORNAL, com tudo o que ele publica. A nossa torcida e o
     nosso clube não saem. A lista abre com quem aparece na nossa rede
     (por número de posts); a busca alcança o país inteiro.
     ======================================================= */
  const semAcento = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  function abrirFiltroSocial(){
    const e = E(), F = TO.feed;
    if(!e || !F.seguir) return;
    let aba = 'torcida', busca = '';
    const corpo = el('div',{class:'filtro-social'});
    const abas = el('div');
    const campo = el('input',{class:'campo filtro-busca'});
    campo.type = 'search';
    const lista = el('div',{class:'filtro-lista'});
    const nota = el('p',{class:'filtro-nota'});
    corpo.append(abas, nota, campo, lista);
    /* quem aparece na nossa rede, e quantas vezes */
    const contaTorcidas = new Map(), contaClubes = new Map();
    for(const m of (e.mensagens || [])){
      if(m.de && !m.jornal && m.de !== e.torcida.id) contaTorcidas.set(m.de, (contaTorcidas.get(m.de) || 0) + 1);
      for(const id of (F.clubesDaNoticia ? F.clubesDaNoticia(m) : []))
        if(id !== e.torcida.clubeId) contaClubes.set(id, (contaClubes.get(id) || 0) + 1);
    }
    /* os clubes da nossa praça entram mesmo sem notícia ainda */
    for(const t of (TO.mundo.todosTimes || []))
      if(t.mapa === e.torcida.mapa && t.id !== e.torcida.clubeId && !contaClubes.has(t.id)) contaClubes.set(t.id, 0);
    const linha = (tipo, id, nome, sub, marca)=>{
      const sigo = F.seguindo(e, tipo, id);
      const li = el('div',{class:'filtro-item'+(sigo ? '' : ' fora'), html:
        `${marca}<span class="filtro-nome"><b>${escHTML(nome)}</b>${sub ? `<small>${sub}</small>` : ''}</span>`});
      const b = el('button',{class:'filtro-bt'+(sigo ? ' sigo' : ''), texto: sigo ? _t('Seguindo') : _t('Seguir')});
      b.onclick = ()=>{ F.seguir(e, tipo, id, !F.seguindo(e, tipo, id)); TO.estado.salvar(); pintar(); };
      li.appendChild(b);
      return li;
    };
    const marcaT = id => { const s = escudoDe('t', id); return s ? `<img class="filtro-escudo" src="${s}" alt="">` : avatarPost(id).replace('post-avatar', 'post-avatar filtro-escudo'); };
    const marcaC = id => { const s = escudoDe('c', id), t = TO.mundo.time(id) || {};
      return s ? `<img class="filtro-escudo" src="${s}" alt="">`
               : `<span class="filtro-escudo filtro-chip" style="background:${(t.cores||[])[0] || '#555'}"></span>`; };
    const posts = n => n ? _tn(n, '{n} post', '{n} posts', {n}) : '';
    function pintar(){
      abas.replaceChildren(subabas([{id:'torcida', rot:_t('Torcidas')}, {id:'clube', rot:_t('Times')},
                                    {id:'jornal', rot:_t('Jornais')}], aba, id=>{ aba = id; busca = ''; campo.value = ''; pintar(); }));
      nota.textContent = aba === 'torcida' ? _t('Quem você deixa de seguir some da rede, com as zonas dela.')
                       : aba === 'clube' ? _t('Deixar de seguir um time tira da rede as notícias dos jornais sobre ele.')
                       : _t('Deixar de seguir um jornal tira da rede tudo o que ele publica.');
      campo.hidden = aba === 'jornal';
      campo.placeholder = aba === 'torcida' ? _t('Buscar torcida…') : _t('Buscar time…');
      lista.replaceChildren();
      const q = semAcento(busca);
      if(aba === 'jornal'){
        for(const [id, J] of Object.entries(F.JORNAIS || {}))
          lista.appendChild(linha('jornal', id, J.nome, J.arroba,
            `<span class="post-avatar jornal-${id} filtro-escudo"><span class="sigla">${JORNAL_AV[id] || ''}</span></span>`));
      } else if(aba === 'torcida'){
        let ids = q ? TO.mundo.jogaveis().filter(o => !o.incompleta && o.id !== e.torcida.id && semAcento(o.nome).includes(q)).map(o => o.id).slice(0, 60)
                    : [...contaTorcidas.entries()].sort((a, b) => b[1] - a[1]).map(x => x[0]);
        for(const id of ids){
          const o = TO.mundo.torcida(id); if(!o) continue;
          const cid = (TO.mundo.cidade(o.mapa) || {}).nome || '';
          lista.appendChild(linha('torcida', id, o.nome, [cid, posts(contaTorcidas.get(id))].filter(Boolean).join(' · '), marcaT(id)));
        }
      } else {
        let ids = q ? (TO.mundo.todosTimes || []).filter(t => t.id !== e.torcida.clubeId && semAcento(t.nome).includes(q)).map(t => t.id).slice(0, 60)
                    : [...contaClubes.entries()].sort((a, b) => b[1] - a[1] || nomeClube(a[0]).localeCompare(nomeClube(b[0]))).map(x => x[0]);
        for(const id of ids){
          const t = TO.mundo.time(id); if(!t) continue;
          lista.appendChild(linha('clube', id, t.nome, [t.cidade, posts(contaClubes.get(id))].filter(Boolean).join(' · '), marcaC(id)));
        }
      }
      if(!lista.children.length)
        lista.appendChild(el('div',{class:'em-construcao', texto: q ? _t('Ninguém com esse nome.') : _t('Ninguém por aqui ainda.')}));
      /* quem saiu volta de uma vez */
      const P = e.feedPrefs || {}, mapa = aba === 'torcida' ? P.torcidas : aba === 'clube' ? P.clubes : P.jornais;
      const fora = Object.keys(mapa || {}).length;
      if(fora){
        const b = el('button',{class:'filtro-todos', texto:_tn(fora, 'Voltar a seguir {n} que saiu', 'Voltar a seguir os {n} que saíram', {n:fora})});
        b.onclick = ()=>{ F.seguirTodos(e, aba); TO.estado.salvar(); pintar(); };
        lista.prepend(b);
      }
    }
    campo.oninput = ()=>{ busca = campo.value; pintar(); };
    pintar();
    modal(_t('Quem eu sigo'), _t('Rede social'), corpo,
      [[_t('Pronto'), ()=>{ atualizarSocialLado(true); if(painel === 'noticias') redesenhar(); }]], 'estreita', true);
  }

  const SOCIAL_LADO_MAX = 40;
  let socialLado = null;
  function montarSocialLado(){
    const asd = el('aside',{class:'social-lado'});
    const cab = el('div',{class:'social-lado-cab', html:
      `<span class="social-lado-tit">${TO.icones.get('conversa')}${_t('Rede social')}</span>`});
    /* o FILTRO de quem eu sigo (dono, 01/10/2026), ao lado do nome */
    const bFiltro = el('button',{class:'social-lado-filtro', html:TO.icones.get('filtro')});
    bFiltro.title = _t('Filtrar quem eu sigo');
    bFiltro.setAttribute('aria-label', _t('Filtrar quem eu sigo'));
    bFiltro.onclick = ()=>abrirFiltroSocial();
    cab.querySelector('.social-lado-tit').appendChild(bFiltro);
    const bTudo = el('button',{class:'social-lado-tudo', texto:_t('Ver tudo')});
    bTudo.onclick = ()=>{ subNoticias = 'mensagens'; abrirPainel('noticias'); };
    cab.appendChild(bTudo);
    /* RECOLHER (pedido do dono, 01/10/2026): "um botão recolhível pra
       esconder, caso o jogador queira só ver o feed". Recolhida, a rede
       vira uma tira fina na borda (com o número de posts novos) e o que
       é importante pra nós aparece num aviso no canto, por 3 s. A
       escolha fica guardada no navegador. */
    const bRecolher = el('button',{class:'social-lado-recolher', html:TO.icones.get('avancar')});
    bRecolher.title = _t('Recolher a rede social');
    bRecolher.setAttribute('aria-label', _t('Recolher a rede social'));
    bRecolher.onclick = ()=>alternarRede(true);
    cab.prepend(bRecolher);
    const tira = el('button',{class:'social-aba', html:
      `${TO.icones.get('conversa')}<span class="vert">${_t('Rede social')}</span><span class="social-aba-n" hidden></span>`});
    tira.title = _t('Abrir a rede social');
    tira.onclick = ()=>alternarRede(false);
    const rolo = el('div',{class:'social-lado-rolo'});
    const lista = el('div',{class:'social-lado-lista feed-social'});
    const aviso = el('button',{class:'social-lado-novos', texto:_t('novos posts ↑')});
    aviso.hidden = true;
    aviso.onclick = ()=>{ rolo.scrollTo({top:0, behavior:'smooth'}); };
    rolo.addEventListener('scroll', ()=>{ if(rolo.scrollTop < 30) aviso.hidden = true; }, {passive:true});
    rolo.append(lista);
    asd.append(cab, aviso, rolo, tira);
    asd.classList.toggle('recolhida', redeRecolhida);
    const ctx = {menu:{aberto:null},
                 aoMudar:()=>atualizarSocialLado(true),
                 aoLer:aba=>{ subNoticias = aba; abrirPainel('noticias'); }};
    lista.addEventListener('click', ev=>{ fecharMenuPost(ctx, ev.target); });
    if(socialLado && socialLado.timer) clearTimeout(socialLado.timer);
    socialLado = {asd, rolo, lista, aviso, ctx, vistos:new Map(), fila:[], timer:null, pronto:false, tira};
    pintarTira(socialLado);
    return asd;
  }
  /* O QUE A REDE JÁ MOSTROU vive fora da coluna: o feed se repinta
     inteiro de vez em quando (troca de dia, painel que fecha), e a
     coluna nasce de novo — sem isto, o post novo ia virar "já visto" e
     o aviso do canto, que mora no <body>, ia junto com a coluna velha */
  const REDE = {conhecidos:new Set(), iniciado:false, naoVistos:0, toastFila:[], toastTimer:null, toastsEl:null, faixaFila:[], faixaTimer:null};
  const emCelular = () => matchMedia('(max-width:1000px)').matches;
  function caixaDeToasts(){
    if(!REDE.toastsEl || !REDE.toastsEl.isConnected){
      REDE.toastsEl = el('div',{class:'social-toasts'});
      document.body.appendChild(REDE.toastsEl);
    }
    return REDE.toastsEl;
  }
  /* no jogo 3D a escolha é outra (a mesma origem do Pages guarda as duas):
     a coluna toma a cidade, e na tela estreita ela já nasce recolhida */
  const CHAVE_REDE = TO.semFeed ? 'to.redeRecolhida3d' : 'to.redeRecolhida';
  let redeRecolhida = false;
  try{
    const v = localStorage.getItem(CHAVE_REDE);
    redeRecolhida = v == null ? !!(TO.semFeed && window.innerWidth < 1280) : v === '1';
  }catch(_){}
  /* A COLUNA FORA DA TELA CONTA COMO RECOLHIDA: em tela estreita ela
     nem se desenha, e o post novo vai pra faixa do pé do feed
     (`proximaFaixa`) em vez do aviso do canto */
  function redeEscondida(){
    return redeRecolhida || !!(socialLado && !socialLado.asd.offsetParent);
  }
  function alternarRede(recolher){
    const S = socialLado;
    redeRecolhida = !!recolher;
    try{ localStorage.setItem(CHAVE_REDE, redeRecolhida ? '1' : '0'); }catch(_){}
    if(!S) return;
    S.asd.classList.toggle('recolhida', redeRecolhida);
    if(redeRecolhida){
      /* o que estava na fila da coluna conta como visto: não vira aviso */
      for(const id of S.fila) REDE.conhecidos.add(id);
      S.fila = []; if(S.timer){ clearTimeout(S.timer); S.timer = null; }
      S.pronto = false;
    } else {
      REDE.naoVistos = 0; pintarTira(S);
      REDE.toastFila = []; if(REDE.toastTimer){ clearTimeout(REDE.toastTimer); REDE.toastTimer = null; }
      caixaDeToasts().replaceChildren();
      atualizarSocialLado(true);
    }
  }
  function pintarTira(S){
    const n = S.tira.querySelector('.social-aba-n');
    n.hidden = !REDE.naoVistos;
    n.textContent = REDE.naoVistos > 99 ? '99+' : String(REDE.naoVistos);
  }
  /* o aviso do canto: quem postou, o começo do texto, 3 s na tela */
  const TOAST_VIDA = 5000;
  function proximoToast(){
    /* sem avisos da rede por cima do jogo (13/11/2026): só em Notícias */
    REDE.toastFila.length = 0; REDE.toastTimer = null; return;
    const e = E();
    if(!e || !REDE.toastFila.length || !redeEscondida()){ REDE.toastTimer = null; return; }
    const idT = REDE.toastFila.shift();
    const m = (e.mensagens || []).find(x => x.id === idT);
    if(m) mostrarToast(e, m);
    REDE.toastTimer = REDE.toastFila.length ? setTimeout(proximoToast, SOCIAL_PASSO) : null;
  }
  /* O AVISO É O POST INTEIRO (dono, 01/10/2026): "prefiro que o recado
     seja toda a informação da postagem, com curtidas, comentários,
     retweets, data, o arroba da torcida". O cartão é o mesmo da rede
     (montarPost). Com o mouse em cima, o relógio dos 3 s para; ao sair,
     ele ainda fica 1,5 s. */
  const ctxToast = {menu:{aberto:null}, aoMudar:()=>{},
                    aoLer:aba=>{ subNoticias = aba; abrirPainel('noticias'); }};
  /* =======================================================
     A FAIXA DA REDE NO CELULAR (dono, 17/10/2026)
     "É melhor as mensagens ocuparem um espaço que não sobrepõe o feed":
     sem ticker, uma faixa de 20% da altura no pé do feed. Uma postagem
     por vez, entrando da esquerda e saindo pela direita, parada 3 s.
     Post de torcida: só o texto. Post de jornal: o recorte de jornal
     (o mesmo papel da Gazeta, css/gazeta.css), ajustado à faixa.
     ======================================================= */
  const FAIXA_PARADA = 3000, FAIXA_ANIM = 450;
  function cardDaFaixa(e, m){
    const F = TO.feed, jornal = m.jornal && (F.JORNAIS || {})[m.jornal];
    const card = el('div',{class:'rf-card' + (jornal ? ' rf-jornal' : '')});
    if(jornal){
      const c = m.card || {}, nomeClube = id => (TO.mundo.time(id) || {}).nome || id || '';
      let miolo = '';
      if(c.t === 'jogo') miolo = `<div class="placar-grande"><span class="time">${escHTML(nomeClube(c.c))}</span>`+
        `<span class="n">${c.gc}</span><span class="n">${c.gf}</span><span class="time">${escHTML(nomeClube(c.f))}</span></div>`;
      else if(c.t === 'briga' && c.a && c.b) miolo = `<div class="placar-grande"><span class="time">${escHTML(c.a.nome)}</span>`+
        `<span class="n">×</span><span class="time">${escHTML(c.b.nome)}</span></div>`;
      card.innerHTML = `<article class="gz"><div class="gz-cabeca"><div class="nome-jornal">${escHTML(jornal.nome)}</div></div>`+
        `<div class="gz-manchete"><div class="chapeu">${escHTML(ROT_MSG[m.tipo] || '')}</div>`+
        `<h2>${linkificarNomes(m.texto)}</h2>${miolo}</div></article>`;
    } else {
      /* O POST COM CARA DE POST (dono, 17/10/2026: "mais estilizada como
         era antes, com likes, arroba e etc"): o mesmo cartão da rede
         (montarPost) — avatar, nome, zona, @, quando, curtidas,
         comentários e compartilhamentos —, só sem a arte, sem o menu e
         sem os comentários, e com a legenda antes dos números */
      card.classList.add('rf-post');
      const art = montarPost(e, m, ctxToast);
      art.querySelectorAll('.cartaz, .post-menu, .post-comentarios, .rec-botoes, .msg-efeitos').forEach(x => x.remove());
      const pe = art.querySelector('.post-pe');
      if(pe) art.appendChild(pe);
      card.appendChild(art);
    }
    return card;
  }
  function proximaFaixa(){
    const e = E(), cx = noFeedRede;
    if(REDE.faixaTimer || !e || !cx || !cx.isConnected) return;
    const id = REDE.faixaFila.shift();
    if(id == null) return;
    const m = (e.mensagens || []).find(x => x.id === id);
    if(!m){ proximaFaixa(); return; }
    const card = cardDaFaixa(e, m);
    cx.appendChild(card); cx.classList.add('tem');
    requestAnimationFrame(()=>requestAnimationFrame(()=>card.classList.add('entra')));
    REDE.faixaTimer = setTimeout(()=>{
      card.classList.remove('entra'); card.classList.add('sai');
      REDE.faixaTimer = setTimeout(()=>{
        card.remove(); REDE.faixaTimer = null;
        cx.classList.toggle('tem', !!cx.querySelector('.rf-card'));
        proximaFaixa();
      }, FAIXA_ANIM + 50);
    }, FAIXA_ANIM + FAIXA_PARADA);
  }

  function mostrarToast(e, m){
    const t = el('div',{class:'social-toast feed-social'});
    t.appendChild(montarPost(e, m, ctxToast));
    t.addEventListener('click', ev=>{ fecharMenuPost(ctxToast, ev.target); });
    caixaDeToasts().prepend(t);
    requestAnimationFrame(()=>requestAnimationFrame(()=>t.classList.add('vivo')));
    let relogio = null;
    const sair = ()=>{ t.classList.remove('vivo'); t.classList.add('saindo'); setTimeout(()=>t.remove(), 450); };
    const armar = ms => { clearTimeout(relogio); relogio = setTimeout(sair, ms); };
    t.addEventListener('mouseenter', ()=>clearTimeout(relogio));
    t.addEventListener('mouseleave', ()=>armar(1500));
    armar(TOAST_VIDA);
  }
  /* o que muda o desenho de um post que já está na coluna */
  const estadoDoPost = m => `${m.resposta || ''}|${m.consequencia || ''}|${(m.comentarios || []).length}`;
  function atualizarSocialLado(refazer){
    const S = socialLado, e = E();
    if(!S || !e || !S.lista.isConnected) return;
    const F = TO.feed;
    const vis = (e.mensagens || []).filter(m => !(F.oculto && F.oculto(e, m))).slice(0, SOCIAL_LADO_MAX);
    /* o que já estava na rede quando o jogo abriu não é novidade */
    if(!REDE.iniciado){ for(const m of vis) REDE.conhecidos.add(m.id); REDE.iniciado = true; }
    if(REDE.conhecidos.size > 3000) REDE.conhecidos = new Set(vis.map(m => m.id));
    if(redeEscondida()){
      /* recolhida (ou fora da tela, no celular): a coluna não se
         desenha; o post novo conta na tira e, se for importante pra nós,
         vira aviso — menos com a própria rede aberta em Notícias */
      S.pronto = false;
      const novos = [];
      for(let i = vis.length - 1; i >= 0; i--){
        const m = vis[i];
        if(!REDE.conhecidos.has(m.id)){ REDE.conhecidos.add(m.id); novos.push(m); }
      }
      if(!novos.length) return;
      REDE.naoVistos += novos.length; pintarTira(S);
      if(painel === 'noticias' && subNoticias === 'mensagens') return;
      const cel = emCelular();
      for(const m of novos) if(F.importante && F.importante(e, m)) (cel ? REDE.faixaFila : REDE.toastFila).push(m.id);
      if(cel){
        if(REDE.faixaFila.length > 6) REDE.faixaFila.splice(0, REDE.faixaFila.length - 6);
        proximaFaixa();
      } else if(REDE.toastFila.length && !REDE.toastTimer) proximoToast();
      return;
    }
    for(const m of vis) REDE.conhecidos.add(m.id);
    if(refazer || !S.pronto){
      S.lista.innerHTML = ''; S.vistos.clear(); S.fila = [];
      if(S.timer){ clearTimeout(S.timer); S.timer = null; }
      for(const m of vis){
        const env = el('div',{class:'post-envelope'});
        env.appendChild(montarPost(e, m, S.ctx));
        S.lista.appendChild(env);
        S.vistos.set(m.id, {env, est:estadoDoPost(m)});
      }
      if(!vis.length) S.lista.innerHTML = `<div class="em-construcao">${_t('Nenhuma torcida postou nada ainda.')}</div>`;
      S.pronto = true;
      return;
    }
    const ids = new Set(vis.map(m => m.id));
    /* o que saiu (escondido, apagado ou além do teto) sai de mansinho */
    for(const [id, v] of S.vistos) if(!ids.has(id)){ v.env.remove(); S.vistos.delete(id); }
    /* post que mudou de estado (respondido) é redesenhado no lugar */
    for(const m of vis){
      const v = S.vistos.get(m.id);
      if(v && v.est !== estadoDoPost(m)){ v.env.replaceChildren(montarPost(e, m, S.ctx)); v.est = estadoDoPost(m); }
    }
    /* UM POR VEZ (dono, 01/10/2026): "um monte de uma vez vira poluição
       visual". O dia que passa solta vários posts de uma vez; aqui eles
       entram numa fila, do mais velho pro mais novo, e caem na coluna
       um a cada SOCIAL_PASSO ms (1,5 s). Ninguém é pulado: quando o
       tempo para (decisão aberta, painel, pausa), a fila segue andando
       e a coluna recupera o atraso — "quando o tempo para, recupera
       bastante o tempo". O único teto é o da coluna (os 40 mais novos). */
    for(let i = vis.length - 1; i >= 0; i--){
      const id = vis[i].id;
      if(!S.vistos.has(id) && !S.fila.includes(id)) S.fila.push(id);
    }
    S.fila = S.fila.filter(id => ids.has(id));
    if(S.fila.length && !S.timer) proximoPostSocial();
  }
  const SOCIAL_PASSO = 1500;
  function proximoPostSocial(){
    const S = socialLado;
    if(!S || !S.fila.length || !S.lista.isConnected){ if(S) S.timer = null; return; }
    soltarPostSocial(S.fila.shift(), true);
    S.timer = S.fila.length ? setTimeout(proximoPostSocial, SOCIAL_PASSO) : null;
  }
  function soltarPostSocial(id, animar){
    const S = socialLado, e = E();
    if(!S || !e || S.vistos.has(id)) return;
    const m = (e.mensagens || []).find(x => x.id === id);
    if(!m || (TO.feed.oculto && TO.feed.oculto(e, m))) return;
    const vazio = S.lista.querySelector('.em-construcao');
    if(vazio) vazio.remove();
    const env = el('div',{class:'post-envelope'});
    env.appendChild(montarPost(e, m, S.ctx));
    S.lista.prepend(env);
    S.vistos.set(m.id, {env, est:estadoDoPost(m)});
    /* o teto da coluna: o mais velho sai por baixo */
    while(S.lista.children.length > SOCIAL_LADO_MAX){
      const ult = S.lista.lastElementChild;
      for(const [k, v] of S.vistos) if(v.env === ult) S.vistos.delete(k);
      ult.remove();
    }
    if(S.rolo.scrollTop > 40){
      /* quem está lendo não perde o lugar: compensa a altura que entrou */
      S.rolo.scrollTop += env.offsetHeight + 10;
      S.aviso.hidden = false;
      return;
    }
    if(!animar) return;
    env.classList.add('fechado', 'abrindo');
    /* dois quadros: o navegador precisa ver o fechado antes de abrir;
       o recorte (`abrindo`) sai no fim, pra o menu ⋯ poder vazar */
    requestAnimationFrame(()=>requestAnimationFrame(()=>env.classList.remove('fechado')));
    setTimeout(()=>env.classList.remove('abrindo'), 750);
  }


  /* =======================================================
     O TICKER DE MANCHETES (pedido do dono, 08/09/2026)
     Uma fita abaixo do cabeçalho com as manchetes das principais
     notícias dos últimos dias. A ordem é de prioridade: primeiro
     as da NOSSA torcida (a manchete do Futebol e Porrada de cada
     treta nossa) e do NOSSO clube (a manchete do jornal da rodada),
     depois o que fala de nós de tabela (almanaque, LNT, brigas na
     nossa praça) e por fim o resto do país. Os jornais são montados
     de molde determinístico, então montar de novo aqui dá o mesmo
     texto que o cartão; mesmo assim a manchete de cada mensagem
     fica guardada por id pra não refazer página a cada tique.
     Clicar numa manchete abre Notícias na aba certa.
     ======================================================= */
  const TICKER_DIAS = 21, TICKER_MAX = 10, TICKER_PX_S = 42;
  const tickerManchetes = new Map();
  const tickerEsc = t => String(t).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
  let tickerAss = null, tickerMemoria = null;
  function mancheteDe(e, m){
    if(tickerManchetes.has(m.id)) return tickerManchetes.get(m.id);
    let r = null;
    try{
      const pg = m.kind === 'confronto' && TO.porrada ? TO.porrada.montar(e, m)
        : m.kind === 'rodada' && TO.gazeta ? TO.gazeta.montar(e, m)
        : m.kind === 'obra' && TO.porrada && TO.porrada.montarObra
          ? TO.porrada.montarObra(e, m)
        : m.kind === 'almanaque' ? (m.dados || {}).pagina
        : null;
      if(pg && pg.manchete)
        r = {texto: String(pg.manchete).replace(/<[^>]+>/g,'').trim(),
             aba: m.kind === 'confronto' ? 'tretas' : 'arquivo'};
    }catch(_){ r = null; }
    tickerManchetes.set(m.id, r);
    if(tickerManchetes.size > 400)
      tickerManchetes.delete(tickerManchetes.keys().next().value);
    return r;
  }
  /* a manchete de uma briga do país, frase inteira por chave: o
     `pano.tipo` ('faixa'/'bandeira') é chave de lógica e muda o
     gênero em espanhol, então cada um tem a sua frase */
  function tickerDaBriga(b){
    const p = {a:b.a.nome, b:b.b.nome, cidade:b.cidade || _t('algum lugar')};
    let txt = b.revanche ? _t('Revanche: {a} e {b} se pegaram em {cidade}', p)
                         : _t('{a} e {b} se pegaram em {cidade}', p);
    const venc = b.vencedor && !/ningu/i.test(b.vencedor) ? b.vencedor : null;
    const pano = b.pano ? b.pano.tipo === 'bandeira' ? 'bandeira' : 'faixa' : null;
    const q = {venc, de:b.pano && b.pano.de};
    if(venc && pano === 'bandeira') txt += _t(': a {venc} levou a melhor e ficou com a bandeira da {de}', q);
    else if(venc && pano)           txt += _t(': a {venc} levou a melhor e ficou com a faixa da {de}', q);
    else if(venc)                   txt += _t(': a {venc} levou a melhor', q);
    else if(pano === 'bandeira')    txt += _t(' e ficou com a bandeira da {de}', q);
    else if(pano)                   txt += _t(' e ficou com a faixa da {de}', q);
    return txt;
  }
  function manchetesDoTicker(e){
    const abs = e.data.absoluto || 0;
    const nomeT = e.torcida.nome, clube = TO.mundo.time(e.torcida.clubeId);
    const nomeC = clube ? clube.nome : '';
    const falaDeNos = t => (nomeT && t.includes(nomeT)) || (nomeC && t.includes(nomeC));
    /* SÓ O NOSSO PAÍS (pedido do dono, 08/09/2026): nada de outros países
       na fita; e dentro dele, a nossa cidade na frente. O país mora no
       clube (`time.pais`, Brasil por padrão), então torcida → clube → país. */
    const paisDe = id => { const o = id && TO.mundo.torcida(id);
                           const t = o && TO.mundo.time(o.clubeId);
                           return (t && t.pais) || 'Brasil'; };
    const nossoPais = paisDe(e.torcida.id);
    const daCidade = id => { const o = id && TO.mundo.torcida(id); return !!o && o.mapa === e.torcida.mapa; };
    const itens = [];
    for(const m of (e.feed || [])){
      const idade = abs - ((m.quando || {}).abs || 0);
      if(idade > TICKER_DIAS) break;
      const h = mancheteDe(e, m);
      if(!h) continue;
      /* a nossa treta e o nosso jogo vêm na frente; o almanaque e a
         LNT só quando falam de nós; o resto fecha a fita */
      const prio = m.kind === 'confronto' || m.kind === 'rodada' ? 0
                 : (m.tipo === 'boa' || m.tipo === 'ruim' || falaDeNos(h.texto)) ? 1 : 2;
      itens.push({texto:h.texto, aba:h.aba, prio, abs:(m.quando||{}).abs||0});
    }
    /* as brigas do país: as da nossa praça primeiro, e das outras só
       as maiores — a fita é de manchete, não de boletim */
    const diasAno = TO.competicoes.SEMANAS_ANO * 7;
    const recentes = (e.brigasIA || []).slice(0, 40).filter(b => b && b.a && b.b)
      .sort((x,y) => ((y.a.n||0)+(y.b.n||0)) - ((x.a.n||0)+(x.b.n||0)));
    for(const b of recentes){
      const bAbs = ((b.ano || e.data.ano) - 2026) * diasAno + ((b.semana||1)-1)*7 + ((b.dia||1)-1);
      const idade = abs - bAbs;
      if(idade > TICKER_DIAS || idade < 0) continue;
      if(paisDe(b.a.id) !== nossoPais && paisDe(b.b.id) !== nossoPais) continue;
      const daPraca = daCidade(b.a.id) || daCidade(b.b.id);
      itens.push({aba:'brigas', prio: daPraca ? 1 : 2, abs:bAbs,
        texto:tickerDaBriga(b)});
    }
    itens.sort((x,y)=> x.prio - y.prio || y.abs - x.abs);
    /* o resto do país fecha a fita, mas não a toma: no máximo quatro */
    let resto = 0;
    return itens.filter(it => it.prio < 2 || ++resto <= 4).slice(0, TICKER_MAX);
  }
  function atualizarTicker(){
    const e = E();
    if(!e || !noFeedTicker || !noFeedTicker.isConnected) return;
    const caixa = noFeedTicker.querySelector('.ticker-caixa');
    const fita = noFeedTicker.querySelector('.ticker-fita');
    if(!caixa || !fita) return;
    const larg = caixa.clientWidth;
    if(!larg) return;                         // sem layout: tenta no próximo tique
    const ass = `${(e.feed[0]||{}).id}|${e.feed.length}|${(e.brigasIA||[]).length}|${larg}`;
    if(ass === tickerAss) return;
    tickerAss = ass;
    const itens = manchetesDoTicker(e);
    noFeedTicker.hidden = !itens.length;
    if(!itens.length) return;
    const copia = itens.map(it =>
      `<a class="ticker-item${it.prio===0?' nossa':''}" data-aba="${it.aba}">${tickerEsc(it.texto)}</a>`).join('');
    /* a fita é duas metades iguais e anda meia volta: emenda sem salto.
       Cada metade precisa cobrir a caixa, senão aparece o vão */
    /* A FITA NÃO RECOMEÇA DO ZERO (correção do dono, 09/09/2026): depois
       do jogo o feed solta várias mensagens em seguida, e a cada uma a
       fita era refeita e a animação voltava pro início — o jogador só
       via a cabeça (as manchetes novas) e nunca chegava às anteriores.
       Agora a fração andada é guardada e devolvida depois da troca. */
    const anim = fita.getAnimations ? fita.getAnimations()[0] : null;
    let fracao = 0;
    if(anim && anim.effect && anim.currentTime > 200){
      const durAntes = anim.effect.getTiming().duration || 1;
      fracao = (anim.currentTime / durAntes) % 1;
    } else if(tickerMemoria){
      /* a fita foi remontada (o feed repintou): continua de onde a
         anterior estava, contando o tempo que passou */
      fracao = (tickerMemoria.fracao + (performance.now() - tickerMemoria.t)/1000/tickerMemoria.dur) % 1;
    }
    fita.innerHTML = copia;
    const umaVez = Math.max(1, fita.scrollWidth);
    const n = Math.max(1, Math.ceil(larg / umaVez));
    fita.innerHTML = copia.repeat(n * 2);
    const dur = Math.max(12, (fita.scrollWidth / 2) / TICKER_PX_S);
    fita.style.animationDuration = `${dur.toFixed(1)}s`;
    const anim2 = fita.getAnimations ? fita.getAnimations()[0] : null;
    if(anim2 && fracao > 0){
      try{ anim2.currentTime = fracao * dur * 1000; }catch(_){}
    }
    tickerMemoria = {fracao, dur, t: performance.now()};
  }

  /* o estado visível de uma mensagem: enquanto ele não muda, o nó dela
     no DOM não precisa ser refeito */
  /* O ITINERÁRIO É UM ESTADO DA MENSAGEM (correção do dono, 20/08/2026):
     enquanto a linha do dia está andando dentro do cartão, o estado é
     um só — assim o cartão NÃO é repintado no meio do caminho e a linha
     não perde nem os cartões abertos nem o relógio da partida. Sem isto
     `atualizarFeed` pulava a mensagem e a linha nunca chegava nela. */
  /* a linha do dia que está andando, e as que já encerraram — estas
     ficam desenhadas na mensagem como registro. Nada disso vai pro
     save: é DOM, e DOM não se serializa. */
  let ITN = null;      // {it, msg, ponto, travado, timer, esperando, raiz}
  /* A LINHA ENCERRADA FICA NA MENSAGEM QUE A ABRIU, pela MENSAGEM e não
     pelo número dela (conserto de 28/09/2026, o dono: "quando o jogo
     pergunta se eu quero ver o itinerário de algum outro jogo na cidade,
     buga"): guardada pelo id, a linha do nosso jogo aparecia no cartão
     de outra mensagem com o mesmo número — a do save carregado por cima,
     a do jogo novo aberto na mesma página — com o placar e a volta do
     estádio de um jogo que não era dela */
  const itnProntos = new WeakMap();
  const daLinha = m => !!(ITN && ITN.msg && m && ITN.msg === m);
  /* a linha de outra partida (o save carregado por cima dela, o jogo novo
     aberto na mesma página) sai sem fechar nada da partida de agora */
  function descartarLinha(){
    if(!ITN) return;
    clearTimeout(ITN.timer);
    if(TO.jogo3d && TO.jogo3d.dia) TO.jogo3d.dia.fechar();
    ITN = null;
    document.body.classList.remove('dia-de-jogo');
    soltarTudo('itinerario');
  }

  const estadoDaMsg = (e, m) =>
    daLinha(m) ? 'itn'
    : itnProntos.has(m) ? 'itn-fim'
    /* o jornal aberto é estado da mensagem: sem isso o repinte do feed
       montava o cartão de novo e a página voltava a fechar */
    : m.kind === 'rodada' ? (m.gzAberto ? 'gz-aberto' : 'gz')
    : m.kind === 'confronto' ? (m.ppAberto ? 'pp-aberto' : 'pp')
    /* a lista de aniversários responde aliada por aliada: cada resposta
       muda o cartão antes de a mensagem inteira fechar */
    : m.kind === 'aniversarios'
      ? 'aniv-'+(((m.dados||{}).lista||[]).filter(x=>x.resposta).length)+
        (m.respondido ? '-fim' : '')
    /* os convites do mês (14/10/2026): a mesma conta, resposta por aliada */
    : m.kind === 'convites'
      ? 'conv-'+(TO.feed.convitesDe(e, m).filter(x=>x.resposta).length)+
        (m.respondido ? '-fim' : '')
    /* A ENTREVISTA TAMBÉM (conserto de 19/09/2026): ela responde
       pergunta por pergunta, igual à lista de aniversários, mas ficou
       de fora desta conta — o estado não mudava, `atualizarFeed` pulava
       o cartão e o clique no botão do jornalista não pintava NADA na
       tela até a última pergunta fechar a mensagem. É o "fiquei sem
       entender se tinha dado certo" que o dono relatou. */
    : m.kind === 'entrevista'
      ? 'entr-'+(((m.dados||{}).perguntas||[]).filter(x=>x.resposta).length)+
        (m.respondido ? '-fim' : '')
    /* o planejamento de segunda muda por dentro do cartão: a chave
       carrega o que o plano diz, e a aba aberta */
    : m.kind === 'semana'
      ? 'sem-'+(m.respondido ? 'fim' : chaveDoPlano(e))+'-'+(m.abaSemana||'')
    : m.respondido ? (m.respondido.rot || m.respondido.botao || 'sim')
    : (m.kind === 'partida' && m.dados && m.dados.iniciada) ? 'aovivo' : '';

  /* A DECISÃO ABERTA NUNCA FICA FORA DA TELA (correção do dono,
     17/09/2026)

     O feed desenha as 60 mais novas e guarda o resto atrás do "mostrar
     mais antigas". O relógio, porém, para com QUALQUER decisão sem
     resposta em `E.feed`, esteja ela desenhada ou não — e aí o jogo
     fica parado pedindo uma resposta que não tem onde ser dada: o ≫ diz
     "responda o que está aberto" e não há o que clicar. Em jogo novo
     ela nasce no topo, mas um save antigo pode trazê-la enterrada.
     Agora a janela do feed estica até alcançá-la: o cartão que segura o
     tempo é sempre desenhado. */
  function janelaDoFeed(e){
    const todas = feedVisivel(e);
    let n = tetoFeed;
    const aberta = TO.feed.decisaoAberta(e);
    if(aberta){
      const i = todas.indexOf(aberta);
      if(i >= n) n = i + 1;
    }
    return {hist: todas.slice(0, n), teto: n};
  }

  /* UM CARTÃO QUEBRADO NÃO DERRUBA O FEED (correção do dono,
     17/09/2026). O laço de desenho é uma corrente: a mensagem que
     estourar leva junto todas as mais novas que ela — inclusive a
     decisão que está segurando o relógio, que aí nunca aparece e o
     jogo fica parado com a tela quase vazia. Foi exatamente o save do
     dono: uma segunda-feira de 2030 sem anexo quebrava o cartão da
     semana e só dois cartões chegavam à tela. Agora cada cartão se
     desenha sozinho; o que quebrar vira um cartão de aviso, o erro vai
     pro console com a chave da mensagem, e o resto segue. */
  function cartaoSeguro(e, m){
    try{ return cartaoMensagem(e, m); }
    catch(err){
      if(window.console) console.error('[feed] cartão quebrado:',
                                       m && m.kind, m && (m.chave || m.id), err);
      const art = el('article',{class:'msg quebrado', 'data-id': m && m.id});
      art.appendChild(el('div',{class:'msg-cab', html:`<span class="msg-voz">${_t('Arquivo')}</span>`}));
      art.appendChild(el('p',{class:'msg-txt fraco', texto:
        (m && m.texto) || _t('Mensagem antiga que não pôde ser desenhada.')}));
      /* O ERRO FICA À VISTA (dono, 22/09/2026): no celular não há
         console, e "mensagem antiga" sem dizer qual é não ajuda ninguém */
      art.appendChild(el('small',{class:'fraco', texto:
        `${m && m.kind ? m.kind + ' · ' : ''}${err && err.message ? err.message : String(err)}`}));
      /* UM CARTÃO QUEBRADO NÃO SEGURA O RELÓGIO (dono, 22/09/2026): a
         decisão que não se desenha ainda pode ser respondida pelos
         botões dela — e, se nem isso, deixada pra lá. Antes o jogo
         parava com o aviso e sem saída. */
      if(m && m.peso === 'decisao' && !m.respondido){
        const bts = el('div',{class:'msg-bts'});
        for(const b of (m.botoes||[])){
          const bt = el('button',{class:'bt', texto:b.rot || b.id});
          bt.onclick = ()=>{ try{ responderMensagem(m.id, b.id); }catch(e2){ console.error(e2); aviso(_t('Não deu: {motivo}', {motivo:e2.message}), 'ruim'); } };
          bts.appendChild(bt);
        }
        const deixar = el('button',{class:'bt destaque', texto:_t('Deixar pra lá')});
        deixar.onclick = ()=>{
          TO.feed.marcarResposta(e, m.id, 'auto', _t('deixado pra lá'));
          TO.estado.salvar(); atualizarFeed(); pintarTopo();
          if(!TO.feed.travado(e)) retomarTempo('decisao');
        };
        bts.appendChild(deixar);
        art.appendChild(bts);
      }
      return art;
    }
  }

  function atualizarFeed(){
    const e = E();
    /* NO JOGO 3D não há lista (TO.semFeed): o que anda é a coluna da rede
       social, por cima da cidade (sync com o 2D, 06/10/2026) */
    if(!e || !noFeedLista || !noFeedLista.isConnected) return;
    if(TO.portal) try{ TO.portal.atualizar(); }catch(err){ console.error('o portal:', err); }
    const {hist, teto} = janelaDoFeed(e);
    /* ALCANÇAR A DECISÃO ENTERRADA EXIGE REMONTAR (17/09/2026): esticar
       a janela não basta. O laço abaixo pula a mensagem cujo estado não
       mudou, e um cartão que já saiu do DOM por corte de tamanho está
       exatamente nesse caso — ficaria de fora pra sempre. Quando a
       janela cresce além do teto normal (só acontece pra alcançar a
       decisão que segurou o tempo), a lista é remontada do zero. */
    if(teto > tetoFeed && noFeedLista.children.length < hist.length){
      noFeedLista.innerHTML = '';
      feedVistas = new Map();
    }
    /* A LISTA SEGUE A ORDEM DA HISTÓRIA (correção do dono, 04/10/2026:
       "apareceu umas mensagens no feed do Futebol e Porrada e da Gazeta…
       assim como uns itinerários finalizados de partidas antigas"). O
       laço antigo punha NO TOPO todo cartão que precisava ser desenhado
       e já tinha saído da tela, e cortava sempre o último nó. Um cartão
       velho que voltava (a matéria cujo post saiu da rede, o itinerário
       que fechou) subia pro topo, o corte levava um cartão que ainda
       estava na janela, e esse voltava no dia seguinte — também no topo:
       uma corrente que fazia partidas de semanas atrás reaparecerem como
       novas. Agora sai do DOM o que saiu da janela, e cada cartão entra
       na posição dele. */
    /* a mensagem que CHEGA (não a da primeira pintura) entra suave, com
       um fade descendo (dono, 01/10/2026) — só as que entram acima da
       primeira que já estava na tela; cartão velho redesenhado não "chega" */
    const chegando = noFeedLista.children.length > 0;
    const naJanela = new Set(hist.map(m => m.id));
    for(const [id, v] of feedVistas)
      if(!naJanela.has(id) && v.no.isConnected) v.no.remove();
    let ref = noFeedLista.firstChild;
    const jaVista = hist.findIndex(m => feedVistas.has(m.id));
    hist.forEach((m, i) => {
      const est = estadoDaMsg(e, m), velho = feedVistas.get(m.id);
      let no = velho && velho.no.isConnected ? velho.no : null;
      if(!no || velho.estado !== est){
        const novo = cartaoSeguro(e, m);
        if(no){
          if(ref === no) ref = no.nextSibling;
          no.remove();
        } else if(chegando && i < jaVista) novo.classList.add('entrando');
        no = novo;
        feedVistas.set(m.id, {no, estado:est});
      }
      if(no === ref) ref = ref.nextSibling;
      else noFeedLista.insertBefore(no, ref);
    });
    /* o que sobrou depois do último da janela não é de ninguém */
    while(ref){ const prox = ref.nextSibling; ref.remove(); ref = prox; }
    /* O MAPA DE NÓS NÃO PODE CRESCER COM A PARTIDA. Cada mensagem que
       sai da lista deixava aqui um nó solto que o navegador não libera:
       numa corrida de vinte temporadas são milhares deles, e a aba
       chegou a morrer no meio da medição. */
    if(feedVistas.size > tetoFeed * 2)
      for(const [id, v] of feedVistas)
        if(!v.no.isConnected) feedVistas.delete(id);
    atualizarSocialLado();
  }

  /* O CABEÇALHO VOLTOU, SÓ COM A ORIGEM (dono, 12/09/2026): quem
     fala, e mais nada. `ROT_KIND` — o rótulo do tipo do cartão,
     "Planejamento da semana", "Bar rival" — não voltou: era o segundo
     rótulo pro mesmo cartão, e a data também ficou fora. */
  /* "Na rua" virou DIPLOMACIA (dono, 12/09/2026): a única voz que a
     usava é a dos convites de festa das aliadas, que é relação pura —
     e o mesmo vale pra sobra, que são os cartões de torcida e de eixo
     sem nome no `dados`. */
  /* A FICHA DO MEMBRO GUARDA {t, x} desde 21/09/2026; save antigo
     guarda string pura. Estes dois leem os dois formatos, e são os
     únicos lugares por onde o histórico do membro passa pra tela —
     a ficha e a Velha Guarda. */
  const textoDoEvento = x => (x && typeof x === 'object') ? (x.x || '') : String(x || '');
  const tipoDoEvento = x => {
    if(x && typeof x === 'object' && x.t) return x.t;
    const s = String(x || '');                       // save antigo
    return /ferid/i.test(s) ? 'ferido' : /sequela/i.test(s) ? 'sequela'
         : /cadeia|de volta|recuperad/i.test(s) ? 'volta'
         : /solto|fiança|advogado/i.test(s) ? 'advogado'
         : /— \d+ dias/.test(s) ? 'preso'
         : /promovid|veterano/i.test(s) ? 'promovido'
         : /pendurou/i.test(s) ? 'aposentou'
         : /anos:/.test(s) ? 'idade' : '';
  };

  const ROT_VOZ = {olheiro:_t('Olheiro'), diretor:_t('Diretoria'), rua:_t('Diplomacia'),
                   jornal:_t('Jornal'),
                   /* a obra do vizinho é notícia de jornal de torcida,
                      não recado da diretoria (dono, 19/09/2026) */
                   porrada:'Futebol e Porrada'};

  /* =======================================================
     A PARTIDA AO VIVO (decisão do dono, 17/08/2026)
     O cartão vira uma barra de minutos: 4 minutos de jogo por
     segundo real em 1× (22 s a partida; em 4×, o padrão, uns 6 s) —
     o dobro do que era (pedido do dono, 08/09/2026). Os gols já
     estão sorteados
     em dados.gols; cada um aparece quando a barra alcança o
     minuto dele. Aos 90' o cartão apita: fecha a decisão no
     feed e o relógio das mensagens volta a correr.
     ======================================================= */
  const MIN_POR_SEG = 4;   // era 2: o tempo real da partida dobrou (dono, 08/09/2026)

  /* =======================================================
     A CHANCE DE O CLIMA SUBIR (pedido do dono, 19/08/2026)
     Por minuto de jogo, a arquibancada tem uma chance de subir
     um degrau — tranquilo → esquentando → tenso. Quem manda é a
     PIOR relação entre as torcidas presentes: clássico de ódio
     esquenta rápido, jogo de neutros quase nunca. E a regra que
     vem antes de todas: se tem ALIADO nosso no estádio, o clima
     fica tranquilo o jogo inteiro — ninguém briga com irmão na
     arquibancada.

     As chances por minuto correm contra os 90 minutos do jogo, e
     como TENSO precisa de dois degraus, o que interessa é a chance
     de dois acertos em 90 rolagens. Na régua do dono (20/08/2026):

       maior rival  3,5%/min → esquenta 96% · TENSO 83%
       rival quente 3,0%/min → esquenta 94% · TENSO 76%
       rival        2,0%/min → esquenta 84% · TENSO 54%
       neutro       1,0%/min → esquenta 60% · TENSO 23%
     ======================================================= */
  function chanceDeClima(e, d){
    const vazio = {pMin:0, temAliado:false, pior:0, rivais:0};
    if(!e || !d) return vazio;
    /* AS IRMÃS DE CLUBE NÃO ENTRAM NA CONTA. Elas vão a TODO jogo do
       nosso time — contá-las como "aliado presente" travaria o clima
       em tranquilo pra sempre e o recurso nasceria morto. Quem pesa é
       a torcida do OUTRO clube: é com ela que a arquibancada se pega. */
    const meuClube = (TO.mundo.torcida(e.torcida.id) || e.torcida).clubeId;
    const outras = (d.presenca || []).filter(p => {
      if(!p.id || p.id === e.torcida.id) return false;
      const o = TO.mundo.torcida(p.id);
      return !o || o.clubeId !== meuClube;
    });
    if(!outras.length) return vazio;
    const rel = p => TO.relacoes.nivel(e, p.id);
    /* aliado do outro clube na arquibancada: ninguém se pega com quem
       anda junto, e o jogo inteiro fica tranquilo (régua do dono) */
    const temAliado = outras.some(p => rel(p) >= 20 ||
      (TO.mundo.saoIrmas && TO.mundo.saoIrmas(e.torcida.id, p.id)));
    if(temAliado) return {pMin:0, temAliado:true, pior:0, rivais:outras.length};
    const pior = Math.min(...outras.map(rel));
    /* 40% a menos em toda arquibancada (dono, 08/09/2026): era
       0,035 / 0,030 / 0,020 / 0,010 por minuto */
    let pMin = (pior <= -70 ? 0.035
             : pior <= -55 ? 0.030
             : pior <= -15 ? 0.020 : 0.010) * TO.relacoes.FREIO_BRIGA;
    /* BONDE MUITO MENOR NÃO COMPRA BRIGA (régua do dono, 22/08/2026):
       quando eles chegam com 40% do nosso número ou menos — ou seja,
       são 60% menores —, a chance de a arquibancada se pegar cai pela
       METADE. Não é que não aconteça; é que quem está em muito menor
       número na casa dos outros pensa duas vezes antes de começar.
       A conta é de quem ESTÁ no estádio, não de quem tem ficha: o que
       decide é o tamanho das duas torcidas na arquibancada. */
    const nossaPresenca = (d.presenca || [])
      .filter(p => p.id === e.torcida.id)
      .reduce((t, p) => t + (p.n || 0), 0);
    const deles = outras.reduce((t, p) => t + (p.n || 0), 0);
    const minoria = nossaPresenca > 0 && deles > 0 &&
                    deles <= nossaPresenca * 0.4;
    if(minoria) pMin = pMin / 2;
    return {pMin, temAliado:false, pior, rivais:outras.length,
            minoria, nossos:nossaPresenca, deles};
  }

  /* O RELÓGIO DA PARTIDA anda em minutos ACUMULADOS, não em hora de
     parede: minAcum guarda quanto já rolou, t0 marca a última
     retomada, e pausa e velocidade só mexem nesse par. É o que deixa
     o espaço pausar e o 2× acelerar sem pular gol nenhum. */
  function minutoDaPartida(d){
    const rodando = d.pausada ? 0
      : (Date.now() - (d.t0||Date.now()))/1000 * MIN_POR_SEG * (d.vel||4);
    return Math.min(90, Math.floor((d.minAcum||0) + rodando));
  }
  function pontoDeControle(d){
    const rodando = d.pausada ? 0
      : (Date.now() - (d.t0||Date.now()))/1000 * MIN_POR_SEG * (d.vel||4);
    d.minAcum = Math.min(90, (d.minAcum||0) + rodando);
    d.t0 = Date.now();
  }
  function alternarPausaPartida(m){
    const d = m && m.dados;
    if(!d || !d.iniciada || m.respondido || d.entrada) return;
    pontoDeControle(d);
    d.pausada = !d.pausada;
  }
  /* A ENTRADA DOS TIMES (dono, 29/12/2026: "pode por antes do apito e com relógio esperando a festa"): a partida nasce pausada em 0', os times
     entram, a torcida faz a festa que comprou (o roteiro: festas_cena.js) e só então a bola rola. O 1×, 2× e 4× não encurtam a festa.
     O relógio é o de quem desenha: com o estádio ainda abrindo ele não anda, e ninguém perde o mosaico. Sem cena na tela, ou se ela
     travar, a bola rola assim mesmo. Só a cena espera: o placar, a moral e o dinheiro já saíram da conta de sempre */
  const ENTRADA_CURTA = 6;      // sem festa nenhuma: os times entram e saúdam
  const duraDaEntrada = (d, em3d) => { const F = TO.diaJogo.festas, r = F && F.roteiro ? F.roteiro(d.festas || []) : null; return Math.max(em3d ? ENTRADA_CURTA : 0, r ? r.dura : 0); };
  function encerrarEntrada(d, pulou){
    if(!d || !d.entrada) return;
    const J = TO.diaJogo.J, seg = segundosDaEntrada(d);
    if(pulou && J && J.assistir && TO.diaJogo.festas.pular) TO.diaJogo.festas.pular(J, seg || 0);
    d.entrada = null; d.pausada = false; d.t0 = Date.now();
    if(J) J.entrada = null;
  }
  function segundosDaEntrada(d){
    const P = TO.diaJogo.ponte, R = palcoEmbutido && P && P.tres && P.renderizador;
    if(R && R.entrada) return R.entrada();
    const F = TO.diaJogo.J && TO.diaJogo.J.festa;
    return palcoEmbutido && F ? F.relogio || 0 : (Date.now() - d.entrada.de) / 1000;
  }
  function andarEntrada(d){
    const P = TO.diaJogo.ponte, em3d = !!(palcoEmbutido && P && P.tres && P.renderizador && P.renderizador.entrada), parede = (Date.now() - d.entrada.de) / 1000, s = segundosDaEntrada(d);
    if((!palcoEmbutido && parede > 1.5) || (s == null && parede > 25) || parede > 90 || (s != null && s >= duraDaEntrada(d, em3d))) encerrarEntrada(d);
  }
  function alternarVelPartida(m){
    const d = m && m.dados;
    if(!d || !d.iniciada || m.respondido) return;
    pontoDeControle(d);
    d.vel = ({1:2, 2:4, 4:1})[d.vel||4] || 4;
  }
  const partidaAoVivo = e => (e.feed||[]).find(m=>
    m.kind==='partida' && m.dados && m.dados.iniciada && !m.respondido);

  /* A PARTIDA PRA CIDADE EM 3D (o jogo 3D, dia3d.js): o minuto com a
     fração (o relógio do dia anda com ele) e a invasão pedida no painel
     do dia — a mesma porta do clima tenso: a partida pausa, a torcida
     escolhe (invadir, simular, ficar) e a briga abre no caminho dela.
     Uma briga de arquibancada por jogo, como no clima tenso */
  function minutoExato(d){
    if(!d || d.minAcum === undefined) return null;
    const rodando = d.pausada ? 0
      : (Date.now() - (d.t0||Date.now()))/1000 * MIN_POR_SEG * (d.vel||4);
    return Math.min(90, (d.minAcum||0) + rodando);
  }
  function invadirNoEstadio(via){
    const e = E(), m = e && partidaAoVivo(e), d = m && m.dados;
    if(!d || d.entrada || document.body.classList.contains('em-cena')) return false;
    if(!d.clima) d.clima = {nivel:0, min:0};
    if(d.clima.aberto || d.clima.brigou) return false;
    d.clima.aberto = true;
    if(!d.pausada){ pontoDeControle(d); d.pausada = true; }
    const volta = ()=>{
      d.clima.nivel = Math.min(d.clima.nivel, 1); d.clima.aberto = false; d.clima.brigou = true;
      pontoDeControle(d); d.pausada = false;
    };
    comEscolhaDeBriga((sim, v)=>{
      if(sim === null){ d.clima.aberto = false; pontoDeControle(d); d.pausada = false; return; }
      simularProxima = sim;
      abrirBrigaNoEstadio(m, volta, v || via);
    }, via ? [via] : null, false, _t('O clima ficou tenso na arquibancada, vamos ter que reagir.'));
    return true;
  }
  TO.jogoAoVivo = {minuto: minutoExato, invadir: invadirNoEstadio,
    /* o placar da TV do jogo 3D (dia3d.js) pausa e acelera a partida pelas
       mesmas portas do botão da barra de minutos */
    pausar: m => alternarPausaPartida(m), vel: m => alternarVelPartida(m)};

  /* ESPAÇO pausa e solta a partida ao vivo — só quando ela existe,
     fora de cena de briga e sem campo de texto em foco */
  addEventListener('keydown', ev=>{
    if(ev.key !== ' ' && ev.code !== 'Space') return;
    const e = E();
    if(!e || document.body.classList.contains('em-cena')) return;
    const alvoTag = (ev.target && ev.target.tagName || '').toLowerCase();
    if(alvoTag === 'input' || alvoTag === 'textarea' ||
       alvoTag === 'select') return;
    const m = partidaAoVivo(e);
    if(!m) return;
    ev.preventDefault();
    alternarPausaPartida(m);
  });

  /* =======================================================
     A PARTIDA NA ARQUIBANCADA (pedido do dono, 10/10/2026: "a partida
     inicia dentro da cena da torcida dentro do estádio com o placar
     ocupando o espaço superior da tela, igual ocorre no jogo 3d")

     O palco da cena (#djPalco) é emprestado da tela cheia e vai pra
     dentro do cartão do jogo, no lugar do mapa: cada torcida presente
     no seu setor, ninguém briga (combate `assistir`). Quando a tensão
     estoura, o palco volta pra tela cheia e abre a briga de sempre;
     acabada a briga, volta pro cartão. Toda outra cena que montar o
     palco o traz de volta antes (montarCena).
     ======================================================= */
  let palcoEmbutido = null, zoomAntesDoJogo = null;
  function embutirPalco(vaga){
    const p = $('djPalco');
    if(!p || !vaga) return;
    vaga.appendChild(p);
    p.classList.add('assistindo');
    palcoEmbutido = vaga;
  }
  function devolverPalco(){
    const p = $('djPalco'), g = $('djGrade');
    if(!p || !g || !palcoEmbutido) return;
    p.classList.remove('assistindo');
    g.insertBefore(p, g.firstChild);
    palcoEmbutido = null;
  }
  function pararArquibancada(){
    if(!palcoEmbutido) return;
    try{ TO.diaJogo.ponte.parar(); }catch(_){}
    if(zoomAntesDoJogo != null){ TO.diaJogo.ponte.zoom = zoomAntesDoJogo; zoomAntesDoJogo = null; }
    devolverPalco();
  }
  /* as torcidas presentes, cada uma no seu setor — sem separar quem
     desceria (isso é da briga, abrirBrigaNoEstadio) */
  function bondesParaAssistir(e, d){
    const pres = (d.presenca || []).filter(p => p.id && p.n > 0);
    const nossos = pres.filter(p => p.casa === !!d.somosCasa).sort((a,b) => b.n - a.n);
    const deles = pres.filter(p => p.casa !== !!d.somosCasa).sort((a,b) => b.n - a.n);
    if(!nossos.some(p => p.id === e.torcida.id)) return null;
    const local = cenaDoEstadio(e, d);
    const setores = SETORES_ESTADIO[local] || {mandante:3, visitante:3};
    const nossoLado = d.somosCasa ? 'mandante' : 'visitante';
    const outroLado = d.somosCasa ? 'visitante' : 'mandante';
    const compacta = (lista, teto)=>{
      const fica = lista.slice(0, Math.max(1, teto)).map(p=>Object.assign({}, p));
      for(const extra of lista.slice(Math.max(1, teto))) fica[fica.length-1].n += extra.n;
      return fica;
    };
    const bondeDe = (p, lado)=>{
      const o = TO.mundo.torcida(p.id) || {nome:p.nome};
      const c = TO.mundo.coresDaTorcida(o);
      /* SEM TETO (correção do dono, 10/10/2026): o teto de 60 deixava
         a cena com metade dos 121 que a linha do dia contava; a briga
         da arquibancada já põe todo mundo, o jogo assistido também */
      return {lado, n:Math.max(2, Math.round(p.n)), nossa: p.id === e.torcida.id, id:p.id,
              nome:o.nome || p.nome, cor:c.cor, cor2:c.cor2, cor3:c.cor3, sigla:TO.mundo.siglaTorcida(o)};
    };
    const nSet = compacta(nossos, setores[nossoLado]);
    const dSet = deles.length ? compacta(deles, setores[outroLado]) : [];
    const minha = nSet.find(p => p.id === e.torcida.id) || {n:10};
    /* as subsedes que vieram pro jogo entram na escalação (12/10/2026) */
    const aptos = TO.planejamento.aptosDoJogo(e, d.mapa || e.torcida.mapa)
      .sort((a,b)=>(b.forca+b.defesa)-(a.forca+a.defesa))
      .slice(0, Math.max(2, Math.round(minha.n)));
    return {local, aptos, nossoLado, rivalId: dSet[0] ? dSet[0].id : null,
            bondes:[...nSet.map(p => bondeDe(p, nossoLado)), ...dSet.map(p => bondeDe(p, outroLado))],
            deles: dSet.reduce((t, p) => t + p.n, 0)};
  }
  /* A HORA DA BOLA NA ARQUIBANCADA (29/12/2026): a cena assistida não recebia a hora, e o estádio por dentro abria sempre de dia. A do dia
     de jogo na linha; sem ela, a do jogo de hoje */
  function horaDaPartida(e){
    const it = ITN && ITN.it, j = (TO.itinerario && TO.itinerario.jogoDeHoje && TO.itinerario.jogoDeHoje(e)) || e.proximoJogo;
    const h = minutosDe(it && it.hora);
    return h != null ? h : minutosDe(j && j.hora);
  }
  function montarArquibancada(m, vaga){
    const e = E(), d = m && m.dados;
    if(!e || !d || !vaga || !$('djPrincipal')) return false;
    const B = bondesParaAssistir(e, d);
    if(!B || !B.aptos.length) return false;
    embutirPalco(vaga);
    simularProxima = false;
    try{
      montarCena({canvas:$('djPrincipal'),
        config:{escalacao:B.aptos, intencao:'paz', paz:true, assistir:true, setores:true, festas:d.festas || [],
                bondes:B.bondes, efetivoRival:B.deles, local:B.local, faixaDefensor:'ambos',
                rivalId:B.rivalId, semArmas:true, bombas:0, horaIni:horaDaPartida(e)},
        aoTerminar:()=>{}});
      /* de perto, na nossa torcida (pedido do dono, 10/10/2026): a câmera
         da ponte centra no líder, que está no nosso setor */
      if(zoomAntesDoJogo == null) zoomAntesDoJogo = TO.diaJogo.ponte.zoom;
      /* (no estádio low-poly, com o dobro do tamanho, um pouco mais aberto: a torcida e um pedaço do campo) */
      TO.diaJogo.ponte.zoom = (TO.diaJogo.arredores.W || 1536) > 1536 ? 1.5 : 2.2;
      /* AS FESTAS QUE A TORCIDA MONTOU PRA ESTE JOGO (dono, 11/10/2026):
         o estoque já foi gasto quando o placar saiu (TO.festas); aqui
         só a cena — mosaico, bandeirão, trapos, papel, mosaico 3D */
      if((d.festas || []).length && TO.diaJogo.festas)
        TO.diaJogo.festas.iniciar(TO.diaJogo.J, {festas:d.festas,
          torcida:TO.mundo.torcida(e.torcida.id) || e.torcida, clubeId:e.torcida.clubeId,
          depois:!d.entrada, semente:(e.data.ano * 400 + e.data.semana * 7 + e.data.dia)});
      /* os times em campo (jogadores3d.js), e se esta cena ainda é a da entrada */
      const P3 = TO.diaJogo.ponte, J3 = TO.diaJogo.J;
      if(J3){ J3.timesDoJogo = {casa:d.casaId, fora:d.foraId, somosCasa:!!d.somosCasa}; J3.velDoJogo = d.vel; J3.entrada = d.entrada ? {dura:duraDaEntrada(d, !!(P3.tres && P3.renderizador && P3.renderizador.entrada))} : null; }
    }catch(err){ console.warn('arquibancada: ' + (err && err.message)); pararArquibancada(); return false; }
    return true;
  }
  /* a festa (gol, provocação) de um lado da arquibancada: os bonecos
     provocam por uns segundos */
  function festaNaArquibancada(quem, seg){
    if(!palcoEmbutido) return;
    const J = TO.diaJogo.J;
    if(!J || !J.assistir) return;
    const nosso = J.discos.find(x => x.doJogador);
    const lado = nosso ? nosso.lado : null;
    for(const x of J.discos){
      if(!x.vivo) continue;
      if((quem === 'nos') !== (x.lado === lado)) continue;
      if(U.rng() < 0.75){ x.comemorando = true; x._festaAte = J.t + seg * (0.7 + 0.6 * U.rng()); }
    }
    clearTimeout(festaNaArquibancada._tm);
    festaNaArquibancada._tm = setTimeout(()=>{
      const J2 = TO.diaJogo.J; if(!J2 || !J2.assistir) return;
      for(const x of J2.discos) if(x._festaAte != null){ x.comemorando = false; x._festaAte = null; }
    }, seg * 1300);
  }
  /* O PLACAR DE TV (o mesmo do jogo 3D, cenario3d/js/dia3d.js): sigla e
     cor de cada clube, os gols no meio e o minuto em vermelho */
  function placarDeTV(d){
    const acha = (id, nome) => (id && TO.mundo.time(id)) ||
      (TO.mundo.todosTimes || []).find(t => t.nome === nome) || null;
    /* as três primeiras letras do nome (FOR × CEA); quando batem, a
       sigla do clube no dado — a mesma régua do placar do jogo 3D */
    const tres = nome => String(nome || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase() || '???';
    const doDado = t => String((t && t.sigla) || '').replace(/[^A-Za-z0-9]/g, '').slice(0, 4).toUpperCase();
    const tc = acha(d.casaId, d.casa), tf = acha(d.foraId, d.fora);
    let sc = tres(d.casa), sf = tres(d.fora);
    if(sc === sf && doDado(tc) && doDado(tf) && doDado(tc) !== doDado(tf)){ sc = doDado(tc); sf = doDado(tf); }
    const lado = (id, nome, cls)=>{
      const t = acha(id, nome);
      const cor = (t && (t.cores || [])[0]) || '#888';
      const sig = cls === 'casa' ? sc : sf;
      const sp = el('span',{class:'tv-time ' + cls});
      const i = el('i'); i.style.background = cor;
      const b = el('b',{texto:sig});
      if(cls === 'casa') sp.append(i, b); else sp.append(b, i);
      return sp;
    };
    const raiz = el('div',{class:'tv-placar'});
    const tvx = el('div',{class:'tv-placar-tv'});
    const gols = el('span',{class:'tv-gols', html:'<b>0</b><b>0</b>'});
    const rel = el('span',{class:'tv-rel', texto:"0'"});
    tvx.append(lado(d.casaId, d.casa, 'casa'), gols, lado(d.foraId, d.fora, 'fora'), rel);
    const pe = el('div',{class:'tv-pe'});
    raiz.append(tvx, pe);
    return {el:raiz, pe,
            gols:(c, f)=>{ gols.innerHTML = `<b>${c}</b><b>${f}</b>`; },
            rel:(t, fim)=>{ rel.textContent = t; rel.classList.toggle('fim', !!fim); }};
  }

  /* `aoApitar` é do itinerário: a linha do dia só segue depois do
     apito final (régua do dono, 20/08/2026), então quem desenha a
     partida avisa quando ela acaba. */
  function widgetPartida(m, aoApitar, opcW){
    opcW = opcW || {};
    const estadio = !!opcW.estadio;
    const d = m.dados;
    /* mensagens de antes do pause: o relógio velho era só t0 corrido */
    if(d.minAcum === undefined){
      d.minAcum = Math.min(90,
        (Date.now() - (d.t0||Date.now()))/1000 * MIN_POR_SEG);
      d.t0 = Date.now();
    }
    /* o padrão é 4× em qualquer cena da partida (dono, 17/10/2026: "o
       tempo durante a partida tem que ser 4x de padrão e não 1x"; na
       arquibancada era 1× desde 10/10/2026). O botão de velocidade
       continua ali pra quem quiser mais tempo pra amenizar e provocar */
    if(!d.vel) d.vel = 4;
    const caixa = el('div',{class:'partida-live'});
    const placar = el('div',{class:'partida-placar'});
    const linha = el('div',{class:'partida-linha'});
    const btPausa = el('button',{class:'partida-bt',
      title:_t('Pausar/seguir (espaço)')});
    const btVel = el('button',{class:'partida-bt partida-vel',
      title:_t('Velocidade da partida')});
    const btPular = el('button',{class:'tv-pular', texto:_t('Pular a entrada'), title:_t('A bola rola agora')});
    btPular.onclick = ()=>{ encerrarEntrada(d, true); pintarBotoes(); };
    const trilho = el('div',{class:'partida-trilho'});
    const fill = el('i',{class:'partida-fill'});
    const meio = el('b',{class:'partida-meio'});
    const rotMin = el('span',{class:'partida-min', texto:"0'"});
    trilho.append(fill, meio);
    linha.append(btPausa, btVel, trilho, rotMin);
    const eventos = el('div',{class:'partida-eventos'});
    /* O CLIMA DO ESTÁDIO (pedido do dono, 19/08/2026): um cartão
       abaixo do placar — TRANQUILO, ESQUENTANDO, TENSO. Sobe conforme
       o jogo anda; rival de relação muito ruim na casa esquenta mais
       rápido; aliado presente segura o clima em tranquilo. TENSO abre
       a arquibancada. */
    const climaEl = el('div',{class:'partida-clima clima-0',
      texto:_t('Clima do estádio: {clima}', {clima:_t('TRANQUILO')})});

    const chance = chanceDeClima(E(), d);
    const pMin = chance.pMin;
    if(!d.clima) d.clima = {nivel:0, min:0};
    /* A TENSÃO DE 0 A 100 (pedido do dono, 10/10/2026) no lugar dos três
       degraus: ela anda minuto a minuto pela régua da pior relação
       presente (chanceDeClima), sobe com gol e com provocação deles, e o
       jogador mexe nela — Amenizar baixa, Provocar sobe. Em 100 a
       arquibancada se pega. Save de antes: começa no degrau em que estava. */
    if(typeof d.tensao !== 'number') d.tensao = [0, 50, 85][d.clima.nivel || 0] || 0;
    const ROT_CLIMA = [_t('TRANQUILO'), _t('ESQUENTANDO'), _t('TENSO')];
    const nivelDe = t => t >= 75 ? 2 : t >= 40 ? 1 : 0;
    /* a arquibancada e o placar de TV (estádio) ou o cartão antigo */
    let tv = null, barraT = null, estadoT = null, btAmenizar = null, btProvocar = null, notaT = null, cenaEl = null;
    if(estadio){
      caixa.classList.add('est-vivo');
      cenaEl = el('div',{class:'est-cena'});
      tv = placarDeTV(d);
      tv.pe.append(btPausa, btVel, btPular);
      cenaEl.appendChild(tv.el);
      const pe = el('div',{class:'est-pe'});
      const lt = el('div',{class:'est-tensao'});
      barraT = el('div',{class:'est-barra'}); barraT.appendChild(el('i'));
      estadoT = el('span',{class:'estado'});
      const bts = el('div',{class:'est-bts'});
      btAmenizar = el('button',{class:'bt'}); btProvocar = el('button',{class:'bt destaque'});
      bts.append(btAmenizar, btProvocar);
      lt.append(el('span',{class:'rot', texto:_t('Tensão')}), barraT, estadoT, bts);
      notaT = el('div',{class:'est-nota'});
      pe.append(lt, notaT, eventos);
      caixa.append(cenaEl, pe);
      caixa._cena = cenaEl;
    } else caixa.append(placar, linha, climaEl, eventos);
    const RECARGA = 5;               // minutos de jogo entre um gesto e outro
    const rivalNome = ()=>{
      const e = E(), meu = (TO.mundo.torcida(e.torcida.id) || e.torcida).clubeId;
      const o = (d.presenca || []).filter(p => p.id && p.id !== e.torcida.id &&
        ((TO.mundo.torcida(p.id) || {}).clubeId !== meu)).sort((a,b)=>TO.relacoes.nivel(e, a.id) - TO.relacoes.nivel(e, b.id))[0];
      return o ? o.nome : '';
    };
    const pintarClima = ()=>{
      d.tensao = Math.max(0, Math.min(100, d.tensao));
      d.clima.nivel = nivelDe(d.tensao);
      climaEl.className = 'partida-clima clima-' + d.clima.nivel;
      climaEl.textContent = _t('Clima do estádio: {clima}', {clima:ROT_CLIMA[d.clima.nivel]});
      if(!estadio) return;
      barraT.className = 'est-barra n' + d.clima.nivel;
      barraT.firstChild.style.width = d.tensao.toFixed(0) + '%';
      estadoT.className = 'estado n' + d.clima.nivel;
      estadoT.textContent = ROT_CLIMA[d.clima.nivel];
      const min = minutoDaPartida(d);
      const travado = !pMin || m.respondido || d.pausada || d.clima.aberto || min >= 90;
      const espera = k => Math.max(0, (d[k] || -99) + RECARGA - min);
      const rot = (b, nome, k)=>{
        const w = espera(k);
        b.innerHTML = `${nome}<small>${w ? _t("de novo em {n}'", {n:w}) : (k === 'cdAmenizar' ? _t('tensão −15') : _t('tensão +15'))}</small>`;
        b.disabled = travado || w > 0;
      };
      rot(btAmenizar, _t('Amenizar'), 'cdAmenizar');
      rot(btProvocar, _t('Provocar'), 'cdProvocar');
      notaT.textContent = chance.temAliado ? _t('Tem aliado nosso na arquibancada: ninguém se pega hoje.')
        : !pMin ? _t('Sem torcida rival na arquibancada.')
        : d.clima.brigou ? _t('A PM está no setor depois da briga: a tensão não estoura de novo.')
        : _t('Em 100 a arquibancada se pega. Amenizar segura; provocar empurra a briga pra hora que convier.');
    };
    const anotar = txt => eventos.appendChild(el('div',{class:'partida-gol tensao', texto:txt}));
    if(estadio){
      btAmenizar.onclick = ()=>{
        const min = minutoDaPartida(d);
        d.tensao -= 15; d.cdAmenizar = min;
        anotar(_t("{min}' · A diretoria segurou a nossa arquibancada.", {min}));
        pintarClima();
      };
      btProvocar.onclick = ()=>{
        const min = minutoDaPartida(d);
        d.tensao += 15; d.cdProvocar = min;
        anotar(_t("{min}' · A gente provocou a {nome}.", {min, nome:rivalNome() || _t('torcida deles')}));
        festaNaArquibancada('nos', 3);
        pintarClima();
      };
    }
    pintarClima();
    /* a festa do jogo na lista de lances (dono, 11/10/2026): o que subiu
       e quanto empurra o time */
    if((d.festas || []).length && TO.festas){
      const nomes = d.festas.map(id => (TO.festas.POR_ID[id] || {}).nome || id).join(', ');
      eventos.appendChild(el('div',{class:'partida-gol festa', texto:
        _t('A torcida montou a festa: {nomes} — Fator Torcida +{pct}%', {nomes,
           pct:Math.round(TO.festas.pctDe(d.festas) * 100)})}));
    }

    const pintarBotoes = ()=>{
      btPausa.textContent = d.pausada ? '▶' : '❚❚';
      btVel.textContent = `${d.vel||4}×`;
      btPausa.hidden = btVel.hidden = !!d.entrada; btPular.hidden = !d.entrada;
      if(TO.diaJogo.J && TO.diaJogo.J.timesDoJogo) TO.diaJogo.J.velDoJogo = d.vel;
    };
    btPausa.onclick = ()=>{ alternarPausaPartida(m); pintarBotoes(); };
    btVel.onclick   = ()=>{ alternarVelPartida(m);   pintarBotoes(); };
    pintarBotoes();

    const pintarPlacar = (gc, gf) =>{
      placar.textContent = `${d.casa} ${gc} × ${gf} ${d.fora}`;
      if(tv) tv.gols(gc, gf);
    };
    pintarPlacar(0, 0);

    let penCena = null;   /* a grade da disputa, se o jogo for pra ela */

    const tm = setInterval(()=>{
      if(!caixa.isConnected){ clearInterval(tm); return; }
      if(d.entrada) andarEntrada(d);
      const min = minutoDaPartida(d);
      /* OS PÊNALTIS SÃO PARTE DO JOGO (régua do dono, 21/08/2026):
         empatou no mata-mata, a disputa sai aqui mesmo, cobrança a
         cobrança, na mesma lista dos gols — sem tela separada. Enquanto
         a série corre o relógio fica parado em 90': a barra cheia, o
         clima congelado e o apito esperando a última cobrança. */
      const naSerie = !d.penFim && min >= 90 && !d.pausada &&
                      !!d.pen && !!(d.pen.cobrancas||[]).length;
      if(naSerie && d.penDesde == null) d.penDesde = Date.now();
      pintarBotoes();       /* o espaço muda o estado por fora do botão */
      fill.style.width = (min/90*100)+'%';
      rotMin.textContent = `${min}'`;
      if(tv) tv.rel(min >= 90 && !d.pen ? _t('FIM') : naSerie ? _t('PÊN') : d.entrada ? _t('JÁ JÁ') : `${min}'`, min >= 90 && !naSerie);
      /* revela os gols que a barra já alcançou */
      const vistos = (d.gols||[]).filter(g=>g.min <= min);
      /* conta só as linhas de gol: as da tensão moram na mesma lista */
      const golsNaLista = () => eventos.querySelectorAll('.gol-linha').length;
      while(golsNaLista() < vistos.length){
        const n = golsNaLista();
        const g = vistos[n];
        const de = g.lado==='c' ? d.casa : d.fora;
        const c2 = vistos.slice(0, n+1)
          .filter(x=>x.lado==='c').length;
        const f2 = vistos.slice(0, n+1)
          .filter(x=>x.lado==='f').length;
        eventos.appendChild(el('div',{class:'partida-gol gol-linha',
          texto:_t("{min}' · GOL do {time} — {c} × {f}", {min:g.min, time:de, c:c2, f:f2})}));
        /* o gol mexe na arquibancada: a festa de quem fez, e a tensão sobe
           — mais quando o gol é deles (só com rival presente) */
        const nosso = (g.lado === 'c') === !!d.somosCasa;
        if(!g.visto){
          g.visto = true;
          if(pMin && !m.respondido) d.tensao += nosso ? 6 : 12;
          festaNaArquibancada(nosso ? 'nos' : 'eles', 4);
          /* gol nosso com papel picado no estoque do jogo: chove de novo */
          if(nosso && palcoEmbutido && TO.diaJogo.festas) TO.diaJogo.festas.gol(TO.diaJogo.J);
          /* e quem fez o gol acende a fumaça (e os fogos, se comprou): pirotecnia3d.js */
          if(palcoEmbutido && TO.diaJogo.J) TO.diaJogo.J.golPiro = {nosso, n:((TO.diaJogo.J.golPiro || {}).n || 0) + 1};
        }
      }
      pintarPlacar(vistos.filter(x=>x.lado==='c').length,
                   vistos.filter(x=>x.lado==='f').length);

      /* A DISPUTA DE PÊNALTIS, NO PLACAR (régua do dono, 22/08/2026):
         não é linha de texto por cobrança — é a grade de bolas
         enchendo, uma por vez, com o placar da série subindo do lado.
         QUEM CONTA É A MENSAGEM, e não este nó: o feed repinta a
         qualquer momento, e uma contagem presa no fechamento morria
         junto com o cartão trocado. Com `penDesde` guardado no estado,
         o cartão novo nasce com a grade já pintada até onde estava. */
      if(d.pen && d.penDesde != null){
        const cb = d.pen.cobrancas || [];
        const passou = Math.floor((Date.now() - d.penDesde) / PEN_PASSO);
        d.penAte = Math.min(cb.length, Math.max(0, passou));
        if(!eventos.querySelector('.pen-abre'))
          eventos.appendChild(el('div',{class:'partida-gol pen pen-abre',
            texto:_t('Fim do tempo normal — vai pros pênaltis.')}));
        if(!penCena){
          penCena = cenaDePenaltis(d);
          caixa.insertBefore(penCena, eventos);
        }
        penCena.pintar(d.penAte);
        if(d.penAte >= cb.length && passou > cb.length) d.penFim = true;
        if(d.penFim) penCena.fim();
      }
      /* a tensão anda minuto a minuto, junto com a barra */
      if(!d.pausada && !m.respondido && !naSerie){
        while(d.clima.min < min){
          d.clima.min++;
          if(!pMin) continue;
          d.tensao += pMin * 45 * (0.5 + U.rng());
          /* a torcida deles também provoca */
          if(U.rng() < pMin * 1.5){
            d.tensao += 8;
            if(estadio){ anotar(_t("{min}' · A {nome} provocou a gente.", {min:d.clima.min, nome:rivalNome() || _t('torcida deles')}));
                         festaNaArquibancada('eles', 3); }
          }
          /* depois da briga a PM fica no setor: não estoura de novo */
          if(d.clima.brigou) d.tensao = Math.min(d.tensao, 90);
        }
        d.clima.min = Math.max(d.clima.min, min);
        if(d.clima.brigou) d.tensao = Math.min(d.tensao, 90);
        pintarClima();
        /* UMA BRIGA DE ARQUIBANCADA POR JOGO: depois da primeira a PM
           fica no setor, o clima cai pra "esquentando" e não sobe de
           novo — sem esta trava a mesma partida abriria a cena a cada
           vez que o dado batesse em tenso outra vez. */
        if(d.tensao >= 100 && !d.clima.aberto && !d.clima.brigou){
          d.clima.aberto = true;
          /* O CLIMA TENSO PAUSA O RELÓGIO (régua do dono, 20/08/2026).
             A partida NÃO acaba aqui: ela espera a briga terminar e
             volta a correr de onde parou. O relógio pausa pela mesma
             porta do botão de pausa, então minuto nenhum se perde. */
          pontoDeControle(d);
          d.pausada = true;
          eventos.appendChild(el('div',{class:'partida-gol',
            texto:_t("{min}' · A arquibancada se pegou — o jogo espera.", {min})}));
          /* NA CIDADE EM 3D A INVASÃO É DA NOSSA TORCIDA, E É ESCOLHA
             (o dono, 28/09/2026: "A invasão deve ser controlável pela
             torcida do jogador somente"): com caminho até o setor rival
             (dia3d.js), o clima tenso pergunta se ela vai e por onde — e
             ela pode ficar no lugar */
          const D3 = TO.jogo3d && TO.jogo3d.dia;
          const vias = D3 && D3.ativo ? D3.viasDaInvasao(true) : null;
          setTimeout(()=>comEscolhaDeBriga((sim, via)=>{
            if(sim === null){
              /* ficou no lugar: a PM acalma a arquibancada e a bola volta */
              d.clima.nivel = 1; d.clima.aberto = false; d.clima.brigou = true;
              pontoDeControle(d); d.pausada = false; pintarClima();
              return;
            }
            simularProxima = sim;
            abrirBrigaNoEstadio(m, ()=>{
            /* de volta da briga: a PM baixa o clima e a bola volta a
               rolar. Sem baixar, o gatilho reabriria a cena no quadro
               seguinte. */
              d.clima.nivel = 1; d.clima.aberto = false; d.clima.brigou = true;
              d.tensao = 55;
              pontoDeControle(d);
              d.pausada = false;
              pintarClima();
              /* a arquibancada volta pro cartão, com a PM no setor */
              if(estadio && cenaEl && cenaEl.isConnected) montarArquibancada(m, cenaEl);
            }, via);
          }, vias && vias.length ? vias : null, !!(D3 && D3.ativo), _t('O clima ficou tenso na arquibancada, vamos ter que reagir.')), 1100);
          return;
        }
      }
      /* PARTIDA PAUSADA NÃO APITA: com a arquibancada aberta o relógio
         está parado, e o apito final tem de esperar a briga acabar */
      if(min >= 90 && !d.pausada && !naSerie){
        clearInterval(tm);
        fecharPartida();
      }
      function fecharPartida(){
        setTimeout(()=>{
          const e = E();
          TO.feed.encerrarPartida(e, m.id);
          TO.estado.salvar();
          if(aoApitar) aoApitar();
          else {
            atualizarFeed();
            pintarTopo();
            if(!TO.feed.travado(e)) retomarTempo('decisao');
          }
        }, 600);
      }
    }, 250);
    return caixa;
  }

  /* o compasso da disputa dentro da partida */
  const PEN_PASSO = 850;   // ms entre uma cobrança e a próxima

  /* =======================================================
     A GRADE DA DISPUTA (régua do dono, 22/08/2026): a disputa
     não abre tela nenhuma — ela mora dentro do cartão da
     partida ao vivo, logo abaixo do placar. Duas fileiras de
     bolas, uma por cobrança, enchendo de verde quem converteu
     e riscando de vermelho quem perdeu, com o placar da série
     subindo em cima. Tudo desenhado a partir do estado da
     mensagem, pra que o cartão trocado num repinte nasça com
     a grade em dia.
     ======================================================= */
  function cenaDePenaltis(d){
    const cb = (d.pen && d.pen.cobrancas) || [];
    const cena = el('div',{class:'partida-pen'});
    cena.appendChild(el('div',{class:'pen-onde', texto:_t('disputa de pênaltis')}));

    const placar = el('div',{class:'pen-placar'});
    const grade  = el('div',{class:'pen-grade'});
    const recado = el('div',{class:'pen-recado', texto:_t('Vai bater…')});

    /* AS DUAS FILEIRAS TÊM AS MESMAS VAGAS (correção do dono,
       24/08/2026): uma bolinha por cobrança REAL entregava o fim antes
       da primeira batida — 5 vagas de um lado e 4 do outro só existem
       quando a série acabou no 5º do primeiro. As vagas agora são
       iguais (5, ou mais se a série alongou) e a que ninguém usou
       fica vazia: não precisou bater. */
    const vagas = Math.max(5,
      cb.filter(k=>k.lado==='c').length,
      cb.filter(k=>k.lado==='f').length);
    const fileira = lado => {
      const l = el('div',{class:'pen-lado'});
      l.appendChild(el('span',{class:'pen-time',
        texto: lado === 'c' ? d.casa : d.fora}));
      const bolas = el('div',{class:'pen-bolas'});
      for(let k=0;k<vagas;k++)
        bolas.appendChild(el('i',{class:'pen-bola'}));
      l.appendChild(bolas);
      return l;
    };
    const lc = fileira('c'), lf = fileira('f');
    grade.append(lc, lf);

    let gc = 0, gf = 0, feitas = 0;
    const contados = {c:0, f:0};
    const pintarSerie = ()=>{
      placar.innerHTML =
        `<span class="t">${d.casa}</span><b>${gc}</b>`+
        `<b>${gf}</b><span class="t">${d.fora}</span>`;
    };
    pintarSerie();
    cena.append(placar, grade, recado);

    /* pintar(n) é IDEMPOTENTE: só mexe no que ainda falta, então dá
       pra chamar a cada quadro do relógio sem repintar a grade
       inteira — e sem matar a animação da bola que acabou de cair */
    cena.pintar = n => {
      while(feitas < Math.min(n, cb.length)){
        const k = cb[feitas++];
        const bolas = (k.lado === 'c' ? lc : lf).querySelectorAll('.pen-bola');
        const b = bolas[contados[k.lado]++];
        if(b) b.className = 'pen-bola ' + (k.marcou ? 'fez' : 'errou');
        if(k.marcou){ if(k.lado === 'c') gc++; else gf++; }
        pintarSerie();
        const quem = k.lado === 'c' ? d.casa : d.fora;
        recado.textContent = k.marcou ? _t('{time} — na rede!', {time:quem})
                                      : _t('{time} — perdeu!', {time:quem});
        recado.className = 'pen-recado ' + (k.marcou ? 'fez' : 'errou');
      }
    };
    cena.fim = ()=>{
      cena.pintar(cb.length);
      const venc = d.pen.c > d.pen.f ? d.casa : d.fora;
      const alto = Math.max(d.pen.c, d.pen.f);
      const baixo = Math.min(d.pen.c, d.pen.f);
      recado.textContent = _t('{time} passa nos pênaltis, por {alto} a {baixo}.', {time:venc, alto, baixo});
      recado.className = 'pen-recado fim';
    };
    return cena;
  }

  /* =======================================================
     O CLIMA FICOU TENSO: A ARQUIBANCADA SE PEGA
     (pedido do dono, 19/08/2026). A partida fecha no placar já
     simulado e a cena do estádio da capacidade abre com TODAS
     as torcidas presentes, cada uma no seu SETOR: 1º escalão é
     a maior torcida do clube na praça, 2º a seguinte, e assim
     vai — e isso vira quando uma passa a outra. Os efetivos
     são os da linha de presença da mensagem. O fecho usa a
     tabela do dono (fecharEstadio, em acoes.js).
     ======================================================= */
  /* quem espera a briga da arquibancada acabar pra voltar a correr */
  let voltarDaArquibancada = null;

  const SETORES_ESTADIO = {
    'estadio-10': {mandante:3, visitante:2},
    'estadio-20': {mandante:3, visitante:3},
    'estadio-40': {mandante:2, visitante:3}
  };
  for(const id in (TO.dados.estadiosLowPoly || {})) SETORES_ESTADIO[id] = TO.dados.estadiosLowPoly[id].setores || {mandante:3, visitante:3};
  function abrirBrigaNoEstadio(m, aoVoltar, via3d){
    const e = E();
    const d = m && m.dados;
    /* A BRIGA É AGENDADA COM 1,1 s DE ATRASO — o tempo do aviso "a
       arquibancada se pegou" aparecer. Nesse intervalo a partida pode
       ter acabado por outro caminho (fim de jogo, save carregado,
       feed limpo): mensagem já respondida não abre cena nenhuma. */
    if(!e || !d || m.respondido) return;
    /* a arquibancada do cartão devolve o palco pra tela cheia (10/10/2026) */
    pararArquibancada();
    /* A PARTIDA NÃO ACABA AQUI (régua do dono, 20/08/2026): antes ela
       era encerrada no primeiro soco da arquibancada e o placar
       congelava aos 63'. Agora ela está PAUSADA — quem apita é o
       relógio, aos 90. */
    m.consequencia = (m.consequencia || '') +
      ' ' + _t('O clima azedou e a arquibancada se pegou.');
    /* A ARQUIBANCADA TAMBÉM É BAIRRO (02/10/2026): o do estádio, e a
       briga mexe na barra dele */
    const rivalDaBriga = ((d.presenca || []).filter(p => p.id && p.casa !== !!d.somosCasa).sort((a, b) => b.n - a.n)[0] || {}).id;
    const pvA = rivalDaBriga && TO.feed.previaDaBriga ? TO.feed.previaDaBriga(e, {torcidaId:rivalDaBriga, atacamos:true,
      local:{cena:cenaDoEstadio(e, d), bairro:'', cidade:d.mapa || null, estadio:d.estadio || null}}) : null;
    if(pvA && pvA.onde) m.consequencia += ' ' + _t('Bairro: {bairro}.', {bairro:pvA.onde}) + (pvA.linha ? ' ' + pvA.linha + '.' : '');
    /* quem ficou quieto entra na consequência mais abaixo, depois de
       a gente saber quem é aliado de quem */
    /* quem abre a arquibancada pausa a partida — vale pra quem chega
       pelo relógio do widget e pra quem chama esta função direto */
    if(!d.pausada){ pontoDeControle(d); d.pausada = true; }
    voltarDaArquibancada = aoVoltar || null;
    const pres = (d.presenca || []).filter(p => p.id);
    const nossos = pres.filter(p => p.casa === !!d.somosCasa)
      .sort((a,b) => b.n - a.n);
    /* o maior rival presente é o alvo, antes da maior torcida (dono,
       08/09/2026); entre iguais, a maior */
    const mr = p => TO.relacoes.ehMaiorRival(e, e.torcida.id, p.id) ? 1 : 0;
    let deles = pres.filter(p => p.casa !== !!d.somosCasa)
      .sort((a,b) => mr(b) - mr(a) || b.n - a.n);
    /* A INVASÃO EM 3D (o jogo 3D, dia3d.js: "A invasão deve ser
       controlável pela torcida do jogador somente"): quem vai é SÓ a
       nossa torcida, e o alvo é a rival do outro lado do isolamento no
       caminho escolhido — a briga (e a conta dela) é contra essa */
    const inv3d = via3d && via3d.rival ? deles.find(p => p.id === via3d.rival) : null;
    if(inv3d){
      deles = [inv3d];
      nossos.splice(0, nossos.length, ...nossos.filter(p => p.id === e.torcida.id));
    }
    if(!deles.length || !nossos.some(p => p.id === e.torcida.id)){
      /* sem rival na casa (ou nós nem fomos): nada abre, e a bola
         volta a rolar na hora */
      voltarDaArquibancada = null;
      if(aoVoltar) aoVoltar();
      TO.estado.salvar(); atualizarFeed();
      if(!TO.feed.travado(e)) retomarTempo('decisao');
      return;
    }
    /* NO ESTÁDIO EM QUE NÃO SE BRIGA DENTRO (`soFora`), a briga da arquibancada abre na rua: nos arredores de verdade dele,
       se ele tiver, ou nos arredores padrão. A marca vem dos arredores de verdade (o Independência) ou da ficha do próprio
       estádio (dono, 16/11/2026, a Arena Pantanal: "é impossível brigar na arquibancada, só nos arredores, porque um setor
       não se conecta ao outro"). */
    const dentro = cenaDoEstadio(e, d), fora = (TO.dados.arredoresReais || {})[dentro] || (TO.dados.arredoresReais || {})[String(dentro).split('@')[0]];
    const soFora = !!((fora && fora.soFora) || ((TO.dados.estadiosLowPoly || {})[dentro] || {}).soFora);
    const local = soFora ? 'arredores' : dentro;
    /* (três bondes de cada lado também na rua: a terceira torcida visitante não se junta mais à segunda — dono, 17/11/2026, o
       Ceará no Castelão: "a torcida do ceará spawna com as torcidas misturadas, isso não pode acontecer") */
    const setores = soFora ? {mandante:3, visitante:3} : (SETORES_ESTADIO[local] || {mandante:3, visitante:3});
    const nossoLado = d.somosCasa ? 'mandante' : 'visitante';
    const outroLado = d.somosCasa ? 'visitante' : 'mandante';
    /* mais torcidas que setores: as menores se juntam no último */
    const compacta = (lista, teto)=>{
      const fica = lista.slice(0, Math.max(1, teto)).map(p=>Object.assign({}, p));
      for(const extra of lista.slice(Math.max(1, teto)))
        fica[fica.length-1].n += extra.n;
      return fica;
    };
    /* =====================================================
       ALIADA NÃO DESCE (régua do dono, 20/08/2026)

       A arquibancada esquentou e a gente vai pra cima do rival.
       Outra torcida do NOSSO clube que seja aliada de verdade
       de quem está do outro lado não entra: Fortaleza × Flamengo,
       a TUF cai em cima da Jovem Fla e a Jovem Garra Tricolor,
       aliada da Jovem Fla, fica quieta na cadeira dela.

       Vale só pras OUTRAS: a nossa torcida vai porque o jogador
       mandou ir. E o teste é contra a torcida que a gente vai
       enfrentar — a maior do outro lado —, não contra qualquer
       uma que esteja no estádio.
       ===================================================== */
    const alvo = deles[0];
    const quietas = [];
    const desce = p =>{
      if(p.id === e.torcida.id || !alvo) return true;
      const r = TO.relacoes.relacaoDelas(e, p.id, alvo.id);
      if(r < TO.relacoes.ALIADO) return true;
      quietas.push({nome:p.nome, de:alvo.nome, relacao:Math.round(r)});
      return false;
    };
    const nossosVao = inv3d ? nossos : nossos.filter(desce);
    /* se TODA a nossa ala for aliada deles, a nossa desce sozinha */
    const nossosSet = compacta(nossosVao.length ? nossosVao
      : nossos.filter(p => p.id === e.torcida.id), setores[nossoLado]);
    const delesSet  = compacta(deles,  setores[outroLado]);
    const bondeDe = (p, lado)=>{
      const o = TO.mundo.torcida(p.id) || {nome:p.nome};
      const c = TO.mundo.coresDaTorcida(o);
      return {lado, n:p.n, nossa: p.id === e.torcida.id, id:p.id,
              nome:o.nome || p.nome, cor:c.cor, cor2:c.cor2, cor3:c.cor3,
              sigla:TO.mundo.siglaTorcida(o),
              perfil: p.id === e.torcida.id ? null : perfilDe(p.id)};
    };
    const bondes = [...nossosSet.map(p => bondeDe(p, nossoLado)),
                    ...delesSet.map(p => bondeDe(p, outroLado))];
    if(quietas.length){
      const q = quietas.map(x=>x.nome);
      /* o jogo trata toda torcida como feminina — "A Leões da TUF caiu
         em cima da gente" —, então aqui é "da", sem exceção */
      m.consequencia += ' ' + _tn(q.length,
        '{nomes} ficou na cadeira: é aliada da {de}.',
        '{nomes} ficaram na cadeira: são aliadas da {de}.',
        {nomes:q.join(` ${_t('e')} `), de:quietas[0].de});
    }
    const minha = nossosSet.find(p => p.id === e.torcida.id) || {n:10};
    /* as subsedes que vieram pro jogo entram na escalação (12/10/2026) */
    const aptos = TO.planejamento.aptosDoJogo(e, d.mapa || e.torcida.mapa)
      .sort((a,b)=>(b.forca+b.defesa)-(a.forca+a.defesa))
      .slice(0, Math.max(2, Math.round(minha.n)));
    const nosT = nossosSet.reduce((s,p)=>s+p.n, 0);
    const delesT = delesSet.reduce((s,p)=>s+p.n, 0);
    const rivalTop = delesSet[0];
    $('telaDiaJogo').classList.remove('oculto');
    document.body.classList.add('em-cena');
    TO.estado.bloquear(true);
    pararTudo('cena');
    abrirPalco({
      canvas: $('djPrincipal'),
      config:{escalacao:aptos, intencao:'atacar', paz:false, setores:true,
              bondes, efetivoRival: delesT, local, estadioLP: soFora ? dentro : null,
              /* o caminho da invasão em 3D (vida3d.js monta o palco nele) */
              invasao3d: inv3d ? {via: via3d.via, rival: inv3d.id} : null,
              /* no estádio todo mundo estende faixa (dono, 09/09/2026) */
              faixaDefensor:'ambos', rivalId: rivalTop.id,
              /* a hora da bola, a mesma do jogo assistido: a luz não muda pra quem desce pra briga e volta (29/12/2026) */
              horaIni: horaDaPartida(e),
              perfilRival: perfilDe(rivalTop.id)},
      aoTerminar: res => fecharDiaDeJogo(res, null,
        {acao:'estadio', alvo:{torcidaId: rivalTop.id,
          nome:(TO.mundo.torcida(rivalTop.id)||{}).nome || rivalTop.nome,
          nossos:nosT, deles:delesT, efetivo:delesT, cena:local,
          mapa:d.mapa || null, estadio:d.estadio || null}})
    });
    TO.estado.salvar();
    atualizarFeed();
  }


  /* =======================================================
     O ITINERÁRIO DO DIA DE JOGO (régua do dono, 20/08/2026)

     O dia inteiro numa linha vertical, de baixo pra cima. Cada
     bolinha é uma parada; ao chegar nela pode aparecer o recado
     do lado — a nossa investida (a que o PLANEJAMENTO marcou,
     que continua sendo decidido antes do dia), o ataque que a
     gente sofre, ou nada.

     A linha anda sozinha e só para em dois lugares: parada com
     recado, que espera resposta, e o jogo, que segura o dia até
     o apito final. Parada em que não aconteceu nada não fala:
     a bolinha acende, apaga e a linha segue.

     As cenas são as MESMAS do jogo, abertas pelas mesmas
     funções — o itinerário não inventa briga nem consequência,
     só ordena o dia e chama quem já existe.
     ======================================================= */
  function abrirItinerario(msg){
    const e = E();
    const it = TO.itinerario.montar(e, msg);
    if(!it) return false;
    ITN = {it, msg, e, ponto:-1, travado:false, timer:null, esperando:null,
           /* O EFETIVO ANDA COM A LINHA (régua do dono, 20/08/2026): a
              caravana parte com o que tem e cada baixa some do número
              que chega no próximo ponto. Vale pros dois lados. */
           nos: it.efetivo.nos, eles: it.efetivo.eles,
           /* A ESCOLTA DA ALIADA (régua do dono, 08/09/2026): 10 dela
              entram na chegada à cidade e ficam quando a caravana sai.
              `escolta.n` é o que sobrou deles; as baixas de uma briga
              na cidade saem primeiro da escolta. */
           escolta: it.escolta ? {aliado:it.escolta.aliado, nome:it.escolta.nome,
                                  n:it.escolta.n} : null};

    /* o estádio em 3D já vai sendo montado, enquanto o dia passa: a partida abre sem espera (estadio3d.js) */
    /* (e antes dele a chegada, que vem primeiro no dia; só no computador sem placa: briga3d.js, `adiantarCena`) */
    try{ const J3 = TO.jogo3d, E3 = J3 && J3.estadio3d, id = cenaDoEstadio(e, msg && msg.dados), rua = J3 && J3.adiantarChegada && J3.adiantarChegada(id),
           dentro = () => { if(E3 && E3.adiantar) E3.adiantar(id); }; if(rua) rua.then(dentro, dentro); else dentro(); }catch(_){}
    /* A LINHA MORA NA MENSAGEM (correção do dono, 20/08/2026): a tela
       cheia saiu. O nó é montado UMA vez e guardado em `ITN.raiz`; o
       cartão do feed só o adota a cada repintura, então o estado, os
       cartões abertos e o widget da partida sobrevivem inteiros —
       appendChild de um nó que já existe move, não recria.

       UMA LINHA SÓ (pedido do dono, 08/09/2026): a trilha de paradas
       de baixo pra cima saiu. O que fica é a parada de AGORA, numa
       linha que se atualiza conforme o dia passa: o símbolo do lugar à
       esquerda (ônibus na estrada, cidade na concentração e na pista,
       estádio nos arredores e no jogo), a hora, o nome e o efetivo.
       Os recados e a partida abrem embaixo dela. */
    const raiz = el('div',{class:'itn-mini'});
    const linha = el('div',{class:'itn-linha'});
    const ic = el('div',{class:'itn-ic'});
    const hora = el('div',{class:'itn-hora'});
    const corpo = el('div',{class:'itn-corpo'});
    const nome = el('div',{class:'itn-nome', texto:_t('Dia de jogo')});
    const estado = el('div',{class:'estado', texto:_t('o dia ainda não começou')});
    /* A LINHA ENXUTA (pedido do dono, 10/10/2026): só o nome da fase
       e a hora. O estado ("passando · volta do estádio") repetia o
       nome e saiu da tela — `estado` segue vivo fora do DOM pra quem
       ainda escreve nele; o lugar, o rótulo do dia e os pontinhos
       saíram; o efetivo só aparece quando muda ou ao tocar na linha. */
    corpo.append(nome);
    const conta = el('div',{class:'itn-efetivo'});
    linha.append(ic, hora, corpo, conta);
    linha.addEventListener('click', ()=> linha.classList.toggle('ver-efetivo'));
    raiz.appendChild(linha);
    /* O PALCO DO DIA (pedido do dono, 10/10/2026): o mapa da caravana,
       com o ônibus e o balão das hostilidades; na hora do jogo o mesmo
       espaço vira a arquibancada (itnPartida) e volta a ser mapa na
       volta pra casa */
    const palco = el('div',{class:'itn-palco'});
    const mapa = TO.mapaCaravana ? TO.mapaCaravana.criar({rota:it.rota, destino:it.destino}) : null;
    if(mapa) palco.appendChild(mapa.el);
    /* o passo dois: a planta da praça do jogo, do ponto de partida ao estádio */
    const cidade = TO.mapaCaravana && it.trajeto ? TO.mapaCaravana.criarTrecho(it.trajeto) : null;
    if(cidade){ palco.appendChild(cidade.el); cidade.el.hidden = !!(mapa && it.viaja); }
    if(mapa && cidade && !it.viaja) mapa.el.hidden = true;
    raiz.appendChild(palco);
    const recados = el('div',{class:'itn-recados'});
    raiz.appendChild(recados);

    /* UMA NOTÍCIA POR DIA DE JOGO (pedido do dono, 08/09/2026): as
       brigas da linha entram num lote, e a notícia sai no fim do dia */
    TO.feed.abrirLote(e);
    ITN.raiz = raiz; ITN.linha = linha; ITN.ic = ic; ITN.hora = hora;
    ITN.nome = nome; ITN.estado = estado; ITN.conta = conta;
    ITN.recados = recados; ITN.palco = palco; ITN.mapa = mapa; ITN.cidade = cidade;

    /* O DIA DE JOGO TOMA A TELA (o jogo 2D, 13/11/2026): com a linha no ar o
       portal abre espaço pro cartão do dia — o mapa, a arquibancada e os
       cartões da linha em tamanho de palco (portal.css, `dia-de-jogo`) */
    document.body.classList.add('dia-de-jogo');
    /* o cartão do feed é quem hospeda: repinta pra ele adotar a linha */
    atualizarFeed();
    /* a linha do dia no alto da coluna (o texto do recado já foi lido) */
    requestAnimationFrame(()=>{ if(ITN && ITN.raiz && ITN.raiz.isConnected && ITN.raiz.scrollIntoView) ITN.raiz.scrollIntoView({block:'start'}); });
    pararTudo('itinerario');
    itnPintar();
    itnContar();
    /* O DIA EM 3D (o jogo 3D, 28/09/2026: "Vamos ligar o dia de jogo com
       arquibancada e invasão no cenário 3d"): com a cidade em 3D, o dia
       monta nela — a praça do jogo, os bondes, a PM, a arquibancada — e
       a linha só anda quando ele está pronto (fora de casa, depois de o
       jogador dizer onde a caravana desce). Sem cidade pro jogo, a linha
       anda como sempre */
    const D3 = TO.jogo3d && TO.jogo3d.dia;
    const pronto = D3 ? D3.abrir({it, msg}) : null;
    if(pronto && pronto.then){
      ITN.travado = true;
      itnDizer(_t('montando o dia na cidade'), true);
      const este = ITN;
      const seguir = ()=>{ if(ITN !== este) return; ITN.travado = false; itnAgenda(400); };
      pronto.then(seguir, seguir);
      return true;
    }
    ITN.timer = setTimeout(itnProximo, 700 / (TO.diaJogo.ponte.velocidade || 1));
    return true;
  }

  /* A HORA DA LINHA É A DA CIDADE (o dono, 28/09/2026: "corrija a hora do
     itinerário pra bater com o 3D"): com o dia de jogo em 3D (dia3d.js),
     cada fase do dia do jogo marca a hora em que a cidade faz ela — a
     concentração, a bola rolando, o apito final. `h`: segundos do dia de
     cada fase ({ida, jogo, volta}); as da estrada (véspera, volta no dia
     seguinte) ficam como estão */
  function itnHorasDaCidade(h){
    if(!ITN || !h) return;
    const hhmm = TO.itinerario.hhmm;
    for(const p of ITN.it.paradas){
      const seg = p.id === 'ida' ? h.ida : p.jogo ? h.jogo : p.id === 'volta' ? h.volta : null;
      if(seg == null || (p.dia || 0) !== 0) continue;
      /* (o minuto cortado, como o relógio da cidade mostra) */
      p.min = Math.floor(seg / 60 + 1e-6); p.hora = hhmm(p.min);
    }
    for(const b of (ITN.pontos ? ITN.pontos.children : [])){
      const q = ITN.it.paradas[+b.dataset.i];
      if(q) b.title = `${q.hora} · ${q.nome}`;
    }
    itnPintar();
  }
  /* a linha em números (o painel do dia do jogo 3D desenha ela enxuta,
     numa faixa, no lugar do balão) */
  function itnResumo(){
    if(!ITN || ITN.e !== E()) return null;
    const ef = ITN.it.efetivo || {};
    return {ponto: ITN.ponto, dias: ITN.it.dias, travado: ITN.travado,
            paradas: ITN.it.paradas.map(p=>({id:p.id, nome:p.nome, hora:p.hora, dia:p.dia||0,
                                              jogo:!!p.jogo, brigou:!!p.brigou,
                                              rotDia: ITN.rotDia && ITN.rotDia[p.dia] ? ITN.rotDia[p.dia].split(' · ')[0] : ''})),
            nos: ITN.nos, eles: ITN.eles, nomeDeles: ef.nomeDeles || '', temDeles: !!ef.eles,
            escolta: itnEscoltaAtiva(), nomeEscolta: ITN.escolta ? ITN.escolta.nome : '',
            estado: ITN.estado ? ITN.estado.textContent : ''};
  }

  /* o cartão da mensagem chama isto: se a linha é desta mensagem, ela
     vem pra cá inteira, com estado e tudo */
  function itnNaMensagem(m){
    if(daLinha(m)) return ITN.raiz;
    return itnProntos.get(m) || null;
  }

  /* o símbolo do lugar: estrada é ônibus, concentração e pista são a
     cidade, arredores e o jogo são o estádio */
  function itnSimbolo(p){
    if(!p) return 'estadio';
    if(p.simbolo) return p.simbolo;
    if(p.cidade) return 'onibus';
    if(/^(concentracao|pista)/.test(p.id)) return 'cidade';
    return 'estadio';
  }
  function itnDizer(txt, trava){
    if(!ITN) return;
    ITN.estado.textContent = txt;
    ITN.estado.classList.toggle('travado', !!trava);
  }

  /* a escolta da aliada só anda com a gente nas paradas da cidade */
  function itnEscoltaAtiva(){
    if(!ITN || !ITN.escolta || ITN.escolta.n <= 0) return 0;
    const p = ITN.it.paradas[ITN.ponto];
    if(p && p.comEscolta) return ITN.escolta.n;
    /* ocorrido na cidade deles dentro da fase da caravana: a escolta
       está junto (a partir da chegada) */
    /* ESTAR NA CIDADE É O QUE VALE (dono, 13/10/2026: "sinto falta deles
       com a gente na rota da cidade"): as fases da linha nasceram com
       `comEscolta:false`, e o ocorrido da concentração e da pista não
       carrega `cidade` — só o da entrada da praça carregava. A escolta
       sumia justo onde ela mais vale. Agora conta o mapa da cidade
       aberto e qualquer ocorrido da praça do jogo. */
    if(ITN.naCidade) return ITN.escolta.n;
    const ev = ITN.esperando && ITN.esperando.ev;
    return (ev && ev.naCidade) ? ITN.escolta.n : 0;
  }
  /* o número que a linha carrega: o nosso bonde e o deles */
  function itnContar(){
    if(!ITN || !ITN.conta) return;
    const nome = ITN.it.efetivo.nomeDeles;
    const esc = itnEscoltaAtiva();
    /* o número pisca quando muda e some de novo */
    const chave = `${ITN.nos}|${esc}|${ITN.eles}`;
    if(chave !== ITN.contaChave){
      ITN.contaChave = chave;
      ITN.linha.classList.add('efetivo-mudou');
      clearTimeout(ITN.contaTimer);
      ITN.contaTimer = setTimeout(()=> ITN && ITN.linha.classList.remove('efetivo-mudou'), 3500);
    }
    ITN.conta.innerHTML =
      _tn(ITN.nos, '<b>{n}</b> nosso', '<b>{n}</b> nossos') +
      (esc ? ` <span class="escolta">${_t('+ <b>{n}</b> da {nome}', {n:esc, nome:ITN.escolta.nome})}</span>` : '') +
      /* zerado continua aparecendo: sumir com a linha esconderia
         justamente a informação de que não sobrou ninguém deles */
      (ITN.it.efetivo.eles ? ' · ' + _t('<b>{n}</b> da {nome}', {n:ITN.eles, nome}) : '');
  }
  /* a linha só tem um número, o da barra: o efetivo anda com ela */
  function itnMarcarEfetivo(){ itnContar(); }
  /* A IDA SE DECIDE NO DIA (o jogo 3D, 07/10/2026): o jogo em casa (o
     recado da partida pergunta) e o jogo fora numa cidade com mapa em 3D
     (a pergunta é na chegada da caravana) não têm ataque no planejamento —
     quem ataca é o jogador, na ida. Campo neutro e cidade sem mapa seguem
     com o planejamento de antes */
  /* (13/11/2026, o dono: "num jogo Fortaleza × CRB [...] não dá pra atacar a
     Comando Alvirrubro mesmo ela sendo rival, corrija pra dar certo
     atacar"): a ida voltou a andar sozinha (etapa 2), e sem o ataque no
     planejamento não sobrava jeito de marcar a rival do jogo. O ataque é
     de novo do planejamento, em casa e fora; no dia, a cidade em 3D leva o
     bonde até o ponto marcado e a briga abre lá (dia3d.js) */
  /* A BAIXA DE UMA BRIGA FORA DAS PARADAS (a ida jogada do jogo 3D,
     dia3d.js: o presidente partiu pra cima de um bonde rival no caminho):
     quem caiu ou foi preso sai do número da linha, como na briga de uma
     parada — a escolta da aliada primeiro; do outro lado, só se a rival é
     a torcida que a linha conta */
  function itnBaixa(nos, rivalId, deles){
    if(!ITN) return;
    let sobra = Math.max(0, Math.round(nos || 0));
    if(itnEscoltaAtiva()){ const k = Math.min(ITN.escolta.n, sobra); ITN.escolta.n -= k; sobra -= k; }
    ITN.nos = Math.max(0, ITN.nos - sobra);
    const R = rivalId && TO.mundo.torcida(rivalId), ef = ITN.it.efetivo || {};
    const d = Math.max(0, Math.round(deles || 0));
    if(R && ef.eles && R.nome === ef.nomeDeles) ITN.eles = Math.max(0, ITN.eles - d);
    /* (o livro de quem sobrou, se a linha já abriu uma briga com elas) */
    if(ITN.resta){
      const nosId = E().torcida.id;
      if(ITN.resta[nosId] != null) ITN.resta[nosId] = Math.max(0, ITN.resta[nosId] - Math.max(0, Math.round(nos || 0)));
      if(rivalId && ITN.resta[rivalId] != null) ITN.resta[rivalId] = Math.max(0, ITN.resta[rivalId] - d);
    }
    itnContar();
  }

  /* a linha vira a parada de agora: símbolo, hora, nome e o ponto aceso */
  function itnPintar(){
    if(!ITN) return;
    const p = ITN.it.paradas[ITN.ponto];
    const simb = itnSimbolo(p);
    ITN.ic.innerHTML = IC.get(simb);
    ITN.linha.dataset.lugar = simb;
    ITN.linha.classList.toggle('dojogo', !!(p && p.jogo));
    ITN.linha.classList.toggle('estrada', !!(p && p.cidade));
    if(p){
      ITN.hora.textContent = p.hora;
      ITN.nome.textContent = p.nome;
      /* o lugar fica no toque longo do nome, não na linha */
      ITN.nome.title = p.lugar || '';
    }
  }

  /* o 2× do feed vale na linha do dia também (dono, 08/09/2026) */
  const velTempo = () => TO.diaJogo.ponte.velocidade || 1;
  function itnAgenda(ms){
    if(!ITN) return;
    clearTimeout(ITN.timer);
    ITN.timer = setTimeout(itnProximo, (ms || 1400) / velTempo());
  }

  /* O OCORRIDO SOME DA TELA quando a linha segue (pedido do dono,
     08/09/2026): o cartão do recado — emboscada, ataque sofrido,
     investida — fica enquanto a ação dele está de pé (botões, cena,
     saldo) e sai quando a linha chega na parada seguinte. As notícias e
     as consequências já saíram pelas portas de sempre (Futebol e
     Porrada, prestígio, feridos); o cartão era só o pedido de decisão.
     A partida fica: o placar é o registro do dia. */
  function itnLimparOcorridos(){
    if(!ITN || !ITN.recados) return;
    for(const c of [...ITN.recados.querySelectorAll('.itn-cartao')]) c.remove();
    if(ITN.mapa) ITN.mapa.fecharBalao();
    if(ITN.cidade) ITN.cidade.fecharBalao();
  }
  /* o palco volta a ser o mapa: a arquibancada sai, e o placar e os gols
     ficam embaixo dele como registro do jogo */
  function itnMostrarMapa(){
    if(!ITN || !ITN.palco) return;
    const est = ITN.palco.querySelector('.est-vivo');
    if(est){
      pararArquibancada();
      const fim = el('div',{class:'itn-final'});
      const tv = est.querySelector('.tv-placar-tv'), evs = est.querySelector('.partida-eventos');
      if(tv) fim.appendChild(tv);
      if(evs) fim.appendChild(evs);
      est.remove();
      ITN.palco.after(fim);
    }
    itnMostrarEtapa(ITN.cidade ? 'cidade' : 'brasil');
  }

  function itnProximo(){
    if(!ITN || ITN.travado) return;
    /* A CARAVANA AINDA NA ESTRADA (o jogo 3D, dia3d.js: a viagem da ida ou
       da volta na rodovia): a linha só segue quando o ônibus chega — e, na
       ida, quando a cidade do jogo acaba de montar */
    const D3e = TO.jogo3d && TO.jogo3d.dia;
    if(D3e && D3e.naEstrada){
      const este = ITN;
      ITN.travado = true;
      itnDizer(_t('na estrada · a caravana segue viagem'), true);
      D3e.quandoChegar(()=>{ if(ITN !== este) return; ITN.travado = false; itnProximo(); });
      return;
    }
    const paradas = ITN.it.paradas;
    if(ITN.ponto >= paradas.length - 1) return itnAcabou();
    itnLimparOcorridos();
    ITN.ponto++;
    itnPintar();
    itnMarcarEfetivo();
    const p = paradas[ITN.ponto];
    /* A CIDADE ANDA PRIMEIRO (o jogo 3D, dia3d.js): cada fase passa na
       cidade do jogo — a caminhada até o estádio, a entrada, a partida —
       e o recado da fase só aparece quando a cidade chega nele (a briga
       da caminhada, quando os dois bondes se encontram) */
    const D3 = TO.jogo3d && TO.jogo3d.dia;
    if(D3 && D3.ativo){
      ITN.travado = true;
      /* (o nosso bonde que brigou na ida ainda está na rua quando a linha chega no jogo) */
      itnDizer(p.jogo ? (D3.nossoNaRua ? _t('a caminho do estádio · na cidade') : _t('as torcidas entrando no estádio')) : _t('a caminho · na cidade'), true);
      const este = ITN;
      D3.fase(p, ()=>{
        if(ITN !== este || ITN.it.paradas[ITN.ponto] !== p) return;
        ITN.travado = false;
        itnNaParada(p);
      });
      return;
    }
    itnNaParada(p);
  }
  function itnNaParada(p){
    const paradas = ITN.it.paradas;
    if(p.jogo){                       /* O JOGO SEGURA A LINHA */
      ITN.travado = true;
      itnDizer(_t('a partida rolando · o dia só segue no apito final'), true);
      itnPartida(ITN.palco);
      return;
    }
    /* a volta: a arquibancada sai e o palco volta a ser mapa */
    if(p.id === 'volta') itnMostrarMapa();
    const fila = (p.eventos || []).slice();
    /* a escolta se junta na primeira parada da cidade, e fica na última */
    const antes = paradas[ITN.ponto - 1];
    const chegou = ITN.escolta && ITN.escolta.n > 0 && p.comEscolta && !(antes && antes.comEscolta);
    const ficou  = ITN.escolta && ITN.escolta.n > 0 && !p.comEscolta && antes && antes.comEscolta;
    itnDizer(fila.length ? _t('seguindo')
           : chegou ? _t('a {nome} manda {n} pra escolta', {nome:ITN.escolta.nome, n:ITN.escolta.n})
           : ficou ? _t('a escolta da {nome} fica', {nome:ITN.escolta.nome})
           : _t('passando · {lugar}', {lugar:p.nome.toLowerCase()}));
    ITN.travado = true;
    itnRodarFase(p, fila, chegou || ficou);
  }

  /* =======================================================
     OS DOIS MAPAS DA FASE (pedido do dono, 10/10/2026): na ida, o Brasil
     (a estrada, com a emboscada na entrada da praça) e depois a cidade
     (a linha do ponto de partida até o estádio, com o ataque na
     concentração, na pista ou nos arredores); na volta, o contrário. Em
     casa não há estrada: a ida é só a cidade. Cada hostilidade abre o
     balão no mapa em que acontece, e a fase segue quando ela se resolve
     (`itnRecado` chama `ITN.continuar`).
     ======================================================= */
  function itnMostrarEtapa(etapa){
    if(!ITN) return;
    if(ITN.mapa) ITN.mapa.el.hidden = etapa !== 'brasil';
    if(ITN.cidade) ITN.cidade.el.hidden = etapa !== 'cidade';
    ITN.etapa = etapa;
  }
  function itnRodarFase(p, fila, demora){
    const it = ITN.it, ida = p.id !== 'volta';
    const temB = !!(ITN.mapa && it.viaja), temC = !!ITN.cidade;
    let etapas = (ida ? [temB && 'brasil', temC && 'cidade'] : [temC && 'cidade', temB && 'brasil']).filter(Boolean);
    if(!etapas.length) etapas = ITN.mapa ? ['brasil'] : [];
    /* A VOLTA (o dono, 10/10/2026): em casa a linha volta só até a pista;
       fora, do estádio pra entrada da praça, e daí a estrada */
    if(!ida){
      if(temC){
        if(!it.casa && it.trajeto && it.trajeto.volta) ITN.cidade.trocar(it.trajeto.volta.de, it.trajeto.volta.ate);
        else ITN.cidade.inverter();
      }
      if(temB) ITN.mapa.novaRota(it.rota.slice().reverse());
    }
    const fimDe = (etapa, Mp) => (etapa === 'cidade' && !ida && it.casa) ? Mp.indiceDoPonto('pista') : Mp.fim;
    const evs = fila.slice();
    let k = 0;
    const proxima = ()=>{
      if(!ITN) return;
      if(k >= etapas.length){
        if(!ida) ITN.naCidade = false;
        /* sem mapa pro ocorrido: o cartão vai pra lista, como antes */
        if(evs.length){ ITN.fila = evs.splice(0); ITN.continuar = null; itnRecadoNaLista(p); return; }
        ITN.travado = false; itnAgenda(demora ? 900 : 400);
        return;
      }
      const etapa = etapas[k++];
      itnMostrarEtapa(etapa);
      /* A ESCOLTA ENTRA NA CIDADE (dono, 13/10/2026): "um aviso dizendo
         (acompanhado por 30 membros da Os Fanáticos)". Ela chega com o
         mapa da cidade na ida e fica quando a volta pega a estrada. */
      if(it.escolta && ITN.escolta && !it.casa){
        const naCid = etapa === 'cidade';
        if(naCid && !ITN.naCidade && ITN.escolta.n > 0 && ida){
          const txt = _t('Acompanhados por {n} membros da {nome}', {n:ITN.escolta.n, nome:ITN.escolta.nome});
          itnDizer(txt);
          aviso(txt, 'ok');
        } else if(!naCid && ITN.naCidade && ITN.escolta.n > 0){
          itnDizer(_t('a escolta da {nome} fica', {nome:ITN.escolta.nome}));
        }
        ITN.naCidade = naCid;
        itnContar();
      }
      const Mp = etapa === 'brasil' ? ITN.mapa : ITN.cidade;
      const daqui = ev => etapa === 'brasil' ? ev.tipo === 'emboscada' : ev.tipo !== 'emboscada';
      let i = evs.findIndex(daqui);
      if(i < 0 && k === etapas.length && evs.length) i = 0;
      if(i < 0){ Mp.viajar(fimDe(etapa, Mp), proxima); return; }
      const ev = evs.splice(i, 1)[0];
      const onde = ev.praca || it.destino;
      let alvo = etapa === 'brasil' ? Mp.indiceDe(onde) : Mp.indiceDoPonto(ev.ponto);
      if(alvo < 0) alvo = fimDe(etapa, Mp);
      Mp.viajar(Math.max(alvo, Mp.indice), ()=>{
        if(!ITN) return;
        /* A CIDADE EM 3D JÁ RESOLVEU (dia3d.js, `respostaDaLinha`; o dono,
           13/11/2026: "esse popup que deve parar de existir e notificar
           como um balão no mapa, apontando pra torcida atacante"): o ataque
           que a gente sofre não abre o cartão no mapa da linha — a rival
           está na rua da cidade, com o balão em cima dela. A que encostou
           abre a briga ali; a que não achou a gente sai da linha */
        const D3c = TO.jogo3d && TO.jogo3d.dia;
        const auto = D3c && D3c.ativo && D3c.respostaDaLinha ? D3c.respostaDaLinha(ev) : null;
        if(auto === 'pular' || auto === 'brigar'){
          const segue = ()=>{ if(!ITN) return; Mp.viajar(fimDe(etapa, Mp), proxima); };
          if(auto === 'pular'){
            const atq = ev.abrir && ev.abrir.atq;
            if(atq) atq.resolvido = true;
            itnDizer(_t('a {nome} não achou a gente', {nome:ev.nome}));
            setTimeout(segue, 900 / velTempo());
            return;
          }
          /* (o cartão existe só pra guardar o saldo da briga: não vai pra tela) */
          ITN.continuar = ()=>{ itnDizer(_t('seguindo')); segue(); };
          itnResponder(p, ev, true, itnCartao(p, ev));
          return;
        }
        itnDizer(_t('recado na parada · esperando você responder'), true);
        const c = itnCartao(p, ev);
        if(etapa === 'brasil') Mp.balao(onde, c); else Mp.balaoNo(Mp.indice, c);
        /* resolvido o recado, o balão fica um pouco (o saldo da briga) e
           o ônibus segue até o fim do mapa */
        ITN.continuar = ()=>{
          itnDizer(_t('seguindo'));
          setTimeout(()=>{ if(!ITN) return; Mp.fecharBalao(); Mp.viajar(fimDe(etapa, Mp), proxima); }, 1800 / velTempo());
        };
      });
    };
    proxima();
  }

  function itnRecado(){
    if(!ITN) return;
    /* o recado da fase foi resolvido: a fase segue no mapa */
    if(ITN.continuar){ const c = ITN.continuar; ITN.continuar = null; c(); return; }
    itnRecadoNaLista(ITN.it.paradas[ITN.ponto]);
  }
  /* a reserva sem mapa: os cartões na lista embaixo da linha */
  function itnRecadoNaLista(p){
    if(!ITN) return;
    const ev = (ITN.fila || []).shift();
    if(!ev){ ITN.travado = false; itnDizer(_t('seguindo')); itnAgenda(1200); return; }
    ITN.travado = true;
    /* A CAÇADA NA IDA JOGADA (o jogo 3D, dia3d.js; o dono, 07/10/2026: "eu
       não gosto da ideia de parar a cena pra surgir outra cena da briga"):
       a cidade já resolveu este recado na hora — a rival que caçou a gente
       e encostou abre a briga no lugar, sem o cartão esperando (ele fica só
       anotado na linha); a que não achou a gente antes da PM sai da linha */
    const D3c = TO.jogo3d && TO.jogo3d.dia;
    const auto = D3c && D3c.ativo && D3c.respostaDaLinha ? D3c.respostaDaLinha(ev) : null;
    if(auto === 'pular'){
      const atq = ev.abrir && ev.abrir.atq;
      if(atq) atq.resolvido = true;
      itnDizer(_t('a {nome} não achou a gente', {nome:ev.nome}));
      setTimeout(itnRecado, 900 / velTempo());
      return;
    }
    itnDizer(_t('recado na parada · esperando você responder'), true);
    const cartao = itnCartao(p, ev);
    ITN.recados.appendChild(cartao);
    if(auto === 'brigar'){ itnResponder(p, ev, true, cartao); return; }
    /* no celular o balão é baixo: o cartão novo (com os botões) rola pra
       dentro dele, em vez de ficar embaixo da dobra */
    requestAnimationFrame(()=>{ try{ cartao.scrollIntoView({block:'nearest'}); }catch(_){} });
  }

  /* ---------- o cartão de cada recado ---------- */
  function itnCartao(p, ev){
    /* O BALÃO LIMPO (pedido do dono, 10/10/2026: "as consequências de
       domínio e de ninguém descendo, tudo isso tem que estar dentro dos
       botões"): quem fala, o que aconteceu, onde — e cada saída num botão
       com o que ela custa escrito dentro dele. */
    const cx = el('div',{class:'itn-cartao '+ev.tipo});
    const S = (TO.feed.SOFRIDO || {});
    let voz, texto, bts;
    /* onde foi: a parada de verdade dentro da fase (dono, 08/09/2026), e o
       bairro quando a briga mexe no domínio (02/10/2026) */
    const onde = ev.lugarTxt || p.nome;
    const pv = itnPrevia(ev);
    const lugar = pv && pv.onde ? `${onde} · ${pv.onde}` : onde;
    const NINGUEM = _t('Moral −15 · Prestígio −3,5 · Relação −13');
    const dominio = pv && pv.linha ? pv.linha : '';
    if(ev.tipo === 'investida'){
      voz = _t('Diretor de rua · investida marcada no planejamento');
      texto = _t('Hoje é o dia. A {nome} vai estar em {onde}, e a gente vai pra cima.', {nome:ev.nome, onde})
              + (pv && pv.onde ? ' ' + _t('Bairro: {bairro}.', {bairro:pv.onde}) : '');
      /* (na cidade em 3D, o que se vê na hora: dia3d.js; o bairro vai junto) */
      const D3i = TO.jogo3d && TO.jogo3d.dia;
      const v3i = D3i && D3i.ativo && D3i.avisoDoAtaque ? D3i.avisoDoAtaque(ev) : null;
      if(v3i){ voz = v3i.voz; texto = v3i.texto + (pv && pv.onde ? ' ' + _t('Bairro: {bairro}.', {bairro:pv.onde}) : ''); }
      bts = [{rot:_t('Ir pra cima'), nota:dominio, briga:true}];
    } else if(ev.tipo === 'emboscada'){
      voz = _t('Emboscada · {nome}', {nome:ev.nome});
      texto = S.emboscada ? S.emboscada.texto(ev.nome)
                          : _t('Pegaram a caravana na estrada. A {nome} fechou a pista.', {nome:ev.nome});
      bts = [{rot:(S.emboscada||{}).brigar || _t('Descer pra treta'), nota:dominio, briga:true},
             {rot:(S.emboscada||{}).fugir  || _t('Mandar seguir viagem'), nota:NINGUEM, briga:false}];
    } else {
      const cfg = S[ev.ponto] || S.bar || {};
      voz = _t('Caiu em cima da gente · {nome}', {nome:ev.nome});
      texto = (cfg.texto ? cfg.texto(ev.nome)
                         : _t('A {nome} caiu em cima da gente.', {nome:ev.nome}));
      /* NA CIDADE EM 3D o aviso é o que se vê (dia3d.js, conserto de
         28/09/2026): o líder do bonde grita na hora em que a rival aparece
         — na esquina da caminhada, ou dobrando a esquina pra porta da sede.
         O bairro da briga vai junto (02/10/2026). */
      const D3 = TO.jogo3d && TO.jogo3d.dia;
      const v3 = D3 && D3.ativo && D3.avisoDoAtaque ? D3.avisoDoAtaque(ev) : null;
      if(v3){ voz = v3.voz; texto = v3.texto + (pv && pv.onde ? ' ' + _t('Bairro: {bairro}.', {bairro:pv.onde}) : ''); }
      bts = [{rot:cfg.brigar || _t('Pra cima deles'), nota:dominio, briga:true},
             {rot:cfg.fugir  || _t('Deixar quieto'), nota:NINGUEM, briga:false}];
    }
    /* O SIMULAR TAMBÉM NA LINHA DO DIA (correção do dono, 23/08/2026).
       A briga da parada — emboscada na estrada, ataque na pista,
       investida marcada — não passa pelo feed, então ela não pegava o
       gêmeo que o `propor` cria. Aqui ele entra na mão, ao lado de
       quem desce: é briga, e briga tem as duas saídas. */
    const descer = bts.find(b=>b.briga);
    if(descer) bts.splice(bts.indexOf(descer) + 1, 0,
      {rot:_t('Simular'), nota:_t('o duelo sem abrir a cena, com as mesmas consequências'), briga:true, simular:true});
    cx.appendChild(el('div',{class:'voz', texto:voz}));
    cx.appendChild(el('p',{texto}));
    cx.appendChild(el('div',{class:'lugar', texto:lugar}));
    const comEsc = ITN && ITN.escolta && ITN.escolta.n > 0 && (ITN.naCidade || ev.naCidade) ? ITN.escolta : null;
    if(comEsc) cx.appendChild(el('div',{class:'lugar escolta',
      texto:_t('Acompanhados por {n} membros da {nome}', {n:comEsc.n, nome:comEsc.nome})}));
    const caixa = el('div',{class:'bts'});
    bts.forEach((b, k)=>{
      const bt = el('button',{class:'bt'+(k===0?' destaque':'')+(b.simular?' simular':'')});
      bt.innerHTML = `<span>${b.rot}</span>` + (b.nota ? `<small>${b.nota}</small>` : '');
      bt.onclick = ()=> itnResponder(p, ev, b.briga, cx, b.simular);
      caixa.appendChild(bt);
    });
    cx.appendChild(caixa);
    return cx;
  }

  /* a briga da parada na forma do `registrarConfronto`, pra prévia do domínio */
  function itnPrevia(ev){
    const e = E(), F = TO.feed;
    if(!F || !F.previaDaBriga || !ev) return null;
    const atq = (ev.abrir && ev.abrir.atq) || {};
    if(ev.tipo === 'investida'){
      const j = ev.abrir && ev.abrir.args && ev.abrir.args.jogo;
      const o = TO.praca && TO.praca.ondeDaInvestida ? TO.praca.ondeDaInvestida(e, j) : null;
      if(!o) return null;
      return F.previaDaBriga(e, {torcidaId:ev.torcida, atacamos:true,
        local:{cena:o.local || 'rua', bairro:o.bairro || '', cidade:o.cidade || null, estadio:j && j.estadio}});
    }
    if(ev.tipo === 'emboscada')
      return F.previaDaBriga(e, {torcidaId:ev.torcida, atacamos:false, estrada:true, tipoDefesa:'emboscada',
        local:{cena:atq.cena || 'emb-onibus', cidade:atq.mapa || ev.cidade || null, chave:atq.chave || null}});
    return F.previaDaBriga(e, {torcidaId:ev.torcida, atacamos:false, tipoDefesa:atq.alvo || ev.ponto,
      local:{cena:atq.cena || (ev.ponto === 'concentracao' ? 'praca' : ev.ponto === 'pista' ? 'pista' : 'rua'), bairro:atq.bairro || '',
             cidade:atq.mapa || null, estadio:atq.estadio || null}});
  }

  function itnResponder(p, ev, briga, cx, simular){
    if(!ITN) return;
    const e = E();
    cx.querySelector('.bts').remove();
    if(!briga){
      /* ninguém desceu: a conta é a mesma do feed, pela mesma porta (e o
         dia em 3D mostra a rival batendo sem a gente reagir) */
      const D3 = TO.jogo3d && TO.jogo3d.dia;
      if(D3 && D3.ativo) D3.naoDesceu(ev);
      const atq = (ev.abrir && ev.abrir.atq) || null;
      const r = TO.feed.naoDesceu ? TO.feed.naoDesceu(e, atq) : null;
      cx.appendChild(el('div',{class:'saldo',
        html:_t('Ninguém desceu. <span class="ruim">Moral −15 · Prestígio −3,5 · Relação −13</span>')}));
      TO.estado.salvar();
      pintarTopo();
      setTimeout(itnRecado, 900 / velTempo());   // o próximo recado da mesma parada
      return;
    }
    /* vai pra briga: a cena é a do jogo, e o fecho dela é o de sempre.
       O `ev` vai junto: é dele que sai a torcida do outro lado, pro
       livro-caixa de baixas do itinerário saber de quem descontar. */
    ITN.esperando = {parada:p, cartao:cx, ev};
    itnAbrirCena(ev, simular);
  }

  function itnAbrirCena(ev, simular){
    itnDizer(simular ? _t('duelo simulado · a linha espera')
                     : _t('cena aberta · a linha espera'), true);
    const abrir = ()=>{
      simularProxima = !!simular;
      if(ev.abrir.tela === 'guerra') abrirGuerra(ev.abrir.args);
      else abrirAtaqueAoBar(ev.abrir.atq);
    };
    /* A EMBOSCADA NA ESTRADA EM 3D (dia3d.js): a torcida desce do ônibus
       antes — a cena (ou o duelo simulado) abre com ela já na beira */
    const D3 = TO.jogo3d && TO.jogo3d.dia;
    if(D3 && D3.ativo && D3.antesDaBriga && ev.tipo === 'emboscada'){ D3.antesDaBriga(ev, abrir, !!simular); return; }
    abrir();
  }

  /* chamado quando o relatório da noite fecha */
  function itnVoltouDaCena(){
    if(!ITN || !ITN.esperando) return false;
    const {parada, cartao, ev} = ITN.esperando;
    ITN.esperando = null;
    parada.brigou = true;
    const res = ultimoResultado || {};
    /* o dia em 3D segue com o resultado (quem ganhou, quem ficou no chão) */
    const D3 = TO.jogo3d && TO.jogo3d.dia;
    if(D3 && D3.ativo) D3.depoisDaCena(ev, res);
    /* AS BAIXAS SOMEM DO BONDE (régua do dono, 20/08/2026): quem caiu
       não segue viagem, e o próximo ponto recebe o que sobrou. Preso
       conta junto — quem foi pro camburão também não vai ao estádio. */
    const nossoLado = res.nossoLado === 'visitante' ? 'visitante' : 'mandante';
    const outro = nossoLado === 'mandante' ? 'visitante' : 'mandante';
    const cap = (a, b) => Math.max(0, Math.round(a || 0)) +
                          Math.max(0, Math.round(b || 0));
    const baixasNossas = cap(res['caidos' + (nossoLado==='mandante'?'Mandante':'Visitante')],
                             res['presos' + (nossoLado==='mandante'?'Mandante':'Visitante')]);
    const baixasDeles  = cap(res['caidos' + (outro==='mandante'?'Mandante':'Visitante')],
                             res['presos' + (outro==='mandante'?'Mandante':'Visitante')]);
    const antesNos = ITN.nos, antesEles = ITN.eles;
    /* a escolta da aliada apanha primeiro: é ela que vai na frente */
    let sobra = baixasNossas;
    /* a cena conta boneco por boneco quem da escolta caiu (13/10/2026);
       o Simular não tem boneco, e a escolta segue apanhando primeiro */
    if(itnEscoltaAtiva() && res.baixasJunto != null){
      const daEscolta = Math.min(ITN.escolta.n, res.baixasJunto, sobra);
      ITN.escolta.n -= daEscolta; sobra -= daEscolta;
    } else if(itnEscoltaAtiva() && res.simulada){
      /* no Simular quem cai são fichas NOSSAS (simular.js derruba só a
         escalação): a nossa baixa fica inteira com a gente, e a escolta
         perde a parte dela, na proporção de quem desceu (13/10/2026) */
      const ef = (res.efetivo || {})[nossoLado] || ITN.nos || 1;
      const daEscolta = Math.min(ITN.escolta.n, Math.round(sobra * ITN.escolta.n / Math.max(1, ef)));
      ITN.escolta.n -= daEscolta;
    } else if(itnEscoltaAtiva()){
      const daEscolta = Math.min(ITN.escolta.n, sobra);
      ITN.escolta.n -= daEscolta; sobra -= daEscolta;
    }
    ITN.nos  = Math.max(0, ITN.nos  - sobra);
    ITN.eles = Math.max(0, ITN.eles - baixasDeles);
    /* FERIDO NÃO VOLTA PRA BRIGA (régua do dono, 24/08/2026): o que
       cada torcida perdeu NESTE itinerário fica anotado, e o próximo
       atrito com ela abre a cena já descontado — os dois lados. O
       nosso desconto é o próprio ITN.nos; o delas é este livro. */
    /* O LIVRO É DE QUEM SOBROU, não de quanto caiu: descontar baixas
       da fórmula da cena descontava DUAS vezes — os membros feridos já
       encolhem a fórmula sozinhos (medido: 101 − 15 dava 79, porque a
       ficha ferida também tinha sumido da conta). Guardar a sobra e
       cortar por ela não soma desconto com desconto. */
    ITN.resta = ITN.resta || {};
    const ef = res.efetivo || {};
    const rid = ev && ev.torcida;
    if(rid) ITN.resta[rid] =
      Math.max(0, (ef[outro] || 0) - baixasDeles);
    ITN.resta[E().torcida.id] =
      Math.max(0, (ef[nossoLado] || 0) - baixasNossas);
    itnContar();
    itnMarcarEfetivo();
    const perdaNos = antesNos - ITN.nos, perdaEles = antesEles - ITN.eles;
    /* QUEM É "NOSSO" MUDA DE CENA (correção do dono, 24/08/2026): na
       emboscada de caravana a nossa torcida entra como visitante, e o
       cartão lia caidosVisitante como "deles". Some-se a isso que
       res.venceu diz que o MANDANTE ganhou, não que nós ganhamos — daí
       "Saímos por baixo" logo depois de vencer. Agora o saldo lê o lado
       que a cena nos deu e usa res.ganhamos. */
    const caidosNossos = Math.max(0, Math.round(
      res['caidos' + (nossoLado==='mandante'?'Mandante':'Visitante')] || 0));
    const caidosDeles = Math.max(0, Math.round(
      res['caidos' + (outro==='mandante'?'Mandante':'Visitante')] || 0));
    cartao.appendChild(el('div',{class:'saldo',
      html:`${res.empatou ? `<span class="fraco">${_t('A PM separou, sem ninguém por cima.')}</span>` : res.ganhamos ? `<span class="bom">${_t('Saímos por cima.')}</span>`
                           : `<span class="ruim">${_t('Saímos por baixo.')}</span>`} `+
           `<b>${_t('{deles} caídos deles, {nossos} nossos', {deles:caidosDeles, nossos:caidosNossos})}</b>`+
           (res.prestigio ? ` · ${_t('Prestígio')} ${res.prestigio>0?'+':''}${res.prestigio}` : '')+
           (perdaNos || perdaEles
             ? '<br>' + _t('Segue viagem com <b>{n}</b>', {n:ITN.nos})+
               (perdaNos ? ` <span class="ruim">(−${perdaNos})</span>` : '')+
               (antesEles ? ' · ' + _t('eles com <b>{n}</b>', {n:ITN.eles})+
                 (perdaEles ? ` <span class="bom">(−${perdaEles})</span>` : '') : '')
             : '')}));
    /* o cartão precisa estar na tela pra a linha se medir: repinta
       primeiro, mede depois */
    atualizarFeed();
    itnPintar();
    setTimeout(itnRecado, 800 / velTempo());
    return true;
  }

  /* ---------- a partida dentro da parada ---------- */
  function itnPartida(vaga){
    const m = ITN.msg;
    if(!m || !m.dados){ ITN.travado = false; itnAgenda(600); return; }
    /* AQUI a bola rola, e só aqui (correção do dono, 20/08/2026): o
       botão do feed abriu o dia, não o jogo. */
    m.dados.iniciada = true;
    /* A PARTIDA COMEÇA A 4× TAMBÉM NA CIDADE EM 3D (o dono, 29/09/2026: "O
       tempo padrão que corre a partida é 4x."): ela começava a 1× aqui
       (28/09/2026), pra dar tempo de ver a arquibancada e de mandar a
       torcida invadir. Quem quer calma segura no espaço ou no botão do
       placar de TV (dia3d.js: 4× → 1× → 2× → 4×), e o clima tenso pausa e
       pergunta sozinho. A partida que um save já guardou em andamento (o
       minAcum existe) fica na velocidade que ele guardou */
    const D3 = TO.jogo3d && TO.jogo3d.dia;
    if(m.dados.minAcum === undefined){
      m.dados.minAcum = 0; m.dados.t0 = Date.now();
      m.dados.vel = m.dados.vel || 4; m.dados.pausada = true;
      m.dados.entrada = {de:Date.now()};      // (os times entram e a torcida faz a festa antes do apito: `andarEntrada`)
    }
    /* SEM A CIDADE DO JOGO O PLACAR DE TV ANDA SOZINHO (o dono, 29/09/2026,
       sobre os pênaltis que não se viam): o jogo de campo neutro, o de fora do
       país ou a praça que não montou ficavam sem nada na tela (o cartão daqui
       fica escondido no 3D). O dia3d.js lê a partida direto da mensagem */
    if(D3 && D3.partida) D3.partida(m);
    /* o mapa sai e a arquibancada entra no lugar dele (10/10/2026) */
    if(ITN.mapa) ITN.mapa.el.hidden = true;
    if(ITN.cidade) ITN.cidade.el.hidden = true;
    const caixa = widgetPartida(m, ()=>{
      if(D3 && D3.apito) D3.apito();
      /* apito final: a linha volta a andar, e o aviso da trava sai */
      atualizarFeed(); pintarTopo();
      if(ITN && ITN.recados)
        for(const t of [...ITN.recados.querySelectorAll('.itn-trava')]) t.remove();
      /* a arquibancada sai e o mapa volta pra volta pra casa */
      itnMostrarMapa();
      /* o recado do apito final saiu (dono, 12/09/2026) */
      ITN.travado = false;
      itnAgenda(1100);
    }, {estadio:true});
    caixa.classList.add('itn-partida-caixa');
    vaga.appendChild(caixa);
    if(!montarArquibancada(m, caixa._cena)){ caixa._cena.classList.add('sem-cena'); encerrarEntrada(m.dados); }
    /* O AVISO DA TRAVA SAIU (dono, 12/09/2026): "os arredores só abrem
       no apito final" dizia o óbvio — a linha do itinerário já está
       parada e o placar está rodando na frente do jogador. */
  }

  function itnAcabou(){
    if(!ITN) return;
    /* o dia em 3D sai da cidade (a praça volta a ser a do jogador) */
    if(TO.jogo3d && TO.jogo3d.dia) TO.jogo3d.dia.fechar();
    ITN.travado = true;
    itnLimparOcorridos();
    ITN.raiz.classList.add('fechado');
    TO.estado.salvar();
    /* o dia não vira mensagem nova no feed (decisão do dono,
       21/08/2026): a linha percorrida fica na própria mensagem do dia
       de jogo, e as brigas já saíram cada uma na mensagem delas. O que
       sai aqui é só a trava do relógio */
    itnProntos.set(ITN.msg, ITN.raiz);
    ITN = null;
    document.body.classList.remove('dia-de-jogo');
    /* a notícia única do dia: as brigas do lote, somadas */
    TO.feed.fecharLote(E());
    soltarTudo('itinerario');
    redesenhar();
  }

  /* =======================================================
     O RECORTE DE JORNAL DA RODADA
     Só desenho: o que vai em cada pedaço quem decide é
     TO.gazeta, e as frases são os moldes que o dono aprovou.
     ======================================================= */
  /* =======================================================
     A GAZETA NO FEED (encolhida a pedido do dono, 21/08/2026)
     A edição fecha no placar grande. Ao lado da manchete vai um
     recorte de três linhas da classificação: o time logo acima
     do nosso, o nosso e o logo abaixo.
     ======================================================= */
  function recorteDaRodada(p, msg){
    const rec = el('article',{class:'gz'});

    /* A CABEÇA ENCOLHEU (ordem do dono, 12/09/2026): saíram o "Ano
       2026 · Nº 4", o "Fundada em 2026", a data com o nome da edição e
       a TARJA inteira ("Copa do Nordeste · 16 clubes · 2 caem"). Nada
       daquilo decidia coisa nenhuma, e ocupava metade da altura do
       recorte no feed. Ficou o nome do jornal. */
    const cab = el('div',{class:'gz-cabeca'});
    cab.innerHTML = `<div class="nome-jornal">Gazeta dos Sports</div>`;
    rec.appendChild(cab);

    const topo = el('div',{class:'gz-topo'+(p.tabela?'':' sozinha')});

    const man = el('div',{class:'gz-manchete'});
    man.innerHTML =
      `<div class="chapeu">${p.chapeu}</div>
       <h2>${p.manchete}</h2>
       <p class="olho">${p.olho}</p>
       <div class="placar-grande">
         <span class="time${p.placar.nossaCasa?' nossa':''}">${p.placar.a}</span>
         <span class="n">${p.placar.ga}</span>
         <span class="n">${p.placar.gb}</span>
         <span class="time${p.placar.nossaFora?' nossa':''}">${p.placar.b}</span>
       </div>`;
    topo.appendChild(man);

    /* o recorte de três linhas, na margem da manchete */
    if(p.tabela){
      const cl = el('aside',{class:'gz-recorte'});
      cl.appendChild(el('div',{class:'col-tit', html:
        _t('A classificação <span class="onde">{rot}</span>', {rot:p.tabela.rot})}));
      const grade = el('div',{class:'linhas'});
      for(const l of p.tabela.linhas)
        grade.appendChild(el('div',{class:'l'+(l.nossa?' nossa':''), html:
          `<span class="p">${l.pos}</span><span class="t">${l.nome}</span>`+
          `<span class="j">${_t('{n}j', {n:l.j})}</span>`+
          `<span class="sg">${l.sg > 0 ? '+' : ''}${l.sg}</span>`+
          `<span class="pt">${l.p}</span>`}));
      cl.appendChild(grade);
      cl.appendChild(el('div',{class:'de', texto:_t('de {n} times', {n:p.tabela.total})}));
      topo.appendChild(cl);
    }

    rec.appendChild(topo);

    /* =====================================================
       O JORNAL COMPLETO ATRÁS DE UM BOTÃO (pedido do dono,
       21/08/2026): a mensagem abre enxuta e "Mostrar jornal
       completo" solta o resto da página. Quem lembra que ela
       está aberta é a própria mensagem (`m.gzAberto`), e não
       o nó: o feed repinta a toda hora e a página tem de
       continuar aberta depois do repinte.
       ===================================================== */
    if(p.completo && msg){
      const resto = el('div',{class:'gz-resto'});
      const bt = el('button',{class:'gz-mostrar'});
      const pintarResto = ()=>{
        resto.innerHTML = '';
        const aberto = !!msg.gzAberto;
        bt.textContent = aberto ? _t('Esconder o resto do jornal')
                                : _t('Mostrar jornal completo');
        bt.classList.toggle('aberto', aberto);
        if(aberto) resto.appendChild(paginaCheiaDoJornal(p.completo));
      };
      bt.onclick = ()=>{
        msg.gzAberto = !msg.gzAberto;
        pintarResto();
        TO.estado.salvar();
      };
      pintarResto();
      rec.appendChild(resto);
      const pe = el('div',{class:'gz-abre'});
      pe.appendChild(bt);
      rec.appendChild(pe);
    }
    return rec;
  }

  /* =======================================================
     O DETALHE DOS PÊNALTIS (pedido do dono, 21/08/2026)
     Todo placar decidido nos pênaltis mostra a disputa ao
     lado, em qualquer tela. Um formatador só, pra não ter
     duas versões da mesma verdade.
     ======================================================= */
  const penTexto = j => (j && j.pen)
    ? _t('{c} × {f} nos pênaltis', {c:j.pen.c, f:j.pen.f})
    : (j && j.penaltis) ? _t('nos pênaltis') : '';


  /* =======================================================
     O ALMANAQUE NO FEED (pedido do dono, 21/08/2026)
     Mesmo esqueleto da Gazeta — cabeçalho, tarja, chapéu,
     manchete e olho —, com um QUADRO ao lado no lugar da
     classificação: o pódio, quem trocou de divisão, quem
     construiu. Sem placar grande: aqui não há jogo, há ano.
     ======================================================= */
  function recorteDoAlmanaque(p, e){
    const rec = el('article',{class:'gz alm'+(p.tom?' '+p.tom:'')});

    const cab = el('div',{class:'gz-cabeca'});
    cab.innerHTML = `<div class="nome-jornal">${p.jornal}</div>`;
    rec.appendChild(cab);

    const temQuadro = !!(p.quadro && p.quadro.linhas.length);
    const topo = el('div',{class:'gz-topo'+(temQuadro ? '' : ' sozinha')});
    const man = el('div',{class:'gz-manchete'});
    /* O OLHO SAI QUANDO HÁ QUADRO (ordem do dono, 12/09/2026): ele
       repetia o quadro em prosa — "Favoritos ao título: Bahia, Vitória,
       Fortaleza. Ameaçados de queda: ..." ao lado de um quadro que lista
       FAVORITO Bahia, 2º Vitória, RISCO Ferroviário. Sem quadro o olho
       fica, porque aí ele é o corpo da notícia. */
    man.innerHTML =
      `<div class="chapeu">${p.chapeu}</div>
       <h2>${p.manchete}</h2>` +
      (temQuadro ? '' : `<p class="olho">${p.olho}</p>`);
    topo.appendChild(man);

    const q = p.quadro;
    if(q && q.linhas.length){
      const cx = el('aside',{class:'alm-quadro'});
      cx.appendChild(el('div',{class:'col-tit', texto:q.titulo}));
      const g = el('div',{class:'linhas'});
      for(const l of q.linhas){
        g.appendChild(el('div',{class:'l'+(l.forte?' forte':'')+(l.nossa?' nossa':'')+
          (l.sobe === true ? ' sobe' : l.sobe === false ? ' desce' : ''), html:
          `<span class="rot">${l.rot}</span>`+
          `<span class="v">${l.valor}</span>`+
          /* `dado`, e não `nota`: .nota é a classe do aviso flutuante,
             com fundo escuro — o quadro do ano herdava ela inteira */
          `<span class="dado">${l.nota || ''}</span>`}));
      }
      cx.appendChild(g);
      if(q.resto) cx.appendChild(el('div',{class:'de',
        texto:_t('e mais {n}', {n:q.resto})}));
      topo.appendChild(cx);
    }
    rec.appendChild(topo);
    return rec;
  }

  /* =======================================================
     FUTEBOL E PORRADA NO FEED (pedido do dono, 21/08/2026)
     Mesmo esqueleto da Gazeta — cabeçalho, tarja, chapéu,
     manchete, olho e placar grande. No lugar da classificação,
     o QUADRO DA NOITE: envolvidos, feridos e presos dos dois
     lados, e quem levou a melhor. O botão solta as outras
     brigas do dia.
     ======================================================= */
  function recorteDaPorrada(p, msg){
    const rec = el('article',{class:'gz pp'});

    const cab = el('div',{class:'gz-cabeca'});
    cab.innerHTML = `<div class="nome-jornal">Futebol e Porrada</div>`;
    rec.appendChild(cab);

    const topo = el('div',{class:'gz-topo'});
    const man = el('div',{class:'gz-manchete'});
    /* SEM PLACAR (decisão do dono, 24/08/2026): mesmo mostrando
       derrubados, o par de números grandes lia como jogo — e briga
       não tem placar. Quem conta a noite é o quadro do lado:
       envolvidos, feridos e presos de cada torcida, com o "levou a
       melhor" embaixo. */
    man.innerHTML =
      `<div class="chapeu">${p.chapeu}</div>
       <h2>${p.manchete}</h2>
       <p class="olho">${p.olho}</p>`;
    topo.appendChild(man);
    topo.appendChild(quadroDaNoite(p.quadro));
    rec.appendChild(topo);

    /* AS OUTRAS TRETAS NOSSAS DA NOITE (lote do itinerário): uma
       linha por briga, com o quadro curto e a consequência dela */
    if(p.nossasOutras && p.nossasOutras.length){
      const bl = el('div',{class:'pp-outras pp-nossas'});
      bl.appendChild(el('div',{class:'gz-secao', texto:
        _tn(p.nossasOutras.length, 'A mesma noite: mais {n} treta nossa', 'A mesma noite: mais {n} tretas nossas')}));
      for(const x of p.nossasOutras){
        const veredito = x.semResistencia ? _t('sem resistência')
          : x.empate ? _t('ninguém levou a melhor')
          : x.ganhamos ? _t('levamos a melhor') : _t('a {nome} levou a melhor', {nome:x.b.nome});
        bl.appendChild(el('div',{class:'pp-nota', html:
          `<p><b>${linkTorcida(x.a.id, x.a.nome)}</b> ${x.a.n} × ${x.b.n} `+
          `<b>${linkTorcida(x.b.id, x.b.nome)}</b> <span class="onde">${x.onde}</span></p>`+
          `<small>${_tn(x.a.feridos, '{n} ferido nosso', '{n} feridos nossos')}`+
          `${x.a.presos ? `, ${_tn(x.a.presos, '{n} preso', '{n} presos')}` : ''} · `+
          `${_t('{n} do lado deles', {n:x.b.feridos})} · ${veredito}`+
          `${x.consequencia ? `<br><span class="fraco">${x.consequencia}</span>` : ''}</small>`}));
      }
      rec.appendChild(bl);
    }

    /* as outras brigas do dia, atrás do botão */
    const c = p.completo;
    const resto = el('div',{class:'gz-resto'});
    const bt = el('button',{class:'gz-mostrar'});
    const pintar = ()=>{
      resto.innerHTML = '';
      const aberto = !!msg.ppAberto;
      bt.textContent = aberto ? _t('Esconder as outras') : _t('Ver mais notícias');
      bt.classList.toggle('aberto', aberto);
      if(aberto) resto.appendChild(outrasDoDia(c));
    };
    bt.onclick = ()=>{ msg.ppAberto = !msg.ppAberto; pintar(); TO.estado.salvar(); };
    pintar();
    rec.appendChild(resto);
    const pe = el('div',{class:'gz-abre'});
    pe.appendChild(bt);
    if(c.total) pe.appendChild(el('span',{class:'gz-conta', html:
      _tn(c.total, '<b>{n}</b> outra treta no país hoje', '<b>{n}</b> outras tretas no país hoje')}));
    rec.appendChild(pe);
    return rec;
  }

  /* A OBRA NA PRAÇA (pedido do dono, 21/09/2026): porta nova na rua
     sai no Futebol e Porrada, com o quadro da praça do lado, e não
     como linha solta de texto. Mesmo esqueleto da briga e da LNT. */
  function recorteDaObra(p){
    const rec = el('article',{class:'gz pp'});
    const cab = el('div',{class:'gz-cabeca'});
    cab.innerHTML = `<div class="nome-jornal">Futebol e Porrada</div>`;
    rec.appendChild(cab);

    const topo = el('div',{class:'gz-topo'});
    const man = el('div',{class:'gz-manchete'});
    man.innerHTML =
      `<div class="chapeu">${p.chapeu}</div>
       <h2>${p.manchete}</h2>
       <p class="olho">${p.olho}</p>`;
    topo.appendChild(man);

    /* sem com quem comparar — obra nossa, ou de fora da praça — a
       página fica só com a manchete, como a fundação da LNT */
    if(p.quadro){
      const q = p.quadro;
      const cx = el('aside',{class:'pp-quadro pp-obra'});
      cx.appendChild(el('div',{class:'col-tit', texto:q.titulo}));
      const g = el('div',{class:'grade'});
      g.appendChild(el('div',{class:'cab', html:
        `<span class="rot"></span>`+
        q.lados.map(l=>`<span class="lado${l.nossa?' nossa':''}">`+
          `${linkTorcida(l.id, l.nome)}</span>`).join('')}));
      for(const [rot, vals, forte] of q.linhas){
        const maior = Math.max(...vals);
        g.appendChild(el('div',{class:'l'+(forte?' forte':''), html:
          `<span class="rot">${rot}</span>`+
          vals.map(v=>`<span class="v${forte && v === maior && maior ? ' pior' : ''}">`+
            `${v}</span>`).join('')}));
      }
      cx.appendChild(g);
      cx.appendChild(el('div',{class:'venceu', html:
        _t('<span class="rot">Na rua</span> {pe}', {pe:q.pe})}));
      topo.appendChild(cx);
    }
    rec.appendChild(topo);
    return rec;
  }

  /* o quadro da noite: duas colunas de números e o vencedor */
  function quadroDaNoite(q){
    const cx = el('aside',{class:'pp-quadro'});
    cx.appendChild(el('div',{class:'col-tit', texto:_t('O quadro da noite')}));
    const g = el('div',{class:'grade'});
    g.appendChild(el('div',{class:'cab', html:
      `<span class="rot"></span>`+
      q.lados.map(l=>`<span class="lado${l.nossa?' nossa':''}">`+
        `${linkTorcida(l.id, l.nome)}</span>`).join('')}));
    const linha = (rot, chave, destaque)=>{
      const vals = q.lados.map(l=>l[chave] || 0);
      const pior = Math.max(...vals);
      g.appendChild(el('div',{class:'l'+(destaque?' forte':''), html:
        `<span class="rot">${rot}</span>`+
        vals.map(v=>`<span class="v${destaque && v === pior && pior ? ' pior' : ''}">`+
          `${v}</span>`).join('')}));
    };
    linha(_t('Envolvidos'), 'n');
    linha(_t('Feridos'), 'feridos', true);
    linha(_t('Presos'), 'presos', true);
    cx.appendChild(g);
    cx.appendChild(el('div',{class:'venceu'+(q.empate?' empatou':''), html:
      q.empate ? _t('<span class="rot">Ninguém</span> levou a melhor')
               : _t('<span class="rot">Levou a melhor</span> {nome}', {nome:q.vencedor||'—'})}));
    return cx;
  }

  /* as outras brigas do dia, em nota de jornal */
  function outrasDoDia(c){
    const cx = el('div',{class:'gz-cheio pp-outras'});
    cx.appendChild(el('div',{class:'col-tit rubra', texto:_t('Deu pau em outro canto')}));
    if(!c.itens.length){
      cx.appendChild(el('p',{class:'pp-vazio', texto:c.vazio}));
      return cx;
    }
    for(const it of c.itens){
      const n = el('div',{class:'pp-nota'});
      n.innerHTML =
        `<p>${it.frase}</p>`+
        `<div class="onde">${[linkCidadePorNome(it.cidade), it.motivo]
          .filter(Boolean).join(' · ')}</div>`+
        `<div class="numeros">`+
        it.lados.map(l=>
          `<span class="lado"><b>${linkTorcida(l.id, l.nome)}</b> ${_t('{n} na treta', {n:l.n})} · `+
          `${_tn(l.feridos, '{n} ferido', '{n} feridos')}`+
          `${l.presos ? ` · ${_tn(l.presos, '{n} preso', '{n} presos')}` : ''}</span>`
        ).join('')+
        `</div>`;
      cx.appendChild(n);
    }
    if(c.resto) cx.appendChild(el('div',{class:'pp-mais', html:
      c.resto === 1 ? _t('E mais uma treta pelo país')
                    : _t('E mais <b>{n}</b> tretas pelo país', {n:c.resto})}));
    return cx;
  }

  /* o resto da página: as seções do jornal de 20/08/2026 */
  function paginaCheiaDoJornal(p){
    const rec = el('div',{class:'gz-cheio'+(p.magra?' magra':'')});
    const cols = el('div',{class:'gz-colunas'});

    const c1 = el('section',{class:'gz-materia'});
    c1.innerHTML = `<div class="col-tit rubra">${_t('Na nossa praça')}</div>`+
      (p.cidade ? `<div class="assina">${p.cidade}</div>` : '')+
      `<p>${p.praca}</p>`;
    const cx = el('div',{class:'gz-caixa'+(p.nossa.bom?' bom':p.nossa.ruim?' ruim':'')});
    cx.innerHTML = `<div class="rot">${_t('O nosso jogo')}</div>
       <div class="jogo">${p.nossa.placar}</div>`+
      (p.nossa.sob ? `<div class="sob">${p.nossa.sob}</div>` : '')+
      (p.nossa.tabela ? `<div class="tab">${p.nossa.tabela}</div>` : '');
    c1.appendChild(cx);
    cols.appendChild(c1);

    /* na página magra as notas do país sobem pra primeira coluna, que
       senão ficaria com uma caixinha e um palmo de papel em branco */
    if(p.notas.length){
      const notas = p.notas.map(n=>
        `<p><strong>${n.placar}.</strong> ${n.frase}</p>`).join('');
      if(p.magra){
        c1.appendChild(el('div',{class:'col-tit meio', texto:_t('Pelo país')}));
        c1.appendChild(el('div',{class:'gz-notas', html:notas}));
      } else {
        const c2 = el('section',{class:'gz-materia'});
        c2.innerHTML = `<div class="col-tit">${_t('Pelo país')}</div>` + notas;
        cols.appendChild(c2);
      }
    }

    const c3 = el('section');
    c3.innerHTML = `<div class="col-tit">${_t('Placar do dia')}</div>`+
      `<div class="gz-placares">`+
      p.placares.map(g=>`<div class="comp">${g.titulo}</div>`+
        g.jogos.map(j=>`<div class="r${j.nossa?' nossa':''}${j.goleada?' gol':''}">`+
          `<span class="m">${j.casa}</span><span class="g">${j.gc} × ${j.gf}</span>`+
          `<span class="v">${j.fora}</span></div>`).join('')).join('')+
      `</div>`;
    cols.appendChild(c3);
    rec.appendChild(cols);

    /* A FAIXA DA CLASSIFICAÇÃO (pedido do dono, 20/08/2026): sempre a
       divisão do NOSSO clube, e na Série D só o grupo dele. */
    const cl = p.classificacao;
    if(cl){
      const faixa = el('div',{class:'gz-tabela'});
      faixa.appendChild(el('div',{class:'col-tit', html:
        _t('A classificação <span class="onde">{rot}</span>', {rot:cl.rot})}));
      const grade = el('div',{class:'linhas'});
      for(const l of cl.linhas){
        if(l.salto){ grade.appendChild(el('div',{class:'salto', texto:'⋯'})); continue; }
        grade.appendChild(el('div',{class:'l'+(l.nossa?' nossa':''), html:
          `<span class="p">${l.pos}</span><span class="t">${l.nome}</span>`+
          `<span class="j">${_t('{n}j', {n:l.j})}</span>`+
          `<span class="sg">${l.sg > 0 ? '+' : ''}${l.sg}</span>`+
          `<span class="pt">${l.p}</span>`}));
      }
      faixa.appendChild(grade);
      rec.appendChild(faixa);
    }

    const pe = el('div',{class:'gz-pe'});
    if(p.resto) pe.appendChild(el('span',{html:
      p.resto === 1 ? _t('E mais um jogo pelo interior')
                    : _t('E mais <b>{n}</b> jogos pelo interior', {n:p.resto})}));
    pe.appendChild(el('span',{class:'espaco'}));
    const bt = el('button',{class:'gz-link', texto:_t('Ver competições →')});
    bt.onclick = ()=> abrirPainel('competicoes');
    pe.appendChild(bt);
    rec.appendChild(pe);
    return rec;
  }

  /* =======================================================
     O CARTÃO DE SEGUNDA — o planejamento da semana no feed
     (pedido do dono, 10/09/2026). Uma aba por praça em que a torcida
     tem pé — a sede e cada subsede —, os jogos da semana daquela
     praça em ordem de dia, e o nosso jogo no alto da aba da sede com
     o plano embutido: caravana (quantos, estrada, ajuda), intenção
     (paz ou ataque), alvo, onde, efetivo e bombas. O estado vive em
     `E.plano`, escrito pelas mesmas funções que os modais de Caravana
     e Atacar escreviam; o cartão se repinta por dentro a cada toque.
     ======================================================= */
  const chaveDoPlano = e => {
    const p = (TO.planejamento && e.plano) || {};
    /* (e o plano de CADA jogo nosso da semana: com dois jogos, o do meio da
       semana não é o `e.plano`, e o cartão não repintava ao marcar o ataque) */
    let daSemana = '';
    try {
      daSemana = (TO.competicoes.jogosDaSemana(e, e.torcida.clubeId, e.data.semana) || []).map(a => {
        const q = TO.planejamento.plano(e, TO.estado.fichaDoJogo(e, a));
        return [q.intencao, q.alvoTorcida, q.alvo].join(':');
      }).join(';');
    } catch(_) {}
    return [p.chave, p.intencao, p.alvoTorcida, p.alvo, p.caravana, p.rota,
            p.bombas, p.efetivoAtaque, Object.keys(p.investidas||{}).length,
            JSON.stringify(p.recepcao||{}), p.ajuda ? p.ajuda.nivel : '', daSemana].join('|');
  };
  /* A IDA SE DECIDE NO DIA é do jogo 3D (o ataque escolhido na ida, na
     cidade em 3D); no 2D o planejamento continua mandando no ataque */
  /* (13/11/2026, o dono: "num jogo Fortaleza × CRB [...] não dá pra atacar a
     Comando Alvirrubro mesmo ela sendo rival, corrija pra dar certo
     atacar"): a ida voltou a andar sozinha (etapa 2), e sem o ataque no
     planejamento não sobrava jeito de marcar a rival do jogo. O ataque é
     de novo do planejamento, em casa e fora; no dia, a cidade em 3D leva o
     bonde até o ponto marcado e a briga abre lá (dia3d.js) */
  function idaNoDiaDo(e, j){ return false; }
  const DIA_ABREV = ['',_t('SEG'),_t('TER'),_t('QUA'),_t('QUI'),_t('SEX'),_t('SÁB'),_t('DOM')];

  /* O CARTÃO DE SEGUNDA, CURTO (o dono, 29/09/2026: "transforme o
     planejamento da semana em um popup"): a semana, o que já está
     decidido — uma linha por jogo nosso, pela investida marcada e pelos
     aliados que chegam — e o botão que abre o planejamento inteiro
     (`abrirPlanejamento`). O botão "Fechar o planejamento" (o da
     mensagem) continua no cabeçalho: fechar sem abrir fica com o que o
     plano já tem */
  /* (13/11/2026, o dono: "preciso que essa mensagem de planejamento seja
     mais bonita, organizada e condizente com o novo design do jogo"): a
     semana em três grupos — os nossos jogos (o escudo dos dois, a data, a
     competição e o que está marcado: em paz ou em cima de quem), os outros
     jogos da praça (uma linha curta cada, com a rival na rua ou a investida
     marcada) e os aliados que chegam (sempre na sede: sem escolha) */
  function cartaoSemana(e, m){
    const P = TO.planejamento, F = TO.feed, M = TO.mundo;
    const raiz = el('div',{class:'sem sem-curto semc'});
    const semana = m.dados.semana || e.data.semana, ano = m.dados.ano || e.data.ano;
    const vigente = ano === e.data.ano && semana === e.data.semana;
    const dd = d => `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}`;
    const dataDe = dia => { try { return dd(TO.estado.dataDaSemana(e.data.ano, semana, dia)); } catch(_) { return ''; } };
    const hesc = t => String(t == null ? '' : t).replace(/[&<>"]/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;'}[c]));
    const escudo = c => ((TO.dados.escudos || {}).clubes || {})[c.id]
      ? `<img class="semc-escudo" src="${IMG('img/escudos/clube-' + c.id + '.png')}" alt="">`
      : `<i class="semc-escudo sem" style="background:${hesc(c.cor || '#666')}"></i>`;
    raiz.appendChild(el('div',{class:'semc-cab', html:
      `<div class="semc-titulo"><small>${_t('Planejamento')}</small><b>${_t('Semana {n}', {n:semana})}</b></div>`+
      `<div class="semc-lado"><span class="semc-datas">${dataDe(1)} – ${dataDe(7)}</span>`+
      (m.respondido ? `<span class="semc-selo">${_t('plano fechado')}</span>` : !vigente ? `<span class="semc-selo passada">${_t('semana passada')}</span>` : '')+`</div>`}));
    const grupo = (titulo, n) => {
      const g = el('section',{class:'semc-grupo'});
      g.appendChild(el('h4',{html:`${titulo}<i>${n}</i>`}));
      const ul = el('ul'); g.appendChild(ul);
      return {g, ul};
    };
    try {
      const pt = F.pautaDaCidade(e, e.torcida.mapa, m.dados.semana, m.dados.ano);
      const jogosSemana = (TO.competicoes.jogosDaSemana(e, e.torcida.clubeId, semana) || []).map(a => TO.estado.fichaDoJogo(e, a));
      const jogoDaLinha = l => {
        const advId = l.tipo === 'fora' ? l.advId : (l.grupo && (l.grupo.casa === e.torcida.clubeId ? l.grupo.vis : l.grupo.casa));
        return jogosSemana.find(j => j.advId === advId) || e.proximoJogo || null;
      };
      const duelo = r => `<span class="semc-duelo">${escudo(r.clubes[0])}<b>${hesc(r.clubes[0].nome)}</b><i>×</i><b>${hesc(r.clubes[1].nome)}</b>${escudo(r.clubes[1])}</span>`;
      const dia = r => `<span class="semc-dia"><b>${DIA_ABREV[r.diaN]||''}</b><small>${dataDe(r.diaN)}</small></span>`;
      const nossos = pt.linhas.filter(r => r.tipo === 'nosso' || r.tipo === 'fora'), outros = pt.linhas.filter(r => !(r.tipo === 'nosso' || r.tipo === 'fora'));
      if(nossos.length){
        const G = grupo(_t('Nossos jogos'), nossos.length);
        for(const r of nossos){
          let tag = '';
          if(r.passou) tag = `<span class="semc-tag passou">${_t('já foi')}</span>`;
          else if(vigente){
            const p = P.plano(e, jogoDaLinha(r)), alvo = p.intencao !== 'paz' && p.alvoTorcida ? M.torcida(p.alvoTorcida) : null;
            tag = alvo ? `<span class="semc-tag briga">${_t('em cima da {nome}', {nome:hesc(alvo.nome)})}</span>` : `<span class="semc-tag paz">${_t('em paz')}</span>`;
          }
          const onde = r.tipo === 'fora' ? _t('fora · {cidade}', {cidade:hesc(r.cidade || '')}) : _t('em casa');
          G.ul.appendChild(el('li',{class:'semc-jogo'+(r.passou?' passou':''), html:
            dia(r) + `<div class="semc-meio">${duelo(r)}<div class="semc-pe"><small>${[hesc(r.hora || ''), onde, hesc(r.comp || '')].filter(Boolean).join(' · ')}</small>${tag}</div></div>`}));
        }
        raiz.appendChild(G.g);
      }
      if(outros.length){
        const G = grupo(_t('Na cidade'), outros.length);
        for(const r of outros){
          let tag = '';
          if(!r.passou && vigente){
            const inv = r.grupo && r.grupo.chaveJogo ? (P.plano(e).investidas||{})[r.grupo.chaveJogo] : null;
            const a = inv && inv.alvo ? M.torcida(inv.alvo) : null;
            tag = a ? `<span class="semc-tag briga">${_t('investida contra {nome}', {nome:hesc(a.nome)})}</span>`
                    : r.temAlvo ? `<span class="semc-tag rival">${_t('rival na rua')}</span>` : '';
          }
          G.ul.appendChild(el('li',{class:'semc-linha'+(r.passou?' passou':''), html:
            `<span class="semc-dia curto"><b>${DIA_ABREV[r.diaN]||''}</b></span><span class="semc-times">${hesc(r.clubes[0].nome)} <i>×</i> ${hesc(r.clubes[1].nome)}</span>` + tag}));
        }
        raiz.appendChild(G.g);
      }
      if(pt.aliados.length){
        const G = grupo(_t('Aliados chegando'), pt.aliados.length);
        for(const a of pt.aliados){
          const c = (M.coresDaTorcida(M.torcida(a.id) || {}) || {}).cor || '#888';
          G.ul.appendChild(el('li',{class:'semc-linha aliado', html:
            `<span class="semc-dia curto"><b>${DIA_ABREV[a.dia]||''}</b></span><span class="semc-times"><i class="semc-chip" style="background:${hesc(c)}"></i>${hesc(a.nome)} <small>~${a.n}</small></span>`+
            `<span class="semc-tag paz">${_t('fica na nossa sede')}</span>`}));
        }
        raiz.appendChild(G.g);
      }
    } catch(err){ console.error('o cartão da semana:', err); }
    const b = el('button',{class:'bt destaque sem-abrir', texto: m.respondido || !vigente ? _t('Ver o planejamento') : _t('Abrir o planejamento')});
    b.onclick = ev => { ev.stopPropagation(); abrirPlanejamento(m); };
    raiz.appendChild(b);
    return raiz;
  }

  /* =======================================================
     O PLANEJAMENTO DA SEMANA, NUM POPUP (o dono, 29/09/2026: "transforme
     o planejamento da semana em um popup mais bem elaborado pra facilitar
     a tomada de decisão, refazendo todo o layout numa nova proposta").

     O cartão de segunda (a mensagem 'semana') ficou curto: a semana, o
     que já está decidido em uma linha por jogo e o botão que abre o
     planejamento. O popup tem três partes:
     - NO ALTO, a semana e o que a torcida tem pra gastar nela: o caixa,
       quem está apto pro estádio e as bombas no estoque;
     - À ESQUERDA, a pauta da semana em ordem de dia — os nossos jogos,
       os jogos de outros clubes na praça e os aliados que chegam —, cada
       um com a decisão tomada (ou o que falta) numa etiqueta de cor;
     - À DIREITA, o item escolhido por inteiro: o jogo, QUEM VAI ESTAR NA
       RUA (as torcidas do dia com a estimativa em barra, do lado da
       nossa), e as decisões em cartões grandes — a caravana (quantos, a
       estrada com o custo e o risco de emboscada, o trajeto praça por
       praça, a recepção da aliada), a rua (ir em paz ou atacar; o alvo;
       onde; o efetivo; as bombas), a investida nos outros jogos, a
       recepção dos aliados;
     - NO PÉ, o que a semana custa (os compromissos do planejamento), o
       que falta decidir e o botão que fecha o plano.
     No celular a pauta vira uma fita de abas em cima do item. As regras
     são as de sempre (js/gestao/planejamento.js): o popup só escreve o
     plano pelas mesmas funções do cartão de antes.
     ======================================================= */
  let planejamentoAberto = null;
  /* a mensagem da semana corrente (a de segunda), se houver */
  const msgDaSemana = e => (e.feed || []).find(m => m && m.kind === 'semana' && m.dados &&
    (m.dados.ano || e.data.ano) === e.data.ano && (m.dados.semana || e.data.semana) === e.data.semana) || null;
  /* a estimativa ("80 a 120") em números, pra barra */
  const faixaEmNumeros = f => { const n = String(f || '').match(/\d+/g); return n ? n.map(Number) : [0]; };

  function abrirPlanejamento(mArg){
    const e = E();
    if(!e || !e.torcida) return;
    if(planejamentoAberto) planejamentoAberto.fechar();
    const P = TO.planejamento, F = TO.feed, M = TO.mundo;
    const m = mArg || msgDaSemana(e);
    const semana = (m && m.dados && m.dados.semana) || e.data.semana, ano = (m && m.dados && m.dados.ano) || e.data.ano;
    const vigente = ano === e.data.ano && semana === e.data.semana;
    const fechado = !!(m && m.respondido) || !vigente;
    const cidades = ((m && m.dados && m.dados.cidades) || [e.torcida.mapa].concat(((e.patrimonio||{}).filiais||[]).map(f=>f.cidade)))
      .filter((c,i,a)=>a.indexOf(c)===i && M.cidade(c));
    let cidade = (m && m.abaSemana && cidades.includes(m.abaSemana)) ? m.abaSemana : cidades[0];
    let sel = null;
    const salvar = ()=>{ TO.estado.salvar(); };

    const fundo = el('div',{class:'plj-fundo'});
    const caixa = el('div',{class:'plj', role:'dialog'});
    caixa.setAttribute('aria-label', _t('Planejamento da semana'));
    fundo.appendChild(caixa);
    pausarTempo('planejamento');
    const fechar = ()=>{
      if(!fundo.isConnected) return;
      fundo.remove(); removeEventListener('keydown', tecla);
      planejamentoAberto = null;
      retomarTempo('planejamento');
      atualizarFeed(); pintarTopo();
    };
    const tecla = ev => { if(ev.key === 'Escape') fechar(); };
    addEventListener('keydown', tecla);
    fundo.addEventListener('click', ev => { if(ev.target === fundo) fechar(); });
    planejamentoAberto = {fechar, repintar: ()=>pintar()};

    /* ---------- os controles (os mesmos do cartão de antes, com outra cara) ---------- */
    const contador = (valor, min, max, passo, aoMudar)=>{
      const c = el('div',{class:'plj-cont'});
      const a = el('button',{texto:'−', title:_t('menos')}), b = el('button',{texto:'+', title:_t('mais')});
      a.disabled = fechado || valor <= min; b.disabled = fechado || valor >= max;
      a.onclick = ()=>aoMudar(Math.max(min, valor - passo));
      b.onclick = ()=>aoMudar(Math.min(max, valor + passo));
      c.append(a, el('b',{texto:String(valor)}), b);
      return c;
    };
    /* os cartões de escolha: título, a linha do que muda e, embaixo, o detalhe */
    const cartoes = (itens, atual, aoTrocar, cls)=>{
      const g = el('div',{class:'plj-cartoes'+(cls?' '+cls:'')});
      for(const it of itens){
        const b = el('button',{class:'plj-cartao'+(it.id===atual?' on':'')+(it.tom?' '+it.tom:''),
          html:`<b>${it.rot}</b>${it.nota?`<span>${it.nota}</span>`:''}${it.sub?`<small>${it.sub}</small>`:''}`});
        b.disabled = fechado || !!it.off;
        b.onclick = ()=>aoTrocar(it.id);
        g.appendChild(b);
      }
      return g;
    };
    const secao = (num, titulo, sub)=>{
      const s = el('section',{class:'plj-secao'});
      s.appendChild(el('h4',{html:`<i>${num}</i>${titulo}${sub?`<small>${sub}</small>`:''}`}));
      return s;
    };
    const campo = (rot, ...filhos)=>{
      const d = el('div',{class:'plj-campo'});
      d.appendChild(el('span',{class:'plj-rot', texto:rot}));
      const v = el('div',{class:'plj-val'});
      for(const f of filhos) if(f) v.appendChild(typeof f === 'string' ? el('span',{html:f}) : f);
      d.appendChild(v);
      return d;
    };
    const duelo = r =>
      `<div class="plj-duelo">${chipClube(r.clubes[0].id, r.clubes[0].cor)}<b>${r.clubes[0].nome}</b><i>×</i>`+
      `${chipClube(r.clubes[1].id, r.clubes[1].cor)}<b>${r.clubes[1].nome}</b></div>`;
    /* QUEM VAI ESTAR NA RUA: a nossa gente e as torcidas do dia, em barra */
    const naRua = (r, nossos)=>{
      const lista = r.torcidas.map(t=>({t, n:faixaEmNumeros(t.faixa)}));
      const teto = Math.max(1, nossos || 0, ...lista.map(x=>x.n[x.n.length-1] || 0));
      const d = el('div',{class:'plj-rua'});
      const linha = (nome, cls, n0, n1, txt)=>{
        const l = el('div',{class:'plj-rua-l '+cls});
        l.innerHTML = `<span class="plj-rua-n">${nome}</span><span class="plj-barra"><i style="width:${Math.round(100*n0/teto)}%"></i>`+
          (n1 > n0 ? `<i class="faixa" style="left:${Math.round(100*n0/teto)}%;width:${Math.round(100*(n1-n0)/teto)}%"></i>` : '')+`</span><small>${txt}</small>`;
        d.appendChild(l);
      };
      if(nossos != null) linha(`${chipTorcida(e.torcida.id, (M.coresDaTorcida(e.torcida)||{}).cor||'#888')}${_t('Nós')}`, 'nos', nossos, nossos, _t('{n} aptos', {n:nossos}));
      for(const {t, n} of lista)
        linha(`${chipTorcida(t.id, t.cor)}${linkTorcida(t.id, t.nome)}`, t.hostil ? 'hostil' : 'neutra', n[0], n[n.length-1] || n[0],
              String(t.faixa).replace(' a ', '–') + (t.hostil ? ' · '+_t('hostil') : '') + (t.deFora ? ' · '+_t('de fora') : ''));
      if(!lista.length) d.appendChild(el('p',{class:'plj-vazio', texto:_t('Ninguém mais na rua nesse dia.')}));
      return d;
    };

    /* ---------- a pauta da praça: os itens da lista ---------- */
    const DIA = ['',_t('SEG'),_t('TER'),_t('QUA'),_t('QUI'),_t('SEX'),_t('SÁB'),_t('DOM')];
    function pauta(){
      const pt = F.pautaDaCidade(e, cidade, semana, ano);
      const jogosSemana = (TO.competicoes.jogosDaSemana(e, e.torcida.clubeId, semana) || []).map(a => TO.estado.fichaDoJogo(e, a));
      const jogoDaLinha = l => {
        const advId = l.tipo === 'fora' ? l.advId : (l.grupo && (l.grupo.casa === e.torcida.clubeId ? l.grupo.vis : l.grupo.casa));
        return jogosSemana.find(j => j.advId === advId) || e.proximoJogo || null;
      };
      const itens = [];
      pt.linhas.forEach((r, i)=>{
        if(r.tipo === 'nosso' || r.tipo === 'fora') itens.push({chave:'nosso|'+i+'|'+(r.advId||r.grupo&&r.grupo.vis||''), tipo:'nosso', r, jogo:jogoDaLinha(r)});
        else itens.push({chave:'outro|'+((r.grupo&&r.grupo.chaveJogo)||i), tipo:'outro', r});
      });
      if(pt.aliados.length) itens.push({chave:'aliados', tipo:'aliados', aliados:pt.aliados});
      return {pt, itens};
    }
    /* o que está decidido (ou falta) em cada item: a etiqueta da lista */
    function situacao(it){
      if(it.tipo === 'nosso'){
        if(it.r.passou) return {txt:_t('já foi'), tom:'passou'};
        const p = P.plano(e, it.jogo);
        const est = it.r.tipo === 'fora' ? P.estimativaCaravana(e, it.jogo) : null;
        const car = est ? _t('{n} na caravana', {n:est.vao}) + ' · ' : '';
        /* (no jogo 3D a ida se decide no dia: em casa, no recado da partida; fora, na chegada) */
        if(idaNoDiaDo(e, it.jogo)) return {txt: it.r.tipo === 'fora' ? car + _t('a ida anda sozinha') : _t('a ida anda sozinha'), tom:'ok'};
        if(p.intencao === 'paz') return {txt: car + _t('em paz'), tom:'ok'};
        const alvo = p.alvoTorcida && M.torcida(p.alvoTorcida);
        if(!alvo) return {txt: car + _t('atacar: falta o alvo'), tom:'falta'};
        const onde = (P.ONDE_ATAQUE.find(o=>o.id===P.ondeDoPlano(p))||{}).rot || '';
        return {txt: car + _t('em cima da {nome}', {nome:alvo.nome}) + (onde ? ' · '+onde.toLowerCase() : ''), tom:'briga'};
      }
      if(it.tipo === 'outro'){
        if(it.r.passou) return {txt:_t('já foi'), tom:'passou'};
        const inv = it.r.grupo && it.r.grupo.chaveJogo ? (P.plano(e).investidas||{})[it.r.grupo.chaveJogo] : null;
        if(inv && inv.alvo){ const a = M.torcida(inv.alvo); return {txt:_t('investida contra {nome}', {nome:a ? a.nome : inv.alvo}), tom:'briga'}; }
        return {txt: it.r.temAlvo ? _t('deixar passar') : _t('ninguém hostil'), tom:'neutro'};
      }
      const n = it.aliados.length;
      return {txt:_tn(n, '{n} aliado chegando · fica na sede', '{n} aliados chegando · ficam na sede'), tom:'ok'};
    }

    /* ---------- o item por inteiro ---------- */
    function detNosso(it){
      const r = it.r, jogo = it.jogo, p = P.plano(e, jogo), fora = r.tipo === 'fora';
      const d = el('div',{class:'plj-det'});
      d.appendChild(el('header',{class:'plj-jogo', html:
        `<span class="plj-dia">${DIA[r.diaN]||''}<small>${r.hora||''}</small></span>${duelo(r)}`+
        `<small class="plj-onde">${r.comp||''}${r.estadio?` · ${r.estadio}`:''}${fora?` · ${_t('em {cidade}', {cidade:r.cidade||''})}`:` · ${_t('em casa')}`}</small>`}));
      const aptos = TO.membros && TO.membros.aptosParaOEstadio ? TO.membros.aptosParaOEstadio(e).length : null;
      const s0 = secao('', _t('Quem vai estar na rua'), _t('a estimativa do olheiro, do lado da nossa gente'));
      s0.classList.add('plj-leitura');
      s0.appendChild(naRua(r, aptos));
      d.appendChild(s0);
      if(r.passou || !vigente){ d.appendChild(el('p',{class:'plj-vazio', texto:_t('Esse jogo já passou.')})); return d; }
      let n = 1;
      /* A CARAVANA (fora): quantos, a estrada, o trajeto e a recepção */
      if(fora){
        const est = P.estimativaCaravana(e, jogo), rotas = P.rotas(e, jogo), rt = P.rotaEscolhida(e, jogo);
        const s = secao(n++, _t('Caravana'), _t('{valor} por cabeça · {n} aptos', {valor:U.dinheiro(est.porCabeca), n:est.aptos}));
        s.appendChild(campo(_t('Vão na caravana'),
          contador(est.vao, est.minimo, est.interessados, Math.max(1, Math.round(est.interessados/10)),
            v=>{ p.caravana = v; p.decidido = false; salvar(); pintar(); }),
          `<span class="plj-nota">${_t('custa {valor} à torcida', {valor:`<b class="negativo">${U.dinheiro(est.custo)}</b>`})}</span>`));
        if(rotas.length){
          const atual = p.rota || rotas[0].id;
          /* (o preço no cartão é o que a torcida paga por aquela estrada, com
             a gente de agora — o mesmo número do "custa" e do rodapé) */
          s.appendChild(campo(_t('A estrada'), cartoes(rotas.map(x=>({id:x.id, rot:x.nome,
            nota:_t('{valor} à torcida', {valor:U.dinheiro((P.estimativaCaravana(e, jogo, x.id) || est).custo)}),
            tom: x.risco > 25 ? 'risco' : '',
            sub: x.risco ? `<span class="plj-risco"><i style="width:${Math.min(100, Math.round(x.risco*2))}%"></i></span>${_t('emboscada {n}', {n:Math.round(x.risco)})}` : _t('sem hostil no caminho')})),
            atual, id=>{ p.rota = id; p.decidido = false; salvar(); pintar(); }, 'rotas')));
        }
        if(rt && rt.cidades.length > 1)
          s.appendChild(campo(_t('Trajeto'), el('div',{class:'plj-trajeto', html: rt.cidades.map((c,i)=>{
            const nome = (M.cidade(c)||{}).nome || c, h = P.hostilidade(e, c);
            return `<span class="${i===0?'saida':i===rt.cidades.length-1?'chegada':''}${h>40?' hostil':''}" title="${h>40?_t('praça hostil'):''}">${nome}</span>`;
          }).join('<i></i>')})));
        const aliadas = P.aliadasNaPracaDeles(e, jogo), ajuda = P.ajudaDe(e, jogo);
        const NR = {nada:_t('não vai receber'), hospedar:_t('hospedagem'), escolta:_t('hospedagem e escolta'), churrasco:_t('escolta e churrasco')};
        if(ajuda){
          const rec = P.recepcaoDe(ajuda.nivel);
          s.appendChild(campo(_t('Lá, quem recebe'), `${linkTorcida(ajuda.aliado, ajuda.nome)} · ${NR[ajuda.nivel]||ajuda.nivel}`+
            `${ajuda.escolta?' · '+_t('{n} na escolta', {n:ajuda.escolta}):''} <b class="${ajuda.nivel==='nada'?'negativo':'positivo'}">${_t('{n} rel.', {n:(rec.relacao>0?'+':'')+rec.relacao})}</b>`));
        } else if(aliadas.length && !fechado){
          const b = el('button',{class:'plj-bt', texto:_t('Pedir ajuda à {nome}', {nome:aliadas[0].nome})});
          b.onclick = ()=>{ const rr = P.pedirAjuda(e, aliadas[0].id, jogo); if(!rr) return;
            aviso(rr.nivel==='nada' ? _t('A {nome} não vai receber a gente.', {nome:rr.nome}) : _t('A {nome} topou: {ajuda}.', {nome:rr.nome, ajuda:NR[rr.nivel]}), rr.nivel==='nada'?'ruim':'boa');
            salvar(); pintarTopo(); pintar(); };
          s.appendChild(campo(_t('Aliada lá'), aliadas.map(a=>linkTorcida(a.id,a.nome)).join(', '), b));
        }
        d.appendChild(s);
      }
      /* A RUA: em paz ou atacando; o alvo, onde, o efetivo e as bombas */
      const s2 = secao(n++, _t('Na rua'), fora ? _t('na cidade deles') : _t('na nossa praça'));
      /* A IDA É NO DIA (o jogo 3D, 07/10/2026; o dono: "Isso acaba com a
         necessidade do planejamento antecipado do dia de jogo em casa"): em
         casa, quem decide se ataca é o jogador, no dia — o recado da
         partida pergunta se ele assume a ida (o presidente a pé na frente
         do bonde, caçando quem quiser no caminho) ou vai em paz. Aqui
         ficam só as bombas */
      /* (e FORA, o dono, 07/10/2026: "o planejamento antecipado continua
         principalmente pra decidir quantos irão viajar, mas assim que chegar
         na cidade visitada vai perguntar se quer fazer o trajeto até o
         estádio em paz [...] ou quer assumir a partir daí": aqui fica a
         caravana, e o ataque sai) */
      const idaNoDia = jogo ? idaNoDiaDo(e, jogo) : false;
      if(idaNoDia)
        s2.appendChild(el('p',{class:'plj-nota plj-ida', html: fora
          ? _t('Fora, o bonde anda sozinho de onde a caravana descer até o estádio. Se uma rival chegar perto no caminho, <b>você assume o bonde</b> antes da briga. Aqui se decide a viagem.')
          : _t('Em casa, o bonde sai sozinho da sede e anda até o estádio. Se uma rival chegar perto no caminho, <b>você assume o bonde</b> antes da briga.')}));
      const briga = !idaNoDia && p.intencao !== 'paz';
      const alvos = fora ? P.alvosDaViagem(e, {advId:(jogo && jogo.advId) || r.advId})
                         : (()=>{ const doJogo = new Set([...M.torcidasDe(r.grupo.casa), ...M.torcidasDe(r.grupo.vis)].map(o=>o.id));
                                  return P.alvosNaRua(e, {dia:r.grupo.dia}).filter(a=>doJogo.has(a.id)); })();
      let onde = P.ondeDoPlano(p);
      if(!idaNoDia) s2.appendChild(cartoes([
        {id:'paz', rot:_t('Ir em paz'), nota:_t('portão, bandeira e bateria'), sub:_t('ninguém arrisca nada')},
        {id:'atacar', rot:_t('Atacar'), nota: alvos.length ? _tn(alvos.length, '{n} alvo possível', '{n} alvos possíveis') : _t('ninguém pra atacar'),
         sub:_t('prestígio em jogo, feridos e presos'), off:!alvos.length, tom:'briga'}
      ], briga ? 'atacar' : 'paz', id=>{
        if(id==='paz') P.definirIntencao(e, 'paz', jogo);
        else P.definirAtaque(e, {alvo: p.alvoTorcida || (alvos[0]&&alvos[0].id), onde, bombas:p.bombas}, jogo);
        salvar(); pintar();
      }, 'dupla'));
      if(briga && alvos.length){
        const alvoAtual = alvos.find(a=>a.id===p.alvoTorcida) ? p.alvoTorcida : alvos[0].id;
        s2.appendChild(campo(_t('Contra quem'), cartoes(alvos.map(a=>({id:a.id, rot:a.nome,
          nota:`${String(a.faixa).replace(' a ','–')}`, sub:`${_t('relação {n}', {n:Math.round(a.relacao)})}${a.aliada?' · '+_t('aliada'):''}`, tom:a.aliada?'aliada':''})),
          alvoAtual, id=>{ P.definirAtaque(e, {alvo:id, onde, bombas:p.bombas, efetivo:p.efetivoAtaque}, jogo); salvar(); pintar(); })));
        s2.appendChild(campo(_t('Onde'), cartoes(P.ONDE_ATAQUE.map(o=>({id:o.id, rot:o.rot, sub:o.nota})), onde,
          id=>{ onde = id; P.definirAtaque(e, {alvo:alvoAtual, onde, bombas:p.bombas, efetivo:p.efetivoAtaque}, jogo); salvar(); pintar(); })));
        if(!fora){
          const f = P.efetivoDoAtaque(e, jogo);
          const ef = p.efetivoAtaque != null ? U.limitar(p.efetivoAtaque, f.piso, f.teto) : f.teto;
          s2.appendChild(campo(_t('Efetivo'), contador(ef, f.piso, f.teto, Math.max(1, Math.round(f.teto/10)),
            v=>{ P.definirAtaque(e, {alvo:alvoAtual, onde, bombas:p.bombas, efetivo:v}, jogo); salvar(); pintar(); }),
            `<span class="plj-nota">${_t('de {n} · menos gente rende mais prestígio', {n:f.teto})}</span>`));
        }
      }
      if(idaNoDia || (briga && onde !== 'arredores')) s2.appendChild(campoDoBote(p, ()=>{ salvar(); pintar(); }));
      const tem = (e.estoque||{}).bombas || 0;
      const podeComprar = fora ? 0 : Math.floor(Math.max(0, e.dinheiro) / TO.patrimonio.precoBomba(e));
      const leva = U.limitar(p.bombas || 0, 0, tem + podeComprar);
      s2.appendChild(campo(_t('Bombas'), contador(leva, 0, tem + podeComprar, 1,
          v=>{ if(v > tem) TO.patrimonio.comprarBombas(e, v - tem); p.bombas = Math.min(v, (e.estoque||{}).bombas||0); p.decidido=false; salvar(); pintarTopo(); pintar(); }),
        `<span class="plj-nota">${tem ? _t('{n} no estoque', {n:tem}) : (fora ? _t('estoque vazio') : _t('estoque vazio'))}${!fora ? ' · '+_t('{valor} cada a mais', {valor:U.dinheiro(TO.patrimonio.precoBomba(e))}) : ''}</span>`));
      d.appendChild(s2);
      return d;
    }
    function detOutro(it, emCasa){
      const r = it.r, p = P.plano(e);
      const d = el('div',{class:'plj-det'});
      d.appendChild(el('header',{class:'plj-jogo', html:
        `<span class="plj-dia">${DIA[r.diaN]||''}<small>${r.hora||''}</small></span>${duelo(r)}`+
        `<small class="plj-onde">${r.comp||''}${r.estadio?` · ${r.estadio}`:''} · ${_t('jogo de outros clubes na praça')}</small>`}));
      const s0 = secao('', _t('Quem vai estar na rua'), _t('as torcidas do jogo, na nossa praça'));
      s0.classList.add('plj-leitura');
      s0.appendChild(naRua(r, null));
      d.appendChild(s0);
      if(r.passou || !vigente || !r.grupo || !r.grupo.chaveJogo){ d.appendChild(el('p',{class:'plj-vazio', texto: r.passou ? _t('Esse jogo já passou.') : _t('Nada a decidir.')})); return d; }
      const inv = (p.investidas||{})[r.grupo.chaveJogo];
      /* NA CIDADE, CONTRA QUALQUER RIVAL HOSTIL (dono, 23/11/2026, com o
         print do Ceará × Sport: "deve dar a opção de atacar a jovem sport e
         a gang da ilha"). Era só contra quem estava de −55 pra baixo
         (13/11/2026); a pergunta da diretoria na véspera continua só pra
         esses, mas na mão o jogador pode investir contra qualquer hostil */
      const hostis = r.torcidas.filter(t=>t.hostil);
      void emCasa;
      const ondes = emCasa ? P.ONDE_ATAQUE : P.ONDE_ATAQUE.filter(o=>o.id!=='arredores');
      const base = emCasa ? {como:'arredores', olheiro:null} : {como:'ida', olheiro:'avenida', filial:cidade};
      const s = secao(1, _t('A nossa investida'), _t('só aparece na cidade e só para o tempo se for marcada'));
      s.appendChild(cartoes([
        {id:'passa', rot:_t('Deixar passar'), nota:_t('o jogo corre sozinho'), sub:_t('o dia segue no ritmo de sempre')},
        {id:'ataca', rot:_t('Investir'), nota: hostis.length ? _tn(hostis.length, '{n} hostil na rua', '{n} hostis na rua') : _t('ninguém hostil'),
         sub:_t('custa 1 ação · o nosso bonde vai até eles'), off:!hostis.length, tom:'briga'}
      ], inv && inv.alvo ? 'ataca' : 'passa', id=>{
        if(id==='passa') P.definirInvestida(e, r.grupo.chaveJogo, null);
        else P.definirInvestida(e, r.grupo.chaveJogo, Object.assign({alvo:(inv&&inv.alvo)||hostis[0].id}, base));
        salvar(); pintar();
      }, 'dupla'));
      if(inv && inv.alvo){
        s.appendChild(campo(_t('Contra quem'), cartoes(hostis.map(t=>({id:t.id, rot:t.nome, nota:String(t.faixa).replace(' a ','–')})),
          inv.alvo, id=>{ P.definirInvestida(e, r.grupo.chaveJogo, Object.assign({}, inv, {alvo:id})); salvar(); pintar(); })));
        s.appendChild(campo(_t('Onde'), cartoes(ondes.map(o=>({id:o.id, rot:o.rot, sub:o.nota})),
          (ondes.find(o=>o.como===inv.como && (o.olheiro||null)===(inv.olheiro||null))||ondes[ondes.length-1]).id,
          id=>{ const o = P.ONDE_ATAQUE.find(x=>x.id===id); P.definirInvestida(e, r.grupo.chaveJogo, Object.assign({}, inv, {como:o.como, olheiro:o.olheiro})); salvar(); pintar(); })));
        if(inv.como === 'ida') s.appendChild(campoDoBote(p, ()=>{ salvar(); pintar(); }));
      }
      d.appendChild(s);
      return d;
    }
    function detAliados(it){
      const d = el('div',{class:'plj-det'});
      d.appendChild(el('header',{class:'plj-jogo', html:`<span class="plj-dia">${_t('ALIADOS')}</span><div class="plj-duelo"><b>${_t('Quem chega na nossa praça')}</b></div>`+
        `<small class="plj-onde">${_t('aliado sempre fica na nossa sede: nada a decidir')}</small>`}));
      let k = 1;
      const rc = P.recepcaoDe('hospedar');
      for(const a of it.aliados){
        const pago = ((P.plano(e).pago)||{})[a.id];
        const s = secao(k++, linkTorcida(a.id, a.nome), `${_t('~{n} aliados', {n:a.n})} · ${DIA[a.dia]||''}${pago?' · '+_t('resolvido'):''}`);
        s.classList.add('plj-leitura');
        s.appendChild(el('p',{class:'plj-nota', html:_t('Ficam na nossa sede ({nota}). <b>{valor}</b> no dia do jogo · relação <b class="positivo">{n}</b>.',
          {nota:rc.nota, valor:U.dinheiro(rc.porCabeca * a.n), n:(rc.relacao>0?'+':'')+rc.relacao})}));
        d.appendChild(s);
      }
      return d;
    }

    /* ---------- a montagem ---------- */
    /* A ROLAGEM E O FOCO NÃO SE PERDEM AO REPINTAR (o dono, 29/09/2026: "Toda
       vida que clico em diminuir ou aumentar quantidade de bombas ou de
       envolvidos em caravana ou briga no planejamento a tela volta pro topo.
       Corrija isso."). O `pintar` refaz a caixa inteira, então quem rola — o
       item (pra baixo), a pauta e as abas de praça (no celular, de lado) —
       nasce de novo com a rolagem no zero, e o botão apertado morre junto (o
       teclado perdia o lugar a cada aperto). Antes de refazer guarda a
       rolagem de cada um e o lugar do foco; depois devolve, já com a caixa
       desenhada (se o conteúdo novo é mais curto, o navegador segura no fim
       dele). O foco volta pro botão que ficou no mesmo lugar, ou pro irmão
       dele se aquele desligou (o + que bateu no teto). Outro item da pauta,
       ou outra praça, é outro conteúdo: esse começa do alto. */
    const ROLAM = ['.plj-pracas', '.plj-lista', '.plj-det'];
    let vista = {cidade:null, sel:null};
    const lugarDe = no => { const l = []; for(let n = no; n !== caixa; n = n.parentNode) l.unshift(Array.from(n.parentNode.children).indexOf(n)); return l; };
    function pintar(){
      const {pt, itens} = pauta();
      if(!itens.some(x=>x.chave === sel)) sel = (itens.find(x=>x.tipo==='nosso' && !x.r.passou) || itens.find(x=>!(x.r && x.r.passou)) || itens[0] || {}).chave || null;
      /* (a primeira pintura, com a caixa ainda fora da página, não tem o que guardar) */
      const noAr = caixa.isConnected, ativo = document.activeElement;
      const rolagem = noAr ? ROLAM.map(s=>{ const n = caixa.querySelector(s); return [s, n ? n.scrollTop : 0, n ? n.scrollLeft : 0]; }) : [];
      const focado = noAr && ativo !== caixa && caixa.contains(ativo) ? {lugar:lugarDe(ativo), tag:ativo.tagName, cls:ativo.classList[0]} : null;
      caixa.innerHTML = '';
      /* o alto: a semana e o que a torcida tem */
      const d0 = TO.estado.dataDaSemana(ano, semana, 1), d6 = TO.estado.dataDaSemana(ano, semana, 7);
      const dd = d => `${String(d.getDate()).padStart(2,'0')}/${String(d.getMonth()+1).padStart(2,'0')}`;
      const aptos = TO.membros && TO.membros.aptosParaOEstadio ? TO.membros.aptosParaOEstadio(e).length : 0;
      const topo = el('header',{class:'plj-topo'});
      topo.innerHTML = `<div class="plj-titulo"><small>${_t('Planejamento')}</small><h2>${_t('Semana {n}', {n:semana})}<span>${_t('{de} a {ate}', {de:dd(d0), ate:dd(d6)})}</span></h2>`+
        (m && m.respondido ? `<em class="plj-selo">${_t('plano fechado')}</em>` : !vigente ? `<em class="plj-selo">${_t('semana passada')}</em>` : '')+`</div>`+
        `<div class="plj-kpis"><span><small>${_t('Caixa')}</small><b class="${e.dinheiro<0?'negativo':''}">${U.dinheiro(e.dinheiro)}</b></span>`+
        `<span><small>${_t('Aptos pro estádio')}</small><b>${aptos}</b></span>`+
        `<span><small>${_t('Bombas no estoque')}</small><b>${(e.estoque||{}).bombas||0}</b></span></div>`;
      const x = el('button',{class:'plj-x', texto:'×', title:_t('Fechar (Esc)')});
      x.onclick = fechar;
      topo.appendChild(x);
      caixa.appendChild(topo);
      /* as praças (a sede e cada subsede) */
      if(cidades.length > 1){
        const abas = el('div',{class:'plj-pracas'});
        for(const c of cidades){
          const b = el('button',{class:'plj-praca'+(c===cidade?' on':''), html:`${(M.cidade(c)||{}).nome||c}<small>${c===e.torcida.mapa?_t('sede'):_t('subsede')}</small>`});
          b.onclick = ()=>{ cidade = c; if(m) m.abaSemana = c; sel = null; pintar(); };
          abas.appendChild(b);
        }
        caixa.appendChild(abas);
      }
      const meio = el('div',{class:'plj-meio'});
      /* a pauta, em ordem de dia */
      const lista = el('nav',{class:'plj-lista'});
      if(!pt.emCasa && vigente){
        const nucleo = TO.membros.aptosDaFilial ? TO.membros.aptosDaFilial(e, cidade).length : 0;
        lista.appendChild(el('p',{class:'plj-nucleo', html:_t('<b>{n}</b> do núcleo de {cidade} de pé', {n:nucleo, cidade:(M.cidade(cidade)||{}).nome||''})}));
      }
      for(const it of itens){
        const st = situacao(it);
        const r = it.r;
        const b = el('button',{class:'plj-item '+it.tipo+(it.chave===sel?' on':'')+(r&&r.passou?' passou':'')});
        b.innerHTML = it.tipo === 'aliados'
          ? `<span class="plj-dia">${_t('ALI')}</span><span class="plj-item-c"><b>${_t('Aliados na cidade')}</b><em class="${st.tom}">${st.txt}</em></span>`
          : `<span class="plj-dia">${DIA[r.diaN]||''}<small>${r.hora||''}</small></span><span class="plj-item-c"><b>${it.tipo==='nosso'?'<i class="plj-nosso"></i>':''}${r.clubes[0].nome} × ${r.clubes[1].nome}</b><em class="${st.tom}">${st.txt}</em></span>`;
        b.onclick = ()=>{ sel = it.chave; pintar(); };
        lista.appendChild(b);
      }
      if(!itens.length) lista.appendChild(el('p',{class:'plj-vazio', texto:_t('Nenhum jogo nesta praça na semana.')}));
      meio.appendChild(lista);
      const it = itens.find(x=>x.chave === sel);
      const det = it ? (it.tipo === 'nosso' ? detNosso(it) : it.tipo === 'outro' ? detOutro(it, pt.emCasa) : detAliados(it))
                     : el('div',{class:'plj-det', html:`<p class="plj-vazio">${_t('Nada pra planejar nesta semana.')}</p>`});
      meio.appendChild(det);
      caixa.appendChild(meio);
      /* o pé: o que custa, o que falta e o botão que fecha */
      const pe = el('footer',{class:'plj-pe'});
      let comp = null;
      try { comp = P.compromissos(e); } catch(_){ comp = null; }
      const falta = vigente && e.proximoJogo ? P.falta(e) : [];
      const custo = el('div',{class:'plj-custo'});
      if(comp && comp.itens.length){
        custo.innerHTML = `<small>${_t('A semana custa')}</small><b class="${comp.pendente?'negativo':''}">${U.dinheiro(comp.total)}</b>`+
          `<span>${comp.itens.map(c=>`${c.rot}${c.v ? ' · '+U.dinheiro(c.v) : c.tipo==='acao' ? ' · '+_t('1 ação') : ''}`).join(' — ')}</span>`;
      } else custo.innerHTML = `<small>${_t('A semana custa')}</small><b>${U.dinheiro(0)}</b>`;
      pe.appendChild(custo);
      if(falta.length) pe.appendChild(el('div',{class:'plj-falta', html:`<small>${_t('Falta decidir')}</small><span>${falta.join(' · ')}</span>`}));
      const bts = el('div',{class:'plj-bts'});
      const depois = el('button',{class:'plj-bt', texto: fechado ? _t('Fechar') : _t('Decidir depois')});
      depois.onclick = fechar;
      bts.appendChild(depois);
      if(m && !m.respondido && vigente && (m.botoes||[]).some(b=>b.id==='fechar')){
        const ok = el('button',{class:'plj-bt destaque', texto:_t('Fechar o planejamento')});
        ok.disabled = falta.length > 0;
        if(falta.length) ok.title = _t('Falta: {o}', {o:falta.join(', ')});
        ok.onclick = ()=>{ fechar(); responderMensagem(m.id, 'fechar'); };
        bts.appendChild(ok);
      }
      pe.appendChild(bts);
      caixa.appendChild(pe);
      if(noAr){
        /* o foco primeiro e a rolagem por último: se o navegador não segurar
           o `preventScroll`, é a rolagem devolvida que fica */
        let n = focado && focado.lugar.reduce((x, i)=>x && x.children[i], caixa);
        if(n && n.disabled) n = n.parentNode.querySelector('button:not(:disabled)');
        if(n && n.tagName === focado.tag && n.classList[0] === focado.cls) n.focus({preventScroll:true});
        const zera = {'.plj-det': cidade !== vista.cidade || sel !== vista.sel, '.plj-lista': cidade !== vista.cidade};
        for(const [s, t, l] of rolagem){
          const no = caixa.querySelector(s);
          if(no && !zera[s]){ no.scrollTop = t; no.scrollLeft = l; }
        }
      }
      vista = {cidade, sel};
    }
    pintar();
    document.body.appendChild(fundo);
    const foco = caixa.querySelector('.plj-item.on') || caixa.querySelector('.plj-x');
    if(foco) try{ foco.focus({preventScroll:true}); }catch(_){}
  }

  function cartaoMensagem(e, m){
    const art = el('article',{class:`msg kind-${m.kind||'msg'} peso-${m.peso}`+
      (m.tipo ? ' '+m.tipo : '') + (m.respondido ? ' respondida' : ''), 'data-id': m.id});
    /* a voz 'torcida' é a própria torcida falando (status, intermediação),
       e a 'eixo' é o eixo de aliança: nesses dois a origem é o nome */
    /* "Mensagem da Mancha Azul do CSA": o clube só entra quando o nome
       da torcida não traz ele (dono, 15/10/2026) */
    const mensagemDe = d => {
      const o = TO.mundo.torcida(d.de) || {};
      const clube = o.clube && !String(d.nome).includes(o.clube) ? ' ' + TO.genero.d('clube', o.clube) : '';
      return _t('Mensagem da {torcida}', {torcida: linkTorcida(d.de, d.nome) + escHTML(clube)});
    };
    const quem = m.voz === 'torcida' && m.dados && m.dados.nome
      ? (m.dados.mensagem ? mensagemDe(m.dados) : linkTorcida(m.dados.de, m.dados.nome))
      : m.voz === 'eixo' && m.dados && m.dados.nome
      ? linkEixo(m.dados.de, m.dados.nome) : (ROT_VOZ[m.voz] || _t('Diplomacia'));
    art.appendChild(el('div',{class:'msg-cab', html:
      `<span class="msg-voz">${quem}</span>`}));
    /* os convites do mês: uma frase só e a lista (dono, 14 e 15/10/2026) */
    if(m.kind === 'convites')
      art.appendChild(el('p',{class:'msg-txt', texto: _t('Chefe, nossos aliados enviaram os convites das festas de aniversário deles. Responda quais iremos.')}));
    else if(m.texto)
      art.appendChild(el('p',{class:'msg-txt', html: linkificarNomes(m.texto)}));

    /* A SEMANA SEM ANEXO (correção do dono, 17/09/2026): o save tira o
       `dados` de toda mensagem com mais de 90 dias pra caber no
       navegador (`paraGravar`), e a tabela do planejamento lia
       `m.dados.ano` sem perguntar. Uma exceção aqui derrubava o desenho
       do feed inteiro — e o cartão que segurava o tempo, mais novo,
       nunca chegava à tela. Sem anexo, a segunda antiga é só a linha
       de registro. */
    if(m.kind === 'semana'){
      if(m.dados) art.appendChild(cartaoSemana(e, m));
      else {
        const q = m.quando || {};
        art.appendChild(el('div',{class:'msg-txt fraco', texto:
          _t('Planejamento da semana {s} de {a} — registro antigo, sem o detalhe.',
             {s:q.semana || '?', a:q.ano || '?'})}));
      }
    }

    if(m.kind === 'mes-financeiro' && m.dados) art.appendChild(cartaoDoMes(m.dados));

    /* O RELATÓRIO DO OLHEIRO É TABELA (decisão do dono, 17/08/2026):
       coluna 1 a competição, o dia e o jogo com a cor de cada clube;
       coluna 2 as torcidas do jogo, cada uma com sua cor e estimativa. */
    const tab = m.dados && m.dados.tabela;
    if(tab && tab.length){
      const tb = el('table',{class:'tab-olheiro'});
      for(const r of tab){
        const tr = el('tr');
        tr.appendChild(el('td',{class:'to-jogo', html:
          `<small>${r.comp || ''}${r.dia ? ` · ${r.dia}` : ''}</small>`+
          `<div>${chipClube(r.clubes[0].id, r.clubes[0].cor)}${r.clubes[0].nome}`+
          `<span class="to-x">×</span>`+
          `${chipClube(r.clubes[1].id, r.clubes[1].cor)}${r.clubes[1].nome}</div>`}));
        tr.appendChild(el('td',{class:'to-torcidas', html:
          r.torcidas.map(t=>
            `<div${t.hostil ? '' : ' class="to-mansa"'}>`+
            `${chipTorcida(t.id, t.cor)}${linkificarNomes(t.nome)} <span class="to-faixa">`+
            `${_t('{faixa} membros', {faixa:String(t.faixa).replace(' a ','–')})}</span></div>`)
            .join('') || `<div class="to-mansa">${_t('ninguém na rua')}</div>`}));
        tb.appendChild(tr);
      }
      art.appendChild(tb);
    }

    /* QUEM PÕE GENTE NO ESTÁDIO É TABELA (pedido do dono, 26/08/2026):
       linha única, uma coluna por torcida, com a cor primária na borda
       esquerda de cada uma. Mandantes primeiro, visitantes depois. */
    /* A TABELA SÓ ANTES DO APITO (pedido do dono, 10/10/2026): com o
       dia andando ela ficava a partida inteira ocupando o cartão */
    const pres = m.kind === 'partida' && m.dados && m.dados.presenca;
    if(pres && pres.length && !m.dados.iniciada && !m.respondido && !itnNaMensagem(m)){
      const rolinho = el('div',{class:'rolo-presenca'});
      const tb = el('table',{class:'tab-presenca'});
      const tr = el('tr');
      const ordem = [...pres].sort((a,b)=>
        (b.casa?1:0)-(a.casa?1:0) || b.n-a.n);
      for(const p of ordem){
        const o = TO.mundo.torcida(p.id) || {};
        const cor = (TO.mundo.coresDaTorcida(o) || {}).cor || '#888';
        tr.appendChild(el('td',{class: p.casa ? '' : 'fora',
          estilo:{borderLeftColor:cor},
          title: p.casa ? _t('torcida do mandante') : _t('torcida do visitante'),
          html:`<span>${linkTorcida(p.id, p.nome)}</span><b>${p.n}</b>`}));
      }
      tb.appendChild(tr);
      rolinho.appendChild(tb);
      art.appendChild(rolinho);
    }

    /* O BLOCO DA RECEPÇÃO DE ALIADO (pedido do dono, 28/08/2026):
       abaixo da tabela dos jogos, cada aliado que vem pra cidade com o
       número exato de membros e os quatro botões — cada um com o
       custo. A escolha fica anotada e a conta vira no dia do jogo;
       depois de paga, os botões apagam. */
    const alds = m.kind === 'olheiro' && m.dados && m.dados.aliados;
    if(alds && alds.length){
      const P2 = TO.planejamento;
      const bloco = el('div',{class:'bloco-recepcao'});
      bloco.appendChild(el('div',{class:'rec-titulo',
        texto:_t('Aliados na cidade — ficam na nossa sede')}));
      for(const a of alds){
        const pago = ((P2.plano(e).pago)||{})[a.id];
        const linha = el('div',{class:'rec-aliado'+(pago?' pago':'')});
        linha.appendChild(el('div',{class:'rec-nome', html:
          `<b>${linkTorcida(a.id, a.nome)}</b> <span class="fraco">(${a.clube}) · `+
          `${_t('vêm {n} · jogo {dia}', {n:a.n, dia:(a.dia>=1 && a.dia<=7) ? _t(['','seg','ter','qua','qui','sex','sáb','dom'][a.dia]) : _t('dia {n}', {n:a.dia})})}</span>`+
          (pago ? ` <span class="tag">${_t('resolvido')}</span>` : '')}));
        const bts = el('div',{class:'rec-botoes'});
        const atual = P2.nivelDe(e, a.id);
        for(const r of []){
          const custo = r.porCabeca * a.n;
          const b = el('button',{class:'rec-bt'+(atual===r.id?' on':''),
            html:`${r.rot}<small>${custo ? U.dinheiro(custo) : _t('de graça')}`+
                 ` · ${_t('{n} rel.', {n:(r.relacao>0?'+':'')+r.relacao})}</small>`});
          b.disabled = !!pago;
          b.onclick = ()=>{
            P2.definirRecepcao(e, a.id, r.id);
            for(const x of bts.children) x.classList.remove('on');
            b.classList.add('on');
            TO.estado.salvar();
          };
          bts.appendChild(b);
        }
        linha.appendChild(bts);
        bloco.appendChild(linha);
      }
      art.appendChild(bloco);
    }

    /* A LISTA DE ANIVERSÁRIOS DO MÊS (pedido do dono, 08/09/2026): cada
       aliada numa linha com a data, a idade e o seu Ir / Não ir. Quem
       já tem resposta mostra a etiqueta e apaga os botões. */
    const anivs = m.kind === 'aniversarios' && m.dados && m.dados.lista;
    if(anivs && anivs.length){
      const REL = TO.relacoes.REL;
      const bloco = el('div',{class:'bloco-recepcao bloco-anivs'});
      for(const a of anivs){
        const linha = el('div',{class:'rec-aliado'+(a.resposta?' pago':'')});
        linha.appendChild(el('div',{class:'rec-nome', html:
          `<b>${linkTorcida(a.torcida, a.nome)}</b> <span class="fraco">· `+
          `${_t('dia {data} · {n} anos', {data:a.data, n:a.idade})}</span>`+
          (a.resposta === 'ir' ? ` <span class="tag">${_t('vamos')}</span>`
           : a.resposta === 'nao' ? ` <span class="tag">${_t('não vamos')}</span>` : '')}));
        if(!a.resposta){
          const bts = el('div',{class:'rec-botoes'});
          const opcoes = [
            [_t('Ir pra festa'), `${U.dinheiro(2000)} · ${_t('{n} rel.', {n:'+'+REL.irAniversario})}`, true],
            [_t('Não ir'), _t('−{n} rel. · −2 prestígio', {n:REL.furarAniversario}), false]];
          for(const [rot, nota, ir] of opcoes){
            const b = el('button',{class:'rec-bt'+(ir?' on':''),
              html:`${rot}<small>${nota}</small>`});
            b.onclick = ()=>{
              const r = TO.feed.responderAniversario(e, m.id, a.torcida, ir);
              if(!r.ok) return;
              TO.estado.salvar();
              atualizarFeed(); pintarTopo();
              /* respondida a última aliada, o relógio volta a andar na
                 hora — é o que `responderMensagem` faz por toda decisão;
                 sem isto o feed ficava parado até outra coisa acordar o
                 relógio (delay visto pelo dono, 08/09/2026) */
              if(r.fechou){ redesenhar(); if(!TO.feed.travado(e)) retomarTempo('decisao'); }
            };
            bts.appendChild(b);
          }
          linha.appendChild(bts);
        }
        bloco.appendChild(linha);
      }
      art.appendChild(bloco);
    }

    /* OS CONVITES DO MÊS NUMA MENSAGEM SÓ (pedido do dono, 14/10/2026):
       "no feed deve ser somente a lista com as torcidas, as datas e os
       botões, todos na mesma linha". Uma linha por aliada: o nome, o dia
       e o Ir / Não ir — o custo de cada um no título do botão. Respondida,
       a linha fica com os dois botões travados e o escolhido aceso (a
       régua da entrevista e da recepção). A resposta é a da pauta da
       reunião, então o que se responde aqui aparece lá. */
    if(m.kind === 'convites'){
      const lista = TO.feed.convitesDe(e, m);
      const REL = TO.relacoes.REL;
      const bloco = el('div',{class:'bloco-recepcao conv-lista'});
      for(const a of lista){
        const linha = el('div',{class:'conv-linha'+(a.resposta?' pago':'')});
        linha.appendChild(el('span',{class:'conv-nome', html:linkTorcida(a.torcida, a.nome)}));
        linha.appendChild(el('span',{class:'conv-data', texto:a.data}));
        const travada = !!a.resposta || !!m.respondido;
        for(const [rot, dica, ir, id] of [
            [_t('Ir'), _t('R$ 2.000 · +{n} rel.', {n:REL.irAniversario}), true, 'ir'],
            [_t('Não ir'), _t('−{n} rel. · −2 prestígio', {n:REL.furarAniversario}), false, 'nao']]){
          const b = el('button',{class:'rec-bt conv-bt'+(a.resposta === id ? ' on' : ''), texto:rot, title:dica});
          b.disabled = travada;
          b.onclick = ()=>{
            const r = TO.feed.responderConvite(e, m.id, a.torcida, ir);
            if(!r.ok) return;
            TO.estado.salvar();
            atualizarFeed(); pintarTopo();
            if(r.fechou){ redesenhar(); if(!TO.feed.travado(e)) retomarTempo('decisao'); }
          };
          linha.appendChild(b);
        }
        bloco.appendChild(linha);
      }
      art.appendChild(bloco);
    }

    /* A ENTREVISTA (pedido do dono, 18/09/2026): a mesma régua da
       lista de aniversários — cada pergunta tem a resposta própria,
       dentro do cartão, e a mensagem só fecha quando todas tiverem
       resposta.

       A RESPOSTA FICA À VISTA (pedido do dono, 19/09/2026): antes, a
       pergunta respondida PERDIA os botões e virava uma etiqueta — e
       como o cartão nem era repintado (ver `estadoDaMsg`), o clique
       parecia não ter feito nada. Agora é a régua da recepção de
       aliado: os botões continuam lá, o escolhido acende e todos
       travam. E o acender é imediato, na mão, antes de qualquer
       repinte — quem clicou vê na hora que pegou. */
    const perguntasEntrevista = m.kind === 'entrevista' && m.dados && m.dados.perguntas;
    if(perguntasEntrevista && perguntasEntrevista.length){
      const bloco = el('div',{class:'bloco-recepcao bloco-anivs'});
      for(const p of perguntasEntrevista){
        const linha = el('div',{class:'rec-aliado'+(p.resposta?' pago':'')});
        const opcResp = p.resposta && (p.opcoes||[]).find(x=>x.id===p.resposta);
        linha.appendChild(el('div',{class:'rec-nome', html:
          `<b>${p.texto}</b>`+
          /* a etiqueta diz só "respondido": QUAL foi a resposta está
             logo abaixo, no botão aceso — repetir o rótulo inteiro aqui
             quebrava a linha em duas e dizia a mesma coisa duas vezes */
          (opcResp ? ` <span class="tag">${_t('respondido')}</span>` : '')}));
        const bts = el('div',{class:'rec-botoes'});
        for(const o of (p.opcoes||[])){
          const b = el('button',{class:'rec-bt'+(p.resposta===o.id?' on':''), html:
            `${o.rot}<small>${o.nota||''}</small>`});
          b.disabled = !!p.resposta;
          b.onclick = ()=>{
            const r = TO.feed.responderEntrevista(e, m.id, p.id, o.id);
            if(!r.ok) return;
            /* o retorno visual vem primeiro, sem esperar o repinte */
            for(const x of bts.children){ x.classList.remove('on'); x.disabled = true; }
            b.classList.add('on');
            TO.estado.salvar();
            atualizarFeed(); pintarTopo();
            if(r.fechou){ redesenhar(); if(!TO.feed.travado(e)) retomarTempo('decisao'); }
          };
          bts.appendChild(b);
        }
        linha.appendChild(bts);
        bloco.appendChild(linha);
      }
      art.appendChild(bloco);
    }

    /* A FICHA DA OPERAÇÃO (o roteiro do dono, 30/09/2026): "OPERAÇÃO EM
       ANDAMENTO — Alvo, Equipe, Recompensa potencial, Exposição, Suspeita,
       Estado". Antes da ordem, a exposição e a suspeita estão zeradas; no
       fim, ficam as da operação */
    if(m.kind === 'assalto-dia' && m.dados){
      const o = (e.assaltos || []).find(x=>x.id === m.dados.op) || null;
      const a = TO.acoes.ASSALTOS.find(x=>x.id === m.dados.alvo);
      const r = o && o.resultado;
      const estado = o && o.cancelado ? _t('Cancelada')
        : r ? (r.abortou ? _t('Abortada') : r.presos && r.presos.length ? _t('Deu ruim') : _t('Feita'))
        : _t('Na esquina, esperando a ordem');
      const lin = (k, v, cls) => `<span>${k}</span><b${cls ? ` class="${cls}"` : ''}>${v}</b>`;
      art.appendChild(el('div',{class:'op-ficha', html:
        lin(_t('Alvo'), a ? _t(a.nome) : '—')+
        lin(_t('Equipe'), _tn(m.dados.n || 0, '{n} membro', '{n} membros'))+
        lin(_t('Recompensa potencial'), U.dinheiro(m.dados.potencial || 0))+
        lin(_t('Exposição'), String(r ? r.exposicao : 0))+
        lin(_t('Suspeita'), String(r ? (r.suspeita != null ? r.suspeita : (r.alerta ? 100 : 0)) : 0))+
        lin(_t('Estado'), estado, r ? (r.presos && r.presos.length ? 'ruim' : 'boa') : '')}));
    }

    /* a linha de consequência sai dos efeitos aplicados, nunca do texto */
    /* O PLACAR NÃO SE REPETE (pedido do dono, 10/10/2026): com a linha
       do dia no cartão, o placar de TV já diz o "Final: …" — só sobra
       o que ele não diz (os pênaltis, a briga na arquibancada) */
    const fin = m.kind === 'partida' && itnNaMensagem(m) && (m.dados||{}).finalTxt;
    const conseq = fin ? (m.consequencia || '').replace(fin, '').trim()
                       : m.consequencia;
    if(conseq)
      art.appendChild(el('div',{class:'msg-efeitos',
        html: linkificarNomes(conseq)}));

    /* links informativos não consomem nada — "Ver Competições" */
    for(const l of (m.links || [])){
      /* (o link que é botão — "Ir pra loja", 18/11/2026 — tem o desenho
         dos botões de decisão, com a nota embaixo) */
      const la = el('div',{class: l.botao ? 'msg-bts msg-bts-link' : 'msg-abaixo'});
      const a = el('button',{class: l.botao ? 'bt' : 'msg-link'});
      if(l.botao){ a.appendChild(el('b',{texto:l.rot})); if(l.nota) a.appendChild(el('small',{texto:l.nota})); }
      else a.textContent = l.rot;
      a.onclick = ()=>{
        const args = l.args || {};
        if(args.pagina === 'noticias' && args.aba) subNoticias = args.aba;
        if(args.pagina === 'financeiro' && args.sub){ subFin = args.sub; if(args.sub === 'loja') filtroLoja = args.secao || null; }
        /* O LINK DA MENSAGEM POSICIONA A TELA (23/08/2026): com
           Competições em três níveis, "ver a chave" tem de dizer qual
           nível, qual país e qual competição — senão cai na Série A. */
        if(args.nivel){
          nivelComp = args.nivel;
          if(args.pais) paisComp = args.pais;
          if(args.comp) compSel = args.comp;
        }
        abrirPainel(args.pagina || 'competicoes');
      };
      la.appendChild(a);
      art.appendChild(la);
    }

    /* a tabela das brigas da semana saiu junto com a mensagem dela
       (decisão do dono, 21/08/2026): quem conta briga é o Futebol e
       Porrada, e a lista cheia mora em Notícias → Brigas */

    /* A RODADA VIRA PRIMEIRA PÁGINA (régua do dono, 20/08/2026): a
       linha corrida de placares dá lugar a um recorte de jornal. Se a
       mensagem for velha e não tiver os jogos guardados, o texto de
       sempre continua valendo — nada quebra em save antigo. */
    /* FUTEBOL E PORRADA (pedido do dono, 21/08/2026): a briga da nossa
       torcida deixa de ser uma linha e vira a primeira página do
       jornal da rua. Save antigo, sem os dois lados guardados,
       continua no texto de sempre. */
    /* O ALMANAQUE (pedido do dono, 21/08/2026): campeão, virada de ano
       e os dois prêmios saem no mesmo esqueleto de jornal. */
    if(m.kind === 'almanaque' && m.dados && m.dados.pagina){
      const txt = art.querySelector('.msg-txt');
      if(txt) txt.remove();
      art.appendChild(recorteDoAlmanaque(m.dados.pagina, e));
    }


    /* obra de save antigo não tem `dados`: sem eles a página não se
       monta e o cartão segue sendo a linha de texto de sempre */
    if(m.kind === 'obra' && TO.porrada && TO.porrada.montarObra){
      const pg = TO.porrada.montarObra(e, m);
      if(pg){
        const txt = art.querySelector('.msg-txt');
        if(txt) txt.remove();
        art.appendChild(recorteDaObra(pg));
      }
    }

    if(m.kind === 'confronto' && TO.porrada){
      const pg = TO.porrada.montar(e, m);
      if(pg){
        const txt = art.querySelector('.msg-txt');
        if(txt) txt.remove();
        art.appendChild(recorteDaPorrada(pg, m));
      }
    }

    if(m.kind === 'rodada' && TO.gazeta){
      const pg = TO.gazeta.montar(e, m);
      if(pg){
        const txt = art.querySelector('.msg-txt');
        if(txt) txt.remove();
        /* o "Ver Competições" do cartão FICA: o jornal encolheu e não
           tem mais pé próprio, então o único caminho pra tabela cheia
           é o link da mensagem */
        art.appendChild(recorteDaRodada(pg, m));
      }
    }

    /* a partida ao vivo: com a bola rolando o cartão é a barra de
       minutos; encerrada, a lista de gols fica como registro */
    const aoVivo = m.kind === 'partida' && m.dados && m.dados.iniciada;
    /* O ITINERÁRIO DO DIA MORA AQUI (correção do dono, 20/08/2026): a
       linha de paradas é adotada pelo cartão da própria mensagem que
       abriu o dia. Enquanto ela existe, quem desenha a partida é a
       parada do jogo — dois relógios do mesmo jogo andariam em dobro. */
    const linha = itnNaMensagem(m);
    if(linha) art.appendChild(linha);
    if(aoVivo && !m.respondido && !linha) art.appendChild(widgetPartida(m));
    /* O MAPA DA CARAVANA ANTES DE SAIR (pedido do dono, 10/10/2026): a
       rota do dia num pedaço do Brasil, embaixo do texto; o Iniciar põe
       o ônibus pra andar nele (abrirItinerario) */
        if(m.kind === 'partida' && !m.respondido && !aoVivo && !linha && TO.mapaCaravana && TO.itinerario.rotaDoDia){
      const r = TO.itinerario.rotaDoDia(E());
      /* em casa não há estrada: a prévia é a cidade, da sede ao estádio */
      const c = r && !r.viaja && r.trajeto ? TO.mapaCaravana.criarTrecho(r.trajeto) : null;
      if(c) art.appendChild(c.el);
      else if(r) art.appendChild(TO.mapaCaravana.criar({rota:r.rota, destino:r.destino}).el);
    }
    /* com a linha do dia no cartão, os gols já estão dentro da parada
       do jogo — repetir a lista aqui embaixo é o mesmo jogo duas vezes */
    if(m.kind === 'partida' && m.respondido && !linha && (m.dados||{}).gols &&
       m.dados.gols.length){
      const evs = el('div',{class:'partida-eventos'});
      let c2=0, f2=0;
      for(const g of m.dados.gols){
        if(g.lado==='c') c2++; else f2++;
        const de = g.lado==='c' ? m.dados.casa : m.dados.fora;
        evs.appendChild(el('div',{class:'partida-gol',
          texto:_t("{min}' · GOL do {time} — {c} × {f}", {min:g.min, time:de, c:c2, f:f2})}));
      }
      art.appendChild(evs);
    }

    if(m.respondido){
      /* na partida o registro é o "Final: …" da consequência — não tem
         "você respondeu" em apito de juiz */
      if(m.kind !== 'partida')
        art.appendChild(el('div',{class:'msg-resp',
          texto:_t('Você respondeu: {resp}', {resp:m.respondido.rot || ''})}));
    } else if(aoVivo || linha){
      /* sem botões: o dia está andando na linha, ou a bola está rolando
         — nos dois casos o apito é quem fecha */
    } else if((m.botoes||[]).length){
      const bs = el('div',{class:'msg-bts'});
      (m.botoes||[]).forEach((b, i)=>{
        /* o Simular nunca é o destaque: descer continua sendo a
           resposta que o jogo pede primeiro */
        const bt = el('button',{class:'bt'+(i===0 && !b.simular ? ' destaque':'')+
                                          (b.simular ? ' simular' : '')});
        bt.innerHTML = `<span>${b.rot}</span>`+
                       (b.nota ? `<small>${b.nota}</small>` : '');
        if(b.dica) bt.title = b.dica;
        bt.onclick = ()=>responderMensagem(m.id, b.id);
        bs.appendChild(bt);
      });
      /* O CARTÃO DE SEGUNDA COM UM BOTÃO SÓ (pedido do dono, 10/10/2026):
         o "Fechar o planejamento" mora no rodapé do popup; no cartão
         ficava em cima da lista, com o "Abrir" embaixo, dois botões pra
         mesma semana */
      if(m.kind !== 'semana') art.appendChild(bs);
    }

    /* A VÁLVULA DO RELÓGIO PARADO (correção do dono, 17/09/2026)

       O tempo para com uma decisão sem resposta, e a resposta é sempre
       um botão. Se o cartão que está segurando o tempo não desenhou
       botão NENHUM — nem o dele, nem a linha do dia, nem o placar ao
       vivo —, o jogo fica parado pedindo uma resposta que não existe
       em lugar nenhum da tela. Foi o que o dono pegou: o ≫ dizendo
       "responda o que está aberto" sem nada pra responder.

       A trava não pode depender de o cartão estar bem formado, então a
       saída nasce aqui, no fim da montagem, olhando o que de fato foi
       parar no cartão. Não é remendo de regra: mensagem que não tem
       como ser respondida não tem por que segurar o relógio de
       ninguém. As que têm quem as conduza — a linha do itinerário e a
       partida ao vivo — passam longe daqui (`aoVivo`/`linha`), porque
       ali é a linha do dia que conduz e o apito é que fecha; se a
       página recarregar no meio, as duas somem e a válvula volta a
       valer, que é como o dia interrompido se recupera. */
    if(m.peso === 'decisao' && !m.respondido && !aoVivo && !linha &&
       !art.querySelector('button:not([disabled])')){
      const saida = el('div',{class:'msg-bts'});
      const bt = el('button',{class:'bt destaque'});
      bt.innerHTML = `<span>${_t('Seguir em frente')}</span>`+
                     `<small>${_t('esta mensagem ficou sem resposta possível e estava segurando o tempo')}</small>`;
      bt.onclick = ()=>{
        m.respondido = {rot:_t('Seguir em frente'), botao:'destravar'};
        TO.estado.salvar(); atualizarFeed(); pintarTopo();
        if(!TO.feed.travado(E())) retomarTempo('decisao');
      };
      saida.appendChild(bt);
      art.appendChild(saida);
      if(window.console) console.warn('[feed] decisão sem botão destravada:',
                                      m.kind, m.chave || m.id);
    }
    return art;
  }

  /* O RECORTE DO CANTO DIREITO (o jogo 3D, 29/09/2026; o dono: "As
     mensagens de jornal que devem aparecer no canto direito são as do
     Gazeta dos sports e futebol e porrada, com o layout de manchete de
     jornal, com aquele padrão que existia no feed"). É o recorte do feed —
     o nó que o próprio `cartaoMensagem` monta, dos mesmos moldes: o nome do
     jornal, o chapéu, a manchete, o olho e, na Gazeta, o placar grande —,
     só que numa coluna: sem o quadro do lado (a classificação, o quadro da
     noite), sem as outras tretas da noite e sem o botão do jornal completo,
     que ficam no cartão aberto. Devolve null pro que não é jornal e pra
     mensagem de save antigo, sem a página. Quem escolhe os jornais que vão
     pro canto é o recados3d.js. */
  function recorteDeJornal(e, m){
    const rec = m ? cartaoSeguro(e, m).querySelector('.gz') : null;
    if(!rec) return null;
    for(const x of rec.querySelectorAll('.gz-recorte, .alm-quadro, .pp-quadro, .pp-nossas, .gz-resto, .gz-abre')) x.remove();
    rec.classList.add('gz-canto');
    return rec;
  }

  /* O POST DO JORNAL É A PÁGINA DO JORNAL (pedido do dono, 06/10/2026:
     "ajuste os posts do futebol e porrada e gazeta dos sports pra ter
     aquele layout de página de jornal que já está no jogo. aparece junto
     com os posts da rede social"). No lugar do cartaz de Instagram e da
     legenda, o recorte do jornal — o papel, o nome do jornal, o chapéu, a
     manchete e o olho —, do mesmo molde do recorte do canto (acima, e
     css/gazeta.css, `.gz-canto`). Com a matéria ainda no histórico, é a
     página dela; sem ela (o feed aparado, save antigo, ou o post que nunca
     teve matéria: a briga do país, o jogo da cidade), a página sai do
     próprio post — o chapéu antes do " · ", a manchete do cartaz (ou a
     primeira frase) e o resto no olho. O que o cartaz mostrava vira o que
     o jornal imprime: a foto da briga, com os números embaixo, no Porrada;
     o placar grande na Gazeta. O perfil, a hora e o menu em cima e as
     curtidas embaixo continuam do post: foi o jornal que postou a página. */
  function partesDoPost(texto){
    const t = String(texto || '').trim(), k = t.indexOf(' · ');
    const cab = k > 0 ? t.slice(0, k) : '';
    const ok = cab.length <= 60 && cab === cab.toLocaleUpperCase() && /[A-ZÀ-Ý]/.test(cab);
    return ok ? {chapeu:cab, corpo:t.slice(k + 3).trim()} : {chapeu:'', corpo:t};
  }
  function recorteDoPost(m, jornal){
    const c = m.card || null, C = TO.cartaz;
    const {chapeu, corpo} = partesDoPost(m.texto);
    let manchete = '', olho = corpo;
    /* o post da matéria já abre com a manchete dela; os outros abrem com
       o lide, comprido demais pra manchete — esses usam a do cartaz */
    if(c && C && !(m.dados && m.dados.materia != null)){
      try{
        manchete = c.t === 'briga' ? C.mancheteDaBriga(c) : c.t === 'jogo' ? C.mancheteDoJogo(c, m.id) : '';
      }catch(_){ manchete = ''; }
    }
    if(!manchete){
      const f = corpo.match(/^([\s\S]+?[.!?])(?=\s|$)\s*([\s\S]*)$/);
      manchete = f ? f[1] : corpo;
      olho = f ? f[2] : '';
    }
    const rec = el('article',{class:'gz' + (m.jornal === 'porrada' ? ' pp' : '')});
    rec.appendChild(el('div',{class:'gz-cabeca', html:`<div class="nome-jornal">${escHTML(jornal.nome)}</div>`}));
    const topo = el('div',{class:'gz-topo sozinha'});
    topo.appendChild(el('div',{class:'gz-manchete', html:
      (chapeu ? `<div class="chapeu">${escHTML(chapeu)}</div>` : '')+
      `<h2>${escHTML(manchete.replace(/\.$/, ''))}</h2>`+
      (olho ? `<p class="olho corpo">${linkificarNomes(olho)}</p>` : '')}));
    rec.appendChild(topo);
    rec.classList.add('gz-canto');
    return rec;
  }
  function paginaDoPost(e, m){
    const jornal = (TO.feed.JORNAIS || {})[m.jornal];
    if(!jornal) return null;
    const c = m.card || null, d = m.dados || {};
    const mat = d.materia != null ? (e.feed || []).find(x => x.id === d.materia) : null;
    let rec = null;
    try{ rec = mat ? recorteDeJornal(e, mat) : null; }catch(_){ rec = null; }
    if(!rec) rec = recorteDoPost(m, jornal);
    rec.classList.add('gz-post');
    const man = rec.querySelector('.gz-manchete');
    if(!man || !c) return rec;
    /* a foto da briga, logo abaixo da manchete, com a legenda e o quadro
       curto da noite (envolvidos, feridos e presos dos dois lados) */
    const foto = c.t === 'briga' && TO.cartaz && TO.cartaz.fotoDoJornal ? TO.cartaz.fotoDoJornal(m) : '';
    if(foto && c.a && c.b){
      const nomeLado = (x, venceu) => {
        const n = linkTorcida(x.id, escHTML(x.nome || ''));
        return venceu ? `<b>${n}</b>` : n;
      };
      const onde = [_t(c.onde || 'na rua'), c.cidade || ''].filter(Boolean).join(', ');
      const num = (rot, va, vb) => `<span><small>${rot}</small><b>${va || 0} × ${vb || 0}</b></span>`;
      const bloco = el('div',{class:'gz-foto-bloco', html: foto +
        `<p class="gz-legenda">${nomeLado(c.a, c.venceuA === true)} × ${nomeLado(c.b, c.venceuA === false)}`+
          ` <span class="onde">· ${escHTML(onde)}</span></p>`+
        `<div class="gz-numeros">${num(_t('envolvidos'), c.a.n, c.b.n)}${num(_t('feridos'), c.a.feridos, c.b.feridos)}`+
          `${num(_t('presos'), c.a.presos, c.b.presos)}</div>`});
      const h2 = man.querySelector('h2');
      if(h2) h2.after(bloco); else man.appendChild(bloco);
    }
    /* o placar grande da Gazeta, quando a página não trouxe o dela */
    if(c.t === 'jogo' && m.jornal === 'gazeta' && !rec.querySelector('.placar-grande')){
      const nome = id => escHTML((TO.mundo.time(id) || {}).nome || id || '');
      const nossa = id => id && id === e.torcida.clubeId ? ' nossa' : '';
      man.appendChild(el('div',{class:'placar-grande', html:
        `<span class="time${nossa(c.c)}">${nome(c.c)}</span><span class="n">${c.gc}</span>`+
        `<span class="n">${c.gf}</span><span class="time${nossa(c.f)}">${nome(c.f)}</span>`}));
      if(c.pen) man.appendChild(el('p',{class:'gz-pen', texto:penTexto(c)}));
    }
    return rec;
  }

  /* O BOTÃO APERTADO. O efeito de estado é do `TO.feed`; o que sobra
     aqui é abrir tela, que é a única coisa que a tela sabe fazer. */
  /* A DECISÃO QUE ESPERA A TELA (correção do dono, 21/08/2026): as
     telas canceláveis abrem SEM responder a mensagem. Guardamos aqui
     qual decisão está aberta; o Confirmar da tela chama
     `confirmarDecisao()`, que é quem finalmente a marca. Fechar não
     chama nada: a decisão continua de pé, o relógio segue parado e a
     mensagem volta pro feed com os botões dela. */
  let decisaoAberta = null;

  function responderMensagem(id, idBotao){
    const e = E();
    const r = TO.feed.responder(e, id, idBotao);
    atualizarFeed();
    if(!r.ok){ if(r.msg) aviso(r.msg, 'ruim'); return; }
    if(r.abrir){
      const t = r.abrir.tela, a = r.abrir.args || {}, m = r.abrir.msg;
      /* o botão Simular chega marcado daqui: o palco lê a marca uma vez
         e a apaga, pra que a próxima briga volte a ser jogada */
      simularProxima = !!r.abrir.simular;
      decisaoAberta = r.abrir.cancelavel
        ? {id, botao: r.abrir.botao || idBotao} : null;
      if(t === 'tela-ataque') abrirAtaque(a.ctx);
      else if(t === 'tutorial') abrirTutorial();
      else if(t === 'painel-expediente'){ abaCal = 'expediente';
                                          abrirPainel('calendario'); }
      else if(t === 'tela-caravana') abrirCaravana();
      else if(t === 'tela-reuniao') abrirReuniaoEmCena(m);
      else if(t === 'reuniao-clube') abrirReuniaoClube(m);
      else if(t === 'festa-plano') planejarFestaDaMensagem(m);
      else if(t === 'festa-aniv') abrirFesta(m, !!a.simular);
      else if(t === 'invasao-sede') abrirInvasaoDaSede(m, !!a.simular);
      else if(t === 'invasao-nossa') abrirPlanoDaInvasao(m);
      else if(t === 'tela-assalto') abrirAssaltoSorteio(res=>{
        /* o resultado fecha a pauta (o texto do fim) e a mensagem que abriu a tela */
        const item = m && m.dados && m.dados.item;
        if(res){ if(item) TO.feed.fecharPautaAssalto(e, item, res);
          if(m) m.consequencia = res.caiu ? _tn(res.n, '{n} preso por {pena} dias — e o dinheiro ficou lá.', '{n} presos por {pena} dias — e o dinheiro ficou lá.', {pena:res.pena})
                                          : _t('{valor} na conta.', {valor:U.dinheiro(res.valor)});
          confirmarDecisao(res.caiu ? _t('Deu ruim') : _t('Assalto feito')); }
        else { if(item) TO.feed.decidirPauta(e, item, 'nada'); if(m) m.consequencia = _t('Ficou quieto.'); confirmarDecisao(_t('Deixar quieto')); }
        pintarTopo(); atualizarFeed();
      });
      else if(t === 'assalto-3d') abrirAssaltoCena(m, a.op);   // (o cartão de um save de antes)
      else if(t === 'assalto-cena') abrirAssaltoCena(m, a.op);
      else if(t === 'cena-guerra') abrirGuerra(a);
      else if(t === 'cena-defesa') abrirDefesa();
      else if(t === 'cena-escolta') abrirEscolta(m && m.dados);
      else if(t === 'cena-bairro') abrirBrigaBairro(m && m.dados);
      else if(t === 'cena-acao') abrirAcaoEmCena(a.cena);
      /* o jogo de outro clube na nossa praça, visto na cidade (o jogo 3D) */
      else if(t === 'jogo-praca'){
        const D3 = TO.jogo3d && TO.jogo3d.dia;
        if(D3 && D3.abrirJogoDaCidade) D3.abrirJogoDaCidade(m);
      }
      else if(t === 'painel') abrirPainel(a.pagina || 'competicoes');
      /* o recado que é do jogo 3D (o dia livre, a panfletagem atacada, o dia
         de jogo): quem responde é ele (jogo3d.js) */
      else if(t === 'jogo3d'){ if(TO.jogo3d && TO.jogo3d.responder) TO.jogo3d.responder(m, r.abrir.botao || idBotao); }
    }
    /* A BOLA ROLANDO ABRE O DIA INTEIRO (régua do dono, 20/08/2026):
       a partida deixou de ser um cartão solto no feed e virou uma
       parada do itinerário, junto da concentração, da pista, dos
       arredores e — em viagem — das praças da estrada. */
    /* A IDA JOGADA (o jogo 3D, 07/10/2026; o dono: "Agora no dia do jogo
       vai ter o balão de mensagem que é dia de jogo, perguntando se o
       jogador quer assumir o controle da ida ou ir em paz"): em casa, na
       nossa praça em 3D, o recado da partida tem os dois botões (jogo3d.js
       troca o "Iniciar partida"). "Assumir a ida" põe o presidente a pé na
       frente do bonde (dia3d.js); "Ir em paz" é o dia de sempre, sem
       hostilidade nossa. Nos dois, o ataque planejado pro jogo sai: quem
       ataca agora é o jogador, na rua (as bombas ficam) */
    if(idBotao === 'iniciar' || idBotao === 'controle'){
      const msg = (e.feed || []).find(x=>x.id === id);
      if(msg && msg.kind === 'partida'){
        if(msg.dados && msg.dados.idaJogada) msg.dados.controle = idBotao === 'controle';
        /* (fora, a pergunta é na chegada à cidade: dia3d.js, `escolherIdaFora`) */
        try{
          const P = TO.planejamento, j = TO.itinerario.jogoDeHoje(e) || e.proximoJogo;
          if(idaNoDiaDo(e, j)){
            const p = P.plano(e, j), bombas = p.bombas;
            if(p.intencao !== 'paz'){ P.definirIntencao(e, 'paz', j); p.bombas = bombas; }
          }
        }catch(err){ console.error('a ida jogada:', err); }
        abrirItinerario(msg);
      }
    }
    TO.estado.salvar();
    pintarTopo();
    /* respondida a última decisão, o relógio volta a andar sozinho */
    if(!TO.feed.travado(e)) retomarTempo('decisao');
  }

  /* as telas de caravana, ataque e assalto chamam isto no Confirmar:
     é ele que responde a mensagem que abriu a tela e solta o relógio */
  function confirmarDecisao(rot){
    const e = E();
    if(!e) return;
    if(decisaoAberta){
      TO.feed.marcarResposta(e, decisaoAberta.id, decisaoAberta.botao, rot);
      decisaoAberta = null;
      atualizarFeed();
    }
    if(!TO.feed.travado(e)) retomarTempo('decisao');
  }

  /* =======================================================
     NOTÍCIAS — o arquivo do feed

     A página era um placeholder desde o começo. Agora ela é o lugar
     onde o histórico inteiro mora: a tela principal guarda as últimas
     sessenta mensagens no DOM, e é aqui que se procura o que aconteceu
     em março com o filtro por categoria. Mesmo cartão, mesma leitura —
     o que muda é que aqui não se responde nada: o que tinha botão e foi
     respondido aparece com a resposta escrita.
     ======================================================= */
  /* =======================================================
     NOTÍCIAS — o arquivo do feed
     O histórico inteiro, do mais novo pro mais velho. Aqui não
     se responde nada: o que teve botão aparece com a resposta.
     ======================================================= */
  /* =======================================================
     RANKING DE TORCIDAS (decisão do dono, 17/08/2026)
     Pontos = (membros + prestígio×2) × média de força e defesa.
     ======================================================= */
  /* =======================================================
     O RANKING EM DUAS ABAS (pedido do dono, 23/08/2026)

     "O ranking de torcidas deve mostrar dois rankings agora, o do país
     e o do mundo, em abas separadas. A que vai pro cabeçalho do feed é
     a nacional."

     Abre no país, que é com quem a gente compete de verdade: numa lista
     de 388 torcidas de dez países, a organizada de interior aparecia em
     200º por causa da Boca e da Colo-Colo. No mundo, a coluna # é a
     posição continental e o país de cada uma vem ao lado do nome.
     ======================================================= */
  let abaRanking = 'pais';

  function pintarRanking(){
    const e = E(), pg = U.$('.pagina[data-pag="ranking"]');
    if(!e || !pg) return;
    pg.innerHTML = '';
    pg.appendChild(el('div',{class:'titulo-pagina', texto:_t('Ranking de torcidas')}));

    const meuPais = TO.relacoes.paisDaTorcida(e.torcida.id);
    const mundial = abaRanking === 'mundo';
    pg.appendChild(abasGrandes([
      {id:'pais',  rot:_t(meuPais), dica:_t('o ranking que vale no cabeçalho do feed')},
      {id:'mundo', rot:_t('América do Sul'),
       dica:_t('as torcidas dos dez países na mesma fila')}
    ], abaRanking, id=>{ abaRanking = id; redesenhar(); }));

    /* O RECADO DA FÓRMULA SAIU (ordem do dono, 24/08/2026): o texto
       explicava a régua velha e ficou pra trás quando ela mudou. */
    if(mundial) pg.appendChild(el('div',{class:'recado',
      html:_t('Esta é a fila do continente inteiro; a do cabeçalho é a do país.')}));
    const lista = mundial ? TO.relacoes.ranking(e)
                          : TO.relacoes.rankingDoPais(e);
    const t = el('table',{class:'tab-ranking'});
    /* A VARIAÇÃO DO MÊS (pedido do dono, 20/08/2026): o numerozinho
       ao lado diz o quanto aquele número andou desde a virada do mês.
       Sempre com sinal — parado é "(+0)", não é vazio. */
    const vario = (v, casas)=>{
      /* o sinal sai do número JÁ ARREDONDADO, não do bruto: uma queda
         de 0,04 na força vira "(+0,0)" e não "(0,0)" — meio sinal é
         coluna torta. */
      const n = casas ? Math.round((v||0)*10)/10 : Math.round(v||0);
      const cls = n > 0 ? 'bom' : n < 0 ? 'ruim' : '';
      const txt = casas ? Math.abs(n).toFixed(1) : Math.abs(n);
      return ` <i class="rk-var ${cls}">(${n < 0 ? '−' : '+'}${txt})</i>`;
    };
    t.innerHTML = `<thead><tr><th>#</th><th>${_t('Torcida')}</th>
      <th class="nu">${_t('Membros')}</th><th class="nu">${_t('Prestígio')}</th>
      <th class="nu">${_t('Força média')}</th>
      <th class="nu" title="${_t('sede, bares, lojas e subsedes somados')}">${_t('Prédios')}</th>
      <th class="nu" title="${_t('nível da sede — só informação, não entra nos pontos')}">${_t('Sede')}</th>
      <th class="nu" title="${_t('ônibus na garagem — só informação, não entra nos pontos')}">${_t('Ônibus')}</th>
      <th class="nu" title="${_t('subsedes em outras cidades — só informação, não entra nos pontos')}">${_t('Filiais')}</th>
      <th class="nu" title="${_t('vitórias menos derrotas em brigas no ano')}">${_t('Saldo')}</th>
      <th>${_t('Situação')}</th>
      <th class="nu">${_t('Pontos')}</th></tr></thead>`;
    const tb = el('tbody');
    for(const r of lista){
      const o = TO.mundo.torcida(r.id) || {};
      const cor = (TO.mundo.coresDaTorcida(o) || {}).cor || '#888';
      const tr = el('tr',{class: r.nossa ? 'nossa' : ''});
      const sit = r.situacao || {rot:'—', slug:'pobre', mult:1};
      /* sede e ônibus são só INFORMAÇÃO (ordem do dono, 25/08/2026):
         não entram no cálculo dos pontos */
      const viva = (e.mundoTorcidas || {})[r.id];
      const sede = r.nossa ? e.torcida.sedeNivel : (viva ? viva.sede : null);
      const onibus = r.nossa ? TO.financeiro.onibusDe(e)
                   : (viva ? TO.relacoes.frotaIA(viva) : null);
      const filiais = r.nossa ? ((e.patrimonio||{}).filiais||[]).length
                    : (viva ? (viva.filiais||[]).length : null);
      /* no mundo o país fica ao lado do nome; no país seria repetição */
      const bandeirinha = mundial
        ? `<em class="rk-pais">${_t(TO.relacoes.paisDaTorcida(r.id))}</em>` : '';
      tr.innerHTML =
        `<td class="pos">${_t('{n}º', {n:r.pos})}</td>
         <td>${chipTorcida(r.id, cor)}`+
        `${linkTorcida(r.id, r.nome)}${bandeirinha}</td>
         <td class="nu">${U.numero(r.membros)}${vario(r.varMembros)}</td>
         <td class="nu">${r.prestigio}${vario(r.varPrestigio)}</td>
         <td class="nu">${(Math.round(r.forca*10)/10).toFixed(1)}`+
        `${vario(r.varForca, 1)}</td>
         <td class="nu">${r.predios || 0}</td>
         <td class="nu">${sede != null ? _t('n{n}', {n:sede}) : '—'}</td>
         <td class="nu">${onibus != null ? onibus : '—'}</td>
         <td class="nu">${filiais != null ? filiais : '—'}</td>
         <td class="nu saldo-briga ${(r.saldo||0) > 0 ? 'bom'
             : (r.saldo||0) < 0 ? 'ruim' : ''}">`+
        `${(r.saldo||0) > 0 ? '+' : ''}${r.saldo || 0}</td>
         <td class="fin fin-${sit.slug}" title="${U.dinheiro(Math.round(r.caixa||0))}`+
        ` · ${_t('pontos ×{n}', {n:U.numero(sit.mult, 1)})}">${_t(sit.rot)}</td>
         <td class="nu"><b>${U.numero(r.pontos)}</b></td>`;
      tb.appendChild(tr);
    }
    t.appendChild(tb);
    const rolo = el('div',{class:'rolo', estilo:{maxHeight:'70vh'}});
    rolo.appendChild(t);
    pg.appendChild(rolo);
  }

  let subNoticias = 'mensagens';
  /* =======================================================
     O COFRE DE SAVES (pedido do dono, 23/08/2026)

     Seis vagas, a primeira sendo o autosave. Cada uma diz de quem é o
     save, em que semana parou e quando foi gravada. Embaixo, os dois
     caminhos que sobrevivem ao navegador: arquivo e texto.

     E A PRIMEIRA COISA DA TELA É O DIAGNÓSTICO. Salvar falhava calado —
     `salvar()` sempre devolveu `{ok, motivo}` e quase ninguém lia o
     motivo. Navegador que recusa o armazenamento agora avisa aqui, em
     vermelho, ANTES de o jogador perder cinco anos de partida.
     ======================================================= */
  let ultimaFalhaSave = null;

  function pintarJogo(){
    const e = E(), pg = U.$('.pagina[data-pag="jogo"]');
    pg.innerHTML = '';
    pg.appendChild(el('div',{class:'titulo-barra', html:`<h1>${_t('Jogo')}</h1>`}));

    const diag = TO.estado.diagnostico();
    if(!diag.ok){
      const av = el('div',{class:'save-alarme'});
      av.innerHTML = `<b>${_t('O navegador não está guardando o save.')}</b>`+
        `<span>${diag.motivo}</span>`;
      pg.appendChild(av);
    } else if(ultimaFalhaSave){
      const av = el('div',{class:'save-alarme'});
      av.innerHTML = `<b>${_t('O último save não gravou.')}</b>`+
        `<span>${ultimaFalhaSave.motivo}</span>`;
      pg.appendChild(av);
    }

    /* ---------- o tutorial (18/11/2026) ---------- */
    {
      const qt = quadro(_t('Tutorial'), el('span',{class:'conta', texto:_t('como a torcida funciona e cresce')}));
      const bt = el('button',{class:'bt destaque', texto:_t('📖 Abrir o tutorial')});
      bt.onclick = ()=>{ if(e) e.tutorialNovo = 'visto'; abrirTutorial(); };
      const lin = el('div',{class:'tut-abrir'}); lin.appendChild(bt);
      qt.corpo.appendChild(lin);
      pg.appendChild(qt);
    }

    const duas = el('div',{class:'comp-duas'});
    const esq = el('div');

    /* ---------- as vagas ---------- */
    const q = quadro(_t('Vagas de save'), el('span',{class:'conta',
      texto: e && e.vaga ? _t('jogando na vaga {n}', {n:e.vaga}) : _t('autosave')}));
    const pintarVagas = ()=>{
      q.corpo.innerHTML = '';
      for(const v of TO.estado.listarSaves()){
        const l = el('div',{class:'save-vaga'+(v.vazia?' vazia':'')+
                                   (e && e.vaga === v.vaga ? ' atual':'')});
        const quando = v.quando ? new Date(v.quando) : null;
        const dt = quando ? `${String(quando.getDate()).padStart(2,'0')}/`+
          `${String(quando.getMonth()+1).padStart(2,'0')} `+
          `${String(quando.getHours()).padStart(2,'0')}:`+
          `${String(quando.getMinutes()).padStart(2,'0')}` : '';
        l.appendChild(el('div',{class:'save-rot', html:
          `<b>${v.auto ? _t('Autosave') : _t('Vaga {n}', {n:v.vaga})}</b>`+
          (v.vazia ? `<small>${_t('vazia')}</small>`
                   : `<small>${v.torcida} · ${v.clube||'—'}</small>`)}));
        l.appendChild(el('div',{class:'save-quando', html: v.vazia ? '—' :
          `<span>${_t('semana {s} de {a}', {s:v.semana, a:v.ano})}</span>`+
          `<small>${dt} · ${Math.round((v.bytes||0)/1024)} KB · `+
          `${_t('{n} membros', {n:v.membros||0})}</small>`}));
        const bts = el('div',{class:'save-bts'});
        const grav = el('button',{class:'bt', texto: v.vazia ? _t('Salvar aqui')
                                                             : _t('Sobrescrever')});
        grav.disabled = !e || TO.estado.estaBloqueado();
        grav.onclick = ()=>{
          pararTudo('salvar');
          const r = TO.estado.salvarEm(v.vaga);
          soltarTudo('salvar');
          aviso(r.ok ? (v.auto ? _t('Salvo na vaga do autosave.') : _t('Salvo na vaga {n}.', {n:v.vaga}))
                     : _t('Não salvou: {motivo}', {motivo:r.motivo}), r.ok?'boa':'ruim');
          pintarVagas();
        };
        bts.appendChild(grav);
        const ler = el('button',{class:'bt', texto:_t('Carregar')});
        ler.disabled = v.vazia;
        ler.onclick = ()=> confirmarCarga(v);
        bts.appendChild(ler);
        const apagar = el('button',{class:'bt fraco', texto:_t('Apagar')});
        apagar.disabled = v.vazia;
        apagar.onclick = ()=>{
          modal(_t('Apagar a vaga'), v.vazia ? '' : `${v.torcida} · `+
            _t('semana {s} de {a}', {s:v.semana, a:v.ano}),
            el('p',{class:'nota', texto:_t('Isso não tem volta. Se este save importa, guarde ele em arquivo ou em texto antes.')}),
            [[_t('Apagar'), ()=>{ TO.estado.apagarSave(v.vaga); pintarVagas();
                              aviso(_t('Vaga apagada.'), 'boa'); }]]);
        };
        bts.appendChild(apagar);
        l.appendChild(bts);
        q.corpo.appendChild(l);
      }
    };
    pintarVagas();
    esq.appendChild(q);

    /* carregar por cima de uma partida em curso pede confirmação */
    function confirmarCarga(v){
      const abrir = async ()=>{
        const ok = await TO.estado.carregarDe(v.vaga);
        if(!ok){ aviso(_t('Esse save não abriu — pode ser de outra versão do jogo.'), 'ruim'); return; }
        fecharPainel();
        redesenhar();
        aviso(_t('Carregado: {nome}, semana {s} de {a}.', {nome:v.torcida, s:v.semana, a:v.ano}), 'boa');
      };
      if(!e) return abrir();
      modal(_t('Carregar este save'),
        `${v.torcida} · ${_t('semana {s} de {a}', {s:v.semana, a:v.ano})}`,
        el('p',{class:'nota', texto:_t('A partida em curso sai da tela. Ela continua guardada na vaga dela, mas o que ainda não foi salvo se perde.')}),
        [[_t('Carregar'), abrir]]);
    }

    /* ---------- fora do navegador ---------- */
    const dir = el('div');
    const f = quadro(_t('Fora do navegador'), el('span',{class:'conta',
      texto:_t('a cópia que não depende de nada')}));
    f.corpo.appendChild(el('p',{class:'nota', texto:
      _t('Vaga de save mora no navegador: limpar dados do site, trocar de navegador ou abrir numa janela anônima leva tudo junto. Estas duas saídas sobrevivem a isso.')}));

    const linhaArq = el('div',{class:'save-saida'});
    linhaArq.appendChild(el('div',{class:'save-rot', html:
      `<b>${_t('Arquivo')}</b><small>${_t('um .json na sua pasta de downloads')}</small>`}));
    const btsA = el('div',{class:'save-bts'});
    const baixar = el('button',{class:'bt', texto:_t('Baixar o save')});
    baixar.disabled = !e;
    baixar.onclick = ()=>{ TO.estado.exportar();
      aviso(_t('Se o download não abrir, use o save por texto aqui embaixo.'),
            'neutro'); };
    btsA.appendChild(baixar);
    const arq = el('input');
    arq.type = 'file'; arq.accept = '.json,application/json';
    arq.style.display = 'none';
    arq.onchange = ev=>{
      const a = ev.target.files[0];
      if(!a) return;
      TO.estado.importar(a, r=>{
        if(!r.ok){ aviso(_t('Não deu pra abrir: {motivo}', {motivo:r.motivo}), 'ruim'); return; }
        fecharPainel(); redesenhar();
        aviso(_t('Save carregado do arquivo.'), 'boa');
      });
    };
    const abrirArq = el('button',{class:'bt', texto:_t('Carregar de arquivo')});
    abrirArq.onclick = ()=>arq.click();
    btsA.appendChild(abrirArq);
    linhaArq.appendChild(btsA);
    linhaArq.appendChild(arq);
    f.corpo.appendChild(linhaArq);

    const linhaTxt = el('div',{class:'save-saida'});
    linhaTxt.appendChild(el('div',{class:'save-rot', html:
      `<b>${_t('Texto')}</b><small>${_t('compactado, pra colar num bloco de notas')}</small>`}));
    const btsT = el('div',{class:'save-bts'});
    const copiar = el('button',{class:'bt', texto:_t('Gerar o texto')});
    copiar.disabled = !e;
    copiar.onclick = async ()=>{
      copiar.disabled = true; copiar.textContent = _t('compactando…');
      const r = await TO.estado.paraTexto();
      copiar.disabled = false; copiar.textContent = _t('Gerar o texto');
      if(!r.ok){ aviso(_t('Não deu: {motivo}', {motivo:r.motivo}), 'ruim'); return; }
      caixaDeTexto(r);
    };
    btsT.appendChild(copiar);
    const colar = el('button',{class:'bt', texto:_t('Colar um save')});
    colar.onclick = ()=>caixaDeColar();
    btsT.appendChild(colar);
    linhaTxt.appendChild(btsT);
    f.corpo.appendChild(linhaTxt);
    dir.appendChild(f);

    /* o Ctrl+S continua valendo, e a tela conta isso */
    const at = quadro(_t('Atalhos'));
    at.corpo.appendChild(el('div',{class:'sub-chave',
      texto:_t('Ctrl + S grava no autosave, a qualquer momento')}));
    at.corpo.appendChild(el('div',{class:'sub-chave',
      texto:_t('o autosave também grava sozinho no fim de cada semana e ao fechar a aba')}));
    at.corpo.appendChild(el('div',{class:'sub-chave',
      texto:_t('as vagas 1 a 5 só mudam quando você aperta Salvar aqui — são pontos de retorno e o autosave não pisa nelas')}));
    dir.appendChild(at);

    duas.appendChild(esq);
    duas.appendChild(dir);

    pg.appendChild(duas);
  }

  /* o texto do save numa caixa que dá pra selecionar e copiar. O botão
     de copiar usa a área de transferência quando o navegador deixa; não
     deixando, o texto está ali, selecionado, esperando o Ctrl+C. */
  function caixaDeTexto(r){
    const cx = el('div');
    cx.appendChild(el('p',{class:'nota', texto:
      _t('{kb} KB de texto (o save cru tem {cru} KB). Copie tudo e guarde num arquivo de texto — é ele que traz a partida de volta em qualquer navegador.',
         {kb:Math.round(r.texto.length/1024), cru:Math.round(r.cru/1024)})}));
    const ta = el('textarea',{class:'save-texto'});
    ta.value = r.texto; ta.readOnly = true;
    cx.appendChild(ta);
    /* o Copiar mora no CORPO e não no rodapé: botão de rodapé fecha a
       caixa, e fechar a caixa em cima de uma cópia que falhou seria
       levar o texto embora justo na hora em que ele é necessário */
    const bc = el('button',{class:'bt destaque', texto:_t('Copiar tudo')});
    bc.onclick = ()=>{
      ta.select();
      const feito = ()=>{ bc.textContent = _t('Copiado ✓');
        setTimeout(()=>bc.textContent = _t('Copiar tudo'), 2500); };
      if(navigator.clipboard && navigator.clipboard.writeText)
        navigator.clipboard.writeText(ta.value).then(feito, ()=>{
          bc.textContent = _t('use Ctrl+C — está selecionado'); });
      else { document.execCommand && document.execCommand('copy'); feito(); }
    };
    cx.appendChild(bc);
    modal(_t('O save em texto'), '', cx, [], 'larga');
    setTimeout(()=>{ ta.focus(); ta.select(); }, 60);
  }

  function caixaDeColar(){
    const cx = el('div');
    cx.appendChild(el('p',{class:'nota', texto:
      _t('Cole aqui o texto que você guardou. A partida em curso sai da tela.')}));
    const ta = el('textarea',{class:'save-texto'});
    ta.placeholder = 'TO2z:…';
    cx.appendChild(ta);
    const aviso2 = el('p',{class:'nota'});
    cx.appendChild(aviso2);
    modal(_t('Colar um save'), '', cx, [
      [_t('Carregar'), ()=>{
        TO.estado.deTexto(ta.value).then(r=>{
          if(!r.ok){ aviso(_t('Não deu: {motivo}', {motivo:r.motivo}), 'ruim'); return; }
          fecharPainel(); redesenhar();
          aviso(_t('Save carregado do texto.'), 'boa');
        });
      }]], 'larga');
    setTimeout(()=>ta.focus(), 60);
  }

  function pintarNoticias(){
    const e = E(), pg = U.$('.pagina[data-pag="noticias"]');
    if(!e || !pg) return;
    pg.innerHTML = '';
    pg.appendChild(el('div',{class:'titulo-pagina', texto:_t('Notícias')}));
    const naoLidas = TO.feed.mensagensNaoLidas ? TO.feed.mensagensNaoLidas(e) : 0;
    pg.appendChild(subabas([
      {id:'mensagens', rot:_t('Mensagens') + (naoLidas ? ` (${naoLidas})` : '')},
      {id:'tretas',  rot:_t('Tretas')},
      {id:'arquivo', rot:_t('Arquivo do feed')},
      {id:'brigas',  rot:_t('Brigas')}
    ], subNoticias, id=>{subNoticias=id; redesenhar();}));

    if(subNoticias === 'brigas'){ pg.appendChild(painelBrigasIA(e)); return; }
    if(subNoticias === 'mensagens'){ pg.appendChild(painelMensagens(e)); return; }
    if(subNoticias === 'tretas'){ pg.appendChild(painelTretas(e)); return; }

    /* a retrospectiva do último ano, pra rever (dono, 09/09/2026) */
    if(e.retrospectiva && (e.retrospectiva.paginas||[]).length){
      const bR = el('button',{class:'bt larga retro-rever', texto:_t('Rever a retrospectiva de {ano}', {ano:e.retrospectiva.ano})});
      bR.onclick = ()=>abrirRetrospectiva(e.retrospectiva);
      pg.appendChild(bR);
    }
    const hist = e.feed || [];
    const lista = el('div',{class:'feed-lista'});
    if(!hist.length)
      lista.appendChild(el('div',{class:'em-construcao',
        texto:_t('Nada aconteceu ainda.')}));
    for(const m of hist.slice(0, 200)) lista.appendChild(cartaoSeguro(e, m));
    if(hist.length > 200)
      lista.appendChild(el('div',{class:'linha-dado', html:
        `<span class="fraco">${_t('…e mais {n} mensagens mais antigas.', {n:hist.length-200})}</span>`}));
    pg.appendChild(lista);
  }

  /* A ABA MENSAGENS (pedido do dono, 08/09/2026): a comunicação entre
     torcidas — provocação, convite, agradecimento, o "estamos juntos".
     Abrir a aba dá tudo por lido, e o número do ícone some. */
  const ROT_MSG = {provocacao:_t('Provocação'), convite:_t('Convite'), agradecimento:_t('Agradecimento'),
                   juntos:_t('Estamos juntos'), recusa:_t('Recusa'), cobranca:_t('Cobrança'), recado:_t('Recado'),
                   pedido:_t('Pedido de casa'), tregua:_t('Proposta de trégua'), treta:_t('Treta marcada'),
                   zoeira:_t('Zoeira'), resposta:_t('Resposta'), noticia:_t('Notícia'),
                   protesto:_t('Protesto'), convocacao:_t('Convocação'), resenha:_t('Resenha'),
                   caravana:_t('Caravana'), comemoracao:_t('Comemoração'), reclamacao:_t('Reclamação'),
                   resultado:_t('Resultado'), inauguracao:_t('Inauguração'), tbt:'#TBT'};
  /* =======================================================
     O POST DA REDE SOCIAL, UM SÓ PRA DUAS TELAS (01/10/2026)
     A rede social mora inteira em Notícias → Mensagens e, desde o
     pedido do dono de hoje, também na coluna da direita do feed, como
     parte secundária dele. As duas pintam o post por aqui; o que muda
     é o que acontece depois de um clique (`ctx.aoMudar`, `ctx.aoLer`)
     e o menu ⋯ aberto, que é de cada tela (`ctx.menu`).
     ======================================================= */
  const NAT_POST = {longe:()=>_t('torcidas distantes'), brigas:()=>_t('brigas'), futebol:()=>_t('futebol'),
                    agenda:()=>_t('agenda das torcidas'), outros:()=>_t('outros posts')};
  const rotNatureza = n => /^jornal:/.test(n)
    ? ((TO.feed.JORNAIS || {})[n.slice(7)] || {}).nome || n : (NAT_POST[n] ? NAT_POST[n]() : n);
  function haQuantoPost(e, q){
    const d = (e.data.absoluto || 0) - (q.abs || 0);
    if(d <= 0) return _t('hoje');
    if(d === 1) return _t('ontem');
    /* (o comentário de antes de 01/10/2026 só guardava o dia absoluto) */
    if(d < 7 || q.semana == null) return _t('há {n} dias', {n:d});
    const dt = TO.estado.dataDaSemana ? TO.estado.dataDaSemana(q.ano, q.semana, q.dia) : null;
    if(!dt) return `${q.ano}`;
    const dm = `${String(dt.getDate()).padStart(2,'0')}/${String(dt.getMonth()+1).padStart(2,'0')}`;
    return q.ano !== e.data.ano ? `${dm}/${q.ano}` : dm;
  }
  function avatarPost(id){
    const src = escudoDe('t', id);
    if(src) return `<span class="post-avatar"><img src="${src}" alt=""></span>`;
    const o = TO.mundo.torcida(id) || {};
    const cr = TO.mundo.coresDaTorcida(o);
    const sg = String(TO.mundo.siglaTorcida(o) || o.nome || '?').slice(0, 4);
    return `<span class="post-avatar" style="background:${cr.cor || '#555'};color:${cr.cor2 || '#fff'}"><span class="sigla">${escHTML(sg)}</span></span>`;
  }
  const arrobaPost = o => '@' + U.identificador(TO.mundo.siglaTorcida(o) || o.nome || '').replace(/-/g, '');
  /* COMENTÁRIOS E COMPARTILHAMENTOS (pedido do dono, 30/09/2026): só
     enfeite, sem clique. Saem das curtidas, na proporção do tipo —
     zoeira e protesto dão briga nos comentários, notícia e convite
     rodam mais — com uma sorte fixa por post */
  const RODA_POST = {comentario:{provocacao:.13, zoeira:.13, resposta:.12, treta:.12, protesto:.16, noticia:.06},
                     compartilha:{noticia:.13, protesto:.11, convite:.09, zoeira:.07, provocacao:.06}};
  const enfeitePost = (m, qual, pad) => {
    const f = (RODA_POST[qual][m.tipo] || pad) * (0.7 + (TO.mapa.hash(`${qual}|${m.id}`) % 61) / 100);
    return Math.round((m.curtidas || 0) * f);
  };
  /* o perfil do jornal (30/09/2026): as iniciais na cor da capa */
  const JORNAL_AV = {gazeta:'GS', porrada:'FP'};
  function fecharMenuPost(ctx, alvo){
    const ab = ctx.menu.aberto;
    if(ab && (!alvo || !ab.contains(alvo))){ ab.remove(); ctx.menu.aberto = null; }
  }
  function montarPost(e, m, ctx){
    const F = TO.feed, P2 = TO.planejamento;
    const coracao = TO.icones.get('coracao'), balao = TO.icones.get('conversa'), repost = TO.icones.get('repost');
    const jornal = m.jornal && (F.JORNAIS || {})[m.jornal];
    const o = jornal ? {} : (TO.mundo.torcida(m.de) || {id:m.de, nome:m.nome});
    /* post de save antigo nasceu sem curtida: a conta sai agora e fica */
    if(m.curtidas == null && F.curtidasDe && !jornal) m.curtidas = F.curtidasDe(e, m.de, m.id);
    const cidade = jornal ? '' : ((TO.mundo.cidade(o.mapa)||{}).nome || '');
    const quem = jornal
      ? `<span class="post-avatar jornal-${m.jornal}"><span class="sigla">${JORNAL_AV[m.jornal]||''}</span></span>`+
        `<span class="post-quem"><b>${escHTML(jornal.nome)}</b><small>${jornal.arroba}</small></span>`
      : `${avatarPost(m.de)}<span class="post-quem"><b>${linkTorcida(m.de, m.nome)}`+
        /* o perfil da zona: "Leões da TUF · Zona Sul" (30/09/2026) */
        `${m.zona ? ` <span class="post-zona">· ${escHTML(_t('Zona {zona}', {zona:_t(m.zona)}))}</span>` : ''}</b>`+
        `<small>${arrobaPost(o)}${m.zona ? '.' + U.identificador(_t('Zona {zona}', {zona:_t(m.zona)})).replace(/-/g, '') : ''}`+
        `${cidade ? ' · '+linkCidadePorNome(cidade) : ''}</small></span>`;
    const ler = jornal && (m.dados||{}).aba
      ? `<button class="post-ler" data-aba="${m.dados.aba}">${_t('Ler a matéria')}</button>` : '';
    const nosso = !jornal && m.de === e.torcida.id;
    /* o post do jornal é a página do jornal (06/10/2026, `paginaDoPost`);
       o de torcida leva a arte dela (04/10/2026) */
    let pagina = null;
    try{ pagina = jornal ? paginaDoPost(e, m) : null; }
    catch(err){ if(window.console) console.warn('a página do jornal no post: ' + err.message); }
    const cartaz = !pagina && TO.cartaz ? TO.cartaz.html(m) : '';
    const art = el('article',{class:'post-torcida'+(m.lida?'':' nova')+' tipo-'+m.tipo+(jornal?' do-jornal':'')+(nosso?' do-nosso':'')+(cartaz?' com-cartaz':'')+(pagina?' com-pagina':''), html:
      `<header class="post-cab">${quem}`+
        `<span class="post-quando">${haQuantoPost(e, m.quando || {})}</span>`+
        (F.podeEsconder && F.podeEsconder(e, m)
          ? `<button class="post-menu" title="${escHTML(_t('Opções do post'))}" aria-label="${escHTML(_t('Opções do post'))}">⋯</button>` : '')+
        `</header>`+
      /* A IMAGEM DO POST (pedido do dono, 01/10/2026): com cartaz, a
         ordem é a do Instagram — a imagem, as curtidas e, embaixo, a
         legenda com o @ de quem postou na frente */
      (pagina ? '' : cartaz ? cartaz : `<p class="post-texto">${linkificarNomes(m.texto)}</p>`)+
      `<footer class="post-pe"><span class="post-curtidas${F.curtimos && F.curtimos(e, m) ? ' curtido' : ''}">${coracao}`+
        `${_tn(m.curtidas || 0, '{n} curtida', '{n} curtidas', {n:U.numero(m.curtidas || 0)})}</span>`+
        (()=>{ const c = enfeitePost(m, 'comentario', .05), r = enfeitePost(m, 'compartilha', .04);
          return `<span class="post-conta" title="${escHTML(_tn(c, '{n} comentário', '{n} comentários', {n:U.numero(c)}))}">${balao}${U.numero(c)}</span>`+
                 `<span class="post-conta" title="${escHTML(_tn(r, '{n} compartilhamento', '{n} compartilhamentos', {n:U.numero(r)}))}">${repost}${U.numero(r)}</span>`; })()+
        `${ler}<span class="post-tag">${ROT_MSG[m.tipo]||m.tipo}</span></footer>`+
      (cartaz ? `<p class="post-texto post-legenda"><b class="post-legenda-quem">${escHTML(jornal ? jornal.arroba : arrobaPost(o))}</b> ${linkificarNomes(m.texto)}</p>` : '')});
    if(pagina){
      art.querySelector('.post-cab').after(pagina);
      const ft = pagina.querySelector('.gz-foto');
      if(ft && TO.cartaz) TO.cartaz.ligar(ft, m);
    }
    if(cartaz) TO.cartaz.ligar(art.querySelector('.cartaz'), m);
    /* OS COMENTÁRIOS (01/10/2026): a resposta de quem apanhou mora aqui,
       embaixo do post, como no Instagram — o @ em negrito, o texto, o
       tempo embaixo. Quem o jogador deixou de seguir não aparece. */
    const coms = (m.comentarios || []).filter(c => !(e.feedPrefs && e.feedPrefs.torcidas && e.feedPrefs.torcidas[c.de]));
    if(coms.length){
      const box = el('div',{class:'post-comentarios'});
      for(const c of coms){
        const oc = TO.mundo.torcida(c.de) || {nome:c.nome};
        const zonaArroba = c.zona ? '.' + U.identificador(_t('Zona {zona}', {zona:_t(c.zona)})).replace(/-/g, '') : '';
        box.appendChild(el('div',{class:'post-comentario', html:
          `<p><b class="post-legenda-quem">${escHTML(arrobaPost(oc) + zonaArroba)}</b> ${linkificarNomes(c.texto)}</p>`+
          `<span class="post-com-cor">${TO.icones.get('coracao')}</span>`+
          `<small>${haQuantoPost(e, c)}</small>`}));
      }
      art.appendChild(box);
    }
    const bMenu = art.querySelector('.post-menu');
    if(bMenu) bMenu.onclick = ev=>{
      ev.stopPropagation();
      const jaEra = ctx.menu.aberto && ctx.menu.aberto.parentNode === art;
      fecharMenuPost(ctx);
      if(jaEra) return;
      const nat = F.naturezaDe(e, m);
      const nomeP = jornal ? jornal.nome : m.nome + (m.zona ? ' · ' + _t('Zona {zona}', {zona:_t(m.zona)}) : '');
      const menu = el('div',{class:'post-menu-lista'});
      const op = (rot, nota, fn) => {
        const b = el('button',{class:'post-menu-op', html:`${rot}<small>${nota}</small>`});
        b.onclick = ()=>{ fn(); fecharMenuPost(ctx); TO.estado.salvar(); ctx.aoMudar(); };
        menu.appendChild(b);
      };
      op(_t('Parar de seguir'), escHTML(_t('some tudo o que {nome} publica', {nome:nomeP})), ()=>F.pararDeSeguir(e, m.id));
      if(nat) op(_t('Mostrar menos'), escHTML(_t('menos posts de {assunto}', {assunto:rotNatureza(nat)})), ()=>F.mostrarMenos(e, m.id));
      art.appendChild(menu); ctx.menu.aberto = menu;
    };
    const bLer = art.querySelector('.post-ler');
    if(bLer) bLer.onclick = ()=>ctx.aoLer(bLer.dataset.aba);
    /* as que pedem resposta: recepção (quatro níveis) e trégua */
    if(!m.resposta && (m.tipo === 'pedido' || m.tipo === 'tregua')){
      const bts = el('div',{class:'rec-botoes'});
      /* O PEDIDO JÁ VEM MARCADO (pedido do dono, 06/10/2026): o botão do
         nível que vai valer no dia — a escolha da semana ou o padrão —
         chega aceso; clicar nele (ou em outro) confirma */
      const valeHoje = m.tipo === 'pedido' && P2.nivelDe ? P2.nivelDe(e, m.de) : null;
      const opcoes = m.tipo === 'pedido'
        ? P2.RECEPCAO_ESCOLHAS.map(r=>({id:r.id, rot:r.rot,
            nota:`${r.porCabeca ? U.dinheiro(r.porCabeca*((m.dados||{}).n||0)) : _t('de graça')} · ${_t('{n} rel.', {n:(r.relacao>0?'+':'')+r.relacao})}`}))
        : [{id:'aceitar', rot:_t('Aceitar a trégua'), nota:_t('ninguém procura ninguém até o fim do ano · +15 rel.')},
           {id:'recusar', rot:_t('Recusar'), nota:_t('{n} rel.', {n:'−5'})}];
      for(const op of opcoes){
        const b = el('button',{class:'rec-bt'+(op.id === valeHoje ? ' on' : ''), html:`${op.rot}<small>${op.nota}</small>`});
        b.onclick = ()=>{
          const r = F.responderMensagemDe(e, m.id, op.id);
          if(!r.ok) return;
          TO.estado.salvar(); ctx.aoMudar();
        };
        bts.appendChild(b);
      }
      art.appendChild(bts);
    } else if(m.resposta){
      art.appendChild(el('div',{class:'msg-efeitos', html:
        _t('Você respondeu: <b>{resp}</b>', {resp:m.tipo==='pedido' ? (P2.recepcaoDe(m.resposta).rot) : (m.resposta==='aceitar'?_t('Aceitar a trégua'):_t('Recusar'))})+
        (m.consequencia ? ` · ${m.consequencia}` : '')}));
    }
    return art;
  }

  /* a tabela dos jogos da semana com os botões de cada jogo, e o bloco
     da recepção dos aliados que chegam (o cartão antigo do olheiro,
     vivo em Notícias → Mensagens desde 09/09/2026) */
  function painelMensagens(e){
    const cx = el('div');
    const lista = e.mensagens || [];
    /* O PLANEJAMENTO MORA AQUI AGORA (pedido do dono, 08/09/2026): quem
       quiser bolar o ataque da semana sem esperar o olheiro abre a tela
       por este botão. A caravana continua no feed. */
    const P2 = TO.planejamento;
    /* A PAUTA DA SEMANA SAIU DAQUI (pedido do dono, 10/09/2026): virou
       o cartão de segunda-feira do feed, com uma aba por praça */
    /* O FEED DAS TORCIDAS (pedido do dono, 30/09/2026): os recados
       viraram posts de rede social — quem posta, de onde, há quanto
       tempo, o texto com as menções clicáveis e as curtidas (a gente
       dela e a das aliadas, `feed.curtidasDe`). Os que pedem resposta
       (pedido de casa, trégua) trazem os botões embaixo do post. */
    /* PARAR DE SEGUIR / MOSTRAR MENOS (pedido do dono, 30/09/2026): o
       que o jogador escondeu some daqui; as escolhas ficam num quadrinho
       no topo, cada uma com o desfazer */
    const F = TO.feed;
    const visiveis = F.oculto ? lista.filter(m => !F.oculto(e, m)) : lista;
    const c = cartao(_t('Feed das torcidas'), _tn(visiveis.length, '{n} post', '{n} posts'));
    c.corpo.classList.add('feed-social');
    {
      const bF = el('button',{class:'bt filtro-abrir', html:`${TO.icones.get('filtro')}${_t('Filtrar quem eu sigo')}`});
      bF.onclick = ()=>abrirFiltroSocial();
      c.corpo.appendChild(bF);
    }
    const pf = e.feedPrefs || {};
    const naoSigo = Object.entries(pf.naoSigo || {}), menos = Object.entries(pf.menos || {});
    if(naoSigo.length || menos.length){
      const q = el('div',{class:'feed-prefs'});
      const linha = (rot, desfazer) => {
        const li = el('span',{class:'feed-pref', html:`${rot} `});
        const b = el('button',{class:'feed-pref-bt', texto:_t('Desfazer')});
        b.onclick = ()=>{ desfazer(); TO.estado.salvar(); redesenhar(); };
        li.appendChild(b); q.appendChild(li);
      };
      for(const [k, v] of naoSigo)
        linha(_t('Você não segue <b>{nome}</b>.', {nome:escHTML((v && v.nome || '') +
          (v && v.zona ? ' · ' + _t('Zona {zona}', {zona:_t(v.zona)}) : ''))}), ()=>F.voltarASeguir(e, k));
      for(const [k] of menos)
        linha(_t('Menos posts de <b>{assunto}</b>.', {assunto:escHTML(rotNatureza(k))}), ()=>F.mostrarNormal(e, k));
      c.corpo.appendChild(q);
    }
    if(!lista.length)
      c.corpo.innerHTML = `<div class="em-construcao">${_t('Nenhuma torcida postou nada ainda.')}</div>`;
    const ctxPost = {menu:{aberto:null}, aoMudar:()=>redesenhar(),
                     aoLer:aba=>{ subNoticias = aba; redesenhar(); }};
    c.corpo.addEventListener('click', ev=>{ fecharMenuPost(ctxPost, ev.target); });
    for(const m of visiveis.slice(0, 200)){
      const art = montarPost(e, m, ctxPost);
      c.corpo.appendChild(art);
    }
    cx.appendChild(c);
    /* lido: ao pintar */
    if(TO.feed.lerMensagens && lista.some(m=>!m.lida)){
      TO.feed.lerMensagens(e); TO.estado.salvar(); atualizarBadges();
    }
    return cx;
  }

  /* a aba BRIGAS: o que o mundo se pegou por conta própria, briga a
     briga, com efetivos, feridos, presos e o jogo que deu o motivo
     (decisão do dono, 17/08/2026) */
  /* NOTÍCIAS → TRETAS (pedido do dono, 08/09/2026): as brigas NOSSAS,
     cada uma com a página do Futebol e Porrada, fora do rolo do feed.
     Abrir a aba dá as notícias por lidas e apaga o número vermelho. */
  function painelTretas(e){
    const cx = el('div',{class:'feed-lista tretas-lista'});
    const lista = TO.feed.tretas ? TO.feed.tretas(e) : [];
    if(TO.feed.lerTretas){ TO.feed.lerTretas(e); atualizarBadges(); }
    if(!lista.length){
      cx.appendChild(el('div',{class:'em-construcao',
        texto:_t('Nenhuma treta nossa ainda. Quando sair uma, a notícia cai aqui.')}));
      return cx;
    }
    for(const m of lista.slice(0, 100)) cx.appendChild(cartaoSeguro(e, m));
    if(lista.length > 100)
      cx.appendChild(el('div',{class:'linha-dado', html:
        `<span class="fraco">${_t('…e mais {n} tretas mais antigas.', {n:lista.length-100})}</span>`}));
    return cx;
  }

  function painelBrigasIA(e){
    const cx = el('div');
    const brigas = e.brigasIA || [];
    const c = cartao(_t('Brigas pelo país'), _t('{n} registradas', {n:brigas.length}));
    if(!brigas.length)
      c.corpo.innerHTML = `<div class="em-construcao">${_t('O país anda calmo — por enquanto.')}</div>`;
    const corDe = id => {
      const o = TO.mundo.torcida(id);
      return (o && TO.mundo.coresDaTorcida(o).cor) || '#888';
    };
    const chip = (id, nome) => `${chipTorcida(id, corDe(id))}${nome}`;
    for(const b of brigas.slice(0, 60)){
      const baixa = l => _tn(l.feridos, '{n} ferido', '{n} feridos')+
        (l.presos ? ', '+_tn(l.presos, '{n} preso', '{n} presos') : '');
      c.corpo.appendChild(el('div',{class:'briga-ia', html:
        `<div class="briga-ia-cab">
           <span class="dia">${b.semana}/${b.dia}</span>
           <span>${chip(b.a.id, b.a.nome)} <b>${b.a.n}</b>
             <span class="to-x">×</span> <b>${b.b.n}</b>
             ${chip(b.b.id, b.b.nome)}</span>
           <span class="briga-ia-vence">${_t('venceu {nome}', {nome:b.vencedor})}</span>
         </div>
         <small>${b.cidade} · ${/×/.test(b.jogo||'') ?
          _t('na sombra de {jogo}', {jogo:b.jogo}) : (b.jogo || _t('na rua'))} · ${b.a.nome}: `+
        `${baixa(b.a)} · ${b.b.nome}: ${baixa(b.b)}`+
        `${b.a.ajuda ? ' · '+_t('escolta de {nome} ({n})', {nome:b.a.ajuda.nome, n:b.a.ajuda.n}) : ''}`+
        `${b.b.ajuda ? ' · '+_t('escolta de {nome} ({n})', {nome:b.b.ajuda.nome, n:b.b.ajuda.n}) : ''}`+
        `${b.revanche ? ' · '+_t('revanche') : ''}`+
        `${b.saque ? ' · '+_t('saque de {valor}', {valor:U.dinheiro(b.saque)}) : ''}`+
        `${b.pano ? ` · <b class="pano-tomado">${b.pano.tipo === 'bandeira'
          ? _t('{para} tomou a bandeira da {de}', {para:b.pano.para, de:b.pano.de})
          : _t('{para} tomou a faixa da {de}', {para:b.pano.para, de:b.pano.de})}</b>` : ''}`+
        `${b.prestigio ? ' · '+_t('prestígio ±{n}', {n:b.prestigio}) : ''}</small>`}));
    }
    cx.appendChild(c);
    return cx;
  }

  /* =======================================================
     CABEÇALHO
     ======================================================= */
  /* O CABEÇALHO É A BARRA DO FEED.
     Era uma faixa de 56px acima de tudo; virou HUD do mapa e, com o
     mapa fora, virou a barra do feed: a data e o ≫ no canto de cima à
     direita, o escudo, o nome e os números na faixa da torcida. Os nós
     são criados por `pintarFeed` e guardados aqui — assim isto continua
     sendo escrita de texto, e não remontagem de tela, que é o que
     permite escrever nela uma vez por dia sem a rolagem saltar.

     Membros e prestígio não foram pedidos em lugar nenhum, e sumir sem
     destino não é opção: vão junto do saldo na faixa, que é onde os três
     já eram lidos lado a lado. */
  /* OS NÚMEROS VERMELHOS NOS ÍCONES (pedido do dono, 08/09/2026):
     Torcida mostra quantos membros estão prontos pra promoção; Notícias
     mostra as mensagens de outras torcidas ainda não lidas. */
  /* a MESMA régua do status "Pronto p/ promoção" da tabela de membros:
     preso e ferido não contam, mesmo com XP de sobra */
  function pendenciasDaTorcida(e){
    let n = 0;
    for(const m of (e.membros||[])){
      if(m.preso || m.ferido) continue;
      if(TO.membros.podePromover(e, m).ok) n++;
    }
    return n;
  }
  function atualizarBadges(){
    const e = E();
    if(!e) return;
    /* o número do ícone Notícias conta só MENSAGEM: treta não notifica
       mais (dono, 12/09/2026) */
    const conta = {torcida: pendenciasDaTorcida(e),
                   noticias: (TO.feed.mensagensNaoLidas ? TO.feed.mensagensNaoLidas(e) : 0)};
    for(const [pag, n] of Object.entries(conta)){
      for(const b of document.querySelectorAll(`.mapa-ic[data-pag="${pag}"] .ic-badge, .nav-item[data-pag="${pag}"] .ic-badge`)){
        b.textContent = n > 99 ? '99+' : String(n);
        b.hidden = !n;
      }
    }
  }
  /* o aviso ao lado do ícone: "Mensagem de {torcida}", uns segundos */
  function balaoNoIcone(pag, texto){
    const ic = document.querySelector(`.feed-menu .mapa-ic[data-pag="${pag}"]`);
    if(!ic || !ic.isConnected) return;
    const velho = ic.querySelector('.ic-balao'); if(velho) velho.remove();
    const b = el('span',{class:'ic-balao', texto});
    ic.appendChild(b);
    setTimeout(()=>b.remove(), 3800);
  }

  function pintarTopo(){
    const e = E();
    if(!e) return;
    atualizarBadges();
    atualizarTicker();
    const dt = TO.estado.dataTexto();
    const txtQuando = noFeedQuando && noFeedQuando.querySelector('.quando-txt');
    if(txtQuando && txtQuando.isConnected){
      txtQuando.innerHTML =
        `<b>${dt.semana}, ${dt.curta}</b>`+
        `<small>${_t('semana {s} de {total} · {ano}', {s:e.data.semana, total:TO.competicoes.SEMANAS_ANO, ano:e.data.ano})}`+
        `${TO.feed.travado(e) ? ' · '+_t('tempo parado') : ''}</small>`;
    }
    if(noFeedTopo && noFeedTopo.isConnected){
      const [c1,c2] = e.torcida.cores;
      const c = TO.membros.contar(e);
      const sem = (TO.financeiro.resumoDaSemana(e) || {}).saldo || 0;
      const sinal = sem > 0 ? '+' : sem < 0 ? '−' : '';
      /* as médias do bonde e a posição no ranking nacional (pedido do
         dono, 17/08/2026): #pos ao lado do nome; ataque e defesa
         médios ao lado do prestígio. A média de moral dos membros deu
         lugar à MORAL DA TORCIDA (ordem do dono, 24/08/2026), na
         régua de 0 a 100 — a moral de membro foi extinta. */
      const nM = e.membros.length || 1;
      const d1 = v => (Math.round(v*10)/10).toFixed(1);
      const mForca = d1(e.membros.reduce((s,m)=>s+m.forca, 0)/nM);
      const mDef   = d1(e.membros.reduce((s,m)=>s+m.defesa, 0)/nM);
      /* a do cabeçalho é a NACIONAL (régua do dono, 23/08/2026); a do
         continente vai no title, pra quem quiser saber */
      const pos = TO.relacoes.posicaoNoRanking(e);
      const posMundo = TO.relacoes.posicaoNoMundo ? TO.relacoes.posicaoNoMundo(e) : 0;
      const srcFaixa = escudoDe('t', e.torcida.id);
      noFeedTopo.innerHTML =
        (srcFaixa
          ? `<img class="escudo escudo-img" src="${srcFaixa}" alt="${e.torcida.sigla}">`
          : `<span class="escudo" style="background:linear-gradient(135deg,${c1} 0 52%,${c2} 52% 100%)"
           >${e.torcida.sigla}</span>`)+
        /* CADA NÚMERO DO CABEÇALHO DIZ O QUE É no `title` (pedido do
           dono, 07/09/2026): o ícone sozinho é adivinhação, e no
           celular o nome da torcida sai cortado — o nome inteiro vai
           no title também */
        `<b title="${e.torcida.nome}${e.torcida.clube ? ' — '+_t('torcida do {clube}', {clube:e.torcida.clube}) : ''}${e.torcida.cidade ? ' · '+e.torcida.cidade : ''}">${e.torcida.nome}</b>`+
        `<span class="num pos-rank" title="${_t('Ranking: {n}º no Brasil', {n:pos||'—'})}`+
        `${posMundo?' · '+_t('{n}º na América do Sul', {n:posMundo}):''}">`+
        `#${pos||'—'}</span>`+
        `<span class="num${e.dinheiro<0?' negativo':''}" title="${_t('Caixa: dinheiro da torcida agora')}">${IC.get('dinheiro')}`+
        `${U.dinheiro(e.dinheiro)}</span>`+
        `<span class="num semana ${sem>0?'sobra':sem<0?'falta':''}"`+
        ` title="${_t('Saldo da semana: receitas menos despesas previstas')}">${sinal}${U.dinheiro(Math.abs(sem))}`+
        `<em>${_t('/sem')}</em></span>`+
        `<span class="num ind-membros" title="${_t('Membros: {total} no total · {aptos} aptos · {feridos} feridos · {presos} presos', {total:U.numero(c.total), aptos:c.aptos, feridos:c.feridos, presos:c.presos})}">${IC.get('membros')}${U.numero(c.total)}</span>`+
        `<span class="num ind-prestigio" title="${_t('Prestígio da torcida (0 a 100)')}">${IC.get('estrela')}`+
        `${Math.round(e.indicadores.prestigio*5)}</span>`+
        `<span class="num ind-moral" title="${_t('Moral da torcida (0 a 100)')}">`+
        `${IC.get('raio')}${Math.round(e.indicadores.moral*5)}</span>`+
        `<span class="num" title="${_t('Ataque: força média dos membros')}">`+
        `${IC.get('halter')}${mForca}</span>`+
        `<span class="num" title="${_t('Defesa: defesa média dos membros')}">`+
        `${IC.get('tijolo')}${mDef}</span>`;
    }

  }

  /* =======================================================
     AÇÕES DA SEMANA (GDD §3.1 e §10)
     A ação indisponível não fica só cinza: ela diz por quê.
     ======================================================= */
  function linhaAcao(a, aoUsar){
    const e = E();
    const d = a.disponivel(e);
    const sobrou = TO.acoes.restantes(e) > 0;
    const b = el('button',{class:'acao-linha'});
    b.disabled = !d.ok || !sobrou;
    /* custo e efeito podem depender da torcida (a festa muda de preço
       com o nível da sede): quem resolve é o próprio módulo de ações */
    const efeito = TO.acoes.efeitoDe(e, a), custo = TO.acoes.custoDe(e, a);
    const sub = !d.ok    ? d.motivo
              : !sobrou  ? _t('a semana acabou')
              : d.nota   ? `${efeito} · ${d.nota}`
              :            efeito;
    b.innerHTML =
      `<span class="ic">${IC.get(a.icone)}</span>
       <span class="txt"><span>${a.nome}</span><small>${sub}</small></span>
       ${custo?`<span class="custo">${U.dinheiro(-custo)}</span>`:''}`;
    const usar = opc=>{
      const r = TO.acoes.executar(e, a.id, opc);
      aviso(r.msg || (r.ok?_t('Feito.'):_t('Não deu.')),
            r.ok && r.tipo!=='ruim' ? 'boa' : 'ruim');
      aoUsar && aoUsar();
      redesenhar();
      /* ação que abre cena não termina aqui: termina quando a tela fecha */
      if(r.ok && r.cena) comEscolhaDeBriga(sim=>{
        simularProxima = sim; abrirAcaoEmCena(r.cena);
      });
    };
    b.onclick = ()=>{
      if(a.alvos) escolherAlvo(a, alvo=>usar(alvo ? {alvo:alvo.id} : null));
      else usar(null);
    };
    return b;
  }

  /* ---------- relatório do fechamento (GDD §3.2 e §7) ---------- */
  /* =======================================================
     O TUTORIAL (dono, 18/11/2026: "Refaça do zero o tutorial só com
     textos e símbolos falando o que cada coisa faz e como fazer a
     torcida evoluir"). Uma janela por cima do jogo, uma página por
     assunto: o símbolo grande, o título e as linhas curtas, cada uma
     com o seu símbolo (⬆️ sobe, ⬇️ cai, 💡 a dica). Voltar, Avançar e
     Fechar; o tempo fica parado enquanto ela está aberta (`modal`).
     O texto foi aprovado pelo dono antes de entrar.
     ======================================================= */
  function paginasDoTutorial(){
    const L = (sb, t) => ({sb, t});
    return [
      {ic:'🎯', titulo:_t('O objetivo'), texto:_t('Você é o presidente. A meta é ter a torcida mais temida e mais rica do país: mais gente, mais força, mais patrimônio e o topo do ranking. E, de quebra, empurrar o time pra cima.')},
      {ic:'🧭', titulo:_t('Cada tela'), linhas:[
        L('📰', _t('Feed: as mensagens da diretoria. Uma decisão sem resposta para o tempo.')),
        L('👥', _t('Torcida: os membros, com força, defesa, cargo e quem está ferido ou preso.')),
        L('💰', _t('Financeiro: o caixa, a Loja, o Patrimônio e o Elenco (o dinheiro pro time).')),
        L('🗓️', _t('Calendário: o Expediente da Sede e a agenda do time.')),
        L('📋', _t('Planejamento: toda segunda você decide como a torcida vai pra cada jogo.')),
        L('🏆', _t('Competições, Ranking, Diplomacia e Notícias: a tabela, o ranking das torcidas, aliados e rivais, e os jornais.')),
        L('⏩', _t('O dia corre sozinho: o ≫ pula pro dia seguinte e o 1×/2× muda a velocidade.'))]},
      {ic:'⭐', titulo:_t('Prestígio — o respeito na rua'), linhas:[
        L('⬆️', _t('Sobe: vencer brigas, segurar um ataque contra a gente, tomar a faixa de um rival (+10) ou a bandeira (+5).')),
        L('⬇️', _t('Cai: perder briga, perder a nossa faixa (−20), fugir, ficar 20 dias sem briga, campanha de PIX, deixar quieto um bote que a diretoria sugeriu.')),
        L('💡', _t('Faz o bar e a loja renderem mais, atrai doação de simpatizante, conta em dobro no ranking e libera subsede em outra cidade a partir de 60.'))]},
      {ic:'⚡', titulo:_t('Moral — o ânimo da torcida'), linhas:[
        L('⬆️', _t('Sobe: o time vencer (+3), título (+12,5), acesso, vencer brigas, segurar ataque, tomar faixa, visitar os feridos.')),
        L('⬇️', _t('Cai: o time perder (−3), rebaixamento, caixa no vermelho (−5 por semana), perder a faixa, ninguém descer quando atacam a gente, 20 dias sem briga.')),
        L('💡', _t('Com moral alta o comércio rende até 1,3× (com moral baixa, só 0,4×), e mais gente topa viajar na caravana.'))]},
      {ic:'👥', titulo:_t('Mais membros'), linhas:[
        L('🗓️', _t('Deixe "Recrutar" num turno do Expediente: cada turno pode trazer 1 ou 2 novatos (R$ 5 cada).')),
        L('⚽', _t('A chance cresce com o time ganhando. Título ou acesso abre semanas de recrutamento forte; rebaixamento fecha a porta.')),
        L('🏠', _t('Sem vaga não entra ninguém. A sede manda: o nível 1 comporta 60, o 3 comporta 160 e o 6 comporta 550. Subsede em outra cidade soma vagas.'))]},
      {ic:'💪', titulo:_t('Torcida mais forte'), linhas:[
        L('🥊', _t('O treino é automático, todo dia. A sede maior treina mais gente por dia.')),
        L('🎖️', _t('Promova quem está apto (Torcida): Novato → Componente → Linha de Frente → Diretoria. Cada cargo sobe o limite de força e defesa.')),
        L('🥋', _t('Professor de MMA (Loja → Pessoal) acelera o treino até 2×. O padrinho de treino da Velha Guarda dá +15% no dia.')),
        L('🩹', _t('Ferido e preso não treinam nem brigam. Visite os feridos no Expediente e tenha advogado pra quem cair preso.'))]},
      {ic:'💰', titulo:_t('Como faturar'), linhas:[
        L('💵', _t('Mensalidades: todo mês, por cargo. Novato R$ 20, Componente R$ 50, Linha de Frente e Diretoria R$ 100.')),
        L('🍺', _t('Bar, loja e subsede: rendem toda semana, e mais com prestígio, membros e moral altos.')),
        L('🎉', _t('Festa na sede (Expediente): lucra se vier gente, e a diretoria avisa quando der prejuízo.')),
        L('📲', _t('Campanha de PIX (Expediente): arrecada, mas custa prestígio.')),
        L('🎟️', _t('Ingressos: com a relação com o clube boa, ele cede ingressos pra vender nos jogos em casa.')),
        L('🤲', _t('Doação de simpatizante: de vez em quando, maior com prestígio alto.')),
        L('🏴', _t('Bote no bar rival: vencendo, a gente leva parte do caixa deles.')),
        L('🕶️', _t('Assalto: até 3 por ano, quando a diretoria propõe. Rende muito, mas tem polícia e prisão.')),
        L('⚠️', _t('Caixa no vermelho derruba a moral toda semana, e 30 dias assim fazem uma loja ser vendida na marra.'))]},
      {ic:'🏠', titulo:_t('Patrimônio'), linhas:[
        L('🏛️', _t('A sede vai do nível 0 ao 6, de R$ 30 mil a R$ 1 milhão. Ela libera tudo: membros, diretores, treino e quantos bares e lojas cabem.')),
        L('🍺', _t('Bar e loja se compram e se ampliam até o nível 3. A loja rende mais que o bar.')),
        L('🗺️', _t('Subsede em outra cidade: um núcleo que recruta e briga por lá.')),
        L('🚌', _t('Ônibus baratam a caravana. A enfermaria, o galpão e a área de treino são anexos da sede.')),
        L('💡', _t('Quando o caixa encher, a diretoria sugere a compra e o botão leva direto à Loja.'))]},
      {ic:'🏅', titulo:_t('Subir no ranking'), linhas:[
        L('🧮', _t('A conta: (membros de pé + prestígio × 2) × média de força e defesa × situação financeira.')),
        L('⬆️', _t('Pra subir: mais gente, prestígio alto, membros treinados e caixa saudável. O caixa vai de "endividado" (0,6×) a "rico" (1,6×).')),
        L('🩹', _t('Ferido e preso saem da conta.'))]},
      {ic:'⚽', titulo:_t('Ajudar o time a subir'), linhas:[
        L('💸', _t('Em Financeiro → Elenco a torcida injeta dinheiro no time: cada ponto de força custa de R$ 20 mil (time fraco) a R$ 320 mil (time no topo).')),
        L('📈', _t('Time mais forte ganha mais jogos, briga por acesso e título, e isso devolve moral e recrutamento pra torcida.'))]},
      {ic:'🥁', titulo:_t('Festa na arquibancada'), linhas:[
        L('🎊', _t('Na Loja → Festa: papel picado (+4%, R$ 3 mil), trapos (+5%, R$ 6 mil), bandeirão (+8%, R$ 12 mil), mosaico (+10%, R$ 20 mil) e mosaico 3D (+13%, R$ 35 mil).')),
        L('⚽', _t('Cada festa empurra o time no placar do próximo jogo em que a torcida estiver no estádio. Juntas, somam até +40% de chance.')),
        L('🥁', _t('O treino de bateria no Expediente dá +20% nos jogos em casa por uma semana.')),
        L('💡', _t('O jogo gasta uma unidade de cada festa que estiver no estoque.'))]},
      {ic:'🌡️', titulo:_t('Provocar ou amenizar'), linhas:[
        L('📊', _t('No jogo com rival no estádio, a barra de tensão vai de 0 a 100. Ela sobe sozinha com o tempo, mais rápido com rival de relação ruim, e sobe com gol e com provocação deles.')),
        L('📣', _t('Provocar: tensão +15. Empurra a briga pra hora que convier, com o bonde inteiro e descansado.')),
        L('🕊️', _t('Amenizar: tensão −15. Segura a briga quando o bonde está fraco, com pouca gente ou muita gente ferida.')),
        L('⏱️', _t('Cada botão espera 5 minutos de jogo pra ser usado de novo.')),
        L('💥', _t('Em 100 a arquibancada se pega e a gente reage: desce pra briga ou simula. Aliado nosso no estádio segura o clima, e depois de uma briga a PM ocupa o setor.')),
        L('🤝', _t('Na Diplomacia, Provocar é outra coisa: piora a relação com uma torcida e pode virar guerra.'))]},
      {ic:'⚔️', titulo:_t('Enfraquecer o rival'), linhas:[
        L('🗓️', _t('Marque o ataque no Planejamento: contra quem, onde e com quantos. Ou aceite os botes que a diretoria sugere: no bar deles, na reunião deles na praça, na resenha da casa de piscina.')),
        L('🥊', _t('Cada vitória tira moral e prestígio deles e deixa feridos e presos do lado deles, o que derruba o ranking deles. No bar, a gente leva o caixa e o bar fica rendendo metade por 45 dias. Tomar a faixa deles dói muito lá.')),
        L('🛡️', _t('Quando atacarem a gente, desça: segurar o ataque rende moral e prestígio.')),
        L('🔁', _t('Quem tenta três vezes e não consegue desiste de vir atrás.')),
        L('🤝', _t('Aliados recebem a nossa caravana e ajudam fora de casa. Rivais abaixo de −55 estão em guerra aberta.'))]},
      {ic:'🥊', titulo:_t('Na briga'), linhas:[
        L('🕹️', _t('Joystick ou WASD movem o líder e o bonde vai junto. Q bate, F agarra, C chama o bonde, 2 joga pedra, 3 mira a bomba, V muda a postura (massacrar, tomar a faixa, proteger), R recua, X foge.')),
        L('🏃', _t('No começo da cena o presidente já parte pra cima do rival e o bonde vem junto. Mexer no direcional devolve o comando.')),
        L('📉', _t('A briga acaba no número: o lado que perde gente demais corre. A PM aparta e prende.')),
        L('🎲', _t('Quem não quiser jogar a cena pode tocar em Simular: as consequências são as mesmas.'))]},
      {ic:'✅', titulo:_t('Pronto, presidente'), texto:_t('Recrute → treine e promova → fature → compre patrimônio → festa no estádio e dinheiro no time → brigue pra subir o prestígio e enfraquecer os rivais. O tutorial fica no menu Jogo, é só chamar de novo.')}
    ];
  }
  function abrirTutorial(){
    const P = paginasDoTutorial();
    let i = 0, fechar = null;
    const corpo = el('div',{class:'tutorial'});
    const pintar = ()=>{
      const pg = P[i];
      corpo.innerHTML = '';
      corpo.appendChild(el('div',{class:'tut-passo', texto:_t('{n} de {t}', {n:i + 1, t:P.length})}));
      const cab = el('div',{class:'tut-cab'});
      cab.appendChild(el('span',{class:'tut-ic', texto:pg.ic}));
      cab.appendChild(el('h3',{texto:pg.titulo}));
      corpo.appendChild(cab);
      if(pg.texto) corpo.appendChild(el('p',{class:'tut-texto', texto:pg.texto}));
      if(pg.linhas){
        const ul = el('ul',{class:'tut-linhas'});
        for(const l of pg.linhas){
          const li = el('li');
          li.appendChild(el('span',{class:'tut-sb', texto:l.sb}));
          li.appendChild(el('span',{class:'tut-t', texto:l.t}));
          ul.appendChild(li);
        }
        corpo.appendChild(ul);
      }
      const pontos = el('div',{class:'tut-pontos'});
      P.forEach((_, k)=>{ const b = el('button',{class:'tut-ponto' + (k === i ? ' on' : ''), title:P[k].titulo});
        b.setAttribute('aria-label', P[k].titulo); b.onclick = ()=>{ i = k; pintar(); }; pontos.appendChild(b); });
      corpo.appendChild(pontos);
      const nav = el('div',{class:'tut-nav'});
      const voltar = el('button',{class:'bt', texto:_t('← Voltar')});
      voltar.disabled = i === 0;
      voltar.onclick = ()=>{ if(i > 0){ i--; pintar(); } };
      const ultima = i === P.length - 1;
      const avancar = el('button',{class:'bt destaque', texto: ultima ? _t('Fechar') : _t('Avançar →')});
      avancar.onclick = ()=>{ if(ultima){ if(fechar) fechar(); } else { i++; pintar(); } };
      nav.appendChild(voltar); nav.appendChild(avancar);
      corpo.appendChild(nav);
      const rolo = corpo.closest('.moldura');
      if(rolo) rolo.scrollTop = 0;
    };
    pintar();
    fechar = modal(_t('Tutorial'), _t('como a torcida funciona e cresce'), corpo, [], 'estreita');
    const teclas = ev => {
      if(!corpo.isConnected){ document.removeEventListener('keydown', teclas); return; }
      if(ev.key === 'ArrowRight' && i < P.length - 1){ i++; pintar(); }
      else if(ev.key === 'ArrowLeft' && i > 0){ i--; pintar(); }
    };
    document.addEventListener('keydown', teclas);
  }

  function abrirFechamento(rel){
    const corpo = el('div',{class:'fecho'});

    const bloco = (titulo, itens, total, neg)=>{
      const d = el('div',{class:'col'});
      d.appendChild(el('h3',{texto:titulo}));
      if(!itens.length)
        d.appendChild(el('div',{class:'linha-dado', html:`<span class="fraco">${_t('nada')}</span>`}));
      for(const i of itens)
        d.appendChild(el('div',{class:'linha-dado', html:
          `<span>${i.rot}${i.daGestao?` <span class="tag">${_t('gestão')}</span>`:''}</span>`+
          `<b class="${neg?'negativo':'positivo'}">`+
          `${U.dinheiro(neg?-i.v:i.v)}</b>`}));
      d.appendChild(el('div',{class:'linha-dado total', html:
        `<span>${_t('Total')}</span><b class="${neg?'negativo':'positivo'}">`+
        `${U.dinheiro(neg?-total:total)}</b>`}));
      return d;
    };
    corpo.appendChild(bloco(_t('Receitas'), rel.receitas, rel.receita, false));
    corpo.appendChild(bloco(_t('Despesas'), rel.despesas, rel.despesa, true));

    const fim = el('div',{class:'col largo'});
    /* o que a Gestão decidiu e não sai em dinheiro: investida gasta ação,
       aliado não recebido não custa nada e mesmo assim pesa */
    const semGrana = (rel.compromissos||[]).filter(i=>i.tipo !== 'dinheiro');
    if(semGrana.length){
      fim.appendChild(el('h3',{texto:_t('Também decidido na Gestão')}));
      for(const i of semGrana)
        fim.appendChild(el('div',{class:'linha-dado', html:
          `<span>${i.rot} <small class="fraco">${i.nota}</small></span>
           <b class="fraco">${i.tipo==='acao' ? _t('1 ação') : _t('sem custo')}</b>`}));
    }
    if(rel.compromissoTotal)
      fim.appendChild(el('div',{class:'linha-dado', html:
        `<span class="fraco">${_t('Das despesas, {valor} saíram de decisão da Gestão, e não da conta fixa.', {valor:U.dinheiro(rel.compromissoTotal)})}</span>`}));
    /* O PERÍODO É O DO RELATÓRIO. Chamar de "saldo da semana" o que são
       quatro semanas somadas é errar o número na legenda. */
    fim.appendChild(el('div',{class:'linha-dado total', html:
      `<span>${rel.mensal ? _t('Saldo do mês') : _t('Saldo da semana')}</span><b class="${rel.saldo>=0?'positivo':'negativo'}">`+
      `${U.dinheiro(rel.saldo)}</b>`}));
    if(rel.foraDaConta)
      fim.appendChild(el('div',{class:'linha-dado', html:
        `<span>${rel.mensal ? _t('Ações e imprevistos do mês') : _t('Ações e imprevistos da semana')}</span>`+
        `<b class="${rel.foraDaConta<0?'negativo':'positivo'}">`+
        `${U.dinheiro(rel.foraDaConta)}</b>`}));
    fim.appendChild(el('div',{class:'linha-dado', html:
      `<span>${_t('Caixa')}</span><b class="${rel.caixaDepois<0?'negativo':''}">`+
      `${U.dinheiro(rel.caixaAntes)} → ${U.dinheiro(rel.caixaDepois)}</b>`}));
    if(rel.acoesSobrando)
      fim.appendChild(el('div',{class:'linha-dado', html:
        `<span>${_t('Ações não usadas')}</span><b>${rel.acoesSobrando}</b>`}));
    if(rel.promoveis)
      fim.appendChild(el('div',{class:'linha-dado', html:
        `<span>${_t('Prontos pra promoção')}</span><b class="positivo">${rel.promoveis}</b>`}));
    for(const n of rel.notas||[])
      fim.appendChild(el('div',{class:'linha-dado', html:`<span class="fraco">${n}</span>`}));
    for(const a of rel.avisos)
      fim.appendChild(el('div',{class:'linha-dado', html:
        `<span class="negativo">${a}</span>`}));
    if(rel.saidas.length){
      fim.appendChild(el('h3',{texto:_t('Foram embora')}));
      for(const s of rel.saidas)
        fim.appendChild(el('div',{class:'linha-dado', html:
          `<span>${s.nome}</span><b class="fraco">${_t(s.cargo)}</b>`}));
    }
    corpo.appendChild(fim);

    /* o relatório é do MÊS; save antigo pode trazer um fechamento
       semanal guardado, e ele continua abrindo com o título certo */
    modal(rel.mensal
            ? _t('Fechamento do mês — semanas {de} a {ate}', {de:rel.semanaDe, ate:rel.semanaAte})
            : _t('Fechamento da semana {n}', {n:rel.semana}),
          _tn(rel.receitas.length, '{n} receita', '{n} receitas')+' · '+
          _tn(rel.despesas.length, '{n} despesa', '{n} despesas')+
          (rel.mensal && rel.saidasNoMes
            ? ' · '+_tn(rel.saidasNoMes, '{n} saída', '{n} saídas') : ''),
          corpo, null, 'media');
  }

  /* =======================================================
     TORCIDA
     ======================================================= */
  let subTorcida = 'membros', filtroCargo = 'todos', filtroEstado = 'todos', busca = '';
  let ordem = {col:'forca', dir:-1}, selecionado = null;
  /* O DOIS-CLIQUES É CONTADO NA MÃO: o primeiro clique repinta a lista
     inteira, então a linha que recebe o segundo clique já é outra e o
     `dblclick` do navegador nunca dispara. Guardamos quem foi clicado
     e quando — dois cliques no mesmo membro dentro da janela abrem o
     perfil (decisão do dono, 21/08/2026). */
  const JANELA_DUPLO = 400;
  let ultimoClique = {id:null, em:0};
  /* a faixa de efetivo do olheiro ("20 a 30") vem pronta do
     planejamento: o "a" do meio vira o da língua do jogo */
  const faixaT = s => String(s == null ? '' : s).replace(/^(\d+) a (\d+)$/,
    (x, a, b) => _t('{a} a {b}', {a, b}));

  const COLUNAS = [
    {k:'nome',    rot:_t('Membro'),   larg:'26%'},
    {k:'cargo',   rot:_t('Função'),   larg:'20%'},
    {k:'idade',   rot:_t('Idade'),    larg:'7%'},
    {k:'forca',   rot:_t('Força'),    barra:true, max:20},
    {k:'defesa',  rot:_t('Defesa'),   barra:true, max:20},
    {k:'xp',      rot:'XP'},
    {k:'situacao',rot:_t('Situação')}
  ];

  /* de onde é o membro: a sede, ou a cidade da sub-sede dele */
  const origemDe = m => m.filial
    ? (TO.financeiro.nomeCidade(m.filial) || m.filial) : _t('Sede');
  function valorCol(m,k){
    if(k==='nome') return TO.membros.nomeDe(m).toLowerCase();
    if(k==='cargo') return TO.membros.CARGOS[m.cargo].ordem;
    if(k==='situacao') return m.preso?2 : m.ferido?1 : 0;
    /* a sede vem antes de toda sub-sede na ordenação */
    if(k==='origem') return m.filial ? origemDe(m).toLowerCase() : '';
    return m[k];
  }
  function combina(m,t){
    if(!t) return true;
    t = t.toLowerCase();
    const sit = m.preso?'preso' : m.ferido?'ferido' : 'apto';
    return TO.membros.nomeDe(m).toLowerCase().includes(t)
        || TO.membros.CARGOS[m.cargo].nome.toLowerCase().includes(t)
        || _t(TO.membros.CARGOS[m.cargo].nome).toLowerCase().includes(t)
        || origemDe(m).toLowerCase().includes(t)
        || (m.arquetipo||'').includes(t) || sit.includes(t);
  }

  /* =======================================================
     MORAL & PRESTÍGIO — o livro dos indicadores, item a item
     (pedido do dono, 17/08/2026). Os dois falam na régua de
     0 a 100 (indicador ×5) — a moral entrou nela por ordem
     do dono em 24/08/2026.
     ======================================================= */
  function painelIndicadores(){
    const e = E();
    const cx = el('div');
    const c0 = cartao(_t('Agora'));
    c0.corpo.innerHTML =
      `<div class="linha-dado"><span>${_t('Prestígio')}</span>
         <b>${Math.round(e.indicadores.prestigio*5)} <span class="fraco">${_t('de 100')}</span></b></div>
       <div class="linha-dado"><span>${_t('Moral da torcida')}</span>
         <b>${Math.round(e.indicadores.moral*5)} <span class="fraco">${_t('de 100')}</span></b></div>
       <div class="linha-dado"><span class="fraco">${_t('Ficar 20 dias sem briga deprecia: −1 de prestígio e −2,5 de moral, e o relógio segue correndo até a próxima briga.')}</span></div>`;
    cx.appendChild(c0);

    /* A RELAÇÃO COM O CLUBE (pedido do dono, 18/09/2026): régua
       própria de 0 a 100, com os quatro degraus de benefício abaixo
       do nível atual — pra sempre ficar claro o que falta pro
       próximo. */
    if(TO.relacaoClube){
      const RC = TO.relacaoClube;
      const nv = RC.nivel(e);
      const fx = RC.faixaDe(nv);
      const ing = RC.ingressosDoJogo(e);
      const c1 = cartao(_t('Relação com o clube'));
      c1.corpo.innerHTML =
        `<div class="linha-dado"><span>${_t('Nível')}</span>
           <b>${Math.round(nv)} <span class="fraco">${_t('de 100 · faixa {faixa}', {faixa:_t(fx.rot)})}</span></b></div>
         <div class="linha-dado"><span>${_t('Ingressos pros sócios')}</span>
           <b>${ing.n ? `${ing.n} (${Math.round(fx.ingressos*100)}%)` : _t('nenhum')}</b></div>
         <div class="linha-dado"><span>${_t('Material oficial na loja')}</span>
           <b>${fx.lojaBuff ? _t('+{p}% de receita', {p:Math.round(fx.lojaBuff*100)}) : _t('não')}</b></div>
         <div class="linha-dado"><span>${_t('Ajuda na caravana')}</span>
           <b>${fx.caravana ? _t('cobre {p}%', {p:Math.round(fx.caravana*100)}) : _t('não')}</b></div>
         <div class="linha-dado"><span class="fraco">${_t('Presença nos jogos sobe; briga nos arredores e na arquibancada em dia de jogo desce; entrevista e protesto na porta do CT mexem também — 0 a 25 não dá nenhum benefício, 76 a 100 dá tudo.')}</span></div>`;
      cx.appendChild(c1);

      const histC = e.relacaoClubeHistorico || [];
      const c2 = cartao(_t('Histórico da relação com o clube'), _tn(histC.length, '{n} movimento', '{n} movimentos'));
      if(!histC.length)
        c2.corpo.innerHTML = `<div class="em-construcao">${_t('Nada mexeu ainda.')}</div>`;
      for(const h of histC.slice(0, 60))
        c2.corpo.appendChild(el('div',{class:'transacao', html:
          `<span class="dia">${h.dia}</span>
           <span class="desc">${h.motivo||''}</span>
           <span class="val ${h.delta<0?'negativo':'positivo'}">`+
          `${h.delta>0?'+':''}${h.delta}</span>`}));
      cx.appendChild(c2);
    }

    const hist = e.historicoIndicadores || [];
    const c = cartao(_t('Histórico'), _tn(hist.length, '{n} movimento', '{n} movimentos'));
    if(!hist.length)
      c.corpo.innerHTML = `<div class="em-construcao">${_t('Nada mexeu ainda.')}</div>`;
    for(const h of hist.slice(0, 80)){
      const prest = h.ind === 'prestigio';
      const v = Math.round(h.delta*5*10)/10;
      c.corpo.appendChild(el('div',{class:'transacao', html:
        `<span class="dia">${h.dia}</span>
         <span class="desc">${prest ? _t('Prestígio') : _t('Moral')} · ${h.motivo||''}</span>
         <span class="val ${h.delta<0?'negativo':'positivo'}">`+
        `${v>0?'+':''}${v}</span>`}));
    }
    cx.appendChild(c);
    return cx;
  }

  function pintarTorcida(){
    const e = E(), pg = U.$('.pagina[data-pag="torcida"]');
    pg.innerHTML='';
    pg.appendChild(el('div',{class:'titulo-pagina', texto:_t('Torcida — membros')}));
    pg.appendChild(subabas([
      {id:'membros',      rot:_t('Membros')},

      {id:'treinamentos', rot:_t('Treinamentos')},
      {id:'recrutamento', rot:_t('Recrutamento')},
      {id:'velhaguarda',  rot:`${_t('Velha Guarda')}${(e.velhaGuarda||[]).length
                                ? ' · '+e.velhaGuarda.length : ''}`},
      {id:'indicadores',  rot:_t('Moral, Prestígio & Clube')}
    ], subTorcida, id=>{subTorcida=id; redesenhar();}));

    if(subTorcida==='velhaguarda'){ pg.appendChild(painelVelhaGuarda()); return; }
    if(subTorcida==='treinamentos'){ pg.appendChild(painelTreinos()); return; }
    /* a subaba Hierarquia saiu (ordem do dono, 24/08/2026) */
    if(subTorcida==='recrutamento'){ pg.appendChild(painelRecrutamento()); return; }
    if(subTorcida==='indicadores'){ pg.appendChild(painelIndicadores()); return; }

    const c = TO.membros.contar(e);
    /* A TELA DE MEMBROS (layout aprovado pelo dono, 10/09/2026): os
       filtros em linha (cargo com contagem, e o estado), a busca à
       direita, e a promoção na própria linha */
    /* os cartões de resumo saíram (dono, 10/09/2026); ficam os filtros e a tabela */
    const filtros = [
      ['todos',_t('Todos'), c.total],
      ['diretoria',_t('Diretoria'), c.diretoria],
      ['frente',_t('Linha de Frente'), c.frente],
      ['componente',_t('Componentes'), c.componente],
      ['novato',_t('Apoiadores'), c.novato]
    ];
    /* CARGO E ESTADO EM DROPDOWN (dono, 12/09/2026): duas fileiras de
       botões viravam quatro linhas em tela estreita; agora é uma faixa
       só, com a busca no fim. */
    const fl = el('div',{class:'mb-filtros'});
    fl.appendChild(escolha(_t('Cargo'),
      filtros.map(([id,rot,n])=>({id, rot, nota:n})),
      filtroCargo, id=>{ filtroCargo=id; redesenhar(); }));
    fl.appendChild(escolha(_t('Estado'),
      [['todos','Todos'],['pe','De pé'],['ferido','Ferido'],
       ['preso','Preso'],['apto','Apto a promoção']].map(([id,rot])=>({id, rot:_t(rot)})),
      filtroEstado, id=>{ filtroEstado=id; redesenhar(); }));
    const bs = el('input',{class:'busca mb-busca', type:'search', placeholder:_t('buscar por nome, arquétipo…')});
    bs.value = busca;
    bs.oninput = ev=>{ busca = ev.target.value; pintarTorcida(); };
    fl.appendChild(bs);
    pg.appendChild(fl);

    const ct = cartao(_t('Membros'), _t('{a} de pé · {f} feridos · {p} presos', {a:c.aptos, f:c.feridos, p:c.presos}));
    const passaEstado = m => filtroEstado==='todos' ? true
      : filtroEstado==='pe' ? (!m.ferido && !m.preso)
      : filtroEstado==='ferido' ? !!m.ferido
      : filtroEstado==='preso' ? !!m.preso
      : TO.membros.podePromover(e, m).ok;
    const lista = e.membros
      .filter(m=>filtroCargo==='todos' || m.cargo===filtroCargo)
      .filter(passaEstado)
      .filter(m=>combina(m,busca))
      .sort((a,b)=>{
        const va=valorCol(a,ordem.col), vb=valorCol(b,ordem.col);
        return va<vb ? -ordem.dir : va>vb ? ordem.dir : 0;
      });

    const tab = el('table',{class:'dados mb-tabela'});
    const tr = el('tr');
    /* TORCIDA COM SUB-SEDE GANHA A COLUNA "ORIGEM" (pedido do dono,
       31/08/2026): de onde é cada membro — a sede, ou a cidade da
       filial dele. Sem filial a tabela segue como sempre foi. */
    const temFilial = (((e.patrimonio||{}).filiais)||[]).length > 0;
    const colunas = temFilial
      ? [Object.assign({}, COLUNAS[0], {larg:'22%'}),
         Object.assign({}, COLUNAS[1], {larg:'16%'}),
         {k:'origem', rot:_t('Origem'), larg:'12%'}].concat(COLUNAS.slice(2))
      : COLUNAS;
    for(const col of colunas){
      const seta = ordem.col===col.k ? (ordem.dir<0?' ▼':' ▲') : '';
      const th = el('th',{class:'ordenavel',
        html:`${col.rot}<span class="seta">${seta}</span>`});
      if(col.larg) th.style.width = col.larg;
      th.onclick = ()=>{
        /* tri-state: desc → asc → volta ao padrão */
        if(ordem.col!==col.k) ordem={col:col.k, dir:-1};
        else if(ordem.dir===-1) ordem.dir=1;
        else ordem={col:'forca', dir:-1};
        pintarTorcida();
      };
      tr.appendChild(th);
    }
    tr.appendChild(el('th',{texto:''}));
    tab.appendChild(el('thead',null,[tr]));

    const tb = el('tbody');
    /* o botão do rodapé nasce depois da lista, mas as linhas mexem
       nele: fica declarado aqui pra elas alcançarem */
    let btPerfil = null;
    for(const m of lista){
      const penaDele = TO.membros.diasPresos(m);
      /* QUEM ESTÁ PRONTO PRA SUBIR APARECE NA LISTA: a promoção mora
         no perfil, e sem um aviso na linha ninguém achava que ela
         existia. Agora a Situação avisa, e o cartão conta quantos. */
      const pronto = TO.membros.podePromover(e, m);
      const sit = m.preso ? (penaDele != null ? _t('Preso · {d}d', {d:penaDele}) : _t('Preso'))
                : m.ferido ? _t('Ferido · {d}d', {d:m.ferido.dias})
                : pronto.ok ? `<b class="pronto-promo">${_t('Pronto p/ promoção')}</b>`
                : m.naFila ? _t('Treinando') : _t('De pé');
      const linha = el('tr',{class:(m.preso?'preso':m.ferido?'ferido':'')
        + (selecionado===m.id?' selecionada':'')});
      const pontinho = (m.cargo==='diretoria'||m.veterano) ? '<span class="ponto"></span>' : '';
      linha.innerHTML =
        `<td>${pontinho}${TO.membros.nomeDe(m)}</td>
         <td>${_t(TO.membros.cargoNome(m))}</td>
         ${temFilial ? `<td>${m.filial
           ? linkCidade(m.filial, origemDe(m)) : _t('Sede')}</td>` : ''}
         <td class="num${m.idade >= TO.membros.IDADE_DECLINIO ? ' velho' : ''}"`+
        ` title="${m.idade >= TO.membros.IDADE_DECLINIO
          ? _t('em declínio: perde 0,6 de força e defesa por ano; pendura a bandeira aos {n}', {n:TO.membros.IDADE_SAIDA})
          : _t('no auge')}">${m.idade != null ? m.idade : '—'}</td>
         <td>${medida(m.forca,20)}</td>
         <td>${medida(m.defesa,20)}</td>
         <td class="num">${m.xp}</td>
         <td>${sit}</td>
         <td class="mb-acao"></td>`;
      if(pronto.ok){
        const bp = el('button',{class:'mini-bt mb-promo', texto:_t('Promover')});
        const paraNome = _t(TO.membros.CARGOS[pronto.para].nome);
        bp.title = pronto.custo ? _t('promove a {cargo} por {valor}', {cargo:paraNome, valor:U.dinheiro(pronto.custo)}) : _t('promove a {cargo}', {cargo:paraNome});
        bp.onclick = ev=>{ ev.stopPropagation(); const r = TO.membros.promover(e, m);
          aviso(r.ok ? _t('{nome} promovido', {nome:TO.membros.nomeDe(m)}) : r.motivo, r.ok ? 'boa' : 'ruim'); redesenhar(); };
        linha.querySelector('.mb-acao').appendChild(bp);
      }
      linha.style.cursor='pointer';
      /* DOIS CLIQUES ABREM O PERFIL: é de lá que sai fiança e
         promoção, sem passar por outro botão.
         SELECIONAR NÃO REPINTA A TELA: repintar a lista inteira a cada
         clique jogava o rolo de volta pro topo, e o segundo clique
         caía noutra linha — ou em lugar nenhum. Aqui só a marca da
         seleção troca de lugar. */
      linha.onclick = ()=>{
        const agora = Date.now();
        const duplo = ultimoClique.id === m.id &&
                      agora - ultimoClique.em < JANELA_DUPLO;
        ultimoClique = {id:m.id, em:agora};
        selecionado = m.id;
        for(const outra of tb.children) outra.classList.remove('selecionada');
        linha.classList.add('selecionada');
        if(btPerfil){ btPerfil.disabled = false; btPerfil.onclick = ()=>abrirFicha(m); }
        if(duplo){ ultimoClique = {id:null, em:0}; abrirFicha(m); }
      };
      linha.title = _t('dois cliques abrem o perfil');
      linha.style.userSelect = 'none';   // dois cliques não pintam texto
      tb.appendChild(linha);
    }
    tab.appendChild(tb);
    ct.corpo.appendChild(tab);

    const alvo = e.membros.find(m=>m.id===selecionado);
    /* o botão Ações foi embora: as ações moram dentro do perfil */
    btPerfil = el('button',{class:'bt destaque', texto:_t('Abrir perfil')});
    btPerfil.disabled = !alvo;
    if(alvo) btPerfil.onclick = ()=>abrirFicha(alvo);
    ct.rodape(btPerfil);
    pg.appendChild(ct);
  }

  /* =======================================================
     A VELHA GUARDA (régua do dono, 20/08/2026)
     Quem chegou aos 46 saiu da lista de membros — não briga
     mais, não paga mensalidade, não conta ponto no ranking.
     Fica aqui, com a ficha do dia em que pendurou a bandeira e
     o histórico inteiro do que fez.
     ======================================================= */
  function painelVelhaGuarda(){
    const e = E(), lista = e.velhaGuarda || [];
    const ct = cartao(_t('Velha Guarda'),
      lista.length ? _tn(lista.length, '{n} nome pendurado', '{n} nomes pendurados')
                   : _t('ninguém pendurou a bandeira ainda'));
    if(!lista.length){
      ct.corpo.appendChild(el('div',{class:'recado', html:
        _t('Membro que chega aos <b>{saida} anos</b> deixa a lista de membros e vem parar aqui. Da <b>{declinio}ª primavera</b> em diante ele já perde {perda} de força e defesa por ano — é o preço de uma torcida que envelhece junto.',
           {saida:TO.membros.IDADE_SAIDA, declinio:TO.membros.IDADE_DECLINIO,
            perda:String(TO.membros.DESGASTE_ANO).replace('.', TO.i18n.idioma === 'en' ? '.' : ',')})}));
      return ct;
    }
    const tab = el('table',{class:'dados'});
    tab.innerHTML = `<thead><tr><th>${_t('Nome')}</th><th>${_t('Último cargo')}</th>
      <th class="num">${_t('Idade')}</th><th class="num">${_t('Força')}</th><th class="num">${_t('Defesa')}</th>
      <th class="num">XP</th><th class="num">${_t('Sequelas')}</th><th>${_t('Pendurou')}</th>
      </tr></thead>`;
    const tb = el('tbody');
    for(const v of lista){
      const linha = el('tr');
      linha.innerHTML =
        `<td>${v.cargo==='diretoria' ? `${v.apelido} ${v.sobrenome}` : v.apelido}
           ${v.veterano ? '<span class="ponto"></span>' : ''}</td>
         <td>${_t(TO.membros.CARGOS[v.cargo].nome)}</td>
         <td class="num">${v.idade}</td>
         <td class="num">${v.forca}</td>
         <td class="num">${v.defesa}</td>
         <td class="num">${v.xp}</td>
         <td class="num">${v.sequelas || 0}</td>
         <td class="fraco">${v.ano}</td>`;
      linha.style.cursor = 'pointer';
      linha.onclick = ()=>{
        const corpo = el('div');
        corpo.innerHTML =
          `<div class="linha-dado"><span>${_t('Pendurou a bandeira')}</span>`+
          `<b>${_t('{idade} anos, em {ano}', {idade:v.idade, ano:v.ano})}</b></div>`+
          `<div class="linha-dado"><span>${_t('Ficha do último dia')}</span>`+
          `<b>${v.forca}/${v.defesa} · ${v.xp} XP</b></div>`+
          (v.sequelas ? `<div class="linha-dado"><span>${_t('Sequelas de briga')}</span>`+
                        `<b>${v.sequelas}</b></div>` : '');
        for(const h of (v.historico||[]).slice(-14))
          corpo.appendChild(el('div',{class:'transacao',
            html:`<span class="desc">${textoDoEvento(h)}</span>`}));
        modal(v.apelido, _t('{cargo} · Velha Guarda', {cargo:_t(TO.membros.CARGOS[v.cargo].nome)}), corpo);
      };
      tb.appendChild(linha);
    }
    tab.appendChild(tb);
    const rolo = el('div',{class:'rolo', estilo:{maxHeight:'62vh'}});
    rolo.appendChild(tab);
    ct.corpo.appendChild(rolo);
    return ct;
  }

  function painelTreinos(){
    const e = E(), cap = TO.membros.capTreino(e);
    const fila = e.membros.filter(m=>m.naFila && TO.membros.disponivel(m));
    const grade = el('div',{class:'colunas'});

    /* o treino roda sozinho no virar do dia (decisão do dono): o
       painel só mostra quem a diretoria escalou hoje */
    const c1 = cartao(_t('Treino de hoje'),
      _t('{n} escalados · {cap} vagas · sorteado e treinado todo dia', {n:fila.length, cap}));
    if(!fila.length){
      c1.corpo.innerHTML = `<div class="em-construcao">${_t('Ninguém escalado hoje — todo mundo ferido, preso ou no teto. A diretoria sorteia de novo amanhã.')}</div>`;
    } else {
      fila.forEach((m,i)=>{
        const pl = TO.membros.planoDeTreino(m);
        const falta = pl.noTeto ? _t('no teto do cargo')
          : _tn(pl.sessoes, '{n} sessão até o teto {teto}', '{n} sessões até o teto {teto}', {teto:pl.teto});
        c1.corpo.appendChild(el('div',{class:'item'+(i<cap?' meu':''), html:
          `<div class="l1"><span class="nm">${TO.membros.nomeDe(m)}</span>
             <span class="qt">${m.forca}/${m.defesa}</span></div>
           <div class="l2">${_t('treinou hoje · {falta} · frações {f} / {d}', {falta,
             f:m.fracForca.toFixed(2), d:m.fracDefesa.toFixed(2)})}</div>`}));
      });
    }
    grade.appendChild(c1);

    /* GDD §5.4 — quem ainda tem o que ganhar, por cargo */
    const c2 = cartao(_t('Plano de treino'), 'GDD §5.4');
    const disp = e.membros.filter(m=>TO.membros.disponivel(m));
    const emTeto = disp.filter(m=>TO.membros.planoDeTreino(m).noTeto).length;
    c2.corpo.innerHTML =
      `<div class="linha-dado"><span>${_t('Ganho por sessão')}</span>
         <b>${(()=>{ const g = TO.financeiro.ganhoDoTreino(e),
                        n = TO.financeiro.professoresDe(e);
             return n ? _tn(n, '0.00 a {max} · professor de MMA (+{p}%)',
                               '0.00 a {max} · {n} professores de MMA (+{p}%)',
                            {max:(0.3*g).toFixed(2), p:Math.round((g-1)*100)})
                      : _t('0.00 a 0.30'); })()}</b></div>
       <div class="linha-dado"><span>${_t('Vagas por dia')}</span><b>${cap}</b></div>
       <div class="linha-dado"><span>${_t('Disponíveis pra treinar')}</span>
         <b>${disp.length - emTeto} <span class="fraco">${_t('de {n}', {n:disp.length})}</span></b></div>
       <div class="linha-dado"><span>${_t('Já no teto do cargo')}</span>
         <b class="fraco">${emTeto}</b></div>`;
    for(const cargo of ['novato','componente','frente','diretoria']){
      const C = TO.membros.CARGOS[cargo];
      const dele = disp.filter(m=>m.cargo===cargo);
      if(!dele.length) continue;
      const falt = dele.reduce((s,m)=>s+TO.membros.planoDeTreino(m).sessoes, 0);
      c2.corpo.appendChild(el('div',{class:'linha-dado', html:
        `<span>${_t(C.nome)} <span class="fraco">${_t('teto {n}', {n:C.teto})}</span></span>
         <b>${dele.length} <span class="fraco">${_tn(falt, '· {n} sessão pra encher', '· {n} sessões pra encher')}</span></b>`}));
    }
    c2.corpo.appendChild(el('div',{class:'linha-dado', html:
      `<span class="fraco">${_t('O atributo só sobe de inteiro quando a fração acumula, e veterano leva +2 acima do teto do cargo. A diretoria sorteia e treina a turma sozinha todo dia, priorizando quem ainda tem o que ganhar.')}</span>`}));
    grade.appendChild(c2);
    return grade;
  }

  /* GDD §6.2 — a praça é finita: o que dá pra recrutar é o torcedor do
     clube que mora aqui e ainda não é de organizada nenhuma. */
  function painelRecrutamento(){
    const e = E();
    const p = TO.acoes.previsaoRecrutamento(e);
    const cid = TO.mundo.cidade(e.torcida.mapa);
    const clube = TO.mundo.time(e.torcida.clubeId);
    const torcedores = cid
      ? TO.mundo.torcedoresDoClubeNa(cid.id, e.torcida.clubeId) : 0;
    const org = TO.acoes.organizadasDaPraca(e);
    const organizados = org.reduce((s,o)=>s+o.membros, 0);

    const grade = el('div',{class:'colunas'});

    /* SEM O "MIL" (correção do dono, 26/08/2026): o número da planilha
       é o número de verdade — 60 torcedores na praça são 60 */
    const c1 = cartao(clube ? _t('Torcedores do {clube} em {cidade}', {clube:clube.nome, cidade:cid?cid.nome:'—'})
                            : _t('Torcedores do clube em {cidade}', {cidade:cid?cid.nome:'—'}),
                      _t('{n} na praça', {n:U.numero(torcedores)}));
    /* PESSOAS, NÃO MILHARES (correção do dono, 24/08/2026): "695 mil
       fora de organizada" era fantasia — o que existe é o punhado que
       dá pra recrutar de verdade. */
    c1.corpo.innerHTML =
      `<div class="valorao"><span>${_t('Possíveis de recrutar')}</span>
         <b class="${p.base>0?'positivo':'negativo'}">${U.numero(Math.round(p.base))}`+
      `<span class="fraco"> ${_t('pessoas')}</span></b></div>
       <div class="linha-dado"><span>${_t('Já organizados')}</span>
         <b>${organizados} <span class="fraco">${_t('pessoas')}</span></b></div>`;
    for(const o of org)
      c1.corpo.appendChild(el('div',{class:'linha-dado', html:
        `<span class="${o.nossa?'':'fraco'}">${o.torcida.nome}`+
        `${o.nossa?` <span class="tag">${_t('nós')}</span>`:''}</span>
         <b class="${o.nossa?'':'fraco'}">${o.membros}</b>`}));
    c1.corpo.appendChild(el('div',{class:'linha-dado', html:
      `<span class="fraco">${_t('Recrutar tira gente desse bolo. Ele só cresce quando o clube sobe de divisão e ganha torcedor na praça.')}</span>`}));
    grade.appendChild(c1);

    const c2 = cartao(_t('Previsão da próxima campanha'),
                      _t('regime: {r}', {r:_t(p.rotRegime)}));

    const pc = v => `${Math.round(v*100)}%`;
    c2.corpo.innerHTML =
      `<div class="linha-dado"><span>${_t('Recruta 1')}</span><b>${pc(p.um)}</b></div>
       <div class="linha-dado"><span>${_t('Recruta 2')}</span><b>${pc(p.dois)}</b></div>
       <div class="linha-dado"><span>${_t('Ninguém entra')}</span><b>${pc(p.zero)}</b></div>
       <div class="linha-dado"><span>${_t('Vagas na sede')}</span>
         <b class="${p.vaga>0?'':'negativo'}">${p.vaga}</b></div>
       <div class="valorao"><span>${_t('Devem entrar por semana')}</span>
         <b class="${p.porSemana>0?'positivo':'negativo'}">~${p.porSemana}</b></div>
       <div class="linha-dado"><span class="fraco">${_t('O dado muda com a fase do clube: vitória esquenta a praça, derrota esfria; título e acesso abrem 2 semanas quentes, rebaixamento seca 2. Sai R$ 5 por novato.')}</span></div>`;
    for(const id of ['recrutar']){
      const a = TO.acoes.porId(id);
      if(a) c2.corpo.appendChild(linhaAcao(a));
    }
    grade.appendChild(c2);

    const h = e.historicoRecrutamento || [];
    const c3 = cartao(_t('Campanhas anteriores'), _tn(h.length, '{n} registrada', '{n} registradas'));
    if(!h.length) c3.corpo.innerHTML =
      `<div class="em-construcao">${_t('Nenhuma campanha ainda.')}</div>`;
    for(const r of h.slice(0,14))
      c3.corpo.appendChild(el('div',{class:'transacao', html:
        `<span class="dia">${_t('S{n}', {n:r.semana})}</span>
         <span class="desc">${_t('base de {n} mil', {n:r.base})}`+
        `${r.querem?_t(' · {n} topariam', {n:U.numero(r.querem)}):''}</span>
         <span class="val ${r.n?'positivo':''}">${r.n?'+'+r.n:'0'}</span>`}));
    grade.appendChild(c3);
    return grade;
  }

  function painelHierarquia(){
    const e = E();
    const grade = el('div',{class:'colunas'});
    for(const cargo of ['diretoria','frente','componente','novato']){
      const dele = e.membros.filter(m=>m.cargo===cargo)
                    .sort((a,b)=>b.xp-a.xp);
      const C = TO.membros.CARGOS[cargo];
      const limite = cargo==='diretoria' ? ` / ${TO.membros.capDiretoria(e)}` : '';
      const c = cartao(_t(C.nome), `${dele.length}${limite}`);
      if(!dele.length) c.corpo.innerHTML=`<div class="em-construcao">${_t('Ninguém.')}</div>`;
      for(const m of dele.slice(0,12)){
        c.corpo.appendChild(el('div',{class:'linha-dado', html:
          `<span>${TO.membros.nomeDe(m)}${m.veterano?` <span class="tag">${_t('vet')}</span>`:''}</span>
           <b>${m.forca}/${m.defesa} · ${m.xp} XP</b>`}));
      }
      grade.appendChild(c);
    }
    return grade;
  }

  /* ---------- ficha e ações do membro ---------- */
  /* MODAL ABERTO PARA O TEMPO. Ele cobre a tela inteira: deixar os dias
     correndo atrás dele é o jogo andando escondido, que é o mesmo
     motivo pelo qual painel aberto pausa. O contador existe porque um
     modal pode abrir por cima de outro. */
  let modaisAbertos = 0;
  /* `semFechar`: o botão Fechar automático some. Serve pra tela que se
     resolve num botão só — na Ideologia, salvar já é fechar (régua do
     dono, 22/08/2026), e dois botões no rodapé viravam a dúvida de
     sempre: "salvei ou só fechei?" */
  function modal(titulo, sub, corpo, acoes, largura, semFechar){
    const fundo = el('div',{class:'tela-cheia'});
    modaisAbertos++; pausarTempo('modal');
    const sair = ()=>{ if(--modaisAbertos <= 0){ modaisAbertos = 0;
                                                 retomarTempo('modal'); } };
    const orig = fundo.remove.bind(fundo);
    fundo.remove = ()=>{ if(fundo.isConnected) sair(); orig(); };
    const m = el('div',{class:'moldura '+(largura||'estreita')});
    m.appendChild(el('header',{html:`<h2>${titulo}</h2><span>${sub||''}</span>`}));
    const d = el('div'); d.appendChild(corpo); m.appendChild(d);
    const f = el('footer');
    for(const [rot, fn, desab] of (acoes||[])){
      const b = el('button',{class:'bt', texto:rot});
      b.disabled = !!desab;
      b.onclick = ()=>{ fn(); fundo.remove(); };
      f.appendChild(b);
    }
    if(!semFechar){
      const fechar = el('button',{class:'bt destaque', texto:_t('Fechar')});
      fechar.onclick = ()=>fundo.remove();
      f.appendChild(fechar);
    }
    /* sem o Fechar, quem herda o destaque é a última ação: o rodapé não
       pode ficar sem um botão de peso */
    else if(f.lastChild) f.lastChild.classList.add('destaque');
    if(f.children.length) m.appendChild(f);
    fundo.appendChild(m); document.body.appendChild(fundo);
    return ()=>fundo.remove();
  }

  /* =======================================================
     O ASSALTO VOLTA A SER SORTEADO (dono, 23/11/2026: "Volte no jogo a
     permitir planejar assaltos, mas não iremos executar, quem executa é
     o sorteio, igual era antigamente definindo somente os alvos e a
     quantidade de pessoas, com cada uma tendo um potencial de dinheiro
     e risco de cadeia [...] os assaltos ocorrem 3x no ano somente,
     aparecendo mensagem no feed e pop-up de escolhas, igual como era
     antigamente"). É a tela de 17/08/2026: qual o alvo (o ganho, a
     chance de cadeia e a pena de cada um), quantos vão (os dois
     tamanhos da tabela do dono, com o ganho de cada um) e um dado só
     pro bonde inteiro — partilha pra todos ou cadeia pra todos
     (`TO.acoes.executarAssalto`). `aoFim(r)`: o resultado (ou null,
     se deixou quieto) fecha a pauta e a mensagem que abriram a tela.
     ======================================================= */
  /* =======================================================
     A JANELA DA REUNIÃO COM O CLUBE (dono, 23/11/2026: "popup que vai
     passando as pautas uma por uma até finalizar. no fim da reunião,
     mostra o resumo do que mudou nas relações e nos demais índices").
     Uma pauta por vez: o texto, as escolhas com o efeito no botão e,
     escolhida, o que aconteceu e "Próxima pauta". No fim, o resumo: a
     relação com cada torcida, a moral e os acordos. Fechar o resumo
     responde a mensagem que chamou a reunião.
     ======================================================= */
  function abrirReuniaoClube(m){
    const e = E(), F = TO.feed, pautas = ((m && m.dados) || {}).pautas || [];
    const clube = (TO.mundo.time(e.torcida.clubeId) || {}).nome || '';
    const soma = {moral:0, rel:{}, outros:[]};
    let i = 0, decidida = null, fechar = null;
    const corpo = el('div',{class:'reuniao-clube'});
    const juntar = ef => { soma.moral += ef.moral || 0;
      for(const [id, r] of Object.entries(ef.rel || {})){ const x = soma.rel[id] || (soma.rel[id] = {nome:r.nome, d:0}); x.d += r.d; }
      soma.outros.push(...(ef.outros || [])); };
    const sinal = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(Math.round(n));
    const resumo = ()=>{
      const linhas = [];
      for(const r of Object.values(soma.rel)) if(r.d) linhas.push(_t('Relação com a {nome}: {d}', {nome:r.nome, d:sinal(r.d)}));
      if(soma.moral) linhas.push(_t('Moral da torcida: {d}', {d:sinal(soma.moral)}));
      linhas.push(...soma.outros);
      return linhas.length ? linhas.map(l => l.charAt(0).toUpperCase() + l.slice(1)) : [_t('Nada mudou.')];
    };
    const pintar = ()=>{
      corpo.innerHTML = '';
      if(i >= pautas.length){
        corpo.appendChild(el('div',{class:'tut-passo', texto:_t('Fim da reunião')}));
        corpo.appendChild(el('h3',{texto:_t('O que mudou')}));
        const ul = el('ul',{class:'rc-resumo'});
        for(const l of resumo()) ul.appendChild(el('li',{texto:l}));
        corpo.appendChild(ul);
        const bt = el('button',{class:'bt destaque', texto:_t('Encerrar')});
        bt.onclick = ()=>{ if(m) m.consequencia = resumo().join(' · '); if(fechar) fechar(); confirmarDecisao(_t('Reunião feita')); TO.estado.salvar(); pintarTopo(); atualizarFeed(); };
        const nav = el('div',{class:'tut-nav'}); nav.appendChild(bt); corpo.appendChild(nav);
        return;
      }
      const pt = pautas[i], tela = F.pautaClubeParaTela(e, pt);
      corpo.appendChild(el('div',{class:'tut-passo', texto:_t('Pauta {n} de {t}', {n:i + 1, t:pautas.length})}));
      corpo.appendChild(el('h3',{texto:tela.titulo}));
      corpo.appendChild(el('p',{class:'tut-texto', texto:tela.texto}));
      if(!decidida){
        const bts = el('div',{class:'msg-bts'});
        for(const o of tela.opcoes){
          const b = el('button',{class:'bt'}); b.innerHTML = `<span>${o.rot}</span>` + (o.nota ? `<small>${o.nota}</small>` : '');
          b.onclick = ()=>{ const r = F.decidirPautaClube(e, pt, o.id); juntar(r.ef); decidida = r.texto; pintar(); };
          bts.appendChild(b);
        }
        corpo.appendChild(bts);
      } else {
        corpo.appendChild(el('p',{class:'rc-feito', texto:decidida}));
        const nav = el('div',{class:'tut-nav'});
        const bt = el('button',{class:'bt destaque', texto: i + 1 < pautas.length ? _t('Próxima pauta →') : _t('Ver o resumo')});
        bt.onclick = ()=>{ i++; decidida = null; pintar(); };
        nav.appendChild(bt); corpo.appendChild(nav);
      }
    };
    pintar();
    fechar = modal(_t('Reunião com o clube'), clube, corpo, [], 'estreita', true);
  }

  /* =======================================================
     A FESTA DE ANIVERSÁRIO (pedido do dono, 23/11/2026)
     O planejamento (a atração, o ingresso e a previsão), a festa no
     dia — a cena na casa de festas, com o discurso no palco e a briga
     entre aliadas, ou só o resultado — e o resumo no fim.
     ======================================================= */
  const estrelas = n => '★'.repeat(n) + '☆'.repeat(5 - n);
  function abrirPlanoDaFesta(it, aoFim){
    const e = E(), FA = TO.festaAniv, d = (it && it.dados) || {};
    const pl = {genero:'funk', artista:null, preco:FA.PRECO_PADRAO};
    /* abre na atração mais cara que o caixa paga, do funk */
    const cabe = a => e.dinheiro >= FA.ALUGUEL + a.cache;
    { const op = FA.ARTISTAS.filter(a=>a.genero === pl.genero && cabe(a)); pl.artista = (op[0] || FA.ARTISTAS.filter(a=>a.genero === pl.genero).slice(-1)[0]).id; }
    const aliadas = FA.lugaresDasAliadas(e, FA.aliadasConvidadas(e));
    let fechar = null, feito = false;
    const corpo = el('div',{class:'festa-plano'});
    const prev = el('div',{class:'fp-prev'});
    const pintarPrevisao = ()=>{
      const pv = FA.previsao(e, pl.artista, pl.preco);
      const saldo = pv.lucro;
      prev.innerHTML =
        `<div class="fp-linha"><span>${_t('Público previsto')}</span><b>${_t('{n} de {max} possíveis', {n:U.numero(pv.publico), max:U.numero(pv.potencial)})}</b></div>`+
        `<div class="fp-linha"><span>${_t('Ingressos')}</span><b>${U.dinheiro(pv.ingressos)}</b></div>`+
        `<div class="fp-linha"><span>${_t('Bar')}</span><b>${U.dinheiro(pv.bar)}</b></div>`+
        `<div class="fp-linha"><span>${_t('Aluguel + cachê (pago agora)')}</span><b>${U.dinheiro(-pv.custo)}</b></div>`+
        `<div class="fp-linha fp-saldo ${saldo >= 0 ? 'bom' : 'ruim'}"><span>${_t('Saldo previsto')}</span><b>${U.dinheiro(saldo)}</b></div>`+
        `<div class="fp-linha"><span>${_t('Moral do show')}</span><b>+${pv.moral}</b></div>`+
        (e.dinheiro < pv.custo ? `<p class="fp-aviso">${_t('Falta caixa: o aluguel e o cachê saem {valor}, e a gente tem {caixa}.', {valor:U.dinheiro(pv.custo), caixa:U.dinheiro(e.dinheiro)})}</p>` : '');
    };
    const pintar = ()=>{
      corpo.innerHTML = '';
      corpo.appendChild(el('p',{class:'tut-texto', texto:_t('A torcida completa {n} anos no dia {d}. A casa de festas sai {aluguel}; a atração é o que puxa o público e a moral.', {n:d.idade || '', d:d.dia || '', aluguel:U.dinheiro(FA.ALUGUEL)})}));
      corpo.appendChild(el('div',{class:'fase-rot', texto:_t('O ritmo')}));
      corpo.appendChild(opcoes(FA.GENEROS.map(g=>({id:g.id, rot:_t(g.nome)})), pl.genero, id=>{
        pl.genero = id; const op = FA.ARTISTAS.filter(a=>a.genero === id && cabe(a));
        pl.artista = (op[0] || FA.ARTISTAS.filter(a=>a.genero === id).slice(-1)[0]).id; pintar(); }));
      corpo.appendChild(el('div',{class:'fase-rot', texto:_t('A atração')}));
      corpo.appendChild(opcoes(FA.ARTISTAS.filter(a=>a.genero === pl.genero).map(a=>({
        id:a.id, rot:`${a.nome} <span class="fp-fama">${estrelas(a.fama)}</span>`,
        nota:_t('cachê de {valor}', {valor:U.dinheiro(a.cache)}) + (cabe(a) ? '' : ' · ' + _t('falta caixa'))
      })), pl.artista, id=>{ pl.artista = id; pintar(); }));
      corpo.appendChild(el('div',{class:'fase-rot', texto:_t('O ingresso')}));
      const linha = el('div',{class:'fp-preco'});
      const rot = el('b',{texto:U.dinheiro(pl.preco)});
      const r = el('input',{type:'range', min:String(FA.PRECO_MIN), max:String(FA.PRECO_MAX), step:'5', value:String(pl.preco)});
      r.oninput = ()=>{ pl.preco = +r.value; rot.textContent = U.dinheiro(pl.preco); pintarPrevisao(); };
      linha.append(r, rot);
      corpo.appendChild(linha);
      corpo.appendChild(el('div',{class:'linha-dado', html:`<span class="fraco">${_t('Caro afasta o público; barato enche a casa, mas cada um paga menos. Atração famosa segura melhor o ingresso caro.')}</span>`}));
      corpo.appendChild(el('div',{class:'fase-rot', texto:_t('A previsão')}));
      corpo.appendChild(prev);
      pintarPrevisao();
      corpo.appendChild(el('div',{class:'fase-rot', texto:_t('Os camarotes')}));
      const rivais = [];
      for(let i = 0; i < aliadas.length; i++) for(let j = i + 1; j < aliadas.length; j++)
        if(FA.rivaisEntreSi(e, aliadas[i].id, aliadas[j].id)) rivais.push([aliadas[i].nome, aliadas[j].nome]);
      corpo.appendChild(el('p',{class:'tut-texto', texto: aliadas.length
        ? _t('Aliadas convidadas: {lista}.', {lista:aliadas.map(a=>a.nome).join(', ')})
          + (rivais.length ? ' ' + rivais.map(([a, b])=>_t('A {a} e a {b} são rivais entre si: ficam em lados opostos da casa, mas pode sair briga.', {a, b})).join(' ') : '')
        : _t('Nenhuma aliada pra convidar: os camarotes ficam com a nossa diretoria.')}));
    };
    pintar();
    const fim = r => { if(feito) return; feito = true; if(fechar) fechar(); if(aoFim) aoFim(r); };
    fechar = modal(_t('A festa de aniversário'), _t('{n} anos da torcida', {n:d.idade || ''}), corpo, [
      [_t('Voltar'), ()=>fim(null)],
      [_t('Marcar a festa'), ()=>{
        const r = FA.marcar(e, {artista:pl.artista, preco:pl.preco, anoCivil:d.anoCivil, idade:d.idade, data:d.data});
        if(!r.ok){ aviso(r.msg, 'ruim'); return; }
        aviso(_t('Festa marcada: {artista} no dia {d}.', {artista:r.pv.artista.nome, d:d.dia || ''}), 'boa');
        TO.estado.salvar(); pintarTopo();
        fim(r.pv);
      }]
    ], null, true);
  }
  /* a pauta solta do modo rápido: a mensagem abre o planejamento */
  function planejarFestaDaMensagem(m){
    const e = E(), F = TO.feed;
    const it = F.caixaReuniao(e).pauta.find(x=>x.id === ((m && m.dados) || {}).item);
    if(!it || it.decidido){ if(m) m.consequencia = _t('Esse assunto já passou.'); confirmarDecisao(_t('Passou')); atualizarFeed(); return; }
    abrirPlanoDaFesta(it, pv=>{
      if(!pv) return;
      F.fecharPautaFesta(e, it.id, pv);
      if(m) m.consequencia = it.consequencia;
      confirmarDecisao(_t('Festa marcada'));
      TO.estado.salvar(); pintarTopo(); atualizarFeed();
    });
  }

  /* o discurso: quatro botões, cada um com o que mexe */
  function escolherDiscurso(aoEscolher){
    const FA = TO.festaAniv;
    let fechar = null;
    const corpo = el('div',{class:'festa-discurso'});
    corpo.appendChild(el('p',{class:'tut-texto', texto:_t('O presidente sobe no palco, a música baixa e a casa inteira olha. O que ele fala?')}));
    const bts = el('div',{class:'msg-bts'});
    for(const d of FA.DISCURSOS){
      const b = el('button',{class:'bt'}); b.innerHTML = `<span>${_t(d.rot)}</span><small>${_t(d.nota)}</small>`;
      b.onclick = ()=>{ if(fechar) fechar(); aoEscolher(d.id); };
      bts.appendChild(b);
    }
    corpo.appendChild(bts);
    fechar = modal(_t('O discurso'), _t('no palco da festa'), corpo, [], 'estreita', true);
  }
  /* a briga entre aliadas: entrar pra separar ou ficar de fora */
  function perguntarBriga(b, aoEscolher){
    let fechar = null;
    const corpo = el('div',{class:'festa-discurso'});
    corpo.appendChild(el('p',{class:'tut-texto', texto:_t('A {a} partiu pra cima da {v} no camarote! A casa parou. O nosso bonde entra pra separar ou fica de fora?', {a:b.agressora.nome, v:b.vitima.nome})}));
    const bts = el('div',{class:'msg-bts'});
    for(const [id, rot, nota] of [
      ['entrar', _t('Entrar pra separar'), _t('o bonde vai pra cima da {a} — ganhar põe ela pra fora; perder custa caro', {a:b.agressora.nome})],
      ['fora', _t('Ficar de fora'), _t('as duas se resolvem, a casa quebra e a festa acaba mais cedo')]]){
      const x = el('button',{class:'bt'}); x.innerHTML = `<span>${rot}</span><small>${nota}</small>`;
      x.onclick = ()=>{ if(fechar) fechar(); aoEscolher(id); };
      bts.appendChild(x);
    }
    corpo.appendChild(bts);
    fechar = modal(_t('Briga na festa'), _t('{a} × {v}', {a:b.agressora.nome, v:b.vitima.nome}), corpo, [], 'estreita', true);
  }
  /* o fim: o saldo, a moral, as aliadas e a briga, num resumo; a
     mensagem do "e agora?" da briga sai no feed */
  function concluirFesta(m, R){
    const e = E(), FA = TO.festaAniv;
    const r = FA.fechar(e, {aliadas:R.aliadas, briga:R.briga, cedo:R.cedo});
    const linhas = [].concat(R.discurso ? R.linhas : [_t('Sem discurso no palco.')], r.linhas);
    if(R.briga) TO.feed.mensagemBrigaNaFesta(e, R.briga);
    const corpo = el('div',{class:'reuniao-clube'});
    corpo.appendChild(el('h3',{texto:_t('O que a festa deixou')}));
    const ul = el('ul',{class:'rc-resumo'});
    for(const l of linhas) ul.appendChild(el('li',{texto:l}));
    corpo.appendChild(ul);
    if(R.briga) corpo.appendChild(el('p',{class:'rc-feito', texto:_t('A {a} e a {v} vão cobrar uma posição: a mensagem chega no feed.', {a:R.briga.agressora.nome, v:R.briga.vitima.nome})}));
    let fechar = null;
    const bt = el('button',{class:'bt destaque', texto:_t('Encerrar')});
    bt.onclick = ()=>{ if(m) m.consequencia = linhas.join(' · '); if(fechar) fechar(); confirmarDecisao(_t('Festa feita')); TO.estado.salvar(); pintarTopo(); atualizarFeed(); };
    const nav = el('div',{class:'tut-nav'}); nav.appendChild(bt); corpo.appendChild(nav);
    fechar = modal(_t('A festa dos {n} anos', {n:(FA.plano(e) || {}).idade || ''}), (FA.artista((FA.plano(e) || {}).artista) || {}).nome || '', corpo, [], 'estreita', true);
  }
  /* só o resultado: o discurso, o dado da briga e o resumo */
  function festaSemCena(m, aliadas){
    const e = E(), FA = TO.festaAniv;
    escolherDiscurso(id=>{
      const R = {aliadas, discurso:id, linhas:FA.discursar(e, id, aliadas), briga:FA.sortearBriga(e, aliadas, id), cedo:false};
      if(!R.briga) return concluirFesta(m, R);
      perguntarBriga(R.briga, op=>{
        if(op === 'fora'){ R.briga.desfecho = 'fora'; R.cedo = true; }
        else R.briga.desfecho = U.rng() < 0.6 ? 'ganhou' : 'perdeu';
        concluirFesta(m, R);
      });
    });
  }

  /* =======================================================
     A FESTA COM VIDA (dono, 23/11/2026: "coloque banda no palco e traga
     os movimentos de bonecos pulando igual na arquibancada [...] os
     bonecos andam ao longo do espaço e ficam conversando, vão no bar,
     etc. dê mais vida ao ambiente")
     - A BANDA no palco, pelo ritmo da atração: o cantor na frente, e
       atrás dele cavaquinho, pandeiro, tantã, surdo, o DJ — os gestos de
       tocar que a bateria da arquibancada já tinha.
     - A PISTA pula no tempo da música, todo mundo junto (o jeito da
       arquibancada, com o mesmo ritmo pra todos).
     - O COTIDIANO de cada convidado: dança um tempo, vai pro bar, pára
       numa rodinha de conversa, compra espetinho, vai ao banheiro, e
       volta. Quem anda vai pelo corredor entre as áreas VIP; quem chega
       vira pro que veio ver (o palco, o balcão, a roda).
     - Quem trabalha: o do espetinho virando a carne e os seguranças na
       portaria.
     O convidado é guarda (fica onde é posto) e anda pela velocidade que
     a vida dá: o combate move e esbarra (`A.mover`). A briga desliga tudo.
     ======================================================= */
  const BANDAS = {
    /* [gesto, x, y] — o palco vai de x 384 a 768 e de y 70 a 262; os
       microfones ficam em y 243 e o tablado da bateria em x 528–624, y 101–173 */
    pagode:    [['canta', 576, 236], ['cavaco', 516, 222], ['pandeiro', 636, 222], ['tanta', 470, 196], ['surdo', 576, 118], ['repique', 682, 196]],
    funk:      [['canta', 556, 236], ['braco', 600, 236], ['reger', 576, 184], ['festa', 466, 226], ['pula', 686, 226]],
    sertanejo: [['canta', 548, 236], ['canta', 604, 236], ['cavaco', 476, 214], ['cavaco', 676, 214], ['caixa', 576, 118]],
    forro:     [['canta', 576, 236], ['cavaco', 506, 216], ['surdo', 646, 216], ['pandeiro', 690, 236], ['caixa', 576, 118]],
    rap:       [['canta', 556, 238], ['aponta', 600, 238], ['reger', 576, 184], ['braco', 660, 228]]
  };
  /* (as coordenadas da vida são as da planta de 1152 × 768: saem
     multiplicadas pela escala da cena, a mesma das peças) */
  const KF = () => (TO.dados.cenas.festa && TO.dados.cenas.festa.escala) || 1;
  const ek = ([x, y]) => [x * KF(), y * KF()];
  const PALCO = {get x(){ return 576 * KF(); }, get y(){ return 166 * KF(); }};
  /* as rodinhas das aliadas: as do lado esquerdo em pé na frente dos
     bares, as do direito no deque do camarote */
  const AREAS_VIP = {
    'cam-no': {rodas:[[240, 330], [300, 380], [250, 430]]},
    'cam-so': {rodas:[[240, 540], [300, 590], [250, 640]]},
    'cam-ne': {rodas:[[950, 340], [1050, 370], [985, 440]]},
    'cam-se': {rodas:[[950, 540], [1050, 580], [985, 640]]}
  };
  const rumoPara = (d, x, y) => Math.atan2(x - d.x, y - d.y);
  /* os lugares da arena */
  const LUGARES = {
    bar: [[172, 325], [172, 380], [172, 455], [172, 510], [172, 585], [172, 640]],
    espetinho: [[248, 648], [748, 648]],
    banheiro: [[950, 694], [990, 694], [1030, 694], [1070, 694], [1110, 694]],
    roda: [[420, 640], [740, 600], [810, 520], [380, 560], [800, 400], [360, 420], [470, 700], [690, 700]]
  };
  /* o lugar na pista: a maioria aperta na frente do palco, o resto espalha */
  const sorteiaPista = () => {
    for(let k = 0; k < 20; k++){
      const perto = Math.random() < 0.75;
      const x = perto ? 576 + (Math.random() + Math.random() - 1) * 190 : 380 + Math.random() * 400;
      const y = perto ? 305 + Math.random() * Math.random() * 170 : 305 + Math.random() * 330;
      if(Math.abs(x - 576) < 45 && Math.abs(y - 520) < 45) continue;      // a torre de som
      return ek([x, y]);
    }
    return ek([576, 330]);
  };
  /* o caminho: reto (a arena não tem cercado no meio; o que esbarra, desliza) */
  const rotaAte = (d, x, y) => [[x, y]];
  /* o que fazer agora: dança, bar, roda, espetinho ou banheiro */
  function proximoDestino(v){
    const r = Math.random();
    if(r < 0.55){ const [x, y] = sorteiaPista(); return {tipo:'danca', x, y, dur:[35, 90]}; }
    if(r < 0.72){ const [x, y] = ek(U.escolher(LUGARES.bar)); return {tipo:'bar', x:x + (Math.random() - 0.5) * 10, y:y + (Math.random() - 0.5) * 30, dur:[10, 22]}; }
    if(r < 0.88){ const [x, y] = ek(U.escolher(LUGARES.roda)), a = Math.random() * 6.28;
      return {tipo:'roda', cx:x, cy:y, x:x + Math.cos(a) * 24, y:y + Math.sin(a) * 18, dur:[20, 45]}; }
    if(r < 0.95){ const [x, y] = ek(U.escolher(LUGARES.espetinho)); return {tipo:'espetinho', x:x + (Math.random() - 0.5) * 40, y, dur:[8, 16]}; }
    const [x, y] = ek(U.escolher(LUGARES.banheiro)); return {tipo:'banheiro', x, y, dur:[6, 12]};
  }
  function chegar(R, d, v, J){
    const t = v.destino;
    v.estado = 'la'; v.ate = J.t + U.entre(t.dur[0], t.dur[1]);
    d.vx = d.vy = 0; d.gestoForcado = null; d.gestoParam = null;
    if(t.tipo === 'danca'){ d.jeito = 'arquibancada'; d.gestoParam = R.ritmo; d.rumo = rumoPara(d, PALCO.x, PALCO.y) + (Math.random() - 0.5) * 0.4; }
    else if(t.tipo === 'bar'){ d.jeito = 'bar'; d.rumo = -Math.PI / 2; }
    else if(t.tipo === 'roda'){ d.jeito = 'festa'; d.rumo = rumoPara(d, t.cx, t.cy); }
    else if(t.tipo === 'espetinho' || t.tipo === 'banheiro'){ d.jeito = 'fila'; d.rumo = 0; }
  }
  function partir(d, v, J){
    v.destino = proximoDestino(v);
    v.rota = rotaAte(d, v.destino.x, v.destino.y);
    v.estado = 'indo'; v.velo = 34 + Math.random() * 14;
    v.melhor = Infinity; v.semGanho = 0;
    d.jeito = 'rua'; d.rumo = undefined; d.gestoForcado = null; d.gestoParam = null;
  }
  function vidaDaFesta(R, dt, J){
    if(!J || festaCena !== R) return;
    if(J.brigaFesta){
      if(!R.vidaParada){ R.vidaParada = true; for(const d of J.discos) if(d._vida){ d.vx = d.vy = 0; d.gestoForcado = null; } }
      return;
    }
    for(const d of J.discos){
      const v = d._vida;
      if(!v || !d.vivo) continue;
      if(v.fixo){
        /* quem fica no lugar (as aliadas no camarote, a banda, o staff) só troca de jeito */
        if(v.alterna && J.t > v.ate){ v.ate = J.t + U.entre(15, 35);
          d.jeito = d.jeito === 'arquibancada' ? 'festa' : 'arquibancada';
          d.gestoParam = d.jeito === 'arquibancada' ? R.ritmo : null;
          d.rumo = d.jeito === 'arquibancada' ? rumoPara(d, PALCO.x, PALCO.y) : v.rumoRoda; }
        continue;
      }
      if(v.estado === 'la'){ d.vx *= 0.5; d.vy *= 0.5; if(J.t > v.ate) partir(d, v, J); continue; }
      if(v.estado === 'espera'){ if(J.t > v.ate) partir(d, v, J); continue; }
      /* andando: vai pro próximo ponto da rota */
      const [tx, ty] = v.rota[0], dx = tx - d.x, dy = ty - d.y, dist = Math.hypot(dx, dy);
      if(dist < 12){ v.rota.shift(); v.melhor = Infinity; v.semGanho = 0; if(!v.rota.length) chegar(R, d, v, J); continue; }
      /* travou (alguém na frente, uma quina): depois de 3 s fica por ali mesmo */
      if(dist < v.melhor - 2){ v.melhor = dist; v.semGanho = 0; } else if((v.semGanho += dt) > 3){ v.rota = [[d.x, d.y]]; continue; }
      d.vx = dx / dist * v.velo; d.vy = dy / dist * v.velo;
    }
  }
  /* quem é quem na festa: a banda no lugar dela, o staff no posto, as
     aliadas no camarote, e o convidado com o cotidiano dele */
  function darVidaAFesta(R, J, genero){
    R.ritmo = {ritmo:5.4, fase:0};
    /* (o anel no chão vale na festa também, uma cor por torcida — dono, 28/12/2026; a banda e o staff não são de torcida) */
    for(const d of J.discos){ if(d.spawn === 'palco' || d.spawn === 'staff') d.semAnel = true; else if(d.torcida === _t('Convidados')) d.anelDe = E().torcida.nome; }      // (o convidado é da nossa: o anel é o do bonde)
    const banda = (BANDAS[genero] || BANDAS.pagode).slice();
    const STAFF = [['churrasco', 248, 716, Math.PI], ['churrasco', 748, 716, Math.PI], ['escuta', 510, 724, Math.PI], ['escuta', 642, 724, Math.PI]];
    const grupos = {};
    for(const d of J.discos) (grupos[d.spawn] = grupos[d.spawn] || []).push(d);
    for(const d of J.discos){
      if(d.doJogador) continue;
      if(d.spawn === 'palco'){
        const b = banda.shift();
        if(!b){ d.vivo = false; d.sumiu = true; continue; }
        [d.x, d.y] = ek([b[1], b[2]]); d.rumo = 0; d.jeito = 'festa'; d.gestoForcado = b[0]; d.gestoParam = R.ritmo;
        d._vida = {fixo:true};
      } else if(d.spawn === 'staff'){
        const s = STAFF.shift();
        if(!s){ d.vivo = false; d.sumiu = true; continue; }
        [d.x, d.y] = ek([s[1], s[2]]); d.rumo = s[3]; d.jeito = 'festa'; d.gestoForcado = s[0];
        d._vida = {fixo:true};
      } else if(/^cam-/.test(d.spawn)){
        /* a aliada se espalha na área dela em duas ou três rodinhas (nasceu em coluna, como bonde) */
        const g = grupos[d.spawn], A = AREAS_VIP[d.spawn], i = g.indexOf(d);
        let rumoRoda = 0;
        if(A){
          const rodas = A.rodas, [cx, cy] = ek(rodas[i % rodas.length]), k = Math.floor(i / rodas.length), n = Math.ceil(g.length / rodas.length);
          const a = k / n * 6.28 + (i % rodas.length);
          d.x = cx + Math.cos(a) * 22; d.y = cy + Math.sin(a) * 18;
          rumoRoda = rumoPara(d, cx, cy);
        }
        const v = d._vida = {fixo:true, alterna:true, ate:J.t + U.entre(3, 25), rumoRoda};
        d.jeito = Math.random() < 0.5 ? 'arquibancada' : 'festa';
        d.gestoParam = d.jeito === 'arquibancada' ? R.ritmo : null;
        d.rumo = d.jeito === 'arquibancada' ? rumoPara(d, PALCO.x, PALCO.y) : v.rumoRoda;
      } else {
        /* o convidado: começa onde nasceu (dançando na pista, bebendo no
           bar) e sai pro cotidiano numa hora sorteada */
        const v = d._vida = {estado:'la', destino:{tipo:/^bar/.test(d.spawn) ? 'bar' : 'danca', x:d.x, y:d.y, dur:[6, 80]}};
        chegar(R, d, v, J);
      }
    }
    J.discos = J.discos.filter(d=>!d.sumiu);
  }

  /* =======================================================
     A CENA NA SEDE (a invasão de sede, 23/11/2026): a sede de verdade em
     3D (TO.dados.cenaDaSede + js/sede3d_cena.js), quem é dono dela
     dentro (o lado mandante, parado até alguém passar pelo portão) e
     quem invade na rua (o visitante), com a peça do armário das tomadas
     de alvo. `o`: {dono (a torcida da sede), nossaSede, nivel, defesa
     (bonde de quem está dentro), ataque (bonde de quem invade),
     escalacao (os nossos), material, guardados, noite, aoFim(r)}.
     ======================================================= */
  function sedeDaTorcida(t){
    const c = TO.mundo.coresDaTorcida(t);
    return {id:t.id, cor:c.cor, cor2:c.cor2, cor3:c.cor3, sigla:TO.mundo.siglaTorcida(t), nome:t.nome};
  }
  /* o que a torcida guarda nos armários (pro modelo da sede desenhar): as
     dela e as tomadas, na cor de quem era dona */
  function guardadosDaTorcida(e, id){
    const PAT = TO.patrimonio, cor = de => { const t = TO.mundo.torcida(de); const c = t ? TO.mundo.coresDaTorcida(t) : {}; return {cor:c.cor, cor2:c.cor2}; };
    if(id === e.torcida.id){
      const f = PAT.faixasDe(e), b = PAT.bandeirasDe(e);
      return {proprias:{faixas:f.nossas.length, bandeiras:b.nossas.length},
              tomadas:[].concat(f.tomadas.map(x=>Object.assign({tipo:'faixa', de:x.de}, cor(x.de))), b.tomadas.map(x=>Object.assign({tipo:'bandeira', de:x.de}, cor(x.de))))};
    }
    const t = PAT.faixasIA(e, id) || {};
    return {proprias:{faixas:t.faixas || 0, bandeiras:t.bandeiras || 0},
            tomadas:[].concat((t.faixasTomadas || []).map(x=>Object.assign({tipo:'faixa', de:x.de}, cor(x.de))), (t.bandeirasTomadas || []).map(x=>Object.assign({tipo:'bandeira', de:x.de}, cor(x.de))))};
  }
  /* o resumo do fim (a invasão): as linhas do que mudou e um botão */
  function resumoEmModal(titulo, sub, linhas){
    const corpo = el('div',{class:'reuniao-clube'});
    const ul = el('ul',{class:'rc-resumo'});
    for(const l of linhas) ul.appendChild(el('li',{texto:l}));
    corpo.appendChild(ul);
    let fechar = null;
    const bt = el('button',{class:'bt destaque', texto:_t('Fechar')});
    bt.onclick = ()=>{ if(fechar) fechar(); };
    const nav = el('div',{class:'tut-nav'}); nav.appendChild(bt); corpo.appendChild(nav);
    fechar = modal(titulo, sub || '', corpo, [], 'estreita', true);
  }
  function abrirCenaDaSede(o){
    const e = E();
    const D = TO.dados.cenaDaSede({nivel:o.nivel, torcida:sedeDaTorcida(o.dono), guardados:guardadosDaTorcida(e, o.dono.id),
                                   noite:o.noite || o.furtiva, furtiva:!!o.furtiva, armario:o.armario});
    if(!D || !$('djPrincipal')) return false;
    /* quem está dentro se espalha pelo pátio e pela sala de dentro */
    D.espalharBonde = 'mandante';
    $('telaDiaJogo').classList.remove('oculto');
    document.body.classList.add('em-cena');
    TO.estado.bloquear(true);
    pararTudo('cena');
    simularProxima = false;
    const zoomAntes = TO.diaJogo.ponte.zoom;
    abrirPalco({
      canvas: $('djPrincipal'),
      /* com pedra e bomba (o dono, 23/11/2026: a porta fechada quebra na pancada ou na bomba);
         quem invade traz até 3 bombas do paiol dele */
      config: { escalacao:o.escalacao, intencao:'atacar', bondes:[o.defesa, o.ataque], bombas:0, local:'sede-cena',
                bombasRival: Math.min(3, (o.rivalId && perfilDe(o.rivalId) && perfilDe(o.rivalId).bombas != null) ? perfilDe(o.rivalId).bombas : 2),
                materialArmario:o.material, semPM:true, rivalId:o.rivalId, furtiva:!!o.furtiva,
                rival:o.rival || null, perfilRival:o.rivalId ? perfilDe(o.rivalId) : null },
      aoTerminar: res=>{
        const J = TO.diaJogo.J;
        const F = J && (J.faixas || []).find(f=>f.doArmario);
        /* levaram: o portador chegou na rua, ou saiu de cena com a peça, ou quem defende caiu todo */
        const saiu = !!(J && (J.materialSaiu || (F && F.estado === 'na-mao' && F.portador && (F.portador.sumiu || F.portador.entrou))));
        const defesaCaiu = !!(res && !res.reuniao && res.nossoLado && (o.nossaSede ? !res.ganhamos : res.ganhamos) && !(F && F.estado === 'tomada'));
        TO.diaJogo.ponte.zoom = zoomAntes;
        TO.estado.bloquear(false);
        soltarTudo('cena');
        TO.diaJogo.ponte.parar();
        $('telaDiaJogo').classList.add('oculto');
        document.body.classList.remove('em-cena');
        /* a furtiva: o dinheiro saiu (ou está na mão do líder que saiu
           de pé) e a casa viu (acordou) */
        const h = J && J.dinheiroCom;
        const dinheiro = !!(J && (J.dinheiroSaiu || (h && h.lider && !h.caido && !h.preso)));
        if(o.aoFim) o.aoFim({res, levaram: saiu || (!o.furtiva && defesaCaiu), dinheiro, viram: !!(J && J.acordou)});
      }
    });
    return true;
  }
  /* A NOSSA INVASÃO (23/11/2026): o planejamento — de que jeito e quem
     vai — e a cena na sede deles (ou o dado) */
  function abrirPlanoDaInvasao(m){
    const e = E(), IV = TO.invasao, d = (m && m.dados) || {};
    const alvo = IV.alvosDaNossa(e).find(x=>x.id === d.alvo);
    if(!alvo){ if(m) m.consequencia = _t('Já passou.'); confirmarDecisao(_t('Passou')); atualizarFeed(); return; }
    const o = TO.mundo.torcida(alvo.id) || {id:alvo.id, nome:alvo.id};
    const disp = (e.membros || []).filter(TO.membros.disponivel).sort((a, b)=>(b.forca || 0) - (a.forca || 0));
    const pl = {modo:'agressiva', n:Math.min(6, disp.length)};
    const faixa = (lo, hi) => [lo, Math.min(hi, disp.length)];
    let fechar = null, feito = false;
    const corpo = el('div',{class:'festa-plano'});
    const pintar = ()=>{
      const [lo, hi] = pl.modo === 'furtiva' ? faixa(...IV.FURTIVA) : faixa(...IV.AGRESSIVA);
      pl.n = U.limitar(pl.n, lo, Math.max(lo, hi));
      corpo.innerHTML = '';
      const nivel = IV.nivelDeles(e, alvo.id), m0 = alvo.material;
      const oQue = !m0 ? _t('Não tem material deles no armário: só o cofre.')
        : m0.nossa ? (m0.tipo === 'bandeira' ? _t('A nossa bandeira está no armário das tomadas deles.') : _t('A nossa faixa está no armário das tomadas deles.'))
        : (m0.tipo === 'bandeira' ? _t('A bandeira deles está no armário do patrimônio.') : _t('A faixa deles está no armário do patrimônio.'));
      corpo.appendChild(el('p',{class:'tut-texto', texto:_t('A sede da {nome} é de nível {n}.', {nome:o.nome, n:nivel}) + ' ' + oQue}));
      corpo.appendChild(el('div',{class:'fase-rot', texto:_t('O jeito')}));
      corpo.appendChild(opcoes([
        {id:'agressiva', rot:_t('Na marra'), nota:_t('4 a 8 dos nossos contra 6 a 12 deles; as portas das salas caem na pancada ou na bomba')},
        {id:'furtiva', rot:_t('De madrugada'), nota:_t('2 ou 3, no escuro: o vigia cochila e o barulho acorda; o armário e o cofre')}
      ], pl.modo, id=>{ pl.modo = id; pl.n = id === 'furtiva' ? 2 : 6; pintar(); }));
      corpo.appendChild(el('div',{class:'fase-rot', texto:_t('Quantos vão')}));
      const nums = []; for(let k = lo; k <= hi; k++) nums.push({id:String(k), rot:String(k)});
      if(nums.length) corpo.appendChild(opcoes(nums, String(pl.n), id=>{ pl.n = +id; pintar(); }));
      else corpo.appendChild(el('p',{class:'fp-aviso', texto:_t('Não tem gente disponível pra ir.')}));
      corpo.appendChild(el('div',{class:'linha-dado', html:`<span class="fraco">${pl.modo === 'furtiva'
        ? _t('De madrugada: passe longe de quem dorme, arrombar porta faz barulho e bomba acorda a casa na hora. Acordou, é briga ou fuga. Sair: o líder na rua.')
        : _t('Na marra: quem tira a peça do armário sai correndo pra rua; derrubar todo mundo deles também vale.')}</span>`}));
      const nav = el('div',{class:'tut-nav'});
      const ir = el('button',{class:'bt destaque', texto:_t('Ir agora')});
      const sim = el('button',{class:'bt', texto:_t('Simular')});
      const volta = el('button',{class:'bt', texto:_t('Voltar')});
      volta.onclick = ()=>{ if(fechar) fechar(); };
      const pronto = nums.length > 0;
      ir.disabled = sim.disabled = !pronto;
      ir.onclick = ()=>{ feito = true; if(fechar) fechar(); abrirNossaInvasao(m, alvo, pl.modo, disp.slice(0, pl.n), false); };
      sim.onclick = ()=>{ feito = true; if(fechar) fechar(); abrirNossaInvasao(m, alvo, pl.modo, disp.slice(0, pl.n), true); };
      nav.append(volta, sim, ir); corpo.appendChild(nav);
    };
    pintar();
    fechar = modal(_t('Invadir a sede da {nome}', {nome:o.nome}), alvo.motivo === 'resgate' ? _t('buscar o que é nosso') : alvo.motivo === 'revanche' ? _t('a revanche do roubo') : _t('o armário e o cofre deles'), corpo, [], 'estreita', true);
    void feito;
  }
  function abrirNossaInvasao(m, alvo, modo, quem, simular){
    const e = E(), IV = TO.invasao, dono = TO.mundo.torcida(alvo.id) || {id:alvo.id, nome:alvo.id};
    const concluir = r=>{
      const linhas = IV.fecharNossa(e, alvo, r);
      if(m){ m.consequencia = linhas.join(' · '); }
      const ok = r.pegouMaterial || r.dinheiro > 0;
      confirmarDecisao(ok ? _t('Fomos e voltamos') : _t('Voltamos sem nada'));
      TO.estado.salvar(); pintarTopo(); atualizarFeed();
      resumoEmModal(ok ? _t('A invasão deu certo') : _t('A invasão não deu certo'), dono.nome, linhas);
    };
    if(simular){ concluir(IV.simularNossa(e, alvo, modo, quem.length)); return; }
    const cN = TO.mundo.coresDaTorcida(e.torcida), cR = TO.mundo.coresDaTorcida(dono);
    const furtiva = modo === 'furtiva';
    const nDeles = furtiva ? 3 : IV.defesaDeles(e, alvo.id);
    const dinheiroDeles = furtiva ? IV.cofreDeles(e, alvo.id) : 0;
    const ok = abrirCenaDaSede({
      dono, nossaSede:false, nivel:Math.max(1, IV.nivelDeles(e, alvo.id)), escalacao:quem, rivalId:dono.id, furtiva,
      armario: alvo.material && !alvo.material.nossa ? 'patrimonio' : 'tomadas',
      rival:{nome:dono.nome, cor:cR.cor, cor2:cR.cor2, cor3:cR.cor3},
      defesa:{id:dono.id, lado:'mandante', n:nDeles, nossa:false, nome:dono.nome, cor:cR.cor, cor2:cR.cor2, cor3:cR.cor3, sigla:TO.mundo.siglaTorcida(dono), perfil:perfilDe(dono.id)},
      ataque:{id:e.torcida.id, lado:'visitante', n:quem.length, nossa:true, nome:e.torcida.nome, cor:cN.cor, cor2:cN.cor2, cor3:cN.cor3, sigla:TO.mundo.siglaTorcida(e.torcida)},
      material:alvo.material,
      aoFim: r=>concluir({modo, pegouMaterial:!!alvo.material && r.levaram, dinheiro:r.dinheiro ? dinheiroDeles : 0,
                          viram: furtiva ? r.viram : true, res:r.res})
    });
    if(!ok) concluir(IV.simularNossa(e, alvo, modo, quem.length));
  }
  /* A INVASÃO DA NOSSA SEDE: a mensagem do dia abre a cena (ou o dado) */
  function abrirInvasaoDaSede(m, simular){
    const e = E(), IV = TO.invasao, pl = (e.invasoes || {})[(m.dados || {}).ano];
    if(!pl || pl.feita || !pl.material){ if(m) m.consequencia = _t('Já passou.'); confirmarDecisao(_t('Passou')); atualizarFeed(); return; }
    const mat = pl.material, dono = TO.mundo.torcida(mat.de) || {id:mat.de, nome:mat.nome};
    const nossos = IV.defensores(e);
    const concluir = (levaram, res)=>{
      const linhas = IV.fechar(e, pl, levaram, res);
      if(m) m.consequencia = linhas.join(' · ');
      confirmarDecisao(levaram ? _t('Levaram') : _t('Sede defendida'));
      TO.estado.salvar(); pintarTopo(); atualizarFeed();
      resumoEmModal(levaram ? _t('Levaram o material') : _t('Sede defendida'), dono.nome, linhas);
    };
    if(simular || !nossos.length){ concluir(IV.simular(e, pl, nossos.length), null); return; }
    const cN = TO.mundo.coresDaTorcida(e.torcida), cR = TO.mundo.coresDaTorcida(dono);
    const ok = abrirCenaDaSede({
      dono:e.torcida, nossaSede:true, nivel:IV.nivelSede(e), escalacao:nossos, rivalId:dono.id,
      rival:{nome:dono.nome, cor:cR.cor, cor2:cR.cor2, cor3:cR.cor3},
      defesa:{id:e.torcida.id, lado:'mandante', n:nossos.length, nossa:true, nome:e.torcida.nome, cor:cN.cor, cor2:cN.cor2, cor3:cN.cor3, sigla:TO.mundo.siglaTorcida(e.torcida)},
      ataque:{id:dono.id, lado:'visitante', n:IV.ATACANTES, nossa:false, nome:dono.nome, cor:cR.cor, cor2:cR.cor2, cor3:cR.cor3, sigla:TO.mundo.siglaTorcida(dono), perfil:perfilDe(dono.id)},
      material:{tipo:mat.tipo, torcidaId:dono.id, nome:dono.nome, variante:mat.variante, nossa:false},
      aoFim: r=>concluir(r.levaram, r.res)
    });
    if(!ok) concluir(IV.simular(e, pl, nossos.length), null);
  }

  let festaCena = null;
  function abrirFesta(m, simular){
    const e = E(), FA = TO.festaAniv, P = FA.plano(e);
    if(!P || P.feita){ if(m) m.consequencia = _t('A festa já passou.'); confirmarDecisao(_t('Passou')); atualizarFeed(); return; }
    const aliadas = FA.lugaresDasAliadas(e, FA.aliadasConvidadas(e));
    const cena = TO.dados.cenas && TO.dados.cenas.festa;
    if(simular || !cena || !$('djPrincipal') || festaCena) return festaSemCena(m, aliadas);
    /* quem vai: o presidente e até quinze de pé */
    const pres = TO.membros.presidente ? TO.membros.presidente(e) : null;
    const disp = (e.membros || []).filter(x=>TO.membros.disponivel(x) && !(pres && x.id === pres.id));
    const escalacao = (pres && !pres.preso ? [pres] : []).concat(disp.slice(0, 15));
    if(!escalacao.length) return festaSemCena(m, aliadas);
    const cores = TO.mundo.coresDaTorcida(e.torcida), sigla = TO.mundo.siglaTorcida(e.torcida);
    const setor = {};
    const bondes = [{id:e.torcida.id, lado:'mandante', n:escalacao.length, nossa:true, nome:e.torcida.nome,
                     cor:cores.cor, cor2:cores.cor2, cor3:cores.cor3, sigla}];
    setor[e.torcida.id] = 'entrada';
    /* o público (a nossa gente de fora da escalação) na pista e no bar */
    [['pista1', 11], ['pista2', 11], ['pista3', 9], ['pista4', 9], ['pista5', 7], ['pista6', 7], ['bar1', 5], ['bar2', 5]].forEach(([sp, n], i)=>{
      const id = 'publico-' + i;
      bondes.push({id, lado:'mandante', n, nossa:false, nome:_t('Convidados'), cor:cores.cor, cor2:cores.cor2, cor3:cores.cor3, sigla});
      setor[id] = sp;
    });
    /* a banda da atração, no palco, e quem trabalha (espetinho e portaria) */
    const art = FA.artista(P.artista) || {};
    const nBanda = (BANDAS[art.genero] || BANDAS.pagode).length;
    bondes.push({id:'banda', lado:'mandante', n:nBanda, nossa:false, nome:art.nome || _t('A banda'), cor:'#1a1a1c', cor2:'#e8e8e8', cor3:null, sigla:''});
    setor.banda = 'palco';
    bondes.push({id:'staff', lado:'mandante', n:4, nossa:false, nome:_t('Quem trabalha'), cor:'#202022', cor2:'#f2f2f2', cor3:null, sigla:''});
    setor.staff = 'staff';
    /* as aliadas, cada uma no seu camarote */
    for(const a of aliadas){
      const T = TO.mundo.torcida(a.id), c = TO.mundo.coresDaTorcida(T);
      bondes.push({id:a.id, lado:'mandante', n:U.limitar(Math.round((a.membros || 40) / 8), 6, 10), nossa:false, nome:a.nome,
                   cor:c.cor, cor2:c.cor2, cor3:c.cor3, sigla:TO.mundo.siglaTorcida(T)});
      setor[a.id] = 'cam-' + a.camarote;
    }
    cena.setorDaTorcida = setor;
    $('telaDiaJogo').classList.remove('oculto');
    document.body.classList.add('em-cena');
    document.body.classList.add('em-festa');
    $('djPalco').classList.add('reuniao');
    TO.estado.bloquear(true);
    pararTudo('cena');
    simularProxima = false;
    const R = festaCena = {e, m, aliadas, discurso:null, linhas:[], briga:null, cedo:false, faixa:null, sub:null, bt:null, timer:0,
                           zoomAntes: TO.diaJogo.ponte.zoom};
    abrirPalco({
      canvas: $('djPrincipal'),
      config: { escalacao, intencao:'paz', paz:true, festaAniv:true, bondes, bombas:0, semArmas:true, local:'festa' },
      aoTerminar: res=>fecharFestaEmCena(res),
      aCadaQuadro: (dt, J)=>{ vidaDaFesta(R, dt, J); return null; }
    });
    /* a diretoria conversa em volta do presidente; o resto ganha a vida da festa */
    const J = TO.diaJogo.J;
    if(J){
      for(const d of J.discos) if(d.doJogador && !d.lider) d.jeito = 'festa';
      darVidaAFesta(R, J, art.genero);
    }
    /* de perto: em tela larga o salão inteiro deixa o boneco miúdo */
    if(innerWidth > 900) TO.diaJogo.ponte.zoom = 1.25;
    montarFaixaDaFesta(R);
    R.timer = setTimeout(()=>pedirDiscursoNaCena(R), 2500);
  }
  function montarFaixaDaFesta(R){
    const FA = TO.festaAniv, P = FA.plano(R.e) || {}, a = FA.artista(P.artista);
    const fx = el('div',{class:'fx fx-reuniao'});
    const tit = el('div',{class:'reu-titulo'});
    tit.appendChild(el('b',{texto:_t('Festa dos {n} anos', {n:P.idade || ''})}));
    R.sub = el('span',{texto: a ? _t('{artista} no palco', {artista:a.nome}) : ''}); tit.appendChild(R.sub);
    R.btDisc = el('button',{class:'bt', texto:_t('Discursar')});
    R.btDisc.onclick = ()=>pedirDiscursoNaCena(R);
    R.bt = el('button',{class:'bt destaque', texto:_t('Encerrar a festa')});
    R.bt.onclick = ()=>encerrarFesta(R);
    fx.append(tit, R.btDisc, R.bt);
    const faixa = $('djFaixa');
    if(faixa) faixa.appendChild(fx);
    R.faixa = fx;
  }
  function pedirDiscursoNaCena(R){
    if(festaCena !== R || R.discurso || R.pedindo) return;
    clearTimeout(R.timer);
    R.pedindo = true;
    const FA = TO.festaAniv;
    escolherDiscurso(id=>{
      R.pedindo = false;
      if(festaCena !== R) return;
      R.discurso = id;
      R.linhas = FA.discursar(R.e, id, R.aliadas);
      const d = FA.DISCURSOS.find(x=>x.id === id);
      if(R.btDisc) R.btDisc.remove();
      if(R.sub) R.sub.textContent = _t('discurso: {d}', {d:_t(d.rot).toLowerCase()});
      aviso(_t('A casa respondeu: {d}.', {d:_t(d.rot).toLowerCase()}), 'boa');
      R.briga = FA.sortearBriga(R.e, R.aliadas, id);
      if(R.briga) R.timer = setTimeout(()=>comecarBrigaNaFesta(R), U.inteiro(4000, 7000));
    });
  }
  function comecarBrigaNaFesta(R){
    if(festaCena !== R || !R.briga) return;
    const J = TO.diaJogo.J, b = R.briga;
    perguntarBriga(b, op=>{
      if(festaCena !== R) return;
      if(op === 'fora'){
        b.desfecho = 'fora'; R.cedo = true;
        if(J) J.reuniao = true;
        TO.diaJogo.ponte.encerrar(_t('a festa acabou em briga'));
        return;
      }
      const ok = J && TO.diaJogo.combate.brigaNaFesta(J, 'cam-' + b.agressora.camarote, 'cam-' + b.vitima.camarote);
      if(!ok){ b.desfecho = U.rng() < 0.6 ? 'ganhou' : 'perdeu'; return; }
      $('djPalco').classList.remove('reuniao');
      document.body.classList.add('festa-brigando');
      if(R.bt) R.bt.disabled = true;
      if(R.sub) R.sub.textContent = _t('briga: {a} × {v}', {a:b.agressora.nome, v:b.vitima.nome});
    });
  }
  function encerrarFesta(R){
    const J = TO.diaJogo.J;
    if(J && J.brigaFesta) return;
    /* a briga já sorteada que não chegou a estourar estoura na saída */
    if(R.briga && !R.briga.desfecho){ R.briga.desfecho = 'fora'; R.cedo = true; }
    if(J) J.reuniao = true;
    TO.diaJogo.ponte.encerrar(_t('a festa acabou'));
  }
  function fecharFestaEmCena(res){
    const R = festaCena; if(!R) return;
    festaCena = null;
    clearTimeout(R.timer);
    const e = E(), J = TO.diaJogo.J;
    if(R.faixa) R.faixa.remove();
    $('djPalco').classList.remove('reuniao');
    document.body.classList.remove('em-festa');
    document.body.classList.remove('festa-brigando');
    TO.diaJogo.ponte.zoom = R.zoomAntes;
    TO.estado.bloquear(false);
    TO.diaJogo.ponte.parar();
    $('telaDiaJogo').classList.add('oculto');
    document.body.classList.remove('em-cena');
    soltarTudo('cena');
    if(R.briga && !R.briga.desfecho){
      if(J && J.brigaFesta && res && !res.reuniao){
        R.briga.desfecho = res.ganhamos ? 'ganhou' : 'perdeu';
        TO.membros.aplicarResultadoDaNoite(e, res);
      } else { R.briga.desfecho = 'fora'; R.cedo = true; }
    }
    concluirFesta(R.m, R);
  }

  function abrirAssaltoSorteio(aoFim){
    const e = E(), A = TO.acoes.ASSALTOS;
    const disp = e.membros.filter(TO.membros.disponivel).length;
    const pode = A.filter(a=>disp >= a.efetivos[0]);
    let alvo = (pode[pode.length-1] || A[A.length-1]).id;     // abre no mais leve que dá
    let efetivo = null, fechar = null, feito = false;
    const corpo = el('div',{class:'assalto-sorteio'});
    const pintar = ()=>{
      corpo.innerHTML = '';
      corpo.appendChild(el('div',{class:'fase-rot', texto:_t('Qual o alvo')}));
      corpo.appendChild(opcoes(A.map(a=>({
        id:a.id, rot:_t(a.nome),
        nota:_t('{min} a {max} · {pct}% de cadeia · pena de {pena} dias',
                {min:U.dinheiro(a.ganho[a.efetivos[0]][0]), max:U.dinheiro(a.ganho[a.efetivos[1]][1]),
                 pct:Math.round(a.chance*100), pena:a.pena}),
        desabilitada: disp < a.efetivos[0]
      })), alvo, id=>{ alvo = id; efetivo = null; pintar(); }));
      const a = A.find(x=>x.id === alvo);
      if(efetivo === null && disp >= a.efetivos[0]) efetivo = disp >= a.efetivos[1] ? a.efetivos[1] : a.efetivos[0];
      corpo.appendChild(el('div',{class:'fase-rot', texto:_t('Quantos vão')}));
      corpo.appendChild(opcoes(a.efetivos.map(n=>({
        id:String(n), rot:_tn(n, '{n} membro', '{n} membros'),
        nota: disp < n ? _t('só {n} disponíveis', {n:disp})
            : _t('{min} a {max}', {min:U.dinheiro(a.ganho[n][0]), max:U.dinheiro(a.ganho[n][1])}),
        desabilitada: disp < n
      })), efetivo !== null ? String(efetivo) : null, id=>{ efetivo = parseInt(id, 10); pintar(); }));
      corpo.appendChild(el('div',{class:'linha-dado', html:
        `<span class="fraco">${_t('Os {n} são sorteados entre os disponíveis. Se cair, cai todo mundo — e o dinheiro fica lá.', {n:efetivo || '—'})}</span>`}));
    };
    pintar();
    const fim = r => { if(feito) return; feito = true; if(fechar) fechar(); if(aoFim) aoFim(r); };
    fechar = modal(_t('Assalto'), _t('a diretoria mapeou os alvos'), corpo, [
      [_t('Deixar quieto'), ()=>fim(null)],
      [_t('Assaltar'), ()=>{
        if(efetivo === null){ aviso(_t('Escolhe quantos vão.'), 'ruim'); return; }
        const r = TO.acoes.executarAssalto(e, alvo, efetivo);
        if(!r.ok){ aviso(r.msg, 'ruim'); return; }
        aviso(r.caiu ? _t('Deu ruim: {n} presos por {pena} dias.', {n:r.n, pena:r.pena})
                     : _t('{valor} na conta.', {valor:U.dinheiro(r.valor)}), r.caiu ? 'ruim' : 'boa');
        TO.estado.salvar();
        fim(r);
      }]
    ], null, true);
  }

  /* =======================================================
     O PLANEJAMENTO DO ASSALTO (pedido do dono, 30/09/2026)
     Era a tela do sorteio (tabela do dono, 17/08/2026: qual alvo,
     quantos vão, e um dado só pro bonde inteiro). Agora é o plano:
     o alvo, cada um com as suas barras — exposição, segurança,
     movimentação, atenção, dificuldade e recompensa potencial —, o
     tamanho da equipe, a abordagem (furtivo ou rápido), o horário e o
     dia. Embaixo, o risco que o plano carrega e a atenção da polícia
     sobre a torcida hoje. "Marcar a operação" põe no calendário
     (`TO.acoes.planejarAssalto`); no dia, o cartão "OPERAÇÃO EM
     ANDAMENTO" pergunta quem comanda. `aoMarcar(op)`: quem abriu a
     tela (a pauta da reunião, o cartão antigo) fecha a decisão.
     ======================================================= */
  function abrirAssalto(aoMarcar){
    const e = E(), A = TO.acoes, L = A.ASSALTOS;
    const disp = e.membros.filter(TO.membros.disponivel).length;
    const dias = A.diasParaAssalto(e, 14);
    const pode = L.filter(a=>disp >= a.efetivos[0]);
    /* abre no alvo mais leve, furtivo, no fechamento, no primeiro dia livre */
    const pl = {alvo:(pode[pode.length-1] || L[L.length-1]).id, n:null,
                abordagem:'furtivo', horario:'fechamento', quando:dias[0] || null};
    const corpo = el('div',{class:'plano-assalto'});
    const corDaBarra = (id, v) => id === 'recompensa' ? '#e6b93c'
      : v >= 70 ? '#d9534f' : v >= 40 ? '#e89a3c' : '#6cbf6a';
    const barra = (c, v) => `<div class="pa-barra" title="${c.nome}: ${c.nota}"><span>${c.curto || c.nome}</span>`+
      `<i><b style="width:${U.limitar(v,0,100)}%;background:${corDaBarra(c.id, v)}"></b></i></div>`;

    const pintar = ()=>{
      /* a rolagem fica onde estava (régua de 21/09: mexer numa opção não joga a tela pro topo) */
      const rolo = corpo.closest('.moldura') && corpo.parentElement;
      const topo = rolo ? rolo.scrollTop : 0;
      corpo.innerHTML = '';
      const a = L.find(x=>x.id === pl.alvo);
      if(pl.n === null || !a.efetivos.includes(pl.n) || disp < pl.n) pl.n = a.efetivos.find(n=>disp >= n) || a.efetivos[0];

      /* 1 · o alvo */
      corpo.appendChild(el('div',{class:'fase-rot', texto:_t('O alvo')}));
      const lista = el('div',{class:'pa-alvos'});
      for(const x of L){
        const P = A.PERFIL_ASSALTO[x.id], off = disp < x.efetivos[0];
        const b = el('button',{class:'pa-alvo'+(x.id === pl.alvo ? ' on' : '')+(off ? ' off' : '')});
        b.disabled = off;
        b.innerHTML = `<div class="pa-cab"><b>${_t(x.nome)}</b><span>${_t('{min} a {max}', {min:U.dinheiro(x.ganho[x.efetivos[0]][1]), max:U.dinheiro(x.ganho[x.efetivos[1]][1])})}</span></div>`+
          `<div class="pa-barras">${A.CARACTERISTICAS.map(c=>barra(c, P[c.id])).join('')}</div>`+
          (off ? `<small class="pa-falta">${_t('precisa de {n} disponíveis', {n:x.efetivos[0]})}</small>` : '');
        b.onclick = ()=>{ pl.alvo = x.id; pl.n = null; pintar(); };
        lista.appendChild(b);
      }
      corpo.appendChild(lista);

      /* 2 · a equipe */
      const f0 = A.fichaDoAssalto(pl.alvo, pl.n, pl.horario);
      corpo.appendChild(el('div',{class:'fase-rot', texto:_t('A equipe')}));
      corpo.appendChild(opcoes(a.efetivos.map(n=>{
        const f = A.fichaDoAssalto(pl.alvo, n, pl.horario);
        return {id:String(n), rot:_tn(n, '{n} membro', '{n} membros'),
                nota: disp < n ? _tn(disp, 'só {n} disponível', 'só {n} disponíveis')
                    : _t('{dentro} entram com o líder, {fora} na rua e no carro · potencial de {valor}',
                         {dentro:f.dentro, fora:n - f.dentro, valor:U.dinheiro(f.potencial)}),
                desabilitada: disp < n};
      }), String(pl.n), id=>{ pl.n = parseInt(id, 10); pintar(); }));
      corpo.appendChild(el('div',{class:'linha-dado', html:`<span class="fraco">${
        _t('Equipe maior leva mais e chama mais atenção. Quem vai é sorteado entre os disponíveis no dia.')}</span>`}));

      /* 3 · o jeito */
      corpo.appendChild(el('div',{class:'fase-rot', texto:_t('A abordagem')}));
      corpo.appendChild(opcoes(Object.values(A.ABORDAGENS).map(o=>({id:o.id, rot:o.nome, nota:o.nota})),
        pl.abordagem, id=>{ pl.abordagem = id; pintar(); }));

      /* 4 · a hora */
      corpo.appendChild(el('div',{class:'fase-rot', texto:_t('O horário')}));
      corpo.appendChild(opcoes(Object.values(A.HORARIOS_ASSALTO).map(h=>({id:h.id, rot:`${h.nome} · ${h.hora}`, nota:h.nota})),
        pl.horario, id=>{ pl.horario = id; pintar(); }));

      /* 5 · o dia */
      corpo.appendChild(el('div',{class:'fase-rot', texto:_t('O dia')}));
      if(!dias.length) corpo.appendChild(el('div',{class:'linha-dado', html:`<span class="fraco">${_t('Nenhum dia livre nas próximas duas semanas: jogo, viagem ou outra operação em todos.')}</span>`}));
      else {
        const cx = el('div',{class:'pa-dias'});
        for(const d of dias){
          const on = pl.quando && d.semana === pl.quando.semana && d.dia === pl.quando.dia;
          const b = el('button',{class:'pa-dia'+(on ? ' on' : ''), html:`<b>${_t(d.nomeDia).slice(0,3)}</b><span>${d.dataTxt}</span>`});
          b.onclick = ()=>{ pl.quando = d; pintar(); };
          cx.appendChild(b);
        }
        corpo.appendChild(cx);
      }

      /* 6 · o risco do plano */
      const R = A.riscoDoAssalto(e, pl);
      const calor = A.calorDe(e);
      const res = el('div',{class:'pa-resumo'});
      res.innerHTML =
        `<div class="pa-linha"><span>${_t('Recompensa potencial')}</span><b>${U.dinheiro(f0.potencial)}</b></div>`+
        `<div class="pa-linha"><span>${_t('Risco estimado')}</span><b class="pa-risco ${R.policia >= 0.45 ? 'alto' : R.policia >= 0.2 ? 'medio' : 'baixo'}">${A.rotuloDoRisco(R.policia)}</b></div>`+
        (pl.abordagem === 'furtivo'
          ? `<div class="pa-linha"><span>${_t('Chance de alguém perceber')}</span><b>~${Math.round(R.notado*100)}%</b></div>` : '')+
        `<div class="pa-linha"><span>${_t('Polícia chegar a tempo, deixando a equipe fazer')}</span><b>~${Math.round(R.policia*100)}%</b></div>`+
        medidor(_t('Atenção da polícia sobre a torcida'), calor, 100, calor >= 60 ? '#d9534f' : calor >= 30 ? '#e89a3c' : '#6cbf6a')+
        `<p class="fraco pa-nota">${_t('A polícia está {nivel} com a torcida. Cada assalto que faz barulho — alarme, câmera, polícia no local, gente presa — aumenta isso, e ela chega mais rápido no próximo. Esfria sozinha, dia a dia.', {nivel:A.nivelDoCalor(calor)})}</p>`+
        `<p class="fraco pa-nota">${TO.semFeed
          ? _t('No dia, você comanda a equipe dentro da loja — ou deixa ela fazer sozinha.')
          : _t('No dia, a equipe faz sozinha: o resultado sai do plano, da ficha de quem foi e da atenção da polícia.')}</p>`;
      corpo.appendChild(res);
      if(rolo) rolo.scrollTop = topo;
    };
    pintar();

    modal(_t('Planejar o assalto'), _t('a diretoria mapeou os alvos da praça'), corpo, [
      [_t('Marcar a operação'), ()=>{
        if(!pl.quando){ aviso(_t('Sem dia livre pra operação.'), 'ruim'); return; }
        const r = A.planejarAssalto(e, pl);
        if(!r.ok){ aviso(r.msg, 'ruim'); return; }
        aviso(TO.feed.textoDaOperacao(r.op), 'boa');
        if(aoMarcar) aoMarcar(r.op); else confirmarDecisao(_t('Assalto marcado'));
        TO.estado.salvar();
        pintarTopo();
        atualizarFeed();
      }]
    ], 'larga');
  }

  /* A OPERAÇÃO NA LOJA (10/10/2026; de volta no jogo 2D, 13/11/2026):
     "Comandar a equipe" (o cartão do dia) abre a loja vista de cima, sobre
     a foto dela (assalto2d.js), e o tempo do jogo espera a cena inteira.
     Sem a cena (erro na planta), a equipe faz sozinha — a mesma conta do
     "Deixar a equipe fazer". */
  let assaltoNoAr = false;
  async function abrirAssaltoCena(m, opId, aoFim){
    const e = E(), A = TO.acoes;
    const op = (e.assaltos || []).find(o=>o.id === opId);
    const encerrar = (rot, f, tipo)=>{
      const txt = f && f.texto;
      const msg = m && (e.feed || []).find(x=>x.id === m.id);
      if(msg && txt) msg.consequencia = txt;
      if(aoFim) aoFim(f || {texto:txt || ''}); else confirmarDecisao(rot);
      if(txt) aviso(txt, tipo || '');
      TO.estado.salvar(); pintarTopo(); atualizarFeed();
    };
    if(!op || op.feito || op.cancelado){ encerrar(_t('Operação encerrada')); return; }
    const grupo = A.equipeDoAssalto(e, op);
    if(!grupo){ op.cancelado = true; encerrar(_t('Faltou gente'), {texto:_t('Faltou gente: a operação caiu.')}, 'ruim'); return; }
    let r = null;
    if(TO.assalto2d && !assaltoNoAr){
      assaltoNoAr = true;
      pausarTempo('assalto');
      try{ r = await TO.assalto2d.iniciar(op, grupo); }
      catch(err){ console.error('o assalto em 2D:', err); r = null; }
      assaltoNoAr = false;
      retomarTempo('assalto');
    }
    if(!r || r.erro){
      if(r && r.erro) console.warn('o assalto em 2D não abriu:', r.erro);
      r = A.simularAssalto(e, op, grupo);
    }
    const f = A.fecharAssalto(e, op, r) || {texto:''};
    encerrar(r.abortou ? _t('Operação abortada') : _t('Operação feita'), f, f.presos || !f.butim ? 'ruim' : 'boa');
  }

  /* =======================================================
     A TELA DA CARAVANA

     A pergunta "quantos vão na caravana, e por qual estrada?" abria a
     Gestão inteira — onze cartões, e o jogador que procurasse o da
     caravana. Pergunta específica merece tela específica.

     NADA AQUI É REGRA NOVA. Os três números saem de
     `planejamento.estimativaCaravana`, `planejamento.rotas` e
     `E.estoque.bombas`, que é exatamente o que o cartão da Gestão já
     lia. E NADA AQUI LANÇA DINHEIRO: a caravana é cobrada uma vez, no
     fechamento da semana, por `compromissos` — quem escreve aqui só
     mexe em `p.caravana`, `p.rota` e `p.bombas`.

     O CUSTO ANDA JUNTO COM O DEDO. Caravana é a maior despesa avulsa do
     jogo, e decidir quantos vão sem ver o preço mudar é decidir no
     escuro. Por isso o corpo é remontado a cada toque, em vez de o
     número ser escrito uma vez na abertura.
     ======================================================= */
  function abrirCaravana(){
    const e = E(), P = TO.planejamento;
    const listaRotas = P.rotas(e);
    if(!listaRotas.length){
      /* o botão da caravana só sai em pergunta de jogo fora, então
         chegar aqui sem rota é bug, e não recado (§8.30) */
      console.warn('[caravana] tela pedida sem rota nenhuma');
      return {cancelado:true};
    }
    const p = P.plano(e);
    const corpo = el('div');
    let fechar = null;

    /* A DECISÃO DO DIA VEM ANTES DE TUDO, porque é ela que dá sentido
       ao resto: a tela resolvia quantos vão, por qual estrada e quantas
       bombas, e não perguntava o que a bomba ia fazer quando chegasse
       lá. Escolhendo paz, os dois campos somem e a tela é a de antes. */
    const alvos = P.alvosDaViagem(e);
    let onde = P.ondeDoPlano(p);

    const pintar = ()=>{
      const est = P.estimativaCaravana(e);
      const j = e.proximoJogo || {};
      const briga = p.intencao !== 'paz';
      const alvo = alvos.find(a=>a.id === p.alvoTorcida) || null;
      corpo.innerHTML = '';

      /* --- em paz ou pra cima deles --- */
      corpo.appendChild(el('div',{class:'fase-rot',
        texto:_t('A torcida vai em paz ou vai atacar?')}));
      corpo.appendChild(opcoes([
        {id:'paz', rot:_t('Ir em paz'),
         nota:_t('entrar pelo portão, bandeira e bateria')},
        {id:'atacar', rot:_t('Atacar'),
         nota: alvos.length ? _t('procurar a torcida deles antes da bola rolar')
                            : _t('não há torcida do mandante pra atacar'),
         desabilitada: !alvos.length}
      ], briga ? 'atacar' : 'paz', id=>{
        if(id === 'paz'){ P.definirIntencao(e, 'paz'); }
        else {
          P.definirAtaque(e, {alvo: p.alvoTorcida ||
            (alvos[0] && alvos[0].id), onde, bombas: p.bombas});
        }
        pintar();
      }));

      if(briga){
        /* --- quem --- */
        corpo.appendChild(el('div',{class:'fase-rot', texto:_t('Quem atacar')}));
        corpo.appendChild(opcoes(alvos.map(a=>({
          id:a.id, rot:linkTorcida(a.id, a.nome),
          nota:_t('{faixa} na rua · relação {r}', {faixa:faixaT(a.faixa), r:Math.round(a.relacao)})
        })), (alvo||alvos[0]||{}).id, id=>{
          P.definirAtaque(e, {alvo:id, onde, bombas:p.bombas}); pintar();
        }));
        /* --- onde --- */
        corpo.appendChild(el('div',{class:'fase-rot', texto:_t('Onde atacar')}));
        corpo.appendChild(opcoes(P.ONDE_ATAQUE.map(o=>({
          id:o.id, rot:_t(o.rot),
          /* nos arredores do estádio DELES o mando é deles, e a cena
             abre com a gente do lado visitante — que é o que a gente é */
          nota: o.id === 'arredores'
            ? _t('a beira do estádio deles, e lá a gente é o visitante')
            : _t(o.nota)

        })), onde, id=>{
          onde = id;
          P.definirAtaque(e, {alvo:p.alvoTorcida, onde, bombas:p.bombas});
          pintar();
        }));
        if(onde !== 'arredores') corpo.appendChild(campoDoBote(p, pintar));
      }

      /* --- quantos vão --- */
      corpo.appendChild(el('div',{class:'fase-rot', texto:_t('Quantos vão')}));
      corpo.appendChild(el('div',{class:'linha-dado', html:
        `<span>${_t('Querem ir')}</span><b>${est.interessados} `+
        `<span class="fraco">${_t('de {n} aptos', {n:est.aptos})}</span></b>`}));
      corpo.appendChild(el('div',{class:'linha-dado', html:
        medidor(_t('Vontade de viajar'), Math.round(est.vontade*100), 100,
                est.vontade>0.5?'var(--verde)':'var(--ouro)')}));
      const passo = Math.max(1, Math.round(est.interessados/10));
      const linha = el('div',{class:'contador'});
      const bMenos = el('button',{texto:'−'}), bMais = el('button',{texto:'+'});
      bMenos.disabled = est.vao <= est.minimo;
      bMais.disabled  = est.vao >= est.interessados;
      bMenos.onclick = ()=>{ p.caravana = Math.max(est.minimo, est.vao - passo);
                             p.decidido = false; pintar(); };
      bMais.onclick  = ()=>{ p.caravana = Math.min(est.interessados, est.vao + passo);
                             p.decidido = false; pintar(); };
      linha.append(bMenos, el('b',{texto:String(est.vao)}), bMais,
        el('small',{texto:_t('embarcam · mínimo {n}', {n:est.minimo})}));
      corpo.appendChild(linha);
      corpo.appendChild(el('div',{class:'linha-dado', html:
        `<span>${_t('Por cabeça')}</span><b>${U.dinheiro(est.porCabeca)}</b>`}));
      corpo.appendChild(el('div',{class:'linha-dado', html:
        `<span>${_t('Ônibus e pedágio')}</span><b>${U.dinheiro(est.bruto)}</b>`}));
      corpo.appendChild(el('div',{class:'linha-dado', html:
        `<span>${_t('Rateio entre os que vão')}</span>`+
        `<b class="positivo">${U.dinheiro(est.rateio)}</b>`}));
      corpo.appendChild(el('div',{class:'linha-dado total', html:
        `<span>${_t('Sai do caixa')}</span>`+
        `<b class="negativo">${U.dinheiro(-est.custo)}</b>`}));

      /* --- por qual estrada --- */
      corpo.appendChild(el('div',{class:'fase-rot', texto:_t('Por qual estrada')}));
      corpo.appendChild(opcoes(listaRotas.map(r=>({
        id:r.id, rot:_t(r.nome), custo:Math.round(r.custo*0.4),
        nota:`${r.nota}${r.risco ? _t(' · risco de emboscada {n}', {n:Math.round(r.risco)})
                                 : _t(' · sem território hostil')}`
      })), (p.rota || listaRotas[0].id),
        id=>{ p.rota = id; p.decidido = false; pintar(); }));
      const r = P.rotaEscolhida(e);
      if(r && r.cidades.length > 1)
        corpo.appendChild(el('div',{class:'trajeto', html:
          r.cidades.map((c,i)=>{
            const nome = (TO.mundo.cidade(c)||{}).nome || c;
            const hostil = P.hostilidade(e, c);
            return `<span class="parada${i===0?' saida':''}${
              i===r.cidades.length-1?' chegada':''}${hostil>40?' hostil':''}`+
              `">${nome}</span>`;
          }).join('<i>›</i>')}));

      /* --- AJUDA DE ALIADO NA PRAÇA DELES (pedido do dono, 08/09/2026) ---
         a resposta vem na hora, com o tipo de ajuda; um pedido por jogo */
      const aliadas = P.aliadasNaPracaDeles(e);
      const ajuda = P.ajudaDe(e);
      corpo.appendChild(el('div',{class:'fase-rot', texto:_t('Ajuda de aliado na praça deles')}));
      const NIVEL_ROT = {nada:_t('não vai receber a gente'), hospedar:_t('só hospedagem'),
                         escolta:_t('hospedagem e escolta'), churrasco:_t('escolta e churrasco')};
      if(ajuda){
        const rec = P.recepcaoDe(ajuda.nivel);
        corpo.appendChild(el('div',{class:'linha-dado', html:
          `<span>${_t('{torcida} respondeu: <b>{resposta}</b>', {torcida:linkTorcida(ajuda.aliado, ajuda.nome),
             resposta:NIVEL_ROT[ajuda.nivel] || ajuda.nivel})}</span>`+
          `<b class="${ajuda.nivel==='nada'?'negativo':'positivo'}">`+
          `${_t('{n} rel.', {n:(rec.relacao>0?'+':'')+rec.relacao})}`+
          `${ajuda.moral ? _t(' · +{n} moral', {n:ajuda.moral}) : ''}`+
          `${ajuda.escolta ? _t(' · {n} na escolta', {n:ajuda.escolta}) : ''}</b>`}));
      } else if(P.semRecepcao && P.semRecepcao(e) && j && !j.casa){
        /* clássico na nossa praça ou praça com subsede nossa: ninguém
           recebe (dono, 16/10/2026) */
        corpo.appendChild(el('div',{class:'linha-dado', html:
          `<span class="fraco">${j.mapaAdv === e.torcida.mapa
            ? _t('O jogo é na nossa praça: a caravana sai da nossa sede, ninguém precisa receber a gente.')
            : _t('Temos subsede em {cidade}: a caravana fica nela.', {cidade:j.cidadeAdv || j.mapaAdv})}</span>`}));
      } else if(!aliadas.length){
        corpo.appendChild(el('div',{class:'linha-dado', html:
          `<span class="fraco">${j.cidadeAdv
            ? _t('Nenhuma aliada em {cidade} — só aliada de verdade (relação 20+) ou irmã de clube recebe', {cidade:j.cidadeAdv})
            : _t('Nenhuma aliada lá — só aliada de verdade (relação 20+) ou irmã de clube recebe')}</span>`}));
      } else {
        const bloco = el('div',{class:'bloco-recepcao'});
        for(const a of aliadas){
          const linha = el('div',{class:'rec-aliado'});
          linha.appendChild(el('div',{class:'rec-nome', html:
            `<b>${linkTorcida(a.id, a.nome)}</b> <span class="fraco">${_t('· relação {n}', {n:Math.round(a.relacao)})}`+
            `${a.irma ? _t(' · irmã de clube') : ''}</span>`}));
          const bts = el('div',{class:'rec-botoes'});
          const b = el('button',{class:'rec-bt on', html:
            _t('Pedir ajuda<small>a resposta vem na hora · pesa na relação</small>')});
          b.onclick = ()=>{
            const r = P.pedirAjuda(e, a.id);
            if(!r) return;
            aviso(r.nivel === 'nada'
              ? _t('A {nome} não vai receber a gente.', {nome:r.nome})
              : _t('A {nome} topou: {nivel}.', {nome:r.nome, nivel:NIVEL_ROT[r.nivel]}),
              r.nivel === 'nada' ? 'ruim' : 'boa');
            TO.estado.salvar(); pintarTopo(); pintar();
          };
          bts.appendChild(b);
          linha.appendChild(bts);
          bloco.appendChild(linha);
        }
        corpo.appendChild(bloco);
      }

      /* --- quantas bombas --- */
      const temBomba = (e.estoque||{}).bombas || 0;
      corpo.appendChild(el('div',{class:'fase-rot', texto:_t('Quantas bombas')}));
      const lb = el('div',{class:'contador'});
      const bB = el('button',{texto:'−'}), bM = el('button',{texto:'+'});
      const leva = U.limitar(p.bombas || 0, 0, temBomba);
      bB.disabled = leva <= 0;
      bM.disabled = leva >= temBomba;
      bB.onclick = ()=>{ p.bombas = Math.max(0, leva-1); p.decidido=false; pintar(); };
      bM.onclick = ()=>{ p.bombas = Math.min(temBomba, leva+1); p.decidido=false; pintar(); };
      lb.append(bB, el('b',{texto:String(leva)}), bM,
        el('small',{texto: temBomba ? _t('de {n} no estoque', {n:temBomba})
                                    : _t('não temos bomba no estoque')}));
      corpo.appendChild(lb);

      /* --- o resumo, com as duas decisões --- */
      const ondeRot = _t((P.ONDE_ATAQUE.find(o=>o.id === onde)||{}).rot || '');
      corpo.appendChild(el('div',{class:'linha-dado total', html:
        `<span>${_t('{n} para {cidade} por {rota}', {n:est.vao, cidade:j.cidadeAdv || _t('fora'),
                    rota:(r||{}).nome ? _t(r.nome) : '—'})}`+
        `${leva ? _tn(leva, ', com {n} bomba', ', com {n} bombas') : ''}`+
        (briga && alvo ? _t(' · em cima da {nome} {onde}', {nome:alvo.nome,
                            onde:ondeRot.toLowerCase()}) : '')+
        `</span><b class="negativo">${U.dinheiro(-est.custo)}</b>`}));
    };

    pintar();
    fechar = modal(_t('Caravana'),
      _t('{adv} · semana {s}', {adv:(e.proximoJogo||{}).mandante ? e.proximoJogo.mandante.nome : _t('Fora'),
                                 s:e.data.semana}), corpo,
      /* CONFIRMAR NÃO COBRA. `confirmar` fecha o plano e paga recepção e
         investida; a estrada continua sendo compromisso da semana, e
         cobrá-la aqui seria o lançamento duplicado. */
      [[_t('Confirmar'), ()=>{
        const est = P.estimativaCaravana(e);
        P.confirmar(e);
        aviso(_t('Caravana fechada: {n} para {cidade}.', {n:est.vao, cidade:(e.proximoJogo||{}).cidadeAdv}),
              'boa');
        confirmarDecisao();
        TO.estado.salvar();
        redesenhar();
      }]], 'media');
    return fechar;
  }

  /* =======================================================
     A TELA DO ATAQUE — três perguntas, e só três

     Mesma forma da caravana (§8.23) e pelo mesmo motivo: a pergunta do
     feed tinha três campos e mandava o jogador procurar os três dentro
     da Gestão inteira. Quem, onde, quantas bombas — e o resumo.

     REGRA NENHUMA MORA AQUI. Alvo, local e bomba já eram campos do
     plano; quem os escreve é `definirAtaque`, no planejamento, que é o
     único lugar que sabe da trela do delegado.
     ======================================================= */
  const DIA_DA_SEMANA = ['','segunda','terça','quarta','quinta','sexta',
                         'sábado','domingo'];

  /* RAZÃO DE FALHA NUNCA VIRA TEXTO PRO JOGADOR (§8.30). Uma tela faz
     uma de duas coisas: entrega o conteúdo, ou não se oferece. Aqui
     havia um `aviso(…,'ruim')` com o texto de uma validação de lista
     vazia, e ele chegava por cima da pergunta pré-jogo, no lugar da
     tela que o botão prometia abrir. Hoje o
     botão nem é oferecido nesse caso (`botoesDoPlano`), então isto é
     inalcançável; se acontecer, é bug, e bug vai pro console. */
  function abrirAtaque(ctx){
    const e = E(), P = TO.planejamento;
    /* O RELATÓRIO DO DIA É UM SÓ (decisão do dono), então a tela recebe
       GRUPOS: cada jogo relevante traz seus alvos, e o alvo escolhido
       carrega o jogo a que pertence — nosso (plano) ou alheio
       (investida daquele jogo). */
    let lista;
    if(ctx && ctx.grupos && ctx.grupos.length){
      lista = [];
      const vistos = new Set();
      for(const g of ctx.grupos){
        const doJogo = new Set(
          [...TO.mundo.torcidasDe(g.casa), ...TO.mundo.torcidasDe(g.vis)]
            .map(o=>o.id));
        for(const a of P.alvosNaRua(e, {dia:g.dia})){
          if(!doJogo.has(a.id) || vistos.has(a.id)) continue;
          vistos.add(a.id);
          lista.push(Object.assign({}, a, {chaveJogo:g.chaveJogo, dia:g.dia}));
        }
      }
      lista.sort((a,b)=>a.relacao-b.relacao);
    } else {
      lista = P.alvosDoAtaque(e, ctx);
    }
    if(!lista.length){
      console.warn('[ataque] tela pedida sem alvo nenhum', ctx);
      return {cancelado:true};
    }
    const p = P.plano(e);
    /* abre no que o plano já tem; sem alvo, no mais quente da lista */
    let alvo = lista.find(x=>x.id === p.alvoTorcida) ? p.alvoTorcida : lista[0].id;
    let onde = P.ondeDoPlano(p);
    let bombas = U.limitar(p.bombas || 0, 0, (e.estoque||{}).bombas || 0);
    let efetivo = null;
    const corpo = el('div');
    const diaDoEvento = ()=> {
      const a = lista.find(x=>x.id === alvo) || {};
      return a.dia || (ctx && ctx.dia) || ((e.proximoJogo||{}).dia) || 6;
    };

    const pintar = ()=>{
      corpo.innerHTML = '';
      const j = e.proximoJogo || {};

      /* --- 1: quem atacar --- */
      corpo.appendChild(el('div',{class:'fase-rot', texto:_t('Quem atacar')}));
      corpo.appendChild(opcoes(lista.map(a=>({
        id:a.id, rot:linkTorcida(a.id, a.nome) + (a.aliada ? _t(' · aliada') : ''),
        /* o efetivo é ESTIMATIVA, em faixa, como o olheiro dá: número
           exato de bonde alheio é coisa que ninguém tem */
        nota:_t('{faixa} na rua · relação {r}', {faixa:faixaT(a.faixa), r:Math.round(a.relacao)})+
             (a.deFora ? _t(' · caravana de fora') : '')
      })), alvo, id=>{ alvo = id; pintar(); }));

      /* --- 2: onde atacar --- */
      corpo.appendChild(el('div',{class:'fase-rot', texto:_t('Onde atacar')}));
      corpo.appendChild(opcoes(P.ONDE_ATAQUE.map(o=>({
        id:o.id, rot:_t(o.rot), nota:_t(o.nota)
      })), onde, id=>{ onde = id; pintar(); }));
      if(onde !== 'arredores') corpo.appendChild(campoDoBote(p, pintar));

      /* --- 3: quantos vão --- */
      const f = P.efetivoDoAtaque(e);
      if(efetivo == null) efetivo = f.teto;
      corpo.appendChild(el('div',{class:'fase-rot', texto:_t('Quantos vão atacar')}));
      const le = el('div',{class:'contador'});
      const eB = el('button',{texto:'−'}), eM = el('button',{texto:'+'});
      const passo = Math.max(1, Math.round(f.teto/10));
      eB.disabled = efetivo <= f.piso;
      eM.disabled = efetivo >= f.teto;
      eB.onclick = ()=>{ efetivo = Math.max(f.piso, efetivo - passo); pintar(); };
      eM.onclick = ()=>{ efetivo = Math.min(f.teto, efetivo + passo); pintar(); };
      /* QUANTIDADE EQUIVALENTE (decisão do autor): iguala o nosso
         efetivo ao da torcida selecionada — e vencer em menor número
         rende mais prestígio; em maior número, menos. */
      const bEq = el('button',{class:'bt', texto:_t('Quantidade equivalente')});
      bEq.onclick = ()=>{
        const a2 = lista.find(x=>x.id === alvo);
        if(a2 && a2.n) efetivo = U.limitar(Math.round(a2.n), f.piso, f.teto);
        pintar();
      };
      le.append(eB, el('b',{texto:String(efetivo)}), eM, bEq,
        el('small',{texto:_t('de {teto} que saem de casa · mínimo {piso} · vencer em menor número rende mais prestígio',
          {teto:f.teto, piso:f.piso})}));
      corpo.appendChild(le);

      /* --- 4: quantas bombas --- */
      const tem = (e.estoque||{}).bombas || 0;
      const podeComprar = Math.floor(Math.max(0, e.dinheiro) /
                                     TO.patrimonio.precoBomba(e));
      const teto = tem + podeComprar;
      corpo.appendChild(el('div',{class:'fase-rot', texto:_t('Quantas bombas')}));
      const lb = el('div',{class:'contador'});
      const bB = el('button',{texto:'−'}), bM = el('button',{texto:'+'});
      bB.disabled = bombas <= 0;
      bM.disabled = bombas >= teto;
      bB.onclick = ()=>{ bombas = Math.max(0, bombas-1); pintar(); };
      bM.onclick = ()=>{ bombas = Math.min(teto, bombas+1); pintar(); };
      const custoExtra = Math.max(0, bombas - tem) * TO.patrimonio.precoBomba(e);
      lb.append(bB, el('b',{texto:String(bombas)}), bM,
        el('small',{texto:_t('{n} no estoque', {n:tem})+
          (custoExtra ? _t(' · comprar {n} por {valor}', {n:bombas-tem, valor:U.dinheiro(custoExtra)})
                      : '')}));
      corpo.appendChild(lb);

      /* --- o resumo --- */
      const a = lista.find(x=>x.id === alvo) || {};
      const o = P.ONDE_ATAQUE.find(x=>x.id === onde) || {};
      corpo.appendChild(el('div',{class:'linha-dado total', html:
        `<span>${_t('{n} nossos contra a {nome} {onde}', {n:efetivo, nome:a.nome||'—',
                    onde:_t(o.rot||'').toLowerCase()})}`+
        `${bombas ? _tn(bombas, ', com {n} bomba', ', com {n} bombas') : ''}</span>`+
        `<b>${_t(DIA_DA_SEMANA[diaDoEvento()] || 'sábado')}</b>`}));
      if(a.aliada)
        corpo.appendChild(el('div',{class:'linha-dado', html:
          `<span class="negativo">${_t('É aliada nossa. Bater nela derruba a relação de vez.')}</span>`}));
    };

    pintar();
    return modal(_t('Atacar'),
      _t('{adv} · semana {s}', {adv:(e.proximoJogo||{}).mandante ? e.proximoJogo.mandante.nome : _t('Jogo'),
                                 s:e.data.semana}), corpo,
      [[_t('Confirmar'), ()=>{
        /* bomba que falta no estoque é comprada agora, R$ 120 cada */
        const falta = Math.max(0, bombas - ((e.estoque||{}).bombas || 0));
        if(falta) TO.patrimonio.comprarBombas(e, falta);
        const escolhidoNaLista = lista.find(x=>x.id === alvo) || {};
        const chaveDoAlvo = escolhidoNaLista.chaveJogo ||
                            (ctx && ctx.chaveJogo) || null;
        if(chaveDoAlvo){
          /* ataque num jogo alheio da praça é INVESTIDA daquele jogo — o
             plano do nosso jogo não entra nessa briga */
          const p2 = TO.planejamento.plano(e);
          const f2 = TO.planejamento.efetivoDoAtaque(e);
          p2.bombas = U.limitar(bombas, 0, (e.estoque||{}).bombas || 0);
          if(efetivo != null)
            p2.efetivoAtaque = U.limitar(efetivo, f2.piso, f2.teto);
          /* o ONDE escolhido vale pra investida também: concentração
             abre a praça, pista abre a rua, arredores abre os arredores */
          const oc = P.ONDE_ATAQUE.find(x=>x.id === onde) || P.ONDE_ATAQUE[2];
          TO.planejamento.definirInvestida(e, chaveDoAlvo,
            {alvo, como:oc.como, olheiro:oc.olheiro});
        }
        else TO.planejamento.definirAtaque(e,
          {ctx, alvo, onde, bombas, efetivo});
        const a = lista.find(x=>x.id === alvo) || {};
        const o = P.ONDE_ATAQUE.find(x=>x.id === onde) || {};
        aviso(_t('Marcado: {nome} {onde}.', {nome:a.nome, onde:_t(o.rot||'').toLowerCase()}), 'boa');
        confirmarDecisao();
        TO.estado.salvar();
        redesenhar();
      }]], 'media');
  }

  /* =======================================================
     O PERFIL DO MEMBRO (decisão do dono, 21/08/2026)
     Duas portas viraram uma. A ficha era só leitura e as ações
     moravam noutro botão que ninguém achava — agora o perfil é
     o lugar: abre com dois cliques no nome, mostra o dossiê e
     resolve ali mesmo o que está pendente (fiança, promoção).
     O corpo se repinta sozinho depois de cada ação, pra ficha
     mostrar na hora o cargo novo ou o cara solto.
     ======================================================= */
  function abrirFicha(m){
    const corpo = el('div');
    let fechar = null;

    /* um botão de pendência: o que é, quanto custa, e por que não dá */
    const pendencia = (rot, nota, custo, trava, aoClicar)=>{
      const b = el('button',{class:'oferta'+(trava?' travada':'')});
      b.innerHTML =
        `<span class="txt"><b>${rot}</b>${nota?`<small>${nota}</small>`:''}</span>
         <span class="preco">${custo ? U.dinheiro(custo) : ''}</span>`;
      if(trava) b.appendChild(el('small',{class:'trava', texto:trava}));
      b.disabled = !!trava;
      b.onclick = aoClicar;
      return b;
    };

    const pintar = ()=>{
      const e = E();
      corpo.innerHTML = '';
      const C = TO.membros.CARGOS[m.cargo];

      /* O QUE ESTÁ PENDENTE VEM PRIMEIRO: quem abre o perfil de um
         preso quer soltar o cara, não ler a mensalidade dele */
      const pend = [];
      if(m.preso){
        const dias = TO.membros.diasPresos(m);
        pend.push(pendencia(_t('Pagar fiança'),
          dias != null ? _tn(dias, 'preso há {n} dia — a fiança sobe a cada dia',
                                   'preso há {n} dias — a fiança sobe a cada dia')
                       : _t('tira ele hoje da cadeia'),
          TO.membros.fianca(m),
          e.dinheiro < TO.membros.fianca(m) ? _t('sem caixa') : '',
          ()=>{
            const r = TO.membros.resgatar(e, m);
            aviso(r.ok ? _t('{nome} está solto', {nome:TO.membros.nomeDe(m)}) : r.motivo,
                  r.ok ? 'boa' : 'ruim');
            pintar(); redesenhar();
          }));
      }
      const p = TO.membros.podePromover(e, m);
      if(p.ok)
        pend.push(pendencia(_t('Promover pra {cargo}', {cargo:_t(TO.membros.CARGOS[p.para].nome)}),
          _t('bateu XP, força e defesa do cargo'), p.custo || 0, '',
          ()=>{
            const r = TO.membros.promover(e, m);
            aviso(r.ok ? _t('{nome} promovido', {nome:TO.membros.nomeDe(m)}) : r.motivo,
                  r.ok ? 'boa' : 'ruim');
            pintar(); redesenhar();
          }));
      else if(p.veterano && !m.veterano)
        /* GDD §5.2: sem vaga na Diretoria o caminho é Veterano */
        pend.push(pendencia(_t('Dar galões de Veterano'),
          _t('Diretoria lotada — ganha +2 de força e +2 de defesa'), null, '',
          ()=>{
            const r = TO.membros.promover(e, m);
            aviso(r.ok ? _t('{nome} virou Veterano', {nome:TO.membros.nomeDe(m)}) : r.motivo,
                  r.ok ? 'boa' : 'ruim');
            pintar(); redesenhar();
          }));
      else if(TO.membros.ACIMA && TO.membros.ACIMA[m.cargo])
        pend.push(pendencia(_t('Promover'), _t('ainda não bate o corte do cargo'),
                            null, p.motivo, ()=>{}));

      if(pend.length){
        corpo.appendChild(el('div',{class:'fase-rot', texto:_t('Pendências')}));
        pend.forEach(b=>corpo.appendChild(b));
      }

      /* O DOSSIÊ EM COLUNA ÚNICA (layout aprovado pelo dono, 10/09/2026):
         cabeçalho com as iniciais nas cores da torcida, etiquetas,
         barras grandes, os números da carreira e a linha do tempo */
      const teto = TO.membros.tetoDe(m);
      const sit = m.preso ? _t('Preso') : m.ferido ? _tn(m.ferido.dias, 'Ferido · {n} dia', 'Ferido · {n} dias')
                : m.naFila ? _t('Escalado pro treino de hoje') : _t('De pé');
      const velho = m.idade != null && m.idade >= TO.membros.IDADE_DECLINIO;
      const cores = TO.mundo.coresDaTorcida(e.torcida);
      const nomeC = TO.membros.nomeCompletoDe(m) || TO.membros.nomeDe(m);
      const iniciais = TO.membros.nomeDe(m).split(/\s+/).map(x=>x[0]).join('').slice(0,2).toUpperCase();
      const tags = [_t(C.nome) + (m.veterano ? _t(' · Veterano') : ''), `${m.idade != null ? _t('{n} anos', {n:m.idade}) : ''}${velho ? _t(' · em declínio') : ''}`,
                    sit, m.filial ? _t('Subsede {cidade}', {cidade:TO.financeiro.nomeCidade(m.filial)}) : _t('Sede'), m.arquetipo ? _t(m.arquetipo) : ''].filter(Boolean);
      const cab = el('div',{class:'pm-cab'});
      const av = el('div',{class:'pm-av', texto:iniciais}); av.style.background = cores.cor || '#444'; av.style.color = cores.cor2 || '#fff';
      cab.appendChild(av);
      cab.appendChild(el('div',{class:'pm-id', html:`<h2>${nomeC}</h2><div class="pm-tags">${tags.map(t=>`<span class="tag${t===sit?(m.preso?' pm':m.ferido?' ruim':' ok'):''}">${t}</span>`).join('')}</div>`}));
      corpo.insertBefore(cab, corpo.firstChild);
      /* as barras: força e defesa contra o teto, XP contra o corte do cargo */
      const barra = (rot, v, max, cor, txt)=> `<div class="pm-f"><span>${rot}</span><div class="barra-g"><i style="width:${Math.round(100*U.limitar(v/max,0,1))}%;background:${cor}"></i></div><b>${txt}</b></div>`;
      corpo.appendChild(el('div',{class:'pm-forca', html:
        barra(_t('Força'), m.forca, teto, 'var(--verde)', `${m.forca}<small>/${teto}</small>`)+
        barra(_t('Defesa'), m.defesa, teto, 'var(--ouro)', `${m.defesa}<small>/${teto}</small>`)+
        (C.xpPromo ? barra(_t('XP pro próximo cargo'), m.xp, C.xpPromo, 'var(--azul)', `${m.xp}<small>/${C.xpPromo}</small>`)
                   : barra('XP', m.xp, Math.max(1, m.xp), 'var(--azul)', String(m.xp)))+
        (m.desgaste ? `<small class="pm-nota negativo">${_t('desgaste: −{n} no teto', {n:m.desgaste.toFixed(1)})}</small>` : '')}));
      /* OS NÚMEROS DA CARREIRA SAEM DO TIPO, NÃO DA PROSA
         (conserto de 21/09/2026). A conta era regex por cima da
         frase e contava errado — dá pra medir:
           · lesão com sequela → DUAS feridas (as duas linhas casavam
             `/ferid|sequela/`);
           · prisão → DUAS prisões (a da pena e a do "voltou da cadeia");
           · "Pendurou a bandeira aos 38 anos" → contada como FAIXA
             PRODUZIDA e pintada de ouro, porque casava `/bandeira/`.
         Agora cada evento nasce com `t` (ver `anotar` em membros.js).
         Save antigo guarda string pura: `tipoDoEvento` devolve esses
         ao ramo velho, que continua errado pro que já está gravado —
         mas é o que existe, e não dá pra adivinhar o tipo depois. */
      const h = m.historico || [];
      const conta = t => h.filter(x => tipoDoEvento(x) === t).length;
      /* "faixas" saiu: NADA por membro produz faixa — o contador só
         via a linha da aposentadoria. No lugar, sequelas, que é
         cicatriz de carreira de verdade e tem evento próprio. */
      const nums = [[conta('ferido'), _t('feridas')], [conta('preso'), _t('prisões')],
                    [conta('promovido'), _t('promoções')], [conta('sequela'), _t('sequelas')],
                    [U.dinheiro(C.mensalidade).replace('R$ ',''), _t('mensalidade')]];
      corpo.appendChild(el('div',{class:'pm-nums', html:nums.map(([v,r])=>`<div><b>${v}</b><span>${r}</span></div>`).join('')}));
      /* a linha do tempo: do mais recente pro mais antigo, com a cor do tipo */
      const COR_EV = {ferido:'vermelho', sequela:'vermelho', preso:'pm',
                      advogado:'pm', volta:'pm', promovido:'verde',
                      aposentou:'ouro', idade:'fraco'};
      const linha = el('div',{class:'pm-linha'});
      if(!h.length) linha.appendChild(el('div',{class:'fraco', texto:_t('Sem registro ainda: a história começa na primeira briga.')}));
      for(const x of h.slice().reverse().slice(0, 40))
        linha.appendChild(el('div',{class:'pm-ev '+(COR_EV[tipoDoEvento(x)] || 'fraco'),
          html:`<i></i><p>${textoDoEvento(x)}</p>`}));
      corpo.appendChild(el('div',{class:'fase-rot', texto:_t('Linha do tempo'), estilo:{paddingTop:'12px'}}));
      corpo.appendChild(linha);
    };

    pintar();
    fechar = modal(_t('Perfil do membro'), _t(TO.membros.cargoNome(m)), corpo, null, 'media');
    return fechar;
  }

  /* =======================================================
     O PERFIL DA TORCIDA (crivo do dono, 31/08/2026)
     Overlay por cima de onde você estiver. Toda torcida tem o
     seu: visão geral, patrimônio, MEMBROS (a mesma tabela de
     Torcida > Membros — o elenco fixo é universal), brigas e
     finanças com o extrato de verdade. O nome da torcida nas
     tabelas e quadros do jogo abre isto (só tabelas e quadros,
     por ordem do dono — texto corrido fica de fora).
     ======================================================= */
  const linkTorcida = (id, nome) =>
    id ? `<span class="t-link" data-torcida="${id}">${nome}</span>` : nome;

  /* O ESCUDO NO LUGAR DO QUADRADINHO (pedido do dono, 01/09/2026):
     onde houver escudo em img/escudos/ ele entra no lugar do chip de
     cor; sem arquivo, o quadradinho de cor continua — os discos das
     cenas ficam como estão, por ordem do dono. clube-<id>.png vem da
     coleção importada; torcida-<id>.png espera o pack do dono. */
  /* no jogo de arquivo único as imagens dinâmicas moram num dicionário
     embutido pelo empacotador; servido normal, o caminho vale como é */
  const IMG = caminho =>
    TO.imagem(caminho);
  const escudoDe = (tipo, id) => {
    const m = (TO.dados.escudos||{})[tipo === 'c' ? 'clubes' : 'torcidas'];
    return m && id && m[id]
      ? IMG(`img/escudos/${tipo === 'c' ? 'clube' : 'torcida'}-${id}.png`)
      : null;
  };
  const chipClube = (id, cor) => {
    const src = escudoDe('c', id);
    return src ? `<img class="to-escudo" src="${src}" alt="">`
               : `<i class="to-chip" style="background:${cor}"></i>`;
  };
  const chipTorcida = (id, cor) => {
    const src = escudoDe('t', id);
    return src ? `<img class="to-escudo" src="${src}" alt="">`
               : `<i class="to-chip" style="background:${cor}"></i>`;
  };

  /* o link da CIDADE (pedido do dono, 31/08/2026): mesmo cano do link
     de torcida, abrindo o perfil da praça */
  const linkCidade = (id, nome) =>
    id ? `<span class="c-link" data-cidade="${id}">${nome}</span>` : nome;
  const cidadePorNome = nome =>
    (TO.dados.cidades||[]).find(c=>c.nome === nome) || null;
  const linkCidadePorNome = nome => {
    const c = nome && cidadePorNome(nome);
    return c ? linkCidade(c.id, nome) : (nome || '');
  };

  /* A ONDA 2 (ordem do dono, 31/08/2026): o nome de torcida — e agora
     o de cidade — no TEXTO CORRIDO das mensagens também vira link. O
     texto puro é escapado e os nomes conhecidos são casados do maior
     pro menor — "Fúria Jovem do Botafogo" ganha de "Fúria". Cidade
     homônima de CLUBE fica fora do texto corrido (num "ABC × Fortaleza"
     o Fortaleza é o clube, não a praça); torcida homônima de cidade
     ganha da cidade. */
  let _rxNomes = null, _alvoPorNome = null;
  function regexDeNomes(){
    if(_rxNomes) return _rxNomes;
    _alvoPorNome = {};
    const clubes = new Set((TO.dados.times||[]).map(t=>t.nome));
    /* praça chamada "Zona Norte" fica fora: no texto corrido "Zona Norte"
       é quase sempre a zona de uma torcida (feed das torcidas, 30/09/2026) */
    for(const c of (TO.dados.cidades||[]))
      if(c.nome && !clubes.has(c.nome) && !/^Zona /.test(c.nome))
        _alvoPorNome[c.nome] = {tipo:'c', id:c.id};
    for(const o of TO.mundo.jogaveis())
      if(!o.incompleta && o.nome)
        _alvoPorNome[o.nome] = {tipo:'t', id:o.id};
    const esc = s=>s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const nomes = Object.keys(_alvoPorNome)
      .sort((a,b)=>b.length - a.length);
    _rxNomes = new RegExp('('+nomes.map(esc).join('|')+')', 'g');
    return _rxNomes;
  }
  const escHTML = s => String(s == null ? '' : s)
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  function linkificarNomes(txt){
    if(!txt) return '';
    const rx = regexDeNomes();
    return escHTML(txt).replace(rx, n=>{
      const a = _alvoPorNome[n];
      return a.tipo === 'c' ? linkCidade(a.id, n) : linkTorcida(a.id, n);
    });
  }

  let abaPerfilT = 'visao';
  function abrirPerfilTorcida(id){
    const e = E();
    if(!e || !id || id === true) return;
    const nossa = id === e.torcida.id;
    const o = TO.mundo.torcida(id);
    const t = nossa ? null : TO.relacoes.mundo(e)[id];
    if(!o || (!nossa && !t)) return;
    abaPerfilT = 'visao';
    const clube = TO.mundo.time(o.clubeId) || {};
    const cidade = (TO.mundo.cidade(o.mapa)||{}).nome || o.mapa || '';
    const cores = TO.mundo.coresDaTorcida(o);
    const corpo = el('div',{class:'perfil-torcida'});

    const linhaD = (rot, val)=>`<div class="linha-dado"><span>${rot}</span>`+
                               `<b>${val}</b></div>`;
    const nomeCid = c => (TO.financeiro.nomeCidade &&
                          TO.financeiro.nomeCidade(c)) || c;

    const abaVisao = ()=>{
      const cx = el('div');
      const membros = nossa ? e.membros.length : t.membros;
      const dePe = nossa ? TO.membros.aptosParaOEstadio(e).length
                         : TO.relacoes.disponiveisIA(e, id);
      const moral = nossa ? e.indicadores.moral : t.moral;
      const prest = nossa ? e.indicadores.prestigio : t.prestigio;
      const p = TO.relacoes.placarDoAno(e, id) || {v:0, d:0};
      const irmas = (o.irmas||[]).map(x=>{
        const ir = TO.mundo.torcida(x);
        return ir ? linkTorcida(ir.id, ir.nome) : null;
      }).filter(Boolean);
      const fund = o.fundacaoDia
        ? `${o.fundacaoDia}/${String(o.fundacaoMes).padStart(2,'0')}` : '—';
      cx.innerHTML =
        linhaD(_t('Clube'), clube.nome
          ? `${chipClube(o.clubeId, (clube.cores||[])[0] || '#888')}${clube.nome}`
          : '—') +
        linhaD(_t('cidade::Praça'), linkCidade(o.mapa, cidade)) +
        linhaD(_t('Fundação'), fund) +
        linhaD(_t('Membros'), `${Math.round(membros)} `+
          `<small class="fraco">${_t('· {n} de pé', {n:dePe})}</small>`) +
        linhaD(_t('Moral'), `${Math.round(moral*5)} <small class="fraco">${_t('de 100')}</small>`) +
        linhaD(_t('Prestígio'), `${Math.round(prest*5)} <small class="fraco">${_t('de 100')}</small>`) +
        (nossa ? '' : linhaD(_t('Relação com a gente'),
          Math.round(TO.relacoes.nivel(e, id)))) +
        linhaD(_t('Brigas no ano'), `${_t('{v}V · {d}D', {v:p.v, d:p.d})} `+
          `<small class="fraco">${_t('saldo {n}', {n:(p.v - p.d >= 0 ? '+' : '')+(p.v - p.d)})}</small>`) +
        (irmas.length ? linhaD(_t('Torcida irmã'), irmas.join(', ')) : '') +
        (TO.eixos && TO.eixos.de(e, id).length
          ? linhaD(_t('Eixos de aliança'), TO.eixos.de(e, id).map(x=>linkEixo(x.id, x.nome)).join(', ')) : '') +
        linhasDePano();
      return cx;
    };
    /* AS FAIXAS E BANDEIRAS NO PERFIL (dono, 09/09/2026): quantas a
       torcida tem na sede e quais ela tomou dos outros */
    const linhasDePano = ()=>{
      const PAT = TO.patrimonio;
      if(!PAT || !PAT.faixasDe) return '';
      let fx, bd;
      if(nossa){ const f = PAT.faixasDe(e); fx = {n:f.nossas.length, tomadas:f.tomadas}; bd = {n:f.bandeiras.nossas.length, tomadas:f.bandeiras.tomadas}; }
      else { const t2 = PAT.faixasIA(e, id) || {}; fx = {n:t2.faixas||0, tomadas:t2.faixasTomadas||[]}; bd = {n:t2.bandeiras||0, tomadas:t2.bandeirasTomadas||[]}; }
      const lista = l => l.length ? ` <small class="fraco">(${l.map(x=>linkTorcida(x.de, x.nome)).join(', ')})</small>` : '';
      return linhaD(_t('Faixas'), _t('{n} na sede', {n:fx.n}) + ' · ' + _tn(fx.tomadas.length, '{n} tomada', '{n} tomadas') + lista(fx.tomadas)) +
             linhaD(_t('Bandeiras'), _t('{n} na sede', {n:bd.n}) + ' · ' + _tn(bd.tomadas.length, '{n} tomada', '{n} tomadas') + lista(bd.tomadas));
    };

    const abaPatrimonio = ()=>{
      const cx = el('div');
      const conta = lista => {
        const por = {};
        for(const x of (lista||[])) por[x.nivel||1] = (por[x.nivel||1]||0)+1;
        const tot = (lista||[]).length;
        return tot ? `${tot} <small class="fraco">(${Object.keys(por)
          .sort().map(nv=>_t('{n}× nível {nv}', {n:por[nv], nv})).join(', ')})</small>` : '—';
      };
      if(nossa){
        const pat = TO.financeiro.patrimonio(e);
        cx.innerHTML =
          linhaD(_t('Sede'), e.torcida.sedeNivel > 0 ? _t('nível {n}', {n:e.torcida.sedeNivel}) : _t('nenhuma — ponto de encontro')) +
          linhaD(_t('Bares'), conta(pat.bares)) +
          linhaD(_t('Lojas'), conta(pat.lojas)) +
          linhaD(_t('Subsedes na cidade'), conta(pat.subsedes)) +
          ((pat.filiais||[]).map(f=>linhaD(
            _t('Subsede — {cidade}', {cidade:linkCidade(f.cidade, nomeCid(f.cidade))}),
            _t('nível {n} · núcleo {m}', {n:f.nivel, m:TO.membros.daFilial
              ? TO.membros.daFilial(e, f.cidade).length
              : e.membros.filter(m=>m.filial === f.cidade).length}))).join('')) +
          linhaD(_t('Ônibus'), TO.financeiro.onibusDe(e) || '—') +
          linhaD(_t('Professores de MMA'), TO.financeiro.professoresDe(e) || '—') +
          linhaD(_t('Advogados'), TO.financeiro.advogadosDe(e) || '—') +
          linhaD(_t('Bombas'), TO.patrimonio.bombas(e)) +
          linhaD(_t('Fábrica de material'), pat.fabrica ? _t('sim') : '—');
      } else {
        cx.innerHTML =
          linhaD(_t('Sede'), _t('nível {n}', {n:t.sede})) +
          linhaD(_t('Bares'), conta(t.bares)) +
          linhaD(_t('Lojas'), conta(t.lojas)) +
          linhaD(_t('Subsedes na cidade'), t.subsedes || '—') +
          ((t.filiais||[]).map(f=>linhaD(
            _t('Subsede — {cidade}', {cidade:linkCidade(f.cidade, nomeCid(f.cidade))}),
            _t('nível {n} · núcleo {m}', {n:f.nivel, m:f.membros||0}))).join('')) +
          linhaD(_t('Ônibus'), t.onibus || '—') +
          linhaD(_t('Professores de MMA'), TO.relacoes.mmaDe(t) || '—') +
          linhaD(_t('Advogados'), t.advogados || '—') +
          linhaD(_t('Bombas'), t.bombas != null ? t.bombas : '—') +
          linhaD(_t('Fábrica de material'), t.fabrica ? _t('sim') : '—');
      }
      return cx;
    };

    const abaMembros = ()=>{
      const cx = el('div');
      const rows = nossa
        ? e.membros.map(m=>({
            nome: TO.membros.nomeDe(m),
            cargo: _t(TO.membros.cargoNome(m)),
            origem: m.filial ? linkCidade(m.filial, nomeCid(m.filial)) : 'Sede',
            idade: m.idade, forca: m.forca, defesa: m.defesa, xp: m.xp,
            est: m.preso ? 'preso' : m.ferido ? 'ferido' : '',
            sit: m.preso ? _t('Preso · {d}d', {d:TO.membros.diasPresos(m)})
               : m.ferido ? _t('Ferido · {d}d', {d:m.ferido.dias}) : _t('Apto')}))
        : TO.relacoes.elencoDaTorcida(e, id).map(m=>({
            nome: m.nome,
            cargo: _t((TO.membros.CARGOS[m.cargo]||{nome:m.cargo}).nome),
            origem: m.origem ? linkCidade(m.origem, nomeCid(m.origem)) : 'Sede',
            idade: m.idade, forca: m.forca, defesa: m.defesa, xp: m.xp,
            est: m.preso ? 'preso' : m.ferido ? 'ferido' : '',
            sit: m.preso ? _t('Preso · {d}d', {d:m.preso})
               : m.ferido ? _t('Ferido · {d}d', {d:m.ferido}) : _t('Apto')}));
      const temFilial = rows.some(r=>r.origem !== 'Sede');
      for(const r of rows) if(r.origem === 'Sede') r.origem = _t('Sede');
      const tab = el('table',{class:'dados'});
      tab.appendChild(el('thead', null, [el('tr',{html:
        `<th>${_t('Membro')}</th><th>${_t('Função')}</th>${temFilial?`<th>${_t('Origem')}</th>`:''}`+
        `<th>${_t('Idade')}</th><th>${_t('Força')}</th><th>${_t('Defesa')}</th><th>XP</th>`+
        `<th>${_t('Situação')}</th>`})]));
      const tb = el('tbody');
      for(const r of rows)
        tb.appendChild(el('tr',{class: r.est, html:
          `<td>${r.nome}</td><td>${r.cargo}</td>`+
          `${temFilial?`<td>${r.origem}</td>`:''}`+
          `<td class="num">${r.idade != null ? r.idade : '—'}</td>`+
          `<td>${medida(r.forca, 20)}</td><td>${medida(r.defesa, 20)}</td>`+
          `<td class="num">${r.xp}</td><td>${r.sit}</td>`}));
      tab.appendChild(tb);
      cx.appendChild(el('div',{class:'recado',
        html:_tn(rows.length, '<b>{n}</b> membro', '<b>{n}</b> membros')}));
      cx.appendChild(tab);
      return cx;
    };

    const abaBrigas = ()=>{
      const cx = el('div');
      const p = TO.relacoes.placarDoAno(e, id) || {v:0, d:0};
      cx.appendChild(el('div',{class:'recado', html:
        _t('Placar do ano: <b>{v}</b> vitórias · <b>{d}</b> derrotas', {v:p.v, d:p.d})}));
      const minhas = (e.brigasIA||[])
        .filter(x=>(x.a && x.a.id === id) || (x.b && x.b.id === id))
        .slice(0, 12);
      if(!minhas.length)
        cx.appendChild(el('div',{class:'em-construcao',
          texto: nossa ? _t('As nossas brigas moram no feed e no jornal.')
                       : _t('Nenhuma briga registrada por aí.')}));
      for(const x of minhas)
        cx.appendChild(el('div',{class:'transacao', html:
          `<span class="dia">${_t('s{n}', {n:x.semana})}</span>
           <span class="desc">${linkTorcida(x.a.id, x.a.nome)} ${x.a.n} × `+
          `${x.b.n} ${linkTorcida(x.b.id, x.b.nome)}`+
          `${x.cidade ? ` <small class="fraco">· `+
            `${linkCidadePorNome(x.cidade)}</small>` : ''}</span>
           <span class="val ${x.vencedor === o.nome ? 'positivo' : 'negativo'}">`+
          `${x.vencedor === o.nome ? _t('venceu') : _t('perdeu')}`+
          `${x.pano ? ` <small>· ${x.pano.tipo === 'bandeira'
              ? (x.pano.para === o.nome ? _t('tomou a bandeira') : _t('perdeu a bandeira'))
              : (x.pano.para === o.nome ? _t('tomou a faixa') : _t('perdeu a faixa'))}</small>` : ''}</span>`}));
      return cx;
    };

    const abaFinancas = ()=>{
      const cx = el('div');
      if(nossa){
        cx.innerHTML = linhaD(_t('Caixa'), U.dinheiro(e.dinheiro));
        for(const tr of (e.transacoes||[]).slice(0, 15))
          cx.appendChild(el('div',{class:'transacao', html:
            `<span class="dia">${tr.dia}</span>
             <span class="desc">${tr.descricao}</span>
             <span class="val ${tr.valor<0?'negativo':'positivo'}">`+
            `${U.dinheiro(tr.valor)}</span>`}));
      } else {
        /* o balanço delas linha a linha (ordem do dono, 02/09/2026):
           a mesma complexidade do nosso Financeiro */
        const b = TO.relacoes.balanco(t, e, id);
        cx.innerHTML =
          linhaD(_t('Caixa'), U.dinheiro(Math.round(t.caixa))) +
          linhaD(_t('Balanço do mês'), `${U.dinheiro(Math.round(b.rec))} `+
            `<small class="fraco">−${U.dinheiro(Math.round(b.des))
              .replace('R$','R$ ')} = </small>`+
            `${U.dinheiro(Math.round(b.saldo))}`);
        for(const linha of (b.receitas||[]))
          cx.appendChild(el('div',{class:'transacao', html:
            `<span class="dia"></span><span class="desc">${linha.rot}</span>
             <span class="val positivo">${U.dinheiro(linha.v)}</span>`}));
        for(const linha of (b.despesas||[]))
          cx.appendChild(el('div',{class:'transacao', html:
            `<span class="dia"></span><span class="desc">${linha.rot}</span>
             <span class="val negativo">${U.dinheiro(-linha.v)}</span>`}));
        if(!(t.extrato||[]).length)
          cx.appendChild(el('div',{class:'em-construcao',
            texto:_t('O extrato começa a contar daqui pra frente.')}));
        for(const tr of (t.extrato||[]))
          cx.appendChild(el('div',{class:'transacao', html:
            `<span class="dia">${tr.q}</span>
             <span class="desc">${tr.d}</span>
             <span class="val ${tr.v<0?'negativo':'positivo'}">`+
            `${U.dinheiro(tr.v)}</span>`}));
      }
      return cx;
    };

    /* ---- DIPLOMACIA (pedido do dono, 11/09/2026) ----
       Com quem esta torcida anda e com quem se pega. A relação entre
       duas torcidas de IA mora em `relacoesDelas`; a nossa, em
       `relacoes`. Os eixos entram aqui porque é o que explica metade
       das alianças do mapa. */
    const abaDiplomacia = ()=>{
      const cx = el('div');
      const R = TO.relacoes, nos = e.torcida.id;
      const valor = outro => o.id === nos ? R.nivel(e, outro)
        : outro === nos ? R.nivel(e, o.id)
        : R.relacaoDelas(e, o.id, outro);
      const linhas = TO.mundo.jogaveis()
        .filter(p=>!p.incompleta && p.id !== o.id)
        .map(p=>({p, v: valor(p.id), maior: R.ehMaiorRival(e, o.id, p.id),
                  irma: TO.mundo.saoIrmas && TO.mundo.saoIrmas(o.id, p.id)}))
        .map(l=>Object.assign(l, {st: TO.mundo.statusDoValor(l.v)}));

      /* os eixos dela: é deles que vem boa parte das alianças */
      const X = TO.eixos, meus = X ? X.de(e, o.id) : [];
      const cE = cartao(_t('Eixos de aliança'), meus.length ? `${meus.length}` : _t('nenhum'));
      if(!meus.length)
        cE.corpo.innerHTML = `<div class="fraco">${_t('Não anda em eixo nenhum.')}</div>`;
      for(const x of meus){
        const nComp = x.membros.filter(m=>m!==o.id).length;
        cE.corpo.appendChild(el('div',{class:'dip-eixo', html:
          `<b>${linkEixo(x.id, x.nome)}</b>`+
          `<span class="fraco">${_tn(nComp, '{n} companheiro', '{n} companheiros')}`+
          `${x.membros.includes(nos) ? _t(' · a gente está dentro') : ''}</span>`}));
      }
      cx.appendChild(cE);

      /* um bloco por faixa, do mais próximo ao mais distante */
      const blocos = [
        ['Irmandade',   l=>l.st === 'Irmandade',   'boa'],
        ['Aliadas',     l=>l.st === 'Aliado',      'boa'],
        ['Neutras',     l=>l.st === 'Neutro',      ''],
        ['Rivais',      l=>l.st === 'Rival',       'ruim'],
        ['Maiores rivais', l=>l.st === 'Maior Rival' || l.maior, 'ruim']];
      /* maior rival da fonte aparece SÓ no último bloco, mesmo com o
         número morno: é ódio de nascença e não muda de prateleira */
      const usadas = new Set();
      for(const [rot, filtro, tom] of blocos.slice().reverse()){
        const ls = linhas.filter(l=>!usadas.has(l.p.id) && filtro(l))
                         .sort((a,b)=>b.v - a.v);
        for(const l of ls) usadas.add(l.p.id);
        if(!ls.length) continue;
        const c = cartao(_t(rot), String(ls.length));
        c.classList.add('dip-bloco', 'dip-'+(tom||'neutro'));
        const g = el('div',{class:'dip-lista'});
        /* AS NEUTRAS FICAM DOBRADAS: são trezentas e poucas, e o que se
           vem ver aqui é com quem ela anda e com quem se pega */
        if(rot === 'Neutras'){
          const b = el('button',{class:'bt larga', texto:_t('Mostrar as {n} neutras', {n:ls.length})});
          g.classList.add('oculto');
          b.onclick = ()=>{ g.classList.toggle('oculto');
            b.textContent = g.classList.contains('oculto')
              ? _t('Mostrar as {n} neutras', {n:ls.length}) : _t('Esconder as neutras'); };
          c.corpo.appendChild(b);
        }
        for(const l of ls){
          const cor = (TO.mundo.coresDaTorcida(l.p)||{}).cor || '#888';
          g.appendChild(el('div',{class:'dip-linha', html:
            `${chipTorcida(l.p.id, cor)}${linkTorcida(l.p.id, l.p.nome)}`+
            `${l.irma ? `<span class="tag">${_t('irmã')}</span>` : ''}`+
            `${l.maior ? `<span class="tag ruim">${_t('maior rival')}</span>` : ''}`+
            /* a praça, e o país junto quando ela é de fora: "Buenos
               Aires" sozinho não diz que a irmandade atravessa a
               fronteira, e os hermanamientos moram nesta lista */
            `<small>${(TO.financeiro.nomeCidade && TO.financeiro.nomeCidade(l.p.mapa)) || l.p.mapa}`+
            `${l.p.fora && l.p.regiao ? ' · ' + _t(l.p.regiao) : ''}</small>`+
            `<b class="${l.v>0?'positivo':l.v<0?'negativo':''}">${l.v>0?'+':''}${Math.round(l.v)}</b>`}));
        }
        c.corpo.appendChild(g);
        cx.appendChild(c);
      }
      /* a ordem de leitura é do mais próximo ao mais distante */
      const cs = [...cx.children]; cx.innerHTML = '';
      cx.appendChild(cs[0]); for(let i=cs.length-1;i>=1;i--) cx.appendChild(cs[i]);
      return cx;
    };

    const pintar = ()=>{
      corpo.innerHTML = '';
      const faixa = el('div',{class:'perfil-t-faixa'});
      faixa.style.background = cores.cor || '#666';
      if(cores.cor2) faixa.style.borderBottom = `4px solid ${cores.cor2}`;
      corpo.appendChild(faixa);
      const abas = el('div',{class:'filtros'});
      for(const [aid, rot] of [['visao','Visão geral'], ['diplomacia','Diplomacia'],
          ['patrimonio','Patrimônio'], ['membros','Membros'],
          ['brigas','Brigas'], ['financas','Finanças']]){
        const b = el('button',{class: aid === abaPerfilT ? 'on' : '',
                               texto: _t(rot)});
        b.onclick = ()=>{ abaPerfilT = aid; pintar(); };
        abas.appendChild(b);
      }
      corpo.appendChild(abas);
      corpo.appendChild(
        abaPerfilT === 'diplomacia' ? abaDiplomacia()
        : abaPerfilT === 'patrimonio' ? abaPatrimonio()
        : abaPerfilT === 'membros' ? abaMembros()
        : abaPerfilT === 'brigas' ? abaBrigas()
        : abaPerfilT === 'financas' ? abaFinancas()
        : abaVisao());
    };
    pintar();
    modal(o.nome, `${TO.mundo.siglaTorcida(o) || ''}${clube.nome
      ? ` · ${clube.nome}` : ''} · ${cidade}`, corpo);
  }

  /* =======================================================
     O PERFIL DA CIDADE (pedido do dono, 31/08/2026)
     Mesmo estilo do perfil da torcida: overlay com o retrato
     da praça — times, estádios, estradas — e a aba de torcidas
     e estruturas, com tudo que cada uma tem ali (sede, bares,
     lojas, subsedes) e as subsedes de fora com os núcleos.
     ======================================================= */
  let abaPerfilC = 'visao';
  /* O PERFIL DA CIDADE EM PEÇAS (o dono, 01/10/2026: "as informações
     contidas no perfil da cidade, inclusive a foto, devem encaixar de
     alguma forma na tela do mapa também, e agora quando clicar no perfil
     da cidade vai redirecionar pra tela do mapa com a cidade aberta"): o
     nome, a linha de baixo, a capa e as duas abas, montadas na hora — o
     mapa (js/ui/mapa_brasil.js) as põe na coluna do lado, e o modal
     antigo fica só pra quando o mapa não existe. */
  function perfilDaCidade(id){
    const e = E();
    const c = (TO.dados.cidades||[]).find(x=>x.id === id);
    if(!e || !c) return null;
    TO.relacoes.mundo(e);
    const linhaD = (rot, val)=>`<div class="linha-dado"><span>${rot}</span>`+
                               `<b>${val}</b></div>`;

    const abaVisaoC = ()=>{
      const cx = el('div');
      /* sem estádio aqui (ordem do dono, 01/09/2026): o perfil da
         cidade fala da PRAÇA — clube e torcedor; estádio fica pras
         telas de jogo */
      const times = (c.times||[]).map(x=>{
        const tm = TO.mundo.time(x.clubeId) || {};
        return {id:x.clubeId, nome:tm.nome || x.clubeId,
                torcedores:TO.mundo.torcedoresDoClubeNa(c.id, x.clubeId),
                cor:(tm.cores||[])[0] || '#888'};
      }).sort((a,b)=>b.torcedores - a.torcedores);
      /* Onde/Tamanho/Metrô/Policiamento saíram (ordem do dono,
         01/09/2026): fica só a quantidade — a população. E cada time
         mostra a fatia dele na cidade ao lado dos torcedores. */
      let html = linhaD(_t('População'), U.numero(c.populacao || 0));
      const somaT = times.reduce((s,x)=>s+(x.torcedores||0), 0) || 1;
      for(const tm of times)
        html += linhaD(`${chipClube(tm.id, tm.cor)}${tm.nome}`,
          _t('{n} torcedores <small class="fraco">· {p}% da cidade</small>',
             {n:U.numero(tm.torcedores), p:Math.round(tm.torcedores/somaT*100)}));
      if((c.rodovias||[]).length)
        html += linhaD(_t('Rodovias'), c.rodovias.join(', '));
      /* as vizinhas pela estrada, cada uma com o próprio link */
      try{
        const g = TO.planejamento.grafo();
        const viz = [...((g.get(c.id)||new Map()).keys())]
          .map(v=>linkCidadePorNome((TO.financeiro.nomeCidade(v)) || v))
          .filter(Boolean);
        if(viz.length) html += linhaD(_t('Vizinhas pela estrada'), viz.join(', '));
      }catch(x){}
      cx.innerHTML = html;
      return cx;
    };

    const abaTorcidasC = ()=>{
      const cx = el('div');
      /* a tabela completa voltou (ordem do dono, 01/09/2026): membros,
         sede, subsedes, lojas e bares por torcida — e as zonas abaixo
         dizem ONDE cada estrutura está */
      const tab = el('table',{class:'dados'});
      tab.appendChild(el('thead', null, [el('tr',{html:
        `<th>${_t('Torcida')}</th><th>${_t('Membros')}</th><th>${_t('Sede')}</th>`+
        `<th>${_t('Subsedes')}</th><th>${_t('Lojas')}</th><th>${_t('Bares')}</th>`+
        ''})]));
      const tb = el('tbody');
      for(const o of TO.mundo.torcidasEm(c.id)){
        if(o.incompleta) continue;
        const nossa = o.id === e.torcida.id;
        const t = nossa ? null : (e.mundoTorcidas||{})[o.id];
        if(!nossa && !t) continue;
        const pat = nossa ? TO.financeiro.patrimonio(e) : t;
        tb.appendChild(el('tr',{class: nossa ? 'nossa' : '', html:
          `<td>${linkTorcida(o.id, o.nome)}</td>`+
          `<td class="num">${nossa ? e.membros.length
            : Math.round(t.membros)}</td>`+
          `<td class="num">${_t('n{n}', {n:nossa ? e.torcida.sedeNivel : t.sede})}</td>`+
          `<td class="num">${nossa ? ((pat.subsedes||[]).length || '—')
            : (t.subsedes || '—')}</td>`+
          `<td class="num">${(pat.lojas||[]).length || '—'}</td>`+
          `<td class="num">${(pat.bares||[]).length || '—'}</td>`+
          ''}));
      }
      tab.appendChild(tb);
      cx.appendChild(el('div',{class:'recado', html:`<b>${_t('Da casa')}</b>`}));
      cx.appendChild(tab);

      /* subsedes de fora: quem plantou núcleo nesta praça */
      const deFora = [];
      if(TO.patrimonio.temFilialEm && TO.patrimonio.temFilialEm(e, c.id)){
        const f = ((e.patrimonio||{}).filiais||[])
          .find(x=>x.cidade === c.id);
        if(f) deFora.push({id:e.torcida.id, nome:e.torcida.nome,
          nivel:f.nivel,
          nucleo:e.membros.filter(m=>m.filial === c.id).length});
      }
      for(const [tid, t] of Object.entries(e.mundoTorcidas||{})){
        const f = (t.filiais||[]).find(x=>x.cidade === c.id);
        if(!f) continue;
        const o = TO.mundo.torcida(tid);
        if(o) deFora.push({id:tid, nome:o.nome, nivel:f.nivel,
                           nucleo:f.membros || 0});
      }
      if(deFora.length){
        cx.appendChild(el('div',{class:'recado',
          html:`<b>${_t('Subsedes de fora')}</b>`}));
        const tab2 = el('table',{class:'dados'});
        tab2.appendChild(el('thead', null, [el('tr',{html:
          `<th>${_t('Torcida')}</th><th>${_t('Nível')}</th><th>${_t('Núcleo')}</th>`})]));
        const tb2 = el('tbody');
        for(const f of deFora.sort((a,b)=>b.nucleo - a.nucleo))
          tb2.appendChild(el('tr',{html:
            `<td>${linkTorcida(f.id, f.nome)}</td>`+
            `<td class="num">${_t('n{n}', {n:f.nivel})}</td>`+
            `<td class="num">${f.nucleo}</td>`}));
        tab2.appendChild(tb2);
        cx.appendChild(tab2);
      }

      /* ESTRUTURAS POR ZONA (ordem do dono, 01/09/2026): a praça
         contada rua a rua — cada zona diz o que tem e em qual bairro.
         O endereço da IA não se sorteia: a sede vem da fonte
         (bairroSede) e bar, loja e subsede saem de hash fixo por
         torcida e índice — o mesmo espírito do nosso "endereço não
         se sorteia". */
      const H = TO.mapa.hash;
      const bairros = c.bairros || [];
      const porNome = {};
      for(const b of bairros) porNome[b.nome] = b;
      const bairroFixo = chave =>
        bairros.length ? bairros[H(chave) % bairros.length] : null;
      const itens = [];
      const põe = (bairro, rot, tid, tnome)=>{
        const b = typeof bairro === 'string'
          ? (porNome[bairro] || null) : bairro;
        itens.push({zona: (b && b.zona) || 'Sem zona',
                    bairro: b ? b.nome
                      : (typeof bairro === 'string' ? bairro : '—'),
                    rot, tid, tnome});
      };
      /* O ENDEREÇO É O DO DOMÍNIO (01/10/2026): com os bairros com dona,
         sede, bar, loja e subsede de cada torcida estão no bairro que o
         mapa pinta (TO.dominio.estruturas) — a lista e a planta contam a
         mesma cidade. Sem o domínio, o sorteio fixo de antes. */
      const Dm = TO.dominio;
      if(Dm && Dm.estruturas){
        const nomeT = tid => tid === e.torcida.id ? e.torcida.nome
                           : ((TO.mundo.torcida(tid)||{}).nome || tid);
        for(const st of Dm.estruturas(e, c.id)){
          const b = bairros.find(x=>x.id === st.bairro) || null;
          const nossa = st.tid === e.torcida.id;
          const t = nossa ? null : (e.mundoTorcidas||{})[st.tid];
          const ob = st.obj || {};
          const rot = st.tipo === 'sede'
              ? (nossa ? (e.torcida.sedeNivel > 0 ? _t('Sede (nível {n})', {n:e.torcida.sedeNivel}) : _t('Ponto de encontro (sem sede)'))
                       : t && t.sede ? _t('Sede (nível {n})', {n:t.sede}) : _t('Sede'))
            : st.tipo === 'bar' ? _t('Bar (nível {n})', {n:ob.nivel||1})
            : st.tipo === 'loja' ? _t('Loja (nível {n})', {n:ob.nivel||1})
            : st.tipo === 'subsede' ? _t('Subsede')
            : _t('Subsede de fora (nível {n} · núcleo {m})', {n:ob.nivel||1,
                 m: nossa ? e.membros.filter(m=>m.filial === c.id).length : (ob.membros||0)});
          põe(b, rot, st.tid, nomeT(st.tid));
        }
      } else {
        for(const o of TO.mundo.torcidasEm(c.id)){
          if(o.incompleta) continue;
          const nossa = o.id === e.torcida.id;
          const t = nossa ? null : (e.mundoTorcidas||{})[o.id];
          if(!nossa && !t) continue;
          if(nossa){
            const bs = TO.mundo.bairroDaSede(e.torcida);
            põe(bs ? bs.nome : o.bairroSede,
                e.torcida.sedeNivel > 0 ? _t('Sede (nível {n})', {n:e.torcida.sedeNivel}) : _t('Ponto de encontro (sem sede)'), o.id, o.nome);
            const pat = TO.financeiro.patrimonio(e);
            (pat.bares||[]).forEach((b,i)=>põe(
              b.bairro || bairroFixo(`${o.id}|bar|${i}`),
              _t('Bar (nível {n})', {n:b.nivel}), o.id, o.nome));
            (pat.lojas||[]).forEach((l,i)=>põe(
              l.bairro || bairroFixo(`${o.id}|loja|${i}`),
              _t('Loja (nível {n})', {n:l.nivel}), o.id, o.nome));
            (pat.subsedes||[]).forEach((s,i)=>põe(
              s.bairro || bairroFixo(`${o.id}|subsede|${i}`),
              _t('Subsede'), o.id, o.nome));
          } else {
            põe(o.bairroSede || bairroFixo(`${o.id}|sede`),
                _t('Sede (nível {n})', {n:t.sede}), o.id, o.nome);
            (t.bares||[]).forEach((b,i)=>põe(bairroFixo(`${o.id}|bar|${i}`),
              _t('Bar (nível {n})', {n:b.nivel||1}), o.id, o.nome));
            (t.lojas||[]).forEach((l,i)=>põe(bairroFixo(`${o.id}|loja|${i}`),
              _t('Loja (nível {n})', {n:l.nivel||1}), o.id, o.nome));
            for(let i=0;i<(t.subsedes||0);i++)
              põe(bairroFixo(`${o.id}|subsede|${i}`), _t('Subsede'), o.id, o.nome);
          }
        }
        for(const f of deFora)
          põe(bairroFixo(`${f.id}|filial`),
              _t('Subsede de fora (nível {n} · núcleo {m})', {n:f.nivel, m:f.nucleo}),
              f.id, f.nome);
      }
      const ordem = [];
      for(const b of bairros)
        if(b.zona && !ordem.includes(b.zona)) ordem.push(b.zona);
      if(itens.some(x=>x.zona === 'Sem zona')) ordem.push('Sem zona');
      for(const z of ordem){
        const doz = itens.filter(x=>x.zona === z);
        if(!doz.length) continue;
        cx.appendChild(el('div',{class:'recado',
          html:`<b>${z === 'Centro' ? _t('Centro') : z === 'Sem zona' ? _t('Sem zona')
                     : _t('Zona {z}', {z:_t(z)})}</b>`}));
        for(const it of doz)
          cx.appendChild(el('div',{class:'transacao linha-zona', html:
            `<span class="desc">${_t('{rot} da {torcida}', {rot:it.rot, torcida:linkTorcida(it.tid, it.tnome)})}</span>
             <span class="dia" title="${it.bairro}">${it.bairro}</span>`}));
      }
      return cx;
    };

    const nTorcidas = TO.mundo.torcidasEm(c.id).filter(o=>!o.incompleta).length;
    return {id:c.id, nome:c.nome,
      sub:`${c.uf || ''}${c.regiao ? ` · ${_t(c.regiao)}` : ''} · `+
          _tn(nTorcidas, '{n} torcida', '{n} torcidas'),
      /* A CAPA DA CIDADE (pedido do dono, 01/09/2026): a foto mora em
         img/cidades/<id>.webp; o manifesto manda — sem foto listada, nem
         se pede o arquivo (as praças de fora do Brasil não têm) */
      capa:(TO.dados.capas||{})[c.id] ? IMG('img/cidades/' + c.id + '.webp') : null,
      abas:[{id:'visao', rot:_t('Visão geral'), montar:abaVisaoC},
            {id:'torcidas', rot:_t('Torcidas e estruturas'), montar:abaTorcidasC}]};
  }

  /* o perfil da cidade abre o MAPA com a cidade (01/10/2026); sem o mapa,
     o modal de antes, com a capa no cabeçalho */
  function abrirPerfilCidade(id){
    /* (com o domínio desligado o nome da cidade abre o perfil, não o mapa) */
    const comMapa = !TO.dominio || !TO.dominio.ligado || TO.dominio.ligado();
    if(comMapa && TO.mapaBrasil && TO.mapaBrasil.abrir && (TO.dados.cidades||[]).some(x=>x.id === id)){
      TO.mapaBrasil.abrir(id);
      return;
    }
    const P = perfilDaCidade(id);
    if(!P) return;
    abaPerfilC = 'visao';
    const corpo = el('div',{class:'perfil-torcida'});
    const pintar = ()=>{
      corpo.innerHTML = '';
      const abas = el('div',{class:'filtros'});
      for(const a of P.abas){
        const b = el('button',{class: a.id === abaPerfilC ? 'on' : '', texto:a.rot});
        b.onclick = ()=>{ abaPerfilC = a.id; pintar(); };
        abas.appendChild(b);
      }
      corpo.appendChild(abas);
      corpo.appendChild((P.abas.find(a=>a.id === abaPerfilC) || P.abas[0]).montar());
    };
    pintar();
    modal(P.nome, P.sub, corpo);
    const ov = [...document.querySelectorAll('.tela-cheia')].pop();
    const cab = ov && ov.querySelector('.moldura > header');
    if(cab && P.capa){
      cab.classList.add('capa-cidade');
      cab.style.backgroundImage =
        'linear-gradient(180deg, rgba(8,9,12,.30), rgba(8,9,12,.86)), '+
        `url("${P.capa}")`;
    }
  }

  /* o clique nos nomes é delegado: qualquer .t-link ou .c-link, em
     qualquer tabela, quadro ou texto, abre o perfil */
  document.addEventListener('click', ev=>{
    const l = ev.target.closest && ev.target.closest('.t-link');
    if(l && l.dataset.torcida) return abrirPerfilTorcida(l.dataset.torcida);
    const lc = ev.target.closest && ev.target.closest('.c-link');
    if(lc && lc.dataset.cidade) return abrirPerfilCidade(lc.dataset.cidade);
    const lx = ev.target.closest && ev.target.closest('.x-link');
    if(lx && lx.dataset.eixo) abrirPerfilEixo(lx.dataset.eixo);
  });

  /* =======================================================
     O PERFIL DO EIXO DE ALIANÇA (pedido do dono, 11/09/2026)
     Mesmo overlay das torcidas e cidades: os membros com clube,
     praça e relação com a gente; os maiores rivais do eixo; as
     praças cobertas; a força somada; a história de quem entrou.
     ======================================================= */
  const linkEixo = (id, nome) =>
    id ? `<span class="x-link" data-eixo="${id}">${nome}</span>` : nome;
  function abrirPerfilEixo(id){
    const e = E(); const X = TO.eixos;
    if(!e || !X) return;
    const r = X.resumo(e, id); if(!r) return;
    const corpo = el('div',{class:'perfil-torcida'});
    const linhaD = (rot, val)=>`<div class="linha-dado"><span>${rot}</span><b>${val}</b></div>`;
    const nomeCid = c => (TO.financeiro.nomeCidade && TO.financeiro.nomeCidade(c)) || c;
    const faixa = el('div',{class:'perfil-t-faixa'}); faixa.style.background = r.nosso ? 'var(--ouro)' : '#444';
    corpo.appendChild(faixa);
    corpo.appendChild(el('div',{html:
      linhaD(_t('Torcidas'), `${r.membros.length}${r.nosso ? ` <small class="fraco">${_t('· a gente está dentro')}</small>` : ''}`)+
      linhaD(_t('Força somada'), _t('{n} membros', {n:U.numero(Math.round(r.forca))}))+
      linhaD(_t('Praças'), r.pracas.map(c=>linkCidade(c, nomeCid(c))).join(', ') || '—')+
      linhaD(_t('Fundação'), r.x.base ? _t('de nascença') : _t('{ano}, semana {s}', {ano:r.x.fundado.ano, s:r.x.fundado.semana}))+
      (r.rivais.length ? linhaD(_t('Maiores rivais do eixo'), r.rivais.map(x=>linkTorcida(x, (TO.mundo.torcida(x)||{}).nome || x)).join(', ')) : '')}));
    const tab = el('table',{class:'dados'});
    tab.appendChild(el('thead', null, [el('tr',{html:`<th>${_t('Torcida')}</th><th>${_t('Clube')}</th><th>${_t('cidade::Praça')}</th><th>${_t('Relação')}</th></tr>`})]));
    const tb = el('tbody');
    for(const o of r.membros){
      const nossa = o.id === e.torcida.id;
      const clube = TO.mundo.time(o.clubeId) || {};
      const v = nossa ? null : Math.round(TO.relacoes.nivel(e, o.id));
      tb.appendChild(el('tr',{class: nossa ? 'nossa' : '', html:
        `<td>${chipTorcida(o.id, (TO.mundo.coresDaTorcida(o)||{}).cor)} ${linkTorcida(o.id, o.nome)}</td>`+
        `<td>${clube.nome ? chipClube(o.clubeId, (clube.cores||[])[0]||'#888')+' '+clube.nome : '—'}</td>`+
        `<td>${linkCidade(o.mapa, nomeCid(o.mapa))}</td>`+
        `<td class="num">${nossa ? '—' : `${v} <small class="fraco">${_t(TO.mundo.statusDoValor(v))}</small>`}</td>`}));
    }
    tab.appendChild(tb); corpo.appendChild(tab);
    const hist = (X.caixas(e).historico||[]).filter(h=>h.eixo === id).slice(0, 12);
    if(hist.length){
      corpo.appendChild(el('div',{class:'rec-titulo', texto:_t('Movimento'), estilo:{marginTop:'10px'}}));
      for(const h of hist) corpo.appendChild(el('div',{class:'noticia', html:
        `<span class="data">${h.ano} · ${_t('s{n}', {n:h.semana})}</span><span class="txt">${
          h.tipo === 'fundou' ? _t('Fundado por {nomes}', {nomes:h.membros.map(m=>linkTorcida(m, (TO.mundo.torcida(m)||{}).nome||m)).join(', ')})
          : _t('{torcida} entrou', {torcida:linkTorcida(h.torcida, (TO.mundo.torcida(h.torcida)||{}).nome||h.torcida)})}</span>`}));
    }
    modal(r.x.nome, `${r.x.sigla ? r.x.sigla+' · ' : ''}`+
      _tn(r.membros.length, 'eixo de aliança · {n} torcida', 'eixo de aliança · {n} torcidas'), corpo);
  }

  /* =======================================================
     PATRIMÔNIO
     Duas abas porque são duas decisões diferentes com o mesmo
     caixa: ESTRUTURA é o que rende todo mês e MATERIAL é o
     que a torcida leva pro estádio. A tabela é mensal porque
     é assim que ela se compara com o preço de compra — o
     fechamento continua sendo semanal.
     ======================================================= */
  function pintarPatrimonio(pg, e){
    const PAT = TO.patrimonio;
    /* O LAYOUT ANTIGO DE VOLTA (dono, 10/09/2026): a tabela da Estrutura
       e o quadro das faixas. Os auxiliares `comprar`/`oferta` não voltam
       porque já estavam mortos aqui desde que a compra foi pra Loja. */
    const linhas = PAT.linhas(e);
    const soma = k => linhas.reduce((s,l)=>s+l[k], 0);
    const c = cartao(_t('Estrutura'),
      _t('por mês · mensalidade e caravana ficam no Resumo'));
    const tab = el('div',{class:'tabela-pat'});
    tab.appendChild(el('div',{class:'cab', html:
      `<span>${_t('Local')}</span><span>${_t('Receita')}</span><span>${_t('Despesa')}</span><span>${_t('Mês')}</span>`}));
    for(const l of linhas){
      tab.appendChild(el('div',{class:'linha', html:
        `<span class="nome">${l.rot}${l.bairro
          ? `<small>${linkCidadePorNome(l.bairro)}</small>` : ''}`+
        `${l.nota?`<small>${l.nota}</small>`:''}</span>
         <span class="v ${l.receita?'positivo':''}">${l.receita?U.dinheiro(l.receita):'—'}</span>
         <span class="v ${l.despesa?'negativo':''}">${l.despesa?U.dinheiro(-l.despesa):'—'}</span>
         <span class="v ${l.saldo>0?'positivo':l.saldo<0?'negativo':''}">`+
        `${U.dinheiro(l.saldo)}</span>`}));
    }
    const s = soma('receita')-soma('despesa');
    tab.appendChild(el('div',{class:'linha total', html:
      `<span class="nome">${_t('Total do patrimônio')}</span>
       <span class="v positivo">${U.dinheiro(soma('receita'))}</span>
       <span class="v negativo">${U.dinheiro(-soma('despesa'))}</span>
       <span class="v ${s>=0?'positivo':'negativo'}">${U.dinheiro(s)}</span>`}));
    c.corpo.appendChild(tab);
    pg.appendChild(c);

    /* AS COMPRAS SAÍRAM DAQUI (a Loja do dono, 09/09/2026): o Patrimônio
       mostra o que a torcida tem e o que rende; comprar é na aba Loja */
    const irLoja = el('button',{class:'bt', texto:_t('Comprar e ampliar é na Loja →')});
    irLoja.onclick = ()=>{ subFin='loja'; redesenhar(); };
    pg.appendChild(el('div',{class:'loja-chamada'},[irLoja]));

    /* AS FAIXAS (pedido do dono, 09/09/2026): as nossas e as que tomamos,
       estas de cabeça pra baixo */
    const fx = PAT.faixasDe(e);
    const c3 = cartao(_t('Faixas'), `${_tn(fx.nossas.length, '{n} nossa', '{n} nossas')} · ${_tn(fx.tomadas.length, '{n} tomada', '{n} tomadas')}`);
    const bl = el('div',{class:'faixas'});
    bl.appendChild(el('div',{class:'faixas-rot', texto:_t('As nossas')}));
    const nossas = el('div',{class:'faixas-lista'});
    if(!fx.nossas.length) nossas.appendChild(el('div',{class:'fraco', texto:_t('Nenhuma: sem faixa na sede, nada a expor — nem a perder. Compre uma na Loja.')}));
    const imgFaixa = (o, cls, title, k) => {
      const im = el('img',{class:cls, title});
      im.src = PAT.imagemDaFaixa(o, url => { im.src = url; }, 'faixa', k || 0) || '';
      return im;
    };
    fx.nossas.forEach((f, k) => nossas.appendChild(imgFaixa(e.torcida, 'faixa-img', _t('Faixa da {nome} · desde {desde}', {nome:e.torcida.nome, desde:f.desde}), k)));
    bl.appendChild(nossas);
    bl.appendChild(el('div',{class:'faixas-rot', texto:_t('Tomadas')}));
    const tomadas = el('div',{class:'faixas-lista'});
    if(!fx.tomadas.length) tomadas.appendChild(el('div',{class:'fraco', texto:_t('Nenhuma ainda. Faixa se toma na rua: quem carrega a deles cai, ela é nossa.')}));
    for(const f of fx.tomadas){
      const o = TO.mundo.torcida(f.de) || {id:f.de, nome:f.nome};
      const cx = el('div',{class:'faixa-tomada'});
      cx.appendChild(imgFaixa(o, 'faixa-img virada', _t('Faixa da {nome}, tomada em {ano}', {nome:f.nome, ano:(f.quando||{}).ano||''}), f.variante || 0));
      cx.appendChild(el('small',{html:`${_t('da {torcida}', {torcida:linkTorcida(f.de, f.nome)})}${(f.quando||{}).ano ? ` · ${f.quando.ano}` : ''}`}));
      tomadas.appendChild(cx);
    }
    bl.appendChild(tomadas);
    /* as bandeiras (dono, 09/09/2026): mesma lógica, quadradas */
    const bd = PAT.bandeirasDe(e);
    const imgBand = (o, cls, title) => {
      const im = el('img',{class:cls, title});
      im.src = PAT.imagemDaBandeira(o, url => { im.src = url; }) || '';
      return im;
    };
    bl.appendChild(el('div',{class:'faixas-rot', texto:`${_t('Bandeiras')} · ${_tn(bd.nossas.length, '{n} nossa', '{n} nossas')} · ${_tn(bd.tomadas.length, '{n} tomada', '{n} tomadas')}`}));
    const bands = el('div',{class:'faixas-lista bandeiras'});
    if(!bd.nossas.length && !bd.tomadas.length) bands.appendChild(el('div',{class:'fraco', texto:_t('Nenhuma. Compre uma na Loja: sai no lugar da faixa no bar e na concentração, e junto dela no estádio.')}));
    for(const f of bd.nossas) bands.appendChild(imgBand(e.torcida, 'bandeira-img', _t('Bandeira da {nome} · desde {desde}', {nome:e.torcida.nome, desde:f.desde})));
    for(const f of bd.tomadas){
      const o = TO.mundo.torcida(f.de) || {id:f.de, nome:f.nome};
      const cx = el('div',{class:'faixa-tomada'});
      cx.appendChild(imgBand(o, 'bandeira-img virada', _t('Bandeira da {nome}, tomada em {ano}', {nome:f.nome, ano:(f.quando||{}).ano||''})));
      cx.appendChild(el('small',{html:_t('da {torcida}', {torcida:linkTorcida(f.de, f.nome)})}));
      bands.appendChild(cx);
    }
    bl.appendChild(bands);
    c3.corpo.appendChild(bl);
    pg.appendChild(c3);
  }

  /* =======================================================
     ELENCO — dinheiro da torcida virando força do time
     (GDD V3 §19). O preço do ponto sobe com a força do clube:
     R$ 20 mil no time pequeno, R$ 320 mil no gigante.
     ======================================================= */
  function pintarElenco(pg, e, oferta, comprar){
    const C = TO.competicoes;
    const id = e.torcida.clubeId;
    const time = TO.mundo.time(id) || {};
    const forca = C.forcaDe(e, id);
    const inv   = C.invDe(e, id);
    const base  = C.forcaBase(e, id);
    const custo = C.custoDoPonto(e, id);
    const noTeto = forca >= C.FORCA_MAX;

    const c = cartao(_t('Elenco do {time}', {time:time.nome || id}),
      `${time.divisao || ''}${time.divisao?' · ':''}${_t('força de {min} a {max}', {min:C.FORCA_MIN, max:C.FORCA_MAX})}`);
    /* a barra separa o que o clube conquistou do que a torcida bancou */
    const barra = el('div',{class:'barra-elenco'});
    barra.appendChild(el('i',{class:'base',
      style:`width:${base/C.FORCA_MAX*100}%`}));
    barra.appendChild(el('i',{class:'inv',
      style:`left:${base/C.FORCA_MAX*100}%;width:${inv/C.FORCA_MAX*100}%`}));
    c.corpo.appendChild(barra);
    c.corpo.appendChild(el('div',{class:'linha-dado', html:
      `<span>${_t('Força hoje')}</span><b>${_t('{n} de {max}', {n:forca, max:C.FORCA_MAX})}</b>`}));
    c.corpo.appendChild(el('div',{class:'linha-dado', html:
      `<span>${_t('Conquistada em campo')}</span><b>${base}</b>`}));
    c.corpo.appendChild(el('div',{class:'linha-dado', html:
      `<span>${_t('Bancada pela torcida')}</span><b${inv?' class="positivo"':''}>`+
      `${inv ? '+'+inv : '—'}</b>`}));
    pg.appendChild(c);

    const c2 = cartao(_t('Reforçar elenco'), _t('caixa: {valor}', {valor:U.dinheiro(e.dinheiro)}));
    c2.corpo.appendChild(oferta(
      _t('+1 de força'),
      noTeto ? '' : _t('o clube está na faixa de {valor} por ponto', {valor:U.dinheiro(custo)}),
      custo,
      noTeto ? _t('o elenco já está no teto')
             : e.dinheiro < custo ? _t('falta caixa') : null,
      ()=>comprar(()=>C.investir(e, id, 1))));
    pg.appendChild(c2);

    /* PRESSIONAR O CLUBE SAIU DA TELA (ordem do dono, 24/08/2026):
       o cartão morava aqui, no Elenco, e foi removido. */
  }

  /* =======================================================
     A LOJA (pedido do dono, 09/09/2026)
     Tudo que se compra, numa aba só do Financeiro, agrupado por
     natureza. Em cima, a COMPRA RÁPIDA: bomba, faixa e bandeira
     são o que se repõe toda semana, então têm cartão grande, com
     estoque, prévia e um botão — a bomba com contador. Embaixo,
     a sede e os anexos, os pontos comerciais, as subsedes de
     fora, o pessoal e a frota, em cartões numa grade.
     ======================================================= */
  let lojaBombas = 5;
  function pintarLoja(pg, e){
    const PAT = TO.patrimonio;
    const comprar = (fn)=>{
      const r = fn();
      aviso(r.msg, r.ok?'boa':'ruim');
      if(r.ok) redesenhar();
    };
    const todas = PAT.opcoes(e);
    const de = nat => todas.filter(o=>o.natureza===nat);
    const acha = id => todas.find(o=>o.id===id);

    pg.appendChild(el('div',{class:'loja-caixa', html:
      `<span>${_t('Caixa da torcida')}</span><b>${U.dinheiro(e.dinheiro)}</b>`}));

    /* ---- compra rápida ---- */
    const rap = el('div',{class:'loja-rapida'});
    const botao = (rot, trava, aoClicar)=>{
      const b = el('button',{class:'loja-bt', texto:rot});
      b.disabled = !!trava; b.onclick = aoClicar;
      return b;
    };
    /* bombas: contador e total na hora */
    {
      const preco = PAT.precoBomba(e), est = PAT.bombas(e);
      const t = el('div',{class:'loja-tile'});
      t.appendChild(el('h3',{texto:_t('Bombas')}));
      t.appendChild(el('span',{class:'estoque', html:
        _t('estoque: <b>{n}</b> · {preco} cada', {n:est, preco:U.dinheiro(preco)})+
        `${(e.patrimonio||{}).galpao ? ' · '+_t('galpão: 15% mais barata') : ''}`}));
      const st = el('div',{class:'stepper'});
      const menos = el('button',{texto:'−'}), mais = el('button',{texto:'+'});
      const num = el('b',{texto:String(lojaBombas)});
      const total = el('span',{class:'preco'});
      const pe = el('div',{class:'pe'});
      const bt = botao(_t('Comprar'), null, ()=>comprar(()=>{
        const r = PAT.comprarBombas(e, lojaBombas);
        return r.ok ? {ok:true, msg:_tn(r.compradas, '{n} bomba no estoque.', '{n} bombas no estoque.')}
                    : {ok:false, msg:_t('Não dá: {motivo}.', {motivo:r.msg||_t('falta caixa')})};
      }));
      const atualiza = ()=>{
        num.textContent = String(lojaBombas);
        const c = lojaBombas * preco;
        total.textContent = U.dinheiro(c);
        bt.disabled = e.dinheiro < c;
        menos.disabled = lojaBombas <= 1;
      };
      menos.onclick = ()=>{ lojaBombas = Math.max(1, lojaBombas-1); atualiza(); };
      mais.onclick  = ()=>{ lojaBombas = Math.min(50, lojaBombas+1); atualiza(); };
      st.appendChild(menos); st.appendChild(num); st.appendChild(mais);
      for(const q of [5,10,20]){
        const b = el('button',{class:'atalho', texto:String(q)});
        b.onclick = ()=>{ lojaBombas = q; atualiza(); };
        st.appendChild(b);
      }
      t.appendChild(st);
      pe.appendChild(total); pe.appendChild(bt); t.appendChild(pe);
      atualiza();
      rap.appendChild(t);
    }
    /* faixa e bandeira: prévia da próxima e um clique */
    const pano = (tipo, rot, o, quantas, img)=>{
      const t = el('div',{class:'loja-tile'});
      t.appendChild(el('h3',{texto:rot}));
      t.appendChild(el('span',{class:'estoque', html:
        _t('na sede: <b>{n}</b> · {nota}', {n:quantas, nota:o.nota.split(' · ').slice(1).join(' · ')})}));
      const pv = el('div',{class:'previa'});
      const im = el('img',{class:tipo==='faixa'?'faixa-img':'bandeira-img', title:_t('a próxima')});
      im.src = img(url=>{ im.src = url; }) || '';
      pv.appendChild(im); t.appendChild(pv);
      const pe = el('div',{class:'pe'});
      pe.appendChild(el('span',{class:'preco', texto:U.dinheiro(o.custo)}));
      pe.appendChild(botao(_t('Comprar'), o.trava, ()=>comprar(()=>PAT.comprar(e, o.id))));
      t.appendChild(pe);
      if(o.trava) t.appendChild(el('small',{class:'trava', texto:o.trava}));
      rap.appendChild(t);
    };
    const oF = acha('faixa'), oB = acha('bandeira');
    if(oF) pano('faixa', _t('Faixa'), oF, PAT.faixasDe(e).nossas.length,
      cb=>PAT.imagemDaFaixa(e.torcida, cb, 'faixa', PAT.faixasDe(e).nossas.length));
    if(oB) pano('bandeira', _t('Bandeira'), oB, PAT.bandeirasDe(e).nossas.length,
      cb=>PAT.imagemDaBandeira(e.torcida, cb));
    const sec0 = el('div',{class:'loja-secao'});
    sec0.appendChild(el('h3',{html:_t('Compra rápida <small>material de cena — o que se repõe toda semana</small>')}));
    sec0.appendChild(rap);
    /* AS SEÇÕES VÃO PRA UMA LISTA (dono, 18/11/2026: "Cada natureza de
       despesa na loja deve ter um botão removível pra navegação da tela
       ter menos scroll"): no topo, um botão por natureza; tocar mostra
       só aquela, e o × do botão escolhido volta a mostrar tudo */
    const secoes = [{id:'rapida', rot:_t('Material'), node:sec0}];

    /* ---- FESTA NA ARQUIBANCADA (dono, 11/10/2026) ----
       uma compra = uma festa; o estoque sobe no próximo jogo do clube
       em que a torcida estiver no estádio, uma de cada tipo, e soma
       no Fator Torcida daquele placar */
    if(TO.festas){
      const FS = TO.festas, est = FS.estoque(e);
      const secF = el('div',{class:'loja-secao loja-festas'});
      secF.appendChild(el('h3',{html:_t('Festa na arquibancada <small>sobe no próximo jogo do clube em que a torcida estiver no estádio, uma de cada tipo, e empurra o time no placar</small>')}));
      const grF = el('div',{class:'loja-rapida'});
      for(const f of FS.CATALOGO){
        const t = el('div',{class:'loja-tile festa-' + f.id});
        t.appendChild(el('h3',{texto:f.nome}));
        t.appendChild(el('span',{class:'estoque', html:
          _t('no depósito: <b>{n}</b> · Fator Torcida <b>+{pct}%</b>', {n:est[f.id], pct:Math.round(f.pct*100)})}));
        t.appendChild(el('small',{class:'loja-nota', texto:f.nota}));
        const pe = el('div',{class:'pe'});
        pe.appendChild(el('span',{class:'preco', texto:U.dinheiro(f.custo)}));
        const trava = e.dinheiro < f.custo ? _t('falta caixa')
                    : est[f.id] >= FS.MAX_ESTOQUE ? _t('depósito cheio') : null;
        pe.appendChild(botao(_t('Comprar'), trava, ()=>comprar(()=>FS.comprar(e, f.id, 1))));
        t.appendChild(pe);
        if(trava) t.appendChild(el('small',{class:'trava', texto:trava}));
        grF.appendChild(t);
      }
      secF.appendChild(grF);
      const total = FS.pctDe(FS.CATALOGO.filter(f => est[f.id] > 0).map(f => f.id));
      secF.appendChild(el('div',{class:'recado', html: total
        ? _t('No próximo jogo a festa empurra o time em <b>+{pct}%</b> (a bateria ensaiada soma mais 20% em casa).', {pct:Math.round(total*100)})
        : _t('Depósito vazio: o próximo jogo vai sem festa.')}));
      secoes.push({id:'festa', rot:_t('Festa'), node:secF});
    }

    /* ---- o resto, por natureza ---- */
    const SECOES = [
      ['sede',    _t('Sede e anexos'),        _t('o que a sede comporta, e o que ela ganha'), _t('Sede')],
      ['pontos',  _t('Pontos comerciais'),    _t('bar, loja e subsede: rendem todo mês'), _t('Pontos')],
      ['filiais', _t('Subsedes em outras cidades'), _t('núcleo local que recruta, defende e ataca lá'), _t('Subsedes')],
      ['aliados', _t('Presente pra aliado'),   _t('a gente paga, o patrimônio é dele — e a relação sobe'), _t('Aliados')],
      ['pessoal', _t('Pessoal'),              _t('professor de MMA e advogado: mensalidade no fechamento'), _t('Pessoal')],
      ['frota',   _t('Frota'),                _t('ônibus: a caravana de estrada sai mais barata'), _t('Frota')],
      ['outros',  _t('Outros'),               '', _t('Outros')],
    ];
    for(const [nat, rot, sub, curto] of SECOES){
      const itens = de(nat);
      if(!itens.length) continue;
      const sec = el('div',{class:'loja-secao'});
      sec.appendChild(el('h3',{html:`${rot}${sub?` <small>${sub}</small>`:''}`}));
      const gr = el('div',{class:'loja-grade'});
      for(const o of itens){
        const it = el('div',{class:'loja-item'+(o.trava?' travada':'')});
        it.appendChild(el('b',{texto:o.rot}));
        if(o.nota) it.appendChild(el('small',{class:'loja-nota', texto:o.nota}));
        const pe = el('div',{class:'pe'});
        let sel = null, sel2 = null;
        const dropdown = escolhas =>{
          const d = el('select',{class:'sel-oferta'});
          for(const esc of escolhas) d.appendChild(el('option',{value:esc.id, texto:esc.rot}));
          d.disabled = !!o.trava;
          it.appendChild(d);
          return d;
        };
        if(o.escolhas)  sel  = dropdown(o.escolhas);
        if(o.escolhas2) sel2 = dropdown(o.escolhas2);   // o presente: aliado e melhoria
        const gratis = !o.custo;
        const preco = el('span',{class:'preco', texto: gratis ? _t('sem custo') : U.dinheiro(o.custo)});
        pe.appendChild(preco);
        const idDaCompra = ()=> o.id + (sel ? ':'+sel.value : '') + (sel2 ? ':'+sel2.value : '');
        const bt = botao(gratis ? _t('Confirmar') : _t('Comprar'), o.trava,
          ()=>comprar(()=>PAT.comprar(e, idDaCompra())));
        pe.appendChild(bt);
        it.appendChild(pe);
        const travaEl = el('small',{class:'trava', texto:o.trava || ''});
        if(o.trava) it.appendChild(travaEl);
        /* O PREÇO ACOMPANHA A ESCOLHA (dono, 17/09/2026): subsede a
           ampliar e presente pro aliado custam conforme o que se
           escolhe — o preço, a trava e o botão são refeitos a cada
           mudança do dropdown, sem redesenhar a vitrine. */
        const afinar = ()=>{
          let pr = null;
          if(o.precos && sel && sel2) pr = (o.precos[sel.value] || {})[sel2.value] || null;
          else if(sel && o.escolhas){
            const esc = o.escolhas.find(x=>x.id === sel.value);
            if(esc && esc.custo != null) pr = {custo:esc.custo, trava:esc.trava || null};
          }
          if(!pr || o.trava) return;
          const trava = pr.trava || (pr.custo > e.dinheiro ? _t('falta caixa') : null);
          preco.textContent = pr.custo != null ? U.dinheiro(pr.custo) : '—';
          bt.disabled = !!trava;
          travaEl.textContent = trava || '';
          if(trava && !travaEl.parentNode) it.appendChild(travaEl);
          if(!trava && travaEl.parentNode) travaEl.remove();
          it.classList.toggle('travada', !!trava);
        };
        if(sel)  sel.onchange  = afinar;
        if(sel2) sel2.onchange = afinar;
        afinar();
        gr.appendChild(it);
      }
      sec.appendChild(gr);
      secoes.push({id:nat, rot:curto, node:sec});
    }
    if(filtroLoja && !secoes.some(x => x.id === filtroLoja)) filtroLoja = null;
    const nav = el('div',{class:'filtros-linha loja-nav'});
    for(const x of secoes){
      const on = filtroLoja === x.id;
      const b = el('button',{class: on ? 'on' : '', texto:x.rot});
      if(on) b.appendChild(el('span',{class:'tira', texto:'×'}));
      b.title = on ? _t('Mostrar tudo') : _t('Mostrar só {secao}', {secao:x.rot});
      b.onclick = ()=>{ filtroLoja = on ? null : x.id; redesenhar(); };
      nav.appendChild(b);
    }
    pg.appendChild(nav);
    for(const x of secoes) if(!filtroLoja || filtroLoja === x.id) pg.appendChild(x.node);
  }
  let filtroLoja = null;

  /* o cartão do fechamento do mês, no feed (18/11/2026) */
  function cartaoDoMes(d){
    const c = el('div',{class:'fin-mes'});
    const tiles = el('div',{class:'fm-tiles'});
    const tile = (rot, v, cls) => { const t = el('div',{class:'fm-tile'}); t.appendChild(el('span',{texto:rot})); t.appendChild(el('b',{class:cls, texto:U.dinheiro(v)})); return t; };
    tiles.appendChild(tile(_t('Receitas'), d.receita || 0, 'positivo'));
    tiles.appendChild(tile(_t('Despesas'), -(d.despesa || 0), 'negativo'));
    tiles.appendChild(tile(_t('Saldo'), d.saldo || 0, (d.saldo || 0) >= 0 ? 'positivo' : 'negativo'));
    c.appendChild(tiles);
    const linha = (rot, valor, cls) => { const l = el('div',{class:'fm-linha'}); l.appendChild(el('span',{texto:rot})); l.appendChild(el('b',{class:cls || '', texto:valor})); c.appendChild(l); };
    if(d.maiorReceita) linha(_t('Maior entrada · {rot}', {rot:d.maiorReceita.rot}), U.dinheiro(d.maiorReceita.v), 'positivo');
    if(d.maiorDespesa) linha(_t('Maior saída · {rot}', {rot:d.maiorDespesa.rot}), U.dinheiro(-d.maiorDespesa.v), 'negativo');
    if(d.caixaAntes != null && d.caixaDepois != null)
      linha(_t('Caixa'), `${U.dinheiro(d.caixaAntes)} → ${U.dinheiro(d.caixaDepois)}`, d.caixaDepois < 0 ? 'negativo' : '');
    return c;
  }

  /* =======================================================
     FINANCEIRO
     ======================================================= */
  let subFin = 'resumo';

  function pintarFinanceiro(){
    const e = E(), pg = U.$('.pagina[data-pag="financeiro"]');
    pg.innerHTML='';
    pg.appendChild(el('div',{class:'titulo-pagina', texto:_t('Financeiro')}));
    pg.appendChild(subabas([
      {id:'resumo', rot:_t('Resumo')},
      {id:'loja', rot:_t('Loja')},
      {id:'patrimonio', rot:_t('Patrimônio')},
      {id:'elenco', rot:_t('Elenco')},
      {id:'transacoes', rot:_t('Transações')}
    ], subFin, id=>{subFin=id; redesenhar();}));

    if(subFin==='loja'){ pintarLoja(pg, e); return; }
    if(subFin==='patrimonio'){ pintarPatrimonio(pg, e); return; }
    if(subFin==='elenco'){
      /* investir no clube tem aba própria (pedido do dono): estava
         escondido dentro do Patrimônio e ninguém achava */
      const comprar = (fn)=>{
        const r = fn();
        aviso(r.msg, r.ok?'boa':'ruim');
        if(r.ok) redesenhar();
      };
      const oferta = (rot, nota, custo, trava, aoClicar)=>{
        const b = el('button',{class:'oferta'+(trava?' travada':'')});
        b.innerHTML =
          `<span class="txt"><b>${rot}</b>${nota?`<small>${nota}</small>`:''}</span>
           <span class="preco">${U.dinheiro(custo)}</span>`;
        if(trava) b.appendChild(el('small',{class:'trava', texto:trava}));
        b.disabled = !!trava;
        b.onclick = aoClicar;
        return b;
      };
      pintarElenco(pg, e, oferta, comprar);
      return;
    }

    if(subFin==='transacoes'){
      const c = cartao(_t('Transações'), _tn(e.transacoes.length, '{n} lançamento · comércio e festa fecham por mês', '{n} lançamentos · comércio e festa fecham por mês'));
      /* O MÊS CORRENTE À VISTA (pedido do dono, 18/08/2026): bar,
         loja e festa entram no caixa na hora mas só escrevem a linha
         no fechamento — enquanto o mês corre, o acumulado aparece
         aqui em cima, esmaecido, pra informação nenhuma sumir. */
      const rm = e.resumoMes || {};
      const pend = [];
      if(rm.comercio && (rm.comercio.rec || rm.comercio.des))
        pend.push({rot:_t('Comércio no mês corrente (bar, loja, subsede)'),
                   v: Math.round(rm.comercio.rec - rm.comercio.des)});
      if(rm.festa && (rm.festa.rec || rm.festa.des))
        pend.push({rot:_t('Festas na sede no mês corrente ({n})', {n:rm.festa.n}),
                   v: Math.round(rm.festa.rec - rm.festa.des)});
      if(rm.pix && rm.pix.rec)
        pend.push({rot:_t('Doações por PIX no mês corrente ({n})', {n:rm.pix.n}),
                   v: Math.round(rm.pix.rec)});
      if(rm.campana && rm.campana.des)
        pend.push({rot:_t('Campana do olheiro no mês corrente ({n})', {n:rm.campana.n}),
                   v: -Math.round(rm.campana.des)});
      if(rm.padrinho && rm.padrinho.des)
        pend.push({rot:_t('Padrinho de treino no mês corrente ({n})', {n:rm.padrinho.n}),
                   v: -Math.round(rm.padrinho.des)});
      for(const p of pend)
        c.corpo.appendChild(el('div',{class:'transacao pendente', html:
          `<span class="dia">${_t('mês')}</span>
           <span class="desc">${p.rot}
             <small>${_t('já no caixa · a linha fecha no fim do mês')}</small></span>
           <span class="val ${p.v<0?'negativo':p.v>0?'positivo':''}">`+
          `${U.dinheiro(p.v)}</span>`}));
      if(!e.transacoes.length && !pend.length)
        c.corpo.innerHTML=`<div class="em-construcao">${_t('Nada ainda.')}</div>`;
      for(const t of e.transacoes.slice(0,200)){
        c.corpo.appendChild(el('div',{class:'transacao', html:
          `<span class="dia">${t.dia}</span><span class="desc">${t.descricao}</span>
           <span class="val ${t.valor<0?'negativo':t.valor>0?'positivo':''}">`+
          `${t.valor?U.dinheiro(t.valor):'—'}</span>`}));
      }
      pg.appendChild(c);
      return;
    }

    /* mesma conta do fechamento: a tela nunca promete o que não cobra */
    const cx = TO.financeiro.contas(e);
    const pat = TO.financeiro.patrimonio(e);
    const pagantes = e.membros.filter(m=>!m.preso).length;

    const grade = el('div',{class:'colunas-3'});

    /* o que a Gestão comprometeu nesta semana entra na conta da tela */
    const sem  = TO.financeiro.resumoDaSemana(e);
    const comp = sem.gestao;

    const c1 = cartao(_t('Fluxo da semana'));
    c1.corpo.innerHTML =
      `<div class="valorao"><span>${_t('Receitas')}</span>
         <b class="positivo">${U.dinheiro(sem.receita)}</b></div>
       <div class="valorao"><span>${_t('Despesas')}</span>
         <b class="negativo">${U.dinheiro(sem.despesa)}</b></div>`
      + (comp.total
         ? `<div class="linha-dado"><span>${_t('Conta fixa')}</span>
              <b class="negativo">${U.dinheiro(-cx.despesa)}</b></div>
            <div class="linha-dado"><span>${_t('Decidido na Gestão')}`+
           `${comp.pendente?'':` <small class="fraco">${_t('pago')}</small>`}</span>
              <b class="negativo">${U.dinheiro(-comp.total)}</b></div>` : '')
      + `<div class="valorao"><span>${_t('Saldo da semana')}</span>
           <b class="${sem.saldo>=0?'positivo':'negativo'}">${U.dinheiro(sem.saldo)}</b></div>`;
    const btDet = el('button',{class:'bt larga', texto:_t('Detalhes')});
    btDet.onclick = ()=>{ subFin='transacoes'; redesenhar(); };
    let btUlt = null;
    if(e.ultimoFechamento){
      btUlt = el('button',{class:'bt larga', texto:_t('Último fechamento do mês')});
      btUlt.onclick = ()=>abrirFechamento(e.ultimoFechamento);
    }
    c1.rodape(btDet, btUlt);
    grade.appendChild(c1);

    const c2 = cartao(_t('Caixa'));
    c2.corpo.innerHTML =
      `<div class="valorao"><span>${_t('Em caixa')}</span>
         <b class="${e.dinheiro<0?'negativo':''}">${U.dinheiro(e.dinheiro)}</b></div>
       <div class="linha-dado"><span>${_t('Membros pagantes')}</span><b>${pagantes}`+
      `${pagantes<e.membros.length?` <span class="fraco">${_t('de {n}', {n:e.membros.length})}</span>`:''}</b></div>
       <div class="linha-dado"><span>${e.torcida.sedeNivel > 0 ? _t('Sede nível {n}', {n:e.torcida.sedeNivel}) : _t('Sem sede (ponto de encontro)')}</span>
         <b>${U.dinheiro(TO.financeiro.MANUT_SEDE[e.torcida.sedeNivel])}${_t('/mês')}</b></div>
       <div class="linha-dado"><span>${_t('Bares · lojas · subsedes')}</span>
         <b>${pat.bares.length} · ${pat.lojas.length} · ${pat.subsedes.length}</b></div>`
      + (e.semanasNoVermelho
         ? `<div class="linha-dado"><span class="negativo">${_tn(e.semanasNoVermelho, 'No vermelho há {n} semana — a moral sofre.', 'No vermelho há {n} semanas — a moral sofre.')}</span></div>`
         : '');
    if(e.historicoSemanas && e.historicoSemanas.length){
      c2.corpo.appendChild(el('div',{class:'titulo-pagina', texto:_t('Últimas semanas'),
        estilo:{fontSize:'12px', paddingTop:'10px'}}));
      for(const h of e.historicoSemanas.slice(0,6))
        c2.corpo.appendChild(el('div',{class:'transacao', html:
          `<span class="dia">${_t('S{n}', {n:h.semana})}</span>
           <span class="desc">${_t('caixa {valor}', {valor:U.dinheiro(h.caixa)})}</span>
           <span class="val ${h.saldo<0?'negativo':'positivo'}">${U.dinheiro(h.saldo)}</span>`}));
    }
    grade.appendChild(c2);

    const linha = (rot, v, neg) =>
      el('div',{class:'linha-dado', html:
        `<span>${rot}</span><b class="${v?(neg?'negativo':'positivo'):'fraco'}">`+
        `${v?U.dinheiro(neg?-v:v):'—'}</b>`});

    const c3 = cartao(_t('Receitas'), _t('por semana'));
    if(!cx.receitas.length) c3.corpo.appendChild(linha(_t('Nada entrando'), 0));
    for(const r of cx.receitas) c3.corpo.appendChild(linha(r.rot, r.v, false));

    const c4 = cartao(_t('Despesas'), _t('por semana'));
    for(const d of cx.despesas) c4.corpo.appendChild(linha(d.rot, d.v, true));

    /* GESTÃO → FINANCEIRO: caravana, recepção de aliado e investida não
       são conta fixa de semana; são decisão. Ficam num cartão só delas,
       dizendo o que já saiu do caixa e o que ainda vai sair. */
    const c5 = cartao(_t('Compromissos da semana'), _t('decididos nas mensagens do feed'));
    if(!comp.itens.length)
      c5.corpo.innerHTML = '<div class="em-construcao">'+
        _t('Nada decidido nesta semana que mexa no caixa.')+'</div>';
    for(const i of comp.itens){
      const val = i.tipo==='acao'  ? _t('1 ação')
                : i.tipo==='aviso' ? _t('sem custo')
                : U.dinheiro(-i.v);
      const est = i.tipo==='aviso' ? '' : i.pago ? ' '+_t('pago') : ' '+_t('a pagar');
      c5.corpo.appendChild(el('div',{class:'linha-dado', html:
        `<span>${i.rot}<br><small class="fraco">${i.nota}</small></span>
         <b class="${i.tipo==='dinheiro'?'negativo':'fraco'}">${val}`+
        `${est?`<small class="fraco">·${est}</small>`:''}</b>`}));
    }
    if(comp.itens.length)
      c5.corpo.appendChild(el('div',{class:'linha-dado total', html:
        `<span>${_t('Total decidido')}</span><b class="${comp.total?'negativo':'fraco'}">`+
        `${comp.total?U.dinheiro(-comp.total):'—'}</b>`}));

    const col3 = el('div'); col3.append(c3,c4,c5);
    grade.appendChild(col3);

    pg.appendChild(grade);
  }

  /* =======================================================
     COMPETIÇÕES (GDD §18)
     Layout do mockup: abas grandes por divisão, classificação
     à esquerda e a rodada navegável à direita.
     ======================================================= */
  let compSel = null, rodadaSel = null, faseSel = null;
  /* a vista extra da competição: null (a tela normal), 'publico' ou
     'historico' (pedido do dono, 25/08/2026) */
  let vistaComp = null;

  const nomeClube = id => (TO.mundo.time(id)||{}).nome || '—';
  const corClube  = id => ((TO.mundo.time(id)||{}).cores || ['#666'])[0];

  function abasGrandes(itens, atual, aoTrocar){
    const cx = el('div',{class:'abas-grandes'});
    for(const it of itens){
      const b = el('button',{texto:it.rot});
      b.classList.toggle('on', it.id===atual);
      b.disabled = !!it.desabilitada;
      if(it.dica) b.title = it.dica;
      b.onclick = ()=>aoTrocar(it.id);
      cx.appendChild(b);
    }
    return cx;
  }

  /* quadro genérico no formato do mockup: faixa de título + corpo */
  function quadro(titulo, direita){
    const q = el('div',{class:'quadro'});
    const h = el('header');
    h.appendChild(el('h2',{texto:titulo}));
    if(direita) h.appendChild(direita);
    q.appendChild(h);
    q.corpo = el('div');
    q.appendChild(q.corpo);
    q.rodape = (...bts)=>{
      const r = el('div',{class:'rodape'});
      bts.forEach(b=>b && r.appendChild(b));
      q.appendChild(r); return q;
    };
    return q;
  }

  function tabelaLiga(e, comp, ig){
    const linhas = TO.competicoes.tabela(comp, ig);
    const meu = e.torcida.clubeId;
    const zona = comp.pontosCorridos ? 0 : comp.passam;
    const t = el('table',{class:'liga'});
    t.innerHTML =
      `<thead><tr><th>#</th><th class="time">${_t('Time')}</th>`+
      _t('<th>P</th><th>V</th><th>E</th><th>D</th><th>GP</th><th>GC</th><th>SG</th>')+
      `</tr></thead>`;
    const tb = el('tbody');
    linhas.forEach((l,i)=>{
      const cls = [];
      if(l.id===meu) cls.push('meu');
      if(zona && i<zona) cls.push('sobe');
      const tr = el('tr',{class:cls.join(' ')});
      tr.innerHTML =
        `<td class="pos">${i+1}</td>
         <td class="time">${chipClube(l.id, corClube(l.id))}${nomeClube(l.id)}</td>
         <td>${l.p}</td><td>${l.v}</td><td>${l.e}</td><td>${l.d}</td>
         <td>${l.gp}</td><td>${l.gc}</td><td>${l.sg>0?'+':''}${l.sg}</td>`;
      tb.appendChild(tr);
    });
    t.appendChild(tb);
    return t;
  }

  /* uma partida na lista da rodada, no formato do mockup */
  function linhaJogo(e, comp, j, semana, dia){
    const meu = e.torcida.clubeId;
    const feito = j.gc!=null;
    const d = TO.estado.dataDaSemana(e.data.ano, semana, dia || comp.dia || 6);
    const SEM = [_t('DOM'),_t('SEG'),_t('TER'),_t('QUA'),_t('QUI'),_t('SEX'),_t('SÁB')];
    const quando = `${SEM[d.getDay()]} ${String(d.getDate()).padStart(2,'0')}/`+
                   `${String(d.getMonth()+1).padStart(2,'0')} · ${TO.competicoes.horaDoJogo(j)}`;
    const cx = el('div',{class:'jogo'+(j.c===meu||j.f===meu?' meu':'')+(feito?' feito':'')});
    cx.appendChild(el('div',{class:'quando', texto:quando}));
    cx.appendChild(el('div',{class:'duelo', html:
      `<span class="casa">${nomeClube(j.c)}${chipClube(j.c, corClube(j.c))}</span>
       <span class="${feito?'placar':'x'}">${feito?`${j.gc} × ${j.gf}`:'×'}</span>
       <span class="fora">${chipClube(j.f, corClube(j.f))}${nomeClube(j.f)}</span>`}));
    return cx;
  }

  /* o rótulo da etapa vem do motor como dado ("Rodada 4", "Oitavas"):
     traduz só aqui, na hora de mostrar */
  const rotEtapa = r => {
    let m = /^Rodada (\d+)$/.exec(r || '');
    if(m) return _t('Rodada {n}', {n:m[1]});
    if((m = /^Fecha (\d+)$/.exec(r || ''))) return _t('Fecha {n}', {n:m[1]});
    if((m = /^Grupos · (\d+)ª rodada$/.exec(r || ''))) return _t('Grupos · {n}ª rodada', {n:m[1]});
    if((m = /^(\d+)ª rodada$/.exec(r || ''))) return _t('{n}ª rodada', {n:m[1]});
    return _t(r);
  };

  function painelRodada(e, comp){
    const es = TO.competicoes.etapas(comp);
    if(rodadaSel===null || rodadaSel>=es.length) rodadaSel = TO.competicoes.etapaAtual(comp);
    const i = U.limitar(rodadaSel, 0, es.length-1);
    const et = es[i];

    /* cabeçalho é o próprio navegador: ‹ RODADA 4 DE 38 › */
    const q = el('div',{class:'quadro'});
    const cab = el('header',{class:'nav-rodada'});
    const ant = el('button',{html:'‹'}), pro = el('button',{html:'›'});
    ant.disabled = i<=0; pro.disabled = i>=es.length-1;
    ant.onclick = ()=>{ rodadaSel = i-1; redesenhar(); };
    pro.onclick = ()=>{ rodadaSel = i+1; redesenhar(); };
    cab.appendChild(ant);
    cab.appendChild(el('h2',{html:
      `${rotEtapa(et.rot)}<span class="conta">${_t('de {n}', {n:es.length})}</span>`}));
    cab.appendChild(pro);
    q.appendChild(cab);
    q.corpo = el('div');
    q.appendChild(q.corpo);

    const rolo = el('div',{class:'rolo'});
    for(const j of et.jogos)
      rolo.appendChild(linhaJogo(e, comp, j, et.semana, et.dia));
    if(!et.jogos.length)
      rolo.appendChild(el('div',{class:'em-construcao', texto:_t('Sem jogos nesta fase.')}));
    q.corpo.appendChild(rolo);
    return q;
  }

  /* =======================================================
     COMPETIÇÕES EM TRÊS NÍVEIS (régua do dono, 23/08/2026)

     Três botões em cima — INTERNACIONAL, NACIONAL, REGIONAL — e
     embaixo o filtro da competição. No nacional entra também o filtro
     do país, que é o que separa dez calendários. O regional só existe
     no Brasil: lá fora não há estadual.

     Antes era uma fileira única de nove abas misturando Série A,
     Copa do Brasil, LNT, América do Sul e Conmebol. Com dez países
     isso não escala, e nem diz ao jogador o que é o quê.
     ======================================================= */
  let nivelComp = 'nacional', paisComp = null;

  /* =======================================================
     AS BANDEIRAS DOS DEZ PAÍSES (pedido do dono, 23/08/2026;
     banco de verdade em 02/09/2026)

     O filtro do país era dez nomes escritos; virou uma fileira de
     bandeirinhas. Elas eram desenhadas à mão em SVG — o dono mandou
     buscar um banco com as bandeiras de todos os países: entrou o
     flag-icons (lipis, MIT, npm v7.5.0), que cobre o mundo inteiro
     em SVG 4×3. Os dez países do jogo moram em img/bandeiras/<iso>.svg
     e a fileira, a seleção de torcida e o que mais precisar de país
     puxam dali pelo mesmo cano IMG() dos escudos. País sem arquivo
     cai na sigla escrita, como o escudo cai no quadradinho.
     ======================================================= */
  const PAIS_ISO = {
    'Brasil':'br', 'Argentina':'ar', 'Bolívia':'bo', 'Chile':'cl',
    'Colômbia':'co', 'Equador':'ec', 'Paraguai':'py', 'Peru':'pe',
    'Uruguai':'uy', 'Venezuela':'ve'
  };

  function bandeira(pais){
    const iso = PAIS_ISO[pais];
    if(!iso) return '';
    return `<img class="bandeira" src="${IMG('img/bandeiras/'+iso+'.svg')}" `+
           `width="30" height="20" alt="${_t(pais)}">`;
  }

  const NIVEIS = [
    {id:'internacional', rot:_t('Internacional')},
    {id:'nacional',      rot:_t('Nacional')},
    {id:'regional',      rot:_t('Regional')}
  ];

  /* o cardápio de cada nível: [{id, rot, conta}] */
  function menuDoNivel(e){
    if(nivelComp === 'internacional'){
      /* mesmo antes de a edição montar as duas abas existem: o
         Histórico e a Média de público não dependem do calendário */
      const cm = e.conmebol || {};
      return [{id:'libertadores', rot:'Libertadores',
               conta:((cm.libertadores||{}).clubes||[]).length || null},
              {id:'sulamericana', rot:'Sul-Americana',
               conta:((cm.sulamericana||{}).clubes||[]).length || null}];
    }
    if(nivelComp === 'regional'){
      const S = e.temporada;
      if(!S) return [];
      return S.competicoes.filter(c=>c.tipo==='regional')
        .map(c=>({id:c.id, rot:c.nome, conta:c.clubes.length}));
    }
    /* nacional: depende do país */
    /* JOGADOR DE FORA: o Brasil não tem temporada, tem tabela — então
       ele desce pro mesmo caminho dos outros nove, logo abaixo. */
    const temBR = e.temporada &&
      (e.temporada.competicoes||[]).some(c=>c.tipo==='nacional');
    if(paisComp === 'Brasil' && temBR){
      const S = e.temporada;
      const fora = (S ? S.competicoes.filter(c=>c.tipo==='nacional') : [])
        .map(c=>({id:c.id, rot:c.nome.replace('Brasileirão ',''),
                  conta:c.clubes.length}));
      const copa = S && S.competicoes.find(c=>c.copa);
      if(copa) fora.push({id:copa.id, rot:copa.nome, conta:copa.clubes.length});
      /* o botão Histórico do menu saiu (ordem do dono, 25/08/2026):
         o Histórico por competição supre melhor */
      return fora;
    }
    const P = (e.ligas||{}).paises && e.ligas.paises[paisComp];
    const fora = P ? Object.keys(P.divisoes).map(d=>({
      id:'liga:'+d, rot:d.replace(paisComp+' ','').replace('Brasileirão ',''),
      conta:P.divisoes[d].clubes.length})) : [];
    const copa = (e.conmebol||{}).copas && e.conmebol.copas[paisComp];
    if(copa) fora.push({id:'copa-nac', rot:copa.nome, conta:copa.clubes.length});
    return fora;
  }

  /* A FILEIRA DE BANDEIRAS É SEMPRE A MESMA. Antes ela saía de
     `E.ligas`, que só nasce no primeiro tique da semana — no dia 1 do
     jogo a linha tinha uma bandeira só, e crescia sozinha depois. Agora
     a lista é a dos países que têm clube, que não muda nunca; país sem
     tabela ainda mostra "Ainda não" ao ser aberto, como sempre. */
  let _paises = null;
  const paisesJogaveis = e => {
    if(!_paises){
      const s = new Set(['Brasil']);
      for(const t of TO.mundo.todosTimes) if(t.pais) s.add(t.pais);
      _paises = ['Brasil'].concat([...s].filter(p=>p!=='Brasil').sort());
    }
    return _paises;
  };

  /* SEM SPOILER (correção do dono, 01/10/2026): "isso ocorre na
     classificação também em competições". Enquanto o cartão da nossa
     partida espera o apito final, as telas de resultado leem o mundo
     como estava de manhã (`TO.estado.antesDoJogo`, a foto tirada antes
     de o dia ser sorteado): tabela, rodada, chave, campeão, as ligas
     e as copas de fora. A foto vive só na memória; jogo recarregado no
     meio da partida mostra o mundo de agora. */
  function eSemSpoiler(){
    const e = E();
    const f = TO.estado.antesDoJogo;
    if(!e || !f || f.abs !== e.data.absoluto) return e;
    if(!(TO.feed.partidaPendente && TO.feed.partidaPendente(e))) return e;
    const p = Object.create(e);
    p.temporada = f.temporada; p.ligas = f.ligas; p.conmebol = f.conmebol;
    return p;
  }
  function pintarCompeticoes(){
    const e = eSemSpoiler(), pg = U.$('.pagina[data-pag="competicoes"]');
    pg.innerHTML='';
    pg.appendChild(el('div',{class:'titulo-barra', html:`<h1>${_t('Competições')}</h1>`}));

    if(!e.temporada){
      pg.appendChild(emConstrucao(_t('Sem temporada'),_t('Comece um jogo novo pra gerar a tabela.')));
      return;
    }

    /* ---- os três botões ---- */
    pg.appendChild(abasGrandes(NIVEIS, nivelComp, id=>{
      nivelComp = id; compSel = null; rodadaSel = null; faseSel = null;
      vistaComp = null; redesenhar();
    }));

    /* ---- o filtro do país, só no nacional ---- */
    if(nivelComp === 'nacional'){
      const paises = paisesJogaveis(e);
      /* a aba que abre é a do país da nossa torcida: jogando com a La 12
         a primeira tabela a aparecer tem que ser a da Argentina */
      const meuPais = TO.competicoes.paisDoJogador(e);
      if(!paises.includes(paisComp))
        paisComp = paises.includes(meuPais) ? meuPais : 'Brasil';
      /* O PAÍS TAMBÉM EM DROPDOWN (dono, 12/09/2026). Eram dez
         bandeiras numa fileira, e no celular elas quebravam em duas
         linhas antes mesmo do dropdown da competição. A bandeira do
         país escolhido fica ao lado do seletor: ela é o que se
         reconhece de longe, e o nome está logo ali dentro. */
      const meu = TO.competicoes.paisDe(TO.mundo.time(e.torcida.clubeId)||{});
      const cxP = escolha(_t('País'),
        paises.map(p=>({id:p, rot:_t(p) + (p===meu ? ' · '+_t('a nossa') : '')})),
        paisComp,
        p => { paisComp = p; compSel = null; vistaComp = null; redesenhar(); },
        'drop-pais');
      const bd = bandeira(paisComp);
      if(bd) cxP.insertAdjacentHTML('afterbegin', bd);
      pg.appendChild(cxP);
    }

    /* ---- o filtro da competição ---- */
    const menu = menuDoNivel(e);
    if(nivelComp === 'regional' && !menu.length){
      pg.appendChild(emConstrucao(_t('Sem regional'),
        _t('Competição regional só existe no Brasil: lá fora não há estadual.')));
      return;
    }
    if(!menu.length){
      pg.appendChild(emConstrucao(_t('Ainda não'),
        _t('Esta parte do calendário ainda não abriu neste ano.')));
      return;
    }
    if(!menu.some(m=>m.id===compSel)) compSel = escolhaPadrao(e, menu);
    const trocarComp = id => { compSel = id; rodadaSel = null; faseSel = null;
                               vistaComp = null; redesenhar(); };
    /* TODA COMPETIÇÃO EM DROPDOWN (dono, 12/09/2026). O regional tem
       uma por estado e o nacional uma por divisão de dez países; o
       internacional tem só duas, mas ficar de botão fazia a tela
       trocar de vocabulário de uma aba pra outra. */
    pg.appendChild(escolha(_t('Competição'),
      menu.map(m=>({id:m.id, rot:m.rot, nota:m.conta})),
      compSel, trocarComp,
      /* no nacional os dois seletores ficam um embaixo do outro: o
         `com-pais` recua o de baixo pela largura da bandeira, pra que
         os dois campos comecem na mesma coluna */
      'drop-comp' + (nivelComp === 'nacional' ? ' com-pais' : '')));

    /* A LOGO DA COMPETIÇÃO (pedido do dono, 01/10/2026): a marca e o
       nome por extenso, em cima do corpo — o mapa de arquivos está em
       dados/competicoes_logos.js. A divisão de fora chega como
       'liga:Chile Primera B', que já é o nome completo. */
    {
      const it = menu.find(m=>m.id===compSel);
      const nomeLogo = it && (String(compSel).startsWith('liga:') ? compSel.slice(5) : it.rot);
      const src = it && TO.dados.logoDaCompeticao && TO.dados.logoDaCompeticao(nomeLogo, paisComp);
      /* (no jogo 3D as logos vêm embutidas, como os escudos: IMG resolve) */
      if(src) pg.appendChild(el('div',{class:'comp-marca', html:
        `<img src="${IMG(src)}" alt="">`+
        `<div><b>${escHTML(nomeLogo === 'LNT' ? _t('Liga Nacional de Torcidas') : nomeLogo)}</b>`+
        `<small>${escHTML(nivelComp === 'internacional' ? 'CONMEBOL'
                 : nivelComp === 'regional' ? _t('Regional') : _t(paisComp))}</small></div>`}));
    }

    /* ---- o corpo ---- */
    if(nivelComp === 'internacional'){ pintarConmebolUm(e, pg, compSel); return; }
    if(compSel === 'copa-nac'){
      pintarCopaNacional(e, pg, e.conmebol.copas[paisComp]); return;
    }
    if(String(compSel).startsWith('liga:')){
      pintarLigaDeFora(e, pg, paisComp, compSel.slice(5)); return;
    }
    const comp = e.temporada.competicoes.find(c=>c.id===compSel);
    if(!comp){ pg.appendChild(emConstrucao(_t('Sem dados'),_t('Competição não encontrada.'))); return; }
    pintarCompeticaoBR(e, pg, comp);
  }

  /* abre na competição que o clube do jogador disputa */
  function escolhaPadrao(e, menu){
    const meu = TO.mundo.time(e.torcida.clubeId);
    if(nivelComp === 'nacional' && paisComp === 'Brasil' && meu){
      const div = (e.divisoes||{})[meu.id] || meu.divisao;
      const achou = menu.find(m=>div.endsWith(m.rot));
      if(achou) return achou.id;
    }
    if(nivelComp === 'regional' && meu){
      const reg = (e.regionais||{})[meu.id] || meu.regional;
      const achou = menu.find(m=>m.rot === reg);
      if(achou) return achou.id;
    }
    return menu[0].id;
  }

  /* ---------- o corpo de uma competição brasileira ---------- */
  function pintarCompeticaoBR(e, pg, comp){
    const vista = botoesDaCompeticao(pg);
    if(vista === 'publico'){
      pg.appendChild(painelPublico(e, clubesDaComp(comp), comp.nome)); return; }
    if(vista === 'historico'){
      /* o campeão do ANO CORRENTE ainda não está na virada: entra
         na frente da lista quando a competição já decidiu */
      const anosJogo = (comp.campeao
        ? [{ano:e.data.ano, campeao:comp.campeao, vice:comp.vice}] : [])
        .concat(titulosDoJogo(e, comp.nome));
      pg.appendChild(painelHistoricoComp(e, comp.id, comp.nome, anosJogo));
      return; }
    const es = TO.competicoes.etapas(comp);
    const atual = TO.competicoes.etapaAtual(comp);
    const duas = el('div',{class:'comp-duas'});
    const esq = el('div');

    if(comp.campeao){
      const c = quadro(_t('Campeão'));
      c.corpo.appendChild(el('div',{class:'campeao', estilo:{padding:'12px 14px'}, html:
        `${IC.get('trofeu')}<div><b>${nomeClube(comp.campeao)}</b>
         <small>${_t('vice: {nome}', {nome:nomeClube(comp.vice)})}</small></div>`}));
      esq.appendChild(c);
    }
    /* UMA PÁGINA POR FASE (pedido do dono, 24/08/2026): a
       classificação — com todos os grupos — é uma página, e cada fase
       do mata é outra, nas setas. Competição de fase única segue no
       quadro de sempre, sem navegador. */
    const paginas = [];
    if(comp.grupos.length && comp.grupos.some(g=>g && g.length)){
      const corpo = el('div');
      comp.grupos.forEach((g, ig)=>{
        if(comp.grupos.length>1)
          corpo.appendChild(el('div',{class:'fase-rot',
            texto:_t('Grupo {g}', {g:'ABCDEFGH'[ig]||ig+1}),
            estilo:{padding:'8px 14px 3px'}}));
        const rolo = el('div',{class:'rolo'});
        rolo.appendChild(tabelaLiga(e, comp, ig));
        corpo.appendChild(rolo);
      });
      paginas.push({rot:_t('Classificação'), semana:0, corpo});
    }
    for(const fase of (comp.mata||[]))
      paginas.push({rot:fase.fase, semana:fase.semana,
                    corpo:paginaFaseMata(e, fase)});

    if(paginas.length > 1){
      esq.appendChild(painelFases(paginas, faseCorrente(e, paginas)));
    } else if(paginas.length === 1){
      const q = quadro(_t('Classificação'), el('span',{class:'conta',
        texto:_t('{rot} de {n}', {rot:es[atual] ? rotEtapa(es[atual].rot) : '', n:es.length})}));
      q.corpo.appendChild(paginas[0].corpo);
      esq.appendChild(q);
    } else if(comp.copa){
      esq.appendChild(painelChave(e, comp));
    }

    duas.appendChild(esq);
    duas.appendChild(painelRodada(e, comp));
    pg.appendChild(duas);
  }

  /* =======================================================
     OS DOIS BOTÕES DA COMPETIÇÃO (pedido do dono, 25/08/2026)
     Média de público — quanto cada organizada põe no estádio
     em casa e como visitante — e Histórico, com os maiores
     campeões e a lista real de campeões e vices por ano.
     ======================================================= */
  function botoesDaCompeticao(pg){
    const f = el('div',{class:'filtros-linha vista-comp'});
    for(const [id, rot] of [['publico',_t('Média de público')],
                            ['historico',_t('Histórico')]]){
      const b = el('button',{class:vistaComp===id?'on':'', texto:rot});
      b.onclick = ()=>{ vistaComp = vistaComp===id ? null : id; redesenhar(); };
      f.appendChild(b);
    }
    pg.appendChild(f);
    return vistaComp;
  }

  /* A MÉDIA DE PÚBLICO sai da régua que o jogo já usa no dia de jogo —
     a MESMA do jogador pros dois lados (ordem do dono, 31/08/2026):
     em casa a organizada põe todo o efetivo de pé na rua (a nossa leva
     os aptos); como visitante vai a caravana da conta da vontade, a
     mesma que `caravanaDe` faz. */
  function painelPublico(e, clubes, rotulo){
    const set = new Set(clubes||[]);
    const linhas = [];
    for(const o of TO.mundo.todasTorcidas){
      if(o.incompleta || !set.has(o.clubeId)) continue;
      const nossa = o.id === e.torcida.id;
      const casa = nossa ? TO.membros.aptosParaOEstadio(e).length
                         : TO.relacoes.disponiveisIA(e, o.id);
      let fora;
      if(nossa){
        const est = TO.planejamento.estimativaCaravana(e);
        fora = est ? est.vao : Math.max(5, Math.round(casa * TO.util.limitar(
          0.72 - 0.18 + (e.indicadores.moral/20)*0.4, 0.08, 0.95)));
      } else fora = TO.planejamento.caravanaDe(o, 0, e);
      linhas.push({id:o.id, nome:o.nome, nossa, casa, fora,
        clube:(TO.mundo.time(o.clubeId)||{}).nome || ''});
    }
    const quadroDe = (titulo, chave, nota)=>{
      const q = quadro(titulo, el('span',{class:'conta',
        texto:_tn(linhas.length, '{n} organizada', '{n} organizadas')}));
      q.corpo.appendChild(el('div',{class:'recado', html:nota}));
      const rolo = el('div',{class:'rolo'});
      linhas.sort((a,b)=>b[chave]-a[chave]).forEach((l,i)=>{
        rolo.appendChild(el('div',{class:'transacao',
          estilo: l.nossa ? {background:'var(--rubro-fundo)'} : null, html:
          `<span class="dia">${_t('{n}º', {n:i+1})}</span>
           <span class="desc">${linkTorcida(l.id, l.nome)} `+
          `<small class="fraco">· ${l.clube}</small></span>
           <span class="val">${U.numero(l[chave])}</span>`}));
      });
      if(!linhas.length) q.corpo.appendChild(el('div',
        {class:'em-construcao', texto:_t('Nenhuma organizada mapeada aqui.')}));
      q.corpo.appendChild(rolo);
      return q;
    };
    const cx = el('div',{class:'comp-duas'});
    const esq = el('div'), dir = el('div');
    esq.appendChild(quadroDe(_t('Média de público — em casa'), 'casa',
      _t('{comp}: quanto cada organizada põe no estádio jogando em casa — todo o efetivo de pé.',
         {comp:rotulo||_t('A competição')})));
    dir.appendChild(quadroDe(_t('Média como visitante'), 'fora',
      _t('A caravana típica na estrada: quem está de pé vezes a vontade de viajar, que sobe com a moral.')));
    cx.appendChild(esq); cx.appendChild(dir);
    return cx;
  }

  /* O HISTÓRICO: a base real (dados/historia.js) com os anos do JOGO
     emendados por cima — o que a temporada guardou de 2026 em diante. */
  function painelHistoricoComp(e, chave, nomeComp, jogoAnos){
    const hist = (TO.dados.historia||{})[chave] || null;
    const anosJogo = (jogoAnos||[]).map(t=>({ano:t.ano,
      campeao:nomeClube(t.campeao), vice:t.vice?nomeClube(t.vice):null, jogo:true}));
    const anosReais = ((hist&&hist.anos)||[]).map(([a,c,v])=>
      ({ano:a, campeao:c, vice:v, jogo:false}));
    const todos = anosJogo.concat(anosReais);
    const cx = el('div',{class:'comp-duas'});

    /* maiores: a contagem real da história inteira (quando a base a
       traz) mais os títulos conquistados dentro do jogo */
    const conta = new Map();
    if(hist && hist.maiores)
      for(const [n,t] of hist.maiores) conta.set(n, t);
    else
      for(const l of anosReais)
        if(l.campeao) conta.set(l.campeao, (conta.get(l.campeao)||0)+1);
    for(const l of anosJogo)
      if(l.campeao) conta.set(l.campeao, (conta.get(l.campeao)||0)+1);
    const maiores = [...conta.entries()].sort((a,b)=>b[1]-a[1]).slice(0,12);

    const esq = el('div');
    const q1 = quadro(_t('Maiores campeões'), el('span',{class:'conta',
      texto:nomeComp||''}));
    if(hist && hist.nota)
      q1.corpo.appendChild(el('div',{class:'recado', html:hist.nota}));
    if(!maiores.length)
      q1.corpo.appendChild(el('div',{class:'em-construcao',
        texto:_t('Sem campeão registrado ainda — a história começa agora.')}));
    maiores.forEach(([n,t],i)=>{
      q1.corpo.appendChild(el('div',{class:'transacao', html:
        `<span class="dia">${_t('{n}º', {n:i+1})}</span>
         <span class="desc">${n}</span>
         <span class="val">${_tn(t, '{n} título', '{n} títulos')}</span>`}));
    });
    esq.appendChild(q1);
    cx.appendChild(esq);

    const dir = el('div');
    const q2 = quadro(_t('Campeões e vices por ano'), el('span',{class:'conta',
      texto:_tn(todos.length, '{n} edição', '{n} edições')}));
    const rolo = el('div',{class:'rolo'});
    for(const l of todos)
      rolo.appendChild(el('div',{class:'transacao',
        estilo: l.jogo ? {background:'var(--rubro-fundo)'} : null, html:
        `<span class="dia">${l.ano}</span>
         <span class="desc"><b>${l.campeao}</b>`+
        `${l.vice?` <small class="fraco">· ${_t('vice: {nome}', {nome:l.vice})}</small>`:''}</span>`+
        `${l.jogo?`<span class="val fraco">${_t('no jogo')}</span>`:''}`}));
    if(!todos.length)
      q2.corpo.appendChild(el('div',{class:'em-construcao',
        texto:_t('Nenhuma edição registrada.')}));
    q2.corpo.appendChild(rolo);
    dir.appendChild(q2);
    cx.appendChild(dir);
    return cx;
  }

  /* os títulos que o JOGO guardou pra esta competição */
  const titulosDoJogo = (e, nomeComp) =>
    (((e.temporada||{}).titulos)||[]).filter(t=>t.comp === nomeComp);

  const clubesDaComp = comp =>
    (comp.clubes && comp.clubes.length) ? comp.clubes
      : [...new Set((comp.grupos||[]).flat())];

  /* =======================================================
     UMA PÁGINA POR FASE (pedido do dono, 24/08/2026)
     Competição com mais de uma fase vira um navegador com as
     setas da rodada — ‹ FASE › — na ordem das fases. A
     Libertadores anda das três prévias pra classificação dos
     grupos e daí oitavas, quartas, semi e final.
     ======================================================= */
  function painelFases(paginas, atual){
    if(faseSel===null || faseSel>=paginas.length)
      faseSel = U.limitar(atual||0, 0, paginas.length-1);
    const i = U.limitar(faseSel, 0, paginas.length-1);
    const p = paginas[i];
    const q = el('div',{class:'quadro'});
    const cab = el('header',{class:'nav-rodada'});
    const ant = el('button',{html:'‹'}), pro = el('button',{html:'›'});
    ant.disabled = i<=0; pro.disabled = i>=paginas.length-1;
    ant.onclick = ()=>{ faseSel = i-1; redesenhar(); };
    pro.onclick = ()=>{ faseSel = i+1; redesenhar(); };
    cab.appendChild(ant);
    cab.appendChild(el('h2',{html:
      `${rotEtapa(p.rot)}<span class="conta">${_t('de {n}', {n:paginas.length})}</span>`}));
    cab.appendChild(pro);
    q.appendChild(cab);
    const corpo = el('div');
    corpo.appendChild(p.corpo);
    q.appendChild(corpo);
    return q;
  }

  /* em que página a tela abre: a última fase que já começou */
  function faseCorrente(e, paginas){
    let a = 0;
    paginas.forEach((p,i)=>{
      if(p.semana!=null && p.semana <= e.data.semana) a = i; });
    return a;
  }

  /* o corpo de uma fase de mata: todos os jogos dela, na chave */
  function paginaFaseMata(e, fase, nome){
    nome = nome || nomeClube;
    const meu = e.torcida.clubeId;
    const corpo = el('div');
    const reais = (fase.jogos||[]).filter(j=>j.f);
    const passes = (fase.jogos||[]).length - reais.length;
    corpo.appendChild(el('div',{class:'fase-rot',
      texto:`${_t('semana {n}', {n:fase.semana})}`+
            ` · ${_tn(reais.length, '{n} jogo', '{n} jogos')}`+
            (passes?` · ${_tn(passes, '{n} passa direto', '{n} passam direto')}`:'')}));
    const rolo = el('div',{class:'rolo'});
    for(const j of reais){
      const feito = j.gc!=null;
      /* A COLUNA DA DIREITA É FIXA (pedido do dono, 17/09/2026): o
         placar fica sempre na mesma coluna, e o que decidiu — agregado
         e pênaltis, entre parênteses — mora ao lado dele, sem a série
         de bolinhas cobrança a cobrança. */
      const pen = j.pen ? `(${j.pen.c} × ${j.pen.f})` : j.penaltis ? _t('(pên.)') : '';
      const lado = [j.agregado ? _t('agr. {placar}', {placar:j.agregado}) : '', pen].filter(Boolean).join(' ');
      rolo.appendChild(el('div',{class:'jogo-chave'+
        (j.c===meu||j.f===meu?' meu':''), html:
        `<span class="a ${j.venceu===j.c?'venceu':''}">${nome(j.c)}</span>
         <b>${feito?`${j.gc} × ${j.gf}`:'—'}</b>
         <span class="b ${j.venceu===j.f?'venceu':''}">${nome(j.f)}</span>
         <em class="${pen?'pen':''}">${lado}</em>`}));
      /* o nome do estádio quando se sabe qual é; a Conmebol só marca
         que a final é em campo neutro (correção de 18/09/2026: sem
         isto a página da final escrevia "campo neutro · true") */
      if(j.neutro) rolo.appendChild(el('div',{class:'sub-chave',
        texto: typeof j.neutro === 'string' ? `${_t('campo neutro')} · ${j.neutro}`
                                            : _t('campo neutro')}));
    }
    if(!reais.length) rolo.appendChild(el('div',{class:'em-construcao',
      texto:_t('Os jogos desta fase ainda não estão marcados.')}));
    corpo.appendChild(rolo);
    return corpo;
  }

  /* a chave de uma copa jogada: uma página por fase */
  function painelChave(e, comp){
    if(!(comp.mata||[]).length){
      const q = quadro(_t('Chave'), el('span',{class:'conta',
        texto:_t('{n} clubes', {n:(comp.clubes||[]).length})}));
      q.corpo.innerHTML = '<div class="em-construcao">'+
        _t('A copa começa na semana {n}.', {n:comp.semanaInicio})+'</div>';
      return q;
    }
    const paginas = comp.mata.map(f=>({rot:f.fase, semana:f.semana,
      corpo:paginaFaseMata(e, f)}));
    return painelFases(paginas, faseCorrente(e, paginas));
  }

  /* =======================================================
     UMA LIGA DE FORA NA TELA (dono, 23/08/2026)
     Os torneios do ano, a classificação de cada zona, o
     quadrangular ou hexagonal em andamento, o mata-mata e a
     tabela anual.

     A LIGA DO PAÍS DO JOGADOR TAMBÉM MOSTRA OS JOGOS (régua do
     dono, 23/08/2026). Ela é a única que guarda partida com data
     — as outras nove só guardam classificação —, então é nela
     que o painel de rodada com ‹ › aparece, do lado direito, no
     mesmo lugar e no mesmo desenho da competição brasileira.
     Quando não há jogo guardado, o lado direito volta a ser o
     mata-mata, como era.
     ======================================================= */
  let torneioSel = null;

  /* a competição-sombra que `ligas.js` pendura em E.temporada pro país
     do jogador: é dela que saem os jogos com data */
  const sombraDe = (e, T) => T && T.compId &&
    ((e.temporada||{}).competicoes||[]).find(c=>c.id === T.compId &&
      (c.rodadas||[]).length) || null;

  const nomeT = id => (TO.mundo.time(id)||{}).nome || '—';
  const corT  = id => ((TO.mundo.time(id)||{}).cores || ['#888'])[0];

  /* =======================================================
     QUEM VAI PRA CONMEBOL (pedido do dono, 23/08/2026)

     "Quando eu selecionar um país as competições dos demais países
     seguem aparecendo, mas somente mostrando a classificação e se tiver
     finalizado dizendo quem foi o campeão, o vice e os demais
     classificados pras competições Conmebol."

     A tabela dizia quem ganhou, mas não o que isso valeu. Este quadro
     fecha a conta do ano: campeão, vice e a lista das vagas, Copa
     Libertadores primeiro e Copa Sul-Americana depois, na ordem em que
     `conmebol.js` distribui de verdade. Vale pra qualquer um dos dez
     países, jogue o jogador nele ou não.
     ======================================================= */
  function painelVagasConmebol(e, pais, D){
    if(!TO.conmebol || !TO.conmebol.vagasDoPais) return null;
    const v = TO.conmebol.vagasDoPais(e, pais);
    if(!v || (!v.lib.length && !v.sul.length)) return null;
    const proximo = (e.data.ano || 2026) + 1;

    const q = quadro(_t('Vagas da Conmebol · {ano}', {ano:proximo}),
      el('span',{class:'conta', texto:_tn(v.lib.length + v.sul.length, '{n} vaga', '{n} vagas')}));

    if(D && D.campeao){
      q.corpo.appendChild(el('div',{class:'campeao', estilo:{padding:'12px 14px'}, html:
        `${IC.get('trofeu')}<div><b>${nomeT(D.campeao)}</b>`+
        `<small>${D.vice ? _t('vice: {nome}', {nome:nomeT(D.vice)}) : _t('campeão do ano')}</small></div>`}));
    }

    /* o campeão continental já tem a vaga na mão, e ela não sai da
       tabela do país — é o que faz o Brasil ter oito e a Argentina
       sete numa Libertadores de sete e seis */
    for(const id of v.donos)
      q.corpo.appendChild(el('div',{class:'sub-chave',
        texto:_t('{nome} entra como campeão continental, fora da conta do país', {nome:nomeT(id)})}));

    /* a numeração é a da fila do país, e corre pelos dois torneios: o
       5º do campeonato é o 1º da Sul-Americana, e mostrar "1º" ali
       faria parecer que ele ganhou alguma coisa */
    let n = 0;
    const linhas = (rot, lista, classe)=>{
      if(!lista.length) return;
      q.corpo.appendChild(el('div',{class:'fase-rot', texto:rot}));
      for(const id of lista){
        n++;
        const nosso = id === e.torcida.clubeId;
        q.corpo.appendChild(el('div',{class:'vaga-cm '+classe+(nosso?' meu':''), html:
          `<span class="pos">${_t('{n}º', {n})}</span>`+
          `${chipClube(id, corT(id))}`+
          `<span class="nm">${nomeT(id)}</span>`}));
      }
    };
    linhas('Libertadores', v.lib, 'lib');
    linhas('Sul-Americana', v.sul, 'sul');

    if(!D || !D.campeao)
      q.corpo.appendChild(el('div',{class:'sub-chave',
        texto:_t('a temporada ainda corre — a lista muda com a tabela')}));
    return q;
  }

  function pintarLigaDeFora(e, pg, pais, div){
    const L = TO.ligas;
    const P = (e.ligas||{}).paises && e.ligas.paises[pais];
    const D = P && P.divisoes[div];
    if(!D){ pg.appendChild(emConstrucao(_t('Sem dados'),
      _t('Esta liga ainda não montou neste ano.'))); return; }

    const nomes = D.torneios.map(t=>t.nome);
    if(!nomes.includes(torneioSel)) torneioSel = nomes[0];

    const vista = botoesDaCompeticao(pg);
    if(vista === 'publico'){
      pg.appendChild(painelPublico(e, D.clubes, div)); return; }
    if(vista === 'historico'){
      /* a base real vale pra PRIMEIRA divisão do país; os anos do
         JOGO saem do arquivo anual das ligas (e o ano corrente, do
         que a divisão já decidiu) */
      const primeira = Object.keys(P.divisoes)[0] === div;
      const anosJogo = [];
      const linhaDe = (ano, dv)=>{
        if((dv.torneios||[]).length > 1){
          for(const T of dv.torneios)
            if(T.campeao) anosJogo.push({ano:`${ano} (${T.nome})`,
              campeao:T.campeao, vice:T.vice});
        } else if(dv.campeao)
          anosJogo.push({ano, campeao:dv.campeao, vice:dv.vice});
      };
      const anoAtual = (e.ligas||{}).ano || e.data.ano;
      const decididos = (D.torneios||[]).filter(t=>t.campeao);
      if(decididos.length > 1 || (decididos.length === 1 && !D.campeao))
        for(const T of decididos)
          anosJogo.push({ano:`${anoAtual} (${T.nome})`,
                         campeao:T.campeao, vice:T.vice});
      else if(D.campeao)
        anosJogo.push({ano:anoAtual, campeao:D.campeao, vice:D.vice});
      for(const h of (e.ligasHistorico||[])){
        const dv = ((h.paises||{})[pais]||[]).find(x=>x.div === div);
        if(dv) linhaDe(h.ano, dv);
      }
      pg.appendChild(painelHistoricoComp(e, primeira ? 'liga:'+pais : div,
        div, anosJogo)); return; }

    const duas = el('div',{class:'comp-duas'});
    const esq = el('div');

    if(D.campeao){
      const q = quadro(_t('Campeão do ano'), el('span',{class:'conta',
        texto:D.comoFechou||''}));
      q.corpo.appendChild(el('div',{class:'campeao', estilo:{padding:'12px 14px'}, html:
        `${IC.get('trofeu')}<div><b>${nomeT(D.campeao)}</b>`+
        `<small>${D.vice?_t('vice: {nome}', {nome:nomeT(D.vice)}):''}</small></div>`}));
      if(D.campeaoDeLiga) q.corpo.appendChild(el('div',{class:'sub-chave',
        texto:_t('Campeão de Liga (tabela anual): {nome}', {nome:nomeT(D.campeaoDeLiga)})}));
      esq.appendChild(q);
    }

    if(D.torneios.length > 1){
      const f3 = el('div',{class:'filtros-linha torneios'});
      for(const T of D.torneios){
        const b = el('button',{class:(T.nome===torneioSel?'on':''), html:
          `${T.nome}${T.campeao?'<span class="conta">✓</span>':''}`});
        b.onclick = ()=>{ torneioSel = T.nome; rodadaSel = null; faseSel = null; redesenhar(); };
        f3.appendChild(b);
      }
      esq.appendChild(f3);
    }

    const T = D.torneios.find(x=>x.nome===torneioSel) || D.torneios[0];
    const fase = T.fases[T.faseAtual] || {};
    const zonas = T.zonas && T.zonas.length > 1 ? T.zonas : [D.clubes];
    zonas.forEach((z, iz)=>{
      const rot = zonas.length > 1 ? `${T.nome} · ${_t('zona {z}', {z:'AB'[iz]||iz+1})}` : T.nome;
      const q = quadro(rot, el('span',{class:'conta', texto: T.campeao
        ? _t('encerrado') : _t('fecha {n} de {total}', {n:T.fecha, total:fase.fechas||'—'})}));
      const rolo = el('div',{class:'rolo'});
      rolo.appendChild(tabelaLiga2(L.ordenar(T.tabela, z), T.passam,
                                   e.torcida.clubeId));
      q.corpo.appendChild(rolo);
      esq.appendChild(q);
    });

    if(T.grupos && T.grupos.length){
      T.grupos.forEach((g, ig)=>{
        const q = quadro(T.grupos.length>1
          ? _t('Quadrangular {g}', {g:'AB'[ig]||ig+1}) : _t('Hexagonal final'));
        const rolo = el('div',{class:'rolo'});
        rolo.appendChild(tabelaLiga2(L.ordenar(T.tabelaGrupo[ig], g), 1,
                                     e.torcida.clubeId));
        q.corpo.appendChild(rolo);
        esq.appendChild(q);
      });
    }

    /* A CONTA DO ANO FECHA A COLUNA. A vaga continental sai da primeira
       divisão do país; repetir o quadro na segunda seria dizer que a
       Primera B dá vaga na Libertadores, o que ela não dá. Vem depois
       das tabelas porque é o que elas decidem. */
    if(Object.keys(P.divisoes)[0] === div){
      const vg = painelVagasConmebol(e, pais, D);
      if(vg) esq.appendChild(vg);
    }

    const anual = D.anual && Object.keys(D.anual).length
      ? {rot:_t('Tabela anual'),
         linhas: L.ordenar(D.anual, D.clubes).slice(0,6)
           .map((l,i)=>_t('{pos}º {nome} · {p} pts', {pos:i+1, nome:nomeT(l.id), p:l.p}))}
      : null;

    const sombra = sombraDe(e, T);
    if(sombra){
      /* liga do jogador: classificação à esquerda, jogos à direita —
         o mesmo desenho da tela brasileira. O mata-mata desce pro pé
         da coluna esquerda, porque a direita agora é a rodada. */
      if(T.mata.length || anual)
        esq.appendChild(chaveSimples(_t('Mata-mata'), T.mata, anual));
      duas.appendChild(esq);
      duas.appendChild(painelRodada(e, sombra));
    } else {
      duas.appendChild(esq);
      duas.appendChild(chaveSimples(_t('Mata-mata'), T.mata, anual));
    }
    pg.appendChild(duas);
  }

  /* uma tabela de liga estrangeira: só o que a classificação guarda */
  function tabelaLiga2(linhas, passam, meuClube){
    const t = el('table',{class:'liga'});
    t.innerHTML = `<thead><tr><th>#</th><th class="time">${_t('Clube')}</th>`+
      _t('<th>P</th><th>J</th><th>V</th><th>E</th><th>D</th><th>GP</th><th>GC</th><th>SG</th>')+
      `</tr></thead>`;
    const tb = el('tbody');
    linhas.forEach((l,i)=>{
      const cls = [];
      if(l.id === meuClube) cls.push('meu');
      if(passam && i < passam) cls.push('sobe');
      const tr = el('tr',{class:cls.join(' ')});
      const sg = l.gp - l.gc;
      tr.innerHTML = `<td class="pos">${i+1}</td>
        <td class="time">${chipClube(l.id, corT(l.id))}${nomeT(l.id)}</td>
        <td>${l.p}</td><td>${l.j}</td><td>${l.v}</td><td>${l.e}</td><td>${l.d}</td>
        <td>${l.gp}</td><td>${l.gc}</td><td>${sg>0?'+':''}${sg}</td>`;
      tb.appendChild(tr);
    });
    t.appendChild(tb);
    return t;
  }

  /* a chave de um torneio que guarda só o resultado */
  function chaveSimples(titulo, mata, extra){
    const q = quadro(titulo, el('span',{class:'conta',
      texto:_tn((mata||[]).length, '{n} fase', '{n} fases')}));
    if(!mata || !mata.length){
      q.corpo.innerHTML = '<div class="em-construcao">'+
        _t('A chave abre quando a fase regular terminar.')+'</div>';
    }
    for(const m of (mata||[])){
      q.corpo.appendChild(el('div',{class:'fase-rot',
        texto:`${rotEtapa(m.fase)}${m.neutro?' · '+_t('campo neutro'):''}`}));
      for(const j of m.jogos){
        /* jogo guardado empatado com vencedor decidido saiu nos
           pênaltis: sem esta linha o placar 1 × 1 com um nome em
           negrito parece erro de conta */
        const nosPen = j.gc != null && j.gc === j.gf && j.venceu;
        q.corpo.appendChild(el('div',{class:'jogo-chave', html:
          `<span class="a ${j.venceu===j.c?'venceu':''}">${nomeT(j.c)}</span>
           <b>${j.gc!=null?`${j.gc} × ${j.gf}`:'—'}</b>
           <span class="b ${j.venceu===j.f?'venceu':''}">${nomeT(j.f)}</span>
           ${nosPen?`<em class="pen">${_t('nos pênaltis')}</em>`:''}`}));
      }
    }
    if(extra){
      q.corpo.appendChild(el('div',{class:'fase-rot', texto:extra.rot}));
      for(const l of extra.linhas)
        q.corpo.appendChild(el('div',{class:'sub-chave', texto:l}));
    }
    return q;
  }

  /* =======================================================
     LIBERTADORES E SUL-AMERICANA
     ======================================================= */
  /* A CONMEBOL COM JOGOS NA TELA (pedido do dono, 24/08/2026): o
     mesmo painel de rodadas da Série A, montado sobre as fechas e o
     mata-mata guardados na edição — as fechas já jogadas com placar,
     as futuras com a chave do sorteio esperando a bola. */
  function compDaConmebol(c){
    const DIA = TO.conmebol.DIA;
    const rodadas = (c.fechas||[]).map(f=>({
      rot:_t('Fecha {n}', {n:f.fecha}), semana:f.semana,
      jogos:f.jogos.map(j=>({c:j.c, f:j.f, gc:j.gc, gf:j.gf, d:DIA, h:'21:30'}))}));
    /* as fechas que ainda vêm: a chave existe desde o sorteio */
    if(c.faseAtual === 'grupos' && (c.grupos||[]).length && c.calGrupos){
      for(let i = rodadas.length; i < c.calGrupos.length; i++){
        const jogos = [];
        c.grupos.forEach(g=>{
          for(const [a,b] of TO.ligas.jogosDaFecha(g, i, 2))
            jogos.push({c:a, f:b, d:DIA, h:'21:30'});
        });
        rodadas.push({rot:_t('Fecha {n}', {n:i+1}), semana:c.calGrupos[i], jogos});
      }
    }
    /* TUDO NUMA LINHA DO TEMPO SÓ: prévia, fechas e mata em ordem de
       semana — senão o navegador de rodadas abria na Fase 3 depois de
       seis fechas jogadas, porque o mata vem depois na lista */
    for(const m of (c.mata||[]))
      rodadas.push({rot:m.fase, semana:m.semana,
        jogos:m.jogos.map(j=>({c:j.c, f:j.f, gc:j.gc, gf:j.gf,
          venceu:j.venceu, d:DIA, h:'21:30'}))});
    rodadas.sort((a,b)=>(a.semana||0)-(b.semana||0));
    return {id:'cm-vista', nome:c.nome, dia:DIA, copa:true,
      grupos:c.grupos && c.grupos.length ? c.grupos : [[]],
      rodadas, mata:[]};
  }

  function pintarConmebolUm(e, pg, qual){
    const c = (e.conmebol||{})[qual];
    /* o histórico e o público existem mesmo antes de a edição montar */
    const nomeCM = c ? c.nome
      : (qual==='libertadores' ? 'Copa Libertadores' : 'Copa Sul-Americana');
    const vista = botoesDaCompeticao(pg);
    if(vista === 'publico'){
      pg.appendChild(painelPublico(e, (c&&c.clubes)||[], nomeCM)); return; }
    if(vista === 'historico'){
      const anosJogo = (c && c.campeao
        ? [{ano:(e.conmebol||{}).ano || e.data.ano,
            campeao:c.campeao, vice:c.vice}] : [])
        .concat((e.conmebolHistorico||[])
          .filter(h=>h[qual] && h[qual].campeao)
          .map(h=>({ano:h.ano, campeao:h[qual].campeao, vice:h[qual].vice})));
      pg.appendChild(painelHistoricoComp(e, qual, nomeCM, anosJogo)); return; }
    if(!c){ pg.appendChild(emConstrucao(_t('Ainda não'),
      _t('As copas da Conmebol montam na virada do ano.'))); return; }
    const duas = el('div',{class:'comp-duas'});
    const esq = el('div');

    if(c.campeao){
      const q = quadro(_t('Campeão'));
      q.corpo.appendChild(el('div',{class:'campeao', estilo:{padding:'12px 14px'}, html:
        `${IC.get('trofeu')}<div><b>${nomeT(c.campeao)}</b>`+
        `<small>${_t('vice: {nome}', {nome:nomeT(c.vice)})}</small></div>`}));
      esq.appendChild(q);
    }
    /* UMA PÁGINA POR FASE (pedido do dono, 24/08/2026): as prévias
       (Fase 1, 2 e 3 na Libertadores), depois a classificação da fase
       de grupos, depois oitavas, quartas, semi e final — nas setas. */
    const cal = c.calGrupos || [];
    const inicioGrupos = cal.length ? cal[0] : null;
    const mata = c.mata || [];
    const antes  = mata.filter(m=>inicioGrupos!=null ? m.semana < inicioGrupos : true);
    const depois = mata.filter(m=>inicioGrupos!=null ? m.semana >= inicioGrupos : false);
    const paginas = [];
    for(const m of antes)
      paginas.push({rot:m.fase, semana:m.semana,
                    corpo:paginaFaseMata(e, m, nomeT)});
    const corpoG = el('div');
    if((c.grupos||[]).length){
      c.grupos.forEach((g, ig)=>{
        corpoG.appendChild(el('div',{class:'fase-rot',
          texto:_t('Grupo {g}', {g:'ABCDEFGH'[ig]||ig+1}),
          estilo:{padding:'8px 14px 3px'}}));
        const rolo = el('div',{class:'rolo'});
        rolo.appendChild(tabelaLiga2(TO.ligas.ordenar(c.tabela[ig], g),
          qual==='libertadores'?2:1, e.torcida.clubeId));
        corpoG.appendChild(rolo);
      });
    }else{
      /* edição recém-montada ainda não sorteou os grupos: em vez de
         uma página vazia, mostra quem ganhou a última */
      corpoG.appendChild(el('div',{class:'em-construcao',
        html:_t('Os grupos são sorteados depois das fases prévias.')}));
      const antEd = (e.conmebolHistorico||[])[0];
      if(antEd && antEd[qual] && antEd[qual].campeao)
        corpoG.appendChild(el('div',{class:'sub-chave',
          texto:_t('Campeão de {ano}: {nome}', {ano:antEd.ano, nome:nomeT(antEd[qual].campeao)})}));
    }
    paginas.push({rot:_t('Fase de grupos'),
      semana: inicioGrupos!=null ? inicioGrupos
            : (antes.length ? antes[antes.length-1].semana+1 : 1),
      corpo:corpoG});
    for(const m of depois)
      paginas.push({rot:m.fase, semana:m.semana,
                    corpo:paginaFaseMata(e, m, nomeT)});
    esq.appendChild(painelFases(paginas, faseCorrente(e, paginas)));
    duas.appendChild(esq);
    /* a direita é a rodada, como na Série A: fechas e mata-mata
       navegáveis, com placar no que já rolou */
    const dir = el('div');
    const vistaCM = compDaConmebol(c);
    if(vistaCM.rodadas.length || vistaCM.mata.length)
      dir.appendChild(painelRodada(e, vistaCM));
    const vagas = quadro(_t('Vagas por país'));
    const rolo = el('div',{class:'rolo', estilo:{padding:'8px 14px 12px'}});
    for(const [pais, n] of Object.entries(
        qual==='libertadores' ? TO.conmebol.VAGAS_LIB : TO.conmebol.VAGAS_SUL))
      rolo.appendChild(el('div',{class:'sub-chave', texto:`${_t(pais)}: ${n}`}));
    vagas.corpo.appendChild(rolo);
    dir.appendChild(vagas);
    duas.appendChild(dir);
    pg.appendChild(duas);
  }

  /* a copa nacional de um país de fora */
  function pintarCopaNacional(e, pg, copa){
    const vista = botoesDaCompeticao(pg);
    if(vista === 'publico'){
      pg.appendChild(painelPublico(e, copa.clubes, copa.nome)); return; }
    if(vista === 'historico'){
      /* os anos do jogo saem do arquivo da Conmebol, que guarda as
         copas nacionais junto (e o ano corrente, se já decidiu) */
      const anosJogo = (copa.campeao
        ? [{ano:(e.conmebol||{}).ano || e.data.ano,
            campeao:copa.campeao, vice:copa.vice}] : []);
      for(const h of (e.conmebolHistorico||[])){
        const cp = (h.copas||[]).find(x=>x.nome === copa.nome);
        if(cp && cp.campeao)
          anosJogo.push({ano:h.ano, campeao:cp.campeao, vice:cp.vice});
      }
      pg.appendChild(painelHistoricoComp(e, 'copa:'+copa.nome, copa.nome,
        anosJogo)); return; }
    const duas = el('div',{class:'comp-duas'});
    const esq = el('div');
    /* a copa do país do jogador é jogada de verdade, então ela mostra
       a chave à esquerda e a rodada à direita, como a Copa do Brasil */
    const sombra = copa.comJogos &&
      ((e.temporada||{}).competicoes||[]).find(c=>c.tipo === 'copa-de-fora'
        && (c.mata||[]).length);
    const q = quadro(copa.nome, el('span',{class:'conta',
      texto:_t('{n} clubes de todas as divisões', {n:copa.clubes.length})}));
    if(copa.campeao)
      q.corpo.appendChild(el('div',{class:'campeao', estilo:{padding:'12px 14px'}, html:
        `${IC.get('trofeu')}<div><b>${nomeT(copa.campeao)}</b>`+
        `<small>${_t('vice: {nome}', {nome:nomeT(copa.vice)})}</small></div>`}));
    else q.corpo.appendChild(el('div',{class:'em-construcao',
      html:_t('A copa corre por dentro do ano, do 32-avos à final.')}));
    esq.appendChild(q);
    if(sombra){
      esq.appendChild(painelChave(e, sombra));
      duas.appendChild(esq);
      duas.appendChild(painelRodada(e, sombra));
    } else {
      duas.appendChild(esq);
      duas.appendChild(chaveSimples(_t('Chave'), copa.mata, null));
    }
    pg.appendChild(duas);
  }

  /* o painelHistorico global saiu (ordem do dono, 25/08/2026): o
     Histórico de cada competição supre melhor a necessidade */

  /* =======================================================
     GESTÃO INTELIGENTE
     A tela onde a semana vira plano: ir em paz ou atacar,
     onde, com quanta bomba, em quantos bondes, como receber o
     aliado e por qual estrada viajar.
     ======================================================= */
  /* A FORMA DO BOTE NO PLANO (23/12/2026): sem escolher aqui, o jogo pergunta na hora da briga */
  function campoDoBote(p, mudou){
    const Cb = TO.diaJogo.combate, cx = el('div', {class:'bote-plano'}), b = p.bote || {};
    cx.appendChild(el('div', {class:'fase-rot', texto:_t('Como dar o bote')}));
    cx.appendChild(opcoes([{id:'', rot:_t('Decidir na hora'), nota:_t('o jogo pergunta antes da briga')}].concat(Cb.BOTES.map(f=>({id:f.id, rot:_t(f.nome), nota:_t(f.nota)}))), b.forma || '',
      id=>{ p.bote = id ? {forma:id, sinal:b.sinal || 'mando'} : null; mudou(); }));
    const f = Cb.BOTES.find(x=>x.id === b.forma);
    if(f && f.sinal){
      cx.appendChild(el('div', {class:'fase-rot', texto:_t('O sinal')}));
      cx.appendChild(opcoes([{id:'mando', rot:_t('Eu mando'), nota:_t('o botão AGORA, durante a briga')}, {id:'auto', rot:_t('Sozinho, na hora boa'), nota:_t('o bonde sai quando eles chegam perto')}], b.sinal || 'mando',
        id=>{ p.bote = {forma:b.forma, sinal:id}; mudou(); }));
    }
    return cx;
  }
  function opcoes(itens, atual, aoTrocar){
    const cx = el('div',{class:'opcoes'});
    for(const it of itens){
      const b = el('button',{class:'opcao'+(it.id===atual?' on':'')+
        (it.desabilitada?' off':'')});
      b.disabled = !!it.desabilitada;
      b.innerHTML =
        `<span class="rot">${it.rot}</span>
         ${it.custo!==undefined?`<span class="custo">${
            it.custo ? U.dinheiro(-it.custo) : _t('de graça')}</span>`:''}
         <small>${it.nota||''}</small>`;
      b.onclick = ()=>aoTrocar(it.id);
      cx.appendChild(b);
    }
    return cx;
  }

  function medidor(rot, valor, max, cor){
    return `<div class="medidor"><span>${rot}</span>
      <i><b style="width:${U.limitar(valor/max,0,1)*100}%;background:${cor||'var(--rubro-vivo)'}"></b></i>
      <em>${valor}</em></div>`;
  }

  /* =======================================================
     CALENDÁRIO
     Três abas, como no mockup: o mês da torcida, a rotina que
     roda sozinha e a agenda de qualquer clube.
     ======================================================= */
  let abaCal = 'torcida', mesCal = null, agendaClube = null, agendaFiltro = 'todas';

  const MES_NOME = [_t('Janeiro'),_t('Fevereiro'),_t('Março'),_t('Abril'),_t('Maio'),_t('Junho'),_t('Julho'),
                    _t('Agosto'),_t('Setembro'),_t('Outubro'),_t('Novembro'),_t('Dezembro')];
  const DIA_CURTO = [_t('Dom'),_t('Seg'),_t('Ter'),_t('Qua'),_t('Qui'),_t('Sex'),_t('Sáb')];
  const DIA_LONGO = [_t('Segunda'),_t('Terça'),_t('Quarta'),_t('Quinta'),_t('Sexta'),_t('Sábado'),_t('Domingo')];

  function pintarCalendario(){
    const e = eSemSpoiler(), pg = U.$('.pagina[data-pag="calendario"]');
    pg.innerHTML='';
    pg.appendChild(el('div',{class:'titulo-barra', html:`<h1>${_t('Calendário')}</h1>`}));
    pg.appendChild(abasGrandes([
      {id:'torcida',    rot:_t('Calendário da torcida')},
      {id:'expediente', rot:_t('Expediente da Sede')},
      {id:'time',       rot:_t('Agenda do time')}
    ], abaCal, id=>{ abaCal=id; redesenhar(); }));

    if(!e.temporada){
      pg.appendChild(emConstrucao(_t('Sem calendário'),_t('Comece um jogo novo pra gerar a tabela.')));
      return;
    }
    if(abaCal==='expediente') pg.appendChild(painelExpediente(e));
    else if(abaCal==='time') pg.appendChild(painelAgendaTime(e));
    else pg.appendChild(painelMes(e));
  }

  /* ---------- aba 1: o mês ---------- */
  function painelMes(e){
    const C = TO.competicoes;
    const hoje = TO.estado.dataDaSemana(e.data.ano, e.data.semana, e.data.dia);
    if(mesCal===null) mesCal = hoje.getFullYear()*12 + hoje.getMonth();
    const ano = Math.floor(mesCal/12), mes = mesCal%12;

    const q = el('div',{class:'quadro'});
    const cab = el('div',{class:'mes-cab'});
    const ant = el('button',{html:'‹'}), pro = el('button',{html:'›'});
    ant.onclick = ()=>{ mesCal--; redesenhar(); };
    pro.onclick = ()=>{ mesCal++; redesenhar(); };
    cab.appendChild(ant);
    cab.appendChild(el('div',{class:'titulo',
      html:`${MES_NOME[mes]}<small>${_t('de {ano}', {ano})}</small>`}));
    cab.appendChild(pro);
    q.appendChild(cab);

    /* agenda do clube indexada por semana e dia: numa semana de Copa do
       Brasil tem jogo na quarta e no sábado */
    const agenda = new Map(), caravanas = new Map();
    /* os botes marcados na reunião (dono, 22/09/2026) */
    const botes = new Map();
    for(const b of (e.botes||[])) if(b.ano === e.data.ano) botes.set(`${b.semana}/${b.dia}`, b);
    /* as operações de assalto marcadas (o planejamento, 30/09/2026) */
    const assaltos = new Map();
    for(const o of (e.assaltos||[])) if(o.ano === e.data.ano && !o.cancelado) assaltos.set(`${o.semana}/${o.dia}`, o);
    for(const j of C.agendaDoClube(e, e.torcida.clubeId)){
      agenda.set(`${j.semana}/${j.dia}`, j);
      /* jogo fora, em outra cidade: a véspera e o dia seguinte são da
         caravana e a semana perde esses dias (GDD §7.3) */
      const viagem = TO.financeiro.diasDaViagem(e, j);
      if(!viagem.length) continue;
      const t = TO.mundo.time(j.adversario);
      const cidade = (TO.mundo.cidade(t.mapa)||{}).nome || t.cidade || '';
      /* dias corridos: a volta de um jogo de domingo cai na segunda,
         já na semana seguinte */
      viagem.forEach((a, i)=>{
        const semana = Math.floor(a/7)+1, dia = (a%7)+1;
        caravanas.set(`${semana}/${dia}`, {rot: i===0?_t('IDA'):_t('VOLTA'), cidade});
      });
    }

    const grade = el('div',{class:'mes'});
    for(const d of DIA_CURTO) grade.appendChild(el('div',{class:'cab', texto:d}));

    const primeiro = new Date(ano, mes, 1);
    const noMes = new Date(ano, mes+1, 0).getDate();
    const inicio = new Date(primeiro);
    inicio.setDate(1 - primeiro.getDay());        // volta até o domingo
    /* só as semanas que tocam o mês: nada de linha vazia no fim */
    const celulas = Math.ceil((primeiro.getDay() + noMes)/7) * 7;
    for(let k=0;k<celulas;k++){
      const d = new Date(inicio);
      d.setDate(inicio.getDate() + k);
      grade.appendChild(celulaDoDia(e, d, mes, hoje, agenda, caravanas, botes, assaltos));
    }
    q.appendChild(grade);
    return q;
  }

  /* O DIA DA REUNIÃO NO CALENDÁRIO (30/09/2026): a mesa é num dia sorteado
     do mês (feed.js, `diaDaReuniao`); caindo em jogo ou viagem, senta no
     primeiro dia livre depois — o calendário mostra esse */
  const reuniaoDoMes = new Map();
  function diaDaReuniaoEm(e, ano, mes){
    const F = TO.feed;
    if(!F || !F.diaDaReuniao) return null;
    /* (só o modo rápido existe desde 13/11/2026, e nele não há reunião: as pautas chegam por mensagem) */
    if(TO.estado.rapido && TO.estado.rapido(e)) return null;
    const chave = `${e.torcida.id}|${e.data.absoluto || 0}|${ano}|${mes}`;
    if(reuniaoDoMes.has(chave)) return reuniaoDoMes.get(chave);
    if(reuniaoDoMes.size > 40) reuniaoDoMes.clear();
    const k = diaDaReuniaoCru(e, ano, mes);
    reuniaoDoMes.set(chave, k);
    return k;
  }
  function diaDaReuniaoCru(e, ano, mes){
    const F = TO.feed;
    const ult = new Date(ano, mes + 1, 0).getDate();
    for(let k = F.diaDaReuniao(e, ano, mes); k <= ult; k++){
      const sd = TO.estado.semanaDiaDe(new Date(ano, mes, k));
      if(!sd) return null;
      if(sd.ano !== e.data.ano || !F.diaLivre || F.diaLivre(e, sd.semana, sd.dia)) return k;
    }
    return null;
  }

  function celulaDoDia(e, d, mesAtual, hoje, agenda, caravanas, botes, assaltos){
    const sd = TO.estado.semanaDiaDe(d);
    const cel = el('div',{class:'dia'});
    const classes = [];
    if(d.getMonth() !== mesAtual) classes.push('fora-do-mes');
    const mesmoDia = d.toDateString() === hoje.toDateString();
    if(mesmoDia) classes.push('hoje');
    else if(d < hoje) classes.push('passou');

    cel.appendChild(el('span',{class:'n', texto:String(d.getDate())}));

    if(sd && sd.ano===e.data.ano){
      const j  = agenda.get(`${sd.semana}/${sd.dia}`);
      const cv = caravanas.get(`${sd.semana}/${sd.dia}`);

      if(j){
        classes.push('jogo');
        cel.appendChild(el('span',{class:'rot', html:
          `${chipClube(j.adversario, corClube(j.adversario))}`+
          `${j.casa?'':'@ '}${nomeClube(j.adversario)}`}));
        cel.appendChild(el('span',{class:'sub',
          texto: j.jogado
            ? `${j.gp} × ${j.gc}`+(j.pen?' '+_t('({c}×{f} pên.)', {c:j.pen.c, f:j.pen.f}):'')
            : `${j.comp} · ${j.neutro ? _t('neutro') : j.casa?_t('casa'):_t('fora')}`}));
      }else if(cv){
        classes.push('caravana');
        cel.appendChild(el('span',{class:'rot', html:
          `${IC.get('onibus')}${_t('Caravana')}`}));
        cel.appendChild(el('span',{class:'sub', texto:`${cv.rot} · ${cv.cidade}`}));
      }else if(assaltos && assaltos.get(`${sd.semana}/${sd.dia}`)){
        const o = assaltos.get(`${sd.semana}/${sd.dia}`);
        const a = TO.acoes.ASSALTOS.find(x=>x.id === o.alvo) || {nome:''};
        const h = TO.acoes.HORARIOS_ASSALTO[o.horario] || {};
        classes.push('assalto');
        cel.appendChild(el('span',{class:'rot assalto-rot', html:
          `${IC.get('dinheiro') || ''}${o.feito ? _t('Assalto feito') : _t('Assalto marcado')}`}));
        cel.appendChild(el('span',{class:'sub', texto: o.feito && o.resultado
          ? `${_t(a.nome)} · ${U.dinheiro(o.resultado.butim)}`
          : `${_t(a.nome)} · ${h.hora || ''}`}));
      }else if(botes && botes.get(`${sd.semana}/${sd.dia}`)){
        const b = botes.get(`${sd.semana}/${sd.dia}`);
        classes.push('bote');
        cel.appendChild(el('span',{class:'rot bote-rot', html:
          `${IC.get('punho') || ''}${b.feito ? _t('Bote feito') : _t('Bote marcado')}`}));
        cel.appendChild(el('span',{class:'sub', texto:
          b.tipo === 'bar' ? _t('bar da {nome}', {nome:b.nome})
          : b.tipo === 'reuniao' ? _t('reunião na praça · {nome}', {nome:b.nome})
          : _t('casa de piscina · {nome}', {nome:b.nome})}));
      }else{
        /* OS TRÊS TURNOS NO DIA (pedido do dono, 24/08/2026): a célula
           mostrava só o primeiro turno preenchido, e o calendário
           escondia dois terços do expediente. Agora manhã, tarde e
           noite aparecem, cada um na sua linha. */
        const exp = TO.acoes.expediente(e);
        for(const turno of TO.acoes.turnos(e).map(t=>t.id)){
          const a = exp[turno] && TO.acoes.porId(exp[turno]);
          if(a) cel.appendChild(el('span',{class:'acao',
            html:`${IC.get(a.icone)}<span>${_t(a.nome)}</span>`}));
        }
      }
    }
    if(sd && d.getMonth() === mesAtual && d.getDate() === diaDaReuniaoEm(e, d.getFullYear(), d.getMonth()))
      cel.appendChild(el('span',{class:'reu-dia', html:`${IC.get('conversa') || ''}${_t('Reunião')}`}));
    cel.className = 'dia ' + classes.join(' ');
    return cel;
  }

  /* ---------- aba 2: o expediente da sede ---------- */
  function painelExpediente(e){
    const cx = el('div');
    cx.appendChild(el('div',{class:'recado', html:
      _t('Defina o <b>Expediente da Sede</b>: três turnos por dia — manhã, tarde e noite —, cada um com uma ação que a rapaziada toca sozinha.')+
      `<small>${_t('Por ser diário, o rendimento é reduzido: recrutar traz menos gente por turno, treinar treina menos membros. Dia de jogo do clube e dias de caravana ficam de fora.')}</small>`}));

    const exp = TO.acoes.expediente(e);
    const disponiveis = TO.acoes.agendaveis();
    /* sem sede só a tarde tem expediente (dono, 22/09/2026) */
    for(const t of TO.acoes.turnos(e)){
      const linha = el('div',{class:'linha-rotina'});
      linha.appendChild(el('span',{texto:_t(t.nome)}));
      const sel = el('select',{class:'campo'});
      sel.appendChild(el('option',{value:'', texto:_t('— sem ação —')}));
      for(const a of disponiveis){
        const o = el('option',{value:a.id,
          texto:`${_t(a.nome)} — ${TO.acoes.efeitoDe(E(), a)}`});
        if(exp[t.id]===a.id) o.selected = true;
        sel.appendChild(o);
      }
      sel.onchange = ()=>{
        exp[t.id] = sel.value || null;
        TO.estado.salvar();
        redesenhar();
      };
      linha.appendChild(sel);
      cx.appendChild(linha);
    }
    /* o que rendeu nos últimos dias */
    const feitas = (e.acoes.feitas || []).slice(-9).reverse();
    if(feitas.length){
      const c = cartao(_t('Últimos turnos'));
      for(const f of feitas)
        c.corpo.appendChild(el('div',
          {class:'transacao'+(f.ok===false?' turno-falhou':''), html:
          `<span class="dia">${_t('S{s}·d{d}', {s:f.semana, d:f.dia})}</span>
           <span class="desc">${f.msg||f.id}</span>`}));
      cx.appendChild(c);
    }
    return cx;
  }

  /* ---------- aba 3: a agenda de um clube ---------- */
  function painelAgendaTime(e){
    const C = TO.competicoes;
    const meu = TO.mundo.time(e.torcida.clubeId);
    if(!agendaClube) agendaClube = meu ? meu.id : TO.mundo.todosTimes[0].id;
    const clube = TO.mundo.time(agendaClube) || meu;

    const cx = el('div');

    /* seletor de clube */
    const escolha = el('div',{class:'escolha-time'});
    const col = el('div');
    col.appendChild(el('div',{class:'rot', texto:_t('Ver agenda de')}));
    const sel = el('select',{class:'campo'});
    /* SÓ O PAÍS FILTRADO (pedido do dono, 24/08/2026): a lista seguia
       os 388 clubes dos dez países; agora acompanha o país escolhido
       na tela de Competições — sem filtro lá, vale o país do jogador. */
    const paisSel = paisComp || TO.competicoes.paisDe(meu || {}) || 'Brasil';
    const doPais = [...TO.mundo.todosTimes]
      .filter(t=>TO.competicoes.paisDe(t) === paisSel)
      .sort((a,b)=>a.nome<b.nome?-1:1);
    if(meu && !doPais.some(t=>t.id === meu.id)) doPais.unshift(meu);
    if(!doPais.some(t=>t.id === agendaClube))
      agendaClube = (meu && meu.id) || (doPais[0] && doPais[0].id);
    for(const t of doPais){
      const o = el('option',{value:t.id,
        texto: t.id===(meu&&meu.id) ? _t('{nome} (seu time)', {nome:t.nome}) : t.nome});
      if(t.id===agendaClube) o.selected = true;
      sel.appendChild(o);
    }
    sel.onchange = ()=>{ agendaClube = sel.value; agendaFiltro='todas'; redesenhar(); };
    col.appendChild(sel);
    escolha.appendChild(col);
    escolha.appendChild(el('div',{class:'quem', html:
      `${chipClube(clube.id, corClube(clube.id))}
       <div><b>${clube.nome}</b>
         <small style="margin-left:8px">${clube.cidade} · `+
      `${clube.divisao.replace('Brasileirão ','')}</small></div>`}));
    cx.appendChild(escolha);

    const agenda = C.agendaDoClube(e, clube.id);
    const comps = [...new Set(agenda.map(j=>j.comp))];
    cx.appendChild(subabas(
      [{id:'todas', rot:_t('Todas')}].concat(comps.map(c=>({id:c, rot:c}))),
      agendaFiltro, id=>{ agendaFiltro=id; redesenhar(); }));

    const lista = agenda.filter(j=>agendaFiltro==='todas' || j.comp===agendaFiltro);
    const q = el('div',{class:'quadro'});
    const t = el('table',{class:'agenda'});
    t.innerHTML = `<thead><tr><th>${_t('Data')}</th><th>${_t('Hora')}</th><th>${_t('Competição')}</th>
                   <th>${_t('Local')}</th><th>${_t('Adversário')}</th><th style="text-align:center">${_t('Placar')}</th>
                   </tr></thead>`;
    const tb = el('tbody');
    for(const j of lista){
      const d = TO.estado.dataDaSemana(e.data.ano, j.semana, j.dia);
      const agora = j.semana===e.data.semana;
      const tr = el('tr',{class:agora?'meu':''});
      tr.innerHTML =
        `<td class="data"><b>${String(d.getDate()).padStart(2,'0')}/`+
          `${String(d.getMonth()+1).padStart(2,'0')}</b>
          <small>${DIA_CURTO[d.getDay()].toUpperCase()}</small></td>
         <td class="hora">${C.horaDoJogo({c:j.casa?clube.id:j.adversario,
                                          f:j.casa?j.adversario:clube.id})}</td>
         <td class="comp"><b>${j.comp}</b><small>${rotEtapa(j.fase)}</small></td>
         <td><span class="local ${j.casa?'casa':'fora'}">${j.casa?_t('Casa'):_t('Fora')}</span></td>
         <td><span class="adv">${chipClube(j.adversario, corClube(j.adversario))}
           ${nomeClube(j.adversario)}</span></td>
         <td class="placar">${j.jogado ? `${j.gp} × ${j.gc}` : '—'}`+
        `${j.pen ? `<small class="pen">${_t('{c} × {f} nos pênaltis', {c:j.pen.c, f:j.pen.f})}</small>` : ''}</td>`;
      tb.appendChild(tr);
    }
    t.appendChild(tb);
    const rolo = el('div',{class:'rolo', estilo:{maxHeight:'62vh'}});
    rolo.appendChild(t);
    q.appendChild(rolo);
    if(!lista.length)
      q.innerHTML = `<div class="em-construcao">${_t('Sem jogos nesta competição.')}</div>`;
    cx.appendChild(q);
    return cx;
  }

  /* =======================================================
     DIPLOMACIA
     ======================================================= */
  let subDip = 'relacoes', buscaDip = '';

  /* barra de −100 a +100 com o zero no meio, como no mockup */
  function barraRelacao(v){
    const meio = 50, larg = Math.abs(v)/100*50;
    const esq = v<0 ? meio-larg : meio;
    const cor = v<=-70?'#cc0000' : v<0?'#e05a3a' : v<20?'#6d6d6d'
              : v<70?'#1ab31a' : '#1a80e6';
    return `<span class="rel-barra">
      <i style="left:${esq}%;width:${larg}%;background:${cor}"></i>
      <u></u></span>`;
  }

  /* =======================================================
     A TELA DOS EIXOS (pedido do dono, 11/09/2026)
     Diplomacia → Eixos: em cima, o que mudou no mundo das alianças —
     quem entrou onde e que eixo nasceu, com o que é novidade em
     destaque —, e embaixo cada eixo com a lista inteira de membros. O
     nome do eixo é link pro perfil dele.
     ======================================================= */
  /* =======================================================
     A NOSSA MESA NOS EIXOS (pedido do dono, 11/09/2026)
     Em UM eixo só, a torcida pode sentar a própria mesa: fundar um
     eixo — nome escolhido por nós e os fundadores que a gente chamar —
     ou bater na porta de um eixo que já existe. E todo eixo nosso pode
     chamar um nome a cada 15 dias. As telas são três modais; quem diz
     o que pode e o que não pode é `TO.eixos`.
     ======================================================= */
  const pctChance = c => `${Math.round(c*100)}%`;
  const classeChance = c => c >= .6 ? 'boa' : c >= .35 ? 'meia' : 'magra';

  /* a lista de torcidas de um modal: chip, nome, praça, relação e chance */
  function linhaCandidata(c, marcada, aoClicar){
    const b = el('button',{class:'eixo-cand'+(marcada?' on':'')+(c.ok===false?' off':'')});
    b.disabled = c.ok === false || !aoClicar;
    b.innerHTML =
      `<span class="qm">${chipTorcida(c.id, (TO.mundo.coresDaTorcida(TO.mundo.torcida(c.id))||{}).cor || '#888')}`+
      `<b>${c.nome}</b><small>${(TO.financeiro.nomeCidade && TO.financeiro.nomeCidade(c.mapa)) || c.mapa||''}`+
      `${c.eixos ? ' · ' + _tn(c.eixos, '{n} eixo', '{n} eixos') : ''}</small></span>`+
      (c.ok === false
        ? `<span class="nao">${c.motivo||_t('não dá')}</span>`
        : `<span class="ch ${classeChance(c.chance)}">${pctChance(c.chance)}<small>${_t('topa')}</small></span>`);
    if(aoClicar) b.onclick = ()=>aoClicar(c);
    return b;
  }

  /* =======================================================
     A REUNIÃO MENSAL DE DIPLOMACIA (pedido do dono, 11/09/2026)
     O cartão do dia 5 abre esta tela. Ela é a mesa: um passo por
     assunto trazido de fora — aproximação, fim de treta, convite de
     eixo, nome na mesa — e um passo final com a nossa jogada, que é
     fundar um eixo ou pedir entrada num. Enquanto a mesa está aberta o
     relógio fica parado, e fechar sem encerrar deixa a reunião de pé:
     a decisão volta pro feed com o botão dela.
     ======================================================= */
  const MESES_R = ['janeiro','fevereiro','março','abril','maio','junho','julho',
                   'agosto','setembro','outubro','novembro','dezembro'];

  /* =======================================================
     OS PALCOS DA REUNIÃO — os construtores que a TELA (o modal de
     antes, hoje reserva) e a CENA (os balões no pátio da sede)
     compartilham. Cada um monta o seu pedaço num container dado: um
     assunto trazido de fora (`palcoDoItem`), o pedido a um aliado
     (`palcoDoPedido`), a nossa jogada nos eixos (`palcoDaMesa`) e a
     ata do que já se decidiu (`ata`). `aoMudar` é o repintar de quem
     chamou. Na cena (`modo === 'cena'`) os nomes não viram link: um
     link abriria painel por baixo do palco.
     ======================================================= */
  function construtoresDaReuniao(e, aoMudar, modo){
    const F = TO.feed, X = TO.eixos;
    const naCena = modo === 'cena';
    const nomeT = id => (TO.mundo.torcida(id)||{}).nome || '—';
    const fala = (cls, txt) => naCena ? el('div',{class:cls, texto: txt||''})
                                      : el('div',{class:cls, html: linkificarNomes(txt||'')});
    const depois = ()=>{ TO.estado.salvar(); aoMudar(); atualizarFeed(); };

    /* --- um assunto trazido de fora --- */
    const palcoDoItem = (it, palco)=>{
      const c = el('div',{class:'reu-item'});
      /* QUEM TRAZ A PAUTA (dono, 22/09/2026): o diretor que fala, e a
         fala dele num balão — na cena o balão já está em cima dele,
         então a linha "traz o assunto" só entra na tela */
      const dir = it.quem != null ? e.membros.find(m=>m.id === it.quem) : null;
      c.appendChild(el('div',{class:'reu-quem', html:
        `<span class="rot">${it.rot||_t('Assunto')}</span>`+
        `<b>${it.de && TO.mundo.torcida(it.de) && !naCena ? linkTorcida(it.de, it.voz||'') : (it.voz||'')}</b>`+
        (dir && !naCena ? `<span class="quem">${_t('traz o assunto: <b>{nome}</b> · {cargo}', {nome:TO.membros.nomeDe(dir), cargo:_t(TO.membros.cargoNome(dir)).toLowerCase()})}</span>` : '')}));
      c.appendChild(fala('reu-balao', it.texto));
      /* (no alvo do mês ainda aberto, quem diz quando e onde é a ficha da escolha) */
      if(it.bote){
        const b = it.bote;
        c.appendChild(el('div',{class:'reu-quando', html:
          `<span>${_t('Quando: <b>{dia}, {data}</b>', {dia:_t(b.nomeDia), data:b.dataTxt})}</span>`+
          `<span>${b.tipo==='bar' ? _t('Contra: <b>o bar da {nome}</b>', {nome:b.nome}) : _t('Contra: <b>a Zona {zona} da {nome}</b>', {zona:b.zona, nome:b.nome})}</span>`+
          (b.bairro ? `<span>${_t('Onde: <b>{bairro}</b>', {bairro:b.bairro})}</span>` : '')+
          `<span>${_t('dia sem jogo e sem caravana')}</span>`}));
      }
      /* OS CONVITES DE FESTA (dono, 22/09/2026): cada aliada numa linha
         com a data, a idade e o seu Ir / Não ir; quem já tem resposta
         mostra a etiqueta. É a régua do cartão de antes, dentro da pauta. */
      if(it.festas && it.festas.length){
        const REL = TO.relacoes.REL;
        const bloco = el('div',{class:'bloco-recepcao bloco-anivs'});
        for(const a of it.festas){
          const linha = el('div',{class:'rec-aliado'+(a.resposta?' pago':'')});
          linha.appendChild(el('div',{class:'rec-nome', html:
            `<b>${naCena ? a.nome : linkTorcida(a.torcida, a.nome)}</b> <span class="fraco">`+
            `${_t('· dia {data} · {idade} anos', {data:a.data, idade:a.idade})}</span>`+
            (a.resposta === 'ir' ? ` <span class="tag">${_t('vamos')}</span>`
             : a.resposta === 'nao' ? ` <span class="tag">${_t('não vamos')}</span>` : '')}));
          if(!a.resposta && !it.decidido){
            const bts = el('div',{class:'rec-botoes'});
            const opcoes = [
              [_t('Ir pra festa'), _t('R$ 2.000 · +{n} rel.', {n:REL.irAniversario}), true],
              [_t('Não ir'), _t('−{n} rel. · −2 prestígio', {n:REL.furarAniversario}), false]];
            for(const [rot, nota, ir] of opcoes){
              const b = el('button',{class:'rec-bt'+(ir?' on':''), html:`${rot}<small>${nota}</small>`});
              b.onclick = ()=>{ const r = F.responderFestaDaPauta(e, it.id, a.torcida, ir); if(r.ok) depois(); };
              bts.appendChild(b);
            }
            linha.appendChild(bts);
          }
          bloco.appendChild(linha);
        }
        c.appendChild(bloco);
      }
      /* já decidido (só a cena mostra o item assim; a tela usa a ata) */
      if(it.decidido){
        const a = el('div',{class:'reu-ata'});
        a.appendChild(el('span',{class:'rot', texto:_t('Decidido')}));
        const l = el('div',{class:'reu-ata-linha'});
        l.appendChild(el('b',{texto: it.decidido.rot}));
        l.appendChild(fala('', it.consequencia));
        a.appendChild(l); c.appendChild(a);
        palco.appendChild(c);
        return c;
      }
      /* A MESA ESCOLHE (o dono, 02/10/2026): o bairro do recrutamento numa
         lista, e o ataque do mês por bairro, torcida e forma, com a ficha */
      if(it.tipo === 'recruta' && F.opcoesDeRecrutamento){
        c.appendChild(blocoDoRecrutamento(it)); palco.appendChild(c); return c;
      }
      const bts = el('div',{class:'msg-bts'});
      (it.botoes||[]).forEach((b,i)=>{
        const bt = el('button',{class:'bt'+(i===0?' destaque':'')});
        bt.innerHTML = `<span>${b.rot}</span>`+(b.nota?`<small>${b.nota}</small>`:'');
        bt.onclick = ()=>{
          /* os alvos de assalto abrem a tela por cima; o resultado dela fecha a pauta */
          if(b.acao === 'assalto-ver' || b.acao === 'assalto-planejar'){ abrirAssaltoSorteio(r=>{ if(r) F.fecharPautaAssalto(e, it.id, r); else F.decidirPauta(e, it.id, 'nada'); depois(); }); return; }
          /* a festa de aniversário abre o planejamento; marcada, a pauta fecha */
          if(b.acao === 'festa-planejar'){ abrirPlanoDaFesta(it, pv=>{ if(pv){ F.fecharPautaFesta(e, it.id, pv); depois(); } }); return; }
          F.decidirPauta(e, it.id, b.id); depois();
        };
        bts.appendChild(bt);
      });
      c.appendChild(bts);
      palco.appendChild(c);
      return c;
    };

    /* as listas da mesa, no molde do pedido a um aliado */
    const campoDaMesa = (rot, sel)=>{
      const w = el('label',{class:'reu-campo'});
      w.appendChild(el('span',{class:'rot', texto:rot}));
      w.appendChild(sel); return w;
    };
    const encher = (sel, lista, valor)=>{
      sel.innerHTML = '';
      for(const o of lista){
        const op = el('option',{value:o.v, texto:o.t});
        if(o.off) op.disabled = true;
        sel.appendChild(op);
      }
      if(valor != null && lista.some(o => o.v === valor && !o.off)) sel.value = valor;
    };
    /* --- onde a gente recruta: qualquer bairro, os sugeridos no topo --- */
    const blocoDoRecrutamento = (it)=>{
      const cx = el('div');
      const l = F.opcoesDeRecrutamento(e);
      const clube = (TO.mundo.time(e.torcida.clubeId) || {}).nome || '';
      const sel = el('select',{class:'campo'});
      encher(sel, l.map(x => ({v:x.id, t:(x.sugerido ? '★ ' : '') + _t('{bairro} · {p}% do {clube} · nossa barra {n}%',
        {bairro:x.nome, p:x.parte, clube, n:Math.round(x.minha)})})), l[0] && l[0].id);
      const grade = el('div',{class:'reu-pedido reu-recruta'});
      grade.appendChild(campoDaMesa(_t('Bairro'), sel));
      cx.appendChild(grade);
      const nota = el('div',{class:'eixo-nota'});
      const pinta = ()=>{
        const x = l.find(y => y.id === sel.value);
        nota.textContent = x ? _t('{p}% de quem mora em {bairro} torce pro {clube}: é dali que vem novato. A nossa barra lá: {n}%. Recrutando, +0,2 por dia no domínio.',
          {p:x.parte, bairro:x.nome, clube, n:Math.round(x.minha)}) + (x.sugerido ? ' ' + _t('A diretoria sugere.') : '') : '';
      };
      sel.onchange = pinta; pinta();
      cx.appendChild(nota);
      const bts = el('div',{class:'msg-bts'});
      const bt = el('button',{class:'bt destaque', html:`<span>${_t('Recrutar aqui')}</span>`});
      bt.onclick = ()=>{ const r = F.escolherRecrutamento(e, it.id, sel.value); if(r.ok) depois(); };
      bts.appendChild(bt); cx.appendChild(bts);
      return cx;
    };


    /* --- o pedido a um aliado (régua do dono, 17/09/2026) ---
       Três escolhas: aproximar ou afastar, qual aliado a gente pede, e
       de quem — no aproximar, os NOSSOS aliados que ainda não são
       aliados dele (régua do dono, 22/09/2026); no afastar, os aliados
       dele. */
    const palcoDoPedido = (palco)=>{
      const c = el('div',{class:'reu-item'});
      c.appendChild(el('div',{class:'reu-quem', html:
        `<span class="rot">${_t('Pedido a um aliado')}</span><b>${_t('Diretoria')}</b>`}));
      const Rn = F.caixaReuniao(e);
      const feito = Rn.pedido && Rn.pedido.marca === Rn.ultima ? Rn.pedido : null;
      if(feito){
        c.appendChild(fala('reu-fala', feito.texto));
        palco.appendChild(c); return c;
      }
      if(!X){ palco.appendChild(c); return c; }
      const aliados = X.aliadosNossos(e);
      c.appendChild(el('p',{class:'reu-fala', texto: aliados.length
        ? rapidoTela()
          ? _t('Um pedido por mês: a chance de o aliado topar é o quanto ele anda com a gente. Topando, a relação entre os dois mexe de 15 a 25 e ele ganha +2 com a gente; recusando, −3. No aproximar, a gente apresenta um aliado nosso que ainda não anda com ele — seja neutro, rival ou maior rival dele; irmã não se larga.')
          : _t('Um pedido por reunião: a chance de o aliado topar é o quanto ele anda com a gente. Topando, a relação entre os dois mexe de 15 a 25 e ele ganha +2 com a gente; recusando, −3. No aproximar, a gente apresenta um aliado nosso que ainda não anda com ele — seja neutro, rival ou maior rival dele; irmã não se larga.')
        : _t('A gente não tem aliado pra pedir nada — aliado é relação de +20 pra cima.')}));
      if(!aliados.length){ palco.appendChild(c); return c; }
      const grade = el('div',{class:'reu-pedido'});
      const campo = (rot, sel)=>{
        const w = el('label',{class:'reu-campo'});
        w.appendChild(el('span',{class:'rot', texto:rot}));
        w.appendChild(sel); return w;
      };
      const opc = (sel, lista, vazio)=>{
        sel.innerHTML = '';
        if(!lista.length){ sel.appendChild(el('option',{value:'', texto:vazio})); sel.disabled = true; return; }
        sel.disabled = false;
        for(const [v, t] of lista) sel.appendChild(el('option',{value:v, texto:t}));
      };
      const notaPedido = (ch, al, tipo, alvo) => tipo === 'aproximar'
        ? _t('{pct} de a {aliado} topar sentar com a {alvo}.', {pct:pctChance(ch), aliado:nomeT(al), alvo:nomeT(alvo)})
        : _t('{pct} de a {aliado} topar se afastar da {alvo}.', {pct:pctChance(ch), aliado:nomeT(al), alvo:nomeT(alvo)});
      const sTipo = el('select',{class:'campo'});
      opc(sTipo, [['aproximar',_t('Aproximar de…')],['afastar',_t('Afastar de…')]]);
      const sAliado = el('select',{class:'campo'});
      opc(sAliado, aliados.map(o=>[o.id, _t('{nome} · {pct} de topar', {nome:o.nome, pct:pctChance(X.chanceDoPedido(e, o.id))})]));
      const sAlvo = el('select',{class:'campo'});
      const nota = el('div',{class:'eixo-nota'});
      const bt = el('button',{class:'bt destaque', texto:_t('Fazer o pedido')});
      const encherAlvos = ()=>{
        const tipo = sTipo.value, al = sAliado.value;
        const alvos = X.alvosDoPedido(e, tipo, al);
        opc(sAlvo, alvos.map(o=>[o.id, _t('{nome} · {rel} com {aliado}', {nome:o.nome, rel:Math.round(TO.relacoes.relacaoDelas(e, al, o.id)), aliado:nomeT(al)})]),
            tipo === 'aproximar' ? _t('todo aliado nosso já anda com ele') : _t('esse aliado não tem aliado pra largar'));
        const ch = X.chanceDoPedido(e, al);
        nota.textContent = alvos.length
          ? notaPedido(ch, al, tipo, sAlvo.value)
          : _t('Nada pra pedir nessa combinação.');
        bt.disabled = !alvos.length;
      };
      sTipo.onchange = encherAlvos; sAliado.onchange = encherAlvos;
      sAlvo.onchange = ()=>{ nota.textContent = notaPedido(X.chanceDoPedido(e, sAliado.value), sAliado.value, sTipo.value, sAlvo.value); };
      encherAlvos();
      grade.append(campo(_t('O que pedir'), sTipo), campo(_t('A qual aliado'), sAliado), campo(_t('De quem'), sAlvo));
      c.appendChild(grade);
      c.appendChild(nota);
      bt.onclick = ()=>{
        const r = X.pedirAoAliado(e, sTipo.value, sAliado.value, sAlvo.value);
        if(!r.ok){ aviso(r.motivo, 'ruim'); return; }
        TO.estado.salvar();
        aviso(r.topou ? _t('Topou.') : _t('Não topou.'), r.topou ? 'boa' : 'ruim');
        aoMudar();
      };
      const bts = el('div',{class:'msg-bts'}); bts.appendChild(bt); c.appendChild(bts);
      palco.appendChild(c);
      return c;
    };

    /* --- a nossa jogada nos eixos --- */
    const palcoDaMesa = (palco)=>{
      const nossos = X ? X.eixosNossos(e) : [];
      const cabe = X && X.cabemosEmMais(e), espera = X ? X.esperaDaMesa(e) : 0;
      const c = el('div',{class:'reu-item'});
      c.appendChild(el('div',{class:'reu-quem', html:
        `<span class="rot">${_t('A nossa jogada')}</span><b>${_t('Diretoria')}</b>`}));
      c.appendChild(el('p',{class:'reu-fala', texto: cabe
        ? _t('A gente está em {n} de {max} eixos — cabe em mais um. Dá pra fundar um eixo nosso, com nome e fundadores escolhidos por nós, ou bater na porta de um eixo que não tenha rival nosso dentro.',
             {n:nossos.length, max:X.MAX_POR_TORCIDA})
        : _t('A gente está nos dois eixos que cabem: {eixos}. Pra entrar em outro, teria que sair de um.',
             {eixos:nossos.map(x=>x.nome).join(_t(' e '))})}));
      if(cabe){
        const bts = el('div',{class:'msg-bts'});
        const bF = el('button',{class:'bt destaque'});
        bF.innerHTML = `<span>${_t('Fundar um eixo')}</span><small>${_t('nome e fundadores por nossa conta')}</small>`;
        const bC = el('button',{class:'bt'});
        bC.innerHTML = `<span>${_t('Pedir entrada num eixo')}</span><small>${_t('eixo sem rival nosso dentro')}</small>`;
        bF.disabled = bC.disabled = !!espera;
        bF.onclick = ()=>abrirFundarEixo(aoMudar);
        bC.onclick = ()=>abrirCandidatura(aoMudar);
        bts.append(bF, bC);
        c.appendChild(bts);
        if(espera) c.appendChild(el('div',{class:'eixo-nota', texto:
          _tn(espera, 'A mesa dos eixos só senta de novo em {n} semana.', 'A mesa dos eixos só senta de novo em {n} semanas.')}));
      }
      /* e o recrutamento de cada eixo nosso */
      if(nossos.length){
        const g = el('div',{class:'reu-eixos'});
        for(const x of nossos){
          const dias = X.esperaDoConvite(e, x.id);
          const l = el('div',{class:'reu-eixo'});
          l.appendChild(el('span',{html:`<b>${naCena ? x.nome : linkEixo(x.id, x.nome)}</b>`+
            `<small>${_tn(x.membros.length, '{n} torcida', '{n} torcidas')}</small>`}));
          const b = el('button',{class:'bt', texto:_t('Chamar um nome')});
          b.disabled = !!dias;
          if(dias) b.title = _tn(dias, 'o próximo nome sai em {n} dia', 'o próximo nome sai em {n} dias');
          b.onclick = ()=>abrirConviteEixo(x.id, aoMudar);
          l.appendChild(b);
          g.appendChild(l);
        }
        c.appendChild(g);
      }
      palco.appendChild(c);
      return c;
    };

    /* a ata da mesa: o que já foi decidido hoje */
    const ata = (palco)=>{
      const feitos = F.caixaReuniao(e).pauta.filter(x=>x.decidido);
      if(!feitos.length) return null;
      const a = el('div',{class:'reu-ata'});
      a.appendChild(el('span',{class:'rot', texto:_t('Ata da reunião')}));
      for(const it of feitos){
        const l = el('div',{class:'reu-ata-linha'});
        l.appendChild(el('b',{texto: it.decidido.rot}));
        l.appendChild(fala('', it.consequencia));
        a.appendChild(l);
      }
      palco.appendChild(a);
      return a;
    };

    return {palcoDoItem, palcoDoPedido, palcoDaMesa, ata};
  }

  /* A TELA DA REUNIÃO (11/09/2026 → reserva desde a fase B, 22/09/2026):
     a trilha de passos com o balão de cada pauta. Só abre quando a cena
     da sede não pode abrir — save sem sede, navegador sem canvas,
     diretoria vazia; o caminho normal é `abrirReuniaoEmCena`. */
  function abrirReuniao(msg){
    const e = E(), F = TO.feed;
    let passo = 0;
    const cx = el('div',{class:'reuniao'});
    const trilha = el('div',{class:'reu-trilha'});
    const palco  = el('div',{class:'reu-palco'});
    const pe     = el('div',{class:'reu-pe'});
    cx.append(trilha, palco, pe);
    const B = construtoresDaReuniao(e, ()=>pintar(), 'tela');

    /* os passos: os assuntos abertos, e a nossa mesa no fim */
    const passos = ()=>{
      const itens = F.pautaAberta(e).map(it=>({tipo:'item', it}));
      const feitos = F.caixaReuniao(e).pauta.filter(x=>x.decidido);
      return {itens, feitos, total: itens.length + 2};
    };

    const pintar = ()=>{
      const {itens, feitos} = passos();
      /* os assuntos de fora, o pedido a um aliado, e a nossa jogada */
      const total = itens.length + 2;
      if(passo > total - 1) passo = total - 1;
      if(passo < 0) passo = 0;

      /* a trilha: um degrau por assunto, o último é a nossa jogada */
      trilha.innerHTML = '';
      for(let i=0;i<total;i++){
        const ult = i === total - 1, pedido = i === total - 2;
        const d = el('button',{class:'reu-passo'+(i===passo?' on':'')+(i<passo?' feito':'')});
        d.innerHTML = `<b>${i+1}</b><span>${ult ? _t('A nossa jogada') : pedido ? _t('Pedido a um aliado') : (itens[i].it.rot||_t('Assunto'))}</span>`;
        d.onclick = ()=>{ passo = i; pintar(); };
        trilha.appendChild(d);
      }

      palco.innerHTML = '';
      if(passo < itens.length) B.palcoDoItem(itens[passo].it, palco);
      else if(passo === itens.length) B.palcoDoPedido(palco);
      else B.palcoDaMesa(palco);
      /* o que já foi decidido nesta mesa fica como ata, embaixo */
      B.ata(palco);

      /* o pé: navegação e o encerrar */
      pe.innerHTML = '';
      const esq = el('div',{class:'reu-pe-esq'});
      if(feitos.length)
        esq.appendChild(el('span',{class:'fraco', texto:
          _tn(feitos.length, '{n} decidido nesta mesa', '{n} decididos nesta mesa')}));
      const bAnt = el('button',{class:'bt', texto:_t('‹ Anterior')});
      bAnt.disabled = passo === 0; bAnt.onclick = ()=>{ passo--; pintar(); };
      const bProx = el('button',{class:'bt', texto:_t('Próximo ›')});
      bProx.disabled = passo >= total - 1; bProx.onclick = ()=>{ passo++; pintar(); };
      pe.append(esq, bAnt, bProx);
    };

    pintar();
    const d = TO.estado.dataDaSemana(e.data.ano, e.data.semana, e.data.dia);
    const fechar = modal(_t('Reunião da diretoria'),
      _t('{mes} de {ano} · dia {dia}', {mes:_t(MESES_R[d.getMonth()]), ano:d.getFullYear(), dia:d.getDate()}), cx,
      [[_t('Encerrar a reunião'), ()=>{
        const r = TO.feed.fecharReuniao(e);
        confirmarDecisao(r.decididos ? _tn(r.decididos, '{n} decidido', '{n} decididos') : _t('nada a decidir'));
        TO.estado.salvar();
        redesenhar();
      }]], 'larga', true);
    return fechar;
  }

  /* =======================================================
     A REUNIÃO COMO CENA (fase B do plano, 22/09/2026)
     O cartão do dia 5 abre o pátio da sede do NÍVEL ATUAL
     (`TO.dados.sedeCenaDoNivel`): a diretoria sentada em C, o
     presidente — o jogador — em pé sozinho à direita, virado pra eles,
     e cada pauta num balão de fala em cima do diretor que a traz. Os
     balões são HTML por cima do canvas (`#djBaloes`), ancorados no
     boneco pela régua cena→canvas da ponte, um por diretor com pauta
     e um pro presidente (o pedido a um aliado, a nossa jogada nos
     eixos, e as pautas de quem não está na roda). Um balão aberto por
     vez: o marcador fechado é a pauta em uma linha; clicar nele abre;
     decidida, a pauta fica como ata cinza no balão. Quem está com o
     balão aberto gesticula (`J.falante`, bonecos3) e os outros viram
     a cabeça pra ele.

     Não é briga: sem rival, sem PM, sem bomba, sem relatório de
     noite. A cena fecha pelo botão de encerrar na faixa da
     transmissão, que chama `fecharReuniao` no feed — o que não foi
     decidido fica pra próxima mesa. O relógio fica parado enquanto a
     mesa está sentada, como na tela de antes.
     ======================================================= */
  let reuniaoCena = null;
  /* quanto acima do centro do disco o balão ancora (px da cena) */
  const ALTURA_BALAO = {sentado:11, emPe:15};

  function abrirReuniaoEmCena(msg){
    if(reuniaoCena) return;
    const e = E();
    let local = TO.dados.sedeCenaDoNivel ? TO.dados.sedeCenaDoNivel((e.torcida||{}).sedeNivel) : null;
    /* com sede: o prédio do mapa 3D no nível dela (a foto fica de reserva) */
    if(/^sede-/.test(local || '') && TO.dados.cenaDaReuniao && $('djPrincipal')){
      try{ if(TO.dados.cenaDaReuniao({nivel:(e.torcida||{}).sedeNivel, torcida:sedeDaTorcida(e.torcida), guardados:guardadosDaTorcida(e, e.torcida.id)})) local = 'sede-cena'; }
      catch(err){ console.error('a sede da reunião:', err); }
    }
    const cena = local && TO.dados.cenas ? TO.dados.cenas[local] : null;
    const pres = TO.membros.presidente ? TO.membros.presidente(e) : null;
    /* quem senta: a diretoria de pé — preso não vem —, o presidente
       primeiro (é ele o líder da cena: combate.criarEstado) */
    const diretores = (e.membros||[]).filter(m=>m.cargo==='diretoria' && !m.preso && !(pres && m.id===pres.id));
    const escalacao = (pres && !pres.preso ? [pres] : []).concat(diretores);
    if(!cena || !(cena.cadeiras||[]).length || !$('djPrincipal') || !escalacao.length)
      return abrirReuniao(msg);
    const cores = TO.mundo.coresDaTorcida(e.torcida);
    const bondes = [{lado:'mandante', n:escalacao.length, nossa:true, nome:e.torcida.nome,
                     cor:cores.cor, cor2:cores.cor2, cor3:cores.cor3,
                     sigla:TO.mundo.siglaTorcida(e.torcida)}];
    $('telaDiaJogo').classList.remove('oculto');
    document.body.classList.add('em-cena');
    document.body.classList.add('em-reuniao');
    $('djPalco').classList.add('reuniao');
    TO.estado.bloquear(true);
    pararTudo('cena');
    simularProxima = false;
    const R = reuniaoCena = {e, msg, zoomAntes: TO.diaJogo.ponte.zoom, aberto:null, avancar:false,
                             raf:0, grupos:new Map(), camada:null, faixa:null, sub:null, B:null};
    abrirPalco({
      canvas: $('djPrincipal'),
      config: { escalacao, intencao:'paz', paz:true, reuniao:true, bondes,
                bombas:0, semArmas:true, local },
      aoTerminar: ()=>fecharReuniaoEmCena()
    });
    /* de perto: em tela larga a roda é um canto do pátio — 2× centra
       nela (na reunião a ponte foca a roda, não o líder); no celular a
       ponte já aproxima sozinha */
    if(innerWidth > 900) TO.diaJogo.ponte.zoom = 2;
    montarFaixaDaReuniao(R);
    montarBaloesDaReuniao(R);
  }

  function fecharReuniaoEmCena(){
    const R = reuniaoCena; if(!R) return;
    reuniaoCena = null;
    if(R.raf) cancelAnimationFrame(R.raf);
    const J = TO.diaJogo.J; if(J) J.falante = null;
    const camada = $('djBaloes'); if(camada){ camada.innerHTML = ''; camada.hidden = true; }
    if(R.faixa) R.faixa.remove();
    $('djPalco').classList.remove('reuniao');
    document.body.classList.remove('em-reuniao');
    TO.diaJogo.ponte.zoom = R.zoomAntes;
    TO.estado.bloquear(false);
    TO.diaJogo.ponte.parar();
    $('telaDiaJogo').classList.add('oculto');
    document.body.classList.remove('em-cena');
    const e = E();
    const r = TO.feed.fecharReuniao(e);
    confirmarDecisao(r.decididos ? _tn(r.decididos, '{n} decidido', '{n} decididos') : _t('nada a decidir'));
    soltarTudo('cena');
    TO.estado.salvar();
    redesenhar();
  }

  /* a faixa da transmissão vira o cabeçalho da reunião: o mês, o que
     falta decidir e o botão de encerrar */
  function montarFaixaDaReuniao(R){
    const fx = el('div',{class:'fx fx-reuniao'});
    const tit = el('div',{class:'reu-titulo'});
    tit.appendChild(el('b',{texto:_t('Reunião da diretoria')}));
    R.sub = el('span'); tit.appendChild(R.sub);
    const bt = el('button',{class:'bt destaque', texto:_t('Encerrar a reunião')});
    bt.onclick = ()=>TO.diaJogo.ponte.encerrar(_t('a reunião acabou'));
    fx.append(tit, bt);
    const faixa = $('djFaixa');
    if(faixa) faixa.appendChild(fx);
    R.faixa = fx;
  }

  function montarBaloesDaReuniao(R){
    const camada = $('djBaloes'); if(!camada) return;
    camada.innerHTML = ''; camada.hidden = false;
    R.camada = camada;
    /* decidiu alguma coisa: a mesa repinta e, se o balão aberto não tem
       mais o que decidir, a palavra passa pro próximo */
    R.B = construtoresDaReuniao(R.e, ()=>{ R.avancar = true; pintarBaloesDaReuniao(R); }, 'cena');
    pintarBaloesDaReuniao(R);
    const laco = ()=>{ if(reuniaoCena !== R) return; posicionarBaloesDaReuniao(R); R.raf = requestAnimationFrame(laco); };
    R.raf = requestAnimationFrame(laco);
  }

  /* OS ITENS: UM ASSUNTO POR BALÃO, SEMPRE (ordem do dono, 22/09/2026:
     três demandas do mesmo diretor são três balões, nunca um). Cada
     pauta é um balão ancorado no diretor que a traz; o pedido a um
     aliado e a nossa jogada nos eixos são dois balões do presidente,
     e as pautas de quem não está na roda também vão pra ele. A ordem
     de fala é a das cadeiras (fundo → braços), o presidente por último;
     no mesmo boneco, na ordem em que as pautas nasceram. */
  function itensDaReuniao(R){
    const e = R.e, J = TO.diaJogo.J, F = TO.feed, X = TO.eixos;
    const itens = [];
    if(!J) return itens;
    const lider = J.discos.find(d=>d.lider && d.vivo) || J.discos.find(d=>d.doJogador && d.vivo) || null;
    const discoDe = id => J.discos.find(d=>d.vivo && d.sentado && d.membroId === id) || null;
    const Rn = F.caixaReuniao(e);
    for(const it of Rn.pauta){
      const d = (it.quem != null && discoDe(it.quem)) || lider;
      if(d) itens.push({chave:'p'+it.id, disco:d, it, tipo:'pauta', presidente: d === lider,
                        rot: it.rot || _t('Assunto'), pendente: !it.decidido});
    }
    if(lider){
      const pedidoAberto = !(Rn.pedido && Rn.pedido.marca === Rn.ultima) && !!(X && X.aliadosNossos(e).length);
      itens.push({chave:'pedido', disco:lider, it:null, tipo:'pedido', presidente:true,
                  rot:_t('Pedido a um aliado'), pendente: pedidoAberto});
      const mesa = !!(X && X.cabemosEmMais(e) && !X.esperaDaMesa(e));
      itens.push({chave:'mesa', disco:lider, it:null, tipo:'mesa', presidente:true,
                  rot:_t('A nossa jogada'), pendente: mesa});
    }
    const cad = ((TO.diaJogo.arredores && TO.diaJogo.arredores.D) || {}).cadeiras || [];
    const idx = d => { const i = cad.findIndex(k=>Math.hypot(k.x-d.x, k.y-d.y) < 3); return i < 0 ? 99 : i; };
    itens.sort((a,b)=>(a.presidente?1:0)-(b.presidente?1:0) || idx(a.disco)-idx(b.disco));
    /* no mesmo boneco, cada marcador fechado tem a sua vaga, lado a lado */
    const porDisco = new Map();
    for(const x of itens){ const l = porDisco.get(x.disco) || []; l.push(x); porDisco.set(x.disco, l); }
    for(const l of porDisco.values()) l.forEach((x,i)=>{ x.vaga = i - (l.length-1)/2; });
    return itens;
  }

  function pintarBaloesDaReuniao(R){
    if(reuniaoCena !== R || !R.camada) return;
    const e = R.e, J = TO.diaJogo.J, B = R.B;
    const itens = itensDaReuniao(R);
    R.grupos = new Map(itens.map(x=>[x.chave, x]));
    /* o que está aberto: o que o jogador pediu; senão o primeiro por
       decidir, e o presidente por último. Decidido o aberto, a palavra
       passa pro próximo por decidir. 'nenhum' é o jogador que fechou
       o balão — fica tudo fechado até clicar. */
    const atual = R.aberto && R.aberto !== 'nenhum' ? R.grupos.get(R.aberto) : null;
    if(R.aberto !== 'nenhum' && (!atual || (R.avancar && atual.tipo === 'pauta' && !atual.pendente))){
      const prox = itens.find(x=>x.pendente) || null;
      R.aberto = prox ? prox.chave : 'nenhum';
    }
    R.avancar = false;

    R.camada.innerHTML = '';
    let falante = null;
    for(const g of itens){
      const b = el('div',{class:'cena-balao'+(g.chave===R.aberto?' aberto':'')+(!g.pendente && g.tipo==='pauta' ? ' feito':'')});
      b.dataset.chave = g.chave;
      if(g.chave === R.aberto){
        falante = g.disco;
        const c = el('div',{class:'cena-fala'});
        const x = el('button',{class:'cena-fechar', texto:'×', title:_t('Fechar o balão')});
        x.onclick = ()=>{ R.aberto = 'nenhum'; pintarBaloesDaReuniao(R); };
        c.appendChild(x);
        /* quem fala: o nome e o cargo em cima da fala */
        const mb = g.disco.membroId != null ? (e.membros||[]).find(m=>m.id === g.disco.membroId) : null;
        c.appendChild(el('div',{class:'cena-quem', texto: mb
          ? `${TO.membros.nomeDe(mb)} · ${TO.membros.cargoNome ? _t(TO.membros.cargoNome(mb)).toLowerCase() : _t(mb.cargo)}`
          : (g.presidente ? _t('O presidente') : g.disco.nome)}));
        const lista = el('div',{class:'cena-lista'});
        if(g.tipo === 'pauta') B.palcoDoItem(g.it, lista);
        else if(g.tipo === 'pedido') B.palcoDoPedido(lista);
        else B.palcoDaMesa(lista);
        c.appendChild(lista);
        b.appendChild(c);
      } else {
        const m = el('button',{class:'cena-marca', title: g.rot});
        m.appendChild(el('i',{texto: g.pendente ? '!' : (g.tipo === 'pauta' ? '✓' : '·')}));
        m.appendChild(el('span',{texto: g.rot}));
        m.onclick = ()=>{ R.aberto = g.chave; pintarBaloesDaReuniao(R); };
        b.appendChild(m);
      }
      R.camada.appendChild(b);
    }
    if(J) J.falante = falante;
    const d = TO.estado.dataDaSemana(e.data.ano, e.data.semana, e.data.dia);
    const nAb = itens.filter(x=>x.tipo === 'pauta' && x.pendente).length;
    if(R.sub) R.sub.textContent = _t('{mes} de {ano}', {mes:_t(MESES_R[d.getMonth()]), ano:d.getFullYear()}) + ' · ' +
      (nAb ? _tn(nAb, '{n} assunto por decidir', '{n} assuntos por decidir') : _t('nada mais por decidir'));
    posicionarBaloesDaReuniao(R, true);
  }

  /* cada balão em cima do boneco dele, a cada quadro: cena → canvas
     pela escala da ponte (que já carrega o zoom e a câmera), canvas →
     CSS pela caixa do elemento. Não sai da caixa: encosta na borda e
     o rabo continua apontando pro boneco; sem lugar em cima, abre
     embaixo. */
  function posicionarBaloesDaReuniao(R, forcar){
    const J = TO.diaJogo.J, P = TO.diaJogo.ponte;
    if(!J || !R.camada || !P.escala) return;
    const cv = P.canvas || $('djPrincipal'); if(!cv) return;
    const rc = cv.getBoundingClientRect(); if(!rc.width || !cv.width) return;
    const k = rc.width / cv.width, W = rc.width, H = rc.height;
    const {s, ox, oy} = P.escala;
    /* NA SALA DA SEDE EM 3D (o jogo 3D) quem sabe onde o boneco está na
       tela é a câmera da cidade: o renderizador projeta a cabeça dele */
    const proj = P.tres && P.renderizador && P.renderizador.projetar;
    /* só refaz quando a câmera, a caixa ou o presidente (o único que
       anda) mudaram: medir o DOM a cada quadro à toa é reflow à toa.
       O balão que acabou de ser redesenhado (`forcar`) vai pro lugar
       sempre — no 3D ele esperava a câmera se mexer (conserto de
       28/09/2026: respondida a primeira pauta, a próxima só aparecia
       arrastando o mapa) */
    const lider = J.discos.find(d=>d.lider) || {x:0, y:0};
    const chave = proj ? proj.chave() : [s, ox, oy, W, H, Math.round(lider.x), Math.round(lider.y)].join('|');
    if(!forcar && chave === R.chavePos) return;
    R.chavePos = chave;
    for(const b of R.camada.children){
      const g = R.grupos.get(b.dataset.chave); if(!g) continue;
      const d = g.disco;
      const alt = d.sentado ? ALTURA_BALAO.sentado : ALTURA_BALAO.emPe;
      const aberto = b.classList.contains('aberto');
      let px = (d.x*s + ox)*k + (aberto ? 0 : (g.vaga||0)*30), py = ((d.y - alt)*s + oy)*k, pyBaixo = ((d.y + alt)*s + oy)*k;
      if(proj){
        const q = proj(d);
        if(!q){ b.style.visibility = 'hidden'; continue; }
        px = q.x - rc.left + (aberto ? 0 : (g.vaga||0)*30); py = q.cima - rc.top; pyBaixo = q.baixo - rc.top;
      }
      /* mede solto; se não cabe nem em cima nem embaixo, rola por dentro */
      const fala = b.querySelector('.cena-fala');
      if(fala) fala.style.maxHeight = '';
      const w = b.offsetWidth || 0, h = b.offsetHeight || 0;
      const cabeEmCima = py - 6 >= h, cabeEmBaixo = H - pyBaixo - 6 >= h;
      const abaixo = !cabeEmCima && (cabeEmBaixo || (H - pyBaixo) > py);
      const espaco = Math.max(90, (abaixo ? H - pyBaixo : py) - 6);
      if(fala && h > espaco) fala.style.maxHeight = espaco + 'px';
      const left = Math.max(w/2 + 4, Math.min(W - w/2 - 4, px));
      b.classList.toggle('abaixo', abaixo);
      b.style.left = left + 'px';
      b.style.top = (abaixo ? pyBaixo : py) + 'px';
      b.style.setProperty('--rabo', Math.max(12, Math.min(Math.max(12, w - 12), px - (left - w/2))) + 'px');
      b.style.visibility = (px < -w || px > W + w || py < -h*2 || py > H + h) ? 'hidden' : '';
    }
  }

  /* ---- fundar o nosso eixo ---- */
  function abrirFundarEixo(aoFechar){
    const e = E(), X = TO.eixos;
    const cx = el('div',{class:'eixo-mesa'});
    const escolhidos = new Set();
    let nome = '', sigla = '';
    const sugestoes = X.nomesLivres(e, 6);

    const cabecalho = el('div');
    cx.appendChild(cabecalho);
    const lista = el('div',{class:'eixo-cands'});
    const aviso1 = el('div',{class:'eixo-nota'});
    cx.append(lista, aviso1);

    const possiveis = X.fundadoresPossiveis(e);
    const pintar = ()=>{
      cabecalho.innerHTML = '';
      cabecalho.appendChild(el('p',{class:'fraco', texto:
        _t('Um eixo nasce com {n} torcidas. A gente escolhe o nome e chama as aliadas; cada uma responde na hora. Vale uma mesa por trimestre, dando certo ou não.',
           {n:X.MIN_FUNDADORES})}));
      const campo = el('div',{class:'eixo-nome'});
      const iN = el('input',{class:'busca'}); iN.placeholder = _t('Nome do eixo'); iN.value = nome;
      iN.oninput = ()=>{ nome = iN.value; if(!sigla) iS.value = auto(); atualizar(); };
      const iS = el('input',{class:'busca sigla'}); iS.placeholder = _t('sigla'); iS.maxLength = 5; iS.value = sigla;
      iS.oninput = ()=>{ sigla = iS.value.toUpperCase(); iS.value = sigla; };
      const auto = ()=> nome.trim().split(/\s+/).filter(p=>p.length>2)
        .map(p=>p[0]).join('').toUpperCase().slice(0,4);
      campo.append(iN, iS);
      cabecalho.appendChild(campo);
      if(sugestoes.length){
        const sg = el('div',{class:'eixo-sugestoes'});
        sg.appendChild(el('span',{class:'rot', texto:_t('Nomes que a rua ainda não usou')}));
        for(const n of sugestoes){
          const b = el('button',{class:'sem-chip', html:`<span>${n.nome}</span><small>${n.sigla||''}</small>`});
          b.onclick = ()=>{ nome = n.nome; sigla = n.sigla || ''; pintar(); };
          sg.appendChild(b);
        }
        cabecalho.appendChild(sg);
      }
    };
    const atualizar = ()=>{
      const ids = [...escolhidos];
      const nm = X.nomeServe(e, nome);
      const briga = X.brigaNoGrupo(e, ids);
      const falta = Math.max(0, (X.MIN_FUNDADORES - 1) - ids.length);
      aviso1.className = 'eixo-nota' + (nm.ok && !briga && !falta ? ' pronta' : '');
      aviso1.textContent = !nm.ok ? nm.motivo
        : briga ? briga
        : falta ? _tn(falta, 'Falta {n} pra fechar a mesa', 'Faltam {n} pra fechar a mesa')
        : _t('{n} na mesa — chance de fechar: {pct}', {n:ids.length + 1,
            pct:pctChance(ids.reduce((p,id)=>p * (possiveis.find(x=>x.id===id)||{chance:0}).chance, 1))});
      btFundar.disabled = !nm.ok || !!briga || !!falta;
    };
    const pintarLista = ()=>{
      lista.innerHTML = '';
      if(!possiveis.length)
        lista.appendChild(el('div',{class:'em-construcao', texto:
          _t('Nenhuma aliada cabe numa mesa dessas agora: é preciso relação de aliada e lugar em mais um eixo.')}));
      for(const c of possiveis)
        lista.appendChild(linhaCandidata(c, escolhidos.has(c.id), ()=>{
          escolhidos.has(c.id) ? escolhidos.delete(c.id) : escolhidos.add(c.id);
          pintarLista(); atualizar();
        }));
    };
    const btFundar = el('button',{class:'bt destaque', texto:_t('Fundar o eixo')});
    pintar(); pintarLista(); atualizar();

    const fechar = modal(_t('Fundar um eixo'),
      _t('a gente cabe em mais {n}', {n:X.MAX_POR_TORCIDA - X.eixosNossos(e).length}), cx, [], 'media');
    /* o botão de ação vai pro rodapé do modal, junto do Fechar */
    const rod = cx.closest('.moldura').querySelector('footer');
    /* o destaque é a AÇÃO, não o Fechar: o rodapé do modal dá o vermelho
       ao Fechar por padrão, e aqui quem manda é fundar */
    for(const b of rod.querySelectorAll('button')) b.classList.remove('destaque');
    rod.insertBefore(btFundar, rod.firstChild);
    btFundar.onclick = ()=>{
      const r = X.fundarNosso(e, nome, sigla, [...escolhidos]);
      TO.estado.salvar();
      fechar();
      if(!r.ok && !r.dentro) return aviso(r.motivo, 'ruim');
      if(!r.nasceu){
        const nomes = (r.fora||[]).map(id=>(TO.mundo.torcida(id)||{}).nome).join(', ');
        aviso(nomes ? _t('A mesa não fechou: {motivo}. Fora: {nomes}.', {motivo:r.motivo, nomes})
                    : _t('A mesa não fechou: {motivo}.', {motivo:r.motivo}), 'ruim');
      } else {
        aviso(_t('Nasceu o {eixo}, com a gente e {nomes}.', {eixo:r.eixo.nome,
              nomes:r.dentro.map(id=>(TO.mundo.torcida(id)||{}).nome).join(', ')}), 'boa');
      }
      if(aoFechar) aoFechar(); else redesenhar();
    };
  }

  /* ---- bater na porta de um eixo ---- */
  function abrirCandidatura(aoFechar){
    const e = E(), X = TO.eixos;
    const cx = el('div',{class:'eixo-mesa'});
    cx.appendChild(el('p',{class:'fraco', texto:
      _t('Dá pra bater na porta de qualquer eixo que não tenha rival nosso dentro. Quem abre é eles: a chance é o quanto a turma de lá anda com a gente. Vale uma mesa por trimestre, e porta fechada só volta a ouvir em meio ano.')}));
    const lista = el('div',{class:'eixo-cands'});
    cx.appendChild(lista);
    const linhas = X.eixosPraCandidatar(e);
    for(const c of linhas){
      const b = el('button',{class:'eixo-cand'+(c.ok?'':' off')});
      b.disabled = !c.ok;
      b.innerHTML = `<span class="qm"><b>${c.nome}</b><small>${_tn(c.membros, '{n} torcida', '{n} torcidas')}</small></span>`+
        (c.ok ? `<span class="ch ${classeChance(c.chance)}">${pctChance(c.chance)}<small>${_t('abrem')}</small></span>`
              : `<span class="nao">${c.motivo||_t('não dá')}</span>`);
      b.onclick = ()=>{
        const r = X.candidatar(e, c.id);
        TO.estado.salvar();
        fechar();
        if(!r.ok) return aviso(r.motivo, 'ruim');
        if(!r.aceito) return aviso(_t('O {eixo} ouviu e disse não. Só voltam a ouvir em meio ano.', {eixo:c.nome}), 'ruim');
        const nm = id => (TO.mundo.torcida(id)||{}).nome || id;
        aviso(_t('A gente entrou pro {eixo}.', {eixo:c.nome})+
          (r.novasAliadas.length ? ' ' + _t('Novas aliadas: {nomes}.', {nomes:r.novasAliadas.map(nm).join(', ')}) : '')+
          (r.novosRivais.length ? ' ' + _t('Novos rivais: {nomes}.', {nomes:r.novosRivais.map(nm).join(', ')}) : ''), 'boa');
        if(aoFechar) aoFechar(); else redesenhar();
      };
      lista.appendChild(b);
    }
    if(!linhas.length)
      lista.appendChild(el('div',{class:'em-construcao', texto:_t('Nenhum eixo pra bater na porta agora.')}));
    const fechar = modal(_t('Pedir entrada num eixo'), _t('uma mesa por trimestre'), cx, [], 'media');
  }

  /* ---- chamar um nome pro nosso eixo ---- */
  function abrirConviteEixo(eixoId, aoFechar){
    const e = E(), X = TO.eixos, x = X.eixo(e, eixoId);
    const cx = el('div',{class:'eixo-mesa'});
    cx.appendChild(el('p',{class:'fraco', texto:
      _t('O {eixo} chama um nome a cada {n} dias. Quem entra vira aliada de todo o eixo — e rival dos maiores rivais dele.',
         {eixo:x.nome, n:X.CONVITE_CADA_DIAS})}));
    const lista = el('div',{class:'eixo-cands'});
    cx.appendChild(lista);
    for(const c of X.convidaveis(e, eixoId).slice(0, 40))
      lista.appendChild(linhaCandidata(c, false, c.ok ? ()=>{
        const r = X.convidar(e, eixoId, c.id);
        TO.estado.salvar();
        fechar();
        if(!r.ok) return aviso(r.motivo, 'ruim');
        if(!r.aceito) return aviso(_t('A {nome} agradeceu e ficou de fora. Volta a ouvir em meio ano.', {nome:c.nome}), 'ruim');
        const nm = id => (TO.mundo.torcida(id)||{}).nome || id;
        aviso(_t('A {nome} está dentro do {eixo}.', {nome:c.nome, eixo:x.nome})+
          (r.novosRivais.length ? ' ' + _t('Virou rival de {nomes}.', {nomes:r.novosRivais.map(nm).join(', ')}) : ''), 'boa');
        if(aoFechar) aoFechar(); else redesenhar();
      } : null));
    const fechar = modal(_t('Chamar um nome · {eixo}', {eixo:x.nome}),
      _tn(x.membros.length, '{n} torcida', '{n} torcidas'), cx, [], 'media');
  }

  function painelEixos(e){
    const cx = el('div');
    const X = TO.eixos;
    if(!X){ cx.appendChild(emConstrucao(_t('Sem eixos'),_t('Comece um jogo novo.'))); return cx; }
    const nomeT = id => (TO.mundo.torcida(id)||{}).nome || id;
    const corT  = id => { const o = TO.mundo.torcida(id);
                          return (o && TO.mundo.coresDaTorcida(o).cor) || '#888'; };
    const nomeCid = c => (TO.financeiro.nomeCidade && TO.financeiro.nomeCidade(c)) || c;

    /* ---- a nossa mesa (dono, 11/09/2026) ---- */
    const nossos = X.eixosNossos(e), cabe = X.cabemosEmMais(e);
    const espera = X.esperaDaMesa(e);
    const cM = cartao(_t('A nossa mesa'),
      nossos.length ? nossos.map(x=>x.nome).join(' · ') : _t('sem eixo nenhum'));
    cM.classList.add('eixo-mesa-card');
    cM.corpo.appendChild(el('p',{class:'fraco', html: cabe
      ? _t('A gente está em {n} de {max} eixos — cabe em mais um. Dá pra fundar um eixo nosso, com nome e fundadores escolhidos por nós, ou bater na porta de um eixo que não tenha rival nosso dentro.',
           {n:nossos.length, max:X.MAX_POR_TORCIDA})
      : _t('A gente está nos dois eixos que cabem. Pra entrar em outro, teria que sair de um.')}));
    if(cabe){
      const bF = el('button',{class:'bt destaque', texto:_t('Fundar um eixo')});
      const bC = el('button',{class:'bt', texto:_t('Pedir entrada num eixo')});
      bF.disabled = bC.disabled = !!espera;
      bF.onclick = abrirFundarEixo; bC.onclick = abrirCandidatura;
      if(espera){
        const t = _tn(espera, 'a mesa só senta de novo em {n} semana', 'a mesa só senta de novo em {n} semanas');
        bF.title = bC.title = t;
        cM.corpo.appendChild(el('div',{class:'eixo-nota', texto: t[0].toUpperCase()+t.slice(1)}));
      }
      cM.rodape(bF, bC);
    }
    cx.appendChild(cM);

    /* ---- as novidades ---- */
    const nov = X.novidades(e, 30);
    const novas = nov.filter(n=>n.nova).length;
    const cN = cartao(_t('Novidades das alianças'),
      novas ? _tn(novas, '{n} nova', '{n} novas') : _t('nada novo desde a última visita'));
    if(!nov.length)
      cN.corpo.innerHTML = `<div class="em-construcao">${_t('Nada se mexeu ainda.')}</div>`;
    for(const n of nov){
      const quando = _t('{ano} · s{semana}', {ano:n.ano, semana:n.semana});
      const T = id => linkTorcida(id, nomeT(id));
      const txt = n.tipo === 'fundou'
        ? _t('Nasceu o <b>{eixo}</b>, com {nomes}', {eixo:linkEixo(n.eixo, n.nomeEixo),
            nomes:(n.membros||[]).map(m=>T(m)).join(', ')})
        /* a mesa das outras: quem sentou quem (dono, 11/09/2026) */
        : n.tipo === 'aproximar'
        ? _t('{porta} aproximou {a} e {b}', {porta:T(n.porta), a:T(n.torcida), b:T(n.outra)})
        : n.tipo === 'pacificar'
        ? _t('{porta} esfriou a treta entre {a} e {b}', {porta:T(n.porta), a:T(n.torcida), b:T(n.outra)})
        : n.tipo === 'afastar'
        ? _t('{porta} puxou {a} pra longe de {b}', {porta:T(n.porta), a:T(n.torcida), b:T(n.outra)})
        : n.tipo === 'saiu'
        ? _t('{a} saiu do <b>{eixo}</b> — virou rival de {b}', {a:T(n.torcida), eixo:linkEixo(n.eixo, n.nomeEixo), b:T(n.outra)})
        : n.nosso
        ? _t('{a} entrou pro nosso <b>{eixo}</b>', {a:T(n.torcida), eixo:linkEixo(n.eixo, n.nomeEixo)})
        : _t('{a} entrou pro <b>{eixo}</b>', {a:T(n.torcida), eixo:linkEixo(n.eixo, n.nomeEixo)});
      cN.corpo.appendChild(el('div',{class:'nov-eixo'+(n.nova?' nova':'')+(n.nosso?' nosso':''), html:
        `<span class="data">${quando}</span><span class="txt">${txt}</span>`+
        (n.nova ? `<span class="tag">${_t('novo')}</span>` : '')}));
    }
    cx.appendChild(cN);

    /* ---- cada eixo, com os membros ---- */
    const ordem = X.lista(e).slice().sort((a,b)=>
      (b.membros.includes(e.torcida.id)?1:0) - (a.membros.includes(e.torcida.id)?1:0) ||
      b.membros.length - a.membros.length);
    const grade = el('div',{class:'eixos-grade'});
    for(const x of ordem){
      const r = X.resumo(e, x.id) || {membros:[], pracas:[], forca:0, rivais:[]};
      const c = cartao(linkEixo(x.id, x.nome) + (r.nosso ? ` <span class="tag">${_t('a gente')}</span>` : ''),
        _tn(x.membros.length, '{n} torcida', '{n} torcidas') + ' · ' + _t('{n} membros', {n:U.numero(Math.round(r.forca))}));
      c.classList.add('eixo-card');
      if(r.nosso) c.classList.add('nosso');
      c.corpo.appendChild(el('div',{class:'eixo-praças fraco', html:
        `${x.sigla ? `<b>${x.sigla}</b> · ` : ''}${x.base ? _t('de nascença') : _t('fundado em {ano}', {ano:x.fundado.ano})}`+
        ` · ${_tn(r.pracas.length, '{n} praça', '{n} praças')}`}));
      const lista = el('div',{class:'eixo-membros'});
      for(const o of r.membros){
        const nossa = o.id === e.torcida.id;
        lista.appendChild(el('span',{class:'eixo-membro'+(nossa?' nossa':''), html:
          `${chipTorcida(o.id, corT(o.id))}${linkTorcida(o.id, o.nome)}`+
          `<small>${nomeCid(o.mapa)}</small>`}));
      }
      c.corpo.appendChild(lista);
      if(r.rivais.length)
        c.corpo.appendChild(el('div',{class:'eixo-rivais', html:
          `<span class="rot">${_t('Maiores rivais do eixo')}</span>`+
          r.rivais.slice(0, 14).map(id=>linkTorcida(id, nomeT(id))).join(', ')+
          (r.rivais.length > 14 ? ` <small class="fraco">${_t('e mais {n}', {n:r.rivais.length-14})}</small>` : '')}));
      if(r.nosso){
        const dias = X.esperaDoConvite(e, x.id);
        const b = el('button',{class:'bt', texto:_t('Chamar um nome')});
        b.disabled = !!dias;
        if(dias) b.title = _tn(dias, 'o eixo já chamou alguém: o próximo nome sai em {n} dia', 'o eixo já chamou alguém: o próximo nome sai em {n} dias');
        b.onclick = ()=>abrirConviteEixo(x.id);
        c.rodape(b);
      }
      grade.appendChild(c);
    }
    cx.appendChild(grade);
    /* abriu, leu: o contador zera no próximo repinte */
    X.marcarVistas(e);
    return cx;
  }

  function pintarDiplomacia(){
    const e = E(), pg = U.$('.pagina[data-pag="diplomacia"]');
    pg.innerHTML='';
    pg.appendChild(el('div',{class:'titulo-pagina', texto:_t('Diplomacia')}));
    const novas = TO.eixos ? TO.eixos.naoVistasNossas(e) : 0;
    pg.appendChild(subabas([
      {id:'relacoes',    rot:_t('Relações')},
      {id:'eixos',       rot:_t('Eixos') + (novas ? ` (${novas})` : '')},
      {id:'aliancas',    rot:_t('Alianças')},
      {id:'rivalidades', rot:_t('Rivalidades')}
    ], subDip, id=>{subDip=id; redesenhar();}));
    /* a aba da ideologia saiu (13/11/2026) */
    if(subDip === 'ideologia') subDip = 'relacoes';
    /* os eixos de aliança têm tela própria (dono, 11/09/2026) */
    if(subDip === 'eixos'){ pg.appendChild(painelEixos(e)); return; }
    /* O PEDIDO A UM ALIADO NO MODO RÁPIDO (10/10/2026): sem reunião, o
       pedido do mês mora em Alianças, o mesmo palco da mesa */
    if(subDip === 'aliancas' && rapidoTela()){
      const cP = el('div',{class:'eixo-pedido'});
      construtoresDaReuniao(e, pintarDiplomacia).palcoDoPedido(cP);
      pg.appendChild(cP);
    }

    /* o valor corrente manda; o tipo da fonte é só o ponto de partida */
    const linhas = Object.entries(e.relacoes||{}).map(([id,v])=>{
      const o = TO.mundo.torcida(id);
      if(!o) return null;
      return {id, o, valor:v, tipo:TO.mundo.statusDoValor(v)};
    }).filter(Boolean);

    const filtradas = linhas
      .filter(l=> subDip==='aliancas'    ? l.valor>0
                : subDip==='rivalidades' ? l.valor<0 : true)
      .filter(l=> !buscaDip ||
        (l.o.nome+l.o.clube+l.o.cidade).toLowerCase().includes(buscaDip.toLowerCase()))
      .sort((a,b)=> subDip==='aliancas' ? b.valor-a.valor : a.valor-b.valor);

    const aliados = linhas.filter(l=>l.valor>0).length;
    const rivais  = linhas.filter(l=>l.valor<0).length;

    const c = cartao(_t('Relações'), _t('{a} aliadas · {r} rivais · {n} neutras',
      {a:aliados, r:rivais, n:TO.mundo.jogaveis().length-1-linhas.length}));

    const bs = el('input',{class:'busca', type:'search',
      placeholder:_t('torcida, clube ou cidade…')});
    bs.value = buscaDip;
    bs.oninput = ev=>{ buscaDip = ev.target.value; pintarDiplomacia(); };
    c.corpo.appendChild(bs);

    if(!filtradas.length){
      c.corpo.appendChild(el('div',{class:'em-construcao', texto:_t('Nada nesta aba.')}));
      pg.appendChild(c); return;
    }

    const tab = el('table',{class:'dados'});
    tab.appendChild(el('thead',null,[el('tr',{html:
      `<th style="width:28%">${_t('Torcida')}</th><th style="width:20%">${_t('Clube')}</th>
       <th style="width:28%">${_t('Relação')}</th>
       <th>${_t('Status')}</th><th>${_t('Ações')}</th>`})]));
    const tb = el('tbody');
    for(const l of filtradas.slice(0,120)){
      const est = TO.mundo.estiloRelacao(l.tipo);
      const tr = el('tr');
      tr.innerHTML =
        `<td>${linkTorcida(l.id, l.o.nome)}</td>
         <td>${l.o.clube}</td>
         <td>${barraRelacao(l.valor)}<span class="rel-num">${l.valor>0?'+':''}${Math.round(l.valor)}</span></td>
         <td style="color:${est.corTexto}">${_t(l.tipo)}</td>
         <td class="rel-acoes"></td>`;
      const cel = tr.querySelector('.rel-acoes');

      const botao = (rot, titulo, ativo, fn)=>{
        const b = el('button',{class:'mini-bt', texto:rot, title:titulo});
        b.disabled = !ativo;
        b.onclick = fn;
        cel.appendChild(b);
      };
      botao('+', _t('Aproximar'), est.podeMelhorar, ()=>{
        e.relacoes[l.id] = U.limitar(l.valor + TO.relacoes.REL.aproximar,
                                     -100, 100);
        aviso(_t('Aproximação com {nome}.', {nome:l.o.nome}),'boa'); redesenhar();
      });
      botao('−', _t('Provocar'), est.podePiorar, ()=>{
        e.relacoes[l.id] = U.limitar(l.valor - TO.relacoes.REL.provocar,
                                     -100, 100);
        aviso(_t('Provocação contra {nome}.', {nome:l.o.nome}),'ruim'); redesenhar();
      });
      /* atacar o bar ou a sede dela, agora: abre a cena */
      const alvoCena = (TO.acoes.alvosDeAtaque(e) || [])
        .find(x=>x.torcidaId === l.id);
      const podeAtacar = !!alvoCena && l.valor < 0 &&
        TO.acoes.porId('atacar').disponivel(e).ok;
      botao('!', alvoCena ? _t('Atacar {alvo}', {alvo:alvoCena.nome}) : _t('Sem alvo na praça'),
        podeAtacar, ()=>{
          const r = TO.acoes.executar(e, 'atacar', {alvo: alvoCena.id});
          if(r.ok && r.cena){
            fecharPainel();
            /* a marca entra DEPOIS do fecharPainel, que a limpa */
            comEscolhaDeBriga(sim=>{
              simularProxima = sim; abrirAcaoEmCena(r.cena);
            });
          }
          else aviso(r.msg || _t('Não deu.'), 'ruim');
        });
      tb.appendChild(tr);
    }
    tab.appendChild(tb);
    c.corpo.appendChild(tab);
    pg.appendChild(c);
  }

  /* =======================================================
     O TEMPO PARA POR MOTIVO, E O MOTIVO TEM NOME

     Aqui moravam DOIS relógios e dois conjuntos de motivos: o do tempo,
     que passa um dia por segundo no feed, e o da rua, que corria os
     minutos dentro do mapa. Com o mapa descontinuado sobrou um só, e
     com ele um conjunto só.

     `pausasT` é do relógio do tempo. Ele nasce correndo e para por:

     · `painel`  — o jogador está lendo uma tela de gestão, não jogando,
                   e um dia por segundo correndo atrás de uma tela opaca
                   é o jogo andando escondido;
     · `foco`    — aba sem foco congela o rAF sozinho; sem tratar isso
                   como pausa, o relógio SALTA quando a aba volta,
                   porque o primeiro quadro traz o tempo todo de fora;
     · `salvar`  — salvar no meio de um dia correndo pega o mundo pela
                   metade. O save não é bloqueado: ele pausa, salva e
                   devolve o dia de onde parou;
     · `cena`    — a briga abriu por cima do feed.

     A decisão sem resposta NÃO entra aqui, e isso é cicatriz: ela já
     entrou, um motivo ficou pra trás quando a resposta veio por um
     caminho que não o removia, e o jogo congelou com a tela limpa. A
     verdade da decisão é uma só e é `TO.feed.travado`.
     ======================================================= */
  const pausasT = new Set();

  /* =======================================================
     O RELÓGIO DO TEMPO — UM DIA POR SEGUNDO

     Uma semana são 7 s; uma temporada de 52 semanas, pouco mais de
     6 minutos de tempo corrido, sem contar as paradas. O 1×/2× que já
     existe multiplica isto, como multiplica a rua e a cena.

     O DIA NÃO ESPERA MENSAGEM. Várias podem cair de uma vez, no mesmo
     instante, e todas entram no topo na ordem da fila — não há pausa de
     leitura entre elas. Isso funciona porque o tempo está sempre
     parando: toda decisão congela o relógio, e o jogador lê com calma o
     que se acumulou. O que passar numa rajada não se perde: o feed é
     histórico e rola pra trás.
     ======================================================= */
  /* O RITMO É DA MENSAGEM, NÃO DO DIA (decisão do autor): cada
     mensagem dropada segura a próxima por 1,5s. Dia sem mensagem passa
     rápido; decisão sem resposta trava tudo. */
  const MS_DROP      = TO.feed.INTERVALO_DROP;   // 1500 ms antes de uma DECISÃO
  /* O TEMPO ANDA MAIS (pedido do dono, 08/09/2026):
     · informação sai em rajada — 500 ms entre notícias que não pedem
       resposta; só a decisão merece o compasso de 1,5 s;
     · dia calado passa em 120 ms (era 450);
     · e o 2× vale em tudo: dia vazio, mensagem e as paradas da linha
       do dia (ver `itnAgenda`), não só o intervalo das mensagens. */
  const MS_INFO      = 500;
  const MS_DIA_VAZIO = 120;
  let relogioTempo = null;
  /* o compasso da PRÓXIMA mensagem da fila: decisão espera 1,5 s */
  /* AS MENSAGENS CHEGAM DEVAGAR (dono, 14/11/2026: "lembre-se de mostrar as
     mensagens no feed devagar. Acabou o primeiro jogo e o Gazeta e o futebol
     e porrada criou muito rápido as manchetes"): o que aparece na caixa de
     entrada espera antes de cair — o jornal 3,5 s, o recado comum 2,2 s. O
     que não aparece nela (vai só pra Notícias) segue no meio segundo. */
  const MS_JORNAL = 3500, MS_RECADO = 2200;
  const compassoDaFila0 = e => {
    const prox = (e.feedFila || [])[0];
    if(!prox) return MS_INFO;
    if(prox.peso === 'decisao') return MS_DROP;
    if(SO_EM_NOTICIAS.has(prox.kind)) return MS_INFO;
    return JORNAL_NO_FEED.has(prox.kind) ? MS_JORNAL : MS_RECADO;
  };
  /* O DIA EM 3D (o jogo 3D, 27/09/2026): "O dia passa até ocorrer alguma
     coisa". Quem tem o relógio do dia (`TO.jogo3d.ritmo`) diz quanto a
     próxima mensagem espera — até a hora dela no relógio — e quanto o dia
     calado leva até a noite; o compasso de sempre é o mínimo. Sem jogo 3D,
     nada muda. */
  const ritmo3d = () => TO.jogo3d && TO.jogo3d.ritmo;
  /* A DICA FICA NA TELA O TEMPO DE SER LIDA (dono, 18/11/2026: "As
     mensagens de dica devem durar mais tempo antes de aparecer outra no
     feed"): a dica que acabou de cair segura a próxima mensagem — e o dia
     — pelo tempo de leitura dela, 2,5 s mais 0,3 s por palavra, no mínimo
     6 s (a dica do ataque aos rivais da cidade, com 40 palavras, fica uns
     14 s). A leitura não encurta no 2×: quem lê é gente. */
  const leituraDe = m => {
    if(!m || m.kind !== 'dica') return 0;
    const palavras = String(m.texto || '').trim().split(/\s+/).filter(Boolean).length;
    return Math.max(6000, 2500 + palavras * 300);
  };
  const compassoDaFila = e => {
    const r = ritmo3d(), base = compassoDaFila0(e);
    return r ? Math.max(base, r.antesDaProxima(e) || 0) : base;
  };
  const esperaDoDiaVazio = e => { const r = ritmo3d(); return r ? r.diaVazio(e) : MS_DIA_VAZIO; };

  function pausarTempo(motivo){
    pausasT.add(motivo);
    if(relogioTempo){ clearTimeout(relogioTempo); relogioTempo = null; }
  }
  function retomarTempo(motivo){
    pausasT.delete(motivo);
    if(pausasT.size) return;
    rodarTempo();
  }
  const tempoPausado = () => pausasT.size > 0;

  /* A TELA 3D QUE FICOU PRA TRÁS (o jogo 3D, 28/09/2026): o relógio do
     dia em 3D anda por quadro, e na máquina lenta ele chega depois deste
     aqui — o dia virava com o jogo da cidade no meio. A mensagem e a
     virada esperam a tela chegar na hora (`ritmo.falta`). Enquanto ela
     anda, o jogo espera; parada 5 s (a cidade presa por outro motivo), o
     jogo segue sem ela */
  const ESPERA_TELA_MAX = 5000;
  let esperaTela0 = 0, faltaAntes = Infinity;
  function telaAtrasada(){
    const r = ritmo3d();
    const f = r && r.falta ? r.falta(E()) : 0;
    if(f <= 1){ esperaTela0 = 0; faltaAntes = Infinity; return 0; }
    const agora = performance.now();
    if(!esperaTela0 || f < faltaAntes - 0.5) esperaTela0 = agora;
    faltaAntes = f;
    if(agora - esperaTela0 > ESPERA_TELA_MAX){ esperaTela0 = 0; faltaAntes = Infinity; return 0; }
    return f;
  }

  function rodarTempo(){
    if(relogioTempo) return;
    const e0 = E(); if(!e0) return;
    if(pausasT.size || TO.feed.travado(e0)) return;
    const tique = ()=>{
      relogioTempo = null;
      const e = E();
      if(!e || pausasT.size || TO.feed.travado(e)) return;
      const vel = TO.diaJogo.ponte.velocidade || 1;
      const atras = telaAtrasada();
      if(atras){ relogioTempo = setTimeout(tique, Math.max(30, Math.min(250, atras/vel))); return; }
      if(TO.feed.pendentes(e) > 0){
        const caiu = TO.feed.dropar(e);
        if(caiu && ritmo3d() && ritmo3d().caiu) ritmo3d().caiu(e, caiu);
        pintarTopo(); atualizarFeed();
        if(TO.feed.travado(e)) return;         // decisão dropada: espera
        relogioTempo = setTimeout(tique, Math.max(compassoDaFila(e)/vel, leituraDe(caiu)));
        return;
      }
      passarUmDia(e);
      pintarTopo(); atualizarFeed();
      /* a virada do ano abre a retrospectiva e segura o relógio */
      if(abrirRetrospectivaSePendente()) return;
      if(pausasT.size || TO.feed.travado(E())) return;
      relogioTempo = setTimeout(tique,
        (TO.feed.pendentes(E()) > 0 ? compassoDaFila(E()) : esperaDoDiaVazio(E()))/vel);
    };
    /* O PRIMEIRO TIQUE TAMBÉM É DE 1,5s quando há fila (correção do
       dono, 24/08/2026): o relógio abria em 450ms — o passo do dia
       calado — e a mensagem que já estava na fila caía quase colada na
       anterior. Fila cheia entra no compasso da mensagem; só o dia sem
       nada passa ligeiro. */
    relogioTempo = setTimeout(tique,
      (TO.feed.pendentes(e0) > 0 ? compassoDaFila(e0) : esperaDoDiaVazio(e0))
        / (TO.diaJogo.ponte.velocidade || 1));
  }

  /* =======================================================
     O VIGIA DO RELÓGIO (correção do dono, 17/09/2026)

     O relógio para por quatro caminhos: decisão sem resposta
     (`travado`), cena aberta (`em-cena`), tela por cima (`pausasT`)
     e a linha do dia (`ITN`). Cada um deles é tirado por quem o pôs
     — e quando quem pôs morre no meio (uma exceção dentro da cena,
     um modal removido do DOM por fora, um `blur` sem `focus` de
     volta), a marca fica e o jogo congela COM A TELA LIMPA: o ≫ não
     anda e não diz por quê. Foi o que o dono viu duas vezes seguidas,
     com feed limpo e nada pra responder.

     Este vigia roda a cada três segundos enquanto o jogo está na
     tela. Ele não inventa regra: só confere se cada marca ainda tem
     dono — cena marcada com o palco escondido, modal marcado sem
     nenhuma moldura no DOM, painel marcado sem painel aberto, foco
     perdido com a página em foco — e apaga a marca órfã, avisando no
     console e num aviso na tela. Com tudo limpo, o relógio volta.
     A decisão sem resposta ele NÃO mexe: dela cuida o feed, que
     agora desenha sempre o cartão que segura o tempo.
     ======================================================= */
  function motivosDoRelogioParado(){
    const e = E(); if(!e) return [];
    const m = [];
    if(TO.feed.travado(e)) m.push(_t('decisão sem resposta'));
    if(document.body.classList.contains('em-cena')) m.push(_t('cena aberta'));
    for(const p of pausasT) m.push(_t('pausa: {p}', {p}));
    if(ITN) m.push(_t('linha do dia'));
    return m;
  }
  function curarRelogio(){
    const e = E();
    if(!e || $('jogo').classList.contains('oculto')) return [];
    const oculto = id => { const n = $(id); return !n || n.classList.contains('oculto'); };
    const curas = [];
    /* cena marcada, palco escondido, relatório fechado, sem linha do dia */
    if(document.body.classList.contains('em-cena') &&
       oculto('telaDiaJogo') && oculto('telaRelatorio')){
      document.body.classList.remove('em-cena');
      TO.estado.bloquear(false);
      curas.push(_t('cena sem palco'));
    }
    if(pausasT.has('cena') && oculto('telaDiaJogo') && oculto('telaRelatorio') && !ITN){
      pausasT.delete('cena'); curas.push(_t('pausa de cena sem cena'));
    }
    /* as telas fixas (menu, seleção) também são .tela-cheia com moldura,
       só que escondidas por .oculto: modal de verdade nunca tem .oculto */
    if(pausasT.has('modal') && !document.querySelector('.tela-cheia:not(.oculto) .moldura')){
      pausasT.delete('modal'); modaisAbertos = 0; curas.push(_t('pausa de modal sem modal'));
    }
    if(pausasT.has('painel') && !document.body.classList.contains('com-painel')){
      pausasT.delete('painel'); curas.push(_t('pausa de painel sem painel'));
    }
    if(pausasT.has('retro') && oculto('telaRetro')){
      pausasT.delete('retro'); curas.push(_t('pausa de retrospectiva fechada'));
    }
    if(pausasT.has('itinerario') && !ITN){
      pausasT.delete('itinerario'); curas.push(_t('pausa de itinerário sem linha'));
    }
    /* a operação de assalto em 3D segura o tempo enquanto está no ar */
    if(pausasT.has('assalto') && !assaltoNoAr){ pausasT.delete('assalto'); curas.push(_t('pausa de assalto sem assalto')); }
    /* os hóspedes saindo da sede em 3D (vida3d.js) seguram o tempo uns segundos */
    if(pausasT.has('hospedes')){
      const V3 = TO.jogo3d && TO.jogo3d.vida;
      if(!V3 || !V3.segurandoHospedes){ pausasT.delete('hospedes'); curas.push(_t('pausa dos hóspedes sem hóspedes saindo')); }
    }
    /* o jogo da cidade em 3D (dia3d.js) segura o tempo enquanto está no ar */
    if(pausasT.has('jogo-praca')){
      const D3 = TO.jogo3d && TO.jogo3d.dia;
      if(!D3 || !(D3.ativo || D3.montando)){ pausasT.delete('jogo-praca'); curas.push(_t('pausa do jogo da cidade sem o jogo')); }
    }
    /* o jogo da cidade montando no fundo (dia3d.js) segura o tempo uns segundos */
    if(pausasT.has('jogo-da-cidade')){
      const D3 = TO.jogo3d && TO.jogo3d.dia;
      if(!D3 || !D3.montandoNoFundo){ pausasT.delete('jogo-da-cidade'); curas.push(_t('pausa do jogo da cidade já montado')); }
    }
    if(pausasT.has('foco') && !document.hidden && document.hasFocus()){
      pausasT.delete('foco'); curas.push(_t('pausa de foco com a página em foco'));
    }
    for(const p of ['salvar', 'abertura'])
      if(pausasT.has(p)){ pausasT.delete(p); curas.push(_t('pausa de {p} esquecida', {p})); }
    if(curas.length){
      if(window.console) console.warn('[relógio] marcas órfãs apagadas:', curas.join('; '));
      aviso(_t('O relógio estava preso ({motivos}) e foi solto.', {motivos:curas.join(', ')}), 'ruim');
      TO.estado.salvar();
      if(!pausasT.size && !TO.feed.travado(e)) rodarTempo();
      pintarTopo(); atualizarFeed();
    } else if(!relogioTempo && !pausasT.size && !TO.feed.travado(e) &&
              !document.body.classList.contains('em-cena') && !ITN){
      /* nada preso e mesmo assim parado: a corrente de tiques morreu */
      rodarTempo();
      if(relogioTempo) curas.push(_t('relógio religado'));
    }
    return curas;
  }
  setInterval(()=>{ try{ if(!pausasT.has('teste')) curarRelogio(); }
                    catch(err){ if(window.console) console.error('[relógio] vigia:', err); } }, 3000);

  /* um dia inteiro: a virada da data — os jogos do dia e as mensagens
     saem de dentro do estado */
  /* O RELÓGIO NÃO MORRE COM O DIA (correção do dono, 11/09/2026): o
     tique era uma corrente de `setTimeout` — o dia que estourasse
     levava a corrente junto, e o jogo parava de vez, sem nada pra
     responder. O erro agora fica no console e o dia seguinte é
     agendado do mesmo jeito. */
  function passarUmDia(e){
    if(document.body.classList.contains('em-cena')) return null;
    try{ TO.estado.avancarDia(); }
    catch(err){ if(window.console) console.error('[dia] avancarDia falhou:', err); }
    /* o dia em 3D recomeça de manhã (o jogo 3D) */
    try{ const r = TO.ritmoDoDia; if(r && r.virouDia) r.virouDia(E()); }catch(_){}
    return null;
  }

  /* =======================================================
     ESCALAÇÃO → CENA → RELATÓRIO
     ======================================================= */
  /* QUEM VAI É ESCOLHIDO PELO NÚMERO, não nome a nome: o jogador diz
     quantos emprega na missão e os mais rodados saem na frente. */

  /* o dia da guerra: o ataque que o jogador marcou vira cena */
  function abrirGuerra(args){
    const e = E();
    /* o itinerário manda o jogo junto quando é o segundo da semana
       (correção do dono, 22/09/2026); sem `args.jogo` continua lendo o
       jogo principal, como sempre */
    const jogo = args && args.jogo;
    const p = TO.planejamento.plano(e, jogo);
    let r = null;
    if(args && args.tipo === 'fora')       r = TO.praca.encontroDaViagem(e, jogo);
    else if(args && args.tipo === 'praca') r = TO.praca.encontroDaPraca(e, args.dia, args.chaveJogo);
    else                                   r = TO.praca.resolverIda(e, jogo);
    if(!r || !r.enc){
      /* o alvo não pisou na rua (banimento não existe mais, mas o
         efetivo pode ter minguado): a guerra esvazia sem briga */
      aviso(_t('O bonde deles não apareceu. A noite passou em branco.'), '');
      p.guerraJogada = true;
      return;
    }
    p.guerraJogada = true;
    /* a briga é na praça DELES (o jogo fora): o jogo 3D sabe que não é na cidade dele */
    if(r.fora) r.enc.foraDeCasa = r.cidade || true;
    /* o segundo jogo da semana tem o estádio dele */
    if(jogo && jogo.advId && !r.enc.casaId){
      r.enc.casaId = jogo.casa ? e.torcida.clubeId : jogo.advId; r.enc.foraId = jogo.casa ? jogo.advId : e.torcida.clubeId;
    }
    /* (a investida no jogo dos outros não é briga do jogo do nosso clube) */
    if(args && args.tipo === 'praca') r.enc.outroJogo = true;
    abrirConfronto(e, r.enc);
  }

  /* o ataque sofrido de hoje vira a cena de defesa */
  function abrirDefesa(){
    const atq = E().ataqueMarcado;
    if(!atq || atq.resolvido){
      console.warn('[defesa] botão sem ataque marcado');
      return;
    }
    abrirAtaqueAoBar(atq);
  }

  /* =======================================================
     A BRIGA DE BAIRRO (pedido do dono, 15/10/2026)
     As cenas da treta apostada (que saiu) viram as três brigas de
     bairro: a reunião deles na praça (o campo de terra), a turma vendo
     o jogo (o pátio do galpão) e os de bobeira (o beco). Quem defende é
     quem MORA no bairro (o elenco fixo, até 15; no beco, até 7); quem
     ataca traz os mais fortes da cidade (até 20; no beco, até 7). Mano a
     mano, sem pedra nem bomba, como era a treta. Vale pros dois lados:
     `d.atacamos` diz se fomos nós que chegamos.
     ======================================================= */
  const CENA_BAIRRO = {praca:'treta-campo', jogo:'treta-galpao', bobeira:'treta-beco'};
  function abrirBrigaBairro(d){
    const e = E(), EL = TO.elenco;
    if(!d || !d.rival || !EL) return;
    const rival = TO.mundo.torcida(d.rival) || {};
    const cid = d.cid || e.torcida.mapa;
    const tipo = CENA_BAIRRO[d.tipo] ? d.tipo : 'praca';
    /* a cena sai da classe do bairro (fotos do dono, 15/10/2026) */
    const local = TO.feed.cenaDoBairro ? TO.feed.cenaDoBairro(cid, d.bairroId, tipo) : CENA_BAIRRO[tipo];
    /* QUEM ATACA TRAZ ATÉ 60% A MAIS (dono, 15/10/2026): primeiro saem
       os defensores (os moradores, até 15; no beco até 7), e o ataque
       vem com no máximo 1,6 vez esse número (`EL.ataqueContra`) */
    const defMax = tipo === 'bobeira' ? 7 : 15;
    const atacamos = d.atacamos !== false;
    const defs = atacamos ? EL.noBairro(e, d.rival, cid, d.bairroId, defMax)
                          : EL.noBairro(e, e.torcida.id, cid, d.bairroId, defMax);
    const atkMax = EL.ataqueSorteado(defs.length,
      (TO.mapa.hash(`atk|${e.data.absoluto}|${d.bairroId}|${d.rival}`) % 1000) / 1000);
    let nossos = atacamos ? EL.maisFortes(e, e.torcida.id, e.torcida.mapa, atkMax) : defs;
    const deles = atacamos ? defs : EL.maisFortes(e, d.rival, cid, atkMax);
    /* (quando ELES atacam e não têm gente na cidade pra chegar a 55% dos nossos moradores, o bote pega só os que estavam
       na rua: sem isso a cena abria com "Eles correram" — dono, 18/11/2026) */
    if(!atacamos && deles.length < nossos.length * 0.55) nossos = nossos.slice(0, Math.max(2, Math.floor(deles.length / 0.55)));
    const n = Math.max(2, nossos.length), nR = Math.max(2, deles.length);
    const cN = TO.mundo.coresDaTorcida(e.torcida);
    const cR = TO.mundo.coresDaTorcida(rival);
    const nomeR = EL.nomeNaCidade(d.rival, cid) || rival.nome || _t('Rival');
    const viva = (TO.relacoes && TO.relacoes.mundo(e)[d.rival]) || {};
    const moralR = Math.round(viva.moral != null ? viva.moral : 12);
    const fichasR = deles.map(m => ({cargo:m.cargo, forca:m.forca, defesa:m.defesa,
                                     moral:Math.max(1, Math.min(20, moralR + ((m.i || 0) % 7) - 3))}));
    const bondes = [
      {lado:'mandante', n, nossa:true, nome:e.torcida.nome,
       cor:cN.cor, cor2:cN.cor2, cor3:cN.cor3, sigla:TO.mundo.siglaTorcida(e.torcida)},
      {lado:'visitante', n:nR, nossa:false, nome:nomeR, id:d.rival,
       cor:cR.cor, cor2:cR.cor2, cor3:cR.cor3, sigla:TO.mundo.siglaTorcida(rival)||'RIV',
       perfil: perfilDe(d.rival)}
    ];
    $('telaDiaJogo').classList.remove('oculto');
    document.body.classList.add('em-cena');
    TO.estado.bloquear(true);
    pararTudo('cena');
    abrirPalco({
      canvas: $('djPrincipal'),
      /* A BRIGA DE BAIRRO É BRIGA DE VERDADE (dono, 15/10/2026): pedra e
         bomba nos dois lados, como em qualquer cena — o estoque inteiro
         vai junto (`bombasDaCena`) */
      config: { escalacao: nossos, intencao:'atacar', bombas: (TO.planejamento.plano(e) || {}).bombas || 0,
                bondes, efetivoRival:nR, local, fichasRival:fichasR },
      aoTerminar: res => fecharDiaDeJogo(res, null,
        {acao:'bairro', alvo:{torcidaId:d.rival, nome:nomeR, tipo, cena:local,
                              bairro:d.bairro || '', bairroId:d.bairroId || '', cidade:cid,
                              atacamos, nossos:n, deles:nR}})
    });
    /* briga de bairro também não tem espera: os dois lados se procuram */
    const J = TO.diaJogo.ponte.J;
    if(J){
      const spawnsNossos = [...new Set(J.discos.filter(x=>x.doJogador).map(x=>x.spawn))];
      const alvoDeles = spawnsNossos[0] || null;
      for(const s2 of [...new Set(J.discos.filter(x=>!x.doJogador).map(x=>x.spawn))]){
        J.bondes[s2] = Object.assign(J.bondes[s2] || {id:s2}, {humor:'atacar', agirEm:0, alvo:alvoDeles});
      }
      for(const d2 of J.discos){ d2.guarda = false; d2.daCasa = false; }
      J.acordou = true;
      J.paz = false;
      J.nosAtacamos = atacamos;
    }
  }

  /* A BRIGA DA ESCOLTA: nossos membros e os do aliado no mesmo lado,
     todos sob o controle do jogador (decisão do autor). */
  function abrirEscolta(d){
    const e = E();
    if(!d || !d.rival) return;
    const aliado = TO.mundo.torcida(d.aliado) || {};
    const rival  = TO.mundo.torcida(d.rival) || {};
    /* entrar na briga pelo aliado aproxima de vez — e conta como
       ajuda no relógio da convivência */
    if(d.aliado){
      e.relacoes[d.aliado] = U.limitar(
        (e.relacoes[d.aliado]||0) + TO.relacoes.REL.descerPeloAliado, -100, 100);
      TO.relacoes.marcarAjuda(e, d.aliado);
    }
    const cN = TO.mundo.coresDaTorcida(e.torcida);
    const cR = TO.mundo.coresDaTorcida(rival);
    const cA = TO.mundo.coresDaTorcida(aliado);
    const deles = Math.max(4, Math.round((((TO.relacoes.mundo(e)||{})[d.rival]
      || rival).membros || 30) * 0.5));
    /* DOIS BONDES DO NOSSO LADO (régua do dono, 28/08/2026): os nossos
       10 destacados com a nossa cor, e o bonde do aliado com a cor
       DELE — o jogador comanda os dois, mas ficha de membro só os
       nossos têm; o aliado desce com a ficha gerada do perfil dele. */
    const enc = {
      a:{torcida:e.torcida.id, nome:e.torcida.nome,
         sigla:e.torcida.sigla, n:(d.escolta||6),
         cor:cN.cor, cor2:cN.cor2, cor3:cN.cor3, nossa:true},
      b:{torcida:d.rival, nome:rival.nome||_t('Rival'),
         sigla:TO.mundo.siglaTorcida(rival)||'RIV', n:deles,
         cor:cR.cor, cor2:cR.cor2, cor3:cR.cor3, nossa:false},
      junto:{torcida:d.aliado, nome:aliado.nome||_t('Aliado'),
         sigla:TO.mundo.siglaTorcida(aliado)||'ALI', n:(d.aliados||10),
         cor:cA.cor, cor2:cA.cor2, cor3:cA.cor3},
      local:'rua', bairro:'', nossa:true,
      /* a briga é DELES: o prestígio da noite vai pro aliado escoltado,
         não pra nós (decisão do dono, 17/08/2026) */
      escoltaAliado: d.aliado || null
    };
    abrirConfronto(e, enc);
  }

  /* =======================================================
     O ENCONTRO NA RUA
     Dois bondes hostis se encostam, o relógio para e a cena
     abre. Quem está no meio é quem estava no bonde, não a
     torcida inteira.
     ======================================================= */
  /* o perfil que gera a ficha dos discos rivais: cargos da fonte e
     poder da torcida (decisão do autor — força e defesa fiéis dos dois
     lados) */
  /* qual estádio a cena dos arredores abre (fotos do dono, 19/08/2026):
     pela capacidade do estádio do MANDANTE do nosso jogo — até 15 mil o
     pequeno, até 32 mil o médio, acima disso o grandão */
  /* O ESTÁDIO É O DO JOGO NA TELA (dono, 11/10/2026: "em alguns jogos o
     estádio não é o da capacidade do mandante"): `proximoJogo` é o jogo
     da SEMANA — numa semana com dois jogos (o do meio de semana em
     casa e o de fim de semana fora, ou a ida e a volta da copa) ele
     apontava pro outro, e o Fortaleza × Athletic no Castelão abria o
     estádio pequeno do Athletic. Com a mensagem da partida em mãos,
     vale o mandante dela; `proximoJogo` fica só de reserva. */
  /* (o estádio low-poly do clube mandante, se ele já foi modelado) */
  /* (O CLUBE NA CASA DELE, 24/12/2026: com os estádios das fotos do dono, um
     clube pode estar em duas fichas — o Paysandu no Mangueirão e na Curuzu,
     o Vila Nova no Serra Dourada e no OBA. Vale a ficha em que ele é o
     PRIMEIRO dos `clubes` (a casa dele); sem ela, a primeira que o tem. E o
     clássico que tem cena própria num estádio — o Re-Pa no Mangueirão,
     `estadio-mangueirao@paysandu@remo` — vai pra lá mesmo assim) */
  const estadioLowPolyDe = (clubeId, adv) => { const LP = TO.dados.estadiosLowPoly || {};
    if(adv) for(const id in LP){ const p = id.split('@'); if(p.length === 3 && p[1] === clubeId && p[2] === adv && LP[p[0]]) return p[0]; }
    let outro = null;
    for(const id in LP) if(!id.includes('@')){ const c = LP[id].clubes || [];
      if(c[0] === clubeId) return id; if(!outro && c.includes(clubeId)) outro = id; }
    return outro; };
  /* OS ESTÁDIOS DE DOIS CLUBES (dono, 17/11/2026: "classico no estadio de dois clubes cada um usa a sua entrada"): a cena
     do estádio tem variantes pelo mandante (`<id>@<mandante>`) e, no clássico, pelo visitante também
     (`<id>@<mandante>@<visitante>`); sem variante pra partida, vale a do estádio. */
  const varianteDoEstadio = (tabela, lp, mand, adv) => {
    if(!lp || !tabela) return lp;
    if(mand && adv && tabela[lp + '@' + mand + '@' + adv]) return lp + '@' + mand + '@' + adv;
    if(mand && tabela[lp + '@' + mand]) return lp + '@' + mand;
    return lp; };
  function cenaDoEstadio(e, d){
    const pj0 = e.proximoJogo || null;
    const mandante = (d && d.casaId) || (pj0 ? (pj0.casa ? e.torcida.clubeId : pj0.advId) : null);
    const visitante = (d && d.foraId) || (pj0 ? (pj0.casa ? pj0.advId : e.torcida.clubeId) : null);
    const lp = mandante && estadioLowPolyDe(mandante, visitante);
    if(lp) return varianteDoEstadio(TO.dados.estadiosLowPoly, lp, mandante, visitante);
    const casa = d && d.casaId && TO.mundo.time ? TO.mundo.time(d.casaId) : null;
    if(casa && casa.capacidade) return faixaDoEstadio(casa.capacidade);
    const pj = e.proximoJogo || {};
    let cap = pj.capacidade;
    if(cap == null){
      const t = (TO.dados.times || []).find(x => x.estadio === pj.estadio);
      cap = t && t.capacidade;
    }
    return faixaDoEstadio(cap);
  }
  const faixaDoEstadio = cap => !cap ? 'estadio-20'
         : cap <= 15000 ? 'estadio-10'
         : cap <= 32000 ? 'estadio-20' : 'estadio-40';

  /* O NÚCLEO DE UMA SUBSEDE NÃO É A ELITE DA TORCIDA (dono, 11/10/2026:
     "sinto que há uma desproporcionalidade nos membros das subsedes das
     torcidas IA pras nossas, sempre perco mesmo tendo mais quantidade").
     A ficha do rival sai do plantel INTEIRO da torcida (até 250) e corta
     o topo — 12 da subsede da Gaviões desciam com a ficha da diretoria e
     da linha de frente de São Paulo. O núcleo de fora é gente de lá: o
     plantel é do tamanho do núcleo, e a pirâmide é a de subsede — metade
     novato, um terço componente, um pouco de frente, diretoria nenhuma.
     O quadro vivo (o treino da sede) não vale pra ele. */
  const perfilDaSubsede = (id, n) => {
    const p = perfilDe(id);
    if(!p) return null;
    return Object.assign({}, p, {quadro:null, membros:Math.max(4, Math.round(n || 10)),
      cargos:{diretoria:0, frente:10, componentes:35, povao:55}});
  };
  const perfilDe = id => {
    const o = id ? TO.mundo.torcida(id) : null;
    if(!o) return null;
    const viva = (TO.relacoes && TO.relacoes.mundo(E())[id]) || {};
    return {poder:o.poder, cargos:o.cargos,
            membros: viva.membros || o.membros || 60,
            /* a moral viva do mundo: a ficha gerada deles nasce da mesma
               régua que a nossa (indicador ±3), não de um 12 fixo */
            moral: viva.moral,
            /* o Financeiro delas chega na cena (decisão do dono,
               18/08/2026): professor de MMA melhora a ficha e o paiol
               de bombas limita o que elas jogam */
            mma: TO.relacoes.mmaDe(viva), bombas: viva.bombas,
            /* e o QUADRO VIVO: quem treinou e promovou no mundo chega
               na cena com a ficha que ganhou (régua do dono, 20/08) */
            quadro: TO.relacoes.quadroDe(E(), id)};
  };

  /* a zona deles na casa de piscina: os mais fortes daquela zona do
     plantel gerado — só quando o alvo é casa; nas outras cenas o
     gerador segue cortando o topo do plantel (a nossa seleção lá é o
     topo também) */
  const fichasDaZonaDeles = (alvo, n) => {
    if(!alvo || (alvo.tipo !== 'casa' && alvo.tipo !== 'reuniao') || !alvo.torcidaId) return null;
    const C = TO.diaJogo.combate; if(!C || !C.fichasDaZona) return null;
    const Z = TO.mundo.ZONAS || ['Norte','Sul','Leste','Oeste'];
    const zi = Math.max(0, Z.indexOf(alvo.zona));
    return C.fichasDaZona(perfilDe(alvo.torcidaId), zi, Math.max(1, Math.round(n || 4)));
  };

  const LOCAL_ROT = {rua:_t('na rua'), 'rua-media':_t('numa rua de classe média'),
                     'rua-nobre':_t('numa rua de bairro nobre'),
                     praca:_t('na praça'), arredores:_t('nos arredores do estádio')};
  let encontroAberto = null;

  /* =======================================================
     FERIDO NÃO VOLTA PRA BRIGA (régua do dono, 24/08/2026)
     Cena aberta PELA LINHA DO DIA abre com o efetivo descontado:
     o nosso é o que sobrou na caravana (ITN.nos, que já perde as
     baixas parada a parada), e o deles desconta o que AQUELA
     torcida perdeu neste itinerário (ITN.gasto). Fora do
     itinerário nada muda — o desconto de lá é dos membros
     feridos e dos lotes de baixas da IA, como sempre foi.
     ======================================================= */
  /* (`comoNaLinha`: a conta de antes da cena — a caçada da ida jogada,
     `delesDoAtaque` — com os descontos que a cena da linha vai ter) */
  let comoNaLinha = false;
  const doItinerario = () => !!(ITN && (ITN.esperando || comoNaLinha));
  const descontoItn = (tid, n) =>
    doItinerario() && tid && ITN.resta && ITN.resta[tid] !== undefined
      ? Math.max(2, Math.min(n, ITN.resta[tid])) : n;
  /* o nosso corte é o mesmo dos outros, com a caravana viva de teto */
  const tetoNossoItn = n =>
    doItinerario()
      ? Math.max(2, Math.min(descontoItn(E().torcida.id, n), ITN.nos || 0))
      : n;
  /* A ESCOLTA DESCE COM A GENTE (dono, 13/10/2026): era número somado ao
     nosso bonde, com a nossa cor e as nossas fichas. Agora é o bonde
     dela, com a cor e a ficha da aliada, no nosso lado e no nosso
     comando — o mesmo molde do aliado que a gente escolta. */
  function bondeDaEscoltaItn(lado){
    const n = doItinerario() ? itnEscoltaAtiva() : 0;
    if(!n) return null;
    const o = TO.mundo.torcida(ITN.escolta.aliado) || {};
    const c = TO.mundo.coresDaTorcida(o);
    return {lado, n, id:ITN.escolta.aliado, cor:c.cor, cor2:c.cor2, cor3:c.cor3,
            sigla:TO.mundo.siglaTorcida(o) || 'ALI', nome:ITN.escolta.nome || o.nome || _t('Aliado'),
            nossa:false, controlado:true, colado:true, perfil: perfilDe(ITN.escolta.aliado)};
  }

  function abrirConfronto(e, enc){
    const nosso = enc.a.nossa ? enc.a : enc.b.nossa ? enc.b : null;
    const deles = nosso === enc.a ? enc.b : enc.a;
    if(!nosso){
      /* encontro sem nós não é cena — e também não é notícia sem crivo */
      console.warn('[confronto] encontro sem o jogador', enc);
      return;
    }
    /* A RUA NASCE COM O EFETIVO QUE O MAPA DIZ, não com o tamanho da
       escalação. Sem `bondes` no config, o mandante com escalação caía
       no ramo de `base = 0` e o nosso lado nascia com 34 discos — o
       corte da escalação — enquanto `efetivoRival` passava inteiro: um
       bonde nosso de 80 abria a cena em 34 contra 60. O caminho certo é
       o mesmo da esplanada: passar os dois bondes com o `n` de verdade.

       O 34 continua, com o sentido que sempre teve: são os que têm
       FICHA — nome, força, defesa e consequência de ferido ou preso
       depois da briga. O resto é povão sem ficha. */
    /* A FICHA VAI INTEIRA (decisão do autor): se saem 100, os 100 são
       membros de verdade, cada um com a própria força e defesa. */
    /* na linha do dia, os dois lados chegam já descontados — e o
       registro da briga (enc) conta os números que a cena abriu */
    nosso.n = tetoNossoItn(Math.round(nosso.n));
    deles.n = descontoItn(deles.torcida, Math.round(deles.n));
    /* as subsedes que vieram pro jogo entram na escalação (12/10/2026) */
    const aptos = TO.planejamento.aptosDoJogo(e, e.torcida.mapa)
      .sort((a,b)=>(b.forca+b.defesa)-(a.forca+a.defesa))
      .slice(0, Math.max(2, Math.round(nosso.n)));
    /* DE QUE LADO NÓS ENTRAMOS. Em casa somos o mandante, e foi assim
       desde sempre; atacando em viagem, nos arredores do estádio DELES,
       somos o visitante — que é o que a gente é: quem viajou. O
       encontro diz qual, e `combate.js` lê a marca `nossa` pra tudo
       que precisava saber "de que lado é o jogador" (§8.28). */
    const nossoLado = enc.nossoLado === 'visitante' ? 'visitante' : 'mandante';
    const outroLado = nossoLado === 'mandante' ? 'visitante' : 'mandante';
    const bondes = [
      {lado:nossoLado, n:nosso.n, id:nosso.torcida || e.torcida.id,
       cor:nosso.cor, cor2:nosso.cor2, cor3:nosso.cor3,
       sigla:nosso.sigla, nome:nosso.nome,  nossa:true},
      {lado:outroLado, n:deles.n, id:deles.torcida || null,
       cor:deles.cor, cor2:deles.cor2, cor3:deles.cor3,
       sigla:deles.sigla, nome:deles.nome,  nossa:false,
       perfil: perfilDe(deles.torcida)}
    ];
    /* o bonde do aliado escoltado desce JUNTO e na mão do jogador
       (régua do dono, 28/08/2026): cor e ficha dele, comando nosso */
    if(enc.junto) bondes.push(
      {lado:nossoLado, n:Math.max(1, Math.round(enc.junto.n)), id:enc.junto.torcida || null,
       cor:enc.junto.cor, cor2:enc.junto.cor2, cor3:enc.junto.cor3,
       sigla:enc.junto.sigla, nome:enc.junto.nome, nossa:false,
       controlado:true, perfil: perfilDe(enc.junto.torcida)});
    else { const esc = bondeDaEscoltaItn(nossoLado); if(esc) bondes.push(esc); }
    encontroAberto = enc;
    $('telaDiaJogo').classList.remove('oculto');
    document.body.classList.add('em-cena');
    TO.estado.bloquear(true);
    pararTudo('cena');
    const p = TO.planejamento.plano(e);
    /* A GUERRA CONTINUA NOS ARREDORES, do lado de fora: cordão, PM e
       o portão pra entrar. As cenas `estadio-*` viraram a
       ARQUIBANCADA (setores do dono, 19/08/2026) e só abrem quando o
       clima da partida fica tenso. */
    abrirPalco({
      canvas: $('djPrincipal'),
      config: { escalacao: aptos, intencao:'atacar', bombas: p.bombas, bote: p.bote || null,
                bondes, efetivoRival: deles.n, local: enc.local,
                /* a faixa: quem é atacado expõe — sofremos, é a nossa */
                faixaDefensor: enc.sofrido ? 'nos' : 'eles', rivalId: deles.torcida,
                /* o bairro do encontro (sem caminhada, o jogo 3D briga na praça dele) */
                bairro: enc.bairro || '',
                /* a praça da briga, quando não é a nossa (o jogo 3D tem só a nossa em 3D) */
                foraDeCasa: enc.foraDeCasa || null,
                casaId: enc.casaId || null, foraId: enc.foraId || null, horaIni: enc.horaIni },
      aoTerminar: res => fecharDiaDeJogo(res, enc)
    });
    /* GUERRA É BRIGA MARCADA: os dois lados vieram pra isso. As cenas
       sobre foto marcam os spawns visitantes com `guarda`, e guarda
       parado espera o gatilho da casa — que só dispara com inimigo a
       170 px. Com os bondes nascendo a 500 px, medido, os 120 deles
       ficavam o tempo todo parados no canto do próprio spawn e a
       guerra era um impasse de 0 × 0. Mesmo tratamento da treta:
       ninguém é da casa, a cena nasce acordada e o bonde deles marcha
       pro nosso ponto. */
    const J = TO.diaJogo.ponte.J;
    if(J){
      const spawnsNossos = [...new Set(J.discos.filter(x=>x.doJogador)
                                               .map(x=>x.spawn))];
      const alvoDeles = spawnsNossos[0] || null;
      for(const s2 of [...new Set(J.discos.filter(x=>!x.doJogador)
                                          .map(x=>x.spawn))]){
        J.bondes[s2] = Object.assign(J.bondes[s2] || {id:s2},
          {humor:'atacar', agirEm:0, alvo:alvoDeles});
      }
      for(const d2 of J.discos){ d2.guarda = false; d2.daCasa = false; }
      J.acordou = true;
      J.paz = false;
      J.nosAtacamos = !enc.sofrido;
    }
  }

  /* =======================================================
     O PALCO, JOGADO OU SIMULADO (pedido do dono, 23/08/2026)

     Toda cena de briga passava direto pra `ponte.montar`. Agora passa
     por aqui, e quem decide é o botão que o jogador apertou: descer
     abre a cena, Simular roda o motor de duelo entre duas IAs e devolve
     o mesmo `res`. Depois disso o caminho é um só — `fecharDiaDeJogo` —,
     que é o que garante a promessa do dono: a consequência não sabe se
     a briga foi jogada ou simulada.
     ======================================================= */
  let simularProxima = false;

  /* A ESCOLHA FORA DO FEED (pedido do dono, 23/08/2026): no feed o
     Simular é um botão ao lado da decisão, mas a briga também nasce do
     painel de Ações e da Diplomacia, onde não há mensagem pra pendurar
     botão. Nesses dois a pergunta vira este cartão — e ela é só sobre
     COMO brigar: a ação já foi executada e o custo já saiu. */
  /* `texto`: a fala do cartão (a arquibancada passa a dela — dono, 18/11/2026) */
  function comEscolhaDeBriga(fn, vias, podeFicar, texto){
    /* NO JOGO 3D A PERGUNTA É UM RECADO NA LINHA DO DIA (o dono, 28/09/2026:
       "As mensagens sempre vão ser via balões de alguém falando com o
       jogador"): com a linha do dia andando, o cartão entra nela — e a
       linha está no balão do líder do nosso bonde (recados3d.js) */
    if(TO.semFeed && ITN && ITN.recados) return escolhaNaLinha(fn, vias, podeFicar, texto);
    const corpo = el('div');
    /* A INVASÃO NO ESTÁDIO EM 3D (dia3d.js): os caminhos da nossa torcida
       até o setor rival — cada um abre a briga por ali —, o simular e o
       ficar no lugar (fn(null)) */
    if(vias && vias.length){
      corpo.appendChild(el('div',{class:'em-construcao', texto:
        _t('A arquibancada ferveu. A {rival} está do outro lado do isolamento da PM: a nossa torcida pode quebrar a grade e invadir, ou ficar no lugar. Simular roda o duelo na hora — as consequências são as mesmas.', {rival:vias[0].nome})}));
      const bs = el('div',{class:'msg-bts'});
      let fechar = null;
      const opcao = (rot, classe, simular, via)=>{
        const bt = el('button',{class:'bt '+classe, html:`<span>${rot}</span>`});
        bt.onclick = ()=>{ if(fechar) fechar(); fn(simular, via); };
        bs.appendChild(bt);
      };
      for(const v of vias)
        opcao(v.via === 'corredor' ? _t('Invadir pelo corredor') : _t('Invadir pela arquibancada'), 'destaque', false, v);
      opcao(_t('Simular a invasão'), 'simular', true, vias[0]);
      opcao(_t('Ficar no lugar'), '', null, null);
      corpo.appendChild(bs);
      /* sem o Fechar do rodapé: fechar sem escolher deixava a partida parada — ficar é uma das escolhas */
      fechar = modal(_t('Invadir o setor deles?'), _t('só a nossa torcida decide'), corpo, null, null, true);
      return fechar;
    }
    corpo.appendChild(el('div',{class:'em-construcao', texto:
      texto || _t('Descer abre a cena e você comanda o bonde. Simular roda o duelo na hora — as consequências são as mesmas.')}));
    const bs = el('div',{class:'msg-bts'});
    let fechar = null;
    const opcao = (rot, classe, simular, dica)=>{
      const bt = el('button',{class:'bt '+classe, html:`<span>${rot}</span>`});
      bt.title = dica;
      bt.onclick = ()=>{ if(fechar) fechar(); fn(simular); };
      bs.appendChild(bt);
    };
    opcao(_t('Descer pra briga'), 'destaque', false);
    opcao(_t('Simular'), 'simular', true);
    /* com o dia na cidade em 3D, a torcida pode ficar no lugar (fn(null)) */
    if(podeFicar) opcao(_t('Ficar no lugar'), '', null);
    corpo.appendChild(bs);
    fechar = modal(_t('Como vai ser'), _t('a briga é a mesma; o comando é que muda'),
                   corpo, null, null, !!podeFicar);
    return fechar;
  }


  function escolhaNaLinha(fn, vias, podeFicar, texto){
    const cx = el('div',{class:'itn-cartao sofrido escolha'});
    const bts = el('div',{class:'bts'});
    const fechar = ()=>cx.remove();
    const opcao = (rot, classe, simular, via)=>{
      const bt = el('button',{class:'itn-bt'+(classe ? ' '+classe : ''), texto:rot});
      if(simular) bt.title = _t('Roda o duelo sem abrir a cena. As consequências são as mesmas.');
      bt.onclick = ()=>{ fechar(); fn(simular, via); };
      bts.appendChild(bt);
    };
    if(vias && vias.length){
      cx.appendChild(el('div',{class:'voz', texto:_t('Invadir o setor deles?')+' · '+_t('só a nossa torcida decide')}));
      cx.appendChild(el('p',{texto:_t('A arquibancada ferveu. A {rival} está do outro lado do isolamento da PM: a nossa torcida pode quebrar a grade e invadir, ou ficar no lugar. Simular roda o duelo na hora — as consequências são as mesmas.', {rival:vias[0].nome})}));
      for(const v of vias)
        opcao(v.via === 'corredor' ? _t('Invadir pelo corredor') : _t('Invadir pela arquibancada'), 'acao', false, v);
      opcao(_t('Simular a invasão'), 'simular', true, vias[0]);
      opcao(_t('Ficar no lugar'), '', null, null);
    } else {
      cx.appendChild(el('div',{class:'voz', texto:_t('Como vai ser')}));
      cx.appendChild(el('p',{texto:texto || _t('Descer abre a cena e você comanda o bonde. Simular roda o duelo na hora — as consequências são as mesmas.')}));
      opcao(_t('Descer pra briga'), 'acao', false);
      opcao(_t('Simular'), 'simular', true);
      if(podeFicar) opcao(_t('Ficar no lugar'), '', null);
    }
    cx.appendChild(bts);
    /* logo embaixo da linha, antes da partida: a pergunta não pode ficar
       escondida no pé do balão */
    ITN.recados.insertBefore(cx, ITN.recados.firstChild);
    requestAnimationFrame(()=>{ try{ cx.scrollIntoView({block:'nearest'}); }catch(_){} });
    return fechar;
  }

  function abrirPalco(op){
    if(!simularProxima) { montarCena(op); return; }
    simularProxima = false;
    TO.diaJogo.simular.rodar(op);
  }

  /* =======================================================
     O PALCO: DE CIMA OU DE PERTO
     Um canvas não troca de contexto, então o 2D e o WebGL são dois
     elementos no mesmo palco. Na cena de cima o canvas WebGL vira a
     camada transparente dos bonecos por cima do 2D (bonecos3.js). Só
     a rua tem versão de perto, e ela abre pela cena `*-3d` de
     dados/cenas.js quando a opção briga3d está ligada.
     ======================================================= */
  /* A HORA DA BRIGA DA LINHA DO DIA (23/12/2026: o ataque das 6 da manhã abria com o relógio em 18:00): a do ponto em que ela
     acontece — a concentração, a pista, os arredores, na ida ou na volta —, ou a da parada, na estrada */
  const PONTO_HORA = {concentracao:-300, pista:-240, arredores:-180, 'arredores-volta':125, 'pista-volta':170};
  const minutosDe = h => { const r = /^(\d\d?):(\d\d)/.exec(h || ''); return r ? +r[1]*60 + +r[2] : null; };
  function horaDaBriga(){
    const w = ITN && ITN.esperando; if(!w) return null;
    const h = minutosDe(ITN.it && ITN.it.hora), volta = w.parada && w.parada.id === 'volta', pt = w.ev && w.ev.ponto;
    const d = PONTO_HORA[volta && PONTO_HORA[pt + '-volta'] != null ? pt + '-volta' : pt];
    const min = h != null && d != null ? h + d : w.parada && typeof w.parada.min === 'number' ? w.parada.min : null;
    return min == null ? null : ((min % 1440) + 1440) % 1440;
  }
  function montarCena(m){
    /* toda cena que não é a de assistir ao jogo é de tela cheia: o palco
       emprestado pro cartão volta antes (10/10/2026) */
    if(!(m.config && m.config.assistir)) pararArquibancada();
    const o = opc(E());
    /* (a pista é cena do Blender, registrada pelo palco 3D: sem ela, a rua de sempre) */
    if(m.config && m.config.local === 'pista' && !(TO.dados.cenas || {}).pista) m.config.local = 'rua';
    const local = String((m.config||{}).local || '');
    if(m.config && m.config.horaIni == null){ const h = horaDaBriga(); if(h != null) m.config.horaIni = h; }
    /* OS ARREDORES DE VERDADE: a briga nos arredores abre nos quarteirões do estádio do mandante, se ele já tem */
    if(m.config && (!local || local === 'arredores') && !m.config.estadioLP){
      const e0 = E(), pj0 = (e0 && e0.proximoJogo) || null;
      const mand = m.config.casaId || (m.dados && m.dados.casaId) || (pj0 ? (pj0.casa ? e0.torcida.clubeId : pj0.advId) : null);
      const adv0 = m.config.foraId || (m.dados && m.dados.foraId) || (pj0 ? (pj0.casa ? pj0.advId : e0.torcida.clubeId) : null);
      const lp0 = mand && estadioLowPolyDe(mand, adv0);
      if(lp0 && (TO.dados.arredoresReais || {})[lp0]) m.config.estadioLP = varianteDoEstadio(TO.dados.arredoresReais, lp0, mand, adv0);
    }
    /* O PALCO NA CIDADE (o jogo 3D, 27/09/2026): a cena que tem lugar na
       praça em 3D — a reunião na sala da sede, a briga na casa de veraneio,
       a emboscada no posto e na estrada — roda o mesmo combate, e quem
       desenha é a cidade (o renderizador que o jogo 3D dá). Sem jogo 3D,
       ou se o palco não sobe, a cena de sempre. */
    /* (o lugar da última briga em 3D — a foto do troféu — é só da cena que montar agora) */
    const P3 = TO.jogo3d && TO.jogo3d.palcoDe ? TO.jogo3d.palcoDe(local, m.config || {}) : null;
    if(P3){
      const c2 = $('djPrincipal'), c3 = $('djPrincipal3d'), sobre = $('djSobre');
      if(c3) c3.hidden = true;
      if(sobre) sobre.hidden = true;
      if(c2) c2.hidden = false;
      const lp = m.config.estadioLP;
      if(P3.local) m.config.local = P3.local;
      m.canvas = c2; m.tres = true; m.renderizador = P3.renderizador;
      m.sobreGL = null; m.bonecos = false;
      TO.diaJogo.ponte.montar(m);
      if(TO.diaJogo.ponte.tres) return;
      m.config.local = local; m.config.estadioLP = lp; m.tres = false; m.renderizador = null;
      if(P3.falhou) P3.falhou();
    }
    /* A CENA QUE SÓ EXISTE EM 3D (a praia e o metrô, 28/12/2026): sem o palco, a de cima não tem foto dela mesma e abria num
       fundo cinza; vale a primeira variação do Blender, que tem a foto e o chão */
    { const D0 = (TO.dados.cenas || {})[local], Da = (TO.dados.cenas || {})[local + '-a'];
      if(D0 && Da && Da.blender && !(TO.dados.cenasFoto || {})[local] && /^bairro-/.test(local)) m.config.local = local + '-a'; }
    /* (a briga da rua livre que não montou na cidade cai na rua da foto) */
    if(local === 'rua-livre'){ m.config.local = 'rua'; return montarCena(m); }
    const em3d = !!o.briga3d && /^rua(-media|-nobre)?$/.test(local)
              && !!(TO.dados.cenas && TO.dados.cenas[local+'-3d']) && !!TO.diaJogo.tres;
    const c2 = $('djPrincipal'), sobre = $('djSobre');
    let c3 = $('djPrincipal3d');
    /* O CONTEXTO DOS BONECOS CAIU E NÃO VOLTOU (02/10/2026): o canvas
       perdido não ganha contexto novo, e toda briga seguinte abria com
       disco. Um canvas novo no lugar dele, e a cena monta os bonecos de novo. */
    const B3 = TO.diaJogo.bonecos3;
    if(c3 && B3 && B3.perdeu && B3.perdeu(c3)){
      const novo = c3.cloneNode(false);
      c3.replaceWith(novo); c3 = novo;
      console.warn('bonecos: canvas novo no lugar do que perdeu o contexto');
    }
    if(c3) c3.hidden = !em3d;
    if(sobre) sobre.hidden = !em3d;
    if(c2) c2.hidden = em3d;
    if(em3d){
      m.config.local = local + '-3d';
      m.canvas = c3; m.sobre = sobre;
    } else {
      m.canvas = c2;
      m.sobreGL = c3; m.bonecos = o.bonecos !== false;
    }
    TO.diaJogo.ponte.montar(m);
    /* sem WebGL a ponte volta pra cena 2D sozinha, no mesmo canvas; só
       a camada de nomes não tem mais o que mostrar */
    if(em3d && !TO.diaJogo.ponte.tres && sobre) sobre.hidden = true;
  }

  /* o resultado da última cena: o itinerário escreve o saldo dela no
     cartão da parada que a abriu */
  let ultimoResultado = null;

  function fecharDiaDeJogo(res, enc, acao){
    ultimoResultado = res;
    TO.estado.bloquear(false);
    /* bomba jogada é bomba que não volta pro estoque (GDD §9.1) */
    const e = E();
    /* O RESUMO DA NOITE LÊ A DIFERENÇA (pedido do dono, 08/09/2026): o
       que a briga mudou em relação, moral, prestígio e caixa é medido
       aqui, antes e depois dos fechamentos — vale pra toda cena, seja
       qual for o caminho que aplicou o efeito. */
    const rivalIdCtx = (acao && acao.alvo && acao.alvo.torcidaId) ||
                       (enc && ((enc.a && enc.a.nossa ? enc.b : enc.a) || {}).torcida) || null;
    const foto = {dinheiro: e.dinheiro, moral: e.indicadores.moral,
                  prestigio: e.indicadores.prestigio,
                  relacao: rivalIdCtx ? TO.relacoes.nivel(e, rivalIdCtx) : null};
    e.estoque = e.estoque || {bombas:0};
    e.estoque.bombas = Math.max(0, e.estoque.bombas - (res.bombasUsadas||0));
    /* bomba deles também sai de estoque (decisão do dono, 18/08/2026):
       o que o rival jogou na cena é descontado do paiol da torcida no
       mundo — elas repõem comprando, como o jogador */
    {
      const meuL = res.nossoLado || 'mandante';
      const outroL = meuL === 'mandante' ? 'visitante' : 'mandante';
      const usadas = (res.armas && res.armas[outroL] && res.armas[outroL].bomba) || 0;
      const rivalId = (acao && acao.alvo && acao.alvo.torcidaId) ||
                      (enc && enc.b && enc.b.torcida) || null;
      const t = rivalId && (e.mundoTorcidas || {})[rivalId];
      if(t && t.bombas != null && usadas > 0)
        t.bombas = Math.max(0, t.bombas - usadas);
    }
    /* TODO OCORRIDO MEXE NO PRESTÍGIO (ordem do dono, 27/08/2026): em
       briga pequena ou parelha a conta de caídos arredondava pra 0 e a
       mensagem saía sem crédito nenhum — foi o que ele viu no save do
       América, num encontro nos arredores do estádio. Vitória agora
       vale no mínimo +1 na régua de 0 a 100, derrota no mínimo −1. A
       pressão no CT fica fora (não é confronto de torcida), e treta e
       arquibancada zeram logo abaixo porque têm tabela própria. */
    /* O SINAL É O DO RESULTADO (varredura de 10/10/2026): o vencedor da
       cena sai de quem ficou de pé ou chegou no objetivo, e a conta de
       caídos podia sair do outro lado — ataque bem-sucedido custando
       prestígio. Vitória vale no mínimo +1, derrota no máximo −1. */
    if(!(acao && acao.acao === 'pressionar'))
      res.prestigio = res.empatou ? 0 : res.ganhamos ? Math.max(1, res.prestigio || 0)
                                   : Math.min(-1, res.prestigio || 0);
    /* na TRETA o prestígio é a conta do dono e só ela: +1 pro ganhador,
       −1 pro perdedor (fecharTreta). O prestígio genérico da noite não
       soma por cima. */
    if(acao && acao.acao === 'bairro'){ res.prestigio = 0; res.moralTorcida = 0; }
    /* na arquibancada a conta é SÓ a tabela do dono (19/08/2026):
       nem o prestígio da noite nem a moral genérica entram por cima */
    if(acao && acao.acao === 'estadio'){ res.prestigio = 0; res.moralTorcida = 0; }
    /* a briga da rua livre é pequena (o presidente e uns quatro): a moral
       da noite vale a metade (07/10/2026) */
    if(acao && acao.acao === 'livre') res.moralTorcida = Math.round((res.moralTorcida || 0) * 5) / 10;
    /* O TAMANHO DO BONDE PESA NO PRESTÍGIO (decisão do autor): vitória
       em menor número vale mais, vitória esmagando em maior número
       vale menos. O fator é a razão entre os efetivos de abertura,
       preso entre 0,5× e 2×. */
    /* a fuga já sai medida pela diferença de efetivo (prestigioDaFuga,
       de 1 a 6): o fator de novo encolhia tudo pela metade */
    if(res.prestigio > 0 && res.efetivo && !res.correram){
      const meu = res.nossoLado || 'mandante';
      const outroL = meu === 'mandante' ? 'visitante' : 'mandante';
      const nossos = res.efetivo[meu] || 0, deles = res.efetivo[outroL] || 0;
      if(nossos > 0 && deles > 0)
        res.prestigio = U.limitar(Math.max(1, Math.round(
          res.prestigio * U.limitar(deles/nossos, 0.5, 2))), 1, 10);
    }
    /* NA ESCOLTA o prestígio da noite é do aliado atacado, não nosso
       (decisão do dono, 17/08/2026): a briga era dele, nós só fomos
       junto. O ganho vira relação melhor e um aliado mais respeitado. */
    if(enc && enc.escoltaAliado && res.prestigio){
      TO.relacoes.mover(e, enc.escoltaAliado, 'prestigio', res.prestigio/5);
      res.prestigio = 0;
    }
    /* a aliada agradece a escolta (mensagens entre torcidas, 08/09/2026) */
    if(enc && enc.escoltaAliado && TO.feed.mensagemDe){
      const P = {nome:(TO.mundo.torcida(enc.escoltaAliado)||{}).nome || '', nossa:e.torcida.nome};
      TO.feed.mensagemDe(e, enc.escoltaAliado, res.ganhamos
        ? _t('A {nome} agradece à {nossa}: voltamos inteiros pra casa porque o bonde de vocês estava com a gente no portão. Isso a gente não esquece!', P)
        : _t('Apanhamos juntos, mas a {nossa} desceu com a gente. Irmão é quem aparece na hora ruim. Valeu, {nossa}!', P),
        'agradecimento');
    }
    const resumo = TO.membros.aplicarResultadoDaNoite(e, res);
    /* (a ação da PM na cena vai junto da briga que for registrada agora) */
    e.pmDaCena = res.pm || null;
    if(enc){
      /* o encontro da rua também é briga: o registro (e a mensagem de
         resultado) sai daqui, pela mesma porta das outras */
      TO.acoes.fecharBrigaDeRua(e, enc, res);
      encontroAberto = null;
    }
    const fecho = acao ? TO.acoes.fecharCena(e, acao, res) : null;
    delete e.pmDaCena;
    /* O RITMO DA NOTÍCIA É SEMPRE 1,5s (correção do dono, 24/08/2026).
       Aqui a fila inteira era esvaziada de uma vez pra o resultado da
       briga não esperar o próximo tique — e o que caía junto com ele
       (o jornal da rodada, a treta das IAs, o recado do diretor)
       aparecia todo no mesmo instante. Na briga jogada isso passava
       despercebido, porque a cena leva 1,4s pra assentar; no duelo
       simulado, que abre o relatório na hora, virava rajada. Agora sai
       UMA — a da briga, que acabou de ser escrita — e o relógio entrega
       o resto no compasso de sempre. */
    if(TO.feed.pendentes(e) > 0 && !TO.feed.travado(e)) TO.feed.dropar(e);
    /* fechada a briga, o tempo volta a correr de onde parou */
    soltarTudo('cena');
    /* a cena leva 1,4s pra assentar antes do relatório; a simulada
       não tem o que assentar, e esperar seria tela preta à toa */
    /* O RIVAL É A TORCIDA, NÃO O ENDEREÇO (correção do dono, 08/09/2026):
       o alvo do ataque chama "Bar da Falange Coral" e guarda a dona em
       `deQuem`; o relatório dizia "Relação com a Bar da Falange Coral" */
    const nomeDaTorcida = (id, fallback) =>
      ((id && TO.mundo.torcida(id)) || {}).nome || fallback;
    const rivalCtx = (acao && acao.alvo)
                   ? {id: acao.alvo.torcidaId,
                      nome: acao.alvo.deQuem || nomeDaTorcida(acao.alvo.torcidaId, acao.alvo.nome)}
                   : enc ? (()=>{ const d = (enc.a && enc.a.nossa) ? enc.b : enc.a;
                                 return d ? {id: d.torcida, nome: nomeDaTorcida(d.torcida, d.nome)} : null; })()
                   : null;
    /* a faixa tomada muda de dono e mexe no prestígio (dono, 09/09/2026) */
    /* (o encontro da rua também: na praça e no bar a faixa vai pra cena,
       e a tomada mostrava "+5 pra nós" sem mudar de dono nem mexer em
       nada — varredura de 10/10/2026) */
    if(res && (fecho || enc) && TO.acoes.aplicarFaixa)
      for(const fx of (res.faixas || (res.faixa ? [res.faixa] : [])))
        if(fx && fx.tomada) TO.acoes.aplicarFaixa(e, res, fecho || {linhas:[]}, rivalIdCtx, fx);
    const cenaDaLuta = (acao && acao.alvo && (acao.alvo.cena || acao.alvo.local)) || (acao && acao.cena) ||
            (acao && acao.alvo && acao.alvo.tipo) || (enc && enc.local) || '';
    /* A RELAÇÃO COM O CLUBE SENTE A BRIGA EM DIA DE JOGO (pedido do
       dono, 18/09/2026): só nos arredores do estádio (`enc.local`, a
       rua de antes e depois do jogo) e na arquibancada (`acao.acao
       === 'estadio'`) — bar, sede e treta não são a arena do clube e
       ficam de fora. Casa ou fora sai do jogo de HOJE; sem jogo nosso
       hoje, ou na investida em jogo dos outros, o clube não tem nada
       com isso. */
    if(TO.relacaoClube){
      const tipoLuta = cenaDaLuta === 'arredores' ? 'arredores'
                      : (acao && acao.acao === 'estadio') ? 'arquibancada' : null;
      const jHoje = (TO.itinerario && TO.itinerario.jogoDeHoje(e)) ||
        (e.proximoJogo && e.proximoJogo.dia === e.data.dia ? e.proximoJogo : null);
      if(tipoLuta && jHoje && !(enc && enc.outroJogo))
        TO.relacaoClube.pontosPorBriga(e, tipoLuta, !!jHoje.casa);
    }
    const ctxRelatorio = {
      rival: rivalCtx,
      cena: cenaDaLuta,
      atacamos: !!(acao && acao.acao === 'atacar') || !!(enc && !enc.sofrido),
      delta: {
        dinheiro: Math.round(e.dinheiro - foto.dinheiro),
        moral: Math.round((e.indicadores.moral - foto.moral)*5*10)/10,
        prestigio: Math.round((e.indicadores.prestigio - foto.prestigio)*5*10)/10,
        relacao: foto.relacao == null ? null
               : Math.round((TO.relacoes.nivel(e, rivalIdCtx) - foto.relacao)*10)/10
      }
    };
    setTimeout(()=>{
      TO.diaJogo.ponte.parar();
      $('telaDiaJogo').classList.add('oculto');
      document.body.classList.remove('em-cena');
      mostrarRelatorio(res, resumo, fecho, ctxRelatorio);
    }, res.simulada ? 0 : 1400 / (TO.diaJogo.ponte.velocidade || 1));
  }

  /* =======================================================
     A BRIGA DO TUTORIAL (ordem do dono, 02/09/2026): a MESMA cena
     do jogo — joystick, botões, pedra e bomba —, 5×5 na praça,
     contra o nosso pior desafeto. SIMULADA de verdade: o fecho
     descarta o resultado — nem ferido, nem preso, nem bomba do
     estoque, nem prestígio. As bombas da cena são cortesia da casa.
     ======================================================= */
  function abrirBrigaDoTutorial(aoFechar){
    const e = E();
    const fila = TO.membros.aptosParaOEstadio(e)
      .sort((a,b)=>(b.forca+b.defesa)-(a.forca+a.defesa)).slice(0, 5);
    const cores = TO.mundo.coresDaTorcida(e.torcida);
    const bondes = [{lado:'mandante', n:5, nossa:true, nome:e.torcida.nome,
                     cor:cores.cor, cor2:cores.cor2, cor3:cores.cor3,
                     sigla:TO.mundo.siglaTorcida(e.torcida)}];
    const rivalId = Object.entries(e.relacoes||{})
      .sort((a,b)=>a[1]-b[1]).map(([id])=>id)
      .find(id=>TO.mundo.torcida(id)) || null;
    const o = rivalId ? TO.mundo.torcida(rivalId) : null;
    const cR = o ? TO.mundo.coresDaTorcida(o) : null;
    /* o rival também desce como BONDE: é o que garante o 5×5 exato —
       pelo efetivoRival a cena arredonda por spawn e 5 virava 6 */
    bondes.push({lado:'visitante', n:5, nossa:false,
                 nome: o ? o.nome : _t('A rival'),
                 cor: cR ? cR.cor : '#1d4f8a',
                 cor2: cR ? cR.cor2 : '#e8e8e8',
                 cor3: cR ? cR.cor3 : null,
                 sigla: o ? TO.mundo.siglaTorcida(o) : 'RIV',
                 perfil: perfilDe(rivalId)});
    $('telaDiaJogo').classList.remove('oculto');
    document.body.classList.add('em-cena');
    TO.estado.bloquear(true);
    pararTudo('cena');
    simularProxima = false;
    abrirPalco({
      canvas: $('djPrincipal'),
      config: { escalacao: fila, intencao:'atacar', bondes,
                bombas: 3, efetivoRival: 5, local:'praca',
                /* (o jogo 3D monta o 5 × 5 na praça do nosso bairro, não numa caminhada) */
                tutorial: true, rivalId,
                rival: o ? {nome:o.nome, cor:cR.cor, cor2:cR.cor2, cor3:cR.cor3}
                         : {nome:_t('A rival'), cor:'#1d4f8a', cor2:'#e8e8e8', cor3:null},
                perfilRival: perfilDe(rivalId) },
      aoTerminar: res => {
        TO.estado.bloquear(false);
        soltarTudo('cena');
        TO.diaJogo.ponte.parar();
        $('telaDiaJogo').classList.add('oculto');
        document.body.classList.remove('em-cena');
        if(aoFechar) aoFechar(res || {});
      }
    });
  }

  /* =======================================================
     A BRIGA DA RUA LIVRE (o jogo 3D, 07/10/2026; o dono: "explorar o
     mapa do jogo e executar ações de maneira livre como bater em
     rivais"): o presidente e o bonde dele contra quem a rua livre achou
     (ferramentas/planta_html/rua3d.js) — a roda da rival, os três que
     panfletam, quem veio atrapalhar. Os dois lados descem como bonde, com
     o número exato de cada um (a régua da briga do tutorial). `o`: {
     rivalId, deles, escalacao (o nosso lado, o presidente primeiro),
     ruaLivre (os dois pontos e o bairro: briga_lugar.js), alvo (o que o
     fecho lê: bairro, panfleto, contraNos…) }
     ======================================================= */
  function abrirBrigaLivre(o){
    const e = E();
    if(!e || !o || !o.rivalId || !(o.escalacao || []).length) return false;
    const T = TO.mundo.torcida(o.rivalId);
    const cR = T ? TO.mundo.coresDaTorcida(T) : {cor:'#1d4f8a', cor2:'#e8e8e8', cor3:null};
    const cores = TO.mundo.coresDaTorcida(e.torcida);
    const fila = o.escalacao.slice();
    const deles = Math.max(1, Math.round(o.deles || 3));
    const bondes = [
      {lado:'mandante', n:fila.length, nossa:true, nome:e.torcida.nome, cor:cores.cor, cor2:cores.cor2, cor3:cores.cor3,
       sigla:TO.mundo.siglaTorcida(e.torcida)},
      {lado:'visitante', n:deles, nossa:false, nome: T ? T.nome : _t('A rival'), cor:cR.cor, cor2:cR.cor2, cor3:cR.cor3,
       sigla: T ? TO.mundo.siglaTorcida(T) : 'RIV', perfil:perfilDe(o.rivalId)}
    ];
    $('telaDiaJogo').classList.remove('oculto');
    document.body.classList.add('em-cena');
    TO.estado.bloquear(true);
    pararTudo('cena');
    simularProxima = !!o.simular;
    const acao = {acao:'livre', alvo:Object.assign({torcidaId:o.rivalId, nome: T ? T.nome : '', nossos:fila.length, deles,
                                                   cidade:e.torcida.mapa}, o.alvo || {})};
    abrirPalco({
      canvas: $('djPrincipal'),
      config: { escalacao: fila, intencao:'atacar', bondes, bombas:0, efetivoRival:deles, local:'rua-livre',
                rivalId:o.rivalId, faixaDefensor:null, ruaLivre:o.ruaLivre, bote:o.bote || null,
                rival:{nome: T ? T.nome : _t('A rival'), cor:cR.cor, cor2:cR.cor2, cor3:cR.cor3},
                perfilRival:perfilDe(o.rivalId) },
      aoTerminar: res => fecharDiaDeJogo(res, null, acao)
    });
    /* QUEM VEIO PRA CIMA JÁ VEM (o dono, 07/10/2026: a defesa da nossa roda
       "abriu rápido sem spawnar os rivais e logo deu vitória pra gente"):
       sem ordem, o bonde deles ia embora pela saída dele. Na briga em que
       eles atacam (a nossa roda, a nossa panfletagem, quem veio atrapalhar),
       o bonde deles sai caçando o nosso, como na treta marcada */
    const J = TO.diaJogo.ponte.J;
    if(J && o.ruaLivre && o.ruaLivre.nosAtacamos === false){
      const alvoDeles = [...new Set(J.discos.filter(x=>x.doJogador).map(x=>x.spawn))][0] || null;
      for(const s2 of [...new Set(J.discos.filter(x=>!x.doJogador).map(x=>x.spawn))])
        J.bondes[s2] = Object.assign(J.bondes[s2] || {id:s2}, {humor:'atacar', agirEm:0, alvo:alvoDeles});
      for(const d2 of J.discos) if(!d2.doJogador){ d2.guarda = false; d2.daCasa = false; }
      J.acordou = true;
      J.paz = false;
      J.nosAtacamos = false;
    }
    return true;
  }

  /* =======================================================
     AÇÃO QUE VIRA CENA (GDD §4.1)
     Atacar bar ou sede, assaltar comércio e pressionar o clube
     abrem a mesma tela do dia de jogo, num cenário próprio.
     ======================================================= */
  function abrirAcaoEmCena(cena, efetivo){
    const e = E();
    /* A DESCIDA DA FILIAL ABRE CENA (ordem do dono, 31/08/2026): quando
       a ação manda escalação própria — o núcleo da sub-sede — é ela que
       desce, não os aptos da cidade-sede. */
    const fila = (cena.escalacao && cena.escalacao.length
        ? cena.escalacao.slice()
        : TO.membros.aptosParaOEstadio(e))
      .sort((a,b)=>(b.forca+b.defesa)-(a.forca+a.defesa));
    /* QUANTOS VÃO — a mesma correção da briga de rua, aqui também.
       Assalto é serviço de meia dúzia e continua sendo doze. Investida
       é a turma que estiver de pé, ou o bonde que o mapa mandou. O 34
       segue valendo pra FICHA: nome, força, defesa e consequência de
       ferido ou preso depois. O resto é povão. */
    let n = Math.max(2, Math.round(efetivo || fila.length));
    /* teto do dono (18/08/2026): atacando bar, no máximo 60 na cena */
    if(cena.acao === 'atacar' && cena.alvo && cena.alvo.tipo === 'bar')
      n = Math.min(n, 60);
    /* a ficha vai inteira: cada disco nosso é um membro de verdade */
    const aptos = fila.slice(0, n);
    /* só o NOSSO lado vem como bonde: quem defende continua se
       espalhando pelos pontos que a cena declarou — no bar são a porta e
       o fundo do salão, e juntar os dois num canto só mudaria a planta
       da cena, não o efetivo dela */
    /* a cena de ação também é a nossa torcida na tela: as duas cores dela
       vêm do mesmo lugar que as do mapa */
    const cores = TO.mundo.coresDaTorcida(e.torcida);
    const bondes = [{lado:'mandante', n, nossa:true, nome:e.torcida.nome,
                     cor: cores.cor, cor2: cores.cor2, cor3: cores.cor3,
                     sigla: TO.mundo.siglaTorcida(e.torcida)}];
    $('telaDiaJogo').classList.remove('oculto');
    document.body.classList.add('em-cena');
    TO.estado.bloquear(true);
    pararTudo('cena');
    const p = TO.planejamento.plano(e);
    /* a identidade do rival: o bar é DA torcida, não uma torcida —
       as cores e o nome dos defensores são da dona (correção do dono,
       18/08/2026) */
    const donoAlvo = cena.alvo && cena.alvo.torcidaId
      ? TO.mundo.torcida(cena.alvo.torcidaId) : null;
    const cDono = donoAlvo ? TO.mundo.coresDaTorcida(donoAlvo) : null;
    /* QUEM DEFENDE SEMPRE TEM DONO (pedido do dono, 20/08/2026: o
       mesmo padrão de disco em todas as cenas). No bar quem defende é
       a torcida dona dele e as cores vêm dela. No CT não existe
       torcida do outro lado — são os seguranças do clube —, e sem
       ninguém pra vestir o disco ele caía na cor genérica do LADO:
       vermelho ou azul, cor de time nenhum, e a cena do CT era a
       única com disco que não era de ninguém. Agora eles têm farda:
       chumbo com a faixa do colete, que não é cor de torcida nenhuma
       e por isso nunca se confunde com a nossa. */
    const SEGURANCA = {nome:_t('Segurança'), cor:'#3a3d42', cor2:'#e8c33a', cor3:null};
    abrirPalco({
      canvas: $('djPrincipal'),
      config: { escalacao: aptos, intencao:'atacar', bondes,
                bombas: p.bombas,
                efetivoRival: cena.efetivoRival, local: cena.cena,
                /* na casa de piscina a zona deles são os mais fortes
                   daquela zona (régua do dono, 22/09/2026) */
                fichasRival: fichasDaZonaDeles(cena.alvo, cena.efetivoRival),
                /* a faixa: quem é atacado expõe — aqui, eles */
                faixaDefensor:'eles', rivalId: cena.alvo && cena.alvo.torcidaId,
                /* o que se ataca (o jogo 3D monta o bar, a sede e a reunião deles no mapa) */
                alvoTipo: cena.alvo && cena.alvo.tipo,
                /* o bairro e a zona do alvo (o jogo 3D acha a praça da reunião por eles) */
                bairro: (cena.alvo && cena.alvo.bairro) || '', zona: (cena.alvo && cena.alvo.zona) || null,
                /* a praça da ação, quando não é a nossa (a sub-sede de fora) */
                foraDeCasa: cena.foraDeCasa || null,
                /* na subsede deles, a faixa da subsede ("BAMOR RECIFE") */
                faixaSub: cena.cena === 'subsede' && cena.alvo && cena.alvo.subsedeCidade
                  ? {torcidaId:cena.alvo.torcidaId, cidade:cena.alvo.subsedeCidade, cidadeNome:cena.alvo.bairro,
                     tem: TO.patrimonio.temFaixaDaSubsede(TO.estado.E, TO.patrimonio.filialDe(TO.estado.E, cena.alvo.torcidaId, cena.alvo.subsedeCidade))}
                  : null,
                rival: (donoAlvo && cDono.cor) ? {nome:donoAlvo.nome,
                  cor:cDono.cor, cor2:cDono.cor2, cor3:cDono.cor3} : SEGURANCA,
                perfilRival: cena.alvo && cena.alvo.tipo === 'subsede'
                  ? perfilDaSubsede(cena.alvo.torcidaId, cena.efetivoRival)
                  : perfilDe(cena.alvo && cena.alvo.torcidaId) },
      aoTerminar: res => fecharDiaDeJogo(res, null, cena)
    });
  }

  /* =======================================================
     ELES VIERAM PRA CIMA DO NOSSO BAR

     A cena é a MESMA do ataque ao bar deles, com os papéis trocados.
     Lá a gente desce a transversal e eles nascem no salão, de guarda,
     com o balcão como objetivo nosso e o gatilho na calçada da frente.
     Aqui basta dizer que o bonde NOSSO é o do lado `visitante` — o dos
     spawns com `guarda:true`, dentro do salão — e o deles é o do lado
     `mandante`, que desce a rua. O comportamento de guarda, o despertar
     por zona e a linha de visão pela porta já estão prontos: não há
     cenário novo, há papel trocado.

     A EMBOSCADA NA ESTRADA usa a mesma função, com dois desvios. O
     CENÁRIO É EMPRESTADO: ela abre a rua de classe baixa (`rua`) porque
     cena própria de rodovia não existe — e isto está escrito aqui de
     propósito, porque cenário emprestado sem nota vira, seis meses
     depois, "por que a emboscada na BR abre uma rua de periferia?". E o
     nosso efetivo é QUEM EMBARCOU NA CARAVANA, não um quarto da torcida:
     quem ficou na cidade não está na estrada pra apanhar.

     Quem cobra é o fecho da cena, uma vez só: `ataquesContraNos` já não
     lançou dinheiro nem feriu ninguém para o alvo que tem cena. */
  /* QUANTOS DE CADA LADO no ataque que a gente sofre (a conta de
     `abrirAtaqueAoBar`, separada pra a caçada da ida jogada, dia3d.js,
     sair na rua com a mesma turma que a cena vai ter) */
  function efetivoDoAtaque(atq){
    const e = E();
    const o = TO.mundo.torcida(atq.torcida);
    const naEstrada = atq.alvo === 'emboscada';
    /* O EFETIVO É O REAL DE CADA LADO, E ELES SÃO DIFERENTES.
       Aqui estava o bug que já foi consertado uma vez na briga de rua e
       tinha voltado por esta porta: `Math.min(aptos.length, ...)`
       amarrava o nosso bonde ao tamanho da ESCALAÇÃO, que é cortada em
       34 porque 34 é quanta gente tem FICHA — nome, força, defesa e
       consequência depois. Com 250 membros a cena abria 34 contra 18
       quando o certo eram 62 contra 18.

       Escalação e efetivo são duas coisas: `escalacao` é quem tem ficha,
       `bondes[].n` é quanta gente está lá. Nada é reequilibrado na
       abertura: se eles vieram com mais, a cena começa com mais deles. */
    /* A NOSSA SUBSEDE (11/10/2026): quem defende é o núcleo de lá —
       os membros da filial daquela cidade, inteiros, e mais ninguém */
    const naSubsede = atq.alvo === 'subsede';
    const fila = (naSubsede ? TO.membros.aptosDaFilial(e, atq.cidadeFilial) : TO.membros.aptosParaOEstadio(e))
      .sort((a,b)=>(b.forca+b.defesa)-(a.forca+a.defesa));
    /* na estrada vai quem embarcou; no bar, um quarto da turma de pé;
       na concentração e na pista, o bonde inteiro do dia de jogo */
    const est = naEstrada ? TO.planejamento.estimativaCaravana(e) : null;
    const noDiaDeJogo = atq.alvo === 'concentracao' || atq.alvo === 'pista';
    /* A RESENHA NA CASA DE PISCINA (dono, 21/09/2026): quem está lá é
       a zona — um quarto da turma de pé, até 20 —, e é ela que
       defende; eles vêm com a zona deles, na mesma régua */
    /* (a reunião da zona na praça, 01/10/2026: a mesma régua da zona) */
    const naCasa = atq.alvo === 'casa' || atq.alvo === 'reuniao';
    const bondeZona = naCasa ? TO.acoes.bondeDaZona(e, atq.zona) : null;
    /* teto do dono (18/08/2026): defesa do NOSSO bar bota no máximo
       40 no salão; o atacante traz no máximo 60 (cap logo abaixo) */
    const noBar = !naEstrada && !noDiaDeJogo && !naCasa && !naSubsede;
    let nossos = naSubsede ? Math.max(2, fila.length) : naEstrada
      ? Math.max(2, (est && est.vao) || Math.round(fila.length * 0.25))
      : noDiaDeJogo ? Math.max(2, fila.length)
      : naCasa ? Math.max(2, bondeZona.length)
      : Math.max(2, Math.round(fila.length * 0.25));
    if(noBar) nossos = Math.min(nossos, 40);
    /* na linha do dia, quem briga é o que SOBROU da caravana */
    nossos = tetoNossoItn(nossos);
    /* O NÚCLEO DE UMA SUBSEDE NÃO PEGA A CARAVANA INTEIRA (dono, 11/10/2026:
       "algumas cenas do itinerário de ataque de subsede estão gerando
       quantidades desproporcionais" — 20 da subsede contra 300 nossos):
       quem eles fecham é o ônibus/o grupo que estava ali, e o resto nem
       chega na briga — no máximo 1,3 vez o núcleo deles */
    if(atq.filial && atq.efetivo) nossos = Math.max(2, Math.min(nossos, Math.round(atq.efetivo * 1.3)));
    /* QUEM VEM ATACAR TRAZ A TURMA QUE O SERVIÇO PEDE. Os 30% fixos
       criavam a cena-farsa: atacante grande o bastante pra passar no
       filtro de geração ainda chegava com um terço do nosso bonde e
       corria por minoria na largada. Agora ele traz no mínimo os 30%
       de sempre, sobe até ~90% do nosso efetivo na cena se tiver gente,
       e nunca mais de 70% da torcida dele. Atacante gigante segue
       vindo com muito mais que a gente. */
    const membrosDeles = TO.acoes.efetivoDePe(e, o || {}) || 40;
    let deles = Math.max(4, Math.max(
      Math.round(membrosDeles * 0.30),
      Math.min(Math.round(membrosDeles * 0.70), Math.round(nossos * 0.9))));
    if(noBar) deles = Math.min(deles, 60);
    /* A SUBSEDE ATACA COM O NÚCLEO DELA (correção do dono, 17/09/2026):
       a conta acima olhava a torcida inteira — a Terror Bicolor com 8
       na subsede de Fortaleza descia com 41. Quem vem é o núcleo de lá,
       inteiro, e mais ninguém. */
    if(atq.filial) deles = Math.max(4, Math.round(atq.efetivo || 4));
    /* a torcida da praça que desce na nossa subsede traz o bonde que o
       serviço pede: até uma vez e meia o núcleo, nunca mais de 40 */
    else if(naSubsede) deles = Math.max(4, Math.min(40, Math.max(6, Math.round(nossos * U.entre(0.9, 1.5))), Math.round(membrosDeles * 0.5)));
    if(naCasa) deles = TO.acoes.efetivoDaZona(e, o || {});
    /* e o ferido deles da briga anterior também não desce do carro */
    deles = descontoItn(atq.torcida, deles);
    /* NINGUÉM ATACA PRA CORRER NA LARGADA (dono, 18/11/2026: "Quando uma torcida com menor efetivo quer atacar a maior, já
       abre a cena com 'Eles Correram'. Não tem sentido existir cena assim"). O lado da IA com 40% ou menos de pé corre
       (`MINORIA`), então quem ataca chega com pelo menos 55% do nosso bonde na cena: traz mais gente se tiver (até 80% da
       torcida dele), e se não tiver, o bote pega só a parte nossa que estava ali — o resto do bonde nem chegou a tempo. */
    const PISO_ATAQUE = 0.55;
    if(deles < nossos * PISO_ATAQUE){
      if(!atq.filial && !naCasa) deles = Math.max(deles, Math.min(Math.ceil(nossos * PISO_ATAQUE), Math.round(membrosDeles * 0.8)));
      if(deles < nossos * PISO_ATAQUE) nossos = Math.max(2, Math.floor(deles / PISO_ATAQUE));
    }
    /* (o `naSubsede` vai junto: `abrirAtaqueAoBar` lê ele pra faixa da subsede — sem ele a cena do ataque quebrava ao abrir, 13/11/2026) */
    return {o, naEstrada, est, naCasa, naSubsede, bondeZona, fila, nossos, deles};
  }
  function abrirAtaqueAoBar(atq){
    const e = E();
    const {o, naEstrada, est, naCasa, naSubsede, bondeZona, fila, nossos, deles} = efetivoDoAtaque(atq);
    const c1 = TO.mundo.coresDaTorcida(e.torcida);
    const c2 = TO.mundo.coresDaTorcida(o || {});
    /* NÓS SOMOS SEMPRE O LADO ATACADO — e nas duas cenas o atacado é o
       `visitante`. No bar é o bonde do salão, com o balcão atrás; na
       estrada é quem está no ônibus, no meio da tela, com eles descendo
       pelas duas pontas.

       A inversão que havia aqui (`naEstrada ? 'mandante'`) é de quando a
       emboscada tomava emprestada a rua de periferia, onde `mandante`
       era o lado de casa. Com as cenas de emboscada do dono (posto e
       estrada, 19/08/2026) os papéis estão desenhados no chão: os
       spawns dizem "ELES, PELA PISTA" nas pontas e "NÓS, NO ÔNIBUS" no
       meio. Com a inversão ligada, nós nascíamos numa ponta (a deles) e
       eles nasciam em cima do ônibus (o nosso) — medido: 38 nossos em
       'ELES, DE UM LADO' e 14 deles em 'NÓS, NO ÔNIBUS'. */
    const nosso  = 'visitante';
    const outro  = 'mandante';
    const aptos = naCasa ? bondeZona.slice(0, nossos) : fila.slice(0, nossos);
    const bondes = [
      {lado:nosso, n:nossos, nossa:true, nome:e.torcida.nome, id:e.torcida.id,
       cor:c1.cor, cor2:c1.cor2, cor3:c1.cor3,
       sigla:TO.mundo.siglaTorcida(e.torcida)},
      {lado:outro, n:deles, nossa:false, id:atq.torcida || null,
       nome:(atq.filial && atq.nome) || (o&&o.nome) || _t('Rival'),
       cor:c2.cor, cor2:c2.cor2, cor3:c2.cor3,
       sigla:o?TO.mundo.siglaTorcida(o):'RIV',
       perfil: atq.filial ? perfilDaSubsede(atq.torcida, deles) : perfilDe(atq.torcida)}
    ];
    { const esc = bondeDaEscoltaItn(nosso); if(esc) bondes.push(esc); }
    atq.resolvido = true;
    $('telaDiaJogo').classList.remove('oculto');
    document.body.classList.add('em-cena');
    TO.estado.bloquear(true);
    pararTudo('cena');
    const p = TO.planejamento.plano(e);
    abrirPalco({
      canvas: $('djPrincipal'),
      config: { escalacao: aptos, intencao:'atacar', paz:false, bombas:p.bombas,
                efetivoRival: deles, local: atq.cena || 'bar', bondes,
                /* a faixa: quem é atacado expõe — aqui, a gente */
                faixaDefensor:'nos', rivalId: atq.torcida, alvoTipo: atq.alvo || 'bar',
                /* o bairro e a zona atacados (o jogo 3D acha a praça da nossa reunião por eles) */
                bairro: atq.bairro || '', zona: atq.zona || null,
                /* a praça do ataque, quando não é a nossa (o jogo fora) */
                foraDeCasa: atq.mapa && atq.mapa !== e.torcida.mapa ? atq.mapa : null,
                /* na nossa subsede, a faixa dela ("TUF RECIFE", 11/10/2026) */
                faixaSub: naSubsede ? {torcidaId:e.torcida.id, cidade:atq.cidadeFilial, cidadeNome:atq.cidadeNome,
                  tem: TO.patrimonio.temFaixaDaSubsede(e, TO.patrimonio.filialDe(e, e.torcida.id, atq.cidadeFilial))} : null,
                fichasRival: naCasa ? fichasDaZonaDeles({tipo:'casa', torcidaId:atq.torcida, zona:atq.zona}, deles) : null },
      aoTerminar: res => fecharDiaDeJogo(res, null,
        {acao:'defender', alvo:{tipo:atq.alvo || 'bar', torcidaId:atq.torcida, cobranca: !!atq.cobranca,
                                cena: atq.cena || 'bar', zona: atq.zona || null, mapa: atq.mapa || null,
                                bairro: atq.bairro || '', chave: atq.chave || null,
                                estadio: atq.estadio || null,
                                nome:(o&&o.nome)||_t('Rival'),
                                nossos, rateio: est && est.rateio,
                                efetivo:(o&&o.membros)||40}})
    });
    /* (quem começou foram eles: vêm mesmo com menos gente — `comecoDaBriga`) */
    if(TO.diaJogo.ponte.J) TO.diaJogo.ponte.J.nosAtacamos = false;
  }

  /* o alvo é escolhido antes de sair: a lista vem da própria ação */
  function escolherAlvo(a, aoIr){
    const e = E();
    const lista = a.alvos ? a.alvos(e) : [];
    if(!lista.length){ aoIr(null); return; }
    const corpo = el('div');
    corpo.appendChild(el('div',{class:'linha-dado', html:
      `<span class="fraco">${a.id === 'assalto'
        ? _t('Quanto maior o prêmio, mais segurança na porta.')
        : a.id === 'social-bairro' ? _t('Onde a barra rende mais: o bairro sem dona e o de dona fraca.')
        : _t('O clima com cada um pesa: quem já está quente reage pior.')}</span>`}));
    /* a praça tem seis joalherias: mostrar as seis é lista inútil. Duas de
       cada tipo já dá escolha de bairro sem virar catálogo. */
    const teto = a.id === 'assalto' ? 2 : 99, vistos = {};
    const curta = lista.filter(x=>{
      vistos[x.tipo] = (vistos[x.tipo]||0) + 1;
      return vistos[x.tipo] <= teto;
    }).slice(0, 8);
    let fechar = null;
    for(const alvo of curta){
      const b = el('button',{class:'acao-linha'});
      const dir = a.id === 'assalto'
        ? _t('{bairro} · {de} a {ate} · {n} na segurança', {bairro:alvo.bairro,
            de:U.dinheiro(alvo.rende[0]), ate:U.dinheiro(alvo.rende[1]), n:alvo.seguranca})
        : a.id === 'social-bairro' ? alvo.nota
        : _t('{bairro} · tensão {t} · {n} membros', {bairro:alvo.bairro,
            t:Math.round(alvo.tensao), n:alvo.efetivo})
          /* o bote no bar ou na sede mexe no bairro dele (02/10/2026) */
          + (a.id === 'atacar' && TO.acoes.previaDoAlvo ? (l => l ? '<br>' + l : '')(TO.acoes.previaDoAlvo(e, alvo)) : '');
      b.innerHTML =
        `<span class="ic">${IC.get(a.icone)}</span>
         <span class="txt"><span>${alvo.nome}</span><small>${dir}</small></span>`;
      b.onclick = ()=>{ fechar && fechar(); aoIr(alvo); };
      corpo.appendChild(b);
    }
    fechar = modal(a.nome, _t('Escolha o alvo'), corpo);
  }

  /* =======================================================
     O CARTAZ DO FIM DA CENA
     Primeira coisa que se lê ao sair da briga: deu certo ou
     não, e a conta da noite embaixo. Vem antes do prestígio
     porque prestígio é número de gestão — na hora o que se
     quer saber é se a operação valeu.
     ======================================================= */
  function cartazDaCena(res, fecho){
    /* `res.ganhamos` já vem do ponto de vista do jogador; `venceu` é do
       mandante, e nas cenas em que a gente defende os dois se opõem */
    const ganhou = fecho ? !!fecho.ganhou
                 : (res.ganhamos !== undefined ? !!res.ganhamos : !!res.venceu);
    /* ELES CORRERAM vem antes de tudo, inclusive do título da ação —
       "ATAQUE BEM-SUCEDIDO" com zero ferido dos dois lados era a tela
       gritando uma coisa e o número dizendo outra. E o tom é neutro de
       propósito: não é vitória, porque não houve briga; não é derrota,
       porque quem virou as costas foram eles. */
    const correu = !!res.correram;
    const titulo = correu ? _t('ELES CORRERAM')
                 : (fecho && fecho.titulo) ||
                   (res.tranquila ? _t('NOITE TRANQUILA')
                                  : res.empatou ? _t('EMPATE')
                                  : ganhou ? _t('SAÍMOS POR CIMA') : _t('SAÍMOS POR BAIXO'));
    /* O LADO É DA CENA, NÃO DO CAMPEONATO (correção do dono,
       24/08/2026): na emboscada de caravana a nossa torcida entra como
       visitante, e o cartaz lia "caidosVisitante" como "deles". Todo
       número daqui pra baixo passa por nossoLado/outro. */
    const nossoLado = res.nossoLado === 'visitante' ? 'visitante' : 'mandante';
    const outro = nossoLado === 'mandante' ? 'visitante' : 'mandante';
    const Cap = l => l === 'mandante' ? 'Mandante' : 'Visitante';
    const caidosDeles  = res['caidos' + Cap(outro)] || 0;
    const caidosNossos = res['caidos' + Cap(nossoLado)] || 0;
    const armas = (res.armas && res.armas[nossoLado]) || {pedra:0, bomba:0};
    const dinheiro = (fecho && fecho.dinheiro) || 0;
    const ef = res.efetivo || {};
    const dado = (rot, val, cor)=>
      `<div class="dado-cena"><span>${rot}</span>`+
      `<b${cor?` class="${cor}"`:''}>${val}</b></div>`;
    return el('div', {class:`cartaz-cena ${correu||res.empatou?'neutra':ganhou?'boa':'ruim'}`, html:
      `<h3>${titulo}</h3><div class="dados-cena">`+
        dado(_t('Feridos deles'), caidosDeles, caidosDeles?'positivo':'')+
        dado(_t('Feridos nossos'), caidosNossos, caidosNossos?'negativo':'')+
        /* numa fuga limpa os feridos são zero dos dois lados, e zero ali
           é informação: ninguém encostou em ninguém. O que falta saber é
           de que tamanho eram os dois bondes e quantos escaparam. */
        (correu
          ? dado(_t('Eram deles'), ef[outro]||0)+
            dado(_t('Éramos nós'), ef[nossoLado]||0)+
            dado(_t('Escaparam'), (res.sumiram||{})[outro]||0)
          : dado(_t('Armas empregadas'),
                 _tn(armas.pedra||0, '{n} pedra', '{n} pedras') + ' · ' + _tn(armas.bomba||0, '{n} bomba', '{n} bombas'))+
            dado(_t('Dinheiro da operação'), dinheiro ? U.dinheiro(dinheiro) : '—',
                 dinheiro ? 'positivo' : ''))+
      `</div>`});
  }

  /* =======================================================
     O RESUMO DA NOITE (pedido do dono, 08/09/2026)
     Título com o resultado e o lugar — "VITÓRIA NO BAR RIVAL",
     "DERROTA NA ARQUIBANCADA" —, duas colunas (a gente à esquerda,
     eles à direita) com envolvidos, feridos, presos e "bombas+pedras",
     e embaixo as consequências: relação, moral, prestígio e dinheiro.
     ======================================================= */
  /* o bar não tem rótulo fixo: é o rival ou o nosso, conforme quem atacou */
  const LUGAR_CENA = [
    [/^estadio/, _t('NA ARQUIBANCADA')], [/^emb-|^emboscada/, _t('NA EMBOSCADA')],
    [/^treta|^bairro-/, _t('NO BAIRRO')], [/^concentracao|^praca/, _t('NA PRAÇA')],
    [/^pista|^rua/, _t('NA PISTA')], [/^arredores/, _t('NOS ARREDORES')],
    [/^ct$/, _t('NO CT')], [/^comercio/, _t('NO COMÉRCIO')], [/^sede/, _t('NA SEDE')],
    [/^loja/, _t('NA LOJA')], [/^subsede/, _t('NA SUBSEDE')], [/^bar/, null]
  ];
  function lugarDaCena(cena, atacamos){
    const c = String(cena || '');
    for(const [re, rot] of LUGAR_CENA)
      if(re.test(c)) return rot === null ? (atacamos ? _t('NO BAR RIVAL') : _t('NO NOSSO BAR')) : rot;
    return _t('NA RUA');
  }

  /* =======================================================
     A RETROSPECTIVA DO ANO (pedido do dono, 09/09/2026)
     As notícias da virada saem de Mensagens e viram uma tela
     própria, aberta em 01/01: uma página por assunto — sobe e
     desce, torcida do ano, rei da pista, a janela, o balanço e
     a treta do ano —, cada uma com o destaque dela e a tabela de
     prêmios onde há prêmio. Fecha, e o relógio volta a andar.
     ======================================================= */
  let retroPag = 0, retroAtual = null;
  const ROT_RETRO = {sobeDesce:_t('Sobe e desce'), torcidaDoAno:_t('Torcida do ano'),
                     reiDaPista:_t('Rei da pista'), janela:_t('A janela'),
                     patrimonio:_t('O balanço'), tretaDoAno:_t('A treta do ano'),
                     campeoes:_t('Campeões'), pracas:_t('As praças'), regioes:_t('As regiões')};
  function abrirRetrospectivaSePendente(){
    const e = E();
    const r = e && e.retrospectiva;
    if(!r || r.vista || !(r.paginas||[]).length) return false;
    if(document.body.classList.contains('em-cena')) return false;
    if(!$('telaRelatorio').classList.contains('oculto')) return false;
    abrirRetrospectiva(r);
    return true;
  }
  function abrirRetrospectiva(r){
    const e = E();
    r = r || (e && e.retrospectiva);
    if(!r || !(r.paginas||[]).length) return;
    retroAtual = r; retroPag = 0;
    pausarTempo('retro');
    $('retroTitulo').textContent = _t('Retrospectiva {ano}', {ano:r.ano});
    $('telaRetro').classList.remove('oculto');
    pintarRetro();
  }
  function fecharRetrospectiva(){
    const e = E();
    if(retroAtual){ retroAtual.vista = true; }
    retroAtual = null;
    $('telaRetro').classList.add('oculto');
    if(e) TO.estado.salvar();
    retomarTempo('retro');
  }
  function pintarRetro(){
    const r = retroAtual; if(!r) return;
    const e = E();
    const pags = r.paginas, n = pags.length;
    retroPag = Math.max(0, Math.min(n-1, retroPag));
    const p = pags[retroPag];
    $('retroSub').textContent = _t('{i} de {n} · {rot}', {i:retroPag+1, n, rot:ROT_RETRO[p.tipo] || p.edicao || ''});
    const cx = $('corpoRetro'); cx.innerHTML = '';
    const pg = el('div',{class:`retro-pag ${p.tipo||''}${p.tom?' '+p.tom:''}`});
    /* o índice das páginas, clicável */
    const idx = el('div',{class:'retro-indice'});
    pags.forEach((q, i)=>{
      const b = el('button',{class:'retro-ponto'+(i===retroPag?' on':''), texto:ROT_RETRO[q.tipo] || String(i+1)});
      b.onclick = ()=>{ retroPag = i; pintarRetro(); };
      idx.appendChild(b);
    });
    pg.appendChild(idx);
    pg.appendChild(el('div',{class:'retro-ano', texto:String(p.ano || r.ano)}));
    pg.appendChild(el('div',{class:'retro-chapeu', texto:p.chapeu || ''}));
    pg.appendChild(el('h2',{class:'retro-manchete', html:p.manchete || ''}));
    if(p.olho) pg.appendChild(el('p',{class:'retro-olho', html:p.olho}));
    if(p.tarja && p.tarja.length)
      pg.appendChild(el('div',{class:'retro-tarja', html:p.tarja.map(t=>`<span>${t}</span>`).join('')}));
    const dest = destaqueDaRetro(e, p);
    if(dest) pg.appendChild(dest);
    if(p.premios && p.premios.length) pg.appendChild(tabelaDePremios(e, p));
    cx.appendChild(pg);
    /* o rodapé: anterior / próxima / fechar */
    const pe = $('peRetro'); pe.innerHTML = '';
    const bAnt = el('button',{class:'bt', texto:_t('Anterior')});
    bAnt.disabled = retroPag === 0;
    bAnt.onclick = ()=>{ retroPag--; pintarRetro(); };
    pe.appendChild(bAnt);
    if(retroPag < n-1){
      const bProx = el('button',{class:'bt destaque', texto:_t('Próxima')});
      bProx.onclick = ()=>{ retroPag++; pintarRetro(); };
      pe.appendChild(bProx);
    } else {
      const bFim = el('button',{class:'bt destaque', texto:_t('Fechar')});
      bFim.onclick = fecharRetrospectiva;
      pe.appendChild(bFim);
    }
    cx.scrollTop = 0;
  }
  const corDaTorcida = id => { const o = id && TO.mundo.torcida(id); return (o && TO.mundo.coresDaTorcida(o).cor) || '#888'; };
  const corDoClube = id => { const t = id && TO.mundo.time(id); return (t && t.cores && t.cores[0]) || '#888'; };
  /* o destaque de cada página: o que ela tem pra mostrar em grande */
  function destaqueDaRetro(e, p){
    const q = p.quadro || {};
    const linhas = q.linhas || [];
    const vazio = txt => el('div',{class:'retro-vazio', texto:txt});
    if(p.tipo === 'torcidaDoAno' || p.tipo === 'reiDaPista'){
      if(!linhas.length) return vazio(p.tipo === 'reiDaPista' ? _t('Ninguém fechou o ano com saldo na rua.') : _t('Sem ranking fechado.'));
      const idDe = l => (p.premios||[]).find(x=>x.nome === l.valor) ? (p.premios||[]).find(x=>x.nome === l.valor).id
                      : ((TO.mundo.todasTorcidas||[]).find(o=>o.nome === l.valor)||{}).id;
      const podio = el('div',{class:'retro-podio'});
      const ordem = [1, 0, 2].filter(i => linhas[i]);
      for(const i of ordem){
        const l = linhas[i], id = idDe(l);
        const c = el('div',{class:`retro-lugar p${i+1}${l.nossa?' nossa':''}`});
        c.appendChild(el('div',{class:'retro-pos', texto:_t('{n}º', {n:i+1})}));
        c.appendChild(el('div',{class:'retro-escudo', html:chipTorcida(id, corDaTorcida(id))}));
        c.appendChild(el('div',{class:'retro-nome', html:linkTorcida(id, l.valor)}));
        c.appendChild(el('div',{class:'retro-dado', texto:l.nota || ''}));
        podio.appendChild(c);
      }
      const cx = el('div',{class:'retro-destaque'});
      cx.appendChild(podio);
      if(linhas.length > 3){
        const resto = el('div',{class:'retro-resto'});
        linhas.slice(3).forEach((l, k)=>{
          const id = idDe(l);
          resto.appendChild(el('div',{class:'retro-linha'+(l.nossa?' nossa':''), html:
            `<span class="pos">${_t('{n}º', {n:k+4})}</span>${chipTorcida(id, corDaTorcida(id))}`+
            `<span class="nome">${linkTorcida(id, l.valor)}</span><span class="dado">${l.nota||''}</span>`}));
        });
        cx.appendChild(resto);
      }
      return cx;
    }
    if(p.tipo === 'sobeDesce'){
      if(!linhas.length) return vazio(_t('Nenhum clube trocou de divisão.'));
      const cx = el('div',{class:'retro-destaque retro-colunas'});
      /* TODAS AS DIVISÕES (dono, 10/10/2026): a coluna agrupa por
         degrau — "Série B → Série A" — e lista todo mundo do degrau */
      const bloco = (rot, cls, lista)=>{
        const b = el('div',{class:'retro-col '+cls});
        b.appendChild(el('div',{class:'retro-col-tit', texto:rot}));
        if(!lista.length) b.appendChild(el('div',{class:'retro-vazio', texto:_t('ninguém')}));
        const degraus = [];
        for(const l of lista){
          const k = `${l.de || ''}→${l.nota || ''}`;
          let g = degraus.find(x=>x.k === k);
          if(!g) degraus.push(g = {k, de:l.de, para:l.nota, linhas:[]});
          g.linhas.push(l);
        }
        for(const g of degraus){
          if(g.de || g.para)
            b.appendChild(el('div',{class:'retro-degrau', texto: g.de ? `${g.de} → ${g.para || ''}` : `→ ${g.para}`}));
          for(const l of g.linhas){
            const id = l.id || ((TO.mundo.todosTimes||[]).find(t=>t.nome === l.valor)||{}).id;
            b.appendChild(el('div',{class:'retro-linha'+(l.nossa?' nossa':''), html:
              `${chipClube(id, corDoClube(id))}<span class="nome">${l.valor}</span>`+
              `<span class="dado">${!g.de && l.nota ? `→ ${l.nota}` : ''}</span>`}));
          }
        }
        return b;
      };
      cx.appendChild(bloco(_t('Subiram'), 'sobe', linhas.filter(l=>l.sobe)));
      cx.appendChild(bloco(_t('Caíram'), 'desce', linhas.filter(l=>!l.sobe)));
      if(q.resto) cx.appendChild(el('div',{class:'retro-mais', texto:_t('e mais {n}', {n:q.resto})}));
      return cx;
    }
    if(p.tipo === 'janela'){
      if(!linhas.length) return vazio(_t('Janela magra: nenhum elenco mudou de patamar.'));
      const cx = el('div',{class:'retro-destaque retro-barras'});
      /* O NÚMERO VEM DO CAMPO, NÃO DO RÓTULO (conserto de 21/09/2026).
         Isto fazia `parseInt` no texto que o almanaque montou: "+12"
         funcionava por sorte, "−8" com o menos tipográfico (U+2212, que
         é o que o resto do jogo escreve) dava NaN → 0 e a barra sumia.
         A direção também saía daí, e já existia em `l.sobe`. Página de
         save antigo não tem `num`: cai no rótulo, como antes. */
      const valorDe = l => {
        if(typeof l.num === 'number') return l.num;
        const n = parseInt(String(l.rot||'').replace(/−/g, '-'), 10);
        return isNaN(n) ? 0 : n;
      };
      const maior = Math.max(1, ...linhas.map(l=>Math.abs(valorDe(l))));
      for(const l of linhas){
        const v = valorDe(l);
        const sobe = l.sobe !== undefined ? !!l.sobe : v > 0;
        const id = ((TO.mundo.todosTimes||[]).find(t=>t.nome === l.valor)||{}).id;
        const w = Math.round(100*Math.abs(v)/maior);
        cx.appendChild(el('div',{class:'retro-barra'+(sobe?' sobe':' desce')+(l.nossa?' nossa':''), html:
          `<span class="nome">${chipClube(id, corDoClube(id))}${l.valor}</span>`+
          `<span class="trilho"><i style="width:${w}%"></i></span><span class="dado">${l.rot}</span>`}));
      }
      return cx;
    }
    if(p.tipo === 'patrimonio'){
      if(!linhas.length) return vazio(_t('Ninguém levantou parede este ano.'));
      const cx = el('div',{class:'retro-destaque retro-obras'});
      for(const l of linhas){
        const id = ((TO.mundo.todasTorcidas||[]).find(o=>o.nome === l.valor)||{}).id;
        cx.appendChild(el('div',{class:'retro-obra'+(l.nossa?' nossa':''), html:
          `<b class="mais">${l.rot}</b>${chipTorcida(id, corDaTorcida(id))}`+
          `<span class="nome">${linkTorcida(id, l.valor)}</span><span class="dado">${l.nota||''}</span>`}));
      }
      return cx;
    }
    if(p.tipo === 'tretaDoAno'){
      if(!linhas.length) return vazio(_t('O ano passou sem uma treta que valesse a página.'));
      const cx = el('div',{class:'retro-destaque retro-treta'});
      const a = linhas[0], b = linhas[1], c = linhas[2];
      const lado = (l, cls)=>{
        const id = ((TO.mundo.todasTorcidas||[]).find(o=>o.nome === l.valor)||{}).id;
        const d = el('div',{class:'retro-lado '+cls+(l.nossa?' nossa':'')});
        d.appendChild(el('div',{class:'retro-rot', texto:l.rot}));
        d.appendChild(el('div',{class:'retro-escudo', html:chipTorcida(id, corDaTorcida(id))}));
        d.appendChild(el('div',{class:'retro-nome', html:linkTorcida(id, l.valor)}));
        d.appendChild(el('div',{class:'retro-dado', texto:l.nota || ''}));
        return d;
      };
      if(a) cx.appendChild(lado(a, 'venceu'));
      cx.appendChild(el('div',{class:'retro-x', texto:'×'}));
      if(b) cx.appendChild(lado(b, 'perdeu'));
      if(c) cx.appendChild(el('div',{class:'retro-nota', texto:`${c.rot}: ${c.valor} · ${c.nota||''}`}));
      return cx;
    }
    /* OS DONOS DA PRAÇA E DA REGIÃO (dono, 10/10/2026): uma linha por
       praça (ou região), com a melhor do ranking e o rei da pista lado
       a lado e o bônus de cada um */
    if(p.tipo === 'pracas' || p.tipo === 'regioes'){
      const lista = (p.tipo === 'pracas' ? p.pracas : p.regioes) || [];
      if(!lista.length) return vazio(_t('Nenhuma praça teve dona este ano.'));
      const cx = el('div',{class:'retro-destaque retro-donos'});
      const quem = (x, valor) => x
        ? `<span class="dono${x.nossa?' nossa':''}">${chipTorcida(x.id, corDaTorcida(x.id))}`+
          `<span class="nome">${linkTorcida(x.id, x.nome)}</span>`+
          `<small>${x.nota || ''} · <b class="premio">${U.dinheiro(valor)}</b></small></span>`
        : `<span class="dono vazio">${_t('ninguém')}</span>`;
      const TAM = {'Grande':_t('cidade grande'), 'Médio':_t('cidade média'), 'Pequeno':_t('cidade pequena')};
      const t = el('table',{class:'tab-olheiro retro-tab retro-donos-tab'});
      t.innerHTML = `<thead><tr><th>${p.tipo === 'pracas' ? _t('Praça') : _t('Região')}</th>`+
        `<th>${_t('Melhor do ranking')}</th><th>${_t('Rei da pista')}</th></tr></thead>`;
      const tb = el('tbody');
      for(const P of lista){
        const nossa = (P.ranking && P.ranking.nossa) || (P.pista && P.pista.nossa);
        tb.appendChild(el('tr',{class:nossa ? 'nossa' : '', html:
          `<td class="praca"><b>${p.tipo === 'pracas' ? P.nome : _t(P.nome)}</b>`+
          `<small>${p.tipo === 'pracas' ? `${TAM[P.tamanho] || ''}${P.regiao ? ' · ' + _t(P.regiao) : ''}` : ''}</small></td>`+
          `<td>${quem(P.ranking, P.valor)}</td><td>${quem(P.pista, P.valor)}</td>`}));
      }
      t.appendChild(tb);
      cx.appendChild(t);
      if(p.nosso) cx.appendChild(el('div',{class:'retro-nosso', html:_t('A nossa levou <b>{valor}</b> — já está no caixa.', {valor:U.dinheiro(p.nosso)})}));
      return cx;
    }
    /* OS CAMPEÕES (dono, 10/10/2026): a Libertadores e a Sul-Americana
       no alto, e embaixo cada país com as suas taças */
    if(p.tipo === 'campeoes'){
      const C = p.campeoes || {};
      const cx = el('div',{class:'retro-destaque retro-campeoes'});
      const linhaC = c => {
        const id = c.campeao;
        return el('div',{class:'retro-linha'+(c.nosso?' nossa':'')+(c.doAno?' do-ano':''), html:
          `<span class="comp">${c.nome}${c.doAno ? ` <small>${_t('campeão do ano')}</small>` : ''}</span>`+
          (id ? `${chipClube(id, corDoClube(id))}<span class="nome">${(TO.mundo.time(id)||{}).nome || id}</span>`
              : `<span class="nome vazio">${_t('não terminou')}</span>`)});
      };
      const bloco = (tit, comps, cls) => {
        if(!comps || !comps.length) return;
        const b = el('div',{class:'retro-pais '+(cls||'')});
        b.appendChild(el('div',{class:'retro-col-tit', texto:tit}));
        for(const c of comps) b.appendChild(linhaC(c));
        cx.appendChild(b);
      };
      bloco(_t('Conmebol'), C.continente, 'continente');
      for(const P of (C.paises || [])) bloco(_t(P.pais), P.comps);
      if(!cx.children.length) return vazio(_t('Nenhuma taça entregue este ano.'));
      return cx;
    }
    /* página que não conheço: lista simples */
    if(!linhas.length) return null;
    const cx = el('div',{class:'retro-destaque'});
    for(const l of linhas) cx.appendChild(el('div',{class:'retro-linha'+(l.nossa?' nossa':''), html:
      `<span class="pos">${l.rot}</span><span class="nome">${l.valor}</span><span class="dado">${l.nota||''}</span>`}));
    return cx;
  }
  function tabelaDePremios(e, p){
    const cx = el('div',{class:'retro-premios'});
    cx.appendChild(el('div',{class:'retro-col-tit', texto:_t('Premiação')}));
    const t = el('table',{class:'tab-olheiro retro-tab'});
    t.innerHTML = `<thead><tr><th></th><th>${_t('Torcida')}</th><th class="num">${p.tipo === 'reiDaPista' ? _t('Saldo') : _t('Pontos')}</th><th class="num">${_t('Prêmio')}</th></tr></thead>`;
    const tb = el('tbody');
    for(const x of p.premios){
      tb.appendChild(el('tr',{class:x.nossa?'nossa':'', html:
        `<td class="pos">${_t('{n}º', {n:x.pos})}</td>`+
        `<td>${chipTorcida(x.id, corDaTorcida(x.id))}${linkTorcida(x.id, x.nome)}</td>`+
        `<td class="num">${p.tipo === 'reiDaPista' ? `${x.v}–${x.d} · +${x.saldo}` : _t('{n} pt', {n:x.pontos})}</td>`+
        `<td class="num premio">${U.dinheiro(x.valor)}</td>`}));
    }
    t.appendChild(tb);
    cx.appendChild(t);
    const nosso = p.premios.find(x=>x.nossa);
    if(nosso) cx.appendChild(el('div',{class:'retro-nosso', html:_t('A nossa levou <b>{valor}</b> — já está no caixa.', {valor:U.dinheiro(nosso.valor)})}));
    return cx;
  }

  /* o bloco do troféu: só quando TOMAMOS faixa ou bandeira na cena. A
     foto é assíncrona (o GLB e a arte do pano carregam antes); enquanto
     revela, o bloco mostra as legendas */
  function blocoTrofeu(res, nossoLado, e, ctx){
    const PAT = TO.patrimonio, B = TO.diaJogo && TO.diaJogo.bonecos3;
    const pecas = (res.faixas || (res.faixa ? [res.faixa] : []))
      .filter(f => f && f.tomada && f.por === nossoLado && !f.nossa && f.torcidaId);
    if(!pecas.length) return null;
    const cx = el('div',{class:'trofeu'});
    cx.appendChild(el('h3',{texto:_t('Troféu da noite')}));
    const foto = el('div',{class:'trofeu-foto revelando', html:`<span>${_t('revelando a foto…')}</span>`});
    cx.appendChild(foto);
    const leg = el('div',{class:'trofeu-legendas'});
    for(const f of pecas){
      const V = f.tipo === 'bandeira' ? PAT.BANDEIRA : PAT.FAIXA;
      leg.appendChild(el('div',{class:'peca', html:
        `<b>${f.tipo === 'bandeira'
             ? _t('Tomamos a bandeira da {nome}', {nome:linkTorcida(f.torcidaId, f.nome)})
             : _t('Tomamos a faixa da {nome}', {nome:linkTorcida(f.torcidaId, f.nome)})}</b>`+
        `<small>${_t('+{ganho} de prestígio e +{moral} de moral pra nós · −{perda} de prestígio e −{mp} de moral pra eles', {ganho:V.ganho, moral:V.moralGanho, perda:V.perda, mp:V.moralPerda})}</small>`}));
    }
    cx.appendChild(leg);
    /* a foto: a primeira peça (faixa antes de bandeira), nas mãos de
       quatro dos nossos que estão de pé */
    const f0 = pecas.find(f=>f.tipo === 'faixa') || pecas[0];
    const o = TO.mundo.torcida(f0.torcidaId);
    if(!B || !B.fotoDoTrofeu || !o){ foto.remove(); return cx; }
    const src = f0.tipo === 'bandeira' ? PAT.imagemDaBandeira(o, null) : PAT.imagemDaFaixa(o, null, 'faixa', f0.variante || 0);
    if(!src){ foto.remove(); return cx; }
    const im = new Image();
    im.onload = ()=>{
      const cores = TO.mundo.coresDaTorcida(e.torcida);
      const nomes = e.membros.filter(m=>!m.ferido && !m.preso && !m.filial).slice(0, 14).map(m=>TO.membros.nomeDe(m));
      /* a cena da briga: o arredores ainda está nela quando o
         relatório abre; o ctx é a reserva */
      const arr = TO.diaJogo.arredores;
      const cena = (arr && arr.D && arr.D.id) || ctx.cena || '';
      const o3 = {pano:im, tipo:f0.tipo, nomes, cena, lado:nossoLado,
        torcida:{id:e.torcida.id, cor:cores.cor, cor2:cores.cor2, cor3:cores.cor3, sigla:TO.mundo.siglaTorcida(e.torcida)}};
      /* (28/12/2026: a foto é em 3D, no cenário da briga; a de cima é a reserva) */
      const P3 = TO.jogo3d && TO.jogo3d.briga3d && TO.jogo3d.briga3d.palco;
      Promise.resolve(P3 && P3.fotoDoTrofeu ? P3.fotoDoTrofeu(o3) : null)
       .catch(err => { console.warn('foto do troféu em 3D: ' + (err && err.message)); return null; })
       .then(u => u || B.fotoDoTrofeu(Object.assign({}, o3, {nomes:nomes.slice(0, 4)})))
       .then(url=>{
         if(!url || !foto.isConnected) { foto.remove(); return; }
         foto.classList.remove('revelando'); foto.innerHTML = '';
         foto.appendChild(el('img',{src:url, alt: f0.tipo === 'bandeira'
           ? _t('Os nossos com a bandeira da {nome}', {nome:f0.nome})
           : _t('Os nossos com a faixa da {nome}', {nome:f0.nome})}));
       });
    };
    im.onerror = ()=>foto.remove();
    im.src = src;
    return cx;
  }

  function mostrarRelatorio(res, resumo, fecho, ctx){
    ctx = ctx || {};
    const e = E();
    /* (a briga da rua livre do jogo 3D: o fim é da briga, e a volta é pra rua) */
    /* (a briga de fora — o nosso bar atacado com o presidente na rua — volta pra sede) */
    const R3 = TO.jogo3d && TO.jogo3d.rua, S3 = R3 && R3.ativo ? R3.sessao : null;
    /* (desde 07/10/2026 toda briga da rua acaba na sede: só o cabeçalho é da briga) */
    const naRua = false, daRua = !!S3;
    /* (e a da ida jogada: a volta é pro caminho do estádio) */
    const naIda = !naRua && !!(TO.jogo3d && TO.jogo3d.dia && TO.jogo3d.dia.idaJogada);
    const cab = $('telaRelatorio') && $('telaRelatorio').querySelector('header h2');
    if(cab) cab.textContent = daRua || naIda ? _t('Fim da briga') : _t('Fim da noite');
    /* (e a briga de uma parada da linha do dia ANTES do jogo — a dos
       arredores na chegada, a da pista na ida —: fechando o relatório, o
       dia segue pro estádio. O botão dizia "Voltar pra sede" e seguia pro
       jogo; o teste das cenas, 24/12/2026) */
    const pr = ITN && ITN.esperando && ITN.esperando.parada, pts = (ITN && ITN.it && ITN.it.paradas) || [];
    const antesDoJogo = !!pr && pts.indexOf(pr) >= 0 && pts.findIndex(x => x.jogo) > pts.indexOf(pr);
    $('btFecharRelatorio').textContent = naRua ? _t('Voltar pra rua') : (naIda || antesDoJogo) ? _t('Seguir pro estádio') : _t('Voltar pra sede');
    const nossoLado = res.nossoLado === 'visitante' ? 'visitante' : 'mandante';
    const outro = nossoLado === 'mandante' ? 'visitante' : 'mandante';
    const Cap = l => l === 'mandante' ? 'Mandante' : 'Visitante';
    const ganhou = fecho ? !!fecho.ganhou
                 : (res.ganhamos !== undefined ? !!res.ganhamos : !!res.venceu);
    const correu = !!res.correram;
    const lugar = lugarDaCena(ctx.cena, ctx.atacamos);
    const titulo = correu ? _t('ELES CORRERAM {lugar}', {lugar})
                 : res.tranquila ? _t('NOITE TRANQUILA')
                 : res.empatou ? _t('EMPATE {lugar}', {lugar})
                 : ganhou ? _t('VITÓRIA {lugar}', {lugar}) : _t('DERROTA {lugar}', {lugar});
    $('subRelatorio').textContent = res.motivo || '';
    const cx = $('corpoRelatorio');
    cx.innerHTML = '';
    cx.appendChild(el('h3',{class:`fim-titulo ${correu||res.empatou?'neutra':ganhou?'boa':'ruim'}`, texto:titulo}));
    /* O TROFÉU DA NOITE (pedido do dono, 10/09/2026): a peça tomada
       vira uma foto dos nossos segurando o pano numa viela */
    const trofeu = blocoTrofeu(res, nossoLado, e, ctx);
    if(trofeu) cx.appendChild(trofeu);

    /* as duas colunas */
    const ef = res.efetivo || {};
    const armasDe = l => (res.armas && res.armas[l]) || {pedra:0, bomba:0};
    const lado = (l, nome, id) => ({
      nome, id,
      envolvidos: ef[l] || 0,
      feridos: res['caidos' + Cap(l)] || 0,
      presos: res['presos' + Cap(l)] || 0,
      armas: `${armasDe(l).bomba||0}+${armasDe(l).pedra||0}`
    });
    const pt = (res.porTorcida || []).filter(x => x.envolvidos > 0);
    /* com mais de duas torcidas as colunas são a SOMA de cada lado: o
       cabeçalho diz isso, e a tabela de baixo separa torcida por torcida */
    const muitas = pt.length > 2;
    const nos = lado(nossoLado, muitas ? _t('Nosso lado') : e.torcida.nome, muitas ? null : e.torcida.id);
    const eles = lado(outro, muitas ? _t('Lado deles') : ((ctx.rival && ctx.rival.nome) || _t('Rival')),
                      muitas ? null : (ctx.rival && ctx.rival.id));
    const corDe = id => { const o = id && TO.mundo.torcida(id); return (o && TO.mundo.coresDaTorcida(o).cor) || '#888'; };
    const linhas = [[_t('Membros envolvidos'),'envolvidos'], [_t('Membros feridos'),'feridos'],
                    [_t('Membros presos'),'presos'], [_t('Bombas + pedras'),'armas']];
    const grade = el('div',{class:'fim-lados'});
    grade.appendChild(el('div',{class:'fim-cab nos', html:
      `${chipTorcida(nos.id, corDe(nos.id))}<b>${nos.nome}</b>`}));
    grade.appendChild(el('div',{class:'fim-cab eles', html:
      `<b>${eles.id ? linkTorcida(eles.id, eles.nome) : eles.nome}</b>${chipTorcida(eles.id, corDe(eles.id))}`}));
    for(const [rot, k] of linhas){
      grade.appendChild(el('div',{class:'fim-val nos', html:`<b>${nos[k]}</b>`}));
      grade.appendChild(el('div',{class:'fim-rot', texto:rot}));
      grade.appendChild(el('div',{class:'fim-val eles', html:`<b>${eles[k]}</b>`}));
    }
    /* MAIS DE DUAS TORCIDAS, UMA LINHA PRA CADA (dono, 13/10/2026: "na
       briga do estádio, que pode ter até seis torcidas, tudo se embaralha
       no relatório"). As duas colunas ficam pro par de sempre; com
       aliado, escolta ou a arquibancada cheia, cada torcida mostra as
       baixas dela, agrupadas pelo lado em que brigou. */
    if(!muitas) cx.appendChild(grade);
    if(muitas){
      const tab = el('div',{class:'fim-torcidas'});
      tab.appendChild(el('div',{class:'fim-t-cab', html:
        `<span></span><span>${_t('Envolvidos')}</span><span>${_t('Feridos')}</span><span>${_t('Presos')}</span>`}));
      for(const [l, rot] of [[nossoLado, _t('Do nosso lado')], [outro, _t('Do outro lado')]]){
        const doLado = pt.filter(x => x.lado === l)
          .sort((a,b)=> (b.nossa - a.nossa) || (b.envolvidos - a.envolvidos));
        if(!doLado.length) continue;
        tab.appendChild(el('div',{class:'fim-t-lado '+(l === nossoLado ? 'nos' : 'eles'), texto:rot}));
        for(const x of doLado){
          const nome = x.id && !x.nossa ? linkTorcida(x.id, x.nome) : `<b>${x.nome}</b>`;
          tab.appendChild(el('div',{class:'fim-t-linha'+(x.nossa?' nossa':''), html:
            `<span class="fim-t-nome">${chipTorcida(x.id, x.cor || corDe(x.id))}${nome}</span>`+
            `<b>${x.envolvidos}</b><b class="${x.feridos?'negativo':''}">${x.feridos}</b><b class="${x.presos?'negativo':''}">${x.presos}</b>`}));
        }
      }
      cx.appendChild(el('div',{class:'fase-rot', texto:_t('Baixas de cada torcida')}));
      cx.appendChild(tab);
      /* as armas são contadas por lado na cena: ficam numa linha só */
      cx.appendChild(el('div',{class:'linha-dado fim-t-armas', html:
        `<span>${_t('Bombas + pedras')}</span><b>${_t('nosso lado {a} · lado deles {b}', {a:nos.armas, b:eles.armas})}</b>`}));
    }

    /* as consequências */
    const d = ctx.delta || {};
    const cons = el('div',{class:'fim-cons'});
    const item = (rot, v, fmt)=>{
      if(!v) return;
      const sobe = v > 0;
      cons.appendChild(el('div',{class:'linha-dado', html:
        `<span>${rot}</span><b class="${sobe?'positivo':'negativo'}">${sobe?'+':'−'}${fmt(Math.abs(v))}</b>`}));
    };
    /* a relação é com o rival da briga, mesmo quando o cabeçalho virou "Lado deles" */
    const rivalRel = ctx.rival && ctx.rival.id ? ctx.rival : (eles.id ? eles : null);
    if(d.relacao != null && rivalRel) item(_t('Relação com a {nome}', {nome:rivalRel.nome || eles.nome}), d.relacao, v=>String(Math.round(v)));
    item(_t('Moral'), d.moral, v=>String(v));
    item(_t('Prestígio'), d.prestigio, v=>String(v));
    item(_t('Dinheiro'), d.dinheiro, v=>U.dinheiro(v));
    if(!cons.children.length)
      cons.appendChild(el('div',{class:'linha-dado', html:`<span class="fraco">${_t('Sem consequência além dos feridos.')}</span>`}));
    cx.appendChild(el('div',{class:'fase-rot', texto:_t('Consequências')}));
    cx.appendChild(cons);
    /* o que a ação deixou (aposta, saque, faixa rasgada) fica em uma linha */
    if(fecho && (fecho.linhas||[]).length)
      cx.appendChild(el('div',{class:`fecho-cena ${fecho.ganhou && !res.empatou?'boa':'ruim'}`,
        html:(fecho.linhas||[]).map(l=>`<small>${l}</small>`).join('')}));
    $('telaRelatorio').classList.remove('oculto');
  }

  /* =======================================================
     REDESENHO
     ======================================================= */
  function redesenhar(){
    if(!E()) return;
    /* A FILA DE AVISOS SAIU DAQUI. `redesenhar` drenava `E.avisos` em
       torradinhas de quatro segundos — era assim que o jogador ficava
       sabendo do que tinha acontecido sozinho. Agora tudo isso é
       mensagem do feed, que fica na tela até ele rolar pra longe dela.
       O `aviso()` continua vivo pra retorno imediato de clique — "Salvo",
       "Bonde solto" —, que é conversa da interface, não do mundo. */
    /* (a pintura roda dentro do véu do dia de jogo: competicoes.js, `comVeu`) */
    TO.competicoes.comVeu(E(), ()=>{
      pintarTopo();
      trocarPagina();
      pintarPagina(pagina);
      if(painel) pintarPagina(painel);
      montarAtalhos();
    });
  }

  /* =======================================================
     LIGAÇÃO
     ======================================================= */
  /* O ESTADO MUDOU.
     Durante o laço do tempo a tela não é remontada: escrever o
     cabeçalho e acrescentar as mensagens novas basta, e remontar a
     lista inteira uma vez por segundo faria a rolagem saltar embaixo do
     dedo de quem está lendo o que passou. */
  TO.estado.aoMudar(()=>{
    if(!E()) return;
    /* MUDANÇA DE ESTADO É ESCRITA, NÃO REMONTAGEM. Virar o dia não muda
       a estrutura da tela: muda o cabeçalho e acrescenta mensagens. Isto
       chamava `redesenhar()` fora do laço do relógio, e `redesenhar`
       refaz a barra, os treze ícones do menu e os sessenta cartões — uns
       cinco mil nós por dia. No jogo real isso passava despercebido
       porque o relógio segurava o caminho leve; na bateria, que chama
       `passarUmDia` na mão, vinte temporadas somavam dezenas de milhões
       de nós e a aba morria de memória no meio da medição.
       Remontagem de verdade tem dono: `abrirPainel`, `fecharPainel` e
       quem mexe em opção chamam `redesenhar()` de propósito. */
    pintarTopo();
    atualizarFeed();
  });

  /* ABA SEM FOCO É PAUSA EXPLÍCITA.
     O `requestAnimationFrame` congela sozinho quando a aba perde o
     foco, e o primeiro quadro na volta traz o tempo todo que passou
     fora — o relógio saltaria. Tratando como pausa, o `ultimo` do laço
     é zerado na volta e nenhum minuto é cobrado do tempo em outra aba. */
  const pararTudo  = m => pausarTempo(m);
  const soltarTudo = m => retomarTempo(m);
  /* FECHAR A ABA SALVA (pedido do dono, 23/08/2026): o autosave só
     gravava no fim da semana, então fechar o jogo na quarta-feira
     jogava a semana inteira fora. `beforeunload` é o último instante em
     que ainda dá pra escrever, e `localStorage` é síncrono — cabe. */
  addEventListener('beforeunload', ()=>{
    /* síncrono de propósito: fechar a aba não espera promessa; se a
       última gravação comprimida já cobriu este estado, nem grava */
    try{ if(E() && !TO.estado.estaBloqueado()) TO.estado.salvarEm('auto', null, {sincrono:true}); }catch(x){}
  });
  addEventListener('blur', ()=>pararTudo('foco'));
  addEventListener('focus', ()=>soltarTudo('foco'));
  document.addEventListener('visibilitychange', ()=>{
    if(document.hidden) pararTudo('foco'); else soltarTudo('foco');
  });
  /* O FECHAMENTO DA SEMANA. Três coisas que já moraram na mesma linha e
     hoje se separam, porque só uma delas é opcional.

     · SALVAR é sempre. O autosave já esteve pendurado no mesmo `;` do
       `abrirFechamento`, e desligar o modal teria desligado o save
       junto — o jeito mais silencioso de perder uma temporada.
     · AS DUAS MENSAGENS são do `TO.feed.fecharSemana`: o resumo com o
       valor da semana, ou o alarme que para o tempo. Uma ou outra.
     · O MODAL É SÓ ESCOLHA. A chave em Opções e o botão "Último
       fechamento" no Financeiro. NUNCA MAIS ABRE SOZINHO — nem na
       semana grave, que agora é a mensagem de decisão. */
  /* SAVE QUE FALHA TEM DE GRITAR (medido em 23/08/2026): a cota do
     `localStorage` estoura no quarto ou quinto ano de partida, e antes
     disto o jogo simplesmente parava de salvar sem dizer nada. Agora
     todo fracasso vira aviso na tela e fica guardado pra aba Jogo. */
  TO.estado.aoFalharSave(r=>{
    ultimaFalhaSave = r;
    aviso(_t('NÃO SALVOU · {motivo}', {motivo:r.motivo}), 'ruim');
  });

  TO.estado.aoFecharSemana((rel, e)=>{
    e = e || E();
    TO.estado.salvar();
    /* o modal do mês, só pra quem ligou a chave */
    if(opc(e).relatorio && rel.mes) abrirFechamento(rel.mes);
  });
  /* escolhida a torcida, falta o presidente (dono, 22/09/2026) */
  $('btSelecionarTorcida').onclick = ()=>{
    if(!escolhida) return;
    nomePresidenteSel = '';
    irParaPasso(5);
  };
  $('btComecarPartida').onclick = ()=>{
    if(!escolhida) return;
    const nome = String(nomePresidenteSel || '').trim() || TO.membros.nomeSugerido(escolhida.clubeId);
    TO.estado.novo({torcida: escolhida, presidente: nome, modo: 'rapido'});
    entrarNoJogo(true);
  };
  /* o Avançar ficou sem uso: do país ao clube, o toque já avança */
  $('btAvancarSelecao').onclick = ()=>{};
  /* Voltar: um passo atrás (o da torcida só existe com mais de uma) */
  $('btVoltarMenu').onclick = ()=>{
    if(passoSel === 5){ escolhida = variasTorcidas() ? escolhida : null; irParaPasso(variasTorcidas() ? 4 : 3); return; }
    if(passoSel === 4){ escolhida = null; irParaPasso(3); return; }
    if(passoSel === 3){ selClube = null; escolhida = null; irParaPasso(2); return; }
    if(passoSel === 2){ selLiga = null; irParaPasso(1); return; }
    $('telaSelecao').classList.add('oculto');
    $('telaMenu').classList.remove('oculto');
  };
  /* O RELATÓRIO DA NOITE não avança mais o dia: quem avança o dia é o
     relógio do tempo, e ninguém avança dia manualmente. Fechar a tela
     devolve o feed e o relógio volta de onde parou. */
  $('btFecharRelatorio').onclick = ()=>{
    $('telaRelatorio').classList.add('oculto');
    TO.estado.salvar();
    /* voltando de uma cena que o itinerário abriu, quem manda é a
       linha do dia: ela escreve o saldo no cartão e segue. A pausa da
       CENA sai aqui de qualquer jeito — a cena acabou. O que segura o
       relógio a partir de agora é a pausa do itinerário, e ela sai
       quando o dia fecha. */
    if(itnVoltouDaCena()){ soltarTudo('cena'); return; }
    /* e voltando da arquibancada, a partida volta a correr */
    if(voltarDaArquibancada){
      const volta = voltarDaArquibancada; voltarDaArquibancada = null;
      volta();
      if(ITN) return;
    }
    redesenhar();
    soltarTudo('cena');
  };
  addEventListener('keydown', ev=>{
    if(!E()) return;
    if(ev.ctrlKey && ev.key==='s'){
      ev.preventDefault();
      /* salvar com o dia correndo pegaria o mundo pela metade. A saída
         não é proibir de salvar — é parar o dia, salvar e devolver. */
      pararTudo('salvar');
      const r = TO.estado.salvar();
      soltarTudo('salvar');
      aviso(r.ok?_t('Salvo.'):_t('Não salvou: {motivo}', {motivo:r.motivo}), r.ok?'boa':'ruim');
    }
  });

  /* A PORTA DE SERVIÇO DA TELA.
     A bateria de regressão dirige o jogo de verdade, e há coisas que só
     existem aqui: passar um dia, responder uma mensagem pelo mesmo
     caminho do clique, parar e soltar o relógio.
     Reimplementar isso no teste seria medir outro jogo — o teste passaria
     e o jogo continuaria quebrado. Nada aqui é chamado pelo jogo. */
  TO.tela = {
    abrirReuniao, passarUmDia, responderMensagem, pintarFeed, atualizarFeed, redesenhar,
    /* o cartão de uma mensagem (o mesmo do feed, com os botões que
       respondem): o jogo 3D põe no balão de quem vem falar */
    cartaoMensagem: cartaoSeguro,
    /* o recorte de jornal compacto de uma mensagem (o aviso do canto direito) */
    recorteDeJornal,
    /* o estado visível de uma mensagem (o balão do jogo 3D só refaz o
       cartão quando ele muda, como a lista do feed) e a linha do dia de
       jogo que está andando nela (o balão mostra só a linha enquanto o
       dia anda) */
    estadoDaMsg: (e, m) => estadoDaMsg(e, m),
    atualizarBadges,
    /* quem fala na mensagem, em texto (o aviso rápido do jogo 3D, recados3d.js) */
    vozDaMsg: m => !m ? '' : m.voz === 'torcida' && m.dados && m.dados.nome ? m.dados.nome
      : m.voz === 'eixo' && m.dados && m.dados.nome ? m.dados.nome : (ROT_VOZ[m.voz] || _t('Diplomacia')),
    linhaDoDia: m => daLinha(m) ? ITN.raiz : null,
    msgDaLinha: () => (ITN && ITN.msg && ITN.e === E()) ? ITN.msg : null,
    /* a linha enxuta (o painel do dia de jogo em 3D) e a hora de cada fase pela cidade */
    resumoDaLinha: () => itnResumo(),
    /* quantos deles vêm no ataque que a gente sofre (a caçada da ida jogada) */
    delesDoAtaque: atq => {
      if(!atq || !atq.torcida) return null;
      comoNaLinha = true;
      try { return efetivoDoAtaque(atq).deles; } finally { comoNaLinha = false; }
    },
    /* a briga fora das paradas da linha (a ida jogada do jogo 3D): o
       resultado dela e as baixas que saem do número da linha */
    get ultimoResultado(){ return ultimoResultado; },
    baixaNaLinha: (nos, rivalId, deles) => itnBaixa(nos, rivalId, deles),
    /* o planejamento da semana, em popup (pro menu, pro jogo 3D e pro teste) */
    abrirPlanejamento: m => abrirPlanejamento(m),
    get planejamentoAberto(){ return !!planejamentoAberto; },
    horasDaLinha: h => itnHorasDaCidade(h),
    /* um recado a mais na linha do dia que está andando (a pergunta de onde
       a caravana desce, dia3d.js): devolve quem tira ele, ou null sem linha */
    recadoNaLinha: no => { if(!ITN || !ITN.recados || !no) return null; ITN.recados.insertBefore(no, ITN.recados.firstChild); return ()=>no.remove(); },
    /* a data de hoje por extenso (o relógio do jogo 3D escreve junto da hora) */
    pintarTopo,
    abrirPerfilTorcida, abrirPerfilCidade, perfilDaCidade,
    rodarTempo, pausarTempo, retomarTempo, tempoPausado, opc,
    get pausasDoTempo(){ return [...pausasT]; },
    abrirPainel, fecharPainel, get painel(){ return painel; },
    resolverIda: e => TO.praca.resolverIda(e || E()),
    abrirCaravana, abrirAtaque,
    /* o planejamento do assalto e a operação do dia em 3D (30/09/2026) */
    abrirAssalto, abrirAssaltoCena, get assaltoNoAr(){ return assaltoNoAr; },
    montarArquibancada, abrirGuerra, abrirDefesa, abrirEscolta, abrirBrigaBairro, abrirAcaoEmCena, abrirInvasaoDaSede,
    abrirBrigaDoTutorial, abrirBrigaLivre,
    /* o clima do estádio e a briga na arquibancada (dono, 19/08/2026) */
    widgetPartida, abrirBrigaNoEstadio, cenaDoEstadio, chanceDeClima,
    /* a retrospectiva da virada (dono, 09/09/2026) */
    abrirRetrospectiva, abrirRetrospectivaSePendente, fecharRetrospectiva,
    abrirItinerario, curarRelogio, motivosDoRelogioParado, paginaFaseMata,
    /* o cofre de saves, pra bateria dirigir */
    pintarJogo, abrirCofreNoMenu, montarMenu,
    /* A PORTA DE SERVIÇO DA SELEÇÃO (23/08/2026): a bateria escolhia
       torcida clicando na lista única que existia antes dos dois
       passos. Em vez de cada teste refazer o caminho país → liga →
       clube → torcida, ele diz o nome e a tela se posiciona sozinha.
       Nada aqui é chamado pelo jogo. */
    escolherTorcida(rx){
      const todas = TO.mundo.selecionaveis();
      const alvo = todas.find(o=>new RegExp(rx, 'i').test(o.nome)) || todas[0];
      if(!alvo) return null;
      const t = TO.mundo.time(alvo.clubeId);
      selPais  = TO.competicoes.paisDe(t);
      selLiga  = t.divisao;
      selClube = t;
      escolhida = TO.mundo.ficha(alvo);
      passoSel = 4;   /* (a tela da torcida, onde fica o "Selecionar torcida"; era o passo 2 até 13/11/2026) */
      pintarSelecao();
      return escolhida.nome;
    }
  };

  /* o HTML estático no idioma escolhido (js/i18n.js) */
  TO.i18n.traduzirDom(document.body);
  document.title = _t('Torcida Organizada');
  montarMenu();
})();
