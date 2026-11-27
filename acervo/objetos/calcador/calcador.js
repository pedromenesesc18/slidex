/* Slidex · acervo 3D · calcador — Calcador vertical (plugger) duplo de ponta PLANA, parte ativa de 21 mm.

   Preset "calcador" do GERADOR instrumental-mao (cabo + haste + ponta ativa): pares de diâmetro de catálogo: opts.par = 'fino' (0,40/0,45) | 'medio' (0,50/0,75, padrão) | 'grosso'
   (1,00/1,15) ou [a, b] em mm. Poses: inteiro, ponta, pontaB, uso.

   Script clássico. Carregue, nesta ordem: acervo/nucleo/nucleo.js → acervo/materiais/instrumentos.js →
   acervo/objetos/instrumental-mao/instrumental-mao.js → este arquivo (usar.mjs segue o "depende").

     const o = SlidexAcervo.objetos['calcador'].criar(THREE, { qualidade, par: 'fino' | 'medio' | 'grosso' | [a, b] });
     scene.add(o.grupo); o.pose('inteiro'); onFrame((t, now, dt) => o.atualizar(dt));

   Medidas (norma/catálogo × forma desenhada): ficha.md. API: a do gerador (objetos/instrumental-mao/ficha.md). */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  // o preset já tem tudo; OPCOES = o que este objeto muda nele (nada)
  const OPCOES = {};
  A.objetos['calcador'] = {
    id: 'calcador',
    nome: 'Calcador vertical (plugger) duplo de ponta plana',
    base: 'instrumental-mao', preset: 'calcador', opcoes: OPCOES,
    criar(THREE, opts = {}) {
      const B = A.objetos['instrumental-mao'];
      if (!B) throw new Error('[acervo] calcador: carregue acervo/objetos/instrumental-mao/instrumental-mao.js antes (o gerador).');
      // convenção de objeto-gerador: gerar(THREE, opts, preset); sem ela, criar com opts.preset
      return B.gerar ? B.gerar(THREE, { ...OPCOES, ...opts }, 'calcador') : B.criar(THREE, { ...OPCOES, ...opts, preset: 'calcador' });
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
