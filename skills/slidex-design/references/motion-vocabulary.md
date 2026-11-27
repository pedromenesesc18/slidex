> Adaptado para slides a partir das **skills de Emil Kowalski** (`animation-vocabulary`), © Emil Kowalski, MIT — https://github.com/emilkowalski/skills. Modificado: traduzido para o português e reescrito para apresentações Slidex (coluna "No Slidex" e termos de slides acrescentados).

# Vocabulário de motion

Glossário para transformar uma descrição vaga ("aquela coisa que pula quando aparece", "o slide que vira como um cubo") no termo exato e no jeito Slidex de fazer. Serve para três coisas: entender o pedido do usuário, escrever pedidos e planos precisos (`slidex-refine/references/animate.md`, `motion-review.md`) e não inventar nomes.

## Como usar

1. **Leia a intenção, não a palavra.** O usuário descreve o que *vê* ou *sente* ("mola", "desliza para fora", "se desenha sozinho"). Mapeie a sensação para o glossário.
2. **Responda com o termo primeiro**, no formato:

   ```
   **Escalonamento** (stagger) — Animar vários itens um depois do outro, com um pequeno atraso entre eles, criando uma cascata. No Slidex: data-anim="stagger" no pai.
   ```

3. **Se mais de um termo serve**, dê o melhor primeiro e 1–2 alternativas com uma linha sobre a diferença (veja "Pares que se confundem").
4. **Se nada bate exatamente**, diga o termo mais próximo e que é uma aproximação, ou descreva com as palavras do glossário ("é um *escalonamento* de entradas *scale in*").
5. **Fique dentro do glossário.** Se o termo não está aqui, diga isso em vez de inventar.
6. **Curto.** Uma pergunta de nome quer um nome. Expanda só se pedirem.

Na coluna "No Slidex", "não se aplica" quer dizer que o conceito depende de algo que uma apresentação não tem (hover da plateia, arrastar, rolagem, carregamento). Quando há um equivalente de slide, ele aparece no lugar.

## Entradas e saídas — como os elementos aparecem e somem

| Termo | Inglês | Definição | No Slidex |
|---|---|---|---|
| Aparecer / sumir (fade) | Fade in / Fade out | O elemento aparece ou some mudando a opacidade | `data-anim="fade"`. Sumir no meio do slide: `data-state` + CSS de `opacity` |
| Deslizar para dentro | Slide in | O elemento entra deslizando de fora da tela (esquerda, direita, cima ou baixo) | `rise`/`drop` (48 px), `left`/`right` (72 px): deslocamentos curtos, não de fora da tela. De fora da área: `data-state` + `translateX(100%)` em CSS (receita 4 de `animate.md`). Entre slides: `data-transition="slide"` |
| Crescer ao aparecer | Scale in | O elemento cresce de menor até o tamanho final ao aparecer, quase sempre junto com um fade | `data-anim="zoom"` (de 0,9) |
| Chegada com quique | Pop in | O elemento aparece com um leve overshoot, como se quicasse para o lugar | O `pop` do Slidex é um *scale in* de 0,6 **sem** overshoot (decisão do engine: nada quica). Só para objetos pequenos |
| Revelação | Reveal | O conteúdo é descoberto aos poucos, em geral animando um clip-path ou uma máscara | `reveal` (esquerda → direita), `wipe` (sobe de dentro da máscara), `tiles` (mosaico) |
| Entrada / saída | Enter / Exit | A animação que um elemento faz quando é adicionado à tela ou removido dela | Entrada: `data-anim`. Saída por elemento não existe: o slide sai inteiro na transição e ← esconde o passo na hora |

## Sequência e tempo — coordenar vários elementos ou momentos

