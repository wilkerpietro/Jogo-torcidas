/* =========================================================
   AS BARRINHAS DE VIDA (dono, 22/12/2026: "eu também sinto falta das
   barrinhas de vida [...] se um rival tem a barrinha de vida baixa, eu
   posso me direcionar a ele para derrotar logo ele")

   Em cima de quem já apanhou e está de pé: a do rival em vermelho (e
   amarela quando falta pouco), a do nosso em verde. A de quem o líder
   está mirando fica maior. Tudo numa chamada só de desenho (instâncias,
   viradas pra câmera no shader): na multidão não pesa no PC fraco.
   O líder do jogador fica de fora: a barra dele vai junto do nome.
   ========================================================= */
const MAX = 160, LONGE = 420;

export function criarBarras(THREE, M) {
  const g = new THREE.InstancedBufferGeometry(), q = new THREE.PlaneGeometry(1, 1);
  g.index = q.index; g.setAttribute('position', q.attributes.position); g.setAttribute('uv', q.attributes.uv);
  const lugar = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3), dado = new THREE.InstancedBufferAttribute(new Float32Array(MAX * 3), 3);
  lugar.setUsage(THREE.DynamicDrawUsage); dado.setUsage(THREE.DynamicDrawUsage);
  g.setAttribute('lugar', lugar); g.setAttribute('dado', dado); g.instanceCount = 0;
  const mat = new THREE.ShaderMaterial({
    transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false,
    uniforms: { m: { value: M } },
    /* dado: x a fração de vida, y o tipo (0 nosso, 1 rival), z o tamanho */
    vertexShader: `attribute vec3 lugar; attribute vec3 dado; uniform float m; varying vec2 vUv; varying vec3 vD;
      void main(){ vUv = uv; vD = dado; vec4 c = modelViewMatrix * vec4(lugar, 1.0);
        c.xy += position.xy * vec2(0.74, 0.105) * m * dado.z; gl_Position = projectionMatrix * c; }`,
    fragmentShader: `varying vec2 vUv; varying vec3 vD;
      void main(){ vec2 b = vec2(0.03, 0.18); bool borda = vUv.x < b.x || vUv.x > 1.0 - b.x || vUv.y < b.y || vUv.y > 1.0 - b.y;
        float x = (vUv.x - b.x) / (1.0 - 2.0 * b.x);
        vec3 cheia = vD.y < 0.5 ? vec3(0.36, 0.78, 0.42) : vD.x < 0.35 ? vec3(1.0, 0.80, 0.20) : vec3(0.90, 0.24, 0.18);
        vec3 c = borda ? (vD.z > 1.2 ? vec3(1.0, 0.85, 0.4) : vec3(0.04)) : x <= vD.x ? cheia : vec3(0.16);
        gl_FragColor = vec4(c, borda || x > vD.x ? 0.8 : 1.0); }`
  });
  const malha = new THREE.Mesh(g, mat);
  malha.frustumCulled = false; malha.renderOrder = 20; malha.name = 'barras de vida';
  return {
    malha,
    /* `onde(d)`: a cabeça do disco no mundo da cena, {x, y, z} */
    desenhar(J, onde) {
      let n = 0;
      if (J && J.fase === 'ativo' && !J.reuniao && !J.assistir) {
        const l = J.discos.find(d => d.lider && d.doJogador), meu = l ? l.lado : (J.ladoNosso || 'mandante'), mira = J.alvoDoLider;
        for (const d of J.discos) {
          if (n >= MAX) break;
          if (d === l || !d.vivo || d.fugindo || d.sumiu || !d.hpMax) continue;
          const alvo = d === mira;
          if (d.hp >= d.hpMax && !alvo) continue;
          if (l && l.vivo && !alvo && Math.abs(d.x - l.x) + Math.abs(d.y - l.y) > LONGE) continue;
          const p = onde(d); if (!p) continue;
          lugar.setXYZ(n, p.x, p.y, p.z);
          dado.setXYZ(n, Math.max(0, Math.min(1, d.hp / d.hpMax)), d.lado === meu ? 0 : 1, alvo ? 1.45 : 1);
          n++;
        }
      }
      g.instanceCount = n; malha.visible = n > 0;
      if (n) { lugar.needsUpdate = true; dado.needsUpdate = true; }
    }
  };
}
