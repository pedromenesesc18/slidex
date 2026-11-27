/* Slidex · acervo 3D · dente-46 — primeiro molar inferior DIREITO (FDI 46), com canais.

   Script clássico (abre do disco, sem rede). Carregue, nesta ordem: acervo/nucleo/nucleo.js →
   acervo/objetos/dente/dente.js (o gerador) → acervo/objetos/dente-36/dente-36.js (a espécie 36:
   os dados) → este arquivo. A forma é o ESPELHO EXATO do 36 no plano sagital (x → −x): a mesma
   anatomia conferida, as mesmas ressalvas (ficha.md). Nada de anatomia nova aqui.

     const d46 = SlidexAcervo.objetos['dente-46'].criar(THREE, { qualidade: 'ultra' });
     d46.pose('acesso-corte');
     lima.seguir(d46.canais.MV, { profundidade: 0, acima: 9 });   // pendure a lima em d46.modelo

   API: a mesma do dente-36 (poses, abrir, canais MV/ML/D, esfera, ancoras, cortar, medidas, info,
   preparar). Coordenadas do modelo: mm, y oclusal, z vestibular, x = MESIAL (+): no 46 a mesial
   fica em +x (olhando a face vestibular, câmera em +z, a mesial fica à direita, como na boca).
   As malhas não são o 36 refletido: nascem do campo espelhado, então triângulos e normais já
   saem orientados para fora (nada de inverter índices). */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  A.objetos = A.objetos || {};
  const G = A.dente;
  if (!G || !G.espelhar) throw new Error('[acervo] dente-46: carregue acervo/objetos/dente/dente.js antes (o gerador de dente).');
  if (!G.especies['36']) throw new Error('[acervo] dente-46: carregue acervo/objetos/dente-36/dente-36.js antes (o 46 é o espelho da espécie 36).');
  G.registrar(G.espelhar('36', { fdi: 46 }));
  A.objetos['dente-46'] = G.modulo('46');
})(typeof window !== 'undefined' ? window : globalThis);
