/* REI PELÉ (o Trapichão, CRB e CSA, Maceió) — pelas cinco imagens que o dono
   mandou (16/11/2026: "alagoas, vamos pro rei pelé [...] aparentemente o formato
   dele é bem complexo"; três aéreas e dois quadros de um vídeo de drone) e pelo
   satélite (o do Google), que foi o que destrinchou o formato. O rumo do campo,
   164 graus, saiu do contorno do gramado no OpenStreetMap.
   REFEITO EM 26/12/2026 pelo satélite de 8 px/m e pelas quatro fotos da lista que abriram. O alto aparece no satélite 0,18 m pra esquerda e 0,32
   pra baixo por metro (medido nas torres de luz); descontado isso, o U tem os CANTOS EM CURVA LARGA (era um D de quinas), a frente da lateral é
   quase reta e o fundo dela é o arco, com 40 m de fundura no meio e 23 nos lados. Os dois lances de baixo acabam na altura da pista; dali pra
   cima, atrás dos gols, só a laje continua.
   No quadro a lateral em ARCO fica EMBAIXO e a arquibancada RETA em cima.
   São DUAS arquibancadas diferentes em volta de uma pista bege em forma de D:
   · o U, debaixo de uma laje de concreto em balanço, marrom por cima e de beira
     azul, com TRÊS níveis na lateral em arco e só os DOIS de baixo atrás dos
     gols (lá, no lugar do de cima, a galeria das placas de publicidade); a laje
     é alta sobre o arco, DESCE ao longo dos cantos e fica baixa atrás dos gols: as duas de trás do gol são TIRAS RETAS.
     Os gomos da laje têm uma viga em pé entre um e outro.
     Junto da pista, o lance baixo atrás do muro branco; em cima do muro das
     bocas, o segundo lance; e o lance grande de cima, coberto, com as cadeiras
     nas primeiras fileiras e a galeria de pilares no alto (pelas cinco imagens
     de dentro que o dono mandou depois: "Veja essas imagens pra entender
     melhor o jeito do estádio");
   · UMA METADE VERMELHA E A OUTRA AZUL, dividida no meio do campo: as cadeiras
     e as faixas são vermelhas do lado esquerdo (norte, o do CRB) e azuis do
     direito (sul, o do CSA), no U e na arquibancada reta;
   · do outro lado, solta do U, a arquibancada RETA de 138 m: o lance de baixo
     descoberto, de degrau cinza com as ESCADAS PINTADAS (vermelhas nas pontas,
     azuis, brancas no meio), a parede escura do letreiro, e o de cima
     debaixo do mesmo telhado marrom;
   · a grama é um retângulo de pontas redondas, 20 m mais comprida que o campo
     atrás de cada gol; a pista bege fecha reta do lado da arquibancada reta e
     em arco do lado do U;
   · por fora, no canto, a torre de concreto e a cúpula branca do museu.
   ESTIMADO: as alturas; QUANTO DE CADA NÍVEL DO U (a laje esconde as divisas no
   satélite: pus 5,4, 5,5 e 10 m nos fundos e 26 no de cima, no meio do arco); o fosso
   entre o muro da pista e a grade do lance baixo não entrou; as
   torres de luz; onde fica o letreiro (pus no meio do arco, por fora).
   AS TORCIDAS (escolha minha): a do CRB atrás do gol da esquerda, a do CSA
   atrás do gol da direita, a Garra no meio do arco; a visitante na arquibancada
   reta. */
import { POLI, OFFSET, foraDe } from '../medir.mjs';
const RAD = Math.PI / 180;
const A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
const CINZA = '#babdc1', CINZA2 = '#adb0b5', VERM = '#c2343c', AZUL = '#2f6fc4', AZUL_ESC = '#27468f', MARROM = '#5c4038', MARROM2 = '#4f3730', CONC = '#b9b3a6';
/* O U: meia volta dada pelos pontos, espelhada e alisada; em cima ele fecha reto em v = 110, longe do que se usa */
const MEIA = pts => { const p = [...pts.slice().reverse().map(([u, v]) => [-u, v]), ...pts.slice(1)], out = [];
  for (let i = 0; i < p.length - 1; i++) { const q = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]]; for (let k = 0; k < 8; k++) { const t = k / 8, t2 = t * t, t3 = t2 * t; out.push([0, 1].map(c => 0.5 * (2 * q[1][c] + (q[2][c] - q[0][c]) * t + (2 * q[0][c] - 5 * q[1][c] + 4 * q[2][c] - q[3][c]) * t2 + (3 * q[1][c] - q[0][c] - 3 * q[2][c] + q[3][c]) * t3))); } }
  return [...out, p[p.length - 1]]; };
