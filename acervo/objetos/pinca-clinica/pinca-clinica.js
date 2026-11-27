/* Slidex · acervo 3D · pinca-clinica — Pinça clínica (de algodão) tipo College, angulada (ISO 15098-3 tipo 1).

   Preset "pinca-clinica" do GERADOR instrumental-mao (cabo + haste + ponta ativa): l 150, lâmina 10 mm a 40°, h1 8, b1 1,3, b2 1,1; cabo e pontas serrilhados, pino-guia. estado.abrir 0..1
   (aberta em repouso). Poses: inteiro (aberta), fechada, ponta, uso.

   Script clássico. Carregue, nesta ordem: acervo/nucleo/nucleo.js → acervo/materiais/instrumentos.js →
   acervo/objetos/instrumental-mao/instrumental-mao.js → este arquivo (usar.mjs segue o "depende").

     const o = SlidexAcervo.objetos['pinca-clinica'].criar(THREE, { qualidade });
     scene.add(o.grupo); o.pose('inteiro'); onFrame((t, now, dt) => o.atualizar(dt));

   Medidas (norma/catálogo × forma desenhada): ficha.md. API: a do gerador (objetos/instrumental-mao/ficha.md). */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  // o preset já tem tudo; OPCOES = o que este objeto muda nele (nada)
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
