/* ARENA DAS DUNAS (América/RN, Natal) — pelas cinco fotos que o dono mandou
   (17/11/2026: "Vamos pro Arena das Dunas. Preste bem atenção nos detalhes que o
   desenho é complexo"; três de dentro e duas aéreas, uma delas de 2014, ainda
   com as arquibancadas provisórias da Copa) e pelo satélite (o do Google). O
   rumo do campo, 174,4 graus (quase de norte a sul), saiu do mapa do
   OpenStreetMap.
   No quadro o lado OESTE, o das pétalas maiores, fica EMBAIXO; o norte, à
   ESQUERDA; o sul, o lado aberto, à DIREITA.
   AS ARQUIBANCADAS, de cadeiras azuis em mosaico de dois tons:
   · o anel de BAIXO dá a volta inteira no campo, sem pista, de cantos redondos;
   · nas DUAS LATERAIS, por cima dele, o anel de CIMA, que acompanha a curva e
     acaba antes dos cantos. Ele é em BLOCOS, um por pétala, mais estreitos no
     fundo: entre um e outro fica a fenda em V, debaixo da faixa translúcida
     que separa duas pétalas (não desce arco nenhum por ela: eu tinha posto
     um, e o dono mandou tirar). No OESTE, entre os
     dois anéis, fica o lance dos CAMAROTES (o vão escuro, a laje branca com as
     cadeiras, o vidro) e a fileira corrida da frente do anel de cima; no
     LESTE, só a faixa lisa de concreto com as portas (o dono corrigiu, com
     quatro recortes de perto: eu tinha feito o anel de cima inteiriço e a
     mesma faixa de vidro dos dois lados);
   · atrás dos DOIS GOLS só existe o anel de baixo, com a esplanada por trás.
   A COBERTURA são as PÉTALAS: cascas brancas soltas, em forma de duna, que
   nascem baixas do lado de fora (são a fachada), sobem abauladas por cima das
   arquibancadas e acabam numa testeira reta sobre o campo; cada uma fica numa
   altura, em degraus, com uma fenda translúcida entre elas. São vinte:
   · OITO no oeste, as mais altas e mais fundas (54 m), as duas do meio no topo;
   · SETE no leste, mais baixas e mais rasas (40 m);
   · DUAS no norte, pequenas, por trás da esplanada: o fundo fica descoberto;
   · TRÊS no sul, quase rentes ao chão, só na borda: o fundo do sul é ABERTO,
     com a tenda branca comprida na esplanada.
   ESTIMADO: todas as alturas (pus 41 m na crista do oeste e 35 na do leste);
   a divisão das pétalas (o satélite inclina o que é alto: as fendas do oeste
   aparecem 18 m deslocadas pro sul, as do leste 11; pus as pétalas com o meio
   no meio do campo); a fundura dos anéis debaixo da cobertura, que o satélite
   não mostra; quantas fileiras; onde ficam os telões (um em cada canto do
   norte); a tenda do sul; as escadas de fora, que pus uma em cada divisa de
   pétala, em dois lances, sem as rampas compridas.
   O QUE MUDOU EM 25/12/2026, pelo satélite de perto (8 px/m) e pelas fotos da lista: O RUMO. O contorno do OpenStreetMap que deu
   174,4 graus não é o do campo; pelas linhas do gramado o rumo é 170,1 e o meio do campo, -5,8268089, -35,2124078. As frentes do
   anel de baixo não são iguais: 71 m do meio no norte, 64,7 no sul, 47,5 nas laterais, com o canto chanfrado e os dois túneis
   grandes nas quinas do sul. O alto anda uns 0,55 m pra direita por metro de altura; tirado isso, as fendas ficam em volta do meio
   do estádio, e cada uma começa num ângulo na boca e acaba noutro no pódio (`angulosFora`). As escadas das fendas, as rampas
   largas do pódio pro chão e as guaritas saíram do satélite, uma a uma. O anel de baixo não tem boca no meio: entra-se por cima.
   AS TORCIDAS (escolha minha): a Máfia Vermelha atrás do gol do norte, com
   apoio no anel de baixo das duas laterais; a visitante atrás do gol do sul. */
