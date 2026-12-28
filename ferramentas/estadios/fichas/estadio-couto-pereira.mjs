/* COUTO PEREIRA (Major Antônio Couto Pereira — Coritiba, Curitiba) — refeito em 24/12/2026 pelas fotos do dono (seis de
   dentro e quatro de fora que valem; as duas de fora da Mauá sem telhado são do estádio antigo e ficaram de fora) e pelo
   satélite no quadro da ficha (`norte: 309.4`, o meio do campo no círculo central). O campo é noroeste-sudeste; no quadro:
   · EM CIMA, a SOCIAL — o Setor Evangelino da Costa Neves, a arquibancada do CFC (o mapa e as fotos: antes a ficha dizia
     que esta era a Mauá). Dois lances de cadeira em blocos verdes e brancos; no de cima o C F C (o C branco no verde, o F
     verde no branco) e a tribuna de cadeira vinho no alto do meio; atrás, o vidro dos camarotes. O telhado escuro de chapa
     dobrada só cobre o lance de cima: a beira da frente sobe no meio (em asa de gaivota) e leva a fileira de refletores; por
     baixo, nove painéis, cinza e verde-escuro, um sim um não; o fundo é curvo (77 m nas pontas, 88 m no meio). Uma torre de
     concreto em cada ponta, com o painel verde virado pro campo e os refletores em cima.
   · EMBAIXO, a MAUÁ — as Cadeiras Mauá, colada na Rua Mauá: os dois lances de cadeira cinza-azulada, a faixa
     verde na frente do de cima, o muro branco com o CORITIBA FOOT BALL CLUB e o escudo na ponta, o vidro dos camarotes e, na
     ponta da direita, a caixa de vidro (o nome de patrocinador do setor, pintado no muro, não entra). O telhado é uma laje clara e reta, com a metade da frente mais escura, a testeira branca e as treliças de
     aço por baixo e a fileira de luzes na beira da frente, de u −52 a 53 e de v −47 a −75,8. Um poste de refletor atrás de
     cada ponta.
   · AS DUAS CURVAS: arquibancada de CONCRETO, sem cadeira, em três lances com duas galerias (o público entra pela galeria e
     sobe ou desce pelas bocas); as escadas e as divisas pintadas de verde, a frente de cada lance escura embaixo (o vão da
     galeria) e verde em cima; em cima, a marquise de concreto pintada de verde. Perto da Mauá as pontas das curvas têm a
     mesma cadeira cinza-azulada dela. Por fora, o térreo de azulejo cinza com os pilares verdes, a faixa verde, a fileira de
     janelas, a faixa branca (com o escudo e o ESTÁDIO MAJOR ANTÔNIO COUTO PEREIRA na curva da direita, virado pro
     estacionamento) e a estrutura verde do lance de cima. O telão fica no alto da curva da esquerda, do lado da Mauá.
   AS MEDIDAS (o satélite; as partes altas aparecem deslocadas pra baixo e pra esquerda, uns 0,3 m pra cada metro de altura,
   então o que é alto foi medido pela média dos dois lados ou pelo contorno do mapa): a frente das curvas a 90,4 m do meio, o
   fim do lance de baixo a 94,6, a 1ª galeria até 95,9, o lance do meio até 100,6, a 2ª galeria até 101,6, o lance de cima
   até 111,2 e a marquise até 115 m; os cantos são concêntricos, centrados em (±42, ±6). A social começa a 45,5 m do meio,
   de u −56,75 a 56,75; a Mauá também a 45,5, de u −70 a 70. */
import OSM from '../arredores/estadio-couto-pereira.osm.mjs';
const RAD = Math.PI / 180;
const A = (u, v) => (Math.atan2(v, u) / RAD + 360) % 360;

/* AS CORES (as fotos de dentro) */
const BR = '#eceeea', BR2 = '#dfe2dd';                  /* a cadeira branca da social */
const VD = '#2e8a6c', VD2 = '#287c61';                  /* a cadeira verde da social */
const AZ = '#cdd5de', AZ2 = '#a9b5c2';                  /* a cadeira cinza-azulada da Mauá e das pontas das curvas */
const VINHO = '#6b2c31';                                /* a tribuna */
const CONC = '#bfc1ba', CONC2 = '#b4b6af', ESPELHO = '#a5a7a0';   /* o concreto das curvas */
const VERDE = '#2e6a55', VERDE_VIVO = '#33914b', ESCURO = '#262b29', GALERIA_PISO = '#5c615d';

/* AS CURVAS: os contornos de dentro pra fora (raio a partir do centro do canto, em ±42, ±6) — a frente, o fim do lance de
   baixo, o fim da 1ª galeria, o do lance do meio, o da 2ª galeria e o do lance de cima; a marquise vai até 73 */
