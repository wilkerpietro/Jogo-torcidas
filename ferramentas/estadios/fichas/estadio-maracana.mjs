/* =========================================================
   MARACANÃ (Flamengo e Fluminense) — REFEITO PELO SATÉLITE, PELO MAPA E PELAS 7 FOTOS DO DONO (23/12/2026)
   (dono: "Depois de finalizar o PV inicie o Maracanã", com sete fotos: a aérea do lado do Bellini, a colunata do acesso
   com o letreiro, a estátua do Bellini e quatro de dentro)

   A primeira versão (14/11/2026) era de memória, pelas fotos de dentro: uma elipse só pra tudo, a cobertura em 72 gomos
   iguais, os pilares a cada 6° e duas rampas em diagonal que não existem. Agora:

   · O SATÉLITE de 12 cm (zoom 20), alinhado pelas linhas do gramado (o meio do campo cai em −0,25, 0,4 do quadro):
     a beira do anel de baixo é quase um retângulo de cantos redondos — reta nas laterais a 47,8 m do meio, a 74,6 m atrás
     dos gols (uma superelipse de expoente 3,3, medida grau a grau onde o gramado acaba); a lona da cobertura é uma elipse
     de 152,2 × 129,6 m por fora (com a faixa de 3,2 m de placas solares, azul-escura) e 81,6 × 61,9 m na boca; os mastros
     que levantam a lona formam o anel a 29% da boca; e as 60 COLUNAS não são iguais pelo ângulo do centro — são iguais
     pelo comprimento da elipse (15,5 m uma da outra), com o meio de cada ponta e de cada lateral num vão. Os gomos da
     cobertura, as nervuras, as treliças de baixo, as escadas do lance de cima e as colunas da fachada saem todos desses 60
     ângulos. (A cobertura aparece no satélite deslocada uns 5 m pelo ângulo da foto — a paralaxe da altura —, descontada.)
   · O MAPA (OpenStreetMap, © colaboradores do OpenStreetMap, ODbL) tem o complexo inteiro desenhado: as duas RAMPAS
     compridas (a A, pro lado da UERJ, e a D, pro lado do Bellini), cada uma com dois tabuleiros a uns 19 m (a sombra no
     satélite tem a mesma largura de ponta a ponta: o tabuleiro é reto, não sobe) até o LEQUE do acesso no fim; as quatro
     rampas curvas de 10 m nos cantos (B, C, E, F) com os acessos retos que sobem da praça; o prédio de vidro do oeste; as
     docas do leste; e o Maracanãzinho (o Ginásio Gilberto Cardoso, 30 m), um círculo de 116 m. A estátua do Bellini fica
     na praça redonda depois do leque do acesso D, a 281 m do meio do campo (fora da cena de dentro; vai nos arredores).
   · AS FOTOS: a colunata e o letreiro "ESTÁDIO MÁRIO FILHO" das fotos de chão são o PÓRTICO do leque de cada acesso (as
     grades "A" são do acesso A): colunas redondas do chão à laje, a viga do letreiro a uns 6 m, as grades embaixo, os
     postes em cima e os degraus na frente. De dentro: o lance de baixo (amarelo na frente, azul atrás), o corredor, a faixa
     escura dos camarotes debaixo da fáscia do lance de cima, o lance de cima (azul e branco), os quatro telões pendurados
     nos cantos da boca (as fotos de trás do gol mostram dois de cada lado, sempre perto dos escanteios), a treliça grande
     da boca com as luzes e as treliças radiais por baixo da lona.
   · AS FOTOS DE DENTRO DO DONO (23/12/2026: IMG_3806, o mapa dos setores; IMG_3807 e IMG_3808, tiradas do lado dos bancos),
     pras arquibancadas: no lance de baixo, 22 escadas iguais pelo comprimento da beira, cada uma subindo do muro do gramado
     até a CAIXA de concreto da boca nas 4 últimas fileiras (a boca escura, a verga clara e a laje por cima), com a escadinha
     branca encostada no muro, do lado do gramado; nas pontas a escada sai do centro e nas laterais em esquadro com o muro (as
     duas se encontram na quina, onde o esquadro passa pelo centro). Os dois PORTÕES do gramado da lateral leste (a vala até o
     campo com a porta dupla escura debaixo da laje). Nas laterais, os CAMAROTES debaixo da fáscia do lance de cima: a fila de
     salas de uns 4,4 m, com as duas fileiras azuis na frente do vidro escuro e as divisórias brancas. No lance de cima, as
     bocas em caixa no meio dos blocos, entre as escadas das colunas, e a faixa das seis últimas fileiras com as escadas no
     meio dos vãos. As cores das cadeiras de cada parte, como nas fotos.
   ========================================================= */
const RAD = Math.PI / 180;
const E = (a, b) => ({ a, b, forma: 'elipse' });
/* a superelipse |u/a|^n + |v/b|^n = 1, em raios de meio em meio grau */
const SUPER = (a, b, n) => ({ forma: 'raios', a, b, raios: Array.from({ length: 720 }, (_, i) => { const t = i * 0.5 * RAD, c = Math.abs(Math.cos(t)), s = Math.abs(Math.sin(t));
  return 1 / Math.pow(Math.pow(c / a, n) + Math.pow(s / b, n), 1 / n); }) });
const AM = '#efc12f', AZ = '#4a8fd0', AZ2 = '#3b7cc0', BR = '#e4e2da';
const CONCRETO = '#d6d1c4', CREME = '#e7e0cf', SOLAR = '#46546a';
/* AS 60 COLUNAS: o ângulo de cada uma na elipse da beira da lona (o parâmetro t, medido no satélite), passado pro ângulo
   do centro, que é o que o gerador usa */
const T_COL = [3.4, 10.0, 16.5, 22.8, 29.2, 35.3, 41.4, 47.2, 53.3, 58.9, 64.5, 70.2, 75.8, 81.4, 86.9, 92.4, 98.0, 103.6, 109.2, 114.9, 120.8, 126.5,
  132.5, 138.6, 144.7, 150.9, 157.4, 163.9, 170.4, 177.0, 183.6, 190.2, 196.7, 203.1, 209.5, 215.7, 221.8, 227.7, 233.7, 239.3, 245.0, 250.6, 256.2,
  261.7, 267.2, 272.7, 278.3, 283.8, 289.5, 295.2, 300.9, 306.7, 312.6, 318.6, 324.7, 331.0, 337.3, 343.8, 350.3, 356.8];
const COL = T_COL.map(t => Math.round(((Math.atan2(129.6 * Math.sin(t * RAD), 152.2 * Math.cos(t * RAD)) / RAD + 360) % 360) * 100) / 100);
/* os contornos: a beira do anel de baixo (medida), o fundo dele, a frente e o fundo do lance de cima, e a linha das colunas */
const BAIXO_D = SUPER(74.6, 47.8, 3.3), BAIXO_F = SUPER(99, 72.5, 2.6), CIMA_D = SUPER(103.5, 77, 2.45), CIMA_M = SUPER(117.2, 92.2, 2.3), CIMA_F = E(149, 127.5), FACH = E(157.5, 137.5);
/* (a frente da faixa das seis últimas fileiras do lance de cima, 6,6 m antes do fundo) */
const CIMA_T = E(142.4, 120.9);
/* A FACHADA PELAS FOTOS DE FORA (dono, 24/12/2026: "Que visão esquisita da fachada externa do Maracanã é essa", com cinco fotos —
   o drone em cima do estacionamento, a de longe de frente pro prédio de vidro, a aérea por cima da rampa D, a panorâmica da rua e
   a das colunas de perto). As 60 colunas não são retas nem em pé: cada uma é uma escora curva que nasce rente às lajes e vai se
   inclinando pra fora até a viga reta do alto, uns 4,6 m adiante; dali sobe uma nervura por cima da viga redonda. Entre as
   colunas, as faixas brancas das lajes, com o corredor escuro atrás; o corredor de cima, alto e aberto; a viga reta; um vão
   escuro; e a viga redonda, gorda, que fecha o alto. A lona fica por cima, recuada, nos postes.
   AS ALTURAS: pelo perfil de brilho da foto de longe, entre duas colunas ao lado do prédio de vidro, passadas pra metros pela
   régua dos dois anéis das rampas (10,6 e 19,5 m) e do vão entre colunas (15,5 m): o térreo até 3,9 m; as faixas de 3,9 a 5,8,
   de 6,3 a 7,8, de 9,8 a 12,6 (o anel de baixo), de 13,6 a 15,3 e de 18,3 a 20,4 m (o anel das rampas compridas); o corredor
   aberto de 20,4 a 27 m; a viga reta de 27 a 28,85 (aqui, 29,1: o terraço do alto, onde ficam os postes da lona, é o chão da
   viga); o vão; a viga redonda de 30,5 a 33,3 m — o que bate com a foto de dentro (IMG_3813), em que a faixa de céu começa a
   34 m. As faixas ficam 5,5 m pra dentro da linha da fachada medida no satélite (a frente da viga redonda); a viga reta,
   0,5 m. */
const FACH_L = E(152, 132);
const CURVA_COL = h => -5.0 + 4.6 * Math.pow(h / 27, 1.35);
const ALTURAS_COL = [0, 3, 6, 9, 12, 15, 18, 21, 24, 27];
/* (o desenho de uma coluna no plano do raio, [pra fora da linha da fachada, altura]: a escora de 1,5 m; a cabeça, que passa
   na frente da viga reta e do vão; e a nervura que abraça a viga redonda por fora e acaba em cima dela, na beira de dentro —
   no drone, cada coluna vira um arco por cima da viga redonda) */
const PERFIL_COLUNA = [...ALTURAS_COL.map(h => [CURVA_COL(h) + 0.75, h]),
  [0.35, 29.1], [0.3, 30.4], [0.45, 31.4], [0.5, 32.0], [0.35, 32.8], [-0.2, 33.5], [-1.2, 33.8], [-3.4, 33.8],
  [-3.4, 33.25], [-1.3, 33.25], [-0.65, 33.0], [-0.25, 32.55], [-0.1, 32.0], [-0.2, 31.4], [-0.5, 30.85], [-1.0, 30.4], [-1.15, 28.0],
  ...ALTURAS_COL.slice().reverse().map(h => [CURVA_COL(h) - 0.75, h])];
/* (a cabeça em Y: de 22,5 m até a viga reta a coluna se abre de 1,6 m pra 3,5 m, com os lados curvos — o drone de frente) */
const CAPITEL_COL = [22.5, 24, 25, 25.8, 26.4, 27, 27.8].map(h => [h, 0.8 + 0.95 * Math.pow(Math.min(1, (h - 22.5) / 4.5), 2.5), CURVA_COL(Math.min(h, 27)), 0.6]);
/* (a viga reta, onde as cabeças encostam, e — por cima do vão escuro — a viga redonda, solta: atrás dela o alto é aberto, e o
   drone vê, por cima dela, o terraço do alto das galerias, os postes da lona e o campo lá dentro) */
