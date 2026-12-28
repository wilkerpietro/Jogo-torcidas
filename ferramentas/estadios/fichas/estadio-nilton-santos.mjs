/* NILTON SANTOS (Engenhão, Botafogo, Rio de Janeiro) — refeito em 25/12/2026 pelo satélite de perto (8 px/m, com a sombra clareada), pelas
   oito imagens que o dono já tinha mandado (16/11/2026) e por fotos de imprensa. O rumo, 25,6, confere com as linhas do gramado; o MEIO DO
   CAMPO cai em (2,3; -14,1) do contorno do mapa. No quadro o OESTE fica em cima e o NORTE à direita. O telhado está a uns 40 m, e o
   satélite o mostra deslocado (0,14; 0,08) por metro de altura.
   · A PISTA azul de atletismo tem nove raias, e entre ela e os degraus das laterais há um pátio de 23 m (a versão anterior tinha as
     arquibancadas coladas na pista): embaixo ficam as raias de salto, em cima os bancos. Atrás de cada gol, o escudo de 15 m;
   · OS DOIS LATERAIS em dois anéis, com os camarotes no meio: o de baixo salpicado, do branco pro preto; o de cima do LESTE em blocos
     pretos e brancos com escudo, B, F, R, escudo; o do OESTE preto com as escadas brancas e os dois escudos;
   · O NORTE preto e o SUL branco salpicado (a visitante) têm um anel só e acabam baixos: por cima deles se vê a cidade;
   · O TELHADO branco, uma aba que cai pra fora, pendurado nos QUATRO ARCOS: em planta eles são retos, e de cada nó saem as escoras em V,
     pra dentro e pra fora. Cada arco nasce em pilares redondos de concreto com o anel da passarela, dois em cada canto;
   · A FACHADA é de galerias abertas de concreto, quatro andares nas pontas e seis nos laterais, com as costelas em pé e o térreo de
     janelinhas; as duas RAMPAS redondas do oeste, com o prédio no meio, e as duas compridas das pontas.
   ESTIMADO: as alturas. AS TORCIDAS: a visitante no Sul (o mapa de ingressos); a Fúria Jovem no Norte e a Torcida Jovem no Leste (escolhas
   minhas, sem fonte). */
