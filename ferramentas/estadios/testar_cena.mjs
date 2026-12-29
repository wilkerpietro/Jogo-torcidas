#!/usr/bin/env node
/* =========================================================
   TESTE DAS DUAS CENAS DE UM ESTÁDIO, NO JOGO DE VERDADE (cenario3d/jogo.html)

   Para cada estádio:
   (1) OS ARREDORES — a chegada: cada bonde nasce na ponta de uma rua, anda até
       o portão dele, entra e aparece no lugar dele na arquibancada. A cena abre
       pelo mesmo caminho da "Bancada da Chegada" do dono
       (ferramentas/chegada/chegada.js): `TO.tela.abrirBrigaNoEstadio` com o
       palco trocado na hora de montar (local 'arredores', `estadioLP` = os
       arredores de verdade do mandante, clima de paz). As torcidas e os efetivos
       são os da mensagem da partida do dia de jogo de verdade.
   (2) O JOGO DENTRO DO ESTÁDIO — o fluxo do jogo inteiro: jogo novo pela tela
       de seleção, os dias passam até o primeiro jogo em casa (a mesma régua de
       ferramentas/simular_mundo.js: decisão pendente vira "deixar pra lá"), o
       botão "Iniciar partida" da mensagem abre o itinerário, e na parada do jogo
       a arquibancada monta com cada torcida no seu setor (itnPartida →
       widgetPartida + montarArquibancada). A partida é pausada pelo botão do
       placar de TV pra dar tempo das fotos.

   Nada no repositório é alterado: tudo roda na página, por fora.

   Uso (servidor da raiz no ar em 127.0.0.1:8799):
     node ferramentas/estadios/testar_cena.mjs estadio-castelao
     node ferramentas/estadios/testar_cena.mjs estadio-castelao,estadio-maracana estadio-mineirao
     node ferramentas/estadios/testar_cena.mjs --todos                      (todo estádio com arredores de verdade)
   Opções:
     --saida=<pasta>        onde gravar (padrão: /tmp/teste_cenas); uma subpasta por estádio
     --url=<raiz>           padrão http://127.0.0.1:8799
     --vel=1|2|4            relógio da cena de arredores (padrão 2; o 4× só existe com os comandos)
     --tempo=<s>            tempo de cena (s de jogo) dos arredores antes de desistir (padrão 200: o jogo força a
                            entrada de quem empacou 150 s depois da ordem de entrar)
     --so=arredores|estadio só uma das cenas
     --palco3d              os arredores no palco 3D (o estádio precisa do modelo publicado)
     --torcida=<id>         a nossa torcida (padrão: a maior do clube da casa)
     --visitante=<id>       a nossa torcida, brasileira, jogando FORA nesse estádio: o dia anda até o jogo (os três genéricos, da
                            Libertadores e da Sul-Americana: o clube de lá não tem jogo em casa na agenda de quem começa nele)
     --largura=1440 --altura=900   tamanho da janela
   Sai 0 se todas as cenas passaram, 1 se alguma falhou.
   ========================================================= */
import { createRequire } from 'module';
import fs from 'fs';
import path from 'path';
import { fileURLToPath, pathToFileURL } from 'url';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const AQUI = path.dirname(fileURLToPath(import.meta.url));
const REPO = process.env.REPO || path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

/* ---------- argumentos ---------- */
const OPC = { saida: path.join(process.env.TMPDIR || '/tmp', 'teste_cenas'), url: 'http://127.0.0.1:8799', vel: 2, tempo: 200, so: null, torcida: null, visitante: null, palco3d: false, largura: 1440, altura: 900, todos: false };
const IDS = [];
for (const a of process.argv.slice(2)) {
  const m = /^--([a-z0-9]+)(?:=(.*))?$/.exec(a);
  if (m) { const [, k, v] = m; if (k === 'todos' || k === 'palco3d') OPC[k] = true; else if (k in OPC) OPC[k] = typeof OPC[k] === 'number' ? +v : v; else { console.error('opção desconhecida: ' + a); process.exit(2); } }
  else IDS.push(...a.split(',').map(s => s.trim()).filter(Boolean));
}
if (!IDS.length && !OPC.todos) { console.error('uso: node ferramentas/estadios/testar_cena.mjs <estadio-id>[,<estadio-id>...] [--todos] [--saida=pasta]'); process.exit(2); }
const URL_JOGO = OPC.url.replace(/\/$/, '') + '/cenario3d/jogo.html';

/* as fichas (pros ângulos de cada setor, a chave `jogo`); sem elas o teste segue, só não confere o ângulo da ficha */
let FICHAS = {};
try { ({ FICHAS } = await import(pathToFileURL(path.join(REPO, 'ferramentas/estadios/fichas.mjs')).href)); }
catch (e) { console.warn('fichas não carregaram (o ângulo da ficha não será conferido): ' + e.message); }

const T0 = Date.now();
const log = (...a) => console.log(`[${((Date.now() - T0) / 1000).toFixed(0).padStart(4)}s]`, ...a);
const espera = ms => new Promise(r => setTimeout(r, ms));

/* =========================================================
   A PÁGINA
   ========================================================= */
/* o ruído do SwiftShader quando a página tira foto do WebGL não é erro do jogo */
const RUIDO = /GPU stall due to ReadPixels|GL Driver Message|Automatic fallback to software WebGL/i;
/* os avisos do jogo que dizem algo sobre as cenas */
const AVISO_DO_JOGO = /\[cena\]|PORTÃO|bonecos|não montou|não carregou|indisponível|perdeu o contexto|\[relógio\]|arquibancada:/i;

