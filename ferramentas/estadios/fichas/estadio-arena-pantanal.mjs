/* ARENA PANTANAL (Cuiabá) — pelo satélite e pelas imagens que o dono mandou
   no meio do levantamento (16/11/2026): fotos de dentro e de fora, duas
   aéreas, o corte do projeto, o esquema das arquibancadas removíveis e o
   MAPA DE SETORES do clube. O campo corre de sul a norte; no quadro o OESTE
   fica em cima e o NORTE à direita, igual ao mapa de setores. Estádio
   retangular de QUATRO arquibancadas soltas, com os cantos abertos:
   · Cada arquibancada tem TRÊS lances de cadeira azul em mosaico: o de
     baixo, descoberto; o DO MEIO, curto, na frente dos camarotes de vidro
     (dono, 16/11/2026: "tem lances de arquibancada no meio que correspondem
     a um camarote. aplique isso também"; na primeira versão eu tinha feito
     só a faixa de vidro, sem cadeira); e o de cima, debaixo da cobertura,
     por cima do segundo andar de camarotes. As bocas têm moldura branca.
   · EM CIMA (oeste) e EMBAIXO (leste), as duas LATERAIS compridas; os
     bancos de reserva ficam ao pé da do oeste.
   · À ESQUERDA (sul) e À DIREITA (norte), as duas de trás do gol, mais
     estreitas, encaixadas entre as pontas das laterais (as "removíveis" do
     projeto).
   · Cada uma tem a sua COBERTURA plana branca, com a VIGA-CAIXÃO branca por
     cima da beira de dentro, apoiada em dois PILARES brancos grandes; em
     cada canto ficam dois pilares lado a lado, e em dois cantos o telão
     entre eles.
   · POR FORA, a FACHADA de tela dourada, em painéis, alta ao longo das
     quatro arquibancadas e mais baixa nos quatro cantos curvos; a grade do
     terreno e a pista vermelha de caminhada em volta.
   Refeita em 26/12/2026, com o satélite de 8 px/m e as fotos da lista (o alto aparece no satélite 0,41 m pra esquerda e 0,14 pra cima por metro):
   · AS BOCAS do lance de baixo são valas que cortam a metade de trás dele, com a escadinha até o gramado;
   · A COBERTURA é a laje branca de trás, a VIGA-CAIXÃO de chapa com os braços de ferro em cima e, na frente dela, o balanço de treliça
     espacial com a telha cinza translúcida; os pilares são grossos, de painel cinza;
   · A FACHADA é de tela dourada clara, em panos grandes de emenda escura, dobrada no meio da altura e deitada pra dentro. Em cada canto ela vira uma faixa
     baixa, solta do chão, em cima de escoras escuras inclinadas; a faixa sobe até a tela alta da arquibancada seguinte, e essa acaba no outro
     canto num CORTE seco, com a armação escura à mostra: os quatro lados giram como um cata-vento.
   OS SETORES (mapa do clube): Oeste, Leste, Sul e Norte, cada um com
   Inferior e Superior; o visitante fica no NORTE SUPERIOR. Reportagens
   dizem que a torcida da casa ocupa o Leste e o Sul.
   O QUE É ESTIMADO: as alturas (tiradas do corte do projeto, sem cota), o
   comprimento das laterais e a posição exata dos pilares (o satélite mostra
   as coberturas deslocadas pela altura), em quais dois cantos fica o telão.
   AS TORCIDAS: a visitante atrás do gol do norte (mapa do clube); a Raça
   Cuiabana atrás do gol do sul (escolha minha, entre o Sul e o Leste). */
