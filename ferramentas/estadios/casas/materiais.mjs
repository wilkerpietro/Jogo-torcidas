/* =========================================================
   OS MATERIAIS DAS CASAS — um por superfície (o reboco, o tijolo, a telha, o vidro...); a cor vem no vértice da malha
   (nucleo.mjs) e a textura, em metros. As texturas CC0 entram na parte 2 (texturas/LEIAME.md diz a origem de cada uma).
   ========================================================= */
let THREE = null, base = '';
export const usarMateriais = (t, pasta) => { THREE = t; base = pasta || ''; };
/* a superfície: a aspereza, o metal, a textura (a pasta texturas/) e o tamanho dela em metros */
export const SUPERFICIES = {
  reboco: { asp: 0.95 }, telha_lisa: { asp: 0.9 }, laje: { asp: 0.98 }, concreto: { asp: 0.95 }, tijolo: { asp: 0.95 }, pedra: { asp: 0.95 }, madeira: { asp: 0.8 }, terra: { asp: 1 }, lona: { asp: 0.7 },
  metal: { asp: 0.55, met: 0.35 }, metal_liso: { asp: 0.5, met: 0.3 }, ceramica_lisa: { asp: 0.9 }, vidro: { asp: 0.12, met: 0 } };
const feitos = new Map();
export function material(nome) { if (feitos.has(nome)) return feitos.get(nome); const s = SUPERFICIES[nome] || { asp: 0.95 };
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, side: THREE.DoubleSide, roughness: s.asp, metalness: s.met || 0 }); m.name = nome;
  if (nome === 'vidro') { m.roughness = 0.12; m.envMapIntensity = 0.9; }
  feitos.set(nome, m); return m; }
void base;
