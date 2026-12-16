/* Slidex · acervo 3D · materiais
   Biblioteca PBR (MeshPhysicalMaterial do three r160) para objetos de odontologia. Script clássico.

     const m = SlidexAcervo.materiais.esmalte(THREE);            // material pronto
     SlidexAcervo.materiais.catalogo                               // nome → { rotulo, base, notas }

   Unidades da cena: milímetros (thickness, attenuationDistance, translucidez em mm).
   Os números físicos (IOR, rugosidade) são aproximações para render, não dados de aula; a base de
   cada um está em `catalogo[nome].base`. Translucidez ("subsurface aproximado"): a luz que vem de
   trás atravessa as partes finas (cúspides, ápice, borda da gengiva) — termo de retroiluminação por
   luz direcional, atenuado pelo atributo `espessura` (0 fino · 1 grosso) quando a malha o tem. */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});

  // ------------------------------------------------------------ translucidez (onBeforeCompile)
  // Junta-se a outros onBeforeCompile (encadeia). opts: { cor, forca, distorcao, potencia, ambiente, espessura }
  function translucidez(THREE, mat, o = {}) {
    const u = {
      uSssCor: { value: new THREE.Color(o.cor || '#ffb98a') },
      uSssForca: { value: o.forca ?? 0.8 },
      uSssDist: { value: o.distorcao ?? 0.35 },
      uSssPot: { value: o.potencia ?? 3.0 },
      uSssAmb: { value: o.ambiente ?? 0.12 },
      uSssEsp: { value: o.espessura ?? 0.85 },
    };
    mat.userData.sss = u;
    encadear(mat, (shader) => {
      Object.assign(shader.uniforms, u);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float espessura;\nvarying float vSssEsp;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSssEsp = espessura;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uSssCor; uniform float uSssForca, uSssDist, uSssPot, uSssAmb, uSssEsp;\nvarying float vSssEsp;')
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
        {
          float fino = mix(1.0, 1.0 - clamp(vSssEsp, 0.0, 1.0), uSssEsp);
          vec3 sss = vec3(0.0);
          #if NUM_DIR_LIGHTS > 0
          for (int i = 0; i < NUM_DIR_LIGHTS; i++) {
            vec3 Lt = directionalLights[i].direction;
            vec3 Ht = normalize(Lt + geometryNormal * uSssDist);
            float t = pow(saturate(dot(geometryViewDir, -Ht)), uSssPot);
            sss += directionalLights[i].color * t;
          }
          #endif
          reflectedLight.directDiffuse += uSssCor * diffuseColor.rgb * sss * uSssForca * fino;
          reflectedLight.indirectDiffuse += uSssCor * diffuseColor.rgb * uSssAmb * fino;
        }`);
    }, 'sss');
    return mat;
  }
  // onBeforeCompile encadeado + chave de cache (cada combinação compila um programa só)
  function encadear(mat, fn, chave) {
    const antes = mat.onBeforeCompile;
    const chaveAntes = mat.customProgramCacheKey ? mat.customProgramCacheKey.call(mat) : '';
    mat.onBeforeCompile = function (shader, renderer) {
      if (antes && antes !== THREE_NOOP) antes.call(this, shader, renderer);
      fn(shader, renderer);
    };
    mat.customProgramCacheKey = () => `${chaveAntes}|${chave}`;
    return mat;
  }
  const THREE_NOOP = function () {};

  // Cemento abaixo da JAC: a malha "dentina" do dente tem o atributo `jac` (mm acima da JAC);
  // abaixo dela a cor/rugosidade viram as do cemento.
  function comCemento(THREE, mat, o = {}) {
    const u = { uCemCor: { value: new THREE.Color(o.cor || '#cdb27c') }, uCemRug: { value: o.rugosidade ?? 0.62 } };
    encadear(mat, (shader) => {
      Object.assign(shader.uniforms, u);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float jac;\nvarying float vJac;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvJac = jac;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform vec3 uCemCor; uniform float uCemRug; varying float vJac;')
        .replace('#include <color_fragment>', '#include <color_fragment>\nfloat cem = 1.0 - smoothstep(-0.12, 0.12, vJac);\ndiffuseColor.rgb = mix(diffuseColor.rgb, uCemCor, cem);')
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, uCemRug, cem);');
    }, 'cemento');
    return mat;
  }

  // Cavidade "assada" na malha (atributo `cavidade`, 0 aberto · 1 fundo do sulco): escurece difuso
  // e reflexo nos sulcos, fossetas e furca. Sem o atributo, o valor é 0 e nada muda.
  function comCavidade(THREE, mat, forca = 0.75) {
    return encadear(mat, (shader) => {
      shader.uniforms.uCavForca = { value: forca };
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float cavidade;\nvarying float vCav;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCav = cavidade;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nuniform float uCavForca; varying float vCav;')
        .replace('#include <aomap_fragment>', '#include <aomap_fragment>\n{ float oc = 1.0 - uCavForca * smoothstep(0.08, 0.75, vCav);\n  reflectedLight.indirectDiffuse *= oc; reflectedLight.indirectSpecular *= mix(1.0, oc, 0.8);\n  reflectedLight.directDiffuse *= mix(1.0, oc, 0.7); reflectedLight.directSpecular *= mix(1.0, oc, 0.6); }');
    }, 'cavidade');
  }

  const fis = (THREE, base, o = {}) => new THREE.MeshPhysicalMaterial({ ...base, ...o });

  // ------------------------------------------------------------ biblioteca
  const catalogo = {
    esmalte: { rotulo: 'Esmalte', base: 'IOR ~1,62 (hidroxiapatita); translúcido, brilhante quando úmido; transmissão com espessura e atenuação levemente quente; verniz fino (película úmida)', usa: 'transmissão (pesado: na GPU comum, use qualidade padrão)' },
    dentina: { rotulo: 'Dentina', base: 'IOR ~1,54; marfim-amarelada, opaca e mais fosca que o esmalte; translucidez quente nas partes finas', usa: 'atributo jac na malha → cemento abaixo da JAC' },
    cemento: { rotulo: 'Cemento', base: 'amarelo mais escuro e fosco que a dentina, superfície da raiz' },
    polpa: { rotulo: 'Polpa', base: 'tecido mole vascularizado: vermelho, úmido, translúcido' },
    ossoCortical: { rotulo: 'Osso cortical', base: 'denso, branco-marfim, fosco' },
    ossoTrabecular: { rotulo: 'Osso trabecular', base: 'poroso, mais escuro/amarelado, com manchas de medula (ruído 3D no shader)' },
    gengiva: { rotulo: 'Gengiva', base: 'rosa coral, úmida (verniz), translucidez avermelhada na borda fina' },
    gutaPercha: { rotulo: 'Guta-percha', base: 'cone rosa-alaranjado, cerosa, semifosca' },
    acoInox: { rotulo: 'Aço inoxidável polido', base: 'metal, rugosidade baixa, reflexo do estúdio (precisa de environment)' },
    niti: { rotulo: 'NiTi', base: 'metal acinzentado levemente quente; variantes "dourado" e "azul" (tratamento térmico de superfície das limas)' },
    resina: { rotulo: 'Resina composta', base: 'cor de dente, leve transmissão, brilho de polimento' },
    vidroTubete: { rotulo: 'Vidro de tubete', base: 'vidro borossilicato: IOR ~1,47, transmissão total, sem rugosidade' },
    borracha: { rotulo: 'Borracha (lençol, êmbolo)', base: 'fosca, com brilho de borda (sheen); cor por opção' },
    tampa: { rotulo: 'Tampa de corte', base: 'face plana do corte pintada pelos campos do objeto (esmalte, dentina com linhas de crescimento, pré-dentina, polpa, cemento)' },
    fantasma: { rotulo: 'Fantasma (raio-x/translúcido)', base: 'borda de Fresnel aditiva, sem profundidade: mostra a forma e deixa ver o que está dentro' },
    polpaBrilho: { rotulo: 'Polpa acesa', base: 'emissiva com borda mais clara: o canal "aceso" dentro do fantasma (ganha bloom no ultra)' },
  };

  const M = {
    catalogo,
    translucidez, comCemento, comCavidade, encadear,
    esmalte: (THREE, o = {}) => comCavidade(THREE, translucidez(THREE, fis(THREE, {
      // marfim, não porcelana (2026-12-06, na GPU: #ebe8df / transmissão 0,5 / atenuação 2,6 dava a coroa
      // branca e opaca com salto duro na JAC; mais translúcido que isto (0,8) puxa para cinza-vidro)
      color: '#e8e1cf', roughness: 0.2, metalness: 0, ior: 1.62, specularIntensity: 1,
      transmission: 0.65, thickness: 1.4, attenuationColor: new THREE.Color('#e6cfa4'), attenuationDistance: 2.0,
      clearcoat: 0.3, clearcoatRoughness: 0.1, envMapIntensity: 1.0,
      polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1,
    }, o), { cor: '#ffd2a8', forca: 0.55, distorcao: 0.3, potencia: 4, ambiente: 0.05 }), 0.8),
    dentina: (THREE, o = {}) => comCavidade(THREE, comCemento(THREE, translucidez(THREE, fis(THREE, {
      color: '#e6cc98', roughness: 0.46, metalness: 0, ior: 1.54, sheen: 0.25, sheenRoughness: 0.6, sheenColor: new THREE.Color('#fff1d6'),
      envMapIntensity: 0.8,
    }, o), { cor: '#ffad78', forca: 0.7, distorcao: 0.4, potencia: 3, ambiente: 0.08 })), 0.7),
    cemento: (THREE, o = {}) => fis(THREE, { color: '#cdb27c', roughness: 0.62, envMapIntensity: 0.7 }, o),
    polpa: (THREE, o = {}) => translucidez(THREE, fis(THREE, {
      color: '#b42f3c', roughness: 0.36, clearcoat: 0.6, clearcoatRoughness: 0.25, envMapIntensity: 0.8,
    }, o), { cor: '#ff5a46', forca: 1.0, distorcao: 0.5, potencia: 2.5, ambiente: 0.2, espessura: 0 }),
    ossoCortical: (THREE, o = {}) => fis(THREE, { color: '#e8dfca', roughness: 0.58, sheen: 0.2, sheenColor: new THREE.Color('#fff5e0') }, o),
    ossoTrabecular: (THREE, o = {}) => {
      const m = fis(THREE, { color: '#d9c39b', roughness: 0.75 }, o);
      return encadear(m, (shader) => {
        shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPosObj;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPosObj = position;');
        shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>
          varying vec3 vPosObj;
          float hashT(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
          float celula(vec3 p) { vec3 i = floor(p); vec3 f = fract(p); float d = 1.0;
            for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
              vec3 g = vec3(float(x), float(y), float(z)); vec3 o = vec3(hashT(i + g), hashT(i + g + 7.1), hashT(i + g + 3.3));
              d = min(d, length(g + o - f)); }
            return d; }`)
          .replace('#include <color_fragment>', '#include <color_fragment>\nfloat poro = smoothstep(0.38, 0.22, celula(vPosObj * 1.6));\ndiffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.55, 0.32, 0.22), poro * 0.75);');
      }, 'trabecular');
    },
    gengiva: (THREE, o = {}) => translucidez(THREE, fis(THREE, {
      color: '#d9787c', roughness: 0.42, clearcoat: 0.55, clearcoatRoughness: 0.3, sheen: 0.3, sheenColor: new THREE.Color('#ffc2c2'),
    }, o), { cor: '#ff6a5a', forca: 0.9, ambiente: 0.15 }),
    gutaPercha: (THREE, o = {}) => fis(THREE, { color: '#e2703c', roughness: 0.5, clearcoat: 0.15, sheen: 0.4, sheenColor: new THREE.Color('#ffb48a') }, o),
    acoInox: (THREE, o = {}) => fis(THREE, { color: '#d9dde2', metalness: 1, roughness: 0.12, envMapIntensity: 1.2 }, o),
    niti: (THREE, o = {}) => {
      const cores = { natural: '#c7c3bb', dourado: '#d8b46a', azul: '#5a76b8' };
      return fis(THREE, { color: cores[o.variante || 'natural'] || o.variante, metalness: 1, roughness: 0.24, envMapIntensity: 1.1, clearcoat: o.variante && o.variante !== 'natural' ? 0.4 : 0 }, { ...o, variante: undefined });
    },
    resina: (THREE, o = {}) => fis(THREE, { color: '#eee3cd', roughness: 0.22, transmission: 0.18, thickness: 1.0, ior: 1.55, clearcoat: 0.5, clearcoatRoughness: 0.08 }, o),
    vidroTubete: (THREE, o = {}) => fis(THREE, { color: '#ffffff', roughness: 0.02, transmission: 1, thickness: 0.6, ior: 1.47, specularIntensity: 1, envMapIntensity: 1.2 }, o),
    borracha: (THREE, o = {}) => fis(THREE, { color: o.cor || '#2f7d57', roughness: 0.78, sheen: 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color('#ffffff') }, { ...o, cor: undefined }),

    // ---------------------------------------------------------- tampa do corte
    // opts.campo = { textura (RGBA: dente, dentina, polpa, altura/JAC), largura, altura, tamanho: [u, v] mm }
    tampa: (THREE, o = {}) => {
      const c = o.campo;
      const mat = new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.5, side: THREE.DoubleSide, envMapIntensity: 0.45 });
      const u = {
        uCampo: { value: c.textura },
        uTexel: { value: new THREE.Vector2(1 / c.largura, 1 / c.altura) },
        uTam: { value: new THREE.Vector2(c.tamanho[0], c.tamanho[1]) },
        uEsmalte: { value: new THREE.Color(o.esmalte || '#e2e6e8') },
        uEsmalteFundo: { value: new THREE.Color(o.esmalteFundo || '#d9dcd6') },
        uDentina: { value: new THREE.Color(o.dentina || '#dfc290') },
        uDentinaFundo: { value: new THREE.Color(o.dentinaFundo || '#d2b07a') },
        uPredentina: { value: new THREE.Color(o.predentina || '#c9a56f') },
        uPolpa: { value: new THREE.Color(o.polpa || '#8e1424') },
        uPolpaBorda: { value: new THREE.Color(o.polpaBorda || '#b83546') },
        uCemento: { value: new THREE.Color(o.cemento || '#c4a46a') },
        uBrilhoTampa: { value: o.brilho ?? 0.72 },
      };
      // canal preparado (gerador de dente, preparo(t)): o volume da lima sai da tampa na hora. mapa =
      // textura (s no trilho, canal, ρ do eixo, perto de canal); lima = envelope (D0, conicidade, Ø máx.,
      // Lt, yD16, folga, tan da ponta); uPrepSP = ponta da lima virtual (s) de cada canal (até 4)
      const PR = o.preparo;
      if (PR) {
        const L = PR.lima;
        Object.assign(u, {
          uPrepMapa: { value: PR.mapa }, uPrepSP: { value: new THREE.Vector4(-99, -99, -99, -99) },
          uPrepLima: { value: new THREE.Vector4(L.D0, L.conicidade, L.diametroMax, L.Lt) },
          uPrepExtra: { value: new THREE.Vector3(L.yD16, L.folga, L.tanPonta) },
        });
      }
      mat.userData.tampa = u;
      return encadear(mat, (shader) => {
        Object.assign(shader.uniforms, u);
        shader.vertexShader = shader.vertexShader
          .replace('#include <common>', '#include <common>\nvarying vec2 vCorte;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvCorte = uv;');
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', `#include <common>
            varying vec2 vCorte;
            uniform sampler2D uCampo; uniform vec2 uTexel, uTam;
            uniform vec3 uEsmalte, uEsmalteFundo, uDentina, uDentinaFundo, uPredentina, uPolpa, uPolpaBorda, uCemento;
            float h1(float n) { return fract(sin(n) * 43758.5453); }
            float ruido1(float x) { float i = floor(x); float f = fract(x); return mix(h1(i), h1(i + 1.0), f * f * (3.0 - 2.0 * f)); }
            float tampaRug; uniform float uBrilhoTampa;
            ${PR ? `uniform sampler2D uPrepMapa; uniform vec4 uPrepSP, uPrepLima; uniform vec3 uPrepExtra;
            float raioLimaPrep(float y) {
              if (y < 0.0 || y > uPrepExtra.x) return -1.0;
              float r = y < uPrepLima.w ? min(y * uPrepExtra.z, 0.5 * uPrepLima.x) : 0.5 * min(uPrepLima.z, uPrepLima.x + uPrepLima.y * (y - uPrepLima.w));
              return r + uPrepExtra.y;
            }` : ''}
            vec4 campoTampa(vec2 uv) {
              vec4 F = texture2D(uCampo, uv);
              ${PR ? `vec4 M = texture2D(uPrepMapa, uv);
              if (M.a > 0.5) {
                float sp = M.g < 0.5 ? uPrepSP.x : M.g < 1.5 ? uPrepSP.y : M.g < 2.5 ? uPrepSP.z : uPrepSP.w;
                float rn = raioLimaPrep(sp - M.r);
                if (rn > 0.0) { float h = rn - M.b; F.r = max(F.r, h); F.b = max(F.b, h); }
              }` : ''}
              return F;
            }`)
          .replace('#include <color_fragment>', `#include <color_fragment>
            {
              vec4 F = campoTampa(vCorte);
              float dT = F.r, dD = F.g, dP = F.b, e = F.a;
              float aT = fwidth(dT) + 1e-4;
              if (dT > aT) discard;
              float aD = fwidth(dD) + 1e-4, aP = fwidth(dP) + 1e-4, aE = fwidth(e) + 1e-4;
              float emDentina = 1.0 - smoothstep(-aD, aD, dD);
              float emPolpa = 1.0 - smoothstep(-aP, aP, dP);
              float coroa = smoothstep(-aE, aE, e);
              vec2 mm = vCorte * uTam;
              // gradiente da polpa (direção dos túbulos: da polpa para a JAD)
              vec2 g = vec2(campoTampa(vCorte + vec2(uTexel.x, 0.0)).b - campoTampa(vCorte - vec2(uTexel.x, 0.0)).b,
                            campoTampa(vCorte + vec2(0.0, uTexel.y)).b - campoTampa(vCorte - vec2(0.0, uTexel.y)).b);
              vec2 gn = normalize(g * uTam + 1e-6);
              float perp = dot(mm, vec2(-gn.y, gn.x));
              float tubulos = ruido1(perp * 38.0) * ruido1(perp * 9.0 + 3.1);
              float crescimento = 0.5 + 0.5 * sin(dP * 17.0);                    // linhas incrementais ∥ polpa
              vec3 cDent = mix(uDentina, uDentinaFundo, smoothstep(0.2, 2.5, dP));
              cDent *= 0.955 + 0.03 * crescimento + 0.05 * (tubulos - 0.5);
              float pre = (1.0 - smoothstep(0.03, 0.09, dP)) * (1.0 - emPolpa);  // pré-dentina
              cDent = mix(cDent, uPredentina, pre * 0.8);
              // esmalte: mais claro perto da superfície, prismas (estrias finas ⟂ JAD)
              vec2 gd = vec2(texture2D(uCampo, vCorte + vec2(uTexel.x, 0.0)).g - texture2D(uCampo, vCorte - vec2(uTexel.x, 0.0)).g,
                             texture2D(uCampo, vCorte + vec2(0.0, uTexel.y)).g - texture2D(uCampo, vCorte - vec2(0.0, uTexel.y)).g);
              vec2 gdn = normalize(gd * uTam + 1e-6);
              float prismas = ruido1(dot(mm, vec2(-gdn.y, gdn.x)) * 46.0);
              vec3 cEsm = mix(uEsmalteFundo, uEsmalte, smoothstep(0.0, 1.6, -dT));
              cEsm *= 0.97 + 0.05 * prismas;
              float jad = (1.0 - smoothstep(0.0, 0.035, abs(dD))) * coroa;       // linha da JAD
              vec3 cExt = mix(uCemento, cEsm, coroa);
              vec3 cor = mix(cExt, cDent, emDentina);
              cor = mix(cor, cor * 0.78, jad * 0.6);
              vec3 cPolpa = mix(uPolpaBorda, uPolpa, smoothstep(0.0, 0.35, -dP));
              cor = mix(cor, cPolpa, emPolpa);
              diffuseColor.rgb = cor * uBrilhoTampa;   // face plana pega a luz de frente: um pouco abaixo do albedo das superfícies
              tampaRug = mix(mix(0.62, 0.28, coroa), 0.5, emDentina);
              tampaRug = mix(tampaRug, 0.34, emPolpa);
            }`)
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = tampaRug;');
      }, PR ? 'tampa-preparo' : 'tampa');
    },

    // ---------------------------------------------------------- raio-x / translúcido
    fantasma: (THREE, o = {}) => new THREE.ShaderMaterial({
      uniforms: { cor: { value: new THREE.Color(o.cor || '#bcd9ff') }, forca: { value: 0 }, intensidade: { value: o.forca ?? 0.8 }, base: { value: o.base ?? 0.02 } },
      vertexShader: `varying vec3 vN; varying vec3 vV;
        void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 cor; uniform float forca, intensidade, base; varying vec3 vN; varying vec3 vV;
        void main() { float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.6);
          gl_FragColor = vec4(cor * (base + f * intensidade) * forca, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    }),
    polpaBrilho: (THREE, o = {}) => new THREE.ShaderMaterial({
      uniforms: { cor: { value: new THREE.Color(o.cor || '#ff4a3c') }, borda: { value: new THREE.Color(o.borda || '#ffc49a') }, forca: { value: 0 }, intensidade: { value: o.intensidade ?? 1.6 } },
      vertexShader: `varying vec3 vN; varying vec3 vV;
        void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `uniform vec3 cor, borda; uniform float forca, intensidade; varying vec3 vN; varying vec3 vV;
        void main() { float f = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 1.8);
          vec3 c = mix(cor, borda, f) * intensidade;
          gl_FragColor = vec4(c * forca, 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    }),
  };
  A.materiais = M;
})(typeof window !== 'undefined' ? window : globalThis);
