/* Slidex · acervo 3D · seringa-carpule — seringa carpule com aspiração (arpão), tubete de vidro de
   1,8 mL e agulha gengival descartável (longa 32 mm / curta 20 mm; 27 G / 30 G).

   Script clássico (abre do disco, sem rede). Precisa de acervo/materiais/instrumentos.js antes;
   usa acervo/nucleo/nucleo.js (malha do corpo, campo de distância) — obrigatório.

     const s = SlidexAcervo.objetos['seringa-carpule'].criar(THREE, { qualidade: 'ultra', agulha: 'longa', calibre: 27 });
     scene.add(s.grupo);
     s.pose('aspirando');   // montada, explodida, carregando, aspirando, agulhas
     onFrame((t, now, dt) => s.atualizar(dt));

   API comum do acervo: { grupo, partes, poses, materiais, pose(), atualizar(dt), dispose(), info,
   medidas, ancoras, estado, enquadramento(pose) → { alvo, raio } }.

   Coordenadas do modelo (antes de centralizar): mm, EIXO DA SERINGA = +x (agulha para +x), +y para
   cima, a JANELA de carga voltada para +z (a câmera de frente vê o tubete). O grupo é
   centralizado no meio do conjunto montado.

   FORMA (o que é norma e o que é forma desenhada: ficha.md):
   - tubete: cilindro de vidro pela ISO 11040-1 (Ø ext. 8,65, Ø int. 6,85, comprimento 62,4 mm,
     gargalo Ø 5,5, colar Ø 7,15, boca Ø 3,15), selo de alumínio cravado no colar, diafragma, êmbolo
     de borracha com três anéis de vedação; a coluna de solução (do êmbolo ao gargalo) é conferida
     pelo volume (~1,8 mL).
   - agulha: cânula pela ISO 9626 (27 G: Ø 0,40–0,42; 30 G: Ø 0,298–0,320; parede normal), bisel
     na ponta e ponta traseira (fura o diafragma), canhão rosqueado com a cor da ISO 6009.
   - seringa: corpo de aço com janela de carga (frente) e visor (trás), empunhadura de duas asas,
     bico rosqueado; haste com ARPÃO (crava no êmbolo) e anel de polegar. Corpo = campo de distância
     (concordâncias e bordas da janela arredondadas); o resto, peças de torno. */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  const clamp = (x, a, b) => (x < a ? a : x > b ? b : x);
  const mix = (a, b, t) => a + (b - a) * t;
  const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

  // ---------------------------------------------------------------- medidas
  const TUBETE = {   // ISO 11040-1:2015, figura 1 (cilindro de vidro 1,7/1,8 mL)
    comprimento: 62.4, diamExt: 8.65, diamInt: 6.85, colar: 7.15, gargalo: 5.5, boca: 3.15, alturaColar: 2.9, gargaloComp: 5.0,
  };
  const AGULHAS = {  // ISO 9626:2016 (tubo de aço para agulhas): Ø externo mín–máx e Ø interno mín (parede normal, RW)
    27: { ext: [0.400, 0.420], intMin: 0.184 },
    30: { ext: [0.298, 0.320], intMin: 0.133 },
  };
  const COMPRIMENTOS = { longa: 32, curta: 20 };   // comprimentos usuais da cânula (Malamed) — não é número de norma
  const QUALIDADES = { ultra: { passo: 0.12, volta: 128 }, padrao: { passo: 0.2, volta: 80 }, rascunho: { passo: 0.3, volta: 48 } };

  // posições ao longo do eixo (mm, modelo)
  const XC0 = 1.2;                 // boca aberta do tubete (lado do êmbolo)
  const RI = 4.7; const RE = 5.6;  // corpo: raio interno/externo
  const XF = 64.3;                 // face interna da parede da frente
  const XB = 68.3;                 // começo do bico rosqueado
  const XH = 68.6;                 // traseira do canhão da agulha (montada)

  function rrect(u, v, a, b, r) { const qx = Math.abs(u) - a + r; const qy = Math.abs(v) - b + r; return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r; }
  const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * 0.25; };
  const smax = (a, b, k) => -smin(-a, -b, k);
  const JANELA = { x0: 1.4, x1: 61.4, meiaAbertura: (72 * Math.PI) / 180, raio: 3.0 };
  const VISOR = { x0: 8, x1: 54, meiaAbertura: (21 * Math.PI) / 180, raio: 1.8 };
  // Corpo da seringa (campo de distância, eixo x): tubo com janela e visor, parede da frente com
  // cone para o bico, empunhadura de duas asas na traseira, furo da haste e frisos decorativos.
  function campoCorpo(x, y, z, out) {
    const r = Math.hypot(y, z);
    const Rm = (RI + RE) / 2;
    let d = Math.max(Math.abs(r - Rm) - (RE - RI) / 2, -0.6 - x, x - XF - 0.2);
    const frente = Math.max(r - RE, Math.abs(x - (XF + 1.2)) - 1.2);
    d = smin(d, frente, 0.6);
    const cone = Math.max(r - mix(RE, 2.6, clamp((x - (XF + 2.2)) / 1.9, 0, 1)), XF + 1.6 - x, x - (XB + 0.25));
    d = smin(d, cone, 0.7);
    // janela (frente, +z) e visor (trás, −z), na casca: u = θ·Rm
    if (r > 1.2) {
      const th = Math.atan2(y, z);
      const jan = rrect(th * Rm, x - (JANELA.x0 + JANELA.x1) / 2, JANELA.meiaAbertura * Rm, (JANELA.x1 - JANELA.x0) / 2, JANELA.raio);
      const th2 = Math.atan2(y, -z);
      const vis = rrect(th2 * Rm, x - (VISOR.x0 + VISOR.x1) / 2, VISOR.meiaAbertura * Rm, (VISOR.x1 - VISOR.x0) / 2, VISOR.raio);
      d = smax(d, -Math.min(jan, vis), 0.42);
    }
    // frisos (dois anéis rasos) no colar da frente
    if (x > JANELA.x1 && x < XF + 0.5 && r > RE - 0.5) {
      [62.4, 63.4].forEach((xc) => { d = smax(d, -Math.max(Math.abs(x - xc) - 0.17, RE - 0.14 - r), 0.08); });
    }
    // empunhadura: placa de duas asas (contorno em y–z), bordas arredondadas, apoio dos dedos côncavo
    if (x < 1.5) {
      const asa = rrect(y, z, 15.2, 2.8, 2.6);
      const cubo = r - 6.4;
      const forma = smin(asa, cubo, 2.2);
      const frenteAsa = -0.5 - 0.7 * smoothstep(5, 14, Math.abs(y));   // apoio côncavo (dedos)
      const meio = (frenteAsa + -4.7) / 2; const meia = (frenteAsa - -4.7) / 2;
      const rr = 0.95;
      const qx = forma + rr; const qy = Math.abs(x - meio) - meia + rr;
      const placa = Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - rr;
      d = smin(d, placa, 0.9);
    }
    // furos: haste (traseira) e canal da agulha (frente)
    if (x < 0.8) d = smax(d, -(r - 1.75), 0.25);
    if (x > XF - 0.5) d = Math.max(d, -(r - 0.5));
    out[0] = d;
    return out;
  }
  const CAIXA_CORPO = { min: [-5.8, -16.6, -7.2], max: [XB + 0.6, 16.6, 7.2] };

  function criar(THREE, opts = {}) {
    const F = A.familias && A.familias.instrumentos;
    if (!F) throw new Error('[acervo] seringa-carpule: carregue acervo/materiais/instrumentos.js antes.');
    if (!A.nucleo) throw new Error('[acervo] seringa-carpule: carregue acervo/nucleo/nucleo.js antes.');
    const G = F.geo; const MI = F.materiais;
    const q = QUALIDADES[opts.qualidade] || QUALIDADES.padrao;
    const t0 = performance.now();
    const O = { agulha: 'longa', calibre: 27, ...opts };
    const alt = { agulha: O.agulha === 'longa' ? 'curta' : 'longa', calibre: O.calibre === 27 ? 30 : 27 };

    // ------------------------------------------------ materiais (um por parte)
    const materiais = {
      corpo: MI.acoInox(THREE), haste: MI.acoInox(THREE, { brilho: 'polido' }), arpao: MI.acoInox(THREE, { brilho: 'polido' }),
      anel: MI.acoInox(THREE), bico: MI.acoInox(THREE),
      vidro: MI.vidroTubete(THREE), rolha: MI.borrachaEmbolo(THREE, { cor: O.corEmbolo || '#3a4150' }), selo: MI.aluminio(THREE, { cor: O.corSelo || '#c9cdd3' }),
      diafragma: MI.diafragma(THREE), sangue: MI.sangue(THREE),
      canula: MI.acoInox(THREE, { brilho: 'polido' }),
      canhao: MI.plastico(THREE, { cor: F.coresIsoAgulha[O.calibre] || '#8b9096', roughness: 0.4 }),
      canhaoAlt: MI.plastico(THREE, { cor: F.coresIsoAgulha[alt.calibre] || '#f0c419', roughness: 0.4 }),
    };
    const rotX = (g) => { g.rotateZ(-Math.PI / 2); return g; };   // peça de torno (eixo y) → eixo x
    const malha = (g, mat, nome, pai) => { const o = new THREE.Mesh(g, mat); o.name = nome; o.castShadow = true; o.receiveShadow = true; pai.add(o); return o; };
    const partes = {};

    // ------------------------------------------------ hierarquia
    const grupo = new THREE.Group(); grupo.name = 'seringa-carpule';
    const pivo = new THREE.Group(); grupo.add(pivo);
    const CENTRO_X = 23;
    const modelo = new THREE.Group(); modelo.position.x = -CENTRO_X; pivo.add(modelo);
    const gSeringa = new THREE.Group(); gSeringa.name = 'seringa'; modelo.add(gSeringa);
    const gEmbolo = new THREE.Group(); gEmbolo.name = 'haste'; gSeringa.add(gEmbolo);
    const gTubete = new THREE.Group(); gTubete.name = 'tubete'; modelo.add(gTubete);
    const gRolha = new THREE.Group(); gRolha.name = 'rolha'; gTubete.add(gRolha);
    const gAgulha = new THREE.Group(); gAgulha.name = 'agulha'; modelo.add(gAgulha);
    const gAgulhaAlt = new THREE.Group(); gAgulhaAlt.name = 'agulha-alternativa'; modelo.add(gAgulhaAlt);

    // ------------------------------------------------ corpo (campo de distância)
    const res = A.nucleo.malhar(campoCorpo, 1, CAIXA_CORPO, opts.passo || q.passo, { campos: [0] });
    partes.corpo = malha(A.nucleo.geometria(THREE, res.malhas[0]), materiais.corpo, 'corpo', gSeringa);
    // bico rosqueado (rosca de passo 0,6 mm, filete triangular) com o canal da agulha
    const tri = (v) => 1 - 2 * Math.abs(v - Math.floor(v) - 0.5);
    const bicoP = G.arredondar([[0.5, 0], [2.45, 0], [2.45, 0.5, 0.1], [2.1, 0.8, 0.05], [2.1, 4.9, 0.1], [1.75, 5.5, 0.2], [0.5, 5.5, 0.1], [0.5, 0]], 4);
    partes.bico = malha(rotX(G.revolucao(THREE, bicoP, { n: q.volta * 2, densificar: 0.05, mod: (th, y, r) => (y > 0.9 && y < 4.85 && r > 2.0 ? r + 0.2 * Math.pow(tri(y / 0.6 - th / (2 * Math.PI)), 1.2) * smoothstep(0.9, 1.3, y) * (1 - smoothstep(4.5, 4.85, y)) : r) })), materiais.bico, 'bico', gSeringa);
    partes.bico.position.x = XB;

    // haste do êmbolo: arpão (crava no êmbolo de borracha), haste, colar e anel de polegar
    // origem do grupo = base do arpão (encosta na traseira do êmbolo do tubete quando engatado)
    {
      const arpao = G.arredondar([[0, -0.35], [1.35, -0.35, 0.15], [1.35, 0, 0.1], [0.5, 0.05], [0.5, 0.55, 0.05], [0.95, 0.75, 0.05], [0.42, 1.55], [0.38, 1.7, 0.05], [0.72, 1.85, 0.05], [0.06, 2.95, 0.04], [0, 3.0]], 4);
      partes.arpao = malha(rotX(G.revolucao(THREE, arpao, { n: q.volta })), materiais.arpao, 'arpao', gEmbolo);
      const haste = G.arredondar([[0, -46.5], [1.45, -46.5, 0.3], [1.45, -6.2, 0.1], [1.6, -6.0, 0.2], [1.6, -5.0, 0.2], [1.45, -4.8, 0.1], [1.45, -0.35], [0, -0.3]], 4);
      partes.haste = malha(rotX(G.revolucao(THREE, haste, { n: q.volta, densificar: 2 })), materiais.haste, 'haste', gEmbolo);
      // anel de polegar: toro achatado (seção elíptica) no plano x–y, preso à haste por um pescoço
      const RA = 9.2;
      const anelG = new THREE.TorusGeometry(RA, 1.75, 40, q.volta * 2);
      anelG.scale(1, 1, 1.35);
      partes.anel = malha(anelG, materiais.anel, 'anel', gEmbolo);
      partes.anel.position.x = -46.5 - RA - 0.6;
      const pesc = G.arredondar([[0, -0.2], [1.9, -0.2, 0.3], [1.55, 1.6, 0.4], [1.45, 2.3], [0, 2.3]], 5);
      const pg = rotX(G.revolucao(THREE, pesc, { n: q.volta }));
      partes.pescoco = malha(pg, materiais.anel, 'pescoco', gEmbolo);
      partes.pescoco.position.x = -46.5 - 2.1;
    }

    // ------------------------------------------------ tubete (coordenadas locais: x = 0 na boca aberta)
    const T = TUBETE;
    const ro = T.diamExt / 2; const ri = T.diamInt / 2; const rCol = T.colar / 2; const rGar = T.gargalo / 2; const rBoca = T.boca / 2;
    const yCol = T.comprimento - T.alturaColar; const yGar = T.comprimento - T.gargaloComp;
    // vidro + solução como um só sólido transparente (o cilindro cheio é uma lente)
    const vidroP = G.arredondar([[0, 0], [ro, 0, 0.22], [ro, yGar - 2.3, 1.9], [rGar, yGar, 0.9], [rGar, yCol - 0.35, 0.45], [rCol, yCol, 0.3], [rCol, T.comprimento, 0.3], [0, T.comprimento]], 8);
    partes.vidro = malha(rotX(G.revolucao(THREE, vidroP, { n: q.volta, densificar: 1.5 })), materiais.vidro, 'vidro', gTubete);
    partes.vidro.castShadow = false;
    // selo de alumínio (casca cravada sob o colar, furo central) e diafragma
    const xS = T.comprimento;
    const seloP = G.arredondar([[rGar + 0.2, yCol - 0.32], [rCol + 0.25, yCol - 0.05, 0.12], [rCol + 0.25, xS + 0.55, 0.22], [1.65, xS + 0.55, 0.1], [1.65, xS + 0.3, 0.05], [rCol + 0.02, xS + 0.3, 0.05], [rCol + 0.02, yCol + 0.15], [rGar + 0.2, yCol - 0.1, 0.05], [rGar + 0.2, yCol - 0.32]], 4);
    partes.selo = malha(rotX(G.revolucao(THREE, seloP, { n: q.volta })), materiais.selo, 'selo', gTubete);
    const diaP = G.arredondar([[0, xS + 0.42], [1.66, xS + 0.36, 0.05], [rCol, xS + 0.3], [rCol, xS], [0, xS]], 4);
    partes.diafragma = malha(rotX(G.revolucao(THREE, diaP, { n: q.volta })), materiais.diafragma, 'diafragma', gTubete);
    const COMP_TUBETE = xS + 0.55;
    // êmbolo de borracha: três anéis de vedação, recuado ~1,2 mm na boca
    const XR = 1.2;
    const rolhaP = G.arredondar([[0, 0.12], [ri - 0.35, 0, 0.25], [ri, 0.5, 0.2], [ri, 1.5, 0.2], [ri - 0.14, 1.9, 0.2], [ri - 0.14, 2.9, 0.2], [ri, 3.3, 0.2], [ri, 4.3, 0.2], [ri - 0.14, 4.7, 0.2], [ri - 0.14, 5.9, 0.2], [ri, 6.3, 0.2], [ri, 7.3, 0.25], [ri - 0.45, 7.8, 0.2], [0, 7.95]], 5);
    partes.rolha = malha(rotX(G.revolucao(THREE, rolhaP, { n: q.volta })), materiais.rolha, 'rolha', gRolha);
    gRolha.position.x = XR;
    // volume da solução (do êmbolo até o fim do gargalo), pelo perfil interno: conferência de 1,8 mL
    const volume = (() => {
      const rInt = (x) => (x < yGar - 2.3 ? ri : x < yGar ? mix(ri, rBoca, (x - (yGar - 2.3)) / 2.3) : rBoca);
      let v = 0; const dx = 0.01; for (let x = XR + 7.95; x < T.comprimento; x += dx) v += Math.PI * rInt(x) ** 2 * dx;
      return v / 1000;
    })();
    gTubete.position.x = XC0;

    // ------------------------------------------------ agulha (local: x = 0 na traseira do canhão)
    function canula(x0, x1, rExt, rInt, alfa, n) {
      // tubo com bisel na ponta (x1, ponta em −y) e ponta traseira em bisel (x0)
      const bl = (2 * rExt) / Math.tan(alfa);
      const xs = [];
      const dens = (a, b, k) => { for (let i = 0; i <= k; i++) xs.push(a + ((b - a) * i) / k); };
      dens(x0, x0 + bl * 1.05, 24); dens(x0 + bl * 1.05 + 0.5, x1 - bl * 1.05 - 0.5, Math.max(2, Math.ceil((x1 - x0) / 3))); dens(x1 - bl * 1.05, x1, 24);
      const ct = 1 / Math.tan(alfa);
      const frente = (y) => x1 - (y + rExt) * ct; const tras = (y) => x0 + (y + rExt) * ct;
      const pos = []; const nor = []; const uv = []; const idx = [];
      const camada = (r, sinal) => {
        const base = pos.length / 3;
        xs.forEach((x, i) => {
          for (let j = 0; j <= n; j++) {
            const th = (j / n) * Math.PI * 2; const y = r * Math.cos(th); const z = r * Math.sin(th);
            pos.push(clamp(x, tras(y), frente(y)), y, z); nor.push(0, sinal * Math.cos(th), sinal * Math.sin(th)); uv.push(j / n, x);
          }
        });
        for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < n; j++) {
          const a = base + i * (n + 1) + j; const b = a + 1; const c = a + n + 1; const d = c + 1;
          idx.push(a, b, c, b, d, c);
        }
        return base;
      };
      const bExt = camada(rExt, 1); const bInt = camada(rInt, -1);
      // faces do bisel (coroa elíptica no plano), frente e trás
      const face = (iRing, nx, ny) => {
        const l = Math.hypot(nx, ny); const base = pos.length / 3;
        [bExt, bInt].forEach((b) => { for (let j = 0; j <= n; j++) { const k = b + iRing * (n + 1) + j; pos.push(pos[3 * k], pos[3 * k + 1], pos[3 * k + 2]); nor.push(nx / l, ny / l, 0); uv.push(j / n, 0); } });
        for (let j = 0; j < n; j++) { const a = base + j; const b = a + 1; const c = base + n + 1 + j; const d = c + 1; idx.push(a, b, c, b, d, c); }
      };
      face(xs.length - 1, 1, ct); face(0, -1, ct);
      const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      g.setIndex(idx);
      corrigirOrientacao(g);
      g.computeBoundingSphere();
      return g;
    }
    function agulha(pai, tipo, calibre, matCanhao, sufixo) {
      const comp = COMPRIMENTOS[tipo] || 32;
      const ag = AGULHAS[calibre] || AGULHAS[27];
      const rExt = (ag.ext[0] + ag.ext[1]) / 4; const rInt = Math.max(ag.intMin / 2, rExt * 0.48);
      // canhão: saia com estrias de empunhadura e rosca interna, cone até a cânula
      const LCH = 9.2;
      const canhaoP = G.arredondar([[0.24, 5.8], [2.32, 5.8, 0.1], [2.32, 0.2], [2.62, 0, 0.08], [3.25, 0.05, 0.3], [3.3, 5.3, 0.4], [2.95, 5.9, 0.3], [1.35, LCH - 0.6, 0.6], [0.78, LCH, 0.25], [0.24, LCH + 0.08]], 5);
      const m = (th, y, r) => {
        if (r > 3.0 && y > 0.5 && y < 5.0) return r + 0.22 * Math.pow(Math.max(0, Math.cos(10 * th)), 6) * smoothstep(0.5, 1.0, y) * (1 - smoothstep(4.5, 5.0, y));
        if (r < 2.4 && r > 2.2 && y > 0.4 && y < 5.5) return r - 0.15 * tri(y / 0.6 - th / (2 * Math.PI));
        return r;
      };
      const ch = malha(rotX(G.revolucao(THREE, canhaoP, { n: q.volta * 2, densificar: 0.08, mod: m })), matCanhao, `canhao${sufixo}`, pai);
      const ALFA = (15 * Math.PI) / 180;
      const can = malha(canula(-6.8, LCH + comp, rExt, rInt, ALFA, Math.max(24, q.volta / 4)), materiais.canula, `canula${sufixo}`, pai);
      return { canhao: ch, canula: can, comp, rExt, rInt, LCH, ponta: LCH + comp };
    }
    const AG = agulha(gAgulha, O.agulha, O.calibre, materiais.canhao, '');
    partes.canhao = AG.canhao; partes.canula = AG.canula;
    const AG2 = agulha(gAgulhaAlt, alt.agulha, alt.calibre, materiais.canhaoAlt, 'Alt');
    partes.canhaoAlt = AG2.canhao; partes.canulaAlt = AG2.canula;
    gAgulha.position.x = XH;

    // ------------------------------------------------ refluxo (fios de sangue dentro do tubete)
    // nascem na ponta traseira da agulha (dentro do gargalo) e entram na solução, enrolando.
    const xBoca = XH - 6.8 - XC0;   // ponta traseira, em coordenadas do tubete
    const FIOS = [
      { comp: 21, fase: 0.0, a: 1.3, b: 1.0, r: 0.27 }, { comp: 16, fase: 2.1, a: 1.8, b: 1.5, r: 0.2 }, { comp: 12, fase: 4.0, a: 2.1, b: 1.3, r: 0.16 },
      { comp: 9, fase: 5.3, a: 1.4, b: 2.0, r: 0.13 },
    ];
    const gSangue = new THREE.Group(); gSangue.name = 'refluxo'; gTubete.add(gSangue);
    const rMax = (x) => (x > yGar ? rBoca - 0.25 : x > yGar - 2.3 ? mix(ri, rBoca, (x - (yGar - 2.3)) / 2.3) - 0.3 : ri - 0.45);
    const fioPontos = (f, u) => {
      const L = f.comp * u; const n = Math.max(3, Math.round(L / 0.12)); const pts = [];
      for (let i = 0; i <= n; i++) {
        const s = (L * i) / n;
        const x = xBoca - s;
        const abre = smoothstep(0.5, 6, s);
        let y = (f.a * Math.sin(s * 0.42 + f.fase) * abre - 0.05) * (0.4 + 0.6 * abre);
        let z = f.b * Math.cos(s * 0.36 + f.fase * 1.3) * abre * (0.4 + 0.6 * abre) - f.b * abre * Math.cos(f.fase * 1.3) * 0.3;
        const lim = rMax(x); const rr = Math.hypot(y, z); if (rr > lim) { y *= lim / rr; z *= lim / rr; }
        pts.push([x, y, z]);
      }
      return pts;
    };
    const fios = FIOS.map((f, i) => { const m = new THREE.Mesh(new THREE.BufferGeometry(), materiais.sangue); m.name = `refluxo${i}`; m.visible = false; gSangue.add(m); return { f, m, u: -1 }; });
    partes.refluxo = gSangue;
    function desenharRefluxo(u) {
      fios.forEach((fo, i) => {
        const ui = clamp(u * 1.25 - i * 0.12, 0, 1);
        if (Math.abs(ui - fo.u) < 0.004) return;
        fo.u = ui;
        fo.m.visible = ui > 0.01;
        if (!fo.m.visible) return;
        const pts = fioPontos(fo.f, ui);
        const g = G.tubo(THREE, pts, (t) => fo.f.r * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, t * 1.15)) ** 0.6) * (1 - smoothstep(0.85, 1, t) * 0.7), { n: 10 });
        fo.m.geometry.dispose(); fo.m.geometry = g;
      });
    }

    // ------------------------------------------------ âncoras
    const ancoras = {};
    const ancora = (nome, p, pai) => { const o = new THREE.Object3D(); o.name = `ancora-${nome}`; o.position.set(...p); pai.add(o); ancoras[nome] = o; return o; };
    ancora('corpo', [32, RE, 0], gSeringa);
    ancora('janela', [32, 0, RE], gSeringa);
    ancora('empunhadura', [-2.6, 15, 0], gSeringa);
    ancora('bico', [XB + 3, 2.4, 0], gSeringa);
    ancora('arpao', [1.5, 0.9, 0], gEmbolo);
    ancora('haste', [-25, 1.45, 0], gEmbolo);
    ancora('anel', [-46.5 - 9.2 - 0.6, 9.2 + 1.7, 0], gEmbolo);
    ancora('tubete', [30, ro, 0], gTubete);
    ancora('vidro', [20, 0, ro], gTubete);
    ancora('solucao', [36, 0, 0], gTubete);
    ancora('rolha', [4, ri, 0], gRolha);
    ancora('selo', [xS, rCol + 0.25, 0], gTubete);
    ancora('diafragma', [xS + 0.5, 0, 0], gTubete);
    ancora('refluxo', [xBoca - 6, 0, 0], gTubete);
    ancora('canhao', [3, 3.3, 0], gAgulha);
    ancora('agulha', [AG.LCH + AG.comp * 0.5, AG.rExt, 0], gAgulha);
    ancora('bisel', [AG.ponta - 0.5, 0, 0], gAgulha);
    ancora('pontaTraseira', [-6.6, 0, 0], gAgulha);
    ancora('agulhaAlt', [AG2.LCH + AG2.comp * 0.5, AG2.rExt, 0], gAgulhaAlt);

    // ------------------------------------------------ estado e poses
    // emb: haste (mm, 0 = arpão cravado; < 0 puxada) · rolha: êmbolo de borracha (segue o arpão na
    // aspiração) · tx, ty, tz, tr: tubete (deslocamento e inclinação em y) · ax, ay, agiro: agulha
    // (desrosqueia girando) · refluxo 0..1 · agulhas 0..1 (as duas agulhas lado a lado) · giro/velGiro.
    const estado = { emb: 0, rolha: 0, tx: 0, ty: 0, tz: 0, tr: 0, ax: 0, ay: 0, agiro: 0, refluxo: 0, agulhas: 0, giro: 0, velGiro: 0 };
    const POSES = {
      montada: { emb: 0, rolha: 0, tx: 0, ty: 0, tz: 0, tr: 0, ax: 0, ay: 0, agiro: 0, refluxo: 0, agulhas: 0 },
      explodida: { emb: -10, rolha: 0, tx: 2, ty: 15, tz: 4, tr: 0, ax: 26, ay: 0, agiro: 10 * Math.PI, refluxo: 0, agulhas: 0 },
      carregando: { emb: -9.5, rolha: 0, tx: -2.6, ty: 0.6, tz: 4.6, tr: -0.115, ax: 0, ay: 0, agiro: 0, refluxo: 0, agulhas: 0 },
      aspirando: { emb: -2.4, rolha: -2.4, tx: 0, ty: 0, tz: 0, tr: 0, ax: 0, ay: 0, agiro: 0, refluxo: 1, agulhas: 0 },
      agulhas: { emb: 0, rolha: 0, tx: 0, ty: 0, tz: 0, tr: 0, ax: 0, ay: 0, agiro: 0, refluxo: 0, agulhas: 1 },
    };
    const anim = F.anim.animador(estado);
    const GRUPOS = { transversal: ['ty', 'tz', 'tr'], axial: ['tx'], embolo: ['emb', 'rolha'], agulha: ['ax', 'ay', 'agiro'] };
    function pose(p, o = {}) {
      const st = typeof p === 'string' ? POSES[p] : p;
      if (!st) throw new Error(`[acervo] seringa-carpule: pose "${p}" não existe (${Object.keys(POSES).join(', ')})`);
      anim.limpar();
      if (o.instantaneo) { Object.keys(estado).forEach((k) => { if (st[k] !== undefined) estado[k] = st[k]; }); aplicar(); return 0; }
      const k = o.duracao ? o.duracao / 1.6 : 1;
      const fora = (e) => Math.abs(e.ty) + Math.abs(e.tz) + Math.abs(e.tr) * 20 > 0.5;
      const montando = fora(estado) && !fora(st);
      const desmontando = !fora(estado) && fora(st);
      const vai = (grupo, atraso, dur) => GRUPOS[grupo].forEach((c) => { if (st[c] !== undefined && Math.abs(st[c] - estado[c]) > 1e-6) anim.para(c, st[c], atraso * k, dur * k); });
      let fim;
      if (montando) {           // tubete entra pela janela, avança (a agulha fura o diafragma), o arpão crava
        vai('agulha', 0, 1.2); vai('transversal', 0, 0.9); vai('axial', 0.85, 0.6); vai('embolo', 1.45, 0.55); fim = 2.0;
      } else if (desmontando) { // o arpão solta, o tubete recua e sai; a agulha desrosqueia
        vai('embolo', 0, 0.6); vai('axial', 0.5, 0.5); vai('transversal', 0.9, 1.0); vai('agulha', 0.3, 1.5); fim = 1.9;
      } else {
        vai('embolo', 0, 0.7); vai('axial', 0, 0.8); vai('transversal', 0, 1.0); vai('agulha', 0, 1.3); fim = 1.3;
      }
      // refluxo: sobe depois do puxão do arpão; some rápido ao sair da aspiração
      if (st.refluxo !== undefined && st.refluxo !== estado.refluxo) {
        if (st.refluxo > estado.refluxo) { anim.para('refluxo', st.refluxo, 0.55 * k, 2.4 * k, (x) => 1 - Math.pow(1 - x, 2.2)); fim = Math.max(fim, 2.95); } else anim.para('refluxo', st.refluxo, 0, 0.5 * k);
      }
      if (st.agulhas !== undefined && st.agulhas !== estado.agulhas) { anim.para('agulhas', st.agulhas, 0, 1.4 * k); fim = Math.max(fim, 1.4); }
      if (st.velGiro !== undefined) estado.velGiro = st.velGiro;
      return fim * k;
    }
    function atualizar(dt) {
      anim.passo(dt);
      estado.giro += dt * estado.velGiro;
      aplicar();
    }
    const ease = F.anim.ease;
    function aplicar() {
      pivo.rotation.y = estado.giro;
      gEmbolo.position.x = XC0 + XR + estado.emb;
      gRolha.position.x = XR + estado.rolha;
      gTubete.position.set(XC0 + estado.tx, estado.ty, estado.tz);
      gTubete.rotation.y = estado.tr;
      gAgulha.position.set(XH + estado.ax, estado.ay, 0);
      gAgulha.rotation.x = estado.agiro;
      desenharRefluxo(estado.refluxo);
      // as duas agulhas: a seringa sobe e sai; as agulhas ficam lado a lado no centro
      const ag = ease(estado.agulhas);
      gSeringa.position.y = 34 * ag; gTubete.position.y += 34 * ag;
      gSeringa.visible = ag < 0.98; gTubete.visible = ag < 0.98;
      gAgulhaAlt.visible = ag > 0.02;
      if (ag > 0) {
        gAgulha.position.set(mix(XH + estado.ax, 4, ag), mix(estado.ay, 4.5, ag), 0);
        gAgulhaAlt.position.set(4, mix(-30, -4.5, ag), 0);
      }
    }
    aplicar();

    // enquadramento sugerido (coordenadas do grupo, mm)
    const xg = (x) => x - CENTRO_X;
    function enquadramento(p) {
      const E = {
        montada: { alvo: [xg(XC0 + 23), 0, 0], raio: 88 },
        explodida: { alvo: [xg(XC0 + 30), 7, 0], raio: 98 },
        carregando: { alvo: [xg(32), 0, 3], raio: 48 },
        aspirando: { alvo: [xg(XC0 + 46), 0, 0], raio: 24 },
        tubete: { alvo: [xg(XC0 + 32), 0, 0], raio: 36 },
        agulhas: { alvo: [xg(4 + 9 + COMPRIMENTOS.longa / 2), 0, 0], raio: 28 },
      };
      return E[p] || E.montada;
    }

    function dispose() { F.dispor(grupo); }
    let triang = 0; let vtx = 0;
    grupo.traverse((o) => { if (o.isMesh && o.geometry.index) { triang += o.geometry.index.count / 3; vtx += o.geometry.attributes.position.count; } });
    const medidas = {
      unidade: 'mm',
      tubete: { ...TUBETE, fonte: 'ISO 11040-1:2015, figura 1 (cilindro de vidro para tubete odontológico de 1,7/1,8 mL)', comprimentoComSelo: Number(COMP_TUBETE.toFixed(2)), volumeSolucaoCalculado_mL: Number(volume.toFixed(3)), recuoEmbolo: XR },
      agulha: { tipo: O.agulha, comprimento: AG.comp, calibre: O.calibre, diametroExterno: Number((2 * AG.rExt).toFixed(3)), diametroInterno: Number((2 * AG.rInt).toFixed(3)), bisel: '15° (forma desenhada)', fonteCalibre: 'ISO 9626:2016 (tubo de agulha)', fonteComprimento: 'Malamed, Handbook of Local Anesthesia (comprimentos usuais: curta ~20 mm, longa ~32 mm)', corCanhao: F.coresIsoAgulha[O.calibre], fonteCor: 'ISO 6009 (cor do canhão por calibre) — conferir' },
      seringa: { corpoDiamExt: 2 * RE, corpoDiamInt: 2 * RI, janela: JANELA, visor: VISOR, curso: 'haste com arpão; anel de polegar Ø ~22 mm', forma: 'desenhada (não há medida de norma pública; ISO 9997 especifica seringas de tubete)' },
      comprimentoMontada: Number((XH + AG.ponta - (-46.5 - 2 * 9.2 - 2.4 + XC0 + XR)).toFixed(1)),
    };
    const info = { triangulos: triang, vertices: vtx, ms: Math.round(performance.now() - t0), msCorpo: Math.round(res.ms), passo: opts.passo || q.passo };
    return {
      grupo, pivo, modelo, partes, materiais, ancoras, poses: POSES, estado, pose, atualizar, aplicar, dispose, info, medidas,
      enquadramento, centroX: CENTRO_X, ocupado: () => anim.restante(),
      grupos: { seringa: gSeringa, haste: gEmbolo, tubete: gTubete, rolha: gRolha, agulha: gAgulha, agulhaAlt: gAgulhaAlt },
    };
  }

  // vira os triângulos cuja normal geométrica contraria a normal dos vértices
  function corrigirOrientacao(g) {
    const P = g.attributes.position.array; const N = g.attributes.normal.array; const I = g.index.array;
    for (let t = 0; t < I.length; t += 3) {
      const a = I[t]; const b = I[t + 1]; const c = I[t + 2];
      const ux = P[3 * b] - P[3 * a]; const uy = P[3 * b + 1] - P[3 * a + 1]; const uz = P[3 * b + 2] - P[3 * a + 2];
      const vx = P[3 * c] - P[3 * a]; const vy = P[3 * c + 1] - P[3 * a + 1]; const vz = P[3 * c + 2] - P[3 * a + 2];
      const nx = uy * vz - uz * vy; const ny = uz * vx - ux * vz; const nz = ux * vy - uy * vx;
      const mx = N[3 * a] + N[3 * b] + N[3 * c]; const my = N[3 * a + 1] + N[3 * b + 1] + N[3 * c + 1]; const mz = N[3 * a + 2] + N[3 * b + 2] + N[3 * c + 2];
      if (nx * mx + ny * my + nz * mz < 0) { I[t + 1] = c; I[t + 2] = b; }
    }
  }

  A.objetos['seringa-carpule'] = {
    id: 'seringa-carpule',
    nome: 'Seringa carpule com aspiração, tubete 1,8 mL e agulha',
    medidas: { tubete: TUBETE, agulhas: AGULHAS, comprimentos: COMPRIMENTOS },
    campoCorpo, CAIXA_CORPO,
    criar,
  };
})(typeof window !== 'undefined' ? window : globalThis);
