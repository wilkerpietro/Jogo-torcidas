#!/usr/bin/env node
/* A CENA NO JOGO DE VERDADE: abre cenario3d/jogo.html, começa um jogo e cai na briga da cena pedida, no palco 3D. Falha se der erro no console.
     node ferramentas/modelos/testar.mjs rua-a,praca-b --saida=PASTA [--n=12] [--tempo=6] [--patch=arquivo.js]   (servidor da raiz em 127.0.0.1:8799)
   `--patch=de::para`: troca um arquivo do jogo por outro só neste navegador (pra conferir um pedido às outras sessões). `--viatura=1`: chama a viatura já. `--hora=21`: a hora da briga. */
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path';
import { cdnLocal } from '../cdn_local.mjs';
const { chromium } = createRequire(import.meta.url)('playwright');
const O = { saida: '.', n: 12, tempo: 6, patch: '', viatura: 0, hora: 0, url: 'http://127.0.0.1:8799', larg: 1100, alt: 680, query: '' }, cenas = [];
for (const a of process.argv.slice(2)) { const m = /^--([a-z]+)=(.*)$/.exec(a); if (m) O[m[1]] = typeof O[m[1]] === 'number' ? +m[2] : m[2]; else cenas.push(...a.split(',')); }
fs.mkdirSync(O.saida, { recursive: true }); const nav = await chromium.launch(); let ruim = 0;
await Promise.all(cenas.map(async cena => {
  const pg = await nav.newPage({ viewport: { width: O.larg, height: O.alt } }), erros = [];
  await cdnLocal(pg); pg.on('pageerror', e => erros.push('página: ' + e.message)); pg.on('console', m => { if (m.type() === 'error' && !/favicon|fonts\.g|ERR_FAILED|net::ERR|GPU stall/.test(m.text())) erros.push(m.text()); }); pg.on('requestfailed', r => { if (r.url().startsWith(O.url)) erros.push('não veio: ' + r.url()); });
  for (const par of O.patch.split(',').filter(Boolean)) { const [de, para] = par.split('::'); await pg.route(u => u.pathname.endsWith(de), r => r.fulfill({ body: fs.readFileSync(para), contentType: 'text/javascript' })); }
  try {
    await pg.goto(`${O.url}/cenario3d/jogo.html?cena3d=${cena}${O.query}`);
    await pg.waitForFunction(() => { const T = window.TO; return T && T.tela && T.tela.abrirBrigaLivre && T.mundo && T.diaJogo && T.diaJogo.bonecos3 && T.jogo3d && T.jogo3d.briga3d; }, null, { timeout: 60000 });
    await pg.evaluate(async ({ cena, n, hora }) => { const T = window.TO; await T.jogo3d.briga3d.pronto; const L = T.mundo.selecionaveis(), acha = r => L.filter(x => r.test(x.nome))[0], eu = acha(/Mancha Azul/i) || L[0], eles = acha(/Remista/i) || L[1];
      T.estado.novo({ torcida: T.mundo.ficha(eu), presidente: 'Teste', modo: 'rapido' }); document.querySelectorAll('.tela').forEach(t => t.classList.add('oculto'));
      const porta = T.jogo3d.palcoDe, base = cena.replace(/-[a-z0-9]$/, ''); T.jogo3d.palcoDe = (l, c) => porta(base, c); T.tela.abrirBrigaLivre({ rivalId: eles.id, escalacao: T.membros.aptosParaOEstadio(T.estado.E).slice(0, n), deles: n }); if (hora) T.diaJogo.J.horaIni = hora * 60; }, { cena, n: O.n, hora: O.hora });
    await pg.waitForFunction(() => { const p = window.TO.jogo3d.briga3d.palco; return p && p._dbg && p._dbg.cenario; }, null, { timeout: 90000 });
    if (O.viatura) await pg.evaluate(() => { const J = window.TO.diaJogo.J, D = J.discos[0]; J.viatura = { chegou: true, x: D.x + 330, y: D.y - 10, rumo: 2.6, ate: 1e9, chegaEm: 0, avisou: true, pms: 0 }; });
    await pg.waitForTimeout(O.tempo * 1000); const arq = path.join(O.saida, cena + '.png'); await pg.screenshot({ path: arq }); const inf = await pg.evaluate(() => { const p = window.TO.jogo3d.briga3d.palco, r = p._dbg.renderer || p._dbg.R; return { cena: window.TO.diaJogo.J && window.TO.diaJogo.J.cena, chamadas: r && r.info.render.calls, tri: r && r.info.render.triangles }; });
    console.log(cena, erros.length ? 'FALHOU' : 'ok', JSON.stringify(inf), arq); if (erros.length) { ruim++; console.log([...new Set(erros)].slice(0, 6).join('\n')); }
  } catch (e) { ruim++; console.log(cena, 'FALHOU', e.message.split('\n')[0], erros.slice(0, 5).join(' | ')); await pg.screenshot({ path: path.join(O.saida, cena + '_erro.png') }); }
  await pg.close(); })); await nav.close(); process.exit(ruim ? 1 : 0);
