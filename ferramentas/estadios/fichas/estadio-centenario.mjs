/* ESTÁDIO CENTENÁRIO (Francisco Stédile — S.E.R. Caxias, Caxias do Sul) — as quinze fotos de referência de 14/11/2026 dão o lance de cima, a
   cobertura e a fachada; a planta e as cores dos blocos foram medidas de novo em 26/12/2026 no satélite de perto (8 px/m). O rumo é 11: a ficha
   tinha 0, o estádio ficava torto em relação às ruas. O meio do campo fica em (-1,4; -1,5) do contorno do mapa. No quadro o NORTE fica à
   DIREITA e o OESTE em cima.
   Uma FERRADURA baixa de degrau pintado em volta de um gramado oval, fechada no oeste pela arquibancada coberta:
   · os gomos GRENÁ e AZUL se alternam na volta toda; numa divisa há a escada branca, na outra a boca, com duas asas brancas;
   · EM CIMA (oeste), as SOCIAIS: o lance de baixo descoberto, em quatro blocos (do sul pro norte: grená, azul, grená, azul), e o de cima debaixo
     do telhado marrom de telha, azul nas pontas e marrom no meio; na frente, os bancos amarelos e a mesa do clube;
   · entre a ferradura e o lado reto do norte, dois vãos escuros; atrás do gol do sul, a engrenagem do escudo no gramado;
   · o leste fica em cima do prédio que dá pra avenida, com três torres de luz na calçada; ao norte, o campo de treino.
   A visitante fica na ponta noroeste (portão 10, fonte pública). A Falange Grená atrás do gol do sul é escolha minha. ESTIMADO: as alturas. */
