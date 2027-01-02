/* ARENA DA BAIXADA (Joaquim Américo Guimarães / Mario Celso Petraglia — Athletico, Curitiba) — feita em 14/11/2026 pelo
   satélite, pelas fotos de referência e pelo mapa de acessos e setores do clube, e refeita em 24/12/2026 pelas 4 fotos de
   dentro e 3 de fora do dono, mais 3 de fora da internet, e pelo satélite, no quadro dela (`norte: 66.8`, o meio do campo no
   meio das marcas do dono). Em cima a AV. GETÚLIO VARGAS, embaixo a BRASÍLIO ITIBERÊ, à esquerda a CORONEL DULCÍDIO e à
   direita a BUENOS AIRES (e a Praça Afonso Botelho).
   O SATÉLITE É INCLINADO: a câmera estava a oeste, e tudo o que é alto sai deslocado pra direita (+u) e um pouco pra baixo,
   uns 0,62 m por metro de altura em u e 0,18 em v — o teto, a 43 m, aparece 26,9 m pra direita e 7,8 m pra baixo do lugar
   dele, e a faixa escura na beira esquerda do teto é a FACHADA OESTE vista de lado, não um prédio. As ruas, no chão,
   batem com o mapa. Medido com essa correção, o teto é um retângulo de 197,3 × 158,8 m centrado no meio do campo.
   · A CAIXA: fachada reta nos quatro lados, do chão até o teto (42 m): embaixo, até uns 24,5 m, o vidro escuro (na ponta da
     Buenos Aires, preto, com os murais vermelhos); em cima, as placas claras de policarbonato em faixas deitadas (de noite
     acesas de vermelho); no alto, a testeira branca, com CLUB ATHLETICO PARANAENSE na ponta da Buenos Aires.
   · O TETO: 20 abóbadas de policarbonato de 9,9 m, de ponta a ponta no sentido da largura, e a abertura de uns 97 × 71 m no
     meio (no satélite o teto está FECHADO: o painel móvel de 99 × 75,5 m tapa a abertura, e os trilhos dele riscam o teto a
     ±35,3 m do meio). O modelo fica com o teto ABERTO, os dois painéis estacionados em cima das pontas, como na foto aérea de
     dia. Por baixo, as treliças pretas: uma em cada abóbada, a da volta, colada na fachada, e as duas vigas grandes, no sentido
     do comprimento, na beira da abertura.
   · DENTRO (as 4 fotos de dentro): dois anéis de cadeira cinza-clara com os desenhos grandes de cadeira cinza-escura que dão a
     volta inteira — o de baixo, de 17 fileiras, e o de cima, de 26, com as bocas a um quarto da altura —; entre os dois, a
     faixa de LED vermelha na frente do anel de cima e, debaixo dela, a fileira de vidro dos camarotes; acima da última
     fileira, a faixa clara das placas translúcidas até as treliças. Os dois telões no alto das pontas.
   · EM VOLTA (fotos de fora e o mapa): na ponta da Buenos Aires o prédio anexo preto de 4 andares, no meio; embaixo, colado
     na fachada, o prédio de vidro de 5 andares, a torre escura do estacionamento, o estacionamento de um piso (com carro em
     cima) e, ao longo da Buenos Aires, o Quadra Bistrô e os quiosques.
   · A VISITANTE no canto de baixo à esquerda do anel de cima (setores 301 e 302, acesso pela Petit Carneiro); o setor Buenos
     Aires de baixo (111 a 113, atrás do gol da direita) é da organizada da casa. */
const CZ = '#c9ccce', CZ2 = '#7e8389';                 /* a cadeira cinza-clara e o cinza-escuro dos desenhos */
const TETO = '#e3e2dd', CALHA = '#b4b6b6', TRELICA = '#2a2c2f', PAINEL = '#e9e8e4';
/* OS CONTORNOS (a beira do campo fica onde estava; os outros, pelas fotos de dentro: 17 fileiras embaixo, a passagem de
   trás com os camarotes debaixo da frente do anel de cima, 26 fileiras em cima e, atrás da última, o vão até a fachada) */
