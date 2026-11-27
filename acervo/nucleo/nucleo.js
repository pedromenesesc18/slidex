/* Slidex · acervo 3D · núcleo
   Ferramentas comuns aos objetos do acervo (script clássico, sem import: abre do disco e sem rede).

   - SlidexAcervo.nucleo.sdf      funções de campo de distância (smin, smax, perfis, elipses…)
   - SlidexAcervo.nucleo.malhar   malha de um ou mais campos (surface nets adaptativo + projeção
                                  na superfície + normais do gradiente) — matemática pura, sem THREE
   - SlidexAcervo.nucleo.geometria(THREE, malha)  BufferGeometry a partir do resultado de malhar
   - SlidexAcervo.nucleo.campoDoCorte(...)        amostra os campos num plano (textura da tampa)
   - SlidexAcervo.nucleo.secao(...)               contornos 2D de um corte (QA com geometria.py)
   - SlidexAcervo.nucleo.ease / damp / clamp      animação
   - (versão 2) cache da malha — veja "cache da malha" abaixo:
       malhar(...)                 mesma assinatura e resultado de antes; procura a malha na memória,
                                   embutida (.malha.js pré-gerado) ou no IndexedDB antes de gerar
       malharPassos(...)           o mesmo trabalho como function* (fatias; não trava a tela)
       malharAssincrono(def)       Promise; gera em Web Workers (objeto com `fonte`) ou fatiado
       dadosCache(chave, gerar)    o mesmo cache para outros dados (volume de voxels…)
       cache.{impressao, estat, limpar, registrar, preCarga}; ?semcache na URL desliga tudo
       dividir(m, { valores })     divide também por um escalar por vértice (ex.: altura da JAC)
   - SlidexAcervo.nucleo.trilho(curva, { retoAte, suavizar, passo, n1 })
                                  curva 3D (linha central de um canal…) com referencial que não
                                  torce: comprimento, em(s) → { p, t, n1, n2 }, ponto(s, x, z, rot),
                                  sPonta(profundidade, ct, acima), deformar(P0, N0, Pd, Nd,
                                  { sPonta, rot, y0 }) (peça reta de eixo +y → ao longo da curva),
                                  matrizReta(sPonta), maisProximo(p). Matemática pura, sem THREE;
                                  detalhes junto da função. Usado pela lima-niti (seguir) e por
                                  tudo o que entra num canal (cone, espaçador, agulha, obturação).

   Por que campo de distância: um dente (e quase todo objeto anatômico) é uma forma orgânica
   que se divide (coroa → raízes) e tem camadas aninhadas (esmalte ⊃ dentina ⊃ polpa). Com campos,
   cada camada nasce da externa por deslocamento (a dentina é o dente "encolhido" pela espessura do
   esmalte; o canal anda no MESMO eixo da raiz), as uniões ficam suaves (furca) e o corte é exato:
   a tampa do corte é o próprio campo amostrado no plano, não um desenho à parte. */
