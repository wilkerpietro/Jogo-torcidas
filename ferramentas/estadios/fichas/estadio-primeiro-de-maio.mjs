/* PRIMEIRO DE MAIO (São Bernardo FC, São Bernardo do Campo) — refeito em 26/12/2026 pelo satélite de perto (8 px/m) e por quatro fotos da lista
   que o dono trouxe (duas de dentro e duas da rua). O campo corre de sudoeste a nordeste: no quadro o NOROESTE (a coberta) fica em cima e o
   NORDESTE (o estacionamento) à direita. O rumo é 47,2 (a ficha tinha 45).
   · As ARQUIBANCADAS em U são SUSPENSAS: a primeira fileira fica a uns 3 m do chão, em cima de uma galeria aberta e escura, com a viga amarela na
     frente. Os blocos pretos têm cadeira escura; os amarelos são de degrau pintado. As escadas são brancas e largas, quatro delas saindo de uma
     boca de moldura branca, e o muro de trás é amarelo, com o CAMPEÃO PAULISTA 2012 SÉRIE A2 no canto da direita;
   · EM CIMA, a COBERTA: o lance reto de 20 m, amarelo e preto, com os dois blocos de cadeira do meio, o telhado claro sobre a metade de trás, o
     teto dos bancos de reserva e o tapete verde na frente; dos dois lados, dois tanques vazios de muro branco;
   · À DIREITA, sem arquibancada: o muro com letras amarelas e o estacionamento;
   · POR FORA, o concreto aparente: as vigas inclinadas em balanço sobre a calçada, a barriga da arquibancada à mostra e, embaixo, a parede e o muro
     amarelos. Na esquina da direita, a PORTARIA de marquise preta.
   ESTIMADO: as alturas. Não achei mapa de setores: a Guerreiros do Tigre nos blocos amarelos e a visitante atrás do gol são escolha
   minha. */
