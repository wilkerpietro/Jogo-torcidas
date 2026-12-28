/* ARENA JOINVILLE (Joinville Esporte Clube, Joinville) — planta refeita em 26/12/2026 pelo satélite de perto (8 px/m); a coberta de dois lances, a
   cor das cadeiras e o tijolo da fachada seguem as fotos de referência de 14/11/2026 (da lista nova este estádio veio sem foto). No satélite o
   gramado está sendo refeito: o meio do campo saiu do meio das quatro frentes, em (1,5; -3,5) do contorno do mapa, e o rumo é 356,5. No quadro o
   NORTE fica à DIREITA e o OESTE em cima.
   Um OCTÓGONO de dois lances emendados: o de baixo só nos três lados retos (nos cantos há um poço de concreto) e o de cima contínuo, com os
   quatro cantos em CHANFRO RETO. Cadeira vermelha e branca embaixo, preta e branca no alto. No meio do norte, um bloco sem cadeira.
   · EM CIMA (oeste), a COBERTA: dois lances com a faixa das cabines no meio, o telhado claro e remendado e as duas caixas-d'água;
   · por fora, a parede de tijolo; no sul as torres brancas das escadas, no norte a galeria comprida, no leste o pátio de terra.
   ESTIMADO: as alturas. Os setores são escolha minha. */
import { PAINEIS } from '../fachada.mjs';
import { POLI, TORRE } from '../medir.mjs';
const RAD = Math.PI / 180, A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360, S = l => l.map(([u, v]) => [u - 1.5, v + 3.5]);
const VM = '#c23a4a', BR = '#ececea', PT = '#2b2b30', TIJ = '#b5482f', CONC = '#c9c4b8', TETO = '#e6dcc4', REMENDO = '#aeb1b3';
/* o fundo do octógono e a divisa entre os dois lances, com os poços dos cantos */
const FIM = POLI(S([[88, 40.5], [66, 60.5], [66, 70.5], [-58, 70.5], [-58, 61], [-81.5, 41.5], [-81.5, -48.5], [-64, -67.5], [69, -67.5], [88, -49]]), 86.5, 71);
const MEIO = POLI(S([[74.5, 36], [66, 45], [66, 52], [-58, 52], [-58, 48], [-70, 38], [-70, -44], [-59, -55], [63, -55], [74.5, -44]]), 73, 55);
const R = (a, b) => ({ a, b, r: 0.5 }), SU = -60, NU = 61, LV = -39.7, OV = 39.8;
/* as cadeiras: o vermelho com branco nas fileiras de baixo, o branco com preto subindo */
const BAIXO = (x, y, rnd) => { const s = rnd(); return y < 0.45 ? (s < 0.55 ? VM : BR) : s < 0.28 ? VM : s < 0.86 ? BR : '#8f8d90'; }, ALTO = (x, y, rnd) => { const s = rnd(), p = 0.24 + 0.4 * y; return s < p ? PT : s < p + 0.06 ? VM : BR; };
const CAD = pinta => ({ cor: BR, cor2: VM, pinta, celula: 0.6, corDegrau: '#a5a097', corredor: 0, larguraEscada: 1.6, corEscada: '#d9d6cc', corLado: CONC, corMureta: '#e9e8e2' });
const VAO = { tipo: 'passagem', cor: '#a9a397', semParede: true }, LISO = { cor: '#c2c0b8', cor2: '#b5b3aa', padrao: 'mosaico', mistura: 0.4, semCadeiras: true, corredor: 0, vomitorios: false, corLado: CONC, corMureta: '#e9e8e2' };
const boca = (l, larg, fundo, f, cor) => ({ angulos: l, f, larg, fundo, cor, corParapeito: '#e3e0d6' });
/* os lados do lance de baixo: ângulos vistos do meio do campo, na linha da frente */
const N0 = A(NU, -35) - 360, N1 = A(NU, 34), O0 = A(64.5, OV), O1 = A(-59.5, OV), S0 = A(SU, 33.5), S1 = A(SU, -34), L0 = A(-49.5, LV), L1 = A(51.5, LV);
const DEB = [
  { de: N0, ate: A(NU, -13) - 360, reto: true, dentro: R(NU, 80), fora: R(73, 80), ...CAD(BAIXO), escadaNaBorda: false, vomitorios: boca([A(NU, -13.4) - 360], 3.4, 6, 0.4, '#3a2f2c') }, { de: A(NU, -13) - 360, ate: A(NU, 10), reto: true, dentro: R(NU, 80), fora: R(73, 80), ...LISO }, { de: A(NU, 10), ate: N1, reto: true, dentro: R(NU, 80), fora: R(73, 80), ...CAD(BAIXO), escadaNaBorda: true, vomitorios: boca([A(NU, 11.4)], 3.4, 6, 0.4, '#3a2f2c') },
  { de: N1, ate: O0, ...VAO }, { de: O0, ate: O1, reto: true, dentro: R(80, OV), fora: R(80, 55.5), h: [1.5, 7], ...CAD((x, y, r) => r() < 0.55 ? VM : BR), escadaNaBorda: true, escadasEm: [-46, -28, -10, 10, 28, 46].map(u => A(u, OV)), vomitorios: false }, { de: O1, ate: S0, ...VAO },
  { de: S0, ate: S1, reto: true, dentro: R(-SU, 80), fora: R(71.5, 80), ...CAD(BAIXO), escadaNaBorda: false, vomitorios: boca([A(SU, 11.8), A(SU, -12.4)], 3.4, 6, 0.4, '#3a2f2c') }, { de: S1, ate: L0, ...VAO },
  { de: L0, ate: L1, reto: true, dentro: R(80, -LV), fora: R(80, 51.5), ...CAD(BAIXO), escadaNaBorda: false, vomitorios: boca([-31, -13, 14.2, 32.6].map(u => A(u, LV)), 3.4, 6, 0.4, '#5b2a30') }, { de: L1, ate: N0 + 360, ...VAO }];
