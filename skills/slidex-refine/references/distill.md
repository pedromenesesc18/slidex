> Adaptado para slides a partir de **Impeccable** (`reference/distill.md`), © Paul Bakaus, Apache-2.0 — https://github.com/pbakaus/impeccable. Modificado: traduzido para o português e reescrito para apresentações Slidex.

# Distill — reduzir um deck à essência

Remova tudo que não conquista seu lugar: elementos redundantes, informação repetida, ruído decorativo, complexidade cosmética. Simplicidade não é cortar conteúdo; é remover obstáculos entre o público e a ideia. Cada elemento precisa justificar sua existência.

## Quando usar

- Slides com muitas ideias, muitos bullets, muitos elementos (QA `dense`: > 80 palavras é alerta, > 120 é aviso).
- O público não sabe o que importa em cada slide.
- O deck é longo demais para o tempo (pitch > 1 slide/min; aula > 1 slide a cada 1,5–2 min).
- Variação demais: cores, fontes, tamanhos e estilos sem propósito.
- O usuário pediu "mais limpo", "mais direto", "menos poluído".

## Avaliar

### 1. Fontes de complexidade (aponte slide e elemento)

- **Elementos demais:** vários candidatos a dominante, informação redundante, poluição visual.
- **Variação excessiva:** muitas cores, fontes, tamanhos, estilos de card, tipos de seta.
- **Sobrecarga:** tudo visível de uma vez, sem revelação progressiva (`data-step`).
- **Ruído:** bordas, sombras, fundos, pílulas, ícones e decorações sem função.
- **Hierarquia confusa:** não está claro o que importa mais.
- **Inchaço:** slides que existem "porque decks têm esse slide" (agenda num pitch de 10 min, "Obrigado!" sem ação, "Sobre nós" sem razão).

### 2. Encontre a essência

- Qual é **a** mensagem do deck (uma frase)? E de cada slide (o título-afirmação)?
- O que é necessário para essa mensagem e o que é "legal ter"?
- O que pode ser removido, movido para as notas, revelado depois ou combinado?
- Quais 20% do conteúdo entregam 80% do valor?

Aplique o **teste da manchete**: lendo só os títulos em sequência, a história se sustenta? Slide cujo título não é uma frase-mensagem ainda não tem ideia.

Se a mensagem central ou o objetivo do público não estiverem claros nos materiais, **não adivinhe**: pergunte e espere.

## Planejar a edição

- **Propósito central:** a única coisa que este deck (ou slide) precisa conseguir.
- **Elementos essenciais:** o que é necessário para isso.
- **Revelação progressiva:** o que pode aparecer só no clique (`data-step`) ou ficar nas notas.
- **Consolidação:** o que pode ser combinado ou integrado.

Espere dizer não a boas ideias para abrir espaço para uma execução ótima.

## Aplicar

### Arquitetura do deck

- **Uma ideia por slide.** Slide com duas ideias vira dois slides; slide sem ideia sai.
- **Reduza o escopo:** tire informação secundária e redundante. Se já foi dito em outro slide, não repita aqui (exceto o resumo deliberado da aula).
- **Revelação progressiva:** explicação longa vira builds (`data-step`) no ritmo da fala; detalhe técnico vai para `<aside class="sx-notes">`; material de apoio vai para um apêndice depois do encerramento.
- **Combine** slides que dizem a mesma coisa com dados diferentes num só (um gráfico com duas séries, um `sx-compare`).
- **Hierarquia clara:** um dominante por slide, poucos apoios, o resto atenuado ou fora.
- **Uma próxima ação clara** no fim: um pedido, uma tarefa, um link. Não cinco.

### Visual

- **Paleta:** 1–2 cores de marca/decorativas + neutros, não 5–7. Mantenha as semânticas (correto, cuidado) e sempre com um código além da cor.
- **Tipografia:** uma família de corpo; no slide, 3–4 tamanhos e 2–3 pesos no máximo.
- **Tire decorações** que não servem à hierarquia: bordas, sombras, fundos, pílulas, ícones em todo card, `sx-grain`/`sx-bg-grid`/`sx-bg-glow` sem motivo.
- **Achate a estrutura:** menos aninhamento, menos contêineres; **nunca** card dentro de card.
- **Cards não são necessários para layout básico;** use espaço e alinhamento (`sx-stack`, `sx-cols`).
- **Espaçamento:** uma escala só, sem buracos arbitrários.

