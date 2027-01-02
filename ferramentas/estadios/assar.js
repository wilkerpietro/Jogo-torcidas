/* ASSAR OS ESTÁDIOS LOW-POLY (14/11/2026)
   Abre a bancada (bancada.html) no Chromium, monta cada ficha (fichas.mjs),
   fotografa de cima e grava:
     · cenario3d/img/cenas/<id>.webp — o palco da cena, 3072 × 2048 (o dobro da cena comum);
     · cenario3d/dados/estadios_cenas.js — a máscara de onde se anda, os
       marcadores (bondes, túneis, grades, PM, faixas) e os clubes de cada um;
     · as fotos de conferência (satélite, aérea, TV) na pasta dada em CONF.
   Uso (com o servidor da raiz em 127.0.0.1:8799):
     node ferramentas/estadios/assar.js            (todas as fichas)
     SO=estadio-aflitos CONF=/tmp/x node ferramentas/estadios/assar.js
   OS ARREDORES DE VERDADE (as fichas que têm `arredores`): ARREDORES=1 assa a cena de fora do estádio em vez da de dentro —
     · cenario3d/img/cenas/arredores_<id>.webp e cenario3d/dados/arredores_cenas.js.
     ARREDORES=1 SO=estadio-independencia CONF=/tmp/x node ferramentas/estadios/assar.js
   Pra conferir UMA FICHA AVULSA sem gravar nada no jogo (só as fotos de conferência em CONF):
     FICHA=ferramentas/estadios/fichas/estadio-x.mjs CONF=/tmp/x node ferramentas/estadios/assar.js
   Com outro servidor (uma cópia do repositório servida noutra porta, pra vários estádios ao mesmo tempo): PORTA=8801 */
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = require('/opt/node22/lib/node_modules/playwright')); }
const fs = require('fs'), path = require('path');
const RAIZ = path.resolve(__dirname, '..', '..');
const SO = process.env.SO ? process.env.SO.split(',') : null, CONF = process.env.CONF || null;
const FICHA = process.env.FICHA ? process.env.FICHA.replace(/^\/+/, '') : null, PORTA = process.env.PORTA || 8799;
if (FICHA && !CONF) { console.log('com FICHA=... diga também CONF=<pasta das fotos de conferência>'); process.exit(1); }
const bin = u => Buffer.from(u.split(',')[1], 'base64');
/* (o JSON da saída com recuo, menos a linha do alambrado — 180 números —, que vai numa linha só) */
const compacto = d => JSON.stringify(d, null, 1).replace(/"frente(Sem)?": \[[^\]]*\]/g, m => m.replace(/\s+/g, ''));
/* O BONDE CHEGA NO TÚNEL DELE? (24/12/2026, o teste das cenas no jogo: "PORTÃO SELADO" nos cinco estádios já feitos) — a
   mesma conta do jogo (`criarCampo` e `conferirPortoes` no jogo.js): a célula de 8 px só passa se o corpo cabe nela (ela e as
   quatro vizinhas livres), as grades (as divisórias da visitante e as dos escanteios) fecham 9 px pra cada lado da linha e
   2 px além das pontas, o passo em diagonal não corta quina, o túnel semeia na célula boa mais perto (até 6 células) e o
   bonde acha a rota se ela passa a até 3 células dele. O 1º escalão de cada lado, até o túnel do lado dele */
/* O BONDE NA BEIRA DO LANCE (25/12/2026, o teste das cenas no jogo: no Moisés Lucarelli o 3º escalão da visitante entrava nos
   arredores numa fila só). A faixa de cada escalão pendura na beira de frente do lance em que o bonde está (o anel de
   passagem fica de fora), e a cena dos arredores tira dela o lugar na arquibancada de quem cruza o portão (bancada.html,
   `assentosDe`): o rumo das fileiras é o do bonde até a faixa, e a fundura do lance é essa distância sobre a `jogo.fracao`.
   Com o bonde colado na beira — a fração da ficha conta do contorno de dentro ao de fora, passagem e fosso incluídos, e no
   lance raso ela cai na primeira fileira —, a faixa fica em cima dele ou atrás: o rumo vira pro lado de fora e cabe uma
   fileira só. Aqui: os escalões com a faixa a menos de 1,5 m na frente do bonde (na direção do campo). O remédio é na ficha:
   subir a `jogo.fracao` daquele escalão até o bonde ficar no meio do lance. */
