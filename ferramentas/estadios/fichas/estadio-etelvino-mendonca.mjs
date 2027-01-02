/* ETELVINO MENDONÇA (o Mendonção, Itabaiana, Sergipe) — pela foto de drone
   que o dono mandou (16/11/2026: "segue as imagens do estadio do itabaiana") e
   pelo satélite (o do Google). O rumo do campo, 170,3 graus, saiu do contorno do
   gramado no OpenStreetMap.
   No quadro o fundo do letreiro (norte) fica à ESQUERDA, o fundo do escudo
   pintado na grama (sul) à direita, a avenida e a tribuna coberta (oeste)
   EMBAIXO.
   Oval inteiro de arquibancada baixa de cimento (uns nove degraus), com a
   pista estreita de concreto ao pé da mureta:
   · o degrau pintado em BLOCOS AZUIS E VERMELHOS alternados, de uns 13 m, na
     volta toda;
   · do lado da avenida, pouco depois do meio, a TRIBUNA COBERTA pequena, de
     telhado azul-acinzentado;
   · o fundo do norte é mais fundo (uns 13 m) e, por fora, tem o muro branco com
     o letreiro O MENDONÇÃO; o muro de fora é branco na volta toda;
   · ao pé do fundo do norte, as três coberturas brancas dos túneis.
   ESTIMADO: as alturas, onde começa cada bloco de cor (a foto mostra a
   alternância, não a posição exata), a largura da tribuna (24 m; o satélite
   mostra o telhado com a sombra) e os postes de luz. As duas listras finas,
   azul e vermelha, do muro de fora não entraram.
   AS TORCIDAS (escolha minha, sem mapa de setores): a Jovem Tricolor no meio
   da lateral de frente pra tribuna; a visitante atrás do gol do sul. */
import { MURO as MURAR, PAINEIS } from '../fachada.mjs';
const RAD = Math.PI / 180;
const A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
const AZUL = '#2d5fb0', VERM = '#c9404f', BRANCO = '#ececea';
/* a beira da grama, a frente da arquibancada e o fundo (o contorno abre `d` metros pra fora) */
const C = d => ({ a: 81 + d, b: 43.3 + d, r: 40 + d });
const GRAMA = { a: 78, b: 40.3, r: 37 };
/* a tribuna coberta: de u = -9 a u = 15, do lado de baixo */
const T0 = A(-9, -43.3) - 360, T1 = A(15, -43.3) - 360;
const BLOCOS = { cor: AZUL, cor2: VERM, padrao: 'blocos', bloco: 7.6, semCadeiras: true, espelhoPintado: true, corredor: 0, vomitorios: false, parapeito: 1.2, corFachada: BRANCO };

