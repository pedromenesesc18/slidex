/* Slidex · acervo 3D · cena pronta "acesso" — o acesso coronário de um molar inferior (36 ou 46):
   o dente fechado, a cavidade abrindo (derivada da câmara e das entradas do próprio modelo) e o corte
   que mostra a câmara aberta e os canais, com âncoras para os rótulos.

   Script clássico. Carregue (o usar.mjs faz: `usar.mjs <deck> cena:acesso [--dente dente-46]`):
   núcleo, materiais, gerador de dente, dente-36 (e dente-46), cenas/cenas.js e este arquivo.

     const c = SlidexAcervo.cenas.acesso.montar(api, { dente: 'dente-36', qualidade: 'ultra' });
     api.onSlide(({ step, instant }) => api.busy(c.passo(step, { instantaneo: instant })));
     c.rotulos(2).forEach((k) => api.label(document.querySelector(`[data-rotulo="${k}"]`), c.ancoras[k]));

   Passos: 0 fechado (pose inteiro) · 1 abrindo (a cavidade abre progressivamente: dente.pose('acesso'))
   · 2 corte (o acesso em corte longitudinal: a metade vestibular sai; câmara, assoalho e canais à vista).
   Rótulos (âncoras): fechado — cúspides MV, DV, D, ML, DL; abrindo — cavidade e entradas MV, ML, D;
   corte — cavidade, câmara, assoalho, canais MV e D (no plano do corte), esmalte, dentina.
   Conferido por cenas/acesso/conferir.mjs em cada passo, no 36 e no 46. */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  const B = A.cenasBase;
  if (!B) throw new Error('[acervo] cena acesso: carregue acervo/cenas/cenas.js antes.');
  const ID = 'acesso';
  const PASSOS = ['fechado', 'abrindo', 'corte'];
  const POSES = ['inteiro', 'acesso', 'acesso-corte'];
  const ROTULOS = [
    ['cuspideMV', 'cuspideDV', 'cuspideD', 'cuspideML', 'cuspideDL'],
    ['cavidade', 'entradaMV', 'entradaML', 'entradaD'],
    ['cavidadeCorte', 'camara', 'assoalho', 'canalMV', 'canalD', 'esmalte', 'dentina'],
  ];

  function montar(alvo, opts = {}) {
    const { THREE, pai } = B.alvo(alvo, opts);
    const Q = opts.qualidade || 'padrao';
    const grupo = new THREE.Group(); grupo.name = `cena-${ID}`;
    if (pai) pai.add(grupo);
    const DD = B.dente(THREE, opts, Q);
    const { dente } = DD;
    if (DD.proprio) grupo.add(dente.grupo);
    dente.preparar('acesso-corte');   // a malha do acesso e o corte dela, fora da animação

    function aplicar(i, { instantaneo }) {
      if (instantaneo) { dente.pose(POSES[i], { instantaneo: true }); return 0; }
      if (i === 1) return dente.pose('acesso', { duracao: 1.4, duracaoAcesso: 3.0 });
      if (i === 2) return dente.pose('acesso-corte', { duracao: 1.6 });
      dente.pose(POSES[i], { instantaneo: true }); return 0;
    }
    const M = B.maquina({ nomes: PASSOS, aplicar, objetos: () => [dente] });

    const a = dente.ancoras;
    const ancoras = {
      cuspideMV: a.MV, cuspideDV: a.DV, cuspideD: a.D, cuspideML: a.ML, cuspideDL: a.DL,
      cavidade: a.cavidade, entradaMV: a.entradaMV, entradaML: a.entradaML, entradaD: a.entradaD,
      cavidadeCorte: a.acessoCorteCavidade, camara: a.acessoCorteCamara, assoalho: a.acessoCorteAssoalho,
      canalMV: a.acessoCorteCanalMV, canalD: a.acessoCorteCanalD, esmalte: a.acessoCorteEsmalte, dentina: a.acessoCorteDentina,
    };
    // de onde olhar: de oclusal (um pouco de vestibular) para o acesso; de frente para o corte
    const plano = (dente.cortes.acesso || dente.cortes.longitudinal).plano;
    const nH = [plano.n[0], 0, plano.n[2]]; const l = Math.hypot(nH[0], nH[2]) || 1;
    const ENQ = PASSOS.map((_, i) => {
      const e = dente.esfera(POSES[i]);
      const sph = B.esferaDe(THREE, grupo, [{ esfera: e, de: dente.grupo }]);
      const dir = B.direcaoNoGrupo(THREE, grupo, dente.modelo, i < 2 ? [0, 0.94, 0.34] : [nH[0] / l, 0.09, nH[2] / l]);
      // de oclusal só a coroa aparece (MD ~11 mm × altura total ~22 mm): ~0,6 do raio do dente inteiro
      return { centro: sph.center.toArray(), raio: sph.radius * (i < 2 ? 0.6 : 1), direcao: dir, cima: i < 2 ? [0, 0, -1] : [0, 1, 0] };
    });
    const enquadramento = (i = M.indice ?? 0) => ({ ...ENQ[i] });
    const cena = {
      id: ID, grupo, dente, objetos: { dente }, passos: PASSOS.slice(),
      get indice() { return M.indice; },
      passo: M.passo, atualizar: M.atualizar, ocupado: M.ocupado,
      ancoras, rotulos: (i = M.indice ?? 0) => ROTULOS[i].filter((k) => ancoras[k]),
      enquadramento,
      mostrar: B.mostrador({ grupo, raizes: () => [], M, proprio: DD.proprio, dente }),
      esfera(i) { const e = enquadramento(i); return new THREE.Sphere(new THREE.Vector3(...e.centro), e.raio); },
      dispose() {
        if (DD.proprio) { grupo.remove(dente.grupo); dente.dispose(); }
        if (grupo.parent) grupo.parent.remove(grupo);
      },
    };
    M.passo(opts.passo ?? 0, { instantaneo: true });
    return cena;
  }

  A.cenas[ID] = { id: ID, nome: 'Acesso coronário: o dente abrindo a cavidade', passos: PASSOS.slice(), objetos: [], montar };
})(typeof window !== 'undefined' ? window : globalThis);