const D = { a: 60, b: 41, r: 12 }, L = { a: 73, b: 54, r: 22 }, M = { a: 75.5, b: 56.5, r: 24 }, F = { a: 96, b: 77, r: 36 };
/* a CAIXA: o retângulo do teto no satélite, corrigida a inclinação (197,3 × 158,8 m) */
const CU = 98.65, CV = 79.4, CAIXA = { a: CU, b: CV, r: 1 };
/* a ABERTURA do teto (u ±48,5, v ±35,3) e os PAINÉIS (99,3 × 75,5 m os dois juntos, fechados), estacionados nas pontas */
const AU = 48.5, AV = 35.3, PW = 49.65, PD = 75.5;
/* OS DESENHOS DAS CADEIRAS (as fotos de dentro: cadeira cinza-clara e, por cima, manchas grandes de cadeira cinza-escura —
   no anel de baixo faixas tortas, no de cima barras quase em pé —, mais algumas escuras soltas) */
const desenho = (n, torto, larg) => (x, y, rnd) => { const f = (x * n + y * torto) % 1; return (f < larg ? rnd() < 0.86 : rnd() < 0.1) ? CZ2 : CZ; };
const CADEIRA = { cor: CZ, cor2: CZ2, padrao: 'mosaico', mistura: 0.1, corredor: 12, corEscada: '#dcdddc' };
/* as calhas entre as abóbadas (de 9,865 em 9,865 m): inteiras nas pontas, cortadas pela abertura no meio */
const PASSO = 2 * CU / 20, CALHAS = Array.from({ length: 19 }, (_, i) => -CU + (i + 1) * PASSO);
const pedacosV = u => Math.abs(u) > AU ? [[0, 2 * CV]] : [[(CV + AV) / 2, CV - AV], [-(CV + AV) / 2, CV - AV]];
const NERVURAS = CALHAS.flatMap(u => pedacosV(u).map(([v, d]) => ({ u, v, w: 1.1, d, h: 0.3, y: 43, cor: CALHA, cobertura: true })));
/* AS TRELIÇAS por baixo do teto, todas vazadas, em xis (a foto do meio do campo, com o teto fechado): as duas vigas grandes da
   beira da abertura, de 31 m até o teto, que levam os trilhos dos painéis; a treliça da volta, colada na fachada, de 36 m até o
   teto (por fora é a testeira branca; por dentro, a faixa escura em cima da cortina clara das placas); e as transversais, uma
   em cada calha, da fachada até a viga grande (inteiras nas pontas, onde não há abertura) */
const XIS = (u, v, d, h, y, giro, colunas, esp) => ({ u, v, w: 0.4, d, h, y, giro, cor: TRELICA, cobertura: true, xis: { n: 1, colunas, esp } });
const VG = AV + 0.9, VF = CV - 1.5;                    /* a linha das vigas grandes e a da treliça da volta */
const TRELICAS = [
  ...[-1, 1].map(s => XIS(0, s * VG, 2 * CU - 1, 12, 31, 90, 24, 0.55)),
  ...[-1, 1].map(s => XIS(0, s * VF, 2 * CU - 3, 6.5, 36, 90, 24, 0.4)), ...[-1, 1].map(s => XIS(s * (CU - 1.5), 0, 2 * VF, 6.5, 36, 0, 19, 0.4)),
  ...CALHAS.flatMap(u => Math.abs(u) > AU ? [XIS(u, 0, 2 * VF, 5.5, 37, 0, 19, 0.35)] : [-1, 1].map(s => XIS(u, s * (VG + VF) / 2, VF - VG, 5.5, 37, 0, 5, 0.35)))
];
/* um painel estacionado: a caixa branca de 4 m em cima do teto (num `telhados`, pra não fazer sombra: ele é de policarbonato
   como o resto) e as abóbadas dele */
