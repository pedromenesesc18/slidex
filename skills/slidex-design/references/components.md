# Catálogo de componentes Slidex

Todos os tamanhos estão em pixels do canvas (1920×1080). O slide é um flex em coluna, centralizado verticalmente, com `gap` de 40 px e padding de 104/128 px.

## Estrutura do documento

```html
<!doctype html>
<html lang="pt-BR" data-theme="aula">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Título do deck</title>
  <link rel="stylesheet" href="slidex/slidex.css">
  <link rel="stylesheet" href="slidex/themes/aula.css">
  <style>/* ajustes do deck */</style>
</head>
<body>
  <main class="sx-deck" data-transition="fade">
    <section class="sx-slide">…</section>
  </main>
  <script src="slidex/slidex.js"></script>
</body>
</html>
```

Para permitir trocar de tema ao vivo com a tecla **T**: carregue os vários CSS de tema e ponha `data-themes="aula keynote pitch"` no `<html>`.

## Classes do slide (`<section class="sx-slide …">`)

| Classe | Efeito |
|---|---|
| `sx-center` | Centraliza tudo (frases de impacto, números, encerramento) |
| `sx-top` / `sx-bottom` | Alinha conteúdo no topo / base |
| `sx-split` | Duas metades: `.sx-split-content` + `.sx-split-visual` (imagem sangrando até a borda). `sx-reverse` inverte |
| `sx-full-bleed` | Mídia de fundo `.sx-bg-media` + `.sx-overlay` com texto embaixo |
| `sx-bg-accent` | Fundo na cor de acento, texto em `on-accent` — abertura de seção, encerramento |
| `sx-bg-inverse` | Inverte claro/escuro do tema — números de impacto, citações |
| `sx-bg-glow` | Brilho radial nas cores do tema. **Só com motivo** (uma fonte de luz real na cena); o QA marca `[IA] radial-halo` |
| `sx-bg-grid` | Grade com máscara radial. **Só** em superfícies de medida, planta ou mapa; o QA marca `[IA] codex-grid-background` |
| `sx-bg-aurora` | Manchas de cor animadas. **Só com motivo**, no máximo 1× por deck; o QA marca `[IA] radial-halo` |
| `sx-grain` | Textura de grão por cima — dá materialidade a fundos chapados |

Elementos posicionados livremente (ex.: uma esfera decorativa) usam `position:absolute` no `<style>` do deck. Se sangram de propósito para fora do slide, marque com `data-bleed` para o QA não acusar.

## Tipografia

```html
<h1 class="sx-display">Título gigante (capa, seção)</h1>
<h2 class="sx-title">Título de slide em forma de afirmação</h2>
<h3 class="sx-h3">Subtítulo / título de card</h3>
<p class="sx-lead">Frase de apoio, cor atenuada, até ~40 caracteres por linha.</p>
<p class="sx-body">Parágrafo corrido (evite).</p>
```

Modificadores: `sx-muted`, `sx-subtle`, `sx-accent-text`, `sx-mark` (marca-texto que varre a palavra ao entrar), `sx-small`, `sx-mono` (só para código, dados e medidas), `sx-nowrap`. `sx-gradient-text` existe, mas o QA marca `[IA] gradient-text`: no máximo um número de impacto num deck `keynote`, com `data-lint-ignore`.

Cabeçalho padrão de slide de conteúdo: só o título. Contexto vai no título, no lead ou no capítulo.

```html
<div class="sx-head">
  <h2 class="sx-title" data-anim="rise">A junção p-n separa as cargas</h2>
  <p class="sx-lead" data-anim="fade" data-delay="200">Frase de apoio, se for necessária.</p>
</div>
```

### Capítulos (orientação)

```html
<section class="sx-slide sx-bg-accent" data-chapter="Dentro da célula">…abertura da seção…</section>
<section class="sx-slide">…ganha automaticamente a marca “— Dentro da célula” no canto…</section>
<section class="sx-slide" data-no-chapter>…sem a marca neste slide…</section>
<section class="sx-slide" data-chapter="">…encerra as seções (resumo, perguntas)…</section>
```

A abertura com `sx-bg-accent` não repete o próprio nome; uma abertura comum (sem fundo de acento) já mostra a marca.

### Exceções declaradas ao QA

Quando um sinal `[IA]` for intencional, declare no slide (ou no `<html>` para o deck todo) e explique num comentário:

```html
<!-- O halo é o próprio sol da paisagem. -->
<section class="sx-slide" data-lint-ignore="radial-halo dark-glow">…</section>
```

## Grades e colunas