| Termo | Inglês | Definição | No Slidex |
|---|---|---|---|
| Quadros-chave | Keyframes | Pontos definidos de uma animação (0%, 50%, 100%) entre os quais o navegador preenche o resto | `ENTRANCES` no engine; `@keyframes` no `<style>` do deck |
| Interpolação | Interpolation / Tween | Gerar todos os quadros intermediários entre um valor inicial e um final, para o movimento ser contínuo | Feita pelo navegador (WAAPI). `data-track` + `.sx-reacts` interpola entre os valores de cada passo |
| Escalonamento | Stagger | Animar vários itens um depois do outro, com um pequeno atraso entre eles, criando uma cascata | `data-anim="stagger"` no pai + `data-gap` (1º intervalo) + `data-decay` (0,82: os intervalos encolhem). `words` para palavras |
| Orquestração | Orchestration | Cronometrar várias animações de propósito para que pareçam um único movimento coordenado | Papéis (protagonista, apoio, decoração, estático) + `data-delay` explícitos + passos |
| Atraso | Delay | Tempo antes de a animação começar | `data-delay="ms"`, somado ao início automático (45% da transição) |
| Duração | Duration | Quanto tempo a animação leva | `data-duration="ms"`; entre slides, `data-transition-duration` |
| Modo de preenchimento | Fill mode | Se o elemento mantém os estilos do primeiro ou do último quadro antes de a animação começar ou depois de terminar (ex.: forwards) | O engine usa `backwards` (estado inicial durante o atraso) e termina no estado natural do elemento, que é o que o PDF mostra. Em CSS própria, `both` |
| Animação em degraus | Stepped animation | Uma animação dividida em passos discretos, como um cronômetro regressivo | Função `steps(n)` em CSS própria. Não confunda com os passos (`data-step`) do Slidex, que são cliques |

## Movimento e transformações — mudar posição, tamanho ou ângulo

| Termo | Inglês | Definição | No Slidex |
|---|---|---|---|
| Translação | Translate | Mover um elemento no eixo X ou Y | `rise`, `drop`, `left`, `right`; `data-state` + `translate` em CSS |
| Escala | Scale | Deixar um elemento maior ou menor | `zoom`, `pop`, `lock` (de 1,35 para 1), `grow` (`scaleX`/`scaleY`); câmera com `data-track="--zoom"` |
| Rotação | Rotate | Girar um elemento em torno de um ponto | `data-state` + `rotate` em CSS; cena 3D |
| Cisalhamento | Skew | Inclinar um elemento no eixo X ou Y, tirando-o da forma retangular | Não há entrada; evite (distorce texto à distância) |
| Inclinação 3D / virada | 3D tilt / Flip | Girar no espaço 3D (rotateX / rotateY) para dar profundidade | `tilt` (deitado 28° que se levanta), `data-tilt` (segue o mouse), transição `cube` |
| Perspectiva | Perspective | Quão forte o efeito 3D parece: um valor menor exagera a profundidade, como se o observador estivesse mais perto | `tilt` usa `perspective(1400px)`; `cube` gira em torno de `translateZ(±960px)` |
| Origem da transformação | Transform origin | O ponto de ancoragem a partir do qual uma escala cresce ou uma rotação gira | `transform-origin` no CSS do elemento: `zoom` e `pop` respeitam. `grow` define a sua (base ou esquerda) |
| Animação com origem no gatilho | Origin-aware animation | O elemento sai do seu gatilho, como um popover que cresce do botão que o abriu, em vez do próprio centro (o padrão do CSS) | Balão que nasce do pino ou da parte do diagrama: `zoom` + `transform-origin` no canto que aponta para a âncora |

## Transições entre estados — ligar um estado, vista ou elemento a outro

