> Adaptado para slides a partir das **skills de Emil Kowalski** (`apple-design`, com trechos de `emil-design-eng`), © Emil Kowalski, MIT — https://github.com/emilkowalski/skills. O original destila as palestras de design da Apple na WWDC (sobretudo *Designing Fluid Interfaces*, 2018). Modificado: traduzido para o português e reescrito para apresentações Slidex.

# Movimento físico: como a Apple faz a interface parecer viva, traduzido para slides

A ideia central do original: **uma interface parece viva quando o movimento parte do valor que está na tela, herda a velocidade do gesto, projeta o impulso para frente e pode ser agarrado e revertido a qualquer instante.** Molas são a ferramenta que torna isso natural, porque são interrompíveis e sabem a velocidade que têm.

Um deck não é um app. Quase tudo é acionado por um clique do apresentador, a plateia está longe e não toca em nada, e o PDF mostra só o estado final. Por isso cada seção abaixo diz **onde se aplica no Slidex** ou **"não se aplica a slides"** e por quê. Onde se aplica, quase sempre é em um destes lugares:

| Lugar | O que é dirigido |
|---|---|
| Cena 3D (`data-scene` + `Slidex.scene`, `onFrame`, `onStep`) | Seu código, a cada quadro: aqui você tem física de verdade |
| Parallax e vídeo guiado (`sx-parallax` + `data-depth`, `data-scrub="pointer"`, `data-tilt`) | O ponteiro do mouse, suavizado pelo engine |
| Morph (`data-morph`) e portal (`data-portal` + `data-transition="portal"`) | O engine, de um retângulo a outro |
| Transições (`data-transition`) e estados por passo (`data-state`, `data-track`, `.sx-reacts`) | O clique do apresentador |

O original organiza tudo em torno de quatro necessidades humanas: **segurança/previsibilidade, compreensão, conquista e alegria.** Num deck: a plateia precisa prever para onde o olhar vai (previsibilidade), entender a ideia (compreensão), sentir que a explicação avança (conquista) e, de vez em quando, se encantar (alegria).

## 1. Resposta: mate a latência

No momento em que aparece atraso, a sensação de controle direto "cai de um penhasco". Resposta é a base de todo o resto.

**Onde se aplica:** no clique do apresentador. O engine reage em `keydown` (não espera a tecla subir), o que é o equivalente de "responder no pressionar". Mantenha a cadeia livre de atrasos:

- **Nada de espera artificial antes do primeiro movimento de um passo.** `data-delay` encadeia o segundo e o terceiro elementos de um grupo; o primeiro começa imediatamente.
- **Audite cada latência no caminho do clique:** uma cena 3D com modelo GLB que ainda está carregando, um vídeo `data-track="currentTime"` sem `preload="auto"`, uma fonte que troca depois da entrada (o engine espera `document.fonts.ready` para a capa; não carregue fontes extras por fora do tema sem `<link>` no `<head>`).
- **Feedback contínuo, não só no fim.** Num deck isso vale para o vídeo guiado por mouse (`data-scrub="pointer"`) e para a cena 3D que segue o ponteiro: o objeto acompanha o mouse o tempo todo, nunca "pula" para a posição final quando o mouse para.

**Não se aplica:** `:active` com `scale(0.97)` em botões. Slides não têm botões; a plateia não aperta nada.

## 2. Manipulação direta: acompanhar 1:1

> "O toque e o conteúdo devem se mover juntos."

Quando alguém arrasta algo, o objeto fica grudado no dedo e respeita o ponto em que foi agarrado. Pular para o centro do objeto ao agarrar quebra a ilusão.

**Não se aplica ao fluxo normal de slides:** ninguém arrasta nada durante a apresentação. O avanço é por teclado/passador; o toque no tablet só reconhece um deslize horizontal para avançar ou voltar.

**Aplica-se a uma exceção:** uma cena 3D que o apresentador gira com o mouse durante uma demonstração ou perguntas (ex.: girar a molécula para mostrar outra face). Se fizer isso:

- use Pointer Events com `canvas.setPointerCapture(e.pointerId)` para o giro continuar mesmo se o mouse sair do canvas;
- guarde um pequeno histórico de posições e tempos (últimos ~100 ms), para ter a velocidade ao soltar (§5);
- o giro acompanha o mouse 1:1 a partir do ângulo em que estava, sem salto;
- o slide continua completo sem esse gesto: o estado final do PDF não pode depender dele.

