/* Slidex · acervo 3D · instrumental-mao — GERADOR de instrumental clínico de mão: cabo de torno +
   haste/pescoço + ponta ativa intercambiável (e a pinça clínica, que é de outra construção).

   Script clássico (abre do disco, sem rede). Carregue DEPOIS de acervo/nucleo/nucleo.js e
   acervo/materiais/instrumentos.js (família instrumentos; usar.mjs faz isso pela entrada do catálogo).

     const o = SlidexAcervo.objetos['instrumental-mao'].gerar(THREE, { qualidade: 'ultra' }, 'sonda-endodontica');
     scene.add(o.grupo);
     o.pose('inteiro');        // inteiro · ponta · pontaB (duplos) · uso · (espelho) desmontado · (pinça) fechada
     onFrame((t, now, dt) => o.atualizar(dt));
     // no dente: dente.modelo.add(o.grupo); o.apontar(dente.canais.MV.pontos[0], direcao, { cabo: [0, 1, 1] })

   PRESETS (cada um é também um objeto fino do acervo, como a lima-k da lima-niti):
     espelho-clinico    cabo + haste rosqueada M2,5 + cabeça (caixa de aço, vidro, superfície refletora)
     sonda-exploradora  dupla, cajado + angulada (medidas da foto do instrumento do autor)
     sonda-endodontica  dupla, pontas retas longas a 45° e a 70° (tipo DG16): localizar as entradas
     calcador           calcador vertical (plugger) duplo, ponta PLANA; pares de diâmetro (opts.par)
     escavador          escavador endodôntico de haste longa, colher nas duas pontas (opts.diametro)
     pinca-clinica      pinça clínica (de algodão) tipo College angulada, ISO 15098-3

   API comum do acervo: { grupo, partes, poses, pose(), atualizar(dt), materiais, ancoras, medidas,
   info, dispose(), enquadramento(pose) } + apontar(ponto, direcao, { cabo, rolar, recuo, instantaneo })
   (a ponta ativa encosta no ponto, na direção dada; o cabo vai para o lado de `cabo`),
   pontas: { A: { p, t }, B } (modelo), e, no espelho, reflexo: 'real' | 'env' (abaixo).

   Coordenadas do MODELO: mm; eixo do cabo = +y; a extremidade A sai de y = 0 para −y (a ponta A é a
   ponta ativa "principal"); a B (duplos) sai de y = L para +y. As curvas da ponta A ficam no plano
   x–y (a vista de frente, câmera em +z, mostra o perfil). O grupo gira em volta do centro do
   instrumento (poses inteiro) ou da ponta (ponta, uso, apontar).

   QUALIDADE: peças de torno (revolucao + arredondar: nenhuma aresta viva sem bisel), recartilhado
   do cabo em GEOMETRIA (losangos de verdade, não textura), aço acetinado no cabo e polido na haste
   (estrias de escovado no shader, sem luz pintada), haste e ponta por varredura de seção com
   referencial sem torção e tampa arredondada (aguda) ou plana com bisel (calcador), colher por campo
   de distância (núcleo). ultra: mais voltas e passo menor; padrão: metade.

   ESPELHO — reflexo: 'real' (ultra) renderiza a cena uma vez por quadro, do ponto de vista espelhado,
   num alvo de 1024² (512² no padrão se pedido), com plano de recorte oblíquo (o que está atrás do
   espelho não entra) — o mesmo método do Reflector do three (MIT), reescrito aqui (o engine não muda
   e o addon não está vendorizado). CUSTO: +1 render da cena por quadro (só quando o espelho está de
   frente para a câmera; nunca nos passes de profundidade/normal do AO e do DOF). 'env' (padrão): o
   disco é metal polido que reflete só o HDRI de estúdio (custo zero, sem os objetos da cena).

   MEDIDAS: MEDIDAS e ficha.md de cada preset. Número de NORMA ou catálogo com fonte (ISO 9873,
   ISO 724, ISO 15098-3, catálogo público de fabricante); o resto é FORMA DESENHADA, para o autor
   conferir. Nenhuma marca nem logotipo na peça. */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  const ID = 'instrumental-mao';
  const GRAU = Math.PI / 180;
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const mix = (a, b, t) => a + (b - a) * t;
  const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const tri = (x) => 1 - 2 * Math.abs(x - Math.floor(x) - 0.5);   // 0 nas bordas do período, 1 no meio
  // vetores [x, y, z]
  const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  const mul = (a, k) => [a[0] * k, a[1] * k, a[2] * k];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const norm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };
  const rot = (v, k, ang) => { const c = Math.cos(ang); const s = Math.sin(ang); const kv = cross(k, v); const kd = dot(k, v); return [0, 1, 2].map((i) => v[i] * c + kv[i] * s + k[i] * kd * (1 - c)); };

  // ---------------------------------------------------------------- fontes
  const FONTE = {
    iso9873: 'ISO 9873:1998 (espelhos bucais e cabos), 4.1.1, 4.1.2, 4.3.1 e tabela 1 — texto da prévia pública; a edição vigente (ISO 9873:2019) não foi conferida',
    iso724: 'ISO 724 (rosca métrica M2,5 de passo normal: 0,45 mm), exigida na haste pela ISO 9873:1998, 4.1.2',
    iso15098: 'ISO 15098-3:2000 (pinça tipo College), 4.2–4.5 e tabela 1 (tipo 1, angulada) — retirada em 2020; a ISO 15098:2024 que a substitui não foi conferida',
    iso13397: 'ISO 13397-4:1997, 4.2 (escavadores: comprimento total máx. 178 mm) — substituída pela ISO 23940:2021, não conferida',
    catEndo: 'catálogo público de instrumental endodôntico de fabricante ("Endodontic Instrumentation", HF-656/1023, 2023): calcadores p. 7, escavadores p. 5',
    dg16: 'descrição do modelo DG16 em catálogos de distribuidores: sonda endodôntica dupla, as duas pontas com 16 mm, a 45° e a 70°',
    cabo: 'cabo de instrumento de mão de Ø ~¼" (6,35 mm): patente US 6.257.887 ("round or octagonal cross section of about 1/4 inch"); cabo largo de 10 mm: diâmetro testado em Dong et al., Applied Ergonomics 38 (2007) 525–531',
  };
  const DESENHO = 'forma desenhada';

  // ---------------------------------------------------------------- pontas (haste + ponta ativa)
  // caminho: a partir do cabo (dentro dele 1,2 mm, para a emenda não aparecer), segmentos
  //   { reto: mm } · { curva: rad (+ para N), raio: mm } · { girar: rad (gira o plano das curvas
  //   em volta da tangente) } · marco: nome (guarda s, p, t no fim do segmento).
  // raios: [[d, r], …] com d = distância À PONTA (mm) — a conicidade lida da ponta para trás.
  // fim: 'aguda' (calota do próprio raio da ponta) | 'plana' (face plana com bisel rb) | 'colher'.
  const DENTRO = 1.2;
  // Sonda exploradora dupla da REFERÊNCIA DO AUTOR (foto do instrumento dele, escala pelo Ø 6,35 do
  // cabo; ajuste de segmentos aos pontos da linha central medidos na foto, erro RMS 0,12–0,13 mm):
  // A = cajado (sobe, passa por cima e desce com a ponta para baixo); B = angulada (desce um pouco,
  // sobe reta e a ponta final vira para cima/para o cabo). Ø da haste na base ~1,25 mm (foto, no
  // limite da resolução); o afinamento até a ponta é forma desenhada.
  const RAIOS_FOTO = [[0, 0.03], [0.6, 0.12], [3, 0.3], [10, 0.45], [20, 0.55], [30, 0.62], [60, 0.62]];
  function pontaCajado() {
    return {
      nome: 'cajado', fim: 'aguda', foto: true,
      caminho: [{ reto: DENTRO + 10.0, marco: 'haste' }, { curva: 37.5 * GRAU, raio: 3.25 }, { reto: 8.9, marco: 'subida' }, { curva: -121.1 * GRAU, raio: 8.0, marco: 'curva' }, { reto: 3.85 }],
      raios: RAIOS_FOTO,
    };
  }
  function pontaAngulada() {
    return {
      nome: 'angulada', fim: 'aguda', foto: true,
      caminho: [{ reto: DENTRO + 9.25, marco: 'haste' }, { curva: -21.8 * GRAU, raio: 1.8 }, { reto: 7.4 }, { curva: 60.3 * GRAU, raio: 1.8, marco: 'cotovelo' }, { reto: 19.0, marco: 'subida' }, { curva: 72.5 * GRAU, raio: 2.0, marco: 'curva' }, { reto: 1.6 }],
      raios: RAIOS_FOTO,
    };
  }
  // As três pontas abaixo seguem os DESENHOS DE CATÁLOGO de fabricante (referencias.md de cada objeto):
  // linha central traçada no desenho e segmentos ajustados (erro 0,4–1,3 px); escala comum das páginas
  // 0,262 mm/px (a ponta de 16 mm da DG16; os cones dos cabos têm o mesmo tamanho em todas as páginas).
  // DG16: a ponta de 45° tem um "cotovelo" antes (a haste sobe 21,9° por 9,4 mm e a ponta desce); a de
  // 70° sai de uma haste reta de 23 mm. As duas dobram para lados opostos.
  function pontaDG(angulo) {
    const comCotovelo = angulo < 60;
    return {
      nome: `reta ${angulo}°`, fim: 'aguda', angulo, comprimentoPonta: 16,
      caminho: comCotovelo
        ? [{ reto: DENTRO + 13.3, marco: 'haste' }, { curva: 21.9 * GRAU, raio: 0.85 }, { reto: 9.4, marco: 'subida' }, { curva: -(angulo + 21.9) * GRAU, raio: 1.2, marco: 'cotovelo' }, { reto: 16 }]
        : [{ reto: DENTRO + 23.2, marco: 'haste' }, { curva: angulo * GRAU, raio: 1.2, marco: 'cotovelo' }, { reto: 16 }],
      raios: [[0, 0.03], [0.5, 0.1], [4, 0.27], [16, 0.48], [17.5, 0.6], [27, 0.75], [34, 0.95], [60, 1.1]],
    };
  }
  // Calcador (desenho do par 5/7 do catálogo): sai do cone, desvia 22,1° por 13,8 mm e a parte ativa
  // (21 mm, catálogo) volta 73,5°: fica a 51,4° do eixo do cabo. As duas pontas dobram para lados opostos.
  function pontaCalcador(d, espelhar) {
    const r = d / 2;
    return {
      nome: `calcador Ø ${d.toFixed(2).replace('.', ',')}`, fim: 'plana', rb: Math.min(0.045, r * 0.12), diametro: d, comprimentoPonta: 21,
      caminho: [...(espelhar ? [{ girar: Math.PI }] : []), { reto: DENTRO + 2.1 }, { curva: -22.1 * GRAU, raio: 0.8 }, { reto: 13.8, marco: 'haste' }, { curva: 73.5 * GRAU, raio: 1.5, marco: 'cotovelo' }, { reto: 21 }],
      raios: [[0, r], [21, r + 0.21], [23, Math.max(r + 0.3, 0.75)], [30, 0.95], [60, 1.1]],
    };
  }
  // Escavador endodôntico (desenho do 32L do catálogo): reto 10,9 mm, desvio de 21,4°, 7,6 mm, curva
  // larga de 75,2° (raio 4,1) e a haste TERMINAL longa (12,7 mm, a 53,8° do eixo; o texto de outro
  // distribuidor diz 15 mm a 50°) com a colher na ponta.
  function pontaColher(d, espelhar) {
    return {
      nome: `colher Ø ${d.toFixed(1).replace('.', ',')}`, fim: 'colher', diametro: d,
      caminho: [...(espelhar ? [{ girar: Math.PI }] : []), { reto: DENTRO + 10.9 }, { curva: -21.4 * GRAU, raio: 0.6 }, { reto: 7.6, marco: 'haste' }, { curva: 75.2 * GRAU, raio: 4.1, marco: 'cotovelo' }, { reto: 12.7 }],
      raios: [[0, 0.3], [4, 0.38], [12.7, 0.55], [19, 0.85], [26, 1.05], [60, 1.1]],
    };
  }
  const PARES_CALCADOR = { fino: [0.40, 0.45], medio: [0.50, 0.75], grosso: [1.00, 1.15] };   // catálogo (FONTE.catEndo)
  const COLHERES = [1.0, 1.5, 2.0];                                                         // catálogo (FONTE.catEndo)

  // ---------------------------------------------------------------- presets
  const CABO_PADRAO = { diametro: 6.35, comprimento: 100, duplo: true };
  const PRESETS = {
    'espelho-clinico': { nome: 'Espelho clínico (cabo e cabeça plana nº 4)', tipo: 'espelho', cabo: { diametro: 6.35, comprimento: 118, duplo: false, soquete: true }, espelho: { d1: 22 }, detalhe: 17 },
    // cabo da foto do autor: cilindro de 92,9 mm com estrias anelares (passo 1,07 mm, espectro da foto)
    // no centro, faixas lisas de 3,5 mm e cones de 6,2 mm nas pontas (Ø 2,0 na boca do cone); total 105,3 mm
    'sonda-exploradora': { nome: 'Sonda exploradora dupla (cajado + angulada)', tipo: 'mao', cabo: { diametro: 6.35, comprimento: 105.3, duplo: true, estilo: 'reto', cone: 6.2, liso: 3.5, rPonteira: 1.0, estrias: 'anelar', passoEstrias: 1.07, profEstrias: 0.14 }, pontas: [pontaCajado(), pontaAngulada()], detalhe: 12 },
    'sonda-endodontica': { nome: 'Sonda endodôntica (dupla, tipo DG16: 45° e 70°)', tipo: 'mao', cabo: CABO_PADRAO, pontas: [pontaDG(45), pontaDG(70)], detalhe: 11 },
    calcador: { nome: 'Calcador vertical (plugger) duplo de ponta plana', tipo: 'mao', cabo: CABO_PADRAO, par: 'medio', detalhe: 7 },
    escavador: { nome: 'Escavador endodôntico de haste longa (colher)', tipo: 'mao', cabo: CABO_PADRAO, diametro: 1.5, detalhe: 5 },
    'pinca-clinica': { nome: 'Pinça clínica (tipo College, angulada)', tipo: 'pinca', detalhe: 13 },
  };

  // ---------------------------------------------------------------- medidas (por preset)
  function medidasDe(preset, P, ext) {
    const m = { unidade: 'mm', preset };
    const cabo = P.cabo || {};
    if (P.tipo !== 'pinca') {
      m.caboDiametro = { valor: cabo.diametro, origem: cabo.diametro === 6.35 ? `tabela: ${FONTE.cabo}` : (cabo.diametro === 10 ? `tabela: ${FONTE.cabo}` : DESENHO) };
      m.caboComprimento = { valor: cabo.comprimento, origem: DESENHO };
      m.recartilhado = preset === 'sonda-exploradora'
        ? { valor: { tipo: 'estrias anelares', passo: 1.07, profundidade: 0.14 }, origem: 'tipo e passo: medida da foto do autor (período de 3,2 px no espectro da faixa do cabo, escala pelo Ø do cabo); profundidade: forma desenhada' }
        : { valor: { passo: 0.9, profundidade: 0.18 }, origem: DESENHO };
    }
    if (P.tipo === 'espelho') {
      const d1 = P.espelho.d1;
      m.cabecaDiametro = { valor: d1, origem: `tabela: ${FONTE.iso9873} (tamanho ${(d1 - 14) / 2} = Ø ${d1} mm da caixa)` };
      m.superficieVisivel = { valor: ext.d2, origem: `tabela: ${FONTE.iso9873} (d2 ≥ d1 − 2,5 mm); o valor exato dentro do limite é forma desenhada` };
      m.bordaAbaixoDoVidro = { valor: ext.degrauBorda, origem: `tabela: ${FONTE.iso9873}, 4.3.1 (borda formada abaixo da superfície de visão); o degrau é forma desenhada` };
      m.rosca = { valor: 'M2,5 × 0,45', origem: `tabela: ${FONTE.iso724}` };
      m.comprimentoMaximo = { valor: 178, origem: `tabela: ${FONTE.iso9873}, 4.1.1 (cabeça + cabo ≤ 178 mm)` };
      m.tipoSuperficie = { valor: 'plana, refletora frontal', origem: `tabela: ${FONTE.iso9873}, 3.6 e 3.7 (tipos previstos: plana/de aumento; refletora de face anterior/posterior); a escolha é do autor` };
      m.haste = { valor: { forma: 'reta, coplanar com a cabeça', visivel: 25.1 }, origem: 'proporção das fotos de produto (haste ≈ 1,14 × Ø da cabeça, do colar à caixa; referencias.md)' };
      m.espessuraCaixa = { valor: 2.15, origem: DESENHO };
    }
    if (preset === 'sonda-exploradora') {
      const FOTO = 'medida da foto do autor (instrumento dele), escala pelo Ø do cabo (6,35 mm = 19 px; ±1 px ≈ ±5 %)';
      m.caboComprimento = { valor: 105.3, origem: `${FOTO}: cilindro 92,9 + cones 6,0/6,35` };
      m.caboCone = { valor: { comprimento: 6.2, diametroBoca: 2.0 }, origem: FOTO };
      m.caboFaixaLisa = { valor: 3.5, origem: `${FOTO} (faixa lisa com anel entre o cone e o recartilhado)` };
      m.pontaA = { valor: { forma: 'cajado', reto: 10.0, curva1: [37.5, 3.25], subida: 8.9, curva2: [-121.1, 8.0], final: 3.85, alturaTopo: 7.7, pontaAbaixoDoEixo: 3.2, abertura: 22.3 }, origem: `${FOTO}; segmentos ajustados à linha central medida (erro RMS 0,13 mm)` };
      m.pontaB = { valor: { forma: 'angulada', reto: 9.25, curva1: [-21.8, 1.8], desce: 7.4, curva2: [60.3, 1.8], sobe: 19.0, curva3: [72.5, 2.0], final: 1.6, alturaPonta: 13.0 }, origem: `${FOTO}; segmentos ajustados à linha central medida (erro RMS 0,12 mm)` };
      m.diametroHaste = { valor: 1.25, origem: `${FOTO} (3–4 px: no limite da resolução)` };
      m.diametroPonta = { valor: { 'd0,6': 0.24, d3: 0.6 }, origem: `${DESENHO} (abaixo da resolução da foto)` };
      m.numeracao = { valor: 'não confirmada', origem: 'pergunta ao autor (a foto não mostra a numeração com segurança)' };
    }
    if (preset === 'sonda-endodontica') {
      m.comprimentoPontas = { valor: 16, origem: `tabela: ${FONTE.dg16}` };
      m.angulos = { valor: [45, 70], origem: `tabela: ${FONTE.dg16} (lido como o desvio entre a ponta reta e o eixo do cabo — conferir)` };
      m.diametroPonta = { valor: { d0_5: 0.2, d4: 0.54, d16: 0.96 }, origem: DESENHO };
    }
    if (preset === 'calcador') {
      m.diametrosPonta = { valor: ext.par, origem: `tabela: ${FONTE.catEndo} (pares 0,40/0,45 · 0,50/0,75 · 1,00/1,15 mm)` };
      m.comprimentoParteAtiva = { valor: 21, origem: `tabela: ${FONTE.catEndo} ("21 mm" junto de cada par)` };
      m.conicidadeParteAtiva = { valor: 0.02, origem: DESENHO };
      m.anguloHaste = { valor: 25, origem: DESENHO };
    }
    if (preset === 'escavador') {
      m.diametroColher = { valor: ext.diametro, origem: `tabela: ${FONTE.catEndo} (colheres de 1, 1,5 e 2 mm)` };
      m.formaColher = { valor: 'colher oval, profundidade 0,38·Ø, parede 0,11', origem: DESENHO };
      m.comprimentoMaximo = { valor: 178, origem: `tabela: ${FONTE.iso13397}` };
      m.haste = { valor: 'longa, contra-ângulo de 75°', origem: DESENHO };
    }
    if (preset === 'pinca-clinica') {
      m.comprimento = { valor: 150, tolerancia: 5, origem: `tabela: ${FONTE.iso15098} (l)` };
      m.larguraLamina = { valor: 1.3, tolerancia: 0.2, origem: `tabela: ${FONTE.iso15098} (b1, a 3 mm da ponta)` };
      m.espessuraLamina = { valor: 1.1, tolerancia: 0.2, origem: `tabela: ${FONTE.iso15098} (b2, a 3 mm da ponta)` };
      m.comprimentoLamina = { valor: 10, tolerancia: 1, origem: `tabela: ${FONTE.iso15098} (b3)` };
      m.alturaLamina = { valor: 8, tolerancia: 1, origem: `tabela: ${FONTE.iso15098} (h1)` };
      m.anguloLamina = { valor: 40, tolerancia: 5, origem: `tabela: ${FONTE.iso15098} (α, tipo 1 angulada)` };
      m.pinoGuia = { valor: { presente: true, distanciaDaPonta: 47 }, origem: `tabela: ${FONTE.iso15098}, 4.5 (obrigatório); posição pela foto de produto (referencias.md); diâmetro: forma desenhada` };
      m.serrilhas = { valor: { cabo: [52, 87], pontas: [0.4, 5] }, origem: `tabela: ${FONTE.iso15098}, 4.3–4.4 (exigência); zona do cabo pela foto de produto (referencias.md); passo e profundidade: forma desenhada` };
      m.larguraCabo = { valor: 6.4, origem: DESENHO };
      m.abertura = { valor: 8, origem: DESENHO };
    }
    return m;
  }

  // ---------------------------------------------------------------- caminho (linha central da haste)
  function caminho(segs, h, ini = {}) {
    let p = (ini.p || [0, 0, 0]).slice(); let t = norm(ini.t || [0, -1, 0]); let n = norm(ini.n || [1, 0, 0]);
    const P = [p.slice()]; const T = [t.slice()]; const Nn = [n.slice()]; const S = [0]; const marcos = {};
    let s = 0;
    const push = () => { P.push(p.slice()); T.push(t.slice()); Nn.push(n.slice()); S.push(s); };
    for (const g of segs) {
      if (g.girar) n = norm(rot(n, t, g.girar));
      const hh = g.h || h;
      if (g.reto) {
        const k = Math.max(1, Math.ceil(g.reto / hh));
        for (let i = 1; i <= k; i++) { p = add(p, mul(t, g.reto / k)); s += g.reto / k; push(); }
      }
      if (g.curva) {
        const sg = Math.sign(g.curva); const a = Math.abs(g.curva); const R = g.raio;
        const nn0 = mul(n, sg); const t0 = t.slice(); const C = add(p, mul(nn0, R));
        const k = Math.max(3, Math.ceil((a * R) / (hh * 0.7)));
        for (let i = 1; i <= k; i++) {
          const th = (a * i) / k;
          p = add(C, add(mul(nn0, -R * Math.cos(th)), mul(t0, R * Math.sin(th))));
          t = norm(add(mul(t0, Math.cos(th)), mul(nn0, Math.sin(th))));
          n = mul(norm(add(mul(nn0, Math.cos(th)), mul(t0, -Math.sin(th)))), sg);
          s += (a * R) / k; push();
        }
      }
      if (g.marco) marcos[g.marco] = { s, p: p.slice(), t: t.slice(), n: n.slice() };
    }
    return { P, T, N: Nn, S, comprimento: s, marcos };
  }

  // ---------------------------------------------------------------- varredura (seção ao longo do caminho)
  // secao(s, i) → { ht (meia-espessura, na direção N), hw (meia-largura, na direção B), e (expoente:
  // 2 = elipse, 4 = retângulo arredondado), da (deslocamento em N) }. mod(s, ct, st, a, b) → [a, b]
  // (relevo: serrilhas). fim/inicio: { tipo: 'esfera' | 'plana', rb }. Normais pela grade (diferenças
  // centrais; costura cíclica; polos → ±T). uv: u = volta (0..1), v = s (mm): as estrias do
  // escovado viram anéis (aço torneado).
  function varrer(THREE, cam, o) {
    const M = o.voltas || 48; const W = M + 1;
    const nS = cam.P.length;
    const B = cam.T.map((t, i) => norm(cross(t, cam.N[i])));
    const aneis = [];
    const sec = cam.S.map((s, i) => o.secao(s, i));
    const capK = o.capK || 8;
    const tampa = (lado, cfg) => {
      const i = lado < 0 ? 0 : nS - 1; const q = sec[i]; const r = Math.min(q.ht, q.hw);
      const lista = [];
      if (cfg.tipo === 'plana') {
        const rb = Math.min(cfg.rb || 0.05, r * 0.9);
        for (let k = 1; k <= capK; k++) { const a = (k / capK) * (Math.PI / 2); lista.push({ i, off: lado * rb * Math.sin(a), esc: (r - rb * (1 - Math.cos(a))) / r }); }
        lista.push({ i, off: lado * rb, esc: 0 });
      } else {
        for (let k = 1; k <= capK; k++) { const a = (k / capK) * (Math.PI / 2); lista.push({ i, off: lado * r * Math.sin(a), esc: Math.cos(a) }); }
      }
      return lista;
    };
    if (o.inicio) tampa(-1, o.inicio).reverse().forEach((x) => aneis.push(x));
    for (let i = 0; i < nS; i++) aneis.push({ i, off: 0, esc: 1 });
    if (o.fim) tampa(1, o.fim).forEach((x) => aneis.push(x));
    const nA = aneis.length;
    const pos = new Float32Array(nA * W * 3); const uv = new Float32Array(nA * W * 2); const ctr = new Float32Array(nA * 3);
    aneis.forEach((an, r) => {
      const i = an.i; const q = sec[i]; const T = cam.T[i]; const N = cam.N[i]; const Bi = B[i];
      const c = add(add(add(cam.P[i], mul(T, an.off)), mul(N, q.da || 0)), mul(Bi, q.db || 0));
      ctr.set(c, r * 3);
      const e = q.e || 2; const s = cam.S[i] + an.off;
      for (let j = 0; j <= M; j++) {
        const th = (j / M) * Math.PI * 2; const ct = Math.cos(th); const st = Math.sin(th);
        let a = q.ht * Math.sign(ct) * Math.pow(Math.abs(ct), 2 / e);
        let b = q.hw * Math.sign(st) * Math.pow(Math.abs(st), 2 / e);
        if (o.mod && an.esc > 0.999) [a, b] = o.mod(s, ct, st, a, b, i);
        a *= an.esc; b *= an.esc;
        const k = (r * W + j) * 3;
        pos[k] = c[0] + N[0] * a + Bi[0] * b; pos[k + 1] = c[1] + N[1] * a + Bi[1] * b; pos[k + 2] = c[2] + N[2] * a + Bi[2] * b;
        uv[(r * W + j) * 2] = j / M; uv[(r * W + j) * 2 + 1] = s;
      }
    });
    const nor = new Float32Array(pos.length);
    const P3 = (r, j) => { const k = (r * W + j) * 3; return [pos[k], pos[k + 1], pos[k + 2]]; };
    for (let r = 0; r < nA; r++) {
      for (let j = 0; j <= M; j++) {
        const jm = (j - 1 + M) % M; const jp = (j + 1) % M;
        const dl = sub(P3(Math.min(nA - 1, r + 1), j), P3(Math.max(0, r - 1), j));
        const dt = sub(P3(r, jp), P3(r, jm));
        let n3 = cross(dt, dl);
        const k = (r * W + j) * 3;
        const T = cam.T[aneis[r].i];
        if (Math.hypot(...n3) < 1e-10) n3 = r < nA / 2 ? mul(T, -1) : T;
        else {
          const cc = [pos[k] - ctr[r * 3], pos[k + 1] - ctr[r * 3 + 1], pos[k + 2] - ctr[r * 3 + 2]];
          const ref = Math.hypot(...cc) > 1e-7 ? cc : (r < nA / 2 ? mul(T, -1) : T);
          if (dot(n3, ref) < 0) n3 = mul(n3, -1);
        }
        n3 = norm(n3);
        nor[k] = n3[0]; nor[k + 1] = n3[1]; nor[k + 2] = n3[2];
      }
    }
    const idx = [];
    for (let r = 0; r < nA - 1; r++) for (let j = 0; j < M; j++) { const a = r * W + j; const b = a + 1; const c = a + W; const d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    g.setIndex(idx);
    corrigirOrientacao(g);
    g.computeBoundingBox(); g.computeBoundingSphere();
    return g;
  }
  // vira os triângulos cuja normal geométrica contraria a dos vértices
  function corrigirOrientacao(g) {
    const P = g.attributes.position.array; const N = g.attributes.normal.array; const I = g.index.array;
    for (let t = 0; t < I.length; t += 3) {
      const a = I[t]; const b = I[t + 1]; const c = I[t + 2];
      const u = [P[3 * b] - P[3 * a], P[3 * b + 1] - P[3 * a + 1], P[3 * b + 2] - P[3 * a + 2]];
      const v = [P[3 * c] - P[3 * a], P[3 * c + 1] - P[3 * a + 1], P[3 * c + 2] - P[3 * a + 2]];
      const n = cross(u, v);
      const m = [N[3 * a] + N[3 * b] + N[3 * c], N[3 * a + 1] + N[3 * b + 1] + N[3 * c + 1], N[3 * a + 2] + N[3 * b + 2] + N[3 * c + 2]];
      if (dot(n, m) < 0) { I[t + 1] = c; I[t + 2] = b; }
    }
  }

  // ---------------------------------------------------------------- cabo (peça de torno)
  // Perfil (r, y) com bisel em todo canto: ponteira em trombeta → anel → recartilhado → anel → liso
  // (e o espelho disso na outra ponta, nos duplos; no espelho, soquete rosqueado numa ponta e cúpula
  // na outra). Recartilhado em losango de verdade na malha (mod da revolução).
  function perfilCabo(C) {
    const R = C.diametro / 2; const L = C.comprimento;
    const rF = C.rPonteira;
    if (C.estilo === 'reto') {
      // cone reto de rF a R em C.cone mm → faixa lisa de C.liso mm (com um anel fino) → recartilhado
      // contínuo no centro → o espelho na outra ponta (é o cabo da referência do autor)
      const k = C.cone; const l = C.liso;
      const lado = (y0, sg) => { const Y = (y) => y0 + sg * y; return [[rF, Y(0), 0.12], [R, Y(k), 0.5], [R, Y(k + l - 1.0), 0.08], [R - 0.3, Y(k + l - 0.7), 0.06], [R - 0.3, Y(k + l - 0.35), 0.06], [R, Y(k + l - 0.05), 0.08]]; };
      const pts = [[0, 0], ...lado(0, 1), ...lado(L, -1).reverse(), [0, L]];
      return { pts, zonas: [[k + l + 0.25, L - (k + l + 0.25)]], R };
    }
    const ponta = (y0, sg, soquete) => {
      // pontos da ponteira até o fim do anel após o recartilhado (y crescente se sg = +1)
      const Y = (y) => y0 + sg * y;
      const pts = [];
      if (soquete) pts.push([0, Y(5.6)], [1.3, Y(5.6), 0.05], [1.3, Y(0), 0.08], [1.85, Y(0), 0.12]);
      else pts.push([0, Y(0)], [rF, Y(0), 0.08]);
      const r0 = soquete ? 1.85 : rF;
      pts.push([r0 + 0.3, Y(0.35), 0.12], [r0 + 0.3, Y(1.6), 0.5], [r0 + 0.6, Y(6.2), 4], [R, Y(13.5), 6],
        [R, Y(15.3), 0.12], [R - 0.42, Y(15.7), 0.1], [R - 0.42, Y(16.5), 0.1], [R, Y(16.9), 0.12],
        [R, Y(C.recartilhado + 18.4), 0.12], [R - 0.42, Y(C.recartilhado + 18.8), 0.1], [R - 0.42, Y(C.recartilhado + 19.6), 0.1], [R, Y(C.recartilhado + 20.0), 0.12]);
      return pts;
    };
    let pts = ponta(0, 1, C.soquete);
    if (C.duplo) {
      const b = ponta(L, -1, false).reverse();
      pts = pts.concat([[R, L / 2 - 2.2, 0.12], [R - 0.25, L / 2 - 1.9, 0.08], [R - 0.25, L / 2 + 1.9, 0.08], [R, L / 2 + 2.2, 0.12]], b);
    } else {
      pts = pts.concat([[R, L - 6.2, 0.12], [R - 0.42, L - 5.8, 0.1], [R - 0.42, L - 5.0, 0.1], [R, L - 4.6, 0.12], [R, L - 2.4, 1.8], [R * 0.5, L, 1.6], [0, L]]);
    }
    const zonas = [[17.3, 17.3 + C.recartilhado + 0.7]];
    if (C.duplo) zonas.push([L - (17.3 + C.recartilhado + 0.7), L - 17.3]);
    return { pts, zonas, R };
  }
  function densificarEm(perfil, zonas, passo) {
    const out = [perfil[0]];
    for (let i = 1; i < perfil.length; i++) {
      const a = perfil[i - 1]; const b = perfil[i];
      const ym = (a.y + b.y) / 2;
      const naZona = zonas.some(([y0, y1]) => ym > y0 - 0.5 && ym < y1 + 0.5);
      const comp = Math.hypot(b.r - a.r, b.y - a.y);
      const k = naZona ? Math.max(1, Math.ceil(comp / passo)) : 1;
      for (let j = 1; j <= k; j++) out.push(j === k ? b : { r: a.r + ((b.r - a.r) * j) / k, y: a.y + ((b.y - a.y) * j) / k, duro: false });
    }
    return out;
  }

  // ---------------------------------------------------------------- reflexo plano (espelho)
  // Renderiza a cena do ponto de vista espelhado num alvo e projeta no disco (como o Reflector do
  // three, MIT). Só no passe de cor (cena sem overrideMaterial) e só com o disco de frente.
  function refletor(THREE, malha, o = {}) {
    const res = o.resolucao || 1024;
    const rt = new THREE.WebGLRenderTarget(res, res, { type: THREE.HalfFloatType, samples: o.amostras ?? 4 });
    const u = { tReflexo: { value: rt.texture }, matrizTex: { value: new THREE.Matrix4() }, cor: { value: new THREE.Color(o.cor || '#dfe3e6') } };
    const mat = new THREE.ShaderMaterial({
      name: 'espelho-reflexo-real',
      uniforms: u,
      vertexShader: `uniform mat4 matrizTex; varying vec4 vUvR; varying vec3 vN; varying vec3 vV;
        #include <common>
        #include <logdepthbuf_pars_vertex>
        void main() { vUvR = matrizTex * vec4(position, 1.0); vec4 mv = modelViewMatrix * vec4(position, 1.0);
          vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv;
          #include <logdepthbuf_vertex>
        }`,
      fragmentShader: `uniform sampler2D tReflexo; uniform vec3 cor; varying vec4 vUvR; varying vec3 vN; varying vec3 vV;
        #include <logdepthbuf_pars_fragment>
        void main() {
          #include <logdepthbuf_fragment>
          vec3 base = texture2DProj(tReflexo, vUvR).rgb;
          float f = pow(1.0 - clamp(dot(normalize(vN), normalize(vV)), 0.0, 1.0), 5.0);
          gl_FragColor = vec4(base * mix(cor, vec3(1.0), f), 1.0);
          #include <tonemapping_fragment>
          #include <colorspace_fragment>
        }`,
    });
    malha.material = mat;
    const cam = new THREE.PerspectiveCamera();
    const plano = new THREE.Plane(); const normal = new THREE.Vector3(); const posR = new THREE.Vector3(); const posC = new THREE.Vector3();
    const mRot = new THREE.Matrix4(); const olhar = new THREE.Vector3(0, 0, -1); const clip = new THREE.Vector4(); const vista = new THREE.Vector3();
    const alvo = new THREE.Vector3(); const q = new THREE.Vector4();
    let dentro = false; let fundos = null;
    const ctl = { ativo: true, renders: 0, alvo: rt, material: mat };
    malha.onBeforeRender = function (renderer, scene, camera) {
      if (!ctl.ativo || dentro || scene.overrideMaterial) return;
      posR.setFromMatrixPosition(malha.matrixWorld); posC.setFromMatrixPosition(camera.matrixWorld);
      mRot.extractRotation(malha.matrixWorld);
      normal.set(0, 0, 1).applyMatrix4(mRot);
      vista.subVectors(posR, posC);
      if (vista.dot(normal) > 0) return;   // de costas
      vista.reflect(normal).negate(); vista.add(posR);
      mRot.extractRotation(camera.matrixWorld);
      olhar.set(0, 0, -1).applyMatrix4(mRot); olhar.add(posC);
      alvo.subVectors(posR, olhar); alvo.reflect(normal).negate(); alvo.add(posR);
      cam.position.copy(vista); cam.up.set(0, 1, 0).applyMatrix4(mRot).reflect(normal); cam.lookAt(alvo);
      cam.far = camera.far; cam.near = camera.near; cam.updateMatrixWorld(); cam.projectionMatrix.copy(camera.projectionMatrix);
      u.matrizTex.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1);
      u.matrizTex.value.multiply(cam.projectionMatrix).multiply(cam.matrixWorldInverse).multiply(malha.matrixWorld);
      // plano de recorte oblíquo (o que está atrás do espelho não entra)
      plano.setFromNormalAndCoplanarPoint(normal, posR); plano.applyMatrix4(cam.matrixWorldInverse);
      clip.set(plano.normal.x, plano.normal.y, plano.normal.z, plano.constant);
      const pm = cam.projectionMatrix.elements;
      q.x = (Math.sign(clip.x) + pm[8]) / pm[0]; q.y = (Math.sign(clip.y) + pm[9]) / pm[5]; q.z = -1; q.w = (1 + pm[10]) / pm[14];
      clip.multiplyScalar(2 / clip.dot(q));
      pm[2] = clip.x; pm[6] = clip.y; pm[10] = clip.z + 1 - 0.003; pm[14] = clip.w;
      dentro = true; malha.visible = false;
      const rtAntes = renderer.getRenderTarget(); const sombras = renderer.shadowMap.autoUpdate;
      renderer.shadowMap.autoUpdate = false;
      // no reflexo, o fundo de vitrine (objetos com userData.fundo) sai e o céu é o HDRI de estúdio
      // (scene.environment): o espelho mostra as janelas de luz do estúdio E os objetos da cena
      if (!fundos) { fundos = []; scene.traverse((x) => { if (x.userData && x.userData.fundo) fundos.push(x); }); }
      const visiveis = fundos.map((x) => x.visible); const ceu = scene.background;
      if (o.estudio !== false && scene.environment) { fundos.forEach((x) => { x.visible = false; }); scene.background = scene.environment; }
      try {
        renderer.setRenderTarget(rt); renderer.state.buffers.depth.setMask(true);
        if (renderer.autoClear === false) renderer.clear();
        renderer.render(scene, cam);
        ctl.renders++;
      } finally {
        fundos.forEach((x, i) => { x.visible = visiveis[i]; }); scene.background = ceu;
        renderer.shadowMap.autoUpdate = sombras; renderer.setRenderTarget(rtAntes);
        if (camera.viewport !== undefined) renderer.state.viewport(camera.viewport);
        malha.visible = true; dentro = false;
      }
    };
    ctl.dispose = () => { rt.dispose(); mat.dispose(); };
    return ctl;
  }

  // ---------------------------------------------------------------- colher (campo de distância)
  function colher(THREE, N, d, passo, rPescoco) {
    const a = (d / 2) * 1.12; const b = d / 2; const c = d * 0.38; const t = 0.11; const cu = a * 0.93;
    const smin = N.sdf.smin; const smax = N.sdf.smax;
    const campo = (x, y, z, out) => {
      const px = (x - cu) / a; const py = y / c; const pz = z / b;
      const k0 = Math.sqrt(px * px + py * py + pz * pz);
      const k1 = Math.sqrt(((x - cu) * (x - cu)) / (a * a * a * a) + (y * y) / (c * c * c * c) + (z * z) / (b * b * b * b)) || 1e-9;
      const dE = (k0 * (k0 - 1)) / k1;
      const casca = Math.abs(dE + t / 2) - t / 2;
      let f = smax(casca, y, 0.035);                        // metade de baixo: a boca da colher para +y (N)
      // pescoço: cápsula do fim da haste até o dorso da colher
      const ax = -0.9; const bx = cu - a * 0.7; const by = -c * 0.45;
      const h = clamp(((x - ax) * (bx - ax) + y * by) / ((bx - ax) * (bx - ax) + by * by), 0, 1);
      const cap = Math.hypot(x - (ax + (bx - ax) * h), y - by * h, z) - mix(rPescoco, rPescoco * 0.8, h);
      f = smin(f, cap, 0.18);
      out[0] = f; return out;
    };
    const m = 0.25;
    const caixa = { min: [-1.2, -c - m, -b - m], max: [2 * a + m, 0.3, b + m] };
    const res = N.malhar(campo, 1, caixa, passo, { campos: [0] });
    const g = N.geometria(THREE, res.malhas[0]);
    const P = g.attributes.position.array; const uv = new Float32Array((P.length / 3) * 2);
    for (let i = 0; i < P.length / 3; i++) { uv[2 * i] = P[3 * i + 2]; uv[2 * i + 1] = P[3 * i]; }
    g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
    return { geo: g, a, b, c, t, cu, ms: res.ms };
  }

  // ---------------------------------------------------------------- materiais (família + fallback)
  function mats(THREE, F, o) {
    const MI = F.materiais;
    const acet = (x = {}) => (MI.acoAcetinado ? MI.acoAcetinado(THREE, x) : MI.acoInox(THREE, x));
    const pol = (x = {}) => MI.acoInox(THREE, { brilho: 'polido', ...x });
    return {
      cabo: acet(), haste: pol(), hasteB: pol(), ponteira: pol(),
      caixa: pol(), rosca: pol(), colar: pol(),
      vidro: MI.vidroEspelho ? MI.vidroEspelho(THREE) : new THREE.MeshPhysicalMaterial({ color: '#a9c2ba', roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.1 }),
      espelho: MI.espelhoFrontal ? MI.espelhoFrontal(THREE) : new THREE.MeshPhysicalMaterial({ color: '#e6e9ec', metalness: 1, roughness: 0.02, envMapIntensity: 1.4 }),
      pinca: acet({ eixo: 'u' }), pincaB: acet({ eixo: 'u' }), pino: pol(),   // pinça: escovado ao longo das pernas (estampada, não torneada)
      ...(o || {}),
    };
  }

  // =====================================================================================
  function gerar(THREE, opts = {}, preset = 'sonda-endodontica') {
    const t0 = (typeof performance !== 'undefined' ? performance : Date).now();
    const F = A.familias && A.familias.instrumentos;
    if (!F) throw new Error(`[acervo] ${ID}: carregue acervo/materiais/instrumentos.js antes.`);
    const N = A.nucleo;
    if (!N) throw new Error(`[acervo] ${ID}: carregue acervo/nucleo/nucleo.js antes.`);
    const P0 = PRESETS[preset];
    if (!P0) throw new Error(`[acervo] ${ID}: preset "${preset}" não existe (${Object.keys(PRESETS).join(', ')})`);
    const P = { ...P0, ...opts, cabo: { ...(P0.cabo || {}), ...(opts.cabo || {}) } };
    if (opts.caboLargo) P.cabo.diametro = 10;
    const ultra = opts.qualidade === 'ultra';
    const Q = ultra ? { h: 0.1, voltas: 56, volta: 160, rec: 0.1, passoColher: 0.02 } : { h: 0.2, voltas: 32, volta: 120, rec: 0.15, passoColher: 0.03 };
    const G = F.geo;
    const materiais = mats(THREE, F, opts.materiais);

    const grupo = new THREE.Group(); grupo.name = preset;
    const pivo = new THREE.Group(); grupo.add(pivo);
    const orient = new THREE.Group(); pivo.add(orient);
    const modelo = new THREE.Group(); modelo.name = `${preset}-modelo`; orient.add(modelo);
    const partes = {}; const ancoras = {}; const pontas = {};
    const malha = (g, m, nome, pai = modelo) => { const o = new THREE.Mesh(g, m); o.name = nome; o.castShadow = true; o.receiveShadow = true; pai.add(o); partes[nome] = o; return o; };
    const ancora = (nome, p, pai = modelo) => { const o = new THREE.Object3D(); o.name = `ancora-${nome}`; o.position.set(p[0], p[1], p[2]); pai.add(o); ancoras[nome] = o; return o; };
    const ext = {};
    let gCabeca = null; let refl = null; let pernas = null;

    // ------------------------------------------------ cabo e pontas (instrumentos de mão)
    if (P.tipo !== 'pinca') {
      let lista = P.pontas;
      if (preset === 'calcador') {
        const par = Array.isArray(P.par) ? P.par : PARES_CALCADOR[P.par] || PARES_CALCADOR.medio;
        ext.par = par; lista = [pontaCalcador(par[0], false), pontaCalcador(par[1], true)];
      }
      if (preset === 'escavador') { const d = P.diametro || 1.5; ext.diametro = d; lista = [pontaColher(d, false), pontaColher(d, true)]; }
      const C = { ...P.cabo, recartilhado: P.cabo.duplo ? 24 : 30 };
      // ponteira: um pouco mais larga que a base da haste (a haste entra nela)
      const rBase = lista ? Math.max(...lista.map((pt) => pt.raios[pt.raios.length - 1][1])) : 1.25;
      C.rPonteira = P.cabo.rPonteira ?? rBase + 0.12;
      const L = C.comprimento;
      const pc = perfilCabo(C);
      const perf = densificarEm(G.arredondar(pc.pts, 6), pc.zonas, Q.rec);
      const R = pc.R; const kRec = Math.round((2 * Math.PI * R) / 0.9); const pAx = 0.9; const dep = 0.18;
      const recart = (th, y, r) => {
        if (r < R - 1e-3) return r;
        let w = 0;
        for (const [y0, y1] of pc.zonas) w = Math.max(w, smoothstep(y0, y0 + 0.5, y) * (1 - smoothstep(y1 - 0.5, y1, y)));
        if (w <= 0) return r;
        if (C.estrias === 'anelar') {
          // sulcos em volta do cabo (estrias anelares), passo C.passoEstrias (o cabo da foto do autor)
          const h = tri(y / C.passoEstrias);
          return r - C.profEstrias * w * (1 - smoothstep(0.12, 0.6, h));
        }
        const u = (th * kRec) / (2 * Math.PI);
        const h = Math.min(tri(u + y / pAx), tri(u - y / pAx));
        return r - dep * w * (1 - smoothstep(0.05, 0.55, h));
      };
      malha(G.revolucao(THREE, perf, { n: C.estrias === 'anelar' ? Math.round(Q.volta * 0.6) : Q.volta, mod: recart }), materiais.cabo, 'cabo');   // estrias anelares: simétricas em volta, menos voltas bastam
      ext.L = L;
      ancora('cabo', [0, L / 2, R]);
      ancora('serrilha', [R, C.estilo === 'reto' ? L / 2 : 17.3 + C.recartilhado / 2, 0]);

      const montarPonta = (pt, lado) => {
        // lado A: de y = DENTRO para −y; lado B: de y = L − DENTRO para +y
        const ini = lado === 'A' ? { p: [0, DENTRO, 0], t: [0, -1, 0], n: [1, 0, 0] } : { p: [0, L - DENTRO, 0], t: [0, 1, 0], n: [1, 0, 0] };
        const cam = caminho(pt.caminho, Q.h * (pt.fim === 'plana' || pt.fim === 'aguda' ? 1 : 1), ini);
        const Ltot = cam.comprimento;
        const raioD = N.sdf.perfil(pt.raios.map(([d, r]) => [d, r]), 0.005);
        const raio = (s) => Math.max(0.01, raioD(Math.max(0, Ltot - s)));
        const fim = pt.fim === 'plana' ? { tipo: 'plana', rb: pt.rb } : pt.fim === 'aguda' ? { tipo: 'esfera' } : { tipo: 'esfera' };
        const voltas = Q.voltas;
        const g = varrer(THREE, cam, { secao: (s) => { const r = raio(s); return { ht: r, hw: r, e: 2 }; }, voltas, fim, capK: pt.fim === 'plana' ? 6 : 10 });
        const nome = lado === 'A' ? 'haste' : 'hasteB';
        malha(g, materiais[nome], nome);
        const i1 = cam.P.length - 1;
        const tip = cam.P[i1]; const tdir = cam.T[i1];
        const pontaP = pt.fim === 'aguda' ? add(tip, mul(tdir, raio(Ltot))) : pt.fim === 'plana' ? tip : tip;
        const info = { p: pontaP, t: tdir, n: cam.N[i1], caminho: cam, ponta: pt, comprimento: Ltot, raio };
        if (pt.fim === 'colher') {
          const ch = colher(THREE, N, pt.diametro, Q.passoColher, raio(Ltot));
          const Bv = norm(cross(tdir, cam.N[i1]));
          const m4 = new THREE.Matrix4().makeBasis(new THREE.Vector3(...tdir), new THREE.Vector3(...cam.N[i1]), new THREE.Vector3(...Bv)).setPosition(...tip);
          ch.geo.applyMatrix4(m4);
          malha(ch.geo, materiais[nome], lado === 'A' ? 'colher' : 'colherB');
          info.colher = ch;
          info.p = add(tip, mul(tdir, ch.cu + ch.a));   // extremidade da colher (borda cortante da frente)
          ext.msColher = (ext.msColher || 0) + (ch.ms || 0);
        }
        pontas[lado] = info;
        const suf = lado === 'A' ? '' : 'B';
        ancora(`ponta${suf}`, info.p);
        if (cam.marcos.haste) ancora(`haste${suf}`, add(cam.marcos.haste.p, mul(cam.marcos.haste.n, raio(cam.marcos.haste.s))));
        if (cam.marcos.cotovelo) ancora(`cotovelo${suf}`, cam.marcos.cotovelo.p);
        if (cam.marcos.curva) ancora(`curva${suf}`, cam.marcos.curva.p);
        if (cam.marcos.subida) ancora(`subida${suf}`, cam.marcos.subida.p);
        return info;
      };

      if (P.tipo === 'espelho') {
        // ---- cabeça: haste rosqueada (M2,5 × 0,45), colar, haste com dobra, caixa, vidro, refletor
        gCabeca = new THREE.Group(); gCabeca.name = 'cabeca'; modelo.add(gCabeca);
        const d1 = P.espelho.d1; const R1 = d1 / 2; const d2 = d1 - 2.0; ext.d2 = d2;
        const passoR = 0.45; const profR = 0.613 * passoR;   // ISO 724/68-1: profundidade do filete ≈ 0,613·P
        const roscaP = G.arredondar([[0, 5.4], [1.25 - profR * 0.5, 5.4, 0.1], [1.25, 5.0], [1.25, 0.0], [0, 0]], 4);
        const rosca = (th, y, r) => (r > 1.2 && y > 0.25 && y < 4.9 ? r - profR * (1 - tri(y / passoR - th / (2 * Math.PI))) : r);
        malha(G.revolucao(THREE, roscaP, { n: 96, densificar: 0.03, mod: rosca }), materiais.rosca, 'rosca', gCabeca);
        const colarP = G.arredondar([[0, 0.02], [1.75, 0.02, 0.1], [1.75, -1.4, 0.35], [1.2, -2.2, 0.4], [0, -2.2]], 6);
        malha(G.revolucao(THREE, colarP, { n: 96 }), materiais.colar, 'colar', gCabeca);
        // haste RETA e coplanar com a cabeça (fotos de espelhos de haste simples: ~1,14 × o Ø da cabeça do colar à caixa)
        const camH = caminho([{ reto: 2.2 }, { reto: 0.57 * d1, marco: 'haste' }, { reto: 0.57 * d1 + 0.45, marco: 'cabeca' }], Q.h, { p: [0, 0, 0], t: [0, -1, 0], n: [1, 0, 0] });
        const LH = camH.comprimento;
        const rH = N.sdf.perfil([[0, 1.05], [4, 1.1], [12, 1.2], [LH, 1.2]], 0.01);
        malha(varrer(THREE, camH, { secao: (s) => { const r = rH(LH - s); return { ht: r, hw: r, e: 2 }; }, voltas: Q.voltas, fim: { tipo: 'esfera' } }), materiais.haste, 'haste', gCabeca);
        // caixa (eixo local +y = normal da face), vidro, disco refletor
        const iF = camH.P.length - 1; const Tf = camH.T[iF]; const Nf = camH.N[iF]; const Bf = norm(cross(Tf, Nf));
        const yMeio = -0.62;   // plano médio da caixa (a haste entra nele: montagem simétrica, ISO 9873 4.1.4)
        const C0 = add(add(camH.P[iF], mul(Tf, R1 - 0.45)), mul(Nf, -yMeio));
        const gEsp = new THREE.Group(); gEsp.name = 'espelho'; gCabeca.add(gEsp);
        gEsp.matrixAutoUpdate = false;
        gEsp.matrix.makeBasis(new THREE.Vector3(...Tf), new THREE.Vector3(...Nf), new THREE.Vector3(...Bf)).setPosition(...C0);
        const yVidro = 0.46; const yBorda = 0.38; const yDisco = yVidro + 0.03;   // o disco refletor (a camada refletora frontal) 0,03 acima do vidro: sem z-fighting
        ext.degrauBorda = Number((yDisco - yBorda).toFixed(2));
        const rL = d2 / 2;   // borda interna da caixa = diâmetro da superfície de visão
        const caixaP = G.arredondar([[0, -1.7], [R1 * 0.55, -1.62, 3], [R1 - 0.1, -1.05, 0.7], [R1, 0.0, 0.25], [R1 - 0.18, yBorda, 0.16], [rL, yBorda - 0.04, 0.12], [rL, 0.05], [0, 0.05]], 6);
        malha(G.revolucao(THREE, caixaP, { n: Q.volta }), materiais.caixa, 'caixa', gEsp);
        const rG = rL + 0.45;
        const vidroP = G.arredondar([[0, yVidro], [rL - 0.12, yVidro, 0.08], [rL + 0.1, yVidro - 0.2, 0.06], [rG, yVidro - 0.25, 0.05], [rG, -0.55, 0.05], [0, -0.55]], 4);
        malha(G.revolucao(THREE, vidroP, { n: Q.volta }), materiais.vidro, 'vidro', gEsp);
        const disco = new THREE.CircleGeometry(rL - 0.12, Q.volta);
        const face = malha(disco, materiais.espelho, 'espelho', gEsp);
        face.rotation.x = -Math.PI / 2; face.position.y = yDisco; face.castShadow = false;
        const modoReflexo = opts.reflexo || (ultra ? 'real' : 'env');
        if (modoReflexo === 'real') refl = refletor(THREE, face, { resolucao: opts.resolucaoReflexo || (ultra ? 1024 : 512), amostras: ultra ? 4 : 0 });
        ext.reflexo = modoReflexo;
        const pW = (v) => { const p = new THREE.Vector3(...v).applyMatrix4(gEsp.matrix); return p.toArray(); };
        ancora('espelho', pW([0, yDisco, 0]), gCabeca);
        ancora('aro', pW([R1, 0, 0]), gCabeca);
        ancora('rosca', [1.25, 2.5, 0], gCabeca);
        ancora('haste', add(camH.marcos.haste.p, mul(camH.marcos.haste.n, 1.2)), gCabeca);
        const centroFace = pW([0, yDisco, 0]);
        pontas.A = { p: centroFace, t: mul(Nf, -1), n: Tf, caminho: camH, comprimento: LH, raio: () => 1.2, face: { centro: centroFace, normal: Nf, raio: rL } };
        ancora('ponta', centroFace, gCabeca);
        ext.cabecaCaixa = { centro: C0, normal: Nf, R1 };
      } else {
        montarPonta(lista[0], 'A');
        if (C.duplo && lista[1]) montarPonta(lista[1], 'B');
      }
      ext.lista = lista;
    } else {
      // ------------------------------------------------ pinça clínica (College, tipo 1 angulada) — ISO 15098-3
      pernas = pinca(THREE, N, Q, materiais, malha, ancora, modelo);
      Object.assign(pontas, pernas.pontas);
      ext.L = pernas.comprimento;
    }

    // ------------------------------------------------ centro, poses e animação
    modelo.updateMatrixWorld(true);
    const caixa = new THREE.Box3().setFromObject(modelo);
    const centro = caixa.getCenter(new THREE.Vector3()).toArray();
    const raioInteiro = caixa.getSize(new THREE.Vector3()).length() / 2;
    const detalhe = P.detalhe || 5;
    // inteiro: o eixo do cabo na horizontal (ponta A para +x), o plano das curvas de frente; a pinça
    // gira 17° em volta do próprio eixo (a face larga e a espessura das pernas aparecem)
    const qInteiro = new THREE.Quaternion().setFromEuler(new THREE.Euler(P.tipo === 'pinca' ? -0.3 : P.tipo === 'espelho' ? 1.15 : 0, 0, Math.PI / 2, 'XYZ'));
    // uso: a ponta A para baixo, o cabo para cima e para +x, o plano das curvas de frente (+z)
    const quatPara = (tip, dir, cabo, rolar = 0) => {
      const tv = new THREE.Vector3(...tip.t); const d = new THREE.Vector3(...dir).normalize();
      const q1 = new THREE.Quaternion().setFromUnitVectors(tv, d);
      const h = new THREE.Vector3(...sub(centro, tip.p)).applyQuaternion(q1);
      const c = new THREE.Vector3(...cabo);
      const hp = h.clone().addScaledVector(d, -h.dot(d)); const cp = c.clone().addScaledVector(d, -c.dot(d));
      let ang = 0;
      if (hp.lengthSq() > 1e-9 && cp.lengthSq() > 1e-9) ang = Math.atan2(d.dot(new THREE.Vector3().crossVectors(hp, cp)), hp.dot(cp));
      return new THREE.Quaternion().setFromAxisAngle(d, ang + rolar).multiply(q1);
    };
    const qUso = quatPara(pontas.A, P.tipo === 'espelho' ? [0, 0, -1] : [0, -1, 0], P.tipo === 'espelho' ? [1, 0.6, 0] : [1, 0.9, 0]);
    // ponta em close: a ponta inteira de frente, a extremidade para +x
    const dirPonta = P.tipo === 'espelho' ? [0, -0.45, -1] : [0.85, -0.5, 0];
    const qPonta = (tip) => quatPara(tip, dirPonta, P.tipo === 'espelho' ? [-0.9, -0.2, -0.4] : [-0.25, 0.75, -0.6]);
    const POSES = {
      inteiro: { q: qInteiro, ancora: 'centro', velGiro: 0.2, abrir: 1, desmontar: 0 },
      ponta: { q: qPonta(pontas.A), ancora: 'A', velGiro: 0, abrir: 1, desmontar: 0 },
      uso: { q: qUso, ancora: 'A', velGiro: 0, abrir: 0.35, desmontar: 0 },
    };
    if (pontas.B) POSES.pontaB = { q: qPonta(pontas.B), ancora: 'B', velGiro: 0, abrir: 1, desmontar: 0 };
    if (P.tipo === 'espelho') POSES.desmontado = { q: qInteiro, ancora: 'centro', velGiro: 0, desmontar: 1 };
    if (P.tipo === 'pinca') { POSES.fechada = { q: qInteiro, ancora: 'centro', velGiro: 0, abrir: 0 }; POSES.uso.abrir = 0; }
    const estado = { k: 1, giro: 0, velGiro: 0, abrir: 1, desmontar: 0, recuo: 0 };
    const atual = { q: qInteiro.clone(), off: new THREE.Vector3(...centro).negate(), pos: new THREE.Vector3() };
    const de = { q: atual.q.clone(), off: atual.off.clone(), pos: atual.pos.clone() };
    const para = { q: atual.q.clone(), off: atual.off.clone(), pos: atual.pos.clone() };
    let apontado = null;
    const anim = F.anim.animador(estado);
    const ancoraP = (nome) => (nome === 'B' && pontas.B ? pontas.B.p : nome === 'A' ? pontas.A.p : centro);
    function pose(p, o = {}) {
      const st = typeof p === 'string' ? POSES[p] : p;
      if (!st) throw new Error(`[acervo] ${preset}: pose "${p}" não existe (${Object.keys(POSES).join(', ')})`);
      if (typeof p === 'string') apontado = null;
      anim.limpar();
      de.q.copy(atual.q); de.off.copy(atual.off); de.pos.copy(atual.pos);
      if (st.q) para.q.copy(st.q);
      para.off.set(...ancoraP(st.ancora || 'centro')).negate();
      para.pos.set(...(st.pos || [0, 0, 0]));
      if (st.velGiro !== undefined) estado.velGiro = st.velGiro;
      const dur = o.instantaneo ? 0 : (o.duracao || 1.3);
      if (o.instantaneo) {
        estado.k = 1; if (!estado.velGiro) estado.giro = 0;
        ['abrir', 'desmontar', 'recuo'].forEach((c) => { if (st[c] !== undefined) estado[c] = st[c]; });
        aplicar(); return 0;
      }
      estado.k = 0; anim.para('k', 1, 0, dur);
      if (!estado.velGiro) anim.para('giro', Math.round(estado.giro / (2 * Math.PI)) * 2 * Math.PI, 0, dur);
      ['abrir', 'desmontar', 'recuo'].forEach((c) => { if (st[c] !== undefined && st[c] !== estado[c]) anim.para(c, st[c], c === 'desmontar' ? 0.2 : 0, dur * (c === 'desmontar' ? 1.4 : 1)); });
      return dur * (st.desmontar !== undefined && st.desmontar !== estado.desmontar ? 1.6 : 1);
    }
    // a ponta ativa (A, ou B com { ponta: 'B' }) encosta em `ponto` (coordenadas do PAI do grupo:
    // pendure o grupo no hospedeiro, ex.: dente.modelo), apontando na `direcao`; o cabo vai para o
    // lado de `cabo` (vetor; padrão +y); `rolar` gira mais em volta da direção; `recuo` (mm) afasta
    // ao longo de −direcao (animável: pose({ recuo }) ou apontar de novo).
    function apontar(ponto, direcao, o = {}) {
      if (!ponto) { apontado = null; return pose('inteiro', o); }
      const tip = o.ponta === 'B' && pontas.B ? pontas.B : pontas.A;
      const d = norm(direcao);
      const q = quatPara(tip, d, o.cabo || [0, 1, 0], o.rolar || 0);
      apontado = { ponto: ponto.slice(), direcao: d, ponta: o.ponta === 'B' ? 'B' : 'A' };
      const st = { q, ancora: apontado.ponta, pos: ponto, velGiro: 0, recuo: o.recuo ?? 0, abrir: o.abrir ?? 0, desmontar: 0 };
      return pose(st, o);
    }
    function atualizar(dt) {
      anim.passo(dt);
      if (!anim.restante() || estado.velGiro) estado.giro += dt * estado.velGiro;
      aplicar();
    }
    const qTmp = new THREE.Quaternion();
    function aplicar() {
      const k = F.anim.ease(estado.k);
      atual.q.copy(qTmp.copy(de.q).slerp(para.q, k));
      atual.off.lerpVectors(de.off, para.off, k);
      atual.pos.lerpVectors(de.pos, para.pos, k);
      orient.quaternion.copy(atual.q);
      modelo.position.copy(atual.off);
      pivo.position.copy(atual.pos);
      if (apontado && estado.recuo) pivo.position.addScaledVector(new THREE.Vector3(...apontado.direcao), -estado.recuo);
      pivo.rotation.set(0, estado.giro, 0);
      if (pernas) pernas.abrir(estado.abrir);
      if (gCabeca) {
        // desmontar: a cabeça desrosqueia (gira em volta do eixo do cabo) e sai para −y
        const u = F.anim.ease(estado.desmontar);
        gCabeca.position.y = -u * 9; gCabeca.rotation.y = u * 6 * Math.PI;
      }
    }
    aplicar();
    // ao fim de pose(), o alvo vira o "de" da próxima (sem salto)
    const fixar = () => { if (estado.k >= 1) { de.q.copy(para.q); de.off.copy(para.off); de.pos.copy(para.pos); } };

    function enquadramento(nome) {
      const st = POSES[nome] || POSES.inteiro;
      const q = st.q || qInteiro;
      const anc = ancoraP(st.ancora || 'centro');
      if (nome === 'ponta' || nome === 'pontaB') return { alvo: mul(norm(dirPonta), -0.4 * detalhe), raio: detalhe };
      if (nome === 'uso') { const v = new THREE.Vector3(...sub(centro, anc)).applyQuaternion(q).multiplyScalar(0.55); return { alvo: v.toArray(), raio: raioInteiro * 0.62 }; }
      return { alvo: [0, 0, 0], raio: raioInteiro * 0.92 };
    }
    function dispose() { F.dispor(grupo); if (refl) refl.dispose(); }

    let tri0 = 0;
    grupo.traverse((m) => { if (m.isMesh) tri0 += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; });
    const medidas = medidasDe(preset, P, ext);
    const objeto = {
      id: preset, grupo, pivo, orient, modelo, partes, materiais, ancoras, poses: POSES, estado, pose, atualizar: (dt) => { atualizar(dt); fixar(); }, aplicar, enquadramento, dispose, apontar,
      pontas, centro, medidas, preset, presetDados: P, reflexo: refl, extra: ext,
      grupos: { cabeca: gCabeca, pernas: pernas ? pernas.grupos : null },
      info: { triangulos: Math.round(tri0), ms: Math.round((typeof performance !== 'undefined' ? performance : Date).now() - t0), reflexo: ext.reflexo || null },
      ocupado: () => anim.restante(),
    };
    return objeto;
  }

  // ---------------------------------------------------------------- pinça clínica (College tipo 1)
  // ISO 15098-3:2000, tabela 1: l = 150 ± 5, b1 = 1,3 ± 0,2 (largura a 3 mm da ponta), b2 = 1,1 ± 0,2
  // (espessura idem), b3 = 10 ± 1 (lâmina: da ponta ao vértice do ângulo), h1 = 8 ± 1, α = 40° ± 5;
  // cabo serrilhado, pino-guia, pontas serrilhadas ou lisas. Coordenadas: eixo da pinça = +y, pontas
  // perto de y = 0 e fim (solda) em y = l; as lâminas dobram para −x (as duas, empilhadas em x).
  function pinca(THREE, N, Q, materiais, malha, ancora, modelo) {
    const ALFA = 40 * GRAU; const B2 = 1.1; const B1 = 1.3; const LB3 = 10; const RB = 2.0; const L = 150;
    const Lb = LB3 - RB * Math.tan((ALFA - 4 * GRAU) / 2) - 0.45;   // reto da lâmina: b3 (da ponta ao vértice com a haste convergente) medido na malha = 10
    const avanco = RB * Math.sin(ALFA) + Lb * Math.cos(ALFA);
    // A dobra das lâminas fica no plano da FACE LARGA (x–y); as pernas se empilham e fecham na direção
    // da espessura (B = −z), como nas fotos de produto (a face larga serrilhada à vista, a dobra no
    // mesmo plano, o pino-guia visto de topo). espessura (htD) e largura (hwD) por distância à ponta d
    const htD = N.sdf.perfil([[0, B2 / 2], [12, B2 / 2], [22, 0.72], [140, 0.75], [150, 0.75]], 0.02);
    const hwD = N.sdf.perfil([[0, B1 / 2 * 0.86], [3, B1 / 2], [9, 0.85], [20, 1.9], [36, 3.2], [128, 3.2], [146, 2.6], [150, 2.3]], 0.02);
    // folga entre as pernas fechadas (0 nas lâminas e na solda)
    const folga = (d) => 0.9 * smoothstep(24, 48, d) * (1 - smoothstep(128, 143, d));
    const grupos = {}; const pontas = {};
    let Ls = L - avanco - 0.5;
    let geos = null;
    const construir = () => {
      // a haste converge 4° para o lado da dobra nos últimos ~22 mm antes da lâmina (fotos de produto);
      // com b3 = 10 e α = 40° a lâmina sozinha dá h1 ≈ 6,4 mm: o resto do h1 = 8 vem daqui
      const BETA = 4 * GRAU;
      const cam = caminho([{ reto: Ls - 22 - 1.05 - 6, marco: 'haste' }, { curva: BETA, raio: 20 }, { reto: 22 - 6 }, { reto: 6, h: Q.h * 0.5 }, { curva: ALFA - BETA, raio: RB, marco: 'cotovelo', h: Q.h * 0.5 }, { reto: Lb, h: Q.h * 0.4 }], Q.h, { p: [0, L, 0], t: [0, -1, 0], n: [-1, 0, 0] });
      const Lt = cam.comprimento;
      const perna = (sinal) => varrer(THREE, cam, {
        voltas: Q.voltas + 8, capK: 6,
        // ht = meia-largura (no plano da dobra, N), hw = meia-espessura (B); db empilha as pernas em B
        secao: (s) => { const d = Lt - s; const e2 = htD(d); return { ht: hwD(d), hw: e2, e: 4, db: sinal * (e2 + folga(d)) }; },
        // sinal −1 = perna de cima (+z); +1 = de baixo (−z). Face de fora: b·sinal > 0 (serrilha do cabo);
        // face de dentro: b·sinal < 0 (dentes das pontas)
        mod: (s, ct, st, a, b) => {
          const d = Lt - s; let k = 1;
          const ladoFora = Math.max(0, st * sinal); const ladoDentro = Math.max(0, -st * sinal);
          // serrilha do cabo entre 52 e 87 mm da ponta (foto de produto de pinça College de 15 cm; referencias.md)
          if (d > 52 && d < 87) k += 0.24 * Math.pow(ladoFora, 4) * smoothstep(52, 53, d) * (1 - smoothstep(86, 87, d)) * (smoothstep(0.25, 0.5, tri(d / 1.1)) - 0.5);
          if (d > 0.4 && d < 5) k += 0.16 * Math.pow(ladoDentro, 6) * (1 - smoothstep(4.5, 5, d)) * (tri(d / 0.38) - 0.5);
          return [a, b * k];
        },
        fim: { tipo: 'esfera' }, inicio: { tipo: 'esfera' },
      });
      return { cam, Lt, sup: perna(-1), inf: perna(1) };
    };
    for (let it = 0; it < 3; it++) {
      geos = construir();
      const bb = new THREE.Box3();
      geos.sup.computeBoundingBox(); geos.inf.computeBoundingBox();
      bb.copy(geos.sup.boundingBox).union(geos.inf.boundingBox);
      const comp = bb.max.y - bb.min.y;
      if (Math.abs(comp - L) < 0.01) break;
      Ls += L - comp;
    }
    // pernas giram em volta da solda (y = L)
    const pernaGrupo = (nome) => { const g = new THREE.Group(); g.name = nome; g.position.set(0, L, 0); modelo.add(g); const m = new THREE.Group(); m.position.set(0, -L, 0); g.add(m); grupos[nome] = g; return m; };
    const gs = pernaGrupo('pernaSup'); const gi = pernaGrupo('pernaInf');
    malha(geos.sup, materiais.pinca, 'pernaSup', gs);
    malha(geos.inf, materiais.pincaB, 'pernaInf', gi);
    // pino-guia: na perna de cima, atravessando a folga até dentro da de baixo
    const cam = geos.cam; const Lt = geos.Lt;
    const iPino = cam.S.findIndex((s) => Lt - s < 47);   // pino-guia a ~47 mm da ponta (foto de produto)
    const pP = cam.P[iPino];
    const pinoG = G2pino(THREE, 0.6, 2 * (0.9 + 0.75) + 2 * 2.6 + 0.5);   // atravessa a perna de baixo mesmo aberta
    const pino = malha(pinoG, materiais.pino, 'pino', gs);
    pino.position.set(pP[0], pP[1], pP[2]);
    // tampa de solda: um disco liso no fim (as duas pernas unidas)
    // âncoras
    const i1 = cam.P.length - 1; const T1 = cam.T[i1];
    const tipC = add(cam.P[i1], mul(T1, B2 / 2));
    ancora('pontas', tipC);
    ancora('ponta', tipC);
    ancora('serrilha', [cam.P[cam.S.findIndex((s) => Lt - s < 70)][0], cam.P[cam.S.findIndex((s) => Lt - s < 70)][1], 2.5], gs);
    ancora('pino', [pP[0], pP[1], 2.6], gs);
    ancora('cotovelo', cam.marcos.cotovelo.p);
    ancora('solda', [0, L, 0]);
    pontas.A = { p: tipC, t: T1, n: cam.N[i1], caminho: cam, comprimento: Lt, raio: () => B2 / 2 };
    // abertura: cada perna gira em volta da solda; abrir = 1 → ~8 mm entre as pontas
    const PHI = Math.atan2(4, L);
    const abrir = (u) => { grupos.pernaSup.rotation.x = -PHI * u; grupos.pernaInf.rotation.x = PHI * u; };
    abrir(1);
    return { pontas, grupos, abrir, comprimento: L, Ls, Lb, alfa: ALFA };
  }
  // pino-guia: cilindro de torno com cabeças arredondadas, eixo z (a direção em que as pernas fecham)
  function G2pino(THREE, r, comp) {
    const F = A.familias.instrumentos;
    const p = F.geo.arredondar([[0, 0], [r, 0, 0.25], [r, comp, 0.3], [0, comp]], 5);
    const g = F.geo.revolucao(THREE, p, { n: 32 });
    g.rotateX(Math.PI / 2);   // eixo +y → +z
    g.translate(0, 0, 1.65 - comp);   // do meio da perna de cima (z = +1,65) para −z, atravessando a de baixo
    return g;
  }

  A.objetos[ID] = {
    id: ID,
    nome: 'Instrumental clínico de mão (gerador: cabo, haste e ponta ativa)',
    presets: PRESETS, fontes: FONTE, paresCalcador: PARES_CALCADOR, colheres: COLHERES,
    criar: (THREE, opts = {}) => gerar(THREE, opts, opts.preset || 'sonda-endodontica'),
    // convenção de objeto-gerador (ferramentas/novo-objeto.mjs --base): gerar(THREE, opts, preset)
    gerar,
    util: { caminho, varrer, refletor },
  };
})(typeof window !== 'undefined' ? window : globalThis);
