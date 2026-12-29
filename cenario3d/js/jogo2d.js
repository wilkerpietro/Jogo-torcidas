/* =========================================================
   O JOGO EM 2D, COM IMAGENS (13/11/2026)

   O dono: "Remova de vez os gráficos 3d, as cenas vão ser todas nas
   imagens." A página do jogo (jogo.html) não monta mais cidade nenhuma:
   carrega a casca, o jogo (jogo.js), o portal (portal.js) e o boneco das
   cenas de imagem (bonecos3_global.js), e mais nada.

   - entre os jogos, a tela é o portal (o próximo jogo, a agenda, a
     tabela, as finanças) com o menu do lado e a barra de cima;
   - o dia de jogo é o itinerário: a linha do dia no cartão da partida,
     com o mapa da caravana, as paradas e os cartões (o aviso de ataque
     é um cartão na linha, com "Pra cima deles / Simular / Recuar");
   - as brigas e as cenas abrem nas imagens, com os bonecos por cima.

   O que este arquivo guarda do jogo antigo é só o que não era cidade: o
   cartão da partida cai perto da hora da bola e nada do que conta o
   placar passa na frente dele.
   ========================================================= */
import { CASCA } from './jogo_casca.js?v=b0b8c942d4';

const carregarScript = src => new Promise((ok, erro) => {
  const s = document.createElement('script');
  s.async = false;   // (baixam juntos e rodam na ordem em que entraram)
  s.src = src; s.charset = 'utf-8'; s.onload = ok; s.onerror = () => erro(new Error(src));
  document.head.appendChild(s);
});

async function montarJogo() {
  /* a casca entra antes do jogo: ele procura os ids na hora que carrega */
  const caixa = document.createElement('div');
  caixa.innerHTML = CASCA;
  while (caixa.firstChild) document.body.appendChild(caixa.firstChild);
  /* sem o rolo do feed: a tela entre os jogos é o portal */
  window.TO = window.TO || {};
  TO.semFeed = true;
  /* O PESO ATÉ O MENU (25/12/2026): os escudos e as fotos vinham embutidos num arquivo só (dados/imagens_jogo.js, 5,6 MB) antes de
     tudo; agora cada um é buscado em img/ quando aparece (`TO.imagem`, nucleo.js). E os quatro scripts baixam juntos, em vez de
     um esperar o outro: os estádios e os arredores (ferramentas/estadios/assar.js) rodam antes do jogo, que monta as cenas
     quando carrega */
  const estadios = carregarScript('dados/estadios_cenas.js?v=b0b8c942d4').catch(() => {});
  const arredores = carregarScript('dados/arredores_cenas.js?v=b0b8c942d4').catch(() => {});
  const doJogo = carregarScript('js/jogo.js?v=b0b8c942d4');
  const doPortal = carregarScript('js/portal.js?v=b0b8c942d4').catch(err => console.error('o portal não carregou:', err));
  await Promise.all([estadios, arredores, doJogo, doPortal]);
  ligar();
  /* as roupas de torcida dos bonecos (22/12/2026): o desenho, o corte, os uniformes dos times, as mascotes e a bandeira, os mesmos arquivos da vitrine
     (bonecos.html). Descem depois do menu, junto com o boneco, que não monta sem elas */
  const roupas = Promise.all(['../js/diajogo/camisas_org.js?v=b0b8c942d4', '../js/diajogo/bandeiras.js?v=b0b8c942d4', '../js/diajogo/roupas3.js?v=b0b8c942d4', '../dados/uniformes.js?v=b0b8c942d4', '../dados/mascotes.js?v=b0b8c942d4']
    .map(src => carregarScript(src).catch(err => console.error('as roupas não carregaram:', err))));
  /* o boneco das cenas de imagem (os dois níveis afinados, em base64) */
  if (!TO.dados.bonecoPertoGLB) await carregarScript('dados/boneco_glb.js?v=b0b8c942d4').catch(() => {});
  await roupas;
  await import('./bonecos3_global.js?v=b0b8c942d4').catch(err => console.error('o boneco das cenas não carregou:', err));
  /* A BRIGA EM 3D, EM TERCEIRA PESSOA (21/12/2026): a cena de briga abre
     no palco 3D (briga3d.js) — sem esperar: até ele carregar, a briga
     abre na cena de cima, como sempre */
  import('./briga3d.js?v=b0b8c942d4').catch(err => console.error('a briga em 3D não carregou:', err))
    /* e o jogo assistido abre dentro do estádio (estadio3d.js), que entra na mesma porta, depois da briga */
    .then(() => import('./estadio3d.js?v=b0b8c942d4')).catch(err => console.error('o estádio em 3D não carregou:', err));
}

