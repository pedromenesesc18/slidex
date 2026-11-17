> Adaptado para slides a partir das **skills de Emil Kowalski** (`emil-design-eng`, `ui-cheatsheet.md`, `ask-emil`), © Emil Kowalski, MIT — https://github.com/emilkowalski/skills. Modificado: traduzido para o português e reescrito para apresentações Slidex.

# Gosto: o que separa um deck lapidado de um deck montado

Leia junto com `craft.md` (o piso de qualidade) e `motion.md` (o vocabulário do engine). Este arquivo explica **por que** cada detalhe importa e **onde** ele mora no Slidex. Movimento físico (molas, interrupção, materiais) está em `physical-motion.md`.

Quando o motivo de uma regra estiver claro, você consegue estendê-la a casos que ela não cita. Quando só a regra estiver clara, você a aplica onde não cabe. Por isso cada regra aqui vem com o porquê.

## 1. Três ideias de base

### Gosto se treina

Gosto não é preferência pessoal. É um instinto treinado: ver além do óbvio e reconhecer o que eleva um trabalho. Ele se desenvolve olhando trabalho excelente, entendendo **por que** ele funciona e praticando.

No deck: não pare em "funciona". Antes de escrever o slide de um tipo novo (capa, número de impacto, diagrama), pense em como os melhores keynotes, relatórios editoriais e sites de lançamento resolvem aquilo. Faça a engenharia reversa: tempo de entrada, tamanho do título em relação ao canvas, o que *não* está na tela. Quando o usuário trouxer referências, siga `slidex-refine/references/learn-taste.md`.

### Detalhes invisíveis se acumulam

A plateia não nota conscientemente o tracking do título, o `tabular-nums` do contador ou o fato de as setas do diagrama começarem a se desenhar só depois de os nós assentarem. É justamente isso: quando tudo se comporta como o público espera, ele não pensa no slide, pensa na ideia.

> "Todos esses detalhes que ninguém vê se combinam para produzir algo deslumbrante, como mil vozes quase inaudíveis cantando afinadas." (Paul Graham)

Um deck "montado" não tem um erro grande. Tem quarenta pequenos, e a soma deles diz "foi feito às pressas" sem que ninguém saiba apontar o porquê.

### Beleza é alavanca

Num mundo em que todo deck é "bom o suficiente", o acabamento é o diferencial. Num pitch, ele é lido como sinal de competência do time; numa aula, como respeito pelo aluno. Use isso de propósito, nunca como enfeite (veja o teste da remoção em `craft.md`).

## 2. Montado × lapidado

Use esta tabela como lente no QA (`snapshot.mjs` + olhar o contact sheet e cada PNG).

| Montado (o padrão da categoria) | Lapidado (uma decisão) | Prática Slidex |
|---|---|---|
| Título-rótulo ("Resultados") | Título-afirmação ("A conversão dobrou em 6 meses") | `sx-title` com frase completa; teste da manchete em `narrative.md` |
| Rótulo em caixa alta acima de todo título | Título sozinho; orientação de capítulo num canto, discreta | Kicker acima do título é proibido; em decks longos, use a marca de canto `sx-chapter` |
| Cinco elementos competindo | Um dominante, o resto visivelmente secundário | Um protagonista por slide; `sx-muted`, `sx-subtle`, `is-muted` nas barras que não são o foco |
| Tudo entra junto, ou tudo em fila de metrônomo | Ordem só onde a ordem significa algo, intervalos que encolhem | `data-anim="stagger"` com `data-decay` < 1; elenco em `craft.md` |
| Mesmo efeito de entrada em todo slide | Um gesto autoral por seção, o resto quieto | `fade`/`rise` como rotina; `blur`, `words`, `portal`, 3D só em viradas |
| Números que "dançam" ao contar | Dígitos de largura fixa | `tabular-nums` (já no `sx-stat` e no `roll`); em tabelas, `sx-mono` ou `font-variant-numeric: tabular-nums` |
| Borda sólida em toda superfície | Sombra semitransparente ou só a diferença de superfície | `--sx-shadow`, `--sx-surface`; `--sx-border` é `rgba`, não cinza chapado |
| Gradiente com "degrau" visível | Gradiente com paradas extras ao longo de uma curva | Ver §6 (cor) |
| Fonte da moda | Fonte do tema, escolhida pelo mundo do deck | Tokens `--sx-font-*` (§6) |
| Brilho radial, letreiro e ponto pulsante "porque fica bonito" | Cada um com um motivo declarado nas notas ou no roteiro | `sx-bg-glow`, `sx-marquee`, pulso do `sx-pin`: só com motivo |
| Dado sem fonte, data relativa | Fonte e data absoluta | `sx-footer` / `sx-caption` com "Fonte: IEA, 2024" |