async function abrirPagina(nav) {
  const pg = await nav.newPage({ viewport: { width: OPC.largura, height: OPC.altura }, deviceScaleFactor: 1 });
  const C = { fase: 'carregando', erros: [], avisos: [], falhas: [], imagens: {} };
  const t = () => +((Date.now() - T0) / 1000).toFixed(1);
  pg.on('console', m => {
    const tx = m.text();
    if (RUIDO.test(tx)) return;
    if (m.type() === 'error') C.erros.push({ fase: C.fase, t: t(), tipo: 'console', texto: tx.slice(0, 600) });
    else if (m.type() === 'warning' && AVISO_DO_JOGO.test(tx)) C.avisos.push({ fase: C.fase, t: t(), texto: tx.slice(0, 600) });
  });
  pg.on('pageerror', e => C.erros.push({ fase: C.fase, t: t(), tipo: 'pageerror', texto: String(e && (e.stack || e.message) || e).slice(0, 900) }));
  pg.on('requestfailed', r => { const u = r.url(); if (/^data:/.test(u)) return; C.falhas.push({ fase: C.fase, url: u.slice(0, 200), erro: (r.failure() || {}).errorText, externo: !u.startsWith(OPC.url) }); });
  pg.on('response', r => {
    const u = r.url();
    if (/\/img\/cenas\//.test(u)) C.imagens[u.replace(OPC.url, '')] = r.status();
    if (r.status() >= 400 && u.startsWith(OPC.url)) C.falhas.push({ fase: C.fase, url: u.slice(0, 200), erro: 'HTTP ' + r.status(), externo: false });
  });
  await pg.goto(URL_JOGO, { waitUntil: 'load', timeout: 120000 });
  await pg.waitForFunction(() => window.TO && TO.tela && TO.diaJogo && TO.diaJogo.ponte && TO.diaJogo.arredores && TO.mundo && TO.estado, null, { timeout: 120000 });
  /* o palco 3D (briga3d.js) e os bonecos entram sem esperar o jogo: espera os dois */
  await pg.evaluate(async () => { try { if (TO.jogo3d && TO.jogo3d.briga3d) await TO.jogo3d.briga3d.pronto; } catch (e) {} });
  await pg.waitForFunction(() => !!(TO.diaJogo && TO.diaJogo.bonecos3), null, { timeout: 60000 }).catch(() => {});
  C.fase = 'preparo';
  return { pg, C };
}

/* o clube da casa do estádio (a mesma busca do jogo, `estadioLowPolyDe` em jogo.js) e a nossa torcida */
async function escolherTorcida(pg, est, torcidaPedida) {
  return pg.evaluate(([est, pedida, fora]) => {
    const LP = TO.dados.estadiosLowPoly || {}, AR = TO.dados.arredoresReais || {}, lp = LP[est];
    if (!lp) return { erro: `"${est}" não existe em TO.dados.estadiosLowPoly (dados/estadios_cenas.js)` };
    /* a regra do jogo desde 24/12 (o clube na casa dele): vale a ficha em que o clube é o PRIMEIRO dos `clubes`; sem ela, a primeira que o tem */
    const doClube = c => { let outro = null; for (const id in LP) if (!id.includes('@')) { const cc = LP[id].clubes || []; if (cc[0] === c) return id; if (!outro && cc.includes(c)) outro = id; } return outro; };
    const clubes = lp.clubes || [];
    const resolve = clubes.map(c => ({ clube: c, estadioDoClube: doClube(c) }));
    let o = pedida ? TO.mundo.torcida(pedida) : null;
    let clube = o ? o.clubeId : clubes.find(c => doClube(c) === est);
    if (fora) clube = o && o.clubeId;
    if (!clube) return { erro: 'nenhum clube abre este estádio como casa (estadioLowPolyDe acha outro antes)', resolve };
    if (!o) o = TO.mundo.selecionaveis().filter(x => x.clubeId === clube).sort((a, b) => (b.membros || 0) - (a.membros || 0))[0];
    if (!o) return { erro: 'o clube ' + clube + ' não tem torcida selecionável', resolve };
    const t = TO.mundo.time(clube) || {};
    return { estadio: est, nome: lp.nome, clubes, resolve, temArredores: !!AR[est], clube, clubeNome: t.nome, divisao: t.divisao, pais: TO.competicoes.paisDe(t),
             torcida: o.id, torcidaNome: o.nome, setorDaTorcida: (lp.cena || {}).setorDaTorcida || null, setores: lp.setores || null };
  }, [est, OPC.visitante || torcidaPedida || null, !!OPC.visitante]);
}

/* JOGO NOVO PELA TELA DE SELEÇÃO: país → liga → clube → torcida → presidente → Começar */
async function novoJogo(pg, esc) {
  await pg.click('#btNovoJogo');
  await pg.waitForTimeout(300);
  const clicar = txt => pg.evaluate(t => {
    const norm = x => String(x).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim(), alvo = norm(t);
    const bs = [...document.querySelectorAll('#telaSelecao button.torcida-opcao')].filter(b => b.offsetParent && !b.disabled)
      .map(b => ({ b, nm: norm((b.querySelector('.nm') || b).textContent) }));
    const b = bs.find(x => x.nm === alvo) || bs.filter(x => alvo.includes(x.nm) || x.nm.includes(alvo)).sort((p, q) => q.nm.length - p.nm.length)[0];
    if (b) { b.b.click(); return b.nm; } return null;
  }, txt);
  const passos = [];
  for (const [rot, txt] of [['país', esc.pais], ['liga', esc.divisao], ['clube', esc.clubeNome], ['torcida', esc.torcidaNome]]) {
    const r = await clicar(txt);
    passos.push(rot + ': ' + (r || '(não estava na lista)'));
    await pg.waitForTimeout(250);
  }
  if (await pg.isVisible('#btSelecionarTorcida')) { await pg.click('#btSelecionarTorcida'); await pg.waitForTimeout(250); }
  if (!(await pg.isVisible('#btComecarPartida'))) throw new Error('a tela de seleção não chegou no presidente (' + passos.join(' · ') + ')');
  await pg.click('#btComecarPartida');
  await pg.waitForFunction(() => TO.estado.E && TO.estado.E.torcida && !(document.getElementById('jogo') || { classList: { contains: () => false } }).classList.contains('oculto'), null, { timeout: 30000 });
  await pg.waitForTimeout(800);
  const quem = await pg.evaluate(() => TO.estado.E.torcida.id);
  if (quem !== esc.torcida) throw new Error(`o jogo começou com ${quem}, não com ${esc.torcida}`);
  /* o convite do tutorial: "Já sei jogar" */
  await pg.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => x.offsetParent && /já sei jogar/i.test(x.textContent)); if (b) b.click(); });
  await pg.waitForTimeout(300);
  return passos;
}

/* OS DIAS PASSAM ATÉ O JOGO EM CASA (a régua de ferramentas/simular_mundo.js) e a mensagem da partida cai no feed */
async function irAoDiaDoJogo(pg, alvo, foraEm) {
  return pg.evaluate(([alvo, foraEm]) => {
    const E = TO.estado.E;
    TO.tela.pausarTempo('teste');
    let ag = TO.competicoes.agendaDoClube(E, E.torcida.clubeId) || [], dias = 0;
    const deixarPraLa = () => {
      for (const m of E.feed) if (m.peso === 'decisao' && !m.respondido) {
        if (m.kind === 'partida') TO.feed.encerrarPartida(E, m.id); else m.respondido = { botao: 'teste', rot: '—' };
      }
      if (E.reuniao) for (const it of E.reuniao.pauta) if (!it.decidido) it.decidido = { botao: 'teste', rot: '—' };
    };
    const umDia = () => { deixarPraLa(); TO.tela.passarUmDia(E); dias++; for (let k = 0; k < 40 && TO.feed.pendentes(E) > 0 && !TO.feed.travado(E); k++) TO.feed.dropar(E); };
    /* (o jogo fora, num genérico: o adversário só aparece quando a copa sorteia; o dia anda até lá) */
    const LP = TO.dados.estadiosLowPoly || {}, la = a => !a.casa && !a.neutro && ((LP[foraEm] || {}).clubes || []).includes(a.adversario) && (a.semana > E.data.semana || (a.semana === E.data.semana && a.dia >= E.data.dia));
    for (; foraEm && !ag.some(la) && dias < 330; ag = TO.competicoes.agendaDoClube(E, E.torcida.clubeId) || []) umDia();
    const j = foraEm ? ag.filter(la).sort((a, b) => a.semana - b.semana || a.dia - b.dia)[0] : alvo ? ag.find(a => a.semana === alvo.semana && a.dia === alvo.dia)
                   : ag.find(a => a.casa && (a.semana > E.data.semana || (a.semana === E.data.semana && a.dia >= E.data.dia)));
    if (!j) return { erro: foraEm ? 'nesta temporada a copa não levou a nossa torcida a este estádio (o sorteio muda a cada jogo novo: rode de novo)' : alvo ? 'o jogo pedido não está na agenda' : 'sem jogo em casa na agenda' };
    while (!(E.data.semana === j.semana && E.data.dia === j.dia) && dias < 400 + (foraEm ? 330 : 0)) {
      umDia();
    }
    if (!(E.data.semana === j.semana && E.data.dia === j.dia)) return { erro: 'não chegou no dia do jogo', dias };
    /* no dia: o que trava a fila sai, e a partida cai no feed */
    let m = null;
    for (let v = 0; v < 80 && !m; v++) {
      m = E.feed.find(x => x.kind === 'partida' && !x.respondido && x.dados && x.dados.casaId);
      if (m) break;
      for (const x of E.feed) if (x.peso === 'decisao' && !x.respondido && x.kind !== 'partida') x.respondido = { botao: 'teste', rot: '—' };
      if (!TO.feed.dropar(E) && !TO.feed.pendentes(E)) break;
    }
    TO.tela.atualizarFeed();
    if (!m) return { erro: 'a mensagem da partida não apareceu no dia do jogo', dias };
    const d = m.dados;
    return { dias, data: Object.assign({}, E.data), jogo: { semana: j.semana, dia: j.dia, hora: j.hora, comp: j.comp || j.compId, fase: j.fase || '', casa: j.casa, adversario: j.adversario },
             partida: { id: m.id, texto: m.texto, dados: { casa: d.casa, fora: d.fora, casaId: d.casaId, foraId: d.foraId, somosCasa: d.somosCasa, mapa: d.mapa, estadio: d.estadio,
               presenca: (d.presenca || []).map(p => ({ id: p.id, nome: p.nome, n: p.n, casa: p.casa })) } },
             cenaEsperada: TO.tela.cenaDoEstadio(E, d) };
  }, [alvo || null, foraEm || null]);
}

