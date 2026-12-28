/* SERRINHA (Estádio Hailé Pinheiro — Goiás, Goiânia) — nova, 25/12/2026. O dono: "cada um dos times de Goiânia tem seu estádio agora".
   Medida no satélite de perto (8 px/m, nítido) e em fotos de imprensa: uma de drone, por cima da sede, e quatro de dentro. O campo,
   pelas linhas do gramado, corre a 177,8 graus e o meio dele cai em (3,2; 3,3) do contorno do mapa. No quadro o LESTE (as cadeiras)
   fica em cima, o SUL (o tobogã) à direita, a sede do clube à esquerda.
   · EM CIMA, AS CADEIRAS em dois andares, salpicadas de três verdes: o de baixo, corrido; o de cima, com a viga branca na frente e as
     bocas, dobra a quina da direita em 45 graus e acaba virado pro tobogã. A cobertura de treliça, em 16 pilares, tem as placas
     solares em cima (o satélite; a foto de drone é de antes delas) e a passarela dos refletores na beira;
   · À DIREITA, O TOBOGÃ: um lance só de concreto verde, de 27 por 78 m, com quatro escadas, a grade deitada no meio, duas bocas e o
     muro branco com o letreiro;
   · EMBAIXO, a geral verde, baixinha, com as escadas brancas; no meio dela o prédio da tribuna e das cabines, e a tenda;
   · À ESQUERDA não há degrau: o muro, os painéis pretos, o telão e, atrás, a SEDE de laje creme e testeira verde.
   ESTIMADO: as alturas (da perspectiva das fotos), o prédio da tribuna de frente e a parede de fora do leste, que nenhuma foto mostra. */
import { MURO as MURAR } from '../fachada.mjs';
import { PATIO } from '../medir.mjs';
const RAD = Math.PI / 180, A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360, R = (a, b) => ({ a, b, r: 0.5 });
const S = (u, v) => { const x = u - 3.2, y = v - 3.3; return [x - y * 0.0157, y + x * 0.0157]; }, SS = l => l.map(([u, v]) => S(u, v));
const V1 = '#35c06c', V2 = '#1f9460', V3 = '#2f6b55', VT = '#1f9468', VT2 = '#1b8a60', VG = '#5aa583', VG2 = '#509a78', VERDE = '#2b7a52', BR = '#ecebe6', BR2 = '#dcdad3', CONC = '#b3aea3', AMB = '#c9bd62';
const LV = 41, LF = 49, UV = 47.6, UF = 59.6, E0 = -58, E1 = 59.4, E2 = 62.8, TU = 61.9, TF = 89, TV0 = -40.6, TV1 = 37.4, GV = -44.3, GF = -53.6, G0 = -67, G1 = 66.8, M0 = -70;
const TERRENO = PATIO([[A(TU, TV0) - 360, A(TU, TV1), 'u', TU], [A(E1, LV), A(E0, LV), 'v', LV], [A(G0, GV), A(G1, GV), 'v', GV]], [M0, 64, GV, 43.4]);
/* as cadeiras: três verdes salpicados, em pedaços de duas ou três */
const sorteio = (x, y, rnd) => { const r = rnd(); return r < 0.4 ? V1 : r < 0.75 ? V2 : V3; };
const CAD = { cor: V2, cor2: V1, pinta: sorteio, celula: 0.62, passoFileira: 0.84, corredor: 0, larguraEscada: 0.9, corEscada: '#8f8f86', corEspelhoEscada: '#7b7b73', corDegrau: '#8b8a82', vomitorios: false, corFachada: BR, corLado: BR };
const DIVB = [E1, 45, 29, 13, -3, -19, -35, -48, E0];
const BAIXO = DIVB.slice(0, -1).map((u, i) => ({ ...CAD, de: A(u, LV), ate: A(DIVB[i + 1], LV), reto: true, dentro: R(80, LV), fora: R(80, LF), h: [2, 5.4], escadaNaBorda: i > 0, corredorFrente: 0.9, corMureta: VERDE, parapeito: 0.3 }));
const DIVC = [E2, 52, 44, 28, 20, 4, -4, -20, -28, -44, -50, E0], BOCAS = { 1: 1, 3: 1, 5: 1, 7: 1, 9: 1 };
const CIMA = DIVC.slice(0, -1).map((u, i) => ({ ...CAD, de: A(u, UV), ate: A(DIVC[i + 1], UV), reto: true, dentro: R(80, UV), fora: R(80, UF), h: [7.6, 12.4], escadaNaBorda: i > 0, corredorFrente: 0.9, corMureta: BR, parapeito: 1.6, ...(BOCAS[i] ? { vomitorios: { em: [0.5], f: 0.3, larg: 2.6, fundo: 2.4, cor: '#2c2f2d', corParapeito: '#c9c7be' } } : {}) }));
/* o tobogã */
const DIVT = [TV0, -30.3, -16.6, -12, 9.5, 14.8, 28, TV1];
const TOBOGA = DIVT.slice(0, -1).map((v, i) => ({ de: A(TU, v) - (v < 0 ? 360 : 0), ate: A(TU, DIVT[i + 1]) - (DIVT[i + 1] < 0 ? 360 : 0), reto: true, dentro: R(TU, 80), fora: R(TF, 80), h: [2.2, 11], cor: VT, cor2: VT2, padrao: 'mosaico', mistura: 0.18, semCadeiras: true, espelhoPintado: true, passoFileira: 0.72, corredor: 0,
  escadaNaBorda: [1, 3, 4, 6].includes(i), larguraEscada: 1.7, corEscada: '#54a886', corEspelhoEscada: '#46967a', corredorFrente: 1, corMureta: VERDE, corFachada: BR, corLado: BR, parapeito: 2.6,
  vomitorios: i === 2 || i === 4 ? { em: [0.5], f: 0.45, larg: 2.8, fundo: 3.2, cor: '#33302a', corParapeito: BR } : false }));
