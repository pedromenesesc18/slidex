---
name: slidex-create
description: Cria do zero uma apresentação Slidex (HTML com motion, transições, morph e diagramas animados) a partir de um tema, briefing ou materiais do usuário (PDF, DOCX, PPTX, Markdown, anotações, links). Use quando o usuário pedir para criar/montar/gerar slides, deck, apresentação, aula, pitch ou keynote.
---

# Slidex — Criar apresentação

`SLIDEX` = raiz do plugin (dois níveis acima desta skill: `../../`). Scripts em `SLIDEX/scripts/`, exigem Node 18+ e, para QA/PDF, Playwright.

> **Aprendizado:** antes de começar, leia as lições ativas desta skill (`node scripts/aprender.mjs ler --skill create`, a partir da raiz do plugin); no fim da sessão, registre o que ela ensinou conforme `skills/slidex-aprender/SKILL.md`.

**Antes de escrever qualquer slide, leia `SLIDEX/skills/slidex-design/SKILL.md`** e, conforme a necessidade, as referências dela (`components.md` e `craft.md` são obrigatórias na primeira vez; `cinematic.md` quando o deck pedir momentos de impacto).

## Fluxo

### 1. Briefing (rápido)

Descubra, do pedido e dos materiais — pergunte **só o que faltar e mudar o resultado** (no máximo 3 perguntas, numa mensagem):

- **Objetivo**: o que o público deve saber/sentir/fazer ao final?
- **Público e contexto**: investidores, clientes, alunos (nível?), equipe; presencial ou online.
- **Tipo** → define tema e estrutura: pitch (`pitch`), produto/projeto (`keynote`), aula/treinamento (`aula`). Se o material já tem identidade visual boa, ela vem antes do tema.
- **Duração** → número de slides (ver `narrative.md`).
- **Marca**: cores/logo/fonte, se houver.
- **Idioma**: o mesmo dos materiais, salvo pedido contrário.

Se o usuário disse "pode fazer", use padrões sensatos e declare-os no resumo final.

### 2. Ingerir materiais

Copie arquivos do usuário para uma pasta de trabalho e extraia o texto:

| Formato | Comando |
|---|---|
| PDF | `pdftotext -layout arquivo.pdf -` (confira contra a página renderizada: modelos do Canva guardam texto escondido que aparece no `pdftotext` e não no slide); imagens: `python3 SLIDEX/scripts/extract-pdf-images.py arquivo.pdf <pasta-do-deck>/_material` (com `imagens.json`: posição e ordem de leitura de cada imagem e alertas de dado de paciente, rosto, marca d'água, crédito e logotipo — confira olhando). Tabela em imagem: transcreva célula a célula e confira |
| DOCX/ODT/HTML/MD | `pandoc arquivo.docx -t gfm` |
| PPTX | `python3 SLIDEX/scripts/extract_pptx.py arquivo.pptx --assets <pasta-do-deck>/assets` — texto, tabelas, dados de gráficos, notas e imagens, slide a slide |
| Imagens | Copie para `assets/`; olhe-as (Read) para saber o que mostram |
| Links | Busque o conteúdo com a ferramenta de web disponível |

Se uma ferramenta não existir no ambiente, tente a alternativa (ex.: `python3 -m markitdown`) ou peça o conteúdo colado.

Leia **tudo** antes de roteirizar. Anote: conceitos, dados (com fonte), exemplos, imagens aproveitáveis, termos técnicos.

### 3. Direção visual (`DIRECAO.md`)

Antes do roteiro, decida o mundo visual seguindo `SLIDEX/skills/slidex-design/references/direction.md`:
- público, cena de uso (sala clara com projetor? palco escuro? tela de notebook?), registro;
- tema de partida, ajustes de tokens, fontes, tipo de imagem, registro de motion;
- 3 coisas que este deck **não** vai fazer.

Escreva isso em `DIRECAO.md` na pasta do deck (curto: 10–20 linhas). Se o usuário trouxe referências que ama (sites, vídeos, decks), use `SLIDEX/skills/slidex-refine/references/learn-taste.md` para extrair a direção delas. Em decks rápidos, a direção pode ser 3 linhas, mas precisa existir: "tema aula sem mudanças" também é uma decisão.

### 4. Roteiro (`outline.md`)

Na pasta do deck, escreva `outline.md` com uma linha por slide:

```
NN | tipo de slide | TÍTULO-AFIRMAÇÃO | visual / componente | animação/transição | fonte dos dados
```

Aplique a estrutura de `references/narrative.md` do tipo escolhido e o teste da manchete (ler só os títulos conta a história).

- Deck com mais de ~10 slides, ou material extenso: **mostre o roteiro ao usuário** (títulos numerados + 1 linha sobre o visual) e peça ok antes de construir — é barato mudar agora.
- Deck curto ou usuário pediu para ir direto: siga e mostre o roteiro no final.

### 5. Criar o deck

```bash
node SLIDEX/scripts/new-deck.mjs <pasta-do-deck> --theme <keynote|pitch|aula> --title "Título"
```

Isso cria `index.html` (com capa e encerramento de exemplo), `slidex/` (engine + temas, para o deck ser portátil) e `assets/`. Reescreva o `index.html` inteiro com os slides do roteiro.

Ao escrever:
- Use **só** classes e atributos documentados em `components.md` e `motion.md`. CSS próprio vai no `<style>` do deck, usando as variáveis `--sx-*`.
- Cada slide com `<aside class="sx-notes">` contendo o roteiro de fala (o conteúdo detalhado que saiu do slide vai aqui).
- Seções: `data-chapter="Nome"` no slide que abre cada seção (o engine mostra o nome no canto). Nada de rótulo em caixa alta acima do título.
- Diagramas em SVG inline seguindo `visuals.md` — calcule as coordenadas.
- Momentos cinematográficos (3D, vista explodida, portal, imagem anotada, parallax, odômetro): escolha **um por seção** no roteiro, onde a virada da narrativa pede, seguindo `cinematic.md`.
- Se o deck ganharia com vídeo ou imagem que só uma IA de imagem/vídeo produz, entregue o slide funcionando com um visual provisório (SVG ou cena 3D) e escreva o prompt para o usuário gerar o arquivo. Quando ele trouxer, rode `bash SLIDEX/scripts/scrub-video.sh` nos vídeos e troque o provisório.
- Para decks grandes (> 15 slides), escreva em blocos (seção por seção) editando o arquivo, para manter cada passo verificável.
- Dados: só o que está nos materiais ou é fato bem estabelecido. Na dúvida, `[confirmar]` + avise o usuário.

### 6. QA visual (obrigatório)

```bash
node SLIDEX/scripts/snapshot.mjs <pasta-do-deck>
```

Gera `<pasta>/.slidex/snapshots/` com um PNG por slide, `contact-sheet.png` e `report.json`, e lista problemas:
- **error** (estouro do canvas, texto cortado, imagem quebrada, slide vazio, erro de JS): corrija sempre.
- **warn** (contraste, fonte pequena, excesso de palavras, entrelinha, linha longa…): corrija salvo motivo explícito.
- **`[IA]`** (sinais do "visual de IA", regras do Impeccable: rótulo acima do título, texto em gradiente, borda lateral grossa, cards aninhados, ícone em quadradinho, fonte batida, fundo creme, gradiente roxo, jargão de marketing, excesso de travessões…): corrija. Se for intencional, declare com `data-lint-ignore="regra"` no slide e um comentário explicando o motivo.

Depois **olhe as imagens** (Read no `contact-sheet.png` e nos slides com problema ou mais complexos) e critique como diretor de arte:
- Hierarquia: o elemento dominante é óbvio? Há espaço vazio sobrando ou faltando?
- Alinhamentos consistentes? Algo encostando nas bordas?
- Ritmo: há sequências monótonas de layouts iguais?
- Diagramas legíveis, setas conectando nos lugares certos?
- Anti-padrões da `slidex-design`?

Corrija e rode o QA de novo. Repita até zerar erros e não haver problema visual óbvio (normalmente 2–3 rodadas). O snapshot mostra o **estado final** de cada slide; para checar uma animação específica, abra com Playwright sem `?print`, use `Slidex.goto(n)`, avance com `page.keyboard.press('ArrowRight')` e capture quadros durante a animação (`page.screenshot` após 300–800 ms). Faça isso sempre em slides com 3D, portal, morph ou vídeo guiado.

### 7. Entregar

- Gere o PDF (útil para enviar/imprimir): `node SLIDEX/scripts/export-pdf.mjs <pasta-do-deck>`
- Se o usuário vai compartilhar o HTML: `node SLIDEX/scripts/bundle.mjs <pasta-do-deck>` gera um único `.bundle.html` com tudo embutido.
- Resuma para o usuário: caminho do deck, como abrir (abrir `index.html` no navegador), atalhos (→/Espaço avança, ← volta, **O** visão geral, **N** notas, **F** tela cheia), roteiro final em 1 linha por slide, padrões que você assumiu, qualquer dado marcado `[confirmar]` e o próximo passo sugerido (normalmente `/slidex:critique`).

## Modo overdrive (impressionar)

Quando o usuário pede extravagância, "uau", "impressionar", "nível keynote", ou transformar uma apresentação simples numa experiência: siga `references/fluxo-overdrive.md` (comando `/slidex:overdrive`). O centro é inventar a solução de cada assunto com `slidex-design/references/pensamento-cinematico.md`, não copiar efeitos de outros decks. Ele acrescenta ao fluxo acima o inventário das imagens com privacidade e direito de imagem (dado de paciente, rostos, banco de imagem, créditos), o que preservar de um original já bem desenhado (o tema se deriva dele), o gênero abertura de curso/pitch, como condensar material de muitas imagens, o fio condutor 3D, a geometria dos desenhos e da anatomia 3D (`scripts/geometria.py`, malha gerada dos mesmos perfis conferidos), como encenar uma decisão entre alternativas sem inventar critério, tabelas como conteúdo crítico, o ciclo ver → corrigir com `scripts/frames.mjs`, os portões (`snapshot`, `clickthrough`, offline) e a entrega padronizada (mapa página → slide e perguntas ao autor agrupadas por tipo).

## Editar um deck Slidex existente

Mudança pontual (trocar um dado, um slide, uma cor): leia o `index.html`, aplique preservando o estilo, rode o QA e mostre o resultado.

Melhorar o deck ("mais impactante", "mais limpo", "mais didático", "anime melhor"): use a skill `slidex-refine` e o verbo correspondente (`bolder`, `quieter`, `distill`, `animate`, `clarify`…). Sem verbo claro, comece por `critique`.