const CC = 42, CV = 6, RAIO = [48.4, 52.6, 53.9, 58.6, 59.6, 69.2], R_MARQUISE = 73;
const C = RAIO.map(r => ({ a: CC + r, b: CV + r, r }));
/* o ângulo (visto do meio do campo) do ponto de raio r na direção fi a partir do centro do canto */
const fim = (r, fi) => { const cu = Math.cos(fi * RAD) >= 0 ? CC : -CC, cv = Math.sin(fi * RAD) >= 0 ? CV : -CV; return A(cu + r * Math.cos(fi * RAD), cv + r * Math.sin(fi * RAD)); };
/* o ângulo do ponto do contorno de raio r que fica na reta u (em cima ou embaixo) */
const naReta = (r, u, cima) => { const du = Math.abs(u) - CC, v = CV + Math.sqrt(r * r - du * du); return A(u, cima ? v : -v); };
/* ONDE CADA CURVA ACABA: do lado da social, na reta u = ±56,75, onde a social acaba (no satélite a frente da curva começa
   em ±57,5: o vão de 0,75 m da escada verde não entra, pra arquibancada ser um chão só); do lado da Mauá, na reta u = ±70, onde a Mauá acaba e a frente dela encontra a da curva. A cadeira da Mauá entra na curva até a
   direção −32° (direita) e 212° (esquerda) a partir do centro do canto */
const SOCIAL_U = 56.75, VAO_U = 56.75, MAUA_U = 70, AZ_DIR = -32, AZ_ESQ = 212;
/* os trechos das duas curvas num anel cujo contorno de dentro tem raio r: `conc` é o concreto, `cad` a ponta de cadeira */
const curvas = (r, conc, cad) => [
  { de: naReta(r, MAUA_U, false) - 360, ate: fim(r, AZ_DIR) - 360, ...cad }, { de: fim(r, AZ_DIR) - 360, ate: naReta(r, VAO_U, true), ...conc },
  { de: naReta(r, -VAO_U, true), ate: fim(r, AZ_ESQ), ...conc }, { de: fim(r, AZ_ESQ), ate: naReta(r, -MAUA_U, false), ...cad }];
/* o degrau de concreto (sem cadeira), com a escada verde a cada 16 m e as bocas logo atrás da frente do lance */
const DEGRAU = { semCadeiras: true, padrao: 'mosaico', cor: CONC, cor2: CONC2, mistura: 0.35, corEspelho: ESPELHO, corredor: 16, corEscada: VERDE, vomitorios: false };
const BOCAS = { vomitorios: { f: 0.12, cada: 1, larg: 2.4, fundo: 2.4 } };
const CADEIRA_AZ = { padrao: 'mosaico', cor: AZ, cor2: AZ2, mistura: 0.4, corredor: 13, corEscada: '#e6e9ea', vomitorios: false };
const GALERIA = alt => ({ tipo: 'passagem', alt, cor: GALERIA_PISO });

/* AS DUAS RETAS (contorno reto, a coluna sai em pé): cada nível com a frente e o fundo; `b` em módulo */
const reta = b => ({ a: 120, b, r: 2 });
const SOCIAL = (v0, v1, u0, u1) => ({ de: A(u0, v0), ate: A(u1, v0), dentro: reta(v0), fora: reta(v1) });
const MAUA = (v0, v1, u0 = -MAUA_U, u1 = MAUA_U) => ({ de: A(u0, -v0), ate: A(u1, -v0), dentro: reta(v0), fora: reta(v1) });
const BLOCO = cor => ({ cor, cor2: cor === BR ? BR2 : VD2, padrao: 'mosaico', mistura: 0.25, corredor: 0, escadaNaBorda: true, corEscada: '#d3d7d3', vomitorios: false });
/* o lance de baixo da social: branco, verde, branco, o verde comprido do meio (com o túnel e os bancos na frente), branco,
   verde, branco */
const SOCIAL_BAIXO = [[SOCIAL_U, 48.5, BR], [48.5, 35, VD], [35, 20.5, BR], [20.5, -20.5, VD], [-20.5, -35, BR], [-35, -48.5, VD], [-48.5, -SOCIAL_U, BR]]
  .map(([u0, u1, cor]) => ({ ...SOCIAL(45.5, 53, u0, u1), h: [1.2, 4.6], corredorFrente: 1.2, ...BLOCO(cor) }));
/* o lance de cima da social: branco, verde, branco, C, F, C, branco, verde, branco (de quem olha do campo, da esquerda pra
   direita: u crescendo). A tribuna vinho nas três últimas fileiras, de u −10 a 8,6; atrás, o muro claro, o vidro escuro dos
   camarotes e a parede branca até o telhado */
