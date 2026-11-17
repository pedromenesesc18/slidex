# Narrativa: estruturas por tipo de apresentação

Antes de abrir o HTML, escreva o roteiro. Cada slide = **uma frase-mensagem** (que vira o título) + **um tipo de slide** + **um visual**. Se a frase-mensagem não existe, o slide não deveria existir.

## Regras gerais

- **Título-afirmação.** "A conversão dobrou em 6 meses", não "Resultados".
- **Teste da manchete.** Lendo só os títulos em sequência, a história inteira deve fazer sentido.
- **Duração.** ~1 slide por minuto em pitch/produto; ~1 slide a cada 1,5–2 min em aula (mais builds por slide).
- **Começo forte.** Nada de "Agenda" como slide 2 em pitch. Em aula, a agenda/objetivos ajudam e são bem-vindos.
- **Fim com ação.** Último slide de conteúdo diz o que fazer agora (investir, comprar, estudar X).

## Pitch / empreendedorismo (10–14 slides)

1. **Capa** — nome + promessa em uma linha (`sx-display`; fundo sólido ou imagem de verdade).
2. **Problema** — dor concreta, de preferência com um número ou uma história (`sx-stat` ou citação real).
3. **Por que agora** — mudança no mundo que abre a janela.
4. **Solução** — o produto em uma frase + visual (screenshot com `data-tilt` ou diagrama).
5. **Como funciona** — 3 passos (`sx-steps`).
6. **Mercado** — TAM/SAM/SOM ou tamanho do problema (`sx-columns` ou círculos concêntricos SVG). Só com fonte.
7. **Tração** — o melhor número que você tem, gigante (`sx-stat` + `count`).
8. **Modelo de negócio** — como entra dinheiro (fluxograma simples).
9. **Concorrência** — matriz 2×2 em SVG ou `sx-compare`; você no quadrante vencedor, com critério honesto.
10. **Time** — por que *estas* pessoas (cards com foto, 1 credencial cada).
11. **Pedido** — quanto, para quê, até onde leva (`sx-bars` do uso dos recursos).
12. **Encerramento** — frase-visão + contato (`sx-bg-accent`).

Tema sugerido: `pitch`. Motion: contido; um `zoom` no número de tração, `cube` ou `zoom` na virada problema→solução.

## Lançamento de produto / apresentação de projeto (10–20 slides)

1. **Abertura cinematográfica** — 1 palavra ou o produto sozinho no palco (`keynote`, `blur`, cena 3D ou parallax — veja `cinematic.md`).
2. **O contexto** — o mundo antes (uma frase, `sx-center`).
3. **A revelação** — produto em destaque, entrada `zoom`/`tilt`, morph do logo.
4. **3 pilares** — o que muda (um slide por pilar, não 3 bullets): título-benefício + visual.
5. **Demo / como funciona** — sequência de screenshots com `slide`, ou fluxograma.
6. **Números** — desempenho, comparativo com a versão anterior (`sx-bars` com a nova barra em acento).
7. **Para quem** — casos de uso: um slide por caso, ou uma comparação; evite a grade de 3 cards iguais.
8. **Disponibilidade / próximos passos** — data, preço, como começar.
9. **Encerramento** — o produto de novo, com o slogan.

Tema sugerido: `keynote`. Motion: generoso, mas com propósito; use morph para continuidade do produto.

## Aula / conteúdo teórico denso

A aula segue princípios de aprendizagem — eles determinam a estrutura:

- **Carga cognitiva:** um conceito novo por slide; nada que não sirva ao objetivo (corte curiosidades para as notas).
- **Codificação dupla:** cada conceito-chave tem palavra **e** imagem (diagrama, esquema, gráfico).
- **Sinalização:** destaque o que importa (`sx-mark`, `sx-accent-text`, `is-accent`), atenue o resto.
- **Segmentação:** explicações longas viram builds (`data-step`) — o aluno vê uma parte de cada vez, no ritmo da fala.
- **Exemplo resolvido antes do exercício:** mostre o raciocínio passo a passo, depois peça para o aluno fazer.
- **Prática de recuperação:** a cada 15–20 min, uma pergunta de verificação (`sx-question`) sem consulta.
- **Pré-requisitos explícitos:** se o conceito depende de outro, relembre em 1 slide antes.

Estrutura (para 50 min, ~20–28 slides):

1. **Capa** — tema + pergunta provocadora.
2. **Objetivos** — "Ao final, você será capaz de…" (3 verbos observáveis: calcular, explicar, comparar).
3. **Gancho** — fenômeno, número ou problema real que a aula vai explicar.
4. **Bloco 1** — abertura de seção → definição (`sx-definition`) → mecanismo (diagrama com builds) → exemplo → erro comum (`sx-callout is-warn`).
5. **Verificação 1** (`sx-question`).
6. **Bloco 2, 3…** — mesmo padrão; fórmulas com `sx-formula` + `sx-legend` e derivação em passos.
7. **Síntese** — mapa visual que conecta os blocos (diagrama com os conceitos da aula).
8. **Resumo** — 3 ideias (`sx-list sx-check`).
9. **Verificação final / exercício para casa.**
10. **Próxima aula / referências.**

Tema sugerido: `aula`. Motion: builds sempre que a ordem importa; transições discretas (`fade`, `slide`); `cube`/`zoom` só nas aberturas de seção.

## Transformando material bruto em roteiro

1. Extraia o texto (ver `slidex-create`).
2. Liste os conceitos/afirmações principais e ordene por dependência (o que precisa vir antes).
3. Para cada um: frase-mensagem + evidência (dado, exemplo, imagem) + tipo de visual.
4. Corte tudo que não serve ao objetivo da apresentação — vai para as notas ou é descartado.
5. Insira os ritmos: aberturas de seção, slides de respiro, verificações (aula).
6. Revise pelo teste da manchete.
