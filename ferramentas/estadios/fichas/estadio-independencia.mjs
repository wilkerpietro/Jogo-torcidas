/* INDEPENDÊNCIA (Arena Independência, América-MG, Belo Horizonte) — pelo
   satélite, pelas sete fotos que o dono mandou (15/11/2026) e pelo esquema
   com as medidas (campo de 105 x 68, 7 m da linha lateral à arquibancada,
   4 m da linha de fundo à arquibancada de trás do gol). O campo corre
   quase leste-oeste (aponta 98,5 graus: o leste, um pouco pro sul); no
   quadro o NORTE fica em cima e o LESTE à direita. (O `norte` da ficha
   estava 85,2, com o sinal trocado; o OpenStreetMap e o satélite deram
   98,5 — corrigido em 16/11/2026, com os nomes das ruas.)
   Arena em U, de cadeira verde, toda coberta:
   · AS DUAS LATERAIS (a do norte, na Rua Pitangui: o Setor Pitangui; a do sul, na Rua Ismênia Tunes: o Setor Ismênia) e o FUNDO OESTE (atrás do
     gol, na Rua de Serviço: o Setor Minas), cada uma com TRÊS NÍVEIS de cadeira verde: o de baixo, com as escadas de concreto avermelhado; o do
     meio, de cinco fileiras em blocos curtos na frente do corredor dos bares; e o de cima (o dono, 26/12/2026: "A arquibancada
     superior tá muito íngreme e ela é cheia de ferros"), de onze fileiras largas a 28 graus, com o guarda-corpo de ferro em CADA fileira, as
     escadas em zigue-zague com o painel branco e o corrimão em cada degrau, e as vigas de concreto aparecendo embaixo da beira;
   · Refeito em 26/12/2026, com as fotos da lista e o satélite de 8 px/m. No satélite o alto aparece deslocado (0,17; 0,15) por metro de
     altura; descontado isso, as duas laterais são iguais: vão de u -58,8 a 65 e têm 30 m de fundo;
   · nos dois cantos do oeste, os BLOCOS de concreto de 31 × 31 m com as caixas d'água em cima e, na quina virada pro campo, a torre de vidro escuro;
   · O TELHADO de chapa clara pendurado numa TRELIÇA EM ARCO, branca, que vai do bloco do canto até o PILAR alto da ponta aberta; a beira da frente
     é translúcida, com a passarela dos refletores por baixo;
   · A FACHADA: painéis brancos numa grade de concreto e, por cima deles, os panos de tela cinza em trapézio, tortos, de borda branca, que passam
     do telhado, com o escudo e o letreiro verde; perto da ponta aberta a tela só cobre o alto. É assim NAS DUAS RUAS (o dono, 26/12/2026, com duas
     fotos: "Na verdade é nas duas ruas viu");
   · O FUNDO LESTE é aberto: o prédio baixo do clube debaixo da TENDA de lona de três picos (o dono, 26/12/2026: "Atrás do gol do independência tem
     esse detalhe"; no satélite de hoje ela não aparece), com o telão embaixo da beira da frente, a barreira de grama e os estacionamentos.
   OS ACESSOS (a regra dos dois andares, dono, 15/11/2026): o lance de
   baixo sem boca, entra-se pela faixa de circulação atrás dele; o lance de
   cima com a boca a um quarto da altura, em escadas alternadas.
   OS SETORES (Lance!): o Pitangui e o Ismênia nas laterais, o Minas atrás
   do gol (portões na Rua de Serviço); a visitante entra pelo portão 8, na
   Rua Ismênia Tunes, então fica na lateral sul. NÃO achei mapa de setores:
   a ponta da lateral sul pra visitante e o fundo oeste pra Seita Verde são
   escolhas minhas. */
import OSM from '../arredores/estadio-independencia.osm.mjs';
const V = '#2f8a50', V2 = '#3f9e60';                     /* a cadeira verde, em dois tons (vivos, como nas fotos) */
const CADEIRA = { cor: V, cor2: V2, padrao: 'mosaico', mistura: 0.3 };
const RAD = Math.PI / 180;
const A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
/* AS TRÊS ARQUIBANCADAS, cada nível com o seu contorno (retângulo de canto vivo): `b` é a beira da lateral, `a` a do fundo */
const LAT = b => ({ a: 90, b, r: 0.5 }), FUN = a => ({ a, b: 72, r: 0.5 });
/* (canto de meio metro, nunca zero: com raio zero o gerador toma o lado do fundo pelo da lateral e junta todas as colunas no canto) */
/* onde acabam as arquibancadas: as laterais de u = -58,4 a 64,6; o fundo oeste de v = -39,6 a 39,6 */
const U0 = -58.4, U1 = 64.6, O1 = 39.6, LF = 41, OF = 56.5;
/* um nível: a distância da frente e a do fundo até a beira do campo, e o que vai em cada trecho */
const NIVEL = (d0, d1, mais, maisO = mais) => [
  { de: A(U1, LF + d0), ate: A(U0, LF + d0), dentro: LAT(LF + d0), fora: LAT(LF + d1), ...mais },
  { de: A(-OF - d0, O1), ate: A(-OF - d0, -O1), dentro: FUN(OF + d0), fora: FUN(OF + d1), ...maisO },
  { de: A(U0, -LF - d0), ate: A(U1, -LF - d0), dentro: LAT(LF + d0), fora: LAT(LF + d1), ...mais }];
const CHAPA = '#dcd6c9', BRANCO = '#eef0ee', CONC = '#b9b7b0', PAINEL = '#e3e4e1', VIDRO = '#39454b';
/* (as fotos do drone, dono, 15/11/2026) o lance de baixo do fundo oeste NÃO tem cadeira: é degrau pintado de verde, com as escadas pretas */
const ESC_TERRA = '#8f7263', DEGRAU_VERDE = { cor: '#2f9163', cor2: '#2a865b', padrao: 'mosaico', mistura: 0.15, semCadeiras: true, corEspelho: '#236e48',
  corredor: 22, corEscada: '#26282a' };
