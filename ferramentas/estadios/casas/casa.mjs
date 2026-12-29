/* =========================================================
   A CASA INTEIRA — junta as partes do passo a passo (nucleo.mjs diz a ordem)

   casa(B, spec, ctx, partes): `spec` é a ficha da casa (arredores/<id>.casa_a_casa.json) ou a de um modelo (modelos.mjs):
     contorno, frente, formato (1), cores (2), janelas (3), verde (4), acabamento (5); desvio e linha_uv (leitura.mjs)
   A calçada (6) e os itens dela (7) são da rua inteira, não da casa: chao.mjs e rua.mjs, na ficha arredores/<id>.chao.json.
   `ctx` (a cena): naRua(u, v) e colado(u, v, contorno). `partes`: quais entram (sem dizer, todas as que existem): a folha
   da parte 1 sai só com o formato, em gesso.
   ========================================================= */
import { usar, Malha, quadro } from './nucleo.mjs';
import { planejar, desenharFormato, GESSO } from './formato.mjs';
import { coresDaCasa, pintar, ler } from './cores.mjs';
import { abrirVaos, desenharJanelas, janelasInventadas } from './janelas.mjs';
import { desenharVerde, verdeInventado } from './verde.mjs';
import { desenharAcabamento, acabamentoInventado } from './acabamento.mjs';
import { usarMateriais, material, prontas, semRelevo } from './materiais.mjs';
import { sorteador } from './nucleo.mjs';

export const PARTES = [1, 2, 3, 4, 5, 6, 7];
export function iniciar(THREE, pasta) { usar(THREE); usarMateriais(THREE, pasta); }
export function casa(B, spec, ctx, partes = PARTES) { const tem = new Set(partes), pl = planejar(spec); naPlanta(spec, pl); const m = spec.frente ? spec.frente[0] : (spec.contorno || [[0, 0]])[0], R = sorteador(m[0], m[1], 2);
  const c = tem.has(2) ? coresDaCasa(spec, pl, R) : Object.assign({}, GESSO); c.lerCor = s => ler(s, c.parede);
  const vaos = tem.has(3) ? abrirVaos(pl, spec, janelasInventadas(spec, pl, R, ctx)) : null; desenharFormato(B, pl, c); if (tem.has(2)) pintar(B, pl, spec, c);
  if (vaos) { const f = desenharJanelas(B, pl, spec, vaos, c, R); if (f.length && typeof console !== 'undefined' && spec.aviso !== false) (pl.avisos = pl.avisos || []).push(...f.map(o => 'sem parede: ' + JSON.stringify(o.j, (k, v) => v && typeof v === 'object' && k && !Array.isArray(v) ? undefined : v).slice(0, 90))); } if (tem.has(4)) desenharVerde(B, pl, spec.verde ? spec : Object.assign({}, spec, { verde: verdeInventado(spec, R) || [] }), R); if (tem.has(5)) desenharAcabamento(B, pl, spec.acabamento ? spec : Object.assign({}, spec, { acabamento: acabamentoInventado(spec, sorteador(m[0], m[1], 7)) }), R); void ctx; return pl; }
/* o desvio da foto e as linhas do muro, do quadro da ficha pra planta da casa (x da ponta esquerda da frente, y pro fundo) */
function naPlanta(spec, pl) { const q = pl.qr || pl.q0 || pl.q, o = pl.o || [0, 0]; /* (a casa girada — `giro` — gira sozinha: o muro, o portão e o jardim ficam na planta, `qs`) */ pl.qs = quadro(q.uv(o[0], -o[1]), q.uv(o[0] + 1, -o[1])); if (spec.desvio && !spec.desvio_planta) spec.desvio_planta = [spec.desvio[0] * q.tx + spec.desvio[1] * q.ty, -(spec.desvio[0] * q.ox + spec.desvio[1] * q.oy)]; if (spec.linha_uv && !spec.linha) spec.linha = spec.linha_uv.map(l => l.map(p => { const [x, d] = q.local(p[0], p[1]); return [x, -d]; })); }
export { prontas, semRelevo };
export function malhaDasCasas(B) { const G = B.grupo(material); G.name = 'casas'; return G; }
export { Malha };
