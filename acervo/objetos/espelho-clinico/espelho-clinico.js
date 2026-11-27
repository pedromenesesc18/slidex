/* Slidex · acervo 3D · espelho-clinico — Espelho clínico: cabo de torno recartilhado + haste rosqueada M2,5 + cabeça plana nº 4 (Ø 22 mm).

   Preset "espelho-clinico" do GERADOR instrumental-mao (cabo + haste + ponta ativa): caixa de aço com borda formada abaixo da superfície de visão, vidro e camada refletora frontal (ISO 9873:1998;
   rosca ISO 724). Reflexo: { reflexo: 'real' } (ultra: a cena espelhada de verdade, +1 render por quadro) ou
   'env' (padrão: só o HDRI do estúdio). Poses: inteiro, ponta (a face de frente), uso, desmontado (a cabeça
   desrosqueia girando).

   Script clássico. Carregue, nesta ordem: acervo/nucleo/nucleo.js → acervo/materiais/instrumentos.js →
   acervo/objetos/instrumental-mao/instrumental-mao.js → este arquivo (usar.mjs segue o "depende").

     const o = SlidexAcervo.objetos['espelho-clinico'].criar(THREE, { qualidade, reflexo: 'real' | 'env', resolucaoReflexo: 1024, espelho: { d1: 22 } });
     scene.add(o.grupo); o.pose('inteiro'); onFrame((t, now, dt) => o.atualizar(dt));

   Medidas (norma/catálogo × forma desenhada): ficha.md. API: a do gerador (objetos/instrumental-mao/ficha.md). */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  // o preset já tem tudo; OPCOES = o que este objeto muda nele (nada)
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