## 3. Restrição: decida se algo deve se mover

A pergunta não é "como animar", é "isto deve animar?". O critério principal é **frequência**: quanto mais vezes alguém vê a mesma animação, mais ela cansa e mais lenta a apresentação parece.

### Frequência, traduzida para uma apresentação

| Quantas vezes é visto | Exemplos no Slidex | Decisão |
|---|---|---|
| Centenas de vezes, pelo apresentador | Visão geral (`O`), notas (`N`), ajuda (`?`), tela cheia (`F`) | **Nenhuma animação.** É ferramenta de trabalho, acionada por teclado. O engine já abre esses painéis sem transição: mantenha assim |
| Dezenas de vezes por apresentação | Cada clique de passo (`data-step`), a transição padrão entre slides | Curto, consistente, sem espetáculo: `fade`/`rise` nos passos, `fade` como transição do deck |
| Algumas vezes (3–6) | Abertura de seção, revelação de número | Pode ter peso: `sx-bg-accent` + `cube`/`zoom` + `reveal`; `zoom` + `count` |
| Uma vez | Capa, a grande revelação, encerramento | Pode encantar: `sx-bg-aurora`, `portal`, cena 3D, `words` |

Regra do original: **nunca anime ações de teclado repetidas**. Num deck, as setas do apresentador *são* o meio pelo qual a plateia vê o conteúdo, então os passos animam; mas tudo que serve só ao apresentador (painéis, atalhos, troca de tema com `T`) responde de forma instantânea.

### Toda animação precisa de um propósito nomeável

| Propósito | No deck | Exemplo Slidex |
|---|---|---|
| **Ordem** | Primeiro isto, depois aquilo | `data-step` em `sx-steps`; derivação passo a passo |
| **Causa** | Isto gera aquilo | Nós com `pop`, depois setas com `draw` atrasadas |
| **Foco** | Olhe aqui agora | `data-state` que apaga o resto do diagrama; `sx-mark` na palavra-chave |
| **Continuidade espacial** | É o mesmo objeto, em outro lugar | `data-morph`; `portal` a partir de `data-portal` |
| **Indicação de estado** | Algo mudou | `data-track` trocando classe; barra vencedora indo para `--sx-accent` |
| **Evitar troca brusca** | Nada aparece "do nada" | Entradas do engine terminam no estado natural, a partir de opacidade 0 |

Se a resposta for só "fica bonito" e a plateia verá aquilo muitas vezes, não anime. Se for uma vez só (capa, encerramento), "fica bonito" pode bastar, desde que passe no teste da remoção (`craft.md`).

## 4. Consistência e coesão

### Coisas iguais se comportam igual

- O mesmo tipo de elemento entra sempre do mesmo jeito no deck inteiro: se o primeiro `sx-callout` entra com `rise`, todos entram com `rise`. A plateia aprende o padrão em dois slides e passa a prever, e prever é confortável.
- Elementos relacionados entram do mesmo lado. Comparações podem espelhar (`left` / `right`), nunca embaralhar.
- O mesmo papel tem a mesma cor em todos os slides: se `--sx-accent` marca "o que importa", ele não pode marcar "decoração" três slides depois.
- O mesmo componente fica no mesmo lugar: título sempre na mesma borda, fonte de dados sempre no `sx-footer`, nunca às vezes na legenda e às vezes no rodapé.

