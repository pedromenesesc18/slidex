/* Slidex · registro dos addons do three.js (examples/jsm r160) vendorizados como scripts clássicos.
   Cada arquivo em vendor/addons/ registra uma fábrica em window.SLIDEX_ADDONS; aqui ela é chamada
   com o THREE que o engine carregou (api.THREE da cena), uma vez por instância do Three.

     <script src="slidex/vendor/addons/registro.js"></script>
     <script src="slidex/vendor/addons/postprocessing/Pass.js"></script> … (dependencias.json lista a ordem)
     const { EffectComposer } = SlidexAddons.usar(THREE, 'postprocessing/EffectComposer');

   Faltou um arquivo? O erro diz qual <script> incluir. Gerado por acervo/ferramentas/vendorizar-addons.mjs. */
(function () {
  'use strict';
  var cache = new WeakMap();
  function usar(THREE, chave) {
    if (!THREE) throw new Error('[slidex] SlidexAddons.usar: passe o THREE da cena (api.THREE).');
    var porThree = cache.get(THREE);
    if (!porThree) { porThree = {}; cache.set(THREE, porThree); }
    if (porThree[chave]) return porThree[chave];
    var fab = (window.SLIDEX_ADDONS || {})[chave];
    if (!fab) throw new Error('[slidex] addon "' + chave + '" não carregado: inclua <script src="slidex/vendor/addons/' + chave + '.js">');
    porThree[chave] = fab(THREE, function (dep) { return usar(THREE, dep); });
    return porThree[chave];
  }
  function tem(chave) { return Boolean((window.SLIDEX_ADDONS || {})[chave]); }
  window.SlidexAddons = { usar: usar, tem: tem };
})();