import { MURO, PAINEIS } from '../fachada.mjs';
import { CURVA, PE, foraDe, TORRE } from '../medir.mjs';
const RAD = Math.PI / 180, A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360, DU = 1.4, DV = 1.5, S = l => l.map(([u, v]) => [u + DU, v + DV]);
const AZ = '#3d62ad', AZ2 = '#35589f', GR = '#94434f', GR2 = '#873a46', MAR = '#6f5347', MAR2 = '#624a3f', BR = '#eceae4', CONC = '#c9c5ba', TELHA = '#513a30';
const PE0 = CURVA(S([[87, 0], [85.6, 10], [82, 20], [76, 29], [68, 37], [60, 40.6], [51, 42], [25, 42], [0, 42], [-25, 42], [-53, 42], [-62, 40.6], [-70, 37], [-77, 31], [-82.4, 24], [-86.4, 15], [-88.5, 0], [-87, -12], [-83, -23], [-77, -31], [-70, -37.5], [-62, -41.6], [-53, -43.2], [-25, -43.6], [0, -43.6], [25, -43.6], [52, -43.8], [60, -42.6], [69, -38.4], [76, -32], [82, -23], [85.6, -12]]), 88, 43);
const FIM = CURVA(S([[100, 0], [99, 7], [95, 20], [89, 32], [80, 42], [71, 49], [62, 52], [53, 53.4], [25, 53.8], [0, 53.8], [-25, 53.8], [-52, 53.7], [-58, 53], [-67, 50], [-77, 44], [-86, 35], [-93, 25], [-97.6, 14], [-99.5, 0], [-98, -14], [-93, -28], [-86, -38], [-76, -47.5], [-65, -53], [-55, -54.8], [-25, -55.3], [0, -55.3], [25, -55.3], [52, -55.3], [58, -55], [68, -52], [78, -46], [87, -37], [94, -26], [98.5, -12]]), 100, 55);
const af = (u, v) => PE(PE0, [u + DU, v + DV]), volta = a => a > 325 ? a - 360 : a;
/* (a boca fica na divisa de dois gomos; aqui ela entra 2,8 m no gomo seguinte, pra caber inteira) */
const PB = [[83.4, -20.6], [-85.2, 18.4], [-84.2, -20.6], [-49.4, -43.4], [1.8, -43.6], [45, -43.6]], BOCAS = PB.map(p => volta(af(...p)));
const G = cor => ({ normal: true, dentro: PE0, fora: FIM, h: [2.2, 7.6], fileiras: 13, cor, cor2: cor === AZ ? AZ2 : GR2, padrao: 'mosaico', mistura: 0.3, semCadeiras: true, corEspelho: cor === AZ ? '#6d86bd' : '#a9626c', corredor: 0, escadaNaBorda: true, larguraEscada: 1.5, corEscada: BR, corEspelhoEscada: '#d5d3cc', vomitorios: { angulos: BOCAS, f: 0.18, larg: 3.6, fundo: 3.8, cor: '#2b2523', corParapeito: BR }, corMureta: '#d9d6cc', corLado: CONC, paredeAtras: true, parapeito: 0.6, corFachada: '#d5d2c7' });
const VAO = { tipo: 'passagem', normal: true, dentro: PE0, fora: FIM, cor: '#6b665f', semParede: true }, NADA = { tipo: 'vazio' };
/* os gomos: [ponto na frente, o que começa ali, escada na divisa?] */
const DIV = [[[52.6, -43.8], G(GR), 0], [[82, -23.6], G(AZ), 0], [[87, -1], G(AZ), 1.5], [[80.6, 22.6], G(GR), 0], [[74, 31.4], G(GR), 1.5], [[53, 41.8], VAO, 0], [[48, 42], NADA, 0], [[-49.4, 42], VAO, 0], [[-52.4, 42], G(AZ), 0], [[-84, 21.6], G(GR), 0], [[-88.5, 0], G(GR), 1.5], [[-85.6, -18], G(AZ), 0], [[-52.6, -43.2], G(GR), 0], [[-27, -43.6], G(AZ), 1.8], [[-1, -43.6], G(GR), 0], [[24.6, -43.6], G(AZ), 1.8], [[48.8, -43.7], VAO, 0]].map(([p, t, w]) => ({ a: volta(af(...p)), t, w })).sort((x, y) => x.a - y.a);
const LANCE = DIV.map((d, i) => ({ ...d.t, de: d.a, ate: i + 1 < DIV.length ? DIV[i + 1].a : DIV[0].a + 360, ...(d.t.tipo ? {} : d.w ? { larguraEscada: d.w } : { escadaNaBorda: false, larguraEscada: 0 }) }));
/* as sociais, retas: a frente em v = 43,5, o fim do lance de baixo em 60,5 e o do de cima em 74 */
const R = b => ({ a: 120, b, r: 0.5 }), SV = 43.5, s = u => A(u + DU, SV), t = u => A(u + DU, 60.5);
const SOC = (u0, u1, cor, w) => ({ de: s(u0), ate: s(u1), reto: true, dentro: R(SV), fora: R(60.5), h: [1.5, 10.5], fileiras: 19, cor, cor2: cor === AZ ? AZ2 : GR2, padrao: 'mosaico', mistura: 0.3, celula: 0.6, pisoPintado: true, corredor: 0, escadaNaBorda: !!w, larguraEscada: w || 0, corEscada: BR, corEspelhoEscada: '#d5d3cc', vomitorios: { angulos: [s(47.6), s(-2.6), s(-49.2)], f: 0.24, larg: 3.8, fundo: 4, cor: '#2b2523', corParapeito: BR }, corMureta: BR, corLado: CONC, paredeAtras: true });
const CIMA = (u0, u1, c, c2, w) => ({ de: t(u0), ate: t(u1), cor: c, cor2: c2, padrao: 'mosaico', mistura: 0.3, celula: 0.6, corredor: 0, escadaNaBorda: !!w, larguraEscada: w || 0, corEscada: BR, vomitorios: { angulos: [t(20), t(-22)], f: 0.3, larg: 4, fundo: 3.6, cor: '#26211f', corParapeito: CONC }, corMureta: BR, corLado: CONC });
/* o telhado de telha marrom, em ondas miúdas, que cai pra rua */
const TETO = [[0, (i, j) => i % 2 ? '#5b4238' : '#4c362d'], [-0.5, '#6d625a']].map(([d, cor]) => ({ cobertura: true, cor, malha: Array.from({ length: 57 }, (_, i) => [55.6, 63, 71, 80.6].map((v, k) => [-51 + i * 1.98, v, 26.4 - k * 0.7 + d + (i % 2 ? 0.12 : 0)])) }));
const PORTICO = Array.from({ length: 12 }, (_, i) => -50 + i * 9.9).map(u => ({ de: [u, 55.8], ate: [u, 56.8], esp: 0.5, cor: '#a39d92', cobertura: true, perfil: [[0, 25.4], [18, 22.6], [18, 0], [19.4, 0], [19.4, 24.2], [0, 25.8]] }));
const asa = ([u, v]) => { const a = volta(af(u, v)), p = (x, d) => { const o = foraDe(PE0, a, d), q = foraDe(PE0, a, d + 1), n = [q[0] - o[0], q[1] - o[1]]; return { u: o[0] - n[1] * x, v: o[1] + n[0] * x, giro: Math.atan2(n[1], n[0]) / RAD }; }; return [-1, 1].map(k => ({ ...p(k * 2.5, 3.6), w: 3.4, d: 1.1, h: 0.5, y: 3.8, cor: BR })); };
const arco = (c, a0, a1, passo, d, f) => { const n = Math.max(1, Math.round((a1 - a0) / passo)); return Array.from({ length: n }, (_, i) => { const p = foraDe(c, a0 + (a1 - a0) * i / n, d), q = foraDe(c, a0 + (a1 - a0) * (i + 1) / n, d); return f({ u: (p[0] + q[0]) / 2, v: (p[1] + q[1]) / 2, w: Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.08, giro: Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD }, i); }).flat(); };
const fx = (u, v) => PE(FIM, [u + DU, v + DV]);
/* a engrenagem do escudo, no gramado */
const EU = -71 + DU, EV = -1 + DV, GEAR = [{ u: EU, v: EV, w: 8.4, d: 8.4, h: 0.12, redondo: true, cor: GR }, ...Array.from({ length: 5 }, (_, i) => ({ u: EU, v: EV, w: 10, d: 1.7, h: 0.12, giro: i * 36, cor: GR })), { u: EU, v: EV, w: 6.8, d: 6.8, h: 0.17, redondo: true, cor: BR }, { u: EU, v: EV, w: 5, d: 2, h: 0.22, giro: -28, cor: AZ }];