### O movimento combina com a personalidade

A animação do Sonner agrada em parte porque é coesa: um pouco mais lenta que o comum, com `ease` em vez de `ease-out`, porque a biblioteca é elegante, e tudo (nome, desenho, página) conversa. Faça o mesmo com o tema:

| Tema | Registro de movimento | Valores de partida |
|---|---|---|
| `keynote` (Funnel Display + Funnel Sans, palco escuro) | Cinematográfico: entradas com foco, transições mais longas, um efeito-assinatura por seção | Entradas 700–1000 ms; transição 900–1200 ms (`zoom`, `blur`, `fade`); `blur`/`words` na capa |
| `pitch` (Bricolage Grotesque + DM Sans, fundo branco) | Editorial e firme: decidido, sem floreio, o número é o herói | Entradas 600–800 ms; transição `fade` 700–900 ms; `slide` em sequências; um `zoom` no número de tração |
| `aula` (Literata romana + Atkinson Hyperlegible) | Calmo e previsível: o movimento serve à ordem da explicação | Entradas 600–800 ms; `rise`/`fade`/`draw`; transição `fade`; muitos `data-step`, quase nenhum efeito |

Valores fora dessas faixas precisam de motivo. Se o usuário tem uma direção registrada (`DIRECAO.md`), ela vence esta tabela.

### Bons padrões valem mais que opções

O Sonner sai bonito sem configuração porque a maioria nunca configura. O mesmo vale aqui: os padrões do engine (curvas, durações em `DEFAULT_DURATION`, `data-decay` 0,82) já são decisões. Mude um padrão por um motivo que você consegue dizer em uma frase, e mude-o no deck inteiro, não slide a slide.

## 5. Resposta e feedback

O apresentador aperta → e precisa ver a mudança **no mesmo quadro**. Um clique "morto" faz o apresentador clicar de novo e pular um passo na frente da sala.

- **Nada de atraso antes do primeiro movimento de um passo.** `data-delay` serve para encadear o segundo e o terceiro elementos de um grupo, nunca para segurar o primeiro.
- **Todo passo muda algo visível.** Um `data-step` cujo efeito é sutil demais para ser visto da última fileira é um clique morto. Marcadores invisíveis (`<i data-step data-state="zoom"></i>`) só valem se o estado que ligam muda a tela de forma clara.
- **Cliques rápidos funcionam.** O engine finaliza a transição em curso antes de começar a próxima; teste apertando → três vezes seguidas nos slides com 3D, portal e morph.
- **Tempo assimétrico.** Lento onde alguém está decidindo, rápido onde o sistema está respondendo. No deck: entrar pode levar o tempo da explicação; voltar (←) esconde o último passo na hora, e saídas de slide são mais curtas e simultâneas (`craft.md`).
- **Escalonamento nunca bloqueia.** O apresentador pode avançar enquanto um `stagger` ainda está tocando; não crie slides que "só funcionam" se ele esperar.

## 6. Detalhes de tipo, espaço e cor

Cada linha é um detalhe que a plateia não nomeia mas sente. O "porquê" está na última coluna.

### Tipografia

