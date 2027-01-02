/* FORTALEZA NO MAPA ÚNICO (etapa 1): a planta 9 × 9, as sedes no nível de cada torcida, os bares de hoje e as saídas.
   u: leste, v: norte (o mar), em metros, com o meio da cidade em 0,0. Quarteirão (i, j): i da esquerda pra direita, j de baixo pra cima.
   Letras: O orla, N nobre, C comércio do centro, T praça do centro, P praça, V e M estádio, F favela, A bairro, G galpão, Q campinho */
import * as V from './volta_fortaleza.mjs';   /* (quem gera a volta também lê este arquivo: por isso o `* as`) */
const t = (cor, cor2, cor3, sigla, nome, clubeSigla) => ({ cor, cor2, cor3, sigla, nome, clubeCor: cor, clubeCor2: cor3, clubeSigla });
export default {
  id: 'fortaleza', nome: 'Fortaleza', n: 9,
  plano: ['FFOOOOOOO', 'VVCCPNNNN', 'VVPCCTNNN', 'FACCCCNNA', 'AAACCCAAA', 'AAQAAAAQA', 'AAAAAAMMM', 'AGAAQAMMM', 'AAAAAAMMM'],
  bairros: [['Pirambu', 0, 1, 8, 8], ['Mucuripe', 7, 8, 8, 8], ['Meireles', 2, 6, 8, 8], ['Benfica', 0, 1, 5, 7], ['Centro', 2, 5, 4, 7], ['Aldeota', 6, 8, 5, 7], ['Parangaba', 0, 2, 2, 4], ['Montese', 3, 5, 2, 3], ['Messejana', 6, 8, 3, 4], ['Mondubim', 0, 2, 0, 1], ['Itaperi', 3, 5, 0, 1], ['Castelão', 6, 8, 0, 2]],
  sedes: [
    { id: 'alianca', q: [8, 5], nivel: 0, t: t('#1b1c1f', '#f2f2ee', '#1b1c1f', 'ALI', 'ALIANÇA', 'CSC') }, { id: 'cearamor', q: [8, 7], nivel: 4, t: t('#1b1c1f', '#f2f2ee', '#8c8f94', 'TOC', 'CEARAMOR', 'CSC') }, { id: 'mofi', q: [8, 3], nivel: 2, t: t('#1b1c1f', '#f2f2ee', '#1b1c1f', 'MOFI', 'MOFI', 'CSC') },
    { id: 'falange-coral', q: [5, 0], nivel: 0, t: t('#7a1f24', '#1b1c1f', '#f2f2ee', 'FC', 'FALANGE CORAL', 'FAC') }, { id: 'jovem-do-floresta', q: [2, 7], nivel: 0, t: t('#1e7a46', '#f2f2ee', '#1e7a46', 'JF', 'JOVEM DO FLORESTA', 'FLO') },
    { id: 'jgt', q: [0, 2], nivel: 2, t: t('#1d4f9c', '#b3261e', '#f2f2ee', 'JGT', 'JOVEM GARRA TRICOLOR', 'FEC') }, { id: 'tuf', q: [0, 0], nivel: 4, t: t('#1d4f9c', '#f2f2ee', '#b3261e', 'TUF', 'LEÕES DA TUF', 'FEC') }],
  /* o que cada torcida já tem no bairro: uma casa some e o ponto aparece (ferramentas/mapa_brasil/patrimonio_no_mapa.mjs) */
  pontos: [{ de: 'cearamor', tipo: 'bar', nivel: 1, q: [7, 4], raio: 1 }, { de: 'tuf', tipo: 'bar', nivel: 1, q: [2, 1], raio: 1 }, { de: 'jgt', tipo: 'bar', nivel: 1, q: [1, 4], raio: 1 }, { de: 'mofi', tipo: 'bar', nivel: 1, q: [5, 2], raio: 1 }],
  estadios: [{ id: 'castelao', nome: 'Castelão', letra: 'M', q: [7, 1], a: 74, b: 61, entradas: [0, 1, 6], visitante: [176, 223] }, { id: 'pv', nome: 'Presidente Vargas', letra: 'V', q: [.5, 6.5], a: 47, b: 40, entradas: [0, 1, 2], visitante: [-16, 16] }],
  /* as barracas, as grades e o policiamento em volta de cada estádio (ferramentas/mapa_brasil/volta_dos_estadios.mjs) */
  volta: V.default, grades: V.GRADES || {},
  /* (`visitante`: o lugar dela na arquibancada, em graus, como na ficha do estádio) */
  /* (`entradas`: quais das marcadas nos arredores valem: duas do mandante e a do visitante) */
  /* as ruas duplicadas: nível 4 tem duas (nível 5, quatro; 2 e 3, uma). São as rodovias atravessando a cidade: `ns` de norte a sul, `lo` de leste a oeste; o número é a rua entre o quarteirão k − 1 e o k */
  avenidas: { ns: [5], lo: [5] },
  /* as rodovias: pra onde vai, de que lado sai e em que rua (k) */
  saidas: [{ lado: 'O', k: 5, nome: 'SOBRAL' }, { lado: 'L', k: 5, nome: 'MOSSORÓ' }, { lado: 'S', k: 5, nome: 'IGUATU' }],
  /* o jogo do dia, pra teste (o calendário entra na etapa 2): quem joga em cada estádio e a torcida que vai */
  jogos: { castelao: { nome: 'Fortaleza x Sport', casa: ['leoes_da_tuf', 'jovem_garra_tricolor'], fora: 'jovem_sport' }, pv: { nome: 'Ferroviário x Sport', casa: ['falange_coral', 'falange_coral'], fora: 'jovem_sport' } },
  /* (`nasce`: a partir do meio da frente da sede) */
  jogador: { torcida: 'tuf', nasce: [5, -1.8] }
};
