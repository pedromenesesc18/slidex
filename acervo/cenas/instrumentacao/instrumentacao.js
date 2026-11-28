/* Slidex · acervo 3D · cena pronta "instrumentacao" — a lima de NiTi entra no canal escolhido do molar
   (36 ou 46, com o acesso em corte) até o comprimento de trabalho, girando (rotação contínua), e o
   canal se ALARGA conforme ela avança (o canal natural vira o preparado: dente.preparo(t), sem
   regerar malha); depois, no CT, reciprocação.

   Script clássico. Carregue (o usar.mjs faz: `usar.mjs <deck> cena:instrumentacao [--dente dente-46]`):
   núcleo, materiais (+ instrumentos.js), gerador de dente, dente-36 (e dente-46), lima-niti,
   cenas/cenas.js e este arquivo.

     const c = SlidexAcervo.cenas.instrumentacao.montar(api, { dente: 'dente-46', canal: 'MV' });
     api.onSlide(({ step, instant }) => api.busy(c.passo(step, { instantaneo: instant })));
     api.onFrame((t, now, dt) => c.atualizar(api.print ? 0 : dt));

   Passos: 0 canal (o dente com o acesso em corte, canal natural; a lima parada, a ponta `acima` mm
   sobre a entrada) · 1 rotacao (entra girando até o CT; em cada altura o canal abre até o raio da lima
   naquele instante — o canal deste passo fica preparado) · 2 reciprocacao (no CT, canal preparado,
   reciprocando: curso maior no sentido de corte — conferido em objetos/lima-niti/conferir.mjs).
   Opções: dente, qualidade, pai, canal ('MV' | 'ML' | 'D'; o ML fica atrás do plano do corte),
   tamanho/conicidade (25/.08: decisão do autor de 2026-11-28, "a lima e o cone devem ser iguais, então
   pegue uma lima 25.08 e um cone 25.08"; é a lima do preparo padrão do gerador de dente — o canal
   preparado é o volume DESTA lima no CT), recuo (CT = canal − recuo; 1 mm, escolha de desenho; o mesmo
   do preparo), acima (9 mm), rpmVisual (20: giro visível, não o do motor). Os outros canais ficam
   naturais. Conferido por cenas/instrumentacao/conferir.mjs (canais MV, ML e D, no 36 e no 46). */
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
    const CANAL = opts.canal || 'MV';
    const canal = dente.canais[CANAL];
    if (!canal) throw new Error(`[acervo] cena ${ID}: canal "${CANAL}" (${Object.keys(dente.canais).join(', ')})`);
    // o canal preparado é o volume da lima no CT: a mesma lima (tamanho, conicidade, Ø máx.) e o mesmo CT
    const PRE = { tamanho: opts.tamanho || 25, conicidade: opts.conicidade || 0.08, recuo: opts.recuo ?? 1 };
    const cfgPreparo = { ...PRE, ...(opts.preparo || {}) };
    dente.preparar('acesso-corte');
    dente.preparar('preparo-corte', cfgPreparo);
    const PAR = dente.canalPreparado.parametros;
    dente.pose('acesso-corte', { instantaneo: true });
    const lima = B.objeto('lima-niti', ID).criar(THREE, { qualidade: Q, rpmVisual: opts.rpmVisual || 20, tamanho: PAR.tamanho, conicidade: PAR.conicidade, diametroMax: PAR.diametroMax, cursor: false });
    dente.modelo.add(lima.grupo);
    const SEG = { recuo: PAR.recuo, acima: opts.acima ?? 9 };
    const info = lima.seguir(canal, { ...SEG, profundidade: 0 });
    // o canal acompanha a ponta da lima (só alarga: na reciprocação a ponta fica no CT)
    const sinc = { ativo: false, atualizar() { if (!sinc.ativo || !lima.seguindo) return; const s = lima.seguindo.sPonta; const c = dente.canalPreparado.canais[CANAL]; let t = Math.max(0, Math.min(1, (s - c.sTop) / (c.ct - c.sTop))); if (t > 1 - 1e-6) t = 1; if (t > (dente.estado[`preparo${CANAL}`] || 0) + 1e-6) dente.preparo(t, CANAL); } };
    const estadoDente = (t) => ({ explodir: 0, abertura: 1, raiox: 0, acesso: 1, corte: 'acesso', preparo: { [CANAL]: t } });

    function aplicar(i, { instantaneo }) {
      lima.grupo.visible = true;
      const E = ESTADOS[i];
      sinc.ativo = i >= 1;
      if (instantaneo || i !== 1) { dente.pose(estadoDente(i >= 1 ? 1 : 0), { instantaneo: true }); }
      else dente.pose(estadoDente(0), { instantaneo: true });   // entra com o canal natural; alarga com a ponta
      if (instantaneo) { lima.pose(E, { instantaneo: true }); return 0; }
      if (i === 1) return lima.pose(E, { duracaoEntrada: 3.4 });
      if (i === 2) return Math.max(1.2, lima.pose(E, { duracaoEntrada: 0.01 }));
      lima.pose(E, { instantaneo: true }); return 0;
    }
    const M = B.maquina({ nomes: PASSOS, aplicar, objetos: () => [dente, lima, sinc] });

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
      id: ID, grupo, dente, objetos: { dente, lima }, passos: PASSOS.slice(), canal: CANAL, ct: info.ct, comprimento: info.comprimento, preparo: PAR,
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
