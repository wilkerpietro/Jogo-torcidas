/* AS FICHAS DOS ESTÁDIOS (ver estadio_lowpoly.mjs pro quadro e os ângulos:
   u ao longo do campo, v atravessado, 0° = atrás do gol da direita, 90° = a
   lateral de cima, 180° = atrás do gol da esquerda, 270° = a lateral de baixo).
   Medidas em metros, tiradas das fotos de satélite e aéreas de referência. */
const VERM = '#c8102e', PRETO = '#18181a', BRANCO = '#f1f0ea', AMARELO = '#e8c020';
const E = (a, b) => ({ a, b, forma: 'elipse' });
const MAR_AM = '#efc12f', MAR_AZ = '#4a8fd0', MAR_AZ2 = '#3b7cc0', MAR_BG = '#e7e2d0';
const MOR_V = '#c9373b', MOR_V2 = '#b32d31';
const ILHA_V = '#c93a43';
const ROM_V = '#c3cf9c', ROM_V2 = '#b2c088';
/* o arco da abóbada do Romeirão, da treliça da frente ao pé de trás */
const ROM_ARCO = [[0, 20.5], [0.18, 23], [0.4, 23.6], [0.6, 21.5], [0.78, 17], [0.9, 11], [1, 4.5]];
const BEI_V = '#c8343a', BEI_V2 = '#b22c33';
const GRE_A = '#5aa7d8', GRE_A2 = '#4a93c8';
/* o contorno de fora do andar de cima do Arruda, a `d` metros do de dentro */
const ARR_FORA = d => ({ a: 90 + d, b: 59 + d, r: 59 + d });
const ARR_BANDAS = [['#c3202d', 30], ['#efeee9', 13], ['#1d1d1f', 30], ['#efeee9', 13]];
const ILHA_TETO = { h: 26, larg: 11, avanco: 2.5, cai: 1.2, cor: '#8f8e89', cor2: '#7d7c78', listras: true, corTrelica: '#5f5e5b', corPilar: '#8a8985' };
const NEO_B = '#ecebe6', NEO_C = '#b9bbbb';

/* o Castelão (dono, 18/11/2026): os trechos do lance de baixo entre os quatro vãos dos escanteios (o canto fica a uns 34° do
   eixo), a lateral sul de quatro lances, o camarote e o lance de cima */
/* OS VÃOS DOS ESCANTEIOS (dono, 18/11/2026: "Os vãos na parte inferior existem nos 4 escanteios. Na parte superior só nos
   2"; os ângulos saem dos mapas de setores que ele mandou — o norte do mapa fica à esquerda da tela, então a lateral Oeste,
   a Premium dos camarotes, é a de baixo). Do lado da Bossa Nova (em cima na tela) o vão é quase radial e só corta o lance de
   baixo, em 38° e 143,5°. Do lado dos camarotes o vão é uma faixa RETA, perpendicular à lateral (`corteDe`/`corteAte`, em u),
   e o de cima NÃO continua o de baixo ("os vãos da superior da lateral sul não estão alinhados com os inferiores"): o de baixo
   encosta no canto do campo (u de 46,5 a 50 m) e o de cima fica uns 6 m mais pra fora (de 52,5 a 56 m). Os ângulos aqui são
   só a referência, onde a reta passa no meio da fundura */
const CAST_VB = [46.5, 50], CAST_VC = [52.5, 56];
const CAST_CANTOS = [[-43.2, 36, { corteDe: CAST_VB[1] }], [40, 141.5], [145.5, 223.2, { corteAte: -CAST_VB[1] }], [225.3, 314.7, { corteDe: -CAST_VB[0], corteAte: CAST_VB[0] }]];
const CAST_VAOS_BAIXO = [[36, 40], [141.5, 145.5], [223.2, 225.3, { corteDe: -CAST_VB[1], corteAte: -CAST_VB[0] }], [314.7, 316.8, { corteDe: CAST_VB[0], corteAte: CAST_VB[1] }]];
const CAST_VAOS = [[236.6, 238.3, { corteDe: -CAST_VC[1], corteAte: -CAST_VC[0] }], [301.7, 303.4, { corteDe: CAST_VC[0], corteAte: CAST_VC[1] }]];
/* (a lateral sul de quatro lances vai de vão a vão, como na foto do canto: os camarotes chegam até o vão do escanteio) */
const CAST_SUL = [238.3, 301.7], CAST_SUL_CORTE = { corteDe: -CAST_VC[0], corteAte: CAST_VC[0] };
/* (os dois níveis de camarote vão mais longe na ponta sul, até onde começa o lance de cima do canto: no print do canto sul,
   dono 22/12/2026, a laje do primeiro nível acaba a 50,8° do eixo, vista do meio do campo, e a do segundo a 53,2° — com o
   corte em 52,5 m elas paravam uns 60 px antes. Na ponta norte o corte em −52,5 m já batia com o print do canto norte) */
const CAST_CAM_CORTE = { corteDe: -CAST_VC[0], corteAte: CAST_VC[1] };
/* (o vidro das salas dos camarotes, visto de dentro: quase preto, com o verde só de leve — os prints, 22/12/2026) */
const CAST_VIDRO_SALA = '#26302e';
/* o vidro VERDE-ESCURO dos camarotes (dono, 18/11/2026: "A fachada da parte do camarote é um vidro de cor verde escuro") */
/* (dono, 22/12/2026, com as fotos de frente: "Essa parte central é um vitral verde" — o verde-escuro de 18/11 volta) */
const CAST_VIDRO = '#28453e';
/* o camarote: quatro fileiras de cadeira na frente das salas de vidro, separadas pelos montantes claros (a foto do canto sul) */
/* (as salas são estreitas, uns 3 m cada uma — a foto da lateral oeste vista do leste, 22/12/2026) */
/* (dono, 22/12/2026: "Os camarotes ainda são diferentes da realidade" — no print do meio do campo pro oeste os montantes são
   finos, um a cada 66 px no primeiro nível e a cada 63 px no segundo, com seis cadeiras de um e sete do outro entre dois; as
   pontas dos níveis, nos prints dos cantos, são de concreto claro) */
const CAST_CAMAROTE = { cor: '#e4e6e0', cor2: '#cfd5d0', padrao: 'mosaico', mistura: 0.2, corredor: 0, vomitorios: false, paredeAtras: true,
  corFachada: CAST_VIDRO_SALA, corLado: '#cfd2cf', encostoEmPe: true, montantes: { cada: 3, cor: '#d9dbd6' } };
/* (as bocas do lance de cima com a escada em Y — dono, 18/11/2026: "Observe que as escadas são em Y": da boca pra baixo
   desce uma escada só, e pra cima sobem duas, uma de cada lado do patamar) */
/* (as cadeiras cinza-claro, quase brancas, das fotos do meio do campo, 22/12/2026) */
/* (OS PRINTS DE DENTRO, 22/12/2026: a boca abre a uns 30% da fundura, com a caixa de uns 3 m e a PLACA VERDE de saída no
   parapeito em cima dela; da boca pra baixo desce uma escada só e pra cima sobem duas, a uns 5 m uma da outra. Atrás da última
   fileira, o muro claro até 25 m e a viga escura até 27,4 m) */
const CAST_CIMA = { cor: '#d3d7d4', cor2: '#b9c0bd', padrao: 'mosaico', mistura: 0.3, parapeito: 4.1, faixasFundo: [[25, '#c4c7c3'], [27.4, '#2b2d2f']], corEscada: '#a29d93',
  vomitorios: { f: 0.4, cada: 1, emY: true, asa: 1, larg: 3, fundo: 2.6, placa: '#1f6e4a', corParapeito: '#dcddd8', corPatamar: '#aaa59b' } };
const CAST_FASCIA = { forma: 'raios', a: 98.3, b: 70.0, raios: [98.3, 98.3, 98.3, 98.2, 98.1, 98.0, 97.9, 97.9, 97.9, 97.8, 97.7, 97.4, 96.9, 96.1, 95.0, 93.5, 91.6, 89.5, 87.0, 84.5, 81.9, 79.4, 77.0, 75.0, 73.3, 72.0, 71.0, 70.4, 70.0, 70.0, 70.0, 70.2, 70.3, 70.6, 70.8, 71.2, 71.6, 72.2, 73.0, 74.0, 75.3, 76.9, 78.8, 80.8, 82.9, 85.2, 87.3, 89.4, 91.2, 92.8, 94.1, 95.1, 95.8, 96.2, 96.4, 96.4, 96.3, 96.2, 96.0, 95.9, 95.9, 95.9, 96.0, 96.2, 96.3, 96.4, 96.4, 96.2, 95.8, 95.1, 94.1, 92.8, 91.2, 89.4, 87.3, 85.2, 82.9, 80.8, 78.8, 76.9, 75.3, 74.0, 73.0, 72.2, 71.6, 71.2, 70.8, 70.6, 70.3, 70.2, 70.0, 70.0, 70.0, 70.4, 71.0, 72.0, 73.3, 75.0, 77.0, 79.4, 81.9, 84.5, 87.0, 89.5, 91.6, 93.5, 95.0, 96.1, 96.9, 97.4, 97.7, 97.8, 97.9, 97.9, 97.9, 98.0, 98.1, 98.2, 98.3, 98.3] };
const CAST_VIGA = { forma: 'raios', a: 125.0, b: 99.3, raios: [125.0, 125.0, 124.8, 124.6, 124.4, 124.2, 124.0, 123.9, 123.8, 123.7, 123.6, 123.3, 122.8, 122.0, 120.8, 119.2, 117.3, 115.2, 112.8, 110.3, 108.0, 105.7, 103.8, 102.2, 101.1, 100.2, 99.7, 99.5, 99.4, 99.3, 99.3, 99.2, 99.0, 98.9, 98.8, 98.9, 99.2, 99.8, 100.8, 102.2, 104.0, 106.1, 108.5, 110.9, 113.3, 115.7, 117.7, 119.5, 120.9, 122.0, 122.7, 123.1, 123.3, 123.3, 123.2, 123.0, 122.8, 122.7, 122.6, 122.5, 122.5, 122.5, 122.6, 122.7, 122.8, 123.0, 123.2, 123.3, 123.3, 123.1, 122.7, 122.0, 120.9, 119.5, 117.7, 115.7, 113.3, 110.9, 108.5, 106.1, 104.0, 102.2, 100.8, 99.8, 99.2, 98.9, 98.8, 98.9, 99.0, 99.2, 99.3, 99.3, 99.4, 99.5, 99.7, 100.2, 101.1, 102.2, 103.8, 105.7, 108.0, 110.3, 112.8, 115.2, 117.3, 119.2, 120.8, 122.0, 122.8, 123.3, 123.6, 123.7, 123.8, 123.9, 124.0, 124.2, 124.4, 124.6, 124.8, 125.0] };
const CAST_COB = { forma: 'raios', a: 133.7, b: 107.7, raios: [133.7, 133.7, 133.7, 133.7, 133.7, 133.7, 133.8, 133.8, 133.8, 133.8, 133.5, 133.1, 132.4, 131.3, 129.9, 128.2, 126.1, 123.8, 121.4, 118.9, 116.5, 114.3, 112.4, 110.9, 109.7, 108.8, 108.2, 107.9, 107.7, 107.7, 107.7, 107.7, 107.7, 107.8, 108.0, 108.3, 108.9, 109.8, 111.0, 112.5, 114.3, 116.3, 118.5, 120.7, 122.9, 124.9, 126.7, 128.1, 129.3, 130.1, 130.7, 131.0, 131.1, 131.1, 131.1, 131.0, 130.9, 130.8, 130.7, 130.7, 130.7, 130.7, 130.7, 130.8, 130.9, 131.0, 131.1, 131.1, 131.1, 131.0, 130.7, 130.1, 129.3, 128.1, 126.7, 124.9, 122.9, 120.7, 118.5, 116.3, 114.3, 112.5, 111.0, 109.8, 108.9, 108.3, 108.0, 107.8, 107.7, 107.7, 107.7, 107.7, 107.7, 107.9, 108.2, 108.8, 109.7, 110.9, 112.4, 114.3, 116.5, 118.9, 121.4, 123.8, 126.1, 128.2, 129.9, 131.3, 132.4, 133.1, 133.5, 133.8, 133.8, 133.8, 133.8, 133.7, 133.7, 133.7, 133.7, 133.7] };
/* AS CURVAS MEDIDAS NOS PRINTS DE DENTRO (dono, 22/12/2026, com os 12 prints do meio do campo: "Corrija os lances de
   arquibancada com as escadas entre os lances pra ficar batendo com os prints internos do estádio"): as 12 fotos, calibradas
   pelas linhas do gramado, viraram uma faixa de 360° em volta do meio do campo; nela se mediu, ângulo a ângulo, a altura no céu
   do pé da fáscia do lance de cima (que fica a 9,5 m do chão), do alto da viga atrás da última fileira (27,4 m) e da beira da
   cobertura em cima da faixa clara (32,4 m) — e daí a distância de cada uma. Um raio a cada 3°, a partir do gol sul; leste e
   oeste iguais, mas os cantos do lado sul são bem mais cheios que os do norte (a fáscia passa 8 m mais longe a 45° que a 135°) */
const castMais = (c, d) => ({ forma: 'raios', a: c.a + d, b: c.b + d, raios: c.raios.map(r => Math.round((r + d) * 10) / 10) });
/* o muro da frente do lance de baixo (a foto de trás do gol norte, 22/12/2026, calibrada pelas linhas do campo): 66 m do meio
   do campo atrás dos gols, 46 m nas laterais e o canto de uns 20 m */
const CAST_MURO = { a: 66, b: 46, r: 20 };
/* AS ESCADAS DO LANCE DE BAIXO ABREM EM LEQUE (os prints do meio do campo, 22/12/2026, com a câmera de cada um calibrada: o pé
   e o alto de cada escada medidos no print e o lugar, o passo e o leque ajustados até a linha projetada cair em cima, com
   uns 4 a 6 px de erro). Vista do meio, cada escada sobe quase em pé, fechando um pouco pro centro da foto — nem no raio do
   meio do campo, nem em esquadro com o muro: o leque sai de um ponto no eixo, ATRÁS do meio do campo, do outro lado (`foco:
   [ângulo, distância]` no trecho) — 30 m atrás do gol norte, 20 m atrás do sul, 160 m no leste (quase em esquadro) e 90 m no
   oeste. Os lugares, no pé de cada uma:
   - atrás de cada gol, com o gol no meio de duas: a ±5° e daí a cada 9,6° no norte e 9,2° no sul;
   - nas laterais, a conta é em METROS AO LONGO DO MURO RETO (a 46 m do meio do campo), não em graus: no leste uma no meio do
     campo e as outras a cada 14,4 m; no oeste o túnel dos jogadores fica no meio de duas, a 6,6 m dele, e as outras a cada
     17,8 m */