import { CURVA, PE, noAng } from '../medir.mjs';
const RAD = Math.PI / 180;
const A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
const AZUL = '#3a72c2', AZUL2 = '#5a98dc', MARINHO = '#2a559f', BRANCO = '#f3f2ec', BRANCO2 = '#ebeae3', CONC = '#c9c9c3';
/* os contornos (retângulos de canto redondo, todos com o canto no mesmo centro) */
const L0 = CURVA([[64.7, 0], [64.6, 20], [64, 36], [58, 43], [52, 46.6], [44, 47.4], [20, 47.6], [0, 47.6], [-20, 47.4], [-44, 46.8], [-54, 45.6], [-61, 42], [-67.6, 36], [-70.4, 20], [-71, 0], [-70.4, -20], [-67.6, -36], [-61, -42], [-54, -45.4], [-44, -46], [-20, -46.4], [0, -46.6], [20, -46.6], [44, -46.4], [52, -45.6], [58, -42.4], [64, -36], [64.6, -20]], 65, 47), L1 = { a: 91, b: 68.5, r: 39 }, U1 = { a: 117, b: 87, forma: 'elipse' };
/* a boca da cobertura, a beira de fora das pétalas e a do pódio (elipses fora do meio: o oeste é mais fundo que o leste) */
const BOCA = { a: 92, b: 61, r: 45 };
const FORA = { a: 134, b: 107, cv: -6, forma: 'elipse' }, PODIO = { a: 137, b: 116, cv: -1.5, forma: 'elipse' };
const CADEIRA = mais => ({ cor: AZUL, cor2: AZUL2, padrao: 'mosaico', mistura: 0.42, pinta: (x, y, rnd) => rnd() < 0.14 ? MARINHO : null, corredor: 12, corEscada: '#c9c2b2', corEspelhoEscada: '#a9a396',
  vomitorios: false, paredeAtras: true, corFachada: '#dcdcd6', corLado: '#dcdcd6', parapeito: 1.1, ...mais });
/* onde o anel de cima começa e acaba em cada lateral */
const C0 = 40, C1 = 140;
const VIDRO = '#3c4856', ESCURO = '#2c3138';
/* os contornos por trás do anel de baixo: `R(d)` fica `d` metros pra fora dele */
const R = d => ({ a: 91 + d, b: 68.5 + d, r: 39 + d });
const ESPLANADA = { tipo: 'passagem', cor: CONC, h: [10.3, 10.3] };
/* um degrau só, estreito, que serve de muro (a faixa escura do vão dos camarotes) */
const LAJE = { padrao: 'mosaico', mistura: 0, semCadeiras: true, espelhoPintado: true, corredor: 0, vomitorios: false, paredeAtras: false };
/* os blocos do anel de cima entre as divisas `angs`: a fenda de 0,8 grau de cada lado (menos nas duas pontas) e o fundo mais estreito */
const BLOCOS = (angs, mais) => angs.slice(0, -1).flatMap((a0, i) => { const a1 = angs[i + 1], g0 = i ? 0.8 : 0, g1 = i < angs.length - 2 ? 0.8 : 0;
  return [...(g0 ? [{ de: a0, ate: a0 + g0, tipo: 'vazio' }] : []),
    { de: a0 + g0, ate: a1 - g1, ...CADEIRA({ fecha: 0.84, corredor: 9, vomitorios: { f: 0.1, cada: 2, larg: 3.6, fundo: 3, corParapeito: '#e4e4df' }, ...mais }) },
    ...(g1 ? [{ de: a1 - g1, ate: a1, tipo: 'vazio' }] : [])]; });
/* AS PÉTALAS: as divisas, em graus (0 é o meio do fundo do sul, 90 o do leste, 180 o do norte, 270 o do oeste), e as alturas
   de cada uma: [a beira de fora, a testeira de dentro, a crista] */
