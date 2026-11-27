/* three.js r160 · examples/jsm/postprocessing/ShaderPass.js (MIT, Copyright 2010-2023 Three.js Authors).
   Vendorizado para o Slidex por acervo/ferramentas/vendorizar-addons.mjs: os imports viraram
   parâmetros (THREE do engine, need() para outros addons) e o módulo virou script clássico, para
   abrir do disco e sem rede. Nenhuma outra mudança no código. */
(window.SLIDEX_ADDONS = window.SLIDEX_ADDONS || {})['postprocessing/ShaderPass'] = function (THREE, need) {
'use strict';
const { ShaderMaterial, UniformsUtils } = THREE;
const { Pass, FullScreenQuad } = need('postprocessing/Pass');

class ShaderPass extends Pass {

	constructor( shader, textureID ) {

		super();

		this.textureID = ( textureID !== undefined ) ? textureID : 'tDiffuse';

		if ( shader instanceof ShaderMaterial ) {

			this.uniforms = shader.uniforms;

			this.material = shader;

		} else if ( shader ) {

			this.uniforms = UniformsUtils.clone( shader.uniforms );

			this.material = new ShaderMaterial( {

				name: ( shader.name !== undefined ) ? shader.name : 'unspecified',
				defines: Object.assign( {}, shader.defines ),
				uniforms: this.uniforms,
				vertexShader: shader.vertexShader,
				fragmentShader: shader.fragmentShader

			} );

		}

		this.fsQuad = new FullScreenQuad( this.material );

	}

	render( renderer, writeBuffer, readBuffer /*, deltaTime, maskActive */ ) {

		if ( this.uniforms[ this.textureID ] ) {

			this.uniforms[ this.textureID ].value = readBuffer.texture;

		}

		this.fsQuad.material = this.material;

		if ( this.renderToScreen ) {

			renderer.setRenderTarget( null );
			this.fsQuad.render( renderer );

		} else {

			renderer.setRenderTarget( writeBuffer );
			// TODO: Avoid using autoClear properties, see https://github.com/mrdoob/three.js/pull/15571#issuecomment-465669600
			if ( this.clear ) renderer.clear( renderer.autoClearColor, renderer.autoClearDepth, renderer.autoClearStencil );
			this.fsQuad.render( renderer );

		}

	}

	dispose() {

		this.material.dispose();

		this.fsQuad.dispose();

	}

}

return { ShaderPass };
};
(window.SLIDEX_ADDONS_DEPS = window.SLIDEX_ADDONS_DEPS || {})['postprocessing/ShaderPass'] = ["postprocessing/Pass"];