import { CURVA, PE, noAng, POLI, dentro } from '../medir.mjs';
const RAD = Math.PI / 180;
const BR = '#eceeec', BR2 = '#dfe1df', PT = '#292b30', PT2 = '#33353b', CINZA = '#7a7c80', CONC = '#cfcabd', CONC2 = '#bdb7a9', PATIO_C = '#66757f';
const sim = p => [...p, ...p.slice(0, -1).reverse().map(([u, v]) => [-u, v]), ...p.slice(1).map(([u, v]) => [-u, -v]), ...p.slice(1, -1).reverse().map(([u, v]) => [u, -v])];
/* a pista (de dentro e de fora), a frente dos degraus e, em esquadro com ela, os fundos de cada anel */
const PISTA = { a: 76.2, b: 36, r: 36 }, FORAP = { a: 86.6, b: 46.4, r: 46.4 };
const FR = CURVA(sim([[92, 0], [91.4, 15], [88.4, 32], [83, 46], [77.6, 54.2], [70, 60], [60, 64.4], [43, 68], [20, 69.6], [0, 69.7]]), 92, 70);
const fora = (ang, d, c = FR) => { const [x, y] = noAng(c, ang), p = noAng(c, ang - 2), q = noAng(c, ang + 2), L = Math.hypot(q[0] - p[0], q[1] - p[1]); return [x + (q[1] - p[1]) / L * d, y - (q[0] - p[0]) / L * d]; };
const OFF = (d, dn = d) => POLI(Array.from({ length: 120 }, (_, i) => fora(i * 3, d + (dn - d) * Math.abs(Math.cos(i * 3 * RAD)) ** 2)), 92 + dn, 69.7 + d);
const L = OFF(13.6), K = OFF(15.6), F = OFF(40), FIM = OFF(26);
const LO = [36, 144], LL = [216, 324], NO = [-29.4, 29.4], SU = [150.6, 209.4], ak = a => PE(K, fora(a, 15.6)), al = a => PE(L, fora(a, 13.6));
/* o escudo: a borda, o miolo e a estrela, num quadro de -1 a 1 (a ponta pra baixo) */
const ESC = [[-0.86, 0.9], [-0.42, 0.98], [0, 0.86], [0.42, 0.98], [0.86, 0.9], [0.92, 0.3], [0.74, -0.3], [0.4, -0.76], [0, -1.02], [-0.4, -0.76], [-0.74, -0.3], [-0.92, 0.3]];
const ESTRELA = (r, y0 = 0.05) => Array.from({ length: 10 }, (_, i) => { const a = Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.42 : r; return [q * Math.cos(a), y0 + q * Math.sin(a)]; });
const k = (p, f, y0 = 0) => p.map(([x, y]) => [x * f, y * f + y0]), MI = k(ESC, 0.82, 0.01), ES = ESTRELA(0.62);
const escudo = (x, y) => dentro(ES, x, y) ? BR : dentro(MI, x, y) ? PT : dentro(ESC, x, y) ? BR : null;
/* o anel de baixo dos laterais: branco na frente, escurecendo até o preto, salpicado */
const CADEIRA = { normal: true, corredor: 0, escadaNaBorda: true, larguraEscada: 1.2, corEscada: '#c3c5c3', corEspelhoEscada: '#a9aba9', corLado: CONC, corFachada: CONC, passoFileira: 0.86, celula: 0.6 };
const INFERIOR = { ...CADEIRA, padrao: 'degrade', cores: [BR, BR, BR2, '#c9cbcd', '#6d7076', PT, PT], mistura: 1.2 };
const divide = ([a, b], n, f) => Array.from({ length: n }, (_, i) => f(a + (b - a) * i / n, a + (b - a) * (i + 1) / n, i, n));
const boca = (cor, par, f = 0.42) => ({ vomitorios: { em: [0.5], f, larg: 3.2, fundo: 3.2, cor, corParapeito: par } });
const LAT = arco => divide(arco, 12, (de, ate, i) => ({ de, ate, ...INFERIOR, escadaNaBorda: i > 0, vomitorios: false, ...(i % 2 ? boca(CINZA, '#d9dad6', 0.5) : {}) }));
/* o Leste Superior, do sul pro norte: preto, branco, escudo, branco, R, branco, F, branco, B, branco, escudo, branco, preto */
const PRETO = { ...CADEIRA, cor: PT, cor2: PT2, padrao: 'mosaico', mistura: 0.16, vomitorios: false }, CLARO = { ...CADEIRA, cor: BR, cor2: BR2, padrao: 'mosaico', mistura: 0.14 };
const esc = { celula: 0.5, passoFileira: 0.62, pinta: (x, y) => escudo((x - 0.5) * 2.5, (y - 0.5) * 2.36) };
const LESTE = (() => { const seq = ['', 'b', '★', 'b', 'R', 'b', 'F', 'b', 'B', 'b', '★', 'b', ''], larg = seq.map(t => t === 'b' ? 1 : 2.1), tot = larg.reduce((x, y) => x + y), a0 = ak(LL[0]), a1 = ak(LL[1]);
  let a = a0; return seq.map((t, i) => { const de = a, ate = a + (a1 - a0) * larg[i] / tot; a = ate;
    return t === 'b' ? { de, ate, ...CLARO, ...boca(CINZA, BR, 0.3) } : { de, ate, ...PRETO, escadaNaBorda: i > 0, ...(t === '★' ? esc : t ? { texto: t, corTexto: BR, textoLargura: 0.62, textoAltura: 0.74 } : {}) }; }); })();
const OESTE = (() => { const seq = ['', '', '★', '', '', 'T', '', '', '★', '', ''], larg = seq.map(t => t === '★' ? 1.7 : 1), tot = larg.reduce((x, y) => x + y), a0 = ak(LO[0]), a1 = ak(LO[1]);
  let a = a0; return seq.map((t, i) => { const de = a, ate = a + (a1 - a0) * larg[i] / tot; a = ate; return t === 'T' ? { de, ate, ...CLARO, vomitorios: false } : { de, ate, ...PRETO, escadaNaBorda: i > 0, corEscada: BR, corEspelhoEscada: '#cfd1cf', ...(t ? esc : boca('#16171a', PT, 0.3)) }; }); })();