const VIGA_RETA = [[-5.5, 27.0], [-0.5, 27.0], [-0.5, 29.1], [-5.5, 29.1]];
const VIGA_REDONDA = [[-3.2, 30.5], [-1.1, 30.5], [-0.45, 30.8], [-0.1, 31.4], [0.0, 32.0], [-0.15, 32.6], [-0.6, 33.1], [-1.3, 33.35], [-3.2, 33.35]];
/* O ALTO DA ARQUIBANCADA E A FAIXA DE CÉU (dono, 23/12/2026: "Faça os blocos bege no alto e a faixa de céu"; as fotos IMG_3813,
   IMG_3807 e IMG_3788). A cobertura nova não encosta no prédio velho: a beira da lona fica a uns 38 m, em cima dos postes das 60
   colunas, e do gramado se vê uma faixa de céu entre o alto da arquibancada e a lona — na IMG_3813, com a câmera calibrada, a
   faixa vai de uns 34 a 38 m na beira. No alto da arquibancada, o pé de cada poste é uma caixa bege, e o poste tem o capitel
   cinza debaixo da viga escura da beira da lona. No meio de cada fundo (nas quatro colunas do meio), um bloco bege grande em
   cada coluna, quase encostado no do lado: ele fica na faixa de trás do lance de cima, sem cadeiras nos fundos, e vai do alto
   da última fileira (26 m) a uns 33 m (na IMG_3813, de y 171 a 198). Perto de cada quina, nas colunas a 37° e 43° do eixo,
   um bloco menor e mais baixo, por cima das últimas fileiras. Na faixa, a grade do corredor do alto, na altura das caixas */
const BEIRA_LONA = E(152.2, 129.6), H_LONA = 38.3, H_ALTO = 29.1;
const raioE = (c, a) => 1 / Math.hypot(Math.cos(a * RAD) / c.a, Math.sin(a * RAD) / c.b);
const naE = (c, a, dr = 0) => { const r = raioE(c, a) + dr; return [r * Math.cos(a * RAD), r * Math.sin(a * RAD)]; };
const normalE = (c, a) => { const [x, y] = naE(c, a); return Math.atan2(y / (c.b * c.b), x / (c.a * c.a)) / RAD; };
const COL_BLOCO = new Set([58, 59, 0, 1, 28, 29, 30, 31]), COL_QUINA = new Set([7, 52, 22, 37]), COL_QUINA2 = new Set([6, 53, 23, 36]);
const ALTO_ARQ = COL.flatMap((c, i) => {
  const c1 = COL[(i + 1) % 60], c0 = COL[(i + 59) % 60];
  const meio = (x, y) => { let d = y - x; while (d < -180) d += 360; while (d > 180) d -= 360; return x + d / 2; };
  const [x0, y0] = naE(CIMA_F, meio(c0, c)), [x1, y1] = naE(CIMA_F, meio(c, c1)), g = normalE(CIMA_F, c);
  const viga = (dr, w, h, y, cor) => { const [p0, q0] = naE(BEIRA_LONA, c, dr), [p1, q1] = naE(BEIRA_LONA, c1, dr), L = Math.hypot(p1 - p0, q1 - q0);
    return { u: (p0 + p1) / 2, v: (q0 + q1) / 2, w, d: L, h, y, giro: Math.atan2(p1 - p0, -(q1 - q0)) / RAD, cor, cobertura: true }; };
  const [pu, pv] = naE(BEIRA_LONA, c, -0.7);
  const vao = Math.hypot(x1 - x0, y1 - y0);
  const pe = COL_BLOCO.has(i) ? { w: 5.6, d: vao * 0.9, h: 6.9, c: CIMA_T, dr: 3.1, y: 26, cor: '#cdc4ad' }
           : COL_QUINA.has(i) ? { w: 5, d: vao * 0.7, h: 5, c: CIMA_F, dr: -2.2, y: H_ALTO - 3.8, cor: '#cdc4ad' }
           : COL_QUINA2.has(i) ? { w: 4.4, d: vao * 0.62, h: 3.6, c: CIMA_T, dr: 1.4, y: 25.2, cor: '#cdc4ad' }
           : { w: 2.4, d: 2.2, h: 2.6, c: CIMA_F, dr: 1.2, y: H_ALTO - 0.4, cor: '#d1cab6' };
  const [bu, bv] = naE(pe.c, c, pe.dr);
  return [
    /* o poste, do alto da arquibancada até a lona, com o capitel */
    { u: pu, v: pv, w: 0.9, d: 0.9, h: H_LONA - 0.3 - H_ALTO, y: H_ALTO, giro: normalE(BEIRA_LONA, c), cor: '#7b7f81', cobertura: true },
    { u: pu, v: pv, w: 1.5, d: 1.6, h: 1.5, y: H_LONA - 2.6, giro: normalE(BEIRA_LONA, c), cor: '#6c7072', cobertura: true },
    /* o pé dele, ou o bloco grande */
    { u: bu, v: bv, w: pe.w, d: pe.d, h: pe.h, y: pe.y, giro: g, cor: pe.cor, casco: false },
    /* a grade do corredor do alto, de um poste ao outro, e a viga escura debaixo da beira da lona */
    viga(-0.7, 0.25, 0.5, 31.6, '#55595b'), viga(-0.5, 0.9, 1.1, H_LONA - 1.2, '#4f5355')]; });
/* a faixa dos camarotes das laterais */
const FORRO = { larg: 3.4, cor: '#3a3f44', fundo: '#2f3b46' };

/* ---- AS ARQUIBANCADAS PELAS FOTOS DE DENTRO (dono, 23/12/2026: IMG_3806, o mapa dos setores; IMG_3807 e IMG_3808, tiradas do
   lado dos bancos) ---- */
/* AS CORES DAS CADEIRAS: no lance de baixo, as primeiras fileiras brancas e amarelas, o meio amarelo e o fundo azul com pingos
   amarelos (nas duas fotos, nas pontas e no leste); na frente dos bancos, no meio do oeste, amarelas e azuis, sem branca (as
   fileiras de perto das duas fotos). No lance de cima, azul com pingos amarelos e uns poucos brancos; nas seis últimas
   fileiras, metade amarela. (`pinta(x, y, rnd)`: `x` de 0 a 1 pela beira do trecho, `y` de 0, a fileira da frente, a 1) */
const AZC = '#86b6e2';
const sorteia = (pesos, rnd) => { let x = rnd() * pesos.reduce((s, p) => s + p[1], 0); for (const [c, p] of pesos) if ((x -= p) <= 0) return c; return pesos[pesos.length - 1][0]; };
const ate1 = x => Math.max(0, Math.min(1, x));
const pintaBaixo = (x, y, rnd) => { const w = ate1(0.7 - 1.6 * y), b = 0.82 * ate1((y - 0.45) * 4);
  return sorteia([[BR, w], [AM, 1 - w - b], [AZ, b * 0.65], [AZ2, b * 0.15], [AZC, b * 0.2]], rnd); };
const pintaBancos = (x, y, rnd) => { const b = 0.45 + 0.3 * ate1((y - 0.3) * 2);
  return sorteia([[AM, 1 - b], [AZ, b * 0.5], [AZC, b * 0.35], [AZ2, b * 0.15]], rnd); };
/* (no oeste, os bancos ficam no meio: ali a pintura dos bancos, que vai sumindo pros lados — medida em graus, do mesmo jeito
   de quando a lateral começava na quina, a 17,73° do eixo: o trecho agora começa a `BEIRA_FUNDO`) */
const pintaOeste = (x, y, rnd) => { const xq = (BEIRA_FUNDO - 17.73 + (180 - 2 * BEIRA_FUNDO) * x) / (180 - 2 * 17.73);
  return rnd() < ate1((0.3 - Math.abs(xq - 0.5)) / 0.08) ? pintaBancos(x, y, rnd) : pintaBaixo(x, y, rnd); };
/* ATRÁS DOS GOLS (a foto IMG_3813, de frente pro fundo norte): o lance de baixo é azul com pingos amarelos — mais amarelo nas
   fileiras da frente e pros cantos, quase só azul nas do fundo —, sem a faixa branca das laterais */
const pintaFundo = (x, y, rnd) => { const am = ate1(0.3 - 0.26 * y + 0.12 * Math.pow(2 * Math.abs(x - 0.5), 2));
  return sorteia([[AM, am], [AZ, (1 - am) * 0.42], [AZC, (1 - am) * 0.42], [AZ2, (1 - am) * 0.16]], rnd); };
const pintaCima = (x, y, rnd) => sorteia([[AZ, 0.44], [AZC, 0.22], [AZ2, 0.1], [AM, 0.18 + 0.08 * y], [BR, 0.06]], rnd);
const pintaTopo = (x, y, rnd) => sorteia([[AM, 0.46], [AZ, 0.28], [AZC, 0.16], [BR, 0.1]], rnd);
const CIMA_COR = { pinta: pintaCima };
/* (atrás dos gols o lance de cima é mais claro: na IMG_3813 quase tudo azul-claro, com pouco amarelo e algum branco) */
const pintaCimaFundo = (x, y, rnd) => sorteia([[AZC, 0.46], [AZ, 0.24], [AZ2, 0.06], [AM, 0.14 + 0.06 * y], [BR, 0.1]], rnd);
/* AS ESCADAS DO LANCE DE BAIXO: nas LATERAIS, iguais pelo comprimento da beira (19,2 m uma da outra, as de 22 em volta toda),
   com o meio de cada lateral num vão — no satélite, as do oeste e as do leste caem a ±10, ±29,5 e ±48 m do meio do campo, e o
   túnel dos jogadores, no meio do oeste, fica entre duas —, saindo em esquadro com a mureta (no satélite vão retas da frente
   até onde a lona deixa ver). ATRÁS DOS GOLS, o dobro, em leque (abaixo, `ESC_FUNDO`). (A `QUINA`, a 17,73° do eixo, é onde a
   perpendicular à beira passa pelo meio do campo: era a emenda dos dois desenhos quando o leque saía do meio do campo) */
const QUINA = 17.73;
const pontoSE = (a, A, B, n) => { const t = a * RAD, c = Math.cos(t), s = Math.sin(t), r = 1 / Math.pow(Math.pow(Math.abs(c) / A, n) + Math.pow(Math.abs(s) / B, n), 1 / n); return [r * c, r * s]; };
const pontoBD = a => pontoSE(a, 74.6, 47.8, 3.3);
const ARCO_BD = (() => { const MS = 7200, ac = [0]; let q0 = pontoBD(0);
  for (let j = 1; j <= MS; j++) { const q = pontoBD(360 * j / MS); ac.push(ac[j - 1] + Math.hypot(q[0] - q0[0], q[1] - q0[1])); q0 = q; }
  /* (o ângulo do ponto da beira a `s` metros do eixo norte, contados pelo oeste) */
  const ang = s => { s = ((s % ac[MS]) + ac[MS]) % ac[MS]; let j = 0; while (ac[j + 1] < s) j++; return Math.round(360 * (j + (s - ac[j]) / (ac[j + 1] - ac[j])) / MS * 100) / 100; };
  return { L: ac[MS], ang }; })();
