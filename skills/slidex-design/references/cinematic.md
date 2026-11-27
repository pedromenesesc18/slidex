# Efeitos cinematográficos

Técnicas de sites "de lançamento" (produto em 3D, vista explodida, câmera que mergulha numa lente, imagem com caixas de detecção) traduzidas para slides. Num site elas são guiadas pela rolagem; no Slidex são guiadas pelos **passos** (cliques do apresentador) ou pelo **mouse**.

Exemplo vivo de cada uma: `examples/efeitos/index.html`.

> Regra: no máximo **um** efeito desta página por slide e **um momento "uau" por seção**. São efeitos de abertura, revelação e virada, não de rotina.

## Mapa: o que você quer → como fazer

| Quer… | Use |
|---|---|
| Fundo com profundidade que reage ao mouse ("não é vídeo") | `.sx-parallax` + camadas `data-depth` |
| Objeto 3D girando, que se desmonta no clique | `data-scene` + `Slidex.scene()` + `onStep` |
| Câmera que entra numa foto/radiografia até o achado | `data-camera` + `data-state` num passo |
| Um mundo 3D contínuo; a troca de slide é um voo de câmera | `.sx-world` + `data-world` + `data-shot` + `onSlide` |
| Vídeo de demonstração, um trecho por clique | `video[data-chapters]` + `[data-chapter-go]` + `[data-sound]` |
| Vitrine com luz que segue o mouse | `.sx-spotlight` |
| Modelos especiais, um à frente por clique | `.sx-carousel` |
| Passo a passo com número gigante | `.sx-reel` |
| Do tipo de conteúdo à receita completa (com código) | `receitas.md` |
| Simulação de um mecanismo (o certo × o errado) | SVG + `data-state` + CSS |
| Vista explodida sem 3D (camadas em imagem/SVG) | passo com `data-state` + CSS `.sx-reacts` |
| Personagem/produto que segue o cursor | `video[data-scrub="pointer"]` |
| Vídeo que avança até um ponto a cada clique | `video` com `data-track="currentTime" data-values="0|1.8|3.5"` |
| Entrar "dentro" de um detalhe (lente, olho, janela) | `data-portal` no elemento + `data-transition="portal"` no slide seguinte |
| A passagem para o slide seguinte É a ideia (algo se quebra, se dissolve, se espalha, vira outra coisa) | transição de shader: `data-transition="estilhacar"`, `"particulas"`, `"liquido"`, `"metamorfose"`… (tabela abaixo e em `motion.md`) |
| Caixas de detecção / rótulos sobre imagem | `.sx-annotate` + `.sx-box` / `.sx-pin` com `data-step` |
| Visor de câmera/drone sobre mídia | `.sx-hud` + `.sx-hud-data` |
| Número que gira como contador mecânico | `data-anim="roll"` |
| Imagem que surge em mosaico de pixels | `data-anim="tiles"` no contêiner |
| Palavra gigante atrás do produto | `.sx-hero-type` + `.sx-subject` |
| Faixa de especificações correndo | `.sx-marquee` (`is-band` para faixa sólida). Raro: o QA marca `[IA] marquee` |
| Antes/depois com cortina | `.sx-before-after` + `.sx-after[data-step][data-anim="reveal"]` |
| Trocar o objeto em destaque mantendo o título (guitarra → harpa → violino) | `.sx-swap` + filhos com `data-step` |
| Tabela de números do autor (doses, valores), uma linha/coluna em destaque por clique | `table.sx-table` + `data-focus="|r2|c3"` (ver `components.md`) |

## Parallax em camadas

```html
<section class="sx-slide sx-parallax sx-bottom">
  <div class="sx-layer" data-depth="0.15" style="background:linear-gradient(#0a0f2a,#f0a35e)"></div>
  <img class="sx-layer" data-depth="0.5" src="assets/montanhas.png" alt="">
  <div class="sx-layer" data-depth="1.1"><svg viewBox="0 0 1920 1080" preserveAspectRatio="none">…</svg></div>
  <h1 class="sx-display" data-anim="blur">Título</h1>
</section>
```

- `sx-layer` = camada de tela cheia (ligeiramente maior que o slide para as bordas nunca aparecerem). Sem `sx-layer`, o elemento fica onde você posicionou (ex.: um sol).
- `data-depth`: 0 = parado, 1 = acompanha bastante, > 1 = primeiro plano. `data-range` (px, padrão 60) ajusta a amplitude.
- Parado, a cena "respira" sozinha com uma deriva lenta. Desliga com `prefers-reduced-motion`.
- Fontes de camadas: SVG desenhado à mão, PNGs recortados (de uma foto ou imagem gerada por IA, separada em planos), gradientes.

## Cenas 3D (Three.js)

O engine só carrega o Three.js se houver `[data-scene]`. Ele usa primeiro a cópia local (`slidex/vendor/three.src.js`, r160), que funciona offline e abrindo o deck direto do disco (`file://`); a CDN é só reserva. O `bundle.mjs` embute essa cópia no HTML único. Você escreve a cena num `<script>` depois do engine (ou num arquivo em `assets/`, que o bundle também embute):