import { CURVA, PE, foraDe, TORRE } from '../medir.mjs';
const RAD = Math.PI / 180, AM = '#dcb35c', AM2 = '#cfa650', AMV = '#d2a63f', PT = '#2a2f3b', PT2 = '#323846', BR = '#ecebe6', CONC = '#a8a398', CONC2 = '#989286', ESC = '#26272a';
const MURO = CURVA([[68, 0], [68, 26], [66.4, 33], [62, 38], [54, 39.8], [0, 39.8], [-54, 39.8], [-62, 38], [-66.4, 33], [-67.6, 26], [-67.6, 0], [-67.6, -24], [-65.6, -30.4], [-61, -35.4], [-54, -37.6], [0, -37.6], [54, -37.6], [61, -35], [66, -29.4], [68, -22]], 68, 40);
const PE0 = CURVA([[72, 0], [72, 30], [71, 40], [66, 45], [58, 46], [0, 46], [-57, 46], [-68, 45], [-73, 40.6], [-73.3, 20], [-73.3, 0], [-73.3, -20], [-72.6, -29], [-70, -34.6], [-65, -39.8], [-58, -42.7], [-50, -43.2], [0, -43.2], [50, -43.2], [58, -42.6], [65.4, -39.4], [71, -34], [74, -27.4], [74.6, -21]], 74, 46);
const FIM = CURVA([[91.6, 0], [90, 30], [86, 52], [74, 64], [59, 66], [0, 66], [-57, 66], [-76, 62], [-86, 52], [-88.6, 40], [-88.6, 0], [-88.6, -24], [-86.8, -34], [-82, -43], [-75, -50.4], [-66, -55.6], [-57, -58.2], [-49, -58.7], [0, -58.7], [52, -58.6], [63, -57.2], [73.6, -52.8], [81.8, -45.8], [87.4, -37], [90.4, -28], [91.2, -20.6]], 92, 66);
const af = (u, v) => PE(PE0, [u, v]), volta = a => a > 343 ? a - 360 : a, H0 = 3, H1 = 11.2;
const BASE = { normal: true, dentro: PE0, fora: FIM, h: [H0, H1], corredor: 0, escadaNaBorda: true, larguraEscada: 1.7, corEscada: BR, corEspelhoEscada: '#d3d2cc', corredorFrente: 1, muretaAlt: 0.9, corMureta: '#6b6350', corLado: AMV, paredeAtras: true, parapeito: 1.5, corFachada: CONC2, paredeDe: 9.6, fileiras: 19 };
const BOCAS = { angulos: [[-73.3, 18.4], [-73.3, -19.8], [-49.6, -43.2], [0.4, -43.2], [51.4, -43.2]].map(p => af(...p)), f: 0.06, larg: 3.2, fundo: 3, cor: '#1b1c1f', corParapeito: BR };
const PRE = { ...BASE, cor: PT, cor2: PT2, padrao: 'mosaico', mistura: 0.3, celula: 0.6, corDegrau: '#4a4e58', vomitorios: BOCAS };
const AMA = { ...BASE, cor: AM, cor2: AM2, padrao: 'mosaico', mistura: 0.3, semCadeiras: true, corEspelho: '#c49a3e', vomitorios: BOCAS };
/* a coberta: mais baixa e reta */
const COB = m => ({ ...BASE, paredeDe: undefined, h: [2.2, 10.6], fileiras: 22, vomitorios: false, corMureta: BR, corLado: CONC, corFachada: '#cfcbc0', parapeito: 0.8, padrao: 'mosaico', mistura: 0.25, ...m });
const CP = COB({ cor: '#33363f', cor2: '#3b3e47', semCadeiras: true, corEspelho: '#2b2e36' }), CA = COB({ cor: AM, cor2: AM2, semCadeiras: true, corEspelho: '#c49a3e' }), CC = COB({ cor: '#6d7486', cor2: '#7a8194', celula: 0.6 }), CD = COB({ cor: '#2f3b52', cor2: '#38445c', celula: 0.6 }), VAZIO = { tipo: 'vazio' };
const DIV = [[[58.4, 46], CP], [[38.6, 46], CA], [[19.8, 46], CP], [[14.4, 46], CD, 0], [[1, 46], CC], [[-13, 46], CA, 0], [[-18, 46], CP], [[-36, 46], CA], [[-57, 46], VAZIO, 0], [[-73, 40.6], AMA, 0], [[-73.3, 18.4], AMA], [[-73.3, 12.8], PRE, 0], [[-73.3, -0.4], PRE], [[-73.3, -19.8], PRE], [[-70.6, -33.6], AMA], [[-61.6, -41.4], AMA], [[-49.6, -43.2], PRE], [[-31.4, -43.2], PRE], [[-14.2, -43.2], PRE], [[0.4, -43.2], AMA], [[19.2, -43.2], AMA], [[36.6, -43.2], AMA], [[51.4, -43.2], PRE], [[66.4, -38.6], PRE], [[73.2, -29.6], PRE], [[74.6, -22.6], VAZIO, 0]]
  .map(([p, t, w]) => ({ a: volta(af(...p)), t, w: w == null ? 1.7 : w })).sort((a, b) => a.a - b.a);
const LANCES = DIV.map((d, i) => ({ ...d.t, de: d.a, ate: i + 1 < DIV.length ? DIV[i + 1].a : DIV[0].a + 360, ...(d.t.tipo ? {} : d.w ? { larguraEscada: d.w } : { escadaNaBorda: false, larguraEscada: 0 }) }));
const C0 = af(58.4, 46), C1 = af(-57, 46), LANCE = LANCES.map(t => t.de >= C0 - 0.01 && t.de < C1 - 0.01 ? { de: t.de, ate: t.ate, tipo: 'vazio' } : t), COBERTA = LANCES.map(t => t.de >= C0 - 0.01 && t.de < C1 - 0.01 ? t : { de: t.de, ate: t.ate, tipo: 'vazio' });