const RAD = Math.PI / 180;
const A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
/* cada arquibancada com o seu contorno (retângulo de canto vivo): `b` é a beira de uma lateral, `a` a de um fundo */
const LAT = b => ({ a: 112, b, r: 0.5 }), FUN = a => ({ a, b: 84, r: 0.5 });
const AZ = '#2c62b8', AZ2 = '#7ea9df', BR = '#ecece8', VIDRO = '#3a4651', OURO = '#cdc193', OURO2 = '#c1b587';
const BOCA = { larg: 3.4, fundo: 4.4, cor: '#1c2530', corParapeito: '#f0f0ec' };
const CAD = (mais) => ({ cor: AZ, cor2: AZ2, padrao: 'mosaico', mistura: 0.42, corEscada: '#d9dbd8', corFachada: '#b9bcba', parapeito: 1.2, ...mais });
/* os três lances: o de baixo e o de cima com uma boca por bloco, o do meio sem boca (`bloco`: a largura de um bloco) */
const BAIXO = (bloco, mais) => CAD({ corredor: bloco, larguraEscada: 1.5, vomitorios: { ...BOCA, larg: 4.4, fundo: 7.4, cor: '#7d817f', f: 0.52, cada: 1 }, ...mais }), MEIO = bloco => CAD({ corredor: bloco, vomitorios: false }),
  CIMA = bloco => CAD({ corredor: bloco, paredeAtras: true, vomitorios: { ...BOCA, f: 0.3, cada: 1 } });
/* os pontos de um retângulo de canto redondo (a fachada, a grade e a pista de fora) */
const PTS = (a, b, r, cu = 0, cv = 0, n = 10) => [[a - r, b - r, 0], [-(a - r), b - r, 90], [-(a - r), -(b - r), 180], [a - r, -(b - r), 270]].flatMap(([x, y, a0]) =>
  Array.from({ length: n + 1 }, (_, k) => { const t = (a0 + 90 * k / n) * RAD; return [cu + x + r * Math.cos(t), cv + y + r * Math.sin(t)]; }));
/* uma faixa em pé (muro, grade, fachada) ou deitada (pista) por uma linha fechada de pontos; `canto(i)` diz se o trecho é de canto */
const FAIXA = (pts, n, fn) => pts.map((a, i) => { const b = pts[(i + 1) % pts.length], du = b[0] - a[0], dv = b[1] - a[1], o = fn(i % (n + 1) !== n, i);
  return { u: (a[0] + b[0]) / 2, v: (a[1] + b[1]) / 2, w: Math.hypot(du, dv) + 0.5, giro: Math.atan2(dv, du) / RAD, ...o }; });
