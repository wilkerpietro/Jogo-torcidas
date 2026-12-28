/* FRASQUEIRÃO (Estádio Maria Lamas Farache, ABC, Natal) — refeito em 25/12/2026 pelas fotos da lista (quatro de fora, cinco de
   dentro) e pelo satélite de perto (8 px/m). No quadro a principal, coberta, fica EMBAIXO; a lateral do escudo, EM CIMA.
   O MEIO DO CAMPO (as duas áreas e as quatro linhas) cai em (1,3; 1,1) do contorno do mapa, e a ficha é centrada nele.
   O SATÉLITE é bem oblíquo aqui: as pontas das arquibancadas saem inclinadas, uns 0,42 m pra direita por metro de altura. Desfeito
   isso, as duas atrás dos gols, que na imagem têm 13 e 24 m de fundura, ficam com 18 e 20 m, e as laterais, com 17 e 18,5 m.
   A PINTURA DE HOJE (internas 2, 3 e 6, de 2025 e 2026): os degraus todos PRETOS, as escadas listradas de branco e o muro branco no
   alto. Na lateral, o escudo; atrás do gol da direita, o "ABC F.C." na mancha branca; atrás do da esquerda, a cabeça do elefante
   (interna 5, de 2023). Os três desenhos foram traçados nas fotos, com a inclinação tirada pelas escadas que os fecham. */
import { dentro } from '../medir.mjs';
const RAD = Math.PI / 180;
const A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;
const BRANCO = '#e9e8e3', PRETO = '#2a292c', PRETO2 = '#302f33', OURO = '#e0b83a', CONC = '#a39d92';
const U0 = 63.2, V0 = 43.2, VP = 45.9;
const I = { a: U0, b: V0, r: 0.5 }, IP = { a: U0, b: VP, r: 0.5 };
const LAT = b => ({ a: U0, b, r: 0.5 }), FUN = a => ({ a, b: V0, r: 0.5 });
const fundo = (x, y, rnd) => rnd() < 0.2 ? PRETO2 : PRETO;
const beira = (pol, x, y) => { let m = 99; for (let i = 0; i < pol.length; i++) { const [a, b] = pol[i], [c, d] = pol[(i + 1) % pol.length], L = (c - a) ** 2 + (d - b) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (y - b) * (d - b)) / L)); m = Math.min(m, Math.hypot(x - a - t * (c - a), y - b - t * (d - b))); } return m; };

const LETRAS = { A: ['0110', '1001', '1111', '1001', '1001'], B: ['1110', '1001', '1110', '1001', '1110'], C: ['0111', '1000', '1000', '1000', '0111'], F: ['1111', '1000', '1110', '1000', '1000'], '.': ['0', '0', '0', '0', '1'] };
/* O ESCUDO no meio da lateral: `x` em metros pra direita de quem olha do campo, `y` em metros de fundura (0 a 17) */
const CASCO = [[-4.9, 13.6], [-3.4, 14.6], [-1.6, 14.4], [0, 15.4], [1.6, 14.4], [3.4, 14.6], [4.9, 13.6], [4.5, 10.8], [4.9, 6.8], [4.2, 3.8], [2.4, 2], [0, 0.8], [-2.4, 2], [-4.2, 3.8], [-4.9, 6.8], [-4.5, 10.8]];
/* (as letras do ABC F.C. na faixa: a mesma tabela do letreiro grande, de 0,3 m por ponto) */
const letrinha = (x, s) => { const col = Math.floor(x / 0.31) + 10, l = Math.floor((0.7 - s) / 1.4 * 5); for (const [c, x0] of [['A', 0], ['B', 5], ['C', 10], ['F', 16]]) { const g = LETRAS[c][Math.max(0, Math.min(4, l))]; if (g[col - x0] === '1') return true; } return false; };
const ESCUDO = (x, y) => { if (Math.abs(x) < 0.9 && y > 15.7) return OURO;
  const d = beira(CASCO, x, y), den = dentro(CASCO, x, y); if (!den) return d < 0.5 ? BRANCO : null; if (d < 0.5) return PRETO; if (d < 0.95) return BRANCO;
  const s = y - 8 - x * 0.62; if (Math.abs(s) < 1.7) return Math.abs(s) < 0.7 && Math.abs(x) < 3.2 && letrinha(x, s) ? PRETO : BRANCO;
  if (Math.abs(y - 12.6) < 0.5 && x > -3.4 && x < 0.6 && ((x + 3.4) % 1.05) < 0.72) return OURO; if (Math.hypot(x - 1.5, (y - 4.6)) < 1.05) return OURO; return PRETO; };