const tribuna = (u0, u1) => (x, y) => { const u = u0 + (u1 - u0) * x; return y > 0.85 && u > -10 && u < 8.6 ? (Math.floor(x * 400) % 3 ? VINHO : '#5a2428') : null; };
const CAMAROTES = { paredeAtras: true, parapeito: 5, faixasFundo: [[16.4, '#e6e9e6'], [19, '#1f2a2b'], [99, '#e1e4e1']], montantes: { cada: 3.5, cor: '#d8dad5' } };
const SOCIAL_CIMA = [[SOCIAL_U, 45.6, BR], [45.6, 31.5, VD], [31.5, 17.4, BR], [17.4, 5.4, 'C'], [5.4, -6.9, 'F'], [-6.9, -18.8, 'C'], [-18.8, -33, BR], [-33, -47.5, VD], [-47.5, -SOCIAL_U, BR]]
  .map(([u0, u1, cor]) => { const base = { ...SOCIAL(55, 71, u0, u1), h: [6.6, 15.4], corredorFrente: 0, ...CAMAROTES };
    if (cor === 'C') return { ...base, ...BLOCO(VD), texto: 'C', corTexto: BR, textoLargura: 0.74, textoAltura: 0.74, pinta: tribuna(u1, u0) };
    if (cor === 'F') return { ...base, ...BLOCO(BR), texto: 'F', corTexto: VD, textoLargura: 0.7, textoAltura: 0.74, pinta: tribuna(u1, u0) };
    return { ...base, ...BLOCO(cor) }; });
/* a Mauá: o muro branco atrás do lance de cima (onde vai o letreiro), o vidro dos camarotes e a parede branca */
const MAUA_FUNDO = { paredeAtras: true, parapeito: 6, faixasFundo: [[16.8, '#eef0ee'], [19.6, '#263236'], [99, '#e9ecea']], montantes: { cada: 4, cor: '#dfe2e1' } };

/* A FACHADA DAS CURVAS (a foto de perto e a aérea): o térreo de azulejo cinza recuado com os pilares verdes, a faixa verde do
   primeiro piso, a fileira de janelas, a faixa branca e, em cima, a estrutura verde do lance de cima; a parede passa 2,4 m da
   última fileira (o fundo escuro da galeria de cima, debaixo da marquise) */
const FACHADA = { paredeAtras: true, parapeito: 2.4, terreo: { ate: 4, recuo: 1.2, cor: '#c3c7c4', corForro: '#2f8a4f', pilares: { passo: 6.5, larg: 0.9, cor: '#2f8a4f' } },
  faixasFundo: [[6.2, '#2f8a4f'], [8.2, '#56676b'], [12.6, '#eef0ec'], [99, '#2b5743']] };

/* AS COBERTURAS (o contorno do fundo lido raio a raio, e as divisas dos gomos a cada tantos metros da beira da frente) */
const POLI = pts => ({ forma: 'raios', a: 100, b: 70, raios: Array.from({ length: 720 }, (_, i) => { const t = i * 0.5 * RAD, dx = Math.cos(t), dy = Math.sin(t); let r = 0;
  for (let k = 0; k < pts.length; k++) { const [x1, y1] = pts[k], [x2, y2] = pts[(k + 1) % pts.length], ex = x2 - x1, ey = y2 - y1, den = dx * ey - dy * ex; if (Math.abs(den) < 1e-9) continue;
    const q = (x1 * ey - y1 * ex) / den, w = (x1 * dy - y1 * dx) / den; if (q > 0 && w >= 0 && w <= 1) r = Math.max(r, q); }
  return r; }) });
const DIV = (pts, passo) => { const out = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i], b = pts[i + 1], n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / passo));
  for (let k = i ? 1 : 0; k <= n; k++) out.push(A(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n)); } return out; };
/* O TELHADO DA SOCIAL: a beira da frente em v 54,2, de u −59,5 a 59,5; o fundo curvo; a frente a 26,2 m no meio e 22 nas pontas,
   o fundo a 21,2 e 19,8. Em cima, a chapa dobrada escura (o `bojo` faz a dobra de cada gomo); 0,45 m abaixo, o forro de nove
   painéis cinza e verde-escuro que se vê de dentro */
const SOC_FRENTE = 54.2, SOC_PONTA = 59.5;
const SOC_FUNDO = POLI([[SOC_PONTA, SOC_FRENTE], [SOC_PONTA, 79], [45, 83], [30, 86], [15, 87.6], [0, 88.2], [-15, 87.6], [-30, 86], [-45, 83], [-SOC_PONTA, 79], [-SOC_PONTA, SOC_FRENTE], [-SOC_PONTA, -20], [SOC_PONTA, -20]]);
const socU = ang => SOC_FRENTE / Math.tan(ang * RAD), socS = ang => Math.min(1, Math.abs(socU(ang)) / SOC_PONTA);
const socAlt = (ang, dh = 0) => [21.2 - 1.4 * socS(ang) ** 2 + dh, 26.2 - 4.2 * socS(ang) ** 2 + dh];
const socFrente = u => 26.2 - 4.2 * Math.min(1, Math.abs(u) / SOC_PONTA) ** 2;
const FRENTE_SOC = [[SOC_PONTA, SOC_FRENTE], [-SOC_PONTA, SOC_FRENTE]];
/* O TELHADO DA MAUÁ: a laje reta de u −52 a 53, da frente (v −47, 24,6 m) ao fundo (v −75,8, 23,6 m), em gomos de 7,5 m com a
   treliça por baixo de cada divisa e as duas de través */