```html
<div class="sx-scene" data-scene="produto" style="position:absolute;inset:0"></div>
…
<script src="slidex/slidex.js"></script>
<script>
Slidex.scene('produto', ({ THREE, scene, camera, renderer, onFrame, onStep, pointer, color, damp }) => {
  camera.position.set(0, 2, 8); camera.lookAt(0, 0, 0);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x222233, 1.2));
  const mesh = new THREE.Mesh(new THREE.TorusKnotGeometry(1, 0.32, 200, 32),
    new THREE.MeshStandardMaterial({ color: color('--sx-accent'), roughness: 0.3, metalness: 0.4 }));
  scene.add(mesh);
  let target = 0, e = 0;
  onStep((step, instant) => { target = step; if (instant) e = target; });  // passo atual do slide
  onFrame((t, now, dt) => {                                              // t e dt em segundos
    e = damp(e, target, 0.35, dt);                                       // aproximação suave, independe da taxa de quadros
    mesh.rotation.y = t * 0.3 + pointer.x * 0.8;                         // pointer: -0.5..0.5, suavizado
    mesh.position.y = e * 0.5;
  });
});
</script>
```

- API: `THREE`, `scene`, `camera` (perspectiva), `renderer` (fundo transparente), `canvas`, `host`, `pointer`, `css('--var')`, `color('--var')` (cor do tema como `THREE.Color`), `onFrame(fn(t, now, dt))`, `onStep(fn(step, instant))`, `onEnter(fn(instant))` (o slide acabou de entrar: recomece a coreografia de entrada; `instant` = salto, PDF ou movimento reduzido, vá direto ao estado final), `damp(x, alvo, tau, dt)`, `step`, `print`, `reduced` (com movimento reduzido, pare rotações automáticas).
- A cena só renderiza enquanto o slide está visível. No PDF/QA, recebe o passo impresso (o último, `data-print-step`, ou o da cópia em `data-print="passos"`) com `instant = true`: faça esse estado ser bonito.
- Modelos GLB: `const { GLTFLoader } = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js')` dentro do setup (a função pode ser `async`). Para o QA/PDF, avise que a cena carrega de forma assíncrona.
- Desempenho: 1 cena por slide, geometrias simples, `MeshStandardMaterial`. Evite sombras em tempo real e transmissão.
- Ideias para aula: molécula com ligações, órbitas, campo vetorial, sólidos geométricos que se decompõem, célula com organelas que se separam em passos.
- **Objeto-guia da aula:** a mesma cena em várias aberturas de capítulo, com um atributo dizendo a etapa (`data-etapa="2"`, lido em `host.dataset`). O objeto volta a cada seção mostrando o que muda: a célula em cada fase da mitose; o motor montado peça por peça; a ponte que recebe carga e mostra onde trinca; o mapa de uma bacia que enche rio a rio; o volume de pontos que um algoritmo vai classificando. Geometria procedural (`LatheGeometry`, `TubeGeometry`, `ExtrudeGeometry`, `InstancedMesh`) dispensa modelos externos.
- **O material vem do assunto, não do exemplo.** Escolha pelo que a aula precisa ver: **translúcido** (vidro com brilho de borda/fresnel, interior opaco desenhado antes) só quando o *interior* é o assunto; **opaco fosco** quando a forma e o encaixe importam; **traço/desenho** (linhas, `toon`, contorno) quando é um esquema ou um corte didático; **pontos/voxels** quando é dado medido (tomografia, nuvem de pontos); **metal/verniz** quando é produto. Duas aulas diferentes com o mesmo "objeto de vidro com núcleo colorido" são sinal de receita copiada. Vidro barato, se for o caso: `ShaderMaterial` com fresnel, `transparent`, `depthWrite: false`, conteúdo interno com `renderOrder` menor.

## Vista explodida e outros estados por passo

Um passo pode mudar o **estado** do slide em vez de só revelar um elemento:

```html
<section class="sx-slide aparelho">
  <img class="peca tampa sx-reacts" src="assets/tampa.png" alt="">
  <img class="peca placa sx-reacts" src="assets/placa.png" alt="">
  <img class="peca base sx-reacts" src="assets/base.png" alt="">
  <ol class="legenda" data-step data-state="aberto" data-anim="stagger">…</ol>
</section>
<style>
  .aparelho[data-state~="aberto"] .tampa { transform: translateY(-220px); }
  .aparelho[data-state~="aberto"] .base  { transform: translateY(200px); }
</style>
```

- Ao revelar o passo, `aberto` entra em `data-state` do slide; voltar remove. Vários estados acumulam (`data-state="a b"`).
- `.sx-reacts` dá transição suave (1,1 s) a transform/opacity/filter/clip-path.
- Use também para: destacar uma parte de um diagrama e apagar o resto, girar um objeto, trocar a cor de um gráfico, aproximar a "câmera" (`transform: scale()` num contêiner).
- Marcador invisível de estado: `<i data-step data-state="zoom"></i>`.
- Esconder por estado com `visibility: hidden` e mostrar com `visibility: visible` é seguro: o engine recorta os slides inativos (`clip-path`), então um filho `visible` não vaza por cima dos outros slides ao vivo.