| Termo | Inglês | Definição | No Slidex |
|---|---|---|---|
| Fusão cruzada | Crossfade | Um elemento some enquanto outro aparece, no mesmo lugar | Transição `fade` (padrão); `sx-swap` com `blur`/`fade` |
| Transição de continuidade | Continuity transition | Uma mudança que mantém o usuário orientado ligando visualmente o antes e o depois. Ex.: o mesmo retângulo ficando maior e menor | `data-morph`; câmera com `data-track`; vista explodida com `data-state` + `.sx-reacts` |
| Metamorfose | Morph | Uma forma se transforma suavemente em outra forma, ex.: Dynamic Island | `data-morph` move, redimensiona e interpola a forma da caixa (raio, fundo, borda, sombra, cor): o círculo vira card, o número vira barra; o conteúdo das duas pontas se mistura sem esticar. Forma que vira outra forma ponto a ponto (path SVG): não há |
| Transição de elemento compartilhado | Shared element transition | Um elemento viaja e se transforma de uma posição para outra, como uma miniatura que se expande num card | `data-morph="id"` em slides vizinhos: é exatamente isto (o "Magic Move"), com trajetória em arco (`data-morph-curve`), escalonamento entre pares e `data-morph-from` para slides não consecutivos |
| Animação de layout | Layout animation | Quando o tamanho ou a posição de um elemento muda, ele anima até o novo lugar em vez de saltar | Não se aplica (o layout de um slide é fixo). Equivalente: `data-state` com `transform` |
| Sanfona / recolher | Accordion / Collapse | Uma seção expande e recolhe a altura suavemente para mostrar ou esconder conteúdo | Não se aplica. Reserve o espaço no layout e revele com `data-step` + `wipe` |
| Transição com direção | Direction-aware transition | O conteúdo desliza para um lado ao avançar e para o outro ao voltar, dando sentido de direção à navegação | `slide`, `cover`, `cube` e `portal` invertem sozinhos com ← |

## Rolagem — movimento ligado à rolagem ou à navegação entre vistas

| Termo | Inglês | Definição | No Slidex |
|---|---|---|---|
| Revelação na rolagem | Scroll reveal | Elementos aparecem ou deslizam para o lugar ao entrar na área visível | Não se aplica. Equivalente: a entrada ao chegar no slide (`data-anim`), uma vez só |
| Animação guiada pela rolagem | Scroll-driven animation | Uma animação cujo progresso está amarrado diretamente à posição da rolagem | Não se aplica. Equivalentes: valor por passo (`data-track`), vídeo guiado pelo mouse (`data-scrub="pointer"`) |
| Paralaxe | Parallax | Fundo e primeiro plano se movem em velocidades diferentes durante a rolagem, criando profundidade | `.sx-parallax` + `data-depth`, guiado pelo **mouse** (e por uma deriva lenta quando parado). Desliga com movimento reduzido |
| Transição de página | Page transition | Uma animação que toca ao navegar de uma página ou rota para outra | `data-transition` (fade, slide, cover, zoom, blur, cube, portal, none) |
| Transição de vista | View transition | O navegador transforma um estado ou página em outro, ligando elementos compartilhados | `data-transition` + `data-morph` (o engine faz com WAAPI, não com a View Transitions API) |

## Feedback e interação — responder às ações do usuário

| Termo | Inglês | Definição | No Slidex |
|---|---|---|---|
| Efeito de hover | Hover effect | Mudança visual quando o cursor passa sobre um elemento | Não se aplica (a plateia não passa o mouse). Exceção ao vivo: `data-tilt` |
| Feedback de toque | Press / Tap feedback | Uma leve redução de escala quando o elemento é clicado, para parecer físico | Não se aplica. O "feedback" do apresentador é o slide responder no mesmo quadro |
| Segurar para confirmar | Hold to confirm | Um efeito de progresso que enche enquanto o usuário segura um botão | Não se aplica |
| Arrastar | Drag | Mover um elemento agarrando-o, muitas vezes com impulso ao soltar | Não se aplica, exceto cena 3D manipulável ao vivo (`physical-motion.md`) |
| Arrastar para reordenar | Drag to reorder | Arrastar itens de uma lista para reorganizá-los, enquanto os outros abrem espaço | Não se aplica |
| Deslizar para dispensar | Swipe to dismiss | Arrastar um elemento para fora da tela para fechá-lo, como uma gaveta ou um toast | Não se aplica. Em tela de toque, deslizar navega entre slides |
| Elástico | Rubber-banding | Resistência e retorno quando se arrasta além de um limite (a sensação do overscroll do iOS) | Só em cena 3D manipulável (limite de giro ou zoom) |
| Tremida | Shake / Wiggle | Uma vibração rápida de um lado para o outro sinalizando erro ou entrada rejeitada | Evite. Para "resposta errada" num quiz, use cor e ícone, não tremor |
| Onda de toque | Ripple | Um círculo que se expande a partir do ponto do toque, confirmando o clique | Não se aplica |