const UP = sg => sg * (CU - 0.4 - PW / 2);
const PAINEL_EM = sg => ({ y: 43, h: 4, cor: PAINEL, sombra: false, pontos: [[UP(sg) - PW / 2, -PD / 2], [UP(sg) + PW / 2, -PD / 2], [UP(sg) + PW / 2, PD / 2], [UP(sg) - PW / 2, PD / 2]] });
const ABOBADAS_PAINEL = sg => [-2, -1, 0, 1, 2].map(k => ({ u: UP(sg) + k * PW / 5, v: 0, w: 0.9, d: PD, h: 0.25, y: 47, cor: CALHA, cobertura: true }));
/* o telão de uma ponta: a tela de 16 × 8,5 m no alto, virada pro campo, e as duas placas vermelhas do lado */
const TELAO = sg => [{ u: sg * 95.4, v: 0, w: 0.8, d: 16, h: 8.5, y: 25.8, cor: '#141518' },
  ...[-1, 1].map(s => ({ u: sg * 95.5, v: s * 9.7, w: 0.6, d: 3.2, h: 8.5, y: 25.8, cor: '#b8232e' }))];
/* os murais vermelhos da ponta da Buenos Aires (a foto do lado da praça), dos dois lados do anexo */
const MURAIS = [-1, 1].flatMap(s => [0, 1, 2, 3].map(k => ({ u: CU + 0.2, v: s * (45.5 + k * 8.2), w: 0.3, d: 7.8, h: 18, y: 3.5, cor: k % 2 ? '#7c1a21' : '#b3232c' })));


/* O ENTORNO da cena de dentro: as ruas e os prédios do mapa (OpenStreetMap) num raio de uns 180 m — [largura, pontos] e
   [u, v, largura, fundo, giro, altura] —, menos os do próprio estádio, que vão nos blocos */