function nucleo(raiz) {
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
  function* malharPassos(avaliar, nCampos, caixa, h, opcoes = {}) {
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
    for (let j = 0; j < cy; j++) {
      for (let i = 0; i < cx; i++) for (let k = 0; k < cz; k++) {
        const o = av(x0 + i * H, y0 + j * H, z0 + k * H);
        for (let n = 0; n < campos.length; n++) C[n][ig(i, j, k)] = o[campos[n]];
      }
      yield;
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
      yield;
    }

    // projeção na superfície + normais do gradiente (tetraedro de iq: 4 avaliações)
    const eps = h * 0.35;
    const K = [[1, -1, -1], [-1, -1, 1], [-1, 1, -1], [1, 1, 1]];
    const malhas = [];
    for (let n = 0; n < campos.length; n++) {
      const f = campos[n];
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
        if ((vi & 8191) === 0) yield;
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
      malhas.push({ campo: f, posicoes: pos, normais: nor, indices: idx, espessura: esp, cavidade: cav });
    }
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
  // (com cache: o mesmo corte do mesmo campo não é amostrado de novo — veja "cache da malha")
  function campoDoCorte(avaliar, nCampos, pl, ret, passo, quais = [0, 1, 2, 3]) {
    if (!A.nucleo || !A.nucleo.cache || A.nucleo.cache.desligado) return campoDoCorteBruto(avaliar, nCampos, pl, ret, passo, quais);
    const cantos = [[ret[0], ret[2]], [ret[1], ret[2]], [ret[0], ret[3]], [ret[1], ret[3]]].map(([u, v]) => [0, 1, 2].map((c) => pl.o[c] + pl.u[c] * u + pl.v[c] * v));
    const caixa = { min: [0, 1, 2].map((c) => Math.min(...cantos.map((p) => p[c]))), max: [0, 1, 2].map((c) => Math.max(...cantos.map((p) => p[c])) + 1e-3) };
    const r = A.nucleo.dadosCache({ campo: avaliar, nCampos, caixa, extra: { corte: [pl.o, pl.n, pl.u, pl.v], ret, passo, quais } }, function* () {
      const c = campoDoCorteBruto(avaliar, nCampos, pl, ret, passo, quais);
      return { meta: { tipo: 'corte', largura: c.largura, altura: c.altura }, arrays: [{ dados: c.dados, enc: 5 }] };
    }, { sincrono: true });
    return { dados: r.arrays[0], largura: r.meta.largura, altura: r.meta.altura, ret, passo, cache: r.cache };
  }
  function campoDoCorteBruto(avaliar, nCampos, pl, ret, passo, quais = [0, 1, 2, 3]) {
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

  // Divide uma malha (de malhar) por um plano: { neg, pos } (ou por um escalar por vértice:
  // pl = { valores: Float32Array(nVértices) }, corte onde o valor passa por 0) — geometria de verdade, sem
  // clippingPlanes (que os passes de AO, profundidade e sombra não respeitam). pl = plano(); a
  // distância é (p − o)·n. Vértices novos na aresta cortada interpolam normal e espessura.
  function dividir(m, pl) {
    const P = m.posicoes; const Nn = m.normais; const E = m.espessura; const Cv = m.cavidade; const I = m.indices;
    const nv = P.length / 3;
    const s = new Float32Array(nv);
    if (pl.valores) s.set(pl.valores);   // divisão por um escalar por vértice (ex.: altura acima da JAC)
    else for (let i = 0; i < nv; i++) s[i] = (P[3 * i] - pl.o[0]) * pl.n[0] + (P[3 * i + 1] - pl.o[1]) * pl.n[1] + (P[3 * i + 2] - pl.o[2]) * pl.n[2];
    // arrays tipados que crescem (sem push nem Map de texto: ~8× mais rápido que a versão 1)
    const cresce = (T, n) => ({ a: new T(Math.max(16, n)), n: 0 });
    const por = (b, k) => { if (b.n + k > b.a.length) { const na = new b.a.constructor(Math.max(b.a.length * 2, b.n + k)); na.set(b.a.subarray(0, b.n)); b.a = na; } };
    const lados = [0, 1].map(() => ({
      pos: cresce(Float32Array, nv * 1.8), nor: cresce(Float32Array, nv * 1.8), esp: cresce(Float32Array, E ? nv * 0.6 : 0), cav: cresce(Float32Array, Cv ? nv * 0.6 : 0),
      tri: cresce(Uint32Array, I.length * 0.6), mapa: new Int32Array(nv).fill(-1), novos: new Map(), nv: 0,
    }));
    const vert = (L, i) => {
      let k = L.mapa[i];
      if (k < 0) {
        k = L.nv++;
        por(L.pos, 3); L.pos.a[L.pos.n++] = P[3 * i]; L.pos.a[L.pos.n++] = P[3 * i + 1]; L.pos.a[L.pos.n++] = P[3 * i + 2];
        por(L.nor, 3); L.nor.a[L.nor.n++] = Nn[3 * i]; L.nor.a[L.nor.n++] = Nn[3 * i + 1]; L.nor.a[L.nor.n++] = Nn[3 * i + 2];
        if (E) { por(L.esp, 1); L.esp.a[L.esp.n++] = E[i]; }
        if (Cv) { por(L.cav, 1); L.cav.a[L.cav.n++] = Cv[i]; }
        L.mapa[i] = k;
      }
      return k;
    };
    const corte = (L, a, b) => {
      const chave = a < b ? a * nv + b : b * nv + a;
      let k = L.novos.get(chave);
      if (k === undefined) {
        const t = s[a] / (s[a] - s[b]);
        k = L.nv++;
        por(L.pos, 3);
        for (let c = 0; c < 3; c++) L.pos.a[L.pos.n++] = P[3 * a + c] + (P[3 * b + c] - P[3 * a + c]) * t;
        let nx = Nn[3 * a] + (Nn[3 * b] - Nn[3 * a]) * t; let ny = Nn[3 * a + 1] + (Nn[3 * b + 1] - Nn[3 * a + 1]) * t; let nz = Nn[3 * a + 2] + (Nn[3 * b + 2] - Nn[3 * a + 2]) * t;
        const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
        por(L.nor, 3); L.nor.a[L.nor.n++] = nx; L.nor.a[L.nor.n++] = ny; L.nor.a[L.nor.n++] = nz;
        if (E) { por(L.esp, 1); L.esp.a[L.esp.n++] = E[a] + (E[b] - E[a]) * t; }
        if (Cv) { por(L.cav, 1); L.cav.a[L.cav.n++] = Cv[a] + (Cv[b] - Cv[a]) * t; }
        L.novos.set(chave, k);
      }
      return k;
    };
    const tri = (L, a, b, c) => { por(L.tri, 3); L.tri.a[L.tri.n++] = a; L.tri.a[L.tri.n++] = b; L.tri.a[L.tri.n++] = c; };
    const v = [0, 0, 0]; const lado = [0, 0, 0];
    for (let t = 0; t < I.length; t += 3) {
      v[0] = I[t]; v[1] = I[t + 1]; v[2] = I[t + 2];
      lado[0] = s[v[0]] >= 0 ? 1 : 0; lado[1] = s[v[1]] >= 0 ? 1 : 0; lado[2] = s[v[2]] >= 0 ? 1 : 0;
      const soma = lado[0] + lado[1] + lado[2];
      if (soma === 0 || soma === 3) { const L = lados[soma ? 1 : 0]; tri(L, vert(L, v[0]), vert(L, v[1]), vert(L, v[2])); continue; }
      // gira para que v[0] seja o vértice sozinho no seu lado
      const so = soma === 1 ? 1 : 0;
      const r = lado.indexOf(so);
      const a = v[r]; const b = v[(r + 1) % 3]; const c = v[(r + 2) % 3];
      const La = lados[so]; const Lb = lados[1 - so];
      const ab0 = corte(La, a, b); const ab1 = corte(Lb, a, b); const ac0 = corte(La, a, c); const ac1 = corte(Lb, a, c);
      tri(La, vert(La, a), ab0, ac0);
      tri(Lb, ab1, vert(Lb, b), vert(Lb, c));
      tri(Lb, ab1, vert(Lb, c), ac1);
    }
    const fim = (L) => {
      const pos = L.pos.a.slice(0, L.pos.n); const n = L.tri.n;
      const indices = pos.length / 3 > 65535 ? L.tri.a.slice(0, n) : Uint16Array.from(L.tri.a.subarray(0, n));
      return {
        campo: m.campo, posicoes: pos, normais: L.nor.a.slice(0, L.nor.n), espessura: E ? L.esp.a.slice(0, L.esp.n) : null, cavidade: Cv ? L.cav.a.slice(0, L.cav.n) : null,
        indices,
      };
    };
    return { neg: fim(lados[0]), pos: fim(lados[1]) };
  }

  // =====================================================================================
  // ---------------------------------------------------------------- cache da malha
  // =====================================================================================
  // Malhar um objeto de campo custa 1–4 s de CPU (o 36: ~1,6 s padrão, ~4 s ultra). Para não
  // travar a abertura do deck, malhar() procura o resultado, nesta ordem:
  //   1. memória (mesma página: o mesmo dente criado de novo);
  //   2. malha EMBUTIDA, pré-gerada (ferramentas/pregerar-malha.mjs → um .js que registra
  //      SlidexAcervo.malhasEmbutidas[chave]); abre do disco e vai junto no HTML único;
  //   3. IndexedDB do navegador (o que este computador já gerou numa abertura anterior; lido
  //      em segundo plano assim que o núcleo carrega — a malha síncrona só o acha se a leitura
  //      terminar antes de a cena pedir; a versão assíncrona sempre o acha);
  //   4. gera (e guarda na memória e, em segundo plano, no IndexedDB).
  // A CHAVE é a impressão digital do campo: o texto da função + caixa, passo e opções + os
  // valores do campo em 384 pontos fixos da caixa. Mudou a anatomia (um nó de perfil, uma
  // cúspide), mudam os valores → chave nova → a malha velha nunca é servida no lugar.
  // ?semcache na URL (ou opcoes.cache = false) desliga tudo (gera sempre).
  // Formato compacto: posições em 16 bits na caixa da malha (< 1 µm num dente), normais em
  // octaedro de 16 bits, espessura/cavidade em 8 bits, índices em delta + varint, e o pacote
  // inteiro em deflate (descompactado aqui mesmo, em JS síncrono: inflar()).
  const FORMATO = 'sxm1';
  const agora = () => (typeof performance !== 'undefined' ? performance : Date).now();
  const emJanela = typeof window !== 'undefined' && typeof document !== 'undefined';
  const semCache = emJanela && typeof location !== 'undefined' && /[?&]semcache\b/.test(location.search || '');

  // hash de 53 bits (cyrb53) sobre texto ou bytes
  function hash53(dados, semente = 0) {
    let h1 = 0xdeadbeef ^ semente; let h2 = 0x41c6ce57 ^ semente;
    const n = dados.length; const texto = typeof dados === 'string';
    for (let i = 0; i < n; i++) {
      const c = texto ? dados.charCodeAt(i) : dados[i];
      h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0');
  }
  // sequência de Halton (pontos bem espalhados e sempre os mesmos)
  const halton = (i, b) => { let f = 1; let r = 0; while (i > 0) { f /= b; r += f * (i % b); i = Math.floor(i / b); } return r; };
  const semFuncoes = (o) => JSON.stringify(o, (k, v) => (typeof v === 'function' ? undefined : v && v.BYTES_PER_ELEMENT ? Array.from(v) : v));
  // Impressão digital de um campo: texto + parâmetros + 384 amostras quantizadas (0,1 µm).
  function impressao(avaliar, nCampos, caixa, extra = {}) {
    const out = new Float64Array(nCampos);
    const q = new Int32Array(384 * nCampos);
    const [x0, y0, z0] = caixa.min; const [x1, y1, z1] = caixa.max;
    for (let i = 0; i < 384; i++) {
      avaliar(x0 + (x1 - x0) * halton(i + 1, 2), y0 + (y1 - y0) * halton(i + 1, 3), z0 + (z1 - z0) * halton(i + 1, 5), out);
      for (let c = 0; c < nCampos; c++) q[i * nCampos + c] = Math.round(clamp(out[c], -1e5, 1e5) * 1e4);
    }
    const amostras = hash53(new Uint8Array(q.buffer));
    const texto = hash53(String(avaliar));
    const params = hash53(semFuncoes({ nCampos, caixa, ...extra }));
    return `${FORMATO}-${hash53(`${amostras}|${texto}|${params}`)}`;
  }

  // ------------------------------------------------ pacote binário (arrays com codificação)
  // Codificações: 0 cru · 1 posição q16 (delta, planos de bytes) · 2 normal octaedro 16 bits ·
  // 3 fração 0..1 em 8 bits · 4 índices delta + zigzag + varint.
  const TIPOS = [null, Float32Array, Uint16Array, Uint32Array, Uint8Array, Float64Array, Int32Array, Int16Array, Int8Array];
  const tipoDe = (a) => TIPOS.findIndex((T) => T && a instanceof T);
  class Escritor {
    constructor() { this.b = new Uint8Array(1 << 16); this.n = 0; }
    reserva(k) { if (this.n + k > this.b.length) { const nb = new Uint8Array(Math.max(this.b.length * 2, this.n + k)); nb.set(this.b.subarray(0, this.n)); this.b = nb; } }
    u8(v) { this.reserva(1); this.b[this.n++] = v; }
    u32(v) { this.reserva(4); new DataView(this.b.buffer).setUint32(this.n, v, true); this.n += 4; }
    f32(v) { this.reserva(4); new DataView(this.b.buffer).setFloat32(this.n, v, true); this.n += 4; }
    bytes(a) { this.reserva(a.length); this.b.set(a, this.n); this.n += a.length; }
    texto(s) { const t = new TextEncoder().encode(s); this.u32(t.length); this.bytes(t); }
    fim() { return this.b.slice(0, this.n); }
  }
  class Leitor {
    constructor(b) { this.b = b; this.dv = new DataView(b.buffer, b.byteOffset, b.byteLength); this.n = 0; }
    u8() { return this.b[this.n++]; }
    u32() { const v = this.dv.getUint32(this.n, true); this.n += 4; return v; }
    f32() { const v = this.dv.getFloat32(this.n, true); this.n += 4; return v; }
    bytes(k) { const v = this.b.subarray(this.n, this.n + k); this.n += k; return v; }
    texto() { return new TextDecoder().decode(this.bytes(this.u32())); }
  }
  // u16 → delta (mod 2^16) → planos de bytes (baixo, alto): o deflate comprime muito melhor
  function planos16(u16) {
    const n = u16.length; const out = new Uint8Array(2 * n); let ant = 0;
    for (let i = 0; i < n; i++) { const d = (u16[i] - ant) & 0xffff; ant = u16[i]; out[i] = d & 255; out[n + i] = d >>> 8; }
    return out;
  }
  function dePlanos16(b, n) {
    const u = new Uint16Array(n); let ant = 0;
    for (let i = 0; i < n; i++) { ant = (ant + (b[i] | (b[n + i] << 8))) & 0xffff; u[i] = ant; }
    return u;
  }
  function codificarArray(w, a, enc) {
    w.u8(tipoDe(a)); w.u8(enc); w.u32(a.length);
    if (enc === 1) {
      // posições xyz: caixa + 3 canais de 16 bits
      const nv = a.length / 3; const mn = [Infinity, Infinity, Infinity]; const mx = [-Infinity, -Infinity, -Infinity];
      for (let i = 0; i < a.length; i++) { const c = i % 3; if (a[i] < mn[c]) mn[c] = a[i]; if (a[i] > mx[c]) mx[c] = a[i]; }
      for (let c = 0; c < 3; c++) { if (!nv) { mn[c] = 0; mx[c] = 0; } w.f32(mn[c]); w.f32(mx[c]); }
      for (let c = 0; c < 3; c++) {
        const s = mx[c] > mn[c] ? 65535 / (mx[c] - mn[c]) : 0; const q = new Uint16Array(nv);
        for (let i = 0; i < nv; i++) q[i] = Math.round((a[3 * i + c] - mn[c]) * s);
        w.bytes(planos16(q));
      }
    } else if (enc === 2) {
      // normais: octaedro (2 × 16 bits)
      const nv = a.length / 3; const u = new Uint16Array(nv); const v = new Uint16Array(nv);
      for (let i = 0; i < nv; i++) {
        let x = a[3 * i]; let y = a[3 * i + 1]; const z = a[3 * i + 2];
        const l = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1; x /= l; y /= l;
        if (z < 0) { const ox = x; x = (1 - Math.abs(y)) * (ox >= 0 ? 1 : -1); y = (1 - Math.abs(ox)) * (y >= 0 ? 1 : -1); }
        u[i] = Math.round((x * 0.5 + 0.5) * 65535); v[i] = Math.round((y * 0.5 + 0.5) * 65535);
      }
      w.bytes(planos16(u)); w.bytes(planos16(v));
    } else if (enc === 5) {
      // valores de campo (mm): ponto fixo de 16 bits com sinal (passo 0,002 mm, ±65 mm)
      const q = new Uint16Array(a.length);
      for (let i = 0; i < a.length; i++) q[i] = Math.round(clamp(a[i], -65, 65) * 500) & 0xffff;
      w.bytes(planos16(q));
    } else if (enc === 3) {
      const q = new Uint8Array(a.length);
      for (let i = 0; i < a.length; i++) q[i] = Math.round(clamp(a[i], 0, 1) * 255);
      w.bytes(q);
    } else if (enc === 4) {
      let ant = 0;
      for (let i = 0; i < a.length; i++) {
        const d = a[i] - ant; ant = a[i];
        let z = d >= 0 ? 2 * d : -2 * d - 1;
        while (z >= 128) { w.u8((z & 127) | 128); z = Math.floor(z / 128); }
        w.u8(z);
      }
    } else {
      const b = new Uint8Array(a.buffer, a.byteOffset, a.byteLength);
      w.u32(b.length); w.bytes(b);
    }
  }
  function decodificarArray(r) {
    const T = TIPOS[r.u8()]; const enc = r.u8(); const n = r.u32();
    if (enc === 1) {
      const nv = n / 3; const mn = []; const mx = [];
      for (let c = 0; c < 3; c++) { mn.push(r.f32()); mx.push(r.f32()); }
      const a = new T(n);
      for (let c = 0; c < 3; c++) {
        const q = dePlanos16(r.bytes(2 * nv), nv); const s = (mx[c] - mn[c]) / 65535;
        for (let i = 0; i < nv; i++) a[3 * i + c] = mn[c] + q[i] * s;
      }
      return a;
    }
    if (enc === 2) {
      const nv = n / 3; const u = dePlanos16(r.bytes(2 * nv), nv); const v = dePlanos16(r.bytes(2 * nv), nv);
      const a = new T(n);
      for (let i = 0; i < nv; i++) {
        let x = (u[i] / 65535) * 2 - 1; let y = (v[i] / 65535) * 2 - 1; const z = 1 - Math.abs(x) - Math.abs(y);
        const t = Math.max(-z, 0); x += x >= 0 ? -t : t; y += y >= 0 ? -t : t;
        const l = Math.hypot(x, y, z) || 1;
        a[3 * i] = x / l; a[3 * i + 1] = y / l; a[3 * i + 2] = z / l;
      }
      return a;
    }
    if (enc === 5) { const q = dePlanos16(r.bytes(2 * n), n); const a = new T(n); for (let i = 0; i < n; i++) a[i] = (q[i] > 32767 ? q[i] - 65536 : q[i]) / 500; return a; }
    if (enc === 3) { const q = r.bytes(n); const a = new T(n); for (let i = 0; i < n; i++) a[i] = q[i] / 255; return a; }
    if (enc === 4) {
      const a = new T(n); let ant = 0;
      for (let i = 0; i < n; i++) {
        let z = 0; let m = 1; let b;
        do { b = r.u8(); z += (b & 127) * m; m *= 128; } while (b & 128);
        ant += z % 2 ? -(z + 1) / 2 : z / 2; a[i] = ant;
      }
      return a;
    }
    const k = r.u32(); const b = r.bytes(k);
    return new T(b.slice().buffer);
  }
  // pacote = { meta (JSON), arrays: [{ dados, enc }] } → bytes
  function empacotar(meta, arrays) {
    const w = new Escritor();
    w.bytes(new TextEncoder().encode('SXP1')); w.texto(JSON.stringify(meta)); w.u32(arrays.length);
    arrays.forEach((x) => codificarArray(w, x.dados, x.enc || 0));
    return w.fim();
  }
  function desempacotar(bytes) {
    const r = new Leitor(bytes);
    if (new TextDecoder().decode(r.bytes(4)) !== 'SXP1') throw new Error('[acervo] pacote inválido');
    const meta = JSON.parse(r.texto()); const n = r.u32(); const arrays = [];
    for (let i = 0; i < n; i++) arrays.push(decodificarArray(r));
    return { meta, arrays };
  }
  // resultado de malhar() ⇄ pacote
  function pacoteDeMalhas(res) {
    const arrays = []; const meta = { tipo: 'malhas', grade: res.grade, passo: res.passo, avaliacoes: res.avaliacoes, msGerar: Math.round(res.ms), malhas: [] };
    const idx = (a, enc) => { if (!a) return -1; arrays.push({ dados: a, enc }); return arrays.length - 1; };
    res.malhas.forEach((m) => meta.malhas.push({
      campo: m.campo, posicoes: idx(m.posicoes, 1), normais: idx(m.normais, 2), indices: idx(m.indices, 4),
      espessura: idx(m.espessura, 3), cavidade: idx(m.cavidade, 3),
      extra: Object.keys(m.extra || {}).map((k) => [k, idx(m.extra[k], 0)]),
    }));
    return empacotar(meta, arrays);
  }
  function malhasDePacote({ meta, arrays }) {
    const A_ = (i) => (i >= 0 ? arrays[i] : null);
    return {
      malhas: meta.malhas.map((m) => {
        const o = { campo: m.campo, posicoes: A_(m.posicoes), normais: A_(m.normais), indices: A_(m.indices), espessura: A_(m.espessura), cavidade: A_(m.cavidade) };
        if (m.extra && m.extra.length) { o.extra = {}; m.extra.forEach(([k, i]) => { o.extra[k] = A_(i); }); }
        return o;
      }),
      avaliacoes: 0, grade: meta.grade, passo: meta.passo, msGerar: meta.msGerar,
    };
  }

  // ------------------------------------------------ inflar (deflate cru, RFC 1951), síncrono
  // Implementação própria (Slidex, MIT): tabelas de consulta completas por bloco.
  const LBASE = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258];
  const LEXTRA = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0];
  const DBASE = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577];
  const DEXTRA = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
  const ORDEM_CL = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  function tabelaHuffman(comps, n) {
    let max = 0;
    for (let i = 0; i < n; i++) if (comps[i] > max) max = comps[i];
    const cont = new Uint16Array(16); for (let i = 0; i < n; i++) cont[comps[i]]++;
    cont[0] = 0;
    const prox = new Uint16Array(16); let c = 0;
    for (let b = 1; b <= 15; b++) { c = (c + cont[b - 1]) << 1; prox[b] = c; }
    const tab = new Int32Array(1 << Math.max(max, 1)).fill(-1);
    for (let s = 0; s < n; s++) {
      const l = comps[s]; if (!l) continue;
      let cod = prox[l]++; let rev = 0;
      for (let k = 0; k < l; k++) { rev = (rev << 1) | (cod & 1); cod >>= 1; }
      for (let r = rev; r < tab.length; r += 1 << l) tab[r] = (s << 4) | l;
    }
    return { tab, max };
  }
  let FIXA = null;
  function inflar(dados, tamanho) {
    const out = new Uint8Array(tamanho); let op = 0;
    let p = 0; let buf = 0; let nb = 0;
    const precisa = (k) => { while (nb < k) { buf |= (p < dados.length ? dados[p] : 0) << nb; p++; nb += 8; } };
    const bits = (k) => { if (!k) return 0; precisa(k); const v = buf & ((1 << k) - 1); buf >>>= k; nb -= k; return v; };
    const simbolo = (h) => {
      precisa(h.max); const e = h.tab[buf & ((1 << h.max) - 1)];
      if (e < 0) throw new Error('[acervo] inflar: código inválido');
      const l = e & 15; buf >>>= l; nb -= l; return e >> 4;
    };
    let fim = 0;
    while (!fim) {
      fim = bits(1); const tipo = bits(2);
      if (tipo === 0) {
        // alinha ao byte: descarta o resto do byte e devolve os bytes inteiros já lidos
        const resto = nb & 7; buf >>>= resto; nb -= resto; p -= nb >> 3; buf = 0; nb = 0;
        const len = dados[p] | (dados[p + 1] << 8); p += 4;
        out.set(dados.subarray(p, p + len), op); op += len; p += len;
        continue;
      }
      let hl; let hd;
      if (tipo === 1) {
        if (!FIXA) {
          const l = new Uint8Array(288); l.fill(8, 0, 144); l.fill(9, 144, 256); l.fill(7, 256, 280); l.fill(8, 280, 288);
          FIXA = [tabelaHuffman(l, 288), tabelaHuffman(new Uint8Array(30).fill(5), 30)];
        }
        [hl, hd] = FIXA;
      } else if (tipo === 2) {
        const nl = bits(5) + 257; const nd = bits(5) + 1; const nc = bits(4) + 4;
        const cl = new Uint8Array(19); for (let i = 0; i < nc; i++) cl[ORDEM_CL[i]] = bits(3);
        const hc = tabelaHuffman(cl, 19);
        const comps = new Uint8Array(nl + nd); let i = 0;
        while (i < nl + nd) {
          const s = simbolo(hc);
          if (s < 16) comps[i++] = s;
          else if (s === 16) { const v = comps[i - 1]; let r = 3 + bits(2); while (r--) comps[i++] = v; }
          else if (s === 17) { let r = 3 + bits(3); while (r--) comps[i++] = 0; }
          else { let r = 11 + bits(7); while (r--) comps[i++] = 0; }
        }
        hl = tabelaHuffman(comps.subarray(0, nl), nl); hd = tabelaHuffman(comps.subarray(nl), nd);
      } else throw new Error('[acervo] inflar: bloco inválido');
      for (;;) {
        const s = simbolo(hl);
        if (s < 256) { out[op++] = s; continue; }
        if (s === 256) break;
        const k = s - 257; const len = LBASE[k] + bits(LEXTRA[k]);
        const dk = simbolo(hd); const dist = DBASE[dk] + bits(DEXTRA[dk]);
        let src = op - dist;
        if (dist >= len) { out.copyWithin(op, src, src + len); op += len; } else { for (let q = 0; q < len; q++) out[op++] = out[src++]; }
      }
    }
    return out;
  }
  // envelope: 'SXZ1' + u32 tamanho + u8 (1 deflate | 0 cru) + dados
  function envelopar(bytes, comprimido, tamanho) {
    const e = new Uint8Array(9 + bytes.length);
    e.set([83, 88, 90, 49]); new DataView(e.buffer).setUint32(4, tamanho, true); e[8] = comprimido ? 1 : 0; e.set(bytes, 9);
    return e;
  }
  function abrirEnvelope(e) {
    const dv = new DataView(e.buffer, e.byteOffset, e.byteLength);
    if (e[0] !== 83 || e[1] !== 88 || e[2] !== 90 || e[3] !== 49) throw new Error('[acervo] envelope inválido');
    const tam = dv.getUint32(4, true);
    return e[8] ? inflar(e.subarray(9), tam) : e.subarray(9);
  }
  function deBase64(s) {
    if (typeof atob === 'function') { const b = atob(s); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
    return new Uint8Array(Buffer.from(s, 'base64'));
  }
  // compacta (assíncrono: CompressionStream nativo; sem ele, guarda cru)
  async function compactar(bytes) {
    if (typeof CompressionStream === 'undefined') return envelopar(bytes, false, bytes.length);
    try {
      const cs = new CompressionStream('deflate-raw');
      const z = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(cs)).arrayBuffer());
      return envelopar(z, true, bytes.length);
    } catch (e) { return envelopar(bytes, false, bytes.length); }
  }

  // ------------------------------------------------ IndexedDB (persistente, entre aberturas)
  const BD = { nome: 'slidex-acervo', versao: 1, limite: 64 * 1024 * 1024 };
  let bdAberto = null;
  function abrirBD() {
    if (bdAberto) return bdAberto;
    bdAberto = new Promise((ok, erro) => {
      if (!emJanela || typeof indexedDB === 'undefined' || semCache) { erro(new Error('sem IndexedDB')); return; }
      let r;
      try { r = indexedDB.open(BD.nome, BD.versao); } catch (e) { erro(e); return; }
      r.onupgradeneeded = () => { const d = r.result; if (!d.objectStoreNames.contains('dados')) d.createObjectStore('dados'); if (!d.objectStoreNames.contains('indice')) d.createObjectStore('indice'); };
      r.onsuccess = () => ok(r.result);
      r.onerror = () => erro(r.error);
      r.onblocked = () => erro(new Error('IndexedDB bloqueado'));
    });
    bdAberto.catch(() => {});
    return bdAberto;
  }
  const pedido = (r) => new Promise((ok, erro) => { r.onsuccess = () => ok(r.result); r.onerror = () => erro(r.error); });
  async function bdLer(chave) {
    const d = await abrirBD();
    const v = await pedido(d.transaction('dados').objectStore('dados').get(chave));
    if (v) { try { d.transaction('indice', 'readwrite').objectStore('indice').put({ usado: Date.now(), tam: v.byteLength }, chave); } catch (e) { /* só leitura */ } }
    return v ? new Uint8Array(v) : null;
  }
  async function bdGravar(chave, envelope) {
    const d = await abrirBD();
    const t = d.transaction(['dados', 'indice'], 'readwrite');
    t.objectStore('dados').put(envelope.buffer.slice(envelope.byteOffset, envelope.byteOffset + envelope.byteLength), chave);
    t.objectStore('indice').put({ usado: Date.now(), tam: envelope.byteLength }, chave);
    await new Promise((ok, erro) => { t.oncomplete = ok; t.onerror = () => erro(t.error); t.onabort = () => erro(t.error); });
    // limite: apaga as menos usadas até caber
    const ind = d.transaction('indice').objectStore('indice');
    const [chaves, vals] = await Promise.all([pedido(ind.getAllKeys()), pedido(ind.getAll())]);
    let total = vals.reduce((s, v) => s + (v.tam || 0), 0);
    if (total <= BD.limite) return;
    const ordem = chaves.map((k, i) => [k, vals[i]]).sort((a, b) => a[1].usado - b[1].usado);
    const t2 = d.transaction(['dados', 'indice'], 'readwrite');
    for (const [k, v] of ordem) { if (total <= BD.limite * 0.75 || k === chave) continue; t2.objectStore('dados').delete(k); t2.objectStore('indice').delete(k); total -= v.tam || 0; }
  }
  // pré-carga: tudo o que o IndexedDB tem (envelopes compactados) vai para a memória, em segundo
  // plano, assim que o núcleo carrega — para a malha síncrona achar sem esperar.
  const preCarregados = new Map();
  let preCarga = Promise.resolve(0);
  const estat = { memoria: 0, embutido: 0, idb: 0, gerado: 0, preCargaMs: null, preCargaBytes: 0 };
  if (emJanela && !semCache && typeof indexedDB !== 'undefined') {
    const t0 = agora();
    preCarga = abrirBD().then(async (d) => {
      const loja = d.transaction('dados').objectStore('dados');
      const [chaves, vals] = await Promise.all([pedido(loja.getAllKeys()), pedido(loja.getAll())]);
      chaves.forEach((k, i) => { if (!preCarregados.has(k)) { preCarregados.set(k, new Uint8Array(vals[i])); estat.preCargaBytes += vals[i].byteLength; } });
      estat.preCargaMs = Math.round(agora() - t0);
      return chaves.length;
    }).catch(() => 0);
  }

  const memoria = new Map();
  const embutidos = () => (A.malhasEmbutidas || {});
  // procura síncrona (memória → embutida → pré-carregada do IndexedDB)
  function procurar(chave, comoMalhas = true) {
    if (memoria.has(chave)) { estat.memoria++; return { origem: 'memória', valor: memoria.get(chave) }; }
    const emb = embutidos()[chave];
    let env = null; let origem = null;
    if (emb) { env = typeof emb === 'string' ? deBase64(emb) : emb; origem = 'embutida'; }
    else if (preCarregados.has(chave)) { env = preCarregados.get(chave); origem = 'IndexedDB'; }
    if (!env) return null;
    try {
      const p = desempacotar(abrirEnvelope(env));
      const valor = comoMalhas && p.meta.tipo === 'malhas' ? malhasDePacote(p) : p;
      memoria.set(chave, valor);
      if (origem === 'embutida') estat.embutido++; else estat.idb++;
      return { origem, valor };
    } catch (e) { console.warn('[acervo] cache ilegível, gerando de novo:', e.message); return null; }
  }
  function guardar(chave, bytesPacote) {
    if (!emJanela || semCache || typeof indexedDB === 'undefined') return Promise.resolve(false);
    return compactar(bytesPacote).then((env) => { preCarregados.set(chave, env); return bdGravar(chave, env); }).then(() => true).catch(() => false);
  }
  // Agenda um trabalho em segundo plano (depois do quadro atual), sem disputar com a abertura.
  const depois = (fn, ms = 60) => (typeof requestIdleCallback === 'function' ? requestIdleCallback(fn, { timeout: 2000 }) : setTimeout(fn, ms));

  // cópia dos arrays (quem recebe pode deformar a malha à vontade sem estragar o cache)
  const copia = (a) => (a ? a.slice() : a);
  const clonarMalhas = (v) => ({ ...v, malhas: v.malhas.map((m) => ({ ...m, posicoes: copia(m.posicoes), normais: copia(m.normais), indices: copia(m.indices), espessura: copia(m.espessura), cavidade: copia(m.cavidade) })) });
  const malharBruto = (...a) => { const g = malharPassos(...a); let r; while (!(r = g.next()).done); return r.value; };
  // malhar() com cache (a mesma assinatura e o mesmo resultado de antes: compatível com o 36).
  function malhar(avaliar, nCampos, caixa, h, opcoes = {}) {
    if (semCache || opcoes.cache === false) return malharBruto(avaliar, nCampos, caixa, h, opcoes);
    const t0 = agora();
    const chave = impressao(avaliar, nCampos, caixa, { h, opcoes });
    const achado = procurar(chave);
    if (achado) return { ...clonarMalhas(achado.valor), ms: agora() - t0, avaliacoes: 384, cache: achado.origem, chave };
    const res = malharBruto(avaliar, nCampos, caixa, h, opcoes);
    memoria.set(chave, clonarMalhas(res));
    estat.gerado++;
    depois(() => guardar(chave, pacoteDeMalhas(memoria.get(chave))));
    return { ...res, cache: 'gerada', chave };
  }

  // ------------------------------------------------ em segundo plano (sem travar a tela)
  // Roda um gerador (malharPassos, ou qualquer function*) em fatias de ~orcamento ms entre os
  // quadros: o deck continua a 60 fps enquanto a malha nasce. Devolve uma Promise.
  function fatiado(gerador, orcamento = 8) {
    return new Promise((ok, erro) => {
      // orçamento adaptativo: se os quadros estão lentos (GPU fraca, muito para desenhar), cada
      // fatia pode ser maior (metade do intervalo entre fatias, até 60 ms) — termina sem travar
      let ultimo = agora();
      const passo = () => {
        const t = agora(); const orc = Math.min(60, Math.max(orcamento, (t - ultimo) * 0.5)); let r;
        try { do { r = gerador.next(); } while (!r.done && agora() - t < orc); } catch (e) { erro(e); return; }
        ultimo = agora();
        if (r.done) ok(r.value); else setTimeout(passo, 0);
      };
      setTimeout(passo, 0);
    });
  }
  // Web Workers (vários núcleos) a partir do TEXTO dos módulos (Blob: abre do disco e no HTML
  // único). Só para objetos que expõem `fonte` (o próprio código) e `tarefas`.
  const CODIGO_TRABALHADOR = `
    self.onmessage = (e) => {
      const { id, objeto, tarefa, params } = e.data;
      try {
        const A = self.SlidexAcervo; const N = A.nucleo;
        const d = A.objetos[objeto].tarefas[tarefa](params);
        const r = N.malhar(d.avaliar, d.nCampos, d.caixa, d.h, Object.assign({}, d.opcoes, { cache: false }));
        const t = [];
        r.malhas.forEach((m) => { [m.posicoes, m.normais, m.indices, m.espessura, m.cavidade].concat(Object.values(m.extra || {})).forEach((a) => { if (a) t.push(a.buffer); }); });
        self.postMessage({ id, r }, t);
      } catch (err) { self.postMessage({ id, erro: String(err && err.stack || err) }); }
    };`;
  const piscinas = new Map();
  let trabalhadoresOk = emJanela && typeof Worker !== 'undefined' && typeof Blob !== 'undefined';
  function piscina(fontes) {
    const k = hash53(fontes.join('\n'));
    if (piscinas.has(k)) return piscinas.get(k);
    const url = URL.createObjectURL(new Blob([`${fontes.map((f) => `${f}(self);`).join('\n')}\n${CODIGO_TRABALHADOR}`], { type: 'text/javascript' }));
    const n = Math.max(1, Math.min(4, ((typeof navigator !== 'undefined' && navigator.hardwareConcurrency) || 2) - 1));
    const P = { url, livres: [], todos: [], fila: [], seq: 0, pend: new Map(), n, ocioso: null };
    const novo = () => {
      const w = new Worker(url);
      w.onmessage = (e) => {
        const { id, r, erro } = e.data; const pr = P.pend.get(id); P.pend.delete(id);
        P.livres.push(w); proximo();
        if (pr) { if (erro) pr.erro(new Error(erro)); else pr.ok(r); }
      };
      w.onerror = (e) => { e.preventDefault(); trabalhadoresOk = false; [...P.pend.values()].forEach((pr) => pr.erro(new Error(e.message || 'worker'))); P.pend.clear(); };
      P.todos.push(w); return w;
    };
    const proximo = () => {
      clearTimeout(P.ocioso);
      while (P.fila.length && (P.livres.length || P.todos.length < P.n)) {
        const w = P.livres.pop() || novo(); const job = P.fila.shift();
        P.pend.set(job.msg.id, job); w.postMessage(job.msg);
      }
      if (!P.fila.length && !P.pend.size) P.ocioso = setTimeout(() => { P.todos.forEach((w) => w.terminate()); P.todos = []; P.livres = []; }, 15000);
    };
    P.rodar = (msg) => new Promise((ok, erro) => { P.fila.push({ msg: { ...msg, id: ++P.seq }, ok, erro }); proximo(); });
    piscinas.set(k, P);
    return P;
  }
  // malharAssincrono(def) → Promise<resultado de malhar>. def = { objeto, tarefa, params }: a
  // tarefa (A.objetos[objeto].tarefas[tarefa](params) → { avaliar, nCampos, caixa, h, opcoes })
  // roda no worker se o objeto expõe `fonte`; senão, fatiada aqui. Cache em memória, embutida e
  // IndexedDB (lido direto: sem a corrida da pré-carga).
  async function malharAssincrono(def) {
    const t0 = agora();
    const O = A.objetos[def.objeto];
    const d = O.tarefas[def.tarefa](def.params || {});
    const chave = impressao(d.avaliar, d.nCampos, d.caixa, { h: d.h, opcoes: d.opcoes });
    if (!semCache && d.opcoes.cache !== false) {
      const achado = procurar(chave);
      if (achado) return { ...clonarMalhas(achado.valor), ms: agora() - t0, cache: achado.origem, chave };
      try {
        const env = await bdLer(chave);
        if (env) { preCarregados.set(chave, env); const a2 = procurar(chave); if (a2) return { ...clonarMalhas(a2.valor), ms: agora() - t0, cache: a2.origem, chave }; }
      } catch (e) { /* sem IndexedDB */ }
    }
    let res = null;
    const fontes = O.fonte && [A.nucleo.fonte, ...(O.dependencias || []).map((x) => A.objetos[x] && A.objetos[x].fonte), O.fonte];
    if (trabalhadoresOk && fontes && fontes.every(Boolean) && !def.semWorker) {
      try { res = await piscina(fontes).rodar({ objeto: def.objeto, tarefa: def.tarefa, params: def.params || {} }); res.via = 'worker'; } catch (e) { console.info('[acervo] worker indisponível, gerando na página:', e.message); res = null; }
    }
    if (!res) { res = await fatiado(malharPassos(d.avaliar, d.nCampos, d.caixa, d.h, d.opcoes)); res.via = 'fatiado'; }
    estat.gerado++;
    if (!semCache && d.opcoes.cache !== false) { memoria.set(chave, clonarMalhas(res)); depois(() => guardar(chave, pacoteDeMalhas(memoria.get(chave)))); }
    return { ...res, ms: agora() - t0, cache: 'gerada', chave };
  }
  // Dados quaisquer (um volume de voxels…) com o mesmo cache: gerar = function* que devolve
  // { meta, arrays: [{ dados, enc }] }. chaveDe = { campo, nCampos, caixa, extra } (impressão).
  // sincrono: true gera na hora (QA/impressão); senão, fatiado em segundo plano.
  function dadosCache(chaveDe, gerar, { sincrono = false } = {}) {
    const chave = impressao(chaveDe.campo, chaveDe.nCampos, chaveDe.caixa, chaveDe.extra || {});
    const pronto = (valor, origem) => ({ meta: valor.meta, arrays: valor.arrays, cache: origem, chave });
    const achado = !semCache && procurar(chave, false);
    const fim = (r) => {
      const p = { meta: r.meta, arrays: r.arrays.map((x) => x.dados), encs: r.arrays.map((x) => x.enc || 0) };
      if (!semCache) { memoria.set(chave, p); depois(() => guardar(chave, empacotar(r.meta, r.arrays))); }
      estat.gerado++;
      return pronto(p, 'gerada');
    };
    if (sincrono) {
      if (achado) return pronto(achado.valor, achado.origem);
      const g = gerar(); let r; while (!(r = g.next()).done);
      return fim(r.value);
    }
    return (async () => {
      if (achado) return pronto(achado.valor, achado.origem);
      if (!semCache) {
        try { const env = await bdLer(chave); if (env) { preCarregados.set(chave, env); const a2 = procurar(chave, false); if (a2) return pronto(a2.valor, a2.origem); } } catch (e) { /* sem IndexedDB */ }
      }
      return fim(await fatiado(gerar()));
    })();
  }

  const cache = {
    impressao, procurar, guardar, memoria, preCarregados, estat, FORMATO,
    get preCarga() { return preCarga; },
    get desligado() { return semCache; },
    empacotar, desempacotar, pacoteDeMalhas, malhasDePacote, inflar, envelopar, abrirEnvelope, deBase64, compactar,
    // registra uma malha pré-gerada (os arquivos .malha.js chamam isto, ou preenchem
    // SlidexAcervo.malhasEmbutidas antes de o núcleo carregar)
    registrar: (chave, base64) => { (A.malhasEmbutidas = A.malhasEmbutidas || {})[chave] = base64; },
    limpar: async () => { memoria.clear(); preCarregados.clear(); try { const d = await abrirBD(); const t = d.transaction(['dados', 'indice'], 'readwrite'); t.objectStore('dados').clear(); t.objectStore('indice').clear(); } catch (e) { /* nada */ } },
  };

  // ---------------------------------------------------------------- trilho (curva 3D sem torção)
  // Uma linha central 3D (pontos em mm, do COMEÇO — a entrada do canal — para o FIM — o forame)
  // vira um "trilho": suavizada, reamostrada a cada `passo` mm por comprimento de arco, com um
  // referencial que NÃO TORCE ao longo da curva (rotation-minimizing frame por dupla reflexão,
  // Wang et al. 2008): T (tangente, para o fim), N1 e N2 = T × N1. Antes do começo (s < 0) e depois
  // do fim (s > comprimento) o trilho continua RETO na tangente da ponta mais perto.
  // A matemática é a que a lima-niti usava dentro de seguir() (extraída sem mudar uma conta).
  //
  //   const tr = N.trilho(dente.canais.MV, { retoAte: 0.6 });   // ou [[x, y, z], …] / { pontos }
  //   tr.comprimento                       // mm, já com o trecho reto do funil
  //   tr.em(s, out?)                       // { p, t, n1, n2 } no comprimento de arco s (interpolado)
  //   tr.ponto(s, x, z, rot = 0)           // [x, y, z]: ponto a (x, z) do eixo na seção s, girado de rot
  //   tr.sPonta(profundidade, ct, acima)   // s da ponta: −acima (profundidade 0) … ct (profundidade 1)
  //   tr.deformar(P0, N0, Pd, Nd, { sPonta, rot, y0 })   // peça reta → curva (abaixo)
  //   tr.matrizReta(sPonta)                // 16 números (linha a linha, para Matrix4.set) da peça
  //                                        // rígida acima do começo: x → N1, y → −T, z → N2
  //   tr.maisProximo([x, y, z])            // { s, d, p }: ponto do trilho mais perto e a distância
  //
  // Peça reta (a convenção dos instrumentos do acervo): eixo +y, PONTA em y = y0 (padrão 0), seção
  // no plano xz. Com a ponta no comprimento de arco sPonta, o vértice (x, y, z) vai para
  // C(s) + x'·N1(s) + z'·N2(s), s = sPonta − (y − y0), (x', z') = (x, z) girado de rot em torno de y
  // (a hélice de uma lima gira em volta do eixo curvo). Normais: x' → N1, y → −T, z' → N2.
  // Opções: retoAte (mm do começo que a peça NÃO segue: vai reta na direção média de
  // retoAte … retoAte + 1,6 mm — o funil da entrada de um canal; padrão 0,6; 0 = segue tudo),
  // suavizar (passes de média 1-2-1; padrão 3), passo (mm; padrão 0,02), n1 (dica para N1 no
  // começo; padrão +x). Uma curva com `diametrosMin` e `s` (os canais do dente-36) passa esses
  // dados adiante em tr.diametros.
  function trilho(curva, o = {}) {
    const DS = o.passo ?? 0.02;
    const bruto = (Array.isArray(curva) ? curva : curva.pontos).map((p) => (Array.isArray(p) ? p.slice(0, 3) : [p.x, p.y, p.z]));
    if (bruto.length < 2) throw new Error('[acervo] trilho: precisa de pelo menos 2 pontos');
    // suavização leve (passes de média 1-2-1; as pontas ficam)
    let pts = bruto.map((p) => p.slice());
    const nSuav = o.suavizar ?? 3;
    for (let it = 0; it < nSuav; it++) pts = pts.map((p, i) => (i === 0 || i === pts.length - 1 ? p : [0, 1, 2].map((k) => (pts[i - 1][k] + 2 * p[k] + pts[i + 1][k]) / 4)));
    let s = [0]; for (let i = 1; i < pts.length; i++) s.push(s[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1], pts[i][2] - pts[i - 1][2]));
    // até `retoAte` mm a peça não segue a curva: vai reta na direção média do trecho logo abaixo
    // (retoAte … retoAte + 1,6 mm) — é essa reta que continua antes do começo (acesso em linha reta)
    const emBruto = (x) => { let j2 = 0; while (j2 < s.length - 2 && s[j2 + 1] < x) j2++; const f = clamp((x - s[j2]) / Math.max(1e-9, s[j2 + 1] - s[j2]), 0, 1); return [0, 1, 2].map((k) => pts[j2][k] + (pts[j2 + 1][k] - pts[j2][k]) * f); };
    const rA = clamp(o.retoAte ?? 0.6, 0, s[s.length - 1] * 0.3);
    if (rA > 0) {
      const a = emBruto(rA); const b = emBruto(Math.min(s[s.length - 1] * 0.6, rA + 1.6));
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
    // N1 inicial: ⟂ a T, o mais perto possível da dica (+x: giro inicial previsível)
    { let ux = 1; let uy = 0; let uz = 0;
      if (o.n1) { [ux, uy, uz] = o.n1; const l0 = Math.hypot(ux, uy, uz) || 1; ux /= l0; uy /= l0; uz /= l0; }
      const d = ux * T[0] + uy * T[1] + uz * T[2];
      if (Math.abs(d) > 0.95) { if (o.n1) { const ax = Math.abs(T[0]) < 0.9 ? [1, 0, 0] : [0, 0, 1]; [ux, uy, uz] = ax; } else { ux = 0; uz = 1; } }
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
    for (let i = 0; i < n; i++) {   // N2 = T × N1 (peça reta: x → N1, y → −T, z → N2, rotação própria)
      const tx = T[3 * i]; const ty = T[3 * i + 1]; const tz = T[3 * i + 2]; const ax = N1[3 * i]; const ay = N1[3 * i + 1]; const az = N1[3 * i + 2];
      N2[3 * i] = ty * az - tz * ay; N2[3 * i + 1] = tz * ax - tx * az; N2[3 * i + 2] = tx * ay - ty * ax;
    }
    // referencial no comprimento de arco s (interpolado; fora da curva, a reta da ponta mais perto)
    function em(sx, out = { p: [0, 0, 0], t: [0, 0, 0], n1: [0, 0, 0], n2: [0, 0, 0] }) {
      let i; let f; let ext = 0;
      if (sx <= 0) { i = 0; f = 0; ext = sx; } else if (sx >= L) { i = n - 2; f = 1; ext = sx - L; } else { const u = sx / DS; i = Math.min(n - 2, u | 0); f = u - i; }
      for (let k = 0; k < 3; k++) {
        const a = 3 * i + k; const b = a + 3;
        out.t[k] = T[a] + (T[b] - T[a]) * f;
        out.n1[k] = N1[a] + (N1[b] - N1[a]) * f;
        out.n2[k] = N2[a] + (N2[b] - N2[a]) * f;
        out.p[k] = C[a] + (C[b] - C[a]) * f;
      }
      if (ext) for (let k = 0; k < 3; k++) out.p[k] += out.t[k] * ext;
      return out;
    }
    function ponto(sx, x, z, rot = 0) {
      const cs = Math.cos(rot); const sn = Math.sin(rot);
      const xr = x * cs + z * sn; const zr = -x * sn + z * cs;
      const R = em(sx);
      return [0, 1, 2].map((k) => R.p[k] + xr * R.n1[k] + zr * R.n2[k]);
    }
    const sPonta = (profundidade, ct = L, acima = 0) => -acima + clamp(profundidade, 0, 1) * (ct + acima);
    // P0/N0: posições/normais da peça reta (Float32Array/Float64Array, 3 por vértice); Pd/Nd: saída
    // (pode ser o próprio atributo da BufferGeometry). N0/Nd podem ser null (só posições).
    function deformar(P0, N0, Pd, Nd, { sPonta: sTip = 0, rot = 0, y0 = 0 } = {}) {
      const cs = Math.cos(rot); const sn = Math.sin(rot);
      const R = { p: [0, 0, 0], t: [0, 0, 0], n1: [0, 0, 0], n2: [0, 0, 0] };
      const comN = !!(N0 && Nd);
      for (let v = 0; v < P0.length; v += 3) {
        const x0 = P0[v]; const z0 = P0[v + 2];
        const x = x0 * cs + z0 * sn; const z = -x0 * sn + z0 * cs;
        em(sTip - (P0[v + 1] - y0), R);
        Pd[v] = R.p[0] + x * R.n1[0] + z * R.n2[0];
        Pd[v + 1] = R.p[1] + x * R.n1[1] + z * R.n2[1];
        Pd[v + 2] = R.p[2] + x * R.n1[2] + z * R.n2[2];
        if (!comN) continue;
        const nx = N0[v] * cs + N0[v + 2] * sn; const ny = N0[v + 1]; const nz = -N0[v] * sn + N0[v + 2] * cs;
        Nd[v] = nx * R.n1[0] - ny * R.t[0] + nz * R.n2[0];
        Nd[v + 1] = nx * R.n1[1] - ny * R.t[1] + nz * R.n2[1];
        Nd[v + 2] = nx * R.n1[2] - ny * R.t[2] + nz * R.n2[2];
      }
      return Pd;
    }
    // peça rígida (haste, cabo) acima do começo: referencial do começo, origem C(0) + T·sPonta
    // (com a ponta em sPonta, o ponto y da peça cai em C(0) + T·(sPonta − y): a mesma reta de em(s < 0))
    function matrizReta(sTip = 0) {
      const R = em(0);
      return [R.n1[0], -R.t[0], R.n2[0], R.p[0] + R.t[0] * sTip,
        R.n1[1], -R.t[1], R.n2[1], R.p[1] + R.t[1] * sTip,
        R.n1[2], -R.t[2], R.n2[2], R.p[2] + R.t[2] * sTip,
        0, 0, 0, 1];
    }
    // ponto do trilho (0 ≤ s ≤ comprimento) mais perto de q: amostras + projeção no segmento
    function maisProximo(q) {
      let best = Infinity; let ib = 0;
      for (let i = 0; i < n; i++) { const d = (q[0] - C[3 * i]) ** 2 + (q[1] - C[3 * i + 1]) ** 2 + (q[2] - C[3 * i + 2]) ** 2; if (d < best) { best = d; ib = i; } }
      let sb = Math.min(L, ib * DS); let pb = [C[3 * ib], C[3 * ib + 1], C[3 * ib + 2]];
      for (const i of [ib - 1, ib]) {
        if (i < 0 || i >= n - 1) continue;
        const a = [C[3 * i], C[3 * i + 1], C[3 * i + 2]]; const v = [C[3 * i + 3] - a[0], C[3 * i + 4] - a[1], C[3 * i + 5] - a[2]];
        const vv = v[0] * v[0] + v[1] * v[1] + v[2] * v[2]; if (vv < 1e-18) continue;
        const u = clamp(((q[0] - a[0]) * v[0] + (q[1] - a[1]) * v[1] + (q[2] - a[2]) * v[2]) / vv, 0, 1);
        const p = [a[0] + v[0] * u, a[1] + v[1] * u, a[2] + v[2] * u];
        const d = (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2 + (q[2] - p[2]) ** 2;
        if (d < best) { const s0 = Math.min(L, i * DS); best = d; pb = p; sb = s0 + u * (Math.min(L, (i + 1) * DS) - s0); }
      }
      return { s: sb, d: Math.sqrt(best), p: pb };
    }
    return {
      comprimento: L, passo: DS, retoAte: rA, n, C, T, N1, N2,
      diametros: !Array.isArray(curva) && curva.diametrosMin ? { s: curva.s, d: curva.diametrosMin } : null,
      em, ponto, sPonta, deformar, matrizReta, maisProximo,
    };
  }

  // ---------------------------------------------------------------- animação
  const ease = (x) => { x = clamp(x, 0, 1); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  const easeOut = (x) => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  const damp = (x, alvo, tau, dt) => alvo + (x - alvo) * Math.exp(-dt / Math.max(tau, 1e-4));

  A.nucleo = {
    sdf: { clamp, mix, smoothstep, smin, smax, perfil, elipse, superelipse3, segmento, polilinha, ruido3 },
    malhar, malharPassos, malharBruto, malharAssincrono, fatiado, dadosCache, cache, hash53,
    geometria, plano, campoDoCorte, contornos, dividir, trilho, ease, easeOut, damp, clamp, mix, smoothstep,
    versao: 2,
  };
}
nucleo(typeof window !== 'undefined' ? window : globalThis);
// o próprio código, para os Web Workers (malharAssincrono): o worker roda este texto e o do objeto
(typeof window !== 'undefined' ? window : globalThis).SlidexAcervo.nucleo.fonte = `(${nucleo})`;
