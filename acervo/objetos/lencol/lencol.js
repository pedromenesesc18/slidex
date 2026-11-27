/* Slidex · acervo 3D · lencol — lençol de borracha (dique de látex) para isolamento absoluto.

   Malha deformável na CPU (como no mundo da aula de isolamento): uma grade POLAR em volta do furo
   (anéis mais densos junto do furo, onde o látex mais estica) até a borda quadrada do lençol.
   Cada estado é uma posição-alvo por vértice; as poses misturam os estados:
     - plano       lençol inteiro, sem furo, com uma ondulação leve (solto)
     - perfurado   o furo do perfurador aberto (Ø 2 mm por padrão)
     - esticado    o furo estica até o contorno do COLO do dente (abraça a cervical; a borda dobra
                   para dentro do sulco) e o resto cai/vai até o arco
     - sobre-grampo o furo estica por fora do contorno do grampo (as asas seguram o látex; o arco
                   do grampo passa por cima)
     - no-arco     a borda presa nos pinos do arco (qualquer pose acima + arco = 1)
   Deformação: deslocamento radial de membrana (Lamé: u = Aρ + B/ρ, cada raio com o seu contorno
   interno e a sua borda), altura harmônica em ln ρ entre a borda do furo e a borda do lençol, e o
   látex não atravessa os obstáculos (mapa de alturas do grampo). Onde estica, a lâmina afina: o
   atributo `estiramento` clareia a cor e aumenta a translucidez (materiais/isolamento.js).

   Script clássico. Precisa de acervo/nucleo/nucleo.js; usa materiais/isolamento.js se carregado.

     const l = SlidexAcervo.objetos.lencol.criar(THREE, { tamanho: 127, cor: 'azul', dente: SlidexAcervo.objetos['dente-36'] });
     dente.modelo.add(l.grupo);            // furo no eixo do dente (coordenadas do modelo do dente)
     l.usarGrampo(grampo);                 // contorno do grampo (pose sobre-grampo)
     l.prender((xb, zb) => [x, y, z]);     // borda → pinos do arco (null = borda solta)
     l.pose('esticado');

   Coordenadas: mm; o furo no eixo y (x = z = 0); o lençol em repouso no plano y = 0. */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  const N = A.nucleo;
  if (!N) throw new Error('[acervo] lencol: carregue acervo/nucleo/nucleo.js antes.');
  const { clamp, smoothstep, mix } = N.sdf;

  const MEDIDAS = {
    unidade: 'mm',
    tamanho: { opcoes: [127, 152], origem: 'tamanhos comerciais de lençol de borracha: 5×5 pol (127 mm) e 6×6 pol (152 mm)' },
    espessura: { fino: 0.15, medio: 0.2, grosso: 0.25, extragrosso: 0.3, origem: 'faixa usual de catálogos de fabricantes (conferir); o lençol do acervo é o médio' },
    furo: { diametro: 2.0, origem: 'forma desenhada (furo de perfurador para molar; conferir com o perfurador do autor)' },
  };
  const QUALIDADES = { ultra: { nPer: 384, nRad: 220 }, padrao: { nPer: 256, nRad: 150 }, rascunho: { nPer: 160, nRad: 90 } };

  // raio do colo do dente na direção φ (0 = vestibular, +90° = distal), logo acima da JAC
  function contornoDoDente(D, lado) {
    if (!D || !D.campo) return null;
    if (D.definirLado) D.definirLado(lado || '36');
    const out = new Float64Array(D.NCAMPOS || 6);
    const f = (x, y, z) => { D.campo(x, y, z, out, 0); return out[0]; };
    const I = D.internos; const L = String(lado || '36') === '46' ? 1 : -1;
    const jac = (fw) => (I && I.jac ? I.jac(L * Math.sin(fw) * 4, Math.cos(fw) * 4) : 0);
    const r = (fw, y) => { const sx = Math.sin(fw); const sz = Math.cos(fw); let a = 1; let b = 9.5; for (let k = 0; k < 26; k++) { const m = (a + b) / 2; if (f(sx * m, y, sz * m) < 0) a = m; else b = m; } return (a + b) / 2; };
    return { r, jac, campo: f };
  }
  // contorno convexo (o látex esticado não entra nas reentrâncias): casco convexo de pontos em planta
  function cascoConvexo(pts) {
    const p = pts.slice().sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const lo = []; for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
    const up = []; for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
    return lo.slice(0, -1).concat(up.slice(0, -1));
  }
  // raio de um polígono convexo (em volta da origem) na direção (sx, sz)
  function raioPoligono(pol, sx, sz) {
    let best = 0;
    for (let i = 0; i < pol.length; i++) {
      const a = pol[i]; const b = pol[(i + 1) % pol.length];
      const ex = b[0] - a[0]; const ez = b[1] - a[1];
      const den = sx * ez - sz * ex;
      if (Math.abs(den) < 1e-9) continue;
      const t = (a[0] * ez - a[1] * ex) / den; const u = (a[0] * sz - a[1] * sx) / den;
      if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6) best = Math.max(best, t);
    }
    return best;
  }

  function criar(THREE, opts = {}) {
    const q = QUALIDADES[opts.qualidade] || QUALIDADES.padrao;
    const t0 = performance.now();
    const S = opts.tamanho || 127;
    const esp = opts.espessura || 0.2;
    const rFuro = (opts.furo || 2.0) / 2;
    const hx = opts.furoEm ? opts.furoEm[0] : 0; const hz = opts.furoEm ? opts.furoEm[1] : 0;   // furo em relação ao centro do lençol
    const nLado = Math.round(q.nPer / 4); const NP = nLado * 4; const NR = q.nRad;
    // borda (perímetro do quadrado, cantos incluídos) e direções radiais a partir do furo
    const borda = [];
    for (let s = 0; s < 4; s++) for (let i = 0; i < nLado; i++) {
      const t = i / nLado; const h = S / 2;
      const c = [[h, -h + 2 * h * t], [h - 2 * h * t, h], [-h, h - 2 * h * t], [-h + 2 * h * t, -h]][s];   // (x, z) a partir do centro do lençol
      borda.push([c[0] - hx, c[1] - hz]);
    }
    const dirX = new Float32Array(NP); const dirZ = new Float32Array(NP); const Rb = new Float32Array(NP); const phiJ = new Float32Array(NP);
    borda.forEach(([x, z], j) => { const r = Math.hypot(x, z); dirX[j] = x / r; dirZ[j] = z / r; Rb[j] = r; phiJ[j] = Math.atan2(x, z); });
    const Rs = new Float32Array(NP);   // distância até a borda, suavizada (a queda não marca vincos nos cantos)
    for (let j = 0; j < NP; j++) { let a = 0; let w = 0; for (let d = -24; d <= 24; d++) { const ww = Math.exp(-(d * d) / 200); a += Rb[(j + d + NP) % NP] * ww; w += ww; } Rs[j] = a / w; }
    // raios em repouso: exponencial (denso no furo)
    const AEXP = 3.6;
    const rho0 = new Float32Array(NP * NR);
    for (let j = 0; j < NP; j++) for (let k = 0; k < NR; k++) {
      const t = k / (NR - 1);
      rho0[j * NR + k] = rFuro + (Rb[j] - rFuro) * (Math.exp(AEXP * t) - 1) / (Math.exp(AEXP) - 1);
    }
    // ------------------------------------------------ geometria (lâmina + bordas com espessura)
    const nV = NP * NR;
    const pos = new Float32Array(nV * 3); const nor = new Float32Array(nV * 3); const est = new Float32Array(nV); const uv = new Float32Array(nV * 2);
    const idx = [];
    for (let j = 0; j < NP; j++) {
      const jn = (j + 1) % NP;
      for (let k = 0; k < NR - 1; k++) { const a = j * NR + k; const b = jn * NR + k; idx.push(a, b, a + 1, b, b + 1, a + 1); }   // frente = +y (face fosca)
      for (let k = 0; k < NR; k++) { uv[(j * NR + k) * 2] = j / NP; uv[(j * NR + k) * 2 + 1] = k / (NR - 1); }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    geo.setAttribute('estiramento', new THREE.BufferAttribute(est, 1));
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    geo.setIndex(nV > 65535 ? new THREE.Uint32BufferAttribute(idx, 1) : new THREE.Uint16BufferAttribute(idx, 1));
    // bordas (furo e contorno): faixa de espessura `esp` (o lençol tem corpo de verdade de perto)
    const faixa = (k) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NP * 2 * 3), 3));
      g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(NP * 2 * 3), 3));
      g.setAttribute('estiramento', new THREE.BufferAttribute(new Float32Array(NP * 2), 1));
      const ix = [];
      for (let j = 0; j < NP; j++) { const jn = (j + 1) % NP; ix.push(2 * j, 2 * jn, 2 * j + 1, 2 * j + 1, 2 * jn, 2 * jn + 1); }
      g.setIndex(ix); g.userData.k = k;
      return g;
    };
    const faixas = [faixa(0), faixa(NR - 1)];

    const Mt = A.materiais;
    const material = Mt && Mt.latex ? Mt.latex(THREE, { cor: opts.cor || 'azul' }) : new THREE.MeshStandardMaterial({ color: '#2a5fc4', roughness: 0.55, side: THREE.DoubleSide });
    const grupo = new THREE.Group(); grupo.name = 'lencol';
    const lamina = new THREE.Mesh(geo, material); lamina.name = 'lencol'; lamina.castShadow = true; lamina.receiveShadow = true; lamina.frustumCulled = false;
    grupo.add(lamina);
    const bordas = faixas.map((g, i) => { const m = new THREE.Mesh(g, material); m.name = i ? 'borda-externa' : 'borda-do-furo'; m.frustumCulled = false; m.castShadow = true; grupo.add(m); return m; });
    const partes = { lamina, bordaFuro: bordas[0], bordaExterna: bordas[1] };
    const tMalha = performance.now() - t0;

    // ------------------------------------------------ alvos
    const dente = contornoDoDente(opts.dente, opts.lado);
    const contorno = {
      dente: { C: new Float32Array(NP), Y: new Float32Array(NP) },
      grampo: { C: new Float32Array(NP), Y: new Float32Array(NP) },
    };
    {
      // colo do dente (genérico: elipse 9 × 9,5 mm, JAC em 0)
      const cd = contorno.dente;
      for (let j = 0; j < NP; j++) {
        const fw = phiJ[j];
        if (dente) { const y = dente.jac(fw) + 0.15; cd.C[j] = dente.r(fw, y) + esp * 0.6; cd.Y[j] = y; }
        else { cd.C[j] = 1 / Math.hypot(Math.sin(fw) / 4.6, Math.cos(fw) / 4.8); cd.Y[j] = 0.15; }
      }
      contorno.grampo.C.set(cd.C.map((v) => v + 5)); contorno.grampo.Y.set(cd.Y.map((v) => v + 3));
    }
    let grampoRef = null;
    // contorno do grampo em planta: casco convexo do que fica abaixo do arco (garras e asas)
    function usarGrampo(g) {
      grampoRef = g;
      const P = g.partes.grampo.geometry.attributes.position.array;
      g.pivo.updateMatrix(); g.desce.updateMatrix();
      const C = g.construcao; const yFix = Math.max(C.fix[0][1], C.fix[1][1]) + 0.4;
      const pts = []; const amostra = [];
      for (let i = 0; i < P.length; i += 3 * 7) { if (P[i + 1] < yFix) { pts.push([P[i], P[i + 2]]); amostra.push([P[i], P[i + 1], P[i + 2]]); } }
      const casco = cascoConvexo(pts);
      const cg = contorno.grampo;
      for (let j = 0; j < NP; j++) {
        const r = raioPoligono(casco, Math.sin(phiJ[j]), Math.cos(phiJ[j]));
        cg.C[j] = r + 0.45;
        // altura: a das asas/garras mais externas naquela direção (o látex passa logo abaixo da borda)
        let yb = 0; let rb = 0;
        for (const p of amostra) { const rr = Math.hypot(p[0], p[2]); if (rr > r - 2.5) { const dd = Math.abs(Math.atan2(p[0], p[2]) - phiJ[j]); const da = Math.min(dd, 2 * Math.PI - dd); if (da < 0.25 && rr > rb) { rb = rr; yb = p[1]; } } }
        cg.Y[j] = rb > 0 ? yb - 0.45 : NaN;
      }
      // direções sem garra (vão mesial, sob o arco): interpola em volta
      for (let j = 0; j < NP; j++) if (Number.isNaN(cg.Y[j])) {
        let a = j; let b = j; let da = 0; let db = 0;
        while (Number.isNaN(cg.Y[a]) && da < NP) { a = (a - 1 + NP) % NP; da++; }
        while (Number.isNaN(cg.Y[b]) && db < NP) { b = (b + 1) % NP; db++; }
        cg.Y[j] = (cg.Y[a] * db + cg.Y[b] * da) / (da + db);
      }
      // suaviza a altura e o raio (a borda do látex esticado não tem degraus nem quinas vivas)
      [cg.Y, cg.C].forEach((arr, ia) => {
        const tmp = Float32Array.from(arr); const L = ia ? 4 : 6;
        for (let j = 0; j < NP; j++) { let s = 0; let w = 0; for (let d = -2 * L; d <= 2 * L; d++) { const ww = Math.exp(-(d * d) / (2 * L * L)); s += tmp[(j + d + NP) % NP] * ww; w += ww; } arr[j] = ia ? Math.max(s / w, tmp[j]) : s / w; }
      });
      lastKey = '';
    }
    let quadro = null;   // (xb, zb) → [x, y, z] | null  (borda presa ao arco)
    function prender(fn) { quadro = fn; lastKey = ''; }

    // ------------------------------------------------ estado
    // furo 0..1 · estirar 0..1 (repouso → alvo) · alvo 0 = grampo · 1 = dente · arco 0..1 (borda nos
    // pinos) · abrir mm (o furo alargado com os dedos, para passar a coroa) · descida mm (acima) ·
    // invertido 0..1 (a borda dobra para o sulco) · flutuar 0..1 (ondulação de lençol solto)
    const estado = { furo: 0, estirar: 0, alvo: 1, baixar: 0, arco: 0, abrir: 0, descida: 0, invertido: 0, flutuar: 1, queda: 0, giro: 0, velGiro: 0 };
    const POSES = {
      plano: { furo: 0, estirar: 0, arco: 0, abrir: 0, descida: 0, invertido: 0, flutuar: 1, queda: 0 },
      perfurado: { furo: 1, estirar: 0, arco: 0, abrir: 0, descida: 0, invertido: 0, flutuar: 1, queda: 0 },
      esticado: { furo: 1, estirar: 1, alvo: 1, baixar: 1, arco: 0, abrir: 0, descida: 0, invertido: 1, flutuar: 0, queda: 1 },
      'sobre-grampo': { furo: 1, estirar: 1, alvo: 0, baixar: 0, arco: 0, abrir: 0, descida: 0, invertido: 0, flutuar: 0, queda: 1 },
      'no-arco': { furo: 1, estirar: 1, alvo: 1, baixar: 1, arco: 1, abrir: 0, descida: 0, invertido: 1, flutuar: 0, queda: 0 },
    };
    let tweens = [];
    const tw = (chave, para, atraso, dur) => tweens.push({ chave, de: null, para, t: -atraso, dur });
    function pose(p, o = {}) {
      const st = typeof p === 'string' ? POSES[p] : p;
      if (!st) throw new Error(`[acervo] lencol: pose "${p}" não existe (${Object.keys(POSES).join(', ')})`);
      tweens = [];
      if (o.instantaneo) { Object.assign(estado, st); lastKey = ''; aplicar(); return 0; }
      const dur = o.duracao || 1.4;
      // vestir o dente (ou o grampo): o furo abre além da coroa, desce e então solta
      if (st.estirar > 0.5 && estado.estirar < 0.5) {
        tw('furo', 1, 0, dur * 0.3);
        if (st.alvo !== undefined) tw('alvo', st.alvo, 0, 0.01);
        tw('descida', 16, 0, dur * 0.6); tw('abrir', 3.2, 0, dur * 0.6);
        tw('estirar', 1, dur * 0.1, dur * 0.7); tw('flutuar', 0, 0, dur * 0.6); tw('queda', st.queda ?? 1, dur * 0.4, dur);
        tw('descida', 0, dur * 0.75, dur * 0.9); tw('abrir', 0, dur * 1.5, dur * 0.5);
        tw('invertido', st.invertido ?? 0, dur * 1.7, dur * 0.5); tw('arco', st.arco ?? 0, dur * 1.2, dur);
        return dur * 2.25;
      }
      // das asas do grampo para o colo: a borda desce por fora (abaixo das garras) e então fecha
      // no colo, passando por baixo das garras
      if (st.alvo !== undefined && st.alvo > 0.5 && estado.alvo < 0.5 && st.estirar > 0.5) {
        tw('baixar', 1, 0, dur * 0.6); tw('alvo', 1, dur * 0.55, dur * 0.9);
        Object.keys(st).forEach((k) => { if (!['alvo', 'baixar'].includes(k)) tw(k, st[k], dur * 0.4, dur); });
        return dur * 1.45;
      }
      if (st.alvo !== undefined && st.alvo < 0.5 && estado.alvo > 0.5 && st.estirar > 0.5) {
        tw('alvo', 0, 0, dur * 0.9); tw('baixar', st.baixar ?? 0, dur * 0.8, dur * 0.6);
        Object.keys(st).forEach((k) => { if (!['alvo', 'baixar'].includes(k)) tw(k, st[k], 0, dur); });
        return dur * 1.4;
      }
      Object.keys(st).forEach((k) => tw(k, st[k], 0, dur));
      return dur;
    }

    // ------------------------------------------------ deformação
    let lastKey = '';
    let tempo = 0;
    const P = pos;
    function deformar() {
      const e = estado;
      const key = [e.furo, e.estirar, e.alvo, e.baixar, e.arco, e.abrir, e.descida, e.invertido, e.queda, e.flutuar > 0.001 ? tempo.toFixed(2) : 0, e.flutuar.toFixed(3)].map((v) => (typeof v === 'number' ? v.toFixed(4) : v)).join('|');
      if (key === lastKey) return false;
      lastKey = key;
      const st = N.ease(clamp(e.estirar, 0, 1));
      const furo = clamp(e.furo, 0, 1);
      const cD = contorno.dente; const cG = contorno.grampo;
      const al = clamp(e.alvo, 0, 1);
      for (let j = 0; j < NP; j++) {
        const dx = dirX[j]; const dz = dirZ[j]; const R = Rb[j];
        // contorno interno (alvo) e altura da borda do furo
        const Cin = mix(cG.C[j], cD.C[j], al) + e.abrir;
        const Yin = mix(mix(cG.Y[j], cD.Y[j], al), cD.Y[j], clamp(e.baixar, 0, 1)) - 0.25 * e.invertido;
        // borda externa: solta (cai um pouco com a "queda") ou presa no arco
        const bx = dx * R; const bz = dz * R;
        let Bx = bx; let By = -e.queda * 6 * (0.5 + 0.5 * smoothstep(20, 60, Rs[j])); let Bz = bz;
        if (quadro && e.arco > 0) {
          const qb = quadro(bx + hx, bz + hz);
          if (qb) { const a = N.ease(e.arco); Bx = mix(Bx, qb[0], a); By = mix(By, qb[1], a); Bz = mix(Bz, qb[2], a); }
          else { By = mix(By, -10 * N.ease(e.arco) + By, 0.5); }
        }
        const Bout = Math.hypot(Bx, Bz);
        // membrana (Lamé): ρ' = ρ + Aρ + B/ρ, com ρ'(r) = Cin e ρ'(R) = Bout
        // membrana de borracha com o furo muito alargado: área conservada perto do furo
        // (ρ'² = ρ² + Cin² − r0², sempre monótono: nada dobra para dentro) e a borda levada até a
        // posição externa (solta ou no arco) por uma correção que cresce até a borda
        const r0 = rFuro;
        const c2 = Cin * Cin - r0 * r0;
        const fimNat = Math.sqrt(R * R + c2);
        const corr = Bout - fimNat;
        const lnIn = Math.log(Math.max(Cin, 0.2)); const lnOut = Math.log(Math.max(Bout, Cin + 1));
        for (let k = 0; k < NR; k++) {
          const i = j * NR + k;
          const rho = rho0[i];
          // repouso: furo fechado → os anéis de dentro convergem para o centro
          const rRep = rho - r0 * (1 - furo) * (r0 / rho);
          let x = dx * rRep; let z = dz * rRep; let y = 0;
          if (e.flutuar > 0.001) y += e.flutuar * (0.55 * Math.sin(x * 0.06 + tempo * 0.9) * Math.cos(z * 0.05 + tempo * 0.7) + 0.25 * Math.sin((x + z) * 0.11 - tempo * 1.3)) * smoothstep(4, 30, rho);
          if (st > 0) {
            const rAl = Math.sqrt(rho * rho + c2) + corr * smoothstep(0, 1, (rho - r0) / (R - r0));
            // o ângulo acompanha a borda (no arco, a borda se move também em direção)
            const tB = (rho - r0) / (R - r0);
            const ax = dx * rAl + (Bx - dx * Bout) * smoothstep(0, 1, tB);
            const az = dz * rAl + (Bz - dz * Bout) * smoothstep(0, 1, tB);
            // altura harmônica em ln ρ' entre a borda do furo e a borda externa
            const th = clamp((Math.log(Math.max(rAl, 0.2)) - lnIn) / (lnOut - lnIn), 0, 1);
            let ay = Yin + (By - Yin) * th;
            // borda do furo dobrada para o sulco (inversão)
            ay -= 0.55 * e.invertido * Math.exp(-(rAl - Cin) / 0.7) * (1 - smoothstep(0, 0.12, th));
            x = mix(x, ax, st); z = mix(z, az, st); y = mix(y, ay, st);
          }
          P[i * 3] = x; P[i * 3 + 1] = y + e.descida; P[i * 3 + 2] = z;
        }
      }
      normaisEstiramento();
      return true;
    }
    const tx = new Float32Array(3); const tz = new Float32Array(3);
    function normaisEstiramento() {
      for (let j = 0; j < NP; j++) {
        const jp = (j + 1) % NP; const jm = (j - 1 + NP) % NP;
        for (let k = 0; k < NR; k++) {
          const i = j * NR + k;
          const kp = Math.min(NR - 1, k + 1); const km = Math.max(0, k - 1);
          const a = (j * NR + kp) * 3; const b = (j * NR + km) * 3;
          tx[0] = P[a] - P[b]; tx[1] = P[a + 1] - P[b + 1]; tx[2] = P[a + 2] - P[b + 2];
          const c = (jp * NR + k) * 3; const d = (jm * NR + k) * 3;
          tz[0] = P[c] - P[d]; tz[1] = P[c + 1] - P[d + 1]; tz[2] = P[c + 2] - P[d + 2];
          // normal = dφ × dρ (para cima no lençol plano)
          let nx = tz[1] * tx[2] - tz[2] * tx[1]; let ny = tz[2] * tx[0] - tz[0] * tx[2]; let nz = tz[0] * tx[1] - tz[1] * tx[0];
          const area = Math.hypot(nx, ny, nz);
          if (area > 1e-12) { nx /= area; ny /= area; nz /= area; } else { nx = 0; ny = 1; nz = 0; }
          if (ny < 0 && k < 2 && area < 1e-6) ny = -ny;
          nor[i * 3] = nx; nor[i * 3 + 1] = ny; nor[i * 3 + 2] = nz;
          // estiramento: alongamento em volta do furo (λθ = raio atual ÷ raio em repouso)
          const lam = Math.hypot(P[i * 3], P[i * 3 + 2]) / Math.max(rho0[i], 1e-3);
          est[i] = clamp(Math.log(Math.max(lam, 1)) / Math.log(7), 0, 1);
        }
      }
      geo.attributes.position.needsUpdate = true; geo.attributes.normal.needsUpdate = true; geo.attributes.estiramento.needsUpdate = true;
      // faixas de espessura (furo e borda externa)
      faixas.forEach((g) => {
        const k = g.userData.k; const gp = g.attributes.position.array; const gn = g.attributes.normal.array; const ge = g.attributes.estiramento.array;
        for (let j = 0; j < NP; j++) {
          const i = j * NR + k; const h = esp / 2;
          for (let s = 0; s < 2; s++) {
            const sg = s ? -1 : 1;
            gp[(2 * j + s) * 3] = P[i * 3] + nor[i * 3] * h * sg; gp[(2 * j + s) * 3 + 1] = P[i * 3 + 1] + nor[i * 3 + 1] * h * sg; gp[(2 * j + s) * 3 + 2] = P[i * 3 + 2] + nor[i * 3 + 2] * h * sg;
            // normal da faixa: para fora da borda (direção radial no plano do lençol)
            const i2 = j * NR + (k === 0 ? 1 : NR - 2);
            let ox = P[i * 3] - P[i2 * 3]; let oy = P[i * 3 + 1] - P[i2 * 3 + 1]; let oz = P[i * 3 + 2] - P[i2 * 3 + 2];
            const l = Math.hypot(ox, oy, oz) || 1; ox /= l; oy /= l; oz /= l;
            gn[(2 * j + s) * 3] = ox; gn[(2 * j + s) * 3 + 1] = oy; gn[(2 * j + s) * 3 + 2] = oz;
            ge[2 * j + s] = est[i];
          }
        }
        g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.attributes.estiramento.needsUpdate = true;
        g.computeBoundingSphere();
      });
      geo.computeBoundingSphere();
    }

    function atualizar(dt) {
      tempo += dt;
      tweens = tweens.filter((w) => {
        w.t += dt;
        if (w.t < 0) return true;
        if (w.de === null) w.de = estado[w.chave];
        const p = w.dur ? Math.min(1, w.t / w.dur) : 1;
        estado[w.chave] = w.de + (w.para - w.de) * N.ease(p);
        return p < 1;
      });
      estado.giro += dt * estado.velGiro;
      aplicar();
    }
    function aplicar() { grupo.rotation.y = estado.giro; deformar(); }
    aplicar();

    // âncoras
    const ancoras = {};
    const ancora = (nome, p) => { const o = new THREE.Object3D(); o.name = `ancora-${nome}`; o.position.set(...p); grupo.add(o); ancoras[nome] = o; };
    ancora('furo', [0, 0, 0]); ancora('canto', [S / 2 - hx, 0, S / 2 - hz]); ancora('borda', [0, 0, S / 2 - hz]);
    // posição atual de um vértice (para rótulos que acompanham a deformação)
    function pontoEm(fw, raioRepouso) {
      let j = 0; let best = 9;
      for (let i = 0; i < NP; i++) { const d = Math.abs(Math.atan2(Math.sin(phiJ[i] - fw), Math.cos(phiJ[i] - fw))); if (d < best) { best = d; j = i; } }
      let k = 0; while (k < NR - 1 && rho0[j * NR + k] < raioRepouso) k++;
      const i = j * NR + k;
      return new THREE.Vector3(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]);
    }

    function dispose() { geo.dispose(); faixas.forEach((g) => g.dispose()); material.dispose(); }
    const info = { triangulos: idx.length / 3 + NP * 4, vertices: nV, ms: Math.round(performance.now() - t0), msMalha: Math.round(tMalha), tamanho: S, espessura: esp, furo: rFuro * 2, contornoDoDente: Boolean(dente) };
    return {
      grupo, partes, materiais: { latex: material }, ancoras, poses: POSES, estado, pose, atualizar, aplicar, dispose, info, medidas: MEDIDAS,
      usarGrampo, prender, contorno, pontoEm, deformar: () => { lastKey = ''; return deformar(); },
      ocupado: () => Math.max(0, ...tweens.map((w) => w.dur - w.t)),
    };
  }

  A.objetos.lencol = { id: 'lencol', nome: 'Lençol de borracha (dique de látex)', medidas: MEDIDAS, criar };
})(typeof window !== 'undefined' ? window : globalThis);
