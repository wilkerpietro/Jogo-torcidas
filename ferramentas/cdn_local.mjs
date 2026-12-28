/* Só pros testes: o que a página pede a cdn.jsdelivr.net/npm sai de uma cópia do registro do npm, guardada na pasta temporária da máquina.
   Em 28/12/2026 o jsDelivr passou a responder 403 (desafio do Cloudflare) a metade dos pedidos da nuvem, e a cena de briga, sem o Three.js, não abria: o teste
   falhava sem o jogo ter defeito. Se a cópia não baixar, o pedido segue pro jsDelivr como antes.

     import { cdnLocal } from './cdn_local.mjs';   await cdnLocal(contextoOuPagina);
*/
import { execFileSync } from 'child_process';
import fs from 'fs';
import os from 'os';
import path from 'path';

const PASTA = path.join(os.tmpdir(), 'jogo-cdn'), TIPOS = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.wasm': 'application/wasm' };
const PACOTES = ['three@0.160.0', 'meshoptimizer@0.20.0'], prontos = {};

function baixar(p) {
  if (p in prontos) return prontos[p];
  const fim = path.join(PASTA, p);
  if (fs.existsSync(path.join(fim, 'package.json'))) return (prontos[p] = true);
  let tmp = null;
  try {
    fs.mkdirSync(PASTA, { recursive: true });
    tmp = fs.mkdtempSync(path.join(PASTA, 'baixa-'));
    const tgz = execFileSync('npm', ['pack', '--silent', p, '--pack-destination', tmp], { cwd: tmp, encoding: 'utf8', timeout: 60000, stdio: ['ignore', 'pipe', 'ignore'] }).trim().split('\n').pop();
    execFileSync('tar', ['xzf', path.join(tmp, path.basename(tgz)), '-C', tmp]);
    /* (quatro testes ao mesmo tempo baixam cada um o seu; o primeiro que acaba fica) */
    try { fs.renameSync(path.join(tmp, 'package'), fim); } catch (e) { if (!fs.existsSync(path.join(fim, 'package.json'))) throw e; }
    prontos[p] = true;
  } catch (e) { prontos[p] = false; }
  if (tmp) fs.rmSync(tmp, { recursive: true, force: true });
  return prontos[p];
}

export async function cdnLocal(alvo) {
  PACOTES.forEach(baixar);
  await alvo.route(/^https:\/\/cdn\.jsdelivr\.net\/npm\//, r => {
    const f = path.join(PASTA, decodeURIComponent(new URL(r.request().url()).pathname).slice('/npm/'.length));
    if (!f.startsWith(PASTA + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) return r.continue();
    return r.fulfill({ body: fs.readFileSync(f), contentType: TIPOS[path.extname(f)] || 'application/octet-stream', headers: { 'access-control-allow-origin': '*' } });
  });
}
