# Acervo 3D do Slidex

Objetos 3D (hoje: odontologia e o primeiro de climatologia) com acabamento de vitrine (luz de estúdio, materiais físicos, cortes limpos), prontos para entrar num deck Slidex e abrir **do disco, sem internet**. Catálogo navegável: [`index.html`](index.html) · visualizador ao vivo de qualquer objeto: [`ver.html?obj=<id>`](ver.html) · dados: [`catalogo.json`](catalogo.json) (o `catalogo.js` é gerado dele, para as páginas abertas do disco).

## Objetos

| Objeto | O que é | Materiais | Depende de | Malha pré-gerada | Nível |
|---|---|---|---|---|---|
| [`dente-36`](objetos/dente-36/ficha.md) | Primeiro molar inferior esquerdo (36) com canais; acesso coronário (com abertura progressiva), linhas centrais dos canais e canal preparado (lima 25/.08, `preparo(t)`); raízes com a curvatura média da literatura | comum | gerador de dente (`objetos/dente/dente.js`) | padrao, ultra (+ acesso, + preparo) | piloto |
| [`dente-46`](objetos/dente-46/ficha.md) | Primeiro molar inferior direito (46): o espelho exato do 36 (mesma anatomia conferida), com tudo o que o 36 tem | comum | gerador de dente + a espécie do `dente-36` (sem as malhas dele) | padrao, ultra (+ acesso, + preparo) | piloto |
| [`arcada`](objetos/arcada/ficha.md) | Arcadas superior e inferior permanentes (FDI 11–48) | arcada e imagem | — | padrao | piloto |
| [`tomografia`](objetos/tomografia/ficha.md) | Tomografia (CBCT) do 36 no osso: voxels e cortes axial, coronal e sagital | arcada e imagem | `dente-36`, `arcada` | padrao | piloto |
| [`lima-niti`](objetos/lima-niti/ficha.md) | Lima endodôntica de NiTi (rotatória/reciprocante); segue qualquer linha central 3D (os canais do 36 ou do 46); `variante: '25/.08'` = a lima do canal preparado | instrumentos | — (usa `dente-36`/`dente-46` se estiver no deck) | — | piloto |
| [`lima-k`](objetos/lima-k/ficha.md) | Lima tipo K manual (aço inoxidável) | instrumentos | `lima-niti` | — | piloto |
| [`seringa-carpule`](objetos/seringa-carpule/ficha.md) | Seringa carpule com aspiração, tubete 1,8 mL e agulha | instrumentos | — | — | piloto |
| [`pinca-palmer`](objetos/pinca-palmer/ficha.md) | Pinça porta-grampo (estilo Palmer) | isolamento | — | — | piloto |
| [`grampo`](objetos/grampo/ficha.md) | Grampos para isolamento absoluto: nº 200 a 212, 26, W8A e 00, cada um com a silhueta da foto de catálogo Golgran (chapa recortada e dobrada: placas, furo, fenda, asas, arco em fita); os tipos antigos são apelidos | isolamento | `dente-36` | — | piloto |
| [`lencol`](objetos/lencol/ficha.md) | Lençol de borracha (dique de látex) | isolamento | `dente-36` | — | piloto |
| [`arco-young`](objetos/arco-young/ficha.md) | Arco de Young (porta-lençol em U) | isolamento | — | — | piloto |
| [`arco-ostby`](objetos/arco-ostby/ficha.md) | Arco de Ostby (porta-lençol circular) | isolamento | — | — | piloto |
| [`co2-mauna-loa`](objetos/co2-mauna-loa/ficha.md) | **Climatologia, natureza *dado*:** CO₂ de Mauna Loa (NOAA GML/Scripps), 824 médias mensais como fita linha ↔ espiral, com tendência, destaque e âncoras; a malha é lida de volta no dado na conferência. Primeiro objeto feito pela esteira | — | `geradores/serie-temporal.js` e o `.dados.js` (versão e sha256 do arquivo da NOAA) | — | piloto |

Cada um em `objetos/<id>/`: o módulo, a `ficha.md` (medidas, fontes, o que o autor deve conferir), `previa.png` e `previas/`. Lista e dados completos: [`catalogo.json`](catalogo.json); ao vivo: `ver.html?obj=<id>`.