const MAU_FUNDO = POLI([[53, -47], [53, -75.8], [-52, -75.8], [-52, -47], [-52, 20], [53, 20]]);

/* a marquise verde por cima do muro de trás de cada curva (do muro até 115 m do meio) */
const arco = (r, f0, f1) => Array.from({ length: 41 }, (_, i) => { const fi = f0 + (f1 - f0) * i / 40, cu = Math.cos(fi * RAD) >= 0 ? CC : -CC, cv = Math.sin(fi * RAD) >= 0 ? CV : -CV;
  return [cu + r * Math.cos(fi * RAD), cv + r * Math.sin(fi * RAD)]; });
/* (as pontas da marquise: a direção, a partir do centro do canto, em que o muro de trás da curva acaba) */
const dirDe = (u, v, cu, cv) => Math.atan2(v - cv, u - cu) / RAD;
const MQ = { cor: '#5f8c84', y: 20.8, h: 1.3, cobertura: false };
const MARQUISES = [
  { ...MQ, pontos: [...arco(R_MARQUISE, -54.7, 74.6), ...arco(RAIO[5], 74.6, -54.7)] },
  { ...MQ, pontos: [...arco(R_MARQUISE, 105.4, 234.7), ...arco(RAIO[5], 234.7, 105.4)] }];

/* o letreiro da fachada da curva da direita, na faixa branca, virado pro estacionamento: o escudo e o nome em dois pedaços
   (o muro é curvo; cada pedaço reto encosta nele pelas pontas) */
const naFachada = (fi, d, extra) => { const r = RAIO[5] + 0.18 + d * d / (8 * RAIO[5]); return { u: CC + r * Math.cos(fi * RAD), v: CV + r * Math.sin(fi * RAD), w: 0.3, d, giro: fi, textoFace: true, ...extra }; };
const LETREIRO_CURVA = [
  naFachada(17, 3.2, { h: 3.2, y: 8.9, cor: '#1f6a48', texto: 'CFC', corTexto: '#ffffff', textoAltura: 0.34, textoLargura: 0.62 }),
  naFachada(25.6, 13, { h: 1.6, y: 9.9, cor: '#eef0ec', texto: 'ESTÁDIO MAJOR', corTexto: '#1f5a40', textoAltura: 0.74, textoLargura: 0.96 }),
  naFachada(38.2, 19, { h: 1.6, y: 9.9, cor: '#eef0ec', texto: 'ANTÔNIO COUTO PEREIRA', corTexto: '#1f5a40', textoAltura: 0.74, textoLargura: 0.97 })];

/* o telão no alto da curva da esquerda, do lado da Mauá, em cima da marquise: a tela e a caixa de trás */
const TELA_FI = 222, TELA_R = 70.6, tu = -CC + TELA_R * Math.cos(TELA_FI * RAD), tv = -CV + TELA_R * Math.sin(TELA_FI * RAD);
const TELAO = [{ u: tu, v: tv, w: 0.7, d: 12, h: 6.4, y: 22.4, cor: '#141619', giro: TELA_FI },
  { u: tu + 0.7 * Math.cos(TELA_FI * RAD), v: tv + 0.7 * Math.sin(TELA_FI * RAD), w: 0.6, d: 12.6, h: 7, y: 22.1, cor: '#575c60', giro: TELA_FI }];

/* as torres de luz da social, nas quinas de trás, onde ela encontra a curva (a foto aérea: fora das duas arquibancadas, colada
   na ponta do telhado): o fuste de concreto claro, o painel verde virado pro campo e os refletores em cima */
const TORRE_U = 61.8, TORRE_V = 75.5;
const TORRES = [-1, 1].flatMap(sg => [{ u: sg * TORRE_U, v: TORRE_V, w: 4.2, d: 4.2, h: 40, cor: '#e3e6e3' },
  { u: sg * TORRE_U, v: TORRE_V - 2.25, w: 3.4, d: 0.3, h: 22, y: 13, cor: '#3d987c' }]);

/* o prédio de trás da social, debaixo do telhado (o fundo acompanha o fundo curvo do telhado) */
const FUNDO_SOCIAL = [[-SOC_PONTA, -36, 78.5], [-36, -12, 85], [-12, 12, 87.5], [12, 36, 85], [36, SOC_PONTA, 78.5]]
  .map(([u0, u1, v1]) => ({ u: (u0 + u1) / 2, v: (71.3 + v1) / 2, w: u1 - u0, d: v1 - 71.3, h: 19.6, cor: '#e2e5e1' }));