/* (as das LATERAIS: as 22 iguais pelo comprimento da beira, só as que caem entre os fundos) */
const BEIRA_FUNDO = 38;
const ESC_LATERAL = Array.from({ length: 22 }, (_, m) => ARCO_BD.ang(ARCO_BD.L * m / 22)).filter(a => (a > BEIRA_FUNDO && a < 180 - BEIRA_FUNDO) || (a > 180 + BEIRA_FUNDO && a < 360 - BEIRA_FUNDO));
/* AS ESCADAS DE BAIXO ATRÁS DOS GOLS (dono, 23/12/2026, com a foto IMG_3813 — "Arquibancada atrás do gol do Maracanã não bate em
   nada com o da vida real" —, tirada do gramado de frente pro fundo norte, a câmera calibrada pelas escadas do lance de cima,
   que caem nas colunas): uma a cada 10,75 m pela beira, o dobro das laterais — o meio, mais quatro de cada lado —, cada uma
   com a sua caixa no alto. E não abrem do meio do campo: vistas do meio, vão se abrindo pra cima, como se saíssem de um ponto
   do eixo a uns 37 m do meio do campo (o leque de `FOCO_FUNDO`). Com esse ponto, a escada da divisa com a lateral (a 38°) sai
   em esquadro com a beira — a perpendicular à beira dali passa por ele —, e os dois desenhos emendam sem cunha. (No satélite,
   a escadinha branca da terceira escada cai a 27° do eixo, como na foto calibrada) */
const FUNDO_PASSO = 10.75, FOCO_FUNDO = 36.8;
/* (as do lance de cima atrás dos gols abrem mais: na mesma foto, cada uma — achada no degrau com a câmera calibrada — sai de um
   ponto do eixo entre 45 e 53 m do meio do campo; perto da emenda com a lateral, a 38°, vão voltando pro raio) */
const FOCO_CIMA = 48;
const ESC_FUNDO = [0, 180].flatMap(c => [-4, -3, -2, -1, 0, 1, 2, 3, 4].map(k => {
  const s0 = c === 0 ? 0 : ARCO_BD.L / 2, a = ARCO_BD.ang(s0 + k * FUNDO_PASSO); return a; }));
const ESC_BAIXO = [...ESC_FUNDO, ...ESC_LATERAL].sort((x, y) => x - y);
/* cada escada sobe até a CAIXA da boca nas quatro últimas fileiras: a boca escura de 2,2 m virada pro campo, a verga e a laje
   por cima, as paredes dos lados em rampa (nas fotos, a caixa de concreto no alto de cada escada, logo debaixo da faixa do
   lance de cima) */
const VOM_BAIXO = { f: 0.85, fileiras: 4, larg: 3.4, cada: 1,
  caixa: { boca: 2.2, verga: 0.5, laje: 1.2, avanco: 0.5, corParede: '#cfcbc0', corBeira: '#dcd8ce', corPiso: '#b4b1a8', corLaje: '#d6d2c8', semCorrimao: true } };
const BAIXO_TRECHO = { pinta: pintaBaixo, escadasEm: ESC_BAIXO, vomitorios: VOM_BAIXO, corEscada: '#c9c5ba' };
/* ATRÁS DOS GOLS o lance de baixo é mais alto (a IMG_3813, com a câmera calibrada pelas escadas de cima): o muro da frente
   fica na altura do olho de quem está no gramado (1,5 m) e o fundo chega a uns 9,6 m — a faixa fina da mureta do lance de
   cima aparece logo acima das caixas das bocas, e não na altura delas. Nas laterais segue de 1,4 a 8 m (as fotos dos bancos);
   na divisa, a 38°, o degrau entre os dois */
const H_FUNDO = 9.6;
/* (as caixas das bocas, aqui, com três fileiras atrás delas e um pouco mais baixas: na foto ficam inteiras debaixo da faixa) */
const VOM_BAIXO_FUNDO = { ...VOM_BAIXO, f: 0.73, caixa: { ...VOM_BAIXO.caixa, boca: 2, verga: 0.4 } };
const BAIXO_FUNDO = { ...BAIXO_TRECHO, pinta: pintaFundo, foco: [0, FOCO_FUNDO], h: [0.4, H_FUNDO], vomitorios: VOM_BAIXO_FUNDO };
/* OS PORTÕES DO GRAMADO DA LATERAL LESTE (as fotos de dentro do dono, 23/12/2026): na IMG_3807, tirada da lateral oeste atrás do
   banco, a vala no pé da penúltima escada antes da quina sudeste; na IMG_3808, do banco, a da última escada antes da quina
   nordeste (os telões e a fileira de escadas da foto dão o lugar). A vala de uns 5 m corta as 12 primeiras fileiras: piso rente ao
   gramado, as paredes dos lados em rampa do alto do muro até a laje, a porta dupla escura de 3 m debaixo dela e, por cima, a
   escada dupla de uns 3,6 m que sobe até a caixa da boca. No pé dessas duas escadas não há escadinha branca */
/* (na foto de trás do gol, IMG_3813, os dois cantos do fundo norte têm o mesmo portão, no pé da última escada antes de cada
   quina — a do leste era a da IMG_3808 —: a quarta do leque, a 32° do eixo) */
const PORTOES = [ESC_FUNDO[0], ESC_FUNDO[8], 222.88];
const PORTAO = { larg: 5, fileiras: 12, porta: 2.3, larguraPorta: 3, escada: 3.6, avanco: 0.8, corParede: '#d3cfc4', corBeira: '#e2ded4', corPiso: '#c6c3ba', corLaje: '#dcd8ce' };
/* O TÚNEL DO MEIO DE CADA FUNDO (a IMG_3813: no pé da escada do meio, a boca larga até o gramado, com a porta alta de vidro
   acesa por dentro e a placa escura em cima; por cima, a escada curta até a caixa da boca; no satélite, a laje clara de
   6,1 m no meio do fundo norte; a aérea do lado do Bellini, IMG_3789, mostra o mesmo no fundo de lá) */
const TUNEIS = [0, 180];
const TUNEL = { larg: 6.1, fileiras: 14, porta: 4.5, larguraPorta: 4.6, escada: 2.4, avanco: 1.2, corParede: '#cfcbc0', corBeira: '#e2ded4', corPiso: '#c6c3ba',
  corLaje: '#dcd8ce', corTesta: '#25282c', corPorta: '#8f8a7c' };
/* AS ESCADINHAS BRANCAS DO GRAMADO: na frente de cada escada, do lado do campo, a escada branca de emergência sobe do gramado
   até o alto da mureta, encostada nela e com o corrimão do lado do campo (na foto de trás do gol, de frente, é o triângulo
   branco; no satélite, o risco claro de 2,5 m colado na mureta ao lado da escada). Nas laterais sobe pro sul; atrás dos
   gols, pro oeste. Em degraus (`n` caixas) até 2,45 m, o alto da mureta */
/* (atrás dos gols, pra fora do eixo, pros cantos — no satélite, a do lado oeste da terceira escada do fundo norte fica do lado
   do canto, a 27°, e a do lado leste também; nas laterais, como antes) */
const fundoSg = a => { const x = ((a % 360) + 360) % 360;
  if (x < BEIRA_FUNDO) return 1; if (x > 360 - BEIRA_FUNDO) return -1;
  if (Math.abs(x - 180) < BEIRA_FUNDO) return x < 180 ? -1 : 1;
  return (x > 180 - QUINA && x < 360 - QUINA) ? 1 : -1; };
const escadinha = a => {
  const p = pontoBD(a), e = 0.05, q = pontoBD(a + e), r = pontoBD(a - e), tx = q[0] - r[0], ty = q[1] - r[1], L = Math.hypot(tx, ty);
  const tg = [tx / L, ty / L], nr = [tg[1], -tg[0]], sg = fundoSg(a), D = [tg[0] * sg, tg[1] * sg];
  const giro = Math.atan2(D[1], D[0]) / RAD, s0 = 0.75, comp = 2.6, larg = 1.0, H = 2.45, n = 4, b = [];
  const em = (s, f) => [p[0] + D[0] * s - nr[0] * f, p[1] + D[1] * s - nr[1] * f];
  for (let j = 0; j < n; j++) { const Lj = comp * (n - j) / n, c = em(s0 + Lj / 2, larg / 2 + 0.03);
    b.push({ u: c[0], v: c[1], w: Lj, d: larg, h: H * (j + 1) / n, giro, cor: '#f1f1ec', casco: false }); }
  const c = em(s0 + comp / 2, larg + 0.03);
  b.push({ u: c[0], v: c[1], w: comp, d: 0.06, h: 0.07, y: 0.95, giro: giro + 180, sobe: H, cor: '#d6d9da', casco: false });
  return b; };
/* O LANCE DE CIMA: a escada em cada uma das 60 colunas; as BOCAS no meio dos blocos, entre duas escadas, um bloco sim e outro
   não (na IMG_3807, as caixas no corredor do meio; com uma no meio de cada ponta, como na foto de trás do gol); e no alto, a
   faixa das seis últimas fileiras atrás de um corredor estreito, com as escadas no meio dos blocos de baixo (nas fotos, os
   riscos de cima não continuam os de baixo: caem entre eles) */
const MEIO_COL = COL.map((a, j) => Math.round((((a + (j < COL.length - 1 ? COL[j + 1] : COL[0] + 360)) / 2) % 360) * 100) / 100);
const VOM_CIMA = MEIO_COL.filter((_, j) => j % 2 === 1);
/* OS CAMAROTES DAS LATERAIS (a IMG_3807, do lado leste): debaixo da fáscia do lance de cima, uma fila de camarotes de uns
   4,4 m, cada um com as cadeiras azuis na frente do fundo escuro e as divisórias brancas entre eles; a fáscia é mais baixa que
   a boca dos camarotes. No anel do corredor de trás do lance de baixo, meio metro acima dele: a viga clara na frente, as
   duas fileiras azuis logo atrás dela, o piso dos camarotes e as divisórias da viga até o fundo escuro, debaixo do forro */
const CAMAROTE = { h: [8.5, 9], nFileiras: 2, corredorFrente: 0.4, corredorFundo: 2.3, frenteDe: 7.95, muretaAlt: 0.4, corredor: 0, vomitorios: false,
  pinta: (x, y, rnd) => sorteia([[AZ, 0.6], [AZC, 0.3], [AZ2, 0.1]], rnd), corPiso: '#c9c6bd', encostoEmPe: true };
const FRENTE_CAM = 11.2, PISO_CAM = 8.5;
const divisorias = (de, ate) => { const A = 103.5, B = 77, n = 2.45, ac = [0], as = [de]; let q0 = pontoSE(de, A, B, n);
  for (let a = de + 0.05; a <= ate + 1e-9; a += 0.05) { const q = pontoSE(a, A, B, n); ac.push(ac[ac.length - 1] + Math.hypot(q[0] - q0[0], q[1] - q0[1])); as.push(a); q0 = q; }
  const L = ac[ac.length - 1], m = Math.round(L / 4.4), b = [];
  for (let j = 1; j < m; j++) { const s = L * j / m; let i = 0; while (ac[i + 1] < s) i++; const a = as[i], p = pontoSE(a, A, B, n), q = pontoSE(a + 0.05, A, B, n), r = pontoSE(a - 0.05, A, B, n);
    const tx = q[0] - r[0], ty = q[1] - r[1], tl = Math.hypot(tx, ty), nr = [ty / tl, -tx / tl], c = [p[0] - nr[0] * 0.45, p[1] - nr[1] * 0.45];
    b.push({ u: c[0], v: c[1], w: 7.7, d: 0.22, h: FRENTE_CAM - PISO_CAM, y: PISO_CAM, giro: Math.atan2(nr[1], nr[0]) / RAD, cor: '#e6e4dd', casco: false }); }
  return b; };
