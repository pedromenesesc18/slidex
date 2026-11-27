/* Slidex · acervo 3D · materiais da família ARCADA E IMAGEM (arcada, tomografia)
   Script clássico; registra em SlidexAcervo.materiaisArcada (a biblioteca comum, materiais.js,
   fica intocada). Precisa só do THREE passado para cada função.

     const M = SlidexAcervo.materiaisArcada;
     M.voxels(THREE, { voxel: 0.6 })          // nuvem de voxels (THREE.Points): quadrados de cinza
     M.fatia(THREE, { volume, cor })          // corte (plano) que lê o volume 3D (Data3DTexture)
     M.contorno(THREE, { cor })               // linhas de FOV, cubo de recorte, moldura de corte

   Tons de cinza = densidade do volume (0 ar · ~0,15 partes moles/polpa · ~0,45 osso trabecular ·
   ~0,75 cortical · ~0,8 dentina · 1 esmalte). Janela (nível/largura) como num visualizador de
   tomografia: cinza = (v − nível)/largura + 0,5. */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});

  // ------------------------------------------------------------ nuvem de voxels
  // Cada ponto é um voxel: quadrado com borda levemente escura (dá para contar os voxels) e
  // sombreado de "cubo" (topo mais claro). Recorte por até 3 planos (o lado positivo some), por
  // caixa (fora some, com transição) e esmaecimento por pontilhado (sem ordenar transparência).
  // Atributos: position, cinza (0..1). opts: { voxel (mm), nivel, largura, limiar }
  function voxels(THREE, o = {}) {
    const mat = new THREE.ShaderMaterial({
      uniforms: {
        uVoxel: { value: o.voxel || 0.6 }, uEscala: { value: 800 },
        uNivel: { value: o.nivel ?? 0.5 }, uLargura: { value: o.largura ?? 1.0 }, uLimiar: { value: o.limiar ?? 0.06 },
        uCortes: { value: [new THREE.Vector4(0, 0, 0, 1e9), new THREE.Vector4(0, 0, 0, 1e9), new THREE.Vector4(0, 0, 0, 1e9)] },
        uCaixaMin: { value: new THREE.Vector3(-1e9, -1e9, -1e9) }, uCaixaMax: { value: new THREE.Vector3(1e9, 1e9, 1e9) }, uForaCaixa: { value: 1 },
        uOpacidade: { value: 1 }, uTinta: { value: new THREE.Color('#ffffff') }, uBrilho: { value: 1 },
      },
      vertexShader: `
        attribute float cinza;
        uniform float uVoxel, uEscala, uNivel, uLargura, uLimiar, uForaCaixa, uOpacidade;
        uniform vec4 uCortes[3]; uniform vec3 uCaixaMin, uCaixaMax;
        varying float vCinza; varying float vVis; varying vec3 vPos;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = uVoxel * uEscala / max(1e-3, -mv.z);
          vCinza = clamp((cinza - uNivel) / uLargura + 0.5, 0.0, 1.0);
          float vis = cinza > uLimiar ? 1.0 : 0.0;
          for (int i = 0; i < 3; i++) if (dot(uCortes[i].xyz, position) > uCortes[i].w) vis = 0.0;
          bool dentro = all(greaterThanEqual(position, uCaixaMin)) && all(lessThanEqual(position, uCaixaMax));
          vis *= dentro ? 1.0 : uForaCaixa;
          vVis = vis * uOpacidade; vPos = position;
          if (vVis < 0.004) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);   // fora da tela
        }`,
      fragmentShader: `
        uniform vec3 uTinta; uniform float uBrilho;
        varying float vCinza; varying float vVis; varying vec3 vPos;
        float bayer(vec2 p) { vec2 q = mod(floor(p), 4.0); return (q.x * 4.0 + q.y + mod(q.x + q.y, 2.0) * 8.0) / 16.0; }
        void main() {
          vec2 c = gl_PointCoord - 0.5;
          float borda = max(abs(c.x), abs(c.y));
          if (vVis < 0.999 && bayer(gl_FragCoord.xy) >= vVis) discard;   // esmaecer sem ordenar
          float face = 0.86 + 0.14 * smoothstep(0.5, -0.5, c.y + c.x * 0.3);   // luz de cima
          float aresta = 1.0 - 0.32 * smoothstep(0.36, 0.5, borda);
          vec3 cor = vec3(vCinza) * face * aresta * uTinta * uBrilho;
          gl_FragColor = vec4(pow(cor, vec3(2.2)), 1.0);   // o cinza é valor de tela: volta a linear (a saída converte)
          #include <colorspace_fragment>
        }`,
      transparent: false, depthWrite: true,
    });
    // o tamanho do ponto acompanha a tela (altura do buffer / tan(fov/2))
    mat.userData.ajustar = (renderer, camera) => {
      const h = renderer.getDrawingBufferSize(new THREE.Vector2()).y;
      mat.uniforms.uEscala.value = camera.isPerspectiveCamera ? h / (2 * Math.tan((camera.fov * Math.PI) / 360)) : h / (camera.top - camera.bottom) * 1;
    };
    return mat;
  }

  // ------------------------------------------------------------ corte (plano que lê o volume)
  // opts: { volume (Data3DTexture), min (Vector3, mm), tam (Vector3, mm), dims ([nx, ny, nz]), cor, nivel, largura }
  // uParaVolume = inversa da matrixWorld do grupo do volume (o objeto atualiza a cada quadro).
  // uPasso > 1 junta voxels (FOV grande = voxel maior); uVoxelado = 1 mostra cada voxel quadrado.
  function fatia(THREE, o = {}) {
    return new THREE.ShaderMaterial({
      uniforms: {
        uVol: { value: o.volume }, uMin: { value: o.min }, uTam: { value: o.tam }, uDims: { value: new THREE.Vector3(...o.dims) },
        uNivel: { value: o.nivel ?? 0.5 }, uLargura: { value: o.largura ?? 1.0 }, uPasso: { value: 1 }, uVoxelado: { value: 1 },
        uCor: { value: new THREE.Color(o.cor || '#ffcc33') }, uOpacidade: { value: 1 }, uMoldura: { value: o.moldura ?? 0.35 },
        uTamPlano: { value: new THREE.Vector2(10, 10) }, uParaVolume: { value: new THREE.Matrix4() },
      },
      vertexShader: `
        varying vec3 vMundo; varying vec2 vUv;
        void main() { vUv = uv; vec4 p = modelMatrix * vec4(position, 1.0); vMundo = p.xyz; gl_Position = projectionMatrix * viewMatrix * p; }`,
      fragmentShader: `
        precision highp sampler3D;
        uniform sampler3D uVol; uniform vec3 uMin, uTam, uDims, uCor; uniform float uNivel, uLargura, uPasso, uVoxelado, uOpacidade, uMoldura;
        uniform vec2 uTamPlano; uniform mat4 uParaVolume;
        varying vec3 vMundo; varying vec2 vUv;
        void main() {
          vec3 p = (uParaVolume * vec4(vMundo, 1.0)).xyz;
          vec3 uvw = (p - uMin) / uTam;
          vec2 mm = vUv * uTamPlano;
          float borda = min(min(mm.x, uTamPlano.x - mm.x), min(mm.y, uTamPlano.y - mm.y));
          float molda = 1.0 - smoothstep(uMoldura * 0.6, uMoldura, borda);
          if (any(lessThan(uvw, vec3(0.0))) || any(greaterThan(uvw, vec3(1.0)))) { if (molda < 0.5) discard; gl_FragColor = vec4(pow(uCor, vec3(2.2)), uOpacidade); return; }
          vec3 g = uvw * uDims;
          if (uVoxelado > 0.5) g = (floor(g / uPasso) + 0.5) * uPasso;
          float v = texture(uVol, g / uDims).r;
          float c = clamp((v - uNivel) / uLargura + 0.5, 0.0, 1.0);
          vec3 cor = mix(vec3(c), uCor, molda);
          gl_FragColor = vec4(pow(cor, vec3(2.2)), uOpacidade);
          #include <colorspace_fragment>
        }`,
      side: THREE.DoubleSide, transparent: true, depthWrite: true,
    });
  }

  function contorno(THREE, o = {}) {
    return new THREE.LineBasicMaterial({ color: o.cor || '#ffffff', transparent: true, opacity: o.opacidade ?? 0.9, depthWrite: false });
  }

  A.materiaisArcada = {
    voxels, fatia, contorno,
    catalogo: {
      voxels: { rotulo: 'Voxels (tomografia)', base: 'cada voxel é um quadrado de cinza; densidade → cinza por janela (nível/largura)' },
      fatia: { rotulo: 'Corte de tomografia', base: 'plano que lê o volume 3D (Data3DTexture) com voxels visíveis e moldura colorida' },
      contorno: { rotulo: 'Contorno', base: 'linhas do FOV, do cubo de recorte e das molduras' },
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
