#!/usr/bin/env node
/* TESTAR O JOGO: um comando só, tudo em paralelo (25/12/2026)

     node ferramentas/testar.mjs                 tudo
     node ferramentas/testar.mjs ano brigas      só esses grupos
     node ferramentas/testar.mjs --lista         os testes que existem
     opções: --paralelo=4  --semente=7  --url=<servidor que já está no ar>  --nome=<parte do nome do teste>  --estadios=estadio-castelao,estadio-mineirao
              --todas (a cena de todos os estádios, não só a amostra)

   Os grupos:
     pacote    cenario3d/js/jogo.js, a casca e o jogo.css são o que a fonte dá (ferramentas/montar.mjs --conferir) e não têm
               chave de tradução repetida
     regras    as contas que já quebraram uma vez (dinheiro contado duas vezes, botão que anuncia uma coisa e faz outra)
     paginas   o jogo e as páginas de teste abrem sem erro no console
     ano       um ano simulado sem erro e com o caixa dentro da faixa: quieto (ninguém responde nada) e respondendo (um
               botão sorteado em cada decisão)
     cenas     as cenas de briga, sem desenho: a briga começa, anda e termina, com todo mundo no chão da cena
     entrada   a festa antes do apito: mosaico e bandeirão inteiros com o jogo em 0', o botão de pular, em 3D e na vista de cima
     brigas    cada tipo de briga pela porta do jogo: abre (desenhando), termina, fecha o relatório e devolve o relógio
     estadios  a cena dos arredores e a do estádio (ferramentas/estadios/testar_cena.mjs) numa amostra

   Não precisa de servidor no ar: ele sobe um. Nada no repositório é alterado. Sai 0 se tudo passou. */
import { createRequire } from 'module';
import { spawn } from 'child_process';
import fs from 'fs';
import http from 'http';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OPC = { paralelo: Math.max(2, Math.min(4, os.cpus().length)), semente: 7, url: '', estadios: 'estadio-vila-belmiro,estadio-mineirao', todas: false, nome: '' };
const PEDIDOS = [];
let soLista = false;
for (const a of process.argv.slice(2)) {
  const m = /^--([a-z]+)(?:=(.*))?$/.exec(a);
  if (!m) PEDIDOS.push(a);
  else if (m[1] === 'lista') soLista = true;
  else if (m[1] in OPC) OPC[m[1]] = m[2] === undefined ? true : typeof OPC[m[1]] === 'number' ? +m[2] : m[2];
  else { console.error('opção desconhecida: ' + a); process.exit(2); }
}

/* ---------- o servidor ---------- */
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.webp': 'image/webp',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.glb': 'model/gltf-binary' };
function subirServidor() {
  return new Promise(ok => {
    const s = http.createServer((q, r) => {
      const f = path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]));
      if (!f.startsWith(RAIZ)) { r.writeHead(403); r.end(); return; }
      fs.readFile(f, (e, b) => {
        if (e) { r.writeHead(404); r.end(); return; }
        r.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream' }); r.end(b);
      });
    });
    s.listen(0, '127.0.0.1', () => ok(s));
  });
}

/* ---------- a página ---------- */
const RUIDO = /GPU stall due to ReadPixels|GL Driver Message|Automatic fallback to software WebGL|fonts\.g(oogleapis|static)\.com/i;
let nav = null, URLB = '';
async function abrir(caminho, o = {}) {
  const ctx = await nav.newContext({ viewport: o.tela || { width: 1280, height: 800 } });
  /* a fonte da web não faz parte do teste, e sem rede ela vira erro no console */
  await ctx.route(/fonts\.g(oogleapis|static)\.com/, r => r.abort());
  /* o jogo não depende de site de fora (28/12/2026): o que a página pedir a outro endereço, fora a fonte, é barrado e reprova */
  const erros = [];
  await ctx.route(u => /^https?:$/.test(u.protocol) && !u.href.startsWith(URLB) && !/fonts\.g(oogleapis|static)\.com/.test(u.host), r => { erros.push('pediu a um site de fora: ' + r.request().url()); return r.abort(); });
  const pg = await ctx.newPage();
  pg.on('pageerror', e => erros.push('exceção: ' + String(e.stack || e.message).split('\n').slice(0, 3).join(' ')));
  pg.on('console', m => { if (m.type() === 'error' && !RUIDO.test(m.text() + ' ' + ((m.location() || {}).url || ''))) erros.push('console: ' + m.text().slice(0, 400)); });
  pg.on('response', r => { if (r.status() >= 400 && r.url().startsWith(URLB)) erros.push('HTTP ' + r.status() + ' ' + r.url().slice(URLB.length)); });
  if (o.antes) await pg.addInitScript(o.antes);
  await pg.goto(URLB + caminho, { waitUntil: 'load', timeout: 60000 });
  return { pg, erros, fechar: () => ctx.close() };
}
/* o jogo no ar com uma torcida: `nome` é um começo de nome; a semente deixa a rodada repetível */
async function jogoNovo(nome, o = {}) {
  const P = await abrir('/cenario3d/jogo.html' + (o.busca || ''), o), { pg } = P;
  await pg.waitForFunction(() => window.TO && TO.tela && TO.diaJogo && TO.diaJogo.ponte && TO.portal, null, { timeout: 60000 });
  await pg.evaluate(s => TO.util.usarSemente(s), OPC.semente);
  /* (o clique vai direto no botão, que tem de estar à vista: com a máquina cheia, o clique com mouse estoura o tempo) */
  await pg.evaluate(n => { const c = id => { const b = document.getElementById(id); if (!b.offsetParent || b.disabled) throw new Error('o botão ' + id + ' não está à mão'); b.click(); };
    c('btNovoJogo'); TO.tela.escolherTorcida(n); c('btSelecionarTorcida'); c('btComecarPartida'); }, nome);
  await pg.waitForFunction(() => TO.estado.E && TO.estado.E.torcida, null, { timeout: 15000 });
  await pg.evaluate(() => { TO.tela.pausarTempo('teste');
    const b = [...document.querySelectorAll('button')].find(x => x.offsetParent && /já sei jogar/i.test(x.textContent)); if (b) b.click(); });
  return P;
}
const exigir = (ok, msg) => { if (!ok) throw new Error(msg); };
const semErro = erros => exigir(!erros.length, `${erros.length} erro(s): ` + [...new Set(erros)].slice(0, 20).join('\n          '));

/* ---------- os testes ---------- */
const TESTES = [];
/* (`sozinho`: o teste que mede velocidade roda por último, sem outro ao lado. No meio da bateria ele media a disputa pela máquina, e reprovava à toa: 31/12/2026 e 1º/1/2027) */
const teste = (grupo, nome, peso, fn, sozinho = false) => TESTES.push({ grupo, nome, peso, fn, sozinho });
const rodar = (arq, args) => new Promise(ok => {
  const p = spawn(process.execPath, [path.join(RAIZ, arq), ...args], { cwd: RAIZ }); let s = '';
  p.stdout.on('data', d => { s += d; }); p.stderr.on('data', d => { s += d; }); p.on('close', c => ok({ c, s }));
});

teste('pacote', 'em dia com a fonte', 1, async () => {
  const r = await rodar('ferramentas/montar.mjs', ['--conferir']);
  exigir(r.c === 0, r.s.trim());
});

/* um carimbo só no jogo inteiro: o mesmo módulo pedido com dois ?v= carrega duas vezes (29/12/2026: dois palcos da briga, e o bonde sumiu) */
teste('pacote', 'um carimbo só', 1, async () => {
  const conta = {}, anda = p => { for (const e of fs.readdirSync(p, { withFileTypes: true })) { const q = path.join(p, e.name); if (e.isDirectory()) { if (!/^(node_modules|\.git)$/.test(e.name)) anda(q); } else if (/\.(html|js|css)$/.test(e.name)) for (const m of fs.readFileSync(q, 'utf8').matchAll(/\?v=([0-9a-f]{10})/g)) (conta[m[1]] = conta[m[1]] || new Set()).add(path.relative(RAIZ, q)); } };
  for (const p of ['cenario3d', 'js', 'dados', 'css']) if (fs.existsSync(path.join(RAIZ, p))) anda(path.join(RAIZ, p));
  exigir(Object.keys(conta).length === 1, 'carimbos misturados, rode ferramentas/carimbo.sh: ' + Object.entries(conta).map(([v, a]) => `${v} em ${[...a].slice(0, 3).join(', ')}${a.size > 3 ? ` e mais ${a.size - 3}` : ''}`).join('; '));
});

/* TODO NOME IMPORTADO EXISTE (29/12/2026): um arquivo novo entrou com o nome de um que já existia (rua3d.js, a rua livre), e a página da cidade em 3D pedia funções que tinham sumido
   com ele. Um nome que falta derruba o módulo inteiro, e nenhum teste abria aquela página */