const am = (u, v) => A(u - 1.5, v + 3.5), CB = l => boca(l, 3.6, 7, 0.36, '#9aa09f');
const CIMA = [
  { de: am(75.4, -48) - 360, ate: am(74.5, -16.4) - 360, ...CAD(ALTO), escadaNaBorda: false, vomitorios: CB([am(76, -37.5) - 360]) }, { de: am(74.5, -16.4) - 360, ate: am(74.5, 6.6), ...LISO }, { de: am(74.5, 6.6), ate: am(74.5, 36), ...CAD(ALTO), escadaNaBorda: true, vomitorios: CB([am(76, 8.4), am(76, 29.6)]) },
  { de: am(74.5, 36), ate: am(66, 45), ...CAD(ALTO), escadaNaBorda: false, vomitorios: CB([am(70.4, 40.4)]) }, { de: am(66, 45), ate: am(66, 52), ...VAO }, { de: am(66, 52), ate: am(-58, 52), tipo: 'vazio' }, { de: am(-58, 52), ate: am(-58, 48), ...VAO },
  { de: am(-58, 48), ate: am(-70, 38), ...CAD(ALTO), escadaNaBorda: false, vomitorios: CB([am(-64, 43)]) }, { de: am(-70, 38), ate: am(-70, -44), ...CAD(ALTO), escadaNaBorda: false, vomitorios: CB([29.6, 8.2, -16, -37].map(v => am(-71, v))) },
  { de: am(-70, -44), ate: am(-59, -55), ...CAD(ALTO), escadaNaBorda: false, vomitorios: CB([am(-64.4, -49.6)]) }, { de: am(-59, -55), ate: am(63, -55), ...CAD(ALTO), escadaNaBorda: false, vomitorios: CB([-50.4, -29.4, -11.4, 16, 34.4, 56.4].map(u => am(u, -56))) }, { de: am(63, -55), ate: am(75.4, -48), ...CAD(ALTO), escadaNaBorda: false, vomitorios: CB([am(68.8, -49.6)]) }].map(t => t.tipo ? t : { ...t, normal: true, paredeAtras: true, corFachada: TIJ, parapeito: 1.6 });
