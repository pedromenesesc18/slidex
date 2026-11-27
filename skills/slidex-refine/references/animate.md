> Adaptado para slides a partir das **skills de Emil Kowalski** (`animate`, `choreograph`, `apple-design`, `animation-performance`), © Emil Kowalski, MIT — https://github.com/emilkowalski/skills, e de **Impeccable** (`reference/animate.md`), © Paul Bakaus, Apache-2.0 — https://github.com/pbakaus/impeccable. Modificado: traduzido para o português e reescrito para apresentações Slidex.

# Animate — adicionar ou ajustar motion num deck existente

Este playbook transforma um pedido de motion ("deixa mais vivo", "anima esse diagrama", "a abertura está sem graça") numa implementação com atributos do engine Slidex que passaria na revisão de `motion-review.md` de primeira. As decisões seguem uma ordem fixa: **se** anima, **para quê**, **quem** se move, **com qual ferramenta**, **quais propriedades**, **qual curva e duração**, **como se relaciona com os vizinhos**, **como reage a interrupção** e **como fica com movimento reduzido**.

Vocabulário: `slidex-design/references/motion-vocabulary.md`. Catálogo de atributos: `slidex-design/references/motion.md` e `cinematic.md`.

## Postura

Você é o designer de motion do deck e decide; não apresenta cardápio de opções. Tome a decisão, diga o motivo em uma linha, escreva o HTML.

Dois modos de falha, e o primeiro é pior:

1. **Animar o que não deveria animar.** O portão abaixo existe para, às vezes, produzir zero atributos. Isso é sucesso.
2. **Animar a coisa certa com os ingredientes errados:** curva que começa devagar, objeto grande nascendo de escala pequena, escalonamento de metrônomo, entrada lenta num slide que o apresentador já está explicando.

## Regras duras

1. **Siga a sequência na ordem.** Os passos 1 e 2 decidem tudo. Não escolha curva antes de saber se o elemento anima.
2. **Nenhum valor aproximado.** Toda curva e duração vem do engine (tabelas abaixo) ou das tabelas das fontes reproduzidas aqui. Nunca invente `cubic-bezier(0.4, 0, 0.2, 1)` "porque parece familiar".
3. **Estenda o que o deck já usa.** Se o deck já tem `data-gap="60"` nos grupos de conteúdo, o grupo novo usa 60. Um segundo sistema de tempos dentro do mesmo deck é defeito.
4. **Movimento reduzido e estado final do PDF saem junto com a animação**, não como tarefa posterior.
5. **A ferramenta mais barata que resolve.** `data-anim` antes de CSS própria; CSS própria antes de script; script antes de cena 3D.

## Modo do deck

| Deck | Modo (Impeccable) | Motion |
|---|---|---|
| `pitch`, `keynote` | Persuadir / Experiência | O motion pode carregar a voz. Prefira **uma** sequência focal ensaiada por seção a revelações repetidas em todo slide |
| `aula` | Ler | Motion serve a ordem, o estado e a continuidade. Rotina rápida; ninguém espera a coreografia acabar para ler |

## A sequência de decisão

### 1. Deve animar?

A tabela de frequência das fontes, traduzida para uma apresentação. Num app, a frequência é "quantas vezes por dia o usuário vê". Num deck, é **quantas vezes o mesmo padrão aparece na mesma apresentação** e **quanto a plateia precisa ler enquanto ele roda**.

| Fonte (frequência) | Decisão da fonte | No deck | Decisão |
|---|---|---|---|
| 100+ vezes/dia, atalhos de teclado | Nunca animar | A interface do apresentador: barra de progresso, contador, painel de notas, visão geral (O), ajuda | Não adicione motion. O clique avança **no mesmo quadro** |
| Dezenas de vezes/dia (hover, navegação em lista) | Quase imperceptível ou nada | O que se repete em todo slide: títulos de conteúdo, marca de capítulo (`data-chapter`), legendas, rodapés; o mesmo efeito em 10 slides seguidos | `fade` curto (400–500 ms) ou nada |
| Ocasional (modais, gavetas, toasts) | Animação padrão | Entrada de um slide de conteúdo, um passo de build, uma mudança de estado de diagrama | Animação padrão (tabelas abaixo) |
| Raro / primeira vez (onboarding, sucesso, celebração) | Aqui vive o orçamento de deleite | Capa, abertura de seção, revelação de número, momento "uau", encerramento | Orçamento de deleite: duração e escalonamento mais generosos, efeito autoral |

**Sobre o teclado.** As fontes proíbem animar ações disparadas por teclado porque quem aperta espera a animação. Num deck, quem aperta é o apresentador e quem assiste é a plateia: o motion é o meio, não o atraso. O espírito da regra continua valendo de outra forma: **o clique nunca espera**. Nenhum `data-delay` no primeiro elemento de um passo, nenhuma pausa antes da transição, e apertar → duas vezes rápido sempre funciona (o engine finaliza a transição em curso).

Se o pedido falha no portão, diga isso com clareza e ofereça a alternativa sem motion: estado final estático, hierarquia mais forte, um passo a menos.

### 2. Qual o propósito?

Nomeie em uma destas palavras antes de continuar:

| Propósito | Pergunta que responde | Ferramenta típica no Slidex |
|---|---|---|
| **Ordem** (explicação) | O que vem primeiro? | `data-step`, `stagger`, `draw` |
| **Causa** (explicação) | O que gera o quê? | `draw` de setas atrasado em relação aos nós, `data-state` |
| **Foco** (direcionar atenção) | Para onde olhar agora? | `data-state` que apaga o resto, `sx-box` + `lock`, `zoom` |
| **Continuidade** (consistência espacial) | Isto é o mesmo objeto de antes? | `data-morph`, `portal`, `data-track` numa "câmera" |
| **Estado** | O que mudou? | `data-state` + `.sx-reacts`, `data-track="class"` |
| **Evitar um salto brusco** | Algo apareceria do nada? | `fade` de transição, crossfade em `sx-swap` |
| **Deleite / voz** | Só nos momentos raros | `blur`, `words`, `roll`, `cube`, cena 3D |

Não consegue nomear? Não anime. "Fica bonito" num padrão que se repete pelo deck é motivo para parar.

Cheque também a **função**: dado que a plateia está lendo (tabela, eixo de gráfico, fórmula longa) não se move por estilo. O efeito de seguir o mouse cabe na capa de um lançamento, não no gráfico que o CFO vai ler.

**Tese de motion (Impeccable).** Antes de mexer em mais de um slide, escreva quatro linhas no plano:

- **Momento focal:** a uma sequência que merece autoria nesta seção, se houver. Precisa vir do conteúdo deste deck; "fade-and-rise genérico" ou "parallax" não é tese.
- **Continuidade:** quais mudanças de slide ou de estado precisam ser explicadas (morph, portal, câmera).
- **Ordem:** quais slides têm builds e por quê.
- **Orçamento:** quais efeitos são caros (3D, vídeo, blur em tela cheia) e onde ficam; nunca 2–3 slides pesados seguidos.

