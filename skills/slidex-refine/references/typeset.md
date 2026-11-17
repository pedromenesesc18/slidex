> Adaptado para slides a partir de **Impeccable** (`reference/typeset.md`), © Paul Bakaus, Apache-2.0 — https://github.com/pbakaus/impeccable. Modificado: traduzido para o português e reescrito para apresentações Slidex.

# Typeset — tipografia de um deck existente

A tipografia carrega informação, hierarquia e voz. Melhore-a **dentro** do mundo visual do deck. Não troque as famílias do tema ou da marca a menos que o usuário peça: trocar a identidade tipográfica é redesenho e passa por `slidex-design/references/direction.md`.

## Quando usar

- Título, lead e corpo parecem do mesmo tamanho; nada domina.
- O QA acusa `tiny-text` ou `contrast`, ou a turma do fundo da sala não consegue ler.
- Quebras feias: palavra sozinha na última linha, título de três linhas, título que virou parágrafo.
- Fontes fora do tema, fonte de sistema, Inter, ou mono usada como fantasia de "técnico".
- Números de tabela e gráfico "dançando" de largura (sem `tabular-nums`).

## Modo do deck

| Deck | Modo | O que a tipografia faz |
|---|---|---|
| `pitch`, `keynote` (produto, lançamento) | Persuadir / Experiência | O display pode carregar a voz: contraste de escala decidido, palavras grandes nas viradas |
| `aula` | Ler | Estabilidade e leitura primeiro: escala fixa de papéis, medida confortável, a mesma família de corpo em tudo |

## Avaliar: duas passadas isoladas

Faça a passada de design **antes** de ler o relatório do QA, para os avisos não ancorarem o julgamento. Responda cada pergunta com evidência: número do slide, seletor, token ou trecho do PNG.

### 1. Passada tipográfica (contact sheet + 3 a 5 slides representativos)

- **Autoridade e encaixe:** quais faces, pesos e papéis estão estabelecidos (`--sx-font-display`, `--sx-font-body`, `--sx-font-mono`, `<link>` de fontes no `<head>`, `font-family` no `<style>` do deck)? Combinam com o tema e o assunto, ou são padrão nunca examinado? Toda família é necessária?
- **Hierarquia:** na miniatura do contact sheet, dá para distinguir título, lead, corpo, rótulo e dado **sem ler**? Há papéis vizinhos próximos demais em tamanho ou peso para fazer trabalhos diferentes?
- **Escala e consistência:** os tamanhos vêm de `--sx-size-*` e das classes (`sx-display`, `sx-title`, `sx-h3`, `sx-lead`, `sx-body`, `sx-small`) ou de `font-size` avulsos em `style=""`? O mesmo papel tem o mesmo tamanho em todos os slides?
- **Leitura:** leads, parágrafos e itens de lista ficam numa medida confortável? Entrelinha e tracking estão ajustados à face, à largura e ao fundo (claro ou escuro)?
- **Estresse:** como fica o título mais longo do deck? Nomes próprios longos? Um título que `data-fit` encolheu? A fonte de fallback, se o Google Fonts não carregar (sala sem internet)?
- **Entrega:** só os pesos usados são carregados? Há `<link>` de fonte que nenhum slide usa?

### 2. Passada mecânica

- `node SLIDEX/scripts/snapshot.mjs <deck>` e leia `report.json`: `tiny-text` (< 18 px), `contrast`, `overflow`, `clipped` e as regras tipográficas do lint: `flat-type-hierarchy` (título < 1,25× o corpo), `oversized-h1`, `extreme-negative-tracking`, `wide-tracking`, `tight-leading`, `all-caps-body`, `line-length`, `straggler`, `unbalanced-heading`, `justified-text`, `italic-serif-display`, `gradient-text`, `overused-font`, `too-many-families`.
- No HTML, procure: `font-size` abaixo de 22 px; `letter-spacing` mais negativo que −0,04em; `font-family` fora dos tokens; `text-transform: uppercase` em frases; quantas vezes aparece `sx-gradient-text`; `sx-mono` em texto corrido.

