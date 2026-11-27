/* three.js r160 · examples/jsm/shaders/CopyShader.js (MIT, Copyright 2010-2023 Three.js Authors).
   Vendorizado para o Slidex por acervo/ferramentas/vendorizar-addons.mjs: os imports viraram
   parâmetros (THREE do engine, need() para outros addons) e o módulo virou script clássico, para
   abrir do disco e sem rede. Nenhuma outra mudança no código. */
(window.SLIDEX_ADDONS = window.SLIDEX_ADDONS || {})['shaders/CopyShader'] = function (THREE, need) {
'use strict';
/**
 * Full-screen textured quad shader
 */

const CopyShader = {

	name: 'CopyShader',

	uniforms: {

		'tDiffuse': { value: null },
		'opacity': { value: 1.0 }

	},

	vertexShader: /* glsl */`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,

	fragmentShader: /* glsl */`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`

};

return { CopyShader };
};
(window.SLIDEX_ADDONS_DEPS = window.SLIDEX_ADDONS_DEPS || {})['shaders/CopyShader'] = [];
