/* Slidex · acervo 3D · tomografia — volume de tomografia (CBCT) "como a máquina vê".

   Script clássico (abre do disco, sem rede). Precisa de acervo/nucleo/nucleo.js (versão 2),
   acervo/objetos/dente-36/dente-36.js (o 36, com canais) e acervo/objetos/arcada/arcada.js (os
   vizinhos 35 e 37); usa acervo/materiais/arcada.js (voxels, corte, contorno).

     const tc = SlidexAcervo.objetos.tomografia.criar(THREE, { qualidade: 'padrao', lesao: true });
     scene.add(tc.grupo);
     await tc.pronto;                    // o volume é calculado em segundo plano (e guardado no cache)
     tc.pose('tres-cortes');             // volume, axial, coronal, sagital, tres-cortes, cubo, fov-pequeno, fov-grande
     tc.onFrame: tc.atualizar(dt)

   O volume NÃO é exame de paciente: é gerado a partir do campo de distância do dente-36 (e dos
   vizinhos da arcada) com densidades plausíveis em tons de cinza: esmalte (o mais claro), dentina,
   polpa e canais (escuros), ligamento periodontal (linha escura fina) e lâmina dura (linha clara)
   em volta da raiz, osso trabecular (malha irregular), cortical (casca clara), canal mandibular e,
   opcional, uma lesão periapical (área escura no ápice da raiz mesial). Ruído leve de tomografia
   e efeito de volume parcial (a borda cai entre dois voxels → cinza intermediário).

   Coordenadas: mm; origem no centro do volume; +y oclusal, +z vestibular, +x distal (as do
   dente-36: a mesial do 36 fica em −x). Cortes: axial (plano horizontal, y), coronal (plano
   vestibulolingual, x = constante: atravessa a raiz mesial com MV e ML) e sagital (plano
   mesiodistal, z = constante: mostra as duas raízes lado a lado). Para um molar a arcada corre
   quase de frente para trás, então coronal ≈ VL e sagital ≈ MD — ver ficha.md. */
