# Receitas — exemplos de execução (não cardápio)

> **Se o material que você recebeu é uma destas aulas**, não abra a receita dela antes de escrever suas próprias alternativas (`pensamento-cinematico.md` §1). Para calibrar o plugin, use outro material.
>
> **Leia antes `pensamento-cinematico.md`.** A solução de cada slide nasce do assunto: da pergunta "o que, se o público visse acontecer, tornaria isto óbvio?". Estas receitas são respostas que já demos a assuntos específicos (Endodontia, Isolamento Absoluto). Servem para aprender a **técnica de execução** (como montar um mundo persistente, uma membrana com física, um mecanismo SVG por passo) e as armadilhas — não para transplantar o efeito para outro assunto.

O código está em `receitas/`; os componentes genéricos estão no engine (`cinematic.md`).

**Técnica × conteúdo do exemplo.** Cada arquivo de `receitas/` começa com dois blocos: **TÉCNICA** (o que se reaproveita: a máquina de estados, a física, o truque de CSS, a armadilha) e **CONTEÚDO DO EXEMPLO — não copie** (o que era da aula de origem: textos, rótulos, números, causas, ordens, nomes, materiais). Na calibração, a técnica veio limpa, mas os **fatos** vieram junto: um modo de falha com setas de forças, a causa mecânica dele e uma distância em mm entraram (ou quase) numa aula cujo original não dizia nada disso. Antes de usar uma receita, leia só a técnica; depois de montar o slide, confira cada palavra, número, seta de força e causa contra o **seu** original. Em `simulacoes-svg.html`, o texto da aula de origem já foi trocado por marcadores «…».

## Como os exemplos nasceram (raciocínio → execução)

A tabela mostra o caminho de cada exemplo: o tipo de conteúdo, a solução que **aquele assunto** pediu e onde está o código. Para outro assunto, refaça o raciocínio; a técnica é que se reaproveita.

| O conteúdo do slide | O que fizemos naquele assunto | Arquivo / recurso |
|---|---|---|
| Um objeto ou sistema que atravessa a aula (kit, produto, órgão, máquina) | **Mundo 3D persistente**: cada slide é uma tomada; a transição é um voo de câmera; as peças se montam e se separam | `templates/world/mundo.js` (genérico) · `receitas/isolamento-mundo.js` (molar + lençol + grampo + arco + pinça) |
| Etapas de um processo, uma por capítulo | **Objeto-guia por capítulo**: a mesma cena 3D em cada abertura, mostrando a etapa | `receitas/objeto-guia-dente.js` (`data-etapa`) |
| Lista de razões / benefícios / funções | **Simulação física**: cada razão vira um evento que o público vê acontecer | `receitas/membrana-fisica.js` + `.html` (lençol elástico, partículas, lima que cai) |
| Instrumento com posições, tamanhos, ajustes | **Mecanismo em SVG por passo**: a peça gira/desce e o efeito aparece | `receitas/mecanismo-perfurador.html` |
| Definição de um acidente / mecanismo de falha | **Simulação certo × errado** em SVG, dirigida por `data-state` | `receitas/simulacoes-svg.html` (dois modos de falha lado a lado; erro de trajeto × caminho certo; limite de distância e o erro de passar dele; rótulos trocados por «marcadores») |
| Catálogo agrupado (modelos, tipos) | **Vitrine com holofote**, um grupo destacado por clique | `.sx-spotlight` + `data-step` (engine) |
| Variações especiais, uma a uma | **Carrossel 3D** | `.sx-carousel` (engine) |
| Passo a passo, protocolo, checklist ordenado | **Passo a passo rolante** (número gigante + barra) | `.sx-reel` (engine) |
| Técnicas = ordens diferentes de montar as mesmas peças | **Sequências no mundo 3D**, uma por clique | `SEQUENCIAS` no template / `TECNICAS` na receita |
| Foto clínica, radiografia, imagem com um achado | **Câmera que entra na imagem** + marca que aparece quando a câmera chega | `data-camera` (engine) · `receitas/camera-mergulho.html` |
| Vídeo de demonstração | **Vídeo por capítulos** (um trecho por clique) | `scripts/video-prep.mjs` + `video[data-chapters]` · `receitas/video-capitulos.html` |
| Escolha entre alternativas (indicação, técnica, diagnóstico) | **Sem receita.** O critério é conteúdo: só os do original; alternativa sem critério vira pergunta; a parte do objeto que o critério olha acende | `slidex-create/references/fluxo-overdrive.md` §4 "Decidir entre alternativas" |
| Tabela de números (dose, limite, referência) | **A tabela literal**, transcrita célula a célula e conferida; encenação só ao lado | componente de tabela do engine (`components.md`) · fluxo §4 "Tabelas e números" |
| Alerta, contraindicação, "nunca faça" | **Slide de alerta**: faixas, ícone que chacoalha, carimbo "NÃO", palavra que estica | `receitas/alerta.html` |
| Capa e encerramento | O mundo se monta na capa; volta montado e girando no fim; o motivo visual do original (anéis, círculos) pulsando | `receitas/isolamento-mundo.js` (tomadas `capa`/`final`) |
| **Fora da odontologia (finanças).** Crescimento que acelera (juros compostos, tração, população) — a curva parece reta no começo | **Colunas empilhadas por ano com a câmera (escala) recuando**: um clique = +10 anos; o eixo y reescala enquanto as colunas sobem; capital + juros simples numa cor (com a reta tracejada), juros sobre juros em outra | `receitas/juros-compostos.html` + `.js` (canvas 2D, rótulos em HTML) |