const W = POLI(MEIA([[0, -53.5], [22, -53.5], [40, -53.2], [52.5, -51.8], [60, -49.2], [67.5, -44.7], [73.7, -39.2], [79.2, -32.7], [83, -25.6], [85.8, -17], [87.3, -6], [87.7, 10], [87.7, 40], [87.7, 110]]), 87.7, 53.5);
const FORAO = POLI(MEIA([[0, -93], [15, -92.6], [29, -91], [52, -84], [69.5, -75], [84, -62.6], [93, -52.6], [100, -42], [104.4, -31.6], [107.6, -20], [109.8, -8], [110.8, 9], [111, 40], [111, 110]]), 111, 93);
/* os cortes da volta, em graus vistos do meio, na linha do muro (`W`); `em(d)` leva um deles pra `d` metros atrás */
const TOPO = 31.6, CORTES = [180 - TOPO, 184, 202, 219, 240.7, 270, 299.3, 321, 338, 356, 360 + TOPO], em = (a, d) => { const [u, v] = foraDe(W, a, d), g = A(u, v); return a >= 360 ? g + 360 : g; };
const corta = (c, topo) => ({ ...c, b: Math.min(c.b, topo), raios: c.raios.map((r, i) => { const sn = Math.sin(i * RAD / 2); return sn > 0.05 ? Math.min(r, topo / sn) : r; }) });
/* a pista (fecha reta embaixo da arquibancada reta), a beira do U atrás do fosso, as divisas dos TRÊS níveis e o fundo */
const PISTA = corta(W, 58.1), D1 = 1.6, D2 = 7, D3 = 12.5, BEIRA = OFFSET(W, D1, 89.3, 55), M1 = OFFSET(W, D2, 94.7, 60.5), MEIO = OFFSET(W, D3, 100.2, 66), FUNDO = OFFSET(FORAO, -1, 110, 92);
const DEGRAU = { cor: CINZA, cor2: CINZA2, padrao: 'mosaico', mistura: 0.3, semCadeiras: true, corredor: 14, vomitorios: false };
/* o telhado marrom em gomos, de testeira azul; `larg` é quanto ele avança do fundo pra frente */
/* (é uma LAJE de concreto em balanço, sem treliça, em cima dos pilares da galeria do alto: marrom por cima, de sujeira) */
const TELHA = larg => ({ h: 23.5, larg, avanco: 0.8, cai: 1.2, cor: MARROM, cor2: MARROM2, listras: true, corFrente: AZUL, altFrente: 1.6, corBaixo: '#8f9296', trelica: false, corPilar: '#d9d9d4' });
/* UMA METADE VERMELHA E A OUTRA AZUL (dono, 16/11/2026, com mais um quadro do vídeo: "a arquibancada é um lado azul outro
   lado vermelha"): do meio do campo pra esquerda as cadeiras são vermelhas (o lado do CRB), pra direita azuis (o do CSA) */
const EMBAIXO = cor => ({ ...DEGRAU, corredor: 0, escadaNaBorda: true, faixaTopo: { n: 2, cor } });
const NOMEIO = cor => ({ ...DEGRAU, corredor: 0, escadaNaBorda: true, padrao: 'fracoes', fracoes: [[0.62, cor], [1, CINZA]], espelhoPintado: true });
const EMCIMA = cor => ({ ...DEGRAU, corredor: 0, escadaNaBorda: true, faixaBase: { n: 5, cor }, paredeAtras: true, corFachada: CONC, parapeito: 1.4 });
/* ATRÁS DOS GOLS E NOS CANTOS NÃO HÁ O LANCE DE CIMA (dono, 16/11/2026: "atrás do gol são somente dois lances de arquibancada,
   que são os inferiores que voce desenhou, e a cobertura atrás do gol sofre um declive"): ali fica a galeria, uma laje andável
   com as placas de publicidade no fundo, debaixo da laje baixa */
