/* Slidex · acervo 3D · externos — a máquina comum dos itens de TERCEIROS (script clássico).

   Um item externo é uma forma real (escaneamento de micro-CT, CT…) de outra pessoa, com licença
   própria. Ele NÃO entra como malha crua: o importador (ferramentas/importar.mjs) transforma a malha
   de origem num CAMPO DE DISTÂNCIA amostrado numa grade (uma grade por estrutura: dente, dentina,
   polpa…), guarda o campo compactado dentro do módulo do item e, aqui, o campo passa pela mesma
   máquina dos objetos procedurais: SlidexAcervo.nucleo.malhar (surface nets adaptativo, vértices
   projetados na superfície, normais do gradiente), qualidades ultra/padrão, cavidade "assada",
   cache (malha embutida → IndexedDB), cortar(plano) com tampa pintada pelo campo, materiais da
   biblioteca (materiais.js) e a mesma luz/render. Assim o item fica com o acabamento do acervo.

   Interpolação: B-spline cúbica uniforme (64 amostras). O gradiente fica contínuo (sem facetas de
   grade no reflexo) e a curva é aproximante: suaviza ~0,6 passo da grade (ruído de escaneamento),
   nunca inventa forma. Fora da faixa guardada (± `faixa` mm) o campo vale ± faixa (sinal certo).

   Tipos:
     'dente'   camadas dente (superfície externa), dentina (sob o esmalte; inclui a polpa) e polpa:
               campos 0 dente · 1 esmalte (dente − dentina) · 2 dentina · 3 polpa · 4 e (espessura
               do esmalte − 0,02: >0 na coroa) · 5 corpo (dentina − polpa). Malhas: esmalte, corpo, polpa.
     'camadas' cada camada é uma forma fechada independente (ex.: só a polpa — o sistema de canais —
               de um micro-CT). Nada de estrutura interna inventada: o corte mostra só o que o dado tem.

   Cada item (externos/<id>/<id>.js) é este arquivo + SlidexAcervo.externo.registrar(config, campos).
   O módulo registra SlidexAcervo.objetos[id] com a API comum (criar(THREE, opts) → grupo, partes,
   poses, pose, atualizar, materiais, cortar, ancoras, medidas, info, esfera, enquadramento, dispose). */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  if (A.externo && A.externo.versao >= 1) return;   // vários itens no mesmo deck: a máquina é uma só
  A.objetos = A.objetos || {};
  const agora = () => (typeof performance !== 'undefined' ? performance : Date).now();
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  // ------------------------------------------------------------------ campo amostrado
  // grade: { o: [x0, y0, z0], h, n: [nx, ny, nz], faixa, q: Int8Array (x mais rápido, depois y, depois z) }
  // valor = q · faixa / 127 (mm, negativo = dentro).
  function abrirGrade(cfg, b64) {
    const N = A.nucleo;
    const p = N.cache.desempacotar(N.cache.abrirEnvelope(N.cache.deBase64(b64)));
    const q = p.arrays[0];
    if (q.length !== cfg.n[0] * cfg.n[1] * cfg.n[2]) throw new Error(`[acervo] externo: grade ${cfg.nome} com tamanho errado`);
    return { ...cfg, q, esc: cfg.faixa / 127 };
  }
  // B-spline cúbica uniforme: pesos do segmento (f em [0, 1))
  function pesos(f, w) {
    const f2 = f * f; const f3 = f2 * f;
    w[0] = (1 - 3 * f + 3 * f2 - f3) / 6;
    w[1] = (3 * f3 - 6 * f2 + 4) / 6;
    w[2] = (-3 * f3 + 3 * f2 + 3 * f + 1) / 6;
    w[3] = f3 / 6;
  }
  function amostrador(g) {
    const [nx, ny, nz] = g.n; const [ox, oy, oz] = g.o; const ih = 1 / g.h; const q = g.q; const esc = g.esc; const fora = g.faixa;
    const sx = 1; const sy = nx; const sz = nx * ny;
    const wx = new Float64Array(4); const wy = new Float64Array(4); const wz = new Float64Array(4);
    const ix = new Int32Array(4); const iy = new Int32Array(4); const iz = new Int32Array(4);
    return function (x, y, z) {
      const gx = (x - ox) * ih; const gy = (y - oy) * ih; const gz = (z - oz) * ih;
      // fora da grade (com 1 célula de folga): longe de tudo
      if (gx < -1 || gy < -1 || gz < -1 || gx > nx || gy > ny || gz > nz) return fora;
      const bx = Math.floor(gx); const by = Math.floor(gy); const bz = Math.floor(gz);
      pesos(gx - bx, wx); pesos(gy - by, wy); pesos(gz - bz, wz);
      for (let k = 0; k < 4; k++) {
        ix[k] = clamp(bx - 1 + k, 0, nx - 1) * sx; iy[k] = clamp(by - 1 + k, 0, ny - 1) * sy; iz[k] = clamp(bz - 1 + k, 0, nz - 1) * sz;
      }
      let s = 0;
      for (let c = 0; c < 4; c++) {
        const oc = iz[c]; let sc = 0;
        for (let b = 0; b < 4; b++) {
          const ob = oc + iy[b];
          sc += wy[b] * (wx[0] * q[ob + ix[0]] + wx[1] * q[ob + ix[1]] + wx[2] * q[ob + ix[2]] + wx[3] * q[ob + ix[3]]);
        }
        s += wz[c] * sc;
      }
      return s * esc;
    };
  }

  // ------------------------------------------------------------------ registrar um item
  // config (escrito pelo importador): { id, nome, tipo, camadas: [{ nome, material, o, h, n, faixa }],
  //   caixa, qualidades: { ultra: { passo, tampa }, padrao: {…} }, cortes: { longitudinal: { o, n, u }, transversal: {…} },
  //   ancoras: { nome: [x, y, z] }, medidas, fonte, licenca, credito, alterado }
  function registrar(cfg, campos) {
    const ID = cfg.id;
    let G = null;   // grades abertas (na primeira avaliação)
    const abrir = () => {
      if (G) return G;
      const N = A.nucleo;
      if (!N) throw new Error(`[acervo] ${ID}: carregue nucleo/nucleo.js antes`);
      G = {};
      cfg.camadas.forEach((c) => { G[c.nome] = amostrador(abrirGrade(c, campos[c.nome])); });
      return G;
    };
    const tem = (n) => cfg.camadas.some((c) => c.nome === n);
    const DENTE = cfg.tipo === 'dente';
    const NOMES = cfg.camadas.map((c) => c.nome);
    const NCAMPOS = DENTE ? 6 : NOMES.length;

    // O texto destas funções entra na chave do cache da malha (impressão digital): não as mude à toa.
    function campo(x, y, z, out, so) {
      const g = G || abrir();
      if (DENTE) {
        const T = g.dente(x, y, z); const D = g.dentina(x, y, z); const P = tem('polpa') ? g.polpa(x, y, z) : 9;
        out[0] = T; out[1] = Math.max(T, -D); out[2] = D; out[3] = P; out[4] = D - T - 0.02; out[5] = Math.max(D, -P);
        return out;
      }
      for (let i = 0; i < NOMES.length; i++) if (so === undefined || so === i) out[i] = g[NOMES[i]](x, y, z);
      return out;
    }
    // os 4 canais da tampa do corte (materiais.tampa): dente, dentina, polpa, e (>0 = coroa/esmalte)
    const TAMPA_POLPA = !DENTE && NOMES.length === 1 && cfg.camadas[0].material === 'polpa';
    function campoTampa(x, y, z, out) {
      const g = G || abrir();
      if (DENTE) {
        const T = g.dente(x, y, z); const D = g.dentina(x, y, z);
        out[0] = T; out[1] = D; out[2] = tem('polpa') ? g.polpa(x, y, z) : 9; out[3] = D - T - 0.02;
        return out;
      }
      const v = g[NOMES[0]](x, y, z);
      if (TAMPA_POLPA) { out[0] = v; out[1] = v; out[2] = v; out[3] = -1; } else { out[0] = v; out[1] = v; out[2] = 9; out[3] = -1; }
      return out;
    }

    function criar(THREE, opts = {}) {
      const N = A.nucleo; const M = A.materiais;
      const t0 = agora();
      const nomeQ = cfg.qualidades[opts.qualidade] ? opts.qualidade : 'padrao';
      const q = cfg.qualidades[nomeQ];
      const passo = opts.passo || q.passo;
      const faixa = Math.min(...cfg.camadas.map((c) => c.faixa));
      const raios = [Math.min(0.22, faixa * 0.3), Math.min(0.7, faixa * 0.85)];
      // malhas: dente → esmalte (1), corpo (5), polpa (3); camadas → uma por camada
      const PECAS = DENTE ? ['esmalte', 'dentina', 'polpa'].filter((p) => p !== 'polpa' || tem('polpa')) : NOMES.slice();
      const CAMPO_DE = DENTE ? { esmalte: 1, dentina: 5, polpa: 3 } : Object.fromEntries(NOMES.map((n, i) => [n, i]));
      const MATERIAL_DE = DENTE ? { esmalte: 'esmalte', dentina: 'dentina', polpa: 'polpa' } : Object.fromEntries(cfg.camadas.map((c) => [c.nome, c.material]));
      const campos = PECAS.map((p) => CAMPO_DE[p]);
      const OPC = DENTE
        ? { campos, projetar: true, espessura: { campo: 0, prof: Math.min(1.6, faixa), campos: [1, 5] }, cavidade: { campo: 0, campos: [1, 5], raios } }
        : { campos, projetar: true, espessura: { prof: Math.min(1.2, faixa) }, cavidade: { campo: 0, raios } };
      const res = N.malhar(campo, NCAMPOS, cfg.caixa, passo, OPC);
      const tMalha = agora() - t0;
      const malhaDe = {}; PECAS.forEach((p, i) => { malhaDe[p] = res.malhas[i]; });

      // ------------------------------------------------ materiais (biblioteca do acervo)
      const PADRAO = { esmalte: '#f1efe8', dentina: '#e7d3a6', polpa: '#b8323f', ossoCortical: '#e8dfca' };
      const fazer = (nome) => (M && M[nome] ? M[nome](THREE) : new THREE.MeshStandardMaterial({ color: PADRAO[nome] || '#cccccc', roughness: 0.4 }));
      const materiais = {};
      PECAS.forEach((p) => { materiais[p] = fazer(MATERIAL_DE[p]); });
      const fantasma = (cor, forca) => (M && M.fantasma ? M.fantasma(THREE, { cor, forca }) : new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.15, depthWrite: false }));
      materiais.polpaBrilho = M && M.polpaBrilho ? M.polpaBrilho(THREE) : new THREE.MeshBasicMaterial({ color: '#ff5a4a' });

      // atributo jac (altura acima da JAC) na dentina: aqui tirado do DADO — onde há esmalte por cima
      // (espessura > 0,05 mm) é coroa; onde a superfície da dentina é a de fora, é raiz (cemento).
      const avaliar = (x, y, z) => { const o = new Float64Array(NCAMPOS); campo(x, y, z, o); return o; };
      const geometriaDe = (p, m) => {
        const g = N.geometria(THREE, m);
        if (MATERIAL_DE[p] === 'dentina') {
          const P = m.posicoes; const e = new Float32Array(P.length / 3);
          for (let i = 0; i < e.length; i++) e[i] = DENTE ? -avaliar(P[3 * i], P[3 * i + 1], P[3 * i + 2])[0] - 0.05 : 1;
          g.setAttribute('jac', new THREE.BufferAttribute(e, 1));
        }
        return g;
      };

      // ------------------------------------------------ hierarquia
      const grupo = new THREE.Group(); grupo.name = ID;
      const pivo = new THREE.Group(); grupo.add(pivo);          // giro (turntable) no eixo y do item
      const modelo = new THREE.Group(); pivo.add(modelo);
      const partes = {}; const fantasmas = {}; const geo = {}; const proprios = new Set();
      const malha = (g, mat, nome) => { const o = new THREE.Mesh(g, mat); o.name = nome; o.castShadow = true; o.receiveShadow = true; return o; };
      PECAS.forEach((p) => {
        geo[p] = geometriaDe(p, malhaDe[p]);
        partes[p] = malha(geo[p], materiais[p], p); proprios.add(partes[p]); modelo.add(partes[p]);
        const brilho = MATERIAL_DE[p] === 'polpa';
        fantasmas[p] = new THREE.Mesh(geo[p], brilho ? materiais.polpaBrilho : fantasma(p === 'esmalte' ? '#d6e8ff' : '#8fb4f0', p === 'esmalte' ? 0.42 : 0.5));
        fantasmas[p].visible = false; fantasmas[p].renderOrder = brilho ? 5 : 10; if (!brilho) fantasmas[p].userData.semAO = true;
        modelo.add(fantasmas[p]);
      });

      // ------------------------------------------------ âncoras (rótulos): pontos tirados do dado
      const ancoras = {};
      Object.entries(cfg.ancoras || {}).forEach(([k, p]) => { const o = new THREE.Object3D(); o.name = `ancora-${k}`; o.position.set(...p); modelo.add(o); ancoras[k] = o; });

      // ------------------------------------------------ cortes (metades de verdade + tampa)
      const cortes = {};
      const tampaMat = (dados) => {
        if (!(M && M.tampa)) return new THREE.MeshStandardMaterial({ color: '#e7d3a6', side: THREE.DoubleSide });
        return M.tampa(THREE, { campo: dados, ...(cfg.tampa || {}) });
      };
      function cortar(plOrig, nome = 'corte') {
        const pl = plOrig.u ? plOrig : N.plano(plOrig.o, plOrig.n, plOrig.uDica || plOrig.u || [0, 1, 0]);
        const C = cfg.caixa;
        let u0 = Infinity; let u1 = -Infinity; let v0 = Infinity; let v1 = -Infinity;
        for (let c = 0; c < 8; c++) {
          const p = [C[(c & 1) ? 'max' : 'min'][0], C[(c & 2) ? 'max' : 'min'][1], C[(c & 4) ? 'max' : 'min'][2]].map((v, i) => v - pl.o[i]);
          const u = p[0] * pl.u[0] + p[1] * pl.u[1] + p[2] * pl.u[2]; const v = p[0] * pl.v[0] + p[1] * pl.v[1] + p[2] * pl.v[2];
          u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
        }
        // aperta o retângulo ao contorno do objeto no plano (amostra grossa) → textura mais nítida
        const grosso = N.campoDoCorte(campoTampa, 4, pl, [u0, u1, v0, v1], 0.25, [0, 0, 0, 0]);
        let a0 = Infinity; let a1 = -Infinity; let b0 = Infinity; let b1 = -Infinity;
        for (let j = 0; j < grosso.altura; j++) for (let i = 0; i < grosso.largura; i++) {
          if (grosso.dados[(j * grosso.largura + i) * 4] < 0.3) {
            const u = u0 + ((u1 - u0) * i) / (grosso.largura - 1); const v = v0 + ((v1 - v0) * j) / (grosso.altura - 1);
            a0 = Math.min(a0, u); a1 = Math.max(a1, u); b0 = Math.min(b0, v); b1 = Math.max(b1, v);
          }
        }
        if (!Number.isFinite(a0)) return null;
        const ret = [a0 - 0.4, a1 + 0.4, b0 - 0.4, b1 + 0.4];
        const amostra = N.campoDoCorte(campoTampa, 4, pl, ret, q.tampa, [0, 1, 2, 3]);
        const half = new Uint16Array(amostra.dados.length);
        for (let i = 0; i < half.length; i++) half[i] = THREE.DataUtils.toHalfFloat(clamp(amostra.dados[i], -60, 60));
        const tex = new THREE.DataTexture(half, amostra.largura, amostra.altura, THREE.RGBAFormat, THREE.HalfFloatType);
        tex.minFilter = THREE.LinearFilter; tex.magFilter = THREE.LinearFilter; tex.generateMipmaps = false;
        tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping; tex.needsUpdate = true;
        const dados = { textura: tex, largura: amostra.largura, altura: amostra.altura, tamanho: [ret[1] - ret[0], ret[3] - ret[2]] };
        const planoGeo = new THREE.PlaneGeometry(ret[1] - ret[0], ret[3] - ret[2]);
        const base = new THREE.Matrix4().makeBasis(new THREE.Vector3(...pl.u), new THREE.Vector3(...pl.v), new THREE.Vector3(...pl.n));
        const centro = new THREE.Vector3(...pl.o).addScaledVector(new THREE.Vector3(...pl.u), (ret[0] + ret[1]) / 2).addScaledVector(new THREE.Vector3(...pl.v), (ret[2] + ret[3]) / 2);
        const tampa = (lado) => {
          const t = new THREE.Mesh(planoGeo, tampaMat(dados)); t.name = `tampa-${nome}-${lado}`;
          t.matrixAutoUpdate = false;
          const mtx = base.clone();
          if (lado === 'b') mtx.multiply(new THREE.Matrix4().makeScale(-1, 1, -1));
          mtx.setPosition(centro.clone().addScaledVector(new THREE.Vector3(...pl.n), lado === 'a' ? 0.002 : -0.002));
          t.matrix.copy(mtx); t.receiveShadow = true; t.castShadow = false;
          return t;
        };
        const metade = (lado) => {
          const g = new THREE.Group(); g.name = `${nome}-${lado}`; g.visible = false;
          const pecas = {};
          PECAS.forEach((p) => {
            const div = N.dividir(malhaDe[p], pl);
            const parte = lado === 'a' ? div.neg : div.pos;
            if (!parte.indices.length) return;
            const mat = materiais[p].clone();
            mat.onBeforeCompile = materiais[p].onBeforeCompile; mat.customProgramCacheKey = materiais[p].customProgramCacheKey;
            mat.userData = { ...materiais[p].userData };
            pecas[p] = malha(geometriaDe(p, parte), mat, `${nome}-${lado}-${p}`);
            proprios.add(pecas[p]); g.add(pecas[p]);
          });
          const t = tampa(lado); proprios.add(t); g.add(t);
          modelo.add(g);
          return { grupo: g, pecas, tampa: t };
        };
        const corte = { nome, plano: pl, a: metade('a'), b: metade('b'), dados };
        cortes[nome] = corte;
        return corte;
      }
      Object.entries(cfg.cortes || {}).forEach(([nome, c]) => cortar(N.plano(c.o, c.n, c.u || [0, 1, 0]), nome));

      // ------------------------------------------------ estado, poses e animação
      const estado = { abertura: 0, raiox: 0, giro: 0, velGiro: 0, corte: null };
      const POSES = { inteiro: { abertura: 0, raiox: 0, corte: null } };
      Object.keys(cortes).forEach((c) => { POSES[`corte-${c}`] = { abertura: 1, raiox: 0, corte: c }; });
      POSES[DENTE ? 'raiox' : 'acesa'] = { abertura: 0, raiox: 1, corte: null };
      let tweens = [];
      function pose(p, o = {}) {
        const st = typeof p === 'string' ? POSES[p] : p;
        if (!st) throw new Error(`[acervo] ${ID}: pose "${p}" não existe (${Object.keys(POSES).join(', ')})`);
        const dur = o.duracao || 1.6;
        tweens = [];
        if (o.instantaneo) { Object.assign(estado, st); aplicar(); return 0; }
        let t = 0;
        if (estado.corte && estado.corte !== st.corte && estado.abertura > 0.001) {
          tweens.push({ chave: 'abertura', para: 0, t: 0, dur: dur * 0.6, de: null });
          t = dur * 0.6;
          tweens.push({ chave: 'corte', para: st.corte, t: -t, dur: 0, de: null });
        } else if (st.corte) estado.corte = st.corte;
        tweens.push({ chave: 'abertura', para: st.abertura, t: -t, dur, de: null });
        tweens.push({ chave: 'raiox', para: st.raiox, t: 0, dur: dur * 0.8, de: null });
        return t + dur;
      }
      function atualizar(dt) {
        tweens = tweens.filter((w) => {
          w.t += dt;
          if (w.t < 0) return true;
          if (w.chave === 'corte') { estado.corte = w.para; return false; }
          if (w.de === null) w.de = estado[w.chave];
          const p = w.dur ? Math.min(1, w.t / w.dur) : 1;
          estado[w.chave] = w.de + (w.para - w.de) * N.ease(p);
          return p < 1;
        });
        if (!tweens.length && estado.abertura < 0.001) estado.corte = null;
        estado.giro += dt * estado.velGiro;
        aplicar();
      }
      const opacidade = (o, v) => {
        const m = o.material; const tr = v < 0.999;
        if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; }
        m.opacity = v; m.depthWrite = !tr;
      };
      function aplicar() {
        pivo.rotation.y = estado.giro;
        const cortado = Boolean(estado.corte) && estado.abertura > 0.0005;
        const rx = estado.raiox;
        PECAS.forEach((p) => {
          const brilho = MATERIAL_DE[p] === 'polpa';
          // raio-x (dente): esmalte e dentina viram fantasma e a polpa acende; acesa (só polpa): a polpa brilha
          const normal = DENTE && brilho ? (rx < 0.98 ? 1 : 0) : 1 - rx;
          partes[p].visible = !cortado && normal > 0.02;
          if (!(DENTE && brilho)) opacidade(partes[p], Math.max(normal, 0.0001));
          fantasmas[p].visible = !cortado && rx > 0.02;
          const fm = fantasmas[p].material;
          if (fm.uniforms && fm.uniforms.forca) fm.uniforms.forca.value = rx;
        });
        Object.values(cortes).forEach((c) => {
          const ativo = cortado && estado.corte === c.nome;
          c.a.grupo.visible = ativo; c.b.grupo.visible = ativo;
          if (!ativo) return;
          const e = N.ease(estado.abertura); const n = c.plano.n; const d = cfg.afastar || 16;
          c.b.grupo.position.set(n[0] * d * e, n[1] * d * e, n[2] * d * e);
          const fadeB = 1 - smoothstep(0.55, 1, estado.abertura);
          c.b.grupo.visible = fadeB > 0.02;
          Object.values(c.b.pecas).concat([c.b.tampa]).forEach((o) => opacidade(o, fadeB));
        });
      }
      aplicar();

      // ------------------------------------------------ enquadramento: esfera SÓ do item
      const _m4 = new THREE.Matrix4(); const _inv = new THREE.Matrix4(); const _bb = new THREE.Box3();
      function esfera(p) {
        const salvo = { ...estado }; const salvoTw = tweens;
        if (p) pose(p, { instantaneo: true });
        grupo.updateMatrixWorld(true); _inv.copy(grupo.matrixWorld).invert();
        const box = new THREE.Box3();
        const visivel = (o) => { for (let q2 = o; q2 && q2 !== grupo; q2 = q2.parent) if (!q2.visible) return false; return true; };
        proprios.forEach((o) => {
          if (!visivel(o)) return;
          if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
          _m4.multiplyMatrices(_inv, o.matrixWorld); _bb.copy(o.geometry.boundingBox).applyMatrix4(_m4); box.union(_bb);
        });
        if (p) { Object.assign(estado, salvo); tweens = salvoTw; aplicar(); grupo.updateMatrixWorld(true); }
        const sph = box.getBoundingSphere(new THREE.Sphere()); sph.centro = sph.center.toArray(); sph.raio = sph.radius;
        return sph;
      }
      const enquadramento = (p) => { const s = esfera(p); return { alvo: s.centro, raio: s.raio }; };

      function dispose() {
        grupo.traverse((o) => {
          if (o.geometry) o.geometry.dispose();
          if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose());
        });
        Object.values(cortes).forEach((c) => c.dados.textura.dispose());
      }
      const info = {
        triangulos: res.malhas.reduce((s, m) => s + m.indices.length / 3, 0),
        vertices: res.malhas.reduce((s, m) => s + m.posicoes.length / 3, 0),
        ms: Math.round(agora() - t0), msMalha: Math.round(tMalha), passo, qualidade: nomeQ, cache: res.cache || 'gerada',
        origem: 'externo', fonte: cfg.fonte, licenca: cfg.licenca, credito: cfg.credito,
      };
      return {
        grupo, pivo, modelo, partes, fantasmas, cortes, ancoras, materiais, poses: POSES, estado,
        pose, atualizar, aplicar, cortar, esfera, enquadramento, dispose, info, medidas: cfg.medidas, campo,
        ocupado: () => Math.max(0, ...tweens.map((w) => w.dur - w.t)),
      };
    }

    const objeto = {
      id: ID, nome: cfg.nome, origem: 'externo', tipo: cfg.tipo, licenca: cfg.licenca, credito: cfg.credito, fonte: cfg.fonte,
      medidas: cfg.medidas, NCAMPOS, CAIXA: cfg.caixa, campo, campoTampa, camadas: NOMES, criar,
    };
    A.objetos[ID] = objeto;
    return objeto;
  }

  // ------------------------------------------------------------------ cenário: malha direta (sem campo)
  // Só para objetos de cena (frasco, bandeja, superfície) — nunca anatomia: sem corte, sem camadas,
  // sem qualidades (a malha é a do arquivo, limpa). config: { id, nome, partes: [{ nome, material, opcoes }],
  // medidas, fonte, licenca, credito }; b64 = pacote de malhas (o mesmo formato das malhas pré-geradas).
  function registrarMalha(cfg, b64) {
    const ID = cfg.id;
    function criar(THREE, opts = {}) {
      const N = A.nucleo; const M = A.materiais; const t0 = agora();
      const v = N.cache.malhasDePacote(N.cache.desempacotar(N.cache.abrirEnvelope(N.cache.deBase64(b64))));
      const grupo = new THREE.Group(); grupo.name = ID;
      const pivo = new THREE.Group(); grupo.add(pivo);
      const partes = {}; const materiais = {};
      cfg.partes.forEach((p, i) => {
        materiais[p.nome] = M && M[p.material] ? M[p.material](THREE, p.opcoes || {}) : new THREE.MeshStandardMaterial({ color: '#cccccc', roughness: 0.5 });
        const o = new THREE.Mesh(N.geometria(THREE, v.malhas[i]), materiais[p.nome]); o.name = p.nome; o.castShadow = true; o.receiveShadow = true;
        partes[p.nome] = o; pivo.add(o);
      });
      const estado = { giro: 0, velGiro: 0 };
      const POSES = { inteiro: {} };
      const pose = (p) => { if (!POSES[p]) throw new Error(`[acervo] ${ID}: pose "${p}" não existe (inteiro)`); return 0; };
      const atualizar = (dt) => { estado.giro += dt * estado.velGiro; pivo.rotation.y = estado.giro; };
      function esfera() {
        const box = new THREE.Box3(); Object.values(partes).forEach((o) => { o.geometry.computeBoundingBox(); box.union(o.geometry.boundingBox); });
        const s = box.getBoundingSphere(new THREE.Sphere()); s.centro = s.center.toArray(); s.raio = s.radius; return s;
      }
      const dispose = () => grupo.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
      return {
        grupo, pivo, modelo: pivo, partes, materiais, poses: POSES, estado, pose, atualizar, esfera,
        enquadramento: () => { const s = esfera(); return { alvo: s.centro, raio: s.raio }; }, cortes: {}, ancoras: {},
        medidas: cfg.medidas, dispose, ocupado: () => 0,
        info: { triangulos: v.malhas.reduce((a, m) => a + m.indices.length / 3, 0), ms: Math.round(agora() - t0), origem: 'externo', tipo: 'malha direta (cenário)', fonte: cfg.fonte, licenca: cfg.licenca, credito: cfg.credito },
      };
    }
    const objeto = { id: ID, nome: cfg.nome, origem: 'externo', tipo: 'malha', licenca: cfg.licenca, credito: cfg.credito, fonte: cfg.fonte, medidas: cfg.medidas, criar };
    A.objetos[ID] = objeto;
    return objeto;
  }

  A.externo = { versao: 1, registrar, registrarMalha, amostrador, abrirGrade };
})(typeof window !== 'undefined' ? window : globalThis);