/* =========================================================
   O QUE SE MEDE NOS DISCOS (os torcedores da cena)
   ========================================================= */
/* um retrato de cada bonde (spawn): quantos, de que torcida, quantos na rua, quantos entraram, quantos na
   arquibancada, quantos fora (caídos/presos/fugiram) e a distância média ao portão de quem ainda está na rua */
const fnRetrato = () => {
  const P = TO.diaJogo.ponte, J = P.J, A = TO.diaJogo.arredores, D = A.D;
  if (!J) return null;
  const por = {};
  for (const d of J.discos) {
    const b = por[d.spawn] = por[d.spawn] || { n: 0, rua: 0, entrou: 0, arq: 0, fora: 0, emperro: 0, lado: d.lado, meu: false, torcidas: {}, somaDist: 0, nDist: 0, portao: d.entrada, naRua: [], ramos: {}, entraEm: null };
    if (d.porEmperro) b.emperro++;
    if (d.vivo && !d.entrou) { const r = (d._ramo || '?') + (d.vadiando ? '/vad' : '') + (d.entrando ? '/ent' : ''); b.ramos[r] = (b.ramos[r] || 0) + 1; }
    if (d.entraEm != null) b.entraEm = b.entraEm == null ? +d.entraEm.toFixed(1) : Math.min(b.entraEm, +d.entraEm.toFixed(1));
    b.n++; if (d.doJogador) b.meu = true; if (b.humor === undefined) { const x = (J.bondes || {})[d.spawn] || {}; b.humor = [x.humor || '-', x.alvo || '-', x.agirEm != null ? +x.agirEm.toFixed(0) : '-', J.paz ? 'paz' : 'sem paz'].join('/'); }
    const tid = d.torcidaId || d.torcida || '?'; b.torcidas[tid] = (b.torcidas[tid] || 0) + 1;
    if (d.naArquibancada) b.arq++;
    if (d.entrou) b.entrou++; else if (d.vivo) b.rua++; else b.fora++;
    if (d.vivo && !d.entrou) {
      const e = (D.entradas || []).find(x => x.id === d.entrada) || (D.entradas || []).find(x => x.lado === d.lado);
      if (e) { b.somaDist += Math.hypot(d.x - e.x, d.y - e.y); b.nDist++; }
      if (b.naRua.length < 4) b.naRua.push({ x: Math.round(d.x), y: Math.round(d.y), distPortao: e ? Math.round(Math.hypot(d.x - e.x, d.y - e.y)) : null,
        noChao: A.caminhavel(d.x, d.y), entrando: !!d.entrando, vadiando: !!d.vadiando, fugindo: !!d.fugindo, travado: +(d.travado || 0).toFixed(1), lider: !!d.lider,
        comFaixa: !!d.comFaixa, ramo: d._ramo || null });
    }
  }
  for (const b of Object.values(por)) { b.dist = b.nDist ? Math.round(b.somaDist / b.nDist) : null; delete b.somaDist; delete b.nDist; if (b.rua > 3) b.naRua = []; }
  return { t: +J.t.toFixed(1), entrarAte: J.entrando ? +J.entrarAte.toFixed(1) : null, fase: J.fase, acabou: J.acabou ? (J.acabou.motivo || true) : null, entrando: !!J.entrando, vel: P.velocidade, por };
};

/* a foto da cena: quem está onde (pra conferir o setor no estádio e o chão em todo lugar) */
const fnPosicoes = () => {
  const J = TO.diaJogo.ponte.J, A = TO.diaJogo.arredores, D = A.D;
  const grupos = {};
  for (const d of J.discos) {
    const g = grupos[d.spawn] = grupos[d.spawn] || { lado: d.lado, xs: [], ys: [], noChao: 0, n: 0, torcidas: {} };
    g.n++; g.xs.push(Math.round(d.x)); g.ys.push(Math.round(d.y));
    if (A.caminhavel(d.x, d.y)) g.noChao++;
    const tid = d.torcidaId || d.torcida || '?'; g.torcidas[tid] = (g.torcidas[tid] || 0) + 1;
  }
  return { W: A.W, H: A.H, spawns: (D.spawns || []).map(s => ({ id: s.id, lado: s.lado, x: s.x, y: s.y, entrada: s.entrada })),
           entradas: (D.entradas || []).map(e => ({ id: e.id, rot: e.rot, lado: e.lado, x: e.x, y: e.y })), grupos };
};

const ang = (x, y, cx, cy) => { let a = Math.atan2(cy - y, x - cx) * 180 / Math.PI; return (a + 360) % 360; };
const dentroDoArco = (a, de, ate, folga = 0) => { const lo = de - folga, larg = (ate - de) + 2 * folga; return ((a - lo) % 360 + 360) % 360 <= larg; };
const difAng = (a, b) => { const d = Math.abs(((a - b) % 360 + 540) % 360 - 180); return Math.round(d); };

/* =========================================================
   (1) OS ARREDORES — a chegada
   ========================================================= */