/* O "ABC F.C." (interna 3): o ponto da foto ampliada vira metros do meio dos dois lances de escada e fração da subida */
const TA = ([px, py]) => [(px + 1.2 * (py - 750) + 20) / 67.7 - 15, (0.95 - (py - 440) / 660 * 0.88) * 20];
const NUVEM = [[[490, 650], [560, 600], [660, 590], [720, 550], [830, 500], [920, 440], [1060, 435], [1180, 505], [1240, 490], [1420, 500], [1480, 475], [1680, 500], [1780, 575], [1780, 604], [1000, 634]],
  [[60, 822], [440, 822], [380, 872], [240, 884], [200, 915], [90, 905]], [[600, 822], [1730, 818], [1690, 865], [1730, 940], [1690, 970], [1400, 948], [980, 942], [880, 900], [840, 925], [720, 1040], [650, 1050], [620, 965], [400, 972], [470, 890]]].map(p => p.map(TA));
const ESTRELAS = [[690, 590], [805, 582], [935, 580], [1060, 575]].map(TA), ESTRELAO = TA([1150, 885]);
const FRASE = [['A', -11], ['B', -6], ['C', -1], ['F', 6], ['.', 11], ['C', 13], ['.', 18]];
const ABC = (x, y) => { for (const e of ESTRELAS) if (Math.hypot(x - e[0], y - e[1]) < 0.75) return OURO; if (Math.hypot(x - ESTRELAO[0], (y - ESTRELAO[1]) * 0.9) < 1.25) return OURO;
  for (const p of NUVEM) if (dentro(p, x, y)) return BRANCO;
  const l = Math.floor((13.5 - y) / 3.4 * 5), col = Math.floor(x / 0.62); if (l >= 0 && l < 5) for (const [c, x0] of FRASE) { const g = LETRAS[c][l], k = col - x0; if (k >= 0 && k < g.length && g[k] === '1') return BRANCO; }
  for (const p of NUVEM) { const d = beira(p, x, y); if (d > 0.7 && d < 1.1 && (y < 9.6 || y > 14) && Math.floor((x + y) / 1.4) % 4) return '#b9b8b4'; } return null; };

/* O ELEFANTE (interna 5): idem, com a inclinação que muda de uma escada pra outra */
const TE = ([px, py]) => { const s = 0.53 + (px - 525) / 1020 * 0.57, yt = 185 - 0.058 * px, yb = 425 - 0.02 * px; return [(px - s * (py - 260) - 1035) / 32.8, (1 - (py - yt) / (yb - yt)) * 17.8]; };
const EL = [[655, 190], [700, 160], [800, 150], [1000, 135], [1150, 135], [1250, 150], [1330, 200], [1335, 270], [1300, 345], [1200, 360], [1180, 382], [1050, 385], [900, 350], [800, 300], [700, 240]].map(TE);
const EL_CLARO = [[[1130, 190], [1230, 178], [1300, 210], [1310, 270], [1270, 325], [1200, 325], [1120, 250]], [[660, 186], [800, 190], [1000, 290], [1100, 330], [1160, 350], [1060, 366], [950, 340], [830, 250], [700, 215]], [[870, 155], [1010, 145], [1030, 200], [1000, 230], [900, 190]]].map(p => p.map(TE)), EL_ESC = [[1060, 180], [1100, 175], [1150, 230], [1110, 255], [1075, 225]].map(TE);
const ELEFANTE = (x, y) => { const d = beira(EL, x, y), den = dentro(EL, x, y); if (d < 0.4) return BRANCO; if (!den) return null;
  if (dentro(EL_ESC, x, y)) return '#3a393c'; if (EL_CLARO.some(p => dentro(p, x, y))) return Math.floor(x * 1.3 + y * 2) % 5 ? '#c6c5c1' : '#94938f'; return Math.floor(x + y * 1.7) % 3 ? '#6b6a69' : '#8b8a87'; };