O código completo está no §6.

## 3. Interrupção: o princípio mais importante

> "O pensamento e o gesto acontecem em paralelo."

Toda animação deve poder ser interrompida e redirecionada a qualquer momento, **a partir do valor que está na tela**, não do valor-alvo. Começar do alvo lógico causa um salto visível.

**Onde se aplica no Slidex:**

| Situação | Como o Slidex se comporta | O que você faz |
|---|---|---|
| Apresentador aperta → várias vezes durante uma transição | O engine finaliza a transição em curso (salta para o fim) e começa a próxima | Teste em slides com morph, portal e 3D. Não confie em algo que só funciona se ele esperar |
| Apresentador vai e volta (→ ←) num slide com estado (`data-state`) | `.sx-reacts` usa transições CSS, que **são** redirecionáveis: o objeto volta a partir de onde está | Prefira estados com `.sx-reacts` a entradas `data-anim` para coisas que vão e voltam (vista explodida, zoom de câmera, realce) |
| Entradas `data-anim` | São keyframes (Web Animations API): reiniciam do zero | Ótimas para entrar uma vez; ruins para algo que liga e desliga |
| Vídeo com `data-track="currentTime"` | Uma nova marca cancela a anterior e parte do quadro atual | Nada a fazer; é o comportamento certo |
| Cena 3D em `onStep` | Depende do seu código | Nunca anime "do passo anterior para o novo" com duração fixa. Mude o **alvo** e deixe uma mola ou uma aproximação contínua levar o valor atual até ele (§4) |

Regras do original que valem nas cenas 3D:

- **Nunca bloqueie a entrada durante uma transição.** Um `onStep` que ignora passos enquanto "a animação anterior termina" deixa o apresentador fora de sincronia com a cena.
- **Ao reverter, preserve a velocidade.** Trocar uma animação por outra na reversão cria uma descontinuidade de velocidade, um "muro de tijolos". Uma mola que só muda o alvo carrega a velocidade adiante.
- **Decomponha movimento 2D em molas independentes para X e Y.** Uma única mola na distância 2D se dessincroniza quando X e Y têm velocidades diferentes. Vale para o objeto que segue o ponteiro (`pointer.x`, `pointer.y`).

## 4. Comportamento em vez de animação: molas

> "Pense na animação como uma conversa entre você e o objeto, não como algo prescrito pela interface."

Uma animação com duração fixa não responde a nada novo. Uma mola responde: uma nova entrada só muda o alvo, e o movimento continua contínuo.

A Apple trocou o trio físico (massa, rigidez, amortecimento) por dois parâmetros fáceis de pensar:

- **Damping (razão de amortecimento):** controla o overshoot. `1,0` = criticamente amortecida, sem quique, assenta suave. Abaixo de `1,0` passa do alvo e oscila; quanto menor, mais quica.
- **Response (resposta):** quão rápido o valor chega ao alvo, em segundos. Menor = mais ágil. **Não é duração:** a mola não tem duração fixa; o tempo de assentamento emerge dos parâmetros.

Valores que a Apple usa:

| Interação | Damping | Response |
|---|---|---|
| Mover / reposicionar (ex.: picture-in-picture) | `1,0` | `0,4` |
| Rotação | `0,8` | `0,4` |
| Gaveta / folha | `0,8` | `0,3` |

Padrões:

- Comece **toda** mola com damping `1,0`.
- Quique (damping ~`0,8`) **só quando o gesto carregou impulso**: um arremesso, um giro solto com o mouse (§2). Overshoot num objeto que só apareceu parece errado; num objeto que você arremessou parece certo.

**No Slidex:** entradas, transições, passos e estados **nunca quicam**. Nenhum clique de passador carrega impulso físico, então tudo desacelera (`ease-out` exponencial) e assenta. Na cena 3D, use molas criticamente amortecidas para tudo que um passo dispara (peças se separando, câmera se aproximando, objeto girando para a próxima face). Damping `0,8` fica reservado para um giro que o apresentador soltou com o mouse.

### Mola criticamente amortecida para `onFrame`

A mola abaixo usa os parâmetros da Apple (damping e response) e é estável a 60 e 120 Hz. Cole no `<script>` do deck, antes de `Slidex.scene(...)`.

