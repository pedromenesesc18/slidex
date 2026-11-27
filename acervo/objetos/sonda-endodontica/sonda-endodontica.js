/* Slidex · acervo 3D · sonda-endodontica — Sonda endodôntica dupla tipo DG16: pontas retas de 16 mm a 45° (A) e a 70° (B).

   Preset "sonda-endodontica" do GERADOR instrumental-mao (cabo + haste + ponta ativa): para localizar as entradas dos canais. No 36 com acesso: dente.modelo.add(s.grupo);
   s.apontar(entrada, direcao, { cabo }) — receita conferida em objetos/instrumental-mao/conferencia.mjs
   (posicionarNo36: a ponta 0,25 mm além de dente.canais[c].pontos[0], na direção do canal). Poses: inteiro,
   ponta, pontaB, uso.

   Script clássico. Carregue, nesta ordem: acervo/nucleo/nucleo.js → acervo/materiais/instrumentos.js →
   acervo/objetos/instrumental-mao/instrumental-mao.js → este arquivo (usar.mjs segue o "depende").

     const o = SlidexAcervo.objetos['sonda-endodontica'].criar(THREE, { qualidade });
     scene.add(o.grupo); o.pose('inteiro'); onFrame((t, now, dt) => o.atualizar(dt));

   Medidas (norma/catálogo × forma desenhada): ficha.md. API: a do gerador (objetos/instrumental-mao/ficha.md). */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  // o preset já tem tudo; OPCOES = o que este objeto muda nele (nada)
  const OPCOES = {};
  A.objetos['sonda-endodontica'] = {
    id: 'sonda-endodontica',
    nome: 'Sonda endodôntica (dupla, tipo DG16: 45° e 70°)',
    base: 'instrumental-mao', preset: 'sonda-endodontica', opcoes: OPCOES,
    criar(THREE, opts = {}) {
      const B = A.objetos['instrumental-mao'];
      if (!B) throw new Error('[acervo] sonda-endodontica: carregue acervo/objetos/instrumental-mao/instrumental-mao.js antes (o gerador).');
      // convenção de objeto-gerador: gerar(THREE, opts, preset); sem ela, criar com opts.preset
      return B.gerar ? B.gerar(THREE, { ...OPCOES, ...opts }, 'sonda-endodontica') : B.criar(THREE, { ...OPCOES, ...opts, preset: 'sonda-endodontica' });
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