const seq = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * (i + 0.5) / n);
/* OS TRÊS LADOS numa conta só: `L(x, d)` leva o x ao longo da beira e a distância d do campo pro quadro (norte, sul, oeste) */
const LADOS = [
  { x0: U0, x1: U1, L: (x, d) => [x, LF + d], g: 0, vao: true }, { x0: U0, x1: U1, L: (x, d) => [x, -LF - d], g: 180, vao: true }, { x0: -O1, x1: O1, L: (x, d) => [-OF - d, x], g: 90, vao: false }];
const cx = (l, x, d, w, prof, h, y, cor, mais) => { const [u, v] = l.L(x, d); return l.g === 90 ? { u, v, w: prof, d: w, h, y, cor, ...mais } : { u, v, w, d: prof, h, y, cor, ...mais }; };
const pt = (l, x0, x1, d0, d1) => [l.L(x0, d0), l.L(x1, d0), l.L(x1, d1), l.L(x0, d1)];
/* O NÍVEL DE CIMA: a frente, o fundo, as duas alturas e as fileiras; `alto(f)` é a altura do degrau na fração f */
const SD = 14.4, SF = 28.8, SH0 = 14.4, SH1 = 22.2, SN = 11, alto = k => SH0 + (SH1 - SH0) * (k + 0.5) / SN;
const HR = 28.4, TR0 = 7.6, TR1 = 12, PROF = 30;
/* a barra fina de um ponto a outro do plano em pé que corre ao longo do lado, `d` metros pra fora da beira */
const barraL = (l, d, x0, h0, x1, h1, e, cor) => { const p = l.L(x0, d), q = l.L(x0 + 1, d), L = Math.hypot(x1 - x0, h1 - h0) || 1, nx = -(h1 - h0) / L * e / 2, nh = (x1 - x0) / L * e / 2; return { de: p, ate: q, esp: e, cor, perfil: [[nx, h0 + nh], [x1 - x0 + nx, h1 + nh], [x1 - x0 - nx, h1 - nh], [-nx, h0 - nh]] }; };
/* A TRELIÇA EM ARCO por cima do telhado: os dois planos, o banzo de baixo reto e o de cima em arco */
const ARCO = l => { const a = l.x0, b = l.x1 + (l.vao ? 2.4 : 0), n = l.vao ? 20 : 13, x = i => a + (b - a) * i / n, topo = i => HR + 1.6 + (l.vao ? 5.4 : 3.6) * Math.sin(Math.PI * Math.min(1, Math.max(0, i / n))) ** 0.8, out = [];
  for (const d of [TR0, TR1]) for (let i = 0; i < n; i++) { out.push(barraL(l, d, x(i), HR + 0.7, x(i + 1), HR + 0.7, 0.4, BRANCO), barraL(l, d, x(i), topo(i), x(i + 1), topo(i + 1), 0.42, BRANCO), i % 2 ? barraL(l, d, x(i), HR + 0.7, x(i + 1), topo(i + 1), 0.24, BRANCO) : barraL(l, d, x(i), topo(i), x(i + 1), HR + 0.7, 0.24, BRANCO)); }
  return out; };
const TRAVA = l => { const a = l.x0, b = l.x1 + (l.vao ? 2.4 : 0), n = l.vao ? 20 : 13; return Array.from({ length: n + 1 }, (_, i) => { const x = a + (b - a) * i / n, h = HR + 1.6 + (l.vao ? 5.4 : 3.6) * Math.sin(Math.PI * i / n) ** 0.8; return cx(l, x, (TR0 + TR1) / 2, 0.25, TR1 - TR0, 0.25, h - 0.12, BRANCO); }); };
/* as tesouras por baixo do telhado, com a passarela dos refletores */
const TESOURA = l => seq(l.x0, l.x1, l.vao ? 10 : 6).flatMap(x => { const p = l.L(x, 0), q = l.L(x, 1), t = (a, ha, b, hb) => ({ de: p, ate: q, esp: 0.2, cor: '#c9ccc9', perfil: [[a, ha], [b, hb], [b, hb + 0.2], [a, ha + 0.2]] }); return [t(0.4, HR + 0.2, 12, HR - 3), t(12, HR - 3, 28, HR - 1.6), t(6, HR - 1.3, 9, HR), t(9, HR - 2.2, 12, HR), t(16, HR - 2.7, 20, HR - 0.4)]; });
/* AS ESCADAS do nível de cima: em zigue-zague, cada degrau com o painel branco em trapézio e o corrimão em cima */
const ESCADAS = l => (l.vao ? [0.12, 0.38, 0.62, 0.88] : [0.2, 0.5, 0.8]).flatMap((fx, j) => Array.from({ length: SN }, (_, k) => { const s = j % 2 ? -1 : 1, x = l.x0 + (l.x1 - l.x0) * fx + s * (k < 4 ? 5 - k * 2.6 : (k - 4) * 1.5 - 2.4), d = SD + (SF - SD) * k / SN + 0.05, h = alto(k), p = l.L(x, d), q = l.L(x + 1, d);
  return [{ de: p, ate: q, esp: 0.08, cor: '#d3d8d9', perfil: [[-1.2, h], [1.2, h], [0.6, h + 1.15], [-0.6, h + 1.15]] }, { de: p, ate: q, esp: 0.1, cor: '#b9bfbf', perfil: [[-1.7, h + 0.9], [-0.7, h + 2], [0.7, h + 2], [1.7, h + 0.9], [1.7, h + 0.8], [0.66, h + 1.91], [-0.66, h + 1.91], [-1.7, h + 0.8]] }]; }).flat());