const VC = -1.9;
const DEGRAU = { cor: PRETO, cor2: PRETO2, padrao: 'mosaico', mistura: 0.25, semCadeiras: true, espelhoPintado: true, corEscada: BRANCO, corEspelhoEscada: '#1f1e20', larguraEscada: 1.4, corredor: 0, vomitorios: false, corredorFrente: 1.4,
  paredeAtras: true, corFachada: '#8b7d6c', faixasFundo: [[11.4, '#8b7d6c'], [40, BRANCO]], corLado: BRANCO, parapeito: 2 };
const BOCA = (angs, larg) => ({ vomitorios: { angulos: angs, f: 0, larg, fundo: 3, corParapeito: BRANCO, cor: '#1b1b1d' } });
const CADEIRA = { cor: '#e8e8e5', cor2: '#d9d9d6', padrao: 'mosaico', mistura: 0.3, corredor: 0, corEscada: '#c9a83c', corEspelhoEscada: '#1f1e20', larguraEscada: 1.2, corDegrau: '#8d8d8e', corredorFrente: 1.4, paredeAtras: true, corFachada: '#8b7d6c', corLado: BRANCO };

/* A FACHADA da principal: as lâminas curvas de concreto, pretas e brancas alternadas (externas 3 e 5) */
const LAMINA = (u, v0, esc) => ({ de: [u, v0], ate: [u, v0 - 5], esp: 0.7, cor: esc ? '#2f2e30' : '#d9d5cb', perfil: [[0, 0], [2.4, 0], [3.6, 3], [4, 6], [3.4, 9], [1.8, 11.6], [0, 12.6]] });
const FINS = [...[-54, -47.4, -40.8, -34.2].map((u, i) => LAMINA(u, -64.6, i % 2)), ...[42, 48.6, 55.4].map((u, i) => LAMINA(u, -64.6, !(i % 2)))];
const ESCORA = (u, v, du, dv) => ({ de: [u, v], ate: [u + du, v + dv], esp: 0.7, cor: '#9c9284', perfil: [[-5, 0], [-3.6, 0], [0, 11.4], [0, 13.2], [-0.8, 13.2]] });
const TELHA = [-29.8, 36.2, -48.9, -67.2], PORT = Array.from({ length: 9 }, (_, i) => -28.6 + 7.95 * i);
const POSTE = (u, v) => { const g = Math.atan2(-v, -u) * 180 / Math.PI, r = g * RAD, q = (s, f) => [u - Math.sin(r) * s + Math.cos(r) * f, v + Math.cos(r) * s + Math.sin(r) * f], P = (s, f, w, d, h, y, cor) => { const [a, b] = q(s, f); return { u: a, v: b, w, d, h, y, giro: g, cor }; };
  return [...[-2.2, 2.2].map(s => { const [a, b] = q(s, 0); return { u: a, v: b, w: 0.8, d: 0.8, h: 34, redondo: true, cor: '#b9b6ae' }; }), ...[30.4, 32.2, 34].map(y => P(0, 0, 0.5, 8, 0.3, y, '#6e7276')), ...[30.8, 32.6, 34.4].flatMap(y => [-3.2, -1.9, -0.6, 0.7, 2, 3.3].map(s => P(s, 0.4, 0.4, 0.9, 0.9, y, '#e4e8e9')))]; };

