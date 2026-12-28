/* CURUZU (Estádio Leônidas Sodré de Castro, a casa do Paysandu, Belém) — ficha nova, de 25/12/2026, pelas fotos da lista (três de
   fora, seis de dentro) e pelo satélite de perto (8 px/m, nítido e quase a prumo), medida lado por lado.
   O MEIO DO CAMPO, pelas linhas do gramado, é -1,4440586, -48,4628971; o rumo, 33,3 graus. No quadro a avenida (a Almirante Barroso)
   fica EM CIMA e as duas ruas do lado, à esquerda e à direita.
   Estádio de bairro, retangular, de quatro arquibancadas soltas, todo AZUL-CLARO, com o vidro em cima da mureta azul em volta do
   gramado:
   · EM CIMA, a coberta: as cadeiras em cima de um andar de salas, em blocos brancos e azuis de 7 m com o PAYSANDU S C em
     azul-marinho, uma letra por bloco, escadas amarelas entre eles e o telhado de zinco com os pilares de trás aparecendo;
   · EMBAIXO, a maior: 20 m de degrau azul de u -62 a 37 e, por cima da parte de trás, até u 13, o prédio das cabines;
   · ATRÁS DOS GOLS, duas de 8 m de degrau azul, com o portão no meio e as duas listras brancas no muro; na da direita, os dois
     escudos brancos (externa 1).
   ESTIMADO: as alturas; a parede de fora (não há foto da rua: fica pro Street View); em que torres a luz está; os lugares das
   torcidas e as entradas, que são leitura minha. */
import { MURO as MURAR, PAINEIS } from '../fachada.mjs';
import { PATIO, dentro, letraEm } from '../medir.mjs';
const RAD = Math.PI / 180, A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
const AZ = '#5fa8dc', AZ2 = '#549dd2', AZE = '#3f80bb', MURO = '#5f9fd6', ESC = '#2f62ae', BRANCO = '#eef0ee', CLARO = '#5fb0dc', MARINHO = '#232a55', OURO = '#d3a13c', PISO = '#a79f92';
const R = (a, b) => ({ a, b, r: 0.5 });
const TERRENO = PATIO([[A(62.6, -35.4) - 360, A(62.6, 37.5), 'u', 62.6], [A(63.4, 40.4), A(-64, 40.4), 'v', 40.4], [A(-61.7, 37.5), A(-61.7, -38.8), 'u', -61.7], [A(-62, -43), A(37.4, -43), 'v', -43]], [-69.8, 70.8, -57, 49.8]), QUADRO = R(72, 65);
const FACE = [[11, AZ], [40, BRANCO]];
/* o degrau azul, com a beira dourada das escadas nas pontas (`p` metros de cada lado) */
const DEG = { cor: AZ, cor2: AZ2, padrao: 'mosaico', mistura: 0.25, semCadeiras: true, espelhoPintado: true, reto: true, corredor: 0, vomitorios: false, corredorFrente: 0.6, corMureta: ESC, corFachada: MURO, corLado: MURO, corEscada: OURO, passoFileira: 0.85 };
const pontas = (L, e, d) => (x, y) => (e && x * L < 1) || (d && (1 - x) * L < 1) ? OURO : null;
/* a COBERTA: 18 blocos de 7,06 m, da esquerda pra direita de quem está no campo */
const FRASE = '    PAYSANDU S C  ', U0 = -64, LB = 127.4 / 18, FC = R(80, 40.4), TC = R(80, 49.4);
const BLOCO = i => { const branco = i % 2 === 0, c = FRASE[i]; return { cor: branco ? BRANCO : CLARO, cor2: branco ? '#e2e5e6' : '#52a3d0', pinta: (x, y) => letraEm(c, (x - 0.1) / 0.66, (y - 0.06) / 0.86) ? MARINHO : null }; };
const COBERTA = Array.from({ length: 18 }, (_, k) => { const i = 17 - k, u1 = U0 + LB * (i + 1), u0 = U0 + LB * i; return { de: A(u1, 40.4), ate: A(u0, 40.4), dentro: FC, fora: TC, reto: true, h: [3.2, 7.6], ...BLOCO(i), padrao: 'mosaico', mistura: 0.25, corredor: 0, escadaNaBorda: true, larguraEscada: 1.2, corEscada: OURO, corEspelhoEscada: '#b98c33', vomitorios: false, corredorFrente: 1, celula: 0.44, passoFileira: 0.8, corDegrau: '#6f9cc0',
  corMureta: MURO, corFachada: MURO, corLado: MURO, faixasFundo: [[9.2, AZ], [11.2, '#33589c'], [11.8, '#26447f']], parapeito: 4.1 }; });
