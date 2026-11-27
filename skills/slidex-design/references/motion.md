# Motion, builds e transições

O engine anima com a Web Animations API, sem dependências. Toda entrada termina no estado natural do elemento, então o PDF (`?print`) mostra o slide final.

## Princípios

1. **Motion explica.** Use animação para mostrar *ordem* (primeiro isto, depois aquilo), *causa* (isto gera aquilo) e *foco* (olhe aqui). Se a animação não responde a uma dessas perguntas, tire.
2. **Desaceleração.** As curvas do engine já são `ease-out` (rápido no início, assentando suave). Nada de `linear` em entradas.
3. **Curto.** Entradas de 600 a 900 ms. Escalonamento (`data-gap`) de 60 a 150 ms (padrão 90). O slide inteiro deve estar "pronto" em até ~1,5 s, exceto diagramas desenhando.
4. **Um protagonista.** Num slide, só um elemento faz a entrada "grande" (`words`, `blur`, `pop`, `draw`). O resto usa `fade`/`rise`.
5. **Mesma direção.** Elementos relacionados entram do mesmo lado. Comparações podem usar `left` e `right` espelhados.
6. **Um "uau" por seção.** Reserve `cube`, `portal`, morph e as transições de shader (`particulas`, `estilhacar`, `liquido`…) para momentos de virada (abertura, revelação, encerramento) — e só a que diz o que acontece com a ideia.
7. **Acessibilidade.** Com `prefers-reduced-motion`, o engine mostra tudo instantaneamente. Não dependa de animação para transmitir informação.

## Entradas — `data-anim`

| Valor | Uso recomendado |
|---|---|
| `fade` | Legendas, decoração, elementos de apoio |
| `rise` | Padrão para títulos e blocos (sobe 48 px) |
| `drop` | Raro; elementos que "caem" no lugar |
| `left` / `right` | Colunas de comparação, entrada lateral |
| `zoom` | Imagens, fórmulas, cards únicos |
| `pop` | Elementos pequenos que "chegam" (selos, "vs", respostas, nós de diagrama). Sem quique |
| `blur` | Títulos de impacto em capa/encerramento — foco cinematográfico (desfoque de 16 px, dentro do teto de < 20 px do QA) |
| `reveal` | Título que é "desvelado" da esquerda para a direita (abertura de seção) |
| `wipe` | Bloco que sobe de dentro de uma máscara |
| `tilt` | Cartão/imagem que vem deitado em 3D e se levanta |
| `words` | Título que entra palavra por palavra (capa) |
| `stagger` | No **pai**: os filhos entram em sequência. `data-stagger="pop"` muda a entrada dos filhos; `data-gap="120"` o primeiro intervalo; os seguintes encolhem (`data-decay`, padrão 0,82; `1` = uniforme, evite) |
| `draw` | SVG: traços se desenham (fluxogramas, setas, gráficos de linha) |
| `count` | Número sobe de 0 até `data-count` |
| `roll` | Odômetro: cada dígito gira numa roda até o valor (anos, preços, medidas). O engine monta a roda num `span.sx-roll` interno: o elemento pode ser `display: block` (número gigante) sem empilhar os dígitos |
| `grow` | Barras de gráfico crescem (horizontal; vertical dentro de `.sx-columns` ou com `data-axis="y"`) |
| `lock` | Retícula que "trava" no alvo — caixas de detecção (`sx-box`) |
| `tiles` | Mosaico de blocos que se desfaz revelando o conteúdo (num contêiner, não num `<img>`). `data-cols` |
| `css` | A animação é do **seu** CSS: o engine só (re)põe a classe `sx-in` (`.minha.sx-in { animation: queda .6s … }`). Use quando a coreografia é própria (queda, trajetória, várias fases) |

Modificadores: `data-delay="300"` (ms, somado ao atraso automático da transição), `data-duration="1200"`.