const LESTE = [24, 42, 54, 76.5, 103.5, 126, 138, 152], LESTE_F = [22, 52, 64, 80.5, 99.5, 116, 128, 152], NORTE = [152, 173.5, 189.5];
const OESTE = [189.5, 213, 226, 238, 258, 282, 302, 315, 331], OESTE_F = [189.5, 209, 231, 245, 261.5, 278.5, 295, 309, 331.5], SUL = [-28.5, -9, 6.5, 22];
const ALT_LESTE = ang => { const d = Math.abs(90 - ang); return d < 14 ? [7.4, 33.4, 33.9] : d < 30 ? [7.4, 32.6, 33.1] : d < 50 ? [7.4, 31.4, 32] : ang > 90 ? [7.4, 27, 27.8] : [7.4, 25, 25.8]; };
const ALT_OESTE = ang => { const d = Math.abs(270 - ang); return d < 12 ? [7.4, 38, 38.6] : d < 30 ? [7.4, 37, 37.6] : d < 45 ? [7.4, 35, 35.6] : d < 52 ? [7.4, 32, 32.7] : ang < 270 ? [7.4, 27, 27.8] : [7.4, 29, 29.8]; };
const PETALA = { cor: BRANCO, cor2: BRANCO2, corBaixo: '#f6f7f6', bojo: 0.7 }, FORMA = { fenda: 0.045, curva: 2.3, passos: 12, corFenda: '#c6cdd1' };

/* AS ESCADAS DE FORA: em cada divisa de pétala, a escada larga que desce do pódio pro chão (dois lances, em degraus de caixa) */
const raioE = (ang, c) => { const dx = Math.cos(ang * RAD), dy = Math.sin(ang * RAD), k = dx * dx / (c.a * c.a) + dy * dy / (c.b * c.b), b = -2 * dy * c.cv / (c.b * c.b), q = c.cv * c.cv / (c.b * c.b) - 1;
  return (-b + Math.sqrt(b * b - 4 * k * q)) / (2 * k); };
const noRaio = (ang, d) => { const r = raioE(ang, PODIO) + d; return [r * Math.cos(ang * RAD), r * Math.sin(ang * RAD)]; };
/* nas fendas, a escada que sobe do pódio pro anel de cima; entre elas, as rampas largas de degraus do pódio até o chão, com as duas guaritas brancas no pé */
const ESCADAS = [...LESTE_F.slice(1, -1), ...NORTE, ...OESTE_F.slice(1, -1)].flatMap(ang => { const [u, v] = noRaio(ang, -7); return [{ u, v, w: 13, d: 4.2, h: 0.7, y: 6.4, sobe: 6.4, giro: ang + 180, cor: '#b9b8b2' }, ...[-2.1, 2.1].map(s => ({ u: u - Math.sin(ang * RAD) * s, v: v + Math.cos(ang * RAD) * s, w: 13, d: 0.2, h: 1.7, y: 6.4, sobe: 6.4, giro: ang + 180, cor: '#cfcec8' }))]; });
const RAMPAS = [0, 15.2, 28.9, 40, 74.2, 90, 105.6, 120.7, 139.6, 164.8, 194, 208, 219.8, 243, 254.9, 270, 285.8, 298.5, 320, 329.4, 345.3].flatMap(ang => { const [u, v] = noRaio(ang, 6), g = ang * RAD, em = (d, s) => { const [a, b] = noRaio(ang, d); return [a - Math.sin(g) * s, b + Math.cos(g) * s]; };
  return [{ u, v, w: 13, d: 9.4, h: 0.6, y: 0, sobe: 6.2, giro: ang + 180, cor: '#b3b0a7' }, ...[-1, 1].map(s => { const [a, b] = em(6, s * 4.8); return { u: a, v: b, w: 13, d: 0.3, h: 1.5, y: 0, sobe: 6.2, giro: ang + 180, cor: '#cac8c0' }; }),
    ...[-1, 1].map(s => { const [a, b] = em(16, s * 6.8); return { u: a, v: b, w: 2.6, d: 2.6, h: 2.8, giro: ang, cor: '#f0efea' }; })]; });
