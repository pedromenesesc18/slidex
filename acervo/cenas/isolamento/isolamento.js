/* Slidex · acervo 3D · cena pronta "isolamento" — isolamento absoluto de um molar inferior (36 ou 46):
   a pinça leva o grampo ao colo, o lençol passa por cima do grampo, abraça o colo e é preso no arco.

   Script clássico. Carregue (o usar.mjs faz: `usar.mjs <deck> cena:isolamento [--dente dente-46]`):
   núcleo, materiais (+ isolamento.js), gerador de dente, dente-36 (e dente-46), grampo, lencol,
   arco-young, pinca-palmer, cenas/cenas.js e este arquivo.

     const c = SlidexAcervo.cenas.isolamento.montar(api, { dente: 'dente-46', qualidade: 'ultra' });
     c.passo('grampo');                // ou c.passo(1) — devolve a duração (api.busy)
     api.onFrame((t, now, dt) => c.atualizar(dt));

   Passos (cada um é um estado completo; o seguinte anima, qualquer outro salta):
     0 dente          o dente sozinho (o isolamento fora de cena)
     1 grampo         a pinça leva o grampo aberto até o colo, ele fecha nas 4 pontas e a pinça solta
     2 sobre-grampo   o lençol perfurado desce e estica por fora do grampo (as asas seguram o látex)
     3 no-colo        o furo abraça o colo do dente (o látex passa por baixo das garras)
     4 arco           o arco desce e o lençol é preso nos pinos
   Opções: dente, qualidade, pai, grampo (padrão 'molar-asas' = nº 200; ou 'molar-sem-asas' = nº 26; ou o NÚMERO de um grampo
   de molar: '200'…'205', '26', 'W8A' — os de pré-molar e anterior não servem num molar e dão erro),
   cor ('azul'…, a do lençol),
   pinca (true: a pinça leva o grampo; false: o grampo desce sozinho), yArco (6 mm acima da JAC).
   O grampo LÊ O LADO DO DENTE: o arco passa pela distal no 36 e no 46 (grampo.distal), e a pinça
   (objeto real, não espelhável) gira para os cabos saírem pela mesial. Conferido por
   cenas/isolamento/conferir.mjs em cada passo, nos dois dentes. */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  const B = A.cenasBase;
  if (!B) throw new Error('[acervo] cena isolamento: carregue acervo/cenas/cenas.js antes.');
  const ID = 'isolamento';
  const PASSOS = ['dente', 'grampo', 'sobre-grampo', 'no-colo', 'arco'];
  // estado de cada peça por passo (grampo: pose; lençol: pose ou estado; arco: descida em mm)
  const FORA = { abertura: -0.7, assento: 0, descida: 40 };
  const ESTADOS = [
    { grampo: FORA, lencol: 'fora', arco: 120 },
    { grampo: 'assentado', lencol: 'fora', arco: 120 },
    { grampo: 'assentado', lencol: 'sobre-grampo', arco: 120 },
    { grampo: 'assentado', lencol: 'esticado', arco: 120 },
    { grampo: 'assentado', lencol: 'no-arco', arco: 0 },
  ];
  const ROTULOS = [
    ['MV', 'DV', 'ML'],
    ['arcoDoGrampo', 'garra', 'asa', 'pontaMV'],
    ['lencol', 'asa', 'arcoDoGrampo'],
    ['lencol', 'furo', 'arcoDoGrampo'],
    ['arco', 'pino', 'lencol'],
  ];

  function montar(alvo, opts = {}) {
    const { THREE, pai } = B.alvo(alvo, opts);
    const Q = opts.qualidade || 'padrao';
    const grupo = new THREE.Group(); grupo.name = `cena-${ID}`;
    if (pai) pai.add(grupo);
    const DD = B.dente(THREE, opts, Q);
    const { dente } = DD; const Dmod = DD.modulo;
    if (DD.proprio) grupo.add(dente.grupo);
    const yArco = opts.yArco ?? 6;
    // as peças, ajustadas ao campo do próprio dente (o grampo e o lençol leem o lado)
    const GR = B.objeto('grampo', ID);
    const tipoGrampo = GR.normalizarTipo ? GR.normalizarTipo(opts.grampo || 'molar-asas') : (opts.grampo || 'molar-asas');
    const cat = GR.catalogo && GR.catalogo[tipoGrampo];
    if (cat && cat.dente !== 'molar') throw new Error(`[acervo] cena isolamento: o grampo nº ${tipoGrampo} é de ${cat.dente} (o acervo não tem o dente); use um de molar: ${GR.numeros.filter((n) => GR.catalogo[n].dente === 'molar').join(', ')}`);
    const grampo = GR.criar(THREE, { tipo: tipoGrampo, qualidade: Q, dente: Dmod });
    dente.modelo.add(grampo.grupo);
    const lencol = B.objeto('lencol', ID).criar(THREE, { qualidade: Q, dente: Dmod, cor: opts.cor || 'azul' });
    dente.modelo.add(lencol.grupo);
    if (Dmod.definirLado) Dmod.definirLado(Dmod.lado);
    lencol.usarGrampo(grampo);
    const arco = B.objeto('arco-young', ID).criar(THREE, { qualidade: Q, material: 'metal', curvatura: 3 });
    dente.modelo.add(arco.grupo); arco.grupo.position.y = yArco; arco.grupo.rotation.y = Math.PI;
    arco.pose('prendendo', { instantaneo: true });
    lencol.prender((xb, zb) => { const b = arco.borda(-xb, -zb, 127); return b && [-b[0], b[1] + yArco, -b[2]]; },
      { pinos: arco.pinosDaBorda.map(([x, y, z]) => [-x, y + yArco, -z]) });
    const comPinca = opts.pinca !== false && A.objetos['pinca-palmer'];
    const pinca = comPinca ? A.objetos['pinca-palmer'].criar(THREE, { qualidade: Q }) : null;
    if (pinca) { grupo.add(pinca.grupo); pinca.grupo.visible = false; }
    const objetos = { dente, grampo, lencol, arco, ...(pinca ? { pinca } : {}) };

    // ---------------------------------------------------------------- estados
    // o lençol perfurado, pairando acima (estado COMPLETO: a pose 'perfurado' não zera alvo/baixar,
    // que ficariam do passo anterior e mudariam o fim da coreografia seguinte)
    const LENCOL_FORA = { ...lencol.poses.perfurado, alvo: 0, baixar: 0, descida: 90 };
    const lencolFora = () => { lencol.pose(LENCOL_FORA, { instantaneo: true }); lencol.grupo.visible = false; };
    const estadoJa = (E) => {
      grampo.pose(E.grampo, { instantaneo: true }); grampo.grupo.visible = E.grampo !== FORA;
      if (E.lencol === 'fora') lencolFora(); else { lencol.grupo.visible = true; lencol.pose(E.lencol, { instantaneo: true }); }
      arco.pose({ descida: E.arco, inclinar: 0, velGiro: 0 }, { instantaneo: true }); arco.grupo.visible = E.arco < 100;
      if (pinca) { pinca.pose({ soltar: 1 }, { instantaneo: true }); pinca.grupo.visible = false; }
    };
    function aplicar(i, { instantaneo, depois }) {
      const E = ESTADOS[i];
      // dente compartilhado com outra cena (acesso, canal): o isolamento é sobre o dente inteiro
      if (dente.estado.acesso > 0 || dente.estado.corte) dente.pose('inteiro', { instantaneo: true });
      if (instantaneo) { estadoJa(E); return 0; }
      // adiante (i − 1 → i): a coreografia de cada passo
      if (i === 1) {   // a pinça leva o grampo ao colo e solta
        grampo.grupo.visible = true;
        grampo.pose(FORA, { instantaneo: true });
        const d1 = grampo.pose('assentado', { duracao: 1.6 });
        if (!pinca) return d1;
        if (pinca.largar) pinca.largar();
        pinca.segurar(grampo); pinca.grupo.visible = true;
        pinca.pose({ soltar: 0, aperto: 0 }, { instantaneo: true });
        depois(d1 + 0.2, () => pinca.pose('soltando', { duracao: 1.4 }));
        depois(d1 + 1.7, () => { pinca.grupo.visible = false; });
        return d1 + 1.7;
      }
      if (i === 2) {   // o lençol perfurado desce e estica por fora do grampo
        lencol.grupo.visible = true;
        lencol.pose(LENCOL_FORA, { instantaneo: true });
        return lencol.pose('sobre-grampo', { duracao: 1.6 });
      }
      if (i === 3) return lencol.pose('esticado', { duracao: 1.4 });
      if (i === 4) {   // o arco desce; o lençol é preso nos pinos
        arco.grupo.visible = true;
        arco.pose({ descida: 120, inclinar: 0, velGiro: 0 }, { instantaneo: true });
        arco.pose({ descida: 0, inclinar: 0, velGiro: 0 }, { duracao: 1.4 });
        depois(1.2, () => lencol.pose('no-arco', { duracao: 1.5 }));
        return 2.7;
      }
      estadoJa(E); return 0;
    }
    const M = B.maquina({ nomes: PASSOS, aplicar, objetos: () => [dente, grampo, lencol, arco, pinca && pinca.grupo.visible ? pinca : null] });

    // ---------------------------------------------------------------- âncoras e enquadramento
    const ancoras = {
      MV: dente.ancoras.MV, DV: dente.ancoras.DV, ML: dente.ancoras.ML,
      arcoDoGrampo: grampo.ancoras.arco, garra: grampo.ancoras.garraV, asa: grampo.ancoras.asaV || grampo.ancoras.garraV,
      pontaMV: grampo.ancoras.pontaMV, furoGrampo: grampo.ancoras.furoV,
      lencol: lencol.ancoras.canto || lencol.ancoras.borda, furo: lencol.ancoras.furo,
      arco: arco.ancoras.barra || arco.ancoras.perna, pino: arco.ancoras.pino,
    };
    // de onde olhar: de cima e de vestibular (o arco do grampo à vista); o lençol pede mais raio.
    // Medido uma vez, na montagem, em cada passo (sem mexer no estado depois).
    const ENQ = PASSOS.map((_, i) => {
      M.passo(i, { instantaneo: true });
      const sph = i <= 1 ? B.esferaDe(THREE, grupo, [{ esfera: dente.esfera(), de: dente.grupo }, grampo.grupo]) : B.esferaDe(THREE, grupo, [{ esfera: dente.esfera(), de: dente.grupo }, grampo.grupo, lencol.grupo, i === 4 ? arco.grupo : null]);
      const dir = B.direcaoNoGrupo(THREE, grupo, dente.modelo, i <= 1 ? [0, 0.62, 0.78] : [0, 0.85, 0.52]);
      return { centro: sph.center.toArray(), raio: sph.radius, direcao: dir, cima: [0, 1, 0] };
    });
    const enquadramento = (i = M.indice ?? 0) => ({ ...ENQ[i] });
    const cena = {
      id: ID, grupo, dente, objetos, passos: PASSOS.slice(),
      get indice() { return M.indice; },
      passo: M.passo, atualizar: M.atualizar, ocupado: M.ocupado,
      ancoras, rotulos: (i = M.indice ?? 0) => ROTULOS[i].filter((k) => ancoras[k]),
      enquadramento,
      mostrar: B.mostrador({ grupo, raizes: () => [grampo.grupo, lencol.grupo, arco.grupo, pinca && pinca.grupo], M, proprio: DD.proprio, dente }),
      esfera(i) { const e = enquadramento(i); return new THREE.Sphere(new THREE.Vector3(...e.centro), e.raio); },
      lado: grampo.lado, distal: grampo.distal, grampoTipo: tipoGrampo,
      dispose() {
        [grampo, lencol, arco].forEach((o) => { dente.modelo.remove(o.grupo); o.dispose && o.dispose(); });
        if (pinca) { if (pinca.largar) pinca.largar(); grupo.remove(pinca.grupo); }
        if (DD.proprio) { grupo.remove(dente.grupo); dente.dispose(); }
        if (grupo.parent) grupo.parent.remove(grupo);
      },
    };
    M.passo(opts.passo ?? 0, { instantaneo: true });
    return cena;
  }

  A.cenas[ID] = {
    id: ID, nome: 'Isolamento absoluto de um molar inferior (grampo, lençol, arco)', passos: PASSOS.slice(),
    objetos: ['grampo', 'lencol', 'arco-young', 'pinca-palmer'], montar,
  };
})(typeof window !== 'undefined' ? window : globalThis);
