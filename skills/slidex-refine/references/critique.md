> Adaptado para slides a partir de **Impeccable** (`reference/critique.md`, `reference/critique-rubric.md`, `reference/polish.md`), © Paul Bakaus, Apache-2.0 — https://github.com/pbakaus/impeccable. Modificado: traduzido para o português e reescrito para apresentações Slidex.

# Critique — crítica pontuada de um deck inteiro

Avalie o deck como um diretor de arte que também é roteirista: a história se sustenta, cada slide tem uma ideia dominante, a plateia lê do fundo da sala, os dados são honestos, o movimento explica. O resultado é um relatório com nota, problemas priorizados (P0–P3) com número de slide e o próximo verbo a rodar.

- **Crítica não edita.** Nada no deck muda durante a crítica. As correções vêm depois, pelos verbos (`polish`, `bolder`, `distill`…).
- **Crítica ≠ auditoria ≠ estresse.** Contraste medido, PDF, dependências offline e desempenho são `audit.md`. Conteúdo extremo (título longo, tradução, 60 slides) é `harden.md`. Aqui o foco é design e comunicação, com a evidência automática como apoio.
- **O relatório no chat é a entrega.** O arquivo salvo é só o arquivo.

## Regras invariáveis

1. **Duas avaliações independentes.** A (revisão de design, pelos olhos) e B (evidência automática: `report.json` do snapshot e sinais do lint). As duas são obrigatórias.
2. **Isolamento.** Se houver ferramenta de sub-agente, rode A e B em dois sub-agentes isolados, em paralelo; um não vê a saída do outro. Rodar as duas no mesmo contexto só é permitido se não houver sub-agente (ou o usuário recusou).
3. **A antes de B.** Mesmo no modo de contexto único, termine e registre A **antes** de abrir o `report.json`. O lint é determinístico, mas ancora o julgamento: quem lê "contraste 3,9:1 no slide 7" primeiro passa a olhar só para o slide 7.
4. **Execução degradada nunca é silenciosa.** Sem sub-agentes, a primeira linha do relatório é `DEGRADADO: contexto único (<motivo>)`.
5. **Olhe as imagens.** Crítica feita só lendo o HTML é crítica falhada. Se o Playwright não estiver instalado, diga isso, peça para instalar (`npm i -D playwright && npx playwright install chromium`) e só critique pelo HTML como último recurso, com o banner `DEGRADADO: sem renderização`.
6. **A pergunta é a última coisa.** Escreva o relatório inteiro, depois pergunte. Nada vem depois da pergunta. Uma execução que termina sem as perguntas e sem a linha `Perguntas dispensadas: <motivo>` está incompleta.

## Preparação

1. **Resolva o alvo.** Pasta do deck ou `index.html` com `.sx-deck`. Leia o HTML inteiro.
2. **Reconstrua o briefing.** Leia `outline.md` e `DIRECAO.md` se existirem. Anote em uma linha cada: objetivo, público, tipo (pitch, lançamento, aula, outro), tema, duração prevista, onde será apresentado (sala clara ou escura, telão, online, só PDF). O que não estiver escrito, infira do conteúdo e **declare como suposição** no relatório.
3. **Gere a evidência:**
   ```bash
   node SLIDEX/scripts/snapshot.mjs <deck>
   ```
   Saída em `<deck>/.slidex/snapshots/`: `slide-NN.png`, `contact-sheet.png`, `report.json`. Se o deck carrega vários temas (`data-themes`), critique o tema que será apresentado (`--theme <nome>`).