/* a fileira de refletores na beira da frente do telhado da social */
const LUZES_SOCIAL = Array.from({ length: 39 }, (_, i) => { const u = -57 + i * 3; return { u, v: SOC_FRENTE - 0.2, w: 1.1, d: 0.6, h: 0.7, y: socFrente(u) + 0.05, cor: '#f2f4f2', cobertura: true }; });

/* AS RUAS E OS PRÉDIOS DO MAPA EM VOLTA, pra cena de dentro (OpenStreetMap, © colaboradores do OpenStreetMap, ODbL): as ruas
   pela linha do meio (a Amâncio Moro e a Mauá, coladas no estádio, mais estreitas, como nos arredores); os prédios fora do
   terreno do clube, cada um no retângulo alinhado com a parede mais comprida */
/* o recorte do estádio nos arredores, o mesmo de antes de 24/12/2026 (o arco de 77,4 m dos cantos antigos, em ±42, ±0,5): a
   marquise nova cabe nele (passa no máximo 0,2 m, na ponta da Mauá), e a calçada da Rua Mauá fica como o dono a deixou */
const CORTE_ESTADIO = Array.from({ length: 41 }, (_, i) => { const fi = 9 * i * RAD, cu = Math.cos(fi) >= 0 ? 42 : -42, cv = Math.sin(fi) >= 0 ? 0.5 : -0.5;
  return [cu + 77.4 * Math.cos(fi), cv + 77.4 * Math.sin(fi)]; });
const TERRENO = OSM.areas.find(a => a.tipo === 'leisure=stadium').pts, PATIO = OSM.areas.find(a => a.tipo === 'amenity=parking').pts;
const LARGURA = { 'Rua Amâncio Moro': 12, 'Rua Mauá': 9 };
const RUAS = OSM.ruas.filter(r => !['steps', 'footway'].includes(r.tipo)).map(r => [LARGURA[r.nome] || r.larg || 6, r.pts]);
const dentroDe = (pts, u, v) => { let d = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j];
  if ((yi > v) !== (yj > v) && u < (xj - xi) * (v - yi) / (yj - yi) + xi) d = !d; } return d; };
const caixaDe = pts => { let L = 0, g = 0; for (let i = 0; i < pts.length - 1; i++) { const dx = pts[i + 1][0] - pts[i][0], dy = pts[i + 1][1] - pts[i][1], l = Math.hypot(dx, dy); if (l > L) { L = l; g = Math.atan2(dy, dx); } }
  const c = Math.cos(g), s = Math.sin(g); let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const [u, v] of pts) { const x = u * c + v * s, y = -u * s + v * c; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const xm = (x0 + x1) / 2, ym = (y0 + y1) / 2; return [xm * c - ym * s, xm * s + ym * c, x1 - x0, y1 - y0, g / RAD]; };
const ALTURA = { apartments: 30, hospital: 18, school: 10, university: 14, residential: 24 };
const PREDIOS = OSM.predios.filter(p => !['grandstand', 'stadium', 'roof'].includes(p.tipo)).map(p => { const [u, v, w, d, g] = caixaDe(p.pts);
  if (dentroDe(TERRENO, u, v)) return null;
  const h = p.altura ? parseFloat(p.altura) : p.andares ? 3.1 * parseFloat(p.andares) + 1 : p.nome ? 36 : ALTURA[p.tipo] || (w * d > 700 ? 12 : 7);
  return [u, v, w, d, g, h]; }).filter(Boolean);

