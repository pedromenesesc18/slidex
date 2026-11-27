/* Slidex · acervo 3D · arcada — arcadas superior e inferior permanentes, numeração FDI (11–48).

   Script clássico (abre do disco, sem rede). Precisa de acervo/nucleo/nucleo.js (versão 2: malha
   em segundo plano + cache) antes; usa acervo/materiais/materiais.js e acervo/materiais/arcada.js se
   estiverem carregados (senão, materiais simples).

     const arc = SlidexAcervo.objetos.arcada.criar(THREE, { qualidade: 'padrao', terceirosMolares: true });
     scene.add(arc.grupo);
     await arc.pronto;                          // as malhas nascem em segundo plano (Web Workers)
     arc.pose('oclusal-inferior');              // frontal, oclusal-superior, abertura, destaque, quadrantes…
     arc.pose('destaque', { dente: '36' });     // um dente sai da arcada (o "localizador")
     api.label(el, arc.ancoras['36']);          // rótulos FDI em HTML

   API (a mesma de todo objeto do acervo — veja acervo/README.md), mais:
     dentes: { '11': { grupo, esmalte, raiz, fdi, tipo, … }, … }, pronto (Promise),
     destacar(lista | null, { cor }) acende dentes, ancoras[fdi] (coroa) e ancoras[fdi + 'v'] (face vestibular),
     tabela (medidas de Wheeler por tipo), conferir() (dimensões medidas na malha × tabela).

   Coordenadas: mm; origem no plano oclusal, entre os incisivos centrais inferiores e os primeiros
   molares; +y para cima (coroas inferiores para cima), +z para a frente (vestibular dos
   incisivos), +x para a ESQUERDA do paciente (quadrantes 2 e 3): de frente para o rosto (câmera
   em +z), o lado direito do paciente fica à esquerda da imagem, como na clínica.

   Cada dente tem o seu campo no próprio referencial (m = mesial +, b = vestibular +, y = oclusal +,
   y = 0 na JAC vestibular), com as medidas da tabela de Wheeler (coroa, raiz, MD e VL na coroa e
   no colo, curvatura da JAC). O primeiro molar inferior usa exatamente a forma do dente-36 do
   acervo (sem a polpa). A forma interna fica simplificada (a arcada mostra a forma externa); os
   canais estão no dente-36. Dentes do lado esquerdo e direito são espelhos (16 malhas únicas). */
