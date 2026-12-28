/* FREI EPIFÂNIO (Estádio Municipal Frei Epifânio d'Abadia, Imperatriz) — SEM FOTOS DO DONO. A fachada da entrada, a coberta e o bloco vermelho vêm de
   uma aérea do acervo livre da Wikimedia, sem data; a planta foi medida de novo em 26/12/2026 no satélite de perto (8 px/m). O rumo é 50 e o meio
   do campo fica em (-3,2; 2,3) do contorno do mapa. No quadro a lateral coberta fica EMBAIXO e a entrada à ESQUERDA.
   Quatro arquibancadas coladas no gramado, de fileiras brancas com o piso azulado (de perto; de longe vira azul-claro):
   · EM CIMA, a lateral descoberta, de 100 m por 16, em DOIS lances com o corredor no meio, sete escadas, a boca no meio e o piso largo atrás;
   · nos dois cantos de cima, a CURVA, mais baixa, separada da lateral por uma boca;
   · À ESQUERDA, atrás do gol, a de 13 m, com a boca no meio; por trás dela, pra rua, a FACHADA da entrada, clara com os painéis cor de vinho;
   · À DIREITA, atrás do outro gol, a mais rasa (8,5 m);
   · EMBAIXO, solta das outras, a lateral COBERTA: o telhado claro de 112 m;
   · quatro torres de luz, nos cantos.
   ESTIMADO: as alturas, o bloco vermelho e as cabines debaixo do telhado, os painéis da fachada. AS TORCIDAS (escolha minha): a Força Jovem Cavalina no
   meio da lateral descoberta, com apoio atrás do gol da entrada e na coberta; a visitante atrás do outro gol. */
import { TORRE } from '../medir.mjs';
import { MURO, PAINEIS } from '../fachada.mjs';
const RAD = Math.PI / 180, A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360, DU = 3.2, DV = -2.3;
const FIL = '#dfe3ea', PISO = '#8099c4', AZUL = '#4f9fd6', AZUL2 = '#4491c8', VERMELHO = '#c0463f', VERMELHO2 = '#b33c36', VINHO = '#7a3030', PAREDE = '#dcdcd6', CONC = '#b3a99a';
const R = (a, b) => ({ a, b, r: 0.5 }), UE = -63.8 + DU, UD = 57.5 + DU, VT = 48.6 + DV, VB = -48.4 + DV, us = u => A(u + DU, VT), ve = v => A(UE, v + DV), vd = v => A(UD, v + DV);
const fila = n => (u, v, f) => Math.floor(f * n) % 2 ? FIL : PISO;
const FACE = (f, c) => c === FIL ? '#ccd3df' : c === PISO ? '#6f8bbb' : c;
const ARQ = (n, mais) => ({ cor: FIL, cor2: PISO, padrao: 'mosaico', mistura: 0, semCadeiras: true, espelhoPintado: true, corEspelho: FACE, pintaEm: fila(n), fileiras: n, corEscada: '#a9a7a6', corEspelhoEscada: '#8e8c8c', larguraEscada: 1.4, corredor: 0, vomitorios: false, paredeAtras: true, corFachada: PAREDE, corLado: PAREDE, corMureta: '#c9c3b6', parapeito: 1.1, ...mais });
const BOCA = (angulos, larg = 3, fundo = 5.6) => ({ angulos, f: 0, larg, fundo, cor: '#5b5347', corParapeito: CONC }), NADA = { tipo: 'vazio' };
const PONTA0 = -52.7, PONTA1 = 47.5;
/* a coberta: de v = -48,4 a -62 */
const TELHADO = { h: 13.4, larg: 16.4, avanco: 1.9, cai: -0.8, cor: '#e6e3dd', cor2: '#dcd9d2', listras: true, corBaixo: '#cfcfca', trelica: false, pilares: false, pelaColuna: true };
const CI = R(220, -VB), CF = R(220, -VB + 14), CAD = (u0, u1, cor, cor2) => ({ de: A(u0 + DU, VB), ate: A(u1 + DU, VB), dentro: CI, fora: CF, h: [1.2, 8.2], cor, cor2, padrao: 'mosaico', mistura: 0.35, corEscada: '#d9d9d3', corredor: 12, vomitorios: false, paredeAtras: true, corFachada: PAREDE, corLado: PAREDE, parapeito: 1.1, cobertura: TELHADO });
const bl = (u, v, w, d, h, cor, mais) => ({ u: u + DU, v: v + DV, w, d, h, cor, ...mais }), XF = -76.9;