/* a geral de baixo, em cinco pedaços de escada branca; debaixo do prédio, vazio */
const DIVG = [G0, -51.6, -30.2, -11.2, 22.4, 33.6, 54.4, G1];
const GERAL = DIVG.slice(0, -1).map((u, i) => i === 3 ? { de: A(u, GV), ate: A(DIVG[4], GV), tipo: 'passagem', reto: true, dentro: R(80, -GV), fora: R(80, -GV + 1), cor: '#6fae92' } : { de: A(u, GV), ate: A(DIVG[i + 1], GV), reto: true, dentro: R(80, -GV), fora: R(80, -GF), h: [1, 4.4], cor: VG, cor2: VG2, padrao: 'mosaico', mistura: 0.3, semCadeiras: true, espelhoPintado: true, passoFileira: 1, corredor: 0, escadaNaBorda: i > 0 && i !== 4, larguraEscada: 1.6, corEscada: BR, corEspelhoEscada: BR2, vomitorios: false, corredorFrente: 1.4, corMureta: VERDE, corFachada: BR, corLado: VG2, parapeito: 1.4 });

/* A COBERTURA: 16 pilares no alto do lance de cima, a treliça em balanço que sobe pro campo, a telha branca e as placas solares */
const CU0 = -57.6, CU1 = 62.6, CV0 = 45.6, CV1 = 59.8, HP = 17.4, alt = v => HP + 1.5 * (CV1 - v) / (CV1 - CV0), PIL = Array.from({ length: 16 }, (_, i) => CU0 + 0.8 + (CU1 - CU0 - 1.6) * i / 15);
const PLACAS = [[-57, -50.9], [-49.5, -35.7], [-33.6, -10.7], [-8.9, 14.4], [15.3, 38.4], [38.9, 61.8]];
const MAO = u => ({ de: [u, 58.4], ate: [u, 45.9], esp: 0.35, cor: '#6d7370', perfil: [[0, HP - 2.6], [0.4, HP - 2.6], [5, HP - 0.35], [12.4, HP + 0.9], [12.4, HP + 1.25], [0, HP - 0.1]] });
/* a quina do lance de cima: o pano a 45 graus e o que olha pro tobogã, degrau por degrau */
const QUINA = (() => { const F = [[E2, UV], [66.8, 43], [66.8, 40.6]], B = [[E2 + 1.6, UF], [76.6, 47.4], [76.6, 40.6]], n = 13, out = [], mix = (p, q, f) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f];
  for (let k = 0; k < n; k++) { const y = 7.6 + 4.8 * (k + 0.5) / n; for (let j = 0; j < 2; j++) { const a = mix(F[j], B[j], k / n), b = mix(F[j + 1], B[j + 1], k / n), c = mix(F[j + 1], B[j + 1], (k + 1) / n), d = mix(F[j], B[j], (k + 1) / n); out.push({ pontos: [a, b, c, d], y: y - 0.5, h: 0.5, cor: '#8b8a82', cobertura: false });
    /* (as cadeiras: pedaços da largura de um metro, nos três verdes) */
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(L / 1.1)); for (let i = 0; i < m; i++) { const p = mix(mix(a, d, 0.45), mix(b, c, 0.45), (i + 0.08) / m), q = mix(mix(a, d, 0.45), mix(b, c, 0.45), (i + 0.92) / m), r = mix(d, c, (i + 0.92) / m), s = mix(d, c, (i + 0.08) / m); out.push({ pontos: [p, q, r, s], y, h: 0.42, cor: [V1, V2, V3, V1, V2][(i * 7 + k * 5 + j * 3 + (i * k) % 4) % 5], cobertura: false }); } } }
  return out; })();
