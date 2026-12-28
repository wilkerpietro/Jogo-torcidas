/* ARENA FONTE NOVA (Bahia, Salvador) — pelas fotos do dono (16/11/2026: cinco de dentro, duas aéreas, uma do Dique e uma
   olhando a lona; 24/12/2026: quatro de dentro e quatro de fora, mais duas da internet) e pelo satélite, MEDIDO de novo em
   24/12/2026 (o de perto, a 3 px/m, e o de longe, a 1 px/m, os dois já no quadro da ficha). O rumo do campo, 178,8 graus, saiu
   do contorno do gramado no OpenStreetMap; no satélite o meio do campo cai 2 m pro sul e 0,8 m pro oeste do meio das marcas do
   dono, e tudo foi medido a partir do campo do satélite.
   No quadro o SUL (o lado aberto, virado pro Dique do Tororó) fica à DIREITA, o NORTE à esquerda, o LESTE em cima e o OESTE
   embaixo.
   O SATÉLITE É OBLÍQUO: tudo o que é alto sai empurrado pro norte (e um pouco pro leste). A beira de fora da cobertura sai
   18,5 m deslocada e a boca, 20,8 m — a boca é ~12% mais alta que a beira de fora. Os semieixos foram medidos de uma beira à
   outra (o deslocamento é igual dos dois lados) e a cobertura ficou centrada no campo.
   · A BEIRA DE FORA da cobertura: elipse de 126 × 107,6 m (eu tinha 132,5 × 105).
   · A BOCA: 63,75 × 45,85 m nos fundos dos recortes; nos cabos, 2,4 m mais pra dentro (61,35 × 43,45).
   · 36 GOMOS (não 40): os cabos medidos um a um no satélite, iguais nos quatro quadrantes — mais juntos nos fundos (9,2°) e
     mais abertos nas laterais (13,7°); o meio de cada lado cai no meio de um gomo.
   · CINCO FILEIRAS DE ALMOFADAS (não três): a de dentro recortada e quatro iguais, e o anel chato de fora, de 8,7 m.
   · A BEIRA DO GRAMADO: o degrau da frente do nível de baixo, medido no buraco da boca — no fundo norte a 64,5 m do meio,
     reto até 23 m de cada lado do eixo; nas laterais a 41 m (os bancos de reserva encostados nela); o canto, de 18 m de raio.
   AS FOTOS DE DENTRO (a de 2023, Bahia x Vasco, e as de 2013): três níveis de cadeiras em ferradura, aberta no sul, e entre o
   do meio e o de cima a faixa dos CAMAROTES — duas fileiras de cadeiras azul-marinho na frente das salas de vidro. As testeiras
   do nível do meio e do de cima são PAINÉIS DE LED AZUIS (a faixa cor de vinho saiu). Nos níveis do meio e de cima, as caixas
   dos vomitórios ficam na FRENTE, uma por escada; o de baixo não tem vomitório à vista. Atrás do gol norte, no nível de baixo, o
   MOSAICO de cadeiras brancas, azuis e vermelhas (as listras vermelhas atravessadas; as letras azuis grandes eu não consegui
   ler, então ficou o salpicado das três cores, sem letra).
   A FACHADA (as quatro de fora): os PILARES BRANCOS INCLINADOS, que abrem pra fora subindo (uns 5 m), um em cada cabo e outro
   no meio de cada gomo, com as LÂMINAS BRANCAS deitadas entre eles; embaixo, o andar aberto e a ESPLANADA elevada (uns 6,5 m,
   13 m de largura) que dá a volta na ferradura; nas duas pontas, os painéis vermelhos (sem a marca do patrocinador). No lado
   aberto, a laje envidraçada no alto do nível do meio, em cima dos pilares cinza altos, e os pilares brancos finos até a
   cobertura; o letreiro ARENA FONTE NOVA na frente da laje (o nome do patrocinador, que está na foto, não entra).
   A COBERTURA: a boca mais alta que a beira de fora (o satélite), os mastros brancos em pé na boca, ligados em cima por um cabo
   de volta (as fotos de dentro: eles sobem da boca contra o céu — eu tinha posto no terço de fora), a passarela preta da luz
   por baixo, perto da boca, e os dois telões.
   ESTIMADO: as alturas (a beira de fora a 35,5 m e a boca a 39,9 m, pela razão dos deslocamentos e pela foto de fora, em que o
   fim do nível de cima fica logo abaixo da beira), a fundura de cada nível (a cobertura esconde a arquibancada no satélite;
   as fileiras saíram das fotos), onde acaba cada nível na boca da ferradura e o tamanho dos telões.
   Os ARREDORES de verdade (as marcas do dono e o levantamento do OpenStreetMap) vão no `ajusteArredores`: o edifício-garagem
   com o estacionamento em cima, a esplanada do sul com as tendas, as árvores das encostas.
   AS TORCIDAS (escolha minha, sem mapa de setores): a Bamor atrás do gol do norte, a Terror Tricolor ao lado dela; a
   visitante no canto do sudeste, embaixo, onde está a torcida de fora na foto de jogo do dono. */
