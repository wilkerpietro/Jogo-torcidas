/* VILA CAPANEMA (Durival Britto e Silva — Paraná Clube, Curitiba) — refeita em 26/12/2026 pelo satélite de perto (8 px/m), por duas imagens de
   arquivo sem o piso de evento que cobre metade do gramado na atual, e pelas seis fotos da lista que o dono trouxe. O alto aparece no satélite
   0,46 m pra baixo por metro de altura; está descontado. No quadro o NORTE fica à DIREITA e o OESTE em cima.
   · EMBAIXO (leste), a RETA DO RELÓGIO: o lance pintado de azul com as escadas vermelhas; atrás, o prédio de dois andares de vidro, com a cinta
     azul, os painéis claros e a faixa vermelha em cima; no meio, a TORRE DO RELÓGIO, branca e azul, com o telão; por trás, as três caixas azuis;
   · À DIREITA (norte), a CURVA, a maior: 21 m de fundo, cinco bocas a um terço da subida, azul na metade do leste e no cimento na do oeste. Por
     fora, a fachada branca de painéis azuis em pares, com quatro pilares vermelhos e os painéis do alto (lisos, sem propaganda);
   · EM CIMA (oeste), a SOCIAL: o lance de cimento claro com os blocos de cadeira vermelha e azul no meio, a tribuna, a cobertura branca sobre
     mãos-francesas e as cabines;
   · À ESQUERDA (sul), o lance baixo do sudoeste, com a grama e o paredão de pilares atrás; daí até a reta do leste, só o muro alto de concreto,
     azul e depois vermelho embaixo.
   ESTIMADO: as alturas e onde o azul da curva acaba (a foto de 2023 mostra a metade do leste). Os setores são escolha minha. */
