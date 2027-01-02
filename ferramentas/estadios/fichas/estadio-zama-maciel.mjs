/* ZAMA MACIEL (URT, Patos de Minas) — refeito em 26/12/2026 pelo satélite de perto (8 px/m) e pelas seis fotos da lista que o dono trouxe (duas de
   2026). A ficha antiga tinha a planta trocada: punha a tribuna no canto do LESTE e dizia que o oeste não tinha arquibancada. O satélite mostra o
   contrário, e as fotos batem com ele. O campo corre norte-sul; no quadro o OESTE fica em cima e o NORTE à direita.
   · EM CIMA (oeste), a TRIBUNA no meio: cinco fileiras de cadeira branca, a parede com os escudos, o balcão das cabines e o telhado que sobe pro
     campo, de testeira azul. Dos dois lados, a arquibancada descoberta de 11 m de fundo, de degrau azul, com o corrimão branco e o muro azul;
   · EMBAIXO (leste), a arquibancada COBERTA de ponta a ponta, baixa, de telha velha, colada na rua: é a da Poeira Azul na foto de 2021;
   · À ESQUERDA (sul), o lance estreito de trás do gol, com as letras pintadas no degrau; atrás, os galpões;
   · À DIREITA (norte), sem arquibancada: a tela alta, a árvore grande e as casas; na avenida, a PORTARIA branca e azul.
   ESTIMADO: as alturas, onde fica a portaria (pela largura da rua na foto) e a visitante no sul (a foto de jogo do dono, de 15/11/2026). */
import { MURO as MURAR, PAINEIS } from '../fachada.mjs';
import { PATIO, TORRE } from '../medir.mjs';
const RAD = Math.PI / 180, A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
const AZ = '#2b3fb4', AZ2 = '#24349a', BR = '#eceae5', DEG = '#8b91ad', DEG2 = '#7f86a4', TEL = '#a8968c', TEL2 = '#968178';
const LAT = b => ({ a: 120, b, r: 0.5 }), FUN = a => ({ a, b: 120, r: 0.5 }), OV = 41.6, LV = -39.6, SU = -57.4;
const TERRENO = PATIO([[A(59.6, OV), A(-57, OV), 'v', OV], [A(SU, 22), A(SU, -36), 'u', SU], [A(-57, LV), A(54, LV), 'v', LV]], [-57.4, 58.6, -39.6, 41.6]);
const DEGRAU = { cor: DEG, cor2: DEG2, padrao: 'mosaico', mistura: 0.35, semCadeiras: true, corEspelho: AZ, corMureta: AZ, muretaAlt: 0.8, corEscada: BR, corEspelhoEscada: '#c9c9cc', corredor: 0, vomitorios: false, larguraEscada: 1.5, corLado: AZ, paredeAtras: true, corFachada: AZ };
const OESTE = (u0, u1, fv, esc) => ({ de: A(u0, OV), ate: A(u1, OV), dentro: LAT(OV), fora: LAT(fv), h: [1.5, 5.6], fileiras: 12, ...DEGRAU, parapeito: 1.6, escadasEm: esc.map(u => A(u, OV)) });
/* a tribuna, de u = -12 a 13,4 */
const TU = 0.7, TW = 25.4, ROOF = v => 11.7 - (v - 45) * 0.13;
const CHAPA = [[0.2, (i, j) => i % 2 ? '#a9a298' : '#b0a99f'], [-0.1, '#4c4f57']].map(([d, cor]) => ({ cobertura: true, cor, malha: Array.from({ length: 13 }, (_, i) => [45, 49, 54, 59.6].map(v => [TU - 13.4 + i * 26.8 / 12, v, ROOF(v) + d])) })).concat([-13.4, 13.4].map(s => ({ cobertura: true, cor: AZ, malha: [45, 48, 52, 59.6].map((v, k) => [[TU + s, v, ROOF(v) - [1.5, 1.1, 0.8, 0.6][k]], [TU + s, v, ROOF(v) + 0.3]]) })));
const TESOURA = [-12.6, -7.6, -2.6, 2.4, 7.4, 12.4].map(d => TU + d).flatMap(u => [{ de: [u, 45.4], ate: [u, 46.4], esp: 0.35, cor: '#25306e', cobertura: true, perfil: [[0, 10.1], [4.4, 8.8], [14, 8.8], [14, 9.7], [0, 11.5]] }, { de: [u, 49.4], ate: [u, 50.4], esp: 0.4, cor: BR, cobertura: true, perfil: [[0, 0], [0.5, 0], [0.5, 9], [0, 9]] }]);
/* a grade branca: o corrimão de um trecho reto, em três fios e pilaretes */
const GRADE = (u0, u1, v, y) => [...[0.45, 0.85, 1.2].map(h => ({ u: (u0 + u1) / 2, v, w: u1 - u0, d: 0.07, h: 0.08, y: y + h, cor: BR })), ...Array.from({ length: Math.round((u1 - u0) / 2.4) + 1 }, (_, i, l) => ({ u: u0 + (u1 - u0) * i / Math.round((u1 - u0) / 2.4), v, w: 0.09, d: 0.09, h: 1.25, y, cor: BR }))];
const SOBE = (u, v0, v1, h0, h1) => ({ de: [u, v0], ate: [u, v0 + 1], esp: 0.08, cor: BR, perfil: [[0, h0 + 1.05], [v1 - v0, h1 + 1.05], [v1 - v0, h1 + 1.15], [0, h0 + 1.15]] });
const PORTA = (v, w) => [{ u: 73.3, v, w: 0.2, d: w, h: 2.6, cor: '#222a4a' }];