### Layout

- **Fluxo linear** em vez de grades complexas sempre que der.
- **Use o canvas com generosidade:** um elemento grande em vez de quatro pequenos.
- **Alinhamento consistente:** esquerda ou centro, escolha e mantenha.
- **Espaço vazio generoso:** deixe o conteúdo respirar.

### Interação do apresentador

- **Menos passos:** só use `data-step` quando a ordem importa (processo, derivação, suspense antes de um número). Revelar bullets um a um sem motivo só atrasa.
- **Menos escolhas no slide:** pergunta de verificação com 3–4 alternativas, não 6.
- **Menos efeitos:** um "uau" por seção; o resto, `fade`/`rise`.

### Conteúdo

- **Texto mais curto:** corte enchimento, não sentido. Pitch/produto ≤ 40 palavras por slide; aula ≤ 70.
- **Voz ativa:** "O painel dobra a conversão", não "A conversão é dobrada pelo painel".
- **Sem jargão** que o público não tem; na aula, termo novo entra com `sx-definition`.
- **Sem enchimento de marketing:** "simplificar", "potencializar", "turbinar", "de classe mundial", "de nível empresarial", "de última geração", "inovador", "disruptivo". Diga o verbo e o objeto do que a coisa literalmente faz.
- **Sem redundância:** o lead não reafirma o título; a legenda não repete o rótulo; a abertura de seção não repete o slide seguinte. Diga cada coisa uma vez.
- **Bullets:** no máximo 4, uma linha cada. Antes de bullet, pergunte se é processo, comparação, evolução ou proporção (há componente para cada um).

### Código e arquivos do deck

- Remova CSS morto no `<style>`, classes sem uso, imagens não referenciadas em `assets/`, fontes carregadas e não usadas.
- Prefira as classes do engine a estilos avulsos que as recriam.
- Reduza variantes: o deck precisa de 12 estilos de card ou 2 cobrem tudo?

### Evite

- Remover informação de que o público precisa para decidir (no pitch, o pedido e o uso dos recursos; na aula, o pré-requisito).
- Sacrificar acessibilidade (alt em imagens, contraste, tamanho mínimo).
- Simplificar até ficar obscuro (mistério ≠ minimalismo).
- Eliminar toda a hierarquia (algo precisa se destacar).
- Simplificar demais um domínio complexo: a complexidade da explicação acompanha a complexidade do conteúdo, só que **segmentada** em passos e slides.

## Verificar

- [ ] Teste da manchete: os títulos, lidos em sequência, contam a história.
- [ ] Cada slide é claro em 3 segundos (olhe o PNG por 3 s e diga a mensagem).
- [ ] Nada que o público precisa sumiu (está no slide, num passo, nas notas ou no apêndice).
- [ ] Hierarquia mais clara: o dominante de cada slide é óbvio no contact sheet.
- [ ] Contagem de palavras dentro da meta no `report.json`; nenhum `dense`.
- [ ] `node SLIDEX/scripts/snapshot.mjs <deck>` sem erros; avisos e sinais `[IA]` corrigidos ou declarados com `data-lint-ignore` + comentário (`card-grid`, `nested-cards`, `marketing-buzzword` zerados).

## Registre o que saiu

Se você cortou slides, dados ou seções:

- liste para o usuário o que saiu e por quê;
- diga onde ficou (notas, apêndice, descartado);
- aponte o que pode precisar voltar dependendo do público (ex.: tabela completa para a banca).

Quando os cortes estiverem certos, passe para `polish.md`. Como disse Antoine de Saint-Exupéry: "A perfeição é alcançada não quando não há mais nada a acrescentar, mas quando não há mais nada a retirar."

## Ideias para o engine

- Slides de apêndice (`data-appendix`?) que ficam depois do encerramento, fora da contagem de progresso e acessíveis pela visão geral (O).
- Lint de redundância título/lead no `snapshot.mjs` (mesmas palavras de conteúdo nos dois) e de texto repetido no mesmo slide (`repeated-container-text` do Impeccable).
- Relatório de arquivos órfãos em `assets/` e de pesos de fonte carregados sem uso.