const ESCUDO = [[-1.9, 2.5], [0, 2.9], [1.9, 2.5], [2, 0.4], [1.3, -1.6], [0, -2.9], [-1.3, -1.6], [-2, 0.4]];
/* A FACHADA de uma lateral: a grade de concreto com os painéis brancos, as portas de enrolar e as placas verdes dos portões */
const placa = (l, x, w, h, y, texto, cor, corTexto, d = 1) => { const [u, v] = l.L(x, PROF + d); return { u, v, w: 0.15, d: w, h, y, giro: l.g === 180 ? -90 : 90, cor, texto, textoFace: true, corTexto, textoAltura: 0.84, textoLargura: 0.96 }; };
const FACHADA = (l, portas) => { const B0 = -90, out = [cx(l, (U0 + U1) / 2, PROF + 0.1, U1 - U0, 0.5, 27.4, 0, PAINEL)];
  for (const y of [4.6, 9.4, 14.2, 19, 23.8, 26.8]) out.push(cx(l, (B0 + U1) / 2, PROF + 0.45, U1 - B0, 0.4, 0.7, y, CONC)); for (let i = 0; i <= 20; i++) out.push(cx(l, B0 + (U1 - B0) * i / 20, PROF + 0.5, 0.9, 0.5, 27.4, 0, CONC));
  seq(B0, U1, 20).forEach(x => out.push(cx(l, x, PROF + 0.4, 6.2, 0.2, 0.8, 11.2, '#8a8e8f'), cx(l, x, PROF + 0.4, 6.2, 0.2, 0.5, 3.6, '#c3c5c2')));
  for (const [x, texto] of portas) out.push(cx(l, x, PROF + 0.7, 6.4, 0.2, 4, 0, '#a7acad'), ...[0.8, 1.6, 2.4, 3.2].map(y => cx(l, x, PROF + 0.82, 6.4, 0.06, 0.12, y, '#8b9192')), placa(l, x, 6.6, 0.9, 4.1, texto, '#1f5a3f', '#eef1ec', 0.9));
  return out; };
/* OS PANOS DE TELA, primeiro os da Ismênia e depois os da Pitangui (os bicos acima do telhado, pelo satélite): cada um é [os dois pontos de baixo], [os dois de cima], em [x, altura], e a distância da parede */
const TELAS = [[[-57, 5], [-47, 13], [-42.6, 8.6], [-36, 9], [-36, 28.6], [-58.4, 28.2], 1.3], [[-42.6, 9], [-12.2, 8.6], [-16.3, 31.4], [-38, 29.6], 2.1], [[-14, 7.6], [9.4, 6.4], [5, 30.8], [-18, 29], 1.6], [[7, 4.6], [24.6, 4.2], [26, 28.8], [3, 28.8], 1.2], [[21, 15.8], [45, 17.8], [46, 28.8], [26, 31.2], 1.7], [[43, 18.6], [64.4, 20.4], [64.6, 28.6], [47, 31.6], 1.3]];
const TELAS_P = [[[-58, 4.6], [-44, 4.4], [-42.8, 30.8], [-58.4, 28.4], 1.3], [[-47, 4.2], [-21, 4.6], [-24, 28.8], [-45, 28.8], 1.7], [[-27.6, 8.8], [12.4, 9], [7.4, 29.2], [-23.4, 31.6], 2.1], [[9, 8.6], [20, 13], [30.4, 14.2], [31, 28.6], [7.6, 28.4], 1.4], [[27.6, 15.8], [46, 17.8], [45, 28.8], [30, 31.2], 1.8], [[43.4, 18.6], [64.4, 20.4], [64.6, 31.2], [46, 28.8], 1.3]];
const TELA_L = (l, telas, ex) => { const p = (d, perfil, cor, e = 0.08) => ({ de: l.L(0, PROF + d), ate: l.L(1, PROF + d), esp: e, cor, perfil }), out = [];
  telas.forEach((t, i) => { const d = t[t.length - 1], P = t.slice(0, -1), n = P.length; const corta = P.map(([x, h]) => [x, Math.min(h, 28.4)]); out.push(p(d, corta, ['#b0b5b6', '#bcc0c0', '#b5b9ba'][i % 3]));
    for (let k = 0; k < n; k++) { const [x0, h0] = P[k], [x1, h1] = P[(k + 1) % n]; out.push(barraL(l, PROF + d + 0.1, x0, h0, x1 + (x0 === x1 ? 0.01 : 0), h1, 0.26, '#e6e9e8')); }
    /* os montantes: na frente da parede quase somem; acima do telhado são o que se vê da tela */
    const xs = P.map(q => q[0]), a = Math.min(...xs), b = Math.max(...xs), corte = (x, alto) => { const hs = []; for (let k = 0; k < n; k++) { const [x0, h0] = P[k], [x1, h1] = P[(k + 1) % n]; if ((x0 <= x) !== (x1 <= x)) hs.push(h0 + (h1 - h0) * (x - x0) / (x1 - x0)); } return hs.length ? (alto ? Math.max(...hs) : Math.min(...hs)) : null; };
    for (let x = a + 1.2; x < b; x += 2.4) { const h0 = corte(x, false), h1 = corte(x, true); if (h0 != null && h1 - h0 > 0.5) out.push(p(d + 0.08, [[x - 0.06, h0], [x + 0.06, h0], [x + 0.06, h1], [x - 0.06, h1]], '#969c9d')); }
    for (let h = 29; h < 31.6; h += 0.7) { const m = seq(a, b, 60).filter(x => (corte(x, true) || 0) > h); if (m.length > 1) out.push(p(d + 0.06, [[m[0], h], [m[m.length - 1], h], [m[m.length - 1], h + 0.05], [m[0], h + 0.05]], '#a9aeaf')); } });
  /* os cobogós que aparecem através da tela, em duas fileiras */
  for (const x of seq(-34, 22, 14)) for (const k of [-1, 0, 1]) out.push(p(2.25, [[x + k * 1.1 - 0.42, 12.6], [x + k * 1.1 + 0.42, 12.6], [x + k * 1.1 + 0.42, 14], [x + k * 1.1 - 0.42, 14]], '#94999a'));
  /* o escudo, com as estrelas e a fita */
  const E = (k, cor, d) => p(d, ESCUDO.map(([x, y]) => [ex + x * k, 20 + y * k]), cor, 0.2); out.push(E(1.62, '#2f7d5b', 2.6), E(1.46, '#eef1ec', 2.75), E(1.24, '#3f8f6b', 2.9), p(3, [[ex - 1.6, 21.6], [ex + 1.6, 21.6], [ex + 1.6, 21], [ex - 1.6, 21]], '#eef1ec', 0.2), p(3, [[-1.7, 18], [-0.4, 22.8], [0.4, 22.8], [1.7, 18], [0.8, 18], [0, 21.4], [-0.8, 18]].map(([x, h]) => [ex + x, h]), '#eef1ec', 0.2), p(2.8, [[-3.4, 15.4], [3.4, 15.4], [2.4, 14], [0, 13.4], [-2.4, 14]].map(([x, h]) => [ex + x, h]), '#2f7d5b', 0.2), ...[ex - 2, ex, ex + 2].map((x, i) => p(2.8, Array.from({ length: 10 }, (_, q) => { const g = Math.PI / 2 + q * Math.PI / 5, m = q % 2 ? 0.4 : 0.95; return [x + m * Math.cos(g), 25.4 + (i === 1 ? 0.5 : 0) + m * Math.sin(g)]; }), i === 1 ? '#c8563a' : '#d9a53a', 0.2)));
  return out; };
