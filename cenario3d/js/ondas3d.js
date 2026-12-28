/* =========================================================
   AS ONDAS DA PRAIA (28/12/2026)

   As cenas de praia do Blender trazem a espuma em três materiais: `espuma` (a beira, que sobe e desce a areia), `espuma1` e `espuma2` (as ondas
   quebrando, duas turmas que se revezam). Aqui cada malha anda pra areia e some, e a outra turma entra no lugar.

     import { ondasDe } from './ondas3d.js';
     const ondas = ondasDe(raiz, M);          // a raiz do modelo e quantos px tem um metro; null se a cena não tem mar
     ondas && ondas(segundos);                // a cada quadro

   O lado do mar sai do próprio modelo: do meio da água (`mar_raso`) pra areia. Custa três matrizes e três opacidades por quadro.
   ========================================================= */
export function ondasDe(raiz, M = 1) {
  const L = {}, meio = {}; raiz.updateMatrixWorld(true);
  raiz.traverse(o => { if (!o.isMesh || !o.material) return; const n = String(o.material.name || ''); if (!/^(espuma[12]?|mar_raso|areia_mol)$/.test(n)) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); const b = o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld); meio[n] = [(b.min.x + b.max.x) / 2, (b.min.z + b.max.z) / 2]; if (/^espuma/.test(n)) L[n] = o; });
  if (!L.espuma || !meio.mar_raso || !meio.areia_mol) return null;
  let dx = meio.areia_mol[0] - meio.mar_raso[0], dz = meio.areia_mol[1] - meio.mar_raso[1]; if (Math.abs(dx) > Math.abs(dz)) { dx = Math.sign(dx); dz = 0; } else { dz = Math.sign(dz); dx = 0; }
  /* (o deslocamento é no mundo; a malha pode estar girada e em escala dentro do modelo) */
  const q = {}; for (const [n, o] of Object.entries(L)) { const v = o.parent.matrixWorld.clone().invert(), a = o.position.clone().set(dx * M, 0, dz * M).transformDirection(v), e = o.position.clone().set(1, 0, 0).applyMatrix4(v).distanceTo(o.position.clone().set(0, 0, 0).applyMatrix4(v)); q[n] = { p0: o.position.clone(), d: a.multiplyScalar(e * M) }; if (n !== 'espuma') { o.material.transparent = true; o.material.depthWrite = false; } }
  const poe = (n, m) => { const o = L[n]; if (!o) return; o.position.copy(q[n].p0).addScaledVector(q[n].d, m); o.updateMatrix(); o.updateMatrixWorld(true); };
  return t => {
    poe('espuma', 0.75 * Math.sin(t * 0.72) - 0.25);
    for (const [n, f] of [['espuma1', 0], ['espuma2', 0.5]]) { const k = (t / 9 + f) % 1; poe(n, -2.6 + 5.2 * k); if (L[n]) L[n].material.opacity = Math.min(1, Math.sin(Math.PI * k) * 1.5); }
  };
}