| Detalhe | Regra concreta | Por quê |
|---|---|---|
| Tracking depende do tamanho | Display −0,03 a −0,045em; título −0,015 a −0,03em; corpo 0; rótulos em caixa alta pequenos +0,02 a +0,16em. Nunca mais apertado que −0,045em | Letras grandes parecem afastadas demais; letras pequenas precisam de ar para serem lidas de longe. Um único `letter-spacing` está errado em algum tamanho. Use `--sx-display-tracking` e `--sx-title-tracking` |
| Entrelinha inversa ao tamanho | Display 0,92–1,0 (`--sx-display-leading`); título ~1,04; corpo 1,4–1,45 | Títulos grandes com entrelinha de corpo viram blocos soltos; corpo apertado cansa |
| Hierarquia é um conjunto | Mude tamanho **e** peso **e** entrelinha juntos, com degraus óbvios: display 164, título 92, h3 48, lead 42, corpo 34, pequeno 25 | Tamanho sozinho cria degraus ambíguos; peso dá presença sem ocupar espaço |
| Ênfase por peso ou cor sólida | `<strong>`, `sx-accent-text`, `sx-mark` | Itálico some a distância; gradiente em texto é proibido, exceto um número de impacto raro num deck `keynote` (`sx-gradient-text`) |
| Linha com medida | Corpo ≤ 52ch (`sx-body`), lead ≤ 40ch (`sx-lead`); nunca passe de ~65ch | Linhas longas obrigam o olho a voltar; no projetor, ainda mais |
| Títulos balanceados | `text-wrap: balance` (o engine já aplica em `sx-display` e `sx-title`); `text-wrap: pretty` no corpo | Evita a última linha com uma palavra só |
| Números que mudam | `font-variant-numeric: tabular-nums` | Sem isso, o contador (`count`) treme porque cada dígito tem largura diferente |
| Tamanho óptico | Bricolage Grotesque, Literata e DM Sans têm eixo `opsz`; não force `font-variation-settings` que o desligue | A fonte ajusta o desenho ao tamanho: mais contraste no display, mais abertura no texto |
| Fontes | Use as do tema. Nunca Inter, Roboto, Fraunces, Geist, Plus Jakarta Sans ou Space Grotesk | São a voz padrão de interfaces geradas; o deck soa genérico antes de dizer qualquer coisa |

### Espaço

| Detalhe | Regra concreta | Por quê |
|---|---|---|
| Proximidade = relação | Dentro de um grupo, espaço apertado; entre grupos, generoso (o `gap` do slide é 40 px; entre blocos sem relação use mais) | O espaço comunica estrutura antes de qualquer palavra ser lida |
| Mais ar acima do título que abaixo | O título "pertence" ao que vem depois dele | Se a distância é igual, o título flutua sem dono |
| Uma borda de alinhamento | Tudo à esquerda nas margens de 128/104 px, ou tudo centralizado; nunca misture no mesmo slide | Alinhamentos mistos parecem acidente |
| Nada esmagado | Fotos de time, ícones e avatares em linha flexível com `flex-shrink: 0` | Uma foto de rosto virando oval é o tipo de erro que todo mundo vê |
| Rótulo junto do que rotula | Rotule linhas e barras diretamente, não numa legenda separada | O olho não precisa viajar entre legenda e dado |

### Cor e superfície

| Detalhe | Regra concreta | Por quê |
|---|---|---|
| Um acento | `--sx-accent` só para o que importa: a barra vencedora, o termo-chave, o passo atual | Se tudo é destaque, nada é |
| Texto secundário deriva da superfície | Sobre `sx-bg-accent` ou foto, use opacidade do texto principal ou `--sx-on-accent`, nunca um cinza neutro | Cinza neutro sobre cor fica sujo e perde contraste |
| Sombra em vez de borda | Superfícies elevadas se separam com `--sx-shadow` (com deslocamento e desfoque), não com borda sólida | Borda sólida achata e pesa; sombra semitransparente funciona nos dois modos |
| Bordas semitransparentes | `--sx-border` em `rgba` | Se adapta a qualquer fundo; cinza chapado destoa em superfícies coloridas |
| Gradiente sem degrau | Em overlays e fades próprios, adicione paradas ao longo de uma curva: `linear-gradient(to top, rgb(0 0 0 / .8) 0%, rgb(0 0 0 / .64) 18%, rgb(0 0 0 / .4) 40%, rgb(0 0 0 / .16) 66%, transparent 100%)` | Gradiente linear de duas paradas mostra uma "borda" onde a curva de luminância quebra |
| Contraste para projetor | Texto ≥ 4,5:1; grande ≥ 3:1. Em sala clara, mire bem acima disso | Projetores lavam o preto e achatam o contraste que você viu no monitor |

### Dados e texto

