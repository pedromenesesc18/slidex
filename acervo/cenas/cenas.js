/* Slidex · acervo 3D · cenas/cenas.js — a máquina comum das CENAS PRONTAS do acervo.

   Uma cena pronta é uma combinação CONFERIDA de objetos do acervo (o grampo no colo do dente, a lima
   no canal até o CT, a sequência da obturação…), montada já encaixada e com PASSOS animáveis, para
   uma aula chamar com uma linha. Cada cena é um script clássico (abre do disco, sem rede) que
   registra SlidexAcervo.cenas['<id>'] e usa esta máquina. Carregue, nesta ordem: o núcleo, os
   materiais, os objetos da cena (o usar.mjs copia tudo: `usar.mjs <deck> cena:<id>`), ESTE arquivo
   e depois o arquivo da cena.

     const c = SlidexAcervo.cenas.isolamento.montar(api, { dente: 'dente-46', qualidade: r.preset.malha });
     c.passos                               // ['dente', 'grampo', 'sobre-grampo', 'no-colo', 'arco']
     api.onSlide(({ step, instant }) => api.busy(c.passo(step, { instantaneo: instant })));
     api.onFrame((t, now, dt) => c.atualizar(api.print ? 0 : dt));

   API comum de uma cena montada:
     grupo                 Object3D raiz (já em api.scene ou em opts.pai); o dente fica dentro dele
     dente                 a instância do dente (tudo o que encaixa nele pende de dente.modelo)
     objetos               { nome: instância do acervo } (grampo, lima, cone…)
     passos                nomes dos passos, na ordem
     passo(i | nome, { instantaneo }) → duração (s)   cada passo é um ESTADO COMPLETO: o passo seguinte
                           anima a coreografia; qualquer outro (salto, voltar, PDF, movimento reduzido,
                           instantaneo) aplica o estado já. Para api.busy.
     indice                o passo atual (null antes do primeiro)
     atualizar(dt)         relógio da cena (agenda + objetos); determinístico (sem Date.now)
     ocupado()             segundos até a coreografia do passo atual terminar
     ancoras               { nome: Object3D } para api.label (rótulos são HTML, nunca textura)
     rotulos(i)            nomes das âncoras que fazem sentido no passo i (sugestão; a aula decide)
     enquadramento(i)      { centro: [x,y,z], raio, direcao: [x,y,z], cima: [0,1,0] } no referencial do
                           grupo: SUGESTÃO de câmera (de onde olhar) para o passo i
     esfera(i)             THREE.Sphere do enquadramento (para api.fit), no referencial do grupo
     mostrar(v)            false: esconde os objetos da cena (também os pendurados num dente compartilhado);
                           true: mostra de novo, no passo atual. Para trocar de cena sobre o mesmo dente
     dispose()             tira da cena e libera o que a cena criou (o dente só se foi ela que criou)
   Opções comuns: dente ('dente-36' | 'dente-46' | uma instância de dente já em cena: a cena usa e
   não remove), qualidade ('ultra' | 'padrao'; padrão 'padrao'), pai (Object3D), passo (inicial).

   O equilíbrio tela × ponte é da AULA, não da cena: a cena expõe passos e enquadramentos, não força
   transição nem câmera. A máquina daqui: alvo (api | THREE), dente (cria ou reutiliza), agenda no
   tempo da cena (sem setTimeout: o QA congela o relógio) e a sequência de passos. */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.cenas = A.cenas || {};
  if (A.cenasBase && A.cenasBase.versao) return;
  const B = (A.cenasBase = { versao: 1 });

  // alvo: o api do Slidex (THREE, scene) ou o próprio THREE (com opts.pai | opts.scene)
  B.alvo = (alvo, opts = {}) => {
    if (alvo && alvo.THREE) return { THREE: alvo.THREE, pai: opts.pai || alvo.scene || null };
    if (alvo && alvo.Object3D) return { THREE: alvo, pai: opts.pai || opts.scene || null };
    throw new Error('[acervo] cena: montar(api, opts) ou montar(THREE, { pai: scene, … })');
  };

  // dente: id do catálogo (cria) ou instância já em cena (reutiliza)
  B.dente = (THREE, opts, Q) => {
    const d = opts.dente;
    if (d && typeof d === 'object' && d.modelo) {
      const mod = A.objetos[`dente-${d.especie && d.especie.id ? d.especie.id : '36'}`];
      return { dente: d, modulo: mod, id: mod ? mod.id : 'dente-36', proprio: false };
    }
    const id = d || 'dente-36';
    const mod = A.objetos[id];
    if (!mod || !mod.criar) throw new Error(`[acervo] cena: o dente "${id}" não está carregado (usar.mjs <deck> cena:<id> --dente ${id}).`);
    if (mod.definirLado) mod.definirLado(mod.lado);
    return { dente: mod.criar(THREE, { qualidade: Q }), modulo: mod, id, proprio: true };
  };

  // o objeto precisa estar carregado
  B.objeto = (id, cena) => {
    const o = A.objetos[id];
    if (!o) throw new Error(`[acervo] cena ${cena}: falta o objeto "${id}" (node acervo/ferramentas/usar.mjs <deck> cena:${cena}).`);
    return o;
  };

  // a máquina de passos: { nomes, aplicar(i, { instantaneo, de, depois }) → duração, objetos: [instâncias com atualizar] }
  B.maquina = ({ nomes, aplicar, objetos }) => {
    let agenda = [];
    let atual = null; let resta = 0;
    const depois = (t, fn) => { agenda.push({ t, fn }); };
    const rodarAgenda = (dt) => {
      for (let k = 0; k < 8 && agenda.length; k++) {
        agenda.forEach((e) => { e.t -= k ? 0 : dt; });
        const vence = agenda.filter((e) => e.t <= 1e-9);
        if (!vence.length) break;
        agenda = agenda.filter((e) => !vence.includes(e));
        vence.forEach((e) => e.fn());
      }
    };
    const indice = (x) => {
      const i = typeof x === 'number' ? x : nomes.indexOf(x);
      if (i < 0 || i >= nomes.length || !Number.isInteger(i)) throw new Error(`[acervo] cena: passo "${x}" não existe (${nomes.join(', ')})`);
      return i;
    };
    const M = {
      get indice() { return atual; },
      depois,
      passo(x, o = {}) {
        const i = indice(Math.min(typeof x === 'number' ? x : indice(x), nomes.length - 1));
        // o que a coreografia anterior ainda ia fazer acontece já (clique apressado)
        for (let k = 0; k < 8 && agenda.length; k++) { const pend = agenda; agenda = []; pend.forEach((e) => e.fn()); }
        const de = atual;
        if (i === de && !o.instantaneo) return Math.max(0, resta);
        const instantaneo = Boolean(o.instantaneo) || de === null || i !== de + 1;
        atual = i;
        let d = aplicar(i, { instantaneo, de, depois }) || 0;
        if (instantaneo) {
          for (let k = 0; k < 8 && agenda.length; k++) { const pend = agenda; agenda = []; pend.forEach((e) => e.fn()); }
          objetos().forEach((ob) => ob && ob.atualizar && ob.atualizar(0));
          d = 0;
        }
        resta = d;
        return d;
      },
      atualizar(dt) {
        rodarAgenda(dt);
        objetos().forEach((ob) => ob && ob.atualizar && ob.atualizar(dt));
        resta = Math.max(0, resta - dt);
      },
      ocupado: () => Math.max(resta, ...agenda.map((e) => e.t), ...objetos().map((ob) => (ob && ob.ocupado ? ob.ocupado() : 0))),
    };
    return M;
  };

  // mostrar(v): esconde a cena inteira (os objetos dela — inclusive os pendurados num dente
  // compartilhado — e o dente, se foi ela que o criou) ou a mostra de volta no passo atual
  // (reaplicado na hora). Para trocar de cena sobre o MESMO dente (ponte: o 36 isolado vira o 36
  // do acesso).
  B.mostrador = ({ grupo, raizes, M, proprio, dente }) => (v) => {
    // o grupo fica visível: um dente compartilhado mora no grupo da cena que o criou
    grupo.visible = true;
    if (!v) { if (proprio) dente.grupo.visible = false; raizes().forEach((r) => { if (r) r.visible = false; }); return 0; }
    dente.grupo.visible = true;   // a cena que aparece precisa do dente (mesmo o de outra cena)
    M.passo(M.indice ?? 0, { instantaneo: true });   // o passo reaplica a visibilidade de cada objeto
    return 0;
  };

  // enquadramento: esfera de pontos/caixas no referencial do grupo da cena
  B.esferaDe = (THREE, grupo, partes) => {
    grupo.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(grupo.matrixWorld).invert();
    const box = new THREE.Box3(); const bb = new THREE.Box3(); const m = new THREE.Matrix4();
    partes.forEach((p) => {
      if (!p) return;
      if (p.esfera) {   // { esfera: dente.esfera(pose), de: dente.grupo } (esfera no referencial de `de`)
        const c = p.esfera.center.clone().applyMatrix4(m.multiplyMatrices(inv, p.de.matrixWorld)); const r = p.esfera.radius;
        box.union(new THREE.Box3(c.clone().subScalar(r), c.clone().addScalar(r))); return;
      }
      if (Array.isArray(p)) { box.expandByPoint(new THREE.Vector3(...p)); return; }
      p.traverse((o) => {
        if (!o.isMesh || !o.geometry) return;
        for (let q = o; q && q !== grupo; q = q.parent) if (!q.visible) return;
        if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
        m.multiplyMatrices(inv, o.matrixWorld); bb.copy(o.geometry.boundingBox).applyMatrix4(m); box.union(bb);
      });
    });
    return box.getBoundingSphere(new THREE.Sphere());
  };
  // direção (modelo do dente) → referencial do grupo da cena
  B.direcaoNoGrupo = (THREE, grupo, de, v) => {
    grupo.updateMatrixWorld(true);
    const m = new THREE.Matrix4().copy(grupo.matrixWorld).invert().multiply(de.matrixWorld);
    return new THREE.Vector3(...v).transformDirection(m).toArray();
  };
  // ponto (modelo do dente) → Object3D âncora pendurado no modelo
  B.ancora = (THREE, pai, nome, p) => { const o = new THREE.Object3D(); o.name = `ancora-${nome}`; o.position.set(...p); pai.add(o); return o; };
})(typeof window !== 'undefined' ? window : globalThis);