import { MURO as MURAR } from '../fachada.mjs';
import { CURVA, PE, OFFSET, foraDe, TORRE } from '../medir.mjs';
const RAD = Math.PI / 180, CIM = '#a19c92', CIM2 = '#948f85', CLARO = '#c4c0b4', AZ = '#3f63b5', AZE = '#26346e', VM = '#c23a34', VM2 = '#9f2f2b', BR = '#eceae4', AM = '#d9b440', VID = '#5c6a74';
const PE0 = CURVA([[94, 0], [92.6, 14], [89, 24], [83, 34], [76, 41.8], [68, 47.2], [60, 49.6], [50, 49.8], [25, 49.8], [0, 49.8], [-25, 49.8], [-50, 49.7], [-58, 47], [-70, 41], [-80, 33], [-88, 22], [-92.4, 10], [-92.4, 0], [-87, -14], [-79, -30], [-71, -41], [-62, -47.6], [-52, -49.1], [-25, -49.2], [0, -49.2], [25, -49.2], [50, -49.2], [61, -48.6], [69, -45.6], [78, -38], [86, -28], [91, -16], [93.6, -5]], 94, 50);
const FIM = CURVA([[115, 0], [114.5, 9], [111, 23], [105, 36], [97, 48], [88, 57.5], [76, 65.5], [66, 68.6], [54, 68], [25, 68], [0, 68], [-25, 68], [-50, 67.6], [-62, 62], [-71, 57], [-85, 47], [-95, 37], [-103, 22], [-105.4, 11], [-98, -1], [-89, -20], [-76, -44], [-68, -57], [-56, -60], [-25, -60.2], [0, -60.2], [25, -60.2], [50, -60.4], [57, -63], [64, -68], [76, -64.5], [88, -57], [97, -47.5], [105, -36], [111, -23], [114.5, -9]], 115, 68);
const af = (u, v) => PE(PE0, [u, v]), volta = a => a > 309 ? a - 360 : a;
const BASE = { normal: true, dentro: PE0, fora: FIM, corredor: 0, escadaNaBorda: true, vomitorios: false, corredorFrente: 1.2, muretaAlt: 0.9, larguraEscada: 1.6, corLado: '#c9c5ba', semCadeiras: true, padrao: 'mosaico', mistura: 0.35 };
/* a curva: o piso gasto entre o cimento e o azul, a face do degrau pintada; as cinco bocas a um terço da subida */
const BOCAS = [[69.6, -45.2], [86, -28], [94, -1], [88.6, 24.6], [74, 43.6]].map(p => af(...p));
const CURV = (azul) => ({ ...BASE, h: [1.5, 11.6], fileiras: 26, cor: azul ? '#7780a0' : CIM, cor2: azul ? '#6d7697' : CIM2, corEspelho: azul ? AZ : '#b0aba0', corMureta: '#b9b4a9', corEscada: azul ? VM : '#b9a08f', corEspelhoEscada: azul ? VM2 : '#a08a7b', vomitorios: { angulos: BOCAS.map(a => a > 180 ? a - 360 : a), f: 0.3, larg: 3, fundo: 3.6, cor: '#4a2b27', corParapeito: '#8a5148' } });
const RETA = { ...BASE, h: [1.5, 7.4], fileiras: 14, cor: '#6f82b8', cor2: '#6678ae', corEspelho: AZ, corMureta: '#8d97b8', corEscada: VM, corEspelhoEscada: VM2 };
const SOC = { ...BASE, h: [1.5, 8.2], fileiras: 16, cor: CLARO, cor2: '#bab6aa', corEspelho: '#d6d3c9', corMureta: '#a0524a', corEscada: AM, corEspelhoEscada: '#b8963a' };
const CADEIRA = { ...SOC, semCadeiras: false, corEspelho: undefined, celula: 0.6, corDegrau: '#8c887e', cor: VM, cor2: AZ, pinta: (x, y) => { const c = Math.floor(x * 8), l = Math.floor(y * 3); return y > 0.93 ? null : (c + l) % 2 ? '#b8403c' : '#38569f'; } };
const SUDO = { ...BASE, h: [1.2, 5.6], fileiras: 11, cor: '#a8a49b', cor2: '#97938a', corMureta: '#77736b', corEscada: '#c9c6bc' };
const PISO = { tipo: 'passagem', normal: true, dentro: PE0, fora: FIM, cor: '#8f8a81', semParede: true }, VAO = { ...PISO, fora: OFFSET(PE0, 4.5, 99, 54.4) };
const DIV = [[[-51.4, -49.1], RETA, 1.6], [[-4.6, -49.2], RETA], [[9, -49.2], RETA], [[53.4, -49.1], RETA, 1.4], [[55, -49], VAO, 0], [[61.4, -48.5], CURV(1), 0], [[76, -40], CURV(1)], [[91, -16], CURV(1)], [[93.6, 6], CURV(0), 0], [[92.4, 14.6], CURV(0)], [[81, 36.6], CURV(0)], [[61, 49.4], VAO, 0], [[53, 49.8], SOC], [[27, 49.8], CADEIRA], [[4.4, 49.8], SOC, 0], [[-3.4, 49.8], CADEIRA, 0], [[-26, 49.8], SOC], [[-47.6, 49.8], SOC], [[-50.6, 49.6], VAO, 0], [[-58, 47], SUDO, 0], [[-79, 34], SUDO], [[-92.3, 10.6], PISO, 0], [[-57, -48.8], VAO, 0]]
  .map(([p, t, w]) => ({ a: volta(af(...p)), t, w: w == null ? 1.6 : w })).sort((a, b) => a.a - b.a);
const LANCE = DIV.map((d, i) => ({ ...d.t, de: d.a, ate: i + 1 < DIV.length ? DIV[i + 1].a : DIV[0].a + 360, ...(d.w ? { larguraEscada: d.w } : { escadaNaBorda: false, larguraEscada: 0 }) }));

