# Acervo 3D do Slidex

Objetos 3D de odontologia com acabamento de vitrine (luz de estúdio, materiais físicos, cortes limpos), prontos para entrar num deck Slidex e abrir **do disco, sem internet**. Catálogo navegável: [`index.html`](index.html) · visualizador ao vivo de qualquer objeto: [`ver.html?obj=<id>`](ver.html) · dados: [`catalogo.json`](catalogo.json) (o `catalogo.js` é gerado dele, para as páginas abertas do disco).

## Objetos

| Objeto | O que é | Materiais | Depende de | Malha pré-gerada | Nível |
|---|---|---|---|---|---|
| [`dente-36`](objetos/dente-36/ficha.md) | Primeiro molar inferior esquerdo (36) com canais; acesso coronário (com abertura progressiva) e linhas centrais dos canais | comum | — | padrao, ultra (+ acesso) | piloto |
| [`arcada`](objetos/arcada/ficha.md) | Arcadas superior e inferior permanentes (FDI 11–48) | arcada e imagem | — | padrao | piloto |
| [`tomografia`](objetos/tomografia/ficha.md) | Tomografia (CBCT) do 36 no osso: voxels e cortes axial, coronal e sagital | arcada e imagem | `dente-36`, `arcada` | padrao | piloto |
| [`lima-niti`](objetos/lima-niti/ficha.md) | Lima endodôntica de NiTi (rotatória/reciprocante); segue qualquer linha central 3D (os canais do 36) | instrumentos | — (usa `dente-36` se estiver no deck) | — | piloto |
| [`lima-k`](objetos/lima-k/ficha.md) | Lima tipo K manual (aço inoxidável) | instrumentos | `lima-niti` | — | piloto |
| [`seringa-carpule`](objetos/seringa-carpule/ficha.md) | Seringa carpule com aspiração, tubete 1,8 mL e agulha | instrumentos | — | — | piloto |
| [`pinca-palmer`](objetos/pinca-palmer/ficha.md) | Pinça porta-grampo (estilo Palmer) | isolamento | — | — | piloto |
| [`grampo`](objetos/grampo/ficha.md) | Grampos para isolamento absoluto (para molar com asas, para molar sem asas, para pré-molar) | isolamento | `dente-36` | — | piloto |
| [`lencol`](objetos/lencol/ficha.md) | Lençol de borracha (dique de látex) | isolamento | `dente-36` | — | piloto |
| [`arco-young`](objetos/arco-young/ficha.md) | Arco de Young (porta-lençol em U) | isolamento | — | — | piloto |
| [`arco-ostby`](objetos/arco-ostby/ficha.md) | Arco de Ostby (porta-lençol circular) | isolamento | — | — | piloto |

Cada um em `objetos/<id>/`: o módulo, a `ficha.md` (medidas, fontes, o que o autor deve conferir), `previa.png` e `previas/`. Lista e dados completos: [`catalogo.json`](catalogo.json); ao vivo: `ver.html?obj=<id>`.

## Regra de ouro

**O acervo guarda objeto e técnica, nunca fatos de uma aula.** Um objeto mostra a forma (o dente, a lima, o grampo); o que se diz sobre ele (indicação, protocolo, número clínico) é da aula e do autor. E **nenhum objeto anatômico entra sem anatomia conferida**: QA automático (`scripts/geometria.py` sobre cortes do próprio objeto) e depois o autor, que é quem reprova "canal fora do eixo, coroa achatada, raízes retas iguais".

## Níveis

| Nível | Significa |
|---|---|
| `rascunho` | forma aproximada; não use em aula |
| `piloto` | completo, com QA automático de anatomia; falta a conferência do autor |
| `conferido` | o autor conferiu (registre quem e quando na `ficha.md`) |

## Usar num deck

```bash
node scripts/new-deck.mjs minha-aula --theme keynote --title "…"
node acervo/ferramentas/usar.mjs minha-aula dente-36          # copia para minha-aula/acervo/ e imprime os <script>
node acervo/ferramentas/usar.mjs minha-aula lencol arco-young  # vários de uma vez
```