### Trilhas: um valor por passo

`data-track` + `data-values` (separados por `|`) aplicam um valor diferente a cada passo (0, 1, 2…):

```html
<div class="camera sx-reacts" data-track="--zoom" data-values="1|1.8|3"
     style="transform: scale(var(--zoom))">…</div>
<video src="assets/explode.scrub.mp4" muted playsinline preload="auto"
       data-track="currentTime" data-values="0|1.6|3.2"></video>
<svg … data-track="class" data-values="|realce-a|realce-b">…</svg>
```

- `--variavel` → CSS custom property; `currentTime` → tempo do vídeo; `class` → troca de classes; qualquer outro nome → atributo.
- Vídeo: avançar **toca** até a marca (suave com qualquer vídeo); voltar **rebobina** quadro a quadro (suave só com vídeo preparado, veja abaixo).

## Vídeo guiado (scrub) e personagem que segue o cursor

Pipeline usado nos sites de referência:

1. Gere o vídeo: modelo 3D renderizado, filmagem, ou vídeo de IA (ex.: Kling, Runway, Veo). Para o "personagem que olha para o cursor", gere um vídeo curto do personagem virando a cabeça da esquerda para a direita, com câmera parada e fundo liso.
2. Prepare: `bash SLIDEX/scripts/scrub-video.sh entrada.mp4 assets/personagem.scrub.mp4` (todo quadro vira keyframe; sem áudio).
3. Use:
   - Seguir o cursor: `<video src="assets/personagem.scrub.mp4" muted playsinline preload="auto" data-scrub="pointer">` (`data-axis="y"` para vertical).
   - Por passos: `data-track="currentTime" data-values="…"`.
4. Vídeos com fundo igual ao do slide se fundem melhor. Mantenha curtos (3–8 s) e ≤ 1920 px.

## Mundo 3D persistente (`sx-world`): a transição é um voo de câmera

O nível máximo de continuidade: **uma** cena 3D atrás da aula inteira. Cada slide é uma tomada desse mesmo mundo; ao trocar de slide, o texto faz a transição normal e, por baixo, a câmera voa da tomada anterior para a nova, e as peças se montam, se separam ou mudam de estado. O slide seguinte "lembra" o anterior porque é o mesmo lugar.

```html
<main class="sx-deck">
  <div class="sx-world" data-scene="mundo"></div>          <!-- filho do deck, fora dos slides -->
  <section class="sx-slide" data-world data-shot="capa">…</section>      <!-- transparente: mostra o mundo -->
  <section class="sx-slide" data-shot="detalhe">…</section>              <!-- opaco: cobre o mundo, que continua -->
</main>
<script>
Slidex.scene('mundo', ({ THREE, scene, camera, onSlide, onFrame, damp, pointer, reduced, print }) => {
  const SHOTS = { capa: { pos: [8, 5, 9], at: [0, 0.4, 0] }, detalhe: { pos: [3, 2, 4], at: [0, 1, 0] } };
  let shot = SHOTS.capa; const p = new THREE.Vector3(...shot.pos);
  onSlide(({ slide, step, instant, opening }) => {   // toda troca de slide ou de passo
    shot = SHOTS[slide.dataset.shot] || shot;
    if (instant) p.set(...shot.pos);                 // salto, PDF, movimento reduzido
    // opening: o deck acabou de abrir — toque a entrada da capa (montar, acender…)
  });
  onFrame((t, now, dt) => {
    p.set(damp(p.x, shot.pos[0], 0.55, dt), damp(p.y, shot.pos[1], 0.55, dt), damp(p.z, shot.pos[2], 0.55, dt));
    camera.position.copy(p); camera.lookAt(...shot.at);
  });
});
</script>
```

