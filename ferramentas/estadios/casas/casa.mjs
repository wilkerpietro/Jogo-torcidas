/* =========================================================
   A CASA INTEIRA — junta as partes do passo a passo (nucleo.mjs diz a ordem)

   casa(B, spec, ctx, partes): `spec` é a ficha da casa (arredores/<id>.casa_a_casa.json) ou a de um modelo (modelos.mjs):
     contorno, frente, formato (1), cores (2), janelas (3), verde (4), acabamento (5), calcada (6), rua (7)
   `ctx` (a cena): naRua(u, v) e colado(u, v, contorno). `partes`: quais entram (sem dizer, todas as que existem): a folha
   da parte 1 sai só com o formato, em gesso.
   ========================================================= */
import { usar, Malha } from './nucleo.mjs';
import { planejar, desenharFormato, GESSO } from './formato.mjs';
import { coresDaCasa, pintar, ler } from './cores.mjs';
import { abrirVaos, desenharJanelas, janelasInventadas } from './janelas.mjs';
import { desenharVerde, verdeInventado } from './verde.mjs';
import { desenharAcabamento, acabamentoInventado } from './acabamento.mjs';
import { usarMateriais, material, prontas } from './materiais.mjs';
import { sorteador } from './nucleo.mjs';

export const PARTES = [1, 2, 3, 4, 5];
export function iniciar(THREE, pasta) { usar(THREE); usarMateriais(THREE, pasta); }
export function casa(B, spec, ctx, partes = PARTES) { const tem = new Set(partes), pl = planejar(spec), m = spec.frente ? spec.frente[0] : (spec.contorno || [[0, 0]])[0], R = sorteador(m[0], m[1], 2);
  const c = tem.has(2) ? coresDaCasa(spec, pl, R) : Object.assign({}, GESSO); c.lerCor = s => ler(s, c.parede);
  const vaos = tem.has(3) ? abrirVaos(pl, spec, janelasInventadas(spec, pl, R, ctx)) : null; desenharFormato(B, pl, c); if (tem.has(2)) pintar(B, pl, spec, c);
  if (vaos) { const f = desenharJanelas(B, pl, spec, vaos, c, R); if (f.length && typeof console !== 'undefined' && spec.aviso !== false) (pl.avisos = pl.avisos || []).push(...f.map(o => 'sem parede: ' + JSON.stringify(o.j).slice(0, 90))); } if (tem.has(4)) desenharVerde(B, pl, spec.verde ? spec : Object.assign({}, spec, { verde: verdeInventado(spec, R) || [] }), R); if (tem.has(5)) desenharAcabamento(B, pl, spec.acabamento ? spec : Object.assign({}, spec, { acabamento: acabamentoInventado(spec, sorteador(m[0], m[1], 7)) }), R); void ctx; return pl; }
export { prontas };
export function malhaDasCasas(B) { const G = B.grupo(material); G.name = 'casas'; return G; }
export { Malha };