async function cenaArredores(pg, C, dir, esc, dia) {
  const R = { ok: false, status: 'falhou', alertas: [], mecanismo: 'TO.tela.abrirBrigaNoEstadio + troca do palco na montagem (a Bancada da Chegada, ferramentas/chegada/chegada.js): local "arredores", estadioLP = arredores de verdade do mandante, clima de paz; efetivos = mensagem da partida do dia de jogo', fotos: [], problemas: [] };
  C.fase = 'arredores';
  const aberto = await pg.evaluate(d => {
    const P = TO.diaJogo.ponte, RL = TO.relacoes, LP = TO.dados.estadiosLowPoly, AR = TO.dados.arredoresReais || {};
    /* o estádio do mandante e a variação dos arredores (as mesmas regras de montarCena / varianteDoEstadio, jogo.js ~76863 e ~77199) */
    /* (a regra do jogo desde 24/12/2026: o clássico com cena própria num estádio vai pra ele; senão a ficha em que o mandante
       é o primeiro dos clubes; senão a primeira que o tem) */
    let lp = null, outro = null;
    if (d.foraId) for (const id in LP) { const p = id.split('@'); if (p.length === 3 && p[1] === d.casaId && p[2] === d.foraId && LP[p[0]]) { lp = p[0]; break; } }
    if (!lp) { for (const id in LP) if (!id.includes('@')) { const c = LP[id].clubes || []; if (c[0] === d.casaId) { lp = id; break; } if (!outro && c.includes(d.casaId)) outro = id; } lp = lp || outro; }
    if (!lp || !AR[lp]) return { erro: 'o mandante não tem arredores de verdade (TO.dados.arredoresReais)', lp };
    const variante = (d.foraId && AR[lp + '@' + d.casaId + '@' + d.foraId]) ? lp + '@' + d.casaId + '@' + d.foraId
                   : AR[lp + '@' + d.casaId] ? lp + '@' + d.casaId : lp;
    /* como na bancada: todo mundo que está na presença desce (no jogo a aliada do rival fica na cadeira) e a ordem é por
       tamanho; as duas regras saem só durante a montagem */
    const guardado = { rd: RL.relacaoDelas, mr: RL.ehMaiorRival, montar: P.montar };
    RL.relacaoDelas = () => -100; RL.ehMaiorRival = () => false;
    P.montar = function (m) {
      P.montar = guardado.montar;
      const c = m.config;
      c.local = 'arredores'; c.estadioLP = variante; delete c.setores;
      c.intencao = 'paz'; c.paz = true;
      /* (`--palco3d`: a mesma cena no palco 3D, como em montarCena, quando o estádio tem o modelo publicado — publicar3d.js) */
      const P3 = d.palco3d && TO.jogo3d.palcoDe('arredores', c);
      if (P3 && P3.renderizador && P3.local) { const q = i => document.getElementById(i); for (const i of ['djPrincipal3d', 'djSobre']) if (q(i)) q(i).hidden = true; q('djPrincipal').hidden = false; c.local = P3.local; m.canvas = q('djPrincipal'); m.tres = true; m.renderizador = P3.renderizador; m.sobreGL = null; m.bonecos = false; }
      return guardado.montar.call(P, m);
    };
    let erro = null;
    try { TO.tela.abrirBrigaNoEstadio({ id: 90000 + Math.floor(Math.random() * 9999), dados: JSON.parse(JSON.stringify(d)) }, () => {}); }
    catch (e) { erro = String(e && e.stack || e); }
    finally { RL.relacaoDelas = guardado.rd; RL.ehMaiorRival = guardado.mr; if (P.montar !== guardado.montar) P.montar = guardado.montar; }
    const A = TO.diaJogo.arredores;
    return { erro, lp, variante, rodando: P.rodando, temJ: !!P.J, discos: P.J ? P.J.discos.length : 0,
             bondes: ((P.config || {}).bondes || []).map(b => ({ lado: b.lado, id: b.id, nome: b.nome, n: b.n, nossa: !!b.nossa })),
             cenaUsada: Object.keys(AR).find(k => AR[k] === A.D) || (A.D.blender ? A.D.blender.replace(/-3d$/, '') + (variante.includes('@') ? variante.slice(variante.indexOf('@')) : '') : null), nomeCena: A.D.nome, imagem: A.D.imagem, W: A.W, H: A.H,
             em3d: P.tres, bonecos: P.bonecos };
  }, Object.assign({ palco3d: OPC.palco3d }, dia.partida.dados));
  Object.assign(R, { esperada: aberto.variante, cenaUsada: aberto.cenaUsada, nomeCena: aberto.nomeCena, imagem: aberto.imagem, tamanho: [aberto.W, aberto.H],
                     em3d: aberto.em3d, bonecos3d: aberto.bonecos, bondesPedidos: aberto.bondes });
  if (aberto.erro || !aberto.temJ || !aberto.discos) {
    R.problemas.push('a cena não abriu: ' + (aberto.erro || 'sem discos'));
    await pg.screenshot({ path: path.join(dir, 'arredores_erro.png') }); R.fotos.push('arredores_erro.png');
    return R;
  }
  /* a foto de fundo carregou? */
  const imgOk = await pg.waitForFunction(() => TO.diaJogo.arredores.imagemOk, null, { timeout: 20000 }).then(() => true).catch(() => false);
  R.imagemCarregou = imgOk;
  R.imagemHttp = Object.entries(C.imagens).filter(([u]) => aberto.imagem && u.includes(aberto.imagem.split('?')[0])).map(([u, s]) => s)[0] || null;
  R.cenaCerta = aberto.cenaUsada === aberto.variante && String(aberto.cenaUsada || '').split('@')[0] === esc.estadio;
  if (!R.cenaCerta) R.problemas.push(`cena errada: abriu ${aberto.cenaUsada}, esperava ${aberto.variante}`);
  if (!imgOk) R.problemas.push('a foto dos arredores não carregou (' + aberto.imagem + ')');
  /* no palco 3D: o modelo montou? quanto desenha? e as fotos de perto e do alto */
  if (OPC.palco3d) {
    const palco = await pg.evaluateHandle(() => TO.diaJogo.ponte.config && TO.jogo3d.palcoDe('arredores', Object.assign({}, TO.diaJogo.ponte.config)).renderizador);
    const ok = await pg.waitForFunction(q => q._dbg && q._dbg.cenario && q._dbg.cenario.grupo.children[0].name !== undefined, palco, { timeout: 60000 }).then(() => true).catch(() => false);
    if (!ok || !aberto.em3d) R.problemas.push('o modelo 3D não montou');
    for (const v of ['perto', 'alto']) { await pg.waitForTimeout(2500); await pg.screenshot({ path: path.join(dir, `arredores_3d_${v}.png`) }); R.fotos.push(`arredores_3d_${v}.png`);
      (R.palco3d = R.palco3d || {})[v] = await pg.evaluate(q => { const i = q._dbg.renderer.info; q._dbg.renderer.info.autoReset = true; q._dbg.renderer.setRenderTarget(null); q._dbg.renderer.render(q._dbg.cena, q._dbg.cam); return { chamadas: i.render.calls, triangulos: i.render.triangles, texturas: i.memory.textures }; }, palco); await pg.evaluate(q => q.trocarCamera(), palco); }
    /* (sem placa de vídeo o desenho come o relógio do teste: depois das fotos o jogo segue sem desenhar; as fotos seguintes saem paradas) */
    await pg.evaluate(q => { q._dbg.renderer.render = () => {}; }, palco);
  }
  await pg.waitForTimeout(1500);
  const inicio = await pg.evaluate(fnRetrato), pos0 = await pg.evaluate(fnPosicoes);
  if (process.env.ROTAS) R.rotas = await pg.evaluate(() => {
    const J = TO.diaJogo.ponte.J, A = TO.diaJogo.arredores, D = A.D, out = {};
    for (const s of D.spawns) {
      const e = D.entradas.find(x => x.id === s.entrada); if (!e) continue;
      const c = A.campoDaEntrada(e.id, J.grades, J.versaoGrades);
      let x = s.x, y = s.y; const pts = [[Math.round(x), Math.round(y)]]; let L = 0, fim = 'chegou';
      for (let k = 0; k < 4000; k++) {
        if (Math.hypot(x - e.x, y - e.y) < 30) break;
        const p = c.passo(x, y); if (p.semRota) { fim = 'semRota'; break; } if (!p.dx && !p.dy) { fim = 'parou'; break; }
        x += p.dx * 8; y += p.dy * 8; L += 8; if (k % 12 === 0) pts.push([Math.round(x), Math.round(y)]);
        if (k === 3999) fim = 'longe';
      }
      out[s.id] = { entrada: e.id, comprimento: L, fim, pts };
    }
    return out;
  });
  R.selados = await pg.evaluate(() => (TO.diaJogo.ponte.J.portoesSelados || []).map(p => `${p.spawn} → ${p.portao} (${p.motivo})`));
  if (R.selados.length) R.alertas.push('PORTÃO SELADO (aviso do jogo): ' + R.selados.join('; '));
  R.hud = await pg.evaluate(() => (document.getElementById('djFaixa') || {}).innerText || '').then(s => s.replace(/\s+/g, ' ').trim().slice(0, 300));
  /* nasceram no chão? */
  R.nascimento = Object.fromEntries(Object.entries(pos0.grupos).map(([k, g]) => [k, { lado: g.lado, n: g.n, torcidas: g.torcidas, noChao: g.noChao,
    portao: (pos0.spawns.find(s => s.id === k) || {}).entrada || null }]));
  for (const [k, g] of Object.entries(pos0.grupos)) if (g.noChao < g.n) R.problemas.push(`${k}: ${g.n - g.noChao} de ${g.n} nasceram fora do chão andável`);
  /* os efetivos batem com a presença? */
  const porLado = l => R.bondesPedidos.filter(b => b.lado === l).reduce((s, b) => s + Math.max(1, Math.round(b.n)), 0);
  const nasc = l => Object.values(pos0.grupos).filter(g => g.lado === l).reduce((s, g) => s + g.n, 0);
  R.efetivo = { mandante: { pedido: porLado('mandante'), nasceu: nasc('mandante') }, visitante: { pedido: porLado('visitante'), nasceu: nasc('visitante') } };
  for (const l of ['mandante', 'visitante']) if (R.efetivo[l].nasceu < R.efetivo[l].pedido) R.problemas.push(`${l}: nasceram ${R.efetivo[l].nasceu} de ${R.efetivo[l].pedido}`);
  await pg.screenshot({ path: path.join(dir, 'arredores_1_inicio.png') }); R.fotos.push('arredores_1_inicio.png');

  /* o relógio da cena, pelo botão da tela (o setter `ponte.velocidade` quebra: jogo.js ~60210 lê `velocidades`, que não existe ali) */
  for (let i = 0; i < 3 && (await pg.evaluate(() => TO.diaJogo.ponte.velocidade)) !== OPC.vel; i++) {
    if (await pg.isVisible('#djVelocidade')) await pg.click('#djVelocidade'); else await pg.evaluate(() => TO.diaJogo.ponte.alternarVelocidade());
    await pg.waitForTimeout(100);
  }
  await pg.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
  R.relogio = await pg.evaluate(() => TO.diaJogo.ponte.velocidade);
  /* OS OUTROS ENTRAM LOGO (a opção "entrar logo" da bancada): cada escalão sai uns segundos depois do anterior em vez de esperar
     faltar 25 minutos pra bola; e o último do outro lado fica na rua, porque o jogo fecha a cena quando um lado não tem mais
     ninguém do lado de fora */
  R.seguraNaRua = await pg.evaluate(() => {
    const J = TO.diaJogo.ponte.J, ord = [...new Set(J.discos.map(d => d.spawn))];
    for (const d of J.discos) if (!d.doJogador && !d.lider && d.vadiando) d.entraEm = J.t + 2 + ord.indexOf(d.spawn) * 3 + Math.random() * 4;
    const outro = J.discos.filter(d => d.lado !== (J.ladoNosso || 'mandante') && d.vadiando);
    if (!outro.length) return null;
    const d = outro[outro.length - 1]; d.entraEm = Infinity; return d.spawn;
  });
  const t0 = inicio.t, amostras = [inicio];
  const marcos = {}; let mandouEntrar = false, fotoAndando = false, fotoEntrando = false, fim = null;
  const zoomLonge = async () => { await pg.evaluate(() => { TO.diaJogo.ponte.zoom = 0.2; }); await pg.waitForTimeout(700); };
  const limiteParede = Date.now() + (OPC.tempo / Math.max(1, OPC.vel)) * 1000 * 2.2 + 30000;
  while (Date.now() < limiteParede) {
    await pg.waitForTimeout(1000);
    const s = await pg.evaluate(fnRetrato);
    if (!s) { fim = 'a cena sumiu'; break; }
    amostras.push(s);
    for (const [k, b] of Object.entries(s.por)) {
      const mk = marcos[k] = marcos[k] || {};
      if (b.naRua.length) mk.retardatarios = { t: +(s.t - t0).toFixed(1), discos: b.naRua };
      if (b.entrou && mk.primeiraEntrada == null) mk.primeiraEntrada = +(s.t - t0).toFixed(1);
      if (b.entrou >= b.n - (k === R.seguraNaRua ? 1 : 0) - b.fora && mk.todosEntraram == null && b.entrou) mk.todosEntraram = +(s.t - t0).toFixed(1);
    }
    const dt = s.t - t0;
    if (!fotoAndando && dt >= 10) { fotoAndando = true; await zoomLonge(); await pg.screenshot({ path: path.join(dir, 'arredores_2_caminhando.png') }); R.fotos.push('arredores_2_caminhando.png'); }
    /* a nossa torcida vai pro portão pela ordem do jogador (o botão "Entrar pelo portão", que é o mesmo do ENTER) */
    if (!mandouEntrar && dt >= 12) {
      mandouEntrar = true;
      /* (com os comandos ligados o botão que aparece é o do painel #djCmd; o #djBtEntrar fica escondido. Na falta dos dois,
         a tecla Enter — tirando antes o foco do botão de velocidade, que senão também alterna o relógio) */
      R.comoMandouEntrar = null;
      for (const sel of ['#djCmd button[data-c="entrar"]', '#djBtEntrar']) {
        if (await pg.isVisible(sel) && await pg.isEnabled(sel)) { await pg.click(sel); R.comoMandouEntrar = 'clique em ' + sel; break; }
      }
      if (!R.comoMandouEntrar) { await pg.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur()); await pg.keyboard.press('Enter'); R.comoMandouEntrar = 'tecla Enter'; }
      R.ordemDeEntrarEm = +dt.toFixed(1);
    }
    const tot = Object.values(s.por).reduce((a, b) => a + b.n, 0), ent = Object.values(s.por).reduce((a, b) => a + b.entrou, 0);
    if (!fotoEntrando && fotoAndando && ent >= 0.6 * tot && !s.acabou) { fotoEntrando = true; await zoomLonge(); await pg.screenshot({ path: path.join(dir, 'arredores_3_entrando.png') }); R.fotos.push('arredores_3_entrando.png'); }
    if (s.acabou || s.fase !== 'ativo') { fim = 'a cena terminou: ' + s.acabou; break; }
    if (dt >= OPC.tempo) { fim = `tempo esgotado (${OPC.tempo} s de cena)`; break; }
  }
  if (!fim) fim = 'tempo de parede esgotado';
  if (!fotoEntrando) { await zoomLonge(); await pg.screenshot({ path: path.join(dir, 'arredores_3_entrando.png') }); R.fotos.push('arredores_3_entrando.png'); }
  await pg.waitForTimeout(800);
  await pg.screenshot({ path: path.join(dir, 'arredores_4_fim.png') }); R.fotos.push('arredores_4_fim.png');
  const ult = amostras[amostras.length - 1];
  /* (o que cada bonde estava fazendo, amostra a amostra: o humor dele e os ramos de decisão; explica quem não entrou) */
  R.conduta = Object.fromEntries(Object.keys(inicio.por).map(k => [k, amostras.map(a => a.por[k] && [a.t, a.por[k].humor, a.por[k].dist, JSON.stringify(a.por[k].ramos)].join(' ')).filter(Boolean)]));
  R.fim = fim; R.duracaoCena = +(ult.t - t0).toFixed(1);
  R.prazoDoJogo = ult.entrarAte != null ? +(ult.entrarAte - t0).toFixed(1) : null;
  R.relatorioAberto = await pg.evaluate(() => { const r = document.getElementById('telaRelatorio'); return !!r && !r.classList.contains('oculto'); });
  /* bonde a bonde: nasceu, andou pro portão, entrou e apareceu na arquibancada */
  R.bondes = {};
  for (const [k, b0] of Object.entries(inicio.por)) {
    const b = ult.por[k] || b0, mk = marcos[k] || {};
    const dists = amostras.map(a => a.por[k] && a.por[k].dist).filter(v => v != null);
    const segura = k === R.seguraNaRua ? 1 : 0;
    const esperado = b.n - segura;
    R.bondes[k] = { lado: b0.lado, nosso: b0.meu, torcidas: b0.torcidas, n: b0.n, portao: b0.portao, entraram: b.entrou, naArquibancada: b.arq, naRua: b.rua, fora: b.fora,
                    distanciaAoPortao: { inicio: dists[0] != null ? dists[0] : null, minima: dists.length ? Math.min(...dists) : null },
                    primeiraEntradaEm: mk.primeiraEntrada != null ? mk.primeiraEntrada : null, todosEntraramEm: mk.todosEntraram != null ? mk.todosEntraram : null,
                    entraramPorEmperro: b.emperro, seguradoNaRua: segura, ultimosNaRua: mk.retardatarios || null };
    if (b.emperro) R.alertas.push(`${k} (${Object.keys(b0.torcidas).join(',')}): ${b.emperro} disco(s) só entraram pela regra do emperro/prazo do jogo (travados perto do portão ou o prazo de 150 s estourou)`);
    /* (o bonde que o jogo sorteou pra brigar larga o portão na hora dele e vai atrás do rival: não é falha, desde que ande; parado, é) */
    if (/^atacar/.test(b.humor || '') && b.entrou < esperado) { const d5 = dists.slice(-5), andou = d5.length > 1 && Math.max(...d5) - Math.min(...d5) > 30;
      if (andou) { R.alertas.push(`${k} (${Object.keys(b0.torcidas).join(',')}): veio pra brigar e largou o portão (${b.entrou} de ${b.n} já tinham entrado)`); continue; } }
    const pct = esperado > 0 ? b.entrou / esperado : 1;
    if (b.entrou === 0) R.problemas.push(`${k} (${Object.keys(b0.torcidas).join(',')}): ninguém entrou pelo portão ${b0.portao}`);
    else if (pct < 0.9) R.problemas.push(`${k} (${Object.keys(b0.torcidas).join(',')}): só ${b.entrou} de ${esperado} entraram (${b.rua} ainda na rua, ${b.fora} fora)`);
    if (b.entrou && b.arq < b.entrou) R.problemas.push(`${k}: ${b.entrou - b.arq} entraram mas não apareceram na arquibancada`);
  }
  R.amostras = amostras.filter((a, i) => i % 3 === 0 || i === amostras.length - 1).map(a => ({ t: +(a.t - t0).toFixed(1), relogio: a.vel, por: Object.fromEntries(Object.entries(a.por).map(([k, b]) => [k, `${b.rua} rua / ${b.entrou} entraram / ${b.arq} arq / ${b.fora} fora · ${b.dist == null ? '-' : b.dist + ' px'}` + (process.env.RAMOS ? ' · t=' + a.t + ' entraEm=' + b.entraEm + ' ' + JSON.stringify(b.ramos || {}) : '')])) }));
  /* O LUGAR NA ARQUIBANCADA BATE NAS DUAS CENAS? O assento de cada bonde nos arredores (D.assentos: o vetor `raio` aponta
     pro meio do estádio) contra o setor dele na cena do estádio que o jogo vai abrir (ângulo em volta do meio do campo) */
  R.assentosVsEstadio = await pg.evaluate(([variante, cenaEst]) => {
    const a = (TO.dados.arredoresReais || {})[variante], e = (TO.dados.estadiosLowPoly || {})[cenaEst];
    if (!a || !a.assentos || !e || !e.cena) return null;
    const W = e.largura || 3072, H = e.altura || 2048, n = x => ((x % 360) + 360) % 360;
    const out = { cenaDoEstadio: cenaEst, setores: {}, maiorDiferenca: 0 };
    for (const s of e.cena.spawns || []) {
      const as = a.assentos[s.id]; if (!as || !as.raio) continue;
      const aArr = n(Math.atan2(as.raio[1], -as.raio[0]) * 180 / Math.PI), aEst = n(Math.atan2(-(s.y - H / 2), s.x - W / 2) * 180 / Math.PI);
      let d = n(aArr - aEst); if (d > 180) d = 360 - d;
      out.setores[s.id] = { arredores: Math.round(aArr), estadio: Math.round(aEst), diferenca: Math.round(d) };
      out.maiorDiferenca = Math.max(out.maiorDiferenca, Math.round(d));
    }
    return out;
  }, [aberto.variante, dia.cenaEsperada]);
  if (R.assentosVsEstadio && R.assentosVsEstadio.maiorDiferenca > 25)
    R.alertas.push('o assento nos arredores não bate com o setor no estádio: ' + Object.entries(R.assentosVsEstadio.setores).filter(([, v]) => v.diferenca > 25).map(([k, v]) => `${k} ${v.arredores}° × ${v.estadio}°`).join(', '));
  R.ok = R.cenaCerta && imgOk && !R.problemas.length;
  R.status = R.ok ? (R.alertas.length ? 'ok com alerta' : 'ok') : 'falhou';
  return R;
}