export default {
  id: 'estadio-couto-pereira', nome: 'Couto Pereira', clubes: ['coritiba'], norte: 309.4, vazado: 0.38, folga: 20,
  corEscada: VERDE, passoFileira: 0.84,
  chao: { cor: '#8d8981' },
  campo: { corMargem: '#3f8f4b' },
  corMureta: VERDE,
  aneis: [
    /* O LANCE DE BAIXO, a volta inteira: as curvas (a frente é o muro verde da beira do campo), a social e a Mauá */
    { dentro: C[0], fora: C[1], reto: true, andarReto: true, h: [1.2, 4], corMureta: VERDE_VIVO,
      trechos: [...SOCIAL_BAIXO,
        { ...MAUA(45.5, 55.5), h: [1.2, 5.3], corredorFrente: 1.2, ...CADEIRA_AZ, corredor: 12 },
        ...curvas(RAIO[0], DEGRAU, CADEIRA_AZ)] },
    /* A PRIMEIRA GALERIA (na social e na Mauá, a passagem entre os dois lances) */
    { dentro: C[1], fora: C[2], reto: true, andarReto: true, h: [4.2, 4.2], corredorFrente: 0,
      trechos: [{ ...SOCIAL(53, 55, SOCIAL_U, -SOCIAL_U), ...GALERIA(4.9), cor: '#8f938f' }, { ...MAUA(55.5, 57.3, -71.5, 71.5), ...GALERIA(5.6), cor: '#8f938f' },
        ...curvas(RAIO[1], GALERIA(4.2), GALERIA(4.2))] },
    /* O LANCE DO MEIO das curvas (a frente escura embaixo: o vão da galeria debaixo dele); o lance de cima da social e o da
       Mauá, com os camarotes atrás */
    { dentro: C[2], fora: C[3], reto: true, andarReto: true, h: [6, 9.7], corredorFrente: 0, rodape: [6, ESCURO],
      trechos: [...SOCIAL_CIMA.map(t => ({ ...t, rodape: null })),
        { ...MAUA(57.3, 71), h: [7.6, 15.4], ...CADEIRA_AZ, corredor: 12, ...MAUA_FUNDO, rodape: [6.4, '#2b6a50'] },
        ...curvas(RAIO[2], { ...DEGRAU, ...BOCAS }, CADEIRA_AZ)] },
    /* A SEGUNDA GALERIA, só nas curvas */
    { dentro: C[3], fora: C[4], reto: true, andarReto: true, h: [10, 10], corredorFrente: 0,
      trechos: curvas(RAIO[3], GALERIA(10), GALERIA(10)) },
    /* O LANCE DE CIMA das curvas, com a fachada atrás */
    { dentro: C[4], fora: C[5], reto: true, andarReto: true, h: [12.2, 18.4], corredorFrente: 0, rodape: [12.2, ESCURO],
      trechos: curvas(RAIO[4], { ...DEGRAU, ...BOCAS, ...FACHADA }, { ...CADEIRA_AZ, ...FACHADA }) }
  ],
  coberturasAnel: [
    /* a social: a chapa dobrada escura, com a testeira branca na frente */
    { dentro: reta(SOC_FRENTE), fora: SOC_FUNDO, normal: true, angulos: DIV(FRENTE_SOC, 6.6), h: 21.2, alturas: ang => socAlt(ang), bojo: 1.4,
      cor: '#3c3f42', cor2: '#46494c', corNervura: '#2f3133', beiral: [0.8, 1.3], corBeiral: '#e5e8e6' },
    /* (o forro: os nove painéis, um sim um não, que se veem de baixo) */
    { dentro: reta(SOC_FRENTE), fora: SOC_FUNDO, normal: true, angulos: DIV(FRENTE_SOC, 13.2), h: 20.7, alturas: ang => socAlt(ang, -0.45),
      cor: '#bcc2c0', cor2: '#2d5447', nervuras: false, beiral: [0.05, 0.05] },
    /* a Mauá: a laje clara (a metade da frente mais escura), a testeira branca e as treliças de aço */
    { dentro: reta(47), fora: MAU_FUNDO, normal: true, angulos: DIV([[-52, -47], [53, -47]], 7.5), h: 23.6, cai: -1,
      cor: '#c8c7c2', cor2: '#c3c2bd', corNervura: '#b4b3ae', bordaDentro: { larg: 13.5, cor: '#a7a6a1' }, corBaixo: '#dadddc',
      beiral: [1, 2.2], corBeiral: '#e7eaeb', trelicasBaixo: { alt: 2.4, cor: '#d6d1bb', cada: 1, voltas: [0.04, 0.5], zigue: true } }
  ],
  telhados: MARQUISES,
  fachada: { cor: '#d9dcd8' },
  /* os refletores: no alto das duas torres da social e nos dois postes atrás das pontas da Mauá */
  refletores: [[-TORRE_U, TORRE_V, 46, 40], [TORRE_U, TORRE_V, 46, 40], [66, -74, 44], [-66, -74, 44]],
  blocos: [
    /* SOCIAL: o prédio de trás, as torres e a fileira de luzes */
    ...FUNDO_SOCIAL, ...TORRES, ...LUZES_SOCIAL,
    /* MAUÁ: o prédio de trás até o telhado, a caixa branca da ponta da direita, o vidro dos camarotes dela e o letreiro no muro
       branco, em cima da última fileira */
    { u: 0.5, v: -73.5, w: 105, d: 4.6, h: 23.4, cor: '#e9ecea' },
    { u: 55.5, v: -69.9, w: 5, d: 11.8, h: 23.4, cor: '#eceeec' }, { u: 48.5, v: -68.5, w: 9, d: 5, h: 6.8, y: 15.8, cor: '#2a3438' },
    { u: -6, v: -70.85, w: 0.3, d: 25, h: 1.1, y: 15.6, giro: 90, cor: '#eef0ee', texto: 'CORITIBA FOOT BALL CLUB', corTexto: '#1d5a40', textoFace: true, textoLargura: 0.96, textoAltura: 0.78 },
    { u: -44, v: -70.85, w: 0.3, d: 2.4, h: 2.4, y: 15.5, giro: 90, cor: '#1f6a48', texto: 'CFC', corTexto: '#ffffff', textoFace: true, textoLargura: 0.66, textoAltura: 0.36 },
    /* a fileira de luzes debaixo da beira da frente do telhado da Mauá */
    ...Array.from({ length: 35 }, (_, i) => ({ u: -50 + i * 3, v: -48.3, w: 1.1, d: 0.6, h: 0.5, y: 22.5, cor: '#f2f4f2', cobertura: true })),
    /* AS CURVAS: o letreiro da fachada e o telão */
    ...LETREIRO_CURVA, ...TELAO,
    /* os bancos de reserva, na frente da social */
    { u: -11, v: 42.4, w: 9, d: 1.6, h: 1.8, cor: '#e9eeea' }, { u: 11, v: 42.4, w: 9, d: 1.6, h: 1.8, cor: '#e9eeea' }
  ],
  /* em volta, na cena de dentro: o terreno do clube (sem o estádio, que é o furo), as ruas e os prédios do mapa, o prédio do clube atrás da ponta direita da
     social (o do letreiro da padaria, na aérea), o estacionamento e as árvores do terreno */
  entorno: [
    { tipo: 'piso', pts: TERRENO, furo: arco(R_MARQUISE + 1, 0, 360), padrao: 'liso', cor: '#a9a497' }, { tipo: 'piso', pts: PATIO, padrao: 'liso', cor: '#77777a' },
    { tipo: 'ruas', lista: RUAS }, { tipo: 'predios', lista: PREDIOS },
    { tipo: 'predio', u: 46, v: 97, w: 34, d: 17, h: 9.5, cor: '#e2dccf' }, { tipo: 'predio', u: 70, v: 81, w: 11, d: 22, h: 9.5, cor: '#e2dccf' },
    { tipo: 'estacionamento', u: 96, v: 118, w: 40, d: 60, cheio: 0.6 },
    { tipo: 'arvores', u: -128, v: 60, w: 30, d: 70, n: 12 }, { tipo: 'arvores', u: -122, v: -30, w: 12, d: 60, n: 6 }, { tipo: 'arvores', u: 112, v: 88, w: 20, d: 30, n: 8 }
  ],
  /* OS SETORES SEGUEM AS ENTRADAS QUE O DONO MARCOU (17/11/2026: "se baseie invertendo a sua ordem pelo que eu defini"): a
     Império Alviverde (1º escalão) na curva da Rua Amâncio Moro, atrás da entrada 1; a Dragões Alviverdes (2º) na curva do
     outro lado, na parte de baixo (a Curva Mauá do mapa), e o 3º escalão na ponta da reta da Rua Mauá, as duas atrás da
     entrada 2; a visitante na parte de cima dessa mesma curva (o Setor Visitante do mapa), atrás da entrada dela. */
  jogo: { mandante1: [-15, 15], mandante2: [186, 206], mandante3: [224, 244], visitante: [149, 171], tunelMandante: 91, tunelVisitante: 180, folgaPM: 5,
          fracao: { mandante1: 0.7, mandante2: 0.7, mandante3: 0.6, visitante1: 0.85, visitante2: 0.85, visitante3: 0.85 },
          torcidas: { imperio_alviverde: 'mandante1', dragoes_alviverdes: 'mandante2' } },
  /* OS ARREDORES DE VERDADE (dono, 17/11/2026). O CORTE é o que o dono marcou na prancheta, endireitado ("endireite"): de
     268 m a sudeste a 327 m a noroeste do meio do campo, de 193 m a nordeste (além da Rua Mauá) a 307 m a sudoeste (além da
     Rua Ubaldino do Amaral). Aqui só se briga do lado de fora (`soFora`, dono).
     AS CHEGADAS E AS ENTRADAS SÃO AS MARCAS DO DONO, em ordem ("entrada 1 é a da torcida do primeiro escalão"; "chegada 1
     vai pra entrada 1"), com o portão levado até a parede ("ajuste a entrada pra perto da parede do estadio"):
     · 1º escalão: nasce na Avenida Agostinho Leão Júnior (2ª rodada; na 1ª era a Rua Maria Clara) e entra pela ENTRADA 1,
       na Rua Amâncio Moro;
     · 2º e 3º: nascem na Rua Barão de Guaraúna e entram pela ENTRADA 2, na Rua Mauá, na ponta da curva;
     · visitante: nasce na travessa do outro lado da Ubaldino do Amaral, desce a Rua Floriano Essenfelder e a rua de
       serviço do terreno do clube e entra pela ENTRADA VISITANTE, no alto da curva.
     SÃO PROVISÓRIAS: o dono vai marcar de novo em cima desta cena; o gradil, o cordão e a polícia ficam pra depois disso
     (só há um posto em cada portão). O terreno do clube é desenhado mas não se pisa, fora as ruas de serviço, o
     estacionamento e o pátio da entrada da visitante. O contorno do terreno e do estacionamento é do mapa; a altura dos
     prédios é minha. */
  arredores: {
    osm: OSM, servico: true, soFora: true, quadro: { u: 201, v: 204, cu: -28, cv: 64 },
    /* (o corte da 2ª rodada, de cinco cantos: o que fica fora dele escurece e não se pisa) */
    /* (o contorno no padrão novo, 28/12/2026: a Amâncio Moro, a Mauá, a 21 de Abril, a Floriano e a Ubaldino, com a primeira fileira; a cauda da visitante é o alto da Floriano) */
    limite: [[-118.0, 264.0], [-74.0, 262.0], [40.0, 200.0], [104.0, 164.0], [138.0, 152.0], [142.0, 214.0], [168.0, 214.0], [166.0, 160.0], [184.0, 152.0], [184.0, 128.0], [156.0, 122.0], [148.0, 72.0], [170.0, 72.0], [170.0, 56.0], [146.0, 54.0], [142.0, -4.0], [170.0, -6.0], [170.0, -22.0], [140.0, -24.0], [138.0, -66.0], [170.0, -66.0], [170.0, -92.0], [142.0, -94.0], [150.0, -134.0], [124.0, -136.0], [110.0, -104.0], [86.0, -108.0], [70.0, -134.0], [58.0, -124.0], [78.0, -102.0], [-48.0, -102.0], [-58.0, -134.0], [-80.0, -134.0], [-76.0, -102.0], [-150.0, -98.0], [-220.0, -92.0], [-220.0, -68.0], [-150.0, -64.0], [-220.0, -20.0], [-226.0, 0.0], [-210.0, 30.0], [-176.0, 110.0]], vazado: 0.62, semente: 23,
    /* (o mapa dá a largura pelo tipo da rua; a Amâncio Moro e a Mauá passam coladas no estádio e são mais estreitas) */
    largura: LARGURA,
    pisos: [
      /* o terreno do clube: desenhado, mas não se pisa (o piso entra e o recorte tira) */
      { pts: TERRENO, cor: '#aaa597' }, { pts: TERRENO, tira: true },
      /* o estacionamento (contorno do mapa) e o pátio da entrada da visitante, no fim da rua de serviço */
      { pts: PATIO, cor: '#77777a' }, { pts: [[-98, 64], [-58, 64], [-58, 92], [-98, 92]], cor: '#b9b3a4' },
      /* (o estádio e a sede não são chão) */
      { pts: CORTE_ESTADIO, tira: true }, { pts: [[-66, 60], [57, 60], [57, 81.5], [-66, 81.5]], tira: true }, { pts: [[26, 69], [76, 69], [76, 107], [26, 107]], tira: true }
    ],
    portoes: [
      { n: 1, nome: 'ENTRADA 1', u: 118.2, v: 9, dir: [-1, 0], larg: 9 },
      { n: 2, nome: 'ENTRADA 2', u: -60, v: -77.6, dir: [0.24, 0.97], larg: 9 },
      { n: 3, nome: 'VISITANTE', u: -77.2, v: 69.9, dir: [0.45, -0.89], larg: 9, cor: '#7a2f2f' }
    ],
    bondes: { mandante1: { de: [155, 200], portao: 1 }, mandante2: { de: [133, -124], portao: 2 }, mandante3: { de: [128, -106], portao: 2 },
              visitante1: { de: [-99, 250], portao: 3 }, visitante2: { de: [-92, 240], portao: 3 }, visitante3: { de: [-107, 238], portao: 3 } },
    grades: [], filas: [],
    pm: [[126, 20], [126, -2], [-70, -86], [-50, -86], [-90, 80], [-66, 88]],
    /* (o santuário tem o telhado redondo BRANCO no satélite; antes ia de telha) */
    predios: { 'Edifício Dom Diego': { h: 38, cor: '#d9d5c9', corTeto: '#b9b6ad' }, 'Santuário Nossa Senhora do Perpétuo Socorro': { h: 16, cor: '#e2e0d8', corTeto: '#e9e8e3' } },
    entorno: [
      /* à mão, pelo mapa e pelo que a ficha já tinha: o prédio do clube em L atrás da quina da social com a curva (as duas alas
         do contorno do mapa; antes era a caixa inteira de 50 × 38 m, que entrava na social e na torre) e o anexo atrás da social, os
         carros do estacionamento, as árvores do terreno e as do cemitério luterano */
      { tipo: 'predio', u: 46, v: 97, w: 34, d: 17, h: 9.5, cor: '#e2dccf' }, { tipo: 'predio', u: 70, v: 81, w: 11, d: 22, h: 9.5, cor: '#e2dccf' },
      { tipo: 'predio', u: -4, v: 90.5, w: 25, d: 5, h: 8, cor: '#b5b3aa' },
      { tipo: 'estacionamento', u: 96, v: 118, w: 40, d: 60, cheio: 0.5 },
      { tipo: 'arvores', u: -128, v: 60, w: 30, d: 70, n: 12 }, { tipo: 'arvores', u: -118, v: -30, w: 12, d: 60, n: 6 },
      { tipo: 'arvores', u: 285, v: 150, w: 180, d: 120, n: 46 }
    ],
    vista: [-60, 170, 330, 20, 0, 40]
  }
};
