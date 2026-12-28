/* MAIÃO (Estádio Municipal José Maria de Campos Maia — Mirassol), refeito pelas fotos do dono (24/12/2026).
   AS FONTES, por data: o satélite pega o estádio NA REFORMA de 2024 (a curva norte velha demolida, o lado leste em
   obra) — dele saíram só as MEDIDAS do que não mudou (a pista, a curva sul, a frente e o telhado da coberta); a foto
   de drone de cima (web_externa_5, 2025) deu a planta da arquibancada norte e do canto noroeste, do lado leste novo e
   do prédio do canto nordeste; as fotos de dentro de 2025 e 2026 deram as cores, as fileiras e o camarote novo. O
   estado aqui é o de 2026. A foto web_externa_4 é de 2023 (fachada branca, leste de cadeira verde): descartada.
   O NORTE: as laterais do gramado no satélite e o polígono do campo no mapa dão o campo 2,3° torto no quadro de
   norte 0 — `norte: 2.3` (antes 0); com isso as ruas do mapa caem em cima das do satélite.
   No quadro (u ao longo do campo, v pra cima): o NORTE fica à direita e o OESTE (a coberta) em cima.
   · EM CIMA (oeste), a COBERTA: reta, de v 52,4 a 66, cadeira em blocos (azul, verde, verde, amarela, do norte pro
     sul, como no satélite), as duas fileiras de cima amarelas na frente da fila de camarotes de vidro; o telhado
     claro de v 57 a 70 (o satélite), com a testeira azul e a treliça cor de ferrugem por baixo (as fotos de dentro);
     no pé, a fila de camarotes de vidro rente ao campo com a faixa verde do clube, e os bancos de reserva.
   · À ESQUERDA (sul) e EMBAIXO (leste), a AMARELA: a curva sul (frente u -81, fundo u -90,5 no meio) e o lado leste
     inteiro (frente v -46, fundo v -56, até u 54), cadeira amarela, umas 11 fileiras, muro branco de placas atrás;
     a cabine no alto do meio do leste (tijolo, vidro escuro, teto amarelo).
   · À DIREITA (norte), a AZUL nova: reta de u 82 a 96,5 (v -40 a 42) e dobrando o canto noroeste até u 51, com a
     FACHADA AMARELA de 12 m por fora (placas, os retângulos verdes e cinza de pixel, e o escudo com o nome do
     estádio no meio da curva do canto noroeste, virado pra esquina da avenida, em cima dos portões).
   · No canto NORDESTE, o prédio baixo (u 70 a 91) e o pátio; no canto SUDOESTE, o prédio novo de três andares dos
     camarotes (2026), no lugar do ginásio.
   · Em volta do gramado, a pista verde (era azulada antes da reforma).
   OS SETORES (leitura minha: o clube não publica mapa): a visitante na azul do norte (num jogo de 2025 o clube deu à
   visitante os setores amarelo e azul da arquibancada descoberta), a Fúria do Leão na ponta oposta, a curva sul. */