## Curvas de aceleração (easing) — como a velocidade muda ao longo da animação

| Termo | Inglês | Definição | No Slidex |
|---|---|---|---|
| Curva de aceleração | Easing | O ritmo com que uma animação acelera ou desacelera | `EASE` no engine; não é configurável por elemento nas entradas |
| Desaceleração | Ease-out | Começa rápido, termina devagar. O padrão para a maior parte da interface e para tudo que responde ao usuário | `EASE.out` = `cubic-bezier(0.16, 1, 0.3, 1)`: todas as entradas |
| Aceleração | Ease-in | Começa devagar, termina rápido. Em geral evitada; pode parecer arrastada | Nunca em entradas. Não existe no engine |
| Aceleração e desaceleração | Ease-in-out | Devagar, rápido, devagar. Boa para elementos que já estão na tela indo de A para B | `EASE.inOut` = `cubic-bezier(0.65, 0, 0.35, 1)`: transições, morph, `draw`, `.sx-reacts` |
| Linear | Linear | Velocidade constante. Evite em interface; reserve para spinners ou letreiros | `sx-marquee`, `sx-flow` |
| Curva cúbica | Cubic-bezier | Uma curva de aceleração personalizada, definida para controle preciso | Em CSS própria (`transition`, `@keyframes`); valores em `animate.md` |
| Curva assimétrica | Asymmetric easing | Uma curva que acelera e desacelera em ritmos diferentes. Parece mais viva que uma simétrica | `EASE.out` (chegada longa); `portal` = `cubic-bezier(0.7, 0, 0.2, 1)` |

## Molas — movimento físico como alternativa à duração fixa

| Termo | Inglês | Definição | No Slidex |
|---|---|---|---|
| Mola | Spring | Movimento guiado por física (tensão, massa, amortecimento) em vez de uma duração definida | Só em cenas 3D (`onFrame`): `spring()` de `physical-motion.md`. Entradas e transições não usam molas |
| Rigidez / tensão | Stiffness / Tension | Quão forte a mola puxa para o alvo. Maior parece mais ágil | Derivada da resposta: `k = (2π / resposta)²` |
| Amortecimento | Damping | Quão rápido a mola assenta. Menos amortecimento = mais quique e oscilação | Fração 1,0 (sem quique) em tudo que um passo dispara; 0,8 só após um arremesso real |
| Massa | Mass | Quão pesado o elemento animado parece. Mais massa = mais lento e arrastado | Massa 1 no auxiliar; para "peso", aumente a resposta (0,5–0,8 s) |
| Quique | Bounce | Uma mola que passa do alvo e assenta, acrescentando um tom brincalhão | Proibido por padrão (decisão Slidex); só com momento real |
| Duração percebida | Perceptual duration | Quanto tempo uma mola leva para *parecer* terminada, embora continue micro-assentando por baixo | Use para calcular o orçamento de um passo com cena 3D |
| Impulso | Momentum | Movimento que carrega velocidade, sobretudo depois de um arrasto ou de uma interrupção | Só em cena manipulável ao vivo |
| Velocidade | Velocity | Quão rápido e em que direção um elemento se move. Uma mola a carrega para a próxima animação quando interrompida, então um elemento arremessado mantém a rapidez | A mola das cenas guarda `velocity`: voltar um passo no meio do movimento não bate num muro |
| Animação interrompível | Interruptible animation | Uma animação que pode ser redirecionada suavemente no meio do caminho em vez de terminar primeiro | `.sx-reacts` e CSS de estado retomam do valor atual; vídeo parte do quadro atual; cenas mudam só o alvo. Transições de slide são finalizadas ao clicar de novo |