const entreP = (p, q, f, i) => f({ u: (p[0] + q[0]) / 2, v: (p[1] + q[1]) / 2, w: Math.hypot(q[0] - p[0], q[1] - p[1]) + 0.08, giro: Math.atan2(q[1] - p[1], q[0] - p[0]) / RAD }, i);
const arco = (c, a0, a1, passo, d, f) => { const n = Math.max(1, Math.round((a1 - a0) / passo)); return Array.from({ length: n }, (_, i) => entreP(foraDe(c, a0 + (a1 - a0) * i / n, d), foraDe(c, a0 + (a1 - a0) * (i + 1) / n, d), f, i)).flat(); };
const fila = (pts, passo, f) => pts.slice(0, -1).flatMap((p, k) => { const q = pts[k + 1], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / passo)), at = i => [p[0] + (q[0] - p[0]) * i / n, p[1] + (q[1] - p[1]) * i / n]; return Array.from({ length: n }, (_, i) => entreP(at(i), at(i + 1), f, i)).flat(); });
/* A FACHADA DA CURVA: a parede branca, os painéis azuis em pares, os pilares, o vão do térreo e os painéis lisos do alto */
const F0 = PE(FIM, [65, -67.6]) - 360, F1 = PE(FIM, [66, 68.4]), TONS = ['#e9e7e1', '#38569f', '#dcdad4', '#c9c7c1', '#4d9db8', '#e4e2dc', '#c8453f'];
const NF = 34, FACHADA = arco(FIM, F0, F1, (F1 - F0) / NF, 0.4, (g, i) => { const verm = i > 7 && i < 12, r = g.giro * RAD, at = (s, d) => ({ u: g.u + Math.cos(r) * s + Math.sin(r) * d, v: g.v + Math.sin(r) * s - Math.cos(r) * d, giro: g.giro });
  return [{ ...g, d: 0.4, h: 9.6, y: 3.2, cor: BR }, { ...g, d: 0.3, h: 3.2, y: 0, cor: '#b9b5ab' }, ...[-1, 1].flatMap(s => [-0.55, 0.55].map(k => ({ ...at(s * g.w * 0.24 + k * g.w * 0.1, 0.22), w: g.w * 0.17, d: 0.2, h: 4.2, y: 5, cor: AZE }))).slice(0, 4), { ...at(g.w / 2, 0.3), w: 0.7, d: verm ? 1 : 0.6, h: verm ? 13 : 12.6, y: 0, cor: verm ? VM : i % 2 ? '#c9a09c' : BR }, { ...at(g.w / 2, 0.5), w: 1, d: 0.9, h: 3.2, y: 0, cor: verm ? VM : BR }, ...(i % 3 === 0 ? [{ ...at(0, 0.25), w: g.w * 0.7, d: 0.2, h: 2.2, y: 0.5, cor: '#4b4742' }] : []), { ...at(0, -0.1), w: g.w - 0.4, d: 0.25, h: 2, y: 12.6, cor: TONS[(i * 3) % TONS.length] }]; });