/* a parede de fora: os pilares claros, a cinta e as janelas, lado a lado do octógono */
const LADOS = [[[88, -49], [88, 40.5]], [[88, 40.5], [66, 60.5]], [[-58, 61], [-81.5, 41.5]], [[-81.5, 41.5], [-81.5, -48.5]], [[-81.5, -48.5], [-64, -67.5]], [[-64, -67.5], [69, -67.5]], [[69, -67.5], [88, -49]]].map(S);
const PAREDE = LADOS.flatMap(([p, q]) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.round(L / 6), g = Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD, m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], s = Math.sign(m[0] * Math.sin(g * RAD) - m[1] * Math.cos(g * RAD)), at = (t, d) => ({ u: p[0] + (q[0] - p[0]) * t + s * Math.sin(g * RAD) * d, v: p[1] + (q[1] - p[1]) * t - s * Math.cos(g * RAD) * d, giro: g });
  return [{ ...at(0.5, 0.2), w: L, d: 0.4, h: 0.7, y: 6.6, cor: CONC }, { ...at(0.5, 0.2), w: L, d: 0.4, h: 0.6, y: 14, cor: '#e9e8e2' }, ...Array.from({ length: n }, (_, i) => [{ ...at(i / n, 0.3), w: 0.7, d: 0.7, h: 14, cor: CONC }, { ...at((i + 0.5) / n, 0.15), w: L / n * 0.62, d: 0.3, h: 1.3, y: 9.6, cor: '#3b3634' }, { ...at((i + 0.5) / n, 0.15), w: L / n * 0.5, d: 0.3, h: 3, cor: i % 4 === 1 ? '#2b2c30' : '#9c3f2a' }]).flat()]; });
const CH = (u0, u1, v0, v1, cor, y = 21.8) => ({ pontos: S([[u0, v0], [u1, v0], [u1, v1], [u0, v1]]), y, h: 0.3, cor, cobertura: true });
const TESOURA = Array.from({ length: 11 }, (_, i) => -56.6 + i * 12.2).map(x => ({ de: S([[x, 37.8]])[0], ate: S([[x, 38.8]])[0], esp: 0.35, cor: '#8d9296', cobertura: true, perfil: [[0, 20.9], [16, 19.2], [31, 19.2], [31, 0], [31.8, 0], [31.8, 21.6], [0, 21.6]] }));

