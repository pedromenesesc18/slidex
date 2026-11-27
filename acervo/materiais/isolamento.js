/* Slidex · acervo 3D · materiais da família ISOLAMENTO ABSOLUTO
   Aço inox de instrumental (polido, acetinado, fosco, com escovado de verdade), látex do lençol de
   borracha (face fosca × face brilhante, mais claro e translúcido onde estica, microtextura) e
   plástico dos arcos (náilon branco do arco de Young, plástico translúcido do arco de Ostby).
   Script clássico; registra em SlidexAcervo.materiais (ao lado da biblioteca comum, sem editá-la).

     const M = SlidexAcervo.materiais;
     M.acoCirurgico(THREE, { acabamento: 'polido', escovado: 'uv' })   // pinça, arco de metal
     M.acoCirurgico(THREE, { acabamento: 'acetinado', escovado: 'giro' }) // grampo (malha sem UV)
     M.latex(THREE, { cor: 'azul' })                                  // lençol (atributo estiramento)
     M.plasticoArco(THREE, { tipo: 'nailon' | 'translucido' })

   Unidades: mm. Os números (rugosidade, anisotropia, cores) são aproximações de render, não dados
   de aula; a base de cada um está em SlidexAcervo.materiais.catalogoIsolamento. */
(function (raiz) {
  'use strict';
  const A = (raiz.SlidexAcervo = raiz.SlidexAcervo || {});
  const M = (A.materiais = A.materiais || {});

  // onBeforeCompile encadeado (o mesmo contrato do materiais.js; cópia local: este arquivo pode
  // ser carregado sem a biblioteca comum)
  const NOOP = function () {};
  function encadear(mat, fn, chave) {
    if (M.encadear) return M.encadear(mat, fn, chave);
    const antes = mat.onBeforeCompile;
    const chaveAntes = mat.customProgramCacheKey ? mat.customProgramCacheKey.call(mat) : '';
    mat.onBeforeCompile = function (shader, renderer) {
      if (antes && antes !== NOOP) antes.call(this, shader, renderer);
      fn(shader, renderer);
    };
    mat.customProgramCacheKey = () => `${chaveAntes}|${chave}`;
    return mat;
  }

  // ruído de valor 1D/2D/3D em GLSL (determinístico, barato)
  const GLSL_RUIDO = `
    float isoH1(float n) { return fract(sin(n) * 43758.5453123); }
    float isoH3(vec3 p) { p = fract(p * 0.3183099 + vec3(0.71, 0.113, 0.419)); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
    float isoRuido1(float x) { float i = floor(x); float f = fract(x); return mix(isoH1(i), isoH1(i + 1.0), f * f * (3.0 - 2.0 * f)); }
    float isoRuido3(vec3 x) {
      vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(mix(isoH3(i), isoH3(i + vec3(1, 0, 0)), f.x), mix(isoH3(i + vec3(0, 1, 0)), isoH3(i + vec3(1, 1, 0)), f.x), f.y),
                 mix(mix(isoH3(i + vec3(0, 0, 1)), isoH3(i + vec3(1, 0, 1)), f.x), mix(isoH3(i + vec3(0, 1, 1)), isoH3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
    }`;

  // ------------------------------------------------------------ aço inox de instrumental
  // Escovado (lixamento direcional): riscos finos ao longo de uma direção. Duas fontes:
  //   'uv'   riscos ao longo de u (a malha varrida tem u = comprimento em mm, v = volta da seção);
  //   'giro' riscos em volta do eixo y do objeto (malha sem UV: o grampo, polido "em volta").
  // A anisotropia do MeshPhysicalMaterial estica o reflexo ao longo dos riscos (precisa do
  // atributo tangent: as malhas desta família trazem).
  const ACABAMENTOS = {
    polido: { rugosidade: 0.09, anisotropia: 0.35, riscos: 0.35, cor: '#e3e6ea' },
    acetinado: { rugosidade: 0.2, anisotropia: 0.6, riscos: 0.75, cor: '#d9dce0' },
    fosco: { rugosidade: 0.36, anisotropia: 0.45, riscos: 1.0, cor: '#cfd2d6' },
  };
  M.acoCirurgico = (THREE, o = {}) => {
    const ac = { ...(ACABAMENTOS[o.acabamento] || ACABAMENTOS.polido), ...(o.ajuste || {}) };
    const modo = o.escovado || 'uv';
    const mat = new THREE.MeshPhysicalMaterial({
      color: o.cor || ac.cor, metalness: 1, roughness: ac.rugosidade, envMapIntensity: o.envMapIntensity ?? 1.25,
      anisotropy: o.semAnisotropia ? 0 : ac.anisotropia, specularIntensity: 1,
    });
    const u = { uRiscos: { value: ac.riscos }, uRiscoEsc: { value: o.escalaRiscos ?? 1 } };
    mat.userData.aco = u;
    return encadear(mat, (shader) => {
      Object.assign(shader.uniforms, u);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vIsoPos;\nvarying vec2 vIsoUv;')
        .replace('#include <begin_vertex>', `#include <begin_vertex>\nvIsoPos = position;\n#ifdef USE_UV\nvIsoUv = uv;\n#else\nvIsoUv = vec2(0.0);\n#endif`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying vec3 vIsoPos;\nvarying vec2 vIsoUv;\nuniform float uRiscos, uRiscoEsc;\nfloat isoRisco;\n${GLSL_RUIDO}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          {
            ${modo === 'giro'
    ? 'float a = atan(vIsoPos.z, vIsoPos.x); float r = length(vIsoPos.xz); float cross = (vIsoPos.y * 23.0 + r * 9.0) * uRiscoEsc; float along = a * r * 0.35;'
    : 'float cross = vIsoUv.y * 260.0 * uRiscoEsc; float along = vIsoUv.x * 0.08;'}
            // riscos: ruído de alta frequência ATRAVÉS da direção do lixamento, quase constante AO LONGO dela
            float r1 = isoRuido1(cross * 3.1 + floor(along) * 17.0);
            float r2 = isoRuido1(cross * 11.7 + 3.0);
            float r3 = isoRuido1(cross * 0.9 + along * 0.15);
            isoRisco = (r1 * 0.5 + r2 * 0.35 + r3 * 0.15) - 0.5;
            diffuseColor.rgb *= 1.0 + 0.05 * uRiscos * isoRisco;
          }`)
        .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = clamp(roughnessFactor * (1.0 + 0.55 * uRiscos * isoRisco), 0.03, 1.0);');
    }, `aco-${modo}`);
  };

  // ------------------------------------------------------------ látex do lençol de borracha
  // Lençol: borracha natural (látex) colorida. Uma face fosca (voltada ao operador: menos reflexo)
  // e outra mais brilhante; onde estica, a lâmina afina: mais clara e mais translúcida (atributo
  // `estiramento`, 0 em repouso · 1 muito esticada, calculado pela malha a cada deformação).
  // Microtextura (casca de laranja) por ruído 3D no relevo. Luz que vem de trás atravessa
  // (translucidez do materiais.js, se carregado).
  const CORES_LATEX = { azul: '#1844a8', verde: '#1f7a45', lilas: '#6a4fb0', cinza: '#6b7079', bege: '#cbb38a' };
  M.coresLatex = CORES_LATEX;
  M.latex = (THREE, o = {}) => {
    const cor = CORES_LATEX[o.cor] || o.cor || CORES_LATEX.azul;
    // látex fosco, aveludado: base áspera + sheen (brilho rasante de tecido/borracha) na cor clara
    const mat = new THREE.MeshPhysicalMaterial({
      color: cor, roughness: 0.66, metalness: 0, side: THREE.DoubleSide,
      sheen: o.sheen ?? 0.6, sheenRoughness: 0.5, sheenColor: new THREE.Color(cor).lerp(new THREE.Color('#ffffff'), 0.5),
      clearcoat: 0, envMapIntensity: 0.5, specularIntensity: 0.28,
    });
    if (M.translucidez) M.translucidez(THREE, mat, { cor: new THREE.Color(cor).lerp(new THREE.Color('#ffffff'), 0.25).getStyle(), forca: 0.22, distorcao: 0.25, potencia: 3, ambiente: 0.03, espessura: 0 });
    const u = {
      uFoscaRug: { value: o.rugosidadeFosca ?? 0.74 }, uBrilhoRug: { value: o.rugosidadeBrilho ?? 0.4 },
      uClara: { value: new THREE.Color(cor).lerp(new THREE.Color('#ffffff'), 0.42) },
      uTextura: { value: o.textura ?? 1 }, uFaceFosca: { value: o.faceFosca ?? 1 },
    };
    mat.userData.latex = u;
    return encadear(mat, (shader) => {
      Object.assign(shader.uniforms, u);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float estiramento;\nvarying float vEstira;\nvarying vec3 vLatPos;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvEstira = estiramento;\nvLatPos = position;');
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', `#include <common>\nvarying float vEstira;\nvarying vec3 vLatPos;\nuniform float uFoscaRug, uBrilhoRug, uTextura, uFaceFosca;\nuniform vec3 uClara;\nfloat latMancha;\n${GLSL_RUIDO}`)
        .replace('#include <color_fragment>', `#include <color_fragment>
          {
            float e = clamp(vEstira, 0.0, 1.0);
            diffuseColor.rgb = mix(diffuseColor.rgb, uClara, smoothstep(0.0, 1.0, e) * 0.6);
            // espessura irregular da lâmina (manchas largas, bem suaves): o látex não é tinta lisa
            latMancha = isoRuido3(vLatPos * 0.09) * 0.6 + isoRuido3(vLatPos * 0.23 + 7.0) * 0.4 - 0.5;
            diffuseColor.rgb *= 1.0 + 0.07 * uTextura * latMancha;
          }`)
        .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
          // face da frente (fosca) × verso (mais brilhante); esticado, o látex fica mais liso
          roughnessFactor = mix(uBrilhoRug, uFoscaRug, gl_FrontFacing ? uFaceFosca : 1.0 - uFaceFosca);
          roughnessFactor = mix(roughnessFactor, roughnessFactor * 0.78, clamp(vEstira, 0.0, 1.0));
          roughnessFactor = clamp(roughnessFactor * (1.0 + 0.12 * latMancha), 0.05, 1.0);`)
        .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
          {
            // microtextura: casca de laranja (~0,7 mm) + grão fino (~0,2 mm); bump sem UV (derivadas de tela)
            vec3 p = vLatPos * 1.4;
            float h = isoRuido3(p) * 0.55 + isoRuido3(p * 2.3 + 5.0) * 0.3 + isoRuido3(p * 5.1 + 11.0) * 0.15;
            vec3 dpdx = dFdx(-vViewPosition); vec3 dpdy = dFdy(-vViewPosition);
            float dhx = dFdx(h); float dhy = dFdy(h);
            vec3 r1 = cross(dpdy, normal); vec3 r2 = cross(normal, dpdx);
            float det = dot(dpdx, r1);
            vec3 grad = sign(det) * (dhx * r1 + dhy * r2);
            // some quando o relevo fica menor que o pixel (sem cintilar de longe)
            float fino = 1.0 - smoothstep(0.25, 0.9, length(fwidth(p)));
            float amp = 0.012 * uTextura * fino * (1.0 - 0.6 * clamp(vEstira, 0.0, 1.0));
            normal = normalize(abs(det) * normal - amp * grad);
          }`);
    }, 'latex2');
  };

  // ------------------------------------------------------------ plástico dos arcos
  M.plasticoArco = (THREE, o = {}) => {
    if (o.tipo === 'translucido') {
      return new THREE.MeshPhysicalMaterial({
        color: o.cor || '#e9eef2', roughness: 0.18, metalness: 0, transmission: 0.55, thickness: 2.0, ior: 1.49,
        attenuationColor: new THREE.Color('#dfe8ee'), attenuationDistance: 12, clearcoat: 0.6, clearcoatRoughness: 0.15, specularIntensity: 1,
      });
    }
    return new THREE.MeshPhysicalMaterial({
      color: o.cor || '#deded8', roughness: 0.5, metalness: 0, sheen: 0.2, sheenRoughness: 0.6, sheenColor: new THREE.Color('#f4f4f0'),
      clearcoat: 0.15, clearcoatRoughness: 0.5, transmission: 0.08, thickness: 2.5, ior: 1.53, envMapIntensity: 0.8,
    });
  };

  M.catalogoIsolamento = {
    acoCirurgico: { rotulo: 'Aço inox de instrumental', base: 'metal (aço inoxidável); polido, acetinado ou fosco; riscos do escovado e reflexo esticado (anisotropia) ao longo do lixamento' },
    latex: { rotulo: 'Látex do lençol de borracha', base: 'borracha natural colorida, fosca e aveludada (sheen); face fosca × face brilhante; mais clara e translúcida onde estica; casca de laranja, grão fino e espessura irregular' },
    plasticoArco: { rotulo: 'Plástico do arco', base: 'náilon branco semifosco (arco de Young) ou plástico translúcido e radiolúcido (arco de Ostby)' },
  };
})(typeof window !== 'undefined' ? window : globalThis);