Um "uau" por seção, no máximo (`lint: cinematic-density`). Entre eles, slides limpos: o contraste é o que faz o uau aparecer.

## Mundo 3D persistente

**Como funciona:** `<div class="sx-world" data-scene="mundo">` atrás do deck; slides com `data-world` ficam transparentes; `data-shot` nos slides do mundo; num slide opaco sem `data-shot`, o template já leva a câmera para a tomada do próximo slide que tem uma (ela chega pronta; ponha `data-shot` no opaco só para outra tomada). `onSlide({ slide, step, instant, opening })` escolhe tomada, estado das peças e sequência (`opening` = o deck acabou de abrir: a capa toca a entrada). O verbo não precisa ser "montar": projetar, cortar, percorrer, abrir, classificar têm esqueleto no topo do template.

**Peças:** cada uma com posição montada e separada; um número `a ∈ [0,1]` por peça com tweens. Peças de revolução: `LatheGeometry` com perfil; tecido/lençol: `PlaneGeometry` deformada na CPU (furo que estica sobre a coroa, borda que cai sem arco, ondulação ao pousar), `computeVertexNormals()` só quando muda.

**Armadilhas (todas aconteceram):**
- **Câmera perto demais**: com deslocamento de lente e perspectiva, a peça corta na borda. Comece longe (distância ≈ 2–3× o tamanho do conjunto) e aproxime vendo os quadros.
- **Translucidez escreve profundidade**: peça "esmaecida" a 14% virou uma faixa escura cortando a cena. Fora de foco = `visible = false`; `depthWrite` só com opacidade ~1.
- **Relógio parado**: o mundo não renderiza atrás de slides opacos; `clock` congela. Marque `'agora'` no `onSlide` e resolva o tempo no primeiro quadro (senão a animação "já aconteceu").
- **Texto sobre o objeto**: enquadre com `shift` (lente), deixe um lado livre para o texto; título grande na capa e no fim pede objeto deslocado ~0,5.
- **Base que vira "vaso"**: gengiva/suporte grande demais domina a cena quando o lençol encolhe; reduza e apague com o estado.
- **Objeto real tem de parecer real** (lição da aula de isolamento; as peças da pinça são daquele objeto): a pinça genérica (X de tesoura, depois V simples) foi recusada por quem usa a pinça. Pegue a **foto de referência do usuário** e liste as peças visíveis (bicos com pontas dobradas e estriadas, articulação com parafuso, mola, trava, cabo em anel) antes de modelar. Mostre a ação real (pinça segura pelos furos, aperta, abre o grampo, desce, solta).
- **Coreografia escondida**: `data-shot` em slide opaco só move a câmera. Montar, quebrar e encher só começam num slide `data-world`; senão rodam atrás do slide opaco e o público vê o fim (o template já faz isso).
- **Declare a duração**: `api.busy(segundos)` quando a cena começa um movimento. O `motion-frames` e o `frames … :fim` não enxergam o 3D sem isso. `api.busy(0)` também vale ("este passo não move nada").
- **QA de todos os passos e da órbita**: o `?print` gera `img.sx-world-qa` por passo e, com `api.onPose`, nos extremos do giro e do ponteiro (veja `cinematic.md`). Processo em 3D no PDF: `data-print="passos"` no slide `data-world` (uma tomada por passo).
- **Polígono com entalhe** (`Shape`/`ExtrudeGeometry`: osso em volta das raízes, chapa com recorte): os pontos seguem a ordem do contorno, sem cruzar; um polígono que se cruza é preenchido errado pela triangulação e cobre o que devia aparecer. Renderize a peça sozinha uma vez antes de montar a cena.
- **PDF**: cada slide `data-world` recebe a imagem da própria tomada (último passo); faça o estado final de cada tomada informativo (ex.: pinça encaixando o grampo).