function ligar() {
  const E = () => TO.estado && TO.estado.E;
  const jogo = document.getElementById('jogo');
  const minutoDe = h => { const m = /^(\d\d?):(\d\d)/.exec(String(h || '')); return m ? +m[1] * 60 + +m[2] : null; };
  const hhmmDe = min => String(Math.floor(min / 60)).padStart(2, '0') + ':' + String(Math.round(min) % 60).padStart(2, '0');
  /* A PARTIDA CAI PERTO DA HORA DO JOGO, SEM SPOILER (28/09 e 06/10/2026):
     o cartão "Hoje tem…, Iniciar partida" cai 75 minutos antes da bola, e o
     que entrou na fila depois dele (a matéria da rodada com o placar, o
     almanaque do campeão) segue atrás — o cartão é decisão, e segura a fila
     até o apito */
  function horaDaPartida(e) {
    try {
      const fila = e.feedFila || [], hoje = (e.data && e.data.absoluto) || 0, j = e.proximoJogo;
      const m = fila.find(x => x && x.kind === 'partida' && x.quando && x.quando.abs === hoje);
      const bola = j && j.dia === e.data.dia ? minutoDe(j.hora) : null;
      if (!m || bola == null) return;
      const hora = Math.max(8 * 60, bola - 75);
      m.hora = hhmmDe(hora);
      for (const x of fila.slice(fila.indexOf(m) + 1))
        if (x && x.quando && x.quando.abs === hoje && (minutoDe(x.hora) || 0) < hora) x.hora = m.hora;
      const doDia = fila.filter(x => x.quando && x.quando.abs === hoje), resto = fila.filter(x => !(x.quando && x.quando.abs === hoje));
      doDia.sort((a, b) => (minutoDe(a.hora) || 0) - (minutoDe(b.hora) || 0));
      fila.length = 0; fila.push(...doDia, ...resto);
    } catch (err) { console.error('a hora da partida:', err); }
  }
  /* o que o relógio do jogo pergunta a cada dia que vira (jogo.js, `ritmoDoDia`) */
  TO.ritmoDoDia = { virouDia: horaDaPartida };
  /* dentro da partida (a casca do jogo à mostra) ou no menu: é o que as folhas de estilo olham */
  const conferirTela = () => {
    const emJogo = !!jogo && !jogo.classList.contains('oculto');
    document.body.classList.toggle('j3d-em-jogo', emJogo);
    document.body.classList.toggle('j3d-entre-jogos', emJogo);
  };
  if (jogo) new MutationObserver(conferirTela).observe(jogo, { attributes: true, attributeFilter: ['class'] });
  conferirTela();
}

/* O MEDIDOR DE QUADROS (28/12/2026): só com `?quadros=1` no endereço, pra medir a briga num celular de verdade. No canto de cima: os
   quadros por segundo do último segundo e, da cena que está aberta, a média e o pior segundo (sem os 3 primeiros, que são da carga) */
function medirQuadros() {
  const e = document.createElement('div');
  e.id = 'medidorDeQuadros';
  e.style.cssText = 'position:fixed;left:0;top:0;z-index:99999;pointer-events:none;background:rgba(0,0,0,.75);color:#7dff9a;font:12px/1.3 monospace;padding:3px 6px;white-space:pre';
  document.body.appendChild(e);
  let n = 0, de = performance.now(), cena = null, seg = [];
  const passo = agora => {
    n++;
    if (agora - de >= 1000) {
      const fps = n * 1000 / (agora - de), aberta = document.body.classList.contains('em-cena'), A = TO.diaJogo && TO.diaJogo.arredores, P = TO.diaJogo && TO.diaJogo.ponte;
      const J = aberta && P && P.J;
      if (J && cena !== J) { cena = J; seg = []; }
      if (J) seg.push(fps);
      const s = seg.slice(3), media = s.length ? s.reduce((a, b) => a + b, 0) / s.length : 0;
      e.textContent = fps.toFixed(0) + ' q/s' + (J ? '  ' + (A.D.id || 'arredores') + (P.tres ? ' 3D ' + ((TO.jogo3d.briga3d.palco || {}).qualidade || '') : ' 2D') + ', ' + J.discos.length + ' pessoas' : '') +
        (s.length ? '\nmédia ' + media.toFixed(0) + ', pior ' + Math.min(...s).toFixed(0) + ' em ' + s.length + ' s' : '');
      n = 0; de = agora;
    }
    requestAnimationFrame(passo);
  };
  requestAnimationFrame(passo);
}

montarJogo().then(() => { if (/[?&]quadros=1/.test(location.search)) medirQuadros(); }).catch(err => console.error('o jogo não montou:', err));