/* o escudo branco pintado no degrau (só o contorno, a divisa e as letras) */
const CASCO = [[-3.6, 6.6], [-1.6, 7.2], [0, 6.7], [1.6, 7.2], [3.6, 6.6], [3.2, 4.4], [3.4, 2.8], [1.9, 1.2], [0, 0.4], [-1.9, 1.2], [-3.4, 2.8], [-3.2, 4.4]];
const escudo = (x, y) => { if (!dentro(CASCO, x, y)) return false; if (!dentro(CASCO.map(([a, b]) => [a * 0.82, (b - 3.8) * 0.82 + 3.8]), x, y)) return true; return Math.abs(y - 3.5) < 0.25 || letraEm('S', (x + 0.9) / 1.8, (y - 3.8) / 2.6) || Math.hypot(x, y - 2.1) < 0.8; };
const PORTAO = (u, v) => ({ em: A(u, v), larg: 7.4, fileiras: 5, porta: 2.3, larguraPorta: 4.6, corParede: AZ, corBeira: BRANCO, corPiso: PISO, corPorta: '#2c5f86' });
const beiraPortao = v => Math.abs(Math.abs(v - 0.1) - 4.1) < 0.45;
const poste = (u, v, h) => { const g = Math.atan2(-v, -u) / RAD, r = g * RAD; return [{ u, v, w: 0.9, d: 0.9, h: h - 3, xis: { n: 12, colunas: 1, esp: 0.12 }, cor: '#5f83ad', giro: g }, { u, v, w: 0.3, d: 0.3, h, cor: '#5f83ad' }, ...[0, 1, 2].flatMap(j => [-1, 1].map(s => ({ u: u - Math.sin(r) * s * 1.1, v: v + Math.cos(r) * s * 1.1, w: 0.5, d: 1, h: 0.9, y: h - 3.4 + j * 1.3, giro: g, cor: '#e6e9ea' })))]; };
const banco = (u0, u1) => [{ u: (u0 + u1) / 2, v: -37.7, w: u1 - u0, d: 1.7, h: 0.2, y: 2, cor: '#e8edf0' }, { u: (u0 + u1) / 2, v: -38.5, w: u1 - u0, d: 0.15, h: 2, cor: '#7fb8c4' }];
const seq = (a, b, n) => Array.from({ length: n }, (_, i) => a + (b - a) * (i + 0.5) / n);

