#!/usr/bin/env node
/* A BRIGA ANDA NESTA CENA? Roda o combate do jogo sem desenhar, "pra cima" nos dois lados, e diz se acabou, quantos caíram e quem ficou preso longe da briga.
     node ferramentas/modelos/simular.mjs bairro-f3-a,bairro-f3 [--n=20] [--vezes=3]     (o id sem a letra é a cena antiga, a da foto) */
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright');
const O = { n: 20, vezes: 3, url: 'http://127.0.0.1:8799' }, cenas = []; for (const a of process.argv.slice(2)) { const m = /^--([a-z]+)=(.*)$/.exec(a); if (m) O[m[1]] = +m[2]; else cenas.push(...a.split(',')); }
const nav = await chromium.launch(), pg = await nav.newPage(); let ruim = 0; pg.on('pageerror', e => { ruim++; console.log('ERRO', e.message); });
await pg.goto(O.url + '/cenario3d/jogo.html?briga3d=0'); await pg.waitForFunction(() => { const T = window.TO; return T && T.tela && T.tela.abrirBrigaLivre && T.mundo && T.diaJogo && T.diaJogo.combate && T.jogo3d && T.jogo3d.briga3d; }, null, { timeout: 60000 });
for (const cena of cenas) console.log(cena.padEnd(18), JSON.stringify(await pg.evaluate(async ({ cena, n, vezes }) => {
  const T = window.TO, C = T.diaJogo.combate, L = T.mundo.selecionaveis(), saida = { acabou: 0, nossos: 0, deles: 0, tempo: 0, longe: 0 }; if (!T.dados.cenas[cena]) return 'não registrada'; const base = T.jogo3d.palcoDe;
  for (let v = 0; v < vezes; v++) {
    T.estado.novo({ torcida: T.mundo.ficha(L[v * 5 % L.length]), presidente: 'Teste', modo: 'rapido' }); T.jogo3d.palcoDe = () => ({ local: cena }); try { T.tela.abrirBrigaLivre({ rivalId: L[(v * 5 + 3) % L.length].id, escalacao: T.membros.aptosParaOEstadio(T.estado.E).slice(0, n), deles: n }); } finally { T.jogo3d.palcoDe = base; }
    const J = T.diaJogo.J; if (J.cenaId && J.cenaId !== cena) return 'abriu ' + J.cenaId; let t = 0; while (t < 240 && !J.acabou) { C.passo(J, 0.05, {}, true); t += 0.05; }
    const vivos = J.discos.filter(d => d.vivo), cx = vivos.reduce((s, d) => s + d.x, 0) / (vivos.length || 1), cy = vivos.reduce((s, d) => s + d.y, 0) / (vivos.length || 1); saida.acabou += J.acabou ? 1 : 0; saida.tempo += Math.round(t / vezes); saida.longe += J.acabou ? 0 : vivos.filter(d => Math.hypot(d.x - cx, d.y - cy) > 400).length;
    const nos = d => d.nosso != null ? d.nosso : d.lado === 'mandante'; saida.nossos += J.discos.filter(d => !d.vivo && nos(d)).length; saida.deles += J.discos.filter(d => !d.vivo && !nos(d)).length; if (T.diaJogo.ponte && T.diaJogo.ponte.parar) T.diaJogo.ponte.parar(); }
  return saida; }, { cena, n: O.n, vezes: O.vezes })));
await nav.close(); process.exit(ruim ? 1 : 0);