- `onSlide(fn({ index, slide, step, instant, opening }))`: chamado a cada troca de slide e de passo (só para o mundo persistente). Leia `slide.dataset.*` para decidir a tomada e o estado; `step` dirige o que acontece dentro do slide (ex.: a cada clique, o kit se monta numa ordem diferente).
- **Abertura do deck:** a primeira tomada chega com `opening: true` e `instant: false` — a capa toca a entrada dela ao abrir, mesmo que o Three.js carregue depois do primeiro slide. `instant` vem `true` só no PDF, com movimento reduzido ou quando o link abre direto noutro slide/passo (`#7`): aí a câmera já está na tomada. Use `entrando || opening` para decidir a entrada (um slide opaco entre a capa e o slide 2 não muda a tomada vista). O QA refaz a abertura com `Slidex.goto(0, { opening: true })` (`motion-frames <deck> 1 0`, `frames <deck> 1:0:…`).
- **O verbo é do assunto.** O template (`templates/world/mundo.js`) mostra "montar" (peças separada ↔ montada) por ser o mais curto; a máquina de tomadas serve a qualquer verbo e o comentário do topo dele tem o esqueleto de cada um: **projetar** (fonte → objeto → plano; a imagem no plano é a mesma geometria projetada), **cortar** (`clippingPlanes` + tampa no plano do corte, um plano por clique), **percorrer** (`CatmullRomCurve3` + marcador em `getPointAt(t)`, câmera seguindo), **abrir/perfurar** (`discard` no shader dentro do contorno + paredes extrudadas), **acumular/classificar** (`InstancedMesh`, cor/posição por estado), **deformar** (malha na CPU ou `morphTargets`).
- **Estrutura interna nasce da externa:** canal, núcleo, fio, polpa saem do MESMO eixo/perfil da peça que os contém (o perfil encolhido, o tubo ao longo do eixo da raiz), nunca de uma curva desenhada à parte — assim não furam a parede. O template tem o exemplo (`LatheGeometry` da raiz e do canal com o mesmo `perfil(t)`).
- **Foco por peça = material próprio por peça.** Esmaecer com `opacity` num material compartilhado apaga todas as peças que o usam.
- `data-world` no slide = fundo transparente (o mundo aparece). Slides sem `data-world` cobrem o mundo; ele só é renderizado quando algum slide com `data-world` está na tela ou saindo.
- **Slide opaco com `data-shot`:** só leve a câmera para a tomada; a coreografia (montar, quebrar, encher) começa quando um slide `data-world` aparece (`slide.hasAttribute('data-world')`). Senão ela roda escondida e o público vê o fim. O template faz isso, e num slide opaco **sem** `data-shot` leva a câmera para a tomada do próximo slide que tem uma (não é preciso repetir `data-shot` em todo slide opaco).
- **Rótulo preso ao objeto:** `api.label(el, objeto3D, { offset: [x, y, z], world, px })` — o `offset` está nos **eixos do próprio objeto** (gira e escala com ele): numa peça de revolução deitada (`LatheGeometry` com `rotation.z = π/2`), `[0, 0.9, 0]` aponta para o lado e o rótulo vai parar longe. `world: true` lê o `offset` nos **eixos do mundo**, a partir da origem do objeto (acima = +y, sempre); `px: [dx, dy]` desloca depois da projeção, em px do slide. Para um ponto exato da peça (a ponta da agulha), uma âncora `Object3D` filha da peça continua valendo. O engine projeta o ponto a cada quadro (e na tomada do PDF) e põe `left/top` (px do slide) e `--sx-label-x/-y` no elemento; seu CSS faz o resto (`position: absolute`, `translate`, fio-guia). Rótulo é HTML, nunca texto na textura: o lint mede tamanho e contraste. Rótulo que fica **em cima** do objeto leva placa opaca e `data-on-world` (o `world-occlusion` o ignora). Muitos níveis próximos (degraus, camadas): rótulos numa **coluna** ao lado, com fio até cada nível — empilhados no objeto eles se cobrem.
- **Rótulo dentro de um contêiner:** o engine posiciona o rótulo pelo bloco de referência real dele (qualquer filho do slide com `position: relative` serve), na tela e no PDF — inclusive em cena dentro do slide (`data-scene` num contêiner).
- **Chão, sombra, fundo:** `obj.userData.fundo = true`. A tomada do PDF continua com eles; a máscara do QA (`world-occlusion`, `world-edge`) não os conta como objeto — mas o contraste do texto conta (`world-contrast`: título escuro sobre filme escuro acusa).
- **Tempo do 3D nos quadros:** o `frames.mjs` e o `motion-frames.mjs` usam um relógio virtual (`scripts/qa-clock.mjs`): no clique o tempo da página para e avança em passos exatos de 1/60 s até o instante pedido — `t` e `dt` do `onFrame` são os de uma máquina a 60 quadros/s mesmo no swiftshader (antes o `dt` limitado a 0,1 s deixava o 3D em câmera lenta e o "fim" com fantasmas, e a captura de ~2 s tornava o "900 ms" um intervalo). Use só `t`/`dt`/`now` recebidos (ou `performance.now()`), não `new Date()`, e o 3D fica certo no quadro. Ao vivo o `dt` continua limitado a 0,1 s (volta de aba sem salto).
- **Duração para o QA:** `api.busy(segundos)` quando a cena começa um movimento (fim da última peça, voo da câmera). Simulações em canvas usam `Slidex.busy(ms)`. `busy(0)` também é declaração ("este passo não move nada meu"). `motion-frames` soma esse tempo (`Slidex.busyDeclared`: ms do clique ao fim declarado) e `frames … :fim` espera por ele; sem declaração, o QA mede só o CSS e avisa. **Movimento que não termina** (a areia que escorre, partículas de fundo) não é `busy`: `data-loop="o que o movimento mostra"` no `<canvas>` (ou num ancestral), como num loop de CSS — o QA o tira da conta e mostra o motivo.
- **Enquadramento com texto:** desloque o objeto na tela sem mudar a câmera, com deslocamento de lente: depois de `updateProjectionMatrix()`, `camera.projectionMatrix.elements[8] = s` (s > 0 leva o objeto para a esquerda; s < 0, para a direita) e recalcule `projectionMatrixInverse`. O texto fica de um lado, o objeto do outro.
- **Vista explodida como fio condutor:** um estado `a ∈ [0, 1]` por peça (0 separada, 1 montada) com tweens; os slides de material focam uma peça (as outras esmaecem com `opacity`), e um slide posterior monta tudo — o público reconhece as peças que viu antes.
- **PDF/QA:** não há mundo atrás das páginas impressas; o engine chama `onSlide(..., instant: true)` para cada slide com `data-world`, renderiza e insere a imagem como fundo daquele slide (`img.sx-world-shot`, o passo impresso: o último ou `data-print-step`). Faça o estado final de cada tomada ser bonito. O `snapshot` olha os pixels dessa imagem: texto sobre o objeto (`world-occlusion`) e objeto cortado na borda (`world-edge`).
- **QA de todos os passos:** no `?print`, cada slide `data-world` também recebe uma imagem escondida por passo, `<img class="sx-world-qa" data-step="k" hidden>` (meia resolução, com `data-qa-mask` quando há `userData.fundo`), para o QA de pixels conferir oclusão e borda em **cada** passo — a raiz cortada no passo 1 não aparece na tomada do último.
- **QA da órbita e do ponteiro:** ao vivo a câmera gira (giro ocioso) e segue o mouse; o objeto pode encostar no título só nesses extremos. Registre `api.onPose(fn)`: no `?print` o engine chama `fn({ giro: ±1, x: ±0.5, y: ±0.5, name })` (os quatro cantos) e gera `img.sx-world-qa[data-pose]` no passo impresso; `fn(null)` volta ao normal. Na `fn`, ponha a câmera onde o seu `onFrame` a poria com `sin(giro) = pose.giro` e `pointer = pose` (o template faz isso com a mesma função `orbitar`).
- **`data-print="passos"` vale para o mundo:** o engine copia o slide uma vez por passo e cada cópia recebe a tomada do seu passo (`onSlide` com `step = k`, `instant: true`). Para um processo em 3D (cortes axial → coronal → sagital, a segmentação passo a passo), o PDF mostra cada etapa. O `onSlide` precisa depender só de `slide.dataset.*` e `step` (não de ids, que a cópia não tem). **Rótulos nas cópias:** registre-os com `querySelectorAll('[data-rotulo]')` (a cópia tem o seu); a visibilidade pode vir do CSS do passo (`.seq[data-step="5"] .rotulo { opacity: 1 }`) **ou** do estado do mundo no `onFrame` — cada página guarda o rótulo como ele estava na tomada **dela** (antes, a última tomada encenada valia para todas e o rótulo sumia das páginas por passo).
- Movimento reduzido: `instant` vem `true`; pule direto para a tomada e pare órbitas.
- Desempenho: uma malha deformada na CPU (ex.: um lençol de 130×130) com `computeVertexNormals()` só quando muda.

