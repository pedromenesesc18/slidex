/* Slidex · acervo 3D · lima-niti — lima endodôntica de NiTi (rotatória ou reciprocante).

   Script clássico (abre do disco, sem rede). Precisa de acervo/materiais/instrumentos.js antes
   (materiais e geometria de torno da família); usa acervo/nucleo/nucleo.js se estiver carregado.

     const lima = SlidexAcervo.objetos['lima-niti'].criar(THREE, { qualidade: 'ultra', tamanho: 25, conicidade: 0.06 });
     scene.add(lima.grupo);
     lima.pose('curvada-girando');   // inteira, ponta, girando, reciprocando, curvada, curvada-girando, fraturada, fragmento
     onFrame((t, now, dt) => lima.atualizar(dt));

   API comum do acervo: { grupo, partes, poses, materiais, pose(), atualizar(dt), dispose(), info,
   medidas, ancoras, estado, enquadramento(pose) → { alvo: [x,y,z], raio } (para a câmera do deck) }.

   Coordenadas do modelo (antes de centralizar): mm, eixo da lima = +y, PONTA em y = 0 (extremo),
   D0 em y = comprimento da ponta (~0,2 mm), parte ativa até D16, cabo a partir de y = comprimento
   (21/25/31 mm, da ponta ao cabo). O grupo é centralizado no meio da peça.

   FORMA (o que é medida de norma e o que é forma desenhada: ficha.md):
   - parte ativa: varredura helicoidal de uma SEÇÃO TRANSVERSAL (triangular convexa, em S, quadrada)
     com raio externo = D(y)/2, D(y) = D0 + conicidade·(y − y0) (ISO 3630-1: D0 = tamanho/100,
     conicidade .02 a .08), limitada por diâmetro máximo; HÉLICE de passo variável (passo menor
     na ponta, maior perto da haste). Arestas de corte = cantos da seção (normais duras).
   - ponta inativa: ogiva que nasce da seção (as arestas somem antes da ponta), ~75°.
   - saída da retífica (run-out) para a haste lisa, cabo com anel de cor ISO, cursor de silicone.
   - curvar: o eixo segue um arco (raio e ângulo do canal) na região apical; girando dentro da
     curva, a seção gira no próprio eixo (o que a fadiga cíclica faz com a lima).
   - seguir(curva, { profundidade }): a parte ativa e a haste seguem uma LINHA CENTRAL 3D qualquer
     (ex.: dente.canais.MV do dente-36), com a hélice girando em volta do eixo curvo; acima da
     entrada a lima continua reta na tangente da entrada. profundidade 0..1 = da entrada (ou de
     `acima` mm sobre ela) até o comprimento de trabalho (ct, ou comprimento do canal − recuo).
   - fratura: a parte ativa partida em dois (fragmento + restante) com face de fratura; "torção"
     destorce a hélice perto da quebra (opção). */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};

  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const mix = (a, b, t) => a + (b - a) * t;
  const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  // ---------------------------------------------------------------- seções transversais
  // Cada seção: cantos (ângulos das arestas de corte, raio 1) e, entre dois cantos, o raio polar
  // r(t), t ∈ [0, 1] do canto a ao canto b. Amostrada por comprimento de arco; canto = vértice duplo.
  // Cada seção: cantos (ângulos das arestas de corte, raio 1) e, entre dois cantos, a curva do
  // trecho: r(t) polar (t ∈ [0, 1] do canto a ao canto b) ou arco(s) = sagita de um arco de círculo
  // pela corda (lado convexo). Amostrada por comprimento de arco; canto = vértice duplo.
  const SECOES = {
    // triangular convexa: três arestas, lados em arco convexo (sagita 0,25 → meio do lado a r 0,75)
    triangular: { cantos: [90, 210, 330], arco: 0.25 },
    // em S (duas arestas, canais fundos): dorso convexo que desce devagar + canal côncavo largo que
    // sobe íngreme até a aresta seguinte (face de corte)
    S: { cantos: [0, 180], r: (t) => 1 - 0.14 * Math.sin(Math.PI * t) - 0.48 * Math.exp(-(((t - 0.7) / 0.17) ** 2)) * (1 - smoothstep(0.88, 1, t)) },
    // quadrada: lados planos (lima K de aço torcida, ou NiTi de seção quadrada)
    quadrada: { cantos: [45, 135, 225, 315], arco: 0 },
  };
  // ponto do trecho entre os cantos a0 → a1 (rad) no parâmetro t
  function pontoTrecho(S, a0, a1, t) {
    if (S.r) { const th = a0 + (a1 - a0) * t; const r = S.r(t); return [r * Math.sin(th), r * Math.cos(th)]; }
    const A0 = [Math.sin(a0), Math.cos(a0)]; const A1 = [Math.sin(a1), Math.cos(a1)];
    if (!S.arco) return [mix(A0[0], A1[0], t), mix(A0[1], A1[1], t)];
    // arco de círculo pela corda A0–A1 com sagita s (para fora)
    const c = Math.hypot(A1[0] - A0[0], A1[1] - A0[1]); const s = S.arco;
    const R = (c * c / 4 + s * s) / (2 * s);
    const am = (a0 + a1) / 2; const dm = Math.cos((a1 - a0) / 2);   // meio da corda (distância ao centro)
    const cx = Math.sin(am) * (dm + s - R); const cz = Math.cos(am) * (dm + s - R);
    const b0 = Math.atan2(A0[0] - cx, A0[1] - cz); let b1 = Math.atan2(A1[0] - cx, A1[1] - cz);
    let db = b1 - b0; while (db > Math.PI) db -= 2 * Math.PI; while (db < -Math.PI) db += 2 * Math.PI;
    const b = b0 + db * t; return [cx + R * Math.sin(b), cz + R * Math.cos(b)];
  }
  // Contorno unitário: [{ x, z }] com cantos duplicados; pares = índices (fim de trecho, começo do próximo).
  function contorno(tipo, nPontos) {
    const S = SECOES[tipo] || SECOES.triangular;
    const nc = S.cantos.length;
    const trechos = [];
    let total = 0;
    for (let c = 0; c < nc; c++) {
      const a0 = (S.cantos[c] * Math.PI) / 180;
      let a1 = (S.cantos[(c + 1) % nc] * Math.PI) / 180; if (a1 <= a0) a1 += 2 * Math.PI;
      const D = 600; const pts = []; const len = [0];
      for (let k = 0; k <= D; k++) {
        pts.push(pontoTrecho(S, a0, a1, k / D));
        if (k) len.push(len[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
      }
      trechos.push({ pts, len }); total += len[D];
    }
    const out = []; const pares = [];
    trechos.forEach((tr, c) => {
      const L = tr.len[tr.len.length - 1];
      const n = Math.max(6, Math.round((nPontos * L) / total));
      const ini = out.length;
      let k = 0;
      for (let i = 0; i <= n; i++) {
        const alvo = (L * i) / n;
        while (k < tr.len.length - 2 && tr.len[k + 1] < alvo) k++;
        const f = (alvo - tr.len[k]) / Math.max(1e-12, tr.len[k + 1] - tr.len[k]);
        out.push({ x: mix(tr.pts[k][0], tr.pts[k + 1][0], f), z: mix(tr.pts[k][1], tr.pts[k + 1][1], f) });
      }
      if (c > 0) pares.push([ini - 1, ini]);
    });
    pares.push([out.length - 1, 0]);
    return { pts: out, pares, arestas: nc };
  }

  // ---------------------------------------------------------------- medidas (ISO 3630-1)
  const ISO = {
    fonte: 'ISO 3630-1 (instrumentos endodônticos — requisitos gerais): D0 = tamanho/100 mm; conicidade em mm/mm; parte ativa de 16 mm nos instrumentos .02 manuais; comprimentos 21, 25, 31 mm; ângulo de ponta 75° ± 15°; cor do cabo pelo tamanho',
    angPonta: 75, parteAtiva: 16, comprimentos: [21, 25, 31],
  };
  const PRESETS = {
    // lima rotatória de NiTi: seção triangular convexa, 25/.06, hélice à direita
    'lima-niti': { material: 'niti', cor: 'natural', tamanho: 25, conicidade: 0.06, comprimento: 25, parteAtiva: 16, secao: 'triangular', passo: [1.6, 4.8], helice: 'direita', motor: 'rotacao', diametroMax: 1.2, cabo: 'contra-angulo', cursor: { posicao: 19, cor: '#e8742a' } },
    // lima K manual de aço: seção quadrada torcida, .02, cabo plástico ISO
    'lima-k': { material: 'aco', tamanho: 25, conicidade: 0.02, comprimento: 25, parteAtiva: 16, secao: 'quadrada', passo: [1.9, 2.4], helice: 'direita', motor: 'manual', diametroMax: 2, cabo: 'manual', cursor: { posicao: 19, cor: '#2c8fd6' } },
  };
  const QUALIDADES = {
    ultra: { secao: 132, dPhi: (2.6 * Math.PI) / 180, dyMax: 0.08, volta: 128, ponta: 30 },
    padrao: { secao: 78, dPhi: (4.5 * Math.PI) / 180, dyMax: 0.16, volta: 72, ponta: 18 },
    rascunho: { secao: 48, dPhi: (8 * Math.PI) / 180, dyMax: 0.3, volta: 40, ponta: 10 },
  };

  function criarLima(THREE, opts = {}, preset = 'lima-niti') {
    const F = A.familias && A.familias.instrumentos;
    if (!F) throw new Error('[acervo] lima: carregue acervo/materiais/instrumentos.js antes.');
    const G = F.geo; const MI = F.materiais;
    const P = { ...PRESETS[preset], ...opts };
    if (opts.cursor !== undefined) P.cursor = opts.cursor === false ? false : { ...PRESETS[preset].cursor, ...opts.cursor };
    const q = QUALIDADES[P.qualidade] || QUALIDADES.padrao;
    const t0 = performance.now();

    // ------------------------------------------------ dimensões
    const D0 = P.tamanho / 100;
    const R0 = D0 / 2;
    // ponta inativa: cone de 75° (ISO 3630-1) com nariz esférico (raio 0,3·R0) e concordância suave
    // com o diâmetro D0 (smooth-min de raio 0,35·R0). Extremo em y = 0; D0 em y = Lt.
    const BETA = ((ISO.angPonta / 2) * Math.PI) / 180; const TB = Math.tan(BETA);
    const RN = 0.3 * R0; const KC = 0.35 * R0;
    const YC = RN / Math.sin(BETA); const APICE = -(YC - RN); const YT = APICE + YC * Math.cos(BETA) ** 2;
    const sminR = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
    const pontaR = (y) => sminR(y < YT ? Math.sqrt(Math.max(0, RN * RN - (y - APICE - YC) ** 2)) : (y - APICE) * TB, R0, KC);
    const Lt = APICE + R0 / TB + KC * 0.6;
    const Lc = P.parteAtiva;
    const yD0 = Lt; const yD16 = Lt + Lc;
    const Dmax = P.diametroMax;
    const Dy = (y) => Math.min(Dmax, D0 + P.conicidade * Math.max(0, y - yD0));
    const Dfim = Dy(yD16);
    const Rh = (P.haste || (P.material === 'aco' ? Math.max(Dfim, 0.3) : clamp(Math.max(Dfim, 0.9), 0.9, 1.25))) / 2;   // haste lisa
    const RUN = P.material === 'aco' ? 0.5 : 0.9;   // saída da retífica
    const yHaste = yD16 + RUN;
    const L = P.comprimento;
    const HC = P.cabo === 'manual' ? 11 : 13;    // cabo
    const CENTRO_Y = (L + HC) / 2;
    // raio do envelope e mistura "seção → círculo" (ponta inativa e saída)
    function raio(y) {
      if (y <= yD0) return Math.min(pontaR(Math.max(0, y)), R0);
      if (y <= yD16) return Dy(y) / 2;
      const f = smoothstep(yD16, yHaste, y);
      return mix(Dfim / 2, Rh, f);
    }
    const circulo = (y) => Math.max(1 - smoothstep(yD0 - 0.05, yD0 + Math.max(0.25, 1.2 * R0), y), smoothstep(yD16 - 0.1, yHaste, y));
    // hélice: φ(y) = 2π ∫ dy / passo(y), passo linear de P0 (D0) a P1 (D16)
    const [P0, P1] = P.passo; const kp = (P1 - P0) / Lc;
    const sentido = P.helice === 'esquerda' ? -1 : 1;
    const phiBase = (y) => {
      const s = clamp(y, yD0, yHaste + 1) - yD0;
      return sentido * (Math.abs(kp) < 1e-6 ? (2 * Math.PI * s) / P0 : ((2 * Math.PI) / kp) * Math.log((P0 + kp * s) / P0));
    };
    const anguloHelice = (y) => (Math.atan((Math.PI * Dy(y)) / (P0 + kp * (y - yD0))) * 180) / Math.PI;

    const SEC = contorno(P.secao, q.secao);
    const M = SEC.pts.length;

    // anéis ao longo do eixo: densos na ponta, depois pelo passo da hélice (Δφ) e por Δy máx.
    const ANEIS = [];
    for (let k = 1; k <= q.ponta; k++) ANEIS.push(Lt * Math.pow(k / q.ponta, 1.6));
    {
      let y = Lt;
      while (y < yHaste) {
        const dphi = Math.abs(phiBase(y + 0.01) - phiBase(y)) / 0.01;
        let dy = Math.min(q.dyMax, q.dPhi / Math.max(dphi, 1e-6));
        if (y > yD16 - 0.15) dy = Math.min(dy, 0.05);
        y = Math.min(yHaste, y + dy); ANEIS.push(y);
      }
    }

    // ------------------------------------------------ varredura (parte ativa)
    // opts: { y0, y1, phi, tampa: 'baixo'|'cima'|null, polo }
    function varrer(o) {
      const ys = ANEIS.filter((y) => y > o.y0 + 1e-4 && y < o.y1 - 1e-4);
      ys.unshift(o.y0); ys.push(o.y1);
      const polo = o.y0 <= 1e-9;
      if (polo) ys.shift();   // y = 0 é o polo
      const nv = ys.length * M + (polo ? 1 : 0);
      const pos = new Float32Array(nv * 3); const uv = new Float32Array(nv * 2);
      let s = 0;
      ys.forEach((y, i) => {
        const R = raio(y); const b = circulo(y); const ph = o.phi(y);
        const c = Math.cos(ph); const sn = Math.sin(ph);
        s = 0;
        for (let j = 0; j < M; j++) {
          const p = SEC.pts[j]; const l = Math.hypot(p.x, p.z) || 1;
          const ux = mix(p.x, p.x / l, b) * R; const uz = mix(p.z, p.z / l, b) * R;
          const k = i * M + j;
          pos[3 * k] = ux * c + uz * sn; pos[3 * k + 1] = y; pos[3 * k + 2] = -ux * sn + uz * c;
          if (j) s += Math.hypot(p.x - SEC.pts[j - 1].x, p.z - SEC.pts[j - 1].z) * R;
          uv[2 * k] = y; uv[2 * k + 1] = s;
        }
      });
      const idx = [];
      for (let i = 0; i < ys.length - 1; i++) for (let j = 0; j < M - 1; j++) {
        const a = i * M + j; const bb = a + 1; const cc = a + M; const d = cc + 1;
        idx.push(a, cc, bb, bb, cc, d);
      }
      if (polo) {
        const pk = ys.length * M; pos[3 * pk + 1] = 0;
        for (let j = 0; j < M - 1; j++) idx.push(pk, j + 1, j);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      g.setIndex(idx);
      G.orientarParaFora(g);
      g.computeVertexNormals();
      // cantos: onde a seção vira círculo, a aresta amacia (média das normais do par)
      const N = g.attributes.normal.array;
      ys.forEach((y, i) => {
        const b = circulo(y); if (b <= 0.001) return;
        SEC.pares.forEach(([pa, pb]) => {
          const a = i * M + pa; const bb = i * M + pb;
          for (let cc = 0; cc < 3; cc++) {
            const m = (N[3 * a + cc] + N[3 * bb + cc]) / 2;
            N[3 * a + cc] = mix(N[3 * a + cc], m, b); N[3 * bb + cc] = mix(N[3 * bb + cc], m, b);
          }
        });
      });
      if (polo) { const pk = ys.length * M; N[3 * pk] = 0; N[3 * pk + 1] = -1; N[3 * pk + 2] = 0; }
      for (let k = 0; k < N.length; k += 3) { const l = Math.hypot(N[k], N[k + 1], N[k + 2]) || 1; N[k] /= l; N[k + 1] /= l; N[k + 2] /= l; }
      g.computeBoundingSphere();
      let tampa = null;
      if (o.tampa) tampa = tampaFratura(o.tampa === 'baixo' ? o.y0 : o.y1, o.phi, o.tampa === 'baixo' ? -1 : 1, o.semente || 1);
      return { geo: g, tampa };
    }
    // face de fratura: leque com anéis concêntricos e relevo fino (rugosidade de fratura)
    function tampaFratura(y, phi, dir, semente) {
      const R = raio(y); const b = circulo(y); const ph = phi(y); const c = Math.cos(ph); const sn = Math.sin(ph);
      const K = 5; const pos = [0, y, 0]; const idx = [];
      const rel = (x, z) => {
        const h = Math.sin(x * 61.3 + semente * 1.7) * Math.cos(z * 57.1 - semente) + 0.5 * Math.sin((x + z) * 113.0 + semente * 3.1);
        return 0.012 * h + 0.02 * dir * (P.fratura && P.fratura.tipo === 'torcao' ? Math.hypot(x, z) / R : 0.3);
      };
      for (let k = 1; k <= K; k++) {
        const f = k / K;
        for (let j = 0; j < M; j++) {
          const p = SEC.pts[j]; const l = Math.hypot(p.x, p.z) || 1;
          const ux = mix(p.x, p.x / l, b) * R * f; const uz = mix(p.z, p.z / l, b) * R * f;
          const x = ux * c + uz * sn; const z = -ux * sn + uz * c;
          pos.push(x, y + (k < K ? rel(x, z) : 0), z);
        }
      }
      for (let j = 0; j < M - 1; j++) idx.push(0, 1 + j, 2 + j);
      for (let k = 1; k < K; k++) for (let j = 0; j < M - 1; j++) {
        const a = 1 + (k - 1) * M + j; const bb = a + 1; const cc = a + M; const d = cc + 1;
        idx.push(a, cc, bb, bb, cc, d);
      }
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setIndex(idx);
      g.computeVertexNormals();
      // face para fora (dir: −1 para baixo, +1 para cima)
      const Nn = g.attributes.normal.array; let s = 0; for (let k = 1; k < Nn.length; k += 3) s += Nn[k];
      if (s * dir < 0) { const I = g.index.array; for (let t = 0; t < I.length; t += 3) { const tt = I[t + 1]; I[t + 1] = I[t + 2]; I[t + 2] = tt; } g.computeVertexNormals(); }
      g.computeBoundingSphere();
      return g;
    }

    // ------------------------------------------------ materiais (um por parte)
    const metal = () => (P.material === 'aco' ? MI.acoInox(THREE, { brilho: 'polido', roughness: 0.17 }) : MI.niti(THREE, { variante: P.cor }));
    const corIso = F.coresIsoLima[P.tamanho] || '#d22b2b';
    const materiais = {
      parteAtiva: metal(), haste: metal(), fratura: MI.acoFratura(THREE),
      cabo: P.cabo === 'manual' ? MI.plastico(THREE, { cor: corIso, roughness: 0.4 }) : MI.plastico(THREE, { cor: P.corCabo || '#2a2d33', roughness: 0.38 }),
      encaixe: MI.acoInox(THREE), anelIso: MI.plastico(THREE, { cor: corIso, roughness: 0.3 }), aneisConicidade: MI.plastico(THREE, { cor: '#f4f4f1', roughness: 0.3 }),
      cursor: MI.silicone(THREE, { cor: (P.cursor && P.cursor.cor) || '#e8742a' }),
      bloco: MI.resinaAcrilica(THREE), canal: MI.canalFantasma(THREE, { cor: P.corCanal || '#9fd0ff', intensidade: 0.9 }),
    };

    // ------------------------------------------------ hierarquia
    const grupo = new THREE.Group(); grupo.name = preset;
    const pivo = new THREE.Group(); grupo.add(pivo);                // giro de vitrine
    const modelo = new THREE.Group(); modelo.position.y = -CENTRO_Y; pivo.add(modelo);
    const reto = new THREE.Group(); reto.name = 'reto'; modelo.add(reto);   // haste + cabo + cursor (sempre retos)
    const malha = (g, mat, nome, pai) => { const o = new THREE.Mesh(g, mat); o.name = nome; o.castShadow = true; o.receiveShadow = true; (pai || modelo).add(o); return o; };
    const partes = {};

    // parte ativa: inteira, e partida (fragmento + restante) para a fratura
    const yF = clamp(P.fratura && P.fratura.posicao !== undefined ? P.fratura.posicao : 3, Lt + 0.4, yD16 - 0.5);
    const torcao = P.fratura && P.fratura.tipo === 'torcao';
    const phiRest = torcao ? (y) => { const U = 1.4; const yU = yF + U; if (y >= yU) return phiBase(y); return phiBase(yU) - (phiBase(yU) - phiBase(y)) * mix(0.28, 1, smoothstep(yF, yU, y)); } : phiBase;
    const inteira = varrer({ y0: 0, y1: yHaste, phi: phiBase });
    const restante = varrer({ y0: yF, y1: yHaste, phi: phiRest, tampa: 'baixo', semente: 1 });
    const frag = varrer({ y0: 0, y1: yF, phi: phiBase, tampa: 'cima', semente: 1 });
    partes.parteAtiva = malha(inteira.geo, materiais.parteAtiva, 'parteAtiva');
    partes.restante = malha(restante.geo, materiais.parteAtiva, 'restante');
    partes.tampaRestante = malha(restante.tampa, materiais.fratura, 'tampaRestante');
    const grupoFrag = new THREE.Group(); grupoFrag.name = 'fragmento'; modelo.add(grupoFrag);
    partes.fragmento = malha(frag.geo, materiais.parteAtiva, 'fragmento', grupoFrag);
    partes.tampaFragmento = malha(frag.tampa, materiais.fratura, 'tampaFragmento', grupoFrag);
    ['restante', 'tampaRestante', 'fragmento', 'tampaFragmento'].forEach((k) => { partes[k].visible = false; });

    // haste lisa (do fim da saída até dentro do cabo)
    partes.haste = malha(G.revolucao(THREE, [{ r: Rh, y: yHaste }, { r: Rh, y: L + 0.6 }], { n: q.volta, densificar: 0.6 }), materiais.haste, 'haste', reto);
    // cabo
    if (P.cabo === 'manual') {
      const perfil = G.arredondar([[Rh * 0.98, L - 0.05], [0.72, L + 0.02, 0.05], [0.95, L + 0.6, 0.35], [2.05, L + 2.2, 0.7], [2.2, L + 3.0, 0.4], [2.12, L + 9.7, 0.6], [1.75, L + 10.75, 0.6], [0, L + HC]], 8);
      const estria = (th, y) => smoothstep(L + 3.1, L + 3.8, y) * (1 - smoothstep(L + 9.0, L + 9.7, y));
      partes.cabo = malha(G.revolucao(THREE, perfil, { n: q.volta * 2, densificar: 0.12, mod: (th, y, r) => r - 0.2 * estria(th, y) * Math.pow(Math.max(0, Math.cos(8 * th)), 10) }), materiais.cabo, 'cabo', reto);
    } else {
      // empunhadura plástica (anel ISO + anéis de conicidade) e encaixe de contra-ângulo (haste de
      // trava: Ø 2,35 mm, ranhura da trava e chanfro plano na ponta)
      const perfil = G.arredondar([[Rh * 0.98, L - 0.05], [Rh + 0.12, L + 0.05, 0.08], [1.6, L + 0.75, 0.45], [1.6, L + 4.6, 0.3], [1.18, L + 4.75, 0.1], [1.0, L + 4.75]], 8);
      partes.cabo = malha(G.revolucao(THREE, perfil, { n: q.volta, densificar: 0.1 }), materiais.cabo, 'cabo', reto);
      const yT = L + HC;
      const encaixe = G.arredondar([[0.6, L + 4.7], [1.175, L + 4.7, 0.05], [1.175, L + 8.6, 0.06], [0.95, L + 8.85, 0.08], [0.95, L + 9.55, 0.08], [1.175, L + 9.8, 0.06], [1.175, yT - 0.3, 0.2], [0.9, yT, 0.12], [0, yT]], 6);
      const plano = 1.175 - 0.55;   // chanfro plano (meia-lua) da trava
      partes.encaixe = malha(G.revolucao(THREE, encaixe, { n: q.volta * 2, densificar: 0.1, mod: (th, y, r) => (y > L + 10.3 ? Math.min(r, plano / Math.max(0.05, Math.cos(th - Math.PI / 2))) : r) }), materiais.encaixe, 'encaixe', reto);
      // anel de cor ISO (tamanho) e anéis de conicidade (convenção desenhada: 1 por .02)
      partes.anelIso = malha(G.revolucao(THREE, G.arredondar([[1.585, L + 1.3], [1.64, L + 1.3, 0.04], [1.64, L + 2.7, 0.04], [1.585, L + 2.7]], 4), { n: q.volta }), materiais.anelIso, 'anelIso', reto);
      const nAneis = clamp(Math.round(P.conicidade / 0.02), 1, 4);
      const aneis = new THREE.Group(); aneis.name = 'aneisConicidade'; reto.add(aneis);
      for (let k = 0; k < nAneis; k++) {
        const y0 = L + 3.15 + k * 0.42;
        malha(G.revolucao(THREE, G.arredondar([[1.585, y0], [1.635, y0, 0.03], [1.635, y0 + 0.22, 0.03], [1.585, y0 + 0.22]], 3), { n: q.volta }), materiais.aneisConicidade, `aneisConicidade${k}`, aneis);
      }
      partes.aneisConicidade = aneis;
    }
    // cursor de silicone (com ponta de orientação em gota)
    if (P.cursor) {
      const yc = P.cursor.posicao; const rf = raio(Math.min(yc, yHaste)) + 0.01; const Ro = 1.9; const e = 0.9;
      const perfil = G.arredondar([[rf, yc], [Ro, yc, 0.3], [Ro, yc + e, 0.3], [rf, yc + e, 0.06], [rf, yc]], 6);
      partes.cursor = malha(G.revolucao(THREE, perfil, { n: q.volta * 2, mod: (th, y, r) => r + 0.75 * Math.pow(Math.max(0, Math.cos(th)), 8) * clamp((r - rf) / (Ro - rf), 0, 1) }), materiais.cursor, 'cursor', reto);
    }

    // ------------------------------------------------ canal simulado (bloco de resina)
    const CANAL = { raio: (P.canal && P.canal.raio) || 5, angulo: (P.canal && P.canal.angulo) || 60 };
    const sA = (CANAL.raio * CANAL.angulo * Math.PI) / 180;   // comprimento do arco (mm), da ponta para cima
    const kCanal = 1 / CANAL.raio;
    // deformação: gira a seção (rot, em torno do eixo), desliza (desl) e curva (kappa) o eixo
    function deformarPontos(P0, N0, Pd, Nd, kappa, rot, desl) {
      const cs = Math.cos(rot); const sn = Math.sin(rot);
      for (let v = 0; v < P0.length; v += 3) {
        const x0 = P0[v]; const z0 = P0[v + 2];
        const x = x0 * cs + z0 * sn; const z = -x0 * sn + z0 * cs; const y = P0[v + 1] + desl;
        const nx = N0[v] * cs + N0[v + 2] * sn; const ny = N0[v + 1]; const nz = -N0[v] * sn + N0[v + 2] * cs;
        if (kappa < 1e-7 || y >= sA) { Pd[v] = x; Pd[v + 1] = y; Pd[v + 2] = z; Nd[v] = nx; Nd[v + 1] = ny; Nd[v + 2] = nz; continue; }
        const a = kappa * (sA - y); const c = Math.cos(a); const s = Math.sin(a);
        Pd[v] = (1 - c) / kappa + x * c; Pd[v + 1] = sA - s / kappa + x * s; Pd[v + 2] = z;
        Nd[v] = nx * c - ny * s; Nd[v + 1] = nx * s + ny * c; Nd[v + 2] = nz;
      }
    }
    const ptoNoCanal = (y, x = 0, kappa = kCanal) => {
      if (y >= sA) return [x, y, 0];
      const a = kappa * (sA - y); return [(1 - Math.cos(a)) / kappa + x * Math.cos(a), sA - Math.sin(a) / kappa + x * Math.sin(a), 0];
    };
    const grupoCanal = new THREE.Group(); grupoCanal.name = 'canal-simulado'; modelo.add(grupoCanal);
    const yTopo = P.cursor ? P.cursor.posicao : yD16 + 2;
    {
      // canal: tubo cônico (envelope da lima + folga) que termina 0,5 mm além da ponta
      const perfil = []; for (let y = -0.5; y <= yTopo + 0.001; y += 0.1) perfil.push({ r: Math.max(0.12, raio(Math.max(y, 0.0)) + 0.12), y, duro: false });
      perfil.unshift({ r: 0, y: -0.62, duro: false });
      const g = G.revolucao(THREE, perfil, { n: 48 });
      const Pp = g.attributes.position.array; const Nn = g.attributes.normal.array;
      deformarPontos(Pp.slice(), Nn.slice(), Pp, Nn, kCanal, 0, 0);
      g.computeBoundingSphere();
      partes.canal = new THREE.Mesh(g, materiais.canal); partes.canal.name = 'canal'; partes.canal.renderOrder = 8; partes.canal.userData.semAO = true;
      grupoCanal.add(partes.canal);
      // bloco: caixa arredondada em volta do canal (campo de distância → malha, se o núcleo existir)
      const pFim = ptoNoCanal(-0.6);
      const caixa = { x0: -3.2, x1: Math.max(3.5, pFim[0] + 3.0), y0: Math.min(-1.2, pFim[1] - 2.2), y1: yTopo, z: 2.6 };
      const cx = (caixa.x0 + caixa.x1) / 2; const cy = (caixa.y0 + caixa.y1) / 2;
      const hx = (caixa.x1 - caixa.x0) / 2; const hy = (caixa.y1 - caixa.y0) / 2; const rr = 0.9;
      let gb;
      if (A.nucleo) {
        const campo = (x, y, z, out) => { const qx = Math.abs(x - cx) - hx + rr; const qy = Math.abs(y - cy) - hy + rr; const qz = Math.abs(z) - caixa.z + rr; out[0] = Math.hypot(Math.max(qx, 0), Math.max(qy, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qy, qz), 0) - rr; return out; };
        const res = A.nucleo.malhar(campo, 1, { min: [caixa.x0 - 0.5, caixa.y0 - 0.5, -caixa.z - 0.5], max: [caixa.x1 + 0.5, caixa.y1 + 0.5, caixa.z + 0.5] }, P.qualidade === 'ultra' ? 0.12 : 0.2, { campos: [0] });
        gb = A.nucleo.geometria(THREE, res.malhas[0]);
      } else { gb = new THREE.BoxGeometry(2 * hx, 2 * hy, 2 * caixa.z); gb.translate(cx, cy, 0); }
      partes.bloco = new THREE.Mesh(gb, materiais.bloco); partes.bloco.name = 'bloco'; partes.bloco.userData.semAO = true; partes.bloco.renderOrder = 6;
      grupoCanal.add(partes.bloco);
      grupoCanal.userData.caixa = caixa;
    }

    // ------------------------------------------------ seguir uma linha central 3D qualquer
    // A curva (pontos em mm, da ENTRADA para o FORAME) é suavizada, reamostrada a cada 0,02 mm e
    // ganha um referencial que não torce (rotation-minimizing frame, dupla reflexão): T (para o
    // forame), N1 e N2 = T × N1. Um ponto da lima (x, y, z) — eixo +y, ponta em y = 0 — com a ponta
    // no comprimento de arco sTip vai para C(s) + x'·N1(s) + z'·N2(s), s = sTip − y (x', z' = seção
    // girada de rot: a hélice gira em volta do eixo curvo). s < 0 (acima da entrada): a reta da
    // tangente da entrada. As coordenadas são as da curva: pendure lima.grupo no mesmo espaço
    // (para os canais do dente-36: dente.modelo).
    const DS = 0.02;
    function prepararCurva(curva, opcoesCurva = {}) {
      const bruto = (Array.isArray(curva) ? curva : curva.pontos).map((p) => (Array.isArray(p) ? p.slice(0, 3) : [p.x, p.y, p.z]));
      if (bruto.length < 2) throw new Error(`[acervo] ${preset}: seguir() precisa de pelo menos 2 pontos`);
      // suavização leve (3 passes de média 1-2-1; as pontas ficam)
      let pts = bruto.map((p) => p.slice());
      for (let it = 0; it < 3; it++) pts = pts.map((p, i) => (i === 0 || i === pts.length - 1 ? p : [0, 1, 2].map((k) => (pts[i - 1][k] + 2 * p[k] + pts[i + 1][k]) / 4)));
      let s = [0]; for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
      // a entrada de um canal é um funil (a seção se alarga para a câmara e o centro escorrega):
      // até `retoAte` mm a lima não segue a curva, vai reta na direção média do trecho logo abaixo
      // (retoAte … retoAte + 1,6 mm) — é essa reta que continua acima da entrada (acesso em linha reta)
      const em = (x) => { let j2 = 0; while (j2 < s.length - 2 && s[j2 + 1] < x) j2++; const f = clamp((x - s[j2]) / Math.max(1e-9, s[j2 + 1] - s[j2]), 0, 1); return [0, 1, 2].map((k) => pts[j2][k] + (pts[j2 + 1][k] - pts[j2][k]) * f); };
      const rA = clamp(opcoesCurva.retoAte ?? 0.6, 0, s[s.length - 1] * 0.3);
      if (rA > 0) {
        const a = em(rA); const b = em(Math.min(s[s.length - 1] * 0.6, rA + 1.6));
        const dv = [0, 1, 2].map((k) => b[k] - a[k]); const l = Math.hypot(...dv) || 1;
        const novos = []; const k0 = Math.ceil(rA / 0.1);
        for (let k = 0; k < k0; k++) { const u = rA - (k0 - k) * (rA / k0); novos.push([0, 1, 2].map((q2) => a[q2] + (dv[q2] / l) * (u - rA))); }
        const resto = pts.filter((_, i) => s[i] >= rA);
        pts = [...novos, a, ...resto.filter((p, i) => i > 0 || Math.hypot(p[0] - a[0], p[1] - a[1], p[2] - a[2]) > 1e-4)];
        s = [0]; for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
      }
      const L = s[s.length - 1]; const n = Math.max(2, Math.ceil(L / DS) + 1);
      const C = new Float64Array(3 * n); const T = new Float64Array(3 * n); const N1 = new Float64Array(3 * n); const N2 = new Float64Array(3 * n);
      let j = 0;
      for (let i = 0; i < n; i++) {
        const si = Math.min(L, i * DS);
        while (j < s.length - 2 && s[j + 1] < si) j++;
        const f = (si - s[j]) / Math.max(1e-9, s[j + 1] - s[j]);
        for (let k = 0; k < 3; k++) C[3 * i + k] = pts[j][k] + (pts[j + 1][k] - pts[j][k]) * f;
      }
      for (let i = 0; i < n; i++) {
        const a = Math.max(0, i - 2); const b = Math.min(n - 1, i + 2);
        const tx = C[3 * b] - C[3 * a]; const ty = C[3 * b + 1] - C[3 * a + 1]; const tz = C[3 * b + 2] - C[3 * a + 2]; const l = Math.hypot(tx, ty, tz) || 1;
        T[3 * i] = tx / l; T[3 * i + 1] = ty / l; T[3 * i + 2] = tz / l;
      }
      // N1 inicial: ⟂ a T, o mais perto possível de +x (giro inicial previsível)
      { let ux = 1; let uy = 0; let uz = 0; const d = ux * T[0] + uy * T[1] + uz * T[2]; if (Math.abs(d) > 0.95) { ux = 0; uz = 1; }
        const d2 = ux * T[0] + uy * T[1] + uz * T[2]; ux -= d2 * T[0]; uy -= d2 * T[1]; uz -= d2 * T[2]; const l = Math.hypot(ux, uy, uz); N1[0] = ux / l; N1[1] = uy / l; N1[2] = uz / l; }
      for (let i = 0; i < n - 1; i++) {
        // dupla reflexão (Wang et al. 2008)
        const v1 = [C[3 * i + 3] - C[3 * i], C[3 * i + 4] - C[3 * i + 1], C[3 * i + 5] - C[3 * i + 2]];
        const c1 = v1[0] * v1[0] + v1[1] * v1[1] + v1[2] * v1[2] || 1e-12;
        const r = [N1[3 * i], N1[3 * i + 1], N1[3 * i + 2]]; const t = [T[3 * i], T[3 * i + 1], T[3 * i + 2]];
        const k1 = (2 / c1) * (v1[0] * r[0] + v1[1] * r[1] + v1[2] * r[2]); const rL = r.map((x, q) => x - k1 * v1[q]);
        const k2 = (2 / c1) * (v1[0] * t[0] + v1[1] * t[1] + v1[2] * t[2]); const tL = t.map((x, q) => x - k2 * v1[q]);
        const t2 = [T[3 * i + 3], T[3 * i + 4], T[3 * i + 5]]; const v2 = t2.map((x, q) => x - tL[q]);
        const c2 = v2[0] * v2[0] + v2[1] * v2[1] + v2[2] * v2[2] || 1e-12;
        const k3 = (2 / c2) * (v2[0] * rL[0] + v2[1] * rL[1] + v2[2] * rL[2]);
        let nx = rL[0] - k3 * v2[0]; let ny = rL[1] - k3 * v2[1]; let nz = rL[2] - k3 * v2[2];
        const dd = nx * t2[0] + ny * t2[1] + nz * t2[2]; nx -= dd * t2[0]; ny -= dd * t2[1]; nz -= dd * t2[2]; const l = Math.hypot(nx, ny, nz) || 1;
        N1[3 * i + 3] = nx / l; N1[3 * i + 4] = ny / l; N1[3 * i + 5] = nz / l;
      }
      for (let i = 0; i < n; i++) {   // N2 = T × N1 (lima: x → N1, y → −T, z → N2, rotação própria)
        const tx = T[3 * i]; const ty = T[3 * i + 1]; const tz = T[3 * i + 2]; const ax = N1[3 * i]; const ay = N1[3 * i + 1]; const az = N1[3 * i + 2];
        N2[3 * i] = ty * az - tz * ay; N2[3 * i + 1] = tz * ax - tx * az; N2[3 * i + 2] = tx * ay - ty * ax;
      }
      return { n, L, C, T, N1, N2, diametros: !Array.isArray(curva) && curva.diametrosMin ? { s: curva.s, d: curva.diametrosMin } : null };
    }
    // referencial no comprimento de arco s (interpolado; fora da curva, a reta da ponta mais perto)
    const REF = { p: [0, 0, 0], t: [0, 0, 0], n1: [0, 0, 0], n2: [0, 0, 0] };
    function referencial(tab, s, out = REF) {
      let i; let f; let ext = 0;
      if (s <= 0) { i = 0; f = 0; ext = s; } else if (s >= tab.L) { i = tab.n - 2; f = 1; ext = s - tab.L; } else { const u = s / DS; i = Math.min(tab.n - 2, u | 0); f = u - i; }
      for (let k = 0; k < 3; k++) {
        const a = 3 * i + k; const b = a + 3;
        out.t[k] = tab.T[a] + (tab.T[b] - tab.T[a]) * f;
        out.n1[k] = tab.N1[a] + (tab.N1[b] - tab.N1[a]) * f;
        out.n2[k] = tab.N2[a] + (tab.N2[b] - tab.N2[a]) * f;
        out.p[k] = tab.C[a] + (tab.C[b] - tab.C[a]) * f;
      }
      if (ext) for (let k = 0; k < 3; k++) out.p[k] += out.t[k] * ext;
      return out;
    }
    let seg = null;   // { tab, ct, acima, chave }
    function sPonta() { return seg ? -seg.acima + clamp(estado.profundidade, 0, 1) * (seg.ct + seg.acima) : 0; }
    function deformarSeguindo(P0, N0, Pd, Nd, rot, sTip) {
      const cs = Math.cos(rot); const sn = Math.sin(rot); const tab = seg.tab;
      const R = { p: [0, 0, 0], t: [0, 0, 0], n1: [0, 0, 0], n2: [0, 0, 0] };
      for (let v = 0; v < P0.length; v += 3) {
        const x0 = P0[v]; const z0 = P0[v + 2];
        const x = x0 * cs + z0 * sn; const z = -x0 * sn + z0 * cs;
        const nx = N0[v] * cs + N0[v + 2] * sn; const ny = N0[v + 1]; const nz = -N0[v] * sn + N0[v + 2] * cs;
        referencial(tab, sTip - P0[v + 1], R);
        Pd[v] = R.p[0] + x * R.n1[0] + z * R.n2[0];
        Pd[v + 1] = R.p[1] + x * R.n1[1] + z * R.n2[1];
        Pd[v + 2] = R.p[2] + x * R.n1[2] + z * R.n2[2];
        Nd[v] = nx * R.n1[0] - ny * R.t[0] + nz * R.n2[0];
        Nd[v + 1] = nx * R.n1[1] - ny * R.t[1] + nz * R.n2[1];
        Nd[v + 2] = nx * R.n1[2] - ny * R.t[2] + nz * R.n2[2];
      }
    }
    // ponto da lima (x, y, z no referencial reto) → espaço da curva, na pose atual
    function pontoSeguindo(x, y, z, rot = estado.rot) {
      const cs = Math.cos(rot); const sn = Math.sin(rot);
      const xr = x * cs + z * sn; const zr = -x * sn + z * cs;
      const R = referencial(seg.tab, sPonta() - y, { p: [0, 0, 0], t: [0, 0, 0], n1: [0, 0, 0], n2: [0, 0, 0] });
      return [0, 1, 2].map((k) => R.p[k] + xr * R.n1[k] + zr * R.n2[k]);
    }

    // malhas que curvam (parte ativa, partes da fratura): posições e normais de base
    const deformaveis = ['parteAtiva', 'restante', 'tampaRestante', 'fragmento', 'tampaFragmento'].map((k) => {
      const g = partes[k].geometry;
      return { nome: k, malha: partes[k], P0: g.attributes.position.array.slice(), N0: g.attributes.normal.array.slice(), sujo: false, chave: '' };
    });

    // ------------------------------------------------ âncoras (rótulos)
    const ancoras = {};
    const ancora = (nome, p, pai = modelo) => { const o = new THREE.Object3D(); o.name = `ancora-${nome}`; o.position.set(...p); pai.add(o); ancoras[nome] = o; return o; };
    ancora('ponta', [0, 0, 0]);
    ancora('d0', [raio(yD0), yD0, 0]);
    ancora('d16', [Dfim / 2, yD16, 0]);
    ancora('parteAtiva', [raio(yD0 + Lc * 0.55), yD0 + Lc * 0.55, 0]);
    ancora('haste', [Rh, (yHaste + L) / 2, 0], reto);
    ancora('cabo', [1.6, L + 2, 0], reto);
    if (P.cursor) ancora('cursor', [1.9, P.cursor.posicao + 0.45, 0], reto);
    ancora('fratura', [raio(yF), yF, 0]);
    ancora('fragmento', [raio(yF / 2), yF / 2, 0], grupoFrag);
    ancora('canal', ptoNoCanal(sA * 0.5, 0.3));
    ancora('curva', ptoNoCanal(sA * 0.5));

    // ------------------------------------------------ estado, poses e animação
    // curva 0..1 (dentro do canal) · canal 0..1 (bloco visível) · fratura 0/1 · solta 0..1
    // (fragmento afastado, fora do canal) · retirada (mm, o restante sobe pelo canal) ·
    // motor 0..1 (velocidade) com modo 'rotacao' | 'reciprocacao' · rot (rad, giro no eixo) ·
    // giro / velGiro (vitrine, o conjunto todo).
    const estado = { curva: 0, canal: 0, fratura: 0, solta: 0, retirada: 0, motor: 0, rot: 0, giro: 0, velGiro: 0, modo: P.motor === 'reciprocacao' ? 'reciprocacao' : 'rotacao', rotFrag: 0, profundidade: 0 };
    const POSES = {
      inteira: { curva: 0, canal: 0, fratura: 0, solta: 0, retirada: 0, motor: 0 },
      ponta: { curva: 0, canal: 0, fratura: 0, solta: 0, retirada: 0, motor: 0 },
      girando: { curva: 0, canal: 0, fratura: 0, solta: 0, retirada: 0, motor: 1, modo: 'rotacao' },
      reciprocando: { curva: 0, canal: 0, fratura: 0, solta: 0, retirada: 0, motor: 1, modo: 'reciprocacao' },
      curvada: { curva: 1, canal: 1, fratura: 0, solta: 0, retirada: 0, motor: 0 },
      'curvada-girando': { curva: 1, canal: 1, fratura: 0, solta: 0, retirada: 0, motor: 1 },
      fraturada: { curva: 1, canal: 1, fratura: 1, solta: 0, retirada: 3.2, motor: 0 },
      fragmento: { curva: 0, canal: 0, fratura: 1, solta: 1, retirada: 1.4, motor: 0 },
    };
    if (P.cabo === 'manual') { delete POSES.girando; delete POSES.reciprocando; delete POSES['curvada-girando']; }
    const anim = F.anim.animador(estado);
    const VEL = { rotacao: ((P.rpmVisual || 40) / 60) * 2 * Math.PI, reciprocacao: ((P.rpmVisual || 40) / 60) * 2 * Math.PI * 3.2 };
    const RECIP = { corte: ((P.reciprocacao && P.reciprocacao.corte) || 150) * Math.PI / 180, alivio: ((P.reciprocacao && P.reciprocacao.alivio) || 30) * Math.PI / 180 };
    let curso = { dir: 1, falta: RECIP.corte };
    function pose(p, o = {}) {
      const st = typeof p === 'string' ? POSES[p] : p;
      if (!st) throw new Error(`[acervo] ${preset}: pose "${p}" não existe (${Object.keys(POSES).join(', ')})`);
      const dur = o.duracao || 1.6;
      anim.limpar();
      if (st.modo) estado.modo = st.modo;
      const viraFratura = st.fratura !== undefined && st.fratura !== estado.fratura;
      if (viraFratura && st.fratura) estado.rotFrag = estado.rot;
      if (o.instantaneo) {
        ['curva', 'canal', 'solta', 'retirada', 'motor', 'profundidade'].forEach((k) => { if (st[k] !== undefined) estado[k] = st[k]; });
        if (st.fratura !== undefined) estado.fratura = st.fratura;
        if (st.velGiro !== undefined) estado.velGiro = st.velGiro;
        aplicar(true);
        return 0;
      }
      let t = 0;
      if (viraFratura && !st.fratura) {
        // juntar: o restante volta e o fragmento encosta, depois a lima vira inteira
        anim.para('retirada', 0, 0, dur * 0.7); anim.para('solta', 0, 0, dur * 0.7);
        t = dur * 0.7; setTimeoutLike(t, () => { estado.fratura = 0; });
      } else if (viraFratura && st.fratura) {
        estado.fratura = 1;
      }
      ['curva', 'canal'].forEach((k) => { if (st[k] !== undefined) anim.para(k, st[k], k === 'canal' && st.canal ? 0 : t, dur); });
      if (st.fratura) { anim.para('retirada', st.retirada || 0, t + dur * 0.35, dur); anim.para('solta', st.solta || 0, t + dur * 0.35, dur); }
      anim.para('motor', st.motor ?? estado.motor, st.motor ? t + dur * 0.5 : 0, dur * 0.6);
      // seguindo uma linha central: a entrada até o comprimento de trabalho (velocidade quase constante)
      if (st.profundidade !== undefined) anim.para('profundidade', st.profundidade, t, o.duracaoEntrada || dur * 1.6, (x) => 0.25 * F.anim.ease(x) + 0.75 * x);
      if (st.velGiro !== undefined) estado.velGiro = st.velGiro;
      return Math.max(t + dur * (st.fratura ? 1.35 : 1), st.profundidade !== undefined ? t + (o.duracaoEntrada || dur * 1.6) : 0);
    }
    // eventos agendados no tempo do objeto (sem setTimeout: o QA congela o relógio)
    let agenda = [];
    function setTimeoutLike(t, fn) { agenda.push({ t, fn }); }

    function atualizar(dt) {
      agenda = agenda.filter((e) => { e.t -= dt; if (e.t <= 0) { e.fn(); return false; } return true; });
      anim.passo(dt);
      // motor
      if (estado.motor > 1e-4 && dt > 0) {
        if (estado.modo === 'reciprocacao') {
          let resta = VEL.reciprocacao * estado.motor * dt;
          while (resta > 0) {
            const d = Math.min(resta, curso.falta);
            estado.rot -= curso.dir * d * sentido; curso.falta -= d; resta -= d;   // curso maior (corte) no sentido de corte da rotação
            if (curso.falta <= 1e-9) curso = curso.dir > 0 ? { dir: -1, falta: RECIP.alivio } : { dir: 1, falta: RECIP.corte };
          }
        } else estado.rot -= sentido * VEL.rotacao * estado.motor * dt;   // corte: horário visto do cabo
      }
      estado.giro += dt * estado.velGiro;
      aplicar(false);
    }
    function aplicar() {
      if (seg) { aplicarSeguindo(); return; }
      pivo.rotation.y = estado.giro;
      const kappa = estado.curva * kCanal;
      const fr = estado.fratura > 0.5;
      partes.parteAtiva.visible = !fr;
      ['restante', 'tampaRestante', 'fragmento', 'tampaFragmento'].forEach((k) => { partes[k].visible = fr; });
      // fragmento solto (fora do canal): cai e inclina
      const so = estado.solta;
      grupoFrag.position.set(0.9 * so, -1.0 * so, 0.5 * so);
      grupoFrag.rotation.set(0.35 * so, 0, -0.5 * so);
      deformaveis.forEach((d) => {
        if (!d.malha.visible) return;
        const frag = d.nome === 'fragmento' || d.nome === 'tampaFragmento';
        const desl = frag ? 0 : fr ? estado.retirada : 0;
        const rot = frag ? estado.rotFrag : estado.rot;
        const g = d.malha.geometry;
        if (kappa > 1e-6) {
          const chave = `${kappa.toFixed(6)}|${rot.toFixed(5)}|${desl.toFixed(4)}`;
          if (chave !== d.chave) {
            deformarPontos(d.P0, d.N0, g.attributes.position.array, g.attributes.normal.array, kappa, rot, desl);
            g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
            g.computeBoundingSphere();
            d.chave = chave; d.sujo = true;
          }
          d.malha.rotation.y = 0; d.malha.position.y = 0;
        } else {
          if (d.sujo) {
            g.attributes.position.array.set(d.P0); g.attributes.normal.array.set(d.N0);
            g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.computeBoundingSphere();
            d.sujo = false; d.chave = '';
          }
          d.malha.rotation.y = rot; d.malha.position.y = desl;
        }
      });
      reto.rotation.y = estado.rot;
      reto.position.y = fr ? estado.retirada : 0;
      // bloco do canal
      const cv = estado.canal;
      grupoCanal.visible = cv > 0.01;
      partes.canal.material.uniforms.forca.value = cv;
      const mb = partes.bloco.material;
      const tr = cv < 0.999; if (mb.transparent !== tr) { mb.transparent = tr; mb.needsUpdate = true; }
      mb.opacity = cv;
    }
    // modo "seguir": a parte ativa se deforma na curva; haste, cabo e cursor (retos) vão na reta da
    // tangente da entrada; o resto (fratura, canal simulado) some
    const _mR = new THREE.Matrix4(); const _mY = new THREE.Matrix4();
    const ANCORAS_RETAS = {};
    function aplicarSeguindo() {
      pivo.rotation.y = 0; modelo.position.y = 0;
      const sTip = sPonta(); const rot = estado.rot;
      partes.parteAtiva.visible = true;
      ['restante', 'tampaRestante', 'fragmento', 'tampaFragmento'].forEach((k) => { partes[k].visible = false; });
      grupoCanal.visible = false;
      const d = deformaveis[0]; const g = d.malha.geometry;
      const chave = `s${sTip.toFixed(5)}|${rot.toFixed(5)}|${seg.versao}`;
      if (chave !== d.chave) {
        deformarSeguindo(d.P0, d.N0, g.attributes.position.array, g.attributes.normal.array, rot, sTip);
        g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true;
        d.chave = chave; d.sujo = true;
      }
      d.malha.rotation.y = 0; d.malha.position.y = 0; d.malha.frustumCulled = false;
      // parte reta: referencial da entrada (s ≤ 0): x → N1, y → −T, z → N2, origem C(0) + T·sTip
      const R = referencial(seg.tab, 0, { p: [0, 0, 0], t: [0, 0, 0], n1: [0, 0, 0], n2: [0, 0, 0] });
      _mR.set(R.n1[0], -R.t[0], R.n2[0], R.p[0] + R.t[0] * sTip,
        R.n1[1], -R.t[1], R.n2[1], R.p[1] + R.t[1] * sTip,
        R.n1[2], -R.t[2], R.n2[2], R.p[2] + R.t[2] * sTip,
        0, 0, 0, 1);
      reto.matrixAutoUpdate = false;
      reto.matrix.multiplyMatrices(_mR, _mY.makeRotationY(rot));
      reto.matrixWorldNeedsUpdate = true;
      // âncoras da parte ativa acompanham a curva
      Object.entries(ANCORAS_RETAS).forEach(([k, p]) => { if (ancoras[k]) ancoras[k].position.set(...pontoSeguindo(p[0], p[1], p[2], 0)); });
    }
    // seguir(curva, { profundidade, ct, recuo, acima }) · seguir(null) volta ao normal
    //   curva: [[x, y, z], …] da entrada ao forame, ou um canal do dente-36 (dente.canais.MV)
    //   ct: comprimento de trabalho (mm na curva, a partir da entrada); sem ct: comprimento − recuo
    //   recuo: mm antes do fim da curva (padrão 1; escolha de desenho, não número de aula)
    //   acima: mm acima da entrada onde a ponta fica com profundidade 0 (padrão 0)
    //   retoAte: mm do começo da curva que a lima não segue (funil da entrada; padrão 0,6)
    // Devolve { comprimento, ct, recuo, acima }.
    function seguir(curva, o = {}) {
      if (!curva) {
        if (seg) {
          seg = null; reto.matrixAutoUpdate = true; modelo.position.y = -CENTRO_Y;
          Object.entries(ANCORAS_RETAS).forEach(([k, p]) => { if (ancoras[k]) ancoras[k].position.set(...p); });
          const d = deformaveis[0]; d.chave = ''; d.malha.frustumCulled = true;
          if (d.sujo) { const g = d.malha.geometry; g.attributes.position.array.set(d.P0); g.attributes.normal.array.set(d.N0); g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; d.sujo = false; }
          aplicar();
        }
        return null;
      }
      const tab = prepararCurva(curva, o);
      const ct = clamp(o.ct ?? tab.L - (o.recuo ?? 1), 0, tab.L);
      if (ct > yHaste) console.warn(`[acervo] ${preset}: comprimento de trabalho (${ct.toFixed(1)} mm) passa da parte ativa: a haste reta entraria na curva`);
      ['ponta', 'd0', 'd16', 'parteAtiva', 'fratura'].forEach((k) => { if (ancoras[k] && !ANCORAS_RETAS[k]) ANCORAS_RETAS[k] = ancoras[k].position.toArray(); });
      seg = { tab, ct, acima: o.acima ?? 0, versao: (seg ? seg.versao : 0) + 1 };
      if (o.profundidade !== undefined) estado.profundidade = clamp(o.profundidade, 0, 1);
      ['curva', 'canal'].forEach((k) => { estado[k] = 0; });
      aplicar();
      return { comprimento: tab.L, ct, recuo: tab.L - ct, acima: seg.acima };
    }

    aplicar();

    // enquadramento sugerido por pose (centro e raio, mm, coordenadas do grupo)
    const yG = (y) => y - CENTRO_Y;
    function enquadramento(p) {
      const cx = grupoCanal.userData.caixa;
      const E = {
        inteira: { alvo: [0, 0, 0], raio: (L + HC) / 2 + 1 },
        ponta: { alvo: [0, yG(1.4), 0], raio: 2.2 },
        girando: { alvo: [0, yG(yD16 / 2), 0], raio: yD16 / 2 + 2 },
        reciprocando: { alvo: [0, yG(yD16 / 2), 0], raio: yD16 / 2 + 2 },
        curvada: { alvo: [(cx.x0 + cx.x1) / 2, yG((cx.y0 + cx.y1) / 2), 0], raio: (cx.y1 - cx.y0) / 2 + 2 },
        'curvada-girando': { alvo: [(cx.x0 + cx.x1) / 2, yG(sA * 0.7), 0], raio: sA + 1.5 },
        fraturada: { alvo: [ptoNoCanal(yF)[0], yG(yF + 1.2), 0], raio: 4.2 },
        fragmento: { alvo: [0.5, yG(yF), 0.3], raio: 3.6 },
      };
      return E[p] || E.inteira;
    }

    function dispose() { F.dispor(grupo); }
    let tri = 0; let vtx = 0;
    grupo.traverse((o) => { if (o.isMesh && o.geometry.index) { tri += o.geometry.index.count / 3; vtx += o.geometry.attributes.position.count; } });
    const medidas = {
      unidade: 'mm', fonte: ISO.fonte, tamanho: P.tamanho, conicidade: P.conicidade, D0, D16: D0 + P.conicidade * 16, diametroMaxParteAtiva: Dfim,
      diametroMax: Dmax, parteAtiva: Lc, comprimento: L, ponta: { comprimento: Number(Lt.toFixed(3)), anguloAlvo: ISO.angPonta, raioNariz: Number(RN.toFixed(3)), inicioCone: Number(YT.toFixed(3)) },
      secao: P.secao, arestas: SEC.arestas, passo: P.passo, helice: P.helice,
      anguloHelice: { D0: Number(anguloHelice(yD0).toFixed(1)), D16: Number(anguloHelice(yD16).toFixed(1)) },
      haste: 2 * Rh, cabo: P.cabo === 'manual' ? 'manual (plástico, cor ISO)' : 'contra-ângulo (haste de trava Ø 2,35 mm)', corIso,
      canal: { raio: CANAL.raio, angulo: CANAL.angulo, arco: Number(sA.toFixed(2)) }, fratura: { posicao: yF, tipo: torcao ? 'torcao' : 'flexao' },
      forma: 'desenhada: perfil da seção, passo da hélice, comprimento da ponta, saída da retífica, cabo, cursor (ver ficha.md)',
    };
    const info = { triangulos: tri, vertices: vtx, ms: Math.round(performance.now() - t0), aneis: ANEIS.length, pontosSecao: M };
    return {
      grupo, pivo, modelo, partes, materiais, ancoras, poses: POSES, estado, pose, atualizar, aplicar, dispose, info, medidas,
      enquadramento, centroY: CENTRO_Y, ocupado: () => anim.restante(),
      seguir, get seguindo() { return seg ? { comprimento: seg.tab.L, ct: seg.ct, acima: seg.acima, sPonta: sPonta() } : null; },
      pontoSeguindo: (x, y, z) => (seg ? pontoSeguindo(x, y, z) : [x, y - CENTRO_Y, z]),
      referencial: (s) => (seg ? referencial(seg.tab, s, { p: [0, 0, 0], t: [0, 0, 0], n1: [0, 0, 0], n2: [0, 0, 0] }) : null),
      internos: { raio, phiBase, ptoNoCanal, deformarPontos, sA, yF, ANEIS, SEC, yHaste, yD0, yD16 },
    };
  }

  A.objetos['lima-niti'] = {
    id: 'lima-niti',
    nome: 'Lima endodôntica de NiTi (rotatória/reciprocante)',
    presets: PRESETS, secoes: Object.keys(SECOES), iso: ISO,
    contorno,
    criar: (THREE, opts) => criarLima(THREE, opts, 'lima-niti'),
    criarLima,
  };
})(typeof window !== 'undefined' ? window : globalThis);