teste('pacote', 'todo nome importado existe', 3, async () => {
  const ruins = [], cache = {}, ler = p => cache[p] = cache[p] || fs.readFileSync(p, 'utf8'), lista = t => t.split(',').map(x => x.replace(/\/\*[\s\S]*?\*\//g, '').trim()).filter(Boolean);
  const exporta = (p, visto = new Set()) => { const t = ler(p), sai = new Set(); if (visto.has(p)) return sai; visto.add(p);
    for (const m of t.matchAll(/^\s*export\s+(?:async\s+)?(?:function\*?|class|const|let|var)\s+([\w$]+)/gm)) sai.add(m[1]);
    for (const m of t.matchAll(/^\s*export\s*\{([^}]*)\}/gm)) for (const x of lista(m[1])) sai.add(x.split(/\s+as\s+/).pop().trim());
    if (/^\s*export\s+default\b/m.test(t)) sai.add('default');
    for (const m of t.matchAll(/^\s*export\s+\*\s+from\s+['"](\.\.?\/[^'"?]+)/gm)) { const q = path.resolve(path.dirname(p), m[1]); if (fs.existsSync(q)) for (const x of exporta(q, visto)) sai.add(x); }
    return sai; };
  let n = 0; const pasta = path.join(RAIZ, 'cenario3d/js');
  for (const f of fs.readdirSync(pasta).filter(f => /\.m?js$/.test(f) && f !== 'jogo.js')) for (const m of ler(path.join(pasta, f)).matchAll(/^\s*import\s+(?:[\w$]+\s*,\s*)?\{([^}]*)\}\s*from\s*['"](\.\.?\/[^'"?]+)/gm)) {
    const q = path.resolve(pasta, m[2]); if (!fs.existsSync(q)) { ruins.push(`${f} pede ${m[2]}, que não existe`); continue; }
    if (/\.min\.|module\.js$/.test(q)) continue; const tem = exporta(q); for (const x of lista(m[1])) { n++; const k = x.split(/\s+as\s+/)[0].trim(); if (!tem.has(k)) ruins.push(`${f} pede "${k}" de ${m[2]}, que não exporta isso`); } }
  exigir(n > 50, `só achou ${n} importações: o teste não mede nada`); semErro(ruins); return `${n} nomes`;
});

/* a lista de quem tem a ficha casa a casa (chegada.mjs) bate com a pasta: a que falta não aparece na chegada em 3D, a que sobra dá 404 */
teste('pacote', 'a lista das fichas casa a casa', 1, async () => {
  const pasta = path.join(RAIZ, 'ferramentas/estadios/arredores'), tem = fs.readdirSync(pasta).filter(f => f.endsWith('.casa_a_casa.json')).map(f => f.replace('.casa_a_casa.json', '')).sort();
  const m = fs.readFileSync(path.join(RAIZ, 'ferramentas/estadios/chegada.mjs'), 'utf8').match(/COM_CASAS = new Set\(\[([^\]]*)\]/), lista = [...m[1].matchAll(/'([^']+)'/g)].map(q => q[1]).sort();
  exigir(tem.join() === lista.join(), `na pasta: ${tem.join(', ')}; em COM_CASAS: ${lista.join(', ')}`);
});

/* o erro que se vê lendo o código: chave repetida num objeto, `case` repetido, nome que não existe. Usa o eslint da máquina;
   sem ele o teste avisa e não reprova */
teste('pacote', 'chaves repetidas e nomes que não existem', 5, async () => {
  let ESLint;
  try { ({ ESLint } = require('eslint')); } catch (e) { try { ({ ESLint } = require('/opt/node22/lib/node_modules/eslint')); } catch (e2) { return 'PULADO: sem eslint nesta máquina'; } }
  const nomes = ['window', 'document', 'navigator', 'location', 'localStorage', 'console', 'fetch', 'URL', 'URLSearchParams', 'Blob', 'Image', 'FileReader', 'performance', 'setTimeout', 'clearTimeout',
    'setInterval', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame', 'addEventListener', 'removeEventListener', 'dispatchEvent', 'Event', 'CustomEvent', 'KeyboardEvent', 'innerWidth',
    'innerHeight', 'devicePixelRatio', 'matchMedia', 'getComputedStyle', 'MutationObserver', 'ResizeObserver', 'IntersectionObserver', 'CSS', 'Response', 'CompressionStream', 'DecompressionStream',
    'AudioContext', 'atob', 'btoa', 'alert', 'confirm', 'prompt', 'open', 'scrollTo', 'queueMicrotask', 'structuredClone', 'TextEncoder', 'TextDecoder', 'crypto', 'ImageData', 'OffscreenCanvas', 'createImageBitmap',
    'Path2D', 'HTMLElement', 'HTMLCanvasElement', 'Node', 'NodeFilter', 'Element', 'DOMParser', 'XMLSerializer', 'history', 'screen', 'self', 'globalThis', 'visualViewport', 'AbortController', 'HTMLImageElement', 'WebGLRenderingContext', 'WebGL2RenderingContext',
    'TO', 'THREE', '_t', '_tn'];
  const base = tipo => ({ languageOptions: { ecmaVersion: 2024, sourceType: tipo, globals: Object.fromEntries(nomes.map(n => [n, 'writable'])) }, linterOptions: { reportUnusedDisableDirectives: false },
    rules: { 'no-dupe-keys': 2, 'no-duplicate-case': 2, 'no-undef': 2, 'no-const-assign': 2, 'no-func-assign': 2, 'no-dupe-else-if': 2, 'use-isnan': 2, 'valid-typeof': 2, 'no-unsafe-negation': 2 } });
  const lint = new ESLint({ cwd: RAIZ, overrideConfigFile: true, overrideConfig: [{ files: ['js/**/*.js', 'dados/**/*.js'], ...base('script') }, { files: ['cenario3d/js/*.js'], ...base('module') }] });
  const alvos = ['js/*.js', 'js/{mundo,gestao,ui,diajogo}/*.js', 'dados/i18n/*.js', ...['jogo2d', 'briga3d', 'palco_briga', 'briga_lugar', 'portal', 'passo', 'bonecos3', 'bonecos3_cena', 'bonecos3_global', 'movimentos3d'].map(f => `cenario3d/js/${f}.js`)];
  const r = await lint.lintFiles(alvos);
  semErro(r.flatMap(a => a.messages.map(m => `${path.relative(RAIZ, a.filePath)}:${m.line} ${m.message}`)));
  return `${r.length} arquivos`;
});

for (const [u, espera] of [['/cenario3d/jogo.html', 4000], ['/index.html?2d', 1500], ['/arredores.html', 1500], ['/briga3d.html', 1500], ['/bonecos.html', 1500], ['/vitrine-torcidas.html', 1500]])
  teste('paginas', u, 3, async () => {
    const P = await abrir(u);
    await P.pg.waitForTimeout(espera);
    const txt = await P.pg.evaluate(() => document.body.innerText.trim().length);
    await P.fechar();
    semErro(P.erros); exigir(txt > 20, 'a página abriu vazia');
  });

/* AS REGRAS QUE JÁ QUEBRARAM: cada uma num jogo novo, pela porta que o jogo usa. `fn` roda na página e devolve o defeito (ou nada) */
const REGRAS = {
  'a arquibancada recebe a hora do jogo': async () => { const E = TO.estado.E, c = TO.mundo.time(E.torcida.clubeId), o = TO.mundo.selecionaveis().find(t => t.clubeId !== E.torcida.clubeId && t.membros > 50);
    for (let i = 0; i < 100 && !TO.diaJogo.bonecos3; i++) await new Promise(r => setTimeout(r, 100));
    E.proximoJogo = Object.assign({}, E.proximoJogo, { hora: '21:30' }); const v = document.body.appendChild(document.createElement('div'));
    const ok = TO.tela.montarArquibancada({ dados: { casaId: c.id, foraId: o.clubeId, somosCasa: true, mapa: c.mapa, estadio: c.estadio, festas: [], presenca: [{ id: E.torcida.id, n: 20, casa: true }, { id: o.id, n: 10, casa: false }] } }, v);
    const h = ok && TO.diaJogo.J.horaIni; TO.diaJogo.ponte.parar(); return h === 1290 ? '' : `jogo das 21:30, e a cena recebeu ${h}`; },
  'a loja vendida na dívida entra no caixa uma vez só': () => { const E = TO.estado.E, F = TO.financeiro; E.dinheiro = -1000; E.patrimonio.lojas = [{ nivel: 1, bairro: 'Centro' }]; E.diasNoVermelho = 0;
    let n = 0; while (E.patrimonio.lojas.length && n++ < 60) F.venderLojaSeEndividado(E);
    return E.dinheiro === -1000 + F.VENDA_LOJA ? '' : `de -1000 foi pra ${E.dinheiro} (a loja vale ${F.VENDA_LOJA})`; },
  'a caixa de 5 bombas tem o desconto do galpão': () => { const E = TO.estado.E, P = TO.patrimonio; E.dinheiro = 100000; E.patrimonio.galpao = true;
    const o = P.opcoes(E).find(x => x.id === 'bombas'); const antes = E.dinheiro; P.comprar(E, 'bombas');
    return o.custo === 5 * P.precoBomba(E) && antes - E.dinheiro === o.custo && o.nota.includes(TO.util.dinheiro(P.precoBomba(E))) ? '' : `cobrou ${antes - E.dinheiro}, e a unidade sai a ${P.precoBomba(E)} (${o.nota})`; },
  'fugir da defesa cobra o que o botão anuncia': () => { const E = TO.estado.E, riv = TO.mundo.selecionaveis().find(o => o.id !== E.torcida.id && o.mapa === E.torcida.mapa);
    /* (antes do primeiro jogo o feed fica calado e o cartão não sai) */
    for (let i = 0; i < 40; i++) { for (const m of E.feed) if (m.peso === 'decisao' && !m.respondido) { if (m.kind === 'partida') TO.feed.encerrarPartida(E, m.id); else m.respondido = { botao: 'teste', rot: '—' }; } TO.tela.passarUmDia(E); for (let k = 0; k < 40 && TO.feed.pendentes(E) > 0 && !TO.feed.travado(E); k++) TO.feed.dropar(E); }
    E.dinheiro = 100000; E.patrimonio.galpao = false; E.patrimonio.cofre = false; E.indicadores.moral = 12; E.indicadores.prestigio = 12; E.relacoes[riv.id] = 0;
    E.ataqueMarcado = { torcida: riv.id, nome: riv.nome, alvo: 'bar', cena: 'bar', ano: E.data.ano, semana: E.data.semana, dia: E.data.dia };
    TO.feed.ataqueSofridoHoje(E);
    const m = E.feedFila.concat(E.feed).find(x => x.kind === 'sofrido' && !x.respondido); if (!m) return 'o cartão da defesa não saiu';
    const nota = m.botoes.find(b => b.id === 'fugir').nota, num = rx => { const k = rx.exec(nota); return k ? +k[1].replace('−', '-').replace(',', '.') : null; };
    TO.feed.naoDesceu(E, E.ataqueMarcado);
    const foi = { moral: (E.indicadores.moral - 12) * 5, prestigio: (E.indicadores.prestigio - 12) * 5, relacao: E.relacoes[riv.id] };
    const diz = { moral: num(/Moral ([−+\d,]+)/), prestigio: num(/Prestígio ([−+\d,]+)/), relacao: num(/Relação ([−+\d,]+)/) };
    return Object.keys(diz).every(k => Math.abs(diz[k] - foi[k]) < 0.06) && /22%/.test(nota) ? '' : `diz "${nota}", e fez moral ${foi.moral.toFixed(1)}, prestígio ${foi.prestigio.toFixed(1)}, relação ${foi.relacao}, caixa ${E.dinheiro - 100000}`; },
  'toda viagem é cobrada, e o relatório da semana fecha com o caixa': () => { const E = TO.estado.E, F = TO.financeiro, ruins = []; let viagens = 0, vistos = new Set();
    E.professorMMA = { desde: 0, n: 2 }; E.advogados = { desde: 0, n: 1 }; E.dinheiro = 2000000;
    for (let i = 0; i < 180; i++) {
      for (const m of E.feed) if (m.peso === 'decisao' && !m.respondido) { if (m.kind === 'partida') TO.feed.encerrarPartida(E, m.id); else m.respondido = { botao: 'teste', rot: '—' }; }
      const hoje = F.viagensDaSemana(E).find(j => j.dia === E.data.dia);
      if (hoje && hoje.dia > 1) { viagens++; const pg = (E.caravanasPagas || {})[hoje.chave]; if (!pg) ruins.push(`semana ${E.data.semana}, ${hoje.cidadeAdv}: de graça`); }
      TO.tela.passarUmDia(E); for (let k = 0; k < 40 && TO.feed.pendentes(E) > 0 && !TO.feed.travado(E); k++) TO.feed.dropar(E);
      const s = E.ultimaSemana; if (s && !vistos.has(s.semana)) { vistos.add(s.semana);
        const soma = s.despesas.reduce((t, d) => t + d.v, 0); if (Math.abs(soma - s.despesa) > 2) ruins.push(`semana ${s.semana}: as linhas somam ${Math.round(soma)} e a despesa é ${Math.round(s.despesa)}`); }
    }
    return ruins.length ? ruins.slice(0, 4).join('; ') : viagens > 5 ? '' : `só ${viagens} viagens`; },
  'o estádio que o jogo escreve é o da cena que abre': () => { const n = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/^(estadio|arena)( d[aeo]s?)? /, '').replace(/[^a-z0-9]/g, '');
    const LP = TO.dados.estadiosLowPoly, E = TO.estado.E, ruins = [], adv = 'fortaleza';
    const ver = (casa, fora) => { const id = String(TO.tela.cenaDoEstadio(E, { casaId: casa, foraId: fora })).split('@')[0], nome = TO.mundo.estadioDoJogo(casa, fora).nome;
      /* (os três moldes dos clubes de fora do Brasil servem a dezenas de estádios: na tela sai o nome de verdade, e o do molde não aparece) */
      if (LP[id] && !/^estadio-sul-/.test(id) && n(LP[id].nome) !== n(nome)) ruins.push(`${casa} × ${fora}: escreve ${nome} e abre ${LP[id].nome}`); };
    for (const t of TO.dados.times) if (t.id !== adv) ver(t.id, adv);
    ver('remo', 'paysandu'); ver('paysandu', 'remo');
    if (n(TO.mundo.estadioDoJogo('paysandu', 'remo').nome) !== 'mangueirao') ruins.push('o Re-Pa saiu do Mangueirão');
    return ruins.slice(0, 6).join('; '); },
  'abrir subsede fora não leva o presidente': () => { const E = TO.estado.E, P = TO.patrimonio, pres = TO.membros.presidente(E); E.dinheiro = 9e6;
    for (const m of E.membros) if (m.cargo === 'diretoria' && m !== pres) m.forca = m.defesa = 20; pres.forca = pres.defesa = 15;
    const o = P.cidadesCandidatas(E)[0]; const r = P.comprar(E, 'filial:' + (o.id || o.cidade || o));
    return !(E.patrimonio.filiais || []).length ? 'a subsede não abriu: ' + JSON.stringify(r) : pres.filial ? 'o presidente foi pra ' + pres.filial : ''; },
};
teste('regras', 'as contas que já quebraram', 12, async () => {
  const ruins = [];
  for (const [nome, fn] of Object.entries(REGRAS)) {
    const P = await jogoNovo('Mancha Verde');
    try { const r = await P.pg.evaluate(fn); if (r) ruins.push(`${nome}: ${r}`); } catch (e) { ruins.push(`${nome}: ${e.message.split('\n')[0]}`); }
    ruins.push(...P.erros.map(e => nome + ': ' + e));
    await P.fechar();
  }
  semErro(ruins);
  return `${Object.keys(REGRAS).length} regras`;
});

/* UM ANO: o dia passa pela porta de serviço do jogo (`passarUmDia`). O caixa quebrado não é defeito; o caixa que explode ou vira NaN é. */
const CAIXA = [-400000, 6000000];
for (const [nome, modo] of [['Mancha Verde', 'quieto'], ['Mancha Verde', 'respondendo'], ['Camisa 12', 'respondendo'], ['Torcida Jovem', 'respondendo']])
  teste('ano', `${nome}, ${modo}`, 20, async () => {
    const P = await jogoNovo(nome), { pg } = P;
    let r = null, min = Infinity, max = -Infinity;
    for (let k = 0; k < 13; k++) {
      r = await pg.evaluate(modo => {
        const E = TO.estado.E, U = TO.util, falhas = [];
        let min = Infinity, max = -Infinity, respostas = 0;
        const quieto = m => { if (m.kind === 'partida') TO.feed.encerrarPartida(E, m.id); else m.respondido = { botao: 'teste', rot: '—' }; };
        for (let i = 0; i < 29; i++) {
          for (const m of E.feed.slice()) if (m.peso === 'decisao' && !m.respondido) {
            /* respondendo: a regra de cada botão roda (feed.js `responder`); a tela que ele abriria fica de fora (é o grupo `brigas`) */
            const bts = (m.botoes || []).filter(b => !b.off && !b.travado);
            if (modo === 'respondendo' && m.kind !== 'partida' && bts.length) {
              const b = U.escolher(bts);
              try { TO.feed.responder(E, m.id, b.id); respostas++; } catch (e) { falhas.push(`${m.kind}/${b.id}: ${e.message}`); }
            }
            if (!m.respondido) quieto(m);
          }
          if (E.reuniao) for (const it of E.reuniao.pauta) if (!it.decidido) it.decidido = { botao: 'teste', rot: '—' };
          TO.tela.passarUmDia(E);
          for (let k = 0; k < 40 && TO.feed.pendentes(E) > 0 && !TO.feed.travado(E); k++) TO.feed.dropar(E);
          const c = E.dinheiro; min = Math.min(min, c); max = Math.max(max, c);
        }
        return { min, max, respostas, falhas, abs: E.data.absoluto, ano: E.data.ano, caixa: E.dinheiro, membros: (E.membros || []).length,
                 ruins: ['moral', 'prestigio'].filter(k => !Number.isFinite(E.indicadores[k])) };
      }, modo);
      min = Math.min(min, r.min); max = Math.max(max, r.max);
      P.erros.push(...r.falhas);
    }
    await P.fechar();
    semErro(P.erros);
    exigir(r.abs >= 365, `passaram só ${r.abs} dias`);
    exigir(Number.isFinite(r.caixa) && min >= CAIXA[0] && max <= CAIXA[1], `o caixa saiu da faixa: de ${Math.round(min)} a ${Math.round(max)}`);
    exigir(!r.ruins.length, 'indicador que não é número: ' + r.ruins.join(', '));
    return `caixa de ${Math.round(min / 1000)} a ${Math.round(max / 1000)} mil, ${r.membros} membros`;
  });

/* AS CENAS DE BRIGA, SEM DESENHO: o combate roda no passo de 1/20 s até acabar */
const CENAS_POR_VEZ = 4;
for (let parte = 0; parte < CENAS_POR_VEZ; parte++)
  teste('cenas', `parte ${parte + 1} de ${CENAS_POR_VEZ}`, 15, async () => {
    const P = await jogoNovo('Mancha Verde'), { pg } = P;
    await pg.evaluate(async () => { try { await TO.jogo3d.briga3d.pronto; } catch (e) {} });
    /* as de briga (com lugar pros dois lados); dos estádios, uma amostra que roda com o dia do mês — `--todas` faz todos (uns 2 minutos) */
    const todas = await pg.evaluate(() => Object.keys(TO.dados.cenas).filter(id => id !== 'festa' && !/-3d$/.test(id) && ['mandante', 'visitante'].every(l => (TO.dados.cenas[id].spawns || []).some(s => s.lado === l))));
    const rua = todas.filter(id => !/^estadio-[a-z]/.test(id)), est = todas.filter(id => /^estadio-[a-z]/.test(id));
    const ids = [...rua, ...(OPC.todas ? est : est.filter((_, i) => i % 9 === new Date().getDate() % 9))].filter((_, i) => i % CENAS_POR_VEZ === parte);
    const ruins = [];
    for (const id of ids) {
      const r = await pg.evaluate(rodarCena, id);
      if (r) ruins.push(`${id}: ${r}`);
    }
    await P.fechar();
    semErro([...ruins, ...P.erros]);
    return `${ids.length} cenas`;
  });
function rodarCena(id) {
  const E = TO.estado.E, C = TO.diaJogo.combate, A = TO.diaJogo.arredores, M = TO.mundo;
  const nossos = E.membros.filter(TO.membros.disponivel).slice(0, 30), riv = M.selecionaveis().find(o => o.id !== E.torcida.id && o.mapa === E.torcida.mapa);
  const c1 = M.coresDaTorcida(E.torcida), c2 = M.coresDaTorcida(riv);
  try {
    A.usarCena(id);
    const J = C.criarEstado({ escalacao: nossos, intencao: 'atacar', bombas: 2, efetivoRival: 30, local: id, bondes: [
      { lado: 'mandante', n: 30, nossa: true, nome: E.torcida.nome, cor: c1.cor, cor2: c1.cor2, sigla: 'NOS' },
      { lado: 'visitante', n: 30, nossa: false, id: riv.id, nome: riv.nome, cor: c2.cor, cor2: c2.cor2, sigla: 'ELE' }] });
    /* os dois lados se procuram, como em toda briga marcada */
    const deles = [...new Set(J.discos.filter(d => !d.doJogador).map(d => d.spawn))], meu = (J.discos.find(d => d.doJogador) || {}).spawn;
    for (const s of deles) J.bondes[s] = Object.assign(J.bondes[s] || { id: s }, { humor: 'atacar', agirEm: 0, alvo: meu });
    for (const d of J.discos) { d.guarda = false; d.daCasa = false; }
    J.acordou = true; J.paz = false;
    const fora0 = J.discos.filter(d => !A.caminhavel(d.x, d.y)).length;
    if (fora0) return `${fora0} de ${J.discos.length} nasceram fora do chão`;
    const teclas = {}; let q = 0;
    for (; q < 20 * 420 && !J.acabou; q++) {
      if (q === 20) C.darComando(J, 'pracima');
      C.passo(J, 0.05, teclas, true);
      if (q % 100 === 0 && J.discos.some(d => !Number.isFinite(d.x + d.y))) return 'disco sem posição (NaN) aos ' + (q / 20) + ' s';
    }
    if (!J.acabou) { const v = l => J.discos.filter(d => d.lado === l && d.vivo && !d.entrou && !d.sumiu).length; return `não terminou em 7 minutos (${v('mandante')} × ${v('visitante')} de pé)`; }
    const fora = J.discos.filter(d => d.vivo && !d.entrou && !d.sumiu && !A.caminhavel(d.x, d.y)).length;
    return fora > 2 ? `${fora} acabaram fora do chão` : null;
  } catch (e) { return 'quebrou: ' + String(e.stack || e).split('\n').slice(0, 3).join(' '); }
}

/* A CHEGADA COM TORCIDA GRANDE, sem desenho: 350 nossos, 120 da outra e 200 visitantes nos arredores de verdade. Ninguém nasce fora do
   chão, nenhum portão selado, e o nosso bonde inteiro entra andando antes do prazo de 150 s (quem entra pelo prazo estava preso) */
teste('cenas', 'chegada nos arredores com 670 pessoas', 30, async () => {
  const P = await jogoNovo('Mancha Verde'), { pg } = P, ruins = [], dia = new Date().getDate();
  const todos = await pg.evaluate(() => Object.keys(TO.dados.arredoresReais).filter(id => !id.includes('@')));
  const ids = OPC.todas ? todos : ['estadio-vila-belmiro', 'estadio-zama-maciel', ...todos.filter((_, i) => i % 40 === dia % 40)];
  for (const id of ids) {
    const r = await pg.evaluate(chegadaGrande, id);
    if (r) ruins.push(`${id}: ${r}`);
  }
  await P.fechar();
  semErro([...ruins, ...P.erros]);
  return `${ids.length} estádios`;
});
/* EM PAZ NINGUÉM RECUA (29/12/2026): na chegada ao Castelão com o Ceará em casa, a PM perto do portão bastava pra "os visitantes recuaram", e metade da visitante ia vadiar em
   volta do estádio em vez de entrar. Aqui a PM fica colada nela, com o alerta no máximo e sem briga; com briga (sem a PM no meio nem o bonde em bloco), a regra continua valendo */
teste('regras', 'em paz a visitante não recua da PM', 20, async () => {
  const P = await jogoNovo('Mancha Verde'), { pg } = P;
  const r = await pg.evaluate(() => { const E = TO.estado.E, C = TO.diaJogo.combate, A = TO.diaJogo.arredores, sai = {};
    for (const paz of [true, false]) { TO.util.usarSemente(5); A.usarCena('arredores', 'estadio-castelao');
      const J = C.criarEstado({ escalacao: E.membros.slice(0, 40).map((m, i) => Object.assign({}, m, { id: 'x' + i, ferido: 0, preso: 0 })), intencao: 'paz', paz: true, bombas: 0, local: 'arredores', estadioLP: 'estadio-castelao', bondes: [
        { lado: 'mandante', n: 40, nossa: true, id: 'a', nome: 'a', cor: '#0a0', cor2: '#fff', sigla: 'A' }, { lado: 'visitante', n: 20, nossa: false, id: 'c', nome: 'c', cor: '#a00', cor2: '#fff', sigla: 'C' }] });
      const v = J.discos.filter(d => d.lado === 'visitante'); let recuou = 0;
      for (let i = 0; i < 60; i++) { J.alerta = 100; J.paz = paz; J.policiais.forEach((p, k) => { const d = v[k % v.length]; p.vivo = true; p.x = d.x + 12; p.y = d.y; }); J.aparta = null; J.comandos = false; if (!paz) J.caidos.mandante = 1; C.passo(J, 1 / 30); if (J.recuoVisitante) recuou++; }
      sai[paz ? 'paz' : 'briga'] = recuou; sai.pms = J.policiais.length; }
    return sai; });
  const erros = P.erros.slice(); await P.fechar(); exigir(r.pms, 'a cena veio sem PM: o teste não mede nada'); semErro([...(r.paz ? [`em paz, a visitante recuou em ${r.paz} de 60 passos`] : []), ...(r.briga ? [] : ['com briga, a visitante deixou de recuar da PM']), ...erros]); return `com briga recua (${r.briga} de 60 passos), em paz não`;
});
function chegadaGrande(id) {
  const E = TO.estado.E, C = TO.diaJogo.combate, A = TO.diaJogo.arredores; TO.util.usarSemente(5);
  A.usarCena('arredores', id);
  const nossos = [...E.membros, ...E.membros].slice(0, 350).map((m, i) => Object.assign({}, m, { id: 'x' + i, ferido: 0, preso: 0 }));
  const J = C.criarEstado({ escalacao: nossos, intencao: 'paz', paz: true, bombas: 0, local: 'arredores', estadioLP: id, bondes: [
    { lado: 'mandante', n: 350, nossa: true, id: 'a', nome: 'a', cor: '#0a0', cor2: '#fff', sigla: 'A' },
    { lado: 'mandante', n: 120, nossa: false, id: 'b', nome: 'b', cor: '#00a', cor2: '#fff', sigla: 'B' },
    { lado: 'visitante', n: 200, nossa: false, id: 'c', nome: 'c', cor: '#a00', cor2: '#fff', sigla: 'C' }] });
  const fora = J.discos.filter(d => !A.caminhavel(d.x, d.y)).length;
  if (fora) return `${fora} nasceram fora do chão`;
  if ((J.portoesSelados || []).length) return 'portão selado: ' + J.portoesSelados.map(p => p.portao).join(', ');
  for (let q = 0; q < 20 * 160 && !J.acabou; q++) { if (q === 20) C.mandarEntrar(J); C.passo(J, 0.05, {}, true); }
  const presos = J.discos.filter(d => d.porEmperro).length;
  return !J.acabou ? 'não entrou em 160 s' : presos ? `${presos} presos seguraram a cena até ${Math.round(J.t)} s` : null;
}

/* CADA TIPO DE BRIGA PELA PORTA DO JOGO: o que abre, na página, com `x` = o contexto montado por `preparo` */
const PORTAS = {
  'bairro: atacamos a praça': x => TO.tela.abrirBrigaBairro({ rival: x.riv, cid: x.cid, tipo: 'praca', bairroId: x.bairro.id, bairro: x.bairro.nome, atacamos: true }),
  'bairro: atacamos no jogo': x => TO.tela.abrirBrigaBairro({ rival: x.riv, cid: x.cid, tipo: 'jogo', bairroId: x.bairro.id, bairro: x.bairro.nome, atacamos: true }),
  'bairro: vieram na bobeira': x => TO.tela.abrirBrigaBairro({ rival: x.riv, cid: x.cid, tipo: 'bobeira', bairroId: x.bairro.id, bairro: x.bairro.nome, atacamos: false }),
  'briga na praia': x => TO.tela.abrirAcaoEmCena({ cena: 'bairro-praia', acao: 'atacar', alvo: { tipo: 'caravana', torcidaId: x.riv, nome: x.nome }, efetivoRival: 14 }, 14),
  'briga no metrô': x => TO.tela.abrirAcaoEmCena({ cena: 'bairro-metro', acao: 'atacar', alvo: { tipo: 'caravana', torcidaId: x.riv, nome: x.nome }, efetivoRival: 14 }, 14),
  'ataque ao bar deles': x => TO.tela.abrirAcaoEmCena({ cena: 'bar', acao: 'atacar', alvo: { tipo: 'bar', torcidaId: x.riv, nome: x.nome }, efetivoRival: 18 }, 20),
  'ataque à subsede deles': x => TO.tela.abrirAcaoEmCena({ cena: 'subsede', acao: 'atacar', alvo: { tipo: 'subsede', torcidaId: x.riv, nome: x.nome }, efetivoRival: 14 }, 16),
  'a sede invadida': x => { const E = TO.estado.E; TO.patrimonio.faixasDe(E).tomadas.push({ de: x.riv, nome: x.nome, variante: 0 });
    E.invasoes = { [E.data.ano]: { vai: true, feita: false, modo: 'agressiva', material: { tipo: 'faixa', de: x.riv, nome: x.nome, variante: 0 } } }; TO.tela.abrirInvasaoDaSede({ dados: { ano: E.data.ano } }, false); },
  'ataque à casa de piscina': x => TO.tela.abrirAcaoEmCena({ cena: 'casa-piscina', acao: 'atacar', alvo: { tipo: 'casa', cena: 'casa-piscina', torcidaId: x.riv, nome: x.nome, zona: 'Norte' }, efetivoRival: 12 }, 14),
  'ataque à reunião deles': x => TO.tela.abrirAcaoEmCena({ cena: 'praca-reuniao', acao: 'atacar', alvo: { tipo: 'reuniao', cena: 'praca-reuniao', torcidaId: x.riv, nome: x.nome, zona: 'Norte' }, efetivoRival: 12 }, 14),
  'pressão no CT': () => TO.tela.abrirAcaoEmCena({ cena: 'ct', acao: 'pressionar', alvo: { nome: TO.estado.E.torcida.clube, tipo: 'ct' }, efetivoRival: 10 }, 20),
  'defesa do bar': x => x.defesa({ alvo: 'bar', cena: 'bar' }),
  'defesa da casa de piscina': x => x.defesa({ alvo: 'casa', cena: 'casa-piscina', zona: 'Norte' }),
  'defesa da reunião': x => x.defesa({ alvo: 'reuniao', cena: 'praca-reuniao', zona: 'Norte' }),
  'defesa da concentração': x => x.defesa({ alvo: 'concentracao', cena: 'praca' }),
  'defesa na pista': x => x.defesa({ alvo: 'pista', cena: 'pista' }),
  'emboscada no posto': x => x.defesa({ alvo: 'emboscada', cena: 'emb-posto' }),
  'emboscada no ônibus': x => x.defesa({ alvo: 'emboscada', cena: 'emb-onibus' }),
  'escolta do aliado': x => TO.tela.abrirEscolta({ rival: x.riv, aliado: x.ali, escolta: 6, aliados: 10 }),
  'rua livre': x => TO.tela.abrirBrigaLivre({ rivalId: x.riv, deles: 5, escalacao: TO.estado.E.membros.filter(TO.membros.disponivel).slice(0, 6) }),
  'arredores do estádio': x => TO.tela.abrirAcaoEmCena({ cena: 'arredores', acao: 'atacar', alvo: { tipo: 'caravana', torcidaId: x.riv, nome: x.nome }, efetivoRival: 40 }, 40),
  'briga do tutorial': () => TO.tela.abrirBrigaDoTutorial(() => { window.__tutorial = true; }),
};
const nomes = Object.keys(PORTAS), POR_PAGINA = 5;
for (let i = 0; i < nomes.length; i += POR_PAGINA) {
  const lote = nomes.slice(i, i + POR_PAGINA);
  teste('brigas', lote.join(', '), 25, async () => {
    const P = await jogoNovo('Mancha Verde'), { pg } = P, ruins = [];
    await pg.evaluate(async () => { try { if (TO.jogo3d && TO.jogo3d.briga3d) await TO.jogo3d.briga3d.pronto; } catch (e) {} });
    await pg.waitForFunction(() => !!TO.diaJogo.bonecos3, null, { timeout: 30000 }).catch(() => {});
    for (const n of lote) {
      const antes = P.erros.length;
      try { await umaBriga(pg, n); } catch (e) { ruins.push(`${n}: ${e.message.split('\n')[0]}`); }
      if (P.erros.length > antes) ruins.push(`${n}: ${P.erros[antes]}`);
      /* a que ficou aberta não estraga as outras */
      if (ruins.some(r => r.startsWith(n + ':'))) await pg.evaluate(() => { TO.diaJogo.ponte.parar(); document.getElementById('telaDiaJogo').classList.add('oculto'); document.getElementById('telaRelatorio').classList.add('oculto'); document.body.classList.remove('em-cena'); TO.estado.bloquear(false); });
    }
    await P.fechar();
    semErro([...new Set(ruins)]);
    return `${lote.length} brigas`;
  });
}
/* TODO MUNDO NA TELA (29/12/2026: com a briga3d.js carregada duas vezes, os bonecos iam pro palco que ninguém via, e a bateria passava): na praça em 3D, o palco
   que desenha é o mesmo que tem a câmera andando, cada um de pé tem corpo e anel, os PMs também, e os botões da HUD cabem na tela sem se cobrir */
teste('brigas', 'todo mundo na tela, com anel, e a HUD no lugar', 12, async () => {
  const P = await jogoNovo('Mancha Verde'), { pg } = P;
  await pg.waitForFunction(() => window.TO && TO.jogo3d && TO.jogo3d.briga3d, null, { timeout: 60000 }); await pg.evaluate(async () => { await TO.jogo3d.briga3d.pronto; });
  await pg.evaluate(() => { const E = TO.estado.E, r = TO.mundo.selecionaveis().find(o => o.id !== E.torcida.id && o.mapa === E.torcida.mapa); TO.tela.abrirAcaoEmCena({ cena: 'praca', acao: 'atacar', alvo: { tipo: 'concentracao', torcidaId: r.id, nome: r.nome }, efetivoRival: 14 }, 20); });
  await pg.waitForFunction(() => { const b = document.querySelector('#djBote:not([hidden]) .vai'); if (b) b.click(); const J = TO.diaJogo.ponte.J, d = TO.jogo3d.briga3d.palco && TO.jogo3d.briga3d.palco._dbg; return J && J.t > 2.5 && d && d.cenario; }, null, { timeout: 60000 });
  const ruins = await pg.evaluate(() => {
    const J = TO.diaJogo.ponte.J, d = TO.jogo3d.briga3d.palco._dbg, o = [], n = { 'bonecos-aneis': 0, 'bonecos-aneis-pm': 0 }; d.cena.traverse(m => { if (m.name in n) n[m.name] = m.count; });
    const dePe = J.discos.filter(q => q.vivo && !q.preso && !q.entrou && !q.sumiu).length, pms = (J.policiais || []).length;
    if (Math.abs(n['bonecos-aneis'] - dePe) > 2) o.push(`${dePe} de pé e ${n['bonecos-aneis']} anéis`); if (pms && !n['bonecos-aneis-pm']) o.push(`${pms} PMs sem anel`);
    if (!(d.bonecos.conta.vistos >= dePe)) o.push(`${dePe} de pé e ${d.bonecos.conta.vistos} desenhados`); if (d.cam.position.length() < 1) o.push('a câmera do palco está parada no zero: há outro palco desenhando');
    const v = {}; for (const e of performance.getEntriesByType('resource')) { const u = new URL(e.name), q = u.searchParams.get('v'); if (q && /\.m?js$/.test(u.pathname)) (v[u.pathname] = v[u.pathname] || new Set()).add(q); }
    for (const k in v) if (v[k].size > 1) o.push('carregado com dois carimbos: ' + k);
    const c = [...document.querySelectorAll('#djPalco button, .pad-bola, #djPlacar, #djBalanca, #djRelogio')].map(q => [q.dataset.c || q.id || q.className, q.getBoundingClientRect(), q]).filter(([, b, q]) => b.width && b.height && getComputedStyle(q).visibility !== 'hidden' && !q.closest('#djAperto'));
    for (const [k, b] of c) if (b.left < -1 || b.top < -1 || b.right > innerWidth + 1 || b.bottom > innerHeight + 1) o.push('fora da tela: ' + k);
    for (let i = 0; i < c.length; i++) for (let k = i + 1; k < c.length; k++) { const a = c[i][1], b = c[k][1]; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) o.push(`${c[i][0]} em cima de ${c[k][0]}`); }
    return o; });
  const erros = P.erros.slice(); await P.fechar(); semErro([...ruins, ...erros]); return 'praça em 3D';
});
const TETO_DO_PASSO = 1.4;
/* O PASSO DA BRIGA COM 300 (29/12/2026: ele levava 28 ms num computador sem placa de vídeo e a briga cheia andava a 7 quadros). A medida é dividida por uma conta fixa feita na
   mesma hora, pra valer igual em máquina lenta ou ocupada; o teto é o dobro do de hoje. E todo boneco tem os mesmos campos na mesma ordem: campo novo posto no meio da briga entra na lista
   do construtor de `Disco` (combate.js), senão cada boneco vira um formato e a leitura fica umas duas vezes mais lenta */
teste('brigas', 'o passo da briga com 300 pessoas', 14, async () => {
  const P = await jogoNovo('Mancha Verde'), { pg } = P;
  const r = await pg.evaluate(() => {
    const E = TO.estado.E, C = TO.diaJogo.combate, A = TO.diaJogo.arredores, M = TO.mundo, n = 150, riv = M.selecionaveis().find(o => o.id !== E.torcida.id && o.mapa === E.torcida.mapa); A.usarCena('estadio-40');
    const bd = (o, lado, nossa) => ({ lado, n, nossa, id: o.id, nome: o.nome, cor: '#0a0', cor2: '#fff', sigla: 'X' }), nos = E.membros.slice(0, n);
    const J = C.criarEstado({ escalacao: nos, intencao: 'atacar', bombas: 2, efetivoRival: 2 * n - nos.length, local: 'estadio-40', rivalId: riv.id, faixaDefensor: 'eles', setores: true, bondes: [bd(E.torcida, 'mandante', true), bd(riv, 'visitante', false)] });
    const meu = J.discos.find(d => d.doJogador).spawn; for (const k of new Set(J.discos.filter(d => !d.doJogador).map(d => d.spawn))) J.bondes[k] = Object.assign(J.bondes[k] || { id: k }, { humor: 'atacar', agirEm: 0, alvo: meu });
    J.acordou = true; J.paz = false; for (const d of J.discos) { d.guarda = false; d.hp = d.hpMax = d.hpMax * 5; } C.darComando(J, 'pracima');
    /* (a conta fixa: leitura e soma em vetor, como a da briga) */
    const V = new Float64Array(4096).map((_, i) => i * 1.7), fixa = () => { const t = performance.now(); let s = 0; for (let k = 0; k < 400; k++) for (let i = 1; i < 4096; i++) { const d = V[i] - V[i - 1] + k; s += Math.sqrt(d * d + 1); } V[0] = s % 3; return performance.now() - t; };
    for (let k = 0; k < 160; k++) C.passo(J, 0.05, {}, true); fixa(); fixa();
    let melhor = 1e9, ms = 0; for (let j = 0; j < 6; j++) { const f0 = fixa(), t = performance.now(); for (let k = 0; k < 40; k++) C.passo(J, 0.05, {}, true); const m = (performance.now() - t) / 40, f = (f0 + fixa()) / 2; if (m / f < melhor) { melhor = m / f; ms = m; } }
    return { gente: J.discos.length, melhor: +melhor.toFixed(2), ms: +ms.toFixed(1), formatos: new Set(J.discos.map(d => Object.keys(d).join())).size }; });
  const erros = P.erros.slice(); await P.fechar(); semErro(erros);
  exigir(r.gente >= 290, `só ${r.gente} na cena`); exigir(r.formatos <= 3, `${r.formatos} formatos de boneco: há campo novo fora da lista do construtor de Disco`); exigir(r.melhor < TETO_DO_PASSO, `o passo custa ${r.melhor} contas (${r.ms} ms); o teto é ${TETO_DO_PASSO}`);
  return `${r.gente} pessoas, ${r.ms} ms, ${r.melhor} contas`;
}, true);
/* O ÁLBUM DE POSES (sem placa de vídeo, briga cheia): quem está longe sai do álbum, e ninguém some */
/* A BRIGA ESPERA O ESTÁDIO (29/12/2026): no computador lento o Castelão passava dos 12 s de espera e a torcida brigava em pé no céu. Com o cenário a caminho a espera vai até 45 s;
   se ele deu erro, vale o prazo de 12 s. (o relógio da página é adiantado, pra não esperar de verdade) */
teste('brigas', 'a briga espera o estádio terminar de montar', 20, async () => {
  const P = await jogoNovo('Mancha Verde', { busca: '?semplaca=1&nitidez=0.36' }), { pg } = P;
  await pg.waitForFunction(() => window.TO && TO.jogo3d && TO.jogo3d.briga3d && TO.jogo3d.estadio3d, null, { timeout: 60000 }); await pg.evaluate(async () => { await TO.jogo3d.briga3d.pronto; await TO.jogo3d.estadio3d.pronto; });
  const r = await pg.evaluate(async () => { const o = [], E3 = TO.jogo3d.estadio3d, orig = E3.cenarioDaBriga, Q = TO.diaJogo.ponte, dorme = t => new Promise(k => setTimeout(k, t)), agora = performance.now.bind(performance); let mais = 0; performance.now = () => agora() + mais;
    const e = TO.estado.E, sel = TO.mundo.selecionaveis(), meu = sel.find(t => t.id === e.torcida.id) || e.torcida, dele = sel.find(t => t.clubeId !== e.torcida.clubeId), $ = i => document.getElementById(i);
    const bonde = (t, lado) => { const q = TO.mundo.torcida(t.id) || t, c = TO.mundo.coresDaTorcida(q); return { lado, n: 20, nossa: t.id === e.torcida.id, id: t.id, nome: q.nome, cor: c.cor, cor2: c.cor2, cor3: c.cor3, sigla: TO.mundo.siglaTorcida(q) }; };
    const abre = async est => { mais = 0; const config = { escalacao: TO.planejamento.aptosDoJogo(e, e.torcida.mapa).slice(0, 20), intencao: 'atacar', setores: true, bondes: [bonde(meu, 'mandante'), bonde(dele, 'visitante')], efetivoRival: 20, local: est, faixaDefensor: 'ambos', rivalId: dele.id, semArmas: true, bombas: 0, festas: [] };
      const P3 = TO.jogo3d.palcoDe(est, config), c = $('djPrincipal'); $('djPalco').hidden = false; c.hidden = false; for (const i of ['djPrincipal3d', 'djSobre']) if ($(i)) $(i).hidden = true; if (!P3) return null; Q.montar({ canvas: c, config, aoTerminar: () => {}, tres: true, renderizador: P3.renderizador, sobreGL: null, bonecos: false }); await dorme(900); return P3.renderizador; };
    const cortina = () => { const x = document.querySelector('.j3d-espera'); return !!(x && !x.hidden); };
    let solta, erra; E3.cenarioDaBriga = (...a) => new Promise((ok, no) => { solta = () => orig.apply(E3, a).then(ok, no); erra = () => no(new Error('teste: o estádio não veio')); });
    let R = await abre('estadio-vila-belmiro'); if (!R || !solta) return ['a briga da arquibancada não abriu em 3D']; const t0 = Q.J.t;
    mais = 20000; await dorme(500); if (!R.carregando() || !cortina()) o.push('com o estádio a caminho há 20 s, a briga começou sem ele'); if (Q.J.t - t0 > 0.2) o.push(`o relógio da briga andou ${(Q.J.t - t0).toFixed(1)} s na espera`);
    mais = 46000; await dorme(500); if (R.carregando()) o.push('a espera não tem fim: 46 s e ainda segura');
    mais = 20000; solta(); for (let i = 0; i < 60 && R.carregando(); i++) await dorme(200); await dorme(600); if (R.carregando() || cortina()) o.push('o estádio chegou e a cortina ficou'); if (!R._dbg.cenario) o.push('o estádio chegou e não entrou na cena');
    Q.parar && Q.parar(); solta = null; R = await abre('estadio-mineirao'); if (solta) { erra(); await dorme(200); mais = 13000; await dorme(400); if (R.carregando()) o.push('o estádio deu erro e a briga ficou presa na espera'); } else o.push('a segunda briga não pediu o estádio');
    E3.cenarioDaBriga = orig; return o; });
  const erros = P.erros.filter(e => !/teste: o estádio não veio|briga 3D, o estádio/.test(e)); await P.fechar(); semErro([...r, ...erros]); return 'segura até 45 s com ele a caminho, 12 s se deu erro';
});
/* A CHEGADA ADIANTADA, sem placa: o itinerário abre e a rua do estádio de hoje se monta; a cena da chegada usa a mesma, e a que ninguém abriu sai quando vem outra */
teste('brigas', 'a chegada se monta enquanto o itinerário está na tela', 25, async () => {
  const P = await jogoNovo('Mancha Verde', { busca: '?semplaca=1&nitidez=0.36' }), { pg } = P;
  await pg.waitForFunction(() => window.TO && TO.jogo3d && TO.jogo3d.briga3d && TO.jogo3d.estadio3d && TO.jogo3d.adiantarChegada, null, { timeout: 60000 }); await pg.evaluate(async () => { await TO.jogo3d.briga3d.pronto; await TO.jogo3d.estadio3d.pronto; });
  const r = await pg.evaluate(async () => { const o = [], J3 = TO.jogo3d, pal = J3.briga3d.palco, orig = pal.adiantarCena, pedidas = [];
    pal.adiantarCena = id => { const p = orig(id); pedidas.push([id, p]); return p; };
    const E = TO.estado.E; for (let d = 0; d < 40 && !E.proximoJogo; d++) TO.estado.avancarDia(); const pj = E.proximoJogo; if (!pj) return ['40 dias sem jogo marcado']; const eu = E.torcida.clubeId, casaId = pj.casa ? eu : pj.advId, foraId = pj.casa ? pj.advId : eu;
    const msg = { id: 'teste-dia', kind: 'partida', dados: { casaId, foraId, somosCasa: !!pj.casa, gols: [], festas: [], presenca: [{ id: E.torcida.id, casa: !!pj.casa, n: 40, nome: E.torcida.nome }] } };
    if (TO.tela.abrirItinerario(msg) === false || !pedidas.length || !pedidas[0][1]) return ['o itinerário abriu e nenhuma chegada foi pedida'];
    const [id, p] = pedidas[0], c = await p; if (!c || !c.rua) o.push('a chegada adiantada veio sem a rua junta'); if (orig(id) !== p) o.push('pedir a mesma de novo montou outra');
    /* (outra no lugar: a de antes sai da memória) */
    let saiu = false; const lib = c.liberar; c.liberar = function () { saiu = true; return lib.apply(this, arguments); }; const outra = id === 'estadio-zama-maciel-3d' ? 'estadio-serrinha' : 'estadio-zama-maciel', q = J3.adiantarChegada(outra); if (!q) return [...o, 'a segunda não foi pedida']; const c2 = await q; await 0; if (!saiu) o.push('a chegada que ninguém abriu ficou na memória');
    /* (e a cena pega a pronta) */
    J3.palcoDe('arredores', { estadioLP: outra }); if (orig(outra + '-3d') === q) o.push('a cena não levou a chegada pronta'); pal.adiantarCena = orig; c2.liberar(); return o; });
  const erros = P.erros.slice(); await P.fechar(); semErro([...r, ...erros]);
});
/* O ITINERÁRIO NÃO TRAVA: enquanto a chegada se monta (chegada_linha.js), a página devolve a vez. Eram paradas de 2 a 3 s. A folga é pra máquina cheia: a mesma medida, um instante antes, dá o
   quanto a máquina para sozinha. */
teste('brigas', 'a página não para enquanto a chegada se monta', 25, async () => {
  const P = await jogoNovo('Mancha Verde', { busca: '?semplaca=1&nitidez=0.36' }), { pg } = P;
  await pg.waitForFunction(() => window.TO && TO.jogo3d && TO.jogo3d.briga3d && TO.jogo3d.adiantarChegada, null, { timeout: 60000 }); await pg.evaluate(() => TO.jogo3d.briga3d.pronto); await pg.waitForTimeout(6000);
  const r = await pg.evaluate(async () => { const o = [], J3 = TO.jogo3d, dorme = t => new Promise(k => setTimeout(k, t)); let maior = 0, vivo = true, u = performance.now(); const bate = () => { const t = performance.now(); maior = Math.max(maior, t - u); u = t; if (vivo) setTimeout(bate, 0); }; bate();
    await dorme(1500); const parada = maior, v = []; let c; for (const e of ['estadio-allianz-parque', 'estadio-beira-rio']) { maior = 0; c = await J3.adiantarChegada(e); await dorme(100); v.push(Math.round(maior)); if (!c || !c.rua) return ['a chegada adiantada não veio: ' + e]; if (!/contas/.test(c.tempos || '')) o.push(e + ': a segunda linha não montou, foi a página'); } vivo = false;
    /* (a melhor de duas: com outros navegadores desenhando ao lado, uma parada à toa acontece) */
    const m = Math.min(...v), teto = 300 + parada * 2; if (m > teto) o.push(`a página parou ${v.join(' e ')} ms (cabiam ${Math.round(teto)})`);
    return o; });
  const erros = P.erros.slice(); await P.fechar(); semErro([...r, ...erros]);
}, true);
/* (na primeira montagem da sessão as fotos ainda estavam descendo, a segunda linha caía, e a página travava montando sozinha: 29/12/2026) */
teste('brigas', 'com a internet lenta, a segunda linha espera as fotos', 20, async () => {
  const P = await jogoNovo('Mancha Verde', { busca: '?semplaca=1&nitidez=0.36' }), { pg } = P; let fotos = 0;
  await pg.waitForFunction(() => window.TO && TO.jogo3d && TO.jogo3d.briga3d && TO.jogo3d.adiantarChegada, null, { timeout: 60000 });
  await pg.context().route(/\/texturas\/.*\.(jpe?g|png|webp)/, async q => { fotos++; await new Promise(k => setTimeout(k, 1500)); await q.continue().catch(() => {}); });
  await pg.evaluate(() => TO.jogo3d.briga3d.pronto); const t = await pg.evaluate(async () => { const c = await TO.jogo3d.adiantarChegada('estadio-serrinha'); return c && c.rua ? c.tempos || '' : null; });
  const erros = P.erros.slice(), r = t == null ? ['a chegada não veio'] : /contas/.test(t) ? [] : ['a segunda linha caiu, e foi a página que montou: ' + t]; if (!fotos) r.push('nenhuma foto atrasou: o teste não mede nada'); await P.fechar(); semErro([...r, ...erros]); return `${fotos} fotos atrasadas em 1,5 s`;
});
teste('brigas', 'sem a segunda linha do navegador, a página monta a chegada', 20, async () => {
  const P = await jogoNovo('Mancha Verde', { busca: '?semplaca=1&nitidez=0.36', antes: "{ const W = window.Worker; window.Worker = function (u, o) { if (!/chegada_linha/.test(u)) return new W(u, o); const l = { postMessage() {} }; setTimeout(() => l.onerror && l.onerror({ message: 'teste: sem segunda linha' }), 20); return l; }; }" }), { pg } = P;
  await pg.waitForFunction(() => window.TO && TO.jogo3d && TO.jogo3d.briga3d && TO.jogo3d.adiantarChegada, null, { timeout: 60000 }); await pg.evaluate(() => TO.jogo3d.briga3d.pronto);
  const r = await pg.evaluate(async () => { const c = await TO.jogo3d.adiantarChegada('estadio-zama-maciel'); return !c || !c.rua ? ['a chegada não veio'] : /contas/.test(c.tempos || '') ? ['a segunda linha andou: o teste não testa nada'] : []; });
  const erros = P.erros.filter(e => !/segunda linha/.test(e)); await P.fechar(); semErro([...r, ...erros]);
});
teste('brigas', 'a multidão sem placa de vídeo sai do álbum de poses', 25, async () => {
  const P = await jogoNovo('Mancha Verde', { busca: '?semplaca=1&nitidez=0.36' }), { pg } = P;
  await pg.setViewportSize({ width: 640, height: 400 });
  await pg.waitForFunction(() => window.TO && TO.jogo3d && TO.jogo3d.briga3d, null, { timeout: 60000 }); await pg.evaluate(async () => { await TO.jogo3d.briga3d.pronto; });
  await pg.evaluate(() => { const E = TO.estado.E, r = TO.mundo.selecionaveis().find(o => o.id !== E.torcida.id && o.mapa === E.torcida.mapa); TO.tela.abrirAcaoEmCena({ cena: 'rua', acao: 'atacar', alvo: { tipo: 'caravana', torcidaId: r.id, nome: r.nome }, efetivoRival: 70 }, 70); });
  await pg.waitForFunction(() => { const b = document.querySelector('#djBote:not([hidden]) .vai'); if (b) b.click(); const J = TO.diaJogo.ponte.J, d = TO.jogo3d.briga3d.palco && TO.jogo3d.briga3d.palco._dbg; return J && J.t > 0.5 && d && d.cenario; }, null, { timeout: 60000 });
  const r = await pg.evaluate(async () => { const d = TO.jogo3d.briga3d.palco._dbg, J = TO.diaJogo.ponte.J, o = []; let melhor = 0;
    if (!d.bonecos._dbg.cfg.album) return ['o modo sem placa não ligou'];
    for (const t0 = performance.now(); performance.now() - t0 < 14000 && melhor < 40;) { await new Promise(k => setTimeout(k, 200)); melhor = Math.max(melhor, d.bonecos.conta.album);
      const c = d.bonecos.conta, fora = J.discos.filter(q => q.vivo && !q.preso && !q.entrou && !q.sumiu).length; if (c.vistos + c.cortados < fora - 2) { o.push(`${fora} de pé e ${c.vistos + c.cortados} contados`); break; } }
    if (melhor < 40) o.push('só ' + melhor + ' saíram do álbum');
    /* (os PMs também, com o cassetete na malha; e cada um no álbum continua com o anel) */
    for (const t0 = performance.now(); performance.now() - t0 < 12000;) { await new Promise(k => setTimeout(k, 200)); const f = d.bonecos._dbg.folhas.get('corpo|pm'); if (f && f.linhas.size) break; }
    const pm = (J.policiais || []).length, X = d.bonecos._dbg, fp = X.folhas.get('corpo|pm'); /* (só cobra se algum esteve longe o bastante e na tela) */ if (pm && !(fp && fp.linhas.size) && J.policiais.some(p => p._album)) o.push('nenhum PM entrou no álbum'); if (fp && !fp.doObjeto.length) o.push('o PM do álbum está sem o cassetete');
    const an = {}; d.cena.traverse(m => { if (/^bonecos-aneis/.test(m.name)) an[m.name] = m.count; }); const dePe = J.discos.filter(q => q.vivo && !q.preso && !q.entrou && !q.sumiu).length; if (d.bonecos.conta.cortados < 5 && Math.abs((an['bonecos-aneis'] || 0) - dePe) > 4) o.push(`${dePe} de pé e ${an['bonecos-aneis']} anéis`);
    for (const f of X.folhas.values()) if (f && !(f.lotes[1].idx.count < f.lotes[0].idx.count * 0.7)) o.push('a malha leve de ' + f.kc + ' não é mais leve');
    const F = [...d.bonecos._dbg.folhas.values()].filter(Boolean); if (F.some(f => f.dados.some(v => !Number.isFinite(v)))) o.push('pose com número inválido'); const gl = d.renderer.getContext(); if (gl.getError()) o.push('erro da placa ao desenhar o álbum');
    for (const f of F) { let alto = 0; for (let i = 1; i < f.n * 4 * f.linhas.size; i += 4) alto = Math.max(alto, f.dados[i]); if (alto < 25 || alto > 60) o.push('pose com altura estranha: ' + alto.toFixed(1)); }
    return o; });
  const erros = P.erros.slice(); await P.fechar(); semErro([...r, ...erros]); return '140 pessoas na rua';
});
/* O CORPO DO PRESIDENTE (29/12/2026, o print do iPhone: "Boneco transparente do nada"): tapado por um prédio ele não é refeito; sumido de verdade, é; e a malha dele, em uso, não
   sai da fila das guardadas quando as brigas seguintes trazem gente nova */
teste('brigas', 'o corpo do presidente: tapado, sumido e a malha guardada', 25, async () => {
  const P = await jogoNovo('Mancha Verde'), { pg } = P;
  await pg.setViewportSize({ width: 390, height: 640 });
  await pg.waitForFunction(() => window.TO && TO.jogo3d && TO.jogo3d.briga3d, null, { timeout: 60000 }); await pg.evaluate(async () => { await TO.jogo3d.briga3d.pronto; });
  await pg.evaluate(() => { const E = TO.estado.E, r = TO.mundo.selecionaveis().find(o => o.id !== E.torcida.id && o.mapa === E.torcida.mapa); TO.tela.abrirAcaoEmCena({ cena: 'praca', acao: 'atacar', alvo: { tipo: 'concentracao', torcidaId: r.id, nome: r.nome }, efetivoRival: 6 }, 6); });
  await pg.waitForFunction(() => { const b = document.querySelector('#djBote:not([hidden]) .vai'); if (b) b.click(); const J = TO.diaJogo.ponte.J, d = TO.jogo3d.briga3d.palco && TO.jogo3d.briga3d.palco._dbg; return J && J.t > 0.5 && d && d.cenario; }, null, { timeout: 60000 });
  const r = await pg.evaluate(async () => {
    window.requestAnimationFrame = () => 0; await new Promise(k => setTimeout(k, 200));
    const T3 = await import(new URL('../js/lib/three-0.160.0/three.module.min.js', location.href.replace(/\/[^/]*$/, '/cenario3d/')).href.replace('/cenario3d/js', '/js'));
    const J = TO.diaJogo.ponte.J, P = TO.jogo3d.briga3d.palco, d = P._dbg, { figuras, prova, geomJuntas, guardar } = d.bonecos._dbg, l = J.discos.find(q => q.lider && q.doJogador), o = [], M = 13;
    const roda = async (n, antes, fim) => { for (let i = 0; i < n && !(fim && fim()); i++) { if (antes) antes(); P.desenhar(J, { dt: 1 / 30 }); await new Promise(k => setTimeout(k, 3)); } };
    /* a malha em uso */
    const g = figuras.get(l).corpo.nivel.perto; let saiu = 0; g.addEventListener('dispose', () => saiu++);
    const chave = figuras.get(l).corpo.nivel.chave;
    for (let b = 0; b < 5; b++) { d.bonecos.limpar(); P.desenhar(J, { dt: 1 / 30 }); for (let k = 0; k < 130; k++) guardar(geomJuntas, 'gente' + b + '|' + k, new T3.BufferGeometry()); }
    if (saiu || geomJuntas.get(chave) !== g) o.push('a malha do presidente saiu da fila em uso');
    /* tapado: uma parede na frente dele, pintada antes, como um prédio */
    const caixa = new T3.Mesh(new T3.BoxGeometry(9 * M, 9 * M, 0.3 * M), new T3.MeshBasicMaterial({ color: 0x808080 })); caixa.renderOrder = -1; caixa.frustumCulled = false; d.cena.add(caixa);
    const poe = () => { const p = figuras.get(l) ? figuras.get(l).corpo.raiz.position : { x: l.x, y: 0, z: l.y }, c = d.cam.position; caixa.position.set(c.x + (p.x - c.x) * 0.35, c.y + (p.y + 12 - c.y) * 0.35, c.z + (p.z - c.z) * 0.35); caixa.lookAt(c); };
    await roda(90, poe); if (prova.refeito) o.push('tapado por um prédio, foi refeito'); if (!prova.tapado) o.push('a prova não viu que ele estava tapado');
    d.cena.remove(caixa); await roda(8);
    const m = [].concat(figuras.get(l).corpo.junto.material)[0]; if (!m.colorWrite || !m.depthWrite) o.push('a sonda deixou o corpo sem pintar');
    /* sumido de verdade: os ossos jogam a malha pra fora da tela */
    const era = figuras.get(l), sk = era.corpo.junto.skeleton; sk.boneInverses = sk.boneInverses.map(() => new T3.Matrix4().makeTranslation(0, 1e5, 0)); prova.espera = 0;
    /* (são 20 respostas da placa, e com a máquina cheia elas atrasam: vale o tempo, não a conta de quadros) */
    const ate = performance.now() + 15000; await roda(4000, null, () => performance.now() > ate || (figuras.get(l) && figuras.get(l) !== era)); if (figuras.get(l) === era) o.push('sumiu de verdade e não foi refeito');
    return o; });
  const erros = P.erros.slice(); await P.fechar(); semErro([...r, ...erros]); return 'praça em 3D';
});
/* A HORA E A LUZ (29/12/2026: a briga que sai da partida abria com a luz das 18h em jogo das 21h30, e com a hora certa a arquibancada ficava preta). Quem desce pra briga leva a hora da bola, e o mesmo pedaço do
   estádio, da mesma câmera, tem a mesma cor na partida e na briga: a mureta e o gramado (onde não há gente), e o céu */
for (const hora of ['16:00', '21:30']) teste('brigas', 'a briga da arquibancada na luz da partida, às ' + hora, 45, async () => {
  const P = await jogoNovo('Os Imbat', { busca: '?semplaca=1&nitidez=0.36' }), { pg } = P, ruins = []; await pg.setViewportSize({ width: 640, height: 400 });
  await pg.waitForFunction(() => TO.diaJogo.bonecos3 && TO.jogo3d && TO.jogo3d.estadio3d && TO.jogo3d.briga3d, null, { timeout: 60000 }); await pg.evaluate(async () => { await TO.jogo3d.estadio3d.pronto; await TO.jogo3d.briga3d.pronto; });
  await pg.evaluate(hora => { const E = TO.estado.E, eu = TO.mundo.torcida(E.torcida.id) || E.torcida, r = TO.mundo.selecionaveis().find(o => o.clubeId !== eu.clubeId && o.mapa === eu.mapa), nome = id => (TO.mundo.time(id) || {}).nome; TO.itinerario.jogoDeHoje = () => ({ hora });
    const m = window.__m = { id: 91000, kind: 'partida', dados: { casaId: eu.clubeId, foraId: r.clubeId, casa: nome(eu.clubeId), fora: nome(r.clubeId), somosCasa: true, mapa: eu.mapa, iniciada: true, minAcum: 20, t0: Date.now(), vel: 1, pausada: true, gols: [], festas: [], presenca: [{ id: E.torcida.id, casa: true, n: 40, nome: eu.nome }, { id: r.id, casa: false, n: 20, nome: r.nome }] } };
    const v = window.__v = document.createElement('div'); v.style.cssText = 'position:fixed;inset:0;z-index:50'; document.body.appendChild(v); TO.tela.montarArquibancada(m, v); }, hora);
  const olha = qual => pg.evaluate(qual => { const T = TO.jogo3d, d = T[qual].palco._dbg, D = TO.diaJogo.arredores.D, e = TO.dados.estadiosLowPoly[D.id].escala, R = d.renderer, c = d.cam.clone(), k = document.createElement('canvas'), x = k.getContext('2d'), o = { hora: TO.diaJogo.ponte.J.horaIni }; k.width = 160; k.height = 100; c.aspect = 1.6; c.fov = 50; c.near = 3; c.far = 420 * e; c.layers.enableAll();
    const G = d.cenario && d.cenario.grupo.children.find(z => z.isLOD), auto = R.autoClear; R.autoClear = true;
    for (const [nome, olho, alvo] of [['gramado', [20, 14, 8], [21, 0, 9]], ['mureta', [-52, 1.6, 40], [-52, 1.3, 51]], ['ceu', [0, 4, 0], [0, 40, -30]]]) { const w = v => [1536 + v[0] * e, v[1] * e, 1024 + v[2] * e]; c.position.set(...w(olho)); c.lookAt(...w(alvo)); c.updateProjectionMatrix(); c.updateMatrixWorld(true); if (G) G.idade = 99; R.setRenderTarget(null); R.render(d.cena, c); x.drawImage(R.domElement, 0, 0, 160, 100);
      const p = x.getImageData(70, 40, 20, 20).data, s = [0, 0, 0]; for (let i = 0; i < p.length; i += 4) for (let z = 0; z < 3; z++) s[z] += p[i + z] / 400; o[nome] = s.map(Math.round); }
    R.autoClear = auto; return o; }, qual);
  await pg.waitForFunction(() => { const q = TO.jogo3d.estadio3d.palco._dbg; return q.E && q.publico; }, null, { timeout: 60000 }); const jogo = await olha('estadio3d');
  await pg.evaluate(() => { TO.tela.abrirBrigaNoEstadio(window.__m, () => {}); window.__v.remove(); });
  await pg.waitForFunction(() => { const b = document.querySelector('#djBote:not([hidden]) .vai'); if (b) b.click(); const q = TO.jogo3d.briga3d.palco, d = q && q._dbg; return TO.diaJogo.ponte.J && d && d.cenario && d.cenario.estadio; }, null, { timeout: 60000 }); const briga = await olha('briga3d');
  const min = +hora.slice(0, 2) * 60 + +hora.slice(3); if (jogo.hora !== min) ruins.push(`a partida abriu às ${jogo.hora} min`); if (briga.hora !== min) ruins.push(`a briga abriu às ${briga.hora} min, e a bola é às ${min}`);
  for (const k of ['gramado', 'mureta', 'ceu']) if (Math.max(...jogo[k].map((v, i) => Math.abs(v - briga[k][i]))) > 8) ruins.push(`${k}: ${jogo[k]} na partida e ${briga[k]} na briga`);
  if (min > 1100) { if (Math.max(...briga.gramado) < 60) ruins.push('o gramado está no escuro: ' + briga.gramado); if (Math.max(...briga.ceu) > 60) ruins.push('o céu da noite está claro: ' + briga.ceu); }
  const erros = P.erros.slice(); await P.fechar(); semErro([...ruins, ...erros]); return `gramado ${briga.gramado}, mureta ${briga.mureta}, céu ${briga.ceu}`;
});
/* A NOITE QUE DÁ PRA VER (29/12/2026): no estádio em que a briga vai pra rua (`soFora`), num jogo das 21h30, a torcida era uma silhueta preta e só se viam os anéis. Mede o claro
   do chão e da gente em volta do presidente, sem os anéis; e o céu continua de noite */
teste('brigas', 'a briga na rua às 21h30 dá pra ver', 30, async () => {
  const P = await jogoNovo('Gaviões', { busca: '?semplaca=1&nitidez=0.36' }), { pg } = P; await pg.setViewportSize({ width: 640, height: 400 });
  await pg.waitForFunction(() => TO.diaJogo.bonecos3 && TO.jogo3d && TO.jogo3d.estadio3d && TO.jogo3d.briga3d, null, { timeout: 60000 }); await pg.evaluate(async () => { await TO.jogo3d.estadio3d.pronto; await TO.jogo3d.briga3d.pronto; });
  await pg.evaluate(() => { const E = TO.estado.E, eu = TO.mundo.torcida(E.torcida.id) || E.torcida, r = TO.mundo.selecionaveis().find(o => o.clubeId !== eu.clubeId && o.mapa === eu.mapa), nome = id => (TO.mundo.time(id) || {}).nome; TO.itinerario.jogoDeHoje = () => ({ hora: '21:30' });
    TO.tela.abrirBrigaNoEstadio({ id: 91001, kind: 'partida', dados: { casaId: eu.clubeId, foraId: r.clubeId, casa: nome(eu.clubeId), fora: nome(r.clubeId), somosCasa: true, mapa: eu.mapa, iniciada: true, minAcum: 20, t0: Date.now(), vel: 1, pausada: true, gols: [], festas: [], presenca: [{ id: E.torcida.id, casa: true, n: 40, nome: eu.nome }, { id: r.id, casa: false, n: 20, nome: r.nome }] } }, () => {}); });
  await pg.waitForFunction(() => { const b = document.querySelector('#djBote:not([hidden]) .vai'); if (b) b.click(); const q = TO.jogo3d.briga3d.palco, d = q && q._dbg; return TO.diaJogo.ponte.J && TO.diaJogo.ponte.J.t > 0.5 && d && d.cenario; }, null, { timeout: 60000 });
  const r = await pg.evaluate(async () => { const o = [], d = TO.jogo3d.briga3d.palco._dbg, J = TO.diaJogo.ponte.J, R = d.renderer, l = J.discos.find(q => q.lider && q.doJogador); window.requestAnimationFrame = () => 0; await new Promise(k => setTimeout(k, 300));
    if (J.horaIni !== 1290) o.push(`a briga abriu às ${J.horaIni} min, e a bola é às 1290`); if (d.cenario.estadio) return ['abriu dentro do estádio: escolher outro soFora'];
    const an = []; d.cena.traverse(m => { if (/^bonecos-aneis/.test(m.name)) an.push(m); }); an.forEach(m => { m.visible = false; }); const c = d.cam.clone(), k = document.createElement('canvas'), x = k.getContext('2d'), y = d.cenario.pisoEm ? d.cenario.pisoEm(l.x, l.y) || 0 : 0; k.width = 160; k.height = 100; c.clearViewOffset(); c.aspect = 1.6; c.fov = 40; c.position.set(l.x + 60, y + 90, l.y + 90); c.lookAt(l.x, y + 10, l.y); c.updateProjectionMatrix(); c.updateMatrixWorld(true);
    const mede = () => { R.setRenderTarget(null); R.render(d.cena, c); x.drawImage(R.domElement, 0, 0, 160, 100); const p = x.getImageData(50, 30, 60, 40).data; let s = 0; for (let i = 0; i < p.length; i += 4) s += (p[i] + p[i + 1] + p[i + 2]) / 3; return Math.round(s / (p.length / 4)); }; const perto = mede(); c.position.set(l.x, y + 20, l.y); c.lookAt(l.x + 10, y + 900, l.y); c.updateMatrixWorld(true); const ceu = mede(); an.forEach(m => { m.visible = true; });
    /* (anda sozinho de 33 a 39, conforme a roupa de quem está perto; no breu dava 5) */
    if (perto < 24) o.push(`em volta do presidente está no escuro: claro ${perto} de 255`); if (ceu > 60) o.push(`o céu da noite está claro: ${ceu}`); window.__luz = `chão e gente ${perto}, céu ${ceu}`; return o; });
  const quanto = await pg.evaluate(() => window.__luz), erros = P.erros.slice(); await P.fechar(); semErro([...r, ...erros]); return quanto;
});
/* O PISO DA CHEGADA (29/12/2026: no arredor padrão, o de 71 estádios, e no Castelão a grade dizia um piso e o asfalto estava até 9 cm acima: o tênis afundava e o anel
   sumia). Em pontos de rua sorteados, o que a grade diz (`pisoEm`, onde o boneco pisa) contra o que está desenhado */
teste('brigas', 'o pé e o anel por cima do piso, na chegada', 14, async () => {
  const ruins = [];
  for (const id of ['estadio-castelao', 'estadio-serrinha', 'estadio-barradao']) {
    const { pg, fechar } = await abrir('/ferramentas/estadios/teste3d.html');
    await pg.waitForFunction(() => { const w = document.getElementById('jogo').contentWindow; return w.TO && w.TO.jogo3d && w.TO.jogo3d.briga3d && w.TO.jogo3d.briga3d.palco && w.TO.diaJogo && w.TO.diaJogo.ponte && w.TO.tela; }, null, { timeout: 60000 });
    await pg.waitForFunction(() => !document.getElementById('abrir').disabled, null, { timeout: 60000 });
    await pg.evaluate(id => { const r = document.querySelector(`input[name=est][value="${id}"]`) || document.querySelector('input[name=est]'); r.value = id; r.checked = true; document.getElementById('abrir').click(); }, id);
    const J = pg.frames().find(f => /jogo\.html/.test(f.url())); await J.waitForFunction(() => TO.jogo3d.briga3d.palco._dbg.cenario && TO.diaJogo.ponte.J, null, { timeout: 90000 });
    const r = await J.evaluate(async () => { const T = await import(location.origin + '/js/lib/three-0.160.0/three.module.min.js'), c = TO.jogo3d.briga3d.palco._dbg.cenario, A = TO.diaJogo.arredores, R = new T.Raycaster(), v = new T.Vector3(), dn = new T.Vector3(0, -1, 0), ch = [];
      c.grupo.updateMatrixWorld(true); c.grupo.traverse(m => { if (!m.isMesh || m.isInstancedMesh) return; for (const q of [].concat(m.material)) q.side = T.DoubleSide; if (!m.geometry.boundingBox) m.geometry.computeBoundingBox(); const b = m.geometry.boundingBox.clone().applyMatrix4(m.matrixWorld); if (b.min.y < 6) ch.push([m, b]); });
      let n = 0, fora = 0, pior = 0; for (let k = 0; k < 9000 && n < 120; k++) { const x = (k * 0.6180339887 % 1) * A.W, y = (k * 0.7548776662 % 1) * A.H; if (!A.caminhavel(x, y)) continue; const p = c.pisoEm(x, y); R.set(v.set(x, p + 6, y), dn); R.far = 14; const h = R.intersectObjects(ch.filter(([, b]) => x >= b.min.x && x <= b.max.x && y >= b.min.z && y <= b.max.z).map(q => q[0]), false)[0]; if (!h) continue; n++; const cm = (h.point.y - p) / 13 * 100; if (cm > 4) { fora++; pior = Math.max(pior, Math.round(cm)); } }
      return { n, fora, pior }; });
    if (r.n < 60) ruins.push(`${id}: só ${r.n} pontos de rua`); if (r.fora > r.n * 0.12) ruins.push(`${id}: em ${r.fora} de ${r.n} pontos o piso desenhado está acima do pé (até ${r.pior} cm)`); await fechar();
  }
  semErro(ruins); return '3 chegadas';
});
/* A ENTRADA DOS TIMES (dono, 29/12/2026: "pode por antes do apito e com relógio esperando a festa"): quem comprou mosaico e bandeirão vê os dois, um de cada vez e com o jogo
   em 0'; a fumaça e os fogos vêm depois; o 1×, 2× e 4× não encurtam; pular solta a bola na hora; e a cena que volta com o jogo andando não repete a entrada */
for (const [como, busca] of [['no estádio em 3D', '?semplaca=1'], ['na vista de cima', '?estadio3d=0']]) teste('entrada', 'a festa antes do apito, ' + como, 60, async () => {
  const P = await jogoNovo('Os Imbat', { busca }), { pg } = P, ruins = [], em3d = !/estadio3d=0/.test(busca);
  /* (os bonecos chegam depois do menu: antes deles a vista de cima abre com o desenho de reserva) */
  await pg.waitForFunction(em3d => TO.diaJogo.bonecos3 && TO.jogo3d && (!em3d || TO.jogo3d.estadio3d), em3d, { timeout: 60000 }); if (!em3d) await pg.waitForTimeout(1500);
  const abre = (festas, minuto) => pg.evaluate(async ([festas, minuto, em3d]) => {
    if (em3d) await TO.jogo3d.estadio3d.pronto; const pal = document.getElementById('djPalco'); if (window.__cx) { document.getElementById('djGrade').prepend(pal); window.__cx.remove(); } const E = TO.estado.E, eu = TO.mundo.torcida(E.torcida.id) || E.torcida, r = TO.mundo.selecionaveis().find(o => o.clubeId !== eu.clubeId && o.mapa === eu.mapa), nome = id => (TO.mundo.time(id) || {}).nome;
    const d = { casaId: eu.clubeId, foraId: r.clubeId, casa: nome(eu.clubeId), fora: nome(r.clubeId), somosCasa: true, iniciada: true, minAcum: minuto || 0, t0: Date.now(), vel: 4, pausada: !minuto, entrada: minuto ? null : { de: Date.now() }, gols: [], festas,
      presenca: [{ id: E.torcida.id, casa: true, n: 60, nome: eu.nome }, { id: r.id, casa: false, n: 20, nome: r.nome }] }, m = window.__m = { id: 'teste-entrada', kind: 'partida', dados: d };
    const c = window.__cx = TO.tela.widgetPartida(m, () => {}, { estadio: true }); c.style.cssText = 'position:fixed;left:0;top:0;width:900px;z-index:99'; document.body.appendChild(c); return TO.tela.montarArquibancada(m, c._cena);
  }, [festas, minuto, em3d]);
  const olha = () => pg.evaluate(() => { const d = window.__m.dados, J = TO.diaJogo.J, F = J && J.festa, R = TO.diaJogo.ponte.renderizador, s = R && R.entrada ? R.entrada() : F ? F.relogio : null, g = R && R._dbg && R._dbg.festas, no = k => !!(F && F.janelas[k] && s > F.janelas[k][0] + 2 && s < F.janelas[k][1] - 2);
    return { entrada: !!d.entrada, min: parseInt((document.querySelector('.tv-rel') || {}).textContent) || 0, s, mosaico: no('mosaico'), bandeirao: no('bandeirao'), visiveis: g ? g.g.children.filter(o => o.visible).length : null, tres: !!TO.diaJogo.ponte.tres, R: F && F.roteiro, jan: F && F.janelas, pular: !!(document.querySelector('.tv-pular') || {}).offsetParent, times: !!(R && R._dbg && R._dbg.times) }; });
  exigir(await abre(['mosaico', 'bandeirao', 'fumaca', 'fogos']), 'a arquibancada não abriu'); const v = { mosaico: 0, bandeirao: 0 }; let o = await olha(); const fim = Date.now() + 80000, R = o.R, J = o.jan;
  if (o.tres !== em3d) ruins.push('abriu ' + (o.tres ? 'em 3D' : 'de cima'));
  if (!(J.mosaico[1] <= J.bandeirao[0] && J.bandeirao[1] <= R.fumaca && R.fumaca <= R.fogos && R.fogos < R.dura)) ruins.push('as festas se atropelam: ' + JSON.stringify([J, R]));
  for (; o.entrada && Date.now() < fim; o = await olha()) { if (o.min) ruins.push(`o relógio andou na entrada: ${o.min}'`); if (!o.pular) ruins.push('sem o botão de pular'); for (const k in v) if (o[k] && (!em3d || o.visiveis)) v[k]++; if (em3d && o.s != null && !o.times) ruins.push('sem os times em campo'); await pg.waitForTimeout(150); }
  if (o.entrada) ruins.push('a entrada não acabou'); else if (o.s < R.dura - 1) ruins.push(`a bola rolou aos ${o.s} s, antes de a festa acabar (${R.dura} s)`); for (const k in v) if (v[k] < 3) ruins.push(`${k}: não apareceu antes do apito`);
  await pg.waitForTimeout(1200); if (!(await olha()).min) ruins.push('acabou a festa e o relógio não andou');
  await abre(['mosaico', 'bandeirao']); await pg.waitForFunction(() => { const R = TO.diaJogo.ponte.renderizador, F = TO.diaJogo.J && TO.diaJogo.J.festa; return (R && R.entrada ? R.entrada() : F && F.relogio) > 1; }, null, { timeout: 40000 }); await pg.evaluate(() => document.querySelector('.tv-pular').click()); await pg.waitForTimeout(1200);
  o = await olha(); if (o.entrada || !o.min) ruins.push('pulou e a bola não rolou'); if (o.pular) ruins.push('o botão de pular ficou na tela');
  await abre(['mosaico', 'bandeirao'], 20); await pg.waitForTimeout(600); o = await olha(); if (o.entrada || o.jan.mosaico || o.jan.bandeirao) ruins.push('a cena que voltou com o jogo andando repetiu a entrada');
  const erros = P.erros.slice(); await P.fechar(); semErro([...new Set(ruins), ...erros]); return `mosaico, bandeirão, fumaça e fogos em ${R.dura} s`;
});
async function umaBriga(pg, nome) {
  await pg.evaluate(([fonte]) => {
    const E = TO.estado.E, M = TO.mundo, cid = E.torcida.mapa;
    /* um lote de brigas seguidas não pode ficar sem gente: feridos e presos da anterior voltam */
    for (const m of E.membros) { if (m.ferido) m.ferido = 0; if (m.preso) m.preso = 0; }
    const r = M.selecionaveis().filter(o => o.id !== E.torcida.id && o.mapa === cid).sort((a, b) => (b.membros || 0) - (a.membros || 0))[0];
    const ali = M.selecionaveis().find(o => o.id !== E.torcida.id && o.mapa !== cid);
    const bs = TO.dominio.bairros(E, cid), b = bs.find(z => TO.elenco.noBairro(E, r.id, cid, z.id, 15).length > 2 && TO.elenco.noBairro(E, E.torcida.id, cid, z.id, 15).length > 2) || bs[0];
    const defesa = o => { E.ataqueMarcado = Object.assign({ torcida: r.id, nome: r.nome, ano: E.data.ano, semana: E.data.semana, dia: E.data.dia }, o); TO.tela.abrirDefesa(); };
    window.__tutorial = false;
    (0, eval)('(' + fonte + ')')({ riv: r.id, nome: r.nome, ali: ali.id, cid, bairro: b, defesa });
  }, [PORTAS[nome].toString()]);
  /* na tela, com desenho, até 1 s de cena (a primeira em 3D carrega o cenário antes) */
  /* (no ramo da luta a briga abre perguntando como vai ser o bote: vale o "Começar") */
  /* (o tempo em que o jogo segura a briga com o cenário a caminho não conta: com a máquina cheia ele passa de 20 s) */
  for (let parado = 0, ate = Date.now() + 70000, ok = false; !ok && parado < 4 && Date.now() < ate;) {
    ok = await pg.waitForFunction(() => { const J = TO.diaJogo.ponte.J, b = document.querySelector('#djBote:not([hidden]) .vai'); if (b) b.click(); return J && J.t > 1; }, null, { timeout: 5000 }).then(() => true).catch(() => false);
    if (!ok && !(await pg.evaluate(() => { const T = TO.diaJogo.ponte.tres && TO.diaJogo.ponte.renderizador; return !!(T && T.carregando && T.carregando()); }).catch(() => false))) parado++;
  }
  const a = await pg.evaluate(() => { const J = TO.diaJogo.ponte.J; return { aberta: document.body.classList.contains('em-cena'), n: J ? J.discos.length : 0, t: J ? J.t : 0,
    nos: J ? J.discos.filter(d => d.doJogador).length : 0, fora: J ? J.discos.filter(d => d.vivo && !d.entrou && !d.sumiu && !TO.diaJogo.arredores.caminhavel(d.x, d.y)).length : 0 }; });
  exigir(a.aberta && a.n > 1, 'a cena não abriu');
  exigir(a.nos > 0 && a.nos < a.n, `só um lado na cena (${a.nos} nossos de ${a.n})`);
  exigir(a.t > 0, 'a cena não andou em 20 s, fora a espera do cenário');
  exigir(a.fora <= 1, `${a.fora} de ${a.n} fora do chão`);
  /* o resto da briga sem desenho, pelo mesmo passo; quem fecha é o laço da ponte, quando vê que acabou */
  const f = await pg.evaluate(() => { const P = TO.diaJogo.ponte, J = P.J, C = TO.diaJogo.combate; C.darComando(J, 'pracima');
    let q = 0; for (; q < 20 * 420 && !(J.acabou && J.fase === 'acabando'); q++) C.passo(J, 0.05, {}, true);
    return { acabou: !!J.acabou, t: Math.round(J.t) }; });
  exigir(f.acabou, 'não terminou em 7 minutos de cena');
  await pg.waitForFunction(() => window.__tutorial || !document.getElementById('telaRelatorio').classList.contains('oculto') || document.getElementById('telaDiaJogo').classList.contains('oculto'), null, { timeout: 25000 }).catch(async () => { const e = await pg.evaluate(async () => { const P = TO.diaJogo.ponte, J = P.J, T = P.renderizador; let n = 0; const t0 = performance.now(), b = () => { n++; if (performance.now() - t0 < 5000) requestAnimationFrame(b); }; requestAnimationFrame(b); await new Promise(k => setTimeout(k, 5000)); return { fase: J && J.fase, acabou: J && J.acabou, rodando: P.rodando, pausado: P.pausado, carregando: !!(T && T.carregando && T.carregando()), quadrosEm5s: n, rel: document.getElementById('telaRelatorio').className, dia: document.getElementById('telaDiaJogo').className, J2: !!J, vis: document.visibilityState }; }); throw new Error('a briga acabou e o relatório não abriu ' + JSON.stringify(e)); });
  await pg.evaluate(() => { if (!document.getElementById('telaRelatorio').classList.contains('oculto')) document.getElementById('btFecharRelatorio').click(); });
  await pg.waitForTimeout(150);
  const s = await pg.evaluate(() => ({ cena: document.body.classList.contains('em-cena') || !document.getElementById('telaDiaJogo').classList.contains('oculto'), pausas: TO.tela.pausasDoTempo.filter(p => p === 'cena') }));
  exigir(!s.cena, 'o relatório fechou e a cena ficou na tela');
  exigir(!s.pausas.length, 'o relógio ficou preso na pausa da cena');
}

for (const est of OPC.estadios.split(',').filter(Boolean)) for (const so of ['arredores', 'estadio'])
  teste('estadios', `${est}, ${so}`, 40, async () => {
    const r = await rodar('ferramentas/estadios/testar_cena.mjs', [est, '--so=' + so, '--url=' + URLB, '--saida=' + path.join(os.tmpdir(), 'testar', est + '-' + so)]);
    const linha = r.s.trim().split('\n').filter(l => l.includes(est)).pop() || r.s.trim().slice(-300);
    exigir(r.c === 0, linha);
    return linha.replace(/^\[.*?\]\s*/, '').slice(0, 150);
  });

/* ---------- a rodada ---------- */
const grupos = [...new Set(TESTES.map(t => t.grupo))];
for (const p of PEDIDOS) if (!grupos.includes(p)) { console.error(`não existe o grupo "${p}" (há: ${grupos.join(', ')})`); process.exit(2); }
const fila = TESTES.filter(t => (!PEDIDOS.length || PEDIDOS.includes(t.grupo)) && (!OPC.nome || t.nome.includes(OPC.nome))).sort((a, b) => b.peso - a.peso);
if (soLista) { for (const t of TESTES) console.log(`${t.grupo.padEnd(9)} ${t.nome}`); process.exit(0); }
const T0 = Date.now(), srv = OPC.url ? null : await subirServidor();
URLB = OPC.url ? OPC.url.replace(/\/$/, '') : 'http://127.0.0.1:' + srv.address().port;
nav = await chromium.launch();
let ruins = 0; const total = fila.length, sos = fila.filter(t => t.sozinho), juntos = fila.filter(t => !t.sozinho);
for (const [vez, lado] of [[juntos, OPC.paralelo], [sos, 1]]) await Promise.all(Array.from({ length: lado }, async () => {
  for (let t; (t = vez.shift());) {
    const t0 = Date.now(); let msg = '', ok = true;
    try { msg = await t.fn() || ''; } catch (e) { ok = false; ruins++; msg = e.message; }
    console.log(`${ok ? 'passou' : 'FALHOU'}  ${t.grupo.padEnd(9)} ${t.nome}  (${((Date.now() - t0) / 1000).toFixed(0)} s)${msg ? '\n          ' + msg.slice(0, 4000) : ''}`);
  }
}));
await nav.close(); if (srv) { srv.closeAllConnections(); srv.close(); }
console.log(`\n${total - ruins} de ${total} passaram, em ${Math.round((Date.now() - T0) / 1000)} s`);
process.exit(ruins ? 1 : 0);