const seq = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * (i + 0.5) / n);
/* a COBERTURA de uma arquibancada: `c` é onde começa o balanço da frente, `v0` e `v1` as beiras da viga-caixão, `f` o fim da laje, `m` a meia largura */
const LADOS = [[true, 1], [true, -1], [false, 1], [false, -1]].map(([lat, s]) => ({ lat, s, ...(lat ? { c: 47, v0: 58.4, v1: 64.6, f: 100.5, m: 74.5, px: 74.4, y: 38 } : { c: 67, v0: 77.5, v1: 86, f: 122, m: 54, px: 52, y: 37 }), L: (x, d) => lat ? [x, s * d] : [s * d, x] }));
const cx = (l, x, d, w, prof, h, y, cor, mais) => { const [u, v] = l.L(x, d); return l.lat ? { u, v, w, d: prof, h, y, cor, ...mais } : { u, v, w: prof, d: w, h, y, cor, ...mais }; };
const pt = (l, x, d0, d1) => [l.L(-x, d0), l.L(x, d0), l.L(x, d1), l.L(-x, d1)];
const CHAPA = '#cdd1d1', TELHA = '#ece8df', FERRO = '#b9b6a4', cob = { cobertura: true };
const TETO = l => [
  cx(l, 0, (l.v0 + l.v1) / 2, 2 * l.px + 5.2, l.v1 - l.v0, 5, l.y - 0.4, CHAPA, cob), cx(l, 0, (l.v0 + l.v1) / 2, 2 * l.px + 5.4, l.v1 - l.v0 + 0.3, 0.3, l.y + 4.6, TELHA, cob),
  /* as juntas dos painéis e os braços de ferro em cima da viga */
  ...seq(-l.px, l.px, l.lat ? 12 : 9).flatMap(x => [cx(l, x, (l.v0 + l.v1) / 2, 0.2, l.v1 - l.v0 + 0.2, 5, l.y - 0.4, '#aab0b1', cob), cx(l, x, (l.v0 + l.v1) / 2 + 0.6, 0.18, l.v1 - l.v0 + 1.6, 0.18, l.y + 6.1, '#8b9091', cob), cx(l, x, l.v1 + 0.6, 0.18, 0.18, 1.8, l.y + 4.4, '#8b9091', cob)]),
  /* os dois pilares de painel */
  ...[-1, 1].flatMap(s => [cx(l, s * l.px, (l.v0 + l.v1) / 2, 5.2, l.v1 - l.v0, l.y, 0, CHAPA), ...[4, 13, 22, 31].map(y => cx(l, s * l.px, (l.v0 + l.v1) / 2, 5.35, l.v1 - l.v0 + 0.15, 0.18, y, '#9aa1a3'))]),
  /* o balanço da frente: os banzos ao comprido e a passarela dos refletores */
  ...[[l.c + 0.6, l.y + 0.6], [l.c + 4.4, l.y + 0.8], [l.c + 8.2, l.y + 1], [l.c + 2.8, l.y - 1.8], [l.c + 6.6, l.y - 2.6]].map(([d, y]) => cx(l, 0, d, 2 * l.m - 2, 0.22, 0.22, y, FERRO, cob)), cx(l, 0, l.v0 - 1, 2 * l.m - 6, 1.4, 0.25, l.y - 4.4, '#c9ccc9', cob), ...seq(-l.m + 6, l.m - 6, l.lat ? 26 : 18).map(x => cx(l, x, l.v0 - 1.9, 0.9, 0.4, 0.8, l.y - 3.9, '#f0f1ec', cob))];
const TETO_LAJE = l => [
  { pontos: pt(l, l.m, l.v1, l.f), y: l.y - 0.9, h: 0.7, cor: TELHA, inclina: { de: l.L(0, l.f), ate: l.L(0, l.v1), dh: 1.4 } }, { pontos: pt(l, l.m - 0.4, l.v1, l.f - 0.6), y: l.y - 1.05, h: 0.1, cor: '#d8d5cb', sombra: false, inclina: { de: l.L(0, l.f), ate: l.L(0, l.v1), dh: 1.4 } },
  { pontos: pt(l, l.m - 1, l.c, l.v0), y: l.y + 1, h: 0.14, cor: '#93a19c', inclina: { de: l.L(0, l.c), ate: l.L(0, l.v0), dh: 0.5 } }];
/* a treliça do balanço em corte, uma a cada 3,6 m, e a cunha branca das duas pontas da laje */
const TETO_TRELICA = l => { const barra = (x, a, ha, b, hb, e = 0.14, cor = FERRO) => ({ de: l.L(x, l.c), ate: l.L(x, l.c + 1), esp: e, cor, perfil: [[a, ha - e / 2], [b, hb - e / 2], [b, hb + e / 2], [a, ha + e / 2]] }), y = l.y;
  return [...seq(-l.m + 1, l.m - 1, l.lat ? 40 : 29).flatMap(x => [barra(x, 0.6, y + 0.7, 11.2, y + 1.2), barra(x, 0.6, y + 0.7, 2.8, y - 1.7), barra(x, 2.8, y - 1.7, 4.4, y + 0.9), barra(x, 4.4, y + 0.9, 6.6, y - 2.5), barra(x, 6.6, y - 2.5, 8.2, y + 1), barra(x, 8.2, y + 1, 11, y - 3.4), barra(x, 2.8, y - 1.7, 11, y - 3.4)]),
    ...[-l.m, l.m].map(x => ({ de: l.L(x, l.v1), ate: l.L(x, l.v1 + 1), esp: 0.3, cor: '#dcd9cf', perfil: [[0, y + 1], [l.f - l.v1, y - 0.4], [l.f - l.v1, y - 1.2], [l.f - l.v1 - 6, y - 2.6], [0, y - 3.4]] }))]; };