Sem `data-delay`, todos os elementos da entrada começam juntos logo após a transição. Encadeie explicitamente: título 0 → apoio 200–350 → visual 400–700.

## Builds (passos por clique) — `data-step`

Elementos com `data-step` ficam escondidos até o apresentador avançar. Cada clique revela o próximo grupo.

- `data-step` sem número = ordem do documento.
- `data-step="2"` em vários elementos = aparecem juntos.
- Filhos com `data-anim` dentro de um step animam quando o step é revelado.
- Voltar (←) esconde o último step; voltar de outro slide mostra o slide completo.

**Armadilha:** passos sem número recebem números depois do maior número explícito do slide. Se você numerou algum passo, numere todos. O engine avisa no `?print` (console e `Slidex.printIssues`, que o `export-pdf` imprime): "o slide mistura data-step numerado (1, 2, 3) e sem número (3): os sem número viram os passos 4–6".

**Armadilha 2:** o engine **cancela as animações do próprio elemento** do passo (inclusive as de CSS) e aplica a entrada dele (`rise` por padrão). Um `@keyframes` posto em `.x.sx-in` no elemento `data-step` some sem erro. Ou anime os **filhos** (`.x.sx-in .peca { animation: … }`), ou declare `data-anim="css"` no elemento do passo.

**Loop com motivo:** um laço infinito (fluxo que corre, pulso de alerta) precisa dizer o que mostra: `data-loop="o pus escoa pelo acesso"`. O `motion-frames` só aceita laço assim. Vale também para **canvas que corre sempre** (a areia da ampulheta, partículas): `<canvas data-loop="a areia escorre o tempo todo">` tira o canvas da conta de duração dos passos (sem o aviso "sem duração declarada" a cada clique).

**Duração de 3D e canvas (o QA não os enxerga):** quem começa movimento num passo declara quanto ele dura — `api.busy(segundos)` na cena, `Slidex.busy(ms)` no canvas. `Slidex.busy(0)` é uma declaração válida ("este passo não move o canvas"). O `motion-frames` lê `Slidex.busyDeclared` (ms do clique até o fim declarado; `null` = ninguém declarou) e `frames … :fim` espera o que falta.

**Apressado (clique no meio de um passo):** canvas e 3D partem do que está **na tela** e levam **todas** as propriedades ao alvo completo do passo novo (`ALVOS[k]`, não só o que o passo k mexe). Animar só as propriedades do passo novo deixa as do anterior congeladas pela metade e saltando depois. Padrão em `receitas/juros-compostos.js`; teste com `frames.mjs … --gap 300`.

No mundo 3D (`templates/world/mundo.js`) o padrão tem três partes: `alvo(tomada, passo)` devolve o valor de **todas** as chaves; os ramos do `onSlide` dão só a **coreografia** (atraso, duração, ordem) de algumas; a **varredura** no fim leva toda chave sem coreografia ao alvo, partindo do que está na tela. Assim um ramo especial que esquece uma chave (a linha da odontometria com atraso de 1,2 s, cancelada pelo clique apressado) não a deixa apagada. No ramo instantâneo (salto, PDF, reduzido) tudo vai ao alvo e `api.busy(0)`.

**Quadros no instante certo (relógio virtual):** `frames.mjs` e `motion-frames.mjs` param o tempo da página no último clique e o avançam em passos exatos de 1/60 s até o instante pedido — CSS/WAAPI, 3D (`onFrame`), canvas (`requestAnimationFrame`, `performance.now`) e timers juntos (`scripts/qa-clock.mjs`). O quadro "900 ms" é o deck em 900 ms, mesmo com a GPU lenta do swiftshader: o 3D não anda em câmera lenta, o "fim" não mostra fantasmas e a captura demorada não muda o instante. O rótulo diz "t = 900 ms após o clique (relógio virtual)". Vídeo continua em tempo real. `frames --real` volta ao modo antigo (o rótulo mostra o intervalo real da captura). Um canvas que mede o tempo por `new Date()` não segue o relógio: use o tempo do `requestAnimationFrame`, `performance.now()` ou `Date.now()`.

