/* ROMEIRÃO (Arena Mauro Sampaio, Juazeiro do Norte; Icasa e Iguatu) — refeito em 28/12/2026 pelo satélite de perto (8 px/m), por um panorama de 2022 tirado do gramado e pelas
   fotos da rua de maio de 2026. A ficha antiga era o molde genérico, de antes da reforma. O rumo é 358,9: no quadro o NORTE fica à DIREITA e o OESTE em cima.
   · UM ANEL DE UM LANCE em volta do campo, de quinas redondas, com escadas largas brancas: cadeira verde-oliva em TODOS os setores, atrás dos gols também.
     (No panorama de 2022 ainda faltava cadeira em alguns, e o degrau aparecia marrom: era a instalação — dono, 28/12/2026);
   · EM CIMA (oeste), um segundo lance raso, a faixa das cabines de vidro e, nas duas pontas, as torres claras de escada;
   · AS DUAS COBERTURAS são de LONA branca, em dez gomos arredondados cada, que por fora descem até perto do muro;
   · por fora: na rua do leste, o muro branco de pilastras com o cobogó; no sul, o anel aberto sobre pilares e a esplanada das catracas; na avenida do norte, a caixa amarela, a
     parede branca das salas e a escadaria larga; atrás da coberta do oeste, o estacionamento grande.
   ESTIMADO: as alturas (pela foto do gramado) e o que a lona esconde. As torcidas são escolha minha: a da casa no fundo do sul, a visitante no do norte. */
import { POLI, PE } from '../medir.mjs';
import { MURO, PAINEIS, CAVALETES } from '../fachada.mjs';
const RAD = Math.PI / 180, OL = '#a5a86c', OL2 = '#969a5d', BR = '#efeeea', CONC = '#b8b2a4';
const arco = (cu, cv, ru, rv, a0, a1) => Array.from({ length: 9 }, (_, i) => { const a = (a0 + (a1 - a0) * i / 8) * RAD; return [cu + ru * Math.cos(a), cv + rv * Math.sin(a)]; });
const PE0 = POLI([...arco(62, 45, 4, 4, 0, 90), ...arco(-62, 45, 4, 4, 90, 180), ...arco(-62, -42, 4, 4, 180, 270), ...arco(62, -42, 4, 4, 270, 360)], 66, 48);
const FIM = POLI([...arco(64, 49, 17.6, 18.6, 0, 90), ...arco(-68, 48, 22, 19.6, 90, 180), ...arco(-68, -45, 22, 18.6, 180, 270), ...arco(64, -46, 17.6, 17.6, 270, 360)], 86, 66);
const af = (u, v) => PE(PE0, [u, v]), volta = a => a > 320 ? a - 360 : a;
/* os dois túneis abertos das quinas do leste: a rampa em diagonal, entre duas paredes brancas, do fosso até o fundo do lance (o satélite e a foto da arquibancada) */
const TUNEIS = [[[61.6, -43.6], [73.2, -55.6]], [[-62.4, -43.6], [-76.6, -56.4]]], noTunel = (u, v) => TUNEIS.some(([p, q]) => { const x = q[0] - p[0], y = q[1] - p[1], L = Math.hypot(x, y), t = ((u - p[0]) * x + (v - p[1]) * y) / L; return t > -1 && t < L && Math.abs(-(u - p[0]) * y + (v - p[1]) * x) / L < 1.7; });
const PAREDES = TUNEIS.flatMap(([p, q]) => { const x = q[0] - p[0], y = q[1] - p[1], L = Math.hypot(x, y), n = [-y / L, x / L]; return [-1.8, 1.8].map(k => ({ de: [p[0] + n[0] * k, p[1] + n[1] * k], ate: [q[0] + n[0] * k, q[1] + n[1] * k], esp: 0.35, cor: BR, perfil: [[0.6, 0], [L, 0], [L, 7.4], [0.6, 2.7]] })); });
const OLIVA = { normal: true, dentro: PE0, fora: FIM, h: [1.5, 8], fileiras: 17, cor: OL, cor2: OL2, padrao: 'mosaico', mistura: 0.35, celula: 0.55, pisoPintado: true, corDegrau: '#d9d6cc', corredor: 0, corredorFrente: 1.2, escadaNaBorda: true, larguraEscada: 1.25, corEscada: BR, corEspelhoEscada: '#d5d3cc', vomitorios: false, corMureta: BR, corLado: BR, paredeAtras: true, paredeDe: 6.7, fundoLaje: { esp: 0.7, cor: '#8f897c' }, parapeito: 1.1, corFachada: BR, pintaEm: (u, v) => noTunel(u, v) ? '#8d877a' : null };
const B = (t, f = 0.12) => ({ ...t, vomitorios: { em: [0.5], f, larg: 3.8, fundo: 4.6, cor: '#3f4247', corParapeito: BR } });
/* as divisas (na frente do lance) e o setor que começa em cada uma, no anti-horário a partir do norte */
const Q = { ...OLIVA, larguraEscada: 0.24 };
/* (na quina a frente do lance é um arco de 4 m de raio e o fundo, de 20: a escada do meio dela leva 24 cm na frente pra ter pouco mais de um metro atrás, e as das pontas ficam na reta. Antes elas
   abriam em leque, e a quina ficava com cunhas brancas — dono, 28/12/2026: "corrija a curva do romeirão, tá com uns trechos brancos") */