## Câmera que entra na imagem (`data-camera`)

Num clique, a imagem viaja até ocupar a tela, centrada no achado; voltar faz o caminho inverso.

```html
<section class="sx-slide">
  <h2 class="sx-title esmaece">Fratura do instrumento</h2>
  <div class="foto" data-camera="dentro: 43% 57% 1.4">
    <img src="assets/rx.jpg" alt="…">
    <div class="anel" style="--x:36%;--y:51%" data-step data-state="dentro" data-anim="lock" data-delay="1000"></div>
  </div>
</section>
```

- `data-camera="estado: fx fy zoom; outro: …; depois: none"`: `none` volta ao plano aberto num passo seguinte (os estados se acumulam). Enquanto o slide tem o estado (vindo de um `data-state` num passo), o elemento escala `zoom` vezes e o ponto (fx, fy), em % do próprio elemento, vai para o centro do slide. O último plano listado cujo estado está ativo vence.
- Movimento de câmera: 1,3 s com curva lenta-rápida-lenta (`data-camera-duration` muda). Com movimento reduzido, corte seco; no PDF, a imagem aparece inteira (sem zoom), com as marcas.
- O elemento sobe de camada (`z-index`). Durante o mergulho ele recebe a classe `sx-dived` e a variável `--sx-zoom` (animada junto): marcas de dentro mantêm a espessura com `border-width: calc(5px / var(--sx-zoom))` e rótulos com `scale: calc(1 / var(--sx-zoom))`. Para tirar o resto de cena: `.sx-slide:has(.sx-dived) .esmaece { opacity: 0 }`.
- A marca entra **depois** da câmera chegar (`data-delay` ≈ 1000).
- Resolução: o zoom amplia os pixels. Imagem pequena (< 800 px) aguenta 1,4–1,9×; acima disso fica borrada. Peça o original em alta.