/* A FACHADA: o caminho em volta (pontos com a normal pra fora), medido em metros a partir do começo de cada lado */
const CAMINHO = (() => { const a = 125, b = 103.4, r = 46, passo = 2.6, out = [], reta = (p, q, n, k) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.round(L / passo); for (let i = 0; i < m; i++) out.push({ p: [p[0] + (q[0] - p[0]) * i / m, p[1] + (q[1] - p[1]) * i / m], n, lado: k, s: L * i / m, L }); },
    arco = (c, g0, k) => { const L = r * Math.PI / 2, m = Math.round(L / passo); for (let i = 0; i < m; i++) { const g = (g0 + 90 * i / m) * RAD, n = [Math.cos(g), Math.sin(g)]; out.push({ p: [c[0] + r * n[0], c[1] + r * n[1]], n, canto: k, s: L * i / m, L }); } };
  reta([a, -(b - r)], [a, b - r], [1, 0], 0); arco([a - r, b - r], 0, 0); reta([a - r, b], [-(a - r), b], [0, 1], 1); arco([-(a - r), b - r], 90, 1); reta([-a, b - r], [-a, -(b - r)], [-1, 0], 2); arco([-(a - r), -(b - r)], 180, 2); reta([-(a - r), -b], [a - r, -b], [0, -1], 3); arco([a - r, -(b - r)], 270, 3); return out; })();
/* o perfil da tela em cada ponto: [pra fora, altura] de baixo, da dobra e de cima; a faixa baixa do canto, a rampa de 30 m e a tela alta */
const mistura = (x, y, f) => x + (y - x) * f, BAIXA = [[-1.4, 7.6], [0.2, 11.4], [-2, 16.6]], ALTA = [[-2.6, 1.6], [1, 10.4], [-5.6, 27.4]];
const PERFIL = w => BAIXA.map(([d, h], i) => [mistura(d, ALTA[i][0], w), mistura(h, ALTA[i][1], w)]);
const fora = (q, d, h) => [q.p[0] + q.n[0] * d, q.p[1] + q.n[1] * d, h], suave = x => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };
/* (cada lado: o canto anterior, em faixa baixa, a subida e a tela alta, que passa uns 9 m da quina e acaba no corte) */
/* (os panos: uns 13 m de tela dourada clara, quase iguais entre si, com a emenda escura no meio — as duas fotos do dono de 28/12/2026; antes eram ripas marrons) */
const TONS = ['#cfc08f', '#c8b987', '#d4c698', '#cbbd8c'], EMENDA = 5, N = CAMINHO.length, noCam = i => CAMINHO[((i % N) + N) % N];
const PANOS = [0, 1, 2, 3].map(k => { const c0 = CAMINHO.findIndex(q => q.canto === (k + 3) % 4), l0 = CAMINHO.findIndex(q => q.lado === k), nc = CAMINHO.filter(q => q.canto === (k + 3) % 4).length, nl = CAMINHO.filter(q => q.lado === k).length;
  return Array.from({ length: nc + nl + 4 }, (_, i) => { const q = noCam(c0 + i), w = suave((i - nc + 3) * 2.6 / 30); return { q, w }; }); });
