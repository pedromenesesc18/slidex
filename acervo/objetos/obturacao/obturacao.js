/* Slidex · acervo 3D · obturacao — o material obturador PREENCHENDO o canal (guta-percha com uma
   camada fina de cimento; ou o líquido irrigador), de apical para cervical.

   Script clássico (abre do disco, sem rede). Carregue, nesta ordem: acervo/nucleo/nucleo.js →
   acervo/materiais/materiais.js (guta-percha da biblioteca) → acervo/materiais/instrumentos.js
   (cimento, líquido) → o dente (acervo/objetos/dente/dente.js → acervo/objetos/dente-36/dente-36.js)
   → este arquivo.

     const ob = SlidexAcervo.objetos.obturacao.criar(THREE, { qualidade: 'ultra', dente });   // dente: a instância (ou nada: dente-36)
     dente.modelo.add(ob.grupo);
     ob.seguir(dente.canais.MV, { recuo: 1 });   // a forma vem do canal do próprio dente
     ob.preencher(0); ob.pose({ preenchimento: 1 }, { duracao: 4 });   // apical → cervical
     // canal PREPARADO (gerador de dente, preparar('preparo-corte')): criar(THREE, { dente, campoCanal: dente.canalPreparado.espaco })
     onFrame((t, now, dt) => ob.atualizar(dt));

   FORMA: nada de cilindro desenhado. Em cada seção do canal (perpendicular ao TRILHO do núcleo, o
   mesmo caminho de cone, lima e agulha no mesmo canal, a cada `ds` mm), raios em `volta` direções
   saem da linha central até a parede da polpa (campo do dente: out[3] = 0, bisseção). A obturação é
   essa seção recuada de `folga` (fica DENTRO do canal), em duas camadas: cimento (externa, espessura
   `cimento`) e guta-percha (núcleo). Do comprimento de trabalho (ct = canal − recuo) até `topo`
   (mm abaixo da entrada); a ponta apical fecha em calota dentro da última seção.
   preencher(t): o nível sobe do ct (t = 0, vazio) ao topo (t = 1); a frente é uma tampa plana.
   Corte: cortar(plano) tira o lado +n (o lado que o dente tira no corte longitudinal) por descarte
   no shader e põe a face cortada como uma fita plana por camada, feita das cordas exatas de cada
   seção no plano (núcleo de guta, borda de cimento); com corte 'auto' (padrão) acompanha o corte do
   dente em que está pendurada.

   Coordenadas: as do canal (dente.modelo). Sem seguir() explícito, a obturação já nasce no canal MV
   do dente-36 (opção canal), centralizada e girando (vitrine: o "molde" do canal). */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  const ID = 'obturacao';
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);

  const QUALIDADES = {
    ultra: { volta: 96, ds: 0.03 },
    padrao: { volta: 56, ds: 0.06 },
    rascunho: { volta: 28, ds: 0.15 },
  };
  const MEDIDAS = {
    unidade: 'mm',
    secao: { valor: 'a seção do canal do próprio dente (raios até a parede da polpa)', origem: 'modelo: campo do dente-36 (polpa), não número de tabela' },
    folga: { valor: 0.01, origem: 'forma desenhada (a obturação fica 0,01 mm dentro da parede, para não tocar a malha do dente)' },
    cimento: { valor: 0.03, origem: 'forma desenhada (espessura visual da camada de cimento; não é dado de aula)' },
    recuo: { valor: 1, origem: 'escolha de desenho: ct = canal − 1 mm, o mesmo da lima e dos cones (o autor define o CT)' },
    topo: { valor: 0.6, origem: 'escolha de desenho: o nível final fica 0,6 mm abaixo da entrada (o funil da entrada que o trilho não segue)' },
  };

  function criar(THREE, opts = {}) {
    const N = A.nucleo;
    if (!N || !N.trilho) throw new Error('[acervo] obturacao: carregue acervo/nucleo/nucleo.js antes.');
    const F = A.familias && A.familias.instrumentos;
    const MI = F ? F.materiais : {};
    const P = { conteudo: 'guta', cimento: MEDIDAS.cimento.valor, folga: MEDIDAS.folga.valor, canal: 'MV', recuo: MEDIDAS.recuo.valor, topo: MEDIDAS.topo.valor, corte: 'auto', ...opts };
    const q = QUALIDADES[P.qualidade] || QUALIDADES.padrao;
    const K = q.volta;
    const liquido = P.conteudo === 'irrigante';

    // ------------------------------------------------ o dente (campo da polpa)
    const fonteDente = () => P.dente || A.objetos['dente-36'] || null;
    const outCampo = new Float64Array(8);
    // o espaço do canal: a polpa do campo do dente (canal natural) ou, com opts.campoCanal (x, y, z) →
    // distância assinada, outro canal — o PREPARADO: campoCanal = dente.canalPreparado.espaco
    function polpa(x, y, z) { if (P.campoCanal) return P.campoCanal(x, y, z); const d = fonteDente(); d.campo(x, y, z, outCampo); return outCampo[3]; }

    // ------------------------------------------------ materiais
    const BIB = A.materiais || {};
    const materiais = liquido
      ? { liquido: MI.liquidoIrrigante ? MI.liquidoIrrigante(THREE, { intensidade: 0.95, listras: 0.6, velocidade: -3 }) : new THREE.MeshBasicMaterial({ color: '#bfe6ff', transparent: true, opacity: 0.3 }) }
      : {
        guta: (() => { const m = BIB.gutaPercha ? BIB.gutaPercha(THREE) : new THREE.MeshPhysicalMaterial({ roughness: 0.5, clearcoat: 0.15, sheen: 0.4, sheenColor: new THREE.Color('#ffb48a') }); m.color.set(P.corGuta || (F && F.corGutaReferencia) || '#e2683a'); return m; })(),
        cimento: MI.cimentoEndodontico ? MI.cimentoEndodontico(THREE) : new THREE.MeshPhysicalMaterial({ color: '#ece2cc', roughness: 0.58 }),
      };
    // CORTE: no shader, cada material descarta o que está do lado +n do plano (além de eps da camada);
    // a face cortada é uma FITA plana por camada (gutaCorte, cimentoCorte), feita das cordas exatas da
    // seção no plano, a eps − 0,0005 mm (à frente da tampa do dente, que está a +0,002): borda limpa.
    const uCorte = {};
    Object.entries(materiais).forEach(([k, m]) => {
      const u = { uObCorte: { value: 0 }, uObO: { value: new THREE.Vector3() }, uObN: { value: new THREE.Vector3(0, 0, 1) }, uObEps: { value: 0.006 } };
      uCorte[k] = u;
      const antes = m.onBeforeCompile; const chaveAntes = m.customProgramCacheKey ? m.customProgramCacheKey.call(m) : '';
      const injetar = (shader) => {
        Object.assign(shader.uniforms, u);
        shader.vertexShader = shader.vertexShader.replace('void main() {', 'varying vec3 vObPos;\nvoid main() {\n  vObPos = position;');
        shader.fragmentShader = shader.fragmentShader.replace('void main() {', 'varying vec3 vObPos;\nuniform float uObCorte, uObEps;\nuniform vec3 uObO, uObN;\nvoid main() {\n  if (uObCorte > 0.5 && dot(vObPos - uObO, uObN) > uObEps) discard;');
      };
      if (m.isShaderMaterial) {
        Object.assign(m.uniforms, u);
        m.vertexShader = m.vertexShader.replace('void main() {', 'varying vec3 vObPos;\nvoid main() {\n  vObPos = position;');
        m.fragmentShader = m.fragmentShader.replace('void main() {', 'varying vec3 vObPos;\nuniform float uObCorte, uObEps;\nuniform vec3 uObO, uObN;\nvoid main() {\n  if (uObCorte > 0.5 && dot(vObPos - uObO, uObN) > uObEps) discard;');
      } else {
        m.onBeforeCompile = function (shader, r) { if (antes) antes.call(this, shader, r); injetar(shader); };
        m.customProgramCacheKey = () => `${chaveAntes}|obturacao-corte`;
      }
    });

    // ------------------------------------------------ hierarquia
    const grupo = new THREE.Group(); grupo.name = ID;
    const pivo = new THREE.Group(); grupo.add(pivo);
    const modelo = new THREE.Group(); modelo.name = `${ID}-modelo`; pivo.add(modelo);
    const partes = {};
    const ancoras = {};
    ['apice', 'meio', 'frente', 'topo'].forEach((k) => { const a = new THREE.Object3D(); a.name = `ancora-${k}`; modelo.add(a); ancoras[k] = a; });

    // ------------------------------------------------ construção (seções do canal)
    // camadas: [{ nome, material, recuo (mm da parede), eps (face cortada à frente do plano) }]
    const CAMADAS = liquido
      ? [{ nome: 'liquido', material: materiais.liquido, recuo: P.folga, eps: 0.006 }]
      : [{ nome: 'cimento', material: materiais.cimento, recuo: P.folga, eps: 0.006 }, { nome: 'guta', material: materiais.guta, recuo: P.folga + P.cimento, eps: 0.009 }];
    let C = null;   // dados da construção atual
    let msConstrucao = 0;
    function construir(curva, o = {}) {
      const tc = (typeof performance !== 'undefined' ? performance : Date).now();
      const tr = N.trilho(curva, { retoAte: o.retoAte ?? 0.6 });
      const ct = clamp(o.ct ?? tr.comprimento - (o.recuo ?? P.recuo), 0.5, tr.comprimento);
      const sTopo = clamp(o.topo ?? P.topo, 0, ct - 0.3);
      // anéis em s (densos perto do ápice, onde a calota fecha)
      const ss = []; for (let s = sTopo; s < ct - 0.25; s += q.ds) ss.push(s);
      for (let s = Math.max(sTopo, ct - 0.25); s < ct - 1e-6; s += q.ds / 3) ss.push(s);
      ss.push(ct);
      const nS = ss.length;
      const R = new Float64Array(nS * K);           // raio até a parede (bisseção)
      const FR = []; const fr = { p: [0, 0, 0], t: [0, 0, 0], n1: [0, 0, 0], n2: [0, 0, 0] };
      const cs = []; const sn = []; for (let j = 0; j < K; j++) { cs.push(Math.cos((2 * Math.PI * j) / K)); sn.push(Math.sin((2 * Math.PI * j) / K)); }
      for (let i = 0; i < nS; i++) {
        tr.em(ss[i], fr); FR.push({ p: fr.p.slice(), t: fr.t.slice(), n1: fr.n1.slice(), n2: fr.n2.slice() });
        const c = fr.p; const centroFora = polpa(c[0], c[1], c[2]) > 0;
        for (let j = 0; j < K; j++) {
          const d = [0, 1, 2].map((k) => cs[j] * fr.n1[k] + sn[j] * fr.n2[k]);
          const f = (r) => polpa(c[0] + d[0] * r, c[1] + d[1] * r, c[2] + d[2] * r);
          if (centroFora) { R[i * K + j] = 0; continue; }
          // marcha a partir do raio da seção anterior (perto da parede), depois bisseção
          let a = 0; let b = 0; const passo = 0.01;
          let r0 = i ? Math.max(0, R[(i - 1) * K + j] * 0.8) : 0;
          if (f(r0) > 0) r0 = 0;
          a = r0; b = r0 + passo;
          while (b < 3 && f(b) < 0) { a = b; b += passo; }
          for (let it = 0; it < 12; it++) { const m = (a + b) / 2; if (f(m) < 0) a = m; else b = m; }
          R[i * K + j] = a;
        }
      }
      // suavização leve na volta, só para dentro (min com o original: nunca sai do canal)
      for (let i = 0; i < nS; i++) {
        const lin = R.slice(i * K, (i + 1) * K);
        for (let j = 0; j < K; j++) { const m = (lin[(j + K - 1) % K] + 2 * lin[j] + lin[(j + 1) % K]) / 4; R[i * K + j] = Math.min(lin[j], m); }
      }
      // calota apical: nos últimos h mm o raio encolhe em quarto de elipse até 0 no ct
      const rMedFim = (() => { let s = 0; const i = Math.max(0, nS - 1 - Math.ceil(0.25 / (q.ds / 3))); for (let j = 0; j < K; j++) s += R[i * K + j]; return s / K; })();
      const h = clamp(rMedFim, 0.06, 0.2);
      const fatorCalota = (s) => (s <= ct - h ? 1 : Math.sqrt(Math.max(0, 1 - ((s - (ct - h)) / h) ** 2)));
      C = { tr, ct, sTopo, ss, nS, R, FR, cs, sn, fatorCalota, curva };
      // geometria de cada camada: posições base, normais base, índices, tampa da frente
      CAMADAS.forEach((cam) => {
        if (partes[cam.nome]) { modelo.remove(partes[cam.nome]); partes[cam.nome].geometry.dispose(); modelo.remove(partes[`${cam.nome}Frente`]); partes[`${cam.nome}Frente`].geometry.dispose(); }
        const nV = nS * K;
        const B = new Float32Array(nV * 3); const reta = new Float32Array(nV * 3);
        for (let i = 0; i < nS; i++) {
          const F0 = FR[i]; const fc = fatorCalota(ss[i]);
          for (let j = 0; j < K; j++) {
            const r = Math.max(0, R[i * K + j] - cam.recuo) * fc;
            const k = i * K + j;
            for (let c = 0; c < 3; c++) B[3 * k + c] = F0.p[c] + r * (cs[j] * F0.n1[c] + sn[j] * F0.n2[c]);
            reta[3 * k] = 0.001; reta[3 * k + 1] = ss[i]; reta[3 * k + 2] = 0;
          }
        }
        const idx = [];
        for (let i = 0; i < nS - 1; i++) for (let j = 0; j < K; j++) {
          const a = i * K + j; const b = i * K + ((j + 1) % K); const c = a + K; const d = b + K;
          idx.push(a, b, c, b, d, c);
        }
        const g = new THREE.BufferGeometry();
        g.setAttribute('position', new THREE.BufferAttribute(B.slice(), 3));
        g.setAttribute('aReta', new THREE.BufferAttribute(reta, 3));
        g.setIndex(idx);
        g.computeVertexNormals();
        // orientação: a normal tem de apontar para fora da linha central
        { const Nn = g.attributes.normal.array; let pro = 0; for (let i = 1; i < nS - 1; i += 7) for (let j = 0; j < K; j += 5) { const k = i * K + j; const F0 = FR[i]; let dot = 0; for (let c = 0; c < 3; c++) dot += Nn[3 * k + c] * (B[3 * k + c] - F0.p[c]); pro += dot > 0 ? 1 : -1; }
          if (pro < 0) { const I = g.index.array; for (let t = 0; t < I.length; t += 3) { const x = I[t + 1]; I[t + 1] = I[t + 2]; I[t + 2] = x; } g.computeVertexNormals(); } }
        g.userData.reta = reta;
        const m = new THREE.Mesh(g, cam.material); m.name = cam.nome; m.castShadow = !liquido; m.receiveShadow = true; m.frustumCulled = false;
        if (liquido) { m.renderOrder = 9; m.userData.semAO = true; }
        modelo.add(m); partes[cam.nome] = m;
        cam.B = B; cam.N = g.attributes.normal.array.slice();
        // tampa da frente (leque: centro + anel)
        const gf = new THREE.BufferGeometry();
        gf.setAttribute('position', new THREE.BufferAttribute(new Float32Array((K + 1) * 3), 3));
        gf.setAttribute('normal', new THREE.BufferAttribute(new Float32Array((K + 1) * 3), 3));
        gf.setAttribute('aReta', new THREE.BufferAttribute(new Float32Array((K + 1) * 3), 3));
        const fi = []; for (let j = 0; j < K; j++) fi.push(0, 1 + j, 1 + ((j + 1) % K));
        gf.setIndex(fi);
        const mf = new THREE.Mesh(gf, cam.material); mf.name = `${cam.nome}Frente`; mf.frustumCulled = false; mf.receiveShadow = true;
        if (liquido) { mf.renderOrder = 9; mf.userData.semAO = true; }
        modelo.add(mf); partes[`${cam.nome}Frente`] = mf;
        // fita da face cortada (preenchida em aplicarGeometria quando há corte)
        if (partes[`${cam.nome}Corte`]) { modelo.remove(partes[`${cam.nome}Corte`]); partes[`${cam.nome}Corte`].geometry.dispose(); }
        const mc = new THREE.Mesh(new THREE.BufferGeometry(), cam.material); mc.name = `${cam.nome}Corte`; mc.frustumCulled = false; mc.visible = false; mc.receiveShadow = true;
        if (liquido) { mc.renderOrder = 9; mc.userData.semAO = true; }
        modelo.add(mc); partes[`${cam.nome}Corte`] = mc;
      });
      chave = '';
      // âncoras: ápice (ct), meio, topo
      ancoras.apice.position.set(...FR[nS - 1].p); ancoras.meio.position.set(...tr.em((ct + sTopo) / 2).p); ancoras.topo.position.set(...FR[0].p);
      msConstrucao = Math.round((typeof performance !== 'undefined' ? performance : Date).now() - tc);
      return C;
    }

    // ------------------------------------------------ estado e aplicação (nível + corte)
    const estado = { preenchimento: 1, giro: 0, velGiro: 0 };
    let corte = null;          // { o, n } explícito
    let corteAuto = null;      // plano achado no dente (corte 'auto')
    let chave = '';
    let solto = true;          // sem seguir() explícito: centralizado e girando
    function nivelS() { return C.ct - clamp(estado.preenchimento, 0, 1) * (C.ct - C.sTopo); }
    function aplicarGeometria() {
      const pl = corte || corteAuto;
      const ch = `${estado.preenchimento.toFixed(5)}|${pl ? pl.n.map((v) => v.toFixed(4)).join(',') + pl.o.map((v) => v.toFixed(4)).join(',') : '-'}`;
      if (ch === chave) return;
      chave = ch;
      const sN = nivelS(); const vazio = estado.preenchimento <= 1e-4;
      // anel da frente: interpolação entre os anéis vizinhos de sN
      let kf = 0; while (kf < C.nS - 2 && C.ss[kf + 1] <= sN) kf++;
      const ff = clamp((sN - C.ss[kf]) / Math.max(1e-9, C.ss[kf + 1] - C.ss[kf]), 0, 1);
      const frente = C.tr.em(sN);
      ancoras.frente.position.set(...frente.p);
      CAMADAS.forEach((cam) => {
        const m = partes[cam.nome]; const mf = partes[`${cam.nome}Frente`];
        m.visible = !vazio; mf.visible = !vazio && sN > C.sTopo - 1e-6 && estado.preenchimento < 0.9999 + 1;   // a tampa fica (é o topo no fim)
        if (vazio) { if (partes[`${cam.nome}Corte`]) partes[`${cam.nome}Corte`].visible = false; return; }
        const Pp = m.geometry.attributes.position.array; const Nn = m.geometry.attributes.normal.array;
        const B = cam.B; const N0 = cam.N;
        for (let i = 0; i < C.nS; i++) {
          const acima = C.ss[i] < sN;
          for (let j = 0; j < K; j++) {
            const k = 3 * (i * K + j);
            if (acima) {
              const a = 3 * (kf * K + j); const b = a + 3 * K;
              for (let c = 0; c < 3; c++) { Pp[k + c] = B[a + c] + (B[b + c] - B[a + c]) * ff; Nn[k + c] = N0[a + c] + (N0[b + c] - N0[a + c]) * ff; }
            } else for (let c = 0; c < 3; c++) { Pp[k + c] = B[k + c]; Nn[k + c] = N0[k + c]; }
          }
        }
        // tampa da frente: centro (na linha central) + anel interpolado; normal para o topo (−T)
        const Pf = mf.geometry.attributes.position.array; const Nf = mf.geometry.attributes.normal.array; const Rf = mf.geometry.attributes.aReta.array;
        for (let c = 0; c < 3; c++) Pf[c] = frente.p[c];
        for (let j = 0; j < K; j++) { const a = 3 * (kf * K + j); const b = a + 3 * K; for (let c = 0; c < 3; c++) Pf[3 * (1 + j) + c] = B[a + c] + (B[b + c] - B[a + c]) * ff; }
        for (let v = 0; v <= K; v++) { for (let c = 0; c < 3; c++) Nf[3 * v + c] = -frente.t[c]; Rf[3 * v] = 0.001; Rf[3 * v + 1] = sN; }
        // corte: uniforms do descarte + fita da face cortada (cordas da seção no plano d = eps − 0,0005)
        const u = uCorte[cam.material === materiais.guta ? 'guta' : cam.material === materiais.cimento ? 'cimento' : 'liquido'];
        const fita = partes[`${cam.nome}Corte`];
        if (u) { u.uObCorte.value = pl ? 1 : 0; u.uObEps.value = cam.eps; if (pl) { u.uObO.value.set(...pl.o); u.uObN.value.set(...pl.n); } }
        if (fita) fita.visible = false;
        if (pl && fita) {
          const e = cam.eps - 0.0005;
          const dPl = (x, y, z) => (x - pl.o[0]) * pl.n[0] + (y - pl.o[1]) * pl.n[1] + (z - pl.o[2]) * pl.n[2];
          // corda do anel i: os dois cruzamentos de d = e mais afastados entre si (ou nada)
          const cordas = [];
          for (let i = 0; i < C.nS; i++) {
            const cr = [];
            for (let j = 0; j < K; j++) {
              const va = 3 * (i * K + j); const vb = 3 * (i * K + ((j + 1) % K));
              const da = dPl(Pp[va], Pp[va + 1], Pp[va + 2]) - e; const db = dPl(Pp[vb], Pp[vb + 1], Pp[vb + 2]) - e;
              if ((da > 0) !== (db > 0)) { const t = da / (da - db); cr.push([0, 1, 2].map((k) => Pp[va + k] + (Pp[vb + k] - Pp[va + k]) * t)); }
            }
            if (cr.length < 2) { cordas.push(null); continue; }
            let best = [cr[0], cr[1]]; let dm = -1;
            for (let x = 0; x < cr.length; x++) for (let y = x + 1; y < cr.length; y++) { const d = (cr[x][0] - cr[y][0]) ** 2 + (cr[x][1] - cr[y][1]) ** 2 + (cr[x][2] - cr[y][2]) ** 2; if (d > dm) { dm = d; best = [cr[x], cr[y]]; } }
            // orientação estável: a ponta "a" é a de menor projeção em T × n
            const R = C.FR[i]; const w = [R.t[1] * pl.n[2] - R.t[2] * pl.n[1], R.t[2] * pl.n[0] - R.t[0] * pl.n[2], R.t[0] * pl.n[1] - R.t[1] * pl.n[0]];
            const pr = (q) => q[0] * w[0] + q[1] * w[1] + q[2] * w[2];
            cordas.push(pr(best[0]) <= pr(best[1]) ? best : [best[1], best[0]]);
          }
          const pos = []; const nor = [];
          const tri = (a, b, c) => {
            const ux = b[0] - a[0]; const uy = b[1] - a[1]; const uz = b[2] - a[2]; const vx = c[0] - a[0]; const vy = c[1] - a[1]; const vz = c[2] - a[2];
            const nx = uy * vz - uz * vy; const ny = uz * vx - ux * vz; const nz = ux * vy - uy * vx;
            const ar = Math.hypot(nx, ny, nz); if (ar < 1e-12) return;
            const pts = nx * pl.n[0] + ny * pl.n[1] + nz * pl.n[2] >= 0 ? [a, b, c] : [a, c, b];
            pts.forEach((q) => { pos.push(...q); nor.push(...pl.n); });
          };
          for (let i = 0; i < C.nS - 1; i++) {
            const A0 = cordas[i]; const A1 = cordas[i + 1];
            if (A0 && A1) { tri(A0[0], A1[0], A1[1]); tri(A0[0], A1[1], A0[1]); }
          }
          // a tampa da frente também é cortada: corda do leque (centro + anel) fecha a fita no topo
          const g = fita.geometry;
          g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
          g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
          g.setAttribute('aReta', new THREE.Float32BufferAttribute(new Float32Array(pos.length), 3));
          g.computeBoundingSphere();
          fita.visible = !vazio && pos.length > 0;
        }
        // a tampa da frente olha para o topo: inverte o leque se o sentido não bater
        m.geometry.attributes.position.needsUpdate = true; m.geometry.attributes.normal.needsUpdate = true;
        mf.geometry.attributes.position.needsUpdate = true; mf.geometry.attributes.normal.needsUpdate = true; mf.geometry.attributes.aReta.needsUpdate = true;
        m.geometry.computeBoundingSphere(); mf.geometry.computeBoundingSphere();
      });
      // leque da frente orientado para −T (uma vez: o sentido do anel não muda)
      CAMADAS.forEach((cam) => {
        const mf = partes[`${cam.nome}Frente`]; if (mf.userData.orientado || !mf.visible) return;
        const Pf = mf.geometry.attributes.position.array; const I = mf.geometry.index.array;
        const u = [0, 1, 2].map((c) => Pf[3 + c] - Pf[c]); const v = [0, 1, 2].map((c) => Pf[6 + c] - Pf[c]);
        const nx = u[1] * v[2] - u[2] * v[1]; const ny = u[2] * v[0] - u[0] * v[2]; const nz = u[0] * v[1] - u[1] * v[0];
        if (nx * -frente.t[0] + ny * -frente.t[1] + nz * -frente.t[2] < 0) for (let t = 0; t < I.length; t += 3) { const x = I[t + 1]; I[t + 1] = I[t + 2]; I[t + 2] = x; }
        mf.geometry.index.needsUpdate = true; mf.userData.orientado = true;
      });
    }
    // corte 'auto': procura, no dente em que a obturação está pendurada, a metade cortada visível
    // ('acesso-a', 'longitudinal-a' ou 'preparo-a' — as metades que o dente mostra no corte; 'preparo' é o
    // corte do acesso com canal preparado) e usa o plano dele
    function acharCorteAuto() {
      if (P.corte !== 'auto' || solto) return null;
      let raizDente = null; for (let p = grupo.parent; p; p = p.parent) if (/^dente-/.test(p.name || '')) { raizDente = p; break; }
      if (!raizDente) return null;
      let visivel = false;
      raizDente.traverse((o) => { if ((o.name === 'acesso-a' || o.name === 'longitudinal-a' || o.name === 'preparo-a') && o.visible) visivel = true; });
      if (!visivel) return null;
      const d = fonteDente();
      const pl = d && (d.cortes && d.cortes.longitudinal ? d.cortes.longitudinal.plano : d.planoLongitudinal ? d.planoLongitudinal() : null);
      return pl ? { o: pl.o, n: pl.n } : null;
    }
    let tempo = 0;
    let tweens = [];
    const ease = N.ease;
    function atualizar(dt) {
      tweens = tweens.filter((w) => { w.t += dt; if (w.t < 0) return true; if (w.de === null) w.de = estado[w.k]; const x = Math.min(1, w.t / w.dur); estado[w.k] = w.de + (w.para - w.de) * w.curva(x); return x < 1; });
      estado.giro += dt * estado.velGiro; tempo += dt;
      aplicar();
    }
    function aplicar() {
      garantir();
      if (!C) return;
      corteAuto = acharCorteAuto();
      aplicarGeometria();
      if (materiais.liquido && materiais.liquido.uniforms) materiais.liquido.uniforms.tempo.value = tempo;
      if (solto) pivo.rotation.set(0, estado.giro, 0); else pivo.rotation.set(0, 0, 0);
    }
    const POSES = {
      inteiro: { velGiro: 0.3 },   // não mexe no nível (o ver.html chama "inteiro" depois de seguir com a profundidade)
      vazio: { preenchimento: 0, velGiro: 0 },
      metade: { preenchimento: 0.5, velGiro: 0 },
      cheio: { preenchimento: 1, velGiro: 0 },
    };
    // preenchimento: o nível sobe com velocidade quase constante (o material entra de apical para cervical)
    function pose(p, o = {}) {
      const st = typeof p === 'string' ? POSES[p] : p;
      if (!st) throw new Error(`[acervo] obturacao: pose "${p}" não existe (${Object.keys(POSES).join(', ')})`);
      tweens = [];
      if (st.velGiro !== undefined) estado.velGiro = st.velGiro;
      if (o.instantaneo) { if (st.preenchimento !== undefined) estado.preenchimento = st.preenchimento; if (!estado.velGiro) estado.giro = 0; aplicar(); return 0; }
      const dur = o.duracao || 2.4;
      if (st.preenchimento !== undefined) tweens.push({ k: 'preenchimento', de: null, para: st.preenchimento, t: 0, dur, curva: (x) => 0.2 * ease(x) + 0.8 * x });
      if (!estado.velGiro) tweens.push({ k: 'giro', de: null, para: Math.round(estado.giro / (2 * Math.PI)) * 2 * Math.PI, t: 0, dur: Math.min(dur, 1.2), curva: ease });
      return dur;
    }
    function preencher(t, o = {}) { return pose({ preenchimento: clamp(t, 0, 1) }, { instantaneo: o.duracao === undefined, ...o }); }
    // seguir(curva, { ct, recuo, topo, retoAte, profundidade }) — constrói no canal (coordenadas dele)
    // e deixa de girar/centralizar; profundidade (do ver.html) = preenchimento
    function seguir(curva, o = {}) {
      if (!curva) return null;
      solto = false; pendente = false; modelo.position.set(0, 0, 0); estado.giro = 0; estado.velGiro = 0;
      construir(curva, o);
      if (o.profundidade !== undefined) estado.preenchimento = clamp(o.profundidade, 0, 1);
      aplicar();
      return { comprimento: C.tr.comprimento, ct: C.ct, topo: C.sTopo, recuo: C.tr.comprimento - C.ct };
    }
    function cortar(plano) { corte = plano ? { o: plano.o.slice(), n: plano.n.slice() } : null; chave = ''; aplicar(); return corte; }

    // sem seguir(): nasce no canal pedido do dente (se houver dente carregado), solto e centralizado —
    // construído só na primeira vez que for preciso (seguir() logo depois de criar não paga duas vezes)
    let pendente = true;
    function garantir() {
      if (C || !pendente) return;
      pendente = false;
      const d = fonteDente();
      const canais = d ? (typeof d.canais === 'function' ? d.canais() : d.canais) : null;
      if (canais && canais[P.canal]) {
        construir(canais[P.canal]);
        const b = new THREE.Box3(); C.FR.forEach((f) => b.expandByPoint(new THREE.Vector3(...f.p)));
        const c = b.getCenter(new THREE.Vector3()); modelo.position.copy(c).multiplyScalar(-1);
      }
    }
    function enquadramento(p) {
      garantir();
      if (!C) return { alvo: [0, 0, 0], raio: 8 };
      const b = new THREE.Box3(); C.FR.forEach((f) => b.expandByPoint(new THREE.Vector3(...f.p)));
      const c = b.getCenter(new THREE.Vector3()).add(modelo.position); const r = b.getSize(new THREE.Vector3()).length() / 2 + 0.6;
      return { alvo: c.toArray(), raio: p === 'metade' ? r * 0.8 : r };
    }
    function dispose() { grupo.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); Object.values(materiais).forEach((m) => m.dispose()); }
    return {
      grupo, pivo, modelo, partes, materiais, ancoras, poses: POSES, estado, pose, atualizar, aplicar, enquadramento, dispose,
      medidas: { ...MEDIDAS, cimento: { ...MEDIDAS.cimento, valor: P.cimento }, folga: { ...MEDIDAS.folga, valor: P.folga }, conteudo: { valor: P.conteudo, origem: P.conteudo === 'guta' ? 'guta-percha (núcleo) + cimento (camada)' : 'líquido irrigador (fantasma)' } },
      get info() { let tri = 0; grupo.traverse((m) => { if (m.isMesh && m.geometry.index) tri += m.geometry.index.count / 3; }); return { triangulos: tri, ms: msConstrucao, secoes: C ? C.nS : 0, volta: K }; },
      ocupado: () => Math.max(0, ...tweens.map((w) => w.dur - w.t)),
      preencher, seguir, cortar, camadas: CAMADAS,
      get construcao() { return C; },
      get nivel() { return C ? nivelS() : null; },
      // raio da parede (sem recuo) na seção s, direção j (para a conferência de vazios)
      raioParede(s, ang) {
        if (!C) return 0; let i = 0; while (i < C.nS - 2 && C.ss[i + 1] <= s) i++;
        const f = clamp((s - C.ss[i]) / Math.max(1e-9, C.ss[i + 1] - C.ss[i]), 0, 1);
        const u = ((ang / (2 * Math.PI)) % 1 + 1) % 1 * K; const j0 = Math.floor(u) % K; const j1 = (j0 + 1) % K; const g = u - Math.floor(u);
        const r = (ii) => C.R[ii * K + j0] * (1 - g) + C.R[ii * K + j1] * g;
        return (r(i) * (1 - f) + r(i + 1) * f) * C.fatorCalota(s);
      },
    };
  }

  A.objetos[ID] = { id: ID, nome: 'Obturação do canal (guta-percha e cimento) preenchendo o canal', medidas: MEDIDAS, criar };
})(typeof window !== 'undefined' ? window : globalThis);
