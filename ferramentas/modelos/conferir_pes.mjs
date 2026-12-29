/* QUEM ESTÁ COM O PÉ NO AR NO ESTÁDIO EM 3D (dono, 28/12/2026: gente em cima da casinha do Barradão e "disciplinadores voadores").
   Monta cada estádio e confere: lugar em cima de peça (`acima`), sem degrau embaixo (`sem`), em cima de mureta (`muro`), pé longe do chão
   (`fora`), e pedaço de grade com a ponta a mais de 30 cm do chão (`voa`). Tudo isso tem de dar 0 (`acima` conta a partir de 30 cm e o jogo
   corta em 35: sobram uns poucos). `some` é quanto de grade não aparece por não ter chão. A repartição da grade é a de `apoiarGrade` (bonecos3_cena.js).
   Uso, com `python3 -m http.server 8799` na raiz:  node ferramentas/modelos/conferir_pes.mjs PARTE PARTES SAIDA   (grava SAIDA<parte>.json) */
import { createRequire } from 'module'; const { chromium } = createRequire(import.meta.url)('playwright'); import fs from 'fs';
const [,,parte,de,out]=process.argv; const n=await chromium.launch(); const pg=await n.newPage({viewport:{width:900,height:600}}); pg.on('pageerror',e=>console.log('ERRO',e.message.slice(0,200)));
await pg.goto('http://127.0.0.1:8799/cenario3d/jogo.html?semplaca=1'); await pg.waitForFunction(()=>window.TO&&TO.mundo&&TO.dados.estadiosLowPoly&&TO.jogo3d&&TO.jogo3d.estadio3d&&TO.diaJogo.arredores,null,{timeout:60000});
await pg.evaluate(()=>TO.jogo3d.estadio3d.pronto); const ids=(await pg.evaluate(()=>Object.keys(TO.dados.estadiosLowPoly).filter(k=>!k.includes('@')))).filter((_,i)=>i%+de===+parte); const R=[];
for(const id of ids){ try{ R.push(await pg.evaluate(async id=>{ const T=TO,A=T.diaJogo.arredores,esc=T.dados.estadiosLowPoly[id].escala; const E=await T.jogo3d.estadio3d.palco.pegar(id); A.usarCena(id); const L=E.lugares,o={id,esc:+esc.toFixed(1),lug:L.length/4,sem:0,acima:0,muro:0,ex:[]};
 const q=.7*esc; for(let i=0;i<L.length;i+=4){ const x=L[i],y=L[i+1],a=L[i+2],d=E.degrau(x,y); if(d<.2*esc)o.sem++; else if(a-d>.3*esc)o.acima++; if(Math.abs(a-E.altura(x,y))>.3*esc)o.fora=(o.fora||0)+1; for(const [p,r] of [[q,0],[0,q]]) if(a-E.altura(x+p,y+r)>.6*esc&&a-E.altura(x-p,y-r)>.6*esc){o.muro++;break;} }
 const M=A.montarGrades(); o.mod=M.length; o.voa=0; o.pedacos=0; o.some=0; o.g={};
 for(const m of M){ const Lm=Math.max(4,m.meia*2),n=Math.max(1,Math.round(Lm/20.5)),h=z=>E.chaoDaGrade(m.x+m.ux*z,m.y+m.uy*z),al=z=>E.altura(m.x+m.ux*z,m.y+m.uy*z); let len=0;
  const por=(a,b,nv)=>{ const c=b-a,ha=h(a+c*.06),hb=h(b-c*.06),hm=h((a+b)/2); if(ha==null||hb==null||hm==null||Math.abs(hb-ha)>c*1.05+2||Math.abs(hm-(ha+hb)/2)>3){ if(nv<2){por(a,(a+b)/2,nv+1);por((a+b)/2,b,nv+1);} return; } o.pedacos++; len+=c; let pior=0; for(const f of [.06,.94]) pior=Math.max(pior,(ha+(hb-ha)*(f-.06)/.88)-((x,y)=>{const a=E.altura(x,y),d=E.degrau(x,y);return d>.2*esc?d:a})(m.x+m.ux*(a+c*f),m.y+m.uy*(a+c*f))); if(pior>.3*esc)o.voa++; };
  for(let k=0;k<n;k++) por(-Lm/2+Lm*k/n,-Lm/2+Lm*(k+1)/n,0); o.some+=1-len/Lm; if(len<Lm*.5)o.g[m.grade]=(o.g[m.grade]||0)+1; }
 o.some=+o.some.toFixed(1);
 return o; },id)); }catch(e){ R.push({id,erro:e.message.slice(0,120)}); } }
fs.writeFileSync(out+parte+'.json',JSON.stringify(R)); await n.close();