function arcadaFabrica(raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  const N = A.nucleo;
  if (!N) throw new Error('[acervo] arcada: carregue acervo/nucleo/nucleo.js antes.');
  const { clamp, mix, smoothstep, smin, smax, perfil, elipse, superelipse3, segmento, polilinha, ruido3 } = N.sdf;

  // =====================================================================================
  // ---------------------------------------------------------------- medidas (tabela)
  // =====================================================================================
  // Wheeler’s Dental Anatomy, Physiology and Occlusion (Nelson & Ash), "Table of measurements of
  // the teeth" (Wheeler): coroa (cérvico-oclusal/incisal), raiz, MD da coroa e do colo, VL da coroa
  // e do colo, curvatura da JAC na mesial e na distal. mm.
  const TABELA = {
    sup: {
      I1: { nome: 'incisivo central superior', coroa: 10.5, raiz: 13.0, md: 8.5, mdColo: 7.0, vl: 7.0, vlColo: 6.0, jacM: 3.5, jacD: 2.5 },
      I2: { nome: 'incisivo lateral superior', coroa: 9.0, raiz: 13.0, md: 6.5, mdColo: 5.0, vl: 6.0, vlColo: 5.0, jacM: 3.0, jacD: 2.0 },
      C: { nome: 'canino superior', coroa: 10.0, raiz: 17.0, md: 7.5, mdColo: 5.5, vl: 8.0, vlColo: 7.0, jacM: 2.5, jacD: 1.5 },
      PM1: { nome: 'primeiro pré-molar superior', coroa: 8.5, raiz: 14.0, md: 7.0, mdColo: 5.0, vl: 9.0, vlColo: 8.0, jacM: 1.0, jacD: 0.0 },
      PM2: { nome: 'segundo pré-molar superior', coroa: 8.5, raiz: 14.0, md: 7.0, mdColo: 5.0, vl: 9.0, vlColo: 8.0, jacM: 1.0, jacD: 0.0 },
      M1: { nome: 'primeiro molar superior', coroa: 7.5, raiz: 12.0, raizP: 13.0, md: 10.0, mdColo: 8.0, vl: 11.0, vlColo: 10.0, jacM: 1.0, jacD: 0.0 },
      M2: { nome: 'segundo molar superior', coroa: 7.0, raiz: 11.0, raizP: 12.0, md: 9.0, mdColo: 7.0, vl: 11.0, vlColo: 10.0, jacM: 1.0, jacD: 0.0 },
      M3: { nome: 'terceiro molar superior', coroa: 6.5, raiz: 11.0, md: 8.5, mdColo: 6.5, vl: 10.0, vlColo: 9.5, jacM: 1.0, jacD: 0.0 },
    },
    inf: {
      I1: { nome: 'incisivo central inferior', coroa: 9.0, raiz: 12.5, md: 5.0, mdColo: 3.5, vl: 6.0, vlColo: 5.3, jacM: 3.0, jacD: 2.0 },
      I2: { nome: 'incisivo lateral inferior', coroa: 9.5, raiz: 14.0, md: 5.5, mdColo: 4.0, vl: 6.5, vlColo: 5.8, jacM: 3.0, jacD: 2.0 },
      C: { nome: 'canino inferior', coroa: 11.0, raiz: 16.0, md: 7.0, mdColo: 5.5, vl: 7.5, vlColo: 7.0, jacM: 2.5, jacD: 1.0 },
      PM1: { nome: 'primeiro pré-molar inferior', coroa: 8.5, raiz: 14.0, md: 7.0, mdColo: 5.0, vl: 7.5, vlColo: 6.5, jacM: 1.0, jacD: 0.0 },
      PM2: { nome: 'segundo pré-molar inferior', coroa: 8.0, raiz: 14.5, md: 7.0, mdColo: 5.0, vl: 8.0, vlColo: 7.0, jacM: 1.0, jacD: 0.0 },
      M1: { nome: 'primeiro molar inferior', coroa: 7.5, raiz: 14.0, md: 11.0, mdColo: 9.0, vl: 10.5, vlColo: 9.0, jacM: 1.0, jacD: 0.0 },
      M2: { nome: 'segundo molar inferior', coroa: 7.0, raiz: 13.0, md: 10.5, mdColo: 8.0, vl: 10.0, vlColo: 9.0, jacM: 1.0, jacD: 0.0 },
      M3: { nome: 'terceiro molar inferior', coroa: 7.0, raiz: 11.0, md: 10.0, mdColo: 7.5, vl: 9.5, vlColo: 9.0, jacM: 1.0, jacD: 0.0 },
    },
  };
  const TIPOS = ['I1', 'I2', 'C', 'PM1', 'PM2', 'M1', 'M2', 'M3'];   // posição 1–8 no FDI

  // =====================================================================================
  // ---------------------------------------------------------------- gerador de dente
  // =====================================================================================
  // Generalização do campo do dente-36: contorno lateral (superelipse com meias-larguras mesial,
  // distal, vestibular e lingual por altura) ∩ topo (face oclusal de cúspides, ou borda incisal /
  // ponta do canino) ∪ raízes (eixo curvo, larguras por altura, ápice arredondado). Cada tipo tem
  // a sua receita; as larguras vêm da tabela e as formas (posição das cúspides, curvas) são
  // desenhadas — ficha.md separa uma coisa da outra.

  // Perfis-modelo dos posteriores: os do 36 (dente-36.js), mapeados de forma afim para as medidas
  // de cada dente (colo → colo, maior largura → maior largura; alturas na proporção da coroa).
  const MODELO_POST = {
    am: [[-4.6, 4.2], [-3.5, 4.25], [-2, 4.35], [0, 4.5], [1, 4.75], [2.5, 5.15], [4.5, 5.45], [5.4, 5.5], [6.5, 5.22], [8, 4.6], [9.2, 4.1]],
    ad: [[-4.6, 4.15], [-3.5, 4.2], [-2, 4.3], [0, 4.45], [1, 4.7], [2.5, 5.1], [4.4, 5.42], [5.3, 5.33], [6.5, 4.95], [8, 4.35], [9.2, 3.9]],
    bv: [[-4.6, 4.1], [-3.5, 4.2], [-2, 4.35], [0, 4.5], [1, 4.98], [1.8, 5.25], [3, 5.15], [4.5, 4.8], [6, 4.22], [7.5, 3.45], [9.2, 2.7]],
    bl: [[-4.6, 4.1], [-3.5, 4.2], [-2, 4.35], [0, 4.5], [1.5, 4.85], [3, 5.22], [4.2, 5.33], [5.5, 5.18], [6.8, 4.62], [8, 3.95], [9.2, 3.4]],
    colo: { am: 4.5, ad: 4.45, bv: 4.5, bl: 4.5 }, max: { am: 5.5, ad: 5.42, bv: 5.25, bl: 5.33 }, H: 7.5,
  };
  function perfilAfim(nos, colo, max, novoColo, novoMax, escY, escYraiz = 1) {
    const k = (novoMax - novoColo) / (max - colo);
    return perfil(nos.map(([y, v]) => [y >= 0 ? y * escY : y * escYraiz, novoColo + (v - colo) * k]));
  }
  // Raiz única: centro (curva distal no terço apical), larguras afinando até o ápice.
  function raizUnica(t, o = {}) {
    const L = o.L || t.raiz; const a0 = o.a0 ?? t.mdColo / 2; const b0 = o.b0 ?? t.vlColo / 2;
    const taper = o.taper || [[0, 1], [0.33, 0.87], [0.66, 0.64], [0.88, 0.42], [1, 0.3]];
    const ys = (s) => -s * L;
    const curva = o.curvaDistal ?? 0.5; const curvaV = o.curvaVest ?? 0;
    return {
      apice: -L, s0a: o.s0a || 1.6, s0b: o.s0b || 1.4,
      cm: perfil([[0.6, o.m0 || 0], [ys(0.5), (o.m0 || 0) - 0.1 * curva], [ys(0.8), (o.m0 || 0) - 0.55 * curva], [ys(1.02), (o.m0 || 0) - curva]]),
      cb: perfil([[0.6, o.b0c || 0], [ys(0.6), (o.b0c || 0) + 0.3 * curvaV], [ys(1.02), (o.b0c || 0) + curvaV]]),
      a: perfil(taper.map(([s, f]) => [ys(s) + (s === 0 ? 0.6 : 0), a0 * f * (o.fa ? o.fa(s) : 1)])),
      bb: perfil(taper.map(([s, f]) => [ys(s) + (s === 0 ? 0.6 : 0), b0 * (o.fb ? o.fb(s, f) : f)])),
      sulco: o.sulco || (() => 0), sulcoLados: o.sulcoLados || 2,
    };
  }
  function raizCampo(R, m, y, b) {
    const s = y - R.apice;
    const ta = s <= 0 ? 0 : Math.sqrt(Math.min(1, s / R.s0a));
    const tb = s <= 0 ? 0 : Math.sqrt(Math.min(1, s / R.s0b));
    const yc = Math.max(y, R.apice);
    const a = R.a(yc) * ta + 0.02;
    const bb = R.bb(yc) * tb + 0.02;
    const incl = R.cm.d(yc);
    const u = (m - R.cm(yc)) / Math.sqrt(1 + incl * incl);
    const v = b - R.cb(yc);
    let d = elipse(u, v, a, bb);
    const g = R.sulco(y);
    if (g > 0) {
      const lado = R.sulcoLados === 2 ? 1 : smoothstep(-0.2 * a, 0.5 * a, u * Math.sign(-R.cm(0) || 1));
      d += g * lado * Math.exp(-(v * v) / (0.36 * bb * bb)) * smoothstep(0.2 * a, 0.8 * a, Math.abs(u));
    }
    return Math.max(d, -s, y - 0.6);
  }

  // ------------------------------------------------ face oclusal (posteriores): como no 36
  function fazerOclusal(O) {
    const C = O.cuspides.map((c) => { const l = Math.hypot(...c.fora); return { ...c, fx: c.fora[0] / l, fz: c.fora[1] / l }; });
    const CR = O.cristas || []; const SU = O.sulcos || []; const SP = O.suplementares || []; const FO = O.fossetas || [];
    const SD = O.sDentro ?? 0.62; const SF = O.sFora ?? 1.05; const SL = O.sLado ?? 0.9;
    const KE = O.kEsmalte ?? 0.42; const KS = O.kSuave ?? 0.75;
    const VAL = new Float64Array(C.length + CR.length);
    const prof = O.profSulco ?? 0.32;
    return function oclusal(m, b, out) {
      let n = 0;
      for (let i = 0; i < C.length; i++) {
        const c = C[i];
        const dm = m - c.m; const db = b - c.b;
        const dp = dm * c.fx + db * c.fz; const dq = -dm * c.fz + db * c.fx;
        const sp = dp > 0 ? dp * (c.sFora ?? SF) : dp * (c.sDentro ?? SD);
        const sq = dq * (c.sLado ?? SL);
        VAL[n++] = c.H - (Math.sqrt(sp * sp + sq * sq + c.r * c.r) - c.r);
      }
      for (let i = 0; i < CR.length; i++) {
        const c = CR[i];
        const d = segmento(m, b, c.a[0], c.a[1], c.b[0], c.b[1]);
        if (c.dentro !== undefined) {
          const lado = (m - (c.a[0] + c.b[0]) / 2) * c.dentro;
          const s = lado > 0 ? 0.95 : 1.35;
          VAL[n++] = c.H - (Math.sqrt(d * s * d * s + 0.09) - 0.3);
        } else VAL[n++] = c.H - (Math.sqrt(d * (c.s || 1.1) * d * (c.s || 1.1) + 0.09) - 0.3);   // crista oblíqua/transversa
      }
      let h = VAL[0]; let hs = VAL[0];
      for (let i = 1; i < n; i++) { h = -smin(-h, -VAL[i], KE); hs = -smin(-hs, -VAL[i], KS); }
      let f = 0;
      for (let i = 0; i < SU.length; i++) { const d = polilinha(m, b, SU[i]); if (d < 0.7) f = Math.max(f, prof * Math.exp(-(d * d) / (0.18 * 0.18))); }
      for (let i = 0; i < SP.length; i++) { const d = polilinha(m, b, SP[i]); if (d < 0.4) f = Math.max(f, 0.13 * Math.exp(-(d * d) / (0.11 * 0.11))); }
      for (let i = 0; i < FO.length; i++) { const [pm, pb, pr] = FO[i]; const d2 = (m - pm) * (m - pm) + (b - pb) * (b - pb); if (d2 < 0.5) f = Math.max(f, (0.3 + pr) * Math.exp(-d2 / 0.05)); }
      out[0] = h - f; out[1] = hs;
      return out;
    };
  }

  // ------------------------------------------------ dente genérico
  // D = { id, arc, t (tabela), am, ad, bv, bl (perfis), cisalha (romboide dos molares superiores),
  //       oclusal (fn) | incisal ({ ... }), raizes: [R], furca (y do fim do tronco), furcaFundo,
  //       faces: [{ lado: 1|-1, m, prof, y0, y1, larg }] (sulcos nas faces livres), caixa }
  function fazerDente(D) {
    const t = D.t;
    const jac = (m, b) => { const r = Math.hypot(m, b) || 1; return t.jacM * smoothstep(0.15, 0.95, m / r) + t.jacD * smoothstep(0.15, 0.95, -m / r); };
    const { am, ad, bv, bl } = D;
    const cis = D.cisalha || 0;
    const LAT = new Float64Array(2);
    const IN = D.incisal;
    function lateral(m, y, b) {
      const mc = m - cis * b * smoothstep(-1, 2, y);         // romboide (molares superiores)
      const bc = b - (IN && IN.cb ? IN.cb(y) : 0);            // eixo da coroa (anteriores)
      const a = (mc >= 0 ? am(y) : ad(y)) * (1 - (D.estreitaL ?? 0.06) * clamp(-bc / 5, 0, 1));
      const bw = (bc >= 0 ? bv(y) : bl(y)) * (1 - (D.estreitaD ?? 0.05) * clamp(-mc / 5.5, 0, 1));
      let d = superelipse3(mc, bc, a, bw);
      if (D.furcaFundo && y < -0.5) d += D.furcaFundo(m, y, b);
      LAT[1] = d;
      if (IN && bc < 0.5) {
        // fossa lingual: a face lingual afunda no meio e deixa as cristas marginais nas bordas
        const wm = IN.fossa(mc / a);
        if (wm > 0) d += IN.prof * wm * smoothstep(IN.y0, IN.y1, y) * (1 - smoothstep(IN.y2, IN.y3, y)) * smoothstep(0.5, -1.0, bc);
      }
      if (D.faces) for (let i = 0; i < D.faces.length; i++) {
        const f = D.faces[i];
        const lado = smoothstep(f.b0 ?? 2.0, f.b1 ?? 3.6, f.lado * b);
        if (lado > 0) d += f.prof * Math.exp(-((m - f.m) ** 2) / (f.larg || 0.2)) * smoothstep(f.y0, f.y1, y) * lado;
      }
      LAT[0] = d;
      return LAT;
    }
    const OC = new Float64Array(2); const OCm = new Float64Array(2); const OCb = new Float64Array(2);
    const topoY = D.topoMin ?? 2.6;
    function topo(m, y, b) {
      if (y < topoY) { OC[0] = OC[1] = y - 99; return OC; }
      if (IN) {
        // borda incisal / ponta do canino (só depende de m) — a espessura vem do contorno lateral
        const h = IN.topo(m, b);
        OC[0] = OC[1] = (y - h) / Math.sqrt(1 + IN.inclinacao * IN.inclinacao);
        return OC;
      }
      const e = 0.04;
      D.oclusal(m, b, OC); D.oclusal(m + e, b, OCm); D.oclusal(m, b + e, OCb);
      for (let i = 0; i < 2; i++) {
        const gm = (OCm[i] - OC[i]) / e; const gb = (OCb[i] - OC[i]) / e;
        OC[i] = (y - OC[i]) / Math.sqrt(1 + gm * gm + gb * gb);
      }
      return OC;
    }
    const furca = D.furca ?? -1.2;
    const kFurca = D.kFurca ?? 0.8; const kRaiz = D.kRaiz ?? 0.85;
    // out[0] superfície externa · out[1] altura acima da JAC (e > 0: esmalte)
    function campo(m, y, b, out) {
      lateral(m, y, b);
      if (LAT[1] > 1.6) { OC[0] = -9; } else topo(m, y, b);
      let dente = smax(LAT[0], OC[0], D.kTopo ?? 0.5);
      let raizes = 99;
      if (y < 3.0) for (let i = 0; i < D.raizes.length; i++) raizes = Math.min(raizes, raizCampo(D.raizes[i], m, y, b));
      dente = smin(smax(dente, (typeof furca === 'function' ? furca(m, b) : furca) - y, kFurca), raizes, kRaiz);
      const e = y - jac(m, b);
      if (e > 0 && dente > -0.3 && dente < 0.3) dente += 0.012 * ruido3(m * 3.1, y * 3.1, b * 3.1) * smoothstep(0, 1, e);
      out[0] = dente; out[1] = e;
      return out;
    }
    return { ...D, campo, jac, lateral, NCAMPOS: 2 };
  }

  // ------------------------------------------------ receitas por tipo
  const H_ = (t, f) => t.coroa * f;
  // posteriores: perfis do 36 mapeados para as medidas do dente
  function perfisPosteriores(t, o = {}) {
    const M = MODELO_POST; const ey = t.coroa / M.H;
    const ajuste = (nos, f) => (f ? nos.map(([y, v]) => [y, f(y, v)]) : nos);
    return {
      am: perfilAfim(ajuste(M.am, o.fam), M.colo.am, M.max.am, t.mdColo / 2, t.md / 2, ey),
      ad: perfilAfim(ajuste(M.ad, o.fad), M.colo.ad, M.max.ad, t.mdColo / 2 - 0.05, t.md / 2 - 0.08, ey),
      bv: perfilAfim(ajuste(M.bv, o.fbv), M.colo.bv, M.max.bv, t.vlColo / 2, t.vl / 2 - (o.vlMenosV || 0), ey),
      bl: perfilAfim(ajuste(M.bl, o.fbl), M.colo.bl, M.max.bl, t.vlColo / 2, t.vl / 2 + (o.vlMaisL || 0.04), ey),
    };
  }
  // cúspides em coordenadas normalizadas: m / (MD/2), b / (VL/2), H / coroa
  const cusp = (t, id, mn, bn, hn, r, fora, extra = {}) => ({ id, m: (mn * t.md) / 2, b: (bn * t.vl) / 2, H: hn * t.coroa, r, fora, ...extra });
  const pt = (t, mn, bn) => [(mn * t.md) / 2, (bn * t.vl) / 2];

  const RECEITAS = {};
  // ---- primeiro molar inferior: o dente-36 (mesmos números de dente-36.js, sem a polpa)
  RECEITAS['inf-M1'] = (t) => {
    const CUSPIDES = [
      { id: 'MV', m: 3.35, b: 2.45, H: 7.35, r: 0.45, fora: [0.25, 1] },
      { id: 'DV', m: -0.35, b: 2.85, H: 7.15, r: 0.45, fora: [0, 1] },
      { id: 'D', m: -3.75, b: 1.65, H: 6.75, r: 0.4, fora: [-0.75, 0.66] },
      { id: 'ML', m: 2.95, b: -2.55, H: 7.85, r: 0.5, fora: [0.15, -1] },
      { id: 'DL', m: -1.85, b: -2.6, H: 7.65, r: 0.5, fora: [-0.12, -1] },
    ];
    return {
      am: perfil(MODELO_POST.am), ad: perfil(MODELO_POST.ad), bv: perfil(MODELO_POST.bv), bl: perfil(MODELO_POST.bl),
      cuspides: CUSPIDES,
      oclusal: fazerOclusal({
        cuspides: CUSPIDES,
        cristas: [{ a: [4.55, 1.85], b: [4.4, -2.1], H: 6.3, dentro: -1 }, { a: [-4.5, 1.0], b: [-4.15, -2.0], H: 6.05, dentro: 1 }],
        sulcos: [[[4.05, 0.05], [2.2, -0.05], [0.5, 0.15], [-1.4, 0.0], [-2.9, -0.15], [-3.65, -0.3]], [[1.45, 0.12], [1.35, 2.2], [1.25, 4.8]], [[-2.2, 0.0], [-2.3, 1.8], [-2.55, 4.2]], [[0.5, 0.12], [0.45, -2.3], [0.4, -5.0]]],
        suplementares: [[[3.95, 0.0], [4.15, 1.2]], [[3.95, 0.0], [4.0, -1.3]], [[-3.15, -0.15], [-3.6, 0.8]], [[-3.15, -0.15], [-3.4, -1.2]], [[2.2, -0.05], [2.0, -1.2]], [[-1.4, 0.0], [-1.1, 1.3]], [[-1.4, 0.0], [-0.9, -1.25]], [[2.2, -0.05], [2.6, 1.0]]],
        fossetas: [[0.45, 0.08, 0.22], [3.95, 0.0, 0.16], [-3.15, -0.15, 0.16]],
      }),
      raizes: [
        { apice: -14.0, s0a: 2.0, s0b: 0.9,
          cm: perfil([[0.6, 2.55], [-3.5, 2.6], [-6, 2.85], [-9, 2.75], [-11.5, 2.25], [-13.2, 1.6], [-14.2, 1.3]]), cb: perfil([[0.6, 0], [-14.2, 0]]),
          a: perfil([[0.6, 1.95], [-3.5, 1.72], [-6, 1.68], [-9, 1.55], [-11.5, 1.25], [-13, 0.95], [-14.2, 0.85]]),
          bb: perfil([[0.6, 4.35], [-3.5, 4.2], [-6, 3.95], [-9, 3.45], [-11.5, 2.7], [-13, 1.9], [-14.2, 1.55]]),
          sulco: (y) => 0.75 * smoothstep(-2.6, -5.0, y) * (1 - smoothstep(-11, -13.6, y)), sulcoLados: 2 },
        { apice: -13.0, s0a: 1.8, s0b: 1.2,
          cm: perfil([[0.6, -2.5], [-3.5, -2.55], [-6, -2.8], [-9, -3.15], [-11.5, -3.4], [-13.2, -3.5]]), cb: perfil([[0.6, 0], [-13.2, -0.1]]),
          a: perfil([[0.6, 1.95], [-3.5, 1.72], [-6, 1.63], [-9, 1.45], [-11, 1.15], [-13.2, 0.78]]),
          bb: perfil([[0.6, 4.0], [-3.5, 3.85], [-6, 3.5], [-9, 2.9], [-11, 2.2], [-13.2, 1.3]]),
          sulco: (y) => 0.28 * smoothstep(-3.0, -5.5, y) * (1 - smoothstep(-9, -12, y)), sulcoLados: 1 },
      ],
      furca: (m, b) => -3.4 + 0.1 * b,
      furcaFundo: (m, y, b) => 0.42 * Math.exp(-(m * m) / 0.8) * smoothstep(-0.6, -3.2, y) * smoothstep(2.0, 3.6, Math.abs(b)),
      faces: [
        { lado: 1, m: 1.3, prof: 0.3, y0: 3.6, y1: 5.2 }, { lado: 1, m: -2.35, prof: 0.2, y0: 5.0, y1: 6.2, larg: 0.16 },
        { lado: -1, m: 0.45, prof: 0.22, y0: 5.3, y1: 6.6 },
      ],
      caixa: { min: [-6.4, -15.0, -6.2], max: [6.4, 8.6, 6.2] },
    };
  };
  // ---- segundo molar inferior: 4 cúspides, sulcos em cruz, raízes mais juntas
  RECEITAS['inf-M2'] = (t) => {
    const C = [
      cusp(t, 'MV', 0.52, 0.5, 0.99, 0.45, [0.3, 1]), cusp(t, 'DV', -0.46, 0.52, 0.96, 0.45, [-0.3, 1]),
      cusp(t, 'ML', 0.5, -0.5, 1.06, 0.5, [0.2, -1]), cusp(t, 'DL', -0.45, -0.5, 1.03, 0.5, [-0.2, -1]),
    ];
    const H = t.coroa;
    return {
      ...perfisPosteriores(t), cuspides: C,
      oclusal: fazerOclusal({
        cuspides: C,
        cristas: [{ a: pt(t, 0.8, 0.36), b: pt(t, 0.78, -0.4), H: H * 0.84, dentro: -1 }, { a: pt(t, -0.8, 0.36), b: pt(t, -0.76, -0.4), H: H * 0.82, dentro: 1 }],
        sulcos: [[pt(t, 0.72, 0.0), pt(t, 0, 0.02), pt(t, -0.7, -0.02)], [pt(t, 0.02, 0.02), pt(t, 0, 0.5), pt(t, -0.02, 1.05)], [pt(t, 0.02, 0.02), pt(t, 0.02, -0.5), pt(t, 0.04, -1.05)]],
        suplementares: [[pt(t, 0.7, 0), pt(t, 0.76, 0.3)], [pt(t, 0.7, 0), pt(t, 0.74, -0.3)], [pt(t, -0.68, 0), pt(t, -0.74, 0.3)], [pt(t, -0.68, 0), pt(t, -0.72, -0.3)]],
        fossetas: [[0, 0.02, 0.2], [pt(t, 0.7, 0)[0], 0, 0.14], [pt(t, -0.68, 0)[0], 0, 0.14]],
      }),
      raizes: [
        { apice: -t.raiz, s0a: 1.9, s0b: 0.9, cm: perfil([[0.6, 2.2], [-4, 2.25], [-8, 2.15], [-11, 1.6], [-13.2, 1.1]]), cb: perfil([[0.6, 0], [-13.2, 0]]),
          a: perfil([[0.6, 1.85], [-4, 1.65], [-8, 1.45], [-11, 1.05], [-13.2, 0.75]]), bb: perfil([[0.6, 4.05], [-4, 3.85], [-8, 3.3], [-11, 2.4], [-13.2, 1.45]]),
          sulco: (y) => 0.5 * smoothstep(-3, -5.5, y) * (1 - smoothstep(-10, -12.5, y)), sulcoLados: 2 },
        { apice: -t.raiz + 0.6, s0a: 1.8, s0b: 1.1, cm: perfil([[0.6, -2.15], [-4, -2.2], [-8, -2.4], [-11, -2.5], [-12.6, -2.45]]), cb: perfil([[0.6, 0], [-12.6, -0.1]]),
          a: perfil([[0.6, 1.85], [-4, 1.65], [-8, 1.4], [-11, 1.0], [-12.6, 0.72]]), bb: perfil([[0.6, 3.85], [-4, 3.6], [-8, 3.0], [-11, 2.1], [-12.6, 1.3]]),
          sulco: (y) => 0.22 * smoothstep(-3.0, -5.5, y) * (1 - smoothstep(-9, -11.5, y)), sulcoLados: 1 },
      ],
      furca: (m, b) => -3.8 + 0.1 * b,
      furcaFundo: (m, y, b) => 0.38 * Math.exp(-(m * m) / 0.7) * smoothstep(-0.8, -3.6, y) * smoothstep(2.0, 3.6, Math.abs(b)),
      faces: [{ lado: 1, m: 0.0, prof: 0.26, y0: H * 0.5, y1: H * 0.72 }, { lado: -1, m: 0.05, prof: 0.2, y0: H * 0.7, y1: H * 0.88 }],
      caixa: { min: [-6.2, -t.raiz - 0.8, -6.0], max: [6.2, t.coroa + 1.4, 6.0] },
    };
  };
  // ---- terceiro molar inferior: como o segundo, menor, cúspides mais baixas, raízes fundidas
  RECEITAS['inf-M3'] = (t) => {
    const C = [
      cusp(t, 'MV', 0.5, 0.48, 0.95, 0.5, [0.3, 1]), cusp(t, 'DV', -0.44, 0.48, 0.9, 0.5, [-0.3, 1]),
      cusp(t, 'ML', 0.48, -0.48, 1.0, 0.55, [0.2, -1]), cusp(t, 'DL', -0.42, -0.46, 0.95, 0.55, [-0.2, -1]),
      cusp(t, 'D', -0.78, 0.0, 0.84, 0.5, [-1, 0]),
    ];
    const H = t.coroa;
    return {
      ...perfisPosteriores(t), cuspides: C,
      oclusal: fazerOclusal({
        cuspides: C, sDentro: 0.58,
        cristas: [{ a: pt(t, 0.8, 0.34), b: pt(t, 0.78, -0.38), H: H * 0.82, dentro: -1 }],
        sulcos: [[pt(t, 0.7, 0.0), pt(t, 0, 0.05), pt(t, -0.55, -0.02)], [pt(t, 0.02, 0.05), pt(t, -0.02, 0.5), pt(t, -0.05, 1.0)], [pt(t, 0.02, 0.05), pt(t, 0.04, -0.5), pt(t, 0.05, -1.0)]],
        suplementares: [[pt(t, 0.35, 0.05), pt(t, 0.3, 0.32)], [pt(t, -0.3, 0.0), pt(t, -0.36, -0.3)], [pt(t, -0.4, 0.0), pt(t, -0.5, 0.3)]],
        fossetas: [[0, 0.05, 0.2], [pt(t, 0.7, 0)[0], 0, 0.14]],
      }),
      raizes: [
        { apice: -t.raiz, s0a: 2.2, s0b: 1.6, cm: perfil([[0.6, 0.2], [-4, 0.0], [-8, -0.7], [-11.2, -1.6]]), cb: perfil([[0.6, 0], [-11.2, 0]]),
          a: perfil([[0.6, 3.5], [-4, 3.0], [-7, 2.3], [-9.5, 1.5], [-11.2, 1.0]]), bb: perfil([[0.6, 4.4], [-4, 4.0], [-7, 3.2], [-9.5, 2.2], [-11.2, 1.4]]),
          sulco: (y) => 0.55 * smoothstep(-1.5, -4, y) * (1 - smoothstep(-8, -10.5, y)), sulcoLados: 2 },
      ],
      furca: -1.6,
      faces: [{ lado: 1, m: 0.0, prof: 0.22, y0: H * 0.55, y1: H * 0.75 }],
      caixa: { min: [-6.0, -t.raiz - 0.8, -5.8], max: [6.0, t.coroa + 1.4, 5.8] },
    };
  };
  // ---- primeiro molar superior: 4 cúspides (MV, DV, MP — a maior —, DP), crista oblíqua (MP–DV),
  //      contorno romboide (ângulos MV e DP agudos), 3 raízes (MV, DV e palatina, a mais longa)
  RECEITAS['sup-M1'] = (t) => {
    const C = [
      cusp(t, 'MV', 0.5, 0.5, 0.97, 0.45, [0.25, 1]), cusp(t, 'DV', -0.42, 0.52, 0.93, 0.45, [-0.25, 1]),
      cusp(t, 'MP', 0.3, -0.46, 1.04, 0.62, [0.2, -1], { sDentro: 0.55 }), cusp(t, 'DP', -0.58, -0.44, 0.86, 0.5, [-0.6, -0.8]),
    ];
    const H = t.coroa;
    return {
      ...perfisPosteriores(t, { vlMaisL: 0.1 }), cisalha: 0.22, cuspides: C,
      oclusal: fazerOclusal({
        cuspides: C,
        cristas: [
          { a: pt(t, 0.82, 0.34), b: pt(t, 0.66, -0.36), H: H * 0.82, dentro: -1 }, { a: pt(t, -0.78, 0.38), b: pt(t, -0.9, -0.3), H: H * 0.79, dentro: 1 },
          { a: pt(t, 0.24, -0.38), b: pt(t, -0.38, 0.42), H: H * 0.84, s: 1.25 },   // crista oblíqua MP → DV
        ],
        sulcos: [[pt(t, 0.66, 0.02), pt(t, 0.28, 0.08), pt(t, 0.02, 0.12)], [pt(t, 0.02, 0.12), pt(t, 0.04, 0.6), pt(t, 0.06, 1.05)], [pt(t, -0.52, 0.18), pt(t, -0.36, -0.08), pt(t, -0.1, -0.5), pt(t, -0.05, -1.05)], [pt(t, -0.52, 0.18), pt(t, -0.72, 0.05)]],
        suplementares: [[pt(t, 0.62, 0.02), pt(t, 0.7, 0.3)], [pt(t, 0.62, 0.02), pt(t, 0.6, -0.28)]],
        fossetas: [[...pt(t, 0.04, 0.12), 0.22], [...pt(t, 0.64, 0.02), 0.14], [...pt(t, -0.54, 0.16), 0.16]],
      }),
      raizes: [
        { apice: -t.raiz, s0a: 1.6, s0b: 1.1, cm: perfil([[0.6, 2.5], [-4, 3.0], [-8, 3.05], [-10.5, 2.6], [-12.2, 2.1]]), cb: perfil([[0.6, 2.0], [-4, 2.6], [-8, 2.9], [-12.2, 2.95]]),
          a: perfil([[0.6, 1.55], [-4, 1.35], [-8, 1.1], [-10.5, 0.85], [-12.2, 0.62]]), bb: perfil([[0.6, 2.35], [-4, 2.25], [-8, 1.95], [-10.5, 1.5], [-12.2, 1.0]]) , sulco: () => 0, sulcoLados: 2 },
        { apice: -t.raiz + 0.6, s0a: 1.5, s0b: 1.1, cm: perfil([[0.6, -2.55], [-4, -3.1], [-8, -3.6], [-11.6, -3.5]]), cb: perfil([[0.6, 2.0], [-4, 2.5], [-8, 2.7], [-11.6, 2.75]]),
          a: perfil([[0.6, 1.45], [-4, 1.25], [-8, 1.0], [-11.6, 0.6]]), bb: perfil([[0.6, 2.05], [-4, 1.95], [-8, 1.6], [-11.6, 0.95]]), sulco: () => 0, sulcoLados: 2 },
        { apice: -t.raizP, s0a: 1.7, s0b: 1.7, cm: perfil([[0.6, 0.2], [-4, 0.25], [-8, 0.2], [-13.2, 0.1]]), cb: perfil([[0.6, -2.6], [-4, -3.4], [-8, -4.3], [-11, -4.7], [-13.2, -4.8]]),
          a: perfil([[0.6, 2.4], [-4, 2.2], [-8, 1.8], [-11, 1.3], [-13.2, 0.85]]), bb: perfil([[0.6, 2.1], [-4, 1.95], [-8, 1.6], [-11, 1.15], [-13.2, 0.8]]), sulco: () => 0, sulcoLados: 2 },
      ],
      furca: (m, b) => -3.5 + 0.05 * b - 1.7 * smoothstep(0.6, 2.8, Math.abs(m)) * smoothstep(0.5, 2.5, b),
      furcaFundo: (m, y, b) => 0.4 * Math.exp(-(m * m) / 0.8) * smoothstep(-0.8, -3.6, y) * smoothstep(2.0, 3.8, b)
        + 0.3 * Math.exp(-((b + 1.2) ** 2) / 1.2) * smoothstep(-1.5, -3.8, y) * smoothstep(1.8, 3.2, Math.abs(m)),
      faces: [{ lado: 1, m: 0.0, prof: 0.24, y0: H * 0.55, y1: H * 0.78 }, { lado: -1, m: -1.8, prof: 0.22, y0: H * 0.5, y1: H * 0.75 }],
      kRaiz: 1.1, kFurca: 1.0,
      caixa: { min: [-6.6, -t.raizP - 0.8, -8.4], max: [6.6, t.coroa + 1.4, 6.4] },
    };
  };
  RECEITAS['sup-M2'] = (t) => {
    const C = [
      cusp(t, 'MV', 0.5, 0.5, 0.97, 0.45, [0.25, 1]), cusp(t, 'DV', -0.38, 0.52, 0.9, 0.45, [-0.25, 1]),
      cusp(t, 'MP', 0.25, -0.44, 1.04, 0.62, [0.1, -1], { sDentro: 0.55 }), cusp(t, 'DP', -0.6, -0.36, 0.74, 0.5, [-0.7, -0.7]),
    ];
    const H = t.coroa;
    return {
      ...perfisPosteriores(t, { vlMaisL: 0.0 }), cisalha: 0.3, cuspides: C,
      oclusal: fazerOclusal({
        cuspides: C,
        cristas: [{ a: pt(t, 0.82, 0.34), b: pt(t, 0.64, -0.36), H: H * 0.82, dentro: -1 }, { a: pt(t, -0.76, 0.36), b: pt(t, -0.9, -0.24), H: H * 0.76, dentro: 1 }, { a: pt(t, 0.2, -0.36), b: pt(t, -0.34, 0.42), H: H * 0.8, s: 1.3 }],
        sulcos: [[pt(t, 0.64, 0.02), pt(t, 0.25, 0.08), pt(t, 0.02, 0.12)], [pt(t, 0.02, 0.12), pt(t, 0.04, 0.6), pt(t, 0.06, 1.05)], [pt(t, -0.5, 0.18), pt(t, -0.32, -0.1), pt(t, -0.1, -0.55), pt(t, -0.05, -1.05)]],
        fossetas: [[...pt(t, 0.04, 0.12), 0.2], [...pt(t, 0.62, 0.02), 0.14], [...pt(t, -0.5, 0.16), 0.14]],
      }),
      raizes: [
        { apice: -t.raiz, s0a: 1.6, s0b: 1.1, cm: perfil([[0.6, 2.2], [-4, 2.3], [-8, 1.85], [-11.2, 1.0]]), cb: perfil([[0.6, 2.0], [-4, 2.4], [-8, 2.5], [-11.2, 2.45]]),
          a: perfil([[0.6, 1.5], [-4, 1.3], [-8, 1.0], [-11.2, 0.6]]), bb: perfil([[0.6, 2.3], [-4, 2.15], [-8, 1.8], [-11.2, 1.0]]), sulco: () => 0, sulcoLados: 2 },
        { apice: -t.raiz + 0.6, s0a: 1.5, s0b: 1.1, cm: perfil([[0.6, -2.2], [-4, -2.4], [-8, -2.3], [-10.6, -1.8]]), cb: perfil([[0.6, 2.0], [-4, 2.3], [-8, 2.4], [-10.6, 2.35]]),
          a: perfil([[0.6, 1.4], [-4, 1.2], [-8, 0.95], [-10.6, 0.6]]), bb: perfil([[0.6, 2.0], [-4, 1.85], [-8, 1.5], [-10.6, 0.95]]), sulco: () => 0, sulcoLados: 2 },
        { apice: -t.raizP, s0a: 1.7, s0b: 1.7, cm: perfil([[0.6, 0.1], [-4, 0.0], [-8, -0.2], [-12.2, -0.4]]), cb: perfil([[0.6, -2.6], [-4, -3.2], [-8, -3.8], [-12.2, -4.0]]),
          a: perfil([[0.6, 2.3], [-4, 2.1], [-8, 1.7], [-10.5, 1.25], [-12.2, 0.85]]), bb: perfil([[0.6, 2.05], [-4, 1.9], [-8, 1.55], [-10.5, 1.1], [-12.2, 0.8]]), sulco: () => 0, sulcoLados: 2 },
      ],
      furca: (m, b) => -3.9 + 0.05 * b - 1.5 * smoothstep(0.6, 2.6, Math.abs(m)) * smoothstep(0.5, 2.5, b),
      furcaFundo: (m, y, b) => 0.35 * Math.exp(-(m * m) / 0.7) * smoothstep(-0.8, -3.8, y) * smoothstep(2.0, 3.8, b),
      faces: [{ lado: 1, m: 0.1, prof: 0.2, y0: H * 0.6, y1: H * 0.8 }],
      kRaiz: 1.1, kFurca: 1.0,
      caixa: { min: [-6.0, -t.raizP - 0.8, -8.0], max: [6.0, t.coroa + 1.4, 6.4] },
    };
  };
  RECEITAS['sup-M3'] = (t) => {
    const C = [
      cusp(t, 'MV', 0.48, 0.5, 0.97, 0.5, [0.25, 1]), cusp(t, 'DV', -0.42, 0.48, 0.88, 0.5, [-0.35, 1]),
      cusp(t, 'MP', 0.15, -0.42, 1.03, 0.66, [0.05, -1], { sDentro: 0.55 }),
    ];
    const H = t.coroa;
    return {
      ...perfisPosteriores(t, { vlMaisL: -0.1, fbl: (y, v) => (y > 4 ? v - 0.15 * (y - 4) : v) }), cisalha: 0.3, cuspides: C,
      oclusal: fazerOclusal({
        cuspides: C,
        cristas: [{ a: pt(t, 0.8, 0.32), b: pt(t, 0.6, -0.36), H: H * 0.8, dentro: -1 }, { a: pt(t, -0.75, 0.32), b: pt(t, -0.7, -0.3), H: H * 0.72, dentro: 1 }],
        sulcos: [[pt(t, 0.62, 0.02), pt(t, 0.0, 0.1), pt(t, -0.55, 0.05)], [pt(t, 0.02, 0.1), pt(t, 0.04, 0.6), pt(t, 0.06, 1.05)], [pt(t, -0.2, 0.05), pt(t, -0.45, -0.6)]],
        fossetas: [[...pt(t, 0.02, 0.1), 0.2]],
      }),
      raizes: [
        { apice: -t.raiz, s0a: 2.2, s0b: 1.8, cm: perfil([[0.6, 0.2], [-4, 0.0], [-8, -0.8], [-11.2, -1.6]]), cb: perfil([[0.6, 0], [-4, -0.2], [-11.2, -0.6]]),
          a: perfil([[0.6, 3.2], [-4, 2.8], [-7, 2.1], [-9.5, 1.4], [-11.2, 0.95]]), bb: perfil([[0.6, 4.6], [-4, 4.1], [-7, 3.2], [-9.5, 2.2], [-11.2, 1.4]]),
          sulco: (y) => 0.45 * smoothstep(-1.5, -4, y) * (1 - smoothstep(-8, -10.5, y)), sulcoLados: 2 },
      ],
      furca: -1.6, cisalhaRaiz: 0,
      caixa: { min: [-5.8, -t.raiz - 0.8, -6.0], max: [5.8, t.coroa + 1.4, 6.0] },
    };
  };
  // ---- pré-molares superiores: duas cúspides (V e P); o primeiro com duas raízes (V e P)
  RECEITAS['sup-PM1'] = (t) => {
    const C = [cusp(t, 'V', -0.06, 0.48, 1.0, 0.42, [0, 1], { sLado: 0.78 }), cusp(t, 'P', 0.12, -0.46, 0.88, 0.55, [0.1, -1], { sLado: 0.62 })];
    const H = t.coroa;
    return {
      ...perfisPosteriores(t, { vlMaisL: -0.15 }), cuspides: C,
      oclusal: fazerOclusal({
        cuspides: C, sDentro: 0.68,
        cristas: [{ a: pt(t, 0.8, 0.4), b: pt(t, 0.76, -0.4), H: H * 0.79, dentro: -1 }, { a: pt(t, -0.8, 0.4), b: pt(t, -0.76, -0.4), H: H * 0.79, dentro: 1 }],
        sulcos: [[pt(t, 0.62, -0.02), pt(t, 0, 0.0), pt(t, -0.62, 0.0)], [pt(t, 0.62, -0.02), pt(t, 0.9, -0.1), pt(t, 1.05, -0.1)]],
        suplementares: [[pt(t, 0.6, -0.02), pt(t, 0.66, 0.3)], [pt(t, -0.6, 0), pt(t, -0.66, 0.3)]],
        fossetas: [[...pt(t, 0.62, -0.02), 0.14], [...pt(t, -0.62, 0.0), 0.14]],
      }),
      raizes: [
        raizUnica(t, { L: t.raiz, a0: 2.3, b0: 2.25, b0c: 1.65, curvaDistal: 0.4, curvaVest: 0.35, taper: [[0, 1], [0.4, 0.84], [0.7, 0.6], [0.9, 0.4], [1, 0.3]] }),
        raizUnica(t, { L: t.raiz - 0.5, a0: 2.3, b0: 2.25, b0c: -1.65, curvaDistal: 0.35, curvaVest: -0.35, taper: [[0, 1], [0.4, 0.84], [0.7, 0.6], [0.9, 0.4], [1, 0.3]] }),
      ],
      furca: -1.0,
      caixa: { min: [-4.6, -t.raiz - 0.8, -5.6], max: [4.6, t.coroa + 1.4, 5.6] },
    };
  };
  RECEITAS['sup-PM2'] = (t) => {
    const C = [cusp(t, 'V', 0.0, 0.46, 0.98, 0.5, [0, 1], { sLado: 0.75 }), cusp(t, 'P', 0.02, -0.46, 0.95, 0.55, [0, -1], { sLado: 0.66 })];
    const H = t.coroa;
    return {
      ...perfisPosteriores(t, { vlMaisL: -0.05 }), cuspides: C,
      oclusal: fazerOclusal({
        cuspides: C, sDentro: 0.68,
        cristas: [{ a: pt(t, 0.8, 0.4), b: pt(t, 0.78, -0.4), H: H * 0.8, dentro: -1 }, { a: pt(t, -0.8, 0.4), b: pt(t, -0.78, -0.4), H: H * 0.8, dentro: 1 }],
        sulcos: [[pt(t, 0.45, 0.0), pt(t, 0, 0.02), pt(t, -0.45, 0.0)]],
        suplementares: [[pt(t, 0.45, 0), pt(t, 0.62, 0.3)], [pt(t, 0.45, 0), pt(t, 0.62, -0.3)], [pt(t, -0.45, 0), pt(t, -0.62, 0.3)], [pt(t, -0.45, 0), pt(t, -0.62, -0.3)]],
        fossetas: [[...pt(t, 0.5, 0), 0.12], [...pt(t, -0.5, 0), 0.12]],
      }),
      raizes: [raizUnica(t, { a0: 2.3, b0: 3.95, curvaDistal: 0.6, fb: (s, f) => Math.pow(f, 0.7), taper: [[0, 1], [0.33, 0.88], [0.66, 0.66], [0.9, 0.42], [1, 0.3]],
        sulco: (y) => 0.35 * smoothstep(-2, -4, y) * (1 - smoothstep(-10, -13, y)), sulcoLados: 2 })],
      furca: -1.0,
      caixa: { min: [-4.6, -t.raiz - 0.8, -5.6], max: [4.6, t.coroa + 1.4, 5.6] },
    };
  };
  // ---- pré-molares inferiores: o primeiro com cúspide V grande e L pequena (coroa inclinada para
  //      lingual); o segundo com três cúspides (V, ML, DL) e sulco em Y
  RECEITAS['inf-PM1'] = (t) => {
    const C = [cusp(t, 'V', 0.08, 0.18, 1.0, 0.45, [0, 1], { sLado: 0.8, sFora: 0.75 }), cusp(t, 'L', 0.18, -0.6, 0.62, 0.5, [0, -1], { sLado: 0.85 })];
    const H = t.coroa;
    return {
      ...perfisPosteriores(t, { fbv: (y, v) => (y > 4 ? v - 0.1 * (y - 4) : v), fbl: (y, v) => (y > 3 ? v - 0.22 * (y - 3) : v) }), cuspides: C,
      oclusal: fazerOclusal({
        cuspides: C, sDentro: 0.9,
        cristas: [{ a: pt(t, 0.78, 0.1), b: pt(t, 0.6, -0.5), H: H * 0.7, dentro: -1 }, { a: pt(t, -0.78, 0.1), b: pt(t, -0.6, -0.5), H: H * 0.7, dentro: 1 }],
        sulcos: [[pt(t, 0.45, -0.28), pt(t, 0.8, -0.6), pt(t, 1.0, -0.8)]],
        fossetas: [[...pt(t, 0.45, -0.28), 0.14], [...pt(t, -0.45, -0.28), 0.14]],
      }),
      raizes: [raizUnica(t, { a0: 2.35, b0: 3.15, curvaDistal: 0.5, fb: (s, f) => Math.pow(f, 0.7), sulco: (y) => 0.2 * smoothstep(-2, -4, y) * (1 - smoothstep(-9, -12, y)), sulcoLados: 2 })],
      furca: -1.0,
      caixa: { min: [-4.6, -t.raiz - 0.8, -4.8], max: [4.6, t.coroa + 1.4, 4.8] },
    };
  };
  RECEITAS['inf-PM2'] = (t) => {
    const C = [cusp(t, 'V', 0.05, 0.35, 1.0, 0.5, [0, 1], { sLado: 0.75, sFora: 0.85 }), cusp(t, 'ML', 0.42, -0.5, 0.9, 0.5, [0.3, -1]), cusp(t, 'DL', -0.45, -0.48, 0.84, 0.5, [-0.3, -1])];
    const H = t.coroa;
    return {
      ...perfisPosteriores(t, { fbv: (y, v) => (y > 4 ? v - 0.06 * (y - 4) : v) }), cuspides: C,
      oclusal: fazerOclusal({
        cuspides: C, sDentro: 0.72,
        cristas: [{ a: pt(t, 0.78, 0.3), b: pt(t, 0.72, -0.4), H: H * 0.8, dentro: -1 }, { a: pt(t, -0.78, 0.3), b: pt(t, -0.72, -0.4), H: H * 0.78, dentro: 1 }],
        sulcos: [[pt(t, 0.55, -0.02), pt(t, 0, -0.08), pt(t, -0.55, -0.02)], [pt(t, 0, -0.08), pt(t, -0.04, -0.6), pt(t, -0.04, -1.05)]],
        fossetas: [[...pt(t, 0, -0.08), 0.18], [...pt(t, 0.55, -0.02), 0.12], [...pt(t, -0.55, -0.02), 0.12]],
      }),
      raizes: [raizUnica(t, { a0: 2.4, b0: 3.4, curvaDistal: 0.6, fb: (s, f) => Math.pow(f, 0.7) })],
      furca: -1.0,
      caixa: { min: [-4.6, -t.raiz - 0.8, -5.0], max: [4.6, t.coroa + 1.4, 5.0] },
    };
  };
  // ---- anteriores: borda incisal (incisivos) ou ponta (caninos), fossa lingual com cristas
  //      marginais e cíngulo, coroa afinando até a borda; raiz única
  function anterior(t, o) {
    const H = t.coroa; const a = t.md / 2; const ac = t.mdColo / 2; const bmx = t.vl / 2; const bc = t.vlColo / 2;
    // meias-larguras MD (mesial e distal): colo → contato (terço incisal na mesial, mais baixo na
    // distal) → arredondamento dos ângulos incisais
    const am = perfil([[-3, ac - 0.25], [0, ac], [0.25 * H, ac + 0.35 * (a - ac)], [0.55 * H, a - 0.12], [o.contatoM * H, a], [0.97 * H, a - o.anguloM * 0.35], [H, a - o.anguloM], [H + 1.2, a - o.anguloM - 1.3]]);
    const ad = perfil([[-3, ac - 0.25], [0, ac], [0.25 * H, ac + 0.3 * (a - ac)], [0.5 * H, a - 0.12], [o.contatoD * H, a - 0.05], [0.92 * H, a - o.anguloD * 0.45], [H, a - o.anguloD], [H + 1.2, a - o.anguloD - 1.4]]);
    // vestibular: convexa (maior no terço cervical), afina até a borda (~0,6 mm de meia-espessura)
    const bv = perfil([[-3, bc - 0.2], [0, bc], [0.18 * H, bmx * 0.98], [0.4 * H, bmx * 0.9], [0.7 * H, bmx * 0.62], [0.92 * H, o.borda + 0.25], [H, o.borda], [H + 1, o.borda - 0.4]]);
    // lingual: cíngulo (terço cervical) e depois a fossa (a concavidade fina vem de IN.fossa)
    const bl = perfil([[-3, bc - 0.2], [0, bc], [0.2 * H, bmx * 1.0], [0.38 * H, bmx * 0.78], [0.62 * H, bmx * 0.45], [0.88 * H, o.borda + 0.2], [H, o.borda], [H + 1, o.borda - 0.4]]);
    const IN = {
      cb: perfil([[0, 0], [0.5 * H, o.eixoBorda * 0.3], [H, o.eixoBorda]]),
      prof: o.fossa, y0: 0.2 * H, y1: 0.38 * H, y2: 0.72 * H, y3: 0.93 * H,
      fossa: o.canino ? (u) => 0.65 * Math.exp(-((Math.abs(u) - 0.45) ** 2) / 0.05) - 0.25 * Math.exp(-(u * u) / 0.03) : (u) => clamp(1 - (u / 0.72) ** 2, 0, 1),
      inclinacao: o.canino ? 0.6 : 0.15,
      ponta: o.canino ? o.ponta : 0,
      topo: o.canino
        ? (m) => { const dm = m - o.ponta; const s = dm > 0 ? o.declM : o.declD; return H - (Math.sqrt((dm * s) ** 2 + 0.16) - 0.4); }
        : (m) => H - 0.12 * smoothstep(0.2, 1, Math.abs(m) / a) - (o.mamelos || 0) * 0.04 * Math.cos((m / a) * Math.PI * 1.5) ** 2,
    };
    return {
      am, ad, bv, bl, incisal: IN, estreitaL: 0.02, estreitaD: 0.0, topoMin: 0.3 * H, kTopo: o.canino ? 0.45 : 0.35,
      raizes: [raizUnica(t, o.raiz || {})], furca: -1.0,
      faces: o.faces || null,
      caixa: { min: [-a - 1.2, -t.raiz - 0.8, -bmx - 1.4], max: [a + 1.2, H + 1.2, bmx + 1.4] },
    };
  }
  RECEITAS['sup-I1'] = (t) => anterior(t, { contatoM: 0.82, contatoD: 0.7, anguloM: 0.35, anguloD: 1.05, borda: 0.55, eixoBorda: 0.2, fossa: 0.55, mamelos: 0,
    raiz: { a0: 3.1, b0: 2.85, curvaDistal: 0.3, taper: [[0, 1], [0.33, 0.84], [0.66, 0.6], [0.9, 0.38], [1, 0.28]] },
    faces: [{ lado: 1, m: 1.45, prof: 0.07, y0: 0.5 * t.coroa, y1: 0.8 * t.coroa, larg: 0.25, b0: 0.6, b1: 1.6 }, { lado: 1, m: -1.45, prof: 0.07, y0: 0.5 * t.coroa, y1: 0.8 * t.coroa, larg: 0.25, b0: 0.6, b1: 1.6 }] });
  RECEITAS['sup-I2'] = (t) => anterior(t, { contatoM: 0.78, contatoD: 0.62, anguloM: 0.55, anguloD: 1.45, borda: 0.5, eixoBorda: 0.15, fossa: 0.6,
    raiz: { a0: 2.35, b0: 2.45, curvaDistal: 0.9, taper: [[0, 1], [0.33, 0.84], [0.66, 0.6], [0.9, 0.38], [1, 0.27]] } });
  RECEITAS['sup-C'] = (t) => anterior(t, { canino: true, contatoM: 0.72, contatoD: 0.58, anguloM: 1.0, anguloD: 1.5, borda: 0.7, eixoBorda: 0.1, fossa: 0.35, ponta: 0.35, declM: 0.62, declD: 0.55,
    raiz: { a0: 2.7, b0: 3.45, curvaDistal: 0.6, taper: [[0, 1], [0.3, 0.9], [0.6, 0.7], [0.85, 0.45], [1, 0.28]], sulco: (y) => 0.25 * smoothstep(-3, -6, y) * (1 - smoothstep(-12, -16, y)), sulcoLados: 2 } });
  RECEITAS['inf-I1'] = (t) => anterior(t, { contatoM: 0.88, contatoD: 0.86, anguloM: 0.25, anguloD: 0.3, borda: 0.45, eixoBorda: -0.45, fossa: 0.25,
    raiz: { a0: 1.75, b0: 2.65, curvaDistal: 0.15, fb: (s, f) => Math.pow(f, 0.7), taper: [[0, 1], [0.33, 0.88], [0.66, 0.66], [0.9, 0.4], [1, 0.3]], sulco: (y) => 0.3 * smoothstep(-2, -4, y) * (1 - smoothstep(-8, -11, y)), sulcoLados: 2 } });
  RECEITAS['inf-I2'] = (t) => anterior(t, { contatoM: 0.86, contatoD: 0.8, anguloM: 0.3, anguloD: 0.55, borda: 0.45, eixoBorda: -0.45, fossa: 0.25,
    raiz: { a0: 2.0, b0: 2.9, curvaDistal: 0.3, fb: (s, f) => Math.pow(f, 0.7), taper: [[0, 1], [0.33, 0.88], [0.66, 0.66], [0.9, 0.4], [1, 0.3]], sulco: (y) => 0.3 * smoothstep(-2, -4, y) * (1 - smoothstep(-9, -12, y)), sulcoLados: 2 } });
  RECEITAS['inf-C'] = (t) => anterior(t, { canino: true, contatoM: 0.8, contatoD: 0.6, anguloM: 0.7, anguloD: 1.4, borda: 0.65, eixoBorda: -0.2, fossa: 0.25, ponta: 0.65, declM: 0.68, declD: 0.5,
    raiz: { a0: 2.75, b0: 3.5, curvaDistal: 0.4, fb: (s, f) => Math.pow(f, 0.7), taper: [[0, 1], [0.3, 0.9], [0.6, 0.7], [0.85, 0.45], [1, 0.28]], sulco: (y) => 0.3 * smoothstep(-3, -6, y) * (1 - smoothstep(-11, -15, y)), sulcoLados: 2 } });

  // cache dos dentes construídos (um por tipo/arcada)
  const DENTES = {};
  function denteTipo(arc, tipo) {
    const k = `${arc}-${tipo}`;
    if (!DENTES[k]) {
      const t = TABELA[arc][tipo];
      DENTES[k] = fazerDente({ id: k, arc, tipo, t, ...RECEITAS[k](t) });
    }
    return DENTES[k];
  }
  // altura da ponta mais alta (cúspide vestibular / borda incisal) — o dente encosta no plano
  // oclusal por ela
  function alturaPonta(D) {
    if (D.incisal) return D.incisal.topo(D.incisal.ponta || 0, 0);
    return Math.max(...D.cuspides.filter((c) => c.b > 0).map((c) => c.H));
  }

  // =====================================================================================
  // ---------------------------------------------------------------- a arcada (forma desenhada)
  // =====================================================================================
  // Curva da arcada no plano oclusal (passa pelo centro do colo de cada dente), metade esquerda
  // (x ≥ 0); a direita é o espelho. Os dentes vão em fila pelo comprimento de arco, encostados
  // pelos pontos de contato (a posição exata de cada um sai de ajustar-oclusao.mjs: AJUSTE).
  const CURVA = {
    inf: [[0, 0], [5.5, -1.2], [10.5, -4.2], [14.2, -8.6], [17.2, -14.4], [19.6, -21.0], [21.6, -28.5], [23.2, -36.5], [24.4, -45], [25.2, -54]],
  };
  // a superior é a inferior deslocada para fora (cúspides palatinas sobre as fossas inferiores,
  // incisivos superiores à frente dos inferiores): deslocamento por ponto de controle, mm
  const DESLOCAMENTO_SUP = [2.4, 2.4, 2.5, 2.6, 2.6, 2.6, 2.7, 2.7, 2.7, 2.7];
  CURVA.sup = CURVA.inf.map((p, i) => {
    const a = CURVA.inf[Math.max(0, i - 1)]; const c = CURVA.inf[Math.min(CURVA.inf.length - 1, i + 1)];
    let tx = c[0] - a[0]; let tz = c[1] - a[1]; const l = Math.hypot(tx, tz); tx /= l; tz /= l;
    if (i === 0) { tx = 1; tz = 0; }
    return [p[0] - tz * DESLOCAMENTO_SUP[i], p[1] + tx * DESLOCAMENTO_SUP[i]];
  });
  function fazerCurva(pts) {
    // Catmull-Rom (centrípeta simples) + espelho na origem → tabela de comprimento de arco
    const P = [[-pts[1][0], pts[1][1]], ...pts, [2 * pts[pts.length - 1][0] - pts[pts.length - 2][0], 2 * pts[pts.length - 1][1] - pts[pts.length - 2][1]]];
    const amostras = [];
    for (let i = 1; i < P.length - 2; i++) for (let k = 0; k < 200; k++) {
      const t = k / 200; const p0 = P[i - 1]; const p1 = P[i]; const p2 = P[i + 1]; const p3 = P[i + 2];
      const f = (a, b, c, d) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
      amostras.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
    amostras.push(pts[pts.length - 1]);
    const s = [0];
    for (let i = 1; i < amostras.length; i++) s.push(s[i - 1] + Math.hypot(amostras[i][0] - amostras[i - 1][0], amostras[i][1] - amostras[i - 1][1]));
    return {
      comprimento: s[s.length - 1],
      // ponto(s) → [x, z, tx, tz] (tangente para DISTAL), lado esquerdo
      ponto(sx) {
        let i = 1; while (i < s.length - 1 && s[i] < sx) i++;
        const t = clamp((sx - s[i - 1]) / (s[i] - s[i - 1] || 1), 0, 1);
        const x = mix(amostras[i - 1][0], amostras[i][0], t); const z = mix(amostras[i - 1][1], amostras[i][1], t);
        let tx = amostras[i][0] - amostras[i - 1][0]; let tz = amostras[i][1] - amostras[i - 1][1]; const l = Math.hypot(tx, tz) || 1;
        return [x, z, tx / l, tz / l];
      },
    };
  }
  const CURVAS = { inf: fazerCurva(CURVA.inf), sup: fazerCurva(CURVA.sup) };
  // Inclinações das coroas (graus; forma desenhada, típicas de oclusão normal): v = vestibular (+)
  // / lingual (−) no sentido VL (os posteriores inferiores inclinam para lingual e os superiores
  // para vestibular: curva de Wilson); md = mesial (+) no sentido MD.
  const INCLINACAO = {
    inf: { I1: { v: 8, md: 0 }, I2: { v: 7, md: 1 }, C: { v: 2, md: 5 }, PM1: { v: -5, md: 2 }, PM2: { v: -8, md: 2 }, M1: { v: -12, md: 2 }, M2: { v: -16, md: 0 }, M3: { v: -20, md: -4 } },
    sup: { I1: { v: 18, md: 4 }, I2: { v: 16, md: 7 }, C: { v: 6, md: 8 }, PM1: { v: 2, md: 3 }, PM2: { v: 4, md: 3 }, M1: { v: 6, md: 3 }, M2: { v: 9, md: 0 }, M3: { v: 12, md: -4 } },
  };
  // Curva de Spee (inferior) e a de compensação (superior): o plano oclusal desce até ~1,6 mm na
  // altura do segundo pré-molar/primeiro molar e volta a subir nos molares (z = profundidade).
  const SPEE = { profundidade: 1.6, z0: -6, z1: -46 };
  const spee = (z) => { const u = clamp((SPEE.z0 - z) / (SPEE.z0 - SPEE.z1), 0, 1); return -SPEE.profundidade * Math.sin(Math.PI * u) * (1 - 0.25 * u); };
  const speeD = (z) => (spee(z + 0.05) - spee(z - 0.05)) / 0.1;
  // Ajustes finos que saem de ajustar-oclusao.mjs (comprimento de arco de cada dente para os
  // contatos fecharem; descida de cada dente superior até encostar nos inferiores).
  // Sobremordida (incisivos): 2,5 mm, forma desenhada — os incisivos superiores param aí, sem
  // descer até encostar (os outros descem até o contato).
  const AJUSTE = {
    sup: { dy: 1.2 },
    s: { inf1: 2.628, inf2: 7.979, inf3: 14.501, inf4: 21.499, inf5: 28.224, inf6: 36.888, inf7: 47.384, inf8: 57.696, sup1: 4.242, sup2: 11.874, sup3: 18.645, sup4: 26.358, sup5: 33.472, sup6: 42.232, sup7: 51.947, sup8: 60.519 },
    dy: { sup1: -3.7, sup2: -3.6, sup3: -3.665, sup4: -3.029, sup5: -2.236, sup6: -1.25, sup7: -1.576, sup8: -0.238 },
  };

  const FDI = [];
  [1, 2, 3, 4].forEach((q) => { for (let n = 1; n <= 8; n++) FDI.push(`${q}${n}`); });
  const infoFDI = (fdi) => {
    const q = Number(fdi[0]); const n = Number(fdi[1]);
    return { q, n, arc: q <= 2 ? 'sup' : 'inf', tipo: TIPOS[n - 1], lado: q === 2 || q === 3 ? 1 : -1 };
  };
  // matriz 4×4 (coluna-maior, como THREE.Matrix4.elements) do referencial do dente → arcada
  function posicao(fdi) {
    const { arc, tipo, lado, n } = infoFDI(fdi);
    const D = denteTipo(arc, tipo);
    const t = TABELA[arc];
    let s = 0; for (let k = 1; k < n; k++) s += t[TIPOS[k - 1]].md;
    s += t[tipo].md / 2;
    const chave = `${arc}${n}`;
    if (AJUSTE.s[chave] !== undefined) s = AJUSTE.s[chave];
    const [x0, z, tx0, tz] = CURVAS[arc].ponto(s);
    const x = lado * x0; const tx = lado * tx0;
    const M = [-tx, 0, -tz];                       // mesial (para a linha média)
    const Bn = [lado > 0 ? -tz : tz, 0, tx0];      // vestibular (para fora da arcada; espelho à direita)
    const cima = arc === 'inf' ? 1 : -1;
    const U = [0, cima, 0];
    const inc = INCLINACAO[arc][tipo];
    const tv = (inc.v * Math.PI) / 180; const tm = (inc.md * Math.PI) / 180;
    // inclinação da curva de Spee: o dente acompanha a curva (gira no sentido MD)
    const tSpee = Math.atan(speeD(z)) * (arc === 'inf' ? -1 : 1);
    const ponta = alturaPonta(D);
    // rotações no referencial do dente (em torno da ponta): R = Rmd · Rv
    const cv = Math.cos(tv); const sv = Math.sin(tv);
    const ang = tm + tSpee; const cm = Math.cos(ang); const sm = Math.sin(ang);
    // Rv (em torno de m): y' = y cv − b sv ; b' = y sv + b cv
    // Rmd (em torno de b): m' = m cm + y sm ; y' = −m sm + y cm
    const R = (m, y, b) => { const y1 = y * cv - b * sv; const b1 = y * sv + b * cv; return [m * cm + y1 * sm, -m * sm + y1 * cm, b1]; };
    const yOcl = spee(z) + (arc === 'sup' ? AJUSTE.sup.dy + (AJUSTE.dy[chave] || 0) : 0);
    const org = [x, yOcl, z];
    // local p → mundo: org + R(p − (0, ponta, 0)) nas direções M, U, Bn
    const el = new Float64Array(16);
    const col = (v) => { const r = R(...v); return [0, 1, 2].map((c) => M[c] * r[0] + U[c] * r[1] + Bn[c] * r[2]); };
    const cx = col([1, 0, 0]); const cy = col([0, 1, 0]); const cz = col([0, 0, 1]);
    const o = col([0, -ponta, 0]);
    el.set([cx[0], cx[1], cx[2], 0, cy[0], cy[1], cy[2], 0, cz[0], cz[1], cz[2], 0, org[0] + o[0], org[1] + o[1], org[2] + o[2], 1]);
    return { fdi, arc, tipo, lado, s, matriz: el, ponta, z, x };
  }
  // aplica a matriz (mundo ← local) e a inversa (rígida: transposta da rotação)
  const aplicar = (e, p) => [e[0] * p[0] + e[4] * p[1] + e[8] * p[2] + e[12], e[1] * p[0] + e[5] * p[1] + e[9] * p[2] + e[13], e[2] * p[0] + e[6] * p[1] + e[10] * p[2] + e[14]];
  const inversa = (e, p) => { const q = [p[0] - e[12], p[1] - e[13], p[2] - e[14]]; return [e[0] * q[0] + e[1] * q[1] + e[2] * q[2], e[4] * q[0] + e[5] * q[1] + e[6] * q[2], e[8] * q[0] + e[9] * q[1] + e[10] * q[2]]; };

  // =====================================================================================
  // ---------------------------------------------------------------- gengiva, osso e palato
  // =====================================================================================
  // Campo de cada arcada em coordenadas da arcada: projeção na curva (s com sinal: + esquerda;
  // w: distância para fora da curva), tabelada numa grade de 0,5 mm. Secção transversal: crista
  // arredondada que acompanha os colos (margem gengival ~0,8 mm acima da JAC no meio da face
  // vestibular, papilas subindo até perto dos contatos), larga embaixo (base do manequim); o osso
  // é a mesma forma ~1,2 mm para dentro e com a crista ~2 mm abaixo da JAC. Na superior, o palato.
  // Cada dente deixa um alvéolo (só aparece quando o dente sai: pose "destaque").
  // Números desta parte = forma desenhada (ficha.md).
  const GENGIVA = { margem: 0.8, papilaAnt: 3.0, papilaPost: 2.0, espessura: 0.95, alarga: 0.3, base: 18, crista: -2.0, cristaPapila: 1.2, osso: 1.2, alveolo: 6.0, palato: 13 };
  const ARCOS = {};
  function arco(arc) {
    if (ARCOS[arc]) return ARCOS[arc];
    const C = CURVAS[arc]; const L = C.comprimento;
    const sinal = arc === 'inf' ? 1 : -1;
    const amostras = [];
    for (let s = -L; s <= L + 1e-6; s += 0.25) {
      const [x, z] = C.ponto(Math.abs(s));
      amostras.push([s >= 0 ? x : -x, z]);
    }
    // dentes da arcada, ordenados por s
    const dentes = FDI.filter((f) => infoFDI(f).arc === arc).map((f) => {
      const p = posicao(f); const t = TABELA[arc][p.tipo];
      const cej = aplicar(p.matriz, [0, 0, 0]);
      return { fdi: f, s: p.lado * p.s, v: sinal * cej[1], md: t.md, hw: t.vlColo / 2, n: Number(f[1]), p, t };
    }).sort((a, b) => a.s - b.s);
    // grade (x, z) → (s, w, além da ponta)
    const g = { x0: -40, z0: -68, h: 0.5, nx: 161, nz: 177 };
    const S = new Float32Array(g.nx * g.nz); const W = new Float32Array(g.nx * g.nz); const AL = new Float32Array(g.nx * g.nz);
    for (let i = 0; i < g.nx; i++) for (let k = 0; k < g.nz; k++) {
      const x = g.x0 + i * g.h; const z = g.z0 + k * g.h;
      let best = Infinity; let bi = 0;
      for (let j = 0; j < amostras.length; j += 4) { const a = amostras[j]; const d = (a[0] - x) ** 2 + (a[1] - z) ** 2; if (d < best) { best = d; bi = j; } }
      for (let j = Math.max(0, bi - 4); j <= Math.min(amostras.length - 1, bi + 4); j++) { const a = amostras[j]; const d = (a[0] - x) ** 2 + (a[1] - z) ** 2; if (d < best) { best = d; bi = j; } }
      const a = amostras[bi];
      const s = -L + bi * 0.25;
      // tangente em s crescente
      const b2 = amostras[Math.min(amostras.length - 1, bi + 1)]; const b1 = amostras[Math.max(0, bi - 1)];
      let tx = b2[0] - b1[0]; let tz = b2[1] - b1[1]; const l = Math.hypot(tx, tz) || 1; tx /= l; tz /= l;
      const dx = x - a[0]; const dz = z - a[1];
      const w = dx * -tz + dz * tx;        // normal (−tz, tx): para fora
      const al = dx * tx + dz * tz;        // além da amostra (só conta nas pontas)
      const o = i * g.nz + k;
      S[o] = Math.abs(s); W[o] = w;   // |s|: contínuo no eixo de simetria (o lado vem do sinal de x) AL[o] = bi === 0 ? -al : bi === amostras.length - 1 ? al : 0;
    }
    const lerGrade = (x, z, out) => {
      const fi = clamp((x - g.x0) / g.h, 0, g.nx - 1.001); const fk = clamp((z - g.z0) / g.h, 0, g.nz - 1.001);
      const i = fi | 0; const k = fk | 0; const u = fi - i; const v = fk - k;
      const o = i * g.nz + k;
      for (let c = 0; c < 3; c++) {
        const T = c === 0 ? S : c === 1 ? W : AL;
        out[c] = (T[o] * (1 - v) + T[o + 1] * v) * (1 - u) + (T[o + g.nz] * (1 - v) + T[o + g.nz + 1] * v) * u;
      }
      out[0] *= x < 0 ? -1 : 1;
      return out;
    };
    const ler = lerGrade;
    // centro do colo de cada dente em relação à curva (os incisivos inclinados têm o colo para dentro)
    { const tmp = new Float64Array(3); dentes.forEach((d) => { const c = aplicar(d.p.matriz, [0, 0, 0]); lerGrade(c[0], c[2], tmp); d.wn = tmp[1]; d.sn = tmp[0]; }); }
    // versões suaves (média gaussiana ao longo de s) do centro e da largura: embaixo, longe da
    // margem, a crista não acompanha cada dente (sem "listras" na base)
    const suave = { s0: -L - 2, h: 0.5, wn: [], hw: [] };
    for (let sx = suave.s0; sx <= L + 2; sx += suave.h) {
      let a = 0; let bwn = 0; let bhw = 0;
      dentes.forEach((d) => { const wgt = Math.exp(-((sx - d.s) ** 2) / (2 * 5 * 5)); a += wgt; bwn += wgt * d.wn; bhw += wgt * d.hw; });
      suave.wn.push(bwn / a); suave.hw.push(bhw / a);
    }
    const lerSuave = (sx, k) => { const f = clamp((sx - suave.s0) / suave.h, 0, suave[k].length - 1.001); const i = f | 0; return mix(suave[k][i], suave[k][i + 1], f - i); };
    const sMax = Math.max(...dentes.map((d) => Math.abs(d.s) + d.md / 2));
    const zFim = Math.min(...dentes.map((d) => d.p.z));
    // dente que ocupa s (o de centro mais perto, em larguras)
    const denteEm = (s) => { let b = dentes[0]; let bd = Infinity; for (const d of dentes) { const q = Math.abs(s - d.s) / (d.md / 2); if (q < bd) { bd = q; b = d; } } return b; };
    ARCOS[arc] = { arc, sinal, dentes, ler, denteEm, sMax, zFim, L, lerSuave };
    return ARCOS[arc];
  }
  // osso: tipo 'osso'; gengiva: 'gengiva'
  function campoGengiva(arc, tipo) {
    const AR_ = arco(arc); const G = GENGIVA; const sg = AR_.sinal;
    const osso = tipo === 'osso';
    const q = new Float64Array(3);
    const vBase = Math.min(...AR_.dentes.map((d) => d.v)) - G.base;
    const vRefPal = AR_.dentes.filter((d) => d.n >= 3 && d.n <= 7).reduce((a, d) => a + d.v, 0) / AR_.dentes.filter((d) => d.n >= 3 && d.n <= 7).length + (osso ? G.crista : G.margem + 1.5);
    return function campo(x, y, z, out) {
      AR_.ler(x, z, q);
      const s = q[0]; const w = q[1]; const al = q[2];
      const v = sg * y;   // para oclusal
      const d = AR_.denteEm(s);
      // vizinho do lado de s e a posição relativa no dente (−1 … 1)
      const u = clamp((s - d.s) / (d.md / 2), -1.2, 1.2);
      const viz = AR_.dentes[AR_.dentes.indexOf(d) + (u > 0 ? 1 : -1)];
      const vCej = viz ? mix(d.v, viz.v, 0.5 * smoothstep(0.6, 1.0, Math.abs(u))) : d.v;
      const papDe = (n) => (n <= 2 ? G.papilaAnt : n === 3 ? 0.5 * (G.papilaAnt + G.papilaPost) : G.papilaPost);
      const papC = viz ? 0.5 * (papDe(d.n) + papDe(viz.n)) : 0.4 * papDe(d.n);   // na papila (contato) as duas faces concordam
      const pap = papC * Math.pow(smoothstep(0.3, 1.0, Math.abs(u)), 1.4);
      const topo = osso ? vCej + G.crista + G.cristaPapila * pap / G.papilaAnt : vCej + G.margem + pap;
      const prof = Math.max(0, topo - v);
      const fundo = smoothstep(1.5, 7, prof);   // 0 na margem · 1 embaixo
      const hw = mix(mix(d.hw, viz ? viz.hw : d.hw, 0.5 * smoothstep(0.15, 1.0, Math.abs(u))), AR_.lerSuave(s, 'hw'), fundo);
      const wn = mix(mix(d.wn, viz ? viz.wn : d.wn, 0.5 * smoothstep(0.15, 1.0, Math.abs(u))), AR_.lerSuave(s, 'wn'), fundo);   // centro da crista = colos
      const larg = hw + (osso ? G.espessura - G.osso : G.espessura) + G.alarga * Math.min(prof, 9) * (osso ? 0.9 : 1);
      const wr = w - wn;
      const lado2 = wr >= 0 ? larg : larg * (arc === 'inf' ? 0.95 : 1);
      let dd = smax(Math.abs(wr) - lado2, v - topo, 1.7);
      // palato (superior): sobe de dentro da crista lingual até a abóbada
      if (arc === 'sup') {
        const di = -wr - larg;
        if (di > -2) {
          // longe dos dentes o palato segue uma altura de referência (sem degraus das papilas)
          const ref = mix(topo, vRefPal, smoothstep(0, 7, di));
          const vPal = ref - 1.5 - G.palato * (1 - Math.exp(-(Math.max(0, di) ** 2) / 70)) - (osso ? G.osso : 0);
          const atras = (AR_.zFim + 1.5) - z;     // o palato duro termina na altura dos últimos molares
          const pal = smax(v - vPal, atras, 1.5);
          dd = smin(dd, Math.max(pal, wr - 0.5), 1.6);
        }
      }
      // base plana do manequim e as pontas (atrás dos últimos molares)
      dd = smax(dd, vBase - v, 1.0);
      dd = smax(dd, al - (osso ? 2.4 : 3.4), 1.6);
      // alvéolo do dente (aparece quando o dente sai)
      const P = d.p; const loc = inversa(P.matriz, [x, y, z]);
      const t = d.t;
      const alv = Math.max(elipse(loc[0], loc[2], t.mdColo / 2 * 0.86, t.vlColo / 2 * 0.86), -G.alveolo - loc[1], loc[1] - 4);
      dd = smax(dd, -alv, 0.35);
      out[0] = dd; out[1] = s;
      return out;
    };
  }
  const CAIXA_GENGIVA = { inf: { min: [-36, -30, -64], max: [36, 3, 12] }, sup: { min: [-38, -3, -64], max: [38, 33, 14] } };

  // =====================================================================================
  // ---------------------------------------------------------------- tarefas (worker) e cache
  // =====================================================================================
  const QUALIDADES = {
    ultra: { dente: 0.13, gengiva: 0.28 },
    padrao: { dente: 0.2, gengiva: 0.42 },
    rascunho: { dente: 0.26, gengiva: 0.5 },
  };
  const tarefas = {
    dente({ arc, tipo, passo }) {
      const D = denteTipo(arc, tipo);
      return { avaliar: (x, y, z, o) => D.campo(x, y, z, o), nCampos: 2, caixa: D.caixa, h: passo,
        opcoes: { campos: [0], projetar: true, espessura: { campo: 0, prof: 1.4, campos: [0] }, cavidade: { campo: 0, campos: [0], raios: [0.22, 0.7] } } };
    },
    gengiva({ arc, tipo, passo }) {
      return { avaliar: campoGengiva(arc, tipo), nCampos: 2, caixa: CAIXA_GENGIVA[arc], h: passo,
        opcoes: { campos: [0], projetar: true, bloco: 4, espessura: tipo === 'gengiva' ? { campo: 0, prof: 1.2, campos: [0] } : undefined, cavidade: { campo: 0, campos: [0], raios: [0.4, 1.2] } } };
    },
  };

  // =====================================================================================
  // ---------------------------------------------------------------- objeto 3D (THREE)
  // =====================================================================================
  const POSES = {
    frontal: { sup: 1, inf: 1, gengiva: 1, osso: 0, abertura: 0, separar: 0, destaque: 0, virar: 0, aceso: [] },
    'oclusal-inferior': { sup: 0, inf: 1, gengiva: 1, osso: 0, abertura: 0, separar: 0, destaque: 0, virar: 0, aceso: [] },
    'oclusal-superior': { sup: 1, inf: 0, gengiva: 1, osso: 0, abertura: 0, separar: 0, destaque: 0, virar: 1, aceso: [] },
    abertura: { sup: 1, inf: 1, gengiva: 1, osso: 0, abertura: 1, separar: 0, destaque: 0, virar: 0, aceso: [] },
    destaque: { sup: 1, inf: 1, gengiva: 1, osso: 0, abertura: 0.55, separar: 0, destaque: 1, virar: 0, aceso: null },
    quadrantes: { sup: 1, inf: 1, gengiva: 1, osso: 0, abertura: 0.45, separar: 1, destaque: 0, virar: 0, aceso: ['16', '26', '36', '46'] },
    raizes: { sup: 1, inf: 1, gengiva: 0, osso: 0, abertura: 0.35, separar: 0, destaque: 0, virar: 0, aceso: [] },
    osso: { sup: 1, inf: 1, gengiva: 0, osso: 1, abertura: 0.35, separar: 0, destaque: 0, virar: 0, aceso: [] },
  };
  // Câmera sugerida por pose (mm; a cena decide): posição, alvo, "cima" da tela.
  // (coordenadas do grupo: o centro da arcada fica na origem — modelo deslocado 24 mm para a frente)
  const VISTAS = {
    frontal: { pos: [0, 8, 200], alvo: [0, 0, 6], cima: [0, 1, 0] },
    'oclusal-inferior': { pos: [0, 215, 22], alvo: [0, 0, 1], cima: [0, 0, -1] },
    'oclusal-superior': { pos: [0, 215, 22], alvo: [0, 0, 1], cima: [0, 0, -1] },
    abertura: { pos: [150, 40, 140], alvo: [0, -8, 0], cima: [0, 1, 0] },
    destaque: { pos: [110, 45, 210], alvo: [10, 0, 8], cima: [0, 1, 0] },
    quadrantes: { pos: [0, 110, 265], alvo: [0, -6, -4], cima: [0, 1, 0] },
    raizes: { pos: [170, 25, 120], alvo: [0, -2, 0], cima: [0, 1, 0] },
    osso: { pos: [170, 25, 120], alvo: [0, -2, 0], cima: [0, 1, 0] },
  };
  const DOBRADICA = { y: 32, z: -88, angulo: 0.4 };   // abertura: a mandíbula gira em torno do eixo dos côndilos (forma desenhada)

  function criar(THREE, opts = {}) {
    const t0 = (typeof performance !== 'undefined' ? performance : Date).now();
    const q = QUALIDADES[opts.qualidade] || QUALIDADES.padrao;
    const passoD = opts.passo || q.dente; const passoG = opts.passoGengiva || q.gengiva;
    const terceiros = opts.terceirosMolares !== false;
    const comGengiva = opts.gengiva !== false; const comOsso = opts.osso !== false;
    const sincrono = Boolean(opts.sincrono);
    const M = A.materiais;
    const fazer = (nome, extra) => (M && M[nome] ? M[nome](THREE, extra) : new THREE.MeshStandardMaterial({ color: { esmalte: '#f1efe8', dentina: '#e7d3a6', gengiva: '#d9787c', ossoCortical: '#e8dfca' }[nome] || '#ccc', roughness: 0.45 }));
    const clonar = (base) => { const m = base.clone(); m.onBeforeCompile = base.onBeforeCompile; m.customProgramCacheKey = base.customProgramCacheKey; m.userData = { ...base.userData }; return m; };
    const base = { esmalte: fazer('esmalte'), raiz: fazer('dentina'), gengiva: fazer('gengiva'), osso: fazer('ossoCortical') };
    base.raiz.userData.cemento = true;

    // ------------------------------------------------ hierarquia
    const grupo = new THREE.Group(); grupo.name = 'arcada';
    const pivo = new THREE.Group(); grupo.add(pivo);                 // giro (turntable)
    const modelo = new THREE.Group(); modelo.position.set(0, 0, 24); pivo.add(modelo);   // centro da arcada na origem
    const arcSup = new THREE.Group(); arcSup.name = 'arcada-superior'; modelo.add(arcSup);
    const virador = new THREE.Group(); arcSup.add(virador);          // vira a superior de face para cima
    const dobradica = new THREE.Group(); dobradica.position.set(0, DOBRADICA.y, DOBRADICA.z); modelo.add(dobradica);
    const arcInf = new THREE.Group(); arcInf.name = 'arcada-inferior'; arcInf.position.set(0, -DOBRADICA.y, -DOBRADICA.z); dobradica.add(arcInf);
    const quad = {};
    [1, 2, 3, 4].forEach((qd) => { const g = new THREE.Group(); g.name = `quadrante-${qd}`; (qd <= 2 ? virador : arcInf).add(g); quad[qd] = g; });

    // ------------------------------------------------ dentes (lugar e âncoras já; malhas quando ficarem prontas)
    const dentes = {}; const ancoras = {};
    const lista = FDI.filter((f) => terceiros || f[1] !== '8');
    const v3 = (a) => new THREE.Vector3(...a);
    lista.forEach((fdi) => {
      const info = infoFDI(fdi); const P = posicao(fdi); const D = denteTipo(info.arc, info.tipo); const t = TABELA[info.arc][info.tipo];
      const mtx = new THREE.Matrix4().fromArray(P.matriz);
      const centroLocal = [0, t.coroa * 0.3, 0];
      const centro = v3(aplicar(P.matriz, centroLocal));
      const eixo = v3(aplicar(P.matriz, [0, 1, 0])).sub(v3(aplicar(P.matriz, [0, 0, 0]))).normalize();   // para a ponta da coroa
      const fora = v3(aplicar(P.matriz, [0, 0, 1])).sub(v3(aplicar(P.matriz, [0, 0, 0]))).normalize();   // vestibular
      const suporte = new THREE.Group(); suporte.name = `dente-${fdi}`; suporte.position.copy(centro);
      const giro = new THREE.Group(); suporte.add(giro);
      const desloca = new THREE.Group(); desloca.position.copy(centro).negate(); giro.add(desloca);
      const lugar = new THREE.Group(); lugar.matrixAutoUpdate = false; lugar.matrix.copy(mtx); desloca.add(lugar);
      quad[info.q].add(suporte);
      const mats = { esmalte: clonar(base.esmalte), raiz: clonar(base.raiz) };
      const a1 = new THREE.Object3D(); a1.name = `ancora-${fdi}`; a1.position.set(0, P.ponta + 0.9, 0); lugar.add(a1);
      const bvx = D.bv((t.coroa * 0.55)); const a2 = new THREE.Object3D(); a2.name = `ancora-${fdi}v`; a2.position.set(0, t.coroa * 0.55, bvx + 0.3); lugar.add(a2);
      const a3 = new THREE.Object3D(); a3.name = `ancora-${fdi}apice`; a3.position.set(0, -t.raiz, 0); lugar.add(a3);
      ancoras[fdi] = a1; ancoras[`${fdi}v`] = a2; ancoras[`${fdi}apice`] = a3;
      dentes[fdi] = { fdi, ...info, D, t, P, suporte, giro, lugar, centro, eixo, fora, mats, esmalte: null, raiz: null, aceso: 0, pronto: false };
    });
    // âncoras dos quadrantes (fora da arcada, na altura dos primeiros molares)
    [1, 2, 3, 4].forEach((qd) => {
      const d = dentes[`${qd}6`]; const o = new THREE.Object3D(); o.name = `ancora-q${qd}`;
      o.position.copy(d.centro).addScaledVector(d.fora, 9); quad[qd].add(o); ancoras[`q${qd}`] = o;
    });

    // ------------------------------------------------ malhas (em segundo plano ou na hora)
    const geoCache = {};
    const infoMalhas = { dentes: {}, gengiva: {} };
    let triangulos = 0;
    function montarTipo(arc, tipo, res) {
      const D = denteTipo(arc, tipo);
      const m = res.malhas[0];
      const nv = m.posicoes.length / 3; const e = new Float32Array(nv);
      for (let i = 0; i < nv; i++) e[i] = m.posicoes[3 * i + 1] - D.jac(m.posicoes[3 * i], m.posicoes[3 * i + 2]);
      const div = N.dividir(m, { valores: e });
      const gC = N.geometria(THREE, div.pos);
      const gR = N.geometria(THREE, div.neg);
      const eR = new Float32Array(div.neg.posicoes.length / 3);
      for (let i = 0; i < eR.length; i++) eR[i] = div.neg.posicoes[3 * i + 1] - D.jac(div.neg.posicoes[3 * i], div.neg.posicoes[3 * i + 2]);
      gR.setAttribute('jac', new THREE.BufferAttribute(eR, 1));
      geoCache[`${arc}-${tipo}`] = [gC, gR];
      infoMalhas.dentes[`${arc}-${tipo}`] = { triangulos: m.indices.length / 3, ms: Math.round(res.ms || 0), cache: res.cache || 'gerada', via: res.via || 'página' };
      Object.values(dentes).filter((d) => d.arc === arc && d.tipo === tipo).forEach((d) => {
        const mk = (g, mat, nome) => { const o = new THREE.Mesh(g, mat); o.name = `${nome}-${d.fdi}`; o.castShadow = true; o.receiveShadow = true; d.lugar.add(o); return o; };
        d.esmalte = mk(gC, d.mats.esmalte, 'esmalte'); d.raiz = mk(gR, d.mats.raiz, 'raiz');
        d.pronto = true; triangulos += m.indices.length / 3;
      });
      aplicarEstado();
    }
    const gengivas = { sup: [], inf: [] }; const ossos = { sup: [], inf: [] };
    const matsGengiva = { sup: clonar(base.gengiva), inf: clonar(base.gengiva) };
    const matsOsso = { sup: clonar(base.osso), inf: clonar(base.osso) };
    function montarGengiva(arc, tipo, res) {
      const m = res.malhas[0];
      // metade direita e esquerda (os quadrantes se afastam na pose "quadrantes")
      const div = N.dividir(m, N.plano([0, 0, 0], [1, 0, 0]));
      [[div.neg, arc === 'sup' ? 1 : 4], [div.pos, arc === 'sup' ? 2 : 3]].forEach(([parte, qd]) => {
        if (!parte.indices.length) return;
        const o = new THREE.Mesh(N.geometria(THREE, parte), tipo === 'osso' ? matsOsso[arc] : matsGengiva[arc]);
        o.name = `${tipo}-${qd}`; o.receiveShadow = true; o.castShadow = true;
        quad[qd].add(o); (tipo === 'osso' ? ossos : gengivas)[arc].push(o);
      });
      triangulos += m.indices.length / 3;
      infoMalhas.gengiva[`${arc}-${tipo}`] = { triangulos: m.indices.length / 3, ms: Math.round(res.ms || 0), cache: res.cache || 'gerada', via: res.via || 'página' };
      aplicarEstado();
    }
    const trabalhos = [];
    const tiposUsados = [];
    ['inf', 'sup'].forEach((arc) => TIPOS.forEach((tipo) => { if (terceiros || tipo !== 'M3') tiposUsados.push([arc, tipo]); }));
    // ordem: primeiros molares e incisivos primeiro (aparecem antes), gengiva por último
    const prio = { M1: 0, I1: 1, C: 2, PM1: 3, I2: 4, PM2: 5, M2: 6, M3: 7 };
    tiposUsados.sort((a, b) => prio[a[1]] - prio[b[1]]);
    const gerar = (tarefa, params) => {
      if (sincrono) { const d = tarefas[tarefa](params); return Promise.resolve(N.malhar(d.avaliar, d.nCampos, d.caixa, d.h, d.opcoes)); }
      return N.malharAssincrono({ objeto: 'arcada', tarefa, params, semWorker: opts.semWorker });
    };
    // síncrono: monta já (a Promise resolve na hora, mas o resultado já está aqui)
    const executar = (tarefa, params, montar) => {
      if (sincrono) { const d = tarefas[tarefa](params); montar(N.malhar(d.avaliar, d.nCampos, d.caixa, d.h, d.opcoes)); return Promise.resolve(); }
      return gerar(tarefa, params).then(montar);
    };

    // ------------------------------------------------ estado, poses e animação
    const estado = { sup: 1, inf: 1, gengiva: 1, osso: 0, abertura: 0, separar: 0, destaque: 0, virar: 0, giro: 0, velGiro: 0, giroDente: 0 };
    let alvoDestaque = opts.dente || '36';
    let acesos = new Set();
    const alvo = { ...estado };
    let tweens = [];
    const tw = (chave, para, atraso, dur) => tweens.push({ chave, de: null, para, t: -atraso, dur });
    function pose(p, o = {}) {
      const st = typeof p === 'string' ? POSES[p] : p;
      if (!st) throw new Error(`[acervo] arcada: pose "${p}" não existe (${Object.keys(POSES).join(', ')})`);
      const dur = o.duracao || 1.6;
      if (o.dente) alvoDestaque = String(o.dente);
      let novos = st.aceso === null ? [alvoDestaque] : st.aceso || [];
      if (o.aceso) novos = o.aceso;
      Object.assign(alvo, st);
      tweens = [];
      // dentes que apagam e que acendem
      Object.values(dentes).forEach((d) => { d.alvoAceso = novos.includes(d.fdi) ? 1 : 0; });
      acesos = new Set(novos);
      if (st.osso > 0) pedirOsso();
      const chaves = ['sup', 'inf', 'gengiva', 'osso', 'abertura', 'separar', 'destaque', 'virar'];
      if (o.instantaneo) {
        chaves.forEach((k) => { if (st[k] !== undefined) estado[k] = st[k]; });
        Object.values(dentes).forEach((d) => { d.aceso = d.alvoAceso; });
        if (st.velGiro !== undefined) estado.velGiro = st.velGiro;
        aplicarEstado();
        return 0;
      }
      // o dente destacado volta antes de outro sair; a arcada vira antes de mudar o resto
      let t = 0;
      if (estado.destaque > 0.01 && (st.destaque === 0 || o.dente)) { tw('destaque', 0, 0, dur * 0.5); t = dur * 0.45; }
      chaves.forEach((k) => { if (st[k] !== undefined && k !== 'destaque') tw(k, st[k], k === 'destaque' ? t : 0, dur); });
      if (st.destaque) tw('destaque', st.destaque, t, dur);
      Object.values(dentes).forEach((d) => tweens.push({ dente: d, de: null, para: d.alvoAceso, t: 0, dur: dur * 0.7 }));
      if (st.velGiro !== undefined) estado.velGiro = st.velGiro;
      return t + dur;
    }
    function atualizar(dt) {
      tweens = tweens.filter((w) => {
        w.t += dt;
        if (w.t < 0) return true;
        const p = w.dur ? Math.min(1, w.t / w.dur) : 1;
        if (w.dente) { if (w.de === null) w.de = w.dente.aceso; w.dente.aceso = w.de + (w.para - w.de) * N.ease(p); return p < 1; }
        if (w.de === null) w.de = estado[w.chave];
        estado[w.chave] = w.de + (w.para - w.de) * N.ease(p);
        return p < 1;
      });
      estado.giro += dt * estado.velGiro;
      estado.giroDente += dt * 0.5 * estado.destaque;
      aplicarEstado();
    }
    const corAceso = new THREE.Color(opts.corAceso || '#ffb547');
    const tmpQ = new THREE.Quaternion();
    // escurece um material (cor e reflexo do ambiente) guardando o original; convive com
    // luz.niveis(), que multiplica userData.envBase
    function escurecer(m, f) {
      if (!m.userData.corOrig) { m.userData.corOrig = m.color.clone(); m.userData.envOrig = m.envMapIntensity ?? 1; }
      m.color.copy(m.userData.corOrig).multiplyScalar(f);
      if (m.envMapIntensity !== undefined) { m.userData.envBase = m.userData.envOrig * f; m.envMapIntensity = m.userData.envBase; }
    }
    function aplicarEstado() {
      pivo.rotation.y = estado.giro;
      dobradica.rotation.x = DOBRADICA.angulo * N.ease(estado.abertura);
      // virar a superior (pose oclusal-superior): gira π em torno de z, no centro da arcada
      const vz = Math.PI * N.ease(estado.virar);
      virador.rotation.z = vz; virador.position.set(0, -12 * Math.sin(vz / 2) ** 2, 0);
      arcSup.visible = estado.sup > 0.01; arcInf.visible = estado.inf > 0.01;
      arcSup.position.y = (1 - estado.sup) * 40; arcInf.position.y = -DOBRADICA.y - (1 - estado.inf) * 40;
      // quadrantes se afastam
      const sep = N.ease(estado.separar);
      quad[1].position.set(-7 * sep, 7 * sep, 0); quad[2].position.set(7 * sep, 7 * sep, 0);
      quad[3].position.set(7 * sep, -7 * sep, 0); quad[4].position.set(-7 * sep, -7 * sep, 0);
      // gengiva e osso: some aos poucos (transparente no meio do caminho)
      const fade = (lista, mat, v) => {
        lista.forEach((o) => { o.visible = v > 0.02; });
        const tr = v < 0.999; if (mat.transparent !== tr) { mat.transparent = tr; mat.needsUpdate = true; }
        mat.opacity = v; mat.depthWrite = !tr;
      };
      ['sup', 'inf'].forEach((a) => {
        fade(gengivas[a], matsGengiva[a], estado.gengiva); fade(ossos[a], matsOsso[a], estado.osso);
        escurecer(matsGengiva[a], 1 - 0.6 * N.ease(estado.destaque)); escurecer(matsOsso[a], 1 - 0.6 * N.ease(estado.destaque));
      });
      // dentes: aceso (emissivo âmbar) e, quando há destaque, os outros esmaecem
      const de = N.ease(estado.destaque);
      Object.values(dentes).forEach((d) => {
        const acc = d.aceso;
        ['esmalte', 'raiz'].forEach((k) => {
          const m = d.mats[k];
          if (m.emissive) m.emissive.copy(corAceso).multiplyScalar(0.42 * acc);
          // esmaecer = escurecer (opaco: sem briga de transparência entre 32 dentes)
          const f = 1 - 0.68 * (d.fdi === alvoDestaque ? 0 : de);
          escurecer(m, f);
        });
        // o dente destacado sai da arcada: sobe no próprio eixo, vem para fora e gira
        if (d.fdi === alvoDestaque && de > 0.0005) {
          d.suporte.position.copy(d.centro).addScaledVector(d.eixo, 15 * de).addScaledVector(d.fora, 9 * de);
          tmpQ.setFromAxisAngle(d.eixo, estado.giroDente);
          d.giro.quaternion.identity().slerp(tmpQ, Math.min(1, de * 1.5));
          d.giro.scale.setScalar(1 + 0.35 * de);
        } else { d.suporte.position.copy(d.centro); d.giro.quaternion.identity(); d.giro.scale.setScalar(1); }
      });
    }
    aplicarEstado();
    // acende uma lista de dentes (ou nenhum) sem mudar a pose
    function destacar(listaFdi, o = {}) {
      const l = (listaFdi || []).map(String);
      Object.values(dentes).forEach((d) => {
        d.alvoAceso = l.includes(d.fdi) ? 1 : 0;
        if (o.instantaneo) d.aceso = d.alvoAceso; else tweens.push({ dente: d, de: null, para: d.alvoAceso, t: 0, dur: o.duracao || 0.8 });
      });
      if (o.cor) corAceso.set(o.cor);
      aplicarEstado();
    }
    function dispose() {
      grupo.traverse((o) => { if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => m.dispose()); });
      Object.values(geoCache).flat().forEach((g) => g.dispose());
      [...gengivas.sup, ...gengivas.inf, ...ossos.sup, ...ossos.inf].forEach((o) => o.geometry.dispose());
    }
    // dimensões medidas na malha (QA): MD e VL da coroa, altura da coroa e da raiz × tabela
    function conferir() {
      const out = {};
      Object.entries(geoCache).forEach(([k, [gC, gR]]) => {
        const [arc, tipo] = k.split('-'); const t = TABELA[arc][tipo];
        gC.computeBoundingBox(); gR.computeBoundingBox();
        const bc = gC.boundingBox; const br = gR.boundingBox;
        out[k] = { md: +(bc.max.x - bc.min.x).toFixed(2), vl: +(bc.max.z - bc.min.z).toFixed(2), raiz: +(-br.min.y).toFixed(2), tabela: { md: t.md, vl: t.vl, raiz: t.raizP || t.raiz } };
      });
      return out;
    }
    tiposUsados.forEach(([arc, tipo]) => trabalhos.push(executar('dente', { arc, tipo, passo: passoD }, (r) => montarTipo(arc, tipo, r))));
    ['inf', 'sup'].forEach((arc) => {
      if (comGengiva) trabalhos.push(executar('gengiva', { arc, tipo: 'gengiva', passo: passoG }, (r) => montarGengiva(arc, 'gengiva', r)));
      if (opts.osso === true) trabalhos.push(executar('gengiva', { arc, tipo: 'osso', passo: passoG }, (r) => montarGengiva(arc, 'osso', r)));
    });
    // o osso só é gerado quando uma pose pede (ou opts.osso === true): poupa a abertura
    let ossoPedido = opts.osso === true;
    const pedirOsso = () => {
      if (ossoPedido || !comOsso) return Promise.resolve();
      ossoPedido = true;
      return Promise.all(['inf', 'sup'].map((arc) => executar('gengiva', { arc, tipo: 'osso', passo: passoG }, (r) => montarGengiva(arc, 'osso', r))));
    };
    const pronto = Promise.all(trabalhos).then(() => { info.ms = Math.round((typeof performance !== 'undefined' ? performance : Date).now() - t0); info.triangulos = triangulos; return api; });
    const info = { triangulos: 0, ms: null, passo: passoD, passoGengiva: passoG, malhas: infoMalhas, msCriar: Math.round((typeof performance !== 'undefined' ? performance : Date).now() - t0) };
    const api = {
      grupo, pivo, modelo, arcadas: { sup: arcSup, inf: arcInf }, quadrantes: quad, dentes, ancoras, poses: POSES, vistas: VISTAS, estado, alvo,
      partes: { gengiva: gengivas, osso: ossos }, materiais: { base, gengiva: matsGengiva, osso: matsOsso },
      pose, atualizar, aplicar: aplicarEstado, destacar, dispose, conferir, info, pronto, medidas: TABELA, tabela: TABELA,
      prepararOsso: () => pedirOsso(),   // gera o osso alveolar já (senão, na primeira pose que o mostra)
      get destaque() { return alvoDestaque; }, get acesos() { return [...acesos]; },
      get carregado() { return Object.values(dentes).every((d) => d.pronto); },
      ocupado: () => Math.max(0, ...tweens.map((w) => w.dur - w.t)),
    };
    return api;
  }

  A.objetos.arcada = {
    id: 'arcada',
    nome: 'Arcadas superior e inferior permanentes (FDI 11–48)',
    medidas: TABELA, TABELA, TIPOS, FDI, POSES, VISTAS,
    tarefas, criar, denteTipo, posicao, infoFDI, campoGengiva, alturaPonta,
    internos: { CURVA, CURVAS, INCLINACAO, SPEE, spee, AJUSTE, GENGIVA, DOBRADICA, QUALIDADES, CAIXA_GENGIVA, aplicar, inversa, arco, RECEITAS },
  };
}
arcadaFabrica(typeof window !== 'undefined' ? window : globalThis);
// o próprio código (Web Workers: as malhas nascem fora da página)
(typeof window !== 'undefined' ? window : globalThis).SlidexAcervo.objetos.arcada.fonte = `(${arcadaFabrica})`;
