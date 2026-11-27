/* Slidex · acervo 3D · arco-young — arco de Young (porta-lençol em U, com pinos).

   Em U, com PINOS na borda de fora (onde o lençol é preso), levemente curvo (as laterais descem,
   acompanhando o rosto). O clássico é de METAL (aço inox, fio redondo): é o padrão. Existe também
   de plástico (barra chata com bordas arredondadas), mas o arco de plástico típico é o de Ostby
   (objetos/arco-ostby). Script clássico; precisa de acervo/nucleo/nucleo.js; usa
   acervo/materiais/isolamento.js se carregado.

     const a = SlidexAcervo.objetos['arco-young'].criar(THREE, { material: 'metal' | 'plastico' });
     scene.add(a.grupo);
     a.pose('sozinho');                       // sozinho | prendendo
     // a borda do lençol na linha dos pinos, presa só nos pinos (em coordenadas do arco: o centro do U)
     lencol.prender((xb, zb) => a.borda(xb, zb, 127), { pinos: a.pinosDaBorda });

   Coordenadas: mm; o arco no plano y = 0 (antes da curvatura), centro do U na origem; a barra de
   cima do U em +z, a abertura em −z; x para os lados. Medidas e fonte: ficha.md (forma desenhada). */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  const N = A.nucleo;
  if (!N) throw new Error('[acervo] arco-young: carregue acervo/nucleo/nucleo.js antes.');

  const MEDIDAS = {
    unidade: 'mm',
    largura: { valor: 112, origem: 'forma desenhada (cabe o lençol de 127 mm com a borda nos pinos); conferir com o arco do autor' },
    altura: { valor: 104, origem: 'forma desenhada' },
    barra: { metal: 'fio Ø 3', plastico: '7 × 3,6', origem: 'forma desenhada sobre a foto do material' },
    material: { padrao: 'metal', opcoes: ['metal', 'plastico'], origem: 'orientação do autor (2026-11-27): o arco de Young clássico é metálico, em U, com pinos; o de plástico existe, mas o plástico típico é o de Ostby' },
    pinos: { quantidade: 9, comprimento: 4.5, origem: 'forma desenhada (3 na barra de cima, 3 em cada lado)' },
    curvatura: { flecha: 7, origem: 'forma desenhada (as laterais descem ~7 mm)' },
  };
  const HX = 52;      // meia-largura (eixo da barra)
  const ZT = 50;      // barra de cima (eixo)
  const ZB = -54;     // fim das pernas
  const RC = 16;      // raio dos cantos

  function contornoU(n = 160) {
    // linha do eixo: perna esquerda (de baixo para cima), canto, barra, canto, perna direita
    const pts = [];
    const add = (x, z) => pts.push([x, z]);
    const seg = (a, b, k) => { for (let i = 0; i < k; i++) add(a[0] + ((b[0] - a[0]) * i) / k, a[1] + ((b[1] - a[1]) * i) / k); };
    const arc = (cx, cz, a0, a1, k) => { for (let i = 0; i < k; i++) { const a = a0 + ((a1 - a0) * i) / k; add(cx + RC * Math.cos(a), cz + RC * Math.sin(a)); } };
    seg([-HX, ZB], [-HX, ZT - RC], Math.round(n * 0.3));
    arc(-HX + RC, ZT - RC, Math.PI, Math.PI / 2, Math.round(n * 0.08));
    seg([-HX + RC, ZT], [HX - RC, ZT], Math.round(n * 0.24));
    arc(HX - RC, ZT - RC, Math.PI / 2, 0, Math.round(n * 0.08));
    seg([HX, ZT - RC], [HX, ZB], Math.round(n * 0.3));
    add(HX, ZB);
    return pts;
  }

  function criar(THREE, opts = {}) {
    const t0 = performance.now();
    const ultra = opts.qualidade === 'ultra';
    // metal (padrão; 'aco' é sinônimo) | plastico
    const aco = opts.material !== 'plastico';
    const flecha = opts.curvatura ?? 7;
    const K = flecha / (HX * HX);
    const Mt = A.materiais;
    const mat = aco
      ? (Mt && Mt.acoCirurgico ? Mt.acoCirurgico(THREE, { acabamento: 'polido', escovado: 'uv' }) : new THREE.MeshStandardMaterial({ color: '#dfe3e8', metalness: 1, roughness: 0.15 }))
      : (Mt && Mt.plasticoArco ? Mt.plasticoArco(THREE, { tipo: 'nailon' }) : new THREE.MeshPhysicalMaterial({ color: '#eef0ea', roughness: 0.42 }));
    const grupo = new THREE.Group(); grupo.name = `arco-young-${aco ? 'metal' : 'plastico'}`;
    const corpo = new THREE.Group(); grupo.add(corpo);
    const geos = [];
    const linha = contornoU();
    if (aco) {
      const curva = new THREE.CatmullRomCurve3(linha.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
      const g = new THREE.TubeGeometry(curva, ultra ? 900 : 500, 1.5, ultra ? 28 : 18, false);
      geos.push(g);
      // pontas fechadas (calotas)
      [0, 1].forEach((k) => { const s = new THREE.SphereGeometry(1.5, 24, 16); s.translate(k ? HX : -HX, 0, ZB); geos.push(s); });
    } else {
      // barra chata: contorno 2D do U com espessura, extrudado com bisel (bordas arredondadas)
      const W = 3.5;   // meia-largura da barra no plano
      const sh = new THREE.Shape();
      const out = []; const inn = [];
      const n = linha.length;
      for (let i = 0; i < n; i++) {
        const a = linha[Math.max(0, i - 1)]; const b = linha[Math.min(n - 1, i + 1)];
        let tx = b[0] - a[0]; let tz = b[1] - a[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
        const nx = -tz; const nz = tx;   // normal à esquerda do sentido (para fora do U)
        out.push([linha[i][0] + nx * W, linha[i][1] + nz * W]); inn.push([linha[i][0] - nx * W, linha[i][1] - nz * W]);
      }
      // contorno fechado: lado de fora, ponta arredondada, lado de dentro (de volta), ponta
      const ptsS = [];
      out.forEach((p) => ptsS.push(p));
      for (let k = 1; k < 12; k++) { const a = (k / 12) * Math.PI; ptsS.push([HX + W * Math.cos(a), ZB - W * Math.sin(a)]); }
      inn.slice().reverse().forEach((p) => ptsS.push(p));
      for (let k = 1; k < 12; k++) { const a = (k / 12) * Math.PI; ptsS.push([-HX + W * Math.cos(a), ZB - W * Math.sin(a)]); }
      sh.moveTo(ptsS[0][0], -ptsS[0][1]);
      ptsS.slice(1).forEach((p) => sh.lineTo(p[0], -p[1]));
      const g = new THREE.ExtrudeGeometry(sh, { depth: 2.2, bevelEnabled: true, bevelThickness: 0.7, bevelSize: 0.7, bevelSegments: ultra ? 6 : 4, curveSegments: 8, steps: 1 });
      g.translate(0, 0, -1.1); g.rotateX(-Math.PI / 2);   // shape (x, −z) → plano XZ, espessura em y
      geos.push(g);
    }
    // pinos: cone com ponta arredondada, para fora (barra de cima: +z; lados: ±x), levemente para cima
    const PINOS = [];
    [-30, 0, 30].forEach((x) => PINOS.push({ p: [x, ZT], d: [0, 1] }));
    [26, -6, -38].forEach((z) => { PINOS.push({ p: [-HX, z], d: [-1, 0] }); PINOS.push({ p: [HX, z], d: [1, 0] }); });
    const base = aco ? 1.5 : 3.5;
    PINOS.forEach((pn) => {
      const prof = [];
      const L = 4.5; const r0 = aco ? 0.75 : 1.05; const r1 = 0.32;
      prof.push(new THREE.Vector2(0.001, -1));
      prof.push(new THREE.Vector2(r0 * 1.25, -1)); prof.push(new THREE.Vector2(r0, 0.2));
      for (let i = 0; i <= 8; i++) { const t = i / 8; prof.push(new THREE.Vector2(r0 + (r1 - r0) * t, 0.2 + (L - 0.5) * t)); }
      for (let i = 1; i <= 6; i++) { const a = (i / 6) * (Math.PI / 2); prof.push(new THREE.Vector2(r1 * Math.cos(a) + 0.001, L - 0.3 + r1 * Math.sin(a))); }
      const g = new THREE.LatheGeometry(prof, ultra ? 32 : 20);
      // eixo do pino: para fora no plano, inclinado 12° para cima
      const dir = new THREE.Vector3(pn.d[0], Math.tan(0.21), pn.d[1]).normalize();
      const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      g.applyQuaternion(q);
      g.translate(pn.p[0] + pn.d[0] * (base - 0.6), 0, pn.p[1] + pn.d[1] * (base - 0.6));
      geos.push(g);
      pn.ponta = [pn.p[0] + pn.d[0] * (base + 4.0), 4.0 * Math.sin(0.21), pn.p[1] + pn.d[1] * (base + 4.0)];
    });
    // curvatura: y −= K·x² (normais: n' = J⁻ᵀ n)
    geos.forEach((g) => {
      const P = g.attributes.position; const Nn = g.attributes.normal;
      for (let i = 0; i < P.count; i++) {
        const x = P.getX(i);
        P.setY(i, P.getY(i) - K * x * x);
        const nx = Nn.getX(i) + 2 * K * x * Nn.getY(i); const ny = Nn.getY(i); const nz = Nn.getZ(i);
        const l = Math.hypot(nx, ny, nz) || 1; Nn.setXYZ(i, nx / l, ny / l, nz / l);
      }
      P.needsUpdate = true; Nn.needsUpdate = true;
      if (aco && g.index && g.attributes.uv) g.computeTangents();
      g.computeBoundingSphere();
    });
    const malhas = geos.map((g, i) => { const m = new THREE.Mesh(g, mat); m.castShadow = true; m.receiveShadow = true; m.name = i === 0 ? 'arco' : 'pino'; corpo.add(m); return m; });
    const partes = { arco: malhas[0], pinos: malhas.slice(aco ? 3 : 1) };
    const yEm = (x) => -K * x * x;

    // borda do lençol → linha dos pinos (xb, zb: ponto da borda em repouso, a partir do centro do
    // lençol; S: lado do lençol). A borda de baixo (abertura do U) fica solta: null.
    const MARGEM = base + 2.2;
    function borda(xb, zb, S = 127) {
      const h = S / 2; const ex = HX + MARGEM; const ez = ZT + MARGEM;
      const ux = xb / h; const uz = zb / h;   // −1..1
      if (uz < -0.97 && Math.abs(ux) < 0.97) return null;
      let x; let z;
      if (Math.abs(ux) >= Math.abs(uz) || uz < 0) { x = Math.sign(ux) * ex; z = ZB + 6 + (uz + 1) / 2 * (ez - (ZB + 6)); }
      else { z = ez; x = ux * ex; }
      return [x, yEm(x) + 1.2, z];
    }
    // onde a borda do lençol prende: o ponto da linha de borda() em cada pino (para lencol.prender)
    const pinosDaBorda = PINOS.map((pn) => {
      const ex = HX + MARGEM; const ez = ZT + MARGEM;
      if (pn.d[1] === 1) return [pn.p[0], yEm(pn.p[0]) + 1.2, ez];
      const x = pn.d[0] * ex; return [x, yEm(x) + 1.2, pn.p[1]];
    });

    const estado = { giro: 0, velGiro: 0, descida: 0, inclinar: 0 };
    const POSES = { sozinho: { descida: 0, inclinar: 0.35, velGiro: 0.25 }, prendendo: { descida: 0, inclinar: 0, velGiro: 0 } };
    let tweens = [];
    function pose(p, o = {}) {
      const st = typeof p === 'string' ? POSES[p] : p;
      if (!st) throw new Error(`[acervo] arco-young: pose "${p}" não existe`);
      tweens = [];
      if (st.velGiro !== undefined) estado.velGiro = st.velGiro;
      if (!st.velGiro) estado.giro = o.instantaneo ? 0 : estado.giro;
      if (o.instantaneo) { Object.assign(estado, st); aplicar(); return 0; }
      const dur = o.duracao || 1.2;
      ['descida', 'inclinar'].forEach((k) => { if (st[k] !== undefined) tweens.push({ k, de: estado[k], para: st[k], t: 0, dur }); });
      if (!st.velGiro) tweens.push({ k: 'giro', de: estado.giro, para: Math.round(estado.giro / (2 * Math.PI)) * 2 * Math.PI, t: 0, dur });
      return dur;
    }
    function atualizar(dt) {
      tweens = tweens.filter((w) => { w.t += dt; const p = Math.min(1, w.t / w.dur); estado[w.k] = w.de + (w.para - w.de) * N.ease(p); return p < 1; });
      if (!tweens.some((w) => w.k === 'giro')) estado.giro += dt * estado.velGiro;
      aplicar();
    }
    function aplicar() { corpo.position.y = estado.descida; corpo.rotation.set(estado.inclinar, estado.giro, 0, 'YXZ'); }
    aplicar();
    const ancoras = {};
    [['pino', PINOS[0].ponta], ['barra', [0, 3, ZT]], ['perna', [HX, yEm(HX) + 3, -10]], ['abertura', [0, 0, ZB]]].forEach(([k, p]) => { const o = new THREE.Object3D(); o.position.set(p[0], p[1] - (k === 'pino' ? K * p[0] * p[0] : 0), p[2]); corpo.add(o); ancoras[k] = o; });
    let tri = 0; geos.forEach((g) => { tri += (g.index ? g.index.count : g.attributes.position.count) / 3; });
    return {
      grupo, corpo, partes, materiais: { arco: mat }, ancoras, poses: POSES, estado, pose, atualizar, aplicar, borda, pinos: PINOS, pinosDaBorda, medidas: MEDIDAS,
      dispose: () => { geos.forEach((g) => g.dispose()); mat.dispose(); },
      info: { triangulos: tri, ms: Math.round(performance.now() - t0), material: aco ? 'metal' : 'plastico' },
      ocupado: () => Math.max(0, ...tweens.map((w) => w.dur - w.t)),
    };
  }

  A.objetos['arco-young'] = { id: 'arco-young', nome: 'Arco de Young (porta-lençol em U)', medidas: MEDIDAS, criar };
})(typeof window !== 'undefined' ? window : globalThis);