```js
// Mola no estilo Apple: damping (1 = sem quique) e response (s). Massa 1.
// k e c saem dos parâmetros: k = (2π / response)², c = 4π · damping / response.
function spring({ response = 0.4, damping = 1, value = 0 } = {}) {
  const k = (2 * Math.PI / response) ** 2;
  const c = (4 * Math.PI * damping) / response;
  const s = {
    value, velocity: 0, target: value,
    step(dt) {
      dt = Math.min(dt, 1 / 30);                 // voltou ao slide depois de minutos: sem explosão
      const n = Math.max(1, Math.ceil(dt * 240)); // subpassos de ~4 ms: estável em qualquer taxa
      const h = dt / n;
      for (let i = 0; i < n; i++) {
        const a = -k * (s.value - s.target) - c * s.velocity;
        s.velocity += a * h;                      // Euler semi-implícito
        s.value += s.velocity * h;
      }
      return s.value;
    },
    snap(v = s.target) { s.value = s.target = v; s.velocity = 0; },
  };
  return s;
}
```

Uso numa vista explodida por passo:

```js
Slidex.scene('motor', ({ THREE, scene, camera, onFrame, onStep, color }) => {
  camera.position.set(0, 1.5, 9); camera.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x222233, 1.2));
  const mat = new THREE.MeshStandardMaterial({ color: color('--sx-accent'), roughness: 0.35 });
  const tampa = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.3, 64), mat);
  const base = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.6, 64), mat);
  scene.add(tampa, base);

  const abrir = spring({ response: 0.5, damping: 1 });   // reposicionar: 1,0 / ~0,4–0,5
  const giro = spring({ response: 0.4, damping: 1 });    // rotação por passo: sem quique

  onStep((passo, instant) => {
    abrir.target = passo >= 1 ? 1 : 0;
    giro.target = passo * (Math.PI / 2);
    if (instant) { abrir.snap(); giro.snap(); }           // PDF, QA, chegar pelo ←: estado final já assentado
  });

  let antes = 0;
  onFrame((t) => {
    const dt = antes ? t - antes : 0; antes = t;
    const e = abrir.step(dt);
    tampa.position.y = 0.45 + e * 1.6;
    base.position.y = -e * 0.8;
    scene.rotation.y = giro.step(dt);
  });
});
```

Por que isso é melhor que uma animação com duração: se o apresentador avança e volta em meio segundo, as peças invertem o caminho a partir de onde estão, com a velocidade que têm, sem salto e sem esperar.

### Aproximação suave independente da taxa de quadros

`craft.md` e `cinematic.md` usam `e += (alvo - e) * 0.06`. É uma suavização de primeira ordem: simples e boa para seguir o mouse, mas com dois defeitos:

1. **Depende da taxa de quadros.** Em 60 Hz equivale a uma constante de tempo de ~0,27 s; num monitor de 120 Hz o mesmo código anda duas vezes mais rápido.
2. **Não tem velocidade.** Ao mudar o alvo, a velocidade salta na hora (proporcional à nova distância). Num passo, isso aparece como um "arranque" seco.

Para seguir algo contínuo (ponteiro), use a forma exponencial com `dt`. Para mudanças por passo, use a mola acima.

```js
// τ em segundos: 0,27 reproduz o 0.06 por quadro a 60 Hz; 0,12 é mais ágil
const follow = (atual, alvo, dt, tau = 0.27) => atual + (alvo - atual) * (1 - Math.exp(-dt / tau));
```

## 5. Passagem de velocidade: a costura entre o gesto e a animação

Quando o gesto termina, a animação deve continuar **exatamente na velocidade do dedo**, para não haver costura visível entre arrastar e animar. É o detalhe que mais separa "fluido" de "ok".

Algumas APIs de mola pedem velocidade **relativa**, normalizada pela distância que falta:

```
velocidadeRelativa = velocidadeDoGesto / (alvo − atual)
```

Ex.: objeto em `y = 50`, alvo `y = 150` (faltam 100 px), dedo a 50 px/s → velocidade inicial = `50 / 100 = 0,5`. A mola do §4 trabalha em unidades absolutas: atribua a velocidade do gesto direto em `s.velocity`.

**Onde se aplica:** só no giro com o mouse de uma cena 3D (§2 e §6). **Não se aplica** a passos, transições e morph: um clique não tem velocidade.

## 6. Projeção de impulso: anime para onde o gesto está indo

> "Pegue uma entrada pequena e produza uma saída grande."