**Motor do deck × plugin:** o deck usa a cópia do engine em `slidex/` (feita pelo `new-deck`); se o plugin mudar depois, a cópia fica para trás sem aviso. O engine tem versão (`Slidex.version`, uma data) e `clickthrough`, `export-pdf`, `frames` e `motion-frames` avisam quando o `slidex/` do deck é diferente do `engine/` do plugin (versão e conteúdo), com o comando para atualizar (`cp -r <plugin>/engine/. <deck>/slidex/`). No HTML único, compara a versão embutida.

**Abertura do deck:** a entrada do slide 1 (e a do mundo 3D, `opening: true`) toca ao abrir; o QA a refaz com `Slidex.goto(0, { opening: true })` — `motion-frames <deck> 1 0` e `frames <deck> 1:0:…` medem a abertura, não "voltar do slide 2". Abrir com `#7` ou em `?print`/movimento reduzido vai direto ao estado final.

Passos também podem mudar o **estado** do slide (`data-state`) ou um **valor** (`data-track` + `data-values`): vista explodida, zoom de câmera, vídeo que avança até uma marca, cena 3D que se desmonta. Veja `cinematic.md`.

**Quando usar:** em aulas, sempre que a explicação tem ordem (passos de um processo, partes de uma fórmula, alternativas → resposta). Em pitch, para criar suspense antes de um número. Evite em slides de leitura rápida.

## Transições — `data-transition`

Defina o padrão no `<main class="sx-deck" data-transition="fade">` e sobrescreva por slide. A transição é a do slide **de destino**.

| Valor | Sensação | Quando |
|---|---|---|
| `fade` | Neutra, elegante | Padrão entre slides da mesma seção |
| `slide` | Empurra horizontalmente | Sequências lineares (passo 1 → passo 2) |
| `cover` | Novo slide sobe por cima | Aprofundar um tópico |
| `zoom` | Mergulho com desfoque | Revelar número/frase de impacto, encerramento |
| `blur` | Troca de foco | Mudança de assunto suave |
| `cube` | Rotação 3D de cubo | Abertura de seção (1–2× por deck) |
| `portal` | Mergulho através de um elemento `data-portal` do slide anterior (lente, olho, janela) | Ir "para dentro" de um detalhe (1× por deck) |
| `none` | Corte seco | Antes/depois, comparação instantânea |

`data-transition-duration="1200"` ajusta a duração.

### Transições de shader (WebGL) — o "uau" que explica

Oito transições rodam um shader GLSL entre **imagens** dos dois slides: partículas, estilhaços com profundidade, onda líquida, dobra de papel, túnel com desfoque radial, deslocamento por mapa, glitch, vidro facetado. São as mais fortes do Slidex, e por isso valem a regra mais dura: **o efeito tem de dizer o que acontece com a ideia** na passagem. Se a frase "o slide anterior ___ e vira o próximo" não descreve o conteúdo, use `fade`.

