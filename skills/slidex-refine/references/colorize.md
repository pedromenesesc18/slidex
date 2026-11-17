> Adaptado para slides a partir de **Impeccable** (`reference/colorize.md`, `reference/new-work.md`), © Paul Bakaus, Apache-2.0 — https://github.com/pbakaus/impeccable. Modificado: traduzido para o português e reescrito para apresentações Slidex.

# Colorize — cor com função num deck existente

Introduza cor como **hierarquia, significado e atmosfera**. Preserve as cores confirmadas da marca e as convenções semânticas (correto/erro). Não substitua o mundo visual do deck sob o pretexto de "colorir": identidade nova passa por `slidex-design/references/direction.md`.

> **Contexto necessário:** o deck tem marca (cores oficiais, manual)? Se não der para inferir dos materiais, pergunte uma vez antes de escolher.

## Quando usar

- O deck é todo cinza/neutro e nada sinaliza o que importa.
- A cor está espalhada em pequenos acentos que não dizem nada.
- Gráficos com cinco cores sem papel; o vencedor não se destaca.
- Avisos de `contrast` no QA, texto cinza sobre fundo colorido.
- A paleta denuncia o "visual de IA": gradiente roxo/violeta, ciano sobre escuro, fundo creme/bege, neon com brilho.

## Modo do deck

| Deck | Modo | Papel da cor |
|---|---|---|
| `pitch`, `keynote` | Persuadir / Experiência | A cor pode carregar a voz e **possuir regiões inteiras** (aberturas de seção, slide de número, encerramento) |
| `aula` | Ler | A cor codifica foco, estado, sinalização (o termo-chave, o passo atual, o erro comum) e orientação entre seções. A raridade dá força ao acento |

## Avaliar antes de escolher

Leia o tema (`themes/<tema>.css`), os overrides no `<style>` do deck, as cores fixas no HTML (`style="color:#…"`, `fill="#…"` em SVG) e o contact sheet. Identifique, com evidência:

- quais cores são **compromisso de marca** e quais são acaso;
- os papéis atuais de fundo, superfície, texto, acento e semântica (tabela abaixo);
- onde o cinza esconde hierarquia ou estado (barra vencedora igual às outras, passo atual igual aos demais);
- falhas de contraste e informação passada **só** por cor;
- se o deck alterna claro/escuro (`sx-bg-inverse`) e se os dois lados foram compostos;
- se o pedido é "mais cor" ou, na verdade, uma identidade nova.

## Escolher a estratégia

Nomeie antes de editar: a **temperatura emocional**, a relação dominante, a faixa de contraste e a **dosagem**. Escolha uma:

| Estratégia | Como fica no deck | Tokens que mudam |
|---|---|---|
| **Contida** | Neutros (levemente tingidos pelo mundo, ou cinza puro se servir) + um acento raro | `--sx-accent` só no que importa; `--sx-highlight` discreto |
| **Comprometida** | Uma cor saturada cobre 30–60% da experiência: aberturas, números, encerramento em `sx-bg-accent` | `--sx-accent-bg`, `--sx-on-accent`, ritmo de slides acentuados |
| **Paleta cheia** | 3–4 papéis nomeados (ex.: acento, secundário, sucesso, uma cor de dado) | `--sx-accent`, `--sx-accent-2`, `--sx-accent-3` com papéis fixos |
| **Encharcada** | O slide **é** a cor (fundo saturado em boa parte do deck) | `--sx-bg`, `--sx-surface*`, textos derivados do matiz |

Pitch e keynote têm licença para as estratégias mais ousadas; aula quase sempre fica entre contida e comprometida. A cor se compromete na **escala do deck**: campos que possuem regiões inteiras, não pontinhos espalhados num fundo neutro.

Construa papéis, não um saco de amostras:

| Papel | Token |
|---|---|
| Fundo e superfícies | `--sx-bg`, `--sx-surface`, `--sx-surface-2`, `--sx-stage-bg` |
| Texto em três níveis | `--sx-text`, `--sx-text-muted`, `--sx-text-subtle` |
| Foco / o que importa | `--sx-accent` (preenchimento), `--sx-accent-ink` (texto pequeno) |
| Região de cor | `--sx-accent-bg` + `--sx-on-accent` |
| Bordas e divisores | `--sx-border` |
| Aviso, sucesso | `--sx-accent-2` (`is-warn`), `--sx-accent-3` |
| Marca-texto | `--sx-highlight` (`sx-mark`) |
| Slide invertido | `--sx-inverse-bg`, `--sx-inverse-text`, `--sx-inverse-accent` |

Escolha o matiz pelo **significado do assunto e pela direção visual**, nunca pela associação padrão da categoria (azul = confiança/fintech, verde = sustentabilidade). Para paleta nova, prefira OKLCH: dá para variar luminosidade e croma de forma previsível (`oklch(62% 0.17 35)`).

## Aplicar na escala do deck