/* (a caixa delas: a boca escura virada pro campo no fundo da vala de quatro fileiras, a verga e a laje que sai pra frente —
   do gramado, a mureta do corredor esconde o pé dela, e o que aparece é a caixa clara com a boca, como na foto) */
const VOM_CIMA_CX = { f: 0, fileiras: 4, larg: 3.4, angulos: VOM_CIMA,
  caixa: { boca: 2.1, verga: 0.35, laje: 0, avanco: 0.45, corParede: '#cfcbc0', corBeira: '#dcd8ce', corPiso: '#b4b1a8', corLaje: '#d6d2c8', semCorrimao: true } };
/* O LANCE DE CIMA ATRÁS DOS GOLS (a IMG_3813): da frente, rente ao corredor de trás do lance de baixo (8 m), ao fundo da parte
   de trás (26,3 m), num caimento só — 43 fileiras, o mesmo passo das laterais —, com a mureta baixa de 1 m na frente (a faixa
   clara fina da foto) e as caixas das bocas logo atrás dela (o corredorzinho de 0,8 m, onde elas abrem) */
const LANCE_CIMA_FUNDO = { pinta: pintaCimaFundo, fora: CIMA_T, h: [H_FUNDO, 26.3], nFileiras: 43, corredorFrente: 0.8, muretaAlt: 1, escadasEm: COL,
  /* (a caixa mais alta que a das laterais: na foto ela aparece inteira em cima da faixa, a boca escura e a laje branca) */
  vomitorios: { ...VOM_CIMA_CX, caixa: { ...VOM_CIMA_CX.caixa, boca: 2.6, verga: 0.5 } } };

/* (os polígonos do mapa no quadro da ficha — as rampas, os leques, os acessos, as docas, o prédio de vidro, as torres de rampa e
   as bilheterias —; as ruas, [largura, a linha do meio], e os prédios, [u, v, w, d, giro, altura], recortados do .osm.mjs do
   estádio; as manchas de árvore, [u, v, w, d, quantas], achadas no satélite pela cor; e os pilares debaixo das rampas curvas e
   dos leques, no eixo de cada polígono. Dados do OpenStreetMap, © colaboradores do OpenStreetMap, licença ODbL) */