O `usar.mjs` lê a entrada de cada objeto no `catalogo.json` e copia, além do núcleo, da biblioteca comum de materiais, da luz e do render: os **materiais da família** (`materiais`: `instrumentos.js`, `isolamento.js` ou `arcada.js`), as **dependências** (`depende`, em qualquer profundidade e carregadas antes: a `lima-k` leva a `lima-niti`; a `tomografia`, o `dente-36` e a `arcada`; o `grampo` e o `lencol`, o `dente-36`) e as **malhas pré-geradas** (`malhasPreGeradas`; `--sem-malhas` pula). As tags saem na ordem de carga.

Cole as tags impressas depois de `slidex/slidex.js` e escreva a cena (exemplo completo: o deck-piloto, `assets/cena-36.js`):

```html
<main class="sx-deck" data-quality="ultra">
  <div class="sx-world" data-scene="aula" data-loop="giro do dente"></div>
  <section class="sx-slide" data-world data-shot="corte">…</section>
</main>
…
<script>
Slidex.scene('aula', (api) => {
  const { THREE, scene, camera } = api;
  camera.fov = 22; camera.near = 5; camera.far = 2000; camera.updateProjectionMatrix();  // mm, lente longa
  const r = SlidexAcervo.render.instalar(api, { dof: { foco: 80 } });                  // ultra | padrão
  const luz = SlidexAcervo.luz.estudio(api, { tema: 'escuro', sombras: r.preset.sombras, raio: 16 });
  const dente = SlidexAcervo.objetos['dente-36'].criar(THREE, { qualidade: r.preset.malha });
  scene.add(dente.grupo);
  api.onSlide(({ slide, instant }) => dente.pose(slide.dataset.shot === 'corte' ? 'corte-longitudinal' : 'inteiro', { instantaneo: instant }));
  api.onFrame((t, now, dt) => { dente.atualizar(dt); camera.position.set(0, 4, 80); camera.lookAt(0, 0, 0); luz.atualizar(); r.foco(80); });
});
</script>
```

Rótulos: `api.label(el, dente.ancoras.MV)` (HTML, nunca texto na textura).

Lima no canal do 36: `dente.pose('acesso-corte')`, `dente.modelo.add(lima.grupo)`, `lima.seguir(dente.canais.MV, { profundidade: 0, acima: 9 })` e `lima.pose({ profundidade: 1, motor: 1 })` (as coordenadas dos canais são as do modelo do dente). A lima que cabe no canal do modelo é a 15/.04 (ficha da lima).

## API comum dos objetos

`SlidexAcervo.objetos[id].criar(THREE, opts)` devolve:

| Campo | O que é |
|---|---|
| `grupo` | Object3D raiz (mm, centro na origem, +y para cima) |
| `partes` | malhas nomeadas (`esmalte`, `dentina`, `polpa`…) |
| `poses` / `pose(nome, { instantaneo, duracao })` | estados prontos; devolve a duração (para `api.busy`) |
| `atualizar(dt)` | anima as poses e o giro (`estado.velGiro`) |
| `materiais` | materiais por parte (cada parte tem o seu: esmaecer uma não apaga as outras) |
| `cortar(plano)` | corte em qualquer plano `{ o, n }`: duas metades de geometria real + tampa pintada pelo campo |
| `esfera(pose)` | (dente-36) centro e raio só do objeto, sem o que estiver pendurado no grupo: use no enquadramento, não `Box3.setFromObject` |
| `ancoras` | pontos para rótulos |
| `medidas`, `info`, `dispose()` | origem das medidas, triângulos e tempo de malha, limpeza |

Os arquivos são **scripts clássicos** que registram em `window.SlidexAcervo` (não `export`): assim abrem por `file://`, sem servidor, e o `bundle.mjs` os embute no HTML único. O Three é o do engine (`api.THREE`), passado para `criar` — nunca uma segunda cópia.

## Pastas