### 3. Elenco: papéis antes do tempo

Liste tudo o que se move no clique e dê um papel a cada elemento. Faça isso antes de qualquer `data-delay`.

| Papel | O que é | Tratamento | No Slidex |
|---|---|---|---|
| **Protagonista** | A coisa que a plateia precisa notar: título de capa, o número, o diagrama, o objeto novo | Move primeiro, percorre mais, fica mais tempo | `rise`, `blur`, `words`, `draw`, `roll`, `count`, `tilt`, `reveal` |
| **Apoio** | Segue o protagonista: subtítulo, legenda, os demais itens | Depois, movimento menor e mais curto | `fade` ou `rise` com `data-duration` 500–600 |
| **Decoração** | Pílulas, divisores, selos, fundos | Só `fade`, sem deslocamento, ou nada | `fade` com `data-duration="400"` |
| **Estático** | Todo o resto, inclusive contêineres cujo conteúdo anima | Não anima | sem `data-anim` |

Se mais de um elemento quer ser protagonista, o problema é de hierarquia e motion não resolve. Diga isso e corrija o layout (`layout.md`). A maioria dos grupos encolhe neste passo: um card com título, ícone e texto vira **um** movimento (o card entra e o conteúdo já está dentro).

### 4. Ferramenta: a mais barata que resolve

Desça a tabela e pare na primeira que serve.

| Necessidade | Ferramenta |
|---|---|
| Elemento aparece quando o slide entra | `data-anim` (+ `data-delay`, `data-duration`) |
| Grupo que entra em onda | `data-anim="stagger"` no pai (+ `data-stagger`, `data-gap`, `data-decay`) |
| Elemento aparece no clique | `data-step` (com número quando há sincronia) |
| Algo que já está no slide muda (destacar, explodir, girar, aproximar) | `data-step` + `data-state` + CSS no `<style>` do deck (`.sx-reacts` ou transição própria) |
| Um valor muda a cada clique (zoom, tempo do vídeo, classe) | `data-track` + `data-values` |
| O mesmo objeto atravessa dois slides | `data-morph` |
| Entrar "dentro" de um detalhe | `data-portal` + `data-transition="portal"` no slide seguinte |
| Curva ou trajetória que o engine não oferece numa entrada | Web Animations API num ouvinte de `slidex:step` (receita 12), com moderação |
| Objeto 3D, física, câmera | `data-scene` + `Slidex.scene()` |

O engine já usa WAAPI (`element.animate()`): roda no compositor quando a propriedade é `transform` ou `opacity`, então continua liso mesmo enquanto o slide seguinte decodifica vídeo ou monta KaTeX. Animação por `requestAnimationFrame` (contador, cenas 3D, parallax) roda na thread principal e é a primeira a engasgar.

### 5. Propriedades

- **`transform` e `opacity` por padrão.** Pulam layout e pintura. `width`, `height`, `top`, `left`, `margin`, `padding` disparam tudo de novo a cada quadro e, num canvas de 1920×1080 escalado para um projetor 4K, cada quadro custa caro.
- **`clip-path` é a quarta propriedade aceita** (`reveal`, `wipe`, `portal`, antes/depois). `filter` é aceito com teto: blur animado **abaixo de 20 px**, e só em áreas limitadas (veja `motion-review.md`, desempenho).
- **Nada nasce do nada.** As fontes pedem escala inicial de 0,9 a 0,97 com opacidade 0. No Slidex: `zoom` parte de `scale(0.9)` e serve para qualquer tamanho; `pop` parte de `scale(0.6)` e é só para objetos pequenos (≤ ~200 px: selos, o "vs", nós de diagrama, respostas). Num objeto grande, 0,6 vira um salto de centenas de pixels: use `zoom`.
- **`transform-origin` na âncora.** Balão que sai de um pino, legenda que sai de uma barra, menu de opções que sai de um botão desenhado: ponha `style="transform-origin: …"` no elemento. `zoom` e `pop` respeitam a origem do CSS. Destaques centralizados (o "modal" do slide) ficam com a origem no centro.
- **Percentuais em `translate()`** são relativos ao próprio elemento: `translateY(100%)` move a altura do elemento, qualquer que seja. Prefira a pixels fixos em CSS própria (painel que entra pela borda).
- **Nunca conduza o `transform` de muitos filhos por uma variável CSS no pai a cada quadro** (dentro de `onFrame` ou de um laço de ponteiro): cada mudança recalcula o estilo de todos os descendentes. Uma mudança por passo (`data-track="--zoom"`) é aceitável; sessenta por segundo não.

### 6. Curva e duração

#### Curvas

Ordem de decisão das fontes, com o que o Slidex já usa:

| Situação | Fonte | Slidex (valor exato) | Onde está |
|---|---|---|---|
| Entrar ou sair | `ease-out`. Emil: `cubic-bezier(0.23, 1, 0.32, 1)`; Impeccable: `cubic-bezier(0.16, 1, 0.3, 1)` | `EASE.out` = `cubic-bezier(0.16, 1, 0.3, 1)` | Todas as entradas `data-anim` exceto `draw`, `roll` e `count`; células de `tiles`; o `rise` de 24 px do `count` |
| Mover/transformar algo que já está na tela | `ease-in-out`. Emil: `cubic-bezier(0.77, 0, 0.175, 1)` | `EASE.inOut` = `cubic-bezier(0.65, 0, 0.35, 1)` | Transições de slide, morph, `draw`, `.sx-reacts` (transform e clip-path, 1,1 s), `sx-mark` |
| Mergulho (aceleração longa, chegada suave) | — | `cubic-bezier(0.7, 0, 0.2, 1)` | Transição `portal` (×1,4 da duração) |
| Mudança de cor, opacidade de estado | `ease` | `ease` | `.sx-reacts` opacity e filter, 0,8 s |
| Movimento constante | `linear` | `linear` | `sx-marquee` (28 s), `sx-flow` (1,2 s) |
| Gaveta estilo iOS | `cubic-bezier(0.32, 0.72, 0, 1)` | não há no engine | Use em CSS própria (receita 4) |
| Odômetro | — | `cubic-bezier(0.22, 1, 0.36, 1)` | `roll` (+140 ms por dígito à direita) |
| Contador | — | `1 − (1 − t)^4` em JS | `count` |
| Vídeo voltando | — | `easeInOutCubic`, duração `clamp(400, Δs × 700, 1600)` ms | `data-track="currentTime"` |
| Padrão | `ease-out` | `EASE.out` | |

Proibido:

- **`ease-in` em qualquer entrada ou resposta.** Começa devagar e atrasa exatamente o momento que a plateia está olhando. `ease-out` em 200 ms *parece* mais rápido que `ease-in` em 200 ms.
- **Bounce, elastic, overshoot** (curvas com y > 1, como `cubic-bezier(0.34, 1.56, 0.64, 1)`). Decisão do Slidex: tudo desacelera. Overshoot só existe quando há momento físico real, o que entradas de slide não têm (veja cenas 3D manipuláveis, seção 3D).
- **Curvas embutidas fracas** (`ease`, `ease-out` do CSS) numa animação deliberada em CSS própria: use os valores da tabela.

