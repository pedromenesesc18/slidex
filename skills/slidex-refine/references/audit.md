> Adaptado para slides a partir de **Impeccable** (`reference/audit.md`, severidades de `reference/critique.md`), © Paul Bakaus, Apache-2.0 — https://github.com/pbakaus/impeccable. Modificado: traduzido para o português e reescrito para apresentações Slidex.

# Audit — auditoria técnica e de acessibilidade de um deck

Rode checagens **mensuráveis** e gere um relatório priorizado (P0–P3). A auditoria não corrige: documenta, para os verbos corrigirem depois. Não é crítica de design (isso é `critique.md`); aqui só entra o que dá para medir ou verificar no deck renderizado, no HTML ou nos arquivos.

Regra de ouro: **cada achado vem com a evidência que o produziu** (linha do `report.json`, seletor no HTML, PNG de um passo do Playwright, saída de um comando). Achado sem evidência é opinião; marque como "inferido" ou não reporte.

## Preparação

`SLIDEX` = raiz do plugin. Rode, na ordem:

| Passo | Comando | Produz |
|---|---|---|
| 1. Snapshot (estado final, `?print`) | `node SLIDEX/scripts/snapshot.mjs <deck>` | `slide-NN.png`, `contact-sheet.png`, `report.json`, erros de JS |
| 2. PDF | `node SLIDEX/scripts/export-pdf.mjs <deck> --out <deck>/.slidex/audit/deck.pdf` | PDF para conferir fidelidade |
| 3. Bundle | `node SLIDEX/scripts/bundle.mjs <deck> --out <deck>/.slidex/audit/deck.bundle.html` | Tamanho do arquivo único |
| 4. Passadas Playwright | script da seção [Passadas](#passadas-playwright) | Clique a clique, movimento reduzido, offline, visão simulada, quadros por segundo |
| 5. Inventário | comandos da seção [Inventário](#inventário-de-arquivos-e-dependências) | Dependências externas, tamanhos de assets, vídeos |

Pergunte (ou infira e declare) **onde** o deck será apresentado: sala clara ou escura, projetor ou TV, com ou sem internet, enviado como PDF ou HTML. Várias severidades dependem disso.

## As 5 dimensões

Pontue cada dimensão de 0 a 4. Total de 20.

### 1. Acessibilidade e legibilidade

**Verifique:** contraste (incluindo texto sobre imagem e vídeo), tamanho a distância, segurança para daltonismo em gráficos, movimento reduzido, piscar, texto alternativo, notas do apresentador.

| Nota | Critério |
|---|---|
| 0 | Inacessível: texto essencial ilegível, informação só por cor ou só por animação, piscar perigoso |
| 1 | Grandes lacunas: muitos textos abaixo do piso, gráficos dependentes de cor, sem alt |
| 2 | Parcial: esforço visível, lacunas significativas (texto sobre imagem, rótulos de SVG) |
| 3 | Bom: WCAG AA quase todo atendido; lacunas pequenas e isoladas |
| 4 | Excelente: AA completo, pisos de distância atendidos em todo texto, aproxima-se de AAA no corpo |

### 2. Desempenho

**Verifique:** cenas 3D, vídeos, imagens pesadas, efeitos caros (desfoque grande, `backdrop-filter`), quadros por segundo nas transições, slides pesados em sequência.

| Nota | Critério |
|---|---|
| 0 | Trava ou engasga em transições comuns; assets gigantes por toda parte |
| 1 | Engasga nos slides pesados; vídeos e imagens sem otimização |
| 2 | Parcial: fluido na maioria, quedas nos efeitos |
| 3 | Bom: fluido; uma ou outra otimização possível |
| 4 | Excelente: fluido em qualquer transição, assets no tamanho certo |

### 3. Tematização

**Verifique:** cores e fontes via tokens `--sx-*`; nada de cor fixa no `<style>` do deck ou em `style=""` (exceto coisas com cor própria: sol amarelo, sangue vermelho); tokens de contraste da marca (`--sx-accent-ink`, `--sx-accent-bg`) quando o acento é claro; troca de tema (`T`, `data-themes`) sem quebrar.

| Nota | Critério |
|---|---|
| 0 | Tudo fixo; o tema não governa nada |
| 1 | Poucos tokens; maioria fixa |
| 2 | Tokens existem mas são usados de forma inconsistente |
| 3 | Bom: tokens em quase tudo, poucos valores fixos |
| 4 | Excelente: tudo pelo tema; troca de tema e de marca funciona sem retoque |

### 4. Saídas e ambientes

Substitui o "responsivo" da web: o canvas é fixo (1920×1080), mas a saída não é.

**Verifique:** fidelidade do PDF (estado final), funcionamento offline (fontes, KaTeX, Three.js), projetor 4:3 e 16:10 (letterbox), projetor que lava contraste, tamanho do arquivo único, abertura por `file://`.

| Nota | Critério |
|---|---|
| 0 | Só funciona na máquina do autor, com internet, em 16:9 |
| 1 | PDF quebrado ou deck cai sem internet onde vai ser apresentado |
| 2 | Funciona, com perdas: PDF com sobreposições, fontes de fallback, bundle grande demais para enviar |
| 3 | Bom: uma saída com problema pequeno |
| 4 | Excelente: PDF, HTML único, offline e qualquer proporção de tela funcionam |

### 5. Integridade de implementação

**Verifique:** regras do lint (`lint-rules.md`), uso apenas de classes e atributos documentados do engine, numeração de passos, abuso de `data-bleed`/`data-clip-ok`/`data-lint-ignore` para esconder problema real, `[confirmar]` na tela, erros de JS, conteúdo invisível. Separe achados determinísticos de julgamento visual e marque falsos positivos.

| Nota | Critério |
|---|---|
| 0 | Desvio sistêmico: classes inventadas, CSS próprio em toda parte, erros de JS |
| 1 | Falhas repetidas: muitos sinais `[IA]`, isenções escondendo erros |
| 2 | Vários problemas verificados |
| 3 | Problemas pequenos e isolados |
| 4 | Coerente e intencional: lint limpo ou com exceções justificadas |

### Faixas

| Total | Faixa |
|---|---|
| 18–20 | Excelente (polimento) |
| 14–17 | Bom (fortalecer dimensões fracas) |
| 10–13 | Aceitável (trabalho significativo) |
| 6–9 | Fraco (revisão profunda) |
| 0–5 | Crítico (problemas fundamentais) |

## Severidade (P0–P3)

| Prioridade | No deck | Exemplos |
|---|---|---|
| **P0 Bloqueia** | Impede a apresentação ou põe alguém em risco | Erro de JS que deixa slides vazios; conteúdo invisível ao vivo; texto essencial cortado; deck sem internet num local sem internet usando KaTeX/3D; piscar acima do limite; imagem essencial quebrada |
| **P1 Grave** | Dificuldade séria ou violação WCAG AA | Contraste < 4,5:1 em texto essencial; texto < 22 px; gráfico só por cor; PDF com estado final errado; loop de fundo ignorando movimento reduzido em slide longo |
| **P2 Menor** | Incômodo com contorno | Nota faltando; imagem 3× maior que o necessário; bundle grande demais para e-mail; fonte de fallback mudando quebras |
| **P3 Polimento** | Sem impacto real | `alt` pouco descritivo em imagem secundária; token fixo num detalhe |

Mantenha poucos P3: uma cauda longa de miudezas enterra o que importa.

## Checagens

Cada linha diz como verificar: **S** = relatório do snapshot (`report.json` / console), **H** = inspeção do HTML ou dos arquivos, **P** = passada Playwright (seção [Passadas](#passadas-playwright)).

| # | Checagem | Limiar | Como verificar | Severidade típica |
|---|---|---|---|---|
| A1 | Contraste de texto sobre cor sólida | ≥ 4,5:1; ≥ 3:1 se ≥ 36 px ou ≥ 28 px com peso ≥ 600 (WCAG 1.4.3) | **S**: `issues[].type == "contrast"` | P1 em texto essencial, P2 em secundário |
| A2 | Contraste de texto sobre imagem, vídeo, gradiente ou `sx-bg-glow` | Mesmo limiar, contra o pior pixel do fundo | **P**: amostragem de pixels (A2 abaixo). Hoje o snapshot **pula** esses casos (`effectiveBg` devolve `null`) | P1 |
| A3 | Contraste para projeção | Corpo ≥ 7:1 recomendado (WCAG 1.4.6, AAA); projetores lavam contraste | **S** + cálculo com os tokens; **P**: visão `reducedContrast` | P2 se < 7:1 em sala clara |
| A4 | Contraste de elementos gráficos | Barras, linhas, setas, nós ≥ 3:1 contra o fundo e entre vizinhos que precisam ser distinguidos (WCAG 1.4.11) | **H**: tokens `--sx-accent`, `--sx-border` vs `--sx-bg`; **P**: amostragem | P1 se o dado depende disso |
| A5 | Tamanho a distância | Legendas e rótulos ≥ 22 px; rótulos curtos sobre imagem (`sx-box-label`, `sx-pin-label`, `sx-hud-data`, `sx-ba-tag`) ≥ 20 px; prosa (corpo, itens de lista, texto de card) ≥ 30 px | **S**: `tiny-text` hoje avisa abaixo de 20 px, sem distinguir papéis e sem olhar SVG; **P**: varredura de tamanhos (A5 abaixo), incluindo texto de SVG | P1 abaixo do piso do papel em texto essencial; P2 prosa entre 22 e 30 |
| A6 | Texto encolhido por `data-fit` | Tamanho final ≥ piso do papel (o engine encolhe até 12 px) | **P**: `style.fontSize` final dos `[data-fit]` | P1 |
| A7 | Daltonismo em gráficos | Nenhuma série distinguível **só** por matiz; vermelho×verde nunca como único par (WCAG 1.4.1) | **P**: visão `deuteranopia`, `protanopia`, `achromatopsia`; **H**: legendas e rótulos diretos | P1 |
| A8 | Movimento reduzido | Com `prefers-reduced-motion`: `sx-reduced` no `<html>`, entradas instantâneas, nenhum loop contínuo; a sequência continua existindo como passos | **P**: passada `reducedMotion: 'reduce'` + dois prints com 1,5 s de diferença devem ser idênticos | P1 em slide de leitura longa; P2 em capa |
| A9 | Conteúdo em movimento automático | Loop que começa sozinho e dura > 5 s precisa ter motivo (WCAG 2.2.2): `sx-marquee`, `sx-bg-aurora`, parallax ocioso, `sx-flow`, cena 3D girando | **H**: classes e `data-scene`; **P**: prints com intervalo | P2 |
| A10 | Piscar | Nada com mais de 3 alternâncias claro↔escuro por segundo em área grande (WCAG 2.3.1) | **H**: CSS do deck (`@keyframes` com `steps`, `opacity` 0↔1 rápido), vídeos; **P**/ffmpeg: luminância quadro a quadro | P0 se acima do limite |
| A11 | Texto alternativo de imagens | `<img>` de conteúdo com `alt` que diz o que a imagem mostra; decorativa com `alt=""`; `sx-bg-media` com `alt=""` só se o overlay disser o essencial | **H**: `grep -o '<img[^>]*>'`; **P**: consulta no DOM | P2 (P1 se a imagem é o argumento) |
| A12 | Texto alternativo de diagramas | `svg.sx-diagram` e gráficos SVG com `role="img"` + `aria-label` descrevendo o mecanismo; cena 3D (`sx-scene`) e vídeo com descrição equivalente (rótulo no hospedeiro ou nas notas) | **H**/**P**: `svg:not([role="img"])`, `[role="img"]:not([aria-label])` | P2 |
| A13 | Notas do apresentador | Todo slide de conteúdo (≥ 15 palavras ou com `data-step`) tem `sx-notes` com o roteiro, não a cópia do slide | **S**: `hasNotes`; **H**: comparar texto das notas com o do slide | P2 |
| A14 | Fidelidade do PDF | Páginas = slides; estado final legível; nada sobreposto; contadores com valor final; cenas e vídeos num quadro com sentido | **H**: `pdfinfo`, `pdftoppm`; **S**: os PNGs já são `?print` | P1 |
| A15 | Dependências externas | Inventário de tudo que vem da rede: Google Fonts (`@import` dos temas), KaTeX (cdnjs, se há `sx-math`), Three.js (só se faltar `slidex/vendor/`, se há `data-scene`), GLTFLoader, imagens/fontes remotas no deck | **H**: inventário; **P**: passada offline | P0 se o local não tem internet e o deck depende; senão P1/P2 |
| A16 | Desempenho de cenas e vídeos | p95 do tempo de quadro ≤ 33 ms nas transições e cenas; vídeo ≤ 1920 px, 3–8 s, preparado para rolagem | **P**: medição de quadros; **H**: `ffprobe` | P1 se engasga na virada principal; senão P2 |
| A17 | Peso de imagens | Imagem com dimensão natural > 2× a renderizada, ou > 2 MB | **P**: `naturalWidth` vs largura renderizada; **H**: `du` | P2 |
| A18 | Tamanho do bundle | ≤ 10 MB ok; 10–25 MB envia por e-mail com risco; > 25 MB não anexa na maioria dos provedores (base64 já soma ~33%) | **H**: saída do `bundle.mjs` | P2 se o deck vai por e-mail |
| A19 | Erros de JavaScript | Nenhum `pageerror`/`console.error` | **S**: `consoleErrors` | P0 se some conteúdo; P1 senão |
| A20 | Conteúdo invisível ao vivo | Ao percorrer todos os passos, todo `[data-anim]`, `[data-step]`, `[data-count]` termina com `sx-in` e opacidade > 0 | **P**: passada clique a clique | P0 |
| A21 | Interrupção | → apertado 5× em 250 ms termina num estado coerente (slide certo, passos certos, nada a meio) | **P** | P1 |
| A22 | Proporção da tela | Em 1024×768 (4:3) e 1920×1200 (16:10), o canvas entra inteiro, barras com `--sx-stage-bg`, e o menor texto essencial continua legível | **P**: viewports alternativos | P1 se a sala usa 4:3 |
| A23 | Tokens e cores fixas | Cores literais no `<style>` do deck e em `style=""` fora das exceções | **H**: `grep -nE '#[0-9a-fA-F]{3,8}\b|rgb\(' <deck>/index.html` | P3 (P2 se quebra a troca de tema) |
| A24 | Classes inexistentes | Toda classe `sx-*` usada existe em `slidex/slidex.css` ou no tema | **H**: diff (A24 abaixo) | P2 |
| A25 | Numeração de passos | Slide que mistura `data-step` numerado e sem número | **H**/**P** | P1 se a ordem sai errada |
| A26 | Isenções abusadas | `data-bleed`, `data-clip-ok`, `data-lint-ignore` sem comentário de motivo, ou escondendo corte real visível no PNG | **H** + PNG | P2 |
| A27 | Marcadores pendentes | `[confirmar]` no texto visível | **H**: `grep -n "\[confirmar\]"` | P1 (dado pendente na tela) |

### Detalhes das checagens que pedem método

**A2 — texto sobre mídia.** Para cada elemento com texto próprio cujo retângulo cruza uma `<img>`, `<video>`, `<canvas>` ou um ancestral com `background-image`: torne o texto transparente (`color: transparent; text-shadow: none`), capture só o retângulo dele, calcule a luminância relativa de cada pixel e use o percentil desfavorável (o 90º se o texto é escuro, o 10º se é claro) como fundo; compare com a cor do texto. Desfaça o estilo depois. O PNG do Playwright pode ser lido de volta numa página em branco como `data:` URL e desenhado num `<canvas>` para `getImageData` (sem problema de origem). Se não der para automatizar, olhe o `slide-NN.png` e marque como "inferido".

**A5 — varredura de tamanhos.** No `?print`, para cada nó com texto próprio:
- HTML: `parseFloat(getComputedStyle(el).fontSize)`;
- SVG: tamanho em unidades do `viewBox` × escala real (`el.getScreenCTM().a`), porque `sx-diagram` escala com a largura. Um `sx-label-sm` de 22 unidades num SVG desenhado com `viewBox` maior que a área real vira menos de 22 px.

Papel "prosa" = texto com 40+ caracteres fora de `.sx-caption`, `.sx-cite`, `.sx-footer`, `.sx-label-sm`, `.sx-chapter`.

**A7 — visão simulada (Chrome DevTools Protocol):**
```js
const cdp = await page.context().newCDPSession(page);
for (const type of ['deuteranopia', 'protanopia', 'achromatopsia', 'blurredVision', 'reducedContrast']) {
  await cdp.send('Emulation.setEmulatedVisionDeficiency', { type });
  await page.locator('.sx-slide').nth(n - 1).screenshot({ path: `${out}/s${n}-${type}.png` });
}
await cdp.send('Emulation.setEmulatedVisionDeficiency', { type: 'none' });
```
Olhe os PNGs de cada gráfico: as séries continuam distinguíveis e identificáveis sem a legenda de cor? Confira se o PNG saiu de fato filtrado; se não saiu, use `html { filter: grayscale(1) }` via `page.addStyleTag` como teste mínimo (acromatopsia). `blurredVision` aproxima a última fila; `reducedContrast` aproxima o projetor lavado.

**A8 — movimento reduzido:** contexto com `reducedMotion: 'reduce'`. Para cada slide com `sx-bg-aurora`, `sx-parallax`, `sx-marquee`, `sx-flow`, `sx-pin.is-live`, `data-scene` ou `video`: dois prints com 1,5 s de intervalo; `Buffer.compare(a, b) === 0` esperado. O engine já desliga parallax, deriva ociosa e vídeo guiado pelo ponteiro, e troca as transições por um crossfade curto. Cenas 3D recebem `reduced` na API de `Slidex.scene`, mas quem para a rotação automática é o script da cena: se os prints diferem num slide com `data-scene`, o defeito está no script do deck (`cinematic.md`: "com movimento reduzido, pare rotações automáticas").

**A10 — piscar em vídeo:**
```bash
ffmpeg -i assets/video.mp4 -vf "signalstats,metadata=print:key=lavfi.signalstats.YAVG" -f null - 2>&1 | grep YAVG
```
Procure janelas de 1 s com mais de 3 inversões grandes de luminância média. No deck, desconfie de `@keyframes` com `steps()` ou `opacity` alternando 0↔1 em menos de 333 ms, e de builds que trocam `sx-bg-inverse` a cada passo.

**A14 — PDF:**
```bash
pdfinfo <deck>/.slidex/audit/deck.pdf | grep Pages        # = número de slides
pdftoppm -r 30 -png <deck>/.slidex/audit/deck.pdf <deck>/.slidex/audit/pdf
```
Compare com os `slide-NN.png`. Pontos específicos do Slidex:
- `data-count` e `roll` mostram o valor final escrito no HTML;
- cena 3D recebe o último passo com `instant = true` (estado final precisa ser bonito); cena com GLB assíncrono pode sair vazia;
- vídeo com `data-track="currentTime"` para no último valor; `data-scrub` fica num quadro arbitrário;
- `sx-marquee` congela no meio do texto; `sx-bg-aurora` e parallax congelam;
- todos os passos visíveis ao mesmo tempo: `sx-swap` empilha (o último fica por cima), mas passos que *substituem* conteúdo com CSS próprio podem sobrepor;
- `sx-question` mostra a resposta (`sx-answer`): se o PDF vai para alunos antes da aula, é vazamento;
- KaTeX e fontes da web precisam ter carregado no momento da exportação (exporte com internet).

**A15/A16 — inventário e vídeos:** ver [Inventário](#inventário-de-arquivos-e-dependências).

**A24 — classes inexistentes:**
```bash
grep -oE 'sx-[a-z0-9-]+' <deck>/index.html | sort -u > /tmp/usadas
cat <deck>/slidex/slidex.css <deck>/slidex/themes/*.css | grep -oE '\.sx-[a-z0-9-]+' | tr -d . | sort -u > /tmp/existentes
comm -23 /tmp/usadas /tmp/existentes
```
Classes que só existem no `<style>` do próprio deck são válidas (confira); `sx-in`, `sx-word` e outras criadas pelo engine em tempo de execução aparecem como falso positivo.

## Passadas Playwright

Um único script cobre as passadas. Salve como `<deck>/.slidex/audit.mjs` e rode com `SLIDEX=<raiz> node <deck>/.slidex/audit.mjs <deck>`:

```js
import path from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
const { loadPlaywright, launchBrowser, resolveDeck, openDeck } =
  await import(path.resolve(process.env.SLIDEX, 'scripts/lib.mjs'));

const file = resolveDeck(process.argv[2]);
const out = path.join(path.dirname(file), '.slidex', 'audit');
mkdirSync(out, { recursive: true });
const { chromium } = loadPlaywright();
const browser = await launchBrowser(chromium);
const result = {};

// 1. Clique a clique: conteúdo invisível ao vivo (A20) e interrupção (A21).
{
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  await openDeck(page, file, '');
  const total = await page.evaluate(() => window.Slidex.count);
  result.hidden = [];
  for (let i = 0; i < total; i++) {
    // Conta os passos: aperta → até sair do slide (ou até nada mudar, no último slide).
    await page.evaluate((n) => window.Slidex.goto(n, { instant: true }), i);
    const pos = () => page.evaluate(() => `${window.Slidex.index}:${window.Slidex.step}`);
    let steps = 0;
    for (;;) {
      const before = await pos();
      await page.keyboard.press('ArrowRight'); await page.waitForTimeout(60);
      const after = await pos();
      if (after === before || !after.startsWith(`${i}:`)) break;
      steps++;
    }
    // Reapresenta ao vivo (entrada animada + um clique por passo) e só então confere.
    await page.evaluate((n) => window.Slidex.goto(n), i);
    for (let k = 0; k < steps; k++) { await page.waitForTimeout(400); await page.keyboard.press('ArrowRight'); }
    await page.waitForTimeout(1800);
    const bad = await page.evaluate((n) => [...window.Slidex.slides[n].querySelectorAll('[data-anim],[data-step],[data-count]')]
      .filter((el) => !el.closest('.sx-notes') && Number(getComputedStyle(el).opacity) < 0.05)
      .map((el) => el.outerHTML.slice(0, 80)), i);
    if (bad.length) result.hidden.push({ slide: i + 1, bad });
  }
  await page.evaluate(() => window.Slidex.goto(0));
  for (let k = 0; k < 5; k++) { await page.keyboard.press('ArrowRight'); await page.waitForTimeout(50); }
  await page.waitForTimeout(1500);
  await page.screenshot({ path: path.join(out, 'interrupcao.png') });
  result.afterMash = await page.evaluate(() => ({ index: window.Slidex.index, step: window.Slidex.step }));
  await page.close();
}

// 2. Movimento reduzido (A8).
{
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, reducedMotion: 'reduce' });
  const page = await ctx.newPage();
  await openDeck(page, file, '');
  result.reducedClass = await page.evaluate(() => document.documentElement.classList.contains('sx-reduced'));
  const total = await page.evaluate(() => window.Slidex.count);
  result.moving = [];
  for (let i = 0; i < total; i++) {
    await page.evaluate((n) => window.Slidex.goto(n, { instant: true }), i);
    await page.waitForTimeout(300);
    const a = await page.screenshot();
    await page.waitForTimeout(1500);
    const b = await page.screenshot();
    if (Buffer.compare(a, b) !== 0) result.moving.push(i + 1);
  }
  await ctx.close();
}

// 3. Offline (A15): capturas sem rede para comparar com os snapshots.
{
  const ctx = await browser.newContext({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 0.5, offline: true });
  const page = await ctx.newPage();
  await openDeck(page, file, '?print');
  const n = await page.locator('.sx-slide').count();
  for (let i = 0; i < n; i++) await page.locator('.sx-slide').nth(i).screenshot({ path: path.join(out, `offline-${String(i + 1).padStart(2, '0')}.png`) });
  await ctx.close();
}

// 4. Proporções de tela (A22).
for (const [w, h] of [[1024, 768], [1920, 1200]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await openDeck(page, file, '');
  await page.screenshot({ path: path.join(out, `tela-${w}x${h}.png`) });
  await page.close();
}

writeFileSync(path.join(out, 'audit.json'), JSON.stringify(result, null, 2));
await browser.close();
console.log(JSON.stringify(result, null, 2));
```

Observações:
- `Slidex.goto(i, { stepTo, instant })` usa índice a partir de 0; os números de slide do relatório começam em 1.
- Rode a passada de quadros por segundo (A16) só nos slides pesados, com o slide anterior aberto e medindo durante a transição:
  ```js
  const frames = await page.evaluate(() => new Promise((ok) => {
    const t = []; let last = performance.now();
    const tick = (now) => { t.push(now - last); last = now; if (t.length < 120) requestAnimationFrame(tick); else ok(t); };
    window.Slidex.next(); requestAnimationFrame(tick);
  }));
  const p95 = frames.sort((a, b) => a - b)[Math.floor(frames.length * 0.95)];
  ```
  O Chromium sem interface não tem a GPU da máquina do apresentador: trate o número como indício e, se possível, meça na máquina da apresentação.
- Compare `offline-NN.png` com `slide-NN.png`. Diferenças de fonte mudam quebras de linha; se a fonte de fallback for mais larga, rode o snapshot num ambiente sem rede para ver se aparecem `overflow` e `clipped`.

## Inventário de arquivos e dependências

```bash
# Tudo que vem da rede (deck, engine e temas copiados para o deck)
grep -noE '(https?:)?//[^"'"'"' )]+' <deck>/index.html <deck>/slidex/*.css <deck>/slidex/themes/*.css | sort -u
grep -c 'data-scene' <deck>/index.html      # > 0 → Three.js: local em slidex/vendor/three.src.js? (senão, CDN)
grep -c 'sx-math' <deck>/index.html         # > 0 → KaTeX da CDN (cdnjs)

# Peso dos assets
du -ah <deck>/assets | sort -h | tail -20

# Vídeos: resolução, duração, quadros e keyframes (rolagem suave para trás exige todo quadro keyframe)
for v in <deck>/assets/*.mp4; do
  ffprobe -v error -select_streams v:0 -show_entries stream=width,height,codec_name,nb_frames:format=duration,size -of compact "$v"
  echo "keyframes: $(ffprobe -v error -skip_frame nokey -select_streams v:0 -show_entries frame=pts_time -of csv=p=0 "$v" | wc -l)"
done
```

| Dependência | Quando entra | Sem internet | Correção |
|---|---|---|---|
| Google Fonts (`@import` no topo de cada tema) | Sempre, na **pasta** do deck | Fonte de fallback do sistema: muda largura, quebras, personalidade | Entregue o HTML único: o `bundle.mjs` (rodado com internet) baixa e embute os `.woff2` (latin + latin-ext). `clickthrough` bloqueia toda a rede e falha se o arquivo único não carregar as fontes |
| KaTeX (cdnjs) | Há `sx-math` | O TeX bruto aparece no slide | Apresentar com internet, ou abrir o deck uma vez com internet e manter a aba aberta; ou converter as fórmulas finais em SVG |
| Three.js | Há `data-scene` e falta `slidex/vendor/three.src.js` (deck antigo) | A cena não aparece | Copiar `engine/vendor/` do plugin para `<deck>/slidex/vendor/`; o engine usa a cópia local primeiro e o `bundle.mjs` a embute |
| GLTFLoader / modelos GLB | Cena com `import()` | Cena vazia | Idem |
| Imagens e vídeos remotos no deck | `src="https://…"` | Imagem quebrada | Copiar para `assets/` (o `bundle.mjs` só embute arquivos locais) |

O `bundle.mjs` embute engine, tema, Three.js, imagens, vídeos locais e as fontes remotas do Google Fonts (se houver internet ao gerar; senão avisa). Continuam remotos: KaTeX, `GLTFLoader` e mídia com `src="https://…"`. Confira com `clickthrough <arquivo>.html`, que roda sem rede nenhuma.

## Relatório

```markdown
## Nota técnica

| # | Dimensão | Nota | Achado principal |
|---|---|---|---|
| 1 | Acessibilidade e legibilidade | ? | |
| 2 | Desempenho | ? | |
| 3 | Tematização | ? | |
| 4 | Saídas e ambientes | ? | |
| 5 | Integridade de implementação | ? | |
| **Total** | | **??/20** | **<faixa>** |

**Contexto assumido:** <sala, projetor, internet, como o deck será enviado>

## Veredito de integridade
<Começa aqui. Passa ou não passa: a implementação é um sistema coerente sobre o engine e o tema? Evidência verificada e sinais do lint.>

## Resumo
- Nota: **??/20** (<faixa>)
- Problemas: P0 <n> · P1 <n> · P2 <n> · P3 <n>
- Os 3–5 mais críticos: …
- Próximos passos: …

## Achados por severidade
**[P?] <nome>**
- **Onde:** slide <N>, `<seletor>` (ou arquivo)
- **Categoria:** Acessibilidade / Desempenho / Tematização / Saídas / Integridade
- **Evidência:** <linha do report.json, PNG, saída de comando>
- **Impacto:** <o que acontece com a plateia ou o apresentador>
- **Norma:** <WCAG x.y.z, se houver>
- **Correção:** <concreta>
- **Verbo:** `<verbo>`

## Padrões sistêmicos
- <ex.: "Rótulos `sx-label-sm` abaixo de 22 px em todos os 5 diagramas: o viewBox é maior que a área útil">

## O que está bom
- <práticas a manter>

## Ações recomendadas
1. **[P?] `<verbo>`**: <…>
…
```

Verbos mais comuns a partir da auditoria: contraste, cor e daltonismo → `colorize`; tamanhos e quebras → `typeset`; densidade que força texto pequeno → `distill`; movimento, loops, movimento reduzido → `animate` ou `quieter`; sobreposição e corte → `layout`; texto alternativo, notas, `[confirmar]` → `clarify`; dependências, PDF, desempenho → correção direta e depois `polish`. Termine com `polish` se houver qualquer correção.

Feche com: "Posso rodar um de cada vez, todos, ou na ordem que preferir. Rode `audit` de novo depois das correções para ver a nota subir."

Salve uma cópia do relatório em `<deck>/.slidex/audit/AAAA-MM-DD-HHMM.md`. Salvar nunca substitui entregar no chat.

**Evite:**
- achado sem impacto explicado;
- recomendação genérica;
- pular o que está bom;
- tudo como P0;
- falso positivo não verificado (olhe o PNG antes de reportar `overflow` ou `contrast`).

## Ideias para o engine/QA

- **Contraste sobre mídia no `snapshot.mjs`:** implementar A2 (amostragem de pixels sob o texto) em vez de pular quando `effectiveBg` devolve `null`; hoje texto sobre `sx-full-bleed`, `sx-bg-glow`, gradientes e vídeo nunca é medido.
- **Pisos de tamanho por papel:** `tiny-text` hoje dispara abaixo de 20 px para qualquer texto; alinhar ao princípio 9 da `slidex-design` (aviso < 22 em legendas e rótulos, < 20 em rótulos curtos sobre imagem, < 30 em prosa) e medir texto dentro de SVG com `getScreenCTM()` (hoje `svg` é pulado).
- **Piso no `data-fit`:** `fitText` encolhe até 12 px; parar no piso do papel (ex.: `data-fit-min`, padrão 30 para prosa e 22 para legendas) e avisar.
- **Cena que ignora `reduced`:** avisar no QA quando o script de um `Slidex.scene` não usa `reduced` e a cena muda entre dois quadros com movimento reduzido.
- **`--offline` no `snapshot.mjs`:** contexto Playwright com `offline: true`, para pegar `overflow` causado por fonte de fallback e TeX bruto.
- **`--vision` no `snapshot.mjs`:** gerar contact sheets com `deuteranopia`, `achromatopsia`, `blurredVision` e `reducedContrast` via `Emulation.setEmulatedVisionDeficiency`.
- **Passada interativa no QA:** checar conteúdo invisível ao vivo (A20), interrupção (A21) e loops com movimento reduzido (A8) como parte do `snapshot.mjs --live`.
- **Inventário de dependências no `report.json`:** lista de URLs remotas, cenas, fórmulas, tamanho dos assets e vídeos sem keyframes completos.
- **PDF de notas:** exportar as `sx-notes` junto (página do slide + notas), já que `.sx-notes` fica oculto no `?print`.
- **Resposta oculta no PDF para alunos:** opção `?print&handout` que esconde `sx-answer`.
