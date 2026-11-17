---
description: Exporta um deck Slidex para PDF e/ou um único arquivo HTML portátil
argument-hint: "<pasta-do-deck> [pdf|html|tudo]"
---

Exporte o deck Slidex indicado em: $ARGUMENTS

- PDF (um slide por página, estado final das animações): `node ${CLAUDE_PLUGIN_ROOT}/scripts/export-pdf.mjs <deck>`
- HTML único (engine, tema e imagens embutidos): `node ${CLAUDE_PLUGIN_ROOT}/scripts/bundle.mjs <deck>`

Sem formato indicado, gere os dois. Informe os caminhos gerados e o tamanho dos arquivos. Se faltar Playwright para o PDF, explique como instalar (`npm i -D playwright && npx playwright install chromium`).