const RUAS = [[8,[[-136.7,-39.6],[-147.8,-39.8],[-158.8,-39.7],[-169.8,-39.6],[-298.1,-38.6]]],[8,[[203.9,-41.2],[203.9,-50.2],[203.5,-188.2]]],[8,[[-38.7,131.3],[-38.5,142.6],[-38.3,161.8],[-37,254.5]]],[9.9,[[319.2,-41.2],[203.9,-41.2],[152.2,-41.1],[141.6,-41.1]]],[8,[[310.4,-32.5],[204,-32.6],[151.9,-32.7],[141.1,-32.7]]],[12,[[-226.9,131.6],[-168.8,131.5],[-157.6,131.5],[-146.8,131.5],[-50,131.3],[-42.4,131.3],[-38.7,131.3],[-30,131.3],[121,131],[131.2,131],[141.1,131],[191,130.9],[204.4,130.9]]],[8,[[124,249],[130.5,142.2],[131.2,131],[131.9,119.2],[137.2,32],[140.6,-23.7],[141.1,-32.7],[141.4,-36.8]]],[14,[[204.8,294.8],[204.4,142.5],[204.4,130.9]]],[12,[[-159.7,-185.7],[-158.9,-49.7],[-158.8,-39.7],[-158.8,-29.6],[-158.2,61],[-158.1,74.3],[-157.7,115.9],[-157.7,119.7],[-157.6,131.5],[-157.7,142.8],[-156.7,304.6]]],[8,[[204,-32.6],[203.9,-41.2]]],[8,[[141.4,-36.8],[141.6,-41.1],[142.2,-50.1],[150.5,-188]]],[8,[[-36.4,-97.1],[-37.6,-186.5]]],[14,[[204.4,130.9],[210.4,130.9],[319.6,130.7]]]];
const PREDIOS = [[13.1,95.9,28.3,22.8,-1.4,9],[41.4,111.3,22.8,11.6,-1.3,9],[41.7,99.3,24.3,9.1,-1.4,6.5],[42.4,88.6,22.8,7.6,-1.5,6.5],[-12.3,89.6,17.9,9.2,-1.3,6.5],[-11.8,99.8,16.8,8.6,-1.4,6.5],[62.0,104.5,9.9,16.1,-1.4,6.5],[61.8,90.2,10.8,8.3,-1.1,6.5],[84.3,101.9,11.4,33.7,2.2,9],[-12.8,110.7,16.8,10.0,-1.4,6.5],[-127.1,33.8,30.0,12.7,-1.6,9],[-118.5,-14.7,10.5,21.7,-1.3,6.5],[-137.8,-8.9,13.6,23.2,-1.7,9],[-132.3,88.1,21.3,11.7,-1.3,6.5],[-115.3,87.7,10.1,11.9,-1.5,6.5],[-136.5,108.9,11.5,18.0,-1.3,6.5],[-59.0,101.8,17.9,33.3,-1.4,9],[-31.1,101.1,17.3,22.5,-1.5,9],[-97.5,101.8,14.7,33.2,-1.4,9],[-124.8,13.0,11.4,21.4,-1.3,6.5],[-137.2,13.3,13.6,21.4,-1.3,9],[-125.9,108.7,9.6,18.0,-1.3,6.5],[-80.7,101.9,18.8,34.2,-1.3,9],[-115.6,103.8,11.4,20.4,-1.4,6.5],[-116.7,-54.4,6.0,14.6,0.0,6.5],[-118.8,-69.0,10.8,10.9,1.1,6.5],[-132.2,-53.5,20.5,12.9,-1.1,9],[-130.5,-80.1,34.6,10.9,1.1,9],[-75.2,-98.2,53.3,24.3,0.5,9],[-137.1,-128.6,16.8,9.1,1.4,6.5],[-117.8,-92.3,36.8,11.1,1.7,9],[-136.8,-139.2,16.8,12.1,1.4,6.5],[-71.4,-123.0,49.5,23.7,0.5,9],[-123.5,-104.9,49.0,13.8,1.5,9.3],[-74.1,-140.1,44.0,10.4,0.5,9],[-179.7,-102.3,16.7,9.1,-0.3,6.5],[-181.6,-128.9,20.0,12.1,-0.6,6.5],[-187.8,-139.7,32.3,9.7,-0.5,9],[-200.5,-116.2,58.1,12.8,-0.6,9],[169.6,-59.8,22.8,21.2,-1.3,9],[-176.6,49.6,8.9,13.6,-0.6,6.5],[-180.1,26.7,17.5,10.2,-0.7,6.5],[-173.9,-12.1,12.0,18.8,-0.6,6.5],[-184.6,-16.3,9.4,19.0,-0.6,6.5],[-178.3,97.2,12.9,30.7,-0.7,9],[-195.1,97.2,20.9,30.2,-0.7,9],[189.7,71.6,28.6,7.7,2.1,6.5],[-118.5,-116.7,41.4,12.6,-1.4,15.5],[187.9,100.7,39.2,21.1,1.0,9],[149.3,-15.4,3.9,4.3,1.3,6.5]];
/* (o que o mapa não tem ou tem mal: a PRAÇA entre a ponta da Buenos Aires e a rua, calçada, com a fileira de palmeiras junto
   da calçada — os canteiros do mapa — e os quiosques brancos do satélite entre o Quadra Bistrô e as palmeiras) */
const PRACA = [[98.6, 79.4], [127.5, 79.4], [129.5, 50], [132.8, 0], [135.5, -36], [139, -100], [143.5, -186], [115.6, -186], [115.6, -41.6], [98.6, -41.6]];
const beiraBA = v => v > 32 ? 137.2 - (v - 32) / 87.2 * 5.3 : v > -36.8 ? 137.2 + (32 - v) / 68.8 * 4.2 : 141.4 + (-36.8 - v) / 162.2 * 9.8;
const PALMEIRAS = [...[70, 60, 50, 40, 30, 20, 10, 0, -10, -20, -30, -45, -55].map(v => [+(beiraBA(v) - 8).toFixed(1), v]),
  [132.4, -65], [132.7, -73.5], [133, -83.4], [133.5, -97], [133.6, -114.2], [133.6, -122.8], [133.6, -132.6], [133.5, -142.5], [133.5, -151], [133.5, -163.3], [133.5, -172], [135, -179]];
