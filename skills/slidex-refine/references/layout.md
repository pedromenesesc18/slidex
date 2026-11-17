> Adaptado para slides a partir de **Impeccable** (`reference/layout.md`), © Paul Bakaus, Apache-2.0 — https://github.com/pbakaus/impeccable. Modificado: traduzido para o português e reescrito para apresentações Slidex.

# Layout — estrutura, agrupamento e ritmo de um deck existente

Layout transforma prioridade em ordem de leitura, agrupamento, ritmo e uso do espaço. Diagnostique o problema estrutural **antes** de mover caixas. Este playbook muda a estrutura dentro do mundo visual do deck; trocar a identidade é redesenho (`slidex-design/references/direction.md`).

## Quando usar

- O olho não sabe para onde ir: dois ou três elementos disputam o papel de dominante.
- Tudo tem o mesmo espaço entre si; nada parece agrupado.
- Slides seguidos com o mesmo layout (título + cards, título + lista), deck monótono.
- Elementos encostados nas bordas, cantos preenchidos "para não sobrar espaço".
- Grades de cards iguais que não são, de fato, equivalentes.
- QA com `overflow` ou `clipped`.

## Modo do deck

| Deck | Modo | Estrutura |
|---|---|---|
| `pitch`, `keynote` | Persuadir / Experiência | A composição pode ser assimétrica, sangrar, romper a grade quando o mundo do deck sustenta |
| `aula` | Ler | Estrutura previsível, densidade estável e ordem linear são recursos de aprendizagem. Mesmo tipo de conteúdo, mesmo layout |

## Avaliar: duas passadas isoladas

Responda cada pergunta com evidência do PNG, do contact sheet ou do HTML. Faça a passada de design antes de abrir o relatório do QA.

### 1. Passada de layout

- **Ordem de leitura (teste do olhar semicerrado):** borre o slide (miniatura do contact sheet). Ainda dá para apontar o elemento primário, o secundário e os grupos principais, nessa ordem?
- **Agrupamento:** itens relacionados estão próximos e grupos distintos separados? Ou contêineres (`sx-card`, bordas, fundos) estão compensando uma proximidade fraca?
- **Ritmo:** há contraste deliberado entre intervalos apertados e generosos, ou o mesmo espaçamento se repete até tudo pesar igual? Há mais espaço **acima** de um título do que entre ele e o conteúdo dele?
- **Estrutura:** a topologia combina com o conteúdo? Os cards de `sx-grid-3` são realmente equivalentes ou só o padrão do framework? Um processo está em `sx-steps`, uma comparação em `sx-compare`, uma evolução em `sx-timeline`?
- **Densidade:** a quantidade de informação por slide combina com o tipo de deck (≤ 40 palavras em pitch/produto, ≤ 70 em aula) e com o tempo que o slide fica na tela?
- **Ritmo entre slides:** no contact sheet, há sequências de 3+ slides com o mesmo layout? Aberturas de seção se distinguem do conteúdo? Há slides de respiro?
- **Extremos:** com **todos os passos revelados** (o estado do PDF), o slide ainda respira ou estoura? O título mais longo empurra o visual para fora? Uma imagem de proporção diferente quebra a composição?
- **Ordem:** a ordem do DOM, a ordem dos `data-step` e a ordem visual concordam?

### 2. Passada mecânica

- `node SLIDEX/scripts/snapshot.mjs <deck>`: `overflow`, `clipped`, `empty`, `dense`, `text-occlusion`, `cramped-padding`, `line-length`, `card-grid`, `nested-cards`, `icon-tile-stack`, `numbered-section-labels`, `wayfinding`.
- No HTML/`<style>`: `margin`/`padding`/`gap` avulsos em px fora de um padrão, `position:absolute` sem `data-bleed` perto das bordas, contêineres aninhados (`sx-card` dentro de `sx-card`), `style="height:…"` fixos que cortam conteúdo.

Sintetize as duas antes de editar. QA limpo não prova hierarquia nem ritmo.

## Planejar: a tese espacial

Para cada slide (ou padrão de slide) que vai mudar, nomeie:

- o caminho principal de leitura (o que o público vê primeiro, segundo, terceiro);
- o que pertence junto e o que precisa se separar;
- qual elemento lidera e quais apoiam (um dominante por slide);
- a densidade e o ritmo de espaçamento pretendidos;
- como o slide muda ao longo dos passos (`data-step`) e como fica no estado final.

Escolha o modelo estrutural mais simples que expresse essas relações.

### Medidas do canvas

| Medida | Valor | Uso |
|---|---|---|
| Canvas | 1920×1080 | Fixo; o engine escala para a tela |
| Margens | 128 px lateral (`--sx-pad-x`), 104 px vertical (`--sx-pad-y`) | Nada de texto fora delas; só mídia que sangra de propósito (`data-bleed`, `sx-split-visual`, `sx-full-bleed`) |
| Largura útil | 1664 px | Base para calcular colunas e diagramas |
| `gap` padrão do slide | 40 px (`--sx-gap`) | Entre blocos de um mesmo grupo |