**Gerador de dente** (`objetos/dente/dente.js`, `SlidexAcervo.dente`): a máquina comum dos dentes (campo de distância → esmalte, dentina, polpa; poses, cortes, acesso coronário, linhas centrais dos canais, esfera, âncoras, cache). Cada dente é uma **espécie** = um objeto de dados (contorno da coroa, cúspides, cristas, sulcos, raízes, câmara, cornos, canais, acesso, caixa) registrado por um módulo fino: `dente-36.js` traz a espécie 36; `dente-46.js` registra `dente.espelhar('36')` (o espelho no plano sagital). `SlidexAcervo.dente.criarDente(THREE, '46', opts)` é o mesmo que `SlidexAcervo.objetos['dente-46'].criar(THREE, opts)`. Conferência de qualquer dente: `bash acervo/ferramentas/conferir-dente.sh <id>` (anatomia) e `node acervo/objetos/dente/conferir.mjs --dente <id>` (acesso e canais).

## A esteira: a aula diz o que precisa

O acervo não cresce mais só sob pedido: o roteiro de uma aula, de **qualquer** nicho, vira pedidos (o que precisa ser visto, o verbo, a natureza, a fonte de verdade, a alternativa 2D) e `node acervo/ferramentas/esteira.mjs plano <pedidos.json>` cruza com este catálogo e diz, para cada um: já existe, variação de gerador, espécie nova, objeto novo (com a primitiva que existe ou falta), externo, cenário, 2D ou recusar — com tempo, custo e pendências do autor. Por isso cada entrada do catálogo tem **`dominio`** (o nicho, com dossiê em [`dominios/`](dominios/README.md)), **`natureza`** (forma, vivo, mecanismo, processo, procedimento, dado, lugar, abstracao, estrutura, historia, hipotese, sinal, pessoa, marca, obra, metafora) e **`capacidades`** (os verbos que o objeto sabe fazer, cada um com a API real: `{ "verbo": "cortar", "api": "cortar(plano); pose('corte-longitudinal')" }`). `esteira.mjs conferir` reprova capacidade que não existe no código e domínio sem dossiê. Primitivas universais novas (série temporal, e as que faltam: partículas, grafo, superfície, terreno, crescimento, cristal…) moram em [`geradores/`](geradores/). Procedimento completo: `skills/slidex-esteira/`.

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

O `usar.mjs` lê a entrada de cada objeto no `catalogo.json` e copia, além do núcleo, da biblioteca comum de materiais, da luz e do render: os **materiais da família** (`materiais`: `instrumentos.js`, `isolamento.js` ou `arcada.js`), as **dependências** (`depende`, em qualquer profundidade e carregadas antes: a `lima-k` leva a `lima-niti`; a `tomografia`, o `dente-36` e a `arcada`; o `grampo` e o `lencol`, o `dente-36`; uma dependência também pode ser um arquivo `.js`, como o gerador de dente `objetos/dente/dente.js`) e as **malhas pré-geradas** (`malhasPreGeradas`; `--sem-malhas` pula; `semMalhasDe` lista dependências de que só vai o código — o `dente-46` usa a espécie do 36, não as malhas dele). As tags saem na ordem de carga.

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

Lima no canal do 36 (ou do 46, igual): `dente.pose('acesso-corte')`, `dente.modelo.add(lima.grupo)`, `lima.seguir(dente.canais.MV, { profundidade: 0, acima: 9 })` e `lima.pose({ profundidade: 1, motor: 1 })` (as coordenadas dos canais são as do modelo do dente). No canal NATURAL do modelo cabe a 15/.04 (ficha da lima). **Canal preparado** (desde 2026-11-28; decisão do autor: lima e cone 25/.08): `dente.preparar('preparo-corte')` e a pose `acesso-corte-preparado` dão o canal natural ∪ o volume da lima 25/.08 com a ponta no CT; `dente.preparo(t, 'MV')` anima do natural ao preparado sem regerar malha (a cena `instrumentacao` sincroniza com a ponta da lima); `lima-niti` e `cone-guta` com `variante: '25/.08'` têm a forma desse volume; quem preenche o canal (obturação, líquido) usa `campoCanal: dente.canalPreparado.espaco`. No `ver.html`: `?obj=lima-niti&canal=MV&dente=dente-46` (natural) ou `&variante=25/.08&dentePose=acesso-corte-preparado` (preparado).

## Cenas prontas

Combinações **conferidas** de objetos do acervo, já encaixadas e com **passos** animáveis, para uma aula chamar com uma linha. Ficam em [`cenas/`](cenas/) (catálogo: [`cenas/catalogo.json`](cenas/catalogo.json)); cada uma é um script clássico que registra `SlidexAcervo.cenas[id]` e usa a máquina comum `cenas/cenas.js`.