const QUIOSQUES = [-99, -114, -129, -144, -159, -174].map(v => ({ tipo: 'predio', u: 123.5, v, w: 8, d: 10, h: 3.4, cor: '#ecebe6' }));
/* os dois prédios baixos colados no estádio, embaixo à direita (o mapa: 5 m) — o Quadra Bistrô e o estacionamento de um piso */
const BISTRO = { tipo: 'predio', u: 105.3, v: -110.9, w: 20.4, d: 139, h: 4.5, cor: '#d8d5ce' };
const ESTACIONAMENTO = { tipo: 'predio', u: 45.5, v: -138.4, w: 101.5, d: 85.2, h: 5, cor: '#8b8d8f' };

export default {
  id: 'estadio-arena-da-baixada', alambrado: false, muro: false, nome: 'Arena da Baixada', clubes: ['athletico'], norte: 66.8, vazado: 0.3, folga: 22,
  corEscada: '#dcdddc', chao: { cor: '#8d8981' }, campo: { corMargem: '#3f8f4b' }, corMureta: '#d7d9d9',
  aneis: [
    /* o de baixo: 17 fileiras, sem boca (o acesso é pelo corredor de trás, debaixo do anel de cima) */
    { dentro: D, fora: L, reto: true, h: [1.2, 9.3], fileiras: 17,
      trechos: [{ de: 0, ate: 360, ...CADEIRA, pinta: desenho(46, 0.55, 0.22), vomitorios: false }] },
    /* a passagem de trás do de baixo, debaixo da frente do de cima */
    { dentro: L, fora: M, reto: true, h: [9.4, 9.4], fileiras: 2, corredorFrente: 0, trechos: [{ de: 0, ate: 360, tipo: 'passagem', alt: 9.4, cor: '#a9acae' }] },
    /* o de cima: 26 fileiras, as bocas a um quarto da altura; na frente, a faixa de LED vermelha solta no ar (de 10,6 a 11,7 m)
       e, debaixo dela, 3 m pra dentro, o vidro dos camarotes; atrás da última fileira (a 22,9 m), a mureta clara */
    { dentro: M, fora: F, reto: true, h: [10.8, 22.9], fileiras: 26, corredorFrente: 1.2,
      trechos: [{ de: 0, ate: 360, ...CADEIRA, pinta: desenho(34, 0.18, 0.2), vomitorios: { f: 0.25, cada: 2 }, paredeAtras: true, corFachada: '#d3d6d8', parapeito: 1.8,
        corMureta: '#d3202e', frenteDe: 10.6, muretaAlt: 0.9, rodape: [0.2, '#2a2b2e'], forro: { larg: 3.2, cor: '#34363a', fundo: '#3e4a55' } }] }
  ],
  /* A FACHADA: a caixa reta do chão até o teto; vidro escuro até 24,5 m e, daí até a testeira, as placas claras em faixas de
     3,5 m (a mesma cor nas placas e no fundo: as duas camadas do gerador caem uma em cima da outra) */
  fachada: { contorno: CAIXA, h: 42, cor: '#e0e3e4', paineis: { alt: 3.5, larg: 1.2, cor: '#e0e3e4', cor2: '#e0e3e4', junta: '#b3b8bb' }, bojo: { m: 0, ate: 42, base: [24.5, '#26282c'] } },
  /* O TETO: a laje de policarbonato com a abertura (sem sombra: é translúcido, e nas fotos as cadeiras debaixo dele ficam
     claras) e os dois painéis estacionados nas pontas */
  telhados: [{ y: 42, h: 1, cor: TETO, sombra: false, pontos: [[-CU, -CV], [CU, -CV], [CU, CV], [-CU, CV]], furo: [[-AU, -AV], [AU, -AV], [AU, AV], [-AU, AV]] },
    PAINEL_EM(1), PAINEL_EM(-1)],
  blocos: [
    ...NERVURAS, ...TRELICAS, ...ABOBADAS_PAINEL(1), ...ABOBADAS_PAINEL(-1),
    /* os trilhos dos painéis, riscando o teto de ponta a ponta, em cima das vigas grandes */
    ...[-1, 1].map(s => ({ u: 0, v: s * (AV + 0.6), w: 2 * CU, d: 1.2, h: 0.5, y: 43, cor: '#9c9e9f', cobertura: true })),
    /* a testeira branca no alto dos quatro lados e o nome do clube na ponta da Buenos Aires */
    { u: CU + 0.3, v: 0, w: 0.6, d: 2 * CV + 1.2, h: 6.8, y: 36, cor: '#f1f1ee' }, { u: -CU - 0.3, v: 0, w: 0.6, d: 2 * CV + 1.2, h: 6.8, y: 36, cor: '#f1f1ee' },
    { u: 0, v: CV + 0.3, w: 2 * CU, d: 0.6, h: 6.8, y: 36, cor: '#f1f1ee' }, { u: 0, v: -CV - 0.3, w: 2 * CU, d: 0.6, h: 6.8, y: 36, cor: '#f1f1ee' },
    { u: CU + 0.65, v: 0, w: 0.1, d: 50, h: 3.4, y: 36.8, cor: '#f1f1ee', texto: 'CLUB ATHLETICO PARANAENSE', corTexto: '#151515', textoFace: true, giro: 0, textoLargura: 0.97, textoAltura: 0.82 },
    /* as duas placas pretas com o CAP vermelho, nas placas claras da ponta da Buenos Aires, e os murais embaixo */
    ...[-1, 1].map(s => ({ u: CU + 0.25, v: s * 40.5, w: 0.3, d: 6.4, h: 11.5, y: 24.5, cor: '#161719', texto: 'CAP', corTexto: '#d3202e', textoFace: true, giro: 0, textoLargura: 0.8, textoAltura: 0.26 })),
    ...MURAIS,
    /* os telões das pontas */
    ...TELAO(1), ...TELAO(-1),
    /* a faixa de LED: os letreiros das duas laterais (a foto do meio do campo) */
    { u: -34, v: M.b - 0.15, w: 0.12, d: 22, h: 1, y: 10.65, cor: '#d3202e', texto: 'ATHLETICO', corTexto: '#f4f4f2', textoFace: true, giro: -90, textoLargura: 0.9, textoAltura: 0.7 },
    { u: 22, v: M.b - 0.15, w: 0.12, d: 52, h: 1, y: 10.65, cor: '#d3202e', texto: 'SEJAM BEM-VINDOS AO ESTÁDIO JOAQUIM AMÉRICO GUIMARÃES', corTexto: '#f4f4f2', textoFace: true, giro: -90, textoLargura: 0.96, textoAltura: 0.62 },
    { u: 34, v: -M.b + 0.15, w: 0.12, d: 22, h: 1, y: 10.65, cor: '#d3202e', texto: 'ATHLETICO', corTexto: '#f4f4f2', textoFace: true, giro: 90, textoLargura: 0.9, textoAltura: 0.7 },
    { u: -22, v: -M.b + 0.15, w: 0.12, d: 52, h: 1, y: 10.65, cor: '#d3202e', texto: 'SEJAM BEM-VINDOS AO ESTÁDIO JOAQUIM AMÉRICO GUIMARÃES', corTexto: '#f4f4f2', textoFace: true, giro: 90, textoLargura: 0.96, textoAltura: 0.62 },
    /* os bancos de reserva, do lado de baixo */
    { u: -12, v: -39.4, w: 10, d: 1.6, h: 1.8, cor: '#2c2f33' }, { u: 12, v: -39.4, w: 10, d: 1.6, h: 1.8, cor: '#2c2f33' },
    /* O ANEXO da ponta da Buenos Aires (o mapa: 18,6 × 79,4 m, 23 m): preto, com as três faixas de janela e a torre da escada
       no meio (a foto mais nova, do lado da praça; na aérea de 2023 ele ainda era branco) */
    { u: 107.6, v: -1.8, w: 18.4, d: 79.2, h: 21, cor: '#1c1d20', casco: false },
    ...[6.4, 11.1, 15.8].map(y => ({ u: 116.85, v: -1.8, w: 0.3, d: 76, h: 1.7, y, cor: '#56606a', casco: false })),
    { u: 116.4, v: -2.2, w: 1.6, d: 9.5, h: 22.6, cor: '#2b2c30', casco: false },
    /* O PRÉDIO DE VIDRO colado na fachada de baixo (o mapa: de u −19,5 a 96,3, até 95,5 m do meio; 5 andares) e a TORRE ESCURA
       do estacionamento (de v −95,8 a −174), com as placas em pé */
    { u: 38.4, v: -87.45, w: 115.8, d: 16.1, h: 21, cor: '#46525c', casco: false },
    ...[4.6, 8.8, 13, 17.2].map(y => ({ u: 38.4, v: -95.45, w: 115.8, d: 0.3, h: 0.7, y, cor: '#d8dbdc', casco: false })),
    { u: -12.7, v: -134.9, w: 16.6, d: 78, h: 25, cor: '#34373b', casco: false }
  ],
  entorno: [
    { tipo: 'ruas', lista: RUAS }, { tipo: 'predios', lista: PREDIOS },
    { tipo: 'piso', pts: PRACA, padrao: 'liso', cor: '#bdb7a8' },
    /* a Praça Afonso Botelho, do outro lado da Buenos Aires: a grama e as árvores grandes */
    { tipo: 'piso', pts: [[147, -24.6], [322, -24.6], [322, 118], [147, 118]], padrao: 'liso', cor: '#6d8c52' },
    { tipo: 'arvores', u: 185, v: 47, w: 70, d: 130, n: 34 },
    { tipo: 'palmeiras', pts: PALMEIRAS, h: 10 }, ...QUIOSQUES, BISTRO, ESTACIONAMENTO
  ],
  /* OS ARREDORES (as marcas do dono e o mapa): o sólido é a caixa mais o anexo (a ENTRADA 1, que o dono marcou na Buenos Aires,
     perto da esquina da Getúlio Vargas, cai na quina do anexo; sem ele no sólido o portão caía dentro do anexo); a praça da
     Buenos Aires é chão (sem ela, o gerador enchia a faixa de casas); o prédio de vidro e a torre escura não são chão */
  ajusteArredores: {
    solido: [[-99.7, -80.4], [99.7, -80.4], [99.7, -42.6], [116.5, -42.6], [117.5, 38.8], [99.7, 38.8], [99.7, 80.4], [-99.7, 80.4]],
    pisos: [{ pts: PRACA, cor: '#bdb7a8' }],
    tiras: [[[-19.5, -79.4], [96.3, -79.4], [96.3, -95.5], [-19.5, -95.5]], [[-21.2, -95.8], [-4.2, -95.8], [-4.2, -174], [-21.2, -174]]],
    predios: { 'Quadra Bistrô': { h: 4.5, cor: '#d8d5ce' } },
    /* (e as árvores grandes da Praça Afonso Botelho, que o gerador pinta só de grama) */
    entorno: [{ tipo: 'palmeiras', pts: PALMEIRAS, h: 10 }, ...QUIOSQUES, { tipo: 'arvores', u: 186, v: 46, w: 74, d: 136, n: 44 }]
  },
  /* a vista de dentro: a câmera da transmissão, no alto do anel de cima do lado de baixo, olhando o campo (a vista de TV padrão,
     a 6 m da fachada, cai dentro do anel de cima, que aqui vai até 2,4 m dela) */
  vista: [0, 18, -62, 0, 0, 10, 55],
  jogo: { mandante1: [10, 36], mandante2: [226, 266], mandante3: [268, 298], visitante: [190, 210], tunelMandante: 0, tunelVisitante: 210, folgaPM: 4,
          fracao: { mandante1: 0.2, mandante2: 0.22, mandante3: 0.22, visitante1: 0.75, visitante2: 0.75, visitante3: 0.75 },
          torcidas: { os_fanaticos: 'mandante1' } }
};
