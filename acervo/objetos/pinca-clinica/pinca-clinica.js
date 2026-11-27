/* Slidex · acervo 3D · pinca-clinica — Pinça clínica (tipo College, angulada).

   ESQUELETO gerado por acervo/ferramentas/novo-objeto.mjs (preset de um gerador): troque os TODO.

   Script clássico. Usa o gerador de instrumental-mao: carregue, nesta ordem, acervo/nucleo/nucleo.js → acervo/materiais/instrumentos.js →
   acervo/objetos/instrumental-mao/instrumental-mao.js (e as dependências dele) → este arquivo (usar.mjs segue o "depende").

     const o = SlidexAcervo.objetos['pinca-clinica'].criar(THREE, { qualidade: 'ultra' });

   Preset "pinca-clinica" do gerador + OPCOES abaixo (o que muda em relação a ele). Números de tabela e
   forma desenhada: ficha.md. API: a mesma de instrumental-mao (ver objetos/instrumental-mao/ficha.md). */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  // TODO: só o que difere do preset (cada número com origem na ficha)
  const OPCOES = {};
  A.objetos['pinca-clinica'] = {
    id: 'pinca-clinica',
    nome: 'Pinça clínica (tipo College, angulada)',
    base: 'instrumental-mao', preset: 'pinca-clinica', opcoes: OPCOES,
    criar(THREE, opts = {}) {
      const B = A.objetos['instrumental-mao'];
      if (!B) throw new Error('[acervo] pinca-clinica: carregue acervo/objetos/instrumental-mao/instrumental-mao.js antes (o gerador).');
      // convenção de objeto-gerador: gerar(THREE, opts, preset); sem ela, criar com opts.preset
      return B.gerar ? B.gerar(THREE, { ...OPCOES, ...opts }, 'pinca-clinica') : B.criar(THREE, { ...OPCOES, ...opts, preset: 'pinca-clinica' });
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
