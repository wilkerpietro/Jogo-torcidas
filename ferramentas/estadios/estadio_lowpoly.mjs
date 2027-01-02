/* =========================================================
   O GERADOR DE ESTÁDIOS LOW-POLY (14/11/2026)

   O dono: "Quero que cada estádio do jogo tenha esse nível de detalhismo e
   as cenas ocorram em um 3d lowpoly inspirado nesse projeto de criar
   estádios pro Football Manager [...] As cenas continuam ocorrendo vistas
   de cima, mas agora não mais numa imagem e sim nesses estádios lowpoly."

   Cada estádio é uma FICHA (fichas.mjs) em metros, no quadro do gramado:
   u ao longo do comprimento do campo (direita da imagem), v atravessado
   (pra cima da imagem), ângulos em graus a partir de +u, no sentido
   anti-horário (0 = atrás do gol da direita, 90 = lateral de cima, 180 =
   atrás do gol da esquerda, 270 = lateral de baixo). `norte` diz pra onde
   fica o norte nesse quadro (pro sol e pras fotos de conferência).

   A arquibancada é um ANEL entre dois contornos (retângulo de canto
   redondo ou elipse), cortado em TRECHOS por ângulo: cada trecho é
   arquibancada (com cor, mosaico, letreiro nas cadeiras e cobertura),
   passagem (chão de concreto, por onde se anda de um setor a outro) ou
   vazio. Vários anéis fazem os lances (inferior, superior).

   Sai daqui: a malha (three.js) pra ser fotografada de cima, a conta de
   onde se anda (a máscara da cena) e os marcadores do jogo (setores,
   grades, túneis, postos da PM, onde a faixa estende).
   ========================================================= */
const RAD = Math.PI / 180;
const CONCRETO = '#b4b2a9', CONCRETO_ESC = '#8d8b84';

/* O CONTORNO MEDIDO PONTO A PONTO (`forma: 'raios'`; dono, 15/11/2026, o Mineirão: "observe detalhadamente a imagem do mapa
   pra planta da arquibancada vista de cima ser extremamente fiel ao mapa"): `raios` é a lista dos raios, em metros, medidos
   do meio do campo em ângulos iguais a partir de 0 (120 raios = um a cada 3 graus); entre dois, interpola. `a` e `b` (o raio em
   0 e em 90 graus, mais ou menos) só servem pras câmeras de conferência. Conta como contorno curvo, como a elipse: as
   colunas saem do meio do campo (nada de `reto` nem de `normal`). */
const curva = c => c.forma === 'elipse' || c.forma === 'raios';
/* o raio do contorno na direção `ang` (graus) */
export function raioDe(ang, c) {
  if (c.forma === 'raios') { const n = c.raios.length, p = (((ang % 360) + 360) % 360) / 360 * n, i = Math.floor(p), f = p - i;
    return c.raios[i % n] * (1 - f) + c.raios[(i + 1) % n] * f; }
  const dx = Math.cos(ang * RAD), dy = Math.sin(ang * RAD);
  if (c.forma === 'elipse') {
    /* a elipse pode estar FORA DO CENTRO (`cu`, `cv`): é o que faz a arquibancada mais funda de um lado que do outro (o Arruda) */
    if (c.cu || c.cv) { const cu = c.cu || 0, cv = c.cv || 0, A = dx * dx / (c.a * c.a) + dy * dy / (c.b * c.b), B = -2 * (dx * cu / (c.a * c.a) + dy * cv / (c.b * c.b)), C = cu * cu / (c.a * c.a) + cv * cv / (c.b * c.b) - 1;
      return (-B + Math.sqrt(Math.max(0, B * B - 4 * A * C))) / (2 * A); }
    return c.a * c.b / Math.hypot(c.b * dx, c.a * dy);
  }
  const ax = Math.abs(dx), ay = Math.abs(dy), r = Math.min(c.r || 0, c.a, c.b);
  if (ax > 1e-9) { const t = c.a / ax; if (t * ay <= c.b - r + 1e-9) return t; }
  if (ay > 1e-9) { const t = c.b / ay; if (t * ax <= c.a - r + 1e-9) return t; }
  /* CANTO CHANFRADO (`chanfro: true`; o Raulino de Oliveira, que é um octógono): o canto é uma reta de (a, b - r) a (a - r, b),
     no lugar do quarto de círculo */
  if (c.chanfro) return (c.a + c.b - r) / (ax + ay);
  const cx = c.a - r, cy = c.b - r, dc = ax * cx + ay * cy, cc = cx * cx + cy * cy - r * r;
  return dc + Math.sqrt(Math.max(0, dc * dc - cc));
}
const ponto = (ang, raio) => [Math.cos(ang * RAD) * raio, Math.sin(ang * RAD) * raio];
/* ANEL RETO (`reto: true` no anel de canto redondo): o ponto do contorno não é
   medido pelo raio e sim pelo LADO — nas retas a cadeira de trás fica bem
   atrás da cadeira da frente, e o corredor sai perpendicular ao campo, como
   nos estádios retangulares; só no canto ele abre em leque. */
function paramDe(ang, c) {
  const r = raioDe(ang, c), x = Math.cos(ang * RAD) * r, y = Math.sin(ang * RAD) * r, rr = Math.min(c.r || 0, c.a, c.b), ex = c.a - rr, ey = c.b - rr;
  const ax = Math.abs(x), ay = Math.abs(y), sx = x < 0 ? -1 : 1, sy = y < 0 ? -1 : 1;
  if (ax <= ex + 1e-6) return { tipo: 'h', sy, t: ex ? x / ex : 0 };
  if (ay <= ey + 1e-6) return { tipo: 'v', sx, t: ey ? y / ey : 0 };
  /* (no chanfro, `phi` é a fração do caminho pela reta do canto, de 0 a 90 graus) */
  if (c.chanfro) return { tipo: 'c', sx, sy, phi: Math.max(0, Math.min(1, rr ? (ay - ey) / rr : 0)) * Math.PI / 2 };
  return { tipo: 'c', sx, sy, phi: Math.atan2(ay - ey, ax - ex) };
}
function pontoPor(pm, c) {
  const rr = Math.min(c.r || 0, c.a, c.b), ex = c.a - rr, ey = c.b - rr;
  if (pm.tipo === 'h') return [pm.t * ex, pm.sy * c.b];
  if (pm.tipo === 'v') return [pm.sx * c.a, pm.t * ey];
  if (c.chanfro) { const f = pm.phi / (Math.PI / 2); return [pm.sx * (ex + rr * (1 - f)), pm.sy * (ey + rr * f)]; }
  return [pm.sx * (ex + rr * Math.cos(pm.phi)), pm.sy * (ey + rr * Math.sin(pm.phi))];
}
const mod360 = a => ((a % 360) + 360) % 360;
const dentroDoArco = (ang, de, ate) => { const a = mod360(ang - de); return a <= mod360(ate - de) || (ate - de) >= 360; };
function semente(n) { let s = n >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

/* =========================================================
   O LANCE DE ARQUIBANCADA, CADEIRA POR CADEIRA (dono, 14/11/2026, com as
   fotos do Castelão: "adicione mais realismo colocando assentos nas
   arquibancadas, escadaria entre lance de arquibancadas, pequeno corredor
   vazio entre arquibancada e alambrado, vomitório que dá acesso ao
   corredor [...] que também pode ser por lá a briga").

   De dentro pra fora, cada lance tem: o ALAMBRADO (o corrimão de ferro), o
   CORREDOR vazio da frente (2,4 m, plano), e as FILEIRAS subindo, uma
   cadeira a cada 0,75 m e uma fileira a cada 0,9 m. De tantos em tantos
   metros desce uma ESCADA; e em escadas alternadas abre um VOMITÓRIO: a
   boca escura que sai de baixo da arquibancada e dá no corredor.
   ========================================================= */
const PASSO_FILEIRA = 0.9, LARG_CADEIRA = 0.75, FRENTE = 2.4;
const def = (...vs) => vs.find(v => v !== undefined);
function medidasDe(ficha, anel, t, arco, prof) {
  const frente = def(t.corredorFrente, anel.corredorFrente, ficha.corredorFrente, prof >= 7 ? FRENTE : 0);
  const n = Math.max(3, Math.ceil(arco / (t.celula || anel.celula || ficha.celula || LARG_CADEIRA)));
  /* (`corredorFundo: m` — o Presidente Vargas, 23/12/2026, pelo satélite de 7,5 cm: atrás da última fileira corre um corredor
     plano de uns 1,4 m até o muro da grade. Sem ele, a última fileira encosta no muro, como sempre foi) */
  const fundoC = def(t.corredorFundo, anel.corredorFundo, 0);
  /* (`nFileiras`: o número de fileiras fixo — pra dois trechos vizinhos de fundura diferente casarem fileira com fileira) */
  const N = t.nFileiras || anel.nFileiras || Math.max(2, Math.round((prof - frente - fundoC) / (t.passoFileira || anel.passoFileira || ficha.passoFileira || PASSO_FILEIRA)));
  const larguraCel = arco / n, passo = (prof - frente - fundoC) / N, fc = Math.min(0.6, frente / prof), fb = fundoC ? Math.min(0.3, fundoC / prof) : 0;
  /* ONDE CAI CADA FILEIRA (`fK(k)`: a fração da fundura em que começa a fileira `k`). Por padrão, as fileiras dividem por igual
     a fundura entre o corredor da frente e o fundo. `quebraFileiras: { n, passo }` (o Presidente Vargas, 23/12/2026: no
     satélite as 15 fileiras de baixo têm 0,80 m de piso e as 8 de cima, 0,72 m — a parte de cima é mais em pé): as `n`
     primeiras têm `passo` metros cada, e as outras dividem o resto. A altura continua subindo o mesmo tanto por fileira. */
  const qbF = def(t.quebraFileiras, anel.quebraFileiras, null);
  let fK = k => fc + (1 - fc) * k / N;
  /* (com essas duas, as frações saem da fundura DE VERDADE da coluna — `ajustarFundura`, chamada pelo colunasDe —, e não da
     medida do centro do campo, que num lance reto fora do eixo é maior: os ferros saíam em alturas diferentes de um pedaço
     pro outro da mesma lateral) */
  const montarFK = pv => { const fcv = Math.min(0.6, frente / pv), fbv = fundoC ? Math.min(0.3, fundoC / pv) : 0, zona = 1 - fcv - fbv,
      nb = qbF ? Math.max(1, Math.min(N - 1, qbF.n)) : N, fbx = qbF ? Math.min(0.95, qbF.passo * nb / pv / zona) : 1;
    return [fcv, fbv, k => k <= nb ? fcv + zona * fbx * k / nb : fcv + zona * (fbx + (1 - fbx) * (k - nb) / (N - nb))]; };
  if (qbF || fb) fK = montarFK(prof)[2];
  const corr = t.corredor === 0 ? 0 : Math.max(6, Math.round((t.corredor || 16) / larguraCel));
  /* (`larguraEscada`, 1,3 m: a largura da escada na beira de dentro — nos cantos de raio curto, de célula fina, ela tem de ser
     menor, que as células se abrem em leque pra trás; o Presidente Vargas, 22/12/2026) */
  const esc = Math.max(1, Math.round(def(t.larguraEscada, anel.larguraEscada, 1.3) / larguraCel));
  /* os vomitórios: em escadas alternadas; sem escada, de 30 em 30 m */
  const vs = def(t.vomitorios, anel.vomitorios, ficha.vomitorios, {});
  const vomCentros = [], vomMeia = Math.max(1, ((vs && vs.larg) || 3.8) / larguraCel / 2), vomRows = (vs && vs.fileiras) || Math.max(2, Math.round(((vs && vs.fundo) || 3.8) / passo));
  /* (`vomitorios.modulos`: os módulos do Beira-Rio, montados mais abaixo — sem as bocas de sempre) */
  const md = vs && vs.modulos && frente > 0 && N >= 6 ? vs.modulos : null;
  if (!md && vs !== false && frente > 0 && N >= 6) {
    const margem = vomMeia + 3;
    /* `em`: as bocas em lugares certos do trecho (fração do comprimento; 0 e 1 dão meia boca na divisa, que fecha com a do vizinho) */
    if (vs.em) vs.em.forEach(f => vomCentros.push(Math.max(0, Math.min(1, f)) * n));
    else if (corr) { const cada = vs.cada || 2; for (let j = 1; j * corr < n; j++) { const c = j * corr + esc / 2; if (j % cada === cada - 1 && c > margem && c < n - margem) vomCentros.push(c); }
      if (!vomCentros.length) { const j = Math.max(1, Math.round(n / corr / 2)), c = j * corr + esc / 2; if (c > margem && c < n - margem) vomCentros.push(c); } }
    else { const d = Math.max(8, Math.round((vs.dist || 30) / larguraCel)); for (let c = d / 2; c < n - margem; c += d) if (c > margem) vomCentros.push(c); }
  }
  const naBoca = i => vomCentros.some(c => Math.abs(i + 0.5 - c) <= vomMeia);
  /* A BOCA EM Y (o Presidente Vargas; dono, 17/11/2026: "o vomitório tem escadas que acessam a parte de cima e de baixo em Y"):
     com `vomitorios.emY`, a caixa da boca ganha um PATAMAR de cada lado (`asa` metros, na altura do alto dela); a escada do
     meio só existe da boca pra BAIXO, e pra CIMA sobem duas, uma na ponta de cada patamar. */
  const emY = !!(vs && vs.emY), asa = emY ? Math.max(esc + 1, Math.round((vs.asa || 3) / larguraCel)) : 0;
  const distBoca = i => Math.min(...vomCentros.map(c => Math.abs(i + 0.5 - c)));
  const naAsa = i => emY && vomCentros.length > 0 && distBoca(i) > vomMeia && distBoca(i) <= vomMeia + asa;
  /* a boca pode abrir no MEIO do lance (`vomitorios.f`, fração da fundura; 0 = na frente, dando no corredor) */
  /* A CAIXA DA BOCA NO ALTO DO LANCE (o Maracanã; dono, 23/12/2026, com as fotos de dentro IMG_3807 e IMG_3808: no lance de
     baixo, cada escada sobe da frente até uma caixa de concreto nas últimas fileiras, com a boca escura virada pro campo, logo
     debaixo da faixa do lance de cima): `vomitorios.caixa: { boca, verga, laje, avanco, parapeito, corParede, corBeira,
     corPiso, corLaje, semCorrimao }` — a vala com as paredes dos lados, como a do Y com patamares, mas com `verga` a parede
     dos lados sobe em rampa da fileira da frente da caixa até o alto dela (o piso + `boca` + `verga`), a boca escura tem
     `boca` metros e, em cima da verga, a laje da caixa sai `avanco` m pra frente e entra `laje` m pra trás. Com ela, `f` vai
     até 0,95: a caixa pode ficar nas últimas fileiras (nunca passa do fundo). */
  const cx = !md && vs && vs.caixa && !vs.patamares ? vs.caixa : null;
  const vomK0 = cx ? Math.max(0, Math.min(N - vomRows, Math.round(Math.max(0, Math.min(0.95, vs.f || 0)) * N)))
                   : Math.round(Math.max(0, Math.min(0.8, (vs && vs.f) || 0)) * N);
  /* AS ESCADAS NOS LUGARES MEDIDOS (o Castelão; dono, 22/12/2026, com os prints de dentro: "Corrija os lances de arquibancada
     com as escadas entre os lances pra ficar batendo com os prints internos"): com `escadasEm: [ângulos]` no trecho ou no anel,
     cada escada sai na coluna desse ângulo (na beira de dentro), em vez de a cada `corredor` metros; com vomitório ligado, toda
     escada dessas tem a sua boca */
  /* (`vomitorios.nasEscadas: [índices]`: a boca só nessas escadas, contadas de 0 na ordem dos ângulos do trecho — o Presidente
     Vargas, 22/12/2026: no satélite as bocas não caem em escadas alternadas certinhas; sem ela, a cada `cada` escadas) */
  let escCels = null;
  /* O Y COM OS PATAMARES ATRÁS DA BOCA (o Presidente Vargas; dono, 23/12/2026: "foque em aperfeiçoar a arquibancada desse
     estádio", medido no satélite de 7,5 cm/px): com `vomitorios.patamares`, a boca é uma VALA aberta no meio das cadeiras —
     o piso dela no nível da fileira da frente, as paredes subindo com os degraus dos lados e, no fundo, a boca escura do túnel
     debaixo da caixa —, com uma aba de concreto em volta; da frente da vala desce até o corredor uma escada estreita. ATRÁS
     da caixa (`depois` fileiras), os dois PATAMARES terracota, de `larg` m cada, com o vão de `vao` m no meio; e de cima deles
     sobem as duas escadas estreitas, a `sobe` m do meio, até o alto. O mesmo Y existe SEM boca (`semBoca: [índices]` das
     escadas do trecho, ou `true` com `em`): a escada larga do meio sobe da frente até os patamares. As outras escadas do
     trecho (`retas`) vão retas da frente ao alto. Tudo em metros, medido na largura da célula na fileira (nos cantos, as
     células abrem em leque). Sem `patamares`, o Y de sempre (`emY`, o do Castelão). */
  const pt = emY && vs.patamares ? vs.patamares : null, ysSem = [], retas = [];
  if (pt && vs.semBoca === true) { ysSem.push(...vomCentros); vomCentros.length = 0; }
  const kV1 = vomK0 + vomRows, kP0 = pt ? kV1 + (pt.depois == null ? 1 : pt.depois) : 0, kP1 = pt ? kP0 + (pt.fileiras || 2) : 0;
  let celK = () => larguraCel;
  const tipoY = (i, k) => {
    if (!pt || k == null) return null;
    const meiaVala = vomMeia * larguraCel, aba = pt.aba == null ? 1 : pt.aba;
    const comum = dm => { if (k >= kP0 && k < kP1) { if (dm <= pt.vao / 2) return 'escada';
        if (dm <= pt.vao / 2 + pt.larg) return k === kP0 && dm > pt.vao / 2 + pt.larg - (pt.chanfro || 0) ? null : 'patamar'; }
      if (k >= kP1 && Math.abs(dm - pt.sobe) <= pt.largSobe / 2) return 'escada'; return null; };
    for (const c of vomCentros) { const dc = Math.abs(i + 0.5 - c), dm = dc * celK(k);
      if (k >= vomK0 && k < kV1) { if (dc <= vomMeia) return 'vala'; if (dm <= meiaVala + aba) return 'aba'; }
      else if (k === vomK0 - 1 || (k >= kV1 && k < kP0)) { if (dm <= meiaVala + aba) return 'aba'; }
      else if (k < vomK0 - 1) { if (dm <= pt.desceBoca / 2) return 'escada'; }
      const r = comum(dm); if (r) return r; }
    for (const c of ysSem) { const dm = Math.abs(i + 0.5 - c) * celK(k);
      if (k < kP0 && dm <= pt.desce / 2) return 'escada';
      const r = comum(dm); if (r) return r; }
    for (const c of retas) if (Math.abs(i + 0.5 - c) * celK(k) <= pt.reta / 2) return 'escada';
    return null; };
  /* (os corrimãos do meio de cada escada do Y: [coluna do meio na fileira k, primeira fileira, depois da última]) */
  const corrimaos = () => { if (!pt) return []; const L = [];
    for (const c of vomCentros) { L.push([() => c, 0, vomK0 - 1]); for (const sg of [-1, 1]) L.push([k => c + sg * pt.sobe / celK(k), kP1, N]); }
    for (const c of ysSem) { L.push([() => c, 0, kP0]); for (const sg of [-1, 1]) L.push([k => c + sg * pt.sobe / celK(k), kP1, N]); }
    for (const c of retas) L.push([() => c, 0, N]);
    return L; };
  /* OS MÓDULOS DO BEIRA-RIO (dono, 23/12/2026, com a foto IMG_3805, a de cima do estádio vazio: "no Beira Rio funciona dessa
     forma os corredores entre a arquibancada"; e a planta dos setores, em que a divisa de cada bloco dá um DENTE no meio do
     lance): com `vomitorios.modulos`, o lance é uma fila de módulos iguais, um a cada `passo` m (medidos no meio do lance).
     Cada módulo tem o PATAMAR — o corredor de través, de `patamar` fileiras, que começa na fileira `f`·N e vai de uma escada
     de subida à outra — e, colada nele, a CAIXA da boca (a vala com as paredes claras e a boca escura do túnel virada pro
     campo): atrás do patamar (`lado: 'atras'`, o lance de baixo) ou na frente, da beira do lance até ele (`'frente'`, o de
     cima). Do patamar pro alto sobem DUAS escadas, a `sobe` m do meio; e, com `desce`, da frente até ele vêm outras duas,
     mais juntas, a `desce` m do meio, rentes à caixa. Por isso, vistas de cima, as escadas de baixo e as de cima não se
     encontram. `entre: [ângulos]`: uma caixa a mais na frente do lance, no vão entre os dois módulos mais perto de cada
     ângulo (a do lugar dos cadeirantes); `corrido: [[de, ate]]`: ali o patamar corre direto, de um módulo ao outro (a parte
     das cadeiras do lado oeste). Medidas em metros, na largura de célula da fileira do patamar no meio do módulo. */
  let marcas = null;
  const tipoM = (i, k) => { if (!marcas || k == null || i < 0 || i >= n) return null;
    for (const m of marcas[i]) if (k >= m[0] && k < m[1]) return m[2]; return null; };
  const pocoEm = (i, k) => { if (!marcas || i < 0 || i >= n) return null;
    for (const m of marcas[i]) if (k >= m[0] && k < m[1]) return m[3] || null; return null; };
  function montarModulos(pos, angs, angEm, fK2) {
    marcas = Array.from({ length: n }, () => []); const pocos = [];
    const kL0 = Math.max(1, Math.min(N - 3, Math.round(Math.max(0, Math.min(0.9, vs.f == null ? 0.45 : vs.f)) * N))), kL1 = Math.min(N - 1, kL0 + (md.patamar || 2));
    const frenteDele = md.lado === 'frente';
    /* (a largura da célula na coluna `c`, na fileira `k`) */
    const cel = (c, k) => { const f = fK2(k + 0.5), a = pos(angEm(c - 0.5), f), b = pos(angEm(c + 0.5), f); return Math.max(0.05, Math.hypot(b[0] - a[0], b[1] - a[1])); };
    /* os meios dos módulos, por igual no comprimento do lance medido na fileira do patamar */
    const fm = fK2(kL0 + 0.5), L = [0]; let q0 = pos(angs[0], fm);
    for (let i = 1; i <= n; i++) { const q = pos(angs[i], fm); L.push(L[i - 1] + Math.hypot(q[0] - q0[0], q[1] - q0[1])); q0 = q; }
    const M = Math.max(1, Math.round(L[n] / (md.passo || 24))), sp = L[n] / M;
    const colDe = s => { let i = 0; while (i < n - 1 && L[i + 1] < s) i++; return i + (s - L[i]) / ((L[i + 1] - L[i]) || 1); };
    const marca = (i0, i1, k0, k1, tipo, p) => { for (let i = Math.max(0, i0); i < Math.min(n, i1); i++) marcas[i].push([k0, k1, tipo, p]); };
    const larg = (vs && vs.larg) || 3.6, aba = md.aba == null ? 0.3 : md.aba, le0 = md.largEscada || def(t.larguraEscada, anel.larguraEscada, 1.3);
    /* (a caixa: a vala de `meia` colunas de cada lado do meio `ci`, nas fileiras [k0, k1), e a aba de concreto em volta) */
    const caixa = (ci, w, k0, k1) => { const meia = Math.max(1, Math.round(larg / w / 2)), ab = aba > 0 ? Math.max(1, Math.round(aba / w)) : 0, p = { c: ci, k0, k1, i0: ci - meia, i1: ci + meia, degraus: k0 === 0 };
      pocos.push(p); marca(p.i0, p.i1, k0, k1, 'vala', p); if (ab) { marca(p.i0 - ab, p.i0, k0, k1, 'aba'); marca(p.i1, p.i1 + ab, k0, k1, 'aba'); } };
    const kv = frenteDele ? [Math.max(0, kL0 - vomRows), kL0] : [kL1, Math.min(N, kL1 + vomRows)];
    const centros = [];
    for (let j = 0; j < M; j++) {
      const ci = Math.round(colDe((j + 0.5 + (md.desloc || 0)) * sp)), w = cel(ci, kL0), le = Math.max(1, Math.round(le0 / w));
      centros.push(ci); vomCentros.push(ci); caixa(ci, w, kv[0], kv[1]);
      /* (cada par de escadas, espelhado em volta do meio: a da esquerda nas colunas [a, b), a da direita em [2ci − b, 2ci − a)) */
      const par = (d, k0, k1) => { const a = Math.round(ci - d / w - le / 2), b = a + le; marca(a, b, k0, k1, 'escada'); marca(2 * ci - b, 2 * ci - a, k0, k1, 'escada'); return [a, 2 * ci - a]; };
      const [pa, pb] = par(md.sobe, kL1, N);
      marca(pa, pb, kL0, kL1, 'escada');
      if (md.desce != null) par(md.desce, 0, kL0);
    }
    for (const ang of (md.entre || [])) { let melhor = null;
      for (let j = 0; j + 1 < centros.length; j++) { const cm = (centros[j] + centros[j + 1]) / 2, d = Math.abs(((angEm(cm) - ang + 540) % 360) - 180); if (!melhor || d < melhor.d) melhor = { d, cm }; }
      if (melhor) { const ci = Math.round(melhor.cm); caixa(ci, cel(ci, 0), 0, md.entreAte ? Math.round(md.entreAte * N) : kL0); } }
    for (const [de, ate] of (md.corrido || [])) for (let i = 0; i < n; i++) { const a = (angs[i] + angs[i + 1]) / 2; if (dentroDoArco(a, de, ate)) marcas[i].push([kL0, kL1, 'escada']); }
    this.pocos = pocos; this.vomK0 = kv[0]; this.vomRows = kv[1] - kv[0]; this.kL0 = kL0; this.kL1 = kL1;
  }
  const usarEscadas = cels => { escCels = cels; vomCentros.length = 0;
    if (vs !== false && frente > 0 && N >= 6) { const cada = (vs && vs.cada) || 1, quais = vs && vs.nasEscadas;
      cels.forEach((c, j) => { if (quais ? quais.includes(j) : j % cada === cada - 1) vomCentros.push(c + esc / 2); }); }
    if (pt) { ysSem.length = 0; retas.length = 0; const sem = Array.isArray(vs.semBoca) ? vs.semBoca : [];
      cels.forEach((c, j) => { const m = c + esc / 2; if (!vomCentros.includes(m)) (sem.includes(j) ? ysSem : retas).push(m); }); } };
  return { n, N, usarEscadas, Nold: t.fileiras || anel.fileiras || 14, prof, arco, frente, fc, fb, fK, passo, larguraCel, corr, esc, vomCentros, vomMeia, vomRows,
    ajustarFundura: (qbF || fb) ? function (pv) { const [a, b, f] = montarFK(pv); this.fc = a; this.fb = b; this.fK = f; } : null,
    pt: md || pt, caixa: cx, tipoY: md ? tipoM : tipoY,
    /* (`vomitorios.angulos: [ângulos]`: as bocas nesses ângulos, e não nas escadas — o lance de cima do Maracanã, 23/12/2026:
       na foto IMG_3807 as caixas das bocas ficam no meio dos blocos, entre duas escadas, um bloco sim e outro não; o
       colunasDe põe cada uma na coluna do ângulo, depois das escadas) */
    vomAngulos: !md && !pt && vs && vs.angulos ? vs.angulos : null, corrimaos: md ? () => [] : corrimaos, kP0, kP1, pocoEm: md ? pocoEm : null, montarModulos: md ? montarModulos : null, definirCel: fn => { const m = new Map(); celK = k => { let w = m.get(k); if (w == null) { w = fn(k); m.set(k, w); } return w; }; },
    corEscadaEm: md ? null : pt ? (i, k) => tipoY(i, k) === 'patamar' ? (pt.cor || '#c8643c') : null : null,
    semAssento: md ? (i, k) => tipoM(i, k) === 'aba' : pt ? (i, k) => tipoY(i, k) === 'aba' : null,
    /* a cor do fundo da boca e do parapeito em cima dela (`vomitorios.cor`, `vomitorios.corParapeito`: as bocas vermelhas do Mineirão) */
    vomCor: (vs && vs.cor) || '#232427', vomParapeito: (vs && vs.corParapeito) || '#dddbd2',
    /* (`vomitorios.placa`: a cor da placa no parapeito em cima da boca — a placa verde de saída do Castelão, 22/12/2026) */
    placa: (vs && vs.placa) || null, corPatamar: (vs && vs.corPatamar) || null, naPlaca: i => vomCentros.some(c => Math.abs(i + 0.5 - c) <= Math.max(0.5, 1.1 / larguraCel)),
    escada: (i, k) => { if (md) return tipoM(i, k) === 'escada'; if (pt) { const ty = tipoY(i, k); return ty === 'escada' || ty === 'patamar'; }
      const base = escCels ? escCels.some(c => i >= c && i < c + esc) : (!!t.escadaNaBorda && i < esc) || (!!corr && i > 0 && (i % corr) < esc);
      if (!emY || k == null || !vomCentros.length || k < vomK0 + vomRows) return base;
      const d = distBoca(i); return d <= vomMeia + asa ? d > vomMeia + asa - esc : base; },
    naPlataforma: (i, k) => !md && !pt && naAsa(i) && k >= vomK0 && k < vomK0 + vomRows,
    vomK0, noVomitorio: md ? (i, k) => tipoM(i, k) === 'vala' : (i, k) => k >= vomK0 && k < vomK0 + vomRows && naBoca(i), sobreVomitorio: (i, k) => !md && !pt && k === vomK0 + vomRows && naBoca(i) };
}
/* O CORTE RETO NA PONTA DO TRECHO (o Castelão; dono, 18/11/2026, com o mapa dos setores: "os vãos da superior da lateral sul
   não estão alinhados com os inferiores" — o vão é uma faixa reta, perpendicular à lateral, e não segue o raio do centro):
   `corteDe: u` / `corteAte: u` no trecho — a ponta dele é a reta u = constante (em metros, no quadro do gramado), em todas as
   fileiras. Cada fileira é reesticada entre o ponto em que ela cruza a reta e a outra ponta; o `de`/`ate` do trecho vira só o
   ângulo de referência (onde a reta passa, mais ou menos no meio da fundura). */
const temCorte = t => t.corteDe != null || t.corteAte != null;
const memoCorte = new Map();
function raizCorte(pos0, chave, borda, U, f) {
  const k = chave + '|' + borda + '|' + U + '|' + f.toFixed(4); const m = memoCorte.get(k); if (m != null) return m;
  let lo = borda - 45, hi = borda + 45; const g = a => pos0(a, f)[0] - U; let glo = g(lo);
  let r = borda;
  if (glo * g(hi) <= 0) { for (let i = 0; i < 40; i++) { const md = (lo + hi) / 2, gm = g(md); if ((gm < 0) === (glo < 0)) { lo = md; glo = gm; } else hi = md; } r = (lo + hi) / 2; }
  if (memoCorte.size > 200000) memoCorte.clear(); memoCorte.set(k, r); return r;
}
const radialEntre = (cd, cf) => (a, f) => { const r0 = raioDe(a, cd), r1 = raioDe(a, cf); return ponto(a, r0 + (r1 - r0) * f); };
/* (`corteFaixa: graus` — o Castelão, 22/12/2026, com o print de trás do gol norte: as escadas saem em pé, em leque do meio do
   campo, e o reesticamento do trecho inteiro as entortava todas. Com a faixa, só as colunas desses graus junto do corte se
   reesticam até a reta; o resto do trecho fica no raio. Onde a reta entra mais que isso no trecho, a faixa alarga até
   passar dela com folga de 3°, pra coluna nenhuma virar do avesso) */
function comCortes(t, pos0, chave) {
  if (!temCorte(t)) return pos0;
  let w0 = 0, w1 = 0;
  if (t.corteFaixa) { const fs = [0, 0.25, 0.5, 0.75, 1], lim = (t.ate - t.de) / 2;
    if (t.corteDe != null) w0 = Math.min(lim, Math.max(t.corteFaixa, ...fs.map(f => raizCorte(pos0, chave, t.de, t.corteDe, f) - t.de + 3)));
    if (t.corteAte != null) w1 = Math.min(lim, Math.max(t.corteFaixa, ...fs.map(f => t.ate - raizCorte(pos0, chave, t.ate, t.corteAte, f) + 3))); }
  return (ang, f) => { const A0 = t.corteDe != null ? raizCorte(pos0, chave, t.de, t.corteDe, f) : t.de, A1 = t.corteAte != null ? raizCorte(pos0, chave, t.ate, t.corteAte, f) : t.ate;
    if (t.corteFaixa) { if (w0 && ang < t.de + w0) return pos0(A0 + (ang - t.de) * (t.de + w0 - A0) / w0, f);
      if (w1 && ang > t.ate - w1) return pos0(t.ate - w1 + (ang - t.ate + w1) * (A1 - t.ate + w1) / w1, f);
      return pos0(ang, f); }
    return pos0(A0 + (ang - t.de) * (A1 - A0) / ((t.ate - t.de) || 1), f); };
}
/* o trecho do anel que cobre o PONTO (u, v), contando os cortes retos: o trecho com corte vale entre as duas pontas da fileira
   em que o ponto está; os outros, pelo ângulo */
function trechoDoPonto(anel, u, v) {
  const d = Math.hypot(u, v), ang = Math.atan2(v, u) / RAD;
  for (const t of anel.trechos) { if (!temCorte(t)) continue;
    if (!dentroDoArco(ang, t.de - (t.corteDe != null ? 20 : 0), t.ate + (t.corteAte != null ? 20 : 0))) continue;
    const cd = t.dentro || anel.dentro, cf = t.fora || anel.fora, r0 = raioDe(ang, cd), r1 = raioDe(ang, cf);
    const f = Math.round(Math.max(0, Math.min(1, (d - r0) / ((r1 - r0) || 1))) * 200) / 200, chave = 'p' + anel.trechos.indexOf(t) + '|' + (anel.dentro.a || 0) + '|' + (cd.a || 0);
    const pos0 = radialEntre(cd, cf), A0 = t.corteDe != null ? raizCorte(pos0, chave, t.de, t.corteDe, f) : t.de, A1 = t.corteAte != null ? raizCorte(pos0, chave, t.ate, t.corteAte, f) : t.ate;
    if (dentroDoArco(ang, A0, A1)) return t; }
  return anel.trechos.find(t => !temCorte(t) && dentroDoArco(ang, t.de, t.ate)) || null;
}
/* as medidas de um trecho de anel, mais onde cai cada coluna (`pos`, `angs`, `angEm`) */
export function colunasDe(ficha, anel, t) {
  const cd = t.dentro || anel.dentro, cf = t.fora || anel.fora, vao = t.ate - t.de, meio = (t.de + t.ate) / 2;
  const prof = Math.max(1, raioDe(meio, cf) - raioDe(meio, cd)), arco = vao * RAD * (raioDe(meio, cd) + raioDe(meio, cf)) / 2;
  const G = medidasDe(ficha, anel, t, arco, prof), n = G.n;
  const reto = t.reto !== false && !!(anel.reto || t.reto) && !curva(cd) && !curva(cf);
  /* `normal: true` (anel ou trecho, com a beira de dentro em retângulo de canto redondo): a escada sai PERPENDICULAR à beira de
     dentro e vai reta até o fundo, seja qual for o desenho do fundo. É o caso da arquibancada cujas fileiras acompanham a
     beira do campo e cujo fundo corta as fileiras (mais funda no meio, rasa nas pontas: o Willie Davids; dono, 15/11/2026:
     "as listras de escadaria entre os blocos ficou esquisito e infiel à realidade" — no anel reto de fundo não concêntrico a
     escada saía torta). Dois trechos vizinhos dividem a mesma linha de divisa, mesmo com fundos diferentes. */
  /* (no contorno medido ponto a ponto, `forma: 'raios'`, a perpendicular sai da derivada do raio — o Castelão, 22/12/2026: nos
     prints a escada do lance de cima sai em esquadro com a fáscia, e não do meio do campo) */
  const normal = !!def(t.normal, anel.normal, false) && (!curva(cd) || cd.forma === 'raios'), memo = new Map();
  const peloNormal = ang => { let q = memo.get(ang); if (q) return q;
    let a, nx, ny;
    if (curva(cd)) { const r0 = raioDe(ang, cd), dd = 3, rp = (raioDe(ang + dd, cd) - raioDe(ang - dd, cd)) / (2 * dd * RAD), co = Math.cos(ang * RAD), si = Math.sin(ang * RAD);
      const tx = rp * co - r0 * si, ty = rp * si + r0 * co, L = Math.hypot(tx, ty) || 1; a = [co * r0, si * r0]; nx = ty / L; ny = -tx / L; }
    else { const pm = paramDe(ang, cd), ph = cd.chanfro ? Math.PI / 4 : pm.phi; a = pontoPor(pm, cd); nx = pm.tipo === 'h' ? 0 : pm.tipo === 'v' ? pm.sx : pm.sx * Math.cos(ph); ny = pm.tipo === 'h' ? pm.sy : pm.tipo === 'v' ? 0 : pm.sy * Math.sin(ph); }
    const fora = s => { const x = a[0] + nx * s, y = a[1] + ny * s; return Math.hypot(x, y) - raioDe(Math.atan2(y, x) / RAD, cf); };
    let s0 = 0, s1 = 4; while (fora(s1) < 0 && s1 < 400) s1 *= 2;
    for (let k = 0; k < 40; k++) { const m = (s0 + s1) / 2; if (fora(m) < 0) s0 = m; else s1 = m; }
    q = [a, [a[0] + nx * s1, a[1] + ny * s1]]; if (memo.size < 20000) memo.set(ang, q); return q; };
  /* `foco: d` (o Castelão, 22/12/2026, com os prints do meio do campo calibrados: as escadas do lance de baixo não saem no raio
     do meio do campo nem em esquadro com o muro — abrem em leque de um ponto `d` metros ATRÁS do meio do campo, do lado
     oposto ao do trecho; vistas do meio, vão se fechando um pouco pro centro da foto, lá em cima). A coluna parte da beira de
     dentro no ângulo dela e segue na direção que vem do foco até o fundo */
  /* (`foco: d` fica do lado oposto ao meio do trecho; `foco: [ang, d]` fixa o ângulo — no Castelão, no eixo do campo) */
  /* (`foco: [ang, d, emenda]`: perto das pontas do trecho, a `emenda` graus delas, a direção vai voltando aos poucos pro raio
     do meio do campo, e a coluna da ponta sai no raio — o lance de cima atrás dos gols do Maracanã, 23/12/2026: as escadas
     abrem em leque, e a lateral do lado, no raio, emenda sem cunha de cadeiras sobrepostas) */
  const foc = def(t.foco, anel.foco, 0), fo = Array.isArray(foc) ? foc[1] : foc, Fo = fo ? ponto(Array.isArray(foc) ? foc[0] : meio + 180, fo) : null;
  const foE = Array.isArray(foc) && foc[2] > 0 ? foc[2] : 0;
  const peloFoco = ang => { let q = memo.get('f' + ang); if (q) return q;
    const a = ponto(ang, raioDe(ang, cd)); let dx = a[0] - Fo[0], dy = a[1] - Fo[1], L = Math.hypot(dx, dy) || 1;
    if (foE) { const w = Math.max(0, Math.min(1, Math.min(ang - t.de, t.ate - ang) / foE)), rx = Math.cos(ang * RAD), ry = Math.sin(ang * RAD);
      dx = w * dx / L + (1 - w) * rx; dy = w * dy / L + (1 - w) * ry; L = Math.hypot(dx, dy) || 1; }
    const nx = dx / L, ny = dy / L;
    const fora = s => { const x = a[0] + nx * s, y = a[1] + ny * s; return Math.hypot(x, y) - raioDe(Math.atan2(y, x) / RAD, cf); };
    let s0 = 0, s1 = 4; while (fora(s1) < 0 && s1 < 400) s1 *= 2;
    for (let k = 0; k < 40; k++) { const m = (s0 + s1) / 2; if (fora(m) < 0) s0 = m; else s1 = m; }
    q = [a, [a[0] + nx * s1, a[1] + ny * s1]]; if (memo.size < 20000) memo.set('f' + ang, q); return q; };
  const pos0 = fo ? (ang, f) => { const [a, b] = peloFoco(ang); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
            : normal ? (ang, f) => { const [a, b] = peloNormal(ang); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
            : reto ? (ang, f) => { const pm = paramDe(ang, cd), a = pontoPor(pm, cd), b = pontoPor(pm, cf); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
                   : (ang, f) => { const r0 = raioDe(ang, cd), r1 = raioDe(ang, cf); return ponto(ang, r0 + (r1 - r0) * f); };
  /* `fecha: k` no trecho (a tribuna do Lacerdão; dono, 17/11/2026: a arquibancada coberta é "Triangular"): o lance FECHA PRA
     TRÁS em volta do MEIO DELE — a fileira da frente tem a largura toda e a do fundo, `k` vezes ela (0,5 = metade), com as
     paredes dos lados em diagonal. (O trapézio de `fora` com `a` menor fecha em volta do meio do CAMPO; este, do meio do trecho.) */
  let pos = comCortes(t, pos0, 'c' + t.de + '|' + t.ate + '|' + (cd.a || 0) + '|' + (cf.a || 0));
  if (t.fecha != null && t.fecha < 1) { const m = f => { const a = pos0(t.de, f), b = pos0(t.ate, f); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }, k = t.fecha;
    const pb = pos; pos = (ang, f) => { const q = pb(ang, f), c = m(f), s = 1 - f * (1 - k); return [c[0] + (q[0] - c[0]) * s, c[1] + (q[1] - c[1]) * s]; }; }
  const angs = [];
  if (reto || normal) { /* colunas de largura igual, medidas pela beira de dentro */
    const MS = Math.max(180, n * 4), ac = [0]; let ant = pos(t.de, 0);
    for (let j = 1; j <= MS; j++) { const q = pos(t.de + vao * j / MS, 0); ac.push(ac[j - 1] + Math.hypot(q[0] - ant[0], q[1] - ant[1])); ant = q; }
    for (let i = 0, j = 0; i <= n; i++) { const alvo = ac[MS] * i / n; while (j < MS - 1 && ac[j + 1] < alvo) j++;
      angs.push(t.de + vao * (j + (ac[j + 1] > ac[j] ? (alvo - ac[j]) / (ac[j + 1] - ac[j]) : 0)) / MS); }
  } else for (let i = 0; i <= n; i++) angs.push(t.de + vao * i / n);
  G.pos = pos; G.angs = angs;
  /* a fundura de verdade NESTE ângulo: da beira de dentro ao fundo, pelo caminho que a coluna faz (dono, 15/11/2026, o Barão de
     Serra Negra: "tem um desnível na arquibancada lateral que não tem sentido, deve ser reto" — a altura saía da fundura medida
     do centro do campo, que numa arquibancada reta cresce pras pontas, e o topo fazia barriga) */
  G.fundura = ang => { const a = pos(ang, 0), b = pos(ang, 1); return Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1])); };
  G.angEm = ci => { const j = Math.min(n - 1, Math.max(0, Math.floor(ci))); return angs[j] + (angs[j + 1] - angs[j]) * (ci - j); };
  if (G.ajustarFundura) G.ajustarFundura(G.fundura(angs[Math.floor(n / 2)]));
  if (G.montarModulos) G.montarModulos(pos, angs, G.angEm, G.fK);
  if (G.pt) { const m = Math.floor(n / 2); G.definirCel(k => { const f = G.fK(k + 0.5), a = pos(angs[m], f), b = pos(angs[m + 1], f); return Math.max(0.05, Math.hypot(b[0] - a[0], b[1] - a[1])); }); }
  /* (as escadas nos ângulos dados: a coluna em que cada ângulo cai, com a escada centrada nele) */
  const ee = t.escadasEm || anel.escadasEm;
  if (ee) { const cels = [];
    for (const a of ee) { let x = a; while (x < t.de) x += 360; while (x > t.ate) x -= 360; if (x < t.de || x > t.ate) continue;
      let j = 0; while (j < n - 1 && angs[j + 1] < x) j++; const ci = j + (x - angs[j]) / ((angs[j + 1] - angs[j]) || 1);
      const c = Math.round(ci - G.esc / 2); if (c >= 0 && c + G.esc <= n) cels.push(c); }
    G.usarEscadas(cels.sort((x, y) => x - y)); }
  /* (as bocas nos ângulos dados, `vomitorios.angulos`: só as que cabem inteiras no trecho) */
  if (G.vomAngulos) { G.vomCentros.length = 0;
    if (G.frente > 0 && G.N >= 6) for (const a of G.vomAngulos) { let x = a; while (x < t.de) x += 360; while (x > t.ate) x -= 360; if (x < t.de || x > t.ate) continue;
      let j = 0; while (j < n - 1 && angs[j + 1] < x) j++; const ci = j + (x - angs[j]) / ((angs[j + 1] - angs[j]) || 1);
      if (ci - G.vomMeia >= 0 && ci + G.vomMeia <= n) G.vomCentros.push(ci); }
    G.vomCentros.sort((x, y) => x - y); }
  /* OS PORTÕES DO GRAMADO (`portoes: [{ em, larg, fileiras, porta, larguraPorta, escada }]` no trecho — o Maracanã, 23/12/2026,
     as fotos de dentro do dono IMG_3807 e IMG_3808: no pé de duas escadas da lateral leste, uma de cada ponta, a vala aberta até
     o gramado — o piso no nível do campo, as paredes dos lados em rampa do alto do muro até a laje, e no fundo a porta dupla
     escura debaixo da laje; por cima da laje a escada segue, mais larga, até a caixa da boca). `em`: o ângulo da escada; `larg`:
     a largura da vala (m); `fileiras`: quantas fileiras ela corta; `escada`: a largura da escada por cima dela (m) */
  G.portoes = [];
  if (t.portoes) for (const pg of t.portoes) { let x = pg.em; while (x < t.de) x += 360; while (x > t.ate) x -= 360; if (x < t.de || x > t.ate) continue;
    let j = 0; while (j < n - 1 && angs[j + 1] < x) j++; const ci = j + (x - angs[j]) / ((angs[j + 1] - angs[j]) || 1);
    G.portoes.push({ ...pg, ci, meia: (pg.larg || 5) / G.larguraCel / 2, meiaEsc: (pg.escada || 0) / G.larguraCel / 2, K: Math.max(1, Math.min(G.N - 1, pg.fileiras || 12)) }); }
  if (G.portoes.length) {
    G.portaoNaColuna = i => G.portoes.find(pg => Math.abs(i + 0.5 - pg.ci) < pg.meia) || null;
    const esc0 = G.escada; G.escada = (i, k) => esc0(i, k) || (k != null && G.portoes.some(pg => k >= pg.K && k < G.vomK0 && Math.abs(i + 0.5 - pg.ci) < pg.meiaEsc));
  }
  G.ma = def(t.muretaAlt, anel.muretaAlt, 1.1);
  return G;
}

/* o trecho do anel que cobre este ângulo */
export function trechoEm(anel, ang) { return anel.trechos.find(t => dentroDoArco(ang, t.de, t.ate)) || null; }
/* todo o miolo de arquibancada da ficha, de dentro pra fora */
export const limites = ficha => ({ dentro: ficha.aneis[0].dentro, fora: (ficha.fachada && ficha.fachada.contorno) || ficha.aneis[ficha.aneis.length - 1].fora });

/* ONDE SE ANDA: em cima de arquibancada ou de passagem (em metros, no quadro do gramado) */
export function andavel(ficha, u, v) {
  const d = Math.hypot(u, v); if (d < 1e-6) return false;
  const ang = Math.atan2(v, u) / RAD;
  const ult = ficha.aneis.length - 1;
  for (let ia = 0; ia <= ult; ia++) {
    const anel = ficha.aneis[ia];
    /* `andarReto: true` (anel `reto` de arquibancada RETANGULAR e funda, longe do centro — o Bruno Daniel): o trecho vale pelo
       pé da perpendicular na beira de dentro, como no desenho, e não pelo ângulo visto do centro; sem isso sobra uma cunha de
       chão invisível depois de cada ponta da arquibancada. */
    if (anel.andarReto) {
      let achou = false;
      for (const t of anel.trechos) { if (t.tipo === 'vazio') continue;
        /* (o fundo pode ser elipse — o muro enviesado do Jorjão —; só a beira de dentro tem de ser retângulo de canto redondo) */
        const cd = t.dentro || anel.dentro, cf = t.fora || anel.fora; if (curva(cd)) continue;
        const cx = Math.max(-(cd.a - cd.r), Math.min(cd.a - cd.r, u)), cy = Math.max(-(cd.b - cd.r), Math.min(cd.b - cd.r, v)), dd = Math.hypot(u - cx, v - cy);
        if (dd < cd.r - 0.3) continue;
        const fx = cx + (u - cx) / dd * cd.r, fy = cy + (v - cy) / dd * cd.r;
        if (!dentroDoArco(Math.atan2(fy, fx) / RAD, t.de, t.ate)) continue;
        if (d <= raioDe(ang, cf) - (ia === ult ? 0.4 : -0.3)) { achou = true; break; } }
      if (achou) return true; continue;
    }
    const t = anel.trechos.some(temCorte) ? trechoDoPonto(anel, u, v) : trechoEm(anel, ang); if (!t || t.tipo === 'vazio') continue;
    const r0 = raioDe(ang, t.dentro || anel.dentro), r1 = raioDe(ang, t.fora || anel.fora);
    /* (só a beira de dentro do primeiro anel e a de fora do último encolhem: anéis encostados não deixam fresta) */
    if (d >= r0 + (ia === 0 ? 0.4 : -0.3) && d <= r1 - (ia === ult ? 0.4 : -0.3)) return true;
  }
  /* (`soDesenho: true` na reta: ela só se desenha, fora das máscaras — o camarote fechado do Presidente Vargas, 23/12/2026) */
  for (const t of ficha.retas || []) { if (t.soDesenho) continue;
    const a = t.ang * RAD, du = u - t.u, dv = v - t.v, x = -du * Math.sin(a) + dv * Math.cos(a), y = du * Math.cos(a) + dv * Math.sin(a);
    if (Math.abs(x) <= t.comp / 2 - 0.4 && y >= -0.6 && y <= t.prof - 0.4) return true;
  }
  for (const p of ficha.passarelas || []) { if (Math.abs(u - p.u) <= p.w / 2 && Math.abs(v - p.v) <= p.d / 2) return true; }
  return false;
}

/* baixa as peças da calçada das fichas dadas (uma lista de fichas); `await` antes do `construir` */
let PECAS3D = null, DIA = null;
/* A CASA da vizinhança (só na cena com quarteirão, 28/12/2026): parede pintada com porta e janelas, e o telhado de telha em duas ou quatro águas, com a cumeeira e as fiadas;
   uma em cada seis é laje com a caixa-d'água azul, e uma em cada dez, fibrocimento. `x`: o sorteio da casa (0 a 1), sempre o mesmo no mesmo lugar */
function casaDeTelha(M, P, u, v, w, d, h, x, vira) { const n = k => { const q = Math.sin((x + k * 0.137) * 917.3) * 4371.9; return q - Math.floor(q); };
  const PAR = ['#e6dfcf', '#ead9b4', '#dcc4a6', '#cfd8d6', '#e3c9bd', '#c9bfa9', '#e9e7df', '#b9cbb8', '#d9b08a', '#aebfcc'], TEL = [['#b9603f', '#a95537'], ['#c26d49', '#b26040'], ['#a5543a', '#954a33'], ['#b56a4e', '#a45f45'], ['#8f5140', '#824838']], par = PAR[Math.floor(n(1) * PAR.length)], t = n(2), a = w / 2, b = d / 2, e = 0.5, q = (p1, p2, p3, p4, c) => M.quad(P(...p1), P(...p2), P(...p3), P(...p4), c);
  const L = [[-a, -b], [a, -b], [a, b], [-a, b]].map(([p, r]) => [u + p, v + r]); for (let i = 0; i < 4; i++) { const A = L[i], B = L[(i + 1) % 4]; q([A[0], A[1], 0], [B[0], B[1], 0], [B[0], B[1], h], [A[0], A[1], h], par);
    const dx = (B[0] - A[0]), dy = (B[1] - A[1]), c = Math.hypot(dx, dy), nx = dy / c * 0.05, ny = -dx / c * 0.05, vao = (f0, f1, y0, y1, cor) => q([A[0] + dx * f0 + nx, A[1] + dy * f0 + ny, y0], [A[0] + dx * f1 + nx, A[1] + dy * f1 + ny, y0], [A[0] + dx * f1 + nx, A[1] + dy * f1 + ny, y1], [A[0] + dx * f0 + nx, A[1] + dy * f0 + ny, y1], cor);
    if (i % 2 === 0) { vao(0.12, 0.24, 0, 2.1, n(3) < 0.5 ? '#6a4630' : '#e4e4e0'); vao(0.36, 0.54, 1, 2.1, '#3d464c'); if (c > 8) vao(0.66, 0.9, 0, 2.3, ['#8d9498', '#5b6a78', '#7a4a34'][Math.floor(n(4) * 3)]); } else vao(0.4, 0.56, 1.1, 2, '#3d464c'); }
  if (t < 0.17) { q([u - a, v - b, h], [u + a, v - b, h], [u + a, v + b, h], [u - a, v + b, h], '#a7a49c'); for (const [c0, c1] of [[0, 1], [1, 2], [2, 3], [3, 0]]) q([L[c0][0], L[c0][1], h], [L[c1][0], L[c1][1], h], [L[c1][0], L[c1][1], h + 0.6], [L[c0][0], L[c0][1], h + 0.6], par); const cu = u + a * 0.45, cv = v + b * 0.4, r = 0.75; for (let k = 0; k < 8; k++) { const p1 = k * 45 * RAD, p2 = (k + 1) * 45 * RAD, C = p => [cu + Math.cos(p) * r, cv + Math.sin(p) * r]; q([...C(p1), h], [...C(p2), h], [...C(p2), h + 1.3], [...C(p1), h + 1.3], '#2f6fb0'); q([cu, cv, h + 1.5], [...C(p1), h + 1.3], [...C(p2), h + 1.3], [cu, cv, h + 1.5], '#3f7fc0'); } return; }
  const [c1, c2] = t > 0.9 ? ['#a3a5a2', '#94968f'] : TEL[Math.floor(n(5) * TEL.length)], cum = (w >= d) !== (vira === 1 && Math.abs(w - d) < 1.5), A = (cum ? a : b) + e, B = (cum ? b : a) + e, alt = t > 0.9 ? 0.7 : B * 0.42, hip = t < 0.42 ? Math.min(A * 0.7, B) : 0, F = Math.max(3, Math.round(B / 0.75)), T = (s, r, y) => cum ? [u + s, v + r, y] : [u - r, v + s, y];
  for (const lado of [-1, 1]) for (let k = 0; k < F; k++) { const f0 = k / F, f1 = (k + 1) / F, A0 = A - hip * f0, A1 = A - hip * f1, r0 = lado * B * (1 - f0), r1 = lado * B * (1 - f1), y0 = h + alt * f0, y1 = h + alt * f1, cor = k % 2 ? c1 : c2; if (lado < 0) q(T(-A0, r0, y0), T(A0, r0, y0), T(A1, r1, y1), T(-A1, r1, y1), cor); else q(T(A0, r0, y0), T(-A0, r0, y0), T(-A1, r1, y1), T(A1, r1, y1), cor); }
  for (const s of [-1, 1]) { if (hip) for (let k = 0; k < F; k++) { const f0 = k / F, f1 = (k + 1) / F, x0 = s * (A - hip * f0), x1 = s * (A - hip * f1), b0 = B * (1 - f0), b1 = B * (1 - f1), cor = k % 2 ? c1 : c2; if (s > 0) q(T(x0, -b0, h + alt * f0), T(x0, b0, h + alt * f0), T(x1, b1, h + alt * f1), T(x1, -b1, h + alt * f1), cor); else q(T(x0, b0, h + alt * f0), T(x0, -b0, h + alt * f0), T(x1, -b1, h + alt * f1), T(x1, b1, h + alt * f1), cor); }
    else { const x = s * (A - e), p1 = T(x, -s * (B - e), h), p2 = T(x, s * (B - e), h), top = T(x, 0, h + alt * 0.94); q(p1, p2, top, top, par); } }
  const cx = A - hip; q(T(-cx, -0.18, h + alt + 0.03), T(cx, -0.18, h + alt + 0.03), T(cx, 0.18, h + alt + 0.03), T(-cx, 0.18, h + alt + 0.03), t > 0.9 ? '#b4b6b2' : '#d08a68'); }
/* A ÁRVORE DE VERDADE no lugar da de bloco (as da sessão dos modelos, 28/12/2026): a espécie sai do tamanho da copa e do lugar, sempre a mesma; a escala acerta a copa no raio lido
   no satélite */
const MATO = [[6.5, ['mangueira', 'castanhola', 'mangueira', 'castanhola', 'mangueira', 'flamboyant', 'mangueira', 'castanhola', 'mangueira']], [4.4, ['oiti', 'castanhola', 'mangueira', 'ipe_amarelo', 'oiti']], [0, ['arvore_quintal', 'arvore_magra', 'oiti', 'arvore_quintal', 'oiti', 'arvore_quintal', 'arvore_magra', 'oiti', 'arvore_quintal', 'ipe_rosa', 'oiti', 'arvore_quintal', 'arvore_magra']]];
const COPA = { mangueira: 11.2, castanhola: 9.1, flamboyant: 11.4, oiti: 6, ipe_amarelo: 6.5, ipe_rosa: 6.5, arvore_quintal: 6, arvore_magra: 4.9 };
const arvoreDe = (u, v, r) => { const h = Math.abs(Math.sin(u * 3.17 + v * 5.71) * 9301.7), L = MATO.find(q => r >= q[0])[1], nome = L[Math.floor(h) % L.length]; return { nome, x: u, z: -v, rumo: h % 6.28, escala: Math.min(1.9, 2 * r / COPA[nome]) }; };
const FROTA = ['hatch_popular', 'seda_popular', 'hatch', 'suv', 'hatch_velho', 'seda', 'picape_pequena', 'hatch_popular', 'perua'];
/* (e o quarteirão: com `ficha.quarteirao`, elas são as do dia de jogo, `dia_de_jogo.mjs`, e a calçada do quarteirão sai junto) */
/* O GRAMADO da sessão dos modelos (cenario3d/js/gramado3d.js, docs/secoes/gramado.md; dono, 28/12/2026). A ficha pede em `campo.gramado`:
     (o que falta vem da tabela de gramados.mjs)
     { corte, estado, faixas, angulo, linha, verde, forca, contorno, tipoMargem }
   `contorno` é até onde vai a grama da margem (um contorno da ficha; sem ele, até o pé da arquibancada) e `tipoMargem`, o chão dela. Carrega texturas, então quem monta a cena chama antes
   `await prepararGramado(THREE, ficha, solDe(ficha))`; sem isso o campo sai no desenho liso de antes. `solDe` é o lado de onde vem a luz da bancada: com o lado errado a faixa do corte enfraquece */
export const solDe = (ficha, giro = 50) => { const a = ((ficha.norte == null ? 90 : ficha.norte) + giro) * Math.PI / 180; return [Math.cos(a), -Math.sin(a)]; };
const GRAMADOS = new Map();
export async function prepararGramado(THREE, ficha, sol) {
  GRAMADOS.delete(ficha.id); const cp = ficha.campo || {}, g = (await import('./gramados.mjs')).gramadoDe(ficha); if (!g) return; const { gramado, chaoDoCampo } = await import('../../cenario3d/js/gramado3d.js'), C = cp.c || 105, L = cp.l || 68, so = o => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
  const G = await gramado(THREE, so({ comp: C, larg: L, corte: g.corte || 'atravessado', estado: g.estado || 'comum', faixas: g.faixas, angulo: g.angulo, linha: g.linha || 0.22, verde: g.verde, forca: g.forca, brilho: g.brilho, bancos: g.bancos, semente: g.semente, margem: 0, sol, passo: 0.5 }));
  const c = g.contorno || ficha.aneis[0].dentro, volta = Array.from({ length: 180 }, (_, i) => { const a = i * Math.PI / 90, r = Math.max(raioDe(i * 2, c), Math.min(C / 2 / Math.max(1e-6, Math.abs(Math.cos(a))), L / 2 / Math.max(1e-6, Math.abs(Math.sin(a)))) + 0.25); return [Math.cos(a) * r, -Math.sin(a) * r]; }), x = C / 2, z = L / 2;
  GRAMADOS.set(ficha.id, G); if (!g.tipoMargem) return;   /* (a margem que não é grama nem terra — a pista, o piso — fica a da ficha) */
  const M = await chaoDoCampo(THREE, so({ contorno: volta, furos: [[[-x, -z], [x, -z], [x, z], [-x, z]]], tipo: g.tipoMargem, verde: g.verdeMargem || g.verde, y: -0.025 })); G.add(M);
}
/* A CADEIRA de cada estádio: a recolhível nas arenas (escolha minha, pelo tipo do estádio), a concha nos demais; `cadeiras: 'concha' | 'recolhivel' | 'baixo'` na ficha ou no trecho manda mais
   (`baixo` é o assento sem encosto; dono, 29/12/2026: "presidente Vargas, parte com arquibancada do arruda e a parte central do barradao, por enquanto"; em 02/01/2027: "No arruda, Morumbi, presidente Vargas, o assento é sem encosto").
   E O DEGRAU É SEMPRE CONCRETO onde há cadeira (dono, 28/12/2026: "a parte da arquibancada sempre tem cor de concreto, somente as cadeiras que tem essas cores"): `pisoPintado`, o
   `corDegrau` colorido ou escuro e o `corEspelho` não valem mais debaixo de cadeira; só o `corDegrau` de tom de concreto (claro e sem cor) continua valendo */
const RECOLHIVEIS = new Set(['neo-quimica-arena', 'arena-do-gremio', 'arena-da-baixada', 'allianz-parque', 'arena-mrv', 'arena-pantanal', 'arena-fonte-nova', 'arena-das-dunas', 'maracana', 'mineirao', 'beira-rio', 'castelao', 'independencia'].map(i => 'estadio-' + i));
const tipoDaCadeira = (f, t) => t.cadeiras || f.cadeiras || (RECOLHIVEIS.has(String(f.id).split('@')[0]) ? 'recolhivel' : 'concha'), PECA_CADEIRA = { baixo: 'assento_baixo_leve', concha: 'cadeira_concha_leve', recolhivel: 'cadeira_recolhivel_aberta_leve' };   /* (aberta: fechada, vista de cima ela some e a arena fica sem cor) */
const CADEIRAS_DE = f => [...new Set([f, ...(f.retas || []), ...(f.aneis || []).flatMap(a => a.trechos || [])].map(t => PECA_CADEIRA[tipoDaCadeira(f, t)]))];
const deConcreto = c => { if (typeof c !== 'string' || !/^#[0-9a-f]{6}$/i.test(c)) return false; const v = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return Math.min(...v) >= 120 && Math.max(...v) - Math.min(...v) <= 28; };
export async function carregarPecas(THREE, fichas) { DIA = await import('./dia_de_jogo.mjs'); const nomes = [...new Set([].concat(fichas).flatMap(f => CADEIRAS_DE(f).concat(f.corrimaos ? ['corrimao_escada'] : [], f.refletorTipo === 'trelica' && (f.refletores || []).length ? ['torre_trelica'] : [], (f.pecas || []).some(q => /^trave_gol/.test(q[0])) && f.alambrado !== false ? ['alambrado_vidro', 'alambrado_grade'] : []).concat(DIA.diaDeJogo(f, f.quarteirao, (f.quarteirao || {}).cores).map(q => q[0]).concat(f.quarteirao && (f.entorno || []).some(e => e.tipo === 'estacionamento') ? FROTA : []).concat(f.quarteirao && (f.entorno || []).some(e => e.tipo === 'arvores') ? Object.keys(COPA) : []).concat(f.quarteirao && (f.entorno || []).some(e => e.tipo === 'palmeiras') ? ['palmeira_imperial'] : []))))]; if (!nomes.length) return;
  const P = await import('../../cenario3d/js/pecas3d.js'); P.usar(THREE); await P.carregar(nomes.filter(n => P.PECAS[n]), true); PECAS3D = P; const faltam = nomes.filter(n => !P.PECAS[n]); if (faltam.length) console.warn('peças que não existem: ' + faltam.join(', ')); }
export function construir(THREE, ficha) {
  if (DIA && ficha.quarteirao) ficha = Object.assign({}, ficha, { lonas: [...(ficha.lonas || []), ...DIA.calcadaDoQuarteirao(ficha.quarteirao, 3, (ficha.chao || {}).nivel || 0)] });
  const cena = new THREE.Group(), coberturas = new THREE.Group();
  const cor = h => new THREE.Color(h);
  const mat = (h, extra) => new THREE.MeshLambertMaterial(Object.assign({ color: cor(h) }, extra || {}));
  const sombra = m => { m.castShadow = true; m.receiveShadow = true; return m; };
  const caixa = (w, h, d, c, x, y, z, grupo) => { const m = sombra(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c))); m.position.set(x, y, z); (grupo || cena).add(m); return m; };
  /* (u, v, altura) da ficha → (x, y, z) do three: v pra cima da imagem é −z */
  const P = (u, v, h) => [u, h, -v];
  /* uma barra redonda entre dois pontos `[u, v, altura]` (os arcos, os mastros e os pilares das coberturas) */
  const barra = (a, b, esp, c, grupo) => { const va = new THREE.Vector3(...P(a[0], a[1], a[2])), vb = new THREE.Vector3(...P(b[0], b[1], b[2])), d = vb.clone().sub(va), len = d.length();
    if (len < 0.05) return; const m = sombra(new THREE.Mesh(new THREE.CylinderGeometry(esp / 2, esp / 2, len, 7), mat(c)));
    m.position.copy(va.add(vb).multiplyScalar(0.5)); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); (grupo || cena).add(m); };

  /* ---- malha de faces coloridas ---- */
  function Malha() {
    const pos = [], cores = [];
    const c0 = new THREE.Color();
    return {
      quad(a, b, c, d, h) { c0.set(h); for (const p of [a, b, c, a, c, d]) { pos.push(p[0], p[1], p[2]); cores.push(c0.r, c0.g, c0.b); } },
      malha(extra) {
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
        g.setAttribute('color', new THREE.Float32BufferAttribute(cores, 3));
        g.computeVertexNormals();
        return sombra(new THREE.Mesh(g, new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true, side: THREE.DoubleSide }, extra || {}))));
      },
      get vazia() { return !pos.length; }
    };
  }

  /* ---- o chão, a esplanada e o gramado ---- */
  const ch = ficha.chao || {};
  /* O CAMPO ENTERRADO (o Mineirão; dono, 23/12/2026, com a foto da fachada vista da esplanada): `chao.nivel` é a altura do chão
     de fora em relação ao gramado, e `chao.buraco` o contorno em que o chão se abre pro estádio (a parede de fora). A
     esplanada, o entorno e a cena dos arredores sobem junto; o que fica do estádio abaixo do chão de fora não aparece. Pela
     foto da esplanada a parede de fora tem uns 15 m, e por dentro o alto da arquibancada fica a 29 m do gramado; pela sombra
     no satélite, também */
  const NIVEL = ch.nivel || 0;
  if (NIVEL && ch.buraco) { const sh = new THREE.Shape([[-700, -700], [700, -700], [700, 700], [-700, 700]].map(([x, y]) => new THREE.Vector2(x, y)));
    sh.holes.push(new THREE.Path(Array.from({ length: 240 }, (_, i) => { const q = ponto(i * 1.5, raioDe(i * 1.5, ch.buraco)); return new THREE.Vector2(q[0], q[1]); })));
    const g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); const m = new THREE.Mesh(g, mat(ch.cor || '#8f8f8a')); m.position.y = NIVEL - 0.05; m.receiveShadow = true; cena.add(m);
    /* (o fundo do buraco, no nível do gramado, debaixo de tudo) */
    const f = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), mat(ch.corFundo || '#77746c')); f.rotation.x = -Math.PI / 2; f.position.y = -0.05; f.receiveShadow = true; cena.add(f); }
  else { const m = new THREE.Mesh(new THREE.PlaneGeometry(1400, 1400), mat(ch.cor || '#8f8f8a')); m.rotation.x = -Math.PI / 2; m.position.y = -0.05; m.receiveShadow = true; cena.add(m); }
  const M = Malha(), lim = limites(ficha);
  const anelPlano = (c0, c1, altura, h, passo) => {
    for (let a = 0; a < 360; a += passo) {
      const r0a = c0 ? raioDe(a, c0) : 0, r0b = c0 ? raioDe(a + passo, c0) : 0, r1a = raioDe(a, c1), r1b = raioDe(a + passo, c1);
      const p = (ang, r) => { const q = ponto(ang, r); return P(q[0], q[1], altura); };
      M.quad(p(a, r0a), p(a, r1a), p(a + passo, r1b), p(a + passo, r0b), h);
    }
  };
  if (ch.esplanada) anelPlano(NIVEL && ch.buraco ? ch.buraco : null, ch.esplanada, NIVEL + 0.02, ch.corEsplanada || '#cfc8b4', 3);
  /* a margem entre o gramado e a arquibancada (grama, ou a pista de atletismo) */
  const cp = ficha.campo || {}, C = cp.c || 105, L = cp.l || 68;
  anelPlano(null, lim.dentro, 0.06, cp.corMargem || '#4f9a58', 3);
  if (cp.pista) { anelPlano(cp.pista.dentro, cp.pista.fora, 0.08, cp.pista.cor || '#b5533c', 3);
    if (cp.corFosso) anelPlano(cp.pista.fora, lim.dentro, 0.07, cp.corFosso, 3);
    /* as raias */
    for (let k = 1; k < (cp.pista.raias || 0); k++) { const f = k / cp.pista.raias, mix = c => ({ forma: c.forma, a: 0, b: 0, r: 0 });
      const c0 = cp.pista.dentro, c1 = cp.pista.fora, m = { forma: c0.forma, a: c0.a + (c1.a - c0.a) * f, b: c0.b + (c1.b - c0.b) * f, r: (c0.r || 0) + ((c1.r || 0) - (c0.r || 0)) * f };
      anelPlano({ forma: m.forma, a: m.a - 0.12, b: m.b - 0.12, r: Math.max(0, m.r - 0.12) }, { forma: m.forma, a: m.a + 0.12, b: m.b + 0.12, r: m.r + 0.12 }, 0.085, '#e9d9d2', 3); }
  }
  /* as ondas pintadas no chão atrás dos gols (Morumbi) */
  for (const o of cp.ondas || []) for (const sg of (o.lados || [-1, 1])) {
    const nn = 28, uf = v => sg * (o.u + o.amp * Math.sin(v / o.v * Math.PI * (o.ciclos || 1.5) + (o.fase || 0)));
    for (let i = 0; i < nn; i++) { const v0 = -o.v + 2 * o.v * i / nn, v1 = -o.v + 2 * o.v * (i + 1) / nn, e = o.larg / 2;
      M.quad(P(uf(v0) - e, v0, 0.09), P(uf(v0) + e, v0, 0.09), P(uf(v1) + e, v1, 0.09), P(uf(v1) - e, v1, 0.09), o.cor); }
  }
  /* o gramado em faixas */
  /* (`faixas: { n, cores: [a, b] }` no campo: o número de faixas do corte e as duas cores — o Castelão, pelas fotos do meio do
     campo, tem o verde mais apagado e as faixas mais finas) */
  const GR = GRAMADOS.get(ficha.id); if (GR) { GR.position.y = 0.1; cena.add(GR); }
  const NF = GR ? 0 : (cp.faixas && cp.faixas.n) || 14, CF = (cp.faixas && cp.faixas.cores) || ['#47a05a', '#3f9450'];
  for (let i = 0; i < NF; i++) {
    const u0 = -C / 2 + C * i / NF, u1 = u0 + C / NF;
    M.quad(P(u0, -L / 2, 0.1), P(u1, -L / 2, 0.1), P(u1, L / 2, 0.1), P(u0, L / 2, 0.1), i % 2 ? CF[1] : CF[0]);
  }
  /* as linhas */
  /* (`campo.linha`: a meia-largura das linhas; 0,35 por padrão, grossa pra aparecer na vista de cima do jogo — o Castelão usa a
     de verdade, pelas fotos do meio do campo) */
  const linha = (u0, v0, u1, v1, e) => { if (GR) return; e = e || cp.linha || 0.35; const du = u1 - u0, dv = v1 - v0, q = Math.hypot(du, dv) || 1, nx = -dv / q * e, ny = du / q * e;
    M.quad(P(u0 - nx, v0 - ny, 0.13), P(u1 - nx, v1 - ny, 0.13), P(u1 + nx, v1 + ny, 0.13), P(u0 + nx, v0 + ny, 0.13), '#f3f3ee'); };
  const ret = (u0, v0, u1, v1) => { linha(u0, v0, u1, v0); linha(u1, v0, u1, v1); linha(u1, v1, u0, v1); linha(u0, v1, u0, v0); };
  ret(-C / 2, -L / 2, C / 2, L / 2); linha(0, -L / 2, 0, L / 2);
  for (const s of [-1, 1]) { ret(s * C / 2, -20.15, s * (C / 2 - 16.5), 20.15); ret(s * C / 2, -9.16, s * (C / 2 - 5.5), 9.16);
    if (!(PECAS3D && (ficha.pecas || []).some(q => /^trave_gol/.test(q[0])))) caixa(1.6, 2.44, 7.32, '#f6f6f2', s * (C / 2 + 0.8), 1.22, 0);
    else { caixa(0.4, 0.1, 7.6, '#f6f6f2', s * (C / 2 + 0.14), 2.52, 0); for (const l of [-1, 1]) caixa(2, 0.06, 0.2, '#e4e5e2', s * (C / 2 + 1.1), 2.5, l * 3.74); } }   /* (a trave de verdade, com rede, vem das peças; o travessão ganha largura pra não sumir vista de cima, como as linhas do campo) */
  /* (o círculo do meio: com `campo.linha`, a largura de verdade das outras linhas, em pedaços de 5°; sem ela, a grossa de 0,3 da
     vista de cima do jogo. O Castelão tem a linha de 0,12 m, e o círculo saía com 0,6 m, um meio-fio branco nas fotos do meio do
     campo) */
  const passoC = cp.linha ? 5 : 15;
  for (let a = 0; a < 360; a += passoC) { const p = ponto(a, 9.15), q = ponto(a + passoC, 9.15); linha(p[0], p[1], q[0], q[1], cp.linha || 0.3); }
  cena.add(M.malha());

  /* ---- os anéis de arquibancada ---- */
  const A = Malha(), R = Malha(), Ro = Malha(), Pm = Malha(), R0 = R;
  /* a cor de cada cadeira de um trecho de n × N cadeiras */
  const pintorDe = (t, G, rnd) => {
    const n = G.n, N = G.N, kf = N / G.Nold;
    let letreiro = null;
    if (t.texto) {
      const cv = document.createElement('canvas'); cv.width = n; cv.height = N;
      const x = cv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, n, N);
      x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle';
      const alt = Math.round(N * (t.textoAltura || 0.62));
      x.font = `bold ${alt}px "Arial Black", "DejaVu Sans", "Arial", sans-serif`;
      const larg = x.measureText(t.texto).width, cabe = n * (t.textoLargura || 0.8);
      x.save(); x.translate(n / 2, N * (t.textoMeio || 0.5)); x.scale(Math.min(3.2, cabe / larg), 1); x.fillText(t.texto, 0, 0); x.restore();
      letreiro = x.getImageData(0, 0, n, N).data;
    }
    const nTopo = t.faixaTopo ? Math.max(1, Math.round(t.faixaTopo.n * kf)) : 0, nBase = t.faixaBase ? Math.max(1, Math.round(t.faixaBase.n * kf)) : 0;
    const bloco = Math.max(1, Math.round((t.bloco || 10) * 1.7 / G.larguraCel)), blocoF = Math.max(1, Math.round((t.blocoFileiras || 99) * kf));
    return (i, k) => {
      if (letreiro) { const bx = n - 1 - i, by = N - 1 - k; if (letreiro[(by * n + bx) * 4] > 110) return t.corTexto || '#ffffff'; }
      if (nTopo && k >= N - nTopo) return t.faixaTopo.cor;
      if (nBase && k < nBase) return t.faixaBase.cor;
      /* `pinta(x, y, rnd)`: a ficha pinta as cadeiras por conta dela (o mosaico da bandeira do Pará no Mangueirão). `x` vai de
         0 a 1 da esquerda pra direita DE QUEM OLHA DO CAMPO, `y` de 0 (a fileira da frente) a 1 (a do fundo); devolve a cor,
         ou nada pra deixar a pintura de sempre. */
      if (t.pinta) { const c = t.pinta((n - 1 - i + 0.5) / n, (k + 0.5) / N, rnd); if (c) return c; }
      /* `pintaEm(u, v, f)` (o Arruda, 25/12/2026): a mesma coisa com o PONTO da célula em metros, no quadro do gramado, e `f` a
         fração da subida — a pintura que atravessa escadas e setores sai do polígono medido no satélite, sem fazer a conta de
         cada trecho. Só nos anéis (as `retas` não têm o ângulo da coluna). */
      if (t.pintaEm && G.angEm) { const f = G.fK(k + 0.5), q = G.pos(G.angEm(i + 0.5), f), c = t.pintaEm(q[0], q[1], (k + 0.5) / N); if (c) return c; }
      /* (dois tons parecidos não se sorteiam cadeira a cadeira: de longe vira chuvisco. Vale a cor do meio com um tico de variação; o mosaico de cores diferentes fica) */
      if (t.padrao === 'mosaico') { const m = t.mistura || 0.45, b = t.cor2 || '#ffffff', A = new THREE.Color(t.cor), B = new THREE.Color(b), dif = Math.abs(A.r - B.r) + Math.abs(A.g - B.g) + Math.abs(A.b - B.b), r = rnd(); if (dif > 0.9) return r < m ? b : t.cor; return '#' + A.lerp(B, m + (r - 0.5) * 0.16).getHexString(); }
      if (t.padrao === 'blocos') return (Math.floor(i / bloco) + Math.floor(k / blocoF)) % 2 ? (t.cor2 || t.cor) : t.cor;
      if (t.padrao === 'vazias') return rnd() < (t.mistura || 0.5) ? CONCRETO : t.cor;
      /* faixas pintadas no degrau, de baixo pra cima (a arquibancada listrada da Ilha do Retiro) */
      /* redemoinho: faixas tortas que dão a volta no estádio (a pintura tricolor do Arruda). `bandas`: [[cor, graus], ...];
         `fase`: onde a primeira começa; `torcao`: quantos graus a faixa anda da frente ao fundo */
      if (t.padrao === 'redemoinho') { const bs = t.bandas, tot = bs.reduce((q, b) => q + b[1], 0);
        let a = ((G.angEm ? G.angEm(i + 0.5) : 0) - (t.fase || 0) + (t.torcao || 0) * (k / N)) % tot; if (a < 0) a += tot;
        for (const [c, w] of bs) { if (a < w) return c; a -= w; } return bs[0][0]; }
      /* faixas por fração da fundura: [[até onde (0 a 1), cor], ...] (o lado descoberto da Ilha: preto, vermelho no alto e o friso amarelo) */
      if (t.padrao === 'fracoes') { const f = (k + 0.5) / N; for (const [ate, c] of t.fracoes) if (f <= ate) return c; return t.fracoes[t.fracoes.length - 1][1]; }
      if (t.padrao === 'faixas') { const nf = Math.max(1, Math.round((t.faixaM || 3) / G.passo)); return t.cores[Math.floor(k / nf) % t.cores.length]; }
      /* degradê de baixo pra cima, salpicado (Maracanã: amarelo, azul, branco) */
      if (t.padrao === 'degrade') { const cs = t.cores, q = (k + 0.5) / N * (cs.length - 1) + (rnd() - 0.5) * (t.mistura == null ? 1 : t.mistura) * 1.6;
        return cs[Math.max(0, Math.min(cs.length - 1, Math.round(q)))]; }
      return t.cor;
    };
  };
  /* O LANCE: alambrado, corredor da frente, fileiras de cadeiras, escadas e
     vomitórios. `Q(coluna, fração de dentro pra fora, altura)` dá o ponto. */
  const ctL = new THREE.Color(), tomL = (h, f) => '#' + ctL.set(h).multiplyScalar(f).getHexString();
  /* o recorte da ficha em que cai o meio da célula (i, k), ou nada */
  function recorteEm(G, i, k, f0, f1) {
    /* (só nos anéis: as `retas` não têm o ângulo da coluna e não levam recorte) */
    if (!ficha.recortes || !G.angEm || i < 0 || i >= G.n || k < 0 || k >= G.N) return null;
    const q = G.pos(G.angEm(i + 0.5), (f0 + f1) / 2);
    return ficha.recortes.find(r => q[0] >= r.u0 && q[0] <= r.u1 && q[1] >= r.v0 && q[1] <= r.v1) || null;
  }
  const ehFosso = (G, i, k) => { if (!ficha.recortes) return false; const r = recorteEm(G, i, k, G.fK(k), G.fK(k + 1)); return !!r && r.tipo === 'fosso'; };
  /* (o recorte no meio do corredor de trás, que não é fileira; e o VÃO — fosso ou saída —, onde o espelho do degrau de trás
     não sobe) */
  const recorteNoFundo = (G, i) => { if (!ficha.recortes || !G.angEm || i < 0 || i >= G.n) return null; const q = G.pos(G.angEm(i + 0.5), (G.fK(G.N) + 1) / 2);
    return ficha.recortes.find(r => q[0] >= r.u0 && q[0] <= r.u1 && q[1] >= r.v0 && q[1] <= r.v1) || null; };
  const ehSaida = (G, i, k) => { if (!ficha.recortes) return false; const r = k >= G.N ? recorteNoFundo(G, i) : recorteEm(G, i, k, G.fK(k), G.fK(k + 1)); return !!r && r.tipo === 'saida'; };
  const ehVao = (G, i, k) => ehFosso(G, i, k) || ehSaida(G, i, k);
  /* (a grade branca em cima de uma mureta, ao longo da linha da coluna `c`, de f0 a f1: o tubo de cima e um montante na
     frente — de cima quase não aparece, de lado é a grade das fotos) */
  const gradeNaMureta = (G, Q, c, f0, f1, h, cor) => { const e = 0.03 / Math.max(0.05, G.larguraCel), ef = 0.03 / G.prof;
    A.quad(Q(c, f0, h + 0.42), Q(c, f1, h + 0.42), Q(c, f1, h + 0.48), Q(c, f0, h + 0.48), cor);
    A.quad(Q(c - e, f0 + ef, h), Q(c + e, f0 + ef, h), Q(c + e, f0 + ef, h + 0.48), Q(c - e, f0 + ef, h + 0.48), cor);
    A.quad(Q(c, f0, h), Q(c, f0 + 2 * ef, h), Q(c, f0 + 2 * ef, h + 0.48), Q(c, f0, h + 0.48), cor); };
  /* A VALA DA BOCA (o Y com os patamares atrás, `vomitorios.patamares`): o piso no nível da fileira da frente dela, as paredes
     dos lados subindo com os degraus, com a beira branca em cima (no satélite, a moldura branca), e no fundo a boca escura do
     túnel, com a parede clara da caixa por cima até o piso da fileira de trás; no meio, o corrimão */
  function desenharVala(G, i, k, f0, f1, hk, h0, sobe, Q, q4) {
    /* (nos módulos do Beira-Rio, cada caixa tem as fileiras dela: `G.pocoEm`) */
    const pt = G.pt || G.caixa, pc = G.pocoEm ? G.pocoEm(i, k) : null, kv0 = pc ? pc.k0 : G.vomK0, kv1 = pc ? pc.k1 : G.vomK0 + G.vomRows;
    /* (a caixa que começa na beira do lance — a do lance de cima do Beira-Rio, e a dos cadeirantes — é uma ESCADA metida entre
       as paredes: a boca abre no fundo, com o alto dela rente ao patamar, e o piso desce em degraus dali até o corredor da
       frente. Na foto IMG_3805 a caixa de cima é baixa — a boca escura com só uma faixa clara por cima —, e não um paredão) */
    const emDegraus = !!(pc && pc.degraus), hTopo = h0 + sobe * (kv1 + 0.5), hB = Math.max(h0, hTopo - (pt.boca || 2.4)),
      degrauEm = kk => h0 + (hB - h0) * (kk - kv0 + 1) / Math.max(1, kv1 - kv0);
    const hF = emDegraus ? degrauEm(k) : h0 + sobe * Math.max(0, kv0 - 0.5), cw = pt.corParede || G.vomParapeito, cb = pt.corBeira || '#f4f4f0';
    /* (`parapeito`: a parede da caixa sobe esses metros acima do degrau do lado, com a grade branca em cima — a foto da noite
       do dono, 23/12/2026: a caixa cor de areia passa da altura dos encostos) */
    const par = pt.parapeito || 0, cg = pt.corGrade || cb, grade = par && pt.grade !== false;
    q4(i, i + 1, f0, f1, hF, emDegraus ? tomL(pt.corPiso || '#a9a79f', k % 2 ? 1 : 0.96) : (pt.corPiso || '#a9a79f'));
    if (emDegraus) { const ha = k > kv0 ? degrauEm(k - 1) : h0; A.quad(Q(i, f0, ha), Q(i + 1, f0, ha), Q(i + 1, f0, hF), Q(i, f0, hF), tomL(pt.corPiso || '#a9a79f', 0.8)); }
    const wf = 0.16 / Math.max(0.05, G.larguraCel);
    /* (a caixa de `verga` — o Maracanã: o alto dela, `hCx`, e a parede dos lados em rampa até ele, `hW(f)`; sem verga, a parede
       acompanha o degrau do lado) */
    const hCx = pt.verga != null && !emDegraus ? hF + (pt.boca || 2.4) + pt.verga : null, fa = G.fK(kv0), fb = G.fK(kv1), hA = h0 + sobe * (kv0 + 0.5) + par;
    const hW = f => hCx == null ? hk + par : Math.max(hk + par, hA + (hCx - hA) * Math.max(0, Math.min(1, (f - fa) / ((fb - fa) || 1))));
    if (!G.noVomitorio(i - 1, k)) { A.quad(Q(i, f0, hF), Q(i, f1, hF), Q(i, f1, hW(f1)), Q(i, f0, hW(f0)), cw);
      A.quad(Q(i - wf, f0, hW(f0) + 0.02), Q(i - wf, f1, hW(f1) + 0.02), Q(i, f1, hW(f1) + 0.02), Q(i, f0, hW(f0) + 0.02), cb);
      if (grade) gradeNaMureta(G, Q, i - wf / 2, f0, f1, hk + par, cg); }
    if (!G.noVomitorio(i + 1, k)) { A.quad(Q(i + 1, f1, hF), Q(i + 1, f0, hF), Q(i + 1, f0, hW(f0)), Q(i + 1, f1, hW(f1)), cw);
      A.quad(Q(i + 1, f0, hW(f0) + 0.02), Q(i + 1, f1, hW(f1) + 0.02), Q(i + 1 + wf, f1, hW(f1) + 0.02), Q(i + 1 + wf, f0, hW(f0) + 0.02), cb);
      if (grade) gradeNaMureta(G, Q, i + 1 + wf / 2, f0, f1, hk + par, cg); }
    /* (a caixa do Maracanã, no fundo: a boca escura de `boca` m, a verga clara em cima até o alto da caixa e a laje, que sai
       `avanco` m pra frente da boca e entra `laje` m pra trás — com as paredes dos lados e a de trás fechando o que fica atrás
       da boca. Vista do campo, é a caixa de concreto com a boca escura das fotos, no alto de cada escada) */
    if (hCx != null && k === kv1 - 1) { const hb = hF + (pt.boca || 2.4), fr = f1 - (pt.avanco == null ? 0.5 : pt.avanco) / G.prof, ft = f1 + (pt.laje || 0) / G.prof, cl = pt.corLaje || cw, eL = 0.3;
      /* (a boca no fundo do lance fica 3 cm pra dentro: na beira de trás pode estar a mureta do anel seguinte — os camarotes) */
      const fm = kv1 >= G.N ? f1 - 0.03 / G.prof : f1;
      A.quad(Q(i, fm, hF), Q(i, fm, hb), Q(i + 1, fm, hb), Q(i + 1, fm, hF), G.vomCor);
      A.quad(Q(i, fm, hb), Q(i, fm, hCx), Q(i + 1, fm, hCx), Q(i + 1, fm, hb), cw);
      q4(i, i + 1, fr, ft, hCx, cl); q4(i, i + 1, fr, ft, hCx - eL, tomL(cl, 0.7));
      A.quad(Q(i, fr, hCx - eL), Q(i, fr, hCx), Q(i + 1, fr, hCx), Q(i + 1, fr, hCx - eL), tomL(cl, 0.94));
      if (ft > f1) { A.quad(Q(i, ft, hF), Q(i, ft, hCx), Q(i + 1, ft, hCx), Q(i + 1, ft, hF), cw);
        for (const [c, viz] of [[i, i - 1], [i + 1, i + 1]]) if (!G.noVomitorio(viz, k)) A.quad(Q(c, f1, hF), Q(c, ft, hF), Q(c, ft, hCx), Q(c, f1, hCx), cw); }
      for (const [c, viz] of [[i, i - 1], [i + 1, i + 1]]) if (!G.noVomitorio(viz, k)) A.quad(Q(c, fr, hCx - eL), Q(c, ft, hCx - eL), Q(c, ft, hCx), Q(c, fr, hCx), tomL(cl, 0.94)); }
    else if (k === kv1 - 1) { const hT = hk + sobe, hb = Math.min(hT, hF + (pt.boca || 2.4)), eF = 0.16 / G.prof;
      A.quad(Q(i, f1, hF), Q(i, f1, hb), Q(i + 1, f1, hb), Q(i + 1, f1, hF), G.vomCor);
      if (hT + par > hb + 0.01) A.quad(Q(i, f1, hb), Q(i, f1, hT + par), Q(i + 1, f1, hT + par), Q(i + 1, f1, hb), cw);
      q4(i, i + 1, f1, f1 + eF, hT + par + 0.02, cb);
      if (grade) { const e = 0.03 / Math.max(0.05, G.larguraCel);
        A.quad(Q(i, f1 + eF / 2, hT + par + 0.42), Q(i + 1, f1 + eF / 2, hT + par + 0.42), Q(i + 1, f1 + eF / 2, hT + par + 0.48), Q(i, f1 + eF / 2, hT + par + 0.48), cg);
        A.quad(Q(i + 0.5 - e, f1 + eF / 2, hT + par), Q(i + 0.5 + e, f1 + eF / 2, hT + par), Q(i + 0.5 + e, f1 + eF / 2, hT + par + 0.48), Q(i + 0.5 - e, f1 + eF / 2, hT + par + 0.48), cg); } }
    if (!pt.semCorrimao) for (const c of (pc ? [pc.c] : G.vomCentros)) if (c >= i && c < i + 1) { const e = 0.035 / Math.max(0.05, G.larguraCel); q4(c - e, c + e, f0, f1, hF + 0.9, pt.corCorrimao || '#eeeeea'); }
  }
  /* A SAÍDA DE TRÁS (recorte `saida`; o Presidente Vargas, 23/12/2026): o poço com a escada descendo pra fora, que no satélite
     é a caixa de degraus claros com a grade branca dos lados e na frente, entre as duas escadas de cima do Y sem boca do lado
     da tribuna; na foto da noite, a caixa cor de areia com a grade em cima. Da fileira da frente dela até o corredor de trás
     (`fundo`), a escada desce `desce` metros por fileira, em dois degraus; dos lados e na frente, a mureta (`parapeito`, com
     a grade branca em cima) */
  function desenharSaida(G, i, k, f0, f1, hk, h0, sobe, Q, q4, rc, fundo) {
    let kA = k; while (kA > 0 && ehSaida(G, i, kA - 1)) kA--;
    const dz = rc.desce == null ? 0.4 : rc.desce, par = rc.parapeito == null ? 0.55 : rc.parapeito, cw = rc.corParede || '#d8b45c', cb = rc.corBeira || '#f4f4f0',
      cp = rc.cor || '#d6d5cf', hTop = h0 + sobe * (kA - 0.5), j = k - kA, hA = hTop - dz * (j + 0.5), hB = hTop - dz * (j + 1), fm = (f0 + f1) / 2, hL = hk;
    q4(i, i + 1, f0, fm, hA, cp); q4(i, i + 1, fm, f1, hB, tomL(cp, 0.9));
    A.quad(Q(i, fm, hB), Q(i + 1, fm, hB), Q(i + 1, fm, hA), Q(i, fm, hA), tomL(cp, 0.8));
    if (j > 0) A.quad(Q(i, f0, hA), Q(i + 1, f0, hA), Q(i + 1, f0, hA + dz / 2), Q(i, f0, hA + dz / 2), tomL(cp, 0.8));
    const wf = 0.16 / Math.max(0.05, G.larguraCel);
    for (const [lado, viz] of [[i, i - 1], [i + 1, i + 1]]) if (!ehSaida(G, viz, k)) {
      A.quad(Q(lado, f0, hB), Q(lado, f1, hB), Q(lado, f1, hL + par), Q(lado, f0, hL + par), cw);
      const dl = lado === i ? -wf : wf; q4(Math.min(lado, lado + dl), Math.max(lado, lado + dl), f0, f1, hL + par + 0.02, cb);
      gradeNaMureta(G, Q, lado + dl / 2, f0, f1, hL + par, cb); }
    /* (no fim, na parede de trás, a passagem escura por onde a escada sai pra fora do estádio) */
    if (fundo) A.quad(Q(i, f1 - 0.02 / G.prof, hB), Q(i + 1, f1 - 0.02 / G.prof, hB), Q(i + 1, f1 - 0.02 / G.prof, hB + (rc.passagem || 2.3)), Q(i, f1 - 0.02 / G.prof, hB + (rc.passagem || 2.3)), G.vomCor || '#2a2d31');
    /* (a saída que acaba ANTES do corredor de trás — as bocas 01 e 02 da tribuna do Presidente Vargas, na foto da noite do dono,
       23/12/2026: a caixa cor de areia das fileiras de cima, com a porta escura do túnel na parede do fundo e a placa azul do
       setor em cima dela; a parede sobe até o piso de trás, com a beira e a grade branca) */
    else if (!ehSaida(G, i, k + 1)) { const fb = f1 - 0.02 / G.prof, hN = k < G.N - 1 ? hk + sobe : hk + sobe / 2, hp = Math.min(hN, hB + (rc.passagem || 2.3)), eF = 0.16 / G.prof;
      A.quad(Q(i, fb, hB), Q(i + 1, fb, hB), Q(i + 1, fb, hp), Q(i, fb, hp), G.vomCor || '#2a2d31');
      A.quad(Q(i, f1, hp), Q(i + 1, f1, hp), Q(i + 1, f1, hN + par), Q(i, f1, hN + par), cw);
      q4(i, i + 1, f1, f1 + eF, hN + par + 0.02, cb);
      A.quad(Q(i, f1 + eF / 2, hN + par + 0.42), Q(i + 1, f1 + eF / 2, hN + par + 0.42), Q(i + 1, f1 + eF / 2, hN + par + 0.48), Q(i, f1 + eF / 2, hN + par + 0.48), cb);
      /* `placa`: a placa do setor, uma só por caixa, na célula do meio, em cima da porta */
      if (rc.placa) { let ia = i, ib = i; while (ehSaida(G, ia - 1, k)) ia--; while (ehSaida(G, ib + 1, k)) ib++;
        const im = (ia + ib) / 2, lp = 0.6 / Math.max(0.05, G.larguraCel), fp = f1 - 0.03 / G.prof;
        if (im + lp >= i && im - lp <= i + 1) { const a = Math.max(i, im + 0.5 - lp), b = Math.min(i + 1, im + 0.5 + lp);
          A.quad(Q(a, fp, hp + 0.2), Q(b, fp, hp + 0.2), Q(b, fp, hp + 0.75), Q(a, fp, hp + 0.75), rc.placa); } } }
    if (j === 0) { const eF = 0.16 / G.prof;
      A.quad(Q(i, f0, hA), Q(i + 1, f0, hA), Q(i + 1, f0, hTop + par), Q(i, f0, hTop + par), cw);
      q4(i, i + 1, f0 - eF, f0, hTop + par + 0.02, cb);
      A.quad(Q(i, f0 - eF / 2, hTop + par + 0.42), Q(i + 1, f0 - eF / 2, hTop + par + 0.42), Q(i + 1, f0 - eF / 2, hTop + par + 0.48), Q(i, f0 - eF / 2, hTop + par + 0.48), cb); }
  }
  /* O FOSSO (recorte `fosso`): a célula some e fica o piso baixo, com a parede de concreto onde ele encosta nas cadeiras */
  function desenharFosso(G, i, k, f0, f1, hk, h0, sobe, Q, q4, rc) {
    const hF = rc.h == null ? h0 - 0.4 : rc.h, cw = rc.corParede || '#b9b6ad';
    q4(i, i + 1, f0, f1, hF, rc.cor || '#8d6a58');
    if (i > 0 && !ehFosso(G, i - 1, k)) A.quad(Q(i, f0, hF), Q(i, f1, hF), Q(i, f1, hk), Q(i, f0, hk), cw);
    if (i < G.n - 1 && !ehFosso(G, i + 1, k)) A.quad(Q(i + 1, f1, hF), Q(i + 1, f0, hF), Q(i + 1, f0, hk), Q(i + 1, f1, hk), cw);
    if (k < G.N - 1 && !ehFosso(G, i, k + 1)) A.quad(Q(i, f1, hF), Q(i + 1, f1, hF), Q(i + 1, f1, hk + sobe), Q(i, f1, hk + sobe), cw);
    if (k > 0 && !ehFosso(G, i, k - 1)) A.quad(Q(i + 1, f0, hF), Q(i, f0, hF), Q(i, f0, hk - sobe), Q(i + 1, f0, hk - sobe), cw);
    else if (k === 0) A.quad(Q(i + 1, f0, hF), Q(i, f0, hF), Q(i, f0, h0), Q(i + 1, f0, h0), cw);
  }
  /* O PORTÃO DO GRAMADO (`portoes` no trecho; o Maracanã, 23/12/2026): a célula `k` da vala (k = -1: o corredor da frente). O piso
     rente ao gramado; as paredes dos lados com a beira clara em cima, em rampa do alto do muro da frente até a laje — a face de
     dentro desce até o piso, a de fora até o degrau vizinho —; no fim, a parede do fundo com a porta dupla escura e a laje que sai
     `avanco` m pra frente dela, com a escada por cima */
  function desenharPortao(G, pg, i, k, f0, f1, hk, h0, sobe, Q, q4) {
    const hp = pg.piso == null ? 0.05 : pg.piso, fP = G.fK(pg.K), hL = h0 + sobe * pg.K, hM = h0 + (G.ma == null ? 1.1 : G.ma);
    const cw = pg.corParede || '#cfcbc0', cb = pg.corBeira || '#dcd8ce', cp = pg.corPiso || '#c4c1b8';
    const hW = f => hM + (hL - hM) * Math.max(0, Math.min(1, f / fP)), wf = 0.22 / Math.max(0.05, G.larguraCel);
    const dentro = ii => ii >= 0 && ii < G.n && G.portaoNaColuna(ii) === pg, hv = k < 0 ? h0 - 0.05 : hk - sobe / 2;
    q4(i, i + 1, f0, f1, hp, k % 2 ? cp : tomL(cp, 0.97));
    if (!dentro(i - 1)) { const c = i + wf;
      A.quad(Q(c, f0, hp), Q(c, f1, hp), Q(c, f1, hW(f1)), Q(c, f0, hW(f0)), cw);
      A.quad(Q(i, f1, hv), Q(i, f0, hv), Q(i, f0, hW(f0)), Q(i, f1, hW(f1)), cw);
      A.quad(Q(i, f0, hW(f0) + 0.02), Q(i, f1, hW(f1) + 0.02), Q(c, f1, hW(f1) + 0.02), Q(c, f0, hW(f0) + 0.02), cb);
      if (k < 0) A.quad(Q(i, 0, 0), Q(i, 0, hM), Q(c, 0, hM), Q(c, 0, 0), cw); }
    if (!dentro(i + 1)) { const c = i + 1 - wf;
      A.quad(Q(c, f1, hp), Q(c, f0, hp), Q(c, f0, hW(f0)), Q(c, f1, hW(f1)), cw);
      A.quad(Q(i + 1, f0, hv), Q(i + 1, f1, hv), Q(i + 1, f1, hW(f1)), Q(i + 1, f0, hW(f0)), cw);
      A.quad(Q(c, f0, hW(f0) + 0.02), Q(c, f1, hW(f1) + 0.02), Q(i + 1, f1, hW(f1) + 0.02), Q(i + 1, f0, hW(f0) + 0.02), cb);
      if (k < 0) A.quad(Q(c, 0, 0), Q(c, 0, hM), Q(i + 1, 0, hM), Q(i + 1, 0, 0), cw); }
    if (k !== pg.K - 1) return;
    const pw = (pg.larguraPorta || 3) / G.larguraCel / 2, hD = hp + (pg.porta || 2.3), hS = hD + 0.15, fl = fP - (pg.avanco == null ? 0.8 : pg.avanco) / G.prof;
    const cl = pg.corLaje || cb, cPorta = pg.corPorta || '#1f2226', a = Math.max(i, Math.min(i + 1, pg.ci - pw)), b = Math.max(i, Math.min(i + 1, pg.ci + pw));
    if (a > i) A.quad(Q(i, fP, hp), Q(i, fP, hS), Q(a, fP, hS), Q(a, fP, hp), cw);
    if (b > a) { A.quad(Q(a, fP, hp), Q(a, fP, hD), Q(b, fP, hD), Q(b, fP, hp), cPorta); A.quad(Q(a, fP, hD), Q(a, fP, hS), Q(b, fP, hS), Q(b, fP, hD), cw); }
    if (i + 1 > b) A.quad(Q(b, fP, hp), Q(b, fP, hS), Q(i + 1, fP, hS), Q(i + 1, fP, hp), cw);
    /* (o batente do meio da porta dupla) */
    { const e = 0.07 / Math.max(0.05, G.larguraCel), fm = fP - 0.03 / G.prof; if (pg.ci + e > i && pg.ci - e < i + 1) A.quad(Q(pg.ci - e, fm, hp), Q(pg.ci - e, fm, hD), Q(pg.ci + e, fm, hD), Q(pg.ci + e, fm, hp), tomL(cw, 0.8)); }
    /* a laje: a testa clara na frente, o forro escuro por baixo e o patamar em cima, rente ao primeiro degrau da escada
       (`corTesta`: a testa de outra cor — o túnel do meio do fundo do Maracanã, com a placa escura em cima da boca) */
    A.quad(Q(i, fl, hS), Q(i, fl, hL), Q(i + 1, fl, hL), Q(i + 1, fl, hS), pg.corTesta || cl);
    q4(i, i + 1, fl, fP, hS, tomL(cl, 0.62)); q4(i, i + 1, fl, fP, hL, tomL(cl, 0.95));
    /* (onde não há escada por cima, o espelho até a fileira de trás) */
    if (!G.escada(i, pg.K)) A.quad(Q(i, fP, hL), Q(i, fP, hL + sobe), Q(i + 1, fP, hL + sobe), Q(i + 1, fP, hL), CONCRETO_ESC);
  }
  const CADEIRAS = [], CORRIMAOS = [];
  function desenharLance(t, G, h0, h1, Q, corDe) {
    const { n, N, fc } = G, piso = t.corPiso || ficha.corPiso || '#c1bfb6', ferro = t.corAlambrado || ficha.corAlambrado || '#8b9297';
    const fr = fc > 0 ? Math.min(fc * 0.3, 0.32 / G.prof) : 0;
    const q4 = (i0, i1, f0, f1, h, c) => A.quad(Q(i0, f0, h), Q(i0, f1, h), Q(i1, f1, h), Q(i1, f0, h), c);
    for (let i = 0; i < n; i++) {
      const pgc = G.portaoNaColuna ? G.portaoNaColuna(i) : null;
      if (fc > 0) { if (pgc) desenharPortao(G, pgc, i, -1, 0, fc, h0, h0, (h1 - h0) / N, Q, q4);
        else { q4(i, i + 1, 0, fc, h0, i % 2 ? piso : tomL(piso, 0.975)); q4(i, i + 1, 0, fr, h0 + (G.ma == null ? 1.1 : G.ma), ferro); } }
      for (let k = 0; k < N; k++) {
        const f0 = G.fK(k), f1 = G.fK(k + 1), df = f1 - f0, sobe = (h1 - h0) / N, hk = h0 + sobe * (k + 0.5), hk1 = hk + sobe;
        const rc = recorteEm(G, i, k, f0, f1), escada = G.escada(i, k) || (!!rc && rc.tipo === 'escada');
        let corCad = null;   /* (a cor sorteada da cadeira desta célula: o espelho usa a mesma, sem sortear de novo) */
        { const pg = pgc && k < pgc.K ? pgc : null; if (pg) { desenharPortao(G, pg, i, k, f0, f1, hk, h0, sobe, Q, q4); continue; } }
        /* (os RECORTES da ficha, `recortes: [{ u0, u1, v0, v1, tipo }]` no quadro do gramado — o Presidente Vargas, 23/12/2026: o
           `fosso` é o vão grande na ponta de cada fundo, colado no gramado, sem degrau nenhum; o `plano`, o patamar sem cadeira
           da frente das laterais, o dos cadeirantes) */
        if (rc && rc.tipo === 'fosso') { desenharFosso(G, i, k, f0, f1, hk, h0, sobe, Q, q4, rc); continue; }
        if (rc && rc.tipo === 'saida') { desenharSaida(G, i, k, f0, f1, hk, h0, sobe, Q, q4, rc, false); continue; }
        if ((G.pt || G.caixa) && G.noVomitorio(i, k)) { desenharVala(G, i, k, f0, f1, hk, h0, sobe, Q, q4); continue; }
        if (G.noVomitorio(i, k)) { q4(i, i + 1, f0, f1, h0 - 0.02, G.vomCor);
          /* (a parede do fundo da boca: escura até o piso da fileira de cima e, dali, o parapeito claro com a placa — sem ela, por
             dentro da boca aparecia o vão debaixo da arquibancada) */
          if (k === G.vomK0 + G.vomRows - 1 && k < N - 1) { A.quad(Q(i, f1, h0), Q(i, f1, hk1 - sobe / 2), Q(i + 1, f1, hk1 - sobe / 2), Q(i + 1, f1, h0), G.vomCor);
            A.quad(Q(i, f1, hk1 - sobe / 2), Q(i, f1, hk1 + 1), Q(i + 1, f1, hk1 + 1), Q(i + 1, f1, hk1 - sobe / 2), G.vomParapeito);
            if (G.placa && G.naPlaca(i)) A.quad(Q(i, f1 - 0.004, hk1 + 0.05), Q(i, f1 - 0.004, hk1 + 0.8), Q(i + 1, f1 - 0.004, hk1 + 0.8), Q(i + 1, f1 - 0.004, hk1 + 0.05), G.placa); }
          continue; }
        /* o patamar de cada lado da boca em Y: o piso na altura do alto da caixa, a parede da frente e o degrau de trás */
        if (G.naPlataforma(i, k)) { const hT = h0 + sobe * (G.vomK0 + G.vomRows - 0.5); q4(i, i + 1, f0, f1, hT, G.corPatamar || G.vomParapeito);
          if (k === G.vomK0) A.quad(Q(i, f0, hk - sobe), Q(i, f0, hT + 1), Q(i + 1, f0, hT + 1), Q(i + 1, f0, hk - sobe), tomL(G.vomParapeito, 0.94));
          if (k === G.vomK0 + G.vomRows - 1 && k < N - 1) A.quad(Q(i, f1, hT), Q(i, f1, hT + sobe), Q(i + 1, f1, hT + sobe), Q(i + 1, f1, hT), CONCRETO_ESC);
          continue; }
        /* A ESCADA É DE CONCRETO LISO (dono, 14/11/2026: "refaça as escadas entre os blocos de arquibancada pra ficarem
           condizente com a realidade"): a faixa clara entre dois blocos de cadeiras, o degrau só um tom abaixo — antes
           saía tracejada de branco e cinza. Com `corEscada` (a escada pintada), a cor cheia e o degrau um tom abaixo. */
        if (escada) { const cpt = G.corEscadaEm && G.corEscadaEm(i, k), ce = cpt || t.corEscada || ficha.corEscada || '#c9c7be';
          /* (no patamar terracota o degrau de trás sai bem mais escuro: no satélite ele é listrado, um degrau claro e um escuro) */
          q4(i, i + 1, f0, f0 + df / 2, hk - sobe / 2, ce); q4(i, i + 1, f0 + df / 2, f1, hk, tomL(ce, cpt ? 0.78 : 0.92)); A.quad(Q(i, f0 + df / 2, hk - sobe / 2), Q(i, f0 + df / 2, hk), Q(i + 1, f0 + df / 2, hk), Q(i + 1, f0 + df / 2, hk - sobe / 2), t.corEspelhoEscada || ficha.corEspelhoEscada || CONCRETO_ESC); }
        else {
                    const liso = (G.semAssento && G.semAssento(i, k)) || (rc && rc.tipo === 'plano');
          /* (`corDegrau`: o piso debaixo das cadeiras — o Presidente Vargas, 23/12/2026: no satélite, entre uma fileira e outra de
             encostos claros, o que aparece é o vão escuro, não o concreto claro) */
          const base = liso ? ((rc && rc.cor) || t.corEscada || CONCRETO) : t.semCadeiras ? corDe(i, k) : tomL(deConcreto(t.corDegrau) ? t.corDegrau : CONCRETO, PECAS3D ? 0.8 : 1), degrau = liso ? base : tomL(base, (k % 2 ? 0.95 : 1) * (0.92 + 0.08 * k / N));
          q4(i, i + 1, f0, f1, hk, degrau);
          /* `espelhoPintado: true` (o tobogã do Souza): arquibancada de cimento pintada por inteiro, o espelho leva a cor do
             degrau em vez do concreto — sem isso o desenho pintado nos degraus sai desbotado visto de frente */
          if (t.semCadeiras && t.espelhoPintado) corCad = base;
          if (G.sobreVomitorio(i, k)) q4(i, i + 1, f0, f0 + df * 0.42, hk + 1, G.vomParapeito);   /* o parapeito em cima da boca */
          else if (!t.semCadeiras && !liso) { const c = corDe(i, k), luz = 0.9 + 0.1 * k / N; corCad = c;
            /* A CADEIRA DE VERDADE (`cadeiras: 'concha' | 'recolhivel'` na ficha ou no trecho; as peças da sessão dos modelos, 28/12/2026): uma por célula, virada pra frente do
               lance, na cor sorteada. Só pesa na hora de assar: o jogo mostra a imagem pronta */
            if (PECAS3D) { const V = q => q.isVector3 ? [q.x, q.y, q.z] : q, a0 = V(Q(i, f0 + df * 0.62, hk)), a1 = V(Q(i + 1, f0 + df * 0.62, hk)), lg = Math.hypot(a1[0] - a0[0], a1[2] - a0[2]), nC = Math.max(1, Math.round(lg / 0.8));   /* (na curva a célula abre: entram quantas cadeiras couberem) */
              for (let x = 0; x < nC; x++) { const fi = i + (x + 0.5) / nC, a = V(Q(fi, f0 + df * 0.62, hk)), b = V(Q(fi, f0, hk)); CADEIRAS.push({ nome: PECA_CADEIRA[tipoDaCadeira(ficha, t)], x: a[0], y: a[1], z: a[2], rumo: Math.atan2(-(b[2] - a[2]), b[0] - a[0]), escala: Math.min(1.95, lg / nC * 0.98 / 0.5), cor: tomL(c, luz) }); } } else {
            q4(i + 0.12, i + 0.88, f0 + df * 0.10, f0 + df * 0.58, hk + 0.45, tomL(c, luz * 0.94));     /* o assento */
            q4(i + 0.12, i + 0.88, f0 + df * 0.58, f0 + df * 0.80, hk + 0.9, tomL(c, Math.min(1.25, luz * 1.1)));  /* o encosto */
            /* (`encostoEmPe: true`: o encosto ganha a face de pé, virada pro campo, do assento até o alto dele — os camarotes do
               Castelão; dono, 22/12/2026: "Os camarotes ainda são diferentes da realidade". Visto do gramado, de baixo pra cima,
               o assento e o encosto deitados somem de lado e as fileiras saíam escuras; no print do meio do campo cada uma das
               três fileiras do primeiro nível é uma faixa branca de encostos de uns 8 px) */
            if (!t.semCadeiras) A.quad(Q(i + 0.12, f0 + df * 0.58, hk + 0.45), Q(i + 0.12, f0 + df * 0.58, hk + 0.9), Q(i + 0.88, f0 + df * 0.58, hk + 0.9), Q(i + 0.88, f0 + df * 0.58, hk + 0.45), tomL(c, Math.min(1.25, luz * 1.05))); } }
        }
        /* O CORRIMÃO das escadas (`corrimaos: true` na ficha; a peça dos modelos, de três degraus): um pedaço a cada três fileiras, do lado esquerdo de cada escada */
        if (PECAS3D && ficha.corrimaos && escada && k % 3 === 1 && k < N - 1 && !G.noVomitorio(i, k) && !(i > 0 && G.escada(i - 1, k))) { const V = q => q.isVector3 ? [q.x, q.y, q.z] : q, a = V(Q(i + 0.06, f0 + df * 0.5, hk - sobe)), b = V(Q(i + 0.06, f0, hk)); CORRIMAOS.push({ nome: 'corrimao_escada', x: a[0], y: a[1], z: a[2], rumo: Math.atan2(-(b[2] - a[2]), b[0] - a[0]), escala: Math.min(1.1, df * G.prof / 0.85) }); }
        /* AS ALÇAS (`alcas: true` ou `{ cor }` no trecho; o Presidente Vargas, 23/12/2026, a foto da noite do dono): na ponta de
           cada fileira, colada na escada, a alça branca em Π, de uns 0,85 m — as fileiras de montantes brancos dos dois lados de
           cada escada. De cima quase não aparecem (no satélite não se veem) */
        if (t.alcas && !escada && !t.semCadeiras && !(G.semAssento && G.semAssento(i, k)) && !(rc && rc.tipo === 'plano')) {
          const ca = t.alcas.cor || '#f2f2ee', e = 0.025 / Math.max(0.05, G.larguraCel), ef = 0.025 / G.prof, fa = f0 + df * 0.3, fb = f0 + df * 0.72, ha = hk + 0.85;
          const ehEsc = ii => { if (ii < 0 || ii >= n) return false; if (G.pt ? G.tipoY(ii, k) === 'escada' : G.escada(ii, k)) return true;
            const r = ficha.recortes && recorteEm(G, ii, k, f0, f1); return !!r && r.tipo === 'escada'; };
          for (const [viz, c] of [[i - 1, i + 0.07], [i + 1, i + 0.93]]) if (ehEsc(viz)) {
            for (const fp of [fa, fb]) { A.quad(Q(c - e, fp, hk), Q(c + e, fp, hk), Q(c + e, fp, ha), Q(c - e, fp, ha), ca); A.quad(Q(c, fp - ef, hk), Q(c, fp + ef, hk), Q(c, fp + ef, ha), Q(c, fp - ef, ha), ca); }
            A.quad(Q(c, fa, ha - 0.05), Q(c, fb, ha - 0.05), Q(c, fb, ha), Q(c, fa, ha), ca); } }
        /* AS MURETAS DOS LADOS (`muretaLados: { alt, cor, corTopo }` no trecho; a mesma foto): a parede baixa pintada que fecha o
           setor nas duas pontas, do muro do gramado até o alto, com o topo branco */
        if (t.muretaLados && (i === 0 || i === n - 1)) { const ml = t.muretaLados, alt = ml.alt || 1, cm = ml.cor || '#c9683f', ct = ml.corTopo || '#f2f2ee', e = 0.06 / Math.max(0.05, G.larguraCel);
          for (const c of (n === 1 ? [0, 1] : i === 0 ? [0] : [n])) { const hb = k ? hk - sobe : h0 - 0.05;
            A.quad(Q(c, f0, hb), Q(c, f1, hb), Q(c, f1, hk + alt), Q(c, f0, hk + alt), cm); q4(c - e, c + e, f0, f1, hk + alt + 0.01, ct);
            if (k === 0 && fc > 0) { A.quad(Q(c, 0, h0 - 0.05), Q(c, fc, h0 - 0.05), Q(c, fc, h0 + alt), Q(c, 0, h0 + alt), cm); q4(c - e, c + e, 0, fc, h0 + alt + 0.01, ct); } } }
        /* o espelho do degrau (a face de pé entre uma fileira e a outra): concreto; com `corEspelho` (o Independência), a cor
           do encosto das cadeiras, que é o que se vê de frente nas fotos — de cima ele não aparece */
        /* (debaixo de cadeira o espelho é concreto; quem dá a cor vista de frente é o encosto da cadeira. Antes o espelho saía no tom dela) */
        /* (`corEspelho` também aceita uma função de `f`, de 0 na frente a 1 no fundo — e da cor do degrau, com `espelhoPintado`, pra letra
           pintada passar pro espelho (a Boca do Lobo): a bacia do Santa Cruz de Ribeirão, 26/12/2026, tem
           o espelho pintado em faixas e o piso no cimento gasto: de frente ela é listrada, de cima é bege) */
        /* (`corEspelhoEscada`: a escada pintada por inteiro, com a face de pé também na cor — as amarelas da Ilha do Retiro, 25/12/2026) */
        const espelho = !escada && !t.semCadeiras ? CONCRETO_ESC : escada ? (t.corEspelhoEscada || ficha.corEspelhoEscada || CONCRETO_ESC) : typeof t.corEspelho === 'function' ? t.corEspelho((k + 1.5) / N, corCad) : (t.corEspelho || (!t.semCadeiras && ficha.corEspelho) || (corCad ? tomL(corCad, 0.82) : CONCRETO_ESC));
        if (k < N - 1 && !G.noVomitorio(i, k + 1) && !ehVao(G, i, k + 1)) A.quad(Q(i, f1, hk), Q(i, f1, hk1), Q(i + 1, f1, hk1), Q(i + 1, f1, hk), espelho);
        if (k === N - 1 && G.fb) A.quad(Q(i, f1, hk), Q(i, f1, h1), Q(i + 1, f1, h1), Q(i + 1, f1, hk), espelho);
      }
      /* (o corredor de trás, plano, no alto da última fileira) */
      if (G.fb) { const rf = recorteNoFundo(G, i);
        if (rf && rf.tipo === 'saida') desenharSaida(G, i, N, G.fK(N), 1, h1, h0, (h1 - h0) / N, Q, q4, rf, true);
        else q4(i, i + 1, G.fK(N), 1, h1, i % 2 ? piso : tomL(piso, 0.975)); }
    }
    /* (os corrimãos no meio das escadas do Y: um tubo claro, na altura da mão, com um montante a cada duas fileiras) */
    if (G.pt) for (const [cm, ka, kb] of G.corrimaos()) for (let k = Math.max(0, ka); k < Math.min(N, kb); k++) {
      const f0 = G.fK(k), f1 = G.fK(k + 1), sobe = (h1 - h0) / N, hk = h0 + sobe * (k + 0.5), c = cm(k), e = 0.035 / Math.max(0.05, G.larguraCel), cr = G.pt.corCorrimao || '#eeeeea';
      if (c < 0 || c > n) continue;
      { const r = ficha.recortes && recorteEm(G, Math.max(0, Math.min(n - 1, Math.floor(c))), k, f0, f1); if (r && r.tipo !== 'plano' && r.tipo !== 'escada') continue; }
      q4(c - e, c + e, f0, f1, hk + 0.85, cr);
      if (k % 2 === 0) A.quad(Q(c - e, (f0 + f1) / 2, hk - sobe / 2), Q(c + e, (f0 + f1) / 2, hk - sobe / 2), Q(c + e, (f0 + f1) / 2, hk + 0.85), Q(c - e, (f0 + f1) / 2, hk + 0.85), cr); }
    /* OS FERROS DE PROTEÇÃO no meio do lance (o Presidente Vargas; dono, 17/11/2026: "A imagem dá impressão de dois andares mas
       não é: o estádio tem ferros de proteção no meio da arquibancada"): `grade: { f, cor, alt }` no trecho — o corrimão corrido
       ao longo de uma fileira (por padrão, a do alto das bocas), aberto nas escadas e nas bocas, com um montante a cada 3 lugares. */
    if (t.grade) { const gr = t.grade, kg = Math.max(1, Math.min(N - 1, gr.f != null ? Math.round(gr.f * N) : (G.vomCentros.length ? G.vomK0 + G.vomRows : Math.round(N / 2))));
      const sobe = (h1 - h0) / N, fg = G.fK(kg), hg = h0 + sobe * (kg + 0.5), alt = gr.alt || 1, cg = gr.cor || '#f1f1ee', e = 0.14 / G.prof;
      for (let i = 0; i < n; i++) { if (G.escada(i, kg) || G.noVomitorio(i, kg) || G.noVomitorio(i, kg - 1) || (G.pt && G.escada(i, kg - 1))) continue;
        { const r = ficha.recortes && recorteEm(G, i, kg, fg, G.fK(kg + 1)); if (r && r.tipo !== 'plano') continue; }
        A.quad(Q(i, fg, hg + alt - 0.1), Q(i + 1, fg, hg + alt - 0.1), Q(i + 1, fg, hg + alt), Q(i, fg, hg + alt), cg); q4(i, i + 1, fg, fg + e, hg + alt, cg);
        A.quad(Q(i, fg, hg + alt * 0.5 - 0.05), Q(i + 1, fg, hg + alt * 0.5 - 0.05), Q(i + 1, fg, hg + alt * 0.5 + 0.05), Q(i, fg, hg + alt * 0.5 + 0.05), cg);
        if (i % 3 === 0) A.quad(Q(i, fg, hg), Q(i + 0.14, fg, hg), Q(i + 0.14, fg, hg + alt), Q(i, fg, hg + alt), cg); } }
    /* A GRADE DO ALTO (o Presidente Vargas; dono, 17/11/2026: "A parte mais alta da arquibancada é de grade, e não azul"):
       `gradeFundo: { alt, cor }` no trecho — a tela de arame em cima do muro de trás, com um poste a cada 4 lugares e três fios. */
    if (t.gradeFundo) { const gf = t.gradeFundo, alt = gf.alt || 2.5, cg = gf.cor || '#eef0f0', hb = h1 + (t.parapeito == null ? 1.2 : t.parapeito), e = 0.12 / G.prof;
      for (let i = 0; i < n; i++) { for (const y of [1, 0.66, 0.33]) A.quad(Q(i, 1, hb + alt * y - 0.07), Q(i + 1, 1, hb + alt * y - 0.07), Q(i + 1, 1, hb + alt * y), Q(i, 1, hb + alt * y), cg);
        q4(i, i + 1, 1 - e, 1, hb + alt, cg);
        if (i % 4 === 0) A.quad(Q(i, 1, hb), Q(i + 0.16, 1, hb), Q(i + 0.16, 1, hb + alt), Q(i, 1, hb + alt), cg); } }
  }
  /* A PAREDE DE TRÁS DE UMA CÉLULA DO ANEL (o fundo do lance com `paredeAtras` ou a fachada do último anel): placas de metal,
     tigela, vitral, montantes. Fica numa função porque a FACHADA SOLTA (o Castelão, 22/12/2026: nos prints de dentro, atrás da
     última fileira do lance de cima vem o muro com a viga e, entre ela e a cobertura, a faixa clara da fachada, uns 6 m mais pra
     fora — a fachada não é o fundo da arquibancada) usa o mesmo desenho num contorno próprio. `p(ang, f, h)`: o ponto (f = 1 é a
     parede; 1 + m/prof fica m metros pra fora); `lc`: a largura da célula em metros; `ultima`: vale a fachada da ficha */
  /* O PERFIL DA FACHADA (o Castelão; dono, 22/12/2026, com a foto da esplanada norte circulada: "Observe o formato dessa
     fachada pra replicar melhor"; e o corte do projeto): a fachada não é uma parede a prumo. Embaixo, o TÉRREO recuado e
     escuro, com a laje do primeiro piso saindo em faixa clara; em cima dele o forro, e daí a FAIXA de placas de inox furadas,
     a prumo, `faixa.sai` metros pra fora do contorno, em `faixa.fileiras` fileiras até `faixa.ate`; e o CAPUZ, que a partir
     de `capuz.de` deita pra dentro num arco de círculo (a prumo embaixo e cada vez mais deitado) até a beira da cobertura,
     `capuz.entra` metros pra dentro, na altura `fachada.h` (as placas claras seguem pela curva até `faixa.ate`; dali pra
     cima o capuz é escuro). Atrás de cada treliça a faixa abre num vão escuro (`fachada.celas: { folga, n }` alinha as placas
     com as treliças: o vão de `folga` metros centrado em cada uma e `n` placas entre duas).
     `perfil: { base: { ate, recuo, cor, corForro, lajes: [[de, ate, sai, cor], ...] }, faixa: { ate, sai, fileiras, cor, cor2,
     junta, fundo, corFolga, corLado }, capuz: { entra, fatias, cor, grade: { cor, cada } } }` */
  const FCH = ficha.fachada || null;
  /* (quanto a corda de fora da treliça da fachada fica pra fora do contorno numa altura — o `caminho` dela) */
  const trelicaFora = h => { const cm = FCH && FCH.pilares && FCH.pilares.trelica && FCH.pilares.trelica.caminho; if (!cm) return 0;
    if (h <= cm[0][1]) return cm[0][0]; for (let q = 1; q < cm.length; q++) if (h <= cm[q][1]) { const [d0, h0] = cm[q - 1], [d1, h1] = cm[q]; return d0 + (d1 - d0) * (h - h0) / ((h1 - h0) || 1); }
    return cm[cm.length - 1][0]; };
  /* (`vitral.envolve`: o vidro vai POR FORA das treliças — o Castelão; dono, 22/12/2026: "a treliça da área da fachada de vidro
     verde passa por dentro do vidro, ela é uma treliça com o layout igual o das demais" — colado na corda de fora delas, esses
     metros pra fora, do pé do vidro até o alto) */
  const offVitral = (vt, h, hT) => { if (vt.envolve != null) return trelicaFora(Math.min(h, hT)) + vt.envolve;
    const hb = vt.base || 7, uc = vt.uc == null ? 0.3 : vt.uc, pe = vt.pe || 1.5, oMax = pe + (vt.m || 4.5), tp = vt.topo == null ? 3.5 : vt.topo, u = Math.min(1, Math.max(0, (h - hb) / (hT - hb)));
    return u < uc ? pe + (oMax - pe) * Math.sqrt(Math.max(0, 1 - ((uc - u) / uc) ** 2)) : tp + (oMax - tp) * Math.sqrt(Math.max(0, 1 - ((u - uc) / (1 - uc)) ** 2)); };
  /* (o arco do capuz: a prumo em `de`, passando por (`sai` - `entra`, `fachada.h`) — raio rho, ângulo final te) */
  const arcoCapuz = () => { const pf = FCH.perfil, fx = pf.faixa || {}, cz = pf.capuz || {}, dF = fx.sai == null ? 4 : fx.sai, d0 = cz.de == null ? (fx.ate || 22) : cz.de, hT = FCH.h || 34, ent = cz.entra || 6, H = hT - d0;
    const rho = (H * H + ent * ent) / (2 * ent); return { dF, d0, hT, rho, te: Math.asin(Math.min(1, H / rho)) }; };
  const offPerfil = h => { const A = arcoCapuz(); if (h <= A.d0) return A.dF; const s = Math.min(1, (h - A.d0) / A.rho); return A.dF - A.rho * (1 - Math.sqrt(1 - s * s)); };
  const naVitral = ang => { const fv = FCH && FCH.vitral, am = ((ang % 360) + 360) % 360; return !!fv && am >= fv.de && am <= fv.ate; };
  /* (o raio da fachada solta numa altura: o anel de vidro claro da volta de dentro encosta nele por dentro) */
  const raioFachadaEm = (ang, h) => raioDe(ang, FCH.contorno) + (naVitral(ang) ? offVitral(FCH.vitral, h, FCH.h || 34) : FCH.perfil ? offPerfil(h) : 0);
  /* o térreo recuado do perfil, com as lajes saindo em faixa e o forro em cima, até `dTopo` (a faixa de placas ou o vidro) */
  const basePerfil = (a0, a1, p, F, hTopo, dTopo) => { const bb = FCH.perfil.base || {}, dB = bb.recuo || 0, cfo = bb.corForro || '#5e6366';
    Pm.quad(p(a0, F(dB), 0), p(a1, F(dB), 0), p(a1, F(dB), hTopo), p(a0, F(dB), hTopo), bb.cor || '#34383b');
    for (const [l0, l1, ls, lcor] of bb.lajes || []) { if (l1 > hTopo) continue;
      Pm.quad(p(a0, F(dB + ls), l0), p(a1, F(dB + ls), l0), p(a1, F(dB + ls), l1), p(a0, F(dB + ls), l1), lcor);
      Pm.quad(p(a0, F(dB), l1), p(a1, F(dB), l1), p(a1, F(dB + ls), l1), p(a0, F(dB + ls), l1), lcor);
      Pm.quad(p(a0, F(dB + ls), l0), p(a1, F(dB + ls), l0), p(a1, F(dB), l0), p(a0, F(dB), l0), cfo); }
    Pm.quad(p(a0, F(dB), hTopo), p(a1, F(dB), hTopo), p(a1, F(dTopo), hTopo), p(a0, F(dTopo), hTopo), cfo); };
  function fachadaCel(a0, a1, i, p, pos, prof, lc, h1, hfa, hfb, cf2, t, ultima) {
    /* OS PAINÉIS DE METAL DA FACHADA (o Castelão; dono, 18/11/2026: "parece um metal encaixado um no outro entre as
       treliças"): `paineis: { alt, larg, cor, cor2, junta }` no trecho (ou em `fachada.paineis`, pro último anel) — a
       parede de fora em fileiras de placas de `alt` × `larg` metros, em xadrez de dois tons, com a sombra da placa de
       cima na beira de baixo de cada fileira (uma encaixada na outra, como escama) */
    const pn = t.paineis !== undefined ? t.paineis : (ultima && ficha.fachada ? ficha.fachada.paineis : null);
    /* A FACHADA EM TIGELA (o Castelão; dono, 22/12/2026, com as fotos aéreas: "replique fielmente"): com `fachada.bojo:
       { m, ate }` a parede de fora do último anel não sobe a prumo — sai quase reta do chão e vai abrindo pra fora até
       `m` metros na altura `ate` (onde encosta na beira da cobertura), como uma tigela; as placas e o vidro seguem a curva.
       `base: [altura, cor]`: embaixo, até essa altura, o rodapé escuro das entradas (as fotos de fora) */
    const pfF = ultima && FCH && FCH.perfil;
    const bjF = ultima && ficha.fachada && ficha.fachada.bojo, fB = h => bjF ? 1 + bjF.m * (1 - Math.cos(Math.PI / 2 * Math.min(1, h / (bjF.ate || 38)))) / prof : 1;
    if (pn && !pfF) { const nf = Math.max(1, Math.round(Math.max(hfa, hfb) / (pn.alt || 3))), cp = Math.max(1, Math.round((pn.larg || 3) / lc)), sai = 0.12 / prof;
      for (let r = 0; r < nf; r++) { const fa0 = hfa * r / nf, fa1 = hfa * (r + 1) / nf, fb0 = hfb * r / nf, fb1 = hfb * (r + 1) / nf, c = bjF && bjF.base && fa1 <= bjF.base[0] + 0.5 ? bjF.base[1] : (r + Math.floor(i / cp)) % 2 ? pn.cor : (pn.cor2 || pn.cor);
        Pm.quad(p(a0, fB(fa0), fa0), p(a1, fB(fb0), fb0), p(a1, fB(fb1), fb1), p(a0, fB(fa1), fa1), c);
        Pm.quad(p(a0, fB(fa0) + sai, fa0), p(a1, fB(fb0) + sai, fb0), p(a1, fB(fb0 + 0.3) + sai, fb0 + 0.3), p(a0, fB(fa0 + 0.3) + sai, fa0 + 0.3), pn.junta || '#6d7276'); } }
    /* O VITRAL (o Castelão; dono, 22/12/2026, com cinco fotos de fora: "Essa parte central é um vitral verde"): `vitral:
       { base, pe, m, topo, cor, cor2, corBase, nervura: { cada, cor }, pes: { cor, abre } }` no trecho. Embaixo, até `base`,
       o térreo recuado e escuro; dali pra cima a parede de vidro é uma ALMOFADA — sai `pe` metros pra fora da fachada,
       estufa até `pe + m` no meio e volta pra `topo` lá em cima, rente à beira da cobertura —, verde-escura embaixo e mais
       clara em cima (o céu no vidro), cortada pelas nervuras brancas curvas; de cada nervura descem dois pés brancos em V
       até as sapatas no chão */
    /* (o vitral pode vir também da ficha, `fachada.vitral: { de, ate, ... }`, valendo pra qualquer trecho do último anel nesse
       arco — o vitral de verdade passa por cima da divisa dos lances) */
    /* A FACHADA COMUM, NO PERFIL DA FICHA (`perfil: { base, faixa, capuz }`): o térreo recuado, a faixa de placas e o capuz
       escuro com a grade. `hMin`: só dali pra cima, sem o térreo (as pontas do vitral, em cima do vidro que desce em curva) */
    const faixasPerfil = (a0, a1, hMin) => { const pf = pfF, fx = pf.faixa || {}, cz = pf.capuz || {}, F = d => 1 + d / prof, A = arcoCapuz(), dF = A.dF, h2 = fx.ate || 22, hB = (pf.base && pf.base.ate) || 9.5, jt = fx.junta || '#73787b';
      if (hMin == null) basePerfil(a0, a1, p, F, hB, dF);
      /* as faixas do perfil, de baixo pra cima: a reta até `capuz.de` e o arco em `capuz.fatias` pedaços, cortadas nas divisas
         das fileiras de placas e em `faixa.ate` (a normal da curva leva a grade e as juntas um palmo pra fora) */
      const nf = fx.fileiras || 2, nc = cz.fatias || 10, g = cz.grade || {}, cg = g.cor || '#9aa1a4';
      const hBx = hMin == null ? hB : Math.max(hB, hMin), corte = new Set([hBx, h2, A.hT]); for (let r = 1; r < nf; r++) corte.add(hB + (h2 - hB) * r / nf);
      if (A.d0 > hB) corte.add(A.d0); for (let r = 1; r < nc; r++) corte.add(A.d0 + A.rho * Math.sin(A.te * r / nc));
      const hs = [...corte].filter(h => h >= hBx - 1e-6 && h <= A.hT + 1e-6).sort((x, y) => x - y);
      const nor = h => { if (h <= A.d0) return [1, 0]; const t = Math.asin(Math.min(1, (h - A.d0) / A.rho)); return [Math.cos(t), Math.sin(t)]; };
      const fora = (h, s) => { const [nx, ny] = nor(h); return [h + s * ny, offPerfil(h) + s * nx]; };
      const fileira = h => Math.min(nf - 1, Math.floor((h - hB) / ((h2 - hB) / nf) + 1e-6));
      let hz = 0;
      for (let k = 0; k + 1 < hs.length; k++) { const y0 = hs[k], y1 = hs[k + 1], o0 = offPerfil(y0), o1 = offPerfil(y1), meio = (y0 + y1) / 2;
        if (meio < h2) {
          /* as PLACAS (no vão da treliça, recuadas e escuras, com as beiras virando pra dentro) */
          const r = fileira(meio), pe0 = hB + (h2 - hB) * r / nf, topoFil = hB + (h2 - hB) * (r + 1) / nf, fr = fx.moldura || '#cdd1d2', em = fx.molduraAlt || 0.22;
          /* (a MOLDURA clara de cada fileira de placas, embaixo e em cima: na foto da esplanada é o risco claro que contorna a
             faixa e a divide no meio) */
          const moldura = (d, aa0, aa1) => { if (Math.abs(y1 - topoFil) < 1e-6) { const [za, ea] = fora(y1 - em, d), [zb, eb] = fora(y1, d); Pm.quad(p(aa0, F(ea), za), p(aa1, F(ea), za), p(aa1, F(eb), zb), p(aa0, F(eb), zb), fr); }
            if (Math.abs(y0 - pe0) < 1e-6) { const [za, ea] = fora(y0, d), [zb, eb] = fora(y0 + em, d); Pm.quad(p(aa0, F(ea), za), p(aa1, F(ea), za), p(aa1, F(eb), zb), p(aa0, F(eb), zb), fr); } };
          if (t.folga) { const fu = fx.fundo || 1.6, cl = fx.corLado || '#5b6064';
            Pm.quad(p(a0, F(o0 - fu), y0), p(a1, F(o0 - fu), y0), p(a1, F(o1 - fu), y1), p(a0, F(o1 - fu), y1), fx.corFolga || '#2b2e31');
            moldura(0.06 - fu, a0, a1);
            for (const aa of [a0, a1]) Pm.quad(p(aa, F(o0 - fu), y0), p(aa, F(o0), y0), p(aa, F(o1), y1), p(aa, F(o1 - fu), y1), cl);
            if (Math.abs(y1 - h2) < 1e-6) Pm.quad(p(a0, F(o1 - fu), y1), p(a1, F(o1 - fu), y1), p(a1, F(o1), y1), p(a0, F(o1), y1), cl); }
          else { const cp = fx.colunas || 1;
            Pm.quad(p(a0, F(o0), y0), p(a1, F(o0), y0), p(a1, F(o1), y1), p(a0, F(o1), y1), (r + i) % 2 ? (fx.cor || '#b5babc') : (fx.cor2 || fx.cor || '#aab0b2'));
            moldura(0.06, a0, a1);
            /* (as juntas de pé entre as placas: `faixa.colunas` placas por pedaço, a junta da beira mais grossa) */
            const [z0, e0] = fora(y0, 0.06), [z1, e1] = fora(y1, 0.06);
            for (let c = 0; c < cp; c++) { const m0 = a0 + (a1 - a0) * c / cp, w = (a1 - a0) * (c ? 0.1 : 0.16) / lc;
              Pm.quad(p(m0, F(e0), z0), p(m0 + w, F(e0), z0), p(m0 + w, F(e1), z1), p(m0, F(e1), z1), c ? jt : fr); } } }
        else {
          /* o CAPUZ escuro, com a grade clara dos caixilhos */
          Pm.quad(p(a0, F(o0), y0), p(a1, F(o0), y0), p(a1, F(o1), y1), p(a0, F(o1), y1), cz.cor || '#454b4f');
          const [z0, e0] = fora(y0, 0.08), [z1, e1] = fora(y1, 0.08);
          for (const fm of [0, 0.5]) { const m0 = a0 + (a1 - a0) * fm, m1 = m0 + (a1 - a0) * Math.min(0.12, 0.13 / lc);
            Pm.quad(p(m0, F(e0), z0), p(m1, F(e0), z0), p(m1, F(e1), z1), p(m0, F(e1), z1), cg); }
          if (hz++ % (g.cada || 2) === 0) { const [zb, eb] = fora(y0 + (y1 - y0) * 0.16, 0.08);
            Pm.quad(p(a0, F(e0), z0), p(a1, F(e0), z0), p(a1, F(eb), zb), p(a0, F(eb), zb), cg); } } }
    };
    const fvt = ultima && ficha.fachada && ficha.fachada.vitral, amd = (((a0 + a1) / 2 % 360) + 360) % 360;
    const vtz = t.vitral || (fvt && amd >= fvt.de && amd <= fvt.ate ? fvt : null);
    if (vtz) { const vt = vtz, hb = vt.base || 7, nr = 14,
      /* (o perfil do vidro é um BARRIL DEITADO — a foto da esplanada, 22/12/2026: sai `pe` m pra fora em cima do térreo,
         estufa em arco até `pe + m` a `uc` da altura e daí rola pra dentro em quarto de elipse até `topo`, chegando deitado
         na beira da cobertura) */
        oF = (h, hT) => offVitral(vt, h, hT);
      /* AS PONTAS ARREDONDADAS (a foto de frente do vitral e o satélite, 22/12/2026: o barril de vidro não termina num corte reto —
         nas duas pontas ele fecha em curva e encosta no perfil do resto da fachada). `vitral.ponta`: em quantos metros, de cada
         ponta do pedaço de vidro (`pontaVt` na célula), o vidro vai do perfil da fachada até o barril inteiro, em quarto de
         círculo na planta. Embaixo de `perfil.base.ate` o perfil é o térreo, no contorno; dali pra cima, a faixa e o capuz */
      const pv = t.pontaVt, Wp = pv && vt.ponta ? vt.ponta * (a1 - a0) / (lc || 1) : 0, hBp = pfF ? ((pfF.base && pfF.base.ate) || 9.5) : 0;
      const gP = ang => { if (!Wp) return 1; const x = Math.min(1, Math.max(0, Math.min(ang - pv[0], pv[1] - ang) / Wp)); return Math.sqrt(Math.max(0, 1 - (1 - x) ** 2)); };
      const alvo = (h, cima) => !pfF ? 0 : (h < hBp - 1e-6 || (Math.abs(h - hBp) <= 1e-6 && !cima)) ? ((pfF.base && pfF.base.recuo) || 0) : offPerfil(h);
      const oG = (ang, h, hT, cima) => { const g = gP(ang); if (g >= 1) return oF(h, hT); const b = alvo(h, cima); return b + (oF(h, hT) - b) * g; };
      const naPonta = Wp && (a0 < pv[0] + Wp - 1e-9 || a1 > pv[1] - Wp + 1e-9), ns = naPonta ? 6 : 1, hS = (ang) => hfa + (hfb - hfa) * (ang - a0) / ((a1 - a0) || 1);
      /* (`vitral.pontaAlt`: a ponta arredondada também NA ALTURA — a foto de frente do vitral: o alto do vidro desce em quarto
         de elipse nas duas pontas, do topo até essa altura bem na ponta, na mesma largura `ponta`; em cima dele, a fachada comum) */
      const hG = ang => { const H = hS(ang); if (vt.pontaAlt == null) return H; const g = gP(ang); return g >= 1 ? H : vt.pontaAlt + (H - vt.pontaAlt) * g; };
      /* (com o perfil da ficha, embaixo do vidro vem o mesmo térreo recuado do resto da volta, com as lajes) */
      if (pfF) for (let q = 0; q < ns; q++) { const s0 = a0 + (a1 - a0) * q / ns, s1 = a0 + (a1 - a0) * (q + 1) / ns; basePerfil(s0, s1, p, d => 1 + d / prof, hb, oG((s0 + s1) / 2, hb, hS((s0 + s1) / 2), false)); }
      else { Pm.quad(p(a0, 1 - 1 / prof, 0), p(a1, 1 - 1 / prof, 0), p(a1, 1 - 1 / prof, hb), p(a0, 1 - 1 / prof, hb), vt.corBase || '#2b2f31');
        Pm.quad(p(a0, 1 - 1 / prof, hb), p(a1, 1 - 1 / prof, hb), p(a1, 1 + oF(hb, hfb) / prof, hb), p(a0, 1 + oF(hb, hfa) / prof, hb), vt.corBase || '#2b2f31'); }
      if (!naPonta) for (let r = 0; r < nr; r++) { const ya0 = hb + (hfa - hb) * r / nr, ya1 = hb + (hfa - hb) * (r + 1) / nr, yb0 = hb + (hfb - hb) * r / nr, yb1 = hb + (hfb - hb) * (r + 1) / nr;
        const k = r / (nr - 1), c = new THREE.Color(vt.cor || '#24413a').lerp(new THREE.Color(vt.cor2 || '#5d7d78'), k * k).getStyle();
        Pm.quad(p(a0, 1 + oF(ya0, hfa) / prof, ya0), p(a1, 1 + oF(yb0, hfb) / prof, yb0), p(a1, 1 + oF(yb1, hfb) / prof, yb1), p(a0, 1 + oF(ya1, hfa) / prof, ya1), c); }
      else for (let q = 0; q < ns; q++) { const s0 = a0 + (a1 - a0) * q / ns, s1 = a0 + (a1 - a0) * (q + 1) / ns, H0 = hS(s0), H1 = hS(s1), G0 = hG(s0), G1 = hG(s1), Gm = Math.min(G0, G1);
        /* (na ponta, as fileiras nas mesmas alturas dos dois lados do pedaço, até o topo mais baixo dos dois — o resto vai num
           pedaço só, inclinado —, cortadas também na beira do térreo, onde o vidro encontra a laje da faixa; a cor pela altura,
           igual à do vidro do lado) */
        const ct = new Set(); for (let r = 0; r <= nr; r++) ct.add(hb + (Gm - hb) * r / nr); if (hBp > hb && hBp < Gm) ct.add(hBp);
        const ys = [...ct].sort((x, y) => x - y), corH = h => { const k = Math.min(1, Math.max(0, (h - hb) / ((Math.max(H0, H1) - hb) || 1))); return new THREE.Color(vt.cor || '#24413a').lerp(new THREE.Color(vt.cor2 || '#5d7d78'), k * k).getStyle(); };
        for (let r = 0; r + 1 < ys.length; r++) { const y0 = ys[r], y1 = ys[r + 1];
          Pm.quad(p(s0, 1 + oG(s0, y0, H0, true) / prof, y0), p(s1, 1 + oG(s1, y0, H1, true) / prof, y0), p(s1, 1 + oG(s1, y1, H1, false) / prof, y1), p(s0, 1 + oG(s0, y1, H0, false) / prof, y1), corH((y0 + y1) / 2)); }
        if (Math.max(G0, G1) > Gm + 1e-6) Pm.quad(p(s0, 1 + oG(s0, Gm, H0, true) / prof, Gm), p(s1, 1 + oG(s1, Gm, H1, true) / prof, Gm), p(s1, 1 + oG(s1, G1, H1, false) / prof, G1), p(s0, 1 + oG(s0, G0, H0, false) / prof, G0), corH((Gm + Math.max(G0, G1)) / 2));
        /* (o degrau na beira do térreo: o vidro de baixo encolhe pro contorno e o de cima pra faixa) */
        if (hBp > hb && hBp < Gm) Pm.quad(p(s0, 1 + oG(s0, hBp, H0, false) / prof, hBp), p(s1, 1 + oG(s1, hBp, H1, false) / prof, hBp), p(s1, 1 + oG(s1, hBp, H1, true) / prof, hBp), p(s0, 1 + oG(s0, hBp, H0, true) / prof, hBp), (pfF.base && pfF.base.corForro) || '#575c5f');
        /* (em cima do vidro que desceu na ponta: a beira de cima do vidro, deitada, até a fachada comum, e a fachada comum dali
           pra cima — as placas e o capuz, como no resto da volta) */
        if (pfF && Gm < Math.min(H0, H1) - 1e-3) { Pm.quad(p(s0, 1 + oG(s0, G0, H0, false) / prof, G0), p(s1, 1 + oG(s1, G1, H1, false) / prof, G1), p(s1, 1 + offPerfil(G1) / prof, G1), p(s0, 1 + offPerfil(G0) / prof, G0), (pfF.base && pfF.base.corForro) || '#575c5f');
          faixasPerfil(s0, s1, Gm); } }
      if (!pfF) Pm.quad(p(a0, 1 + oF(hfa, hfa) / prof, hfa), p(a1, 1 + oF(hfb, hfb) / prof, hfb), p(a1, 1 - 0.8 / prof, hfb), p(a0, 1 - 0.8 / prof, hfa), vt.corBase || '#2b2f31');
      /* (com o vidro por fora das treliças, o alto dele fica longe da beira da cobertura: a TAMPA, da cor do telhado, fecha de lá
         até a beira, no alto da fachada — na foto aérea a cobertura chega até a beira de cima do vidro, e as treliças saem dali) */
      if (pfF && vt.envolve != null) Pm.quad(p(a0, 1 + oF(hfa, hfa) / prof, hfa), p(a1, 1 + oF(hfb, hfb) / prof, hfb), p(a1, 1 + offPerfil(hfb) / prof, hfb), p(a0, 1 + offPerfil(hfa) / prof, hfa), vt.corTopo || '#f5f5f1');
      /* AS PONTAS DO VIDRO POR FORA (o Castelão; a foto da ponta do vitral e a aérea, 22/12/2026): o vidro começa colado na
         treliça da ponta, do lado de dentro, e uma TAMPA escura, no plano radial, fecha dele até a fachada comum (o térreo
         embaixo de `perfil.base.ate`, a faixa e o capuz em cima). `beira: { larg, cor }`: a parte da tampa colada no vidro,
         mais clara (a borda cinza-azulada da foto da ponta); o resto é o vão escuro. `leque: { n, cor }`: as barras brancas
         que saem de um cubo perto da fachada comum, no meio da altura, e vão abrindo até a beira */
      if (pfF && vt.envolve != null && pv) for (const [ae, fim] of [[pv[0], a0], [pv[1], a1]]) { if (Math.abs(ae - fim) > 1e-9) continue;
        const H = fim === a0 ? hfa : hfb, ct = new Set([hBp]); for (let r = 0; r <= nr; r++) ct.add(hb + (H - hb) * r / nr);
        const ys = [...ct].filter(h => h >= hb - 1e-6 && h <= H + 1e-6).sort((x, y) => x - y);
        const lb = vt.beira ? (vt.beira.larg || 2.5) : 0;
        for (let r = 0; r + 1 < ys.length; r++) { const y0 = ys[r], y1 = ys[r + 1], a0r = alvo(y0, true), a1r = alvo(y1, false), f0 = oF(y0, H) - 0.05, f1 = oF(y1, H) - 0.05,
            m0 = lb ? Math.max(a0r, f0 - lb) : f0, m1 = lb ? Math.max(a1r, f1 - lb) : f1;
          Pm.quad(p(ae, 1 + a0r / prof, y0), p(ae, 1 + m0 / prof, y0), p(ae, 1 + m1 / prof, y1), p(ae, 1 + a1r / prof, y1), vt.corTampa || '#3b4145');
          if (lb) Pm.quad(p(ae, 1 + m0 / prof, y0), p(ae, 1 + f0 / prof, y0), p(ae, 1 + f1 / prof, y1), p(ae, 1 + m1 / prof, y1), vt.beira.cor || '#4a5560'); }
        if (vt.leque) { const lq = vt.leque, nl = lq.n || 8, hm = hb + (H - hb) * 0.42, qm = pos(ae, 1 + (alvo(hm, true) + 0.6) / prof);
          for (let k = 0; k <= nl; k++) { const hk = hb + 0.4 + (H - hb - 0.8) * k / nl, qk = pos(ae, 1 + (oF(hk, H) - Math.max(0.35, lb)) / prof); barra([qm[0], qm[1], hm], [qk[0], qk[1], hk], 0.32, lq.cor || '#eef0f0', cena); } } }
      const nv = vt.nervura || {}, cm = Math.max(1, Math.round((nv.cada || 13) / lc));
      /* (com as placas alinhadas às treliças, a nervura branca fica no vão de cada uma, centrada, na frente da treliça que passa
         por dentro do vidro) */
      /* (`nervura.larg`: a largura da faixa branca, em metros no contorno — na foto aérea do vitral, uns 0,8 m) */
      if ((t.folga != null ? t.folga : i % cm === 0) && gP((a0 + a1) / 2) >= 1) { const e = Math.min(0.45, 0.55 / lc), ac = t.folga ? (a0 + a1) / 2 : a0, w = (a1 - a0) * Math.min(0.5, (nv.larg || 1.2) / 2 / lc),
          ra = t.folga ? ac - w : a0, rb = t.folga ? ac + w : a0 + (a1 - a0) * e;
        for (let r = 0; r < nr; r++) { const y0 = hb + (hfa - hb) * r / nr, y1 = hb + (hfa - hb) * (r + 1) / nr;
          Pm.quad(p(ra, 1 + (oF(y0, hfa) + 0.12) / prof, y0), p(rb, 1 + (oF(y0, hfa) + 0.12) / prof, y0), p(rb, 1 + (oF(y1, hfa) + 0.12) / prof, y1), p(ra, 1 + (oF(y1, hfa) + 0.12) / prof, y1), nv.cor || '#e9ecec'); }
        /* (`pes`: os dois pés brancos em V debaixo de cada nervura — com o vidro por fora das treliças, os pés são as próprias
           treliças descendo até o chão, e a ficha não pede) */
        if (vt.pes) { const ps = vt.pes, q0 = pos(ac, 1 + (oF(hb, hfa) - 0.3) / prof), ab = ps.abre || 1.6, sx = (a1 - a0) / ((lc || 1)) * ab;
          for (const sg of [-1, 1]) { const q1 = pos(ac + sg * sx, 1 + (oF(hb, hfa) + 1.2) / prof); barra([q0[0], q0[1], hb], [q1[0], q1[1], 0.6], 0.38, ps.cor || '#eef0f0', cena); }
          const qs = pos(ac, 1 + (oF(hb, hfa) + 1.2) / prof); caixa(1.6, 0.6, 1.6, '#c9c4b8', qs[0], 0.3, -qs[1]); } } }
    else if (pfF) faixasPerfil(a0, a1, null);
    else if (bjF) { const nf = Math.max(1, Math.round(Math.max(hfa, hfb) / 3));
      for (let r = 0; r < nf; r++) { const fa0 = hfa * r / nf, fa1 = hfa * (r + 1) / nf, fb0 = hfb * r / nf, fb1 = hfb * (r + 1) / nf;
        Pm.quad(p(a0, fB(fa0), fa0), p(a1, fB(fb0), fb0), p(a1, fB(fb1), fb1), p(a0, fB(fa1), fa1), bjF.base && fa1 <= bjF.base[0] + 0.5 ? bjF.base[1] : cf2);
        /* (as travessas claras do vidro, de 3 em 3 m) */
        if (r) Pm.quad(p(a0, fB(fa0) + 0.1 / prof, fa0), p(a1, fB(fb0) + 0.1 / prof, fb0), p(a1, fB(fb0) + 0.1 / prof, fb0 + 0.18), p(a0, fB(fa0) + 0.1 / prof, fa0 + 0.18), '#c9d0d4'); } }
    /* (`faixasFundo: [[até a altura, cor], ...]`: a parede de trás em faixas de baixo pra cima — o Castelão, 22/12/2026: atrás
       da última fileira do lance de cima, o muro claro e a viga escura em cima dele; a última faixa vai até o alto) */
    /* (`paredeDe`: a parede começa nessa altura, e não no chão — o vidro dos camarotes do Castelão, que fica em cima da laje) */
    /* (com `terreo`, a parede começa no alto dele) */
    else if (t.faixasFundo) { const fx = t.faixasFundo, pd = t.paredeDe != null ? t.paredeDe : t.terreo ? (t.terreo.ate || 3.6) : 0; let ya = pd, yb = pd;
      fx.forEach(([hh, c], j) => { const ta = j === fx.length - 1 ? hfa : Math.min(hh, hfa), tb = j === fx.length - 1 ? hfb : Math.min(hh, hfb);
        if (ta > ya || tb > yb) Pm.quad(p(a0, 1, ya), p(a1, 1, yb), p(a1, 1, tb), p(a0, 1, ta), c); ya = Math.max(ya, ta); yb = Math.max(yb, tb); }); }
    else { const pd = t.paredeDe != null ? t.paredeDe : t.terreo ? (t.terreo.ate || 3.6) : 0; Pm.quad(p(a0, 1, pd), p(a1, 1, pd), p(a1, 1, hfb), p(a0, 1, hfa), cf2); }
    /* O TÉRREO ABERTO (o Presidente Vargas; dono, 22/12/2026: "vamos pro presidente vargas agora" — nas fotos da rua, debaixo
       das placas da fachada vem a galeria aberta: os pilares de concreto na linha da fachada e, atrás deles, o fundo na sombra,
       debaixo da arquibancada. Não é uma faixa pintada — o dono já tinha estranhado a faixa preta lisa, 17/11/2026):
       `terreo: { ate, recuo, cor, corForro, pilares: { passo, larg, cor } }` no trecho — até `ate` metros, a parede do fundo
       `recuo` metros pra dentro, o forro em cima e um pilar quadrado a cada `passo` metros da beira de fora (contados pela
       beira de fora, que no canto abre: lá a célula é bem mais larga fora do que dentro) */
    if (t.terreo) { const tr = t.terreo, hT = tr.ate || 3.6, fr = 1 - (tr.recuo || 3) / prof, pl = tr.pilares || {}, passo = pl.passo || 6, lg = pl.larg || 0.7;
      Pm.quad(p(a0, fr, 0), p(a1, fr, 0), p(a1, fr, hT), p(a0, fr, hT), tr.cor || '#5b5f61');
      Pm.quad(p(a0, fr, hT), p(a1, fr, hT), p(a1, 1, hT), p(a0, 1, hT), tr.corForro || '#73777a');
      if (i === 0 || t._pilares == null) t._pilares = passo / 2;
      const q0 = pos(a0, 1), q1 = pos(a1, 1), L = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]);
      while (t._pilares < L) { const am = a0 + (a1 - a0) * t._pilares / L, qa = pos(am, 1 - lg / 2 / prof), qi = pos(am, 0), qf = pos(am, 1);
        const m = caixa(lg, hT, lg, pl.cor || '#b9b7af', qa[0], hT / 2, -qa[1]); m.rotation.y = Math.atan2(qf[1] - qi[1], qf[0] - qi[0]); t._pilares += passo; }
      t._pilares -= L; }
    /* os MONTANTES do vidro (`montantes: { cada, cor }`: o camarote do Castelão, as salas separadas umas das outras) */
    /* (`montantes.larg`: a largura em metros, 0,25 por padrão — os dos camarotes do Castelão são finos, uns 2 px a 70 m no
       print do meio do campo, 22/12/2026) */
    if (t.montantes) { const ml = t.montantes.larg, cm = Math.max(1, Math.round((t.montantes.cada || 4) / lc)), e = ml ? Math.min(0.5, ml / lc) : Math.max(0.12, 0.25 / lc);
      if (i % cm === 0) Pm.quad(p(a0, 1 - 0.05 / prof, h1), p(a0 + (a1 - a0) * e, 1 - 0.05 / prof, h1), p(a0 + (a1 - a0) * e, 1 - 0.05 / prof, hfa), p(a0, 1 - 0.05 / prof, hfa), t.montantes.cor || '#d8dad5'); }
    if (!pfF) Pm.quad(p(a0, fB(hfa), hfa), p(a1, fB(hfb), hfb), p(a1, 1 - 0.8 / prof, hfb), p(a0, 1 - 0.8 / prof, hfa), t.faixasFundo ? t.faixasFundo[t.faixasFundo.length - 1][1] : cf2);
  }
  ficha.aneis.forEach((anel, ia) => {
    const rnd = semente(1234 + ia * 77 + (ficha.id || '').length * 13);
    for (const t of anel.trechos) {
      if (t.tipo === 'vazio') continue;
      const cd = t.dentro || anel.dentro, cf = t.fora || anel.fora;
      const vao = (t.ate - t.de);
      const rm = (raioDe((t.de + t.ate) / 2, cd) + raioDe((t.de + t.ate) / 2, cf)) / 2;
      const arco = vao * RAD * rm;
      if (t.tipo === 'passagem') {
        const n = Math.max(2, Math.ceil(vao / 3)), Gn = def(t.normal, anel.normal, false) ? colunasDe(ficha, anel, t) : null;
        for (let i = 0; i < n; i++) {
          const a0 = t.de + vao * i / n, a1 = t.de + vao * (i + 1) / n;
          /* (no anel reto a passagem segue a mesma régua das vizinhas — pelo lado, não pelo raio — pra emendar nelas sem sobra) */
          const retoP = t.reto !== false && !!(anel.reto || t.reto) && !curva(cd) && !curva(cf);
          /* (com corte reto, as duas beiras da passagem seguem as retas dos cortes) */
          const pc = temCorte(t) ? comCortes(t, radialEntre(cd, cf), 'g' + t.de + '|' + t.ate + '|' + (cd.a || 0)) : null;
          /* (no anel `normal`, a passagem segue as mesmas colunas em esquadro dos trechos vizinhos, pra emendar neles sem cunha) */
          const p = (ang, c, h) => { const q = Gn ? Gn.pos(ang, c === cd ? 0 : 1) : pc ? pc(ang, c === cd ? 0 : 1) : retoP ? pontoPor(paramDe(ang, cd), c) : ponto(ang, raioDe(ang, c)); return P(q[0], q[1], h == null ? (t.alt || 0.12) : h); };
          A.quad(p(a0, cd), p(a0, cf), p(a1, cf), p(a1, cd), t.cor || CONCRETO);
          /* (a laje alta — a galeria de cima — ganha a parede de fora) */
          /* (`semParede`: a laje fica solta, sem o paredão embaixo — quem fecha a frente é a fachada de galerias) */
          /* (`paredeAte`: a parede de fora sobe até essa altura, acima da laje — o fundo escuro do vão de escanteio do Castelão) */
          if (t.alt > 1 && !t.semParede) Pm.quad(p(a0, cf, 0), p(a1, cf, 0), p(a1, cf, t.paredeAte), p(a0, cf, t.paredeAte), t.corFachada || (ficha.fachada && ficha.fachada.cor) || '#c9c6bb');
        }
        continue;
      }
      const h0 = (t.h || anel.h)[0];
      const G = colunasDe(ficha, anel, t), n = G.n, angs = G.angs, pos = G.pos, prof = G.prof;
      const p = (ang, f, h) => { const q = pos(ang, f); return P(q[0], q[1], h); };
      /* A ALTURA ACOMPANHA A FUNDURA (`inclinacao`: quanto sobe por metro de fundura; dono, 14/11/2026, o Arruda: a
         arquibancada de cima cresce redonda, sem degrau entre um trecho e outro). Sem `inclinacao`, vale a altura
         fixa do trecho (`h`). Com ela, onde a arquibancada é mais funda ela também é mais alta, de forma contínua. */
      const incl = def(t.inclinacao, anel.inclinacao);
      const h1 = incl != null ? h0 + incl * prof : (t.h || anel.h)[1];
      const hEm = incl != null ? (ang, h) => h <= h0 ? h : h0 + (h - h0) * G.fundura(ang) / prof : (ang, h) => h;
      desenharLance(t, G, h0, h1, (ci, f, h) => { const a = G.angEm(ci); return p(a, f, hEm(a, h)); }, pintorDe(t, G, rnd));
      for (let i = 0; i < n; i++) {
        const a0 = angs[i], a1 = angs[i + 1];
        /* a mureta da frente e a parede de trás */
        /* (A FÁSCIA SUSPENSA — o Castelão, 22/12/2026, com os prints de dentro e a foto de trás do gol norte: o lance de cima não
           tem parede até o chão; a frente dele é uma fáscia clara de uns 1,1 m, a 9,5 m do chão, por cima do fundo do lance de
           baixo, que passa por baixo dela. `frenteDe`: a altura em que a mureta da frente começa; `muretaAlt`: quanto ela passa
           do piso da frente (1,1 m); `rodape: [altura, cor]`: o pé escuro da mureta; `forro: { larg, cor, fundo }`: a laje de
           baixo, plana na altura `frenteDe`, de `larg` metros pra trás — o teto escuro que se vê de dentro do lance de baixo —,
           e com `fundo` a parede escura no fim dela, que é o que aparece pela fresta entre os dois lances) */
        const fz = def(t.frenteDe, anel.frenteDe, 0), rdp = def(t.rodape, anel.rodape, null), fo = def(t.forro, anel.forro, null);
        if (!(G.portaoNaColuna && G.portaoNaColuna(i))) Pm.quad(p(a0, 0, fz), p(a0, 0, h0 + G.ma), p(a1, 0, h0 + G.ma), p(a1, 0, fz), t.corMureta || anel.corMureta || ficha.corMureta || '#d9d7cf');
        if (rdp) Pm.quad(p(a0, -0.06 / prof, fz), p(a0, -0.06 / prof, fz + rdp[0]), p(a1, -0.06 / prof, fz + rdp[0]), p(a1, -0.06 / prof, fz), rdp[1]);
        if (fo && fz > 0) { const fl = (fo.larg || 10) / prof;
          Pm.quad(p(a0, 0, fz), p(a0, fl, fz), p(a1, fl, fz), p(a1, 0, fz), fo.cor || '#3b3d40');
          if (fo.fundo) Pm.quad(p(a0, fl, 0), p(a1, fl, 0), p(a1, fl, fz), p(a0, fl, fz), fo.fundo); }
        /* (`fundoLaje: { esp, cor }` — o Arruda, 25/12/2026, a foto da beira do canal: o lance de cima não tem parede embaixo, e da
           rua se vê o fundo inclinado da laje de concreto, não o degrau pintado. A laje corre `esp` metros por baixo dos degraus,
           da beira da frente (`frenteDe`) ao fundo, e a ponta do lance acaba nela em vez de descer até o chão) */
        const fl2 = def(t.fundoLaje, anel.fundoLaje, null);
        if (fl2) { const c2 = fl2.cor || '#8d897f', e2 = fl2.esp || 0.7; if (G.fc) Pm.quad(p(a0, 0, fz), p(a0, G.fc, fz), p(a1, G.fc, fz), p(a1, 0, fz), c2);
          Pm.quad(p(a0, G.fc, fz), p(a0, 1, hEm(a0, h1) - e2), p(a1, 1, hEm(a1, h1) - e2), p(a1, G.fc, fz), c2); }
        if (ia === ficha.aneis.length - 1 || t.paredeAtras) {
          const par = t.parapeito == null ? 1.2 : t.parapeito, hfa = hEm(a0, h1) + par, hfb = hEm(a1, h1) + par, cf2 = t.corFachada || (ficha.fachada && ficha.fachada.cor) || '#c9c6bb';
          fachadaCel(a0, a1, i, p, pos, prof, G.larguraCel, h1, hfa, hfb, cf2, t, ia === ficha.aneis.length - 1 && !(ficha.fachada && ficha.fachada.contorno));
          /* (`teto: { larg, cor }`: a laje em cima das salas, do alto da parede de trás até `larg` metros pra fora — o camarote do
             Castelão, 22/12/2026: o vidro das salas do segundo nível fica uns 5 m antes da frente do lance de cima, e de cima se
             via o vão entre os dois; do gramado ela não aparece, fica atrás do alto do vidro) */
          if (t.teto) { const ft = 1 + (t.teto.larg || 4) / prof; Pm.quad(p(a0, 1, hfa), p(a0, ft, hfa), p(a1, ft, hfb), p(a1, 1, hfb), t.teto.cor || '#9a9d9b'); }
        }
      }
      /* as laterais do trecho (onde ele acaba em degrau) */
      for (const [ang, viz] of [[t.de, t.de - 0.5], [t.ate, t.ate + 0.5]]) {
        const outro = trechoEm(anel, viz);
        /* (o vizinho mais raso ou mais baixo deixa a lateral deste à mostra: é o degrau entre um trecho e outro) */
        const degrau = outro && outro !== t && ((outro.fora || anel.fora) !== cf || (outro.h || anel.h)[1] !== (t.h || anel.h)[1]);
        if (outro && outro !== t && outro.tipo !== 'passagem' && outro.tipo !== 'vazio' && !degrau) continue;
        /* (`corLado`: a cor da lateral quando não é a da parede de trás — as pontas de concreto claro dos camarotes do Castelão, que
           nos prints dos cantos descem da laje até o lance de baixo; com o `corFachada` do vidro elas saíam pretas) */
        const fl3 = def(t.fundoLaje, anel.fundoLaje, null), fz3 = def(t.frenteDe, anel.frenteDe, 0);
        if (fl3) Pm.quad(p(ang, 0, fz3), p(ang, 1, hEm(ang, h1) - (fl3.esp || 0.7)), p(ang, 1, hEm(ang, h1) + (t.parapeito || 0)), p(ang, 0, h0 + G.ma), t.corLado || CONCRETO_ESC);
        else Pm.quad(p(ang, 0, 0), p(ang, 1, 0), p(ang, 1, hEm(ang, h1)), p(ang, 0, h0), t.corLado || t.corFachada || (ficha.fachada && degrau && ficha.fachada.cor) || CONCRETO_ESC);
      }
      /* as bocas de acesso (as caixinhas de concreto no meio da arquibancada) */
      if (t.bocas) { const bc = t.bocas, f = bc.f == null ? 0.3 : bc.f;
        for (let a = t.de + bc.cada / 2; a < t.ate; a += bc.cada) { const r = raioDe(a, cd) + (raioDe(a, cf) - raioDe(a, cd)) * f, w = ponto(a, r), hb = hEm(a, h0 + (h1 - h0) * f) + 1.7;
          const m = caixa(bc.d || 5, hb, bc.w || 4, bc.cor || CONCRETO, w[0], hb / 2, -w[1]); m.rotation.y = a * RAD; } }
      /* a cobertura do trecho */
      const cb = t.cobertura;
      if (cb) {
        /* (`de`/`ate`: os ângulos das pontas do telhado, quando ele passa das pontas do trecho — o Presidente Vargas, 23/12/2026: no
           satélite o telhado da tribuna é 1,7 m mais largo, de cada lado, que o setor de cadeiras entre as duas muretas) */
        const cde = cb.de == null ? t.de : cb.de, cvao = (cb.ate == null ? t.ate : cb.ate) - cde;
        const nn = Math.max(3, Math.ceil(cvao / 4)), av = cb.avanco == null ? 2 : cb.avanco, hc = cb.h, cai = cb.cai == null ? 2.5 : cb.cai;
        /* o ponto da cobertura neste ângulo, a `dr` metros do fundo. Por padrão mede-se do centro do campo; com `pelaColuna:
           true` a cobertura acompanha a COLUNA da arquibancada (o Dutrinha: num lance `reto` que não está centrado no eixo, a
           medida do centro faz o telhado passar da ponta da arquibancada, enviesado). */
        const pc = cb.pelaColuna ? (ang, dr) => { const a = G.pos(ang, 0), b = G.pos(ang, 1), L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [b[0] + (b[0] - a[0]) / L * dr, b[1] + (b[1] - a[1]) / L * dr]; }
                                 : (ang, dr) => ponto(ang, raioDe(ang, cf) + dr);
        for (let i = 0; i < nn; i++) {
          const a0 = cde + cvao * i / nn, a1 = cde + cvao * (i + 1) / nn;
          const q = (ang, dr, h) => { const w = pc(ang, dr); return P(w[0], w[1], h); };
          const tom = cb.listras && i % 2 ? (cb.cor2 || '#e9e9e4') : (cb.cor || '#f1f1ec');
          const RR = cb.opaca ? Ro : R;
          RR.quad(q(a0, av, hc), q(a1, av, hc), q(a1, -cb.larg, hc - cai), q(a0, -cb.larg, hc - cai), tom);
          /* `corBaixo` (a laje do Rei Pelé): a face de baixo de outra cor (o concreto cinza visto de dentro, debaixo do marrom) */
          if (cb.corBaixo) RR.quad(q(a0, av, hc - 0.3), q(a1, av, hc - 0.3), q(a1, -cb.larg, hc - cai - 0.3), q(a0, -cb.larg, hc - cai - 0.3), cb.corBaixo);
          RR.quad(q(a0, av, hc), q(a1, av, hc), q(a1, av, hc - 1.4), q(a0, av, hc - 1.4), cb.corBorda || tom);
          /* `corFrente` (o Rei Pelé): a testeira da beira da FRENTE, de outra cor (a faixa azul na boca do telhado marrom) */
          if (cb.corFrente) { const hfr = hc - cai, af = cb.altFrente || 1.3; RR.quad(q(a0, -cb.larg, hfr), q(a1, -cb.larg, hfr), q(a1, -cb.larg, hfr - af), q(a0, -cb.larg, hfr - af), cb.corFrente); }
          /* a treliça de cada módulo */
          if (cb.trelica !== false && i % 2 === 0) { const w0 = pc(a0, av), w1 = pc(a0, -cb.larg);
            const m = sombra(new THREE.Mesh(new THREE.BoxGeometry(Math.hypot(w1[0] - w0[0], w1[1] - w0[1]), 0.5, 0.35), mat(cb.corTrelica || '#8a8f93')));
            m.position.set((w0[0] + w1[0]) / 2, hc - cai / 2 + 0.3, -(w0[1] + w1[1]) / 2); m.rotation.y = Math.atan2(w1[1] - w0[1], w1[0] - w0[0]); coberturas.add(m); }
        }
        /* os pilares de trás */
        if (cb.pilares !== false) for (let i = 0; i <= nn; i += 2) { const a0 = cde + cvao * i / nn, w = pc(a0, av - 0.6); caixa(0.7, hc, 0.7, cb.corPilar || '#9a9a96', w[0], hc / 2, -w[1]); }
      }
    }
  });
  /* ---- A FACHADA SOLTA (o Castelão, 22/12/2026): com `fachada: { contorno, h }` a fachada corre no contorno dela, do chão
     até `h`, com as placas, a tigela e o vitral da ficha; o último anel fica só com a parede de trás dele ---- */
  if (ficha.fachada && ficha.fachada.contorno) { const fcd = ficha.fachada, fS = fcd.contorno, hF = fcd.h || 34, profF = 10;
    let per = 0; for (let k = 0; k < 360; k++) { const q0 = ponto(k, raioDe(k, fS)), q1 = ponto(k + 1, raioDe(k + 1, fS)); per += Math.hypot(q1[0] - q0[0], q1[1] - q0[1]); }
    const nF = Math.max(60, Math.round(per / ((fcd.paineis && fcd.paineis.larg) || 3.4)));
    const posF = (ang, f) => ponto(ang, raioDe(ang, fS) + (f - 1) * profF), pF = (ang, f, h) => { const q = posF(ang, f); return P(q[0], q[1], h); };
    /* (`celas: { folga, n }`: as placas alinhadas às treliças — o vão de `folga` metros centrado em cada uma e `n` placas entre duas) */
    const cels = []; if (fcd.celas && fcd.pilares) { const nT = fcd.pilares.n, g = fcd.celas.folga || 2.6, m = fcd.celas.n || 4, meia = ang => g / 2 / (raioDe(ang, fS) * RAD);
      const d0 = fcd.pilares.desde || 0;
      for (let k = 0; k < nT; k++) { const aT = d0 + 360 * k / nT, aN = d0 + 360 * (k + 1) / nT, b0 = aT + meia(aT), b1 = aN - meia(aN); cels.push([aT - meia(aT), b0, true]);
        for (let j = 0; j < m; j++) cels.push([b0 + (b1 - b0) * j / m, b0 + (b1 - b0) * (j + 1) / m, false]); } }
    else for (let i = 0; i < nF; i++) cels.push([360 * i / nF, 360 * (i + 1) / nF, null]);
    /* (as PONTAS do vitral: cada célula do vidro leva o começo e o fim do pedaço de vidro em que está, pro barril fechar
       arredondado nas duas pontas em vez de terminar num corte reto) */
    const emVt = cels.map(([a0, a1]) => naVitral((a0 + a1) / 2)), corrida = [];
    cels.forEach(([a0, a1], i) => { if (!emVt[i]) return; const c = corrida.length && corrida[corrida.length - 1]; if (c && c.fim === i - 1) { c.fim = i; c.A1 = a1; } else corrida.push({ ini: i, fim: i, A0: a0, A1: a1 }); });
    const pontaDe = i => { const c = corrida.find(c => i >= c.ini && i <= c.fim); return c ? [c.A0, c.A1] : null; };
    cels.forEach(([a0, a1, fg], i) => fachadaCel(a0, a1, i, pF, posF, profF, (a1 - a0) * RAD * raioDe((a0 + a1) / 2, fS), 0, hF, hF, fcd.cor || '#9ea3a6', fg == null ? {} : { folga: fg, pontaVt: emVt[i] ? pontaDe(i) : null }, true)); }
  /* ---- as arquibancadas RETAS (um bloco reto de cadeiras: `u, v` é o meio da
     beira da frente, `ang` pra onde ela sobe, `comp` de ponta a ponta, `prof` da frente ao fundo) ---- */
  (ficha.retas || []).forEach((t, it) => {
    const rnd = semente(4321 + it * 91), a = t.ang * RAD, ox = Math.cos(a), oy = Math.sin(a), tx = -Math.sin(a), ty = Math.cos(a);
    const [h0, h1] = t.h, G = medidasDe(ficha, {}, t, t.comp, t.prof), n = G.n;
    const p = (fi, fk, h) => { const x = -t.comp / 2 + t.comp * fi, y = t.prof * fk; return P(t.u + tx * x + ox * y, t.v + ty * x + oy * y, h); };
    desenharLance(t, G, h0, h1, (ci, f, h) => p(ci / n, f, h), pintorDe(t, G, rnd));
    const hf = h1 + (t.parapeito == null ? 1.2 : t.parapeito), cf2 = t.corFachada || (ficha.fachada && ficha.fachada.cor) || '#c9c6bb';
    Pm.quad(p(0, 0, t.base || 0), p(0, 0, h0 + 1.1), p(1, 0, h0 + 1.1), p(1, 0, t.base || 0), t.corMureta || ficha.corMureta || '#d9d7cf');
    Pm.quad(p(0, 1, 0), p(1, 1, 0), p(1, 1, hf), p(0, 1, hf), cf2);
    for (const fi of [0, 1]) Pm.quad(p(fi, 0, t.base || 0), p(fi, 1, 0), p(fi, 1, h1), p(fi, 0, h0), t.corLado || CONCRETO_ESC);
  });
  /* ---- a cobertura em ANEL inteiro (Maracanã): de um contorno de fora até a boca de dentro, em gomos ---- */
  for (const cb of ficha.coberturasAnel || []) {
    /* `opaca: true`: o pedaço de fora da arquibancada sai inteiro na vista de cima, como o anel de placas solares do Mineirão
       fora das cadeiras (a regra do Beira-Rio: em cima das cadeiras a cobertura sai transparente; fora delas, inteira) */
    const R = cb.opaca ? Ro : R0;
    /* A COBERTURA DE UM TRECHO SÓ (o Raulino de Oliveira; dono, 16/11/2026: "Preciso que a cobertura do estádio do Volta Redonda
       seja mais realista, é só um bloco solto acima da arquibancada"): `de` e `ate` limitam o arco; `angulos: [..]` dá as divisas
       dos gomos uma a uma (pra elas caírem nas quinas de um contorno chanfrado e a telha ter a mesma largura na reta toda);
       `beiral: [fora, dentro]` é a altura da testeira (telha fina: 0,3); `pilares: { f, base, cor, esp, cada, viga }` põe um pilar
       em cada divisa, do degrau (`base`) até a telha, e a viga por baixo, da frente ao fundo; `mastros: { f, h, abre, cor, esp,
       cada }` põe em cima de cada divisa o cavalete em A com os dois tirantes, um pra beira da frente e um pra de trás. */
    const de = cb.de || 0, vao = (cb.ate == null ? de + 360 : cb.ate) - de, angs = cb.angulos || Array.from({ length: (cb.n || 60) + 1 }, (_, i) => de + vao * i / (cb.n || 60));
    const n = angs.length - 1, inteiro = !cb.angulos && vao >= 360, hf = cb.h, hd = cb.h - (cb.cai || 0), am = (angs[0] + angs[n]) / 2, prof = raioDe(inteiro ? 0 : am, cb.fora) - raioDe(inteiro ? 0 : am, cb.dentro);
    /* `normal: true` (com a beira de dentro em retângulo de canto redondo ou chanfrado): cada divisa sai PERPENDICULAR à beira
       de dentro e vai reta até o contorno de fora, que pode ter qualquer desenho (a telha de uma lateral reta não abre em leque) */
    const memoN = new Map(), porNormal = ang => { let q = memoN.get(ang); if (q) return q;
      const cd = cb.dentro; let a, nx, ny;
      /* (na beira medida ponto a ponto, a perpendicular sai da derivada do raio, como nas colunas dos lances — a laje da social do Arruda) */
      if (curva(cd)) { const r0 = raioDe(ang, cd), dd = 3, rp = (raioDe(ang + dd, cd) - raioDe(ang - dd, cd)) / (2 * dd * RAD), co = Math.cos(ang * RAD), si = Math.sin(ang * RAD),
        tx = rp * co - r0 * si, ty = rp * si + r0 * co, L = Math.hypot(tx, ty) || 1; a = [co * r0, si * r0]; nx = ty / L; ny = -tx / L; }
      else { const pm = paramDe(ang, cd), ph = cd.chanfro ? Math.PI / 4 : pm.phi; a = pontoPor(pm, cd); nx = pm.tipo === 'h' ? 0 : pm.tipo === 'v' ? pm.sx : pm.sx * Math.cos(ph); ny = pm.tipo === 'h' ? pm.sy : pm.tipo === 'v' ? 0 : pm.sy * Math.sin(ph); }
      const sai = s => { const x = a[0] + nx * s, y = a[1] + ny * s; return Math.hypot(x, y) - raioDe(Math.atan2(y, x) / RAD, cb.fora); };
      let s0 = 0, s1 = 2; while (sai(s1) < 0 && s1 < 400) s1 *= 2;
      for (let k = 0; k < 40; k++) { const m = (s0 + s1) / 2; if (sai(m) < 0) s0 = m; else s1 = m; }
      q = [a, [a[0] + nx * s1, a[1] + ny * s1]]; if (memoN.size < 20000) memoN.set(ang, q); return q; };
    /* `alturas: ang => [fora, dentro]`: a altura da beira de fora e da de dentro muda ao longo da volta (a cobertura em sela
       do Mangueirão: a beira de dentro sobe em arco no meio das laterais e desce nas pontas). Sem ela, valem `h` e `cai`. */
    const alt = (ang, f) => { if (!cb.alturas) return hd + (hf - hd) * f; const [x1, x0] = cb.alturas(ang); return x0 + (x1 - x0) * f; };
    const pu = cb.normal ? (ang, f, dh) => { const [a, b] = porNormal(ang); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, alt(ang, f) + (dh || 0)]; }
      /* `angulosFora: [..]` (a Arena das Dunas, 25/12/2026): a divisa não sai no raio do meio do campo — começa num ângulo na beira
         de dentro (`angulos`) e acaba noutro na de fora; entre duas divisas, o desvio é repartido por igual */
      : cb.angulosFora ? (ang, f, dh) => { const B = cb.angulosFora; let k = 0; while (k < angs.length - 2 && ang > angs[k + 1]) k++; const t = (ang - angs[k]) / ((angs[k + 1] - angs[k]) || 1), af = B[k] + (B[k + 1] - B[k]) * t;
        const a = ponto(ang, raioDe(ang, cb.dentro)), b = ponto(af, raioDe(af, cb.fora)); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, alt(ang, f) + (dh || 0)]; }
      : (ang, f, dh) => { const r0 = raioDe(ang, cb.dentro), r1 = raioDe(ang, cb.fora), q = ponto(ang, r0 + (r1 - r0) * f); return [q[0], q[1], alt(ang, f) + (dh || 0)]; };
    const pt = (ang, f, dh) => { const q = pu(ang, f, dh); return P(q[0], q[1], q[2]); };
    const faixa = (f0, f1, c1, c2, dh) => { for (let i = 0; i < n; i++) { const a0 = angs[i], a1 = angs[i + 1]; R.quad(pt(a0, f0, dh), pt(a0, f1, dh), pt(a1, f1, dh), pt(a1, f0, dh), i % 2 ? (c2 || c1) : c1); } };
    /* AS PÉTALAS (a Arena das Dunas; dono, 17/11/2026: "Preste bem atenção nos detalhes que o desenho é complexo"): com
       `petalas: { fenda, passos, fatias, crista, curva, testeira, opacaDe, corFenda }`, cada gomo é uma casca solta, em forma
       de duna — nasce baixa na beira de fora, sobe abaulada até a crista (na fração `crista` a partir da beira de dentro) e
       acaba na testeira reta da beira de dentro; de través ela é uma almofada (`bojo` no meio). Entre uma e outra fica a
       `fenda` (fração do gomo, de cada lado), fechada mais embaixo pela faixa translúcida `corFenda`. `alturas(ang)` devolve
       `[fora, dentro, crista]` e vale pro MEIO de cada pétala: uma pétala inteira fica numa altura e a vizinha noutra, em
       degraus. `opacaDe`: a fração a partir da qual a pétala sai inteira na vista de cima (o pedaço de fora das cadeiras). */
    if (cb.petalas) { const pe = cb.petalas, fen = pe.fenda == null ? 0.05 : pe.fenda, m = pe.passos || 9, kk = pe.fatias || 4, fc = pe.crista == null ? 0.3 : pe.crista, pw = pe.curva || 2.6, bj = cb.bojo || 0;
      const tst = pe.testeira == null ? 3 : pe.testeira, fo = pe.opacaDe == null ? 2 : pe.opacaDe, cF = pe.corFenda || '#8f979c';
      const pets = Array.from({ length: n }, (_, i) => { const d = angs[i + 1] - angs[i], am = (angs[i] + angs[i + 1]) / 2, [hF, hD, hC0] = cb.alturas ? cb.alturas(am) : [hf, hd], hC = hC0 == null ? hD + 2 : hC0;
        const perfil = f => f <= fc ? hD + (hC - hD) * Math.sin(f / fc * Math.PI / 2) : hF + (hC - hF) * Math.pow(Math.max(0, 1 - Math.pow((f - fc) / (1 - fc), pw)), 1 / pw);
        return { a0: angs[i] + d * fen, a1: angs[i + 1] - d * fen, perfil }; });
      const xy = (ang, f, h) => { const q = pu(ang, f, 0); return P(q[0], q[1], h); };
      pets.forEach((pt2, i) => { const c = i % 2 ? (cb.cor2 || cb.cor || '#f4f3ee') : (cb.cor || '#f4f3ee');
        const pp = (t, f, dh) => xy(pt2.a0 + (pt2.a1 - pt2.a0) * t, f, pt2.perfil(f) + bj * Math.sin(Math.PI * t) * (1 - 0.45 * f * f) + (dh || 0));
        for (let j = 0; j < m; j++) { const f0 = j / m, f1 = (j + 1) / m, M = (f0 + f1) / 2 >= fo ? Ro : R;
          for (let q = 0; q < kk; q++) { const t0 = q / kk, t1 = (q + 1) / kk;
            M.quad(pp(t0, f0), pp(t0, f1), pp(t1, f1), pp(t1, f0), c);
            if (cb.corBaixo) M.quad(pp(t0, f0, -0.5), pp(t0, f1, -0.5), pp(t1, f1, -0.5), pp(t1, f0, -0.5), cb.corBaixo); } }
        /* a testeira: a caixa reta da ponta de dentro, e os dois lados da pétala fechados até a metade */
        for (let q = 0; q < kk; q++) { const t0 = q / kk, t1 = (q + 1) / kk; R.quad(pp(t0, 0), pp(t1, 0), pp(t1, 0, -tst), pp(t0, 0, -tst), pe.corTesteira || c); }
        for (const t of [0, 1]) for (let j = 0; j < m; j++) { const f0 = j / m, f1 = (j + 1) / m, lado = 1.4; ((f0 + f1) / 2 >= fo ? Ro : R).quad(pp(t, f0), pp(t, f1), pp(t, f1, -lado), pp(t, f0, -lado), pe.corLado || '#dcdcd6'); }
        /* a faixa translúcida da fenda, até a pétala seguinte */
        const prox = pets[(i + 1) % n]; if (i < n - 1 || inteiro) for (let j = 0; j < m; j++) { const f0 = j / m, f1 = (j + 1) / m, M = (f0 + f1) / 2 >= fo ? Ro : R, h0 = Math.min(pt2.perfil(f0), prox.perfil(f0)) - 1, h1 = Math.min(pt2.perfil(f1), prox.perfil(f1)) - 1;
          M.quad(xy(pt2.a1, f0, h0), xy(pt2.a1, f1, h1), xy(prox.a0, f1, h1), xy(prox.a0, f0, h0), cF); } });
      continue; }
    const ff = cb.bordaFora ? cb.bordaFora.larg / prof : 0, fd = cb.bordaDentro ? cb.bordaDentro.larg / prof : 0;
    /* AS FOLHAS (o Beira-Rio): com `bojo`, cada gomo é uma folha abaulada — a espinha do meio sobe `bojo` metros, e
       a luz pega um lado e o outro de cada folha de jeito diferente; `fenda` deixa um vão escuro entre as folhas */
    /* AS ALMOFADAS (a lona da Fonte Nova; dono, 16/11/2026, com as fotos de cima: "mais detalhes sobre a cobertura pra fazer de
       forma mais detalhada"): com `almofadas: k`, cada gomo é cortado em k almofadas da beira de dentro à de fora — a lona
       abaulada entre dois cabos radiais, presa embaixo nos cabos de volta, com a espinha subindo `bojo` no meio de cada uma e
       descendo a 30% nas pontas. `recorte: m` puxa pra fora o meio da beira de dentro de cada gomo (a beira recortada). */
    if (cb.bojo && cb.almofadas) { const k = cb.almofadas, b = cb.bojo, rec = (cb.recorte || 0) / prof, f0g = fd, f1g = 1 - ff;
      for (let i = 0; i < n; i++) { const a0 = angs[i], a1 = angs[i + 1], am = (a0 + a1) / 2;
        for (let j = 0; j < k; j++) { const g0 = f0g + (f1g - f0g) * j / k, g1 = f0g + (f1g - f0g) * (j + 1) / k, gm = (g0 + g1) / 2, m0 = j === 0 ? g0 + rec : g0;
          const c = (i + j) % 2 ? (cb.cor2 || cb.cor || '#f4f3ee') : (cb.cor || '#f4f3ee');
          R.quad(pt(a0, g0, 0), pt(a0, gm, 0), pt(am, gm, b), pt(am, m0, b * 0.3), c); R.quad(pt(a0, gm, 0), pt(a0, g1, 0), pt(am, g1, b * 0.3), pt(am, gm, b), c);
          R.quad(pt(am, m0, b * 0.3), pt(am, gm, b), pt(a1, gm, 0), pt(a1, g0, 0), c); R.quad(pt(am, gm, b), pt(am, g1, b * 0.3), pt(a1, g1, 0), pt(a1, gm, 0), c); } }
    } else if (cb.bojo) { const fen = (cb.fenda || 0) * vao / n / 2;
      for (let i = 0; i < n; i++) { const a0 = angs[i] + fen, a1 = angs[i + 1] - fen, am = (a0 + a1) / 2, c = i % 2 ? (cb.cor2 || cb.cor || '#f4f3ee') : (cb.cor || '#f4f3ee'), b = cb.bojo;
        R.quad(pt(a0, fd, 0), pt(a0, 1 - ff, 0), pt(am, 1 - ff, b), pt(am, fd, b * 0.4), c);
        R.quad(pt(am, fd, b * 0.4), pt(am, 1 - ff, b), pt(a1, 1 - ff, 0), pt(a1, fd, 0), c); }
    } else faixa(fd, 1 - ff, cb.cor || '#f4f3ee', cb.cor2);
    if (ff) faixa(1 - ff, 1, cb.bordaFora.cor); if (fd) faixa(0, fd, cb.bordaDentro.cor);
    /* `corBaixo` (a laje do Rei Pelé): a face de baixo de outra cor (o concreto cinza visto de dentro) */
    /* (`luzBaixo`: a face de baixo acende — a lona translúcida do Mineirão, que de dentro é clara porque o sol passa por ela;
       sai numa malha à parte, de material que brilha sozinho, como a faixa translúcida do Castelão) */
    if (cb.corBaixo && cb.luzBaixo) { const Lz = Malha();
      for (let i = 0; i < n; i++) { const a0 = angs[i], a1 = angs[i + 1]; Lz.quad(pt(a0, 0, -0.35), pt(a0, 1, -0.35), pt(a1, 1, -0.35), pt(a1, 0, -0.35), cb.corBaixo); }
      coberturas.add(Lz.malha({ emissive: new THREE.Color(cb.corBaixo), emissiveIntensity: cb.luzBaixo })); }
    else if (cb.corBaixo) faixa(0, 1, cb.corBaixo, null, -0.35);
    /* O FORRO DE BAIXO (o Castelão; dono, 22/12/2026, com as 12 fotos do meio do campo): `bordaDentro.corBaixo` pinta por baixo
       a faixa translúcida (de dentro do estádio ela é clara, o céu passa por ela) e `trelicasBaixo: { alt, cor, cada, voltas }`
       pendura as treliças: uma viga radial em cada `cada` divisa, da boca até a beira de fora, e as vigas de volta nas
       frações `voltas` (a treliça grande na beira da faixa translúcida) */
    if (cb.corBaixo && fd && cb.bordaDentro.corBaixo) {
      /* (`bordaDentro.luz`: a faixa translúcida acende por baixo — é o céu passando pelo policarbonato; sai numa malha à parte, de
         material que brilha sozinho) */
      if (cb.bordaDentro.luz) { const Lz = Malha();
        for (let i = 0; i < n; i++) { const a0 = angs[i], a1 = angs[i + 1]; Lz.quad(pt(a0, 0, -0.4), pt(a0, fd, -0.4), pt(a1, fd, -0.4), pt(a1, 0, -0.4), cb.bordaDentro.corBaixo); }
        coberturas.add(Lz.malha({ emissive: new THREE.Color(cb.bordaDentro.corBaixo), emissiveIntensity: cb.bordaDentro.luz })); }
      else faixa(0, fd, cb.bordaDentro.corBaixo, null, -0.4); }
    /* (`trelicasBaixo.zigue: true`: as treliças são vazadas, como as de aço sob a lona do Mineirão — em cada viga radial e em cada
       volta, a corda de cima, a de baixo e o zigue-zague entre elas, em vez da chapa cheia) */
    if (cb.trelicasBaixo && cb.trelicasBaixo.zigue) { const tb = cb.trelicasBaixo, hh = tb.alt || 2, ct = tb.cor || '#6b6d69', cada = tb.cada || 1, g = tb.corda || 0.3,
      c0 = -0.45, c1 = -0.45 - hh, m = Math.max(4, Math.round(prof / hh)), e = 0.12;
      for (let i = 0; i < (inteiro ? n : n + 1); i += cada) { const a = angs[i];
        R.quad(pt(a, 0, c0), pt(a, 1, c0), pt(a, 1, c0 - g), pt(a, 0, c0 - g), ct); R.quad(pt(a, 0, c1 + g), pt(a, 1, c1 + g), pt(a, 1, c1), pt(a, 0, c1), ct);
        for (let j = 0; j < m; j++) { const f0 = j / m, f1 = (j + 1) / m, d = (f1 - f0) * e, yA = j % 2 ? c1 : c0, yB = j % 2 ? c0 : c1;
          R.quad(pt(a, f0, yA), pt(a, f0 + d, yA), pt(a, f1, yB), pt(a, f1 - d, yB), ct); } }
      for (const f of tb.voltas || []) for (let i = 0; i < n; i++) { const a0 = angs[i], a1 = angs[i + 1], am = (a0 + a1) / 2, d = (a1 - a0) * e / 2;
        R.quad(pt(a0, f, c0), pt(a1, f, c0), pt(a1, f, c0 - g), pt(a0, f, c0 - g), ct); R.quad(pt(a0, f, c1 + g), pt(a1, f, c1 + g), pt(a1, f, c1), pt(a0, f, c1), ct);
        R.quad(pt(a0, f, c0), pt(a0 + d, f, c0), pt(am, f, c1), pt(am - d, f, c1), ct); R.quad(pt(am, f, c1), pt(am + d, f, c1), pt(a1, f, c0), pt(a1 - d, f, c0), ct); } }
    else if (cb.trelicasBaixo) { const tb = cb.trelicasBaixo, hh = tb.alt || 2, ct = tb.cor || '#6b6d69', cada = tb.cada || 1, m = 8;
      /* (`largura`, em graus: a corda de baixo, deitada — do meio do campo a treliça radial, de pé, some de perfil; na foto do
         gramado, a IMG_3813 do Maracanã, ela aparece como uma faixa escura contra a lona) */
      /* (`param: true`, com a boca e a beira de fora em elipse: a treliça liga o ponto da beira ao da boca no MESMO parâmetro da
         elipse, e não no mesmo ângulo — na foto as treliças vão se fechando pro eixo na boca, como um leque) */
      const eL = (tb.largura || 0) / 2, porParam = tb.param && cb.fora.forma === 'elipse' && cb.dentro.forma === 'elipse';
      const angF = a => { if (!porParam) return () => a;
        const t = Math.atan2(cb.fora.a * Math.sin(a * RAD), cb.fora.b * Math.cos(a * RAD));
        let ai = Math.atan2(cb.dentro.b * Math.sin(t), cb.dentro.a * Math.cos(t)) / RAD; while (ai - a > 180) ai -= 360; while (a - ai > 180) ai += 360;
        return f => ai + (a - ai) * f; };
      for (let i = 0; i < (inteiro ? n : n + 1); i += cada) { const a = angs[i], A = angF(a);
        for (let j = 0; j < m; j++) { const f0 = j / m, f1 = (j + 1) / m, a0 = A(f0), a1 = A(f1);
          R.quad(pt(a0, f0, -0.45), pt(a1, f1, -0.45), pt(a1, f1, -0.45 - hh), pt(a0, f0, -0.45 - hh), ct);
          if (eL) R.quad(pt(a0 - eL, f0, -0.45 - hh), pt(a0 + eL, f0, -0.45 - hh), pt(a1 + eL, f1, -0.45 - hh), pt(a1 - eL, f1, -0.45 - hh), ct); } }
      for (const f of tb.voltas || []) for (let i = 0; i < n; i++) { const a0 = angs[i], a1 = angs[i + 1];
        R.quad(pt(a0, f, -0.45), pt(a1, f, -0.45), pt(a1, f, -0.45 - hh * 1.4), pt(a0, f, -0.45 - hh * 1.4), ct); } }
    /* A TRELIÇA DA BORDA (as fotos do meio do campo): a viga grande de treliça que corre na beira do forro, onde começa a faixa
       translúcida — duas cordas de volta e o zigue-zague entre elas. `trelicaBorda: { f, alt, cor }` (f: a fração da boca pra
       fora; sem ela, a beira da faixa de dentro). E a GRADE BRANCA da faixa translúcida: `bordaDentro.grade: { voltas, cor }` */
    if (cb.trelicaBorda) { const tb = cb.trelicaBorda, f = tb.f == null ? fd : tb.f, hh = tb.alt || 3, ct = tb.cor || '#c9cbc6', e = 0.12;
      for (const dh of [-0.5, -0.5 - hh]) for (let i = 0; i < n; i++) { const a0 = angs[i], a1 = angs[i + 1];
        R.quad(pt(a0, f, dh), pt(a1, f, dh), pt(a1, f, dh - 0.35), pt(a0, f, dh - 0.35), ct); }
      for (let i = 0; i < n; i++) { const a0 = angs[i], a1 = angs[i + 1], am = (a0 + a1) / 2;
        for (const [x0, x1, s0] of [[a0, am, 1], [am, a1, -1]]) { const yA = s0 > 0 ? -0.5 : -0.5 - hh, yB = s0 > 0 ? -0.5 - hh : -0.5;
          R.quad(pt(x0, f, yA), pt(x0 + (x1 - x0) * e, f, yA), pt(x1, f, yB), pt(x1 - (x1 - x0) * e, f, yB), ct); } } }
    if (fd && cb.bordaDentro.grade) { const gd = cb.bordaDentro.grade, cg = gd.cor || '#f2f3f1', k = gd.voltas || 3;
      for (let j = 1; j <= k; j++) faixa(fd * j / (k + 1) - 0.004, fd * j / (k + 1) + 0.004, cg, null, -0.5);
      for (let i = 0; i < n; i++) { const a = angs[i], e = 0.25; R.quad(pt(a - e, 0, -0.5), pt(a - e, fd, -0.5), pt(a + e, fd, -0.5), pt(a + e, 0, -0.5), cg); } }
    /* (`dh` no anel: negativo pendura a faixa por baixo da cobertura — a passarela de luz da Fonte Nova) */
    for (const an of cb.aneis || []) faixa(an.f, an.f + an.larg / prof, an.cor, null, an.dh == null ? 0.2 : an.dh);
    /* as nervuras entre os gomos */
    if (cb.nervuras !== false) for (let i = 0; i < (inteiro ? n : n + 1); i++) { const a = angs[i], e = cb.larguraNervura || 0.16; R.quad(pt(a - e, fd, 0.12), pt(a - e, 1 - ff, 0.12), pt(a + e, 1 - ff, 0.12), pt(a + e, fd, 0.12), cb.corNervura || '#cfcfc8'); }
    /* a borda de fora e a de dentro, de pé */
    const bF = cb.beiral ? cb.beiral[0] : 2.2, bD = cb.beiral ? cb.beiral[1] : 1.2;
    for (let i = 0; i < n; i++) { const a0 = angs[i], a1 = angs[i + 1];
      R.quad(pt(a0, 1, 0), pt(a1, 1, 0), pt(a1, 1, -bF), pt(a0, 1, -bF), (cb.bordaFora && cb.bordaFora.cor) || cb.corBeiral || cb.cor || '#f4f3ee');
      R.quad(pt(a0, 0, 0), pt(a1, 0, 0), pt(a1, 0, -bD), pt(a0, 0, -bD), (cb.bordaDentro && cb.bordaDentro.cor) || cb.corBeiral || cb.cor || '#f4f3ee'); }
    /* os pilares com a viga por baixo, e os mastros em A com os tirantes por cima */
    const pl = cb.pilares, ms = cb.mastros, grupo = cb.opaca ? cena : coberturas;
    /* AS ALETAS (o Mangueirão; dono, 16/11/2026, com a foto de fora: "corrija a cobertura"): em cada divisa, a viga branca
       que nasce rente à laje (em `de`, fração da frente pro fundo) e vai subindo até passar `h` metros da beira de fora, em
       cima da COLUNA fina que desce até o chão. `aletas: { h, de, esp, cor, cada, coluna, base }`. E `trelicas: { angs, esp,
       alt, cor }`: as treliças de aço deitadas por cima da laje, da beira de dentro à de fora, nos ângulos dados. */
    const al = cb.aletas;
    if (al) for (let i = 0; i < (inteiro ? n : n + 1); i++) { if (i % (al.cada || 1)) continue; const a = angs[i], e = al.esp || 0.4, c = al.cor || '#f4f4f0';
      /* (`bico`: quanto a ponta da aleta passa da beira de fora, em fração da largura da cobertura) */
      const pe = pu(a, al.de == null ? 0.3 : al.de, 0.15), topo = pu(a, 1 + (al.bico || 0), al.h == null ? 3 : al.h), beira = pu(a, 1, 0);
      barra(pe, topo, e, c, grupo); barra(beira, topo, e, c, grupo);
      /* (`naPonta: true`, 25/12/2026: a coluna fina desce da PONTA da aleta, que passa bem da beira da laje, e não da beira — a foto de perto do Mangueirão) */
      const pt0 = al.naPonta ? topo : beira; if (al.coluna !== false) barra([pt0[0], pt0[1], al.base || 0], pt0, al.espColuna || e * 0.9, c, cena); }
    if (cb.trelicas) for (const a of cb.trelicas.angs) { const tr = cb.trelicas, e = tr.esp || 1.4, h0 = tr.alt == null ? 1.1 : tr.alt, c = tr.cor || '#e6e8ea';
      barra(pu(a, 0.02, h0), pu(a, 1.02, h0), e, c, grupo);
      for (const f of [0.02, 0.35, 0.68, 1.02]) barra(pu(a, f, 0), pu(a, f, h0), e * 0.35, c, grupo); }
    if (pl || ms) for (let i = 0; i < (inteiro ? n : n + 1); i++) { const a = angs[i];
      if (pl && i % (pl.cada || 1) === 0) { const f = pl.f == null ? 0.85 : pl.f, topo = pu(a, f, -0.1);
        barra([topo[0], topo[1], pl.base || 0], topo, pl.esp || 0.36, pl.cor || '#d9dcde', grupo);
        if (pl.viga !== false) barra(pu(a, 0, -0.32), pu(a, 1, -0.32), pl.espViga || 0.3, pl.corViga || pl.cor || '#d9dcde', grupo); }
      if (ms && i % (ms.cada || 1) === 0) { const f = ms.f == null ? 0.85 : ms.f, pe = pu(a, f, 0.1), topo = pu(a, f, ms.h || 3), q0 = pu(a - 0.4, f, 0), q1 = pu(a + 0.4, f, 0);
        const dl = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1, ab = ms.abre == null ? 1.2 : ms.abre, tx = (q1[0] - q0[0]) / dl * ab, ty = (q1[1] - q0[1]) / dl * ab, c = ms.cor || '#eef0f1', e = ms.esp || 0.22;
        barra([pe[0] - tx, pe[1] - ty, pe[2]], topo, e, c, grupo); barra([pe[0] + tx, pe[1] + ty, pe[2]], topo, e, c, grupo);
        barra(topo, pu(a, 0, 0.1), e * 0.6, c, grupo); barra(topo, pu(a, 1, 0.1), e * 0.6, c, grupo); } }
  }
  /* ---- A COBERTURA DE FOLHAS (o Beira-Rio; dono, 14/11/2026: "observe a cobertura pra ficar mais condizente"): cada
     folha é uma membrana abaulada que nasce numa ponta no chão, do lado de fora, alarga subindo pela fachada, encosta
     nas vizinhas no alto e vai até o anel de dentro. `perfil`: [[f, altura, largura], ...] de dentro (f = 0) pra fora
     (f = 1 na beira da arquibancada; mais que 1, a perna descendo); a largura vai de 1 (encostada) a 0 (a ponta).
     A parte em cima das cadeiras sai vazada na foto de cima; a perna, do lado de fora, fica inteira. ---- */
  for (const fo of ficha.folhas || []) {
    const n = fo.n || 60, perfil = fo.perfil, bojo = fo.bojo == null ? 3 : fo.bojo, fen = fo.fenda == null ? 0.05 : fo.fenda, passo = 360 / n, T = [-1, -0.6, -0.2, 0.2, 0.6, 1];
    const pt = (ang, f, h) => { const r0 = raioDe(ang, fo.dentro), r1 = raioDe(ang, fo.fora), q = ponto(ang, r0 + (r1 - r0) * f); return P(q[0], q[1], h); };
    for (let i = 0; i < n; i++) {
      const ac = passo * (i + 0.5), c = i % 2 ? (fo.cor2 || fo.cor || '#f6f6f2') : (fo.cor || '#f6f6f2');
      const est = perfil.map(([f, h, w]) => T.map(t => pt(ac + t * (passo / 2) * w * (1 - fen), f, h + bojo * Math.max(0.25, w) * (1 - t * t))));
      for (let k = 0; k < est.length - 1; k++) { const Mf = perfil[k][0] >= 1 ? Ro : R;
        for (let j = 0; j < T.length - 1; j++) Mf.quad(est[k][j], est[k + 1][j], est[k + 1][j + 1], est[k][j + 1], c); }
    }
    /* o anel de dentro (a treliça branca que segura as folhas) */
    const hd = perfil[0][1] + bojo, la = fo.anel == null ? 0.07 : fo.anel;
    for (let i = 0; i < n * 2; i++) { const a0 = 180 * i / n, a1 = 180 * (i + 1) / n;
      R.quad(pt(a0, 0.01, hd), pt(a1, 0.01, hd), pt(a1, -la, hd), pt(a0, -la, hd), i % 2 ? '#e3e6e8' : '#d3d7da');
      R.quad(pt(a0, -la, hd), pt(a1, -la, hd), pt(a1, -la, hd - 2.4), pt(a0, -la, hd - 2.4), '#c5c9cc'); }
    /* AS FOLHAS POR DENTRO (o Beira-Rio; dono, 23/12/2026, com as três fotos de dentro):
       · `luzBaixo` e `corBaixo`: a face de baixo das folhas, em cima das cadeiras, acende — a lona é translúcida e, de dentro,
         é clara; sai numa malha à parte, de material que brilha sozinho;
       · `trelicas: { alt, cor, ate, passos }`: debaixo de cada junta entre duas folhas, o arco de treliça de aço que as segura —
         a corda de cima na junta, a de baixo `alt` mais funda (mais rasa perto do anel de dentro) e o zigue-zague entre elas,
         do anel até `ate` (o ombro);
       · `luzAnel`: a fileira de luz em volta da abertura, debaixo do anel de dentro (a foto da noite). */
    if (fo.luzBaixo) { const Lz = Malha(), cb = fo.corBaixo || '#eeeeea';
      for (let i = 0; i < n; i++) { const ac = passo * (i + 0.5);
        /* (sem a fenda: por baixo, a junta é a treliça, e o céu não aparece entre uma folha e outra) */
        const est = perfil.filter(q => q[0] <= 1).map(([f, h, w]) => T.map(t => pt(ac + t * (passo / 2) * w, f, h - 0.45 + bojo * Math.max(0.25, w) * (1 - t * t))));
        for (let k = 0; k < est.length - 1; k++) for (let j = 0; j < T.length - 1; j++) Lz.quad(est[k][j], est[k + 1][j], est[k + 1][j + 1], est[k][j + 1], cb); }
      coberturas.add(Lz.malha({ emissive: new THREE.Color(cb), emissiveIntensity: fo.luzBaixo })); }
    if (fo.trelicas) { const tr = fo.trelicas, ct = tr.cor || '#d9dcdf', ate = tr.ate == null ? 1.14 : tr.ate, alt = tr.alt || 2.5, m = tr.passos || 14, g = 0.28, e = 0.1;
      const hDe = f => { for (let k = 0; k < perfil.length - 1; k++) { const [f0, h0] = perfil[k], [f1, h1] = perfil[k + 1]; if (f <= f1) return h0 + (h1 - h0) * (f - f0) / (f1 - f0); } return perfil[perfil.length - 1][1]; };
      const fundo = f => alt * (0.45 + 0.55 * Math.min(1, f));
      for (let i = 0; i < n; i++) { const a = passo * i;
        for (let j = 0; j < m; j++) { const f0 = ate * j / m, f1 = ate * (j + 1) / m, h0 = hDe(f0) - 0.3, h1 = hDe(f1) - 0.3, b0 = h0 - fundo(f0), b1 = h1 - fundo(f1), d = (f1 - f0) * e;
          R.quad(pt(a, f0, h0), pt(a, f1, h1), pt(a, f1, h1 - g), pt(a, f0, h0 - g), ct); R.quad(pt(a, f0, b0 + g), pt(a, f1, b1 + g), pt(a, f1, b1), pt(a, f0, b0), ct);
          if (j % 2) R.quad(pt(a, f0, b0), pt(a, f0 + d, b0), pt(a, f1, h1), pt(a, f1 - d, h1), ct); else R.quad(pt(a, f0, h0), pt(a, f0 + d, h0), pt(a, f1, b1), pt(a, f1 - d, b1), ct); } }
      /* (`voltas`: as terças de volta, de uma treliça à outra, nas frações dadas) */
      for (const f of tr.voltas || []) { const hv = hDe(f) - 0.3 - fundo(f) * 0.5;
        for (let i = 0; i < n; i++) { const a0 = passo * i, a1 = passo * (i + 1); R.quad(pt(a0, f, hv + 0.25), pt(a1, f, hv + 0.25), pt(a1, f, hv - 0.25), pt(a0, f, hv - 0.25), ct); } } }
    /* (`pe: { esp, cor }`: debaixo da ponta de cada folha, a coluna fina até o chão — a ponta não encosta no chão) */
    if (fo.pe) { const [fp, hp] = perfil[perfil.length - 1];
      for (let i = 0; i < n; i++) { const ac = passo * (i + 0.5), q = ponto(ac, raioDe(ac, fo.dentro) + (raioDe(ac, fo.fora) - raioDe(ac, fo.dentro)) * fp); barra([q[0], q[1], 0], [q[0], q[1], hp + 0.3], fo.pe.esp || 0.6, fo.pe.cor || '#cfd2d4', cena); } }
    /* (com a luz, o anel vira uma caixa fechada da altura da folha inteira: a face de baixo é a fileira de luz, e a face de
       fora tampa a boca de cada folha — senão, de dentro, cada uma terminava num arco escuro aberto pro anel) */
    if (fo.luzAnel) { const Lz = Malha(), cl = fo.corLuzAnel || '#fffbe8', hb = perfil[0][1] - 0.6, ca = fo.corAnel || '#e6e8e9';
      for (let i = 0; i < n * 2; i++) { const a0 = 180 * i / n, a1 = 180 * (i + 1) / n;
        Lz.quad(pt(a0, -la, hb), pt(a1, -la, hb), pt(a1, 0.03, hb), pt(a0, 0.03, hb), cl);
        R.quad(pt(a0, -la, hd - 2.4), pt(a1, -la, hd - 2.4), pt(a1, -la, hb), pt(a0, -la, hb), '#c5c9cc');
        R.quad(pt(a0, 0.005, hb), pt(a1, 0.005, hb), pt(a1, 0.005, hd), pt(a0, 0.005, hd), ca); }
      coberturas.add(Lz.malha({ emissive: new THREE.Color(cl), emissiveIntensity: fo.luzAnel })); }
  }
  /* ---- A COBERTURA DE ABÓBADAS (o Romeirão; dono, 14/11/2026): uma fileira de módulos de lona branca ao longo de
     uma arquibancada reta. Cada módulo é uma casca abaulada que nasce baixa atrás da arquibancada, sobe em arco e
     avança por cima das últimas fileiras até a treliça da frente, onde ficam os refletores. `u`, `comp`: o meio e o
     comprimento da fileira; `vFrente`, `vFundo`: de onde a onde vai (o sinal diz o lado); `perfil`: [[f, altura]],
     da frente (f = 0) ao pé de trás (f = 1). ---- */
  for (const ab of ficha.abobadas || []) {
    const n = ab.n || 8, mod = ab.comp / n, bojo = ab.bojo == null ? 2.6 : ab.bojo, T = [-1, -0.6, -0.2, 0.2, 0.6, 1], perfil = ab.perfil;
    const pv = f => ab.vFrente + (ab.vFundo - ab.vFrente) * f;
    for (let i = 0; i < n; i++) {
      const uc = ab.u - ab.comp / 2 + mod * (i + 0.5), c = i % 2 ? (ab.cor2 || ab.cor || '#f6f6f2') : (ab.cor || '#f6f6f2');
      const est = perfil.map(([f, h]) => T.map(t => P(uc + t * mod * 0.485, pv(f), h + bojo * (1 - t * t))));
      for (let k = 0; k < est.length - 1; k++) for (let j = 0; j < T.length - 1; j++) R.quad(est[k][j], est[k + 1][j], est[k + 1][j + 1], est[k][j + 1], c);
      /* o arco da frente de cada módulo (a testeira) e o tímpano de treliça de trás */
      for (let j = 0; j < T.length - 1; j++) { const a0 = est[0][j], a1 = est[0][j + 1]; R.quad(a0, a1, [a1[0], perfil[0][1] - 0.6, a1[2]], [a0[0], perfil[0][1] - 0.6, a0[2]], ab.corTesteira || '#dfe2e4'); }
      /* (`fundo: false` deixa a casca aberta atrás; `fundo: altura` fecha só até essa altura, `corFundo` pinta) */
      const ul = est[est.length - 1], bF = typeof ab.fundo === 'number' ? ab.fundo : 0.3; if (ab.fundo !== false) for (let j = 0; j < T.length - 1; j++) R.quad(ul[j], ul[j + 1], [ul[j + 1][0], bF, ul[j + 1][2]], [ul[j][0], bF, ul[j][2]], ab.corFundo || '#aab1b6');
    }
    /* a treliça da frente, com a fileira de refletores, e os pilares brancos de trás de cada divisa */
    /* (`concreto: true`, as abóbadas de concreto do Godofredo Cruz: sem a treliça nem os refletores da frente) */
    const hf = perfil[0][1], vf = ab.vFrente, sg = ab.vFundo > ab.vFrente ? 1 : -1;
    if (!ab.concreto) {
    caixa(ab.comp, 0.5, 0.5, '#8d949a', ab.u, hf - 0.4, -vf, coberturas); caixa(ab.comp, 0.5, 0.5, '#8d949a', ab.u, hf - 2.8, -(vf + sg * 1.6), coberturas);
    for (let k = 0; k <= n * 3; k++) caixa(0.35, 2.6, 0.35, '#8d949a', ab.u - ab.comp / 2 + ab.comp * k / (n * 3), hf - 1.6, -(vf + sg * 0.8), coberturas);
    for (let k = 0; k < n * 2; k++) caixa(2.2, 1.1, 0.7, '#22262a', ab.u - ab.comp / 2 + ab.comp * (k + 0.5) / (n * 2), hf - 3.2, -(vf - sg * 0.2), coberturas);
    }
    for (let k = 0; k <= n; k++) { const f = ab.pilarEm == null ? 0.62 : ab.pilarEm, hp = perfil.reduce((q, [pf, ph]) => Math.abs(pf - f) < Math.abs(q[0] - f) ? [pf, ph] : q, perfil[0])[1];
      caixa(ab.espPilar || 0.8, hp, ab.espPilar || 0.8, ab.corPilar || '#f1f1ed', ab.u - ab.comp / 2 + mod * k, hp / 2, -pv(f), ab.concreto ? coberturas : cena); }
  }
  /* ---- A CONCHA (o Bezerrão; dono, 16/11/2026: "Veja o formato da cobertura com mais detalhes"): a meia cúpula branca atrás
     de um arco alto. Em planta é um D: a superelipse de centro (`cu`, `cv`), semieixos `a` (ao longo do campo) e `b` (pra
     trás) e expoente `p` (2 = elipse; mais que 2, os lados mais retos), cortada na frente pela linha do ARCO (`vArco`). O
     arco sobe de `base` (a altura da beirada, nas duas pontas) até perto de `h` (no meio); dali a casca ainda sobe um
     pouco pra trás, até o cume (`cume`: a que fração do caminho do arco à beirada, 0,22 por padrão; 0 = o cume é o
     próprio arco), e desce em quarto de círculo até a beirada, que corre em cima do MURO em D (`muro: { cor, hFrente, vFrente }`: nasce baixo ao lado da frente da
     arquibancada e chega na altura da beirada na linha do arco). `lado: -1` vira a concha pro outro lado do campo.
     `opacaDe`: de que `v` pra trás a casca sai inteira na foto de cima (atrás das cadeiras; na frente disso sai
     transparente, como toda cobertura). `escoras: { n, v, h, abre, cor, esp }`: os cavaletes em V que seguram o arco,
     com o pé no alto da arquibancada. ---- */
  for (const c of ficha.conchas || []) {
    const sg = c.lado === -1 ? -1 : 1, p = c.p || 2, y0 = Math.abs(c.vArco - c.cv), k = Math.pow(y0 / c.b, p), t0 = Math.asin(Math.pow(y0 / c.b, p / 2)), n = c.n || 30, m = c.m || 9;
    /* a altura: cada fatia (um `x`) tem a sua crista, que cai pros lados como o arco; ao longo da fatia, da frente (f = 0)
       à beirada (f = 1), o perfil sobe até o cume e cai em quarto de círculo */
    const aF = c.a * Math.pow(1 - k, 1 / p), fc = c.cume == null ? 0.22 : c.cume, yBeira = x => c.b * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / c.a, p)), 1 / p);
    const crista = x => (c.h - c.base) * Math.sqrt(Math.max(0, 1 - Math.pow(Math.min(1, Math.abs(x) / aF), p)));
    const alt = (x, y) => { const yr = yBeira(x), f = yr > y0 + 0.01 ? Math.max(0, Math.min(1, (y - y0) / (yr - y0))) : 1, q = (f - fc) / (1 - fc);
      return c.base + crista(x) * Math.sqrt(Math.max(0, 1 - q * q)); };
    const beira = t => [c.a * Math.sign(Math.cos(t)) * Math.pow(Math.abs(Math.cos(t)), 2 / p), c.b * Math.sign(Math.sin(t)) * Math.pow(Math.abs(Math.sin(t)), 2 / p)];
    const pt = (x, y, h) => P(c.cu + x, c.cv + sg * y, h == null ? alt(x, y) : h);
    const th = i => t0 + (Math.PI - 2 * t0) * i / n, corArco = c.corArco || '#c9cdd0', hArco = c.hArco || 2.2;
    for (let i = 0; i < n; i++) {
      const [xa, ya] = beira(th(i)), [xb, yb] = beira(th(i + 1)), cor = i % 2 ? (c.cor2 || c.cor || '#f4f4f0') : (c.cor || '#f4f4f0');
      for (let j = 0; j < m; j++) {
        /* (as fileiras se apertam perto da beirada, onde a casca cai mais depressa) */
        const f0 = Math.sin(j / m * Math.PI / 2), f1 = Math.sin((j + 1) / m * Math.PI / 2);
        const a0 = [xa, y0 + (ya - y0) * f0], a1 = [xa, y0 + (ya - y0) * f1], b0 = [xb, y0 + (yb - y0) * f0], b1 = [xb, y0 + (yb - y0) * f1];
        const M = c.opacaDe != null && sg * (c.cv + sg * (a0[1] + b1[1]) / 2 - c.opacaDe) >= 0 ? Ro : R;
        M.quad(pt(...a0), pt(...b0), pt(...b1), pt(...a1), cor);
      }
      /* o arco de treliça da frente: a testeira e o banzo de baixo */
      const za = alt(xa, y0), zb = alt(xb, y0);
      R.quad(pt(xa, y0 - 0.15, za + 0.3), pt(xb, y0 - 0.15, zb + 0.3), pt(xb, y0 - 0.15, zb - hArco), pt(xa, y0 - 0.15, za - hArco), corArco);
      R.quad(pt(xa, y0 - 0.15, za - hArco), pt(xb, y0 - 0.15, zb - hArco), pt(xb, y0 + 2.6, zb - hArco), pt(xa, y0 + 2.6, za - hArco), c.corArco2 || '#aeb4b9');
    }
    if (c.escoras) { const e = c.escoras, abre = e.abre == null ? 4 : e.abre;
      for (let q = 0; q < e.n; q++) { const x = -aF * 0.84 + aF * 1.68 * (e.n > 1 ? q / (e.n - 1) : 0.5), pe = [c.cu + x, e.v, e.h];
        for (const d of [-abre, abre]) barra(pe, [c.cu + x + d, c.cv + sg * y0, alt(x + d, y0) - hArco], e.esp || 0.55, e.cor || '#d9dcde', coberturas);
        if (e.pilar !== false) caixa(1, e.h - (e.pe || 0), 1, e.corPilar || '#d9dcde', pe[0], (e.h + (e.pe || 0)) / 2, -pe[1], cena); } }
    if (c.muro) { const mu = c.muro, yF = sg * (mu.vFrente - c.cv), tA = Math.asin(Math.sign(yF) * Math.pow(Math.min(1, Math.abs(yF) / c.b), p / 2)), n2 = mu.n || 56, hF = mu.hFrente == null ? 4 : mu.hFrente;
      const topo = y => y >= y0 ? c.base : hF + (c.base - hF) * Math.max(0, (y - yF) / Math.max(0.1, y0 - yF));
      for (let i = 0; i < n2; i++) { const [xa, ya] = beira(tA + (Math.PI - 2 * tA) * i / n2), [xb, yb] = beira(tA + (Math.PI - 2 * tA) * (i + 1) / n2);
        Pm.quad(pt(xa, ya, 0), pt(xb, yb, 0), pt(xb, yb, topo(yb)), pt(xa, ya, topo(ya)), i % 2 ? (mu.cor2 || mu.cor || '#2e7d4f') : (mu.cor || '#2e7d4f')); } }
  }
  /* ---- O ALAMBRADO e O MURO (dono, 15/11/2026: "adicionando cerca de alambrado ao redor do campo caso a arquibancada não
     seja colada no campo"; "um muro por de trás da arquibancada [...] pra mostrar pro jogador uma limitação da área de
     briga"). Os dois nascem sozinhos, do desenho da ficha:
     · o ALAMBRADO corre pela beira de dentro do PRIMEIRO anel: onde ele é chão (`passagem`), do chão pra cima; onde ele é
       arquibancada longe do campo (mais de `limiar` metros da linha, 8 por padrão), em cima da mureta;
     · o MURO fecha todo lugar onde o chão andável acaba sem parede: o fundo e as pontas de cada lance, a beira de fora e as
       pontas de cada piso, o fundo e os lados de cada `reta`. O teste é o do jogo (`andavel`): se um metro adiante não se
       anda, tem muro.
     `alambrado: false` e `muro: false` na ficha desligam (as arenas, que não têm nem um nem outro);
     `alambrado: { h, cor, limiar, corTela, opacidade }` e `muro: { cor }` ajustam. ---- */
  {
    const ALA = ficha.alambrado, MURO = ficha.muro, ult = ficha.aneis.length - 1;
    const corMuro = (MURO && MURO.cor) || ficha.corMuro || (ficha.fachada && ficha.fachada.cor) || '#d9d6cc';
    const dir = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], q = Math.hypot(dx, dy) || 1; return [dx / q, dy / q]; };
    const entre = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
    const semChao = (q, n, d) => !andavel(ficha, q[0] + n[0] * d, q[1] + n[1] * d);
    /* um pedaço de muro entre dois pontos da beira (`n` aponta pra fora): as duas faces e a faixa de cima */
    const muroEntre = (e0, e1, n, ha, hb, esp) => {
      const i0 = [e0[0] - n[0] * esp, e0[1] - n[1] * esp], i1 = [e1[0] - n[0] * esp, e1[1] - n[1] * esp];
      Pm.quad(P(e0[0], e0[1], 0), P(e1[0], e1[1], 0), P(e1[0], e1[1], hb), P(e0[0], e0[1], ha), corMuro);
      Pm.quad(P(i0[0], i0[1], 0), P(i1[0], i1[1], 0), P(i1[0], i1[1], hb), P(i0[0], i0[1], ha), corMuro);
      Pm.quad(P(e0[0], e0[1], ha), P(e1[0], e1[1], hb), P(i1[0], i1[1], hb), P(i0[0], i0[1], ha), corMuro);
    };
    /* a régua de um lance e a de um piso: onde cai cada ponto e a altura do degrau ali */
    const lance = (anel, t) => { const G = colunasDe(ficha, anel, t), cd = t.dentro || anel.dentro, cf = t.fora || anel.fora, h0 = (t.h || anel.h)[0], incl = def(t.inclinacao, anel.inclinacao);
      const h1 = incl != null ? h0 + incl * G.prof : (t.h || anel.h)[1], fund = G.fundura, topo = ang => incl != null ? h0 + (h1 - h0) * fund(ang) / G.prof : h1;
      const passo = Math.max(1, Math.round(3 / G.larguraCel)), ix = []; for (let i = 0; i < G.n; i += passo) ix.push(i); ix.push(G.n);
      return { pos: G.pos, angs: ix.map(i => G.angs[i]), h0, prof: G.prof, alt: (ang, f) => h0 + (topo(ang) - h0) * Math.max(0, (f - G.fc) / Math.max(0.05, 1 - G.fc)), chao: false }; };
    const piso = (anel, t) => { const cd = t.dentro || anel.dentro, cf = t.fora || anel.fora, vao = t.ate - t.de, retoP = t.reto !== false && !!(anel.reto || t.reto) && !curva(cd) && !curva(cf);
      const em = (ang, c) => retoP ? pontoPor(paramDe(ang, cd), c) : ponto(ang, raioDe(ang, c)), pos = (ang, f) => entre(em(ang, cd), em(ang, cf), f);
      const n = Math.max(2, Math.ceil(vao / 2)), m = t.de + vao / 2, a = pos(m, 0), b = pos(m, 1);
      return { pos, angs: Array.from({ length: n + 1 }, (_, i) => t.de + vao * i / n), h0: 0, prof: Math.max(1, Math.hypot(b[0] - a[0], b[1] - a[1])), alt: () => 0, chao: true }; };
    if (MURO !== false) {
      ficha.aneis.forEach((anel, ia) => { for (const t of anel.trechos) {
        if (t.tipo === 'vazio' || (t.tipo === 'passagem' && t.alt > 1)) continue;
        const L = t.tipo === 'passagem' ? piso(anel, t) : lance(anel, t), alto = L.chao ? 2.6 : (t.parapeito == null ? 1.2 : t.parapeito), esp = 0.8, vao = t.ate - t.de;
        /* o fundo (o lance do último anel e o de `paredeAtras` já têm a parede) */
        if (L.chao || !(ia === ult || t.paredeAtras)) for (let i = 0; i < L.angs.length - 1; i++) { const a0 = L.angs[i], a1 = L.angs[i + 1], am = (a0 + a1) / 2, q = L.pos(am, 1), n = dir(L.pos(am, 0.8), q);
          if (semChao(q, n, 1.2)) muroEntre(L.pos(a0, 1), L.pos(a1, 1), n, L.alt(a0, 1) + alto, L.alt(a1, 1) + alto, esp); }
        /* as duas pontas */
        if (vao < 359.5) for (const [ang, den] of [[t.de, t.de + Math.min(0.6, vao * 0.05)], [t.ate, t.ate - Math.min(0.6, vao * 0.05)]]) { const K = Math.max(1, Math.ceil(L.prof / 3));
          for (let k = 0; k < K; k++) { const f0 = k / K, f1 = (k + 1) / K, fm = (f0 + f1) / 2, e = L.pos(ang, fm), n = dir(L.pos(den, fm), e);
            if (semChao(e, n, 1)) muroEntre(L.pos(ang, f0), L.pos(ang, f1), n, L.alt(ang, f0) + alto, L.alt(ang, f1) + alto, esp); } }
      } });
      for (const t of ficha.retas || []) { if (t.soDesenho) continue; const a = t.ang * RAD, o = [Math.cos(a), Math.sin(a)], tg = [-Math.sin(a), Math.cos(a)], pt = (x, y) => [t.u + tg[0] * x + o[0] * y, t.v + tg[1] * x + o[1] * y];
        const par = t.parapeito == null ? 1.2 : t.parapeito, hy = y => t.h[0] + (t.h[1] - t.h[0]) * y / t.prof + par, K = Math.max(1, Math.ceil(t.comp / 3)), J = Math.max(1, Math.ceil(t.prof / 3));
        for (let k = 0; k < K; k++) { const x0 = -t.comp / 2 + t.comp * k / K, x1 = -t.comp / 2 + t.comp * (k + 1) / K; if (semChao(pt((x0 + x1) / 2, t.prof), o, 1.2)) muroEntre(pt(x0, t.prof), pt(x1, t.prof), o, hy(t.prof), hy(t.prof), 0.8); }
        for (const sg of [-1, 1]) { const n = [tg[0] * sg, tg[1] * sg]; for (let k = 0; k < J; k++) { const y0 = t.prof * k / J, y1 = t.prof * (k + 1) / J;
          if (semChao(pt(sg * t.comp / 2, (y0 + y1) / 2), n, 1)) muroEntre(pt(sg * t.comp / 2, y0), pt(sg * t.comp / 2, y1), n, hy(y0), hy(y1), 0.8); } }
      }
    }
    if (ALA !== false && ficha.aneis.length) {
      const cfg = ALA && typeof ALA === 'object' ? ALA : {}, corA = cfg.cor || '#e3e6e8', corBase = cfg.corBase || '#cfccc2', limiar = cfg.limiar == null ? 8 : cfg.limiar, CAMPO = { a: 52.5, b: 34, r: 0 }, tela = [];
      /* a cerca por uma linha de pontos: um poste a cada 3 m, o cano de cima e a tela */
      /* (com a beira de peças, o alambrado do chão é a peça da sessão dos modelos: a de vidro onde a ficha pede `corTela`, a de tela nas demais; fica o cano de cima, que é o que se vê do alto) */
      const MOD = PECAS3D && (ficha.pecas || []).some(q => /^trave_gol/.test(q[0])) ? (cfg.corTela ? 'alambrado_vidro' : 'alambrado_grade') : null, comPeca = MOD && PECAS3D.pronta(MOD) ? [] : null;
      const cerca = (pts, base, alt) => { if (comPeca && base < 0.5) { let ant = pts[0]; const linha = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], Lg = Math.hypot(b[0] - a[0], b[1] - a[1]); for (let s = 0; s <= Lg; s += 0.1) { const p = entre(a, b, s / (Lg || 1)); if (Math.hypot(p[0] - ant[0], p[1] - ant[1]) >= 2.98) { linha.push([ant, p]); ant = p; } } }
          for (const [a, b] of linha) { const u = (a[0] + b[0]) / 2, v = (a[1] + b[1]) / 2, d = dir(a, b), k = u * -d[1] + v * d[0] > 0 ? 1 : -1, n = [-d[1] * -k, d[0] * -k], y = MOD === 'alambrado_vidro' ? 2.2 : 2.45, w = [n[0] * 0.09, n[1] * 0.09]; comPeca.push({ nome: MOD, x: u, y: 0.05, z: -v, rumo: Math.atan2(n[1], n[0]), cor: corA });
            Pm.quad(P(a[0] - w[0], a[1] - w[1], y), P(b[0] - w[0], b[1] - w[1], y), P(b[0] + w[0], b[1] + w[1], y), P(a[0] + w[0], a[1] + w[1], y), corA); }
          return; } for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], m = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)), d = dir(a, b), n = [-d[1] * 0.2, d[0] * 0.2], g = [-d[1] * 0.3, d[0] * 0.3];
          for (let k = 0; k < m; k++) { const p0 = entre(a, b, k / m), p1 = entre(a, b, (k + 1) / m), y = base + alt;
            caixa(0.42, alt, 0.42, corA, p0[0], base + alt / 2, -p0[1]);
            /* (no chão, a cerca nasce de uma mureta baixa de concreto) */
            if (base < 0.5) { Pm.quad(P(p0[0] - g[0], p0[1] - g[1], 0.6), P(p1[0] - g[0], p1[1] - g[1], 0.6), P(p1[0] + g[0], p1[1] + g[1], 0.6), P(p0[0] + g[0], p0[1] + g[1], 0.6), corBase);
              for (const sg of [-1, 1]) Pm.quad(P(p0[0] + g[0] * sg, p0[1] + g[1] * sg, 0), P(p1[0] + g[0] * sg, p1[1] + g[1] * sg, 0), P(p1[0] + g[0] * sg, p1[1] + g[1] * sg, 0.6), P(p0[0] + g[0] * sg, p0[1] + g[1] * sg, 0.6), corBase); }
            Pm.quad(P(p0[0] - n[0], p0[1] - n[1], y), P(p1[0] - n[0], p1[1] - n[1], y), P(p1[0] + n[0], p1[1] + n[1], y), P(p0[0] + n[0], p0[1] + n[1], y), corA);
            for (const q of [P(p0[0], p0[1], base), P(p1[0], p1[1], base), P(p1[0], p1[1], y), P(p0[0], p0[1], base), P(p1[0], p1[1], y), P(p0[0], p0[1], y)]) tela.push(q[0], q[1], q[2]); } }
        if (pts.length) { const z = pts[pts.length - 1]; caixa(0.42, alt, 0.42, corA, z[0], base + alt / 2, -z[1]); } };
      const anel = ficha.aneis[0];
      for (const t of anel.trechos) {
        if (t.tipo === 'vazio' || (t.tipo === 'passagem' && t.alt > 1)) continue;
        if (t.tipo === 'passagem') { const L = piso(anel, t); cerca(L.angs.map(a => L.pos(a, 0)), 0, cfg.h || 2.4); continue; }
        const m = (t.de + t.ate) / 2; if (raioDe(m, t.dentro || anel.dentro) - raioDe(m, CAMPO) < limiar) continue;
        const L = lance(anel, t); cerca(L.angs.map(a => L.pos(a, 0)), L.h0 + 1.1, 1.5);
      }
      if (comPeca && comPeca.length) cena.add(PECAS3D.espalhar(comPeca));
      if (tela.length) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(tela, 3));
        /* (`corTela` e `opacidade`: o alambrado de VIDRO do Presidente Vargas, de painel azulado entre montantes brancos) */
        cena.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: cfg.corTela || corA, transparent: true, opacity: cfg.opacidade || 0.3, side: THREE.DoubleSide, depthWrite: false }))); }
    }
  }
  if (!Ro.vazia) cena.add(Ro.malha());
  if (!A.vazia) cena.add(A.malha());
  if (!Pm.vazia) cena.add(Pm.malha());
  if (!R.vazia) coberturas.add(R.malha());

  /* ---- a fachada de pilares (Castelão) ---- */
  const fc = ficha.fachada || {};
  if (fc.pilares) {
    /* (`angulos: [..]`: o ângulo de cada pilar, um a um, em vez de `n` iguais — o Maracanã, 23/12/2026: as 60 colunas são
       iguais pelo comprimento da elipse, medidas no satélite, e não pelo ângulo do centro) */
    const n = fc.pilares.angulos ? fc.pilares.angulos.length : fc.pilares.n, alt = fc.pilares.h, c = fc.pilares.contorno || fc.contorno || lim.fora;
    /* (as barras das treliças vão em duas malhas só, a de fora e a de cima do telhado: antes cada barra era uma peça, e eram
       milhares no GLB) */
    const Tc = Malha(), Tk = Malha();
    /* (`desde`: o ângulo da primeira treliça — no Castelão, 3°: pelo satélite e pelas fotos de frente, o meio de cada ponta e
       de cada lateral cai no meio de um vão entre duas treliças, não numa treliça) */
    for (let i = 0; i < n; i++) {
      const a = fc.pilares.angulos ? fc.pilares.angulos[i] : (fc.pilares.desde || 0) + 360 * i / n, w0 = ponto(a, raioDe(a, c) + (fc.pilares.pe == null ? 9 : fc.pilares.pe)), w1 = ponto(a, raioDe(a, c) + (fc.pilares.topo == null ? 1 : fc.pilares.topo));
      /* A TRELIÇA EM ARCO (o Castelão; dono, 18/11/2026, com duas fotos aéreas: "Veja nesse ângulo pra aprimorar a
         cobertura. É parte importante do estádio"): com `trelica: { caminho, larg, passos, esp }` o pilar é uma treliça branca
         que nasce no chão fora da fachada, sobe colada no vidro em curva, passa a beira do telhado e segue POR CIMA dele até
         perto do meio. `caminho` são os pontos [quanto fica pra fora do contorno, altura] em metros (negativo: por cima do
         telhado, pra dentro); o fuso tem duas cordas lado a lado que se abrem até `larg` e se juntam nas pontas, com o
         zigue-zague entre elas. */
      if (fc.pilares.trelica) { const tr = fc.pilares.trelica, k = tr.passos || 16, hw = (tr.larg || 2.6) / 2, e = tr.esp || 0.35, cor = fc.pilares.cor || '#f4f4ef';
        const tx = -Math.sin(a * RAD), ty = Math.cos(a * RAD), rc = raioDe(a, c);
        /* (as 60 são iguais, também as do vitral — dono, 22/12/2026: "a treliça da área da fachada de vidro verde passa por dentro
           do vidro, ela é uma treliça com o layout igual o das demais"; quem muda lá é o vidro, que passa por fora delas) */
        const cm0 = tr.caminho || [[fc.pilares.pe || 9, 0], [fc.pilares.topo || 1, alt]];
        const cam = cm0.map(([dr, h]) => { const q = ponto(a, rc + dr); return [q[0], q[1], h]; });
        const acum = [0]; for (let q = 1; q < cam.length; q++) acum.push(acum[q - 1] + Math.hypot(cam[q][0] - cam[q - 1][0], cam[q][1] - cam[q - 1][1], cam[q][2] - cam[q - 1][2]));
        const Ltot = acum[acum.length - 1] || 1;
        const em = sv => { const d = sv * Ltot; let q = 1; while (q < cam.length - 1 && acum[q] < d) q++;
          const t = (d - acum[q - 1]) / ((acum[q] - acum[q - 1]) || 1), A = cam[q - 1], B = cam[q]; return [A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]; };
        /* (o fuso é mais largo embaixo do meio e afina até a PONTA lá em cima: `bojo`, a fração da altura onde é mais largo) */
        /* (`afina`: o expoente do afinamento de cima — maior, a lança fica mais fina já desde o bojo, como na foto da esplanada) */
        /* (`lanca: [de, larg, ponta]`: o fuso afina até `larg` (fração da largura do bojo) em `de` (fração do comprimento) e
           dali até a ponta segue uma LANÇA fina, afinando reto até `ponta` — o Castelão, 22/12/2026, pela foto aérea do vitral:
           acima do vidro a treliça tem só uns 1 m de largura e, a 45 m, uns 0,7 m) */
        const bj = tr.bojo == null ? 0.5 : tr.bojo, af = tr.afina || 0.7, ln = tr.lanca, larg = sv => sv <= bj ? Math.pow(Math.sin(Math.PI / 2 * sv / bj), 0.7)
          : !ln ? Math.pow(Math.max(0, Math.cos(Math.PI / 2 * (sv - bj) / (1 - bj))), af)
          : sv < ln[0] ? ln[1] + (1 - ln[1]) * Math.pow(Math.max(0, Math.cos(Math.PI / 2 * (sv - bj) / (ln[0] - bj))), af)
          : ln[1] + ((ln[2] == null ? 0.05 : ln[2]) - ln[1]) * (sv - ln[0]) / ((1 - ln[0]) || 1);
        const corda = (sv, lado) => { const [x, y, h] = em(sv), w = hw * Math.max(0, larg(sv)) * lado; return new THREE.Vector3(x + tx * w, h, -(y + ty * w)); };
        /* A SEÇÃO EM TRIÂNGULO (a foto da esplanada e a de frente do vitral, 22/12/2026): de frente a treliça mostra duas
           cordas de fora, lado a lado, com o zigue-zague entre elas; de lado ela é um fuso — a terceira corda, a de dentro,
           corre `fundo` metros pra dentro da curva (mais funda no bojo e encontrando as outras nas pontas), com o zigue-zague
           nas duas faces do lado. `travessas`: a barra de través entre as duas cordas de fora, de tantos em tantos passos */
        const fu = tr.fundo || 0, dentro = sv => { const [x, y, h] = em(sv), A = em(Math.max(0, sv - 0.01)), B = em(Math.min(1, sv + 0.01));
          const T = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], N = [T[1] * 0 - T[2] * ty, T[2] * tx - T[0] * 0, T[0] * ty - T[1] * tx], nl = Math.hypot(N[0], N[1], N[2]) || 1;
          const dd = fu * Math.max(0, larg(sv)) / nl; return new THREE.Vector3(x + N[0] * dd, h + N[2] * dd, -(y + N[1] * dd)); };
        /* (o pedaço por cima do telhado vai com a cobertura: na vista de cima do jogo ele sai vazado junto com ela, e não tapa
           a arquibancada) */
        const barra = (A, B, ee, cc) => { const d = B.clone().sub(A), L = d.length(); if (L < 0.05) return; d.divideScalar(L);
          const r2 = (ee || e) / 2, ref = Math.abs(d.y) > 0.9 ? new THREE.Vector3(1, 0, 0) : new THREE.Vector3(0, 1, 0);
          const u1 = new THREE.Vector3().crossVectors(d, ref).normalize().multiplyScalar(r2), u2 = new THREE.Vector3().crossVectors(d, u1).normalize().multiplyScalar(r2);
          const cs = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([p1, p2]) => [A.clone().addScaledVector(u1, p1).addScaledVector(u2, p2).toArray(), B.clone().addScaledVector(u1, p1).addScaledVector(u2, p2).toArray()]);
          const T = Math.hypot((A.x + B.x) / 2, (A.z + B.z) / 2) < rc + 2 ? Tk : Tc;
          for (let q = 0; q < 4; q++) { const [a0, b0] = cs[q], [a1, b1] = cs[(q + 1) % 4]; T.quad(a0, a1, b1, b0, cc || cor); } };
        const ec = e * (tr.grossa || 1), el = e * (tr.fina || 1), tv = tr.travessas || 0;
        for (let j = 0; j < k; j++) { const s0 = j / k, s1 = (j + 1) / k, a0 = corda(s0, 1), a1 = corda(s1, 1), b0 = corda(s0, -1), b1 = corda(s1, -1);
          barra(a0, a1, ec); barra(b0, b1, ec); barra(j % 2 ? a0 : b0, j % 2 ? b1 : a1, el);
          if (tv && j % tv === 0 && j) barra(a0, b0, el);
          if (fu) { const c0 = dentro(s0), c1 = dentro(s1); barra(c0, c1, ec); barra(j % 2 ? a0 : c0, j % 2 ? c1 : a1, el); barra(j % 2 ? c0 : b0, j % 2 ? b1 : c1, el); } }
        /* as AMARRAS (`amarras: [[altura, até onde], ...]`): a treliçinha deitada que prende o pilar à beira do telhado — duas
           barras em V, da treliça (na altura dada) até o ponto [pra fora do contorno] na mesma altura */
        /* os CABOS (`cabos: [[pra fora do contorno, altura], ...]`): o tirante fino da ponta da treliça até o telhado (a foto da
           esplanada do Castelão, 22/12/2026) */
        for (const [drc, hc] of tr.cabos || []) { const pT = em(1), alvo = ponto(a, rc + drc); barra(new THREE.Vector3(pT[0], pT[2], -pT[1]), new THREE.Vector3(alvo[0], hc, -alvo[1]), 0.09, '#c9cccc'); }
        for (const [ha, dra] of tr.amarras || []) { let sv = 0; for (let q = 0; q <= 40; q++) if (em(q / 40)[2] <= ha) sv = q / 40;
          const [x, y] = em(sv), alvo = ponto(a, rc + dra);
          for (const lado of [1, -1]) barra(new THREE.Vector3(x + tx * hw * 0.6 * lado, ha, -(y + ty * hw * 0.6 * lado)), new THREE.Vector3(alvo[0], ha, -alvo[1])); }
        continue; }
      /* O PÓRTICO EM LÂMINA (o Mineirão; dono, 23/12/2026, com a foto da fachada e a aérea): com `perfil: [[pra fora do contorno,
         altura], ...]` o pilar é uma lâmina de `esp` metros de espessura com esse desenho no plano do raio — no Mineirão, o pé
         fino encostado na parede, a face de fora inclinada pra fora e, em cima, o dente que passa do anel do telhado */
      if (fc.pilares.perfil) { const rc = raioDe(a, c), b0 = ponto(a, rc), es = fc.pilares.esp || 1.1;
        const sh = new THREE.Shape(fc.pilares.perfil.map(([dr, h]) => new THREE.Vector2(dr, h))), g = new THREE.ExtrudeGeometry(sh, { depth: es, bevelEnabled: false });
        g.translate(0, 0, -es / 2); const m = sombra(new THREE.Mesh(g, mat(fc.pilares.cor || '#f4f4ef', { flatShading: true })));
        m.position.set(b0[0], 0, -b0[1]); m.rotation.y = a * RAD; cena.add(m);
        /* A CABEÇA EM Y (o Maracanã; as fotos de fora de 24/12/2026 — o drone de frente: a coluna se abre, com os lados curvos,
           onde encosta na viga reta). `capitel: [[altura, meia largura, pra fora do contorno, meio fundo], ...]`, de baixo pra
           cima: fatias retangulares no plano da fachada, ligadas uma na outra (as de cima e de baixo ficam dentro da coluna e da
           viga, sem tampa) */
        if (fc.pilares.capitel) { const fs = fc.pilares.capitel, cs = Math.cos(a * RAD), sn = Math.sin(a * RAD);
          const canto = ([h, w, dr, f], sw, sf) => { const r = rc + dr + sf * f; return P(cs * r - sn * sw * w, sn * r + cs * sw * w, h); };
          for (let k = 0; k < fs.length - 1; k++) for (const [s1, f1, s2, f2] of [[-1, 1, 1, 1], [1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1]])
            Tc.quad(canto(fs[k], s1, f1), canto(fs[k], s2, f2), canto(fs[k + 1], s2, f2), canto(fs[k + 1], s1, f1), fc.pilares.cor || '#f4f4ef'); }
        continue; }
      const comp = Math.hypot(w1[0] - w0[0], w1[1] - w0[1], alt);
      const m = sombra(new THREE.Mesh(new THREE.BoxGeometry(fc.pilares.esp || 1.1, comp, fc.pilares.fundo || 2.2), mat(fc.pilares.cor || '#f4f4ef')));
      m.position.set((w0[0] + w1[0]) / 2, alt / 2, -(w0[1] + w1[1]) / 2);
      m.rotation.order = 'YXZ'; m.rotation.y = -a * RAD + Math.PI / 2; m.rotation.x = -Math.atan2(Math.hypot(w1[0] - w0[0], w1[1] - w0[1]), alt);
      cena.add(m);
    }
    if (!Tc.vazia) cena.add(Tc.malha()); if (!Tk.vazia) coberturas.add(Tk.malha());
  }
  /* ---- A FACHADA DE GALERIAS ABERTAS (o Mangueirão; dono, 16/11/2026, com duas fotos de fora: "veja como se constrói a
     fachada do estádio, voce fez só um bloco liso"). Estádio de concreto dos anos 70 não tem parede por fora: tem ANDARES
     DE GALERIA, um em cima do outro, abertos. De fora se vê a beira branca de cada laje com a mureta, o vão escuro entre
     uma e outra, os pilares grossos recuados e, embaixo, o anel largo da rampa, também aberto por baixo.
     `fachada.galerias: { dentro, fora, pisos: [altura, ...], bordas: [altura, ...] (só a beira, onde o piso já existe),
     esp, guarda, cor, corPiso, corFundo, topo, pilares: { n, recuo, larg, h, cor }, deck: { fora, h, guarda, cor, corPiso,
     corVao } }`. ---- */
  /* (`galerias` pode ser uma LISTA: cada pedaço da volta com a sua fachada — o Arruda, com a social de um jeito e as gerais de outro) */
  for (const g of Array.isArray(fc.galerias) ? fc.galerias : fc.galerias ? [fc.galerias] : []) {
    /* (malha própria: as do chão e das paredes já foram fechadas mais acima) */
    const passo = g.passo || 3, esp = g.esp == null ? 0.45 : g.esp, gd = g.guarda == null ? 1 : g.guarda, Gm = Malha();
    /* (`de`, `ate`: as galerias só num arco — a ferradura da Fonte Nova, aberta num dos fundos) */
    const A0 = g.de || 0, A1 = g.ate == null ? A0 + 360 : g.ate;
    const faixaV = (c, dr, h0, h1, cor) => { for (let a = A0; a < A1 - 1e-6; a += passo) { const q0 = ponto(a, raioDe(a, c) + dr), q1 = ponto(a + passo, raioDe(a + passo, c) + dr);
      Gm.quad(P(q0[0], q0[1], h0), P(q1[0], q1[1], h0), P(q1[0], q1[1], h1), P(q0[0], q0[1], h1), cor); } };
    const laje = (c0, c1, h, cor) => { for (let a = A0; a < A1 - 1e-6; a += passo) { const p = (ang, c) => { const q = ponto(ang, raioDe(ang, c)); return P(q[0], q[1], h); };
      Gm.quad(p(a, c0), p(a, c1), p(a + passo, c1), p(a + passo, c0), cor); } };
    /* o fundo escuro das galerias (a sombra de dentro), encostado na parede de trás da arquibancada */
    if (g.corFundo) faixaV(g.dentro, 0.25, 0, g.topo || Math.max(...[...(g.pisos || []), ...(g.bordas || [])].map(x => Array.isArray(x) ? x[0] : x)), g.corFundo);
    /* (cada piso ou borda pode vir como `[altura, esp, guarda]`, com a beira de outra espessura — o Maracanã: a laje do anel
       das rampas, fina, e a viga grossa do alto da colunata) */
    const hEG = x => Array.isArray(x) ? [x[0], x[1] == null ? esp : x[1], x[2] == null ? gd : x[2]] : [x, esp, gd];
    for (const x of g.pisos || []) { const [h, e2, g2] = hEG(x); laje(g.dentro, g.fora, h, g.corPiso || '#cfccc2'); faixaV(g.fora, 0, h - e2, h + g2, g.cor || '#eeede7'); }
    for (const x of g.bordas || []) { const [h, e2, g2] = hEG(x); faixaV(g.fora, 0.05, h - e2, h + g2, g.cor || '#eeede7'); }
    /* (`tampa: [altura, até]`: a laje de cima, do fundo até `até` metros pra fora do contorno de fora — o Maracanã: o terraço
       do alto das galerias, onde ficam os postes da lona, por trás da viga redonda) */
    if (g.tampa) { const [ht, dt] = g.tampa, q = (ang, c, dr) => { const w = ponto(ang, raioDe(ang, c) + dr); return P(w[0], w[1], ht); };
      for (let a = A0; a < A1 - 1e-6; a += passo) Gm.quad(q(a, g.dentro, 0), q(a, g.fora, dt), q(a + passo, g.fora, dt), q(a + passo, g.dentro, 0), g.corPiso || '#cfccc2'); }
    /* (`faixas: [[de, até, cor, recuo], ..]`: faixas em pé de outra cor, `recuo` metros pra dentro da beira de fora — os portões
       de grade do térreo do Maracanã) */
    for (const [h0, h1, cor, rc] of g.faixas || []) faixaV(g.fora, -(rc || 0), h0, h1, cor);
    if (g.pilares) { const pl = g.pilares, n = pl.n || 48, L = pl.larg || 1.6;
      for (let i = 0; i < n; i++) { const a = A0 + (A1 - A0) * (i + 0.5) / n, q = ponto(a, raioDe(a, g.fora) - (pl.recuo == null ? 3 : pl.recuo)); caixa(L, pl.h, L, pl.cor || '#d9d6cc', q[0], pl.h / 2, -q[1], cena); } }
    if (g.deck) { const d = g.deck, gdd = d.guarda == null ? 1 : d.guarda;
      laje(g.fora, d.fora, d.h, d.corPiso || '#d6d3c8');
      faixaV(d.fora, 0, d.h - 0.7, d.h + gdd, d.cor || '#eeede7'); faixaV(d.fora, -0.3, 0, d.h - 0.7, d.corVao || '#3f4144'); }
    if (!Gm.vazia) cena.add(Gm.malha());
  }
  /* ---- AS LÂMINAS (o Arruda, 25/12/2026: os pórticos de concreto que seguram as gerais, com a perna inclinada em cima da
     avenida): uma chapa em pé de `esp` metros no plano que vai de `de` a `ate` (pontos [u, v]), com o desenho `perfil: [[x,
     altura], ...]`, x em metros a partir de `de` na direção de `ate`. `laminas: [{ de, ate, perfil, esp, cor,
     cobertura }]` (`cobertura: true`: transparente na vista de cima) ---- */
  for (const lm of ficha.laminas || []) {
    const es = lm.esp || 0.8, sh = new THREE.Shape(lm.perfil.map(([x, h]) => new THREE.Vector2(x, h))), g = new THREE.ExtrudeGeometry(sh, { depth: es, bevelEnabled: false });
    g.translate(0, 0, -es / 2); const m = sombra(new THREE.Mesh(g, mat(lm.cor || '#b5b1a6', { flatShading: true })));
    m.position.set(lm.de[0], 0, -lm.de[1]); m.rotation.y = Math.atan2(lm.ate[1] - lm.de[1], lm.ate[0] - lm.de[0]); (lm.cobertura ? coberturas : cena).add(m);
  }
  /* ---- AS LONAS (a tenda de três picos do Independência, 26/12/2026): uma superfície curva dada por uma malha de pontos, `lonas: [{
     malha: [[[u, v, altura], ...], ...], cor, cor2, cobertura }]` (`cor` pode ser `(i, j) => cor`; `cor2`: a das fatias alternadas; `cobertura: true` sai
     transparente na vista de cima, como os telhados) ---- */
  for (const ln of ficha.lonas || []) { const Ln = Malha(), M = ln.malha;
    for (let i = 0; i < M.length - 1; i++) for (let j = 0; j < M[i].length - 1; j++) Ln.quad(P(...M[i][j]), P(...M[i + 1][j]), P(...M[i + 1][j + 1]), P(...M[i][j + 1]), typeof ln.cor === 'function' ? ln.cor(i, j) : i % 2 && ln.cor2 ? ln.cor2 : ln.cor || '#e6e0d2');
    if (!Ln.vazia) (ln.cobertura ? coberturas : cena).add(Ln.malha()); }
  /* ---- OS ANÉIS DE PERFIL (o Maracanã; dono, 24/12/2026, com cinco fotos de fora: "Que visão esquisita da fachada externa do
     Maracanã é essa"): um desenho no plano do raio, `pontos: [[pra fora do contorno, altura], ...]`, varrido em volta do estádio
     inteiro — no Maracanã, a viga reta onde as colunas encostam e a viga redonda do alto, por cima dela.
     `fachada.perfis: [{ contorno, pontos, cor, passo, fechado }]` (`fechado`: o último ponto volta ao primeiro) ---- */
  for (const pf of fc.perfis || []) {
    const c = pf.contorno || fc.contorno || lim.fora, passo = pf.passo || 2, Fm = Malha(), pts = pf.pontos, n = pts.length, cr = pf.cor || '#e9e6de';
    for (let a = 0; a < 360 - 1e-6; a += passo) { const r0 = raioDe(a, c), r1 = raioDe(a + passo, c);
      for (let k = 0; k < n - (pf.fechado ? 0 : 1); k++) { const [d0, h0] = pts[k], [d1, h1] = pts[(k + 1) % n];
        const q00 = ponto(a, r0 + d0), q10 = ponto(a + passo, r1 + d0), q01 = ponto(a, r0 + d1), q11 = ponto(a + passo, r1 + d1);
        Fm.quad(P(q00[0], q00[1], h0), P(q10[0], q10[1], h0), P(q11[0], q11[1], h1), P(q01[0], q01[1], h1), cr); } }
    if (!Fm.vazia) cena.add(Fm.malha());
  }
  /* ---- O ANEL DE LUZ (o Castelão; as fotos do meio do campo): atrás da última fileira do lance de cima, a faixa de vidro
     claro em volta do estádio inteiro e, logo acima, a fileira de refletores pretos presos debaixo da cobertura.
     `anelLuz: { contorno, h: [baixo, cima], cor, n, hRef, recuo }` ---- */
  /* (`luz`: a faixa brilha sozinha, como o céu passando pela fachada nos prints de dentro do Castelão — sem isso, debaixo da
     cobertura, ela saía cinza-escura) */
  if (ficha.anelLuz) { const al = ficha.anelLuz, c = al.contorno, Lm = Malha(), nn = 240, [hb0, hb1] = al.h;
    /* (`naFachada`: o anel é a fachada solta vista por dentro — encosta nela, seguindo o capuz e o vitral, em vez de ficar a
       prumo no `contorno`; senão, com o capuz rolando pra dentro, ele furava a fachada) */
    const naF = al.naFachada && FCH && FCH.contorno, rL = (a, h) => naF ? raioFachadaEm(a, h) - (al.folga || 0.3) : raioDe(a, c) - 0.3, nz = naF ? 4 : 1;
    for (let k = 0; k < nn; k++) { const a0 = 360 * k / nn, a1 = 360 * (k + 1) / nn;
      for (let z = 0; z < nz; z++) { const y0 = hb0 + (hb1 - hb0) * z / nz, y1 = hb0 + (hb1 - hb0) * (z + 1) / nz, q00 = ponto(a0, rL(a0, y0)), q10 = ponto(a1, rL(a1, y0)), q01 = ponto(a0, rL(a0, y1)), q11 = ponto(a1, rL(a1, y1));
        Lm.quad(P(q00[0], q00[1], y0), P(q10[0], q10[1], y0), P(q11[0], q11[1], y1), P(q01[0], q01[1], y1), k % 4 ? (al.cor || '#9fb0b8') : '#d4d8d6'); } }
    cena.add(al.luz ? Lm.malha({ emissive: new THREE.Color(al.cor || '#9fb0b8'), emissiveIntensity: al.luz }) : Lm.malha());
    for (let k = 0; k < (al.n || 110); k++) { const a = 360 * k / (al.n || 110), q = ponto(a, naF ? raioFachadaEm(a, al.hRef || 38) - (al.recuo || 1.2) : raioDe(a, c) - (al.recuo || 1.2));
      const m = caixa(1.1, 1.0, 0.9, '#1d1f21', q[0], al.hRef || 38, -q[1]); m.rotation.y = a * RAD; } }
  /* ---- os refletores, o placar e as peças soltas ---- */
  for (const r of ficha.refletores || []) {
    /* com o quarto número (a altura do pé), o poste nasce em cima da cobertura em vez de vir do chão (dono, 14/11/2026:
       "deixe de fazer o refletor atravessar a arquibancada, ele só começa da cobertura pra cima") e sai junto com ela na foto */
    const [u, v, h, pe = 0] = r, g = pe ? coberturas : cena, tipo = ficha.refletorTipo || 'metal';
    /* O POSTE COMO NAS FOTOS DA RUA (29/12/2026, vistos 28 estádios; `refletorTipo` na ficha): fino, afilando pra cima, com a escadinha, a plataforma e o painel de três fileiras de lâmpadas virado pro meio
       do campo. 'metal', o tubo branco (Ressacada, Moisés Lucarelli, Dutrinha); 'concreto', o de face dupla com furos (Antônio Accioly, Jorjão, Junco); 'trelica', a peça pronta (Giulite Coutinho) */
    if (tipo === 'trelica' && PECAS3D && PECAS3D.pronta('torre_trelica')) { g.add(PECAS3D.espalhar([{ nome: 'torre_trelica', x: u, y: pe, z: -v, rumo: Math.atan2(-v, -u), escala: (h - pe + 2.9) / 31.1 }])); continue; }
    const Tm = Malha(), L = Math.hypot(u, v) || 1, fx = -u / L, fy = -v / L, tx = -fy, ty = fx, pt = (a, f, y) => P(u + tx * a + fx * f, v + ty * a + fy * f, y), con = tipo === 'concreto', cr = ficha.refletorCor || (con ? '#b9b4a8' : '#e4e6e6');
    const tronco = (a, b, y0, y1, k) => { const q = l => [[l[0], l[2]], [l[1], l[2]], [l[1], l[3]], [l[0], l[3]]], A = q(a), B = q(b); for (let n = 0; n < 4; n++) { const m = (n + 1) % 4; Tm.quad(pt(A[n][0], A[n][1], y0), pt(A[m][0], A[m][1], y0), pt(B[m][0], B[m][1], y1), pt(B[n][0], B[n][1], y1), k); } Tm.quad(pt(...B[0], y1), pt(...B[1], y1), pt(...B[2], y1), pt(...B[3], y1), k); };
    const topo = h + 2.9, a0 = con ? 0.42 : 0.4, a1 = con ? 0.3 : 0.22, f0 = con ? 0.6 : 0.4, f1 = con ? 0.42 : 0.22, xis = (s0, s1, y0, y1, z0, z1, k) => tronco([s0, s1, z0, z1], [s0, s1, z0, z1], y0, y1, k);
    tronco([-a0, a0, -f0, f0], [-a1, a1, -f1, f1], pe, topo - 0.2, cr);
    if (con) for (let y = pe + 2.2; y < h - 1.6; y += 2.4) for (const z of [1]) { const t = (y - pe) / (topo - pe), a = (a0 + (a1 - a0) * t) * 0.5, f = f0 + (f1 - f0) * t + 0.02; for (const l of [1, -1]) xis(-a, a, y, y + 1.3, l > 0 ? f - 0.03 : -f, l > 0 ? f : -f + 0.03, '#77736a'); }
    else xis(-0.16, 0.16, pe + 3, h - 0.6, -f0 - 0.28, -f0 - 0.2, '#9a9d9e');
    /* a plataforma e o painel: a armação escura e as lâmpadas de cara clara */
    xis(-2.7, 2.7, h - 0.55, h - 0.4, -0.55, 0.75, '#8b8f91');
    for (const y of [h + 0.25, h + 1.2, h + 2.15]) { xis(-2.75, 2.75, y - 0.06, y + 0.06, 0.24, 0.36, '#6f7375'); for (let k = 0; k < 6; k++) { const a = -2.35 + k * 0.94; xis(a - 0.36, a + 0.36, y - 0.32, y + 0.34, 0.34, 0.62, '#54585a'); xis(a - 0.31, a + 0.31, y - 0.27, y + 0.29, 0.62, 0.66, '#fbfaf0'); } }
    for (const l of [-1.4, 1.4]) xis(l - 0.07, l + 0.07, h - 0.4, topo - 0.3, 0.2, 0.32, '#6f7375');
    g.add(Tm.malha());
  }
  /* AS TORRES DE LUZ DE CONCRETO (o Presidente Vargas; dono, 22/12/2026 — nas fotos da rua cada torre são duas PERNAS de
     concreto, mais largas e mais abertas embaixo, com um vão no meio por onde sobe a escadinha, e lá em cima o QUADRO dos
     refletores, da largura das pernas, com as fileiras de luzes viradas pro campo): `torres: [{ u, v, h, cabeca, larg,
     fileiras, cor, corLuz }]` — `h` o alto, `cabeca` a altura do quadro, `larg` de perna a perna lá em cima */
  for (const tw of ficha.torres || []) {
    const Tm = Malha(), cr = tw.cor || '#d6d3c9', H = tw.h || 42, hc = tw.cabeca || 10, lw = tw.larg || 6, hp = H - hc;
    /* (o quadro de frente pro meio do campo: `s` corre de perna a perna, `f` pra dentro do campo) */
    const L = Math.hypot(tw.u, tw.v) || 1, fx = -tw.u / L, fy = -tw.v / L, tx = -fy, ty = fx;
    const pt = (s, f, h) => P(tw.u + tx * s + fx * f, tw.v + ty * s + fy * f, h);
    /* (um tronco de pirâmide de base retangular, `[s0, s1, f0, f1]` embaixo e em cima) */
    const tronco = (b, c, h0, h1, k) => { const cb = [[b[0], b[2]], [b[1], b[2]], [b[1], b[3]], [b[0], b[3]]], cc = [[c[0], c[2]], [c[1], c[2]], [c[1], c[3]], [c[0], c[3]]];
      for (let j = 0; j < 4; j++) { const j2 = (j + 1) % 4; Tm.quad(pt(cb[j][0], cb[j][1], h0), pt(cb[j2][0], cb[j2][1], h0), pt(cc[j2][0], cc[j2][1], h1), pt(cc[j][0], cc[j][1], h1), k); }
      Tm.quad(pt(cc[0][0], cc[0][1], h1), pt(cc[1][0], cc[1][1], h1), pt(cc[2][0], cc[2][1], h1), pt(cc[3][0], cc[3][1], h1), k); };
    /* (o meio de cada perna e a meia largura dela na altura h: 1,8 × 2,2 m no chão, 0,9 × 1,1 no pé do quadro) */
    const meio = (sg, h) => sg * (lw / 2 + 0.7 - 1.15 * Math.min(1, h / hp)), mw = h => 0.9 - 0.45 * Math.min(1, h / hp), mf = h => 1.1 - 0.55 * Math.min(1, h / hp);
    for (const sg of [-1, 1]) {
      tronco([meio(sg, 0) - mw(0), meio(sg, 0) + mw(0), -mf(0), mf(0)], [meio(sg, hp) - mw(hp), meio(sg, hp) + mw(hp), -mf(hp), mf(hp)], 0, hp, cr);
      tronco([meio(sg, hp) - mw(hp), meio(sg, hp) + mw(hp), -mf(hp), mf(hp)], [meio(sg, hp) - 0.4, meio(sg, hp) + 0.4, -0.5, 0.5], hp, H, cr); }
    /* as travessas entre as pernas, e a de baixo do quadro */
    for (const hh of [hp * 0.4, hp * 0.75, hp]) { const s = meio(1, hh) - mw(hh); tronco([-s, s, -0.35, 0.35], [-s, s, -0.35, 0.35], hh - 0.6, hh, cr); }
    /* o quadro: as fileiras de refletores (a cara clara pro campo) e a travessa do alto */
    const nf = tw.fileiras || 5, s0 = meio(1, hp) - 0.4, alto = hc - 1.4;
    for (let r = 0; r < nf; r++) { const y0 = hp + 0.5 + alto * r / nf, y1 = y0 + alto / nf * 0.66;
      tronco([-s0, s0, -0.45, 0.55], [-s0, s0, -0.45, 0.55], y0, y1, tw.corLuz || '#eef1f2'); }
    tronco([-s0 - 0.8, s0 + 0.8, -0.5, 0.5], [-s0 - 0.8, s0 + 0.8, -0.5, 0.5], H - 0.7, H, cr);
    cena.add(Tm.malha());
  }
  /* os pórticos de luz (Morumbi): dois pilares e a treliça deitada em cima, rente à beira de fora */
  for (const pp of ficha.porticos || []) {
    const r = raioDe(pp.ang, lim.fora) + (pp.dr == null ? 2 : pp.dr), c = ponto(pp.ang, r), a = pp.ang * RAD, tx = -Math.sin(a), ty = Math.cos(a), cr = pp.cor || '#e6e8ea';
    for (const sg of [-1, 1]) caixa(1.8, pp.h, 1.8, cr, c[0] + tx * sg * pp.larg / 2, pp.h / 2, -(c[1] + ty * sg * pp.larg / 2));
    for (const [dy, alt, esp] of [[0, 0.9, 3.2], [4.2, 0.9, 3.2]]) { const m = caixa(pp.larg + 6, alt, esp, cr, c[0], pp.h + dy, -c[1]); m.rotation.y = (pp.ang + 90) * RAD; }
    const nb = Math.round(pp.larg / 4); for (let i = 0; i <= nb; i++) { const x = -pp.larg / 2 + pp.larg * i / nb; caixa(0.5, 4.2, 0.5, cr, c[0] + tx * x, pp.h + 2.1, -(c[1] + ty * x)); }
    const luz = caixa(pp.larg * 0.86, 3, 0.9, '#f7f9fb', c[0] - Math.cos(a) * 1.4, pp.h + 2.1, -(c[1] - Math.sin(a) * 1.4)); luz.rotation.y = (pp.ang + 90) * RAD;
  }
  /* ---- OS ARCOS DE TRELIÇA por cima da cobertura (o Nilton Santos; dono, 16/11/2026: "aplique o arco de decoração da
     cobertura corretamente"): `arcos: [{ de: [u, v], ate: [u, v], pe, topo, inclina, base, n, esp, cor, pilar: { r, cor } }]`.
     Um tubo grosso em parábola, do alto de um pilar (`pe`, a altura dos pés) ao alto do outro, com o meio a `topo` metros e
     tombado `inclina` metros pra dentro do estádio; dele descem os tirantes em zigue-zague até a linha da cobertura (`base`, a
     altura do telhado embaixo do arco). Em cada pé, o pilar redondo de concreto com o anel da passarela. O arco sai transparente
     na vista de cima, como toda cobertura (`cobertura: false` deixa opaco); os pilares, de fora das arquibancadas, inteiros. ---- */
  for (const ar of ficha.arcos || []) {
    const n = ar.n || 14, [u0, v0] = ar.de, [u1, v1] = ar.ate, L = Math.hypot(u1 - u0, v1 - v0), cor = ar.cor || '#f1f1ee', esp = ar.esp || 2.2, g = ar.cobertura === false ? cena : coberturas;
    /* (a normal que aponta pro meio do campo) */
    let nx = -(v1 - v0) / L, ny = (u1 - u0) / L; if (nx * (u0 + u1) + ny * (v0 + v1) > 0) { nx = -nx; ny = -ny; }
    const inc = ar.inclina || 0, base = ar.base == null ? ar.pe : ar.base;
    const noArco = f => { const k = 4 * f * (1 - f); return [u0 + (u1 - u0) * f + nx * inc * k, v0 + (v1 - v0) * f + ny * inc * k, ar.pe + (ar.topo - ar.pe) * k]; };
    const noTelhado = f => { const k = 4 * f * (1 - f); return [u0 + (u1 - u0) * f + nx * inc * 0.5 * k, v0 + (v1 - v0) * f + ny * inc * 0.5 * k, base]; };
    for (let i = 0; i < n; i++) { const f0 = i / n, f1 = (i + 1) / n, fm = (i + 0.5) / n;
      barra(noArco(f0), noArco(f1), esp, cor, g);
      /* (os tirantes só onde o arco já passou da altura do telhado) */
      if (!ar.escoras && noArco(fm)[2] > base + 3) { barra(noArco(f0), noTelhado(fm), esp * 0.22, cor, g); barra(noTelhado(fm), noArco(f1), esp * 0.22, cor, g);
        if (i > 0 && noArco((i - 0.5) / n)[2] > base + 3) barra(noTelhado((i - 0.5) / n), noTelhado(fm), esp * 0.3, cor, g); } }
    /* `escoras: { n, abre, pes: [[distância, altura], ...], esp }` (o Nilton Santos no satélite, 25/12/2026): em vez dos tirantes no
       plano do arco, em cada um dos `n` nós saem duas pernas pra cada `pe`, que pousam no telhado a `distância` metros da linha do
       arco (positiva pra dentro do estádio) e `abre` metros pra cada lado */
    if (ar.escoras) { const es = ar.escoras, m = es.n || 10, ab = (es.abre || 5) / L; for (let i = 1; i < m; i++) { const f = i / m, a = noArco(f);
      for (const [d, h] of es.pes) { if (a[2] < h + 2) continue; const pe = g2 => [u0 + (u1 - u0) * g2 + nx * d, v0 + (v1 - v0) * g2 + ny * d, h];
        for (const q of [-1, 1]) barra(a, pe(f + q * ab), es.esp || 0.6, cor, g); } } }
    if (ar.pilar !== false) for (const [u, v] of [ar.de, ar.ate]) { const pl = ar.pilar || {}, r = pl.r || 2.6, cp = pl.cor || '#d3d3cd';
      const cil = (raio, h, y, c) => { const m = sombra(new THREE.Mesh(new THREE.CylinderGeometry(raio, raio, h, 14), mat(c))); m.position.set(u, y + h / 2, -v); cena.add(m); };
      cil(r, ar.pe, 0, cp); cil(r + 1.1, 1.2, ar.pe * 0.66, '#e6e6e1'); cil(r + 0.25, 3, ar.pe - 1.5, '#eeeeea'); }
  }
  for (const b of ficha.blocos || []) {
    const grupo = b.cobertura ? coberturas : cena;
    /* `xis: { n, colunas, esp, cor }`: em vez da caixa cheia, o quadro de barras com a grade de xis na face larga (`d` × `h`,
       `colunas` × `n` xis) — a treliça branca dos dois lados da tribuna do Presidente Vargas, nas fotos da rua (22/12/2026) */
    if (b.xis) { const g = (b.giro || 0) * RAD, ex = Math.sin(g), ey = -Math.cos(g), n = b.xis.n || 3, nc = b.xis.colunas || 1, e = b.xis.esp || 0.3, c = b.xis.cor || b.cor || '#f1f1ee', y0 = b.y || 0, D = b.d / 2;
      const q = (s, h) => [b.u + ex * s, b.v + ey * s, y0 + h];
      for (let j = 0; j <= nc; j++) barra(q(-D + b.d * j / nc, 0), q(-D + b.d * j / nc, b.h), e * (j % nc ? 1.1 : 1.6), c, grupo);
      for (let k = 0; k <= n; k++) barra(q(-D, b.h * k / n), q(D, b.h * k / n), e * 1.2, c, grupo);
      for (let j = 0; j < nc; j++) { const s0 = -D + b.d * j / nc, s1 = -D + b.d * (j + 1) / nc;
        for (let k = 0; k < n; k++) { barra(q(s0, b.h * k / n), q(s1, b.h * (k + 1) / n), e, c, grupo); barra(q(s1, b.h * k / n), q(s0, b.h * (k + 1) / n), e, c, grupo); } }
      continue; }
    /* (`redondo: true`: um cilindro de diâmetro `w` — as colunas dos pórticos de acesso do Maracanã) */
    if (b.redondo) { const m = sombra(new THREE.Mesh(new THREE.CylinderGeometry(b.w / 2, b.w / 2, b.h, 12), mat(b.cor || '#c9c6bb'))); m.position.set(b.u, (b.y || 0) + b.h / 2, -b.v); grupo.add(m); continue; }
    const m = caixa(b.w, b.h, b.d, b.cor || '#c9c6bb', b.u, (b.y || 0) + b.h / 2, -b.v, grupo); if (b.giro) m.rotation.y = b.giro * RAD;
    /* (`sobe: metros`: a ponta `+u` do bloco (girada com o `giro`) fica tantos metros mais alta que a outra — a laje inclinada das
       rampas retas de acesso do Maracanã, que sobem da praça até o anel das rampas dos cantos) */
    if (b.sobe) { const pa = m.geometry.attributes.position; for (let k = 0; k < pa.count; k++) if (pa.getX(k) > 0) pa.setY(k, pa.getY(k) + b.sobe);
      pa.needsUpdate = true; m.geometry.computeVertexNormals(); }
    /* o letreiro pintado em cima (a cobertura da Neo Química Arena) */
    if (b.texto) {
      /* `textoFace: true`: o letreiro vai em pé, na face do bloco que olha pra `+u` (girada com o `giro`) — a fachada do Moisés Lucarelli */
      const cv = document.createElement('canvas'); cv.width = 1024; cv.height = Math.max(64, Math.round(1024 * (b.textoFace ? b.h / b.d : b.d / b.w)));
      const x = cv.getContext('2d'); x.fillStyle = b.corTexto || '#3a3c40'; x.textAlign = 'center'; x.textBaseline = 'middle';
      const linhas = b.texto.split('|'), px = Math.round(cv.height * (b.textoAltura || 0.42)); x.font = `bold ${px}px "DejaVu Sans", "Arial", sans-serif`;
      const larg = Math.max(...linhas.map(l => x.measureText(l).width)), cabe = 1024 * (b.textoLargura || 0.6);
      linhas.forEach((l, i) => { x.save(); x.translate(512 + 1024 * (b.textoU || 0), cv.height * (b.textoMeio || 0.5) + (i - (linhas.length - 1) / 2) * px * 1.05); x.scale(Math.min(1, cabe / larg), 1);
        x.textAlign = b.textoAlinha || 'center'; x.fillText(l, b.textoAlinha === 'left' ? -larg / 2 : 0, 0); x.restore(); });
      const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
      if (b.textoFace) {
        const g = (b.giro || 0) * RAD, r = b.w / 2 + 0.08;
        const pf = new THREE.Mesh(new THREE.PlaneGeometry(b.d, b.h), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
        pf.rotation.y = Math.PI / 2 + g; pf.position.set(b.u + r * Math.cos(g), (b.y || 0) + b.h / 2, -b.v - r * Math.sin(g)); grupo.add(pf);
        continue;
      }
      const pl = new THREE.Mesh(new THREE.PlaneGeometry(b.w, b.d), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
      pl.rotation.order = 'YXZ'; pl.rotation.x = -Math.PI / 2; pl.rotation.y = ((b.giro || 0) + (b.textoGiro || 0)) * RAD; pl.position.set(b.u, (b.y || 0) + b.h + 0.08, -b.v); grupo.add(pl);
    }
  }
  /* ---- OS TELHADOS EM POLÍGONO (o oitavado do Heriberto Hülse): uma laje fina com o contorno que a ficha der
     (`pontos`, em metros) e, se houver, o vão do meio (`furo`). Sai transparente na foto de cima, como toda
     cobertura; com `cobertura: false` fica opaco (telhado de prédio). ---- */
  for (const t of ficha.telhados || []) {
    const sh = new THREE.Shape(t.pontos.map(q => new THREE.Vector2(q[0], q[1])));
    if (t.furo) sh.holes.push(new THREE.Path(t.furo.map(q => new THREE.Vector2(q[0], q[1]))));
    const g = new THREE.ExtrudeGeometry(sh, { depth: t.h || 0.5, bevelEnabled: false }); g.rotateX(-Math.PI / 2);
    /* (`inclina: { de: [u, v], ate: [u, v], dh }`: a laje sobe `dh` metros de `de` até `ate`, por igual — as rampas compridas do
       Maracanã, que saem do leque do acesso, a uns 15 m, e chegam no anel da fachada a 19,5 m) */
    if (t.inclina) { const { de, ate, dh } = t.inclina, du = ate[0] - de[0], dv = ate[1] - de[1], L2 = du * du + dv * dv || 1, pa = g.attributes.position;
      for (let k = 0; k < pa.count; k++) { const f = Math.max(0, Math.min(1, ((pa.getX(k) - de[0]) * du + (-pa.getZ(k) - de[1]) * dv) / L2)); pa.setY(k, pa.getY(k) + f * dh); }
      pa.needsUpdate = true; g.computeVertexNormals(); }
    const m = sombra(new THREE.Mesh(g, mat(t.cor || '#cbcdce', { flatShading: true }))); m.position.y = t.y || 0;
    /* `sombra: false`: o telhado não escurece as arquibancadas nas vistas de conferência (o Independência, com o fundo inteiro
       debaixo do telhado, saía cinza, sem cadeira à vista; dono, 15/11/2026: "As arquibancadas atrás do gol também têm
       cadeiras, da mesma cor das demais"). A vista de cima do jogo já é feita sem a sombra das coberturas. */
    if (t.sombra === false) m.castShadow = false;
    (t.cobertura === false ? cena : coberturas).add(m);
  }
  for (const p of ficha.passarelas || []) { const m = new THREE.Mesh(new THREE.PlaneGeometry(p.w, p.d), mat(p.cor || CONCRETO)); m.rotation.x = -Math.PI / 2; m.position.set(p.u, 0.11, -p.v); m.receiveShadow = true; cena.add(m); }

  /* ---- o entorno: prédios, casas, piscina, árvores, ruas ---- */
  const rnd = semente(99 + (ficha.id || '').length);
  /* (com o campo enterrado, o entorno fica no chão de fora: tudo o que ele puser na cena sobe `nivel` no fim) */
  const antesDoEntorno = cena.children.length;
  const carros = [];
  let CASAS = null;
  for (const e of ficha.entorno || []) {
    if (e.tipo === 'predio') {
      const m = caixa(e.w, e.h, e.d, e.cor || '#b9bbbd', e.u, e.h / 2, -e.v); if (e.giro) m.rotation.y = e.giro * RAD;
      const andares = Math.floor(e.h / 6);
      for (let k = 1; k < andares; k++) { const f = caixa(e.w + 0.3, 1.1, e.d + 0.3, e.cor2 || '#5f6b78', e.u, k * 6, -e.v); if (e.giro) f.rotation.y = e.giro * RAD; }
    } else if (e.tipo === 'casas') {
      for (let i = 0; i < e.nu; i++) for (let j = 0; j < e.nv; j++) {
        if (rnd() < (e.falha || 0.08)) continue;
        const w = e.passo * (0.62 + rnd() * 0.22), d = e.passo * (0.62 + rnd() * 0.22), h = 3 + rnd() * 2.5;
        const u = e.u + (i - (e.nu - 1) / 2) * e.passo, v = e.v + (j - (e.nv - 1) / 2) * e.passo;
        if (ficha.quarteirao) { rnd(); casaDeTelha(CASAS || (CASAS = Malha()), P, u, v, w, d, Math.min(h, 4.2), Math.abs(Math.sin(u * 7.31 + v * 3.17) * 4391.7) % 1, i % 2); continue; }
        caixa(w, h, d, '#a9a6a0', u, h / 2, -v); caixa(w + 0.8, 0.9, d + 0.8, ['#c96a4b', '#d17a5a', '#b85c40', '#cfcabd'][Math.floor(rnd() * 4)], u, h + 0.45, -v);
      }
    } else if (e.tipo === 'piscina') {
      caixa(e.w + 3, 0.3, e.d + 3, '#d8d5c8', e.u, 0.15, -e.v); caixa(e.w, 0.2, e.d, '#3aa6d8', e.u, 0.32, -e.v);
    } else if (e.tipo === 'quadra') {
      caixa(e.w, 0.15, e.d, e.cor || '#4f9a58', e.u, 0.1, -e.v);
    } else if (e.tipo === 'rua') {
      const du = e.ate[0] - e.de[0], dv = e.ate[1] - e.de[1], q = Math.hypot(du, dv);
      const m = new THREE.Mesh(new THREE.PlaneGeometry(q, e.larg || 9), mat(e.cor || '#5d5e61')); m.rotation.x = -Math.PI / 2; m.rotation.z = Math.atan2(dv, du);
      m.position.set((e.de[0] + e.ate[0]) / 2, 0.01, -(e.de[1] + e.ate[1]) / 2); m.receiveShadow = true; cena.add(m);
    } else if (e.tipo === 'arvores' && e.pts) {
      /* (as árvores postas, uma a uma — `pts: [[u, v, raio da copa], ...]`, as da calçada e das fileiras dos arredores,
         arredores.mjs, `arvoresEmOrdem`. O verde sai do lugar, não do sorteio, pra não mexer no resto da cena; e o tronco e a
         copa têm nome, pro Blender trocar pela árvore de folhas dele) */
      for (const [u, v, r] of e.pts) { if (PECAS3D && ficha.quarteirao) { carros.push(arvoreDe(u, v, r)); continue; } const t = caixa(0.6, 3, 0.6, '#6b5a45', u, 1.5, -v); t.name = 'arvore_tronco';
        const h = Math.sin(u * 3.17 + v * 5.71) * 9301.7, verde = ['#3f8a47', '#4a9a52', '#357a3e'][Math.floor((h - Math.floor(h)) * 3)];
        const m = sombra(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), mat(verde, { flatShading: true }))); m.name = 'arvore_copa'; m.position.set(u, 3 + r * 0.7, -v); cena.add(m); }
    } else if (e.tipo === 'arvores') {
      for (let i = 0; i < e.n; i++) { const u = e.u + (rnd() - 0.5) * e.w, v = e.v + (rnd() - 0.5) * e.d, r = 2.4 + rnd() * 2;
        if (PECAS3D && ficha.quarteirao) { rnd(); carros.push(arvoreDe(u, v, r)); continue; }
        caixa(0.6, 3, 0.6, '#6b5a45', u, 1.5, -v);
        const m = sombra(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), mat(['#3f8a47', '#4a9a52', '#357a3e'][Math.floor(rnd() * 3)], { flatShading: true }))); m.position.set(u, 3 + r * 0.7, -v); cena.add(m); }
    } else if (e.tipo === 'piso') {
      /* O PISO DESENHADO do quarteirão do estádio (dono, 16/11/2026: "preciso de mais detalhismo no quarteirão do estádio [...]
         pode ter calçadas, ciclovias, jardim maior, ou concreto também, ou piso de praça"): um retângulo (`u, v, w, d, giro`)
         ou um polígono (`pts`, com `furo` opcional) pintado com um padrão que se repete em metros. `padrao`: 'ladrilho' (a
         junta a cada `passo`), 'xadrez' (duas cores), 'pedra' (a pedra portuguesa, em ondas), 'ciclovia' (vermelha, com as
         faixas brancas da beira e a tracejada do meio; corre ao longo de `w`) ou 'liso'. */
      const T = 256, cp = document.createElement('canvas'); cp.width = cp.height = T; const x = cp.getContext('2d'), c1 = e.cor || '#c4bfb2', c2 = e.cor2 || '#aaa598', pas = e.passo || 3; let per = pas;
      x.fillStyle = c1; x.fillRect(0, 0, T, T);
      if (e.padrao === 'xadrez') { per = pas * 2; x.fillStyle = c2; x.fillRect(0, 0, T / 2, T / 2); x.fillRect(T / 2, T / 2, T / 2, T / 2); }
      else if (e.padrao === 'pedra') { per = pas * 2; x.fillStyle = c2; for (const y0 of [0, T / 2]) { x.beginPath(); x.moveTo(0, y0 + T * 0.1); for (let i = 0; i <= T; i += 4) x.lineTo(i, y0 + T * 0.1 + Math.sin(i / T * Math.PI * 2) * T * 0.085); for (let i = T; i >= 0; i -= 4) x.lineTo(i, y0 + T * 0.33 + Math.sin(i / T * Math.PI * 2) * T * 0.085); x.closePath(); x.fill(); } }
      else if (e.padrao === 'ladrilho') { x.strokeStyle = c2; x.lineWidth = 6; x.strokeRect(0, 0, T, T); }
      else if (e.padrao === 'ciclovia') { x.fillStyle = e.cor || '#b5553f'; x.fillRect(0, 0, T, T); x.fillStyle = '#f1efe6'; x.fillRect(0, 6, T, 12); x.fillRect(0, T - 18, T, 12); x.fillStyle = '#f2d24a'; x.fillRect(0, T / 2 - 5, T * 0.5, 10); }
      const tex = new THREE.CanvasTexture(cp); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.anisotropy = 4;
      let g;
      if (e.padrao === 'ciclovia' && !e.pts) { g = new THREE.PlaneGeometry(e.w, e.d); g.rotateX(-Math.PI / 2); tex.repeat.set(Math.max(1, Math.round(e.w / 4)), 1); }
      else { const gr = (e.giro || 0) * RAD, cg = Math.cos(gr), sg = Math.sin(gr), pts = e.pts || [[-e.w / 2, -e.d / 2], [e.w / 2, -e.d / 2], [e.w / 2, e.d / 2], [-e.w / 2, e.d / 2]].map(([a, b]) => [e.u + a * cg - b * sg, e.v + a * sg + b * cg]);
        const sh = new THREE.Shape(pts.map(q => new THREE.Vector2(q[0], q[1]))); if (e.furo) sh.holes.push(new THREE.Path(e.furo.map(q => new THREE.Vector2(q[0], q[1]))));
        g = new THREE.ShapeGeometry(sh); g.rotateX(-Math.PI / 2); tex.repeat.set(1 / per, 1 / per); }
      const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ map: tex })); m.receiveShadow = true;
      if (e.padrao === 'ciclovia' && !e.pts) { m.position.set(e.u, e.y || 0.11, -e.v); if (e.giro) m.rotation.y = e.giro * RAD; } else m.position.y = e.y || 0.105;
      cena.add(m);
    } else if (e.tipo === 'jardim') {
      /* O JARDIM: o gramado com a cerca viva em volta, o caminho que atravessa, os canteiros de flor, as árvores e os bancos */
      caixa(e.w, 0.14, e.d, e.cor || '#6f9a55', e.u, 0.07, -e.v);
      for (const [du, dv, w, d] of [[0, e.d / 2 - 0.4, e.w, 0.8], [0, -e.d / 2 + 0.4, e.w, 0.8], [e.w / 2 - 0.4, 0, 0.8, e.d], [-e.w / 2 + 0.4, 0, 0.8, e.d]]) caixa(w, 0.75, d, '#3f7a3f', e.u + du, 0.375, -(e.v + dv));
      if (e.w >= 18 || e.d >= 18) { if (e.w >= e.d) caixa(2.4, 0.18, e.d, '#d9d3c5', e.u, 0.09, -e.v); else caixa(e.w, 0.18, 2.4, '#d9d3c5', e.u, 0.09, -e.v); }
      const FL = ['#d8443a', '#f2c230', '#e98fb0', '#f4f1ea', '#8a5fc0', '#e8792e'];
      for (let i = 0; i < Math.max(2, Math.round(e.w * e.d / 85)); i++) caixa(1.6 + rnd() * 1.8, 0.34, 1.2 + rnd() * 1.4, FL[Math.floor(rnd() * FL.length)], e.u + (rnd() - 0.5) * (e.w - 5), 0.22, -(e.v + (rnd() - 0.5) * (e.d - 5)));
      for (let i = 0; i < (e.n || 0); i++) { const u = e.u + (rnd() - 0.5) * (e.w - 4), v = e.v + (rnd() - 0.5) * (e.d - 4), r = 2.2 + rnd() * 1.9;
        caixa(0.6, 3, 0.6, '#6b5a45', u, 1.5, -v); const m = sombra(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 0), mat(['#3f8a47', '#4a9a52', '#357a3e', '#5aa64f'][Math.floor(rnd() * 4)], { flatShading: true }))); m.position.set(u, 3 + r * 0.7, -v); cena.add(m); }
      if (e.bancos !== false) { const hz = e.w >= e.d, n = Math.max(1, Math.round((hz ? e.w : e.d) / 12));
        for (let i = 0; i < n; i++) for (const sgn of [-1, 1]) { const f = ((i + 0.5) / n - 0.5) * (hz ? e.w : e.d); if (hz) caixa(1.9, 0.5, 0.6, '#7a5a3a', e.u + f, 0.25, -(e.v + sgn * (e.d / 2 + 0.9))); else caixa(0.6, 0.5, 1.9, '#7a5a3a', e.u + sgn * (e.w / 2 + 0.9), 0.25, -(e.v + f)); } }
    } else if (e.tipo === 'chafariz') {
      const r = e.r || 4; for (const [rr, h, c] of [[r, 0.6, '#b9b5aa'], [r - 0.5, 0.64, '#5fa8d0'], [r * 0.3, 1.2, '#b9b5aa'], [r * 0.24, 1.26, '#7fc0e0'], [0.3, 2.6, '#c9c5ba']]) { const m = sombra(new THREE.Mesh(new THREE.CylinderGeometry(rr, rr, h, 22), mat(c))); m.position.set(e.u, h / 2, -e.v); cena.add(m); }
    } else if (e.tipo === 'poste') {
      caixa(0.2, e.h || 5.5, 0.2, '#5c6165', e.u, (e.h || 5.5) / 2, -e.v); caixa(1.3, 0.14, 0.34, '#efe9c8', e.u, e.h || 5.5, -e.v);
    } else if (e.tipo === 'banco') {
      const m = caixa(1.9, 0.5, 0.6, '#7a5a3a', e.u, 0.25, -e.v); if (e.giro) m.rotation.y = e.giro * RAD;
    } else if (e.tipo === 'ambulante') {
      /* OS AMBULANTES da porta do estádio (dono, 16/11/2026: "pontos de venda como barraquinhas, churrasquinho, cachorro quente
         e etc, como o outro jogo 3d fazia"): os cinco do jogo 3D antigo (cenario3d/js/ambulantes3d.js), em poucas peças.
         `sabor`: 'pipoca' (o carrinho de vidro), 'cachorro' (o carrinho de inox com o guarda-sol amarelo e vermelho),
         'espetinho' (a churrasqueira, o isopor e o toldo listrado), 'bebidas' (os isopores e o guarda-sol azul) ou 'camelo' (a
         arara de camisas nas `cores` do clube, a mesa dos bonés e a bandeira). `giro` em graus; `escala` aumenta a peça inteira
         (na cena vista de cima, do tamanho de verdade ela some). */
      const g = (e.giro || 0) * RAD, cg = Math.cos(g), sg = Math.sin(g), K = e.escala || 1, em = (x, z) => [e.u + (x * cg + z * sg) * K, e.v + (x * sg - z * cg) * K];
      const pc = (w, h, d, cor, x, y, z) => { const q = em(x, z), m = caixa(w * K, h * K, d * K, cor, q[0], y * K, -q[1]); m.rotation.y = g; return m; };
      const sol = (x, z, r, c1, c2) => { const q = em(x, z); caixa(0.08 * K, 2.1 * K, 0.08 * K, '#d9d9d6', q[0], 1.05 * K, -q[1]);
        const a = sombra(new THREE.Mesh(new THREE.ConeGeometry(r * K, 0.5 * K, 8), mat(c1, { flatShading: true }))); a.position.set(q[0], 2.3 * K, -q[1]); cena.add(a);
        const b = sombra(new THREE.Mesh(new THREE.ConeGeometry(r * 0.45 * K, 0.32 * K, 8), mat(c2, { flatShading: true }))); b.position.set(q[0], 2.5 * K, -q[1]); cena.add(b); };
      const toldo = (c1, c2) => { for (const [x, z] of [[-1.2, -0.9], [1.2, -0.9], [-1.2, 0.9], [1.2, 0.9]]) pc(0.08, 2.2, 0.08, '#d9d9d6', x, 1.1, z); for (let k = 0; k < 4; k++) pc(0.66, 0.08, 2.1, k % 2 ? c2 : c1, -0.99 + 0.66 * k, 2.24, 0); };
      if (e.sabor === 'pipoca') { pc(1.1, 0.7, 0.7, '#c62828', 0, 0.75, 0); pc(1.0, 0.6, 0.6, '#e9f1f4', 0, 1.4, 0); pc(1.3, 0.1, 0.9, '#c62828', 0, 1.78, 0); pc(0.06, 0.5, 0.5, '#2a2a2a', -0.62, 0.3, 0); pc(0.06, 0.5, 0.5, '#2a2a2a', 0.62, 0.3, 0); }
      else if (e.sabor === 'cachorro') { pc(1.5, 0.85, 0.75, '#c9ced2', 0, 0.55, 0); pc(1.4, 0.3, 0.1, '#e9f1f4', 0, 1.12, 0.3); pc(0.3, 0.2, 0.3, '#b23b2c', 0.4, 1.08, -0.1); sol(-0.2, -0.2, 1.4, '#f2c230', '#c62828'); }
      else if (e.sabor === 'espetinho') { pc(1.2, 0.8, 0.5, '#2f2f31', 0, 0.5, 0); pc(1.05, 0.06, 0.36, '#d8492a', 0, 0.93, 0); pc(0.6, 0.5, 0.45, '#eef0ee', 1.2, 0.25, 0.1); pc(0.45, 0.45, 0.45, '#e9e9e4', -1.1, 0.45, -0.5); toldo(e.cor || '#c62828', '#f4f1ea'); }
      else if (e.sabor === 'bebidas') { pc(0.7, 0.5, 0.5, '#eef0ee', -0.4, 0.45, 0); pc(0.7, 0.5, 0.5, '#2f6fb0', 0.4, 0.45, 0); pc(0.7, 0.45, 0.5, '#eef0ee', 0, 0.95, 0); pc(0.45, 0.45, 0.45, '#e9e9e4', 1.2, 0.45, -0.4); sol(0, -0.3, 1.45, '#2f6fb0', '#f4f1ea'); }
      else { const cs = e.cores || ['#f2c230', '#1f8a3c']; pc(2.2, 0.06, 0.06, '#8d949a', 0, 1.7, 0); pc(0.06, 1.7, 0.06, '#8d949a', -1.1, 0.85, 0); pc(0.06, 1.7, 0.06, '#8d949a', 1.1, 0.85, 0);
        for (let k = 0; k < 5; k++) pc(0.34, 0.6, 0.1, cs[k % cs.length], -0.84 + 0.42 * k, 1.36, 0);
        pc(1.3, 0.75, 0.7, '#7a5a3a', 0.2, 0.375, -1.1); for (let k = 0; k < 3; k++) pc(0.28, 0.1, 0.28, cs[(k + 1) % cs.length], -0.2 + 0.42 * k, 0.8, -1.1);
        pc(0.06, 3.2, 0.06, '#8d949a', -1.4, 1.6, -1.1); pc(0.9, 0.55, 0.05, cs[0], -0.93, 2.9, -1.1); }
    } else if (e.tipo === 'palmeiras') {
      /* AS PALMEIRAS (o Maracanã, 23/12/2026: as palmeiras-imperiais da praça do Bellini e da esplanada do oeste, nas fotos e no
         satélite): `pts: [[u, v], ..]`, uma em cada ponto — o tronco fino e alto, o palmito verde em cima e a coroa de folhas
         compridas caindo em volta. `h`: a altura do tronco (a de cada uma varia uns 15%) */
      if (PECAS3D && ficha.quarteirao) { for (const [u, v] of e.pts) carros.push({ nome: 'palmeira_imperial', x: u, z: -v, rumo: u * 1.7 + v, escala: ((e.h || 11) + 2) / 13.9 }); continue; }
      const Pl = Malha(), Pf = Malha(), H0 = e.h || 11;
      for (const [u, v] of e.pts) { const h = H0 * (0.88 + rnd() * 0.24), g0 = rnd() * 360, r0 = 0.32;
        for (let k = 0; k < 6; k++) { const a0 = (g0 + k * 60) * RAD, a1 = (g0 + (k + 1) * 60) * RAD;
          Pl.quad(P(u + Math.cos(a0) * r0, v + Math.sin(a0) * r0, 0), P(u + Math.cos(a1) * r0, v + Math.sin(a1) * r0, 0), P(u + Math.cos(a1) * r0 * 0.75, v + Math.sin(a1) * r0 * 0.75, h), P(u + Math.cos(a0) * r0 * 0.75, v + Math.sin(a0) * r0 * 0.75, h), e.corTronco || '#b9b09d');
          Pl.quad(P(u + Math.cos(a0) * 0.3, v + Math.sin(a0) * 0.3, h), P(u + Math.cos(a1) * 0.3, v + Math.sin(a1) * 0.3, h), P(u + Math.cos(a1) * 0.24, v + Math.sin(a1) * 0.24, h + 2), P(u + Math.cos(a0) * 0.24, v + Math.sin(a0) * 0.24, h + 2), '#6f8f45'); }
        const nf = 9; for (let k = 0; k < nf; k++) { const a = (g0 + k * 360 / nf + rnd() * 14) * RAD, L = 4.2 + rnd() * 1.3, cx = Math.cos(a), cy = Math.sin(a), tx = -cy * 0.45, ty = cx * 0.45, z0 = h + 2;
          const m1 = [u + cx * L * 0.5, v + cy * L * 0.5, z0 + 0.6], m2 = [u + cx * L, v + cy * L, z0 - 1.6];
          Pf.quad(P(u, v, z0), P(m1[0] + tx, m1[1] + ty, m1[2]), P(m1[0] - tx, m1[1] - ty, m1[2]), P(u, v, z0), e.cor || '#4d8a3c');
          Pf.quad(P(m1[0] + tx, m1[1] + ty, m1[2]), P(m2[0], m2[1], m2[2]), P(m2[0], m2[1], m2[2]), P(m1[0] - tx, m1[1] - ty, m1[2]), e.cor2 || '#3f7a33'); } }
      if (!Pl.vazia) cena.add(Pl.malha()); if (!Pf.vazia) { const m = Pf.malha(); m.material.side = THREE.DoubleSide; cena.add(m); }
    } else if (e.tipo === 'estatua') {
      /* A ESTÁTUA DO BELLINI (o Maracanã; dono, 23/12/2026, com a foto da praça): o pedestal de granito, a bola de bronze em
         cima dele e o capitão de pé na bola, com a taça erguida no braço direito. `giro`: pra onde ele olha (graus, 0 = +u) */
      const g = (e.giro || 0) * RAD, fx = Math.cos(g), fy = Math.sin(g), lx = -fy, ly = fx, br = e.cor || '#3b3a36';
      const em = (f, l, z) => [e.u + fx * f + lx * l, e.v + fy * f + ly * l, z];
      const peca = (w, h, d, c, f, l, z) => { const q = em(f, l, z), m = caixa(w, h, d, c, q[0], q[2] + h / 2, -q[1]); m.rotation.y = g; return m; };
      peca(3.4, 3.6, 3.4, e.corBase || '#6f6b66', 0, 0, 0); peca(3.8, 0.4, 3.8, e.corBase || '#6f6b66', 0, 0, 0);
      const bola = sombra(new THREE.Mesh(new THREE.IcosahedronGeometry(1.5, 1), mat(br, { flatShading: true }))); bola.position.set(e.u, 3.6 + 1.45, -e.v); cena.add(bola);
      const z = 3.6 + 2.85;
      for (const l of [-0.22, 0.22]) peca(0.3, 1.9, 0.34, br, 0, l, z);
      peca(0.75, 1.5, 0.42, br, 0, 0, z + 1.9); const cab = sombra(new THREE.Mesh(new THREE.IcosahedronGeometry(0.24, 1), mat(br))); const qc = em(0, 0, z + 3.7); cab.position.set(qc[0], qc[2], -qc[1]); cena.add(cab);
      peca(0.2, 1.2, 0.2, br, 0, -0.45, z + 3.1); peca(0.36, 0.5, 0.36, br, 0, -0.45, z + 4.3); peca(0.2, 1.1, 0.2, br, 0.05, 0.5, z + 2.3);
    } else if (e.tipo === 'cupula' && e.calota) {
      /* A CÚPULA RASA (o Maracanãzinho, na aérea do dono, 23/12/2026): a parede redonda de `h` metros, com a faixa escura das
         entradas embaixo, e em cima a calota esférica que sobe `calota` metros, saindo um pouco por fora da parede, com a
         lanterna no alto (o anel de janelas escuro e o tampo) */
      const c = sombra(new THREE.Mesh(new THREE.CylinderGeometry(e.r, e.r, e.h, 48), mat(e.cor2 || '#c9c6bb'))); c.position.set(e.u, e.h / 2, -e.v); cena.add(c);
      const fx = sombra(new THREE.Mesh(new THREE.CylinderGeometry(e.r - 0.6, e.r - 0.6, 3.2, 48), mat('#55595d'))); fx.position.set(e.u, 1.6, -e.v); cena.add(fx);
      const rb = e.r * 1.03, hc = e.calota, R = (rb * rb + hc * hc) / (2 * hc), t1 = Math.asin(rb / R);
      const k = sombra(new THREE.Mesh(new THREE.SphereGeometry(R, 64, 14, 0, Math.PI * 2, 0, t1), mat(e.cor || '#efeee8', { flatShading: true }))); k.position.set(e.u, e.h + hc - R, -e.v); cena.add(k);
      const rl = e.r * 0.17, lz = sombra(new THREE.Mesh(new THREE.CylinderGeometry(rl, rl, 2.4, 24), mat('#4d5357'))); lz.position.set(e.u, e.h + hc + 0.6, -e.v); cena.add(lz);
      const tp = sombra(new THREE.Mesh(new THREE.CylinderGeometry(rl * 1.08, rl * 1.08, 0.6, 24), mat(e.cor || '#efeee8'))); tp.position.set(e.u, e.h + hc + 2.1, -e.v); cena.add(tp);
    } else if (e.tipo === 'cupula') {
      const c = sombra(new THREE.Mesh(new THREE.CylinderGeometry(e.r, e.r, e.h, 30), mat(e.cor2 || '#c9c6bb'))); c.position.set(e.u, e.h / 2, -e.v); cena.add(c);
      const t = sombra(new THREE.Mesh(new THREE.ConeGeometry(e.r * 1.05, e.h * 0.5, 30), mat(e.cor || '#efeee8', { flatShading: true }))); t.position.set(e.u, e.h * 1.25, -e.v); cena.add(t);
      const o = sombra(new THREE.Mesh(new THREE.CylinderGeometry(e.r * 0.16, e.r * 0.16, 1.2, 12), mat('#bfc2c4'))); o.position.set(e.u, e.h * 1.5, -e.v); cena.add(o);
    } else if (e.tipo === 'grama') {
      const m = caixa(e.w, 0.12, e.d, e.cor || '#6f9a55', e.u, 0.04, -e.v); if (e.giro) m.rotation.y = e.giro * RAD;
    } else if (e.tipo === 'predios') {
      /* OS PRÉDIOS DO MAPA (o Presidente Vargas, 22/12/2026): `lista` de [u, v, w, d, giro, h], o retângulo de cada prédio do
         OpenStreetMap em volta do estádio, todos numa malha só (uma chamada de desenho pra centenas de casas). Até 9 m é casa:
         parede clara e telhado de barro (às vezes de fibrocimento); daí pra cima, prédio: parede cinza-clara, a faixa escura
         das janelas a cada andar (3,1 m) e a laje cinza. Um 7º valor 'g' faz GALPÃO (o ginásio, a quadra coberta): parede clara
         lisa, sem as janelas, e o telhado de metal */
      const Pr = Malha(), PAREDE = ['#ebe6da', '#efe3c4', '#e6d3bb', '#dde3e5', '#f0dbd3', '#d8cfbd', '#f2f0ea'], BARRO = ['#c4643f', '#b9583a', '#cf7550', '#a95234'];
      for (const [u, v, w, d, g, h, tp] of e.lista) {
        const c = Math.cos(g * RAD), s = Math.sin(g * RAD), galpao = tp === 'g', casa = h < 9 && !galpao;
        const cantos = f => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => [u + c * x * (w / 2 + f) - s * y * (d / 2 + f), v + s * x * (w / 2 + f) + c * y * (d / 2 + f)]);
        const cs = cantos(0), fx = cantos(0.06), parede = galpao ? '#e8e8e3' : casa ? PAREDE[Math.floor(rnd() * PAREDE.length)] : ['#d9d9d4', '#e4e1da', '#cfd3d6'][Math.floor(rnd() * 3)];
        const teto = galpao ? '#b9bcbd' : casa ? (rnd() < 0.75 ? BARRO[Math.floor(rnd() * BARRO.length)] : '#9c9e9c') : '#a9aba9';
        for (let i = 0; i < 4; i++) { const [a0, b0] = [cs[i], cs[(i + 1) % 4]];
          Pr.quad(P(a0[0], a0[1], 0), P(b0[0], b0[1], 0), P(b0[0], b0[1], h), P(a0[0], a0[1], h), parede);
          if (!casa && !galpao) { const [a1, b1] = [fx[i], fx[(i + 1) % 4]]; for (let y = 3.1; y < h - 1.2; y += 3.1) Pr.quad(P(a1[0], a1[1], y), P(b1[0], b1[1], y), P(b1[0], b1[1], y + 1.1), P(a1[0], a1[1], y + 1.1), '#66727b'); } }
        Pr.quad(P(cs[0][0], cs[0][1], h), P(cs[1][0], cs[1][1], h), P(cs[2][0], cs[2][1], h), P(cs[3][0], cs[3][1], h), teto);
      }
      if (!Pr.vazia) cena.add(Pr.malha());
    } else if (e.tipo === 'ruas') {
      /* AS RUAS DO MAPA numa malha só (o Presidente Vargas, 22/12/2026): `lista` de [largura, [[u, v], ...]], a linha do meio de
         cada rua do OpenStreetMap; cada trecho é esticado meia largura nas duas pontas, pra fechar as dobras */
      const Ru = Malha(), cr = e.cor || '#5d5e61';
      for (const [lg, pts] of e.lista) for (let i = 1; i < pts.length; i++) {
        const [u0, v0] = pts[i - 1], [u1, v1] = pts[i], L = Math.hypot(u1 - u0, v1 - v0); if (L < 0.01) continue;
        const tu = (u1 - u0) / L, tv = (v1 - v0) / L, nu = -tv * lg / 2, nv = tu * lg / 2, a0 = [u0 - tu * lg / 2, v0 - tv * lg / 2], a1 = [u1 + tu * lg / 2, v1 + tv * lg / 2];
        Ru.quad(P(a0[0] + nu, a0[1] + nv, 0.015), P(a1[0] + nu, a1[1] + nv, 0.015), P(a1[0] - nu, a1[1] - nv, 0.015), P(a0[0] - nu, a0[1] - nv, 0.015), cr); }
      if (!Ru.vazia) { const m = Ru.malha(); m.castShadow = false; cena.add(m); }
    } else if (e.tipo === 'estacionamento') {
      caixa(e.w, 0.1, e.d, e.cor || '#66676a', e.u, 0.03, -e.v);
      const CARROS = ['#d9d9d6', '#2f3033', '#8f9396', '#b8322e', '#27507f', '#e9e9e6'];
      for (let v = -e.d / 2 + 5; v < e.d / 2 - 3; v += 13) { caixa(e.w - 4, 0.06, 0.3, '#d8d8d2', e.u, 0.1, -(e.v + v + 3));
        for (let u = -e.w / 2 + 3; u < e.w / 2 - 2; u += 2.9) for (const sg of [0, 6]) if (rnd() < (e.cheio == null ? 0.45 : e.cheio)) { const cor = CARROS[Math.floor(rnd() * CARROS.length)];
          /* (com as peças baixadas, o carro é o da sessão dos modelos; sem elas, a caixa de sempre) */
          if (PECAS3D && ficha.quarteirao) carros.push({ nome: FROTA[Math.floor(Math.abs(Math.sin(u * 12.9 + (v + sg) * 78.2 + e.u)) * 997) % FROTA.length], x: e.u + u, z: -(e.v + v + sg), y: 0.08, rumo: (sg ? 90 : -90) * RAD, cor }); else caixa(2, 1.4, 4.3, cor, e.u + u, 0.8, -(e.v + v + sg)); } }
    } else if (e.tipo === 'agua') {
      caixa(e.w, 0.1, e.d, '#3f6f86', e.u, 0.03, -e.v);
    }
  }
  if (CASAS && !CASAS.vazia) cena.add(CASAS.malha());
  if (NIVEL) for (let i = antesDoEntorno; i < cena.children.length; i++) cena.children[i].position.y += NIVEL;
  /* AS PEÇAS DA CALÇADA (`pecas`: [[nome, u, v, rumo em graus, { cor, cor2, y, escala }], ...]; dono, 28/12/2026: "puxar logo o cardápio novo de artefatos pra você
     ir aplicando nas frentes das fachadas"): as da sessão dos modelos (`cenario3d/js/pecas3d.js`). Rumo 0 olha pro +u e cresce no anti-horário. Só saem se quem monta
     a cena chamou antes o `carregarPecas`; sem isso, a ficha monta igual, sem elas */
  const naRua = g => { g.position.y += NIVEL; cena.add(g); };   /* (com o campo enterrado, no chão de fora) */
  if (CORRIMAOS.length && PECAS3D.pronta('corrimao_escada')) cena.add(PECAS3D.espalhar(CORRIMAOS));
  if (CADEIRAS.length) { const G = PECAS3D.espalhar(CADEIRAS); G.traverse(o => { if (/^assento/.test(o.name)) o.name = 'cadeira_' + o.name; }); cena.add(G); }   /* (o estádio por dentro em 3D só troca pela versão leve, de 4 triângulos, o que se chama `cadeira`) */
  if (carros.length) naRua(PECAS3D.espalhar(carros));
  if (PECAS3D && (ficha.pecas || ficha.quarteirao)) { const P = DIA.diaDeJogo(ficha, ficha.quarteirao, (ficha.quarteirao || {}).cores).filter(q => PECAS3D.pronta(q[0])); if (P.length) naRua(PECAS3D.espalhar(P.map(([nome, u, v, g, o]) => ({ nome, x: u, z: -v, rumo: (g || 0) * RAD, ...(o || {}), y: ((o || {}).y || 0) - ((o || {}).dentro ? NIVEL : 0) })))); }
  return { cena, coberturas };
}

/* =========================================================
   OS MARCADORES DO JOGO, tirados da ficha: onde nasce cada bonde, as
   grades que separam a visitante, os túneis, os postos da PM e onde a
   faixa estende. `paraPx(u, v)` leva metros pro pixel da imagem.
   ========================================================= */
export function marcadores(ficha, paraPx, pxPorMetro) {
  const lim = limites(ficha), j = ficha.jogo;
  /* (o caminho de volta, do pixel pro metro: o quadro da cena é alinhado aos eixos) */
  const o0 = paraPx(0, 0), e1 = paraPx(1, 0), e2 = paraPx(0, 1), paraMetros0 = (x, y) => [(x - o0[0]) / ((e1[0] - o0[0]) || 1), (y - o0[1]) / ((e2[1] - o0[1]) || 1)];
  /* de onde até onde vai a arquibancada NESTE ângulo (cada trecho pode ter a sua fundura, e um anel pode não existir ali) */
  const contornoEm = ang => { let d = null, f = null; for (const anel of ficha.aneis) { const t = trechoEm(anel, ang); if (!t || t.tipo === 'vazio') continue; if (!d) d = t.dentro || anel.dentro; f = t.fora || anel.fora; } return { d: d || lim.dentro, f: f || lim.fora }; };
  const noMeio = (ang, f) => { const c = contornoEm(ang), r0 = raioDe(ang, c.d), r1 = raioDe(ang, c.f), q = ponto(ang, r0 + (r1 - r0) * f); return paraPx(q[0], q[1]); };
  /* (se o meio do contorno não cai em degrau — no Rei Pelé, atrás dos gols, o contorno vai do gramado à galeria e o meio caía na
     pista —, o bonde escorrega no mesmo raio até o degrau mais perto) */
  /* (com a caixa sólida do vomitório no raio, às vezes não sobra degrau no mesmo ângulo: o ponto escorrega de lado, de 2 em 2
     graus, até achar um — só o ponto de nascer do bonde; grade e posto ficam no ângulo deles) */
  const pt = (ang, f, desliza) => { if (desliza) for (const da of [0, 2, -2, 4, -4, 6, -6]) { const q = pt1(ang + da, f, true); if (q) return q; } return pt1(ang, f, false); };
  const pt1 = (ang, f, exige) => { const c = contornoEm(ang), r0 = raioDe(ang, c.d), r1 = raioDe(ang, c.f); let r = r0 + (r1 - r0) * f;
    /* (e longe da barreira entre níveis: com o ponto rente a ela, a célula da máscara sai fechada) */
    const cs = Math.cos(ang * RAD), sn = Math.sin(ang * RAD), livreB = q => [[0, 0], [1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]].every(([er, et]) => !barreira(ficha, cs * (q + er) - sn * et, sn * (q + er) + cs * et));
    /* (e fora da caixa sólida do vomitório — `naBoca` —, com folga de uma célula) */
    const semBoca = q => [[0, 0], [1.4, 0], [-1.4, 0], [0, 1.4], [0, -1.4]].every(([er, et]) => !naBoca(ficha, cs * (q + er) - sn * et, sn * (q + er) + cs * et));
    const senta = q => naArquibancada(ficha, cs * q, sn * q) && livreB(q) && semBoca(q);
    if (!senta(r)) for (let k = 0.5; k <= 40; k += 0.5) { if (senta(r + k)) { r += senta(r + k + 1.5) ? k + 1.5 : k; break; } if (senta(r - k)) { r -= senta(r - k - 1.5) ? k + 1.5 : k; break; } }
    if (!senta(r)) { if (exige) return null; r = r0 + (r1 - r0) * f; }
    /* (o ponto que não é de sentar — o posto da PM no corredor, o túnel no fundo — também sai de cima da barreira entre níveis) */
    const anda = q => [-1.2, 0, 1.2].every(e => andavel(ficha, cs * (q + e), sn * (q + e))) && livreB(q) && semBoca(q);
    if (!anda(r)) for (let k = 0.5; k <= 8; k += 0.5) { if (anda(r + k)) { r += k; break; } if (anda(r - k)) { r -= k; break; } }
    const p = paraPx(cs * r, sn * r); return { x: Math.round(p[0]), y: Math.round(p[1]) }; };
  const meio = arco => (arco[0] + arco[1]) / 2;
  const dirPx = (ang, sinal) => { const a = paraPx(0, 0), b = paraPx(Math.cos(ang * RAD), Math.sin(ang * RAD)), q = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    return [+(sinal * (b[0] - a[0]) / q).toFixed(2), +(sinal * (b[1] - a[1]) / q).toFixed(2)]; };
  /* A LINHA DO ALAMBRADO (dono, 17/11/2026, com prints do Barradão: "o alinhamento da posição das torcidas não fica de acordo
     com a arquibancada nem a faixa fica estendida no alambrado"). `frente` é a beira da arquibancada de baixo, do lado do
     campo, de 2 em 2 graus, em pixels ([x0, y0, x1, y1, …]). O jogo tira dela as fileiras (curvas paralelas a ela, pra trás)
     e a linha em que as faixas se estendem. O rumo da faixa é a normal dessa linha, apontando pro campo: o rumo do centro
     (o de antes) entortava a faixa em toda arquibancada reta perto do canto. */
  /* (a beira é a da ARQUIBANCADA, não a do gramado: o anel de passagem em volta do campo — a grama até o muro vermelho do
     Barradão — fica de fora; o raio sai da primeira arquibancada andável do raio, e sem nenhuma vale o contorno de dentro) */
  const naPassagem = (r, ang) => ficha.aneis.some(anel => { const t = trechoEm(anel, ang); if (!t || t.tipo !== 'passagem') return false;
    return r >= raioDe(ang, t.dentro || anel.dentro) - 0.5 && r <= raioDe(ang, t.fora || anel.fora) + 0.3; });
  /* (a busca começa na beira de dentro mais perto do campo NAQUELE ângulo: o lance com `dentro` próprio, mais pra dentro que o do estádio, ficava pra trás, e a linha da frente — onde o jogo pendura a faixa —
     passava no meio das cadeiras; na Vila Belmiro 5 m e no Couto Pereira 7 m — 28/12/2026) */
  const raioFrente = ang => { const r0 = Math.min(raioDe(ang, lim.dentro), ...ficha.aneis.map(an => { const t = trechoEm(an, ang); return t && t.dentro && !['vazio', 'passagem'].includes(t.tipo) ? raioDe(ang, t.dentro) : Infinity; })), c = Math.cos(ang * RAD), sn = Math.sin(ang * RAD);
    const ok = r => andavel(ficha, c * r, sn * r) && !naPassagem(r, ang);
    /* (de 25 em 25 cm e depois a busca binária até 1 cm: a linha sai lisa, e a curva medida nela não pega serrilhado) */
    for (let r = r0; r <= r0 + 60; r += 0.25) if (ok(r)) { let a = r - 0.25, b = r; while (b - a > 0.01) { const m = (a + b) / 2; if (ok(m)) b = m; else a = m; } return b; }
    return null; };
  const frenteEm = ang => { const q = ponto(ang, raioFrente(ang) ?? raioDe(ang, contornoEm(ang).d)); return paraPx(q[0], q[1]); };
  /* (`frenteSem`: os pontos da linha em que o raio não acha arquibancada — o lado aberto, o canto vazio entre duas —; ali
     ninguém senta) */
  const frenteSem = []; for (let a = 0, k = 0; a < 360; a += 2, k++) if (raioFrente(a) == null) frenteSem.push(k);
  const frente = []; for (let a = 0; a < 360; a += 2) { const p = frenteEm(a); frente.push(Math.round(p[0]), Math.round(p[1])); }
  const normalEm = ang => { const a = frenteEm(ang - 1), b = frenteEm(ang + 1), m = frenteEm(ang), c = paraPx(0, 0);
    let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const q = Math.hypot(nx, ny) || 1; nx /= q; ny /= q;
    if ((c[0] - m[0]) * nx + (c[1] - m[1]) * ny < 0) { nx = -nx; ny = -ny; }
    return [+nx.toFixed(3), +ny.toFixed(3)]; };
  const naFrente = ang => { const p = frenteEm(ang); return [Math.round(p[0]), Math.round(p[1])]; };
  const spawns = [], faixas = {};
  /* (`setor`: de que ângulo a que ângulo vai o setor do escalão; a faixa dele, a bandeira e as dos outros escalões que
     dividem o setor se arrumam nesse trecho do alambrado sem uma cobrir a outra) */
  const bonde = (id, rot, lado, ang, entrada, jogador, setor) => {
    /* (em que altura da arquibancada o bonde fica: no meio, ou onde a ficha disser — `jogo.fracao`, 0 = na frente, 1 = no fundo) */
    spawns.push(Object.assign({ id, rot, lado, entrada }, pt(ang, (j.fracao && j.fracao[id] != null) ? j.fracao[id] : 0.5, true), jogador ? { jogador: true } : {}));
    /* (a faixa pendura na beira do lance em que o bonde está: no anel de cima, na mureta da varanda, por cima do de baixo —
       com o bonde lá em cima e a faixa no gramado, uma ficava longe da outra, como no Castelão) */
    const fr = (j.fracao && j.fracao[id] != null) ? j.fracao[id] : 0.5, cc = contornoEm(ang), rb = raioDe(ang, cc.d) + (raioDe(ang, cc.f) - raioDe(ang, cc.d)) * fr;
    const c0 = Math.cos(ang * RAD), s0 = Math.sin(ang * RAD), okB = r => andavel(ficha, c0 * r, s0 * r) && !naPassagem(r, ang);
    let rf = raioFrente(ang) ?? raioDe(ang, cc.d);
    if (okB(rb)) { let r = rb; while (r - 0.25 > rf && okB(r - 0.25)) r -= 0.25; rf = Math.max(rf, r); }
    const q = ponto(ang, rf + 0.7), p = paraPx(q[0], q[1]);
    faixas[id] = { x: Math.round(p[0]), y: Math.round(p[1]), len: 130, dir: normalEm(ang), de: naFrente(setor[0]), ate: naFrente(setor[1]) };
  };
  bonde('mandante1', 'MANDANTE 1º ESCALÃO', 'mandante', meio(j.mandante1), 'portao_mandante', true, j.mandante1);
  if (j.mandante2) bonde('mandante2', 'MANDANTE 2º ESCALÃO', 'mandante', meio(j.mandante2), 'portao_mandante', false, j.mandante2);
  if (j.mandante3) bonde('mandante3', 'MANDANTE 3º ESCALÃO', 'mandante', meio(j.mandante3), 'portao_mandante', false, j.mandante3);
  const [vd, va] = j.visitante, sv = [vd + 1, va - 1];
  /* (`jogo.lugar`: em que ponto do setor da visitante cada escalão fica, de 0 a 1 — o Zama Maciel, 26/12/2026: no lance raso de trás do gol a torcida
     grande tomava o meio inteiro e a segunda nascia fora do setor. Sem ela, o de sempre: 0,5, 0,22 e 0,78) */
  const lugar = (id, padrao) => j.lugar && j.lugar[id] != null ? j.lugar[id] : padrao;
  bonde('visitante1', 'VISITANTE 1º ESCALÃO', 'visitante', vd + (va - vd) * lugar('visitante1', 0.5), 'portao_visitante', false, sv);
  bonde('visitante2', 'VISITANTE 2º ESCALÃO', 'visitante', vd + (va - vd) * lugar('visitante2', 0.22), 'portao_visitante', false, sv);
  bonde('visitante3', 'VISITANTE 3º ESCALÃO', 'visitante', vd + (va - vd) * lugar('visitante3', 0.78), 'portao_visitante', false, sv);
  /* O TÚNEL DENTRO DO SETOR E NO NÍVEL DO BONDE (24/12/2026, o teste das cenas no jogo: "PORTÃO SELADO" nos cinco estádios já
     feitos). O túnel é a saída do bonde do jogador na briga da arquibancada — o botão de sair só acende com o líder nele —, e
     as grades dos escanteios e as divisórias da visitante partem a arquibancada em pedaços: o túnel pedido do outro lado do
     estádio (o dos jogadores, no meio da lateral, em 41 das 91 fichas; o da visitante fora do curral em 35) ficava sem caminho
     nenhum. E no estádio de dois níveis a boca era sempre a do lance de baixo, com o bonde no de cima e a barreira entre os
     dois no meio (o Beira-Rio, a Fonte Nova). Agora: o ângulo pedido vale se cai dentro do setor (2 graus pra dentro da beira),
     fora dele vale o meio do setor; a boca é a do anel em que o 1º escalão daquele lado está, a mais perto do ângulo entre as
     que caem dentro do setor; sem boca ali, o fundo daquele anel (num anel raso — menos de 12 m andáveis — mais pra frente,
     senão cai fora do chão: a arquibancadinha de 4 m do Ulrico Mursa). A conferência, com a mesma conta do jogo, é a do
     assar.js ("túnel ao alcance do 1º escalão") */
  const noSetor = (ang, [d, a]) => { const x = (((ang - d - 2) % 360) + 360) % 360; return x <= a - d - 4; };
  const tunelEm = (pedido, setor) => pedido != null && noSetor(pedido, setor) ? pedido : meio(setor);
  /* (em que anel está um ponto da cena — o bonde —; sem anel, o de baixo) */
  const anelDoPx = p => { const q = paraMetros0(p.x, p.y), r = Math.hypot(q[0], q[1]), ang = ((Math.atan2(q[1], q[0]) / RAD) % 360 + 360) % 360;
    const k = ficha.aneis.findIndex(anel => { const t = trechoEm(anel, ang); if (!t || t.tipo === 'vazio') return false;
      return r >= raioDe(ang, t.dentro || anel.dentro) - 0.5 && r <= raioDe(ang, t.fora || anel.fora) + 0.5; });
    return Math.max(0, k); };
  const vomitorioEm = (ang, setor, k) => {
    const anel = ficha.aneis[k], t = anel && trechoEm(anel, ang); if (!t || t.tipo) return null;
    const G = colunasDe(ficha, anel, t); if (!G.vomCentros.length) return null;
    let melhor = null; for (const c of G.vomCentros) { const a = G.angEm(c); if (!noSetor(a, setor)) continue; const d = Math.abs(((a - ang + 540) % 360) - 180); if (!melhor || d < melhor.d) melhor = { a, d }; }
    if (!melhor) return null;
    /* (a boca é sólida: o túnel fica na saída dela, a fileira logo na frente da caixa — ou no corredor da frente, quando a
       boca abre nele) */
    const fq = G.vomK0 > 0 ? G.fK(Math.max(0.3, G.vomK0 - 1.8)) : G.fc * 0.5;
    const q = G.pos(melhor.a, fq), p = paraPx(q[0], q[1]);
    return { x: Math.round(p[0]), y: Math.round(p[1]), ang: melhor.a };
  };
  /* (o fundo do anel k neste ângulo, como fração do contorno inteiro — a medida de `pt`) */
  const fundoEm = (ang, k) => { const c = contornoEm(ang), r0 = raioDe(ang, c.d), r1 = raioDe(ang, c.f), anel = ficha.aneis[k], t = anel && trechoEm(anel, ang);
    if (!t || t.tipo === 'vazio') return r1 - r0 < 12 ? 0.7 : 0.9;
    const rd = raioDe(ang, t.dentro || anel.dentro), rf = raioDe(ang, t.fora || anel.fora);
    return Math.min(1, Math.max(0, (rd + (rf - rd) * (rf - rd < 12 ? 0.7 : 0.9) - r0) / ((r1 - r0) || 1))); };
  const tunel = (id, rot, lado, ang, setor, k) => { const v = vomitorioEm(ang, setor, k);
    /* (o túnel na boca que caiu em cima da barreira entre níveis vai pro fundo do lance, como quando não há boca) */
    const naBarra = v && (() => { const q = paraMetros0(v.x, v.y); return [-1.2, 0, 1.2].some(e => barreira(ficha, q[0] + e, q[1]) || barreira(ficha, q[0], q[1] + e)
      || naBoca(ficha, q[0] + e, q[1]) || naBoca(ficha, q[0], q[1] + e) || !andavel(ficha, q[0] + e, q[1]) || !andavel(ficha, q[0], q[1] + e)); })();
    return v && !naBarra ? { id, rot, lado, raio: 40, dir: dirPx(v.ang, 1), x: v.x, y: v.y } : Object.assign({ id, rot, lado, raio: 40, dir: dirPx(ang, 1) }, pt(ang, fundoEm(ang, k))); };
  const kM = anelDoPx(spawns.find(s => s.id === 'mandante1')), kV = anelDoPx(spawns.find(s => s.id === 'visitante1'));
  const entradas = [tunel('portao_mandante', 'TÚNEL MANDANTE', 'mandante', tunelEm(j.tunelMandante, j.mandante1), j.mandante1, kM),
                    tunel('portao_visitante', 'TÚNEL VISITANTE', 'visitante', tunelEm(j.tunelVisitante, j.visitante), j.visitante, kV)];
  const grades = [vd, va].map((ang, i) => { const a = pt(ang, 0.04), b = pt(ang, 0.96);
    return { id: 'div_v' + (i + 1), rot: 'DIVISÓRIA', de: a, ate: b, modulos: Math.max(3, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / 28)), espessura: 10 }; });
  /* AS GRADES DOS ESCANTEIOS (dono, 15/11/2026, com fotos do Castelão: "a cada escanteio de estádio deve ter uma grade
     limitadora também [...] pra limitar a passagem. Isso deve servir pra deixar a cena das brigas um pouco mais lenta. Em
     casos de arquibancadas que não são conectadas umas com as outras, a grade fica no chão entre uma arquibancada e outra").
     Uma grade por canto, do campo pra fora, atravessando TODO o chão andável naquela direção (lance, corredor, piso, reta):
     assim não sobra por onde contornar. Em volta da direção do canto (±12 graus) fica a linha mais CURTA: numa arquibancada
     contínua ela corta o lance; entre duas arquibancadas separadas ela cai no vão, no chão. Não nasce dentro de setor de
     torcida nem do curral da visitante. `jogo.gradesCanto: false` desliga. */
  if (j.gradesCanto !== false) {
    const c = lim.dentro, q2 = Math.SQRT1_2, pc = curva(c) ? [c.a * q2, c.b * q2] : [c.a - (c.r || 0) * (1 - q2), c.b - (c.r || 0) * (1 - q2)];
    const rMax = Math.max(raioDe(0, lim.fora), raioDe(90, lim.fora), raioDe(45, lim.fora)) + 45;
    const dentroDe = (ang, [d, a], m) => { const x = ((ang - (d - m)) % 360 + 360) % 360; return x <= (a - d) + 2 * m; };
    const ocupado = ang => dentroDe(ang, [vd, va], (j.folgaPM || 7) + 2) || ['mandante1', 'mandante2', 'mandante3'].some(k => j[k] && dentroDe(ang, j[k], 1.5));
    /* o chão andável ao longo de uma direção: de onde começa até onde acaba */
    const chaoEm = ang => { const cx = Math.cos(ang * RAD), sy = Math.sin(ang * RAD); let r0 = null, r1 = null;
      for (let r = 20; r <= rMax; r += 0.5) if (andavel(ficha, cx * r, sy * r)) { if (r0 == null) r0 = r; r1 = r; }
      return r0 == null ? null : [r0, r1]; };
    [[1, 1], [-1, 1], [-1, -1], [1, -1]].forEach(([sx, sy], k) => {
      const base = Math.atan2(sy * pc[1], sx * pc[0]) / RAD; let melhor = null;
      for (const larg of [12, 26]) { for (let da = -larg; da <= larg; da += 1) { const ang = base + da; if (ocupado(ang)) continue;
          const ch = chaoEm(ang); if (!ch || ch[1] - ch[0] < 1.5) continue;
          const nota = (ch[1] - ch[0]) * (1 + 0.02 * Math.abs(da)); if (!melhor || nota < melhor.nota) melhor = { ang, ch, nota }; }
        if (melhor) break; }
      if (!melhor) return;
      const cx = Math.cos(melhor.ang * RAD), sn = Math.sin(melhor.ang * RAD), a = paraPx(cx * (melhor.ch[0] - 0.4), sn * (melhor.ch[0] - 0.4)), b = paraPx(cx * (melhor.ch[1] + 0.4), sn * (melhor.ch[1] + 0.4));
      grades.push({ id: 'canto_' + (k + 1), rot: 'GRADE DO ESCANTEIO', de: { x: Math.round(a[0]), y: Math.round(a[1]) }, ate: { x: Math.round(b[0]), y: Math.round(b[1]) },
        modulos: Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 28)), espessura: 10 });
    });
  }
  const folga = j.folgaPM || 7;
  const pmPostos = [pt(vd - folga, 0.35), pt(vd - folga, 0.7), pt(va + folga, 0.35), pt(va + folga, 0.7)];
  /* a torcida que tem lugar certo no estádio (`jogo.torcidas`: id da torcida → o setor dela) */
  return Object.assign({ faixas, frente, frenteSem, spawns, entradas, pmPostos, grades }, j.torcidas ? { setorDaTorcida: j.torcidas } : {});
}

/* a máscara da cena (192 × 128 células de 8 px), no formato do jogo: por
   linha, quantas células bloqueadas, quantas livres, quantas bloqueadas… */
/* ONDE SE SENTA (dono, 18/11/2026: "Ainda existem estádios vazando torcedor pra fora da arquibancada"): o chão andável que é
   arquibancada — o degrau dos anéis e os blocos retos —, sem o anel de passagem em volta do campo (a grama, a pista, o
   corredor) nem as passarelas. A máscara de andar continua a de sempre; esta só diz ao jogo onde o bonde pode sentar. */
/* No anel `reto` o trecho vale pela RÉGUA DO LADO, como no desenho (`paramDe`/`pontoPor`): a coluna sai do ponto da beira
   de dentro e vai ao ponto de MESMO parâmetro na de fora. Daqui sai, pra um ponto (u, v), o ângulo do pé da coluna na beira
   de dentro e a fração da fundura (0 na frente, 1 no fundo), ou null se o ponto não cai entre as duas beiras. */
function peDaColuna(cd, cf, u, v) {
  const rd = Math.min(cd.r || 0, cd.a, cd.b), rf = Math.min(cf.r || 0, cf.a, cf.b), exd = cd.a - rd, eyd = cd.b - rd, exf = cf.a - rf, eyf = cf.b - rf;
  const ax = Math.abs(u), ay = Math.abs(v), sx = u < 0 ? -1 : 1, sy = v < 0 ? -1 : 1, ok = f => f >= -1e-6 && f <= 1 + 1e-6;
  const ang = (x, y) => Math.atan2(y, x) / RAD;
  /* nas retas de cima/baixo e dos lados */
  if (cf.b !== cd.b) { const f = (ay - cd.b) / (cf.b - cd.b), m = exd + (exf - exd) * f; if (ok(f) && m > 0 && ax <= m + 1e-6) return { ang: ang(sx * ax / m * exd, sy * cd.b), f }; }
  if (cf.a !== cd.a) { const f = (ax - cd.a) / (cf.a - cd.a), m = eyd + (eyf - eyd) * f; if (ok(f) && m > 0 && ay <= m + 1e-6) return { ang: ang(sx * cd.a, sy * ay / m * eyd), f }; }
  if (cd.chanfro || cf.chanfro) return null;
  /* no canto: |Q − C(f)| = R(f), com o centro C e o raio R andando em linha reta de dentro pra fora */
  const dx = exf - exd, dy = eyf - eyd, dr = rf - rd, px = ax - exd, py = ay - eyd;
  const A2 = dx * dx + dy * dy - dr * dr, B2 = -2 * (px * dx + py * dy + rd * dr), C2 = px * px + py * py - rd * rd;
  const raizes = Math.abs(A2) < 1e-9 ? [-C2 / B2] : (() => { const D = B2 * B2 - 4 * A2 * C2; if (D < 0) return []; const q = Math.sqrt(D); return [(-B2 - q) / (2 * A2), (-B2 + q) / (2 * A2)]; })();
  for (const f of raizes) { if (!ok(f)) continue; const qx = ax - (exd + dx * f), qy = ay - (eyd + dy * f); if (qx < -1e-6 || qy < -1e-6) continue;
    const phi = Math.atan2(qy, qx); return { ang: ang(sx * (exd + rd * Math.cos(phi)), sy * (eyd + rd * Math.sin(phi))), f }; }
  return null;
}
/* o trecho do anel que cobre (u, v), contando a régua do anel reto; null se nenhum */
function trechoNoPonto(anel, u, v) {
  const d = Math.hypot(u, v), ang = Math.atan2(v, u) / RAD;
  if (anel.trechos.some(temCorte)) { const t = trechoDoPonto(anel, u, v); if (!t) return null;
    return d >= raioDe(ang, t.dentro || anel.dentro) - 0.3 && d <= raioDe(ang, t.fora || anel.fora) + 0.3 ? t : null; }
  for (const t of anel.trechos) {
    const cd = t.dentro || anel.dentro, cf = t.fora || anel.fora, reto = t.reto !== false && !!(anel.reto || t.reto) && !curva(cd) && !curva(cf);
    if (reto) { const p = peDaColuna(cd, cf, u, v); if (p && dentroDoArco(p.ang, t.de, t.ate)) return t; continue; }
    if (dentroDoArco(ang, t.de, t.ate) && d >= raioDe(ang, cd) - 0.3 && d <= raioDe(ang, cf) + 0.3) return t;
  }
  return null;
}
export function naArquibancada(ficha, u, v) {
  if (!andavel(ficha, u, v)) return false;
  for (const p of ficha.passarelas || []) if (Math.abs(u - p.u) <= p.w / 2 && Math.abs(v - p.v) <= p.d / 2) return false;
  /* vale o anel desenhado por ÚLTIMO que cobre o ponto (é o que fica por cima): no Junco, no Frei Epifânio, no Nogueirão e no
     Rei Pelé o chão de passagem vem antes e passa POR BAIXO da arquibancada, e olhar qualquer passagem apagava os degraus */
  /* (e no anel `reto` o trecho é o da régua do lado, a do desenho: pelo ângulo visto do centro, a ponta de cada lateral do
     Barradão ganhava uma cunha de grama marcada como degrau, e o bonde subia por ela) */
  for (let i = ficha.aneis.length - 1; i >= 0; i--) { const t = trechoNoPonto(ficha.aneis[i], u, v); if (!t) continue;
    if (t.tipo === 'vazio') continue;
    return t.tipo !== 'passagem'; }
  /* (fora dos anéis, só os blocos retos de arquibancada) */
  for (const t of ficha.retas || []) { if (t.soDesenho) continue;
    const a = t.ang * RAD, du = u - t.u, dv = v - t.v, x = -du * Math.sin(a) + dv * Math.cos(a), y = du * Math.cos(a) + dv * Math.sin(a);
    if (Math.abs(x) <= t.comp / 2 && y >= -0.6 && y <= t.prof) return true; }
  return false;
}
/* O VOMITÓRIO É SÓLIDO (dono, 23/11/2026: "os vomitórios precisam ter fisica e ser impedidos de serem acessados"): a caixa
   de concreto da boca, no meio do lance, era chão andável na máscara — o boneco passava por dentro e por cima dela. Agora a
   pegada da caixa (as colunas da boca, das fileiras `vomK0` a `vomK0 + vomRows`) fica fora da máscara de andar e da de sentar.
   Vale o anel desenhado por último que cobre o ponto, como em `naArquibancada`. */
export function naBoca(ficha, u, v) {
  const d = Math.hypot(u, v); if (d < 1e-6) return false;
  /* (o fosso dos recortes da ficha também é vão: ninguém anda nem senta nele) */
  for (const r of ficha.recortes || []) if ((r.tipo === 'fosso' || r.tipo === 'saida') && u >= r.u0 && u <= r.u1 && v >= r.v0 && v <= r.v1) return true;
  for (let i = ficha.aneis.length - 1; i >= 0; i--) {
    const anel = ficha.aneis[i], t = trechoNoPonto(anel, u, v); if (!t) continue;
    if (t.tipo === 'vazio' || t.tipo === 'passagem') return false;
    return dentroDeUmaBoca(ficha, anel, t, u, v);
  }
  return false;
}
/* (a pegada é o polígono da caixa desenhada — as colunas c ± vomMeia, das fileiras vomK0 a vomK0 + vomRows —, tirado de
   `G.pos`: assim vale também no trecho de ponta reta, em que a coluna não segue o ângulo visto do centro) */
const memoBocas = new WeakMap();
function bocasDoTrecho(ficha, anel, t) {
  let L = memoBocas.get(t); if (L) return L; L = [];
  const G = colunasDe(ficha, anel, t);
  const fK = G.fK, f0 = fK(G.vomK0 - 0.1), f1 = fK(G.vomK0 + G.vomRows + 0.1);
  /* (os módulos do Beira-Rio: cada caixa com as colunas e as fileiras dela) */
  if (G.pocos) for (const p of G.pocos) {
    const cs = [p.i0 - 0.1, p.c, p.i1 + 0.1].map(x => G.angEm(Math.max(0, Math.min(G.n, x)))), g0 = fK(p.k0 - 0.1), g1 = fK(p.k1 + 0.1);
    const pol = [...cs.map(a => G.pos(a, g0)), ...cs.slice().reverse().map(a => G.pos(a, g1))];
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const [x, y] of pol) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    L.push({ pol, x0, x1, y0, y1 });
  }
  else for (const c of G.vomCentros) {
    const cs = [c - G.vomMeia - 0.1, c, c + G.vomMeia + 0.1].map(x => G.angEm(Math.max(0, Math.min(G.n, x))));
    const pol = [...cs.map(a => G.pos(a, f0)), ...cs.slice().reverse().map(a => G.pos(a, f1))];
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const [x, y] of pol) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    L.push({ pol, x0, x1, y0, y1 });
  }
  memoBocas.set(t, L); return L;
}
function dentroDeUmaBoca(ficha, anel, t, u, v) {
  for (const b of bocasDoTrecho(ficha, anel, t)) {
    if (u < b.x0 || u > b.x1 || v < b.y0 || v > b.y1) continue;
    let dentro = false;
    for (let a = 0, z = b.pol.length - 1; a < b.pol.length; z = a++) {
      const [xa, ya] = b.pol[a], [xz, yz] = b.pol[z];
      if ((ya > v) !== (yz > v) && u < (xz - xa) * (v - ya) / ((yz - ya) || 1e-9) + xa) dentro = !dentro;
    }
    if (dentro) return true;
  }
  return false;
}
/* a máscara de onde se senta, no formato da de andar, em células de `cel` px */
export function mascaraDaArquibancada(ficha, paraMetros, W, H, cel) {
  const linhas = [];
  for (let r = 0; r < H / cel; r++) {
    const partes = []; let v = 0, n = 0;
    for (let c = 0; c < W / cel; c++) {
      let sim = 0;
      for (const [fx, fy] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75], [0.5, 0.5]]) { const m = paraMetros(c * cel + fx * cel, r * cel + fy * cel); if (naArquibancada(ficha, m[0], m[1]) && !naBoca(ficha, m[0], m[1])) sim++; }
      const ok = sim >= 3 ? 1 : 0;
      if (ok === v) n++; else { partes.push(n); v = ok; n = 1; }
    }
    partes.push(n); linhas.push(partes.join(','));
  }
  return linhas.join(';');
}
/* =========================================================
   NINGUÉM SOBE DE UM NÍVEL PRO OUTRO PELA PAREDE (dono, 19/11/2026: "Faça o boneco parar de atravessar de um nível pro
   outro de arquibancadas"). A máscara de andar é plana: o anel de circulação, o camarote e o lance de cima se encostavam, e
   o boneco passava de um pro outro por cima do muro da frente. Agora, na divisa entre dois anéis com degrau de mais de
   1,5 m (a beira de trás do de baixo contra a frente do de cima), fica uma BARREIRA fina na máscara, aberta só nos acessos
   do de cima: as bocas (vomitórios); sem boca, as escadas; sem escada, as duas pontas do trecho. Na lateral entre dois
   trechos vizinhos de alturas diferentes (a ponta de um lance contra o vão de passagem, o camarote contra o lance de cima)
   também. A divisa com o chão (a pista, o gramado, a passagem rente ao chão) segue aberta: é por ali que se chega na frente
   da arquibancada; e o vão de chão ao lado de um lance também (é por ele que se passa de uma arquibancada solta pra outra).
   ========================================================= */
const DEGRAU_BARRA = 1.5, MEIA_BARRA = 0.75;
const hFrente = (anel, t) => t.tipo === 'passagem' ? (t.alt || 0.12) : (t.h || anel.h)[0];
const hFundo = (anel, t) => t.tipo === 'passagem' ? (t.alt || 0.12) : (t.h || anel.h)[1];
/* a altura do lance na fração `f` da fundura: plano no corredor da frente (`fc`), e subindo dali até o fundo */
const memoFc = new WeakMap();
const hEmF = (ficha, anel, t, f) => { if (t.tipo === 'passagem') return t.alt || 0.12;
  let fc = memoFc.get(t); if (fc == null) { fc = colunasDe(ficha, anel, t).fc || 0; memoFc.set(t, fc); }
  const [h0, h1] = t.h || anel.h; return f <= fc ? h0 : h0 + (h1 - h0) * (f - fc) / ((1 - fc) || 1); };
const memoAcessos = new WeakMap();
/* os acessos de um trecho, em graus: [ângulo, meia largura] */
function acessosDe(ficha, anel, t) {
  let a = memoAcessos.get(t); if (a) return a; a = [];
  if (t.tipo !== 'passagem') {
    const G = colunasDe(ficha, anel, t), rm = (raioDe((t.de + t.ate) / 2, t.dentro || anel.dentro)) || 1, grau = m => m / (rm * RAD);
    /* (a boca agora é sólida — `naBoca` —: quem sobe vai pelas escadas; sem escada, pelos lados da caixa da boca) */
    if (G.corr) for (let i = G.corr; i < G.n; i += G.corr) a.push([G.angEm(i + G.esc / 2), grau(1.2)]);
    else if (G.vomCentros.length) for (const c of G.vomCentros) for (const sg of [-1, 1]) a.push([G.angEm(c + sg * (G.vomMeia + 1.5)), grau(1.2)]);
    if (!a.length) { a.push([t.de, grau(1.6)], [t.ate, grau(1.6)]); }
  } else {
    /* (a passagem elevada — a passarela em cima dos camarotes do Germano Krüger — abre nas pontas) */
    const rm = (raioDe((t.de + t.ate) / 2, t.dentro || anel.dentro)) || 1; a.push([t.de, 1.6 / (rm * RAD)], [t.ate, 1.6 / (rm * RAD)]);
  }
  memoAcessos.set(t, a); return a;
}
const trechoDe = (anel, u, v, ang) => anel.trechos.some(temCorte) ? trechoDoPonto(anel, u, v) : trechoEm(anel, ang);
export function barreira(ficha, u, v) {
  const d = Math.hypot(u, v); if (d < 1e-6) return false;
  const ang = Math.atan2(v, u) / RAD, aneis = ficha.aneis;
  for (let ia = 1; ia < aneis.length; ia++) {
    const anel = aneis[ia];
    /* (o trecho de cima é o que está do lado de fora da divisa: um passo pra fora dela) */
    const t = trechoDe(anel, u * (d + MEIA_BARRA + 0.1) / d, v * (d + MEIA_BARRA + 0.1) / d, ang);
    if (!t || t.tipo === 'vazio') continue;
    const rb = raioDe(ang, t.dentro || anel.dentro); if (Math.abs(d - rb) > MEIA_BARRA) continue;
    /* o anel de baixo: o de dentro cuja beira de fora encosta aqui */
    const pu = u * (rb - MEIA_BARRA - 0.1) / d, pv = v * (rb - MEIA_BARRA - 0.1) / d;
    let tb = null, ab = null;
    for (let ib = ia - 1; ib >= 0 && !tb; ib--) { const x = trechoDe(aneis[ib], pu, pv, ang); if (x && x.tipo !== 'vazio' && Math.abs(raioDe(ang, x.fora || aneis[ib].fora) - rb) < 1.2) { tb = x; ab = aneis[ib]; } }
    if (!tb) continue;
    const hA = hFrente(anel, t), hB = hFundo(ab, tb);
    if (Math.min(hA, hB) < 0.6 || Math.abs(hA - hB) < DEGRAU_BARRA) continue;
    /* aberto nos acessos do mais alto */
    const [alto, anelAlto] = hA > hB ? [t, anel] : [tb, ab];
    if (acessosDe(ficha, anelAlto, alto).some(([a, m]) => Math.abs(((ang - a + 540) % 360) - 180) <= m)) continue;
    return true;
  }
  /* a lateral entre dois trechos vizinhos do mesmo anel */
  for (const anel of aneis) {
    const t = trechoDe(anel, u, v, ang); if (!t || t.tipo === 'vazio') continue;
    const cd = t.dentro || anel.dentro, cf = t.fora || anel.fora, r0 = raioDe(ang, cd), r1 = raioDe(ang, cf);
    if (d < r0 - 0.3 || d > r1 + 0.3) continue;
    const f = Math.max(0, Math.min(1, (d - r0) / ((r1 - r0) || 1)));
    for (const [borda, U, lado] of [[t.de, t.corteDe, -1], [t.ate, t.corteAte, 1]]) {
      const perto = U != null ? Math.abs(u - U) <= MEIA_BARRA : Math.abs(((ang - borda + 540) % 360) - 180) * RAD * d <= MEIA_BARRA;
      if (!perto) continue;
      /* o vizinho: um passo pro outro lado da ponta (na ponta reta, pro lado oposto ao meio do trecho) */
      let x;
      if (U != null) { const am = (t.de + t.ate) / 2, um = Math.cos(am * RAD) * raioDe(am, cd), uN = U - Math.sign(um - U) * (MEIA_BARRA + 0.4);
        x = trechoDe(anel, uN, v, Math.atan2(v, uN) / RAD); }
      else { const aV = borda + lado * (MEIA_BARRA + 0.4) / d / RAD; x = trechoDe(anel, Math.cos(aV * RAD) * d, Math.sin(aV * RAD) * d, aV); }
      if (!x || x === t || x.tipo === 'vazio') continue;
      /* (só entre dois níveis de cima do chão: o vão de chão ao lado de um lance segue aberto — na Arena Conda as quatro
         arquibancadas só se ligam pelos vãos entre elas, e fechando-os cada uma virava uma ilha) */
      const h1 = hEmF(ficha, anel, t, f), h2 = hEmF(ficha, anel, x, f);
      if ((t.tipo === 'passagem' && hEmF(ficha, anel, t, 0) < 0.6) || (x.tipo === 'passagem' && hEmF(ficha, anel, x, 0) < 0.6)) continue;
      if (Math.abs(h1 - h2) < DEGRAU_BARRA) continue;
      return true;
    }
  }
  return false;
}
export function mascara(ficha, paraMetros, W, H, cel) {
  const linhas = [];
  for (let r = 0; r < H / cel; r++) {
    const partes = []; let v = 0, n = 0;
    for (let c = 0; c < W / cel; c++) {
      let livres = 0;
      for (const [dx, dy] of [[2, 2], [6, 2], [2, 6], [6, 6], [4, 4]]) { const m = paraMetros(c * cel + dx, r * cel + dy); if (andavel(ficha, m[0], m[1]) && !barreira(ficha, m[0], m[1]) && !naBoca(ficha, m[0], m[1])) livres++; }
      const livre = livres >= 4 ? 1 : 0;
      if (livre === v) n++; else { partes.push(n); v = livre; n = 1; }
    }
    partes.push(n); linhas.push(partes.join(','));
  }
  return linhas.join(';');
}
