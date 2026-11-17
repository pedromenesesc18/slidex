# Slidex

Plugin para o **Claude Code** que transforma conteúdo em apresentações impressionantes em HTML: motion, transições cinematográficas, morph (estilo "Magic Move"), 3D e diagramas animados. Serve para pitches, lançamentos de produto e aulas de conteúdo teórico pesado.

Você entrega o assunto ou os materiais (PDF, DOCX, PPTX, anotações) e o Claude:

1. monta o roteiro com uma ideia por slide e títulos que afirmam algo;
2. escolhe o tema e os componentes certos para cada ideia;
3. desenha fluxogramas, gráficos e fórmulas em SVG/KaTeX, animados;
4. revisa visualmente cada slide (prints automáticos e checagem de layout, contraste e densidade);
5. exporta para PDF ou para um único `.html` portátil.

## Instalação

No Claude Code:

```
/plugin marketplace add pedromenesesc18/slidex
/plugin install slidex@slidex
```

Requisitos: Node 18+. Para o QA visual e a exportação em PDF, Playwright (`npm i -D playwright && npx playwright install chromium`). Para extrair PPTX, `pip install python-pptx`. Para PDF/DOCX, `pdftotext` (poppler) e `pandoc`.

## Uso

```
/slidex:new aula de 50 min sobre fotossíntese para o 1º ano do ensino médio
/slidex:new ./materiais/relatorio.pdf --theme pitch
/slidex:review ./minha-aula
/slidex:export ./minha-aula pdf
```

Ou simplesmente peça: *"crie um pitch de 10 slides a partir deste documento"*. As skills `slidex-create` e `slidex-design` são ativadas automaticamente.

### Apresentando

Abra `index.html` no navegador.

| Tecla | Ação |
|---|---|
| → · Espaço · PgDn | Avança (revela o próximo passo ou vai ao próximo slide) |
| ← · PgUp | Volta |
| O | Visão geral de todos os slides |
| N | Notas do apresentador |
| F | Tela cheia |
| T | Troca de tema (se o deck carregar vários) |
| ? | Ajuda |

`index.html#7` abre direto no slide 7. `?print` mostra todos os slides estáticos (base do PDF).

## Temas

| Tema | Para | Personalidade |
|---|---|---|
| `keynote` | Lançamento de produto, tech, demos | Palco escuro e cinematográfico, Geist |
| `pitch` | Empreendedorismo, negócios, investidores | Editorial e quente, Bricolage Grotesque |
| `aula` | Aulas, cursos, conteúdo denso | Calmo e muito legível, Fraunces e Atkinson Hyperlegible |

Para ver o mesmo conteúdo nos três temas, abra `examples/energia-solar/index.html` e aperte **T**.

## Estrutura

```
.claude-plugin/        manifesto do plugin + marketplace
engine/                runtime dos slides (slidex.js + slidex.css), sem dependências
themes/                keynote.css, pitch.css, aula.css (tokens de design)
templates/deck.html    esqueleto de um deck novo
scripts/
  new-deck.mjs         cria a pasta do deck (com cópia do engine, portátil)
  snapshot.mjs         QA: PNG por slide, contact sheet, lint de layout/contraste/densidade
  export-pdf.mjs       PDF 1920×1080, um slide por página
  bundle.mjs           HTML único com engine, tema e imagens embutidos
  extract_pptx.py      extrai texto, notas, gráficos e imagens de um .pptx
skills/
  slidex-create/       fluxo: briefing → materiais → roteiro → deck → QA → entrega
  slidex-design/       princípios, anti-padrões e referências (componentes, motion, visuais, narrativa, temas)
commands/              /slidex:new, /slidex:review, /slidex:export
examples/              deck de demonstração
```

## Engine em 30 segundos

```html
<section class="sx-slide sx-bg-glow" data-transition="zoom">
  <p class="sx-kicker" data-anim="fade">Contexto</p>
  <h2 class="sx-title" data-anim="words">Uma ideia por slide</h2>
  <div class="sx-callout" data-step>Aparece no próximo clique</div>
  <aside class="sx-notes">Roteiro de fala</aside>
</section>
```

- Entradas: `data-anim` = fade, rise, drop, left, right, zoom, pop, blur, reveal, wipe, tilt, words, stagger, draw (SVG), count, grow.
- Passos: `data-step`.
- Transições: `data-transition` = fade, slide, cover, zoom, blur, cube, none.
- Morph entre slides consecutivos: `data-morph="id"`.
- Extras: `data-tilt` (3D seguindo o mouse), `sx-math` (KaTeX), `data-fit` (ajusta texto à caixa).

Referência completa em `skills/slidex-design/references/`.

## Roadmap

- [x] **Fase 1:** engine, 3 temas, criação a partir de materiais, QA visual, PDF e HTML único
- [ ] **Fase 2:** reestilizar decks existentes (PPTX/PDF/Google Slides), mantendo conteúdo e reconstruindo o design
- [ ] **Fase 3:** biblioteca de visuais (cenas 3D com Three.js, mais diagramas prontos, transições inspiradas em sites de referência)
- [ ] **Fase 4:** modo apresentador (janela com próximo slide e cronômetro), exportação para PPTX editável, mais temas

## Créditos

Os princípios de design se inspiram em [Impeccable](https://github.com/pbakaus/impeccable) (Paul Bakaus, Apache-2.0), que cataloga os anti-padrões do "visual de IA", e na skill [apple-design](https://github.com/emilkowalski/skills) (Emil Kowalski), sobre motion fluido e físico. Nenhum código desses projetos foi copiado.
