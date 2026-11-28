/* Slidex · acervo 3D · cena pronta "instrumentacao" — a lima de NiTi entra no canal escolhido do molar
   (36 ou 46, com o acesso em corte) até o comprimento de trabalho, girando (rotação contínua) e
   depois em reciprocação.

   Script clássico. Carregue (o usar.mjs faz: `usar.mjs <deck> cena:instrumentacao [--dente dente-46]`):
   núcleo, materiais (+ instrumentos.js), gerador de dente, dente-36 (e dente-46), lima-niti,
   cenas/cenas.js e este arquivo.

     const c = SlidexAcervo.cenas.instrumentacao.montar(api, { dente: 'dente-46', canal: 'MV' });
     api.onSlide(({ step, instant }) => api.busy(c.passo(step, { instantaneo: instant })));
     api.onFrame((t, now, dt) => c.atualizar(api.print ? 0 : dt));

   Passos: 0 canal (o dente com o acesso em corte; a lima parada, a ponta `acima` mm sobre a entrada)
   · 1 rotacao (entra girando até o CT) · 2 reciprocacao (no CT, reciprocando: curso maior no sentido
   de corte — conferido em objetos/lima-niti/conferir.mjs).
   Opções: dente, qualidade, pai, canal ('MV' | 'ML' | 'D'; o ML fica atrás do plano do corte),
   tamanho/conicidade (15/.04: a que cabe no canal NÃO preparado do modelo — ficha da lima), recuo
   (CT = canal − recuo; 1 mm, escolha de desenho), acima (9 mm), rpmVisual (20: giro visível, não o
   do motor). Conferido por cenas/instrumentacao/conferir.mjs (canais MV, ML e D, no 36 e no 46). */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  const B = A.cenasBase;
  if (!B) throw new Error('[acervo] cena instrumentacao: carregue acervo/cenas/cenas.js antes.');
  const ID = 'instrumentacao';
  const PASSOS = ['canal', 'rotacao', 'reciprocacao'];
  const ESTADOS = [
    { profundidade: 0, motor: 0, modo: 'rotacao' },
    { profundidade: 1, motor: 1, modo: 'rotacao' },
    { profundidade: 1, motor: 1, modo: 'reciprocacao' },
  ];
  const ROTULOS = [['entrada', 'ponta', 'canal'], ['ponta', 'ct', 'canal'], ['ponta', 'ct', 'cabo']];

  function montar(alvo, opts = {}) {
    const { THREE, pai } = B.alvo(alvo, opts);
    const Q = opts.qualidade || 'padrao';
    const grupo = new THREE.Group(); grupo.name = `cena-${ID}`;
    if (pai) pai.add(grupo);
    const DD = B.dente(THREE, opts, Q);
    const { dente } = DD;
    if (DD.proprio) grupo.add(dente.grupo);
    dente.preparar('acesso-corte');
    dente.pose('acesso-corte', { instantaneo: true });
    const CANAL = opts.canal || 'MV';
    const canal = dente.canais[CANAL];
    if (!canal) throw new Error(`[acervo] cena ${ID}: canal "${CANAL}" (${Object.keys(dente.canais).join(', ')})`);
    const lima = B.objeto('lima-niti', ID).criar(THREE, { qualidade: Q, rpmVisual: opts.rpmVisual || 20, tamanho: opts.tamanho || 15, conicidade: opts.conicidade || 0.04, cursor: false });
    dente.modelo.add(lima.grupo);
    const SEG = { recuo: opts.recuo ?? 1, acima: opts.acima ?? 9 };
    const info = lima.seguir(canal, { ...SEG, profundidade: 0 });

    function aplicar(i, { instantaneo }) {
      dente.pose('acesso-corte', { instantaneo: true });
      lima.grupo.visible = true;
      const E = ESTADOS[i];
      if (instantaneo) { lima.pose(E, { instantaneo: true }); return 0; }
      if (i === 1) return lima.pose(E, { duracaoEntrada: 3.4 });
      if (i === 2) return Math.max(1.2, lima.pose(E, { duracaoEntrada: 0.01 }));
      lima.pose(E, { instantaneo: true }); return 0;
    }
    const M = B.maquina({ nomes: PASSOS, aplicar, objetos: () => [dente, lima] });

    // âncoras: a ponta da lima, o CT (no trilho do canal), a entrada, o canal no corte, o cabo
    const tr = lima.seguindo.trilho;
    const ancoras = {
      ponta: lima.ancoras.ponta, cabo: lima.ancoras.cabo,
      ct: B.ancora(THREE, dente.modelo, `ct${CANAL}`, tr.em(info.ct).p),
      entrada: dente.ancoras[`entrada${CANAL}`],
      canal: dente.ancoras[`acessoCorteCanal${CANAL}`] || dente.ancoras[`entrada${CANAL}`],
    };
    // de frente para o corte; o raio cobre o dente em corte e a lima (até o topo do cabo)
    const plano = (dente.cortes.acesso || dente.cortes.longitudinal).plano;
    const nH = [plano.n[0], 0, plano.n[2]]; const l = Math.hypot(nH[0], nH[2]) || 1;
    const eD = dente.esfera('acesso-corte');
    const ENQ = PASSOS.map((_, i) => {
      M.passo(i, { instantaneo: true });
      grupo.updateMatrixWorld(true);
      const topo = lima.pontoSeguindo(0, (lima.medidas.comprimento || 25) + 13, 0);
      const ponta = lima.ancoras.ponta.getWorldPosition(new THREE.Vector3()).applyMatrix4(new THREE.Matrix4().copy(grupo.matrixWorld).invert()).toArray();
      const topoG = new THREE.Vector3(...topo).applyMatrix4(dente.modelo.matrixWorld).applyMatrix4(new THREE.Matrix4().copy(grupo.matrixWorld).invert()).toArray();
      const sph = B.esferaDe(THREE, grupo, [{ esfera: new THREE.Sphere(eD.center, eD.radius * 0.7), de: dente.grupo }, ponta, topoG]);
      return { centro: sph.center.toArray(), raio: sph.radius, direcao: B.direcaoNoGrupo(THREE, grupo, dente.modelo, [nH[0] / l, 0.09, nH[2] / l]), cima: [0, 1, 0] };
    });
    const enquadramento = (i = M.indice ?? 0) => ({ ...ENQ[i] });
    const cena = {
      id: ID, grupo, dente, objetos: { dente, lima }, passos: PASSOS.slice(), canal: CANAL, ct: info.ct, comprimento: info.comprimento,
      get indice() { return M.indice; },
      passo: M.passo, atualizar: M.atualizar, ocupado: M.ocupado,
      ancoras, rotulos: (i = M.indice ?? 0) => ROTULOS[i].filter((k) => ancoras[k]),
      enquadramento,
      mostrar: B.mostrador({ grupo, raizes: () => [lima.grupo], M, proprio: DD.proprio, dente }),
      esfera(i) { const e = enquadramento(i); return new THREE.Sphere(new THREE.Vector3(...e.centro), e.raio); },
      dispose() {
        lima.seguir(null); dente.modelo.remove(lima.grupo); lima.dispose && lima.dispose();
        dente.modelo.remove(ancoras.ct);
        if (DD.proprio) { grupo.remove(dente.grupo); dente.dispose(); }
        if (grupo.parent) grupo.parent.remove(grupo);
      },
    };
    M.passo(opts.passo ?? 0, { instantaneo: true });
    return cena;
  }

  A.cenas[ID] = { id: ID, nome: 'Instrumentação: a lima no canal até o CT (rotação → reciprocação)', passos: PASSOS.slice(), objetos: ['lima-niti'], montar };
})(typeof window !== 'undefined' ? window : globalThis);
