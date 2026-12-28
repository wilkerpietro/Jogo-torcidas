/* JOAQUIM PORTUGAL (Athletic, São João del-Rei) — pelas nove
   fotos de drone que o dono mandou (15/11/2026) e pelo satélite (o do Google é
   da obra de 2025, com a lateral de cima em terra e o gramado em troca; o do
   Bing, de antes da reforma; as medidas saíram dele, o desenho, das fotos).
   ACERTADO EM 26/12/2026 pelos dois satélites de perto e por duas fotos da lista: o rumo do campo, pelos dois gols, é 57,2 graus (a ficha tinha
   63), e cada arquibancada foi medida de novo nesse eixo. A foto de 2024 com a lateral de baixo coberta de ponta a ponta é de ANTES da obra; na de
   2025 ela já não existe. A planta segue a das fotos de drone do dono.
   No quadro o NOROESTE (a lateral da tubular cinza) fica em cima e o NORDESTE
   (o fundo da Akafloor) à direita.
   Estádio pequeno, de arquibancadas soltas em volta do gramado, com a margem
   de grama sintética e o alambrado preto:
   · À ESQUERDA, atrás do gol, a TUBULAR grande: 62 m de largura e 20
     fileiras de tábua avermelhada na estrutura prateada, com quatro
     escadas cor de vinho e, no alto, a faixa O ATHLETIC CLUB ·
     PODE CONTAR COM A GENTE. À esquerda dela (de quem olha do campo) o galpão
     do Miro Batatas; à direita, a casinha de telhado branco.
   · EM CIMA, a TUBULAR CINZA nova, em duas partes, com as escadas
     avermelhadas e as torres de luz no meio; no canto da direita, a
     arquibancadinha curva de degrau.
   · À DIREITA, atrás do gol, a de DEGRAU PRETO de espelho branco, com três
     escadas amarelas, a faixa VISITE SÃO JOÃO DEL-REI na frente e, atrás, o
     muro com o painel dos Laticínios Del Rios e o galpão da AKAFLOOR.
   · EMBAIXO, a lateral principal, de ponta a ponta: o lance baixo de degrau
     preto com escadas amarelas, a TRIBUNA de cadeiras pretas com o camarote
     de cadeiras amarelas, a faixa O NOSSO CLUBE COM ARDOR DEFENDEREMOS! e a
     torre preta da imprensa no meio, e o pavilhão coberto de dois andares
     perto do fundo da Akafloor; os bancos de reserva ao pé dela.
   AS TORCIDAS (escolhas minhas, sem mapa de setores): o Esquadrão Alvinegro
   na tubular de trás do gol; a visitante na de degrau preto, atrás do outro
   gol. */
import { PATIO, TORRE } from '../medir.mjs';
const RAD = Math.PI / 180;
const A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
const AM = '#e3c437', PRETO = '#2f3136', PRETO2 = '#3c3e43', BRANCO = '#e6e7e3';
/* a frente de cada arquibancada e o piso até o pé delas */
const EU = -60, DU = 59, CV = 37.5, BV = -35.5, LAT = b => ({ a: 90, b, r: 0.5 }), FUN = a => ({ a, b: 90, r: 0.5 });
const TERRENO = PATIO([[A(DU, -27) - 360, A(DU, 32), 'u', DU], [A(43, CV), A(-10, CV), 'v', CV], [A(EU, 32), A(EU, -30), 'u', EU], [A(-54, BV), A(54, BV), 'v', BV]], [-60, 59, -38, 39.5]);
/* o degrau preto de espelho branco, das duas de concreto */
const DEGRAU = { cor: PRETO, cor2: PRETO2, padrao: 'mosaico', mistura: 0.2, semCadeiras: true, corEspelho: BRANCO, corEscada: AM, vomitorios: false };
/* o banco das tubulares, em listras */
const TUBULAR = { padrao: 'mosaico', mistura: 0.3, corEspelho: '#c6cace', corEspelhoEscada: '#5d2f33', semCadeiras: true, vomitorios: false, paredeAtras: false, parapeito: 1.1 };