const muroDe = (p, q, y, h, cor, d = 0.35) => ({ u: (p[0] + q[0]) / 2, v: (p[1] + q[1]) / 2, w: Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.2, d, h, y, giro: Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD, cor });
const banco = (u, w) => [{ u, v: -42.3, w, d: 2, h: 0.2, y: 2, cor: '#2fa07c' }, { u, v: -43.2, w, d: 0.15, h: 2.1, cor: '#35ab86' }];
const SEDE = (pts, h, cor) => ({ pontos: SS(pts), y: 0, h, cor, cobertura: false });
const casa = (u0, u1, v0, v1) => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

export default {
  id: 'estadio-serrinha', nome: 'Serrinha', clubes: ['goias'], norte: 177.8, centro: [-16.7111791, -49.2612355], vazado: 0.34, folga: 18,
  chao: { cor: '#8f9a90' },
  campo: { corMargem: '#4b8a55' },
  corMureta: VERDE, corPiso: '#6fae92', muro: { cor: BR }, alambrado: { h: 2, cor: '#2f7a55', corTela: '#8fb8a4', opacidade: 0.2, corBase: '#2f7a55', limiar: 1 },
  aneis: [
    { dentro: { forma: 'raios', a: 60.4, b: 40, raios: Array.from({ length: 720 }, (_, i) => { const g = i * Math.PI / 360, c = Math.cos(g), s = Math.sin(g); return Math.round(Math.min(c > 1e-9 ? 60.4 / c : c < -1e-9 ? -65.4 / c : 1e9, s > 1e-9 ? 39.6 / s : s < -1e-9 ? -41 / s : 1e9) * 100) / 100; }) }, fora: TERRENO, trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: '#6fae92' }] },
    { dentro: R(80, UV), fora: R(80, UF), h: [2, 5.4], trechos: [
      ...TOBOGA, { de: A(TU, TV1), ate: A(E1, LV), tipo: 'vazio' }, ...BAIXO, { de: A(E0, LV), ate: A(G0, GV), tipo: 'vazio' }, ...GERAL, { de: A(G1, GV), ate: A(TU, TV0), tipo: 'vazio' }] },
    { dentro: R(80, UV), fora: R(80, UF), h: [7.6, 12.4], frenteDe: 6.4, muretaAlt: 0.9, fundoLaje: { esp: 0.8, cor: '#c9c6bc' }, trechos: [{ de: A(E0, UV) - 360, ate: A(E2, UV), tipo: 'vazio' }, ...CIMA] }
  ],
  fachada: { cor: BR },
  laminas: [...PIL.map(MAO),
    /* os pórticos do lance de cima: a perna da frente, a de trás e a viga inclinada */
    ...PIL.map(u => ({ de: [u, UV + 1.5], ate: [u, UF], esp: 0.5, cor: '#c2beb3', perfil: [[0, 0], [0.8, 0], [0.8, 6.2], [9.6, 10], [9.6, 0], [10.4, 0], [10.4, 11.4], [-1.2, 6.8], [-1.2, 6.2], [0, 6.2]] })),
    /* a empena branca dos dois lados do tobogã e a da ponta dos dois andares */
    ...[TV0 - 0.2, TV1 + 0.2].map(v => ({ de: [TU, v], ate: [TF, v], esp: 0.45, cor: BR, perfil: [[0, 0], [27, 0], [27, 13.6], [26, 13.6], [0, 3.4]] })), { de: [E0 - 0.2, UV], ate: [E0 - 0.2, UF], esp: 0.4, cor: BR, perfil: [[-0.4, 6.4], [0.6, 6.4], [12, 11.2], [12, 14], [11, 14], [-0.4, 8.7]] }, ...[E0 - 0.2, E1 + 0.2].map(u => ({ de: [u, LV], ate: [u, LF], esp: 0.35, cor: BR, perfil: [[0, 0], [8, 0], [8, 6.2], [0, 3]] }))],
  telhados: [
    { pontos: [[CU0, CV0], [CU1, CV0], [CU1, CV1], [CU0, CV1]], y: HP, h: 0.3, cor: '#e6e7e4', inclina: { de: [0, CV1], ate: [0, CV0], dh: 1.5 } }, { pontos: [[CU0 + 0.2, CV0 + 0.2], [CU1 - 0.2, CV0 + 0.2], [CU1 - 0.2, CV1 - 0.2], [CU0 + 0.2, CV1 - 0.2]], y: HP - 0.1, h: 0.06, cor: '#56625c', sombra: false, inclina: { de: [0, CV1], ate: [0, CV0], dh: 1.5 } },
    ...PLACAS.map(([a, b]) => ({ pontos: [[a, 48.2], [b, 48.2], [b, 59], [a, 59]], y: HP + 0.45, h: 0.1, cor: '#3f4a63', inclina: { de: [0, CV1], ate: [0, CV0], dh: 1.5 } })), ...PLACAS.flatMap(([a, b]) => [50.9, 53.6, 56.3].map(v => ({ pontos: [[a, v - 0.06], [b, v - 0.06], [b, v + 0.06], [a, v + 0.06]], y: HP + 0.6, h: 0.06, cor: '#aab4c4', sombra: false, inclina: { de: [0, CV1], ate: [0, CV0], dh: 1.5 } }))),
    ...QUINA,
    /* a tenda branca da entrada, atrás da quina; o prédio da tribuna e o vizinho; as casas da ponta */
    { pontos: SS([[68.4, 62], [77.4, 62.2], [92, 47.6], [79.4, 47.6]]), y: 5.4, h: 0.4, cor: '#f0f1f0', cobertura: false }, SEDE(casa(-8, 25.4, -54.6, -47.4), 7.2, '#7d858b'), { pontos: SS(casa(-8, 25.4, -54.6, -42.8)), y: 7.9, h: 0.3, cor: '#7d858b', cobertura: true }, SEDE(casa(59.4, 71.8, -61.8, -52), 5.2, '#dfe2e4'),
    /* a sede do clube: a laje creme em panos, os vizinhos brancos */
    SEDE([[-93.4, 28], [-75.4, 28], [-75.4, -18.6], [-94.2, -18.6]], 6.4, '#d9d2c1'), SEDE([[-97.6, 27.6], [-93.4, 27.6], [-94.2, -18.6], [-88.6, -18.6], [-88.6, -22.6], [-98.8, -22.6]], 5, '#d2cab8'), SEDE([[-75.4, 27.6], [-68.4, 27.6], [-69.4, -33.6], [-76.4, -33.6], [-76.4, -27.4], [-88.6, -27.4], [-88.6, -18.6], [-75.4, -18.6]], 5.2, '#cfc6b2'), SEDE([[-97, 64.4], [-83.8, 64.4], [-84.2, 36.6], [-97.6, 36.6]], 7, '#ecebe6'), SEDE([[-81.6, 42.4], [-65.6, 42.4], [-65.6, 28.4], [-81.6, 28.4]], 5, '#e4e6e8'), SEDE(casa(-104, -94.4, -49.6, -43.2), 4, '#eceae6'), SEDE(casa(-79.4, -64, -49.8, -45), 3.6, '#b9b3a6')
  ],
  blocos: [
    /* A RUA (fotos da rua, 07 e 08/2024): o clube inteiro é cercado pelo muro verde de pilaretes, de uns 2,8 m, com os portões numerados; na avenida, a entrada da visitante, de portão de
       grade verde, com a testeira e a bilheteria */
    ...MURAR([[95.6, -70], [96.4, 34]], 2.8, [[2.8, '#2d6a44']], { pilar: [6, '#275c3b'], portoes: [[95.8, -47, 5, '#1d4a2f', 2.8], [96, -10, 4, '#d9dedb', 2.6]] }), ...MURAR([[-110, -27], [-110, -78]], 2.8, [[2.8, '#2f7048']], { pilar: [6, '#275c3b'], portoes: [[-110, -43, 6.4, '#3f9a4c', 3.4], [-110, -34, 5, '#1f5a38', 2.7]] }),
    { u: -109.6, v: -47, w: 1.4, d: 17, h: 1.4, y: 3.5, cor: '#1f7a4c', casco: false, arredores: false }, { u: -110.4, v: -43, w: 0.2, d: 8, h: 1.1, y: 3.65, giro: 180, cor: '#1f7a4c', texto: 'ENTRADA|VISITANTES', textoFace: true, corTexto: '#f3f5f1', textoAltura: 0.4, textoLargura: 0.8, casco: false, arredores: false }, { u: -110.4, v: -51, w: 0.2, d: 6, h: 1, y: 3.7, giro: 180, cor: '#1f7a4c', texto: 'BILHETERIA', textoFace: true, corTexto: '#f3f5f1', textoAltura: 0.7, textoLargura: 0.86, casco: false, arredores: false }, ...[-49.4, -52.4].map(v => ({ u: -110.3, v, w: 0.3, d: 1.1, h: 1, y: 1.3, cor: '#26302b', casco: false, arredores: false })),
    /* a cobertura: os pilares, a testeira, a passarela e os refletores */
    ...PIL.map(u => ({ u, v: 58.6, w: 0.6, d: 0.6, h: HP - 11.2, y: 11.2, cor: '#c9c6bd', cobertura: true })), { u: (CU0 + CU1) / 2, v: CV0, w: CU1 - CU0, d: 0.3, h: 0.7, y: HP + 1.1, cor: '#eceded', cobertura: true }, ...[0.9, 1.7].map(k => ({ u: (CU0 + CU1) / 2, v: CV0 + 0.4, w: CU1 - CU0, d: 0.1, h: 0.1, y: HP + 1.6 + k, cor: '#d5d8d6', cobertura: true })), ...Array.from({ length: 40 }, (_, i) => ({ u: CU0 + 1.6 + i * 3, v: CV0 + 0.3, w: 1.1, d: 0.4, h: 0.8, y: HP + 2, cor: '#f1f1ea', cobertura: true })),
    /* a faixa pendurada na testeira */
    { u: 8, v: CV0 - 0.25, w: 0.15, d: 36, h: 1.5, y: HP + 0.5, giro: -90, cor: '#f0f2ef', texto: 'O MAIOR DO CENTRO-OESTE', textoFace: true, corTexto: '#1f6b47', textoAltura: 0.6, textoLargura: 0.66, cobertura: true },
    /* o andar das salas, entre os dois lances, e a parede de trás */
    { u: 1, v: LF + 1.6, w: 112, d: 0.3, h: 6.4, y: 0, cor: '#5b6460' }, ...Array.from({ length: 14 }, (_, i) => ({ u: -51 + i * 8, v: LF + 1.4, w: 4.6, d: 0.2, h: 1.3, y: 4.7, cor: i % 3 === 1 ? '#3b4340' : '#d6d4cb' })), { u: (E0 + E2) / 2, v: UF + 0.3, w: E2 - E0, d: 0.35, h: 6.6, y: 7.6, cor: BR }, ...Array.from({ length: 15 }, (_, i) => ({ u: (PIL[i] + PIL[i + 1]) / 2, v: UF + 0.4, w: 6, d: 0.3, h: 3.2, y: 0, cor: i % 4 === 2 ? VERDE : '#d9d6cd' })),
    /* a quina: a viga branca da frente, o muro do alto e os pilares */
    muroDe([E2, UV], [66.8, 43], 6.4, 1.5, BR), muroDe([66.8, 43], [66.8, 40.6], 6.4, 1.5, BR), muroDe([E2 + 1.6, UF], [76.6, 47.4], 7, 7, BR), muroDe([76.6, 47.4], [76.6, 40.6], 7, 7, BR), muroDe([66.8, 40.5], [76.6, 40.5], 6.4, 2.4, BR), ...[[66, 46], [68, 41.6], [75.4, 41.6], [75.4, 47], [70, 53]].map(([u, v]) => ({ u, v, w: 0.7, d: 0.7, h: 7, cor: '#c2beb3' })),
    ...[[79, 60.6], [85, 55], [80.6, 48.6], [90, 48.4]].map(([u, v]) => ({ u: S(u, v)[0], v: S(u, v)[1], w: 0.3, d: 0.3, h: 5.4, cor: '#c9ccca' })),
    /* o tobogã: o letreiro do muro branco, a grade deitada do meio e os corrimãos das escadas */
    { u: TF - 1, v: -2, w: 0.2, d: 40, h: 1.5, y: 12, giro: 180, cor: BR, texto: 'NOSSA GARRA  NOSSA GENTE', textoFace: true, corTexto: '#1f6a4a', textoAltura: 0.8, textoLargura: 0.96 },
    ...Array.from({ length: 39 }, (_, i) => TV0 + 1 + i * 2).filter(v => Math.min(...[-30.3, -12, 9.5, 28].map(x => Math.abs(v - x))) > 1.4 && Math.abs(v - 12.3) > 2 && Math.abs(v + 14.4) > 2).map(v => ({ u: 73.8, v, w: 0.08, d: 1.9, h: 1, y: 6.1, cor: '#7fbfa2' })),
    ...[-30.3, -12, 9.5, 28].flatMap(v => [-1, 1].flatMap(s => [[62.8, 72.6], [74.6, 88]].map(([a, b]) => { const y0 = 2.2 + 8.8 * (a - TU) / 27.1, y1 = 2.2 + 8.8 * (b - TU) / 27.1; return { u: (a + b) / 2, v: v + s * 0.9, w: b - a, d: 0.08, h: 0.1, y: y0 + 1, sobe: y1 - y0, cor: AMB }; }))),
    /* os portões da frente do tobogã */
    ...[-30.3, -12, 9.5, 28].map(v => ({ u: TU - 0.3, v, w: 1, d: 1.6, h: 2.2, y: 0, cor: '#24523b' })),
    /* A TRIBUNA (pelas fotos da lista, 26/12/2026): a mureta branca, quatro fileiras de cadeira verde, a parede branca, a sacada com a faixa,
       as salas de vidro e a testeira verde com o nome; em cima, a plataforma da TV; do lado, a torre branca da escada */
    ...(() => { const a = -11.2, b = 22.4, u = (a + b) / 2, w = b - a, x = (v, h, y, cor, mais) => ({ u, v, w, d: 0.4, h, y, cor, ...mais }), l = (v, y, h, texto, cor, tinta) => ({ u, v, w: 0.15, d: w, h, y, giro: 90, cor, texto, textoFace: true, corTexto: tinta, textoAltura: 0.66, textoLargura: 0.6 });
      return [x(-45.2, 1.1, 0.1, VERDE), x(-45.2, 0.9, 1.2, BR), ...[0, 1, 2, 3].flatMap(k => [{ u, v: -46 - k * 0.9, w, d: 0.92, h: 1.2 + k * 0.5, cor: '#7f857f' }, ...Array.from({ length: 28 }, (_, i) => ({ u: a + 0.9 + i * 1.18, v: -46.1 - k * 0.9, w: 0.95, d: 0.45, h: 0.75, y: 1.2 + k * 0.5, cor: [V1, V2, V1, V3, '#7fdca3'][(i * 3 + k * 5) % 5] }))]), x(-49.7, 1.6, 3, BR),
        { u, v: -48.4, w, d: 2.6, h: 0.35, y: 4.5, cor: '#c9ccc6' }, l(-47, 4.5, 1.1, 'CONTRA TUDO  CONTRA TODOS', '#e9ebe7', '#22312a'), x(-49.6, 1.7, 5.6, '#33403c'), ...Array.from({ length: 9 }, (_, i) => ({ u: a + 0.3 + (w - 0.6) * i / 8, v: -49.3, w: 0.5, d: 0.6, h: 1.8, y: 5.5, cor: BR })), ...Array.from({ length: 9 }, (_, i) => ({ u: a + 0.4 + (w - 0.8) * i / 8, v: -47, w: 0.2, d: 0.2, h: 2.4, y: 5.4, cor: '#2f7a55', cobertura: true })), l(-46.2, 7.1, 1.1, 'ESTÁDIO HAILÉ PINHEIRO', '#256b48', '#f1f3ef'),
        { u: a - 1.4, v: -48, w: 2.4, d: 5, h: 9.2, cor: BR }, { u: 1, v: -48, w: 6, d: 3, h: 0.25, y: 8.4, cor: VERDE, cobertura: true }, ...[-1.8, 3.8].flatMap(q => [-49.3, -46.7].map(v => ({ u: q, v, w: 0.15, d: 0.15, h: 2.6, y: 8.4, cor: VERDE, cobertura: true }))), { u: 1, v: -48, w: 6.4, d: 3.4, h: 0.2, y: 11, cor: '#dfe3e0', cobertura: true }]; })(),
    /* a tenda creme de quatro águas, os bancos de reserva */
    /* (a tenda larga do outro lado da tribuna, sobre o canto da geral) */
    ...[0, 1, 2].map(k => ({ u: 28, v: -50.4, w: 10.6 - k * 3, d: 6.6 - k * 2, h: 0.6, y: 5.6 + k * 0.6, cor: k ? '#e4e0d6' : '#d6d2c7' })), ...[23.4, 32.6].flatMap(u => [-53, -47.6].map(v => ({ u, v, w: 0.2, d: 0.2, h: 5.6, cor: '#c9c6bd' }))),
    ...[0, 1, 2].map(k => ({ u: -15.2, v: -50, w: 6.4 - k * 2, d: 6.4 - k * 2, h: 0.7, y: 6 + k * 0.7, cor: k ? '#e9dcc4' : '#dccfb6' })), ...[-18, -12.4].flatMap(u => [-52.8, -47.2].map(v => ({ u, v, w: 0.2, d: 0.2, h: 6, cor: '#c9c6bd' }))), ...banco(-24.4, 13), ...banco(28, 12.4), ...banco(8.8, 4.4),
    /* À ESQUERDA: o muro branco, os painéis pretos, o telão de costas treliçadas */
    { u: M0 + 0.3, v: 2, w: 0.4, d: 78, h: 3, cor: BR }, { u: -66.4, v: -21, w: 0.4, d: 28, h: 2.6, y: 0.4, cor: '#22252a' }, { u: -66.4, v: 27.6, w: 0.4, d: 15, h: 2.6, y: 0.4, cor: '#22252a' }, { u: -67.2, v: 3.6, w: 1.4, d: 18.8, h: 10, y: 4.2, cor: '#1f6b47' }, { u: -66.4, v: 3.6, w: 0.2, d: 15.4, h: 7.6, y: 5.5, cor: '#e6f1ea' }, { u: -66.25, v: 3.6, w: 0.1, d: 9, h: 2, y: 8.4, cor: '#cfe6d8' },
    /* a sala de vidro debaixo do telão, com o nome */
    { u: -67, v: 4.6, w: 2.6, d: 21.6, h: 3.2, cor: '#5f7d72' }, ...[-6, -1.4, 3.2, 7.8, 12.4].map(v => ({ u: -65.6, v, w: 0.2, d: 0.35, h: 3.2, cor: '#d9ddd9' })), { u: -65.7, v: 4.6, w: 0.5, d: 22, h: 1.2, y: 3.1, giro: 0, cor: '#39443f', texto: 'ESTÁDIO HAILÉ PINHEIRO', textoFace: true, corTexto: '#e9ece8', textoAltura: 0.62, textoLargura: 0.66 }, { u: -67.4, v: -8.4, w: 3, d: 4.4, h: 4.8, cor: '#d9d8d0' }, ...[-1.6, 8.8].flatMap(v => [0, 90].map(q => ({ u: -68.6, v, w: 2, d: 2, h: 12.6, giro: q, xis: { n: 6, colunas: 1, esp: 0.2 }, cor: '#3a3d42' }))),
    /* a sede: a testeira verde com o nome e as colunas, do lado da avenida */
    ...(() => { const [x, y] = S(-98.8, 2.4); return [{ u: x - 1.4, v: y, w: 3.4, d: 51, h: 1.5, y: 4.4, giro: 0, cor: '#17755a' }, { u: x - 3.3, v: y, w: 0.2, d: 34, h: 1.1, y: 4.6, giro: 180, cor: '#17755a', texto: 'GOIÁS ESPORTE CLUBE', textoFace: true, corTexto: '#f3f4f1', textoAltura: 0.84, textoLargura: 0.9 }, ...Array.from({ length: 9 }, (_, i) => ({ u: x - 2.8, v: y - 24 + i * 6, w: 0.4, d: 0.4, h: 4.4, cor: '#e9e8e2' })), { u: x - 0.2, v: y, w: 0.2, d: 46, h: 2.6, y: 0.7, cor: '#33443f' }]; })(),
    /* a caixa d'água e as torres de luz de trás da geral */
    ...[[-87.6, -54.6]].map(([u, v]) => ({ u, v, w: 2, d: 2, h: 11, redondo: true, cor: '#eceae4' })), ...[[-27, -58.4], [28, -58.6]].flatMap(([u, v]) => [{ u, v, w: 0.7, d: 0.7, h: 24, redondo: true, cor: '#c5c9c8' }, { u, v: v + 0.4, w: 5, d: 0.5, h: 3.6, y: 22.6, cor: '#8f9698' }])
  ],
  vista: [-50, 2.2, -28, 18, 6, 46, 66],
  entorno: [
    { tipo: 'ruas', cor: '#6f747c', lista: [[11, [[-190, 80], [190, 80]]], [22, [[-128, -190], [-126, 190]]], [12, [[104, -190], [108, 80], [116, 190]]]] },
    { tipo: 'grama', u: -47, v: -92, w: 80, d: 66, cor: '#6f9560' }, { tipo: 'grama', u: 28, v: -92, w: 52, d: 66, cor: '#6f9560' }, { tipo: 'piso', pts: [[M0, 40], [M0, 66], [-98, 66], [-98, 36]], padrao: 'liso', cor: '#8c98a3' }, { tipo: 'piso', pts: [[56, -58], [92, -58], [92, -118], [56, -118]], padrao: 'liso', cor: '#7fae98' }, { tipo: 'piso', pts: [[-56, 64], [62, 64], [62, 61], [-56, 61]], padrao: 'liso', cor: '#b5764a' }, { tipo: 'quadra', u: -103, v: -70, w: 16, d: 26, cor: '#d3a56c' },
    { tipo: 'estacionamento', u: -80, v: 54, w: 22, d: 12, cheio: 0.3, cor: '#8c98a3' },
    { tipo: 'predios', lista: [[-92, 106, 34, 30, 0, 44], [-38, 102, 24, 20, 0, 52], [8, 104, 12, 26, 0, 34], [30, 104, 20, 24, 0, 56], [56, 104, 20, 24, 0, 48], [84, 104, 20, 24, 0, 60], [142, 60, 40, 16, 0, 40], [140, 26, 30, 26, 0, 62], [146, -28, 34, 14, 0, 12], [142, -76, 26, 24, 0, 54], [144, -122, 26, 24, 0, 46], [-160, 26, 34, 60, 0, 14], [-160, -10, 40, 30, 0, 9]] },
    { tipo: 'arvores', pts: [[4, 72, 5], [22, 72, 5], [44, 74, 6], [74, 73, 5], [-44, 73, 5], [-60, 70, 6], [-100, 72, 6], [98, 38, 6], [98, 20, 6], [98, -14, 6], [98, -40, 5], [100, -74, 7], [-73, -118, 9], [-24, -122, 6], [-8, -122, 6], [58, -96, 6], [76, -100, 8]] }, { tipo: 'palmeiras', h: 8, pts: [[-127, 60], [-127, 30], [-127, 10], [-127, -20], [-127, -50], [-127, -80]] }
  ],
  arredoresPadrao: {},
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha, pelos portões que a imprensa lista): a casa 1, a do tobogã, na rua do sul;
     a casa 2, a das cadeiras, na quina da tenda branca; a visitante, na ponta da geral, pela avenida */
  entradas: { rumo: 177.8, centro: [-16.7111791, -49.2612355], pontos: [{ k: 'entrada', de: 'goias', u: 92, v: -47 }, { k: 'entrada', de: 'goias', u: 84, v: 52 }, { k: 'entrada', de: 'visitante', u: -104, v: -43 }] },
  jogo: { mandante1: [A(TU, -11) - 360, A(TU, 27)], mandante2: [A(28, LV), A(-2, LV)], mandante3: [A(-4, LV), A(-34, LV)], visitante: [A(-65, GV), A(-31, GV)], tunelMandante: 0, tunelVisitante: A(-48, GV), folgaPM: 4,
          fracao: { mandante1: 0.45, mandante2: 0.6, mandante3: 0.6, visitante1: 0.6, visitante2: 0.6, visitante3: 0.6 } }
};