/* O MURO DO SUL: concreto em placas com pilares; a parte de baixo azul perto do lance do sudoeste e vermelha até a reta */
const PAREDE = [...fila([[-106, 13], [-98.6, -1], [-89.6, -20]], 3.4, g => [{ ...g, d: 0.4, h: 4.6, cor: '#3f6fb8' }, { ...g, d: 0.3, h: 4.6, y: 4.6, cor: '#5a78b8' }, { ...g, w: 0.5, d: 0.7, h: 9.6, cor: '#3b5aa0' }]), ...fila([[-89.6, -20], [-76.6, -44], [-67, -63], [-61, -78]], 3.4, g => [{ ...g, d: 0.4, h: 4.6, cor: '#b8504b' }, { ...g, d: 0.3, h: 4.6, y: 4.6, cor: '#c2453f' }, { ...g, w: 0.5, d: 0.7, h: 9.6, cor: '#8f2f2c' }])];
/* o paredão de pilares atrás do lance do sudoeste */
const PAREDAO = fila([[-109, 38], [-101, 50], [-90, 60], [-77, 68.6], [-60, 75]], 4.4, g => [{ ...g, d: 0.4, h: 7.6, cor: '#a39f95' }, { ...g, d: 3.4, h: 0.4, y: 7.6, cor: '#8f8b83', v: g.v - 1.4, u: g.u + 1 }, { ...g, w: 0.5, d: 1.4, h: 8.4, cor: '#8a867d' }]);
/* A RETA DO RELÓGIO: `andar(u0, u1)` monta cada ala do prédio */
const FV = -60.2, TV = -66.8, andar = (u0, u1, lado) => { const u = (u0 + u1) / 2, w = u1 - u0, L = 25, ue = lado < 0 ? u0 + L / 2 : u1 - L / 2, um = lado < 0 ? (u0 + L + u1) / 2 : (u0 + u1 - L) / 2, wm = w - L, v = (FV + TV) / 2, D = FV - TV, at = (y, h, cor, dv = 0, mais) => ({ u, v: v + dv, w, d: D, h, y, cor, ...mais });
  return [at(9.2, 7.4, '#dfe0de'), at(16, 1.4, VM, 0.3), { ...at(17.4, 0.3, '#dbd8d1', 0), cobertura: false }, at(9.1, 1.2, '#3a55a3', 0.25), at(10.4, 1.2, VID, 0.12), at(11.7, 2, '#e9e8e4', 0.35), at(13.9, 1.9, VID, 0.12), ...Array.from({ length: 7 }, (_, i) => ({ u: u0 + w * (i + 0.5) / 7, v: FV + 0.4, w: w / 7 - 0.4, d: 0.12, h: 1.8, y: 11.8, cor: ['#f1f0ec', '#e4dfd2', '#d8dde4', '#f0eeea', '#e0c98f', '#eceae6', '#d9d6d0'][i] })),
    /* embaixo: a ala de fora fechada, com a fita de vidro; a de dentro aberta, de pilares vermelhos */
    { u: ue, v: v + 0.6, w: L, d: D, h: 9.1, y: 0, cor: VM }, { u: ue, v: v + 0.7, w: L - 0.6, d: D, h: 1, y: 7.4, cor: '#e6e4df' }, { u: ue, v: v + 0.75, w: L - 1.4, d: D, h: 0.7, y: 7.55, cor: '#47525b' }, { u: um, v: TV + 0.5, w: wm, d: 1, h: 9.1, cor: '#8f3b36' }, { u: um, v: FV - 0.4, w: wm, d: 0.3, h: 7.2, cor: VM2 }, ...Array.from({ length: 4 }, (_, i) => ({ u: um - wm / 2 + wm * (i + 0.5) / 4, v: FV - 0.2, w: 0.6, d: 0.6, h: 9.1, cor: VM })) ]; };
const RELOGIO = [{ u: 1.8, v: -62.6, w: 9.4, d: 5, h: 13.6, cor: BR }, ...[-2.6, 6.2].flatMap(u => [{ u, v: -60.3, w: 1.6, d: 1.6, h: 14.6, cor: '#2f55ad' }, { u, v: -60.3, w: 1.2, d: 1.2, h: 1, y: 14.6, cor: BR }]), { u: 1.8, v: -59.7, w: 1.8, d: 0.3, h: 3.4, y: 6.4, cor: VM }, { u: 1.8, v: -59.6, w: 7.4, d: 0.5, h: 4.4, y: 9.8, cor: '#26282d' }, { u: 1.8, v: -59.3, w: 6.8, d: 0.1, h: 3.8, y: 10.1, cor: '#3d4148' }, { u: 1.8, v: -61.4, w: 3.4, d: 3.4, h: 5, y: 14, cor: BR }, { u: 1.8, v: -59.6, w: 2.4, d: 0.2, h: 2.6, y: 15.4, cor: VM }, { u: 1.8, v: -59.45, w: 1.5, d: 0.1, h: 1.5, y: 15.95, cor: '#f4f3ef' }, { u: 1.8, v: -59.38, w: 0.12, d: 0.06, h: 0.6, y: 16.7, cor: '#1c1d20' }, { u: 1.8, v: -61.4, w: 4.2, d: 4.2, h: 0.4, y: 19, cor: BR }, { u: 1.8, v: -61.4, w: 3, d: 3, h: 1, y: 19.4, cor: VM }];
/* a cobertura da social: duas chapas e o avanço do meio, sobre mãos-francesas */
const CH = (u0, u1, v0, v1, y0, y1) => ({ pontos: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], y: y0, h: 0.35, cor: '#e9e7e1', cobertura: true, inclina: { de: [0, v0], ate: [0, v1], dh: y1 - y0 } });
const MAO = Array.from({ length: 11 }, (_, i) => -38.4 + i * 8).map(u => ({ de: [u, 57.6], ate: [u, 58.6], esp: 0.3, cor: '#8f8e8a', cobertura: true, perfil: [[0, 11.1], [12, 11.5], [12, 6.4], [11.4, 6.4], [10.8, 10], [0, 10.6]] }));

