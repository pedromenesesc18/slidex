/* Slidex · acervo 3D · dente-36 — primeiro molar inferior esquerdo (FDI 36), com canais.

   Script clássico (abre do disco, sem rede). Precisa de acervo/nucleo/nucleo.js antes; usa
   acervo/materiais/materiais.js se estiver carregado (senão, materiais simples).

     const dente = SlidexAcervo.objetos['dente-36'].criar(THREE, { qualidade: 'ultra' });
     scene.add(dente.grupo);
     dente.pose('corte-longitudinal');         // ou: inteiro, corte-transversal, explodido, raiox
     onFrame((t, now, dt) => dente.atualizar(dt));

   API (a mesma de todo objeto do acervo — veja acervo/README.md):
     criar(THREE, opts) → {
       grupo,                       // Object3D raiz (mm; centro do dente na origem; +y oclusal)
       partes: { esmalte, dentina, polpa },        // malhas do dente inteiro
       cortes: { longitudinal, transversal },      // { plano, a, b, tampaA, tampaB } (metades reais)
       ancoras: { MV, DV, D, ML, DL, forameMV, forameML, forameD, furca, jacMesial, … } (Object3D, para rótulos)
       poses: { inteiro, 'corte-longitudinal', 'corte-transversal', explodido, raiox },
       materiais: { esmalte, dentina, polpa, tampa, fantasma… },
       pose(nome | estado, { instantaneo, duracao }) → segundos até assentar,
       atualizar(dt), estado (valores atuais), alvo,
       cortar(plano) → corte novo (metades + tampa) num plano qualquer { o, n } em mm,
       medidas, campo(x, y, z, out),  dispose()
     }

   Coordenadas do modelo (antes de centralizar): mm, y = oclusal (+), JAC vestibular em y = 0,
   z = vestibular (+), x = DISTAL (+). Para um 36 (lado esquerdo) a mesial fica em −x: olhando a
   face vestibular (câmera em +z), a mesial fica à esquerda, como na boca. lado: '46' espelha.

   ANATOMIA (o que é medida de tabela e o que é forma desenhada está em ficha.md):
   coroa 7,5 mm (cérvico-oclusal), raiz mesial 14 mm, MD 11,0 (coroa) / 9,0 (colo), VL 10,5 / 9,0,
   curvatura da JAC 1,0 mm na mesial e 0 na distal (Wheeler). Cinco cúspides (MV, DV, D, ML, DL),
   linguais mais altas; sulcos central, mesiovestibular, distovestibular e lingual; cristas
   marginais; tronco radicular (furca ~3 mm vestibular, ~4 mm lingual); raiz mesial larga
   (VL) com depressões mesial e distal, curva para mesial no terço cervical e para distal no apical;
   raiz distal mais reta, inclinada para distal. Câmara pulpar no nível da JAC (assoalho), cornos
   sob as cúspides; canais MV, ML (Vertucci IV, forames separados) e D (achatado VL), cada um no
   MESMO eixo da raiz que o contém (centro da raiz + deslocamento proporcional à largura dela). */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  const N = A.nucleo;
  if (!N) throw new Error('[acervo] dente-36: carregue acervo/nucleo/nucleo.js antes.');
  const { clamp, mix, smoothstep, smin, smax, perfil, elipse, superelipse3, segmento, polilinha, ruido3 } = N.sdf;

  // ---------------------------------------------------------------- medidas de origem
  const MEDIDAS = {
    unidade: 'mm',
    fonte: 'Wheeler’s Dental Anatomy, Physiology and Occlusion (Nelson & Ash), tabela de medidas do primeiro molar inferior',
    coroa: { cervicoOclusal: 7.5, mesiodistal: 11.0, mesiodistalColo: 9.0, vestibulolingual: 10.5, vestibulolingualColo: 9.0 },
    raiz: { comprimentoMesial: 14.0, comprimentoDistal: 13.0, troncoVestibular: 3.0, troncoLingual: 4.0 },
    jac: { curvaturaMesial: 1.0, curvaturaDistal: 0.0 },
    esmalte: { cuspide: 2.35, fossa: 1.5, axial: 1.3 },
    camara: { assoalho: 'no nível da JAC', teto: 1.8, cornoMV: 3.05, cornoML: 3.15 },
    canais: { configuracaoMesial: 'Vertucci IV (2-2)', distal: '1 canal achatado VL', foramePequeno: 0.26 },
  };

  // ---------------------------------------------------------------- contorno da coroa e do tronco
  // Meias-larguras por altura y (mm acima da JAC vestibular): mesial (am), distal (ad), vestibular
  // (bv), lingual (bl). MD 9,0 no colo → 11,0 nas áreas de contato (y ≈ 5); VL 9,0 → 10,5; bossa
  // vestibular no terço cervical, lingual no terço médio; a face vestibular converge para lingual no
  // terço oclusal (coroa inclinada para lingual sobre a raiz, típico dos posteriores inferiores).
  const am = perfil([[-4.6, 4.2], [-3.5, 4.25], [-2, 4.35], [0, 4.5], [1, 4.75], [2.5, 5.15], [4.5, 5.45], [5.4, 5.5], [6.5, 5.22], [8, 4.6], [9.2, 4.1]]);
  const ad = perfil([[-4.6, 4.15], [-3.5, 4.2], [-2, 4.3], [0, 4.45], [1, 4.7], [2.5, 5.1], [4.4, 5.42], [5.3, 5.33], [6.5, 4.95], [8, 4.35], [9.2, 3.9]]);
  const bv = perfil([[-4.6, 4.1], [-3.5, 4.2], [-2, 4.35], [0, 4.5], [1, 4.98], [1.8, 5.25], [3, 5.15], [4.5, 4.8], [6, 4.22], [7.5, 3.45], [9.2, 2.7]]);
  const bl = perfil([[-4.6, 4.1], [-3.5, 4.2], [-2, 4.35], [0, 4.5], [1.5, 4.85], [3, 5.22], [4.2, 5.33], [5.5, 5.18], [6.8, 4.62], [8, 3.95], [9.2, 3.4]]);

  // Cúspides: ponta (m = mesial +, b = vestibular +), altura, arredondamento, direção "para fora".
  const CUSPIDES = [
    { id: 'MV', m: 3.35, b: 2.45, H: 7.35, r: 0.45, fora: [0.25, 1] },
    { id: 'DV', m: -0.35, b: 2.85, H: 7.15, r: 0.45, fora: [0, 1] },
    { id: 'D', m: -3.75, b: 1.65, H: 6.75, r: 0.4, fora: [-0.75, 0.66] },
    { id: 'ML', m: 2.95, b: -2.55, H: 7.85, r: 0.5, fora: [0.15, -1] },
    { id: 'DL', m: -1.85, b: -2.6, H: 7.65, r: 0.5, fora: [-0.12, -1] },
  ].map((c) => { const l = Math.hypot(...c.fora); return { ...c, fx: c.fora[0] / l, fz: c.fora[1] / l }; });
  const S_DENTRO = 0.62; // inclinação da vertente interna (crista triangular)
  const S_FORA = 1.05;   // vertente externa
  const S_LADO = 0.9;    // para mesial/distal da crista
  // Cristas marginais (segmento, altura) e sulcos de desenvolvimento (polilinhas, m × b).
  const CRISTAS = [
    { a: [4.55, 1.85], b: [4.4, -2.1], H: 6.3, dentro: -1 },
    { a: [-4.5, 1.0], b: [-4.15, -2.0], H: 6.05, dentro: 1 },
  ];
  const SULCOS = [
    [[4.05, 0.05], [2.2, -0.05], [0.5, 0.15], [-1.4, 0.0], [-2.9, -0.15], [-3.65, -0.3]], // central
    [[1.45, 0.12], [1.35, 2.2], [1.25, 4.8]],   // mesiovestibular
    [[-2.2, 0.0], [-2.3, 1.8], [-2.55, 4.2]],   // distovestibular
    [[0.5, 0.12], [0.45, -2.3], [0.4, -5.0]],   // lingual
  ];
  // sulcos suplementares (rasos): nas vertentes, das fossas para as cristas — tiram o ar de "peças
  // encaixadas" que só os sulcos principais dão
  const SUPLEMENTARES = [
    [[3.95, 0.0], [4.15, 1.2]], [[3.95, 0.0], [4.0, -1.3]], [[-3.15, -0.15], [-3.6, 0.8]], [[-3.15, -0.15], [-3.4, -1.2]],
    [[2.2, -0.05], [2.0, -1.2]], [[-1.4, 0.0], [-1.1, 1.3]], [[-1.4, 0.0], [-0.9, -1.25]], [[2.2, -0.05], [2.6, 1.0]],
  ];
  const FOSSETAS = [[0.45, 0.08, 0.22], [3.95, 0.0, 0.16], [-3.15, -0.15, 0.16]]; // central, mesial, distal
  const fundo = new Float64Array(1);

  // Altura da face oclusal em (m, b): a união suave (smooth max) das cúspides e cristas, cones com
  // vertentes de inclinações diferentes. Os sulcos de desenvolvimento NASCEM onde as vertentes de
  // cúspides vizinhas se encontram. Devolve duas versões (OCL[0], OCL[1]):
  //   [0] esmalte: concordância pequena (sulco vivo) − fissuras e fossetas;
  //   [1] suave:  concordância larga, sem fissuras (a forma da junção amelodentinária, JAD).
  const VAL = new Float64Array(CUSPIDES.length + CRISTAS.length);
  const OCL = new Float64Array(2);
  const K_ESMALTE = 0.42; const K_SUAVE = 0.75;
  function oclusal(m, b, out = OCL) {
    let n = 0;
    for (let i = 0; i < CUSPIDES.length; i++) {
      const c = CUSPIDES[i];
      const dm = m - c.m; const db = b - c.b;
      const dp = dm * c.fx + db * c.fz;       // para fora (+) / para dentro (−)
      const dq = -dm * c.fz + db * c.fx;      // ao longo da fileira
      const sp = dp > 0 ? dp * S_FORA : dp * S_DENTRO;
      const sq = dq * S_LADO;
      VAL[n++] = c.H - (Math.sqrt(sp * sp + sq * sq + c.r * c.r) - c.r);
    }
    for (let i = 0; i < CRISTAS.length; i++) {
      const c = CRISTAS[i];
      const d = segmento(m, b, c.a[0], c.a[1], c.b[0], c.b[1]);
      const lado = (m - (c.a[0] + c.b[0]) / 2) * c.dentro;   // > 0: para dentro da coroa
      const s = lado > 0 ? 0.95 : 1.35;
      VAL[n++] = c.H - (Math.sqrt(d * s * d * s + 0.09) - 0.3);
    }
    let h = VAL[0]; let hs = VAL[0];
    for (let i = 1; i < n; i++) { h = -smin(-h, -VAL[i], K_ESMALTE); hs = -smin(-hs, -VAL[i], K_SUAVE); }
    let f = 0;
    for (let i = 0; i < SULCOS.length; i++) {
      const d = polilinha(m, b, SULCOS[i]);
      if (d < 0.7) f = Math.max(f, 0.32 * Math.exp(-(d * d) / (0.18 * 0.18)));
    }
    for (let i = 0; i < SUPLEMENTARES.length; i++) {
      const d = polilinha(m, b, SUPLEMENTARES[i]);
      if (d < 0.4) f = Math.max(f, 0.13 * Math.exp(-(d * d) / (0.11 * 0.11)));
    }
    for (let i = 0; i < FOSSETAS.length; i++) {
      const [pm, pb, prof] = FOSSETAS[i];
      const d2 = (m - pm) * (m - pm) + (b - pb) * (b - pb);
      if (d2 < 0.5) f = Math.max(f, (0.3 + prof) * Math.exp(-d2 / 0.05));
    }
    out[0] = h - f; out[1] = hs;
    return out;
  }

  // ---------------------------------------------------------------- raízes
  // Centro (m, b) e meias-larguras (MD = a, VL = bb) por altura; ápice com arredondamento (o
  // perfil encolhe com √s nos últimos s0 mm: ponta romba, não agulha). A raiz mesial é larga no
  // sentido VL e tem depressões nas faces mesial e distal (corte em "rim"); a distal é mais oval.
  const RAIZ = {
    M: {
      apice: -14.0, s0a: 2.0, s0b: 0.9,
      cm: perfil([[0.6, 2.55], [-3.5, 2.6], [-6, 2.85], [-9, 2.75], [-11.5, 2.25], [-13.2, 1.6], [-14.2, 1.3]]),
      cb: perfil([[0.6, 0], [-14.2, 0]]),
      a: perfil([[0.6, 1.95], [-3.5, 1.72], [-6, 1.68], [-9, 1.55], [-11.5, 1.25], [-13, 0.95], [-14.2, 0.85]]),
      bb: perfil([[0.6, 4.35], [-3.5, 4.2], [-6, 3.95], [-9, 3.45], [-11.5, 2.7], [-13, 1.9], [-14.2, 1.55]]),
      sulco: (y) => 0.75 * smoothstep(-2.6, -5.0, y) * (1 - smoothstep(-11, -13.6, y)),
      sulcoLados: 2,
    },
    D: {
      apice: -13.0, s0a: 1.8, s0b: 1.2,
      cm: perfil([[0.6, -2.5], [-3.5, -2.55], [-6, -2.8], [-9, -3.15], [-11.5, -3.4], [-13.2, -3.5]]),
      cb: perfil([[0.6, 0], [-13.2, -0.1]]),
      a: perfil([[0.6, 1.95], [-3.5, 1.72], [-6, 1.63], [-9, 1.45], [-11, 1.15], [-13.2, 0.78]]),
      bb: perfil([[0.6, 4.0], [-3.5, 3.85], [-6, 3.5], [-9, 2.9], [-11, 2.2], [-13.2, 1.3]]),
      sulco: (y) => 0.28 * smoothstep(-3.0, -5.5, y) * (1 - smoothstep(-9, -12, y)),
      sulcoLados: 1,   // só na face mesial (voltada para a furca)
    },
  };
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
      const lado = R.sulcoLados === 2 ? 1 : smoothstep(-0.2 * a, 0.5 * a, u * Math.sign(-R.cm(0)));
      d += g * lado * Math.exp(-(v * v) / (0.36 * bb * bb)) * smoothstep(0.2 * a, 0.8 * a, Math.abs(u));
    }
    return Math.max(d, -s, y - 0.6);
  }

  // ---------------------------------------------------------------- polpa (nasce do contorno externo)
  // Câmara: o contorno cervical da coroa encolhido (paredes de dentina ~2,5–2,8 mm), assoalho no
  // nível da JAC, teto a 1,8 mm com cornos sob as cúspides (na direção de cada ponta, a 58 % do
  // caminho do centro). Canais: o centro da raiz que os contém + deslocamento VL proporcional à
  // largura da raiz (MV/ML a 40 % da meia-largura VL, D no centro), largura afinando até o forame.
  // No terço cervical o canal se inclina para a entrada no assoalho (o "triângulo de dentina").
  const CAMARA = { am: am(0.5) - 2.45, ad: ad(0.5) - 2.5, bv: bv(0.5) - 2.75, bl: bl(0.5) - 2.8, teto: 1.8 };
  const CORNOS = [
    { id: 'MV', H: 3.05 }, { id: 'DV', H: 2.75 }, { id: 'D', H: 2.4 }, { id: 'ML', H: 3.15 }, { id: 'DL', H: 2.85 },
  ].map((c) => { const k = CUSPIDES.find((x) => x.id === c.id); return { ...c, m: k.m * 0.58, b: k.b * 0.58 }; });
  const ENTRADAS = { MV: [1.75, 1.3], ML: [1.75, -1.25], D: [-1.7, 0.0] };
  const CANAIS = {
    MV: { raiz: 'M', lado: 1, ra: [0.13, 0.42], rb: [0.14, 0.5], entrada: ENTRADAS.MV },
    ML: { raiz: 'M', lado: -1, ra: [0.13, 0.42], rb: [0.14, 0.5], entrada: ENTRADAS.ML },
    D: { raiz: 'D', lado: 0, ra: [0.14, 0.55], rb: [0.16, 1.1], entrada: ENTRADAS.D, desvio: -0.35 },
  };
  // Centro do canal (m, b) e meias-larguras na altura y.
  function canalEixo(c, y, out) {
    const R = RAIZ[c.raiz];
    const yc = Math.max(y, R.apice - 1);
    let m = R.cm(Math.max(yc, R.apice));
    let b = R.cb(Math.max(yc, R.apice));
    if (c.lado) b += c.lado * Math.max(0.62, 0.4 * R.bb(Math.max(yc, R.apice)));
    if (c.desvio) m += c.desvio * smoothstep(R.apice + 1.6, R.apice, y) * Math.sign(R.cm(0)) * -1;
    const w = smoothstep(-3.6, -0.2, y);              // perto do assoalho: vai para a entrada
    out[0] = mix(m, c.entrada[0], w);
    out[1] = mix(b, c.entrada[1], w);
    const tt = clamp((y - R.apice) / (0 - R.apice), 0, 1) ** 0.85;
    out[2] = mix(c.ra[0], c.ra[1], tt);
    out[3] = mix(c.rb[0], c.rb[1], tt);
    return out;
  }
  const EIXO = new Float64Array(4);
  function canalCampo(c, m, y, b) {
    canalEixo(c, y, EIXO);
    return Math.max(elipse(m - EIXO[0], b - EIXO[1], EIXO[2], EIXO[3]), y - 0.35);
  }
  function camaraCampo(m, y, b) {
    // longe da câmara: a distância à caixa dela basta (positiva, sem superfície por perto)
    const fora = Math.max(Math.abs(m) - 2.2, Math.abs(b) - 1.95, -0.5 - y, y - 3.3);
    if (fora > 1.1) return fora;
    const a = m >= 0 ? CAMARA.am : CAMARA.ad;
    const bw = b >= 0 ? CAMARA.bv : CAMARA.bl;
    const lat = superelipse3(m, b, a, bw);
    let teto = CAMARA.teto;
    for (let i = 0; i < CORNOS.length; i++) {
      const c = CORNOS[i];
      const d = Math.hypot(m - c.m, b - c.b);
      teto = -smin(-teto, -(c.H - (Math.sqrt(d * 0.95 * d * 0.95 + 0.36) - 0.6)), 0.6);
    }
    const assoalho = -0.35 + 0.15 * clamp(1 - (m * m) / 5 - (b * b) / 3.6, 0, 1);
    return smax(smax(lat, (y - teto) * 0.8, 0.6), assoalho - y, 0.6);
  }

  // ---------------------------------------------------------------- campo completo
  // out[0] dente (superfície externa) · out[1] casca de esmalte · out[2] dentina (borda interna do
  // esmalte e do cemento, para a tampa do corte) · out[3] polpa · out[4] e = altura acima da JAC ·
  // out[5] corpo (dentina + cemento: a malha "dentina", que na raiz É a superfície externa).
  const NCAMPOS = 6;
  const jac = (m, b) => { const r = Math.hypot(m, b) || 1; return MEDIDAS.jac.curvaturaMesial * smoothstep(0.15, 0.95, m / r) + MEDIDAS.jac.curvaturaDistal * smoothstep(0.15, 0.95, -m / r); };
  // Contorno lateral (superelipse por altura) + depressão de furca; LAT[0] com os sulcos das faces
  // livres (esmalte), LAT[1] sem eles (JAD).
  const LAT = new Float64Array(2);
  function lateral(m, y, b) {
    const a = (m >= 0 ? am(y) : ad(y)) * (1 - 0.06 * clamp(-b / 5, 0, 1));
    const bw = (b >= 0 ? bv(y) : bl(y)) * (1 - 0.05 * clamp(-m / 5.5, 0, 1));
    let d = superelipse3(m, b, a, bw);
    // depressão de furca no tronco (vestibular e lingual)
    if (y < -0.5) d += 0.42 * Math.exp(-(m * m) / 0.8) * smoothstep(-0.6, -3.2, y) * smoothstep(2.0, 3.6, Math.abs(b));
    LAT[1] = d;
    if (y > 3.2) {
      // sulcos nas faces livres: mesiovestibular (termina na fosseta vestibular), distovestibular, lingual
      const vest = smoothstep(2.0, 3.6, b); const ling = smoothstep(2.0, 3.6, -b);
      if (vest > 0) {
        d += 0.3 * Math.exp(-((m - 1.3) ** 2) / 0.2) * smoothstep(3.6, 5.2, y) * vest;
        d += 0.16 * Math.exp(-((m - 1.3) ** 2 + (y - 3.95) ** 2) / 0.1) * vest;
        d += 0.2 * Math.exp(-((m + 2.35) ** 2) / 0.16) * smoothstep(5.0, 6.2, y) * vest;
      }
      if (ling > 0) d += 0.22 * Math.exp(-((m - 0.45) ** 2) / 0.2) * smoothstep(5.3, 6.6, y) * ling;
    }
    LAT[0] = d;
    return LAT;
  }
  // Termo oclusal com a altura normalizada pelo gradiente (≈ distância de verdade), nas duas versões.
  const OC = new Float64Array(2); const OCm = new Float64Array(2); const OCb = new Float64Array(2);
  function oclusalCampo(m, y, b) {
    if (y < 2.6) { OC[0] = OC[1] = y - 6.2; return OC; }
    const e = 0.04;
    oclusal(m, b, OC); oclusal(m + e, b, OCm); oclusal(m, b + e, OCb);
    for (let i = 0; i < 2; i++) {
      const gm = (OCm[i] - OC[i]) / e; const gb = (OCb[i] - OC[i]) / e;
      OC[i] = (y - OC[i]) / Math.sqrt(1 + gm * gm + gb * gb);
    }
    return OC;
  }
  let LADO = -1; // 36: x = distal → m = −x
  function campo(x, y, z, out, so) {
    const m = LADO * x; const b = z;
    // corpo: contorno lateral ∩ face oclusal ∩ fundo do tronco (furca), ∪ raízes
    const furca = -3.4 + 0.1 * b;
    lateral(m, y, b);
    if (LAT[1] > 1.6) { OC[0] = OC[1] = -9; } else oclusalCampo(m, y, b);   // fora, ao lado: o lateral manda
    let dente = smax(LAT[0], OC[0], 0.5);
    let suave = smax(LAT[1], OC[1], 0.6);
    const raizes = y > 3.0 ? 99 : Math.min(raizCampo(RAIZ.M, m, y, b), raizCampo(RAIZ.D, m, y, b));
    dente = smin(smax(dente, furca - y, 0.8), raizes, 0.85);
    suave = smin(smax(suave, furca - y, 0.8), raizes, 0.85);
    const e = y - jac(m, b);
    // microdetalhe do esmalte (irregularidade fina, ~10 µm): reflexo vivo, não de plástico
    if (e > 0 && dente > -0.3 && dente < 0.3) dente += 0.012 * ruido3(x * 3.1, y * 3.1, z * 3.1) * smoothstep(0, 1, e);
    // espessuras: esmalte (0 na JAC → ~1,3 axial → ~2,35 nas cúspides), cemento (~0,03 → 0,2 no ápice)
    const te = 1.3 * smoothstep(0, 2.8, e) + 1.05 * smoothstep(4.6, 7.3, y);
    const tc = (0.03 + 0.17 * smoothstep(-2, -13, y)) * smoothstep(0, -0.3, e);
    out[0] = dente;
    out[1] = Math.max(dente, -(suave + Math.max(te, 0.18) + 0.03), -e);   // margem cervical com espessura mínima (malha limpa)
    out[2] = suave + (e > 0 ? te : tc);
    out[4] = e;
    out[5] = suave + (e > 0 ? te : 0);
    // polpa: só existe dentro do dente (sai na superfície só no forame)
    if (dente > 0.6 || (so !== undefined && so !== 3)) { out[3] = dente; return out; }
    let p = y < -4 ? 9 : camaraCampo(m, y, b);
    if (y < 1.6) {
      const cm = m > -0.5 ? Math.min(canalCampo(CANAIS.MV, m, y, b), canalCampo(CANAIS.ML, m, y, b)) : 9;
      const cd = m < 0.5 ? canalCampo(CANAIS.D, m, y, b) : 9;
      p = smin(p, Math.min(cm, cd), 0.5);
    }
    out[3] = Math.max(p, dente - 0.03);
    return out;
  }
  // Caixa que contém o dente (mm, coordenadas do modelo).
  const CAIXA = { min: [-6.4, -15.0, -6.2], max: [6.4, 8.6, 6.2] };

  // Pontos de referência (coordenadas do modelo, mm), para rótulos e QA.
  function pontos() {
    const P = {};
    const xyz = (m, y, b) => [LADO * m, y, b];
    CUSPIDES.forEach((c) => { P[c.id] = xyz(c.m, c.H, c.b); });
    const o = new Float64Array(4);
    Object.entries(CANAIS).forEach(([id, c]) => {
      const R = RAIZ[c.raiz];
      canalEixo(c, R.apice + 0.15, o);
      P[`forame${id}`] = xyz(o[0], R.apice + 0.15, o[1]);
      P[`entrada${id}`] = xyz(c.entrada[0], -0.1, c.entrada[1]);
    });
    P.apiceM = xyz(RAIZ.M.cm(RAIZ.M.apice), RAIZ.M.apice, 0);
    P.apiceD = xyz(RAIZ.D.cm(RAIZ.D.apice), RAIZ.D.apice, 0);
    P.furca = xyz(0, -3.4 + 0.1 * 4.2, 4.2);
    P.jacMesial = xyz(am(1.0) * 0.98, 1.0, 0);
    P.jacVestibular = xyz(0.5, 0, bv(0));
    P.camara = xyz(0, 1.0, 0);
    P.cornoMV = xyz(CORNOS[0].m, CORNOS[0].H, CORNOS[0].b);
    return P;
  }
  // Eixo de cada canal (para QA e para ajustar o plano do corte longitudinal).
  function eixoCanal(id, passo = 0.25) {
    const c = CANAIS[id]; const R = RAIZ[c.raiz];
    const o = new Float64Array(4); const pts = [];
    for (let y = -0.3; y >= R.apice + 0.1; y -= passo) { canalEixo(c, y, o); pts.push([LADO * o[0], y, o[1], o[2], o[3]]); }
    return pts;
  }
  // Plano do corte longitudinal: mesiodistal, ajustado (mínimos quadrados) para passar pelo eixo
  // dos canais MV e D (um plano MD exato no centro passaria ENTRE MV e ML e não mostraria canal
  // nenhum na raiz mesial). z = A + B·x + C·y.
  function planoLongitudinal() {
    const pts = [...eixoCanal('MV', 0.2).filter((p) => p[1] < -1.2), ...eixoCanal('D', 0.2).filter((p) => p[1] < -1.2)];
    let S = [[0, 0, 0], [0, 0, 0], [0, 0, 0]]; let T = [0, 0, 0];
    pts.forEach(([x, y, z]) => { const r = [1, x, y]; for (let i = 0; i < 3; i++) { T[i] += r[i] * z; for (let j = 0; j < 3; j++) S[i][j] += r[i] * r[j]; } });
    // resolve 3×3 (Cramer)
    const det = (M) => M[0][0] * (M[1][1] * M[2][2] - M[1][2] * M[2][1]) - M[0][1] * (M[1][0] * M[2][2] - M[1][2] * M[2][0]) + M[0][2] * (M[1][0] * M[2][1] - M[1][1] * M[2][0]);
    const D0 = det(S);
    const col = (k) => S.map((row, i) => row.map((v, j) => (j === k ? T[i] : v)));
    const [a, bx, cy] = [det(col(0)) / D0, det(col(1)) / D0, det(col(2)) / D0];
    // plano: z − bx·x − cy·y − a = 0 → normal (−bx, −cy, 1)
    const o = [0, -3, a + cy * -3];
    const pl = N.plano(o, [-bx, -cy, 1], [0, 1, 0]);
    pl.residuo = Math.sqrt(pts.reduce((s, [x, y, z]) => s + (z - (a + bx * x + cy * y)) ** 2, 0) / pts.length);
    return pl;
  }
  const PLANO_TRANSVERSAL_Y = -5.6;   // ~2 mm apical à furca: raiz M com MV e ML, raiz D com D

  function definirLado(lado) { LADO = String(lado) === '46' ? 1 : -1; }

  // =====================================================================================
  // ---------------------------------------------------------------- objeto 3D (THREE)
  // =====================================================================================
  const QUALIDADES = {
    ultra: { passo: 0.08, projetar: true, tampa: 0.025 },
    padrao: { passo: 0.12, projetar: true, tampa: 0.05 },
    rascunho: { passo: 0.18, projetar: false, tampa: 0.08 },
  };
  const CENTRO_Y = -3.2;   // meio do dente (de −15 a 7,85): a origem do grupo fica aqui

  function criar(THREE, opts = {}) {
    definirLado(opts.lado || '36');
    const q = QUALIDADES[opts.qualidade] || QUALIDADES.padrao;
    const passo = opts.passo || q.passo;
    const M = A.materiais;
    const t0 = performance.now();
    const res = N.malhar(campo, NCAMPOS, CAIXA, passo, { campos: [1, 5, 3], projetar: q.projetar, espessura: { campo: 0, prof: 1.6, campos: [1, 5] }, cavidade: { campo: 0, campos: [1, 5], raios: [0.22, 0.7] } });
    const [mEsm, mCorpo, mPolpa] = res.malhas;
    const tMalha = performance.now() - t0;

    // ------------------------------------------------ materiais (biblioteca do acervo, se houver)
    const fazer = (nome, extra) => (M && M[nome] ? M[nome](THREE, extra) : new THREE.MeshStandardMaterial({ color: { esmalte: '#f1efe8', dentina: '#e7d3a6', polpa: '#b8323f' }[nome] || '#ccc', roughness: 0.4 }));
    const dentinaComCemento = (extra = {}) => {
      // corpo = dentina sob o esmalte + cemento na raiz: a cor muda na JAC (atributo por vértice)
      const mat = fazer('dentina', extra);
      mat.userData.cemento = true;
      return mat;
    };
    const materiais = {
      esmalte: fazer('esmalte'),
      dentina: dentinaComCemento(),
      polpa: fazer('polpa'),
    };
    // fantasma (modo raio-x/translúcido): um por parte, para esmaecer cada uma sozinha
    const fantasma = (cor, forca) => (M && M.fantasma ? M.fantasma(THREE, { cor, forca }) : new THREE.MeshBasicMaterial({ color: cor, transparent: true, opacity: 0.15, depthWrite: false }));
    materiais.fantasmaEsmalte = fantasma('#d6e8ff', 0.42);
    materiais.fantasmaDentina = fantasma('#8fb4f0', 0.5);
    materiais.polpaBrilho = M && M.polpaBrilho ? M.polpaBrilho(THREE) : new THREE.MeshBasicMaterial({ color: '#ff5a4a' });

    // atributo "jac" (altura acima da JAC) no corpo: o material pinta cemento abaixo dela
    const comJac = (malha) => {
      const g = N.geometria(THREE, malha);
      const P = malha.posicoes; const e = new Float32Array(P.length / 3);
      for (let i = 0; i < e.length; i++) { const m = LADO * P[3 * i]; e[i] = P[3 * i + 1] - jac(m, P[3 * i + 2]); }
      g.setAttribute('jac', new THREE.BufferAttribute(e, 1));
      return g;
    };
    const geo = {
      esmalte: N.geometria(THREE, mEsm),
      dentina: comJac(mCorpo),
      polpa: N.geometria(THREE, mPolpa),
    };

    // ------------------------------------------------ hierarquia
    const grupo = new THREE.Group(); grupo.name = 'dente-36';
    const pivo = new THREE.Group(); grupo.add(pivo);              // giro (turntable) no eixo do dente
    const modelo = new THREE.Group(); modelo.position.y = -CENTRO_Y; pivo.add(modelo);
    const PECAS = ['esmalte', 'dentina', 'polpa'];
    const malha = (g, mat, nome) => {
      const o = new THREE.Mesh(g, mat); o.name = nome; o.castShadow = true; o.receiveShadow = true;
      return o;
    };
    // dente inteiro: cada peça num suporte (posição do explodido + giro próprio)
    const suportes = {}; const partes = {}; const fantasmas = {};
    PECAS.forEach((p) => {
      const s = new THREE.Group(); s.name = `suporte-${p}`;
      const eixo = new THREE.Group(); eixo.position.y = CENTRO_Y; s.add(eixo);   // gira no eixo do dente
      const corpo = new THREE.Group(); corpo.position.y = -CENTRO_Y; eixo.add(corpo);
      partes[p] = malha(geo[p], materiais[p], p);
      corpo.add(partes[p]);
      if (p !== 'polpa') {
        fantasmas[p] = new THREE.Mesh(geo[p], p === 'esmalte' ? materiais.fantasmaEsmalte : materiais.fantasmaDentina);
        fantasmas[p].visible = false; fantasmas[p].renderOrder = 10; fantasmas[p].userData.semAO = true;
        corpo.add(fantasmas[p]);
      } else {
        fantasmas.polpa = new THREE.Mesh(geo.polpa, materiais.polpaBrilho);
        fantasmas.polpa.visible = false; fantasmas.polpa.renderOrder = 5;
        corpo.add(fantasmas.polpa);
      }
      suportes[p] = { grupo: s, eixo, corpo };
      modelo.add(s);
    });
    // a polpa fica um tiquinho para fora no forame: no dente inteiro ela só aparece ali

    // ------------------------------------------------ âncoras (rótulos)
    const ancoras = {};
    const PT = pontos();
    const pecaDe = (k) => (/^forame|^entrada|camara|corno/.test(k) ? 'polpa' : /^(MV|DV|D|ML|DL)$/.test(k) ? 'esmalte' : 'dentina');
    Object.entries(PT).forEach(([k, p]) => {
      const o = new THREE.Object3D(); o.name = `ancora-${k}`; o.position.set(...p);
      suportes[pecaDe(k)].corpo.add(o);
      ancoras[k] = o;
    });

    // ------------------------------------------------ cortes (metades de verdade + tampa)
    const cortes = {};
    const tampaMat = (dados, pl) => (M && M.tampa ? M.tampa(THREE, { campo: dados, cemento: true }) : new THREE.MeshStandardMaterial({ color: '#e7d3a6', side: THREE.DoubleSide }));
    function cortar(plOrig, nome = 'corte') {
      const pl = plOrig.u ? plOrig : N.plano(plOrig.o, plOrig.n, plOrig.uDica || [0, 1, 0]);
      // retângulo da tampa: a caixa do dente projetada no plano
      let u0 = Infinity; let u1 = -Infinity; let v0 = Infinity; let v1 = -Infinity;
      for (let c = 0; c < 8; c++) {
        const p = [CAIXA[(c & 1) ? 'max' : 'min'][0], CAIXA[(c & 2) ? 'max' : 'min'][1], CAIXA[(c & 4) ? 'max' : 'min'][2]].map((v, i) => v - pl.o[i]);
        const u = p[0] * pl.u[0] + p[1] * pl.u[1] + p[2] * pl.u[2]; const v = p[0] * pl.v[0] + p[1] * pl.v[1] + p[2] * pl.v[2];
        u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v);
      }
      // aperta o retângulo ao contorno do dente no plano (amostra grossa) → textura mais nítida
      const grosso = N.campoDoCorte(campo, NCAMPOS, pl, [u0, u1, v0, v1], 0.25, [0, 0, 0, 0]);
      let a0 = Infinity; let a1 = -Infinity; let b0 = Infinity; let b1 = -Infinity;
      for (let j = 0; j < grosso.altura; j++) for (let i = 0; i < grosso.largura; i++) {
        if (grosso.dados[(j * grosso.largura + i) * 4] < 0.3) {
          const u = u0 + ((u1 - u0) * i) / (grosso.largura - 1); const v = v0 + ((v1 - v0) * j) / (grosso.altura - 1);
          a0 = Math.min(a0, u); a1 = Math.max(a1, u); b0 = Math.min(b0, v); b1 = Math.max(b1, v);
        }
      }
      if (!Number.isFinite(a0)) return null;
      const ret = [a0 - 0.4, a1 + 0.4, b0 - 0.4, b1 + 0.4];
      const amostra = N.campoDoCorte(campo, NCAMPOS, pl, ret, q.tampa, [0, 2, 3, 4]);
      // textura dos campos (meia precisão, filtrável): R dente, G dentina, B polpa, A altura/JAC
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
        const mat = tampaMat(dados, pl);
        const t = new THREE.Mesh(planoGeo, mat); t.name = `tampa-${nome}-${lado}`;
        t.matrixAutoUpdate = false;
        // a tampa de A olha para +n (onde estava B); a de B, para −n (espelhada)
        const mtx = base.clone();
        if (lado === 'b') mtx.multiply(new THREE.Matrix4().makeScale(-1, 1, -1));
        mtx.setPosition(centro.clone().addScaledVector(new THREE.Vector3(...pl.n), lado === 'a' ? 0.002 : -0.002));
        t.matrix.copy(mtx);
        t.receiveShadow = true; t.castShadow = false;
        return t;
      };
      // metades: neg = lado A (fica), pos = lado B (sai). Materiais próprios (esmaecer uma metade só).
      const metade = (lado) => {
        const g = new THREE.Group(); g.name = `${nome}-${lado}`; g.visible = false;
        const corpo = new THREE.Group(); g.add(corpo);
        const pecas = {};
        PECAS.forEach((p) => {
          const src = { esmalte: mEsm, dentina: mCorpo, polpa: mPolpa }[p];
          const div = N.dividir(src, pl);
          const parte = lado === 'a' ? div.neg : div.pos;
          if (!parte.indices.length) return;
          const g2 = p === 'dentina' ? comJac(parte) : N.geometria(THREE, parte);
          const mat = materiais[p].clone();   // material próprio (esmaecer uma metade só)
          mat.onBeforeCompile = materiais[p].onBeforeCompile;
          mat.customProgramCacheKey = materiais[p].customProgramCacheKey;
          mat.userData = { ...materiais[p].userData };
          pecas[p] = malha(g2, mat, `${nome}-${lado}-${p}`);
          corpo.add(pecas[p]);
        });
        const t = tampa(lado);
        corpo.add(t);
        modelo.add(g);
        return { grupo: g, pecas, tampa: t };
      };
      const corte = { nome, plano: pl, a: metade('a'), b: metade('b'), dados };
      cortes[nome] = corte;
      return corte;
    }
    const plL = planoLongitudinal();
    cortar(plL, 'longitudinal');
    cortar(N.plano([0, PLANO_TRANSVERSAL_Y, 0], [0, 1, 0], [0, 0, -1]), 'transversal');
    // âncoras dos cortes (canais no plano do corte longitudinal, canais no transversal)
    const ancoraEm = (corte, nomeA, p) => { const o = new THREE.Object3D(); o.name = `ancora-${nomeA}`; o.position.set(...p); corte.a.grupo.children[0].add(o); ancoras[nomeA] = o; };
    {
      const o = new Float64Array(4);
      const proj = (p) => { const pl = cortes.longitudinal.plano; const d = (p[0] - pl.o[0]) * pl.n[0] + (p[1] - pl.o[1]) * pl.n[1] + (p[2] - pl.o[2]) * pl.n[2]; return p.map((v, i) => v - d * pl.n[i]); };
      canalEixo(CANAIS.MV, -7.5, o); ancoraEm(cortes.longitudinal, 'corteCanalMV', proj([LADO * o[0], -7.5, o[1]]));
      canalEixo(CANAIS.D, -7.0, o); ancoraEm(cortes.longitudinal, 'corteCanalD', proj([LADO * o[0], -7.0, o[1]]));
      ancoraEm(cortes.longitudinal, 'corteCamara', proj([0, 0.9, 0]));
      ancoraEm(cortes.longitudinal, 'corteEsmalte', proj([LADO * 4.3, 6.0, 0]));
      ancoraEm(cortes.longitudinal, 'corteDentina', proj([LADO * 3.4, 2.6, 0]));
      ancoraEm(cortes.longitudinal, 'corteForameMV', proj(PT.forameMV));
      const yT = PLANO_TRANSVERSAL_Y;
      ['MV', 'ML', 'D'].forEach((id) => { canalEixo(CANAIS[id], yT, o); ancoraEm(cortes.transversal, `transCanal${id}`, [LADO * o[0], yT, o[1]]); });
    }

    // ------------------------------------------------ estado, poses e animação
    // estado: explodir 0..1 · corte (nome|null) + abertura 0..1 · raiox 0..1 · giro (rad) e
    // velocidade de giro (rad/s, turntable). pose(nome) agenda tweens (duração fixa: o QA sabe
    // quanto dura); atualizar(dt) avança.
    const estado = { explodir: 0, abertura: 0, raiox: 0, giro: 0, velGiro: 0, corte: null };
    const alvo = { ...estado };
    const POSES = {
      inteiro: { explodir: 0, abertura: 0, raiox: 0, corte: null },
      'corte-longitudinal': { explodir: 0, abertura: 1, raiox: 0, corte: 'longitudinal' },
      'corte-transversal': { explodir: 0, abertura: 1, raiox: 0, corte: 'transversal' },
      explodido: { explodir: 1, abertura: 0, raiox: 0, corte: null },
      raiox: { explodir: 0, abertura: 0, raiox: 1, corte: null },
    };
    const EXPLODIDO = { esmalte: [-15.5, 2.5, 0], dentina: [0, 0, 0], polpa: [15.5, 0, 0] };
    let tweens = [];
    const tw = (chave, para, atraso, dur) => tweens.push({ chave, de: null, para, t: -atraso, dur });
    function pose(p, o = {}) {
      const st = typeof p === 'string' ? POSES[p] : p;
      if (!st) throw new Error(`[acervo] dente-36: pose "${p}" não existe (${Object.keys(POSES).join(', ')})`);
      const dur = o.duracao || 1.6;
      Object.assign(alvo, st);
      tweens = [];
      if (o.instantaneo) {
        Object.assign(estado, { ...st });
        if (st.velGiro !== undefined) estado.velGiro = st.velGiro;
        return 0;
      }
      let t = 0;
      // trocar de corte: fecha o atual antes de abrir o outro
      if (estado.corte && estado.corte !== st.corte && estado.abertura > 0.001) {
        tw('abertura', 0, 0, dur * 0.6); t = dur * 0.6;
        tweens.push({ chave: 'corte', para: st.corte, t: -t, dur: 0, de: null });
        if (st.corte) tw('abertura', st.abertura, t, dur);
        else if (st.abertura) tw('abertura', st.abertura, t, dur);
      } else {
        if (st.corte !== undefined) estado.corte = st.corte || (estado.abertura > 0.001 ? estado.corte : null);
        if (st.corte) estado.corte = st.corte;
        tw('abertura', st.abertura ?? estado.abertura, 0, dur);
      }
      tw('explodir', st.explodir ?? estado.explodir, 0, dur);
      tw('raiox', st.raiox ?? estado.raiox, 0, dur * 0.8);
      if (st.velGiro !== undefined) estado.velGiro = st.velGiro;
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
      if (!tweens.some((w) => w.chave === 'abertura' || w.chave === 'corte') && estado.abertura < 0.001 && alvo.corte === null) estado.corte = null;
      estado.giro += dt * estado.velGiro;
      aplicar();
    }
    function aplicar() {
      const ex = N.ease(estado.explodir);
      const ab = estado.abertura;
      const rx = estado.raiox;
      // giro: o conjunto gira no eixo do dente; explodido, cada peça gira no próprio eixo
      pivo.rotation.y = estado.giro * (1 - ex);
      const cortado = Boolean(estado.corte) && ab > 0.0005;
      PECAS.forEach((p) => {
        const s = suportes[p];
        s.grupo.position.set(...EXPLODIDO[p].map((v) => v * ex));
        s.eixo.rotation.y = estado.giro * ex;
        s.grupo.visible = !cortado;
      });
      // raio-x: o material normal some, o fantasma aparece; a polpa acende
      const normal = 1 - rx;
      [['esmalte', partes.esmalte], ['dentina', partes.dentina]].forEach(([p, o]) => {
        o.visible = normal > 0.02;
        const m = o.material;
        const transp = normal < 0.999;
        if (m.transparent !== transp) { m.transparent = transp; m.needsUpdate = true; }
        m.opacity = normal; m.depthWrite = normal > 0.98;
        fantasmas[p].visible = rx > 0.02;
        if (fantasmas[p].material.uniforms) fantasmas[p].material.uniforms.forca.value = rx;
        else fantasmas[p].material.opacity = 0.15 * rx;
      });
      partes.polpa.visible = rx < 0.98;
      fantasmas.polpa.visible = rx > 0.02;
      if (fantasmas.polpa.material.uniforms) fantasmas.polpa.material.uniforms.forca.value = rx;
      // cortes
      Object.values(cortes).forEach((c) => {
        const ativo = cortado && estado.corte === c.nome;
        c.a.grupo.visible = ativo; c.b.grupo.visible = ativo;
        if (!ativo) return;
        const e = N.ease(ab);
        const n = c.plano.n;
        if (c.nome === 'transversal') {
          // a coroa sobe, inclina para trás e se apaga: ficam as raízes com os canais no corte
          c.b.grupo.position.set(0, 16 * e, -3 * e);
          c.b.grupo.rotation.x = -0.5 * e;
        } else {
          // a metade vestibular desliza para fora (+n) e se afasta; a lingual mostra o corte
          c.b.grupo.position.set(n[0] * 16 * e, n[1] * 16 * e + 1.5 * e, n[2] * 16 * e);
          c.b.grupo.rotation.y = 0.5 * e * (LADO < 0 ? -1 : 1);
        }
        const fadeB = 1 - smoothstep(0.55, 1, ab);
        c.b.grupo.visible = fadeB > 0.02;
        Object.values(c.b.pecas).concat([c.b.tampa]).forEach((o) => {
          const m = o.material; const tr = fadeB < 0.999;
          if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; }
          m.opacity = fadeB; m.depthWrite = !tr;
        });
      });
    }
    aplicar();

    // ------------------------------------------------ limpeza
    function dispose() {
      grupo.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => {
          Object.values(m.uniforms || {}).forEach((u) => u.value && u.value.isTexture && u.value.dispose());
          m.dispose();
        });
      });
      Object.values(cortes).forEach((c) => c.dados.textura.dispose());
    }

    const info = {
      triangulos: [mEsm, mCorpo, mPolpa].reduce((s, m) => s + m.indices.length / 3, 0),
      vertices: [mEsm, mCorpo, mPolpa].reduce((s, m) => s + m.posicoes.length / 3, 0),
      ms: Math.round(performance.now() - t0), msMalha: Math.round(tMalha), passo, avaliacoes: res.avaliacoes,
      residuoPlanoLongitudinal: plL.residuo,
    };
    return {
      grupo, pivo, modelo, partes, fantasmas, suportes, cortes, ancoras, materiais, poses: POSES, estado, alvo,
      pose, atualizar, aplicar, cortar, dispose, info, medidas: MEDIDAS, campo, centroY: CENTRO_Y,
      ocupado: () => Math.max(0, ...tweens.map((w) => w.dur - w.t)),
    };
  }

  A.objetos['dente-36'] = {
    id: 'dente-36',
    nome: 'Primeiro molar inferior esquerdo (36) com canais',
    medidas: MEDIDAS,
    NCAMPOS, CAIXA, CENTRO_Y, PLANO_TRANSVERSAL_Y,
    campo, pontos, eixoCanal, planoLongitudinal, definirLado,
    internos: { CUSPIDES, RAIZ, CANAIS, CAMARA, CORNOS, am, ad, bv, bl, jac, oclusal, canalEixo },
    criar,
  };
})(typeof window !== 'undefined' ? window : globalThis);
