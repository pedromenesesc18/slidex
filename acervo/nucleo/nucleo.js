/* Slidex · acervo 3D · núcleo
   Ferramentas comuns aos objetos do acervo (script clássico, sem import: abre do disco e sem rede).

   - SlidexAcervo.nucleo.sdf      funções de campo de distância (smin, smax, perfis, elipses…)
   - SlidexAcervo.nucleo.malhar   malha de um ou mais campos (surface nets adaptativo + projeção
                                  na superfície + normais do gradiente) — matemática pura, sem THREE
   - SlidexAcervo.nucleo.geometria(THREE, malha)  BufferGeometry a partir do resultado de malhar
   - SlidexAcervo.nucleo.campoDoCorte(...)        amostra os campos num plano (textura da tampa)
   - SlidexAcervo.nucleo.secao(...)               contornos 2D de um corte (QA com geometria.py)
   - SlidexAcervo.nucleo.ease / damp / clamp      animação

   Por que campo de distância: um dente (e quase todo objeto anatômico) é uma forma orgânica
   que se divide (coroa → raízes) e tem camadas aninhadas (esmalte ⊃ dentina ⊃ polpa). Com campos,
   cada camada nasce da externa por deslocamento (a dentina é o dente "encolhido" pela espessura do
   esmalte; o canal anda no MESMO eixo da raiz), as uniões ficam suaves (furca) e o corte é exato:
   a tampa do corte é o próprio campo amostrado no plano, não um desenho à parte. */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});

  // ---------------------------------------------------------------- matemática de campo
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const mix = (a, b, t) => a + (b - a) * t;
  const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  // União/interseção suaves (polinomiais): k = largura da concordância, em unidades do campo.
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  const smax = (a, b, k) => -smin(-a, -b, k);

  // Perfil suave por nós (Catmull-Rom monótono em x): perfil([[x0, v0], [x1, v1], …])(x).
  // Tabelado (passo fino) para ser barato dentro do campo, que roda milhões de vezes.
  function perfil(nos, passo = 0.01) {
    const n = nos.length;
    const xs = nos.map((p) => p[0]);
    const vs = nos.map((p) => p[1]);
    const asc = xs[n - 1] > xs[0];
    if (!asc) { xs.reverse(); vs.reverse(); }
    const tang = vs.map((v, i) => {
      if (i === 0) return (vs[1] - vs[0]) / (xs[1] - xs[0]);
      if (i === n - 1) return (vs[n - 1] - vs[n - 2]) / (xs[n - 1] - xs[n - 2]);
      return (vs[i + 1] - vs[i - 1]) / (xs[i + 1] - xs[i - 1]);
    });
    const avaliar = (x) => {
      if (x <= xs[0]) return vs[0] + tang[0] * (x - xs[0]);
      if (x >= xs[n - 1]) return vs[n - 1] + tang[n - 1] * (x - xs[n - 1]);
      let i = 0;
      while (x > xs[i + 1]) i++;
      const h = xs[i + 1] - xs[i];
      const t = (x - xs[i]) / h;
      const t2 = t * t; const t3 = t2 * t;
      return (2 * t3 - 3 * t2 + 1) * vs[i] + (t3 - 2 * t2 + t) * h * tang[i] + (-2 * t3 + 3 * t2) * vs[i + 1] + (t3 - t2) * h * tang[i + 1];
    };
    const x0 = xs[0]; const x1 = xs[n - 1];
    const N = Math.max(2, Math.ceil((x1 - x0) / passo) + 1);
    const tab = new Float64Array(N);
    for (let i = 0; i < N; i++) tab[i] = avaliar(x0 + ((x1 - x0) * i) / (N - 1));
    const esc = (N - 1) / (x1 - x0);
    const f = (x) => {
      if (x <= x0) return vs[0] + tang[0] * (x - x0);
      if (x >= x1) return vs[n - 1] + tang[n - 1] * (x - x1);
      const u = (x - x0) * esc; const i = Math.min(N - 2, u | 0); const t = u - i;
      return tab[i] + (tab[i + 1] - tab[i]) * t;
    };
    f.nos = nos;
    f.exato = avaliar;
    // derivada (tabelada): inclinação do perfil em x
    f.d = (x) => {
      const u = clamp((x - x0) * esc, 0, N - 1.001); const i = u | 0;
      return (tab[i + 1] - tab[i]) * esc;
    };
    return f;
  }

  // Distância aproximada a uma elipse (iq): boa perto da borda, sinal sempre certo.
  function elipse(u, v, a, b) {
    const k0 = Math.sqrt((u * u) / (a * a) + (v * v) / (b * b));
    if (k0 < 1e-9) return -Math.min(a, b);
    const k1 = Math.sqrt((u * u) / (a * a * a * a) + (v * v) / (b * b * b * b));
    return (k0 * (k0 - 1)) / k1;
  }
  // Superelipse de expoente 3 (|u/a|³ + |v/b|³ = 1): contorno "quadrado arredondado" de coroa.
  // Distância ≈ (r − 1)/|∇r| (correção de primeira ordem): exata na borda, sinal sempre certo.
  function superelipse3(u, v, a, b) {
    const p = Math.abs(u) / a; const q = Math.abs(v) / b;
    const s = p * p * p + q * q * q;
    if (s < 1e-12) return -Math.min(a, b);
    const r = Math.cbrt(s);
    const r2 = r * r;
    const gu = (p * p) / (r2 * a); const gv = (q * q) / (r2 * b);
    return (r - 1) / Math.max(1e-6, Math.sqrt(gu * gu + gv * gv));
  }
  // Distância 2D de um ponto a um segmento, e a uma polilinha [[x, z], …].
  function segmento(px, pz, ax, az, bx, bz) {
    const vx = bx - ax; const vz = bz - az;
    const t = clamp(((px - ax) * vx + (pz - az) * vz) / (vx * vx + vz * vz), 0, 1);
    const dx = px - ax - vx * t; const dz = pz - az - vz * t;
    return Math.sqrt(dx * dx + dz * dz);
  }
  function polilinha(px, pz, pts) {
    let d = Infinity;
    for (let i = 0; i < pts.length - 1; i++) d = Math.min(d, segmento(px, pz, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]));
    return d;
  }
  // Ruído de valor 3D suave (determinístico), amplitude ~[-1, 1]: microdetalhe de superfície.
  function hash3(i, j, k) {
    let h = (i * 374761393 + j * 668265263 + k * 1274126177) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) & 0xffff) / 32767.5 - 1;
  }
  function ruido3(x, y, z) {
    const i = Math.floor(x); const j = Math.floor(y); const k = Math.floor(z);
    const fx = x - i; const fy = y - j; const fz = z - k;
    const ux = fx * fx * (3 - 2 * fx); const uy = fy * fy * (3 - 2 * fy); const uz = fz * fz * (3 - 2 * fz);
    const l = (a, b, t) => a + (b - a) * t;
    return l(
      l(l(hash3(i, j, k), hash3(i + 1, j, k), ux), l(hash3(i, j + 1, k), hash3(i + 1, j + 1, k), ux), uy),
      l(l(hash3(i, j, k + 1), hash3(i + 1, j, k + 1), ux), l(hash3(i, j + 1, k + 1), hash3(i + 1, j + 1, k + 1), ux), uy),
      uz,
    );
  }

  // ---------------------------------------------------------------- malha: surface nets adaptativo
  // avaliar(x, y, z, out, so) preenche out[0..nCampos-1] (negativo = dentro); so = índice do único
  // campo pedido (pode pular o resto) ou undefined (todos). Uma avaliação dá todos os
  // campos (esmalte, dentina, polpa… partilham as contas). caixa = { min: [x,y,z], max: [x,y,z] }.
  // h = passo da malha fina (mm). Grade grossa (bloco × h) primeiro; só as células grossas perto de
  // alguma superfície são avaliadas no passo fino — o resto é interpolado (não tem superfície).
  // Depois: cada vértice é projetado na superfície (um passo de Newton) e a normal vem do gradiente
  // do campo (não da malha): reflexo limpo em superfície brilhante (esmalte, metal).
  // opcoes: { bloco: 4, margem: 1.6, projetar: true, campos: [índices a malhar], espessura: { campo, prof } }
  function malhar(avaliar, nCampos, caixa, h, opcoes = {}) {
    const t0 = (typeof performance !== 'undefined' ? performance : Date).now();
    const B = opcoes.bloco || 4;
    const margem = opcoes.margem || 1.6;
    const campos = opcoes.campos || Array.from({ length: nCampos }, (_, i) => i);
    const [x0, y0, z0] = caixa.min;
    const [x1, y1, z1] = caixa.max;
    const nx = Math.ceil((x1 - x0) / h) + 1;
    const ny = Math.ceil((y1 - y0) / h) + 1;
    const nz = Math.ceil((z1 - z0) / h) + 1;
    const cx = Math.ceil((nx - 1) / B) + 1;
    const cy = Math.ceil((ny - 1) / B) + 1;
    const cz = Math.ceil((nz - 1) / B) + 1;
    const H = B * h;
    const out = new Float64Array(nCampos);
    let avaliacoes = 0;
    const av = (x, y, z, so) => { avaliacoes++; avaliar(x, y, z, out, so); return out; };

    // grade grossa
    const C = campos.map(() => new Float32Array(cx * cy * cz));
    const ig = (i, j, k) => (j * cx + i) * cz + k;
    for (let j = 0; j < cy; j++) for (let i = 0; i < cx; i++) for (let k = 0; k < cz; k++) {
      const o = av(x0 + i * H, y0 + j * H, z0 + k * H);
      campos.forEach((f, n) => { C[n][ig(i, j, k)] = o[f]; });
    }
    // células grossas perto de uma superfície (de qualquer campo), dilatadas em 1
    const ncx = cx - 1; const ncy = cy - 1; const ncz = cz - 1;
    const ic = (i, j, k) => (j * ncx + i) * ncz + k;
    const perto = new Uint8Array(ncx * ncy * ncz);
    const lim = H * Math.sqrt(3) * margem;
    for (let j = 0; j < ncy; j++) for (let i = 0; i < ncx; i++) for (let k = 0; k < ncz; k++) {
      let p = 0;
      for (let n = 0; n < campos.length && !p; n++) {
        let mn = Infinity; let neg = 0; let pos = 0;
        for (let c = 0; c < 8; c++) {
          const v = C[n][ig(i + (c & 1), j + ((c >> 1) & 1), k + ((c >> 2) & 1))];
          if (v < 0) neg++; else pos++;
          mn = Math.min(mn, Math.abs(v));
        }
        if ((neg && pos) || mn < lim) p = 1;
      }
      perto[ic(i, j, k)] = p;
    }
    // Numa célula perto, o ponto fino só é avaliado se o valor interpolado da grade grossa estiver
    // perto de zero em algum campo (faixa estreita); longe disso a interpolação basta (o sinal é
    // certo e a projeção de Newton corrige a posição do vértice).
    const limiarFino = opcoes.limiarFino || h * 2.6 + 0.12;
    const interp = new Float64Array(campos.length);

    // fatias finas: valores de cada campo na fatia j (nx × nz)
    const NF = campos.length;
    const fatia = () => campos.map(() => new Float32Array(nx * nz));
    const preencher = (j, V) => {
      const y = y0 + j * h;
      const cj = Math.min(ncy - 1, Math.floor(j / B));
      const ty = (j - cj * B) / B;
      for (let i = 0; i < nx; i++) {
        const ci = Math.min(ncx - 1, Math.floor(i / B));
        const tx = (i - ci * B) / B;
        const x = x0 + i * h;
        for (let k = 0; k < nz; k++) {
          const ck = Math.min(ncz - 1, Math.floor(k / B));
          const idx = i * nz + k;
          const near = perto[ic(ci, cj, ck)];
          if (!near) {
            // longe de toda superfície: basta o sinal (o canto da célula grossa tem o mesmo)
            const g0 = ig(ci, cj, ck);
            for (let n = 0; n < NF; n++) V[n][idx] = C[n][g0];
            continue;
          }
          const tz = (k - ck * B) / B;
          {
            let longe = true;
            for (let n = 0; n < NF; n++) {
              const G = C[n];
              const c000 = G[ig(ci, cj, ck)]; const c100 = G[ig(ci + 1, cj, ck)];
              const c010 = G[ig(ci, cj + 1, ck)]; const c110 = G[ig(ci + 1, cj + 1, ck)];
              const c001 = G[ig(ci, cj, ck + 1)]; const c101 = G[ig(ci + 1, cj, ck + 1)];
              const c011 = G[ig(ci, cj + 1, ck + 1)]; const c111 = G[ig(ci + 1, cj + 1, ck + 1)];
              const a0 = c000 + (c100 - c000) * tx; const a1 = c010 + (c110 - c010) * tx;
              const b0 = c001 + (c101 - c001) * tx; const b1 = c011 + (c111 - c011) * tx;
              const val = (a0 + (a1 - a0) * ty) + ((b0 + (b1 - b0) * ty) - (a0 + (a1 - a0) * ty)) * tz;
              interp[n] = val;
              if (Math.abs(val) < limiarFino) longe = false;
            }
            if (!longe) {
              const o = av(x, y, z0 + k * h);
              for (let n = 0; n < NF; n++) V[n][idx] = o[campos[n]];
            } else {
              for (let n = 0; n < NF; n++) V[n][idx] = interp[n];
            }
          }
        }
      }
    };

    // surface nets por campo, fatia a fatia
    const res = campos.map(() => ({ pos: [], tri: [] }));
    const ncellXZ = (nx - 1) * (nz - 1);
    const cel = campos.map(() => [new Int32Array(ncellXZ).fill(-1), new Int32Array(ncellXZ).fill(-1)]);
    const EDGES = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    const OFF = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]];
    let A0 = fatia(); let A1 = fatia();
    preencher(0, A0);
    const v = new Float64Array(8);
    const quad = (r, a, b, c, d, inverter) => {
      if (a < 0 || b < 0 || c < 0 || d < 0) return;
      if (inverter) r.tri.push(a, d, c, a, c, b);
      else r.tri.push(a, b, c, a, c, d);
    };
    for (let j = 0; j < ny - 1; j++) {
      preencher(j + 1, A1);
      const y = y0 + j * h;
      for (let n = 0; n < NF; n++) {
        const r = res[n];
        const cur = cel[n][j & 1];
        const ant = cel[n][(j + 1) & 1];
        cur.fill(-1);
        const P = A0[n]; const Q = A1[n];
        const cjj = Math.min(ncy - 1, Math.floor(j / B));
        for (let i = 0; i < nx - 1; i++) {
          const cii = Math.min(ncx - 1, Math.floor(i / B));
          for (let k = 0; k < nz - 1; k++) {
            if (!perto[ic(cii, cjj, Math.min(ncz - 1, Math.floor(k / B)))]) continue;
            const b0 = i * nz + k;
            v[0] = P[b0]; v[1] = P[b0 + nz]; v[2] = Q[b0]; v[3] = Q[b0 + nz];
            v[4] = P[b0 + 1]; v[5] = P[b0 + nz + 1]; v[6] = Q[b0 + 1]; v[7] = Q[b0 + nz + 1];
            let mask = 0;
            for (let c = 0; c < 8; c++) if (v[c] < 0) mask |= 1 << c;
            if (mask === 0 || mask === 255) continue;
            let sx = 0; let sy = 0; let sz = 0; let m = 0;
            for (let e = 0; e < 12; e++) {
              const [p, q] = EDGES[e];
              const ap = v[p] < 0; const aq = v[q] < 0;
              if (ap === aq) continue;
              const t = v[p] / (v[p] - v[q]);
              sx += OFF[p][0] + (OFF[q][0] - OFF[p][0]) * t;
              sy += OFF[p][1] + (OFF[q][1] - OFF[p][1]) * t;
              sz += OFF[p][2] + (OFF[q][2] - OFF[p][2]) * t;
              m++;
            }
            const id = r.pos.length / 3;
            r.pos.push(x0 + (i + sx / m) * h, y + (sy / m) * h, z0 + (k + sz / m) * h);
            const ci = i * (nz - 1) + k;
            cur[ci] = id;
            // faces nas arestas do canto mínimo desta célula (as outras células da aresta já existem)
            const dentro0 = v[0] < 0;
            // aresta em x (canto → +x): células (i, j-1|j, k-1|k)
            if (j > 0 && k > 0 && (v[0] < 0) !== (v[1] < 0)) {
              quad(r, ant[ci - 1], cur[ci - 1], cur[ci], ant[ci], !dentro0);
            }
            // aresta em z: células (i-1|i, j-1|j, k)
            if (j > 0 && i > 0 && (v[0] < 0) !== (v[4] < 0)) {
              quad(r, ant[ci - (nz - 1)], ant[ci], cur[ci], cur[ci - (nz - 1)], !dentro0);
            }
            // aresta em y: células (i-1|i, j, k-1|k)
            if (i > 0 && k > 0 && (v[0] < 0) !== (v[2] < 0)) {
              quad(r, cur[ci - (nz - 1) - 1], cur[ci - 1], cur[ci], cur[ci - (nz - 1)], !dentro0);
            }
          }
        }
      }
      const tmp = A0; A0 = A1; A1 = tmp;
    }

    // projeção na superfície + normais do gradiente (tetraedro de iq: 4 avaliações)
    const eps = h * 0.35;
    const K = [[1, -1, -1], [-1, -1, 1], [-1, 1, -1], [1, 1, 1]];
    const malhas = campos.map((f, n) => {
      const pos = new Float32Array(res[n].pos);
      const nor = new Float32Array(pos.length);
      const cav = opcoes.cavidade && (!opcoes.cavidade.campos || opcoes.cavidade.campos.includes(f)) ? new Float32Array(pos.length / 3) : null;
      const esp = opcoes.espessura && (!opcoes.espessura.campos || opcoes.espessura.campos.includes(f)) ? new Float32Array(pos.length / 3) : null;
      for (let vi = 0; vi < pos.length; vi += 3) {
        let x = pos[vi]; let y = pos[vi + 1]; let z = pos[vi + 2];
        let gx = 0; let gy = 0; let gz = 0;
        for (let q = 0; q < 4; q++) {
          const d = av(x + K[q][0] * eps, y + K[q][1] * eps, z + K[q][2] * eps, f)[f];
          gx += K[q][0] * d; gy += K[q][1] * d; gz += K[q][2] * d;
        }
        const gl = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1;
        gx /= gl; gy /= gl; gz /= gl;
        if (opcoes.projetar !== false) {
          // Newton: p ← p − n·d/|∇d| (|∇d| = gl/(4·eps)), limitado a meio passo da grade
          const d = av(x, y, z, f)[f];
          const passo = clamp(d / Math.max(gl / (4 * eps), 0.2), -h * 0.75, h * 0.75);
          x -= gx * passo; y -= gy * passo; z -= gz * passo;
        }
        pos[vi] = x; pos[vi + 1] = y; pos[vi + 2] = z;
        nor[vi] = gx; nor[vi + 1] = gy; nor[vi + 2] = gz;
        if (cav) {
          // cavidade (oclusão ambiente "assada"): quanto do espaço logo fora do vértice já é dente
          // (sulco, fosseta, furca). 0 aberto · 1 fundo. Vale nas duas qualidades (sem AO de tela).
          const C = opcoes.cavidade; const cf = C.campo ?? 0;
          let o = 0; let wsum = 0;
          (C.raios || [0.25, 0.8]).forEach((r, q) => {
            const d = av(x + gx * r, y + gy * r, z + gz * r, cf)[cf];
            const w = 1 / (q + 1);
            o += w * clamp(1 - d / r, 0, 1); wsum += w;
          });
          cav[vi / 3] = o / wsum;
        }
        if (esp) {
          // espessura local ≈ quanto do campo continua "dentro" a prof mm para dentro (0 fino · 1 grosso)
          const prof = opcoes.espessura.prof || 1.5;
          const cf = opcoes.espessura.campo ?? f;
          const d = av(x - gx * prof, y - gy * prof, z - gz * prof, cf)[cf];
          esp[vi / 3] = clamp(-d / prof, 0, 1);
        }
      }
      // orientação: a face aponta para fora (concorda com o gradiente)
      const tri = res[n].tri;
      const idx = pos.length / 3 > 65535 ? new Uint32Array(tri.length) : new Uint16Array(tri.length);
      for (let t = 0; t < tri.length; t += 3) {
        let a = tri[t]; let b = tri[t + 1]; let c = tri[t + 2];
        const ax = pos[3 * a]; const ay = pos[3 * a + 1]; const az = pos[3 * a + 2];
        const ux = pos[3 * b] - ax; const uy = pos[3 * b + 1] - ay; const uz = pos[3 * b + 2] - az;
        const wx = pos[3 * c] - ax; const wy = pos[3 * c + 1] - ay; const wz = pos[3 * c + 2] - az;
        const fx = uy * wz - uz * wy; const fy = uz * wx - ux * wz; const fz = ux * wy - uy * wx;
        const mx = nor[3 * a] + nor[3 * b] + nor[3 * c];
        const my = nor[3 * a + 1] + nor[3 * b + 1] + nor[3 * c + 1];
        const mz = nor[3 * a + 2] + nor[3 * b + 2] + nor[3 * c + 2];
        if (fx * mx + fy * my + fz * mz < 0) { const s = b; b = c; c = s; }
        idx[t] = a; idx[t + 1] = b; idx[t + 2] = c;
      }
      return { campo: f, posicoes: pos, normais: nor, indices: idx, espessura: esp, cavidade: cav };
    });
    const t1 = (typeof performance !== 'undefined' ? performance : Date).now();
    return { malhas, avaliacoes, ms: t1 - t0, grade: [nx, ny, nz], passo: h };
  }

  // BufferGeometry de uma malha de malhar().
  function geometria(THREE, m) {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(m.posicoes, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(m.normais, 3));
    if (m.espessura) g.setAttribute('espessura', new THREE.BufferAttribute(m.espessura, 1));
    if (m.cavidade) g.setAttribute('cavidade', new THREE.BufferAttribute(m.cavidade, 1));
    g.setIndex(new THREE.BufferAttribute(m.indices, 1));
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return g;
  }

  // ---------------------------------------------------------------- cortes
  // Um plano de corte: origem o, normal n e dois eixos u, v no plano (u × v = n), tudo em mm.
  function plano(o, n, uDica = [0, 1, 0]) {
    const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const N = norm(n);
    let U = cross(uDica, N);
    if (Math.hypot(...U) < 1e-6) U = cross([1, 0, 0], N);
    U = norm(U);
    const V = cross(N, U);
    return { o: o.slice(), n: N, u: U, v: V };
  }
  // Amostra os campos no plano: ret = [u0, u1] × [v0, v1] (mm, coordenadas do plano), passo mm.
  // Devolve Float32Array RGBA (até 4 campos por texel) + dimensões, para uma DataTexture.
  function campoDoCorte(avaliar, nCampos, pl, ret, passo, quais = [0, 1, 2, 3]) {
    const [u0, u1, v0, v1] = ret;
    const w = Math.ceil((u1 - u0) / passo) + 1;
    const hgt = Math.ceil((v1 - v0) / passo) + 1;
    const dados = new Float32Array(w * hgt * 4);
    const out = new Float64Array(nCampos);
    for (let j = 0; j < hgt; j++) {
      const vv = v0 + ((v1 - v0) * j) / (hgt - 1);
      for (let i = 0; i < w; i++) {
        const uu = u0 + ((u1 - u0) * i) / (w - 1);
        const x = pl.o[0] + pl.u[0] * uu + pl.v[0] * vv;
        const y = pl.o[1] + pl.u[1] * uu + pl.v[1] * vv;
        const z = pl.o[2] + pl.u[2] * uu + pl.v[2] * vv;
        avaliar(x, y, z, out);
        const o = (j * w + i) * 4;
        for (let c = 0; c < 4; c++) dados[o + c] = quais[c] == null ? 0 : out[quais[c]];
      }
    }
    return { dados, largura: w, altura: hgt, ret, passo };
  }

  // Contornos 2D (marching squares) de um campo amostrado (para o QA com scripts/geometria.py).
  // grade: Float32Array w × h, valores; devolve anéis [[x, y], …] em índices de grade.
  function contornos(grade, w, hgt, limiar = 0) {
    const segs = [];
    const val = (i, j) => grade[j * w + i] - limiar;
    const interp = (ax, ay, va, bx, by, vb) => { const t = va / (va - vb); return [ax + (bx - ax) * t, ay + (by - ay) * t]; };
    for (let j = 0; j < hgt - 1; j++) for (let i = 0; i < w - 1; i++) {
      const a = val(i, j); const b = val(i + 1, j); const c = val(i + 1, j + 1); const d = val(i, j + 1);
      const pts = [];
      if ((a < 0) !== (b < 0)) pts.push(interp(i, j, a, i + 1, j, b));
      if ((b < 0) !== (c < 0)) pts.push(interp(i + 1, j, b, i + 1, j + 1, c));
      if ((c < 0) !== (d < 0)) pts.push(interp(i + 1, j + 1, c, i, j + 1, d));
      if ((d < 0) !== (a < 0)) pts.push(interp(i, j + 1, d, i, j, a));
      if (pts.length === 2) segs.push(pts);
      else if (pts.length === 4) { segs.push([pts[0], pts[1]]); segs.push([pts[2], pts[3]]); }
    }
    // encadeia segmentos em anéis
    const key = (p) => `${p[0].toFixed(4)},${p[1].toFixed(4)}`;
    const mapa = new Map();
    segs.forEach((s, i) => { [0, 1].forEach((e) => { const k = key(s[e]); if (!mapa.has(k)) mapa.set(k, []); mapa.get(k).push([i, e]); }); });
    const usado = new Uint8Array(segs.length);
    const aneis = [];
    for (let i = 0; i < segs.length; i++) {
      if (usado[i]) continue;
      usado[i] = 1;
      const anel = [segs[i][0], segs[i][1]];
      let fim = segs[i][1];
      for (;;) {
        const viz = (mapa.get(key(fim)) || []).find(([s]) => !usado[s]);
        if (!viz) break;
        usado[viz[0]] = 1;
        fim = segs[viz[0]][1 - viz[1]];
        anel.push(fim);
      }
      if (anel.length > 8) aneis.push(anel);
    }
    return aneis;
  }

  // Divide uma malha (de malhar) por um plano: { neg, pos } — geometria de verdade, sem
  // clippingPlanes (que os passes de AO, profundidade e sombra não respeitam). pl = plano(); a
  // distância é (p − o)·n. Vértices novos na aresta cortada interpolam normal e espessura.
  function dividir(m, pl) {
    const P = m.posicoes; const Nn = m.normais; const E = m.espessura; const Cv = m.cavidade; const I = m.indices;
    const nv = P.length / 3;
    const s = new Float32Array(nv);
    for (let i = 0; i < nv; i++) s[i] = (P[3 * i] - pl.o[0]) * pl.n[0] + (P[3 * i + 1] - pl.o[1]) * pl.n[1] + (P[3 * i + 2] - pl.o[2]) * pl.n[2];
    const lados = [0, 1].map(() => ({ pos: [], nor: [], esp: [], cav: [], tri: [], mapa: new Map(), novos: new Map() }));
    const vert = (L, i) => {
      let k = L.mapa.get(i);
      if (k === undefined) {
        k = L.pos.length / 3;
        L.pos.push(P[3 * i], P[3 * i + 1], P[3 * i + 2]);
        L.nor.push(Nn[3 * i], Nn[3 * i + 1], Nn[3 * i + 2]);
        if (E) L.esp.push(E[i]);
        if (Cv) L.cav.push(Cv[i]);
        L.mapa.set(i, k);
      }
      return k;
    };
    const corte = (L, a, b) => {
      const chave = a < b ? `${a}_${b}` : `${b}_${a}`;
      let k = L.novos.get(chave);
      if (k === undefined) {
        const t = s[a] / (s[a] - s[b]);
        k = L.pos.length / 3;
        for (let c = 0; c < 3; c++) L.pos.push(P[3 * a + c] + (P[3 * b + c] - P[3 * a + c]) * t);
        let nx = Nn[3 * a] + (Nn[3 * b] - Nn[3 * a]) * t; let ny = Nn[3 * a + 1] + (Nn[3 * b + 1] - Nn[3 * a + 1]) * t; let nz = Nn[3 * a + 2] + (Nn[3 * b + 2] - Nn[3 * a + 2]) * t;
        const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        L.nor.push(nx, ny, nz);
        if (E) L.esp.push(E[a] + (E[b] - E[a]) * t);
        if (Cv) L.cav.push(Cv[a] + (Cv[b] - Cv[a]) * t);
        L.novos.set(chave, k);
      }
      return k;
    };
    for (let t = 0; t < I.length; t += 3) {
      const v = [I[t], I[t + 1], I[t + 2]];
      const lado = v.map((i) => (s[i] >= 0 ? 1 : 0));
      const soma = lado[0] + lado[1] + lado[2];
      if (soma === 0 || soma === 3) { const L = lados[soma ? 1 : 0]; L.tri.push(vert(L, v[0]), vert(L, v[1]), vert(L, v[2])); continue; }
      // gira para que v[0] seja o vértice sozinho no seu lado
      const so = soma === 1 ? 1 : 0;
      let r = lado.indexOf(so);
      const a = v[r]; const b = v[(r + 1) % 3]; const c = v[(r + 2) % 3];
      const La = lados[so]; const Lb = lados[1 - so];
      const ab = [corte(La, a, b), corte(Lb, a, b)]; const ac = [corte(La, a, c), corte(Lb, a, c)];
      La.tri.push(vert(La, a), ab[0], ac[0]);
      Lb.tri.push(ab[1], vert(Lb, b), vert(Lb, c));
      Lb.tri.push(ab[1], vert(Lb, c), ac[1]);
    }
    const fim = (L) => {
      const pos = new Float32Array(L.pos);
      return {
        campo: m.campo, posicoes: pos, normais: new Float32Array(L.nor), espessura: E ? new Float32Array(L.esp) : null, cavidade: Cv ? new Float32Array(L.cav) : null,
        indices: pos.length / 3 > 65535 ? new Uint32Array(L.tri) : new Uint16Array(L.tri),
      };
    };
    return { neg: fim(lados[0]), pos: fim(lados[1]) };
  }

  // ---------------------------------------------------------------- animação
  const ease = (x) => { x = clamp(x, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const easeOut = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  const damp = (x, alvo, tau, dt) => alvo + (x - alvo) * Math.exp(-dt / Math.max(tau, 1e-4));

  A.nucleo = {
    sdf: { clamp, mix, smoothstep, smin, smax, perfil, elipse, superelipse3, segmento, polilinha, ruido3 },
    malhar, geometria, plano, campoDoCorte, contornos, dividir, ease, easeOut, damp, clamp, mix, smoothstep,
  };
})(typeof window !== 'undefined' ? window : globalThis);