| Detalhe | Regra concreta | Por quê |
|---|---|---|
| Datas absolutas | "mar. 2024", nunca "há 8 meses" | O deck será reapresentado e enviado em PDF; datas relativas apodrecem |
| Plural certo | "1 aluno", "2 alunos"; se o texto vem de dados, gere com `Intl.PluralRules` | "1 alunos" denuncia texto montado por máquina |
| Unidade e fonte junto do número | `sx-stat-label` dá escala; `sx-footer` dá a fonte | Número sem unidade e sem fonte não é dado, é decoração |

## 7. Movimento: os detalhes que mais pesam

As tabelas de `motion.md` dizem *o que* existe. Aqui está o *porquê* de cada escolha.

### Curva

| Situação | Curva | No Slidex |
|---|---|---|
| Algo entra ou sai | `ease-out` forte (começa rápido, assenta suave) | Todas as entradas do engine (`cubic-bezier(0.16, 1, 0.3, 1)`) |
| Algo já visível se move ou se transforma | `ease-in-out` forte | Transições entre slides, morph, `.sx-reacts` (`cubic-bezier(0.65, 0, 0.35, 1)`) |
| Movimento constante | `linear` | `sx-marquee`, `sx-flow` |
| Troca de cor | `ease` | Classes trocadas por `data-track="class"`, se você der `transition: color` |
| Nunca | `ease-in` em entradas | Começa devagar exatamente no momento em que a plateia está olhando; a mesma duração *parece* mais lenta |
| Nunca | bounce, elástico, overshoot | Entrada de slide não carrega impulso físico; quique parece brinquedo. Veja `physical-motion.md` |

Não use as curvas nativas do CSS (`ease-out`, `ease-in-out`): são fracas. Se precisar de uma curva própria no `<style>` do deck (por exemplo, num `.sx-reacts` com transição sua), use variantes fortes:

```css
:root {
  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);     /* entradas */
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1); /* movimento na tela */
}
.aparelho .peca.sx-reacts { transition-timing-function: var(--ease-in-out); }
```

### Duração

A regra de interface ("abaixo de 300 ms") vale para ferramentas usadas o dia inteiro. Slide é conteúdo explicativo, visto de longe, por gente que não está controlando o ritmo: pode ser mais longo. Mas há teto.

| Elemento | Faixa | Observação |
|---|---|---|
| Painéis do apresentador | 0 ms | Ver §3 |
| Barra de progresso | ~600 ms | Status, não espetáculo |
| Passo que revela apoio (`fade`, `rise`) | 500–800 ms | O padrão do engine é 800 ms |
| Protagonista (`blur`, `words`, `reveal`, `tilt`) | 900–1100 ms | Uma vez por slide |
| Transição entre slides | 700–1200 ms | `fade` 700–900; `zoom`/`cube`/`portal` 1000–1200 |
| Desenho de diagrama (`draw`) | 1200–2200 ms | O traço *é* a explicação |
| Slide inteiro "pronto" | ≤ ~1,5 s | Exceto diagramas desenhando |

Percepção de velocidade importa tanto quanto velocidade real: uma entrada de 700 ms com `ease-out` parece mais rápida que uma de 500 ms com `ease-in`, porque o movimento começa na hora.

### Escalonamento

- Em interface, 30–80 ms entre itens. Em slide, os objetos são maiores e a plateia está longe: `data-gap` de 70 a 180 ms, com intervalos que encolhem (`data-decay` 0,82, nunca 1).
- Escalonamento é decorativo: nunca impede o apresentador de seguir (§5).
- Uma entrada por contêiner: se o card entra, o conteúdo dele já está dentro (`craft.md`).

### Nada nasce do zero

Nada no mundo real aparece do nada. Uma entrada a partir de `scale(0)` parece surgir do vazio.

- Escala de entrada parte de 0,9 ou mais, combinada com opacidade. É o que `zoom` faz (0,9).
- `pop` parte de uma escala menor: reserve-o para objetos pequenos (selos, "vs", nós de diagrama, respostas), em que a diferença absoluta em pixels continua pequena.
- Nunca escreva no `<style>` do deck uma animação própria que comece em `scale(0)`.

### Origem do movimento