export default {
  id: 'estadio-frasqueirao', nome: 'Frasqueirão', clubes: ['abc'], norte: 168, vazado: 0.38, folga: 20,
  chao: { cor: '#b3a08a' },
  campo: { corMargem: '#7f8f5c' },
  corMureta: '#cfcac0', corAlambrado: '#2f3033', corPiso: '#a7a196', alambrado: { h: 1.9, cor: '#66686c', corBase: '#b5b0a5', limiar: 2 },
  aneis: [
    /* do fim da grama até o pé das arquibancadas: o barranco de grama e o corredor de cimento */
    { dentro: { a: 59.6, b: 38.6, r: 0.5 }, fora: I, reto: true, trechos: [{ de: A(U0, -36) - 360, ate: A(-U0, -36), tipo: 'passagem', cor: '#a9a294' }, { de: A(-U0, -36), ate: A(U0, -36), tipo: 'passagem', cor: '#a9a294', fora: IP }] },
    { dentro: I, fora: LAT(60.1), reto: true, h: [2.2, 12], fileiras: 20,
      trechos: [
        /* À DIREITA, atrás do gol: o ABC F.C. */
        { de: A(U0, -33.4) - 360, ate: A(U0, 30.1), fora: FUN(83.5), h: [2.2, 13.4], ...DEGRAU, escadasEm: [A(U0, -17.9), A(U0, 14.1)], celula: 0.31, passoFileira: 0.475, _ver: (x, f) => ABC(x, f * 20), pintaEm: (u, v, f) => ABC(VC - v, f * 20) },
        { de: A(U0, 30.1), ate: A(56.4, V0), tipo: 'vazio' },
        /* EM CIMA, a lateral do escudo: as duas bocas, uma escada de cada lado delas */
        { de: A(56.4, V0), ate: A(-55.2, V0), ...DEGRAU, escadasEm: [42, 25.4, 15.4, -14.4, -24, -40].map(u => A(u, V0)), ...BOCA([A(20.6, V0), A(-19.2, V0)], 7.6), celula: 0.31, passoFileira: 0.475, _ver: (x, f) => ESCUDO(x, f * 17), pintaEm: (u, v, f) => ESCUDO(u - 0.6, f * 17) },
        { de: A(-55.2, V0), ate: A(-U0, 30.6), tipo: 'vazio' },
        /* À ESQUERDA, atrás do outro gol: o elefante */
        { de: A(-U0, 30.6), ate: A(-U0, -34.4), fora: FUN(81), h: [2.2, 12.2], ...DEGRAU, escadasEm: [A(-U0, 14.1), A(-U0, -17.9)], ...BOCA([A(-U0, 9.6), A(-U0, -13.4)], 6.4), celula: 0.31, passoFileira: 0.475, _ver: (x, f) => ELEFANTE(x, f * 17.8), pintaEm: (u, v, f) => ELEFANTE(v - VC, f * 17.8) },
        { de: A(-U0, -34.4), ate: A(-55.2, -VP), tipo: 'vazio' },
        /* EMBAIXO, a PRINCIPAL: degrau preto na ponta da esquerda, as cadeiras brancas até a outra ponta e, atrás delas no meio, o prédio */
        { de: A(-55.2, -VP), ate: A(-30.4, -VP), dentro: IP, fora: LAT(64.4), h: [2.2, 12], ...DEGRAU, escadasEm: [A(-39.4, -VP)] },
        { de: A(-30.4, -VP), ate: A(-22.6, -VP), dentro: IP, fora: LAT(56.6), h: [2.2, 8], ...DEGRAU, escadaNaBorda: true, parapeito: 0.6 },
        { de: A(-22.6, -VP), ate: A(42, -VP), dentro: IP, fora: LAT(56.6), h: [2.2, 8], ...CADEIRA, parapeito: 0.6, escadasEm: [-21.9, -13.4, 2, 17.2, 26.2].map(u => A(u, -VP)), ...BOCA([A(-17.6, -VP), A(21.8, -VP)], 6.6) },
        { de: A(42, -VP), ate: A(57.4, -VP), dentro: IP, fora: LAT(64.4), h: [2.2, 12], ...CADEIRA, escadaNaBorda: true, parapeito: 2, pisoPintado: true, pinta: (x, y) => y > 0.36 ? PRETO : null },
        { de: A(57.4, -VP), ate: A(U0, -33.4), tipo: 'vazio' }
      ] }
  ],
  fachada: { cor: BRANCO },
  laminas: [...FINS, ...[-50, -41, -32, -23, -14, -5, 4, 13, 22, 31, 40, 50].map(u => ESCORA(u, 60.1, 0, 5)), ...[-28, -19, -10, -1, 8, 17, 26].flatMap(v => [ESCORA(83.5, v - 2, 5, 0), ESCORA(-81, v - 2, -5, 0)]),
    /* os braços da cobertura, da parede do prédio até a beira da frente */
    ...PORT.map(u => ({ de: [u, -57.6], ate: [u, -48.9], esp: 0.35, cor: '#e9e8e4', perfil: [[0, 17.6], [0.7, 17.6], [8.6, 22.5], [8.6, 22.9], [0, 21.4]] }))],
  telhados: [
    { pontos: [[TELHA[0], TELHA[3]], [TELHA[1], TELHA[3]], [TELHA[1], TELHA[2]], [TELHA[0], TELHA[2]]], y: 20.6, h: 0.35, cor: '#b7bcc2', inclina: { de: [0, TELHA[3]], ate: [0, TELHA[2]], dh: 2.3 } },
    /* a grama de verdade e as rampas de cimento dos cantos */
    { pontos: [[-59.4, -40.6], [56, -40.6], [56, 37.2], [-59.4, 37.2]], y: 0.07, h: 0.02, cor: '#4c9656', cobertura: false },
    { pontos: [[-79, -45], [-73, -39], [-61.6, -50.6], [-67, -56.6]], y: 0, h: 4, cor: '#6f6a64', cobertura: false }, { pontos: [[66, -52], [78, -41.4], [82, -46], [70, -56.6]], y: 0, h: 4, cor: '#7a756e', cobertura: false }
  ],
  blocos: [
    /* O PRÉDIO dos camarotes: a parede e os pilares atrás das cadeiras, as duas galerias, a faixa preta com a frase e a galeria do alto */
    { u: 3.2, v: -62.3, w: 63, d: 9.4, h: 20.6, cor: '#c9c3b6' },
    ...[[8, 2.6, '#d9d7d0', 0.1], [11.8, 1.9, '#3d3c3e', 0], [15, 1.7, '#3d3c3e', 0], [17.8, 2.8, '#4a4a4d', 0]].map(([y, h, cor, d]) => ({ u: 3.2, v: -57.55 + d, w: 62.4, d: 0.2, h, y, cor })),
    ...[[10.6, 1.2, BRANCO], [16.6, 1.2, BRANCO]].map(([y, h, cor]) => ({ u: 3.2, v: -57.1, w: 63.4, d: 1, h, y, cor })),
    { u: 3.2, v: -56.9, w: 1, d: 63.2, h: 1.5, y: 13.5, giro: 90, cor: '#1f1e20', texto: 'O  MAIOR  CAMPEÃO  DO  MUNDO', textoFace: true, corTexto: '#f2f2ee', textoAltura: 0.74, textoLargura: 0.84 },
    ...PORT.map(u => ({ u, v: -57.2, w: 0.7, d: 0.7, h: 20.6, cor: BRANCO })),
    /* a fachada: o embasamento, os painéis (sem marca), os vãos escuros e a torre preta com o escudo */
    { u: 3.2, v: -70, w: 52, d: 6, h: 4, cor: '#a59f94' }, { u: 3.2, v: -73.1, w: 52, d: 0.2, h: 0.9, y: 2.6, cor: '#4a4744' }, { u: 3.2, v: -67.2, w: 62.6, d: 0.4, h: 6.4, y: 5.4, cor: '#4b4642' }, ...[-26, -17.6, 24, 32.4].map((u, i) => ({ u, v: -67.4, w: 7, d: 0.4, h: 6, y: 5.6, cor: i % 2 ? '#8d8f94' : '#33425e' })),
    ...Array.from({ length: 9 }, (_, i) => ({ u: -28 + 7.8 * i, v: -67.5, w: 0.6, d: 0.7, h: 13, cor: '#cfc9bc' })), ...Array.from({ length: 16 }, (_, i) => ({ u: -26 + 3.9 * i, v: -67.1, w: 0.6, d: 0.3, h: 0.6, y: 14.4 + (i % 2) * 2.6, cor: '#3a3835' })),
    { u: 3, v: -71, w: 8, d: 7, h: 27, cor: '#e2dfd6' }, { u: 3, v: -74.7, w: 7.4, d: 0.4, h: 26.4, cor: '#2f2e30' }, ...[3, 6.4, 9.8].map(y => ({ u: 3, v: -74.95, w: 7.4, d: 0.15, h: 0.5, y, cor: '#e9e8e4' })),
    { u: 3, v: -74.95, w: 4.4, d: 0.15, h: 4.4, y: 17.4, cor: '#e9e8e4' }, { u: 3, v: -74.95, w: 3, d: 0.15, h: 1.4, y: 16.2, cor: '#e9e8e4' }, { u: 3, v: -75.06, w: 3.5, d: 0.1, h: 3.6, y: 17.7, cor: '#1f1e20' }, { u: 3, v: -75.14, w: 3.4, d: 0.1, h: 0.9, y: 19.2, cor: '#e9e8e4' }, { u: 3, v: -75, w: 0.9, d: 0.15, h: 0.9, y: 22.6, cor: OURO },
    { u: 3, v: -75, w: 0.3, d: 7, h: 3, y: 12, giro: -90, cor: '#2f2e30', texto: 'ABC FUTEBOL CLUBE|Desde 1915', textoFace: true, corTexto: '#e9e8e4', textoAltura: 0.24, textoLargura: 0.9 },
    /* os quadros brancos e escuros das placas no alto da lateral, sem marca */
    ...Array.from({ length: 7 }, (_, i) => ({ u: -25 + 8.4 * i, v: 60.3, w: 8, d: 0.3, h: 2, y: 14, cor: ['#e4e2dc', '#33425e', '#5b5f66', '#e4e2dc', '#3a3a3d', '#d9d6cf', '#6e6a62'][i] })),
    /* os bancos de reserva brancos, ao pé da principal */
    ...[-42.6, -27.6, 7, 28.8].map(u => ({ u, v: -42.4, w: 7.4, d: 2.2, h: 2.1, cor: '#e2e2de' })), { u: 43, v: 39.8, w: 7, d: 2, h: 2.1, cor: '#e2e2de' },
    /* os muros do terreno */
    ...[[-84, -58, 0.4, 56], [98, -64, 0.4, 50]].map(([u, v, w, d]) => ({ u, v, w, d, h: 2.2, cor: '#8d7f70' })), { u: -48, v: 64.4, w: 92, d: 0.4, h: 2.2, cor: '#d2cbbd' },
    ...POSTE(-69, 46), ...POSTE(70, 43), ...POSTE(-69.6, -42), ...POSTE(72, -40)
  ],
  /* da frente da principal, olhando a lateral do escudo e o ABC F.C. (como a interna 3) */
  vista: [-18, 8.6, -50, 24, 5, 20, 62],
  entorno: [
    { tipo: 'rua', de: [-220, -100], ate: [220, -100], larg: 9, cor: '#8b888b' }, { tipo: 'rua', de: [-220, -110], ate: [220, -110], larg: 9, cor: '#8b888b' }, { tipo: 'piso', pts: [[-220, -93], [220, -93], [220, -86], [-220, -86]], padrao: 'liso', cor: '#c4a47e' },
    { tipo: 'rua', de: [-104, 48], ate: [30, 150], larg: 10, cor: '#c3b9a8' }, { tipo: 'quadra', u: 122, v: 73, w: 110, d: 70, cor: '#5f9a50' }, { tipo: 'predio', u: 38, v: 97, w: 48, d: 12, h: 5, cor: '#b9613f', cor2: '#b9613f' }, { tipo: 'predio', u: 40, v: 112, w: 42, d: 9, h: 5, cor: '#4c5768', cor2: '#4c5768' },
    { tipo: 'predio', u: 104, v: 15, w: 15, d: 38, h: 7, cor: '#6a676a', cor2: '#77747a' }, { tipo: 'predio', u: 118, v: 133, w: 26, d: 18, h: 66, cor: '#d8c4b2', cor2: '#7d6f68' }, { tipo: 'predio', u: 154, v: 133, w: 26, d: 18, h: 66, cor: '#d8c4b2', cor2: '#7d6f68' },
    { tipo: 'predio', u: -116, v: 50, w: 60, d: 13, h: 90, giro: -10, cor: '#d9d6cf', cor2: '#8f959b' }, { tipo: 'predio', u: -140, v: 104, w: 66, d: 13, h: 90, giro: -10, cor: '#d9d6cf', cor2: '#8f959b' },
    { tipo: 'arvores', pts: [[-83, -44, 6], [40, 83, 7], [52, 83, 7], [-76, 100, 7], [-62, 106, 7], [-70, 88, 6], [-50, 112, 7], [-88, 112, 7], [104, -30, 5], [132, -14, 6], [134, -26, 5], [164, 0, 9], [166, -28, 9], [-130, -52, 6]] },
    { tipo: 'palmeiras', pts: [[-50, -72], [-33, -74], [-25, -75], [-12, -76], [-24, -82], [-10, -82], [19, -81], [36, -81], [93, -73], [94, -80], [-35, 73], [-26, 84], [-20, 82]], h: 6 }
  ],
  /* AS TRÊS ENTRADAS (no quadro desta ficha, metros do meio do campo; leitura do satélite e das externas 4 e 5): a casa 1, da
     lateral do escudo, pelo caminho que sobe do portão da rua de trás; a casa 2, do gol do elefante, pelo portão A com a
     bilheteria, no canto do lado da avenida; a visitante, pelo portão igual do outro canto. São pra sessão dos arredores: no
     formato das `marcas`, que é a chave que liga a cena de fora (precisa do mapa em arredores/<id>.osm.mjs) */
  entradas: { rumo: 168, centro: [-5.889116, -35.179291], meioDoCampo: [1.3, 1.1], pontos: [
    { k: 'entrada', de: 'abc', u: -44, v: 66 }, { k: 'entrada', de: 'abc', u: -72, v: -56 }, { k: 'entrada', de: 'visitante', u: 78, v: -56 }] },
  jogo: { mandante1: [75, 105], mandante2: [166, 194], mandante3: [222, 236], visitante: [-18, 17], tunelMandante: 90, tunelVisitante: 0, folgaPM: 3,
          fracao: { mandante1: 0.62, mandante2: 0.62, mandante3: 0.62, visitante1: 0.62, visitante2: 0.62, visitante3: 0.62 },
          torcidas: { garra_alvinegra: 'mandante1', ultras_do_abc: 'mandante2' } }
};