const NORTE = divide(NO, 8, (de, ate, i) => ({ de, ate, ...PRETO, fora: FIM, h: [2.6, 15.6], escadaNaBorda: i > 0, corEscada: BR, corEspelhoEscada: '#cfd1cf', ...(i % 2 ? boca(CINZA, PT, 0.5) : {}), paredeAtras: true, parapeito: 1.2 }));
const SUL = divide(SU, 8, (de, ate, i) => ({ de, ate, ...CADEIRA, fora: FIM, h: [2.6, 15.6], padrao: 'degrade', cores: [BR, BR, BR2, '#a9abad', BR, '#5f6268', BR, PT], mistura: 1.5, escadaNaBorda: i > 0, vomitorios: false, ...(i % 2 ? boca(CINZA, BR, 0.5) : {}), paredeAtras: true, parapeito: 1.2 }));
const PISO = (de, ate) => ({ de, ate, tipo: 'passagem', cor: '#9a9893' });

/* O TELHADO: a beira de fora e a da abertura, já sem o deslocamento da altura */
const ABA = CURVA(sim([[148.5, 0], [146.6, 24], [140, 50], [127.5, 75], [113, 91], [93, 103], [74, 110], [42, 116], [0, 118.6]]), 149, 119);
const VAO = CURVA(sim([[98.7, 0], [96.4, 18], [90.4, 34.6], [84, 45], [77, 53.4], [69, 59.6], [59, 64], [48, 66.2], [30, 68.4], [0, 69.4]]), 99, 70);
const CORTE = OFF(41.4, 30);
const CIMA = 45, MEIO = 40.6, BAIXO = 35.6;

/* A FACHADA: o contorno das galerias (o fundo dos laterais no alto, o das pontas embaixo) e as costelas */
const G0 = OFF(37, 28), G1 = OFF(42, 34);
const COSTELAS = Array.from({ length: 84 }, (_, i) => i * 360 / 84).map(a => { const lat = Math.abs(Math.sin(a * RAD)) > 0.6, alto = lat ? 31 : 16.4, p = noAng(G1, a, -3), q = noAng(G1, a, 0.6); return { de: p, ate: q, esp: 0.7, cor: CONC, perfil: [[0, 0], [3.4, 0], [4.2, alto * 0.5], [4.4, alto], [2, alto], [1.4, alto * 0.4]] }; });
const gal = (de, ate, pisos, topo) => ({ de, ate, passo: 2, dentro: G0, fora: G1, pisos, esp: 0.9, guarda: 1.3, cor: CONC, corPiso: '#a9a498', corFundo: '#4c4a46', topo, faixas: [[0, 4.4, CONC, 0.4], [1.7, 2.7, '#5a5f63', 0.3]] });

/* AS RAMPAS: anéis de laje empilhados, com o furo no meio e a guarda clara */
const roda = (cu, cv, rx, ry, n = 28) => Array.from({ length: n }, (_, i) => { const a = i * 2 * Math.PI / n, c = Math.cos(a), s = Math.sin(a), e = 0.55; return [cu + Math.sign(c) * Math.abs(c) ** e * rx, cv + Math.sign(s) * Math.abs(s) ** e * ry]; });
const circ = (cu, cv, r, n = 28) => Array.from({ length: n }, (_, i) => [cu + r * Math.cos(i * 2 * Math.PI / n), cv + r * Math.sin(i * 2 * Math.PI / n)]);
const RAMPA = (cu, cv, f, alt) => alt.flatMap((y, i) => [{ pontos: f(cu, cv, 0), furo: f(cu, cv, 1), y: y - 0.6, h: 0.6, cor: i === alt.length - 1 ? '#a9a295' : '#8f897d', cobertura: false }, { pontos: f(cu, cv, 0), furo: f(cu, cv, 2), y: y - 0.8, h: 2, cor: CONC, cobertura: false }]);
const REDONDA = (cu, cv, k) => circ(cu, cv, [20.5, 8.4, 20][k]), LONGA = (cu, cv, k) => k === 1 ? roda(cu, cv, 4.4, 34) : roda(cu, cv, [12, 0, 11.5][k], [41, 0, 40.5][k]);

