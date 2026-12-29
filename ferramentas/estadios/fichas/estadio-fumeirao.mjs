/* FUMEIRÃO (Estádio Municipal Coaracy da Mata Fonseca, ASA, Arapiraca) — pelas
   seis fotos que o dono mandou (16/11/2026: "Segue as fotos do fumeirao pra você
   aprimorar"; três aéreas, uma panorâmica e uma foto de dentro, e um postal) e
   pelo satélite (o do Google). A primeira versão tinha saído só do satélite, e
   errada: eu tinha lido a lateral principal como coberta e o lado da rua como
   arquibancada. O rumo do campo, 17,6 graus, saiu do contorno do gramado no
   OpenStreetMap.
   No quadro a lateral principal (a das cabines) fica EM CIMA e o lado da rua, o
   da entrada, à DIREITA.
   Arquibancadas descobertas de degrau pintado de azul-ardósia, com as escadas
   amarelas, o muro branco e as placas de publicidade no alto:
   · EM CIMA, a lateral principal, de 120 m, em DOIS LANCES: o de baixo,
     estreito, junto do campo (os bancos de reserva ficam ao pé dele), a faixa
     branca, e o de cima, maior, em duas metades, com o bloco branco das cabines
     de imprensa no meio;
   · EMBAIXO, a outra lateral, com as três caixas brancas das bocas; no canto da
     direita ela DOBRA EM CURVA, com arquibancada, e continua atrás do gol;
   · À ESQUERDA, atrás do gol, a mais curta (68 m), solta das laterais.
   · À DIREITA, atrás do outro gol, a continuação dela, por cima do prédio da
     entrada: de fora só se veem as placas de publicidade no alto e a fachada
     branca do letreiro ESTÁDIO MUNICIPAL COARACY DA MATA FONSECA (por isso, na
     segunda versão, eu tinha tirado a arquibancada dali; a panorâmica de dentro
     mostra o degrau fazendo a curva).
   ESTIMADO: as alturas; o tom do azul (nas fotos de noite o degrau parece
   cinza); quantas escadas tem a lateral principal (pus como a outra) e o tamanho
   da caixa das cabines; as cores das placas; as torres de luz.
   AS TORCIDAS (escolha minha): a Mancha Negra no meio da lateral das bocas; a
   visitante atrás do gol da esquerda, a única arquibancada de trás do gol. */
import { MURO, PAINEIS } from '../fachada.mjs';
const RAD = Math.PI / 180;
const A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
const AZUL = '#46526e', AZUL2 = '#3e4a64', AMARELO = '#dcb84f', BRANCO = '#ecece8', PRETO = '#26272a';
/* a beira de dentro (o fim da grama) e os fundos de cada lado */
const I = { a: 64, b: 46, r: 0.5 };
const LAT = b => ({ a: 64, b, r: 0.5 }), FUN = a => ({ a, b: 46, r: 0.5 });
/* a que dobra no canto: a mesma beira, de canto redondo (8 m por dentro, 20,5 por fora) */
const IC = { a: 64, b: 46, r: 8 }, FC = { a: 76.5, b: 58.5, r: 20.5 };
const DEGRAU = { cor: AZUL, cor2: AZUL2, padrao: 'mosaico', mistura: 0.25, semCadeiras: true, espelhoPintado: true, corEscada: AMARELO, corredor: 19, vomitorios: false,
  paredeAtras: true, corFachada: BRANCO, parapeito: 1.2 };
/* as placas de publicidade em fila: de (u0, v0) a (u1, v1), a `y` metros do chão */
const CORES = ['#e9e9e4', '#1d2c5e', '#b3262b', '#26272a', '#d9b62a', '#e9e9e4', '#2f6fc4', '#8a1f24'];
const PLACAS = (u0, v0, u1, v1, y, cada = 9) => { const L = Math.hypot(u1 - u0, v1 - v0), n = Math.max(1, Math.round(L / cada)), giro = Math.atan2(v1 - v0, u1 - u0) / RAD;
  return Array.from({ length: n }, (_, i) => ({ u: u0 + (u1 - u0) * (i + 0.5) / n, v: v0 + (v1 - v0) * (i + 0.5) / n, w: L / n - 0.8, d: 0.25, h: 1.5, y, cor: CORES[i % CORES.length], giro })); };

