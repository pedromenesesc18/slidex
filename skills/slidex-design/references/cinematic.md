# Efeitos cinematográficos

Técnicas de sites "de lançamento" (produto em 3D, vista explodida, câmera que mergulha numa lente, imagem com caixas de detecção) traduzidas para slides. Num site elas são guiadas pela rolagem; no Slidex são guiadas pelos **passos** (cliques do apresentador) ou pelo **mouse**.

Exemplo vivo de cada uma: `examples/efeitos/index.html`.

> Regra: no máximo **um** efeito desta página por slide e **um momento "uau" por seção**. São efeitos de abertura, revelação e virada, não de rotina.

## Mapa: o que você quer → como fazer

| Quer… | Use |
|---|---|
| Fundo com profundidade que reage ao mouse ("não é vídeo") | `.sx-parallax` + camadas `data-depth` |
| Objeto 3D girando, que se desmonta no clique | `data-scene` + `Slidex.scene()` + `onStep` |
| Vista explodida sem 3D (camadas em imagem/SVG) | passo com `data-state` + CSS `.sx-reacts` |
| Personagem/produto que segue o cursor | `video[data-scrub="pointer"]` |
| Vídeo que avança até um ponto a cada clique | `video` com `data-track="currentTime" data-values="0|1.8|3.5"` |
| Entrar "dentro" de um detalhe (lente, olho, janela) | `data-portal` no elemento + `data-transition="portal"` no slide seguinte |
| Caixas de detecção / rótulos sobre imagem | `.sx-annotate` + `.sx-box` / `.sx-pin` com `data-step` |
| Visor de câmera/drone sobre mídia | `.sx-hud` + `.sx-hud-data` |
| Número que gira como contador mecânico | `data-anim="roll"` |
| Imagem que surge em mosaico de pixels | `data-anim="tiles"` no contêiner |
| Palavra gigante atrás do produto | `.sx-hero-type` + `.sx-subject` |
| Faixa de especificações correndo | `.sx-marquee` (`is-band` para faixa sólida). Raro: o QA marca `[IA] marquee` |
| Antes/depois com cortina | `.sx-before-after` + `.sx-after[data-step][data-anim="reveal"]` |
| Trocar o objeto em destaque mantendo o título (guitarra → harpa → violino) | `.sx-swap` + filhos com `data-step` |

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

O engine só carrega o Three.js (CDN) se houver `[data-scene]`. Você escreve a cena num `<script>` depois do engine:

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

- API: `THREE`, `scene`, `camera` (perspectiva), `renderer` (fundo transparente), `canvas`, `host`, `pointer`, `css('--var')`, `color('--var')` (cor do tema como `THREE.Color`), `onFrame(fn(t, now, dt))`, `onStep(fn(step, instant))`, `damp(x, alvo, tau, dt)`, `step`, `print`, `reduced` (com movimento reduzido, pare rotações automáticas).
- A cena só renderiza enquanto o slide está visível. No PDF/QA, recebe o último passo com `instant = true`: faça o estado final ser bonito.
- Modelos GLB: `const { GLTFLoader } = await import('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/loaders/GLTFLoader.js')` dentro do setup (a função pode ser `async`). Para o QA/PDF, avise que a cena carrega de forma assíncrona.
- Desempenho: 1 cena por slide, geometrias simples, `MeshStandardMaterial`. Evite sombras em tempo real e transmissão.
- Ideias para aula: molécula com ligações, órbitas, campo vetorial, sólidos geométricos que se decompõem, célula com organelas que se separam em passos.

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

## Portal (mergulho numa lente)

```html
<section class="sx-slide">
  <div class="lente" data-portal style="width:520px;height:520px;border-radius:50%;background:url(assets/detalhe.jpg) center/cover"></div>
  …
</section>
<section class="sx-slide" data-transition="portal">…o que há "dentro"…</section>
```

O slide atual amplia em direção ao elemento `data-portal` e o próximo se abre num círculo que nasce dele. Voltar faz o caminho inverso. Sem `data-portal`, o mergulho é pelo centro.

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

- **Numeração de passos:** passos sem número recebem números **depois** do maior número explícito do slide. Num slide que mistura elementos sincronizados (caixa + texto do mesmo passo), numere todos explicitamente.
- **PDF/QA mostram o estado final** (último passo). Projete esse estado para ser legível.
- **Sem internet:** Three.js e KaTeX vêm de CDN. Para apresentar offline, abra o deck uma vez com internet ou avise o usuário.
- **Desempenho:** parallax, 3D e vídeo pausam fora do slide visível. Mesmo assim, evite mais de 2–3 slides pesados seguidos.