- **A cor mais forte possui uma região ou um papel**: aberturas de seção em `sx-bg-accent`, o número de impacto, o vencedor (`is-winner`, `.sx-node.is-accent`). Não gaste o acento em decoração.
- **Barras e séries:** a barra que importa em acento; as outras `is-muted`. Uma série em destaque, demais atenuadas.
- **Neutros tingidos** só quando o matiz da marca cria coesão de verdade. Cinza neutro é válido quando serve ao mundo.
- **Nunca cinza sobre cor.** Em superfície colorida (`sx-bg-accent`, callout tingido), o texto secundário deriva do matiz da superfície ou do texto principal (`color-mix(in oklab, var(--sx-on-accent) 78%, var(--sx-accent-bg))`), nunca de um cinza genérico. Transparência amarra o contraste ao que estiver atrás: prefira cores explícitas a camadas translúcidas.
- **Semântica consistente** no deck inteiro: se `--sx-accent-2` é "cuidado", ele não vira cor de dado no slide seguinte. Respeite convenções do domínio (vermelho/verde em finanças, cores de elementos em química).
- **Cor nunca é o único código.** Em dados e diagramas, combine com rótulo, posição, forma ou padrão. O público com daltonismo e o PDF em preto e branco precisam ler.
- **Claro e escuro compostos separadamente.** `sx-bg-inverse` usa seus próprios tokens; ajuste-os, não inverta mecanicamente. Superfícies no escuro precisam de elevação desenhada (`--sx-surface` levemente mais clara que `--sx-bg`).
- **Claro ou escuro pela cena, não pela categoria:** sala clara com projetor fraco pede fundo claro; palco escuro com telão pede escuro; compartilhamento de tela em chamada tolera ambos.
- **Diagramas SVG:** cores sempre por variável (`var(--sx-accent)`, `var(--sx-text)`), exceto coisas com cor própria (sol, sangue).
- **Marca:** sobrescreva tokens no `<style>` do deck, depois dos CSS do tema (veja `themes.md`). Um acento principal; as outras cores da marca vão só para gráficos.
- **Rampas OKLCH:** varie a luminosidade e **reduza o croma perto do branco e do preto**; croma alto em luminosidade extrema dá cores sujas ou fluorescentes.

### Tells de paleta (evite, salvo pedido explícito)

- Gradiente roxo/violeta ou ciano; neon chapado sobre escuro com um segundo matiz neon junto.
- Fundo creme/bege como "bom gosto" automático.
- Halo colorido sem deslocamento (`box-shadow`/`text-shadow` de cor) e brilho radial de fundo (`sx-bg-glow`, `sx-bg-aurora`) sem motivo declarado.
- Texto em gradiente (exceção: um número de impacto num deck `keynote`).

## Contraste e percepção

Verifique os pares calculados, não a olho:

| Conteúdo | Mínimo (WCAG AA) |
|---|---|
| Corpo, legendas | 4,5:1 |
| Texto grande (título, display, `sx-stat`) | 3:1 |
| Ícones, setas, nós de diagrama, barras | 3:1 contra o fundo |

Cheque também: texto sobre foto (`sx-full-bleed` já aplica overlay; confira mesmo assim), texto dentro de callouts tingidos, rótulos `sx-label-sm` sobre `sx-node`, `--sx-accent-ink` em texto pequeno, `--sx-on-accent` sobre `--sx-accent-bg`. Projetores lavam o contraste: trate 4,5:1 como piso, não meta.

## Verificar

- [ ] Toda cor tem papel estável ou propósito atmosférico do mundo do deck.
- [ ] Em cada slide, o olho cai no que importa (o acento está lá e só lá).
- [ ] A paleta funciona em slides densos, de respiro, de dado e de seção.
- [ ] Claro e invertido foram compostos, não invertidos mecanicamente.
- [ ] Nenhum `contrast` nem `gray-on-color` no `report.json`; nenhum `[IA]` de paleta (`ai-color-palette`, `cream-palette`, `dark-glow`, `radial-halo`, `gradient-text`) sem exceção declarada; cor nunca é o único código.
- [ ] O resultado é reconhecível como **este** deck, não um tratamento "colorido" genérico.
- [ ] `node SLIDEX/scripts/snapshot.mjs <deck>` sem erros; avisos e sinais `[IA]` corrigidos ou declarados com `data-lint-ignore` + comentário.

Quando a paleta conquistar seu lugar, passe para `polish.md`.

## Ideias para o engine

- Checagem de contraste dos **tokens** (não só do texto renderizado): `--sx-on-accent` × `--sx-accent-bg`, `--sx-accent-ink` × `--sx-bg`, `--sx-inverse-text` × `--sx-inverse-bg`, e 3:1 para `--sx-accent` contra `--sx-bg` (barras, setas).
- Simulação de daltonismo (deuteranopia/protanopia) e escala de cinza no contact sheet, para provar que cor não é o único código.
- Lint de cores fixas (`#…`, `rgb()`) em SVG e em `style=""` fora das exceções (coisas com cor própria), equivalente ao `design-system-color` do Impeccable.
