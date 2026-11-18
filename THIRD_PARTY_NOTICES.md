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

## Imagens de exemplo

- `examples/efeitos/assets/mona-lisa.jpg`: *Mona Lisa*, Leonardo da Vinci, domínio público, via Wikimedia Commons (arquivo “Mona Lisa, by Leonardo da Vinci, from C2RMF retouched.jpg”).

## Modelo de detecção de rostos

- `scripts/modelos/face_detection_yunet_2023mar.onnx`: YuNet, do OpenCV Zoo (https://github.com/opencv/opencv_zoo), licença MIT. Usado por `scripts/rostos.py` para achar rostos em fotos (privacidade de pacientes). Detalhes e SHA-256 em `scripts/modelos/LEIA.md`.
