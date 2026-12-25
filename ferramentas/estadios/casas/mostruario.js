/* O MOSTRUÁRIO: uma folha de imagem por 20 itens do cardápio, e o CARDAPIO.md (a lista)
     node ferramentas/estadios/casas/mostruario.js PORTA PASTA [parte]
   (o servidor na raiz do repositório). Sem a parte, faz todas. */
let chromium; try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const fs = require('fs'), path = require('path'); const [, , PORTA, SAIDA, PARTE] = process.argv;
if (!SAIDA) { console.log('uso: node ferramentas/estadios/casas/mostruario.js PORTA PASTA [parte]'); process.exit(1); }
(async () => { fs.mkdirSync(SAIDA, { recursive: true });
  const nav = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await nav.newPage(); pg.on('pageerror', e => console.log('ERRO', e.message)); pg.on('console', m => { if (m.type() === 'error') console.log('console:', m.text()); });
  await pg.goto('http://127.0.0.1:' + PORTA + '/ferramentas/estadios/casas/mostruario.html', { waitUntil: 'load' }); await pg.waitForFunction(() => window.pronto, null, { timeout: 120000 });
  const c = await pg.evaluate(() => window.contagem()), partes = PARTE ? [+PARTE] : [...new Set(c.itens.map(i => i.parte))];
  for (const p of partes) { const fs_ = await pg.evaluate(p => window.folhas(p), p); fs_.forEach((f, i) => { fs.writeFileSync(path.join(SAIDA, 'parte' + p + '_' + String(i + 1).padStart(2, '0') + '.jpg'), Buffer.from(f.img.split(',')[1], 'base64')); for (const e of f.erros) console.log('  erro', e); }); console.log('parte', p, ':', fs_.length, 'folhas'); }
  console.log('itens no cardápio:', c.total, JSON.stringify(c.g));
  if (!PARTE) { const NP = { 1: 'O formato', 2: 'As cores e os materiais', 3: 'As janelas e as portas', 4: 'A vegetação na frente', 5: 'O acabamento', 6: 'A calçada', 7: 'Os itens da calçada' }; let md = '# O cardápio das casas\n\nGerado por `node ferramentas/estadios/casas/mostruario.js` a partir de `cardapio.mjs` — não editar à mão. ' + c.total + ' itens.\n', pa = null, gr = null;
    for (const i of c.itens) { if (i.parte !== pa) { pa = i.parte; gr = null; md += '\n## Parte ' + pa + ': ' + NP[pa] + '\n'; } if (i.grupo !== gr) { gr = i.grupo; md += '\n**' + gr + '** (' + c.itens.filter(x => x.grupo === gr && x.parte === pa).length + ')\n\n'; } md += '- `' + i.id + '` — ' + i.nome + '\n'; }
    fs.writeFileSync(path.join(__dirname, 'CARDAPIO.md'), md); }
  await nav.close(); })();
