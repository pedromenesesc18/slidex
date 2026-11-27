/* Slidex · acervo 3D · luz de estúdio
   Setups de luz "de produto": HDRI de estúdio (Poly Haven, CC0) para os reflexos + luz principal
   suave + duas luzes de recorte (contraluz) que desenham a silhueta + preenchimento baixo + fundo
   em degradê (escuro ou claro). Script clássico; precisa do addon RGBELoader vendorizado
   (slidex/vendor/addons/loaders/RGBELoader.js + registro.js) e do HDRI em script
   (acervo/luz/hdri/<id>.hdr.js).

     const luz = SlidexAcervo.luz.estudio(api, { tema: 'escuro', hdri: 'studio_small_03', sombras: true });
     luz.niveis({ chave: 0, recorte: 1, ambiente: 0.1 });   // 0..1 cada (a coreografia anima isso)
     luz.focar(objeto3D)                                     // enquadra a sombra da luz principal

   Retorna { luzes: { chave, recorte, recorte2, preenchimento }, fundo, ambiente (textura PMREM),
             niveis(n), nivel (atuais), focar(obj), dispose() }. */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});

  const TEMAS = {
    // fundo escuro de keynote: preto quente no centro, quase preto nas bordas; recorte frio
    escuro: { hdri: 'studio_small_03', fundoCentro: '#25262b', fundoBorda: '#020203', fundoChao: '#0c0c0e', exposicaoHdri: 0.55, chave: 1.9, recorte: 5.5, recorte2: 3.2, preenchimento: 0.16, corRecorte: '#dfe9ff', corRecorte2: '#ffe6cc', corChave: '#fff6ec' },
    // fundo claro (estúdio branco): sombra suave, reflexos das janelas de luz
    claro: { hdri: 'monochrome_studio_02', fundoCentro: '#fbfbfd', fundoBorda: '#d9dbe0', fundoChao: '#ececf0', exposicaoHdri: 0.9, chave: 2.0, recorte: 2.2, recorte2: 1.4, preenchimento: 0.35, corRecorte: '#ffffff', corRecorte2: '#fff3e6', corChave: '#ffffff' },
  };

  // Decodifica o .hdr guardado em base64 (síncrono: a primeira imagem do PDF já sai com reflexo).
  function texturaHdri(THREE, id, exposicao = 1, giro = 0) {
    const b64 = (raiz.SLIDEX_HDRI || {})[id];
    if (!b64) return null;
    const bin = atob(b64);
    const buf = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) buf[i] = bin.charCodeAt(i);
    const { RGBELoader } = raiz.SlidexAddons.usar(THREE, 'loaders/RGBELoader');
    const loader = new RGBELoader().setDataType(THREE.FloatType);
    const td = loader.parse(buf.buffer);
    // exposição e giro (em torno de +y) aplicados nos dados: no r160 o environment não gira
    const w = td.width; const h = td.height; const src = td.data;
    const dst = new Float32Array(src.length);
    const desl = Math.round(((((giro % 360) + 360) % 360) / 360) * w);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const s = (y * w + x) * 4; const d = (y * w + ((x + desl) % w)) * 4;
      dst[d] = src[s] * exposicao; dst[d + 1] = src[s + 1] * exposicao; dst[d + 2] = src[s + 2] * exposicao; dst[d + 3] = 1;
    }
    const tex = new THREE.DataTexture(dst, w, h, THREE.RGBAFormat, THREE.FloatType);
    tex.colorSpace = THREE.LinearSRGBColorSpace;
    tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter;
    tex.generateMipmaps = false; tex.flipY = true;
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.needsUpdate = true;
    return tex;
  }

  // Fundo: esfera enorme por trás de tudo, degradê radial em volta da direção "foco" (o objeto) e
  // um leve chão. É objeto da cena (o DOF o desfoca, o AO o ignora): userData.fundo = true.
  function fundo(THREE, t) {
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        centro: { value: new THREE.Color(t.fundoCentro) }, borda: { value: new THREE.Color(t.fundoBorda) }, chao: { value: new THREE.Color(t.fundoChao) },
        foco: { value: new THREE.Vector3(0, 0, -1) }, abertura: { value: 0.55 }, brilho: { value: 1 },
      },
      vertexShader: 'varying vec3 vDir; void main() { vec4 w = modelMatrix * vec4(position, 1.0); vDir = w.xyz - cameraPosition; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform vec3 centro, borda, chao, foco; uniform float abertura, brilho; varying vec3 vDir;
        float h(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
        void main() {
          vec3 d = normalize(vDir);
          float a = acos(clamp(dot(d, normalize(foco)), -1.0, 1.0));
          float t = smoothstep(0.0, abertura, a);
          vec3 c = mix(centro, borda, t);
          c = mix(c, chao, smoothstep(0.05, -0.35, d.y) * 0.5);
          c *= brilho;
          c += (h(gl_FragCoord.xy) - 0.5) / 255.0;   // pontilhado: sem faixas no degradê
          gl_FragColor = vec4(c, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      side: THREE.BackSide, depthWrite: false, toneMapped: false,
    });
    const m = new THREE.Mesh(new THREE.SphereGeometry(600, 48, 24), mat);
    m.name = 'fundo-estudio'; m.renderOrder = -100; m.frustumCulled = false;
    m.userData.fundo = true; m.userData.semAO = true;
    return m;
  }

  function estudio(api, o = {}) {
    const { THREE, scene, renderer, camera } = api;
    const t = { ...TEMAS[o.tema || 'escuro'], ...(o.cores || {}) };
    const hdri = o.hdri || t.hdri;
    // ambiente (reflexos): PMREM do HDRI; sem o HDRI carregado, um estúdio gerado (caixas de luz)
    const pmrem = new THREE.PMREMGenerator(renderer);
    let ambiente = null;
    const tex = texturaHdri(THREE, hdri, (o.exposicaoHdri ?? t.exposicaoHdri), o.giroHdri ?? 0);
    if (tex) { ambiente = pmrem.fromEquirectangular(tex).texture; tex.dispose(); }
    else {
      console.warn(`[acervo] HDRI "${hdri}" não carregado (inclua acervo/luz/hdri/${hdri}.hdr.js); usando estúdio gerado.`);
      const env = new THREE.Scene();
      env.add(new THREE.Mesh(new THREE.BoxGeometry(30, 30, 30), new THREE.MeshBasicMaterial({ color: '#050506', side: THREE.BackSide })));
      const painel = (w, h, c, p, r) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide })); m.position.set(...p); m.rotation.set(...r); env.add(m); };
      painel(10, 6, '#ffffff', [0, 12, 4], [Math.PI / 2, 0, 0]);
      painel(3, 12, '#cfe0ff', [-13, 2, -6], [0, Math.PI / 2, 0]);
      painel(3, 12, '#ffe7cf', [13, 2, -6], [0, -Math.PI / 2, 0]);
      ambiente = pmrem.fromScene(env, 0.04).texture;
    }
    pmrem.dispose();
    scene.environment = ambiente;

    // luzes (direções pensadas para câmera em +z olhando a origem)
    const raio = o.raio || 20;   // tamanho do objeto (mm): posiciona as luzes e a câmera de sombra
    const chave = new THREE.DirectionalLight(t.corChave, t.chave);
    chave.position.set(-0.9 * raio, 1.5 * raio, 1.1 * raio);
    const recorte = new THREE.DirectionalLight(t.corRecorte, t.recorte);
    recorte.position.set(1.3 * raio, 0.6 * raio, -1.4 * raio);
    const recorte2 = new THREE.DirectionalLight(t.corRecorte2, t.recorte2);
    recorte2.position.set(-1.5 * raio, 0.2 * raio, -1.1 * raio);
    const preenchimento = new THREE.HemisphereLight('#dfe6ff', '#1a1410', t.preenchimento);
    const alvo = new THREE.Object3D(); scene.add(alvo);
    [chave, recorte, recorte2].forEach((l) => { l.target = alvo; scene.add(l); });
    scene.add(preenchimento);
    if (o.sombras) {
      chave.castShadow = true;
      chave.shadow.mapSize.set(o.mapaSombra || 4096, o.mapaSombra || 4096);
      const c = chave.shadow.camera; c.left = -raio; c.right = raio; c.top = raio; c.bottom = -raio; c.near = 0.5; c.far = raio * 5;
      chave.shadow.bias = -0.0004; chave.shadow.normalBias = 0.04;
    }
    const bg = o.fundo === false ? null : fundo(THREE, t);
    if (bg) scene.add(bg);

    const base = { chave: t.chave, recorte: t.recorte, recorte2: t.recorte2, preenchimento: t.preenchimento };
    const nivel = { chave: 1, recorte: 1, ambiente: 1, fundo: 1 };
    const envMats = new Set();
    function niveis(n) {
      Object.assign(nivel, n);
      chave.intensity = base.chave * nivel.chave;
      recorte.intensity = base.recorte * nivel.recorte;
      recorte2.intensity = base.recorte2 * nivel.recorte;
      preenchimento.intensity = base.preenchimento * nivel.ambiente;
      // reflexo do HDRI acompanha o "ambiente" (no escuro total o objeto some de verdade)
      scene.traverse((ob) => {
        const ms = ob.material ? (Array.isArray(ob.material) ? ob.material : [ob.material]) : [];
        ms.forEach((m) => {
          if (m.envMapIntensity === undefined) return;
          if (m.userData.envBase === undefined) m.userData.envBase = m.envMapIntensity;
          m.envMapIntensity = m.userData.envBase * nivel.ambiente;
          envMats.add(m);
        });
      });
      if (bg) bg.material.uniforms.brilho.value = nivel.fundo;
    }
    function focar(obj, centro) {
      const box = new THREE.Box3().setFromObject(obj);
      const c = centro || box.getCenter(new THREE.Vector3());
      alvo.position.copy(c);
      [chave, recorte, recorte2].forEach((l, i) => { const p = [chave, recorte, recorte2][i]; p.updateMatrixWorld(); });
      const s = box.getBoundingSphere(new THREE.Sphere()).radius;
      if (o.sombras) { const k = chave.shadow.camera; k.left = -s; k.right = s; k.top = s; k.bottom = -s; k.updateProjectionMatrix(); }
    }
    // o fundo acompanha a câmera (o centro do degradê fica atrás do objeto)
    function atualizar(alvoVisto) {
      if (!bg) return;
      const at = alvoVisto || alvo.position;
      bg.position.copy(camera.position);
      bg.material.uniforms.foco.value.copy(at).sub(camera.position).normalize();
    }
    // direção da luz principal (vetor do alvo para a luz, normalizado × raio): luz rasante
    // revela relevo (sulcos, cúspides); a do topo ilumina por igual.
    const dirBase = chave.position.clone().normalize();
    function direcaoChave(d) {
      const v = d ? new THREE.Vector3(...d).normalize() : dirBase;
      chave.position.copy(alvo.position).addScaledVector(v, 2 * raio);
    }
    function dispose() {
      [chave, recorte, recorte2, preenchimento, alvo].forEach((l) => scene.remove(l));
      if (bg) { scene.remove(bg); bg.geometry.dispose(); bg.material.dispose(); }
      if (ambiente) ambiente.dispose();
    }
    return { luzes: { chave, recorte, recorte2, preenchimento }, fundo: bg, ambiente, niveis, nivel, focar, atualizar, direcaoChave, dirBase, dispose, tema: t };
  }

  A.luz = { estudio, temas: TEMAS, texturaHdri };
})(typeof window !== 'undefined' ? window : globalThis);