const castLeque = (centro, ini, passo, n) => { const out = []; for (let k = 0; k < n; k++) out.push(centro + ini + passo * k, centro - ini - passo * k); return out.filter((a, i, l) => l.indexOf(a) === i); };
const castLequeMuro = (centro, ini, passo, n, d = CAST_MURO.b) => [].concat(...Array.from({ length: n }, (_, k) => { const g = Math.atan((ini + passo * k) / d) * 180 / Math.PI; return g ? [centro + g, centro - g] : [centro]; }));
const CAST_ESC_NORTE = castLeque(180, 5, 9.6, 5), CAST_ESC_SUL = castLeque(0, 5, 9.2, 5), CAST_ESC_LESTE = castLequeMuro(90, 0, 14.4, 4), CAST_ESC_OESTE = castLequeMuro(270, 6.6, 17.8, 3);
/* AS BOCAS DO LANCE DE CIMA, nos ângulos medidos nos prints (a placa verde de cada uma): atrás do gol norte em 162,5°, 174,2°,
   185,6° e 197,3° (o gol no meio de duas), no canto em 119,6°–152°, na lateral leste em 28,4°–105,5° (uma no meio do campo);
   o outro lado do eixo e o sul, pelo espelho */
const CAST_BOCAS = [5.8, 17.4, 28.2, 38.1, 49.8, 60.5, 74.8, 90].flatMap(a => [a, 180 - a, 180 + a, -a]).filter((a, i, l) => l.indexOf(a) === i);
/* o fundo do lance de baixo: atrás dos gols os painéis BRANCOS entre postes escuros (o fundo claro na foto de trás do gol e
   na da lateral); nas laterais, escuro */
const CAST_BAIXO = { cor: '#dfe2dc', cor2: '#c3cbc6', padrao: 'mosaico', mistura: 0.3, vomitorios: false, paredeAtras: true, parapeito: 0.95, corEscada: '#8c6650' };
const CAST_FUNDO_BRANCO = { corFachada: '#e8e9e5', montantes: { cada: 2.6, cor: '#3d4043' } }, CAST_FUNDO_ESCURO = { corFachada: '#3a3d40' };
const CAST_FORRO = { larg: 12, cor: '#3b3d3f', fundo: '#232527' };