## Loops e movimento ambiente — animações que rodam sozinhas

| Termo | Inglês | Definição | No Slidex |
|---|---|---|---|
| Letreiro | Marquee | Texto ou conteúdo que corre continuamente em loop | `.sx-marquee` (precisa de motivo declarado; parado no PDF) |
| Loop | Loop | Uma animação que se repete, um número de vezes ou infinitamente | `sx-flow`, `sx-marquee`, `sx-bg-aurora`, pulso de `.sx-pin.is-live`. Todos precisam de motivo |
| Vaivém | Alternate (yoyo) | Um loop que vai para frente e volta a cada ciclo, em vez de saltar de volta ao início | `sx-bg-aurora` (18 s e 22 s, `alternate`) |
| Órbita | Orbit | Um elemento circulando em torno de outro num caminho contínuo | Cena 3D ou `@keyframes` de rotação em CSS própria; só com motivo (modelo atômico, sistema solar) |
| Pulso | Pulse | Uma mudança repetida e suave de escala ou opacidade para chamar atenção | `.sx-pin.is-live` (só dado de fato ao vivo) |
| Flutuação | Float | Uma deriva contínua e suave para cima e para baixo que faz um elemento parado parecer vivo e sem peso | Deriva ociosa do parallax. Evite em slides de leitura |
| Animação ociosa | Idle animation | Movimento sutil que toca enquanto o elemento só está ali, esperando interação | Deriva do parallax depois de 2,5 s sem mouse; rotação lenta de cena 3D. Pare com movimento reduzido |

## Polimento e efeitos — os toques que separam o bom do ótimo

| Termo | Inglês | Definição | No Slidex |
|---|---|---|---|
| Desfoque | Blur | Um filtro de desfoque usado para suavizar um elemento ou mascarar pequenas imperfeições | Entrada `blur` (20 px), transições `zoom` (8 px) e `blur` (30 px). Animado: abaixo de 20 px |
| Recorte | Clip-path | Recortar um elemento numa forma, usado para revelações, máscaras e comparadores antes/depois | `reveal`, `wipe`, `portal`, `.sx-before-after` |
| Máscara | Mask | Esconder ou mostrar partes de um elemento com uma forma ou gradiente, como o clip-path, mas com bordas suaves que podem esmaecer | Bordas do `.sx-marquee` (`mask-image`); máscara animada não há |
| Comparador antes/depois | Before / after slider | Um divisor arrastável que varre entre duas imagens sobrepostas para compará-las | `.sx-before-after`: cortina por passo (`reveal`), não arrastável |
| Desenho de linha | Line drawing | Um caminho SVG que se desenha, como uma caneta invisível traçando | `data-anim="draw"` |
| Metamorfose de texto | Text morph | Texto que anima caractere a caractere quando muda, chamando atenção para o novo valor | Não há. Para números: `count`, `roll` |
| Esqueleto / brilho | Skeleton / Shimmer | Um marcador de lugar com um brilho em movimento, mostrado enquanto o conteúdo carrega | Não se aplica (nada carrega durante a apresentação) |
| Contador de números | Number ticker | Dígitos rolando ou contando até um valor | `count` (sobe até `data-count`) e `roll` (odômetro) |
| Algarismos tabulares | Tabular numbers | Dígitos de largura fixa, para os números não dançarem enquanto mudam. Essencial em contadores, cronômetros e tickers | `font-variant-numeric: tabular-nums` (ou `sx-mono`) em todo `count` |
| Máquina de escrever | Typewriter | Texto aparecendo um caractere por vez, como se estivesse sendo digitado | Não há; evite (lento de ler à distância). Use `words` em títulos curtos |

