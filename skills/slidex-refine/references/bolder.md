> Adaptado para slides a partir de **Impeccable** (`reference/bolder.md`), © Paul Bakaus, Apache-2.0 — https://github.com/pbakaus/impeccable. Modificado: traduzido para o português e reescrito para apresentações Slidex.

# Bolder — mais convicção num slide ou seção existente

"Mais impactante" é um pedido de **amplificação**, quase sempre sobre algo que já existe. O resto do deck, seu tema e suas convenções são o dado. Seu trabalho é elevar uma parte à convicção que o resto do deck já sugere, sem reconstruir o que o pedido não nomeou.

A resposta reflexa, **mais efeitos** (aurora, glow, 3D, partículas), é o oposto de ousadia. Rejeite-a primeiro.

> **Contexto necessário:** qual slide ou seção é o alvo, e o que precisa ficar intocado. Se o pedido for "o deck inteiro está sem graça", isso é provavelmente direção: veja `slidex-design/references/direction.md`.

> Enquanto uma direção visual ainda está sendo escolhida para um deck novo, "mais ousado" é um ajuste dessa escolha (formas menos familiares), não este playbook. Este vale para um deck cujo mundo já existe.

## Quando usar

- Um slide importante (capa, revelação, número de tração, virada da aula) passa despercebido.
- Uma seção parece "morna" perto das vizinhas.
- O usuário pediu "mais impacto", "mais keynote", "mais Apple" para um trecho.

## Escopo é soberano

"O resto fica" é instrução literal.

- Toque **só** no alvo. Não reestilize vizinhos, não migre o deck para outra ideia.
- Não acrescente cores, fontes, raios, sombras ou primitivas que o tema não tem.
- Se o sistema realmente não consegue expressar a direção, **não o expanda por conta própria**: pergunte, nomeando a adição exata e o trabalho que ela faria ("um segundo acento só para este slide de tração, para separar o número da meta?"), e espere a resposta.

## Avaliar: por que está plano

Um slide costuma parecer plano por razões que os vizinhos já resolveram. Compare o alvo com os melhores slides do mesmo deck (contact sheet) e responda com evidência:

- O alvo usa o display do tema em força total, ou está em `sx-title` com cinco bullets?
- Usa os recursos estruturais que carregam sentido no resto do deck (`sx-stat`, `sx-bg-accent`, morph, diagrama), ou se omitiu deles?
- Tem o motivo-assinatura do deck (a forma, a cor-região, o tipo de transição que o deck repete)?
- A densidade e o ritmo diferem dos slides em volta, ou é "mais do mesmo"?
- Há um dominante claro, ou três elementos médios brigando?

Um slide plano é, em geral, um slide que **se omitiu das jogadas mais fortes do próprio sistema**.

## Planejar: o teste do esqueleto

Tire o texto do slide planejado e olhe a estrutura nua (wireframe mental ou o PNG com o texto borrado). O esqueleto ainda diz o que é este slide e por que importa, só com hierarquia e os recursos do sistema? Se só funciona quando as palavras voltam, a ousadia está no tamanho da fonte, não no design.

Um espaço para imagem ou objeto nomeia um **trabalho** (âncora, prova, evidência), não um convite para foto decorativa. Preencha-o com o que o assunto de fato tem: o produto, o dado, o diagrama do mecanismo.

## Aplicar: a amplificação

- **Amplifique o que o sistema já possui.** Reuse o motivo e a escala tipográfica do deck em força total, aumentados para este momento, não inventados para ele. A versão ousada deve parecer **mais** a mesma marca, não menos.
- **Comprometa-se, depois esclareça.** Meia medida vira ruído. Faça um movimento decisivo por inteiro e silencie tudo em volta para ele ficar legível. Se todos os elementos ficaram mais altos, o slide ficou mais plano.
- **Dê ao alvo seu próprio ritmo.** Ele deve ler como um **pico** no deck: mudança de densidade e de andamento em relação aos vizinhos.
- **Mantenha o conteúdo verdadeiro.** As afirmações existentes fazem parte do escopo. Não invente número para ter um `sx-stat`; se a prova essencial não existe, peça.

### Movimentos Slidex (escolha um, inteiro)

| De | Para |
|---|---|
| Título-rótulo + bullets | Uma afirmação em `sx-display` (1–6 palavras) em `sx-center`; o resto vai para `sx-notes` |
| Número enterrado num parágrafo | `sx-stat` gigante + `sx-stat-label` de uma frase, em `sx-bg-inverse`, entrada `count` ou `roll`, transição `zoom` |
| Grade de 3 cards iguais | Um elemento só ocupando o slide (o melhor dos três) e os outros dois em slides seguintes, ou `sx-compare` com `is-winner` |
| Foto pequena em `sx-media` | `sx-full-bleed` com `sx-overlay`, ou `sx-split` com a imagem sangrando |
| Produto num card | `sx-hero-type` atrás de `sx-subject` (PNG recortado) |
| Revelação plana | Dois slides: preparação (pergunta, contexto) → pagamento (resposta em display), com `data-morph` ligando um elemento comum |
| Abertura de seção comum | `sx-bg-accent` + `data-chapter` + título `reveal`, transição `cube` ou `zoom` (1–2× no deck) |
| Diagrama tudo-de-uma-vez | Mesmo diagrama com `data-step` + `data-state` destacando uma parte por clique |

Depois do movimento: tire o que compete (pílulas, ícones, legendas redundantes), reduza o apoio para `fade`, deixe espaço vazio em volta do dominante.

### Não é ousadia

- Acrescentar `sx-bg-glow`, `sx-bg-aurora`, `sx-grain` ou `sx-bg-grid` sem motivo declarado.
- Texto em gradiente, glow colorido, glassmorphism.
- Animar mais coisas, ou trocar `rise` por `words` em todo título.
- Efeito cinematográfico num slide de rotina (3D, portal e parallax são para viradas; um "uau" por seção).
- Aumentar todos os tamanhos do slide ao mesmo tempo.

## Verificar (antes de terminar)

- [ ] Tudo fora do alvo está inalterado (compare os PNGs dos vizinhos antes/depois).
- [ ] Nenhuma cor, fonte ou primitiva nova apareceu sem ter sido pedida.
- [ ] As convenções que o slide carregava (passos, notas, ordem de revelação, transição de chegada) funcionam igual.
- [ ] Teste do esqueleto: com o texto borrado, o slide ainda diz o que é.
- [ ] No contact sheet, o alvo lê como pico, e é inconfundivelmente o mesmo deck, só mais seguro de si.
- [ ] Estado final legível no PDF; `node SLIDEX/scripts/snapshot.mjs <deck>` sem erros; avisos e sinais `[IA]` corrigidos ou declarados com `data-lint-ignore` + comentário (atenção a `oversized-h1` se o display ganhou uma frase longa).

Quando o alvo se sustentar sem desmontar o deck, passe para `polish.md`.