const cinta = (pano, y0, y1, d, cor, so) => ({ cor, malha: pano.filter(so || (() => true)).map(({ q, w }) => { const [[d0, h0], [d1, h1]] = PERFIL(w), dd = y => y < h0 ? d0 - (h0 - y) * 0.32 : mistura(d0, d1, Math.min(1, (y - h0) / (h1 - h0))); return [fora(q, dd(y0) + d, y0), fora(q, dd(y1) + d, y1)]; }) });
const LONAS = PANOS.flatMap((pano, k) => [
  ...pano.map((x, i) => [x, i]).filter(([, i]) => i && i % EMENDA === 0).map(([{ q, w }]) => { const t = [-q.n[1], q.n[0]]; return { cor: '#3d3a33', malha: [-0.16, 0.16].map(s => PERFIL(w).map(([d, h]) => { const [x, y, z] = fora(q, d + 0.12, h); return [x + t[0] * s, y + t[1] * s, z]; })) }; }),
  { cor: (i, j) => TONS[(Math.floor(i / EMENDA) * 3 + k + j) % 4], malha: pano.map(({ q, w }) => PERFIL(w).map(([d, h]) => fora(q, d, h))) },
  /* o tubo da beira de cima e o de baixo, e as travessas escuras debaixo da faixa */
  ...[0, 2].map(e => ({ cor: '#33332f', malha: pano.map(({ q, w }) => { const [d, h] = PERFIL(w)[e]; return [fora(q, d + 0.1, h - 0.2), fora(q, d + 0.1, h + 0.25)]; }) })),
  ...[1.4, 3, 4.6, 6.2].map(y => cinta(pano, y, y + 0.3, -0.3, '#2f302d', x => x.w < 0.75)),
  /* a telha ondulada do passeio de dentro dos cantos */
  { cor: '#8e938f', cor2: '#a5aaa5', malha: pano.filter(x => x.w < 0.1).map(({ q }) => [fora(q, -13, 11.4), fora(q, -20, 10.2)]) }]);
/* as escoras inclinadas e a armação do corte */
const ESCORAS = PANOS.flatMap(pano => [...pano.filter((_, i) => i % 2 === 0).flatMap(({ q, w }) => { const [[d0, h0]] = PERFIL(w); if (h0 < 2.6) return []; const p = [q.p[0], q.p[1]], ate = [q.p[0] + q.n[0], q.p[1] + q.n[1]]; return [{ de: p, ate, esp: 0.4, cor: '#2b2c2a', perfil: [[d0 - h0 * 0.32 - 0.5, 0], [d0 - h0 * 0.32 + 0.3, 0], [d0 + 0.2, h0], [d0 - 0.6, h0]] }, { de: p, ate, esp: 0.25, cor: '#3a3b38', perfil: [[-9, 0], [-8.6, 0], [-2, 15.8], [-2.4, 15.8]] }]; }),
  (() => { const { q } = pano[pano.length - 1], p = [q.p[0], q.p[1]], ate = [q.p[0] + q.n[0], q.p[1] + q.n[1]], b = (x0, h0, x1, h1, e = 0.35) => { const L = Math.hypot(x1 - x0, h1 - h0), nx = -(h1 - h0) / L * e / 2, nh = (x1 - x0) / L * e / 2; return { de: p, ate, esp: 0.5, cor: '#2b2c2a', perfil: [[x0 + nx, h0 + nh], [x1 + nx, h1 + nh], [x1 - nx, h1 - nh], [x0 - nx, h0 - nh]] }; };
    const beira = y => y < 10.4 ? mistura(-2.6, 1, (y - 1.6) / 8.8) : mistura(1, -5.6, (y - 10.4) / 17); return [b(-9.4, 0, -9.4, 26.6), b(-2.8, 0, 0.8, 10.4), b(0.8, 10.4, -5.8, 27.2), ...[2, 5, 8, 11, 14, 17, 20, 23].flatMap((y, i) => [b(-9.4, y, beira(y), y, 0.3), i % 2 ? b(-9.4, y, beira(y + 3), y + 3, 0.22) : b(-9.4, y + 3, beira(y), y, 0.22)]), b(-9.4, 26.6, -5.8, 27.2)]; })()].flat());