export default {
  id: 'estadio-zama-maciel', nome: 'Zama Maciel', clubes: ['urt'], norte: 351.8, vazado: 0.3, folga: 24,
  chao: { cor: '#77746e' }, campo: { corMargem: '#4f9353' },
  corMureta: AZ, muro: { cor: AZ }, alambrado: { h: 1.9, cor: '#dfe0e2', corTela: '#dfe0e2', opacidade: 0.1, corBase: AZ, limiar: 1 },
  aneis: [
    { dentro: { a: 56.8, b: 38.6, r: 1 }, fora: TERRENO, h: [0.12, 0.12], trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#8d8a88' }] },
    { dentro: LAT(OV), fora: LAT(53), reto: true, h: [1.5, 5.6], trechos: [
      /* EM CIMA: a arquibancada da direita, a tribuna e a da esquerda */
      OESTE(59.6, 16.4, 53.4, [58.6, 50.4, 36, 17.6]), { de: A(16.4, OV), ate: A(13.4, OV), tipo: 'passagem', cor: '#9a9794', semParede: true },
      { de: A(13.4, OV), ate: A(-12, OV), fora: LAT(46), h: [1.7, 3.9], fileiras: 5, cor: '#eeeeec', cor2: '#e2e3e4', padrao: 'mosaico', mistura: 0.3, celula: 0.6, corDegrau: '#6d7086', corMureta: AZ, muretaAlt: 0.6, corredor: 0, escadasEm: [A(TU, OV)], larguraEscada: 0.8, corEscada: '#b9bac4', vomitorios: false, corLado: AZ },
      { de: A(-12, OV), ate: A(-15.4, OV), tipo: 'passagem', cor: '#9a9794', semParede: true }, OESTE(-15.4, -57, 52.6, [-16.6, -36.5, -55.6]),
      { de: A(-57, OV), ate: A(SU, 22), tipo: 'vazio' },
      /* À ESQUERDA: o lance estreito de trás do gol */
      { de: A(SU, 22), ate: A(SU, -36), dentro: FUN(-SU), fora: FUN(64.2), h: [1, 3.6], fileiras: 7, ...DEGRAU, cor: '#9b9aa0', cor2: '#8e8d94', escadasEm: [A(SU, 8), A(SU, -12)] },
      { de: A(SU, -36), ate: A(-57, LV), tipo: 'vazio' },
      /* EMBAIXO: a coberta, baixa, de ponta a ponta */
      { de: A(-57, LV), ate: A(54, LV), dentro: LAT(-LV), fora: LAT(46.6), h: [1.2, 3.8], fileiras: 7, ...DEGRAU, cor: '#8f9fc0', cor2: '#8495b8', escadasEm: [-55, -34, -12, 10, 32, 52].map(u => A(u, LV)) },
      { de: A(54, LV), ate: A(59.6, OV) + 360, tipo: 'vazio' }
    ] }
  ],
  fachada: { cor: BR },
  telhados: [
    /* a telha velha da coberta do leste, em panos; atrás, a platibanda branca da rua */
    ...Array.from({ length: 37 }, (_, i) => ({ pontos: [[-57 + i * 3, -39.2], [-54 + i * 3, -39.2], [-54 + i * 3, -46.4], [-57 + i * 3, -46.4]], y: 5.6, h: 0.18, cor: i % 2 ? TEL : TEL2, cobertura: true, inclina: { de: [0, -39.2], ate: [0, -46.4], dh: 0.7 } }))
  ],
  lonas: CHAPA,
  laminas: [...TESOURA, ...[16.4, 59.4, -15.4, -56.8].map(u => SOBE(u, 42, 53, 1.6, 5.6)), ...[13.6, -12.2].map(u => SOBE(u, 41.6, 46, 1.7, 3.9)), ...Array.from({ length: 19 }, (_, i) => ({ de: [-56.6 + i * 6.12, -39.3], ate: [-56.6 + i * 6.12, -40.3], esp: 0.18, cor: '#5a6078', cobertura: true, perfil: [[0, 5.2], [7, 5.9], [7, 6.1], [0, 5.6]] }))],
  blocos: [
    /* A RUA (fotos da rua, 03/2026): na avenida, pros dois lados da portaria, o muro de painéis vermelhos e brancos, lisos; nas costas da coberta, as lojas de porta de enrolar azul */
    ...PAINEIS([79.6, -44], [76.4, 34], { n: 16, y: 0, h: 3, vao: 0.03, cores: ['#b8302c', '#b8302c', '#e6e2da', '#a82a27', '#e6e2da', '#b8302c'], esp: 0.35, mais: { casco: false, arredores: false } }), ...PAINEIS([-54, -48.7], [52, -48.7], { n: 16, y: 0.1, h: 2.8, vao: 0.3, cores: ['#2f6fae', '#2a65a0', '#dfe4e6', '#2f6fae'], esp: 0.4 }), ...PAINEIS([-54, -48.6], [52, -48.6], { n: 9, y: 3.3, h: 0.5, vao: 0.3, cores: ['#2f4fa8', '#8d9298', '#c9c4b8'], esp: 1.4 }),
    /* A TRIBUNA: a parede com as portas e os escudos, o balcão, as cabines, a testeira */
    { u: TU, v: 46.6, w: TW, d: 0.6, h: 6.2, cor: '#e6dfd2' }, { u: TU, v: 46.4, w: TW, d: 0.5, h: 0.9, y: 3.9, cor: AZ }, ...[-7.6, 0, 7.6].map(d => ({ u: TU + d, v: 46.1, w: 1.3, d: 0.3, h: 1.3, y: 5, cor: '#3a3f55' })), ...[-10.4, -4, 4, 10.4].map(d => ({ u: TU + d, v: 46.15, w: 1.4, d: 0.3, h: 1.9, y: 4.1, cor: '#30364f' })),
    { u: TU, v: 47.6, w: TW + 0.4, d: 3.6, h: 0.3, y: 6.4, cor: BR, cobertura: true }, { u: TU, v: 45.9, w: TW + 0.4, d: 0.2, h: 1.3, y: 6.5, cor: BR }, ...[-10.4, 10.4].map(d => ({ u: TU + d, v: 45.7, w: 4.8, d: 0.2, h: 1.3, y: 6.5, cor: '#2a2f8f' })), { u: TU, v: 49.6, w: TW, d: 0.4, h: 2.6, y: 6.6, cor: '#3d434e', cobertura: true }, ...Array.from({ length: 9 }, (_, i) => ({ u: TU - 12 + i * 3, v: 49.3, w: 0.35, d: 0.4, h: 2.6, y: 6.6, cor: BR, cobertura: true })),
    { u: TU, v: 57.8, w: TW, d: 0.5, h: 9.6, cor: BR }, ...[-1, 1].map(s => ({ u: TU + s * (TW / 2), v: 52.2, w: 0.4, d: 11.4, h: 6.2, cor: s < 0 ? AZ : BR })), ...[-1, 1].map(s => ({ u: TU + s * (TW / 2), v: 53.6, w: 0.35, d: 8.4, h: 3.4, y: 6.2, cor: BR })),
    { u: TU, v: 44.9, w: 0.2, d: 13.4, h: 1.5, y: 10.4, giro: -90, cor: '#2340b8', texto: 'ZAMA MACIEL', textoFace: true, corTexto: '#f4f4f1', textoLargura: 0.8, textoAltura: 0.62, cobertura: true }, ...[-10.1, 10.1].map(d => ({ u: TU + d, v: 44.9, w: 6.8, d: 0.2, h: 1.5, y: 10.4, cor: '#e3e6ea', cobertura: true })),
    /* os corrimãos brancos da frente e a frase do muro de trás */
    ...GRADE(16.6, 59.4, 41.8, 1.5), ...GRADE(-56.8, -15.6, 41.8, 1.5), { u: 38, v: 53.2, w: 0.15, d: 40, h: 1.1, y: 6, giro: -90, cor: AZ, texto: 'De geração em geração, mais que um clube, uma PAIXÃO!', textoFace: true, corTexto: '#f1f2f4', textoLargura: 0.96, textoAltura: 0.7 }, { u: 38, v: 53.4, w: 43, d: 0.2, h: 0.9, y: 7.2, cor: '#26324a' }, { u: -36, v: 52.8, w: 41, d: 0.2, h: 0.9, y: 7.2, cor: '#26324a' },
    /* as letras no degrau do sul, os bancos de reserva embaixo da tribuna, as cabines brancas dos cantos */
    { u: -60.8, v: -30, w: 3.4, d: 5.6, h: 0.06, y: 3, cor: '#9b9aa0', texto: 'URT', textoTopo: true, corTexto: '#f3f3f0' }, { u: -7, v: 40.9, w: 9, d: 1, h: 1.1, cor: '#1d2452' }, { u: 8.4, v: 40.9, w: 9, d: 1, h: 1.1, cor: '#1d2452' }, { u: -60.4, v: 28, w: 6, d: 4, h: 3.2, cor: BR }, { u: -61, v: 43.4, w: 3, d: 7, h: 3, cor: '#e3e1dc' },
    /* a coberta do leste vista da rua: o muro branco, a platibanda e os painéis lisos da testeira do campo */
    { u: -1.5, v: -47.4, w: 111, d: 1.8, h: 6.8, cor: '#e9e6df' }, { u: -1.5, v: -48.4, w: 111, d: 0.2, h: 1.4, cor: AZ }, ...Array.from({ length: 12 }, (_, i) => ({ u: -52 + i * 9.2, v: -48.5, w: 3, d: 0.2, h: 2.6, y: 0.1, cor: i % 3 ? '#d5d1c8' : '#3a4575' })), ...Array.from({ length: 22 }, (_, i) => ({ u: -54.5 + i * 5.05, v: -39.1, w: 4.9, d: 0.15, h: 0.75, y: 5, cor: ['#e6e6e2', '#25503c', '#f0efeb', '#7c2f30', '#31406e'][i % 5], cobertura: true })),
    /* o norte: a tela alta nos postes e o portão */
    ...Array.from({ length: 10 }, (_, i) => ({ u: 58.2, v: -34 + i * 7.6, w: 0.14, d: 0.14, h: 7, cor: '#2b3a34' })), ...[2.4, 4.6, 6.9].map(y => ({ u: 58.2, v: 0, w: 0.05, d: 69, h: 0.06, y, cor: '#4a5a52' })), { u: 58.6, v: 0, w: 0.2, d: 76, h: 1.8, cor: AZ },
    /* A PORTARIA da avenida: a casa branca de barra azul, a marquise e o pórtico azul com o escudo em cima */
    { u: 70, v: 46, w: 6.4, d: 17, h: 3.6, cor: BR }, { u: 73.3, v: 46, w: 0.1, d: 17, h: 1.2, cor: AZ }, { u: 71.4, v: 46, w: 6, d: 20, h: 0.35, y: 3.6, cor: '#dedcd6' }, { u: 69.4, v: 46, w: 4.6, d: 15, h: 0.6, y: 3.95, cor: '#5a4a44' }, ...PORTA(46, 5), ...PORTA(40.4, 1.8), ...PORTA(51.6, 1.8), ...[38.6, 43.4, 48.6, 53.4].map(v => ({ u: 71.6, v, w: 0.7, d: 0.7, h: 3.8, y: 3.9, cor: AZ })), { u: 71.6, v: 46, w: 0.5, d: 20, h: 0.9, y: 6.2, cor: '#2f56a8' }, { u: 71.7, v: 46, w: 0.5, d: 4.8, h: 3, y: 4.2, cor: '#2f62b8' }, { u: 72, v: 46, w: 0.1, d: 1.7, h: 2, y: 4.7, cor: BR },
    ...[[25, 57], [-27.6, 55], [23.6, -48.6], [-28.6, -48.4]].flatMap(([u, v]) => TORRE(u, v, { h: 22, base: 0.9, topo: 0.7, painel: [3, 2.6], cores: ['#a5644f', '#8f9094'] }))
  ],
  vista: [-14, 6, -34, 2, 5, 46, 66],
  entorno: [
    { tipo: 'ruas', cor: '#6d6a6b', lista: [[11, [[-200, -55], [200, -52]]], [13, [[-88, -160], [-88, 200]]], [13, [[92, -160], [84, 0], [78, 60], [70, 180]]], [8, [[-10, 62], [-14, 170]]]] },
    { tipo: 'predio', u: -67.4, v: -30, w: 7, d: 34, h: 5, cor: '#b9714c', cor2: '#e0dacd' }, { tipo: 'predio', u: -74.4, v: -28, w: 6, d: 36, h: 5, cor: '#a9adb0', cor2: '#d9d9d5' }, { tipo: 'predio', u: -72, v: 17, w: 16, d: 32, h: 7, cor: '#a8a195', cor2: '#dedacf' }, { tipo: 'predio', u: -71.4, v: 47.4, w: 21.6, d: 22, h: 8, cor: '#aba497', cor2: '#e3dfd4' }, { tipo: 'predio', u: -70, v: 68, w: 26, d: 18, h: 6, cor: '#b3b0a8', cor2: '#dcd9d0' },
    { tipo: 'predio', u: 72, v: -34, w: 19, d: 30, h: 5, cor: '#c3b6a0', cor2: '#e0dace' }, { tipo: 'predio', u: 67, v: 28, w: 9, d: 20, h: 5, cor: '#b9b7ae', cor2: '#d9d6cd' }, { tipo: 'arvores', pts: [[72, -5, 11], [66, 2, 7], [-34, 66, 6], [-44, 64, 5], [-24, 70, 5], [60, -50, 5]] },
    { tipo: 'predio', u: 40, v: 70, w: 15, d: 26, h: 7, cor: '#c0baae', cor2: '#dfdbd0' }, { tipo: 'predio', u: 11, v: 72, w: 15, d: 18, h: 5, cor: '#bd7450', cor2: '#e0dacd' },
    { tipo: 'predio', u: 52, v: -78, w: 18, d: 34, h: 8, cor: '#b9b4a8', cor2: '#e0dccf' }, { tipo: 'predio', u: 27, v: -88, w: 29, d: 18, h: 26, cor: '#d8c39a', cor2: '#e6d9bb' }, { tipo: 'predio', u: -10, v: -74, w: 20, d: 22, h: 24, cor: '#cbb89a', cor2: '#ddd0b8' }, { tipo: 'casas', u: -46, v: -78, nu: 4, nv: 2, passo: 14 }, { tipo: 'casas', u: 0, v: -120, nu: 14, nv: 2, passo: 15 }, { tipo: 'casas', u: 10, v: 104, nu: 12, nv: 2, passo: 14 },
    { tipo: 'predio', u: -118, v: -40, w: 40, d: 24, h: 8, cor: '#e9e9e6' }, { tipo: 'predio', u: -132, v: 40, w: 46, d: 50, h: 7, cor: '#b96f48', cor2: '#e0dacd' }, { tipo: 'casas', u: 118, v: 0, nu: 3, nv: 9, passo: 15 }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, a portaria da avenida do norte; a casa 2, a rua do leste, atrás da
     coberta; a visitante, a avenida do sul, no canto. Pra sessão dos arredores */
  entradas: { rumo: 351.8, centro: [-18.5967302, -46.5214399], pontos: [{ k: 'entrada', de: 'urt', u: 76, v: 46 }, { k: 'entrada', de: 'urt', u: 20, v: -50 }, { k: 'entrada', de: 'visitante', u: -80, v: 34 }] },
  jogo: { mandante1: [256, 284], mandante2: [48, 66], mandante3: [108, 124], visitante: [127, 211], tunelMandante: 270, tunelVisitante: 187, folgaPM: 3,
          fracao: { mandante1: 0.84, mandante2: 0.65, mandante3: 0.65, visitante1: 0.8, visitante2: 0.8, visitante3: 0.8 },
          /* (28/12/2026, pedido da junção: o lance de trás do gol tem 4 m de fundo e 58 de comprido, e uma torcida grande sozinha ocupa ele inteiro. O setor da visitante passou a pegar também a
             ponta da arquibancada de cima, de 11 m de fundo: a primeira fica atrás do gol e a segunda ali, com a divisória em u = -35. Escolha minha) */
          lugar: { visitante1: 0.75, visitante2: 0.115, visitante3: 0.05 },
          torcidas: { poeira_azul: 'mandante1' } }
};
