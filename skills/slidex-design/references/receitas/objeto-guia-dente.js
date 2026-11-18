// Receita Slidex (exemplo real, de um deck entregue). Leia receitas.md antes de adaptar.
// TÉCNICA (reaproveitável): uma cena 3D por abertura de capítulo (data-etapa), perfil de revolução
//   (LatheGeometry) com cúspides deformadas, instrumento que desce até uma profundidade, líquido e
//   material que preenchem a partir de uma ponta, cota ao lado do objeto.
// CONTEÚDO DO EXEMPLO — não copie: as etapas, a profundidade da agulha (COTA_MM) e o que cada
//   etapa mostra são da aula de Endodontia. Sem a medida no SEU original, não há cota.
// O vidro com fresnel e a polpa vermelha são DESTE assunto (o interior do dente é a aula). O seu
// material vem do seu assunto: opaco, traço, pontos, metal (cinematic.md, "O material vem do assunto").
// Dente 3D que conta a aula — cena procedural (sem modelos externos) para o engine Slidex.
// <div class="sx-scene dente" data-scene="dente" data-etapa="0..4"></div>
//   0 capa: o dente vivo, varredura de "radiografia"
//   1 abertura: a broca com cursor desce até o teto da câmara
//   2 instrumentação: a lima desce e limpa o canal
//   3 irrigação: a agulha para na cota do exemplo (COTA_MM antes da ponta); o irrigante reflui
//   4 obturação: o material preenche o canal a partir do ápice
Slidex.scene('dente', (api) => {
  const { THREE, scene, camera, host, pointer } = api;
  const etapa = Number(host.dataset.etapa || 0);

  // ---------------------------------------------------------------- forma
  const APEX = -5.05;              // forame apical (y)
  const MM = 0.4;                  // ~22 mm de dente em ~9 unidades
  const COTA_MM = 3;               // medida DA AULA DE ORIGEM; a sua vem do seu original (ou não existe)
  const bend = (y) => { const k = Math.min(1, Math.max(0, (-1.5 - y) / 3.7)); return 0.32 * k * k; };
  const cusps = (x, y, z, from, amp) => {
    if (y <= from) return y;
    const a = Math.atan2(z, x);
    const k = Math.min(1, (y - from) / 0.9);
    return y + amp * Math.cos(2 * a) * k * k;
  };
  function lathe(profile, segs, zScale, cuspFrom, cuspAmp) {
    const curve = new THREE.CatmullRomCurve3(profile.map(([r, y]) => new THREE.Vector3(r, y, 0)));
    const pts = curve.getPoints(90).map((p) => new THREE.Vector2(Math.max(0, p.x), p.y));
    const g = new THREE.LatheGeometry(pts, segs);
    const pos = g.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i); const y = pos.getY(i); const z = pos.getZ(i) * zScale;
      const yy = cusps(x, y, z, cuspFrom, cuspAmp);
      pos.setXYZ(i, x + bend(y), yy, z);
    }
    g.computeVertexNormals();
    return g;
  }
  const toothGeo = lathe([
    [0.0, -5.25], [0.2, -5.12], [0.34, -4.7], [0.5, -3.9], [0.64, -2.9], [0.78, -1.9],
    [0.9, -0.9], [0.99, 0.1], [1.03, 0.6], [1.17, 1.05], [1.36, 1.65], [1.45, 2.25],
    [1.41, 2.85], [1.27, 3.33], [1.0, 3.66], [0.55, 3.8], [0.0, 3.7],
  ], 96, 0.84, 2.9, 0.26);
  const pulpGeo = lathe([
    [0.0, APEX], [0.06, -4.9], [0.11, -4.3], [0.16, -3.2], [0.21, -2.0], [0.27, -0.7],
    [0.36, 0.5], [0.52, 1.25], [0.6, 1.8], [0.52, 2.25], [0.28, 2.46], [0.0, 2.5],
  ], 48, 0.8, 1.9, 0.22);

  // ---------------------------------------------------------------- materiais
  const shellMat = new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, side: THREE.DoubleSide,
    uniforms: {
      uFade: { value: 0 }, uScan: { value: -99 },
      uCrown: { value: new THREE.Color('#f4f1e6') }, uRoot: { value: new THREE.Color('#cfd6ea') },
    },
    vertexShader: `
      varying vec3 vN; varying vec3 vV; varying float vY;
      void main() {
        vY = position.y;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vV = -mv.xyz; vN = normalMatrix * normal;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uFade; uniform float uScan; uniform vec3 uCrown; uniform vec3 uRoot;
      varying vec3 vN; varying vec3 vV; varying float vY;
      void main() {
        float f = 1.0 - abs(dot(normalize(vN), normalize(vV)));
        float rim = pow(f, 2.4);
        float enamel = smoothstep(0.7, 1.4, vY);
        vec3 col = mix(uRoot, uCrown, enamel);
        float scan = exp(-pow((vY - uScan) * 2.2, 2.0));
        float a = (0.06 + 0.10 * enamel + 0.85 * rim + 0.35 * scan) * uFade;
        gl_FragColor = vec4(col + scan * vec3(1.0, 0.85, 0.3) * 0.6, a);
      }`,
  });
  const pulpMat = new THREE.ShaderMaterial({
    transparent: true,
    uniforms: {
      uFade: { value: 0 }, uLo: { value: -99 }, uHi: { value: -99 }, uT: { value: 0 }, uFlow: { value: 0 },
      cTop: { value: new THREE.Color('#d8475c') }, cMid: { value: new THREE.Color('#d8475c') }, cBot: { value: new THREE.Color('#d8475c') },
      aTop: { value: 0.95 }, aMid: { value: 0.95 }, aBot: { value: 0.95 },
    },
    vertexShader: `
      varying vec3 vN; varying vec3 vV; varying float vY;
      void main() {
        vY = position.y;
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vV = -mv.xyz; vN = normalMatrix * normal;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uFade; uniform float uLo; uniform float uHi; uniform float uT; uniform float uFlow;
      uniform vec3 cTop; uniform vec3 cMid; uniform vec3 cBot; uniform float aTop; uniform float aMid; uniform float aBot;
      varying vec3 vN; varying vec3 vV; varying float vY;
      void main() {
        float shade = 0.65 + 0.35 * abs(dot(normalize(vN), normalize(vV)));
        float top = smoothstep(uHi - 0.04, uHi + 0.04, vY);
        float bot = 1.0 - smoothstep(uLo - 0.04, uLo + 0.04, vY);
        float mid = 1.0 - top - bot;
        vec3 c = cTop * top + cMid * mid + cBot * bot;
        float a = aTop * top + aMid * mid + aBot * bot;
        // irrigante subindo: faixas que correm para cima
        float stripes = 0.5 + 0.5 * sin(vY * 9.0 - uT * 7.0);
        c += mid * uFlow * stripes * 0.1;
        gl_FragColor = vec4(c * shade, a * uFade);
      }`,
  });
  const metal = new THREE.MeshStandardMaterial({ color: '#d9dee8', metalness: 0.55, roughness: 0.3 });
  const darkMetal = new THREE.MeshStandardMaterial({ color: '#8d95a8', metalness: 0.6, roughness: 0.45 });
  const yellow = new THREE.MeshStandardMaterial({ color: '#ffd23f', metalness: 0.0, roughness: 0.55 });
  scene.add(new THREE.HemisphereLight('#ffffff', '#20284a', 2.2));
  const key = new THREE.DirectionalLight('#ffffff', 2.4); key.position.set(4, 6, 8); scene.add(key);

  // ---------------------------------------------------------------- objetos
  const tooth = new THREE.Group();
  const pulp = new THREE.Mesh(pulpGeo, pulpMat); pulp.renderOrder = 1;
  const shell = new THREE.Mesh(toothGeo, shellMat); shell.renderOrder = 2;
  tooth.add(pulp, shell);
  scene.add(tooth);

  // Instrumento que desce pelo eixo: origem do grupo = ponta do instrumento.
  let tool = null;
  let toolFrom = 10; let toolTo = 0;
  if (etapa === 1) {                       // broca esférica com cursor
    tool = new THREE.Group();
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 24, 16), darkMetal); head.position.y = 0.3;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.1, 0.9, 20), metal); neck.position.y = 0.95;
    const shank = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 7, 24), metal); shank.position.y = 4.9;
    const stop = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.09, 12, 32), yellow);
    stop.rotation.x = Math.PI / 2; stop.position.y = 1.15;         // o cursor encosta na coroa
    tool.add(head, neck, shank, stop);
    toolFrom = 9.5; toolTo = 2.62;
  } else if (etapa === 2) {                // lima: haste torcida e afilada + cabo
    tool = new THREE.Group();
    const len = 9.3;
    const g = new THREE.BoxGeometry(0.17, len, 0.17, 1, 160, 1);
    g.translate(0, len / 2, 0);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const y = p.getY(i); const s = 0.35 + 0.65 * (y / len); const a = y * 7.5;
      const x = p.getX(i) * s; const z = p.getZ(i) * s;
      p.setXYZ(i, x * Math.cos(a) - z * Math.sin(a), y, x * Math.sin(a) + z * Math.cos(a));
    }
    g.computeVertexNormals();
    const blade = new THREE.Mesh(g, metal);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 1.4, 6), yellow); handle.position.y = len + 0.7;
    tool.add(blade, handle);
    toolFrom = 10.5; toolTo = APEX + 0.35;
  } else if (etapa === 3) {                // agulha de irrigação
    tool = new THREE.Group();
    const needle = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 7.5, 16), metal); needle.position.y = 3.75;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.3, 1.0, 24), new THREE.MeshStandardMaterial({ color: '#8fb4ff', roughness: 0.4, transparent: true, opacity: 0.85 }));
    hub.position.y = 7.9;
    tool.add(needle, hub);
    toolFrom = 11; toolTo = APEX + COTA_MM * MM;
  }
  if (tool) { tool.visible = false; tooth.add(tool); }

  // Cota ao lado do ápice (irrigação): COTA_MM do exemplo
  let cota = null;
  if (etapa === 3) {
    cota = new THREE.Group();
    const m = new THREE.LineBasicMaterial({ color: '#ffd23f', transparent: true });
    const x = 1.15; const y0 = APEX; const y1 = APEX + COTA_MM * MM;
    const pts = [[x, y0, x, y1], [x - 0.18, y0, x + 0.18, y0], [x - 0.18, y1, x + 0.18, y1]];
    pts.forEach(([a, b, c, d]) => cota.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(a, b, 0.6), new THREE.Vector3(c, d, 0.6)]), m)));
    const cv = document.createElement('canvas'); cv.width = 256; cv.height = 96;
    const ctx = cv.getContext('2d');
    ctx.fillStyle = '#ffd23f'; ctx.font = '700 64px "Atkinson Hyperlegible Next", "Atkinson Hyperlegible", sans-serif';
    ctx.textBaseline = 'middle'; ctx.fillText(`${COTA_MM} mm`, 8, 50);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
    const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
    label.scale.set(1.6, 0.6, 1); label.position.set(x + 1.05, (y0 + y1) / 2, 0.6);
    cota.add(label);
    cota.visible = false;
    tooth.add(cota);
  }

  // Cores do canal por etapa
  const C = (h) => new THREE.Color(h);
  const U = pulpMat.uniforms;
  const LIMPO = C('#e9dfe6'); const PULPA = C('#d8475c'); const IRRIG = C('#ffd23f'); const GUTA = C('#ef8a3c');
  function canal(top, aT, mid, aM, bot, aB) {
    U.cTop.value.copy(top); U.aTop.value = aT; U.cMid.value.copy(mid); U.aMid.value = aM; U.cBot.value.copy(bot); U.aBot.value = aB;
  }
  if (etapa === 2) canal(LIMPO, 0.32, PULPA, 0.95, PULPA, 0.95);
  if (etapa === 3) { canal(LIMPO, 0.32, IRRIG, 0.95, LIMPO, 0.32); U.uFlow.value = 1; }
  if (etapa === 4) canal(LIMPO, 0.32, GUTA, 0.97, LIMPO, 0.32);

  // ---------------------------------------------------------------- tempo
  const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  let enterAt = -1;               // segundos (relógio da cena); -1 = estado final
  let tNow = 0;
  api.onEnter((instant) => { enterAt = instant ? -1 : tNow; });

  camera.position.set(0, -0.75, etapa === 0 ? 17 : 18.5);
  camera.lookAt(0, -0.75, 0);
  tooth.rotation.z = etapa === 0 ? 0.1 : -0.06;
  let rotY = 0.5; let rotX = 0;

  api.onFrame((t, now, dt) => {
    tNow = t;
    const e = enterAt < 0 ? 99 : t - enterAt;
    const still = api.reduced || api.print;
    // entrada do dente
    const fade = ease(e / 0.9);
    shellMat.uniforms.uFade.value = fade; U.uFade.value = fade;
    tooth.scale.setScalar(0.94 + 0.06 * fade);
    // rotação: ocioso + ponteiro
    const idle = still ? 0.5 : (etapa === 0 ? 0.5 + t * 0.22 : 0.5 + Math.sin(t * 0.35) * 0.45);
    rotY = api.damp(rotY, idle + (still ? 0 : pointer.x * 1.1), 0.25, dt);
    rotX = api.damp(rotX, still ? 0 : -pointer.y * 0.35, 0.25, dt);
    tooth.rotation.y = rotY; tooth.rotation.x = rotX;
    // varredura de radiografia (capa): uma passada de cima para baixo
    shellMat.uniforms.uScan.value = etapa === 0 && !still ? 4.2 - 9.8 * Math.min(1, Math.max(0, (e - 0.4) / 2.2)) : -99;
    // instrumento
    const p = ease((e - 0.6) / 1.7);
    if (tool) {
      tool.visible = true;
      tool.position.set(bend(toolTo) * p, toolFrom + (toolTo - toolFrom) * p, 0);
      if (!still) tool.rotation.y += dt * (etapa === 1 ? 14 : etapa === 2 ? 5 : 0);
    }
    U.uT.value = still ? 0 : t;
    if (etapa === 2) U.uHi.value = Math.min(2.6, tool.position.y + 0.05);
    if (etapa === 3) {
      const r = ease((e - 2.1) / 1.4);              // depois que a agulha chega, o irrigante reflui
      U.uLo.value = toolTo - 0.02;
      U.uHi.value = r <= 0 ? -99 : toolTo + (2.6 - toolTo) * r;
      if (U.uHi.value < U.uLo.value) U.uHi.value = U.uLo.value;
      cota.visible = e > 2.4;
      cota.children.forEach((c) => { c.material.opacity = ease((e - 2.4) / 0.6); });
    }
    if (etapa === 4) {
      const f = ease((e - 0.6) / 2.0);
      U.uLo.value = APEX - 0.05;
      U.uHi.value = APEX + (0.35 - APEX) * f;
    }
  });
});