| Pasta | Conteúdo |
|---|---|
| `nucleo/` | campos de distância, malha (surface nets adaptativo), cortes, contornos, animação |
| `materiais/` | `materiais.js`: biblioteca PBR comum: esmalte (transmissão, IOR 1,62), dentina (+ cemento abaixo da JAC), polpa, osso cortical e trabecular, gengiva, guta-percha, aço inox, NiTi (natural/dourado/azul), resina, vidro de tubete, borracha; tampa de corte, fantasma (raio-x), polpa acesa; translucidez aproximada e cavidade "assada". Famílias: `instrumentos.js` (limas, seringa), `isolamento.js` (aço de instrumental, látex do lençol, plástico dos arcos), `arcada.js` (arcada e tomografia) |
| `luz/` | estúdio de produto (`estudio.js`: principal suave, dois recortes, preenchimento, fundo em degradê) e HDRI de estúdio Poly Haven (CC0) guardados em base64 (`hdri/*.hdr.js`) |
| `render/` | presets **ultra** e **padrão** (abaixo) |
| `objetos/<id>/` | `<id>.js`, `ficha.md`, `previa.png`, `previas/`, `secoes/` (cortes + conferência) |
| `ferramentas/` | `usar.mjs` (copia para um deck, com família, dependências e malhas), `previa.mjs` (PNG de qualquer objeto ou de um slide), `pregerar-malha.mjs`, `secoes.mjs`, `conferir-dente-36.sh`, `hdri-js.mjs`, `vendorizar-addons.mjs`, `indice.mjs` (refaz `index.html` e `catalogo.js`) |

## Qualidade: ultra × padrão

| | ultra (GPU dedicada, 2K/4K) | padrão (máquina comum, projetor) |
|---|---|---|
| Malha | passo 0,08 mm (~560 mil triângulos no 36) | 0,12 mm (~240 mil) |
| Resolução | pixelRatio × 1,5 (supersampling), buffer até 4K | ≤ 1,5 |
| Antisserrilhado | MSAA 4× no render HDR + SMAA | MSAA do canvas |
| Luz | sombras suaves (mapa 4096) + AO de horizonte (GTAO) | sem sombras; cavidade "assada" na malha |
| Câmera | profundidade de campo (Bokeh) + bloom suave | — |
| Cor | tone mapping ACES (ou AgX) + saída sRGB | igual |

Ordem de decisão: `?qualidade=ultra|padrao` na URL → `opts.qualidade` → `data-quality` no `.sx-deck` → padrão. `data-quality="ultra"` numa GPU de software (QA, máquina sem aceleração) cai para padrão sozinho; só a URL força. No deck-piloto, a tecla **Q** alterna.

Os passes de pós vêm de `three@0.160.0/examples/jsm`, vendorizados em `engine/vendor/addons/` como scripts clássicos (`SlidexAddons.usar(THREE, 'postprocessing/GTAOPass')`). O engine não muda: `render.instalar` embrulha `renderer.render`/`setSize`/`setPixelRatio` da cena.

**Sem GPU** (como neste ambiente de QA, SwiftShader) tudo roda, mas devagar e sem a nitidez real: as prévias servem para conferir forma e composição. O acabamento ultra só aparece de verdade numa GPU.

## Contribuir com um objeto

1. **Referência aberta** de forma (escaneamento de domínio público, ex.: NIH 3D; foto do autor). Nada pago, nada CC-BY-SA/NC dentro do repositório. Malha de terceiros só CC0/CC-BY/MIT, com crédito em `catalogo.json` e `THIRD_PARTY_NOTICES.md`.
2. Escreva `objetos/<id>/<id>.js` com a API comum. Prefira **campo procedural** com medidas de tabela (a estrutura interna nasce da externa: canal no eixo da raiz, camada = superfície encolhida).
3. `medidas` no módulo e na `ficha.md`, separando **medida de tabela** de **forma desenhada**.
4. Conferência: cortes (`ferramentas/secoes.mjs`) + `scripts/geometria.py` (`eixo`, `checar`); guarde em `secoes/conferencia.md`. Olhe os PNG.
5. Prévias (`ferramentas/previa.mjs objeto <id>`), entrada em `catalogo.json` (com `materiais` da família, `depende` e `malhasPreGeradas`, que o `usar.mjs` e o `ver.html` seguem), `node ferramentas/indice.mjs` (refaz `index.html` e `catalogo.js`).
6. Deck de teste com os portões do plugin: `snapshot` (0/0), `clickthrough` (sem rede), `bundle` + `clickthrough` do HTML único.
7. Nível `piloto` até o autor conferir.