## Simulação em SVG por passo

**No PDF:** `data-print-step="k"` imprime o passo k em vez do último; `data-print="passos"` imprime uma página por passo: SVG/HTML, o mundo 3D persistente (uma tomada por cópia), cenas dentro do slide (começam no passo da cópia) e canvas cujo script roda **uma instância por slide** (`querySelectorAll`, sem `id` — a cópia não tem ids) e lê `slide.dataset.step` no `?print` (veja `receitas/juros-compostos.js`). Escolha conscientemente: o estado final de um processo costuma ter perdido a causa.

**Desenho feito por script nas cópias por passo.** As cópias nascem antes dos scripts do deck rodarem (por isso `querySelectorAll` as encontra) e não têm `id` (o `id` vira `data-print-of="regua"`). Depois que os scripts rodam, no `?print`:

1. **Gancho por cópia:** `Slidex.onPrintCopy(({ copy, step, original }) => …)` é chamado para cada cópia — desenhe ali o que o seu script desenha por id (a régua, o canvas, a tabela), no passo `step`. Registre no nível de cima do script (enquanto ele roda), não depois.
   ```js
   const regua = (g) => { /* cria as linhas dentro de g */ };
   regua(document.getElementById('regua'));                                     // o original (último passo)
   Slidex.onPrintCopy(({ copy }) => regua(copy.querySelector('[data-print-of="regua"]')));   // cada cópia
   ```
2. **Cópia automática do que foi gerado por id:** se ninguém desenhou na cópia, o engine copia para ela o que o script gerou dentro do elemento com `id` no original (filhos e atributos de desenho: `d`, `points`, `transform`…). Sai o desenho do **último** passo; se ele muda com o passo, use o gancho. Canvas não se copia (o desenho não é marcação).
3. **Conferência:** compara as páginas do mesmo slide; um desenho, canvas ou tabela que o script preencheu em umas e deixou vazio (como foi clonado) em outras, visível ali, vira aviso — `console.warn` e `Slidex.printIssues` (`[{ level, page, msg }]`), que o `export-pdf` imprime ("canvas `<canvas#vaso>` sai VAZIO no PDF por passo (passo 0…)"). Pega o `getElementById` num canvas e o `querySelector` que só acha a primeira cópia. Vazio de propósito naquele passo: `data-print-vazio` no elemento. Também avisa a regra CSS com `#id` de dentro do slide (nas cópias ela não vale: use classe).

O mais simples continua sendo **classe + `querySelectorAll`**, uma instância por slide: aí cada cópia se desenha sozinha no seu passo.

Para mostrar um mecanismo (o que acontece se…), desenhe o esquema em SVG e deixe o **estado do slide** dirigir as peças com CSS: `data-step data-state="erro"` num rótulo, e regras como `.sx-slide[data-state~="erro"] .agulha { transform: translateY(170px) }`.

- Peças que se movem: `transform-box: view-box` e `transform-origin` em px do `viewBox`.
- Revelar uma área (líquido subindo, parede escavada): `clip-path: inset(…)` com transição.
- Rotação de lima, broca ou parafuso: traço tracejado com `stroke-dashoffset` em loop, ou um zigue-zague periódico que desliza dentro de um `clipPath`.
- Estados se acumulam (o passo 2 ainda tem `erro`): regras do passo seguinte vêm depois no CSS e sobrescrevem.
- Desligue tudo no PDF e com movimento reduzido: `.sx-print .sim *, .sx-reduced .sim * { transition: none !important; animation: none !important; }` (o estado final aparece direto).
- Assentamento: uma simulação pode passar de 1,5 s (até ~2,3 s) porque conta uma sequência de causa e efeito; diga isso nas notas.

## Vídeo por capítulos (`data-chapters`)

Um vídeo de demonstração vira capítulos: cada clique toca um trecho e para no fim dele.

```html
<video src="assets/tecnicas.mp4" poster="assets/tecnicas-poster.jpg" muted playsinline preload="auto"
       data-chapters="0|38.6|100.3|138.5|171.6"></video>
<ol class="capitulos">
  <li data-chapter-go="1">Stibbs<small>Grampo – Arco + Lençol</small></li>
  <li data-chapter-go="2">Ingraham<small>Lençol + Grampo – Arco</small></li> …
</ol>
<button data-sound aria-pressed="false">Som</button>
```

- `data-chapters` = inícios dos trechos + o fim do vídeo; o engine cria os cliques (não ponha outros `data-step` no slide). Passo k = capítulo k tocando. Clicar no meio de um capítulo pula para o próximo; voltar estaciona no início do capítulo anterior. A classe do capítulo atual sai de `.slide[data-step="k"]`.
- `[data-chapter-go="k"]` vai direto ao capítulo k; `[data-sound]` liga/desliga o áudio (`aria-pressed`). Som começa desligado: a trilha cortaria no fim de cada capítulo.
- Prepare o arquivo com `scripts/video-prep.mjs` (tira tarjas, acha cortes e legendas, 720p, pôster). No PDF fica o pôster.
- Ponha nos botões a ligação com a teoria (a notação do slide anterior), não só o nome.