export default {
  id: 'estadio-fumeirao', nome: 'Fumeirão', clubes: ['asa'], norte: 17.6, vazado: 0.3, folga: 24,
  chao: { cor: '#a39a86' },
  campo: { corMargem: '#4f9a55' },
  corMureta: BRANCO, corAlambrado: '#d9dcdf',
  aneis: [
    /* a grama em volta do campo, até o pé das arquibancadas */
    { dentro: { a: 55.5, b: 37, r: 0.5 }, fora: I, reto: true, h: [0.12, 0.12], fileiras: 2, corredorFrente: 0,
      trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#4f9a55' }] },
    /* a lateral principal tem DOIS LANCES (dono, 16/11/2026, com o postal de novo: "A arquibancada das cabines de imprensa tem
       dois lances de arquibancada"): este é o de BAIXO, estreito, junto do campo; no mesmo anel, a de trás do gol da esquerda */
    { dentro: I, fora: LAT(51.2), reto: true, h: [1.2, 3.6], fileiras: 5, corredorFrente: 1.2,
      trechos: [
        { de: 0, ate: A(62, 46), tipo: 'vazio' },
        { de: A(62, 46), ate: A(-58, 46), ...DEGRAU, paredeAtras: false },
        { de: A(-58, 46), ate: A(-64, 38), tipo: 'vazio' },
        /* À ESQUERDA, atrás do gol: a mais curta, solta das laterais */
        { de: A(-64, 38), ate: A(-64, -30), fora: FUN(77), h: [1.6, 8], fileiras: 13, ...DEGRAU, corredor: 15, paredeDe: 7, fundoLaje: { esp: 0.7, cor: '#8f897e' }, corFachada: '#8d887e', corLado: '#a5a096' },
        { de: A(-64, -30), ate: 360, tipo: 'vazio' }
      ] },
    /* e o lance de CIMA da lateral principal, atrás da faixa branca, em duas metades, com o bloco das cabines no meio */
    { dentro: LAT(51.2), fora: LAT(60.6), reto: true, h: [5.6, 10.2], fileiras: 9, corredorFrente: 1.2, corMureta: BRANCO,
      trechos: [
        { de: 0, ate: A(62, 51.2), tipo: 'vazio' },
        { de: A(62, 51.2), ate: A(12, 51.2), ...DEGRAU },
        { de: A(12, 51.2), ate: A(-10, 51.2), tipo: 'vazio' },
        { de: A(-10, 51.2), ate: A(-58, 51.2), ...DEGRAU },
        { de: A(-58, 51.2), ate: 360, tipo: 'vazio' }
      ] },
    /* a lateral das bocas, a CURVA do canto e a de trás do gol da direita: uma arquibancada só, que dobra (dono, 16/11/2026, com
       a panorâmica de novo: "Observe que tem uma curva com arquibancada") */
    { dentro: IC, fora: FC, reto: true, h: [2, 8.4], fileiras: 13, corredorFrente: 1.6,
      trechos: [
        /* À DIREITA, atrás do gol, por cima do prédio da entrada */
        { de: A(64, -38) - 360, ate: A(64, 38), ...DEGRAU, corredor: 15 },
        { de: A(64, 38), ate: A(-50, -46), tipo: 'vazio' },
        /* EMBAIXO, a lateral das três bocas, de caixa branca */
        { de: A(-50, -46), ate: A(56, -46), ...DEGRAU, vomitorios: { em: [0.2, 0.5, 0.8], f: 0.22, larg: 4.6, fundo: 3.4, cor: '#2b6f73', corParapeito: '#f1f3f0' } },
        /* a curva do canto, em leque */
        { de: A(56, -46), ate: A(64, -38), ...DEGRAU, corredor: 0 }
      ] }
  ],
  fachada: { cor: BRANCO },
  laminas: Array.from({ length: 12 }, (_, i) => ({ de: [-73, 37 - i * 6], ate: [-74, 37 - i * 6], esp: 0.4, cor: '#a9a59b', perfil: [[-0.3, 0], [0.3, 0], [0.3, 3.4], [4, 6.6], [4, 7.4], [-0.3, 4.4]] })),
  refletorTipo: 'concreto', refletores: [[-40, 64, 28], [40, 64, 28], [-40, -63, 28], [40, -63, 28]],
  blocos: [
    /* (das fotos da rua, 28/12/2026) à esquerda, o muro de cimento com o portão de grade, na frente do degrau aberto; à direita, o muro cinza comprido e a testa creme */
    ...MURO([[-84, 58], [-84.6, 4], [-84.4, -46], [-60, -62]], 3, [[3, '#a8a59f']], { portoes: [[-84.6, 6, 6, '#d5d8da', 2.7]] }), ...[0, 1, 2].map(k => ({ u: -85.4 - k * 0.5, v: 6, w: 0.6, d: 8, h: 0.6 - k * 0.2, cor: '#b3afa6' })),
    ...MURO([[81, 62], [81.4, 0], [80, -44], [70, -60]], 3.6, [[3.6, '#b3aeaa']], { portoes: [[81, 40, 5, '#d9dbdc', 3.2]] }), { u: 77.4, v: 0, w: 1.6, d: 76, h: 1.9, y: 6.6, cor: '#dcd5c2' },
    /* a caixa branca das cabines, no alto da lateral principal, no meio */
    { u: 1, v: 55.9, w: 22, d: 9.4, h: 10.4, cor: BRANCO }, { u: 1, v: 51.1, w: 20.6, d: 0.2, h: 1.5, y: 7.2, cor: '#27303c' },
    { u: 1, v: 55.6, w: 23.4, d: 10.4, h: 0.3, y: 10.4, cor: '#d9dcdf' },
    /* os bancos de reserva, ao pé dela */
    ...[-24, -6, 12, 30].map(u => ({ u, v: 43.4, w: 8, d: 2.2, h: 2.1, cor: '#1d2c5e' })),
    /* as placas de publicidade no alto das três arquibancadas */
    ...PLACAS(-48, -58.6, 60, -58.6, 9.6), ...PLACAS(-76.6, -28, -76.6, 36, 9.2), ...PLACAS(-56, 60.4, -12, 60.4, 11.4), ...PLACAS(14, 60.4, 60, 60.4, 11.4),
    /* o lado da entrada: as placas no alto da arquibancada, que de fora escondem o degrau */
    ...PLACAS(76.2, -36, 76.2, 36, 9.6, 8),
    /* a fachada branca da entrada, pra rua, com a barra preta e o letreiro */
    { u: 76.9, v: 0, w: 0.3, d: 86, h: 1.2, cor: PRETO },
    { u: 77, v: 0, w: 0.3, d: 52, h: 1.4, y: 4.6, cor: BRANCO, texto: 'ESTÁDIO MUNICIPAL COARACY DA MATA FONSECA', corTexto: '#26272a', textoFace: true, giro: 0, textoLargura: 0.95, textoAltura: 0.5 }
  ],
  /* a câmera da aérea de noite do dono: do alto, por cima do lado da entrada, olhando o campo ao comprido */
  vista: [128, 46, -24, 0, 0, 4],
  entorno: [
    /* o quarteirão pelo satélite de perto (26/12/2026): as duas ruas dos lados, a avenida de canteiro verde embaixo e o terreno de terra em cima */
    { tipo: 'ruas', cor: '#7a7570', lista: [[8, [[-110, 200], [-98, 0], [-80, -96]]], [9, [[84, 200], [88, 50], [94, -20], [103, -60], [116, -160]]], [9, [[-220, -128], [-60, -94], [100, -62], [220, -34]]], [9, [[-220, -150], [100, -82], [130, -78]]], [8, [[94, 22], [220, -8]]], [8, [[112, -140], [170, -76]]]] },
    { tipo: 'ruas', cor: '#7f9a5e', lista: [[4, [[-220, -141], [96, -74]]]] }, { tipo: 'ruas', cor: '#a06a55', lista: [[2.4, [[-220, -136], [96, -69]]]] },
    { tipo: 'piso', pts: [[-56, 104], [78, 104], [78, 74], [-56, 74]], padrao: 'liso', cor: '#b39c80' }, { tipo: 'piso', pts: [[-92, 60], [-80, 60], [-80, -70], [-82, -70]], padrao: 'liso', cor: '#a8937a' }, { tipo: 'piso', pts: [[102, 14], [168, 2], [168, -40], [104, -52]], padrao: 'liso', cor: '#a49684' },
    { tipo: 'casas', u: -34, v: -68, nu: 4, nv: 1, passo: 12 }, { tipo: 'casas', u: -138, v: 122, nu: 3, nv: 2, passo: 14 }, { tipo: 'casas', u: -40, v: 122, nu: 6, nv: 2, passo: 14 }, { tipo: 'casas', u: 108, v: 78, nu: 2, nv: 3, passo: 14 }, { tipo: 'casas', u: -128, v: -52, nu: 4, nv: 3, passo: 14 },
    { tipo: 'predio', u: 42, v: 112, w: 52, d: 16, h: 8, cor: '#e4e4e2', cor2: '#d5d1c6' }, { tipo: 'predio', u: -74, v: 86, w: 30, d: 18, h: 6, cor: '#8f8d8a', cor2: '#d9d3c6' }, { tipo: 'predio', u: 134, v: 42, w: 36, d: 32, h: 7, cor: '#a8674a', cor2: '#d9d3c6', giro: -14 }, { tipo: 'predio', u: -120, v: 6, w: 38, d: 32, h: 6, cor: '#8b8884', cor2: '#d9d3c6' }, { tipo: 'predio', u: -140, v: 48, w: 28, d: 14, h: 7, cor: '#3a4358', cor2: '#d9d3c6' }, { tipo: 'predio', u: -140, v: -86, w: 36, d: 34, h: 9, cor: '#e6e6e3', cor2: '#d5d1c6', giro: 6 }, { tipo: 'predio', u: -70, v: -134, w: 90, d: 26, h: 10, cor: '#e0e0de', cor2: '#d5d1c6', giro: 12 }, { tipo: 'predio', u: 126, v: -96, w: 28, d: 28, h: 8, cor: '#d5d2cb', cor2: '#c9c5ba', giro: 8 }, { tipo: 'predio', u: 86, v: -100, w: 24, d: 20, h: 7, cor: '#c9c6bf', cor2: '#b9b5aa', giro: 12 },
    { tipo: 'arvores', u: 62, v: -72, w: 60, d: 7, n: 13 }, { tipo: 'arvores', u: -38, v: -100, w: 36, d: 6, n: 10 }, { tipo: 'arvores', u: -132, v: -122, w: 60, d: 6, n: 9 }, { tipo: 'arvores', u: 142, v: 84, w: 40, d: 50, n: 34 }, { tipo: 'arvores', u: 82, v: -16, w: 4, d: 60, n: 7 }, { tipo: 'arvores', u: -134, v: 100, w: 40, d: 10, n: 9 }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, o terreno de terra atrás da lateral das cabines; a casa 2, a rua da direita; a
     visitante, a rua da esquerda, atrás do fundo dela. Pra sessão dos arredores */
  entradas: { rumo: 17.6, centro: [-9.747621, -36.666815], meioDoCampo: [0, 0], pontos: [{ k: 'entrada', de: 'asa', u: 0, v: 76 }, { k: 'entrada', de: 'asa', u: 80, v: 40 }, { k: 'entrada', de: 'visitante', u: -84, v: 6 }] },
  jogo: { mandante1: [256, 286], mandante2: [-16, 16], mandante3: [72, 100], visitante: [168, 196], tunelMandante: 88, tunelVisitante: 100, folgaPM: 3,
          fracao: { mandante1: 0.72, mandante2: 0.62, mandante3: 0.85, visitante1: 0.62, visitante2: 0.64, visitante3: 0.6 },
          torcidas: { mancha_negra_do_asa: 'mandante1' } }
};