Todo elemento escala e gira a partir de um ponto de ancoragem; o padrão é o centro. Quando algo "sai de" outro elemento, a origem tem de ser esse outro elemento.

- Barras crescem a partir da base (`grow` já define `transform-origin`).
- Um mergulho "para dentro" de um detalhe sai do detalhe: `data-portal` no elemento + `data-transition="portal"` no slide seguinte. Não use `zoom` centrado para isso.
- Um zoom de "câmera" por estado (`data-track="--zoom"` num contêiner `.sx-reacts`) precisa de `transform-origin` no ponto que vai ser explicado, definido no `<style>` do deck.
- Modais são a exceção no original e não existem em slides: elementos sem âncora (uma frase de impacto em `sx-center`) escalam do centro.

### Desfoque para disfarçar uma troca imperfeita

Quando um crossfade entre dois estados "parece errado" mesmo depois de ajustar curva e duração, é porque o olho vê dois objetos sobrepostos. Um desfoque leve durante a troca funde os dois em um só movimento.

- No engine: `data-anim="blur"` (entrada), `data-transition="blur"` (troca de assunto), `sx-swap` com filhos em `data-anim="blur"`.
- Em estados próprios (`.sx-reacts`), adicione `filter: blur(2px)` ao estado intermediário em vez de só opacidade.
- Mantenha o desfoque abaixo de 20 px: desfoque pesado custa caro, especialmente no Safari.

### Só `transform` e `opacity` (e, com cuidado, `clip-path` e `filter`)

- Estados por passo (`data-state` + `.sx-reacts`) devem mudar `transform`, `opacity`, `filter` ou `clip-path`, nunca `width`, `height`, `top`, `left`, `margin` ou `padding`. Esses disparam layout e pintura a cada quadro e engasgam no notebook do apresentador ligado ao projetor.
- `data-track` com variável CSS (`--zoom`) num contêiner recalcula o estilo de todos os filhos. Para uma troca por passo isso é irrelevante. Em código que roda a cada quadro (seu próprio `onFrame`, um listener de mouse), escreva `el.style.transform` diretamente, não uma variável no pai.
- `clip-path` é uma ferramenta de animação poderosa: `reveal` e `wipe` já a usam. Uma cortina `inset(0 100% 0 0)` → `inset(0 0 0 0)` vale para revelar uma imagem, um gráfico ou o "depois" de um antes/depois.

## 8. Revisão

### Formato de revisão (obrigatório)

Ao revisar um deck (comando `/slidex:review` ou pedido do usuário), entregue os problemas numa tabela única **Antes | Depois | Por quê**, uma linha por problema, citando o slide:

| Antes | Depois | Por quê |
|---|---|---|
| Slide 4: `<p class="sx-kicker">Mercado</p>` acima do título | Título sozinho; capítulo na marca `sx-chapter` | Rótulo acima de todo título é ruído; o título se sustenta |
| Slide 7: `data-gap="150" data-decay="1"` | `data-gap="150"` (decay padrão 0,82) | Intervalos iguais viram metrônomo |
| Slide 9: estado `aberto` muda `height` | Mesmo estado com `transform: translateY()` | `height` dispara layout a cada quadro |
| Slide 12: `sx-bg-glow` sem motivo | Fundo liso; brilho só na capa, declarado no roteiro | Brilho radial em todo slide é o "visual de IA" |

Nunca escreva "Antes:" e "Depois:" em linhas separadas: a tabela deixa a comparação legível de relance.

### Câmera lenta e quadro a quadro

Muitos defeitos de movimento são invisíveis em velocidade normal. Para revisar um slide com animação importante:

```js
// Playwright: desacelera todas as animações da página para 20%
const cdp = await page.context().newCDPSession(page);
await cdp.send('Animation.enable');
await cdp.send('Animation.setPlaybackRate', { playbackRate: 0.2 });
await page.evaluate(() => Slidex.goto(6));
await page.keyboard.press('ArrowRight');
for (let i = 0; i < 6; i++) { await page.waitForTimeout(400); await page.screenshot({ path: `quadro-${i}.png` }); }
```