```html
<div class="sx-cols">…2 colunas iguais…</div>
<div class="sx-cols sx-cols-60">…60/40…</div>
<div class="sx-cols sx-cols-40">…40/60…</div>
<div class="sx-grid-2"> / <div class="sx-grid-3"> / <div class="sx-grid-4">
<div class="sx-row">…horizontal, centralizado…</div>
<div class="sx-stack"> / <div class="sx-stack-lg">…vertical…</div>
```

## Componentes

### Card
```html
<div class="sx-card">
  <span class="sx-card-num">01</span>
  <div class="sx-h3">Título curto</div>
  <p>Uma ou duas linhas de explicação.</p>
</div>
```
Opcional: `<div class="sx-icon"><svg>…</svg></div>` (use só quando o ícone acrescenta significado, nunca em todos os cards).

### Pill (selo)
```html
<span class="sx-pill"><span class="sx-dot"></span>Novo</span>
```

### Lista
```html
<ul class="sx-list">…</ul>                <!-- marcador redondo -->
<ol class="sx-list sx-numbered">…</ol>    <!-- 01, 02, 03 -->
<ul class="sx-list sx-check">…</ul>       <!-- ✓ -->
```
Máximo 4 itens, uma linha cada.

### Número de impacto
```html
<section class="sx-slide sx-center sx-bg-inverse">
  <div class="sx-stat"><span class="sx-accent-text" data-anim="count" data-count="173000">173.000</span></div>
  <p class="sx-stat-label">O que o número mede, numa frase que dá escala a ele.</p>
</section>
```
Tamanhos: `sx-stat` (260 px), `sx-stat-md`, `sx-stat-sm`. Contador: `data-count`, `data-decimals`, `data-prefix="R$ "`, `data-suffix="%"`. Escreva o valor final no HTML também (aparece no PDF).

### Processo em passos
```html
<div class="sx-steps">
  <div data-step><span class="sx-step-dot">1</span><h4>Absorção</h4><p>Frase curta.</p></div>
  <div data-step><span class="sx-step-dot">2</span><h4>Separação</h4><p>Frase curta.</p></div>
  …
</div>
```
3 a 5 passos. Conectores são desenhados automaticamente.

### Linha do tempo
```html
<div class="sx-timeline" data-anim="stagger" data-gap="180">
  <div><span class="sx-year">1954</span><p>Evento em uma linha.</p></div>
  …
</div>
```
4 a 6 marcos. Destaque o marco principal com `sx-accent-text` no ano.

### Comparação
```html
<div class="sx-compare">
  <div class="sx-card is-winner">…opção recomendada…</div>
  <div class="sx-vs">vs</div>
  <div class="sx-card">…alternativa…</div>
</div>
```

### Citação
```html
<blockquote class="sx-quote">Frase curta e forte.</blockquote>
<p class="sx-cite"><strong>Nome</strong> · cargo, fonte</p>
```
Só com citação real e atribuível.

### Definição (aula)
```html
<div class="sx-definition">
  <div class="sx-term">Termo<small>Origem, data ou área</small></div>
  <p class="sx-lead">Definição em uma frase, com a <span class="sx-mark">palavra-chave</span> marcada.</p>
</div>
```
O termo fica separado da definição por um filete fino (nada de barra lateral colorida).

### Destaques (aula)
```html
<div class="sx-callout"><strong>Ideia central</strong>Texto.</div>
<div class="sx-callout is-warn"><strong>Cuidado</strong>Erro comum de prova.</div>
```

### Fórmula
```html
<div class="sx-formula"><span class="sx-math">E = h\nu = \dfrac{hc}{\lambda}</span></div>
<dl class="sx-legend"><dt>h</dt><dd>constante de Planck</dd>…</dl>
```
`sx-math` é renderizado com KaTeX (carregado sob demanda). `sx-math sx-inline` para fórmula dentro do texto.

### Pergunta de verificação (aula)
```html
<div class="sx-question">
  <h2 class="sx-title">Pergunta?</h2>
  <div class="sx-options" data-anim="stagger">
    <div class="sx-option"><b>A</b>Alternativa</div>
    <div class="sx-option"><b>B</b>Correta<span class="sx-answer" data-step data-anim="pop"></span></div>
    <div class="sx-option"><b>C</b>Alternativa</div>
    <div class="sx-option"><b>D</b>Alternativa</div>
  </div>
</div>
```
A resposta correta aparece no clique seguinte.

### Gráfico de barras (CSS)
```html
<div class="sx-bars">
  <div class="sx-bar-row">
    <span>Rótulo</span>
    <div class="sx-bar-track"><div class="sx-bar" style="--v:88" data-anim="grow"></div></div>
    <span class="sx-bar-value">22%</span>
  </div>
  … use class="sx-bar is-muted" nas barras que não são o foco …
</div>
```
Colunas verticais: `.sx-columns > div > .sx-col[style="--v:60"] + .sx-col-label`. `--v` vai de 0 a 100 (escala relativa ao maior valor).