const PARTES = {
  ACESSO_A: [[-34.2,242.7],[-30.4,240.7],[-24.6,237.8],[-17.8,235.6],[-9.4,234.3],[-0.9,234.5],[8.7,235.0],[17.4,237.0],[24.2,239.5],[29.6,242.2],[33.2,244.2],[27.4,254.1],[34.6,259.6],[31.6,263.5],[24.7,258.3],[19.3,255.4],[14.5,253.5],[10.4,252.4],[6.3,251.6],[2.6,251.3],[-2.0,251.3],[-7.5,251.8],[-13.4,253.2],[-19.6,255.6],[-24.9,258.5],[-31.1,263.2],[-34.2,259.1],[-27.6,254.2]],
  ACESSO_D: [[-11.5,-237.5],[-4.7,-236.5],[3.1,-236.4],[9.9,-237.1],[16.5,-238.6],[23.5,-241.0],[27.9,-243.0],[31.3,-245.2],[27.8,-250.7],[24.9,-255.1],[28.2,-257.7],[31.5,-260.5],[28.2,-264.3],[23.3,-260.3],[17.5,-256.9],[10.7,-254.2],[5.2,-252.9],[-1.3,-252.3],[-7.9,-252.6],[-14.2,-253.8],[-21.3,-256.4],[-26.5,-259.2],[-30.5,-262.0],[-33.5,-264.6],[-36.7,-261.0],[-33.1,-258.1],[-29.2,-255.0],[-31.6,-251.4],[-34.8,-246.5],[-26.1,-242.0],[-18.0,-239.2]],
  RAMPA_A: [[-0.9,234.5],[8.7,235.0],[8.0,191.3],[7.7,140.5],[0.3,140.8],[-7.7,140.5],[-7.5,234.4]],
  RAMPA_A2: [[-24.5,138.8],[-24.6,237.8],[-17.8,235.6],[-7.6,234.4],[-7.7,140.5],[-18.3,139.7]],
  SOLAR_N: [[8.0,191.3],[25.3,191.4],[25.8,138.9],[15.1,140.2],[7.7,140.5]],
  RAMPA_D: [[-11.3,-193.9],[-11.5,-237.5],[-4.7,-236.5],[3.1,-236.4],[6.5,-236.7],[7.8,-142.8],[0.4,-143.3],[-9.6,-143.5]],
  RAMPA_D2: [[23.7,-140.7],[20.0,-141.3],[15.6,-141.8],[10.6,-142.5],[7.8,-142.8],[6.5,-236.7],[9.9,-237.1],[16.5,-238.6],[23.5,-241.0]],
  RAMPA_B: [[-126.1,87.9],[-133.2,89.5],[-136.1,89.7],[-139.1,88.6],[-142.0,86.4],[-150.5,73.8],[-160.1,57.4],[-160.6,54.5],[-159.8,51.6],[-158.4,48.9],[-152.5,43.5],[-150.6,47.9],[-147.0,56.5],[-140.9,68.0],[-134.0,77.8],[-131.1,81.8]],
  RAMPA_C: [[-153.4,-41.8],[-160.4,-50.3],[-161.6,-53.1],[-161.6,-55.4],[-160.7,-58.4],[-155.3,-69.4],[-150.3,-77.9],[-146.6,-83.9],[-142.5,-89.5],[-139.7,-92.3],[-137.4,-93.4],[-134.5,-93.4],[-124.9,-90.5],[-128.1,-86.8],[-133.8,-79.6],[-139.0,-72.1],[-143.6,-64.4],[-147.7,-56.4],[-151.2,-48.1]],
  RAMPA_E: [[124.9,-88.9],[132.6,-91.4],[136.8,-90.8],[139.8,-89.0],[142.2,-85.7],[153.0,-67.5],[158.0,-59.2],[158.9,-56.3],[158.6,-53.4],[157.3,-50.1],[151.8,-44.2],[148.1,-53.4],[140.0,-68.1],[131.4,-80.6]],
  RAMPA_F: [[156.8,49.9],[157.9,51.3],[159.0,54.1],[158.4,58.4],[154.5,66.5],[150.4,73.8],[145.3,82.2],[139.8,88.6],[136.9,90.7],[134.0,91.5],[131.2,91.2],[124.9,89.2],[131.5,81.6],[140.6,68.7],[148.3,54.2],[152.1,44.8],[155.5,48.4]],
  ACESSO_B: [[-177.4,48.1],[-182.4,50.9],[-171.8,70.4],[-161.3,89.6],[-159.2,88.5],[-155.4,86.3],[-176.5,47.7]],
  ACESSO_C: [[-177.3,-49.0],[-182.3,-51.6],[-171.9,-70.9],[-161.6,-90.2],[-159.8,-89.3],[-155.8,-87.1],[-176.5,-48.5]],
  ACESSO_E: [[150.6,-105.7],[152.4,-106.8],[163.5,-88.5],[175.4,-68.7],[170.5,-65.8],[169.9,-65.4],[147.0,-103.5]],
  ACESSO_F: [[117.7,137.2],[141.4,99.8],[144.7,101.9],[146.0,102.7],[134.1,121.4],[122.3,140.1],[121.5,139.6]],
  TORRE_SO: [[-186.8,-137.4],[-189.5,-135.4],[-191.9,-132.3],[-193.2,-128.6],[-193.3,-124.7],[-192.1,-121.0],[-189.9,-117.8],[-186.8,-115.4],[-183.2,-114.1],[-179.2,-114.0],[-175.5,-115.1],[-172.3,-117.3],[-169.9,-120.5],[-168.6,-124.2],[-168.5,-128.2],[-169.7,-132.0],[-170.3,-132.9],[-163.4,-138.7],[-166.2,-142.0],[-173.1,-136.1],[-175.3,-137.5],[-179.1,-138.7],[-182.1,-138.7]],
  TORRE_S: [[-103.4,-236.7],[-96.5,-234.0],[-93.6,-242.8],[-89.9,-243.6],[-86.4,-244.8],[-83.2,-249.4],[-81.9,-253.6],[-81.9,-257.5],[-83.2,-261.2],[-85.6,-264.3],[-88.6,-266.8],[-92.4,-267.6],[-96.2,-267.6],[-99.7,-266.5],[-102.8,-264.3],[-103.4,-263.6],[-105.1,-261.3],[-106.4,-257.8],[-106.6,-254.0],[-105.7,-250.4],[-103.7,-247.1],[-100.8,-244.7]],
  VIDRO: [[-166.7,-9.8],[-159.8,-9.9],[-160.3,-3.3],[-160.2,2.9],[-159.9,8.5],[-166.5,8.6],[-181.3,8.6],[-180.9,-9.6]],
  DOCAS: [[170.6,-64.1],[170.5,-64.0],[170.0,-63.0],[169.1,-61.3],[155.0,-44.7],[152.6,-41.9],[153.1,-40.6],[157.4,-23.4],[159.3,-8.3],[159.3,8.7],[157.4,24.6],[153.9,39.6],[152.1,44.8],[155.5,48.4],[156.8,49.9],[159.9,48.5],[161.5,41.7],[164.1,34.8],[165.9,35.5],[168.0,36.4],[171.1,37.6],[199.5,-38.6],[197.0,-39.6],[195.0,-40.4],[192.4,-41.4],[198.2,-54.5],[192.0,-56.8]],
  BILHETERIA_2: [[-199.3,-167.4],[-198.8,-167.5],[-198.3,-167.9],[-197.9,-168.5],[-197.3,-169.6],[-196.9,-170.7],[-196.4,-172.0],[-196.0,-176.4],[-195.8,-181.3],[-196.2,-186.5],[-196.2,-187.0],[-197.0,-191.4],[-197.8,-194.1],[-198.5,-195.5],[-199.0,-196.7],[-199.4,-197.1],[-199.8,-197.4],[-200.2,-197.5],[-200.7,-197.2],[-201.3,-196.3],[-201.8,-195.4],[-202.0,-194.1],[-201.1,-191.1],[-201.1,-190.8],[-200.4,-185.5],[-200.1,-180.1],[-200.4,-175.7],[-201.2,-171.0],[-201.0,-169.6],[-200.4,-168.3],[-199.7,-167.6]],
  BILHETERIA_1: [[-145.7,-258.0],[-145.4,-257.7],[-144.8,-257.3],[-143.9,-256.8],[-142.9,-256.4],[-141.9,-256.3],[-140.1,-256.3],[-138.1,-256.3],[-133.3,-256.7],[-127.6,-257.9],[-123.4,-259.2],[-120.8,-260.3],[-119.3,-261.1],[-118.1,-262.0],[-117.7,-262.4],[-117.5,-262.8],[-117.5,-263.1],[-117.8,-263.5],[-118.8,-264.0],[-119.8,-264.5],[-120.7,-264.6],[-124.5,-263.1],[-129.7,-261.6],[-135.4,-260.6],[-140.0,-260.4],[-143.3,-260.1],[-144.2,-259.7],[-145.2,-259.0],[-145.5,-258.7],[-145.7,-258.4]]
};
const RUAS = [[8,[[-260,113.8],[-209.8,116.5]]],[8,[[-214.9,-28.9],[-260,-30]]],[14,[[168.6,96.1],[177.4,74.9],[228,-44],[242.8,-80.8],[260,-120.6]]],[5,[[168.6,96.1],[165.3,84.1],[164.6,78.3],[163.5,66.4],[163.5,58],[164.6,50.8],[165.9,44.4],[168,36.4]]],[5,[[112.6,175],[107.6,169.7],[101.4,163.2],[88.1,151.2],[86.8,150],[85.3,149],[82,148.6],[62.4,147.7],[53.2,146.9],[52,146.9],[50.5,146.8],[49.1,146.9],[28.5,149.4]]],[6,[[219,-69.5],[213.8,-86.1],[205.9,-111.3],[199.6,-136.3],[194.2,-162.7],[192.3,-175]]],[5,[[-176.7,124.6],[-195.8,128.5],[-209,130.8]]],[5,[[-214.6,-23.7],[-187,-20.6],[-165.9,-17.9],[-159.1,-17.3]]],[5,[[-150.4,175],[-158.2,142.3],[-143,138.1],[-127.8,133.7],[-111.4,129.9],[-95.7,127],[-90.5,127.3],[-86,129.6],[-82.3,132.7],[-78.9,136.7],[-76.7,140.2],[-73.1,150.1],[-67.1,175]]],[5,[[-165.8,16.7],[-186.7,19],[-213.1,22.2]]],[5,[[-216.9,-102],[-200.1,-103.4],[-173,-105.9],[-169.6,-107.1],[-166.9,-109.2],[-164.9,-111.6],[-157.4,-122.6]]],[10,[[-219.2,-164.4],[-218.7,-147.4],[-216.9,-102],[-214.9,-28.9]]],[10,[[-214.9,-28.9],[-214.6,-23.7],[-213.9,-2.3]]],[10,[[-213.9,-2.3],[-213.6,8.7],[-213.3,13.7],[-213.1,22.2],[-209.8,116.5],[-209,130.8],[-208.5,151.8],[-207.7,175]]],[5,[[-159.3,15.7],[-165.8,16.7]]],[14,[[145.2,171.7],[143.4,175]]],[14,[[260,-72.2],[197.4,71.7]]],[14,[[197.4,71.7],[179.6,109.8],[145.2,171.7]]],[8,[[-260,-162.1],[-225.7,-164.3],[-219.2,-164.4]]],[14,[[125.7,175],[131.4,164.9],[168.6,96.1]]],[5,[[219,-69.5],[225.7,-73.9],[230.8,-76.7],[235.6,-78.6],[242.8,-80.8]]],[5,[[-155.7,15],[-159.3,15.7]]],[5,[[-159.1,-17.3],[-154.9,-16.8]]],[5,[[168,-158.4],[113.5,-149.5],[78.9,-143.8],[58,-140.4],[55.6,-140.6],[54,-141.2],[46.2,-145.7],[44.5,-147.3],[43.6,-149.3],[43.2,-154.9],[41.9,-175]]],[5,[[-36.3,175],[-37,170.5],[-47.3,145.3],[-52.8,138.5],[-60.1,133.1],[-105.9,108.9]]],[5,[[-105.9,108.9],[-176.7,124.6]]],[5,[[-117.6,175],[-127.8,133.7]]],[5,[[-95.7,127],[-83.9,175]]],[5,[[-143,138.1],[-134.1,175]]],[5,[[-111.4,129.9],[-100.5,175]]],[5,[[-208.5,151.8],[-195.2,150.4],[-190.2,149.6],[-187.7,149.1],[-174.8,146.4],[-165.2,144.2],[-158.2,142.3]]],[5,[[43.2,-154.9],[110.7,-166.1],[161.2,-173.9],[163.7,-173.7],[165.4,-172.5],[166.3,-170.7],[168,-158.4]]],[5,[[91.7,-124.5],[94.5,-129.1],[95.3,-130.1],[96.4,-130.7],[97.7,-131.1],[112.6,-133.4],[114.4,-133.8],[115.6,-135.1],[115.7,-136.8],[113.5,-149.5],[110.7,-166.1]]],[5,[[79.2,-131.8],[91.7,-124.5],[101.4,-118.8],[103.2,-117.5],[104.6,-116],[107.8,-112.2]]],[5,[[103.8,-109.2],[107.8,-112.2],[168,-158.4]]],[5,[[78.9,-143.8],[79.5,-133.7],[79.2,-131.8],[78.5,-130.3],[76.1,-125.6]]],[5,[[197,-39.6],[198.6,-43.6],[201.6,-50.9],[206.1,-58.1],[212.1,-64],[219,-69.5]]],[5,[[168,36.4],[169.7,31.4],[169.9,29.1],[169.7,27],[168.7,24.6],[168.2,22.7],[168.3,20.2],[183.2,-20.5]]],[5,[[183.2,-20.5],[184.4,-23.1],[186.1,-25.2],[188.1,-26.2],[190.6,-26.9],[192.4,-28.3],[193.7,-31.1],[197,-39.6]]],[5,[[168.3,20.2],[165.6,19.3],[164.1,18.6],[163.7,17.3],[163.9,15],[164.9,3.4]]],[5,[[164.9,3.4],[164.5,-10.7],[163.2,-20.8],[161.7,-27.8],[161.4,-29.5],[161.7,-31.3],[162.7,-32.7],[167.3,-38.1],[168.9,-39.1],[170.4,-39.3],[172.3,-38.9],[193.7,-31.1]]],[5,[[115.1,128.1],[93.9,142.7],[93.1,143.1],[92.1,143],[91.2,142.2],[89.1,140.4],[86.6,138.1],[86,137.2],[85.7,136.1],[85.8,135.3],[87.1,127.9],[87.7,126.6],[88.5,125.7],[89.2,125.1],[115.1,108.3]]],[5,[[58.9,175],[79,152],[82,148.6],[89.1,140.4]]],[5,[[79,152],[85.2,157.9],[85.9,159],[86,160.4],[85.3,161.7],[81.1,166.3],[80.1,167.3],[79.7,168.4],[80,169.7],[81.3,170.9],[82.2,171.8],[82.4,172.9],[81.7,174],[80.8,175]]],[5,[[37,175],[37,170.2],[37.3,169.3],[37.9,168.7],[38.7,168.4],[39.3,168.5],[42.4,168.6],[43.2,168.6],[43.8,168.5],[44.3,168.2],[44.8,167.7],[62.4,147.7]]],[5,[[-187.7,149.1],[-186.8,168.9],[-186.2,175]]],[6,[[194.2,-162.7],[178.7,-160.2],[168,-158.4]]],[5,[[-176.6,-140.8],[-179,-144.6],[-183.5,-154.8],[-186.6,-164.9],[-188.6,-172.9],[-188.8,-175]]],[10,[[-219.7,-175],[-219.2,-164.4]]],[5,[[-166.7,-130.1],[-162.5,-126.5],[-157.4,-122.6],[-151.4,-118.8],[-147.2,-116.8]]],[6,[[-188.7,-20.1],[-187.1,-13.8],[-186.2,-9],[-185.4,-4.3],[-185.2,-0.5],[-185.5,3.7],[-185.9,7.4],[-186.2,9.1],[-187.4,14.2],[-188.4,18.5],[-207.6,20.8],[-208.4,8.4],[-209.4,-22.6],[-188.7,-20.1]]]];
const PREDIOS = [[-39.2,-186,43.6,20.2,-90,9],[-250.9,143.5,38.2,12.2,-87,6.5],[-246.3,85.5,37.8,28.4,1,9],[-265.5,184.6,43.3,34,94,9],[-270.5,142.3,39,21.8,-87,9],[-239.4,65.7,13.3,32.1,92,6.5],[-259.6,-192.6,13.1,41.7,-3,6.5],[-261.7,-133.6,9.4,45.3,-1,6.5],[-231.8,-52.6,35.5,14.7,91,6.5],[-237.8,-147.5,19.7,14.7,88,6.5],[-243.4,-69.7,14.9,7.8,-89,6.5],[-257.2,-100.6,17.3,10.9,175,6.5],[-235.8,-73.5,15.9,6.8,-178,6.5],[-241.4,-129.1,16.9,23.5,-93,6.5],[-241.6,-118.7,10.6,21.8,87,6.5],[-247.1,-89.7,34.6,10.1,2,6.5],[-239.7,-102.7,16.1,15.5,-91,6.5],[-263.6,-52,24.3,9.7,-88,6.5],[-242.4,21.7,36,14.4,1,6.5],[-264.9,-7.8,18.9,20.9,-179,6.5],[104.9,-185.3,84.8,27,170,9,"g"],[232.5,-149.7,38.2,23.8,80,9],[-160.6,226.2,125.1,25.5,79,9,"g"],[-250.9,39.2,49.4,20.8,1,9],[198,141.9,53,39.1,-66,9,"g"],[205.7,167.8,2.6,2.7,113,3.2],[171.6,-57.5,9.2,2.5,-47,3.2],[171.1,-62,3,3,-152,3.2],[165.2,33.6,3,2.8,-69,3.2],[193.1,-39.5,3,2.8,111,3.2],[-141.9,102.9,6.4,5.3,46,6.5],[-238.3,144.7,33.7,8.3,-88,6.5],[-227.7,150.4,27.6,10.1,-87,6.5],[-228.9,177.4,14.6,8.6,5,6.5],[-242.1,180.3,10.7,25.8,-177,6.5],[-239.3,54.9,27.1,9.1,-178,6.5],[-251.4,-8.1,22.7,7,-89,6.5],[-249.4,-2.7,33.4,50.9,-90,9],[-263.1,-77.8,13,8.6,93,6.5],[-262,-67.5,6,6.4,-90,6.5],[-251.1,-147.1,19.4,11.1,-92,6.5],[-237.8,-80.5,19.6,6.5,-178,6.5],[-253,-78.7,12,10.2,92,6.5],[-243.6,-49.3,7.4,23.7,1,6.5],[-252.8,-55.5,33,10.8,91,6.5]];
const ARVORES = [[-221.7,82.2,5.0,19.0,2],[-234.4,110.5,23.6,21.0,18],[-232.9,131.0,23.6,21.2,18],[-231.9,157.9,18.4,19.8,9],[-211.1,81.5,23.6,21.2,13],[-213.9,104.3,9.6,21.0,7],[-215.3,126.1,10.4,21.2,4],[-213.8,164.7,10.8,21.0,8],[-159.3,169.4,12.4,15.2,2],[-79.1,130.3,15.4,14.8,4],[-66.8,142.5,6.6,12.6,2],[-61.5,160.7,9.8,20.6,5],[26.7,163.2,8.0,21.0,3],[-194.2,176.1,11.0,14.0,5],[94.9,179.6,7.8,5.8,2],[13.7,176.4,3.6,5.0,1],[154.8,172.8,7.2,9.0,2],[13.7,168.5,3,9.4,1],[-197.5,163.2,6.2,7.2,2],[160.4,163.0,4.8,5.8,1],[13.9,153.9,5.6,12.8,2],[153.9,150.9,4.4,5.6,1],[133.3,148.6,5.8,7.0,1],[-198.5,149.3,6.8,4.0,1],[-192.5,139.6,18.2,13.6,7],[-160.9,120.2,8.0,6.0,2],[-162.9,134.0,17.4,18.4,9],[-144.2,116.6,17.4,17.8,7],[-147.1,128.6,17.4,16.6,7],[-128.7,110.1,17.4,18.4,6],[-131.9,125.5,5.6,3.6,1],[125.4,134.9,3.6,3.8,1],[143.3,130.2,4.4,6.2,1],[-100.3,129.4,7.8,4.4,1],[-113.3,119.2,22.6,10.6,8],[-95.1,121.9,5.8,5.4,1],[166.6,119.6,10.4,8.2,1],[196.2,95.6,11.8,15.2,4],[189.6,112.4,9.2,15.2,4],[-173.0,120.7,8.8,3.6,1],[151.8,116.0,6.2,10.4,1],[-199.1,118.6,6.4,6.2,2],[-198.8,105.9,6.4,8.6,2],[177.3,102.3,5.6,6.8,1],[-179.9,98.7,6.6,3,1],[-182.8,92.1,6.8,3,1],[185.2,89.2,3.4,7.4,1],[155.3,75.5,10.6,22.0,4],[211.2,57.8,4.2,11.6,1],[206.5,72.6,14.2,18.6,4],[224.9,29.1,10.8,18.6,5],[217.8,47.9,9.2,18.6,5],[-189.8,65.7,8.4,4.6,1],[-206.7,62.6,4.4,5.4,1],[200.2,54.1,4.0,3.6,1],[-206.1,52.0,4.8,7.4,1],[-182.2,47.3,9.2,9.6,3],[-217.5,40.1,11.0,16.8,7],[184.2,42.8,8.2,7.2,2],[-169.8,33.4,12.4,17.6,5],[181.5,29.0,18.6,20.6,8],[-202.9,32.5,9.4,11.4,2],[-183.4,35.8,4.4,3.4,1],[-200.9,14.0,15.2,9.4,3],[191.7,12.5,12.6,12.0,3],[235.5,5.7,7.8,14.8,3],[-216.8,-12.8,12.8,12.2,7],[-216.8,0.3,13.0,12.2,5],[-201.5,-15.2,13.0,12.0,3],[-237.0,2.1,7.6,4.6,1],[240.2,-5.2,5.8,6.2,1],[234.5,-28.2,12.6,12.6,6],[232.0,-16.2,12.4,12.6,3],[205.4,-12.0,8.8,8.6,3],[195.0,-10.9,5.6,4.6,1],[246.0,-16.4,5.2,8.6,2],[-167.0,-29.3,14.4,19.6,8],[197.9,-22.4,5.0,5.6,1],[-238.4,-22.7,4.0,3.6,1],[213.0,-25.8,9.0,6.8,2],[-204.3,-30.8,11.0,13.8,3],[-185.5,-26.5,5.8,5.8,1],[-241.5,-31.0,6.4,7.6,2],[201.8,-35.3,6.0,4.2,1],[218.2,-38.0,9.2,7.2,3],[-185.8,-41.6,6.0,5.6,1],[-208.5,-45.6,4.2,3.8,1],[244.1,-51.1,7.6,9.8,2],[-188.7,-48.3,6.0,4.2,1],[164.5,-57.3,13.8,16.2,6],[-214.4,-59.3,14.4,14.2,7],[225.3,-57.8,5.4,4.6,1],[246.9,-61.4,4.4,6.2,1],[173.7,-64.5,4.8,4.8,1],[-157.9,-71.6,10.8,11.8,4],[-220.7,-75.8,10.8,11.4,4],[-210.9,-75.7,5.4,9.4,1],[-198.4,-77.9,6.0,4.8,1],[-198.0,-86.7,7.2,7.4,2],[243.1,-90.9,8.4,9.2,3],[-182.0,-94.8,9.0,10.0,3],[90.5,-134.9,19.6,14.8,9],[112.3,-134.2,19.4,21.6,20],[117.1,-110.4,17.4,23.4,13],[130.0,-136.0,19.6,23.4,8],[132.5,-113.4,19.6,20.6,12],[-145.4,-115.0,19.0,12.4,10],[-144.1,-105.1,18.8,8.4,5],[-122.9,-113.2,19.0,8.2,3],[-124.0,-102.5,18.8,12.4,9],[-223.4,-105.7,15.4,14.8,8],[-245.8,-107.5,7.6,9.6,2],[245.5,-110.0,8.0,16.4,5],[-206.4,-108.7,6.8,6.8,2],[-195.3,-108.6,6.0,5.0,1],[217.4,-164.6,18.0,18.2,13],[218.2,-143.1,15.0,18.2,13],[218.7,-119.5,14.4,18.2,10],[238.2,-171.1,18.0,18.2,6],[228.2,-144.9,3.2,15.8,2],[228.2,-114.7,3,7.2,1],[-102.3,-116.4,15.4,11.0,4],[-81.0,-127.6,15.4,12.8,3],[-203.0,-120.5,14.0,11.0,6],[-223.1,-129.1,7.4,9.0,2],[169.5,-132.7,3.4,5.8,1],[-43.9,-145.1,14.0,19.6,5],[-27.9,-169.4,12.8,19.6,5],[-29.3,-151.0,14.0,15.8,10],[176.3,-174.6,18.0,21.4,15],[181.3,-149.7,14.8,21.4,10],[32.8,-157.1,17.2,23.2,15],[-221.6,-150.7,7.6,14.2,3],[198.5,-152.2,10.0,13.4,5],[-63.7,-149.0,4.6,6.8,1],[-51.5,-158.8,10.0,16.0,3],[-208.6,-151.1,5.4,4.6,1],[-187.2,-154.2,10.8,8.6,3],[-205.0,-159.1,11.0,10.8,4],[-235.0,-171.0,21.2,16.2,12],[-196.1,-163.6,4.6,6.8,1],[59.5,-171.8,7.8,14.0,4],[-51.7,-176.1,11.8,13.0,5],[-212.4,-174.8,10.6,9.8,3],[143.7,-173.0,6.0,4.6,1],[154.8,-178.4,5.6,4.8,1]];
const PILARES = {
  RAMPA_A: [[0.3,226.5],[0.1,212.8],[0.1,200.8],[0.1,188.8],[-0.2,176.8],[-0.2,164.8],[-0.2,152.8]],
  RAMPA_A2: [[-16.1,226.8],[-16.1,214.8],[-16.1,202.8],[-16.1,190.8],[-16.4,178.8],[-16.4,166.8],[-16.4,154.8]],
  RAMPA_D: [[-2.0,-185.0],[-2.2,-197.0],[-1.5,-163.6],[-2.5,-209.0],[-2.5,-221.0]],
  RAMPA_D2: [[15.0,-229.2],[15.2,-192.0],[15.2,-204.0],[15.0,-216.0],[15.5,-154.2],[15.5,-166.2],[15.2,-178.2]],
  RAMPA_B: [[-154.1,55.7],[-137.8,82.4],[-148.1,67.0]],
  RAMPA_C: [[-141.4,-80.0],[-154.8,-56.0],[-150.4,-65.0]],
  RAMPA_E: [[137.6,-81.7],[152.9,-56.0],[147.9,-65.0]],
  RAMPA_F: [[140.6,78.5],[146.2,70.0],[150.9,61.0]],
  ACESSO_A: [[-21.2,246.5],[-11.5,243.8],[-0.2,243.2],[14.8,245.0],[-30.7,259.8],[27.8,257.8]],
  ACESSO_D: [[14.5,-246.6],[4.5,-244.6],[-9.7,-244.9],[-21.2,-248.2],[24.0,-257.6],[-28.4,-257.4]]
};