function beiraDoLance(cena, escala) {
  const ruins = [];
  for (const sp of cena.spawns || []) { const f = (cena.faixas || {})[sp.id]; if (!f || !f.dir) continue;
    const d = ((f.x - sp.x) * f.dir[0] + (f.y - sp.y) * f.dir[1]) / escala; if (d < 1.5) ruins.push(sp.id + ' (' + d.toFixed(1) + ' m)'); }
  return ruins.length ? ruins.join(', ') + ' — suba a jogo.fracao' : 'nenhum';
}
function tuneis(mascara, largura, cena) {
  const linhas = mascara.split(';'), C = largura / 8, R = linhas.length, m = new Uint8Array(C * R);
  linhas.forEach((l, y) => { let c = 0, v = 0; for (const n of l.split(',')) { for (let k = 0; k < +n && c < C; k++, c++) m[y * C + c] = v; v ^= 1; } });
  const livre = (c, r) => c >= 0 && r >= 0 && c < C && r < R && m[r * C + c] === 1;
  const corpo = new Uint8Array(C * R);
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) corpo[r * C + c] = livre(c, r) && livre(c - 1, r) && livre(c + 1, r) && livre(c, r - 1) && livre(c, r + 1) ? 1 : 0;
  for (const g of cena.grades || []) { const dx = g.ate.x - g.de.x, dy = g.ate.y - g.de.y, L = Math.hypot(dx, dy); if (L < 1) continue; /* (a grade de comprimento zero, a divisória num ângulo sem arquibancada, não fecha nada: no jogo ela sai com rumo NaN) */
    ux = dx / L, uy = dy / L, mx = (g.de.x + g.ate.x) / 2, my = (g.de.y + g.ate.y) / 2;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) { const x = (c + 0.5) * 8 - mx, y = (r + 0.5) * 8 - my;
      if (Math.abs(x * ux + y * uy) <= L / 2 + 2 && Math.abs(-x * uy + y * ux) <= (g.espessura || 10) / 2 + 4) corpo[r * C + c] = 0; } }
  const passa = (c, r) => c >= 0 && r >= 0 && c < C && r < R && corpo[r * C + c] === 1, res = [];
  for (const sid of ['mandante1', 'visitante1']) {
    const sp = cena.spawns.find(s => s.id === sid); if (!sp) continue; const e = cena.entradas.find(x => x.id === sp.entrada);
    if (!e) { res.push(sid + ' → ' + sp.entrada + ' (não existe)'); continue; }
    const ci = Math.floor(e.x / 8), ri = Math.floor(e.y / 8); let s0 = -1, md = Infinity;
    for (let dr = -6; dr <= 6; dr++) for (let dc = -6; dc <= 6; dc++) if (passa(ci + dc, ri + dr) && dc * dc + dr * dr < md) { md = dc * dc + dr * dr; s0 = (ri + dr) * C + ci + dc; }
    const visto = new Uint8Array(C * R), f = s0 < 0 ? [] : [s0]; if (s0 >= 0) visto[s0] = 1;
    while (f.length) { const k = f.pop(), c = k % C, r = (k - c) / C;
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const nc = c + dc, nr = r + dr;
        if (!passa(nc, nr) || visto[nr * C + nc] || (dc && dr && (!passa(c + dc, r) || !passa(c, r + dr)))) continue; visto[nr * C + nc] = 1; f.push(nr * C + nc); } }
    const sc = Math.floor(sp.x / 8), sr = Math.floor(sp.y / 8); let achou = false;
    for (let dr = -3; dr <= 3 && !achou; dr++) for (let dc = -3; dc <= 3; dc++) { const c = sc + dc, r = sr + dr; if (c >= 0 && r >= 0 && c < C && r < R && visto[r * C + c]) { achou = true; break; } }
    if (!achou) res.push(sid + ' → ' + e.id + (s0 < 0 ? ' (o túnel não tem chão em volta)' : ' (sem caminho)')); }
  return res.length ? 'SELADO: ' + res.join(', ') : 'os dois';
}
(async () => {
  const nav = await chromium.launch({ executablePath: fs.existsSync('/opt/pw-browsers/chromium') ? '/opt/pw-browsers/chromium' : undefined, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const pg = await nav.newPage({ viewport: { width: 1600, height: 1100 } });
  pg.on('pageerror', e => console.log('ERRO', e.message)); pg.on('console', m => { if (m.type() === 'error') console.log('console:', m.text().slice(0, 200)); });
  await pg.goto('http://127.0.0.1:' + PORTA + '/ferramentas/estadios/bancada.html' + (FICHA ? '?ficha=/' + FICHA : ''), { waitUntil: 'load' });
  /* (a bancada carrega o mapa de todos os estádios antes de ficar pronta: com o swiftshader, passa de um minuto) */
  await pg.waitForFunction(() => window.pronto, null, { timeout: 300000 });
  const ids = FICHA ? [await pg.evaluate(() => window.SO_FICHA)] : (await pg.evaluate(() => window.FICHAS)).filter(id => !SO || SO.includes(id) || (process.env.ARREDORES && SO.includes(id.split('@')[0])));   /* (nos arredores, o estádio leva as variantes dele: a imagem é a mesma, e a escala e os lugares têm de sair juntos) */
  /* ---- OS ARREDORES DE VERDADE ---- */
  if (process.env.ARREDORES) {
    const saidaA = path.join(RAIZ, 'cenario3d', 'dados', 'arredores_cenas.js');
    let dadosA = {};
    if (fs.existsSync(saidaA)) { try { dadosA = JSON.parse(fs.readFileSync(saidaA, 'utf8').match(/window\.__ARREDORES = (\{[\s\S]*\});/)[1]); } catch (e) { dadosA = {}; } }
    const com = await pg.evaluate(() => window.COM_ARREDORES);
    for (const id of ids.filter(i => com.includes(i))) {
      /* (a variante de um estádio de dois clubes — `<id>@<mandante>` — usa a imagem do estádio: os portões são os mesmos) */
      const t0 = Date.now(), r = await pg.evaluate(id => window.assarArredores(id), id), arq = 'arredores_' + id.split('@')[0].replace(/-/g, '_') + '.webp';
      if (!FICHA && !id.includes('@')) fs.writeFileSync(path.join(RAIZ, 'cenario3d', 'img', 'cenas', arq), bin(r.imagem));
      dadosA[id] = Object.assign({ nome: r.nome, escala: r.escala, imagem: 'img/cenas/' + arq + '?v=' + require('crypto').createHash('sha1').update(bin(r.imagem)).digest('hex').slice(0, 8), largura: r.largura, altura: r.altura, celula: 8,
        poligonos: { caminhavel: [], bloqueio: [] }, mascara: r.mascara }, r.soFora ? { soFora: true } : {}, r.cena);
      /* (a variante usa a imagem do estádio: o carimbo é o do arquivo gravado, não o da foto tirada aqui de novo, senão o navegador mostra a guardada) */
      if (id.includes('@') && !FICHA) dadosA[id].imagem = 'img/cenas/' + arq + '?v=' + require('crypto').createHash('sha1').update(fs.readFileSync(path.join(RAIZ, 'cenario3d', 'img', 'cenas', arq))).digest('hex').slice(0, 8);
      /* (grava a cada estádio: a imagem e os dados saem juntos, mesmo se o lote parar no meio) */
      /* (vários lotes podem correr juntos: relê o arquivo e troca só este estádio, com uma trava pra dois não gravarem ao mesmo tempo) */
      if (!FICHA) { const trava = saidaA + '.trava', feito = dadosA[id]; for (let k = 0; ; k++) { try { fs.mkdirSync(trava); break; } catch (e) { if (k > 600) throw new Error('a trava não abre: ' + trava); await new Promise(r => setTimeout(r, 50)); } }
        try { if (fs.existsSync(saidaA)) dadosA = JSON.parse(fs.readFileSync(saidaA, 'utf8').match(/window\.__ARREDORES = (\{[\s\S]*\});/)[1]); dadosA[id] = feito; fs.writeFileSync(saidaA + '.novo', '/* GERADO por ferramentas/estadios/assar.js (ARREDORES=1) — não editar à mão.\n   Os arredores de verdade de cada estádio: a foto de cima, a máscara de onde se anda e os marcadores (bondes, portões,\n   grades, filas, PM), no formato da cena de arredores do jogo. As ruas são do OpenStreetMap (© colaboradores do\n   OpenStreetMap, ODbL). */\nwindow.__ARREDORES = ' + JSON.stringify(dadosA, null, 1) + ';\n'); fs.renameSync(saidaA + '.novo', saidaA); } finally { fs.rmdirSync(trava); } }
      if (CONF) { fs.mkdirSync(CONF, { recursive: true }); fs.writeFileSync(path.join(CONF, id + '_arredores.webp'), bin(r.imagem)); for (const k of ['aerea', 'aerea2', 'perto']) if (r[k]) fs.writeFileSync(path.join(CONF, id + '_arredores_' + k + '.jpg'), bin(r[k])); }
      /* cada bonde tem caminho até o portão dele? (pela máscara, com as grades e as filas fechando a passagem) */
      { const linhas = r.mascara.split(';'), C = r.largura / 8, R = linhas.length, m = new Uint8Array(C * R);
        linhas.forEach((l, y) => { let c = 0, v = 0; for (const n of l.split(',')) { for (let k = 0; k < +n && c < C; k++, c++) m[y * C + c] = v; v ^= 1; } });
        const fecha = (a, b) => { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3); for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, y = a[1] + (b[1] - a[1]) * k / n; for (const [dx, dy] of [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]]) { const i = Math.floor((y + dy) / 8) * C + Math.floor((x + dx) / 8); if (i >= 0 && i < m.length) m[i] = 0; } } };
        for (const g of r.cena.grades) fecha([g.de.x, g.de.y], [g.ate.x, g.ate.y]);
        for (const f of r.cena.filas) for (let k = 0; k < f.pontos.length - 1; k++) fecha(f.pontos[k], f.pontos[k + 1]);
        /* (onde o corpo cabe, como no jogo: o disco de 5 px no meio da célula encosta nas quatro vizinhas) */
        { const o = m.slice(); for (let i = 0; i < m.length; i++) if (o[i]) { const c = i % C; if ((c > 0 && !o[i - 1]) || (c < C - 1 && !o[i + 1]) || (i >= C && !o[i - C]) || (i + C < m.length && !o[i + C])) m[i] = 0; } }
        const faltam = [];
        for (const sp of r.cena.spawns) { const e = r.cena.entradas.find(x => x.id === sp.entrada), alvo = Math.floor(e.y / 8) * C + Math.floor(e.x / 8), ini = Math.floor(sp.y / 8) * C + Math.floor(sp.x / 8), visto = new Uint8Array(C * R), f = [ini]; visto[ini] = 1; let achou = false;
          if (!m[ini]) { faltam.push(sp.id + ' (nasce fora do chão)'); continue; }
          while (f.length) { const j = f.pop(); if (Math.abs((j % C) - (alvo % C)) <= 3 && Math.abs(Math.floor(j / C) - Math.floor(alvo / C)) <= 3) { achou = true; break; } const c = j % C, y = (j - c) / C;
            for (const k of [c > 0 ? j - 1 : -1, c < C - 1 ? j + 1 : -1, y > 0 ? j - C : -1, y < R - 1 ? j + C : -1]) if (k >= 0 && m[k] && !visto[k]) { visto[k] = 1; f.push(k); } }
          if (!achou) faltam.push(sp.id + ' → ' + sp.entrada); }
        console.log(id, 'arredores ·', r.largura + '×' + r.altura, '·', r.escala, 'px/m ·', r.lotes, 'lotes,', r.casas, 'casas,', r.falhas, 'falhas ·', Math.round(bin(r.imagem).length / 1024), 'KB ·', Date.now() - t0, 'ms · caminho até o portão:', faltam.length ? 'FALTA ' + faltam.join(', ') : 'todos'); }
    }
    await nav.close(); return;
  }
  const saida = path.join(RAIZ, 'cenario3d', 'dados', 'estadios_cenas.js');
  let dados = {};
  if (fs.existsSync(saida)) { try { dados = JSON.parse(fs.readFileSync(saida, 'utf8').match(/window\.__ESTADIOS = (\{[\s\S]*\});/)[1]); } catch (e) { dados = {}; } }
  /* MARCAS=1: refaz só os marcadores (bondes, faixas, alambrado, grades, PM) das cenas já assadas, sem fotografar de novo */
  if (process.env.MARCAS) {
    const cab = fs.readFileSync(saida, 'utf8').split('window.__ESTADIOS = ')[0];
    /* (SÓ OS TÚNEIS no estádio cuja imagem de dentro é mais velha que a ficha: os bondes, as faixas e as grades de agora
       cairiam fora do desenho dela. O Castelão: a imagem é a de 18/11/2026, e a ficha mudou muito depois — lances, escadas,
       camarotes, pelas 12 fotos de dentro —; refazer a imagem com a ficha de agora é decisão do dono, em aberto. Os túneis
       novos (no setor e no nível do bonde) caem nos mesmos lances nos dois desenhos. Tirar daqui quando a imagem for refeita) */
    const SO_TUNEIS = [];   /* (era o Castelão, até o dono mandar refazer a imagem dele, em 28/12/2026) */
    for (const id of ids.filter(i => dados[i])) { const novo = await pg.evaluate(id => window.marcasDe(id), id);
      /* (o teto dos fogos só se mede com a cena montada: vale o da imagem; e o espaço que mudou de lugar pede a imagem de novo, porque o tapete é desenhado nela) */
      { const velha = (dados[id].cena || {}).pirotecnia || {}, mudou = Object.keys(novo.pirotecnia).filter(k => !velha[k] || String([velha[k].de, velha[k].ate]) !== String([novo.pirotecnia[k].de, novo.pirotecnia[k].ate])); for (const k in novo.pirotecnia) if (velha[k] && velha[k].teto) novo.pirotecnia[k].teto = velha[k].teto; if (mudou.length) console.log(id, '· a pirotecnia mudou de lugar (' + mudou.join(', ') + '): assar a imagem de novo'); }
      dados[id].cena = SO_TUNEIS.includes(id.split('@')[0]) ? Object.assign({}, dados[id].cena, { entradas: novo.entradas }) : novo;
      console.log(id, '· túnel ao alcance do 1º escalão:', tuneis(dados[id].foto.mascara, dados[id].largura, dados[id].cena));
      console.log(id, '· bonde na beira do lance:', beiraDoLance(dados[id].cena, dados[id].escala)); }
    fs.writeFileSync(saida, cab + 'window.__ESTADIOS = ' + compacto(dados) + ';\n');
    console.log('marcadores refeitos:', ids.filter(i => dados[i]).length); await nav.close(); return;
  }
  for (const id of ids) {
    const t0 = Date.now();
    const r = await pg.evaluate(([id, so]) => { window.SO_CIMA = so; return window.assar(id); }, [id, !!process.env.SO_CIMA]);   /* (`SO_CIMA=1`: sem as fotos de conferência, só a imagem do jogo) */
    const arq = id.split('@')[0].replace(/-/g, '_') + '.webp';
    if (!FICHA && !id.includes('@')) fs.writeFileSync(path.join(RAIZ, 'cenario3d', 'img', 'cenas', arq), bin(r.imagem));
    /* (`soFora`: a ficha do estádio em que os setores não se ligam por dentro; a briga da arquibancada abre nos arredores) */
    dados[id] = { nome: r.nome, clubes: r.clubes, ...(r.soFora ? { soFora: true } : {}), escala: r.escala, largura: r.largura, altura: r.altura, setores: { mandante: r.cena.spawns.filter(s => s.lado === 'mandante').length, visitante: r.cena.spawns.filter(s => s.lado === 'visitante').length },
                  foto: { imagem: 'img/cenas/' + arq + '?v=' + require('crypto').createHash('sha1').update(bin(r.imagem)).digest('hex').slice(0, 8), mascara: r.mascara }, cena: r.cena };
    if (CONF) { fs.mkdirSync(CONF, { recursive: true }); for (const k of ['satelite', 'aerea', 'aerea2', 'tv']) if (r[k]) fs.writeFileSync(path.join(CONF, id + '_' + k + '.jpg'), bin(r[k])); fs.writeFileSync(path.join(CONF, id + '_cima.webp'), bin(r.imagem)); if (r.perto) fs.writeFileSync(path.join(CONF, id + '_perto.jpg'), bin(r.perto)); }
    /* O CHÃO É UM SÓ? As ilhas de chão andável da máscara, e se os marcadores (bondes, túneis, PM) caem na maior. */
    { const linhas = r.mascara.split(';'), C = 384, R = linhas.length, m = new Uint8Array(C * R);
      linhas.forEach((l, y) => { let c = 0, v = 0; for (const n of l.split(',')) { for (let k = 0; k < +n && c < C; k++, c++) m[y * C + c] = v; v ^= 1; } });
      const ilha = new Int32Array(C * R).fill(-1), tam = [];
      for (let i = 0; i < m.length; i++) { if (!m[i] || ilha[i] >= 0) continue; const n = tam.length, f = [i]; let t = 0; ilha[i] = n;
        while (f.length) { const j = f.pop(), c = j % C, y = (j - c) / C; t++; for (const k of [c > 0 ? j - 1 : -1, c < C - 1 ? j + 1 : -1, y > 0 ? j - C : -1, y < R - 1 ? j + C : -1]) if (k >= 0 && m[k] && ilha[k] < 0) { ilha[k] = n; f.push(k); } }
        tam.push(t); }
      const maior = tam.indexOf(Math.max(...tam)), fora = [];
      const confere = (rot, p) => { const i = Math.floor(p.y / 8) * C + Math.floor(p.x / 8); if (ilha[i] !== maior) fora.push(rot); };
      r.cena.spawns.forEach(p => confere(p.id, p)); r.cena.entradas.forEach(p => confere(p.id, p)); r.cena.pmPostos.forEach((p, k) => confere('pm' + k, p));
      console.log(id, 'chão:', tam.length === 1 ? 'um só' : tam.length + ' ilhas ' + JSON.stringify(tam.sort((a, b) => b - a).slice(0, 6)), '· marcadores fora da ilha maior:', fora.length ? fora.join(', ') : 'nenhum'); }
    if (r.faltaPirotecnia && r.faltaPirotecnia.length) console.log(id, 'pirotecnia: FALTA', r.faltaPirotecnia.join(', '));
    console.log(id, 'túnel ao alcance do 1º escalão:', tuneis(r.mascara, r.largura, r.cena));
    console.log(id, 'bonde na beira do lance:', beiraDoLance(r.cena, r.escala));
    console.log(id, 'escala', r.escala, 'px/m ·', Math.round(bin(r.imagem).length / 1024), 'KB ·', Date.now() - t0, 'ms');
  }
  /* (relê o arquivo na hora de gravar e troca só os estádios deste lote: assim dá pra correr vários lotes ao mesmo tempo) */
  if (!FICHA && fs.existsSync(saida)) { try { const agora = JSON.parse(fs.readFileSync(saida, 'utf8').match(/window\.__ESTADIOS = (\{[\s\S]*\});/)[1]); for (const id of ids) agora[id] = dados[id]; dados = Object.fromEntries([...Object.keys(dados), ...Object.keys(agora)].filter((k, j, l) => l.indexOf(k) === j && agora[k]).map(k => [k, agora[k]])); } catch (e) { } }
  /* (a variante de dois clubes aponta pra mesma imagem do estádio, com o mesmo `?v=`: senão o navegador baixa a imagem duas vezes) */
  for (const k in dados) { const b = dados[k.split('@')[0]]; if (k.includes('@') && b && b.foto && dados[k].foto) dados[k].foto.imagem = b.foto.imagem; }
  if (!FICHA) fs.writeFileSync(saida, '/* GERADO por ferramentas/estadios/assar.js — não editar à mão.\n   Os estádios low-poly das cenas: a foto de cima, a máscara de onde se anda\n   e os marcadores de cada um; `clubes` diz quem manda o jogo ali. */\nwindow.__ESTADIOS = ' + compacto(dados) + ';\n');
  await nav.close();
})();