O que procurar:
- As cores mudam de forma contínua ou dá para ver dois estados sobrepostos?
- A curva começa e termina suave, ou há tranco?
- O elemento escala a partir do ponto certo?
- Opacidade, posição e desfoque andam juntos ou um termina antes do outro?
- Algum elemento se move sem papel no elenco?

### Olhe em tamanho real

O contact sheet serve para ver ritmo e repetição entre slides. Para julgar um slide, abra o PNG dele: espaço, tracking e peso não se julgam em miniatura.

### Olhos frescos

Revise o deck depois de uma pausa (outra tarefa, outro dia, se houver). Imperfeições que você não via durante a construção aparecem na segunda olhada.

## 9. Folha de cola

| Problema | Solução |
|---|---|
| Números tremem ao contar | `font-variant-numeric: tabular-nums` |
| Título grande parece frouxo | Tracking negativo (−0,02 a −0,045em, conforme o tamanho) |
| Parágrafo cansa | Medida curta (`sx-body` 52ch, `sx-lead` 40ch); melhor ainda, mande para `sx-notes` |
| Passo parece não responder | Tire o `data-delay` do primeiro elemento; garanta mudança visível |
| Foto de rosto achatada | `flex-shrink: 0` e `aspect-ratio` fixo |
| Degradê com borda visível | Paradas extras ao longo de uma curva |
| Troca entre estados parece errada | `filter: blur(2px)` durante a troca, ou `data-anim="blur"` |
| Entrada parece lenta | `ease-out` forte; nunca `ease-in` |
| Zoom sai do lugar errado | `transform-origin` no ponto explicado; `portal` para "entrar" num detalhe |
| Elemento surge do nada | Escala ≥ 0,9 + opacidade (`zoom`); `pop` só em objetos pequenos |
| Data envelhece | Data absoluta + fonte |
| "1 alunos" | Plural correto (`Intl.PluralRules` se o texto vier de dados) |
| Tudo entra junto ou em fila igual | Elenco (`craft.md`), `stagger` com `data-decay` < 1 |
| Animação engasga no projetor | Só `transform`/`opacity`; nada de `width`/`height` em `.sx-reacts` |

## 10. Qual referência ler

| Você está pensando… | Leia |
|---|---|
| "Não sei que cara este deck deve ter" | `slidex-refine/references/learn-taste.md` (referências → direção → variantes) |
| "Como monto este slide?" | `components.md`, depois este arquivo §6 |
| "Estes elementos devem entrar um depois do outro?" | `craft.md` (elenco), `motion.md` |
| "Isto deveria animar?" | Este arquivo §3 |
| "O objeto 3D / o parallax parece duro ou artificial" | `physical-motion.md` |
| "Quero um momento 'uau'" | `cinematic.md`, com o limite de um por seção |
| "O usuário corrigiu a mesma coisa duas vezes" | `slidex-refine/references/learn-taste.md`, modo B |

## Ideias para o engine

- **Desfoque de entrada abaixo de 20 px.** A entrada `blur` usa `blur(24px)`; o original recomenda ficar abaixo de 20 px por custo de renderização (Safari).
- **Escala inicial do `pop`.** Hoje parte de 0,6; o original recomenda 0,9 ou mais em geral. Avaliar 0,8 para manter o caráter de "chegada" com menos salto, ou documentar que `pop` é só para objetos pequenos.
- **Pulso do `sx-pin` com fim.** O anel `sx-ping` repete para sempre. Um pulso que roda 2–3 vezes ao entrar e para atenderia à regra de "ponto pulsante só com motivo".
- **Câmera lenta no QA.** Uma opção `--slowmo 0.2 --frames 6` em `snapshot.mjs` que capture quadros de um slide durante a animação, usando `Animation.setPlaybackRate`.
- **Lint de gosto.** Avisos no `snapshot.mjs` para: `data-decay="1"`, `sx-kicker` imediatamente antes de `sx-title`/`sx-display`, `sx-gradient-text` fora de um número, `sx-bg-glow` em mais de 2 slides, fontes da lista proibida em `--sx-font-*`.
