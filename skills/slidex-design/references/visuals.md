# Visuais: diagramas, gráficos, fórmulas e imagens

Regra de ouro: **o visual precisa mostrar o mecanismo real**, não ser ilustração genérica. Um bom diagrama de aula substitui um parágrafo inteiro.

## Qual visual usar

| O conteúdo é… | Visual |
|---|---|
| Sequência / pipeline | Fluxograma horizontal (SVG) ou `sx-steps` |
| Ciclo (ex.: ciclo da água, PDCA) | Diagrama circular (SVG) |
| Hierarquia / taxonomia | Árvore (SVG) |
| Partes de um todo / anatomia | Imagem/desenho com rótulos e linhas-guia (SVG) |
| Sobreposição de conceitos | Diagrama de Venn (SVG) |
| Comparação de quantidades | `sx-bars` / `sx-columns` |
| Tendência no tempo | Gráfico de linha (SVG com `draw`) |
| Proporção única | `sx-stat` com número grande |
| Fórmula | `sx-formula` + `sx-legend` |
| Produto / tela | Screenshot em `sx-media` com `data-tilt` ou moldura |
| Objeto físico com partes internas | Cena 3D com vista explodida por passo, ou camadas PNG com `data-state` (`cinematic.md`) |
| Detalhes de uma imagem (obra, anatomia, mapa) | Imagem anotada com `sx-box` / `sx-pin` por passo (`cinematic.md`) |

## Diagramas SVG — regras

- Escreva o SVG à mão, inline, com `class="sx-diagram"` e `viewBox` nas **dimensões reais em px do canvas** (ex.: largura útil 1664 = 1920 − 2×128). Assim, 30 px de fonte no SVG = 30 px no slide.
- Use as classes do engine para herdar o tema: `.sx-node` (caixa), `.sx-node.is-accent` (destaque), `.sx-edge` (seta/linha no acento), `.sx-edge.is-muted`, `.sx-label` (30 px), `.sx-label-sm` (22 px, atenuado), `.sx-flow` (fluxo animado).
- Cores sempre via variáveis: `var(--sx-accent)`, `var(--sx-text)`, `var(--sx-surface)`. Nunca cores fixas, exceto para coisas com cor própria (sol amarelo, sangue vermelho).
- Setas: defina um `<marker>` com `stroke="context-stroke"` para herdar a cor da linha. O engine esconde as pontas até a linha terminar de ser desenhada.
- Texto mínimo de 22 px. Rótulos de nó em uma ou duas palavras; explicações vão em legendas `sx-label-sm` ou nas notas.
- Grade de layout: calcule as posições (não chute). Para N nós de largura w numa largura L: gap = (L − N·w)/(N−1), xᵢ = i·(w + gap).
- Animação: nós com `data-anim="stagger" data-stagger="pop"` num `<g>` pai (cada filho `<g>` é um nó); setas num `<g data-anim="draw" data-delay="…">`; legendas e fluxo num `<g data-step>`.

### Template: fluxograma horizontal (5 nós)

```html
<svg class="sx-diagram" viewBox="0 0 1664 360" role="img" aria-label="Descrição do fluxo">
  <defs>
    <marker id="arrow" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="12" markerHeight="12" orient="auto">
      <path d="M1 1 L11 6 L1 11" fill="none" stroke="context-stroke" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </marker>
  </defs>
  <!-- setas: entre x+w de um nó e x do próximo, na altura do centro -->
  <g data-anim="draw" data-delay="900" data-duration="2200">
    <path class="sx-edge" d="M250 110 H 344" marker-end="url(#arrow)"/>
    <!-- … -->
  </g>
  <!-- nós: w=250, gap=103.5 → x = 0, 353.5, 707, 1060.5, 1414 -->
  <g data-anim="stagger" data-stagger="pop" data-gap="160" data-delay="300">
    <g>
      <rect class="sx-node is-accent" x="2" y="20" width="246" height="180" rx="24"/>
      <text class="sx-label" x="125" y="120" text-anchor="middle">Etapa 1</text>
    </g>
    <!-- … -->
  </g>
  <g data-step>
    <text class="sx-label-sm" x="125" y="260" text-anchor="middle">detalhe</text>
    <path class="sx-edge sx-flow" d="M250 110 H 330 M603 110 H 683" stroke-width="8"/>
  </g>
</svg>
```
O exemplo completo está em `examples/energia-solar/index.html` (slide 7).

### Template: ciclo

Centro (cx, cy), raio r, N nós: ângulo θᵢ = −90° + i·360°/N; posição = (cx + r·cos θᵢ, cy + r·sin θᵢ). Conecte nós vizinhos com arcos `A r r 0 0 1 x y` encurtados para não invadir os nós. Coloque o conceito central no meio, com `.sx-node.is-accent`.

### Template: rótulos sobre imagem (anatomia)

Imagem em `<image href="assets/x.png">` dentro do SVG ou `sx-media` com SVG absoluto por cima. Cada rótulo: `<circle r="8">` no ponto + `<path class="sx-edge is-muted">` até o texto. Revele os rótulos um a um com `data-step`.

### Gráfico de linha

Calcule os pontos a partir dos dados reais (escala linear para a área do gráfico). Linha principal em `.sx-edge` com `data-anim="draw"`; eixos e grade em `stroke: var(--sx-border)`; rótulo do último ponto com o valor. Uma série em destaque, demais séries `is-muted`.

## Fórmulas

- `<span class="sx-math">…TeX…</span>` → renderizado com KaTeX (CDN). Funciona offline? Não: sem internet, o TeX bruto aparece. Para aulas offline, gere o bundle com internet antes.
- Fórmula grande: `sx-formula`. Explique cada símbolo com `sx-legend`.
- Derivações: um passo por `data-step`, cada passo em sua linha, destacando com `sx-accent-text` o termo que mudou.

## Ícones

Desenhe ícones simples em SVG inline (traço 3 px, `stroke="currentColor"`, cantos arredondados), dentro de `.sx-icon` ou direto no diagrama. Mantenha um estilo só no deck inteiro. Nada de emojis.

## Imagens

- Prefira imagens que o usuário forneceu; copie para `assets/` e referencie por caminho relativo.
- Para conceitos, prefira **diagramas desenhados em SVG** a fotos genéricas.
- Fotos de banco de imagens só se o usuário pedir, com licença compatível e crédito em `sx-caption`. Nunca faça hotlink de imagens aleatórias.
- Imagens e vídeos gerados por IA (fotografia realista, personagem, produto girando) vêm de ferramentas externas (ex.: Midjourney, Kling, Runway, Veo). Você não gera esses arquivos; você **escreve o prompt** para o usuário gerar e depois integra o resultado. Peça: fundo liso na cor do tema, câmera parada, 3–8 s, sem texto na imagem. Vídeos passam por `scripts/scrub-video.sh` antes de entrar no deck (veja `cinematic.md`).
- Objetos e conceitos 3D que dá para modelar com formas simples (painel, molécula, órbita, sólido geométrico, peças empilhadas) ficam melhores como **cena Three.js procedural**: nítidos, interativos e animáveis por passo, sem depender de arquivo externo.
- Texto sobre foto: sempre com overlay (`sx-full-bleed` já aplica um degradê).
- Screenshot de produto: `sx-media` com `data-tilt` e sombra do tema; recorte para mostrar só a parte relevante.