## Simulação física (membrana)

Corda/lençol como equação da onda (cada nó: aceleração = tensão × (vizinhos − 2·si) − amortecimento − mola de volta), presa nas pontas e no objeto; partículas com gravidade que colidem com a curva interpolada e dão impulso aos nós (`kick`). Um modo por passo (`slide.dataset.step`): emissor de partículas, gotas que grudam e acompanham a onda, objeto rígido que quica e assenta. Canvas com resolução = tamanho × `min(2, devicePixelRatio)` (nunca 2× fixo: em 1080p é desperdício e pesa no QA); laço só com o slide visível; `Slidex.busy(ms)` ao começar o movimento de cada passo (o QA lê); rótulos de preferência em HTML posicionado sobre o canvas (o lint mede contraste só no HTML; no canvas mede só o tamanho, mín. 20 px); PDF **e** movimento reduzido (não só o `?print`) desenham um **estado assentado** com o resíduo de cada passo.

## Mecanismo em SVG por passo

Roda/peça com `transform-box: view-box; transform-origin` em px do viewBox; rotação por passo com `.slide[data-step="k"]`; uma animação que precisa **re-disparar a cada passo** (o pino que desce) usa nomes de `@keyframes` diferentes por passo (`soco1`…`soco5`, mesmo conteúdo). O efeito (furo no lençol) aparece com `data-state` acumulado e atraso igual ao tempo do golpe.

## Desenho com anatomia (SVG): o que está dentro nasce do contorno

Estrutura interna (canal na raiz, polpa na coroa, vaso no órgão, fio na bainha) se **deriva** do contorno externo: ache o eixo de cada parte (o meio entre as duas paredes em várias alturas) e desenhe a estrutura em torno dele, com parede dos dois lados. Desenhada à mão separada, ela encosta numa parede e "sai" do dente — o autor vê na hora. O mesmo vale para trajetos: um fluxo "pelo canal" percorre o eixo do canal até o ápice, não uma reta pelo meio do dente; a lesão periapical fica **no ápice** de cada raiz, não entre elas. Instrumento dentro do canal segue o eixo do canal.
Vale igual para simulação em canvas: o QA lê as formas que ela desenha (desenhe a anatomia com `Path2D` a partir das mesmas strings de caminho do SVG; a mensagem cita o início do caminho e a cor). O `snapshot` mede: forma que sai do contorno (`svg-geometry`), canal encostado numa parede (`svg-geometry`) e desenhos de passos diferentes sobrepostos no fim (`step-overlap`). O sentido (um fluxo atravessando a furca, a lesão no lugar errado) continua sendo seu olho: confira cada passo contra a anatomia do original.