| Valor | O que faz | Quando faz sentido (o efeito explica) | Não use para | Duração | Shader (autor, licença) |
|---|---|---|---|---|---|
| `particulas` | O slide vira poeira levada pelo vento e revela o próximo | Algo se dissolve, evapora, se dispersa, é esquecido, deixa de existir | Trocar de assunto (poeira diz "isto acabou") | 1900 ms | Disintegrate (gre, MIT) |
| `estilhacar` | Racha como vidro a partir de um ponto; os cacos giram em 3D e caem | Fratura, erro, ruptura, mito desmontado, "isso não funciona" | Qualquer coisa positiva ou neutra | 1900 ms | Shatter (lbl, MIT) |
| `liquido` | Uma gota cai num ponto; a onda se espalha e traz o novo slide refratado | Fluxo, irrigação, difusão, contágio, algo que se espalha de um ponto | Sequência lógica sem nada "fluindo" | 1800 ms | WaterDrop (Paweł Płóciennik, MIT) |
| `dobra` | A folha se dobra em 3D como papel e sai voando | Virar a página: novo capítulo, documento, versão, "arquivado" | Continuação do mesmo raciocínio | 1600 ms | PaperFold (gre, MIT) |
| `tunel` | Zoom com desfoque de movimento radial para dentro de um ponto | Aprofundar, entrar no detalhe, acelerar, mergulho em escala | Comparação lado a lado | 1200 ms | CrossZoom (rectalogic, MIT; centro fixo pelo Slidex) |
| `metamorfose` | Deslocamento por mapa de ruído: o slide escorre e vira o outro em manchas | Transformação, mutação, fusão, um estado que vira outro aos poucos | Mudança brusca (use `estilhacar` ou corte) | 1600 ms | do Slidex (inspirado em DisplacementMap, Travis Fischer, MIT) |
| `glitch` | Faixas e cores deslocadas, como sinal com interferência | Falha de sistema, dado corrompido, ruído, desinformação. Curto e raro | Qualquer erro "humano" (é tecnológico) | 900 ms | GlitchBands (Yoni Maltsman, MIT) |
| `vidro` | A imagem se parte em facetas de vidro que giram e mostram o próximo | Ver por outro ângulo, perspectivas, reflexão, "a mesma coisa vista de outro lado" | Revelação de número (use `zoom`) | 1700 ms | FacetedGlass (gre, MIT) |

**Regras de uso**
- **Um por seção, no máximo** — como `cube`/`portal`. Dois shaders seguidos viram vinheta de TV.
- A transição é da **fronteira**: fica no slide de destino (como as outras). **Voltar** toca a mesma ao contrário (os cacos voltam a se juntar, a poeira volta a ser texto).
- **Ponto do efeito:** em `estilhacar` (impacto), `liquido` (gota) e `tunel` (centro do zoom), o ponto é o elemento `data-portal` do slide que sai; se ele não tiver, o do slide que entra; sem nenhum, o centro. Ponha o `data-portal` no que se quebra, no lugar onde a gota cai, no detalhe onde se mergulha.
- **O slide chega inteiro:** o shader traz o estado do passo 0 já montado; as entradas (`data-anim`) desse slide não tocam de novo por cima (os `data-step` seguem normais, por clique). Se a coreografia de entrada é o ponto do slide, use uma transição CSS.
- `data-transition-duration` no slide muda a duração (o `data-transition-duration` do `<main>` vale só para as CSS).

**Como funciona (para não estranhar)**
- O engine fotografa os slides (DOM → SVG `foreignObject` → canvas, com fontes, imagens e canvas/3D embutidos) **na resolução da tela** (pixels do aparelho, até 4096 px de largura) e **antes do clique**: enquanto você fala, ele prepara o slide atual, o próximo (passo 0) e o anterior (último passo). No clique, o DOM já troca por baixo de um canvas WebGL; no último quadro o canvas some e o que fica é o slide de verdade (sem salto). Conteúdo que se mexe (3D, canvas, vídeo) ganha um fundido curto nas pontas.
- **Cai para `fade`** (nunca trava o clique) quando: movimento reduzido; sem WebGL; a foto ainda não está pronta (clique apressado: com GPU forte a foto leva dezenas de ms; no swiftshader do QA, 50–250 ms em 1080p); o par usa o mundo 3D (`data-world`: o voo de câmera já é a transição) ou morph; o salto não é para o vizinho (visão geral, Home/End). No `?print` não há transição nenhuma.
- **Deck aberto da pasta (`file://`):** o Chrome não deixa a página ler os pixels de imagens locais (`<img>`, `background-image`), nem de iframes e canvas com imagem de fora. Num slide assim a transição de shader vira `fade` e o console avisa. **No HTML único (`bundle.mjs`) tudo vai embutido e funciona**; servido por http também. As fontes do Google (temas) são embutidas na foto se houver internet; offline, a página e a foto usam a mesma fonte de reserva.
- **QA:** `Slidex.glStatus()` diz se há WebGL, quais fotos estão prontas e o que cada troca de slide fez (`log`: `gl`, ou `fade` com o motivo). `Slidex.glSnapshot(i, passo)` devolve a foto que a transição usaria (compare com o slide). Nos quadros, use `frames.mjs … --gap 2500`: no swiftshader a foto do slide anterior precisa de tempo depois da chegada (com `--gap 1500` e transições de 1,6 s o clique cai no meio da anterior e vira `fade`, que é o comportamento certo do apressado). `--gap 300` testa o apressado: tudo em `fade`, sem fantasma.