Sintetize as duas passadas antes de editar e anote o que cada uma pegou sozinha. QA limpo é piso, não prova de boa tipografia.

## Planejar: declare o sistema

Antes de editar, escreva (nas suas notas, não no deck):

- os **papéis** de que o deck precisa (display de capa e aberturas, título-afirmação, lead, corpo/lista, rótulo de diagrama, número/dado, legenda/fonte, código);
- o **contraste** pretendido entre esses papéis;
- a **medida** e a densidade;
- quais faces e pesos são **autoridade** (tema ou marca);
- as **restrições**: projetor fraco, sala grande, idioma, apresentação offline.

Use o menor número de papéis e famílias que deixe a hierarquia inequívoca. Combine tamanho, peso, espaço e tom; não peça só ao tamanho para fazer tudo.

### A escala no canvas (1920×1080)

| Papel | Classe / token | Tamanho | Regra |
|---|---|---|---|
| Display | `sx-display` / `--sx-size-display` | 164 px | 1 a 6 palavras. Frase inteira em display esmaga o slide: desça para `sx-title` ou corte a frase |
| Título | `sx-title` | 92 px | Afirmação em até 2 linhas (o engine já limita a 24ch) |
| Subtítulo, título de card | `sx-h3` | 48 px | |
| Lead | `sx-lead` | 42 px | Até 40ch |
| Corpo, lista | `sx-body`, `sx-list` | 34 px (35 na `aula`) | **Piso 30 px** |
| Legenda, fonte, rótulo | `sx-small`, `sx-caption`, `sx-label-sm` | 25 / 22 px | **Piso 22 px** |

- **Degrau mínimo de 1,25×** entre papéis vizinhos que precisam se distinguir. A escala padrão tem dois pares estreitos: `sx-h3` × `sx-lead` (48/42 = 1,14) e `sx-lead` × corpo (42/34 = 1,24). Não os coloque lado a lado como papéis diferentes; diferencie também por peso e cor (`sx-muted`), ou fique com um só.
- O display existe para poucas palavras. O "título gigante" que é uma frase inteira em 164 px é o equivalente do herói superdimensionado da web.

## Aplicar

- **Piso da sala:** corpo ≥ 30 px, legendas ≥ 22 px. Texto que só cabe abaixo disso sai do slide e vai para `<aside class="sx-notes">`; não encolha.
- **Medida:** prosa entre 45 e 75 caracteres; em slide, prefira o limite curto. O engine já limita `sx-lead` a 40ch, `sx-body` a 52ch e itens de `sx-list` a 48ch. Não sobrescreva esses limites sem motivo; linha mais larga pede mais entrelinha.
- **Entrelinha pela face e pela largura**, não por uma razão universal: display 0,9–1,0 (`--sx-display-leading`), título ~1,04, lead ~1,35, corpo 1,4–1,5. Texto corrido com entrelinha < 1,3 é aperto, salvo display e título.
- **Texto claro em fundo escuro** (`keynote`, `sx-bg-inverse`): compense nos três eixos ao mesmo tempo: um pouco mais de entrelinha, um toque de tracking e um degrau de peso quando a face pedir.
- **Tracking:** aperte o display opticamente, não destrutivamente. Piso −0,04em; o display do `keynote` já está em −0,045em, não vá além. Tracking largo (> 0,05em) só em rótulos curtos em caixa alta, nunca no corpo.
- **Caixa alta** só em rótulos de até ~3 palavras. Frase inteira em caixa alta perde a forma das palavras, que é como lemos.
- **Números:** `font-variant-numeric: tabular-nums` em tabelas, eixos, placares e qualquer coluna de valores (`sx-stat` e `sx-roll` já usam). `sx-mono` só para código, dados e medidas.
- **Papéis repetidos idênticos** em todo o deck: título de slide de conteúdo é sempre `sx-title`, nunca 88 px num slide e 96 px no outro. Mova tamanhos avulsos para as classes ou para tokens no `<style>` do deck.
- **Quebras de linha:**
  - `text-wrap: balance` já vale em `sx-display` e `sx-title`, e `text-wrap: pretty` em `sx-lead` e `sx-body`. Ponha `pretty` também em textos que não usam essas classes (`sx-callout`, `sx-card p`, parágrafos estilizados no `<style>`).
  - `pretty` puxa uma palavra para junto da órfã; não enche a última linha. Duas palavras na última linha está ótimo.
  - Coluna estreita demais para os dois ajudarem: edite o texto ou alargue a coluna.
  - Quebra manual (`<br>`) em título só entre frases, e confira no snapshot. Una as duas últimas palavras com `&nbsp;` quando a órfã persistir.
  - Uma quebra desigual pode carregar sentido (uma palavra sozinha para pesar). Que seja deliberada e rara.
