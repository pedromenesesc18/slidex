/* Slidex · acervo 3D · arco-ostby — arco de Ostby (porta-lençol fechado, de plástico).

   Anel fechado, quase circular (um polígono de lados curvos), chato, com PONTAS para fora onde o
   lençol é preso; plástico translúcido (radiolúcido). Script clássico; precisa de
   acervo/nucleo/nucleo.js; usa acervo/materiais/isolamento.js se carregado.

     const a = SlidexAcervo.objetos['arco-ostby'].criar(THREE, {});
     a.pose('sozinho');   // sozinho | prendendo
     lencol.prender((xb, zb) => a.borda(xb, zb, 127), { pinos: a.pinosDaBorda });

   Coordenadas: mm; anel no plano y = 0, centro na origem. Medidas: ficha.md (forma desenhada). */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  const N = A.nucleo;
  if (!N) throw new Error('[acervo] arco-ostby: carregue acervo/nucleo/nucleo.js antes.');

  const MEDIDAS = {
    unidade: 'mm',
    diametro: { externo: 100, comPontas: 110, origem: 'forma desenhada (o lençol de 127 mm cobre o anel e vai às pontas); conferir com o arco do autor' },
    banda: { largura: 5.5, espessura: 2.4, origem: 'forma desenhada sobre a foto do material' },
    pontas: { quantidade: 10, comprimento: 6, origem: 'forma desenhada sobre a foto do material' },
  };
  const R = 47;        // raio médio da banda
  const NL = 10;       // lados / pontas

  function criar(THREE, opts = {}) {
    const t0 = performance.now();
    const ultra = opts.qualidade === 'ultra';
    const Mt = A.materiais;
    const mat = Mt && Mt.plasticoArco ? Mt.plasticoArco(THREE, { tipo: 'translucido' }) : new THREE.MeshPhysicalMaterial({ color: '#e9eef2', roughness: 0.2, transmission: 0.5 });
    const W = 2.75;   // meia-largura da banda
    // raio da linha média: lados levemente achatados (polígono de cantos arredondados) + ponta em cada canto
    const raioEm = (a) => {
      const f = Math.cos(((a * NL) / 2) % Math.PI - Math.PI / 2);   // 1 no canto, cos(π/2)… no meio do lado
      return R * (1 - 0.035 * (1 - Math.abs(f)));
    };
    const pontaEm = (a) => {
      const k = Math.round((a / (2 * Math.PI)) * NL); const d = a - (k * 2 * Math.PI) / NL;
      const w = 0.13;   // meia-largura angular da ponta (rad)
      const t = Math.max(0, 1 - Math.abs(d) / w);
      return 6.0 * Math.pow(t, 1.6);
    };
    const nA = ultra ? 1440 : 720;
    const sh = new THREE.Shape(); const furo = new THREE.Path();
    for (let i = 0; i <= nA; i++) {
      const a = (i / nA) * Math.PI * 2;
      const r = raioEm(a) + W + pontaEm(a);
      if (i === 0) sh.moveTo(r * Math.cos(a), r * Math.sin(a)); else sh.lineTo(r * Math.cos(a), r * Math.sin(a));
    }
    for (let i = nA; i >= 0; i--) {
      const a = (i / nA) * Math.PI * 2; const r = raioEm(a) - W;
      if (i === nA) furo.moveTo(r * Math.cos(a), r * Math.sin(a)); else furo.lineTo(r * Math.cos(a), r * Math.sin(a));
    }
    sh.holes.push(furo);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 1.2, bevelEnabled: true, bevelThickness: 0.6, bevelSize: 0.55, bevelSegments: ultra ? 5 : 3, curveSegments: 4, steps: 1 });
    g.translate(0, 0, -0.6); g.rotateX(-Math.PI / 2);
    g.computeBoundingSphere();
    const grupo = new THREE.Group(); grupo.name = 'arco-ostby';
    const corpo = new THREE.Group(); grupo.add(corpo);
    const anel = new THREE.Mesh(g, mat); anel.name = 'arco'; anel.castShadow = true; anel.receiveShadow = true; corpo.add(anel);
    const partes = { arco: anel };
    function borda(xb, zb, S = 127) {
      // a borda do lençol vai para fora das pontas: raio = R + W + 4 na direção do ponto
      const a = Math.atan2(-zb, xb);
      const r = raioEm(a) + W + 4.5;
      void S;
      return [r * Math.cos(a), 1.0, -r * Math.sin(a)];
    }
    // onde a borda do lençol prende: o ponto de borda() em cada ponta (para lencol.prender)
    const pinosDaBorda = Array.from({ length: NL }, (_, k) => { const a = (k * 2 * Math.PI) / NL; const r = raioEm(a) + W + 4.5; return [r * Math.cos(a), 1.0, -r * Math.sin(a)]; });
    const estado = { giro: 0, velGiro: 0, descida: 0, inclinar: 0 };
    const POSES = { sozinho: { descida: 0, inclinar: 0.35, velGiro: 0.25 }, prendendo: { descida: 0, inclinar: 0, velGiro: 0 } };
    let tweens = [];
    function pose(p, o = {}) {
      const st = typeof p === 'string' ? POSES[p] : p;
      if (!st) throw new Error(`[acervo] arco-ostby: pose "${p}" não existe`);
      tweens = [];
      if (st.velGiro !== undefined) estado.velGiro = st.velGiro;
      if (o.instantaneo) { Object.assign(estado, st); if (!st.velGiro) estado.giro = 0; aplicar(); return 0; }
      const dur = o.duracao || 1.2;
      ['descida', 'inclinar'].forEach((k) => { if (st[k] !== undefined) tweens.push({ k, de: estado[k], para: st[k], t: 0, dur }); });
      if (!st.velGiro) tweens.push({ k: 'giro', de: estado.giro, para: Math.round(estado.giro / (2 * Math.PI / NL)) * (2 * Math.PI / NL), t: 0, dur });
      return dur;
    }
    function atualizar(dt) {
      tweens = tweens.filter((w) => { w.t += dt; const p = Math.min(1, w.t / w.dur); estado[w.k] = w.de + (w.para - w.de) * N.ease(p); return p < 1; });
      if (!tweens.some((w) => w.k === 'giro')) estado.giro += dt * estado.velGiro;
      aplicar();
    }
    function aplicar() { corpo.position.y = estado.descida; corpo.rotation.set(estado.inclinar, estado.giro, 0, 'YXZ'); }
    aplicar();
    const ancoras = {};
    [['ponta', [R + W + 6, 0, 0]], ['anel', [0, 1.5, R]]].forEach(([k, p]) => { const o = new THREE.Object3D(); o.position.set(...p); corpo.add(o); ancoras[k] = o; });
    return {
      grupo, corpo, partes, materiais: { arco: mat }, ancoras, poses: POSES, estado, pose, atualizar, aplicar, borda, pinosDaBorda, medidas: MEDIDAS,
      dispose: () => { g.dispose(); mat.dispose(); },
      info: { triangulos: g.index ? g.index.count / 3 : g.attributes.position.count / 3, ms: Math.round(performance.now() - t0) },
      ocupado: () => Math.max(0, ...tweens.map((w) => w.dur - w.t)),
    };
  }

  A.objetos['arco-ostby'] = { id: 'arco-ostby', nome: 'Arco de Ostby (porta-lençol circular)', medidas: MEDIDAS, criar };
})(typeof window !== 'undefined' ? window : globalThis);
