/* ARY DE OLIVEIRA E SOUZA (o Aryzão, Goytacaz, Campos dos Goytacazes) — pelo
   satélite (de antes da pintura azul) e pelas sete fotos de drone que o dono
   mandou (16/11/2026: "Ary de Oliveira e Souza"). O campo corre quase
   norte-sul; no quadro o LESTE fica em cima e o NORTE à esquerda. Não achei
   mapa de setores. Estádio todo pintado de azul, de degrau de cimento, com a
   passagem cinza e a grade ao pé de tudo:
   · EMBAIXO (oeste), a arquibancada principal, COBERTA de telha cinza (76 m):
     na metade do sul, a TRIBUNA, mais alta, de cadeiras em xadrez azul e
     branco, em dois blocos com a boca de entrada no meio e a faixa branca
     ESTÁDIO ARY DE OLIVEIRA E SOUZA · GOYTACAZ F.C. no alto; na metade do
     norte, o degrau azul, com a boca no pé. Depois do fim do telhado ela
     segue descoberta e dobra o canto, descendo até a altura do fundo norte.
   · À ESQUERDA (norte, a rua), a arquibancada baixa de degrau azul.
   · EM CIMA (leste), a arquibancada mais baixa ainda (uns cinco degraus), com
     o muro azul alto atrás, o placar no meio e os postes de luz na frente.
   · À DIREITA (sul), a arquibancada grande de trás do gol, descoberta, reta,
     de degrau azul, com o muro azul em quadros atrás; o canto do leste desce
     em curva pro degrau baixo. Ela acaba antes do canto do oeste.
   · O canto SUDOESTE é aberto: o terreiro de terra, o poste de luz e as
     casinhas brancas de porta azul do clube.
   AS TORCIDAS (escolhas minhas, sem fonte): a Jovem Goyta no degrau azul
   coberto do oeste; a visitante na arquibancada do fundo sul. */
import { MURO as MURAR, PAINEIS } from '../fachada.mjs';
const RAD = Math.PI / 180;
const A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
const AZ = '#2f88de', AZ2 = '#2a7fd4', ESP = '#236fc2', MURO = '#1d5cc0', BR = '#e9ecef', CAD_BR = '#f1f3f5', CAD_AZ = '#2452a6', PISO = '#aaa9a2';
/* a beira do gramado e os fundos: o baixo (leste e norte), o do oeste e o do sul */
const I = { a: 57.4, b: 40.6, r: 4 };
const F_BAIXO = { a: 68.4, b: 48.2, r: 15 }, F_OESTE = { a: 68.4, b: 59.5, r: 15 }, F_SUL = { a: 74.5, b: 46.6, r: 10 };
const DEGRAU = { cor: AZ, cor2: AZ2, padrao: 'mosaico', mistura: 0.3, semCadeiras: true, corEspelho: ESP, corredor: 0, escadaNaBorda: false, vomitorios: false,
  paredeAtras: true, corFachada: MURO };
const BOCA = { larg: 5, fundo: 3, cor: '#16386f', corParapeito: MURO };
const SUL0 = A(57.4, -31) - 360;

