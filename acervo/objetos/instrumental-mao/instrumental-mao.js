/* Slidex · acervo 3D · instrumental-mao — Instrumental clínico de mão (gerador: cabo, haste e ponta ativa).

   ESQUELETO gerado por acervo/ferramentas/novo-objeto.mjs: troque cada TODO e apague este aviso.

   Script clássico (abre do disco, sem rede; o bundle.mjs embute no HTML único). Carregue DEPOIS de
   acervo/nucleo/nucleo.js → acervo/materiais/instrumentos.js (usar.mjs faz isso a partir da entrada do catálogo).

     const o = SlidexAcervo.objetos['instrumental-mao'].criar(THREE, { qualidade: 'ultra' | 'padrao' });
     scene.add(o.grupo);
     o.pose('inteiro');               // TODO: as poses do objeto (POSES abaixo)
     onFrame((t, now, dt) => o.atualizar(dt));

   API comum do acervo (acervo/README.md, "API comum dos objetos"): { grupo, partes, poses, pose(),
   atualizar(dt), materiais, ancoras, medidas, info, dispose(), enquadramento(pose) } (+ cortar(plano)
   opcional, seguir(curva, { profundidade, ct, recuo, acima, retoAte }) como a lima).

   Coordenadas: mm, +y para cima, grupo centralizado. Modelo: eixo +y, PONTA em y = 0 (a convenção
   dos instrumentos e do trilho do núcleo). TODO: confirme ou descreva as suas.
   Medidas: MEDIDAS abaixo e ficha.md — cada número com a origem (medida de TABELA com fonte, ou
   FORMA DESENHADA). Nada inventado: o que falta vira pergunta ao autor na ficha. */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  const ID = 'instrumental-mao';

  // TODO: as medidas de verdade. { valor, origem }: origem = 'tabela: <fonte>' ou 'forma desenhada'.
  // O conferir.mjs reprova enquanto houver TODO numa origem.
  const MEDIDAS = {
    unidade: 'mm',
    comprimento: { valor: 16, origem: 'TODO: forma provisória do esqueleto' },
    diametro: { valor: 0.25, origem: 'TODO: forma provisória do esqueleto' },
  };

  const easeLocal = (x) => { x = Math.min(1, Math.max(0, x)); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };

  function criar(THREE, opts = {}) {
    const t0 = (typeof performance !== 'undefined' ? performance : Date).now();
    const N = A.nucleo;
    const ease = (N && N.ease) || easeLocal;
    const ultra = opts.qualidade === 'ultra';
    const L = opts.comprimento ?? MEDIDAS.comprimento.valor;
    const R = (opts.diametro ?? MEDIDAS.diametro.valor) / 2;

    const grupo = new THREE.Group(); grupo.name = ID;
    const pivo = new THREE.Group(); grupo.add(pivo);                 // giro de vitrine
    const modelo = new THREE.Group(); modelo.name = ID + '-modelo'; pivo.add(modelo);
    modelo.position.y = -L / 2;                                       // centraliza (ponta em y = −L/2 no grupo)

    // ------------------------------------------------ materiais (um por parte: esmaecer um não apaga os outros)
    // TODO: os da família (instrumentos) ou da biblioteca comum (SlidexAcervo.materiais)
    const M = A.materiais || {};
    const materiais = {
      corpo: (A.familias && A.familias.instrumentos ? A.familias.instrumentos.materiais.acoInox(THREE, { brilho: 'polido' }) : null) || new THREE.MeshStandardMaterial({ color: '#cfd3d8', metalness: 0.9, roughness: 0.3 }),
    };

    // ------------------------------------------------ geometria
    // TODO: a forma de verdade. Peça de torno: SlidexAcervo.familias.instrumentos.geo.revolucao;
    // forma orgânica / camadas: campo de distância + N.malhar + N.geometria (dente-36, grampo).
    const partes = {};
    const geo = new THREE.CylinderGeometry(R, R, L, ultra ? 64 : 32, Math.max(8, Math.ceil(L / (ultra ? 0.08 : 0.16))));
    geo.translate(0, L / 2, 0);                                       // ponta em y = 0
    partes.corpo = new THREE.Mesh(geo, materiais.corpo);
    partes.corpo.name = 'corpo'; partes.corpo.castShadow = true; partes.corpo.receiveShadow = true;
    modelo.add(partes.corpo);

    // ------------------------------------------------ âncoras (rótulos: api.label(el, o.ancoras.ponta))
    const ancoras = {};
    const ancora = (nome, p) => { const a = new THREE.Object3D(); a.name = 'ancora-' + nome; a.position.set(p[0], p[1], p[2]); modelo.add(a); ancoras[nome] = a; return a; };
    ancora('ponta', [0, 0, 0]);
    ancora('meio', [R, L / 2, 0]);                                    // TODO: as âncoras que a aula vai rotular

    // ------------------------------------------------ estado, poses e animação
    // TODO: estados prontos do objeto (o que a aula mostra), cada um com os valores do estado
    const estado = { inclinar: 0, giro: 0, velGiro: 0, profundidade: 0, rot: 0 };
    const POSES = {
      inteiro: { inclinar: 0, velGiro: 0.25 },
      deitado: { inclinar: Math.PI / 2, velGiro: 0 },
    };
    let tweens = [];
    function pose(p, o = {}) {
      const st = typeof p === 'string' ? POSES[p] : p;
      if (!st) throw new Error('[acervo] ' + ID + ': pose "' + p + '" não existe (' + Object.keys(POSES).join(', ') + ')');
      tweens = [];
      if (st.velGiro !== undefined) estado.velGiro = st.velGiro;
      const chaves = Object.keys(st).filter((k) => k !== 'velGiro' && typeof st[k] === 'number');
      if (o.instantaneo) { chaves.forEach((k) => { estado[k] = st[k]; }); if (!estado.velGiro) estado.giro = 0; aplicar(); return 0; }
      const dur = o.duracao || 1.2;
      chaves.forEach((k) => tweens.push({ k, de: estado[k], para: st[k], t: 0, dur }));
      if (!estado.velGiro) tweens.push({ k: 'giro', de: estado.giro, para: Math.round(estado.giro / (2 * Math.PI)) * 2 * Math.PI, t: 0, dur });
      return dur;
    }
    function atualizar(dt) {
      tweens = tweens.filter((w) => { w.t += dt; const q = Math.min(1, w.t / w.dur); estado[w.k] = w.de + (w.para - w.de) * ease(q); return q < 1; });
      if (!tweens.some((w) => w.k === 'giro')) estado.giro += dt * estado.velGiro;
      aplicar();
    }
    function aplicar() {
      if (seg) { modelo.position.y = 0; pivo.rotation.set(0, 0, 0); aplicarSeguindo(); return; }
      pivo.rotation.set(estado.inclinar, estado.giro, 0, 'YXZ');
    }

    // ------------------------------------------------ seguir uma linha central (canal) — família instrumentos
    // Como a lima-niti: a peça RETA (eixo +y, ponta em y = 0) segue o trilho do núcleo (referencial
    // sem torção). As partes em DEFORMAVEIS curvam; as outras (cabo, canhão…) vão rígidas na reta
    // acima da entrada. Pendure o grupo no espaço da curva (canais do dente-36: dente.modelo.add(o.grupo)).
    //   seguir(curva, { profundidade 0..1, ct, recuo = 1, acima = 0, retoAte = 0.6 }) · seguir(null) volta
    // TODO: tire este bloco se o objeto não entra em canal; ajuste DEFORMAVEIS.
    const DEFORMAVEIS = ['corpo'];
    const base0 = {};
    DEFORMAVEIS.forEach((k) => { const g = partes[k].geometry; base0[k] = { P: g.attributes.position.array.slice(), N: g.attributes.normal.array.slice() }; g.userData.reta = base0[k].P; });   // forma reta: o encaixe mede a ponta por ela
    let seg = null;
    const mR = new THREE.Matrix4(); const mY = new THREE.Matrix4();
    const ancorasRetas = {};   // posição das âncoras na peça reta (para acompanhar a curva)
    Object.entries(ancoras).forEach(([k, a]) => { ancorasRetas[k] = a.position.toArray(); });
    function aplicarSeguindo() {
      const sTip = seg.tr.sPonta(estado.profundidade, seg.ct, seg.acima);
      DEFORMAVEIS.forEach((k) => {
        const g = partes[k].geometry;
        seg.tr.deformar(base0[k].P, base0[k].N, g.attributes.position.array, g.attributes.normal.array, { sPonta: sTip, rot: estado.rot });
        g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.computeBoundingSphere();
        partes[k].frustumCulled = false;
      });
      // partes rígidas: a reta acima da entrada
      Object.keys(partes).filter((k) => !DEFORMAVEIS.includes(k)).forEach((k) => {
        const m = partes[k]; m.matrixAutoUpdate = false;
        m.matrix.multiplyMatrices(mR.set(...seg.tr.matrizReta(sTip)), mY.makeRotationY(estado.rot)); m.matrixWorldNeedsUpdate = true;
      });
      // âncoras acompanham a curva (a ponta fica na ponta: use-a para medir a distância ao CT)
      Object.entries(ancorasRetas).forEach(([k, p]) => { const q = seg.tr.ponto(sTip - p[1], p[0], p[2], estado.rot); ancoras[k].position.set(q[0], q[1], q[2]); });
    }
    function seguir(curva, o = {}) {
      if (!curva) {
        if (seg) {
          seg = null; modelo.position.y = -L / 2;
          DEFORMAVEIS.forEach((k) => { const g = partes[k].geometry; g.attributes.position.array.set(base0[k].P); g.attributes.normal.array.set(base0[k].N); g.attributes.position.needsUpdate = true; g.attributes.normal.needsUpdate = true; g.computeBoundingSphere(); partes[k].frustumCulled = true; });
          Object.values(partes).forEach((m) => { m.matrixAutoUpdate = true; });
          Object.entries(ancorasRetas).forEach(([k, p]) => ancoras[k].position.set(p[0], p[1], p[2]));
          aplicar();
        }
        return null;
      }
      if (!N || !N.trilho) throw new Error('[acervo] instrumental-mao: seguir() precisa de acervo/nucleo/nucleo.js (trilho) carregado antes');
      const tr = N.trilho(curva, { retoAte: o.retoAte ?? 0.6 });
      const ct = Math.min(tr.comprimento, Math.max(0, o.ct ?? tr.comprimento - (o.recuo ?? 1)));
      seg = { tr, ct, acima: o.acima ?? 0 };
      if (o.profundidade !== undefined) estado.profundidade = o.profundidade;
      aplicar();
      return { comprimento: tr.comprimento, ct, recuo: tr.comprimento - ct, acima: seg.acima };
    }

    // ------------------------------------------------ cortar (opcional)
    // TODO (se o objeto tem interior para mostrar): cortar({ o, n }) → { a, b, tampa } com duas metades
    // de geometria real e a tampa pintada pelo campo (N.dividir + N.campoDoCorte; modelo: dente-36).

    // enquadramento sugerido por pose (centro e raio em mm, coordenadas do grupo) para a câmera do deck
    function enquadramento() { return { alvo: [0, 0, 0], raio: L / 2 + 1 }; }
    function dispose() { grupo.traverse((m) => { if (m.geometry) m.geometry.dispose(); }); Object.values(materiais).forEach((m) => m.dispose()); }

    aplicar();
    let tri = 0;
    grupo.traverse((m) => { if (m.isMesh) tri += (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3; });
    return {
      grupo, pivo, modelo, partes, materiais, ancoras, poses: POSES, estado, pose, atualizar, aplicar, enquadramento, dispose,
      medidas: MEDIDAS, info: { triangulos: tri, ms: Math.round((typeof performance !== 'undefined' ? performance : Date).now() - t0) },
      ocupado: () => Math.max(0, ...tweens.map((w) => w.dur - w.t)),
      seguir, get seguindo() { return seg ? { trilho: seg.tr, ct: seg.ct, acima: seg.acima, sPonta: seg.tr.sPonta(estado.profundidade, seg.ct, seg.acima) } : null; },
    };
  }

  A.objetos[ID] = { id: ID, nome: 'Instrumental clínico de mão (gerador: cabo, haste e ponta ativa)', medidas: MEDIDAS, criar };
})(typeof window !== 'undefined' ? window : globalThis);
