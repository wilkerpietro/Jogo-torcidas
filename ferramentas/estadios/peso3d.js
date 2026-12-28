/* peso3d.js <id> [id...]: quantos triângulos, malhas e materiais tem a cena de fora montada em 3D (servidor da raiz em 127.0.0.1:8799). As cenas de arredores e de
   dentro do estádio vão ser jogadas em 3D (dono, 28/12/2026): o peso importa, não só a foto de cima */
const {chromium}=require('playwright');
(async()=>{const n=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await n.newPage();
await (await import('../cdn_local.mjs')).cdnLocal(p);
await p.goto('http://127.0.0.1:8799/ferramentas/estadios/bancada.html');await p.waitForFunction(()=>window.pronto,null,{timeout:90000});
for(const id of process.argv.slice(2)){const r=await p.evaluate(async id=>{const THREE=await import('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js');const o={};const f=THREE.Object3D.prototype.add;let raiz=null;
 THREE.Object3D.prototype.add=function(...a){if(this.isScene)raiz=this;return f.apply(this,a)};try{window.VISTAS=[];await window.assarArredores(id)}finally{THREE.Object3D.prototype.add=f}
 let t=0,m=0,mt=new Set(),porNome={};raiz.traverse(x=>{if(!x.isMesh||!x.visible)return;const g=x.geometry,q=(g.index?g.index.count:g.attributes.position.count)/3*(x.isInstancedMesh?x.count:1);t+=q;m++;[].concat(x.material).forEach(k=>mt.add(k.uuid));let a=x;while(a.parent&&a.parent!==raiz)a=a.parent;const k=(x.parent&&x.parent.name)||x.name||a.name||'?';porNome[k]=(porNome[k]||0)+q});
 return {tri:Math.round(t),malhas:m,materiais:mt.size,maiores:Object.entries(porNome).sort((a,b)=>b[1]-a[1]).slice(0,5).map(([k,v])=>k+' '+Math.round(v/1000)+'k').join(', ')}},id);console.log(id,JSON.stringify(r))}
await n.close()})();
