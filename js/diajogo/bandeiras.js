/* =========================================================
   bandeiras.js — A BANDEIRA DE CADA TORCIDA (dono, 28/12/2026: "essa imagem de tomar bandeira tá muito simples assim como o
   design da bandeira"; vendo a primeira prova: "pode deixar o escudo da torcida centralizado na bandeira mesmo, e coloque um
   mascote do lado do escudo se for preciso. um jogador vai achar ruim se colocar uma bandeira que não tem sentido"; e, mandando a arte
   da Inferno Coral: "sendo só assim tá ótimo").
   Por fim: "pode colocar um mascote ao lado do escudo da torcida dividindo o espaço da bandeira ou então colocar o escudo do time".
   A REGRA: o ESCUDO DA TORCIDA de um lado e, do outro, dividindo o pano, o MASCOTE dela (quem tem desenho) ou o ESCUDO DO TIME. Atrás, só as
   cores do clube: a listra de quem joga listrado, a diagonal de quem tem diagonal (`PADRAO`) e, pros outros, o pano claro com duas faixas.
   Nada inventado: sem sigla, ano, frase ou fita. Torcida sem escudo no jogo leva o do clube; sem os dois, o nome dela.
   A arte de verdade, quando o dono manda, entra inteira no lugar (`ARTE`, img/bandeiras_torcidas/<id>.webp, quadrada, 512).
   Continua quadrada (dono, 09/09/2026).

     TO.bandeiras.pintar(canvas, torcida, aoChegar)   // aoChegar: chamado quando uma imagem que faltava chega (pinte de novo)
     TO.bandeiras.letras(torcida)                     // promessa: as letras dela carregadas
   ========================================================= */
window.TO = window.TO || {};

