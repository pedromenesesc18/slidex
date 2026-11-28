/* Slidex · acervo 3D · cone-guta — cone de guta-percha (padronizado ISO .02, conicidade maior,
   acessório) e GERADOR comum das peças lisas que entram no canal: cone de guta-percha, cone de
   papel absorvente, espaçador digital e agulha de irrigação (presets; cone-papel, espacador e
   agulha-irrigacao são arquivos finos que chamam gerar(THREE, opts, preset), como a lima-k da
   lima-niti).

   Script clássico (abre do disco, sem rede). Carregue, nesta ordem: acervo/nucleo/nucleo.js →
   acervo/materiais/materiais.js (a guta-percha da biblioteca; sem ela, um material igual) →
   acervo/materiais/instrumentos.js (família: aço, NiTi, plástico, papel, líquido) → este arquivo.

     const cone = SlidexAcervo.objetos['cone-guta'].criar(THREE, { qualidade: 'ultra', tamanho: 25, conicidade: 0.02 });
     scene.add(cone.grupo);
     cone.pose('ponta');                       // inteiro, ponta, topo
     onFrame((t, now, dt) => cone.atualizar(dt));
     // no canal do 36 (coordenadas dos canais = dente.modelo):
     dente.modelo.add(cone.grupo);
     cone.seguir(dente.canais.MV, { profundidade: 0, acima: 9, recuo: 1 });
     cone.pose({ profundidade: 1 }, { duracaoEntrada: 2.5 });

   API comum do acervo: { grupo, partes, poses, pose(), atualizar(dt), materiais, ancoras, medidas,
   info, dispose(), enquadramento(pose) } + seguir(curva, { profundidade, ct, recuo, acima, aquem,
   retoAte }) pelo trilho do núcleo (o mesmo caminho da lima no mesmo canal) + umidade(t) (papel) +
   fluxo (agulha).

   Coordenadas do modelo: mm, eixo da peça = +y, PONTA em y = 0 (a convenção dos instrumentos e do
   trilho), grupo centralizado no meio da peça. Seguindo um canal, a ponta vai de `acima` mm sobre
   a entrada (profundidade 0) até ct − aquem (profundidade 1).

   MEDIDAS (de tabela, com fonte × forma desenhada: ficha.md e `medidas`):
   - cone de guta-percha: ISO 6877:2021 — tamanho = D × 100 (D = diâmetro da projeção da ponta),
     Tabela 1 (D, d3 a 3 mm, d16 a 16 mm; conicidade uniforme .02 nos 16 mm), "conicidade maior"
     (uniforme > .02 nos 16 mm, valor dado pelo fabricante: .04, .06…), comprimento ≥ 28 mm, cor
     pelo tamanho; a forma da ponta é do fabricante (desenhada). Acessório "M": d3 0,40 e d16 1,10
     (ANSI/ADA nº 57, item 3.2.4, citado em fonte secundária: conferir).
   - cone de papel: ISO 7551:2023 — Tabela 1 (mesmos D, d3, d16 e cores), comprimento ≥ 28 mm, cor
     opcional no cone e que pode ficar só no colo; ponta "arredondada, cônica ou romba".
   - espaçador: ISO 3630-3:2015 — Tabela 2 (010–045: d1 ref., d2 a 3 mm e d3 a 16 mm, ±0,02),
     parte de trabalho ≥ 16 mm (tipo 1), ponta aguda (definição de espaçador); cabo e comprimento
     total: do fabricante (desenhados).
   - agulha: ISO 9626 (tubo de agulha: Ø externo mín.–máx., Ø interno mínimo por parede), cor do
     canhão pela ISO 6009 (tabela da família); comprimento, janela lateral, canhão e seringa:
     desenhados. */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  const ID = 'cone-guta';
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const mix = (a, b, t) => a + (b - a) * t;
  const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  // ---------------------------------------------------------------- tabelas de norma
  // Tabela .02 (D, d3 a 3 mm, d16 a 16 mm, mm). É, linha por linha, a Tabela 1 da ISO 6877:2021
  // (pontas padronizadas), a Tabela 1 da ISO 7551:2023 (cones de papel padronizados) e — de 010 a
  // 045, com d1/d2/d3 no lugar de D/d3/d16 — a Tabela 2 da ISO 3630-3:2015 (espaçadores).
  // A COR pelo tamanho é a da ISO 3630-1 (tabela da família: familias.instrumentos.coresIsoLima),
  // que é a mesma coluna "Colour" da ISO 7551 e da ISO 3630-3.
  const TABELA_02 = [
    [8, 0.08, 0.14, 0.40], [10, 0.10, 0.16, 0.42], [15, 0.15, 0.21, 0.47], [20, 0.20, 0.26, 0.52], [25, 0.25, 0.31, 0.57],
    [30, 0.30, 0.36, 0.62], [35, 0.35, 0.41, 0.67], [40, 0.40, 0.46, 0.72], [45, 0.45, 0.51, 0.77], [50, 0.50, 0.56, 0.82],
    [55, 0.55, 0.61, 0.87], [60, 0.60, 0.66, 0.92], [70, 0.70, 0.76, 1.02], [80, 0.80, 0.86, 1.12], [90, 0.90, 0.96, 1.22],
    [100, 1.00, 1.06, 1.32], [110, 1.10, 1.16, 1.42], [120, 1.20, 1.26, 1.52], [130, 1.30, 1.36, 1.62], [140, 1.40, 1.46, 1.72],
  ];
  const NORMAS = {
    iso6877: {
      fonte: 'ISO 6877:2021 (Dentistry — Endodontic obturating materials), 3.3–3.8, 4.2, 4.3 e Tabela 1',
      comprimentoMin: 28, conicidadePadrao: 0.02, tamanhos: TABELA_02.map((l) => l[0]),
      toleranciaD16: '±0,05 mm (008–025) e ±0,07 mm (030–140) em d16, pontas poliméricas; não se aplica a D',
      conicidadeMaior: 'uniforme > .02 nos primeiros 16 mm, com o valor dado pelo fabricante (designação "000 XX", ex.: 025 04)',
      acessorio: 'conicidade de .02 a .09; tamanho da ponta a critério do fabricante; cor pela ponta',
      ponta: 'forma da ponta a critério do fabricante',
      nota: 'há edição 2025 (ISO 6877:2025) que não foi consultada além do sumário',
    },
    iso7551: {
      fonte: 'ISO 7551:2023 (Dentistry — Endodontic absorbent points), 3.1–3.7, 4.2, 4.4, 4.5, 4.6 e Tabela 1',
      comprimentoMin: 28, tamanhos: TABELA_02.map((l) => l[0]),
      tolerancia: '±0,05 mm (008–060) e ±0,07 mm (070–140) em D, d3 e d16',
      cor: 'opcional no cone (pode ficar só no colo); obrigatória na embalagem',
      ponta: 'arredondada, cônica ou romba; colo cônico, cilíndrico ou os dois',
      absorcao: 'no ensaio, sobe ≥ 10 mm acima do nível do líquido (4.7) — critério de ensaio, não animação',
    },
    iso3630_3: {
      fonte: 'ISO 3630-3:2015 (Dentistry — Endodontic instruments — Part 3: Compactors: pluggers and spreaders), 3.3, 6.2 e Tabela 2',
      tamanhos: [10, 15, 20, 25, 30, 35, 40, 45], tolerancia: '±0,02 mm em d2 (3 mm) e d3 (16 mm); d1 referência',
      parteTrabalhoMin: 16, nota: 'edição 2015 retirada em 2021 (substituída pela ISO 3630-3:2021, não consultada)',
    },
    iso9626: {
      fonte: 'ISO 9626:1991/Amd.1:2001, Tabela 2 (tubo de aço inox para agulhas) — conferir na edição vigente (ISO 9626:2016)',
      27: { externo: [0.400, 0.420], internoMin: { normal: 0.184, fina: 0.241 } },
      30: { externo: [0.298, 0.320], internoMin: { normal: 0.133, fina: 0.165 } },
    },
    ada57: {
      fonte: 'ANSI/ADA Especificação nº 57 (1983), item 3.2.4, citada em Research, Society and Development 11(16):e498111638516, 2022 (CC BY 4.0) — fonte secundária: conferir',
      M: { d3: 0.40, d16: 1.10, tolerancia: 0.05 },
    },
  };
  const linha02 = (t) => TABELA_02.find((l) => l[0] === t) || null;

  // ---------------------------------------------------------------- presets
  // (cada número: tabela com fonte acima, ou forma desenhada — ficha.md)
  const PRESETS = {
    'cone-guta': { tipo: 'cone', material: 'guta', tamanho: 25, conicidade: 0.02, comprimento: 28, ponta: 'arredondada', marca: 'topo', marcaComp: 2.2 },
    'cone-papel': { tipo: 'cone', material: 'papel', tamanho: 25, conicidade: 0.02, comprimento: 28, ponta: 'conica', marca: 'topo', marcaComp: 2.0, topo: 'reto' },
    espacador: { tipo: 'espacador', material: 'aco', tamanho: 25, conicidade: 0.02, parteTrabalho: 16, comprimento: 25, ponta: 'aguda', aquem: 1 },
    'agulha-irrigacao': { tipo: 'agulha', calibre: 30, parede: 'normal', ponta: 'lateral', comprimento: 25, seringa: true, janela: 0.6, janelas: 1, aquem: 2.5 },
  };
  // tamanhos nomeados (opção `variante`): o cone casado com a lima 25/.08 do canal PREPARADO (gerador de
  // dente) — decisão do autor de 2026-11-28 ("a lima e o cone devem ser iguais, então pegue uma lima
  // 25.08 e um cone 25.08"). Conicidade .08 uniforme (ISO 6877, "conicidade maior") até o Ø máximo da
  // lima (1,2 mm, o diametroMax da lima-niti; forma desenhada: o d16 nominal seria 1,53 mm): a MESMA
  // forma da lima (conferido em conferir-comum.mjs, "No canal PREPARADO"). Vale para guta e papel.
  const VARIANTES = {
    '25/.08': { tamanho: 25, conicidade: 0.08, diametroMax: 1.2 },
  };
  const QUALIDADES = {
    ultra: { volta: 112, dy: 0.04, ponta: 40 },
    padrao: { volta: 56, dy: 0.08, ponta: 22 },
    rascunho: { volta: 28, dy: 0.2, ponta: 10 },
  };

  function gerar(THREE, opts = {}, preset = 'cone-guta') {
    const F = A.familias && A.familias.instrumentos;
    if (!F) throw new Error(`[acervo] ${preset}: carregue acervo/materiais/instrumentos.js antes.`);
    const G = F.geo; const MI = F.materiais; const N = A.nucleo;
    const P = { ...PRESETS[preset], ...(VARIANTES[opts.variante] || {}), ...opts };
    const q = QUALIDADES[P.qualidade] || QUALIDADES.padrao;
    const t0 = (typeof performance !== 'undefined' ? performance : Date).now();
    const tipo = P.tipo;

    // ------------------------------------------------ diâmetros da peça (cone / espaçador)
    // d(y) = D + conicidade·y (y = mm da ponta). Acessório "M": d3/d16 da ANSI/ADA 57 → D e conicidade.
    let D0; let TAPER; let origemD;
    if (tipo === 'cone' && P.acessorio) {
      const a = NORMAS.ada57[P.acessorio];
      if (!a) throw new Error(`[acervo] ${preset}: acessório "${P.acessorio}" sem medida de tabela (há: ${Object.keys(NORMAS.ada57).filter((k) => k !== 'fonte').join(', ')})`);
      TAPER = (a.d16 - a.d3) / 13; D0 = a.d3 - 3 * TAPER; origemD = NORMAS.ada57.fonte;
    } else {
      D0 = (P.tamanho ?? 25) / 100; TAPER = P.conicidade ?? 0.02;
      origemD = tipo === 'espacador' ? NORMAS.iso3630_3.fonte : P.material === 'papel' ? NORMAS.iso7551.fonte : NORMAS.iso6877.fonte;
    }
    const R0 = D0 / 2;
    const L = P.comprimento;
    // depois dos 16 mm de conicidade uniforme: .02 continua até o topo; conicidade maior vira cilindro
    // (diâmetro de d16) — forma desenhada (opção diametroMax)
    const DMAX = P.diametroMax ?? (TAPER > 0.0201 ? D0 + 16 * TAPER : Infinity);
    const dCorpo = (y) => Math.min(DMAX, D0 + TAPER * Math.max(0, y));
    // ponta: superelipse r = Rj·(1 − (1 − y/lp)^p)^(1/p) até y = lp, onde chega ao raio do corpo
    // (Rj = d(lp)/2) com tangente vertical (p > 1): emenda sem degrau. p = 2: calota elíptica;
    // p ~ 1,1: ogiva aguda. arredondada: lp = R0; cônica (papel): lp = 3,5·R0; aguda (espaçador):
    // ≥ 0,45 mm. Forma desenhada (a norma deixa a ponta ao fabricante).
    const PONTA = { arredondada: { lp: 1.0 * R0, p: 2 }, conica: { lp: 3.5 * R0, p: 1.6 }, aguda: { lp: Math.max(0.45, 2.4 * R0), p: 1.12 } }[P.ponta] || { lp: R0, p: 2 };
    const KC = 0;
    const RJ = dCorpo(PONTA.lp) / 2;
    function raioPeca(y) {
      if (y <= 0) return 0;
      if (y >= PONTA.lp) return dCorpo(y) / 2;
      return RJ * Math.pow(Math.max(0, 1 - Math.pow(1 - y / PONTA.lp, PONTA.p)), 1 / PONTA.p);
    }

    // ------------------------------------------------ materiais (um por parte)
    const corIso = (F.coresIsoLima && F.coresIsoLima[P.tamanho]) || '#d22b2b';
    const BIB = A.materiais || {};
    // guta-percha da biblioteca, com a cor puxada para o salmão das fotos de cones (referencias.md;
    // opção corGuta) — a cor varia por fabricante: forma desenhada
    const guta = () => { const m = BIB.gutaPercha ? BIB.gutaPercha(THREE) : new THREE.MeshPhysicalMaterial({ roughness: 0.5, clearcoat: 0.15, sheen: 0.4, sheenColor: new THREE.Color('#ffb48a') }); m.color.set(P.corGuta || (F.corGutaReferencia || '#e2683a')); return m; };
    const materiais = {};
    let umidadeU = null;
    if (tipo === 'cone') {
      if (P.material === 'papel') {
        materiais.corpo = MI.papelAbsorvente(THREE, { corUmida: P.corUmida });
        umidadeU = materiais.corpo.userData.umidade;
        materiais.marca = MI.papelAbsorvente(THREE, { cor: corIso, umidade: umidadeU });
      } else {
        materiais.corpo = guta();
        materiais.marca = MI.plastico(THREE, { cor: corIso, roughness: 0.42, clearcoat: 0.1 });
      }
    } else if (tipo === 'espacador') {
      materiais.corpo = P.material === 'niti' ? MI.niti(THREE, { variante: P.cor || 'natural' }) : MI.acoInox(THREE, { brilho: 'polido', roughness: 0.12 });
      materiais.cabo = MI.plastico(THREE, { cor: corIso, roughness: 0.4 });
    } else {
      materiais.canula = MI.acoInox(THREE, { brilho: 'polido', roughness: 0.1 });
      materiais.lumen = MI.acoInox(THREE, { color: '#8e939a', roughness: 0.45, side: THREE.DoubleSide });
      materiais.borda = MI.acoInox(THREE, { brilho: 'polido', roughness: 0.14, side: THREE.DoubleSide });   // boca e paredes da janela (aresta viva)
      materiais.canhao = MI.plasticoTranslucido(THREE, { cor: (F.coresIsoAgulha && F.coresIsoAgulha[P.calibre]) || '#f0c419', transmission: 0.35, roughness: 0.32 });
      materiais.jato = MI.liquidoIrrigante(THREE, { intensidade: 1.1 });
      if (P.seringa) {
        materiais.cilindro = MI.plasticoTranslucido(THREE, { cor: '#eef3f6', transmission: 0.92, roughness: 0.08, thickness: 0.8, attenuationDistance: 40, depthWrite: false });
        materiais.liquido = MI.liquidoIrrigante(THREE, { intensidade: 0.16, listras: 0 });
        materiais.embolo = MI.plastico(THREE, { cor: '#f3f3ef', roughness: 0.35 });
        materiais.borracha = MI.borrachaEmbolo(THREE, { cor: '#2f3238' });
      }
    }

    // ------------------------------------------------ hierarquia
    const grupo = new THREE.Group(); grupo.name = preset;
    const pivo = new THREE.Group(); grupo.add(pivo);
    const modelo = new THREE.Group(); modelo.name = `${preset}-modelo`; pivo.add(modelo);
    const partes = {};
    const malha = (g, mat, nome, pai = modelo) => { const o = new THREE.Mesh(g, mat); o.name = nome; o.castShadow = true; o.receiveShadow = true; pai.add(o); partes[nome] = o; return o; };
    // perfil denso de uma função r(y): pontos {r, y} (mais densos na ponta)
    const amostrarPerfil = (rf, y0, y1, dy, nPonta = 0, lp = 0) => {
      const ys = [];
      if (nPonta) for (let k = 1; k <= nPonta; k++) ys.push(y0 + lp * Math.pow(k / nPonta, 1.7));
      for (let y = Math.max(y0, ys.length ? ys[ys.length - 1] : y0) + dy; y < y1; y += dy) ys.push(y);
      ys.push(y1);
      return ys.map((y) => ({ r: rf(y), y, duro: false }));
    };
    // atributo aReta = posição da peça reta (o shader do papel e o do líquido leem por ela)
    const marcarReta = (g) => { g.setAttribute('aReta', new THREE.BufferAttribute(g.attributes.position.array.slice(), 3)); return g; };

    let CENTRO_Y = L / 2; let TOPO = L;
    const RIGIDAS = [];    // partes que ficam retas (cabo, canhão, seringa): referencial da entrada
    const DEFORMAVEIS = [];
    let rEnvelope = raioPeca;   // raio do envelope por altura (conferência)
    let yFimDeformavel = L;
    const medidasExtra = {};

    if (tipo === 'cone') {
      // ---------------------------------------------- cone (guta-percha ou papel)
      const rTopo = raioPeca(L);
      // topo arredondado na guta; quase reto no papel (corte do rolo) — referências em referencias.md
      const eTopo = P.topo === 'reto' ? Math.min(0.05, rTopo * 0.15) : Math.min(0.22, rTopo * 0.7);
      const perfil = [{ r: 0, y: 0, duro: false }, ...amostrarPerfil(raioPeca, 0, L - eTopo, q.dy * (P.material === 'papel' ? 1 : 1.5), q.ponta, PONTA.lp + KC)];
      for (let k = 1; k <= 10; k++) { const a = (k / 10) * (Math.PI / 2); perfil.push({ r: k === 10 ? 0 : rTopo * Math.cos(a), y: L - eTopo + eTopo * Math.sin(a), duro: false }); }
      const g = marcarReta(G.revolucao(THREE, perfil, { n: q.volta }));
      malha(g, materiais.corpo, 'corpo'); DEFORMAVEIS.push('corpo');
      // faixa de cor ISO no topo (tinta na guta; papel tingido no colo do cone de papel)
      if (P.marca && P.marca !== 'nenhuma') {
        const y0 = L - P.marcaComp; const esp = P.material === 'papel' ? 0.004 : 0.006;
        const pm = [{ r: raioPeca(y0) + 0.0005, y: y0, duro: true }, ...amostrarPerfil((y) => raioPeca(y) + esp, y0, L - eTopo, q.dy * 2)];
        for (let k = 1; k <= 10; k++) { const a = (k / 10) * (Math.PI / 2); pm.push({ r: k === 10 ? 0 : (rTopo + esp) * Math.cos(a), y: L - eTopo + (eTopo + esp) * Math.sin(a), duro: false }); }
        malha(marcarReta(G.revolucao(THREE, pm, { n: q.volta })), materiais.marca, 'marca'); DEFORMAVEIS.push('marca');
      }
      TOPO = L;
    } else if (tipo === 'espacador') {
      // ---------------------------------------------- espaçador digital: ponta aguda, parte de trabalho
      // (.02 da ISO 3630-3 nos 16 mm), colo cônico até o cabo, cabo plástico na cor ISO
      const Lw = Math.max(16, P.parteTrabalho);
      const rColo = (y) => (y <= Lw ? raioPeca(y) : mix(raioPeca(Lw), Math.max(raioPeca(Lw), 0.36), smoothstep(Lw, L, y)));
      const perfil = [{ r: 0, y: 0, duro: false }, ...amostrarPerfil(rColo, 0, L + 0.6, q.dy * 1.5, q.ponta, PONTA.lp + KC), { r: 0, y: L + 0.6, duro: false }];
      malha(marcarReta(G.revolucao(THREE, perfil, { n: q.volta })), materiais.corpo, 'corpo'); DEFORMAVEIS.push('corpo');
      rEnvelope = rColo; yFimDeformavel = L + 0.6;
      const rh = rColo(L);
      const HC = 9;   // proporção cabo × haste das fotos (referencias.md): forma desenhada
      // cabo em barril com as duas pontas arredondadas e um colar curto onde a haste entra (fotos de
      // espaçadores digitais: referencias.md); medidas do cabo: forma desenhada
      const perfilCabo = G.arredondar([[rh * 0.98, L - 0.05], [0.62, L + 0.02, 0.05], [0.66, L + 0.5, 0.12], [1.5, L + 0.85, 0.45], [2.05, L + 2.0, 0.8], [2.08, L + 7.5, 0.8], [1.55, L + 8.8, 0.6], [0, L + HC]], 8);
      // sulcos em ANEL na empunhadura (as fotos de espaçadores digitais mostram anéis, não estrias
      // longitudinais como as da lima: referencias.md) — passo e profundidade: forma desenhada
      const faixa = (y) => smoothstep(L + 2.4, L + 2.8, y) * (1 - smoothstep(L + 7.3, L + 7.8, y));
      const anel = (y) => Math.pow(Math.max(0, Math.cos(((y - (L + 2.6)) / 1.0) * Math.PI * 2)), 6);
      malha(G.revolucao(THREE, perfilCabo, { n: q.volta, densificar: 0.05, mod: (th, y, r) => r - 0.16 * faixa(y) * anel(y) }), materiais.cabo, 'cabo');
      RIGIDAS.push('cabo');
      TOPO = L + HC; CENTRO_Y = TOPO / 2;
      medidasExtra.parteTrabalho = Lw; medidasExtra.cabo = HC;
    } else {
      // ---------------------------------------------- agulha de irrigação: cânula (tubo pela ISO 9626)
      const T9626 = NORMAS.iso9626[P.calibre];
      if (!T9626) throw new Error(`[acervo] ${preset}: calibre ${P.calibre} fora da tabela (27, 30)`);
      const rE = (T9626.externo[0] + T9626.externo[1]) / 4;                  // meio da faixa da norma
      const rI = (T9626.internoMin[P.parede === 'fina' ? 'fina' : 'normal'] + 0.015) / 2;   // ≥ mínimo da norma (+0,015: desenhado)
      const Lc = L;                                                            // comprimento exposto (desenhado)
      const yTopoCanula = Lc + 3;                                              // entra 3 mm no canhão (escondido)
      const lateral = P.ponta === 'lateral';
      const nV = q.volta;
      // janela lateral: fenda de pontas redondas (estádio), centrada em +x (e em −x com janelas: 2, "costas
      // com costas"), logo acima da calota; comprimento P.janela, largura = Ø do lúmen (forma desenhada
      // a partir das referências: ver referencias.md)
      const yw0 = lateral ? 1.15 * rE : 0; const yw1 = lateral ? yw0 + P.janela : 0;
      const hJ = rI;                       // meia-largura da fenda (mm de arco)
      const wA = lateral ? hJ / rE : 0;    // meia-largura angular
      const centrosJ = lateral ? (P.janelas === 2 ? [Math.PI / 2, (3 * Math.PI) / 2] : [Math.PI / 2]) : [];
      // anéis em y: finos na janela (a borda redonda da fenda precisa deles)
      const ys = []; {
        let y = lateral ? rE : 0; const fim = yTopoCanula; const fino = P.qualidade === 'ultra' ? 0.008 : 0.016;
        while (y < fim - 1e-9) { ys.push(y); const naFaixa = lateral && y > yw0 - 0.05 && y < yw1 + 0.05; y += naFaixa ? fino : y < 2 ? q.dy * 0.75 : q.dy * 3; }
        ys.push(fim); ys.sort((a, b) => a - b);
      }
      const ths = []; for (let j = 0; j <= nV; j++) ths.push((j / nV) * 2 * Math.PI);
      const ymJ = (yw0 + yw1) / 2; const meioJ = Math.max(0, (yw1 - yw0) / 2 - hJ);
      const naJanela = (th, y) => {
        if (!lateral) return false;
        const dy = Math.max(0, Math.abs(y - ymJ) - meioJ);
        return centrosJ.some((c) => { const u = rE * Math.atan2(Math.sin(th - c), Math.cos(th - c)); return u * u + dy * dy < hJ * hJ; });
      };
      // superfície em grade (anéis × volta): pular(i, j) tira o quadrilátero (i..i+1, j..j+1)
      function grade(aneis, pular, dentro) {
        const nI = aneis.length; const pos = new Float32Array(nI * (nV + 1) * 3); const uv = new Float32Array(nI * (nV + 1) * 2);
        aneis.forEach((an, i) => { for (let j = 0; j <= nV; j++) { const k = i * (nV + 1) + j; const th = ths[j]; pos[3 * k] = an.r * Math.sin(th); pos[3 * k + 1] = an.y; pos[3 * k + 2] = an.r * Math.cos(th); uv[2 * k] = j / nV; uv[2 * k + 1] = an.y; } });
        const idx = [];
        for (let i = 0; i < nI - 1; i++) for (let j = 0; j < nV; j++) {
          if (pular && pular(i, j)) continue;
          const a = i * (nV + 1) + j; const b = a + 1; const c = a + nV + 1; const d = c + 1;
          idx.push(a, c, b, b, c, d);
        }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
        // face para fora do eixo (externa) ou para o eixo (lúmen)
        G.orientarParaFora(g);
        if (dentro) { const I = g.index.array; for (let t = 0; t < I.length; t += 3) { const x = I[t + 1]; I[t + 1] = I[t + 2]; I[t + 2] = x; } }
        g.computeVertexNormals();
        const Nn = g.attributes.normal.array;
        for (let i = 0; i < nI; i++) { const a = i * (nV + 1); const b = a + nV; for (let c = 0; c < 3; c++) { const m = (Nn[3 * a + c] + Nn[3 * b + c]) / 2; Nn[3 * a + c] = m; Nn[3 * b + c] = m; } }
        // normais radiais puras no tubo (sem a média com os quadriláteros vizinhos da janela)
        aneis.forEach((an, i) => { if (an.radial === undefined) return; for (let j = 0; j <= nV; j++) { const k = i * (nV + 1) + j; const s = an.radial; Nn[3 * k] = s * Math.sin(ths[j]); Nn[3 * k + 1] = 0; Nn[3 * k + 2] = s * Math.cos(ths[j]); } });
        g.computeBoundingSphere();
        return marcarReta(g);
      }
      const jMeio = (j) => (ths[j] + ths[j + 1]) / 2;
      const iMeio = (aneis, i) => (aneis[i].y + aneis[i + 1].y) / 2;
      // externa: calota (ponta fechada) + tubo
      const ext = [];
      if (lateral) for (let k = 0; k <= 12; k++) { const ph = (k / 12) * (Math.PI / 2); ext.push({ r: rE * Math.sin(ph), y: rE * (1 - Math.cos(ph)) }); }
      ys.forEach((y) => { if (!lateral || y > rE + 1e-9) ext.push({ r: rE, y, radial: 1 }); });
      malha(grade(ext, (i, j) => naJanela(jMeio(j), iMeio(ext, i)), false), materiais.canula, 'canula');
      // interna (lúmen): do fundo cego (lateral) ou da boca (aberta) até o topo
      const yi0 = lateral ? yw0 - 0.06 : 0;
      const int = ys.filter((y) => y >= yi0 - 1e-9).map((y) => ({ r: rI, y, radial: -1 }));
      if (lateral && int[0].y > yi0 + 1e-6) int.unshift({ r: rI, y: yi0, radial: -1 });
      malha(grade(int, (i, j) => naJanela(jMeio(j), iMeio(int, i)), true), materiais.lumen, 'lumen');
      // fundo cego do lúmen (lateral) ou boca anelar (aberta)
      {
        const pos = []; const idx = [];
        if (lateral) {
          pos.push(0, yi0, 0); for (let j = 0; j <= nV; j++) pos.push(rI * Math.sin(ths[j]), yi0, rI * Math.cos(ths[j]));
          for (let j = 0; j < nV; j++) idx.push(0, j + 1, j + 2);
        } else {
          for (let j = 0; j <= nV; j++) pos.push(rE * Math.sin(ths[j]), 0, rE * Math.cos(ths[j]), rI * Math.sin(ths[j]), 0, rI * Math.cos(ths[j]));
          for (let j = 0; j < nV; j++) { const a = 2 * j; idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); }
        }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
        const Nn = g.attributes.normal.array; for (let k = 0; k < Nn.length; k += 3) { Nn[k] = 0; Nn[k + 1] = lateral ? 1 : -1; Nn[k + 2] = 0; }
        if (!lateral) { const I = g.index.array; let s = 0; const Pp = g.attributes.position.array; for (let t = 0; t < I.length; t += 3) { const a = I[t]; const b = I[t + 1]; const c = I[t + 2]; const ux = Pp[3 * b] - Pp[3 * a]; const uz = Pp[3 * b + 2] - Pp[3 * a + 2]; const vx = Pp[3 * c] - Pp[3 * a]; const vz = Pp[3 * c + 2] - Pp[3 * a + 2]; s += uz * vx - ux * vz; } if (s > 0) for (let t = 0; t < I.length; t += 3) { const x = I[t + 1]; I[t + 1] = I[t + 2]; I[t + 2] = x; } }
        g.computeBoundingSphere();
        malha(marcarReta(g), lateral ? materiais.lumen : materiais.borda, 'boca');
      }
      // paredes da janela (aresta viva: vértices próprios): em cada lado de um quadrilátero da fenda que
      // dá para um quadrilátero cheio, uma parede do tubo externo ao lúmen (normal para dentro da fenda)
      if (lateral) {
        const pos = []; const nor = [];
        const quad = (p0, p1, p2, p3, n) => { [p0, p1, p2, p0, p2, p3].forEach((p) => { pos.push(...p); nor.push(...n); }); };
        const pE = (th, y) => [rE * Math.sin(th), y, rE * Math.cos(th)]; const pI = (th, y) => [rI * Math.sin(th), y, rI * Math.cos(th)];
        const buraco = (i, j) => i >= 0 && i < ys.length - 1 && naJanela((ths[(j + nV) % nV] + ths[(j + nV) % nV + 1]) / 2, (ys[i] + ys[i + 1]) / 2);
        for (let i = 0; i < ys.length - 1; i++) for (let j = 0; j < nV; j++) {
          if (!buraco(i, j)) continue;
          const y0 = ys[i]; const y1 = ys[i + 1]; const t0 = ths[j]; const t1 = ths[j + 1];
          if (!buraco(i, j + 1)) quad(pE(t1, y0), pI(t1, y0), pI(t1, y1), pE(t1, y1), [-Math.cos(t1), 0, Math.sin(t1)]);
          if (!buraco(i, j - 1)) quad(pE(t0, y1), pI(t0, y1), pI(t0, y0), pE(t0, y0), [Math.cos(t0), 0, -Math.sin(t0)]);
          if (!buraco(i + 1, j)) quad(pE(t0, y1), pI(t0, y1), pI(t1, y1), pE(t1, y1), [0, -1, 0]);
          if (!buraco(i - 1, j)) quad(pE(t1, y0), pI(t1, y0), pI(t0, y0), pE(t0, y0), [0, 1, 0]);
        }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
        g.computeBoundingSphere();
        malha(marcarReta(g), materiais.borda, 'janela');
      }
      DEFORMAVEIS.push('canula', 'lumen', 'boca', ...(lateral ? ['janela'] : []));
      rEnvelope = (y) => (lateral && y < rE ? Math.sqrt(Math.max(0, rE * rE - (rE - y) ** 2)) : rE);
      yFimDeformavel = yTopoCanula;
      // jato de irrigante (fluxo): da janela, para o lado (+x) e caindo; da boca aberta, para a frente (−y)
      {
        const pts = []; const nJ = 40; const comp = P.jato ?? 6;
        for (let k = 0; k <= nJ; k++) {
          const u = k / nJ;
          if (lateral) pts.push([rE * 0.6 + comp * u, (yw0 + yw1) / 2 - 0.9 * comp * u * u, 0]);
          else pts.push([0, -comp * u + 0.02, 0]);
        }
        const larg = lateral ? (yw1 - yw0) * 0.42 : rI * 0.95;
        const g = G.tubo(THREE, pts, (u) => larg * (0.55 + 0.45 * Math.sqrt(u)) * (1 - smoothstep(0.85, 1, u) * 0.7), { n: 20 });
        // aReta: y = comprimento ao longo do jato (as listras do shader correm por ele)
        const Pp = g.attributes.position.array; const ar = new Float32Array(Pp.length);
        for (let v = 0; v < Pp.length / 3; v++) { const u = Math.floor(v / 21) / nJ; ar[3 * v] = 0.001; ar[3 * v + 1] = -u * comp; ar[3 * v + 2] = 0; }
        g.setAttribute('aReta', new THREE.BufferAttribute(ar, 3));
        const j = new THREE.Mesh(g, materiais.jato); j.name = 'jato'; j.renderOrder = 9; j.userData.semAO = true; j.visible = false; modelo.add(j); partes.jato = j;
      }
      // canhão Luer (plástico na cor ISO 6009; forma desenhada): bico cônico, corpo com 4 aletas,
      // flange de rosca na boca, boca oca
      const H = 10.5;
      const yH = Lc;
      const perfilC = G.arredondar([[rE + 0.02, yH - 1.4], [0.55, yH - 1.1, 0.15], [1.35, yH + 1.6, 0.4], [1.75, yH + 2.4, 0.3], [1.95, yH + 8.6, 0.25], [2.55, yH + 8.9, 0.15], [2.55, yH + 9.9, 0.15], [2.05, yH + H, 0.12], [1.62, yH + H, 0.1], [1.45, yH + 6.0, 0.4], [0.5, yH + 4.2, 0.3], [0, yH + 4.0]], 6);
      const aleta = (th, y) => smoothstep(yH + 2.6, yH + 3.4, y) * (1 - smoothstep(yH + 8.0, yH + 8.5, y)) * Math.pow(Math.max(0, Math.cos(2 * th)), 24);
      const orelha = (th, y) => (y > yH + 8.85 && y < yH + 9.95 ? 0.75 * Math.pow(Math.abs(Math.cos(th)), 6) : 0);
      malha(G.revolucao(THREE, perfilC, { n: q.volta * 2, densificar: 0.12, mod: (th, y, r) => (r > 1.6 ? r + 0.32 * aleta(th, y) + orelha(th, y) : r) }), materiais.canhao, 'canhao');
      RIGIDAS.push('canhao');
      TOPO = yH + H;
      medidasExtra.canula = { rExt: rE, rInt: rI, comprimentoExposto: Lc, janela: lateral ? { de: yw0, ate: yw1, largura: Number((2 * hJ).toFixed(3)), janelas: centrosJ.length } : null };
      // seringa (desenhada): bico Luer dentro do canhão, cilindro transparente com o líquido, êmbolo
      if (P.seringa) {
        const yS = yH + 5.0;                  // bico da seringa encaixado no canhão
        const yC = yH + H + 0.4;              // ombro do cilindro
        const LC = 38; const RCe = 6.3; const RCi = 5.65;
        const sg = new THREE.Group(); sg.name = 'seringa'; modelo.add(sg);
        partes.seringa = sg;
        const pc = G.arredondar([[0.45, yS], [0.85, yS, 0.1], [1.25, yC - 0.3, 0.1], [2.2, yC, 0.4], [RCe, yC + 0.6, 0.8], [RCe, yC + LC, 0.2], [RCe + 0.01, yC + LC + 0.01]], 6)
          .concat(G.arredondar([[RCi, yC + LC + 0.01], [RCi, yC + 1.1, 0.6], [1.1, yC + 0.75, 0.3], [0.45, yC + 0.4]], 6));
        const cil = new THREE.Mesh(G.revolucao(THREE, pc, { n: q.volta * 2, densificar: 0.3 }), materiais.cilindro); cil.name = 'cilindro'; cil.renderOrder = 7; cil.userData.semAO = true; sg.add(cil); partes.cilindro = cil;
        // aletas de dedo (placa elíptica) no fim do cilindro
        const pf = G.arredondar([[RCe - 0.1, yC + LC - 1.6], [RCe + 0.3, yC + LC - 1.6, 0.3], [RCe + 0.3, yC + LC, 0.3], [RCe - 0.1, yC + LC]], 4);
        const fl = new THREE.Mesh(G.revolucao(THREE, pf, { n: q.volta * 2, mod: (th, y, r) => (r > RCe ? r + 5.5 * Math.pow(Math.abs(Math.sin(th)), 3) : r) }), materiais.cilindro); fl.name = 'aletas'; fl.renderOrder = 7; sg.add(fl); partes.aletas = fl;
        // êmbolo: borracha (dois lábios) + haste em cruz + disco de polegar
        const yB = yC + 9;   // frente da borracha (estado.embolo desloca)
        const emb = new THREE.Group(); emb.name = 'embolo'; sg.add(emb); partes.embolo = emb;
        const pb = G.arredondar([[0, yB], [RCi * 0.55, yB, 0.5], [RCi + 0.02, yB + 0.9, 0.3], [RCi - 0.25, yB + 1.6, 0.2], [RCi + 0.02, yB + 2.4, 0.3], [RCi - 0.3, yB + 3.4, 0.2], [0, yB + 3.4]], 5);
        const bor = new THREE.Mesh(G.revolucao(THREE, pb, { n: q.volta * 2 }), materiais.borracha); bor.name = 'borracha'; emb.add(bor); partes.borracha = bor;
        const ph = G.arredondar([[0, yB + 3.4], [4.6, yB + 3.4, 0.2], [4.6, yC + LC + 9, 0.2], [0, yC + LC + 9]], 3);
        const has = new THREE.Mesh(G.revolucao(THREE, ph, { n: 128, mod: (th, y, r) => (r < 1e-6 || y < yB + 3.6 || y > yC + LC + 8.8 ? r : Math.max(0.55, 4.6 * Math.pow(Math.abs(Math.cos(2 * th)), 40))) }), materiais.embolo); has.name = 'haste'; emb.add(has); partes.haste = has;
        const pd = G.arredondar([[0, yC + LC + 9], [6.0, yC + LC + 9, 0.4], [6.0, yC + LC + 10.2, 0.4], [0, yC + LC + 10.2]], 5);
        const dis = new THREE.Mesh(G.revolucao(THREE, pd, { n: q.volta * 2 }), materiais.embolo); dis.name = 'polegar'; emb.add(dis); partes.polegar = dis;
        // líquido: do bico à borracha (escala acompanha o êmbolo)
        const pl = [{ r: 0, y: 0, duro: false }, { r: RCi - 0.04, y: 0, duro: true }, { r: RCi - 0.04, y: 1, duro: true }, { r: 0, y: 1, duro: false }];
        const liq = new THREE.Mesh(marcarReta(G.revolucao(THREE, pl, { n: q.volta })), materiais.liquido); liq.name = 'liquido'; liq.renderOrder = 8; liq.userData.semAO = true; sg.add(liq); partes.liquido = liq;
        liq.userData.base = yC + 1.15; liq.userData.yB = yB;
        RIGIDAS.push('seringa');
        TOPO = yC + LC + 10.2;
        medidasExtra.seringa = 'desenhada (cilindro Ø 12,6 × 38 mm, sem graduação)';
      }
      CENTRO_Y = TOPO / 2;
    }
    modelo.position.y = -CENTRO_Y;

    // ------------------------------------------------ âncoras
    const ancoras = {};
    const ancora = (nome, p) => { const o = new THREE.Object3D(); o.name = `ancora-${nome}`; o.position.set(...p); modelo.add(o); ancoras[nome] = o; return o; };
    ancora('ponta', [0, 0, 0]);
    if (tipo !== 'agulha') { ancora('d3', [rEnvelope(3), 3, 0]); ancora('d16', [rEnvelope(16), 16, 0]); }
    if (tipo === 'cone') ancora('topo', [raioPeca(L - 1), L - 1, 0]);
    if (tipo === 'espacador') ancora('cabo', [2.1, P.comprimento + 4.5, 0]);
    if (tipo === 'agulha') { ancora('janela', P.ponta === 'lateral' ? [medidasExtra.canula.rExt, (medidasExtra.canula.janela.de + medidasExtra.canula.janela.ate) / 2, 0] : [0, 0, 0]); ancora('canhao', [2, P.comprimento + 5, 0]); }
    const ANCORAS_RETAS = {}; Object.entries(ancoras).forEach(([k, a]) => { ANCORAS_RETAS[k] = a.position.toArray(); });

    // bases para a deformação (a forma reta fica em geometry.userData.reta: o encaixe mede por ela)
    const base0 = {};
    DEFORMAVEIS.concat(partes.jato ? ['jato'] : []).forEach((k) => { const g = partes[k].geometry; base0[k] = { P: g.attributes.position.array.slice(), N: g.attributes.normal.array.slice() }; g.userData.reta = base0[k].P; });

    // ------------------------------------------------ estado, poses e animação
    const estado = { giro: 0, velGiro: 0, profundidade: 0, rot: 0, umidade: 0, fluxo: 0, embolo: 0, inclinar: 0 };
    const POSES = { inteiro: { velGiro: 0.3, inclinar: 0 }, ponta: { velGiro: 0, inclinar: 0 } };
    if (tipo === 'cone') POSES.topo = { velGiro: 0, inclinar: 0 };
    if (tipo === 'cone' && P.material === 'papel') POSES.umido = { velGiro: 0, umidade: 1 };
    // agulha: a janela lateral (+x) virada para a câmera do ver.html na ponta; o jato de lado na irrigação
    if (tipo === 'agulha') { POSES.ponta.rot = P.ponta === 'lateral' ? -1.75 : 0; POSES.inteiro.rot = 0; POSES.irrigando = { velGiro: 0, fluxo: 1, embolo: 1, rot: -0.2 }; }
    const anim = F.anim.animador(estado);
    let seg = null;
    let alcanceUmidade = null;
    function pose(p, o = {}) {
      const st = typeof p === 'string' ? POSES[p] : p;
      if (!st) throw new Error(`[acervo] ${preset}: pose "${p}" não existe (${Object.keys(POSES).join(', ')})`);
      anim.limpar();
      if (st.velGiro !== undefined) estado.velGiro = st.velGiro;
      const chaves = ['profundidade', 'umidade', 'fluxo', 'embolo', 'inclinar', 'rot'].filter((k) => st[k] !== undefined);
      if (typeof p === 'string') ['umidade', 'fluxo', 'embolo'].forEach((k) => { if (st[k] === undefined && !chaves.includes(k)) { chaves.push(k); st[k] = 0; } });
      if (o.instantaneo) { chaves.forEach((k) => { estado[k] = st[k]; }); if (!estado.velGiro) estado.giro = 0; aplicar(); return 0; }
      const dur = o.duracao || 1.4;
      let fim = 0;
      chaves.forEach((k) => {
        const d = k === 'profundidade' ? (o.duracaoEntrada || dur * 1.6) : k === 'umidade' ? (o.duracaoUmidade || dur * 1.8) : dur;
        anim.para(k, st[k], 0, d, k === 'profundidade' ? (x) => 0.25 * F.anim.ease(x) + 0.75 * x : k === 'umidade' ? (x) => 1 - Math.pow(1 - x, 2.2) : F.anim.ease);
        fim = Math.max(fim, d);
      });
      if (!estado.velGiro && !seg) { anim.para('giro', Math.round(estado.giro / (2 * Math.PI)) * 2 * Math.PI, 0, dur); fim = Math.max(fim, dur); }
      return fim;
    }
    // umidade(t, { ate }) — a frente úmida sobe da ponta até `ate` mm (padrão: o trecho dentro do canal
    // quando segue um, senão 60 % do cone — forma desenhada)
    function umidade(t, o = {}) {
      if (o.ate !== undefined) alcanceUmidade = o.ate;
      if (o.instantaneo || o.duracao === undefined) { estado.umidade = clamp(t, 0, 1); aplicar(); return 0; }
      anim.para('umidade', clamp(t, 0, 1), 0, o.duracao, (x) => 1 - Math.pow(1 - x, 2.2));
      return o.duracao;
    }
    let tempo = 0;
    function atualizar(dt) {
      anim.passo(dt);
      tempo += dt;
      if (!seg) estado.giro += dt * estado.velGiro;
      aplicar();
    }
    const _mR = new THREE.Matrix4(); const _mY = new THREE.Matrix4();
    let chaveDef = '';
    function aplicar() {
      // umidade (papel)
      if (umidadeU) {
        const ate = alcanceUmidade ?? (seg ? Math.max(0.5, seg.tr.sPonta(estado.profundidade, seg.ct, seg.acima)) : 0.6 * L);
        umidadeU.uUmFrente.value = estado.umidade > 1e-4 ? estado.umidade * ate : -1;
      }
      // fluxo (agulha): jato e êmbolo
      if (partes.jato) {
        partes.jato.visible = estado.fluxo > 0.01 && !seg;
        materiais.jato.uniforms.forca.value = estado.fluxo; materiais.jato.uniforms.tempo.value = tempo;
        partes.jato.scale.setScalar(1);
      }
      if (partes.embolo) {
        const desl = -6 * estado.embolo;   // o êmbolo avança 6 mm na pose "irrigando" (desenhado)
        partes.embolo.position.y = desl;
        const li = partes.liquido; const y0 = li.userData.base; const y1 = li.userData.yB + desl;
        li.position.y = y0; li.scale.set(1, Math.max(0.01, y1 - y0), 1);
        materiais.liquido.uniforms.tempo.value = tempo;
      }
      if (seg) { aplicarSeguindo(); return; }
      pivo.rotation.set(estado.inclinar, estado.giro + estado.rot, 0, 'YXZ');
    }
    function aplicarSeguindo() {
      pivo.rotation.set(0, 0, 0); modelo.position.y = 0;
      const sTip = seg.tr.sPonta(estado.profundidade, seg.ct, seg.acima); const rot = estado.rot;
      const chave = `${sTip.toFixed(5)}|${rot.toFixed(5)}|${seg.versao}`;
      if (chave !== chaveDef) {
        DEFORMAVEIS.forEach((k) => {
          const g = partes[k].geometry;
          seg.tr.deformar(base0[k].P, base0[k].N, g.attributes.position.array, g.attributes.normal.array, { sPonta: sTip, rot });
          g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.computeBoundingSphere();
          partes[k].frustumCulled = false;
        });
        chaveDef = chave;
      }
      _mR.set(...seg.tr.matrizReta(sTip)); _mY.makeRotationY(rot);
      RIGIDAS.forEach((k) => { const m = partes[k]; m.matrixAutoUpdate = false; m.matrix.multiplyMatrices(_mR, _mY); m.matrixWorldNeedsUpdate = true; });
      Object.entries(ANCORAS_RETAS).forEach(([k, p]) => { const v = seg.tr.ponto(sTip - p[1], p[0], p[2], rot); ancoras[k].position.set(v[0], v[1], v[2]); });
    }
    // seguir(curva, { profundidade, ct, recuo = 1, acima = 0, aquem, retoAte = 0.6 }) · seguir(null) volta
    //   ct: comprimento de trabalho (mm na curva, da entrada); sem ct: comprimento − recuo
    //   aquem: a ponta para `aquem` mm antes do ct (agulha: X mm do CT; espaçador: escolha de desenho)
    function seguir(curva, o = {}) {
      if (!curva) {
        if (seg) {
          seg = null; chaveDef = ''; modelo.position.y = -CENTRO_Y;
          DEFORMAVEIS.forEach((k) => { const g = partes[k].geometry; g.attributes.position.array.set(base0[k].P); g.attributes.normal.array.set(base0[k].N); g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.computeBoundingSphere(); partes[k].frustumCulled = true; });
          RIGIDAS.forEach((k) => { partes[k].matrixAutoUpdate = true; partes[k].position.set(0, 0, 0); partes[k].rotation.set(0, 0, 0); partes[k].scale.set(1, 1, 1); partes[k].updateMatrix(); });
          Object.entries(ANCORAS_RETAS).forEach(([k, p]) => ancoras[k].position.set(...p));
          aplicar();
        }
        return null;
      }
      if (!N || !N.trilho) throw new Error(`[acervo] ${preset}: seguir() precisa de acervo/nucleo/nucleo.js (trilho) carregado antes`);
      const tr = N.trilho(curva, { retoAte: o.retoAte ?? 0.6 });
      const ctCanal = clamp(o.ct ?? tr.comprimento - (o.recuo ?? 1), 0, tr.comprimento);
      const aquem = o.aquem ?? P.aquem ?? 0;
      const ct = clamp(ctCanal - aquem, 0, tr.comprimento);
      seg = { tr, ct, ctCanal, aquem, acima: o.acima ?? 0, versao: (seg ? seg.versao : 0) + 1 };
      if (o.profundidade !== undefined) estado.profundidade = clamp(o.profundidade, 0, 1);
      estado.giro = 0; estado.velGiro = 0; estado.inclinar = 0;
      if (ct > yFimDeformavel) console.warn(`[acervo] ${preset}: o alvo (${ct.toFixed(1)} mm) passa da parte que curva: a parte rígida entraria na curva`);
      aplicar();
      return { comprimento: tr.comprimento, ct: ctCanal, alvo: ct, aquem, recuo: tr.comprimento - ctCanal, acima: seg.acima };
    }

    // ------------------------------------------------ enquadramento, medidas, info
    const yG = (y) => y - CENTRO_Y;
    function enquadramento(p) {
      const E = {
        inteiro: { alvo: [0, 0, 0], raio: TOPO / 2 + 3 },
        ponta: { alvo: [0, yG(tipo === 'agulha' ? 1.4 : 1.6), 0], raio: tipo === 'agulha' ? 1.9 : 2.2 },
        topo: { alvo: [0, yG(L - 1.6), 0], raio: 2.6 },
        umido: { alvo: [0, yG(0.32 * L), 0], raio: 0.36 * L + 1 },
        irrigando: { alvo: [P.ponta === 'lateral' ? 2.2 : 0, yG(P.ponta === 'lateral' ? 0.2 : -1.6), 0], raio: 4.6 },
      };
      return E[p] || E.inteiro;
    }
    function dispose() { F.dispor(grupo); }
    aplicar();
    let tri = 0; let vtx = 0;
    grupo.traverse((m) => { if (m.isMesh) { tri += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; vtx += m.geometry.attributes.position.count; } });
    const l02 = linha02(P.tamanho);
    const med = (valor, origem) => ({ valor, origem });
    const medidas = { unidade: 'mm', preset, tipo };
    if (tipo === 'cone' || tipo === 'espacador') {
      const norma = tipo === 'espacador' ? NORMAS.iso3630_3 : P.material === 'papel' ? NORMAS.iso7551 : NORMAS.iso6877;
      const tabelado = !P.acessorio && Math.abs(TAPER - 0.02) < 1e-9 && l02 && (tipo !== 'espacador' || NORMAS.iso3630_3.tamanhos.includes(P.tamanho));
      medidas.tamanho = med(P.acessorio ? `acessório ${P.acessorio}` : P.tamanho, P.acessorio ? NORMAS.ada57.fonte : `tabela: ${norma.fonte}`);
      medidas.D = med(Number(D0.toFixed(4)), P.acessorio ? `derivado de d3/d16 (${NORMAS.ada57.fonte})` : `tabela: ${norma.fonte} (tamanho = D × 100)`);
      medidas.conicidade = med(Number(TAPER.toFixed(4)), P.acessorio ? `derivada de d3/d16 (ANSI/ADA 57)` : Math.abs(TAPER - 0.02) < 1e-9 ? `tabela: ${norma.fonte} (padronizado .02)` : tipo === 'cone' ? `tabela: ${norma.fonte} — conicidade maior: valor do fabricante (designação 000 XX); o número é escolha da aula` : 'forma desenhada (a ISO 3630-3 tabela só .02)');
      medidas.d3 = med(Number(dCorpo(3).toFixed(4)), tabelado ? `tabela: ${norma.fonte} (d3 = ${l02[2]})` : P.acessorio ? `tabela: ${NORMAS.ada57.fonte} (d3 = ${NORMAS.ada57[P.acessorio].d3})` : 'D + 3 × conicidade (definição da norma)');
      medidas.d16 = med(Number(dCorpo(16).toFixed(4)), tabelado ? `tabela: ${norma.fonte} (d16 = ${l02[3]})` : P.acessorio ? `tabela: ${NORMAS.ada57.fonte} (d16 = ${NORMAS.ada57[P.acessorio].d16})` : 'D + 16 × conicidade (definição da norma)');
      medidas.ponta = med(`${P.ponta} (comprimento ${PONTA.lp.toFixed(3)} mm)`, tipo === 'espacador' ? 'ponta aguda: definição de espaçador (ISO 3630-3, 3.3); o perfil é forma desenhada' : 'forma desenhada (a norma deixa a forma da ponta ao fabricante)');
      medidas.corIso = med(corIso, `tabela: ISO 3630-1 (familias.instrumentos.coresIsoLima) = coluna de cor da ${tipo === 'espacador' ? 'ISO 3630-3 Tabela 2' : 'ISO 7551 Tabela 1'}`);
      if (tipo === 'cone') {
        medidas.comprimento = med(L, `tabela: ${norma.fonte} (≥ ${norma.comprimentoMin} mm, salvo indicação do fabricante)`);
        medidas.depoisDos16 = med(Number.isFinite(DMAX) ? `cilindro de Ø ${DMAX.toFixed(3)}` : 'conicidade continua até o topo', 'forma desenhada');
        medidas.marca = med(P.marca && P.marca !== 'nenhuma' ? `faixa de ${P.marcaComp} mm no topo` : 'sem marca', P.material === 'papel' ? 'cor opcional no cone, pode ficar só no colo (ISO 7551, 4.5); comprimento da faixa: forma desenhada' : 'cor pelo tamanho (ISO 6877); posição e comprimento da faixa: forma desenhada');
      } else {
        medidas.parteTrabalho = med(medidasExtra.parteTrabalho, `tabela: ${NORMAS.iso3630_3.fonte} (tipo 1: mínimo 16 mm)`);
        medidas.comprimento = med(L, 'forma desenhada (ponta → cabo; a norma deixa o comprimento ao fabricante)');
        medidas.cabo = med(`${medidasExtra.cabo} mm, plástico na cor ISO`, 'forma desenhada');
        medidas.material = med(P.material === 'niti' ? 'NiTi' : 'aço inoxidável', 'forma desenhada (a norma deixa o material ao fabricante; ISO 3630-1)');
      }
    } else {
      const T = NORMAS.iso9626[P.calibre]; const C = medidasExtra.canula;
      medidas.calibre = med(`${P.calibre} G`, `tabela: ${NORMAS.iso9626.fonte}`);
      medidas.diametroExterno = med(Number((2 * C.rExt).toFixed(4)), `tabela: ${NORMAS.iso9626.fonte} (${T.externo[0].toFixed(3)}–${T.externo[1].toFixed(3)}; malha no meio da faixa)`);
      medidas.diametroInterno = med(Number((2 * C.rInt).toFixed(4)), `tabela: ${NORMAS.iso9626.fonte} (mínimo ${T.internoMin[P.parede === 'fina' ? 'fina' : 'normal']}, parede ${P.parede}); +0,015 mm: forma desenhada`);
      medidas.corCanhao = med((F.coresIsoAgulha || {})[P.calibre], 'tabela: ISO 6009 (cor do canhão pelo calibre; familias.instrumentos.coresIsoAgulha) — conferir');
      medidas.comprimento = med(C.comprimentoExposto, 'forma desenhada (comprimento exposto da cânula)');
      medidas.ponta = med(P.ponta === 'lateral' ? `fechada (calota), ${C.janela.janelas === 2 ? 'duas janelas costas com costas' : 'uma janela lateral'} em fenda de pontas redondas, ${P.janela} mm × ${C.janela.largura} mm, logo acima da calota` : 'aberta (corte reto, lúmen à mostra)', 'forma desenhada a partir das referências (referencias.md): fenda perto da ponta fechada, largura ~ Ø do lúmen');
      medidas.canhao = med('Luer, 4 aletas, rosca de trava', 'forma desenhada');
      medidas.seringa = med(P.seringa ? medidasExtra.seringa : 'sem seringa', 'forma desenhada');
    }
    medidas.aquem = med(P.aquem ?? 0, tipo === 'agulha' ? 'escolha de desenho: o valor que cabe no canal NÃO preparado do modelo (conferir.mjs); o X da aula é do autor' : tipo === 'espacador' ? 'escolha de desenho (o autor define)' : 'ponta no CT');
    const info = { triangulos: tri, vertices: vtx, ms: Math.round((typeof performance !== 'undefined' ? performance : Date).now() - t0) };
    return {
      grupo, pivo, modelo, partes, materiais, ancoras, poses: POSES, estado, pose, atualizar, aplicar, dispose, info, medidas, enquadramento,
      centroY: CENTRO_Y, ocupado: () => anim.restante(), umidade, preset,
      seguir, get seguindo() { return seg ? { trilho: seg.tr, ct: seg.ctCanal, alvo: seg.ct, aquem: seg.aquem, acima: seg.acima, sPonta: seg.tr.sPonta(estado.profundidade, seg.ct, seg.acima), comprimento: seg.tr.comprimento } : null; },
      referencial: (s) => (seg ? seg.tr.em(s, { p: [0, 0, 0], t: [0, 0, 0], n1: [0, 0, 0], n2: [0, 0, 0] }) : null),
      internos: { raio: rEnvelope, D0, conicidade: TAPER, yFimDeformavel, DEFORMAVEIS, RIGIDAS, ponta: PONTA, janela: medidasExtra.canula ? medidasExtra.canula.janela : null },
    };
  }

  A.objetos[ID] = {
    id: ID,
    nome: 'Cone de guta-percha (padronizado ISO, conicidade maior e acessório)',
    presets: PRESETS, variantes: VARIANTES, normas: NORMAS, tabela02: TABELA_02,
    criar: (THREE, opts) => gerar(THREE, opts, 'cone-guta'),
    // convenção de objeto-gerador (ferramentas/novo-objeto.mjs --base): gerar(THREE, opts, preset)
    gerar,
  };
})(typeof window !== 'undefined' ? window : globalThis);