Escala de espaçamento com base 4 (passos úteis do meio que uma escala só de 8 perde): **8 · 12 · 16 · 24 · 32 · 40 · 56 · 72 · 96 · 128**. Apertado dentro do grupo (8–24), generoso entre grupos (56–128).

## Aplicar

- **Agrupe pelo significado.** Use proximidade antes de acrescentar contêiner ou decoração. Um título e sua legenda ficam juntos (`sx-head`, `sx-stack`); grupos diferentes se afastam (`sx-stack-lg` ou um `gap` maior no `<style>`).
- **Ritmo por contraste** entre intervalos apertados e generosos. Mais espaço acima de um título do que abaixo dele.
- **Um dominante por slide.** Se dois querem dominar, um vira apoio (menor, `sx-muted`) ou vai para outro slide.
- **Uma borda de alinhamento.** Alinhe tudo à mesma borda esquerda ou centralize tudo (`sx-center`); nunca misture no mesmo slide. Texto centralizado só para frases curtas de impacto.
- **Não encha os cantos.** Espaço vazio é intencional. Rodapés com logo + data + número em todo slide saem (o engine já mostra progresso; wayfinding de seção é o `sx-chapter`, gerado por `data-chapter`).
- **Estrutura combina com o conteúdo:**

  | O conteúdo é… | Estrutura |
  |---|---|
  | Uma ideia de impacto | `sx-center` + `sx-display` ou `sx-stat` |
  | Texto + imagem | `sx-split` (imagem sangrando) ou `sx-cols sx-cols-60` |
  | Processo | `sx-steps` ou fluxograma SVG |
  | Comparação | `sx-compare` com `is-winner` |
  | Evolução | `sx-timeline` |
  | Itens de fato equivalentes | `sx-grid-2/3/4`, sem ícone em quadradinho em cada card |
  | Foto que é o assunto | `sx-full-bleed` + `sx-overlay` |

- **Cards só quando são objetos.** Card não é contêiner padrão; card dentro de card é sempre errado. Um elemento não leva borda + sombra + fundo ao mesmo tempo; numa fileira de cards, escolha borda definida **ou** elevação suave, não as duas em todos.
- **Variação não é objetivo.** Repetição ajuda o reconhecimento (todas as verificações da aula com o mesmo layout). Quebre o padrão só quando o conteúdo ou a prioridade mudar. Mas nunca 3 slides seguidos com o mesmo layout por inércia.
- **Ritmo do deck:** conteúdo → respiro (número, frase, imagem) → conteúdo. Aberturas de seção com `sx-bg-accent` ou `sx-bg-inverse` e `data-chapter`.
- **Builds mudam a estrutura no tempo.** Em vez de um slide denso, revele por `data-step`; mas projete o estado final (todos os passos) para caber e respirar, porque é o que o PDF mostra.
- **`gap` para ritmo entre irmãos** quando expressa a relação melhor que margens nos filhos.
- **Diagramas:** calcule a grade (N nós de largura w em L: gap = (L − N·w)/(N−1)); não chute posições.
- **Profundidade só quando esclarece** estado ou hierarquia (o card vencedor, a camada da frente).
- **Correções ópticas depois de olhar o PNG:** um círculo parece menor que um quadrado de mesma altura; um título em display com tracking negativo parece recuado em relação ao corpo.

## Verificar

Responda com evidência do snapshot e rode o QA de novo.

- [ ] Teste do olhar semicerrado: primário, secundário e grupos aparecem em ordem na miniatura de cada slide alterado.
- [ ] Itens relacionados se agrupam naturalmente; grupos distintos não se misturam.
- [ ] Intervalos apertados e generosos formam ritmo, não monotonia.
- [ ] A densidade combina com o tipo de deck; o excedente foi para `sx-notes`.
- [ ] No contact sheet, nenhuma sequência de 3 slides com o mesmo layout por inércia; aberturas de seção se destacam.
- [ ] Estado final (todos os passos) cabe e respira; nada encosta nas margens sem `data-bleed`.
- [ ] Ordem do DOM, dos passos e visual concordam.
- [ ] `node SLIDEX/scripts/snapshot.mjs <deck>` sem erros; avisos e sinais `[IA]` corrigidos ou declarados com `data-lint-ignore` + comentário.

Quando a estrutura se sustentar, passe para `polish.md`.

## Ideias para o engine

- Tokens de espaçamento (`--sx-space-1` … `--sx-space-10`) seguindo a escala 8–128, para o `<style>` do deck não inventar valores.
- Lint no `snapshot.mjs`: texto a menos de 24 px da borda do canvas sem `data-bleed`; três slides consecutivos com a mesma "assinatura" estrutural; fileira de cards com filete + sombra larga em todos (`gpt-thin-border-wide-shadow` do Impeccable); `monotonous-spacing` (o mesmo `gap`/margem em todos os níveis do slide); `heading-rhythm` (título mais perto do bloco de cima que do próprio conteúdo).
- Modo de QA que renderiza cada passo de um slide com builds (não só o estado final), para checar a composição intermediária.