/* ---- AS PEÇAS DE FORA (rampas, leques, acessos), pelo polígono de cada uma no mapa ---- */
const CONC = '#cdc8bb', CONC2 = '#bfbaae', PISO_R = '#d3cfc3';
const laje = (pontos, y, h, cor, inclina) => ({ pontos, y, h, cor: cor || CONC, cobertura: false, casco: false, ...(inclina ? { inclina } : {}) });
const pilar = (u, v, h, l, cor) => ({ u, v, w: l || 1.5, d: l || 1.5, h, cor: cor || CONC2, casco: false });
/* (a fila de pilares debaixo de uma rampa que sobe: `h(v)` dá a altura da laje em cada ponto) */
const fila = (u, v0, v1, passo, h, l) => { const r = []; for (let v = v0; v <= v1 + 1e-6; v += passo) r.push(pilar(u, v, typeof h === 'function' ? h(v) : h, l)); return r; };
/* AS RAMPAS COMPRIDAS sobem do leque (a laje a 14 m embaixo, como nas fotos do pórtico, em que a viga do letreiro fica a 40%
   da altura das colunas) até o anel da fachada (18,3 m embaixo, o anel das rampas a 19,5 m): 4,3 m em uns 95 m, 4,5% — no
   satélite a sombra quase não muda de largura */
const H_LEQUE = 14, H_ANEL = 18.3, rampaH = (vLeque, vAnel) => v => H_LEQUE + (H_ANEL - H_LEQUE) * Math.max(0, Math.min(1, (v - vLeque) / (vAnel - vLeque)));
const SOBE_N = { de: [0, 234], ate: [0, 140], dh: H_ANEL - H_LEQUE }, SOBE_S = { de: [0, -236], ate: [0, -142], dh: H_ANEL - H_LEQUE };
/* O LEQUE DO ACESSO (o pórtico das fotos de chão): o tabuleiro em arco no fim da rampa, aberto por baixo — a colunata redonda
   na beira que olha pra praça e mais duas fileiras de colunas por dentro, debaixo do teto —, a viga do letreiro, as grades
   embaixo dela, a fáscia grossa da beira do tabuleiro, os postes em cima de cada coluna e os degraus em arco. `c`: o centro do
   arco (o meio da praça); `a0`..`a1`: os ângulos da colunata; `R`: o raio da beira de fora; `palavras`: o letreiro, uma
   palavra a cada dois vãos, lido da praça */
