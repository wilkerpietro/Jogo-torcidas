/* =========================================================
   A BORDA FECHADA (dono, 25/12/2026: "todas as cenas terão cavaletes e grades que limitarão as cenas nas respectivas bordas pro
   jogador entender que dali não passa")

   Anda pelo contorno (`limite`) de 25 em 25 cm; onde se pisa até a beira, põe a fila a 85 cm dela, pra dentro:
   · na boca de rua (até 30 m): barreira, cavalete e gradil, com a placa RUA FECHADA no meio;
   · na beira comprida (a praça, a esplanada, o pátio): gradil, com um cavalete de placa a cada cinco.
   As peças são as de cenario3d/js/pecas3d.js. A máscara já acaba no contorno: a fila só mostra o que já não passa.
   ========================================================= */
export const PECAS_DA_BORDA = ['barreira', 'cavalete', 'gradil_leve', 'cavalete_placa', 'cone'];
const LARG = { barreira: 2.06, cavalete: 1.5, gradil_leve: 2.06, cavalete_placa: 2, cone: 0.7 };
export function pecasDaBorda(prep) {
  if (prep.ar.semBorda) return [];
  /* (sem contorno, a beira é a do quadro: o arredor padrão) */
  const { cu, cv, MU, MV } = prep, L = prep.ar.limite || [[cu - MU, cv - MV], [cu + MU, cv - MV], [cu + MU, cv + MV], [cu - MU, cv + MV]];
  let area = 0; L.forEach((p, i) => { const q = L[(i + 1) % L.length]; area += p[0] * q[1] - q[0] * p[1]; });
  const sg = area > 0 ? 1 : -1, out = [], anda = (u, v) => { const q = prep.cel(u, v); return q >= 0 && (prep.via[q] > 0 || prep.piso[q] > 0); };
  L.forEach((a, i) => { const b = L[(i + 1) % L.length], D = Math.hypot(b[0] - a[0], b[1] - a[1]); if (D < 1.2) return;
    const t = [(b[0] - a[0]) / D, (b[1] - a[1]) / D], n = [-t[1] * sg, t[0] * sg], em = (s, d) => [a[0] + t[0] * s + n[0] * d, a[1] + t[1] * s + n[1] * d], rumo = Math.atan2(n[1], n[0]);
    const livre = s => anda(...em(s, 0.9)) && anda(...em(s, 2.6)), vaos = []; let ini = null, fim = null;
    for (let s = 0.4; s <= D - 0.4; s += 0.25) if (livre(s)) { if (ini == null) ini = s; fim = s; } else if (ini != null && s - fim > 1.2) { vaos.push([ini, fim]); ini = null; }
    if (ini != null) vaos.push([ini, fim]);
    for (const [s0, s1] of vaos) { const C = s1 - s0; if (C < 1.4) continue; const boca = C <= 30, ordem = boca ? ['barreira', 'cavalete', 'gradil_leve'] : ['gradil_leve', 'gradil_leve', 'gradil_leve', 'gradil_leve', 'gradil_leve', 'cavalete_placa'], fila = []; let soma = 0; const k = Math.floor(Math.abs(a[0] * 7 + a[1] * 3 + s0)) % 3;
      for (;;) { let p = ordem[(fila.length + k) % ordem.length]; if (soma + LARG[p] > C) p = ['cavalete', 'cone'].find(x => soma + LARG[x] <= C); if (!p) break; fila.push(p); soma += LARG[p]; }
      if (boca && fila.length > 2) { const m = fila.length >> 1; if (soma - LARG[fila[m]] + LARG.cavalete_placa <= C + 0.6) { soma += LARG.cavalete_placa - LARG[fila[m]]; fila[m] = 'cavalete_placa'; } }
      const vao = Math.max(0, C - soma) / Math.max(1, fila.length); let s = s0 + vao / 2; fila.forEach((p, j) => { const [u, v] = em(s + LARG[p] / 2, 0.85); out.push({ nome: p, x: u, z: -v, rumo: rumo + (p === 'cavalete' ? 0.1 * Math.sin(j * 2.3 + s0) : 0) }); s += LARG[p] + vao; }); } });
  return out;
}