const DIV = [[[66, -6], B(OLIVA)], [[66, 7], OLIVA], [[66, 18], OLIVA], [[66, 30], B(OLIVA)], [[66, 40.6], OLIVA], [[64.8, 47.8], Q], [[54, 49], OLIVA], [[39, 49], OLIVA], [[24, 49], OLIVA], [[8, 49], OLIVA], [[-8, 49], OLIVA], [[-24, 49], OLIVA], [[-39, 49], OLIVA], [[-54, 49], OLIVA], [[-64.8, 47.8], Q], [[-66, 40.6], B(OLIVA)], [[-66, 30], OLIVA], [[-66, 18], OLIVA], [[-66, 7], B(OLIVA)], [[-66, -6], OLIVA], [[-66, -18], OLIVA], [[-66, -30], B(OLIVA)], [[-66, -37.6], OLIVA], [[-64.8, -44.8], Q],
  [[-54, -46], OLIVA], [[-39, -46], OLIVA], [[-26, -46], B(OLIVA, 0.2)], [[-13, -46], OLIVA], [[0, -46], OLIVA], [[13, -46], B(OLIVA, 0.2)], [[26, -46], OLIVA], [[39, -46], OLIVA], [[54, -46], OLIVA], [[64.8, -44.8], Q], [[66, -37.6], OLIVA], [[66, -30], B(OLIVA)], [[66, -18], OLIVA]].map(([p, t]) => ({ a: volta(af(...p)), t })).sort((x, y) => x.a - y.a);
const LANCE = DIV.map((d, i) => ({ ...d.t, de: d.a, ate: i + 1 < DIV.length ? DIV[i + 1].a : DIV[0].a + 360 }));
/* o segundo lance, raso, em cima do oeste */
const R = b => ({ a: 120, b, r: 0.5 }), s = u => Math.atan2(67.2, u) / RAD;
/* A LONA: dez gomos; `v0` a beira do campo, `vs` as paradas pra fora e `hs` a altura em cada uma; o arco de cada gomo sobe `f` */
const LONA = (u0, u1, paradas, f) => { const n = 10, m = 8; return [0, -0.35].map(d => ({ cobertura: true, cor: d ? '#ffffff' : (i, j) => i % m === 0 || i % m === m - 1 ? '#dcd7cb' : (i + j) % 2 ? '#f4f1ea' : '#efebe3', malha: Array.from({ length: n * m + 1 }, (_, i) => paradas.map(([v, h, k]) => { const t = (i % m) / m; return [u0 + (u1 - u0) * i / (n * m), v, h + f * k * Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) + d]; })) })); };
const OESTE = LONA(-70, 56, [[49.4, 15, 0.7], [54, 16.2, 1], [62, 17.2, 1], [72, 17.4, 1], [80, 16.2, 1], [85, 13, 1], [88.6, 8.6, 0.6]], 3), LESTE = LONA(-65, 60, [[-45.6, 14, 0.7], [-50, 15, 1], [-57, 15.4, 1], [-63, 14, 1], [-67, 11, 1], [-69.4, 7.2, 0.6]], 2.6);
/* o esqueleto branco: a viga treliçada da beira e os mastros em V de trás */
const VIGA = (v, h, u0, u1) => [{ u: (u0 + u1) / 2, v, w: u1 - u0, d: 0.35, h: 0.35, y: h - 0.4, cor: '#e9e8e3', cobertura: true }, { u: (u0 + u1) / 2, v, w: u1 - u0, d: 0.35, h: 0.3, y: h - 2, cor: '#e9e8e3', cobertura: true, }, { u: (u0 + u1) / 2, v, w: u1 - u0, d: 0.2, h: 1.7, y: h - 2, xis: { n: 40, colunas: 40, esp: 0.14 }, giro: 0, cor: '#dedcd5', cobertura: true }];
const VES = (v, s, h, u0, u1) => Array.from({ length: 11 }, (_, i) => u0 + (u1 - u0) * i / 10).map(u => ({ de: [u, v], ate: [u, v + s], esp: 0.35, cor: '#e9e8e3', cobertura: true, perfil: [[0, 0], [0.4, 0], [3.4, h - 0.3], [2.9, h]] }));