4. **Capture quadros do clique** dos slides com `data-step`, morph, `data-transition` fora de `fade`, `data-scene`, `data-track`, `data-scrub`, portal ou `sx-swap`. O snapshot mostra só o estado final (`?print`); o que a plateia vê no meio do caminho só aparece assim. Use o script da seção [Quadros do clique](#quadros-do-clique).
5. **Leia a lista de ignorados** em `<deck>/.slidex/critique/ignore.md`, se existir. Descarte em silêncio os achados que batem com ela. É a única entrada vinda de execuções anteriores.

## Avaliação A — revisão de design

Pense como diretor de arte diante do deck impresso na parede. Ordem de leitura:

1. **Contact sheet primeiro** (`contact-sheet.png`). Sem ler texto, julgue:
   - ritmo: alternância de densidade, slides de respiro, aberturas de seção visíveis;
   - monotonia: 3 ou mais slides seguidos com o mesmo layout;
   - temperatura: a cor de acento aparece onde importa ou em toda parte;
   - massa: onde o deck pesa (blocos de slides densos seguidos).
2. **Teste da manchete.** Liste só os títulos e leia em sequência:
   ```bash
   node -e "const r=require('<deck>/.slidex/snapshots/report.json');r.slides.forEach(s=>console.log(String(s.index).padStart(2,'0'),s.title||'(sem título)'))"
   ```
   A história inteira precisa fazer sentido só com essa lista. Marque cada título-rótulo ("Resultados", "Contexto", "Mercado").
3. **Slides-chave em tamanho cheio** (`slide-NN.png`): capa; cada abertura de seção; o slide com mais palavras (`words` no relatório); todo gráfico e diagrama; todo momento cinematográfico; o pedido ou chamada para ação; o encerramento. Em decks de até 12 slides, olhe todos.
4. **Quadros do clique** dos slides com passos e efeitos.
5. **Teste dos 3 segundos** em cada slide-chave: qual é o elemento dominante? É o certo? Algo compete com ele?
6. **Teste do fundo da sala:** a contact sheet mostra cada slide a cerca de um quarto do tamanho. Se o título e o número principal não se leem nela, a última fila de uma sala grande também não lê.

Avalie, nesta ordem:

- **Especificidade de design** (antes de tudo, antes de ver B): o deck parece feito para *este* assunto e *este* público, ou o mesmo design serviria a qualquer outro tema trocando o texto? Veja os sinais na seção [Sinais de visual de IA](#sinais-de-visual-de-ia).
- **As 10 heurísticas de apresentação**, pontuadas de 0 a 4 ([rubrica](#rubrica-das-10-heurísticas)).
- **Carga cognitiva** ([checklist](#carga-cognitiva)): falhas do checklist e todo slide com mais de 4 itens simultâneos.
- **Jornada emocional:**
  - **pico:** onde está o momento mais forte? Ele cai na virada da história?
  - **final:** o último slide de conteúdo diz o que fazer agora?
  - **vales:** blocos de 3 ou mais slides densos seguidos, sem respiro;
  - **momentos de alta tensão** (o pedido no pitch, o exercício na aula, o preço no lançamento) recebem espaço, clareza e calma?
- **Personas** ([seleção](#personas)): 2–3 da tabela, mais 1–2 do briefing.

Retorno de A: veredito de especificidade, notas das heurísticas, carga cognitiva, jornada emocional, 2–3 forças, 3–5 problemas prioritários com slides, alertas por persona, observações menores e perguntas provocativas.

## Avaliação B — evidência automática

1. Leia `report.json`: por slide, `issues` (`error`, `warn`, `info`; os do lint trazem `rule` e `category`), `words`, `hasNotes`, `title`, `layout`; no topo, `deckIssues` (regras de deck inteiro: fonte, paleta, travessões, capítulos) e `consoleErrors`.
2. Conte os sinais do lint (as regras de `lint-rules.md`, marcados `[IA]` quando são sinais de visual de IA), por regra e por slide.
3. Liste os erros de JavaScript: um erro no carregamento pode matar as entradas e deixar slides vazios na apresentação ao vivo, mesmo com o PDF bonito.
4. Rode os testes rápidos que não dependem de julgamento:
   - slides sem notas (`hasNotes: false`) com mais de 15 palavras ou com `data-step`;
   - `[confirmar]` ainda presente no texto visível (`grep -n "\[confirmar\]" <deck>/index.html`);
   - uso de `sx-kicker` (classe obsoleta: o rótulo acima do título é sinal de IA; orientação vem de `data-chapter`).
5. Marque falsos positivos com motivo (ex.: `overflow` num elemento que sangra de propósito mas esqueceu `data-bleed`; contraste medido sobre `sx-bg-glow` onde o fundo real é outro).

Retorno de B: contagens por nível e por regra, lista por slide, erros de JS, falsos positivos, passos que falharam ou foram pulados e por quê.

## Síntese

Junte as duas avaliações num relatório só. Não concatene: diga onde A e B concordam, o que B pegou que A não viu, e quais achados de B são falsos positivos. Use as notas de A; B não altera notas, só acrescenta evidência e problemas.

- Seja direto. "O título do slide 4", não "alguns elementos".
- Diga o que está errado **e** por que importa para a plateia.
- Dê a correção concreta. Corte "considere explorar…".
- Priorize sem piedade. Se tudo é importante, nada é.
- Não amacie a crítica.

## Rubrica das 10 heurísticas

Cada heurística vale de 0 a 4. Seja honesto: 4 é excelente de verdade, não "bom o bastante". A maioria dos decks reais fica entre **20 e 32 de 40**.

A coluna "Origem" mostra de qual heurística de Nielsen (ou outro item da rubrica original) cada critério deriva.

| # | Heurística de apresentação | Origem |
|---|---|---|
| 1 | Narrativa e teste da manchete | Nielsen 2 — correspondência com o mundo real |
| 2 | Orientação: onde estamos | Nielsen 1 — visibilidade do estado |
| 3 | Hierarquia: um dominante por slide | Nielsen 8 — estética e minimalismo |
| 4 | Densidade e memória | Nielsen 6 — reconhecer em vez de lembrar; carga cognitiva |
| 5 | Ritmo e consistência | Nielsen 4 — consistência e padrões |
| 6 | Honestidade e clareza dos dados | Nielsen 5 — prevenção de erros |
| 7 | Movimento com propósito e controle do apresentador | Nielsen 3 — controle e liberdade |
| 8 | Legibilidade à distância | Persona de acessibilidade; contraste WCAG |
| 9 | Acessibilidade e resiliência de saída | Nielsen 7 — flexibilidade; persona de acessibilidade |
| 10 | Apoio ao entendimento | Nielsen 9 e 10 — recuperação de erros; ajuda e documentação |

### 1. Narrativa e teste da manchete

O deck conta uma história na linguagem do público, na ordem em que ele precisa dela.

**Verifique:**
- todo título é afirmação ou pergunta, não rótulo;
- a lista de títulos sozinha conta a história;
- ordem por dependência: o que precisa vir antes vem antes;
- começo forte (pitch sem "Agenda" no slide 2; aula com objetivos e gancho);
- fim com ação;
- vocabulário do público, sem jargão sem definição;
- cada slide tem uma frase-mensagem; slides sem mensagem são cortáveis.

| Nota | Critério |
|---|---|
| 0 | Títulos-rótulo em todo slide; não há história, há tópicos |
| 1 | Alguns títulos afirmam, mas a sequência não se sustenta sem o apresentador |
| 2 | A história existe, com buracos: rótulos no meio, ordem trocada, final fraco |
| 3 | A manchete conta a história; um ou dois títulos genéricos ou fora de ordem |
| 4 | Lendo só os títulos, qualquer pessoa repete o argumento e a ação final |

### 2. Orientação: onde estamos

A plateia sabe em que parte da história está e o que acabou de mudar.

**Verifique:**
- aberturas de seção visíveis (`sx-bg-accent` ou `sx-bg-inverse`);
- em decks longos, marca de capítulo no canto via `data-chapter` (gera `sx-chapter`), não rótulo acima do título;
- agenda ou objetivos quando o tipo pede (aula, treinamento);
- builds (`data-step`) deixam claro qual parte está sendo explicada (realce do passo atual, resto atenuado);
- a barra de progresso do engine basta: nada de rodapé com número, data e logo em todo slide.

| Nota | Critério |
|---|---|
| 0 | Nenhuma pista de seção; a plateia não sabe se está no começo ou no fim |
| 1 | Pistas raras; seções se fundem, builds não indicam o passo atual |
| 2 | Aberturas de seção existem, mas faltam em partes ou são inconsistentes |
| 3 | Seções claras, capítulos em decks longos, pequenas lacunas |
| 4 | A plateia sempre sabe onde está e o que mudou, sem nenhum ruído de navegação |

### 3. Hierarquia: um dominante por slide

Cada slide tem exatamente um elemento dominante e o resto é visivelmente secundário.

**Verifique:**
- teste dos 3 segundos: o olhar cai no lugar certo;
- distância de escala real entre dominante e apoio (título 92 px contra corpo 34 px; número 260 px contra legenda);
- cor de acento só no que importa (a barra vencedora, o termo-chave);
- nada de dois protagonistas brigando (imagem grande + número grande + título grande);
- decoração não compete com conteúdo.

| Nota | Critério |
|---|---|
| 0 | Tudo pesa igual; cada slide é um muro de elementos do mesmo tamanho |
| 1 | Hierarquia fraca na maioria dos slides; acento espalhado |
| 2 | Slides-chave claros, mas muitos com dois dominantes ou apoio forte demais |
| 3 | Quase todo slide tem um dominante óbvio; ruído pequeno na periferia |
| 4 | Cada slide se entende em 3 segundos; cada elemento ganha seu pixel |

### 4. Densidade e memória

O slide não pede que a plateia leia, escute e lembre ao mesmo tempo.

**Verifique:**
- palavras por slide: ≤ 40 em pitch/produto, ≤ 70 em aula (o QA avisa acima de 80);
- ≤ 4 itens simultâneos (bullets, cards, barras, opções); acima disso, builds ou outro slide;
- o excedente está nas notas (`sx-notes`), não no slide;
- sem ponte de memória: o slide 9 não depende de lembrar a legenda do slide 4; repita o termo, rotule direto no gráfico;
- legenda de fórmula (`sx-legend`) junto da fórmula; unidade junto do número.

| Nota | Critério |
|---|---|
| 0 | Slides-documento: parágrafos, tabelas inteiras, a plateia lê em vez de ouvir |
| 1 | Muitos slides acima do limite de palavras ou com 6+ itens simultâneos |
| 2 | Densidade aceitável na média, com picos ilegíveis e pontes de memória |
| 3 | Quase tudo dentro dos limites; um ou outro slide carregado |
| 4 | Cada slide pede uma coisa de cada vez; o contexto necessário está sempre à vista |

### 5. Ritmo e consistência

O deck soa como um sistema, com variação intencional.

**Verifique:**
- nunca 3 slides seguidos com o mesmo layout;
- alternância conteúdo → respiro (número, frase, imagem) → conteúdo;
- mesmos papéis tipográficos em todo o deck (título é sempre `sx-title`, nunca um `div` com fonte própria);
- cor com significado estável (verde é "correto" em todo lugar, não só no slide 5);
- alinhamento consistente: tudo à mesma borda esquerda ou tudo centralizado, nunca misturado no mesmo slide;
- transições coerentes dentro de uma seção (`fade`/`slide`), as fortes (`cube`, `zoom`, `portal`) só em viradas.

| Nota | Critério |
|---|---|
| 0 | Parece vários decks colados; cada slide inventa seu estilo |
| 1 | Muitas inconsistências; sequências longas e monótonas |
| 2 | Sistema reconhecível, mas com desvios e trechos monótonos |
| 3 | Consistente e com ritmo; um desvio ou uma sequência repetitiva |
| 4 | Sistema coeso, ritmo de capítulos claro, cada quebra de padrão é intencional |

### 6. Honestidade e clareza dos dados

O deck impede que a plateia leia errado.

**Verifique:**
- nenhum número, data, citação ou fonte inventado; `[confirmar]` resolvido ou declarado;
- fonte visível (`sx-footer`, `sx-caption`) em todo dado externo;
- barras começam do zero; `--v` em `sx-bars` é proporcional ao valor real (0–100 relativo ao maior);
- unidade e período junto do número ("22% em 2024", não "22%");
- comparações justas (mesma base, mesmo período); nada de 3D ou área para exagerar diferença;
- o título afirma o que o gráfico mostra, nem mais nem menos;
- percentuais que deveriam somar 100 somam 100.

| Nota | Critério |
|---|---|
| 0 | Dados inventados, sem fonte ou contraditos pelo próprio gráfico |
| 1 | Gráficos enganosos (eixo truncado, escala errada) ou fontes ausentes na maioria |
| 2 | Dados corretos, mas com unidades, períodos ou fontes faltando em partes |
| 3 | Honesto e claro; um rótulo ou fonte faltando |
| 4 | Cada número tem fonte, unidade e contexto; impossível ler o gráfico errado |

Deck sem nenhum dado: `n/a` com uma linha de motivo.

### 7. Movimento com propósito e controle do apresentador

Animação revela ordem, causa ou foco; o apresentador nunca fica refém dela.

**Verifique:**
- elenco por slide: um protagonista, apoio menor, decoração só com `fade`, contêineres estáticos;
- teste da remoção: tirando a animação, alguém sentiria falta?
- nada de pai e filhos animando juntos; escalonamento não uniforme;
- entradas de 600–900 ms, slide pronto em ~1,5 s (exceto diagramas que se desenham);
- um "uau" por seção, não por slide; 3D, portal e parallax só em viradas;
- sem bounce/elástico; desaceleração exponencial;
- interrupção: apertar → várias vezes rápido funciona; ← desfaz o passo;
- nenhuma informação existe *só* na animação (o estado final diz tudo).

| Nota | Critério |
|---|---|
| 0 | Movimento aleatório em todo elemento; trava ou atrasa o apresentador |
| 1 | Animação decorativa na maioria dos slides; efeitos fortes em rotina |
| 2 | Builds úteis convivendo com animação genérica e repetitiva |
| 3 | Movimento explica quase sempre; um efeito gratuito ou lento |
| 4 | Cada movimento responde "ordem, causa ou foco"; o deck flui sob qualquer ritmo de clique |

### 8. Legibilidade à distância

A última fila lê tudo que é essencial.

**Verifique:**
- corpo ≥ 30 px, legendas ≥ 22 px e rótulos curtos sobre imagem ≥ 20 px no canvas, inclusive texto dentro de SVG (`sx-label` 30 px, `sx-label-sm` 22 px);
- contraste ≥ 4,5:1 (texto normal) e ≥ 3:1 (texto grande); texto secundário sobre cor deriva da cor da superfície, não de um cinza neutro;
- texto sobre foto ou vídeo com overlay (`sx-full-bleed` já aplica);
- linhas curtas (`sx-lead` até ~40 caracteres, `sx-body` até 52ch);
- títulos que quebram bem (sem palavra órfã), tracking não mais apertado que −0,045em;
- `sx-subtle` (`--sx-text-subtle`) e `sx-muted` só em texto não essencial (projetores lavam contraste baixo).

| Nota | Critério |
|---|---|
| 0 | Boa parte do texto essencial ilegível a 5 metros |
| 1 | Texto pequeno ou com contraste ruim em muitos slides |
| 2 | Corpo legível, mas legendas, rótulos de gráfico ou SVG abaixo do piso |
| 3 | Tudo acima do piso; um ponto de contraste baixo sobre imagem ou cor |
| 4 | Legível do fundo da sala em qualquer projetor razoável, incluindo rótulos e fontes |

### 9. Acessibilidade e resiliência de saída

O deck funciona para quem não vê cor, não tolera movimento, lê o PDF ou está sem internet.

**Verifique:**
- cor nunca é o único código (séries com rótulo direto, diferença de claridade, padrão de traço);
- com `prefers-reduced-motion`, o deck continua inteiro e nada fica em loop;
- nada pisca mais de 3 vezes por segundo;
- imagens com `alt` útil (ou `alt=""` se decorativas); SVG de conteúdo com `role="img"` e `aria-label`;
- o PDF (estado final) faz sentido sozinho; builds não deixam elementos sobrepostos no estado final;
- dependências de rede (fontes, KaTeX, Three.js) não derrubam o deck no local da apresentação.

Esta heurística julga o *resultado visível*. A medição completa é `audit.md`.

| Nota | Critério |
|---|---|
| 0 | Informação só por cor ou só por animação; PDF ilegível; quebra sem rede |
| 1 | Grandes lacunas: gráficos dependentes de cor, sem alt, loops sem fim |
| 2 | Esforço parcial; o PDF ou o modo sem movimento perde partes |
| 3 | Bom; uma lacuna isolada (um gráfico, uma imagem sem alt) |
| 4 | Funciona em qualquer saída e para qualquer pessoa da plateia |

### 10. Apoio ao entendimento

O deck ajuda a plateia a entender, a corrigir mal-entendidos e a voltar depois.

**Verifique:**
- notas do apresentador em todo slide de conteúdo, com o que dizer (não a cópia do slide);
- aula: verificações (`sx-question`) a cada 15–20 min, erro comum (`sx-callout is-warn`), síntese e resumo;
- pitch: slides de respaldo para as objeções prováveis, ou as respostas nas notas;
- slide de referências ou fontes quando o conteúdo é técnico;
- termos definidos onde aparecem (`sx-definition`), não três slides depois.

| Nota | Critério |
|---|---|
| 0 | Sem notas, sem fontes, sem nenhum mecanismo para o entendimento |
| 1 | Notas esparsas; nenhuma verificação ou respaldo |
| 2 | Notas na maioria; faltam verificações, fontes ou respaldo |
| 3 | Bem apoiado; uma lacuna (ex.: sem slide de referências) |
| 4 | O apresentador tem tudo nas notas; a plateia tem tudo para entender e consultar depois |

### Aplicabilidade (`n/a`)

Marque `n/a` só quando a heurística realmente não se aplica, com uma linha de motivo:
- **6** num deck sem dado nenhum;
- **2** num deck de até 6 slides sem seções;
- **10**, a parte de verificação, só existe em aula e treinamento (em pitch e keynote, avalie notas, fontes e respaldo).

Renormalize o total para o máximo aplicável: 4 × heurísticas pontuadas (ex.: **24/32** com duas `n/a`). Nunca imprima `/40` sobre um conjunto parcial.

### Faixas de nota

| Total | Faixa | Significa |
|---|---|---|
| 36–40 | Excelente | Só polimento; pode apresentar |
| 28–35 | Bom | Fortalecer os pontos fracos; base sólida |
| 20–27 | Aceitável | Melhorias significativas antes de apresentar |
| 12–19 | Fraco | Revisão profunda; a comunicação está quebrada |
| 0–11 | Crítico | Refazer; não apresente assim |

Com `n/a`, leia a faixa pela porcentagem: 90%+ Excelente, 70%+ Bom, 50%+ Aceitável, 30%+ Fraco, abaixo disso Crítico. 24/32 = 75% = Bom.

## Carga cognitiva

Carga cognitiva é o esforço mental total para acompanhar o deck. Plateia sobrecarregada desliga e não volta.

### Três tipos

- **Intrínseca (o assunto em si):** não dá para eliminar, só estruturar: passos (`data-step`), exemplo resolvido antes do exercício, pré-requisito relembrado num slide antes.
- **Estranha (design ruim):** elimine sem dó. Fontes: rótulos ambíguos, ruído visual competindo, padrões inconsistentes, ler um texto enquanto o apresentador fala outro.
- **Germânica (aprender):** é a carga boa. Apoie com revelação progressiva, padrões consistentes que premiam o aprendizado e verificações que confirmam o entendimento.

### Checklist (8 itens)

- [ ] **Foco único:** o slide tem um ponto, sem elementos competindo.
- [ ] **Blocos:** informação em grupos de no máximo 4.
- [ ] **Agrupamento:** o que é relacionado está visualmente junto (proximidade, fundo, alinhamento).
- [ ] **Hierarquia:** o mais importante é óbvio de imediato.
- [ ] **Uma coisa por vez:** builds separam o que a fala separa.
- [ ] **Poucas opções:** no máximo 4 alternativas, cards ou séries visíveis ao mesmo tempo.
- [ ] **Memória de trabalho:** nada exige lembrar um slide anterior para entender o atual.
- [ ] **Revelação progressiva:** a complexidade aparece quando a fala chega nela.

Conte as falhas: 0–1 baixa (bom); 2–3 moderada (resolver logo); 4+ alta (correção crítica).

### Regra da memória de trabalho

Cabem cerca de 4 itens na memória de trabalho (Miller revisado por Cowan, 2001). Conte, em cada slide, os itens que a plateia precisa considerar **ao mesmo tempo**:
- **≤ 4:** dentro do limite;
- **5–7:** no limite; agrupe ou revele por passos;
- **8+:** sobrecarga; a plateia pula, confunde ou desiste.

Aplicações: listas e `sx-list` com no máximo 4 itens; `sx-steps` com 3–5 passos; `sx-timeline` com 4–6 marcos; `sx-options` com 4 alternativas; gráficos com uma série em destaque e as demais `is-muted`.

### Violações comuns

| Violação | No deck | Correção |
|---|---|---|
| **Muro de opções** | 8 bullets, 9 cards, 12 barras no mesmo slide | Agrupe, destaque o que importa, divida ou revele por passos |
| **Ponte de memória** | Legenda ou definição no slide 4, uso no slide 9 | Repita o contexto onde ele é usado; rótulo direto no gráfico |
| **Navegação oculta** | Deck de 40 slides sem seções visíveis | Aberturas de seção e `data-chapter` |
| **Barreira do jargão** | Sigla sem expansão, símbolo sem `sx-legend` | Linguagem simples; defina o termo onde aparece (`sx-definition`) |
| **Piso de ruído visual** | Tudo com o mesmo peso | Um dominante, 2–3 de apoio, o resto atenuado (`sx-muted`, `is-muted`) |
| **Padrão inconsistente** | A mesma coisa desenhada de jeitos diferentes | Mesmo tipo de conteúdo = mesmo componente |
| **Demanda simultânea** | Parágrafo no slide enquanto o apresentador fala outra coisa | Slide com a frase-mensagem; o texto vai para as notas |
| **Troca de contexto** | Gráfico num slide, a explicação no seguinte | Junte no mesmo slide, ou use morph para manter a continuidade |

## Personas

Teste o deck pelos olhos de pessoas concretas da plateia. Escolha 2–3 da tabela de seleção e percorra o deck como cada uma. Relate alertas **específicos** (slide e elemento), não descrições genéricas.

### Helena, a executiva com pressa

**Perfil:** decide; já viu dezenas de decks na semana; quer a conclusão primeiro.
**Comportamento:** lê só títulos e números; pula o que não serve; olha o celular nos slides de transição.
**Pergunte:** em 60 segundos, só com as manchetes, ela sabe o que você pede ou conclui? O número principal aparece cedo?
**Alertas:** título-rótulo; conclusão escondida no fim; "Agenda" no slide 2 de um pitch; animação que segura o número; três slides para uma ideia; pedido vago.

### Davi, o iniciante

**Perfil:** primeira vez no assunto; atento; lê tudo literalmente.
**Comportamento:** trava em sigla ou símbolo desconhecido; precisa do pré-requisito; anota o que está no slide.
**Pergunte:** cada termo novo é definido onde aparece? Cada passo da derivação está na tela? O exemplo vem antes do exercício?
**Alertas:** jargão sem definição; símbolo sem `sx-legend`; passo pulado; gráfico sem unidade; pré-requisito não relembrado; build que revela a resposta antes da pergunta.

### Sam, na última fila

**Perfil:** baixa visão, daltonismo ou sensibilidade a movimento; ou usa leitor de tela no PDF/HTML depois.
**Comportamento:** depende de contraste e tamanho; não distingue vermelho de verde; passa mal com fundo em movimento contínuo.
**Pergunte:** o texto essencial passa nos pisos (30/22 px, 4,5:1)? Algum gráfico depende só de cor? Há loop de fundo em slide de leitura longa?
**Alertas:** texto abaixo de 22 px; contraste baixo; cor como único código; `sx-bg-aurora` ou parallax em slide lido por minutos; piscar; imagem ou diagrama sem texto alternativo; informação que só existe durante a animação.

### Rita, a cética

**Perfil:** confere números e fontes; procura o furo do argumento.
**Comportamento:** compara eixos, soma percentuais, pergunta "de onde veio isso?".
**Pergunte:** cada número tem fonte, unidade e período? O gráfico sustenta o título?
**Alertas:** número sem fonte; eixo truncado; comparação de bases diferentes; percentuais que não somam; `[confirmar]` na tela; citação sem atribuição; título que promete mais do que o dado mostra; concorrência desenhada de forma injusta.

### Caio, que lê o PDF depois

**Perfil:** não viu a apresentação; abre o PDF no celular, entre outras tarefas.
**Comportamento:** lê cada página sem apresentador; dá zoom; desiste se a página não se explica.
**Pergunte:** cada página do PDF faz sentido sem a fala? O estado final dos builds está limpo? Cenas 3D, vídeos e contadores têm estado final legível?
**Alertas:** slide que só funciona com a fala (uma palavra solta); elementos sobrepostos no estado final; cena 3D vazia; vídeo parado num quadro sem sentido; resposta da verificação visível no PDF entregue antes da aula; PDF pesado demais para o celular.

### Seleção por tipo de deck

| Tipo | Personas principais | Por quê |
|---|---|---|
| Pitch para investidor | Helena, Rita, Caio | Decisão rápida, escrutínio dos números, o PDF circula depois |
| Lançamento / keynote | Sam, Helena, Rita | Sala grande e escura, impacto rápido, afirmações de desempenho |
| Aula / curso | Davi, Sam, Caio | Primeiro contato, legibilidade na sala, revisão pelo PDF |
| Treinamento corporativo | Davi, Helena, Caio | Público misto, pressa, material de consulta |
| Relatório de resultados | Helena, Rita, Caio | Conclusão, números, circulação do PDF |

### Personas do projeto

Se o briefing ou o `outline.md` descreve o público, derive 1–2 personas a mais (ex.: "investidor-anjo que já viu 40 pitches de fintech este mês"; "aluna do 1º ano que odeia física"):

```
**[Papel]: "[Nome]"**
Perfil: 2–3 características tiradas do briefing.
Comportamento: 3–4 comportamentos concretos desse público.
Alertas: 3–4 coisas que afastariam essa pessoa.
```

Só crie personas do projeto quando o briefing descreve pessoas reais. Não invente detalhes de público.

## Sinais de visual de IA

Use no veredito de especificidade. Cada sinal sozinho pode ter motivo; vários juntos dizem que ninguém escolheu.

- Título-rótulo + bullets em todo slide.
- Rótulo pequeno em caixa alta acima do título (`sx-kicker`) ou pílula (`sx-pill`) acima do display. Orientação de seção vem de `data-chapter`, no canto.
- Grade de cards iguais (ícone + título + texto) como estrutura; ícone num quadradinho arredondado acima de cada título.
- Numeração 01/02/03 que não carrega informação (`sx-card-num`, `sx-numbered`).
- Gradiente roxo→azul ou ciano sobre escuro; texto em gradiente fora do único número de impacto; brilho radial (`sx-bg-glow`, `sx-bg-aurora`) e grade decorativa (`sx-bg-grid`) sem motivo declarado.
- Fundo creme + serifa fina + destaque em itálico.
- Borda colorida grossa na lateral de destaques e citações.
- Fontes onipresentes: Inter, Roboto, Fraunces, Geist, Plus Jakarta Sans, Space Grotesk.
- Easing com bounce ou elástico.
- Ponto pulsante sem dado ao vivo (`sx-pin` só pulsa com `is-live`); letreiro (`sx-marquee`) sem motivo.
- Cadência de aforismo em vários títulos ("Não é um produto. É um movimento."); jargão de marketing ("revolucionário", "disruptivo", "potencialize", "de ponta"); travessões em excesso.
- Emoji no lugar de ícone; ilustração montada com formas primitivas; foto de banco genérica.
- Efeito cinematográfico em todo slide; tudo entrando junto; escalonamento de metrônomo.

**Teste da troca:** troque o assunto mentalmente (de energia solar para seguros). Se o design inteiro continua servindo sem mudar nada, ele é genérico.

## Severidade (P0–P3)

Marque cada problema com uma prioridade:

| Prioridade | Nome | No deck | Ação |
|---|---|---|---|
| **P0** | Bloqueia | A apresentação não funciona ou engana: slide quebrado ou vazio, erro de JS que some com conteúdo, texto essencial cortado, dado inventado ou contradito pelo gráfico | Corrigir já; não apresente assim |
| **P1** | Grave | Parte relevante da plateia não lê ou não entende: texto essencial abaixo do piso ou com contraste ruim, slide sem ideia, gráfico enganoso, manchete que não conta a história, gráfico só por cor | Corrigir antes de apresentar |
| **P2** | Menor | Incômodo com contorno: ritmo monótono, kicker, animação genérica, densidade no limite, nota faltando | Corrigir na próxima passada |
| **P3** | Polimento | Sem impacto real na plateia: alinhamento de 4 px, palavra órfã num slide de respiro | Se houver tempo |

**Na dúvida entre dois níveis:** o apresentador precisaria se desculpar por esse slide ("daí não dá para ver, mas…")? Alguém levantaria a mão para perguntar o que significa? Se sim, é pelo menos P1.

## Verbos de saída

Cada problema prioritário recomenda um verbo da `slidex-refine`:

| Verbo | Quando |
|---|---|
| `polish` | Acabamento sem mudar a direção: alinhamentos, espaçamento, consistência, lint zerado. Sempre o último passo |
| `bolder` | Deck seguro ou sem graça: dominante fraco, escala tímida, falta de ponto de vista |
| `quieter` | Deck barulhento ou cansativo: fundos vivos, efeitos e cores demais |
| `distill` | Texto, elementos ou slides demais; muro de bullets; slide-documento |
| `typeset` | Hierarquia tipográfica plana, quebras ruins, tamanhos abaixo do piso, fonte genérica |
| `colorize` | Cor sem função, acento espalhado, deck monocromático, gráfico dependente de cor |
| `layout` | Composição, alinhamento, espaço, ritmo de layouts, monotonia na contact sheet |
| `animate` | Movimento gratuito, uniforme, lento ou sem coreografia; builds faltando onde a ordem importa |
| `clarify` | Títulos-rótulo, jargão, unidades e fontes faltando, rótulos ambíguos |
| `delight` | Deck correto mas esquecível; falta um momento humano ou um detalhe cuidadoso |
| `overdrive` | A virada da história pede um momento tecnicamente extraordinário e não tem |

Também podem ser recomendados `audit` (suspeita de problema técnico ou de acessibilidade que precisa de medição) e `harden` (o conteúdo vai mudar, ser traduzido ou vir de terceiros).

## Formato do relatório

Escreva exatamente nesta estrutura:

```markdown
Método: duas avaliações isoladas (A: <id> · B: <id>)
<!-- ou: DEGRADADO: contexto único (<motivo>) -->

**Deck:** <caminho> · <N> slides · tema <nome> · <tipo>
**Briefing assumido:** objetivo <…>; público <…>; local <…>. (Suposições marcadas com *)

## Nota de design

| # | Heurística | Nota | Problema-chave |
|---|---|---|---|
| 1 | Narrativa e teste da manchete | ? | <achado específico, com slides> |
| 2 | Orientação | ? | |
| 3 | Hierarquia | ? | |
| 4 | Densidade e memória | ? | |
| 5 | Ritmo e consistência | ? | |
| 6 | Honestidade dos dados | ? | <ou "n/a — motivo"> |
| 7 | Movimento e controle | ? | |
| 8 | Legibilidade à distância | ? | |
| 9 | Acessibilidade e saídas | ? | |
| 10 | Apoio ao entendimento | ? | |
| **Total** | | **??/<máx. aplicável>** | **<faixa>** |

## Veredito de especificidade

**Avaliação de design:** <o deck parece deste assunto ou de qualquer um? coerência, mesmice estrutural, escolhas intercambiáveis, oportunidades de caráter perdidas>

**Evidência automática:** <contagens do snapshot e do lint por nível e por regra, com slides; o que B pegou que A não viu; falsos positivos e por quê>

## Impressão geral
<reação direta: o que funciona, o que não, a maior oportunidade>

**Pico e final:** <onde está o pico; se o final pede ação; vales de densidade>

## O que funciona
- <2–3 itens específicos, com slides e por que funcionam>

## Problemas prioritários
1. **[P?] <O quê>** — slides <N, M>
   - **Por que importa:** <efeito na plateia>
   - **Correção:** <concreta, com classes/atributos Slidex>
   - **Verbo:** `<verbo>`
2. …
<!-- 3 a 5 itens, do mais ao menos importante -->

## Alertas por persona
**<Nome> (<papel>):** <o que quebrou para essa pessoa, com slides e elementos>

## Carga cognitiva
<falhas do checklist (N/8) e slides com mais de 4 itens simultâneos>

## Observações menores
- <slide N: …>

## Perguntas para pensar
- <perguntas provocativas que podem destravar soluções melhores>
```

## Salvar e mostrar a tendência

Depois de escrever o relatório no chat (nunca antes, nunca no lugar dele):

1. Salve uma cópia, do título "Nota de design" até "Perguntas para pensar", em `<deck>/.slidex/critique/AAAA-MM-DD-HHMM.md`, com este cabeçalho:
   ```yaml
   ---
   deck: index.html
   data: 2026-11-17T14:05
   total: 27
   max: 40
   na: ""          # heurísticas n/a, separadas por vírgula
   p0: 0
   p1: 3
   sha256: <hash do index.html no momento da crítica>
   status: aberto
   ---
   ```
   Hash: `sha256sum <deck>/index.html` (ou `shasum -a 256`).
2. Leia o cabeçalho das 5 críticas mais recentes da pasta e acrescente **uma linha** ao relatório, antes das perguntas:
   > **Tendência (últimas 5): 22 → 26 → 29 (de 40).** Salvo em `.slidex/critique/<arquivo>`.

   Se os máximos diferem, mostre cada nota com seu denominador (`24/32 → 30/40`) e avise que não é comparação direta. Primeira crítica: "Primeira crítica deste deck, ainda sem tendência."
3. Se salvar falhar, diga o erro em uma linha e siga. Nunca bloqueie o relatório por causa do arquivo.

## Perguntas ao usuário

Depois do relatório, na mesma mensagem e por último, faça de 2 a 4 perguntas **baseadas no que foi encontrado**, cada uma com 2–3 opções concretas:

1. **Direção de prioridade:** "Encontrei problemas de manchete (slides 3, 6, 9), densidade (7, 12) e legibilidade dos rótulos dos gráficos (10, 14). Por onde começamos?"
2. **Intenção:** se houver desencontro de tom: "O deck soa corporativo e frio para uma aula do 1º ano. É intencional, ou deve ficar mais caloroso / mais ousado?"
3. **Escopo:** "São 9 problemas. Resolvo todos, só os 3 primeiros, ou só os P0/P1?"
4. **Restrições** (só se relevante): "Algum slide deve ficar como está (ex.: os gráficos aprovados pela diretoria)?"

Regras:
- Toda pergunta cita achados específicos. Nada de "quem é o seu público?".
- Opções concretas, não perguntas abertas.
- Pode pular as perguntas **só** se o relatório tiver menos de 3 problemas prioritários. Conte; não decida "no olho". Nesse caso escreva `Perguntas dispensadas: <N> problemas prioritários`.

## Ações recomendadas

Depois das respostas, apresente a lista de ações na ordem das prioridades do usuário e, depois, do impacto:

1. **`<verbo>`**: <o que corrigir, com slides e o achado da crítica>
2. **`<verbo>`**: <…>

- Mapeie cada problema prioritário para um verbo; não recomende verbo que não resolve nenhum problema.
- Respeite o escopo e as áreas proibidas que o usuário indicou.
- Termine com `polish` se houver qualquer correção.

Feche com: "Posso rodar um de cada vez, todos, ou na ordem que preferir. Rode `critique` de novo depois das correções para ver a nota subir."

## Passagem para o `polish`

O `polish` usa a crítica mais recente como **uma** entrada, nunca como a única:

1. Leia o arquivo mais recente de `<deck>/.slidex/critique/` com `status: aberto`.
2. Compare o `sha256` com o hash atual do `index.html`:
   - **igual:** os P0/P1 da crítica são o backlog;
   - **diferente:** o deck mudou depois da crítica; trate-a como contexto, não como lista de tarefas.
3. Faça sempre uma passada independente.
4. Polir é refinar, nunca redesenho disfarçado. Se o conceito está errado, diga e recomende `bolder`, `layout` ou redesenho (`slidex-design/references/direction.md`).
5. Classifique cada desvio antes de corrigir:
   - **token faltando:** o tema precisa de um valor reutilizável (`--sx-*` no `<style>` do deck);
   - **solução local:** um componente do engine já resolve (troque o `div` com estilo próprio por `sx-callout`, `sx-stat`…);
   - **desencontro conceitual:** a estrutura difere de seções comparáveis do próprio deck;
   - **defeito local:** está só incompleto ou inconsistente.
6. Ordem de triagem:
   1. o que quebra ou engana: erros do snapshot, erro de JS, conteúdo invisível, dado errado;
   2. estados faltando: estado final do PDF, movimento reduzido, alternativa offline, texto alternativo;
   3. narrativa, hierarquia, ritmo e desvio do sistema;
   4. inconsistências visuais e de movimento;
   5. limpeza: CSS morto no `<style>`, assets sem uso.
7. Quando a passada resolver **todos** os problemas prioritários daquela crítica, mude o cabeçalho dela para `status: fechado`. Não feche se algum problema ficou, ou se a crítica lida não era a mais recente.

## Quadros do clique

Salve como `<deck>/.slidex/frames.mjs` e rode com `SLIDEX=<raiz do plugin> node <deck>/.slidex/frames.mjs <deck> 4,7,12`:

```js
import path from 'node:path';
import { mkdirSync } from 'node:fs';
const { loadPlaywright, launchBrowser, resolveDeck, openDeck } =
  await import(path.resolve(process.env.SLIDEX, 'scripts/lib.mjs'));

const [deckArg, list = '1'] = process.argv.slice(2);
const file = resolveDeck(deckArg);
const out = path.join(path.dirname(file), '.slidex', 'frames');
mkdirSync(out, { recursive: true });

const { chromium } = loadPlaywright();
const browser = await launchBrowser(chromium);
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 0.5 });
await openDeck(page, file, '');                       // sem ?print: animações reais

for (const n of list.split(',').map(Number)) {
  const tag = String(n).padStart(2, '0');
  const shot = (name) => page.screenshot({ path: path.join(out, `s${tag}-${name}.png`) });
  // Parte do slide anterior para ver a transição de ida e a entrada (goto no slide atual não anima).
  await page.evaluate((i) => window.Slidex.goto(i > 0 ? i - 1 : 1, { instant: true }), n - 1);
  await page.evaluate((i) => window.Slidex.goto(i), n - 1);
  await page.waitForTimeout(250); await shot('p0-a');  // meio da entrada
  await page.waitForTimeout(700); await shot('p0-b');  // entrada assentada
  for (let k = 1; k <= 15; k++) {
    const before = await page.evaluate(() => window.Slidex.step);
    await page.keyboard.press('ArrowRight');
    const { index, step } = await page.evaluate(() => ({ index: window.Slidex.index, step: window.Slidex.step }));
    if (index === n - 1 && step === before) break;          // último passo do último slide
    if (index !== n - 1) {
      await page.waitForTimeout(350); await shot('saida');  // meio da transição para o próximo
      break;
    }
    await page.waitForTimeout(250); await shot(`p${k}-a`);
    await page.waitForTimeout(700); await shot(`p${k}-b`);
  }
}
await browser.close();
```

Leia os PNGs dos quadros `-a` (meio do movimento): procure elementos brigando, saltos, texto ilegível em movimento, tudo entrando ao mesmo tempo, e se o protagonista realmente se move primeiro.

## Ideias para o engine/QA

- **Teste da manchete no snapshot:** imprimir a lista de títulos ao final do relatório e marcar títulos-rótulo (até 3 palavras, sem verbo).
- **Ritmo na contact sheet:** marcar no `report.json` sequências de 3+ slides com o mesmo `layout` e a mesma estrutura de componentes.
- **`--frames` no `snapshot.mjs`:** capturar automaticamente os quadros `-a`/`-b` de todo slide com passos ou efeitos, substituindo o script acima.
- **`notesMissing` como aviso:** hoje `hasNotes` só aparece no console (" · sem notas"); virar `warn` em slides com mais de 15 palavras ou com `data-step`.
- **`[confirmar]` como erro** no lint de texto visível.
- **Pasta `.slidex/critique/` e tendência** lidas por um helper (`node scripts/critique-trend.mjs <deck>`), em vez de cada execução ler os cabeçalhos à mão.