export default {
  id: 'estadio-vila-capanema', nome: 'Vila Capanema', clubes: ['parana'], norte: 0.5, vazado: 0.4, folga: 24,
  corEscada: '#c9c6bc', chao: { cor: '#87837c' },
  campo: { corMargem: '#4a9450', pista: { dentro: { a: 84, b: 37.5, r: 37.5 }, fora: { a: 91, b: 45.4, r: 45.4 }, cor: '#6d6a66', raias: 0 } },
  corMureta: '#b9b4a9', alambrado: { h: 1.8, cor: '#a9adaf', corTela: '#a9adaf', opacidade: 0.12, corBase: '#8a867d', limiar: 1 }, muro: { cor: '#a19c92' },
  aneis: [{ dentro: PE0, fora: FIM, h: [1.5, 8], trechos: LANCE }],
  fachada: { cor: '#c9c5ba' },
  telhados: [CH(-40.6, 8, 57.6, 70.6, 11, 11.5), CH(8, 42.4, 57.6, 70.6, 11, 11.5), CH(-8, 12.4, 55, 62, 11.7, 12)],
  laminas: [...MAO, ...[-51.8, 54].map(u => ({ de: [u, 50.6], ate: [u, 51.6], esp: 0.35, cor: '#a8625b', perfil: [[0, 0], [19.4, 0], [19.4, 10.6], [15.6, 10.6], [0, 2.7]] }))],
  blocos: [
    /* A RUA (fotos da rua, 05/2025): na rua do oeste, o muro vermelho de pilaretes com o portão claro; no canto da visitante, o portal vermelho de colunas azuis e portas brancas e,
       dali pra baixo, o muro azul; do lado do estacionamento, o muro azul com o portão de grade */
    ...MURAR([[-58, -100], [70, -100]], 3.4, [[3.4, '#b83a36']], { pilar: [6, '#9f302d'], portoes: [[-40, -100, 6, '#c9cdcc', 3]] }), ...MURAR([[-101, 16], [-86, -28], [-64, -80], [-58, -100]], 3.4, [[3.4, '#2f56a8']], { pilar: [7, '#294c96'] }),
    ...MURAR([[-116, 58], [-101, 16]], 5, [[3.6, '#2b4c98'], [5, '#b83a36']], { pilar: [7.4, '#b83a36'], portoes: [[-113, 50, 4.6, '#eceeed', 3.2], [-110.6, 43, 4.6, '#eceeed', 3.2], [-108, 36, 4.6, '#eceeed', 3.2]] }), ...MURAR([[116, -66], [124, -24]], 3.4, [[3.4, '#3a72bd']], { pilar: [8, '#3365ab'] }), ...MURAR([[122, -4], [112, 30]], 3.4, [[3.4, '#3a72bd']], { pilar: [8, '#3365ab'] }),
    ...FACHADA, ...PAREDE, ...PAREDAO,
    ...andar(-50.6, -3.4, -1), ...andar(7, 55, 1), ...RELOGIO,
    /* as três caixas azuis das escadas, atrás do prédio */
    { u: -20.4, v: -69.4, w: 7, d: 5, h: 19.4, cor: '#3b66b4' }, { u: 1.8, v: -71, w: 11, d: 7.6, h: 20.6, cor: '#3b66b4' }, { u: 22.6, v: -69.4, w: 7, d: 5, h: 19.4, cor: '#3b66b4' },
    /* a social: a parede do fundo, a tribuna do meio, a testeira azul e vermelha com o nome, as cabines em cima */
    { u: 1, v: 70, w: 105, d: 0.5, h: 10.6, cor: '#d9d6cc' }, { u: 0.5, v: 58.4, w: 7.4, d: 16, h: 0.4, y: 4.6, cor: '#c9c5ba' }, { u: 0.5, v: 52.6, w: 7.8, d: 0.4, h: 3.4, y: 1.5, cor: '#e3e0d8' }, { u: 0.5, v: 52.3, w: 4, d: 0.2, h: 2, y: 1.6, cor: '#4a4f55' }, { u: 0.5, v: 66.6, w: 60, d: 5, h: 2.6, y: 8.2, cor: '#5b6166', cobertura: true },
    { u: 1, v: 57.4, w: 83.4, d: 0.25, h: 0.55, y: 11, cor: '#2f4fa3', cobertura: true }, { u: 1, v: 57.4, w: 83.4, d: 0.27, h: 0.45, y: 10.55, cor: VM, cobertura: true }, { u: 2.2, v: 54.9, w: 0.2, d: 20.4, h: 1.1, y: 11.3, giro: -90, cor: VM, texto: 'ESTÁDIO DURIVAL BRITTO E SILVA', textoFace: true, corTexto: '#f1f0ec', textoLargura: 0.94, textoAltura: 0.6, cobertura: true },
    { u: 2.2, v: 66, w: 20, d: 5, h: 2.6, y: 12, cor: '#e3e1da', cobertura: true }, { u: 2.2, v: 63.4, w: 19, d: 0.2, h: 1.2, y: 12.9, cor: '#4f5b64', cobertura: true }, ...[[-46.6, 12], [48.4, 12]].map(([u, w]) => ({ u, v: 67.4, w, d: 4.6, h: 3, y: 8.2, cor: '#b7b3a8' })),
    /* os bancos de reserva de teto curvo e o pórtico do túnel */
    ...[[-10.4, 16, '#3f63b5'], [11.6, 15, '#dfe2e2']].flatMap(([u, w, cor]) => [{ u, v: 46.6, w, d: 0.15, h: 1.8, cor: '#c9ced0' }, { u, v: 45.6, w, d: 2.2, h: 0.15, y: 1.9, cor }, { u, v: 46.2, w: w - 1, d: 0.6, h: 0.8, cor: '#a03a36' }]), { u: 1, v: 47, w: 4, d: 3, h: 0.06, y: 0.15, cor: '#26282c' }, ...[-1.4, 3.4].map(u => ({ u, v: 47, w: 0.12, d: 3, h: 1.1, cor: '#d5d8d9' })),
    /* a rampa clara e a parede de cada vão ao lado da social; o quiosque de concreto na ponta da reta */
    { u: 57.6, v: 62, w: 6, d: 12, h: 0.1, y: 0.1, cor: '#c9c3b5' }, { u: -56, v: 62, w: 5, d: 12, h: 0.1, y: 0.1, cor: '#c9c3b5' }, { u: -59.6, v: -55.6, w: 7, d: 6, h: 3.4, cor: '#a39d92' }, { u: -59.6, v: -55.6, w: 9, d: 8, h: 0.4, y: 3.4, cor: '#7d7469' }, { u: -59.6, v: -52.6, w: 5, d: 0.2, h: 1.2, y: 1.4, cor: '#4b4742' },
    /* a borda vermelha do alto da curva, na metade azul, e os painéis lisos em cima */
    ...arco(FIM, F0, PE(FIM, [114.6, 8]) + 0, 3, -0.5, g => [{ ...g, d: 0.3, h: 1.6, y: 11.6, cor: '#b0403b' }]),
    ...[[-29, -83], [31, -83], [-29, 80], [31.6, 80]].flatMap(([u, v]) => TORRE(u, v, { h: 35, base: 2.6, topo: 1.8, painel: [6, 5], cores: v < 0 ? ['#a8605a', '#c9c5c0'] : ['#a0998c', '#b5afa3'] }))
  ],
  vista: [-20, 9, 60, 4, 5, -56, 72],
  entorno: [
    { tipo: 'ruas', cor: '#6a686a', lista: [[16, [[52, 160], [92, 96], [142, 36], [180, -20]]], [11, [[80, 170], [122, 104], [176, 50]]], [11, [[-128, 60], [-110, 10], [-92, -36], [-66, -92], [-46, -140]]], [15, [[-76, 160], [-112, 110], [-138, 60], [-146, 0], [-148, -60], [-166, -160]]], [10, [[-46, -110], [60, -110], [200, -108]]]] },
    { tipo: 'piso', pts: [[118, 40], [140, 10], [152, -30], [150, -58], [100, -62], [60, -76], [-54, -76], [-46, -103], [160, -103], [170, -40], [150, 20], [126, 50]], padrao: 'liso', cor: '#7d7a76' },
    { tipo: 'predio', u: 152, v: -76, w: 92, d: 44, h: 9, cor: '#d5d1c9', cor2: '#e2dfd8' }, { tipo: 'predio', u: 56, v: -93, w: 14, d: 11, h: 5, cor: '#dedbd3' }, { tipo: 'predio', u: 2, v: 116, w: 50, d: 22, h: 6, cor: '#b9a896', cor2: '#cfc6b8' }, { tipo: 'predio', u: 62, v: 93, w: 11, d: 12, h: 4, cor: '#7d756c' }, { tipo: 'predio', u: -62, v: 80, w: 22, d: 8, h: 3.6, cor: '#8d5a45' },
    { tipo: 'grama', u: -4, v: 96, w: 68, d: 14, cor: '#5c8347' }, { tipo: 'grama', u: -78, v: 58, w: 34, d: 8, cor: '#61874c' }, { tipo: 'estacionamento', u: 0, v: 82, w: 100, d: 9, cheio: 0.25, cor: '#77736e' }, { tipo: 'estacionamento', u: -68, v: 112, w: 46, d: 40, cheio: 0.5, cor: '#6f6c69' }, { tipo: 'estacionamento', u: -92, v: 80, w: 26, d: 14, cheio: 0.1, cor: '#77736e' },
    { tipo: 'arvores', u: -122, v: -40, w: 18, d: 110, n: 34 }, { tipo: 'arvores', u: 44, v: 112, w: 26, d: 40, n: 14 }, { tipo: 'arvores', u: 60, v: -128, w: 200, d: 14, n: 34 }, { tipo: 'arvores', pts: [[74, 88, 4], [-46, 98, 6], [-44, 112, 6], [110, 82, 5], [130, 60, 5], [-140, 116, 8], [-124, 128, 8]] }
  ],
  /* AS TRÊS ENTRADAS (metros do meio do campo; leitura minha): a casa 1, o pátio de trás da curva norte; a casa 2, o pátio de trás da reta do
     relógio; a visitante, a avenida do sul, no canto do lance do sudoeste. Pra sessão dos arredores */
  entradas: { rumo: 0.5, centro: [-25.4395091, -49.2558532], pontos: [{ k: 'entrada', de: 'parana', u: 122, v: -14 }, { k: 'entrada', de: 'parana', u: -40, v: -100 }, { k: 'entrada', de: 'visitante', u: -110, v: 42 }] },
  jogo: { mandante1: [-20, 10], mandante2: [250, 290], mandante3: [66, 104], visitante: [147, 166], tunelMandante: 356, tunelVisitante: 157, folgaPM: 5,
          fracao: { mandante1: 0.6, mandante2: 0.5, mandante3: 0.5, visitante1: 0.5, visitante2: 0.5, visitante3: 0.5 },
          torcidas: { furia_independente: 'mandante1' } }
};
