/* =========================================================
   A CASA INTEIRA — junta as partes do passo a passo (nucleo.mjs diz a ordem)

   casa(B, spec, ctx, partes): `spec` é a ficha da casa (arredores/<id>.casa_a_casa.json) ou a de um modelo (modelos.mjs):
     contorno, frente, formato (1), cores (2), janelas (3), verde (4), acabamento (5), calcada (6), rua (7)
   `ctx` (a cena): naRua(u, v) e colado(u, v, contorno). `partes`: quais entram (sem dizer, todas as que existem): a folha
   da parte 1 sai só com o formato, em gesso.
   ========================================================= */
import { usar, Malha } from './nucleo.mjs';
import { planejar, desenharFormato, GESSO } from './formato.mjs';
import { usarMateriais, material } from './materiais.mjs';

export const PARTES = [1];
export function iniciar(THREE, pasta) { usar(THREE); usarMateriais(THREE, pasta); }
export function casa(B, spec, ctx, partes = PARTES) { const tem = new Set(partes), pl = planejar(spec);
  desenharFormato(B, pl, GESSO); void tem; void ctx; return pl; }
export function malhaDasCasas(B) { const G = B.grupo(material); G.name = 'casas'; return G; }
export { Malha };
