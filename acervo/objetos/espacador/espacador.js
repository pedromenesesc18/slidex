/* Slidex · acervo 3D · espacador — Espaçador digital (condensação lateral).

   Script clássico. Usa o gerador de cone-guta: carregue, nesta ordem, acervo/nucleo/nucleo.js →
   acervo/materiais/materiais.js → acervo/materiais/instrumentos.js → acervo/objetos/cone-guta/cone-guta.js
   → este arquivo (usar.mjs segue o "depende"). API: a de cone-guta (objetos/cone-guta/ficha.md).

   Preset "espacador" do gerador cone-guta: ISO 3630-3:2015 (Tabela 2: 010–045, d2 a 3 mm, d3 a
   16 mm, .02; parte de trabalho ≥ 16 mm), ponta aguda, aço inox polido (material: 'niti' opcional),
   cabo em barril com sulcos em anel na cor ISO. seguir(curva, { profundidade, aquem = 1 }).
   Números de norma × forma desenhada: ficha.md.

     const e = SlidexAcervo.objetos['espacador'].criar(THREE, { qualidade: 'ultra', tamanho: 25 });
     dente.modelo.add(e.grupo); e.seguir(dente.canais.MV, { profundidade: 0, acima: 9 }); e.pose({ profundidade: 1 }); */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  // o que difere do preset (nada: o preset do gerador já é este objeto)
  const OPCOES = {};
  A.objetos['espacador'] = {
    id: 'espacador',
    nome: 'Espaçador digital (condensação lateral)',
    base: 'cone-guta', preset: 'espacador', opcoes: OPCOES,
    criar(THREE, opts = {}) {
      const B = A.objetos['cone-guta'];
      if (!B) throw new Error('[acervo] espacador: carregue acervo/objetos/cone-guta/cone-guta.js antes (o gerador).');
      // convenção de objeto-gerador: gerar(THREE, opts, preset); sem ela, criar com opts.preset
      return B.gerar ? B.gerar(THREE, { ...OPCOES, ...opts }, 'espacador') : B.criar(THREE, { ...OPCOES, ...opts, preset: 'espacador' });
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
