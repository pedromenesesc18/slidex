/* Slidex · acervo 3D · agulha-irrigacao — Agulha de irrigação endodôntica (ponta aberta ou com saída lateral).

   ESQUELETO gerado por acervo/ferramentas/novo-objeto.mjs (preset de um gerador): troque os TODO.

   Script clássico. Usa o gerador de cone-guta: carregue, nesta ordem, acervo/nucleo/nucleo.js → acervo/materiais/instrumentos.js →
   acervo/objetos/cone-guta/cone-guta.js (e as dependências dele) → este arquivo (usar.mjs segue o "depende").

     const o = SlidexAcervo.objetos['agulha-irrigacao'].criar(THREE, { qualidade: 'ultra' });

   Preset "agulha-irrigacao" do gerador + OPCOES abaixo (o que muda em relação a ele). Números de tabela e
   forma desenhada: ficha.md. API: a mesma de cone-guta (ver objetos/cone-guta/ficha.md). */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  // TODO: só o que difere do preset (cada número com origem na ficha)
  const OPCOES = {};
  A.objetos['agulha-irrigacao'] = {
    id: 'agulha-irrigacao',
    nome: 'Agulha de irrigação endodôntica (ponta aberta ou com saída lateral)',
    base: 'cone-guta', preset: 'agulha-irrigacao', opcoes: OPCOES,
    criar(THREE, opts = {}) {
      const B = A.objetos['cone-guta'];
      if (!B) throw new Error('[acervo] agulha-irrigacao: carregue acervo/objetos/cone-guta/cone-guta.js antes (o gerador).');
      // convenção de objeto-gerador: gerar(THREE, opts, preset); sem ela, criar com opts.preset
      return B.gerar ? B.gerar(THREE, { ...OPCOES, ...opts }, 'agulha-irrigacao') : B.criar(THREE, { ...OPCOES, ...opts, preset: 'agulha-irrigacao' });
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