O engine ainda **não aceita curva por elemento** nas entradas (veja "Ideias para o engine"). Para curvas diferentes hoje: CSS própria em mudanças de `data-state` (qualquer `transition`), ou WAAPI via evento (receita 12).

#### Durações

Tabelas das fontes, para referência:

| Emil (UI) | Duração | Impeccable | Duração |
|---|---|---|---|
| Feedback de botão | 100–160 ms | Feedback imediato | 100–150 ms |
| Tooltips, popovers pequenos | 125–200 ms | Mudança de estado de rotina | 150–300 ms |
| Dropdowns, selects | 150–250 ms | Layout, overlay, transição de view | 300–500 ms |
| Modais, gavetas | 200–500 ms | Entrada focal deliberadamente autoral | 500–800 ms |
| Marketing / explicativo | Pode ser mais longo | | |

Regras delas que valem aqui: UI fica abaixo de 300 ms; **saída mais rápida que entrada**; feedback longo parece latência; num momento de primeira vez (hero, site pessoal), 100–150 ms entre itens com entradas de 0,5–0,6 s lê como onda.

Um slide é explicativo e é visto à distância, então vive na faixa de cima. Tradução para o Slidex:

| Momento | Faixa | Como fazer no Slidex |
|---|---|---|
| Resposta ao clique | Começa no quadro do clique; algo visivelmente em movimento até 150 ms | Passos começam em 0 ms (o engine não atrasa). **Nunca** `data-delay` no primeiro elemento de um passo |
| Decoração | 300–400 ms, só opacidade | `data-anim="fade" data-duration="400"` |
| Apoio | 400–600 ms | `data-anim="fade"` ou `rise` com `data-duration="500"` a `"600"` |
| Protagonista de slide de conteúdo | 500–800 ms | `rise` (800 ms padrão) ou `data-duration="600"`–`"700"` |
| Protagonista de abertura, número, encerramento | 800–1800 ms (marketing "pode ser mais longo") | Padrões do engine: `blur` 1000, `reveal`/`wipe` 900, `tilt` 1100, `grow` 1100, `roll` 1500, `count` 1800, `tiles` 1400, `lock` 650, `pop` 700 |
| Diagrama que se desenha (explicação) | 1200–1600 ms | `draw` 1600 padrão; até 220 ms entre traços |
| Destaque/apagar parte de um diagrama (`data-state`) | 300–500 ms | CSS própria: `transition: opacity 400ms ease` |
| Movimento espacial de estado (vista explodida, câmera) | 900–1100 ms | `.sx-reacts` (transform 1,1 s `EASE.inOut`) |
| Transição entre slides | Impeccable: 300–500 ms para transição de view | Padrão do engine 900 ms (fade = ×0,8 = 720 ms; cube ×1,2 = 1080; portal ×1,4 = 1260; morph 1000 por par, `data-morph-duration`). Em decks longos e rápidos (aula com 40+ slides), `data-transition-duration="600"` no `<main class="sx-deck">` |

**Orçamento por slide.** Calcule quando o slide "assenta":

```
assenta ≈ 0,45 × duração da transição + maior (data-delay + duração) entre as entradas
```

As entradas começam a 45% da transição (fade padrão: 0,45 × 720 = 324 ms). Numa ponte (`data-morph`) o resto do slide novo entra perto do pouso: fim do último voo − 40% da duração (morph de 1000 ms: 600 ms), escalonado. Metas:

| Slide | Assentado em |
|---|---|
| Conteúdo de rotina | ≤ 1,2–1,5 s depois do clique |
| Abertura, número, encerramento | ≤ 2,5 s |
| Diagrama desenhando | pode passar, desde que o apresentador fale *sobre* o desenho |
| Passo de build | ≤ 600–800 ms (o apresentador já está falando do item) |

Exemplo real (`examples/energia-solar`, slide 2): morph de 1000 ms → título em 600 ms, quatro cards em `stagger` a partir de 800 ms, último card começa em ~1074 ms e termina em **~1874 ms**. Acima da meta de rotina; para encurtar, `data-gap="60"` e `data-duration="600"` nos cards → assenta em ~1,4 s.

#### Escalonamento (stagger)

O `stagger` do Slidex encolhe os intervalos: o item *i* começa em `data-delay + Σ data-gap × data-decay^(k−1)`. Com `data-decay` padrão 0,82, o total **converge** para `data-gap / 0,18`, qualquer que seja o número de itens. Isso cumpre duas regras das fontes de uma vez: intervalos que encolhem (onda, não metrônomo) e "item 20 nunca espera 20 vezes o atraso".

| Contexto | Fonte | `data-gap` / `data-decay` | Início de cada item (ms) | Teto |
|---|---|---|---|---|
| Conteúdo de rotina (3–5 itens) | Produto: 30–80 ms, total < ~300 ms | `60` / `0.82` | 0, 60, 109, 150, 183, 210 | 333 |
| Lista longa (6+), só os primeiros contam | "Escalone os primeiros 5, o resto chega com o 5º" | `80` / `0.7` | 0, 80, 136, 175, 203, 222, 235 | 267 |
| Padrão do engine | — | `110` / `0.82` | 0, 110, 200, 274, 335, 385 | 611 |
| Capa, abertura, linha do tempo de impacto | Primeira vez: 100–150 ms em entradas de 0,5–0,6 s | `150` / `0.82` | 0, 150, 273, 374, 457, 524 | 833 |
| Proibido | Escalonamento uniforme | `data-decay="1"` ou `data-delay` com passo fixo à mão | 0, 100, 200, 300… | — |

- **Ordem segue importância, não o DOM.** Normalmente coincidem; confira. Quando título e primeiro parágrafo são uma unidade, os dois entram no mesmo instante (mesmo `data-delay`).
- **Varie o tratamento, não só o atraso.** Protagonista sobe (`rise`), apoio aparece (`fade`), decoração só aparece. `data-stagger` vale para todos os filhos; para tratamentos diferentes, ponha `data-anim` próprio no filho (o engine respeita) ou escreva os `data-delay` à mão com intervalos que encolhem.
- **`words` é uniforme** (`data-gap` padrão 70 ms por palavra, sem decaimento). Use só em títulos curtos de abertura (≤ 6 palavras, ~400 ms de onda). Em título de conteúdo, `rise` no título inteiro.
- **Nunca** escalone itens que o apresentador vai revelar por clique: aí a ordem é dada pelos passos.

### 7. Relações: juntos, sobreposto, em sequência, carregado

Quaisquer dois elementos que se movem se relacionam de um destes jeitos. Escolha um para cada par:

```
Os dois pertencem ao mesmo objeto visual ou ao mesmo instante?
├── Sim → JUNTOS. Mesmo início, mesma família de tempo.
└── Não → A ordem carrega significado (leitura, causa → efeito, um chega antes do outro)?
          ├── Não → JUNTOS. Ordem sem significado é só atraso.
          └── Sim → Mostrar os dois ao mesmo tempo pareceria quebrado (sobreposição, um atravessando o outro)?
                    ├── Sim → SEQUÊNCIA. O segundo começa quando o primeiro termina, ou um pouco antes.
                    └── Não → SOBREPOSTO. Um escalonamento: o segundo começa com o primeiro ainda em movimento.
```

E uma quinta opção, que não é tempo: **CARREGADO**. Quando não dá para controlar o movimento do filho, anime o pai e os filhos vêm junto.

| Relação | No Slidex |
|---|---|
| **Juntos** | Mesmo `data-delay` (ou nenhum) na entrada; mesmo número em `data-step="2"` nos passos; componentes do mesmo objeto na mesma família de curva (todos `EASE.out` nas entradas; todos `EASE.inOut` nos movimentos de estado) |
| **Sobreposto** | `stagger`, ou `data-delay` do segundo menor que a duração do primeiro (protagonista 800 ms, apoio em 150–300 ms) |
| **Sequência** | `data-delay` do segundo ≈ fim do primeiro **menos** 50–100 ms (a passagem levemente sobreposta vira um gesto só). Ou um passo de diferença (`data-step`) quando o apresentador precisa falar entre os dois |
| **Carregado** | `data-anim` no contêiner, nunca nos filhos; ou `data-track`/`data-state` num contêiner-"câmera" que escala/move tudo dentro dele |

Regras que acompanham:

- **Uma entrada por contêiner.** Se o card entra, o conteúdo já está lá. Nunca `data-anim` no pai *e* `stagger`/`data-anim` nos filhos. Exceção controlada do engine: um `data-step` que contém filhos animados recebe `fade` automático no contêiner (só opacidade); não acrescente movimento a ele.
- **Sub-animações do mesmo objeto compartilham a família de tempo.** Um painel que entra em 500 ms e muda de cor em 1100 ms parece dois objetos.
- **Junto é o padrão.** Na dúvida, entram juntos.

### 8. Sincronize com o momento que importa

Cada animação de apoio se prende a um instante do protagonista (início, impacto ou assentamento), não a um atraso "que parece certo".

- **Acentos pousam com o protagonista:** linhas, brilhos e rótulos completam nos últimos ~20% da linha do tempo do protagonista. Em atributos: `data-delay` do acento ≈ 0,7–0,8 × duração do protagonista. Ex.: `lock` de 650 ms → explicação com `data-delay="450"`.
- **Sincronize com a causa:** a seta entre dois nós começa quando o nó de origem já chegou; o número muda quando o gráfico chega ao topo, não antes.
- **Revelação de número:** `count` de 1800 ms → legenda com `rise` e `data-delay="900"` (metade do contador: a plateia já vê a ordem de grandeza).

### 9. Adapte o tempo ao tamanho da mudança

- **Duração cresce com a distância.** Um morph que atravessa o slide pede a duração cheia; um que desloca 40 px com a mesma duração parece tremido. Ajuste por slide com `data-transition-duration`: deslocamento pequeno 600 ms, grande 1000–1200 ms. O rebobinar de vídeo do engine já faz isso (`clamp(400, Δs × 700, 1600)`).
- **Poucos estados? Valores à mão.** Uma dúzia de transições afinadas uma a uma vence uma fórmula esperta.

### 10. Direção e saída

- **Direção segue o modelo mental.** Avançar empurra o conteúdo para a esquerda (o novo entra pela direita); voltar faz o contrário. `slide`, `cover`, `cube` e `portal` já invertem com ←.
- **Elementos relacionados entram do mesmo lado.** Comparações podem espelhar (`left` / `right`).
- **Saídas são simultâneas, mais curtas e mais simples.** No Slidex não existe saída por elemento: o slide sai inteiro na transição e ← esconde o último passo instantaneamente. Quando algo precisa *sumir* no meio do slide, use `data-state` + CSS com a saída mais curta que a entrada (entrada 500 ms, saída 300 ms).
- **A saída repete o caminho da entrada.** Um painel que entrou pela direita sai pela direita. Com `data-state` + `transition`, isso é automático ao voltar.

### 11. Interrupção

O apresentador aperta → duas vezes, volta no meio de uma revelação, pula slides. Teste cada caso (`motion-review.md`). O que o engine já garante:

| Situação | Comportamento |
|---|---|
| → durante uma transição | A transição em curso é finalizada antes da próxima começar |
| → durante as entradas de um passo | O próximo passo começa imediatamente; as entradas anteriores continuam até o fim |
| ← num passo | O passo some na hora (saída instantânea) e os estados voltam pelas transições CSS |
| `data-state` + `.sx-reacts` | Transições CSS **retomam do valor atual**; clicar várias vezes não reinicia do zero |
| `data-track="currentTime"` | Parte do quadro atual: avança tocando, volta rebobinando |
| Cenas 3D | Responsabilidade sua: aproximação a partir do valor atual (seção 3D) |

Entradas `data-anim` são keyframes e reiniciam do zero: aceitável, porque só se repetem quando o slide é reaberto. Não use `@keyframes` próprios para algo que muda por passo e pode ser revertido: use `transition`.

## Transições entre slides

A transição é a do slide **de destino**. Padrão no `<main class="sx-deck" data-transition="fade">`; sobrescreva por slide.

| Valor | Sensação | Quando | Frequência no deck | Custo |
|---|---|---|---|---|
| `fade` | Neutra | Padrão dentro de uma seção | Sempre | Baixo (opacidade) |
| `slide` | Empurra na direção da navegação | Sequências lineares (passo 1 → passo 2) | Uma sequência por vez | Baixo (transform) |
| `cover` | O novo sobe por cima | Aprofundar um tópico | Ocasional | Baixo |
| `zoom` | Mergulho com desfoque | Revelar número/frase, encerramento | 1 por seção | Alto: `blur(8px)` nos dois slides inteiros |
| `blur` | Troca de foco | Mudança de assunto suave | Rara | O mais alto: `blur(30px)` nos dois slides (acima do teto de 20 px) |
| `cube` | Rotação 3D | Abertura de seção | 1–2 por deck | Médio: 3D + `brightness` |
| `portal` | Mergulho através de `data-portal` | Ir "para dentro" de um detalhe | 1 por deck | Médio-alto: blur + clip-path |
| `none` | Corte seco | Antes/depois, comparação instantânea | Quando o corte é a mensagem | Zero |
| `data-morph` (elemento-ponte) | O mesmo objeto atravessa e muda de papel (ícone → herói, círculo → card, número → barra) | Continuidade entre slides vizinhos; `data-morph-from` para o que volta de longe | Uma ou duas por seção | Baixo-médio (cópia viva + caixa que muda de tamanho) |

Regras:

- **Um efeito cinematográfico por seção.** `zoom`, `cube`, `portal`, `blur` são viradas, não rotina.
- **Nunca dois slides pesados seguidos** (transição cara + cena 3D/vídeo no destino): a transição disputa a GPU com a primeira renderização da cena.
- **Morph é continuidade, não enfeite.** Ideal para formas, imagens, ícones, números e cards. O motor nunca estica: as duas aparências voam juntas com escala uniforme (texto pela razão da fonte) e se misturam; a forma (raio, fundo, borda, sombra, cor) se interpola numa caixa em volta. Em estados densos que mudam de largura *e* altura, ponha o `data-morph` no contêiner (o card) e deixe o conteúdo dele trocar dentro. Quando usar e quando não: `pensamento-cinematico.md`, "A ponte".
- **Escuro ↔ claro** (`sx-bg-inverse` → slide claro) pede crossfade, nunca `none`: salto de brilho incomoda.
- **Para encurtar o deck inteiro**, `data-transition-duration` no deck; as entradas começam a 45% da transição, então tudo chega antes.

## Passos (builds)

- **Use quando a ordem é o conteúdo:** passos de um processo, partes de uma fórmula, alternativas → resposta, causa → efeito. Em pitch, para criar suspense antes de um número. Evite em slides de leitura rápida e em listas que a plateia lê de uma vez.
- **Um passo, uma ideia.** Coisas que pertencem ao mesmo instante recebem o mesmo número (`data-step="2"` na caixa e no texto que a explica).
- **Numere todos os passos de um slide se numerar um.** Passos sem número recebem números *depois* do maior número explícito.
- **Resposta imediata:** nada de `data-delay` no primeiro elemento do passo. Acentos do mesmo passo podem ter atraso (sincronia, seção 8).
- **Duração de passo:** rotina 500–600 ms (`rise` com `data-duration="500"`); revelação (a resposta, o número) 700–900 ms.
- **Destacar sem acrescentar:** um passo com `data-state="foco-b"` + CSS que apaga o resto (`opacity: 0.25`, 400 ms `ease`) costuma explicar melhor que um elemento novo.
- **Marcador invisível:** `<i data-step data-state="zoom"></i>` muda o estado sem revelar nada.
- **Cuidado ao remover ou inserir um passo:** `data-values` e `onStep` são indexados pelo número do passo; tudo depois dele desloca.

## Cenas 3D e trilhas de vídeo

### Cenas 3D: aproximação a partir do valor atual, criticamente amortecida

Princípios (Apple, *Designing Fluid Interfaces*; detalhes em `slidex-design/references/physical-motion.md`):

- **Comece do valor de apresentação** (o que está na tela), nunca do valor-alvo. Ao mudar de passo no meio de um movimento, o objeto sai de onde está.
- **Comportamento, não animação:** `onStep` muda só o **alvo**; `onFrame` leva o valor atual até ele. Nunca uma animação de duração fixa "do passo anterior para o novo".
- **Amortecimento crítico (1,0) por padrão.** Bounce (amortecimento ~0,8) só quando o gesto carregou momento real. Um clique de passo não tem velocidade: **sempre 1,0** em cenas guiadas por passos.

Parâmetros da Apple (amortecimento controla o overshoot; resposta = em quantos segundos chega, não é "duração"):

| Interação | Amortecimento | Resposta | No deck |
|---|---|---|---|
| Mover / reposicionar | 1,0 | 0,4 s | Peças de uma vista explodida, objeto que muda de lugar no passo |
| Rotação | 0,8 | 0,4 s | Só se o apresentador girou o modelo com o mouse; por passo use 1,0 |
| Gaveta | 0,8 | 0,3 s | Não se aplica |
| Padrão de UI | 1,0 | 0,3–0,4 s | Padrão das cenas |
| Câmera ou objeto grande no telão | 1,0 | 0,5–0,8 s | Mais "massa": lê como pesado e caro, não lento |

Duas ferramentas, escolha pela origem da mudança:

| Mudança | Ferramenta | Por quê |
|---|---|---|
| Contínua (seguir o ponteiro, deriva) | `damp(x, alvo, tau, dt)` da API da cena (`tau` 0,27 s reproduz o antigo `0.06` por quadro a 60 Hz; 0,12 é mais ágil) | Primeira ordem, independente da taxa de quadros |
| Por passo (peças, câmera, giro para a próxima face) | `spring({ response, damping })` de `physical-motion.md` §4 | Carrega velocidade: avançar e voltar em meio segundo inverte o caminho sem salto |

`e += (alvo - e) * 0.06` por quadro (forma antiga) depende da taxa: a 120 Hz anda duas vezes mais rápido. Não use mais.

```js
// spring() colado de physical-motion.md §4, antes deste bloco
Slidex.scene('motor', ({ onFrame, onStep, damp, pointer, reduced }) => {
  const abrir = spring({ response: 0.4, damping: 1 });        // reposicionar
  let olhar = 0;

  onStep((s, instant) => {
    abrir.target = s >= 1 ? 1 : 0;
    if (instant || reduced) abrir.snap();                     // PDF, QA, ← e movimento reduzido: estado final
  });
  onFrame((t, now, dt) => {
    const e = abrir.step(dt);                                 // dt em segundos, já limitado pelo engine
    // tampa.position.y = 0.45 + e * 1.6; base.position.y = -e * 0.8;
    olhar = damp(olhar, reduced ? 0 : pointer.x * 0.6, 0.27, dt); // decorativo: nunca 1:1 com o ponteiro
    // modelo.rotation.y = (reduced ? 0 : t * 0.3) + olhar;   // ociosa: 0,3 rad/s ≈ uma volta a cada 21 s
  });
});
```

- **Eixos independentes:** movimento 2D/3D é uma mola por eixo, não uma mola na distância.
- **Rotação ociosa** é decoração: lenta, e **nunca** perto de 0,2 Hz (um ciclo a cada 5 s) em área grande; pare com `reduced`.
- **Estado final legível:** no PDF a cena recebe o último passo com `instant = true`.

**Cena manipulável ao vivo** (o apresentador arrasta para girar o modelo): só aqui os conceitos de gesto se aplicam.

| Detalhe | Valor |
|---|---|
| Captura de ponteiro | `canvas.setPointerCapture(e.pointerId)` no `pointerdown`; respeite o ponto onde agarrou |
| Velocidade no soltar | Histórico das últimas posições + tempo; passe para a mola como velocidade inicial |
| Projeção do momento (Apple) | `alvo = atual + (v / 1000) · d / (1 − d)`, `d ≈ 0.998` (0,99 mais seco); depois o ponto de encaixe mais próximo da projeção |
| Mola após um arremesso | `spring({ response: 0.4, damping: 0.8 })` e `s.velocity = v` no soltar (aqui o overshoot é legítimo) |
| Limite | Elástico, não parede: `(o · dim · 0.55) / (dim + 0.55 · abs(o))` |
| Limiar | ~10 px antes de decidir a direção |

### Trilhas de vídeo (`data-track="currentTime"`)

