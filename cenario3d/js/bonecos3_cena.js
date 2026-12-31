/* =========================================================
   OS BONECOS — o corpo, o rosto e o repertório de movimento
   ---------------------------------------------------------
   Veio inteiro do artefato "Torcida Organizada" (12/09/2026),
   que é o jogo em pé e a versão mais nova deste módulo. Não é
   arte nova: é a MESMA gente que já está no jogo, trazida pra
   dentro do repositório pra a cena do estádio não inventar um
   segundo boneco.

   O QUE ELE É. Modelo humano feito no Blender — desde 06/10/2026 o
   do jogo 2D refeito sobre humanos de verdade: corpo anatômico, rosto
   do MakeHuman, olhos e nove tons de pele (`ferramentas/boneco_base.py`
   → `img/boneco.glb` e `img/boneco_leve.glb`; os dois níveis do jogo 3D
   saem do leve, `ferramentas/afinar_boneco.mjs`) —, clonado
   com esqueleto por figura, com cabelo, boné, bandana, barba,
   óculos, cordão, relógio, camisa da torcida com listras,
   bermuda ou calça e tênis — tudo sorteado por uma semente que é
   do sujeito, então o mesmo cara é sempre o mesmo cara. Enquanto
   o GLB não chega (e onde ele não existir), fica o corpo de
   cápsulas, que é a mesma hierarquia de juntas com peças
   primitivas.

   O REPERTÓRIO. Vinte e poucos movimentos escritos como
   pose-alvo, e a pose atual perseguindo a alvo com velocidade
   por estado: parado, andar, correr, socar (jab, direto,
   cruzado, gancho), chutar, joelhada, contragolpe, guarda,
   bloquear, esquivar, provocar, apanhar, cambalear, arremessar,
   fugir, cobrir da bomba, cair, ser derrubado, levantar,
   segurar, ser segurado, chamar, socorrer, sentar preso e
   torcer. Cada um com TRÊS variações sorteadas por figura, pra a
   multidão não repetir ninguém.

   A CONTA DE PLACA JÁ VEM RESOLVIDA, e é por isso que a versão
   do jogo é a que entra e não a da vitrine: a malha é afinada na
   chegada — o GLB "leve" tem 23 mil triângulos por boneco e sai
   com uma fração disso, e é ISSO que deixa a cabeça simples em
   vez de cheia de particularidade —, as catorze peças viram uma
   chamada de desenho, quem está fora da tela não é animado nem
   desenhado, a resolução desce sozinha quando o quadro aperta e
   o movimento de quem está longe é leve. Medido lá, antes de
   tudo isso: 12 bonecos 49 fps, 52 bonecos 4 fps.

   O QUE MUDOU AO ENTRAR NO REPOSITÓRIO — seis coisas, e nenhuma
   delas é de pose ou de desenho:

   1. VIROU MÓDULO ES. O artefato era script solto com `THREE`
      global (r147); aqui o three é o r160 de módulo que já estava
      vendido, e o GLTFLoader e o SkeletonUtils entraram como
      `vendor/three/GLTFLoader.js`.

   2. O GLB VEM DE ARQUIVO. Ver `carregarGLB`.

   3. O LUGAR NÃO É MAIS O LUGAR. `opc.pos(x, y)` traduz a
      posição do tabuleiro num ponto de TRÊS dimensões. Na cena
      plana ela devolve (x, 0, y) e nada muda. No estádio ela
      DOBRA: duas faixas distantes do tabuleiro caem no mesmo
      ponto do mundo em alturas diferentes, e é assim que o
      corredor fica embaixo da arquibancada. O boneco não sabe de
      nada disso — a passada, o soco, a queda e o agarrão
      continuam escritos num mundo de chão zero.

      A VELOCIDADE PASSOU A SER MEDIDA NO MUNDO, e não no
      tabuleiro. Tinha de ser: subindo o vomitório, o sujeito
      anda 148 no tabuleiro e 76 no mundo, e se a passada
      continuasse saindo do tabuleiro o pé patinaria a escada
      inteira.

   4. O CORTE FORA DA TELA ACEITA OUTRO TESTE. A cena de cima
      corta por retângulo do tabuleiro; a câmera de ombro do
      estádio não tem retângulo, então quem tem a câmera passa o
      teste.

   5. `entrarEm(cena)`. No jogo este módulo é dono do
      renderizador, da câmera e da luz. No estádio quem é dono é
      `estadio3d.js`, e aqui só entra a gente.

   6. `d.passada` (o boneco que anda no cenário 3D da planta,
      25/09/2026). O ciclo do passo sai da velocidade medida, e a
      corrida daqui é de briga, curta: a 6 m/s — a de quem
      atravessa o mapa correndo — o boneco dava sete passos por
      segundo. O disco pode trazer `passada` (sem ela, 1): o ciclo
      anda na velocidade dividida por ela, e o passo sai mais longo
      e mais lento sem o boneco andar menos. No jogo ninguém manda
      `passada`, e nada muda.

   7. O DIA DE JOGO do cenário 3D (27/09/2026) põe a torcida inteira
      e a PM na rua e na arquibancada. Três campos opcionais: `pos`
      recebe o disco (`pos(x, y, d)`: lá cada um traz a altura do pé,
      `d.alt`, que sobe a escada e a fileira), o teste de quem está na
      tela também (`noQuadro(x, z, d)`), e o PM parado vira pro `rumo`
      dele, com o escudo em pé se tiver `escudo` (o cordão). Sem
      eles, nada muda.

   8. O JEITO DO DIA DE JOGO (27/09/2026). O disco pode trazer `jeito`:
      'festa' (a rodinha na porta da sede), 'bonde' (torcer andando pra
      o estádio, ou em pé quando o bonde para), 'fila' (a catraca) e
      'revista' (na boca da raia, as mãos pro alto) — ver
      `gestoDoJeito`. Os gestos andam no relógio de verdade (`tAnim`),
      não no do jogo, que no dia de jogo corre a 30×; o PM parado
      também. E duas correções que valem pra todo mundo: a multidão leve
      guarda o tempo dos quadros pulados (antes o ciclo do passo dela
      andava a um terço e o pé patinava), e o passo de cada um começa
      numa fase sorteada (quem sai junto não sai no mesmo pé).
   ========================================================= */
import * as THREE from '../../js/lib/three-0.160.0/three.module.min.js';
import { GLTFLoader, SkeletonUtils } from './GLTFLoader.js?v=8c302157ba';
import { quadroDaPirotecnia } from './pirotecnia3d.js?v=8c302157ba';

/* onde o modelo mora, quando não vem embutido em base64: o detalhado
   (o do Blender) e os dois níveis afinados dele (ferramentas/afinar_boneco.mjs) */
const URL_GLB = new URL('../img/boneco.glb', import.meta.url).href;
const URL_PERTO = new URL('../img/boneco_perto.glb', import.meta.url).href;
const URL_LONGE = new URL('../img/boneco_longe.glb', import.meta.url).href;
/* onde, no mundo, fica a posição (x, y) do tabuleiro. A cena
   plana devolve (x, 0, y); o estádio devolve a dobra. */
const PLANO = { x:0, y:0, z:0 };
/* (o chão que sobe — o deque do camarote da festa — vem do cenário 3D: `porCenario`) */
let alturaDoCenario = null;
let pos = (x, y) => { PLANO.x = x; PLANO.y = alturaDoCenario ? alturaDoCenario(x, y) : 0; PLANO.z = y; return PLANO; };
/* quem está de fora e tem sol e mapa de sombra na cena */
let sombraDeLuz = false;
/* o teste de "cabe na tela" de quem tem a câmera */
let noQuadroExterno = null;
/* o rumo de cada disco: o dele, ou o que quem é dono da cena diz (o jogo
   3D senta a diretoria nas cadeiras da sala da sede, cada uma virada pra
   mesa: o rumo da cadeira da cena 2D não serve lá) */
let rumoDe = d => d.rumo;
/* um rumo do tabuleiro (vx, vy) no mundo: igual, a não ser que quem é dono
   da cena tenha o tabuleiro girado no mundo (a briga na cidade, no jogo 3D) */
let rumoDoTabuleiro = (vx, vy) => Math.atan2(vx, vy);
/* unidades do mundo por px do tabuleiro (quem desenha a cena noutra escala: a caravana do cenário 3D) */
let escalaDoTabuleiro = () => 1;

  /* o util do jogo (nucleo.js) pode chegar depois deste módulo — no
     jogo 3D o cenário importa o boneco antes de o jogo carregar —, então
     ele é lido na hora de usar, não na de carregar */
  const U = { limitar: (v, a, b) => TO.util.limitar(v, a, b) };
  const A = () => TO.diaJogo.arredores;

  let cv=null, renderer=null, scene=null, cam=null, ativo=false;
  let escalaDeCima = 1.25;
  const CISALHA = 0.42;         // quanto a altura sobe na tela (0 = de cima exato)
  const ALTURA_CAM = 1000;

  /* ---------- paletas ---------- */
  /* OS NOVE TONS DE PELE (a grade do dono, 06/10/2026): do claro rosado ao
     marrom escuro. Entram multiplicando o mapa de detalhe da pele (lábio,
     olho, barba rala — img/pele_detalhe_leve.png), igual no rosto e no corpo. */
  const PELE   = ['#e6c3ae','#d9b393','#d0a888','#cba383','#b98f6e','#ad8463','#a17656','#825f46','#6b4a36'];
  const CALCA  = ['#2b2f3a','#1e2a44','#3a3a3a','#4a3b2a','#23262b','#565a63','#2f4a6b','#1a1a1a'];
  const CABELO = ['#111111','#2a1a10','#3b2a1a','#000000','#4a3626','#1a1a1a','#5c4030'];
  /* OS CORTES DE MALANDRO (dono, 22/12/2026: "coloque esses cortes de cabelo de
     malandro na cabeça dos bonecos"): a cor das luzes ou do platinado de cada
     um; a peça vem no modelo, com a mistura por vértice em `_MISTURA`
     (ferramentas/cortes_malandro.mjs) */
  const CORTES = {disfarcado:'#111111', nevou:'#ece9e2', platinado:'#ddd6c4', luzes:'#cfd0d2', mechas:'#dccfae', jaca:'#111111'};
  /* AS TATUAGENS (dono, 22/12/2026: "faz as tatuagens de pescoço e braço"): as
     casas dos desenhos na textura da pele, em 0–1 (ferramentas/casas_tatuagem.mjs,
     em pixels de 512). O vértice do braço e do pescoço diz em `_TATUAGEM` a parte
     e o lugar dele na casa; quem não tem tatuagem fica com a pele lisa. */
  const TATUAGENS = {braco:[[86,50,117,160],[205,50,117,160],[86,212,117,160],[205,212,117,160]],
                     pescoco:[[86,375,236,67],[4,445,188,65],[195,445,186,65]]};
  for(const k in TATUAGENS) TATUAGENS[k] = TATUAGENS[k].map(c => c.map(v => v/512));
  /* (por parte: 1 o braço direito, 2 o esquerdo, 3 o pescoço; 0 = sem, 1 em diante = o desenho) */
  function tatuagensDe(s, d){
    if(d.tatuagens) return d.tatuagens;
    if(!d.torcida) return [0,0,0,0];
    const braco = l => frac(s+'tb'+l) < 0.36 ? 1 + dado(s+'td'+l, TATUAGENS.braco.length) : 0;
    return [0, braco('D'), braco('E'), frac(s+'tp') < 0.28 ? 1 + dado(s+'tn', TATUAGENS.pescoco.length) : 0];
  }
  const TENIS  = ['#f0f0f0','#111111','#e8e8e8','#2b2b2b','#d8d0c0'];
  const PRETO='#101010', BRANCO='#f4f4f4';

  /* ---------- semente por figura ---------- */
  function hash(s){ let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
  const frac = s => (hash(s)%10007)/10007;
  const dado = (s,n) => hash(s)%n;

  /* ---------- materiais e geometrias compartilhados ---------- */
  /* O REMENDO DO DONO DA CENA (`cfg.remendo`: o cenário da planta põe
     nele a luz da noite, 30/09/2026): cada material de figura passa por
     ele uma vez (e compila de novo, se já tinha compilado) */
  const remendados = new WeakSet();
  /* (a cópia do Three não leva o pedaço de desenho de quem se pendurou no
     material: sem ele a camisa de torcida saía na cor da pele) */
  function copiaDoMaterial(m){
    const c = m.clone();
    c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey;
    if(remendados.has(m)){ remendados.add(c); return c; }
    return remendar(c);
  }
  function remendar(m){
    if(m && cfg.remendo && !remendados.has(m)){ remendados.add(m); cfg.remendo(m); m.needsUpdate = true; }
    return m;
  }
  const mats = new Map();
  function mat(hex, opc){
    const k = hex + (opc?JSON.stringify(opc):'');
    let m = mats.get(k);
    if(!m){ m = remendar(new THREE.MeshLambertMaterial(Object.assign({color:new THREE.Color(hex)}, opc||{}))); mats.set(k,m); }
    return m;
  }
  const geo = {};
  function G(){
    if(geo.pronto) return geo;
    geo.caixa   = new THREE.BoxGeometry(1,1,1);
    geo.esfera  = new THREE.SphereGeometry(1, 14, 10);
    geo.capsula = new THREE.CapsuleGeometry(0.5, 1, 4, 10);   // raio .5, comprimento 1 → escala dá o osso
    geo.cil     = new THREE.CylinderGeometry(0.5, 0.5, 1, 12);
    geo.cone    = new THREE.ConeGeometry(0.5, 1, 12);
    geo.disco   = new THREE.CircleGeometry(1, 20);
    geo.anel    = new THREE.RingGeometry(0.9, 1, 40);
    geo.pedra   = new THREE.DodecahedronGeometry(1, 0);
    geo.toro    = new THREE.TorusGeometry(1, 0.18, 8, 20);
    geo.pronto = true;
    return geo;
  }

  const capsulas = new Map();
  function capsula(comp, raio){
    const k = comp.toFixed(2)+'|'+raio.toFixed(2);
    let c = capsulas.get(k);
    if(!c){ c = new THREE.CapsuleGeometry(raio, Math.max(0.01, comp - raio*2), 4, 10); capsulas.set(k, c); }
    return c;
  }
  function junta(pai, x, y, z){
    const j = new THREE.Group(); j.position.set(x, y, z); pai.add(j); return j;
  }

  /* O ACUMULADOR: as peças fixas de um osso (cabeça + olho + nariz +
     boné…) viram UMA malha com cor por vértice. Sem isto cada figura
     eram 27 chamadas de desenho; com isto são 15 — o que separa é só
     o que se mexe sozinho (cada junta). */
  const matVertices = new THREE.MeshLambertMaterial({vertexColors:true});
  const matVerticesTransp = new THREE.MeshLambertMaterial({vertexColors:true, transparent:true, opacity:0.75});
  class Acumulador{
    constructor(){ this.pos=[]; this.nor=[]; this.cor=[]; }
    add(g, hex, sx, sy, sz, x, y, z, rx, ry, rz){
      const src = g.index ? g.toNonIndexed() : g;
      const m = new THREE.Matrix4().compose(new THREE.Vector3(x||0,y||0,z||0),
        new THREE.Quaternion().setFromEuler(new THREE.Euler(rx||0, ry||0, rz||0)), new THREE.Vector3(sx,sy,sz));
      const nm = new THREE.Matrix3().getNormalMatrix(m);
      const P = src.attributes.position, N = src.attributes.normal;
      const c = new THREE.Color(hex);
      const v = new THREE.Vector3();
      for(let i=0;i<P.count;i++){
        v.fromBufferAttribute(P, i).applyMatrix4(m); this.pos.push(v.x, v.y, v.z);
        v.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); this.nor.push(v.x, v.y, v.z);
        this.cor.push(c.r, c.g, c.b);
      }
      return this;
    }
    capsula(comp, raio, hex, x, y, z, rx, ry, rz){ return this.add(capsula(comp, raio), hex, 1,1,1, x, y, z, rx, ry, rz); }
    mesh(pai, transp){
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
      g.setAttribute('color', new THREE.Float32BufferAttribute(this.cor, 3));
      const m = new THREE.Mesh(g, transp ? matVerticesTransp : matVertices);
      if(pai) pai.add(m);
      return m;
    }
  }

  /* =======================================================
     A FICHA VISUAL: o que é fixo em cada figura
     ======================================================= */
  function corLado(lado, claro){
    if(lado==='visitante') return claro?'#e8e8e8':'#2a5fa8';
    return claro?'#e8e4dc':'#c0392b';
  }
  function fichaDe(d, i){
    if(d._b3) return d._b3;
    const s = (d.nome||'')+'|'+(d.spawn||'')+'|'+i;
    const camisa = d.cor || corLado(d.lado,false);
    const faixa  = d.cor2 || corLado(d.lado,true);
    /* cabeça: o que tem em cima dela */
    const CABECAS = ['jaca','jaca','jaca','disfarcado','disfarcado','nevou','nevou','platinado','luzes','luzes','mechas','mechas',
                     'curto','raspado','raspado','degrade','degrade','black','cacheado','topete','franja',
                     'entradas','moicano','comprido','rabo','coque','bone','bone','bone-tras','bandana','careca'];
    const tipoCabeca = d.cabecaForcada || (d.lider ? 'bandana' : CABECAS[dado(s+'cab', CABECAS.length)]);
    const rBarba = frac(s+'bb');
    d._b3 = {
      sem:s, fase:frac(s+'f')*6.28, yaw:frac(s+'y')*6.28,
      pele:PELE[dado(s+'p',PELE.length)],
      calca: d.calca || calcaoDe(TO.diaJogo.J, d, CALCA[dado(s+'c',CALCA.length)]),
      cabelo:CABELO[dado(s+'h',CABELO.length)],
      tenis:TENIS[dado(s+'t',TENIS.length)],
      bermuda: frac(s+'bm') < 0.5,
      regata: frac(s+'rg') < 0.12,
      listras: dado(s+'ls', 5),           // 0 lisa, 1 duas faixas, 2 três faixas, 3 vertical, 4 faixa atravessada
      tipoCabeca,
      corBone: estudo.boneCor2 && d.cor2 ? d.cor2
             : frac(s+'bc') < 0.55 ? camisa : (frac(s+'bc2') < 0.5 ? PRETO : '#e8e2d0'),
      desenho: desenhoDaTorcida(d, TO.diaJogo.J), cor3: d.cor3 || null, torcida: d.torcida || null,
      barba: rBarba < 0.55 ? 0 : rBarba < 0.72 ? 1 : rBarba < 0.86 ? 2 : 3,   // 0 nada, 1 cavanhaque, 2 cheia, 3 bigode
      oculos: frac(s+'oc') < 0.80 ? 0 : frac(s+'oc2') < 0.5 ? 1 : 2,       // 0 nada, 1 de grau, 2 escuros
      brinco: frac(s+'br') < 0.18,
      relogio: frac(s+'rl') < 0.35,
      pulseira: frac(s+'pu') < 0.25,
      corrente: frac(s+'co') < 0.15,
      cordao: frac(s+'cg') < 0.22,          // o cordão de ouro grosso com medalha
      anel: frac(s+'an') < 0.25,
      cachecol: frac(s+'ca') < 0.14,
      meia: frac(s+'me') < 0.45,
      tatuagem: frac(s+'ta') < 0.18, tatuagens: tatuagensDe(s, d),
      sobrancelha: 0.10 + frac(s+'sb')*0.28,   // inclinação (zangado)
      cabecaX: 0.92 + frac(s+'cx')*0.16,
      queixo: 0.85 + frac(s+'qx')*0.3,
      barriga: frac(s+'bg') < 0.25 ? 1.15 + frac(s+'bg2')*0.2 : 1,
      camisa, faixa,
      escala: (d.lider ? 1.1 : 0.93 + frac(s+'e')*0.12),
      largo: 0.9 + frac(s+'lg')*0.24,
      /* O ESTILO: o que faz dois bonecos no mesmo estado não se
         mexerem igual (pedido do dono, 05/09/2026) */
      estilo: estiloDe(s, d.lider),
      /* memória da animação */
      ladoSoco:dado(s+'ls2',2), ataque:null, pausa:0.2+frac(s+'pa')*0.4, combo:0,
      impacto:null, cobre: frac(s+'cb') < 0.6,
      olhaTras:0, tGesto:0, gesto:0,
      queda:null, caiDeFrente: frac(s+'q') < 0.55, jazido:0, quedaVar:0, derrubadoRef:null, esquiva:null, arrRef:null, arrVar:0,
      varianteForcada: d.varianteForcada!=null ? d.varianteForcada : null,
      /* (o passo de cada um começa numa fase dele: quem sai junto não sai no mesmo pé) */
      px:null, pz:null, vx:0, vz:0, ciclo: frac(s+'ci')*6.28,
      pose:null
    };
    return d._b3;
  }

  /* cada um anda, guarda e bate do seu jeito; tudo sorteado da semente */
  function estiloDe(s, lider){
    const GUARDAS = ['fechada','fechada','alta','baixa','aberta'];
    const REP = ['misto','misto','tecnico','brigao','chutador'];
    const rc = frac(s+'cv');
    return {
      passada: 0.85 + frac(s+'e1')*0.3,     // tamanho do passo
      cadencia: 0.9 + frac(s+'e2')*0.2,     // frequência do passo
      balanco: 0.7 + frac(s+'e3')*0.6,      // braço balançando
      curvado: rc < 0.3 ? 0.05 + rc*0.3 : 0, // postura curvada
      gingado: 0.5 + frac(s+'e5')*1.0,      // balanço lateral
      pesado: frac(s+'e6') < 0.25,          // pisa pesado, quadril baixo
      inquieto: 0.4 + frac(s+'e7')*1.2,     // olha em volta, se mexe parado
      guarda: lider ? 'alta' : GUARDAS[dado(s+'e8', GUARDAS.length)],
      canhoto: frac(s+'e9') < 0.15,
      repertorio: lider ? 'brigao' : REP[dado(s+'e10', REP.length)],
      ritmo: 0.85 + frac(s+'e11')*0.3,      // velocidade dos golpes
      folego: 2 + dado(s+'e12', 4),         // golpes por sequência
      duro: 0.6 + frac(s+'e13')*0.7,        // quanto sente a pancada (menor = mais duro)
      finta: 0.06 + frac(s+'e14')*0.14,     // chance de fintar
      olhaTras: 0.5 + frac(s+'e15')*1.0,
      gestoFav: dado(s+'e16', 5),
      provocaFav: dado(s+'e17', 3),        // qual dos três "vem" ele prefere
      provocador: 0.3 + frac(s+'e18')*0.7    // vontade de provocar
    };
  }
  /* um ruído lento e particular de cada figura: produto de dois senos
     com frequências que não batem, deslocado pela fase */
  const ruido = (f, t, a, b) => Math.sin(t*a + f.fase) * Math.sin(t*b*0.73 + f.fase*1.7);

  /* =======================================================
     O CORPO: construção
     Medidas em px de cena, na escala 1: 30 de altura, 13 de ombro.
     Tudo pendurado em `raiz` (no chão, virada pro +z local).
     ======================================================= */
  function construirCorpo(f, pm){
    const g = G();
    const raiz = new THREE.Group();
    const L = f.largo, B = f.barriga||1, CX = f.cabecaX||1, QX = f.queixo||1;
    const pele=f.pele, camisa=f.camisa, faixa=f.faixa, calca=f.calca, tenis=f.tenis, cabelo=f.cabelo;
    const OURO = '#d8b04a';

    /* pélvis (a raiz do tronco, a 16,5 do chão) */
    const pelvis = junta(raiz, 0, 16.5, 0);
    const pv = new Acumulador().add(g.caixa, calca, 6.4*L*B, 3.2, 4.2*B, 0, 0.4, 0);
    if(!f.bermuda || pm) pv.add(g.caixa, '#2a2420', 6.6*L*B, 0.7, 4.4*B, 0, 1.6, 0);   // cinto
    pv.mesh(pelvis);
    /* tronco: barriga e peito numa malha só, com a camisa da torcida */
    const tronco = junta(pelvis, 0, 1.6, 0);
    const tr = new Acumulador()
      .add(g.caixa, camisa, 6.2*L*B, 4.2, 4.0*B, 0, 2.1, 0)             // barriga
      .add(g.caixa, camisa, 7.2*L, 4.6, 4.4, 0, 6.5, 0);              // peito
    if(!pm){
      if(f.listras===1 || f.listras===2){
        tr.add(g.caixa, faixa, 7.3*L, 1.1, 4.5, 0, 6.5, 0);
        if(f.listras===2) tr.add(g.caixa, faixa, 6.3*L*B, 1.0, 4.1*B, 0, 2.1, 0);
      } else if(f.listras===3){
        for(const sx of [-1,1]) tr.add(g.caixa, faixa, 1.3, 4.7, 4.5, sx*1.9*L, 6.5, 0);
      } else if(f.listras===4){
        tr.add(g.caixa, faixa, 1.6, 9.2, 4.6, 0, 4.6, 0, 0, 0, 0.55);   // faixa atravessada
      }
      tr.add(g.caixa, faixa, 7.3*L, 0.6, 4.5, 0, 8.6, 0);              // gola
      if(f.corrente) tr.add(g.toro, OURO, 2.2, 2.2, 2.2, 0, 8.4, 1.2, 1.2, 0, 0);
      if(f.cachecol) tr.add(g.toro, faixa, 2.8, 2.8, 2.8, 0, 8.9, 0.4, 1.35, 0, 0).add(g.caixa, faixa, 1.6, 4.5, 0.8, 1.6, 6.2, 2.4);
    } else {
      tr.add(g.caixa, '#747a86', 7.4*L, 4.7, 4.6, 0, 6.5, 0).add(g.caixa, '#17181c', 7.5*L, 0.7, 4.7, 0, 6.8, 0)
        .add(g.caixa, '#17181c', 7.5*L, 0.5, 4.7, 0, 5.4, 0);
    }
    tr.add(g.cil, pele, 1.9, 1.5, 1.9, 0, 9.5, 0);                    // pescoço
    tr.mesh(tronco);
    const peito = junta(tronco, 0, 4.2, 0);
    const pescoco = junta(peito, 0, 4.6, 0);

    /* CABEÇA: crânio, mandíbula e queixo (não é uma bola), rosto,
       cabelo ou chapéu, óculos, barba, brinco — numa malha só */
    const cabeca = junta(pescoco, 0, 1.4, 0);
    /* A cabeça (refeita a pedido do dono, 05/09/2026: a mandíbula em
       caixa ficou feia). Agora é tudo arredondado: o crânio é um
       elipsoide; o rosto de baixo é outro, um pouco mais estreito e
       mais fundo, deslocado pra frente e pra baixo, que faz a
       bochecha e a linha do queixo; o queixo é uma esfera pequena
       na ponta. Sem aresta nenhuma. */
    const cb = new Acumulador()
      .add(g.esfera, pele, 3.2*CX, 3.15, 3.1, 0, 3.7, -0.1)                   // crânio
      .add(g.esfera, pele, 2.85*CX, 2.5*QX, 2.9, 0, 2.15, 0.55)                // rosto de baixo (bochecha, mandíbula)
      .add(g.esfera, pele, 1.5*CX, 1.15, 1.4, 0, 1.05, 1.55);                  // queixo
    for(const sx of [-1,1]){
      cb.add(g.esfera, BRANCO, 0.66, 0.5, 0.36, sx*1.15*CX, 3.55, 2.8)
        .add(g.esfera, '#2a1a10', 0.34, 0.34, 0.26, sx*1.15*CX, 3.55, 3.1)
        .add(g.esfera, PRETO, 0.16, 0.16, 0.16, sx*1.15*CX, 3.55, 3.3)
        .add(g.caixa, pele, 1.4, 0.35, 0.5, sx*1.15*CX, 3.95, 2.85)             // pálpebra
        .add(g.caixa, cabelo, 1.3, 0.28, 0.35, sx*1.15*CX, 4.25, 2.9, 0, 0, sx*f.sobrancelha)
        .add(g.esfera, pele, 0.5, 0.8, 0.45, sx*3.1*CX, 3.2, 0.2);            // orelha
    }
    cb.add(g.caixa, pele, 0.9, 1.6, 0.9, 0, 2.85, 2.9)                        // nariz
      .add(g.caixa, pele, 0.6, 1.2, 0.8, 0, 3.6, 2.75)                        // dorso do nariz
      .add(g.caixa, '#5a2a24', 1.4, 0.3, 0.3, 0, 1.85, 2.75);                 // boca
    if(f.brinco) cb.add(g.esfera, OURO, 0.28, 0.28, 0.28, -3.35*CX, 2.75, 0.4);
    /* barba: cavanhaque, cheia ou bigode */
    if(f.barba===1) cb.add(g.esfera, cabelo, 1.35*CX, 1.1, 1.2, 0, 0.95, 1.9);
    else if(f.barba===2) cb.add(g.esfera, cabelo, 3.0*CX, 2.55*QX, 3.0, 0, 1.95, 0.6).add(g.esfera, cabelo, 1.6*CX, 1.25, 1.5, 0, 0.9, 1.6);
    else if(f.barba===3) cb.add(g.caixa, cabelo, 2.2, 0.42, 0.5, 0, 2.35, 2.9);
    /* óculos: de grau (lente à parte, transparente) ou escuros */
    if(f.oculos){
      const arm = f.oculos===2 ? PRETO : '#3a3a3a';
      for(const sx of [-1,1]){
        cb.add(g.caixa, arm, 1.9, 1.4, 0.18, sx*1.15*CX, 3.55, 3.32);
        cb.add(g.caixa, arm, 0.16, 0.16, 3.4, sx*2.2*CX, 3.7, 1.6);            // haste
      }
      cb.add(g.caixa, arm, 0.7, 0.18, 0.18, 0, 3.75, 3.35);                    // ponte
      if(f.oculos===1){
        const lente = new Acumulador();
        for(const sx of [-1,1]) lente.add(g.caixa, '#9ec6e8', 1.6, 1.15, 0.12, sx*1.15*CX, 3.55, 3.4);
        lente.mesh(cabeca, true);
      }
    }
    /* cabelo ou chapéu */
    if(pm){
      cb.add(g.cil, '#8b93a5', 3.5, 1.6, 3.5, 0, 5.6, 0).add(g.caixa, '#8b93a5', 3.3, 0.3, 2.3, 0, 5.1, 3.1)
        .add(g.caixa, OURO, 0.9, 0.6, 0.2, 0, 5.6, 3.4);
    } else if(f.tipoCabeca==='curto'){
      cb.add(g.esfera, cabelo, 3.35*CX, 2.9, 3.25, 0, 4.2, -0.35).add(g.caixa, cabelo, 6.0*CX, 1.0, 1.4, 0, 5.3, 1.0);
    } else if(f.tipoCabeca==='raspado' || CORTES[f.tipoCabeca]){
      cb.add(g.esfera, cabelo, 3.22*CX, 2.7, 3.1, 0, 4.15, -0.3);
    } else if(f.tipoCabeca==='black'){
      cb.add(g.esfera, cabelo, 4.4*CX, 4.0, 4.3, 0, 4.9, -0.2);
    } else if(f.tipoCabeca==='moicano'){
      cb.add(g.esfera, cabelo, 3.22*CX, 2.6, 3.1, 0, 4.1, -0.3).add(g.caixa, cabelo, 1.5, 2.4, 5.6, 0, 6.4, -0.3);
    } else if(f.tipoCabeca==='comprido'){
      cb.add(g.esfera, cabelo, 3.4*CX, 3.0, 3.35, 0, 4.2, -0.35).add(g.caixa, cabelo, 5.2*CX, 4.6, 2.2, 0, 1.6, -2.5)
        .add(g.caixa, cabelo, 6.1*CX, 1.0, 1.4, 0, 5.3, 1.0);
    } else if(f.tipoCabeca==='bone' || f.tipoCabeca==='bone-tras'){
      const tras = f.tipoCabeca==='bone-tras';
      cb.add(g.esfera, f.corBone, 3.4*CX, 2.3, 3.3, 0, 5.0, 0).add(g.toro, f.corBone, 3.1*CX, 3.1, 3.1, 0, 4.45, 0, 1.57, 0, 0)
        .add(g.caixa, f.corBone, 3.6, 0.35, 2.8, 0, 4.9, tras ? -3.5 : 3.5)
        .add(g.caixa, cabelo, 6.1*CX, 0.9, 5.6, 0, 3.9, -0.4);
      if(!tras) cb.add(g.caixa, faixa, 1.4, 0.8, 0.2, 0, 5.4, 3.35);          // escudo do boné
    } else if(f.tipoCabeca==='bandana'){
      cb.add(g.cil, faixa, 6.7*CX, 1.2, 6.5, 0, 4.7, 0).add(g.caixa, faixa, 1.0, 2.4, 0.4, 1.7, 3.7, -3.1)
        .add(g.esfera, cabelo, 3.2*CX, 2.3, 3.1, 0, 5.0, -0.3);
    } else {
      cb.add(g.caixa, cabelo, 5.2*CX, 0.5, 3.5, 0, 3.3, -1.4);                 // careca: só a nuca
    }
    cb.mesh(cabeca);

    /* braços: ombro no topo do peito; manga + braço, antebraço (com
       relógio, pulseira ou tatuagem), mão */
    const bracos = [], antebracos = [], maos = [];
    for(const [k, sx] of [[0,-1],[1,1]]){
      const ombro = junta(peito, sx*(3.9*L+0.4), 4.0, 0);
      const br = new Acumulador().capsula(6.0, 1.1, pele, 0, -3.0, 0);
      if(!f.regata || pm) br.capsula(3.4, 1.35, pm ? '#8b94a5' : camisa, 0, -1.5, 0);
      br.mesh(ombro);
      const cotovelo = junta(ombro, 0, -6.0, 0);
      const ab = new Acumulador().capsula(5.6, 0.98, pele, 0, -2.8, 0);
      if(k===1 && f.tatuagem && !pm) ab.capsula(2.6, 1.02, '#4a3a34', 0, -2.6, 0);
      if(k===0 && f.relogio && !pm) ab.add(g.cil, '#222', 2.4, 0.7, 2.4, 0, -5.0, 0).add(g.caixa, '#cfd3d8', 1.3, 0.75, 0.5, 0, -5.0, 1.05);
      if(k===1 && f.pulseira && !pm) ab.add(g.cil, faixa, 2.35, 0.8, 2.35, 0, -5.0, 0);
      if(pm) ab.add(g.cil, '#111', 2.5, 0.9, 2.5, 0, -5.0, 0);               // luva
      ab.mesh(cotovelo);
      const mao = junta(cotovelo, 0, -5.6, 0);
      const punho = new Acumulador().add(g.esfera, pm ? '#111' : pele, 1.25, 1.4, 1.15, 0, -0.9, 0).mesh(mao);
      bracos.push(ombro); antebracos.push(cotovelo); maos.push({j:mao, punho});
    }

    /* pernas: quadril pendurado na pélvis; coxa, canela (com meia), pé */
    const coxas = [], joelhos = [], pes = [];
    for(const sx of [-1,1]){
      const quadril = junta(pelvis, sx*2.0*L, -0.6, 0);
      const cx = new Acumulador().capsula(7.6, 1.55, calca, 0, -3.8, 0);
      if(f.bermuda && !pm) cx.capsula(3.2, 1.3, pele, 0, -6.6, 0);
      cx.mesh(quadril);
      const joelho = junta(quadril, 0, -7.6, 0);
      const cn = new Acumulador().capsula(7.0, 1.22, (f.bermuda && !pm) ? pele : calca, 0, -3.5, 0);
      if(f.bermuda && f.meia && !pm) cn.add(g.cil, frac(f.sem+'mc')<0.7 ? BRANCO : PRETO, 2.6, 1.6, 2.6, 0, -6.0, 0);
      if(pm) cn.add(g.cil, '#111', 2.8, 3.2, 2.8, 0, -5.4, 0);               // coturno
      cn.mesh(joelho);
      const pe = junta(joelho, 0, -7.0, 0);
      new Acumulador().add(g.caixa, pm ? '#111' : tenis, 2.7, 1.7, 4.4, 0, -0.6, 0.9)
        .add(g.caixa, '#333', 2.8, 0.5, 4.5, 0, -1.25, 0.9)
        .add(g.caixa, tenis===BRANCO||tenis==='#f0f0f0'||tenis==='#e8e8e8' ? '#c0392b' : BRANCO, 2.85, 0.35, 1.6, 0, -0.7, 0.4).mesh(pe);
      coxas.push(quadril); joelhos.push(joelho); pes.push(pe);
    }

    /* PM: cassetete na mão direita, escudo na esquerda (só na carga) */
    let cassetete=null, escudo=null;
    if(pm){
      cassetete = new Acumulador().add(g.cil, '#1a1a1a', 0.8, 11, 0.8, 0, -2.0, 4.5, Math.PI/2, 0, 0).mesh(maos[1].j);
      escudo = new Acumulador().add(g.caixa, '#cfd8e0', 9, 14, 0.6, 0, 3, 3.5).mesh(maos[0].j, true);
      escudo.visible = false;
    }

    /* sombra: um disco escuro no chão, mais barato que sombra de luz */
    const sombra = new THREE.Mesh(g.disco, mat(PRETO, {transparent:true, opacity:0.34, depthWrite:false}));
    sombra.rotation.x = -Math.PI/2; sombra.position.y = 0.8; sombra.scale.set(8.5, 6.5, 1);
    raiz.add(sombra);

    return {raiz, pelvis, tronco, peito, pescoco, cabeca, bracos, antebracos, maos, coxas, joelhos, pes,
            sombra, cassetete, escudo};
  }

  /* =======================================================
     O BONECO DO BLENDER (ferramentas/boneco_base.py → img/boneco.glb,
     embutido em dados/boneco_glb.js). Quando o GLB e o GLTFLoader estão
     carregados, cada figura é um clone do modelo com esqueleto
     (SkeletonUtils.clone); as variantes (cabelo, boné, barba, óculos,
     brinco, relógio, corrente) são ligadas por nome a partir da ficha,
     e os materiais recoloridos por nome (pele, camisa, faixa, calça,
     tênis, cabelo, boné). Enquanto o GLB não chegou — ou onde ele não
     existe — fica o corpo de caixas.

     A POSE NOS OSSOS. A animação escreve ângulos por junta no meu
     referencial (junta com o filho pendurado em −Y, frente em +Z, e
     todas as juntas alinhadas com a raiz no repouso). O osso do Blender
     tem outro referencial (o Y dele aponta ao longo do osso). A
     conversão: a rotação R que eu quero, expressa no espaço do PAI do
     osso, é Cp⁻¹·R·Cp, onde Cp é a rotação de repouso do pai em relação
     à raiz do modelo; a rotação local nova é isso vezes a local de
     repouso. Guardo Cp e a local de repouso de cada osso no clone.
     ======================================================= */
  let modeloGLB = null, carregandoGLB = false, estatMalha = null;
  const ALTURA_GLB = 1.75;          // metros, no Blender

  /* =======================================================
     AFINAR A MALHA — agrupamento de vértices por célula
     Divide a caixa da peça numa grade (cfg.afinarCelulas células na
     maior dimensão); todo vértice que cai na mesma célula vira um só,
     na média das posições, com os outros atributos (uv, ossos, pesos)
     do primeiro que chegou. Triângulo que ficou com dois cantos na
     mesma célula some. As normais são recalculadas. Pra um boneco de
     30 px na tela a diferença não se vê; pra placa é 10× menos
     triângulo. A geometria de entrada não é alterada.
     ======================================================= */
  function triangulosDe(g){
    const idx = g.getIndex();
    return Math.floor((idx ? idx.count : g.getAttribute('position').count) / 3);
  }
  function afinarMalha(g, celulas){
    const pos = g.getAttribute('position');
    if(!pos || pos.count < 300) return null;        // peça miúda: não vale
    const idx = g.getIndex();
    const nTri = triangulosDe(g);
    g.computeBoundingBox();
    const bb = g.boundingBox, tam = new THREE.Vector3(); bb.getSize(tam);
    /* a célula é fixa em metros do modelo — a altura do boneco dividida
       em `celulas` —, e não relativa à caixa da peça: a cabeça tem 27 cm
       e 10 mil triângulos, e uma grade relativa a ela não afinava nada */
    const cel = ALTURA_GLB / (celulas || 48);
    const nx = Math.max(1, Math.ceil(tam.x/cel)+1), ny = Math.max(1, Math.ceil(tam.y/cel)+1);
    const chaveDe = i => {
      const cx = Math.floor((pos.getX(i) - bb.min.x)/cel);
      const cy = Math.floor((pos.getY(i) - bb.min.y)/cel);
      const cz = Math.floor((pos.getZ(i) - bb.min.z)/cel);
      return (cz*ny + cy)*nx + cx;
    };
    /* célula → índice novo; soma das posições pra tirar a média */
    const novoDe = new Int32Array(pos.count).fill(-1);
    const celulaIdx = new Map();
    const repr = [];                 // vértice representante (o primeiro)
    const soma = [], conta = [];
    for(let i=0;i<pos.count;i++){
      const k = chaveDe(i);
      let n = celulaIdx.get(k);
      if(n === undefined){ n = repr.length; celulaIdx.set(k, n); repr.push(i); soma.push([0,0,0]); conta.push(0); }
      novoDe[i] = n;
      soma[n][0] += pos.getX(i); soma[n][1] += pos.getY(i); soma[n][2] += pos.getZ(i); conta[n]++;
    }
    const nNovo = repr.length;
    if(nNovo > pos.count * 0.8) return null;         // já era magra
    /* os triângulos que sobrevivem */
    const tri = [];
    const lerIdx = idx ? (t => idx.getX(t)) : (t => t);
    for(let t=0; t<nTri; t++){
      const a = novoDe[lerIdx(t*3)], b = novoDe[lerIdx(t*3+1)], c = novoDe[lerIdx(t*3+2)];
      if(a===b || b===c || a===c) continue;
      tri.push(a, b, c);
    }
    if(!tri.length) return null;
    const out = new THREE.BufferGeometry();
    for(const nome of Object.keys(g.attributes)){
      const at = g.attributes[nome];
      const dim = at.itemSize;
      const Ctor = at.array.constructor;
      const arr = new Ctor(nNovo * dim);
      for(let n=0; n<nNovo; n++){
        const i = repr[n];
        if(nome === 'position'){
          arr[n*3] = soma[n][0]/conta[n]; arr[n*3+1] = soma[n][1]/conta[n]; arr[n*3+2] = soma[n][2]/conta[n];
        } else for(let k=0;k<dim;k++) arr[n*dim+k] = at.array[i*dim+k];
      }
      out.setAttribute(nome, new THREE.BufferAttribute(arr, dim, at.normalized));
    }
    out.setIndex(tri);
    out.computeVertexNormals();
    out.computeBoundingBox(); out.computeBoundingSphere();
    for(const gr of (g.groups||[])) out.addGroup(0, tri.length, gr.materialIndex||0);
    if(g.groups && g.groups.length > 1) out.clearGroups();   // vários materiais: fica um só (não é o caso do boneco)
    return out;
  }
  const ALTURA_CAIXAS = 34;         // a altura do corpo de caixas, na escala 1
  /* OS DOIS NÍVEIS (pedido do dono, 27/09/2026: "cena de 300 bonecos").
     O modelo do Blender tem ~22 mil triângulos por boneco; a cabeça (10
     mil) e o cabelo (8 mil) são quase tudo. Afinar na chegada pela grade
     dava 2,2 mil, mas levava o rosto junto — a cabeça virava uma bolota.
     Agora o afinado sai pronto de `ferramentas/afinar_boneco.mjs`, com o
     simplificador do meshoptimizer, em dois níveis: o de PERTO (~2,4 a
     3,3 mil, com o rosto, as mãos e o cabelo) e o de LONGE (~0,9 a 1,3
     mil) pra quem sai pequeno na tela (ver `trocarNivel`). O GLB afinado
     diz `asset.extras.afinado` e não passa pela grade de novo. Sem ele (a
     página que não leva os arquivos novos), vale o de antes: o detalhado,
     afinado na chegada. A vitrine com o detalhado não troca de nível. */
  let modeloLonge = null;
  const detalhado = () => window.MODELO_BONECO === 'detalhado';
  function carregarGLB(){
    if(modeloGLB || carregandoGLB) return;
    if(typeof GLTFLoader !== 'function') return;
    carregandoGLB = true;
    const D = TO.dados || {};
    const falhou = err=>{
      console.warn('boneco.glb: '+(err && (err.message||err))+' — fica o corpo de cápsulas');
      carregandoGLB = false;
    };
    const longe = ()=>{
      if(detalhado()) return;
      lerGLB(D.bonecoLongeGLB, URL_LONGE, gltf=>{ modeloLonge = prepararModelo(gltf.scene); },
        err=>console.warn('boneco_longe.glb: '+(err && (err.message||err))+' — todo mundo no nível de perto'));
    };
    /* o detalhado (a vitrine, ou quando o de perto não veio) */
    const doDetalhado = ()=> lerGLB(D.bonecoGLB, URL_GLB, gltf=>{ pronto(gltf); longe(); }, falhou);
    if(detalhado()) doDetalhado();
    else lerGLB(D.bonecoPertoGLB, URL_PERTO, gltf=>{ pronto(gltf); longe(); },
      err=>{ console.warn('boneco_perto.glb: '+(err && (err.message||err))+' — vai o detalhado, afinado na chegada'); doDetalhado(); });
  }
  /* o Lambert (mais barato que o Standard, e a cena não tem PBR), com o nome do material */
  /* A MÃO FECHADA (29/12/2026): o corpo vem de mão espalmada, dura, e não tem osso de dedo. Na chegada do modelo os dedos se dobram na malha,
     em arco pra dentro da palma, e o polegar por cima: punho na briga, mão solta no andar. No osso da mão o comprido é o Y, a
     grossura é o X (a palma pra +X na direita e −X na esquerda) e o polegar fica pro lado do −Z */
  function fecharAMao(o){
    const g = o.geometry, sk = o.skeleton, P = g && g.getAttribute('position'), N = g && g.getAttribute('normal'), I = g && g.getAttribute('skinIndex'), W = g && g.getAttribute('skinWeight');
    if(!P || !I || !W || !sk || g.userData.maoFechada) return;
    g.userData.maoFechada = true;
    const NO = 0.094, R = 0.027, GIRO = 3.05, v = new THREE.Vector3(), nr = new THREE.Vector3(), M = new THREE.Matrix4(), Mi = new THREE.Matrix4(), n3 = new THREE.Matrix3(), n3i = new THREE.Matrix3();
    for(const [nome, dir] of [['maoD', 1], ['maoE', -1]]){
      const k = sk.bones.findIndex(b => b.name === nome); if(k < 0) continue;
      M.multiplyMatrices(sk.boneInverses[k], o.bindMatrix); Mi.copy(M).invert(); n3.getNormalMatrix(M); n3i.getNormalMatrix(Mi);
      for(let i = 0; i < P.count; i++){
        let w = 0; for(let j = 0; j < 4; j++) if(I.getComponent(i, j) === k) w += W.getComponent(i, j);
        if(w < 0.5) continue;
        v.fromBufferAttribute(P, i).applyMatrix4(M); let u = v.x*dir + 0.022, mexeu = false;
        if(v.y > NO){
          const f = Math.min(GIRO, (v.y - NO)/R), c = Math.cos(f), s = Math.sin(f), rr = R - Math.max(-0.02, Math.min(0.02, u));
          v.y = NO + rr*s; u = R - rr*c; mexeu = true;
          if(N){ nr.fromBufferAttribute(N, i).applyMatrix3(n3).normalize(); const nu = nr.x*dir, ny = nr.y; nr.x = (nu*c + ny*s)*dir; nr.y = ny*c - nu*s; nr.applyMatrix3(n3i).normalize(); N.setXYZ(i, nr.x, nr.y, nr.z); }
        } else if(v.z < -0.078){ const q = Math.min(1, (-0.078 - v.z)/0.04); v.z += 0.032*q; u += 0.028*q; v.y += 0.012*q; mexeu = true; }
        if(mexeu){ v.x = (u - 0.022)*dir; v.applyMatrix4(Mi); P.setXYZ(i, v.x, v.y, v.z); }
      }
    }
    P.needsUpdate = true; if(N) N.needsUpdate = true;
  }
  function prepararModelo(m){
    m.updateMatrixWorld(true);
    m.traverse(o=>{
      if(o.isSkinnedMesh){ try{ fecharAMao(o); }catch(e){ console.warn('a mão ficou aberta: ' + (e && e.message)); } }
      if(o.isMesh){
        const mt = o.material;
        const novo = new THREE.MeshLambertMaterial({color: mt.color ? mt.color.clone() : new THREE.Color('#ccc'),
          map: mt.map || null, transparent: !!mt.transparent, opacity: mt.opacity!==undefined ? mt.opacity : 1});
        novo.name = mt.name; o.material = remendar(novo);
        if(mt.name === 'pele' && mt.map){
          /* O ROSTO NA MESMA COR DO CORPO (o dono, 06/10/2026, no jogo 2D: "a
             cor do rosto do boneco deve ser a mesma do corpo"): a textura da
             pele (o mapa de detalhe do MakeHuman: lábio, olho, sobrancelha)
             é lida como linear — o branco dela é a pele exata da cor do
             vértice, nos nove tons. Marcada, a junção leva a UV dela. */
          mt.map.colorSpace = THREE.LinearSRGBColorSpace; mt.map.needsUpdate = true;
          mt.map.userData.pele = true;
          if(!texRosto) texRosto = mt.map;
        }
        o.frustumCulled = false;
      }
    });
    return m;
  }
  function pronto(gltf){
    modeloGLB = gltf.scene;
    modeloGLB.updateMatrixWorld(true);
    /* A MALHA É AFINADA NA CHEGADA (fps do dono, 08/09/2026) quando o
       modelo é o detalhado: ~23 mil triângulos por boneco; com 52
       bonecos na tela eram 1,26 milhão de triângulos por quadro pra
       figuras de 30 px — era isso, e não a resolução nem a luz, que
       derrubava o fps (medido: 12 bonecos, 49 fps; 52, 4 fps). Cada
       peça passa uma vez por `afinarMalha` e todo boneco nasce da malha
       afinada. O de perto já vem afinado; a vitrine, de propósito, não. */
    const jaAfinado = !!(gltf.asset && gltf.asset.extras && gltf.asset.extras.afinado);
    if(cfg.afinarMalha && !jaAfinado && !detalhado()){
      let antes = 0, depois = 0;
      modeloGLB.traverse(o=>{
        if(!o.isMesh || !o.geometry) return;
        /* O CORPO E A CABEÇA NÃO SE AFINAM NA GRADE (jogo 2D, 06/10/2026):
           o corpo do MakeHuman juntava vértice de pele com o de camisa (as
           pontas da camisa, a cintura fina) e a UV do rosto desmanchava; os
           acessórios seguem afinados */
        if(/^corpo/.test(o.name) || (o.parent && /^corpo/.test(o.parent.name))) return;
        if(/^(cabeca|cabelo_|bone_|bandana|barba_|rosto_)/.test(o.name) || (o.parent && /^(cabeca|cabelo_|rosto_)/.test(o.parent.name))) return;
        antes += triangulosDe(o.geometry);
        const g = afinarMalha(o.geometry, cfg.afinarCelulas);
        if(g){ o.geometry.dispose(); o.geometry = g; }
        depois += triangulosDe(o.geometry);
      });
      estatMalha = {antes, depois};
    }
    nomesGLB = new Set(); modeloGLB.traverse(o=>{ if(o.isMesh) nomesGLB.add(o.name); });
    prepararModelo(modeloGLB);
    /* troca as figuras já feitas de caixa pelo modelo */
    for(const [d,fg] of figuras){ scene.remove(fg.corpo.raiz); figuras.delete(d); }
    carregandoGLB = false;
  }
  /* LER UM GLB: do base64 em `dados` (a página empacotada num HTML só),
     ou do arquivo em `url` */
  function lerGLB(dados, url, ok, erro){
    /* O ARQUIVO, E NÃO O BASE64.
       No artefato o GLB vinha embutido e era decodificado à mão porque
       o sandbox barra requisição — até de data-URI. No repositório não
       há esse muro: a página 3D já roda por servidor local (módulo ES
       não carrega em file://), então o modelo é o arquivo em `img/` e
       quem busca é o próprio GLTFLoader. O base64 continua valendo
       quando alguém o carrega: é o caminho de quem empacota a página
       inteira num HTML só. */
    let bin = null;
    if(dados){
      const b64 = dados.indexOf(',') >= 0 ? dados.slice(dados.indexOf(',')+1) : dados;
      try{
        const txt = atob(b64); bin = new Uint8Array(txt.length);
        for(let i=0;i<txt.length;i++) bin[i] = txt.charCodeAt(i);
      }catch(err){ console.warn('boneco: base64 inválido — vai buscar o arquivo'); bin = null; }
    }
    /* A TEXTURA DO ROSTO SEM BLOB: o GLTFLoader tira a imagem do GLB e
       carrega por `blob:` — com ImageBitmapLoader, que usa fetch —, e o
       sandbox do artifact bloqueia. Aqui o PNG é achado no próprio GLB
       (o primeiro image com bufferView), vira data-URI, e um
       modificador de URL troca qualquer `blob:` por ele; o carregador
       de imagem passa a ser o de <img>, que aceita data-URI. */
    let dataPng = null;
    try{
      if(!bin) throw 0;                       // sem binário em mão: o loader resolve
      const dv = new DataView(bin.buffer);
      const lenJson = dv.getUint32(12, true);
      const json = JSON.parse(new TextDecoder().decode(new Uint8Array(bin.buffer, 20, lenJson)));
      const img = (json.images||[]).find(i=>i.bufferView!==undefined);
      if(img){
        const bv = json.bufferViews[img.bufferView];
        const ini = 20 + lenJson + 8 + (bv.byteOffset||0);
        const bytes = new Uint8Array(bin.buffer, ini, bv.byteLength);
        let str=''; for(let i=0;i<bytes.length;i+=8192) str += String.fromCharCode.apply(null, bytes.subarray(i, i+8192));
        dataPng = 'data:'+(img.mimeType||'image/png')+';base64,'+btoa(str);
      }
    }catch(err){ if(err) console.warn('boneco: sem textura ('+err.message+')'); }
    const gerente = new THREE.LoadingManager();
    if(dataPng) gerente.setURLModifier(u => (typeof u==='string' && u.indexOf('blob:')===0) ? dataPng : u);
    const carregador = new GLTFLoader(gerente);
    /* o parser escolhe ImageBitmapLoader (fetch) quando `createImageBitmap`
       existe; escondendo a função durante o `parse` ele cai no
       TextureLoader, que carrega por <img> e aceita a data-URI */
    const cib = window.createImageBitmap;
    try{ window.createImageBitmap = undefined; }catch(_){}
    if(bin) carregador.parse(bin.buffer, '', ok, erro);
    else carregador.load(url, ok, undefined, erro);
    try{ window.createImageBitmap = cib; }catch(_){}
  }

  /* que peças da ficha ficam ligadas */
  let nomesGLB = new Set();   // as malhas que o modelo carregado tem
  function variantesDe(f, pm, org){
    const on = new Set();
    if(pm){ for(const n of ['cabelo_raspado','relogio_mostrador','relogio_pulseira']) on.add(n); return on; }
    let tc = f.tipoCabeca;
    /* o modelo leve não tem boné nem bandana: cai num penteado */
    if((tc==='bone' || tc==='bone-tras') && !nomesGLB.has('bone_copa')) tc = 'jaca';
    if(tc==='bandana' && !nomesGLB.has('bandana')) tc = 'jaca';
    if(CORTES[tc]){ if(nomesGLB.has('cabelo_' + tc)) on.add('cabelo_' + tc); else tc = 'degrade'; }
    if(tc==='curto') on.add('cabelo_curto');
    else if(tc==='raspado') on.add('cabelo_raspado');
    else if(tc==='black') on.add('cabelo_black');
    else if(tc==='moicano'){ on.add('cabelo_moicano'); on.add('cabelo_moicano_crista'); }
    else if(tc==='comprido'){ on.add('cabelo_comprido'); on.add('cabelo_comprido_nuca'); }
    else if(tc==='cacheado') on.add('cabelo_cacheado');
    else if(tc==='degrade') on.add('cabelo_degrade');
    else if(tc==='topete') on.add('cabelo_topete');
    else if(tc==='franja') on.add('cabelo_franja');
    else if(tc==='entradas') on.add('cabelo_entradas');
    else if(tc==='rabo'){ on.add('cabelo_rabo'); on.add('cabelo_rabo_elastico'); on.add('cabelo_rabo_ponta'); }
    else if(tc==='coque'){ on.add('cabelo_coque'); on.add('cabelo_coque_bola'); }
    else if(tc==='bone'){ on.add('bone_copa'); on.add('bone_aba'); on.add('cabelo_raspado'); }
    else if(tc==='bone-tras'){ on.add('bone_copa'); on.add('bone_aba_tras'); on.add('cabelo_raspado'); }
    else if(tc==='bandana'){ on.add('bandana'); on.add('bandana_ponta'); on.add('cabelo_raspado'); }
    if(f.barba===1) on.add('barba_cavanhaque'); else if(f.barba===2) on.add('barba_cheia'); else if(f.barba===3) on.add('barba_bigode');
    if(f.oculos===1) for(const n of ['oculos_grau_aro-1','oculos_grau_aro1','oculos_grau_lente-1','oculos_grau_lente1','oculos_grau_haste-1','oculos_grau_haste1','oculos_grau_ponte']) on.add(n);
    if(f.oculos===2) for(const n of ['oculos_escuros_lente-1','oculos_escuros_lente1','oculos_escuros_haste-1','oculos_escuros_haste1','oculos_escuros_ponte']) on.add(n);
    if(f.brinco) on.add('brinco');
    if(f.corrente) on.add('corrente');
    if(f.cordao){ on.add('cordao_grosso'); on.add('cordao_medalha'); }
    if(f.anel) on.add('anel');
    if(f.relogio){ on.add('relogio_pulseira'); on.add('relogio_mostrador'); }
    if(f.pulseira) on.add('pulseira');
    /* (por baixo do moletom não aparecem, e furavam o pano) */
    if(org && org.moletom) for(const v of [...on]) if(/^(cordao|corrente|relogio|pulseira)/.test(v)) on.delete(v);
    return on;
  }
  const VARIANTE = /^(cabelo_|bone_|bandana|barba_|oculos_|brinco|corrente|cordao_|anel|relogio_|pulseira)/;

  /* =======================================================
     ESTUDO (06/09/2026): QUEM É QUEM QUANDO A CAMISA É DA MESMA COR
     Um quinto das rivalidades de praça tem a mesma cor primária (139
     de 697 pares) e uma em catorze tem primária E secundária iguais
     (Gaviões × Pavilhão 9, Aliança × Falange Coral). Vista de cima,
     o que se enxerga do boneco é cabeça, ombros e o chão em volta —
     é aí que a torcida tem de se dizer. Três recursos, cada um com a
     sua chave em `estudo`, pro dono comparar na bancada:
       · desenho — a camisa tem um DESENHO fixo por torcida (lisa,
         ombros na 2ª cor, listras verticais, metade a metade, faixa
         no peito), pintado por vértice na malha do GLB. Duas torcidas
         da mesma cena com as mesmas cores nunca ficam com o mesmo
         desenho: o registro da cena desempata.
       · boneCor2 — todo boné e bandana na 2ª cor da torcida.
       · sombra — uma sombra colorida no chão, por baixo dos pés, na
         2ª cor (desenhada pela camada 2D, em combate.desenharRotulo).
     ======================================================= */
  /* DECISÃO DO DONO (06/09/2026), depois do estudo:
       · calção sempre na 1ª cor da torcida; quando OUTRA torcida da cena
         tem a mesma primária, a que chegou depois (a nossa é sempre a
         primeira) sai com o calção na 2ª cor;
       · anel no chão, na 2ª cor, embaixo de todo mundo e em toda cena
         (dono, 28/12/2026; antes só com torcidas de primária igual), e
         nunca a cor do anel de outra torcida da mesma cena.
     `calcao` e `anel` em 'auto' aplicam a regra; os outros valores
     seguem existindo pra bancada. `desenho` e `boneCor2` continuam
     desligados até o dono escolher as variações de camisa. */
  const estudo = {desenho:'auto', boneCor2:false, anel:'auto', calcao:'auto'};

  /* A PALETA DA CENA: por torcida, a cor do calção e a do anel, e se
     a cena tem primária repetida. Lê os bondes da configuração
     (a nossa primeiro) e, sem bondes, o que os discos trazem. */
  let paletaJ = null, paleta = null, paletaN = -1; const _tc = new THREE.Color();
  function paletaDaCena(J){
    if(J && J === paletaJ && paleta && J.discos.length === paletaN) return paleta;
    paletaJ = J; paleta = {torcidas:{}, colisao:false}; paletaN = J ? J.discos.length : -1;
    if(!J) return paleta;
    const M = TO.mundo;
    const parecidas = (a,b)=> !!(a && b) && (M && M.coresParecidas
      ? M.coresParecidas(String(a).toUpperCase(), String(b).toUpperCase())
      : String(a).toLowerCase() === String(b).toLowerCase());
    /* TODA TORCIDA DA CENA, venha por onde vier (correção do dono,
       06/09/2026: o bar abria sem anel). Nas cenas de ação — bar,
       comércio, CT, recepção na praça — o rival não é bonde: ele chega
       por `cfg.rival` (J.rivalInfo) e os defensores nascem soltos pelos
       pontos da cena. E nos arredores chegam bondes no meio da noite
       (`reforcar`). Então a lista junta os bondes da configuração, o
       rival informado e o que os discos trazem; a nossa vai primeiro. */
    const lista = [], porNome = new Map();
    const juntar = (nome, cor, cor2, cor3, nossa)=>{
      if(!nome) return;
      const k = String(nome);
      if(porNome.has(k)){ if(nossa) porNome.get(k).nossa = true; return; }
      const t = {nome:k, cor:cor||null, cor2:cor2||null, cor3:cor3||null, nossa:!!nossa};
      porNome.set(k, t); lista.push(t);
    };
    for(const b of (J.bondes_||[])) juntar(b.nome||b.lado, b.cor, b.cor2, b.cor3, b.nossa);
    if(J.rivalInfo) juntar(J.rivalInfo.nome, J.rivalInfo.cor, J.rivalInfo.cor2, J.rivalInfo.cor3, false);
    for(const d of J.discos) juntar(d.torcida || d.lado, d.cor, d.cor2, d.cor3, d.doJogador && !(d.torcida && porNome.has(d.torcida) && !porNome.get(d.torcida).nossa && J.bondes_));
    lista.sort((a,b)=>(b.nossa?1:0)-(a.nossa?1:0));
    /* QUEM REPETE DESEMPATA CONTRA QUEM VEIO ANTES (correção do dono,
       06/09/2026, Imbatíveis × Aliança: as duas branco e preto, e o anel
       saía preto nas duas). O calção e o anel de quem repete a primária
       são a primeira cor da paleta dela que não se parece com a que as
       anteriores de mesma primária já usam — cai na 2ª, depois na 3ª,
       e no anel até na própria 1ª (Aliança: anel branco contra o preto
       dos Imbatíveis). */
    const escolher = (cands, evitar) =>
      cands.find(c => c && !evitar.some(e => parecidas(e, c))) || cands.find(Boolean) || null;
    /* (o anel preto não se lê no asfalto: a cor escura vai pro fim da fila) */
    const escura = c => { _tc.set(c); return 0.2126*_tc.r + 0.7152*_tc.g + 0.0722*_tc.b < 0.012; };
    const vistas = [], usados = [];
    for(const t of lista){
      if(paleta.torcidas[t.nome]) continue;
      const iguais = vistas.filter(v=>parecidas(v.cor, t.cor)).map(v=>paleta.torcidas[v.nome]);
      const repete = !!t.cor && iguais.length > 0;
      if(repete) paleta.colisao = true;
      const cands = [t.cor2, t.cor3, t.cor].filter(Boolean);
      /* o anel NUNCA repete o de quem veio antes (ordem do dono): esgotada a paleta, entra uma cor de reserva */
      const anel = escolher([...cands.filter(c=>!escura(c)), '#FFFFFF', '#E8C020', '#1B4F9C', '#E0603A', '#35B0A0', ...cands], usados);
      if(anel) usados.push(anel);
      paleta.torcidas[t.nome] = {repete, anel, calcao: repete ? escolher([t.cor2, t.cor3, '#202020', '#e8e2d0'], iguais.map(i=>i.calcao)) : t.cor || null};
      vistas.push(t);
    }
    return paleta;
  }
  function calcaoDe(J, d, sorteio){
    const m = estudo.calcao;
    if(m === false) return sorteio;
    if(m === 'primaria') return d.cor || sorteio;
    if(m === 'segunda') return d.cor2 || d.cor3 || sorteio;
    const t = paletaDaCena(J).torcidas[d.torcida || d.lado];
    return (t && t.calcao) || d.cor || sorteio;
  }
  /* a cor do anel do disco, 'lado' pra cor do lado, ou null sem anel */
  function anelDe(J, d){
    const m = estudo.anel;
    if(!m) return null;
    /* a vida da praça (o jogo 3D) não tem lado: ninguém leva anel */
    if((J && J.semAnel) || d.semAnel) return null;
    if(m === 'lado') return 'lado';
    const p = paletaDaCena(J), t = p.torcidas[d.anelDe || d.torcida || d.lado];
    return (t && t.anel) || d.cor2 || d.cor3 || 'lado';
  }
  /* VISTO DE CIMA o que aparece da camisa é o alto dos ombros e as
     mangas — faixa no peito e metade a metade somem na projeção
     (medido nas fotos do estudo). Os desenhos são os que se leem de
     cima: ombros na 2ª cor, mangas na 2ª cor, listras verticais. */
  /* as PROPOSTAS de camisa (06/09/2026), todas pintadas por vértice na
     malha do GLB; o dono escolhe quais ficam. A 3ª cor entra na
     'tricolor' e na 'ombros' quando existe. */
  const DESENHOS = ['lisa','ombros','mangas','listras','faixa-central','diagonal','gola','tricolor','listras-largas','gola-dupla'];
  /* A CAMISA DA TORCIDA (decisão do dono, 06/09/2026, sobre as nove
     propostas): torcida de TRÊS cores veste gola e punho duplo — a gola
     na 2ª cor, o punho com uma faixa na 2ª e outra na 3ª; torcida de
     DUAS cores é metade lisa, metade gola e punhos na 2ª cor, sorteada
     pelo nome — fixa em todo save, como o elenco. Sem desempate na
     cena: a camisa é identidade da torcida, não muda conforme o rival
     (quem separa paleta igual é o calção e o anel). */
  function desenhoDaTorcida(d, J){
    if(estudo.desenho !== 'auto') return estudo.desenho === 'lisa' ? 0 : Math.max(0, DESENHOS.indexOf(estudo.desenho));
    if(d.cor3) return DESENHOS.indexOf('gola-dupla');
    const chave = d.torcida || d.lado || '';
    return (Math.abs(hash32(chave)) % 2) ? DESENHOS.indexOf('gola') : 0;
  }
  function hash32(txt){
    let h = 2166136261; const s = String(txt);
    for(let i=0;i<s.length;i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h | 0;
  }
  /* a malha da camisa pintada por vértice, uma por (desenho, cores) */
  const geomCamisa = new Map();
  const matCamisaVC = new THREE.MeshLambertMaterial({vertexColors:true, color:0xffffff});
  matCamisaVC.name = 'camisa';
  function geometriaCamisa(base, idx, c1, c2, c3, nivel){
    /* (o nível entra na chave: a camisa do boneco de longe é mais magra) */
    const chave = idx+'|'+c1+'|'+c2+'|'+c3+'|'+(nivel||'');
    let g = geomCamisa.get(chave);
    if(g) return g;
    g = base.clone();
    const pos = g.getAttribute('position'); const n = pos.count;
    const cor = new Float32Array(n*3);
    const A = new THREE.Color(c1), B = new THREE.Color(c2 || c3 || '#202020'), C3 = new THREE.Color(c3 || c2 || '#202020');
    let xmin=1e9,xmax=-1e9,ymin=1e9,ymax=-1e9;
    for(let i=0;i<n;i++){ const x=pos.getX(i), y=pos.getY(i); if(x<xmin)xmin=x; if(x>xmax)xmax=x; if(y<ymin)ymin=y; if(y>ymax)ymax=y; }
    const desenho = DESENHOS[idx] || 'lisa';
    for(let i=0;i<n;i++){
      const x=pos.getX(i), y=pos.getY(i);
      const fx=(x-xmin)/(xmax-xmin||1), fy=(y-ymin)/(ymax-ymin||1);
      let segunda = false, terceira = false;
      if(desenho==='ombros')       segunda = fy > 0.80;                     // o alto dos ombros e a gola
      else if(desenho==='mangas')  segunda = Math.abs(x) > 0.21;            // as mangas
      else if(desenho==='listras') segunda = Math.floor(fx*5) % 2 === 1;    // cinco listras verticais
      else if(desenho==='listras-largas') segunda = Math.floor(fx*3) === 1; // uma faixa larga no meio
      else if(desenho==='faixa-central') segunda = Math.abs(x) < 0.075;    // uma listra fina no meio
      else if(desenho==='diagonal') segunda = Math.abs(x - 1.1*(y-1.20)) < 0.08;   // a faixa a tiracolo
      else if(desenho==='gola'){ segunda = (fy > 0.92 && Math.abs(x) < 0.16) || Math.abs(x) >= 0.25; } // gola e punhos
      else if(desenho==='gola-dupla'){                                       // gola na 2ª; punho duplo: 2ª e, na ponta, 3ª
        const ax = Math.abs(x);
        segunda = (fy > 0.92 && ax < 0.16) || (ax >= 0.236 && ax < 0.268);
        terceira = ax >= 0.268;
      }
      else if(desenho==='tricolor'){ segunda = fy > 0.80; terceira = !segunda && Math.abs(x) > 0.21; }  // ombros na 2ª, mangas na 3ª
      const c = terceira ? C3 : segunda ? B : A;
      cor[i*3]=c.r; cor[i*3+1]=c.g; cor[i*3+2]=c.b;
    }
    g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
    geomCamisa.set(chave, g);
    return g;
  }

  /* O ANEL NO CHÃO, EMBAIXO DE TODO MUNDO (dono, 28/12/2026: "Preciso que todas as cenas de torcidas tenham os anéis embaixo dos
     bonecos, inclusive dos policiais, fica mais fácil assim"). Antes saía só quando duas torcidas tinham a mesma primeira cor, e só
     embaixo dos bonecos inteiros: a multidão em peças, a miniatura e o PM ficavam sem. Agora é uma malha só pra cena toda (duas, com a dos
     PMs, tracejada): um quadrado com o desenho do anel por pessoa, 2 triângulos cada. A borda escura vem no desenho, pra ler em qualquer chão. */
  const COR_PM = '#dfe6ee';
  function desenhoDoAnel(tracejado){
    const n = 128, cv = document.createElement('canvas'); cv.width = cv.height = n; const x = cv.getContext('2d'), m = n / 2, volta = (raio, larg, cor) => { x.lineWidth = larg; x.strokeStyle = cor; x.beginPath(); x.arc(m, m, raio, 0, 6.2832); x.stroke(); };
    if(tracejado) x.setLineDash([m * 0.88 * 6.2832 / 16, m * 0.88 * 6.2832 / 16]);
    volta(m * 0.84, m * 0.30, 'rgba(0,0,0,0.6)'); volta(m * 0.84, m * 0.17, '#ffffff');
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  }
  /* NA ARQUIBANCADA (29/12/2026) a cadeira e o degrau de cima tapavam o anel: aparecia 18% no Barradão. Ali (`cfg.anelPorCima`, em px) ele é comparado como se estivesse
     um passo mais perto da câmera: passa por cima da cadeira, continua atrás de parede e de gente na frente, e não sai do lugar */
  const puxaAnel = {value:0};
  const anelPuxado = m => { m.onBeforeCompile = sh => { sh.uniforms.puxaAnel = puxaAnel; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float puxaAnel;').replace('#include <project_vertex>', '#include <project_vertex>\n{ vec4 pA = projectionMatrix * (mvPosition + vec4(0.0, 0.0, puxaAnel, 0.0)); gl_Position.z = pA.z / pA.w * gl_Position.w; }'); }; return m; };
  let aneis = null; const _ac = new THREE.Color();
  /* (a altura, em px: o piso do Castelão gravado é 4 cm mais alto que o zero e enterrava o anel e a sombra; medido em 29/12/2026, 4% do anel aparecia) */
  const ALTO_DO_ANEL = 0.88, ALTO_DA_SOMBRA = 0.8;
  function malhaDosAneis(tracejado){
    const m = new THREE.InstancedMesh(new THREE.PlaneGeometry(2, 2), anelPuxado(new THREE.MeshBasicMaterial({map:desenhoDoAnel(tracejado), transparent:true, depthWrite:false, fog:false})), MINI_MAX);
    m.setColorAt(0, _ac.set('#ffffff')); m.count = 0; m.frustumCulled = false; m.renderOrder = 1; m.name = tracejado ? 'bonecos-aneis-pm' : 'bonecos-aneis';
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.instanceColor.setUsage(THREE.DynamicDrawUsage); m.n = 0; scene.add(m); return m;
  }
  /* (caído e preso não têm anel: é o que diz quem ainda está de pé no bolo) */
  function porAnel(d, pm, q, e){
    if((cenaJ && cenaJ.semAnel) || (pm ? d.vivo === false || d.caido : !d.vivo || d.preso)) return;
    const cor = pm ? COR_PM : anelDe(cenaJ, d); if(!cor) return;
    if(!aneis || aneis.cena !== scene){ if(aneis) for(const m of [aneis.t, aneis.pm]) if(m.parent) m.parent.remove(m); aneis = {t:malhaDosAneis(false), pm:malhaDosAneis(true), cena:scene}; }
    const m = pm ? aneis.pm : aneis.t; if(m.n >= MINI_MAX) return;
    /* (visto na perspectiva o anel é redondo; na projeção de cima, achatado como a sombra) */
    const r = 9.6 * e, orto = camNivel && camNivel.isOrthographicCamera; _sp.set(q.x, q.y + ALTO_DO_ANEL * e, q.z); _ss.set(orto ? r * 1.1 : r, orto ? r * 0.82 : r, 1);
    m.setMatrixAt(m.n, _sm.compose(_sp, _sq, _ss)); m.setColorAt(m.n++, _ac.set(cor === 'lado' ? corLado(d.lado, false) : cor));
  }
  function fecharAneis(){
    puxaAnel.value = cfg.anelPorCima || 0;
    if(aneis) for(const m of [aneis.t, aneis.pm]) if(m.n || m.count){ m.count = m.n; m.instanceMatrix.needsUpdate = true; m.instanceColor.needsUpdate = true; }
  }
  /* =======================================================
     UMA MALHA SÓ POR BONECO (pedido do dono, 08/09/2026)
     O clone do GLB tem sete peças esqueletizadas (pele, camisa, faixa,
     calça, tênis, sola, meia), a cabeça e o cabelo pendurados no osso
     da cabeça e os adereços em outros ossos — catorze chamadas de
     desenho por boneco. Aqui tudo vira UM SkinnedMesh com cor por
     vértice: as peças esqueletizadas entram como estão (mesmos ossos,
     pesos remapeados pelo nome do osso), as penduradas em osso entram
     com o vértice levado ao espaço do corpo e peso 1 no osso de que
     pendem — o resultado é o mesmo de serem filhas dele. O material é
     um Lambert com vertexColors, sem a textura da pele (invisível a
     30 px). A geometria juntada é guardada por (variantes, cores,
     desenho): boneco da mesma torcida com o mesmo visual compartilha.
     ======================================================= */
  const geomJuntas = new Map();
  const matJunto = new THREE.MeshLambertMaterial({vertexColors:true, color:0xffffff});
  matJunto.name = 'junto';
  /* O ROSTO NA MALHA JUNTADA (06/10/2026): a junção jogava fora a UV e a
     textura — o boneco do jogo não tinha olho, boca nem sobrancelha. A
     malha juntada agora leva a UV da cabeça (as outras peças apontam pra
     um texel branco da nuca) e este material lê a textura do rosto. O
     alfa da textura diz como ela entra: 255 multiplica a cor do vértice
     (a pele), 128 é cor própria — o branco do olho e a íris não
     escurecem em pele escura (ferramentas/boneco_base.py). */
  let texRosto = null, matJuntoRosto = null;   // a textura da pele (a do primeiro nível que chegou)
  function materialJunto(){
    if(!texRosto) return matJunto;
    if(matJuntoRosto) return matJuntoRosto;
    matJuntoRosto = new THREE.MeshLambertMaterial({vertexColors:true, color:0xffffff, map:texRosto});
    matJuntoRosto.name = 'junto';
    /* (no 3D o `#include <color_fragment>` fica: a noite do cenário,
       `comNoite`, se pendura nele. A conta do alfa vem depois e devolve a
       cor própria — divide o vértice de volta — onde o alfa é 128; a pele
       de hoje é JPEG, alfa cheio, e ali nada muda) */
    matJuntoRosto.onBeforeCompile = sh => {
      sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>',
        '#include <color_fragment>\n#ifdef USE_COLOR\n  float kPele = clamp((diffuseColor.a / max(opacity, 0.01) - 0.5) * 2.0, 0.0, 1.0);\n' +
        '  diffuseColor.rgb = mix(diffuseColor.rgb / max(vColor, vec3(0.0001)), diffuseColor.rgb, kPele);\n  diffuseColor.a = opacity;\n#endif' + PONTILHADO);
    };
    /* (a noite do cenário encadeia o dela depois deste) */
    return remendar(matJuntoRosto);
  }
  const UV_BRANCO = [0.02, 0.5];      // a nuca: branco, alfa cheio
  /* AS ROUPAS DE TORCIDA (dono, 22/12/2026: "Vamos colocar tudo no jogo
     substituindo os bonecos"): a camisa, o moletom, o calção e a calça de
     js/diajogo/roupas3.js. Sem o arquivo (a página que não o carrega), ou
     em quem não é de torcida, vale o boneco liso de sempre.
     O desenho entra com o alfa 128 e na cor que a tela mostra (sRGB): aqui
     ele passa pra linear antes da luz, porque o Three r160 trabalha em
     linear. O alfa cheio é a pele, que multiplica a cor do vértice. */
  let ROUPAS = null;
  /* QUEM ESTÁ SUMINDO (o caído, o que tapa a câmera) é pontilhado, e não
     translúcido: na malha única do boneco a transparência mostrava o olho e a
     boca por dentro da cabeça. Só o material de quem some leva a conta. */
  const PONTILHADO = '\n#ifdef PONTILHADO\n  { ivec2 q = ivec2(mod(gl_FragCoord.xy, 4.0)); int k = q.x + q.y * 4;\n' +
    '    float b = k==0?0.:k==1?8.:k==2?2.:k==3?10.:k==4?12.:k==5?4.:k==6?14.:k==7?6.:k==8?3.:k==9?11.:k==10?1.:k==11?9.:k==12?15.:k==13?7.:k==14?13.:5.;\n' +
    '    if(opacity < (b + 0.5) / 16.0) discard; }\n#endif';
  const SRGB_LINEAR = 'vec3 panoLinear( vec3 c ){ return mix( c / 12.92, pow( ( c + 0.055 ) / 1.055, vec3( 2.4 ) ), step( 0.04045, c ) ); }\n';
  /* (o boneco na frente da câmera fica transparente: o alfa da textura é o do desenho, sem a opacidade) */
  function roupas(){
    if(ROUPAS) return ROUPAS;
    const F = window.TO && TO.diaJogo && TO.diaJogo.roupas3;
    if(!F || !TO.diaJogo.camisas) return null;
    return ROUPAS = F(THREE, {rosto: () => texRosto, juntar: () => cfg.juntarPecas, material: tex => {
      tex.colorSpace = THREE.LinearSRGBColorSpace;
      const m = new THREE.MeshLambertMaterial({vertexColors:true, color:0xffffff, map:tex});
      m.name = 'junto';
      m.onBeforeCompile = sh => {
        sh.fragmentShader = sh.fragmentShader.replace('void main() {', SRGB_LINEAR + 'void main() {').replace('#include <color_fragment>',
          '#include <color_fragment>\n#ifdef USE_COLOR\n  float kPele = clamp((diffuseColor.a / max(opacity, 0.01) - 0.5) * 2.0, 0.0, 1.0);\n' +
          '  diffuseColor.rgb = mix(panoLinear(clamp(diffuseColor.rgb / max(vColor, vec3(0.0001)), 0.0, 1.0)), diffuseColor.rgb, kPele);\n  diffuseColor.a = opacity;\n#endif' + PONTILHADO);
      };
      return remendar(m);
    }});
  }
  const roupaDe = (f, pm) => !roupas() ? null : pm ? roupas().vestirPM(f) : roupas().vestir(f);
  const geomJuntasLonge = new Map();
  /* (quem é usado de novo vai pro fim da fila: por ordem de chegada, a primeira a sair era a do presidente, o mais antigo, em uso — 29/12/2026) */
  const guardada = (cache, chave) => { const g = cache.get(chave); if(g){ cache.delete(chave); cache.set(chave, g); } return g; };
  const guardar = (cache, chave, geo) => {
    cache.set(chave, geo);
    if(cache.size > 400){ const k0 = cache.keys().next().value; cache.get(k0).dispose(); cache.delete(k0); }
  };
  /* o corpo esqueletizado e as peças que aparecem */
  function pecasDe(modelo){
    const base = (()=>{ let b=null; modelo.traverse(o=>{ if(!b && o.isSkinnedMesh) b=o; }); return b; })();
    if(!base) return {base:null, pecas:[]};
    modelo.updateMatrixWorld(true);
    const pecas = [];
    modelo.traverse(o=>{ if(o.isMesh && o.visible && o.geometry && o.geometry.getAttribute('position')) pecas.push(o); });
    return {base, pecas};
  }
  function juntarPecas(modelo, chave, org, cores, tat){
    const {base, pecas} = pecasDe(modelo);
    if(!base) return null;
    let geo = guardada(geomJuntas, chave);
    if(!geo){ geo = geometriaJunta(base, pecas, org, cores, tat); guardar(geomJuntas, chave, geo); }
    const junto = new THREE.SkinnedMesh(geo, org ? roupas().material : materialJunto());
    junto.name = 'junto';
    junto.frustumCulled = false;
    junto.bind(base.skeleton, base.bindMatrix);
    base.parent.add(junto);
    junto.position.copy(base.position); junto.quaternion.copy(base.quaternion); junto.scale.copy(base.scale);
    for(const o of pecas) o.parent.remove(o);
    /* as peças escondidas (variantes desligadas) também saem: são só peso */
    const sobras = []; modelo.traverse(o=>{ if(o.isMesh && o !== junto) sobras.push(o); });
    for(const o of sobras) o.parent.remove(o);
    return junto;
  }
  /* A GEOMETRIA JUNTA: as peças numa malha só, com os ossos do corpo. Os
     dois níveis do boneco têm o mesmo esqueleto (os mesmos ossos, na mesma
     ordem), e a geometria de um serve no esqueleto do outro. */
  const ZONAS_DE_COR = {pele:1, calca:2, tenis:3, cabelo:4, bone:5};
  /* (as da roupa de torcida: o desenho da camisa, o da parte de baixo, e a gola e os punhos, que são cor) */
  const ZONAS_DE_ROUPA = {camisa:6, baixo:7}, ZONAS_DE_DEBRUM = {gola:8, punho:9, punho2:10};
  /* (e a peça que é variante — o penteado, o boné — leva o número dela nos bits de cima) */
  const idsDeVariante = new Map();
  const idDaVariante = nome => { let k = idsDeVariante.get(nome); if(!k){ k = idsDeVariante.size + 1; idsDeVariante.set(nome, k); } return k; };
  function geometriaJunta(base, pecas, org, cores, tat){
    const idxOsso = new Map(base.skeleton.bones.map((b,i)=>[b.name, i]));
    let geo;
    {
      const P=[], N=[], C=[], SI=[], SW=[], IDX=[], UV=[], Z=[];
      const invBase = new THREE.Matrix4().copy(base.matrixWorld).invert();
      const m4 = new THREE.Matrix4(), m3 = new THREE.Matrix3(), v = new THREE.Vector3(), n = new THREE.Vector3();
      const cor = new THREE.Color(), corPele = new THREE.Color(), corLuz = new THREE.Color(), corV = new THREE.Color(), MI = [];
      if(cores){ corPele.set(cores.pele); corLuz.set(cores.luz); }
      let deslocamento = 0;
      const fila = org ? roupas().filaDe(pecas, org, base) : pecas.map(o => ({o, g:o.geometry, casa:[0, 0, 1, 1]}));
      for(const {o, g, uv, casa, pano} of fila){
        const [ux, uy, uw, uh] = casa;
        const pos = g.getAttribute('position'), nor = g.getAttribute('normal');
        const col = g.getAttribute('color'), si = g.getAttribute('skinIndex'), sw = g.getAttribute('skinWeight');
        /* (a pele dos dois níveis: cada GLB traz a sua textura, marcada em `prepararModelo`) */
        const uvA = uv || (texRosto && o.material && o.material.map && o.material.map.userData.pele) ? g.getAttribute('uv') : null;
        const idx = g.getIndex();
        const nV = pos.count;
        /* transformação: peça pendurada em osso vai pro espaço do corpo */
        const pendurada = !o.isSkinnedMesh;
        let osso = -1;
        if(pendurada){
          m4.copy(invBase).multiply(o.matrixWorld);
          m3.getNormalMatrix(m4);
          let x = o.parent; while(x && !x.isBone) x = x.parent;
          osso = x ? (idxOsso.has(x.name) ? idxOsso.get(x.name) : -1) : -1;
        }
        /* remapeia os índices de osso de peças com esqueleto próprio pelo nome */
        let remap = null;
        if(o.isSkinnedMesh && o.skeleton !== base.skeleton){
          remap = o.skeleton.bones.map(b => idxOsso.has(b.name) ? idxOsso.get(b.name) : 0);
        }
        if(pano) cor.set(org.pele); else if(o.material && o.material.color) cor.copy(o.material.color); else cor.set('#cccccc');
        /* (a zona de cor da peça, pro boneco de peças: a pele, a calça, o tênis, o cabelo e o boné mudam de boneco pra boneco) */
        const nomeM = o.material && o.material.name;
        const zona = (pano ? ZONAS_DE_ROUPA[pano] : (org && ZONAS_DE_DEBRUM[nomeM]) || ZONAS_DE_COR[nomeM] || 0) + 16 * (VARIANTE.test(o.name) ? idDaVariante(o.name) : 0);
        /* (o corte de malandro: o degradê puxa pra pele, as luzes pra cor delas) */
        const mis = g.getAttribute('_mistura'), ta = tat && uvA ? g.getAttribute('_tatuagem') : null;
        for(let i=0;i<nV;i++){
          Z.push(zona); MI.push(mis ? mis.getX(i) : 0, mis ? mis.getY(i) : 0);
          v.fromBufferAttribute(pos, i); if(pendurada) v.applyMatrix4(m4);
          P.push(v.x, v.y, v.z);
          if(nor){ n.fromBufferAttribute(nor, i); if(pendurada) n.applyMatrix3(m3).normalize(); N.push(n.x, n.y, n.z); }
          else N.push(0, 1, 0);
          if(mis){ corV.copy(cor).lerp(corLuz, mis.getY(i)).lerp(corPele, mis.getX(i)); C.push(corV.r, corV.g, corV.b); }
          else if(col) C.push(col.getX(i), col.getY(i), col.getZ(i)); else C.push(cor.r, cor.g, cor.b);
          let pu = uvA ? uvA.getX(i) : UV_BRANCO[0], pv = uvA ? uvA.getY(i) : UV_BRANCO[1];
          if(ta && ta.getX(i) > 0 && tat[ta.getX(i)]){
            const k = ta.getX(i), q = TATUAGENS[k === 3 ? 'pescoco' : 'braco'][tat[k] - 1];
            pu = q[0] + q[2]*ta.getY(i); pv = q[1] + q[3]*ta.getZ(i);
          }
          UV.push(ux + pu*uw, uy + pv*uh);
          if(pendurada){ SI.push(Math.max(0, osso), 0, 0, 0); SW.push(1, 0, 0, 0); }
          else {
            const a = si.getX(i), b = si.getY(i), c = si.getZ(i), d = si.getW(i);
            SI.push(remap ? remap[a] : a, remap ? remap[b] : b, remap ? remap[c] : c, remap ? remap[d] : d);
            SW.push(sw.getX(i), sw.getY(i), sw.getZ(i), sw.getW(i));
          }
        }
        const nT = idx ? idx.count : nV;
        for(let t=0;t<nT;t++) IDX.push(deslocamento + (idx ? idx.getX(t) : t));
        deslocamento += nV;
      }
      geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
      geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
      if(texRosto) geo.setAttribute('uv', new THREE.Float32BufferAttribute(UV, 2));
      geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4));
      geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4));
      geo.setAttribute('zona', new THREE.Uint16BufferAttribute(Z, 1));
      geo.setAttribute('mistura', new THREE.Float32BufferAttribute(MI, 2));
      geo.setIndex(IDX);
      geo.computeBoundingSphere();
    }
    return geo;
  }

  /* VESTIR: as variantes da ficha ligadas, a cor de cada peça e o desenho
     da camisa — o mesmo nos dois níveis do boneco */
  const comGolaDe = (f, pm) => { const des = DESENHOS[f.desenho] || 'lisa'; return !pm && (des === 'gola' || des === 'gola-dupla'); };
  function coresDe(f, pm, org){
  /* A GOLA E O PUNHO SÃO MATERIAIS DO MODELO (06/10/2026): gola careca
     pequena em volta do pescoço e punho na boca da manga. Camisa de
     'gola' pinta os dois na 2ª cor; 'gola-dupla', o punho em duas
     faixas, a da boca na 3ª; lisa, tudo na cor da camisa.
     A FAIXA DO PEITO EM DUAS LISTRAS (pedido do dono, 06/10/2026: "as
     torcidas com 3 cores sejam representadas agora com a terceira cor
     também na camisa"): a de cima ('faixa') na 2ª cor, a de baixo
     ('faixa2') na 3ª; quem tem só duas cores pinta as duas na 2ª. */
  const des = DESENHOS[f.desenho] || 'lisa';
  const comGola = !pm && (des === 'gola' || des === 'gola-dupla');
  const camisaCor = pm ? '#8b94a5' : f.camisa;
  const cores = {pele:f.pele, camisa: camisaCor, faixa: pm ? '#747a86' : f.faixa,
              faixa2: pm ? '#747a86' : (f.cor3 || f.faixa),
              gola: comGola ? f.faixa : camisaCor, punho: comGola ? f.faixa : camisaCor,
              punho2: des === 'gola-dupla' ? (f.cor3 || f.faixa) : comGola ? f.faixa : camisaCor,
              calca: pm ? '#4d525d' : f.calca, tenis: pm ? '#111' : f.tenis, cabelo:f.cabelo, luz:CORTES[f.tipoCabeca] || f.cabelo,
              bone: f.corBone, sola:'#2a2a2a'};
  /* a camisa de organizada tem sempre o debrum */
  if(org && org.camisa){ cores.gola = org.gola; cores.punho = org.punho; cores.punho2 = org.punho2; }
  return cores;
  }
  function vestir(modelo, f, pm, on, cores, nivel){
    const comGola = comGolaDe(f, pm);
    const matsFig = new Map();
    modelo.traverse(o=>{
      if(!o.isMesh) return;
      if(VARIANTE.test(o.name)) o.visible = on.has(o.name);
      const nome = o.material.name;
      /* o desenho da camisa (estudo): cor por vértice na malha */
      if(nome === 'camisa' && !pm && f.desenho > 0 && !comGola && o.geometry.getAttribute('position')){
        o.geometry = geometriaCamisa(o.geometry, f.desenho, f.camisa, f.faixa, f.cor3, nivel);
        o.material = matCamisaVC;
        return;
      }
      if(cores[nome]){
        let m = matsFig.get(nome);
        if(!m){ m = remendar(o.material.clone()); m.color.set(cores[nome]); m._propria = true; matsFig.set(nome, m); }
        o.material = m;
      }
    });
  }
  /* a faixa do escudo de choque, com o nome */
  let matEscudo = null;
  function matDoEscudo(){
    if(matEscudo) return matEscudo;
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 80; const c = cv.getContext('2d');
    const pintar = () => { c.fillStyle = '#17181c'; c.fillRect(0, 0, 256, 80); c.fillStyle = '#fff'; c.font = '58px Anton, Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('POLÍCIA', 128, 43, 232); };
    pintar();
    const t = new THREE.CanvasTexture(cv); if('colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace;
    if(document.fonts) document.fonts.load('58px Anton').then(() => { pintar(); t.needsUpdate = true; }).catch(() => {});
    matEscudo = mat('#ffffff', {map:t}); return matEscudo;
  }
  function construirCorpoGLB(f, pm){
    const g = G();
    const raiz = new THREE.Group();
    const modelo = SkeletonUtils.clone(modeloGLB);
    const org = roupaDe(f, pm);
    const on = variantesDe(f, pm, org);
    const cores = coresDe(f, pm, org);
    vestir(modelo, f, pm, on, cores);
    /* uma malha só (cfg.juntarPecas): catorze chamadas viram uma */
    let junto = null, chave = null;
    if(cfg.juntarPecas){
      chave = [pm?'pm':'', [...on].sort().join(','), f.desenho||0,
               cores.pele, cores.camisa, cores.faixa, cores.calca, cores.tenis, cores.cabelo, cores.bone, f.cor3||'', org ? org.chave : '', pm || !f.tatuagens ? '' : f.tatuagens.join('')].join('|');
      try{ junto = juntarPecas(modelo, chave, org, cores, pm ? null : f.tatuagens); }catch(err){ console.warn('juntarPecas: '+(err && err.message)); junto = null; }
    }
    /* escala: o GLB tem 1,75 m; o corpo de caixas tinha 34 na escala 1 */
    modelo.scale.setScalar(ALTURA_CAIXAS/ALTURA_GLB);
    raiz.add(modelo);
    raiz.updateMatrixWorld(true);
    /* ossos: a local de repouso e a rotação de repouso do pai */
    const osso = n => { const b = modelo.getObjectByName(n); if(!b) console.warn('sem osso '+n); return b; };
    const prep = b => {
      if(!b) return null;
      const Lrest = b.quaternion.clone();
      const Cp = new THREE.Quaternion(); b.parent.getWorldQuaternion(Cp);
      const Rq = raiz.getWorldQuaternion(new THREE.Quaternion()).invert();
      Cp.premultiply(Rq);                       // relativo à raiz da figura
      return {b, Lrest, Cp, CpInv: Cp.clone().invert()};
    };
    const J = {
      pelvis: prep(osso('pelvis')), tronco: prep(osso('tronco')), pescoco: prep(osso('pescoco')), cabeca: prep(osso('cabeca')),
      ombro: [prep(osso('ombroD')), prep(osso('ombroE'))],
      cotovelo: [prep(osso('cotoveloD')), prep(osso('cotoveloE'))],
      mao: [prep(osso('maoD')), prep(osso('maoE'))],
      quadril: [prep(osso('quadrilD')), prep(osso('quadrilE'))],
      joelho: [prep(osso('joelhoD')), prep(osso('joelhoE'))],
      pe: [prep(osso('peD')), prep(osso('peE'))]
    };
    /* PM (dono, 06/09/2026: a mesma fisionomia dos bonecos): cassetete
       na mão direita, escudo na esquerda. Um grupo pendurado no osso da
       mão com a rotação inversa à de repouso do osso fica com os eixos
       do MODELO (frente +Z, cima +Y) — as peças se colocam em metros
       nesse referencial e giram junto com a mão. */
    let escudo = null, cassetete = null;
    if(pm){
      const noOsso = j => { const gr = new THREE.Group(); gr.quaternion.copy(j.Cp).multiply(j.Lrest).invert(); j.b.add(gr); return gr; };
      if(J.mao[1]){
        const gr = noOsso(J.mao[1]);
        cassetete = new THREE.Mesh(g.cil, mat('#1a1a1a')); cassetete.scale.set(0.034, 0.56, 0.034);
        cassetete.rotation.x = Math.PI/2; cassetete.position.set(0, -0.07, 0.17); gr.add(cassetete);
        const cabo = new THREE.Mesh(g.cil, mat('#3a3a3a')); cabo.scale.set(0.042, 0.12, 0.042);
        cabo.rotation.x = Math.PI/2; cabo.position.set(0, -0.07, -0.02); gr.add(cabo);
      }
      /* calça comprida: o modelo leve só tem bermuda na malha, então a
         canela do PM ganha um cano escuro pendurado no osso do joelho */
      if(!org) for(let k=0;k<2;k++) if(J.joelho[k]){      // (a farda já traz a calça comprida)
        const gr = noOsso(J.joelho[k]);
        const cano = new THREE.Mesh(g.cil, mat('#4d525d')); cano.scale.set(0.145, 0.62, 0.145); cano.position.set(0, -0.10, 0.004); gr.add(cano);
      }
      if(J.mao[0]){
        const gr = noOsso(J.mao[0]);
        escudo = new THREE.Mesh(g.caixa, mat('#cfd8e0', {transparent:true, opacity:0.42})); escudo.scale.set(0.50, 0.92, 0.015);
        escudo.position.set(0.07, -0.16, 0.17); gr.add(escudo);
        const faixaE = new THREE.Mesh(g.caixa, matDoEscudo()); faixaE.scale.set(0.42, 0.13, 0.022); faixaE.position.set(0.07, 0.06, 0.17); gr.add(faixaE);
        escudo.visible = false; faixaE.visible = false; escudo.faixa = faixaE;
      }
    }
    const sombra = new THREE.Mesh(g.disco, mat(PRETO, {transparent:true, opacity:0.34, depthWrite:false}));
    sombra.rotation.x = -Math.PI/2; sombra.position.y = 0.8; sombra.scale.set(8.5, 6.5, 1);
    raiz.add(sombra);
    /* os dois níveis: a geometria de perto é a do `junto`; a de longe sai na
       primeira vez que o boneco fica pequeno na tela (`trocarNivel`) */
    return {raiz, modelo, J, sombra, glb:true, escudo, cassetete, junto,
            nivel: {chave, f, pm, org: junto ? org : null, perto: junto ? junto.geometry : null, longe: undefined, eLonge: false}};
  }
  /* A GEOMETRIA DE LONGE de uma figura: o modelo de longe vestido igual e
     juntado igual, guardada pela mesma chave (quem tem o mesmo visual
     divide). Só clona o modelo de longe quando a chave é nova. */
  function geometriaDeLonge(nv){
    if(nv.longe !== undefined) return nv.longe;
    if(!modeloLonge || !nv.chave) return null;          // ainda não chegou: fica o de perto, e tenta de novo
    let geo = guardada(geomJuntasLonge, nv.chave);
    if(!geo){
      try{
        const m = SkeletonUtils.clone(modeloLonge);
        const cores = coresDe(nv.f, nv.pm, nv.org);
        vestir(m, nv.f, nv.pm, variantesDe(nv.f, nv.pm, nv.org), cores, 'longe');
        const {base, pecas} = pecasDe(m);
        geo = base ? geometriaJunta(base, pecas, nv.org, cores, nv.pm ? null : nv.f.tatuagens) : null;
        if(geo) guardar(geomJuntasLonge, nv.chave, geo);
      }catch(err){ console.warn('nível de longe: '+(err && err.message)); geo = null; }
    }
    nv.longe = geo;
    return geo;
  }
  /* O NÍVEL PELO TAMANHO NA TELA: quantos pixels (CSS) a altura do boneco
     ocupa na câmera de quem desenha, pela distância (a profundidade do
     meio do corpo) e não pela altura projetada — vista de cima, a altura
     de quem está em pé encolhe, e o boneco grande na tela ia pro nível de
     longe. Abaixo de NIVEL_LONGE vai o de longe; só volta pro de perto
     acima de NIVEL_PERTO (pra não ficar trocando na divisa). O líder (o
     boneco de quem joga, um só) fica sempre no de perto. Sem câmera
     conhecida (a vitrine; quem entra na cena sem dizer a câmera), fica o
     de perto. */
  const NIVEL_LONGE = 110, NIVEL_PERTO = 135;
  let camNivel = null, alturaNivel = 0, cenaJ = null;
  const _pa = new THREE.Vector3();
  /* O INTEIRO DE QUANDO A CENA ESTÁ CHEIA (sem placa, 29/12/2026): a mesma malha de longe com menos triângulos. Só a lista de triângulos é outra; os cantos, as cores
     e os ossos são os mesmos */
  const leveDe = new WeakMap(); let cenaCheia = false;
  function malhaLeve(geo){
    let g = leveDe.get(geo); if(g !== undefined) return g || geo;
    g = null;
    const P = geo.getAttribute('position'), ix = geo.index;
    if(simplificador && ix && P.array instanceof Float32Array && !P.isInterleavedBufferAttribute){
      try{
        const r = simplificador.simplify(Uint32Array.from(ix.array), P.array, 3, Math.floor(ix.count*0.5/3)*3, 0.012)[0];
        if(r.length > 300 && r.length < ix.count*0.9){ g = new THREE.BufferGeometry(); for(const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.setIndex(new THREE.BufferAttribute(P.count < 65536 ? Uint16Array.from(r) : r, 1)); g.boundingSphere = geo.boundingSphere; }
      }catch(e){ g = null; }
    } else if(!simplificador) return geo;
    leveDe.set(geo, g); return g || geo;
  }
  function trocarNivel(c, lider){
    const nv = c.nivel, junto = c.junto;
    if(!nv || !junto || !nv.perto) return;
    let longe = false;
    /* OS BONECOS LEVES dos gráficos do cenário (30/09/2026, o dono joga sem
       placa de vídeo): todo mundo no nível de longe, menos o líder */
    if(cfg.nivelLeve && (!lider || cenaCheia)) longe = true;
    else if(camNivel && alturaNivel > 0 && !lider){
      const h = ALTURA_CAIXAS * c.raiz.scale.y;
      /* projectionMatrix[5]: 1/tan(meio campo) na perspectiva (com o zoom),
         2/altura da vista na ortográfica */
      const e5 = camNivel.projectionMatrix.elements[5];
      _pa.copy(c.raiz.position); _pa.y += h / 2; _pa.applyMatrix4(camNivel.matrixWorldInverse);
      const prof = camNivel.isOrthographicCamera ? 1 : -_pa.z;
      /* atrás da câmera: tanto faz (não aparece) */
      if(prof <= 0) longe = nv.eLonge;
      else {
        const px = h * e5 / prof * alturaNivel / 2;
        longe = nv.eLonge ? px < NIVEL_PERTO : px < NIVEL_LONGE;
      }
    }
    let geo = longe ? geometriaDeLonge(nv) : nv.perto;
    if(cenaCheia && geo && !lider) geo = malhaLeve(geo);
    if(!geo){ if(junto.geometry !== nv.perto) junto.geometry = nv.perto; nv.eLonge = false; return; }
    if(junto.geometry !== geo) junto.geometry = geo;
    nv.eLonge = longe;
  }

  const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _v = new THREE.Vector3();
  function girarOsso(j, x, y, z){
    if(!j) return;
    _q.setFromEuler(_e.set(x||0, y||0, z||0, 'XYZ'));
    j.b.quaternion.copy(j.CpInv).multiply(_q).multiply(j.Cp).multiply(j.Lrest);
  }
  function aplicarPoseGLB(c, p, escala){
    c.raiz.scale.setScalar(escala);
    /* o corpo de caixas gira pela raiz no chão com a pélvis a 16,5+y
       dela; o GLB tem a origem nos pés, então o deslocamento `y` vai
       girado junto — deitado, y=−13,3 põe a pélvis no chão em vez de
       enterrar o corpo */
    c.modelo.rotation.set(p.rotRaiz, 0, p.rolo);
    _v.set(0, p.y + (p.peito-1)*8, 0).applyEuler(c.modelo.rotation);
    c.modelo.position.copy(_v);
    const J = c.J;
    girarOsso(J.pelvis, 0, p.quadrilY || 0, 0);
    girarOsso(J.tronco, p.inclina, p.gira, p.tomba);
    girarOsso(J.cabeca, p.olhaX, p.olhaY, 0);
    for(let k=0;k<2;k++){
      girarOsso(J.quadril[k], p.coxa[k], 0, 0);
      girarOsso(J.joelho[k], p.joelho[k], 0, 0);
      girarOsso(J.pe[k], p.pe[k], 0, 0);
      girarOsso(J.ombro[k], p.ombro[k], 0, (k===0?1:-1)*p.ombroZ[k]);
      girarOsso(J.cotovelo[k], p.cotovelo[k], 0, (k===0?1:-1)*p.maoZ[k]);
      girarOsso(J.mao[k], p.pulso[k], 0, 0);
    }
    if(c.escudo){
      c.escudo.visible = !!p.escudo; if(c.escudo.faixa) c.escudo.faixa.visible = !!p.escudo;
      /* (o escudo fica em pé e virado pra frente, seja qual for a volta da mão) */
      if(p.escudo && c.escudo.parent.parent !== c.modelo){
        const gr = c.escudo.parent; _q.identity();
        for(let x = gr.parent; x && x !== c.modelo; x = x.parent) _q.premultiply(x.quaternion);
        gr.quaternion.copy(_q.invert());
      }
    }
  }

  /* =======================================================
     A POSE: ângulos por junta
     coxa[k]  : rotação x do quadril (+ perna pra trás)
     joelho[k]: rotação x (+ dobra natural)
     pe[k]    : rotação x do pé
     ombro[k] : rotação x (− braço pra frente), ombroZ (+ abre pro lado)
     cotovelo : rotação x (− dobra natural)
     tronco   : inclina (x), gira (y), tomba (z)
     cabeca   : olhaX (x), olhaY (y)
     y        : altura extra do corpo; rotRaiz (x): deita; rolo (z)
     ======================================================= */
  function poseNeutra(){
    return {coxa:[0,0], joelho:[0,0], pe:[0,0], ombro:[0.06,0.06], ombroZ:[0.10,0.10], cotovelo:[-0.28,-0.28],
            maoZ:[0,0], punho:[0,0], pulso:[0,0], quadrilY:0, inclina:0, gira:0, tomba:0, olhaX:0, olhaY:0, y:0, rotRaiz:0, rolo:0,
            peito:1, escudo:false};
  }
  function copiar(p){ return JSON.parse(JSON.stringify(p)); }
  function misturarPose(atual, alvo, k){
    for(const c in alvo){
      const v = alvo[c];
      if(Array.isArray(v)){ for(let i=0;i<v.length;i++) atual[c][i] += (v[i]-atual[c][i])*k; }
      else if(typeof v === 'number') atual[c] += (v-atual[c])*k;
      else atual[c] = v;
    }
  }
  function aplicarPose(c, p, escala){
    if(c.glb){ aplicarPoseGLB(c, p, escala); return; }
    c.raiz.scale.setScalar(escala);
    c.raiz.rotation.x = p.rotRaiz; c.raiz.rotation.z = p.rolo;
    c.pelvis.position.y = 16.5 + p.y;
    c.tronco.rotation.set(p.inclina, p.gira, p.tomba);
    c.pelvis.position.y = 16.5 + p.y + (p.peito-1)*8;
    c.cabeca.rotation.set(p.olhaX, p.olhaY, 0);
    for(let k=0;k<2;k++){
      c.coxas[k].rotation.x = p.coxa[k];
      c.joelhos[k].rotation.x = p.joelho[k];
      c.pes[k].rotation.x = p.pe[k];
      c.bracos[k].rotation.set(p.ombro[k], 0, (k===0?1:-1)*p.ombroZ[k]);
      c.antebracos[k].rotation.x = p.cotovelo[k];
      c.antebracos[k].rotation.z = (k===0?1:-1)*p.maoZ[k];
      const s = 1 + p.punho[k]*0.25;
      c.maos[k].punho.scale.setScalar(s);
      c.maos[k].j.rotation.x = p.pulso[k];
    }
    if(c.escudo) c.escudo.visible = !!p.escudo;
  }

  const suave = k => k<=0 ? 0 : k>=1 ? 1 : k*k*(3-2*k);
  /* A VARIAÇÃO (pedido do dono, 06/09/2026): cada movimento tem três
     jeitos de sair. A figura escolhe pelo próprio número e troca de
     tempos em tempos, deslocada pela fase — na aglomeração o vizinho
     cai em outro jeito e ninguém repete ninguém. `varianteForcada` é
     a vitrine pedindo uma certa. */
  function variante(f, nome, t, periodo){
    if(f.varianteForcada!=null) return f.varianteForcada;
    return dado(f.sem+'|'+nome+'|'+Math.floor((t + f.fase*1.3)/(periodo||4)), 3);
  }
  const mistura = (a,b,k) => a + (b-a)*k;
  function girar(atual, alvo, k){
    let d = alvo - atual;
    while(d > Math.PI) d -= Math.PI*2;
    while(d < -Math.PI) d += Math.PI*2;
    return atual + d*k;
  }

  /* =======================================================
     OS MOVIMENTOS: cada um escreve na pose-alvo `p`
     ======================================================= */
  /* A MÃO NA CINTURA DO CORPO NOVO (06/10/2026): os ângulos antigos eram do
     boneco de caixas e do primeiro GLB — no corpo do MakeHuman a mão subia
     pro peito, o braço abria e levantava e o ombro estufava. Aqui o braço
     cai aberto e um pouco pra trás, o cotovelo aponta pro lado e a mão
     assenta na crista do quadril. Os números saíram de uma varredura medindo
     a mão no esqueleto — e mostraram que NESTE esqueleto `ombroZ` positivo
     FECHA o braço; abrir é negativo. */
  const MAO_NA_CINTURA = {ombro:0.05, ombroZ:-0.6, cotovelo:-1.8, maoZ:1.2};
  /* parado: respira, pesa numa perna, olha em volta de vez em quando */
  /* parado: respira, pesa numa perna, olha em volta — cada um no seu
     tempo e na sua postura */
  function parado(p, f, t){
    const e = f.estilo;
    const r = Math.sin(t*1.7 + f.fase);
    p.peito = 1 + 0.02*r;
    p.inclina = 0.02 + 0.012*r + e.curvado;
    p.tomba = 0.03*e.gingado*Math.sin(t*0.6 + f.fase) + 0.02*ruido(f, t, 0.9, 1.3);
    p.gira = 0.05*e.inquieto*ruido(f, t, 0.5, 0.8);
    /* O PESO TROCA DE PERNA (pente fino, 06/10/2026): ninguém fica parado
       sempre na mesma perna — de tempos em tempos o corpo passa o peso pro
       outro lado, devagar, e o quadril e o ombro acompanham */
    const lado = Math.max(-1, Math.min(1, 2.5*Math.sin(t*0.11 + f.fase*3)));
    p.coxa = [0.06*lado, -0.04*lado]; p.joelho = [0.08 + 0.05*Math.max(0, -lado), 0.08 + 0.05*Math.max(0, lado)];
    p.tomba += 0.025*lado;
    if(e.pesado){ p.joelho = [0.16, 0.12]; p.y = -0.6; }
    const olha = Math.sin(t*0.13+f.fase) > (0.6 - e.inquieto*0.3) ? 1 : 0.2;
    p.olhaY = 0.35*e.inquieto*Math.sin(t*0.45 + f.fase*2)*olha;
    p.olhaX = 0.05*Math.sin(t*0.8+f.fase) + e.curvado*0.5;
    const v = variante(f, 'parado', t, 6);
    const C = MAO_NA_CINTURA;
    if(v===1){            // mãos na cintura
      p.ombro = [C.ombro, C.ombro]; p.ombroZ = [C.ombroZ, C.ombroZ]; p.cotovelo = [C.cotovelo, C.cotovelo]; p.maoZ = [C.maoZ, C.maoZ]; p.punho = [0, 0];
      p.inclina -= 0.04; p.peito += 0.02;
    } else if(v===2){     // uma mão na cintura, peso numa perna só
      p.ombro = [C.ombro, 0.08 - 0.03*ruido(f,t,0.8,1.2)]; p.ombroZ = [C.ombroZ, 0.12]; p.cotovelo = [C.cotovelo, -0.35]; p.maoZ = [C.maoZ, 0]; p.punho = [0, 0];
      p.tomba += 0.06*lado; p.coxa = [0.12*lado, -0.1*lado]; p.joelho = [0.04, 0.22]; p.y -= 0.4;
    } else {              // solto, braços caídos
      p.ombro = [0.08 + 0.03*ruido(f,t,1.1,0.7), 0.08 - 0.03*ruido(f,t,0.8,1.2)];
      p.cotovelo = [-0.3, -0.35]; p.ombroZ = [0.10+0.02*e.gingado, 0.10+0.02*e.gingado];
    }
  }

  /* andar e correr: ciclo pela velocidade medida, na passada, cadência
     e balanço de cada um */
  function passo(p, f, vel, dt, corre, minimo){
    /* abaixo do mínimo é empurra-empurra da separação, não passo: quem
       está na troca de socos não fica marchando no lugar */
    if(vel < (minimo||6)){ f.ciclo += dt*0.6; return false; }
    const e = f.estilo;
    /* três andares e três corridas: solto, gingado, duro / normal,
       braço aberto, curvado */
    const v = variante(f, corre ? 'corre' : 'anda', f.ciclo*0.1, 5);
    const gingado = (!corre && v===1) ? 1.9 : 1, duro = (!corre && v===2);
    const freq = (corre ? 0.085 : 0.075) * e.cadencia * (duro ? 1.12 : 1) / e.passada;
    f.ciclo += vel*freq*dt*6.28*0.36;
    const c = f.ciclo, s = Math.sin(c), s2 = Math.sin(c+Math.PI);
    const amp = (corre ? 0.95 : 0.55) * e.passada * (duro ? 0.9 : 1);
    const lev = (corre ? 1.25 : 0.72) * e.passada;
    p.coxa = [s*amp, s2*amp];
    /* O JOELHO DE GENTE (pente fino, 06/10/2026): ele dobra mais na
       PASSAGEM — a perna de balanço passando por baixo do corpo (coxa
       indo pra frente, cos < 0) —, chega quase reta no calcanhar e
       dobra de leve no apoio, amortecendo o peso. Antes dobrava mais com
       a perna já esticada à frente, o que é o contrário. */
    const base = e.pesado ? 0.14 : 0.06;
    const joe = (fase) => {
      const balanco = Math.max(0, -Math.cos(fase)), apoio = Math.max(0, Math.cos(fase))*Math.max(0, -Math.sin(fase));
      return base + lev*Math.pow(balanco, 1.6) + (corre ? 0.35 : 0.14)*apoio;
    };
    p.joelho = [joe(c), joe(c + Math.PI)];
    /* o pé: ponta empurra quando a perna está atrás, calcanhar pisa (ponta
       pra cima) quando a perna chega à frente */
    /* e no balanço a ponta sobe, pra não arrastar no chão */
    const ponta = fa => { const fs = Math.sin(fa); return Math.pow(Math.max(0, fs), 2)*0.24 - Math.max(0, -fs)*0.14 - 0.45*Math.pow(Math.max(0, -Math.cos(fa)), 1.6); };
    p.pe = [ponta(c), ponta(c + Math.PI)];
    /* o braço balança contra a perna, um tico atrasado, e o cotovelo
       dobra mais quando o braço vem pra frente */
    const cb = c - 0.25, sb = Math.sin(cb), sb2 = Math.sin(cb + Math.PI);
    const bs = (corre ? 0.9 : 0.55) * e.balanco * (duro ? 0.35 : v===1 && !corre ? 0.75 : 1);
    p.ombro = [sb2*bs - (corre?0.4:0.05), sb*bs - (corre?0.4:0.05)];
    p.cotovelo = corre ? [-1.5 - 0.15*Math.max(0, -sb2), -1.5 - 0.15*Math.max(0, -sb)] : duro ? [-0.25, -0.25]
               : [-0.32 - Math.max(0, -sb2)*0.45*e.balanco, -0.32 - Math.max(0, -sb)*0.45*e.balanco];
    p.ombroZ = [0.12, 0.12];
    p.gira = -s*(corre?0.22:0.10)*e.balanco*(gingado>1 ? 1.4 : duro ? 0.5 : 1);          // ombros contra o quadril
    p.tomba = Math.sin(c)*(corre?0.05:0.035)*e.gingado*(duro ? 0.4 : gingado);
    p.inclina = (corre ? 0.30 : 0.07) + e.curvado + (duro ? 0.03 : 0);
    /* o sobe-e-desce: andando, o corpo é mais alto com as pernas juntas
       (no apoio) e mais baixo com elas abertas; correndo é o contrário —
       o alto é o voo, com as pernas abertas */
    p.y = (corre ? Math.abs(Math.sin(c))*1.4 - 0.6 : (0.5 + 0.5*Math.cos(2*c))*0.7 - 0.35)
          *e.passada*(gingado>1 ? 1.4 : 1) - (e.pesado?0.8:0);
    p.olhaX = (corre ? -0.1 : 0.02) + e.curvado*0.4;
    /* a cabeça segura o olhar pra frente: gira contra o tronco */
    p.olhaY = 0.06*ruido(f, c*0.3, 1, 1.4) - p.gira*0.7;
    if(corre && v===1){ p.ombroZ = [0.45, 0.45]; p.cotovelo = [-1.15, -1.15]; p.ombro[0] -= 0.2; p.ombro[1] -= 0.2; }
    if(corre && v===2){ p.inclina += 0.16; p.olhaX += 0.22; p.cotovelo = [-1.8, -1.8]; p.ombroZ = [0.05, 0.05]; }
    return true;
  }

  const GOLPES = {
    jab:{dur:0.30, forca:0.5}, direto:{dur:0.40, forca:0.85}, gancho:{dur:0.46, forca:1.1},
    uppercut:{dur:0.44, forca:1.0}, empurrao:{dur:0.52, forca:0.7},
    chute:{dur:0.62, forca:1.3}, chuteBaixo:{dur:0.6, forca:1.2}, joelhada:{dur:0.55, forca:1.2}, agarrar:{dur:0.5, forca:0.4}
  };
  const REPERTORIO = {
    misto:   {jab:.38, direto:.30, gancho:.17, uppercut:.09, empurrao:.06},
    tecnico: {jab:.45, direto:.35, gancho:.10, uppercut:.05, empurrao:.05},
    brigao:  {jab:.15, direto:.22, gancho:.36, uppercut:.16, empurrao:.11},
    chutador:{jab:.30, direto:.28, gancho:.22, uppercut:.08, empurrao:.12}
  };
  const CHUTES = ['chute','chuteBaixo','joelhada'];
  /* O GOLPE É DO COMBATE (`d.ataque`: soco 0,36 s com impacto aos
     0,15; chute 0,58 s com impacto aos 0,28 — `ataque.tipo` diz qual).
     Aqui só se escolhe COMO ele sai — jab, direto, gancho… pelo
     repertório de cada um; frontal, baixo ou joelhada quando é chute —
     e cada saída ainda tem três jeitos (`var`): o de sempre, mais de
     baixo com o corpo todo, mais de cima e aberto. */
  /* =======================================================
     A LUTA DE GENTE (dono, 29/12/2026, com dois vídeos de referência: "Veja o movimento do boneco mais natural na caminhada e na dinâmica
     de luta"). O que ele quer, e como sai aqui:
       · o golpe tem começo, meio e fim: arma (ombro e quadril pra trás), estica com o tronco girando e o pé da frente avançando, recolhe pra
         guarda. O relógio é o do desenho (`f.golpe`), que continua depois que o do combate acaba — o combate não muda;
       · a mão chega no rosto: quem bate avança até a distância do braço (`f.av`, só no desenho) e o punho mira o alvo (`alcancar`);
       · nunca o mesmo golpe duas vezes seguidas;
       · quem apanha responde a cada golpe, na hora em que a mão chega (`flinch`);
       · os pés no chão: as pernas saem da conta de onde está cada pé (`pernas`), não de ângulo solto.
     ======================================================= */
  const COXA_M = 0.433, CANELA_M = 0.405;      // metros do boneco
  /* `z`: cada pé à frente (+) ou atrás (−) do quadril; `y`: quanto está no ar; `desce`: quanto o quadril baixou; `ponta`: calcanhar no ar */
  function pernas(p, desce, z, y, ponta){
    for(let k = 0; k < 2; k++){
      /* (o calcanhar no ar sobe o tornozelo: a ponta do pé fica no chão) */
      const D = COXA_M + CANELA_M - desce - (y ? y[k] : 0) - (ponta ? Math.max(0, Math.sin(ponta[k]))*0.12 : 0), d = Math.min(COXA_M + CANELA_M - 0.002, Math.hypot(z[k], D));
      const j = Math.acos(Math.max(-1, Math.min(1, (d*d - COXA_M*COXA_M - CANELA_M*CANELA_M)/(2*COXA_M*CANELA_M))));
      const a = Math.atan2(z[k], D) + Math.acos(Math.max(-1, Math.min(1, (COXA_M*COXA_M + d*d - CANELA_M*CANELA_M)/(2*COXA_M*d))));
      p.coxa[k] = -a; p.joelho[k] = j; p.pe[k] = a - j + (ponta ? ponta[k] : 0);
    }
    p.y = -desce*METRO_FIG;
  }
  /* o tempo de cada golpe no desenho, em segundos: armar, esticar, segurar, recolher */
  const TEMPO = {jab:[0.08, 0.11, 0.03, 0.24], direto:[0.09, 0.11, 0.04, 0.27], gancho:[0.10, 0.11, 0.05, 0.27], uppercut:[0.10, 0.11, 0.05, 0.27],
                 empurrao:[0.09, 0.12, 0.08, 0.27], chute:[0.17, 0.12, 0.05, 0.30], chuteBaixo:[0.17, 0.12, 0.05, 0.30], joelhada:[0.10, 0.11, 0.05, 0.24], agarrar:[0.10, 0.13, 0.10, 0.25]};
  function escolherGolpe(f, ref){
    const e = f.estilo, vr = f.varianteForcada != null ? f.varianteForcada : Math.floor(Math.random()*3), ant = f.ultimoGolpe;
    let tipo;
    if(ref.tipo === 'chute') tipo = f.varianteForcada != null ? CHUTES[vr] : ant === 'chute' ? 'chuteBaixo' : Math.random() < 0.7 ? 'chute' : 'chuteBaixo';
    else if(ref.tipo === 'joelhada') tipo = 'joelhada';
    else if(ref.tipo === 'agarrar') tipo = 'agarrar';
    else if(ref.tipo === 'contra') tipo = vr === 2 ? 'gancho' : 'direto';
    else {
      /* (o que acabou de sair fica de fora: a sequência alterna sozinha) */
      const pesos = REPERTORIO[e.repertorio] || REPERTORIO.misto; let soma = 0;
      for(const k in pesos) if(k !== ant) soma += pesos[k];
      let s = Math.random()*soma; tipo = ant === 'jab' ? 'direto' : 'jab';
      for(const k in pesos){ if(k === ant) continue; s -= pesos[k]; if(s <= 0){ tipo = k; break; } }
    }
    const frente = e.canhoto ? 1 : 0;
    const lado = tipo === 'jab' ? frente : tipo === 'direto' || tipo === 'chute' || tipo === 'chuteBaixo' || tipo === 'uppercut' ? 1 - frente : (f.ladoSoco = 1 - f.ladoSoco);
    f.ultimoGolpe = tipo;
    f.golpe = {tipo, lado, ref, alvo: ref.alvo, t: ref.t || 0, amp: 0.92 + Math.random()*0.16, avisou: false, bateu: false, var: vr};
  }
  /* o relógio do golpe; `false`: não há golpe no desenho */
  function relogioDoGolpe(f, d, dt){
    const at = d.ataque;
    if(at && (!f.golpe || f.golpe.ref !== at)) escolherGolpe(f, at); else if(f.golpe) f.golpe.t += dt;
    const g = f.golpe; if(!g) return false;
    if(g.ref.bateu) g.bateu = true;
    const T = TEMPO[g.tipo];
    if(g.t > T[0] + T[1] + T[2] + T[3]){ f.golpe = null; return false; }
    /* A MÃO CHEGOU: é agora que o desenho do alvo sente (uns 5 centésimos depois da conta do combate) */
    if(!g.avisou && g.bateu && g.t >= T[0] + T[1] - 0.015){
      g.avisou = true;
      const o = g.alvo;
      if(o && o._b3 && o.vivo && !(o.esquivou > 0)){
        const dx = o.x - d.x, dz = o.y - d.y, lado = g.tipo === 'gancho' ? (g.lado === 0 ? 1 : -1) : Math.sign(Math.sin(o._b3.yaw)*dz - Math.cos(o._b3.yaw)*dx) || 1;
        o._b3.impacto = {t:0, dur: g.tipo === 'jab' ? 0.40 : 0.52, forca: GOLPES[g.tipo].forca, lado, tipo: g.tipo};
      }
    }
    return true;
  }
  function lutar(p, f, d, dt, t){
    guarda(p, f, t);
    const g = f.golpe, T = TEMPO[g.tipo], tp = g.t, a = g.amp, frente = f.estilo.canhoto ? 1 : 0, s = frente === 0 ? 1 : -1;
    const arma = suave(tp/T[0]), k = Math.min(1, Math.max(0, (tp - T[0])/T[1])), e = k*(0.35 + 0.65*k)*(2 - k), volta = suave((tp - T[0] - T[1] - T[2])/T[3]);
    const ext = Math.min(1, e)*(1 - volta), tras = arma*(1 - Math.min(1, e));       // `tras`: o quanto está armado; `ext`: o quanto esticou
    const b = g.lado, o = 1 - b, sb = b === 0 ? 1 : -1, sg = -sb;                               // giro de `sb` traz o lado do golpe pra frente
    g.ext = ext; g.tras = tras; g.volta = volta;
    /* a base: o pé da frente entra no golpe e o de trás empurra, com o calcanhar no ar */
    const pes = (entra, baixa, empurra) => {
      const z = [0, 0], y = [0, 0], ponta = [0, 0], fr = frente, at = 1 - frente;
      z[fr] = 0.20 + entra*ext; z[at] = -0.24 - 0.10*ext; y[fr] = 0.07*Math.sin(Math.PI*Math.min(1, k))*(volta > 0 ? 0 : 1); ponta[at] = empurra*ext + 0.15; y[at] = 0.05*empurra*ext;
      pernas(p, 0.085 + baixa, z, y, ponta);
    };
    const base = p.quadrilY, torce = p.gira;
    switch(g.tipo){
      case 'jab':
        p.ombro[b] = mistura(p.ombro[b], mistura(-0.55, -1.5, ext), Math.max(tras*0.6, ext)); p.ombroZ[b] = mistura(p.ombroZ[b], 0.05, ext);
        p.cotovelo[b] = mistura(mistura(p.cotovelo[b], -2.35, tras*0.6), -0.12, ext); p.maoZ[b] *= 1 - ext;
        p.quadrilY = base + sb*(-0.10*tras + 0.22*ext); p.gira = torce + sb*(-0.12*tras + 0.34*ext); p.inclina += 0.10*ext; pes(0.20, 0.02*ext, 0.3); break;
      case 'direto':
        p.ombro[b] = mistura(mistura(p.ombro[b], -0.25, tras), -1.52, ext); p.ombroZ[b] = mistura(p.ombroZ[b], 0.05, ext);
        p.cotovelo[b] = mistura(mistura(p.cotovelo[b], -2.4, tras), -0.10, ext); p.maoZ[b] *= 1 - ext;
        p.quadrilY = base + sb*(-0.16*tras + 0.72*ext); p.gira = torce + sb*(-0.30*tras + 0.50*ext); p.inclina += 0.20*ext; p.tomba += -sb*0.06*ext; pes(0.22, 0.03*tras + 0.04*ext, 0.75); break;
      case 'gancho':
        p.ombro[b] = mistura(mistura(p.ombro[b], -0.75, tras), -1.5, ext); p.ombroZ[b] = mistura(mistura(p.ombroZ[b], -0.75, tras), -0.35, ext);
        p.cotovelo[b] = mistura(mistura(p.cotovelo[b], -1.55, tras), -1.35, ext); p.maoZ[b] = mistura(p.maoZ[b], 0.5, ext);
        p.quadrilY = base + sb*(-0.22*tras + 0.60*ext); p.gira = torce + sb*(-0.42*tras + 0.62*ext); p.inclina += 0.08*ext; pes(0.14, 0.05*tras + 0.03*ext, 0.6); break;
      case 'uppercut':
        p.ombro[b] = mistura(mistura(p.ombro[b], 0.25, tras), -1.35, ext); p.ombroZ[b] = mistura(p.ombroZ[b], 0.12, Math.max(tras, ext));
        p.cotovelo[b] = mistura(mistura(p.cotovelo[b], -1.35, tras), -1.75, ext);
        p.quadrilY = base + sb*(-0.18*tras + 0.55*ext); p.gira = torce + sb*(-0.30*tras + 0.45*ext); p.inclina += 0.22*tras - 0.10*ext; pes(0.16, 0.13*tras - 0.04*ext, 0.7); break;
      case 'chute': {    // de frente: levanta o joelho, depois estica a perna, e pisa de volta
        pernas(p, 0.05, b === 0 ? [0.1, -0.02] : [-0.02, 0.1], null, null);
        const levanta = Math.max(tras, ext), des = levanta*(1 - 0.0*volta);
        p.coxa[b] = mistura(b === frente ? -0.3 : 0.35, mistura(-1.5, -1.42, ext), des); p.joelho[b] = mistura(0.35, mistura(2.0, 0.12, ext), des); p.pe[b] = mistura(0.1, -0.15, des);
        p.ombro = [mistura(p.ombro[0], -0.55, des), mistura(p.ombro[1], -0.5, des)]; p.ombroZ = [mistura(p.ombroZ[0], -0.25, des), mistura(p.ombroZ[1], -0.25, des)]; p.cotovelo = [mistura(p.cotovelo[0], -1.7, des), mistura(p.cotovelo[1], -1.7, des)];
        p.quadrilY = mistura(base, 0, levanta) + sb*0.22*ext; p.gira = torce*(1 - levanta) - sb*0.25*ext; p.inclina = mistura(p.inclina, 0.10 - 0.36*ext, levanta); break; }
      case 'chuteBaixo': {   // de lado, na coxa: a perna de trás vem de fora, o quadril abre, o corpo tomba pro outro lado
        pernas(p, 0.08, b === 0 ? [0.1, -0.02] : [-0.02, 0.1], null, null);
        const levanta = Math.max(tras, ext);
        p.coxa[b] = mistura(b === frente ? -0.3 : 0.35, mistura(0.45, -0.85, ext), levanta); p.joelho[b] = mistura(0.35, mistura(1.35, 0.25, ext), levanta); p.pe[b] = mistura(0.1, 0.25, levanta);
        p.ombro[b] = mistura(p.ombro[b], 0.35, ext); p.cotovelo[b] = mistura(p.cotovelo[b], -0.9, ext); p.ombroZ[b] = mistura(p.ombroZ[b], -0.45, ext);
        p.quadrilY = mistura(base, -sb*0.25, tras) + sb*0.60*ext; p.gira = torce*(1 - levanta) - sb*0.45*ext; p.tomba = sb*0.20*ext; p.inclina = mistura(p.inclina, 0.06, ext); break; }
      case 'joelhada':   // puxa com as duas mãos e sobe o joelho
        p.coxa[b] = mistura(mistura(0.2, -0.4, tras), -1.75, ext); p.joelho[b] = mistura(0.5, 2.35, ext); p.pe[b] = 0.5;
        p.coxa[o] = 0.25; p.joelho[o] = 0.3;
        p.ombro = [mistura(-1.5, -0.55, ext), mistura(-1.5, -0.55, ext)]; p.ombroZ = [0.3, 0.3]; p.cotovelo = [mistura(-1.2, -1.9, ext), mistura(-1.2, -1.9, ext)]; p.punho = [1, 1];
        p.inclina = mistura(0.1, 0.42, ext); p.gira = sg*0.1; p.olhaX = 0.35;
        p.y = -1.0 - ext*1.4; break;
      case 'agarrar':    // os dois braços vão à frente, as mãos abertas fecham na gola
        p.ombro = [mistura(-0.9, -1.45, ext), mistura(-0.9, -1.45, ext)]; p.ombroZ = [0.4, 0.4];
        p.cotovelo = [mistura(-1.6, -0.35, ext), mistura(-1.6, -0.35, ext)]; p.maoZ = [0.25*ext, 0.25*ext]; p.punho = [ext, ext];
        p.inclina = 0.2 + ext*0.25; p.coxa = [-0.45, 0.3]; p.joelho = [0.45, 0.3]; p.olhaX = 0.2;
        p.y = -1.6 - ext*0.8; break;
      case 'empurrao':
        p.ombro = [mistura(-0.7, -1.45, ext), mistura(-0.7, -1.45, ext)]; p.ombroZ = [0.15, 0.15]; p.cotovelo = [mistura(-2.2, -0.2, ext), mistura(-2.2, -0.2, ext)]; p.punho = [0, 0]; p.pulso = [-0.7*ext, -0.7*ext];
        p.quadrilY = base*(1 - ext); p.gira = torce*(1 - ext); p.inclina += 0.26*ext - 0.05*tras; pes(0.24, 0.05*ext, 0.6); break;
    }
    /* os olhos ficam no rival, gire o tronco o que girar */
    p.olhaY = -(p.quadrilY + p.gira)*0.92; p.olhaX = 0.12 - p.inclina*0.5;
    /* três jeitos de cada soco: o de sempre, mais de baixo, mais de cima */
    if(g.var === 1){ p.inclina += 0.05*ext; p.gira += sb*0.10*ext; } else if(g.var === 2){ p.tomba += sb*0.07*ext; }
    return a;
  }
  /* A MÃO (ou o pé) NO ALVO: dobra a cadeia ombro–cotovelo–mão até a ponta chegar em `alvo` (mundo), na medida de `w`. O cotovelo fica do lado em
     que a pose o deixou */
  const _S = new THREE.Vector3(), _E = new THREE.Vector3(), _H = new THREE.Vector3(), _T = new THREE.Vector3(), _u = new THREE.Vector3(), _pv = new THREE.Vector3(), _a1 = new THREE.Vector3(), _a2 = new THREE.Vector3(), _q1 = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _qI = new THREE.Quaternion();
  function girarNoMundo(b, de, para, w){
    _q1.setFromUnitVectors(_a1.copy(de).normalize(), _a2.copy(para).normalize()); if(w < 1) _q1.slerp(_qI, 1 - w);
    b.parent.getWorldQuaternion(_q2); b.quaternion.premultiply(_q2).premultiply(_q1).premultiply(_q2.invert()); b.updateMatrixWorld(true);
  }
  function alcancar(c, raiz, meio, ponta, alvo, w){
    c.raiz.updateMatrixWorld(true);
    _S.setFromMatrixPosition(raiz.matrixWorld); _E.setFromMatrixPosition(meio.matrixWorld); _H.setFromMatrixPosition(ponta.matrixWorld);
    const L1 = _S.distanceTo(_E), L2 = _E.distanceTo(_H); _u.subVectors(alvo, _S); const d = Math.min(_u.length(), (L1 + L2)*0.995); if(d < 1e-4) return; _u.normalize();
    const a = (L1*L1 - L2*L2 + d*d)/(2*d), h = Math.sqrt(Math.max(0, L1*L1 - a*a));
    _pv.subVectors(_E, _S); _pv.addScaledVector(_u, -_pv.dot(_u)); if(_pv.lengthSq() < 1e-6) _pv.set(0, -1, 0); _pv.normalize();
    _T.copy(_S).addScaledVector(_u, a).addScaledVector(_pv, h);
    girarNoMundo(raiz, _E.clone().sub(_S), _T.sub(_S), w);
    _E.setFromMatrixPosition(meio.matrixWorld); _H.setFromMatrixPosition(ponta.matrixWorld);
    girarNoMundo(meio, _H.sub(_E), _T.copy(_S).addScaledVector(_u, d).sub(_E), w);
  }
  const _alvo = new THREE.Vector3();
  function mirarOGolpe(c, f, d){
    const g = f.golpe, o = g && g.alvo; if(!o || !c.glb || !(g.ext > 0.05) || g.volta > 0.5 || !/^(jab|direto|gancho|uppercut|chute|chuteBaixo)$/.test(g.tipo)) return;
    const fo = figuras.get(o); if(!fo || !fo.corpo.glb || !fo.corpo.raiz.visible || (!o.vivo && !g.avisou)) return;
    const R = fo.corpo.raiz, m = R.scale.y*METRO_FIG, deitado = o.derrubado > 0.2 || !o.vivo; if(deitado) return;
    const alto = g.tipo === 'chute' ? 1.02 : g.tipo === 'chuteBaixo' ? 0.62 : g.tipo === 'uppercut' ? 1.45 : 1.55, r = R.position, dx = c.raiz.position.x - r.x, dz = c.raiz.position.z - r.z, q = Math.hypot(dx, dz) || 1;
    _alvo.set(r.x + dx/q*0.12*m, r.y + alto*m, r.z + dz/q*0.12*m);
    if(Math.abs(q/m) > 1.7) return;                   // (longe demais: o soco sai no ar, como tem de ser)
    const J = c.J, P = g.tipo === 'chute' || g.tipo === 'chuteBaixo' ? [J.quadril, J.joelho, J.pe] : [J.ombro, J.cotovelo, J.mao];
    alcancar(c, P[0][g.lado].b, P[1][g.lado].b, P[2][g.lado].b, _alvo, Math.min(1, g.ext*g.ext)*(g.tipo === 'gancho' || g.tipo === 'uppercut' ? 0.75 : 0.95));
  }

  /* A GUARDA: os punhos no queixo, os cotovelos fechados, o corpo de meio lado, um pé na frente, os joelhos dobrados. Cada um tem a dele (mais alta,
     mais baixa, mais aberta), e respira, troca o peso e quica — pouco */
  function guarda(p, f, t){
    const e = f.estilo, fr = e.canhoto ? 1 : 0, at = 1 - fr, s = fr === 0 ? 1 : -1, w = t*(4.4 + e.gingado*0.8) + f.fase, troca = Math.sin(t*1.9 + f.fase*2);
    p.ombro[fr] = -0.88; p.ombro[at] = -0.66; p.cotovelo[fr] = -1.98; p.cotovelo[at] = -2.2; p.ombroZ = [0.14, 0.14]; p.maoZ = [0.12, 0.12];
    if(e.guarda === 'alta'){ p.ombro[0] -= 0.14; p.ombro[1] -= 0.14; p.cotovelo[0] -= 0.12; p.cotovelo[1] -= 0.12; }
    else if(e.guarda === 'baixa'){ p.ombro[fr] += 0.24; p.cotovelo[fr] += 0.28; p.ombro[at] += 0.06; }
    else if(e.guarda === 'aberta'){ p.ombroZ = [-0.10, -0.10]; p.cotovelo[fr] += 0.2; }
    const bal = 0.05*Math.sin(w*0.8); p.ombro[fr] += bal; p.ombro[at] -= bal*0.7; p.cotovelo[fr] -= bal;
    p.punho = [1, 1];
    p.quadrilY = s*0.38; p.gira = s*(0.10 + 0.05*troca) + 0.03*ruido(f, t, 1.4, 0.9); p.inclina = 0.13 + 0.02*Math.sin(w*0.5) + e.curvado*0.5; p.tomba = 0.04*troca*e.gingado;
    p.olhaY = -(p.quadrilY + p.gira)*0.92 + 0.05*ruido(f, t, 0.7, 1.1); p.olhaX = 0.10;
    const v = variante(f, 'guarda', t, 3), quica = v === 1 ? Math.max(0, Math.sin(w*1.1)) : 0, z = [0, 0], y = [0, 0], ponta = [0, 0];
    z[fr] = 0.20; z[at] = -0.24; ponta[at] = 0.18 + 0.2*quica; ponta[fr] = 0.2*quica; y[at] = 0.02*quica; y[fr] = 0.02*quica;
    pernas(p, (e.pesado ? 0.10 : 0.075) + 0.012*Math.sin(w) + 0.014*troca - 0.03*quica, z, y, ponta);
  }

  /* O PASSO DE BRIGA (22/12/2026, a briga em bloco): andando de frente pro
     rival — de lado, pra trás ou entrando —, a guarda fica no alto e só as
     pernas trabalham: passo curto e rápido, na direção de verdade (o ciclo
     anda pra trás quando ele recua), o joelho dobrado e o tronco pesando pro
     lado do movimento. Antes ele "marchava" pra frente, de braço balançando,
     enquanto o corpo ia de lado */
  function passoDeBriga(p, f, vel, dt, t){
    const e = f.estilo, sy = Math.sin(f.yaw), cy = Math.cos(f.yaw), v = Math.max(vel, 1);
    const fr = (f.vx*sy + f.vz*cy)/v, la = (f.vx*cy - f.vz*sy)/v;      // pra frente e pro lado, de -1 a 1
    guarda(p, f, t);
    const forte = Math.min(1, vel/70);
    /* os pés em base; cada um planta e o corpo passa por cima, na velocidade de verdade, pra frente ou pra trás */
    const TP = 0.46 - 0.12*forte; f.cicloB = ((f.cicloB || 0) + dt/TP) % 1;
    const c = f.cicloB*6.2832, s = Math.sin(c), andaM = vel/(13*(f.escala || 1))*TP*0.5, fz = fr*andaM, fre = e.canhoto ? 1 : 0, z = [0, 0], y = [0, 0], ponta = [0, 0];
    for(let k = 0; k < 2; k++){
      const u = (f.cicloB + (k === fre ? 0 : 0.5)) % 1, q = u < 0.5 ? 1 - 4*u : -1 + 4*suave((u - 0.5)*2)*0.5;
      z[k] = (k === fre ? 0.17 : -0.20) + Math.max(-0.32, Math.min(0.32, fz*0.5*q)); y[k] = u < 0.5 ? 0 : (0.05 + 0.04*forte)*Math.sin((u - 0.5)*6.2832); ponta[k] = u < 0.5 ? (k === fre ? 0 : 0.15) : 0.25;
    }
    pernas(p, 0.09 + 0.015*Math.cos(c*2) + (e.pesado ? 0.02 : 0), z, y, ponta);
    p.tomba = -0.13*la + 0.03*Math.sin(c); p.inclina += 0.10*fr*(0.5 + forte); p.gira += 0.10*la + 0.06*s;
  }

  /* TORCER (retaguarda, longe da briga): braço no alto bombando,
     palmas baixas, palmas altas, pulando, apontando. As palmas foram
     pedido do dono (06/09/2026) — o "braços abertos" saiu. */
  function torcer(p, f, t, dt){
    f.tGesto -= dt;
    if(f.tGesto <= 0){
      f.gesto = f.varianteForcada!=null ? [1, 2, 0][f.varianteForcada] : Math.random() < 0.4 ? f.estilo.gestoFav : dado(f.sem+'|g'+Math.floor(t/2.3), 5);
      f.tGesto = 1.6 + Math.random()*1.8;
    }
    parado(p, f, t);
    const w = t*7 + f.fase;
    const bate = Math.abs(Math.sin(t*(4.6 + f.estilo.gingado*0.6) + f.fase));   // 0 = mãos juntas, 1 = abertas
    if(f.gesto===0){           // braço no alto, bombando
      p.ombro[1] = -2.9 + 0.25*Math.sin(w); p.cotovelo[1] = -0.5; p.ombroZ[1] = 0.3; p.punho[1]=1;
      p.olhaX = -0.25;
    } else if(f.gesto===1){    // palmas baixas, na altura do peito
      p.ombro = [-0.75, -0.75]; p.cotovelo = [-1.15, -1.15]; p.maoZ = [0.5, 0.5]; p.punho = [0, 0];
      p.ombroZ = [0.12 + 0.4*bate, 0.12 + 0.4*bate]; p.pulso = [-0.2, -0.2];
      p.inclina = 0.08; p.olhaX = 0.02; p.y -= 0.2*(1-bate);
    } else if(f.gesto===2){    // palmas altas, acima da cabeça
      p.ombro = [-2.75, -2.75]; p.cotovelo = [-0.45, -0.45]; p.maoZ = [0.2, 0.2]; p.punho = [0, 0];
      p.ombroZ = [0.2 + 0.5*bate, 0.2 + 0.5*bate];
      p.olhaX = -0.3; p.inclina = -0.06; p.y += 0.5*(1-bate);
    } else if(f.gesto===3){    // pulando
      const s = Math.max(0, Math.sin(w*0.8));
      p.y = s*3.5; p.joelho = [0.5 - s*0.4, 0.5 - s*0.4]; p.coxa = [-0.2, -0.2];
      p.ombro = [-2.6, -2.6]; p.cotovelo = [-0.3, -0.3]; p.ombroZ = [0.5, 0.5];
    } else {                   // apontando pra frente e gritando
      p.ombro[0] = -1.5; p.cotovelo[0] = -0.1; p.ombroZ[0] = 0.15;
      p.inclina = 0.2; p.olhaX = 0.05; p.gira = -0.2;
    }
  }

  /* =======================================================
     O JEITO DO DIA DE JOGO (`d.jeito`, pedido do dono, 27/09/2026):
     "Deixe os bonecos mais espalhados em frente à sede como se
     estivessem à vontade confraternizando. Crie um movimento de
     torcer andando, que vai ser como eles vão se comportar enquanto
     estiverem caminhando na rua em direção ao estádio. Também evite
     fazer um movimento padronizado caminhando."
     - 'festa': parado na porta da sede, na rodinha — conversa com a
       mão, escuta de braço cruzado, bebe, ri, olha o celular, puxa um
       canto, aponta;
     - 'bonde': andando pra o estádio, torce ANDANDO — as pernas são as
       do passo (a passada, a cadência e o balanço de cada um) e em
       cima vai o gesto: o braço no alto bombando, palmas em cima da
       cabeça, palmas no peito, os dois braços pra cima balançando, o
       soco no ar no tempo do canto, conversa virado pro lado, ou só
       anda. Parado (a revista), torce em pé;
     - 'fila': na fila da catraca, mais calmo.
     Cada um troca de gesto quando quer (3 a 9 s, o favorito dele pesa
     mais), no ritmo dele (o tempo da palma é de cada um) e fora de fase
     com o vizinho: ninguém faz o mesmo que o do lado na mesma hora.
     O relógio é o de verdade (`tAnim`), não o do jogo: o dia de jogo
     corre a 30× e a palma não pode.
     ======================================================= */
  const GESTOS = {
    /* [gesto, peso]: 0 nada (o braço do passo ou o do parado) */
    festa:     [['conversa', 26], ['escuta', 18], ['bebe', 14], ['ri', 10], ['celular', 10], ['canta', 12], ['aponta', 5], [0, 5]],
    bondeAnda: [[0, 26], ['braco', 15], ['palmaAlta', 12], ['palmaPeito', 13], ['festa', 8], ['soco', 12], ['conversaAnda', 14]],
    bonde:     [[0, 18], ['braco', 18], ['palmaAlta', 16], ['palmaPeito', 16], ['festa', 10], ['pula', 8], ['soco', 14]],
    fila:      [[0, 40], ['palmaPeito', 14], ['braco', 10], ['celular', 14], ['conversa', 14], ['escuta', 8]],
    /* A VIDA DA PRAÇA (jogo 3D, 27/09/2026): sentado na sede (à mesa, no
       banco, no balcão), trabalhando na mesa, em pé de conversa na sede,
       na porta do bar e andando na calçada */
    sentado:   [['conversa', 26], ['escuta', 30], ['bebe', 14], ['ri', 10], ['celular', 16]],
    trabalho:  [['digita', 70], ['escuta', 18], ['celular', 12]],
    sede:      [['conversa', 26], ['escuta', 22], ['bebe', 12], ['ri', 12], ['celular', 12], ['aponta', 4], [0, 12]],
    bar:       [['bebe', 30], ['conversa', 24], ['ri', 14], ['escuta', 16], ['canta', 6], ['celular', 6], [0, 4]],
    rua:       [[0, 62], ['celular', 20], ['conversaAnda', 18]],
    /* A ARQUIBANCADA VIVA (o dia de jogo, 28/09/2026): a torcida no lugar
       canta junto — palma em cima, braço bombando, pulando, os dois braços
       balançando —, no tempo que a bateria dá (`d.gestoParam`: o ritmo e a
       fase da torcida inteira; sem ele, cada um no seu); e o PUXADOR, de
       costas pro jogo e de frente pra ela, regendo o canto */
    arquibancada: [[0, 8], ['palmaAlta', 22], ['braco', 18], ['festa', 14], ['pula', 14], ['soco', 10], ['palmaPeito', 14]],
    puxador:   [['reger', 34], ['palmaAlta', 18], ['braco', 18], ['festa', 14], ['pula', 10], ['aponta', 6]]
  };
  function escolherGesto(f, lista){
    let tot = 0; for(const [,w] of lista) tot += w;
    /* o favorito de cada um (gestoFav: 0 a 4) pesa o dobro */
    const fav = lista[1 + (f.estilo.gestoFav % (lista.length - 1))][0];
    let r = Math.random()*(tot + 12);
    if(r >= tot) return fav;
    for(const [g,w] of lista){ r -= w; if(r <= 0) return g; }
    return 0;
  }
  /* NA REVISTA (a boca da raia do portão, o dono, 27/09/2026): parado,
     as mãos pro alto, abertas, em V, a cabeça reta — o PM passa a mão.
     (Os braços abertos pro lado seriam o gesto mais comum, mas neste GLB
     o ombroZ negativo, que abre o braço, arrasta a camisa junto e ela
     abre em saia: medido de 0,8 a 1,5; pra cima, pelo ombro, não) */
  function gestoDoJeito(p, f, t, dt, jeito, andando){
    if(jeito === 'revista'){
      p.ombro = [-2.75, -2.75]; p.ombroZ = [0.18, 0.18]; p.cotovelo = [-0.15, -0.15]; p.maoZ = [0, 0]; p.punho = [0, 0];
      p.olhaX = 0.05; p.olhaY = 0;
      return;
    }
    const chave = jeito === 'bonde' ? (andando ? 'bondeAnda' : 'bonde') : jeito;
    const lista = GESTOS[chave] || GESTOS.fila;
    f.jgT = (f.jgT == null ? Math.random()*4 : f.jgT) - dt;
    if(f.jgT <= 0 || f.jgChave !== chave || (f.gestoForcado != null && f.jg !== f.gestoForcado)){
      f.jg = f.gestoForcado != null ? f.gestoForcado : escolherGesto(f, lista); f.jgChave = chave;
      f.jgT = 3 + Math.random()*6;
      /* o tempo da palma (1,5 a 2,1 por segundo) e a fase: de cada um */
      if(f.jgRitmo == null){ f.jgRitmo = 4.7 + frac(f.sem+'rt')*1.9; f.jgFase = frac(f.sem+'rf')*6.28; }
    }
    const g = f.jg, e = f.estilo;
    if(!g) return;
    /* o tempo do canto: o da torcida inteira quando ela canta junta (`gestoParam`) */
    const gp = f.gestoParam, ritmo = gp && gp.ritmo ? gp.ritmo : f.jgRitmo, faseR = gp && gp.fase != null ? gp.fase : f.jgFase;
    const w = t*ritmo + faseR, bate = Math.abs(Math.sin(w)), pulso = Math.max(0, Math.sin(w*0.5));
    const lado = e.canhoto ? 0 : 1, o = 1 - lado;
    switch(g){
      /* ---- na porta da sede ---- */
      case 'conversa': {       // falando: uma mão desenha no ar, a cabeça acompanha
        const a = Math.sin(t*2.3 + f.fase), b = Math.sin(t*3.1 + f.fase*1.7);
        p.ombro[lado] = -0.6 + 0.22*a; p.cotovelo[lado] = -1.55 + 0.35*b; p.ombroZ[lado] = 0.18 + 0.1*b; p.maoZ[lado] = 0.2 + 0.2*a; p.punho[lado] = 0;
        p.olhaX += 0.05*Math.sin(t*4.2 + f.fase); p.olhaY = 0.12*a; p.gira += 0.05*b;
        break;
      }
      case 'escuta':           // braço cruzado, pesa numa perna, balança a cabeça de vez em quando
        p.ombro = [-0.28, -0.28]; p.cotovelo = [-1.95, -1.95]; p.ombroZ = [0.22, 0.22]; p.maoZ = [0.95, 0.95]; p.punho = [0, 0];
        p.olhaX = 0.04 + 0.05*Math.max(0, Math.sin(t*1.1 + f.fase)); p.olhaY = 0.08*Math.sin(t*0.5 + f.fase);
        break;
      case 'bebe': {           // a lata na boca de tempos em tempos: sobe, gole, desce
        const c = (t*0.22 + f.fase) % 1, sobe = suave(c/0.15)*(1 - suave((c - 0.45)/0.15));
        p.ombro[lado] = mistura(-0.45, -1.25, sobe); p.cotovelo[lado] = mistura(-1.5, -2.35, sobe); p.ombroZ[lado] = mistura(0.12, 0.3, sobe);
        p.maoZ[lado] = mistura(0.15, 0.55, sobe); p.punho[lado] = 1;
        p.olhaX = mistura(p.olhaX, -0.3, sobe); p.inclina -= 0.05*sobe;
        break;
      }
      case 'ri': {             // gargalhada: o tronco sacode, a cabeça vai pra trás, mão na barriga
        const s = Math.abs(Math.sin(t*9 + f.fase))*(0.5 + 0.5*Math.max(0, Math.sin(t*0.9 + f.fase)));
        p.inclina = 0.08 + 0.14*s; p.olhaX = -0.18 + 0.12*s; p.peito += 0.03*s; p.y -= 0.4*s;
        p.ombro[o] = -0.35; p.cotovelo[o] = -1.75; p.maoZ[o] = 0.85; p.ombroZ[o] = 0.2;
        p.ombro[lado] = -0.5 + 0.2*s; p.cotovelo[lado] = -1.2; p.ombroZ[lado] = 0.35;
        break;
      }
      case 'celular':          // a cabeça baixa, as duas mãos juntas na frente
        p.ombro = [-0.55, -0.55]; p.cotovelo = [-1.8, -1.8]; p.ombroZ = [0.16, 0.16]; p.maoZ = [0.5, 0.5]; p.punho = [0, 0];
        p.olhaX = 0.42; p.olhaY = 0; p.inclina += 0.04;
        break;
      case 'canta':            // puxando o canto parado: o braço bombando no tempo
        p.ombro[lado] = -2.75 + 0.25*Math.sin(w); p.cotovelo[lado] = -0.35; p.ombroZ[lado] = 0.05; p.punho[lado] = 1;
        p.olhaX = -0.22; p.peito += 0.03*bate;
        break;
      case 'aponta':           // mostrando alguma coisa lá longe
        p.ombro[lado] = -1.5; p.cotovelo[lado] = -0.12; p.ombroZ[lado] = 0.2; p.punho[lado] = 0.5;
        p.gira += 0.15*(lado ? -1 : 1); p.olhaY = 0.2*(lado ? -1 : 1);
        break;
      /* ---- andando pro estádio (as pernas são as do passo) ---- */
      case 'braco':            // o braço no alto, bombando no tempo do canto
        p.ombro[lado] = -2.75 + 0.3*Math.sin(w); p.cotovelo[lado] = -0.2 - 0.25*pulso; p.ombroZ[lado] = 0.05; p.punho[lado] = 1;
        p.olhaX = Math.min(p.olhaX, -0.12) - 0.08; p.inclina -= 0.03;
        break;
      case 'palmaAlta':        // palmas em cima da cabeça
        /* (com o braço erguido, o ombroZ do GLB fecha: 0,5 junta as mãos em cima da cabeça, 0,2 abre em V, 0,7 cruza os braços) */
        p.ombro = [-2.6, -2.6]; p.cotovelo = [-0.5, -0.5]; p.maoZ = [0.2, 0.2]; p.punho = [0, 0];
        p.ombroZ = [0.5 - 0.28*bate, 0.5 - 0.28*bate];
        p.olhaX = -0.25; p.inclina -= 0.05;
        break;
      case 'palmaPeito':       // palmas na altura do peito
        p.ombro = [-0.8, -0.8]; p.cotovelo = [-1.2, -1.2]; p.maoZ = [0.5, 0.5]; p.punho = [0, 0]; p.pulso = [-0.2, -0.2];
        p.ombroZ = [0.12 + 0.38*bate, 0.12 + 0.38*bate];
        break;
      case 'festa': {          // os dois braços pra cima, balançando de um lado pro outro
        const s = Math.sin(t*2.2 + f.jgFase);
        /* (braço erguido: o ombroZ pequeno abre em V; ver as palmas altas) */
        p.ombro = [-2.6 + 0.12*s, -2.6 - 0.12*s]; p.cotovelo = [-0.35, -0.35]; p.maoZ = [0.1, 0.1]; p.punho = [0, 0];
        p.ombroZ = [0.08 + 0.1*s, 0.08 - 0.1*s]; p.tomba += 0.08*s; p.olhaX = -0.2;
        if(!andando) p.y += 0.6*Math.max(0, Math.sin(t*4.4 + f.jgFase));
        break;
      }
      case 'soco':             // o soco no ar, pra frente e pra cima, a cada batida do canto
        p.ombro[lado] = -1.85 - 0.55*pulso; p.cotovelo[lado] = -1.5 + 1.25*pulso; p.ombroZ[lado] = 0.22; p.punho[lado] = 1;
        p.olhaX = -0.12; p.inclina += 0.03*pulso;
        break;
      case 'conversaAnda': {   // andando e conversando com o do lado
        const vira = (frac(f.sem+'cv'+Math.floor(t/7)) < 0.5 ? -1 : 1);
        p.olhaY = 0.45*vira; p.gira += 0.08*vira;
        p.ombro[lado] = -0.7 + 0.2*Math.sin(t*2.6 + f.fase); p.cotovelo[lado] = -1.45 + 0.3*Math.sin(t*3.3 + f.fase); p.maoZ[lado] = 0.25; p.punho[lado] = 0;
        break;
      }
      case 'pula': {           // pulando no lugar (parado)
        const s = Math.max(0, Math.sin(w*0.8));
        p.y = s*3.2; p.joelho = [0.5 - s*0.4, 0.5 - s*0.4]; p.coxa = [-0.2, -0.2];
        p.ombro = [-2.6, -2.6]; p.cotovelo = [-0.3, -0.3]; p.ombroZ = [0.2, 0.2];
        break;
      }
      /* ---- a sede com vida (jogo 3D) ---- */
      case 'digita': {         // sentado no computador: os antebraços na mesa, os dedos batendo
        const a = Math.sin(t*11 + f.fase), b = Math.sin(t*13.7 + f.fase*1.3);
        p.ombro = [-0.5, -0.5]; p.ombroZ = [0.2, 0.2]; p.cotovelo = [-1.2 + 0.06*a, -1.2 + 0.06*b];
        p.maoZ = [0.32, 0.32]; p.punho = [0, 0];
        p.olhaX = 0.16 + 0.04*Math.sin(t*0.6 + f.fase); p.olhaY = 0.06*Math.sin(t*0.4 + f.fase); p.inclina += 0.1;
        break;
      }
      case 'sinuca': {         // debruçado na mesa, o taco na mão de trás; de tempos em tempos, a tacada
        const c = (t*0.28 + f.fase) % 1, puxa = c < 0.7 ? Math.sin(c/0.7*Math.PI*3)*0.35 : -0.5*Math.sin((c - 0.7)/0.3*Math.PI);
        p.inclina = 0.62; p.olhaX = -0.4;
        p.ombro[o] = -1.35; p.cotovelo[o] = -0.25; p.ombroZ[o] = 0.3; p.maoZ[o] = 0.1; p.punho[o] = 0;
        p.ombro[lado] = -0.35 + 0.25*puxa; p.cotovelo[lado] = -1.55 - 0.4*puxa; p.ombroZ[lado] = 0.12; p.punho[lado] = 1;
        p.coxa = [-0.18, 0.12]; p.joelho = [0.25, 0.1];
        break;
      }
      case 'pebolim': {        // as duas mãos nas varetas, girando rápido
        const a = Math.sin(t*9 + f.fase), b = Math.sin(t*7.3 + f.fase*2);
        p.inclina = 0.22; p.olhaX = 0.3;
        p.ombro = [-0.75 + 0.08*a, -0.75 + 0.08*b]; p.cotovelo = [-0.95, -0.95]; p.ombroZ = [0.28, 0.28];
        p.maoZ = [0.15, 0.15]; p.punho = [1, 1]; p.gira += 0.05*Math.sin(t*5 + f.fase);
        break;
      }
      case 'surdo': {          // a baqueta na mão forte, a outra abafando a pele
        p.inclina = 0.12; p.olhaX = 0.22;
        p.ombro[lado] = -0.85 - 0.55*bate; p.cotovelo[lado] = -1.5 + 0.7*bate; p.ombroZ[lado] = 0.2; p.punho[lado] = 1;
        p.ombro[o] = -0.55; p.cotovelo[o] = -1.0; p.ombroZ[o] = 0.25; p.maoZ[o] = 0.2; p.punho[o] = 0;
        break;
      }
      /* ---- a bateria da torcida (o dia de jogo, 28/09/2026) ---- */
      case 'caixa': {          // as duas baquetas na caixa da cintura, uma de cada vez, no dobro do tempo
        const a1 = Math.sin(w*2), a2 = Math.sin(w*2 + Math.PI);
        p.inclina = 0.1; p.olhaX = 0.18;
        p.ombro = [-0.62 - 0.16*Math.max(0, a1), -0.62 - 0.16*Math.max(0, a2)]; p.cotovelo = [-1.55 + 0.35*Math.max(0, a1), -1.55 + 0.35*Math.max(0, a2)];
        p.ombroZ = [0.24, 0.24]; p.maoZ = [0.35, 0.35]; p.punho = [1, 1];
        p.y += 0.25*bate;
        break;
      }
      case 'repique': {        // o repique no quadril: a baqueta na mão forte, a outra mão batendo na pele
        p.inclina = 0.08; p.olhaX = 0.12; p.gira += 0.12*(lado ? -1 : 1);
        p.ombro[lado] = -0.9 - 0.45*bate; p.cotovelo[lado] = -1.35 + 0.55*bate; p.ombroZ[lado] = 0.22; p.punho[lado] = 1;
        p.ombro[o] = -0.75 - 0.3*pulso; p.cotovelo[o] = -1.3 + 0.35*pulso; p.ombroZ[o] = 0.3; p.maoZ[o] = 0.3; p.punho[o] = 0;
        break;
      }
      /* ---- o bandeirão de bambu: as duas mãos no mastro, o corpo no balanço dele ---- */
      case 'mastro': {
        /* `gestoParam.a`: o quanto o mastro deita pro lado agora (rad, + pra
           direita de quem segura); quem desenha o pano manda o mesmo, e as
           mãos vão junto */
        const th = gp && gp.a != null ? gp.a : 0.8*Math.sin(t*2.6 + f.fase);
        p.ombro = [-1.95 + 0.15*th, -1.75 - 0.15*th]; p.cotovelo = [-0.75, -1.05]; p.maoZ = [0.2, 0.2]; p.punho = [1, 1];
        p.ombroZ = [0.42 + 0.22*th, 0.42 - 0.22*th];
        p.gira += 0.3*th; p.tomba += -0.14*th; p.inclina += 0.06; p.olhaX = -0.32; p.olhaY = 0.25*th;
        p.coxa = [-0.05, 0.1]; p.joelho = [0.18, 0.14];
        break;
      }
      /* ---- o puxador, de frente pra torcida ---- */
      case 'reger': {          // os dois braços no alto, um sobe quando o outro desce, no tempo do canto
        const s1 = Math.sin(w);
        p.ombro = [-2.45 + 0.45*s1, -2.45 - 0.45*s1]; p.cotovelo = [-0.35, -0.35]; p.ombroZ = [0.14, 0.14]; p.punho = [1, 1];
        p.olhaX = -0.08; p.inclina -= 0.04; p.y += 0.5*bate;
        break;
      }
      /* ---- a grade: empurrando, sacudindo ---- */
      case 'empurra': {        // as duas mãos na grade na altura do peito, o corpo vai e volta
        const s1 = Math.sin(t*7 + f.fase), s2 = Math.max(0, Math.sin(t*3.5 + f.fase));
        p.ombro = [-1.45 + 0.1*s1, -1.4 - 0.1*s1]; p.cotovelo = [-0.55 - 0.35*s2, -0.6 - 0.35*s2]; p.ombroZ = [0.2, 0.2]; p.maoZ = [0.2, 0.2]; p.punho = [0, 0];
        p.inclina = 0.32 + 0.1*s2; p.coxa = [-0.35, 0.25]; p.joelho = [0.45, 0.2]; p.olhaX = -0.1;
        break;
      }
      /* ---- a faixa: as duas mãos em cima, segurando a borda do pano ---- */
      case 'estende': {
        p.ombro = [-2.25, -2.25]; p.cotovelo = [-0.8, -0.8]; p.ombroZ = [0.32, 0.32]; p.maoZ = [0.1, 0.1]; p.punho = [1, 1];
        p.olhaX = -0.2;
        break;
      }
      case 'churrasco': {      // virando a carne na grelha, olhando pra ela
        const a = Math.sin(t*1.9 + f.fase);
        p.inclina = 0.14; p.olhaX = 0.36;
        p.ombro[lado] = -0.85 + 0.1*a; p.cotovelo[lado] = -1.1 + 0.25*a; p.ombroZ[lado] = 0.2; p.punho[lado] = 1;
        p.ombro[o] = -0.3; p.cotovelo[o] = -1.4; p.ombroZ[o] = 0.15; p.maoZ[o] = 0.4;
        break;
      }
      case 'arruma': {         // mexendo na prateleira, um braço de cada vez
        const a = Math.sin(t*1.3 + f.fase), b = Math.sin(t*1.3 + f.fase + 2.2);
        p.olhaX = -0.18 - 0.1*Math.max(0, a);
        p.ombro[lado] = -1.8 - 0.25*a; p.cotovelo[lado] = -0.7 - 0.3*a; p.ombroZ[lado] = 0.2; p.punho[lado] = 0;
        p.ombro[o] = -1.2 - 0.3*b; p.cotovelo[o] = -1.1; p.ombroZ[o] = 0.2; p.punho[o] = 0;
        break;
      }
      case 'balcao': {         // o garçom passando o pano no balcão, em roda
        const a = Math.sin(t*3 + f.fase), b = Math.cos(t*3 + f.fase);
        p.inclina = 0.14; p.olhaX = 0.22;
        p.ombro[lado] = -0.8 + 0.12*a; p.cotovelo[lado] = -0.95 + 0.2*b; p.ombroZ[lado] = 0.22 + 0.08*b; p.maoZ[lado] = 0.25; p.punho[lado] = 0;
        p.ombro[o] = -0.5; p.cotovelo[o] = -1.2; p.ombroZ[o] = 0.25; p.maoZ[o] = 0.4;
        break;
      }
      /* ---- a academia da sede (os níveis 4 e 5, 30/09/2026) ---- */
      case 'saco': {           // no saco de pancada: a guarda alta e, no tempo dele, um jab e um direto
        const c = (t*1.35 + f.fase) % 1, b = c < 0.5 ? lado : o, k = (c % 0.5)/0.5;
        const ext = k < 0.35 ? Math.sin(k/0.35*Math.PI) : 0;
        p.ombro = [-1.3, -1.2]; p.cotovelo = [-2.35, -2.3]; p.ombroZ = [0.22, 0.28]; p.maoZ = [0.15, 0.15]; p.punho = [1, 1];
        p.ombro[b] = -1.3 - 0.35*ext; p.cotovelo[b] = -2.35 + 2.2*ext; p.ombroZ[b] = 0.22 - 0.17*ext;
        p.gira += (b === lado ? -0.2 : 0.2)*ext; p.inclina = 0.18 + 0.06*ext; p.olhaX = 0.18;
        p.coxa = [-0.25, 0.2]; p.joelho = [0.35, 0.25]; p.y += 0.25*Math.abs(Math.sin(t*5 + f.fase));
        break;
      }
      case 'halter': {         // a rosca com o halter: um braço sobe enquanto o outro desce
        const a = Math.sin(t*1.9 + f.fase), b1 = 0.5 + 0.5*a, b2 = 0.5 - 0.5*a;
        p.ombro = [-0.15, -0.15]; p.ombroZ = [0.12, 0.12]; p.maoZ = [0.1, 0.1]; p.punho = [1, 1];
        p.cotovelo = [-0.2 - 2.1*b1, -0.2 - 2.1*b2];
        p.olhaX = 0.1; p.inclina -= 0.03;
        break;
      }
      case 'guarda': {         // no ringue: a guarda, o gingado e o jab de vez em quando
        const w2 = t*(5.0 + (e.gingado || 0)*0.8) + f.fase, q = Math.abs(Math.sin(w2));
        const c = (t*0.55 + f.fase*0.3) % 1, ext = c < 0.12 ? Math.sin(c/0.12*Math.PI) : 0;
        p.ombro = [-1.3, -1.2]; p.cotovelo = [-2.35, -2.3]; p.ombroZ = [0.22, 0.28]; p.maoZ = [0.15, 0.15]; p.punho = [1, 1];
        p.ombro[o] = -1.3 - 0.32*ext; p.cotovelo[o] = -2.35 + 2.25*ext;
        p.inclina = 0.2; p.olhaX = 0.2; p.gira += 0.12*Math.sin(w2*0.5);
        p.coxa = [-0.3, 0.25]; p.joelho = [0.4, 0.3]; p.y += 0.5*q - 0.8;
        break;
      }
      /* ---- o setor criativo (o nível 5) ---- */
      case 'pinta': {          // debruçado na faixa estendida, o pincel indo e vindo
        const a = Math.sin(t*2.6 + f.fase);
        p.inclina = 0.5; p.olhaX = 0.45;
        p.ombro[lado] = -1.05 + 0.12*a; p.cotovelo[lado] = -0.7 + 0.35*a; p.ombroZ[lado] = 0.3 + 0.15*a; p.punho[lado] = 1;
        p.ombro[o] = -0.8; p.cotovelo[o] = -0.6; p.ombroZ[o] = 0.35; p.maoZ[o] = 0.2; p.punho[o] = 0;
        p.coxa = [-0.2, 0.1]; p.joelho = [0.25, 0.15];
        break;
      }
      case 'costura': {        // na máquina: as duas mãos guiando o pano, a cabeça baixa
        const a = Math.sin(t*1.4 + f.fase);
        p.ombro = [-0.6, -0.6]; p.ombroZ = [0.28, 0.28]; p.cotovelo = [-1.05 + 0.08*a, -1.05 - 0.08*a]; p.maoZ = [0.3, 0.3]; p.punho = [0, 0];
        p.olhaX = 0.42; p.inclina += 0.14;
        break;
      }
      /* ---- o pagode do bar (a festa na sede) ---- */
      case 'cavaco': {         // o cavaquinho no peito: a mão forte palhetando, a outra no braço dele, aberta pro lado
        const a = Math.sin(t*14 + f.fase);
        p.ombro[lado] = -0.55 + 0.05*a; p.cotovelo[lado] = -1.55 + 0.12*a; p.ombroZ[lado] = 0.3; p.maoZ[lado] = 0.45; p.punho[lado] = 0;
        p.ombro[o] = -0.95; p.cotovelo[o] = -1.0; p.ombroZ[o] = 0.55; p.maoZ[o] = 0.1; p.punho[o] = 0.6;
        p.olhaX = 0.2; p.olhaY = 0.15*(lado ? 1 : -1); p.gira += 0.05*Math.sin(t*2.2 + f.fase);
        break;
      }
      case 'pandeiro': {       // o pandeiro erguido numa mão, a outra batendo no tempo
        p.ombro[o] = -1.35; p.cotovelo[o] = -1.35; p.ombroZ[o] = 0.35; p.maoZ[o] = 0.3; p.punho[o] = 0.7;
        p.ombro[lado] = -1.05 - 0.2*bate; p.cotovelo[lado] = -1.55 + 0.35*bate; p.ombroZ[lado] = 0.35; p.maoZ[lado] = 0.35; p.punho[lado] = 0;
        p.olhaX = 0.05; p.gira += 0.06*Math.sin(w*0.5);
        break;
      }
      case 'tanta': {          // o tantã no colo: as duas mãos batendo, uma de cada vez
        const a1 = Math.max(0, Math.sin(w)), a2 = Math.max(0, Math.sin(w + Math.PI));
        p.ombro = [-0.55 - 0.18*a1, -0.55 - 0.18*a2]; p.cotovelo = [-1.25 + 0.3*a1, -1.25 + 0.3*a2];
        p.ombroZ = [0.3, 0.3]; p.maoZ = [0.3, 0.3]; p.punho = [0, 0];
        p.inclina += 0.1; p.olhaX = 0.25;
        break;
      }
    }
  }
  /* levar pancada: cabeça vai, tronco vai atrás, um passo pra trás */
  /* quem está apanhando sem revidar se cobre: braços em volta da
     cabeça, queixo enterrado, meio de lado, encolhido */
  function cobrirSe(p, f, t){
    const w = t*6 + f.fase;
    const v = variante(f, 'cobre', t, 2);
    if(v===1){              // de costas meio viradas, um braço em cima
      p.ombro = [-2.5, -0.9]; p.cotovelo = [-2.4, -2.2]; p.ombroZ = [0.6, 0.3]; p.maoZ = [0.5, 0.4];
      p.gira = -0.75; p.tomba = 0.2; p.inclina = 0.45 + 0.03*Math.sin(w); p.olhaX = 0.5; p.olhaY = -0.6;
      p.coxa = [-0.35, 0.4]; p.joelho = [0.7, 0.55]; p.y = -3.4;
    } else if(v===2){       // agachado, as duas mãos na frente do rosto
      p.ombro = [-1.9, -1.85]; p.cotovelo = [-2.55, -2.55]; p.ombroZ = [0.25, 0.25]; p.maoZ = [0.5, 0.5];
      p.inclina = 0.55 + 0.03*Math.sin(w); p.gira = -0.1; p.olhaX = 0.55;
      p.coxa = [-0.7, -0.6]; p.joelho = [1.0, 0.95]; p.y = -5.0;
    } else {
      if(f.cobre){ p.ombro = [-2.4, -2.5]; p.cotovelo = [-2.5, -2.5]; p.ombroZ = [0.5, 0.45]; p.maoZ = [0.5, 0.5]; }
      else { p.ombro = [-1.5, -1.4]; p.cotovelo = [-2.4, -2.4]; p.ombroZ = [0.3, 0.3]; }
      p.inclina = 0.4 + 0.03*Math.sin(w); p.gira = -0.35; p.tomba = 0.12;
      p.olhaX = 0.5; p.olhaY = -0.3;
      p.coxa = [-0.2, 0.3]; p.joelho = [0.55, 0.5];
      p.y = -2.6;
    }
    p.punho = [1, 1];
  }
  /* DEFENDER (E segurado / decisão da IA): antebraços na frente do
     rosto, queixo enterrado, meio de lado, pé de trás firme */
  function bloquear(p, f, t){
    const w = t*4 + f.fase;
    const v = variante(f, 'bloqueia', t, 2);
    p.punho = [1, 1];
    if(v===1){              // antebraços cruzados na frente
      p.ombro = [-1.6, -1.55]; p.cotovelo = [-2.5, -2.45]; p.ombroZ = [0.15, 0.12]; p.maoZ = [0.95, 0.9];
      p.inclina = 0.3 + 0.02*Math.sin(w); p.gira = -0.1; p.olhaX = 0.4;
      p.coxa = [-0.2, 0.3]; p.joelho = [0.5, 0.45]; p.y = -2.6;
    } else if(v===2){       // de ombro: meio virado, o braço da frente cobre o rosto, o outro o fígado
      p.ombro = [-2.0, -0.9]; p.cotovelo = [-2.6, -2.3]; p.ombroZ = [0.5, 0.25]; p.maoZ = [0.5, 0.6];
      p.inclina = 0.28; p.gira = -0.6; p.tomba = 0.14; p.olhaX = 0.35; p.olhaY = -0.4;
      p.coxa = [-0.4, 0.4]; p.joelho = [0.55, 0.5]; p.y = -2.8;
    } else {
      p.ombro = [-1.75, -1.7]; p.cotovelo = [-2.6, -2.55]; p.ombroZ = [0.42, 0.38]; p.maoZ = [0.4, 0.4];
      p.inclina = 0.32 + 0.02*Math.sin(w); p.gira = -0.28; p.tomba = 0.08;
      p.olhaX = 0.42; p.olhaY = -0.15;
      p.coxa = [-0.25, 0.35]; p.joelho = [0.5, 0.45];
      p.y = -2.4;
    }
  }
  /* ESQUIVOU: o golpe passou — o corpo vai pra trás e pro lado, o
     queixo foge, e volta em 0,4 s */
  function esquivar(p, f, d){
    const k = 1 - d.esquivou/0.4;
    if(k < 0.08 || f.esquiva==null) f.esquiva = f.varianteForcada!=null ? f.varianteForcada : Math.floor(Math.random()*3);
    const r = Math.sin(Math.min(1, k*1.5)*Math.PI);
    const lado = Math.sin(f.fase*2) > 0 ? 1 : -1;
    if(f.esquiva===1){        // escorrega pro lado
      p.tomba += lado*0.42*r; p.gira += lado*0.45*r; p.inclina += 0.1*r;
      p.olhaY += lado*0.5*r; p.coxa[lado>0?0:1] += 0.35*r; p.joelho[0] += 0.3*r; p.joelho[1] += 0.3*r; p.y -= 1.6*r;
    } else if(f.esquiva===2){ // abaixa
      p.inclina += 0.5*r; p.olhaX += 0.25*r; p.gira += lado*0.15*r;
      p.joelho[0] += 0.75*r; p.joelho[1] += 0.7*r; p.coxa[0] -= 0.4*r; p.coxa[1] -= 0.35*r; p.y -= 4.5*r;
    } else {                  // vai pra trás, o queixo foge
      p.inclina -= 0.45*r; p.tomba += lado*0.28*r; p.gira += lado*0.2*r;
      p.olhaX -= 0.3*r; p.olhaY += lado*0.35*r;
      p.coxa[0] += 0.3*r; p.joelho[0] += 0.25*r; p.joelho[1] += 0.2*r;
      p.y -= 1.2*r;
    }
  }
  /* PROVOCAR (pedido do dono, 05/09/2026): inimigo perto mas fora do
     alcance, sem golpe no ar — de vez em quando, em vez de ficar só
     em guarda, cutuca: "vem" com as duas mãos, bate no peito, aponta
     e ri, mão na orelha ("não ouvi"), aplauso de deboche, ou joga os
     braços pra cima. Cada um tem o seu favorito. */
  /* PROVOCAR (pedido do dono, 05 e 06/09/2026): inimigo perto mas
     fora do alcance, sem golpe no ar — de vez em quando cutuca. O
     gesto principal é CHAMAR PRA VIR: braço estendido, mão aberta com
     a palma pra cima, o punho dobrando e os dedos recolhendo, "vem".
     Três jeitos (0–2): uma mão na altura do peito com a outra na
     cintura; as duas mãos baixas, o corpo indo pra frente; a mão alta
     do lado da cabeça, com a cabeça tombada. Os outros (3–7) saem
     menos: bate no peito, aponta e ri, mão na orelha, aplauso de
     deboche, braços pra cima. */
  function provocar(p, f, t, dt){
    const pv = f.provoca;
    const k = pv.t/pv.dur, w = t*7 + f.fase;
    const sobe = suave(k/0.2), desce = suave((k-0.8)/0.2), r = sobe*(1-desce);
    parado(p, f, t);
    /* o "vem": punho dobra pra dentro e volta, três vezes por segundo */
    const chama = 0.5 + 0.5*Math.sin(t*(17 + f.estilo.gingado*3) + f.fase);
    switch(pv.tipo){
      case 0:   // uma mão, na altura do peito; a outra na cintura
        p.ombro[1] = -1.5*r; p.ombroZ[1] = 0.1; p.cotovelo[1] = mistura(-0.2, -0.6, chama)*r; p.maoZ[1] = 0.1*r;
        p.pulso[1] = mistura(-0.6, 0.85, chama)*r; p.punho[1] = 0;
        p.ombro[0] = MAO_NA_CINTURA.ombro*r; p.ombroZ[0] = MAO_NA_CINTURA.ombroZ*r; p.cotovelo[0] = MAO_NA_CINTURA.cotovelo*r; p.maoZ[0] = MAO_NA_CINTURA.maoZ*r; p.punho[0] = 0;
        p.inclina = 0.18*r; p.olhaX = -0.1*r; p.tomba = -0.08*r; p.gira = 0.15*r; break;
      case 1:   // as duas mãos baixas, corpo pra frente, queixo pra cima
        p.ombro = [-0.95*r, -0.95*r]; p.ombroZ = [0.4*r, 0.4*r]; p.cotovelo = [mistura(-0.15, -0.55, chama)*r, mistura(-0.15, -0.55, 1-chama)*r];
        p.pulso = [mistura(-0.6, 0.85, chama)*r, mistura(-0.6, 0.85, 1-chama)*r]; p.punho = [0, 0]; p.maoZ = [0.05, 0.05];
        p.inclina = 0.3*r; p.olhaX = -0.25*r; p.coxa = [-0.25*r, 0.2*r]; p.joelho = [0.35*r, 0.3*r]; p.y = -1.2*r; break;
      case 2:   // a mão alta do lado da cabeça, cabeça tombada
        p.ombro[1] = -2.1*r; p.ombroZ[1] = 0.5*r; p.cotovelo[1] = mistura(-0.7, -1.15, chama)*r; p.maoZ[1] = 0.3*r;
        p.pulso[1] = mistura(-0.5, 0.7, chama)*r; p.punho[1] = 0;
        p.tomba = 0.14*r; p.olhaY = 0.2*r; p.olhaX = -0.12*r; p.inclina = 0.05*r; p.gira = -0.12*r; break;
      case 3:   // bate no peito
        p.ombro[1] = -1.3*r; p.cotovelo[1] = -2.5*r; p.ombroZ[1] = 0.3; p.maoZ[1] = 0.9*r;
        p.inclina = (-0.15 + 0.06*Math.sin(w*1.3))*r; p.olhaX = -0.25*r; p.punho[1] = 1;
        p.y = -0.3*Math.abs(Math.sin(w*1.3))*r; break;
      case 4:   // aponta e ri
        p.ombro[1] = -1.55*r; p.cotovelo[1] = -0.1; p.ombroZ[1] = 0.1; p.punho[1] = 0;
        p.inclina = 0.15*r; p.gira = -0.2*r; p.olhaX = 0.1*r; p.tomba = 0.08*Math.sin(w)*r;
        p.peito = 1 + 0.04*Math.abs(Math.sin(w))*r; break;
      case 5:   // mão na orelha: "não ouvi"
        p.ombro[0] = -2.3*r; p.cotovelo[0] = -2.55*r; p.ombroZ[0] = 0.8*r; p.maoZ[0] = 0.6*r;
        p.olhaY = 0.5*r; p.olhaX = -0.1*r; p.inclina = 0.1*r; p.gira = 0.25*r; break;
      case 6:   // aplauso de deboche, lento
        p.ombro = [-1.2*r, -1.2*r]; p.cotovelo = [-2.0*r, -2.0*r];
        p.ombroZ = [(0.35 + 0.25*Math.max(0,Math.sin(w*0.6)))*r, (0.35 + 0.25*Math.max(0,Math.sin(w*0.6)))*r];
        p.punho = [0, 0]; p.olhaX = -0.12*r; p.inclina = -0.08*r; break;
      default:  // braços pra cima, "e aí?"
        p.ombro = [-2.4*r, -2.4*r]; p.ombroZ = [1.0*r, 1.0*r]; p.cotovelo = [-0.7*r, -0.7*r];
        p.inclina = -0.12*r; p.olhaX = -0.2*r; p.gira = 0.1*Math.sin(w*0.8)*r;
    }
  }

  /* O IMPACTO: avisado por quem bateu (`lutar`), ou pela pedra/bomba
     (`tremor` alto). Vai por cima da pose que estiver valendo: a cabeça
     vai pro lado de onde veio, o tronco atrás, um passo pra trás; forte
     e com pouca vida, cambaleia. */
  /* A PANCADA (29/12/2026): em cima da guarda, na hora em que a mão chega. A cabeça vai primeiro e o tronco atrás dela, um braço abre, o pé de trás
     recua com o joelho dobrado (o combate empurra o corpo uns passos; o desenho desliza até lá), e ele se recompõe. No corpo — chute,
     joelhada, empurrão — dobra pra frente em cima do golpe; no gancho a cabeça vira; no uppercut ela sobe */
  function flinch(p, f, d, dt){
    const im = f.impacto; if(!im) return;
    im.t += dt;
    if(im.t >= im.dur){ f.impacto = null; return; }
    const F = Math.min(1.35, (0.62 + 0.45*im.forca)*f.estilo.duro), L = im.lado, x = im.t, fim = 1 - suave((x - 0.16)/(im.dur - 0.16));
    const cab = suave((x + 0.02)/0.05)*fim*F, tr = suave(x/0.09)*fim*F, tp = im.tipo, fr = f.estilo.canhoto ? 1 : 0, at = 1 - fr, abre = L > 0 ? 0 : 1;
    const passo_ = suave(x/0.14)*(1 - suave((x - 0.24)/(im.dur - 0.24))), z = [0, 0], y = [0, 0], ponta = [0, 0]; let baixa = 0.10;
    if(tp === 'chute' || tp === 'chuteBaixo' || tp === 'joelhada' || tp === 'empurrao'){
      p.inclina += 0.50*tr; p.olhaX += 0.35*cab; baixa = 0.16;
      for(let k = 0; k < 2; k++){ p.ombro[k] = mistura(p.ombro[k], -0.5, Math.min(1, tr)); p.cotovelo[k] = mistura(p.cotovelo[k], -1.6, Math.min(1, tr)); }
      p.tomba += L*0.08*tr;
    } else if(tp === 'uppercut'){ p.olhaX -= 0.85*cab; p.inclina -= 0.40*tr; baixa = 0.05; p.ombro[abre] += 0.75*tr; p.ombroZ[abre] -= 0.45*tr; p.ombro[1 - abre] += 0.3*tr; }
    else if(tp === 'gancho'){ p.olhaY += L*0.85*cab; p.olhaX -= 0.15*cab; p.gira += L*0.45*tr; p.tomba += L*0.24*tr; p.inclina -= 0.12*tr; p.ombro[abre] += 0.6*tr; p.ombroZ[abre] -= 0.5*tr; p.cotovelo[abre] += 0.7*tr; }
    else { p.olhaX -= 0.62*cab; p.olhaY += L*0.35*cab; p.inclina -= 0.34*tr; p.gira += L*0.24*tr; p.tomba += L*0.10*tr; p.ombro[abre] += 0.55*tr; p.ombroZ[abre] -= 0.55*tr; p.cotovelo[abre] += 1.0*tr; p.ombro[1 - abre] += 0.2*tr; }
    /* o passo atrás */
    z[fr] = 0.20 + 0.10*passo_; z[at] = -0.24 - 0.22*passo_; y[at] = 0.08*Math.sin(Math.PI*Math.min(1, x/0.14)); ponta[at] = 0.35; ponta[fr] = -0.15*passo_;
    pernas(p, 0.08 + baixa*passo_*Math.min(1, F), z, y, ponta);
    if(d.hpMax && d.hp/d.hpMax < 0.35){ p.joelho[0] += 0.12*tr; p.joelho[1] += 0.12*tr; p.tomba += 0.06*L*tr; }
  }

  function cambalear(p, f, t){
    const w = t*(2.6 + f.estilo.gingado*0.8) + f.fase;
    const g = 0.7 + f.estilo.duro*0.5;
    const v = variante(f, 'camb', t, 2);
    p.tomba = 0.25*g*Math.sin(w); p.inclina = 0.12 + 0.12*g*Math.sin(w*0.7);
    p.gira = 0.2*Math.sin(w*0.5);
    p.olhaX = -0.15 + 0.2*Math.sin(w*1.3); p.olhaY = 0.45*Math.sin(w*0.9);
    p.coxa = [0.15*Math.sin(w), -0.15*Math.sin(w)]; p.joelho = [0.5, 0.45];
    if(v===1){          // a mão na cabeça, o outro braço procurando apoio
      p.ombro = [0.4, -2.5]; p.ombroZ = [0.7, 0.6]; p.cotovelo = [-0.4, -2.4]; p.maoZ = [0, 0.5];
      p.inclina -= 0.1; p.olhaX -= 0.2;
    } else if(v===2){   // dobrado, as mãos nos joelhos
      p.ombro = [-0.9, -0.9]; p.ombroZ = [0.35, 0.35]; p.cotovelo = [-0.2, -0.2]; p.punho = [0, 0];
      p.inclina = 0.75 + 0.06*Math.sin(w); p.olhaX = -0.3; p.joelho = [0.6, 0.55]; p.coxa = [-0.35, -0.3];
    } else {
      p.ombro = [0.3, 0.2]; p.ombroZ = [0.55, 0.5]; p.cotovelo = [-0.6, -0.5];
    }
    p.y = -2.2 - (v===2 ? 1.2 : 0);
  }
  /* arremesso: arma atrás, peso na perna de trás; solta com o corpo todo */
  /* arremesso: por cima (arma atrás, solta com o corpo todo), de lado
     (o braço varre na horizontal) ou por baixo (a pedra sai da altura
     do quadril) — o jeito se escolhe quando o braço arma */
  function arremessar(p, f, arr){
    const k = 1 - arr.t/0.55;                 // 0 no início, 1 no fim
    if(f.arrRef !== arr){ f.arrRef = arr; f.arrVar = f.varianteForcada!=null ? f.varianteForcada : Math.floor(Math.random()*3); }
    const arma = suave(k/0.45), solta = suave((k-0.45)/0.4);
    const b = 1, v = f.arrVar||0;
    if(v===1){
      p.ombro[b] = mistura(mistura(-0.6, 0.9, arma), -1.5, solta);
      p.ombroZ[b] = mistura(mistura(0.3, 1.5, arma), 1.2, solta);
      p.cotovelo[b] = mistura(mistura(-0.4, -1.3, arma), -0.1, solta);
      p.gira = mistura(mistura(0, 1.0, arma), -0.8, solta); p.tomba = mistura(0, -0.12, solta);
      p.inclina = mistura(0.05, 0.25, solta);
    } else if(v===2){
      p.ombro[b] = mistura(mistura(0.2, 1.4, arma), -1.1, solta);
      p.ombroZ[b] = mistura(0.25, 0.4, solta);
      p.cotovelo[b] = mistura(mistura(-0.2, -0.5, arma), -0.05, solta);
      p.gira = mistura(mistura(0, 0.45, arma), -0.35, solta);
      p.inclina = mistura(mistura(0.1, 0.35, arma), 0.15, solta); p.y = -1.6;
      p.joelho = [0.6, 0.5];
    } else {
      p.ombro[b] = mistura(mistura(-0.2, 2.6, arma), -1.7, solta);
      p.cotovelo[b] = mistura(mistura(-0.3, -1.8, arma), -0.15, solta);
      p.ombroZ[b] = mistura(mistura(0.1, 0.9, arma), 0.2, solta);
      p.gira = mistura(mistura(0, 0.75, arma), -0.55, solta);
      p.inclina = mistura(mistura(0.05, -0.2, arma), 0.42, solta);
    }
    p.ombro[0] = mistura(-0.9, -0.2, solta); p.ombroZ[0] = 0.5; p.cotovelo[0] = -0.5;
    p.coxa = [mistura(0.15, -0.5, solta), mistura(-0.3, 0.35, solta)];
    if(v!==2) p.joelho = [0.45, 0.3];
    p.pe = [0, mistura(0, 0.5, solta)];
    if(v!==2) p.y = -1 - solta*0.8;
    p.olhaX = mistura(-0.2, 0.15, solta);
    p.punho[b] = 1;
  }
  /* fugir: corre e olha pra trás de vez em quando */
  function fugir(p, f, t, dt){
    f.olhaTras -= dt;
    if(f.olhaTras <= -1.5/f.estilo.olhaTras) f.olhaTras = (0.7 + Math.random()*1.2)/f.estilo.olhaTras;
    if(f.olhaTras > 0){ p.olhaY = 1.3*(Math.sin(f.fase)>0?1:-1); p.gira += 0.3*(Math.sin(f.fase)>0?1:-1); }
    p.inclina += 0.12;
    const v = variante(f, 'foge', t, 4);
    if(v===1){ p.ombro[0] -= 0.5; p.ombro[1] -= 0.5; p.cotovelo = [-1.9, -1.9]; p.inclina += 0.08; }          // braço bombando alto
    else if(v===2){ p.ombro[1] = -2.6; p.cotovelo[1] = -2.3; p.ombroZ[1] = 0.55; p.olhaX += 0.3; p.inclina += 0.1; }   // a mão na nuca
  }
  /* correr da bomba: corre com o braço cobrindo a cabeça */
  function cobrir(p){
    p.ombro[1] = -2.7; p.cotovelo[1] = -2.4; p.ombroZ[1] = 0.6;
    p.olhaX = 0.35; p.inclina += 0.15;
  }
  /* cair: gira até o chão, quica, fica */
  /* cair de vez: de frente, de costas ou de lado — gira até o chão,
     quica, fica. Quem já estava DERRUBADO e apanhou não cai de novo:
     fica deitado como estava (`f.jazido`). */
  function cair(p, f, dt, d){
    /* A QUEDA VAI PRO LADO DO GOLPE (12/11/2026): o combate guarda o rumo
       da pancada que derrubou (`d.caiuRumo`); de frente pro golpe cai de
       costas, de costas pra ele cai de frente, de lado cai de lado */
    if(!f.queda && !f.jazido && d && typeof d.caiuRumo === 'number'){
      const r = d.caiuRumo;
      let rel = (typeof rumoDoTabuleiro === 'function' ? rumoDoTabuleiro(Math.sin(r), Math.cos(r)) : r) - f.yaw;
      while(rel > Math.PI) rel -= Math.PI*2; while(rel < -Math.PI) rel += Math.PI*2;
      const a = Math.abs(rel);
      f.queda = {t:0, var: a < 0.9 ? 0 : a > 2.2 ? 1 : 2, lado: rel > 0 ? -1 : 1};
    }
    if(!f.queda) f.queda = {t: f.jazido ? 1 : 0, var: f.jazido ? f.jazido : (f.varianteForcada!=null ? f.varianteForcada : dado(f.sem+'qv', 3)),
                            lado: f.jazido ? (f.jazidoLado||1) : (frac(f.sem+'ql') < 0.5 ? 1 : -1)};
    f.queda.t += dt;
    const v = f.queda.var, k = Math.min(1, f.queda.t/(v === 1 ? 0.42 : 0.55));
    const q = suave(k);
    /* O ÚLTIMO GOLPE JOGA PRA TRÁS (29/12/2026): os pés saem do chão, cai de costas e ainda desliza (o lugar no chão é `f.voo`, só do desenho) */
    if(v === 1 && !f.jazido && k < 1){
      const alto = Math.sin(Math.PI*Math.min(1, f.queda.t/0.36));
      p.rotRaiz = -(Math.PI/2)*q; p.y = -16.5*q*q + 3.2*q + 5.2*alto*(1 - 0.4*q); p.inclina = 0.35*alto; p.olhaX = 0.45*alto - 0.2*q;
      p.coxa = [-0.75*alto, -0.35*alto - 0.2*q]; p.joelho = [0.5*alto + 0.3*q, 0.8*alto]; p.pe = [0.3, 0.3];
      p.ombro = [-1.1*alto + 0.9*q, -0.6*alto + 0.6*q]; p.ombroZ = [-0.6*alto, -0.8*alto]; p.cotovelo = [-0.5, -0.7]; p.gira = 0.15*q;
      return;
    }
    const quique = k<1 ? 0 : Math.abs(Math.sin(Math.min(1,(f.queda.t-(v === 1 ? 0.42 : 0.55))/0.35)*Math.PI))*0.8;
    if(v===2){               // de lado: pernas encolhidas, o braço de baixo esticado
      p.rolo = (f.queda.lado||1)*(Math.PI/2)*q; p.rotRaiz = 0.15*q;
      p.y = -16.5*q + 3.2 + quique;
      p.coxa = [-0.9*q, -0.5*q]; p.joelho = [1.2*q, 0.8*q];
      p.ombro = [-1.7*q, -0.5*q]; p.ombroZ = [0.3*q, 0.9*q]; p.cotovelo = [-0.4*q, -1.5*q];
      p.olhaX = 0.3*q; p.olhaY = -0.4*q; p.inclina = 0.35*q;
    } else {
      const frente = v===0;
      p.rotRaiz = (frente ? 1 : -1) * (Math.PI/2) * q;
      p.y = -16.5*q + 3.2 + quique;
      p.coxa = frente ? [0.08*q, -0.18*q] : [0.55*q, -0.25*q]; p.joelho = frente ? [0.3*q, 0.15*q] : [0.6*q, 0.35*q];
      p.ombro = frente ? [-2.2*q, -1.6*q] : [1.1*q, 0.7*q];
      p.ombroZ = [0.9*q, 0.6*q]; p.cotovelo = frente ? [-1.4*q, -0.6*q] : [-0.5*q, -0.9*q];
      p.olhaX = frente ? -0.6*q : 0.4*q; p.olhaY = 0.7*q;
      p.tomba = 0.15*q; p.gira = 0.2*q;
    }
    /* um tremor de vez em quando, deitado */
    if(k>=1 && Math.sin(f.queda.t*2.1+f.fase) > 0.93){ p.joelho[0] += 0.2; p.ombro[0] += 0.1; }
  }
  /* DERRUBADO pelo chute (pedido do dono, 06/09/2026): vai ao chão de
     costas ou de lado, fica uns instantes (a mão na cabeça, as pernas
     encolhendo), e levanta — rola pro lado, apoia a mão, sobe pelo
     joelho. `d.derrubado` é o que falta; `d.derrubadoDur` o total. */
  function derrubado(p, f, d, dt){
    const dur = d.derrubadoDur || 2, k = d.noChao ? 0.45 : 1 - Math.max(0, d.derrubado)/dur;
    if(f.derrubadoRef !== d.derrubadoDur || k < 0.02){
      f.derrubadoRef = d.derrubadoDur;
      f.quedaVar = f.varianteForcada!=null ? f.varianteForcada : Math.random() < 0.7 ? 0 : 1 + Math.floor(Math.random()*2);      // (de costas quase sempre: o chute vem de frente)
    }
    const v = f.quedaVar||0;                       // 0 de costas, 1 de lado esq., 2 de lado dir.
    const cai = suave(k/0.16), levanta = suave((k-0.62)/0.38);
    const deitado = cai*(1-levanta);
    const lado = v===0 ? 0 : (v===1 ? 1 : -1);
    const w = k*dur*3.5 + f.fase;
    /* a queda e o levantar: deitado (rotRaiz −90° ou rolo ±90°) → de
       joelho (rotRaiz 0, y −7) → de pé */
    const meio = suave((k-0.62)/0.22), fim = suave((k-0.84)/0.16);
    p.rotRaiz = (v===0 ? -Math.PI/2 : -0.2)*cai*(1-meio);
    p.rolo = lado*(Math.PI/2)*cai*(1-meio);
    p.y = mistura(mistura(-16.5*cai + 2.2*Math.max(0, 1-k*8), -8.5, meio), 0, fim);
    p.olhaX = mistura(0.3, 0.45, meio)*(1-fim) + (v===0 ? 0.25*deitado : 0);
    p.olhaY = lado*0.3*deitado + 0.4*Math.sin(w)*deitado*(v===0?1:0.3);
    /* deitado: a mão na cabeça, os joelhos subindo aos poucos */
    const enc = deitado*(0.3 + 0.5*suave((k-0.2)/0.3));
    p.coxa = [mistura(-1.1*enc, -1.35, meio)*(1-fim), mistura(-0.7*enc, -0.5, meio)*(1-fim)];
    p.joelho = [mistura(1.3*enc, 1.6, meio)*(1-fim) + 0.15*(1-fim), mistura(0.9*enc, 1.4, meio)*(1-fim) + 0.1*(1-fim)];
    p.pe = [0.3*(1-fim), 0.3*(1-fim)];
    p.ombro = [mistura(-2.3*deitado, 0.9, meio)*(1-fim), mistura((v===0 ? 0.6 : -0.9)*deitado, -1.1, meio)*(1-fim)];
    p.cotovelo = [mistura(-2.3*deitado, -0.25, meio)*(1-fim), mistura(-1.2*deitado, -1.4, meio)*(1-fim)];
    p.ombroZ = [mistura(0.6*deitado, 0.5, meio)*(1-fim), mistura(0.5*deitado, 0.3, meio)*(1-fim)];
    p.maoZ = [0.5*deitado, 0.2*deitado];
    p.inclina = mistura(0.2*deitado, 0.6, meio)*(1-fim) + 0.05;
    p.gira = lado*0.25*deitado + 0.3*meio*(1-fim);
    p.tomba = lado*0.1*deitado;
    if(k < 0.16) p.y += 4.8*Math.sin(Math.PI*k/0.16);      // (os pés saem do chão: girando em pé, eles entravam nele)
    /* um tranco na hora que bate no chão */
    if(k < 0.2){ const b = Math.sin(Math.min(1, (k-0.16)/0.04)*Math.PI); if(k>0.16) p.y += 1.2*b; }
  }
  /* preso: sentado, mãos atrás das costas, cabeça baixa */
  /* SEGURANDO alguém: os dois braços à frente na gola dele, o corpo
     travado pra trás e o peso nas pernas; puxa e empurra no compasso */
  function segurarPose(p, f, t){
    const w = t*4.5 + f.fase, puxa = 0.5 + 0.5*Math.sin(w);
    p.ombro = [-1.35 + 0.15*puxa, -1.3 + 0.15*puxa]; p.ombroZ = [0.35, 0.35]; p.cotovelo = [-0.55 - 0.35*puxa, -0.5 - 0.35*puxa];
    p.maoZ = [0.3, 0.3]; p.punho = [1, 1];
    p.inclina = 0.15 + 0.12*puxa; p.gira = 0.08*Math.sin(w*0.7); p.olhaX = 0.2;
    p.coxa = [-0.5, 0.4]; p.joelho = [0.55, 0.4]; p.y = -2.4;
  }
  /* SEGURADO: se debate — as mãos nos braços de quem segura, o tronco
     torcendo, um pé arrastando */
  function seguradoPose(p, f, t){
    const w = t*5.5 + f.fase, s = Math.sin(w);
    p.ombro = [-1.1 + 0.2*s, -1.05 - 0.2*s]; p.ombroZ = [0.55, 0.5]; p.cotovelo = [-1.2 - 0.3*s, -1.25 + 0.3*s];
    p.maoZ = [0.4, 0.4]; p.punho = [1, 1];
    p.inclina = -0.12 + 0.08*s; p.gira = 0.35*s; p.tomba = 0.12*Math.sin(w*0.6);
    p.olhaX = -0.2; p.olhaY = 0.3*s;
    p.coxa = [-0.2 + 0.25*s, 0.2 - 0.25*s]; p.joelho = [0.5, 0.45]; p.y = -2.0;
  }
  /* CHAMAR: o braço no alto girando pra frente ("vem todo mundo"),
     o corpo virado meio pra trás, gritando — 1,3 s */
  function chamarPose(p, f, t, k){
    const w = t*9 + f.fase, sobe = suave(k/0.15), desce = suave((k-0.8)/0.2), r = sobe*(1-desce);
    const roda = 0.5 + 0.5*Math.sin(w);
    p.ombro[1] = mistura(-2.2, -3.0, roda)*r; p.ombroZ[1] = 0.45*r; p.cotovelo[1] = mistura(-1.1, -0.3, roda)*r; p.punho[1] = 0;
    p.ombro[0] = -0.4*r; p.ombroZ[0] = 0.5*r; p.cotovelo[0] = -0.9*r; p.punho[0] = 1;
    p.gira = -0.45*r; p.inclina = -0.1*r; p.olhaY = -0.5*r; p.olhaX = -0.3*r; p.peito = 1 + 0.05*r;
    p.coxa = [-0.35*r, 0.3*r]; p.joelho = [0.35*r, 0.3*r]; p.y = -1.0*r;
  }
  /* SOCORRER: agachado em cima do companheiro caído, os dois braços
     pra baixo puxando, e o corpo fazendo força pra trás no compasso */
  function socorrerPose(p, f, t){
    const w = t*3.2 + f.fase, puxa = 0.5 + 0.5*Math.sin(w);
    p.coxa = [-0.9, -0.5]; p.joelho = [1.2, 0.8]; p.pe = [0.2, 0.1]; p.y = -5.5 + 1.2*puxa;
    p.inclina = 0.7 - 0.25*puxa; p.olhaX = 0.15;
    p.ombro = [-1.15 + 0.3*puxa, -1.1 + 0.3*puxa]; p.ombroZ = [0.25, 0.25]; p.cotovelo = [-0.3 - 0.5*puxa, -0.3 - 0.5*puxa]; p.punho = [1, 1];
  }
  /* preso: sentado no chão mesmo, as nádegas encostadas (pedido do
     dono, 06/09/2026) — o quadril fica a 2 px do chão, o tronco cai
     pra frente. Mãos atrás das costas, cabeça baixa. Três jeitos: os
     joelhos pra cima e a testa quase neles; as pernas esticadas; uma
     perna dobrada e a outra esticada. */
  function sentar(p, f, t){
    const v = f.varianteForcada!=null ? f.varianteForcada : dado(f.sem+'sv', 3);
    p.y = -14.3;
    if(v===1){ p.coxa = [-1.5, -1.45]; p.joelho = [0.2, 0.25]; p.pe = [0.55, 0.5]; p.inclina = 0.34; }
    else if(v===2){ p.coxa = [-1.5, -1.25]; p.joelho = [0.2, 1.75]; p.pe = [0.55, 0.3]; p.inclina = 0.4; p.gira = 0.12; p.tomba = 0.06; }
    else { p.coxa = [-1.4, -1.3]; p.joelho = [1.85, 1.9]; p.pe = [0.35, 0.35]; p.inclina = 0.55; }
    p.ombro = [0.75, 0.75]; p.ombroZ = [0.35, 0.35]; p.cotovelo = [-1.6, -1.6]; p.maoZ = [0.6, 0.6];
    p.olhaX = 0.45 + 0.05*Math.sin(t*1.5+f.fase);
  }

  /* SENTADO NA CADEIRA (a reunião da diretoria, do jogo de feed,
     22/09/2026): a diretoria na roda. Diferente do preso, que senta no
     chão: o quadril na altura do assento, as coxas na horizontal, as
     canelas caindo, o tronco ereto. Três jeitos pela figura: as mãos nas
     coxas; os braços cruzados; inclinado com os cotovelos nos joelhos.
     Respira, e vira a cabeça pra quem fala. */
  const ASSENTO = 8.9;                 // canela + pé: a altura do quadril sentado
  function sentadoCadeira(p, f, t, d, J){
    const v = f.varianteForcada!=null ? f.varianteForcada : dado(f.sem+'sc', 3);
    const r = Math.sin(t*1.5 + f.fase);
    p.y = ASSENTO - 16.5;
    p.coxa = [-1.45, -1.42]; p.joelho = [1.5, 1.5]; p.pe = [0.05, 0.05];
    p.peito = 1 + 0.02*r;
    p.inclina = 0.06 + 0.01*r;
    p.tomba = 0.015*ruido(f, t, 0.5, 1.1);
    p.olhaY = 0.25*ruido(f, t, 0.25, 0.7);
    p.olhaX = 0.04*Math.sin(t*0.7 + f.fase);
    if(v===1){            // braços cruzados
      p.ombro = [0.95, 0.95]; p.ombroZ = [0.05, 0.05]; p.cotovelo = [-2.15, -2.15]; p.maoZ = [0.95, 0.95];
      p.inclina -= 0.04;
    } else if(v===2){     // pra frente, cotovelos nos joelhos
      p.inclina = 0.5 + 0.01*r; p.olhaX = -0.3;
      p.ombro = [1.05, 1.05]; p.ombroZ = [0.25, 0.25]; p.cotovelo = [-1.35, -1.35]; p.maoZ = [0.3, 0.3];
    } else {              // as mãos nas coxas
      p.ombro = [0.55, 0.55]; p.ombroZ = [0.15, 0.15]; p.cotovelo = [-0.75, -0.75]; p.maoZ = [0.2, 0.2];
    }
    if(d && J && J.falante && J.falante !== d) olharPara(p, f, d, J.falante, t);
  }

  /* OLHAR PRA QUEM FALA: a cabeça vira pro alvo, até uns 65° pra cada
     lado. Aqui o ângulo sai do MUNDO (o `pos` da cena), não do tabuleiro:
     num tabuleiro dobrado (o estádio) as duas réguas não batem. */
  const PESCOCO = 1.15;
  function olharPara(p, f, d, alvo, t){
    /* `pos` devolve sempre o mesmo objeto: guarda o primeiro antes de pedir o segundo */
    const qd = pos(d.x, d.y, d), x0 = qd.x, z0 = qd.z, qa = pos(alvo.x, alvo.y, alvo);
    let rel = Math.atan2(qa.x - x0, qa.z - z0) - f.yaw;
    while(rel > Math.PI) rel -= Math.PI*2;
    while(rel < -Math.PI) rel += Math.PI*2;
    p.olhaY = Math.max(-PESCOCO, Math.min(PESCOCO, rel)) + 0.03*ruido(f, t, 0.3, 0.9);
    p.olhaX = Math.min(p.olhaX, 0.05) + 0.02*Math.sin(t*0.9 + f.fase);
  }

  /* FALAR SENTADO: o diretor que traz a pauta. O tronco um pouco pra
     frente, a cabeça sobe, e as mãos explicam — ritmo de conversa, não
     de briga. */
  function falarSentado(p, f, t, d, J){
    sentadoCadeira(p, f, t, null, null);
    const w = t*2.6 + f.fase;
    const a = 0.5 + 0.5*Math.sin(w), b = 0.5 + 0.5*Math.sin(w*1.37 + 1.1);
    p.inclina = 0.16 + 0.03*Math.sin(w*0.5);
    p.olhaX = -0.12 + 0.05*Math.sin(w*0.8);
    p.olhaY = 0.12*Math.sin(w*0.33 + f.fase);
    p.gira = 0.06*Math.sin(w*0.45);
    p.ombro = [0.45 + 0.15*b, -0.55 - 0.45*a]; p.ombroZ = [0.25 + 0.2*b, 0.55 + 0.25*a];
    p.cotovelo = [-1.0 - 0.3*b, -1.65 + 0.55*a]; p.maoZ = [0.35, 0.3 + 0.4*a]; p.punho = [0.4, 0];
    /* e o presidente, se estiver na roda, é pra quem se fala (ou quem o
       disco diz: `olhaPara`) */
    if(d && J){ const pres = d.olhaPara || J.discos.find(x=>x.lider && x.vivo); if(pres && pres !== d) olharPara(p, f, d, pres, t); }
  }
  /* FALAR EM PÉ: o presidente com a palavra, de frente pra roda — o peso
     numa perna, uma mão na cintura, a outra abrindo pros diretores. */
  /* A FESTA: os dois braços no alto segurando o papel do mosaico ou o pano do bandeirão (festas_cena.js marca `d.festaPose`) */
  function erguerPose(p, f, t, tipo){
    parado(p, f, t);
    const w = t*3.4 + f.fase, b = tipo === 'bandeirao' ? Math.sin(w) : 0.25*Math.sin(w*0.6);
    p.ombro = [-2.95 + 0.12*b, -2.95 - 0.12*b]; p.cotovelo = [-0.12, -0.12];
    p.ombroZ = [0.16, 0.16]; p.maoZ = [0, 0]; p.punho = [0, 0]; p.pulso = [-0.3, -0.3];
    p.olhaX = -0.35; p.inclina = -0.05; p.y += tipo === 'bandeirao' ? 0.6*Math.max(0, b) : 0;
  }
  function falarEmPe(p, f, t){
    parado(p, f, t);
    const w = t*2.4 + f.fase;
    const a = 0.5 + 0.5*Math.sin(w), b = 0.5 + 0.5*Math.sin(w*0.61 + 2.0);
    p.inclina += 0.05; p.olhaX = -0.06 + 0.04*Math.sin(w*0.7); p.olhaY = 0.25*Math.sin(w*0.29 + f.fase);
    const C = MAO_NA_CINTURA;
    p.ombro = [C.ombro, -0.75 - 0.55*a]; p.ombroZ = [C.ombroZ, 0.45 + 0.3*b];
    p.cotovelo = [C.cotovelo, -1.35 + 0.5*a]; p.maoZ = [C.maoZ, 0.2 + 0.35*a]; p.punho = [0, 0];
  }

  /* QUEM CAIU FICA A 50% (pedido do dono, 06/09/2026): os materiais
     da figura viram cópias transparentes na primeira vez (o corpo de
     caixas compartilha um material por vértice entre todos; o GLB
     compartilha os que não são recoloridos) e a opacidade vai descendo
     com a queda. Opacidade 1 devolve o corpo sólido. */
  function esmaecer(c, opac){
    if(c.opac === opac) return;
    if(!c.matsProprios){
      c.matsProprios = [];
      const vistos = new Map();
      c.raiz.traverse(o=>{
        if(!o.isMesh || o === c.sombra) return;
        let m = vistos.get(o.material);
        if(!m){ m = copiaDoMaterial(o.material); m._propria = true; m._op = o.material.transparent && o.material.opacity < 1 && o.material.name !== 'junto' ? o.material.opacity : 1; vistos.set(o.material, m); c.matsProprios.push(m); }
        o.material = m;
      });
    }
    for(const m of c.matsProprios){
      m.opacity = opac * m._op;   /* (o escudo de choque é transparente sempre) */
      if(m.name !== 'junto' || !texRosto){ m.transparent = m.opacity < 1; continue; }
      const some = opac < 1;
      if(some !== !!(m.defines && m.defines.PONTILHADO !== undefined)){ m.defines = {...m.defines}; if(some) m.defines.PONTILHADO = ''; else delete m.defines.PONTILHADO; m.needsUpdate = true; }
    }
    c.opac = opac;
  }

  /* =======================================================
     A VELOCIDADE MEDIDA (o líder anda sem escrever vx)
     ======================================================= */
  function medirVelocidade(f, x, z, dt){
    if(f.px!==null && dt>0){
      const vx=(x-f.px)/dt, vz=(z-f.pz)/dt;
      const k=Math.min(1, dt*14);
      f.vx += (vx-f.vx)*k; f.vz += (vz-f.vz)*k;
      if(Math.hypot(vx,vz) > 400){ f.vx=0; f.vz=0; }
    }
    f.px=x; f.pz=z;
    return Math.hypot(f.vx, f.vz);
  }

  /* O CORPO QUE SOME E A ARGOLA QUE FICA (dono, 28/12/2026, no iPhone: "Boneco transparente do nada", o presidente com o nome e o anel e
     sem corpo). Não reproduziu aqui em 85 quedas dele, com passo de tempo zero, minúsculo e grande. Ficam as duas guardas:
       1. a pose parte sempre da anterior (`misturarPose`), então um número inválido uma vez apagaria o corpo pra sempre: aqui ela recomeça;
       2. a prova de vida (`provaDeVida`): a placa responde se o corpo do presidente pintou algum ponto. */
  function corpoValido(c, f){
    let s = 0; for(const k in f.pose){ const v = f.pose[k]; if(typeof v === 'number') s += v; else if(v && v.length) s += v[0] + v[1]; }
    const J = c.J, pb = J && J.pelvis && J.pelvis.b, tb = J && J.tronco && J.tronco.b;
    if(pb) s += pb.position.x + pb.position.y + pb.position.z + pb.quaternion.x + pb.quaternion.w; if(tb) s += tb.quaternion.x + tb.quaternion.w;
    return Number.isFinite(s + (f._mov ? f._mov.peso + (f._mov.ativo ? f._mov.ativo.t : 0) : 0) + f.vx + f.vz + f.yaw);
  }
  function refazerPose(c, f, d){
    if(!refazerPose.avisou){ refazerPose.avisou = true; console.warn('boneco com pose inválida, refeita: ' + JSON.stringify({lider:!!d.lider, derrubado:d.derrubado, ataque:d.ataque && d.ataque.tipo, impacto:f.impacto && f.impacto.tipo, mov:f._mov && f._mov.ativo && f._mov.ativo.id})); }
    const pb = c.J && c.J.pelvis && c.J.pelvis.b, p0 = f._mov && f._mov.rig && f._mov.rig.pelvisPos0; if(pb && p0) pb.position.copy(p0);
    f.pose = poseNeutra(); f._mov = null; f.vx = f.vz = 0; f.px = f.pz = null; f.impacto = f.ataque = f.provoca = f.queda = null; f.ciclo = 0;
    if(!Number.isFinite(f.yaw)){ f.yaw = 0; c.raiz.rotation.y = 0; }
    aplicarPose(c, f.pose, f.escala*escalaDeCima*0.86);
  }
  /* A PROVA DE VIDA: uma pergunta à placa por quadro (`ANY_SAMPLES_PASSED`, quase de graça), só no corpo do presidente. Vinte respostas
     seguidas de "não pintei nada" com ele dentro da tela e o boneco é refeito do zero, com a malha e o material mandados de novo pra placa.
     Atrás de um prédio a resposta também é não, e ele era refeito à toa, duas vezes a cada 20 s. Então, antes de refazer, uma pergunta a mais (`sonda`):
     o corpo desenhado sem olhar quem está na frente e sem pintar nada na tela. Se aí ele conta ponto, está só tapado. */
  const prova = {fg:null, q:null, gl:null, aberta:false, feita:false, nao:0, refeitas:0, espera:0, sonda:0, tapado:0, refeito:0, semResposta:0};      // (`sonda`: 1 pedida, 2 respondida)
  function sondar(junto, liga){ for(const m of [].concat(junto.material)){ m.depthFunc = liga ? THREE.AlwaysDepth : THREE.LessEqualDepth; m.colorWrite = m.depthWrite = !liga; } }
  function provaDeVida(fg, d){
    const c = fg.corpo, junto = c.junto; if(!junto) return;
    if(prova.fg !== fg){ prova.fg = fg; prova.nao = 0; prova.sonda = 0; }
    if(!junto._prova){
      junto._prova = true;
      junto.onBeforeRender = R => { const gl = R.getContext(); if(!gl.beginQuery || prova.feita || prova.aberta || prova.fg !== fg) return; if(prova.gl !== gl){ prova.gl = gl; prova.q = gl.createQuery(); } gl.beginQuery(gl.ANY_SAMPLES_PASSED, prova.q); prova.aberta = true; };
      junto.onAfterRender = R => { if(!prova.aberta) return; const gl = R.getContext(); gl.endQuery(gl.ANY_SAMPLES_PASSED); prova.aberta = false; prova.feita = true; if(prova.sonda === 1){ prova.sonda = 2; sondar(junto, false); } };
    }
    if(!prova.feita || !prova.gl || prova.gl.isContextLost()){ if(prova.gl && prova.gl.isContextLost()){ prova.gl = null; prova.feita = prova.aberta = false; } return; }
    /* (o contexto que caiu e voltou deixa a pergunta inválida: sem resposta há muito tempo, faz outra) */
    if(!prova.gl.getQueryParameter(prova.q, prova.gl.QUERY_RESULT_AVAILABLE)){ if(++prova.semResposta > 240){ prova.gl = null; prova.feita = false; prova.sonda = prova.semResposta = 0; } return; }
    prova.semResposta = 0;
    const pintou = !!prova.gl.getQueryParameter(prova.q, prova.gl.QUERY_RESULT); prova.feita = false;
    const sonda = prova.sonda === 2; if(sonda) prova.sonda = 0;
    if(pintou){ prova.nao = 0; if(sonda) prova.tapado++; else prova.refeitas = 0; return; }
    if(!camNivel || !d.vivo || c.opac < 1) { prova.nao = 0; return; }
    _pa.copy(c.raiz.position); _pa.y += 12; _pa.project(camNivel); if(Math.abs(_pa.x) > 0.9 || Math.abs(_pa.y) > 0.9 || _pa.z > 1){ prova.nao = 0; return; }
    if(++prova.nao < 20 || performance.now() < prova.espera) return;
    if(!sonda){ prova.sonda = 1; sondar(junto, true); return; }
    prova.refeito++;
    prova.nao = 0; prova.espera = performance.now() + (++prova.refeitas >= 2 ? 20000 : 1500); if(prova.refeitas >= 2) prova.refeitas = 0;
    console.warn('o corpo do presidente não pintou nenhum ponto: refeito (' + junto.geometry.attributes.position.count + ' pontos na malha, visível ' + junto.visible + ', opacidade ' + [].concat(junto.material)[0].opacity + ')');
    for(const g of new Set([junto.geometry, c.nivel && c.nivel.perto])) if(g) g.dispose();
    for(const m of [].concat(junto.material)) m.dispose();
    scene.remove(c.raiz); liberar(fg); figuras.delete(d); prova.fg = null;
  }

  /* =======================================================
     UMA FIGURA POR QUADRO: do sinal do combate à pose
     ======================================================= */
  const figuras = new Map();     // disco/PM → {corpo, f}
  function figuraDe(d, i, pm){
    let fg = figuras.get(d);
    if(fg) return fg;
    const f = pm ? fichaPM(d, i) : fichaDe(d, i);
    const corpo = modeloGLB ? construirCorpoGLB(f, pm) : construirCorpo(f, pm);
    f.pose = poseNeutra();
    /* A SOMBRA DE DISCO E A SOMBRA DE LUZ NÃO CONVIVEM.
       Na cena de cima não havia sol nenhum, então cada figura carregava
       um disco preto no chão — mais barato e, de cima, suficiente. O
       estádio tem sol e mapa de sombra: ali o disco vira uma mancha
       chapada no meio da sombra de verdade, e a sombra de verdade ainda
       mostra o degrau e a escada. */
    if(sombraDeLuz){
      if(corpo.sombra) corpo.sombra.visible = false;
      corpo.raiz.traverse(o=>{ if(o.isMesh && o !== corpo.sombra) o.castShadow = true; });
    }
    scene.add(corpo.raiz);
    fg = {corpo, f, pm, mudou:true};
    /* MOVIMENTO LEVE (pedido do dono, 09/09/2026): o esqueleto só recalcula
       e sobe as matrizes dos ossos pra placa quando o boneco mudou de pose
       ou de lugar neste quadro. Quem está parado na retaguarda, quieto,
       não custa nada. */
    const skel = corpo.junto && corpo.junto.skeleton;
    if(skel && !skel._leve){
      skel._leve = true;
      const orig = THREE.Skeleton.prototype.update;
      skel.update = function(){ if(!cfg.movimentoLeve || fg.mudou !== false) orig.call(this); };
    }
    figuras.set(d, fg);
    return fg;
  }
  function fichaPM(pm, i){
    if(pm._b3) return pm._b3;
    const s = 'pm|'+i;
    pm._b3 = {sem:s, fase:frac(s+'f')*6.28, yaw:frac(s+'y')*6.28,
      pele:PELE[dado(s+'p',PELE.length)], calca:'#4d525d', cabelo:'#111', tenis:'#111',
      bermuda:false, listras:0, tipoCabeca:'bone',
      camisa:'#8b94a5', faixa:'#747a86', escala:1.06, largo:1.08, corBone:'#8b93a5', varianteForcada:null,
      estilo: estiloDe(s, false),
      ladoSoco:1, ataque:null, pausa:0.3, combo:0, impacto:null, olhaTras:0, tGesto:0, gesto:0,
      sobrancelha:0.3, cabecaX:1, queixo:1.1, barriga:1, oculos:0, barba:frac(s+'bb')<0.3?2:0,
      queda:null, caiDeFrente:frac(s+'q')<0.5, cobre:true, px:null, pz:null, vx:0, vz:0, ciclo:0, pose:null};
    return pm._b3;
  }

  /* =======================================================
     A CAMADA DE REALISMO (dono, 12/11/2026)
     "Aprimore todos os movimentos dos bonecos pra ficar mais realista."
     Passa por cima de QUALQUER movimento de quem está de pé, depois
     que a pose do estado já foi escolhida:
     · o CORPO TEM PESO — arrancando ele se joga pra frente, freando ele
       senta pra trás, e na curva deita pro lado de dentro;
     · a CABEÇA ATRASA — numa virada rápida do tronco ela chega depois;
     · o CANSAÇO APARECE — abaixo de 45% da vida a guarda cai, o tronco
       dobra, a cabeça baixa e a respiração fica pesada;
     · o que o combate sente, o corpo mostra — o novato que HESITA abre
       as mãos e encolhe, quem está com RAIVA fecha e avança o tronco,
       quem respirou o GÁS tosse dobrado com a mão no rosto, e quem
       levou cassetete da ronda sai cobrindo a cabeça.
     ======================================================= */
  function realismo(p, f, d, J, dt, t){
    const lim = (v, a, b) => v < a ? a : v > b ? b : v;
    /* o peso: a aceleração ao longo do rumo e a taxa de giro */
    const vel = Math.hypot(f.vx || 0, f.vz || 0);
    const acel = dt > 0 ? (vel - (f.rVel == null ? vel : f.rVel))/dt : 0;
    f.rVel = vel;
    f.rAcel = (f.rAcel || 0) + (lim(acel*0.0011, -0.16, 0.2) - (f.rAcel || 0))*Math.min(1, dt*7);
    let dy = f.yaw - (f.rYaw == null ? f.yaw : f.rYaw);
    while(dy > Math.PI) dy -= Math.PI*2; while(dy < -Math.PI) dy += Math.PI*2;
    f.rYaw = f.yaw;
    const giro = dt > 0 ? lim(dy/dt, -6, 6) : 0;
    f.rGiro = (f.rGiro || 0) + (giro - (f.rGiro || 0))*Math.min(1, dt*8);
    if(!d.ataque && !f.golpe && !f.impacto){
      p.inclina += f.rAcel;
      p.tomba += lim(f.rGiro*0.022*Math.min(1, vel/40), -0.14, 0.14);
    }
    p.olhaY -= lim(f.rGiro*0.05, -0.3, 0.3);
    /* o cansaço */
    const vida = d.hpMax ? d.hp/d.hpMax : 1;
    const k = lim((0.45 - vida)/0.3, 0, 1);
    if(k > 0 && !d.ataque){
      const ar = Math.sin(t*(4.2 + 2.2*k) + f.fase);
      p.ombro[0] += 0.38*k; p.ombro[1] += 0.34*k; p.cotovelo[0] += 0.3*k; p.cotovelo[1] += 0.28*k;
      p.inclina += 0.13*k + 0.035*k*ar; p.olhaX += 0.16*k; p.y -= 0.5*k - 0.3*k*ar;
      p.joelho[0] += 0.1*k; p.joelho[1] += 0.1*k;
    }
    /* o que o combate sente */
    const agora = J.t;
    if(d.gas > agora && !d.ataque){
      const tosse = Math.max(0, Math.sin(t*9 + f.fase));
      p.ombro[0] = -1.55; p.cotovelo[0] = -2.45; p.ombroZ[0] = 0.25; p.punho[0] = 0;
      p.ombro[1] = -0.5; p.cotovelo[1] = -1.2; p.ombroZ[1] = 0.5;
      p.inclina += 0.34 + 0.16*tosse; p.olhaX += 0.4; p.y -= 0.8 + 0.5*tosse;
    } else if(d.dispersa > agora && !d.ataque){
      p.ombro = [-2.3, -2.2]; p.cotovelo = [-2.0, -2.1]; p.ombroZ = [0.5, 0.5]; p.punho = [0, 0];
      p.inclina += 0.3; p.olhaX += 0.35; p.y -= 1.2;
    } else if(d.hesita > agora && !d.ataque){
      p.ombro = [-1.25, -1.2]; p.cotovelo = [-1.95, -1.9]; p.ombroZ = [0.55, 0.6]; p.punho = [0, 0];
      p.inclina -= 0.1; p.olhaX -= 0.06; p.y -= 0.6; p.joelho[0] += 0.12; p.joelho[1] += 0.12;
      p.olhaY += 0.25*Math.sin(t*3.1 + f.fase);
    } else if(d.furia > agora){
      p.inclina += 0.09; p.olhaX += 0.1; p.y -= 0.4;
      if(!d.ataque){ p.ombro[0] -= 0.12; p.ombro[1] -= 0.12; p.ombroZ[0] += 0.12; p.ombroZ[1] += 0.12; }
    }
  }

  /* O CORPO TEM PESO (29/12/2026): o disco do combate arranca, para e é empurrado num quadro só; o corpo desenhado persegue ele com uma mola sem
     repique (uns 0,2 s), e é isso que dá os passos curtos de arrancar e parar e o passo atrás de quem apanha. Por cima, o avanço de quem
     bate (`f.av`: até a distância do braço) e o voo de quem cai (`f.voo`). Nada disto volta pro combate */
  const MOLA = 17;
  function corpoNoLugar(d, f, dt, solto){
    let v = f.vis;
    if(!v || solto || !cfg.gravado || Math.hypot(d.x - v.x, d.y - v.y) > 42){ v = f.vis = {x:d.x, y:d.y, vx:0, vy:0, X:d.x, Y:d.y}; f.av = null; f.voo = null; return v; }
    if(!(dt > 0)) return v;
    const e = Math.exp(-MOLA*dt), cx = v.x - d.x, cy = v.y - d.y, tx = (v.vx + MOLA*cx)*dt, ty = (v.vy + MOLA*cy)*dt;
    v.vx = (v.vx - MOLA*tx)*e; v.vy = (v.vy - MOLA*ty)*e; v.x = d.x + (cx + tx)*e; v.y = d.y + (cy + ty)*e;
    /* o avanço */
    const g = f.golpe, o = g && g.alvo; let ax = 0, ay = 0;
    if(g && o && o._b3 && g.tipo !== 'agarrar' && !d.segurando && (o.vivo || g.avisou)){
      const T = TEMPO[g.tipo], P = o._b3.vis || o, dx = (P.X ?? P.x) - v.x, dy = (P.Y ?? P.y) - v.y, q = Math.hypot(dx, dy) || 1, m = 13*(f.escala || 1), quer = Math.max(-0.4*m, Math.min(1.0*m, q - (g.tipo === 'chute' || g.tipo === 'chuteBaixo' ? 1.12 : 0.92)*m));
      if(g.t > T[0]*0.4 && g.t < T[0] + T[1] + T[2] + 0.06){ ax = dx/q*quer; ay = dy/q*quer; }
      else if(f.av && g.t < T[0]*0.4){ ax = f.av.x; ay = f.av.y; }
    }
    if(ax || ay || f.av){
      const A_ = f.av || (f.av = {x:0, y:0}), k = 1 - Math.exp(-dt*(ax || ay ? 17 : 4)); A_.x += (ax - A_.x)*k; A_.y += (ay - A_.y)*k;
      if(!ax && !ay && Math.abs(A_.x) + Math.abs(A_.y) < 0.05) f.av = null;
    }
    /* o voo */
    let ox = 0, oy = 0; const cai = !d.vivo && !d.preso && !d.longe && f.queda && !f.jazido, chao = d.derrubado > 0;
    if((cai || chao) && typeof (cai ? d.caiuRumo : f.rumoDaPancada) === 'number'){
      const rr = cai ? d.caiuRumo : f.rumoDaPancada;
      if(!f.voo){ const m = 13*(cai ? 1.25 : 0.7), Ar = A(); let L = m; if(Ar && Ar.livrePara) while(L > 2 && !Ar.livrePara(v.x + Math.sin(rr)*L, v.y + Math.cos(rr)*L, 5)) L *= 0.6; f.voo = {x:Math.sin(rr)*L, y:Math.cos(rr)*L, t:0, k:0}; }
      f.voo.t += dt; f.voo.k = 1 - Math.exp(-f.voo.t*5.2);
    } else if(f.voo){ f.voo.k *= Math.exp(-dt*4); if(f.voo.k < 0.01) f.voo = null; }
    if(f.voo){ ox = f.voo.x*f.voo.k; oy = f.voo.y*f.voo.k; }
    v.X = v.x + (f.av ? f.av.x : 0) + ox; v.Y = v.y + (f.av ? f.av.y : 0) + oy;
    return v;
  }

  function animarDisco(d, i, J, dt){
    const fg = figuraDe(d, i, false), f = fg.f, c = fg.corpo;
    const t = J.t, vis = corpoNoLugar(d, f, dt, d.sentado || d.naArquibancada || (!!d.jeito && !naPancadaria(d)) || !!J.reuniao);
    /* MOVIMENTO LEVE (pedido do dono, 09/09/2026): a gama de movimento
       da multidão encolhe. Quem não é o líder e não está no meio de
       nada — não caiu, não bate, não apanha, não corre — só tem a pose
       recalculada a cada três quadros (as vinte poses por segundo que
       o olho não separa das sessenta), sem balanço de repouso, sem
       provocação, sem torcida na retaguarda: para quieto. Nos quadros
       pulados só a posição do disco é copiada; se nem ela mudou, o
       esqueleto não sobe pra placa (ver figuraDe). O líder e quem está
       brigando continuam em sessenta, com tudo. */
    /* A MULTIDÃO VIVA (12/11/2026): de tempos em tempos cada um da
       multidão "acorda" por pouco mais de um segundo — respira, olha em
       volta, provoca, torce — em vez de ficar de estátua a briga inteira.
       Um sexto deles por vez, em rodízio: a conta de placa quase não muda. */
    const acorda = ((Math.floor(J.t/1.3) + i*5) % 6) === 0;
    const leve = cfg.movimentoLeve && !d.lider && !acorda;
    f._leve = leve; f._andando = false; f._corre = false; f._vel = 0;
    const agitado = !d.vivo || d._ensaio > J.t || d.derrubado > 0 || !!d.ataque || d.golpe > 0 || d.apanhou > 0 ||
      d.atordoado > 0 || !!d.arremesso || !!d.segurando || !!d.seguradoPor || d.esquivou > 0 ||
      d.tremor >= 4.5 || !!f.impacto || !!f.queda || !!d.fugindo || !!d.fugaBomba || (d.chamou > t - 1.3) ||
      (J.falante === d) || (!!d.comemorando && !!f.provoca);
    fg.mudou = true;
    if(leve && !agitado && ((quadroN + i) % 3)){
      /* o tempo do quadro pulado fica guardado: no quadro que conta, o
         passo, a velocidade e a pose andam com ele (sem isso o ciclo do
         passo da multidão andava a um terço e o pé patinava) */
      f.dtLeve = (f.dtLeve || 0) + dt;
      const moveu = f.bx == null || Math.abs(vis.X - f.bx) > 0.05 || Math.abs(vis.Y - f.bz) > 0.05 || (d.alt != null && Math.abs(d.alt - f.balt) > 0.05);
      if(moveu){ const q = pos(vis.X, vis.Y, d); c.raiz.position.set(q.x, q.y, q.z); f.bx = vis.X; f.bz = vis.Y; f.balt = d.alt; }
      else fg.mudou = false;
      c.raiz.visible = true;
      return;
    }
    if(f.dtLeve){ dt += f.dtLeve; f.dtLeve = 0; }
    /* o relógio do repouso: congelado pra multidão, vivo pro líder */
    const ti = leve ? f.fase * 10 : t;
    const p = poseNeutra();
    let rapidez = 10;                     // quão rápido a pose atual persegue a alvo

    /* (quem saiu correndo da briga — `d.longe`, combate.js — está fora dela, mas de pé: corre e para lá) */
    if(!d.vivo && !d.longe && !d.naArquibancada){
      if(d.preso){ sentar(p, f, t); f.queda = null; rapidez = 6; esmaecer(c, 1); }
      else {
        cair(p, f, dt, d); rapidez = 14;
        /* O CAÍDO FICA QUASE TRANSPARENTE (régua do dono, 06/09/2026):
           70% de transparência, ou seja, 30% de opacidade — nos dois
           lados. Some do bolo sem sumir da conta. */
        const piso = 0.3;
        let opac = Math.max(piso, 1 - (1-piso)*suave((f.queda.t-0.4)/0.5));
        /* e depois de CAIDO_FICA s no chão, esvanece até sumir */
        const C = TO.diaJogo.combate, FICA = (C && C.CAIDO_FICA) || 3.0, SOME = (C && C.CAIDO_SOME) || 1.5;
        const noChaoHa = t - (d.caiuEm != null ? d.caiuEm : t);
        if(noChaoHa > FICA) opac = Math.min(opac, piso * Math.max(0, 1 - (noChaoHa - FICA)/SOME));
        esmaecer(c, +opac.toFixed(2));
      }
      f.impacto = null; f.ataque = null; f.provoca = null; f.golpe = null;
    } else if(d.derrubado > 0){
      if(f.rumoDaPancada == null && d.caiuDe) f.rumoDaPancada = Math.atan2(d.x - d.caiuDe.x, d.y - d.caiuDe.y);
      derrubado(p, f, d, dt); rapidez = 18; f.golpe = null;
      f.impacto = null; f.ataque = null; f.provoca = null; f.queda = null;
      /* se apanhar aqui, cai de vez do jeito que está deitado */
      f.jazido = (f.quedaVar||0)===0 ? 1 : 2; f.jazidoLado = (f.quedaVar||0)===1 ? 1 : -1;
      esmaecer(c, 1);
    } else if(d.sentado){
      /* a roda da reunião: sentado na cadeira, olhando pro meio; com a
         palavra, gesticula; sem ela, escuta olhando pra quem fala */
      f.queda = null; f.jazido = 0; esmaecer(c, 1);
      const q0 = pos(d.x, d.y, d);
      f.px = q0.x; f.pz = q0.z; f.vx = 0; f.vz = 0;
      { const r = rumoDe(d); if(typeof r === 'number') f.yaw = girar(f.yaw, r, Math.min(1, dt*14)); }
      /* (`d.falando` e `d.olhaPara`: a conversa de dois, sem a roda — o
         recado na cadeira da frente e o presidente, no jogo 3D) */
      if(J.falante === d || d.falando){ falarSentado(p, f, t, d, J); rapidez = 9; }
      else {
        sentadoCadeira(p, f, ti, d, J); rapidez = 8;
        /* A SEDE COM VIDA (jogo 3D, 27/09/2026): sentado e fazendo alguma
           coisa — digita, bebe, mexe no celular, conversa —, as pernas da
           cadeira e as mãos do gesto */
        f.gestoForcado = d.gestoForcado; f.gestoParam = d.gestoParam;
        if(d.olhaPara) olharPara(p, f, d, d.olhaPara, t);
        else if(d.jeito && !J.falante) gestoDoJeito(p, f, tAnim, dt, d.jeito, false);
      }
      f.impacto = null; f.ataque = null; f.provoca = null;
    } else {
      f.queda = null; f.jazido = 0; f.rumoDaPancada = null;
      esmaecer(c, 1);
      const q0 = pos(vis.x, vis.y, d);
      const vel = medirVelocidade(f, q0.x, q0.z, dt);
      const corre = !!(d.fugindo || d._cacando || d.fugaBomba);
      const golpeia = relogioDoGolpe(f, d, dt);
      const emBriga = d.golpe > 0 || d.apanhou > 0 || d.hostil > 0;
      /* (o papel na arquibancada viva: o puxador de costas pro jogo, o resto de frente pro campo — parado e fora da briga) */
      const rumo = (d.rumoPapel != null && !emBriga && !corre && vel < 4) ? d.rumoPapel : rumoDe(d);
      if(typeof rumo === 'number') f.yaw = girar(f.yaw, rumo, 1 - Math.exp(-dt*(emBriga ? 14 : 9)));
      else if(vel > 4) f.yaw = girar(f.yaw, Math.atan2(f.vx, f.vz), Math.min(1, dt*10));
      if(d.arremesso && d.arremesso.t > 0.4){
        const pr = J.projeteis.find(q=>!q.morto && q.t < 0.2 && Math.hypot(q.x-d.x, q.y-d.y) < 60);
        if(pr) f.yaw = girar(f.yaw, rumoDoTabuleiro(pr.vx, pr.vy), Math.min(1, dt*18));
      }

      /* pedra ou bomba: o combate sobe `tremor` de uma vez; vira um impacto */
      if(d.tremor >= 4.5 && !f.impacto && d.golpe <= 0)
        f.impacto = {t:0, dur:0.4, forca:1.1, lado: Math.sin(f.fase)>0?1:-1, tipo:'pedra'};

      const andando = !golpeia && !f.impacto && passo(p, f, vel / (d.passada || 1), dt, corre, emBriga ? 20 : 6);
      /* (o que o movimento gravado lê: `cfg.gravado`, mais abaixo) */
      f._andando = andando; f._corre = corre; f._vel = vel;
      /* (na luta, o passo é o de briga: escrito aqui, sem o andar gravado) */
      const naLuta = !corre && !golpeia && !f.impacto && vel >= 9 && J.t - (d.passoDeLuta ?? -99) < 0.2;
      f._naLuta = naLuta;
      /* o jeito do dia de jogo (a festa na sede, o bonde, a fila): no relógio de verdade, mesmo na multidão leve */
      const jeito = d.jeito;
      if(!andando) parado(p, f, jeito ? tAnim : ti);
      /* (`d.gestoForcado`: a vitrine e o teste pedindo um gesto certo; e o
         que o dia de jogo manda num gesto: o ritmo da torcida, o mastro) */
      f.gestoForcado = d.gestoForcado; f.gestoParam = d.gestoParam;
      if(jeito && !emBriga && !corre) gestoDoJeito(p, f, tAnim, dt, jeito, andando);
      if(corre && d.fugindo) fugir(p, f, t, dt);
      if(d.fugaBomba) cobrir(p);

      /* a provocação: inimigo a 24–90 px, sem golpe, sem defesa, parado */
      /* GANHOU, PROVOCA (pedido do dono, 06/10/2026): sem rival de pé, o
         lado que sobrou fica parado provocando — não precisa de inimigo
         perto, e provoca quase sem pausa, um gesto atrás do outro */
      const comemora = !!d.comemorando && !andando && !d.ataque && d.atordoado<=0;
      const podeProvocar = (!leve || comemora) && !andando && !d.ataque && d.defendendo<=0 && d.atordoado<=0 && !d.arremesso &&
        (comemora || (d.inimigoPerto > 24 && d.inimigoPerto < 90 && (d.hostil > 0 || d.linha==='frente')));
      if(f.provoca){
        f.provoca.t += dt;
        if(f.provoca.t >= f.provoca.dur || d.ataque || d.defendendo>0 || d.atordoado>0 || andando) f.provoca = null;
      } else if(podeProvocar){
        f.tProvoca = (f.tProvoca||0) - dt;
        if(f.tProvoca <= 0){
          f.tProvoca = comemora ? 0.15 + Math.random()*0.6 : 1.5 + Math.random()*3;
          if(comemora || Math.random() < f.estilo.provocador*0.6)
            f.provoca = {t:0, dur:1.4 + Math.random()*1.2,
              tipo: f.varianteForcada!=null ? f.varianteForcada
                  : Math.random() < 0.72 ? (Math.random()<0.5 ? f.estilo.provocaFav : Math.floor(Math.random()*3))
                  : 3 + Math.floor(Math.random()*5)};
        }
      }

      if(d.atordoado > 0){ cambalear(p, f, t); rapidez = 7; f.ataque = null; }
      else if(d.arremesso){ arremessar(p, f, d.arremesso); rapidez = 26; f.ataque = null; }
      else if(golpeia){ lutar(p, f, d, dt, t); rapidez = 34; }
      else if(f.impacto && !d.segurando && !d.seguradoPor){ guarda(p, f, ti); rapidez = 30; f.ataque = null; f.provoca = null; }
      else if((d.puxando || (!andando && !d.fugindo)) && poseDaPeca(p, f, d, t)){ rapidez = 14; f.ataque = null; f.provoca = null; }
      else if(d.segurando){ segurarPose(p, f, t); rapidez = 14; f.ataque = null; f.provoca = null; }
      else if(d.seguradoPor){ seguradoPose(p, f, t); rapidez = 14; f.ataque = null; f.provoca = null; }
      else if(d.chamou > t - 1.3){ chamarPose(p, f, t, (t - d.chamou)/1.3); rapidez = 16; f.ataque = null; f.provoca = null; }
      /* a reunião: o presidente com a palavra explica; sem ela, escuta
         de frente pra quem fala (o corpo fica; a cabeça vira) */
      else if(J.reuniao && !andando && J.falante === d){ falarEmPe(p, f, t); rapidez = 9; f.ataque = null; f.provoca = null; }
      else if(J.reuniao && !andando && J.falante){ olharPara(p, f, d, J.falante, t); rapidez = 8; f.ataque = null; f.provoca = null; }
      else if(d.defendendo > 0 && !andando){ bloquear(p, f, ti); rapidez = 20; f.ataque = null; }
      else if(d.socorrendo && d.socorrendo.noChao && !andando){ socorrerPose(p, f, t); rapidez = 12; f.ataque = null; f.provoca = null; }
      else if(d.tirando && !andando){ socorrerPose(p, f, t); rapidez = 12; f.ataque = null; f.provoca = null; }
      else if(f.provoca){ provocar(p, f, t, dt); rapidez = 10; f.ataque = null; }
      else if(d.apanhou > 0 && !andando){ guarda(p, f, t); rapidez = 16; f.ataque = null; }
      else if(naLuta){ passoDeBriga(p, f, vel, dt, t); rapidez = 16; f.ataque = null; }
      else if(d.hostil > 0 && !andando && !corre){ guarda(p, f, ti); rapidez = 12; f.ataque = null; }
      else if(!andando && d.festaPose){ erguerPose(p, f, t, d.festaPose); rapidez = 7; f.ataque = null; f.provoca = null; }
      else if(!andando && d.linha==='retaguarda' && !J.paz && !leve){ torcer(p, f, t, dt); rapidez = 9; f.ataque = null; }
      else { f.ataque = null; rapidez = andando ? 14 : jeito ? 8 : 5; }
      if(d.esquivou > 0) esquivar(p, f, d);
      else flinch(p, f, d, dt);
      realismo(p, f, d, J, dt, t);
    }

    misturarPose(f.pose, p, Math.min(1, dt*rapidez));
    /* sem deslocamento aleatório: o disco fica onde o combate o pôs.
       A pancada aparece no corpo (`flinch`), não no chão. */
    const qd = pos(vis.X, vis.Y, d);
    c.raiz.position.set(qd.x, qd.y, qd.z);
    f.bx = vis.X; f.bz = vis.Y; f.balt = d.alt;
    c.raiz.rotation.y = f.yaw;
    aplicarPose(c, f.pose, f.escala*escalaDeCima*0.86);
    /* o movimento gravado por cima da pose escrita (movimentos3d.js; por
       enquanto só a página de teste cenario3d/movimentos.html, 21/12/2026) */
    if(d.poseGravada && c.glb) d.poseGravada(c, dt);
    /* O MOVIMENTO GRAVADO NO JOGO (a briga em 3D, briga3d.js, 21/12/2026):
       quem monta liga `cfg.gravado(c, f, d, J, dt)` — o motor de
       movimentos3d.js escolhe o clipe pelo estado do disco e mistura com
       a pose escrita (o que não tem gravação segue com ela) */
    if(cfg.gravado && c.glb){ try{ cfg.gravado(c, f, d, J, dt); }catch(err){ cfg.gravado = null; console.error('movimento gravado desligado:', err); } }
    if(f.golpe) mirarOGolpe(c, f, d);
    bracosDaPeca(c, f, d, t);
    adereco(c, d, f, dt);
    if(c.glb && !corpoValido(c, f)) refazerPose(c, f, d);
    const chao = (!d.vivo && !d.longe && !d.naArquibancada) || d.derrubado > 0;
    c.sombra.scale.set(8.5*(chao?1.6:1), 6.5*(chao?1.3:1), 1);
    c.raiz.visible = true;
  }

  function animarPM(pm, i, J, dt){
    const fg = figuraDe(pm, i, true), f = fg.f, c = fg.corpo;
    const p = poseNeutra();
    let rapidez = 10;
    if(!pm.vivo){ cair(p, f, dt); rapidez = 14; esmaecer(c, +Math.max(0.5, 1 - 0.5*suave((f.queda.t-0.4)/0.5)).toFixed(2)); }
    else {
      f.queda = null; esmaecer(c, 1);
      const qp = pos(pm.x, pm.y, pm);
      const vel = medirVelocidade(f, qp.x, qp.z, dt);
      if(vel > 4) f.yaw = girar(f.yaw, Math.atan2(f.vx, f.vz), Math.min(1, dt*8));
      /* parado, vira pra onde o disco manda (o PM do cordão do dia de jogo, de frente pra torcida) */
      else if(typeof pm.rumo === 'number') f.yaw = girar(f.yaw, pm.mundo ? pm.rumo : rumoDoTabuleiro(Math.sin(pm.rumo), Math.cos(pm.rumo)), Math.min(1, dt*6));
      const andando = passo(p, f, vel / (pm.passada || 1), dt, false, 6);
      /* (o relógio de verdade: o do dia de jogo corre acelerado, e o PM parado respirava a 30×) */
      if(!andando) parado(p, f, tAnim);
      /* cassetete na mão: braço direito meio dobrado */
      p.ombro[1] = Math.min(p.ombro[1], -0.5); p.cotovelo[1] = -1.6;
      if(pm.carga){ p.escudo = true; p.ombro[0] = -1.2; p.cotovelo[0] = -1.4; p.ombroZ[0] = 0.1; p.inclina += 0.14; }
      /* o escudo em pé, na frente do corpo (o cordão de isolamento) */
      else if(pm.escudo){ p.escudo = true; p.ombro[0] = -0.9; p.cotovelo[0] = -1.2; p.ombroZ[0] = 0.12; }
      /* manda dispersar: o braço do escudo sobe, a palma aberta (degrau 1) */
      if(!pm.carga && J.pmFase === 1 && pm.cooldown <= 0){ p.ombro[0] = -2.5 + 0.12*Math.sin(J.t*5 + f.fase); p.cotovelo[0] = -0.4; p.ombroZ[0] = 0.3; p.punho[0] = 0; }
      /* algemando quem ficou no chão: agachado em cima dele */
      if(pm.algema && pm.algema.t > 0){ socorrerPose(p, f, J.t); p.escudo = false; rapidez = 12; }
      if(pm.arremesso){ p.escudo = false; arremessar(p, f, pm.arremesso); rapidez = 26; }
      else if(pm.golpe > 0){
        const k = 1 - pm.golpe/0.3, desce = suave(k/0.6);
        p.ombro[1] = mistura(-2.8, -0.9, desce); p.cotovelo[1] = mistura(-0.9, -0.3, desce); p.ombroZ[1] = 0.25;
        p.inclina = mistura(-0.1, 0.32, desce); p.gira = mistura(0.35, -0.2, desce);
        p.coxa = [0.3, -0.3]; p.joelho = [0.3, 0.35]; p.y = -1; rapidez = 28;
      } else if(pm.cooldown > 1.2 && !pm.carga){ p.ombro[1] = -0.7; p.cotovelo[1] = -1.9; }
    }
    misturarPose(f.pose, p, Math.min(1, dt*rapidez));
    if(cfg.album){ const k = (chaveDoPM(pm, f, J) || '').replace(/^a\d/, 'a'); f._tPM = k === f._kPM ? (f._tPM || 0) + dt : 0; f._kPM = k; }
    const qm = pos(pm.x, pm.y, pm);
    c.raiz.position.set(qm.x, qm.y, qm.z); c.raiz.rotation.y = f.yaw;
    aplicarPose(c, f.pose, f.escala*escalaDeCima*0.86);
    c.raiz.visible = true;
  }

  /* =======================================================
     PEDRA, BOMBA, EXPLOSÃO, FUMAÇA
     ======================================================= */
  const projMeshes = new Map();   // projétil → {grupo, ...}
  const particulas = [];
  function soltar(x, y, z, o){
    const g = G();
    const m = new THREE.Mesh(o.plano ? g.disco : g.esfera,
      new THREE.MeshBasicMaterial({color:new THREE.Color(o.cor||'#888'), transparent:true, opacity:o.alfa||0.8, depthWrite:false}));
    if(o.plano){ m.rotation.x = -Math.PI/2; }
    m.position.set(x, y, z); scene.add(m);
    particulas.push({m, vx:o.vx||0, vy:o.vy||0, vz:o.vz||0, vida:o.dur, dur:o.dur, tam:o.tam||2, cresce:o.cresce||0, grav:o.grav||0, alfa:o.alfa||0.8});
  }
  function fumo(x, y, z, forte){
    soltar(x, y, z, {vy:9+Math.random()*6, vx:(Math.random()-0.5)*8, vz:(Math.random()-0.5)*8, dur:0.5+Math.random()*0.4*(forte?2:1),
      tam:forte?4:2.2, cresce:forte?14:8, cor:forte?'#6a6a6a':'#8a8a8a', alfa:0.55});
  }
  /* (x, z) no mundo e `y0`, o chão ali: quem desenha a cena num canto
     da cidade (o jogo 3D) leva o tabuleiro pro lugar dele com o `pos` */
  function explodir(x, z, y0 = 0){
    /* clarão, anel no chão, estilhaços e fumaça */
    soltar(x, y0+6, z, {dur:0.22, tam:14, cresce:70, cor:'#ffd35a', alfa:0.9});
    soltar(x, y0+4, z, {dur:0.35, tam:8, cresce:40, cor:'#ff7a2a', alfa:0.7});
    for(let i=0;i<14;i++){
      const a = Math.random()*6.28, v = 60+Math.random()*120;
      soltar(x, y0+5, z, {vx:Math.cos(a)*v, vz:Math.sin(a)*v, vy:40+Math.random()*80, grav:220, dur:0.5+Math.random()*0.4, tam:1.2, cor:'#3a2a1a', alfa:0.9});
    }
    for(let i=0;i<10;i++) fumo(x+(Math.random()-0.5)*20, y0+6, z+(Math.random()-0.5)*20, true);
  }
  function poeira(x, z, y0 = 0){
    for(let i=0;i<5;i++) soltar(x+(Math.random()-0.5)*8, y0+1.5, z+(Math.random()-0.5)*8, {vy:6, dur:0.4, tam:1.8, cresce:6, cor:'#b9a98c', alfa:0.6});
  }
  function atualizarParticulas(dt){
    for(let i=particulas.length-1;i>=0;i--){
      const q = particulas[i];
      q.vida -= dt;
      if(q.vida <= 0){ scene.remove(q.m); q.m.material.dispose(); particulas.splice(i,1); continue; }
      q.vy -= q.grav*dt;
      q.m.position.x += q.vx*dt; q.m.position.y += q.vy*dt; q.m.position.z += q.vz*dt;
      if(q.m.position.y < 0.5 && q.grav){ q.m.position.y = 0.5; q.vy = -q.vy*0.3; q.vx *= 0.6; q.vz *= 0.6; }
      const k = q.vida/q.dur;
      const tam = q.tam + q.cresce*(1-k);
      q.m.scale.setScalar(tam);
      q.m.material.opacity = q.alfa*k;
    }
  }
  function projeteis(J){
    const g = G();
    const agora = new Set();
    const raioBomba = (TO.diaJogo.combate && TO.diaJogo.combate.RAIO_BOMBA) || 92;
    for(const p of J.projeteis){
      agora.add(p);
      let v = projMeshes.get(p);
      if(!v){
        const grupo = new THREE.Group();
        let corpo;
        if(p.tipo==='pedra'){ corpo = new THREE.Mesh(g.pedra, mat('#8d8880')); corpo.scale.setScalar(3.4); }
        else {
          corpo = new THREE.Mesh(g.esfera, mat('#3a2a26')); corpo.scale.setScalar(4.6);
          const pavio = new THREE.Mesh(g.cil, mat('#d8c8a0')); pavio.scale.set(0.6, 3.5, 0.6); pavio.position.set(1.5, 5.2, 0); pavio.rotation.z = -0.5; grupo.add(pavio);
          const faisca = new THREE.Mesh(g.esfera, new THREE.MeshBasicMaterial({color:'#ffd35a'})); faisca.scale.setScalar(1.4); faisca.position.set(2.4, 6.6, 0); grupo.add(faisca);
          const rotulo = new THREE.Mesh(g.caixa, mat('#c8562f')); rotulo.scale.set(9.4, 2.2, 1.2); rotulo.position.set(0, 0, 4.2); grupo.add(rotulo);
          v = {faisca};
          const zona = new THREE.Mesh(g.anel, new THREE.MeshBasicMaterial({color:'#e25028', transparent:true, opacity:0.4, depthWrite:false, side:THREE.DoubleSide}));
          zona.rotation.x = -Math.PI/2; zona.scale.setScalar(raioBomba); zona.visible = false; scene.add(zona);
          /* o círculo do meio, onde ela machuca mais (acompanha o de fora) */
          const miolo = new THREE.Mesh(g.anel, zona.material); miolo.scale.setScalar(((TO.diaJogo.combate && TO.diaJogo.combate.MIOLO_BOMBA) || 46)/raioBomba); zona.add(miolo);
          v.zona = zona;
        }
        grupo.add(corpo);
        const sombra = new THREE.Mesh(g.disco, mat(PRETO, {transparent:true, opacity:0.28, depthWrite:false}));
        sombra.rotation.x = -Math.PI/2; sombra.position.y = 0.4; sombra.scale.set(5, 3.6, 1); scene.add(sombra);
        scene.add(grupo);
        v = Object.assign(v||{}, {grupo, corpo, sombra, tipo:p.tipo, ultimoFumo:0, explodiu:false, x:p.x, y:p.y, t:0});
        projMeshes.set(p, v);
      }
      v.x = p.x; v.y = p.y; v.t = p.t;
      const qs = pos(p.x, p.y);
      v.sombra.position.set(qs.x, qs.y + 0.4, qs.z);
      if(p.noChao){
        const k = 1 - (p.explodeEm - p.t)/(p.pavio||1);
        v.grupo.position.set(qs.x, qs.y + 4.6, qs.z); v.grupo.rotation.set(0, 0, 0);
        v.faisca.visible = Math.sin(p.t*(30+k*70)) > 0;
        v.zona.visible = true; v.zona.position.set(qs.x, qs.y + 0.6, qs.z); v.zona.scale.setScalar(raioBomba * escalaDoTabuleiro());
        v.zona.material.opacity = 0.25 + 0.45*k;
        if(p.t - v.ultimoFumo > 0.07){ v.ultimoFumo = p.t; fumo(qs.x+2.4, qs.y+8, qs.z, false); }
        continue;
      }
      if(!p.morto){
        const alt = Math.sin((p.t/p.dur)*Math.PI)*36 + 8;
        v.grupo.position.set(qs.x, qs.y + alt, qs.z);
        v.grupo.rotation.set(p.t*7, p.t*9, 0);
        if(p.tipo==='bomba' && p.t - v.ultimoFumo > 0.05){ v.ultimoFumo = p.t; fumo(qs.x, qs.y+alt, qs.z, false); }
        continue;
      }
      /* morto: explodiu (bomba) — a cena some com ele quando `explosao` passa */
      v.grupo.visible = false; v.sombra.visible = false;
      if(v.zona) v.zona.visible = false;
      if(p.explosao!==undefined && !v.explodiu){ v.explodiu = true; explodir(qs.x, qs.z, qs.y); }
    }
    for(const [p,v] of projMeshes) if(!agora.has(p)){
      projMeshes.delete(p);
      scene.remove(v.grupo); scene.remove(v.sombra); if(v.zona) scene.remove(v.zona);
      if(v.tipo==='pedra' && v.t > 0.07){ const q = pos(v.x, v.y); poeira(q.x, q.z, q.y); }
    }
  }

  /* =======================================================
     AS GRADES DE FERRO
     ======================================================= */
  /* A GRADE DE CONTENÇÃO DE FERRO (dono, 14/11/2026: "coloque a grade nova
     em vez dessa antiga"; e, vendo a tela de arame que entrou primeiro:
     "não é essa grade não, eu tinha feito uma grade mais detalhista, é a
     que rodava no jogo 3d também"). É o modelo que o dono fez pro cordão
     da PM do jogo 3D (dia_de_jogo.js `geoGrade`, desenhado na briga por
     arredores3d.js `gradesDoCordao`) e que saiu junto com a cidade 3D: o
     módulo de 2 m × 1,1 m, com os dois montantes, o tubo de cima, a
     travessa de baixo, as onze barras verticais e os dois pés
     atravessados. Um módulo de 2 m (ou perto disso) por pedaço do módulo
     do combate. Os tubos saem mais grossos que no modelo de perto (lá a
     câmera ficava a poucos metros; aqui a cena inteira cabe na tela e um
     tubo de 4 cm sumia). A que apanha balança e entorta; a que cai fica
     deitada pra um dos lados. */
  const UM_M = 10;
  let geoGrade = null;
  function modeloDaGrade(){
    if(geoGrade) return geoGrade;
    const partes = [];
    const caixa = (x0, x1, y0, y1, z0, z1) => { const g = new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0); g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); partes.push(g); };
    const w = 1.0, h = 1.1, T = 0.11, B = 0.045;      // T: o tubo da moldura; B: a barra
    caixa(-w, -w + T, 0.08, h, -T/2, T/2); caixa(w - T, w, 0.08, h, -T/2, T/2);                  // os montantes
    caixa(-w, w, h - T, h, -T/2, T/2); caixa(-w, w, 0.22, 0.22 + T * 0.8, -T/2, T/2);            // o tubo de cima e a travessa
    for(let k = 1; k < 12; k++){ const x = -w + k * 2 * w / 12; caixa(x - B/2, x + B/2, 0.26, h - T, -B/2, B/2); }   // as barras
    for(const x of [-w + 0.12, w - 0.12]) caixa(x - 0.05, x + 0.05, 0, 0.08, -0.32, 0.32);       // os pés
    let n = 0; for(const g of partes) n += g.attributes.position.count;
    const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), idx = [];
    let o = 0;
    for(const g of partes){
      pos.set(g.attributes.position.array, o * 3); nor.set(g.attributes.normal.array, o * 3);
      for(let k = 0; k < g.index.count; k++) idx.push(g.index.getX(k) + o);
      o += g.attributes.position.count; g.dispose();
    }
    geoGrade = new THREE.BufferGeometry();
    geoGrade.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geoGrade.setAttribute('normal', new THREE.BufferAttribute(nor, 3)); geoGrade.setIndex(idx);
    geoGrade.scale(UM_M, UM_M, UM_M);
    return geoGrade;
  }
  const matGrade = () => matGrade.m || (matGrade.m = remendar(new THREE.MeshLambertMaterial({color: '#9aa3a8'})));
  const gradeMeshes = new Map();
  function montarGrade(m){
    const L = Math.max(4, m.meia * 2), n = Math.max(1, Math.round(L / (2.05 * UM_M)));
    const grupo = new THREE.Group();          // gira no chão (o rumo da grade: o comprimento é o z, como a caixa antiga)
    const pivo = new THREE.Group();           // balança e deita em volta do pé
    grupo.add(pivo);
    for(let k = 0; k < n; k++){
      const mesh = new THREE.Mesh(modeloDaGrade(), matGrade());
      mesh.rotation.y = Math.PI / 2;                       // o comprimento do modelo (x) vai pro z do grupo
      mesh.scale.set(Math.max(0.2, (L / n) / (2 * UM_M)), 1, 1);
      mesh.position.z = -L/2 + L * (k + 0.5) / n;
      pivo.add(mesh);
    }
    scene.add(grupo);
    return {grupo, pivo, L, n, cai: 0, lado: (m.x * 7 + m.y * 3) % 2 < 1 ? 1 : -1};
  }
  /* A GRADE NA ARQUIBANCADA (29/12/2026, dono: "tem disciplinadores voadores também"): o módulo tomava a altura de um ponto só, e na
     ladeira do degrau a outra ponta ficava no ar. Cada pedaço agora apoia as duas pontas: acompanha a descida, com as barras em pé.
     Onde o chão dá um salto (o muro, o vão entre dois lances) ele se parte em menores; o que nem assim apoia não aparece.
     `chao(x, y)` devolve a altura, ou null quando ali não tem chão. */
  function apoiarGrade(v, m, chao){
    for(const q of [...v.pivo.children]) v.pivo.remove(q);
    const h = z => chao(m.x + m.ux * z, m.y + m.uy * z), base = h(0) ?? h(-v.L * .3) ?? h(v.L * .3) ?? 0, incl = new THREE.Matrix4(), M = new THREE.Matrix4();
    const por = (a, b, nivel) => {
      const c = b - a, ha = h(a + c * .06), hb = h(b - c * .06), hm = h((a + b) / 2);
      if(ha == null || hb == null || hm == null || Math.abs(hb - ha) > c * 1.05 + 2 || Math.abs(hm - (ha + hb) / 2) > 3){
        if(nivel < 2){ por(a, (a + b) / 2, nivel + 1); por((a + b) / 2, b, nivel + 1); }
        return;
      }
      const mesh = new THREE.Mesh(modeloDaGrade(), matGrade()), k = (hb - ha) / (c * .88);
      M.makeRotationY(Math.PI / 2).scale(new THREE.Vector3(c / (2 * UM_M), 1, 1));
      incl.set(1,0,0,0, 0,1,k,(ha + hb) / 2 - base, 0,0,1,(a + b) / 2, 0,0,0,1);
      mesh.matrixAutoUpdate = false; mesh.matrix.multiplyMatrices(incl, M); v.pivo.add(mesh);
    };
    for(let k = 0; k < v.n; k++) por(-v.L / 2 + v.L * k / v.n, -v.L / 2 + v.L * (k + 1) / v.n, 0);
    v.base = base; v.chao = chao;
  }
  function gradesDeFerro(mods){
    const chao = (cfg.chaoDaGrade && cfg.chaoDaGrade()) || null;
    const agora = new Set();
    for(const m of mods || []){
      if(m.porta) continue;                   // (a porta de sala da sede tem a folha dela, sede3d_cena.js)
      agora.add(m);
      let v = gradeMeshes.get(m);
      if(!v){ v = montarGrade(m); gradeMeshes.set(m, v); }
      const qg = pos(m.x, m.y);
      if(chao && v.chao !== chao) apoiarGrade(v, m, chao);
      v.grupo.position.set(qg.x, chao ? v.base : qg.y, qg.z);
      v.grupo.rotation.y = Math.atan2(m.ux, m.uy);
      if(m.tipo === 'fila'){ v.pivo.rotation.z = 0; continue; }
      /* caída: deita pra um dos lados; de pé, balança com a pancada e entorta com o que já apanhou */
      if(m.hp <= 0) v.cai = Math.min(1, v.cai + 0.06); else v.cai = Math.max(0, v.cai - 0.1);
      const p = m.hpMax ? Math.max(0, Math.min(1, m.hp / m.hpMax)) : 1;
      const tremor = (m.tremor || 0) > 0 ? Math.sin(performance.now() / 28 + m.x) * 0.08 * Math.min(1, m.tremor / 3) : 0;
      v.pivo.rotation.z = v.lado * Math.max(v.cai * (Math.PI / 2 - 0.1), (1 - p) * 0.35) + tremor;
    }
    for(const [m,v] of gradeMeshes) if(!agora.has(m)){ gradeMeshes.delete(m); scene.remove(v.grupo); }
  }

  /* =======================================================
     A CÂMERA DE CIMA, casada com o 2D
     ======================================================= */
  /* O QUE A CÂMERA VÊ, em coordenadas da cena (x, e z = y do disco).
     Serve pro corte de quem está fora da tela (ver atualizarCena). */
  const vista = {x0:-Infinity, x1:Infinity, z0:-Infinity, z1:Infinity};
  function ajustarCamera(e, cw, ch){
    const x0 = -e.ox/e.s, x1 = (cw-e.ox)/e.s;
    const z0 = -e.oy/e.s, z1 = (ch-e.oy)/e.s;
    vista.x0 = x0; vista.x1 = x1; vista.z0 = z0; vista.z1 = z1;
    cam.left = x0; cam.right = x1; cam.top = -z0; cam.bottom = -z1;
    cam.near = 1; cam.far = ALTURA_CAM*2;
    cam.updateProjectionMatrix();
    /* cisalhamento: a altura (z local da câmera + ALTURA) sobe a tela */
    const el = cam.projectionMatrix.elements;   // por coluna: índice = coluna*4 + linha
    const a = 2/(cam.top-cam.bottom);
    el[9]  = a*CISALHA;              // linha 1 (y de tela), coluna 2 (z local = altura − ALTURA)
    el[13] += a*CISALHA*ALTURA_CAM;  // compensa a câmera estar a ALTURA do chão
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  }

  /* O TAMANHO VEM DA CAIXA CSS, NUNCA DO BUFFER (crash do celular,
     07/09/2026). Fechada a cena, o palco fica com display:none e o
     canvas com clientWidth 0; a versão anterior caía então em
     `cv.width`, e como no celular o dpr é 1,5 o buffer era
     multiplicado por 1,5 A CADA QUADRO — em dois segundos passava de
     um bilhão de pixels de largura, o WebKit do iPhone estourava a
     memória e o artifact mostrava "Algo deu errado". Sem caixa não se
     redimensiona nem se desenha: devolve false e a ponte pula o
     quadro. */
  /* RESOLUÇÃO QUE SE AJUSTA AO QUADRO (fps do dono, 08/09/2026): a
     camada dos bonecos nasce a 1,5× de densidade e desce pra 1× e
     0,75× quando a média do quadro passa de 1/28 s; volta a subir
     quando sobra folga (média abaixo de 1/55 s) por uns segundos. Um
     boneco de 30 px não sente a diferença; a placa do celular sente
     — 1,5× é 2,25 vezes mais pixel que 1×. */
  const DPR_NIVEIS = [1.5, 1.0, 0.75];
  const cfg = {cortarForaDaTela:true, resolucaoAdaptativa:true, afinarMalha:true, afinarCelulas:48, juntarPecas:true, movimentoLeve:true, nivelLeve:false, estatuas:false, semEstatua:0, miniEntra:0, tetoFiguras:0};
  let quadroN = 0;
  /* o relógio de verdade das figuras (o do jogo, J.t, pode correr acelerado: o dia de jogo) */
  let tAnim = 0;
  let dprNivel = 0, mediaDt = 1/60, tempoNoNivel = 0;
  const dprAtual = () => Math.min(cfg.resolucaoAdaptativa ? DPR_NIVEIS[dprNivel] : 1.5,
                                  window.devicePixelRatio||1);
  /* o relógio é de tempo, não de quadros: a 4 fps, 45 quadros são 11 s
     de tela travada antes de reagir. Desce depois de 1,2 s ruins, sobe
     depois de 4 s folgados. */
  function ajustarResolucao(dt){
    if(!cfg.resolucaoAdaptativa) return;
    const d = Math.min(0.25, Math.max(0.001, dt));
    mediaDt = mediaDt*0.85 + d*0.15;
    tempoNoNivel += d;
    if(tempoNoNivel > 1.2 && mediaDt > 1/28 && dprNivel < DPR_NIVEIS.length-1){
      dprNivel++; tempoNoNivel = 0; mediaDt = 1/40;
    } else if(tempoNoNivel > 4 && mediaDt < 1/55 && dprNivel > 0){
      dprNivel--; tempoNoNivel = 0; mediaDt = 1/45;
    }
  }
  function ajustarTamanho(){
    const dpr = dprAtual();
    const cw = cv.clientWidth, ch = cv.clientHeight;
    if(!cw || !ch) return false;
    const w = Math.max(320, Math.round(cw*dpr));
    const h = Math.max(200, Math.round(ch*dpr));
    if(cv.width!==w || cv.height!==h){ renderer.setSize(w, h, false); }
    return true;
  }

  /* AS FOTOS NÃO DERRUBAM OS BONECOS (o dono, 02/10/2026: "algumas cenas
     de briga estão surgindo com os discos em vez do boneco"). Cada foto
     de briga do jornal (cartaz.js) e do troféu abria um WebGLRenderer
     novo, e `dispose()` não fecha o contexto: o Chrome aguenta uns 16 e
     derruba o MAIS ANTIGO — o dos bonecos da cena —, que não volta; dali
     em diante toda briga abria com disco. Agora as fotos dividem UM
     renderizador, num canvas só dele, no tamanho pedido. */
  let fotoR = null;
  function rendererDaFoto(cvB){
    if(fotoR && fotoR.getContext().isContextLost()){ try{ fotoR.dispose(); }catch(_){ } fotoR = null; }
    if(!fotoR){
      fotoR = new THREE.WebGLRenderer({canvas:document.createElement('canvas'), antialias:true, alpha:true,
                                       premultipliedAlpha:true, preserveDrawingBuffer:true});
    }
    fotoR.setPixelRatio(1);
    fotoR.setSize(cvB.width, cvB.height, false);
    return fotoR;
  }
  /* depois da foto, as listas do quadro saem (o renderizador fica) */
  function soltarFoto(r){
    try{ r.renderLists.dispose(); }catch(_){ }
  }

  function montar(canvas){
    if(typeof THREE === 'undefined') return false;
    if(renderer && cv === canvas && ativo) return true;
    /* contexto perdido e ainda não devolvido pelo navegador: a cena
       abre com disco. Quando a placa devolve (`webglcontextrestored`),
       o Three reconstrói o estado sozinho e `ativo` volta a true — a
       cena seguinte já abre com boneco de novo. */
    if(renderer && cv === canvas && !ativo) return false;
    cv = canvas;
    try{
      /* SEM ANTIALIAS: o MSAA quadruplica o preenchimento de um canvas
         de 1140×820 e é o que menos se vê num boneco de 30 px. Com 140
         bonecos numa emboscada a diferença é entre a placa integrada
         aguentar ou perder o contexto. `high-performance` pede a GPU
         dedicada em notebook com duas. */
      renderer = new THREE.WebGLRenderer({canvas:cv, antialias:false, alpha:true, premultipliedAlpha:true,
                                          powerPreference:'high-performance'});
    }catch(err){ console.error('bonecos3: '+err.message); renderer=null; return false; }
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(1);
    /* SEM PLACA DE VÍDEO (o desenho no processador: o SwiftShader, o "Microsoft
       Basic Render Driver", o llvmpipe), só os 16 do meio da briga ficam em
       malha de esqueleto; o resto é o boneco de peças. Com placa, todo mundo
       inteiro, como sempre foi */
    try{
      const gl = renderer.getContext(), ext = gl.getExtension('WEBGL_debug_renderer_info');
      const nome = String((ext && gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) || gl.getParameter(gl.RENDERER) || '');
      if(!cfg.tetoFiguras && /swiftshader|llvmpipe|software|basic render|microsoft basic/i.test(nome)) cfg.tetoFiguras = 16;
    }catch(_){}
    /* A PLACA PODE DESISTIR. Com muita gente em cena (140 bonecos numa
       emboscada) a GPU fraca — ou o iframe do artifact — perde o
       contexto WebGL; sem tratar, o Three lança no quadro seguinte e o
       laço da cena morre com o canvas em branco. Aqui a perda vira
       `ativo=false`, que a ponte lê e troca o boneco pelo disco. */
    cv.addEventListener('webglcontextlost', ev=>{
      ev.preventDefault();
      console.warn('bonecos3: contexto WebGL perdido');
      ativo = false;
    }, false);
    cv.addEventListener('webglcontextrestored', ()=>{
      console.warn('bonecos3: contexto WebGL de volta');
      ativo = true;
    }, false);
    scene = new THREE.Scene();
    cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, ALTURA_CAM*2);
    cam.position.set(0, ALTURA_CAM, 0);
    cam.up.set(0, 0, -1);
    cam.lookAt(0, 0, 0);
    scene.add(cam);
    /* luz: céu por cima, sol de noroeste, um pouco de contraluz */
    scene.add(new THREE.HemisphereLight(0xfff4e0, 0x6a5a48, 0.85));
    const sol = new THREE.DirectionalLight(0xffffff, 0.75); sol.position.set(-0.5, 1, -0.6); scene.add(sol);
    const contra = new THREE.DirectionalLight(0xa0c0ff, 0.25); contra.position.set(0.6, 0.5, 0.8); scene.add(contra);
    figuras.clear(); projMeshes.clear(); gradeMeshes.clear();
    limparBandeiroes();
    /* o cenário em 3D da cena (a casa de festas) volta pra cena nova */
    if(cenarioExtra){ scene.add(cenarioExtra); luzDoCenario(); }
    ativo = true;
    carregarGLB();
    return true;
  }

  /* =======================================================
     A ARQUIBANCADA VIVA NO CORPO (dono, 23/11/2026: a animação do estádio
     do jogo 3D — a bateria e os bandeirões — trazida pro nosso jogo; o
     combate dá o papel, `vidaDaArquibancada`): o INSTRUMENTO na cintura
     (surdo, caixa, repique: o casco na cor da torcida, a pele por cima,
     deitado pra quem toca) e o BANDEIRÃO DE BAMBU (o bambu de 6 m nas
     duas mãos, no balanço do oito, e o pano de 4 × 4 m DE VERDADE —
     partículas presas no bambu, com gravidade, vento e as ligações —,
     o mesmo do `arquibancada.js` de 28/09/2026). Na briga, na correria e
     no chão, o instrumento e o bandeirão somem.
     ======================================================= */
  const METRO_FIG = 34 / 1.75;      // unidades do boneco por metro (o boneco de 34 tem 1,75 m)
  const MED_INST = { surdo:{r:0.25, h:0.46, y:0.92, frente:0.36, lado:0, deita:0.45},
                     caixa:{r:0.17, h:0.15, y:1.0, frente:0.3, lado:0, deita:0.55},
                     repique:{r:0.14, h:0.32, y:1.02, frente:0.2, lado:-0.2, deita:1.0} };
  const PECAS_INST = ['surdo', 'caixa', 'repique'];
  let semBateria = false;
  /* (pede a cada boneco: o módulo é o mesmo da viatura e do palco 3D, e larga as geometrias se outro three entrar nele; sem ele fica
     o cilindro) */
  const pecasDaBateria = () => semBateria ? Promise.resolve(null) : import('./pecas3d.js?v=8c302157ba')
    .then(async P=>{ P.usar(THREE); await P.carregar(PECAS_INST); return P; })
    .catch(e=>{ if(!semBateria) console.warn('os instrumentos modelados não vieram: ' + (e && e.message)); semBateria = true; return null; });
  let semBambu = false;
  const bambuModelado = () => semBambu ? Promise.resolve(null) : import('./pecas3d.js?v=8c302157ba')
    .then(async P=>{ P.usar(THREE); await P.carregar(['bandeirao']); return P; })
    .catch(e=>{ if(!semBambu) console.warn('o bambu modelado não veio: ' + (e && e.message)); semBambu = true; return null; });
  const quietoNaArq = d => d.vivo && !d.noChao && !(d.derrubado > 0) && !(d.golpe > 0 || d.apanhou > 0 || d.hostil > 0)
                         && !(d.fugindo || d._cacando || d.fugaBomba) && !d.preso;
  const _bT = new THREE.Vector3(), _bB = new THREE.Vector3(), _bL = new THREE.Vector3(), _bO = new THREE.Vector3();
  const bandeiroesTodos = new Set();
  const telasBandeirao = new Map();
  /* O INSTRUMENTO NUM DESENHO SÓ (sem placa, 29/12/2026): a madeira, o cromo, o couro e o pano vinham em malhas separadas, umas quatro ordens de desenho por músico. Aqui a
     cor de cada material vai pro vértice, e os de mesmo tipo e cor dividem a malha */
  const inteiricos = new Map(); let matInteirico = null;
  function numaPecaSo(raiz, chave){
    let geo = inteiricos.get(chave);
    if(!geo){
      const P = [], N = [], K = [], v = new THREE.Vector3(), n3 = new THREE.Matrix3(), inv = new THREE.Matrix4(); raiz.updateMatrixWorld(true); inv.copy(raiz.matrixWorld).invert();
      raiz.traverse(o => { if(!o.isMesh || !o.geometry) return; const g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry, p = g.getAttribute('position'), nr = g.getAttribute('normal'), cv = g.getAttribute('color'), M = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld), ms = [].concat(o.material); n3.getNormalMatrix(M);
        for(let i = 0; i < p.count; i++){ const gr = ms.length > 1 && g.groups.find(q => i >= q.start && i < q.start + q.count), mt = ms[gr ? gr.materialIndex : 0] || ms[0], c = mt.color || {r:1, g:1, b:1};
          v.fromBufferAttribute(p, i).applyMatrix4(M); P.push(v.x, v.y, v.z); if(nr) v.fromBufferAttribute(nr, i).applyMatrix3(n3).normalize(); else v.set(0, 1, 0); N.push(v.x, v.y, v.z);
          const x = mt.vertexColors && cv; K.push(c.r*(x ? cv.getX(i) : 1), c.g*(x ? cv.getY(i) : 1), c.b*(x ? cv.getZ(i) : 1)); } });
      geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); inteiricos.set(chave, geo);
    }
    if(!matInteirico){ matInteirico = remendar(new THREE.MeshLambertMaterial({vertexColors:true})); matInteirico.name = 'instrumento'; }
    const m = new THREE.Mesh(geo, matInteirico); m.position.copy(raiz.position); m.quaternion.copy(raiz.quaternion); m.scale.copy(raiz.scale); return m;
  }
  function adereco(c, d, f, dt){
    const ok = quietoNaArq(d);
    /* o instrumento */
    const ins = d.instrumento;
    if(c.inst && (!ins || c.inst.userData.tipo !== ins.tipo)){ c.raiz.remove(c.inst); c.inst = null; }
    if(ins && !c.inst){
      const md = MED_INST[ins.tipo] || MED_INST.caixa, m = METRO_FIG;
      const g = new THREE.Group();
      const mc = new THREE.MeshLambertMaterial({color: ins.cor || '#c0392b'}); mc._propria = true;
      const mp = new THREE.MeshLambertMaterial({color:'#f1ede2'}); mp._propria = true;
      const casco = new THREE.Mesh(new THREE.CylinderGeometry(md.r*m, md.r*m, md.h*m, 14), mc);
      const pele = new THREE.Mesh(new THREE.CylinderGeometry(md.r*m*1.03, md.r*m*1.03, md.h*m*0.12, 14), mp);
      pele.position.y = md.h*m*0.5;
      g.add(casco, pele);
      /* o instrumento modelado (pecas3d.js: o surdo, a caixa e o repique) no lugar do cilindro liso, assim que baixa. Na peça o fundo
         está na origem e a pele em cima; aqui o centro do casco é o do grupo */
      if(PECAS_INST.includes(ins.tipo)) pecasDaBateria().then(P=>{
        if(!P || c.inst !== g) return;
        const novo = P.peca(ins.tipo, {cor: ins.cor || '#c0392b', escala: m});
        novo.position.y = -(P.PECAS[ins.tipo].altura || md.h)*m*0.5;
        novo.traverse(o=>{ o.castShadow = false; });
        g.remove(casco, pele); mc.dispose(); mp.dispose(); casco.geometry.dispose(); pele.geometry.dispose();
        g.add(cfg.album ? numaPecaSo(novo, ins.tipo + '|' + (ins.cor || '')) : novo);
      });
      g.position.set(md.lado*m, md.y*m, md.frente*m);
      g.rotation.x = -md.deita;
      g.userData.tipo = ins.tipo;
      c.raiz.add(g); c.inst = g;
    }
    if(c.inst) c.inst.visible = ok;
    /* o bandeirão */
    const bd = d.bandeirao;
    if(!bd){ if(c.haste) c.haste.visible = false; return; }
    if(!c.haste){
      const m = METRO_FIG, mt = new THREE.MeshLambertMaterial({color:'#c9b27a'}); mt._propria = true;
      const haste = new THREE.Group();
      const cano = new THREE.Mesh(new THREE.CylinderGeometry(0.03*m, 0.038*m, 5.8*m, 6), mt);
      cano.position.y = 2.1*m;                 // de 0,8 m abaixo das mãos a 5 m acima
      haste.add(cano);
      haste.position.set(0, 1.4*m, 0.15*m);
      c.raiz.add(haste); c.haste = haste;
      /* o bambu com os nós (a vara da peça `bandeirao`, 29/12/2026) no lugar do cano liso. Só a vara: o pano da peça é parado, e o daqui balança */
      bambuModelado().then(P=>{
        if(!P || c.haste !== haste) return;
        const vara = P.peca('bandeirao', {escala: m});
        for(const o of [...vara.children]) if(o.name !== 'bambu') vara.remove(o); else o.castShadow = false;
        if(!vara.children.length) return;
        vara.position.y = -0.9*m;
        haste.remove(cano); cano.geometry.dispose(); mt.dispose(); haste.add(vara);
      });
    }
    /* (o pano é do torcedor, não do boneco: o boneco pode ser reaproveitado por outro disco) */
    if(!d._pano3 || !bandeiroesTodos.has(d._pano3)) d._pano3 = criarBandeirao(bd);
    c.band = d._pano3;
    const tt = tAnim, w = 2*Math.PI / bd.periodo;
    const th = bd.amp*Math.sin(tt*w + bd.fase), be = 0.3*Math.sin(2*tt*w + bd.fase*1.3);
    if(d.gestoParam) d.gestoParam.a = th;
    c.haste.rotation.set(be, 0, -th);
    c.haste.visible = ok;
    c.band.malha.visible = ok;
    c.band.vistoEm = quadroN;
    if(!ok){ c.band.ult = null; return; }
    /* o topo e o eixo do bambu no mundo; o lado (pra onde o pano cai) */
    c.raiz.updateMatrixWorld(true);
    const m = METRO_FIG;
    const topo = c.haste.localToWorld(_bT.set(0, 5.0*m, 0)).clone();
    const base = c.haste.localToWorld(_bB.set(0, 1.0*m, 0));
    const eixo = topo.clone().sub(base).normalize();
    const lx = c.haste.localToWorld(_bL.set(1, 0, 0)).sub(c.haste.localToWorld(_bO.set(0, 0, 0))).normalize();
    const metroW = m * c.raiz.scale.x;
    simularBandeirao(c.band, [topo.x, topo.y, topo.z], [eixo.x, eixo.y, eixo.z], [-lx.x, -lx.z], tt, Math.min(0.12, Math.max(0, dt)), metroW);
  }
  function telaDoBandeirao(bd){
    const k = [bd.cor, bd.cor2, bd.cor3, bd.sigla, bd.j % 4].join('|');
    if(telasBandeirao.has(k)) return telasBandeirao.get(k);
    const Wd = 256, cv = document.createElement('canvas'); cv.width = cv.height = Wd;
    const x = cv.getContext('2d'), c1 = bd.cor, c2 = bd.cor2, c3b = bd.cor3 || c2;
    const desenho = (bd.j + ([...String(bd.id)].reduce((h, ch)=>h*31 + ch.charCodeAt(0) | 0, 7) >>> 0)) % 4;
    x.fillStyle = c1; x.fillRect(0, 0, Wd, Wd);
    x.fillStyle = c2;
    if(desenho === 0){ x.beginPath(); x.moveTo(0, 0); x.lineTo(Wd, 0); x.lineTo(0, Wd); x.closePath(); x.fill(); }
    else if(desenho === 1){ for(let i = 0; i < 5; i++) if(i % 2) x.fillRect(0, i*Wd/5, Wd, Wd/5); }
    else if(desenho === 2){ x.fillRect(0, 0, Wd/2, Wd/2); x.fillRect(Wd/2, Wd/2, Wd/2, Wd/2); }
    else { x.fillRect(0, Wd*0.36, Wd, Wd*0.28); x.fillStyle = c3b; x.fillRect(0, Wd*0.44, Wd, Wd*0.12); }
    const luzC = h => { const v = parseInt(String(h || '#888').replace('#', '').slice(0, 6), 16) || 0; return ((v>>16)&255)*0.299 + ((v>>8)&255)*0.587 + (v&255)*0.114; };
    x.font = '700 76px "Barlow Condensed", "Arial Narrow", system-ui, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const sig = String(bd.sigla || '').slice(0, 5);
    x.lineWidth = 8; x.strokeStyle = c1; x.strokeText(sig, Wd/2, Wd/2 + 4);
    x.fillStyle = c2 === c1 ? '#fff' : (desenho === 0 ? (luzC(c1) > 128 ? '#141414' : '#f4f4f4') : c2); x.fillText(sig, Wd/2, Wd/2 + 4);
    const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4;
    telasBandeirao.set(k, tx);
    return tx;
  }
  /* o pano: 9 × 9 partículas, a coluna 0 presa nos 4 m de cima do bambu */
  function criarBandeirao(bd){
    const nx = 9, ny = 9, N = nx*ny, liga = [];
    for(let r = 0; r < ny; r++) for(let cc = 0; cc < nx; cc++){
      const i = r*nx + cc;
      if(cc < nx - 1) liga.push(i, i + 1, 0);
      if(r < ny - 1) liga.push(i, i + nx, 1);
      if(cc < nx - 1 && r < ny - 1) liga.push(i, i + nx + 1, 2, i + 1, i + nx, 2);
      if(cc < nx - 2) liga.push(i, i + 2, 3);
    }
    const geo = new THREE.BufferGeometry(), pos = new Float32Array(N*3), uv = new Float32Array(N*2), idx = [];
    for(let r = 0; r < ny; r++) for(let cc = 0; cc < nx; cc++){ const i = r*nx + cc; uv[2*i] = cc/(nx - 1); uv[2*i + 1] = 1 - r/(ny - 1); }
    for(let r = 0; r < ny - 1; r++) for(let cc = 0; cc < nx - 1; cc++){ const i = r*nx + cc; idx.push(i, i + nx, i + 1, i + 1, i + nx, i + nx + 1); }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); geo.setIndex(idx);
    const mt = new THREE.MeshLambertMaterial({map:telaDoBandeirao(bd), side:THREE.DoubleSide}); mt._propria = true;
    const malha = new THREE.Mesh(geo, mt); malha.frustumCulled = false; malha.visible = false;
    if(scene) scene.add(malha);
    const B = {bd, nx, ny, N, X:new Float32Array(N*3), Y:new Float32Array(N*3), liga:Int32Array.from(liga), malha, pronto:false, ult:null};
    bandeiroesTodos.add(B);
    return B;
  }
  /* UM PASSO DO PANO (corrigido em 23/11/2026, com os 20 quadros vistos de cima: o pano sumia e reaparecia noutro lugar).
     A ponta do bambu anda até 4 m num quadro quando o jogo roda devagar; antes, andar mais de 2,5 m RECOMEÇAVA o pano
     esticado do lado, e o passo da física era cortado em 1/30 s enquanto o bambu andava no relógio de verdade. Agora o
     passo é o do relógio (até 0,12 s), partido em subpassos — mais quando a ponta anda muito —, e a coluna presa no
     bambu vai do lugar de antes ao de agora em cada subpasso: o pano acompanha sem pular. Só recomeça quando o pano
     nasce ou volta a aparecer. */
  function simularBandeirao(B, topo, eixo, lado, tr, dt, metroW){
    const {nx, ny, N, X, Y} = B, rx = 4*metroW/(nx - 1), ry = 4*metroW/(ny - 1), rd = Math.hypot(rx, ry);
    const rest = [rx, ry, rd, 2*rx];
    const presaEm = (T, Ex, r) => [T[0] - Ex[0]*r*ry, T[1] - Ex[1]*r*ry, T[2] - Ex[2]*r*ry];
    if(!B.pronto || !B.ult){
      for(let r = 0; r < ny; r++) for(let cc = 0; cc < nx; cc++){ const q = presaEm(topo, eixo, r), i = (r*nx + cc)*3; X[i] = q[0] + lado[0]*cc*rx; X[i + 1] = q[1] - cc*rx*0.6; X[i + 2] = q[2] + lado[1]*cc*rx; }
      Y.set(X); B.pronto = true; B.ult = topo.slice(); B.eixoAnt = eixo.slice();
    }
    const T0 = B.ult, E0 = B.eixoAnt || eixo;
    if(dt > 0){
      const anda = Math.hypot(topo[0] - T0[0], topo[1] - T0[1], topo[2] - T0[2]);
      const sub = Math.max(2, Math.min(16, Math.ceil(Math.max(anda/(0.25*metroW), dt/(1/90)))));
      const h = dt/sub, g = -9.8*metroW, vento = 1.6*metroW*(1 + 0.6*Math.sin(tr*0.7 + B.bd.fase)), wx = 0.6*vento, wz = 0.8*vento;
      const T = [0, 0, 0], Ex = [0, 0, 0];
      for(let s0 = 0; s0 < sub; s0++){
        const al = (s0 + 1)/sub;
        for(let k = 0; k < 3; k++){ T[k] = T0[k] + (topo[k] - T0[k])*al; Ex[k] = E0[k] + (eixo[k] - E0[k])*al; }
        const ne = Math.hypot(Ex[0], Ex[1], Ex[2]) || 1; Ex[0] /= ne; Ex[1] /= ne; Ex[2] /= ne;
        for(let i = 0; i < N; i++){
          if(i % nx === 0) continue;
          const k = i*3;
          const vx = (X[k] - Y[k])*0.985, vy = (X[k + 1] - Y[k + 1])*0.985, vz = (X[k + 2] - Y[k + 2])*0.985;
          const tur = Math.sin(tr*3.1 + i*0.7)*1.2*metroW;
          Y[k] = X[k]; Y[k + 1] = X[k + 1]; Y[k + 2] = X[k + 2];
          X[k] += vx + (wx + tur*0.5)*h*h; X[k + 1] += vy + (g + tur*0.3)*h*h; X[k + 2] += vz + (wz - tur*0.5)*h*h;
        }
        for(let r = 0; r < ny; r++){ const q = presaEm(T, Ex, r), k = r*nx*3; X[k] = q[0]; X[k + 1] = q[1]; X[k + 2] = q[2]; Y[k] = q[0]; Y[k + 1] = q[1]; Y[k + 2] = q[2]; }
        const L = B.liga;
        for(let it = 0; it < 3; it++) for(let j = 0; j < L.length; j += 3){
          const ia = L[j], ib = L[j + 1], a = ia*3, b = ib*3, rr = rest[L[j + 2]];
          const pa = (ia % nx) === 0, pb = (ib % nx) === 0;
          if(pa && pb) continue;
          const dx = X[b] - X[a], dy = X[b + 1] - X[a + 1], dz = X[b + 2] - X[a + 2], l = Math.hypot(dx, dy, dz) || 1e-6;
          const fq = (l - rr)/l, ka = pa ? 0 : pb ? 1 : 0.5, kb = pb ? 0 : pa ? 1 : 0.5;
          X[a] += dx*fq*ka; X[a + 1] += dy*fq*ka; X[a + 2] += dz*fq*ka;
          X[b] -= dx*fq*kb; X[b + 1] -= dy*fq*kb; X[b + 2] -= dz*fq*kb;
        }
      }
    }
    B.ult = topo.slice(); B.eixoAnt = eixo.slice();
    const pos = B.malha.geometry.attributes.position;
    pos.array.set(X); pos.needsUpdate = true;
    B.malha.geometry.computeVertexNormals();
  }
  /* (na cena nova, os panos velhos saem) */
  function limparBandeiroes(){
    for(const B of bandeiroesTodos){ if(B.malha.parent) B.malha.parent.remove(B.malha); B.malha.geometry.dispose(); B.malha.material.dispose(); }
    bandeiroesTodos.clear();
  }

  /* A PEÇA NA MÃO (a faixa e a bandeira na briga, 29/12/2026): o pano é do peca3d.js; aqui, os braços de quem segura, puxa e ergue */
  let pecas3d = null, pecasPediu = false;
  function quadroDasPecas(J, dt){
    if(!(J.faixas && J.faixas.length)){ if(pecas3d) pecas3d.limpar(); return; }
    if(!pecasPediu){ pecasPediu = true; import('./peca3d.js?v=8c302157ba').then(P=>{ pecas3d = P.criarPecas(THREE); }).catch(e=>console.warn('a faixa em 3D não veio: ' + (e && e.message))); }
    if(pecas3d) pecas3d.quadro(scene, J, dt, {figuras, pos});
  }
  /* parado: a pose inteira. `false`: não é com a peça */
  function poseDaPeca(p, f, d, t){
    if(d.puxando){
      /* os dois braços no pano, o corpo jogado pra trás, os pés travados */
      const w = Math.sin(t*7.5 + f.fase), F = d.puxando.puxada, eu = F && F.a === d ? 1 : -1;
      parado(p, f, t); p.ombro = [-1.45 + 0.12*w*eu, -1.4 + 0.12*w*eu]; p.ombroZ = [0.1, 0.1]; p.cotovelo = [-0.35 - 0.3*w*eu, -0.3 - 0.3*w*eu]; p.maoZ = [0.2, 0.2]; p.punho = [1, 1];
      p.inclina = -0.3 + 0.14*w*eu; p.olhaX = 0.25; p.coxa = [-0.75, 0.25]; p.joelho = [0.7, 0.55]; p.y = -3.2; p.gira = 0.1*w; return true;
    }
    if(d.ergueAte > t){ erguerPose(p, f, t*2.6, 'bandeirao'); p.punho = [1, 1]; p.y += 1.6*Math.max(0, Math.sin(t*9)); return true; }
    if(d.vibraAte > t){ const w = Math.sin(t*9 + f.fase); parado(p, f, t); p.ombro = [-2.75 + 0.25*w, -2.6 - 0.25*w]; p.cotovelo = [-0.35, -0.45]; p.ombroZ = [0.3, 0.3]; p.punho = [1, 1]; p.olhaX = -0.2; p.y += 1.8*Math.max(0, w); return true; }
    if(d.senteAte > t){ parado(p, f, t); p.ombro = [-2.35, -2.35]; p.ombroZ = [0.55, 0.55]; p.cotovelo = [-2.2, -2.2]; p.maoZ = [0.5, 0.5]; p.olhaX = 0.35; p.inclina = 0.22; return true; }
    return false;
  }
  /* andando com ela: o passo é o de sempre (o gravado, quando há), e os braços são da peça */
  function bracosDaPeca(c, f, d, t){
    const F = d.comFaixa; if(!F || d.puxando || d.ataque || !d.vivo || d.derrubado > 0 || !c.glb) return;
    const J = c.J, bz = (k, o, z, cot, mz) => { girarOsso(J.ombro[k], o, 0, (k === 0 ? 1 : -1)*z); girarOsso(J.cotovelo[k], cot, 0, (k === 0 ? 1 : -1)*mz); };
    if(d.ergueAte > t){ const w = 0.1*Math.sin(t*9); bz(0, -2.95 + w, 0.2, -0.12, 0); bz(1, -2.95 + w, 0.2, -0.12, 0); }
    else if(F.tipo === 'bandeira'){ bz(0, -0.95, 0.12, -1.0, 0.1); bz(1, -0.75, 0.1, -1.25, 0.55); }
    else if(F.segundo){ bz(0, -1.0, 0.3, -0.95, 0); bz(1, -1.0, 0.3, -0.95, 0); }
    else bz(0, -1.0, 0.2, -2.1, 0.1);
  }

  /* O CENÁRIO EM 3D JUNTO DOS BONECOS (a festa de aniversário, 23/11/2026):
     a cena de cima é o chão pintado; o que tem altura — o palco, o bar, o
     camarote — entra aqui, na mesma cena e na mesma câmera dos bonecos, e
     a profundidade resolve quem tapa quem. `null` tira. */
  let cenarioExtra = null;
  function porCenario(g){
    if(cenarioExtra && cenarioExtra.parent) cenarioExtra.parent.remove(cenarioExtra);
    cenarioExtra = g || null;
    alturaDoCenario = (cenarioExtra && cenarioExtra.userData.alturaEm) || null;
    /* o cenário cortado na altura da cabeça (a sede): o corte é por material */
    if(renderer) renderer.localClippingEnabled = !!(cenarioExtra && cenarioExtra.userData.corte);
    if(cenarioExtra && scene) scene.add(cenarioExtra);
    luzDoCenario();
  }
  /* a cena da noite (a festa) baixa a luz; sem cenário, volta a de sempre */
  function luzDoCenario(){
    if(!scene) return;
    const k = cenarioExtra && cenarioExtra.userData.luz != null ? cenarioExtra.userData.luz : 1;
    for(const l of scene.children){
      if(!l.isLight) continue;
      if(l.userData.base == null) l.userData.base = l.intensity;
      l.intensity = l.userData.base * k;
    }
  }

  /* QUEM ESTÁ FORA DA TELA NÃO É ANIMADO NEM DESENHADO (fps do dono,
     08/09/2026). Com a câmera a 3,4× no celular a tela mostra uma dúzia
     de bonecos, e mesmo assim os 52 (ou 140 numa emboscada) eram
     posados osso a osso e mandados pra placa todo quadro — o
     `frustumCulled=false` das peças do GLB era pra evitar sumiço por
     caixa errada, e deixava a placa desenhar tudo. Aqui o corte é
     pela posição do disco contra a vista da câmera, com margem de um
     boneco e meio. A figura fica na lista (não é liberada), só não
     entra no quadro; quando o disco volta pra tela, volta a animar. */
  const MARGEM_VISTA = 60;
  /* A CÂMERA DE OMBRO NÃO TEM RETÂNGULO. Na cena de cima a vista é um
     retângulo do tabuleiro e o corte sai dele. Numa câmera em
     perspectiva não sai: quem sabe o que cabe na tela é o dono da
     câmera, e é ele que passa o teste em `entrarEm`. Sem teste, vale o
     retângulo de sempre. */
  const naVista = (x, z, d) => noQuadroExterno
    ? noQuadroExterno(x, z, d)
    : (x >= vista.x0 - MARGEM_VISTA && x <= vista.x1 + MARGEM_VISTA &&
       z >= vista.z0 - MARGEM_VISTA && z <= vista.z1 + MARGEM_VISTA);
  const conta = {vistos:0, cortados:0};
  /* =======================================================
     A MINIATURA (dono, 13/11/2026: "vamos suavizar os gráficos [...]
     deixando todas as construções e detalhes lowpoly [...] veja como a
     jogabilidade fica prejudicada por estar granulado demais")
     Medido na vista de cima do estádio inteiro, sem placa de vídeo: 330
     bonecos custavam uns 800 mil triângulos (cada um uma malha com
     esqueleto, de 0,9 a 3,3 mil) pra aparecer com meia dúzia de pixels —
     mais do que a cidade inteira na tela. O boneco que sai menor que
     MINI_ENTRA pixels de altura na câmera (em perspectiva: a do cenário)
     não ganha figura nem pose: vira duas caixas — o corpo na cor da
     camisa e a cabeça —, todas desenhadas em duas chamadas (24
     triângulos cada). Chegando perto (MINI_SAI) volta a ser o boneco de
     sempre. O líder não vira miniatura; o caído deita.
     ======================================================= */
  const MINI_ENTRA = 30, MINI_SAI = 37, MINI_MAX = 1500;
  /* COM OS BONECOS LEVES (os gráficos de quem joga sem placa de vídeo, ou
     no celular: `cfg.nivelLeve`), quem está PARADO na multidão também é
     miniatura até MINI_PARADO pixels — numa briga de 300, só quem bate,
     apanha, cai, corre ou segura alguém ganha o boneco de verdade (e fica
     com ele 1,5 s depois de parar, pra não piscar) */
  const MINI_PARADO = 72;
  function paradoNaMultidao(d, J){
    const agitado = d.vivo === false || d.derrubado > 0 || !!d.ataque || d.golpe > 0 || d.apanhou > 0 || d.atordoado > 0 ||
      !!d.arremesso || !!d.segurando || !!d.seguradoPor || d.esquivou > 0 || !!d.fugindo || !!d.fugaBomba ||
      !!d.caido || J.falante === d || !!d.comemorando;
    if(agitado){ d._agitadoAte = J.t + 1.5; return false; }
    return !(d._agitadoAte > J.t);
  }
  let mini = null;
  const _mm = new THREE.Matrix4(), _mq = new THREE.Quaternion(), _mq2 = new THREE.Quaternion(), _ms = new THREE.Vector3(),
        _mp = new THREE.Vector3(), _mc = new THREE.Color(), _mv = new THREE.Vector3(), _my = new THREE.Vector3(0, 1, 0);
  const _deitado = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2, 0, 0));
  function miniDe(){
    if(mini && mini.cena === scene) return mini;
    if(mini){ mini.cena.remove(mini.corpo); mini.cena.remove(mini.cabeca); }
    const caixa = (w, h, d, y) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(0, y + h/2, 0); return g; };
    const mat = () => { const m = new THREE.MeshLambertMaterial({color:'#ffffff'}); remendar(m); return m; };
    const corpo = new THREE.InstancedMesh(caixa(10.5, 27, 6.2, 0), mat(), MINI_MAX);
    const cabeca = new THREE.InstancedMesh(caixa(5.8, 6.4, 5.8, 27.4), mat(), MINI_MAX);
    for(const m of [corpo, cabeca]){
      m.count = 0; m.frustumCulled = false; m.name = 'bonecos-miniatura';
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      m.setColorAt(0, _mc.set('#ffffff'));
      scene.add(m);
    }
    mini = {corpo, cabeca, cena:scene, n:0};
    return mini;
  }
  /* a altura do boneco na tela, em pixels CSS (a mesma conta do `trocarNivel`) */
  function pxNaTela(q){
    if(!camNivel || camNivel.isOrthographicCamera || !(alturaNivel > 0)) return Infinity;
    const h = ALTURA_CAIXAS * escalaDeCima * 0.86;
    _mv.set(q.x, q.y + h/2, q.z).applyMatrix4(camNivel.matrixWorldInverse);
    const prof = -_mv.z;
    if(prof <= 0) return Infinity;
    return h * camNivel.projectionMatrix.elements[5] / prof * alturaNivel / 2;
  }
  /* =======================================================
     O BONECO DE PEÇAS (o dono, 13/11/2026: "não gostei dos bonecos na
     forma que você fez agora, ficaram muito simples. Vamos estudar uma
     forma de suavizar os polígonos dos bonecos do jogo, pra maximizar o
     rendimento"). Medido na briga de rua sem placa de vídeo: 294 figuras
     de ~2,3 mil triângulos, cada uma com esqueleto, são 82% do quadro
     (433 ms com elas, 76 sem) — a conta do esqueleto é por vértice (4
     ossos, 16 leituras de textura cada), e cada figura é uma chamada.
     O boneco de peças é O MESMO modelo, com a mesma roupa e a mesma pose:
     - a malha de perto de cada visual é afinada uma vez (o simplificador
       do meshoptimizer, o mesmo dos níveis) até uns PECAS_TRI triângulos;
     - cada triângulo fica com o osso que mais pesa nele, e as peças (a
       cabeça, o tronco, cada braço, cada perna) são malhas rígidas, no
       espaço do osso;
     - todas as figuras do mesmo visual saem numa malha instanciada por
       peça: a matriz de cada instância é a do osso — sem esqueleto na
       placa, e umas 14 chamadas por visual, pra quantos bonecos forem.
     A pose é a de sempre (a figura existe, só a malha dela não desenha).
     Na dobra do cotovelo e do joelho as peças não esticam: fica um vinco.
     ======================================================= */
  /* (as figuras quase não repetem o visual — o penteado, a pele, a calça e
     o tênis mudam de uma pra outra —, e uma malha por visual seria uma
     chamada por peça por boneco. Então as peças se dividem em duas
     famílias: o CORPO, igual pra todo mundo da mesma camisa, e o CABELO,
     igual pra todo mundo do mesmo penteado; e a pele, a calça, o tênis, o
     cabelo e o boné são cores DA INSTÂNCIA: cada vértice diz a zona dele
     (`zona`, que a malha juntada guarda) e o desenho troca a cor do
     vértice pela do boneco) */
  /* QUANTO AFINAR (13/11/2026, depois das fotos de lado): pedir 240
     triângulos com o erro solto (30% do tamanho) quebrava o boneco — o
     corpo virava um cone e a perna sumia. De cima passava; de lado, não.
     O que manda agora é o ERRO que o simplificador pode cometer (uma
     fração do tamanho do boneco): ele para quando afinar mais deformaria
     além disso, com os triângulos que der. O triângulo custa pouco perto
     da instância (medido: 38 mil a mais, 9 ms) */
  /* (o terceiro é o da ESTÁTUA: o boneco pequeno na tela, parado na pose de repouso — abaixo) */
  const PECAS_TRI = [{tri:700, erro:0.010}, {tri:420, erro:0.022}, {tri:240, erro:0.05}, {tri:260, erro:0.05}];      // (o quarto: o álbum de poses, abaixo)
  /* (o erro da cabeça em metros; o simplificador quer a fração do tamanho da malha toda) */
  const CABECA_TRI = [{tri:340, erro:0.004}, {tri:240, erro:0.008}, {tri:160, erro:0.02}, {tri:140, erro:0.02}];
  const ESCALA_ERRO = P => { let a = Infinity, b = -Infinity; for(let i = 1; i < P.length; i += 3){ if(P[i] < a) a = P[i]; if(P[i] > b) b = P[i]; } return 1 / Math.max(0.01, b - a); };
  /* quantos bonecos de peças ficam no nível de perto (depois das figuras inteiras) */
  const PECAS_PERTO = 50;
  /* AS PEÇAS DE CADA NÍVEL. Medido sem placa de vídeo: o que custa na
     malha instanciada é a INSTÂNCIA (cada peça de cada boneco, uns 17
     microssegundos), mais do que o triângulo — 287 bonecos de 13 peças
     eram 65 ms com 61 mil triângulos e os mesmos 65 ms com 23 mil. Então
     o nível de perto tem 11 peças (a mão vai com o antebraço, o pé com a
     canela, o pescoço com a cabeça) e o da multidão, 3: o corpo inteiro
     (de cima, a perna quase não aparece) e os dois braços */
  const JUNTA_COM = [
    {maoD:'cotoveloD', maoE:'cotoveloE', peD:'joelhoD', peE:'joelhoE', pescoco:'cabeca'},
    {maoD:'ombroD', cotoveloD:'ombroD', maoE:'ombroE', cotoveloE:'ombroE', pescoco:'tronco', cabeca:'tronco', pelvis:'tronco',
     quadrilD:'tronco', joelhoD:'tronco', peD:'tronco', quadrilE:'tronco', joelhoE:'tronco', peE:'tronco'},
    {}, {pescoco:'cabeca'}];
  /* (sem placa de vídeo, com a câmera da briga na altura do olho: na multidão a perna balança inteira, do quadril, em vez de ficar parada) */
  const JUNTA_COM_PERNAS = {maoD:'ombroD', cotoveloD:'ombroD', maoE:'ombroE', cotoveloE:'ombroE', pescoco:'tronco', cabeca:'tronco', pelvis:'tronco',
    joelhoD:'quadrilD', peD:'quadrilD', joelhoE:'quadrilE', peE:'quadrilE'};
  let simplificador = null, simplificadorPedido = false;
  function pedirSimplificador(){
    if(simplificadorPedido) return;
    simplificadorPedido = true;
    import('../../js/lib/meshoptimizer-0.20.0/meshopt_simplifier.module.js')
      .then(m => m.MeshoptSimplifier.ready.then(()=>{ simplificador = m.MeshoptSimplifier; }))
      .catch(err => console.warn('o simplificador do boneco não veio (fica a miniatura): '+(err && err.message)));
  }
  const conjuntos = new Map();
  let matPecas = null;
  /* O MATERIAL DAS PEÇAS: a conta da luz no vértice, e mais nada (sem a
     noite, a névoa e a neblina do material da cidade: sem placa de vídeo o
     triângulo custa pelo que o desenho dele carrega, e aqui são dezenas de
     milhares). A luz é a da cena — o céu, o chão e o sol —, lida a cada
     quadro (`luzDasPecas`) */
  const UPC = {uPcCeu:{value:new THREE.Color(0.45, 0.45, 0.45)}, uPcChao:{value:new THREE.Color(0.3, 0.3, 0.3)},
               uPcSol:{value:new THREE.Color(0.6, 0.6, 0.6)}, uPcDir:{value:new THREE.Vector3(0, 1, 0)}, uAtlas:{value:null}};
  function materialDePecas(){
    if(matPecas) return matPecas;
    const m = new THREE.MeshBasicMaterial({vertexColors:true, side:THREE.DoubleSide, fog:false});
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, UPC);
      sh.vertexShader = sh.vertexShader
        .replace('void main() {', `attribute vec3 aZona;
attribute vec3 aC1;
attribute vec3 aC2;
attribute vec3 aC3;
attribute vec3 aC4;
attribute vec3 aC5;
attribute vec3 aC6;
attribute vec4 aCasas;
varying vec2 vUvRoupa;
varying vec3 vPeleRoupa;
varying float vRoupa;
uniform vec3 uPcCeu;
uniform vec3 uPcChao;
uniform vec3 uPcSol;
uniform vec3 uPcDir;
void main() {`)
        .replace('#include <color_vertex>', `#include <color_vertex>
  float zona = aZona.x;
  /* (6,5 pra cima é pano com desenho: 7 a camisa, 8 a parte de baixo, cada uma na casa do atlas do boneco) */
  vRoupa = step( 6.5, zona );
  vUvRoupa = aZona.yz + ( zona < 7.5 ? aCasas.xy : aCasas.zw );
  vPeleRoupa = aC1;
  if ( zona > 6.5 ) vColor.rgb = vec3( 1.0 );
  else if ( zona > 0.5 ) vColor.rgb = zona < 1.5 ? aC1 : zona < 2.5 ? aC2 : zona < 3.5 ? aC3 : zona < 4.5 ? aC4 : zona < 5.5 ? aC5 : aC6;
  /* (o corte de malandro: a 4ª cor é a das luzes, a 3ª a da pele; no resto a mistura é zero) */
  if ( zona < 6.5 ) vColor.rgb = mix( mix( vColor.rgb, aC4, aZona.z ), aC3, aZona.y );
  {
    vec3 pn = normal;
    #ifdef USE_INSTANCING
      pn = mat3( instanceMatrix ) * pn;
    #endif
    pn = normalize( mat3( modelMatrix ) * pn );
    vColor.rgb *= mix( uPcChao, uPcCeu, 0.5 * pn.y + 0.5 ) + uPcSol * max( dot( pn, uPcDir ), 0.0 );
  }`);
      sh.fragmentShader = sh.fragmentShader
        .replace('void main() {', 'uniform sampler2D uAtlas;\nvarying vec2 vUvRoupa;\nvarying vec3 vPeleRoupa;\nvarying float vRoupa;\n' + SRGB_LINEAR + 'void main() {')
        .replace('#include <color_fragment>', `#include <color_fragment>
  if ( vRoupa > 0.5 ) {
    vec4 tx = texture2D( uAtlas, vUvRoupa );
    diffuseColor.rgb *= mix( panoLinear( tx.rgb ), tx.rgb * vPeleRoupa, clamp( ( tx.a - 0.5 ) * 2.0, 0.0, 1.0 ) );
  }`);
    };
    m.customProgramCacheKey = () => 'boneco-de-pecas';
    matPecas = m;
    return matPecas;
  }
  let luzesDaCena = null;
  const _ld = new THREE.Vector3(), _lt = new THREE.Vector3();
  function luzDasPecas(){
    if(!luzesDaCena || luzesDaCena.cena !== scene){
      let raiz = scene; while(raiz.parent) raiz = raiz.parent;
      luzesDaCena = {cena:scene, hemi:null, sol:null};
      raiz.traverse(o => { if(o.isHemisphereLight && !luzesDaCena.hemi) luzesDaCena.hemi = o; else if(o.isDirectionalLight && !luzesDaCena.sol) luzesDaCena.sol = o; });
    }
    const {hemi, sol} = luzesDaCena, k = 1 / Math.PI;
    if(hemi){ UPC.uPcCeu.value.copy(hemi.color).multiplyScalar(hemi.intensity * k); UPC.uPcChao.value.copy(hemi.groundColor).multiplyScalar(hemi.intensity * k); }
    if(sol){
      UPC.uPcSol.value.copy(sol.color).multiplyScalar(sol.intensity * k);
      sol.getWorldPosition(_ld); sol.target.getWorldPosition(_lt);
      UPC.uPcDir.value.copy(_ld).sub(_lt).normalize();
    }
  }
  function malhaDePecas(geo, S){
    S.c.forEach((a, k) => geo.setAttribute('aC' + (k + 1), a));
    if(S.casas) geo.setAttribute('aCasas', S.casas);
    const m = new THREE.InstancedMesh(geo, materialDePecas(), S.cap);
    m.count = 0; m.frustumCulled = false; m.name = 'bonecos-pecas';
    m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(m);
    return m;
  }
  const casasDaInstancia = cap => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); a.setUsage(THREE.DynamicDrawUsage); return a; };
  const coresDaInstancia = cap => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3); a.setUsage(THREE.DynamicDrawUsage); return a; };
  /* A MALHA SEM AS EMENDAS DO PANO: a roupa de torcida repete o vértice onde a
     estampa muda de lado, e o afinador não mexe em emenda — gastava os
     triângulos nelas e estilhaçava o resto. Aqui cada lugar vira um vértice
     só; quem monta a peça devolve a UV (`uvDaRoupa`). */
  function soldado(pos, zo, idx){
    const donos = new Map(), de = new Uint32Array(pos.count), out = [];
    for(let i=0;i<pos.count;i++){
      const k = Math.round(pos.getX(i)*4000) + '|' + Math.round(pos.getY(i)*4000) + '|' + Math.round(pos.getZ(i)*4000) + '|' + zo.getX(i);
      let d = donos.get(k); if(d === undefined) donos.set(k, d = i);
      de[i] = d;
    }
    for(let t=0;t+2<idx.length;t+=3){ const a = de[idx[t]], b = de[idx[t+1]], c = de[idx[t+2]]; if(a !== b && b !== c && a !== c) out.push(a, b, c); }
    return Uint32Array.from(out);
  }
  /* a UV de volta: cada triângulo que ficou é de um lado só do desenho (a
     frente, as costas, o lado da calça), e cada canto pega ali o ponto mais
     perto dele */
  function uvDaRoupa(g, casas){
    const pos = g.getAttribute('position'), uv = g.getAttribute('uv'), zo = g.getAttribute('zona'), B = TO.diaJogo.camisas.BAIXO, L = roupas().atlas;
    const w = 2*L.casa/L.lado, h = L.casa/L.lado, lados = {6:new Map(), 7:new Map()}, dentro = {6:[casas[0], casas[1]], 7:[casas[2], casas[3]]};
    const ladoDe = (z, u, v) => z === 6 ? (u < 0.5 ? 0 : 1) : v*54 > B.MEIO - 9 ? 3 : u*108 < Math.min(B.COSTAS[0], B.LADO[0]) ? 0 : 1 + (u*108 >= Math.max(B.COSTAS[0], B.LADO[0]) ? 1 : 0);
    for(let i=0;i<pos.count;i++){
      const z = zo.getX(i) & 15; if(z !== 6 && z !== 7) continue;
      const u = uv.getX(i) - dentro[z][0], v = uv.getY(i) - dentro[z][1], l = ladoDe(z, u/w, v/h), m = lados[z];
      if(!m.has(l)) m.set(l, []);
      m.get(l).push(pos.getX(i), pos.getY(i), pos.getZ(i), u, v);
    }
    const perto = (lista, i) => {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i); let b = 0, bd = Infinity;
      for(let k=0;k<lista.length;k+=5){ const d = (lista[k]-x)**2 + (lista[k+1]-y)**2 + (lista[k+2]-z)**2; if(d < bd){ bd = d; b = k; } }
      return [lista[b+3], lista[b+4], bd];
    };
    return (z, is) => {
      let melhor = null, lado = -1;
      for(const [l, lista] of lados[z]){ const r = is.map(i => perto(lista, i)), soma = r[0][2] + r[1][2] + r[2][2]; if(!melhor || soma < melhor.soma - 1e-9){ melhor = {r, soma}; lado = l; } }
      return {lado, uv:melhor.r};
    };
  }
  /* a malha de perto da figura, afinada: os triângulos que ficaram, com o osso e a zona de cada um */
  function afinarFigura(c, nivel){
    const g = c.nivel.perto, sk = c.junto.skeleton;
    const pos = g.getAttribute('position'), si = g.getAttribute('skinIndex'), sw = g.getAttribute('skinWeight'), zo = g.getAttribute('zona');
    if(!pos || !pos.array || !si || !si.array || !sw || !sw.array || !zo) return null;
    let idx = g.index ? Uint32Array.from(g.index.array) : Uint32Array.from({length:pos.count}, (_, k) => k);
    if(c.nivel.org) idx = soldado(pos, zo, idx);
    const P = pos.array instanceof Float32Array ? pos.array : Float32Array.from(pos.array);
    let fino = idx, nCabeca = 0;
    try{
      /* A CABEÇA SE AFINA À PARTE (22/12/2026, "os cabelos bugaram"): o cabelo
         fica a uns 2 cm do couro, e o erro que serve pro corpo deixava o couro
         furar o cabelo. A cabeça e as variantes (o penteado, o boné) têm um
         erro de milímetros; o corpo, o do nível dele */
      const cab = sk.bones.findIndex(b => b.name === 'cabeca'), daCabeca = [], doCorpo = [], E = PECAS_TRI[nivel].erro;
      const pesa = i => { let w = 0; for(const [o, q] of [[si.getX(i), sw.getX(i)], [si.getY(i), sw.getY(i)], [si.getZ(i), sw.getZ(i)], [si.getW(i), sw.getW(i)]]) if(o === cab) w += q; return w; };
      for(let t = 0; t + 2 < idx.length; t += 3){
        const a = idx[t], b = idx[t+1], d = idx[t+2];
        ((zo.getX(a) >> 4) || pesa(a) + pesa(b) + pesa(d) > 1.5 ? daCabeca : doCorpo).push(a, b, d);
      }
      const menos = (l, tri, erro) => l.length ? simplificador.simplify(Uint32Array.from(l), P, 3, Math.min(l.length, tri * 3), erro)[0] : [];
      const h = menos(daCabeca, CABECA_TRI[nivel].tri, CABECA_TRI[nivel].erro * ESCALA_ERRO(P)), c0 = menos(doCorpo, PECAS_TRI[nivel].tri * (cfg.pecasTri || 1), E);
      fino = new Uint32Array(h.length + c0.length); fino.set(h); fino.set(c0, h.length); nCabeca = h.length;
    }catch(err){ console.warn('boneco de peças: '+(err && err.message)); return null; }
    if(!fino || fino.length < 9) return null;
    /* A ESTÁTUA PELA GRADE (22/12/2026): as emendas da roupa seguram o
       simplificador em 1.200 a 1.700 triângulos, com qualquer erro. O
       boneco pequeno na tela (15 pontos de altura, 12 cm por ponto) junta
       os cantos que caem no mesmo cubo de 5 cm; a zona de cada triângulo
       é a de antes de juntar, e a roupa continua a dele */
    /* (`cfg.grade`, do modo sem placa de vídeo: a mesma grade, mais fina, no corpo dos bonecos de peças que andam. A cabeça fica de fora, que
       nela o penteado se desmancha) */
    let zonas = null;
    const cubo = nivel === 3 ? 0.085 : nivel === 2 ? (cfg.grade ? 0.075 : 0.05) : (cfg.grade || 0), daCab = nivel >= 2 ? 0 : nCabeca, cuboCab = nivel === 3 ? 0.045 : cubo;
    if(cubo){
      /* (no álbum, só o que é do mesmo osso se junta: a mão do PM caía no cubo do quadril, e o triângulo esticava de um ao outro) */
      const doOsso = i => { if(nivel !== 3) return ''; let b = 0, w = -1; for(let q = 0; q < 4; q++) if(sw.getComponent(i, q) > w){ w = sw.getComponent(i, q); b = si.getComponent(i, q); } return b + '|'; };
      const cubos = new Map(), juntaEm = lado => i => {
        const k = doOsso(i) + lado + '|' + (zo.getX(i) >> 4) + '|' + Math.floor(P[i*3]/lado) + '|' + Math.floor(P[i*3+1]/lado) + '|' + Math.floor(P[i*3+2]/lado);
        if(!cubos.has(k)) cubos.set(k, i);
        return cubos.get(k);
      };
      const de = juntaEm(cubo), daCabeca = juntaEm(cuboCab);
      const I = [], vistos = new Set(); zonas = [];
      for(let t = 0; t + 2 < fino.length; t += 3){
        const f = t < daCab ? i => i : t < nCabeca ? daCabeca : de, a = f(fino[t]), b = f(fino[t+1]), d = f(fino[t+2]);
        if(a === b || b === d || a === d) continue;
        const k = [a, b, d].sort((x, y) => x - y).join('|');
        if(vistos.has(k)) continue;
        vistos.add(k); I.push(a, b, d); zonas.push([zo.getX(fino[t]), zo.getX(fino[t+1]), zo.getX(fino[t+2])]);
      }
      fino = I;
    }
    const nomeDe = new Map(sk.bones.map((b, k) => [b.name, k]));
    const grupo = sk.bones.map((b, k) => { const pai = (nivel === 1 && cfg.grade ? JUNTA_COM_PERNAS : JUNTA_COM[nivel])[b.name]; return pai != null && nomeDe.has(pai) ? nomeDe.get(pai) : k; });
    c._grupoDaCabeca = nomeDe.has('cabeca') ? grupo[nomeDe.get('cabeca')] : -1;
    const peso = new Float32Array(sk.bones.length), tris = [];
    for(let t = 0; t + 2 < fino.length; t += 3){
      peso.fill(0);
      const z = [0, 0, 0];
      for(let k = 0; k < 3; k++){
        const i = fino[t + k];
        peso[si.getX(i)] += sw.getX(i); peso[si.getY(i)] += sw.getY(i); peso[si.getZ(i)] += sw.getZ(i); peso[si.getW(i)] += sw.getW(i);
        z[k] = zonas ? zonas[t / 3][k] : zo.getX(i);
      }
      let b = 0;
      for(let k = 1; k < peso.length; k++) if(peso[k] > peso[b]) b = k;
      /* (a zona do triângulo: a da maioria dos cantos) */
      const zt = z[1] === z[2] ? z[1] : z[0];
      tris.push({a:fino[t], b:fino[t + 1], c:fino[t + 2], osso:grupo[b], zona: zt & 15, vid: zt >> 4});
    }
    return tris;
  }
  /* uma família (o corpo de uma camisa, ou um penteado): as peças por osso, instanciadas */
  function montarFamilia(c, vid, hexes, nivel, posado){
    const cabelo = vid > 0, org = cabelo ? null : c.nivel.org;
    const tris = afinarFigura(c, nivel);
    if(!tris) return null;
    /* (a camisa: os vértices do tronco e dos braços na cor da camisa, da
       faixa ou da 3ª cor de quem serviu de molde viram zona — 4, 5 e 6 —,
       e cada boneco pinta com as dele; o desenho da camisa é o do molde) */
    const uvDe = org ? uvDaRoupa(c.nivel.perto, casasDe(org)) : null;
    const molde = cabelo || org ? [] : [4, 5, 3].map(k => new THREE.Color(hexes[k] || '#000'));
    const daCamisa = new Set(['pelvis', 'tronco', 'ombroD', 'ombroE', 'cotoveloD', 'cotoveloE']);
    const g = c.nivel.perto, sk = c.junto.skeleton, pos = g.getAttribute('position'), col = g.getAttribute('color'), mis = cabelo ? g.getAttribute('mistura') : null;
    const mats = sk.boneInverses.map(bi => new THREE.Matrix4().multiplyMatrices(bi, c.junto.bindMatrix));
    const por = new Map(), v = new THREE.Vector3();
    const cabeca = c._grupoDaCabeca;
    /* A ESTÁTUA (o nível 2): uma peça só, na pose em que a figura está — o
       vértice é assado com o esqueleto (os 4 ossos dele, com o peso de cada
       um), no espaço da raiz da figura */
    const est = nivel === 2 || !!posado, quem = posado || c;
    let assar = null;
    if(est){
      const si = g.getAttribute('skinIndex'), sw = g.getAttribute('skinWeight');
      quem.raiz.updateMatrixWorld(true);
      const inv = new THREE.Matrix4().copy(quem.raiz.matrixWorld).invert();
      const rel = quem.junto.skeleton.bones.map((b, k) => new THREE.Matrix4().multiplyMatrices(inv, b.matrixWorld).multiply(mats[k]));
      const a = new THREE.Vector3(), b0 = new THREE.Vector3();
      assar = (i, out) => {
        a.fromBufferAttribute(pos, i); out.set(0, 0, 0);
        let soma = 0;
        for(const [bi, w] of [[si.getX(i), sw.getX(i)], [si.getY(i), sw.getY(i)], [si.getZ(i), sw.getZ(i)], [si.getW(i), sw.getW(i)]]){
          if(!(w > 0)) continue;
          out.addScaledVector(b0.copy(a).applyMatrix4(rel[bi]), w); soma += w;
        }
        if(soma > 0) out.multiplyScalar(1 / soma); else out.copy(a).applyMatrix4(rel[0]);
        return out;
      };
    }
    for(const t of tris){
      if(t.vid !== vid) continue;
      /* (no corpo: 1 a pele, 2 a calça, 3 o tênis; na variante: 1 o cabelo, 2 o boné; o resto, a cor do vértice) */
      /* (na roupa de torcida: 6 e 7 são o desenho; a gola é a 5, o punho a 4 e a ponta dele a 6) */
      const zona = cabelo ? (t.zona === 4 || t.zona === 5 ? t.zona - 3 : 0) : org && t.zona > 5 ? [7, 8, 5, 4, 6][t.zona - 6] : (t.zona >= 4 ? 0 : t.zona);
      /* (o cabelo inteiro é da cabeça: uma peça só) */
      const osso = est ? 0 : cabelo && cabeca >= 0 ? cabeca : t.osso;
      let o = por.get(osso);
      if(!o) por.set(osso, o = {P:[], C:[], Z:[], I:[], F:[], de:new Map()});
      /* (o vértice é dividido entre os triângulos da mesma zona: menos conta por boneco, e a luz sai lisa) */
      const veste = !cabelo && !org && zona === 0 && col && daCamisa.has(sk.bones[t.osso].name);
      const cantos = [t.a, t.b, t.c], pano = uvDe && zona > 6 ? uvDe(t.zona, cantos) : null;
      for(let q=0;q<3;q++){
        const i = cantos[q];
        let zv = zona;
        if(veste){
          const r = col.getX(i), gg = col.getY(i), bb = col.getZ(i);
          /* (a camisa por último: time de uma cor só pinta tudo com ela) */
          for(const [kz, m] of [[6, molde[0]], [5, molde[1]], [4, molde[2]]]) if(Math.abs(r - m.r) + Math.abs(gg - m.g) + Math.abs(bb - m.b) < 0.02) zv = kz;
        }
        const k = (i * 16 + zv) * 4 + (pano ? pano.lado : 0);
        let n = o.de.get(k);
        if(n === undefined){
          n = o.P.length / 3; o.de.set(k, n); o.F.push(i);
          if(est) assar(i, v); else v.fromBufferAttribute(pos, i).applyMatrix4(mats[osso]);
          o.P.push(v.x, v.y, v.z);
          if(col) o.C.push(col.getX(i), col.getY(i), col.getZ(i)); else o.C.push(0.8, 0.8, 0.8);
          o.Z.push(zv, pano ? pano.uv[q][0] : mis ? mis.getX(i) : 0, pano ? pano.uv[q][1] : mis ? mis.getY(i) : 0);
        }
        o.I.push(n);
      }
    }
    const S = {partes:[], n:0, cap:64, cena:scene, casas: org ? casasDaInstancia(64) : null, c:Array.from({length:cabelo ? 4 : 6}, () => coresDaInstancia(64))};
    for(const [osso, o] of por){
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(o.P, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(o.C, 3));
      /* (a zona e a UV da roupa num atributo só: com as seis cores e a matriz, o boneco já usa os 16 que o WebGL dá) */
      geo.setAttribute('aZona', new THREE.Float32BufferAttribute(o.Z, 3));
      geo.setIndex(o.I);
      geo.computeVertexNormals();
      S.partes.push({osso, geo, malha:malhaDePecas(geo, S), fonte: posado ? o.F : null});
    }
    return S;
  }
  /* O ÁLBUM DE POSES (29/12/2026, o dono joga sem placa de vídeo: a briga de 300 na arquibancada andava a 7 quadros). Cada boneco da multidão custava três
     vezes: a pose do esqueleto a cada quadro, 6 ou 7 peças soltas pra placa e uns 1.000 triângulos. Quem está longe da câmera agora é UMA peça numa pose
     pronta: 8 fases da passada, os tempos do golpe, a guarda, a pancada, o caído. As poses não são desenhadas à parte: a primeira vez que alguém da
     multidão passa por uma, com o esqueleto de verdade, ela é guardada e serve pra todos dali em diante.
     Todas têm os mesmos cantos, então moram numa textura (uma linha por pose: o lugar e a normal de cada canto) e a multidão de uma mesma roupa vai numa
     chamada só, cada um dizendo qual linha é a dele. O cabelo é a cor do alto da cabeça: a essa distância o boneco tem uns 25 pontos de altura.
     O corpo anda, gira, avança no soco e recua na pancada em TODO quadro, como o dos outros.
     Só no modo sem placa (`cfg.album`: quantos, depois dos de perto, ainda ficam inteiros) e só quando há mais gente que isso. */
  /* (abaixo desta altura, em pontos DESENHADOS — os da tela vezes a nitidez —, vale o segundo peso da malha: com 36% de nitidez, um boneco de 45 pontos na tela tem 16) */
  const ALBUM_LEVE = 22, pontosDe = px => px * (cfg.nitidez ? cfg.nitidez() : 1);
  const LINHAS = 160, folhas = new Map(), _ac3 = new THREE.Vector3(), _ab3 = new THREE.Vector3();
  function materialDoAlbum(tex){
    const m = new THREE.MeshBasicMaterial({vertexColors:true, side:THREE.DoubleSide, fog:false}), base = materialDePecas();
    m.onBeforeCompile = sh => {
      base.onBeforeCompile(sh); sh.uniforms.uPoses = {value:tex};
      sh.vertexShader = sh.vertexShader.replace('void main() {', 'uniform highp sampler2D uPoses;\nvoid main() {\n  float linha = floor( aC1.r * 0.5 );\n  vec3 pele = vec3( aC1.r - 2.0 * linha, aC1.gb );\n' +
          '  vec4 canto = texelFetch( uPoses, ivec2( int( position.x + 0.5 ), int( linha + 0.5 ) ), 0 );\n' +
          '  vec2 oc = vec2( floor( canto.w / 1024.0 ), mod( canto.w, 1024.0 ) ) / 511.5 - 1.0;\n  vec3 daPose = vec3( oc, 1.0 - abs( oc.x ) - abs( oc.y ) );\n' +
          '  if ( daPose.z < 0.0 ) daPose.xy = ( 1.0 - abs( daPose.yx ) ) * vec2( daPose.x < 0.0 ? -1.0 : 1.0, daPose.y < 0.0 ? -1.0 : 1.0 );')
        .replace('vPeleRoupa = aC1;', 'vPeleRoupa = pele;').replace('zona < 1.5 ? aC1 :', 'zona < 1.5 ? pele :').replace('vec3 pn = normal;', 'vec3 pn = normalize( daPose );')
        .replace('#include <begin_vertex>', 'vec3 transformed = canto.xyz;');
    };
    m.customProgramCacheKey = () => 'boneco-do-album';
    return m;
  }
  /* a folha de uma roupa: a malha leve (a de quem chegou primeiro) e a textura das poses */
  function folhaDe(kc, c, hexes){
    const M = montarFamilia(c, 0, hexes, 3, c); if(!M || !M.partes.length) return null;
    const p0 = M.partes[0], fonte = p0.fonte, nCorpo = fonte.length, pos = c.nivel.perto.getAttribute('position'); let I = Array.from(p0.geo.index.array);
    /* O QUE O PM CARREGA (o cassetete, o escudo, o cano da perna) vai na mesma malha: eram quatro objetos soltos por PM. A cor é a do vértice */
    const extras = objetosDe(c), Z = Array.from(p0.geo.attributes.aZona.array), K = Array.from(p0.geo.attributes.color.array), doObjeto = [];
    extras.forEach((o, k) => {
      const g = o.geometry, ps = g.getAttribute('position'), ini = nCorpo + doObjeto.length, cor = [].concat(o.material)[0].color, ix = g.index;
      for(let i = 0; i < ps.count; i++){ doObjeto.push([k, ps.getX(i), ps.getY(i), ps.getZ(i)]); Z.push(0, 0, 0); K.push(cor.r, cor.g, cor.b); }
      for(let i = 0; i < (ix ? ix.count : ps.count); i++) I.push(ini + (ix ? ix.getX(i) : i));
    });
    const n = nCorpo + doObjeto.length, zo = new THREE.Float32BufferAttribute(Z, 3);
    if(p0.malha.parent) p0.malha.parent.remove(p0.malha);
    /* (a ponta do punho vira punho, e a 6ª cor fica pro cabelo: a pele do alto e de trás da cabeça) */
    let topo = -9; for(let k = 0; k < nCorpo; k++) if(zo.getX(k) === 1) topo = Math.max(topo, pos.getY(fonte[k]));
    let zs = 0, nz = 0; for(let k = 0; k < nCorpo; k++) if(zo.getX(k) === 1 && pos.getY(fonte[k]) > topo - 0.2){ zs += pos.getZ(fonte[k]); nz++; } zs /= nz || 1;
    for(let k = 0; k < nCorpo; k++){
      if(zo.getX(k) === 6) zo.setX(k, 4);
      else if(zo.getX(k) === 1){ const y = pos.getY(fonte[k]), z = pos.getZ(fonte[k]); if(y > topo - 0.075 || (y > topo - 0.17 && z < zs - 0.01)) zo.setX(k, 6); }
    }
    const dados = new Float32Array(n * LINHAS * 4), tex = new THREE.DataTexture(dados, n, LINHAS, THREE.RGBAFormat, THREE.FloatType);
    tex.minFilter = tex.magFilter = THREE.NearestFilter; tex.generateMipmaps = false; tex.needsUpdate = true;
    const lugar = new Float32Array(n * 3); for(let k = 0; k < n; k++) lugar[k*3] = k;
    /* O SEGUNDO PESO, de quem tem poucos pontos de altura na tela: os cantos do mesmo osso, da mesma cor e do mesmo cubo de 15 cm viram um só. É só outra lista
       de triângulos: as poses são as mesmas */
    const siA = c.nivel.perto.getAttribute('skinIndex'), swA = c.nivel.perto.getAttribute('skinWeight'), donos = new Map(), de = new Int32Array(n), L = 0.15;
    for(let k = 0; k < n; k++){
      let q; if(k < nCorpo){ const i = fonte[k]; let b = 0, w = -1; for(let s = 0; s < 4; s++) if(swA.getComponent(i, s) > w){ w = swA.getComponent(i, s); b = siA.getComponent(i, s); }
        q = b + '|' + zo.getX(k) + '|' + Math.floor(pos.getX(i)/L) + '|' + Math.floor(pos.getY(i)/L) + '|' + Math.floor(pos.getZ(i)/L); }
      else { const v = doObjeto[k - nCorpo]; q = 'o' + v[0] + '|' + (v[1] > 0) + (v[2] > 0) + (v[3] > 0); }
      if(!donos.has(q)) donos.set(q, k); de[k] = donos.get(q);
    }
    const I2 = [], ja = new Set(); for(let t = 0; t + 2 < I.length; t += 3){ const a = de[I[t]], b = de[I[t+1]], d = de[I[t+2]]; if(a === b || b === d || a === d) continue; const q = [a, b, d].sort((x, y) => x - y).join(); if(ja.has(q)) continue; ja.add(q); I2.push(a, b, d); }
    const lote = L => ({idx:new THREE.BufferAttribute(n < 65536 ? Uint16Array.from(L) : Uint32Array.from(L), 1), cap:0, q:0, malha:null, c:null, ca:null});
    const F = {kc, n, nCorpo, doObjeto, fonte, pos, si:c.nivel.perto.getAttribute('skinIndex'), sw:c.nivel.perto.getAttribute('skinWeight'), I, tex, dados, linhas:new Map(), novas:[], umaLinha:new THREE.DataTexture(new Float32Array(n * 4), n, 1, THREE.RGBAFormat, THREE.FloatType), cena:null, lotes:[lote(I), lote(I2)],
      cor:new THREE.Float32BufferAttribute(K, 3), zo, lugar:new THREE.BufferAttribute(lugar, 3), casas:!!M.casas, mat:materialDoAlbum(tex),
      mats:c.junto.skeleton.boneInverses.map(bi => new THREE.Matrix4().multiplyMatrices(bi, c.junto.bindMatrix))};
    folhas.set(kc, F); return F;
  }
  /* as peças penduradas nos ossos, fora o corpo e a sombra (no PM: o cassetete, o escudo e os canos) */
  function objetosDe(c){ const L = []; if(c.cassetete || c.escudo) c.modelo.traverse(o => { if(o.isMesh && !o.isSkinnedMesh && o !== c.sombra && o.geometry) L.push(o); }); return L; }
  /* só a linha da pose nova sobe pra placa: a textura inteira tem mais de 1 MB por roupa, e mandá-la a cada pose custava 20 ms por quadro enquanto o álbum enchia */
  const _naLinha = new THREE.Vector2();
  function subirPoses(F, R){
    if(!F.novas.length) return;
    const w = F.n * 4; for(const l of F.novas){ F.umaLinha.image.data.set(F.dados.subarray(l*w, (l + 1)*w)); R.copyTextureToTexture(_naLinha.set(0, l), F.umaLinha, F.tex); }
    F.novas.length = 0;
  }
  function crescerFolha(F, T){
    const velha = T.malha, cap = T.cap ? T.cap * 2 : 64, g = new THREE.BufferGeometry(), novo = (era, d) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(cap * d), d); a.setUsage(THREE.DynamicDrawUsage); if(era) a.array.set(era.array); return a; };
    g.setAttribute('position', F.lugar); g.setAttribute('color', F.cor); g.setAttribute('aZona', F.zo); g.setIndex(T.idx);
    T.c = Array.from({length:6}, (_, k) => { const a = novo(T.c && T.c[k], 3); g.setAttribute('aC' + (k + 1), a); return a; });
    if(F.casas){ T.ca = novo(T.ca, 4); g.setAttribute('aCasas', T.ca); }
    const m = new THREE.InstancedMesh(g, F.mat, cap); m.count = 0; m.frustumCulled = false; m.name = 'bonecos-album'; m.onBeforeRender = R => subirPoses(F, R); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    if(velha){ m.instanceMatrix.array.set(velha.instanceMatrix.array); if(velha.parent) velha.parent.remove(velha); velha.dispose(); velha.geometry.dispose(); }
    T.cap = cap; T.malha = m; scene.add(m);
  }
  /* guarda a pose em que a figura está agora numa linha da textura */
  function assarPose(F, chave, c){
    const linha = F.linhas.size; if(linha >= LINHAS) return;
    c.raiz.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(c.raiz.matrixWorld).invert(), rel = c.junto.skeleton.bones.map((b, k) => new THREE.Matrix4().multiplyMatrices(inv, b.matrixWorld).multiply(F.mats[k]));
    const P = new Float32Array(F.n * 3), N = new Float32Array(F.n * 3), I = F.I, D = F.dados;
    if(F.doObjeto.length){
      const L = objetosDe(c).map(o => { let v = true; for(let q = o; q && q !== c.raiz; q = q.parent) v = v && q.visible; return v ? new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld) : null; });
      F.doObjeto.forEach(([k, x, y, z], j) => { const m = L[k], n = (F.nCorpo + j)*3; if(!m) return; _ac3.set(x, y, z).applyMatrix4(m); P[n] = _ac3.x; P[n+1] = _ac3.y; P[n+2] = _ac3.z; });      // (o guardado — o escudo de quem não o usa — vira um ponto só, no pé)
    }
    for(let n = 0; n < F.nCorpo; n++){
      const i = F.fonte[n]; _ac3.fromBufferAttribute(F.pos, i); let x = 0, y = 0, z = 0, soma = 0;
      for(let q = 0; q < 4; q++){ const w = F.sw.getComponent(i, q); if(!(w > 0)) continue; _ab3.copy(_ac3).applyMatrix4(rel[F.si.getComponent(i, q)]); x += _ab3.x*w; y += _ab3.y*w; z += _ab3.z*w; soma += w; }
      const s = 1/(soma || 1); P[n*3] = x*s; P[n*3+1] = y*s; P[n*3+2] = z*s;
    }
    for(let t = 0; t + 2 < I.length; t += 3){
      const a = I[t]*3, b = I[t+1]*3, d = I[t+2]*3, ux = P[b]-P[a], uy = P[b+1]-P[a+1], uz = P[b+2]-P[a+2], vx = P[d]-P[a], vy = P[d+1]-P[a+1], vz = P[d+2]-P[a+2], nx = uy*vz-uz*vy, ny = uz*vx-ux*vz, nz = ux*vy-uy*vx;
      for(const k of [a, b, d]){ N[k] += nx; N[k+1] += ny; N[k+2] += nz; }
    }
    /* (a normal num número só: o octaedro aberto em 1.024 × 1.024) */
    for(let n = 0, o = linha * F.n * 4; n < F.n; n++, o += 4){
      let x = N[n*3], y = N[n*3+1], z = N[n*3+2]; const s = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= s; y /= s; z /= s;
      if(z < 0){ const ox = (1 - Math.abs(y))*(x < 0 ? -1 : 1), oy = (1 - Math.abs(x))*(y < 0 ? -1 : 1); x = ox; y = oy; }
      D[o] = P[n*3]; D[o+1] = P[n*3+1]; D[o+2] = P[n*3+2]; D[o+3] = Math.round((x + 1)*511.5)*1024 + Math.round((y + 1)*511.5);
    }
    F.linhas.set(chave, linha); F.novas.push(linha);
  }
  /* EM QUE POSE ELE ESTÁ, pelo mesmo caminho de `animarDisco`. `null`: numa que o álbum não guarda (agarrado, atordoado, no tombo...) — vai com o esqueleto */
  const naPancadaria = d => d.golpe > 0 || d.apanhou > 0 || d.hostil > 0 || !!d.fugindo || !!d._cacando;
  function chaveDaPose(d, f, J){
    if(!d.vivo && !d.longe){ if(d.preso || !f.queda) return null; return f.queda.t > 0.75 || f.jazido ? 'k' + f.queda.var : null; }
    if(d.derrubado > 0 && !d.naArquibancada){ const u = d.noChao ? 0.45 : 1 - d.derrubado/(d.derrubadoDur || 2); return u > 0.2 && u < 0.6 ? 'd' + (f.quedaVar || 0) : null; }
    if(d.arremesso || d.puxando || d.comFaixa || d.sentado || d.naArquibancada || (!naPancadaria(d) && (d.festaPose || d.instrumento || d.bandeirao))
       || d.tirando || d.esquivou > 0 || d.fugaBomba || d.vibraAte > J.t || d.senteAte > J.t || d.chamou > J.t - 1.3 || J.reuniao) return null;
    if(d.atordoado > 0) return 'w' + (Math.floor(tAnim*3 + f.fase) & 3);
    if(d.segurando) return 'p' + (Math.floor(tAnim*3 + f.fase) & 1); if(d.seguradoPor) return 'q' + (Math.floor(tAnim*3 + f.fase) & 1);
    const g = f.golpe;
    if(g){
      const T = TEMPO[g.tipo], t = g.t;
      return 'g' + ({chute:'c', chuteBaixo:'b', agarrar:'a', joelhada:'j', empurrao:'e'}[g.tipo] || 's') + g.lado + (t < T[0] ? 0 : t < T[0] + T[1]*0.6 ? 1 : t < T[0] + T[1] + T[2] ? 2 : t < T[0] + T[1] + T[2] + T[3]*0.5 ? 3 : 4);
    }
    if(d.ataque) return null;
    if(f.impacto) return 'i' + (/^(chute|chuteBaixo|joelhada|empurrao)$/.test(f.impacto.tipo) ? 'c' : f.impacto.tipo === 'pedra' ? 'p' : 'h') + (f.impacto.t < 0.09 ? 0 : f.impacto.t < 0.26 ? 1 : 2);
    if(d.comemorando) return 'v' + (Math.floor(J.t*2.5 + f.fase*2) & 3);
    const v = f._vel || 0, corre = !!(d.fugindo || d._cacando), emBriga = d.golpe > 0 || d.apanhou > 0 || d.hostil > 0;
    if(!corre && v >= 9 && J.t - (d.passoDeLuta ?? -99) < 0.2) return 'l' + (Math.floor((f.cicloB || 0)*4) & 3);
    if(d.jeito && !naPancadaria(d) && !(v >= 6 && d.jeito === 'arquibancada')) return v >= 6 ? null : 'j' + d.jeito + (d.gestoForcado || '') + (Math.floor(tAnim*3.2 + f.fase*2) & 3);      // (torcendo parado: quatro instantes do gesto)
    if(v >= (emBriga ? 20 : 6)) return (corre || v > 31 ? 'c' : 'a') + (Math.floor(((f._mov && f._mov.fase) || 0)*8) & 7);
    if(d.socorrendo) return d.socorrendo.noChao ? 'x' + (Math.floor(tAnim*2.4 + f.fase) & 1) : null;
    /* (a tosse do gás e o braço na cara de quem levou cassetete, em cima da guarda) */
    if((d.apanhou > 0 || d.hostil > 0) && (d.gas > J.t || d.dispersa > J.t)) return (d.gas > J.t ? 't' : 'y') + (Math.floor(tAnim*3 + f.fase) & 1);
    if(d.apanhou > 0 || d.hostil > 0) return 'h' + (f.estilo.canhoto ? 1 : 0) + (Math.floor(J.t*1.6 + f.fase) & 1);
    return 'r' + ((d._ord || 0) & 1);
  }
  /* (a pose que serve de molde tem de estar assentada: no meio de uma mistura ela sairia meio uma, meio outra) */
  function poseAssentada(f, chave){
    if(f.dtLeve || !f._mov) return false;
    const M = f._mov, k = chave[0];
    if(k === 'a' || k === 'c') return !!(M.ativo && M.ativo.id === 'marcha' && M.peso > 0.9 && M.fade >= 1);
    if(k === 'r') return !!(M.ativo && M.ativo.id === 'parado' && M.peso > 0.93 && M.fade >= 1);
    if(k === 'w') return M.peso > 0.9 || M.peso < 0.12;
    if(k === 'v') return (!!f.provoca && f.provoca.t > 0.25 && M.peso < 0.15) || M.peso > 0.93;
    return M.peso < 0.12;
  }
  /* o relógio de quem está no álbum: o lugar, o giro, o golpe, a pancada e a passada andam em todo quadro; só a pose não se refaz */
  function passoDoAlbum(d, f, J, dt){
    if(d.derrubado > 0){ f.golpe = f.impacto = null; if(f.rumoDaPancada == null && d.caiuDe) f.rumoDaPancada = Math.atan2(d.x - d.caiuDe.x, d.y - d.caiuDe.y); } else f.rumoDaPancada = null;
    const vis = corpoNoLugar(d, f, dt, !!d.jeito && !naPancadaria(d));
    if(!d.vivo && !d.longe){ f.queda.t += dt; return vis; }
    const q = pos(vis.x, vis.y, d), v = medirVelocidade(f, q.x, q.z, dt), emBriga = d.golpe > 0 || d.apanhou > 0 || d.hostil > 0;
    f._vel = v; f._corre = !!(d.fugindo || d._cacando);
    relogioDoGolpe(f, d, dt);
    if(f.impacto){ f.impacto.t += dt; if(f.impacto.t >= f.impacto.dur) f.impacto = null; }
    const r = rumoDe(d);
    if(typeof r === 'number') f.yaw = girar(f.yaw, r, 1 - Math.exp(-dt*(emBriga ? 14 : 9))); else if(v > 4) f.yaw = girar(f.yaw, Math.atan2(f.vx, f.vz), Math.min(1, dt*10));
    f.cicloB = ((f.cicloB || 0) + dt/(0.46 - 0.12*Math.min(1, v/70))) % 1;
    const m = v/13/(f.escala || 1), M = f._mov || (f._mov = {}); M.fase = ((M.fase || 0) + Math.min(0.24, m*dt/(m > 2.4 ? 2.7 : 1.25))) % 1;
    f.bx = vis.X; f.bz = vis.Y; f.balt = d.alt; f.dtLeve = 0;
    return vis;
  }
  const _alM = new THREE.Matrix4(), _alQ = new THREE.Quaternion(), _alP = new THREE.Vector3(), _alS = new THREE.Vector3();
  /* (de longe, enquanto a fase certa não chega, serve outra do mesmo movimento) */
  function parecida(F, chave){ const m = chave.match(/^(.*?)(\d)([A-Zb]*)$/); if(!m) return undefined; for(let q = 1; q < 8; q++){ const l = F.linhas.get(m[1] + ((+m[2] + q) & 7) + m[3]); if(l !== undefined) return l; } return undefined; }
  /* desenha pelo álbum; `false`: falta a pose e ele vai com o esqueleto neste quadro */
  function porNoAlbum(d, i, J, dt, pm, longe){
    if(!simplificador || !modeloGLB || !cfg.juntarPecas) return false;
    const e = fichaDoAlbum(d, i, pm), f = e.f, F = folhas.get(e.kc), chave = F && (pm ? chaveDoPM(d, f, J) : chaveDaPose(d, f, J)), ha = chave ? F.linhas.get(chave) : undefined, linha = ha === undefined && chave ? parecida(F, chave) : ha; if(linha === undefined) return false;
    if(ha === undefined) ensaiar(d, i, J, pm);
    const vis = pm ? null : passoDoAlbum(d, f, J, dt), q = pm ? passoDoPM(d, f, J, dt) : pos(vis.X, vis.Y, d), esc = f.escala*escalaDeCima*0.86, dePe = d.vivo || d.longe;
    _alM.compose(_alP.set(q.x, q.y, q.z), _alQ.setFromAxisAngle(_my, f.yaw), _alS.set(esc, esc, esc));
    if(F.cena !== scene){ for(const T of F.lotes) if(T.malha){ if(T.malha.parent) T.malha.parent.remove(T.malha); scene.add(T.malha); } F.cena = scene; }
    const T = F.lotes[longe ? 1 : 0]; if(T.q >= T.cap) crescerFolha(F, T);
    const n = T.q++, r = e.rc;
    T.malha.setMatrixAt(n, _alM); T.c[0].setXYZ(n, Math.min(1, r[0]) + 2*linha, r[1], r[2]);
    for(let k = 1; k < 5; k++) T.c[k].setXYZ(n, r[k*3], r[k*3 + 1], r[k*3 + 2]);
    if(e.cc === undefined){ const v = e.vars.join(' '); e.cc = /bone|bandana/.test(v) ? 3 : /cabelo/.test(v) ? 0 : 6; }
    T.c[5].setXYZ(n, e.rk[e.cc], e.rk[e.cc + 1], e.rk[e.cc + 2]);
    if(T.ca && e.casas) T.ca.setXYZW(n, e.casas[0], e.casas[1], e.casas[2], e.casas[3]);
    porSombraEm(_alP, esc, dePe ? 8.5 : 13.6, dePe ? 6.5 : 8.5);
    porAnel(d, !!pm, _alP, esc);
    return true;
  }
  /* quem passou por uma pose nova com o esqueleto de verdade deixa ela no álbum */
  function guardarNoAlbum(d, i, c, J, pm){
    const e = fichaDoAlbum(d, i, pm), f = e.f, chave = pm ? chaveDoPM(d, f, J) : chaveDaPose(d, f, J); if(!chave || !c.glb || !c.nivel || !c.nivel.perto || !(pm ? f._tPM > 0.4 || chave[0] === 'm' : poseAssentada(f, chave))) return;
    let F = folhas.get(e.kc);
    const vaga = pm ? 'vezPM' : 'vez';
    if(F === undefined){ album.vez = album.vezPM = 0; F = folhaDe(e.kc, c, e.hc); if(!F){ folhas.set(e.kc, null); return; } }
    if(!F || F.linhas.has(chave)) return;
    album[vaga]--; album.poses++; assarPose(F, chave, c);
  }
  function fecharAlbum(){
    for(const F of folhas.values()) if(F) for(const T of F.lotes) if(T.malha){ const m = T.malha; m.visible = T.q > 0; m.count = T.q; if(!T.q) continue; m.instanceMatrix.needsUpdate = true; for(const a of T.c) a.needsUpdate = true; if(T.ca) T.ca.needsUpdate = true; }
  }
  /* A POSE DO PM, pelo mesmo caminho de `animarPM`: o que faz, a fase da passada, e se leva o escudo ou o cassetete erguido */
  function chaveDoPM(pm, f, J){
    if(!pm.vivo) return f.queda && f.queda.t > 0.75 ? 'k' + f.queda.var : null;
    if(pm.arremesso) return null;
    if(pm.algema && pm.algema.t > 0) return 'x' + (Math.floor(J.t*2.4 + f.fase) & 1);
    const s = pm.carga ? 'E' : pm.escudo ? 'S' : '';
    if(pm.golpe > 0) return 'm' + (pm.golpe > 0.2 ? 0 : pm.golpe > 0.1 ? 1 : 2) + s;
    const b = !pm.carga && J.pmFase === 1 && pm.cooldown <= 0 ? 'D' : pm.cooldown > 1.2 && !pm.carga ? 'b' : '';
    return (Math.hypot(f.vx || 0, f.vz || 0) / (pm.passada || 1) >= 6 ? 'a' + (Math.floor((f.ciclo || 0)/6.2832*8) & 7) : 'r') + s + b;
  }
  const poseSolta = poseNeutra();
  function passoDoPM(pm, f, J, dt){
    const q = pos(pm.x, pm.y, pm); if(!pm.vivo){ f.queda.t += dt; return q; }
    const v = medirVelocidade(f, q.x, q.z, dt);
    if(v > 4) f.yaw = girar(f.yaw, Math.atan2(f.vx, f.vz), Math.min(1, dt*8)); else if(typeof pm.rumo === 'number') f.yaw = girar(f.yaw, pm.mundo ? pm.rumo : rumoDoTabuleiro(Math.sin(pm.rumo), Math.cos(pm.rumo)), Math.min(1, dt*6));
    passo(poseSolta, f, v/(pm.passada || 1), dt, false, 6);
    return q;
  }
  const album = {vez:0, vezPM:0, poses:0};
  /* O ENSAIO: na chegada, quem só existe longe (o visitante a 200 m) passa por poses que ninguém perto da câmera faz, e o álbum nunca as teria. De cada roupa e
     movimento, um deles anda 2 s com o esqueleto de verdade e deixa as poses guardadas */
  const ensaios = new Map();
  function ensaiar(d, i, J, pm){
    if(d._ensaio > J.t && d._ensaio < J.t + 3) return true;
    let n = 0; for(const v of ensaios.values()) if(v > J.t && v < J.t + 3) n++;
    if(n >= 6) return false;                          // (poucos por vez: cada um que ensaia custa como um dos de perto)
    if(!simplificador || !cfg.juntarPecas) return false;
    const e = fichaDoAlbum(d, i, pm), k = pm ? chaveDoPM(d, e.f, J) : chaveDaPose(d, e.f, J), g = k && e.kc + '|' + k.replace(/\d(?=[A-Zb]*$)/, ''), ate = ensaios.get(g);
    if(!k || (ate > J.t && ate < J.t + 3)) return false;
    ensaios.set(g, d._ensaio = J.t + 2); return true;
  }
  function crescerFamilia(S){
    S.cap *= 2;
    S.c = S.c.map(a => { const nova = coresDaInstancia(S.cap); nova.array.set(a.array); return nova; });
    if(S.casas){ const nova = casasDaInstancia(S.cap); nova.array.set(S.casas.array); S.casas = nova; }
    for(const p of S.partes){
      const velha = p.malha, nova = malhaDePecas(p.geo, S);
      nova.instanceMatrix.array.set(velha.instanceMatrix.array);
      S.cena.remove(velha); velha.dispose();
      p.malha = nova;
    }
  }
  /* onde a roupa do boneco está no atlas: a camisa e a parte de baixo, em 0–1 */
  const casasDe = org => { const L = roupas().atlas.lado; return [org.x / L, org.y / L, org.baixo ? org.baixo.x / L : 0, org.baixo ? org.baixo.y / L : 0]; };
  function porNaFamilia(chave, c, vid, hexes, rgb, nivel, matriz, casas){
    chave += '|' + nivel;
    let S = conjuntos.get(chave);
    if(S === undefined){ if(!c) return false; S = montarFamilia(c, vid, hexes, nivel); conjuntos.set(chave, S); }
    if(!S) return false;
    if(!S.partes.length) return true;                    // (o careca: a família do cabelo dele é vazia)
    if(S.cena !== scene){ for(const p of S.partes){ S.cena.remove(p.malha); scene.add(p.malha); } S.cena = scene; }
    if(S.n >= S.cap) crescerFamilia(S);
    const n = S.n;
    if(matriz) for(const p of S.partes) p.malha.setMatrixAt(n, matriz);
    else { const ossos = c.junto.skeleton.bones; for(const p of S.partes) p.malha.setMatrixAt(n, ossos[p.osso].matrixWorld); }
    for(let k = 0; k < S.c.length; k++) S.c[k].setXYZ(n, rgb[k * 3], rgb[k * 3 + 1], rgb[k * 3 + 2]);
    if(S.casas && casas) S.casas.setXYZW(n, casas[0], casas[1], casas[2], casas[3]);
    S.n++;
    return true;
  }
  /* (na camisa de organizada, a camisa e as faixas são desenho: as três cores ficam pro punho, a gola e a ponta do punho) */
  const coresDoCorpo = (cores, org) => [cores.pele, cores.calca, cores.tenis].concat(org && org.camisa ? [cores.punho, cores.gola, cores.punho2] : [cores.camisa, cores.faixa, cores.faixa2]);
  const corpoDe = (pm, org) => pm ? 'corpo|pm' : org ? 'corpo|' + org.tipo : 'corpo';
  function porPecas(c, nivel){
    const nv = c.nivel;
    if(!simplificador || !nv || !nv.chave || !nv.perto || !c.junto || !c.junto.skeleton) return false;
    let q = nv.pecas;
    if(!q){
      const org = nv.org, cores = coresDe(nv.f, nv.pm, org), cz = new THREE.Color();
      const rgbDe = l => { const o = new Float32Array(l.length * 3); l.forEach((h, k) => { cz.set(h || '#888888'); o[k * 3] = cz.r; o[k * 3 + 1] = cz.g; o[k * 3 + 2] = cz.b; }); return o; };
      /* (o corpo: a pele, a calça, o tênis, a camisa, a faixa e a 3ª cor; o cabelo: o cabelo e o boné) */
      const hc = coresDoCorpo(cores, org), hk = [cores.cabelo, cores.bone, cores.pele, cores.luz];
      q = nv.pecas = {hc, hk, rc:rgbDe(hc), rk:rgbDe(hk),
        /* (um corpo pra todo mundo — o desenho da camisa é o do primeiro que chegou —, e um pro PM) */
        corpo: corpoDe(nv.pm, org), casas: org ? casasDe(org) : null,
        /* (cada variante ligada — o penteado, o boné — é uma família, de quem a tiver) */
        vars: [...variantesDe(nv.f, nv.pm, org)].filter(n => idsDeVariante.has(n) && !(cfg.album && /relogio|cordao|anel|pulseira/.test(n))).map(n => ({chave:'var|' + n, vid:idsDeVariante.get(n)}))};
    }
    c.raiz.updateMatrixWorld(true);
    if(!porNaFamilia(q.corpo, c, 0, q.hc, q.rc, nivel, null, q.casas)) return false;
    for(const v of q.vars) porNaFamilia(v.chave, c, v.vid, q.hk, q.rk, nivel);
    c.junto.visible = false;
    /* (a sombra da multidão é uma malha só, e só de quem está no nível de perto) */
    if(nivel < 1 || cfg.grade) porSombra(c);
    c.sombra.visible = false; c._emPecas = true;
    return true;
  }
  let sombras = null;
  const _sq = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI/2, 0, 0)), _sp = new THREE.Vector3(), _ss = new THREE.Vector3(), _sm = new THREE.Matrix4();
  function porSombra(c){ porSombraEm(c.raiz.position, c.raiz.scale.x, c.sombra.scale.x, c.sombra.scale.y); }
  function porSombraEm(r, e, sx, sy){
    if(!sombras || sombras.cena !== scene){
      if(sombras) sombras.cena.remove(sombras.malha);
      const m = new THREE.InstancedMesh(G().disco, new THREE.MeshBasicMaterial({color:0x000000, transparent:true, opacity:0.34, depthWrite:false}), MINI_MAX);
      m.count = 0; m.frustumCulled = false; m.name = 'bonecos-sombras'; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      scene.add(m);
      sombras = {malha:m, cena:scene, n:0};
    }
    if(sombras.n >= MINI_MAX) return;
    _sp.set(r.x, r.y + ALTO_DA_SOMBRA * e, r.z); _ss.set(sx * e, sy * e, 1);
    sombras.malha.setMatrixAt(sombras.n++, _sm.compose(_sp, _sq, _ss));
  }
  /* A ESTÁTUA: o boneco pequeno na tela (o dono, 13/11/2026: "visto de cima
     ainda está os bonecos antigos, vamos adicionar esse novo modelo
     intermediário [...] até quando estiver de longe"). No lugar das duas
     caixas, o mesmo modelo afinado, numa peça só e parado na pose de
     repouso — sem figura e sem pose por boneco: uma instância do corpo e
     uma de cada variante (o penteado), com as cores dele. O molde de cada
     família é uma figura montada só pra isso, na primeira vez */
  const moldes = [], semPeca = new Set();
  function moldeDe(f, pm){
    const c = construirCorpoGLB(f, pm);
    if(!c || !c.junto || !c.nivel || !c.nivel.perto) return null;
    c.raiz.updateMatrixWorld(true);
    moldes.push(c);
    return c;
  }
  function fichaDoAlbum(d, i, pm){
    let e = d._est;
    if(!e || (ROUPAS && e.v !== ROUPAS.versao)){
      const f = pm ? fichaPM(d, i) : fichaDe(d, i), org = roupaDe(f, pm), cores = coresDe(f, pm, org), cz = new THREE.Color();
      const rgbDe = l => { const o = new Float32Array(l.length * 3); l.forEach((h, k) => { cz.set(h || '#888888'); o[k * 3] = cz.r; o[k * 3 + 1] = cz.g; o[k * 3 + 2] = cz.b; }); return o; };
      const hc = coresDoCorpo(cores, org), hk = [cores.cabelo, cores.bone, cores.pele, cores.luz];
      e = d._est = {f, v: ROUPAS ? ROUPAS.versao : 0, kc: corpoDe(pm, org), casas: org ? casasDe(org) : null, hc, hk, rc:rgbDe(hc), rk:rgbDe(hk), vars:[...variantesDe(f, pm, org)]};
    }
    return e;
  }
  function porEstatua(d, q, pm, i){
    if(!simplificador || !modeloGLB || !cfg.juntarPecas) return false;
    const e = fichaDoAlbum(d, i, pm);
    const falta = k => conjuntos.get(k + '|2') === undefined;
    let c = null, tentou = false;
    const molde = () => { if(!tentou){ tentou = true; try{ c = moldeDe(e.f, pm); }catch(err){ console.warn('a estátua: '+(err && err.message)); c = null; } } return c; };
    const esc = escalaDeCima * 0.86, r = rumoDe(d);
    _mq.setFromAxisAngle(_my, typeof r === 'number' ? r : 0);
    const caido = !pm && (d.caido || d.derrubado > 0 || d.vivo === false);
    if(caido) _mq.multiply(_deitado);
    _mp.set(q.x, q.y + (caido ? 3 * esc : 0), q.z); _ms.set(esc, esc, esc);
    _mm.compose(_mp, _mq, _ms);
    const kc = e.kc;
    if(falta(kc) && !molde()){ conjuntos.set(kc + '|2', null); return false; }
    if(!porNaFamilia(kc, c, 0, e.hc, e.rc, 2, _mm, e.casas)) return false;
    for(const n of e.vars){
      if(semPeca.has(n)) continue;
      const kv = 'var|' + n;
      if(!idsDeVariante.has(n) || falta(kv)){
        molde();
        /* (a variante que o modelo não tem — ou que o molde não montou — não se tenta de novo a cada quadro) */
        if(!idsDeVariante.has(n) || !c){ semPeca.add(n); continue; }
      }
      const vid = idsDeVariante.get(n);
      if(vid) porNaFamilia(kv, c, vid, e.hk, e.rk, 2, _mm);
    }
    return true;
  }
  function fecharPecas(){
    if(conjuntos.size){ luzDasPecas(); UPC.uAtlas.value = (ROUPAS && ROUPAS.textura) || texRosto; }
    for(const S of conjuntos.values()){
      if(!S) continue;
      for(const p of S.partes){
        if(p.malha.count === 0 && S.n === 0) continue;
        p.malha.count = S.n; p.malha.instanceMatrix.needsUpdate = true;
      }
      if(S.n){ for(const a of S.c) a.needsUpdate = true; if(S.casas) S.casas.needsUpdate = true; }
    }
    if(sombras && (sombras.malha.count || sombras.n)){ sombras.malha.count = sombras.n; sombras.malha.instanceMatrix.needsUpdate = true; }
  }
  /* A MINIATURA DE PERTO (13/11/2026): a multidão que passa do teto de
     figuras (`cfg.tetoFiguras`) fica grande na tela, e a caixa lisa ali é
     um tijolo. De perto a miniatura é um bonequinho de blocos, parado: as
     pernas escuras, o tronco e os braços na cor da camisa (de cima, é o
     ombro que diz de que lado ele é) e a cabeça — três malhas
     instanciadas, 72 triângulos por boneco */
  const MINI_BLOCO = 22;
  let miniP = null;
  function juntarCaixas(lista){
    const pos = [], nor = [];
    for(const [w, h, p, x, y, z] of lista){
      const g = new THREE.BoxGeometry(w, h, p).toNonIndexed();
      g.translate(x, y + h/2, z);
      for(const v of g.attributes.position.array) pos.push(v);
      for(const v of g.attributes.normal.array) nor.push(v);
      g.dispose();
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
    return g;
  }
  function miniPertoDe(){
    if(miniP && miniP.cena === scene) return miniP;
    if(miniP) for(const m of miniP.malhas) miniP.cena.remove(m);
    const mat = cor => { const m = new THREE.MeshLambertMaterial({color:cor}); remendar(m); return m; };
    const roupa = new THREE.InstancedMesh(juntarCaixas([[10.5, 12.5, 5.6, 0, 14, 0], [3, 11.5, 3.6, -6.9, 15, 0], [3, 11.5, 3.6, 6.9, 15, 0]]), mat('#ffffff'), MINI_MAX);
    const pele = new THREE.InstancedMesh(juntarCaixas([[5.2, 6, 5.2, 0, 27.2, 0]]), mat('#ffffff'), MINI_MAX);
    const pernas = new THREE.InstancedMesh(juntarCaixas([[4.3, 14, 4.6, -2.7, 0, 0], [4.3, 14, 4.6, 2.7, 0, 0]]), mat('#262a33'), MINI_MAX);
    const malhas = [roupa, pele, pernas];
    for(const m of malhas){
      m.count = 0; m.frustumCulled = false; m.name = 'bonecos-miniatura';
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      if(m !== pernas) m.setColorAt(0, _mc.set('#ffffff'));
      scene.add(m);
    }
    miniP = {roupa, pele, pernas, malhas, cena:scene, n:0};
    return miniP;
  }
  function porMiniatura(d, q, pm, px){
    const perto = px >= MINI_BLOCO;
    const M = perto ? miniPertoDe() : miniDe();
    if(M.n >= MINI_MAX) return;
    const e = escalaDeCima * 0.86, r = rumoDe(d);
    _mq.setFromAxisAngle(_my, typeof r === 'number' ? r : 0);
    const caido = !pm && (d.caido || d.derrubado > 0 || d.vivo === false);
    if(caido) _mq.multiply(_deitado);
    _mp.set(q.x, q.y + (caido ? 3 * e : 0), q.z); _ms.set(e, e, e);
    _mm.compose(_mp, _mq, _ms);
    if(perto){
      M.roupa.setMatrixAt(M.n, _mm); M.pele.setMatrixAt(M.n, _mm); M.pernas.setMatrixAt(M.n, _mm);
      M.roupa.setColorAt(M.n, _mc.set(pm ? '#7b8290' : (d.cor || '#c0392b')));
      M.pele.setColorAt(M.n, _mc.set(pm ? '#8b93a5' : '#4a3327'));
      M.n++;
      return;
    }
    M.corpo.setMatrixAt(M.n, _mm); M.cabeca.setMatrixAt(M.n, _mm);
    M.corpo.setColorAt(M.n, _mc.set(pm ? '#7b8290' : (d.cor || '#c0392b')));
    M.cabeca.setColorAt(M.n, _mc.set(pm ? '#8b93a5' : '#3b2a21'));
    M.n++;
  }
  function fecharMiniaturas(){
    for(const [S, malhas] of [[mini, mini ? [mini.corpo, mini.cabeca] : []], [miniP, miniP ? miniP.malhas : []]]) for(const m of malhas){
      if(m.count === 0 && S.n === 0) continue;
      m.count = S.n; m.instanceMatrix.needsUpdate = true;
      if(m.instanceColor) m.instanceColor.needsUpdate = true;
    }
  }
  /* A CENA NOVA pega o atlas das roupas vazio, se ele estiver cheio: numa
     carreira são dezenas de rivais e cabem umas cinco torcidas por vez. Quem
     ficou de pé com a roupa de antes nasce de novo. */
  let cenaDasRoupas = null, versaoDasRoupas = 0;
  function conferirRoupas(J){
    if(!ROUPAS) return;
    if(cenaDasRoupas !== J){ cenaDasRoupas = J; ROUPAS.renovar(); }
    if(versaoDasRoupas === ROUPAS.versao) return;
    versaoDasRoupas = ROUPAS.versao;
    for(const [d, fg] of figuras){ scene.remove(fg.corpo.raiz); liberar(fg); figuras.delete(d); }
  }
  function atualizarCena(J, dt){
    conferirRoupas(J);
    quadroN++; tAnim += dt;
    /* (o pano de bandeirão de quem não é desenhado há alguns quadros fica escondido; o boneco nem sempre é animado em
       todo quadro, e esconder a cada quadro fazia o pano piscar) */
    for(const B of bandeiroesTodos) if(!(B.vistoEm >= quadroN - 4)) B.malha.visible = false;
    /* o cenário que tem peça viva (as portas da sede) acompanha a briga */
    if(cenarioExtra && cenarioExtra.userData.aCadaQuadro) cenarioExtra.userData.aCadaQuadro(J, dt);
    /* (`matrixWorldAutoUpdate`: antes de desenhar, o Three refaz o lugar de cada osso de cada boneco, até dos que não aparecem. Quem está em peças já refez o
       dele, e quem está no álbum não usa esqueleto: com 300 na cena eram uns 8 ms por quadro à toa — 29/12/2026) */
    for(const fg of figuras.values()){ fg.corpo.raiz.visible = false; fg.corpo.raiz.matrixWorldAutoUpdate = false; fg.viva = false; }
    if(mini && mini.cena !== scene) miniDe();
    if(mini) mini.n = 0;
    if(miniP && miniP.cena !== scene) miniPertoDe();
    if(miniP) miniP.n = 0;
    for(const S of conjuntos.values()) if(S) S.n = 0;
    for(const F of folhas.values()) if(F) for(const T of F.lotes) T.q = 0;
    if(sombras) sombras.n = 0;
    cenaJ = J; if(aneis) aneis.t.n = aneis.pm.n = 0;
    if(cfg.tetoFiguras > 0 || cfg.estatuas) pedirSimplificador();
    /* (`cfg.miniEntra`: o palco de briga deixa o boneco inteiro ir mais longe, enquanto a briga não é multidão) */
    const miniEntra = cfg.miniEntra && J.discos.length <= 120 ? cfg.miniEntra : MINI_ENTRA, miniSai = miniEntra * MINI_SAI / MINI_ENTRA;
    const C = TO.diaJogo.combate;
    const FICA = (C && C.CAIDO_FICA) || 3.0, SOME = (C && C.CAIDO_SOME) || 1.5;
    const cortar = cfg.cortarForaDaTela;
    conta.vistos = 0; conta.cortados = 0; conta.minis = 0; conta.pecas = 0; conta.album = 0;
    /* O TETO DE FIGURAS (`cfg.tetoFiguras`, dos gráficos do cenário; o dono
       joga sem placa de vídeo, 13/11/2026): a briga na rua põe uns 300
       bonecos de perto, e cada figura é uma malha com esqueleto — medido lá,
       674 mil triângulos e 2 fps. Com o teto, só as figuras mais perto do
       meio da câmera (onde está o líder) ficam de pé e animadas; o resto da
       multidão é miniatura, do tamanho que for na tela */
    let raioAlb2 = Infinity; album.vez = 3; album.vezPM = 1; cenaCheia = !!cfg.album && J.discos.length + (J.policiais || []).length > 60;
    let raioFig2 = Infinity, raioPec2 = Infinity, camX = 0, camZ = 0;
    /* NA CENA DE IMAGEM TAMBÉM (o jogo 2D, 13/11/2026): a câmera de cima é
       ortogonal e não tem "perto" — o meio é onde estão os líderes (a média
       deles), e quem passa do teto vira o boneco de peças, com a pose dele.
       Medido sem placa de vídeo, 298 bonecos na foto: 3,5 quadros por segundo
       com todo mundo em malha de esqueleto */
    const orto = !!(camNivel && camNivel.isOrthographicCamera);
    if(cfg.tetoFiguras > 0 && camNivel){
      const todos = (J.policiais && J.policiais.length) ? J.discos.concat(J.policiais) : J.discos;
      const teto = todos.length > 120 && cfg.tetoCheio ? cfg.tetoCheio : cfg.tetoFiguras;
      if(todos.length > teto){
        if(orto){
          let n = 0;
          for(const d of J.discos){ if(!d.lider || d.entrou || d.sumiu) continue; const q = pos(d.x, d.y, d); camX += q.x; camZ += q.z; n++; }
          if(n){ camX /= n; camZ /= n; } else { camX = camNivel.position.x; camZ = camNivel.position.z; }
        } else { camX = camNivel.position.x; camZ = camNivel.position.z; }
        const ds = [];
        for(const d of todos){
          if((d.entrou && !d.naArquibancada) || (d.sumiu && !d.longe)) continue;
          const q = pos(d.x, d.y, d);
          ds.push((q.x - camX) * (q.x - camX) + (q.z - camZ) * (q.z - camZ));
        }
        if(ds.length > teto){ ds.sort((a, b) => a - b); raioFig2 = ds[teto - 1]; raioPec2 = ds[Math.min(ds.length - 1, teto + (cfg.pecasPerto || PECAS_PERTO) - 1)];
          const inteiros = teto + (cfg.pecasPerto || PECAS_PERTO) + (cfg.album || 0); if(cfg.album && cfg.gravado && ds.length > inteiros + 20) raioAlb2 = ds[inteiros - 1]; }
      }
    }
    const animar = (d, i, pm) => {
      if(cortar && !naVista(d.x, d.y, d)){
        const fg = figuras.get(d);
        if(fg) fg.viva = true;            // fica na lista, fora do quadro
        conta.cortados++;
        return;
      }
      /* pequeno demais na tela: a miniatura (sem figura, sem pose) */
      let pecas = false, nivelPecas = 0;
      if(camNivel && (!orto || raioFig2 < Infinity) && (pm || !(d.lider || d.comFaixa || d.puxando))){
        const q = pos(d.x, d.y, d), px = pxNaTela(q);
        const doMeio2 = (q.x - camX) * (q.x - camX) + (q.z - camZ) * (q.z - camZ);
        const longeDoMeio = raioFig2 < Infinity && doMeio2 > raioFig2 * ((d._mini || d._pecas) ? 0.8 : 1);
        /* (as peças de perto pras PECAS_PERTO seguintes; o resto da multidão no nível mais leve) */
        /* (de cima o boneco tem uns 30 px: o nível mais leve serve pra todos) */
        nivelPecas = orto || doMeio2 > raioPec2 * (d._pecas === 2 ? 0.8 : 1) ? 1 : 0;
        /* (`cfg.semEstatua`: no estádio por dentro ninguém vira a estátua de braço cruzado, só quem tem menos que isso de altura na tela, em px — dono, 28/12/2026) */
        const viva = cfg.semEstatua && simplificador, pequeno = px < (viva ? cfg.semEstatua : d._mini ? miniSai : miniEntra);
        /* (quem passa do teto de figuras, grande na tela: o boneco de peças,
           com a pose dele; sem o simplificador, a miniatura de blocos) */
        pecas = !pequeno && longeDoMeio && !!simplificador;
        d._pecas = pecas ? nivelPecas + 1 : 0;
        /* (sem placa e com a cena cheia, o pequeno também sai do álbum, na malha mais leve: a estátua eram duas ou três peças, e parada) */
        const treina = pequeno && raioAlb2 < Infinity && d._ensaio > J.t && d._ensaio < J.t + 3;
        if(pequeno && !treina && raioAlb2 < Infinity && porNoAlbum(d, i, J, dt, pm, true)){ d._album = true; d._mini = false; const fg0 = figuras.get(d); if(fg0) fg0.viva = true; conta.vistos++; conta.album = (conta.album || 0) + 1; return; }
        if(treina || (pequeno && raioAlb2 < Infinity && simplificador && ensaiar(d, i, J, pm))){ pecas = true; nivelPecas = 1; d._pecas = 2; }
        if(!pecas && (longeDoMeio || pequeno || (cfg.nivelLeve && !viva && !pm && px < MINI_PARADO && paradoNaMultidao(d, J)))){
          d._mini = true;
          if(!porEstatua(d, q, pm, i)) porMiniatura(d, q, pm, px);
          porAnel(d, pm, q, escalaDeCima * 0.86);
          const fg0 = figuras.get(d);
          if(fg0) fg0.viva = true;         // a figura fica guardada (invisível) pra quando chegar perto
          conta.vistos++; conta.minis = (conta.minis || 0) + 1;
          return;
        }
        d._mini = false;
        if(pecas && doMeio2 > raioAlb2 * (d._album ? 0.85 : 1)){
          d._album = true;
          if(!(d._ensaio > J.t && d._ensaio < J.t + 3) && porNoAlbum(d, i, J, dt, pm, pontosDe(px) < ALBUM_LEVE)){ const fg0 = figuras.get(d); if(fg0) fg0.viva = true; conta.vistos++; conta.album = (conta.album || 0) + 1; return; }
        } else d._album = false;
      }
      if(pm) animarPM(d, i, J, dt); else animarDisco(d, i, J, dt);
      const fg = figuras.get(d);
      if(fg){
        fg.viva = true;
        if(pecas && d._album && album[pm ? 'vezPM' : 'vez'] > 0) guardarNoAlbum(d, i, fg.corpo, J, pm);
        if(pecas && porPecas(fg.corpo, nivelPecas)) conta.pecas = (conta.pecas || 0) + 1;
        else {
          fg.corpo.raiz.matrixWorldAutoUpdate = true;
          if(fg.corpo.junto) fg.corpo.junto.visible = true;
          if(fg.corpo._emPecas){ fg.corpo._emPecas = false; if(fg.corpo.sombra) fg.corpo.sombra.visible = true; }
          trocarNivel(fg.corpo, !pm && d.lider);
        }
        porAnel(d, pm, fg.corpo.raiz.position, fg.corpo.raiz.scale.x);
        if(!pm && d.lider && d.doJogador) provaDeVida(fg, d);
      }
      conta.vistos++;
    };
    J.discos.forEach((d,i)=>{
      /* (quem fugiu continua na tela: corre até o ponto dele e fica lá, combate.js `correrLonge`) */
      if((d.entrou && !d.naArquibancada) || (d.sumiu && !d.longe)) return;
      /* o ferido some depois do prazo: não anima, e a limpeza abaixo
         tira a figura da cena */
      if(d.caido && J.t - (d.caiuEm||0) >= FICA + SOME) return;
      animar(d, i, false);
    });
    (J.policiais||[]).forEach((p,i)=>animar(p, i, true));
    /* figuras que saíram da cena: some da lista, não só da tela */
    for(const [d,fg] of figuras) if(!fg.viva){ scene.remove(fg.corpo.raiz); liberar(fg); figuras.delete(d); }
    fecharMiniaturas();
    fecharPecas(); fecharAlbum();
    fecharAneis();
    projeteis(J);
    efeitosDaPM(J, dt);
    atualizarParticulas(dt);
    gradesDeFerro(J.grades);
    try{ quadroDasPecas(J, dt); }catch(e){ if(!pecas3d || !pecas3d._avisou){ if(pecas3d) pecas3d._avisou = true; console.warn('peca3d: ' + (e && e.stack)); } }
    /* o mosaico, o bandeirão, os trapos e o papel picado em 3D (festas_cena.js): o boneco antigo chamava, e este não tinha herdado a chamada (28/12/2026) */
    const FS = TO.diaJogo.festas;
    if(FS && FS.atualizar3d){ try{ FS.atualizar3d(scene, J, dt, THREE); }catch(e){ if(!FS._avisou){ FS._avisou = true; console.warn('festas3d: ' + (e && e.message)); } } }
    /* a fumaça e os fogos da torcida no jogo assistido (pirotecnia3d.js) */
    try{ quadroDaPirotecnia(scene, J, J.assistir ? TO.diaJogo.combate.cenaDaPirotecnia(J) : null); }catch(e){ console.warn('pirotecnia: ' + (e && e.message)); }
  }

  /* =======================================================
     O GÁS E A VIATURA (dono, 12/11/2026)
     O combate guarda a nuvem da bomba de efeito moral em `J.gases` e a
     viatura em `J.viatura`; aqui eles ganham corpo: a lata voando, a
     fumaça clara que cresce e some, e o carro com o giroflex piscando.
     ======================================================= */
  let carroPM = null;
  function efeitosDaPM(J, dt){
    
    for(const g of (J.gases || [])){
      if(J.t < g.nasce) continue;
      if(J.t < g.estoura){
        const k = (J.t - g.nasce)/(g.estoura - g.nasce);
        const q = pos(g.ox + (g.x - g.ox)*k, g.oy + (g.y - g.oy)*k);
        if(Math.random() < 0.6) soltar(q.x, q.y + 14 + Math.sin(k*Math.PI)*26, q.z, {dur:0.35, tam:1.6, cresce:5, cor:'#d8dcd8', alfa:0.6});
        continue;
      }
      const vida = (J.t - g.estoura)/(g.ate - g.estoura);
      /* o clarão do estouro, uma vez só */
      if(!g._clarao){ g._clarao = true; if(vida < 0.15){ const q = pos(g.x, g.y); soltar(q.x, q.y + 6, q.z, {dur:0.16, tam:10, cresce:150, cor:'#fff6dc', alfa:0.95}); } }
      if(Math.random() < (vida < 0.15 ? 1 : 0.55)*(1 - vida*0.7)){
        const a = Math.random()*6.283, r = Math.sqrt(Math.random())*g.r*(0.35 + 0.65*Math.min(1, vida*3));
        const q = pos(g.x + Math.cos(a)*r, g.y + Math.sin(a)*r);
        soltar(q.x, q.y + 3 + Math.random()*5, q.z, {vy:5 + Math.random()*5, vx:(Math.random() - 0.5)*7, vz:(Math.random() - 0.5)*7,
          dur:1.3 + Math.random()*0.9, tam:7, cresce:16, cor:'#e2e4de', alfa:0.42});
      }
    }
    const v = J.viatura, tem = !!(v && (v.chegou || v.andando) && !v.aPe && !v.semCarro);
    if(tem && !carroPM){
      const grupo = new THREE.Group(), dono = carroPM = {grupo}; scene.add(grupo);
      import('./pecas3d.js?v=8c302157ba').then(async P => {
        P.usar(THREE); await P.carregar('viatura'); if(carroPM !== dono) return;
        const c = P.peca('viatura', {rumo: -Math.PI/2, escala: 13}); grupo.add(c); dono.pecas = P; dono.carro = c;
      }).catch(e => console.error('a viatura não veio:', e));
    }
    if(carroPM){
      if(!tem){ scene.remove(carroPM.grupo); carroPM = null; }
      else {
        const q = pos(v.x, v.y), e = escalaDeCima/1.25;
        carroPM.grupo.position.set(q.x, q.y, q.z); carroPM.grupo.rotation.y = rumoDoTabuleiro(Math.sin(v.rumo), Math.cos(v.rumo)); carroPM.grupo.scale.setScalar(e);
        if(carroPM.pecas) carroPM.pecas.giroflex(carroPM.carro, J.t);
      }
    }
  }

  /* O QUE É SÓ DA FIGURA SAI DA PLACA COM ELA: os materiais clonados
     por boneco (cores da roupa, o esmaecido do caído, os dois anéis)
     ficam marcados `_propria` e são liberados aqui; geometria e
     material compartilhados (a camisa por desenho, o cache `mats`)
     ficam, porque a próxima cena usa de novo. Sem isto cada briga
     deixava uns 400 materiais na GPU do celular.
     A TEXTURA DOS OSSOS TAMBÉM (o dono, 29/09/2026: "quase todas as vezes
     que preciso abrir outro mapa devido a caravanas o jogo buga e recarrega
     automaticamente"): cada esqueleto cria a sua no primeiro quadro e o
     three.js só a devolve pra placa no `dispose` dele. Medido no dia de
     jogo fora: ~240 texturas de osso ficavam na placa por viagem (uma por
     boneco que passou pela cidade), e a conta só crescia com a viagem
     seguinte. */
  function liberar(fg){
    fg.corpo.raiz.traverse(o=>{
      const m = o.material;
      if(m && m._propria) m.dispose();
      if(o.isSkinnedMesh && o.skeleton) o.skeleton.dispose();
    });
  }

  function desenharDeCima(J, opc){
    if(!renderer || !J) return;
    ajustarResolucao(opc.dt || 0.016);
    if(!ajustarTamanho()) return;
    const dt = Math.min(0.05, opc.dt || 0.016);
    ajustarCamera(opc.escala, opc.cw, opc.ch);
    cam.updateMatrixWorld(); camNivel = cam; alturaNivel = cv.clientHeight || opc.ch || 0;
    atualizarCena(J, dt);
    renderer.render(scene, cam);
  }

  /* A VITRINE (bonecos.html): a mesma cena vista por uma câmera em
     perspectiva que gira em volta, com um chão, pra olhar o boneco de
     perto em cada estado da animação. */
  let camV=null, chaoV=null;
  function desenharVitrine(J, opc){
    if(!renderer || !J) return;
    if(!ajustarTamanho()) return;
    const dt = Math.min(0.05, opc.dt || 0.016);
    if(!camV){
      camV = new THREE.PerspectiveCamera(32, 1, 1, 4000);
      const g = G();
      chaoV = new THREE.Mesh(g.disco, mat('#4a4a46'));
      chaoV.rotation.x = -Math.PI/2; chaoV.scale.setScalar(900); chaoV.position.y = -0.2;
      scene.add(chaoV);
      const grade = new THREE.GridHelper(1800, 60, 0x6a6a64, 0x5a5a56); grade.position.y = 0.1; scene.add(grade);
      scene.background = new THREE.Color('#1c1c1a');
    }
    camV.aspect = cv.width/cv.height; camV.updateProjectionMatrix();
    const a = opc.angulo||0, dist = opc.dist||150, alvo = opc.alvo||{x:0,z:0};
    camV.position.set(alvo.x+Math.sin(a)*dist, opc.altura||55, alvo.z+Math.cos(a)*dist);
    camV.lookAt(alvo.x, opc.mira!==undefined?opc.mira:15, alvo.z);
    camNivel = null;                     // a vitrine é pra olhar de perto
    atualizarCena(J, dt);
    renderer.render(scene, camV);
  }

  function limparDeCima(){
    if(!renderer) return;
    renderer.clear();
  }

  /* =======================================================
     A FOTO DO TROFÉU (pedido do dono, 10/09/2026; refeita no mesmo
     dia depois de ver a primeira: "vamos alterar essa imagem pra ser
     uma tela vista dentro da cena que ocorreu a briga — se a TUF
     tomou a faixa no bar, os 4 membros estão dentro do bar com a
     faixa estendida, com a visão de longe, idêntica à visão do
     jogador".)
     Então a foto é a CENA: o mesmo fundo aéreo que a briga usou, a
     mesma câmera de cima (ortogonal com o cisalhamento de sempre),
     e quatro dos nossos em fila segurando o pano tomado, estendido
     na frente deles. Nada disso encosta na cena viva: o fundo sai
     num canvas 2D próprio e os bonecos num renderizador só desta
     foto, jogado fora no fim.
     `opc`: {pano, tipo:'faixa'|'bandeira', torcida:{...}, nomes:[],
             cena:'bar'|'praca'|'estadio-20'…, lado:'mandante'|…,
             largura, altura, vista}
     ======================================================= */
  /* A FOTO COM AS ROUPAS: o escudo e a letra da camisa chegam depois; a foto
     espera por eles e sai de novo (só na primeira vez de cada torcida) */
  function fotoVestida(tirar){
    if(!roupas()) return Promise.resolve(tirar());
    ROUPAS.renovar();
    return ROUPAS.comRoupas(tirar);
  }
  /* UM BONECO POSADO, solto, pra foto em 3D (briga3d.js): `montar(pose, ficha, jeitos)` mexe na pose; `maos` são os ossos das mãos, pra
     prender o pano nelas */
  function bonecoPosado(d, i, montar){
    const f = fichaDe(d, i); f.escala = 1;
    const c = construirCorpoGLB(f, false), p = poseNeutra();
    parado(p, f, 1.3 + i*0.71); montar(p, f, {torcer, provocar, sentar, falarEmPe, parado});
    aplicarPoseGLB(c, p, escalaDeCima * 0.86);
    return {raiz:c.raiz, corpo:c, maos:((c.J && c.J.mao) || []).map(j => j && j.b), soltar(){ liberar({corpo:c}); }};
  }
  const temBoneco = () => !!modeloGLB;
  function fotoDoTrofeu(opc){
    if(typeof THREE === 'undefined') return Promise.resolve(null);
    carregarGLB();
    const A = TO.diaJogo.arredores;
    const trocou = opc.cena && A && A.D && A.D.id !== opc.cena && A.usarCena;
    if(trocou) A.usarCena(opc.cena);
    /* espera o GLB e, quando a cena teve de ser trocada, a foto aérea
       dela — desenhar antes dá um fundo de malha cinza */
    const espera = ()=> new Promise(res=>{
      const t0 = Date.now();
      (function v(){
        if(modeloGLB && (!trocou || Date.now()-t0 > 900)) return res(!!modeloGLB);
        if(Date.now()-t0 > 6000) return res(!!modeloGLB);
        setTimeout(v, 120);
      })();
    });
    return espera().then(ok=>{
      if(!ok) return null;
      return fotoVestida(() => { try{ return renderizarTrofeu(opc); }catch(err){ console.warn('foto do troféu: '+err.message); return null; } });
    });
  }

  /* ONDE OS QUATRO POSAM: no meio da ação, e sempre EM FILA
     HORIZONTAL, com o pano estendido logo abaixo — é assim que uma
     foto de faixa se lê vista de cima. Procura em volta do centro da
     cena um lugar onde a fila inteira e o pano pisam chão livre; sem
     achar, encosta na parede em que a torcida estende faixa. */
  let POSE_PASSO = 30;
  const POSE_N = 4;
  /* ONDE POSAR. A foto é tirada onde o pano foi tomado, e não no meio
     geométrico dos postos de saída — no bar, essa média cai na rua ao
     lado do salão. A ordem de preferência é: a parede em que o pano do
     lado perdedor estava pendurado, depois o quartel desse lado, e só
     então o meio da briga. */
  function centrosDaPose(A, lado){
    const D = A.D, W = A.W || 1536, H = A.H || 1024, sp = D.spawns || [];
    const outro = lado === 'mandante' ? 'visitante' : 'mandante';
    const media = a => a.length
      ? {x: a.reduce((s,p)=>s+p.x,0)/a.length, y: a.reduce((s,p)=>s+p.y,0)/a.length}
      : null;
    const cs = [];
    const F = D.faixas || {};
    for(const k of Object.keys(F)){
      if(k.indexOf(outro) !== 0) continue;
      const p = F[k]; if(!p) continue;
      const d = (p.dir && (p.dir[0] || p.dir[1])) ? p.dir : [0,1];
      const n = Math.hypot(d[0], d[1]) || 1;
      cs.push({x: p.x - d[0]/n*72, y: p.y - d[1]/n*72, raio: 150});
    }
    const mo = media(sp.filter(s=>s.lado === outro));
    if(mo) cs.push({x: mo.x, y: mo.y, raio: 220});
    const mt = media(sp);
    if(mt) cs.push({x: mt.x, y: mt.y, raio: 340});
    cs.push({x: W/2, y: H/2, raio: 420});
    return cs;
  }

  function pontoDaPose(A, lado){
    const D = A.D, W = A.W || 1536, H = A.H || 1024;
    /* O SALÃO DO BAR É APERTADO: entre as mesas não cabe uma fila de
       quatro com folga. Tenta o passo cheio e a folga cheia primeiro;
       depois aperta a fila e a folga, nesta ordem, sem sair do lugar
       onde o pano estava. */
    const TENTATIVAS = [[30,9,7], [26,8,6], [22,7,5], [18,6,4]];
    for(const c of centrosDaPose(A, lado)){
      for(const [passo, rb, rp] of TENTATIVAS){
        const meia = (POSE_N-1)/2 * passo + 14;
        const cabe = (x, y) => {
          if(!A.cabe) return true;
          for(let k=0;k<POSE_N;k++){
            const ox = (k - (POSE_N-1)/2) * passo;
            if(!A.cabe(x+ox, y, rb)) return false;        // o boneco
            if(!A.cabe(x+ox, y+30, rp)) return false;     // o pano na frente
          }
          return A.cabe(x-meia, y, 5) && A.cabe(x+meia, y, 5);
        };
        for(let r=0; r<=c.raio; r+=14){
          for(let a=0; a<360; a+=12){
            const x = c.x + Math.cos(a*Math.PI/180)*r, y = c.y + Math.sin(a*Math.PI/180)*r;
            if(x < meia+10 || x > W-meia-10 || y < 60 || y > H-70) continue;
            if(!cabe(x, y)) continue;
            POSE_PASSO = passo;
            return {x, y, dir:[0,-1], t:[1,0]};
          }
        }
      }
    }
    /* nem uma fila cabe: vale a parede da faixa, como a cena manda */
    const F = D.faixas || {}, sp = D.spawns || [];
    let p = F[lado] || F[lado+'1'] || F[lado+'2'] || sp.find(x=>x.lado===lado) || sp[0] || {x:W/2, y:H/2};
    let dir = p.dir;
    if(!dir || (!dir[0] && !dir[1])){
      const dx = W/2 - p.x, dy = H/2 - p.y, n = Math.hypot(dx,dy) || 1;
      dir = [-dx/n, -dy/n];
    }
    const n = Math.hypot(dir[0], dir[1]) || 1, d = [dir[0]/n, dir[1]/n];
    let x = p.x - d[0]*46, y = p.y - d[1]*46;
    if(A.cabe && !A.cabe(x, y, 12) && A.pontoLivreMaisProximo){
      const q = A.pontoLivreMaisProximo(x, y, 12);
      if(q){ x = q.x; y = q.y; }
    }
    return {x, y, dir:d, t:[-d[1], d[0]]};
  }

  function renderizarTrofeu(opc){
    const A = TO.diaJogo.arredores;
    const W = opc.largura || 720, H = opc.altura || 405;
    const lado = opc.lado === 'visitante' ? 'visitante' : 'mandante';
    const pose = pontoDaPose(A, lado);
    const bandeira = opc.tipo === 'bandeira';
    /* a vista: quanto da cena cabe no quadro. 470 unidades é a "visão
       de longe" — o boneco sai com uns 50 px, o pano com 190 */
    const VW = opc.vista || 400, VH = VW * H / W;
    const cx = U.limitar(pose.x, VW/2, (A.W||1536) - VW/2);
    const cy = U.limitar(pose.y + 18, VH/2, (A.H||1024) - VH/2);
    const x0 = cx - VW/2, y0 = cy - VH/2, s = W/VW;

    const cv2 = document.createElement('canvas'); cv2.width = W; cv2.height = H;
    const x = cv2.getContext('2d');
    /* 1. o fundo da cena, na escala do recorte */
    /* (a faixa é estendida onde a briga foi: o fundo é o da cena de imagem dela) */
    x.save(); x.setTransform(s, 0, 0, s, -x0*s, -y0*s);
    A.desenharFundo(x);
    x.restore();

    /* 2. os bonecos, na MESMA câmera de cima da briga */
    const cvB = {width:W, height:H};   // o tamanho; o canvas é o do renderizador das fotos
    let r = null, maosCena = null;
    try{
      r = rendererDaFoto(cvB);
      r.setPixelRatio(1); r.setClearColor(0x000000, 0);
      const sc = new THREE.Scene();
      sc.add(new THREE.HemisphereLight(0xfff4e0, 0x6a5a48, 0.85));
      const sol = new THREE.DirectionalLight(0xffffff, 0.75); sol.position.set(-0.5, 1, -0.6); sc.add(sol);
      const contra = new THREE.DirectionalLight(0xa0c0ff, 0.25); contra.position.set(0.6, 0.5, 0.8); sc.add(contra);
      const camF = new THREE.OrthographicCamera(x0, x0+VW, -y0, -(y0+VH), 1, ALTURA_CAM*2);
      camF.position.set(0, ALTURA_CAM, 0); camF.up.set(0, 0, -1); camF.lookAt(0, 0, 0);
      camF.updateProjectionMatrix();
      /* o mesmo cisalhamento de `ajustarCamera`: a altura sobe na tela */
      const el = camF.projectionMatrix.elements, a = 2/(camF.top - camF.bottom);
      el[9] += a*CISALHA; el[13] += a*CISALHA*ALTURA_CAM;
      camF.projectionMatrixInverse.copy(camF.projectionMatrix).invert();
      sc.add(camF);

      const t = opc.torcida || {};
      const nomes = (opc.nomes && opc.nomes.length ? opc.nomes : ['Tico','Rafinha','Bidu','Neguinho']).slice(0,4);
      const passo = POSE_PASSO, virado = Math.atan2(pose.dir[0], pose.dir[1]);
      const ossos = [];
      nomes.forEach((nome, i)=>{
        const d = {nome:nome+'|trofeu', lado, torcida:t.id, cor:t.cor, cor2:t.cor2, cor3:t.cor3||null};
        const f = fichaDe(d, i); f.escala = 1;
        const c = construirCorpoGLB(f, false);
        const p = poseNeutra();
        /* braços BAIXOS e um pouco à frente, abertos de lado. Com o
           braço na altura do peito a mão projeta 20 unidades ACIMA dos
           pés — quase na cabeça — e o pano pendurado nela tapava o
           boneco inteiro. Baixo, a mão cai logo à frente do pé e o pano
           se estende no chão, com a torcida inteira à vista atrás. */
        p.ombro = [0.95, 0.95]; p.ombroZ = [0.55, 0.55]; p.cotovelo = [0.15, 0.15];
        p.coxa = [0.10, -0.10]; p.olhaX = -0.05;
        aplicarPoseGLB(c, p, f.escala * escalaDeCima * 0.86);
        const off = (i - (nomes.length-1)/2) * passo;
        c.raiz.position.set(pose.x + pose.t[0]*off, 0, pose.y + pose.t[1]*off);
        c.raiz.rotation.y = virado;              // de frente pro pano
        sc.add(c.raiz);
        if(c.J && c.J.mao) for(const j of c.J.mao) if(j && j.b) ossos.push(j.b);
      });
      sc.updateMatrixWorld(true);
      /* ONDE ESTÃO AS MÃOS. O pano não pode ser posto "a tantas unidades
         dos pés": o cisalhamento da câmera levanta o corpo na tela e o
         vão aparece. Projeta-se cada osso da mão pela própria câmera e
         volta-se ao espaço da cena, que é o que o desenho 2D usa. */
      if(ossos.length){
        const v = new THREE.Vector3(), ps = [];
        for(const b of ossos){
          b.getWorldPosition(v); v.project(camF);
          ps.push({x: x0 + (v.x*0.5 + 0.5)*VW, y: y0 + (-v.y*0.5 + 0.5)*VH});
        }
        let ex = 1e9, dx = -1e9, sy = 0;
        for(const q of ps){ if(q.x < ex) ex = q.x; if(q.x > dx) dx = q.x; sy += q.y; }
        maosCena = {esq: ex, dir: dx, y: sy/ps.length};
      }
      r.render(sc, camF);
      x.drawImage(r.domElement, 0, 0);
    }catch(err){ console.warn('foto do troféu (bonecos): '+err.message); }
    finally{ if(r) soltarFoto(r); }

    /* 3. O PANO NAS MÃOS, DE CABEÇA PRA BAIXO. Faixa tomada se mostra
       invertida — é assim que se exibe o troféu. Ele vai de uma mão da
       ponta à outra e pendura da linha das mãos pra baixo. */
    if(opc.pano){
      const m = maosCena;
      const comp = bandeira ? 46
                 : m ? Math.max(m.dir - m.esq + 8, 40)
                 : passoDoPano(POSE_N);
      const alt = bandeira ? 46 : comp/6*1.24;
      const cxp = m ? (m.esq + m.dir)/2 : pose.x - pose.dir[0]*16;
      const cyp = m ? m.y + alt/2       : pose.y - pose.dir[1]*16;
      x.save(); x.setTransform(s, 0, 0, s, -x0*s, -y0*s);
      x.translate(cxp, cyp);
      x.rotate(Math.atan2(pose.t[1], pose.t[0]));
      x.fillStyle = 'rgba(0,0,0,.42)';
      x.fillRect(-comp/2 + 1.5, -alt/2 + 3, comp, alt);
      x.rotate(Math.PI);                       // o troféu vai invertido
      x.drawImage(opc.pano, -comp/2, -alt/2, comp, alt);
      x.restore();
    }
    try{ return cv2.toDataURL('image/jpeg', 0.88); }catch(_){ return null; }
  }
  /* o pano acompanha a fila: quatro a 30 de distância, e uma sobra de
     cada lado pra mão segurar */
  function passoDoPano(n){ return (n-1)*POSE_PASSO + 34; }

  /* =======================================================
     A FOTO DA BRIGA (pedido do dono, 01/10/2026): a imagem do post do
     Futebol e Porrada — "bonecos da torcida vencedora batendo em
     bonecos da torcida perdedora", no lugar em que a briga foi. É a
     mesma receita da foto do troféu: o fundo aéreo da cena num canvas
     2D, os bonecos num renderizador só desta foto, a mesma câmera de
     cima. Os vencedores à esquerda, de frente pros perdedores, no pico
     do golpe (soco ou chute, pelo repertório de cada um); os perdedores
     à direita, um no chão, um se cobrindo, um cambaleando.
     A cena no ar é trocada só pra desenhar e volta logo depois; com
     uma briga rodando, nada é feito (a cena viva não pode mudar).
     `opc`: {cena, vencedor:{id,cor,cor2,cor3}, perdedor:{…}, pares,
             largura, altura, vista, semente}
     ======================================================= */
  function fotoDaBriga(opc){
    if(typeof THREE === 'undefined') return Promise.resolve(null);
    const P = TO.diaJogo.ponte;
    if(P && P.rodando) return Promise.resolve(null);
    carregarGLB();
    const A = TO.diaJogo.arredores;
    if(!A || !A.usarCena) return Promise.resolve(null);
    const espera = ()=> new Promise(res=>{
      const t0 = Date.now();
      (function v(){
        if(modeloGLB) return res(true);
        if(Date.now()-t0 > 6000) return res(false);
        setTimeout(v, 120);
      })();
    });
    return espera().then(ok=>{
      if(!ok || (P && P.rodando)) return null;
      const antes = A.D && A.D.id;
      const trocou = opc.cena && A.D && A.D.id !== opc.cena;
      if(trocou) A.usarCena(opc.cena);
      /* a foto aérea da cena nova ainda pode estar chegando */
      const fundo = ()=> new Promise(res=>{
        const t0 = Date.now();
        (function v(){
          if(A.imagemOk || !A.D.imagem || Date.now()-t0 > 2500) return res();
          setTimeout(v, 80);
        })();
      });
      return fundo().then(()=>{
        /* (a briga que começou no meio da espera fica com a cena) */
        const tirar = () => { if(P && P.rodando) return null; try{ return renderizarBriga(opc); }catch(err){ console.warn('foto da briga: '+err.message); return null; } };
        return fotoVestida(tirar).then(url => {
          if(trocou && !(P && P.rodando)) A.usarCena(antes || 'arredores');
          return url;
        });
      });
    });
  }

  /* o lugar da foto: perto do meio da briga, onde os pares cabem em pé */
  /* os pares lado a lado, na largura do quadro 2:1: o meio da foto
     é o que sobra entre a manchete de cima e os números de baixo */
  const PAR_DX = 74;
  const parOffset = (i, pares) => ({dx:(i - (pares-1)/2) * PAR_DX, dy:(i%2 ? 7 : -5)});
  function pontoDaBriga(A, pares){
    const W = A.W || 1536, H = A.H || 1024;
    const cabe = (x, y)=>{
      if(!A.cabe) return true;
      for(let i=0;i<pares;i++){
        const o = parOffset(i, pares);
        if(!A.cabe(x+o.dx-18, y+o.dy, 8) || !A.cabe(x+o.dx+16, y+o.dy, 8) || !A.cabe(x+o.dx+30, y+o.dy, 6)) return false;
      }
      return true;
    };
    for(const c of centrosDaPose(A, 'mandante')){
      for(let r=0; r<=c.raio; r+=14){
        for(let a=0; a<360; a+=15){
          const x = c.x + Math.cos(a*Math.PI/180)*r, y = c.y + Math.sin(a*Math.PI/180)*r;
          if(x < 80 || x > W-80 || y < 80 || y > H-80) continue;
          if(cabe(x, y)) return {x, y};
        }
      }
    }
    return {x:W/2, y:H/2};
  }

  function renderizarBriga(opc){
    const A = TO.diaJogo.arredores;
    const W = opc.largura || 800, H = opc.altura || 400;
    const pares = Math.max(1, Math.min(4, opc.pares || 3));
    const c0 = pontoDaBriga(A, pares);
    const VW = opc.vista || (pares * PAR_DX + 70), VH = VW * H / W;
    /* o grupo na faixa livre do cartaz — abaixo das torcidas, acima da
       manchete e dos números —, um pouco acima do meio do quadro */
    const cx = U.limitar(c0.x + 4, VW/2, (A.W||1536) - VW/2);
    const cy = U.limitar(c0.y + VH*0.07, VH/2, (A.H||1024) - VH/2);
    const x0 = cx - VW/2, y0 = cy - VH/2, s = W/VW;

    const cv2 = document.createElement('canvas'); cv2.width = W; cv2.height = H;
    const x = cv2.getContext('2d');
    x.save(); x.setTransform(s, 0, 0, s, -x0*s, -y0*s);
    A.desenharFundo(x);
    x.restore();

    const cvB = {width:W, height:H};   // o tamanho; o canvas é o do renderizador das fotos
    let r = null;
    try{
      r = rendererDaFoto(cvB);
      r.setPixelRatio(1); r.setClearColor(0x000000, 0);
      const sc = new THREE.Scene();
      sc.add(new THREE.HemisphereLight(0xfff4e0, 0x6a5a48, 0.85));
      const sol = new THREE.DirectionalLight(0xffffff, 0.75); sol.position.set(-0.5, 1, -0.6); sc.add(sol);
      const contra = new THREE.DirectionalLight(0xa0c0ff, 0.25); contra.position.set(0.6, 0.5, 0.8); sc.add(contra);
      const camF = new THREE.OrthographicCamera(x0, x0+VW, -y0, -(y0+VH), 1, ALTURA_CAM*2);
      camF.position.set(0, ALTURA_CAM, 0); camF.up.set(0, 0, -1); camF.lookAt(0, 0, 0);
      camF.updateProjectionMatrix();
      const el = camF.projectionMatrix.elements, a = 2/(camF.top - camF.bottom);
      el[9] += a*CISALHA; el[13] += a*CISALHA*ALTURA_CAM;
      camF.projectionMatrixInverse.copy(camF.projectionMatrix).invert();
      sc.add(camF);

      const sem = String(opc.semente || '');
      const boneco = (t, lado, i, papel)=>{
        const d = {nome:`${sem}|${papel}|${i}`, lado, torcida:t.id, cor:t.cor, cor2:t.cor2, cor3:t.cor3||null};
        const f = fichaDe(d, i); f.escala = 1;
        f.varianteForcada = dado(`${sem}|${papel}|var|${i}`, 3);
        const c = construirCorpoGLB(f, false);
        return {f, c};
      };
      for(let i=0;i<pares;i++){
        const o = parOffset(i, pares), ox = o.dx, oy = o.dy;
        /* o vencedor, no pico do golpe */
        const v = boneco(opc.vencedor || {}, 'mandante', i, 'v');
        const pv = poseNeutra();
        const chute = i === 1 && pares > 1;
        const at = chute ? {tipo:'chute', dur:0.58, impacto:0.28} : {tipo:'soco', dur:0.36, impacto:0.15};
        const pico = Math.min(0.6, Math.max(0.3, at.impacto/at.dur + 0.06));
        at.t = pico * at.dur; at.bateu = false;
        lutar(pv, v.f, {ataque:at}, 0, 0.4 + i*0.37);
        aplicarPoseGLB(v.c, pv, v.f.escala * escalaDeCima * 0.86);
        v.c.raiz.position.set(c0.x + ox - 16, 0, c0.y + oy);
        v.c.raiz.rotation.y = Math.PI/2;           // de frente pra direita
        sc.add(v.c.raiz);
        /* o perdedor: no chão, se cobrindo ou cambaleando */
        const d = boneco(opc.perdedor || {}, 'visitante', i, 'p');
        const pd = poseNeutra();
        const jeito = i % 3;
        if(jeito === 0){ d.f.jazido = 0; cair(pd, d.f, 2); }
        else if(jeito === 1) cobrirSe(pd, d.f, 0.6 + i);
        else cambalear(pd, d.f, 0.9 + i);
        aplicarPoseGLB(d.c, pd, d.f.escala * escalaDeCima * 0.86);
        d.c.raiz.position.set(c0.x + ox + (jeito === 0 ? 24 : 15), 0, c0.y + oy);
        d.c.raiz.rotation.y = -Math.PI/2 + (jeito === 1 ? 0.5 : 0);   // de frente pro vencedor
        sc.add(d.c.raiz);
      }
      sc.updateMatrixWorld(true);
      r.render(sc, camF);
      x.drawImage(r.domElement, 0, 0);
    }catch(err){ console.warn('foto da briga (bonecos): '+err.message); }
    finally{ if(r) soltarFoto(r); }
    try{ return cv2.toDataURL('image/jpeg', 0.86); }catch(_){ return null; }
  }

  /* =======================================================
     A FOTO DO POST (pedido do dono, 04/10/2026: "imagens de ações dos
     bonecos da torcida no fundo condizentes com o sentido da postagem…
     no post da resenha, os membros no fundo na casa com piscina. Na
     treta vencida, os membros rivais caídos. Crie também da
     faixa/bandeira tomada com os membros estendendo a faixa de cabeça
     pra baixo"). O mesmo fotógrafo da briga (`fotoDaBriga`): a cena de
     cima, o chão da cena e os bonecos GLB numa pose parada. O que muda
     é o roteiro — `opc.grupos`, cada um com a torcida (cores), quantos
     e o JEITO:
       festa    · torcendo, em duas fileiras (jogo, vitória, caravana)
       resenha  · numa roda, uns sentados no chão, uns de pé conversando
       gaba     · de pé, provocando (quem venceu a treta)
       caido    · no chão, na frente de quem venceu
       protesto · braços pra cima e apontando (cobrança, protesto)
       bonde    · chamando pra briga (o recado da treta)
       faixa    · em fila, os braços pra frente, segurando o pano
     `opc.faixa` (um canvas) vai estendido na frente de quem segura, DE
     CABEÇA PRA BAIXO, na altura do peito. Retrato 4:5 por padrão.
     ======================================================= */
  const JEITOS = {
    festa:   n => Array.from({length:n}, (_, i) => i < 4
               ? {dx:(i - 1.5)*21, dy:6} : {dx:(i - 4 - (Math.min(n, 7) - 5)/2)*21, dy:-10}),
    resenha: n => Array.from({length:n}, (_, i) => { const a = i/n*Math.PI*2 + 0.4;
               return {dx:Math.cos(a)*30, dy:Math.sin(a)*14, olha:-a + Math.PI/2}; }),
    gaba:    n => Array.from({length:n}, (_, i) => ({dx:(i - (n-1)/2)*26, dy:-8})),
    caido:   n => Array.from({length:n}, (_, i) => ({dx:(i - (n-1)/2)*26 + 9, dy:0})),
    protesto:n => Array.from({length:n}, (_, i) => ({dx:((i%3) - 1)*22 + (i >= 3 ? 11 : 0), dy:i >= 3 ? -10 : 6})),
    bonde:   n => Array.from({length:n}, (_, i) => ({dx:(i - (n-1)/2)*21, dy:(i%2 ? -7 : 4)})),
    faixa:   n => Array.from({length:n}, (_, i) => ({dx:(i - (n-1)/2)*19, dy:0}))
  };
  function poseDoJeito(jeito, f, i, sem){
    const p = poseNeutra(), t = 1.3 + i*0.71;
    if(jeito === 'festa'){
      f.varianteForcada = i % 3; f.tGesto = 9;
      f.gesto = [2, 0, 1, 4, 2, 0, 1][i % 7];
      torcer(p, f, t, 0);
    } else if(jeito === 'resenha'){
      if(i % 3 === 0){ f.varianteForcada = i % 2 ? 1 : 2; sentar(p, f, t); p.ombro = [0.2, -0.6]; p.cotovelo = [-0.4, -1.4]; }
      else if(i % 3 === 1) falarEmPe(p, f, t);
      else { f.tGesto = 9; f.gesto = 1; torcer(p, f, t, 0); }
    } else if(jeito === 'gaba' || jeito === 'bonde'){
      f.provoca = {t:0.5, dur:1, tipo: jeito === 'bonde' ? [0, 1, 7][i % 3] : [4, 6, 3, 7, 2][i % 5]};
      provocar(p, f, t, 0);
    } else if(jeito === 'caido'){
      f.jazido = [0, 2, 1][i % 3]; f.jazidoLado = i % 2 ? 1 : -1; f.queda = null;
      cair(p, f, 2);
    } else if(jeito === 'protesto'){
      if(i % 2){ f.provoca = {t:0.5, dur:1, tipo:7}; provocar(p, f, t, 0); }
      else { f.tGesto = 9; f.gesto = 4; torcer(p, f, t, 0); }
    } else if(jeito === 'faixa'){
      parado(p, f, t);
      p.ombro = [-1.25, -1.25]; p.ombroZ = [0.18, 0.18]; p.cotovelo = [-0.35, -0.35]; p.maoZ = [0.2, 0.2]; p.punho = [1, 1];
      p.inclina = -0.04; p.olhaX = -0.1;
    } else parado(p, f, t);
    return p;
  }
  function pontoDoGrupo(A, offs){
    const W = A.W || 1536, H = A.H || 1024;
    const cabe = (x, y) => !A.cabe || offs.every(o => A.cabe(x + o.dx, y + o.dy, 7));
    for(const c of centrosDaPose(A, 'mandante')){
      for(let r = 0; r <= c.raio; r += 14)
        for(let a = 0; a < 360; a += 20){
          const x = c.x + Math.cos(a*Math.PI/180)*r, y = c.y + Math.sin(a*Math.PI/180)*r;
          if(x < 120 || x > W-120 || y < 120 || y > H-120) continue;
          if(cabe(x, y)) return {x, y};
        }
    }
    return {x:W/2, y:H/2};
  }
  function renderizarCena(opc){
    const A = TO.diaJogo.arredores;
    const W = opc.largura || 640, H = opc.altura || 800;
    /* os grupos, um atrás do outro: cada um com o deslocamento dele */
    const pos = [];
    let base = 0;
    for(const g of (opc.grupos || [])){
      const offs = (JEITOS[g.jeito] || JEITOS.festa)(Math.max(1, Math.min(8, g.n || 4)));
      for(let i = 0; i < offs.length; i++) pos.push({g, i, dx:offs[i].dx + (g.dx || 0), dy:offs[i].dy + (g.dy || 0), olha:offs[i].olha});
      base++;
    }
    if(!pos.length) return null;
    const c0 = pontoDoGrupo(A, pos);
    const minX = Math.min(...pos.map(p => p.dx)), maxX = Math.max(...pos.map(p => p.dx));
    const VW = opc.vista || Math.max(94, (maxX - minX) + 46), VH = VW * H / W;
    /* a foto do post vê mais de lado que a da briga: o corpo inteiro, não
       só a cabeça de cima */
    const CIS = opc.cisalha || 0.95;
    /* o grupo um pouco abaixo do meio do quadro: em cima vai o título */
    const cx = U.limitar(c0.x + (minX + maxX)/2, VW/2, (A.W||1536) - VW/2);
    const cy = U.limitar(c0.y - VH*(opc.subir != null ? opc.subir : 0.25), VH/2, (A.H||1024) - VH/2);
    const x0 = cx - VW/2, y0 = cy - VH/2, s = W/VW;

    const cv2 = document.createElement('canvas'); cv2.width = W; cv2.height = H;
    const x = cv2.getContext('2d');
    x.save(); x.setTransform(s, 0, 0, s, -x0*s, -y0*s);
    A.desenharFundo(x);
    x.restore();

    const cvB = {width:W, height:H};
    let r = null;
    try{
      r = rendererDaFoto(cvB);
      r.setPixelRatio(1); r.setClearColor(0x000000, 0);
      const sc = new THREE.Scene();
      sc.add(new THREE.HemisphereLight(0xfff4e0, 0x6a5a48, 0.85));
      const sol = new THREE.DirectionalLight(0xffffff, 0.75); sol.position.set(-0.5, 1, -0.6); sc.add(sol);
      const contra = new THREE.DirectionalLight(0xa0c0ff, 0.25); contra.position.set(0.6, 0.5, 0.8); sc.add(contra);
      const camF = new THREE.OrthographicCamera(x0, x0+VW, -y0, -(y0+VH), 1, ALTURA_CAM*2);
      camF.position.set(0, ALTURA_CAM, 0); camF.up.set(0, 0, -1); camF.lookAt(0, 0, 0);
      camF.updateProjectionMatrix();
      const el = camF.projectionMatrix.elements, a = 2/(camF.top - camF.bottom);
      el[9] += a*CIS; el[13] += a*CIS*ALTURA_CAM;
      camF.projectionMatrixInverse.copy(camF.projectionMatrix).invert();
      sc.add(camF);
      const sem = String(opc.semente || '');
      /* de trás pra frente na tela: quem está mais embaixo cobre quem está em cima */
      for(const q of pos.slice().sort((a2, b2) => a2.dy - b2.dy)){
        const t = q.g.t || {};
        const d = {nome:`${sem}|${q.g.jeito}|${t.id}|${q.i}`, lado:'mandante', torcida:t.id, cor:t.cor, cor2:t.cor2, cor3:t.cor3||null};
        const f = fichaDe(d, q.i); f.escala = 1;
        f.varianteForcada = dado(`${sem}|${q.g.jeito}|var|${q.i}`, 3);
        const c = construirCorpoGLB(f, false);
        /* a sombra de pé vista de lado vira um disco escuro no chão: miúda
           e clara, e nenhuma em quem está deitado */
        if(c.sombra){
          if(q.g.jeito === 'caido') c.sombra.visible = false;
          else { c.sombra.scale.set(5, 3, 1); c.sombra.material.opacity = 0.16; }
        }
        const p = poseDoJeito(q.g.jeito, f, q.i, sem);
        aplicarPoseGLB(c, p, f.escala * escalaDeCima * 0.86);
        c.raiz.position.set(c0.x + q.dx, 0, c0.y + q.dy);
        /* de frente pra câmera (que olha de baixo pra cima da tela), com
           um giro de cada um; na roda, pro meio; caído, de lado */
        c.raiz.rotation.y = q.olha != null ? q.olha
          : q.g.jeito === 'caido' ? (q.i % 2 ? 1.2 : -1.9)
          : (dado(`${sem}|gira|${q.i}`, 7) - 3) * 0.12 + (q.g.vira || 0);
        sc.add(c.raiz);
      }
      sc.updateMatrixWorld(true);
      r.render(sc, camF);
      x.drawImage(r.domElement, 0, 0);
      /* a faixa tomada: na frente de quem segura, de cabeça pra baixo */
      const fx = opc.faixa;
      const quem = pos.filter(q => q.g.jeito === 'faixa');
      if(fx && fx.width && quem.length){
        const tela = (wx, wz) => [(wx - x0)*s, (wz - y0)*s];
        const xs = quem.map(q => c0.x + q.dx), zz = c0.y + quem[0].dy;
        const [ax, ay] = tela(Math.min(...xs) - 10, zz), [bx] = tela(Math.max(...xs) + 10, zz);
        /* a altura de um boneco na tela: o corpo sobe com a cisalha */
        const alt = 31 * CIS * s * escalaDeCima;
        const larg = bx - ax;
        const prop = fx.width / fx.height;
        let fw = larg, fh = larg / prop;
        if(fh > alt*0.62){ fh = alt*0.62; fw = fh*prop; }
        const fxc = (ax + bx)/2, fyc = ay - alt*0.42;
        x.save();
        x.translate(fxc, fyc); x.rotate(Math.PI + (dado(`${sem}|tor`, 5) - 2)*0.012);
        x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 8*s/3; x.shadowOffsetY = -3;
        x.drawImage(fx, -fw/2, -fh/2, fw, fh);
        x.restore();
      }
    }catch(err){ console.warn('foto do post (bonecos): '+err.message); }
    finally{ if(r) soltarFoto(r); }
    try{ return cv2.toDataURL('image/jpeg', 0.84); }catch(_){ return null; }
  }
  function fotoDaCena(opc){
    if(typeof THREE === 'undefined') return Promise.resolve(null);
    const P = TO.diaJogo.ponte;
    if(P && P.rodando) return Promise.resolve(null);
    carregarGLB();
    const A = TO.diaJogo.arredores;
    if(!A || !A.usarCena) return Promise.resolve(null);
    const espera = ()=> new Promise(res=>{
      const t0 = Date.now();
      (function v(){
        if(modeloGLB) return res(true);
        if(Date.now()-t0 > 6000) return res(false);
        setTimeout(v, 120);
      })();
    });
    return espera().then(ok=>{
      if(!ok || (P && P.rodando)) return null;
      const antes = A.D && A.D.id;
      const trocou = opc.cena && A.D && A.D.id !== opc.cena;
      if(trocou) A.usarCena(opc.cena);
      const fundo = ()=> new Promise(res=>{
        const t0 = Date.now();
        (function v(){
          if(A.imagemOk || !A.D.imagem || Date.now()-t0 > 2500) return res();
          setTimeout(v, 80);
        })();
      });
      return fundo().then(()=>{
        /* (a briga que começou no meio da espera fica com a cena) */
        const tirar = () => { if(P && P.rodando) return null; try{ return renderizarCena(opc); }catch(err){ console.warn('foto do post: '+err.message); return null; } };
        return fotoVestida(tirar).then(url => {
          if(trocou && !(P && P.rodando)) A.usarCena(antes || 'arredores');
          return url;
        });
      });
    });
  }


  /* =======================================================
     MODO CONVIDADO — a cena é de outro desenhista

     No jogo este módulo é dono de tudo: renderizador, câmera, luz
     e cena, desenhando num canvas transparente por cima do 2D. No
     estádio o dono é `estadio3d.js`, que tem sol, mapa de sombra,
     arquibancada e câmera de ombro. Então aqui só se entra na cena
     que já existe e se devolve o atualizador — nenhuma luz,
     nenhuma câmera, nenhum `render`.
     ======================================================= */
  function entrarEm(cenaDoDono, opc){
    opc = opc || {};
    scene = cenaDoDono;
    if(opc.pos) pos = opc.pos;
    if(opc.escala) escalaDeCima = opc.escala;
    cfg.chaoDaGrade = opc.chaoDaGrade || null;
    sombraDeLuz = !!opc.sombra;
    noQuadroExterno = opc.noQuadro || null;
    rumoDe = opc.rumo || (d => d.rumo);
    rumoDoTabuleiro = opc.rumoDoTabuleiro || ((vx, vy) => Math.atan2(vx, vy));
    escalaDoTabuleiro = opc.escalaDoTabuleiro || (() => 1);
    /* a resolução adaptativa é do canvas de quem é dono do
       renderizador; aqui ela não tem o que ajustar */
    cfg.resolucaoAdaptativa = false;
    for(const m of [matVertices, matVerticesTransp, matCamisaVC, matJunto, matJuntoRosto, ...mats.values()]) remendar(m);
    if(ROUPAS && ROUPAS.material) remendar(ROUPAS.material);
    if(modeloGLB) modeloGLB.traverse(o => { if(o.isMesh) remendar(o.material); });
    if(modeloLonge) modeloLonge.traverse(o => { if(o.isMesh) remendar(o.material); });
    figuras.clear(); projMeshes.clear(); gradeMeshes.clear();
    limparBandeiroes();
    ativo = true;
    carregarGLB();
    /* o nível de cada boneco sai da câmera de quem é dono dela: `opc.camera`
       e `opc.alturaTela()` (a altura da tela em pixels CSS); sem elas, todo
       mundo no nível de perto */
    const camDono = opc.camera || null, alturaDono = opc.alturaTela || (() => window.innerHeight);
    return {
      atualizar: (J, dt) => {
        camNivel = camDono; alturaNivel = camDono ? alturaDono() : 0;
        if(camDono) camDono.updateMatrixWorld();
        return atualizarCena(J, Math.min(0.05, dt || 0.016));
      },
      /* trocar de cena joga fora as figuras: sem isso o primeiro
         quadro da cena nova acha que todo mundo andou quinhentos
         pixels e a multidão inteira nasce em pose de corrida */
      limpar(){
        for(const [d,fg] of figuras){ scene.remove(fg.corpo.raiz); liberar(fg); figuras.delete(d); }
        if(mini){ mini.n = 0; mini.corpo.count = 0; mini.cabeca.count = 0; }
        if(miniP){ miniP.n = 0; for(const m of miniP.malhas) m.count = 0; }
        for(const S of conjuntos.values()) if(S){ S.n = 0; for(const q of S.partes) q.malha.count = 0; }
        if(sombras){ sombras.n = 0; sombras.malha.count = 0; }
      },
      get comModelo(){ return !!modeloGLB; },
      get quantas(){ return figuras.size; },
      /* (pro teste: ferramentas/testar.mjs, o presidente tapado) */
      get _dbg(){ return {figuras, prova, geomJuntas, guardar, conjuntos, folhas, album, chaveDoPM, chaveDaPose, poseAssentada, cfg}; },
      get conta(){ return conta; },
      get estatMalha(){ return estatMalha; },
      get niveis(){ return niveis(); }
    };
  }
  /* quantos bonecos estão em cada nível, e os triângulos deles */
  function niveis(){
    const r = {perto:0, longe:0, triangulos:0, comLonge: !!modeloLonge};
    for(const fg of figuras.values()){
      const j = fg.corpo.junto;
      if(!j || !fg.corpo.raiz.visible) continue;
      if(fg.corpo.nivel && fg.corpo.nivel.eLonge) r.longe++; else r.perto++;
      r.triangulos += triangulosDe(j.geometry);
    }
    return r;
  }

  /* o contexto deste canvas caiu e não voltou: quem monta troca o canvas (main.js, 02/10/2026) */
  function perdeu(canvas){ return !!(renderer && cv === canvas && !ativo); }

export { montar, desenharDeCima, desenharVitrine, limparDeCima, entrarEm, bonecoPosado, temBoneco, fotoVestida, fotoDoTrofeu, fotoDaBriga, fotoDaCena, perdeu, porCenario,
         paletaDaCena, anelDe, desenhoDaTorcida, DESENHOS, estudo, cfg };
export const bonecos = {
  get escala(){ return escalaDeCima; }, set escala(v){ escalaDeCima = v; },
  get ativo(){ return ativo; },
  get comModelo(){ return !!modeloGLB; },
  get estatMalha(){ return estatMalha; },
  get niveis(){ return niveis(); },
  get _dbg(){ return {scene, cam, camV, renderer, figuras, modeloGLB}; }
};