const GALERIA = { tipo: 'passagem', alt: 9.6, cor: '#aeb0b2', corFachada: CONC };
/* A LAJE DO U, uma peça só: alta sobre o arco (24,5 m), DESCE ao longo dos cantos e fica baixa atrás dos gols (13,8 m, um pouco
   caída pra frente). `s` é quantos graus o ângulo está longe do meio do arco. */
const suave = x => { const k = Math.max(0, Math.min(1, x)); return k * k * (3 - 2 * k); };
const ALTURA_LAJE = ang => { const s = Math.abs(((ang % 360) + 360) % 360 - 270), q = suave((s - 48) / 25), h = 24.5 - 10.7 * q; return [h + 0.6 * q, h + 0.6 - 1.2 * q]; };
/* os trechos do U num nível que começa `d` metros atrás do muro: `tira` nos fundos e nos cantos, `arco` na lateral */
const U = (d, tira, arco) => [...CORTES.slice(0, -1).map((a, i) => ({ de: em(a, d), ate: em(CORTES[i + 1], d), normal: true, ...(i < 3 || i > 6 ? tira(i < 5) : arco(i < 5)) })), { de: em(CORTES[10], d), ate: em(CORTES[0], d) + 360, tipo: 'vazio' }];
/* a arquibancada reta: de u = -68 a u = 70, a frente na beira da pista */
const RETA = b => ({ a: 70, b, r: 0.5 }), RV = 58.05, R0 = A(70, RV), R1 = A(-68, RV);
/* as escadas pintadas da arquibancada reta: onde fica cada uma (em u) e a cor */
const ESC = [[64, VERM], [46, AZUL], [28, AZUL], [10, '#eeeeea'], [-8, '#eeeeea'], [-26, AZUL], [-44, AZUL], [-62, VERM]];

/* A LAJE: a beira de dentro a uns 6 m do muro no arco e 8,3 atrás dos gols; entre um gomo e outro, a viga em pé, mais alta no fundo */
const BOCA = OFFSET(W, a => 8.3 - 2.8 * Math.max(0, -Math.sin(a * RAD)) ** 3, 96, 59), LA0 = 133.4, LA1 = 406.6, NG = 50;
const VIGAS = Array.from({ length: NG + 1 }, (_, i) => LA0 + (LA1 - LA0) * i / NG).map(a => { const p = foraDe(BOCA, a, 0), q = foraDe(BOCA, a, 1), n = [q[0] - p[0], q[1] - p[1]], [hf, hd] = ALTURA_LAJE(a); let L = 0; const raio = (x, y) => { const g = ((Math.atan2(y, x) / RAD + 360) % 360) * 2, k = Math.floor(g), f = g - k; return FORAO.raios[k % 720] * (1 - f) + FORAO.raios[(k + 1) % 720] * f; };
  while (L < 60 && Math.hypot(p[0] + n[0] * L, p[1] + n[1] * L) < raio(p[0] + n[0] * L, p[1] + n[1] * L)) L += 0.25;
  return { de: p, ate: q, esp: 0.45, cor: '#3b2a25', cobertura: true, perfil: [[0.4, hd - 0.2], [L, hf - 0.2], [L, hf + 1.5], [L * 0.6, hd + (hf - hd) * 0.6 + 1.3], [0.4, hd + 0.35]] }; });
