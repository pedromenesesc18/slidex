/* Slidex · acervo 3D · cone-papel — Cone de papel absorvente.

   ESQUELETO gerado por acervo/ferramentas/novo-objeto.mjs (preset de um gerador): troque os TODO.

   Script clássico. Usa o gerador de cone-guta: carregue, nesta ordem, acervo/nucleo/nucleo.js → acervo/materiais/instrumentos.js →
   acervo/objetos/cone-guta/cone-guta.js (e as dependências dele) → este arquivo (usar.mjs segue o "depende").

     const o = SlidexAcervo.objetos['cone-papel'].criar(THREE, { qualidade: 'ultra' });

   Preset "cone-papel" do gerador + OPCOES abaixo (o que muda em relação a ele). Números de tabela e
   forma desenhada: ficha.md. API: a mesma de cone-guta (ver objetos/cone-guta/ficha.md). */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  // TODO: só o que difere do preset (cada número com origem na ficha)
  const OPCOES = {};
  A.objetos['cone-papel'] = {
    id: 'cone-papel',
    nome: 'Cone de papel absorvente',
    base: 'cone-guta', preset: 'cone-papel', opcoes: OPCOES,
    criar(THREE, opts = {}) {
      const B = A.objetos['cone-guta'];
      if (!B) throw new Error('[acervo] cone-papel: carregue acervo/objetos/cone-guta/cone-guta.js antes (o gerador).');
      // convenção de objeto-gerador: gerar(THREE, opts, preset); sem ela, criar com opts.preset
      return B.gerar ? B.gerar(THREE, { ...OPCOES, ...opts }, 'cone-papel') : B.criar(THREE, { ...OPCOES, ...opts, preset: 'cone-papel' });
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