## Morph (estilo "Magic Move")

Elementos com o mesmo `data-morph="id"` em **slides consecutivos** voam da posição/tamanho antigo para o novo, enquanto o resto faz crossfade. Funciona em ambos os sentidos.

```html
<section class="sx-slide">
  <div class="logo-big" data-morph="logo"></div>
  <h1 class="sx-display">Produto X</h1>
</section>
<section class="sx-slide">
  <div class="logo-small" data-morph="logo"></div>
  <h2 class="sx-title">Por que agora?</h2>
</section>
```

Boas práticas:
- Ideal para formas, imagens, ícones, números e cards. Em texto, mantenha proporções parecidas (o texto escala junto).
- Não coloque o elemento morph dentro de um pai com `data-anim`.
- Use para continuidade: um gráfico que "abre" em detalhe, um item da agenda que vira título da seção, um produto que gira para mostrar outra face.

## Elenco de cada slide

Antes de pôr `data-anim`, decida os papéis (detalhes em `craft.md`):

| Papel | Tratamento | Exemplo |
|---|---|---|
| Protagonista | Entra primeiro, com o movimento maior (`rise`, `blur`, `words`, `draw`, `roll`) | Título de capa, número, diagrama |
| Apoio | Depois e com movimento menor (`rise` curto, `fade`) | Legenda, lead, rótulos |
| Decoração | Só `fade`, ou nada | Pílulas, divisores, fundos |
| Estático | Sem animação | Contêineres cujo conteúdo anima |

## Fundos vivos

- `sx-bg-aurora`: manchas de cor em movimento lento. Só com motivo e no máximo uma vez por deck (o QA marca `[IA] radial-halo`).
- `sx-parallax` + `data-depth`: camadas que reagem ao mouse e derivam sozinhas (veja `cinematic.md`).
- `sx-marquee`: faixa de texto correndo em loop. Esconde metade do conteúdo a cada instante: só para faixa de especificações num lançamento (o QA marca `[IA] marquee`).
- `sx-diagram .sx-flow`: tracejado em movimento contínuo sobre um caminho, para mostrar fluxo (energia, dados, dinheiro).
- `sx-mark`: marca-texto que varre a palavra ao entrar.

## Receitas de coreografia

**Capa**
```html
<h1 class="sx-display" data-anim="words">Título em palavras</h1>
<p class="sx-lead" data-anim="rise" data-delay="700">Promessa em uma frase.</p>
```

**Abertura de seção**: `sx-bg-accent` + `data-transition="cube"` (ou `zoom`) + título com `data-anim="reveal"`.

**Revelação de número**: `sx-bg-inverse` + `data-transition="zoom"` + `count` + legenda com `rise` e `data-delay="900"`.

**Fluxograma**: nós com `stagger` + `pop`, setas com `draw` atrasadas (`data-delay` ≥ 600), legendas e fluxo animado num `data-step`.

**Comparação**: cartões com `left`/`right`, "vs" com `pop` e atraso, vencedor com `is-winner`.
