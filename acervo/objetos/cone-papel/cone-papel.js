/* Slidex · acervo 3D · cone-papel — Cone de papel absorvente.

   Script clássico. Usa o gerador de cone-guta: carregue, nesta ordem, acervo/nucleo/nucleo.js →
   acervo/materiais/materiais.js → acervo/materiais/instrumentos.js → acervo/objetos/cone-guta/cone-guta.js
   → este arquivo (usar.mjs segue o "depende"). API: a de cone-guta (objetos/cone-guta/ficha.md).

   Preset "cone-papel" do gerador cone-guta: cone pela ISO 7551:2023 (Tabela 1: D, d3, d16; 28 mm),
   papel enrolado branco (fibras e emenda helicoidal no shader), topo reto com a faixa de cor ISO
   (2 mm), ponta cônica fina. umidade(t, { ate, duracao }) — a frente úmida sobe da ponta (padrão:
   o trecho dentro do canal); pose 'umido'. Números de norma × forma desenhada: ficha.md.

     const p = SlidexAcervo.objetos['cone-papel'].criar(THREE, { qualidade: 'ultra', tamanho: 20 });
     dente.modelo.add(p.grupo); p.seguir(dente.canais.MV, { profundidade: 0, acima: 9 });
     p.pose({ profundidade: 1, umidade: 1 }, { duracaoEntrada: 2.2, duracaoUmidade: 3 }); */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  // o que difere do preset (nada: o preset do gerador já é este objeto)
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
