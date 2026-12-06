# Slidex — instruções para qualquer agente de IA

Slidex transforma conteúdo (PDF, PPTX, texto) em apresentações HTML com movimento, 3D e transições, e as exporta em PDF e num HTML único que abre sem internet. Nasceu como plugin do Claude Code, mas funciona com qualquer agente que **leia arquivos e rode comandos no terminal** (Codex, Gemini CLI, Cursor, Copilot agent, etc.). Num chat sem terminal, só a parte de leitura e escrita do HTML funciona: as verificações de qualidade precisam rodar scripts.

## Onde está cada coisa

| Pasta | O que é |
|---|---|
| `commands/` | Os comandos (um `.md` por comando). Comece por `commands/overdrive.md` (aula que impressiona) ou `commands/new.md`. |
| `skills/slidex-create/` | Como criar um deck. O fluxo completo: `skills/slidex-create/references/fluxo-overdrive.md`. |
| `skills/slidex-design/` | Sistema de design, componentes e o **modo de pensar**: `references/pensamento-cinematico.md` (leia antes de inventar qualquer animação). |
| `skills/slidex-acervo/` | Como criar objetos 3D do acervo no padrão ultra: linha de pensamento, critérios, caminhos (preset, espécie de dente, gerador, modelo externo) e ferramentas. Comando: `commands/objeto.md`. |
| `skills/slidex-esteira/` | **A esteira do acervo para qualquer assunto**: o roteiro vira pedidos por slide (o que ver, verbo, natureza, fonte de verdade, alternativa 2D), `node acervo/ferramentas/esteira.mjs plano` cruza com o catálogo e escreve o plano que o autor aprova; nicho novo ganha um dossiê (`acervo/dominios/<nicho>/dossie.md`) com fontes pesquisadas. Comando: `commands/esteira.md`. |
| `skills/slidex-aprender/` | Aprendizado contínuo: lições com evidência (`node scripts/aprender.mjs ler|registrar|status`), lidas antes do trabalho e consolidadas em regras e checagens. O gancho `hooks/hooks.json` pede a revisão no fim da sessão; sem ganchos, rode `aprender.mjs` à mão. |
| `skills/slidex-refine/` | Revisão e polimento; as regras de QA em `references/lint-rules.md`. |
| `engine/` | O motor (`slidex.js`, `slidex.css`, Three.js local). Copie para `<deck>/slidex/`. |
| `themes/`, `templates/` | Temas e modelos (mundo 3D em `templates/world/mundo.js`). |
| `scripts/` | Ferramentas: extração do PDF, verificações, PDF, HTML único (tabela no `README.md`). |
| `examples/` | Decks de exemplo. |
| `acervo/` | **Acervo 3D**: objetos prontos em qualidade ultra (anatomia conferida), materiais, luzes de estúdio, presets de render. Catálogo em `acervo/index.html`, regras em `acervo/README.md`. Procure aqui antes de modelar do zero. Cada item tem `dominio`, `natureza` e `capacidades` (verbos → API); primitivas universais em `acervo/geradores/`, dossiês por nicho em `acervo/dominios/`. |

Os `.md` usam `${CLAUDE_PLUGIN_ROOT}`: troque pelo caminho desta pasta.

## Como usar

1. Leia `commands/overdrive.md` e siga as etapas na ordem, com os arquivos que ele manda ler.
   Depois do roteiro, o que o deck precisa de objeto/dado/simulação passa pela esteira (`skills/slidex-esteira/SKILL.md`): pedidos → `node acervo/ferramentas/esteira.mjs plano` → aprovação do autor; o deck usa a alternativa 2D até o objeto passar nos portões.
2. Crie o deck: `node scripts/new-deck.mjs <pasta> --theme keynote --title "…"`.
3. Ciclo ver → corrigir: `node scripts/frames.mjs <deck> 5:0:900 5:0:fim --grid g.png` e **olhe as imagens**.
4. Portões antes de entregar (todos verdes):
   ```bash
   node scripts/snapshot.mjs <deck>          # 0 erros, 0 avisos
   node scripts/clickthrough.mjs <deck>      # sem rede, normal e movimento reduzido
   node scripts/export-pdf.mjs <deck> --out aula.pdf
   node scripts/bundle.mjs <deck> --out aula.html && node scripts/clickthrough.mjs aula.html
   ```

## Regras que não se quebram

- **Não invente conteúdo.** Nenhum fato, número, fonte ou critério que o original não traga; o que faltar vira pergunta ao autor.
- **Pedidos do autor sobre o próprio texto valem sobre o original** e não se revertem (registre em `DIRECAO.md`, seção "Decisões do autor").
- **Privacidade:** foto de paciente identificável, dados de paciente em laudos, direito de imagem — veja o fluxo, etapa 1.
- **O efeito explica, não enfeita:** cada animação mostra uma ideia do original (`pensamento-cinematico.md`).
- O deck do usuário fica fora deste repositório.

## Requisitos

- Node.js 18+ e Playwright com Chromium (`npm i -D playwright && npx playwright install chromium`).
- Python 3 com Pillow e numpy; opcionais: `tesseract-ocr` (+ `tesseract-ocr-por`), `opencv-python-headless<5`, `shapely`, `pdfplumber`, `poppler-utils` (pdfimages, pdftoppm, pdftotext), `ffmpeg` para vídeo.