TO.bandeiras = (function(){
  const hash = s => { let h = 2166136261; for(const ch of String(s)){ h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const PADRAO = {};
  for(const [p, L] of Object.entries({
    verticais: 'ceara atletico-mineiro botafogo fluminense gremio santos treze abc paysandu figueirense juventude operario-pr america-mg bangu athletico botafogo-pb nautico sampaio-correa mixto xv-de-piracicaba portuguesa-santista criciuma ypiranga-pe',
    horizontais: 'fortaleza flamengo vitoria sport-recife santa-cruz sao-paulo ferroviario atletico-go coritiba moto-club brasil-de-pelotas campinense sergipe botafogo-sp guarany-de-sobral avai csa londrina',
    diagonal: 'vasco ponte-preta', metades: 'parana'
  })) for(const id of L.split(' ')) PADRAO[id] = p;
  const ARTE = new Set(['inferno_coral']);
  /* pra acertar à mão a de uma torcida: { fundo, mascote: 2 (qual desenho; false: o escudo do time), so: true (só o escudo dela, no centro) } */
  const FIXAS = {};
  const D = () => TO.diaJogo.camisas.desenhos;

  function modeloDe(o){
    const f = FIXAS[o.id] || {}, L = D().mascotesDe(o.id).costas;
    return {fundo: f.fundo || PADRAO[o.clubeId] || 'faixas', so: !!f.so, masc: f.so || f.mascote === false || !L.length ? -1 : (f.mascote || 0) % L.length, h: hash(o.id + '|bandeira')};
  }
  /* as três cores, sempre com uma que se separa do fundo */
  function coresDe(o){
    const q = (TO.mundo && TO.mundo.coresDaTorcida ? TO.mundo.coresDaTorcida(o) : {}) || {}, hex = c => /^#[0-9a-f]{6}$/i.test(c || '') ? c : null;
    const a = hex(q.cor) || '#555555', b = hex(q.cor2) || D().legivel(a), c = hex(q.cor3);
    return {a, b: Math.abs(D().luz(a) - D().luz(b)) < 0.05 && a.toLowerCase() === b.toLowerCase() ? D().legivel(a) : b, c: c && c.toLowerCase() !== a.toLowerCase() && c.toLowerCase() !== b.toLowerCase() ? c : null};
  }

  /* ---------- os fundos, num quadro de 100 × 100 ---------- */
  const poli = (x, cor, ...p) => { x.fillStyle = cor; x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.closePath(); x.fill(); };
  const FUNDO = {
    /* o pano na cor mais clara (se ela é clara) e as outras duas em faixa, uma em cima da outra, com um vão no meio */
    faixas(x, K){ const L = [K.a, K.b, K.c].filter(Boolean), pano = L.reduce((p, q) => D().luz(q) > D().luz(p) ? q : p), f = D().luz(pano) > 0.6 ? pano : K.a, o = L.filter(q => q !== f);
      x.fillStyle = f; x.fillRect(0, 0, 100, 100); x.fillStyle = o[0]; x.fillRect(0, 28.5, 100, 16.5); x.fillStyle = o[1] || o[0]; x.fillRect(0, 55, 100, 16.5); },
    diagonal(x, K){ x.fillStyle = K.a; x.fillRect(0, 0, 100, 100); const f = (cor, e) => poli(x, cor, [-10-e, 100], [-10-e, 78-e], [78-e, -10-e], [110+e, -10-e], [110+e, 22+e], [22+e, 110+e], [-10-e, 110+e]); if(K.c) f(K.c, 6); f(K.b, 0); },
    metades(x, K){ x.fillStyle = K.a; x.fillRect(0, 0, 100, 100); poli(x, K.b, [100, 0], [100, 100], [0, 100]); if(K.c) poli(x, K.c, [-4, 96], [96, -4], [104, 4], [4, 104]); },
    verticais(x, K){ const n = 7, C = K.c ? [K.a, K.b, K.c, K.b] : [K.a, K.b]; for(let i=0;i<n;i++){ x.fillStyle = C[i % C.length]; x.fillRect(i*100/n - 0.2, 0, 100/n + 0.4, 100); } },
    horizontais(x, K){ const n = K.c ? 9 : 7, C = K.c ? [K.a, K.b, K.c, K.b] : [K.a, K.b]; for(let i=0;i<n;i++){ x.fillStyle = C[i % C.length]; x.fillRect(0, i*100/n - 0.2, 100, 100/n + 0.4); } }
  };

  /* ---------- a figura e os dizeres ---------- */
  /* a letra que se lê de longe em cima de `fundo`: a cor da torcida se ela se separa bem; senão branca ou preta (vermelho no preto some no estádio) */
  function tintaEm(fundo, ...cands){ const l = D().luz(fundo), q = cands.find(c => c && Math.abs(D().luz(c) - l) > 0.4); return q || (l > 0.42 ? '#101010' : '#FFFFFF'); }
  function figuras(x, o, K, I){
    const L = D(), sombra = (b, y) => { x.shadowColor = 'rgba(0,0,0,.42)'; x.shadowBlur = b; x.shadowOffsetY = y; };
    const cola = (im, cx, larg, alt) => { const a = L.adesivo(im, '#FFFFFF'), k = Math.min(larg/a.width, alt/a.height), w = a.width*k, h = a.height*k; x.save(); sombra(7, 3); x.drawImage(a, cx - w/2, 50.5 - h/2, w, h); x.restore(); };
    if(I.t){
      if(I.masc){ cola(I.masc, 75, 45, 84); cola(I.t, 29, 52, 62); }
      else if(I.c){ cola(I.c, 77.5, 36, 48); cola(I.t, 31.5, 54, 62); }
      else cola(I.t, 50, 84, 84);
      return;
    }
    /* (torcida sem escudo no jogo, as de fora do Brasil: o escudo do clube, sozinho; sem ele, o NOME dela inteiro num disco, em até três linhas.
       Era a sigla, e saía o nome cortado, "LABAND" — visto na grade que o dono pediu em 29/12/2026) */
    if(I.c){ cola(I.c, 50, 70, 78); return; }
    const aro = tintaEm(K.a, K.b, K.c), ls = linhas(o.nome || o.clube || '');
    x.save(); sombra(8, 3); x.fillStyle = aro; x.beginPath(); x.arc(50, 50, 42, 0, 7); x.fill(); x.restore(); x.fillStyle = K.a; x.beginPath(); x.arc(50, 50, 39.5, 0, 7); x.fill();
    const n = ls.length, alt = [30, 23, 18][n - 1], passo = alt * 1.08; ls.forEach((l, i) => { const y = 50 + (i - (n - 1) / 2) * passo, meia = Math.sqrt(Math.max(0, 37 * 37 - (Math.abs(y - 50) + alt * 0.4) ** 2)); L.letra(x, l, 50, y, alt, meia * 2 - 3, aro, null); });
  }
  /* o nome em até três linhas parecidas, sem deixar "DE" ou "DEL" sozinho numa linha */
  function linhas(nome){
    const P = String(nome).toUpperCase().split(/\s+/).filter(Boolean); let m = null; if(P.length < 2) return P;
    const sola = l => l.length === 1 && /^(DE|DEL|LA|LOS|LAS|EL|Y)$/.test(l[0]), ve = c => { const o = c.map(l => l.join(' ')), v = Math.max(...o.map((l, i) => l.length * [30, 23, 18][o.length - 1])) + (c.some(sola) ? 400 : 0); if(!m || v < m.v) m = {v, o}; };
    ve([P]); for(let i = 1; i < P.length; i++){ ve([P.slice(0, i), P.slice(i)]); for(let j = i + 1; j < P.length; j++) ve([P.slice(0, i), P.slice(i, j), P.slice(j)]); }
    return m.o;
  }

  /* o pano: a trama, a dobra leve, a bainha costurada e os ilhoses do lado do mastro */
  function pano(x, W, h){
    x.save(); x.scale(W/100, W/100);
    const onda = x.createLinearGradient(0, 0, 100, 22), f = (h % 7)/50;
    for(let i=0;i<=8;i++) onda.addColorStop(i/8, i % 2 ? `rgba(255,255,255,${0.05 + f*0.2})` : `rgba(0,0,0,${0.10 + f*0.3})`);
    x.fillStyle = onda; x.fillRect(0, 0, 100, 100);
    x.fillStyle = 'rgba(0,0,0,.16)'; x.fillRect(0, 0, 100, 2.6); x.fillRect(0, 97.4, 100, 2.6); x.fillRect(97.4, 0, 2.6, 100); x.fillRect(0, 0, 4.4, 100);
    x.strokeStyle = 'rgba(255,255,255,.34)'; x.lineWidth = 0.4; x.setLineDash([1.6, 1.1]); x.strokeRect(4.6, 2.8, 92.6, 94.4); x.setLineDash([]);
    for(const y of [6, 35, 65, 94]){ x.fillStyle = '#c9c4b6'; x.beginPath(); x.arc(2.3, y, 1.5, 0, 7); x.fill(); x.fillStyle = '#26241f'; x.beginPath(); x.arc(2.3, y, 0.75, 0, 7); x.fill(); }
    x.restore();
    x.globalAlpha = 0.03; x.fillStyle = '#000'; for(let y=0;y<W;y+=3) x.fillRect(0, y, W, 1); for(let q=0;q<W;q+=3) x.fillRect(q, 0, 1, W); x.globalAlpha = 1;
  }

  function pintar(cv, o, aoChegar){
    const x = cv.getContext('2d'), W = cv.width, L = D(), M = modeloDe(o), K = coresDe(o), E = (TO.dados && TO.dados.escudos) || {};
    const tem = (g, id) => id && (E[g] || {})[id], I = {
      t: tem('torcidas', o.id) ? L.imagem(`img/escudos/torcida-${o.id}.png`, aoChegar) : null, masc: M.masc >= 0 ? L.mascote(o.id, M.masc, aoChegar) : null,
      c: M.masc < 0 && !M.so && tem('clubes', o.clubeId) ? L.imagem(`img/escudos/clube-${o.clubeId}.png`, aoChegar) : null };
    const arte = ARTE.has(o.id) ? L.imagem(`img/bandeiras_torcidas/${o.id}.webp`, aoChegar) : null;
    x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, W, W); x.imageSmoothingQuality = 'high'; x.save(); x.scale(W/100, W/100);
    if(arte) x.drawImage(arte, 0, 0, 100, 100);
    else { x.save(); (FUNDO[M.fundo] || FUNDO.faixas)(x, K); x.restore(); L.comLetra(o, K, aoChegar, () => figuras(x, o, K, I)); }
    x.restore(); pano(x, W, M.h);
  }
  /* as letras da torcida, carregadas (o canvas não espera a fonte sozinho) */
  function letras(o){ let q = []; D().comLetra(o, coresDe(o), null, (a, b) => { q = [a, b]; }); return document.fonts && document.fonts.load ? Promise.all([...q, {f:'Anton'}].filter(Boolean).map(l => document.fonts.load('40px ' + l.f.split(',')[0]).catch(() => {}))) : Promise.resolve(); }
  return {pintar, letras, modeloDe, FIXAS, PADRAO, ARTE};
})();