Não escolha o ponto de parada pela posição em que o gesto foi solto. Use a velocidade para **projetar a posição de repouso**, como a desaceleração da rolagem, e então vá para o alvo mais próximo da projeção. É o que faz um gesto rápido parecer um arremesso.

Função de projeção da Apple (código de exemplo de *Designing Fluid Interfaces*):

```js
// taxa ≈ 0,998 para sensação de rolagem normal; 0,99 para mais firme
function project(velocidade /* unidades/s */, taxa = 0.998) {
  return (velocidade / 1000) * taxa / (1 - taxa);
}
```

O `v²/(2·desaceleração)` dos livros de física **não** é o que a Apple usa: use a forma de decaimento exponencial acima.

**Onde se aplica:** girar uma peça 3D com o mouse e soltar para ela parar na face mais próxima. Junta §2, §4, §5, §6 e §9:

```js
// Dentro de Slidex.scene(...). `obj` é o objeto que gira; faces a cada 90°.
const rotY = spring({ response: 0.4, damping: 0.8 });   // rotação arremessada: 0,8 / 0,4
const rotX = spring({ response: 0.4, damping: 1 });
const FACE = Math.PI / 2, LIMITE_X = 0.5, PX = 0.008;    // rad por px de tela
let arraste = null; const hist = [];

canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId);
  arraste = { x: e.clientX, y: e.clientY, y0: rotY.value, x0: rotX.value };  // parte do valor atual
  hist.length = 0;
});
canvas.addEventListener('pointermove', (e) => {
  if (!arraste) return;
  const ry = arraste.y0 + (e.clientX - arraste.x) * PX;
  const rxBruto = arraste.x0 + (e.clientY - arraste.y) * PX;
  const passou = Math.abs(rxBruto) - LIMITE_X;               // inclinar além do limite resiste (§9)
  const rx = passou > 0 ? Math.sign(rxBruto) * (LIMITE_X + rubberband(passou, 1)) : rxBruto;
  rotY.snap(ry); rotX.snap(rx);                              // 1:1 enquanto arrasta
  hist.push({ t: performance.now(), v: ry });
  while (hist.length > 2 && hist[0].t < hist[hist.length - 1].t - 100) hist.shift();
});
canvas.addEventListener('pointerup', () => {
  if (!arraste) return; arraste = null;
  const a = hist[0], b = hist[hist.length - 1];
  const vel = a && b && b.t > a.t ? (b.v - a.v) / ((b.t - a.t) / 1000) : 0;  // rad/s
  const destino = Math.round((rotY.value + project(vel)) / FACE) * FACE;       // face mais perto da projeção
  rotY.velocity = vel; rotY.target = destino;                                  // passa a velocidade adiante
  rotX.target = 0;                                                             // inclinação volta sem quique
});
let antes = 0;
onFrame((t) => {
  const dt = antes ? t - antes : 0; antes = t;
  obj.rotation.y = rotY.step(dt);
  obj.rotation.x = rotX.step(dt);
});
```

**Não se aplica** ao avanço de slides: um passo sempre vai exatamente para o próximo estado.

## 7. Consistência espacial: caminhos simétricos, origens ancoradas

> "Se algo desaparece por um caminho, esperamos que reapareça de onde veio."

**Onde se aplica (muito):**

- **Entrar e sair pelo mesmo caminho.** Avançar empurra o conteúdo para a esquerda; voltar faz o caminho inverso. O engine já faz isso em `slide`, `cover`, `cube` e `portal`. Não crie, no CSS do deck, um estado que entra pela direita e sai por baixo.
- **Ancore na origem.** O mergulho do `portal` nasce do elemento `data-portal` e volta para ele. Um detalhe ampliado por estado (`data-track="--zoom"`) amplia a partir do ponto explicado (`transform-origin` no `<style>` do deck).
- **Identidade preservada.** `data-morph` diz "é o mesmo objeto, em outro lugar": um item da agenda que vira título da seção, um gráfico pequeno que abre em detalhe. Use o mesmo objeto, não um parecido.
- **Mesmo lado para coisas relacionadas** (`motion.md`): se os passos de um processo entram pela esquerda, as legendas deles também.

## 8. Insinue a direção

Pessoas preveem o estado final pela trajetória. Os quadros intermediários devem apontar para o resultado, não apenas interpolar até ele. (No iOS, os módulos da Central de Controle "crescem para cima e para fora, na direção do dedo".)

**Onde se aplica:**

