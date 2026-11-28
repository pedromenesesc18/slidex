/* Slidex · acervo 3D · sonda-exploradora — Sonda exploradora nº 5 (dupla: cajado + angulada), conforme a referência do autor.

   Preset "sonda-exploradora" do GERADOR instrumental-mao (cabo + haste + ponta ativa): ponta A = cajado,
   ponta B = angulada, cabo recartilhado no centro com faixas lisas e cones — tudo medido na foto do
   instrumento do autor (escala pelo Ø do cabo; ficha.md). Poses: inteiro, ponta, pontaB, uso.

   Script clássico. Carregue, nesta ordem: acervo/nucleo/nucleo.js → acervo/materiais/instrumentos.js →
   acervo/objetos/instrumental-mao/instrumental-mao.js → este arquivo (usar.mjs segue o "depende").

     const o = SlidexAcervo.objetos['sonda-exploradora'].criar(THREE, { qualidade, cabo: { diametro, comprimento } });
     scene.add(o.grupo); o.pose('inteiro'); onFrame((t, now, dt) => o.atualizar(dt));

   Medidas (norma/catálogo × forma desenhada): ficha.md. API: a do gerador (objetos/instrumental-mao/ficha.md). */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  // o preset já tem tudo; OPCOES = o que este objeto muda nele (nada)
  const OPCOES = {};
  A.objetos['sonda-exploradora'] = {
    id: 'sonda-exploradora',
    nome: 'Sonda exploradora nº 5 (dupla: cajado + angulada)',
    base: 'instrumental-mao', preset: 'sonda-exploradora', opcoes: OPCOES,
    criar(THREE, opts = {}) {
      const B = A.objetos['instrumental-mao'];
      if (!B) throw new Error('[acervo] sonda-exploradora: carregue acervo/objetos/instrumental-mao/instrumental-mao.js antes (o gerador).');
      // convenção de objeto-gerador: gerar(THREE, opts, preset); sem ela, criar com opts.preset
      return B.gerar ? B.gerar(THREE, { ...OPCOES, ...opts }, 'sonda-exploradora') : B.criar(THREE, { ...OPCOES, ...opts, preset: 'sonda-exploradora' });
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