| Cena | Passos | Objetos | Conferida |
|---|---|---|---|
| [`isolamento`](cenas/isolamento/ficha.md) | dente → grampo (a pinça leva ao colo) → sobre-grampo → no-colo → arco | grampo (padrão nº 200; `grampo: '205'` etc., os de molar), lençol, arco de Young, pinça porta-grampo | 36 e 46, cada passo, animado e instantâneo; arco do grampo pela distal |
| [`acesso`](cenas/acesso/ficha.md) | fechado → abrindo → corte (com âncoras para rótulos) | o dente | 36 e 46; âncoras na camada que nomeiam |
| [`instrumentacao`](cenas/instrumentacao/ficha.md) | canal → rotação (entra até o CT; o canal se alarga com a ponta) → reciprocação | lima-niti 25/.08, canal preparado | canais MV, ML e D, 36 e 46; ponta no CT; canal × ponta |
| [`obturacao`](cenas/obturacao/ficha.md) | canal → irrigação → papel → guta → espaçador → obturação | no canal preparado: agulha 30 G, papel e guta 25/.08 (= a lima), espaçador 25, obturação | 36 e 46; cada instrumento pela receita de encaixe; cone = lima |

```bash
node acervo/ferramentas/usar.mjs minha-aula cena:isolamento cena:acesso --dente dente-36,dente-46   # a cena + TODAS as dependências
node acervo/cenas/isolamento/conferir.mjs                       # encaixe em cada passo, 36 e 46 → cenas/isolamento/conferencia.md
node acervo/ferramentas/previa.mjs cena isolamento [--dente dente-46] [--passo 2]   # prévia por passo → cenas/isolamento/previas/
```

```js
Slidex.scene('aula', (api) => {
  const c = SlidexAcervo.cenas.isolamento.montar(api, { dente: 'dente-46', qualidade: render.preset.malha });
  api.onSlide(({ step, instant }) => { const d = c.passo(step, { instantaneo: instant }); api.busy(instant ? 0 : d); });
  api.onFrame((t, now, dt) => c.atualizar(api.print ? 0 : dt));
  // câmera: c.enquadramento(step) → { centro, raio, direcao, cima } (sugestão); rótulos: api.label(el, c.ancoras[k]) com k em c.rotulos(step)
});
```

API de uma cena montada: `grupo`, `dente`, `objetos`, `passos`, `passo(i | nome, { instantaneo }) → duração` (cada passo é um **estado completo**: o seguinte anima; salto, voltar, PDF e movimento reduzido aplicam o estado já), `indice`, `atualizar(dt)`, `ocupado()`, `ancoras`, `rotulos(i)`, `enquadramento(i)`, `esfera(i)`, `mostrar(v)`, `dispose()`. Opções comuns: `dente` ('dente-36' | 'dente-46' | **uma instância já em cena**: duas cenas sobre o mesmo dente — o 36 isolado vira o 36 do acesso; troque com `mostrar(false)` / `mostrar(true)`), `qualidade`, `pai`, `passo`. **Tela × ponte é da aula, não da cena**: a cena expõe passos e enquadramentos; não força transição nem câmera. Um deck de teste com as quatro (uma por slide, tela entre capítulos, ponte dentro de cada capítulo sobre o mesmo dente) passou nos portões do plugin.

Cena nova: copie o padrão de `cenas/acesso/acesso.js` (a menor), registre em `cenas/catalogo.json` (id, arquivo, objetos, materiais, dentes, passos, ficha, conferir) e escreva `conferir.mjs` com `cenas/conferir-comum.mjs` + `ferramentas/encaixe.mjs` (em cada passo, nos dois dentes; o fim de cada coreografia = o estado instantâneo).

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
| `esfera(pose)` | (dentes) centro e raio só do objeto, sem o que estiver pendurado no grupo: use no enquadramento, não `Box3.setFromObject` |
| `ancoras` | pontos para rótulos |
| `medidas`, `info`, `dispose()` | origem das medidas, triângulos e tempo de malha, limpeza |

Os arquivos são **scripts clássicos** que registram em `window.SlidexAcervo` (não `export`): assim abrem por `file://`, sem servidor, e o `bundle.mjs` os embute no HTML único. O Three é o do engine (`api.THREE`), passado para `criar` — nunca uma segunda cópia.

## Pastas

