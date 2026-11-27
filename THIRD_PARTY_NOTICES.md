# Avisos de terceiros

O Slidex inclui conteúdo derivado de obras de terceiros, usado nos termos das licenças originais. Os arquivos derivados trazem, na primeira linha, a indicação da fonte e da modificação.

## Impeccable

- **Obra original:** https://github.com/pbakaus/impeccable (versão de referência: commit `d41d986`, nov. 2026)
- **Autor:** Paul Bakaus
- **Licença:** Apache License 2.0. Cópia em [`licenses/impeccable-APACHE-2.0.txt`](licenses/impeccable-APACHE-2.0.txt).
- **O que foi usado:** princípios, procedimentos, checklists, rubricas e regras do detector de anti-padrões da skill `impeccable` (pasta `reference/` e o catálogo de regras).
- **Modificações:**
  - traduzido para o português;
  - reescrito para apresentações em slides (canvas 1920×1080, passos por clique, PDF);
  - regras do detector reimplementadas em JavaScript sobre o DOM renderizado (`scripts/lint-rules.mjs`, sem código do Impeccable).
- **Onde está:** arquivos em `skills/slidex-refine/references/`, `skills/slidex-design/references/` (`craft.md`, `direction.md`), `scripts/lint-rules.mjs`.

O Impeccable, por sua vez, cita conteúdo derivado de [platform-design-skills](https://github.com/ehmo/platform-design-skills) (MIT). Esse conteúdo (iOS/Android) **não** foi usado no Slidex.

## Skills de Emil Kowalski

- **Obra original:** https://github.com/emilkowalski/skills (versão de referência: commit `64eb3de`, nov. 2026)
- **Autor:** Emil Kowalski
- **Licença:** MIT. Cópia em [`licenses/emil-kowalski-skills-MIT.txt`](licenses/emil-kowalski-skills-MIT.txt).
- **O que foi usado:** princípios e procedimentos das skills:
  - `animate`, `animation-vocabulary`, `animation-performance`;
  - `review-animations`, `improve-animations`, `find-animation-opportunities`, `remove-animations`;
  - `choreograph`, `apple-design`;
  - `emil-design-eng`, `learn-taste`, `prototype`, `break-ui`.
- **Modificações:**
  - traduzido para o português;
  - reescrito para slides: código React/Motion convertido para atributos do engine Slidex, CSS e Web Animations API.
- **Onde está:** arquivos em `skills/slidex-refine/references/` e `skills/slidex-design/references/` que citam a fonte na primeira linha.

## Three.js

- **Obra original:** https://github.com/mrdoob/three.js (versão r160, pacote npm `three@0.160.0`, `build/three.module.min.js`)
- **Autores:** Three.js Authors
- **Licença:** MIT (aviso de copyright mantido no cabeçalho do arquivo).
- **Modificação:** nenhuma no código; o módulo é guardado como texto numa variável global para poder ser importado de um Blob quando o deck é aberto do disco.
- **Onde está:** `engine/vendor/three.src.js`.

### Addons do three.js (examples/jsm, r160)

- **Obra original:** `three@0.160.0/examples/jsm` — pós-processamento (`EffectComposer`, `RenderPass`, `ShaderPass`, `MaskPass`, `Pass`, `OutputPass`, `GTAOPass`, `SAOPass`, `BokehPass`, `UnrealBloomPass`, `SMAAPass`, `SSAARenderPass`, `TAARenderPass`), shaders (`CopyShader`, `GTAOShader`, `PoissonDenoiseShader`, `SAOShader`, `DepthLimitedBlurShader`, `BokehShader`, `LuminosityHighPassShader`, `SMAAShader`, `OutputShader`), `math/SimplexNoise`, `loaders/RGBELoader`, `loaders/GLTFLoader`, `utils/BufferGeometryUtils`.
- **Autores / licença:** Three.js Authors, MIT (o mesmo aviso do `three.src.js`; cada arquivo traz a indicação na primeira linha).
- **Modificação:** só a embalagem: os `import`/`export` viraram uma fábrica registrada em `window.SLIDEX_ADDONS` que recebe o `THREE` do engine (script clássico, abre do disco e sem rede, sem segunda cópia do Three). Nenhuma mudança no código dos passes. Gerado por `acervo/ferramentas/vendorizar-addons.mjs`.
- **Onde está:** `engine/vendor/addons/` (+ `registro.js`, do Slidex).

## HDRI de estúdio (Poly Haven)

- **Obras:** "Studio Small 03", de Greg Zaal (https://polyhaven.com/a/studio_small_03, 2k); "Monochrome Studio 02", de Grzegorz Wronkowski (https://polyhaven.com/a/monochrome_studio_02, 1k).
- **Licença:** CC0 1.0 (domínio público). Crédito dado por cortesia.
- **Modificação:** nenhuma no arquivo `.hdr`; guardado em base64 num script (`acervo/luz/hdri/<id>.hdr.js`, com tamanho e md5 do original no cabeçalho) para abrir do disco e sem rede. Exposição e giro são aplicados na hora, no navegador.
- **Onde está:** `acervo/luz/hdri/`.

## Acervo 3D: objetos

- `acervo/objetos/dente-36/`: geometria procedural do Slidex (campo de distância), sem malha de terceiros. Medidas de referência da tabela do primeiro molar inferior em *Wheeler's Dental Anatomy, Physiology and Occlusion* (Nelson & Ash) — números, não texto nem figuras.

- `acervo/objetos/lima-niti/`, `acervo/objetos/lima-k/`, `acervo/objetos/seringa-carpule/` e `acervo/materiais/instrumentos.js` (família instrumentos): geometria procedural do Slidex, sem malha, textura nem imagem de terceiros e sem marca registrada. Medidas de referência tiradas de normas (só números): ISO 3630-1 (limas: D0, conicidade, comprimentos, ângulo de ponta, cor do cabo), ISO 1797 (haste de contra-ângulo), ISO 11040-1:2015 (cilindro de vidro do tubete, figura 1 da prévia pública), ISO 9626:2016 (diâmetros da cânula, tabela da prévia pública), ISO 6009 (cor do canhão); comprimentos usuais de agulha de *Handbook of Local Anesthesia* (Malamed).

- `acervo/objetos/pinca-palmer/`, `acervo/objetos/grampo/`, `acervo/objetos/lencol/`, `acervo/objetos/arco-young/`, `acervo/objetos/arco-ostby/` e `acervo/materiais/isolamento.js` (família isolamento absoluto): geometria procedural do Slidex (varredura, campo de distância, malha deformada na CPU, extrusão), sem malha, textura nem imagem de terceiros e sem marca registrada nem número de catálogo no nome exibido. A forma foi desenhada sobre as fotos do material do autor (que não entram no acervo); medidas de referência (só números): colo do primeiro molar e do segundo pré-molar inferiores em *Wheeler's Dental Anatomy, Physiology and Occlusion* (Nelson & Ash); tamanhos comerciais do lençol (5×5 e 6×6 pol) e comprimento usual de pinça porta-grampo em catálogos de fabricantes.

- `acervo/externos/canais-36-b2/`, `canais-36-a1/`, `canais-36-radix/`: sistemas de canais de primeiros molares inferiores escaneados por micro-CT, de **Casper Jonker, University of Pretoria** (figshare, DOI 10.25403/UPresearchdata.25922332), **CC BY 4.0** (https://creativecommons.org/licenses/by/4.0/). Alterados: limpos, convertidos em campo de distância e remalhados pelo núcleo do acervo; detalhes em cada `LICENCA.md`. Itens de `acervo/externos/` são de uso pessoal do autor; cada um registra a própria licença.

## Imagens de exemplo

- `examples/efeitos/assets/mona-lisa.jpg`: *Mona Lisa*, Leonardo da Vinci, domínio público, via Wikimedia Commons (arquivo “Mona Lisa, by Leonardo da Vinci, from C2RMF retouched.jpg”).

## Modelo de detecção de rostos

- `scripts/modelos/face_detection_yunet_2023mar.onnx`: YuNet, do OpenCV Zoo (https://github.com/opencv/opencv_zoo), licença MIT. Usado por `scripts/rostos.py` para achar rostos em fotos (privacidade de pacientes). Detalhes e SHA-256 em `scripts/modelos/LEIA.md`.

## gl-transitions (transições de shader)

- **Obra original:** https://github.com/gl-transitions/gl-transitions (pacote npm `gl-transitions@3.4.0`)
- **Licença:** MIT (coleção e cada shader usado; nenhum dos usados tem licença própria diferente). Cópia em [`engine/vendor/gl-transitions/LICENSE`](engine/vendor/gl-transitions/LICENSE).
- **O que foi usado (shader → nome no Slidex, autor):**
  - Disintegrate → `particulas` (gre);
  - Shatter → `estilhacar` (lbl);
  - WaterDrop → `liquido` (Paweł Płóciennik);
  - PaperFold → `dobra` (gre);
  - CrossZoom → `tunel` (rectalogic; porte de gre);
  - GlitchBands → `glitch` (Yoni Maltsman, @friendlyspinach);
  - FacetedGlass → `vidro` (gre).
- **Modificações:** CrossZoom ganhou o parâmetro `center` (centro fixo do zoom, em vez de andar da esquerda para a direita). Os outros estão sem mudança no GLSL; o Slidex só escolhe parâmetros. `metamorfose` é um shader do Slidex inspirado em DisplacementMap (Travis Fischer, MIT), com o mapa de deslocamento gerado no próprio shader.
- **Onde está:** embutidos em `engine/slidex.js` (tabela `GLSL`), cada um com o cabeçalho original (autor e licença); registro em `engine/vendor/gl-transitions/LEIA.md`.
