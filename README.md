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

Requisitos: Node 18+. Para o QA visual e a exportação em PDF, Playwright (`npm i -D playwright && npx playwright install chromium`). Para extrair PPTX, `pip install python-pptx`. Para PDF/DOCX, `pdftotext` (poppler) e `pandoc`. No modo overdrive (opcionais): `tesseract` (com o pacote de português, `tesseract-ocr-por`) e `opencv-python-headless<5` para os alertas das imagens, `shapely` para unir e suavizar formas no `geometria.py`, Pillow para as provas visuais.

## Uso

```
/slidex:new aula de 50 min sobre fotossíntese para o 1º ano do ensino médio
/slidex:new ./materiais/relatorio.pdf --theme pitch
/slidex:review ./minha-aula
/slidex:critique ./minha-aula
/slidex:refine bolder ./meu-pitch
/slidex:refine distill ./minha-aula "slides 4 a 9"
/slidex:polish ./minha-aula
/slidex:export ./minha-aula pdf
/slidex:overdrive ./materiais/aula-simples.pdf ./aula-uau
```

### Modo overdrive

`/slidex:overdrive` transforma uma apresentação simples numa aula que impressiona, sem inventar conteúdo: um mundo 3D contínuo atrás da aula (cada slide é uma tomada; a troca de slide é um voo de câmera), simulações físicas e mecanismos que acontecem a cada clique, vídeo cortado por capítulos, vitrine, carrossel 3D e passo a passo rolante. O centro do modo é um jeito de pensar, não um cardápio de efeitos: `skills/slidex-design/references/pensamento-cinematico.md` ensina a inventar a animação certa para cada assunto (a pergunta que o efeito responde, o verbo do slide, o meio, o fio condutor, alternativas, primitivas, referência real, ver e corrigir). O fluxo (`skills/slidex-create/references/fluxo-overdrive.md`) inclui o inventário com privacidade e direito de imagem, o que preservar de um original já bem desenhado, o gênero abertura de curso/pitch, como condensar material de muitas imagens, como encenar uma decisão entre alternativas sem inventar critério, tabelas de números como conteúdo crítico, o ciclo ver → corrigir com quadros ao vivo, os portões de qualidade e a entrega padronizada (mapa página → slide e perguntas ao autor agrupadas por tipo). As receitas separam a técnica reaproveitável do conteúdo da aula de origem. Custo de referência: cerca de US$ 10–13 e 40–55 min por aula de 13 a 49 páginas, num agente com contexto limpo. Ferramentas:

| Script | Para quê |
|---|---|
| `scripts/extract-pdf-images.py` | Imagens do PDF original com transparência e folhas de contato; para cada imagem, a caixa e a ordem de leitura na página, o tipo, a resolução e alertas (dado de paciente, rosto, marca d'água, crédito de terceiro, logotipo, colagem) para conferir olhando |
| `scripts/deteccoes.py` | Tabela em imagem, cursor de captura, banco de imagem lido torto, duplicata fina, texto invisível (usado pelo extrator) |
| `scripts/blur-region.py` | Desfoca regiões de uma imagem (olhos de paciente identificável), depois de confirmar olhando que é um rosto |
| `scripts/geometria.py` | Geometria de desenhos com algo dentro de algo: eixo médio de partes alongadas (raízes), canal/polpa derivados do contorno com parede mínima, checagem de ferramenta reta (a broca "paralela ao longo eixo" atravessa a coroa? menor ângulo que cabe) e de desenho feito à mão; devolve o `d` para colar no SVG e um PNG para olhar |
| `scripts/video-prep.mjs` | Vídeo: tira tarjas, acha cortes, folha de contato, 720p leve com pôster |
| `scripts/frames.mjs` | Quadros ao vivo de qualquer slide/passo/instante (3D, vídeo, física), chegando pelo teclado; `--reduced`, `:fim` |
| `scripts/clickthrough.mjs` | Passa a aula inteira, normal e com movimento reduzido, sem rede nenhuma (confere também as fontes) |
| `scripts/snapshot.mjs` | Portão de layout e design; também olha os pixels do 3D (texto sobre o objeto, objeto cortado) e o texto dos canvas |
| `templates/world/mundo.js` | Mundo 3D persistente genérico (peças, tomadas, sequências) |

Ou simplesmente peça: *"crie um pitch de 10 slides a partir deste documento"*, *"deixe essa aula menos poluída"*, *"critique meu deck"*, *"faz um cone de guta-percha para o acervo"*. As skills `slidex-create`, `slidex-design`, `slidex-refine` e `slidex-acervo` são ativadas automaticamente. `/slidex:aprender` faz as skills aprenderem com o uso (lições com evidência, consolidadas em regras e checagens; um gancho pede a revisão no fim de cada sessão — `skills/slidex-aprender/`). `/slidex:objeto` cria ou adapta um objeto 3D do acervo no padrão ultra (pensamento, critérios, caminhos e conferência em `skills/slidex-acervo/`). `/slidex:esteira` inverte o acervo: o roteiro de uma aula de **qualquer** assunto vira pedidos por slide (o que ver, verbo, natureza, fonte de verdade, alternativa 2D), `node acervo/ferramentas/esteira.mjs plano` cruza com o catálogo (domínio, natureza, capacidades) e escreve o plano que o autor aprova — já existe, variação, objeto novo, primitiva nova, externo, 2D ou recusar (pessoa, marca, obra sem licença), com tempo e custo; nicho novo ganha um dossiê de fontes pesquisadas (`acervo/dominios/`). Primeiro objeto pela esteira: `co2-mauna-loa` (dado da NOAA, conferido lendo a malha de volta no dado). Procedimento em `skills/slidex-esteira/`.

### Refinar (verbos no estilo Impeccable)

| Verbo | Faz |
|---|---|
| `critique` | Crítica pontuada do deck, prioridades P0–P3 e próximos verbos |
| `audit` | Auditoria técnica e de acessibilidade |
| `polish` | Acabamento final antes de apresentar |
| `bolder` / `quieter` | Mais impacto / menos barulho |
| `distill` | Corta ao essencial |
| `typeset` / `colorize` / `layout` | Tipografia / cor estratégica / espaço e ritmo |
| `animate` | Adiciona ou afina motion, passos e transições |
| `clarify` | Títulos e rótulos mais claros |
| `delight` / `overdrive` | Personalidade / um momento tecnicamente extraordinário |
| `harden` | Testa o design contra conteúdo real e extremos |
| `learn-taste` | Aprende o seu gosto a partir de referências e vira direção visual |

### Detector de "visual de IA"

O QA (`snapshot.mjs`) roda cerca de 30 regras sobre os slides renderizados, adaptadas do detector do Impeccable:
- **sinais `[IA]`:** rótulo acima do título, texto em gradiente, borda lateral grossa, card dentro de card, ícone em quadradinho, fonte batida, fundo creme, gradiente roxo, brilho sem direção, jargão de marketing, excesso de travessões;
- **qualidade tipográfica:** entrelinha, comprimento de linha, caixa alta, tracking, hierarquia plana, texto encoberto.

Exceções intencionais são declaradas no HTML com `data-lint-ignore="regra"`.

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
| `keynote` | Lançamento de produto, tech, demos | Palco escuro e cinematográfico, Funnel Display + Funnel Sans |
| `pitch` | Empreendedorismo, negócios, investidores | Editorial sobre branco, Bricolage Grotesque + DM Sans |
| `aula` | Aulas, cursos, conteúdo denso | Calmo e muito legível, Literata + Atkinson Hyperlegible Next |

Para ver o mesmo conteúdo nos três temas, abra `examples/energia-solar/index.html` e aperte **T**. Para ver os efeitos cinematográficos (3D, parallax, portal, imagem anotada), abra `examples/efeitos/index.html` e mexa o mouse.

## Estrutura

```
.claude-plugin/        manifesto do plugin + marketplace
engine/                runtime dos slides (slidex.js + slidex.css), sem dependências
themes/                keynote.css, pitch.css, aula.css (tokens de design)
templates/deck.html    esqueleto de um deck novo
scripts/
  new-deck.mjs         cria a pasta do deck (com cópia do engine, portátil)
  snapshot.mjs         QA: PNG por slide, contact sheet, lint de layout/contraste/densidade
  lint-rules.mjs       detector de "visual de IA" e qualidade tipográfica (regras do Impeccable)
  export-pdf.mjs       PDF 1920×1080, um slide por página
  bundle.mjs           HTML único com engine, tema e imagens embutidos
  extract_pptx.py      extrai texto, notas, gráficos e imagens de um .pptx
  extract-pdf-images.py  imagens do PDF com posição, ordem de leitura e alertas (paciente, rosto, marca, crédito, logo)
  geometria.py         eixo, estrutura interna e ângulo de ferramenta a partir do contorno de um desenho
  scrub-video.sh       prepara vídeos (ex.: gerados por IA) para rolar quadro a quadro
skills/
  slidex-create/       fluxo: briefing → materiais → roteiro → deck → QA → entrega
  slidex-design/       princípios, direção visual, gosto, ofício, motion, componentes, visuais, narrativa, temas
  slidex-refine/       verbos de refinamento (critique, polish, bolder, quieter, distill, animate…)
commands/              /slidex:new, /slidex:critique, /slidex:refine, /slidex:polish, /slidex:review, /slidex:export, /slidex:overdrive
licenses/              licenças das obras de terceiros adaptadas (ver THIRD_PARTY_NOTICES.md)
examples/
  energia-solar/       aula de demonstração (troque o tema com T)
  efeitos/             vitrine dos efeitos cinematográficos
```

## Engine em 30 segundos

```html
<section class="sx-slide" data-transition="zoom" data-chapter="Mecanismo">
  <h2 class="sx-title" data-anim="words">Uma ideia por slide</h2>
  <div class="sx-callout" data-step>Aparece no próximo clique</div>
  <aside class="sx-notes">Roteiro de fala</aside>
</section>
```

- Entradas: `data-anim` = fade, rise, drop, left, right, zoom, pop, blur, reveal, wipe, tilt, lock, words, stagger (orgânico), draw (SVG), count, roll (odômetro), grow, tiles (mosaico).
- Passos: `data-step`. Um passo pode mudar o estado do slide (`data-state`) ou um valor (`data-track` + `data-values`), por exemplo um vídeo que avança até uma marca ou uma vista explodida.
- Transições: `data-transition` = fade, slide, cover, zoom, blur, cube, portal, none.
- Morph entre slides consecutivos: `data-morph="id"`.
- Cinematográfico:
  - cenas 3D com Three.js (`data-scene` + `Slidex.scene()`), que funcionam offline (cópia local do Three.js);
  - mundo 3D persistente atrás da aula: cada slide é uma tomada e a transição vira um voo de câmera (`sx-world`, `data-world`, `onSlide`);
  - câmera que entra na imagem até o achado (`data-camera`);
  - simulações em SVG dirigidas pelo estado do slide (`data-state`);
  - parallax em camadas (`sx-parallax` + `data-depth`);
  - vídeo que segue o mouse (`data-scrub="pointer"`);
  - imagem anotada (`sx-box`, `sx-pin`), visor (`sx-hud`), letreiro (`sx-marquee`), palavra gigante (`sx-hero-type`), antes/depois.
- Extras: `data-tilt` (3D seguindo o mouse), `sx-math` (KaTeX), `data-fit` (ajusta texto à caixa).

Referência completa em `skills/slidex-design/references/`.

## Roadmap

- [x] **Fase 1:** engine, 3 temas, criação a partir de materiais, QA visual, PDF e HTML único
- [ ] **Fase 2:** reestilizar decks existentes (PPTX/PDF/Google Slides), mantendo conteúdo e reconstruindo o design
- [x] **Fase 3a:** efeitos cinematográficos inspirados nos sites de referência (3D, vista explodida, parallax, vídeo guiado, portal, imagem anotada, odômetro, mosaico)
- [ ] **Fase 3b:** biblioteca de cenas 3D e diagramas prontos para aula (moléculas, órbitas, campos, sólidos)
- [ ] **Fase 4:** modo apresentador (janela com próximo slide e cronômetro), exportação para PPTX editável, mais temas

## Créditos

Boa parte do sistema de design do Slidex é uma adaptação para slides de duas obras abertas:
- [Impeccable](https://github.com/pbakaus/impeccable) (Paul Bakaus, Apache-2.0):
  - os verbos de refinamento (`critique`, `polish`, `bolder`, `quieter`, `distill`, `typeset`, `colorize`, `layout`, `clarify`, `delight`, `overdrive`, `audit`, `harden`);
  - a direção visual e o piso de qualidade;
  - o catálogo de anti-padrões, que o QA reimplementa.
- [Skills de Emil Kowalski](https://github.com/emilkowalski/skills) (MIT):
  - animação, coreografia, revisão de motion, vocabulário;
  - movimento físico (`apple-design`), gosto de design-engenharia (`emil-design-eng`, `learn-taste`) e testes de estresse (`break-ui`).

O conteúdo foi traduzido e reescrito para apresentações. Os arquivos derivados citam a fonte na primeira linha, e as licenças originais estão em `licenses/` (detalhes em [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md)). Para trabalho de interface fora dos slides, vale instalar as skills originais:

```
npx impeccable install
npx skills add https://github.com/emilkowalski/skills --skill apple-design
```

Os efeitos cinematográficos foram inspirados em páginas de referência publicadas pelo criador tommello.edit (Instagram).

A imagem da Mona Lisa em `examples/efeitos/assets` é de domínio público (Wikimedia Commons).