## Desempenho — o que mantém o motion liso em vez de engasgado

| Termo | Inglês | Definição | No Slidex |
|---|---|---|---|
| Taxa de quadros | Frame rate (FPS) | Quadros desenhados por segundo. 60 fps é a base do movimento fluido; 120 fps em telas novas | Orçamento: 16,7 ms (60 Hz), 8 ms (120 Hz) por quadro |
| Engasgo | Jank | Travada visível quando o navegador perde quadros por não dar conta da animação | Projetor 4K + blur em tela cheia é a causa mais comum num deck |
| Quadro perdido | Dropped frame | Um quadro que perdeu o prazo de ser desenhado, causando um pequeno solavanco | Medida em `motion-review.md` (desempenho) |
| Composição | Compositing | Deixar a GPU mover ou esmaecer um elemento na própria camada, sem refazer layout nem pintura | Entradas e transições do engine em `transform`/`opacity` |
| Aviso de mudança | will-change | Uma dica CSS de que o elemento vai animar, para o navegador promovê-lo a uma camada própria antes | O parallax já usa. Acrescente só depois de ver um pulo de 1 px ou medir quadros perdidos |
| Disputa de layout | Layout thrashing | Ler o layout (`offsetHeight`, `getBoundingClientRect`) logo depois de escrever estilos, várias vezes, forçando o navegador a recalcular o layout de forma síncrona a cada vez | O morph lê as posições uma vez antes de animar. Em scripts próprios, leia tudo primeiro, escreva depois |

## Princípios — conceitos que orientam quando e como animar

| Termo | Inglês | Definição | No Slidex |
|---|---|---|---|
| Animação com propósito | Purposeful animation | O motion deve cumprir uma função (orientar, dar feedback, mostrar relações), não só decorar | "Motion explica": ordem, causa, foco, continuidade, estado |
| Antecipação | Anticipation | Um pequeno recuo na direção oposta antes de um movimento, insinuando o que vai acontecer | Não use em entradas (atrasa a chegada) |
| Continuação | Follow-through | Partes de um elemento continuam se movendo e assentam um pouco depois que o movimento principal para, dando peso | Acentos que pousam no fim do protagonista; em cena 3D, peças com respostas ligeiramente diferentes |
| Comprimir e esticar | Squash & stretch | Deformar um elemento enquanto se move para transmitir peso, velocidade e flexibilidade | Não se aplica a texto e dados; só em ilustração ou cena |
| Desempenho percebido | Perceived performance | A animação certa faz a interface parecer mais rápida, mesmo quando não é | As entradas começam a 45% da transição: o conteúdo chega antes de o slide anterior sumir |
| Frequência de uso | Frequency of use | Quanto mais vezes o usuário vê uma animação, mais curta e sutil ela deve ser | Padrão repetido em todo slide: quase imperceptível. Capa e aberturas: orçamento de deleite |
| Consistência espacial | Spatial consistency | Animar de modo que o elemento mantenha identidade e posição entre estados, para o usuário nunca perder de vista para onde as coisas foram | `data-morph`, transições com direção, saída pelo mesmo caminho da entrada |
| Aceleração por hardware | Hardware acceleration | Animar transform e opacity deixa a GPU manter o movimento liso | Ver composição |
| Movimento reduzido | Reduced motion | Respeitar a preferência `prefers-reduced-motion` do usuário, suavizando ou removendo o motion | Transições viram crossfade de 200 ms; entradas mostram o estado final; parallax e vídeo guiado param; cenas recebem `reduced` |