/* A TENDA de três picos por cima do prédio do clube: a beira em arco, baixa nas pontas, e os três cones na linha do meio */
const PICOS = [13, -4, -21], TENDA_U = 77.4, TENDA = (() => { const ni = 48, nj = 18, V0 = 25, V1 = -35;
  return Array.from({ length: ni + 1 }, (_, i) => { const s = i / ni, v = V0 + (V1 - V0) * s, sn = Math.sin(Math.PI * s), meia = 5 + 9.6 * sn ** 0.45, beira = 3.6 + 7.2 * sn ** 0.8;
    return Array.from({ length: nj + 1 }, (_, j) => { const t = j / nj * 2 - 1, u = TENDA_U + t * meia, h = beira + 1.8 * sn * (1 - Math.abs(t) ** 1.5) + PICOS.reduce((x, c) => x + 7.4 * Math.exp(-Math.hypot((v - c) * 0.95, u - TENDA_U) / 3), 0); return [u, v, h]; }); }); })();
/* A PONTA ABERTA de cada lateral: os painéis brancos em escada por baixo dos lances e o pilar alto da treliça */
const PONTA = l => { const p = l.L(U1 + 0.3, 0), q = l.L(U1 + 0.3, 1), f = (perfil, cor, e) => ({ de: p, ate: q, esp: e, cor, perfil }); return [f([[1, 0], [30, 0], [30, 27], [29.4, 27], [28.8, 21.8], [15, 13.6], [15, 7.6], [1, 1.2]], PAINEL, 0.4), ...[8, 15, 22, 29.4].map(x => f([[x, 0], [x + 0.8, 0], [x + 0.8, Math.min(27, x < 16 ? 0.7 + x * 0.5 : 13.6 + (x - 15) * 0.56)], [x, Math.min(27, x < 16 ? 0.4 + x * 0.5 : 13.2 + (x - 15) * 0.56)]], CONC, 0.7)), ...[[4.6, 9], [9.6, 15], [14.6, 17], [19.6, 25.6]].map(([y, x]) => f([[x, y], [30, y], [30, y + 0.7], [x, y + 0.7]], CONC, 0.7))]; };