export default {
  id: 'estadio-curuzu', nome: 'Curuzu', clubes: ['paysandu'], norte: 33.3, vazado: 0.36, folga: 12,
  chao: { cor: '#8f8b86' },
  campo: { corMargem: '#4f9150' },
  corMureta: MURO, corPiso: '#8fb4d2', muro: { cor: MURO }, alambrado: { h: 2.3, cor: '#a9c6d4', corTela: '#a8cbd6', opacidade: 0.28, corBase: ESC, limiar: 2 },
  aneis: [
    { dentro: { a: 59.3, b: 38, r: 1.5 }, fora: TERRENO, trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: PISO }] },
    { dentro: R(62, 40), fora: QUADRO, h: [1, 5], trechos: [
      /* À DIREITA, atrás do gol: os dois escudos e o portão */
      { ...DEG, de: A(62.6, -35.4) - 360, ate: A(62.6, 37.5), dentro: R(62.6, 60), fora: R(70.7, 60), h: [1, 5], celula: 0.36, passoFileira: 0.42, portoes: [{ ...PORTAO(62.6, 0.1), fileiras: 10 }], faixasFundo: [[5.7, MURO], [5.95, BRANCO], [6.3, MURO], [6.55, BRANCO], [40, MURO]], parapeito: 2,
        pintaEm: (u, v, f) => v > 36.5 || (f < 0.6 && beiraPortao(v)) ? OURO : escudo(19 - v, f * 8.1) || escudo(-18 - v, f * 8.1) ? BRANCO : null },
      { de: A(62.6, 37.5), ate: A(63.4, 40.4), tipo: 'vazio' },
      ...COBERTA,
      { de: A(-64, 40.4), ate: A(-61.7, 37.5), tipo: 'vazio' },
      /* À ESQUERDA, atrás do outro gol */
      { ...DEG, de: A(-61.7, 37.5), ate: A(-61.7, -38.8), dentro: R(61.7, 60), fora: R(69.7, 60), h: [1, 5], portoes: [PORTAO(-61.7, -0.4)], faixasFundo: [[5.7, MURO], [5.95, BRANCO], [6.3, MURO], [6.55, BRANCO], [40, MURO]], parapeito: 2, pintaEm: (u, v, f) => v > 36.5 || (f < 0.6 && beiraPortao(v + 0.5)) ? OURO : null },
      { de: A(-61.7, -38.8), ate: A(-62, -43), tipo: 'vazio' },
      /* EMBAIXO, a maior: até u 13, debaixo da frente das cabines; dali pra direita, inteira */
      ...[[-62, -20, 0.488, 0.7], [-20, 13, 0.385, 0.2]].map(([u0, u1, em, f]) => ({ ...DEG, de: A(u0, -43), ate: A(u1, -43), dentro: R(80, 43), fora: R(80, 57.6), h: [1.2, 8.8], parapeito: 0, pinta: u0 < -50 ? pontas(42, false, true) : null, vomitorios: { em: [1 - em], f, larg: 4.8, fundo: 3.2, cor: '#2b4f78', corParapeito: MURO } })),
      { ...DEG, de: A(13, -43), ate: A(37.4, -43), dentro: R(80, 43), fora: R(80, 62.8), h: [1.2, 11.5], parapeito: 1.5, pinta: pontas(24.4, true, false) },
      { de: A(37.4, -43), ate: A(62.6, -35.4), tipo: 'vazio' }
    ] }
  ],
  fachada: { cor: MURO },
  telhados: [
    /* o telhado de zinco da coberta (a ponta da direita, mais velha) e o das cabines, com a beira listrada */
    { pontos: [[-64, 40.7], [45, 40.7], [45, 49.4], [-64, 49.4]], y: 10.4, h: 0.25, cor: '#b9c0c6', inclina: { de: [0, 49.4], ate: [0, 40.7], dh: 1.1 } }, { pontos: [[45, 40.7], [63.6, 40.7], [63.6, 49.4], [45, 49.4]], y: 10.4, h: 0.25, cor: '#a5a39d', inclina: { de: [0, 49.4], ate: [0, 40.7], dh: 1.1 } },
    { pontos: [[-64, -55.4], [13, -55.4], [13, -63], [-64, -63]], y: 13.2, h: 0.3, cor: '#e3e6e6', inclina: { de: [0, -63], ate: [0, -55.4], dh: 0.5 } },
    /* o pátio do canto de baixo: o galpão estreito, o piso vermelho e as salas da rua */
    { pontos: [[37.6, -45.6], [41, -45.6], [41, -62.6], [37.6, -62.6]], y: 3.4, h: 0.2, cor: '#a3a29c', cobertura: false }, { pontos: [[38, -62], [59, -52.5], [62, -60], [38, -72.4]], y: 0.1, h: 0.1, cor: '#a8452f', cobertura: false },
    { pontos: [[60, -56], [70.6, -52], [70.6, -57.6], [62, -60]], y: 0, h: 3.4, cor: '#5d5a57', cobertura: false }, { pontos: [[66.6, -46.4], [70.6, -46.4], [70.6, -53.6], [66.6, -52]], y: 0, h: 3, cor: '#cfdbe6', cobertura: false }
  ],
  blocos: [
    /* A RUA (fotos da rua, 08 e 09/2025): o muro azul-claro alto da rua da direita, com a barra preta desenhada embaixo, o portão preto da garagem e as portinhas pretas; na avenida, as costas
       da coberta azul entre os pilares claros e a bilheteria da esquina */
    ...MURAR([[71.6, -58], [71.6, -36]], 4, [[0.9, '#23262b'], [4, '#5fa3dc']], { pilar: [7, '#4f93cc'], portoes: [[71.6, -45, 5, '#1d1f23', 3.6], [71.6, -54, 1.6, '#1d1f23', 2.2]] }), ...PAINEIS([-63.4, 49.7], [63.4, 49.7], { n: 21, y: 0, h: 10, vao: 0.1, cores: ['#5a9bd3', '#5fa3dc'], esp: 0.4 }), ...PAINEIS([-63.4, 49.9], [63.4, 49.9], { n: 21, y: 5.4, h: 0.4, vao: 0, cor: '#dfe6ea', esp: 0.5 }),
    /* o andar de baixo da coberta: as janelas e as portas das salas */
    ...seq(-62, 61.5, 22).map((u, i) => ({ u, v: 40.3, w: i % 3 === 1 ? 3 : 4.6, d: 0.12, h: i % 3 === 1 ? 2.3 : 1.5, y: i % 3 === 1 ? 0.1 : 0.9, cor: i % 3 === 1 ? '#2c5f86' : '#39708f' })), { u: -0.3, v: 40.25, w: 127, d: 0.14, h: 0.12, y: 2.75, cor: BRANCO },
    /* os pilares de trás, de 6,07 em 6,07 m, passando do telhado, e as vigas que seguram a laje */
    ...Array.from({ length: 21 }, (_, i) => ({ u: -57.7 + 6.07 * i, v: 49.9, w: 0.5, d: 0.7, h: 12.6, cor: '#c9c6bf' })), { u: -0.3, v: 40.8, w: 127.4, d: 0.3, h: 0.6, y: 11, cor: MARINHO, cobertura: true },
    /* o prédio das cabines: a parede azul, a faixa de vidro, a faixa da torcida e a beira listrada do telhado */
    { u: -25.5, v: -60.4, w: 77, d: 5, h: 13.2, cor: MURO }, { u: -25.5, v: -57.8, w: 76.4, d: 0.2, h: 1.5, y: 9.9, cor: '#27405c' }, { u: -25.5, v: -57.6, w: 77, d: 0.5, h: 0.3, y: 9.5, cor: BRANCO },
    { u: -25.5, v: -57.5, w: 0.4, d: 77, h: 1.4, y: 11.5, giro: 90, cor: ESC, texto: 'A MAIOR TORCIDA DA AMAZÔNIA', textoFace: true, corTexto: '#ffffff', textoAltura: 0.72, textoLargura: 0.36 },
    ...Array.from({ length: 77 }, (_, i) => ({ u: -63.5 + i, v: -55.4, w: 1, d: 0.25, h: 0.8, y: 13.2, cor: i % 2 ? '#8fb6d9' : BRANCO, cobertura: true })),
    /* o nome da arquibancada no muro do alto, na parte sem cabine */
    { u: 25.2, v: -62.6, w: 0.3, d: 24, h: 1.4, y: 11.55, giro: 90, cor: MURO, texto: 'ARQUIBANCADA DR. WILSON FIEL', textoFace: true, corTexto: '#ffffff', textoAltura: 0.8, textoLargura: 0.96 },
    /* a casinha do meio da maior, com o telhado claro */
    { u: 0.3, v: -47.4, w: 5, d: 3.4, h: 0.25, y: 6, cor: '#c4dcef' }, ...[-2, 2.6].flatMap(u => [-45.9, -48.9].map(v => ({ u, v, w: 0.2, d: 0.2, h: 5, y: 1, cor: BRANCO }))),
    ...banco(-38, -30), ...banco(-27.6, -22), ...banco(-19.8, -17.2), ...banco(1, 10), ...banco(17, 32.4),
    /* as salas dos dois cantos de cima, o telão e o portão do pátio */
    { u: 67.2, v: 44, w: 6.6, d: 7, h: 3, cor: MURO }, { u: -67, v: 44, w: 4.6, d: 7, h: 3, cor: MURO }, { u: -66.4, v: 45, w: 0.6, d: 0.6, h: 12, cor: '#3b4046' }, { u: -66, v: 44.8, w: 0.6, d: 7, h: 4, y: 12, giro: -34, cor: '#2a3f8f' }, { u: 70.9, v: -42, w: 0.3, d: 7, h: 3, cor: ESC },
    ...poste(-67.4, 47.6, 24), ...poste(67.6, 47.6, 24), ...poste(-67.4, -44.6, 24), ...poste(67.4, -44.4, 24), ...poste(-33, 50.4, 24), ...poste(33, 50.4, 24)
  ],
  vista: [40, 5.6, -46, -8, 4, 40, 62],
  entorno: [
    { tipo: 'piso', pts: [[-160, 55], [160, 55], [160, 49.9], [-160, 49.9]], padrao: 'liso', cor: '#a8a49c' }, { tipo: 'ruas', cor: '#55565c', lista: [[11, [[-200, 60.5], [200, 60.5]]], [11, [[-200, 85], [200, 85]]], [13, [[-81, 55], [-81, -140]]], [13, [[81.5, 55], [81.5, -140]]]] }, { tipo: 'ruas', cor: '#b08f7f', lista: [[7, [[-200, 78], [200, 78]]]] }, { tipo: 'grama', u: 0, v: 72.5, w: 400, d: 4, cor: '#7d8f5a' },
    { tipo: 'arvores', pts: [[-74, 73, 4], [-54, 73, 3], [-28, 73, 5], [-4, 73, 4], [18, 73, 3.4], [38, 73, 5], [66, 73, 4.6], [84, 73, 5], [-90, 5, 4], [-88, -8, 5], [-90, -25, 4], [-90, -48, 6], [-90, -74, 7], [-74, -68, 5], [-90, 45, 5], [22, -76, 5]] },
    { tipo: 'predios', lista: [[-46, -78, 26, 10, 26, 6], [-18, -72, 34, 9, 26, 5, 'g'], [14, -73, 8, 15, 0, 5], [28, -72, 17, 7, 24, 6], [62, -67, 16, 9, 26, 6], [-40, -100, 28, 18, 26, 12], [98, 30, 16, 40, 0, 7, 'g'], [96, -8, 14, 12, 0, 5], [96, -28, 14, 14, 0, 5], [96, -50, 14, 12, 0, 6], [96, -72, 14, 14, 0, 6], [-112, 10, 24, 30, 0, 8], [-112, -40, 24, 26, 0, 7], [-60, 108, 30, 18, 0, 14], [-10, 108, 34, 20, 0, 7, 'g'], [32, 108, 30, 20, 0, 10], [98, 108, 26, 20, 0, 9]] }
  ],
  arredoresPadrao: {},
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, o portão do pátio, na rua da direita; a casa 2, o canto
     de cima à direita, na avenida; a visitante, o portão da rua da esquerda. Pra sessão dos arredores */
  entradas: { rumo: 33.3, centro: [-1.4440586, -48.4628971], pontos: [{ k: 'entrada', de: 'paysandu', u: 72, v: -42 }, { k: 'entrada', de: 'paysandu', u: 68, v: 52 }, { k: 'entrada', de: 'visitante', u: -71, v: 0 }] },
  /* a Terror Bicolor na parte aberta da maior; a Facção Jovem atrás do gol dos escudos; a visitante atrás do outro gol */
  jogo: { mandante1: [270, 306], mandante2: [6, 28], mandante3: [236, 262], visitante: [186, 208], tunelMandante: 288, tunelVisitante: 197, folgaPM: 4,
          fracao: { mandante1: 0.6, mandante2: 0.62, mandante3: 0.6, visitante1: 0.62, visitante2: 0.62, visitante3: 0.62 },
          torcidas: { terror_bicolor: 'mandante1', faccao_jovem_paysandu: 'mandante2' } }
};
