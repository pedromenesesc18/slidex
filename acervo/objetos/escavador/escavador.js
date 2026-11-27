/* Slidex · acervo 3D · escavador — Escavador endodôntico de haste longa, colher nas duas pontas.

   Preset "escavador" do GERADOR instrumental-mao (cabo + haste + ponta ativa): colher (campo de distância do núcleo) de Ø 1 / 1,5 / 2 mm (opts.diametro, padrão 1,5), contra-ângulo de 75°.
   Poses: inteiro, ponta, pontaB, uso.

   Script clássico. Carregue, nesta ordem: acervo/nucleo/nucleo.js → acervo/materiais/instrumentos.js →
   acervo/objetos/instrumental-mao/instrumental-mao.js → este arquivo (usar.mjs segue o "depende").

     const o = SlidexAcervo.objetos['escavador'].criar(THREE, { qualidade, diametro: 1 | 1.5 | 2 });
     scene.add(o.grupo); o.pose('inteiro'); onFrame((t, now, dt) => o.atualizar(dt));

   Medidas (norma/catálogo × forma desenhada): ficha.md. API: a do gerador (objetos/instrumental-mao/ficha.md). */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  // o preset já tem tudo; OPCOES = o que este objeto muda nele (nada)
  const OPCOES = {};
  A.objetos['escavador'] = {
    id: 'escavador',
    nome: 'Escavador endodôntico de haste longa (colher)',
    base: 'instrumental-mao', preset: 'escavador', opcoes: OPCOES,
    criar(THREE, opts = {}) {
      const B = A.objetos['instrumental-mao'];
      if (!B) throw new Error('[acervo] escavador: carregue acervo/objetos/instrumental-mao/instrumental-mao.js antes (o gerador).');
      // convenção de objeto-gerador: gerar(THREE, opts, preset); sem ela, criar com opts.preset
      return B.gerar ? B.gerar(THREE, { ...OPCOES, ...opts }, 'escavador') : B.criar(THREE, { ...OPCOES, ...opts, preset: 'escavador' });
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
