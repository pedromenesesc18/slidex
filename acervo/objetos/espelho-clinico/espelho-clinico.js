/* Slidex · acervo 3D · espelho-clinico — Espelho clínico (cabo e cabeça plana nº 4).

   ESQUELETO gerado por acervo/ferramentas/novo-objeto.mjs (preset de um gerador): troque os TODO.

   Script clássico. Usa o gerador de instrumental-mao: carregue, nesta ordem, acervo/nucleo/nucleo.js → acervo/materiais/instrumentos.js →
   acervo/objetos/instrumental-mao/instrumental-mao.js (e as dependências dele) → este arquivo (usar.mjs segue o "depende").

     const o = SlidexAcervo.objetos['espelho-clinico'].criar(THREE, { qualidade: 'ultra' });

   Preset "espelho-clinico" do gerador + OPCOES abaixo (o que muda em relação a ele). Números de tabela e
   forma desenhada: ficha.md. API: a mesma de instrumental-mao (ver objetos/instrumental-mao/ficha.md). */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  // TODO: só o que difere do preset (cada número com origem na ficha)
  const OPCOES = {};
  A.objetos['espelho-clinico'] = {
    id: 'espelho-clinico',
    nome: 'Espelho clínico (cabo e cabeça plana nº 4)',
    base: 'instrumental-mao', preset: 'espelho-clinico', opcoes: OPCOES,
    criar(THREE, opts = {}) {
      const B = A.objetos['instrumental-mao'];
      if (!B) throw new Error('[acervo] espelho-clinico: carregue acervo/objetos/instrumental-mao/instrumental-mao.js antes (o gerador).');
      // convenção de objeto-gerador: gerar(THREE, opts, preset); sem ela, criar com opts.preset
      return B.gerar ? B.gerar(THREE, { ...OPCOES, ...opts }, 'espelho-clinico') : B.criar(THREE, { ...OPCOES, ...opts, preset: 'espelho-clinico' });
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