export const FICHAS = {
  /* ARENA CASTELÃO (Fortaleza e Ceará) — o eixo do campo é norte-sul; o norte
     fica à esquerda da imagem. Anel oval fechado, dois lances, cobertura
     branca em volta toda, fachada escura com os 60 pilares brancos inclinados. */
  'estadio-castelao': {
    id: 'estadio-castelao', alambrado: false, muro: false, nome: 'Arena Castelão', clubes: ['fortaleza', 'ceara'], norte: 185.0, vazado: 0.2,
    chao: { cor: '#8f8d86', esplanada: { a: 182, b: 156, forma: 'elipse' }, corEsplanada: '#d6cfb9' },
    campo: { corMargem: '#66774f', faixas: { n: 20, cores: ['#71825a', '#677850'] }, linha: 0.06 },
    corMureta: '#e4e2da',
    aneis: [
      /* o lance de baixo: entra-se por CIMA, pelo anel de circulação atrás da última fileira (dono, 15/11/2026, com o corte
         da parte central: "normalmente as arquibancadas inferiores de estádios de dois andares são acessadas pelo topo do
         setor"). Sem boca nenhuma (dono, 15/11/2026: tirar também as poucas que tinham ficado na frente); do pedido antigo
         dele fica o corredor do alambrado.
         OS QUATRO ESCANTEIOS SEM ARQUIBANCADA EMBAIXO (dono, 18/11/2026, com fotos de dentro e a panorâmica; o lance de cima só
         tem o vão nos dois cantos da lateral sul): o lance de baixo para em cada canto num vão de uns 6 m — o túnel da rampa que
         desce até o gramado, com a escada de cada lado.
         PELOS PRINTS DE DENTRO E PELA FOTO DE TRÁS DO GOL NORTE (dono, 22/12/2026): o muro da frente fica bem mais longe do
         gramado (66 m e 46 m do meio do campo), cinza de 1,5 m com o pé marrom; o lance sobe reto, em esquadro com o muro, até
         passar uns 3 m por baixo da fáscia do lance de cima, com o fundo a 7,4 m nas laterais e 8,4 m atrás dos gols (onde ficam os painéis
         brancos); no oeste, debaixo dos camarotes, ele vai mais fundo e mais alto. As escadas, nos lugares dos prints */
      { dentro: CAST_MURO, fora: castMais(CAST_FASCIA, 3), h: [0.5, 7.4], corredorFrente: 1.2, passoFileira: 0.8, muretaAlt: 1, rodape: [0.45, '#4b3d33'], corMureta: '#a5a8a6',
        trechos: [
          { de: -43.2, ate: 36, corteDe: CAST_VB[1], corteFaixa: 6, foco: [180, 20], h: [0.5, 7.9], escadasEm: CAST_ESC_SUL, ...CAST_BAIXO, ...CAST_FUNDO_BRANCO },
          { de: 40, ate: 141.5, foco: [270, 160], h: [0.5, 8.1], escadasEm: CAST_ESC_LESTE, ...CAST_BAIXO, ...CAST_FUNDO_ESCURO },
          { de: 145.5, ate: 223.2, corteAte: -CAST_VB[1], corteFaixa: 6, foco: [0, 30], h: [0.5, 7.9], escadasEm: CAST_ESC_NORTE, ...CAST_BAIXO, ...CAST_FUNDO_BRANCO },
          { de: 225.3, ate: 314.7, corteDe: -CAST_VB[0], corteAte: CAST_VB[0], corteFaixa: 6, foco: [90, 90], fora: castMais(CAST_FASCIA, 9.5), h: [0.5, 8.75], escadasEm: CAST_ESC_OESTE, ...CAST_BAIXO, ...CAST_FUNDO_ESCURO }]
          .concat(CAST_VAOS_BAIXO.map(([de, ate, c]) => ({ de, ate, ...c, tipo: 'passagem', cor: '#b9b7ae' }))) },
      /* A LATERAL SUL TEM QUATRO LANCES (dono, 18/11/2026: "a arquibancada lateral a sul de quem está vendo a tela do jogo.
         Ela tem 4 lances de arquibancada, com as duas do meio sendo camarotes"): no meio da lateral de baixo, entre o lance
         de baixo e o de cima, dois lances rasos de camarote — fileiras de cadeira na frente do vidro escuro das salas, uma sala
         separada da outra por um montante claro.
         OS CAMAROTES EM DEGRAU (dono, 22/12/2026: "Os camarotes ainda são diferentes da realidade"; medido no print do meio do
         campo pro oeste, com a câmera calibrada pelas linhas do gramado, e conferido nos dos dois cantos): cada nível é uma LAJE
         FINA clara — a mureta baixa, de uns 0,7 m, que não esconde as cadeiras — e em cima dela as fileiras de cadeira brancas,
         íngremes (meio metro de uma pra outra), e o vidro escuro das salas até a laje de cima. No print, a laje do primeiro nível
         ocupa de 1051 a 1065 px, as três fileiras de 1028 a 1051 e o vidro até 1015; a do segundo, de 1000 a 1015, com duas
         fileiras e o vidro até 971; a frente do lance de cima, de 958 a 971. A fundura sai dos montantes, que caem nas mesmas retas
         nos dois níveis (66 px e 63 px de um a outro: o segundo nível fica uns 4 m atrás do primeiro); a primeira laje fica na
         linha da fáscia do lance de cima e na mesma altura dela (9,75 a 10,47 m), a segunda 4 m atrás (12,76 a 13,68 m). O alto
         do vidro de cada nível acompanha a visada do meio do campo pra beira de baixo da laje de cima; as salas do segundo nível
         ganham o teto até a frente do lance de cima, 5,4 m atrás */
      { dentro: CAST_FASCIA, fora: castMais(CAST_FASCIA, 4), normal: true, h: [10.05, 11.55], nFileiras: 3, corredorFrente: 0.85, frenteDe: 9.75, muretaAlt: 0.42, forro: CAST_FORRO, corMureta: '#d3d6d3',
        /* (a `celula` e os `montantes` vão em metros de ANTES do esticão do corte reto, que alarga as células uns 37% no primeiro
           nível e 29% no segundo: no fim saem cadeiras de 0,58 m e de 0,50 m — 11 px e 9,5 px no print — e um montante a cada
           3,5 m, com seis cadeiras de um lado e sete do outro) */
        trechos: [{ de: CAST_SUL[0], ate: CAST_SUL[1], ...CAST_CAM_CORTE, ...CAST_CAMAROTE, celula: 0.423, montantes: { cada: 2.53, larg: 0.1, cor: '#d9dbd6' }, parapeito: 1.21, paredeDe: 10.05 },
          { de: CAST_SUL[1], ate: CAST_SUL[0] + 360, tipo: 'vazio' }] },
      { dentro: castMais(CAST_FASCIA, 4), fora: castMais(CAST_FASCIA, 6.6), normal: true, h: [13.2, 14.2], nFileiras: 2, corredorFrente: 0.8, frenteDe: 12.76, muretaAlt: 0.48, forro: { larg: 6, cor: '#4a4c4e' }, corMureta: '#d3d6d3',
        /* (o segundo nível acaba um pouco antes do primeiro nas duas pontas: nos prints dos cantos, a 127,6° e a 53,2° do eixo) */
        trechos: [{ de: CAST_SUL[0], ate: CAST_SUL[1], corteDe: -51.2, corteAte: 55.3, ...CAST_CAMAROTE, celula: 0.388, montantes: { cada: 2.71, larg: 0.1, cor: '#d9dbd6' }, parapeito: 1.39, paredeDe: 13.2,
          teto: { larg: 5.4, cor: '#9a9d9b' } }, { de: CAST_SUL[1], ate: CAST_SUL[0] + 360, tipo: 'vazio' }] },
      /* O LANCE DE CIMA (os prints de dentro, 22/12/2026): a frente é a FÁSCIA clara suspensa, de 9,5 a 10,6 m, com a laje
         escura por baixo; sobe em esquadro com ela, 33 fileiras até 23,3 m, e atrás da última vêm o muro claro e a viga escura
         (até 27,4 m). As bocas nos ângulos dos prints. Os escanteios do lado dos camarotes ainda cortam o lance de cima (a
         lateral é um bloco e o de trás do gol é outro, com o vão escuro entre eles — a foto do canto sul, 18/11/2026); o corte
         reto fica só no trechinho do canto, pra não entortar as colunas atrás dos gols. Na lateral oeste ele começa atrás da
         terceira laje dos camarotes: nove fileiras rasas e, no fundo, as cabines de imprensa de vidro azulado debaixo da viga.
         (dono, 22/12/2026: "Os camarotes ainda são diferentes da realidade" — no print do meio do campo pro oeste o lance de cima
         da lateral oeste tem umas 17 fileiras, 3 px cada uma, da frente, de 958 a 971 px, até a última, em 900; as bocas são as
         dos outros lados, pelo espelho (a placa verde no meio do campo e a 15° pra cada lado). Atrás da última fileira não há
         vidro azul nem montante: o muro escuro, um friso claro em 866–871 px e a viga escura até 850 px — a viga com os 27,4 m
         dos outros lados fica a 96 m. As cabines de imprensa são só um bloco no meio, que fica nos `blocos`) */
      { dentro: CAST_FASCIA, fora: CAST_VIGA, normal: true, h: [9.5, 23.3], nFileiras: 33, corredorFrente: 1.2, frenteDe: 9.5, muretaAlt: 1.1, forro: CAST_FORRO, corMureta: '#d5d8d5',
        trechos: [
          { de: -56.6, ate: -36, corteDe: CAST_VC[1], escadasEm: CAST_BOCAS, ...CAST_CIMA },
          { de: -36, ate: 216, escadasEm: CAST_BOCAS, ...CAST_CIMA },
          { de: 216, ate: 236.6, corteAte: -CAST_VC[1], escadasEm: CAST_BOCAS, ...CAST_CIMA },
          { de: CAST_SUL[0], ate: CAST_SUL[1], ...CAST_SUL_CORTE, ...CAST_CIMA, dentro: castMais(CAST_FASCIA, 12), fora: castMais(CAST_FASCIA, 26), h: [16.9, 23.16], nFileiras: 17, corredorFrente: 1, frenteDe: 15.59, muretaAlt: 0.52, forro: null,
            corteFaixa: 6, escadasEm: CAST_BOCAS, vomitorios: { f: 0.12, cada: 1, emY: true, asa: 1, larg: 2.6, fundo: 2.6, placa: '#1f6e4a', corParapeito: '#9ea3a0', corPatamar: '#8f938f' },
            parapeito: 4.24, faixasFundo: [[24.5, '#5b625e'], [26.1, '#2d3031'], [26.45, '#8d918b'], [27.4, '#2b2d2f']] },
          ...CAST_VAOS.map(([de, ate, c]) => ({ de, ate, ...c, tipo: 'passagem', alt: 9.5, paredeAte: 27.4, cor: '#5f6262', corFachada: '#3d4144' }))] }
    ],
    /* A COBERTURA É UMA PEÇA SÓ, INDEPENDENTE DOS LANCES (dono, 18/11/2026, com a foto aérea: "Veja a imagem da cobertura e
       replique fielmente"). Quando a lateral sul ganhou os camarotes, a cobertura ia junto com o lance de cima e a boca do
       telhado afundou ali; agora ela é o anel da foto: oval, branca e lisa por fora, com a faixa de placas translúcidas
       acinzentadas na beira de dentro (um quarto da largura), a boca oval por cima da frente do lance de cima e a beira de
       fora rente à fachada, com as treliças brancas logo por fora. Ela SOBE da beira de fora (38,5 m, logo acima do vidro) pra
       de dentro (44 m), como na foto de lado */
    /* A BOCA É BEM MENOR (dono, 22/12/2026, com as 12 fotos do meio do campo e as aéreas: "Dentro do estádio tá Bugado"): a
       cobertura não para em cima da frente do lance de cima — ela avança até quase em cima da frente do lance de baixo, e do
       meio do campo o forro cinza com as treliças ocupa o alto da vista inteira. Nas fotos aéreas a boca tem uns 53% do
       comprimento e 45% da largura do estádio; medindo nas fotos do meio do campo o ângulo da beira da boca (48° acima do
       horizonte de frente pra lateral, 42° de frente pro gol) e das treliças da beira do forro (44° e 35°), e acertando com as
       aéreas, a boca fica em 66 por 49 m de meia-medida e a beira de dentro sobe até 48 m: a cobertura é uma cúpula que sobe
       de fora pra dentro */
    /* (A BEIRA DE FORA DESCE: nos prints de dentro, entre a viga e a cobertura aparece a faixa clara da fachada, e a beira da
       cobertura passa em cima dela a 32,4 m — dono, 22/12/2026. A beira de fora fica rente à fachada, a 34 m, com a testeira
       de 1,6 m; a de dentro continua a 48 m) */
    /* (a beira de fora da telha é a ponta de cima do capuz da fachada, 4,1 - 7 m do contorno dela, a 35,2 m — sem testeira:
       a telha vira o capuz; a beira de dentro continua a 48 m) */
    /* A BOCA E A ALTURA, REMEDIDAS (22/12/2026, com as câmeras dos 12 prints calibradas pelas linhas do gramado e o satélite):
       os ângulos de antes tinham sido lidos sem a câmera calibrada. Do meio do campo só se mede o ÂNGULO de cada beira; a
       DISTÂNCIA sai do satélite, a 2 px/m — a beira da boca em 24 direções, do escuro das cadeiras pro claro da telha: 71,5 por
       48 m de meia-medida, canto de raio 39 (erro de 1,4 m; o 66 por 49 de antes errava 3 m), e a faixa translúcida até uns
       86 m no eixo do campo e 64 m no atravessado (15 m de largura). Com isso, os ângulos dos prints põem a beira da boca a
       44 m (29,8° e 30,5° acima do horizonte nos prints dos gols) e a treliça da beira da faixa embaixo a uns 38 m (22,3° e
       29,8° nos prints do gol norte e da lateral leste): a cobertura sobe só 8,8 m da beira de fora pra de dentro, e não 12,8
       — como a foto de lado já dava (44 m) */
    coberturasAnel: [{ dentro: { a: 71.5, b: 48, r: 39 }, fora: castMais(CAST_COB, -6.6), h: 35.2, cai: -8.8, n: 120,
      cor: '#f5f5f1', cor2: '#eef0ee', corNervura: '#e1e4e2', larguraNervura: 0.1, corBaixo: '#c2c1b8',
      bordaDentro: { larg: 15, cor: '#9aa5ad', corBaixo: '#dfe3e4', luz: 0.75, grade: { voltas: 5, cor: '#f8f8f6' } }, beiral: [0.2, 0.9],
      trelicasBaixo: { alt: 1.6, cor: '#77786f', cada: 2, voltas: [0.5] }, trelicaBorda: { alt: 3.2, cor: '#cfd1cc' } }],
    /* o anel de vidro claro atrás da última fileira do lance de cima, com os refletores pretos em cima (as 12 fotos de dentro) */
    /* (pelos prints, 22/12/2026: é a fachada vista por dentro, entre o alto da viga, a 27,4 m, e a beira da cobertura, a 32,4 m;
       as corcovas escuras em cima dela vêm a cada 6°) */
    /* (o anel é o capuz da fachada visto por dentro: `naFachada` o encosta nele, seguindo a curva) */
    anelLuz: { contorno: castMais(CAST_COB, -0.5), naFachada: true, h: [27.4, 32.4], cor: '#c4d2da', luz: 0.55, n: 60, hRef: 32, recuo: 1.0 },
    /* OS DOIS TELÕES pendurados debaixo da cobertura, um atrás de cada gol (as fotos do meio do campo, 22/12/2026) */
    /* (MEDIDOS nos prints 0 e 6, com a câmera calibrada pelas linhas do gramado, 22/12/2026: o telão ocupa de 474 a 670 px e de
       796 a 898 px no print pro gol norte, e de 248 a 463 e de 595 a 725 no do gol sul. Do meio do campo só se mede o ângulo:
       ele fica pendurado logo embaixo da treliça da beira da faixa translúcida da cobertura, a 87,5 m do meio do campo, em cima
       do lance de cima — com 12,9 m por 6,9 m, a base a 31 m e a faixa clara de baixo. Antes ficava a 63 m, com 15 por 8,5 m,
       e saía grande e alto demais nos prints) */
    blocos: [{ u: 87.5, v: 0.8, w: 0.8, d: 12.9, h: 6.9, y: 31, cor: '#1d1f22', cobertura: true }, { u: -87.5, v: 0.3, w: 0.8, d: 12.9, h: 6.9, y: 31, cor: '#1d1f22', cobertura: true },
      { u: 87.5, v: 0.8, w: 0.6, d: 12.9, h: 0.9, y: 30.1, cor: '#c9ccc8', cobertura: true }, { u: -87.5, v: 0.3, w: 0.6, d: 12.9, h: 0.9, y: 30.1, cor: '#c9ccc8', cobertura: true },
      /* (o TÚNEL DOS JOGADORES, no meio da lateral oeste: a boca escura com a moldura branca, saindo da frente do lance de baixo —
         o print do meio do campo pro oeste, 22/12/2026, medido com a câmera calibrada: 5,4 m de largura por 2,8 m de altura, a
         boca de uns 4,2 por 2,1 m) */
      { u: 0, v: -47.6, w: 5.6, d: 3.4, h: 2.9, cor: '#eef0ee' }, { u: 0, v: -46.0, w: 4.2, d: 0.3, h: 2.1, cor: '#1c1e20' },
      /* (AS CABINES DE IMPRENSA, só no meio do alto do lance de cima da lateral oeste — dono, 22/12/2026: "Os camarotes ainda são
         diferentes da realidade"; medidas no print do meio do campo pro oeste, de 512 a 792 px e de 880 a 918 px, postas a 93 m:
         um bloco cinza de uns 19 m em cima das últimas fileiras, com duas janelas escuras compridas de peitoril claro e, no meio,
         as duas portas azuladas onde chegam as escadas em Y da boca do meio) */
      { u: -0.6, v: -94.6, w: 19.2, d: 3.2, h: 2.8, y: 21.9, cor: '#6e7577' },
      { u: 5.65, v: -92.95, w: 5.9, d: 0.1, h: 0.72, y: 22.58, cor: '#15191f' }, { u: -6.3, v: -92.95, w: 6.0, d: 0.1, h: 0.75, y: 22.55, cor: '#15191f' },
      { u: 5.35, v: -92.9, w: 7.25, d: 0.2, h: 0.5, y: 22.08, cor: '#c3cfdf' }, { u: -6.55, v: -92.9, w: 7.1, d: 0.2, h: 0.5, y: 22.08, cor: '#c3cfdf' },
      { u: 0.95, v: -92.95, w: 1.55, d: 0.1, h: 1.7, y: 22.45, cor: '#8ea6c2' }, { u: -2.27, v: -92.95, w: 1.45, d: 0.1, h: 1.7, y: 22.45, cor: '#8ea6c2' },
      { u: -0.66, v: -92.95, w: 1.7, d: 0.1, h: 0.85, y: 22.18, cor: '#14161a' }],
    /* A FACHADA (dono, 18/11/2026, com a foto de perto: "parece um metal encaixado um no outro entre as treliças. A fachada
       da parte do camarote é um vidro de cor verde escuro"): placas de metal cinza em fileiras, uma encaixada na outra; na
       lateral sul, a dos camarotes, o vidro verde-escuro. AS TRELIÇAS NÃO FAZEM CURVA ("é apontada pra cima"): cada uma sobe
       reta do chão, por fora da fachada, mais larga embaixo do meio, passa rente à beira do telhado e termina numa ponta uns 14 m
       acima dele, presa à beira por uma treliçinha deitada.
       A FACHADA EM TIGELA (dono, 22/12/2026, com três fotos aéreas: "replique fielmente"): a parede sai quase a prumo do chão e
       abre pra fora até encostar na beira da cobertura (4 m a mais na altura dela), e as treliças vêm junto, a uns 6 m do
       vidro — de longe elas desenham o arco da tigela; a ponta continua passando a beira do telhado */
    /* O VITRAL (dono, 22/12/2026: "Essa parte central é um vitral verde"): no meio da lateral dos camarotes, de 237,5° a 302,5°
       (o satélite: a faixa de vidro azulado vista de cima vai de 34,5° de um lado a 34,5° do outro, medida do meio do campo — as pontas, abaixo;
       a foto de frente: 10 nervuras brancas e 11 vãos de vidro, o meio num vão). Verde-escuro quase azulado, clareando pro
       alto onde espelha o céu. (Antes ia de 213° a 327°, a lateral inteira dos camarotes, com o dobro de nervuras da foto: o
       anel de dentro dos camarotes vai até lá, o vidro de fora não.)
       O VIDRO POR FORA DAS TRELIÇAS (dono, 22/12/2026, com duas fotos de perto e uma aérea: "a treliça da área da fachada de
       vidro verde passa por dentro do vidro, ela é uma treliça com o layout igual o das demais"; "são 60 treliças no total"):
       as treliças do vitral são as mesmas das outras, do chão até a ponta, e o vidro passa POR FORA delas, colado na corda
       de fora (`envolve`, 0,6 m) — do forro do térreo, a 9,5 m, como no resto da volta, até o alto da fachada. Por isso, de
       longe, cada treliça vira uma nervura branca no vidro; embaixo do vidro aparecem os pés dela, em V, até o chão (as
       fotos de perto); em cima, ela sai do vidro e segue em lança. O satélite confirma: vista de cima, a faixa de vidro vai
       até uns 14 m fora do contorno, onde terminam as treliças. Em cima do vidro, a TAMPA da cor do telhado vai até a beira
       da cobertura. AS PONTAS (a foto da ponta do vitral e a aérea): a treliça da ponta (237° e 303°) fica FORA do vidro,
       branca e inteira, com o vidro começando colado nela, do lado de dentro — por isso o vitral vai de 237,5° a 302,5°
       (o meio das células): a primeira e a última célula de placa depois da folga da treliça da ponta. Na ponta do vidro,
       a BEIRA cinza-azulada, uns 2,5 m de largura no plano radial, e daí até a fachada comum o vão escuro com o LEQUE de
       barras brancas saindo de um cubo na fachada e abrindo até a beira (`beira`, `corTampa`, `leque`) */
    /* (A FACHADA SOLTA DA ARQUIBANCADA, 22/12/2026: corre no contorno dela, uns 6 m por fora da viga do lance de cima — por
       dentro é a faixa clara dos prints —, do chão até a beira da cobertura) */
    /* O PERFIL DA FACHADA (dono, 22/12/2026, com a foto da esplanada norte circulada: "Observe o formato dessa fachada pra
       replicar melhor"; e o corte do projeto e o infográfico): a tigela estava errada no alto. De baixo pra cima:
       - o TÉRREO recuado e escuro, no contorno, com a laje do primeiro piso saindo 1,4 m em faixa clara, de 4,3 a 5,6 m;
       - o forro, a 9,5 m, e daí a FAIXA de placas de inox furadas, 5 m pra fora do contorno, em duas fileiras, até 21 m;
         atrás de cada treliça a faixa recua num vão de 3,6 m, e entre duas treliças vão quatro pedaços de placa;
       - a partir de 15 m a fachada começa a DEITAR pra dentro num arco de círculo, cada vez mais, até a beira da cobertura a
         35,2 m, 7,9 m pra dentro da faixa, chegando lá a uns 43° da vertical (o perfil da ponta norte na foto de frente do
         vitral, medido ponto a ponto; o corte do projeto). Acima das placas claras, de 21 m pra cima, é o CAPUZ escuro com
         a grade clara dos caixilhos. Por dentro, o capuz é o anel claro dos prints;
       - o vitral passa por fora das treliças (o comentário dele, acima) */
    fachada: { contorno: castMais(CAST_COB, -3.7), h: 35.2, vitral: { de: 237.5, ate: 302.5, base: 9.5, envolve: 0.6, cor: '#1c3232', cor2: '#7f989b', corBase: '#2a2e30', corTampa: '#202529', beira: { larg: 2.5, cor: '#4a5560' }, corTopo: '#f5f5f1', nervura: { cor: '#eceeee', larg: 0.8 }, leque: { n: 8, cor: '#eef0f0' } },
      cor: '#9ea3a6', celas: { folga: 3.6, n: 4 },
      /* (a baia entre duas treliças, de perto na foto da esplanada — dono, 22/12/2026: "Observe o formato dessa fachada pra
         replicar melhor": embaixo o térreo escuro e recuado, com a laje clara do primeiro andar saindo 1,4 m (a placa verde
         fica nela) e uma viga mais baixa; a faixa de placas furadas em duas fileiras, com a moldura clara em volta e no meio
         e oito placas estreitas por baia; atrás de cada treliça a faixa recua e fica no escuro; e o capuz, mais escuro, com
         os caixilhos claros) */
      perfil: { base: { ate: 9.5, recuo: 0, cor: '#2e3235', corForro: '#575c5f', lajes: [[4.3, 5.6, 1.4, '#cbc4b4'], [3, 3.5, 0.6, '#b3ad9e']] },
        faixa: { ate: 21, sai: 5, fileiras: 2, colunas: 2, cor: '#959a9c', cor2: '#8e9395', moldura: '#cbcfd0', junta: '#8a8f91', fundo: 1.6, corFolga: '#5b6165', corLado: '#3a3e41' },
        capuz: { de: 15, entra: 7.9, fatias: 12, cor: '#464c50', grade: { cor: '#b5bbbd', cada: 3 } } },
      /* (as 60 treliças, uma a cada 6°, começando em 3°: no meio de cada ponta e de cada lateral fica um vão, não uma treliça —
         o satélite e a foto da esplanada, onde o vão circulado pelo dono é o do meio) */
      pilares: { n: 60, desde: 3, h: 41, pe: 15, topo: 6, esp: 1.3, fundo: 2.6, cor: '#eef0f0',
        /* (de frente, a treliça tem uns 3,6 m de largura nas duas cordas de fora; de lado, uns 3,4 m de fundo até a corda de
           dentro — a seção em triângulo; as cordas mais grossas que o zigue-zague, e a travessa de través a cada dois passos) */
        trelica: { larg: 3.6, fundo: 3.4, grossa: 1.25, fina: 0.65, travessas: 2, passos: 24, esp: 0.45, bojo: 0.36, afina: 1.3, lanca: [0.6, 0.3, 0.05], /* (a CURVA da treliça, pela foto da esplanada e pela da bilheteria, 22/12/2026: nasce no chão longe da fachada, sobe
             num arco de barriga pra fora que vem chegando nela e termina em lança passando a beira do telhado) */
          /* (O ARCO, pela foto da esplanada norte — dono, 22/12/2026: "Observe bem como esses arcos da fachada do estádio são
             curvados. Replique fielmente sem errar": é UM ARCO SÓ, de barriga pra fora em relação à corda. Nasce no chão uns
             15 m fora do contorno (10 m fora da faixa de placas), sobe quase a prumo e vai deitando pra dentro sem parar, uns 6
             a 8 m fora da faixa e do capuz, e termina em lança por cima da beira do telhado; da ponta descem os cabos até o
             telhado.
             O FUSO E A LANÇA (dono, 22/12/2026, com a foto aérea do vitral: "aqui da pra ter uma noção também"; calibrada pelos
             pés e pelas pontas das 10 treliças do vitral — ela também é esticada, 1,42 vez na largura): a treliça é larga só
             embaixo — o bojo, na altura da faixa de placas, a 36% do comprimento — e afina depressa até o alto da fachada; dali
             pra cima é uma LANÇA de uns 1 m de largura, que afina reto até a ponta (`lanca`). Antes o fuso afinava devagar e
             chegava no alto da fachada com 3,2 m, o triplo da foto.
             A PONTA, CORRIGIDA (22/12/2026, as duas fotos calibradas de novo): a foto de frente do vitral é esticada 1,72 vez na
             largura — as 10 nervuras pedem uma escala na horizontal e o vidro e as treliças outra na vertical —, e o recuo da
             ponta medido de perfil nela tinha saído inflado; com a ponta solta no ajuste, as 16 pontas da foto de frente e as
             da foto da esplanada pedem a ponta a só uns 5 m pra dentro do contorno, a 57 m (o custo da esplanada cai de 85
             pra 16). O arco é uma parábola: 15,2 - 20,2 x (altura/57)^1,8 m fora do contorno — embaixo igual ao de antes, em
             cima uma lança bem mais em pé) */
          caminho: [[15.2, 0], [14.85, 6], [13.57, 14.1], [11.91, 20.8], [10.18, 26.3], [8.53, 30.8], [7.19, 34.1], [5.6, 37.7], [3.74, 41.6], [2.32, 44.4], [-0.87, 50.2], [-2.82, 53.5], [-5, 57]], cabos: [[-45, 42.2]] } } },
    entorno: [
      { tipo: 'rua', de: [-260, 150], ate: [260, 150], larg: 14 }, { tipo: 'rua', de: [-260, -150], ate: [260, -150], larg: 14 },
      { tipo: 'rua', de: [-196, -200], ate: [-196, 200], larg: 14 }, { tipo: 'rua', de: [196, -200], ate: [196, 200], larg: 14 },
      { tipo: 'arvores', u: -178, v: 0, w: 14, d: 230, n: 26 }, { tipo: 'arvores', u: 178, v: 0, w: 14, d: 230, n: 26 },
      { tipo: 'casas', u: -232, v: 60, nu: 4, nv: 9, passo: 14 }, { tipo: 'casas', u: 232, v: -50, nu: 4, nv: 9, passo: 14 },
      { tipo: 'predio', u: 232, v: 95, w: 44, d: 26, h: 9, cor: '#c9c6bb', cor2: '#aaa79c' }
    ],
    /* a conferência do canto sudoeste, do alto do campo (como a foto do dono de 18/11/2026: o vão entre a lateral sul e o
       lance de trás do gol) */
    vista: [5, 75, 15, -66, 10, -45],
    /* a torcida do mandante atrás do gol norte; a visitante atrás do gol sul.
       O SETOR VISITANTE ENCOSTA NO VÃO SUDOESTE (dono, 23/11/2026: "B, encoste o setor no vão"): ele ia até 240° e
       atravessava os dois vãos do canto sudoeste (o de baixo em 223,2–225,3°, o de cima em 236,6–238,3°), com torcida
       sentada dos dois lados do vão; agora termina no vão de baixo, do lado do gol, como no mapa de setores do estádio */
    jogo: { mandante1: [-19, 37], mandante2: [102, 142], mandante3: [60, 100], visitante: [176, 223], tunelMandante: 180, tunelVisitante: 0,
            /* (a cena de base é a do Fortaleza em casa; a do Ceará é a variante `@ceara`, arredores_marcas.mjs) */
            torcidas: { leoes_da_tuf: 'mandante1', jovem_garra_tricolor: 'mandante2' } }
  },

  /* ILHA DO RETIRO (Sport) — pela planta de setores, pelas fotos e pelas
     correções do dono (14/11/2026). O quadro é o da planta, a TV em cima:
     · EM CIMA, o LADO COBERTO (Sociais e Cadeiras), o único de dois
       andares: o de baixo de cadeira vermelha, a faixa preta com a frase
       em amarelo e o de cima preto com SPORT em vermelho, uma letra por
       bloco entre as escadas amarelas, e a cobertura de concreto no alto;
     · EMBAIXO, o LADO DESCOBERTO (a Arquibancada Central), um andar só e
       fundo: preto, a faixa vermelha no alto e o friso amarelo. A GANG DA
       ILHA fica na ponta dele do lado da Sede;
     · À DIREITA, atrás do gol, a ARQUIBANCADA DA SEDE, um andar só, de
       degrau listrado, mais funda no meio — é onde fica a JOVEM;
     · À ESQUERDA, atrás do outro gol, a ARQUIBANCADA VISITANTE, um andar
       só, um bloco solto listrado de vermelho e preto;
     · na quina SUDOESTE, entre a visitante e a Central, a curva preta com
       SPORT pintado em vermelho. */
  'estadio-ilha-do-retiro': {
    id: 'estadio-ilha-do-retiro', nome: 'Ilha do Retiro', clubes: ['sport-recife'], norte: 334.9, vazado: 0.45, corEscada: AMARELO,
    chao: { cor: '#8b8a85' },
    campo: { corMargem: '#3f9a50' },
    corMureta: '#2a2a2c',
    aneis: [
      { dentro: { a: 77, b: 42.5, r: 34 }, fora: { a: 91, b: 55, r: 46 }, reto: true, h: [1.2, 8], fileiras: 12,
        trechos: [
          /* a Sede: a curva do lado da Central, o meio fundo atrás do gol (a Jovem) e a curva do lado das cadeiras */
          { de: -45.5, ate: -14.4, padrao: 'faixas', cores: [ILHA_V, PRETO], faixaM: 2.4, semCadeiras: true, corredor: 13 },
          { de: -14.4, ate: 19, fora: { a: 106, b: 71.5, r: 58 }, h: [1.2, 15], padrao: 'faixas', cores: [ILHA_V, PRETO], faixaM: 2.4, semCadeiras: true, corredor: 13, faixaTopo: { n: 1, cor: AMARELO } },
          { de: 19, ate: 26, padrao: 'faixas', cores: [ILHA_V, PRETO], faixaM: 2.4, semCadeiras: true, corredor: 0 },
          /* o lado coberto, o andar de baixo: cadeira vermelha */
          { de: 26, ate: 148, cor: ILHA_V, cor2: '#b9454c', padrao: 'mosaico', mistura: 0.25, corredor: 11 },
          /* a Visitante (antes da folga, pra a divisória valer a fundura dela) e a folga ao lado */
          { de: 156, ate: 192, fora: { a: 112, b: 76, r: 18 }, reto: false, h: [1.2, 16], padrao: 'faixas', cores: [PRETO, VERM], faixaM: 3, semCadeiras: true, corredor: 14, faixaTopo: { n: 1, cor: AMARELO } },
          { de: 148, ate: 156, tipo: 'passagem' },
          /* a curva sudoeste: SPORT pintado na curva */
          { de: 192, ate: 226, cor: PRETO, texto: 'SPORT', corTexto: VERM, textoLargura: 0.86, textoAltura: 0.66, semCadeiras: true, corredor: 0, vomitorios: false, faixaTopo: { n: 1, cor: ILHA_V } },
          /* o lado descoberto: um andar só, fundo */
          { de: 226, ate: 314.5, fora: { a: 106, b: 71.5, r: 58 }, h: [1.2, 15], padrao: 'fracoes', fracoes: [[0.66, '#2b2b2d'], [0.95, ILHA_V], [1, AMARELO]], corredor: 14, corEscada: '#8f8e89' }
        ] },
      /* o andar de cima, só no lado coberto */
      { dentro: { a: 91, b: 55, r: 46 }, fora: { a: 106, b: 71.5, r: 58 }, reto: true, h: [9, 20], fileiras: 16, corredorFrente: 1.8,
        trechos: [
          { de: 19, ate: 50.7, cor: ILHA_V, cor2: '#b9454c', padrao: 'mosaico', mistura: 0.25, corredor: 12 },
          { de: 50.7, ate: 66.4, cor: PRETO, cor2: '#2c2c2e', padrao: 'mosaico', mistura: 0.3, corredor: 7, cobertura: ILHA_TETO },
          { de: 66.4, ate: 75.9, cor: PRETO, texto: 'T', corTexto: VERM, textoLargura: 0.74, textoAltura: 0.78, corredor: 0, escadaNaBorda: true, vomitorios: false, cobertura: ILHA_TETO },
          { de: 75.9, ate: 86.3, cor: PRETO, texto: 'R', corTexto: VERM, textoLargura: 0.74, textoAltura: 0.78, corredor: 0, escadaNaBorda: true, vomitorios: false, cobertura: ILHA_TETO },
          { de: 86.3, ate: 96.8, cor: PRETO, texto: 'O', corTexto: VERM, textoLargura: 0.74, textoAltura: 0.78, corredor: 0, escadaNaBorda: true, vomitorios: false, cobertura: ILHA_TETO },
          { de: 96.8, ate: 107, cor: PRETO, texto: 'P', corTexto: VERM, textoLargura: 0.74, textoAltura: 0.78, corredor: 0, escadaNaBorda: true, vomitorios: false, cobertura: ILHA_TETO },
          { de: 107, ate: 116.1, cor: PRETO, texto: 'S', corTexto: VERM, textoLargura: 0.74, textoAltura: 0.78, corredor: 0, escadaNaBorda: true, vomitorios: false, cobertura: ILHA_TETO },
          { de: 116.1, ate: 121, cor: PRETO, cor2: '#2c2c2e', padrao: 'mosaico', mistura: 0.3, corredor: 0, escadaNaBorda: true, vomitorios: false, cobertura: ILHA_TETO },
          { de: 121, ate: 129.3, cor: ILHA_V, cor2: '#b9454c', padrao: 'mosaico', mistura: 0.25, corredor: 0, escadaNaBorda: true, vomitorios: false, cobertura: ILHA_TETO },
          { de: 129.3, ate: 148, cor: ILHA_V, cor2: '#b9454c', padrao: 'mosaico', mistura: 0.25, corredor: 12 }
        ] }
    ],
    fachada: { cor: '#b3262e' },
    blocos: [
      /* a faixa preta com a frase, entre os dois andares do lado coberto */
      { u: 0, v: 55.3, w: 88, d: 1.9, h: 0.5, y: 8.6, cor: '#151515', texto: 'O SPORT QUE EMOCIONA    O SPORT QUE A GENTE AMA', corTexto: AMARELO, textoLargura: 0.94, textoAltura: 0.62 },
      /* a antena no teto */
      { u: 6, v: 68, w: 6, d: 6, h: 9, y: 27, cor: '#b9b6ad', cobertura: true },
      /* as cabines pretas no meio do lado descoberto */
      { u: -24, v: -58, w: 5, d: 3.4, h: 2.6, y: 7.4, cor: '#19191b' }, { u: 0, v: -58, w: 5, d: 3.4, h: 2.6, y: 7.4, cor: '#19191b' }, { u: 24, v: -58, w: 5, d: 3.4, h: 2.6, y: 7.4, cor: '#19191b' },
      /* o tapete rubro-negro atrás do gol da Sede e o escudo atrás do outro */
      { u: 56, v: 0, w: 2.1, d: 34, h: 0.06, y: 0.14, cor: PRETO }, { u: 58.1, v: 0, w: 2.1, d: 34, h: 0.06, y: 0.14, cor: VERM }, { u: 60.2, v: 0, w: 2.1, d: 34, h: 0.06, y: 0.14, cor: PRETO },
      { u: 62.3, v: 0, w: 2.1, d: 34, h: 0.06, y: 0.14, cor: VERM }, { u: 64.4, v: 0, w: 2.1, d: 34, h: 0.06, y: 0.14, cor: PRETO }, { u: 66.5, v: 0, w: 2.1, d: 34, h: 0.06, y: 0.14, cor: VERM },
      { u: -62, v: -12, w: 5, d: 5, h: 0.06, y: 0.14, cor: VERM }, { u: -62, v: -12, w: 3, d: 3, h: 0.06, y: 0.22, cor: AMARELO },
      /* os bancos amarelos na beira do campo, do lado coberto */
      { u: -24, v: 39.8, w: 9, d: 1.7, h: 1.3, cor: AMARELO }, { u: 0, v: 39.8, w: 7, d: 1.7, h: 1.3, cor: AMARELO }, { u: 24, v: 39.8, w: 9, d: 1.7, h: 1.3, cor: AMARELO }
    ],
    /* as quatro torres de luz atrás da visitante */
    refletores: [[-118, 46, 40], [-119, 26, 40], [-119, -8, 40], [-118, -30, 40]],
    entorno: [
      /* atrás do lado coberto: os prédios altos, o rio e as piscinas do clube */
      { tipo: 'agua', u: 0, v: 134, w: 400, d: 26 },
      { tipo: 'predio', u: -86, v: 104, w: 18, d: 18, h: 96 }, { tipo: 'predio', u: -46, v: 106, w: 18, d: 18, h: 96 }, { tipo: 'predio', u: -6, v: 106, w: 18, d: 18, h: 86 }, { tipo: 'predio', u: 30, v: 106, w: 18, d: 18, h: 90 },
      { tipo: 'piscina', u: 76, v: 104, w: 34, d: 16 }, { tipo: 'piscina', u: 108, v: 100, w: 16, d: 12 },
      /* atrás do lado descoberto: o estacionamento, os galpões e as quadras */
      { tipo: 'estacionamento', u: -10, v: -104, w: 90, d: 30 }, { tipo: 'predio', u: -96, v: -98, w: 44, d: 26, h: 9, cor: '#e4e2da', cor2: '#bdbbb2' },
      { tipo: 'quadra', u: 70, v: -100, w: 30, d: 18 }, { tipo: 'quadra', u: 104, v: -100, w: 26, d: 18, cor: '#c9773f' },
      { tipo: 'rua', de: [-200, -124], ate: [200, -124], larg: 10 }, { tipo: 'rua', de: [128, -160], ate: [128, 160], larg: 10 }, { tipo: 'rua', de: [-134, -160], ate: [-134, 160], larg: 10 },
      { tipo: 'arvores', u: 120, v: 40, w: 8, d: 70, n: 6 }
    ],
    /* a Jovem no meio da Sede; a Gang da Ilha na ponta do lado descoberto perto da Sede; as outras, no lado coberto */
    jogo: { mandante1: [-16, 4], mandante2: [291, 313], mandante3: [315, 355], visitante: [153, 187], tunelMandante: 6, tunelVisitante: 174, folgaPM: 8,
            torcidas: { jovem_sport: 'mandante1', gang_da_ilha: 'mandante2' } }
  },

  /* AFLITOS (Náutico) — eixo norte-sul, norte à esquerda. A arquibancada
     vermelha e branca do lado leste (em cima) com NÁUTICO nas cadeiras,
     dando a volta atrás dos dois gols; do lado oeste (embaixo) as sociais
     cobertas, com os refletores no teto e a piscina do clube atrás. */
  'estadio-aflitos': {
    id: 'estadio-aflitos', nome: 'Aflitos', clubes: ['nautico'], norte: 180.3,
    chao: { cor: '#8b8a85' },
    campo: { corMargem: '#4c9656' },
    aneis: [
      { dentro: { a: 59, b: 40, r: 26 }, fora: { a: 81, b: 62, r: 47 }, h: [1.2, 12], fileiras: 13,
        trechos: [
          { de: -44, ate: 44, cor: VERM, cor2: BRANCO, padrao: 'mosaico', mistura: 0.38, corredor: 13 },
          { de: 44, ate: 136, cor: VERM, texto: 'CNC NÁUTICO 1901', corTexto: BRANCO, textoLargura: 0.9, textoAltura: 0.7, corredor: 0, fileiras: 26, celula: 0.85 },
          { de: 136, ate: 224, cor: VERM, cor2: BRANCO, padrao: 'mosaico', mistura: 0.38, corredor: 13 },
          { de: 224, ate: 236, tipo: 'passagem' },
          { de: 236, ate: 304, cor: '#b9b7ae', cor2: VERM, padrao: 'mosaico', mistura: 0.25, h: [1.2, 11], corredor: 11,
            cobertura: { h: 17, larg: 20, avanco: 3, cai: 1.5, cor: '#a3a6a8', cor2: '#96999b', listras: true, corPilar: '#7d8083' } },
          { de: 304, ate: 316, tipo: 'passagem' }
        ] }
    ],
    fachada: { cor: '#b3262e' },
    blocos: [{ u: 0, v: -70, w: 60, d: 12, h: 13, cor: '#bdbab0' }, { u: 0, v: 66, w: 8, d: 3, h: 5, y: 13, cor: '#1c1c1e' }],
    refletores: [[-62, -64, 34], [-38, -66, 34], [-13, -67, 34], [13, -67, 34], [38, -66, 34], [62, -64, 34]],
    entorno: [
      { tipo: 'piscina', u: 4, v: -102, w: 34, d: 17 },
      { tipo: 'predio', u: -108, v: 84, w: 20, d: 18, h: 70 }, { tipo: 'predio', u: -60, v: 104, w: 18, d: 18, h: 86 }, { tipo: 'predio', u: -14, v: 106, w: 18, d: 18, h: 78 },
      { tipo: 'predio', u: 34, v: 106, w: 18, d: 18, h: 90 }, { tipo: 'predio', u: 84, v: 100, w: 20, d: 18, h: 72 }, { tipo: 'predio', u: 122, v: 52, w: 20, d: 20, h: 80 },
      { tipo: 'predio', u: 124, v: -20, w: 18, d: 22, h: 64 }, { tipo: 'predio', u: -124, v: 20, w: 18, d: 22, h: 60 }, { tipo: 'predio', u: -120, v: -60, w: 22, d: 18, h: 52 },
      { tipo: 'predio', u: 70, v: -104, w: 26, d: 16, h: 12, cor: '#cfcabd', cor2: '#aaa59a' }, { tipo: 'predio', u: -62, v: -104, w: 30, d: 16, h: 10, cor: '#cfcabd', cor2: '#aaa59a' },
      { tipo: 'rua', de: [-200, -128], ate: [200, -128], larg: 10 }, { tipo: 'rua', de: [-200, 128], ate: [200, 128], larg: 10 },
      { tipo: 'arvores', u: 0, v: -86, w: 150, d: 6, n: 10 }
    ],
    jogo: { mandante1: [-3, 37], mandante2: [39, 79], mandante3: [319, 355], visitante: [109, 167], tunelMandante: 90, tunelVisitante: 0 }
  },

  /* MARACANÃ (Flamengo e Fluminense) — pelas fotos do dono (14/11/2026). Anel
     oval inteiro em dois lances, cadeiras em degradê amarelo → azul → branco,
     a cobertura branca de lona em 72 gomos que tapa quase todas as cadeiras
     (a boca oval em cima do campo), a galeria de concreto por fora, os dois
     telões pendurados atrás dos gols e o Maracanãzinho ao lado. Nota do dono:
     organizada atrás do gol leste (0°), visitante no escanteio sudoeste. */
  'estadio-maracana': {
    id: 'estadio-maracana', alambrado: false, muro: false, nome: 'Maracanã', clubes: ['flamengo', 'fluminense'], norte: 30.9, vazado: 0.42, folga: 22,
    chao: { cor: '#8c8b86', esplanada: { a: 178, b: 158, forma: 'elipse' }, corEsplanada: '#bdb9ad' },
    campo: { corMargem: '#4c9656' },
    corMureta: '#dcd9cf',
    aneis: [
      /* (dois andares: o lance de baixo sem boca, acessado pelo anel de circulação atrás dele; as bocas no lance de cima —
         a regra dos cortes, dono, 15/11/2026) */
      { dentro: E(76, 52), fora: E(96, 72), h: [1.2, 10], fileiras: 18,
        trechos: [{ de: 0, ate: 360, padrao: 'degrade', cores: [MAR_AM, MAR_AM, MAR_AZ, MAR_AZ2], mistura: 0.9, corredor: 17, vomitorios: false }] },
      { dentro: E(96, 72), fora: E(100, 76), h: [10.1, 10.1], fileiras: 2, corredorFrente: 0,
        trechos: [{ de: 0, ate: 360, tipo: 'passagem', alt: 10.1, cor: '#d9d6cc' }] },
      { dentro: E(100, 76), fora: E(130, 108), h: [12, 30], fileiras: 24,
        trechos: [{ de: 0, ate: 360, padrao: 'degrade', cores: [MAR_AZ2, MAR_AZ, MAR_BG, MAR_BG], mistura: 0.9, corredor: 21, vomitorios: { f: 0.25, cada: 2 } }] },
      { dentro: E(130, 108), fora: E(148, 128), trechos: [{ de: 0, ate: 360, tipo: 'passagem', alt: 30, cor: '#ecebe5' }] }
    ],
    coberturasAnel: [{ fora: E(152, 132), dentro: E(80, 61), h: 42, cai: 7, n: 72, cor: '#f6f5f0', cor2: '#eeede7', corNervura: '#d3d3cc',
      bordaFora: { larg: 5, cor: '#8a94a0' }, bordaDentro: { larg: 2.2, cor: '#c6c9cb' }, aneis: [{ f: 0.3, larg: 1.3, cor: '#c9ccce' }] }],
    fachada: { cor: '#c4c0b4', pilares: { n: 60, h: 30, pe: 5, topo: 1, esp: 1.2, fundo: 2.6, cor: '#dedbd0', contorno: E(148, 128) } },
    blocos: [
      { u: 90, v: 0, w: 1.6, d: 22, h: 8, y: 25, cor: '#16171a' }, { u: -90, v: 0, w: 1.6, d: 22, h: 8, y: 25, cor: '#16171a' },
      /* as duas rampas monumentais */
      { u: 96, v: 144, w: 96, d: 20, h: 13, giro: 24, cor: '#bdb9ad' }, { u: -96, v: -144, w: 96, d: 20, h: 13, giro: 24, cor: '#bdb9ad' }
    ],
    entorno: [
      { tipo: 'cupula', u: -208, v: -112, r: 52, h: 17 },
      { tipo: 'piscina', u: -70, v: -205, w: 50, d: 22 }, { tipo: 'piscina', u: -20, v: -212, w: 24, d: 20 },
      { tipo: 'predio', u: -46, v: -180, w: 110, d: 14, h: 10, cor: '#d9d6cb', cor2: '#b5b2a7' },
      { tipo: 'rua', de: [-300, 176], ate: [300, 150], larg: 18 }, { tipo: 'rua', de: [-300, 196], ate: [300, 170], larg: 8, cor: '#7b7468' },
      { tipo: 'rua', de: [196, -260], ate: [212, 260], larg: 14 }, { tipo: 'rua', de: [-300, -168], ate: [300, -176], larg: 12 },
      { tipo: 'arvores', u: 178, v: -110, w: 30, d: 60, n: 12 }, { tipo: 'arvores', u: 176, v: 96, w: 26, d: 50, n: 9 }, { tipo: 'arvores', u: -176, v: 110, w: 30, d: 50, n: 10 },
      { tipo: 'arvores', u: -150, v: -150, w: 40, d: 20, n: 6 },
      { tipo: 'casas', u: 246, v: -60, nu: 4, nv: 12, passo: 15 }, { tipo: 'casas', u: -250, v: 60, nu: 4, nv: 10, passo: 15 },
      { tipo: 'predio', u: 240, v: 70, w: 22, d: 24, h: 46 }, { tipo: 'predio', u: 262, v: 112, w: 20, d: 22, h: 58 }, { tipo: 'predio', u: -244, v: -40, w: 22, d: 22, h: 40 }
    ],
    jogo: { mandante1: [158, 201], mandante2: [121, 146], mandante3: [81, 119], visitante: [-12, 22], tunelMandante: 0, tunelVisitante: 223 }
  },

  /* MORUMBI (São Paulo) — pelas fotos do dono (14/11/2026). Oval sem
     cobertura, todo de cadeira vermelha: o lance de baixo, a faixa escura dos
     camarotes (com as duas coberturas azuis nas laterais) e o lance grande de
     cima com as bocas de concreto; a pista de atletismo e as ondas tricolores
     atrás dos gols; os quatro pórticos brancos de luz; os telões nas pontas e
     as piscinas do clube ao lado. Nota do dono: organizada atrás do gol leste,
     visitante no gol oeste. */
  'estadio-morumbi': {
    id: 'estadio-morumbi', alambrado: false, muro: false, nome: 'Morumbi', clubes: ['sao-paulo'], norte: 172.8, folga: 14,
    chao: { cor: '#8a8984' },
    campo: { corMargem: '#4c9656', corFosso: '#aaa69a', pista: { dentro: { a: 80, b: 44, r: 44 }, fora: { a: 88, b: 52, r: 52 }, cor: '#b9584a', raias: 6 },
      ondas: [{ u: 60, amp: 2.6, v: 24, larg: 2.7, cor: '#f1efe8' }, { u: 63.4, amp: 2.6, v: 24, larg: 2.7, cor: '#c8363a' }, { u: 66.8, amp: 2.6, v: 24, larg: 2.7, cor: '#4a4c50' }] },
    corMureta: '#d6d2c6',
    aneis: [
      /* (o lance de baixo sem boca: entra-se pelo anel do meio, atrás dele; no de cima, os acessos são as caixas de concreto
         — a regra dos cortes, dono, 15/11/2026) */
      { dentro: { a: 93, b: 57, r: 57 }, fora: { a: 101, b: 65, r: 65 }, h: [1.5, 5.5], fileiras: 8,
        trechos: [{ de: 0, ate: 360, cor: MOR_V, cor2: MOR_V2, padrao: 'mosaico', mistura: 0.3, corredor: 15, vomitorios: false }] },
      { dentro: { a: 101, b: 65, r: 65 }, fora: { a: 105, b: 69, r: 69 }, h: [6.6, 7.6], fileiras: 2, corredorFrente: 0, vomitorios: false, semCadeiras: true, passoFileira: 2,
        trechos: [
          { de: -58, ate: 58, cor: '#55585c', corredor: 0 },
          { de: 58, ate: 122, cor: '#55585c', corredor: 0, cobertura: { h: 10.5, larg: 7, avanco: 0.5, cai: 0.8, cor: '#2f58b8', cor2: '#2a4fa6', listras: true, trelica: false, pilares: false, opaca: true } },
          { de: 122, ate: 238, cor: '#55585c', corredor: 0 },
          { de: 238, ate: 302, cor: '#55585c', corredor: 0, cobertura: { h: 10.5, larg: 7, avanco: 0.5, cai: 0.8, cor: '#2f58b8', cor2: '#2a4fa6', listras: true, trelica: false, pilares: false, opaca: true } }
        ] },
      { dentro: { a: 105, b: 69, r: 69 }, fora: { a: 124, b: 92, r: 90 }, h: [9, 27], fileiras: 26,
        trechos: [{ de: 0, ate: 360, cor: MOR_V, cor2: MOR_V2, padrao: 'mosaico', mistura: 0.3, corredor: 19, parapeito: 2, vomitorios: false, bocas: { cada: 15, f: 0.22, w: 4.5, d: 5 } }] }
    ],
    fachada: { cor: '#d2cec2' },
    porticos: [{ ang: 38, larg: 46, h: 46 }, { ang: 142, larg: 46, h: 46 }, { ang: 218, larg: 46, h: 46 }, { ang: 322, larg: 46, h: 46 }],
    blocos: [{ u: 121, v: 0, w: 2.4, d: 26, h: 9, y: 27, cor: '#17181b' }, { u: -121, v: 0, w: 2.4, d: 26, h: 9, y: 27, cor: '#17181b' }],
    entorno: [
      { tipo: 'piscina', u: 150, v: 26, w: 16, d: 34 }, { tipo: 'piscina', u: 150, v: -22, w: 18, d: 20 },
      { tipo: 'quadra', u: 150, v: -62, w: 18, d: 32, cor: '#c9773f' }, { tipo: 'arvores', u: 140, v: 70, w: 30, d: 30, n: 9 },
      { tipo: 'estacionamento', u: -150, v: -70, w: 26, d: 60 }, { tipo: 'arvores', u: -146, v: 60, w: 24, d: 60, n: 10 },
      { tipo: 'rua', de: [-200, 104], ate: [200, 104], larg: 9 }, { tipo: 'rua', de: [-200, -104], ate: [200, -104], larg: 9 },
      { tipo: 'casas', u: -100, v: 124, nu: 9, nv: 2, passo: 13 }, { tipo: 'casas', u: 60, v: 124, nu: 12, nv: 2, passo: 13 },
      { tipo: 'casas', u: -40, v: -124, nu: 14, nv: 2, passo: 13 }
    ],
    jogo: { mandante1: [2, 58], mandante2: [94, 134], mandante3: [161, 201], visitante: [221, 277], tunelMandante: 0, tunelVisitante: 180 }
  },

  /* NEO QUÍMICA ARENA (Corinthians) — pelas fotos do dono (14/11/2026).
     Retangular: o lance de baixo dá a volta no campo; em cima dele, só nas
     duas laterais, os lances altos (leste em cima da imagem, oeste embaixo,
     com a faixa preta dos camarotes e o prédio branco atrás). Atrás do gol
     norte (esquerda) o degrau de concreto sem cadeira das organizadas; os dois
     telões nas pontas; as duas coberturas brancas com o nome da arena e as
     vigas que fecham o retângulo. Nota do dono: organizadas no gol oeste
     (esquerda), visitante na curva nordeste. */
  'estadio-neo-quimica-arena': {
    id: 'estadio-neo-quimica-arena', alambrado: false, muro: false, nome: 'Neo Química Arena', clubes: ['corinthians'], norte: 180.5, vazado: 0.46, folga: 58,
    chao: { cor: '#8e8d88', esplanada: { a: 104, b: 118, r: 2 }, corEsplanada: '#b5b2a8' },
    campo: { corMargem: '#4c9656' },
    corMureta: '#2e3033',
    aneis: [
      /* (o lance de baixo sem boca, acessado pelo anel de circulação atrás dele; as bocas nos dois lances de cima — a regra
         dos cortes, dono, 15/11/2026) */
      { dentro: { a: 58, b: 39.5, r: 3 }, fora: { a: 77.5, b: 59, r: 22.5 }, reto: true, h: [1, 10.5], fileiras: 16, vomitorios: false,
        trechos: [
          { de: -33, ate: 33, cor: NEO_B, cor2: NEO_C, padrao: 'mosaico', mistura: 0.14, corredor: 13 },
          { de: 33, ate: 147, cor: NEO_B, cor2: NEO_C, padrao: 'mosaico', mistura: 0.1, corredor: 13 },
          { de: 147, ate: 213, cor: '#c4c2ba', cor2: '#b6b4ac', padrao: 'mosaico', mistura: 0.5, corredor: 13, semCadeiras: true },
          { de: 213, ate: 327, cor: NEO_B, cor2: NEO_C, padrao: 'mosaico', mistura: 0.1, corredor: 13, faixaTopo: { n: 2, cor: '#2e3033' } }
        ] },
      { dentro: { a: 77.5, b: 59, r: 22.5 }, fora: { a: 81, b: 62.5, r: 26 }, reto: true, h: [10.6, 10.6], fileiras: 2, corredorFrente: 0,
        trechos: [{ de: 0, ate: 360, tipo: 'passagem', alt: 10.6, cor: '#cfcec8' }] }
    ],
    retas: [
      { u: 0, v: 62.5, ang: 90, comp: 130, prof: 38, h: [13, 35], base: 9, fileiras: 24, cor: NEO_B, cor2: NEO_C, padrao: 'mosaico', mistura: 0.1, corredor: 14, vomitorios: { f: 0.25, cada: 2 }, corFachada: '#e9e9e5' },
      { u: 0, v: -62.5, ang: 270, comp: 130, prof: 38, h: [15, 35], base: 9, fileiras: 22, cor: NEO_B, cor2: NEO_C, padrao: 'mosaico', mistura: 0.1, corredor: 14, vomitorios: { f: 0.25, cada: 2 }, faixaBase: { n: 3, cor: '#2e3033' }, corFachada: '#e9e9e5' }
    ],
    fachada: { cor: '#e4e4e0' },
    blocos: [
      /* as duas coberturas e as vigas das pontas */
      { u: 0, v: 76, w: 168, d: 54, h: 1.6, y: 40, cor: '#f4f4f0', cobertura: true, texto: 'neo|química|arena', textoLargura: 0.2, textoAltura: 0.2, textoMeio: 0.52, textoAlinha: 'left' },
      { u: 0, v: -76, w: 168, d: 54, h: 1.6, y: 40, cor: '#f4f4f0', cobertura: true, texto: 'neo|química|arena', textoLargura: 0.2, textoAltura: 0.2, textoMeio: 0.52, textoAlinha: 'left' },
      { u: -76, v: 0, w: 16, d: 98, h: 1.6, y: 40, cor: '#ebebe7', cobertura: true }, { u: 76, v: 0, w: 16, d: 98, h: 1.6, y: 40, cor: '#ebebe7', cobertura: true },
      /* o prédio oeste, a fachada de vidro leste e os telões */
      { u: 0, v: -107, w: 150, d: 12, h: 37, cor: '#efefeb' }, { u: 0, v: 103, w: 140, d: 5, h: 30, cor: '#cfd6dc' },
      { u: 84, v: 0, w: 2.2, d: 36, h: 9, y: 13, cor: '#17181b' }, { u: -84, v: 0, w: 2.2, d: 36, h: 9, y: 13, cor: '#17181b' }
    ],
    entorno: [
      { tipo: 'grama', u: -150, v: 0, w: 60, d: 260, cor: '#7c9a5c' }, { tipo: 'rua', de: [-128, -200], ate: [-128, 200], larg: 10 },
      { tipo: 'estacionamento', u: 146, v: 30, w: 52, d: 150 }, { tipo: 'rua', de: [112, -200], ate: [112, 200], larg: 9 },
      { tipo: 'arvores', u: -150, v: 40, w: 40, d: 120, n: 9 }, { tipo: 'arvores', u: 150, v: -84, w: 44, d: 30, n: 7 },
      { tipo: 'estacionamento', u: -20, v: -160, w: 200, d: 60 }, { tipo: 'estacionamento', u: 10, v: 160, w: 180, d: 60 }
    ],
    jogo: { mandante1: [137, 193], mandante2: [213, 261], mandante3: [263, 313], visitante: [-4, 24], tunelMandante: 180, tunelVisitante: 26, folgaPM: 5 }
  },

  /* ARRUDA (Santa Cruz) — pela planta e pelas fotos do dono (14/11/2026).
     Oval de dois andares, o norte em cima. O andar de BAIXO dá a volta
     inteira. O de CIMA é fino atrás do gol da esquerda (oeste) e vai
     ficando mais fundo pelo norte até o gol da direita (leste), onde é o
     maior, em cinco degraus: cada trecho tem a sua fundura e a sua altura. Os dois são de
     degrau pintado no redemoinho tricolor (vermelho, branco, preto). Só a
     lateral de baixo (sul) é coberta, e só o andar de cima dela: as
     cadeiras, também nas cores corais, debaixo da cobertura de concreto. Em volta do gramado,
     a margem larga de terra clara. Nota do dono: Inferno Coral no leste,
     Raça Coral no norte, visitante no oeste. */
  'estadio-arruda': {
    id: 'estadio-arruda', nome: 'Arruda', clubes: ['santa-cruz'], norte: 180.0, vazado: 0.5, folga: 16,
    chao: { cor: '#8b8a85' },
    campo: { corMargem: '#cfc8b2' },
    corMureta: '#eeeeea',
    aneis: [
      { dentro: { a: 80, b: 49, r: 49 }, fora: { a: 90, b: 59, r: 59 }, h: [1.5, 7], fileiras: 8, corredorFrente: 1.8,
        trechos: [
          { de: -25, ate: 205, padrao: 'redemoinho', bandas: ARR_BANDAS, fase: 123, torcao: 8, semCadeiras: true, corredor: 20 },
          /* (o lado coberto também é todo nas cores corais: correção do dono, 14/11/2026) */
          { de: 205, ate: 335, padrao: 'redemoinho', bandas: ARR_BANDAS, fase: 123, torcao: 8, semCadeiras: true, corredor: 18 }
        ] },
      /* o andar de cima, EM DEGRAUS (correção do dono, 14/11/2026: "deve se inspirar na imagem em anexo" — a vista
         aérea em que cada trecho tem o seu tamanho): cinco trechos, cada um mais fundo e mais alto que o anterior,
         do oeste até o leste; e a lateral coberta */
      { dentro: { a: 90, b: 59, r: 59 }, fora: ARR_FORA(34), h: [9, 20], fileiras: 16, corredorFrente: 2,
        trechos: [
          { de: -25, ate: 25, fora: ARR_FORA(34), h: [9, 26], padrao: 'redemoinho', bandas: ARR_BANDAS, fase: 80, torcao: 12, semCadeiras: true, corredor: 22, parapeito: 2 },
          { de: 25, ate: 75, fora: ARR_FORA(28), h: [9, 23], padrao: 'redemoinho', bandas: ARR_BANDAS, fase: 80, torcao: 12, semCadeiras: true, corredor: 22, parapeito: 2 },
          { de: 75, ate: 125, fora: ARR_FORA(22), h: [9, 20], padrao: 'redemoinho', bandas: ARR_BANDAS, fase: 80, torcao: 12, semCadeiras: true, corredor: 22, parapeito: 2 },
          { de: 125, ate: 165, fora: ARR_FORA(16), h: [9, 17], padrao: 'redemoinho', bandas: ARR_BANDAS, fase: 80, torcao: 12, semCadeiras: true, corredor: 22, parapeito: 2 },
          { de: 165, ate: 205, fora: ARR_FORA(13), h: [9, 15.5], padrao: 'redemoinho', bandas: ARR_BANDAS, fase: 80, torcao: 12, semCadeiras: true, corredor: 22, parapeito: 2 },
          /* a lateral coberta: só o andar de cima, as cadeiras debaixo do concreto */
          { de: 205, ate: 335, fora: ARR_FORA(22), h: [9, 20], padrao: 'redemoinho', bandas: ARR_BANDAS, fase: 80, torcao: 12, corredor: 16,
            cobertura: { h: 30, larg: 21, avanco: 3, cai: 1.5, cor: '#7b7972', cor2: '#696761', listras: true, corTrelica: '#4f4e4a', corPilar: '#8a8985' } }
        ] }
    ],
    fachada: { cor: '#d9d6cb' },
    blocos: [
      /* o gramado em volta do campo, dentro da margem de terra */
      { u: 0, v: 0, w: 121, d: 80, h: 0.02, y: 0.07, cor: '#4c9656' },
      /* os bancos de reserva do lado coberto e o placar no alto do norte */
      { u: -22, v: -41.5, w: 10, d: 2, h: 1.6, cor: '#d98a92' }, { u: 22, v: -41.5, w: 10, d: 2, h: 1.6, cor: '#d98a92' },
      { u: 2, v: 77, w: 14, d: 2, h: 5, y: 20, cor: '#17181b' }
    ],
    refletores: [[-82, 86, 46], [84, 90, 46], [-94, -88, 46], [96, -86, 46]],
    entorno: [
      { tipo: 'casas', u: -40, v: 118, nu: 16, nv: 3, passo: 13 }, { tipo: 'agua', u: 60, v: 142, w: 200, d: 10 },
      { tipo: 'casas', u: -146, v: 10, nu: 3, nv: 14, passo: 13 }, { tipo: 'casas', u: 158, v: 60, nu: 3, nv: 6, passo: 13 },
      { tipo: 'arvores', u: 150, v: -30, w: 30, d: 70, n: 14 }, { tipo: 'predio', u: 150, v: 118, w: 26, d: 18, h: 8, cor: '#d9d6cb', cor2: '#b5b2a7' },
      { tipo: 'estacionamento', u: -30, v: -112, w: 110, d: 22, cheio: 0.25 }, { tipo: 'quadra', u: 96, v: -116, w: 44, d: 26 },
      { tipo: 'rua', de: [-220, -98], ate: [220, -98], larg: 9 }, { tipo: 'rua', de: [-124, -160], ate: [-124, 160], larg: 9 }, { tipo: 'rua', de: [136, -160], ate: [136, 160], larg: 9 },
      { tipo: 'rua', de: [-220, 100], ate: [220, 100], larg: 8 }
    ],
    /* o Inferno Coral atrás do gol do leste; a Raça Coral no norte; a visitante atrás do gol do oeste */
    jogo: { mandante1: [-21, 15], mandante2: [72, 108], mandante3: [110, 150], visitante: [180, 214], tunelMandante: 0, tunelVisitante: 180,
            torcidas: { inferno_coral: 'mandante1', raca_coral: 'mandante2' } }
  },

  /* ARENA DO GRÊMIO — pela planta de setores e pelas fotos do dono
     (14/11/2026). O quadro é o da planta: o norte à esquerda, o leste em
     cima. Retangular de cantos redondos, em três níveis que dão a volta
     inteira: o Gramado (o lance de baixo), o anel Gold (a faixa azul-marinho
     dos camarotes, com poucas fileiras) e a Alta (o lance de cima). Tudo de
     cadeira celeste, menos a GERAL, atrás do gol norte: o degrau de
     concreto sem cadeira, com os corrimãos amarelos, onde fica a torcida do
     Grêmio. A cobertura branca tapa todas as cadeiras, com a abertura
     retangular de cantos redondos em cima do campo e a borda azulada de
     dentro. A fachada é o anel de vidro azul-escuro, em cima da esplanada
     redonda. Visitante na quina sudeste (em cima, à direita). */
  'estadio-arena-do-gremio': {
    id: 'estadio-arena-do-gremio', alambrado: false, muro: false, nome: 'Arena do Grêmio', clubes: ['gremio'], norte: 195.8, vazado: 0.28, folga: 26,
    chao: { cor: '#8c8b86', esplanada: { a: 150, b: 132, forma: 'elipse' }, corEsplanada: '#b9b5aa' },
    campo: { corMargem: '#3f78c0' },
    corMureta: '#1f2f66',
    aneis: [
      /* (o lance de baixo sem boca, acessado pelo anel de circulação atrás dele; as bocas no lance de cima — a regra dos
         cortes, dono, 15/11/2026) */
      { dentro: { a: 58.5, b: 40, r: 5 }, fora: { a: 77.5, b: 59, r: 23.5 }, reto: true, h: [1, 9.5], fileiras: 22, vomitorios: false,
        trechos: [
          { de: -150, ate: 150, cor: GRE_A, cor2: GRE_A2, padrao: 'mosaico', mistura: 0.35, corredor: 13 },
          /* a Geral: degrau de concreto, sem cadeira, as escadas amarelas */
          { de: 150, ate: 210, cor: '#cfc8b6', cor2: '#c2bba9', padrao: 'mosaico', mistura: 0.4, semCadeiras: true, corredor: 9, corEscada: AMARELO }
        ] },
      { dentro: { a: 77.5, b: 59, r: 23.5 }, fora: { a: 81, b: 62.5, r: 27 }, reto: true, h: [9.6, 9.6], fileiras: 2, corredorFrente: 0,
        trechos: [{ de: 0, ate: 360, tipo: 'passagem', alt: 9.6, cor: '#b9b7ad' }] },
      { dentro: { a: 81, b: 62.5, r: 27 }, fora: { a: 87, b: 68.5, r: 33 }, reto: true, h: [11, 13.5], fileiras: 5, corredorFrente: 1.2, vomitorios: false, corMureta: '#f2f2ee',
        trechos: [{ de: 0, ate: 360, cor: '#27408f', cor2: GRE_A2, padrao: 'mosaico', mistura: 0.3, corredor: 13 }] },
      { dentro: { a: 87, b: 68.5, r: 33 }, fora: { a: 110, b: 91.5, r: 56 }, reto: true, h: [16, 32], fileiras: 24, corredorFrente: 2, corMureta: '#1f2f66',
        trechos: [{ de: 0, ate: 360, cor: GRE_A, cor2: GRE_A2, padrao: 'mosaico', mistura: 0.35, corredor: 14, parapeito: 2, vomitorios: { f: 0.3, cada: 2 } }] }
    ],
    coberturasAnel: [{ fora: { a: 126, b: 107, r: 72 }, dentro: { a: 63, b: 44.5, r: 12 }, h: 45, cai: 5, n: 64, cor: '#f3f3ef', cor2: '#ebebe6', corNervura: '#d6d6d0',
      bordaFora: { larg: 3, cor: '#dcdcd6' }, bordaDentro: { larg: 9, cor: '#8fb0c6' } }],
    fachada: { cor: '#1f2f66' },
    blocos: [
      /* os dois telões pendurados atrás dos gols e as cabines de imprensa das laterais */
      { u: 84, v: 0, w: 1.8, d: 26, h: 8, y: 33, cor: '#17181b' }, { u: -84, v: 0, w: 1.8, d: 26, h: 8, y: 33, cor: '#17181b' },
      { u: 0, v: 88, w: 60, d: 4, h: 3.4, y: 31, cor: '#e9e9e5' }, { u: 0, v: -88, w: 60, d: 4, h: 3.4, y: 31, cor: '#e9e9e5' },
      /* o letreiro branco na fachada */
      { u: 0, v: -93, w: 66, d: 1.4, h: 7, y: 12, cor: '#f4f4f0' }
    ],
    entorno: [
      /* o viaduto e a estrada de um lado, o bairro de casas do outro */
      { tipo: 'rua', de: [-300, 176], ate: [300, 150], larg: 20 }, { tipo: 'rua', de: [176, -260], ate: [196, 260], larg: 16 }, { tipo: 'rua', de: [60, 240], ate: [240, 60], larg: 12 },
      { tipo: 'grama', u: 232, v: -60, w: 60, d: 200, cor: '#7c9a5c' },
      { tipo: 'casas', u: -214, v: 30, nu: 5, nv: 16, passo: 14 }, { tipo: 'casas', u: -60, v: -190, nu: 14, nv: 3, passo: 14 },
      { tipo: 'estacionamento', u: 60, v: -168, w: 120, d: 34, cheio: 0.3 },
      { tipo: 'predio', u: -40, v: -150, w: 34, d: 12, h: 6, cor: '#e9e9e5', cor2: '#c9c9c4' },
      { tipo: 'rua', de: [-300, -214], ate: [300, -214], larg: 10 }, { tipo: 'rua', de: [-172, -260], ate: [-172, 260], larg: 10 }
    ],
    /* a torcida do Grêmio na Geral (o gol norte); a visitante na quina sudeste */
    jogo: { mandante1: [121, 161], mandante2: [198, 238], mandante3: [240, 280], visitante: [32, 64], tunelMandante: 180, tunelVisitante: 26, folgaPM: 5, fracao: { mandante1: 0.2 } }
  },

  /* BEIRA-RIO (Internacional) — pelas plantas de setores e pelas fotos do
     dono (14/11/2026). O quadro é o das plantas: o oeste em cima, o norte à
     direita. Oval, com o gramado largo em volta do campo. Dois lances de
     cadeira vermelha que dão a volta inteira — o Inferior e o Superior — e,
     entre eles, o anel dos camarotes. A cobertura branca é a das 65 folhas:
     cada uma nasce no chão do lado de fora, sobe pela fachada e vai até o
     anel de dentro, que deixa a abertura oval em cima do campo. Os dois
     telões pendurados atrás dos gols. Do lado oeste, a avenida e o Guaíba;
     do norte, o estacionamento e o ginásio. Torcida adversária no lance de
     cima da quina noroeste (em cima, à direita); a nossa atrás do gol sul. */
  'estadio-beira-rio': {
    id: 'estadio-beira-rio', alambrado: false, muro: false, nome: 'Beira-Rio', clubes: ['internacional'], norte: 37.7, vazado: 0.34, folga: 34,
    chao: { cor: '#8c8b86', esplanada: { a: 170, b: 144, forma: 'elipse' }, corEsplanada: '#a9a59b' },
    campo: { corMargem: '#4a9a56' },
    corMureta: '#e9e6e0',
    aneis: [
      /* (as escadas de concreto entre os blocos, e a boca de acesso no meio do lance, uma a cada duas divisas: o espaçamento da foto) */
      { dentro: E(78, 51), fora: E(96, 69), h: [1.2, 9], fileiras: 20,
        trechos: [{ de: 0, ate: 360, cor: BEI_V, cor2: BEI_V2, padrao: 'mosaico', mistura: 0.35, corredor: 11, vomitorios: { f: 0.5, cada: 2, larg: 3.2, fundo: 3 } }] },
      /* o anel dos camarotes */
      { dentro: E(96, 69), fora: E(100, 73), h: [10.5, 12], fileiras: 3, corredorFrente: 0, vomitorios: false, passoFileira: 2,
        trechos: [{ de: 0, ate: 360, cor: '#4a2428', cor2: '#e9e6e0', padrao: 'blocos', bloco: 2, semCadeiras: true, corredor: 0 }] },
      { dentro: E(100, 73), fora: E(124, 98), h: [14, 30], fileiras: 26, corredorFrente: 2,
        trechos: [{ de: 0, ate: 360, cor: BEI_V, cor2: BEI_V2, padrao: 'mosaico', mistura: 0.35, corredor: 12, parapeito: 2, vomitorios: { f: 0.3, cada: 2, larg: 3.2, fundo: 3 } }] }
    ],
    /* as 65 folhas: a ponta no chão, a perna alargando pela fachada, o ombro, o alto e o anel de dentro */
    folhas: [{ fora: E(128, 102), dentro: E(93, 66), n: 65, bojo: 3, fenda: 0.05, cor: '#f7f7f3', cor2: '#f1f1ed',
      perfil: [[0, 38, 1], [0.4, 42.5, 1], [0.8, 41.5, 1], [1, 38, 1], [1.14, 31, 0.94], [1.26, 20, 0.7], [1.35, 9, 0.4], [1.41, 0.6, 0.07]] }],
    fachada: { cor: '#8d8780' },
    blocos: [
      { u: 96, v: 0, w: 1.8, d: 24, h: 8, y: 33, cor: '#17181b' }, { u: -96, v: 0, w: 1.8, d: 24, h: 8, y: 33, cor: '#17181b' },
      /* os bancos de reserva do lado oeste */
      { u: -18, v: 38, w: 12, d: 2.2, h: 1.6, cor: '#e9e6e0' }, { u: 18, v: 38, w: 12, d: 2.2, h: 1.6, cor: '#e9e6e0' }
    ],
    entorno: [
      /* o oeste: a avenida e o Guaíba */
      { tipo: 'agua', u: 0, v: 236, w: 700, d: 90 }, { tipo: 'rua', de: [-320, 176], ate: [320, 168], larg: 18 }, { tipo: 'arvores', u: -40, v: 190, w: 300, d: 10, n: 22 },
      /* o norte: o estacionamento e o ginásio */
      { tipo: 'estacionamento', u: 236, v: 30, w: 100, d: 180, cheio: 0.3 }, { tipo: 'cupula', u: 214, v: -128, r: 34, h: 12 },
      /* o leste e o sul: a avenida, o parque e a cidade */
      { tipo: 'rua', de: [-320, -164], ate: [320, -176], larg: 14 }, { tipo: 'rua', de: [-196, -260], ate: [-186, 260], larg: 12 },
      { tipo: 'arvores', u: -240, v: 40, w: 60, d: 200, n: 26 }, { tipo: 'grama', u: -240, v: 40, w: 70, d: 210, cor: '#6f9a55' },
      { tipo: 'casas', u: -60, v: -214, nu: 16, nv: 3, passo: 14 }, { tipo: 'predio', u: 120, v: -210, w: 22, d: 22, h: 44 }, { tipo: 'predio', u: 156, v: -214, w: 20, d: 22, h: 56 }
    ],
    jogo: { mandante1: [2, 42], mandante2: [303, 343], mandante3: [261, 301], visitante: [173, 211], tunelMandante: 180, tunelVisitante: 27, folgaPM: 5,
            fracao: { mandante1: 0.2, visitante1: 0.72, visitante2: 0.72, visitante3: 0.72 } }
  },

  /* ARENA ROMEIRÃO (Icasa, Juazeiro do Norte) — pelas cinco fotos do dono
     (14/11/2026). Retangular, colada no gramado, de um lance só de cadeira
     verde-clara, as escadas brancas e três bocas de acesso no meio de cada
     arquibancada (as caixas brancas). No quadro: os gols à esquerda e à
     direita.
     · EM CIMA e EMBAIXO, as duas arquibancadas das laterais, cada uma com a
       cobertura de oito abóbadas de lona branca: nascem baixas atrás da
       arquibancada, sobem em arco e avançam sobre as fileiras de trás até a
       treliça com os refletores. Atrás, o prédio branco da circulação.
     · À DIREITA (leste) e À ESQUERDA (oeste), atrás dos gols, as duas
       arquibancadas descobertas, de ponta a ponta, com três bocas cada; as
       quatro curvas também têm arquibancada. Atrás da oeste, o prédio
       branco com o caixote amarelo; nas pontas das laterais, as torres
       brancas de escada. A Fúria Icasiana fica na oeste, a visitante na
       leste.
     Em volta, o estacionamento de um lado e o bairro de casas de telha. */
  'estadio-romeirao': {
    id: 'estadio-romeirao', nome: 'Arena Romeirão', clubes: ['icasa', 'iguatu'], norte: 90, vazado: 0.42, folga: 26, corEscada: '#ecebe6',
    chao: { cor: '#8b8a85' },
    campo: { corMargem: '#2f6f4a' },
    corMureta: '#f2f2ee', corAlambrado: '#f4f4f0',
    aneis: [
      { dentro: { a: 58.5, b: 39.5, r: 6 }, fora: { a: 80.5, b: 61.5, r: 28 }, reto: true, h: [1.2, 13], fileiras: 24,
        trechos: [
          /* (correção do dono, 14/11/2026: as quatro curvas têm arquibancada, e o lado oeste é arquibancada normal,
             igual à do leste — eu tinha posto concreto nas curvas do leste e o prédio no lugar da oeste) */
          /* o leste, atrás do gol da direita: descoberta, sete blocos, três bocas — a visitante */
          { de: -29.8, ate: 29.8, cor: ROM_V, cor2: ROM_V2, padrao: 'mosaico', mistura: 0.35, corredor: 9.9, vomitorios: { f: 0.42, cada: 2, larg: 4.4, fundo: 4 } },
          { de: 29.8, ate: 36.9, cor: ROM_V, cor2: ROM_V2, padrao: 'mosaico', mistura: 0.35, corredor: 0, vomitorios: false },
          /* a lateral norte (coberta) */
          { de: 36.9, ate: 143.1, cor: ROM_V, cor2: ROM_V2, padrao: 'mosaico', mistura: 0.35, corredor: 11.6, vomitorios: { f: 0.42, cada: 3, larg: 4.4, fundo: 4 } },
          { de: 143.1, ate: 150.2, cor: ROM_V, cor2: ROM_V2, padrao: 'mosaico', mistura: 0.35, corredor: 0, vomitorios: false },
          /* o oeste, atrás do gol da esquerda: descoberta, igual à do leste — a Fúria Icasiana */
          { de: 150.2, ate: 209.8, cor: ROM_V, cor2: ROM_V2, padrao: 'mosaico', mistura: 0.35, corredor: 9.9, vomitorios: { f: 0.42, cada: 2, larg: 4.4, fundo: 4 } },
          { de: 209.8, ate: 216.9, cor: ROM_V, cor2: ROM_V2, padrao: 'mosaico', mistura: 0.35, corredor: 0, vomitorios: false },
          /* a lateral sul (coberta) */
          { de: 216.9, ate: 323.1, cor: ROM_V, cor2: ROM_V2, padrao: 'mosaico', mistura: 0.35, corredor: 11.6, vomitorios: { f: 0.42, cada: 3, larg: 4.4, fundo: 4 } },
          { de: 323.1, ate: 330.2, cor: ROM_V, cor2: ROM_V2, padrao: 'mosaico', mistura: 0.35, corredor: 0, vomitorios: false }
        ] }
    ],
    abobadas: [
      { u: 2, comp: 104, vFrente: 49, vFundo: 73, n: 8, bojo: 2.6, cor: '#f7f7f3', cor2: '#f1f1ed', perfil: ROM_ARCO },
      { u: 2, comp: 104, vFrente: -49, vFundo: -73, n: 8, bojo: 2.6, cor: '#f7f7f3', cor2: '#f1f1ed', perfil: ROM_ARCO }
    ],
    fachada: { cor: '#f1f1ed' },
    blocos: [
      /* o prédio da circulação atrás de cada lateral (debaixo das abóbadas) e o de laje atrás do gol da direita */
      { u: 2, v: 66, w: 104, d: 8, h: 12.5, cor: '#eeeeea' }, { u: 2, v: -66, w: 104, d: 8, h: 12.5, cor: '#eeeeea' },
      { u: 85, v: 0, w: 8, d: 96, h: 9, cor: '#e9e9e5' }, { u: 85, v: 0, w: 9, d: 98, h: 0.5, y: 9, cor: '#cfcfca' },
      /* as torres brancas de escada nas quatro pontas das laterais */
      { u: -60, v: 67, w: 9, d: 9, h: 16, cor: '#f4f4f0' }, { u: -60, v: -67, w: 9, d: 9, h: 16, cor: '#f4f4f0' },
      { u: 62, v: 66, w: 7, d: 7, h: 14, cor: '#f4f4f0' }, { u: 62, v: -66, w: 7, d: 7, h: 14, cor: '#f4f4f0' },
      /* atrás da arquibancada oeste: o prédio de dois andares, a laje, o caixote amarelo e o placar no alto */
      { u: -89, v: -44, w: 13, d: 13, h: 10.5, cor: '#e8b520' }, { u: -92, v: 0, w: 14, d: 74, h: 7, cor: '#eeeeea' }, { u: -92, v: 0, w: 15, d: 75, h: 0.5, y: 7, cor: '#b9b6ae' },
      { u: -82, v: 0, w: 1.2, d: 9, h: 4.5, y: 14, cor: '#17181b' },
      /* os bancos de reserva */
      { u: -14, v: -37, w: 9, d: 1.8, h: 1.5, cor: '#e9e9e5' }, { u: 14, v: -37, w: 9, d: 1.8, h: 1.5, cor: '#e9e9e5' }
    ],
    entorno: [
      { tipo: 'estacionamento', u: 6, v: -112, w: 150, d: 44, cheio: 0.12 },
      { tipo: 'rua', de: [-200, -142], ate: [200, -142], larg: 10 }, { tipo: 'rua', de: [-98, -170], ate: [-98, 170], larg: 12 }, { tipo: 'rua', de: [106, -170], ate: [106, 170], larg: 9 },
      { tipo: 'rua', de: [-200, 92], ate: [200, 92], larg: 9 },
      { tipo: 'casas', u: 4, v: 122, nu: 14, nv: 4, passo: 13 }, { tipo: 'casas', u: 142, v: 0, nu: 4, nv: 20, passo: 13 }, { tipo: 'casas', u: -140, v: 0, nu: 5, nv: 20, passo: 13 },
      { tipo: 'predio', u: 30, v: 108, w: 20, d: 12, h: 13, cor: '#d9584a', cor2: '#e9e6e0' }
    ],
    /* a Fúria Icasiana na arquibancada oeste; a visitante na leste (nota do dono) */
    jogo: { mandante1: [165, 195], mandante2: [75, 105], mandante3: [255, 285], visitante: [-22, 22], tunelMandante: 180, tunelVisitante: 0, folgaPM: 2,
            torcidas: { furia_icasiana: 'mandante1' } }
  }
};