export default {
  id: 'estadio-independencia', alambrado: false, muro: false, nome: 'Independência', clubes: ['america-mg'], norte: 98.5, vazado: 0.14, folga: 26,
  chao: { cor: '#8b857b' },
  campo: { corMargem: '#4f9353' },
  corMureta: '#a5a69f',
  /* o espelho de cada degrau no verde do encosto (de frente, nas fotos, as fileiras são verdes, não de concreto) */
  corEspelho: '#2a7a47',
  aneis: [
    /* a beira do campo, ao pé das três arquibancadas (atrás das placas de publicidade): é por aqui que se passa de uma
       arquibancada pra outra por dentro, contornando as torres dos cantos */
    { dentro: { a: 54.5, b: 39, r: 0.5 }, fora: { a: OF, b: LF, r: 0.5 }, reto: true, h: [0.2, 0.2], fileiras: 2, corredorFrente: 0,
      trechos: [{ de: A(54.5, 39), ate: A(54.5, -39) + 360, tipo: 'passagem', cor: '#8d9a83' }] },
    /* O NÍVEL DE BAIXO, sem boca, e o corredor atrás dele, por onde se entra */
    { dentro: LAT(LF), fora: LAT(LF + 13.4), reto: true, h: [1.2, 7.8], fileiras: 16, vomitorios: false, trechos: NIVEL(0, 13.4, { ...CADEIRA, corredor: 11.2, corEscada: ESC_TERRA, corEspelhoEscada: '#7d6357', larguraEscada: 1.6 }, DEGRAU_VERDE) },
    { dentro: LAT(LF + 13.4), fora: LAT(LF + 17), reto: true, h: [8.4, 8.4], fileiras: 2, corredorFrente: 0, trechos: NIVEL(13.4, 17, { tipo: 'passagem', alt: 8.4, cor: '#c9c7bf' }) },
    /* O NÍVEL DO MEIO: cinco fileiras em blocos curtos e, atrás, o corredor escuro dos bares */
    { dentro: LAT(LF + 13.8), fora: LAT(LF + 17.4), reto: true, h: [10.4, 12.4], fileiras: 5, corredorFrente: 0.4, vomitorios: false, frenteDe: 9.8, muretaAlt: 0.9, fundoLaje: { esp: 0.5, cor: '#8f8e87' },
      trechos: NIVEL(13.8, 17.4, { ...CADEIRA, corredor: 6.6, corEscada: '#b5b3ab', larguraEscada: 1.1, corMureta: '#c3c5c0', paredeAtras: true, parapeito: 2.4, corFachada: '#3d4544', paredeDe: 12.4 }) },
    /* O NÍVEL DE CIMA, alto e íngreme, com as bocas a um quarto da altura */
    { dentro: LAT(LF + SD), fora: LAT(LF + SF), reto: true, h: [SH0, SH1], fileiras: SN, passoFileira: (SF - SD) / SN, corredorFrente: 0.6, frenteDe: SH0 - 0.8, muretaAlt: 0.3, fundoLaje: { esp: 0.7, cor: '#8f8e87' },
      trechos: NIVEL(SD, SF, { ...CADEIRA, cor: '#2f7d4c', cor2: '#3b8c59', corDegrau: '#a3a49d', corredor: 0, vomitorios: { f: 0.2, em: [0.12, 0.38, 0.62, 0.88], larg: 4.4, fundo: 3, cor: '#23282b', corParapeito: '#b5b7b2' }, corMureta: '#c3c5c0', paredeAtras: true, parapeito: 0.3, corFachada: '#c9cbc6', paredeDe: SH1 - 0.4 }, { ...CADEIRA, cor: '#2f7d4c', cor2: '#3b8c59', corDegrau: '#a3a49d', corredor: 0, vomitorios: { f: 0.2, em: [0.2, 0.5, 0.8], larg: 4.4, fundo: 3, cor: '#23282b', corParapeito: '#b5b7b2' }, corMureta: '#c3c5c0', paredeAtras: true, parapeito: 0.3, corFachada: '#c9cbc6', paredeDe: SH1 - 0.4 }) },
    /* o corredor do alto, atrás do último degrau */
    { dentro: LAT(LF + SF), fora: { a: OF + 30, b: LF + 30, r: 0.5 }, reto: true, trechos: NIVEL(SF, 29.8, { tipo: 'passagem', alt: SH1, cor: '#c9c7bf' }) }
  ],
  /* O TELHADO das três arquibancadas: a chapa clara de trás, a beira translúcida da frente e a passarela dos refletores (sem sombra nas
     vistas de conferência: debaixo dele, as cadeiras verdes iluminadas, como nas fotos do dono) */
  telhados: LADOS.flatMap(l => { const a = l.x0 - (l.vao ? 0 : 0), b = l.x1 + (l.vao ? 0.6 : 0); return [{ y: HR, h: 0.4, cor: CHAPA, sombra: false, pontos: pt(l, a, b, 8, PROF + 0.6) }, { y: HR + 0.05, h: 0.2, cor: '#e9e2cf', sombra: false, pontos: pt(l, a, b, -0.8, 8) }]; }),
  fachada: { cor: PAINEL },
  lonas: [{ malha: TENDA, cor: '#d8cfbd', cor2: '#d1c7b4' }],
  laminas: [...LADOS.flatMap(l => [...ARCO(l), ...TESOURA(l)]), ...PONTA(LADOS[0]), ...PONTA(LADOS[1]), ...LADOS.flatMap(ESCADAS), ...TELA_L(LADOS[0], TELAS_P, 15.6), ...TELA_L(LADOS[1], TELAS, -45),
    /* o escudo de pé do prédio do clube e o coelho do letreiro */
    { de: [66.2, -24.6], ate: [66.2, -23.6], esp: 0.3, cor: '#f1f2ee', perfil: [[-0.9, 3.7], [0.7, 3.7], [0.8, 4.3], [0.4, 4.7], [0.9, 5], [0.7, 5.6], [0.2, 5.5], [-0.5, 5.9], [-0.1, 5.2], [-0.7, 5.3], [-0.2, 4.8], [-0.7, 4.4]] },
    { de: [66, 20], ate: [66, 21], esp: 0.5, cor: '#e9ece8', perfil: ESCUDO.map(([x, y]) => [x * 1.15, y * 1.15 + 6.6]) }, { de: [65.9, 20], ate: [65.9, 21], esp: 0.6, cor: '#2f7d55', perfil: ESCUDO.map(([x, y]) => [x * 0.95, y * 0.95 + 6.6]) }, { de: [65.8, 20], ate: [65.8, 21], esp: 0.7, cor: '#e9ece8', perfil: ESCUDO.map(([x, y]) => [x * 0.7, y * 0.7 + 6.6]) }],
  blocos: [
    ...LADOS.flatMap(TRAVA), ...FACHADA(LADOS[0], [[0, 'PORTÃO 3'], [45, 'PORTÃO 4']]), ...FACHADA(LADOS[1], [[-40, 'PORTÃO 2'], [-10, 'PORTÃO 1'], [47, 'PORTÃO 8']]),
    placa(LADOS[0], -8, 30, 3, 21.6, 'América Futebol Clube', '#bcc0c0', '#2f7d5b', 2.5), placa(LADOS[0], -8, 34, 3.4, 17.4, 'ARENA INDEPENDÊNCIA', '#bcc0c0', '#2f7d5b', 2.5), placa(LADOS[1], -22, 30, 3, 21.6, 'América Futebol Clube', '#bcc0c0', '#2f7d5b', 2.5), placa(LADOS[1], -22, 34, 3.4, 17.4, 'ARENA INDEPENDÊNCIA', '#bcc0c0', '#2f7d5b', 2.5),
    /* o "América Futebol Clube" escrito nas duas laterais do telhado */
    ...[1, -1].map(s => ({ u: 4, v: s * (LF + 20), w: 44, d: 5, h: 0.12, y: HR + 0.42, cor: CHAPA, texto: 'América Futebol Clube', corTexto: '#9fa8a2', textoLargura: 0.94, textoAltura: 0.62, giro: s > 0 ? 0 : 180, cobertura: true })),
    /* a passarela e os refletores na beira da frente, por baixo */
    ...LADOS.flatMap(l => [cx(l, (l.x0 + l.x1) / 2, 11.6, l.x1 - l.x0, 0.9, 0.2, HR - 3.4, '#b9bcb8', { cobertura: true }), ...seq(l.x0 + 6, l.x1 - 6, l.vao ? 34 : 16).map(x => cx(l, x, 11, 0.8, 0.4, 0.7, HR - 2.9, '#f0f2ee', { cobertura: true }))]),
    /* OS FERROS do nível de cima: o guarda-corpo em cada fileira (dois tubos e os montantes) */
    ...LADOS.flatMap(l => Array.from({ length: SN }, (_, k) => { const d = SD + (SF - SD) * k / SN + 0.12, h = alto(k), c = '#c4c8c6', n = Math.round((l.x1 - l.x0) / 1.9); return [cx(l, (l.x0 + l.x1) / 2, d, l.x1 - l.x0, 0.07, 0.08, h + 1.05, c), cx(l, (l.x0 + l.x1) / 2, d, l.x1 - l.x0, 0.05, 0.05, h + 0.6, c), ...Array.from({ length: n + 1 }, (_, i) => cx(l, l.x0 + (l.x1 - l.x0) * i / n, d, 0.07, 0.07, 1.1, h, c))]; }).flat()),
    /* as vigas de concreto que aparecem embaixo da beira dele, e os pilares do corredor de trás dos bares */
    ...LADOS.flatMap(l => seq(l.x0, l.x1, l.vao ? 16 : 10).flatMap(x => [cx(l, x, SD + 1.2, 0.8, 3.6, 1.1, SH0 - 1.7, '#c6c3b6'), cx(l, x, 17.7, 0.7, 0.7, 3, 10.6, '#b5b2a6'), cx(l, x, 13.6, 0.7, 1.6, 0.8, 9.3, '#bdbab0')])),
    /* a parede do fundo dele, de painel claro entre os pilares, até o telhado */
    ...LADOS.flatMap(l => [cx(l, (l.x0 + l.x1) / 2, SF + 0.9, l.x1 - l.x0, 0.2, HR - SH1 - 1.6, SH1, '#b3b5af'), ...seq(l.x0, l.x1, l.vao ? 20 : 13).map(x => cx(l, x, SF + 0.6, 0.8, 0.5, HR - SH1 - 1, SH1, '#8d8f89'))]),
    /* os pilares altos da ponta aberta, que seguram a treliça */
    ...[1, -1].map(s => ({ u: U1 + 2.2, v: s * (LF + 9.8), w: 4, d: 7.4, h: HR + 1, cor: '#a7a69e' })),
    /* OS BLOCOS dos dois cantos do oeste, com as caixas d'água, e a torre de vidro escuro na quina virada pro campo */
    ...[1, -1].flatMap(s => [{ u: -74.6, v: s * 55.4, w: 31.4, d: 31, h: 29.4, cor: '#c5c4bc' }, { u: -74.6, v: s * 55.4, w: 30, d: 29.6, h: 0.3, y: 29.4, cor: '#857c70' }, ...[[-74.6, s * 70.6, 31.4, 0.8], [-74.6, s * 40.2, 31.4, 0.8], [-90, s * 55.4, 0.8, 31], [-59.2, s * 55.4, 0.8, 31]].map(([u, v, w, d]) => ({ u, v, w, d, h: 1.6, y: 29.4, cor: '#dcdcd6' })), ...[43, 47, 51].map(v => ({ u: -73, v: s * v, w: 3.2, d: 3.2, h: 3, y: 29.6, redondo: true, cor: '#f1f1ec' })),
      { u: -57.4, v: s * 39, w: 7.4, d: 7.4, h: 8, giro: 45, cor: '#dfe0db' }, { u: -57.4, v: s * 39, w: 7, d: 7, h: 20.4, y: 8, giro: 45, cor: VIDRO }, ...[8, 12.8, 17.8, 22.8, 27.6].map(y => ({ u: -57.4, v: s * 39, w: 7.5, d: 7.5, h: 0.7, y, giro: 45, cor: '#6f7a7e' })), ...[2.6, 5.4, 12, 18.8, 25.4].map(y => ({ u: -59, v: s * 47, w: 0.4, d: 8, h: 0.4, y, cor: CONC })) ]),
    /* o fundo oeste por fora: a parede lisa, com os contrafortes */
    { u: -OF - PROF - 0.2, v: 0, w: 0.5, d: 2 * O1, h: 27, cor: '#c9c8c1' }, ...seq(-O1, O1, 11).map(v => ({ u: -OF - PROF - 0.6, v, w: 0.6, d: 0.8, h: 27, cor: '#aeada5' })),
    /* o fundo leste, aberto: o prédio baixo do clube, branco embaixo e verde-escuro em cima, com o AMÉRICA-MG e o DECACAMPEÃO virados pro campo, a
       porta de vidro no meio e o telão em cima dela */
    { u: 77, v: -4, w: 20.6, d: 41.6, h: 6, cor: '#857b70' }, { u: 66.8, v: -4, w: 0.5, d: 41.6, h: 3.2, cor: '#e6e8e3' }, { u: 66.7, v: -4, w: 0.6, d: 41.6, h: 2.9, y: 3.2, cor: '#1f3b2d' },
    ...[14, 11.4, 8.8, 6.2, -15, -17.6, -20.2, -22.8].flatMap(v => [{ u: 66.5, v, w: 0.2, d: 1.1, h: 1.1, y: 1.9, cor: '#3f4a4b' }, { u: 66.5, v: v - 1.3, w: 0.2, d: 0.12, h: 3.2, cor: '#b9beb9' }]), { u: 66.45, v: -4.4, w: 0.3, d: 15, h: 3.1, cor: '#5c6b68' }, ...[-11.6, -8, -4.4, -0.8, 2.8].map(v => ({ u: 66.3, v, w: 0.3, d: 0.4, h: 3.2, cor: '#e6e8e3' })),
    { u: 66.3, v: 9, w: 0.3, d: 13, h: 1.9, y: 3.7, cor: '#1f3b2d', texto: 'AMÉRICA-MG', corTexto: '#f1f2ee', textoFace: true, giro: 180, textoLargura: 0.84, textoAltura: 0.66 },
    { u: 66.3, v: -16.6, w: 0.3, d: 13, h: 1.9, y: 3.7, cor: '#1f3b2d', texto: 'DECACAMPEÃO', corTexto: '#f1f2ee', textoFace: true, giro: 180, textoLargura: 0.9, textoAltura: 0.6 },
    { u: 67.6, v: -4, w: 1, d: 12, h: 4.8, y: 6.3, cor: '#1c1d20' }, { u: 67.05, v: -4, w: 0.1, d: 11.4, h: 4.3, y: 6.55, cor: '#26303a' }, ...[-9, 1].map(v => ({ u: 68.4, v, w: 0.4, d: 0.4, h: 5, y: 6, cor: '#8b9092' })),
    /* os mastros dos picos, os pés inclinados da beira e a grade do terraço */
    ...PICOS.map(v => ({ u: TENDA_U, v, w: 0.4, d: 0.4, h: Math.max(...TENDA.flat().filter(q => Math.abs(q[1] - v) < 1.4).map(q => q[2])) - 5.2, y: 6, redondo: true, cor: '#d9dcd8' })), ...[21, 14, -22, -31].flatMap(v => [64.6, 90].map(u => ({ u: u + (u < 70 ? 1.4 : -1.4), v, w: 0.28, d: 0.28, h: 6.4, redondo: true, cor: '#d9dcd8' }))), { u: 67.2, v: -4, w: 0.1, d: 41, h: 0.1, y: 7.1, cor: '#8d9490' }, ...seq(-24, 16, 20).map(v => ({ u: 67.2, v, w: 0.1, d: 0.1, h: 1.1, y: 6, cor: '#8d9490' })),
    /* o muro branco com a grade, atrás do gol, e o muro da rua */
    { u: 60.4, v: 0, w: 0.4, d: 78, h: 1.1, cor: '#c5c6c0' }, ...seq(-39, 39, 26).map(v => ({ u: 60.4, v, w: 0.12, d: 0.12, h: 2.6, y: 1.1, cor: '#8d9490' })), { u: 60.4, v: 0, w: 0.1, d: 78, h: 0.1, y: 3.6, cor: '#8d9490' }, { u: 88, v: 70.4, w: 44, d: 0.5, h: 4, cor: '#dfe0da' },
    /* os bancos de reserva, ao pé da lateral sul (os retângulos brancos do satélite) */
    ...[[-38, 4], [-22, 15.6], [0, 9.6], [23, 15.6], [38.4, 3.6]].map(([u, w]) => ({ u, v: -37.8, w, d: 1.8, h: 2, cor: '#dfe4e1' }))
  ],
  /* a câmera de uma das fotos do dono: do canto do gol leste, olhando o fundo oeste */
  vista: [-30, 4, 10, 70, 6, 2],
  entorno: [
    /* em cima (norte): a Rua Pitangui e as casas; embaixo (sul): a Rua Ismênia Tunes e as casas */
    { tipo: 'rua', de: [-140, 82.4], ate: [140, 81.4], larg: 10 }, { tipo: 'casas', u: 0, v: 99, nu: 16, nv: 1, passo: 15 },
    { tipo: 'arvores', pts: Array.from({ length: 15 }, (_, i) => [-54 + i * 8, -74.8, 2.2]) }, { tipo: 'rua', de: [-134, -83], ate: [158, -81.5], larg: 8 }, { tipo: 'casas', u: -10, v: -100, nu: 15, nv: 1, passo: 15 },
    /* à direita (leste): o pátio de cima, a barreira de grama, o estacionamento de baixo e a Rua Marcionila Montijo; à esquerda (oeste), as
       casas da Rua Alexandre Tourinho */
    { tipo: 'piso', pts: [[68, 68], [106, 68], [106, 4], [90, -34], [84, -38], [68, -38]], padrao: 'liso', cor: '#a39b8e' }, { tipo: 'piso', pts: [[106, 4], [112, 2], [96, -38], [74, -46], [74, -40], [88, -36]], padrao: 'liso', cor: '#6a7f49' }, { tipo: 'piso', pts: [[112, 0], [122, -6], [118, -70], [74, -70], [74, -47], [97, -39]], padrao: 'liso', cor: '#a0907c' },
    { tipo: 'estacionamento', u: 86, v: 42, w: 30, d: 40, cheio: 0.35, cor: '#a39b8e' }, { tipo: 'estacionamento', u: 100, v: -58, w: 34, d: 18, cheio: 0.35, cor: '#a0907c' }, { tipo: 'arvores', pts: [[97, -26, 4], [92, -34, 4], [100, -18, 3]] },
    { tipo: 'rua', de: [161, 81], ate: [156, -82], larg: 8 }, { tipo: 'casas', u: -112, v: 0, nu: 1, nv: 9, passo: 15 }, { tipo: 'casas', u: 134, v: 20, nu: 2, nv: 5, passo: 14 }
  ],
  /* (escolhas minhas, sem mapa de setores) a Seita Verde no lance de baixo do fundo oeste (o Setor Minas); a visitante na ponta
     leste do lance de baixo da lateral sul (o portão 8, na Rua Ismênia Tunes); os outros bondes da casa nas duas laterais */
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha no satélite): a casa 1, o portão 6; a casa 2, o portão 3, na Pitangui; a visitante, o portão 8, na Ismênia Tunes (os mesmos portões da cena de fora). Pra sessão dos arredores */
  entradas: { rumo: 98.5, pontos: [{ k: 'entrada', de: 'america-mg', u: -89.2, v: 0 }, { k: 'entrada', de: 'america-mg', u: 0, v: 75.4 }, { k: 'entrada', de: 'visitante', u: 47, v: -70.6 }] },
  jogo: { mandante1: [168, 192], mandante2: [80, 100], mandante3: [228, 248], visitante: [296, 318], tunelMandante: 180, tunelVisitante: 307, folgaPM: 4,
          fracao: { mandante1: 0.25, mandante2: 0.2, mandante3: 0.2, visitante1: 0.22, visitante2: 0.26, visitante3: 0.18 },
          torcidas: { seita_verde: 'mandante1' } },
  /* OS ARREDORES DE VERDADE (dono, 16/11/2026: "Refaça o independência pra testarmos. O limite é dois quarteirões ao redor do
     estádio. Entrada do estádio bem feita com os corredores que dão acesso exatamente aos setores das respectivas
     organizadas"). As ruas são as do OpenStreetMap; as casas, as do jogo 3D antigo; o resto, à mão, pelo satélite.
     OS PORTÕES (Lance!, 2024): 1 e 2 na Rua Ismênia (Vip e Especial Ismênia), 3 e 4 na Rua Pitangui (Especial e Vip
     Pitangui), 5 e 6 na Rua de Serviço (Cadeira e Especial Minas) e o 8 na Rua Ismênia Tunes (a visitante). A fonte dá a rua
     e o setor de cada um, NÃO o lugar na fachada: pus cada portão na frente do setor a que ele serve.
     A RUA DE SERVIÇO é a viela de dentro do muro, atrás do fundo oeste: é por ela que a Seita Verde chega ao Setor Minas
     (entra pela ponta da Rua Pitangui; a ponta da Rua Ismênia Tunes, do lado da visitante, fica fechada).
     O TAMANHO E QUEM VEM DE ONDE (dono, 16/11/2026, com o contorno desenhado por cima da primeira versão: "Pode ser uma cena
     só desse tamanho, com a rua córrego da mata sendo o ponto de spawn do visitante, e a rua genoveva de Souza ser o ponto
     de spawn do mandante"): a cena vai da Rua Alexandre Tourinho à Marcionila Montijo e da Genoveva de Souza à Ismênia
     Tunes, mais o trecho da Córrego da Mata; fora do contorno a cidade continua desenhada, escurecida, e não se pisa.
     Os três bondes da casa nascem na Genoveva de Souza (o da Seita Verde vai pro portão 6, o segundo pro 3, o terceiro
     dá a volta pela Alexandre Tourinho até o portão 2); os dois da visitante nascem na Córrego da Mata e vão pro portão 8.
     O cordão corta a Rua Ismênia Tunes entre o portão 2 e o 8. */
  arredores: {
    /* (`soFora`: aqui não se briga dentro; a briga da arquibancada abre na rua) */
    osm: OSM, quadro: { u: 178, v: 177, cu: 22, cv: 5 }, vazado: 0.62, semente: 11, soFora: true,
    /* o contorno do dono, passado pro quadro da ficha */
    limite: [[-98, 168], [8, 177], [171, 175], [181, 163], [181, 114], [198, 74], [196, 6], [188, -55], [174, -93], [106, -93], [85, -141], [79, -163], [26, -169], [23, -157], [54, -100],
             [-140, -101], [-151, -92], [-152, -18], [-142, 92], [-91, 98], [-81, 108], [-84, 136], [-91, 157]],
    pisos: [
      /* os dois estacionamentos do lado leste (o contorno é do mapa) e o calçadão da fachada sul */
      ...OSM.areas.filter(a => a.tipo === 'amenity=parking').map(a => ({ pts: a.pts, cor: '#9c9a94' })),
      { pts: [[-93, -75.5], [110, -75.5], [110, -68.2], [-93, -68.2]], cor: '#b3afa4' },
      /* (o corpo do estádio e o prédio do clube não são chão) */
      { pts: [[-85.4, -68.4], [76, -68.4], [76, 74.3], [-85.4, 74.3]], tira: true }, { pts: [[66, -34], [92, -34], [92, 15], [66, 15]], tira: true },
      /* a Rua de Serviço, da ponta da Rua Pitangui até depois do portão 5 */
      { pts: [[-89.2, 74.4], [-89.2, -40]], larg: 7.6, cor: '#bdb9ae', y: 0.08 }
    ],
    portoes: [
      { n: 6, nome: 'PORTÃO 6 · MINAS', u: -89.2, v: 0, dir: [1, 0], larg: 7 },
      { n: 5, nome: 'PORTÃO 5 · MINAS', u: -89.2, v: -30, dir: [1, 0], larg: 7 },
      { n: 3, nome: 'PORTÃO 3 · PITANGUI', u: 0, v: 75.4, dir: [0, -1] },
      { n: 4, nome: 'PORTÃO 4 · PITANGUI', u: 45, v: 75.4, dir: [0, -1] },
      { n: 2, nome: 'PORTÃO 2 · ISMÊNIA', u: -40, v: -70.6, dir: [0, 1] },
      { n: 1, nome: 'PORTÃO 1 · ISMÊNIA', u: -10, v: -70.6, dir: [0, 1] },
      { n: 8, nome: 'PORTÃO 8 · VISITANTE', u: 47, v: -70.6, dir: [0, 1], cor: '#7a2f2f' }
    ],
    bondes: { mandante1: { de: [-60, 136], portao: 6 }, mandante2: { de: [20, 136], portao: 3 }, mandante3: { de: [110, 136], portao: 2 },
              visitante1: { de: [52, -152], portao: 8 }, visitante2: { de: [64, -126], portao: 8 }, visitante3: { de: [44, -160], portao: 8 } },
    /* o cordão: na Rua Ismênia Tunes, entre o portão 2 e o 8, e no estacionamento do lado leste */
    grades: [{ de: [12, -68.5], ate: [12, -89.3] }, { de: [76.2, -55], ate: [123, -55] }],
    /* o gradil de fila na frente de cada portão: o corredor de 14 m e a chicana, com 7 m de vão */
    filas: [
      { pts: [[40, -68.6], [40, -78.2]] }, { pts: [[54, -68.6], [54, -78.2]] }, { pts: [[40, -78.2], [47, -78.2]] },
      { pts: [[-47, -68.6], [-47, -78.2]] }, { pts: [[-33, -68.6], [-33, -78.2]] }, { pts: [[-33, -78.2], [-40, -78.2]] },
      { pts: [[-7, 74.6], [-7, 80.6]] }, { pts: [[7, 74.6], [7, 80.6]] }, { pts: [[-7, 80.6], [0, 80.6]] }
    ],
    pm: [[7, -82], [17, -82], [12, -72], [86, -59], [108, -59], [0, 84], [-89.2, 79], [-56, -82], [64, -82], [150, -86], [-134, -86], [84, -90]],
    /* os muros: o do fundo dos lotes da Rua Alexandre Tourinho (a Rua de Serviço corre entre ele e o estádio) e o que fecha
       a viela depois do portão 6 */
    muros: [{ pts: [[-93.2, -75.3], [-93.2, 74]], h: 3 }, { pts: [[-93.2, -44], [-85.4, -44]], h: 3 }, { pts: [[-93.2, -75.3], [-85.4, -75.3]], h: 3 }],
    predios: { 'Edifício Seattle': { h: 46, cor: '#d9d5c9', corTeto: '#b9b6ad' }, 'Edifício Portland': { h: 46, cor: '#cfd3cf', corTeto: '#b9b6ad' } },
    entorno: [
      /* à mão, pelo satélite: os carros dos dois estacionamentos, as árvores da divisa leste, a quadra e a piscina do clube
         do quarteirão do sudoeste */
      { tipo: 'estacionamento', u: 102.7, v: 41, w: 18, d: 52, cheio: 0.18 }, { tipo: 'estacionamento', u: 101.7, v: -43, w: 22, d: 20, cheio: 0.18 },
      { tipo: 'arvores', u: 118.7, v: -25, w: 5, d: 44, n: 6 }, { tipo: 'arvores', u: 177.7, v: -43, w: 22, d: 30, n: 6 },
      { tipo: 'quadra', u: -114.3, v: -127, w: 26, d: 28, cor: '#b5553f' }, { tipo: 'piscina', u: -116.3, v: -155, w: 10, d: 18 }
    ],
    /* de cima do sudoeste, olhando a Rua Ismênia Tunes e os portões 2 e 8 */
    vista: [-60, 95, -210, 5, 0, -70]
  }
};