- **Ritmo de parágrafo:** espaço entre parágrafos *ou* recuo de primeira linha, nunca os dois.
- **Alinhamento óptico:** maiúsculas centralizadas não são palavra centralizada. Em `sx-pill`, `sx-step-dot` e rótulos dentro de `.sx-node`, julgue no PNG e ajuste no `<style>` se o texto parecer baixo.
- **Famílias:** só as do tema ou da marca. Uma segunda família só entra com um papel que só ela cumpre. Nada de Inter, Roboto, Fraunces, Geist, Plus Jakarta Sans ou Space Grotesk; nada de fonte de sistema (Impact, Arial Black) como voz de display. Display em serifa **itálica** gigante é o herói padrão de IA: use romano.
- **Carregamento:** só os pesos usados. Ao trocar uma face no `<style>`, mantenha um fallback de métrica parecida na pilha (`"Face", system-ui, sans-serif`).
- **Gradiente em texto:** no máximo um número de impacto num deck `keynote` (`sx-gradient-text` com `data-lint-ignore="gradient-text"` no slide). Ênfase vem de peso, tamanho, `sx-accent-text` ou `sx-mark`.
- **`data-fit`** é rede de segurança para texto do usuário, não substituto de editar. Se ele encolheu um título abaixo do tamanho de `sx-title`, reescreva o título.

Não torne o tipo decorativo às custas da compreensão.

## Verificar

Responda cada item com evidência do snapshot ou do HTML (nunca um "sim" seco) e rode o QA de novo.

- [ ] Display, título, corpo e legenda são reconhecíveis no contact sheet sem ler o texto.
- [ ] Nenhum `tiny-text` no relatório e nenhum `font-size` < 22 px no HTML (o QA só acusa abaixo de 18).
- [ ] O título mais longo cabe em até 2 linhas de `sx-title` sem `data-fit` encolhendo.
- [ ] Nenhuma palavra órfã em leads e parágrafos; títulos balanceados ou com quebra deliberada.
- [ ] O mesmo papel tem o mesmo tamanho em todos os slides.
- [ ] Só fontes do tema/marca carregadas; nenhum `<link>` sobrando.
- [ ] A tipografia pertence ao deck e ao seu mundo, não a um template.
- [ ] `node SLIDEX/scripts/snapshot.mjs <deck>` sem erros; avisos e sinais `[IA]` corrigidos ou declarados com `data-lint-ignore` + comentário. Quebra desigual intencional (`straggler`, `unbalanced-heading`) é declarada, não ignorada.

Quando a hierarquia se sustentar, passe para `polish.md`.

## Ideias para o engine

- Piso de 22 px no `snapshot.mjs` (hoje `tiny-text` só dispara abaixo de 18 px).
- Regra equivalente a `design-system-font`/`design-system-font-size` do Impeccable: `font-family` fora de `--sx-font-*` e `font-size` fora da escala `--sx-size-*`.
- `flat-type-hierarchy` também entre papéis vizinhos (`sx-h3` × `sx-lead`, lead × corpo), não só título × corpo.
- Aplicar `text-wrap: pretty` por padrão em `sx-callout`, `sx-card p`, `sx-steps p` e `sx-timeline p`.
- `text-box: trim-both cap alphabetic` nos rótulos de `sx-pill` e `sx-step-dot` para centralização óptica.