const AM = '#e6c22e', AM2 = '#d9b526', AZ = '#2f4f9c', AZ2 = '#2a478c', VD = '#2f8a57', VD2 = '#2a7d4f';
const AZN = '#2f5a92', AZN2 = '#284e80', FACH = '#e8b923', FACH2 = '#dcab1c', BRANCO = '#ecebe5', VIDRO = '#34454d', FERRUGEM = '#8a6a52';
const RAD = Math.PI / 180;
const A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
/* a grama e a pista (o satélite); a amarela (frente e fundo); a azul do norte; o pátio do nordeste; a coberta; o vão do noroeste */
const GRAMA = { a: 74, b: 39.5, r: 25 }, PISTA = { a: 79, b: 44.5, r: 29.5 };
const Y_D = { a: 81, b: 46, r: 35 }, Y_F = { a: 90.5, b: 56, r: 44.5 };
const N_D = { a: 82, b: 47, r: 7 }, N_F = { a: 96.5, b: 67.5, r: 33 }, NE_F = { a: 97, b: 57, r: 22 };
const C_D = { a: 95, b: 52.4, r: 30 }, C_F = { a: 110, b: 66, r: 30 }, NO_F = { a: 105, b: 68, r: 30 };
/* (a ponta norte do lado leste, u 54, na beira de dentro) */
const FIM_LESTE = A(54, -11 - Math.sqrt(35 * 35 - 8 * 8));
const CAD = (de, ate, cor, cor2, mais) => ({ de, ate, cor, cor2, padrao: 'mosaico', mistura: 0.3, corEscada: '#f1ead0', vomitorios: false, ...mais });
/* a AZUL do norte e do canto noroeste: a fachada amarela é a parede de trás dela */
const AZUL = (de, ate, mais) => CAD(de, ate, AZN, AZN2, { dentro: N_D, fora: N_F, h: [1.2, 8.6], corEscada: '#d9dce2', parapeito: 3.4, corFachada: FACH,
  paineis: { alt: 3, larg: 3.2, cor: FACH, cor2: FACH2, junta: '#b88f17' }, ...mais });
/* a COBERTA: os quatro blocos do satélite (as divisas nas escadas, u 39, 19,3, -1,6, -21,4 e -45) */
const COBERTA = [[39, 19.3, AZ, AZ2], [19.3, -1.6, VD, VD2], [-1.6, -21.4, VD, VD2], [-21.4, -45, AM, AM2]].map(([u0, u1, cor, cor2], i) =>
  CAD(A(u0, 52.4), i === 3 ? 131.4 : A(u1, 52.4), cor, cor2, { dentro: C_D, fora: C_F, h: [2.6, 9], fileiras: 15, corredor: 0, escadaNaBorda: i > 0,
    parapeito: 3.2, corFachada: VIDRO, faixaTopo: i === 3 ? undefined : { n: 2, cor: AM }, ...(i === 0 ? { corteDe: 39 } : {}), ...(i === 3 ? { corteAte: -45 } : {}),
    cobertura: { h: 13.4, larg: 9, avanco: 4, cai: 0.8, cor: '#e8e7e1', corBaixo: FERRUGEM, corFrente: AZ, altFrente: 0.8, trelica: false, corPilar: FERRUGEM, pelaColuna: true } }));
/* os retângulos de pixel da fachada (dois verdes e o cinza, as fotos de fora), colados por fora dela: na reta do norte
   [v, altura, cor], no canto noroeste [graus no canto, altura, cor] e no lado oeste dele [u, altura, cor] */
const CORES_PX = ['#2f8a57', '#1d6a3b', '#8f9498'];
const NO = (g, r) => [63.5 + r * Math.cos(g * RAD), 34.5 + r * Math.sin(g * RAD)];
const PIXEL = [
  ...[[-37, 8.5, 0], [-33, 5.5, 1], [-29, 9, 2], [-27, 3, 0], [-23, 6.5, 1], [-19, 9.5, 0], [-15, 4, 2], [-11, 7.5, 0], [-6, 2.5, 1], [-2, 9.5, 0],
      [4, 5.5, 1], [10, 8.5, 2], [16, 3.5, 0], [22, 7, 1], [27, 9.5, 0], [31, 4.5, 1]].map(([v, y, k]) => ({ u: 96.82, v, giro: 0, y, cor: CORES_PX[k] })),
  ...[[12, 6, 0], [20, 9, 1], [27, 3.5, 2], [58, 8.5, 0], [66, 4, 1], [74, 9, 0], [82, 5.5, 2]].map(([g, y, k]) => { const [u, v] = NO(g, 33.27); return { u, v, giro: g, y, cor: CORES_PX[k] }; }),
  ...[[61, 3, 1], [57, 8, 0], [53, 5, 2]].map(([u, y, k]) => ({ u, v: 67.87, giro: 90, y, cor: CORES_PX[k] }))
].map(b => ({ ...b, w: 0.3, d: 4, h: 2.2 }));
/* o escudo e o nome do estádio: no meio da curva do canto noroeste, virados pra esquina da avenida, em cima dos portões
   (zip_externa_1 e zip_externa_2) */