## Holofote (`.sx-spotlight`)

`<section class="sx-slide sx-spotlight">`: uma luz suave segue o ponteiro (o engine escreve `--sx-mx/--sx-my`; ociosa, deriva sozinha). Ajuste com `--sx-spot` (cor) e `--sx-spot-size`. Bom para vitrines de peças e catálogos, com um grupo destacado por clique (`.slide[data-step="k"] .grupo:not(.gk) { opacity: .18 }`).

## Carrossel 3D (`.sx-carousel`)

```html
<div class="sx-carousel">
  <div class="sx-carousel-item"><img src="assets/a.png" alt="…"><b>00</b></div> …
</div>
```
Um item à frente por clique (o engine cria os cliques e marca `.is-front`); entra girando. Ajuste `--sx-step-angle` (40deg: vizinhos visíveis dos lados), `--sx-carousel-radius` (760px), `--sx-item-w/h`. No PDF aparece o último item.

## Passo a passo rolante (`.sx-reel`)

```html
<h2 class="sx-sr">Passo a passo</h2>
<div class="sx-reel" data-label="Passo a passo"><ol><li>Anestesia</li><li>Seleção e teste do grampo</li> …</ol></div>
```
O engine monta o número gigante que rola (01, 02…), a janela com o passo atual nítido e os vizinhos apagados, e a barra de progresso; um passo por clique. Altura com `--sx-reel-h` (340px). `.sx-sr` dá um título para leitores de tela e para o QA sem aparecer. No PDF a lista desenrola: todos os passos numerados (tamanho com `--sx-reel-print`, padrão 40).

## Portal (mergulho numa lente)

```html
<section class="sx-slide">
  <div class="lente" data-portal style="width:520px;height:520px;border-radius:50%;background:url(assets/detalhe.jpg) center/cover"></div>
  …
</section>
<section class="sx-slide" data-transition="portal">…o que há "dentro"…</section>
```

O slide atual amplia em direção ao elemento `data-portal` e o próximo se abre num círculo que nasce dele. Voltar faz o caminho inverso. Sem `data-portal`, o mergulho é pelo centro.

## Transições de shader (WebGL): quando a passagem é a explicação

Shaders entre imagens dos dois slides, preparadas antes do clique na resolução da tela. Detalhes técnicos, regras e QA em `motion.md`. A escolha é pelo **verbo da passagem**, nunca pelo efeito:

| A passagem diz… | `data-transition` | Ponto (`data-portal`) | Exemplo de assunto |
|---|---|---|---|
| "isto se desfez / desapareceu" | `particulas` | — | evaporação, esquecimento, uma hipótese descartada |
| "isto quebrou" | `estilhacar` | onde bate o impacto | fratura, falha de material, mito derrubado |
| "isto se espalhou a partir daqui" | `liquido` | onde cai a gota | irrigação, contágio, difusão de um fármaco |
| "virou a página" | `dobra` | — | capítulo novo, versão nova de um documento |
| "vamos para dentro / mais perto" | `tunel` | o detalhe onde se mergulha | escala (órgão → célula), zoom num dado |
| "isto se transformou nisto" | `metamorfose` | — | metamorfose, reação química, um estado que vira outro |
| "o sinal falhou" | `glitch` | — | erro de sistema, dado corrompido, desinformação |
| "veja por outro ângulo" | `vidro` | — | outra perspectiva do mesmo problema |

```html
<section class="sx-slide">…<div class="trinca" data-portal></div>…</section>   <!-- o que se quebra -->
<section class="sx-slide" data-transition="estilhacar">…o que vem depois da ruptura…</section>
```

- Um por seção. O slide chega inteiro (as entradas dele não tocam por cima). Voltar toca ao contrário.
- Cai para `fade` com movimento reduzido, sem WebGL, com clique apressado, com mundo 3D/morph, e — **no deck aberto da pasta** — em slides com imagens locais (o Chrome proíbe ler esses pixels). Entregue e apresente o **HTML único** (`bundle.mjs`): lá tudo funciona.
- Só uma GPU de verdade mostra a fluidez (60 fps em 4K); o QA (swiftshader) mostra os quadros certos pelo relógio virtual, não a velocidade.

## Imagem anotada

```html
<figure class="sx-annotate" style="height:900px;aspect-ratio:960/1431;margin:0">
  <img src="assets/obra.jpg" alt="…">
  <div class="sx-box" style="--x:35%;--y:19%;--w:23%;--h:8%" data-step="1" data-anim="lock">
    <span class="sx-box-label">olhos <small>sem contorno</small></span>
  </div>
  <div class="sx-box is-accent is-below" style="--x:37%;--y:28%;--w:15%;--h:6%" data-step="2" data-anim="lock">
    <span class="sx-box-label">sorriso</span>
  </div>
  <div class="sx-pin is-below" style="--x:9%;--y:38%" data-step="3" data-anim="pop">
    <span class="sx-pin-label">perspectiva aérea</span>
  </div>
</figure>
```