| Pasta | Conteúdo |
|---|---|
| `nucleo/` | campos de distância, malha (surface nets adaptativo), cortes, contornos, **trilho** (curva 3D com referencial sem torção: o caminho de tudo o que entra num canal), animação |
| `materiais/` | `materiais.js`: biblioteca PBR comum: esmalte (transmissão, IOR 1,62), dentina (+ cemento abaixo da JAC), polpa, osso cortical e trabecular, gengiva, guta-percha, aço inox, NiTi (natural/dourado/azul), resina, vidro de tubete, borracha; tampa de corte, fantasma (raio-x), polpa acesa; translucidez aproximada e cavidade "assada". Famílias: `instrumentos.js` (limas, seringa), `isolamento.js` (aço de instrumental, látex do lençol, plástico dos arcos), `arcada.js` (arcada e tomografia) |
| `luz/` | estúdio de produto (`estudio.js`: principal suave, dois recortes, preenchimento, fundo em degradê) e HDRI de estúdio Poly Haven (CC0) guardados em base64 (`hdri/*.hdr.js`) |
| `render/` | presets **ultra** e **padrão** (abaixo) |
| `objetos/<id>/` | `<id>.js`, `ficha.md`, `previa.png`, `previas/`, `secoes/` (cortes + conferência) |
| `geradores/` | primitivas universais (sem nicho) que a esteira cria quando um plano aprovado pede: `serie-temporal.js` (valores no tempo: linha ↔ espiral, tendência, destaque, leitura de volta) |
| `dominios/` | um dossiê por nicho (fontes de verdade, licenças, critérios, verbos, armadilhas) e `_testes/` (os 8 nichos fictícios da prova de generalidade) |
| `cenas/` | cenas prontas (`cenas.js` máquina comum; `<id>/<id>.js`, `ficha.md`, `conferir.mjs`, `conferencia.md`, `previas/`; `catalogo.json`; `conferir-comum.mjs`) |
| `ferramentas/` | `usar.mjs` (copia para um deck, com família, dependências e malhas; `cena:<id>` copia uma cena pronta), `previa.mjs` (PNG de qualquer objeto, de um slide ou de cada passo de uma cena), `referencias.mjs` (confere `referencias.md`: `<id>` ou `--todos [--estrito]`), `pregerar-malha.mjs`, `secoes.mjs`, `conferir-dente.sh <id>` (anatomia de qualquer dente do gerador; `conferir-dente-36.sh` é o atalho do 36), `hdri-js.mjs`, `vendorizar-addons.mjs`, `indice.mjs` (refaz `index.html` e `catalogo.js`), `novo-objeto.mjs` (esqueleto de objeto novo), `encaixe.mjs` (conferência de encaixe comum), `catalogo-mesclar.mjs` (mescla `catalogo.entrada.json` no catálogo), `esteira.mjs` (plano a partir dos pedidos de uma aula, esqueleto de dossiê, conferência das capacidades × API) |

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

Três peças comuns fazem o trabalho repetido; o objeto novo só traz a forma dele.