/* =========================================================
   (2) O JOGO DENTRO DO ESTÁDIO — o itinerário de verdade até a parada do jogo
   ========================================================= */
async function cenaEstadio(pg, C, dir, esc, dia) {
  const R = { ok: false, status: 'falhou', alertas: [], mecanismo: 'fluxo do jogo: botão "Iniciar partida" da mensagem do dia de jogo → itinerário → parada do jogo (itnPartida → widgetPartida + montarArquibancada, combate "assistir" com setores)', fotos: [], problemas: [], cenaEsperada: dia.cenaEsperada };
  C.fase = 'estadio';
  /* A PAUSA (29/12/2026): no 4× a partida dura uns 6 s, e o apito final desmonta a arquibancada. Clicada de fora, com a máquina cheia, a pausa chegava depois do fim e a foto
     esperava 30 s por um palco que já não existia. Agora quem clica está dentro da página: pula a entrada dos times e pausa assim que a bola rola, pelos botões do placar de TV */
  await pg.evaluate(() => { const visto = b => b && b.offsetParent, t = setInterval(() => { const J = TO.diaJogo.ponte.J, est = document.querySelector('.est-vivo'); if (!est || !J || !J.assistir || !J.discos.length) return;
    const pular = est.querySelector('.tv-pular'); if (visto(pular)) pular.click();
    const b = [...est.querySelectorAll('.partida-bt')].find(x => visto(x) && /❚❚/.test(x.textContent)); if (b) { b.click(); window.__pausouNoTeste = true; clearInterval(t); } }, 30); });
  /* o botão de verdade, no cartão da mensagem */
  let como = await pg.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => x.offsetParent && /iniciar partida/i.test(x.textContent)); if (b) { b.click(); return 'clique no botão "Iniciar partida"'; } return null; });
  if (!como) { await pg.evaluate(id => TO.tela.responderMensagem(id, 'iniciar'), dia.partida.id); como = 'TO.tela.responderMensagem(id, "iniciar") (o botão não estava visível)'; }
  R.comoIniciou = como;
  /* a linha anda: concentração, pista, arredores, o jogo. Ocorrido na linha (ataque, emboscada) é respondido com "Simular" */
  const ocorridos = [];
  let pronto = false;
  const limite = Date.now() + 150000;
  while (Date.now() < limite) {
    await pg.waitForTimeout(400);
    const s = await pg.evaluate(() => {
      const J = TO.diaJogo.ponte.J;
      const bts = [...document.querySelectorAll('.itn-cartao button')].filter(b => b.offsetParent).map(b => b.textContent.trim());
      return { est: !!document.querySelector('.est-vivo'), assistir: !!(J && J.assistir), discos: J ? J.discos.length : 0, bts,
               emCena: document.body.classList.contains('em-cena'), linha: ((document.querySelector('.itn-nome') || {}).textContent || '') };
    });
    /* o relatório de uma briga da linha (simulada ou não): o botão dele devolve pra linha (itnVoltouDaCena) */
    const rel = await pg.evaluate(() => { const t = document.getElementById('telaRelatorio'); if (!t || t.classList.contains('oculto')) return null;
      const b = document.getElementById('btFecharRelatorio'); const r = { titulo: ((t.querySelector('header') || {}).innerText || '').replace(/\s+/g, ' ').trim(), resultado: ((t.querySelector('.res, .resultado, h3') || {}).textContent || '').trim(), botao: b ? b.textContent.trim() : null };
      if (b) b.click(); return r; });
    if (rel) { ocorridos.push({ relatorioDaNoite: rel }); continue; }
    if (s.bts.length) {
      /* ataque na linha: furar e seguir pro jogo (o teste é do estádio), senão simular, senão o primeiro botão */
      const clicou = await pg.evaluate(() => { const bs = [...document.querySelectorAll('.itn-cartao button')].filter(b => b.offsetParent);
        const b = bs.find(x => /seguir pro jogo|seguir viagem|seguir pro est/i.test(x.textContent)) || bs.find(x => /simular/i.test(x.textContent)) || bs[0];
        if (b) { b.click(); return b.textContent.trim(); } return null; });
      ocorridos.push({ linha: s.linha, texto: await pg.evaluate(() => ((document.querySelector('.itn-cartao') || {}).innerText || '').replace(/\s+/g, ' ').trim().slice(0, 240)), botoes: s.bts, clicou });
    }
    if (s.est && s.assistir && s.discos) { pronto = true; break; }
  }
  R.ocorridosNaLinha = ocorridos;
  if (!pronto) {
    R.problemas.push('a arquibancada não montou em 150 s');
    await pg.screenshot({ path: path.join(dir, 'estadio_erro.png') }); R.fotos.push('estadio_erro.png');
    return R;
  }
  /* (quem pausou foi o vigia de dentro da página, ligado antes de a linha andar) */
  R.pausou = await pg.waitForFunction(() => window.__pausouNoTeste === true, null, { timeout: 20000, polling: 50 }).then(() => true).catch(() => false);
  if (!R.pausou) R.problemas.push('a partida não pausou pelo botão do placar de TV');
  const imgOk = await pg.waitForFunction(() => TO.diaJogo.arredores.imagemOk, null, { timeout: 20000 }).then(() => true).catch(() => false);
  await pg.waitForTimeout(2500);
  const info = await pg.evaluate(() => {
    const P = TO.diaJogo.ponte, J = P.J, A = TO.diaJogo.arredores, D = A.D;
    return { cena: D.id, nomeCena: D.nome, imagem: D.imagem, imagemOk: A.imagemOk, em3d: P.tres, bonecos: P.bonecos, zoom: P.zoom, assistir: J.assistir,
             setores: Object.fromEntries(Object.entries(J.setores || {}).map(([k, b]) => [k, { torcida: b.id, nome: b.nome, n: b.n, lado: b.lado }])),
             selados: (J.portoesSelados || []).map(p => `${p.spawn} → ${p.portao} (${p.motivo})`),
             setorDaTorcida: D.setorDaTorcida || null,
             placar: ((document.querySelector('.est-vivo .tv-placar-tv') || {}).innerText || '').replace(/\s+/g, ' ').trim(),
             tensao: ((document.querySelector('.est-vivo .est-tensao .estado') || {}).textContent || '') };
  });
  Object.assign(R, { cenaUsada: info.cena, nomeCena: info.nomeCena, imagem: info.imagem, imagemCarregou: imgOk, em3d: info.em3d, bonecos3d: info.bonecos, assistir: info.assistir,
                     placarDeTV: info.placar, partidaPausada: R.pausou, selados: info.selados });
  R.imagemHttp = Object.entries(C.imagens).filter(([u]) => info.imagem && u.includes(info.imagem.split('?')[0])).map(([, s]) => s)[0] || null;
  R.cenaCerta = info.cena === dia.cenaEsperada && String(info.cena).split('@')[0] === esc.estadio;
  if (!R.cenaCerta) R.problemas.push(`cena errada: abriu ${info.cena}, esperava ${dia.cenaEsperada}`);
  if (!imgOk) R.problemas.push('a foto do estádio não carregou (' + info.imagem + ')');
  if (info.selados.length) R.alertas.push('PORTÃO SELADO (aviso do jogo): ' + info.selados.join('; '));
  await pg.screenshot({ path: path.join(dir, 'estadio_1_partida.png') }); R.fotos.push('estadio_1_partida.png');
  const palco = await pg.$('#djPalco');
  if (palco) { await palco.screenshot({ path: path.join(dir, 'estadio_2_torcida.png') }); R.fotos.push('estadio_2_torcida.png'); }

  /* cada torcida no seu setor: o ângulo do bonde em volta do meio do campo, contra o ponto do setor na cena e contra a faixa
     de ângulo da ficha (`jogo`: mandante1, mandante2, mandante3, visitante) */
  const pos = await pg.evaluate(fnPosicoes);
  const cx = pos.W / 2, cy = pos.H / 2;
  const ficha = FICHAS[esc.estadio] || null, jogoFicha = ficha && ficha.jogo, variante = String(info.cena).includes('@');
  R.fichaConferida = !!(jogoFicha && !variante);
  R.setores = {};
  const pres = dia.partida.dados.presenca;
  for (const [k, g] of Object.entries(pos.grupos)) {
    const s = pos.spawns.find(x => x.id === k) || {};
    const mx = g.xs.reduce((a, b) => a + b, 0) / g.n, my = g.ys.reduce((a, b) => a + b, 0) / g.n;
    const aG = ang(mx, my, cx, cy), aS = s.x != null ? ang(s.x, s.y, cx, cy) : null;
    const chave = /^mandante/.test(k) ? k : 'visitante';
    const arco = jogoFicha && !variante ? jogoFicha[chave] : null;
    const angs = g.xs.map((x, i) => ang(x, g.ys[i], cx, cy));
    const noArco = arco ? angs.filter(a => dentroDoArco(a, arco[0], arco[1], 6)).length : null;
    const setor = info.setores[k] || {};
    R.setores[k] = { lado: g.lado, torcida: setor.torcida || Object.keys(g.torcidas)[0], nome: setor.nome, discos: g.n, torcidas: g.torcidas,
                     noChao: g.noChao, anguloDoBonde: Math.round(aG), anguloDoSetorNaCena: aS != null ? Math.round(aS) : null,
                     desvio: aS != null ? difAng(aG, aS) : null, faixaDaFicha: arco || null, dentroDaFaixa: arco ? `${noArco}/${g.n}` : null };
    if (aS != null && difAng(aG, aS) > 20) R.problemas.push(`${k}: o bonde está a ${difAng(aG, aS)}° do ponto do setor`);
    if (arco && noArco < 0.8 * g.n) R.problemas.push(`${k}: só ${noArco} de ${g.n} dentro da faixa da ficha ${JSON.stringify(arco)} (±6°)`);
    if (g.noChao < g.n) R.problemas.push(`${k}: ${g.n - g.noChao} de ${g.n} fora do chão andável`);
  }
  /* a torcida que tem lugar certo na ficha (`jogo.torcidas` / setorDaTorcida) está nele? */
  const lugarCerto = info.setorDaTorcida || (jogoFicha && jogoFicha.torcidas) || {};
  R.lugarCerto = {};
  for (const [tid, setor] of Object.entries(lugarCerto)) {
    const p = pres.find(x => x.id === tid);
    if (!p) continue;
    const onde = Object.entries(R.setores).filter(([, s]) => s.torcidas[tid]).map(([k]) => k);
    const ladoDela = p.casa ? 'mandante' : 'visitante';
    const aplica = setor.startsWith(ladoDela);
    R.lugarCerto[tid] = { setorDaFicha: setor, estaEm: onde, aplica };
    if (aplica && !onde.includes(setor)) R.problemas.push(`${tid} devia estar em ${setor} e está em ${onde.join(',') || 'lugar nenhum'}`);
  }
  /* toda torcida presente tem bonde na arquibancada? */
  R.presenca = pres.map(p => ({ id: p.id, nome: p.nome, n: p.n, lado: p.casa ? 'mandante' : 'visitante',
    discos: Object.values(R.setores).reduce((s, g) => s + (g.torcidas[p.id] || 0), 0) }));
  for (const p of R.presenca) if (!p.discos) {
    /* (mais torcidas que setores: as menores se juntam no último setor do lado, com a cor da maior) */
    const setoresDoLado = Object.values(R.setores).filter(s => s.lado === p.lado).length, doLado = R.presenca.filter(x => x.lado === p.lado).length;
    if (doLado <= setoresDoLado) R.problemas.push(`${p.nome} (${p.n}) está na presença e não apareceu na arquibancada`);
    else p.obs = 'juntou-se a outro bonde do mesmo lado (mais torcidas que setores)';
  }
  const lado = l => ({ presenca: R.presenca.filter(p => p.lado === l).reduce((s, p) => s + p.n, 0), discos: Object.values(R.setores).filter(s => s.lado === l).reduce((s, g) => s + g.discos, 0) });
  R.efetivo = { mandante: lado('mandante'), visitante: lado('visitante') };
  /* o estádio inteiro, de longe (o "Ver o mapa inteiro" da bancada) */
  await pg.evaluate(() => { TO.diaJogo.ponte.zoom = 0.2; });
  await pg.waitForTimeout(1500);
  if (palco) { await palco.screenshot({ path: path.join(dir, 'estadio_3_inteiro.png') }); R.fotos.push('estadio_3_inteiro.png'); }
  R.ok = R.cenaCerta && imgOk && info.assistir && !R.problemas.length;
  R.status = R.ok ? (R.alertas.length ? 'ok com alerta' : 'ok') : 'falhou';
  return R;
}