export default {
  id: 'estadio-ary-de-oliveira-e-souza', nome: 'Ary de Oliveira e Souza', clubes: ['goytacaz'], norte: 199.4, vazado: 0.3, folga: 24,
  chao: { cor: '#7d7a73' },
  campo: { corMargem: '#4c8f4c' },
  corMureta: MURO, corPiso: PISO, corAlambrado: '#dfe9e2',
  alambrado: { limiar: 3, cor: '#dfe9e2' },
  aneis: [
    { dentro: I, fora: F_BAIXO, reto: true, h: [1, 4], inclinacao: 0.3, fileiras: 8, corredorFrente: 2.6,
      trechos: [
        /* À DIREITA (sul): a arquibancada grande de trás do gol, com a caixa da entrada no pé, perto da curva */
        { ...DEGRAU, de: SUL0, ate: A(57.4, 36.6), fora: F_SUL, h: [1.2, 7.3], inclinacao: 0.36, fileiras: 16, parapeito: 2, vomitorios: { ...BOCA, f: 0, em: [0.94], larg: 3 } },
        /* o canto sudeste, em curva, descendo pro degrau baixo */
        { ...DEGRAU, de: A(57.4, 36.6), ate: A(53.4, 40.6), inclinacao: 0.3, fileiras: 6, parapeito: 2.4 },
        /* EM CIMA (leste): o degrau baixo com o muro azul alto atrás */
        { ...DEGRAU, de: A(53.4, 40.6), ate: A(-53.4, 40.6), inclinacao: 0.27, fileiras: 5, parapeito: 3 },
        /* o canto nordeste */
        { ...DEGRAU, de: A(-53.4, 40.6), ate: A(-57.4, 36.6), inclinacao: 0.29, fileiras: 6, parapeito: 2 },
        /* À ESQUERDA (norte): a arquibancada baixa da rua; a metade de baixo já abre pro fundo do oeste */
        { ...DEGRAU, de: A(-57.4, 36.6), ate: 180, inclinacao: 0.31, fileiras: 8, corFachada: BR },
        { ...DEGRAU, de: 180, ate: A(-57.4, -36.6), fora: F_OESTE, inclinacao: 0.33, fileiras: 9, corFachada: BR },
        /* o canto noroeste: a curva descoberta que sobe até a arquibancada principal */
        { ...DEGRAU, de: A(-57.4, -36.6), ate: A(-53.4, -40.6), fora: F_OESTE, inclinacao: 0.4, fileiras: 14, corFachada: BR },
        /* EMBAIXO (oeste): o degrau azul (coberto de u = -49,6 em diante), com a boca no pé */
        { ...DEGRAU, de: A(-53.4, -40.6), ate: A(-9, -40.6), fora: F_OESTE, h: [1.2, 9.5], inclinacao: 0.44, fileiras: 20, corFachada: BR, vomitorios: { ...BOCA, f: 0, em: [0.5] } },
        /* a escada branca entre o degrau e a tribuna */
        { ...DEGRAU, de: A(-9, -40.6), ate: A(-7.3, -40.6), fora: F_OESTE, h: [1.2, 9.5], inclinacao: 0.44, fileiras: 20, cor: '#d6dade', cor2: '#cdd2d6', corEspelho: '#c3c8cd', corFachada: BR },
        /* a TRIBUNA: mais alta, de cadeiras em xadrez azul e branco, com a boca no meio */
        { de: A(-7.3, -40.6), ate: A(25, -40.6), fora: F_OESTE, h: [3, 9.5], inclinacao: 0.344, fileiras: 15, cor: CAD_BR, cor2: CAD_AZ, padrao: 'blocos', bloco: 1.6, blocoFileiras: 1,
          corEspelho: ESP, corredor: 0, escadaNaBorda: false, vomitorios: { f: 0.15, em: [0.47], larg: 5, fundo: 4, cor: '#a9553b', corParapeito: AZ }, paredeAtras: true, corFachada: BR },
        /* o canto sudoeste, aberto */
        { de: A(25, -40.6), ate: SUL0 + 360, tipo: 'vazio' }
      ] }
  ],
  /* o telhado de telha cinza da arquibancada do oeste (sem sombra nas vistas de conferência) */
  telhados: [{ y: 13.2, h: 0.35, cor: '#a4a6a7', sombra: false, pontos: [[-49.6, -51.2], [26.3, -51.2], [26.3, -64.8], [-49.6, -64.8]] }],
  fachada: { cor: BR },
  /* os postes de luz: quatro na frente do leste e um no terreiro do sudoeste */
  refletores: [[56, 42.5, 18], [33, 42, 18], [1, 42, 18], [-37, 42, 18], [36, -49, 18]],
  blocos: [
    /* A RUA (fotos da rua, 08/2024): a rua do oeste é um prédio branco de três andares com vigas e pilares azul-claros, janelas pequenas e portas de enrolar azuis no térreo; a do norte tem as
       lojas de porta azul debaixo da arquibancada; pro lado do terreiro, o muro branco de portões azuis com a marquise */
    ...PAINEIS([-49, -65], [26, -65], { n: 15, y: 0.1, h: 2.7, vao: 0.22, cores: ['#2f4fae', '#3357b8', '#2f4fae', '#e9eaea'], esp: 0.3 }), ...[3.3, 6.6].map(y => ({ u: -11.7, v: -64.95, w: 75.9, d: 0.5, h: 0.45, y, cor: '#6f96bf' })), ...PAINEIS([-49.6, -65], [26.2, -65], { n: 15, y: 0, h: 9, vao: 0.9, cor: '#6f96bf', esp: 0.6 }), ...[4.4, 7.5].flatMap(y => PAINEIS([-49, -65], [26, -65], { n: 15, y, h: 1.2, vao: 0.66, cor: '#4a5560', esp: 0.3 })),
    ...PAINEIS([-68.4, 34], [-68.4, -34], { n: 14, y: 0.1, h: 2.7, vao: 0.2, cores: ['#2f4fae', '#3357b8', '#c9a24a', '#2f4fae'], esp: 0.4 }), { u: -68.4, v: 0, w: 0.6, d: 70, h: 0.4, y: 3.1, cor: '#6f96bf' },
    ...MURAR([[27, -65.6], [71, -65.6]], 3.4, [[3.4, '#eef0f0']], { pilar: [8, '#dfe2e3'], portoes: [[34, -65.6, 3.4, '#2563b5', 2.6], [41, -65.6, 4, '#2563b5', 2.6], [56, -65.6, 6, '#2563b5', 3]] }), { u: 40, v: -66, w: 24, d: 1.8, h: 0.35, y: 3.5, cor: '#eef0f0', casco: false, arredores: false },
    /* o fundo da arquibancada do oeste, debaixo do telhado: as salas e cabines, com o letreiro pra rua */
    { u: -11.7, v: -62.2, w: 75.9, d: 5.2, h: 13.2, cor: BR },
    { u: -11.7, v: -64.95, w: 0.3, d: 40, h: 1.8, y: 9, cor: MURO, texto: 'GOYTACAZ F.C.', corTexto: '#ffffff', textoFace: true, giro: -90, textoLargura: 0.7, textoAltura: 0.7 },
    /* a faixa branca do alto da tribuna e a fileira de luzes da beirada do telhado */
    { u: 9, v: -59.4, w: 0.3, d: 31, h: 1.6, y: 10.4, cor: '#f1f3f5', texto: 'ESTÁDIO ARY DE OLIVEIRA E SOUZA  ·  GOYTACAZ F.C.', corTexto: '#1f4fa8', textoFace: true, giro: 90, textoLargura: 0.95, textoAltura: 0.5 },
    { u: -11.7, v: -51.1, w: 75.9, d: 0.5, h: 0.45, y: 13.3, cor: '#eef0f2', cobertura: true },
    /* a parede branca da ponta sul da tribuna */
    { u: 25.7, v: -51.5, w: 1.2, d: 17, h: 11, cor: BR },
    /* os bancos de reserva, ao pé da tribuna */
    { u: -15.6, v: -38.4, w: 9.5, d: 2.2, h: 2, cor: '#e6e8e4' }, { u: 18, v: -38.4, w: 12, d: 2.2, h: 2, cor: '#2f5fb5' },
    /* o placar, em cima do muro do leste */
    { u: 4, v: 48.5, w: 7, d: 1, h: 2.4, y: 5.6, cor: '#242c38' },
    /* o canto sudoeste: as casinhas brancas de porta azul do clube */
    { u: 64.5, v: -47, w: 9, d: 30, h: 3.6, cor: BR }, { u: 42, v: -62.5, w: 28, d: 5, h: 3.6, cor: BR },
    { u: 42, v: -59.9, w: 28, d: 0.3, h: 1.2, cor: MURO }
  ],
  /* a câmera da aérea do dono: do alto do leste, com o fundo sul à esquerda e a arquibancada coberta ao fundo */
  vista: [14, 78, 118, 0, 0, -10],
  entorno: [
    /* o terreiro de terra do canto sudoeste */
    { tipo: 'grama', u: 42.5, v: -51.5, w: 31, d: 19, cor: '#b9a98c' },
    /* as quatro ruas em volta, pelo satélite de perto (26/12/2026): a do norte (à esquerda), a do oeste (embaixo), a do leste e a avenida do sul */
    { tipo: 'ruas', cor: '#75716b', lista: [[9, [[-77, -200], [-77, 200]]], [11, [[-220, -73], [220, -73]]], [9, [[-220, 98], [-76, 95], [0, 88], [150, 77]]], [10, [[140, 160], [150, 70], [160, 20], [178, -80]]], [7, [[43, 88], [40, 170]]], [7, [[-138, 40], [-140, -73]]], [7, [[70, -73], [73, -170]]]] },
    { tipo: 'casas', u: -2, v: 58, nu: 9, nv: 1, passo: 13 }, { tipo: 'casas', u: 2, v: 74, nu: 9, nv: 1, passo: 13 }, { tipo: 'casas', u: 104, v: 58, nu: 6, nv: 2, passo: 13 }, { tipo: 'casas', u: -16, v: 114, nu: 7, nv: 2, passo: 14 }, { tipo: 'casas', u: 90, v: 108, nu: 6, nv: 2, passo: 14 }, { tipo: 'casas', u: -128, v: 118, nu: 6, nv: 2, passo: 14 },
    { tipo: 'casas', u: -96, v: -6, nu: 2, nv: 8, passo: 14 }, { tipo: 'casas', u: -124, v: -8, nu: 1, nv: 8, passo: 14 }, { tipo: 'casas', u: -156, v: -34, nu: 1, nv: 5, passo: 14 }, { tipo: 'casas', u: 82, v: -8, nu: 1, nv: 8, passo: 13 }, { tipo: 'casas', u: 100, v: -8, nu: 2, nv: 8, passo: 13 }, { tipo: 'casas', u: 130, v: -8, nu: 2, nv: 8, passo: 13 },
    { tipo: 'casas', u: -20, v: -96, nu: 4, nv: 2, passo: 14 }, { tipo: 'casas', u: 110, v: -98, nu: 5, nv: 3, passo: 14 }, { tipo: 'casas', u: -122, v: -98, nu: 4, nv: 2, passo: 14 }, { tipo: 'predio', u: -60, v: -96, w: 15, d: 30, h: 22, cor: '#39404f', cor2: '#e3dfd3' }, { tipo: 'predio', u: -134, v: 66, w: 12, d: 32, h: 30, cor: '#ddd6c6', cor2: '#b9b2a2' }, { tipo: 'predio', u: 48, v: -126, w: 30, d: 34, h: 9, cor: '#e9e9e6', cor2: '#d5d1c6' }, { tipo: 'predio', u: 52, v: -87, w: 18, d: 9, h: 6, cor: '#dfe2dc', cor2: '#c9c5ba' },
    /* o prédio rosa e azul */
    { tipo: 'predio', u: 18, v: -92, w: 20, d: 20, h: 20, cor: '#c98a92', cor2: '#3f63b5' },
    { tipo: 'arvores', u: -106, v: 76, w: 44, d: 20, n: 26 }, { tipo: 'arvores', u: -66, v: 80, w: 14, d: 16, n: 7 }, { tipo: 'arvores', u: -158, v: 34, w: 26, d: 40, n: 24 }, { tipo: 'arvores', u: -50, v: -72, w: 26, d: 14, n: 10 }, { tipo: 'arvores', u: -14, v: -71, w: 12, d: 10, n: 4 }, { tipo: 'arvores', u: 16, v: 53, w: 15, d: 12, n: 4 }, { tipo: 'arvores', u: -56, v: -122, w: 24, d: 22, n: 12 }, { tipo: 'arvores', pts: [[71, -37, 5], [-72, -18, 4], [-72, -32, 4], [156, -72, 6], [66, -112, 6]] }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, a rua do oeste, atrás da arquibancada coberta; a casa 2, a rua do norte; a
     visitante, o terreiro do canto sudoeste, que dá no fundo sul. Pra sessão dos arredores */
  entradas: { rumo: 199.4, centro: [-21.762325, -41.31634], meioDoCampo: [-1.5, 0.5], pontos: [{ k: 'entrada', de: 'goytacaz', u: -10, v: -69 }, { k: 'entrada', de: 'goytacaz', u: -72, v: 0 }, { k: 'entrada', de: 'visitante', u: 56, v: -68 }] },
  jogo: { mandante1: [225, 252], mandante2: [264, 298], mandante3: [185, 210], visitante: [-24, 28], tunelMandante: 270, tunelVisitante: 0, folgaPM: 3,
          fracao: { mandante1: 0.5, mandante2: 0.5, mandante3: 0.5, visitante1: 0.5, visitante2: 0.55, visitante3: 0.45 },
          torcidas: { jovem_goyta: 'mandante1' } }
};