/* AS FICHAS AVULSAS (ferramentas/estadios/fichas/<id>.mjs, uma por arquivo, exportada como `default`): entram
   aqui, uma linha de import e uma de registro por estádio. */
import alfredoJaconi from './fichas/estadio-alfredo-jaconi.mjs';
FICHAS[alfredoJaconi.id] = alfredoJaconi;
import centenario from './fichas/estadio-centenario.mjs';
FICHAS[centenario.id] = centenario;
import colossoDaLagoa from './fichas/estadio-colosso-da-lagoa.mjs';
FICHAS[colossoDaLagoa.id] = colossoDaLagoa;
import bentoFreitas from './fichas/estadio-bento-freitas.mjs';
FICHAS[bentoFreitas.id] = bentoFreitas;
import bocaDoLobo from './fichas/estadio-boca-do-lobo.mjs';
FICHAS[bocaDoLobo.id] = bocaDoLobo;
import passoDareia from './fichas/estadio-passo-dareia.mjs';
FICHAS[passoDareia.id] = passoDareia;
import heribertoHulse from './fichas/estadio-heriberto-hulse.mjs';
FICHAS[heribertoHulse.id] = heribertoHulse;
import arenaConda from './fichas/estadio-arena-conda.mjs';
FICHAS[arenaConda.id] = arenaConda;
import ressacada from './fichas/estadio-da-ressacada.mjs';
FICHAS[ressacada.id] = ressacada;
import orlandoScarpelli from './fichas/estadio-orlando-scarpelli.mjs';
FICHAS[orlandoScarpelli.id] = orlandoScarpelli;
import arenaJoinville from './fichas/estadio-arena-joinville.mjs';
FICHAS[arenaJoinville.id] = arenaJoinville;
import vilaCapanema from './fichas/estadio-vila-capanema.mjs';
FICHAS[vilaCapanema.id] = vilaCapanema;
import arenaDaBaixada from './fichas/estadio-arena-da-baixada.mjs';
FICHAS[arenaDaBaixada.id] = arenaDaBaixada;
import coutoPereira from './fichas/estadio-couto-pereira.mjs';
FICHAS[coutoPereira.id] = coutoPereira;
import estadioDoCafe from './fichas/estadio-do-cafe.mjs';
FICHAS[estadioDoCafe.id] = estadioDoCafe;
import germanoKruger from './fichas/estadio-germano-kruger.mjs';
FICHAS[germanoKruger.id] = germanoKruger;
import willieDavids from './fichas/estadio-willie-davids.mjs';
FICHAS[willieDavids.id] = willieDavids;
import caninde from './fichas/estadio-caninde.mjs'; FICHAS[caninde.id] = caninde;
import allianzParque from './fichas/estadio-allianz-parque.mjs'; FICHAS[allianzParque.id] = allianzParque;
import vilaBelmiro from './fichas/estadio-vila-belmiro.mjs'; FICHAS[vilaBelmiro.id] = vilaBelmiro;
import moisesLucarelli from './fichas/estadio-moises-lucarelli.mjs'; FICHAS[moisesLucarelli.id] = moisesLucarelli;
import brincoDeOuro from './fichas/estadio-brinco-de-ouro.mjs'; FICHAS[brincoDeOuro.id] = brincoDeOuro;
import ulricoMursa from './fichas/estadio-ulrico-mursa.mjs'; FICHAS[ulricoMursa.id] = ulricoMursa;
import anacletoCampanella from './fichas/estadio-anacleto-campanella.mjs'; FICHAS[anacletoCampanella.id] = anacletoCampanella;
import brunoDaniel from './fichas/estadio-bruno-daniel.mjs'; FICHAS[brunoDaniel.id] = brunoDaniel;
import primeiroDeMaio from './fichas/estadio-primeiro-de-maio.mjs'; FICHAS[primeiroDeMaio.id] = primeiroDeMaio;
import jaymeCintra from './fichas/estadio-jayme-cintra.mjs'; FICHAS[jaymeCintra.id] = jaymeCintra;
import nabiAbiChedid from './fichas/estadio-nabi-abi-chedid.mjs'; FICHAS[nabiAbiChedid.id] = nabiAbiChedid;
import santaCruz from './fichas/estadio-santa-cruz.mjs'; FICHAS[santaCruz.id] = santaCruz;
import alfredoDeCastilho from './fichas/estadio-alfredo-de-castilho.mjs'; FICHAS[alfredoDeCastilho.id] = alfredoDeCastilho;
import maiao from './fichas/estadio-maiao.mjs'; FICHAS[maiao.id] = maiao;
import novelliJunior from './fichas/estadio-novelli-junior.mjs'; FICHAS[novelliJunior.id] = novelliJunior;
import jorgeIsmael from './fichas/estadio-jorge-ismael-de-biasi.mjs'; FICHAS[jorgeIsmael.id] = jorgeIsmael;
import limeirao from './fichas/estadio-limeirao.mjs'; FICHAS[limeirao.id] = limeirao;
import baraoDeSerraNegra from './fichas/estadio-barao-de-serra-negra.mjs'; FICHAS[baraoDeSerraNegra.id] = baraoDeSerraNegra;
import mineirao from './fichas/estadio-mineirao.mjs'; FICHAS[mineirao.id] = mineirao;
import independencia from './fichas/estadio-independencia.mjs'; FICHAS[independencia.id] = independencia;
import arenaMrv from './fichas/estadio-arena-mrv.mjs'; FICHAS[arenaMrv.id] = arenaMrv;
import joaquimPortugal from './fichas/estadio-joaquim-portugal.mjs'; FICHAS[joaquimPortugal.id] = joaquimPortugal;
import bernardoRubinger from './fichas/estadio-bernardo-rubinger-de-queiroz.mjs'; FICHAS[bernardoRubinger.id] = bernardoRubinger;
import zamaMaciel from './fichas/estadio-zama-maciel.mjs'; FICHAS[zamaMaciel.id] = zamaMaciel;
import saoJanuario from './fichas/estadio-sao-januario.mjs'; FICHAS[saoJanuario.id] = saoJanuario;
import niltonSantos from './fichas/estadio-nilton-santos.mjs'; FICHAS[niltonSantos.id] = niltonSantos;
import mocaBonita from './fichas/estadio-moca-bonita.mjs'; FICHAS[mocaBonita.id] = mocaBonita;
import conselheiroGalvao from './fichas/estadio-conselheiro-galvao.mjs'; FICHAS[conselheiroGalvao.id] = conselheiroGalvao;
import aryDeOliveiraESouza from './fichas/estadio-ary-de-oliveira-e-souza.mjs'; FICHAS[aryDeOliveiraESouza.id] = aryDeOliveiraESouza;
import giuliteCoutinho from './fichas/estadio-giulite-coutinho.mjs'; FICHAS[giuliteCoutinho.id] = giuliteCoutinho;
import raulinoDeOliveira from './fichas/estadio-raulino-de-oliveira.mjs'; FICHAS[raulinoDeOliveira.id] = raulinoDeOliveira;
import godofredoCruz from './fichas/estadio-godofredo-cruz.mjs'; FICHAS[godofredoCruz.id] = godofredoCruz;
import serraDourada from './fichas/estadio-serra-dourada.mjs'; FICHAS[serraDourada.id] = serraDourada;
import antonioAccyoly from './fichas/estadio-antonio-accyoly.mjs'; FICHAS[antonioAccyoly.id] = antonioAccyoly;
import jonasDuarte from './fichas/estadio-jonas-duarte.mjs'; FICHAS[jonasDuarte.id] = jonasDuarte;
import bezerrao from './fichas/estadio-bezerrao.mjs'; FICHAS[bezerrao.id] = bezerrao;
import serejao from './fichas/estadio-serejao.mjs'; FICHAS[serejao.id] = serejao;
import arenaPantanal from './fichas/estadio-arena-pantanal.mjs'; FICHAS[arenaPantanal.id] = arenaPantanal;
import dutrinha from './fichas/estadio-dutrinha.mjs'; FICHAS[dutrinha.id] = dutrinha;
import mangueirao from './fichas/estadio-mangueirao.mjs'; FICHAS[mangueirao.id] = mangueirao;
import souza from './fichas/estadio-do-souza.mjs'; FICHAS[souza.id] = souza;
import zinho from './fichas/estadio-zinho-de-oliveira.mjs'; FICHAS[zinho.id] = zinho;
import zamith from './fichas/estadio-carlos-zamith.mjs'; FICHAS[zamith.id] = zamith;
import colina from './fichas/estadio-da-colina.mjs'; FICHAS[colina.id] = colina;
import joia from './fichas/estadio-joia-da-princesa.mjs'; FICHAS[joia.id] = joia;
import barradao from './fichas/estadio-barradao.mjs'; FICHAS[barradao.id] = barradao;
import fontenova from './fichas/estadio-arena-fonte-nova.mjs'; FICHAS[fontenova.id] = fontenova;
import batistao from './fichas/estadio-batistao.mjs'; FICHAS[batistao.id] = batistao;
import etelvino from './fichas/estadio-etelvino-mendonca.mjs'; FICHAS[etelvino.id] = etelvino;
import reipele from './fichas/estadio-rei-pele.mjs'; FICHAS[reipele.id] = reipele;
import fumeirao from './fichas/estadio-fumeirao.mjs'; FICHAS[fumeirao.id] = fumeirao;
import lacerdao from './fichas/estadio-lacerdao.mjs'; FICHAS[lacerdao.id] = lacerdao;
import cornelio from './fichas/estadio-cornelio-de-barros.mjs'; FICHAS[cornelio.id] = cornelio;
import amigao from './fichas/estadio-amigao.mjs'; FICHAS[amigao.id] = amigao;
import almeidao from './fichas/estadio-almeidao.mjs'; FICHAS[almeidao.id] = almeidao;
import marizao from './fichas/estadio-marizao.mjs'; FICHAS[marizao.id] = marizao;
import frasqueirao from './fichas/estadio-frasqueirao.mjs'; FICHAS[frasqueirao.id] = frasqueirao;
import nogueirao from './fichas/estadio-nogueirao.mjs'; FICHAS[nogueirao.id] = nogueirao;
import arenaDasDunas from './fichas/estadio-arena-das-dunas.mjs'; FICHAS[arenaDasDunas.id] = arenaDasDunas;
import presidenteVargas from './fichas/estadio-presidente-vargas.mjs'; FICHAS[presidenteVargas.id] = presidenteVargas;
import junco from './fichas/estadio-junco.mjs'; FICHAS[junco.id] = junco;
import castelaoMa from './fichas/estadio-castelao-ma.mjs'; FICHAS[castelaoMa.id] = castelaoMa;
import albertao from './fichas/estadio-albertao.mjs'; FICHAS[albertao.id] = albertao;
import freiEpifanio from './fichas/estadio-frei-epifanio.mjs'; FICHAS[freiEpifanio.id] = freiEpifanio;
