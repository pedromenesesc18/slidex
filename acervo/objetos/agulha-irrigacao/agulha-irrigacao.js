/* Slidex · acervo 3D · agulha-irrigacao — Agulha de irrigação endodôntica (ponta aberta ou com saída lateral).

   Script clássico. Usa o gerador de cone-guta: carregue, nesta ordem, acervo/nucleo/nucleo.js →
   acervo/materiais/materiais.js → acervo/materiais/instrumentos.js → acervo/objetos/cone-guta/cone-guta.js
   → este arquivo (usar.mjs segue o "depende"). API: a de cone-guta (objetos/cone-guta/ficha.md).

   Preset "agulha-irrigacao" do gerador cone-guta: cânula oca pela ISO 9626 (30 G / 27 G), ponta
   fechada com janela lateral em fenda (janelas: 1 | 2) ou aberta, canhão Luer na cor ISO 6009,
   seringa transparente opcional; pose 'irrigando' (jato animado; fora do canal). seguir(curva,
   { profundidade, aquem = 2,5 }): a ponta para a X mm do CT (2,5 = o que cabe no canal NÃO
   preparado do modelo; o X da aula é do autor). Números de norma × forma desenhada: ficha.md.

     const a = SlidexAcervo.objetos['agulha-irrigacao'].criar(THREE, { qualidade: 'ultra', calibre: 30, ponta: 'lateral' });
     dente.modelo.add(a.grupo); a.seguir(dente.canais.MV, { profundidade: 0, acima: 9 }); a.pose({ profundidade: 1 }); */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  // o que difere do preset (nada: o preset do gerador já é este objeto)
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