## Termos de slides (fora do glossário original)

| Termo | Definição | No Slidex |
|---|---|---|
| Build / passo | Parte do slide que aparece num clique do apresentador | `data-step` (mesmo número = juntos) |
| Magic Move | Nome do Keynote para a transição de elemento compartilhado entre slides | `data-morph` |
| Portal | Mergulho através de um elemento do slide atual; o próximo se abre de dentro dele | `data-portal` + `data-transition="portal"` |
| Vista explodida | As peças de um objeto se afastam para mostrar a montagem | `data-state` + `.sx-reacts`, ou cena 3D com `onStep` |
| Trilha | Um valor que muda a cada passo (zoom, tempo de vídeo, classe) | `data-track` + `data-values` |
| Vídeo guiado (scrub) | O tempo do vídeo segue o mouse ou para numa marca a cada passo | `data-scrub="pointer"`; `data-track="currentTime"` |
| Retícula | Caixa que "trava" no alvo, como num visor de detecção | `data-anim="lock"` em `.sx-box` |
| Mosaico | A imagem surge com blocos que se desfazem | `data-anim="tiles"` |
| Elenco | Papel de cada elemento que se move: protagonista, apoio, decoração, estático | Decidido antes de qualquer `data-delay` (`animate.md`) |
| Assentar | O instante em que o slide para de se mover | `0,45 × transição + maior (atraso + duração)`; rotina ≤ 1,5 s |

## Pares que se confundem

| Par | Diferença |
|---|---|
| *Clip-path* × *Máscara* | Clip-path corta com borda dura (o Slidex usa); máscara tem borda suave que esmaece |
| *Pop in* × *Bounce* | Pop in é a entrada com leve passada do alvo; bounce é a propriedade da mola que passa e volta. No Slidex, nenhum dos dois: `pop` é só escala |
| *Shared element transition* × *Layout animation* | O elemento compartilhado atravessa vistas diferentes (`data-morph` entre slides); a animação de layout acontece dentro da mesma vista quando o layout muda (não se aplica) |
| *Morph* × *Crossfade* × *Shared element* | Morph: a forma vira outra; crossfade: um some enquanto o outro aparece no mesmo lugar; elemento compartilhado: o mesmo objeto viaja e muda de tamanho |
| *Scale in* × *Pop in* | Scale in cresce e assenta (`zoom`); pop in passa do tamanho e volta (não existe no Slidex) |
| *Ease-out* × *Ease-in-out* | Ease-out para o que entra ou sai; ease-in-out para o que já está na tela e vai de A para B |
| *Parallax* × *Scroll-driven animation* | Parallax são camadas em velocidades diferentes; scroll-driven é qualquer progresso amarrado à rolagem. No Slidex, parallax segue o mouse e o "progresso" segue os passos |
| *Stagger* × *Orchestration* | Stagger é o atraso entre itens de um grupo; orquestração é o desenho do conjunto (papéis, relações, sincronia) |
| *Passo* (Slidex) × *Stepped animation* | Passo é um clique do apresentador; stepped animation é uma função de tempo em degraus (`steps()`) |

## Ideias para o engine

Termos do glossário que hoje não têm equivalente e caberiam em slides:

- **Morph de forma SVG** (`data-morph-path`): interpolar o atributo `d` entre dois caminhos com o mesmo número de pontos (ícone que vira outro, gráfico de linha que muda de série).
- **Metamorfose de texto** (`data-anim="swap-text"` num passo): trocar um rótulo letra a letra, com o novo valor entrando de baixo em 300 ms, para "antes → depois" num número com texto.
- **Saída por elemento** (`data-out="n"`): sumir num passo com saída de 300 ms, completando o par *Enter / Exit*.
- **Curva por elemento** (`data-ease`): expor `ease-out`, `ease-in-out`, `drawer` e `linear` como tokens, para o vocabulário de easing virar atributo.