export default {
  id: 'estadio-frei-epifanio', nome: 'Frei Epifânio', clubes: ['imperatriz'], norte: 50, vazado: 0.3, folga: 22,
  chao: { cor: '#a89682' }, campo: { corMargem: '#528a4d' }, corMureta: '#d9d9d3', alambrado: { cor: '#eef0f0', limiar: 4 },
  aneis: [
    /* o passeio de cimento, da mureta do gramado até o pé das arquibancadas (vem primeiro: o alambrado nasce na beira dele) */
    { dentro: { a: 58, b: 44, r: 1.5 }, fora: { a: 60.7, b: 46.6, r: 1.5 }, reto: true, h: [0.08, 0.08], trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: CONC }] },
    { dentro: R(60.7, 46.4), fora: R(60.7, -VB + 0.2), reto: true, h: [0.08, 0.08], trechos: [{ de: A(-60, -46.4), ate: A(60, -46.4), tipo: 'passagem', cor: '#8f8577' }, { de: A(60, -46.4), ate: A(-60, -46.4) + 360, tipo: 'vazio' }] },
    { dentro: R(60.7, VT), fora: R(73.4, 61.8), reto: true, h: [1.2, 7.8], corredorFrente: 0.8, trechos: [
      /* À DIREITA, atrás do gol: a mais rasa */
      { ...ARQ(9), de: vd(-41) - 360, ate: vd(40.4), dentro: R(UD, 90), fora: R(66 + DU, 90), h: [1.2, 5.2], escadasEm: [27, 12.6, -0.6, -14, -27].map(vd).map(a => a > 180 ? a - 360 : a) },
      /* os dois cantos em curva, mais baixos, e a lateral de dois lances */
      { ...ARQ(9), de: vd(40.4), ate: us(PONTA1), dentro: { a: UD, b: VT - 1, r: 3 }, fora: { a: 66.4 + DU, b: 56 + DV, r: 12 }, h: [1.2, 5.2] },
      { ...ARQ(8), de: us(PONTA1), ate: us(PONTA0), dentro: R(90, VT), fora: R(90, 56 + DV), h: [1.2, 4.6], escadasEm: [34.2, 22.8, 11.4, -4.4, -15.9, -27.4, -39.8].map(us), vomitorios: BOCA([us(-1.8)]), paredeAtras: false, parapeito: 0 },
      { ...ARQ(11), de: us(PONTA0), ate: ve(46), dentro: { a: -UE, b: VT, r: 2 }, fora: { a: 76.4 - DU, b: 61 + DV, r: 14.4 }, h: [1.2, 6.4], vomitorios: BOCA([us(-55.6)]) },
      /* À ESQUERDA, atrás do gol da entrada */
      { ...ARQ(12), de: ve(46), ate: ve(-42.4), dentro: R(-UE, 90), fora: R(76.5 - DU, 90), h: [1.2, 7], escadaNaBorda: true, escadasEm: [32, 19.4, 6.2, -2.4, -16.2, -28].map(ve), vomitorios: BOCA([ve(2)], 6, 4.6) }, { de: ve(-42.4), ate: A(-59.4 + DU, VB), ...NADA },
      /* EMBAIXO, a lateral COBERTA: azul, o bloco vermelho no meio, azul */
      CAD(-59.4, -12, AZUL, AZUL2), CAD(-12, 6, VERMELHO, VERMELHO2), CAD(6, 51.8, AZUL, AZUL2), { de: A(51.8 + DU, VB), ate: vd(-41), ...NADA }] },
    /* o lance de cima da lateral, depois do corredor */
    { dentro: R(90, 56 + DV), fora: R(90, 64.2 + DV), reto: true, h: [4.9, 8.4], corredorFrente: 1, trechos: [{ ...ARQ(8), de: A(PONTA1 + DU, 56 + DV), ate: A(PONTA0 + DU, 56 + DV), escadasEm: [34.2, 22.8, 11.4, -4.4, -15.9, -27.4, -39.8].map(u => A(u + DU, 56 + DV)) }, { de: A(PONTA0 + DU, 56 + DV), ate: A(PONTA1 + DU, 56 + DV) + 360, ...NADA }] }
  ],
  fachada: { cor: PAREDE },
  blocos: [
    /* o piso largo de trás da lateral, com a caixa das escadas */
    bl(-32, 66.2, 41, 3.6, 7.6, '#c6baa8'), bl(22, 66.2, 60, 3.6, 7.6, '#c6baa8'), bl(-7.6, 66.2, 4, 3.4, 5, '#6f6557'),
    /* as cabines, no alto da coberta, debaixo do telhado; os bancos de reserva; as traves de treino */
    bl(-3, -61.6, 56, 1.8, 3, '#e9e9e4', { y: 8.8, cobertura: true }), bl(-3, -60.6, 54, 0.2, 1.5, '#55606c', { y: 9.6, cobertura: true }), bl(-22, -43.8, 13, 1.8, 2, '#dfe3e8'), bl(19, -43.8, 14, 1.8, 2, '#dfe3e8'), bl(-3, -63.4, 111, 0.4, 9, PAREDE), bl(-2, -64.6, 48, 3.4, 3.4, '#cfc8bc'),
    /* A FACHADA da entrada (das fotos da rua, 28/12/2026): a parede branca de pé cinza, o pano alto de tijolinho com o nome em letra preta, a grade de aletas, a marquise de
       metal e os portões; dos dois lados, os panos de tijolinho com o vitral vermelho. Na rua de cima, a outra entrada, de testeira branca */
    bl(XF + 0.2, 2, 0.4, 92, 8, '#dedbd3'), bl(XF - 0.1, 2, 0.3, 92, 3, '#a3a5a8'), bl(XF - 0.6, 2, 1.6, 26, 10.4, '#a9695a'), ...PAINEIS([XF - 1.5 + DU, 14 + DV], [XF - 1.5 + DU, -10 + DV], { n: 14, vao: 0.05, y: 3.4, h: 2.6, cores: ['#d5d2c4', '#c5c2b4'] }), bl(XF - 2, 2, 2.2, 25, 1, '#a9b3bb', { y: 3 }), bl(XF - 1.45, 2, 0.2, 21, 2.9, '#7f8488'), bl(XF - 1.6, 1, 0.2, 5, 2.8, '#23262a'), bl(XF - 1.5, 2, 0.2, 24, 1.8, '#a9695a', { y: 7.4, giro: 180, texto: 'ESTÁDIO  FREI  EPIFÂNIO', corTexto: '#22252a', textoFace: true, textoLargura: 0.92, textoAltura: 0.8 }), ...[-24, 28, 40, -36].flatMap(v => [bl(XF - 0.3, v, 1, 7, 9, '#a9695a'), bl(XF - 0.9, v, 0.2, 5, 4.4, '#b5475a', { y: 3.6 })]),
    bl(-7.6, 69.4, 22, 2.6, 7.4, '#dedbd3'), bl(-7.6, 70.9, 14, 1.6, 3.8, '#ecebe7', { y: 3.6 }), bl(-7.6, 71.8, 0.2, 13, 3.2, '#ecebe7', { y: 3.9, giro: 90, texto: 'ESTÁDIO|FREI EPIFÂNIO', corTexto: '#26282c', textoFace: true, textoLargura: 0.94, textoAltura: 0.84 }), ...PAINEIS([3 + DU, 71 + DV], [-18 + DU, 71 + DV], { n: 5, vao: 0.12, y: 0, h: 3.2, cores: ['#a9acaf', '#8f9396', '#c3c5c6', '#8f9396', '#a9acaf'] }), ...[2.4, -17.6].map(u => bl(u, 70.8, 4, 0.4, 3.2, '#b5475a', { y: 3.8 })),
    /* os cantos: a casa da entrada, os muros e a loja da ponta da direita */
    bl(-73.4, -58.6, 11, 9.6, 4.4, '#c9c0af'), bl(-73.4, -58.6, 3, 9.8, 0.2, '#e6dfcf', { y: 4.4 }), bl(65.4, -45.6, 6, 5.4, 3.4, '#7d706a'), bl(60, -51, 13, 3, 3.2, '#d3c7b0'), bl(60, -58, 9, 9, 3.6, '#cfc9bb', { giro: 36 }), ...[[-49, 71.4, 60, 0], [70.4, 4, 100, 90], [66, 62, 16, -52], [30, 71, 52, 0]].map(([u, v, w, giro]) => bl(u, v, w, 0.4, 3, '#dedcd4', { giro })),
    ...[[-60, 65], [49.6, 63.4], [-44, -66.6], [32, -66.6]].flatMap(([u, v]) => TORRE(u + DU, v + DV, { h: 34, base: 1.2, topo: 1, painel: [5, 3.8], cores: ['#d5d5d0', '#e3e3df'] }))
  ],
  /* a câmera da aérea de referência: do alto, por cima da entrada, olhando o campo ao comprido */
  vista: [-150, 62, 6, 0, 0, 0],
  entorno: [
    { tipo: 'ruas', cor: '#7a6f6a', lista: [[12, [[-220, 82], [0, 73], [220, 62]]], [11, [[-81, -200], [-83, 200]]], [9, [[78, 66], [77, -40], [70, -74]]], [11, [[-220, -62], [-80, -70], [220, -82]]], [9, [[128, -200], [128, 200]]], [7, [[18, 84], [20, 200]]]] },
    { tipo: 'casas', u: -26, v: 100, nu: 6, nv: 2, passo: 13 }, { tipo: 'casas', u: -26, v: 128, nu: 6, nv: 2, passo: 13 }, { tipo: 'casas', u: 74, v: 98, nu: 7, nv: 2, passo: 13 }, { tipo: 'casas', u: 74, v: 126, nu: 7, nv: 2, passo: 13 }, { tipo: 'casas', u: 103, v: -4, nu: 3, nv: 9, passo: 13 }, { tipo: 'casas', u: 152, v: 0, nu: 2, nv: 9, passo: 13 }, { tipo: 'casas', u: 100, v: -110, nu: 3, nv: 5, passo: 13 }, { tipo: 'casas', u: -44, v: -100, nu: 4, nv: 3, passo: 13 }, { tipo: 'casas', u: -112, v: 108, nu: 3, nv: 3, passo: 13 },
    { tipo: 'predio', u: -128, v: 24, w: 66, d: 32, h: 11, cor: '#dedfe0', cor2: '#c9ccd0', giro: 45 }, { tipo: 'predio', u: -137, v: -43, w: 38, d: 28, h: 6, cor: '#e6e6e2', cor2: '#c9c5ba' }, { tipo: 'predio', u: -110, v: -98, w: 48, d: 20, h: 7, cor: '#6d6660', cor2: '#c9c5ba', giro: -28 }, { tipo: 'estacionamento', u: -100, v: -24, w: 16, d: 66, cheio: 0.2, cor: '#726d6a' },
    { tipo: 'arvores', u: -92, v: 36, w: 14, d: 84, n: 34 }, { tipo: 'arvores', u: -138, v: 62, w: 40, d: 16, n: 15 }, { tipo: 'arvores', u: -112, v: -10, w: 22, d: 26, n: 14 }, { tipo: 'arvores', u: -90, v: -44, w: 8, d: 40, n: 8 }, { tipo: 'arvores', u: 36, v: -108, w: 70, d: 48, n: 62 }, { tipo: 'arvores', u: 32, v: -67, w: 34, d: 7, n: 10 }, { tipo: 'arvores', u: -120, v: -78, w: 60, d: 10, n: 15 }, { tipo: 'arvores', u: -110, v: -122, w: 60, d: 18, n: 20 }, { tipo: 'arvores', u: 152, v: -112, w: 34, d: 40, n: 22 }, { tipo: 'arvores', u: 156, v: 2, w: 16, d: 16, n: 6 }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, a fachada da entrada, na avenida da esquerda; a casa 2, a rua de cima, atrás da
     lateral descoberta; a visitante, a rua da direita. Pra sessão dos arredores */
  entradas: { rumo: 50, centro: [-5.525273, -47.488455], meioDoCampo: [-3.2, 2.3], pontos: [{ k: 'entrada', de: 'imperatriz', u: -78, v: 0 }, { k: 'entrada', de: 'imperatriz', u: -4, v: 68 }, { k: 'entrada', de: 'visitante', u: 76, v: -40 }] },
  jogo: { mandante1: [78, 102], mandante2: [165, 195], mandante3: [256, 284], visitante: [-14, 14], tunelMandante: 262, tunelVisitante: 278, folgaPM: 3,
          fracao: { mandante1: 0.62, mandante2: 0.62, mandante3: 0.5, visitante1: 0.6, visitante2: 0.65, visitante3: 0.6 },
          torcidas: { forca_jovem_cavalina: 'mandante1' } }
};