const PISTA = PTS(149, 128, 70);
/* os dez portões do mapa do clube: A e B no oeste, C, D e E no sul, F e G no leste, H, I e J no norte */
const PORTOES = [['A', 'OESTE', 38, 105, 0, -1], ['B', 'OESTE', -38, 105, 0, -1], ['C', 'SUL', -126, 35, 1, 0], ['D', 'SUL', -126, 0, 1, 0], ['E', 'SUL', -126, -35, 1, 0],
  ['F', 'LESTE', -38, -105, 0, 1], ['G', 'LESTE', 38, -105, 0, 1], ['H', 'NORTE', 126, 35, -1, 0], ['I', 'NORTE', 126, 0, -1, 0], ['J', 'NORTE', 126, -35, -1, 0]]
  .map(([n, lado, u, v, du, dv]) => ({ n, nome: 'PORTÃO ' + n + ' · ' + lado, u, v, dir: [du, dv], larg: 9, cor: lado === 'NORTE' ? '#7a2f2f' : '#1f5a9a' }));

export default {
  id: 'estadio-arena-pantanal', nome: 'Arena Pantanal', clubes: ['cuiaba'], norte: 9.9, vazado: 0.3, folga: 30,
  /* NÃO SE BRIGA DENTRO (dono, 16/11/2026: "o setor superior da arena pantanal não deve dar acesso ao setor inferior [...] é
     impossível brigar na arquibancada, só nos arredores, porque um setor não se conecta ao outro"): cada lance tem a sua
     entrada por baixo, pelas bocas, e as quatro arquibancadas são soltas. A briga do dia de jogo abre nos arredores. */
  soFora: true,
  chao: { cor: '#c9b697' },
  campo: { corMargem: '#4c9a4b' },
  corMureta: '#e9ecee',
  alambrado: false,
  aneis: [
    /* a faixa ao pé das quatro arquibancadas: é por ela que se passa de uma à outra */
    { dentro: { a: 55.5, b: 42.5, r: 0.5 }, fora: { a: 58, b: 45, r: 0.5 }, reto: true, h: [0.15, 0.15], corredorFrente: 0, trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#9aa39a' }] },
    /* OS TAMANHOS SEGUEM O MAPA DE ASSENTOS (dono, 16/11/2026: "refaça o mapa do estádio pro tamanho de cada setor ficar
       condizente a isso"): o lance de baixo é mais curto que o de cima; as laterais têm 6 blocos por lance e as de trás do
       gol têm 5; o lance de cima abre pra trás (o `fora` mais largo que o `dentro`). Na primeira versão os lances de uma
       mesma arquibancada tinham todos o mesmo comprimento. */
    /* NORTE (à direita) e SUL (à esquerda): o lance de baixo das duas de trás do gol: cinco blocos, três de 24 m e dois curtos nas pontas */
    { dentro: FUN(58), fora: FUN(76), reto: true, h: [1.5, 8.6], corredorFrente: 1.2, corMureta: '#2f6d4d',
      trechos: [1, -1].map(s => ({ ...BAIXO(0, { escadasEm: [36.3, 12.1, -12.1, -36.3].map(v => A(s * 58, v)) }), vomitorios: { ...BOCA, larg: 4.4, fundo: 7.4, cor: '#7d817f', f: 0.52, angulos: [36.3, 12.1, -12.1, -36.3].map(v => A(s * 58, v)) }, ...(s > 0 ? { de: A(58, -43.4) - 360, ate: A(58, 43.4) } : { de: A(-58, 43.4), ate: A(-58, -43.4) }) })) },
    /* o lance DO MEIO delas: meia dúzia de fileiras na frente dos camarotes, em cima da faixa branca de anúncios */
    { dentro: FUN(76), fora: FUN(82), reto: true, h: [9.9, 12.5], corredorFrente: 0.8, corMureta: '#e9ecee',
      trechos: [{ ...MEIO(15.2), de: A(76, -38) - 360, ate: A(76, 38) }, { ...MEIO(15.2), de: A(-76, 38), ate: A(-76, -38) }] },
    /* o lance de cima delas, por cima do vidro dos camarotes: mais largo que o de baixo e abrindo pra trás (5 blocos) */
    { dentro: FUN(82), fora: { a: 106, b: 84 * 49.5 / 46, r: 0.5 }, reto: true, h: [15.2, 28.2], corredorFrente: 1.6, corMureta: VIDRO,
      trechos: [{ ...CIMA(18.4), de: A(82, -46) - 360, ate: A(82, 46) }, { ...CIMA(18.4), de: A(-82, 46), ate: A(-82, -46) }] },
    /* OESTE (em cima) e LESTE (embaixo): o lance de baixo das duas laterais, pouco mais que o comprimento do campo (6 blocos) */
    { dentro: LAT(45), fora: LAT(63), reto: true, h: [1.5, 8.5], corredorFrente: 1.2, corMureta: '#2f6d4d',
      trechos: [{ ...BAIXO(20), de: A(60, 45), ate: A(-60, 45) }, { ...BAIXO(20), de: A(-60, -45), ate: A(60, -45) }] },
    /* o lance DO MEIO delas, na frente dos camarotes */
    { dentro: LAT(63), fora: LAT(70), reto: true, h: [9.8, 12.8], corredorFrente: 0.8, corMureta: '#e9ecee',
      trechos: [{ ...MEIO(20.6), de: A(62, 63), ate: A(-62, 63) }, { ...MEIO(20.6), de: A(-62, -63), ate: A(62, -63) }] },
    /* o lance de cima delas: bem mais comprido que o de baixo e abrindo pra trás (6 blocos) */
    { dentro: LAT(70), fora: { a: 112 * 71.5 / 67, b: 95, r: 0.5 }, reto: true, h: [15.6, 29.6], corredorFrente: 1.6, corMureta: VIDRO,
      trechos: [{ ...CIMA(22.3), de: A(67, 70), ate: A(-67, 70) }, { ...CIMA(22.3), de: A(-67, -70), ate: A(67, -70) }] }
  ],
  fachada: { cor: '#b9bcba' },
  blocos: [
    /* as quatro COBERTURAS, com as vigas brancas e os oito pilares */
    ...LADOS.flatMap(TETO),
    /* os dois telões, atravessados entre os pilares de dois cantos */
    ...[1, -1].flatMap(s => [{ u: s * 77.4, v: s * 57, w: 1, d: 9, h: 5.6, y: 12.6, giro: 45, cor: '#14171b' }, ...[14, 17].map(y => ({ u: s * 77.8, v: s * 57.4, w: 0.3, d: 12, h: 0.3, y, giro: 45, cor: '#8b9091' }))]),
    /* os dois bancos de reserva, ao pé da lateral do oeste */
    { u: -16, v: 42.6, w: 11, d: 1.8, h: 1.9, cor: '#eef0ee' }, { u: 16, v: 42.6, w: 11, d: 1.8, h: 1.9, cor: '#eef0ee' },
    /* a cerca verde-escura do terreno, por dentro da pista */
    ...FAIXA(PTS(138, 117, 60), 10, () => ({ d: 0.1, h: 0.12, y: 2, cor: '#3b4a40' })), ...PTS(138, 117, 60, 0, 0, 24).map(([u, v]) => ({ u, v, w: 0.16, d: 0.16, h: 2.2, cor: '#3b4a40' })),
    /* a pista vermelha de caminhada, por fora */
    ...FAIXA(PISTA, 10, () => ({ d: 4.5, h: 0.08, cor: '#b0655c' }))
  ],
  telhados: LADOS.flatMap(TETO_LAJE),
  lonas: LONAS,
  laminas: [...LADOS.flatMap(TETO_TRELICA).map(x => ({ ...x, cobertura: true })), ...ESCORAS],
  /* a câmera de uma das aéreas do dono: do alto, pelo canto, olhando o estádio de fora */
  vista: [-190, 120, -190, 0, 8, 0],
  entorno: [
    /* as árvores dos quatro cantos abertos, por dentro da fachada, e os gramados de fora; os remendos amarelos da esplanada */
    ...[[[-150, -60], [-128, -60], [-120, -100], [-90, -116], [-60, -116], [-60, -126], [-110, -126], [-146, -96]], [[-146, 60], [-130, 60], [-122, 96], [-100, 112], [-108, 122], [-140, 100]], [[-20, -108], [60, -108], [60, -116], [-20, -116]]].map(pts => ({ tipo: 'piso', pts, padrao: 'liso', cor: '#cdb36f' })),
    { tipo: 'arvores', u: 92, v: 80, w: 14, d: 14, n: 3 }, { tipo: 'arvores', u: 92, v: -80, w: 14, d: 14, n: 3 }, { tipo: 'arvores', u: -92, v: 80, w: 14, d: 14, n: 2 }, { tipo: 'arvores', u: -92, v: -80, w: 14, d: 14, n: 2 },
    { tipo: 'grama', u: -165, v: 120, w: 40, d: 60, cor: '#6b9a55' }, { tipo: 'grama', u: 150, v: 150, w: 70, d: 24, cor: '#6b9a55' }, { tipo: 'grama', u: -70, v: -152, w: 120, d: 26, cor: '#6b9a55' }
  ],
  /* OS ARREDORES (dono, 16/11/2026: "essa cena de arredores vai deixar de existir, a lógica que falei de existirem arredores
     desenhados no mapa do estádio serve exatamente pra isso"; e depois: "deve haver uma estrutura de polícia com efetivo
     policial e grades [...] e o jogo deve ter 9 quarteirões com o quarteirão do estádio estando no meio"): os arredores
     padrão (arredores_padrao.mjs), com o que é da Arena: o sólido é a fachada; o quarteirão é largo, com a esplanada e a
     pista de caminhada dentro; os portões são os dez do mapa do clube, e a visitante entra pelo I, do norte. A primeira
     versão, feita à mão, tinha só quatro ruas em volta e a grade do terreno; a grade saiu: o gradil do quarteirão faz o
     papel dela. */
  arredoresPadrao: { solido: PTS(125, 104, 49), corCalcadao: '#c9b697', portoes: PORTOES, entradaDe: { mandante1: 'D', mandante2: 'F', mandante3: 'B', visitante: 'I' },
    entorno: [{ tipo: 'arvores', u: 92, v: 80, w: 14, d: 14, n: 3 }, { tipo: 'arvores', u: 92, v: -80, w: 14, d: 14, n: 3 }, { tipo: 'arvores', u: -92, v: 80, w: 14, d: 14, n: 2 }, { tipo: 'arvores', u: -92, v: -80, w: 14, d: 14, n: 2 }] },
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha no satélite): a casa 1, a esplanada de trás do gol da esquerda; a casa 2, a de baixo; a visitante, a de trás do gol da direita. Pra sessão dos arredores */
  entradas: { rumo: 9.9, centro: [-15.6040649, -56.1222989], meioDoCampo: [11.4, -67], pontos: [{ k: 'entrada', de: 'cuiaba', u: -124, v: 0 }, { k: 'entrada', de: 'cuiaba', u: 0, v: -108 }, { k: 'entrada', de: 'visitante', u: 124, v: 0 }] },
  jogo: { mandante1: [162, 198], mandante2: [240, 300], mandante3: [60, 120], visitante: [-20, 20], tunelMandante: 180, tunelVisitante: 0, folgaPM: 3,
          fracao: { mandante1: 0.6, mandante2: 0.5, mandante3: 0.5, visitante1: 0.6, visitante2: 0.6, visitante3: 0.5 },
          torcidas: { raca_cuiabana: 'mandante1' } }
};