export default {
  id: 'estadio-arena-joinville', nome: 'Arena Joinville', clubes: ['joinville'], norte: 356.5, vazado: 0.36, folga: 22,
  corEscada: '#d9d6cc', chao: { cor: '#9a958a' }, campo: { corMargem: '#3f8f4b' }, corMureta: '#e9e8e2', alambrado: false,
  aneis: [
    { dentro: R(NU, OV), fora: MEIO, h: [1.6, 7], fileiras: 13, trechos: DEB },
    { dentro: MEIO, fora: FIM, h: [7, 13], fileiras: 14, corredorFrente: 0.6, muretaAlt: 0.5, trechos: CIMA },
    /* O LANCE DE CIMA DA COBERTA, atrás da faixa das cabines */
    { dentro: R(80, 55.5), fora: R(80, 72), reto: true, h: [10.5, 16.4], fileiras: 14, corredorFrente: 3.9, trechos: [{ de: A(64.5, 55.5), ate: A(-59.5, 55.5), ...CAD((x, y, r) => r() < 0.45 ? VM : BR), escadasEm: [-46, -28, -10, 10, 28, 46].map(u => A(u, 55.5)), vomitorios: false, paredeAtras: true, corFachada: TIJ }, { de: A(-59.5, 55.5), ate: A(64.5, 55.5) + 360, tipo: 'vazio' }] }
  ],
  fachada: { cor: TIJ },
  telhados: [CH(-58, 66, 37.6, 54, TETO), CH(-58, 66, 54, 66, '#d9cfba'), CH(-58, 66, 66, 70.6, '#efe7d2'), ...[[-58, -23, 37.6, 46], [-40, -23, 46, 54], [-17, -4.4, 37.6, 46], [4.6, 37.6, 37.6, 46], [6, 42, 46, 54], [47.4, 66, 46, 54], [51, 57.4, 37.6, 46]].map(([a, b, c, d]) => CH(a, b, c, d, REMENDO, 22))],
  laminas: TESOURA,
  blocos: [
    ...PAREDE,
    /* a coberta: a faixa escura das cabines, a testeira, as caixas-d'água, a parede de trás e o prédio dos acessos */
    { u: 2.5, v: 56.8, w: 123, d: 3, h: 3.4, y: 7, cor: '#2c2f33' }, ...Array.from({ length: 16 }, (_, i) => ({ u: -55 + i * 7.7, v: 55.2, w: 0.4, d: 0.3, h: 3.4, y: 7, cor: '#d9d6cc' })), { u: 2.5, v: 41, w: 124, d: 0.3, h: 1, y: 21, cor: '#e9e8e2', cobertura: true }, ...[-15.4, 21].map(u => ({ u, v: 68.6, w: 8.2, d: 8, h: 4.4, y: 22, cor: '#8f8c84', cobertura: true })),
    { u: 2.5, v: 73.6, w: 124, d: 0.6, h: 19, cor: TIJ }, ...Array.from({ length: 17 }, (_, i) => ({ u: -58 + i * 7.6, v: 74, w: 0.8, d: 0.8, h: 19, cor: CONC })), { u: 1, v: 82, w: 53, d: 13, h: 12, cor: '#8f8c86' }, { u: 1, v: 88.6, w: 28, d: 1, h: 13, cor: CONC },
    /* os bancos de reserva */
    ...[-9, 14].flatMap(u => [{ u, v: 38.4, w: 9.4, d: 1.7, h: 0.2, y: 1.9, cor: '#c8463f' }, { u, v: 39.2, w: 9.4, d: 0.15, h: 1.9, cor: '#c8463f' }]),
    /* SUL: a galeria estreita e as três torres brancas; NORTE: a galeria comprida; LESTE: as duas rampas baixas */
    { u: -88.4, v: 0, w: 2, d: 82, h: 8, cor: CONC }, ...[[-91.4, 10], [-91.4, -10]].map(([u, v]) => ({ u, v, w: 5, d: 9.6, h: 15, cor: '#ecebe6' })), { u: -89.4, v: -41, w: 6, d: 4.4, h: 13, cor: '#ecebe6' }, { u: 95.6, v: 1, w: 13, d: 71, h: 5, cor: '#2b2c2f' },
    /* a frente da avenida (foto da rua, 2025): embaixo a galeria escura entre pilares vermelhos, em cima a testeira clara com o nome e a faixa de tijolo */
    { u: 95.8, v: 1, w: 14.6, d: 72, h: 3.4, y: 3.6, cor: '#cdc8bd' }, { u: 95.8, v: 1, w: 14, d: 72, h: 1.7, y: 7, cor: '#a4533f' }, { u: 103.2, v: 1, w: 0.2, d: 34, h: 2.6, y: 4, cor: '#cdc8bd', texto: 'ARENA JOINVILLE', textoFace: true, corTexto: '#1f1f21', textoAltura: 0.86, textoLargura: 0.96 }, ...[-23, 25].map(v => ({ u: 103.2, v, w: 0.2, d: 4.4, h: 2, y: 4.3, cor: '#a83a34' })),
    ...PAINEIS([102.7, -35], [102.7, 37], { n: 10, y: 0, h: 3.6, vao: 0.86, cor: '#a3322e', esp: 1 }), ...PAINEIS([102.2, -35], [102.2, 37], { n: 10, y: 0.4, h: 2.8, vao: 0.3, cores: ['#5d6468', '#3a3f43', '#4d5559'], esp: 0.3 }), ...PAINEIS([102.9, -35], [102.9, 37], { n: 7, y: 7, h: 2.6, vao: 0.93, cor: '#a9a295', esp: 0.8 }), { u: 90, v: 1, w: 3, d: 71, h: 6.4, cor: CONC }, ...[-37, 41].map(u => ({ u, v: -67.6, w: 24, d: 5.4, h: 3, cor: '#a39d92' })),
    ...[[-27, -68], [31, -68], [-60, 76], [62, 76]].flatMap(([u, v]) => TORRE(u, v, { h: 36, base: 1.6, topo: 1.3, painel: [6, 4.4], cores: ['#aeb3b4', '#bcc1c1'] }))
  ],
  vista: [-30, 9, 34, 10, 6, -50, 74],
  entorno: [
    { tipo: 'predio', u: -26, v: 122, w: 84, d: 32, h: 9, cor: '#b9bdbf', cor2: '#d5d1c6' }, { tipo: 'predio', u: -8, v: 98, w: 178, d: 14, h: 7, cor: '#bdb3a0', cor2: '#d5d1c6' }, { tipo: 'predio', u: 40, v: 120, w: 86, d: 26, h: 7, cor: '#b3a996', cor2: '#d5d1c6' },
    { tipo: 'ruas', cor: '#77726d', lista: [[15, [[118, -220], [118, 220]]], [10, [[118, -98], [220, -96]]]] }, { tipo: 'arvores', u: 103, v: -40, w: 6, d: 120, n: 14 }, { tipo: 'arvores', pts: [[89, 56, 8], [84, 50, 6], [74, 78, 4], [104, 60, 5], [104, 88, 5]] },
    { tipo: 'piso', pts: [[-70, -74], [92, -74], [100, -180], [-30, -180], [-40, -100], [-90, -40]], padrao: 'liso', cor: '#b3a48c' }, { tipo: 'estacionamento', u: 0, v: -84, w: 90, d: 8, cheio: 0.25, cor: '#b3a48c' }, { tipo: 'grama', u: -66, v: -100, w: 24, d: 34, cor: '#7d8f55' },
    { tipo: 'piso', pts: [[-94, 90], [-180, 110], [-180, 34], [-94, 20]], padrao: 'liso', cor: '#ab9a80' }, { tipo: 'arvores', u: -132, v: -66, w: 34, d: 90, n: 44 }, { tipo: 'piso', pts: [[-190, -30], [-150, -60], [-100, -150], [-90, -200], [-190, -200]], padrao: 'liso', cor: '#3b474d' }, { tipo: 'predio', u: -112, v: -4, w: 9, d: 10, h: 4, cor: '#dcd9cf' },
    { tipo: 'casas', u: 152, v: 40, nu: 3, nv: 8, passo: 16 }, { tipo: 'predios', lista: [[140, -36, 12, 16, 0, 14], [156, -36, 12, 16, 0, 14], [172, -36, 12, 16, 0, 14], [136, -130, 18, 40, 0, 16], [162, -130, 18, 40, 0, 16]] }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, o pátio de terra do leste; a casa 2, o acesso do oeste, pelo canto de
     cima à direita; a visitante, a galeria do norte, na avenida. Pra sessão dos arredores */
  entradas: { rumo: 356.5, centro: [-26.316845, -48.833506], meioDoCampo: [1.5, -3.5], pontos: [{ k: 'entrada', de: 'joinville', u: 0, v: -76 }, { k: 'entrada', de: 'joinville', u: 78, v: 74 }, { k: 'entrada', de: 'visitante', u: 106, v: 4 }] },
  jogo: { mandante1: [166, 194], mandante2: [252, 288], mandante3: [72, 108], visitante: [10, 28], tunelMandante: 180, tunelVisitante: 20, folgaPM: 5,
          fracao: { mandante1: 0.45, mandante2: 0.45, mandante3: 0.2, visitante1: 0.6, visitante2: 0.6, visitante3: 0.6 },
          torcidas: { uniao_tricolor: 'mandante1' } }
};