function leque(c, R, a0, a1, passo, palavras) {
  const b = [], tl = [], HD = 14, n = Math.round((a1 - a0) / passo), ang = i => a0 + (a1 - a0) * i / n;
  const em = (a, r) => [c[0] + r * Math.cos(a * RAD), c[1] + r * Math.sin(a * RAD)];
  for (let i = 0; i <= n; i++) { const a = ang(i);
    for (const [dr, d] of [[0.9, 1.6], [7.6, 1.1], [14.2, 1.1]]) { const q = em(a, R + dr); b.push({ u: q[0], v: q[1], w: d, h: HD, redondo: true, cor: '#e9e6de', casco: false }); }
    /* o poste em cima de cada coluna da frente, com a luminária virada pra praça */
    const qp = em(a, R + 0.9), ql = em(a, R + 0.3);
    b.push({ u: qp[0], v: qp[1], w: 0.28, d: 0.28, h: 8, y: HD + 1.2, cor: '#5d6266', casco: false });
    b.push({ u: ql[0], v: ql[1], w: 1.5, d: 0.5, h: 0.4, y: HD + 9, giro: a + 180, cor: '#55595c', casco: false }); }
  const meio = Math.round(n / 2);
  for (let i = 0; i < n; i++) { const am = (ang(i) + ang(i + 1)) / 2, p0 = em(ang(i), R + 0.9), p1 = em(ang(i + 1), R + 0.9), L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) - 1.2;
    const qm = em(am, (R + 0.9) * Math.cos((ang(i + 1) - ang(i)) / 2 * RAD)), qf = em(am, (R + 0.2) * Math.cos((ang(i + 1) - ang(i)) / 2 * RAD));
    /* (as palavras a cada dois vãos em volta do meio, da esquerda pra direita de quem olha da praça: os ângulos crescem pra
       esquerda) */
    const k = (meio - 1 - i) / 2 + (palavras.length - 1) / 2, txt = Number.isInteger(k) && k >= 0 && k < palavras.length ? palavras[k] : null;
    b.push({ u: qm[0], v: qm[1], w: 0.7, d: L, h: 1.8, y: 5.2, giro: am + 180, cor: '#ecebe6', casco: false,
      ...(txt ? { texto: txt, textoFace: true, corTexto: '#2a2c30', textoAltura: 0.6, textoLargura: 0.9 } : {}) });
    b.push({ u: qm[0], v: qm[1], w: 0.15, d: L, h: 5.2, giro: am + 180, cor: '#8a8f93', casco: false });
    b.push({ u: qf[0], v: qf[1], w: 0.9, d: L + 1.2, h: 2.8, y: HD - 1.4, giro: am + 180, cor: '#e4e1d8', casco: false }); }
  /* os degraus em arco na frente da colunata */
  const arco = (r, de, ate) => Array.from({ length: 25 }, (_, j) => em(de + (ate - de) * j / 24, r));
  for (let k = 1; k <= 3; k++) tl.push(laje([...arco(R - 0.9 * k + 0.3, a0 - 2, a1 + 2), ...arco(R + 0.3, a1 + 2, a0 - 2)], 0, 0.17 * (4 - k), '#d6d2c7'));
  return { blocos: b, telhados: tl };
}
const LEQUE_D = leque([0, -298], 45.4, 62, 126, 5.3, ['ESTÁDIO', 'MÁRIO', 'FILHO']);
const LEQUE_A = leque([0, 298], 46.4, 234, 298, 5.3, ['ESTÁDIO', 'MÁRIO', 'FILHO']);
/* AS RAMPAS RETAS DE ACESSO dos cantos (a B, a C, a E e a F, as faixas escuras com dois postes no satélite): ficam no chão,
   com o piso escuro e as luminárias redondas */
const reta = (pts) => ({ tipo: 'piso', pts, padrao: 'ladrilho', passo: 2.5, cor: '#55585a', cor2: '#45484a' });
const postes2 = (pts) => { const a = pts[0], b = pts[Math.floor(pts.length / 2)]; return [0.3, 0.7].map(f => ({ tipo: 'poste', u: a[0] + (b[0] - a[0]) * f, v: a[1] + (b[1] - a[1]) * f, h: 9 })); };

/* O QUE ESTÁ EM VOLTA DO ESTÁDIO E VAI TAMBÉM PRA CENA DOS ARREDORES (arredores_marcas.mjs; lá as ruas e os prédios são os
   do mapa inteiro): */
export const MARACANAZINHO = { tipo: 'cupula', u: -121.5, v: -181, r: 57.5, h: 12, calota: 18, cor: '#f2f1ec', cor2: '#e6e4dd' };
export const EM_VOLTA = [
  /* o Maracanãzinho (o Ginásio Gilberto Cardoso): a parede redonda de 12 m e a cúpula rasa até 30 m, com a lanterna */
  MARACANAZINHO,
  /* a praça redonda do acesso sul (a foto do Bellini): a estátua olhando pra praça, de costas pro estádio, e o arco de
     palmeiras-imperiais na frente do pórtico */
  { tipo: 'estatua', u: 1, v: -281, giro: 270 },
  { tipo: 'palmeiras', h: 15, pts: Array.from({ length: 11 }, (_, i) => [Math.round(36 * Math.cos((40 + 10 * i) * RAD) * 10) / 10, Math.round((-298 + 36 * Math.sin((40 + 10 * i) * RAD)) * 10) / 10]) },
  /* as rampas retas de acesso dos cantos, no chão (as do oeste, B e C, não vão pra cena dos arredores: lá a Rua Professor
     Eurico Rabelo chegou no lugar delas, com o quarteirão reduzido — aproximar_arredores.py, 23/12/2026) */
  { ...reta(PARTES.ACESSO_B), arredores: false }, { ...reta(PARTES.ACESSO_C), arredores: false }, reta(PARTES.ACESSO_E), reta(PARTES.ACESSO_F),
  ...[...postes2(PARTES.ACESSO_B), ...postes2(PARTES.ACESSO_C)].map(p => ({ ...p, arredores: false })), ...postes2(PARTES.ACESSO_E), ...postes2(PARTES.ACESSO_F),
  /* as árvores do satélite, mancha por mancha */
  ...ARVORES.map(([u, v, w, d, n]) => ({ tipo: 'arvores', u, v, w, d, n }))
];

