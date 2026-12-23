/* =========================================================
   AS SEDES DO MAPA 3D, PRA LEVAR PRO BLENDER (dono, 23/12/2026: "Pegue os
   modelos das sedes que existem no jogo que tinha o mapa 3d")

   python3 -m http.server 8123   (na raiz do jogo)
   node ferramentas/blender/sedes_do_mapa.js SAIDA/sedes.json

   Roda o `montarSede` (cenario3d/js/sede3d.js) nos cinco níveis, no tamanho que
   o mapa dá pra cada um, e grava os triângulos, a peça da folha de textura e a
   cor. A torcida entra com três cores de marca (vermelho, verde e azul puros):
   é por elas que o sede.py sabe o que é da cor da torcida.
   Precisa do Playwright (NODE_PATH=$(npm root -g)).
   ========================================================= */
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});const p=await b.newPage();
p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto('http://127.0.0.1:8123/cenario3d/dados/');
const o=await p.evaluate(async()=>{const {montarSede}=await import('/cenario3d/js/sede3d.js?v=x');const {ATLAS}=await import('/cenario3d/js/modelos_atlas.js');
const M=34/1.75,TAM={1:[250/M,180/M],2:[16.2,12.8],3:[22.1,12.8],4:[22.1,12.8],5:[30.6,12.8]};const out={atlas:ATLAS.casas.cel,atlasG:ATLAS.grades.cel,n:{}};
for(const n of [1,2,3,4,5]){const d={};const sede={area:{x0:0,x1:TAM[n][0]*M,y0:0,y1:TAM[n][1]*M},frente:'s',nivel:n,lado:'mandante',guardados:{proprias:{faixas:3,bandeiras:3},tomadas:[]},torcida:{cor:'#ff0102',cor2:'#02ff01',cor3:'#0102ff',sigla:'AB',nome:'NOME',id:'x'}};
const r=montarSede(sede,d,{portasVivas:true});const f=x=>({pos:Array.from(x.pos,v=>+(v/M).toFixed(4)),uv:Array.from(x.uv,v=>+v.toFixed(6)),cor:Array.from(x.cor,v=>+v.toFixed(4))});
const o={};for(const k in d)o[k]=(Array.isArray(d[k])?d[k]:[d[k]]).map(x=>x&&x.pos?f(x):x&&x.bloco?Object.assign({},x,{bloco:f(x.bloco)}):x);
const {plano,...rr}=r;out.n[n]={malha:o,r:rr,TAM:TAM[n]}}
return JSON.stringify(out)});fs.writeFileSync(process.argv[2],o);
await b.close()})();