- Coordenadas em % da imagem. Mantenha o `aspect-ratio` do contêiner igual ao da imagem para as % baterem.
- Para achar as coordenadas: abra a imagem (Read), estime em pixels e divida pelas dimensões. Confira no snapshot.
- `lock` = retícula que "trava" no alvo. Rótulos curtos (1–3 palavras); a explicação vai num `sx-callout` com o mesmo número de passo.
- Variações de rótulo do pino: `is-left`, `is-below`, `is-above`. O pino é estático; `is-live` liga um pulso, só para dado realmente ao vivo.
- Serve para: obras de arte, anatomia, mapas, circuitos, telas de produto, fotos de campo.

## HUD (visor)

```html
<div class="sx-media" style="position:relative;height:720px">
  <img src="assets/vista.jpg" alt="">
  <div class="sx-hud">
    <div class="sx-hud-data is-tl"><span>ALT</span><b>40 m</b></div>
    <div class="sx-hud-data is-br"><span>DIST</span><b data-anim="count" data-count="128">128</b></div>
  </div>
</div>
```

## Odômetro

`<span data-anim="roll">2.026</span>`: cada dígito gira numa roda; os da direita giram mais. Funciona com separadores (`.`, `,`, `%`, `R$`). Use para anos, preços e medidas de impacto. Para número com casas decimais animadas, prefira `count`.

## Mosaico

`data-anim="tiles"` num **contêiner** (não direto no `<img>`): uma grade de blocos na cor do fundo se desfaz em ordem aleatória. `data-cols="24"` controla a granulação; `--sx-tile` muda a cor dos blocos (ex.: acento).

## Palavra gigante atrás do objeto

```html
<section class="sx-slide sx-center">
  <div class="sx-hero-type">ROADSTER</div>
  <img class="sx-subject" src="assets/produto-recortado.png" alt="…" style="height:620px">
</section>
```

`is-outline` deixa só o contorno. `--sx-hero-size` ajusta o tamanho. Funciona melhor com objeto recortado (PNG com transparência) ou com cena 3D na frente.

## Letreiro (marquee)

```html
<div class="sx-marquee is-band">
  <div class="sx-marquee-track"><span>LIDAR 360°</span><span>249 g</span><span>8K/60 HDR</span></div>
</div>
```

O engine duplica o conteúdo para o loop ficar contínuo. `--sx-marquee-speed: 20s` acelera. No PDF fica parado.

Use com parcimônia: conteúdo que corre sozinho exige uma atenção que não conquistou e esconde metade do texto a cada instante. Serve para uma faixa de especificações num lançamento, nunca para conteúdo que a plateia precisa ler. Declare a exceção com `data-lint-ignore="marquee"`.

## Antes / depois

```html
<div class="sx-before-after" style="height:640px">
  <img src="assets/antes.jpg" alt="Antes">
  <div class="sx-after" data-step="1" data-anim="reveal" data-duration="1300"><img src="assets/depois.jpg" alt="Depois"></div>
  <span class="sx-ba-tag is-left">Antes</span>
  <span class="sx-ba-tag is-right" data-step="1" data-anim="fade">Depois</span>
</div>
```

## Troca de destaque (swap)

```html
<div class="sx-swap" style="height:800px">
  <img src="assets/guitarra.png" alt="">
  <img src="assets/harpa.png" alt="" data-step data-anim="blur">
  <img src="assets/violino.png" alt="" data-step data-anim="blur">
</div>
```

Os filhos se sobrepõem; cada passo traz o próximo por cima, mantendo título e layout fixos.

## Cuidados

- **Numeração de passos:** passos sem número recebem números **depois** do maior número explícito do slide. Num slide que mistura elementos sincronizados (caixa + texto do mesmo passo), numere todos explicitamente. No `?print` o engine avisa o slide que mistura os dois (`console.warn` + `Slidex.printIssues`, impresso pelo `export-pdf`): legendas `data-step="1/2/3"` + imagens com `data-step` sem número viram 6 cliques, não 3.
- **PDF/QA mostram o estado final** (último passo). Projete esse estado para ser legível.
- **Sem internet:** o Three.js é local (`slidex/vendor/three.src.js`) e o HTML único embute ele, os vídeos e as fontes. Ainda dependem de rede: KaTeX e o `GLTFLoader` (CDN), e as fontes na **pasta** do deck. Para apresentar offline, entregue o HTML único gerado com internet e confira com `clickthrough` (bloqueia toda a rede).
- **Desempenho:** parallax, 3D e vídeo pausam fora do slide visível. Mesmo assim, evite mais de 2–3 slides pesados seguidos. As transições de shader preparam as fotos dos slides vizinhos enquanto o apresentador fala (dezenas de ms numa máquina boa) e guardam só três texturas na GPU.
