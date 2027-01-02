/* MONTAR O PACOTE DO JOGO (25/12/2026)

   O jogo (cenario3d/jogo.html) não carrega os arquivos de js/, dados/ e css/ um por um: carrega três arquivos montados
   a partir deles. A FONTE é a raiz; estes três são GERADOS, e não se editam:

     cenario3d/js/jogo.js         os <script> do index.html, na ordem dele
     cenario3d/js/jogo_casca.js   o <body> do index.html, sem os scripts e sem os comentários
     cenario3d/css/jogo.css       os <link rel="stylesheet"> do index.html, na ordem dele

   O script com `data-fora-do-pacote` no index.html fica de fora: é o boneco antigo da página de teste (index.html?2d);
   o jogo usa o dele (cenario3d/js/bonecos3_global.js).

   Uso:
     node ferramentas/montar.mjs              monta os três
     node ferramentas/montar.mjs --conferir   não escreve nada: sai com erro se o pacote não for o que a fonte dá
     node ferramentas/montar.mjs --desmontar  o caminho de volta: o que foi editado direto no pacote vai pra fonte
                                              (pro ramo que ainda mexe no jogo.js: junte o ramo, desmonte e monte) */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ler = f => fs.readFileSync(path.join(RAIZ, f), 'utf8');
const JS = 'cenario3d/js/jogo.js', CASCA = 'cenario3d/js/jogo_casca.js', CSS = 'cenario3d/css/jogo.css';
const CAB_JS = '/* O JOGO DE FEED (Torcida Organizada), os scripts do index.html da raiz\n' +
  '   na mesma ordem, num arquivo só (GERADO por ferramentas/montar.mjs: edite js/ e dados/) */\n\n';
const CAB_CASCA = '/* a casca do jogo de feed: o <body> do index.html da raiz, sem os scripts (GERADO por ferramentas/montar.mjs) */\n';
const marca = f => `/* ===== ${f} ===== */\n`;
const MARCA = /^\/\* ===== (\S+) ===== \*\/\n/m;

function lista() {
  const html = ler('index.html');
  const scripts = [...html.matchAll(/<script([^>]*)\ssrc="([^"]+)"([^>]*)>/g)]
    .filter(m => !/data-fora-do-pacote/.test(m[1] + m[3])).map(m => m[2]);
  const folhas = [...html.matchAll(/<link rel="stylesheet" href="([^"]+)"/g)].map(m => m[1]);
  return { html, scripts, folhas };
}

function montar() {
  const { html, scripts, folhas } = lista();
  const corpo = html.slice(html.indexOf('<body>') + 6, html.indexOf('</body>'))
    .replace(/<script[\s\S]*?<\/script>/g, '').replace(/<!--[\s\S]*?-->\s*/g, '').trim();
  return {
    [JS]: CAB_JS + scripts.map(f => marca(f) + ler(f).trimEnd() + '\n\n;\n\n').join(''),
    [CASCA]: CAB_CASCA + 'export const CASCA = ' + JSON.stringify(corpo) + ';\n',
    /* (o caminho dentro do css é a partir da pasta dele: montado em cenario3d/css/, a fonte dava 404 e a frase do mosaico saía noutra letra) */
    [CSS]: folhas.map(f => marca(f) + ler(f).trimEnd().replace(/url\((?!['"]?(?:data:|https?:|\/|#))(['"]?)([^)'"]+)\1\)/g, (x, q, u) => `url(${q}${path.posix.relative(path.posix.dirname(CSS), path.posix.join(path.posix.dirname(f), u))}${q})`) + '\n').join(''),
  };
}

/* o pacote de volta em arquivos: [['js/nucleo.js', texto], ...] */
function partir(texto) {
  const p = texto.split(new RegExp(MARCA, 'gm')), r = [];
  for (let i = 1; i < p.length; i += 2) r.push([p[i], p[i + 1].replace(/\s*\n;\s*$/, '').trimEnd() + '\n']);
  return r;
}

function desmontar() {
  const { scripts, folhas } = lista();
  let n = 0;
  for (const [arq, esperados] of [[JS, scripts], [CSS, folhas]]) {
    const partes = partir(ler(arq)), nomes = partes.map(x => x[0]);
    for (const f of nomes) if (!esperados.includes(f)) { console.error(`${f} está no ${arq} e não está no index.html: ponha lá antes`); process.exit(1); }
    for (const f of esperados) if (!nomes.includes(f)) { console.error(`${f} está no index.html e não está no ${arq}: fica como está`); }
    for (const [f, t] of partes) {
      const cam = path.join(RAIZ, f), velho = fs.existsSync(cam) ? fs.readFileSync(cam, 'utf8') : null;
      if (velho != null && velho.trimEnd() === t.trimEnd()) continue;
      fs.mkdirSync(path.dirname(cam), { recursive: true });
      fs.writeFileSync(cam, t); n++; console.log('  ' + f);
    }
  }
  console.log(`${n} arquivos da fonte trocados pelo que está no pacote (a casca não volta: ela se edita no index.html)`);
}

const modo = process.argv[2] || '';
if (modo === '--desmontar') desmontar();
else if (modo === '' || modo === '--conferir') {
  let fora = 0;
  for (const [f, t] of Object.entries(montar())) {
    const igual = fs.existsSync(path.join(RAIZ, f)) && ler(f) === t;
    if (!igual) fora++;
    if (!modo && !igual) fs.writeFileSync(path.join(RAIZ, f), t);
    console.log(`${igual ? 'igual   ' : modo ? 'DIFERE  ' : 'montado '} ${f}  ${(Buffer.byteLength(t) / 1048576).toFixed(2)} MB`);
  }
  if (modo && fora) { console.error('o pacote não é o que a fonte dá: rode node ferramentas/montar.mjs (ou --desmontar, se a edição foi no pacote)'); process.exit(1); }
} else { console.error('uso: node ferramentas/montar.mjs [--conferir | --desmontar]'); process.exit(2); }