/* as plataformas brancas ao pé de cada escada do anel de baixo, com os degraus pro gramado */
const PES = [...[-49, -35, -21, -7, 7, 21, 35, 49].flatMap(u => [[u, 47], [u, -46.4]]), ...[36, 18.7, 0, -19.6, -36].map(v => [-70.6, v]), ...[36, 18.7, -1.5, -20, -36].map(v => [64.6, v])];
const PLATAF = PES.map(([u, v]) => { const a = PE(L0, [u, v]), [x, y] = noAng(L0, a, -1); return { u: x, v: y, w: 2, d: 4.6, h: 1.3, giro: a > 40 && a < 140 ? 90 : a > 220 && a < 320 ? 90 : 0, cor: '#e9e9e4' }; });
const TUNEL = (u, v) => ({ em: PE(L0, [u, v]), larg: 9, fileiras: 13, porta: 4.2, larguraPorta: 8, corParede: '#dcdbd5', corBeira: '#eeeee9', corPiso: '#5f8f84', corPorta: '#23272b' });

export default {
  id: 'estadio-arena-das-dunas', nome: 'Arena das Dunas', clubes: ['america-rn'], norte: 170.1, vazado: 0.3, folga: 26,
  chao: { cor: '#b7ab93' },
  campo: { corMargem: '#4f9a55' },
  corMureta: '#dfe1e2', alambrado: false,
  aneis: [
    /* a grama em volta do campo, até o pé do anel de baixo */
    { dentro: { a: 55.5, b: 37, r: 0.5 }, fora: L0, h: [0.12, 0.12], fileiras: 2, corredorFrente: 0,
      trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#4f9a55' }] },
    /* O ANEL DE BAIXO: a volta inteira */
    { dentro: L0, fora: L1, h: [1.6, 10.2], fileiras: 26, corredorFrente: 1.6,
      normal: true, trechos: [45, 135, 225, 315].map(a => ({ de: a, ate: a + 90, ...CADEIRA({ paredeAtras: false }), escadasEm: PES.map(p => PE(L0, p)), portoes: a === 315 ? [TUNEL(58.6, 42.4), TUNEL(58.6, -41.8)] : a === 45 ? [TUNEL(58.6, 42.4)] : a === 225 ? [TUNEL(58.6, -41.8)] : [] })) },
    /* POR CIMA DELE, NAS DUAS LATERAIS (dono, 17/11/2026, com quatro recortes de perto: "a parte superior é cheia de fendas no
       meio da arquibancada e entre a superior e inferior tem um lance de camarotes de um lado. A outra lateral tem o padrão da
       última imagem"). No OESTE, de baixo pra cima: a faixa escura do vão aberto, a laje branca com as cadeiras dos camarotes,
       o vidro, a fileira corrida da frente do anel de cima e os blocos. No LESTE, só a faixa lisa de concreto com as portas e
       os blocos. Atrás dos gols, a esplanada. */
    { dentro: R(0.15), fora: R(0.3), h: [11.5, 11.6], fileiras: 1, corredorFrente: 0,
      trechos: [{ de: -C0, ate: 360 - C1, ...ESPLANADA }, { de: 360 - C1, ate: 360 - C0, ...LAJE, cor: ESCURO, cor2: ESCURO, corMureta: ESCURO }] },
    { dentro: R(0.3), fora: R(2.2), h: [13.2, 13.7], fileiras: 2, corredorFrente: 0,
      trechos: [{ de: -C0, ate: 360 - C1, ...ESPLANADA }, { de: 360 - C1, ate: 360 - C0, ...CADEIRA({ vomitorios: false, corredor: 0, paredeAtras: false, corMureta: '#e6e6e1' }) }] },
    { dentro: R(2.2), fora: R(4.6), h: [16.2, 17], fileiras: 3, corredorFrente: 0,
      trechos: [{ de: -C0, ate: 360 - C1, ...ESPLANADA }, { de: 360 - C1, ate: 360 - C0, ...CADEIRA({ vomitorios: false, corredor: 0, paredeAtras: false, corMureta: VIDRO }) }] },
    /* o piso de concreto por baixo dos blocos: é ele que aparece nas fendas */
    { dentro: R(4.6), fora: U1, h: [17.3, 17.3], fileiras: 2, corredorFrente: 0,
      trechos: [
        { de: -C0, ate: C0, ...ESPLANADA }, { de: C0, ate: C1, tipo: 'passagem', cor: '#e2e2dd', h: [15.5, 15.5], corMureta: '#cfd0cb' },
        { de: C1, ate: 360 - C1, ...ESPLANADA }, { de: 360 - C1, ate: 360 - C0, tipo: 'passagem', cor: '#e2e2dd', corMureta: '#e6e6e1' }
      ] },
    /* O ANEL DE CIMA, em BLOCOS: um por pétala, mais estreito no fundo, com a fenda em V entre um e outro */
    { dentro: R(4.6), fora: U1, h: [17.4, 27.6], fileiras: 15, corredorFrente: 2.2,
      trechos: [
        { de: -C0, ate: C0, tipo: 'vazio' },
        ...BLOCOS([C0, 54, 76.5, 103.5, 126, C1], { h: [15.6, 26.2], corMureta: '#cfd0cb' }),
        { de: C1, ate: 360 - C1, tipo: 'vazio' },
        ...BLOCOS([360 - C1, 226, 238, 258, 282, 302, 315, 360 - C0], { corMureta: '#e6e6e1' })
      ] },
    /* o pódio de fora, de onde nascem as pétalas */
    { dentro: U1, fora: PODIO, h: [6.6, 6.6], fileiras: 2, corredorFrente: 0, corMureta: '#bdbdb7',
      trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#c4c3bc' }] }
  ],
  fachada: { cor: '#cfcfc9' },
  refletores: [],
  coberturasAnel: [
    { ...PETALA, dentro: BOCA, fora: FORA, angulos: LESTE, angulosFora: LESTE_F, alturas: ALT_LESTE, petalas: { ...FORMA, opacaDe: 0.7, crista: 0.1, testeira: 2.6 } },
    { ...PETALA, dentro: BOCA, fora: FORA, angulos: OESTE, angulosFora: OESTE_F, alturas: ALT_OESTE, petalas: { ...FORMA, opacaDe: 0.55, crista: 0.1, testeira: 2.8 } },
    { ...PETALA, bojo: 0.6, dentro: { a: 104, b: 82, forma: 'elipse' }, fora: { a: 124, b: 99, cv: -6, forma: 'elipse' }, angulos: NORTE, alturas: () => [7.4, 22, 22.6],
      petalas: { ...FORMA, opacaDe: 0, crista: 0.12, testeira: 2.2 } },
    { ...PETALA, bojo: 0.9, dentro: { a: 126, b: 100, cv: -6, forma: 'elipse' }, fora: { a: 137.5, b: 110, cv: -6, forma: 'elipse' }, angulos: SUL, alturas: () => [6.9, 9.4, 10.4],
      petalas: { ...FORMA, opacaDe: 0, crista: 0.4, testeira: 1.6 } }
  ],
  blocos: [
    /* a tenda branca comprida na esplanada do fundo do sul, em cima dos pilares */
    { u: 101.5, v: -3, w: 8.4, d: 71, h: 0.45, y: 14.4, cor: '#e6e2d8' }, ...Array.from({ length: 12 }, (_, i) => ({ u: 101.5, v: -35 + 5.85 * i, w: 8.4, d: 0.25, h: 0.2, y: 14.85, cor: '#cfcabd' })),
    ...[-30, -15, 0, 15, 30].flatMap(v => [98, 105].map(u => ({ u, v: v - 3, w: 0.5, d: 0.5, h: 4.2, y: 10.3, cor: '#d9d9d4' }))),
    /* os telões, debaixo das pétalas dos dois cantos do sul (internas 2, 4 e 5) */
    ...[[-122, 98, 30, 62]].map(([u, v, d, g]) => ({ u, v, w: 4, d, h: 4, y: 6, giro: g - 90, cor: '#c9b64a' })),
    { u: 55, v: 66.5, w: 1.2, d: 12, h: 6, y: 20.6, cor: '#15171b', giro: 54, cobertura: true },
    { u: 55, v: -66.5, w: 1.2, d: 12, h: 6, y: 22, cor: '#15171b', giro: -54, cobertura: true },
    /* as portas escuras da faixa lisa do leste, por baixo dos blocos */
    ...[-45, -30, -15, 0, 15, 30, 45].map(u => ({ u, v: 73, w: 2.6, d: 0.3, h: 2.4, y: 10.4, cor: ESCURO })),
    ...ESCADAS, ...RAMPAS, ...PLATAF,
    /* os bancos de reserva, do lado oeste */
    ...[[-21, 16], [-3, 5], [13, 16], [27, 5]].map(([u, w]) => ({ u, v: -44, w, d: 1.8, h: 2.1, cor: '#dfe5e8' }))
  ],
  /* a câmera da aérea de fora do dono: do alto, pelo lado das pétalas grandes */
  vista: [4, 16, -58, 2, 14, 40, 62],
  entorno: [
    /* as avenidas em volta e a passarela amarela do lado do nordeste, pelo satélite; a terra e a grama do terreno */
    { tipo: 'ruas', cor: '#7f7d7f', lista: [[24, [[-170, 30], [-140, 110], [-110, 150], [-60, 152], [20, 160], [120, 150], [220, 110]]], [9, [[-190, -60], [-150, 30], [-122, 96], [-96, 126]]], [10, [[168, 150], [170, 0], [158, -60], [120, -112], [60, -150]]], [14, [[200, 60], [190, -60], [140, -140]]]] },
    { tipo: 'grama', u: 60, v: 128, w: 26, d: 12, giro: -20, cor: '#7f9a66' }, { tipo: 'grama', u: 178, v: 0, w: 8, d: 150, cor: '#5f8552' },
    { tipo: 'arvores', pts: [[-124, 74, 4], [-130, 64, 5], [-134, 54, 5], [-142, 17, 5], [-140, -22, 5], [-88, -118, 6], [90, -118, 5], [162, 40, 5], [164, 10, 5], [163, -20, 5], [158, -52, 6], [146, -78, 6], [132, -96, 6], [118, -112, 6], [130, 106, 5], [138, 96, 5]] },
    { tipo: 'palmeiras', pts: [[-146, 5], [-154, 5], [-162, 5], [-146, -7], [-154, -7], [-162, -7], [-92, 122], [-84, 124], [-76, 127], [116, 122], [124, 116], [132, 110]], h: 6 },
    { tipo: 'predio', u: -196, v: 110, w: 44, d: 46, h: 10, giro: -62, cor: '#d9d8d2', cor2: '#c9c8c2' }, { tipo: 'predio', u: -150, v: 200, w: 26, d: 22, h: 46, cor: '#d9d2c4', cor2: '#8f8a84' }, { tipo: 'predio', u: 40, v: 206, w: 26, d: 22, h: 60, cor: '#cfc8ba', cor2: '#8f8a84' },
    { tipo: 'estacionamento', u: 186, v: -130, w: 40, d: 60 }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, atrás do gol do norte, pela rampa do lado da passarela; a
     casa 2, no meio da lateral leste; a visitante, atrás do gol do sul. Pra sessão dos arredores (formato das `marcas`) */
  entradas: { rumo: 170.1, centro: [-5.8268089, -35.2124078], pontos: [{ k: 'entrada', de: 'america-rn', u: -147, v: 40 }, { k: 'entrada', de: 'america-rn', u: 0, v: 130 }, { k: 'entrada', de: 'visitante', u: 153, v: 0 }] },
  jogo: { mandante1: [160, 200], mandante2: [72, 108], mandante3: [252, 288], visitante: [-20, 20], tunelMandante: 262, tunelVisitante: 278, folgaPM: 3,
          /* (a fração é medida da beira do campo até a beira do pódio: 0,27 cai no meio do anel de baixo) */
          fracao: { mandante1: 0.27, mandante2: 0.27, mandante3: 0.235, visitante1: 0.27, visitante2: 0.3, visitante3: 0.24 },
          torcidas: { mafia_vermelha: 'mandante1' } }
};