export default {
  id: 'estadio-joaquim-portugal', nome: 'Joaquim Portugal', clubes: ['athletic'], norte: 57.2, centro: [-21.1275744, -44.2434437], vazado: 0.15, folga: 30,
  chao: { cor: '#7e7a72' },
  campo: { corMargem: '#3f8f4a' },
  corMureta: '#26282b', alambrado: { h: 2, cor: '#26282b', corTela: '#5b6266', opacidade: 0.16, corBase: '#26282b', limiar: 1 },
  aneis: [
    /* a margem de grama sintética e o piso, até o pé de todas: é por ela que se passa de uma arquibancada a outra */
    { dentro: { a: 54.6, b: 35, r: 0.5 }, fora: TERRENO, h: [0.15, 0.15], fileiras: 2, corredorFrente: 0, trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#6f7468' }] },
    { dentro: FUN(60), reto: true, fora: FUN(76), h: [1, 5.5], trechos: [
        /* À DIREITA, a de degrau preto */
        { de: A(DU, -27) - 360, ate: A(DU, 32), dentro: FUN(DU), fora: FUN(67), h: [1.2, 5], fileiras: 9, ...DEGRAU, corredor: 0, escadasEm: [-24.6, -12, 9.5, 29].map(v => A(DU, v)) },
        { de: A(DU, 32), ate: A(43, CV), tipo: 'vazio' },
        /* EM CIMA, a tubular cinza, em duas partes */
        { de: A(43, CV), ate: A(23, CV), dentro: LAT(CV), fora: LAT(50.5), h: [1.6, 9.5], fileiras: 14, cor: '#9b9d9f', cor2: '#8a8c8f', ...TUBULAR, corredor: 9, corEscada: '#7d4a45', escadaNaBorda: true },
        { de: A(23, CV), ate: A(-10, CV), dentro: LAT(CV), fora: LAT(51.5), h: [1.6, 10], fileiras: 15, cor: '#9b9d9f', cor2: '#8a8c8f', ...TUBULAR, corredor: 11, corEscada: '#7d4a45', escadaNaBorda: true },
        { de: A(-10, CV), ate: A(EU, 32), tipo: 'vazio' },
        /* À ESQUERDA, a tubular grande de trás do gol: a tábua avermelhada, o espelho prateado e as quatro escadas cor de vinho */
        { de: A(EU, 32), ate: A(EU, -30), dentro: FUN(-EU), fora: FUN(75.4), h: [2, 11.6], fileiras: 20, cor: '#a68580', cor2: '#977571', ...TUBULAR, corredor: 0, larguraEscada: 2.4, escadasEm: [24.4, 8.6, -7, -22.6].map(v => A(EU, v)), corEscada: '#6f3438' },
        { de: A(EU, -30), ate: A(-54, BV), tipo: 'vazio' },
        /* EMBAIXO, a lateral principal: o lance baixo de degrau preto, a tribuna e o pavilhão coberto */
        { de: A(-54, BV), ate: A(-5, BV), dentro: LAT(-BV), fora: LAT(41.5), h: [0.8, 3.8], fileiras: 5, ...DEGRAU, corredor: 16 },
        { de: A(-5, BV), ate: A(29, BV), dentro: LAT(-BV), fora: LAT(39.5), h: [1, 3.2], fileiras: 3, cor: '#1f2023', cor2: '#2b2c30', padrao: 'mosaico', mistura: 0.2, corEspelho: BRANCO, corEscada: AM, corredor: 12, vomitorios: false },
        { de: A(29, BV), ate: A(54, BV), tipo: 'passagem', dentro: LAT(-BV), fora: LAT(43.5), cor: '#5b5d61' },
        { de: A(54, BV), ate: A(DU, -27), tipo: 'vazio' }
      ] }
  ],
  /* a arquibancadinha curva do canto de cima à direita */
  retas: [{ u: 58.6, v: 37.6, ang: 40, comp: 9, prof: 6.5, h: [0.8, 3.6], fileiras: 6, ...DEGRAU, corredor: 0, corFachada: '#3a3c40' }],
  fachada: { cor: '#3a3c40' },
  blocos: [
    /* as quatro torres de luz de treliça */
    ...[[-30, -46.5], [27, -46.5], [-6, 53.4], [30, 53]].flatMap(([u, v]) => TORRE(u, v, { h: 25, base: 1.8, topo: 1.4, painel: [5.4, 5], cores: ['#5d6367', '#6b7175'] })),
    /* a faixa no alto da tubular grande, em oito painéis, virada pro campo, e as faixas de pano na frente, no pé dela */
    ...['ARENA', 'O ATHLETIC CLUB', 'PODE CONTAR', 'COM A GENTE', 'ARENA', 'O ATHLETIC CLUB', 'PODE CONTAR', 'COM A GENTE'].map((texto, i) => ({ u: -75.2, v: 28.1 - i * 7.75, w: 0.3, d: 7.5, h: 1.7, y: 12, cor: '#f2f3f0', texto, corTexto: i % 2 ? '#26282b' : '#2f8a4c', textoFace: true, textoLargura: 0.9, textoAltura: 0.5 })),
    ...[[16.4, 12, 'ESQUADRÃO'], [0.8, 12, 'A MAIOR'], [-14.8, 12, 'ALVINEGRO']].map(([v, d, texto]) => ({ u: -59.7, v, w: 0.2, d, h: 1.3, y: 1.2, cor: '#1c1d20', texto, corTexto: '#f1f2ee', textoFace: true, textoLargura: 0.8, textoAltura: 0.7 })),
    /* o andaime da tubular: os quadros de xis por trás e dos dois lados */
    ...Array.from({ length: 10 }, (_, i) => ({ u: -77, v: -26.9 + i * 6.2, w: 0.3, d: 6.2, h: 11, xis: { n: 4, colunas: 2, esp: 0.12 }, cor: '#4b4f53' })), ...[-30.3, 32.3].flatMap(v => [0, 1, 2, 3].map(i => ({ u: -63 - i * 3.6, v, w: 0.3, d: 3.6, h: 2.6 + i * 2.3, giro: 90, xis: { n: 1 + i, colunas: 1, esp: 0.12 }, cor: '#4b4f53' }))),
    /* a casinha de telhado branco ao lado dela */
    { u: -68.6, v: 39.4, w: 8, d: 9.4, h: 5, cor: '#3b3e42' }, { u: -68.6, v: 39.4, w: 9.4, d: 10.6, h: 0.4, y: 5, cor: '#eef0ee' }, { u: -64.4, v: 39.4, w: 0.2, d: 7, h: 1.4, y: 2.8, cor: '#8b9599' },
    /* o muro cinza de chapa e os painéis lisos em cima dele, atrás do lance baixo */
    { u: -30, v: -42, w: 48, d: 0.3, h: 6.4, cor: '#8b9296' }, ...Array.from({ length: 12 }, (_, i) => ({ u: -52 + i * 4, v: -41.8, w: 0.3, d: 0.3, h: 8.6, cor: '#33373b' })), ...[['#2f3f3a', -48], ['#b04a45', -41], ['#d9e0e2', -33], ['#33444f', -25], ['#3a4d44', -17]].map(([cor, u]) => ({ u, v: -41.7, w: 6.2, d: 0.2, h: 3, y: 6.8, cor })),
    /* a lateral principal: o prédio da tribuna com o camarote, o telhado, a faixa e a torre da imprensa */
    { u: 12, v: -42.5, w: 34, d: 6, h: 5.5, cor: '#26282b' },
    { u: 12, v: -41, w: 34, d: 8, h: 0.4, y: 6.6, cor: '#8f9396', cobertura: true },
    { u: 18, v: -39.4, w: 0.5, d: 22, h: 1.6, y: 3.4, cor: '#1c1d20', texto: 'O NOSSO CLUBE COM ARDOR DEFENDEREMOS!', corTexto: '#f1f2ee', textoFace: true, giro: 90, textoLargura: 0.9, textoAltura: 0.55 },
    { u: -1, v: -43.5, w: 4.5, d: 4.5, h: 10.5, cor: '#1c1d20' }, { u: -1, v: -41.1, w: 0.3, d: 3, h: 1.6, y: 8.4, cor: '#f2f3f0', texto: 'ATHLETIC CLUB', corTexto: '#2f8a4c', textoFace: true, giro: 90, textoLargura: 0.9, textoAltura: 0.42 },
    /* o pavilhão coberto de dois andares, perto do fundo da Akafloor */
    { u: 42, v: -43, w: 26, d: 1.2, h: 5.5, cor: '#3a3c40' }, { u: 42, v: -40, w: 26, d: 8, h: 0.4, y: 5.8, cor: '#2a2c30', cobertura: true },
    { u: 42, v: -40, w: 26, d: 8, h: 0.25, y: 2.8, cor: '#4a4c50', cobertura: true },
    /* os bancos de reserva ao pé da lateral principal */
    { u: 15, v: -34.1, w: 14, d: 2.2, h: 2, cor: '#1c1d20' }, { u: -18, v: -34.1, w: 12, d: 2.2, h: 2, cor: '#1c1d20' },
    /* o fundo da Akafloor: a faixa da frente, o muro de trás com o painel dos Laticínios Del Rios */
    { u: 58.8, v: 19, w: 0.3, d: 14, h: 1.2, y: 1.4, cor: '#f1f2ee', texto: 'VISITE SÃO JOÃO DEL-REI', corTexto: '#1c1d20', textoFace: true, giro: 180, textoLargura: 0.9, textoAltura: 0.6 },
    { u: 68.4, v: 2.5, w: 1.2, d: 60, h: 6.5, cor: '#7c8085' },
    { u: 68, v: 12, w: 0.5, d: 12, h: 4.5, y: 6.5, cor: '#1f3b2d', texto: 'LATICÍNIOS', corTexto: '#f1f2ee', textoFace: true, giro: 180, textoLargura: 0.9, textoAltura: 0.3 },
    /* os dois galpões atrás dele, um de telha cinza e o outro de telha areia, tortos em relação ao campo */
    { u: 92, v: 13, w: 34, d: 24, h: 10, giro: 9, cor: '#e9ebe8' }, { u: 92, v: 13, w: 35, d: 25, h: 0.4, y: 10, giro: 9, cor: '#b7bcbb' }, { u: 95, v: -10, w: 34, d: 22, h: 9, giro: 9, cor: '#e4e2da' }, { u: 95, v: -10, w: 35, d: 23, h: 0.4, y: 9, giro: 9, cor: '#c9b48a' }
  ],
  /* a câmera de uma das fotos do dono: do alto, por cima do fundo da Akafloor, olhando a tubular grande */
  vista: [100, 62, -12, -30, 0, 4],
  entorno: [
    /* o galpão grande do canto de baixo, o das placas solares, a rua de cima, o terreno de terra e as casas */
    { tipo: 'predio', u: -73, v: -52, w: 36, d: 34, h: 9, giro: -6, cor: '#b9bdbd', cor2: '#d4d7d9' }, { tipo: 'predio', u: 80, v: -45, w: 40, d: 26, h: 8, giro: 14, cor: '#c5cacc', cor2: '#d9dcdb' }, { tipo: 'predio', u: -24, v: 53, w: 22, d: 17, h: 5, cor: '#8f8a84', cor2: '#a9a49c' }, { tipo: 'predio', u: -8.4, v: 54, w: 9, d: 16, h: 5, cor: '#c77b50', cor2: '#e2ddd2' },
    { tipo: 'piso', pts: [[-2, 45], [46, 47], [40, 66], [-2, 60]], padrao: 'liso', cor: '#b08a66' }, { tipo: 'ruas', cor: '#77757a', lista: [[7, [[-120, 92], [-62, 46]]], [8, [[-60, -72], [20, -62], [140, -34]]], [8, [[-46, 82], [46, 70], [80, 84]]]] },
    { tipo: 'casas', u: -14, v: -52, nu: 7, nv: 1, passo: 11 }, { tipo: 'casas', u: 10, v: 92, nu: 9, nv: 2, passo: 14 }, { tipo: 'casas', u: 20, v: -86, nu: 11, nv: 2, passo: 14 }, { tipo: 'casas', u: 84, v: 50, nu: 2, nv: 2, passo: 14 },
    { tipo: 'arvores', pts: [[-86, 40, 6], [-88, 20, 6], [-88, -6, 6], [-86, -22, 6], [-96, 10, 7], [52, 56, 9], [60, 60, 7], [46, 49, 6]] }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, o portal da Rua João Hallack, de onde a viela desce até o canto da tubular (fotos do dono, 28/12/2026); a casa 2, o vão do canto de baixo; a
     visitante, o canto de cima à direita. Pra sessão dos arredores */
  entradas: { rumo: 57.2, centro: [-21.1275744, -44.2434437], pontos: [{ k: 'entrada', de: 'athletic', u: -113, v: 88 }, { k: 'entrada', de: 'athletic', u: -57, v: -37 }, { k: 'entrada', de: 'visitante', u: 52, v: 42 }] },
  jogo: { mandante1: [167, 196], mandante2: [70, 96], mandante3: [228, 252], visitante: [-16, 16], tunelMandante: 181, tunelVisitante: 0, folgaPM: 3,
          fracao: { mandante1: 0.5, mandante2: 0.5, mandante3: 0.6, visitante1: 0.65, visitante2: 0.7, visitante3: 0.65 },
          torcidas: { esquadrao_alvinegro: 'mandante1' } }
};