/* O ESCUDO na pista: chapas finas, a ponta pro gol */
const CHAO = s => { const [cu, e] = [s * 72.6, 8.2], g = p => p.map(([x, y]) => [cu + s * y * e, x * e * 0.94]); return [[ESC, 1.06, '#3c464f'], [ESC, 1, '#e9e4d6'], [ESC, 0.82, '#3c464f'], [ES, 1, '#e9e4d6']].map(([p, f, cor], i) => ({ pontos: g(k(p, f)), y: 0.09 + i * 0.03, h: 0.03, cor, cobertura: false, sombra: false })); };
const plano = (u0, u1, v0, v1, cor, y = 0.1) => ({ pontos: [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], y, h: 0.03, cor, cobertura: false, sombra: false });
const banco = (u, w) => [{ u, v: 53.2, w, d: 2, h: 0.2, y: 2.1, cor: '#f1f2f0' }, { u, v: 54.1, w, d: 0.2, h: 2.1, cor: '#1f2125' }];
const ARCO = (de, ate, topo, nn) => ({ de, ate, pe: 47, topo, inclina: 2, base: 43, n: 24, esp: 1.9, escoras: { n: nn, abre: 4.4, pes: [[17, 43.4], [-17, 38.6]], esp: 0.7 }, pilar: { r: 2.9, cor: '#d9d5c9' } });

/* A PRAÇA DO OESTE e a entrada, pelo satélite e pelas fotos da lista (26/12/2026): o tijolo listrado que desce até o prédio, a MARQUISE branca
   abaulada sobre treliça, as catracas, os muros de azulejo e as duas estátuas */
const PRACA = [[-36, 206], [36, 206], [38, 190], [48, 168], [46, 156], [18, 156], [6, 166], [-6, 166], [-14, 156], [-28, 156], [-36, 180]];
const MARQUISE = [[0.2, '#eef0ef'], [-0.25, '#b9b4ab']].map(([d, cor]) => ({ cor, malha: Array.from({ length: 13 }, (_, i) => { const x = -26 + i * 4.3, k = 1 - ((i - 6) / 6) ** 2; return Array.from({ length: 7 }, (_, j) => { const f = j / 6 * 2 - 1; return [x, 222 + f * (3.4 + 2.2 * k), 5.6 + 0.9 * k - 0.9 * f * f + d]; }); }) }));
const FAIXA_O = [[-10, 'SETOR OESTE', '#eceeed', '#33383d'], [0, 'NILTON SANTOS', '#3d4349', '#f1f2f0'], [10, 'SETOR OESTE', '#eceeed', '#33383d']];
const ENTRADA = [...[-24, -12, 12, 24].flatMap(u => [219.4, 224.8].map(v => ({ u, v, w: 0.5, d: 0.5, h: 5.6, cor: '#f1f2f1' }))), ...[219.4, 224.8].flatMap(v => Array.from({ length: 16 }, (_, i) => ({ u: -22.5 + i * 3, v, w: 3, d: 0.2, h: 0.9, y: 4.7, xis: { n: 1, colunas: 1, esp: 0.12 }, cor: '#f1f2f1' }))), ...FAIXA_O.map(([u, texto, cor, corTexto]) => ({ u, v: 226, w: 0.2, d: 9.8, h: 1.1, y: 3.9, giro: 90, cor, texto, textoFace: true, corTexto, textoAltura: 0.6, textoLargura: 0.76 })),
  ...[-20, -7.6, 7.6, 20].map(u => ({ u, v: 222, w: 3.6, d: 2.6, h: 3, cor: '#e6e6e3' })), { u: 0, v: 222, w: 44, d: 0.2, h: 2.8, cor: '#4b5257' }, ...[-34, 34].map(u => ({ u, v: 222, w: 16, d: 0.15, h: 2.4, cor: '#8a9094' })), ...Array.from({ length: 11 }, (_, i) => ({ u: 0, v: 160 + i * 4.2, w: i < 2 ? 30 : 74, d: 0.5, h: 0.04, y: 0.1, cor: '#d6b9a9' })), { u: 0, v: 184, w: 13, d: 40, h: 0.05, y: 0.1, cor: '#c9bda4' },
  /* os degraus de fora e as estátuas nos pedestais */
  ...[0, 1, 2, 3].map(k => ({ u: 0, v: 231 + k * 1.1, w: 50, d: 1.1, h: 0.9 - k * 0.2, cor: k % 2 ? '#b5a78f' : '#c4b69d' })), ...[-12, 11].flatMap(u => [{ u, v: 238.4, w: 5, d: 4, h: 1.4, cor: '#b3aea2' }, { u, v: 238.4, w: 2.4, d: 2, h: 2, y: 1.4, cor: '#a7a297' }, { u, v: 238.4, w: 0.9, d: 0.6, h: 1.2, y: 3.4, cor: '#4a5552' }, { u, v: 238.4, w: 1.1, d: 0.6, h: 1, y: 4.6, cor: '#4a5552' }, { u, v: 238.4, w: 0.45, d: 0.45, h: 0.5, y: 5.6, redondo: true, cor: '#4a5552' }]), ...[-29, 32].map(u => ({ u, v: 199, w: 5.6, d: 5.4, h: 3, cor: '#eceded' }))];