**PDF de um processo:** o último passo esconde a causa (a coleção some depois da incisão e sobra um risco solto). Use `data-print="passos"` no slide (uma página por passo, SVG/HTML) ou `data-print-step="k"` (o passo-resumo escolhido). Nunca deixe o efeito sem a causa no PDF.

## Simulação certo × errado (SVG)

O estado do slide dirige tudo (`data-step data-state="erro"` num rótulo). Rotação de um instrumento: traço tracejado com `stroke-dashoffset` em loop, ou zigue-zague periódico deslizando num `clipPath` (parafuso). Ruptura: o fragmento se separa na direção da tangente + faísca. Cor do que muda nunca igual ao fundo (vermelho sobre vermelho sumiu). Rótulos curtos que nomeiam a diferença **com as palavras do seu original**. Na aula de origem, dois rótulos e uma deformação antes da ruptura **não estavam no PDF**: entraram como pergunta ao professor. Uma diferença que o original não afirma, uma seta de força que ele não nomeia ou uma medida que ele não dá não viram animação sem o autor confirmar.

## Vitrine, carrossel, passo a passo, vídeo

Componentes do engine (veja `cinematic.md`): `.sx-spotlight`, `.sx-carousel`, `.sx-reel`, `video[data-chapters]`. O vídeo: rode `scripts/video-prep.mjs`, ache os trechos pela folha de contato e pelas legendas do próprio vídeo, e ponha os nomes **com a ordem/notação do slide anterior** nos botões de capítulo (liga o vídeo à teoria). Som começa desligado (corta no fim de cada capítulo); botão `[data-sound]`.

## Escala que recua (juros compostos) — exemplo fora da odontologia

Feita para calibrar: o raciocínio completo (pergunta → verbo → meio → alternativas descartadas) está no comentário do topo de `juros-compostos.html`. O que explica é a **escala**, não a animação das colunas: o topo do eixo y é função direta do ano em curso (`composto(ano) × 1,16`, nunca menor que a coluna mais alta), então a coluna nova "bate no teto" e as antigas encolhem. Um piso de escala deixa a câmera parada de 0 a 10 anos, para a "reta" aparecer antes de ser desmentida. A comparação com juros simples fica dentro da própria coluna (reta tracejada na cor do texto: na cor da faixa ela some). Rótulos de eixo em HTML com opacidade pelo espaçamento em px (níveis 1k → 5k → 10k, cada um divide o seguinte); apagados viram `visibility: hidden` + `aria-hidden` (lint e contagem de palavras). Resolução `S = min(2, devicePixelRatio × escala do palco)`; passo por `MutationObserver` em `data-step` + `Slidex.busy(1500)`; `?print`, movimento reduzido e voltar um passo desenham o estado assentado. Números de exemplo rotulados no slide; num deck real, taxa e prazo vêm do material.

**Padrão de passo para qualquer canvas (copie este, não só a ideia):** `st` = o que está na tela; `ALVOS[k]` = o estado **completo** do passo k (todas as propriedades); `QUANDO` = a janela (ms) em que cada propriedade anda dentro do passo. Avançar um passo: `de = { ...st }` e **todas** as propriedades vão de `de` a `ALVOS[k]` — o clique no meio de um passo continua do ponto em que a tela está, sem congelar o passo anterior pela metade (foi o defeito de uma simulação que animava só as propriedades do passo novo). Voltar, saltar, `?print` e reduzido: `Object.assign(st, ALVOS[k])`. Passo que não move o canvas: `Slidex.busy(0)`. Canvas que corre sempre: `data-loop="motivo"` nele. Uma instância por canvas (`querySelectorAll`, sem `id`): com `data-print="passos"` cada cópia do slide desenha o seu passo.

## Alerta

Fundo quase preto amarelado, duas faixas zebradas entrando de lados opostos, ícone próprio (não use ícone com marca d'água), título em amarelo, um item por clique; o "não" ganha risco vermelho desenhado e carimbo que cai (escala 2,4 → 1 com rotação). Palavra-ação que se mexe (esticar → `scaleX` elástico que **volta a 1**, senão encosta na palavra seguinte).