function tomografiaFabrica(raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  const N = A.nucleo;
  if (!N || !N.dadosCache) throw new Error('[acervo] tomografia: carregue acervo/nucleo/nucleo.js (versão 2) antes.');
  const { clamp, mix, smoothstep, ruido3 } = N.sdf;

  // ------------------------------------------------ região, densidades (forma desenhada)
  const CAIXA = { min: [-13.5, -22, -8.5], max: [16.5, 9, 8.5] };
  const CENTRO = CAIXA.min.map((v, i) => (v + CAIXA.max[i]) / 2);
  const QUALIDADES = { ultra: { voxel: 0.25 }, padrao: { voxel: 0.3 }, rascunho: { voxel: 0.45 } };
  // tons de cinza (0 ar … 1 esmalte); proporções plausíveis de densidade, não números de aula
  const CINZA = { ar: 0.0, mole: 0.13, polpa: 0.16, ligamento: 0.15, laminaDura: 0.74, trabecular: 0.4, trabecularVar: 0.24, cortical: 0.78, dentina: 0.8, cemento: 0.78, esmalte: 1.0, canal: 0.16, canalBorda: 0.62, lesao: 0.14, ruido: 0.025 };
  const OSSO = { crista: -1.6, cortical: 1.6, fundo: -26, zc: -0.3 };
  const CANAL_MANDIBULAR = { y: -18.0, z: -0.8, r: 1.5, inclinacao: 0.04 };
  const LIGAMENTO = 0.22; const LAMINA = 0.6;
  const VIZINHOS = { '35': { tipo: 'PM2', x: -9.0 }, '37': { tipo: 'M2', x: 10.75 } };

  function preparar(opts) {
    const O36 = A.objetos['dente-36'];
    if (!O36) throw new Error('[acervo] tomografia: carregue acervo/objetos/dente-36/dente-36.js antes.');
    O36.definirLado && O36.definirLado('36');
    const AR = A.objetos.arcada;
    const viz = AR ? Object.entries(VIZINHOS).map(([fdi, v]) => ({ fdi, ...v, D: AR.denteTipo('inf', v.tipo) })) : [];
    const pts = O36.pontos();
    const fMV = pts.forameMV;
    const lesao = opts.lesao ? { c: [fMV[0] + 0.1, fMV[1] - 1.0, fMV[2] - 0.3], r: opts.raioLesao || 2.2 } : null;
    const c36 = O36.CAIXA;
    const o36 = new Float64Array(O36.NCAMPOS || 6); const oA = new Float64Array(2);
    const larguraOsso = (y) => mix(5.9, 7.2, smoothstep(-1.5, -8, y)) - 0.25 * smoothstep(-14, -22, y);
    // densidade num ponto (mm, coordenadas do 36) e o passo do voxel (volume parcial)
    function densidade(x, y, z, h) {
      const occ = (d) => clamp(0.5 - d / h, 0, 1);
      // dentes: o 36 (com polpa e canais) e os vizinhos (polpa = dente encolhido)
      let dT = 99; let vDente = CINZA.dentina;
      if (x > c36.min[0] && x < c36.max[0] && y > c36.min[1] && y < c36.max[1] && z > c36.min[2] && z < c36.max[2]) {
        O36.campo(x, y, z, o36);
        dT = o36[0];
        if (dT < h) {
          const E = occ(o36[1]); const P = occ(o36[3]);
          const base = o36[4] > 0 ? CINZA.dentina : CINZA.cemento;
          vDente = mix(mix(base, CINZA.esmalte, E), CINZA.polpa, P);
        }
      }
      for (let i = 0; i < viz.length; i++) {
        const v = viz[i]; const m = -(x - v.x);
        if (Math.abs(m) > 6.5 || y < v.D.caixa.min[1] || y > v.D.caixa.max[1]) continue;
        v.D.campo(m, y, z, oA);
        if (oA[0] < dT) {
          dT = oA[0];
          if (dT < h) {
            const E = oA[1] > 0 ? 1 - occ(oA[0] + (oA[1] > 3 ? 1.5 : 1.0)) : 0;   // casca de esmalte
            const P = occ(oA[0] + 2.3) * (y < 4.2 ? 1 : 0);
            vDente = mix(mix(oA[1] > 0 ? CINZA.dentina : CINZA.cemento, CINZA.esmalte, E), CINZA.polpa, P);
          }
        }
      }
      const T = occ(dT);
      // osso: corpo da mandíbula (extrusão em x), crista alveolar, cortical
      const crista = OSSO.crista;
      const dOsso = Math.max(Math.abs(z - OSSO.zc) - larguraOsso(y), y - crista, OSSO.fundo - y);
      let fora;
      if (dOsso < h) {
        const B = occ(dOsso);
        let vo;
        const prof = -dOsso;
        if (prof < OSSO.cortical) vo = CINZA.cortical;
        else {
          const t1 = ruido3(x * 1.25, y * 1.25, z * 1.25); const t2 = ruido3(x * 2.7 + 7, y * 2.7, z * 2.7 - 3);
          const trab = smoothstep(0.22, 0.02, Math.abs(0.65 * t1 + 0.35 * t2));
          vo = CINZA.trabecular + CINZA.trabecularVar * (trab - 0.35);
          vo = mix(vo, CINZA.cortical, smoothstep(OSSO.cortical + 0.8, OSSO.cortical, prof));
        }
        // canal mandibular (tubo escuro com borda cortical)
        const dc = Math.hypot(y - (CANAL_MANDIBULAR.y + CANAL_MANDIBULAR.inclinacao * x), z - CANAL_MANDIBULAR.z) - CANAL_MANDIBULAR.r;
        if (dc < 0.5) vo = mix(vo, CINZA.canalBorda, occ(dc - 0.4) * (1 - occ(dc))) * 1;
        if (dc < h) vo = mix(vo, CINZA.canal, occ(dc));
        // ligamento periodontal e lâmina dura em volta das raízes (abaixo da crista)
        let lesaoAqui = 0;
        if (lesao) { const dl = Math.hypot(x - lesao.c[0], y - lesao.c[1], z - lesao.c[2]) - lesao.r; lesaoAqui = occ(dl); }
        if (dT < LAMINA + h) {
          const lam = occ(dT - LAMINA) * (1 - occ(dT - LIGAMENTO));
          vo = mix(vo, CINZA.laminaDura, lam * (1 - lesaoAqui));
          vo = mix(vo, CINZA.ligamento, occ(dT - LIGAMENTO));
        }
        vo = mix(vo, CINZA.lesao, lesaoAqui);
        fora = mix(CINZA.mole * (y > OSSO.crista - 1 && Math.abs(z - OSSO.zc) < 8.2 && y < 2.2 ? 1 : 0), vo, B);
      } else {
        // acima do osso: gengiva (partes moles) em volta do colo; o resto é ar
        const mole = y < 1.4 && Math.abs(z - OSSO.zc) < larguraOsso(y) + 1.4 && dT < 2.2 ? CINZA.mole : 0;
        fora = mole;
      }
      return mix(fora, vDente, T);
    }
    return { densidade, lesao, pts, viz };
  }

  // volume (gerador: uma fatia z por passo) → Uint8Array nx·ny·nz (x mais rápido)
  function* gerarVolume(opts) {
    const P = preparar(opts);
    const h = opts.voxel;
    const nx = Math.round((CAIXA.max[0] - CAIXA.min[0]) / h); const ny = Math.round((CAIXA.max[1] - CAIXA.min[1]) / h); const nz = Math.round((CAIXA.max[2] - CAIXA.min[2]) / h);
    const dados = new Uint8Array(nx * ny * nz);
    let semente = 1;
    for (let k = 0; k < nz; k++) {
      const z = CAIXA.min[2] + (k + 0.5) * h;
      for (let j = 0; j < ny; j++) {
        const y = CAIXA.min[1] + (j + 0.5) * h;
        for (let i = 0; i < nx; i++) {
          const x = CAIXA.min[0] + (i + 0.5) * h;
          let v = P.densidade(x, y, z, h);
          semente = (semente * 1103515245 + 12345) & 0x7fffffff;
          if (v > 0.02) v += CINZA.ruido * ((semente / 0x7fffffff) * 2 - 1);
          dados[i + nx * (j + ny * k)] = Math.round(clamp(v, 0, 1) * 255);
        }
      }
      yield;
    }
    return { meta: { tipo: 'volume', dims: [nx, ny, nz], voxel: h, caixa: CAIXA }, arrays: [{ dados, enc: 0 }] };
  }

  // ------------------------------------------------ objeto 3D
  const POSES = {
    volume: { nuvem: 1, axial: 0, coronal: 0, sagital: 0, recorte: 0, fovP: 0, fovG: 0, grosso: 0, contorno: 1 },
    axial: { nuvem: 1, axial: 1, coronal: 0, sagital: 0, recorte: 0, fovP: 0, fovG: 0, grosso: 0, contorno: 1, yAx: -6.0 },
    coronal: { nuvem: 1, axial: 0, coronal: 1, sagital: 0, recorte: 0, fovP: 0, fovG: 0, grosso: 0, contorno: 1, xCor: -2.6 },
    sagital: { nuvem: 1, axial: 0, coronal: 0, sagital: 1, recorte: 0, fovP: 0, fovG: 0, grosso: 0, contorno: 1, zSag: 0.66 },
    'tres-cortes': { nuvem: 0, axial: 1, coronal: 1, sagital: 1, recorte: 0, fovP: 0, fovG: 0, grosso: 0, contorno: 1, yAx: -8.0, xCor: -2.6, zSag: 0.66 },
    cubo: { nuvem: 1, axial: 0, coronal: 0, sagital: 0, recorte: 1, fovP: 0, fovG: 0, grosso: 0, contorno: 0 },
    'fov-pequeno': { nuvem: 1, axial: 1, coronal: 0, sagital: 0, recorte: 0, fovP: 1, fovG: 0, grosso: 0, contorno: 1, yAx: -4.0 },
    'fov-grande': { nuvem: 1, axial: 1, coronal: 0, sagital: 0, recorte: 0, fovP: 0.35, fovG: 1, grosso: 1, contorno: 1, yAx: -4.0 },
  };
  // câmera sugerida (coordenadas do grupo)
  const VISTAS = {
    volume: { pos: [70, 45, 95], alvo: [0, 0, 0] }, axial: { pos: [55, 85, 80], alvo: [0, -2, 0] },
    coronal: { pos: [-110, 25, 40], alvo: [0, 0, 0] }, sagital: { pos: [25, 25, 120], alvo: [0, 0, 0] },
    'tres-cortes': { pos: [-70, 55, 95], alvo: [0, -1, 0] }, cubo: { pos: [-55, 35, 80], alvo: [-6, -3, 0] },
    'fov-pequeno': { pos: [90, 80, 150], alvo: [0, 0, 0] }, 'fov-grande': { pos: [170, 150, 280], alvo: [0, 0, 0] },
  };
  // recorte: cubo em volta da raiz mesial do 36 (coordenadas do 36)
  const CUBO = { min: [-6.0, -16.5, -5.0], max: [1.6, -2.0, 5.0] };
  const FOV = { pequeno: { diametro: 40, altura: 40 }, grande: { diametro: 80, altura: 80 } };
  const CORES = { axial: '#ffcc33', coronal: '#36c6ff', sagital: '#ff5fa2', cubo: '#7dffb0', fovPequeno: '#7dffb0', fovGrande: '#ffffff', volume: '#9aa4b5' };

  function criar(THREE, opts = {}) {
    const t0 = (typeof performance !== 'undefined' ? performance : Date).now();
    const q = QUALIDADES[opts.qualidade] || QUALIDADES.padrao;
    const voxel = opts.voxel || q.voxel;
    const lesao = opts.lesao !== false;
    const MA = A.materiaisArcada;
    if (!MA) throw new Error('[acervo] tomografia: carregue acervo/materiais/arcada.js antes.');
    const fov = { pequeno: { ...FOV.pequeno, ...(opts.fovPequeno || {}) }, grande: { ...FOV.grande, ...(opts.fovGrande || {}) } };

    const grupo = new THREE.Group(); grupo.name = 'tomografia';
    const pivo = new THREE.Group(); grupo.add(pivo);
    const vol = new THREE.Group(); vol.name = 'volume'; vol.position.set(-CENTRO[0], -CENTRO[1], -CENTRO[2]); pivo.add(vol);
    const tam = CAIXA.max.map((v, i) => v - CAIXA.min[i]);

    // contornos: caixa do volume, cubo de recorte, FOV
    const caixaLinhas = (mn, mx, cor) => {
      const g = new THREE.EdgesGeometry(new THREE.BoxGeometry(mx[0] - mn[0], mx[1] - mn[1], mx[2] - mn[2]));
      const l = new THREE.LineSegments(g, MA.contorno(THREE, { cor })); l.position.set((mn[0] + mx[0]) / 2, (mn[1] + mx[1]) / 2, (mn[2] + mx[2]) / 2);
      return l;
    };
    const contornoVol = caixaLinhas(CAIXA.min, CAIXA.max, CORES.volume); vol.add(contornoVol);
    const contornoCubo = caixaLinhas(CUBO.min, CUBO.max, CORES.cubo); vol.add(contornoCubo);
    function cilindro(f, cor) {
      const g = new THREE.Group();
      const r = f.diametro / 2; const h = f.altura;
      const pontos = (y) => { const p = []; for (let i = 0; i <= 96; i++) { const a = (i / 96) * Math.PI * 2; p.push(new THREE.Vector3(r * Math.cos(a), y, r * Math.sin(a))); } return p; };
      const mat = MA.contorno(THREE, { cor, opacidade: 0.95 });
      [-h / 2, h / 2].forEach((y) => g.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(pontos(y)), mat)));
      const verts = []; for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; verts.push(new THREE.Vector3(r * Math.cos(a), -h / 2, r * Math.sin(a)), new THREE.Vector3(r * Math.cos(a), h / 2, r * Math.sin(a))); }
      g.add(new THREE.LineSegments(new THREE.BufferGeometry().setFromPoints(verts), mat));
      const parede = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 96, 1, true), new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.06, side: THREE.DoubleSide, depthWrite: false }));
      g.add(parede);
      g.userData.mats = [mat, parede.material];
      const topo = new THREE.Object3D(); topo.position.set(0, h / 2, r); g.add(topo); g.userData.topo = topo;
      return g;
    }
    const fovs = { pequeno: cilindro(fov.pequeno, CORES.fovPequeno), grande: cilindro(fov.grande, CORES.fovGrande) };
    Object.values(fovs).forEach((g) => { g.visible = false; pivo.add(g); });

    // âncoras (coordenadas do 36 dentro de vol)
    const ancoras = {};
    const ancora = (nome, p, pai = vol) => { const o = new THREE.Object3D(); o.name = `ancora-${nome}`; o.position.set(...p); pai.add(o); ancoras[nome] = o; return o; };
    const P0 = preparar({ lesao });
    ancora('esmalte', [-1.0, 7.6, 2.0]); ancora('polpa', [0, 1.2, 0]); ancora('apice', P0.pts.apiceM); ancora('forame', P0.pts.forameMV);
    ancora('canalMandibular', [CAIXA.max[0] - 1, CANAL_MANDIBULAR.y + CANAL_MANDIBULAR.inclinacao * (CAIXA.max[0] - 1), CANAL_MANDIBULAR.z]);
    ancora('cortical', [6, -12, OSSO.zc + 7.0]); ancora('trabecular', [7, -10, 0]); ancora('ligamento', [P0.pts.apiceM[0] - 2.0, -9, 0]);
    if (P0.lesao) ancora('lesao', P0.lesao.c);
    ancora('volume', [CAIXA.max[0], CAIXA.max[1], CAIXA.max[2]]); ancora('cubo', [CUBO.max[0], CUBO.max[1], CUBO.max[2]]);
    ancora('dente35', [VIZINHOS['35'].x, 8.4, 0]); ancora('dente36', [0, 8.2, 0]); ancora('dente37', [VIZINHOS['37'].x, 8.0, 0]);
    ancoras.fovPequeno = fovs.pequeno.userData.topo; ancoras.fovGrande = fovs.grande.userData.topo;

    // cortes (planos): criados já; o volume entra quando ficar pronto
    const cortes = {};
    const planoGeo = { axial: [tam[0], tam[2]], coronal: [tam[2], tam[1]], sagital: [tam[0], tam[1]] };
    let texVol = null;
    const nuvens = {};
    const estado = { nuvem: 1, axial: 0, coronal: 0, sagital: 0, recorte: 0, fovP: 0, fovG: 0, grosso: 0, contorno: 1, yAx: 2, xCor: -6, zSag: 4, giro: 0, velGiro: 0 };
    const alvo = { ...estado };

    function montar(r) {
      const [nx, ny, nz] = r.meta.dims; const dados = r.arrays[0];
      texVol = new THREE.Data3DTexture(dados, nx, ny, nz);
      texVol.format = THREE.RedFormat; texVol.type = THREE.UnsignedByteType;
      texVol.minFilter = THREE.LinearFilter; texVol.magFilter = THREE.LinearFilter; texVol.unpackAlignment = 1; texVol.needsUpdate = true;
      const dims = [nx, ny, nz];
      ['axial', 'coronal', 'sagital'].forEach((nome) => {
        const [w, h] = planoGeo[nome];
        const mat = MA.fatia(THREE, { volume: texVol, min: new THREE.Vector3(...CAIXA.min), tam: new THREE.Vector3(...tam), dims, cor: CORES[nome] });
        mat.uniforms.uTamPlano.value.set(w, h);
        const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); m.name = `corte-${nome}`; m.renderOrder = 2;
        if (nome === 'axial') m.rotation.x = -Math.PI / 2;
        if (nome === 'coronal') m.rotation.y = Math.PI / 2;
        m.onBeforeRender = () => { mat.uniforms.uParaVolume.value.copy(vol.matrixWorld).invert(); };
        vol.add(m); cortes[nome] = m;
        // âncora no canto do plano (para o rótulo)
        const a = new THREE.Object3D(); a.position.set(nome === 'coronal' ? -w * 0.3 : w * 0.3, h / 2, 0); m.add(a); ancoras[nome] = a;
      });
      // nuvens de voxels: blocos 2×2×2 (fina) e 4×4×4 (grossa, FOV grande)
      const nuvem = (b) => {
        const mx = Math.floor(nx / b); const my = Math.floor(ny / b); const mz = Math.floor(nz / b);
        const pos = []; const cz = [];
        for (let k = 0; k < mz; k++) for (let j = 0; j < my; j++) for (let i = 0; i < mx; i++) {
          let s = 0;
          for (let c = 0; c < b * b * b; c++) { const ii = i * b + (c % b); const jj = j * b + (Math.floor(c / b) % b); const kk = k * b + Math.floor(c / (b * b)); s += dados[ii + nx * (jj + ny * kk)]; }
          const v = s / (b * b * b * 255);
          if (v < 0.07) continue;
          pos.push(CAIXA.min[0] + (i + 0.5) * b * voxel, CAIXA.min[1] + (j + 0.5) * b * voxel, CAIXA.min[2] + (k + 0.5) * b * voxel); cz.push(v);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('cinza', new THREE.Float32BufferAttribute(cz, 1));
        const mat = MA.voxels(THREE, { voxel: b * voxel * 0.94 });
        const p = new THREE.Points(g, mat); p.name = `voxels-${b}`; p.frustumCulled = false;
        p.onBeforeRender = (renderer, scene, camera) => mat.userData.ajustar(renderer, camera);
        vol.add(p);
        return p;
      };
      nuvens.fina = nuvem(2); nuvens.grossa = nuvem(4);
      info.voxels = nuvens.fina.geometry.attributes.position.count; info.dims = dims; info.cache = r.cache;
      aplicar();
    }
    const def = { campo: (x, y, z, o) => { o[0] = P0.densidade(x, y, z, voxel); return o; }, nCampos: 1, caixa: CAIXA, extra: { voxel, lesao, versao: 1 } };
    const r = N.dadosCache(def, () => gerarVolume({ voxel, lesao }), { sincrono: Boolean(opts.sincrono) });
    // síncrono (impressão/QA): monta já, antes de a cena devolver o controle ao engine
    const fim = (res) => { montar(res); info.ms = Math.round((typeof performance !== 'undefined' ? performance : Date).now() - t0); return api; };


    // ------------------------------------------------ poses
    let tweens = [];
    function pose(p, o = {}) {
      const st = typeof p === 'string' ? POSES[p] : p;
      if (!st) throw new Error(`[acervo] tomografia: pose "${p}" não existe (${Object.keys(POSES).join(', ')})`);
      const dur = o.duracao || 1.6;
      Object.assign(alvo, st);
      tweens = [];
      if (o.instantaneo) { Object.keys(st).forEach((k) => { estado[k] = st[k]; }); aplicar(); return 0; }
      // os planos deslizam até o lugar: entram da borda do volume
      const entra = { yAx: CAIXA.max[1] - 0.5, xCor: CAIXA.min[0] + 0.5, zSag: CAIXA.max[2] - 0.5 };
      [['axial', 'yAx'], ['coronal', 'xCor'], ['sagital', 'zSag']].forEach(([c, k]) => { if (st[c] && estado[c] < 0.05 && st[k] !== undefined) estado[k] = entra[k]; });
      Object.keys(st).forEach((k) => tweens.push({ chave: k, de: null, para: st[k], t: 0, dur: ['yAx', 'xCor', 'zSag'].includes(k) ? dur * 1.3 : dur }));
      return dur * 1.3;
    }
    function atualizar(dt) {
      tweens = tweens.filter((w) => {
        w.t += dt; if (w.de === null) w.de = estado[w.chave];
        const p = w.dur ? Math.min(1, w.t / w.dur) : 1;
        estado[w.chave] = w.de + (w.para - w.de) * N.ease(p);
        return p < 1;
      });
      estado.giro += dt * estado.velGiro;
      aplicar();
    }
    const V4 = (n, d) => new THREE.Vector4(n[0], n[1], n[2], d);
    function aplicar() {
      pivo.rotation.y = estado.giro;
      contornoVol.visible = estado.contorno > 0.02; contornoVol.material.opacity = 0.5 * estado.contorno;
      contornoCubo.visible = estado.recorte > 0.02; contornoCubo.material.opacity = estado.recorte;
      fovs.pequeno.visible = estado.fovP > 0.02; fovs.grande.visible = estado.fovG > 0.02;
      fovs.pequeno.userData.mats[0].opacity = estado.fovP; fovs.pequeno.userData.mats[1].opacity = 0.06 * estado.fovP;
      fovs.grande.userData.mats[0].opacity = estado.fovG; fovs.grande.userData.mats[1].opacity = 0.05 * estado.fovG;
      if (!nuvens.fina) return;
      const ativos = [];
      [['axial', [0, 1, 0], estado.yAx], ['coronal', [-1, 0, 0], -estado.xCor], ['sagital', [0, 0, 1], estado.zSag]].forEach(([nome, n, d]) => {
        const m = cortes[nome]; const vis = estado[nome];
        m.visible = vis > 0.02; m.material.uniforms.uOpacidade.value = Math.min(1, vis * 1.4);
        m.material.uniforms.uPasso.value = 1 + estado.grosso;   // FOV grande: voxel 2× maior
        if (nome === 'axial') m.position.set(CENTRO[0], estado.yAx, CENTRO[2]);
        if (nome === 'coronal') m.position.set(estado.xCor, CENTRO[1], CENTRO[2]);
        if (nome === 'sagital') m.position.set(CENTRO[0], CENTRO[1], estado.zSag);
        // o lado de fora do plano some da nuvem (o corte vira a face do volume)
        if (vis > 0.5 && estado.nuvem > 0.5) ativos.push(V4(n, d)); else ativos.push(V4([0, 0, 0], 1e9));
      });
      const rec = N.ease(estado.recorte);
      Object.entries(nuvens).forEach(([k, p]) => {
        const u = p.material.uniforms;
        const peso = k === 'fina' ? 1 - estado.grosso : estado.grosso;
        p.visible = estado.nuvem * peso > 0.02;
        u.uOpacidade.value = Math.min(1, estado.nuvem * (k === 'fina' ? 1 : 1)) * (peso > 0.5 ? 1 : peso * 2);
        u.uCortes.value.forEach((v, i) => v.copy(ativos[i]));
        u.uCaixaMin.value.set(...CUBO.min.map((v, i) => mix(CAIXA.min[i] - 1, v, rec)));
        u.uCaixaMax.value.set(...CUBO.max.map((v, i) => mix(CAIXA.max[i] + 1, v, rec)));
        u.uForaCaixa.value = 1 - rec;
      });
    }
    aplicar();
    function dispose() {
      grupo.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
      if (texVol) texVol.dispose();
    }
    const info = { voxel, dims: null, voxels: 0, ms: null, cache: null, fov };
    const api = {
      grupo, pivo, volume: vol, cortes, nuvens, fovs, ancoras, poses: POSES, vistas: VISTAS, estado, alvo,
      partes: { cortes, nuvens, fovs, contornoVol, contornoCubo }, materiais: {},
      pose, atualizar, aplicar, dispose, info, pronto: null, medidas: { voxel, caixa: CAIXA, fov, cinza: CINZA },
      // desliza um corte até uma posição (mm, coordenadas do 36)
      deslizar(corte, valor, o = {}) { const k = { axial: 'yAx', coronal: 'xCor', sagital: 'zSag' }[corte]; tweens.push({ chave: k, de: null, para: valor, t: 0, dur: o.duracao || 1.2 }); return o.duracao || 1.2; },
      // densidade (0..1) de um ponto do volume, para QA
      densidade: (x, y, z) => P0.densidade(x, y, z, voxel),
      ocupado: () => Math.max(0, ...tweens.map((w) => w.dur - w.t)),
    };
    api.pronto = r && r.then ? r.then(fim) : Promise.resolve(fim(r));
    return api;
  }

  A.objetos.tomografia = {
    id: 'tomografia', nome: 'Tomografia (CBCT) do 36 no osso: voxels e cortes axial, coronal e sagital',
    medidas: { CAIXA, CINZA, FOV, CUBO, CANAL_MANDIBULAR, OSSO }, POSES, VISTAS, CAIXA, CUBO, FOV,
    dependencias: ['dente-36', 'arcada'],
    gerarVolume, preparar, criar,
  };
}
tomografiaFabrica(typeof window !== 'undefined' ? window : globalThis);
