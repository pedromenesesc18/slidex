/* Slidex · acervo 3D · lima-k — lima tipo K manual (aço inoxidável, seção quadrada torcida).

   Script clássico. Usa o mesmo gerador da lima de NiTi: carregue, nesta ordem,
   acervo/materiais/instrumentos.js → acervo/objetos/lima-niti/lima-niti.js → este arquivo.

     const k = SlidexAcervo.objetos['lima-k'].criar(THREE, { qualidade: 'ultra', tamanho: 15 });
     k.pose('curvada');   // inteira, ponta, curvada, fraturada, fragmento (manual: sem motor)

   Preset (forma desenhada; números de norma em ficha.md): ISO 3630-1 .02, parte ativa 16 mm,
   seção quadrada, hélice à direita mais fechada que a da NiTi, cabo plástico com a cor ISO do
   tamanho (estrias de empunhadura), cursor de silicone. Opções: as mesmas da lima-niti. */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  A.objetos['lima-k'] = {
    id: 'lima-k',
    nome: 'Lima tipo K manual (aço inoxidável)',
    criar(THREE, opts = {}) {
      const L = A.objetos['lima-niti'];
      if (!L || !L.criarLima) throw new Error('[acervo] lima-k: carregue acervo/objetos/lima-niti/lima-niti.js antes (o gerador é o mesmo).');
      return L.criarLima(THREE, opts, 'lima-k');
    },
  };
})(typeof window !== 'undefined' ? window : globalThis);