export default {
  id: 'estadio-etelvino-mendonca', nome: 'Etelvino Mendonça', clubes: ['itabaiana'], norte: 170.3, vazado: 0.3, folga: 22,
  chao: { cor: '#8d8a83' },
  campo: { corMargem: '#4f9a55' },
  corMureta: BRANCO, alambrado: { cor: '#d9dcdf' },
  aneis: [
    /* a pista estreita de concreto, entre a grama e a mureta */
    { dentro: GRAMA, fora: C(0), h: [0.12, 0.12], fileiras: 2, corredorFrente: 0,
      trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#bdb9ad' }] },
    { dentro: C(0), fora: C(9.5), h: [1.4, 5.8], fileiras: 9, corredorFrente: 1.2,
      trechos: [
        /* do canto do norte até a tribuna, do lado da avenida */
        { de: -150, ate: T0, ...BLOCOS },
        /* a TRIBUNA COBERTA */
        { de: T0, ate: T1, cor: AZUL, cor2: '#e9e9e4', padrao: 'blocos', bloco: 1.2, corredor: 0, vomitorios: false, parapeito: 2.4, corFachada: BRANCO, pisoPintado: true,
          cobertura: { h: 9.6, larg: 10.2, avanco: 1.2, cai: 0.9, cor: '#6f86ad', cor2: '#647ba2', listras: true, corTrelica: '#d9dcdf', corPilar: '#c9404f' } },
        /* o resto da lateral da avenida, o fundo do sul e a lateral de cima */
        { de: T1, ate: 150, ...BLOCOS },
        /* o fundo do norte, mais fundo, com o letreiro por fora */
        { de: 150, ate: 210, ...BLOCOS, fora: C(13), h: [1.4, 7.4], fileiras: 13 }
      ] }
  ],
  fachada: { cor: BRANCO },
  refletorTipo: 'concreto', refletores: [[-45, 56.5, 22], [0, 56.5, 22], [45, 56.5, 22], [-45, -57, 22], [48, -57, 22]],
  blocos: [
    /* A RUA (fotos da rua, 03/2026): na avenida, o muro branco de listra rosa e listra azul com a portinha azul; por trás dele, as salas da tribuna, uma rosa e uma azul; no pátio do norte, as
       mesmas listras dão a volta no muro redondo */
    ...MURAR([[-70, -61], [80, -61]], 3.2, [[1.1, '#e2e2df'], [1.6, '#2a5bb0'], [2.1, '#e2e2df'], [2.6, '#cf7f8d'], [3.2, '#e2e2df']], { portoes: [[0, -61, 5, '#2a5bb0', 2.8], [30, -61, 1.6, '#2a5bb0', 2.3], [-40, -61, 1.6, '#2a5bb0', 2.3]] }),
    ...[[-9, '#d06f80', 7], [9, '#2a62b8', 7], [3, '#2a62b8', 8.6]].map(([u, cor, h], i) => ({ u, v: -57.4, w: i === 2 ? 3.4 : 8, d: 3.4, h, cor })), ...[-11, -7, 7.4, 11].map(u => ({ u, v: -59.2, w: 1.5, d: 0.2, h: 1.2, y: 4.8, cor: '#dfe6ea' })),
    /* o letreiro no muro branco do fundo do norte, virado pra fora */
    { u: -94.4, v: 0, w: 0.3, d: 26, h: 1.7, y: 2.4, cor: BRANCO, texto: 'O MENDONÇÃO', corTexto: '#1d2c5e', textoFace: true, giro: 180, textoLargura: 0.9, textoAltura: 0.62 },
    /* as três coberturas brancas dos túneis, ao pé do fundo do norte */
    { u: -68, v: 0, w: 11, d: 2.4, h: 2.2, cor: '#f1f1ee' },
    { u: -64, v: 22, w: 11, d: 2.4, h: 2.2, cor: '#f1f1ee', giro: -28 }, { u: -64, v: -22, w: 11, d: 2.4, h: 2.2, cor: '#f1f1ee', giro: 28 }
  ],
  /* a câmera da foto de drone do dono: do alto, por cima do fundo do letreiro, olhando o campo ao comprido */
  vista: [-150, 70, 6, 0, 0, 0],
  entorno: [
    /* em volta, pelo satélite de perto (26/12/2026): a avenida de canteiro embaixo, o terminal e o pátio dos ônibus à esquerda, o pátio da feira em cima e as casas */
    { tipo: 'ruas', cor: '#6c6a6b', lista: [[10, [[-220, -69], [220, -70]]], [10, [[-220, -83], [220, -83]]], [12, [[-172, -76], [-134, 10], [-126, 60], [-128, 200]]], [8, [[-96, 200], [-66, 100], [-86, 44]]], [7, [[84, 58], [160, -36], [200, -60]]], [7, [[100, -66], [140, -10], [190, 60]]], [7, [[84, 64], [116, 160]]], [8, [[-112, -88], [-84, -170]]], [8, [[104, -88], [66, -170]]], [6, [[-14, -88], [-34, -170]]]] },
    { tipo: 'piso', pts: [[-134, 44], [-94, 52], [-82, 30], [-96, -20], [-86, -60], [-164, -60]], padrao: 'liso', cor: '#7a7672' }, { tipo: 'piso', pts: [[-64, 150], [98, 150], [90, 64], [-46, 72], [-78, 92]], padrao: 'liso', cor: '#7d7875' }, { tipo: 'piso', pts: [[22, 130], [70, 134], [72, 100], [18, 104]], padrao: 'liso', cor: '#5f5f63' }, { tipo: 'piso', pts: [[-46, 72], [60, 62], [60, 54], [-48, 54]], padrao: 'liso', cor: '#ab9a80' }, { tipo: 'piso', pts: [[-58, -56], [66, -56], [66, -63], [-58, -63]], padrao: 'liso', cor: '#a39a8c' }, { tipo: 'grama', u: 0, v: -76, w: 440, d: 3.4, cor: '#8f8a62' },
    { tipo: 'predio', u: -104, v: 93, w: 13, d: 42, h: 5, cor: '#a7a49e', cor2: '#d9d5ca', giro: -24 }, { tipo: 'predio', u: -62, v: 86, w: 12, d: 13, h: 5, cor: '#e9e8e4', cor2: '#d9d5ca', giro: -24 }, { tipo: 'predio', u: -6, v: 91, w: 18, d: 12, h: 5, cor: '#8f979c', cor2: '#d9d5ca', giro: -14 }, { tipo: 'predio', u: 80, v: 108, w: 12, d: 22, h: 6, cor: '#eae9e5', cor2: '#d9d5ca', giro: -24 }, { tipo: 'predio', u: 112, v: 80, w: 38, d: 20, h: 8, cor: '#4c4a4a', cor2: '#d9d5ca', giro: -34 }, { tipo: 'predio', u: 105, v: 18, w: 18, d: 24, h: 7, cor: '#a19e97', cor2: '#d9d5ca', giro: -40 },
    ...[[-14, 122, '#c75a6a'], [4, 124, '#3f5fa8'], [15, 118, '#d9b24a'], [1, 112, '#c94f4f'], [46, 104, '#e6e4df'], [10, 108, '#e3e1da'], [26, 96, '#b98f8f'], [-10, 111, '#a9b0b5']].map(([u, v, cor]) => ({ tipo: 'cupula', u, v, r: 3.4, h: 3, cor, cor2: '#e9e6df' })), ...[[-104, 112, 70], [-98, 118, 70], [-86, 84, 68], [-80, 92, 68], [-74, 66, 60], [-80, 58, 60], [-88, -42, 4], [-88, -47, 4], [-92, -20, 4], [-120, -38, 40], [62, 64, 78], [68, 62, 78], [84, 94, 70], [-92, -52, 4]].map(([u, v, giro], i) => ({ tipo: 'predio', u, v, w: 11, d: 2.6, h: 3.2, cor: i === 7 ? '#d9b24a' : '#e6e6e4', cor2: '#c9ccd0', giro })),
    { tipo: 'casas', u: -156, v: 34, nu: 2, nv: 5, passo: 14 }, { tipo: 'casas', u: -158, v: 116, nu: 2, nv: 3, passo: 14 }, { tipo: 'casas', u: 136, v: 100, nu: 3, nv: 4, passo: 13 }, { tipo: 'casas', u: 160, v: 24, nu: 2, nv: 2, passo: 13 }, { tipo: 'casas', u: 106, v: -28, nu: 2, nv: 3, passo: 13 }, { tipo: 'casas', u: 148, v: -52, nu: 3, nv: 1, passo: 13 }, { tipo: 'casas', u: -146, v: -112, nu: 4, nv: 3, passo: 13 }, { tipo: 'casas', u: -62, v: -112, nu: 4, nv: 3, passo: 13 }, { tipo: 'casas', u: 26, v: -112, nu: 5, nv: 3, passo: 13 }, { tipo: 'casas', u: 136, v: -112, nu: 4, nv: 3, passo: 13 },
    { tipo: 'arvores', u: 0, v: -76, w: 300, d: 3, n: 26 }, { tipo: 'arvores', u: 88, v: 44, w: 10, d: 20, n: 7 }, { tipo: 'arvores', u: 90, v: -32, w: 9, d: 14, n: 4 }, { tipo: 'arvores', u: 84, v: -54, w: 15, d: 12, n: 6 }, { tipo: 'arvores', u: -136, v: 12, w: 8, d: 60, n: 12 }, { tipo: 'arvores', u: -140, v: -60, w: 18, d: 8, n: 5 }, { tipo: 'arvores', u: -42, v: 64, w: 10, d: 8, n: 3 }, { tipo: 'arvores', u: -120, v: 88, w: 8, d: 34, n: 7 }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, a avenida, atrás das cabines; a casa 2, o pátio dos ônibus, atrás do fundo da
     esquerda; a visitante, o pátio da feira, em cima. Pra sessão dos arredores */
  entradas: { rumo: 170.3, centro: [-10.688591, -37.431911], meioDoCampo: [-1, -1], pontos: [{ k: 'entrada', de: 'itabaiana', u: 0, v: -62 }, { k: 'entrada', de: 'itabaiana', u: -98, v: 0 }, { k: 'entrada', de: 'visitante', u: 0, v: 60 }] },
  jogo: { mandante1: [75, 105], mandante2: [112, 138], mandante3: [42, 68], visitante: [-22, 22], tunelMandante: 172, tunelVisitante: 188, folgaPM: 3,
          fracao: { mandante1: 0.5, mandante2: 0.5, mandante3: 0.5, visitante1: 0.5, visitante2: 0.55, visitante3: 0.45 },
          torcidas: { jovem_tricolor: 'mandante1' } }
};
