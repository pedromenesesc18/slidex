/* Slidex · acervo 3D · render (presets de qualidade)
   Liga o pós-processamento do three (EffectComposer) numa cena do Slidex SEM mexer no engine: o
   engine continua chamando renderer.render(scene, camera); aqui essa chamada passa a desenhar a
   cadeia de passes, e o setSize/setPixelRatio do engine redimensiona tudo junto.

     const r = SlidexAcervo.render.instalar(api, { qualidade: 'auto', dof: { foco: 70 } });
     r.qualidade        // 'ultra' | 'padrao'
     r.foco(distancia)  // profundidade de campo (mm na cena do acervo)

   Qualidade (ordem de decisão): ?qualidade=ultra|padrao na URL → opts.qualidade → atributo
   data-quality do .sx-deck (ou do host da cena) → 'padrao'. 'auto' = ultra se houver GPU de
   verdade, padrão no renderizador por software (SwiftShader/llvmpipe, como no QA).

   ULTRA (PC com GPU dedicada): supersampling (pixelRatio × 1,5, até 4K no buffer), MSAA 4× no
     render HDR (meia precisão), sombras suaves (mapa 4096), AO de horizonte (GTAO, com denoise),
     profundidade de campo (Bokeh), bloom suave (só o que passa de ~0,9 de luminância), tone mapping
     ACES (ou AgX) e saída sRGB (OutputPass), SMAA no fim.
   PADRÃO (máquina comum, projetor da sala): render direto, MSAA do canvas, pixelRatio ≤ 1,5, sem
     sombras nem pós; mesmo tone mapping. O objeto é o mesmo: só muda o acabamento. */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});

  const PRESETS = {
    ultra: { superamostragem: 1.5, maxPixels: 3840 * 2160, msaa: 4, sombras: true, ao: true, dof: true, bloom: true, smaa: true, malha: 'ultra' },
    padrao: { superamostragem: 1, maxPixels: 2560 * 1440, maxRatio: 1.5, msaa: 0, sombras: false, ao: false, dof: false, bloom: false, smaa: false, malha: 'padrao' },
  };

  function gpuDeSoftware(renderer) {
    try {
      const gl = renderer.getContext();
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const nome = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
      return /swiftshader|llvmpipe|software|basic render/i.test(nome);
    } catch (e) { return false; }
  }

  function decidir(api, opts) {
    const url = new URLSearchParams(location.search).get('qualidade');
    const deck = document.querySelector('.sx-deck');
    const attr = (api.host && api.host.closest('[data-quality]')) || (deck && deck.closest('[data-quality]')) || document.querySelector('[data-quality]');
    let q = url || opts.qualidade || (attr && attr.dataset.quality) || 'padrao';
    if (q === 'padrão') q = 'padrao';
    // 'auto', ou ultra pedido pelo deck numa GPU de software (QA, máquina sem aceleração): padrão.
    // Só a URL (?qualidade=ultra) força o ultra mesmo assim (prévias em alta no SwiftShader).
    if (q === 'auto' || (q === 'ultra' && !url && gpuDeSoftware(api.renderer))) {
      const soft = gpuDeSoftware(api.renderer);
      if (q === 'ultra' && soft) console.info('[acervo] ultra pedido, mas a GPU é de software: usando padrão (force com ?qualidade=ultra).');
      q = soft ? 'padrao' : 'ultra';
    }
    return PRESETS[q] ? q : 'padrao';
  }

  function instalar(api, opts = {}) {
    const { THREE, renderer, scene, camera } = api;
    const qualidade = decidir(api, opts);
    const P = { ...PRESETS[qualidade], ...(opts.preset || {}) };
    renderer.toneMapping = opts.toneMapping === 'agx' ? THREE.AgXToneMapping : THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = opts.exposicao ?? 1.0;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    if (P.sombras) { renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; }

    // pixelRatio: o engine pede o dele (tela × escala do slide, ≤ 2); o preset multiplica
    // (superamostragem) e limita pelo total de pixels do buffer (4K no ultra).
    const setPR0 = renderer.setPixelRatio.bind(renderer);
    let prPedido = renderer.getPixelRatio();
    let ajustando = false;   // o setPixelRatio do three chama setSize por dentro
    const ajustarPR = () => {
      if (ajustando) return;
      ajustando = true;
      const s = renderer.getSize(new THREE.Vector2());
      let pr = prPedido * (api.print ? 1 : P.superamostragem);
      if (P.maxRatio) pr = Math.min(pr, P.maxRatio);
      const px = s.x * s.y * pr * pr;
      if (P.maxPixels && px > P.maxPixels) pr *= Math.sqrt(P.maxPixels / px);
      try { setPR0(Math.max(0.5, pr)); } finally { ajustando = false; }
    };
    renderer.setPixelRatio = (pr) => { prPedido = pr; ajustarPR(); };

    const ctl = { qualidade, preset: P, composer: null, passes: {}, foco: () => {}, ativo: true };
    const usar = (k) => raiz.SlidexAddons.usar(THREE, k);
    if (!P.ao && !P.dof && !P.bloom && !P.smaa) {
      const setSize0 = renderer.setSize.bind(renderer);
      renderer.setSize = (w, h, st) => { setSize0(w, h, st); if (!ajustando) ajustarPR(); };
      ajustarPR();
      return ctl;
    }

    // ------------------------------------------------ cadeia de passes (ultra)
    const { EffectComposer } = usar('postprocessing/EffectComposer');
    const { RenderPass } = usar('postprocessing/RenderPass');
    const { OutputPass } = usar('postprocessing/OutputPass');
    const tam = renderer.getSize(new THREE.Vector2());
    const rt = new THREE.WebGLRenderTarget(tam.x * renderer.getPixelRatio(), tam.y * renderer.getPixelRatio(), { type: THREE.HalfFloatType, samples: P.msaa || 0 });
    const composer = new EffectComposer(renderer, rt);
    const passes = ctl.passes;
    passes.render = new RenderPass(scene, camera);
    composer.addPass(passes.render);
    // o que não entra nos passes de profundidade/normal (fantasmas aditivos, fundo)
    const semProfundidade = (o) => o.isMesh && (o.userData.semAO || (o.material && o.material.transparent && o.material.depthWrite === false));
    if (P.ao) {
      const { GTAOPass } = usar('postprocessing/GTAOPass');
      const ao = new GTAOPass(scene, camera, tam.x, tam.y);
      const ov = ao.overrideVisibility.bind(ao);
      ao.overrideVisibility = function () { ov(); scene.traverse((o) => { if (semProfundidade(o)) o.visible = false; }); };
      ao.updateGtaoMaterial({ radius: opts.ao?.raio ?? 1.8, distanceExponent: 1.4, thickness: opts.ao?.espessura ?? 1.2, scale: 1.0, samples: 16 });
      ao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 6, rings: 2, samples: 16 });
      ao.blendIntensity = opts.ao?.intensidade ?? 0.85;
      composer.addPass(ao);
      passes.ao = ao;
    }
    if (P.dof) {
      const { BokehPass } = usar('postprocessing/BokehPass');
      const dof = new BokehPass(scene, camera, { focus: opts.dof?.foco ?? 70, aperture: opts.dof?.abertura ?? 0.00012, maxblur: opts.dof?.maxblur ?? 0.006 });
      const r0 = dof.render.bind(dof);
      dof.render = function (...a) {
        const escondidos = [];
        scene.traverse((o) => { if (semProfundidade(o) && o.visible && !o.userData.fundo) { o.visible = false; escondidos.push(o); } });
        r0(...a);
        escondidos.forEach((o) => { o.visible = true; });
      };
      composer.addPass(dof);
      passes.dof = dof;
      ctl.foco = (d) => { dof.uniforms.focus.value = d; };
      ctl.abertura = (a) => { dof.uniforms.aperture.value = a; };
    }
    if (P.bloom) {
      const { UnrealBloomPass } = usar('postprocessing/UnrealBloomPass');
      const bloom = new UnrealBloomPass(new THREE.Vector2(tam.x, tam.y), opts.bloom?.forca ?? 0.22, opts.bloom?.raio ?? 0.55, opts.bloom?.limiar ?? 1.3);
      // Bloom só do EXCESSO, com teto. O passa-alta do three passa o pixel INTEIRO acima do limiar:
      // o aço sob o HDRI de estúdio fica quase todo acima de 1,3 e o reflexo do softbox chega a
      // dezenas de vezes isso; o desfoque espalhava essa energia e a peça inteira "acendia" (grampo:
      // halo em 16% da tela, área aparente 2× a real; 2026-12-06). Aqui entra no bloom só o que passa
      // do limiar (luminância v − limiar), limitado a `teto`: o brilho fica no reflexo, a peça não brilha.
      const hp = bloom.materialHighPassFilter;
      hp.uniforms.uTeto = { value: opts.bloom?.teto ?? 1.0 };
      hp.fragmentShader = hp.fragmentShader
        .replace('uniform float luminosityThreshold;', 'uniform float luminosityThreshold;\n\t\tuniform float uTeto;')
        .replace('gl_FragColor = mix( outputColor, texel, alpha );', 'texel.rgb *= clamp( v - luminosityThreshold, 0.0, uTeto ) / max( v, 1e-4 );\n\t\t\tgl_FragColor = mix( outputColor, texel, alpha );');
      if (!/luminosityThreshold, 0\.0, uTeto/.test(hp.fragmentShader)) console.warn('[acervo] teto do bloom não aplicado (shader do three mudou?)');
      hp.needsUpdate = true;
      ctl.tetoBloom = (t) => { hp.uniforms.uTeto.value = t; };
      composer.addPass(bloom);
      passes.bloom = bloom;
    }
    passes.output = new OutputPass();
    composer.addPass(passes.output);
    if (P.smaa) {
      const { SMAAPass } = usar('postprocessing/SMAAPass');
      passes.smaa = new SMAAPass(tam.x * renderer.getPixelRatio(), tam.y * renderer.getPixelRatio());
      composer.addPass(passes.smaa);
    }
    ctl.composer = composer;

    // o engine continua chamando renderer.render(scene, camera): vira composer.render()
    const render0 = renderer.render.bind(renderer);
    let dentro = false;
    let ultimo = performance.now();
    // QA do engine (?print): a "máscara" é o mesmo quadro sem os objetos de fundo
    // (userData.fundo escondidos) e precisa de alfa limpo → render direto, sem passes.
    const fundos = [];
    const mascara = () => {
      if (!fundos.length) scene.traverse((o) => { if (o.userData && o.userData.fundo) fundos.push(o); });
      return fundos.length > 0 && fundos.every((o) => !o.visible);
    };
    renderer.render = (s, c) => {
      if (dentro || s !== scene || !ctl.ativo || (api.print && mascara())) return render0(s, c);
      dentro = true;
      try {
        const agora = performance.now();
        composer.render(Math.min(0.1, (agora - ultimo) / 1000));
        ultimo = agora;
      } finally { dentro = false; }
      return undefined;
    };
    const setSize0 = renderer.setSize.bind(renderer);
    renderer.setSize = (w, h, st) => {
      setSize0(w, h, st);
      if (ajustando) return;
      ajustarPR();
      composer.setPixelRatio(renderer.getPixelRatio());
      composer.setSize(w, h);
    };
    ajustarPR();
    composer.setPixelRatio(renderer.getPixelRatio());
    composer.setSize(tam.x, tam.y);
    return ctl;
  }

  A.render = { instalar, presets: PRESETS, gpuDeSoftware, decidir };
})(typeof window !== 'undefined' ? window : globalThis);