export default {
  id: 'estadio-romeirao', nome: 'Romeirão', clubes: ['icasa', 'iguatu'], norte: 358.9, vazado: 0.42, folga: 22,
  corEscada: BR, chao: { cor: '#a39c8e' }, campo: { corMargem: '#4c8a4a', pista: { dentro: { a: 57.6, b: 39.4, r: 1 }, fora: { a: 62.4, b: 45, r: 1 }, cor: '#2f5a4e', raias: 0 } }, corMureta: BR, corPiso: '#c9c4b8', muro: { cor: BR },
  aneis: [
    { dentro: { a: 62.4, b: 45, r: 1 }, fora: PE0, trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#c6c0b2' }] },
    { dentro: PE0, fora: FIM, h: [1.5, 8], trechos: LANCE },
    { dentro: R(67.2), fora: R(75), reto: true, h: [9, 11], fileiras: 5, corredorFrente: 1, frenteDe: 8, muretaAlt: 0.9, trechos: [{ de: s(50), ate: s(-54), cor: OL, cor2: OL2, padrao: 'mosaico', mistura: 0.35, celula: 0.55, corredor: 0, escadasEm: [-39, -13, 13, 39].map(s), larguraEscada: 1.4, corEscada: BR, vomitorios: false, paredeAtras: true, corFachada: '#dedbd2', corMureta: BR, corLado: BR }, { de: s(-54), ate: s(50) + 360, tipo: 'vazio' }] }
  ],
  fachada: { cor: BR }, lonas: [...OESTE, ...LESTE],
  laminas: [...PAREDES, ...VES(-66, -1, 8.4, -65, 60), ...VES(82, 1, 11, -70, 56), ...CAVALETES(FIM, af(-66, 40), af(-66, -40), 6.6, { rec: 6, h: 7.2, esp: 0.7, cor: '#aaa396' }), ...CAVALETES(FIM, af(66, -40), af(66, 40) + 360, 6.6, { rec: 5, h: 7.2, esp: 0.7, cor: '#aaa396' })],
  blocos: [
    ...VIGA(49.4, 15.2, -70, 56), ...VIGA(-45.6, 14.2, -65, 60),
    /* OESTE: as cabines de vidro, o prédio e as duas torres de escada */
    { u: -7, v: 79.6, w: 118, d: 8.6, h: 12.6, cor: '#dedbd2' }, { u: -7, v: 75.2, w: 74, d: 0.3, h: 1.7, y: 9.8, cor: '#3b5560' }, ...PAINEIS([-44, 75.05], [30, 75.05], { n: 25, y: 9.8, h: 1.7, vao: 0.94, cor: BR, esp: 0.4 }), ...[-62, 47].map(u => ({ u, v: 75.2, w: 14, d: 0.4, h: 2, y: 9.6, cor: '#4a4d4c' })), { u: -78, v: 74, w: 9, d: 11, h: 13.4, cor: '#d9d5cb' }, { u: 60.4, v: 74, w: 7, d: 11, h: 12, cor: '#d9d5cb' }, ...[6.4, 8.8, 11.2].map(y => ({ u: -78, v: 68.4, w: 1.2, d: 0.2, h: 0.8, y, cor: '#4a4d4c' })),
    { u: -84, v: 78, w: 22, d: 9, h: 5, cor: '#cfc6b2' }, { u: 79, v: 78, w: 36, d: 14, h: 5, cor: '#cfc6b2' },
    /* o telão, no alto do fundo do norte, e os bancos de reserva */
    { u: 80.4, v: 20, w: 0.6, d: 9, h: 4.4, y: 9.4, cor: '#17191d' }, ...[-7, 7].map(k => ({ u: 80.8, v: 20 + k * 0.5, w: 0.3, d: 0.3, h: 9.6, cor: '#8d9195' })), ...[-12, 10].flatMap(u => [{ u, v: 43.6, w: 12, d: 2, h: 0.2, y: 2.1, cor: '#e9eceb' }, { u, v: 44.5, w: 12, d: 0.15, h: 2.1, cor: '#b9c6cb' }]),
    /* NORTE, a avenida: a parede branca das salas com as janelas em fita e a porta de vidro, o andar de cima sobre as vigas, a caixa amarela e a escadaria */
    { u: 90, v: 1, w: 14, d: 44, h: 6.2, cor: '#efeeea' }, { u: 90.4, v: 1, w: 16, d: 46, h: 0.6, y: 6.2, cor: '#c9c5ba' }, { u: 89, v: 1, w: 13, d: 44, h: 4, y: 6.8, cor: '#dedbd2' }, ...PAINEIS([97.2, -20], [97.2, 22], { n: 9, y: 2.4, h: 0.7, vao: 0.4, cor: '#3a4247', esp: 0.3 }), { u: 97.2, v: 4, w: 0.3, d: 3, h: 2.6, cor: '#2f383d' }, ...PAINEIS([97.6, -21], [97.6, 23], { n: 12, y: 5.4, h: 0.8, vao: 0.88, cor: '#b3aea2', esp: 1.6 }),
    { u: 89.6, v: -27.6, w: 16, d: 11, h: 7.4, y: 5, cor: '#dfa52c' }, { u: 89.6, v: -27.6, w: 14, d: 9, h: 5, cor: '#efeeea' }, { u: 91, v: -48.6, w: 14, d: 30, h: 1.8, cor: '#c6bca6' }, ...Array.from({ length: 6 }, (_, i) => ({ u: 98.6 + i * 1, v: -43, w: 1, d: 40, h: 1.8 - i * 0.3, cor: i % 2 ? '#b5ac99' : '#c9c0ac' })), ...Array.from({ length: 11 }, (_, i) => ({ u: 101, v: -62 + i * 3.8, w: 6.4, d: 0.1, h: 0.1, y: 1.9, cor: '#e9e8e3' })),
    /* LESTE, a rua: o muro branco de pilastras, com o cobogó no alto dos vãos, e o corpo baixo com a marquise */
    ...MURO([[-101, -70.6], [100, -70.6]], 3.6, [[3.6, '#e6e8ea']], { pilar: [4.4, '#d9dcdf'] }), { u: -11, v: -69.6, w: 94, d: 2.2, h: 5, cor: '#eceded' }, ...PAINEIS([-57, -70.9], [35, -70.9], { n: 34, y: 0.4, h: 2.9, vao: 0.3, cor: '#cdd1d6', esp: 0.3 }), ...PAINEIS([-57, -71.05], [35, -71.05], { n: 34, y: 2.3, h: 0.9, vao: 0.4, cores: ['#8f959b', '#8f959b', '#8f959b', null, null, null], esp: 0.3 }),
    /* SUL: a mureta branca da esplanada, o portão e as salas debaixo do anel */
    ...MURO([[-103, 9], [-103, 88]], 1.3, [[1.3, '#eceded']], {}), ...MURO([[-103, -70], [-103, -16]], 1.3, [[1.3, '#eceded']], {}), ...PAINEIS([-83, 36], [-83, -36], { n: 14, y: 0, h: 3.6, vao: 0.05, cores: ['#e9e8e4', '#9aa0a4', '#e9e8e4', '#e4e3de'], esp: 0.3 })
  ],
  /* do gramado, perto do meio, olhando a coberta do oeste (como o panorama de 2022) */
  vista: [-12, 1.8, 27, -2, 8, 80, 78],
  entorno: [
    ...[
      { tipo: 'ruas', cor: '#6f6a68', lista: [[10, [[-112, -160], [-112, 170]]], [8, [[-190, -76], [-112, -77], [104, -77.6]]], [9, [[110.5, -170], [110.5, 170]]], [9, [[120, -76], [120, 170]]], [8, [[120, -77], [200, -78]]], [7, [[-190, 66], [-116, 67]]], [7, [[-190, -8], [-116, -7]]], [7, [[-1, -82], [-1, -160]]], [9, [[124, 26], [150, 14], [200, 6]]]] }, { tipo: 'grama', u: 115.4, v: 40, w: 3, d: 220, cor: '#a89c86' },
      { tipo: 'piso', pts: [[-105, 90], [102, 88], [104, 150], [-105, 150]], padrao: 'liso', cor: '#b3a68c' }, { tipo: 'estacionamento', u: -4, v: 124, w: 138, d: 60, cheio: 0.35, cor: '#6d6769' }, { tipo: 'estacionamento', u: -82, v: 97, w: 14, d: 14, cheio: 0.3, cor: '#6d6769' }, ...[[84, 128, 6, 26], [92, 122, 7, 7], [104, 112, 4, 16], [92, 91, 6, 5]].map(([u, v, w, d]) => ({ tipo: 'grama', u, v, w, d, cor: '#5f7f48' })),
      { tipo: 'piso', pts: [[126, 6], [200, 0], [200, -70], [126, -70]], padrao: 'liso', cor: '#d5cbbb' }, { tipo: 'predio', u: 137, v: 106, w: 17, d: 50, h: 9, cor: '#a9abab', cor2: '#c9c4b8' }, { tipo: 'predio', u: -104, v: -96, w: 7, d: 26, h: 5, cor: '#dfe3e4', cor2: '#c9c4b8' }, { tipo: 'predio', u: -65, v: -96, w: 23, d: 26, h: 12, cor: '#8f8a84', cor2: '#c9b9a5' }, { tipo: 'predio', u: -30, v: -96, w: 14, d: 27, h: 9, cor: '#dfe3e4', cor2: '#c9c4b8' }, { tipo: 'predio', u: 52, v: -86, w: 9, d: 6, h: 6, cor: '#e9eae8', cor2: '#d0c9ba' }, { tipo: 'predio', u: 79, v: -87, w: 14, d: 10, h: 6, cor: '#bfae8b', cor2: '#d0c9ba' },
      { tipo: 'casas', u: -146, v: 100, nu: 5, nv: 5, passo: 12 }, { tipo: 'casas', u: -144, v: 30, nu: 5, nv: 5, passo: 12 }, { tipo: 'casas', u: -146, v: -40, nu: 5, nv: 5, passo: 12 }, { tipo: 'casas', u: -146, v: -112, nu: 5, nv: 5, passo: 12 }, { tipo: 'casas', u: -50, v: -122, nu: 8, nv: 2, passo: 12 }, { tipo: 'casas', u: 28, v: -96, nu: 5, nv: 2, passo: 11 }, { tipo: 'casas', u: 50, v: -122, nu: 8, nv: 2, passo: 12 }, { tipo: 'casas', u: 82, v: -100, nu: 3, nv: 1, passo: 12 }, { tipo: 'casas', u: 156, v: -106, nu: 6, nv: 4, passo: 12 }, { tipo: 'casas', u: 158, v: 62, nu: 4, nv: 3, passo: 13 },
      { tipo: 'arvores', pts: [[114, 76, 7], [118, 108, 4], [103, 100, 4], [103, 108, 4], [104, 60, 2.6], [104, 50, 2.6], [104, 40, 2.6], [104, 30, 2.6], [104, -8, 2.6], [104, -14, 2.6], [-117, -56, 5], [-114, -70, 4], [-101, -80, 4], [-13, -80, 3], [12, -80, 3.6], [24, -80, 3], [36, -80, 4], [44, -80, 3], [62, -80, 3.4], [-6, -108, 6], [38, -106, 7], [160, -22, 9], [150, -14, 5], [146, -50, 6], [158, -46, 6], [172, -34, 9], [142, 4, 4], [156, 4, 4], [147, -40, 4], [-118, 14, 4], [-146, 30, 5], [150, 52, 5], [-150, 62, 4], [-140, 62, 4]] }
    ].map(e => ({ ...e, arredores: false }))
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha pelas fotos da rua): a casa 1, a esplanada das catracas, no sul; a casa 2, a escadaria da avenida; a visitante, a
     praça do canto do noroeste, do lado do estacionamento. Pra sessão dos arredores */
  entradas: { rumo: 358.9, centro: [-7.2241418, -39.3175137], pontos: [{ k: 'entrada', de: 'icasa', u: -96, v: -4 }, { k: 'entrada', de: 'icasa', u: 104, v: -44 }, { k: 'entrada', de: 'visitante', u: 82, v: 90 }] },
  jogo: { mandante1: [165, 195], mandante2: [250, 290], mandante3: [70, 110], visitante: [-22, 22], tunelMandante: 180, tunelVisitante: 0, folgaPM: 3,
          fracao: { mandante1: 0.6, mandante2: 0.6, mandante3: 0.45, visitante1: 0.6, visitante2: 0.6, visitante3: 0.6 }, torcidas: { furia_icasiana: 'mandante1' } }
};