import { beiraDoCampo, guardaCorpo } from '../dentro.mjs';
const RAD = Math.PI / 180;
/* o azul claro (verde-água) dos níveis de baixo e de cima, e o azul mais fechado do anel do meio, o único de tom diferente
   (dono, 16/11/2026: "só o anel central da arena fonte nova tem arquibancada com tom diferente do azul claro predominante") */
/* (28/12/2026, dono, com duas fotos de dentro: "tem a cor das cadeiras toda azul, refaça": o mosaico branco, azul e vermelho de trás do gol do norte era de um dia de festa e saiu; o
   azul-turquesa ficou mais azul, medido nas duas fotos) */
const AGUA = '#2ba6c2', AGUA2 = '#2499b6', MEIO = '#2b84b0', MEIO2 = '#2677a3';
/* o LED azul das testeiras, as cadeiras azul-marinho e o vidro dos camarotes, o concreto */
const LED = '#3557b8', MARINHO = '#262c47', VIDRO = '#3e4f60', CONC = '#dfe0dc';
/* a beira de dentro e os fundos dos níveis (o contorno abre `d` metros pra fora; a − r e b − r ficam iguais, pro anel `reto`) */
const C = d => ({ a: 64.5 + d, b: 41 + d, r: 18 + d });
/* a cobertura: a boca nos cabos e a beira de fora (elipses medidas no satélite); a linha das lâminas da fachada, 5 m pra dentro
   da beira (os pilares sobem até o meio do anel chato de fora); a beira da esplanada elevada */
const BOCA = { a: 61.35, b: 43.45, forma: 'elipse' }, BEIRA = { a: 126, b: 107.6, forma: 'elipse' };
const LAMINAS = { a: 121, b: 102.6, forma: 'elipse' }, ESPLANADA = { a: 134, b: 116, forma: 'elipse' };
/* o raio da elipse e o do retângulo de canto redondo no ângulo `ang` (a mesma conta do gerador) */
const naElipse = (E, ang) => E.a * E.b / Math.hypot(E.b * Math.cos(ang * RAD), E.a * Math.sin(ang * RAD));
const noRet = (c, ang) => { const ax = Math.abs(Math.cos(ang * RAD)), ay = Math.abs(Math.sin(ang * RAD)), r = c.r;
  if (ax > 1e-9 && (c.a / ax) * ay <= c.b - r + 1e-9) return c.a / ax;
  if (ay > 1e-9 && (c.b / ay) * ax <= c.a - r + 1e-9) return c.b / ay;
  const cx = c.a - r, cy = c.b - r, dc = ax * cx + ay * cy; return dc + Math.sqrt(Math.max(0, dc * dc - (cx * cx + cy * cy - r * r))); };
/* O FUNDO DO NÍVEL DE CIMA: o retângulo de canto redondo de 46 m, cortado nos cantos pela fachada (1,6 m pra dentro das
   lâminas) — no canto o retângulo passava da linha dos pilares. De 3 em 3 graus. */