export default {
  id: 'estadio-maracana', alambrado: false, muro: false, nome: 'Maracanã', clubes: ['flamengo', 'fluminense'], norte: 30.9, vazado: 0.42, folga: 26,
  /* a esplanada de piso claro em volta do estádio inteiro (o chão de fora é o mesmo concreto; as ruas, o asfalto e os
     gramados vêm do entorno) */
  chao: { cor: '#b9b5aa', esplanada: { a: 200, b: 178, forma: 'elipse' }, corEsplanada: '#c6c2b7' },
  campo: { corMargem: '#4c9656' },
  corMureta: '#e3e0d8',
  aneis: [
    /* O LANCE DE BAIXO: a beira medida (quase reta nas laterais), 26 fileiras de 1,4 a 8 m — raso, como nas fotos de trás do
       gol, em que ele ocupa metade da altura aparente do lance de cima —, com o corredor estreito atrás da mureta (no
       satélite, a primeira fileira fica a 1 m dela). As 22 escadas e as caixas das bocas no fundo (as fotos de dentro, lá
       em cima): em leque atrás dos gols, em esquadro nas laterais */
    { dentro: BAIXO_D, fora: BAIXO_F, h: [1.4, 8], fileiras: 28, nFileiras: 26, corredorFrente: 1.2,
      trechos: [
        { de: -BEIRA_FUNDO, ate: BEIRA_FUNDO, ...BAIXO_FUNDO, portoes: [...PORTOES.map(em => ({ em, ...PORTAO })), { em: 0, ...TUNEL }] },
        { de: BEIRA_FUNDO, ate: 180 - BEIRA_FUNDO, ...BAIXO_TRECHO, normal: true, pinta: pintaOeste },
        { de: 180 - BEIRA_FUNDO, ate: 180 + BEIRA_FUNDO, ...BAIXO_FUNDO, foco: [180, FOCO_FUNDO], portoes: [{ em: 180, ...TUNEL }] },
        { de: 180 + BEIRA_FUNDO, ate: 360 - BEIRA_FUNDO, ...BAIXO_TRECHO, normal: true, portoes: PORTOES.map(em => ({ em, ...PORTAO })) }] },
    /* o corredor de trás do lance de baixo */
    { dentro: BAIXO_F, fora: CIMA_D, h: [8, 8], fileiras: 2, corredorFrente: 0,
      trechos: [
        { de: -38, ate: 38, tipo: 'passagem', alt: H_FUNDO, cor: '#d9d6cc' },
        { de: 38, ate: 142, ...CAMAROTE },
        { de: 142, ate: 218, tipo: 'passagem', alt: H_FUNDO, cor: '#d9d6cc' },
        { de: 218, ate: 322, ...CAMAROTE }] },
    /* O LANCE DE CIMA, em duas partes com o mesmo caimento. A da frente: nas LATERAIS, a fáscia clara em cima da faixa escura do
       vidro dos camarotes (as fotos de trás do gol mostram a faixa só dos lados, até os cantos); ATRÁS DOS GOLS, sem camarote,
       a frente é uma faixa de concreto claro, rente ao fundo do lance de baixo (a foto do meio do fundo).
       Azul com pingos amarelos; uma escada em cada coluna da fachada (60) */
    /* ATRÁS DOS GOLS (dono, 23/12/2026, com a IMG_3813): o lance de cima é um só, sem o corredor do meio, das primeiras fileiras,
       logo atrás do corredor de trás do lance de baixo, até a faixa das seis últimas — na foto, a faixa clara fina da mureta
       e, logo em cima dela, as cadeiras e as caixas das bocas (no meio dos blocos, um sim e outro não, como nas laterais) */
    { dentro: CIMA_D, fora: CIMA_M, h: [11.6, 15.6], fileiras: 12, muretaAlt: 1.1,
      trechos: [
        { de: -38, ate: 38, ...LANCE_CIMA_FUNDO, foco: [0, FOCO_CIMA, 14] },
        { de: 38, ate: 142, ...CIMA_COR, escadasEm: COL, vomitorios: false, frenteDe: FRENTE_CAM, muretaAlt: 0.8, forro: FORRO },
        { de: 142, ate: 218, ...LANCE_CIMA_FUNDO, foco: [180, FOCO_CIMA, 14] },
        { de: 218, ate: 322, ...CIMA_COR, escadasEm: COL, vomitorios: false, frenteDe: FRENTE_CAM, muretaAlt: 0.8, forro: FORRO }] },
    /* a parte de trás, depois do corredor do meio, com as bocas no meio dos blocos, um sim e outro não (a fileira de bocas no
       meio do lance de cima, nas fotos das laterais). Atrás dos gols, nada: ali o lance de cima vem inteiro, de cima */
    { dentro: CIMA_M, fora: CIMA_T, h: [16.4, 26.3], fileiras: 28,
      trechos: [
        { de: -38, ate: 38, tipo: 'vazio' },
        { de: 38, ate: 142, ...CIMA_COR, escadasEm: COL, vomitorios: VOM_CIMA_CX },
        { de: 142, ate: 218, tipo: 'vazio' },
        { de: 218, ate: 322, ...CIMA_COR, escadasEm: COL, vomitorios: VOM_CIMA_CX }] },
    /* e as seis últimas fileiras, atrás do corredor estreito, até o alto, a 29,2 m, debaixo da beira da lona: as escadas no
       meio dos blocos de baixo; metade das cadeiras amarela. (A emenda, numa coluna, onde não há escada) */
    { dentro: CIMA_T, fora: CIMA_F, h: [26.5, 29.2], fileiras: 6, corredorFrente: 1.2, muretaAlt: 0.6,
      trechos: [{ de: COL[14], ate: COL[14] + 360, pinta: pintaTopo, escadasEm: MEIO_COL, vomitorios: false }] }
  ],
  /* A COBERTURA: a lona branca em 60 gomos, um entre cada duas colunas; a boca a uns 37 m (pela foto de trás do gol, com a
     câmera calibrada nas linhas do campo) e a beira de fora a 38,3 m, em cima dos postes — antes a beira ficava a 32 m, encostada
     no prédio, e a IMG_3813 mostra a faixa de céu entre o alto da arquibancada e a lona (23/12/2026); a faixa das placas solares
     na beira de fora; o anel dos mastros a 29% da boca; por baixo, as treliças radiais e a treliça grande da boca, com as luzes */
  coberturasAnel: [{ fora: BEIRA_LONA, dentro: E(81.6, 61.9), angulos: [...COL, COL[0] + 360], h: H_LONA, cai: H_LONA - 37,
    cor: '#f6f5f0', cor2: '#efeee8', corNervura: '#d9d9d2', larguraNervura: 0.2,
    bordaDentro: { larg: 1.6, cor: '#c9ccce' }, corBeiral: '#eeede8',
    /* (as placas solares vão como anel, e não como `bordaFora`, pra beira de pé continuar branca, como na aérea) */
    aneis: [{ f: 0.29, larg: 1.2, cor: '#c7cacb' }, { f: 0.9547, larg: 3.2, cor: SOLAR }],
    trelicasBaixo: { alt: 1.6, cor: '#7f8381', cada: 1, voltas: [0.29], largura: 0.22, param: true }, trelicaBorda: { f: 0, alt: 4, cor: '#bcc0c0' }, beiral: [1.6, 1.2],
    /* (por baixo, a lona é clara, cor de creme: o sol passa por ela — a IMG_3813, do gramado; antes ela saía marrom-escura. E as
       treliças radiais, contra a lona acesa, aparecem escuras) */
    corBaixo: '#ddd4bd', luzBaixo: 0.5 }],
  /* A FACHADA (as cinco fotos de fora, 24/12/2026; as medidas lá em cima, em `FACH_L`): as 60 colunas curvas nos ângulos medidos,
     com a cabeça e a nervura (os retângulos claros que o satélite mostra na beira); entre a arquibancada e as colunas, as
     galerias, com a faixa branca de cada laje e o corredor escuro atrás, e os portões no térreo; no alto, a viga reta, o vão e a
     viga redonda. (`pe` fica só pela escala da cena de dentro, que conta com ele) */
  fachada: { cor: '#d5d0c4',
    pilares: { angulos: COL, pe: 0.9, esp: 1.6, cor: '#e4e0d6', contorno: FACH, perfil: PERFIL_COLUNA, capitel: CAPITEL_COL },
    galerias: { dentro: CIMA_F, fora: FACH_L, pisos: [[5.0, 1.1, 0.8], [7.4, 1.1, 0.4], [10.6, 0.8, 2.0], [14.4, 0.8, 0.9], [19.5, 1.2, 0.9]], esp: 0.6, cor: '#ece9e1', corPiso: '#cfcbc0',
      corFundo: '#3f4346', topo: H_ALTO, passo: 2, tampa: [H_ALTO, 0], faixas: [[0, 3.6, '#6b6f72', 1.4]] },
    perfis: [{ contorno: FACH, pontos: VIGA_RETA, cor: '#e6e2d8', fechado: true }, { contorno: FACH, pontos: VIGA_REDONDA, cor: '#e9e5db', fechado: true }] },
  /* O TÚNEL DOS JOGADORES, no meio do oeste, entre duas escadas: no satélite, a laje clara de 5,8 m que cobre as primeiras 12 m
     do lance de baixo, sem cadeira (as últimas fileiras continuam por trás dela); na mureta, a boca escura dele */
  recortes: [{ tipo: 'plano', u0: -2.9, u1: 2.9, v0: 47.8, v1: 60.5, cor: '#d9d5ca' }],
  blocos: [
    { u: 0, v: 47.72, w: 5.2, d: 0.12, h: 2.3, y: 0.02, cor: '#1e2023', casco: false },
    /* as escadinhas brancas do gramado, uma na frente de cada escada do lance de baixo */
    ...ESC_BAIXO.filter(a => !PORTOES.includes(a) && !TUNEIS.includes(a)).flatMap(escadinha),
    /* as divisórias brancas dos camarotes */
    ...divisorias(38, 142), ...divisorias(218, 322),
    /* os quatro telões pendurados nos cantos, debaixo do anel dos mastros (a IMG_3813, do gramado com a câmera calibrada: o
       telão de 12 m aparece a 39° do eixo, uns 95 m do meio do campo, com o pé a 24 m — logo à frente da beira do lance de cima;
       antes ficavam na boca da cobertura, a 67 m, altos e fora da foto) */
    ...[39.1, 140.9, 219.1, 320.9].map(a => ({ u: 95.5 * Math.cos(a * RAD), v: 94.6 * Math.sin(a * RAD), w: 0.8, d: 12, h: 7.5, y: 24.4, giro: a, cor: '#17181b', cobertura: true })),
    /* o alto da arquibancada: os postes da lona, os pés deles e os blocos bege, a grade do corredor e a viga da beira */
    ...ALTO_ARQ,
    /* os pilares das rampas compridas (um no meio de cada tabuleiro, a cada 12 m) e os das rampas curvas dos cantos */
    ...fila(0.1, 148, 232, 12, rampaH(234, 140), 1.7), ...fila(-16.2, 148, 232, 12, rampaH(234, 140), 1.7),
    ...fila(-2, -232, -148, 12, rampaH(-236, -142), 1.7), ...fila(15.2, -232, -148, 12, rampaH(-236, -142), 1.7),
    ...[...PILARES.RAMPA_B, ...PILARES.RAMPA_C, ...PILARES.RAMPA_E, ...PILARES.RAMPA_F].map(([u, v]) => pilar(u, v, 9.2, 1.3)),
    /* a guarda dos tabuleiros das rampas compridas */
    ...[[-24.4, 188, 99, -90, -0.4], [8.5, 188, 94, -90, 0], [-11.3, -190, 94, 90, 0], [23.4, -190, 96, 90, -0.4]].map(([u, v, w, giro, dy]) =>
      ({ u, v, w, d: 0.3, h: 1.1, y: H_LEQUE + 1.2 + dy, giro, sobe: H_ANEL - H_LEQUE, cor: '#e7e4dc', casco: false })),
    ...LEQUE_D.blocos, ...LEQUE_A.blocos
  ],
  telhados: [
    /* AS RAMPAS COMPRIDAS: dois tabuleiros em cada uma, subindo do leque do acesso até o estádio */
    laje(PARTES.RAMPA_A, H_LEQUE, 1.2, PISO_R, SOBE_N), laje(PARTES.RAMPA_A2, H_LEQUE - 0.4, 1.2, null, SOBE_N), laje(PARTES.RAMPA_D, H_LEQUE, 1.2, PISO_R, SOBE_S), laje(PARTES.RAMPA_D2, H_LEQUE - 0.4, 1.2, null, SOBE_S),
    /* os leques no fim delas */
    laje(PARTES.ACESSO_A, H_LEQUE, 1.2, PISO_R), laje(PARTES.ACESSO_D, H_LEQUE, 1.2, PISO_R), ...LEQUE_D.telhados, ...LEQUE_A.telhados,
    /* AS RAMPAS CURVAS DOS CANTOS, a 10 m, encostadas na fachada */
    laje(PARTES.RAMPA_B, 9.2, 0.9, PISO_R), laje(PARTES.RAMPA_C, 9.2, 0.9, PISO_R), laje(PARTES.RAMPA_E, 9.2, 0.9, PISO_R), laje(PARTES.RAMPA_F, 9.2, 0.9, PISO_R),
    /* o prédio baixo de telhado solar ao lado da rampa A, o prédio de vidro do oeste (com a marquise escura) e as duas torres
       redondas de rampa do lado do Maracanãzinho. (O prédio de vidro, pelas fotos de fora de 24/12/2026: a caixa alta, de vidro
       escuro, fica entre duas colunas — a 7 m e a -8,4 m —, sai só uns 2,5 m da linha das faixas, com as colunas passando na
       frente dela lá em cima, e passa na frente da faixa do anel das rampas, até uns 21 m (a foto do estacionamento, de frente,
       ampliada: o alto da caixa fica logo acima da faixa de 18 a 20 m); o contorno do satélite, na frente, fica baixo e
       claro, como as coberturas brancas que a foto do estacionamento mostra no pé da caixa. Antes era uma caixa só, de 10 m.
       A "árvore" que a lista do satélite dava dentro desse contorno, a -178 m, era a faixa amarela da beira do prédio: com o
       salão baixo ela furava o telhado, e saiu da lista. A caixa alta vai também pros arredores: fica debaixo do terraço do
       alto, longe da rua, e de cima não aparece; o salão baixo e a marquise ficam fora, que a rua passa ali) */
    /* (o prédio de vidro e a marquise não vão pra cena dos arredores: lá a calçada da Eurico Rabelo chegou no lugar deles) */
    laje(PARTES.SOLAR_N, 0, 8, '#4c5a6c'), laje([[-154.5, -7.2], [-150, -7.2], [-150, 5.8], [-154.5, 5.8]], 0, 21.2, '#4f6470'), { ...laje(PARTES.VIDRO, 0, 4.5, '#cdd3d1'), arredores: false }, { ...laje([[-193, -10], [-181, -10], [-181, 9], [-193, 9]], 6.2, 0.5, '#3b3e41'), arredores: false },
    laje(PARTES.TORRE_SO, 0, 9, '#d8d4c9'), laje(PARTES.TORRE_S, 0, 9, '#d8d4c9'),
    laje(PARTES.BILHETERIA_1, 0, 3.2, '#d9d4c7'), laje(PARTES.BILHETERIA_2, 0, 3.2, '#d9d4c7')
  ],
  /* a câmera da aérea de referência (a foto do dono, do lado do Bellini): do alto, de trás da rampa D */
  vista: [30, 175, -500, -15, 0, -95, 33],
  entorno: [
    /* as docas do leste (o pátio de asfalto encostado na fachada) */
    { tipo: 'piso', pts: PARTES.DOCAS, padrao: 'liso', cor: '#6c6d6f' },
    { tipo: 'ruas', lista: RUAS }, { tipo: 'predios', lista: PREDIOS },
    ...EM_VOLTA
  ],
  /* (nota do dono, 14/11/2026: a organizada atrás do gol leste, 0°; o visitante no escanteio sudoeste) */
  jogo: { mandante1: [158, 201], mandante2: [121, 146], mandante3: [81, 119], visitante: [-12, 22], tunelMandante: 0, tunelVisitante: 223 }
};