### Tabela de dados (projeção)
Para os **números do autor** (doses, valores de referência, comparações célula a célula): HTML de verdade, nunca imagem da tabela nem números redesenhados num gráfico que o autor não fez. Transcreva **célula a célula** e confira contra o original ampliado (o OCR erra dígito e vírgula; `0` cortado vira `Ø`).

```html
<!-- estrutura apenas: os valores vêm do material do autor, célula a célula -->
<table class="sx-table" data-focus="|r3|c4|r3c4">
  <caption>Fonte: p. N do material do autor</caption>
  <thead>
    <tr><th>Grandeza A <span class="sx-unit">unidade</span></th>
        <th class="sx-num">Coluna 1 <span class="sx-unit">unidade</span></th>
        <th class="sx-num">Coluna 2 <span class="sx-unit">unidade</span></th>
        <th class="sx-num">Coluna 3 <span class="sx-unit">unidade</span></th></tr>
  </thead>
  <tbody>
    <tr><th>valor</th><td class="sx-num">valor</td><td class="sx-num">valor</td><td class="sx-num">valor</td></tr>
    …
  </tbody>
</table>
```

- **Tamanhos de projeção:** corpo 30 px (`sx-table-lg` 36 px, `sx-table-sm` 26 px — nunca abaixo de 26), cabeçalho ≥ 26 px com **entrelinha 1,35** (o `th` com 1,15 cai em `tight-leading`), legenda 22 px. Números com algarismos tabulares e à direita (`.sx-num`); **unidade no cabeçalho** (`.sx-unit`, abaixo do nome), não repetida em cada célula. Cabeçalho de linha em `<tbody><th>`.
- **Tamanho máximo:** ~8 linhas × 5 colunas a 30 px num slide. Mais que isso: divida (uma tabela por grupo) ou leve a tabela inteira para o PDF de apoio e mostre no slide só as linhas que a fala usa.
- **Destaque por passo** (`data-focus`, valores separados por `|`, um por passo, como `data-values`): `rN` = linha N do corpo, `cN` = coluna N (contando o cabeçalho de linha e o `colspan`), `rNcM` = uma célula; vários de uma vez com espaço (`r2 r3`); vazio = sem destaque. A tabela ganha `.has-focus` (o resto fica na cor atenuada do tema, **não** em opacidade baixa: continua legível no PDF) e a linha/célula, `.is-focus` (fundo de acento suave + barra à esquerda na linha). Para o PDF mostrar cada destaque, `data-print="passos"` no slide.
- **Linhas que entram por clique:** `<tr data-step>` (entra com `rise`). Para o público comparar, prefira a tabela inteira na tela e o destaque andando.
- Os números são **do autor, literais** (vírgula decimal, `<`, faixas "5–7"): a tabela não arredonda, não converte unidade, não calcula. O que faltar vira pergunta nas notas.

### Mídia
```html
<figure class="sx-media" style="height:640px"><img src="assets/foto.jpg" alt="…"></figure>
<p class="sx-caption">Legenda ou fonte.</p>
```
Slide de foto inteira:
```html
<section class="sx-slide sx-full-bleed">
  <img class="sx-bg-media" src="assets/foto.jpg" alt="">
  <div class="sx-overlay"><h2 class="sx-title">Texto sobre a imagem</h2></div>
</section>
```

### Código
```html
<pre class="sx-code">const x = 1;</pre>
```

### Rodapé (fonte de dados)
```html
<div class="sx-footer"><span>Fonte: IEA, 2024</span><span></span></div>
```

### Notas do apresentador
```html
<aside class="sx-notes">Roteiro do que falar. Pode ser longo.</aside>
```
Tecla **N** mostra durante a apresentação.

### Componentes cinematográficos

Imagem anotada (`sx-annotate`, `sx-box`, `sx-pin`), visor (`sx-hud`), letreiro (`sx-marquee`), palavra gigante (`sx-hero-type` + `sx-subject`), antes/depois (`sx-before-after`), troca de destaque (`sx-swap`), parallax (`sx-parallax` + `sx-layer`) e cena 3D (`sx-scene`) estão documentados com exemplos em `cinematic.md`.

### Inclinação 3D
`data-tilt` (ou `data-tilt="14"` para graus máximos) em cards/imagens: inclinam seguindo o mouse, com reflexo de luz.

### Texto que se ajusta
`data-fit` encolhe a fonte até caber na caixa (útil em títulos vindos de material do usuário). A caixa precisa de largura/altura definidas.
