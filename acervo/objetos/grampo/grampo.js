/* Slidex · acervo 3D · grampo — grampos para isolamento absoluto (aço inox).

   Script clássico (abre do disco, sem rede). Precisa de acervo/nucleo/nucleo.js antes; usa
   acervo/materiais/isolamento.js se estiver carregado (senão, um aço simples). Com o dente-36 do
   acervo carregado e passado em opts.dente, as garras são AJUSTADAS àquele dente (as quatro pontas
   tocam o colo abaixo da maior convexidade); sem ele, usa um colo genérico de molar/pré-molar.

     const g = SlidexAcervo.objetos.grampo.criar(THREE, { tipo: 'molar-asas', dente: SlidexAcervo.objetos['dente-36'] });
     dente.modelo.add(g.grupo);          // mesmas coordenadas do modelo do dente (mm, JAC vestibular em y = 0)
     g.pose('assentado');                // parado | aberto | assentado  → segundos
     onFrame((t, now, dt) => g.atualizar(dt));

   Tipos (sem marca nem número de catálogo no nome exibido):
     'molar-asas'      grampo para molar com asas
     'molar-sem-asas'  grampo para molar sem asas (garras largas)
     'pre-molar'       grampo para pré-molar (com asas)

   Coordenadas: as do MODELO do dente (dente.modelo): mm; y oclusal (+); o eixo do dente é o eixo y;
   z vestibular (+); x = m·lado (m = mesial +, como no gerador de dente). O arco passa SEMPRE pela
   DISTAL: no 36 (lado −1) a distal fica em +x; no 46 (lado +1), em −x. O lado vem do dente passado em
   opts.dente (D.internos.LADO, depois de D.definirLado) ou de opts.lado ('36' | '46' | −1 | +1); sem
   nada, o 36. Toda a geometria (garras, asas, furos, arco, âncoras, pontas de contato, abertura) é
   construída num referencial anatômico u = distal (+) e levada ao modelo por x = sx·u, com
   sx = −lado (+1 no 36, −1 no 46): o campo do grampo no 46 é campo(x) = campoU(−x), e a malha nasce
   dele (triângulos e normais já orientados; nada de inverter índices). No 36, sx = +1: o mesmo
   grampo de antes, vértice por vértice. grampo.distal = sx (o sinal de x da distal).

   Forma (campo de distância, malhado em tempo de carga, como o dente):
     - garras: lâmina de aço (espessura t) sobre uma "saia" em volta do dente: sobe íngreme junto do
       colo e dobra para uma aba quase horizontal (onde ficam os FUROS da pinça); a borda interna é
       arqueada entre as duas PONTAS de apreensão (só as pontas tocam o dente: 4 pontos);
     - asas: a aba da garra continua para mesial e distal, abrindo para fora;
     - arco: fita de aço (largura na vertical, espessura na horizontal) que liga as garras por
       distal, inclinada para cima; é a mola: abrir o grampo = flexionar o arco (deformação na CPU).
   Medidas (o que é medida de exemplar e o que é forma desenhada): ficha.md. */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  const N = A.nucleo;
  if (!N) throw new Error('[acervo] grampo: carregue acervo/nucleo/nucleo.js antes.');
  const { clamp, smin, smax, smoothstep, perfil } = N.sdf;
  const GRAU = Math.PI / 180;

  // ---------------------------------------------------------------- tipos
  // Ângulos (φ) contados a partir do meio da garra (vestibular ou lingual) para distal (+) e mesial (−).
  const TIPOS = {
    'molar-asas': {
      nome: 'Grampo para molar com asas', dente: 'molar',
      t: 1.15, pontaPhi: 40, fimPhi: 53, asaPhi: 70, asaV0: 3.3, arcoBorda: 1.15, folga: 0.75,
      L1: 2.4, raioDobra: 1.5, alfaBaixo: 64, alfaAlto: 24, L: 6.2,
      furoPhi: -9, furoV: 4.85, furoR: 0.95,
      arcoT: 1.35, arcoW: 3.0, arcoFolga: 4.8, arcoSobe: 4.2, arcoPhi: 40,
    },
    'molar-sem-asas': {
      nome: 'Grampo para molar sem asas', dente: 'molar',
      t: 1.2, pontaPhi: 42, fimPhi: 62, asaPhi: 0, asaV0: 0, arcoBorda: 1.0, folga: 0.85,
      L1: 2.3, raioDobra: 1.6, alfaBaixo: 62, alfaAlto: 22, L: 6.8,
      furoPhi: -12, furoV: 5.2, furoR: 1.0,
      arcoT: 1.4, arcoW: 3.5, arcoFolga: 5.0, arcoSobe: 4.4, arcoPhi: 46,
    },
    'pre-molar': {
      nome: 'Grampo para pré-molar', dente: 'pre-molar',
      t: 1.0, pontaPhi: 38, fimPhi: 50, asaPhi: 72, asaV0: 2.8, arcoBorda: 0.9, folga: 0.55,
      L1: 1.9, raioDobra: 1.2, alfaBaixo: 64, alfaAlto: 24, L: 5.2,
      furoPhi: -10, furoV: 4.0, furoR: 0.85,
      arcoT: 1.2, arcoW: 2.6, arcoFolga: 4.0, arcoSobe: 3.6, arcoPhi: 40,
    },
  };

  const MEDIDAS = {
    unidade: 'mm',
    fonte: 'forma desenhada sobre fotos de grampos de catálogo (vista oclusal) e o colo do dente-36 do acervo (Wheeler); ver ficha.md',
    espessuraLamina: { 'molar-asas': 1.15, 'molar-sem-asas': 1.2, 'pre-molar': 1.0, origem: 'forma desenhada (exemplar de aço de mola ~1 mm)' },
    furo: { diametro: '1,7–2,0', origem: 'forma desenhada (cabe a ponta da pinça, Ø ~1,3)' },
    contato: 'quatro pontas, abaixo da maior convexidade (calculado no dente, ver conferencia/)',
    coloGenerico: {
      molar: { md: 9.0, vl: 9.0, origem: 'Wheeler: primeiro molar inferior, colo MD 9,0 e VL 9,0' },
      'pre-molar': { md: 5.0, vl: 7.0, origem: 'Wheeler: segundo pré-molar inferior, colo MD 5,0 e VL 7,0' },
    },
  };

  // ---------------------------------------------------------------- colo do dente
  // Raio do dente (distância ao eixo y) na direção φw (0 = vestibular, +90° = distal: no referencial
  // anatômico u; o ponto do modelo é x = sx·sin φw·r) e altura y.
  // Com o dente-36: bissecção no campo do próprio dente (o MESMO que ele malha). Sem ele: colo
  // genérico (superelipse de expoente 3, maior convexidade a ~2 mm do colo).
  // Lado do dente: −1 (36, mesial em −x) ou +1 (46, mesial em +x). sx = −lado = sinal de x da distal.
  function ladoDe(opts, D) {
    const l = opts.lado;
    if (l === 1 || l === -1) return l;
    if (D && D.internos && (D.internos.LADO === 1 || D.internos.LADO === -1)) return D.internos.LADO;
    if (D && D.especie && typeof D.especie === 'object' && (D.especie.lado === 1 || D.especie.lado === -1)) return D.especie.lado;
    const id = String(l || (D && D.lado) || '36');
    return id === '46' ? 1 : -1;
  }
  function raioDoDente(opts, tipoDente) {
    const D = typeof opts.dente === 'string' ? (A.objetos || {})[opts.dente] : opts.dente;
    if (D && D.campo) {
      const ladoD = String(typeof opts.lado === 'number' ? (opts.lado > 0 ? '46' : '36') : opts.lado || D.lado || '36');   // o dente-46 (módulo próprio) já é o 46
      if (D.definirLado) D.definirLado(ladoD);
      const lado = ladoDe(opts, D); const SX = -lado;
      const nc = D.NCAMPOS || 6; const out = new Float64Array(nc);
      const f = (x, y, z) => { D.campo(x, y, z, out, 0); return out[0]; };
      const r = (fw, y) => {
        const sx = SX * Math.sin(fw); const sz = Math.cos(fw);
        let a = 1.0; let b = 9.5;
        if (f(sx * a, y, sz * a) > 0) return 0;
        if (f(sx * b, y, sz * b) < 0) return b;
        for (let k = 0; k < 28; k++) { const m = (a + b) / 2; if (f(sx * m, y, sz * m) < 0) a = m; else b = m; }
        return (a + b) / 2;
      };
      let jac = null;
      const I = D.internos;
      // m (mesial +) = lado·x = lado·sx·sin φw·4 = −sin φw·4 (u = distal +, em qualquer lado)
      if (I && I.jac) jac = (fw) => I.jac(lado * SX * Math.sin(fw) * 4, Math.cos(fw) * 4);
      return { r, jac, campo: f, real: true, lado, sx: SX };
    }
    const lado = ladoDe(opts, null);
    const g = tipoDente === 'pre-molar' ? { a: 2.5, b: 3.5, ga: 0.95, gb: 0.5 } : { a: 4.5, b: 4.5, ga: 0.9, gb: 0.85 };
    const r = (fw, y) => {
      const s = smoothstep(-0.5, 2.0, y) - 0.6 * smoothstep(3.0, 6.5, y);
      const a = g.a + g.ga * s; const b = g.b + g.gb * s;
      const u = Math.abs(Math.sin(fw)) / a; const v = Math.abs(Math.cos(fw)) / b;
      return 1 / Math.cbrt(u * u * u + v * v * v);
    };
    return { r, jac: () => 0, campo: null, real: false, lado, sx: -lado };
  }

  // ---------------------------------------------------------------- objeto
  const QUALIDADES = { ultra: { passo: 0.065 }, padrao: { passo: 0.085 }, rascunho: { passo: 0.14 } };
  const CACHE = new Map();

  function construir(opts = {}) {
    const T = { ...TIPOS[opts.tipo] || TIPOS['molar-asas'], ...(opts.ajuste || {}) };
    const dente = raioDoDente(opts, T.dente);
    const aB = T.alfaBaixo * GRAU; const aA = T.alfaAlto * GRAU;
    // perfil da saia (ρ para fora, η para cima) a partir da borda interna: reta íngreme L1, dobra
    // (arco de raio raioDobra) e aba quase horizontal até o comprimento L
    const PERFIL = [[0, 0, 0]];
    {
      let px = 0; let py = 0; let s = 0;
      const passo = (ang, comp, n) => { for (let i = 1; i <= n; i++) { px += Math.cos(ang) * comp / n; py += Math.sin(ang) * comp / n; s += comp / n; PERFIL.push([px, py, s]); } };
      passo(aB, T.L1, 4);
      const nArc = 16; const dAng = (aB - aA) / nArc; const corda = T.raioDobra * dAng;
      for (let i = 0; i < nArc; i++) passo(aB - dAng * (i + 0.5), corda, 1);
      passo(aA, T.L - s, 6);
    }
    const NPER = PERFIL.length;
    // distância 2D ao perfil (sem sinal) + parâmetro v (comprimento de arco) + normal do perfil
    const P_OUT = new Float64Array(4);
    function distPerfil(rho, eta) {
      let best = Infinity; let bv = 0; let bnx = 0; let bny = 1;
      for (let i = 0; i < NPER - 1; i++) {
        const [ax, ay, as] = PERFIL[i]; const [bx, by, bs] = PERFIL[i + 1];
        const vx = bx - ax; const vy = by - ay; const l2 = vx * vx + vy * vy;
        let t = ((rho - ax) * vx + (eta - ay) * vy) / l2;
        const tc = clamp(t, 0, 1);
        const dx = rho - ax - vx * tc; const dy = eta - ay - vy * tc;
        const d = dx * dx + dy * dy;
        if (d < best) { best = d; bv = as + (bs - as) * t; const l = Math.sqrt(l2); bnx = -vy / l; bny = vx / l; }
      }
      P_OUT[0] = Math.sqrt(best); P_OUT[1] = bv; P_OUT[2] = bnx; P_OUT[3] = bny;
      return P_OUT;
    }
    const pontoPerfil = (v) => {
      for (let i = 0; i < NPER - 1; i++) {
        const [ax, ay, as] = PERFIL[i]; const [bx, by, bs] = PERFIL[i + 1];
        if (v <= bs || i === NPER - 2) { const t = (v - as) / (bs - as); return [ax + (bx - ax) * t, ay + (by - ay) * t, Math.atan2(by - ay, bx - ax)]; }
      }
      return [0, 0, 0];
    };

    const pontoSup = (L, phi, v, lado = 0) => {
      const [rho, eta, ang] = pontoPerfil(v);
      const r = L.rb(phi) + rho - Math.sin(ang) * lado; const y = L.yb(phi) + eta + Math.cos(ang) * lado;
      return [Math.sin(phi) * r, y, L.s * Math.cos(phi) * r];
    };
    // borda interna de cada garra: (raio r_b, altura y_b) por φ. Nas pontas (±pontaPhi) a face
    // interna encosta no dente abaixo da maior convexidade; entre elas, a borda sobe (arqueada) e
    // se afasta (folga); para fora das pontas, sobe e abre (asas).
    const Pp = T.pontaPhi * GRAU; const Pf = T.fimPhi * GRAU; const Pw = Math.max(T.asaPhi * GRAU, Pf + 2 * GRAU);
    const lados = [1, -1].map((s) => {
      const fwDe = (phi) => (s > 0 ? phi : Math.PI - phi);
      // altura do contato e maior convexidade na direção de cada ponta
      const contato = [-Pp, Pp].map((phi) => {
        const fw = fwDe(phi);
        let yH = 0; let rH = 0;
        for (let y = -0.5; y <= 6; y += 0.1) { const r = dente.r(fw, y); if (r > rH) { rH = r; yH = y; } }
        const j = dente.jac ? dente.jac(fw) : 0;
        const yc = Math.min(j + 0.85, yH - 0.55);
        return { phi, fw, yc, rc: dente.r(fw, yc), yHoc: yH, rHoc: rH, jac: j };
      });
      const tab = [];
      const t2 = T.t / 2 / Math.sin(aB);
      const ajuste = [0, 0];   // correção radial por ponta (calibrada abaixo: cada ponta encosta)
      const bump = (phi, k) => Math.exp(-(((phi - contato[k].phi) / (11 * GRAU)) ** 2));
      for (let k = -100; k <= 100; k++) {
        const phi = (k / 100) * (Pw + 4 * GRAU);
        const a = Math.abs(phi);
        const fr = clamp((phi + Pp) / (2 * Pp), 0, 1);
        const yc = contato[0].yc + (contato[1].yc - contato[0].yc) * fr;
        // superfície lisa (sem vinco): folga e altura com mínimo suave na ponta; a PONTA em si é
        // recortada só na borda (vBorda), não na lâmina inteira
        const q = a / Pp; const q2 = (q * q - 1) * (q * q - 1);
        const folga = T.folga * q2 * (q > 1 ? 0.95 : 1);
        const arco = 0.35 * T.arcoBorda * q2 * (q > 1 ? 0.5 : 1);
        let vB;
        if (q <= 1) vB = T.arcoBorda * (1 - q * q * q);
        else vB = Math.min(T.L, 1.7 * T.arcoBorda * Math.pow((a - Pp) / (Pf - Pp), 1.1));
        const yb = yc + arco;
        const rb = dente.r(fwDe(phi), yc) + folga + t2;
        tab.push([phi, rb, yb, vB]);
      }
      const L = { s, fwDe, contato, ajuste };
      const montar = () => {
        L.rb = perfil(tab.map((p) => [p[0], p[1] + ajuste[0] * bump(p[0], 0) + ajuste[1] * bump(p[0], 1)]), 0.002);
        L.yb = perfil(tab.map((p) => [p[0], p[2]]), 0.002);
        L.vBorda = perfil(tab.map((p) => [p[0], p[3]]), 0.002);
      };
      montar();
      // calibração: a face interna perto de cada ponta encosta no dente (menor distância ≈ 0,03 mm)
      if (dente.campo) {
        for (let it = 0; it < 4; it++) {
          contato.forEach((c, k) => {
            let mn = Infinity;
            for (let dphi = -7; dphi <= 7; dphi += 1) for (let v = 0.2; v <= 2.4; v += 0.2) {
              if (v < L.vBorda(c.phi + dphi * GRAU) + 0.15) continue;
              const p = pontoSup(L, c.phi + dphi * GRAU, v, T.t / 2);
              mn = Math.min(mn, dente.campo(dente.sx * p[0], p[1], p[2]));   // p em u → modelo
            }
            ajuste[k] -= (mn - 0.03) * 1.05;
            c.folgaAntes = mn;
          });
          montar();
        }
      }
      return L;
    });

    // arco (fita de aço): circunferência pelas duas pontas de fixação (alto da garra, lado distal) e
    // pelo ápice distal, num plano inclinado para cima
    const fix = lados.map((L) => {
      const phi = T.arcoPhi * GRAU; const [rho, eta] = pontoPerfil(T.L - 0.9);
      const r = L.rb(phi) + rho; const y = L.yb(phi) + eta;
      return [Math.sin(phi) * r, y, L.s * Math.cos(phi) * r];
    });
    const rDistal = dente.r(Math.PI / 2, 3.0);
    const apice = [rDistal + T.arcoFolga, Math.max(fix[0][1], fix[1][1]) + T.arcoSobe, 0];
    const Mx = (fix[0][0] + fix[1][0]) / 2; const My = (fix[0][1] + fix[1][1]) / 2; const zb = (fix[0][2] - fix[1][2]) / 2;
    const e1 = [apice[0] - Mx, apice[1] - My, 0]; const dA = Math.hypot(e1[0], e1[1]); e1[0] /= dA; e1[1] /= dA;
    const cArco = (dA * dA - zb * zb) / (2 * dA); const Rarco = dA - cArco;
    const Carco = [Mx + e1[0] * cArco, My + e1[1] * cArco, (fix[0][2] + fix[1][2]) / 2];
    const nArco = [e1[1], -e1[0], 0];   // e1 × z
    const psiFim = Math.atan2(zb, -cArco);

    // ------------------------------------------------ campo
    const sdBox = (px, py, bx, by, r) => { const qx = Math.abs(px) - bx + r; const qy = Math.abs(py) - by + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; };
    const furoPhi = T.furoPhi * GRAU;
    function garra(L, x, y, z) {
      const phi = Math.atan2(x, L.s * z);
      if (Math.abs(phi) > Pw + 3 * GRAU) return 9;
      const r = Math.hypot(x, z);
      const rb = L.rb(phi); const yb = L.yb(phi);
      const rho = r - rb; const eta = y - yb;
      if (rho < -3 || rho > 9 || eta < -3 || eta > 9) return 6;
      const D = distPerfil(rho, eta);
      // correção de Lipschitz: a borda varia com φ (cisalhamento da saia)
      const dS = (L.rb.d(phi) * D[2] + L.yb.d(phi) * D[3]) / Math.max(r, 1);
      const lam = Math.sqrt(1 + dS * dS);
      const dSheet = (D[0] - T.t / 2) / lam;
      const v = D[1]; const u = phi * 9.0;   // u em "mm" (raio de referência 9 mm, o da aba)
      // contorno na superfície: garra (v de 0 a L, φ até fimPhi) ∪ asas (parte alta, até asaPhi)
      const vb = L.vBorda(phi); const dvb = L.vBorda.d(phi) / 9.0;
      let dOut = smax(smax(Math.abs(u) - Pf * 9.0, v - T.L, 0.8), (vb - v) / Math.sqrt(1 + dvb * dvb), 0.22);
      if (T.asaPhi > 0) {
        const vw = (T.asaV0 + T.L) / 2; const hw = (T.L - T.asaV0) / 2 - 0.15;
        dOut = smin(dOut, sdBox(u, v - vw, Pw * 9.0, hw, hw * 0.98), 1.0);
      }
      let d = smax(dSheet, dOut, 0.32);
      // furo da pinça (perpendicular à aba)
      const dh = Math.hypot((phi - furoPhi) * r, v - T.furoV) - T.furoR;
      d = smax(d, -dh, 0.18);
      return d;
    }
    function arco(x, y, z) {
      const px = x - Carco[0]; const py = y - Carco[1]; const pz = z - Carco[2];
      const h = px * nArco[0] + py * nArco[1];
      const qx = px - h * nArco[0]; const qy = py - h * nArco[1];
      const a1 = qx * e1[0] + qy * e1[1];
      const rho = Math.hypot(a1, pz);
      const psi = Math.atan2(pz, a1);
      let d = sdBox(rho - Rarco, h, T.arcoT / 2, T.arcoW / 2, 0.45);
      const fora = Math.abs(psi) - psiFim;
      if (fora > 0) d = Math.max(d, fora * rho - 0.2);
      return d;
    }
    // campo no referencial anatômico (u = distal +) e no do modelo (x = sx·u)
    const SX = dente.sx;
    function campoU(u, y, z, out) {
      let d = Math.min(garra(lados[0], u, y, z), garra(lados[1], u, y, z));
      d = smin(d, arco(u, y, z), 0.9);
      out[0] = d;
      return out;
    }
    const campo = SX > 0 ? campoU : (x, y, z, out) => campoU(-x, y, z, out);
    const uMin = -12.5; const uMax = Math.max(apice[0] + 2.5, 10);
    const caixa = {
      min: [SX > 0 ? uMin : -uMax, Math.min(lados[0].contato[0].yc, lados[1].contato[0].yc) - 1.6, -13],
      max: [SX > 0 ? uMax : -uMin, apice[1] + 2.2, 13],
    };
    const paraModelo = (p) => [SX * p[0], p[1], p[2]];

    // pontos de referência (sem deformação)
    const pontoSuperficie = pontoSup;   // lado > 0: face interna (normal do perfil para dentro/cima)
    const furos = lados.map((L) => {
      const c = pontoSuperficie(L, furoPhi, T.furoV, 0);
      const [, , ang] = pontoPerfil(T.furoV);
      const er = [Math.sin(furoPhi), 0, L.s * Math.cos(furoPhi)];
      const n = [-Math.sin(ang) * er[0], Math.cos(ang), -Math.sin(ang) * er[2]];   // eixo do furo (para cima)
      return { centro: c, eixo: n };
    });
    const pontas = lados.map((L) => L.contato.map((c) => {
      const p = pontoSuperficie(L, c.phi, 0.05, T.t / 2);
      return { pos: p, ...c };
    }));
    // pontas: posição no modelo e direção φw no modelo (fwModelo: atan2(x, z) do ponto do modelo)
    pontas.forEach((par) => par.forEach((p) => { p.posU = p.pos; p.pos = paraModelo(p.pos); }));
    lados.forEach((L) => L.contato.forEach((c) => { c.fwModelo = Math.atan2(SX * Math.sin(c.fw), Math.cos(c.fw)); }));
    // tudo o que sai em "pontos" está no referencial anatômico (u); paraModelo leva ao modelo
    return { T, dente, lados, campo, campoU, caixa, furos, pontas, apice, fix, PERFIL, pontoSuperficie, sx: SX, lado: dente.lado, paraModelo };
  }

  // deformação da abertura: cada garra vai para fora (±z) δ mm; o arco flexiona (a parte junto da
  // garra acompanha, o ápice fica). Rotação leve: as pontas mesiais abrem um pouco mais.
  function campoAbertura(xFix, xApice) {
    const w = (x) => 1 - smoothstep(xFix - 0.5, xApice, x);
    const dw = (x) => { const e = 0.01; return (w(x + e) - w(x - e)) / (2 * e); };
    return { w, dw, rot: (x) => (x < xFix ? (xFix - x) * 0.035 : 0) };
  }

  function criar(THREE, opts = {}) {
    const q = QUALIDADES[opts.qualidade] || QUALIDADES.padrao;
    const passo = opts.passo || q.passo;
    const t0 = performance.now();
    // mesma forma (tipo, passo, dente) → mesma malha (cada grampo tem o próprio buffer: abre sozinho)
    const chave = `${opts.tipo || 'molar-asas'}|${passo}|${opts.dente ? String(opts.dente.id || opts.dente) : 'generico'}|${opts.lado || ''}|${JSON.stringify(opts.ajuste || {})}`;
    let cache = CACHE.get(chave);
    if (!cache) {
      const G0 = construir(opts);
      const r0 = N.malhar(G0.campo, 1, G0.caixa, passo, { campos: [0], projetar: true, margem: 2.0 });
      cache = { G: G0, res: r0 }; CACHE.set(chave, cache);
    }
    const G = cache.G; const res = cache.res;
    const m0 = res.malhas[0];
    const m = { ...m0, posicoes: m0.posicoes.slice(), normais: m0.normais.slice() };
    const tMalha = performance.now() - t0;
    const Mt = A.materiais;

    // geometria + tangentes "em volta do eixo" (o escovado e o reflexo anisotrópico seguem a volta)
    const geo = N.geometria(THREE, m);
    const nv = m.posicoes.length / 3;
    const base = m.posicoes.slice(); const baseN = m.normais.slice();
    const tan = new Float32Array(nv * 4);
    const calcTangentes = () => {
      const P = geo.attributes.position.array; const Nn = geo.attributes.normal.array;
      for (let i = 0; i < nv; i++) {
        let tx = -P[3 * i + 2]; let ty = 0; let tz = P[3 * i];   // ŷ × p (volta)
        const d = tx * Nn[3 * i] + tz * Nn[3 * i + 2];
        tx -= d * Nn[3 * i]; ty -= d * Nn[3 * i + 1]; tz -= d * Nn[3 * i + 2];
        let l = Math.hypot(tx, ty, tz);
        if (l < 1e-5) { tx = 1; ty = 0; tz = 0; l = 1; }
        tan[4 * i] = tx / l; tan[4 * i + 1] = ty / l; tan[4 * i + 2] = tz / l; tan[4 * i + 3] = 1;
      }
    };
    calcTangentes();
    geo.setAttribute('tangent', new THREE.BufferAttribute(tan, 4));

    const material = Mt && Mt.acoCirurgico
      ? Mt.acoCirurgico(THREE, { acabamento: opts.acabamento || (opts.tipo === 'molar-sem-asas' ? 'fosco' : 'acetinado'), escovado: 'giro' })
      : new THREE.MeshStandardMaterial({ color: '#d9dde2', metalness: 1, roughness: 0.2 });
    const materiais = { aco: material };

    const grupo = new THREE.Group(); grupo.name = `grampo-${opts.tipo || 'molar-asas'}`;
    const desce = new THREE.Group(); grupo.add(desce);          // descida até o colo
    const pivo = new THREE.Group(); desce.add(pivo);            // giro em volta do eixo do dente
    const malha = new THREE.Mesh(geo, material); malha.name = 'grampo'; malha.castShadow = true; malha.receiveShadow = true;
    pivo.add(malha);
    const partes = { grampo: malha };

    // ------------------------------------------------ abertura (flexão do arco)
    // (no referencial anatômico: u = SX·x, distal +; xFix e o ápice do arco estão em u)
    const SX = G.sx;
    const xFix = Math.max(G.fix[0][0], G.fix[1][0]);
    const AB = campoAbertura(xFix, G.apice[0]);
    let abertoAplicado = [NaN, NaN];
    function deslocar(p, dB, dL, out) {   // p no modelo
      const s = p[2] >= 0 ? 1 : -1;
      const d = s > 0 ? dB : dL;
      const u = SX * p[0];
      const w = AB.w(u);
      out[0] = p[0]; out[1] = p[1]; out[2] = p[2] + s * d * (w + AB.rot(u));
      return out;
    }
    function aplicarAbertura(dB, dL) {
      if (Math.abs(dB - abertoAplicado[0]) < 1e-4 && Math.abs(dL - abertoAplicado[1]) < 1e-4) return;
      abertoAplicado = [dB, dL];
      const P = geo.attributes.position.array; const Nn = geo.attributes.normal.array;
      for (let i = 0; i < nv; i++) {
        const x = base[3 * i]; const z = base[3 * i + 2]; const u = SX * x;
        const s = z >= 0 ? 1 : -1; const d = s > 0 ? dB : dL;
        const w = AB.w(u); const r = AB.rot(u);
        P[3 * i] = x; P[3 * i + 1] = base[3 * i + 1]; P[3 * i + 2] = z + s * d * (w + r);
        // normal: n' = J^{-T} n, com ∂z'/∂x = a (= SX·∂z'/∂u)
        const a = s * d * (AB.dw(u) + (u < xFix ? -0.035 : 0)) * SX;
        let nx = baseN[3 * i] - a * baseN[3 * i + 2]; const ny = baseN[3 * i + 1]; const nz = baseN[3 * i + 2];
        const l = Math.hypot(nx, ny, nz) || 1;
        Nn[3 * i] = nx / l; Nn[3 * i + 1] = ny / l; Nn[3 * i + 2] = nz / l;
      }
      geo.attributes.position.needsUpdate = true; geo.attributes.normal.needsUpdate = true;
      geo.computeBoundingSphere();
    }

    // ------------------------------------------------ assentamento: quanto cada garra abre até as
    // pontas descansarem no dente (contato de verdade com o campo do dente, sem penetrar)
    const assento = [0, 0];
    const conferencia = { real: G.dente.real, lados: [] };
    if (cache.assento) { assento[0] = cache.assento[0]; assento[1] = cache.assento[1]; conferencia.lados = cache.conferencia; }
    else if (G.dente.campo) {
      const f = G.dente.campo;
      const tmp = [0, 0, 0];
      [0, 1].forEach((k) => {
        const s = k === 0 ? 1 : -1;
        const idx = [];
        const yLim = Math.max(...G.lados[k].contato.map((c) => c.yc)) + 2.6;
        for (let i = 0; i < nv; i++) if (base[3 * i + 2] * s > 0 && SX * base[3 * i] < xFix - 0.5 && base[3 * i + 1] < yLim) idx.push(i);
        const minDist = (d) => {
          let mn = Infinity; let im = -1;
          for (const i of idx) {
            deslocar([base[3 * i], base[3 * i + 1], base[3 * i + 2]], k === 0 ? d : 0, k === 1 ? d : 0, tmp);
            const v = f(tmp[0], tmp[1], tmp[2]);
            if (v < mn) { mn = v; im = i; }
          }
          return [mn, im];
        };
        // bissecção em δ: menor distância ao dente = 0,02 mm (encosta, não entra)
        let a = -2.5; let b = 3.0;
        for (let it = 0; it < 22; it++) { const mdl = (a + b) / 2; if (minDist(mdl)[0] < 0.02) a = mdl; else b = mdl; }
        assento[k] = b;
        const [mn, im] = minDist(b);
        conferencia.lados.push({ lado: s > 0 ? 'vestibular' : 'lingual', abertura: b, distanciaMinima: mn, verticeMaisProximo: [base[3 * im], base[3 * im + 1], base[3 * im + 2]] });
      });
      cache.assento = assento.slice(); cache.conferencia = conferencia.lados;
    }

    // ------------------------------------------------ âncoras
    const ancoras = {};
    const ancora = (nome, p) => { const o = new THREE.Object3D(); o.name = `ancora-${nome}`; o.position.set(...p); pivo.add(o); ancoras[nome] = o; return o; };
    // (G.* em u; G.paraModelo leva ao modelo: no 46 a distal fica em −x)
    const M = G.paraModelo;
    ancora('furoV', M(G.furos[0].centro)); ancora('furoL', M(G.furos[1].centro));
    ancora('arco', M([G.apice[0] + 0.6, G.apice[1], 0]));
    const nomesP = [['pontaMV', 'pontaDV'], ['pontaML', 'pontaDL']];
    G.pontas.forEach((par, k) => par.forEach((p, j) => ancora(nomesP[k][j], p.pos)));
    if (G.T.asaPhi > 0) G.lados.forEach((L, k) => ancora(k ? 'asaL' : 'asaV', M(G.pontoSuperficie(L, -(G.T.asaPhi - 6) * GRAU, (G.T.asaV0 + G.T.L) / 2))));
    ancora('garraV', M(G.pontoSuperficie(G.lados[0], 0, G.T.L * 0.55))); ancora('garraL', M(G.pontoSuperficie(G.lados[1], 0, G.T.L * 0.55)));

    // ------------------------------------------------ estado e poses
    // abertura: mm por garra (+ abre); assento 0..1 soma a abertura calibrada de cada lado;
    // descida: mm acima do assento; giro/velGiro: turntable em volta do eixo do dente.
    const estado = { abertura: -0.7, assento: 0, descida: 12, giro: 0, velGiro: 0, externo: false };
    const POSES = {
      parado: { abertura: -0.7, assento: 0, descida: 12 },
      aberto: { abertura: 2.4, assento: 0, descida: 12 },
      assentado: { abertura: 0, assento: 1, descida: 0 },
      'sobre-o-dente': { abertura: 2.4, assento: 0, descida: 0 },
    };
    let tweens = [];
    const tw = (chave, para, atraso, dur) => tweens.push({ chave, de: null, para, t: -atraso, dur });
    function pose(p, o = {}) {
      const st = typeof p === 'string' ? POSES[p] : p;
      if (!st) throw new Error(`[acervo] grampo: pose "${p}" não existe (${Object.keys(POSES).join(', ')})`);
      tweens = [];
      estado.externo = false;
      if (o.instantaneo) { Object.assign(estado, st); aplicar(); return 0; }
      const dur = o.duracao || 1.2;
      // descer até o dente: abre antes (passa a maior convexidade), desce, e só então fecha
      if (st.descida < estado.descida - 0.5) {
        tw('abertura', Math.max(2.4, estado.abertura), 0, dur * 0.5); tw('assento', 0, 0, dur * 0.3);
        tw('descida', st.descida, dur * 0.45, dur);
        tw('abertura', st.abertura, dur * 1.5, dur * 0.6); tw('assento', st.assento, dur * 1.5, dur * 0.6);
        return dur * 2.1;
      }
      if (st.descida > estado.descida + 0.5) {
        tw('abertura', Math.max(2.4, st.abertura), 0, dur * 0.5); tw('assento', 0, 0, dur * 0.5);
        tw('descida', st.descida, dur * 0.45, dur);
        tw('abertura', st.abertura, dur * 1.5, dur * 0.6);
        return dur * 2.1;
      }
      tw('abertura', st.abertura, 0, dur); tw('assento', st.assento, 0, dur); tw('descida', st.descida, 0, dur);
      return dur;
    }
    function atualizar(dt) {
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
    const aberturaLado = (k) => estado.abertura + estado.assento * assento[k];
    function aplicar() {
      aplicarAbertura(aberturaLado(0), aberturaLado(1));
      desce.position.y = estado.descida;
      pivo.rotation.y = estado.giro;
    }
    aplicar();

    // furos na abertura atual (coordenadas do grupo): para a pinça
    const v3 = new THREE.Vector3();
    function furos(alvo) {
      return G.furos.map((F, k) => {
        const p = deslocar(M(F.centro), aberturaLado(0), aberturaLado(1), [0, 0, 0]);
        const pos = new THREE.Vector3(...p); const eixo = new THREE.Vector3(...M(F.eixo));
        if (alvo) { pivo.updateWorldMatrix(true, false); pos.applyMatrix4(pivo.matrixWorld); eixo.transformDirection(pivo.matrixWorld); }
        return { pos, eixo, lado: k ? 'lingual' : 'vestibular' };
      });
    }
    // contorno do grampo em planta (raio máximo por ângulo φw, coordenadas do modelo): para o lençol
    // esticar por cima dele ("sobre o grampo"); altura do topo por ângulo e mapa de alturas
    function envoltoria(nAng = 360) {
      const P = geo.attributes.position.array;
      const raio = new Float32Array(nAng); const alt = new Float32Array(nAng);
      const ymin = new Float32Array(nAng).fill(99);
      for (let i = 0; i < nv; i++) {
        const x = P[3 * i]; const y = P[3 * i + 1]; const z = P[3 * i + 2];
        const fw = Math.atan2(x, z); const k = ((Math.round((fw / (2 * Math.PI)) * nAng) % nAng) + nAng) % nAng;
        const r = Math.hypot(x, z);
        if (r > raio[k]) { raio[k] = r; alt[k] = y; }
        if (y < ymin[k]) ymin[k] = y;
      }
      return { raio, altura: alt, nAng, descida: estado.descida };
    }

    function dispose() { geo.dispose(); material.dispose(); }
    const info = { triangulos: m.indices.length / 3, vertices: nv, ms: Math.round(performance.now() - t0), msMalha: Math.round(tMalha), passo, avaliacoes: res.avaliacoes, ajustadoAoDente: G.dente.real, assento: assento.slice(), arcoPara: SX > 0 ? '+x (distal)' : '−x (distal)' };
    return {
      grupo, desce, pivo, partes, materiais, ancoras, poses: POSES, estado, pose, atualizar, aplicar, dispose, info,
      medidas: MEDIDAS, tipo: opts.tipo || 'molar-asas', nome: G.T.nome, furos, envoltoria, campo: G.campo, construcao: G,
      distal: SX, lado: G.lado,   // distal: sinal de x da distal no modelo (+1 no 36, −1 no 46); lado do dente (−1 | +1)
      conferencia, aberturaLado, assento,
      ocupado: () => Math.max(0, ...tweens.map((w) => w.dur - w.t)),
    };
  }

  A.objetos.grampo = {
    id: 'grampo',
    nome: 'Grampos para isolamento absoluto (molar com asas, molar sem asas, pré-molar)',
    tipos: Object.fromEntries(Object.entries(TIPOS).map(([k, v]) => [k, v.nome])),
    medidas: MEDIDAS,
    construir, criar,
  };
})(typeof window !== 'undefined' ? window : globalThis);