/* AS DUAS RAMPAS de concreto, do segundo piso até o pátio, com a mureta vermelha de um lado e a azul do outro */
const RAMPAS = [[[-85.6, -75], [-116, -124], VERM], [[79, -73.4], [121, -125], AZUL]].map(([p, q, cor]) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), d = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], n = [-d[1], d[0]], e = s => [[p[0] + n[0] * s, p[1] + n[1] * s], [p[0] + n[0] * s + d[0], p[1] + n[1] * s + d[1]]], c = (p0, s) => [p0[0] + n[0] * s, p0[1] + n[1] * s];
  return { piso: { pontos: [c(p, -6), c(q, -6), c(q, 6), c(p, 6)], y: 0, h: 0.5, cor: '#8f8b82', cobertura: false, inclina: { de: q, ate: p, dh: 9 } }, lam: [-6, 6].map(s => ({ de: e(s)[0], ate: e(s)[1], esp: 0.35, cor, perfil: [[0, 0], [L, 0], [L, 1.7], [0, 10.7]] })) }; });
/* A BOLA GIGANTE do museu: a meia esfera branca de gomos pretos */
const BOLA = (() => { const [cu, cv] = [105.4, -60.2], R = 7.6, n = 30, m = 10, C = [[90, 0], [28, 0], [28, 72], [28, 144], [28, 216], [28, 288]].map(([e, g]) => [Math.cos(e * RAD) * Math.cos(g * RAD), Math.cos(e * RAD) * Math.sin(g * RAD), Math.sin(e * RAD)]);
  return { cor: (i, j) => { const g = (i + 0.5) / n * 2 * Math.PI, e = (j + 0.5) / m * Math.PI / 2, x = [Math.cos(e) * Math.cos(g), Math.cos(e) * Math.sin(g), Math.sin(e)]; return C.some(c => c[0] * x[0] + c[1] * x[1] + c[2] * x[2] > 0.93) ? '#23252a' : '#f1f1ed'; },
    malha: Array.from({ length: n + 1 }, (_, i) => Array.from({ length: m + 1 }, (_, j) => { const g = i / n * 2 * Math.PI, e = j / m * Math.PI / 2; return [cu + R * Math.cos(e) * Math.cos(g), cv + R * Math.cos(e) * Math.sin(g), 2.6 + R * Math.sin(e)]; })) }; })();
/* as lajes de concreto entre a arquibancada reta e as tiras, com as cobertas de telha laranja */
const LJ = (u0, u1, v0, v1, h, cor) => ({ pontos: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], y: 0, h, cor, cobertura: false });
const LAJOTAS = [LJ(-96, -69, 73, 82, 8.6, '#aaa496'), LJ(72, 95, 76, 84, 8.6, '#b5afa1'), LJ(-80, -76.4, 60, 72, 4, '#c98a62'), LJ(75.6, 79.2, 60, 76, 4, '#c98a62'), LJ(80.4, 95, 60, 72, 3, '#a8a295')];