const FUNDO = { forma: 'raios', a: 110.5, b: 87, raios: Array.from({ length: 120 }, (_, i) => Math.min(noRet(C(46), 3 * i), naElipse(LAMINAS, 3 * i) - 1.6)) };
/* onde a ferradura abre: o nível de baixo vai mais perto do meio do fundo sul que os de cima */
const AB1 = 24, AB2 = 30;
/* os cabos da cobertura, medidos no satélite num quadrante e espelhados nos outros três (36 gomos) */
const Q = [4.6, 13.55, 22.25, 31.3, 40.7, 50.4, 60.75, 71.3, 83.15];
const CABOS = [...Q, ...Q.map(a => 180 - a).reverse(), ...Q.map(a => 180 + a), ...Q.map(a => 360 - a).reverse()];
/* os pilares da fachada: um em cada cabo e outro no meio de cada gomo, só na ferradura (o vão de cada ponta é o painel vermelho) */
const PILARES = [...CABOS, ...CABOS.map((a, i) => (a + (i < 35 ? CABOS[i + 1] : CABOS[0] + 360)) / 2 % 360)].filter(a => a > 35.5 && a < 324.5).sort((x, y) => x - y);
/* o eixo do viaduto do metrô (as duas vias de ponte do OpenStreetMap, a linha do meio) */
const METRO = [[-185.5, 4], [-192.5, 28.5], [-197.5, 48], [-202, 73.5], [-204.5, 101], [-203.5, 136.5], [-201.5, 167.5], [-194.5, 206.5], [-190, 230]];
/* as faixas de asfalto entre as vagas do estacionamento em cima do edifício-garagem: retas paralelas, uma a cada 12,8 m, no
   rumo medido no satélite, cortadas pelo contorno do OpenStreetMap */
const FAIXAS_GARAGEM = [[[-173.7, 102.1], [-141.3, 49.2]], [[-174.2, 127.6], [-131.2, 57.1]], [[-170.2, 145.5], [-121.8, 66.3]], [[-163.7, 159.5], [-112.4, 75.5]],
  [[-154.8, 169.5], [-102.3, 83.5]], [[-143.4, 175.4], [-91.5, 90.4]], [[-130.8, 179.3], [-80.5, 97]], [[-118.2, 183.1], [-69.2, 103.1]], [[-105.5, 187], [-58, 109.2]],
  [[-92.6, 190.4], [-46.1, 114.3]], [[-78.4, 191.7], [-33.4, 118]], [[-61.6, 188.7], [-20.6, 121.7]], [[-40.5, 178.8], [-13.6, 134.7]]];
/* (`pisoPintado`: de longe cada nível é uma mancha de cor só, como nas fotos; com o piso de concreto a cadeira saía apagada) */
/* onde a casa inventada não nasce (`reservas`): o Street View mostra grama, árvore, estacionamento ou o trilho entre a rua e
   a 1ª fileira de verdade — */
const RESERVAS = [
  // o canteiro de grama e palmeiras entre a Costa e Silva e a Vasco da Gama
  [[10, 185], [23.4, 202.8], [65.8, 173.7], [102, 145.8], [151.1, 112.6], [194.2, 81.1], [215.8, 67.1], [236, 60.9],
   [221.6, -2.9], [182.9, 37.3], [112.8, 96.1], [99.8, 110.8], [46.8, 149.5], [32.3, 162.2]],
  // o barranco de grama da beira de lá da Vasco da Gama, até as casas do alto
  [[250.5, 60.6], [239, 60.3], [215.8, 67.1], [102, 145.8], [65.8, 173.7], [23.4, 202.8], [34.2, 218.5], [76.6, 189.4],
   [113.2, 161.2], [224.2, 84.3], [240.8, 79.4], [250, 79.6]],
  // a faixa entre a Ladeira e o trilho do metrô (as árvores e a fachada velha)
  [[-192.1, 73.7], [-159.4, -22.3], [-138.4, -90], [-153.2, -90], [-172.7, -26.6], [-205.3, 69.1]],
  // o quarteirão do estádio entre a Ladeira e a Anfrísia (a grama, as árvores e o estacionamento)
  [[-87.3, -212.3], [-100.1, -193.3], [-112.5, -164.8], [-128.8, -119.1], [-159.4, -22.3], [-192.1, 73.7], [0, 0], [26, -157],
   [-82, -157], [-87, -159]],
  // a ponta de baixo da Ladeira, ao sul do prédio comprido (as árvores do cruzamento)
  [[-87, -212], [-130, -212], [-130, -183], [-105, -183]],
  // o jardim do casarão salmão da esquina da Anfrísia (a árvore e o muro com grade)
  [[-83, -197], [-69, -197], [-68, -207], [-80, -219], [-83, -219]],
];
const CADEIRA = (cor, cor2, mais) => ({ cor, cor2, padrao: 'mosaico', mistura: 0.35, corredor: 15, pisoPintado: true, ...mais });
/* um ponto da elipse `E`, `dr` metros pra fora, e o ângulo da normal ali (o giro de uma peça encostada na fachada) */
const naFachada = (E, ang, dr) => { const r = naElipse(E, ang) + (dr || 0); return [Math.cos(ang * RAD) * r, Math.sin(ang * RAD) * r]; };
const normalDe = (E, ang) => { const [x, y] = naFachada(E, ang); return Math.atan2(y / (E.b * E.b), x / (E.a * E.a)) / RAD; };
/* uma peça curva no lado aberto: de `a0` a `a1` graus em gomos de `passo`, de `dr0` a `dr1` metros da elipse `E` */
const arco = (E, a0, a1, passo, dr0, dr1, y, h, cor) => { const pecas = [];
  for (let a = a0; a < a1 - 1e-6; a += passo) { const am = a + passo / 2, r = naElipse(E, am), [u, v] = naFachada(E, am, (dr0 + dr1) / 2);
    pecas.push({ u, v, w: dr1 - dr0, d: r * passo * RAD + 0.5, h, y, cor, giro: am, casco: false }); }
  return pecas; };

