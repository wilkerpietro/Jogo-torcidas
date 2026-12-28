/* AS VISTAS DE RUA DA CENA DOS ARREDORES (a mesma que o assar.js monta), de onde se pedir — a foto de frente de cada casa no
   jogo, pra pôr ao lado da do Street View (ferramentas/blender/casas_fachadas.py):
     node ferramentas/estadios/vistas.js PORTA FICHA VISTAS.json PASTA
   FICHA: o caminho da ficha avulsa a partir da raiz (ferramentas/estadios/fichas/<id>.mjs) ou o id da do fichas.mjs; VISTAS.json: [{ nome, v: [u, altura, v,
   alvo u, alvo altura, alvo v, abertura vertical em graus] }, ...]; grava PASTA/<nome>.jpg (1280×720). Não grava nada no jogo. Com DO_MAPA=1 no ambiente, as vistas estão no quadro do
   mapa do levantamento (o das fotos), e a cena as gira pro dela. */
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const fs = require('fs'), path = require('path');
const [, , PORTA, FICHA, ARQ, SAIDA] = process.argv;
if (!SAIDA) { console.log('uso: node ferramentas/estadios/vistas.js PORTA FICHA VISTAS.json PASTA'); process.exit(1); }
const VISTAS = JSON.parse(fs.readFileSync(ARQ, 'utf8'));
(async () => {
  const nav = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await nav.newPage({ viewport: { width: 1600, height: 1100 } });
  await (await import('../cdn_local.mjs')).cdnLocal(pg);
  pg.on('pageerror', e => console.log('ERRO', e.message));
  /* (a ficha avulsa pelo caminho dela; a do fichas.mjs pelo id) */
  const avulsa = /\.mjs$/.test(FICHA);
  await pg.goto('http://127.0.0.1:' + PORTA + '/ferramentas/estadios/bancada.html' + (avulsa ? '?ficha=/' + FICHA.replace(/^\/+/, '') : ''), { waitUntil: 'load' });
  await pg.waitForFunction(() => window.pronto, null, { timeout: 300000 });
  const id = avulsa ? await pg.evaluate(() => window.SO_FICHA) : FICHA;
  const PARTES = process.env.PARTES ? process.env.PARTES.split(',').map(Number) : null, VW = +process.env.VW || 0, VH = +process.env.VH || 0;
  /* (com DO_MAPA a altura é contada da rua: no Mineirão ela fica no nível da esplanada, 15 m acima do campo) */
  const nivel = process.env.DO_MAPA && !avulsa ? await pg.evaluate(async i => { const f = (await import('./fichas.mjs')).FICHAS[i]; return (f && f.chao && f.chao.nivel) || 0; }, id) : 0;
  if (nivel) for (const x of VISTAS) { x.v[1] += nivel; x.v[4] += nivel; }
  await pg.evaluate(([v, p, w, h, m]) => { window.VISTAS = v; window.SEM_NOMES = true; window.VISTAS_DO_MAPA = m; if (p) window.PARTES = p; if (w) { window.VW = w; window.VH = h; } }, [VISTAS.map(x => x.v), PARTES, VW, VH, !!process.env.DO_MAPA]);
  /* (SONDA="u,v;u,v" no ambiente: diz o que está por cima em cada ponto do chão) */
  const SD = process.env.SONDA ? process.env.SONDA.split(';').map(p => p.split(',').map(Number)) : null; if (SD) await pg.evaluate(p => { window.SONDA = p; }, SD);
  const r = await pg.evaluate(id => window.assarArredores(id), id);
  if (SD) (await pg.evaluate(() => window.SONDAGEM)).forEach((l, i) => console.log('sonda ' + SD[i].join(','), l.map(h => h.join(' ')).join(' | ')));
  fs.mkdirSync(SAIDA, { recursive: true });
  (r.pertos || []).forEach((d, i) => fs.writeFileSync(path.join(SAIDA, VISTAS[i].nome + '.jpg'), Buffer.from(d.split(',')[1], 'base64')));
  /* (os lotes das casas inventadas, pra conferir onde nasceram: PASTA/lotes.json) */
  fs.writeFileSync(path.join(SAIDA, 'lotes.json'), JSON.stringify(await pg.evaluate(() => window.LOTES || [])));
  console.log(id, (r.pertos || []).length, 'vistas em', SAIDA);
  await nav.close();
})();