export default {
  id: 'estadio-rei-pele', nome: 'Rei Pelé', clubes: ['crb', 'csa'], norte: 164.1, vazado: 0.3, folga: 26,
  chao: { cor: '#908d85' },
  campo: { c: 106, l: 70, corMargem: '#4f9a55' },
  corMureta: '#e9e9e4', alambrado: false, muro: { cor: '#e4e4df' },
  aneis: [
    /* a grama de pontas redondas, mais comprida que o campo, a pista bege e o fosso atrás do muro branco */
    { dentro: { a: 56, b: 37.5, r: 1 }, fora: { a: 74, b: 40.5, r: 28 }, h: [0.08, 0.08], fileiras: 2, corredorFrente: 0,
      trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#4f9a55' }] },
    { dentro: { a: 74, b: 40.5, r: 28 }, fora: PISTA, h: [0.12, 0.12], fileiras: 2, corredorFrente: 0,
      trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#c9c1b0', semParede: true }] },
    { dentro: PISTA, fora: BEIRA, h: [0.12, 0.12], fileiras: 2, corredorFrente: 0, trechos: [{ de: CORTES[0], ate: CORTES[10], tipo: 'passagem', cor: '#8f8a80', semParede: true }, { de: CORTES[10], ate: CORTES[0] + 360, tipo: 'vazio' }] },
    /* o U, EMBAIXO: o lance baixo, descoberto, atrás do muro branco da pista */
    { dentro: BEIRA, fora: M1, h: [1.6, 4], fileiras: 6, corredorFrente: 1, trechos: U(D1, v => EMBAIXO(v ? VERM : AZUL), v => EMBAIXO(v ? VERM : AZUL)) },
    /* o U, NO MEIO: o segundo lance, em cima do muro branco das bocas */
    { dentro: M1, fora: MEIO, h: [5.8, 9], fileiras: 7, corredorFrente: 1, corMureta: '#eeeeea', trechos: U(D2, v => NOMEIO(v ? VERM : AZUL), v => NOMEIO(v ? VERM : AZUL)) },
    /* o U, EM CIMA: o lance grande, só na lateral em arco, debaixo da laje alta; nos cantos e atrás dos gols, a galeria */
    { dentro: MEIO, fora: FUNDO, h: [11.2, 20.6], fileiras: 26, corredorFrente: 1.2, corMureta: '#e9e9e4', trechos: U(D3, () => GALERIA, v => EMCIMA(v ? VERM : AZUL_ESC)) },
    /* a arquibancada RETA, do outro lado: o lance de baixo, de degrau cinza, com as ESCADAS PINTADAS — vermelhas nas pontas,
       azuis, e brancas no meio (pelas imagens de dentro; eu tinha lido faixas ao comprido no satélite) */
    { dentro: RETA(RV), fora: RETA(70), reto: true, h: [1.4, 8], fileiras: 16, corredorFrente: 1.2,
      trechos: [
        { de: R0, ate: A(ESC[0][0] + 1.3, RV), ...DEGRAU, corredor: 0 },
        /* (cada escada é um trecho estreito, de 2,6 m, com o degrau pintado: a escada do gerador, de 1,3 m, sumia de longe) */
        ...ESC.flatMap(([u, c], i) => [
          { de: A(u + 1.3, RV), ate: A(u - 1.3, RV), ...DEGRAU, cor: c, cor2: c, mistura: 0, espelhoPintado: true, corredor: 0 },
          { de: A(u - 1.3, RV), ate: A(i + 1 < ESC.length ? ESC[i + 1][0] + 1.3 : -68, RV), ...DEGRAU, corredor: 0 }]),
        { de: R1, ate: R0 + 360, tipo: 'vazio' }] },
    /* e o lance de cima dela, escuro, debaixo do telhado de beira vermelha */
    { dentro: RETA(70), fora: RETA(88.8), reto: true, h: [9.6, 17.6], fileiras: 18, corredorFrente: 1.2, corMureta: '#e9e9e4',
      trechos: [
        { de: A(70, 70), ate: A(-68, 70), ...DEGRAU, cor: '#62656c', cor2: '#585b62', corredor: 15, paredeAtras: true, corFachada: CONC, parapeito: 1.4, corMureta: '#3a3d42',
          cobertura: { ...TELHA(21), h: 22.5, corFrente: VERM, corPilar: '#a9a59a', pelaColuna: true } },
        { de: A(-68, 70), ate: A(70, 70) + 360, tipo: 'vazio' }] }
  ],
  fachada: { cor: CONC },
  /* a laje do U: do alto de uma tira ao alto da outra, passando pelo arco; marrom por cima, cinza por baixo, de beira azul */
  coberturasAnel: [
    { dentro: BOCA, fora: FORAO, de: LA0, ate: LA1, n: NG, normal: true, alturas: ALTURA_LAJE, h: 24.5, cor: MARROM, cor2: MARROM2, nervuras: false, corBaixo: '#8f9296',
      bordaDentro: { larg: 0.9, cor: AZUL }, bordaFora: { larg: 0.8, cor: '#6a4c42' }, beiral: [1.2, 1.6], pilares: { f: 0.86, base: 9.6, cor: '#d9d9d4', esp: 0.5, cada: 1, viga: false } }
  ],
  /* os refletores: os seis postes atrás da arquibancada reta e as duas torres dos cantos do arco */
  refletores: [[-60, 91, 46], [-36, 91, 46], [-12, 91, 46], [12, 91, 46], [36, 91, 46], [60, 91, 46], [-80, -66, 44], [80, -66, 44]],
  lonas: [BOLA],
  laminas: [...VIGAS, ...RAMPAS.flatMap(r => r.lam)],
  telhados: [...RAMPAS.map(r => r.piso), ...LAJOTAS],
  blocos: [
    /* os bancos de reserva, na pista, ao pé do arco */
    ...[[-40, 12, '#e9e9e4'], [-27.6, 4.6, '#e9e9e4'], [-14.4, 17, '#d9a29c'], [1.2, 4.6, '#e9e9e4'], [17.4, 16.6, '#3f5f9a'], [30, 3, '#e9e9e4']].flatMap(([u, w, cor]) => [{ u, v: -42, w, d: 2.2, h: 0.2, y: 2, cor }, { u, v: -43.1, w, d: 0.15, h: 2, cor }]),
    /* o muro branco da pista, em volta do U */
    ...Array.from({ length: 90 }, (_, i) => { const a = CORTES[0] + (CORTES[10] - CORTES[0]) * i / 90, b = CORTES[0] + (CORTES[10] - CORTES[0]) * (i + 1) / 90, p = foraDe(W, a, 0), q = foraDe(W, b, 0); return { u: (p[0] + q[0]) / 2, v: (p[1] + q[1]) / 2, w: Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.1, d: 0.5, h: 1.3, giro: Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD, cor: '#f1f1ed' }; }),
    /* o letreiro na parede escura entre os dois lances da arquibancada reta, virado pro campo */
    { u: 1, v: 69.65, w: 0.4, d: 44, h: 1.5, y: 8.05, cor: '#3a3d42', texto: 'ESTÁDIO REI PELÉ', corTexto: '#d9d9d4', textoFace: true, giro: -90, textoLargura: 0.9, textoAltura: 0.6 },
    /* o placar, no canto, em cima da ponta da tira de trás do gol do lado vermelho */
    { u: -103, v: 84, w: 3, d: 13, h: 8, y: 15.4, cor: '#1c1d20' }, { u: -101.4, v: 84, w: 0.2, d: 11.6, h: 6.6, y: 16.1, cor: '#2b3550' },
    /* as placas de publicidade no fundo da galeria das duas de trás do gol */
    ...[-1, 1].flatMap(sg => ['#d9b62a', '#b3262b', '#8a1f24', '#5a3fa0', '#e9e9e4', '#b3262b', '#d9b62a', '#2f6fc4'].map((cor, i) =>
      ({ u: sg * 109.6, v: 4 + 6.4 * i, w: 0.3, d: 5.8, h: 2.4, y: 10, cor }))),
    /* a torre de concreto ao lado do ginásio, atrás da ponta da arquibancada reta */
    { u: 76, v: 104, w: 7, d: 7, h: 32, cor: '#b3ada0' },
    /* o letreiro da entrada, na faixa branca do lado de fora do arco */
    { u: 0, v: -93.6, w: 0.4, d: 44, h: 3, y: 3.2, cor: '#f1f1ee', texto: 'ESTÁDIO REI PELÉ', corTexto: '#1f5fc0', textoFace: true, giro: -90, textoLargura: 0.92, textoAltura: 0.6 },
    /* a fachada do U: os dois cintos de concreto, a faixa azul e a vermelha e os pilares, no arco e nas tiras */
    ...Array.from({ length: 60 }, (_, i) => { const a = 140.6 + 258.8 * i / 60, b = 140.6 + 258.8 * (i + 1) / 60, p = foraDe(FORAO, a, -0.4), q = foraDe(FORAO, b, -0.4), g = { u: (p[0] + q[0]) / 2, v: (p[1] + q[1]) / 2, w: Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.15, giro: Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD }, lado = p[0] < 0 ? VERM : AZUL;
      return [{ ...g, d: 0.7, h: 1.2, y: 4.6, cor: '#c9c3b6' }, { ...g, d: 0.8, h: 1.4, y: 8.6, cor: lado }, { ...g, d: 0.5, h: 2.4, y: 5.9, cor: '#4b4a48' }, { ...g, u: p[0], v: p[1], w: 0.7, d: 1, h: ALTURA_LAJE(a)[0] - 0.8, y: 0, cor: '#a9a295' }]; }).flat(),
    /* a bola gigante do museu: o prato redondo e a mureta */
    { u: 105.4, v: -60.2, w: 19, d: 19, h: 1.6, redondo: true, cor: '#8f9f94' }, { u: 105.4, v: -60.2, w: 17, d: 17, h: 2.6, redondo: true, cor: '#d9d6cc' },
    /* a antena atrás da reta e a portaria da entrada */
    { u: 2, v: 93, w: 0.5, d: 0.5, h: 52, cor: '#c98f8a' }, { u: -2.6, v: -123, w: 56, d: 5, h: 4, cor: '#8f8b82' }, ...[-31, 25].map(u => ({ u, v: -124.6, w: 4, d: 10, h: 5, cor: '#a9a398' }))
  ],
  /* a câmera do segundo quadro de vídeo do dono: do alto, do lado da arquibancada reta, olhando o arco coberto */
  vista: [30, 40, 78, -20, 4, -60],
  entorno: [
    /* o ginásio atrás da arquibancada reta, a avenida à direita, o pátio dos carros embaixo e as casas */
    { tipo: 'predio', u: 21, v: 164, w: 111, d: 92, h: 17, cor: '#c2baa5' }, { tipo: 'predio', u: -101, v: 117, w: 11, d: 42, h: 7, cor: '#b0a999' }, { tipo: 'predio', u: 110, v: 116, w: 26, d: 36, h: 8, cor: '#b9b1a0' },
    { tipo: 'ruas', cor: '#7b7672', lista: [[15, [[141, -190], [141, 190]]], [8, [[-134, -190], [-134, 190]]], [8, [[-134, 26], [-190, 28]]]] },
    { tipo: 'piso', pts: [[112, 88], [127, 88], [127, 24], [112, 24]], padrao: 'liso', cor: '#7f7f98' }, { tipo: 'piso', pts: [[-110, -92], [-60, -98], [0, -102], [60, -98], [84, -88], [122, -128], [122, -150], [-112, -150]], padrao: 'liso', cor: '#9c958a' },
    { tipo: 'estacionamento', u: 6, v: -112, w: 110, d: 14, cheio: 0.3, cor: '#9c958a' }, { tipo: 'estacionamento', u: 122, v: -8, w: 10, d: 50, cheio: 0.8, cor: '#8d877e' },
    { tipo: 'casas', u: -156, v: 0, nu: 2, nv: 18, passo: 13 }, { tipo: 'casas', u: 172, v: 0, nu: 2, nv: 18, passo: 13 }, { tipo: 'casas', u: 0, v: -168, nu: 16, nv: 1, passo: 15 },
    { tipo: 'arvores', pts: [[112, -31, 7], [154, -60, 9], [154, -44, 8], [142, -30, 5], [142, 6, 5], [142, 40, 5], [-116, 40, 5], [-116, 6, 4], [-66, -100, 4], [-54, 100, 6], [-24, 100, 6]] }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha no satélite): a casa 1, o pátio de baixo; a casa 2, o lado da avenida; a visitante, a passagem do canto de cima à direita. Pra sessão dos arredores */
  entradas: { rumo: 164.1, centro: [-9.6714255, -35.7593757], meioDoCampo: [-66.6, 7], pontos: [{ k: 'entrada', de: 'crb', u: 0, v: -108 }, { k: 'entrada', de: 'crb', u: 108, v: -30 }, { k: 'entrada', de: 'visitante', u: 98, v: 92 }] },
  jogo: { mandante1: [164, 194], mandante2: [-14, 16], mandante3: [250, 290], visitante: [72, 108], tunelMandante: 262, tunelVisitante: 278, folgaPM: 3,
          fracao: { mandante1: 0.78, mandante2: 0.78, mandante3: 0.5, visitante1: 0.5, visitante2: 0.55, visitante3: 0.54 },
          torcidas: { comando_alvirrubro: 'mandante1', garra: 'mandante3', mancha_azul_do_csa: 'mandante2' } }
};
