/* O GRAMADO DE CADA ESTÁDIO (dono, 28/12/2026: "pode pôr o gramado novo nos outros estádios"): [corte, estado, quantas faixas].
   O CORTE foi lido campo a campo no satélite; 'liso' é onde ele não mostra faixa nenhuma (boa parte é grama sintética). Sem leitura (campo em obra, na sombra ou coberto): Arena Joinville, Joaquim
   Portugal, Nabi Abi Chedid, Arena da Baixada, Mangueirão, Vila Capanema e Godofredo Cruz, em que o corte é escolha minha.
   O ESTADO segue o combinado com o dono (arenas e Série A, impecável; B e C, falha leve; menores, castigado), menos onde o satélite mostra outra coisa.
   A ficha pode mandar mais, em `campo.gramado` (o que ela disser vale por cima). */
const T = { atravessado: 'atravessado', longo: 'ao_longo', xadrez: 'xadrez', liso: 'liso' };
const LISTA = {
  arena: 'sul-40 atravessado; castelao atravessado 20; alfredo-jaconi longo; arena-conda longo 6; arena-das-dunas xadrez; joaquim-portugal liso; nabi-abi-chedid atravessado; passo-dareia longo; allianz-parque liso; arena-da-baixada atravessado; arena-do-gremio longo; arena-mrv liso; beira-rio longo; couto-pereira longo; independencia xadrez; maiao xadrez; mangueirao atravessado; maracana longo 14; mineirao longo; morumbi longo; neo-quimica-arena longo 14; nilton-santos liso; arena-pantanal xadrez',
  comum: 'sul-20 longo; bezerrao liso; serejao atravessado 20; alfredo-de-castilho atravessado; almeidao xadrez; arena-joinville atravessado; barao-de-serra-negra xadrez; batistao atravessado; bruno-daniel atravessado; caninde liso; castelao-ma liso; centenario longo; colosso-da-lagoa liso; conselheiro-galvao liso; curuzu atravessado; do-cafe liso; dutrinha longo; frasqueirao atravessado; fumeirao liso; germano-kruger longo; joia-da-princesa xadrez; jonas-duarte atravessado; junco liso; limeirao liso; novelli-junior longo 10; primeiro-de-maio xadrez; raulino-de-oliveira longo 10; santa-cruz atravessado; serrinha xadrez; ulrico-mursa liso; vila-capanema atravessado; willie-davids liso; aflitos longo 10; antonio-accyoly xadrez; arruda xadrez; barradao longo; brinco-de-ouro xadrez; da-ressacada xadrez; heriberto-hulse longo; ilha-do-retiro xadrez; jorge-ismael-de-biasi atravessado; moises-lucarelli liso; oba liso; orlando-scarpelli atravessado; presidente-vargas xadrez; sao-januario xadrez; vila-belmiro longo 11; rei-pele xadrez; romeirao xadrez',
  castigado: 'sul-10 liso; albertao liso; amigao atravessado; anacleto-campanella liso; ary-de-oliveira-e-souza liso; bento-freitas liso; bernardo-rubinger-de-queiroz atravessado; boca-do-lobo liso; carlos-zamith liso; cornelio-de-barros liso; da-colina longo; do-souza liso; etelvino-mendonca liso; frei-epifanio liso; giulite-coutinho atravessado; jayme-cintra longo; lacerdao atravessado; marizao liso; moca-bonita liso; nogueirao liso; zama-maciel liso; zinho-de-oliveira liso; godofredo-cruz liso'
};
const TABELA = Object.fromEntries(Object.entries(LISTA).flatMap(([estado, l]) => l.split('; ').map(x => { const [id, corte, n] = x.split(' '); return ['estadio-' + id, { corte: T[corte], estado, ...(n ? { faixas: +n } : {}) }]; })));
const rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
export function gramadoDe(ficha) {
  const cp = ficha.campo || {}, base = TABELA[String(ficha.id).split('@')[0]]; if (!base && !cp.gramado) return null; const g = { ...base, ...cp.gramado }, m = cp.corMargem || '#4f9353', [r, v, b] = rgb(m), pad = rgb('#4f9353');
  const d = ficha.aneis[0].dentro, estreita = Math.max(d.a - (cp.c || 105) / 2, d.b - (cp.l || 68) / 2) <= 9;   /* (numa margem larga a rala vira um anel marrom) */
  /* a margem: a grama do campo; a rala nos castigados de margem estreita; o verde da ficha onde ele é bem diferente (as fotos do dono); a terra no Nogueirão; onde não é verde (a pista, o piso), fica a da ficha */
  /* (no xadrez, o sol só acende bem as faixas de um sentido: as do outro ganham um pouco mais de brilho na cor) */
  if (g.corte === 'xadrez') { g.forca = g.forca || 1.15; g.brilho = g.brilho || 0.13; }
  if (g.contorno && g.tipoMargem === undefined) g.tipoMargem = 'grama';
  if (g.tipoMargem === undefined) g.tipoMargem = v > r && v >= b ? (Math.hypot(r - pad[0], v - pad[1], b - pad[2]) > 34 ? 'grama' : g.estado === 'castigado' && estreita ? 'rala' : 'grama') : r > 170 && r - b > 60 ? 'terra' : null;
  if (g.tipoMargem === 'grama' && v > r && Math.hypot(r - pad[0], v - pad[1], b - pad[2]) > 34) g.verdeMargem = m;
  if (!g.contorno && cp.pista) g.contorno = cp.pista.dentro, g.tipoMargem = g.tipoMargem || 'grama';
  if (g.bancos === undefined) { const q = (ficha.pecas || []).find(p => /^banco_/.test(p[0]) && Math.abs(p[2]) > 33 && Math.abs(p[2]) < 60); if (q) g.bancos = q[2] < 0 ? 1 : -1; }
  return g;
}