- **Vista explodida:** as peças se afastam ao longo do eixo de montagem; quem olha entende como o objeto se encaixa.
- **Câmera que se aproxima:** comece movendo em direção ao detalhe que será explicado no próximo passo, não para um ponto neutro.
- **Setas e fluxos:** `draw` desenha na direção do fluxo; `sx-flow` corre no sentido da causa.
- **Barras:** crescem a partir da base (`grow`), no sentido em que o valor aumenta.

## 9. Elástico nas bordas (rubber-banding)

Na borda, resista progressivamente em vez de parar seco. Parada seca parece "travado"; resistência contínua parece "responde, mas não há mais nada aqui".

```js
// Quanto mais além do limite, menos o objeto segue. constante 0,55 = sensação do iOS
function rubberband(excesso, dimensao, constante = 0.55) {
  return (excesso * dimensao * constante) / (dimensao + constante * Math.abs(excesso));
}
```

**Onde se aplica:** limites de giro ou inclinação numa cena 3D manipulada com o mouse (§6). **Não se aplica** ao parallax: o ponteiro já é limitado a ±0,5 do palco e as camadas `sx-layer` são maiores que o slide justamente para nunca mostrar a borda. **Não se aplica** à navegação: tentar avançar além do último slide simplesmente não faz nada, e é melhor assim diante de uma plateia.

## 10. Detalhes de gesto (a lista do "toque certo")

Tocar destaca no toque e confirma ao soltar; arrastar exige ~10 px de histerese antes de escolher uma direção; reconheça todos os gestos plausíveis em paralelo desde o primeiro movimento; evite atrasos de desambiguação (toque duplo atrasa o toque simples).

**Não se aplica a slides,** com duas ressalvas:

- **Deslize no tablet:** o engine avança quando o deslize horizontal passa de 50 px. O original recomenda decidir também pela velocidade (um movimento rápido e curto deve bastar; ver "Ideias para o engine").
- **Giro de cena 3D com mouse:** use histerese (comece a girar só depois de ~10 px) se o mesmo canvas também precisar reagir a cliques.

## 11. Suavidade quadro a quadro

Suavidade depende do que há nos quadros, não só da taxa de quadros.

**Onde se aplica:**

- **Movimento muito rápido pede desfoque de movimento.** É por isso que a transição `zoom` combina escala com desfoque: no meio do mergulho, desfoque comunica velocidade melhor que um objeto nítido saltando.
- **`requestAnimationFrame` é o relógio do Slidex.** `onFrame` já é chamado por ele, e só enquanto o slide está visível. Não crie `setInterval` próprios.
- **Só `transform` e `opacity`** em tudo que se move por quadro fora do WebGL (camadas próprias, elementos que seguem o mouse). Em `.sx-reacts`, `filter` e `clip-path` também, com moderação.
- **`will-change` só depois de medir** um tranco ou queda de quadros. Usado por padrão, consome memória de GPU em todos os slides.
- **Cena 3D:** `renderer.setPixelRatio` já é limitado pelo engine; mantenha geometrias simples, `MeshStandardMaterial`, sem sombras em tempo real (`cinematic.md`).

## 12. Materiais e profundidade: translucidez comunica hierarquia

A Apple usa materiais translúcidos como uma camada funcional flutuante, que dá estrutura sem roubar o foco.

**Em slides, vidro decorativo é proibido** (`craft.md`): não há conteúdo rolando por baixo, então translucidez quase nunca tem função. As regras abaixo valem onde a camada **está de fato sobre uma mídia que muda**:

| Regra do original | Onde se aplica no Slidex |
|---|---|
| **O peso do material codifica hierarquia.** Mais escuro/pesado separa regiões estruturais; mais leve chama atenção | Rótulos de `sx-box`/`sx-pin` sobre foto, dados do `sx-hud` sobre vídeo: o rótulo é a camada leve e legível; a mídia, o fundo |
| **Nunca empilhe uma superfície translúcida clara sobre outra** | Um `sx-pin-label` sobre um `sx-hud` sobre um vídeo claro: escolha uma camada só |
| **Superfícies maiores parecem mais grossas:** mais desfoque e sombra mais profunda que chips pequenos | Card grande flutuando sobre uma foto (`sx-full-bleed`) tem sombra maior que um rótulo de pino |
| **Escureça para focar, separe para manter o fluxo** | Foco: um passo com `data-state` que apaga (opacidade ~0,25) o resto do diagrama; `sx-overlay` escurece a foto sob o texto. Fluxo: um `sx-callout` ao lado do diagrama, sem escurecer nada |
| **Vibrância mantém o texto legível sobre fundos que mudam.** Nada de cinza chapado: mais contraste, peso um pouco maior, tracking levemente aberto | Texto sobre vídeo ou parallax: peso +100, `letter-spacing` +0,01em, cor derivada do texto principal |
| **Cor numa camada sólida, não no primeiro plano translúcido** | O acento vai no pino sólido (`sx-pin`) e na borda da caixa (`sx-box.is-accent`), não no fundo translúcido do rótulo |
| **Efeito de borda em vez de divisória dura** | Não há rolagem; o análogo é o degradê de `sx-full-bleed`: use paradas suaves (ver `taste.md`, gradiente sem degrau) |
| **Materializar, não só aparecer:** desfoque e escala juntos | `data-anim="blur"` (desfoque + escala 1,04 → 1); `zoom` |

**Não se aplica:** barras de navegação e folhas translúcidas com conteúdo rolando por baixo. Slides não rolam e não têm barra de ferramentas para a plateia.

## 13. Feedback multimodal: movimento, som e háptica

Três regras: **causalidade** (é óbvio o que causou o efeito), **harmonia** (visual, som e háptica no mesmo quadro), **utilidade** (só onde vale).

**Não se aplica a slides** quanto a som e háptica: quem fala é o apresentador, e efeitos sonoros em clique soam amadores numa sala. **Aplica-se a causalidade e harmonia:**

- O clique é a causa; o efeito começa no mesmo quadro (§1).
- Se um vídeo com som é sincronizado a um passo, o som sai no mesmo instante em que a imagem muda; nada de transição visual atrasando o áudio.
- Contador (`count`, `roll`) e a frase que o explica: a frase chega quando o número assenta, não antes (`data-delay` próximo da duração do contador).

## 14. Movimento reduzido e acessibilidade

Movimento reduzido **não** significa zero feedback; significa um equivalente gentil, sem movimento vestibular. Responda a três sinais independentes:

| Sinal | O que fazer | No Slidex hoje |
|---|---|---|
| `prefers-reduced-motion: reduce` | Troque deslizes, molas e parallax por **crossfades curtos** (150–200 ms) ou cortes. Sem overshoot. Mantenha mudanças de opacidade e cor que ajudam a entender | O engine mostra estados finais na hora, zera a duração das transições e corta os loops em CSS (aurora, letreiro, pulsos) e o `data-tilt`. **Atenção:** o parallax, sua deriva ociosa e o `pointer` das cenas continuam se movendo (ver "Ideias para o engine"); evite parallax em decks para público sensível. Na sua cena 3D: leia `matchMedia('(prefers-reduced-motion: reduce)').matches` e, se verdadeiro, chame `snap()` nas molas e desligue rotação ociosa |
| `prefers-reduced-transparency: reduce` | Superfícies translúcidas ficam foscas/sólidas: fundo mais opaco, sem desfoque | Não tratado pelo engine. Se o deck usa rótulos sobre mídia, adicione no `<style>` do deck: `@media (prefers-reduced-transparency: reduce) { .sx-pin-label, .sx-box-label { background: var(--sx-bg); backdrop-filter: none; } }` |
| `prefers-contrast: more` | Fundos quase sólidos com borda definida e contrastante | Não tratado pelo engine. Num deck que será projetado em sala clara, trate **todo** deck como se este sinal estivesse ligado: contraste bem acima de 4,5:1 |

Também do original, com efeito direto em slides:

- **Evite fundos de tela cheia em movimento** e **oscilações lentas em loop perto de 0,2 Hz** (um ciclo a cada ~5 s). `sx-bg-aurora` e a deriva ociosa do parallax ficam só na capa e no encerramento (`craft.md`), nunca num slide que a turma vai ler por minutos.
- **Evite saltos bruscos de brilho.** Numa sala escura, cortar de um slide `keynote` escuro para um `sx-bg-inverse` claro com `data-transition="none"` ofusca a plateia. Use `fade` entre extremos de luminância e não alterne claro/escuro em slides seguidos.
- **Objetos grandes em movimento ficam semitransparentes no trajeto** e firmes ao assentar; superfícies grandes desaparecem durante um grande reposicionamento e voltam quando assentam. O morph já cruza as opacidades; numa cena 3D, baixe `material.opacity` (com `transparent: true`) enquanto a peça grande viaja.
- **Nunca dependa da animação para transmitir informação.** Se a sequência *é* a explicação, ela continua existindo como passos, só que sem animar entre eles (`craft.md`).