/* =========================================================
   UM ESTÁDIO
   ========================================================= */
async function testarEstadio(nav, est) {
  const dir = path.join(OPC.saida, est);
  fs.mkdirSync(dir, { recursive: true });
  const prefixos = OPC.so === 'arredores' ? /^arredores_/ : OPC.so === 'estadio' ? /^estadio_/ : /^(arredores_|estadio_)/;
  for (const f of fs.readdirSync(dir)) if (/\.png$/.test(f) && prefixos.test(f)) fs.rmSync(path.join(dir, f));
  let anterior = null;
  if (OPC.so) try { anterior = JSON.parse(fs.readFileSync(path.join(dir, 'relatorio.json'), 'utf8')); } catch (e) {}
  const rel = { estadio: est, quando: new Date().toISOString(), url: URL_JOGO, viewport: [OPC.largura, OPC.altura],
                arredores: anterior && OPC.so === 'estadio' ? anterior.arredores : null,
                estadioJogo: anterior && OPC.so === 'arredores' ? anterior.estadioJogo : null };
  let alvo = null;
  /* --- (1) os arredores, numa página ---
     (cada cena na sua página: o fim da cena de arredores mexe no estado do jogo — relatório, consequências —, e o jogo da
     cena (2) tem de chegar limpo) */
  if (OPC.so !== 'estadio') {
    const { pg, C } = await abrirPagina(nav);
    try {
      const esc = await escolherTorcida(pg, est, OPC.torcida);
      rel.escolha = esc;
      if (esc.erro) throw new Error(esc.erro);
      log(`${est}: ${esc.torcidaNome} (${esc.clubeNome}) · jogo novo`);
      rel.selecao = await novoJogo(pg, esc);
      const dia = await irAoDiaDoJogo(pg, null, OPC.visitante && est);
      if (dia.erro) throw new Error(dia.erro);
      rel.partida = dia; alvo = { semana: dia.jogo.semana, dia: dia.jogo.dia };
      log(`${est}: dia do jogo ${dia.partida.dados.casa} × ${dia.partida.dados.fora} (${dia.dias} dias) · presença ${dia.partida.dados.presenca.map(p => p.nome + ' ' + p.n).join(', ')}`);
      rel.arredores = await cenaArredores(pg, C, dir, esc, dia);
      log(`${est}: arredores ${rel.arredores.status.toUpperCase()} · ${rel.arredores.cenaUsada} · ${rel.arredores.fim || ''} · ${Object.entries(rel.arredores.bondes || {}).map(([k, b]) => k + ' ' + b.entraram + '/' + b.n).join(', ')}${[...rel.arredores.problemas, ...rel.arredores.alertas].length ? ' · ' + [...rel.arredores.problemas, ...rel.arredores.alertas].join(' | ') : ''}`);
    } catch (e) {
      rel.arredores = Object.assign(rel.arredores || { problemas: [], alertas: [] }, { ok: false, status: 'falhou' });
      rel.arredores.problemas.push('erro do teste: ' + (e && e.message || e));
      log(`${est}: arredores ERRO ${e && e.message}`);
      await pg.screenshot({ path: path.join(dir, 'arredores_erro.png') }).catch(() => {});
    }
    rel.arredores.erros = C.erros; rel.arredores.avisos = C.avisos; rel.arredores.falhasDeRede = C.falhas; rel.arredores.imagensDeCena = C.imagens;
    if (C.erros.length) { rel.arredores.ok = false; rel.arredores.status = 'falhou'; rel.arredores.problemas.push(C.erros.length + ' erro(s) de console/página (ver "erros")'); }
    await pg.close();
  }
  /* --- (2) o jogo dentro do estádio, noutra página --- */
  if (OPC.so !== 'arredores') {
    const { pg, C } = await abrirPagina(nav);
    try {
      const esc = rel.escolha && !rel.escolha.erro ? rel.escolha : await escolherTorcida(pg, est, OPC.torcida);
      rel.escolha = esc;
      if (esc.erro) throw new Error(esc.erro);
      await novoJogo(pg, esc);
      const dia = await irAoDiaDoJogo(pg, alvo, OPC.visitante && est);
      if (dia.erro) throw new Error(dia.erro);
      rel.partidaDoEstadio = dia;
      if (rel.partida && (rel.partida.partida.dados.casaId !== dia.partida.dados.casaId || rel.partida.partida.dados.foraId !== dia.partida.dados.foraId))
        log(`${est}: aviso — o jogo da segunda página não é o mesmo da primeira`);
      rel.estadioJogo = await cenaEstadio(pg, C, dir, esc, dia);
      log(`${est}: estádio ${rel.estadioJogo.status.toUpperCase()} · ${rel.estadioJogo.cenaUsada} · ${Object.entries(rel.estadioJogo.setores || {}).map(([k, s]) => k + '=' + (s.nome || s.torcida) + ' ' + s.discos).join(', ')}${[...rel.estadioJogo.problemas, ...rel.estadioJogo.alertas].length ? ' · ' + [...rel.estadioJogo.problemas, ...rel.estadioJogo.alertas].join(' | ') : ''}`);
    } catch (e) {
      rel.estadioJogo = Object.assign(rel.estadioJogo || { problemas: [], alertas: [] }, { ok: false, status: 'falhou' });
      rel.estadioJogo.problemas.push('erro do teste: ' + (e && e.message || e));
      log(`${est}: estádio ERRO ${e && e.message}`);
      await pg.screenshot({ path: path.join(dir, 'estadio_erro.png') }).catch(() => {});
    }
    rel.estadioJogo.erros = C.erros; rel.estadioJogo.avisos = C.avisos; rel.estadioJogo.falhasDeRede = C.falhas; rel.estadioJogo.imagensDeCena = C.imagens;
    if (C.erros.length) { rel.estadioJogo.ok = false; rel.estadioJogo.status = 'falhou'; rel.estadioJogo.problemas.push(C.erros.length + ' erro(s) de console/página (ver "erros")'); }
    await pg.close();
  }
  fs.writeFileSync(path.join(dir, 'relatorio.json'), JSON.stringify(rel, null, 1));
  return rel;
}