const arco = (c, a0, a1, passo, d, f) => { const n = Math.max(1, Math.round((a1 - a0) / passo)); return Array.from({ length: n }, (_, i) => { const p = foraDe(c, a0 + (a1 - a0) * i / n, d), q = foraDe(c, a0 + (a1 - a0) * (i + 1) / n, d); return f({ u: (p[0] + q[0]) / 2, v: (p[1] + q[1]) / 2, w: Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.08, giro: Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD }, i, a0 + (a1 - a0) * (i + 0.5) / n); }).flat(); };
const U0 = af(-73, 40.4), U1 = af(74.6, -22.8), X0 = PE(FIM, [-88.6, 40]), X1 = PE(FIM, [91.2, -21]);
/* a galeria debaixo do primeiro degrau: o fundo escuro, recuado, os pilares e a viga amarela da frente */
const GALERIA = arco(PE0, U0, U1, 3, 0, (g, i) => [{ ...g, d: 0.5, h: 0.8, y: 2.3, cor: AMV }]).concat(arco(PE0, U0, U1, 3, 5.6, g => [{ ...g, d: 0.2, h: 4.4, cor: ESC }]));
/* por fora: a parede amarela recuada, com as janelas altas, e o muro baixo da calçada com a grade */
const PORFORA = arco(PE0, U0, U1, 3, 9.6, (g, i) => [{ ...g, d: 0.3, h: 3.6, cor: i % 11 === 6 ? '#5a4a2c' : AMV }, { ...g, d: 0.36, h: 0.7, y: 2.7, cor: i % 11 === 6 ? AMV : '#3a362c' }]).concat(arco(FIM, X0, X1, 3, 0.2, g => [{ ...g, d: 0.3, h: 1, cor: AMV }, ...[1.5, 2, 2.5].map(y => ({ ...g, d: 0.04, h: 0.05, y, cor: '#b5b3aa' })), { ...g, w: 0.1, d: 0.1, h: 2.6, cor: '#b5b3aa' }]), arco(FIM, X0, X1, 3, -0.3, g => [{ ...g, d: 0.12, h: 1.5, y: H1, cor: AMV }]), arco(FIM, X0, X1, 6, 0.2, g => [{ ...g, w: 0.12, d: 0.3, h: 3.2, y: 9.5, cor: '#7d776b' }]));
/* as vigas inclinadas em balanço, uma a cada 6 m: o pé atrás da parede amarela, a barriga e a ponta que segura o parapeito */
const VIGAS = (() => { const n = Math.round((U1 - U0) / 5.2); return Array.from({ length: n + 1 }, (_, i) => { const a = U0 + (U1 - U0) * i / n; return { de: foraDe(PE0, a, 0), ate: foraDe(PE0, a, 1), esp: 0.7, cor: '#8f897c', perfil: [[0.4, 1.8], [6.4, 3.4], [6.4, 0], [8.6, 0], [9.4, 3.2], [15.3, 8.8], [15.3, 10.3], [0.4, 2.4]] }; }); })();
/* A PORTARIA da rua de baixo: a marquise preta com o vão em arco, os pilares e o muro amarelo */
const PORTARIA = [{ u: 98, v: -57.4, w: 13, d: 5, h: 1.3, y: 3, cor: '#22232a' }, { u: 98, v: -59.95, w: 5, d: 0.1, h: 0.6, y: 2.9, cor: '#d9d4c4' }, { u: 98, v: -59.97, w: 3.4, d: 0.1, h: 0.35, y: 3.5, cor: '#d9d4c4' }, ...[92.4, 94.6, 101.4].map(u => ({ u, v: -58.6, w: u > 100 ? 4.6 : 0.9, d: 1.4, h: 3, cor: AMV })), { u: 98, v: -58, w: 6, d: 0.1, h: 2.8, cor: '#3b3e44' }, { u: 89.8, v: -58.6, w: 4.6, d: 0.1, h: 2.6, cor: '#4a4e54' }, { u: 85, v: -59.6, w: 5.4, d: 0.3, h: 2.6, cor: AMV }, { u: 112, v: -59, w: 16, d: 0.3, h: 2.8, cor: AMV }];
/* as palavras do muro amarelo, viradas pro campo, do canto da direita pra esquerda de quem olha */
const PALAVRA = (a, w, texto) => { const p = foraDe(FIM, a, -0.45), q = foraDe(FIM, a, -1.45); return { u: p[0], v: p[1], w: 0.15, d: w, h: 1.2, y: 11.3, giro: Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD, cor: AMV, texto, textoFace: true, corTexto: '#2b2a26', textoAltura: 0.82, textoLargura: 0.96 }; };
const moldura = ([u, v]) => { const a = af(u, v), at = (s, d) => { const p = foraDe(PE0, a, d), q = foraDe(PE0, a, d + 1), n = [q[0] - p[0], q[1] - p[1]]; return { u: p[0] - n[1] * s, v: p[1] + n[0] * s, giro: Math.atan2(n[1], n[0]) / RAD }; }; return [-1, 1].map(s => ({ ...at(s * 2, 2.4), w: 4, d: 0.5, h: 1.3, y: 3.6, cor: BR })); };