## 15. Tipografia: tamanho óptico, tracking e entrelinha

| Regra do original | No Slidex |
|---|---|
| **Tracking depende do tamanho, nunca um valor só.** Display negativo; texto pequeno levemente positivo; corpo perto de 0 | `--sx-display-tracking` (−0,025 a −0,045em conforme o tema), `--sx-title-tracking` (−0,015 a −0,03em), corpo 0, rótulos em caixa alta +0,02 a +0,16em. Limite: −0,045em |
| **Entrelinha inversa ao tamanho** | `--sx-display-leading` 0,92–1,0; títulos ~1,04; corpo 1,4–1,45 |
| **Hierarquia com peso + tamanho + entrelinha juntos;** ênfase por peso | Escala de `--sx-size-*` com degraus óbvios; `<strong>` e `--sx-title-weight` |
| **Tamanho óptico** (`font-optical-sizing: auto`) | Bricolage Grotesque (pitch), Literata (aula) e DM Sans são carregadas com o eixo `opsz`: o navegador ajusta sozinho. Funnel Display + Funnel Sans (keynote) fazem o mesmo papel como par manual: uma para tamanhos grandes, outra para texto |
| **Respeite o tamanho de texto do usuário** (Dynamic Type, espaçamento em `rem`) | **Não se aplica a slides:** o canvas 1920×1080 escala inteiro; o equivalente é o piso de legibilidade (corpo ≥ 30 px, legendas ≥ 22 px no canvas) |
| **Fonte do sistema por padrão** | **Não se aplica:** o Slidex escolhe fontes com personalidade por tema, e evita de propósito as fontes onipresentes (Inter, Roboto, Fraunces, Geist, Plus Jakarta Sans, Space Grotesk). O motivo do original continua valendo para o **corpo**: legibilidade vem antes de personalidade (Atkinson Hyperlegible na aula) |

## 16. Os oito princípios, traduzidos para um deck

| Princípio | No deck |
|---|---|
| **Propósito.** Decida o que *não* fazer; cada elemento gasta atenção | Uma ideia por slide. Corte slides antes de enfeitá-los. Um efeito "uau" por seção |
| **Agência.** As pessoas no controle, com perdão para erros | O apresentador comanda o ritmo: nada avança sozinho; ← sempre desfaz o último passo; `#7` abre direto no slide 7; `O` mostra tudo |
| **Responsabilidade.** Agir no interesse de quem usa | Dados são sagrados: nada inventado, `[confirmar]` quando faltar fonte. Nada de efeito que cause enjoo (§14) |
| **Familiaridade.** Construir sobre o que as pessoas já sabem; o que parece igual se comporta igual | → avança, ← volta. O mesmo componente entra do mesmo jeito no deck inteiro (`taste.md` §4) |
| **Flexibilidade.** Contextos, dispositivos e habilidades diferentes | O mesmo deck funciona no telão, no notebook, no PDF, offline (com o bundle), com movimento reduzido |
| **Simplicidade, não minimalismo.** Às vezes *acrescentar* contexto simplifica | Unidade, escala e fonte ao lado do número (`sx-stat-label`, `sx-footer`) simplificam a leitura. Esconder tudo nas notas não é simples, é vazio |
| **Ofício.** Nada é aleatório; cada valor é defensável | Cada duração, cada espaçamento, cada cor tem um porquê (`taste.md`). Desalinhamento e tremor leem como descuido |
| **Encanto.** O resultado de acertar os outros sete, não confete por cima | O momento cinematográfico vem depois de hierarquia, texto e ritmo estarem certos |

Regras táticas do original:

- **Feedback em quatro tipos:** status, conclusão, aviso, erro. No deck: status = barra de progresso e a marca de capítulo `sx-chapter` em decks longos; aviso = `sx-callout is-warn` ("erro comum de prova").
- **Orientação (wayfinding).** Onde estou? Para onde vou? Num deck longo: `sx-chapter` no canto + aberturas de seção distintas (`sx-bg-accent`); numa aula, objetivos no início ajudam.
- **Agrupamento e mapeamento.** Proximidade sugere relação; o rótulo fica ao lado do que rotula. Se um diagrama precisa de legenda para explicar cores, o mapeamento está fraco: rotule direto.
- **Rótulos diretos e específicos vencem genéricos.** É o título-afirmação: "A conversão dobrou em 6 meses", não "Resultados".