export default {
  id: 'estadio-nilton-santos', nome: 'Nilton Santos', clubes: ['botafogo'], norte: 25.6, vazado: 0.14, folga: 20,
  chao: { cor: '#8f887d', esplanada: { a: 172, b: 142, forma: 'elipse' }, corEsplanada: '#a9a093' },
  campo: { corMargem: '#79a8d6', corFosso: PATIO_C, pista: { dentro: PISTA, fora: FORAP, cor: '#5b8fca', raias: 9 } },
  corMureta: CONC, corPiso: PATIO_C, alambrado: false, muro: { cor: CONC },
  aneis: [
    { dentro: FORAP, fora: FR, trechos: [{ de: 0, ate: 360, tipo: 'passagem', cor: PATIO_C }] },
    /* O ANEL DE BAIXO: os dois laterais (Inferior), o Norte e o Sul, separados nos cantos por uma fresta */
    { dentro: FR, fora: L, h: [2.6, 9.2], normal: true, trechos: [...NORTE, PISO(NO[1], LO[0]), ...LAT(LO), PISO(LO[1], SU[0]), ...SUL, PISO(SU[1], LL[0]), ...LAT(LL), PISO(LL[1], NO[0] + 360)] },
    /* A FAIXA DE CAMAROTES de vidro, entre os dois anéis dos laterais */
    { dentro: L, fora: K, h: [10, 12.4], fileiras: 2, corredorFrente: 0, vomitorios: false, semCadeiras: true, passoFileira: 1, corMureta: CONC, trechos: [
      { de: al(LO[0]), ate: al(LO[1]), normal: true, cor: '#2f3a3a', cor2: '#3c4a46', padrao: 'mosaico', mistura: 0.3, corredor: 0 }, { de: al(LO[1]), ate: al(LL[0]), tipo: 'vazio' }, { de: al(LL[0]), ate: al(LL[1]), normal: true, cor: '#2f3a3a', cor2: '#3c4a46', padrao: 'mosaico', mistura: 0.3, corredor: 0 }, { de: al(LL[1]), ate: al(LO[0]) + 360, tipo: 'vazio' }] },
    /* O ANEL DE CIMA dos laterais: o Oeste e o Leste Superior */
    { dentro: K, fora: F, h: [13.8, 32], corredorFrente: 1.2, frenteDe: 12.4, corMureta: CONC, fundoLaje: { esp: 1, cor: '#8d887c' }, trechos: [
      ...OESTE, { de: ak(LO[1]), ate: ak(LL[0]), tipo: 'vazio' }, ...LESTE, { de: ak(LL[1]), ate: ak(LO[0]) + 360, tipo: 'vazio' }].map(t => t.tipo ? t : { ...t, paredeAtras: true, parapeito: 1.4, paredeDe: 30 }) }
  ],
  coberturasAnel: [
    { fora: ABA, dentro: CORTE, h: BAIXO, cai: BAIXO - MEIO, n: 72, cor: '#f1efea', cor2: '#e8e6e0', corBaixo: '#a9a59b', opaca: true, nervuras: false, bordaFora: { larg: 2, cor: '#dcd9d1' } },
    { fora: CORTE, dentro: VAO, h: MEIO, cai: MEIO - CIMA, n: 72, cor: '#f1efea', cor2: '#e8e6e0', corBaixo: '#a9a59b', nervuras: false, bordaDentro: { larg: 1.8, cor: '#c9cbcd' } }
  ],
  arcos: [ARCO([-112.6, 92.6], [112.6, 92.6], 78, 12), ARCO([112.6, -92.6], [-112.6, -92.6], 78, 12), ARCO([123.6, 81], [123.6, -81], 72, 9), ARCO([-123.6, -81], [-123.6, 81], 72, 9)],
  fachada: { cor: CONC, galerias: [gal(38, 142, [6, 11, 16, 21, 26, 31], 31), gal(218, 322, [6, 11, 16, 21, 26, 31], 31), gal(-38, 38, [6, 11, 16.2], 16), gal(142, 218, [6, 11, 16.2], 16)] },
  laminas: COSTELAS, lonas: MARQUISE,
  telhados: [...CHAO(1), ...CHAO(-1),
    /* o chão azul: a reta dos cem metros, o retângulo dos saltos com as duas pistas, os bolsos atrás dos gols e a grama sintética */
    plano(-67, 60, 46.2, 47.2, '#5b8fca'), plano(-49.4, 49, -60.2, -46.4, '#6d9ed4'), ...[[-39, 30, -53.4], [-27, 42, -57.8]].map(([a, b, v]) => plano(a, b, v - 0.55, v + 0.55, '#4b7fb8', 0.13)), ...[[60.4, 65.4, 4.8, 29.6], [-65.4, -60.4, 4.8, 29.6]].map(([a, b, c, d]) => plano(a, b, c, d, '#4b9a45', 0.13)), ...[59.6, 66.8, -59.6, -66.8].map(u => plano(u - 0.55, u + 0.55, -24, 24, '#5b8bc0', 0.11)),
    ...RAMPA(-50.6, 137.4, REDONDA, [3, 7.6, 12.2, 16.8]), ...RAMPA(50.4, 137.4, REDONDA, [3, 7.6, 12.2, 16.8]), ...RAMPA(154.6, -1.6, LONGA, [4, 9, 13.6]), ...RAMPA(-151.6, -1.6, LONGA, [4, 9, 13.6]),
    /* as pontes das rampas até as galerias e o prédio do oeste */
    ...[[-58, -43], [43, 58]].map(([a, b]) => ({ pontos: [[a, 104], [b, 104], [b, 120], [a, 120]], y: 11, h: 0.6, cor: '#b9b3a6', cobertura: false })), { pontos: [[-11, 121], [19, 121], [19, 156], [-11, 156]], y: 0, h: 19, cor: '#e9e6de', cobertura: false }, { pontos: [[-10.4, 121.6], [18.4, 121.6], [18.4, 155.4], [-10.4, 155.4]], y: 19, h: 0.2, cor: '#7d6f62', cobertura: false },
    /* a portaria branca do canto sudeste */
    { pontos: [[112, -100], [124, -88], [134, -98], [122, -110]], y: 5, h: 0.6, cor: '#eceae3', cobertura: false }],
  blocos: [
    ...ENTRADA,
    ...banco(-22, 14), ...banco(24.4, 14), ...banco(-8.6, 3), ...banco(9.4, 3), { u: 0.6, v: 62, w: 5, d: 10, h: 0.14, y: 0.12, cor: '#8fb2d2' }, { u: 0.6, v: -62.6, w: 3.4, d: 8, h: 0.14, y: 0.12, cor: '#8fa6bd' },
    ...[[-55, 34], [-55, 15], [-55, -11.4], [-55, -30], [55.6, 33], [55.6, 14.6], [55.6, -13], [55.6, -31]].map(([u, v]) => ({ u, v, w: 1.8, d: 1.8, h: 0.5, cor: '#eef0ee' })),
    /* os dois telões, pendurados no telhado atrás dos gols, e o placar do alto do oeste */
    ...[-1, 1].map(s => ({ u: s * 112, v: 0, w: 1.6, d: 20, h: 7, y: 27, cor: '#16171a', cobertura: true })), { u: 0, v: 108.4, w: 12, d: 0.8, h: 2.6, y: 32.6, cor: '#1b1c20' },
    ...[-14.4, -7, 0.6, 8.2, 15.6].flatMap(u => [5, 9, 13].map(y => ({ u: 4 + u * 0.8, v: 156.1, w: 4, d: 0.2, h: 1.6, y, cor: '#4b5257' }))),
    ...[[116, -98], [124, -92], [128, -98], [120, -106]].map(([u, v]) => ({ u, v, w: 0.6, d: 0.6, h: 5, cor: '#d9d5c9' }))
  ],
  vista: [0, 24, 96, 0, 10, -80, 78],
  entorno: [
    /* à esquerda, as praças de tijolo; à direita, o estacionamento e o campo de treino; embaixo, a pista azul de aquecimento */
    { tipo: 'piso', pts: [[-150, 160], [-80, 160], [-76, 118], [-140, 84], [-170, 100]], padrao: 'liso', cor: '#a4584c' }, { tipo: 'piso', pts: [[-170, -40], [-150, -60], [-118, -110], [-160, -110]], padrao: 'liso', cor: '#a4685c' }, { tipo: 'piso', pts: [[76, 146], [130, 104], [180, 104], [180, 40], [146, 40], [118, 90], [76, 118]], padrao: 'liso', cor: '#97908a' }, { tipo: 'piso', pts: [[-30, 156], [-14, 156], [-14, 122], [-30, 122]], padrao: 'liso', cor: '#a4584c' }, { tipo: 'piso', pts: [[22, 156], [30, 156], [30, 122], [22, 122]], padrao: 'liso', cor: '#a4584c' },
    { tipo: 'piso', pts: [[60, -122], [180, -122], [180, -200], [60, -200]], padrao: 'liso', cor: '#6d9ed4' }, { tipo: 'grama', u: 122, v: -164, w: 96, d: 56, cor: '#3f8a45' }, { tipo: 'grama', u: 158, v: -92, w: 36, d: 34, cor: '#2f6b4a' },
    { tipo: 'estacionamento', u: 142, v: 84, w: 44, d: 30, cheio: 0.4, cor: '#97908a' }, { tipo: 'ruas', cor: '#77767a', lista: [[24, [[226, -250], [226, 250]]], [12, [[-200, -250], [-194, 250]]]] },
    { tipo: 'arvores', pts: [[-104, -104, 9], [-90, -116, 10], [-76, -124, 9], [-120, -98, 7], [-130, 128, 7], [-112, 140, 7], [-108, 100, 6], [164, 64, 9], [172, 56, 8], [-60, -134, 8], [-40, -138, 7], [100, 140, 6]] },
    { tipo: 'predio', u: -98, v: 224, w: 54, d: 24, h: 10, cor: '#8f3f27', cor2: '#c98f86' }, { tipo: 'piso', pts: PRACA, padrao: 'liso', cor: '#a4584c' }, { tipo: 'piso', pts: [[-36, 206], [36, 206], [36, 262], [-64, 262]], padrao: 'liso', cor: '#c4b59b' }, { tipo: 'piso', pts: [[54, 172], [104, 172], [104, 250], [54, 250]], padrao: 'liso', cor: '#97908a' }, { tipo: 'grama', u: -64, v: 184, w: 44, d: 26, cor: '#5b8a48' }, { tipo: 'piso', pts: [[-76, 196], [-59, 188], [-67, 172], [-84, 180]], padrao: 'liso', cor: '#b5a57f' }, { tipo: 'arvores', pts: [[-50, 172, 12], [44, 236, 7], [42, 222, 7], [50, 196, 6], [52, 180, 6], [86, 160, 10], [-88, 212, 5], [-80, 214, 5]] }, { tipo: 'casas', u: -40, v: -190, nu: 10, nv: 3, passo: 15 }, { tipo: 'casas', u: -225, v: 0, nu: 2, nv: 14, passo: 15 }
  ],
  jogo: { mandante1: [172, 202], mandante2: [67, 97], mandante3: [99, 129], visitante: [5, 28], tunelMandante: 0, tunelVisitante: 180, folgaPM: 5,
          fracao: { mandante1: 0.45, mandante2: 0.68, mandante3: 0.68, visitante1: 0.45, visitante2: 0.45, visitante3: 0.45 },
          torcidas: { furia_jovem_botafogo: 'mandante1', torcida_jovem_botafogo: 'mandante2' } }
};