export default {
  id: 'estadio-primeiro-de-maio', nome: 'Primeiro de Maio', clubes: ['sao-bernardo'], norte: 47.2, vazado: 0.4, folga: 22,
  corEscada: BR, chao: { cor: '#77746c' }, campo: { corMargem: '#4f9353' },
  corMureta: '#d9d6cc', muro: { cor: '#b9b5aa' }, alambrado: { h: 2.2, cor: '#7f8488', corTela: '#8f9498', opacidade: 0.12, corBase: '#d5d2c9', limiar: 1 },
  aneis: [
    { dentro: MURO, fora: PE0, h: [0.12, 0.12], trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#8f8779', semParede: true }] },
    { dentro: PE0, fora: FIM, h: [H0, H1], frenteDe: 2.3, fundoLaje: { esp: 0.7, cor: '#857f73' }, trechos: LANCE },
    { dentro: PE0, fora: FIM, h: [2.2, 10.6], trechos: COBERTA }
  ],
  fachada: { cor: AMV },
  telhados: [
    { pontos: [[-56.6, 57.2], [58.8, 57.2], [58.8, 60.2], [-56.6, 60.2]], y: 13.4, h: 0.35, cor: '#c3c5c4', cobertura: true }, { pontos: [[-56.6, 60.2], [58.8, 60.2], [58.8, 66.4], [-56.6, 66.4]], y: 13.9, h: 0.35, cor: '#dcdad3', cobertura: true, inclina: { de: [0, 60.2], ate: [0, 66.4], dh: -0.7 } },
    { pontos: [[-20.6, 42.4], [19.8, 42.4], [19.8, 45], [-20.6, 45]], y: 2.5, h: 0.2, cor: '#dcdcd7' }],
  laminas: VIGAS.concat(Array.from({ length: 13 }, (_, i) => -55.4 + i * 9.4).map(u => ({ de: [u, 57.4], ate: [u, 58.4], esp: 0.35, cor: '#8f8c84', cobertura: true, perfil: [[0, 12.7], [8.2, 11.6], [8.2, 0], [8.8, 0], [8.8, 12.9], [2.6, 13.8], [0, 13.4]] }))),
  blocos: [
    ...GALERIA, ...PORFORA, ...PORTARIA, ...[[-73.3, 18.4], [-73.3, -19.8], [-49.6, -43.2], [0.4, -43.2], [51.4, -43.2]].flatMap(moldura),
    ...[[-15, 9.6, 'CAMPEÃO'], [-22.4, 10.4, 'PAULISTA'], [-28.4, 5.6, '2012'], [-34, 7.6, 'SÉRIE A2']].map(([a, w, t]) => PALAVRA(a, w, t)),
    /* o tapete verde e os bancos de reserva; o muro branco comprido e os dois tanques vazios */
    { u: -1.4, v: 41.4, w: 58, d: 2.6, h: 0.05, y: 0.14, cor: '#4f9b78' }, { u: -0.4, v: 44.7, w: 40, d: 0.2, h: 2.4, cor: '#3f4550' }, ...[-10.6, 9.6].map(u => ({ u, v: 43.9, w: 17, d: 0.7, h: 0.9, cor: AMV })), ...[-20, -10, 0, 10, 19].map(u => ({ u, v: 42.6, w: 0.15, d: 0.15, h: 2.5, cor: '#d9d9d4' })),
    { u: -65.4, v: 44.8, w: 15.6, d: 0.6, h: 3, cor: '#dedbd2' }, { u: 73.6, v: 44.8, w: 29.6, d: 0.6, h: 3, cor: '#dedbd2' }, { u: 73.4, v: 54.8, w: 30, d: 0.5, h: 3, cor: '#c9c4b8' }, { u: 88.2, v: 49.8, w: 0.5, d: 10.4, h: 3, cor: '#c9c4b8' }, { u: -65.2, v: 53, w: 15, d: 0.5, h: 3, cor: '#c9c4b8' }, { u: -72.8, v: 49, w: 0.5, d: 8.4, h: 3, cor: '#c9c4b8' }, { u: 73.4, v: 49.8, w: 29, d: 9.6, h: 0.08, y: 0.05, cor: '#a9805f' },
    { u: 1, v: 65.6, w: 115, d: 0.4, h: 13, cor: '#d5d1c6' }, ...Array.from({ length: 20 }, (_, i) => ({ u: -53.6 + i * 5.75, v: 65.9, w: 0.6, d: 0.6, h: 13, cor: CONC })), { u: 1, v: 64.2, w: 40, d: 2.6, h: 2.2, y: 10.6, cor: '#5b6166', cobertura: true }, ...[-34.4, 40.4].map(u => ({ u, v: 59, w: 1.4, d: 1.8, h: 1, y: 13.6, cor: BR, cobertura: true })),
    /* À DIREITA: o muro escuro com as letras amarelas e os painéis lisos em cima dele */
    { u: 70.6, v: 8, w: 0.35, d: 60, h: 2.6, cor: '#33343a' }, { u: 70.35, v: 12, w: 0.1, d: 44, h: 1.7, y: 0.5, giro: 180, cor: '#33343a', texto: 'PREFEITURA DE SÃO BERNARDO DO CAMPO', textoFace: true, corTexto: '#d8b04a', textoAltura: 0.8, textoLargura: 0.97 }, ...[-12, -5, 2, 9, 16, 23].map((v, i) => ({ u: 71, v, w: 0.25, d: 6.6, h: 2.2, y: 2.8, cor: ['#d9d7d0', '#8f3b36', '#e4c25a', '#c98a72', '#e9e8e3', '#5b6470'][i] })),
    { u: -57.2, v: 15.2, w: 4.6, d: 4.4, h: 0.5, cor: '#c9b98f' }, { u: -57.2, v: 15.2, w: 3.4, d: 2, h: 0.06, y: 0.5, cor: '#1c1d20' }, { u: 65, v: -11, w: 4, d: 14, h: 0.06, y: 0.12, cor: '#5b9bd0' },
    ...[[-71.6, 52], [76, 60.6], [-79.4, -46.6], [80.4, -53]].flatMap(([u, v]) => TORRE(u, v, { h: 34, base: 2.4, topo: 2.2, painel: [5.6, 6], cores: ['#b9b4a9', '#c5c1b7'] }))
  ],
  vista: [-52, 9, 28, 16, 5, -44, 74],
  entorno: [
    { tipo: 'ruas', cor: '#5b5e66', lista: [[12, [[-200, -66], [-90, -67], [100, -67], [200, -66]]], [9, [[-170, 6], [-130, 34], [-100, 62], [-90, 92], [-92, 160]]], [9, [[-80, -74], [-84, -160]]], [9, [[76, -74], [76, -160]]]] },
    { tipo: 'estacionamento', u: 80, v: 11, w: 15, d: 60, cheio: 0.25, cor: '#7b7d80' }, { tipo: 'quadra', u: 106, v: 27, w: 13, d: 32, cor: '#c9502f' }, { tipo: 'quadra', u: 122, v: 27, w: 13, d: 32, cor: '#c9502f' }, { tipo: 'predio', u: 104, v: -30, w: 14, d: 31, h: 6, cor: '#d9572f', cor2: '#e2dace' }, { tipo: 'predio', u: 130, v: -32, w: 11, d: 42, h: 5, cor: '#c9c1b0', cor2: '#dedace' },
    { tipo: 'piso', pts: [[-76, 140], [-54, 82], [-36, 78], [40, 128], [44, 150], [-76, 150]], padrao: 'liso', cor: '#d8795f' }, { tipo: 'piso', pts: [[-70, 72], [90, 72], [90, 68], [-70, 67]], padrao: 'liso', cor: '#9a938a' },
    { tipo: 'arvores', u: 40, v: 92, w: 90, d: 22, n: 44 }, { tipo: 'arvores', u: 118, v: 62, w: 40, d: 30, n: 22 }, { tipo: 'arvores', u: -20, v: 77, w: 90, d: 6, n: 18 }, { tipo: 'arvores', pts: [[-92, 52, 9], [-84, 48, 7], [-76, 122, 10], [-70, -60, 5], [-30, -62, 4], [-8, -62, 4], [14, -62, 4], [68, -58, 5], [78, -56, 5], [92, 20, 7], [118, -24, 7]] },
    { tipo: 'piso', pts: [[-130, 28], [-100, 28], [-98, -14], [-124, -16]], padrao: 'liso', cor: '#6d7075' }, { tipo: 'predio', u: -95, v: -44, w: 14, d: 20, h: 12, cor: '#bdb8ac', cor2: '#d5d1c6' }, { tipo: 'predio', u: -56, v: -96, w: 28, d: 40, h: 8, cor: '#a9b0b5', cor2: '#d9d7d0' }, { tipo: 'predio', u: -18, v: -98, w: 44, d: 36, h: 8, cor: '#b9bfc3', cor2: '#d9d7d0' }, { tipo: 'arvores', u: 44, v: -104, w: 40, d: 36, n: 22 }, { tipo: 'casas', u: 104, v: -96, nu: 3, nv: 4, passo: 14 }, { tipo: 'casas', u: -120, v: -96, nu: 4, nv: 4, passo: 15 }, { tipo: 'casas', u: -136, v: -20, nu: 3, nv: 3, passo: 14 }, { tipo: 'casas', u: -136, v: 100, nu: 4, nv: 4, passo: 15 },
    { tipo: 'predios', lista: [[-60, -170, 22, 22, 0, 46], [20, -174, 24, 20, 0, 52], [-150, -160, 22, 22, 0, 40]] }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, a rua de baixo, no meio da arquibancada; a casa 2, a portaria de
     marquise preta, na esquina da direita; a visitante, a esquina da esquerda, atrás do gol. Pra sessão dos arredores */
  entradas: { rumo: 47.2, centro: [-23.699938, -46.556386], pontos: [{ k: 'entrada', de: 'sao-bernardo', u: 22, v: -62 }, { k: 'entrada', de: 'sao-bernardo', u: 94, v: -62 }, { k: 'entrada', de: 'visitante', u: -96, v: 34 }] },
  jogo: { mandante1: [276, 298], mandante2: [80, 100], mandante3: [245, 265], visitante: [181, 197], tunelMandante: 287, tunelVisitante: 184, folgaPM: 4,
          fracao: { mandante1: 0.75, mandante2: 0.65, mandante3: 0.75, visitante1: 0.75, visitante2: 0.75, visitante3: 0.75 },
          torcidas: { guerreiros_do_tigre: 'mandante1' } }
};