/* =========================================================
   TODOS
   ========================================================= */
const nav = await chromium.launch();
try {
  let lista = IDS;
  if (OPC.todos) {
    const { pg } = await abrirPagina(nav);
    lista = await pg.evaluate(() => Object.keys(TO.dados.estadiosLowPoly).filter(id => !id.includes('@') && (TO.dados.arredoresReais || {})[id]));
    await pg.close();
  }
  fs.mkdirSync(OPC.saida, { recursive: true });
  const resumo = [];
  for (const est of lista) {
    const r = await testarEstadio(nav, est);
    const linha = s => s ? { status: s.status, ok: s.ok, cena: s.cenaUsada || null, problemas: s.problemas, alertas: s.alertas || [], erros: (s.erros || []).length } : null;
    resumo.push({ estadio: est, torcida: r.escolha && r.escolha.torcidaNome, jogo: r.partida ? `${r.partida.partida.dados.casa} × ${r.partida.partida.dados.fora}` : null,
                  arredores: linha(r.arredores) && Object.assign(linha(r.arredores), r.arredores && r.arredores.bondes ? { bondes: Object.fromEntries(Object.entries(r.arredores.bondes).map(([k, b]) => [k, `${Object.keys(b.torcidas).join('+')}: ${b.entraram}/${b.n} entraram, ${b.naArquibancada} na arquibancada${b.entraramPorEmperro ? ', ' + b.entraramPorEmperro + ' pelo emperro/prazo' : ''}`])), assentoVsSetorMaiorDiferenca: r.arredores.assentosVsEstadio ? r.arredores.assentosVsEstadio.maiorDiferenca : null } : {}),
                  estadio: linha(r.estadioJogo) && Object.assign(linha(r.estadioJogo), r.estadioJogo && r.estadioJogo.setores ? { setores: Object.fromEntries(Object.entries(r.estadioJogo.setores).map(([k, s]) => [k, `${s.nome || s.torcida} ${s.discos} · ${s.anguloDoBonde}°${s.faixaDaFicha ? ' (ficha ' + s.faixaDaFicha.join('..') + ', ' + s.dentroDaFaixa + ' dentro)' : ''}`])) } : {}) });
  }
  fs.writeFileSync(path.join(OPC.saida, 'resumo.json'), JSON.stringify(resumo, null, 1));
  const falhas = resumo.filter(r => (r.arredores && !r.arredores.ok) || (r.estadio && !r.estadio.ok));
  log(`fim: ${resumo.length} estádio(s), ${falhas.length} com falha · ${path.join(OPC.saida, 'resumo.json')}`);
  process.exitCode = falhas.length ? 1 : 0;
} finally {
  await nav.close();
}