export default {
  id: 'estadio-arena-fonte-nova', nome: 'Arena Fonte Nova', clubes: ['bahia'], norte: 178.8, vazado: 0.3, folga: 37,
  chao: { cor: '#9a988f' },
  /* (o gramado novo, dono, 28/12/2026: nas duas fotos de dentro o corte é em faixas atravessadas, suaves; a grama para uns 2,3 m antes da arquibancada e dali é um passeio claro de concreto) */
  campo: { corMargem: '#c6c3b8', gramado: { corte: 'atravessado', estado: 'arena', contorno: { a: 62.2, b: 38.7, r: 15.7 } } },
  corMureta: '#cfd1d2', alambrado: false, muro: false,
  aneis: [
    /* EMBAIXO: o anel verde-água, sem vomitório; na boca da ferradura, o piso atrás do gol */
    { dentro: C(0), fora: C(19), h: [1.6, 9.4], fileiras: 22, reto: true,
      trechos: [
        { de: -AB1, ate: AB1, tipo: 'passagem', cor: '#b9b6ac' },
        { de: AB1, ate: 360 - AB1, ...CADEIRA(AGUA, AGUA2, { vomitorios: false }) }] },
    /* NO MEIO: o nível estreito, o único de outro tom: azul mais fechado, atrás do LED; as caixas dos vomitórios na frente */
    { dentro: C(19), fora: C(27), h: [10.9, 14.9], fileiras: 8, reto: true, corredorFrente: 1.2, corMureta: LED,
      trechos: [
        { de: -AB2, ate: AB2, tipo: 'vazio' },
        { de: AB2, ate: 360 - AB2, ...CADEIRA(MEIO, MEIO2, { vomitorios: { f: 0.1, cada: 1 } }) }] },
    /* OS CAMAROTES: duas fileiras de cadeiras azul-marinho na frente das salas de vidro */
    { dentro: C(27), fora: C(30), h: [15.8, 16.6], fileiras: 2, reto: true, corMureta: '#cfd1d2',
      trechos: [
        { de: -AB2, ate: AB2, tipo: 'vazio' },
        { de: AB2, ate: 360 - AB2, cor: MARINHO, cor2: '#30375a', padrao: 'mosaico', mistura: 0.2, corredor: 0, vomitorios: false, pisoPintado: true,
          paredeAtras: true, parapeito: 3.1, corFachada: VIDRO, montantes: { cada: 4, cor: '#d9dcdc' } }] },
    /* EM CIMA: o mesmo azul claro de baixo, atrás do LED, na ferradura inteira (o trecho sem cadeira que eu tinha posto no
       noroeste saiu — dono, 16/11/2026: "coloque as cadeiras azuis no noroeste do nível de cima"). A frente 0,3 m pra fora do
       vidro dos camarotes; as escadas saem em esquadro com a frente e o fundo é o corte da fachada nos cantos (`normal`). */
    { dentro: C(30.3), fora: FUNDO, h: [19.8, 31.2], fileiras: 18, normal: true, corredorFrente: 1.4, corMureta: LED,
      trechos: [
        { de: -AB2, ate: AB2, tipo: 'vazio' },
        { de: AB2, ate: 360 - AB2, ...CADEIRA(AGUA, AGUA2, { vomitorios: { f: 0.07, cada: 1 } }) }] }
  ],
  fachada: { cor: CONC,
    /* os pilares brancos inclinados: o pé 4 m pra dentro das lâminas, no chão, e a cabeça 1,2 m pra fora, embaixo da cobertura */
    pilares: { angulos: PILARES, contorno: LAMINAS, h: 35, pe: -4, topo: 1.2, esp: 0.9, fundo: 1.1, cor: '#e6e7e3' },
    /* as galerias da ferradura: o andar da esplanada e o de cima, abertos, e as lâminas brancas deitadas até a cobertura; por
       fora, a esplanada elevada */
    galerias: { de: AB2, ate: 360 - AB2, dentro: FUNDO, fora: LAMINAS, pisos: [6.5, 12.4],
      bordas: Array.from({ length: 14 }, (_, i) => [13.6 + i * 1.48, 0.3, 0.3]), topo: 33.2, esp: 0.5, guarda: 1.1,
      cor: '#eef0ee', corPiso: '#cfcfc9', corFundo: '#3c3f43',
      deck: { fora: ESPLANADA, h: 6.5, guarda: 1.1, cor: '#e9eae6', corPiso: '#c9c8c1', corVao: '#55585a' } } },
  coberturasAnel: [
    /* a boca 4,4 m mais alta que a beira de fora; os mastros em pé na boca, com o cabo de volta em cima, e a passarela preta da
       luz pendurada perto da boca */
    { fora: BEIRA, dentro: BOCA, h: 35.5, cai: -4.4, angulos: [CABOS[35] - 360, ...CABOS], cor: '#f5f4ee', cor2: '#eeece4', bojo: 2.2, almofadas: 5, recorte: 2.4,
      corNervura: '#d4d2ca', larguraNervura: 0.1, bordaFora: { larg: 8.7, cor: '#e9e8e2' }, beiral: [2.6, 0.4], corBeiral: '#e4e3dd',
      /* (a lona é translúcida: de baixo ela é clara, como nas fotos do gramado — sem isso saía cinza-escura na sombra; e por baixo
         se veem os cabos, os radiais e os de volta entre as fileiras de almofadas) */
      corBaixo: '#e4e2da', luzBaixo: 0.6, trelicasBaixo: { alt: 0.5, cor: '#b4b5b0', voltas: [0.173, 0.346, 0.519, 0.692, 0.865] },
      aneis: [{ f: 0.1, larg: 2.4, cor: '#2b2e34', dh: -3.4 }, { f: 0.03, larg: 0.35, cor: '#eef0f1', dh: 12 }],
      mastros: { f: 0.03, h: 12, abre: 0.4, cor: '#f3f4f4', esp: 0.26, cada: 1 } }
  ],
  blocos: [
    /* O LADO ABERTO: a laje envidraçada no alto do nível do meio, colada nas lâminas, com a faixa branca embaixo e em cima */
    ...arco(LAMINAS, -AB2, AB2, 5, -9, 0, 11.2, 6, VIDRO),
    ...arco(LAMINAS, -AB2, AB2, 5, -9.2, 0.2, 11.2, 0.9, '#e6e6e1'), ...arco(LAMINAS, -AB2, AB2, 5, -9.2, 0.2, 16.2, 1.1, '#ecece8'),
    /* a esplanada elevada segue além das pontas da ferradura até a beira da praça das tendas (o satélite: ela encosta na praça
       a uns 20° do eixo, dos dois lados) */
    ...arco(ESPLANADA, 19, AB2, 2.75, -13.2, 0, 5.9, 0.6, '#c9c8c1'), ...arco(ESPLANADA, -AB2, -19, 2.75, -13.2, 0, 5.9, 0.6, '#c9c8c1'),
    ...arco(ESPLANADA, 19, AB2, 2.75, -0.4, 0, 6.5, 1.1, '#e9eae6'), ...arco(ESPLANADA, -AB2, -19, 2.75, -0.4, 0, 6.5, 1.1, '#e9eae6'),
    /* os pilares cinza altos embaixo da laje e os brancos finos de cima, até a cobertura */
    ...[-24, -18, -12, -6, 0, 6, 12, 18, 24].map(a => { const [u, v] = naFachada(LAMINAS, a, -1.6); return { u, v, w: 1.5, d: 1.5, h: 11.2, cor: '#a7a8a4', giro: a, casco: false }; }),
    ...[-25, -20, -15, -10, -5, 0, 5, 10, 15, 20, 25].map(a => { const [u, v] = naFachada(LAMINAS, a, 0.3); return { u, v, w: 0.6, d: 0.6, y: 17.3, h: 17.7, cor: '#eceeeb', giro: a, casco: false }; }),
    /* o letreiro na frente da laje (só o nome do estádio) */
    { u: naElipse(LAMINAS, 0) + 0.35, v: 0, w: 0.6, d: 26, h: 2.4, y: 13.4, cor: '#f4f4f0', texto: 'ARENA FONTE NOVA', corTexto: '#c2272d', textoFace: true, giro: 0,
      textoLargura: 0.92, textoAltura: 0.62, casco: false },
    /* os dois painéis vermelhos nas pontas da ferradura, no vão entre a ponta e o primeiro pilar */
    ...[33, -33].map(a => { const [u, v] = naFachada(LAMINAS, a, 0.5); return { u, v, w: 0.5, d: 10, h: 23, y: 8, cor: '#b3262b', giro: normalDe(LAMINAS, a), casco: false }; }),
    /* os telões pendurados perto da passarela: o grande no norte e o do sul */
    { u: -66, v: 0, w: 1.4, d: 14.5, h: 10, y: 22, cor: '#17181c', cobertura: true }, { u: -65.2, v: 0, w: 0.2, d: 13.3, h: 8.8, y: 22.6, cor: '#2b3550', cobertura: true },
    { u: 66, v: 0, w: 1.2, d: 10.5, h: 6.5, y: 25, cor: '#17181c', cobertura: true },
    /* a fileira de tendas brancas na beira da esplanada do sul (o satélite e as fotos de fora) */
    ...Array.from({ length: 11 }, (_, i) => ({ u: 131.5, v: -27 + i * 7, w: 5.6, d: 5.6, h: 3.4, cor: '#f2f2ee', casco: false }))
  ],
  /* A BEIRA DO CAMPO com as peças da sessão dos modelos (dono, 28/12/2026, o primeiro estádio a receber): os dois bancos do lado oeste, as traves com rede, as placas de LED do nosso jogo, o
     guarda-corpo de vidro na frente dos dois anéis de cima e o corrimão das escadas */
  pecas: [...beiraDoCampo({ muro: [64.5, 41, 18], bancos: { lado: -1, u: [-13, 13] }, cores: ['#1f4fa3', '#c8302a'] }), ...guardaCorpo(C(19), AB2, 360 - AB2, 11.5), ...guardaCorpo(C(30.3), AB2, 360 - AB2, 20.4)],
  corrimaos: true,
  /* a câmera da foto de dentro de 2013: do gramado, olhando o lado aberto */
  vista: [-12, 1.7, 0, 100, 20, 0, 50],
  /* em volta, na cena de dentro: o que o satélite mostra no quadro (as ruas e as áreas do OpenStreetMap) */
  entorno: [
    /* a esplanada do sul e a escadaria que desce pra rua; a praça do noroeste; o estacionamento do sudoeste; as faixas de grama */
    { tipo: 'piso', pts: [[138.4, -31.4], [162.7, -31.6], [163.5, 14], [165, 30.1], [159.6, 35.2], [152, 39.5], [144.1, 41.2], [138.4, 41], [134.7, 50.4], [129.5, 48.1], [138.9, 30.1], [141.4, 16], [142.4, -1.5], [140.9, -18.1]],
      cor: '#c9c6bb', cor2: '#c1beb3', padrao: 'liso', y: 0.05 },
    { tipo: 'piso', pts: [[163, -31], [177, -31], [177, 31], [163, 31]], cor: '#a9a8a2', cor2: '#9f9e98', padrao: 'ladrilho', passo: 2, y: 0.06 },
    { tipo: 'piso', pts: [[-126.6, -38.5], [-145, -18], [-150, 3], [-160, -1], [-171.4, 33.3], [-169.4, 45.3], [-157.4, 36.7], [-149.8, 33.9], [-141.2, 47.1], [-126, 57.7], [-132.1, 26.9], [-134.6, 4.4], [-131.2, -24]],
      cor: '#c4c1b6', cor2: '#bcb9ae', padrao: 'liso', y: 0.05 },
    { tipo: 'piso', pts: [[70.4, -131.5], [83.2, -124.9], [74.7, -109.5], [95.3, -97.8], [108.3, -85.2], [126, -58.8], [132, -47], [136.8, -45.1], [218.8, -50], [225.7, -54.4], [224.9, -61.8], [186.5, -116.7], [158.4, -150.1], [99.4, -181.9], [72, -180.8]],
      cor: '#6d6e70', cor2: '#66676a', padrao: 'liso', y: 0.04 },
    { tipo: 'piso', pts: [[150.1, 107], [185.4, 84.2], [172.2, 81.6], [169.9, 71.2], [130.9, 97.8], [105.3, 113.6], [73.5, 134.1], [87.5, 147.9], [112, 133.1]], cor: '#6f9a55', cor2: '#679250', padrao: 'liso', y: 0.03 },
    { tipo: 'piso', pts: [[-2.2, 119.3], [-8.2, 125], [1.4, 127.3], [12.5, 127.6], [40.5, 121.7], [67.7, 111.8], [83.9, 103.3], [81.8, 99.4], [47.8, 111.2], [1, 117.6]], cor: '#6f9a55', cor2: '#679250', padrao: 'liso', y: 0.03 },
    /* as avenidas do Dique, a ladeira da Fonte das Pedras e as ruas de serviço em volta */
    { tipo: 'ruas', lista: [
      [14, [[113, 96], [121, 90], [131, 82], [163, 55], [183, 37], [195, 25], [212, 6]]], [14, [[216, 67], [194, 81], [151, 113], [121, 133], [102, 146]]],
      [12, [[-129, -119], [-143, -76], [-159, -22], [-180, 40], [-192, 74], [-194, 93], [-194, 130]]],
      [5, [[-17, 136], [-12, 135], [-12, 127], [2, 130], [18, 131], [36, 126], [78, 115]]], [5, [[-129, -119], [-75, -120], [-52, -125], [-31, -130], [9, -131]]],
      [5, [[-143, -76], [-129, -74], [-109, -83], [-81, -97], [-54, -109], [-26, -117]]], [5, [[216, -36], [134, -36]]], [5, [[131, 82], [119, 66]]],
      [5, [[89, -122], [104, -102], [111, -97], [124, -75], [128, -69]]], [5, [[111, -97], [136, -82], [187, -54]]], [5, [[121, 90], [150, 76], [174, 60], [200, 50]]]] },
    /* o edifício-garagem do nordeste, de estacionamento em cima (três retângulos pelo contorno do OpenStreetMap) */
    { tipo: 'predios', lista: [[-158, 92, 34, 80, 4, 8, 'g'], [-112, 104, 64, 44, 33, 8, 'g'], [-48, 148, 64, 50, -22, 8, 'g']] }
  ],
  /* OS ARREDORES DE VERDADE (as marcas do dono e o levantamento do OpenStreetMap; o satélite de longe pra conferir):
     · o edifício-garagem do nordeste tem o estacionamento em cima — o teto é o concreto claro das vagas com o asfalto das
       faixas, não o cinza-escuro de telhado (8 m: dois andares, como diz o mapa);
     · o metrô passa no viaduto coberto, de teto cor de ferrugem, a oeste da ladeira da Fonte das Pedras (no mapa é linha de
       trem, que os arredores não desenham);
     · as matas das encostas (a do sudeste, atrás do estacionamento, a do sudoeste e o bosque do nordeste) levam as árvores
       que o satélite mostra, em vez do verde liso;
     · a escadaria cinza que desce da esplanada do sul pra rua.
     As casas da 1ª fileira (a Ladeira da Fonte das Pedras, a Anfrísia Santiago e a beira de lá da Vasco da Gama) levam a
     ficha de cada uma pelo Street View (arredores/estadio-arena-fonte-nova.casas.json): `perto` carrega o mapa de perto, que
     é o do levantamento com as fichas, sem nada andar. */
  ajusteArredores: {
    perto: true,
    /* o mapa no padrão novo (28/12/2026): a Ladeira da Fonte das Pedras com as casas do outro lado, a Costa e Silva até o canteiro e a Anfrísia Santiago */
    lotesSo: [[[0, 0], [1, 0], [1, 1]]], quadro: { u0: -212, u1: 252, v0: -214, v1: 202 },  marcasEm: { 5: [-113, -176] },
    limite: [[-206, 150], [-206, 70], [-199, 40], [-189, 5], [-182, -25], [-192, -62], [-190, -100], [-176, -136], [-160, -165], [-134, -200], [-112, -211], [-78, -211], [-74, -182], [22, -183], [24, -208], [42, -208], [46, -172], [76, -184], [150, -166], [205, -115], [238, -58], [249, -46], [249, -18], [212, 38], [176, 72], [118, 110], [62, 149], [14, 184], [-14, 184], [-60, 199], [-120, 199], [-172, 170]],
    reservas: RESERVAS,
    predios: { 'Edifício Garagem Arena Fonte Nova': { h: 8, cor: '#9c9a93', corTeto: '#c4c2bb' } },
    pisos: [{ pts: METRO, larg: 12, y: 9.5, cor: '#8b5e47' }, ...FAIXAS_GARAGEM.map(pts => ({ pts, larg: 5, y: 8.12, cor: '#7b7c7b' }))],
    entorno: [
      ...METRO.slice(0, -1).flatMap((q, i) => [q, [(q[0] + METRO[i + 1][0]) / 2, (q[1] + METRO[i + 1][1]) / 2]]).map(([u, v]) => ({ tipo: 'predio', u, v, w: 2.4, d: 2.4, h: 9.4, cor: '#a3a19b' })),
      { tipo: 'piso', pts: [[235, -50], [230, -69], [209, -99], [189, -125], [155, -163.5], [139, -172], [119, -177], [106, -193], [82, -199], [69, -190], [59, -179], [46, -185], [43, -193], [43, -248], [236, -248]], cor: '#5f8a4c', y: 0.05 },
      { tipo: 'arvores', u: 140, v: -175, w: 196, d: 150, n: 450 },
      { tipo: 'piso', pts: [[-248, -241], [-264, -248], [-290, -248], [-296, -198], [-252, -151], [-225, -170], [-203, -189], [-200, -209], [-231, -244]], cor: '#5f8a4c', y: 0.05 },
      { tipo: 'arvores', u: -250, v: -200, w: 100, d: 100, n: 220 },
      { tipo: 'piso', pts: [[173, 142], [166, 139], [160, 143], [162, 152], [159, 153], [164, 166], [162, 177], [166, 182], [175, 179], [183, 185], [188, 179], [193, 173], [200, 170], [193, 162], [188, 156], [190, 151], [183, 146]], cor: '#5f8a4c', y: 0.05 },
      { tipo: 'arvores', u: 180, v: 162, w: 42, d: 46, n: 50 },
      { tipo: 'piso', pts: [[163, -31], [177, -31], [177, 31], [163, 31]], cor: '#a9a8a2', cor2: '#9f9e98', padrao: 'ladrilho', passo: 2, y: 0.06 }] },
  jogo: { mandante1: [186, 226], mandante2: [241, 267], mandante3: [269, 295], visitante: [17, 41], tunelMandante: 262, tunelVisitante: 278, folgaPM: 4,
          fracao: { mandante1: 0.5, mandante2: 0.5, mandante3: 0.5, visitante1: 0.5, visitante2: 0.55, visitante3: 0.45 },
          torcidas: { bamor: 'mandante1', terror_tricolor: 'mandante2' } }
};
