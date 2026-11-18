// Receita Slidex (exemplo real, de um deck entregue). Leia receitas.md antes de adaptar.
// TÉCNICA (reaproveitável): tomadas com deslocamento de lente e voo de câmera; peças com estado
//   separada ↔ montada e tweens; lençol como malha deformada na CPU; sequências por clique; foco
//   por peça (fora de foco some); cena de um instrumento que segura, abre, leva e solta; relógio
//   resolvido no primeiro quadro; estado final informativo para o PDF.
// CONTEÚDO DO EXEMPLO — não copie: as peças (molar, lençol, grampo, arco, pinça), a ordem de
//   montagem de cada técnica (notação + / –), as medidas e a pinça modelada da foto do autor são
//   da aula de Isolamento Absoluto. O palco escuro e o metal com reflexo também são daquele
//   assunto. O verbo deste mundo é "montar"; o do seu slide pode ser outro.
// Mundo 3D persistente da aula: molar, lençol de borracha, grampo e arco.
// Cada slide escolhe uma tomada com data-shot; a câmera voa entre elas e as peças
// se montam ou se separam (vista explodida). Técnicas: o kit se monta na ordem de cada técnica.
Slidex.scene('isolamento', (api) => {
  const { THREE, scene, camera, renderer, pointer } = api;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  // ---------------------------------------------------------------- ambiente (reflexos do metal)
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = new THREE.Scene();
  const box = new THREE.Mesh(new THREE.BoxGeometry(30, 30, 30), new THREE.MeshBasicMaterial({ color: '#0b1a33', side: THREE.BackSide }));
  env.add(box);
  const panel = (w, h, color, pos, rot) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color, side: THREE.DoubleSide }));
    m.position.set(...pos); m.rotation.set(...rot); env.add(m);
  };
  panel(14, 4, '#ffffff', [0, 12, 0], [Math.PI / 2, 0, 0]);
  panel(6, 10, '#9fd0ff', [-13, 2, 3], [0, Math.PI / 2, 0]);
  panel(6, 10, '#ffe2c4', [13, 3, -2], [0, -Math.PI / 2, 0]);
  panel(18, 3, '#2e7bff', [0, -6, -12], [0, 0, 0]);
  scene.environment = pmrem.fromScene(env, 0.035).texture;

  const key = new THREE.DirectionalLight('#ffffff', 2.2); key.position.set(5, 9, 6); scene.add(key);
  const rim = new THREE.PointLight('#22d3ee', 40, 30); rim.position.set(-6, 3, -5); scene.add(rim);
  scene.add(new THREE.HemisphereLight('#bcd8ff', '#0a1530', 0.6));

  // ---------------------------------------------------------------- molar
  const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const PERFIL = [[0.92, -1.3], [0.98, -0.4], [1.0, 0.0], [1.16, 0.35], [1.3, 0.78], [1.32, 1.12], [1.22, 1.42], [0.95, 1.6], [0.45, 1.62], [0.0, 1.52]];
  const crownR = (y) => {
    if (y <= 0) return 1.0;
    for (let i = 2; i < 8; i++) {
      const [r0, y0] = PERFIL[i]; const [r1, y1] = PERFIL[i + 1];
      if (y >= y0 && y <= y1) return r0 + (r1 - r0) * ((y - y0) / (y1 - y0));
    }
    return 0;
  };
  const curve = new THREE.CatmullRomCurve3(PERFIL.map(([r, y]) => new THREE.Vector3(r, y, 0)));
  const toothGeo = new THREE.LatheGeometry(curve.getPoints(80).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y)), 96);
  {
    const p = toothGeo.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i); const y = p.getY(i); const z = p.getZ(i) * 0.9;
      const k = Math.min(1, Math.max(0, (y - 1.05) / 0.5));
      const a = Math.atan2(z, x);
      p.setXYZ(i, x, y + 0.2 * Math.cos(4 * a + Math.PI / 4) * k * k, z);
    }
    toothGeo.computeVertexNormals();
  }
  const enamel = new THREE.MeshPhysicalMaterial({ color: '#f3eee4', roughness: 0.32, clearcoat: 0.7, clearcoatRoughness: 0.25, sheen: 0.4, sheenColor: new THREE.Color('#fff6e6'), transparent: true });
  const tooth = new THREE.Mesh(toothGeo, enamel);
  const gum = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.55, 0.9, 64), new THREE.MeshPhysicalMaterial({ color: '#b65c69', roughness: 0.55, sheen: 0.6, sheenColor: new THREE.Color('#ffb3bd'), transparent: true }));
  gum.position.y = -0.5;
  const base = new THREE.Group(); base.add(tooth, gum); scene.add(base);

  // sombra suave
  const sc = document.createElement('canvas'); sc.width = sc.height = 128;
  { const c = sc.getContext('2d'); const g = c.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,0.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); }
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = -1.4; scene.add(shadow);

  // ---------------------------------------------------------------- lençol (malha deformada na CPU)
  const SEG = 130; const SIZE = 7; const H0 = 0.5;
  const sheetGeo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG); sheetGeo.rotateX(-Math.PI / 2);
  const sp = sheetGeo.attributes.position;
  const bx = new Float32Array(sp.count); const bz = new Float32Array(sp.count);
  for (let i = 0; i < sp.count; i++) { bx[i] = sp.getX(i); bz[i] = sp.getZ(i); }
  const latex = new THREE.MeshPhysicalMaterial({ color: '#1670e6', roughness: 0.42, sheen: 1, sheenColor: new THREE.Color('#8cc4ff'), sheenRoughness: 0.45, clearcoat: 0.35, clearcoatRoughness: 0.4, side: THREE.DoubleSide, transparent: true });
  const sheet = new THREE.Mesh(sheetGeo, latex); scene.add(sheet);

  // ---------------------------------------------------------------- grampo
  const metal = new THREE.MeshStandardMaterial({ color: '#e4e9f0', metalness: 1, roughness: 0.22, transparent: true });
  const clamp = new THREE.Group();
  // arco do grampo: meia-volta pela distal, levemente inclinado para cima
  const bow = new THREE.Mesh(new THREE.TorusGeometry(1.42, 0.07, 18, 80, Math.PI), metal);
  bow.rotation.x = Math.PI / 2 - 0.32; bow.rotation.z = Math.PI; bow.position.y = 0.55;
  clamp.add(bow);
  const jaws = [];
  [-1, 1].forEach((sgn) => {
    const g = new THREE.Group();
    // mordente: casca curva que abraça o colo do dente
    const mid = sgn > 0 ? Math.PI / 2 : Math.PI * 1.5;
    const jaw = new THREE.Mesh(new THREE.CylinderGeometry(1.03, 0.99, 0.24, 28, 1, true, mid - 0.6, 1.2), metal);
    jaw.material = metal; jaw.position.set(-sgn * 1.03, 0.04, 0); g.add(jaw);
    const jawBack = new THREE.Mesh(new THREE.CylinderGeometry(1.1, 1.06, 0.24, 28, 1, true, mid - 0.6, 1.2), metal);
    jawBack.position.set(-sgn * 1.03, 0.04, 0); g.add(jawBack);
    // asas: chapas finas que descem para fora, à frente e atrás
    [-1, 1].forEach((zs) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.035, 0.46), metal);
      wing.position.set(sgn * 0.26, 0.1, zs * 0.42); wing.rotation.z = -0.38 * sgn; g.add(wing);
    });
    // haste até a ponta do arco (o arco termina em x = ±1.42, y = 0.55)
    const dx = 0.36 * sgn; const dy = 0.45;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.09, Math.hypot(dx, dy), 0.16), metal);
    post.position.set(dx / 2, 0.1 + dy / 2, 0); post.rotation.z = -Math.atan2(dx, dy); g.add(post);
    // furo para a pinça
    const hole = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.032, 10, 28), metal);
    hole.position.set(sgn * 0.4, 0.2, 0.42); hole.rotation.set(-Math.PI / 2 + 0.2, 0, -0.38 * sgn); g.add(hole);
    g.userData.sgn = sgn; clamp.add(g); jaws.push(g);
  });
  scene.add(clamp);

  // ---------------------------------------------------------------- pinça porta-grampo (tipo Palmer)
  // Como a da foto: bicos longos quase paralelos com pontas dobradas, articulação com parafuso,
  // mola entre os cabos, trava de placa e um cabo que vira um grande anel aberto.
  // Origem do grupo = ponto médio entre as pontas, que entram nos furos do grampo.
  const fMetal = new THREE.MeshStandardMaterial({ color: '#f1f4f8', metalness: 1, roughness: 0.14, transparent: true, opacity: 0 });
  const tube = (pts, r, seg = 80, closed = false) => new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q)), closed, 'catmullrom', 0.5), seg, r, 14, closed), fMetal);
  const forceps = new THREE.Group();
  const fInner = new THREE.Group(); forceps.add(fInner);
  const BEAK = 3.4;
  // bicos: giram no parafuso; a ponta dobra para baixo (encaixe no furo)
  const arms = [-1, 1].map((sgn) => {
    const arm = new THREE.Group();
    arm.add(tube([[0, 0.3, 0], [0, -0.5, 0.03], [0, -1.6, 0.1], [0, -BEAK + 0.6, 0.12], [0, -BEAK + 0.22, 0.04]], 0.08));
    arm.add(tube([[0, -BEAK + 0.24, 0.05], [0, -BEAK + 0.06, -0.08], [0, -BEAK, -0.3]], 0.05, 24));
    // estrias da ponta
    for (let k = 0; k < 4; k++) {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.012, 6, 16), fMetal);
      r.position.set(0, -BEAK + 0.5 - k * 0.09, 0.11); r.rotation.x = Math.PI / 2; arm.add(r);
    }
    arm.userData.sgn = sgn; fInner.add(arm); return arm;
  });
  // articulação: caixa achatada + parafuso
  const joint = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.95, 0.2), fMetal); fInner.add(joint);
  const screw = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.28, 24), fMetal); screw.rotation.x = Math.PI / 2; screw.position.z = 0.02; fInner.add(screw);
  // cabos: um reto; o outro abre num anel grande
  // (o anel fica do lado oposto ao texto do slide)
  fInner.add(tube([[0.2, 0.35, 0], [0.3, 1.4, 0], [0.42, 2.5, 0], [0.62, 3.3, 0]], 0.09));
  fInner.add(tube([[-0.2, 0.35, 0], [-0.3, 1.4, 0], [-0.42, 2.4, 0], [-0.95, 3.25, 0], [-1.85, 3.15, 0], [-2.25, 2.25, 0], [-2.05, 1.3, 0], [-1.6, 0.85, 0]], 0.09, 140));
  // mola em espiral entre os cabos
  const helix = [];
  for (let i = 0; i <= 120; i++) { const u = i / 120; helix.push([-0.26 + 0.52 * u, 1.05 + 0.13 * Math.cos(u * Math.PI * 14), 0.13 * Math.sin(u * Math.PI * 14)]); }
  fInner.add(tube(helix, 0.025, 240));
  // trava: placa atravessando os dois cabos
  const lock = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.07, 0.3), fMetal); lock.position.set(-0.05, 1.75, 0); lock.rotation.z = -0.32; fInner.add(lock);
  forceps.rotation.x = -0.42;      // cabos para cima e um pouco para trás: a pinça fica de frente
  forceps.visible = false;
  scene.add(forceps);
  function poseForceps(tipX) {
    const b = Math.asin(Math.min(0.95, tipX / BEAK));
    arms.forEach((a) => { a.rotation.z = a.userData.sgn * b; });
    fInner.position.set(0, BEAK * Math.cos(b), 0.3);
  }

  // ---------------------------------------------------------------- arco (Young, em U, com pinos)
  const plastic = new THREE.MeshPhysicalMaterial({ color: '#eef3f8', roughness: 0.28, clearcoat: 0.8, transmission: 0, transparent: true });
  const arc = new THREE.Group();
  {
    const L = 3.3;
    const pts = [[-L, -L * 0.15], [-L, L * 0.85], [-L * 0.7, L], [L * 0.7, L], [L, L * 0.85], [L, -L * 0.15]];
    const path = new THREE.CatmullRomCurve3(pts.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'catmullrom', 0.2);
    arc.add(new THREE.Mesh(new THREE.TubeGeometry(path, 160, 0.09, 14, false), plastic));
    for (let i = 0; i <= 10; i++) {
      const p = path.getPoint(i / 10);
      const pin = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.32, 10), plastic);
      pin.position.set(p.x, 0.16, p.z); arc.add(pin);
    }
  }
  scene.add(arc);

  // ---------------------------------------------------------------- estado do mundo
  // a* = 0 explodido · 1 montado. Tweens simples; "instant" aplica o fim.
  const W = { arc: 1, sheet: 1, clamp: 1 };
  let tweens = [];
  let clock = 0;
  const go = (part, to, delay, dur) => tweens.push({ part, from: null, to, t0: clock + delay, dur });
  const finishAll = () => { tweens.forEach((tw) => { W[tw.part] = tw.to; }); tweens = []; };
  const focus = { arc: 1, sheet: 1, clamp: 1, tooth: 1, gel: 0, drops: 0 };
  const focusT = { ...focus };
  let landAt = -10;
  let barrierT = 0; let dropsT = -10;
  let pincaT = null;                 // relógio do início da cena da pinça (-99 = estado final)

  // tomadas: posição, alvo e deslocamento de lente (x: >0 leva o objeto para a esquerda)
  const SHOTS = {
    capa: { pos: [8.4, 5.2, 9.4], at: [0, 0.4, 0], shift: -0.56, orbit: 0.12 },
    porque: { pos: [0, 0.8, 6.5], at: [0, 0.4, 0], shift: 0, orbit: 0 },
    arcos: { pos: [9, 16, 13.5], at: [0, 3.6, 0], shift: 0.45, orbit: 0.05 },
    perfurador: { pos: [1, 13, 4], at: [0, 3.2, 0], shift: 0, orbit: 0 },
    pinca: { pos: [8.2, 8.4, 11.6], at: [0, 2.9, 0.4], shift: 0.48, orbit: 0.05 },
    grampos: { pos: [5, 5, 7], at: [0, 2.0, 0], shift: 0, orbit: 0 },
    tecnicas: { pos: [11, 7.5, 13.5], at: [0, 1.6, 0], shift: -0.52, orbit: 0.08 },
    pratica: { pos: [6, 4.5, 7.5], at: [0, 0.5, 0], shift: 0, orbit: 0 },
    barreira: { pos: [6, 4.4, 7.8], at: [0.2, 0.5, 0], shift: 0.5, orbit: 0.04 },
    final: { pos: [8.4, 5.2, 9.4], at: [0, 0.4, 0], shift: -0.56, orbit: 0.16 },
  };
  const camPos = new THREE.Vector3(...SHOTS.capa.pos); const camAt = new THREE.Vector3(...SHOTS.capa.at);
  let shift = SHOTS.capa.shift; let shot = SHOTS.capa; let shotName = 'capa';
  const tgtPos = new THREE.Vector3(); const tgtAt = new THREE.Vector3();

  // ordem de montagem de cada técnica (etapas; "+" = juntos, "–" = depois)
  const TECNICAS = [
    [['clamp'], ['sheet'], ['arc']],        // Stibbs: grampo; lençol por cima do grampo; arco
    [['sheet', 'arc'], ['clamp']],          // Ryan: lençol já no arco; depois o grampo
    [['clamp', 'arc', 'sheet']],            // Parulla: tudo de uma vez
    [['sheet', 'clamp'], ['arc']],          // Ingraham: grampo no furo do lençol (capuz); depois o arco
  ];

  // Fora de foco: a peça some (translúcida, ela ainda escreveria profundidade e cortaria a cena);
  // o dente fica de referência, apagado.
  function setFocus(list) { ['arc', 'sheet', 'clamp', 'tooth'].forEach((k) => { focusT[k] = !list || list.includes(k) ? 1 : (k === 'tooth' ? 0.4 : 0); }); }

  api.onSlide(({ slide, step, instant, opening }) => {
    // Slide opaco (sem data-world): a câmera voa para a tomada, mas nada se monta — a
    // coreografia espera o público ver o mundo (senão ela roda escondida e "já aconteceu").
    if (!slide.hasAttribute('data-world')) {
      shot = SHOTS[slide.dataset.shot] || shot;
      if (instant) { camPos.set(...shot.pos); camAt.set(...shot.at); shift = shot.shift; }
      return;
    }
    const name = slide.dataset.shot || shotName;
    const entering = name !== shotName || opening;   // opening: o deck acabou de abrir (a capa monta)
    shotName = name; shot = SHOTS[name] || SHOTS.capa;
    focusT.gel = 0; focusT.drops = 0;
    setFocus(null);
    if (name === 'capa' && entering) {
      W.arc = 0; W.sheet = 0; W.clamp = 0; tweens = [];
      go('sheet', 1, 0.5, 1.6); go('clamp', 1, 1.7, 1.1); go('arc', 1, 2.3, 1.2);
    } else if (name === 'pinca') {
      tweens = [];
      ['arc', 'sheet'].forEach((k) => go(k, 0, 0, 1.0));
      setFocus(['clamp', 'tooth']);
      if (entering || pincaT === null) pincaT = 'agora';   // o relógio só anda quando o mundo renderiza
    } else if (['arcos', 'perfurador', 'grampos'].includes(name)) {
      tweens = [];
      ['arc', 'sheet', 'clamp'].forEach((k) => go(k, 0, 0, 1.3));
      setFocus(name === 'arcos' ? ['arc'] : name === 'perfurador' ? ['sheet'] : ['clamp']);
    } else if (name === 'tecnicas') {
      tweens = [];
      if (step === 0) ['arc', 'sheet', 'clamp'].forEach((k) => go(k, 0, 0, 1.0));
      else {
        ['arc', 'sheet', 'clamp'].forEach((k) => go(k, 0, 0, 0.55));
        TECNICAS[step - 1].forEach((etapa, i) => etapa.forEach((k) => go(k, 1, 0.75 + i * 1.2, 1.1)));
      }
    } else if (name === 'barreira') {
      tweens = [];
      ['arc', 'sheet', 'clamp'].forEach((k) => go(k, 1, 0, 1.0));
      focusT.gel = step >= 1 ? 1 : 0;
      if (step >= 1 && barrierT === 0) barrierT = clock;
      if (step < 1) barrierT = 0;
      focusT.drops = step >= 2 ? 1 : 0;
      if (step >= 2) dropsT = clock;
    } else if (['final', 'pratica', 'porque'].includes(name)) {
      tweens = [];
      ['arc', 'sheet', 'clamp'].forEach((k) => go(k, 1, 0, 1.2));
    }
    if (name !== 'pinca') pincaT = null;
    if (instant) {
      if (name === 'pinca') pincaT = -99;
      finishAll();
      Object.assign(focus, focusT);
      camPos.set(...shot.pos); camAt.set(...shot.at); shift = shot.shift;
      if (name === 'barreira') { barrierT = step >= 1 ? -99 : 0; dropsT = step >= 2 ? -99 : -10; }
    }
  });

  // ---------------------------------------------------------------- gel da barreira e gotas
  const gelMat = new THREE.MeshPhysicalMaterial({ color: '#2f4dff', roughness: 0.15, clearcoat: 1, transmission: 0.25, thickness: 0.4, transparent: true, opacity: 0.95 });
  const gel = new THREE.Mesh(new THREE.TorusGeometry(1.08, 0.13, 20, 96), gelMat);
  gel.rotation.x = Math.PI / 2; gel.position.y = 0.08; gel.scale.set(1, 1, 0.9); scene.add(gel);
  const lightCone = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.6, 48, 1, true), new THREE.MeshBasicMaterial({ color: '#4f7dff', transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(lightCone);
  const waterMat = new THREE.MeshPhysicalMaterial({ color: '#bfe6ff', roughness: 0.02, clearcoat: 1, transparent: true, opacity: 0.7, emissive: '#3a7bd5', emissiveIntensity: 0.25 });
  const drops = Array.from({ length: 7 }, (_, i) => {
    const d = new THREE.Mesh(new THREE.SphereGeometry(0.09 + (i % 3) * 0.025, 18, 14), waterMat);
    d.userData = { a: (i / 7) * Math.PI * 2, delay: i * 0.18 }; d.visible = false; scene.add(d); return d;
  });

  // ---------------------------------------------------------------- quadro
  const v3 = new THREE.Vector3();
  let lastSheetKey = '';
  function updateSheet(aS, aC, aA, t) {
    const e = ease(aS);
    const yc = 3.2 + (0.02 - 3.2) * e;
    let R = H0;
    const cr = crownR(yc);
    if (cr > 0) R = Math.max(H0, cr + 0.03);
    if (aC > 0.95 && yc < 0.6) R = Math.max(R, 0.02 + 1.0);
    const E = e < 0.98 ? 0.15 * Math.sin(e * Math.PI) : -0.55 + 1.7 * ease(aA);   // sem arco, a borda cai
    const ripple = Math.max(0, 1 - (t - landAt) / 1.6);
    const key2 = `${aS.toFixed(4)}|${aA.toFixed(4)}|${aC > 0.95}|${ripple > 0 ? t.toFixed(3) : 0}|${aS < 0.02 ? t.toFixed(2) : ''}`;
    if (key2 === lastSheetKey) return;
    lastSheetKey = key2;
    for (let i = 0; i < sp.count; i++) {
      const x = bx[i]; const z = bz[i];
      const r0 = Math.hypot(x, z) || 1e-4;
      const pr = r0 <= H0 ? R : r0 + (R - H0) * Math.exp(-(r0 - H0) / 0.9);
      const k = pr / r0;
      let y = yc;
      const s = Math.min(1, Math.max(0, (pr - (R + 0.15)) / (3.3 - (R + 0.15))));
      y += E * Math.pow(s * s * (3 - 2 * s), 1.3);
      if (aS < 0.02) y += 0.07 * Math.sin(x * 1.4 + t * 1.3) * Math.cos(z * 1.1 + t * 0.9);    // flutua solto
      if (ripple > 0) y += 0.12 * ripple * ripple * Math.sin(pr * 4.2 - (t - landAt) * 10) * Math.exp(-pr * 0.3);
      sp.setXYZ(i, x * k, y, z * k);
    }
    sp.needsUpdate = true;
    sheetGeo.computeVertexNormals();
  }

  let rotIdle = 0;
  api.onFrame((t, now, dt) => {
    clock = t;
    const still = api.reduced || api.print;
    // tweens
    tweens = tweens.filter((tw) => {
      if (clock < tw.t0) return true;
      if (tw.from === null) tw.from = W[tw.part];
      const p = Math.min(1, (clock - tw.t0) / tw.dur);
      W[tw.part] = tw.from + (tw.to - tw.from) * p;
      if (tw.part === 'sheet' && tw.to === 1 && p >= 1) landAt = clock;
      return p < 1;
    });
    // foco (peças esmaecidas)
    Object.keys(focus).forEach((k) => { focus[k] = still ? focusT[k] : api.damp(focus[k], focusT[k], 0.3, dt); });
    latex.opacity = 0.97 * focus.sheet; metal.opacity = focus.clamp; plastic.opacity = focus.arc;
    enamel.opacity = focus.tooth; gum.material.opacity = focus.tooth * (1 - 0.85 * ease(W.sheet));
    sheet.visible = focus.sheet > 0.02; clamp.visible = focus.clamp > 0.02; arc.visible = focus.arc > 0.02;
    [latex, metal, plastic, enamel].forEach((m) => { m.depthWrite = m.opacity > 0.98; });
    // peças
    const aA = ease(W.arc); const aC = ease(W.clamp);
    arc.position.y = 4.9 + (1.12 - 4.9) * aA;
    arc.position.y += (1 - aA) * 0.08 * Math.sin(t * 1.1 + 1);
    clamp.position.y = 1.95 + (0 - 1.95) * aC + (1 - aC) * 0.06 * Math.sin(t * 1.3);
    let open = W.clamp < 0.85 ? 1 : (1 - W.clamp) / 0.15;
    // Cena da pinça: segura o grampo pelos furos, aperta (abre), desce ao colo, solta e se afasta.
    forceps.visible = pincaT !== null;
    if (pincaT === 'agora') pincaT = t + 0.5;
    if (pincaT !== null) {
      const pt = pincaT === -99 || still ? 3.7 : t - pincaT;
      const fin = ease((pt - 3.9) / 1.0);
      open = ease((pt - 0.7) / 0.8) - ease((pt - 3.0) / 0.6);
      clamp.position.y = 2.5 + (0.0 - 2.5) * ease((pt - 1.5) / 1.5);
      const tipX = 1.06 + 0.32 * open + 0.4;
      poseForceps(tipX + 0.04 * fin);
      forceps.position.set(0, clamp.position.y + 0.2 + 1.6 * fin, 0.42 + 0.6 * fin);
      fMetal.opacity = Math.min(ease(pt / 0.6), 1 - fin);
      fMetal.depthWrite = fMetal.opacity > 0.98;
    }
    jaws.forEach((g) => { g.position.x = g.userData.sgn * (1.06 + 0.32 * open); });
    bow.scale.setScalar(1 + 0.2 * open);
    updateSheet(W.sheet, W.clamp, W.arc, t);
    // gel + luz fotopolimerizadora
    const gT = barrierT === 0 ? 0 : barrierT < 0 ? 99 : t - barrierT;
    const g = ease(gT / 1.4) * focus.gel;
    gel.visible = g > 0.01; gel.scale.set(g, g, 0.9 * g);
    const lp = Math.max(0, Math.min(1, (gT - 1.3) / 1.6));
    lightCone.material.opacity = barrierT === -99 || still ? 0 : 0.28 * Math.sin(lp * Math.PI) * focus.gel;
    lightCone.position.set(0, 2.2, 0); lightCone.rotation.set(0, 0, 0);
    // gotas: caem sobre a coroa, escorrem e param no lençol
    drops.forEach((d) => {
      const dt2 = (dropsT < -50 ? 99 : t - dropsT) - d.userData.delay;
      d.visible = focus.drops > 0.5 && dt2 > 0;
      if (!d.visible) return;
      const f = Math.min(1, dt2 / 0.6); const s = Math.min(1, Math.max(0, (dt2 - 0.6) / 0.9));
      const rr = 0.5 + 1.0 * ease(s);
      d.position.set(Math.cos(d.userData.a) * rr, 3.2 - 1.6 * f * f - 1.5 * ease(s), Math.sin(d.userData.a) * rr);
      d.position.y = Math.max(d.position.y, s > 0.6 ? 0.1 + 0.05 : 1.62 - (rr - 0.5) * 1.3);
    });
    // câmera
    tgtPos.set(...shot.pos); tgtAt.set(...shot.at);
    if (!still) {
      rotIdle += dt * shot.orbit;
      const ang = Math.sin(rotIdle) * 0.35 + pointer.x * 0.5;
      v3.copy(tgtPos).sub(tgtAt).applyAxisAngle(new THREE.Vector3(0, 1, 0), ang);
      tgtPos.copy(tgtAt).add(v3); tgtPos.y += -pointer.y * 1.2;
    }
    const tau = 0.55;
    if (still) { camPos.copy(tgtPos); camAt.copy(tgtAt); shift = shot.shift; } else {
      camPos.set(api.damp(camPos.x, tgtPos.x, tau, dt), api.damp(camPos.y, tgtPos.y, tau, dt), api.damp(camPos.z, tgtPos.z, tau, dt));
      camAt.set(api.damp(camAt.x, tgtAt.x, tau, dt), api.damp(camAt.y, tgtAt.y, tau, dt), api.damp(camAt.z, tgtAt.z, tau, dt));
      shift = api.damp(shift, shot.shift, tau, dt);
    }
    camera.position.copy(camPos); camera.lookAt(camAt);
    camera.fov = 32; camera.updateProjectionMatrix();
    camera.projectionMatrix.elements[8] = shift;
    camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  });
});