1. **Referências reais primeiro** (fotos de vários fabricantes e ângulos, catálogos com medidas, a foto do autor; anatomia publicada): `objetos/<id>/referencias.md` e comparação lado a lado no fim (skill `slidex-acervo`). Conferido por `node acervo/ferramentas/referencias.mjs <id>` (≥ 3 referências com URL ou "foto do autor", "O que a referência mudou no modelo" preenchida, comparação lado a lado); o `conferir.mjs` do esqueleto reprova sem isso. `--todos` lista quem tem e quem não tem (os objetos antigos são backlog; `--estrito` reprova). **Licença:** o núcleo (`objetos/`) é procedural nosso ou de terceiros CC0/CC BY/MIT com crédito em `catalogo.json` e `THIRD_PARTY_NOTICES.md`. O acervo é de **uso pessoal do autor** (decisão de 2026-11-27): itens pagos, CC BY-SA, CC BY-NC ou de IA podem entrar, só em `externos/<id>/` com `LICENCA.md` (veja `externos/README.md`); avise antes de mandar o HTML único com eles para terceiros.
2. **Esqueleto**: `node acervo/ferramentas/novo-objeto.mjs <id> --familia instrumentos|isolamento|arcada|nenhuma --nome "…"` cria `objetos/<id>/` com `<id>.js` (script clássico com a API comum já registrando em `SlidexAcervo.objetos`, forma provisória e TODOs; na família instrumentos, também `seguir(curva)` pelo trilho), `ficha.md` (seções das fichas: medidas de tabela com fonte × forma desenhada, o que o autor deve conferir, nível), `referencias.md` (o modelo do §0, vazio de propósito), `conferir.mjs` (com o módulo de encaixe e a checagem das referências) e `catalogo.entrada.json`. **Variante de um gerador** (como a `lima-k` da `lima-niti`): `--base <gerador> --preset <nome>` gera um arquivo fino que chama `gerar(THREE, { ...OPCOES, ...opts }, preset)` da base (convenção de objeto-gerador; sem `gerar`, `criar(THREE, { ...opts, preset })`). `--raiz <pasta>` gera fora do acervo (teste).
3. **Forma**: preencha `<id>.js`. Prefira **campo procedural** com medidas de tabela (a estrutura interna nasce da externa: canal no eixo da raiz, camada = superfície encolhida). `medidas` no módulo e na `ficha.md`, separando **medida de tabela** (com fonte) de **forma desenhada**.
   - **Trilho** (tudo o que entra num canal ou segue uma curva: cone de guta-percha, cone de papel, espaçador, agulha, obturação): `SlidexAcervo.nucleo.trilho(curva, { retoAte = 0.6, suavizar = 3, passo = 0.02, n1 })` devolve `{ comprimento, em(s) → { p, t, n1, n2 }, ponto(s, x, z, rot), sPonta(profundidade, ct, acima), deformar(P0, N0, Pd, Nd, { sPonta, rot, y0 }), matrizReta(sPonta), maisProximo(p) → { s, d, p } }`: referencial que não torce (dupla reflexão), reta antes da entrada e depois do fim. Convenção da peça: modelada **reta, eixo +y, ponta em y = 0**; `deformar` a leva para a curva com a ponta em `sPonta`; as partes rígidas (cabo, canhão) usam `matrizReta`. É o mesmo trilho da `lima-niti.seguir` (mesmo canal = mesmo caminho). Curvas: `dente.canais.MV` (da entrada ao forame) ou `[[x, y, z], …]`.
4. **Conferência**: `node acervo/objetos/<id>/conferir.mjs` → `secoes/conferencia.md` (sai com 1 se reprovar; o esqueleto reprova enquanto houver TODO). Forma: cortes (`ferramentas/secoes.mjs`) + `scripts/geometria.py` (`eixo`, `checar`); olhe os PNG.
   - **Encaixe** (objeto dentro/encostado em outro): `ferramentas/encaixe.mjs` — `carregarAcervo([...])`, `coletarVertices(grupo, { em: dente.modelo, filtro })`, `conferirEncaixe({ pontos, camadas, regras })` com camadas = distâncias assinadas do hospedeiro (dente-36: `livre`, `polpa`, `dente`) e regras `dentro` / `fora` / `ponta` / `toca` / `medida`; `corte(...)` + `geometriaChecar(...)` para os cortes com o critério do snapshot; `relatorio(saida)` escreve o `conferencia.md` e o código de saída. Receitas no cabeçalho do módulo: **cone no canal** (dentro de `livre`, ponta na polpa, `medida` ponta → CT pelo `trilho.maisProximo`), **agulha até X mm do CT** (dentro de `livre` com `folga`, `medida` ct − s da ponta entre X ± tolerância), **grampo no dente** (`fora` do dente com folga −0,01 e `toca` por garra entre −0,01 e 0,05 mm; o lado do arco com `objetos/grampo/lado.mjs` + `encaixe.ladoDoDente(D)`, que tira a distal da anatomia do próprio dente). Exemplo completo: `objetos/lima-niti/conferir.mjs` (a lima nos canais MV, ML e D do 36).
5. **Catálogo e prévias**: `node acervo/ferramentas/catalogo-mesclar.mjs <id>` mescla `objetos/<id>/catalogo.entrada.json` no `catalogo.json` (`--seco` mostra antes; `--substituir` troca uma entrada que já existe), depois `node acervo/ferramentas/indice.mjs` (refaz `index.html` e `catalogo.js`) e as prévias (`ferramentas/previa.mjs objeto <id>`; num canal: `--extra "canal=MV&profundidade=1"`). A entrada leva `materiais` da família, `depende` e `malhasPreGeradas`, que o `usar.mjs` e o `ver.html` seguem.
6. Deck de teste com os portões do plugin: `snapshot` (0/0), `clickthrough` (sem rede), `bundle` + `clickthrough` do HTML único.
7. Nível `rascunho` → `piloto` quando o QA automático passar → `conferido` quando o autor conferir.