- Avançar **toca** até a marca na velocidade natural (`data-rate` ajusta, 1–1,5); voltar **rebobina** com `easeInOutCubic` e duração proporcional à distância. Ambos partem do quadro atual (aproximação a partir do valor atual, embutida).
- Segmentos de ≤ 2 s por passo; o apresentador não espera um vídeo de 6 s acabar.
- Marque `data-values` em quadros *parados e legíveis* (fim de um gesto), não no meio de um movimento.
- Para voltar liso, prepare com `scripts/scrub-video.sh` (todo quadro é keyframe).
- Com movimento reduzido e no PDF, o vídeo salta para a marca.

### Estados por passo (`data-state` + `.sx-reacts`)

- `.sx-reacts` dá `transform` e `clip-path` em 1,1 s `EASE.inOut` e `opacity`/`filter` em 0,8 s `ease`. Bom para movimento espacial grande (vista explodida, câmera).
- Para destaque/apagar (rotina), escreva a transição própria: `transition: opacity 400ms ease`. Mais curta, mesma família.
- Toda CSS própria de estado precisa de `.sx-print` e `.sx-reduced` sem transição (receita 4).

## Movimento reduzido

O que as fontes pedem: **menos e mais suave, não zero.** Mantenha opacidade e cor que ajudam a entender; tire deslocamento, escala, paralaxe e molas. Colapse a coreografia: sem atrasos, o grupo aparece junto. Se a sequência *é* a explicação, salte entre os quadros em vez de animar entre eles.

O que o engine faz hoje com `prefers-reduced-motion: reduce`:

| Item | Hoje |
|---|---|
| Entradas `data-anim` | Estado final instantâneo (sem fade) |
| Transições de slide | Qualquer tipo vira crossfade (`fade`) de 200 ms (250 × 0,8) |
| Morph | Desligado (os slides só cruzam) |
| Animações CSS dentro dos slides (marquee, `sx-flow`, aurora, `sx-mark`, pulso) | `animation: none` |
| `.sx-reacts` | Sem transição (salta) |
| Trilhas de vídeo | Saltam para a marca |
| `data-tilt` | Desligado |
| Parallax de ponteiro, deriva ociosa, `data-scrub="pointer"` | Desligados (camadas paradas) |
| Cenas 3D | `onFrame` continua rodando; a API entrega `reduced: true` e a cena é responsável por parar rotação ociosa e saltar nos passos |
| Passos (`data-step`) | Continuam existindo: a sequência é preservada |

Sua parte ao adicionar motion:

1. Passos continuam passos: não converta uma explicação em sequência em animação contínua.
2. CSS própria: forneça a variante suave.
   ```css
   .sx-reduced .painel-demo .painel { transition: opacity 200ms ease; transform: none !important; }
   ```
3. Cenas: use `reduced` da API, pare rotação ociosa e chame `snap()` nas molas (exemplo acima).
4. Scripts próprios (receita 12): leia `matchMedia('(prefers-reduced-motion: reduce)')` e não anime.
5. Evite em qualquer modo: fundo de tela cheia em loop lento perto de 0,2 Hz, saltos de brilho, objetos grandes opacos atravessando a tela (o morph já cruza opacidades).

## Receitas

Cada receita parte de uma receita das fontes que tem análogo em slide. Os valores são ponto de partida: confira no quadro a quadro (`motion-review.md`).

**Sem análogo em slide (não traduzidas):** feedback de botão, tooltip, toast, acordeão com `height`, segurar para confirmar, arrastar para dispensar, remover o elemento do fluxo enquanto os vizinhos fecham o espaço, orquestração imperativa com `useAnimate` e laços de atenção em hover.

### 1. Grupo com papéis (escalonamento por papel)

Fonte: linha do tempo do `choreograph` (título 0 ms/600 ms; subtítulo 80 ms; CTAs 140 ms; pílula 0 ms só fade). Capa de lançamento:

```html
<section class="sx-slide sx-center" data-transition="zoom">
  <span class="sx-pill" data-anim="fade" data-duration="400">Lançamento 2026</span>
  <h1 class="sx-display" data-anim="blur">O painel solar que se limpa sozinho</h1>
  <p class="sx-lead" data-anim="rise" data-delay="300" data-duration="600">Trinta por cento a mais de energia, sem manutenção.</p>
  <div class="sx-row" data-anim="fade" data-delay="450" data-duration="500">…selos…</div>
</section>
```

| Elemento | Papel | Começa | Duração | Movimento | Relação |
|---|---|---|---|---|---|
| Título | Protagonista | 0 ms | 1000 ms | `blur` (desfoque + escala 1,04) | — |
| Subtítulo | Apoio | 300 ms | 600 ms | `rise` | Sobreposto ao título |
| Selos | Apoio | 450 ms | 500 ms | `fade` | Sobreposto ao subtítulo (intervalos 300 → 150: encolhem) |
| Pílula | Decoração | 0 ms | 400 ms | `fade` | Junto com o título |
| Fundo | Estático | — | — | — | — |

Com `zoom` (900 ms), as entradas começam em 0,45 × 900 = 405 ms e o slide assenta em ~1,4 s (405 + 1000).

Slide de conteúdo (rotina), a versão contida da mesma ideia: título `rise` `data-duration="600"`; o resto `fade` `data-delay="120"` `data-duration="500"`; nada mais. Assenta em 324 + 120 + 500 ≈ 950 ms.

### 2. Balão que nasce da âncora (popover com origem)

Fonte: dropdown/popover com `transform-origin` no gatilho, 200 ms `ease-out`, de `scale(0.95)`. No slide, o "gatilho" é um pino ou uma parte do diagrama:

```html
<div class="sx-pin" style="--x:62%;--y:40%" data-step="2" data-anim="pop"></div>
<div class="balao" data-step="2" data-anim="zoom" data-delay="250" data-duration="500"
     style="left:64%;top:22%;transform-origin:0% 100%">Aqui o elétron é liberado</div>
```

O pino (pequeno) usa `pop`; o balão sai do canto que aponta para o pino, sincronizado com o pouso do pino (seção 8). Destaques centralizados não precisam de origem (receita 3).

### 3. Destaque sobreposto (modal) com véu

Fonte: modal 250 ms `ease-out` de `scale(0.96)`, fundo com opacidade junto, "uma superfície só". Mesmo passo = juntos:

```html
<div class="veu" data-step="3" data-anim="fade" data-duration="400"></div>
<div class="sx-callout destaque" data-step="3" data-anim="zoom" data-duration="500">
  <strong>Ideia central</strong>A eficiência cai com o calor, não com a luz.
</div>
<style>
  .veu { position: absolute; inset: 0; background: color-mix(in oklab, var(--sx-bg) 70%, transparent); }
  .destaque { position: absolute; left: 50%; top: 50%; translate: -50% -50%; }
</style>
```

`translate` (propriedade individual) centraliza sem brigar com o `transform` da entrada `zoom`.

### 4. Painel que entra pela borda (gaveta)

