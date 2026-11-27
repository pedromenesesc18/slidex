// Slidex · mundo 3D persistente — template.
// Uma cena atrás da aula inteira; cada slide é uma TOMADA (data-shot) e a troca de slide vira
// um voo de câmera. Copie para <deck>/assets/mundo.js, troque as peças e as tomadas.
//
// O VERBO É SEU. Este exemplo usa "montar" (peças com dois estados, separada ↔ montada, uma
// sequência por clique) só porque é o mais curto de mostrar. A máquina (tomadas, voo, passos,
// api.busy, rótulos, QA) serve a qualquer verbo; troque o bloco "estado + tweens" pelo do assunto:
//  - PROJETAR: uma fonte, um objeto e um plano receptor; a sombra/imagem no plano é a mesma
//    geometria projetada (matriz de projeção ou malha achatada no plano), e mover a fonte muda a
//    projeção ao vivo. Raios = linhas da fonte às bordas do objeto.
//  - CORTAR: material com clippingPlanes (renderer.localClippingEnabled = true) + uma "tampa" no
//    plano do corte (malha do contorno da seção, ou stencil); um plano por clique (axial,
//    coronal…) e o resto esmaecido. Ver por dentro sem explodir o objeto.
//  - PERCORRER: um caminho (CatmullRomCurve3) e um marcador que anda nele (getPointAt(t)); a
//    câmera pode seguir o marcador. Fluxo, trajeto, um instrumento descendo por um canal.
//  - ABRIR / PERFURAR: discard no shader (ponto dentro do contorno da abertura) + paredes
//    extrudadas do mesmo contorno; o furo é geometria do objeto, não um disco pintado em cima.
//  - ACUMULAR / CLASSIFICAR: muitas instâncias (InstancedMesh: voxels, pontos, moedas) com cor
//    e posição por estado; um passo recolore ou reorganiza o conjunto.
//  - TRANSFORMAR / DEFORMAR: malha deformada na CPU (posições recalculadas por quadro) ou
//    morphTargets entre duas formas do mesmo objeto.
//  - REVELAR / DESTACAR (inspecionar uma parte por passo): MATERIAL PRÓPRIO por parte e uma chave
//    por parte no estado (0 apagada · 1 acesa); no onFrame, m.emissive.copy(corDestaque) e
//    m.emissiveIntensity = 0.6 * v (ou cor/opacidade das outras caindo) — sem mover nada:
//      const destaque = { tubete: 0, rolha: 0 };   // alvo(): destaque.rolha = step === 2 ? 1 : 0
//      PARTES.rolha.material.emissive.set('#ffb000'); PARTES.rolha.material.emissiveIntensity = 0.6 * destaque.rolha;
//  - GIRAR (no próprio eixo, para mostrar o outro lado ou a hélice): a peça dentro de um Group
//    com a origem NO EIXO da peça; gire o grupo (grupo.rotation.y = 2π·v), nunca a malha fora do
//    eixo (ela "orbita" em vez de girar). Peça de revolução deitada: rotation.z = π/2 no grupo de
//    fora, giro no grupo de dentro.
//  - CORTE 3/4 (ver por dentro sem perder a forma): dois clippingPlanes no material
//    (clipIntersection: true) tiram um quarto; duas "tampas" (planos do contorno da seção, ou
//    a mesma geometria com side: BackSide em cor sólida) fecham as faces cortadas:
//      renderer.localClippingEnabled = true;
//      const cortes = [new THREE.Plane(new THREE.Vector3(-1, 0, 0), 0), new THREE.Plane(new THREE.Vector3(0, 0, -1), 0)];
//      const mat = new THREE.MeshStandardMaterial({ color, clippingPlanes: cortes, clipIntersection: true, side: THREE.DoubleSide });
//  - OBJETO-PONTE (o mesmo objeto atravessa os slides e muda de lugar NA COMPOSIÇÃO de cada um:
//    centro na capa, ao lado do texto, pousado num card): a câmera fica parada e o OBJETO voa.
//    Cada slide marca onde ele fica com uma caixa vazia <div data-world-ancora style="left…;
//    top…; width…; height…"></div>, e a cena pergunta ao engine:
//      const REF = camera.clone();            // câmera de referência parada (a real pode mergulhar)
//      const box = api.anchor(slide);         // { x, y, w, h, cx, cy } em px do slide
//      api.fit(box, raio, { camera: REF, out: alvo });   // ponto 3D onde um objeto de raio `raio`
//                                             // aparece no centro da caixa, com o diâmetro dela
//    e no onFrame leva a posição até o alvo com uma MOLA (sai devagar, acelera, assenta), girando
//    sempre (o objeto continua vivo). Pouso: comece o voo acima da âncora (api.fit de uma caixa
//    deslocada para cima). Vista explodida: a pose do objeto (acervo: dente.pose('explodido')),
//    com o raio da pose explodida. FUNDO CONTÍNUO: data-world-fundo="#hex" em cada slide do
//    mundo; o engine leva a cor de um slide ao outro e a cena lê api.background a cada quadro
//    (pinte o fundo da cena com ela). ENTRAR NO OBJETO: um <i data-portal> preso a uma parte
//    (api.label) + data-transition="portal" no slide seguinte; nesse slide (opaco, com data-shot)
//    a câmera anda pelo raio câmera → parte SEM GIRAR (a parte fica no mesmo ponto da tela,
//    onde o portal abre). Exemplo completo: skills/slidex-design/references/pensamento-cinematico.md
//    ("Objeto-ponte").
// O material também é do assunto: vidro com fresnel quando o interior importa, opaco fosco quando
// a forma importa, traço/desenho (linhas, toon) quando é um esquema, pontos quando é dado medido.
// Não repita "objeto translúcido com interior colorido" porque ele aparece num exemplo.
//
// No deck:
//   <div class="sx-world" data-scene="mundo"></div>                  (filho do .sx-deck)
//   <section class="sx-slide" data-world data-shot="capa">…</section> (transparente)
//   <section class="sx-slide" data-shot="detalhe">…</section>          (opaco; a câmera segue voando)
//   <script src="slidex/slidex.js"></script><script src="assets/mundo.js"></script>
//
// Lições que já custaram caro (veja receitas.md):
//  - Peça fora de foco SOME (visible=false); translúcida ela escreve profundidade e corta a cena.
//  - O relógio da cena só anda quando o mundo renderiza (slides opacos param o render):
//    marque animações com 'agora' em onSlide e resolva o tempo no primeiro quadro.
//  - Slide opaco com data-shot só move a câmera; a coreografia (montar, quebrar, encher) só
//    começa quando um slide data-world aparece. Senão ela acontece escondida.
//  - Declare a duração do movimento com api.busy(segundos): o QA não enxerga o 3D sozinho.
//  - Cada coreografia parte do que está NA TELA (tweens com de = null): um clique no meio de outra
//    não zera peças nem congela a anterior pela metade — o alvo de cada passo é o estado COMPLETO
//    daquele passo (todas as chaves: alvo(tomada, passo)), não só o que o passo novo mexe; os
//    ramos só dão a coreografia e a VARREDURA leva o resto ao alvo. No ramo instantâneo (salto,
//    PDF, reduzido), tudo vai ao alvo e api.busy(0). Teste: frames.mjs … --gap 300.
//  - Abertura do deck: onSlide recebe opening = true (a capa monta mesmo sem mudar de tomada);
//    instant vem true no PDF, no movimento reduzido e quando o link abre direto noutro slide (#7).
//  - Foco por peça = material PRÓPRIO por peça: opacidade num material compartilhado apaga junto
//    todas as peças que o usam (ex.: esmaecer a câmara pulpar apagava os canais).
//  - Estrutura interna nasce da externa: canal, polpa, fio, núcleo saem do MESMO eixo/perfil da
//    peça que os contém (perfil encolhido; tubo ao longo do eixo da raiz), nunca de uma curva à
//    parte: aí ele não fura a parede. O exemplo eixoDe() abaixo gera um canal no eixo de uma raiz.
//  - Poses de QA: api.onPose (abaixo) põe a câmera no extremo do giro ocioso e do ponteiro no
//    ?print; o QA de pixels confere texto encoberto e borda também nesses extremos.
//  - Chão, sombra e fundo: obj.userData.fundo = true — o QA de pixels não conta como objeto.
//  - Rótulos: HTML com api.label(el, objeto) (o engine projeta e posiciona), nunca texto na textura.
//    O offset gira com a peça (eixos dela); { world: true } o lê nos eixos do mundo (peça deitada).
//    Visibilidade do rótulo por passo: CSS do slide ([data-step], [data-state]) ou o estado do
//    mundo no onFrame — no PDF por passo, cada página guarda o rótulo como ele estava na tomada dela.
//  - Enquadre com deslocamento de lente (shift), não movendo o objeto: texto de um lado, objeto do outro.
//  - Afaste a câmera mais do que parece: perspectiva + shift aumentam e cortam a peça na borda.
//  - Instrumento de verdade (pinça, ferramenta, produto): modele a partir da FOTO de referência
//    do usuário, peça por peça; a primeira versão genérica não convence quem usa o objeto.
Slidex.scene('mundo', (api) => {
  const { THREE, scene, camera, renderer, pointer } = api;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  // ---------------------------------------------------------------- luz e reflexos
  // Ambiente gerado (sem arquivo externo): metal e verniz ganham reflexo de estúdio.
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = new THREE.Scene();
  env.add(new THREE.Mesh(new THREE.BoxGeometry(30, 30, 30), new THREE.MeshBasicMaterial({ color: '#0b1a33', side: THREE.BackSide })));
  const painel = (w, h, cor, pos, rot) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: cor, side: THREE.DoubleSide })); m.position.set(...pos); m.rotation.set(...rot); env.add(m); };
  painel(14, 4, '#ffffff', [0, 12, 0], [Math.PI / 2, 0, 0]);
  painel(6, 10, '#9fd0ff', [-13, 2, 3], [0, Math.PI / 2, 0]);
  painel(6, 10, '#ffe2c4', [13, 3, -2], [0, -Math.PI / 2, 0]);
  scene.environment = pmrem.fromScene(env, 0.035).texture;
  const key = new THREE.DirectionalLight('#ffffff', 2.2); key.position.set(5, 9, 6); scene.add(key);
  scene.add(new THREE.HemisphereLight('#bcd8ff', '#0a1530', 0.6));

  // ---------------------------------------------------------------- peças
  // Cada peça: objeto 3D + posição montada + posição separada (vista explodida) + material(is).
  // TROQUE pelos objetos do seu tema (LatheGeometry para peças de revolução, TubeGeometry para
  // hastes e fios, ExtrudeGeometry para chapas, malha deformada na CPU para tecidos).
  const mat = (cor, extra = {}) => new THREE.MeshPhysicalMaterial({ color: cor, roughness: 0.35, clearcoat: 0.5, transparent: true, ...extra });
  const PECAS = {
    base: { obj: new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.6, 1, 64), mat('#d9dee6')), montada: [0, 0, 0], separada: [0, 0, 0] },
    meio: { obj: new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.18, 24, 96), mat('#22d3ee')), montada: [0, 0.7, 0], separada: [0, 2.4, 0] },
    topo: { obj: new THREE.Mesh(new THREE.SphereGeometry(0.8, 48, 32), mat('#f2f6fb', { metalness: 0.6, roughness: 0.2 })), montada: [0, 1.4, 0], separada: [0, 4.2, 0] },
  };
  PECAS.meio.obj.rotation.x = Math.PI / 2;
  Object.values(PECAS).forEach((p) => scene.add(p.obj));

  // ---------------------------------------------------------------- estrutura interna no eixo
  // Exemplo (não usado pelas peças acima): raiz de revolução e canal derivados do MESMO perfil.
  // perfil(t) = raio da raiz na altura t (0 = colo, 1 = ápice); o canal é o mesmo perfil × fração,
  // então ele nunca encosta na parede nem sai pela lateral; para raiz curva, varra os dois ao longo
  // da MESMA curva (TubeGeometry com raio variável, ou anéis orientados pela tangente).
  //   const perfil = (t) => 0.42 * (1 - t) ** 0.8 + 0.03;
  //   const pts = (f) => Array.from({ length: 24 }, (_, i) => { const t = i / 23; return new THREE.Vector2(perfil(t) * f, -t * 3); });
  //   const raiz = new THREE.Mesh(new THREE.LatheGeometry(pts(1), 64), matRaiz);
  //   const canal = new THREE.Mesh(new THREE.LatheGeometry(pts(0.27), 32), matCanal); // 27 % do raio, mesmo eixo

  // ---------------------------------------------------------------- tomadas (uma por slide)
  // tom(azimute°, elevação°, distância, alvo, shift, extra): câmera em órbita do alvo.
  // DISTÂNCIA: objeto inteiro com texto ao lado ≈ 2,5–3 × a maior dimensão do conjunto
  // (fov 32: 2,5× ocupa ~45% da altura); detalhe ≈ 1–1,5 × a peça. Comece longe e aproxime vendo
  // os quadros: o snapshot acusa objeto cortado (world-edge) e texto sobre ele (world-occlusion).
  // shift = deslocamento de lente (>0 leva o objeto para a ESQUERDA da tela, <0 para a direita);
  // orbit = giro ocioso; foco = peças em destaque (as outras somem);
  // estado = 'montado' | 'separado' | 'sequencias' (uma montagem por clique).
  const TAM = 4.6;                                          // maior dimensão do conjunto montado
  const tom = (az, el, dist, at, shift, extra = {}) => {
    const a = (az * Math.PI) / 180; const e = (el * Math.PI) / 180;
    return { pos: [at[0] + dist * Math.cos(e) * Math.sin(a), at[1] + dist * Math.sin(e), at[2] + dist * Math.cos(e) * Math.cos(a)], at, shift, ...extra };
  };
  const TOMADAS = {
    capa: tom(40, 22, TAM * 3.0, [0, 1.4, 0], -0.5, { orbit: 0.12, estado: 'montado', entrada: true }),
    pecas: tom(35, 25, TAM * 3.2, [0, 2.2, 0], 0.45, { orbit: 0.05, estado: 'separado' }),
    meio: tom(35, 28, TAM * 1.6, [0, 2.4, 0], 0.45, { orbit: 0.05, estado: 'separado', foco: ['meio', 'base'] }),
    sequencias: tom(38, 28, TAM * 3.4, [0, 1.8, 0], -0.5, { orbit: 0.08, estado: 'sequencias' }),
    final: tom(40, 22, TAM * 3.0, [0, 1.4, 0], -0.5, { orbit: 0.16, estado: 'montado' }),
  };
  // Uma sequência por clique: etapas em ordem; peças na mesma etapa vão juntas.
  const SEQUENCIAS = [
    [['base'], ['meio'], ['topo']],
    [['meio', 'topo'], ['base']],
    [['base', 'meio', 'topo']],
  ];

  // ---------------------------------------------------------------- rótulos HTML presos às peças
  // No deck: <span class="rotulo" data-rotulo="topo" data-on-world>Topo</span> dentro do slide
  // (position: absolute no seu CSS). O engine projeta a peça a cada quadro e põe left/top.
  document.querySelectorAll('[data-rotulo]').forEach((el) => {
    const p = PECAS[el.dataset.rotulo];
    // world: true = o deslocamento nos eixos do MUNDO (acima = +y) a partir da origem da peça;
    // sem ele, o offset gira com a peça (o 'meio' está deitado: [0, 0.9, 0] da malha apontaria
    // para a câmera). px: [dx, dy] desloca depois da projeção, em px do slide.
    if (p) api.label(el, p.obj, { offset: [0, 0.9, 0], world: true });
  });

  // ---------------------------------------------------------------- estado + tweens
  // ESTADO COMPLETO por tomada e passo: alvo(tomada, passo) devolve o valor de TODAS as chaves
  // (cada peça), não só das que o passo mexe. Os ramos do onSlide só escolhem a COREOGRAFIA
  // (atraso, duração, ordem) de algumas chaves; a VARREDURA no fim leva toda chave que nenhum ramo
  // agendou ao valor do alvo. Assim um clique apressado (no meio da coreografia anterior, que é
  // cancelada) nunca deixa uma peça pela metade, e um ramo especial que esquece uma chave não a
  // congela (ex.: a linha que só aparecia com atraso ficava apagada).
  const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const W = {}; Object.keys(PECAS).forEach((k) => { W[k] = 1; });      // 0 separada · 1 montada
  const foco = {}; const focoAlvo = {}; Object.keys(PECAS).forEach((k) => { foco[k] = 1; focoAlvo[k] = 1; });
  const alvo = (t, step) => {
    const a = {};
    Object.keys(PECAS).forEach((k) => {
      if (t.estado === 'montado') a[k] = 1;
      else if (t.estado === 'separado') a[k] = 0;
      else if (t.estado === 'sequencias') a[k] = step > 0 && (SEQUENCIAS[step - 1] || []).some((etapa) => etapa.includes(k)) ? 1 : 0;
      else a[k] = W[k];
    });
    return a;
  };
  let tweens = []; let relogio = 0; let pendentes = [];
  const vai = (peca, para, atraso, dur) => pendentes.push({ peca, para, atraso, dur });
  const agenda = () => { pendentes.forEach((p) => tweens.push({ peca: p.peca, de: null, para: p.para, t0: relogio + p.atraso, dur: p.dur })); pendentes = []; };

  let tomada = TOMADAS.capa; let nomeTomada = 'capa';
  const camPos = new THREE.Vector3(...tomada.pos); const camAt = new THREE.Vector3(...tomada.at);
  let shift = tomada.shift; let giro = 0; let agoraPendente = false;

  // nomeVisto = a última tomada que o público VIU (slide data-world). Slides opacos só levam a
  // câmera (ela chega pronta); a coreografia espera o slide do mundo aparecer — senão ela roda
  // escondida atrás do slide opaco e, quando o mundo surge, "já aconteceu".
  let nomeVisto = null;
  // Slide opaco sem data-shot: a câmera já vai para a tomada do PRÓXIMO slide que tem uma (chega
  // pronta), sem repetir data-shot em todo slide opaco.
  const proxima = (slide) => {
    for (let n = slide.nextElementSibling; n; n = n.nextElementSibling) if (n.matches && n.matches('.sx-slide[data-shot]')) return n.dataset.shot;
    return null;
  };
  api.onSlide(({ slide, step, instant, opening }) => {
    const nome = slide.dataset.shot || (slide.hasAttribute('data-world') ? null : proxima(slide)) || nomeTomada;
    nomeTomada = nome; tomada = TOMADAS[nome] || tomada;
    const visivel = slide.hasAttribute('data-world');
    if (!visivel) {                                                       // opaco: só a câmera voa
      if (instant) { camPos.set(...tomada.pos); camAt.set(...tomada.at); shift = tomada.shift; }
      return;
    }
    const entrando = nome !== nomeVisto;
    nomeVisto = nome;
    if (opening) { camPos.set(...tomada.pos); camAt.set(...tomada.at); shift = tomada.shift; }   // abre já na tomada
    tweens = []; pendentes = [];                                          // a coreografia anterior acaba aqui…
    Object.keys(PECAS).forEach((k) => { focoAlvo[k] = !tomada.foco || tomada.foco.includes(k) ? 1 : 0; });
    const fim = alvo(tomada, step);                                       // …e o estado completo deste passo manda
    if (instant) {                                                        // salto, PDF, movimento reduzido
      Object.assign(W, fim);
      Object.assign(foco, focoAlvo);
      camPos.set(...tomada.pos); camAt.set(...tomada.at); shift = tomada.shift;
      api.busy(0);                                                        // declarado: nada se move
      return;
    }
    // COREOGRAFIA (troque pela do seu verbo): só o "como" de algumas chaves.
    const todas = Object.keys(PECAS);
    if (tomada.estado === 'montado' && tomada.entrada && (entrando || opening)) {
      todas.forEach((k) => { W[k] = 0; });
      todas.forEach((k, i) => vai(k, 1, 0.35 + i * 0.5, 1.0));         // a capa se monta sozinha (≤ 2,5 s)
    } else if (tomada.estado === 'sequencias' && step > 0) {
      todas.forEach((k) => vai(k, 0, 0, 0.55));                          // desmonta o que está na tela…
      (SEQUENCIAS[step - 1] || []).forEach((etapa, i) => etapa.forEach((k) => vai(k, 1, 0.75 + i * 1.2, 1.1)));   // …e monta na ordem
    }
    // VARREDURA: toda chave sem coreografia vai ao estado completo do passo (parte do que está na tela).
    todas.forEach((k) => {
      if (!pendentes.some((p) => p.peca === k) && Math.abs(W[k] - fim[k]) > 1e-3) vai(k, fim[k], 0, 1.2);
    });
    agoraPendente = true;                                                 // o tempo começa no próximo quadro
    // Duração declarada para o QA (motion-frames/frames): fim da última peça, e o voo da
    // câmera (~3 constantes de tempo do damp) quando a tomada muda.
    const dura = Math.max(0, ...pendentes.map((p) => p.atraso + p.dur));
    api.busy(Math.max(dura, entrando ? 1.7 : 0));                         // 0 também é declaração
  });

  // QA (?print): a câmera nos extremos do movimento ao vivo. pose = { giro: ±1, x: ±0.5, y: ±0.5 }.
  let poseQA = null;
  api.onPose((p) => { poseQA = p; });

  const v3 = new THREE.Vector3(); const alvoPos = new THREE.Vector3(); const alvoAt = new THREE.Vector3();
  const eixoY = new THREE.Vector3(0, 1, 0);
  // Giro ocioso (±0,35 rad) + ponteiro (±0,25 rad, ±0,6 de altura): os mesmos números no ao vivo e na pose de QA.
  const orbitar = (osc, px, py) => {
    v3.copy(alvoPos).sub(alvoAt).applyAxisAngle(eixoY, osc * 0.35 + px * 0.5);
    alvoPos.copy(alvoAt).add(v3); alvoPos.y += -py * 1.2;
  };
  api.onFrame((t, now, dt) => {
    relogio = t;
    if (agoraPendente) { agenda(); agoraPendente = false; }
    const parado = api.reduced || api.print;
    tweens = tweens.filter((tw) => {
      if (relogio < tw.t0) return true;
      if (tw.de === null) tw.de = W[tw.peca];
      const p = Math.min(1, (relogio - tw.t0) / tw.dur);
      W[tw.peca] = tw.de + (tw.para - tw.de) * p;
      return p < 1;
    });
    Object.entries(PECAS).forEach(([k, p]) => {
      foco[k] = parado ? focoAlvo[k] : api.damp(foco[k], focoAlvo[k], 0.3, dt);
      const a = ease(W[k]);
      p.obj.position.set(...p.separada.map((s, i) => s + (p.montada[i] - s) * a));
      if (a < 1 && !parado) p.obj.position.y += (1 - a) * 0.06 * Math.sin(t * 1.2 + p.montada[1]);   // flutua separado
      p.obj.visible = foco[k] > 0.02;
      const mats = Array.isArray(p.obj.material) ? p.obj.material : [p.obj.material];
      mats.forEach((m) => { m.opacity = foco[k]; m.depthWrite = foco[k] > 0.98; });
    });
    // câmera: voo amortecido entre tomadas + giro ocioso + ponteiro
    alvoPos.set(...tomada.pos); alvoAt.set(...tomada.at);
    if (poseQA) {
      orbitar(tomada.orbit ? poseQA.giro : 0, poseQA.x, poseQA.y);
      camPos.copy(alvoPos); camAt.copy(alvoAt); shift = tomada.shift;
    } else if (!parado) {
      giro += dt * tomada.orbit;
      orbitar(Math.sin(giro), pointer.x, pointer.y);
      camPos.set(api.damp(camPos.x, alvoPos.x, 0.55, dt), api.damp(camPos.y, alvoPos.y, 0.55, dt), api.damp(camPos.z, alvoPos.z, 0.55, dt));
      camAt.set(api.damp(camAt.x, alvoAt.x, 0.55, dt), api.damp(camAt.y, alvoAt.y, 0.55, dt), api.damp(camAt.z, alvoAt.z, 0.55, dt));
      shift = api.damp(shift, tomada.shift, 0.55, dt);
    } else { camPos.copy(alvoPos); camAt.copy(alvoAt); shift = tomada.shift; }
    camera.position.copy(camPos); camera.lookAt(camAt);
    camera.fov = 32; camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = shift;                          // deslocamento de lente
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  });
});
