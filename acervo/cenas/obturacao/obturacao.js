/* Slidex · acervo 3D · cena pronta "obturacao" — a sequência no canal escolhido do molar (36 ou 46, com
   o acesso em corte): irrigação (agulha + líquido subindo) → cone de papel (absorve: a ponta molha e
   o líquido baixa) → cone de guta-percha até o CT → espaçador → obturação subindo do ápice para a
   entrada. Portada do deck de teste da família obturação, agora como peça reutilizável.

   Script clássico. Carregue (o usar.mjs faz: `usar.mjs <deck> cena:obturacao [--dente dente-46]`):
   núcleo, materiais (+ instrumentos.js), gerador de dente, dente-36 (e dente-46), cone-guta,
   cone-papel, espacador, agulha-irrigacao, obturacao, cenas/cenas.js e este arquivo.

     const c = SlidexAcervo.cenas.obturacao.montar(api, { dente: 'dente-36', canal: 'MV' });
     api.onSlide(({ step, instant }) => api.busy(c.passo(step, { instantaneo: instant })));
     api.onFrame((t, now, dt) => c.atualizar(api.print ? 0 : dt));

   Passos: 0 canal · 1 irrigacao · 2 papel · 3 guta · 4 espacador · 5 obturacao. Tudo no canal
   PREPARADO (o volume da lima 25/.08 no CT: dente.preparar('preparo-corte'); o canal escolhido
   preparado, os outros naturais — a mesma cena da instrumentação, sobre o mesmo dente). Em cada
   passo só o instrumento do passo fica no canal (o cone 25/.08 enche o preparo: nada cabe ao lado).
   Tamanhos (opção tamanhos): guta 25/.08 IGUAL à lima (decisão do autor de 2026-11-28: "a lima e o
   cone devem ser iguais, então pegue uma lima 25.08 e um cone 25.08"; Ø máx. = o da lima), papel
   25/.08 (há cones de papel de conicidade .08 #25 e os "dedicados" aos sistemas 25/.08: ficha do
   cone-papel), espaçador 25 (.02, a 1 mm do CT), agulha 30 G a 2,5 mm do CT (decisão do autor); CT =
   canal − 1 mm. A obturação e o líquido têm a forma do canal PREPARADO (dente.canalPreparado.espaco).
   Conferido por cenas/obturacao/conferir.mjs em cada passo, no 36 e no 46. */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  const B = A.cenasBase;
  if (!B) throw new Error('[acervo] cena obturacao: carregue acervo/cenas/cenas.js antes.');
  const ID = 'obturacao';
  const PASSOS = ['canal', 'irrigacao', 'papel', 'guta', 'espacador', 'obturacao'];
  // o instrumento no canal, o nível do líquido e o da obturação em cada passo
  const ESTADOS = [
    { em: null, liquido: 0, obt: 0 },
    { em: 'agulha', liquido: 1, obt: 0 },
    { em: 'papel', liquido: 0, obt: 0, extra: { umidade: 1 } },
    { em: 'guta', liquido: 0, obt: 0 },
    { em: 'espacador', liquido: 0, obt: 0 },
    { em: null, liquido: 0, obt: 1 },
  ];
  const ROTULOS = [['canal', 'ct'], ['agulha', 'janela', 'liquido'], ['papel', 'liquido'], ['guta', 'ct'], ['espacador'], ['obturacao', 'apice']];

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
    dente.preparar('acesso-corte');
    dente.preparar('preparo-corte', { recuo: opts.recuo ?? 1, ...(opts.preparo || {}) });
    const PAR = dente.canalPreparado.parametros;
    const estadoDente = { explodir: 0, abertura: 1, raiox: 0, acesso: 1, corte: 'acesso', preparo: { [CANAL]: 1 } };
    dente.pose(estadoDente, { instantaneo: true });
    // a lima do preparo: o cone de guta e o de papel têm a MESMA forma (tamanho, conicidade, Ø máx.)
    const lima = { tamanho: PAR.tamanho, conicidade: PAR.conicidade, diametroMax: PAR.diametroMax };
    const T = { papel: lima, guta: lima, espacador: { tamanho: 25 }, ...(opts.tamanhos || {}) };
    const tam = (v) => (typeof v === 'number' ? { tamanho: v } : v);
    const recuo = PAR.recuo;
    const O = {
      agulha: B.objeto('agulha-irrigacao', ID).criar(THREE, { qualidade: Q }),
      papel: B.objeto('cone-papel', ID).criar(THREE, { qualidade: Q, ...tam(T.papel) }),
      guta: B.objeto('cone-guta', ID).criar(THREE, { qualidade: Q, ...tam(T.guta) }),
      espacador: B.objeto('espacador', ID).criar(THREE, { qualidade: Q, ...tam(T.espacador) }),
    };
    const info = {};
    Object.entries(O).forEach(([k, o]) => { dente.modelo.add(o.grupo); info[k] = o.seguir(canal, { profundidade: 0, acima: 9, recuo }); o.grupo.visible = false; });
    // o líquido: do alvo da agulha até a entrada; a obturação: do CT até a entrada (forma do canal do próprio dente)
    const OB = B.objeto('obturacao', ID);
    const espaco = (x, y, z) => dente.canalPreparado.espaco(x, y, z);   // o canal PREPARADO
    const liquido = OB.criar(THREE, { qualidade: Q, conteudo: 'irrigante', dente, campoCanal: espaco });
    const obt = OB.criar(THREE, { qualidade: Q, dente, campoCanal: espaco });
    dente.modelo.add(liquido.grupo); dente.modelo.add(obt.grupo);
    info.liquido = liquido.seguir(canal, { ct: info.agulha.alvo }); info.obt = obt.seguir(canal, { recuo });
    liquido.preencher(0); obt.preencher(0);
    const todos = () => [dente, ...Object.values(O), liquido, obt];

    const entrarJa = (o, extra = {}) => { o.grupo.visible = true; o.pose({ profundidade: 1, ...extra }, { instantaneo: true }); };
    function estadoJa(E) {
      Object.entries(O).forEach(([k, o]) => { if (k === E.em) entrarJa(o, E.extra); else { o.grupo.visible = false; o.pose({ profundidade: 0, umidade: 0 }, { instantaneo: true }); } });
      liquido.grupo.visible = true; obt.grupo.visible = true;
      liquido.preencher(E.liquido); obt.preencher(E.obt);
    }
    function aplicar(i, { instantaneo, depois }) {
      dente.pose(estadoDente, { instantaneo: true });
      const E = ESTADOS[i];
      if (instantaneo) { estadoJa(E); return 0; }
      liquido.grupo.visible = true; obt.grupo.visible = true;
      // adiante: o instrumento anterior sai de cena; o do passo entra (a ponta desce pelo trilho)
      Object.entries(O).forEach(([k, o]) => { if (k !== E.em) { o.grupo.visible = false; o.pose({ profundidade: 0, umidade: 0 }, { instantaneo: true }); } });
      const entrar = (o, extra = {}, d = 2.4) => { o.grupo.visible = true; o.estado.profundidade = 0; o.aplicar(); return o.pose({ profundidade: 1, ...extra }, { duracaoEntrada: d, duracaoUmidade: 3.2 }); };
      const nivel = (ob, t, d, atraso = 0) => { depois(atraso, () => ob.pose({ preenchimento: t }, { duracao: d })); return atraso + d; };
      if (i === 1) { liquido.preencher(0); obt.preencher(0); return Math.max(entrar(O.agulha), nivel(liquido, 1, 2.2, 1.9)); }
      if (i === 2) { liquido.preencher(1); obt.preencher(0); return Math.max(entrar(O.papel, E.extra, 2.2), nivel(liquido, 0, 2.6, 1.8)); }
      if (i === 3) { liquido.preencher(0); obt.preencher(0); return entrar(O.guta); }
      if (i === 4) { liquido.preencher(0); obt.preencher(0); return entrar(O.espacador, {}, 2.0); }
      if (i === 5) { liquido.preencher(0); obt.preencher(0); return nivel(obt, 1, 4.2, 0.2); }
      estadoJa(E); return 0;
    }
    const M = B.maquina({ nomes: PASSOS, aplicar, objetos: todos });

    const tr = O.guta.seguindo ? O.guta.seguindo.trilho : A.nucleo.trilho(canal);
    const ancoras = {
      canal: dente.ancoras[`acessoCorteCanal${CANAL}`] || dente.ancoras[`entrada${CANAL}`],
      ct: B.ancora(THREE, dente.modelo, `ct${CANAL}`, tr.em(info.guta.ct).p),
      agulha: O.agulha.ancoras.ponta, janela: O.agulha.ancoras.janela,
      liquido: liquido.ancoras.frente || liquido.ancoras.meio,
      papel: O.papel.ancoras.ponta, guta: O.guta.ancoras.ponta, espacador: O.espacador.ancoras.ponta,
      obturacao: obt.ancoras.meio || obt.ancoras.frente, apice: obt.ancoras.apice,
    };
    const plano = (dente.cortes.acesso || dente.cortes.longitudinal).plano;
    const nH = [plano.n[0], 0, plano.n[2]]; const l = Math.hypot(nH[0], nH[2]) || 1;
    const eD = dente.esfera('acesso-corte');
    // um enquadramento só (o dente em corte, mais perto): os instrumentos saem do quadro por cima,
    // como no deck da família; a aula decide se abre o quadro
    const sph = B.esferaDe(THREE, grupo, [{ esfera: new THREE.Sphere(eD.center, eD.radius * 0.82), de: dente.grupo }]);
    const ENQ = { centro: sph.center.toArray(), raio: sph.radius, direcao: B.direcaoNoGrupo(THREE, grupo, dente.modelo, [nH[0] / l, 0.09, nH[2] / l]), cima: [0, 1, 0] };
    const enquadramento = () => ({ ...ENQ });
    const cena = {
      id: ID, grupo, dente, objetos: { dente, ...O, liquido, obturacao: obt }, passos: PASSOS.slice(), canal: CANAL, info, preparo: PAR, tamanhos: T,
      get indice() { return M.indice; },
      passo: M.passo, atualizar: M.atualizar, ocupado: M.ocupado,
      ancoras, rotulos: (i = M.indice ?? 0) => ROTULOS[i].filter((k) => ancoras[k]),
      enquadramento,
      mostrar: B.mostrador({ grupo, raizes: () => [...Object.values(O).map((o) => o.grupo), liquido.grupo, obt.grupo], M, proprio: DD.proprio, dente }),
      esfera(i) { const e = enquadramento(i); return new THREE.Sphere(new THREE.Vector3(...e.centro), e.raio); },
      dispose() {
        [...Object.values(O), liquido, obt].forEach((o) => { dente.modelo.remove(o.grupo); o.dispose && o.dispose(); });
        dente.modelo.remove(ancoras.ct);
        if (DD.proprio) { grupo.remove(dente.grupo); dente.dispose(); }
        if (grupo.parent) grupo.parent.remove(grupo);
      },
    };
    M.passo(opts.passo ?? 0, { instantaneo: true });
    return cena;
  }

  A.cenas[ID] = {
    id: ID, nome: 'Obturação: irrigação → papel → guta → espaçador → obturação', passos: PASSOS.slice(),
    objetos: ['agulha-irrigacao', 'cone-papel', 'cone-guta', 'espacador', 'obturacao'], montar,
  };
})(typeof window !== 'undefined' ? window : globalThis);