## 17. Processo

- **Prototipe interativamente.** Uma demonstração interativa vale "um milhão de desenhos estáticos". Abra o deck no navegador e clique por ele como o apresentador faria; para decidir a direção visual, renderize variantes (`slidex-refine/references/learn-taste.md`).
- **Desenhe interação e visual juntos.** "Não deveria dar para dizer onde um termina e o outro começa." Decida o elenco e os passos no roteiro (`outline.md`), não depois de o slide estar pronto.
- **Teste com pessoas reais no contexto real:** projetor, distância da última fileira, passador. Revise o movimento em câmera lenta (`taste.md` §8).

## Referência rápida

| Precisa de | Técnica | Valor |
|---|---|---|
| Mola padrão (cena 3D, por passo) | Criticamente amortecida | damping `1,0`, response `0,3–0,5` |
| Mola de arremesso (giro solto com o mouse) | Subamortecida, quique leve | damping `~0,8`, response `0,3–0,4` |
| Entradas, transições, estados do engine | Desaceleração, sem quique | `ease-out` / `ease-in-out` fortes |
| Seguir o ponteiro | Aproximação exponencial com `dt` | τ 0,12–0,27 s |
| Ponto de parada de um giro solto | Projeção de impulso | `atual + (v/1000)·d/(1−d)`, `d ≈ 0,998` |
| Passar a velocidade adiante | Velocidade do gesto na mola | `s.velocity = v` (absoluta) |
| Interromper sem salto | Partir do valor na tela | mudar só o alvo da mola; `.sx-reacts` para estados |
| Limite de giro | Elástico | `rubberband(excesso, dimensão, 0,55)` |
| Movimento 2D | Uma mola por eixo | X e Y independentes |
| Movimento reduzido | Estado final + crossfade curto | `matchMedia('(prefers-reduced-motion: reduce)')` → `snap()` |
| Troca dark ↔ light | Sem corte seco | `data-transition="fade"` |

## Ideias para o engine

- **`dt` e uma mola prontos na API de cena.** Passar `dt` (segundos desde o último quadro) como terceiro argumento de `onFrame`, e expor `spring({ response, damping })` no objeto da cena, para ninguém reimplementar o §4.
- **Ponteiro suavizado independente da taxa de quadros.** `pointerTick` usa `0.06` por quadro; com `1 - Math.exp(-dt / 0.27)` o parallax, o vídeo guiado e o `pointer` das cenas teriam a mesma sensação em 60 e 120 Hz. Opcionalmente, molas separadas para X e Y.
- **Morph e transições redirecionáveis.** Hoje um clique durante uma transição a finaliza (salto para o fim). Ler a posição atual (`getComputedStyle(el).transform` ou `getBoundingClientRect`) e partir dela evitaria o salto quando o apresentador clica rápido.
- **Parallax respeitando movimento reduzido.** `pointerTick` não consulta `REDUCED`: as camadas `data-depth`, a deriva ociosa e o `pointer` das cenas continuam ativos com `prefers-reduced-motion`, ao contrário do que dizem `cinematic.md` e `craft.md`. Com o sinal ligado, as camadas deveriam ficar paradas em `pointer = 0`.
- **Movimento reduzido com crossfade.** Em vez de duração 0, um `fade` de 150–200 ms nas transições e passos quando `prefers-reduced-motion` estiver ativo (o original: "reduzido não é zero").
- **`prefers-reduced-transparency` e `prefers-contrast: more`** no `slidex.css`: rótulos de `sx-pin`/`sx-box`, `sx-hud` e `sx-overlay` ficam sólidos e com borda definida.
- **Deslize por velocidade.** No toque, avançar também quando a velocidade passar de ~0,11 px/ms, mesmo com menos de 50 px (o critério do Sonner/Vaul no original).
- **Aviso de salto de brilho no QA.** `snapshot.mjs` poderia comparar a luminância média de slides consecutivos e avisar quando a diferença for grande e a transição for `none`.
- **`data-tilt` com mola.** Hoje segue o ponteiro com uma transição CSS curta; uma mola criticamente amortecida por eixo daria o mesmo resultado sem tranco ao entrar e sair do elemento.