const [EU, EV] = NO(40, 33.52), [NU, NV] = NO(40, 33.37);

export default {
  id: 'estadio-maiao', nome: 'Maião', clubes: ['mirassol'], norte: 2.3, vazado: 0.4, folga: 25,
  corEscada: '#f1ead0',
  /* a vista de perto da fachada: o escudo e os portões do canto noroeste, da esquina da avenida (como em zip_externa_2) */
  vista: [143, 22, 101, 84, 7, 51],
  chao: { cor: '#7b7870' },
  campo: { corMargem: '#4f9353', pista: { dentro: GRAMA, fora: PISTA, cor: '#86b28d', raias: 0 } },
  corMureta: '#e9e9e4',
  /* o alambrado virou vidro na reforma de 2025 */
  alambrado: { cor: '#f3f5f5', corTela: '#9fd6e4', opacidade: 0.35, limiar: 5 },
  aneis: [
    { dentro: Y_D, fora: Y_F, reto: true, normal: true, andarReto: true, h: [1.2, 6], fileiras: 11,
      trechos: [
        /* a AMARELA: a curva sul e o lado leste inteiro, até u 54; o muro branco de placas atrás */
        CAD(131.4, FIM_LESTE, AM, AM2, { corredor: 9, corteDe: -45, corteAte: 54, parapeito: 2.2, corFachada: BRANCO }),
        /* o pátio do canto nordeste, com o prédio baixo (blocos) */
        { de: FIM_LESTE, ate: 334, tipo: 'passagem', dentro: N_D, fora: NE_F, corteDe: 54 },
        /* a AZUL do norte (três vãos e a escada do meio) e o canto noroeste */
        AZUL(-26, 27, { corredor: 20 }),
        AZUL(27, A(51, 47), { corredor: 12, escadaNaBorda: true }),
        /* o vão entre o canto noroeste e a coberta */
        { de: A(51, 47), ate: A(39, 52.4), tipo: 'passagem', dentro: N_D, fora: NO_F, corteAte: 39 },
        ...COBERTA
      ] }
  ],
  fachada: { cor: BRANCO },
  refletores: [[-86, 54, 32], [62, 73, 32], [-55, -61, 32], [56, -61, 32]],
  blocos: [
    /* a FACHADA: o escudo, o nome do estádio e os retângulos de pixel */
    { u: EU, v: EV, giro: 40, w: 0.7, d: 7, h: 7, y: 4.6, cor: '#1d6a3b', texto: 'MFC|MIRASSOL', corTexto: '#f2cf2e', textoFace: true, textoLargura: 0.8, textoAltura: 0.3 },
    { u: NU, v: NV, giro: 40, w: 0.4, d: 15, h: 1.6, y: 2.4, cor: FACH, texto: 'ESTÁDIO MUNICIPAL JOSÉ MARIA DE CAMPOS MAIA', corTexto: '#1d6a3b', textoFace: true, textoLargura: 0.96, textoAltura: 0.62 },
    ...PIXEL,
    /* por dentro, o alto da fachada atrás da última fileira da azul é branco (as fotos de dentro) */
    { u: 96.2, v: -3, w: 0.3, d: 74, h: 3.4, y: 8.6, cor: BRANCO },
    /* a COBERTA: o corpo dos camarotes de cima, atrás da última fileira, debaixo do telhado */
    { u: -3, v: 67.6, w: 84, d: 3.2, h: 9, cor: '#cfcabd' }, { u: -3, v: 67.6, w: 84, d: 3.2, h: 3.4, y: 9, cor: VIDRO },
    /* a fila de camarotes de vidro rente ao campo, com a faixa verde do clube, e os bancos de reserva na frente */
    { u: -3, v: 50.4, w: 80, d: 4, h: 2.6, cor: '#33504a' },
    { u: -3, v: 48.3, w: 0.15, d: 76, h: 0.9, y: 1.5, giro: -90, cor: '#1f6b3a', texto: 'BICAMPEÃO BRASILEIRO   ·   VAI PRA CIMA LEÃO   ·   NÃO PARA DE LUTAR',
      corTexto: '#f4f4ef', textoFace: true, textoLargura: 0.9, textoAltura: 0.6 },
    /* (2,3 m mais perto do campo que no satélite: atrás deles fica o espaço da pirotecnia, que não cabia entre os bancos e o fosso — 28/12/2026) */
    { u: -9, v: 43.9, w: 11, d: 2.4, h: 2.3, cor: '#eef0f0' }, { u: 9.5, v: 43.9, w: 18, d: 2.4, h: 2.3, cor: '#eef0f0' },
    /* a CABINE no alto do meio do leste: a base de tijolo, o vidro escuro e o teto amarelo (o drone e as fotos de dentro) */
    { u: -8.6, v: -53.6, w: 13.8, d: 4.8, h: 3.6, y: 2.8, cor: '#9b5b40' }, { u: -8.6, v: -53.4, w: 13.4, d: 5.2, h: 2.2, y: 6.4, cor: '#1e2226' },
    { u: -8.6, v: -53.4, w: 14.6, d: 6.2, h: 0.5, y: 8.6, cor: AM },
    /* o prédio baixo do canto nordeste (o drone: u 70 a 91, v -37 a -56; o pedaço de telhado escuro) */
    { u: 80.5, v: -46.5, w: 21, d: 19, h: 8, cor: '#dcdbd5' }, { u: 75, v: -51, w: 10, d: 9, h: 0.4, y: 8, cor: '#5d6266' },
    /* o prédio dos camarotes no canto sudoeste (2026): três andares de vidro entre as lajes de concreto, o terraço do alto
       com a laje escura e a caixa branca (zip_interna_1: uns 20 m, mais alto que tudo) */
    { u: -66.5, v: 69, w: 38, d: 21, h: 15, cor: '#76888f' },
    ...[0, 5, 10].map(y => ({ u: -66.5, v: 69, w: 39, d: 22, h: 1, y, cor: '#d9d6cf' })), { u: -66.5, v: 69, w: 39, d: 22, h: 0.9, y: 14.6, cor: '#d9d6cf' },
    { u: -70, v: 67, w: 22, d: 14, h: 0.5, y: 19.4, cor: '#2e3033' }, { u: -52, v: 73, w: 10, d: 8, h: 5.5, y: 15.5, cor: '#ecece8' }
  ],
  entorno: [
    /* O QUARTEIRÃO E A VIZINHANÇA, lidos no satélite (28/12/2026); só na cena de dentro: na de fora entram as ruas e as casas do mapa */
    ...[
      { tipo: 'ruas', cor: '#66645f', lista: [[6, [[102, -160], [102, 160]]], [6, [[111, -160], [111, 160]]], [8, [[-96, -160], [-96, 92]]], [7, [[-96, 88], [-58, 92], [-52, 160]]], [7, [[-200, -101], [200, -101]]], [7, [[-200, -110], [200, -110]]], [8, [[-14, -112], [-12, -180]]]] }, { tipo: 'grama', u: 106.5, v: -10, w: 3, d: 260, cor: '#6f8350' },
      { tipo: 'piscina', u: 30, v: 81, w: 31, d: 15 }, { tipo: 'piscina', u: 81, v: 101, w: 12, d: 25 }, { tipo: 'piscina', u: 27, v: 97.5, w: 8, d: 5 }, { tipo: 'piscina', u: 39, v: 97.5, w: 10, d: 5 }, { tipo: 'quadra', u: -29, v: 115, w: 32, d: 15, cor: '#a8644e' }, { tipo: 'quadra', u: 2, v: 115, w: 26, d: 15, cor: '#c2a948' }, { tipo: 'quadra', u: 34, v: 115, w: 28, d: 16, cor: '#6a6f9e' }, { tipo: 'grama', u: 0, v: 142, w: 60, d: 26, cor: '#5d8a4e' },
      { tipo: 'predio', u: -30, v: 99, w: 38, d: 11, h: 5, cor: '#b9bcbf', cor2: '#d0c9ba' }, { tipo: 'predio', u: -27, v: 81, w: 34, d: 17, h: 6, cor: '#3f4046', cor2: '#c9c4b8' }, { tipo: 'predio', u: -1, v: 82, w: 17, d: 20, h: 5, cor: '#b3684f', cor2: '#e0d6c4' }, { tipo: 'predio', u: -76, v: 98, w: 27, d: 11, h: 5, cor: '#a9614a', cor2: '#e0d6c4' }, { tipo: 'predio', u: 134, v: 95, w: 24, d: 34, h: 9, cor: '#b3b5b5', cor2: '#c9c4b8' }, { tipo: 'predio', u: 156, v: 102, w: 22, d: 22, h: 8, cor: '#a9abab', cor2: '#c9c4b8' }, { tipo: 'predio', u: 119, v: 70, w: 9, d: 14, h: 5, cor: '#c3c8ca', cor2: '#d0c9ba' },
      { tipo: 'piso', pts: [[-18, -56], [0, -56], [1, -97], [-18, -97]], padrao: 'liso', cor: '#b0876a' }, { tipo: 'estacionamento', u: 150, v: 62, w: 40, d: 26, cheio: 0.1, cor: '#6f6c68' },
      { tipo: 'casas', u: -110, v: 12, nu: 1, nv: 12, passo: 10.4 }, { tipo: 'casas', u: -130, v: -4, nu: 1, nv: 9, passo: 13 }, { tipo: 'casas', u: -56, v: -83, nu: 6, nv: 1, passo: 11.4 }, { tipo: 'casas', u: 40, v: -83, nu: 7, nv: 1, passo: 11.4 }, { tipo: 'casas', u: 44, v: -66, nu: 6, nv: 1, passo: 12 }, { tipo: 'casas', u: 0, v: -126, nu: 14, nv: 2, passo: 13 }, { tipo: 'casas', u: 138, v: -26, nu: 3, nv: 9, passo: 14 }, { tipo: 'casas', u: -140, v: -82, nu: 6, nv: 2, passo: 13 },
      { tipo: 'arvores', u: -140, v: 112, w: 80, d: 60, n: 60 }, { tipo: 'arvores', u: -101, v: 10, w: 3, d: 112, n: 30 }, { tipo: 'arvores', u: -118, v: 0, w: 4, d: 100, n: 14 }, { tipo: 'arvores', u: 106, v: -40, w: 4, d: 100, n: 18 }, { tipo: 'arvores', u: -40, v: -104, w: 90, d: 3, n: 16 }, { tipo: 'arvores', u: 60, v: -105, w: 60, d: 3, n: 9 },
      { tipo: 'arvores', pts: [[2, 98, 9], [-8, 100, 7], [12, 99, 7], [54, 112, 7], [66, 108, 4], [66, 122, 5], [90, 100, 4], [90, 88, 4], [92, 116, 5], [-72, -62, 6], [-62, -62, 7], [-50, -66, 6], [-34, -60, 7], [-26, -62, 7], [10, -64, 8], [18, -72, 7], [94, -74, 5], [124, 50, 9], [136, 60, 6], [104, 78, 4]] }
    ].map(e => ({ ...e, arredores: false }))
  ],
  /* OS ARREDORES (arredores_marcas.mjs; as ruas e os prédios são os do mapa, estadio-maiao.osm.mjs). O quarteirão do estádio
     fica entre a Av. Dr. Lauro Lucchesi (norte, colada na fachada), a Rua São Vicente de Paula (sul, colada no fundo da curva),
     a Av. Prof. Luís Carlos Donega (leste, atrás das casas) e o clube das piscinas (oeste). O mapa não tem portão do estádio e
     o clube não publica os acessos: os portões são leitura minha, nos vãos que as fotos e o drone mostram —
     1, a Fúria do Leão, no fundo da curva sul, pela Rua São Vicente de Paula; 2, o leste, no pátio do canto nordeste, pela
     avenida; 3, a coberta, no vão do canto sudoeste, entre a curva e o prédio dos camarotes; a visitante nos portões debaixo do
     escudo, no canto noroeste, pela Av. Dr. Lauro Lucchesi (as grades amarelas e o portão azul de zip_externa_2: o único
     portão que as fotos mostram). As chegadas, na beira do corte, nas ruas que levam a cada portão: a Rua São Vicente de
     Paula e a Rua Luiz Vaz de Camões do leste, a Rua Jeremias Alves da Costa do oeste, e a visitante pelas ruas do norte
     (Aristides Baccan e Antônio Prado). O corte pega o quarteirão e a primeira volta de quarteirões. */
  marcas: { rumo: 2.3, centro: [-20.822363, -49.506411],
    pontos: [
      { k: 'entrada', de: 'mirassol', u: -97, v: 0, nota: 'A Fúria do Leão, no fundo da curva sul (Rua São Vicente de Paula)' },
      { k: 'entrada', de: 'mirassol', u: 101, v: -48, nota: 'O lado leste, pelo pátio do canto nordeste' },
      { k: 'entrada', de: 'mirassol', u: -95, v: 66, nota: 'A coberta, pelo vão do canto sudoeste' },
      { k: 'entrada', de: 'visitante', u: 100, v: 62.7, nota: 'Os portões debaixo do escudo, no canto noroeste (Av. Dr. Lauro Lucchesi)' },
      { k: 'chegada', de: 'mirassol', u: -93.1, v: -172 }, { k: 'chegada', de: 'mirassol', u: -13.5, v: -172 }, { k: 'chegada', de: 'mirassol', u: -53.6, v: 197 },
      { k: 'chegada', de: 'visitante', u: 192, v: 3 }, { k: 'chegada', de: 'visitante', u: 192, v: 119 }
    ],
    corte: [[195, 200], [195, -175], [-195, -175], [-195, 200]] },
  /* nos arredores, o que o mapa não desenha: as piscinas do clube (as do mapa) e a mata do Parque Natural Municipal, que o
     satélite mostra fechada a oeste do clube e em volta da clareira do parque */
  ajusteArredores: {
    entorno: [
      { tipo: 'piscina', u: 30.5, v: 82, w: 31, d: 16 }, { tipo: 'piscina', u: 27.5, v: 98, w: 9, d: 4 }, { tipo: 'piscina', u: 39, v: 98, w: 8, d: 4 },
      { tipo: 'piscina', u: 82, v: 101.5, w: 12, d: 25 },
      { tipo: 'arvores', u: -125, v: 150, w: 140, d: 100, n: 190 }, { tipo: 'arvores', u: -150, v: 75, w: 90, d: 50, n: 55 },
      { tipo: 'arvores', u: -150, v: 12, w: 80, d: 66, n: 14 }
    ] },
  /* (leitura minha, sem mapa de setores do clube) a visitante na azul do norte, a Fúria do Leão no meio da curva sul, na ponta
     oposta; os outros bondes da casa no leste e na coberta. O túnel de cada um no meio do setor */
  jogo: { mandante1: [165, 195], mandante2: [255, 285], mandante3: [75, 105], visitante: [-15, 15], tunelMandante: 180, tunelVisitante: 0, folgaPM: 4,
          fracao: { mandante1: 0.5, mandante2: 0.5, mandante3: 0.5, visitante1: 0.5, visitante2: 0.55, visitante3: 0.45 },
          torcidas: { furia_do_leao: 'mandante1' } }
};