export default {
  id: 'estadio-centenario', nome: 'Centenário', clubes: ['caxias'], norte: 11, vazado: 0.4, folga: 26,
  corEscada: BR, chao: { cor: '#84827c' }, campo: { corMargem: '#558a48' }, corMureta: '#d9d6cc', muro: { cor: CONC },
  aneis: [
    { dentro: PE0, fora: FIM, h: [2.2, 7.6], trechos: LANCE },
    { dentro: R(SV), fora: R(60.5), reto: true, h: [1.5, 10.5], trechos: [SOC(50.6, 24.6, AZ), SOC(24.6, 0.6, GR, 2), SOC(0.6, -24.6, AZ, 1.6), SOC(-24.6, -52, GR, 2), { de: s(-52), ate: s(50.6) + 360, tipo: 'vazio' }] },
    { dentro: R(60.5), fora: R(74), reto: true, h: [13, 20.5], fileiras: 14, corredorFrente: 1.8, trechos: [CIMA(55, 38, AZ, AZ2), CIMA(38, 20, AZ, AZ2, 1.4), CIMA(20, 6, MAR, MAR2, 1.4), CIMA(6, -8, MAR, MAR2, 1.4), CIMA(-8, -22, MAR, MAR2, 1.4), CIMA(-22, -37, AZ, AZ2, 1.4), CIMA(-37, -52, AZ, AZ2, 1.4), { de: t(-52), ate: t(55) + 360, tipo: 'vazio' }] }
  ],
  fachada: { cor: '#d5d2c7' }, lonas: TETO, laminas: PORTICO,
  blocos: [
    /* A RUA (fotos da rua, 2024 e 2026): na rua das sociais, o muro grená alto com o portão da visitante; atrás dele, o esqueleto de concreto cru com as paredes de tijolo e
       as janelas em fita; na avenida do leste, o muro de placas de concreto com o portão de chapa */
    ...MURO([[-112, 91], [-60, 88.6], [58, 82.6], [92, 81.4]], 4, [[0.5, '#5d1f2c'], [4, '#7f2a3d']], { pilar: [9, '#73263a'], portoes: [[66, 82, 6, '#4a5a78', 3.2], [-64, 88.8, 6, '#3f4a5c', 3.2]] }),
    ...PAINEIS([-51, 75], [56, 75], { n: 22, y: 7.4, h: 4, vao: 0.16, cores: ['#a4614b', '#9a5a46', '#b5b0a4'], esp: 0.5 }), ...PAINEIS([-51, 75.2], [56, 75.2], { n: 22, y: 13.4, h: 1.6, vao: 0.24, cor: '#3b4147', esp: 0.5 }), ...PAINEIS([-51, 75], [56, 75], { n: 22, y: 1, h: 3.6, vao: 0.3, cores: ['#7f2a3d', '#c9c4b8'], esp: 0.5 }),
    ...MURO([[-48, -61.2], [-13, -61.2]], 3, [[3, '#b7b0a2']], { pilar: [3, '#a39c8e'] }), ...MURO([[-1, -61.2], [50, -61.2]], 3, [[3, '#b7b0a2']], { pilar: [3, '#a39c8e'] }), { u: -7, v: -60.9, w: 9, d: 0.3, h: 3.2, cor: '#8f999c' },
    ...PB.flatMap(asa), ...GEAR,
    /* as sociais: a testeira escura, a mureta com as placas, a parede de trás e o esqueleto de concreto da rua */
    { u: 4.4, v: 55.5, w: 111, d: 0.3, h: 1.4, y: 25.2, cor: '#3d2c25', cobertura: true }, { u: 1, v: 60.8, w: 106, d: 0.5, h: 2.3, y: 10.6, cor: '#e9e8e2' }, { u: 1, v: 74.6, w: 108, d: 0.5, h: 21.6, cor: '#bdb8ab' }, ...[6, 12.4, 18.8].map(y => ({ u: 3, v: 77.6, w: 110, d: 5, h: 0.6, y, cor: '#a9a398' })), ...Array.from({ length: 23 }, (_, i) => ({ u: -51.6 + i * 4.95, v: 79.8, w: 0.6, d: 0.7, h: 23, cor: '#b3ada1' })), { u: 1, v: 57.4, w: 104, d: 6, h: 3, y: 10.4, cor: '#3a3634', cobertura: true },
    { u: -21.6, v: 80, w: 4, d: 4, h: 3, y: 24.4, cor: '#8f8a80', cobertura: true }, { u: -52, v: 67, w: 2, d: 5, h: 18, cor: CONC },
    /* os bancos de reserva amarelos e a mesa do clube, na frente das sociais */
    ...[-18.6, 9.4].flatMap(u => [{ u, v: 41.6, w: 12, d: 1.8, h: 0.2, y: 1.9, cor: '#e2b95a' }, { u, v: 42.4, w: 12, d: 0.12, h: 1.9, cor: '#d9c08a' }]), { u: -5.4, v: 41, w: 12, d: 2.4, h: 1.7, cor: GR }, { u: -5.4, v: 41, w: 8, d: 1.6, h: 0.1, y: 1.7, cor: BR },
    /* por fora da ferradura: os pilares e a cinta; no leste, o prédio da avenida */
    ...arco(FIM, fx(-52, 53.7), fx(-53, -54.8), 4, 0.1, g => [{ ...g, w: 0.6, d: 0.8, h: 7.8, cor: '#b3ada1' }, { ...g, d: 0.4, h: 0.6, y: 4, cor: '#e3e0d6' }]), ...arco(FIM, fx(54, -55.2) - 360, fx(54, 53.3), 4, 0.1, g => [{ ...g, w: 0.6, d: 0.8, h: 7.8, cor: '#b3ada1' }, { ...g, d: 0.4, h: 0.6, y: 4, cor: '#e3e0d6' }]),
    { u: -1, v: -56, w: 104, d: 3.4, h: 4, cor: '#c2bdb0' }, { u: -1, v: -57.8, w: 102, d: 0.2, h: 1.2, y: 2, cor: '#3f444a' }, ...Array.from({ length: 14 }, (_, i) => ({ u: -50 + i * 7.6, v: -57.9, w: 0.7, d: 0.5, h: 8, cor: '#b3ada1' })), ...[[-50, 5.6], [-7, 12], [2.4, 5]].map(([u, w]) => ({ u, v: -58.6, w, d: 4, h: 7, cor: '#8f8a80' })),
    /* o telão da curva sul, a cabine da ponta e o prédio do posto */
    { u: -86.5, v: 42.6, w: 1, d: 8, h: 4.5, y: 8, giro: -50, cor: '#17181b' }, { u: -52.4, v: 45.4, w: 3, d: 3, h: 2.4, y: 3, cor: '#7f8fae' }, { u: -112, v: 24, w: 11, d: 34, h: 6, giro: 11, cor: '#cfcfc9' }, { u: -112, v: 26, w: 10, d: 24, h: 0.3, y: 6, giro: 11, cor: '#2f3b4c' },
    ...[[-64, -60.4], [-24, -62.6], [8, -63.4], [44, -65], [-66, 62], [66, 62]].flatMap(([u, v]) => TORRE(u, v, { h: 31, base: 1.2, topo: 1, painel: [5, 3.8], cores: ['#b5b2a9', '#c3c0b8'] }))
  ],
  vista: [-30, 9, -34, 6, 9, 56, 72],
  entorno: [
    { tipo: 'ruas', cor: '#6d6a67', lista: [[14, [[-220, 132], [-130, 106], [-60, 100], [60, 92], [220, 88]]], [13, [[-136, 100], [-128, 40], [-120, -30], [-100, -140], [-96, -200]]], [14, [[-126, -20], [-104, -46], [-76, -62], [-40, -68], [40, -70], [220, -78]]]] },
    { tipo: 'grama', u: 158, v: -18, w: 110, d: 84, cor: '#5a9050' }, { tipo: 'grama', u: -166, v: 72, w: 40, d: 32, cor: '#6a8f4c' }, { tipo: 'piso', pts: [[-122, 82], [-62, 78], [-58, 60], [-78, 58], [-92, 50], [-124, 62]], padrao: 'liso', cor: '#8f867c' }, { tipo: 'estacionamento', u: -92, v: 80, w: 24, d: 8, cheio: 0.1, cor: '#8f867c' }, { tipo: 'estacionamento', u: 42, v: -60.6, w: 60, d: 5, cheio: 0.7, cor: '#8f867c' },
    { tipo: 'arvores', u: 108, v: 52, w: 26, d: 24, n: 16 }, { tipo: 'arvores', u: 150, v: 38, w: 50, d: 8, n: 12 }, { tipo: 'arvores', u: -20, v: -80, w: 130, d: 5, n: 22 }, { tipo: 'arvores', pts: [[-85, 87, 7], [-105, 92, 9], [70, 62, 6], [78, 56, 6], [74, 72, 6]] },
    { tipo: 'predio', u: 104, v: 72, w: 24, d: 10, h: 5, cor: '#d5cdbb', cor2: '#c9c4b8' }, { tipo: 'predio', u: 150, v: 46, w: 24, d: 8, h: 5, cor: '#c9cbcb' },
    { tipo: 'casas', u: -40, v: 118, nu: 7, nv: 2, passo: 14 }, { tipo: 'casas', u: 66, v: 118, nu: 4, nv: 2, passo: 13 }, { tipo: 'casas', u: 30, v: -108, nu: 17, nv: 3, passo: 14 }, { tipo: 'casas', u: -156, v: -60, nu: 4, nv: 7, passo: 14 }, { tipo: 'casas', u: -160, v: 24, nu: 3, nv: 3, passo: 14 }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo): a casa 1, a avenida do leste, no prédio debaixo da arquibancada (leitura minha); a casa 2, o pátio
     do sudoeste (leitura minha); a visitante, o portão 10, na rua das sociais, na ponta do norte (fonte pública). Pra sessão dos arredores */
  entradas: { rumo: 11, centro: [-29.16504, -51.19648], meioDoCampo: [-1.4, -1.5], pontos: [{ k: 'entrada', de: 'caxias', u: 0, v: -62 }, { k: 'entrada', de: 'caxias', u: -66, v: 70 }, { k: 'entrada', de: 'visitante', u: 66, v: 84 }] },
  jogo: { mandante1: [167, 196], mandante2: [250, 270], mandante3: [303, 317], visitante: [17.5, 36], tunelMandante: 190, tunelVisitante: 25.5, folgaPM: 5,
          fracao: { mandante1: 0.7, mandante2: 0.7, mandante3: 0.7, visitante1: 0.7, visitante2: 0.7, visitante3: 0.7 },
          torcidas: { falange_grena: 'mandante1' } }
};