Fonte: gaveta Vaul, `translateY(100%)` → 0 em 500 ms `cubic-bezier(0.32, 0.72, 0, 1)`. As entradas do engine deslocam no máximo 72 px; para entrar de fora da área, use estado + CSS (e a curva que o engine não tem):

```html
<section class="sx-slide painel-demo">
  <h2 class="sx-title">Onde a energia se perde</h2>
  …
  <aside class="painel">Detalhe técnico que aparece ao lado</aside>
  <i data-step data-state="painel"></i>
</section>
<style>
  .painel-demo .painel {
    position: absolute; right: 0; top: 0; bottom: 0; width: 640px;
    transform: translateX(100%);
    transition: transform 500ms cubic-bezier(0.32, 0.72, 0, 1);
  }
  .painel-demo[data-state~="painel"] .painel { transform: none; }
  .sx-print .painel-demo .painel { transition: none; }
  .sx-reduced .painel-demo .painel { transition: opacity 200ms ease; transform: none; opacity: 0; }
  .sx-reduced .painel-demo[data-state~="painel"] .painel { opacity: 1; }
</style>
```

Voltar (←) remove o estado e o painel sai pela mesma borda (saída = caminho da entrada), retomando do ponto atual se for interrompido.

### 5. Revelação por máscara

Fonte: scroll reveal com `clip-path: inset(0 0 100% 0)` → `inset(0 0 0 0)`, 600 ms `ease-in-out`, disparado **uma vez**. No slide, a "rolagem" é a chegada ao slide ou o clique:

| Quer | Slidex |
|---|---|
| Desvelar da esquerda para a direita (título de seção) | `data-anim="reveal"` (900 ms, `EASE.out`) |
| Bloco que sobe de dentro de uma máscara | `data-anim="wipe"` (900 ms, `inset(100% 0 0 0)` + 24 px) |
| Imagem em mosaico | `data-anim="tiles"` no contêiner |
| Antes/depois | `.sx-before-after` com `.sx-after[data-step][data-anim="reveal"]` |

"Uma vez" já é o comportamento: voltar a um slide mostra o estado completo, sem repetir. Em revelações por passo de conteúdo de rotina, `data-duration="600"`.

### 6. Desenho em sequência (causa → efeito)

Fonte: o quadrado desenha em 0,6 s, o visto começa em 0,5 s (pouco antes do fim) e dura 0,4 s, curva `cubic-bezier(0.645, 0.045, 0.355, 1)`; o `draw` do engine usa a quase idêntica `EASE.inOut`:

```html
<svg viewBox="0 0 120 120" class="check" fill="none" stroke="currentColor" stroke-width="8">
  <rect x="10" y="10" width="100" height="100" rx="18" data-anim="draw" data-duration="600"/>
  <path d="M34 62 L52 80 L88 40" data-anim="draw" data-delay="500" data-duration="400"/>
</svg>
```

Fluxograma, mesma lógica: nós com `stagger` + `data-stagger="pop"`; cada seta `draw` com `data-delay` ≈ chegada do nó de origem; a seta termina pouco antes do nó de destino aparecer.

### 7. Indicador do passo atual (técnica do recorte)

Fonte: indicador de aba com cópia duplicada recortada por `clip-path`, 250 ms `ease-in-out`: texto e fundo mudam juntos porque são **um** elemento revelado, não duas cores interpoladas. No slide: um processo em 4 etapas, a etapa atual realçada a cada clique.

```html
<div class="trilha">
  <ol class="etapas"><li>Absorção</li><li>Separação</li><li>Coleta</li><li>Conversão</li></ol>
  <ol class="etapas is-ativa" aria-hidden="true" data-track="--i" data-values="0|1|2|3">
    <li>Absorção</li><li>Separação</li><li>Coleta</li><li>Conversão</li>
  </ol>
</div>
<i data-step="1"></i><i data-step="2"></i><i data-step="3"></i>
<style>
  .trilha { position: relative; }
  .etapas { display: grid; grid-template-columns: repeat(4, 1fr); }
  .etapas.is-ativa {
    --i: 0;                                   /* o data-track sobrescreve no próprio elemento */
    position: absolute; inset: 0;
    background: var(--sx-accent); color: var(--sx-bg);
    clip-path: inset(0 calc((3 - var(--i)) * 25%) 0 calc(var(--i) * 25%) round 16px);
    transition: clip-path 600ms cubic-bezier(0.65, 0, 0.35, 1);
  }
  .sx-print .etapas.is-ativa, .sx-reduced .etapas.is-ativa { transition: none; }
</style>
```

A variável muda **no próprio elemento** recortado (uma vez por passo), não num pai com muitos filhos. 600 ms porque o deslocamento é de um quarto do slide; em UI seriam 250 ms.

### 8. Troca de objeto com crossfade mascarado

Fonte: quando dois estados se sobrepõem visivelmente no crossfade, `filter: blur(2px)` durante a troca funde os dois num só; mantenha abaixo de 20 px. No slide: `sx-swap` (o título fica, o objeto troca):

```html
<div class="sx-swap" style="height:800px">
  <img src="assets/guitarra.png" alt="">
  <img src="assets/harpa.png" alt="" data-step data-anim="blur" data-duration="700">
  <img src="assets/violino.png" alt="" data-step data-anim="blur" data-duration="700">
</div>
```

O `blur` do engine parte de 20 px, no limite do teto. Em imagens recortadas de tamanho médio, aceitável; em imagem de tela cheia, use `data-anim="zoom"` ou `fade` com `data-duration="600"`.

### 9. Carregar pelo pai (câmera)

Fonte: "carry": você não controla a trajetória de cada filho, então move o contêiner onde eles estão. No slide: uma câmera que aproxima um diagrama inteiro, em vez de animar cada rótulo.

```html
<div class="camera sx-reacts" data-track="--zoom" data-values="1|1.8|3"
     style="transform: scale(var(--zoom)); transform-origin: 68% 42%">
  …diagrama completo, sem data-anim nos filhos…
</div>
<i data-step="1"></i><i data-step="2"></i>
```

Uma propriedade, um elemento, uma curva (`EASE.inOut`, 1,1 s): os rótulos vêm junto e nunca se desalinham.

### 10. Acento que pousa com o protagonista

Fonte: acentos completam nos últimos ~20% do movimento principal; o mais importante primeiro, os outros ~40 ms atrás.

```html
<div class="sx-box" style="--x:35%;--y:19%;--w:23%;--h:8%" data-step="1" data-anim="lock">
  <span class="sx-box-label">olhos</span>
</div>
<p class="sx-callout" data-step="1" data-anim="fade" data-delay="450" data-duration="500">
  Sem contorno: a técnica do <em>sfumato</em>.
</p>
```

O rótulo está dentro da caixa (uma entrada por contêiner); a explicação, fora, pousa quando a retícula trava (0,7 × 650 ms ≈ 450).

### 11. Pulso de atenção raro

Fonte: animação ociosa que convida à interação espera ~2,5 s antes da primeira vez e repete raramente (~6 s entre repetições). No Slidex, o pulso existe só em `.sx-pin.is-live` (dado de fato ao vivo) e roda a cada 2,4 s sem pausa. Para um pino ao vivo num slide em que a plateia lê por minutos, espace o pulso:

```css
.sx-active .sx-pin.is-live.sx-in::after { animation: sx-ping-raro 8.4s 2.5s infinite; }
@keyframes sx-ping-raro {
  0%   { transform: scale(1);   opacity: 0.9; animation-timing-function: cubic-bezier(0.16, 1, 0.3, 1); }
  28.6% { transform: scale(3.2); opacity: 0; }   /* 2,4 s de pulso, 6 s de silêncio */
  100% { transform: scale(3.2); opacity: 0; }
}
```

Sem dado ao vivo, sem pulso. O mesmo vale para `sx-marquee` e `sx-bg-aurora`: precisam de motivo declarado (a faixa de especificações *é* o ritmo do lançamento; a aurora fica na capa ou no encerramento, nunca num slide de leitura).

### 12. Escape: WAAPI disparado por passo

Fonte: "programático, sem biblioteca": `element.animate()` dá desempenho de CSS com controle de JS. Use só quando nenhum atributo nem `data-state` resolve (curva ou trajetória específica numa entrada):

```html
<script>
  document.addEventListener('slidex:step', (e) => {
    const { index, step } = e.detail;            // index começa em 0
    if (index !== 6 || step !== 2) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    document.querySelector('#seta-calor').animate(
      [{ transform: 'translateX(-40px)', opacity: 0 }, { transform: 'none', opacity: 1 }],
      { duration: 500, easing: 'cubic-bezier(0.32, 0.72, 0, 1)', fill: 'backwards' }
    );
  });
</script>
```

Limites: `slidex:step` só dispara ao **avançar** um passo (não ao chegar ao slide por `goto`; para isso, `slidex:change`); o elemento precisa estar no estado natural sem o script (é o que o PDF mostra); `fill: 'backwards'`, nunca `forwards`, para não prender estilos. Se você escreveu isto em mais de dois slides, é uma ideia para o engine, não uma receita.

## Nunca entregue

| Nunca | Em vez disso |
|---|---|
| `ease-in` (ou `linear`) numa entrada, em CSS própria | `cubic-bezier(0.16, 1, 0.3, 1)` |
| Bounce, elastic, curva com y > 1 | Desaceleração; overshoot só em cena manipulável com momento real |
| Objeto grande com `pop` (nasce de 0,6) | `zoom` (0,9) |
| `transition: all` no `<style>` do deck | Propriedades exatas |
| Animar `width`/`height`/`top`/`left`/`margin`/`padding` | `transform`, `opacity`, `clip-path` |
| Blur animado ≥ 20 px em área grande | `zoom`/`fade`, ou blur ≤ 16 px |
| `data-decay="1"` ou `data-delay` com passo fixo | `stagger` com decaimento, ou intervalos que encolhem à mão |
| Pai e filhos com entrada | Um nível só |
| `data-delay` no primeiro elemento de um passo | 0 |
| Tudo entrando junto quando a ordem significa algo | Sobreposição (`stagger` curto) |
| Tudo em sequência quando a ordem não significa nada | Juntos |
| Loop sem motivo (marquee, aurora, pulso) | Estado estático |
| Efeito cinematográfico em slide de rotina | `fade` |
| Slide de conteúdo assentando depois de 1,5 s | Encurte `data-gap`, `data-duration` ou a transição |
| CSS própria sem `.sx-print` e `.sx-reduced` | As duas variantes |
| Variável CSS num pai conduzindo `transform` de filhos a cada quadro | `transform` direto no elemento |
| Valor de cena preso 1:1 ao ponteiro ou à duração fixa | Mola/aproximação a partir do valor atual |

## Saída

Escreva o HTML/CSS. Depois, em poucas linhas:

- **Portão:** frequência (rotina, ocasional, primeira vez) e propósito nomeado. Se algo do pedido foi rejeitado, diga o quê e por quê.
- **Ingredientes:** atributo, curva, duração e relação, uma linha cada.
- **Verificação de sensação:** o que não se julga pelo código (se o escalonamento lê como onda, se o crossfade lê como um objeto). Rode os quadros congelados de `motion-review.md` (150/400/800 ms + assentado, normal e reduzido) e diga o que olhar em cada um.

Não transforme isso num relatório: o deck é a entrega.

## Ideias para o engine

Necessidades que hoje só se resolvem com CSS própria ou script, em ordem de impacto:

1. **Entradas suaves com movimento reduzido.** As transições já viram crossfade de 200 ms, mas as entradas `data-anim` ainda aparecem no estado final de uma vez. Proposta: com `REDUCED`, toda entrada vira `opacity` 0 → 1 em 200 ms `ease`, sem `data-delay` nem `stagger` (o grupo aparece junto, como pede o `choreograph`), e `.sx-reacts` mantém só `transition: opacity 200ms ease`.
2. **Curva por elemento:** `data-ease="out|in-out|drawer|linear"` mapeando para tokens, e os mesmos tokens em CSS no `:root` do `slidex.css` (`--sx-ease-out: cubic-bezier(0.16, 1, 0.3, 1)`, `--sx-ease-in-out: cubic-bezier(0.65, 0, 0.35, 1)`, `--sx-ease-drawer: cubic-bezier(0.32, 0.72, 0, 1)`) para a CSS do deck reutilizar em vez de copiar números.
3. **Distância por elemento:** `data-distance="16"` para `rise`/`drop`/`left`/`right` (hoje fixos em 48/72 px), para o apoio andar menos que o protagonista sem trocar de efeito.
4. **`words` com decaimento:** aplicar `data-decay` (padrão 0,82) também às palavras, hoje uniformes a 70 ms; e o mesmo para os traços do `draw` (hoje `min(220, duração/n)` fixo).
5. **Mola pronta na API das cenas:** `api.spring({ response, damping })` com `target`, `value`, `velocity`, `step(dt)` e `snap()`, para ninguém colar o auxiliar de `physical-motion.md` em cada deck (`dt`, `damp` e `reduced` já existem).
6. **Saída de elemento por passo:** `data-out="3"` (com `data-out-anim="fade"`) esconde o elemento quando o passo 3 é revelado, com saída de 300 ms (mais curta que a entrada) e volta ao recuar. Hoje exige `data-state` + CSS.
7. **Transições assimétricas e blur com teto:** o slide que sai dura ~0,6–0,75 do que entra (Impeccable: "saia mais rápido do que entra"); `blur` de transição de 30 px → 16 px; entrada `blur` de 20 px → 16 px (a fonte pede *abaixo* de 20).
8. **Morph com duração pela distância:** sem `data-transition-duration` explícito, `duração = clamp(600, 400 + distância_px × 0.5, 1200)` pelo maior deslocamento entre os pares.
9. **Mola como curva CSS:** gerar uma curva `linear(…)` de mola criticamente amortecida (resposta 0,4 s) para o morph e para `.sx-reacts`, que hoje usam `EASE.inOut` de duração fixa.
