> Adaptado para slides a partir de **Impeccable** (`reference/clarify.md`, `crates/live/assets/antipatterns.json`), © Paul Bakaus, Apache-2.0 — https://github.com/pbakaus/impeccable. Modificado: traduzido para o português e reescrito para apresentações Slidex.

# Clarify — o texto dos slides

Reescreva o texto pouco claro para que o público entenda **o que é**, **o que importa** e **o que fazer a seguir**. Preserve o sentido factual, a terminologia do domínio e a voz do autor.

> **Contexto necessário:** o que o público já sabe (nível da turma, familiaridade do investidor com o setor) e o estado emocional (curioso, cético, ansioso com a prova).

## Quando usar

- Títulos-rótulo ("Resultados", "Contexto", "Visão geral") em vez de afirmações.
- Jargão interno, siglas sem definição, termos que mudam de nome entre slides.
- Números sem unidade, sem base de comparação ou sem fonte.
- Encerramento sem pedido ("Obrigado!", "Dúvidas?").
- O usuário pediu "mais claro", "mais direto", "revisa o texto".

## Auditar a linguagem

Leia o **deck inteiro em ordem** (títulos, corpo, rótulos de diagrama, legendas e notas), não frases soltas. Identifique, com slide e trecho:

- substantivos, verbos e afirmações ambíguos;
- jargão interno ou conhecimento pressuposto;
- títulos vagos que nomeiam um tema em vez de dizer algo;
- consequência, comparação ou fonte faltando num dado;
- terminologia e capitalização inconsistentes ("cliente"/"usuário"/"conta" para a mesma coisa);
- redundância: título + lead dizendo o mesmo, legenda repetindo o rótulo;
- texto que quebra mal no canvas ou estoura com `data-fit` encolhendo;
- tom que ignora o momento (piada no slide de risco, euforia no slide de custo).

Infira público e objetivo do briefing e dos materiais. **Pergunte antes** de mudar afirmações factuais, números, citações ou um termo que pode ser técnico do domínio. Dado ausente vira texto qualitativo ou `[confirmar]`.

## Hierarquia da mensagem (por slide)

1. **O único fato** que o público precisa agora → é o título-afirmação.
2. **O que vem a seguir** ou o que fazer com isso → no lead, na transição ou nas notas.
3. **Contexto que muda a decisão** → evidência (número, diagrama, citação real).
4. **O tom** certo para esse momento.

Diga cada ideia uma vez. Se o título já explica, o lead acrescenta informação nova ou desaparece.

## Reescrever por função

### Títulos

- **Afirmação, não rótulo:** ❌ "Mercado" → ✅ "R$ 4,2 bi gastos por ano com retrabalho em obras [confirmar]". ❌ "Fotossíntese" → ✅ "A planta transforma luz em açúcar em duas etapas".
- Verbo específico + objeto. Teste da manchete: só os títulos, em ordem, contam a história.
- O mesmo conceito tem o mesmo nome do começo ao fim.
- Perguntas valem quando o slide seguinte responde (gancho de aula, pergunta de verificação).

### Aberturas de seção

O título da seção diz o que a seção vai provar, não o nome do capítulo. O nome curto do capítulo vai em `data-chapter` (vira a marca `sx-chapter` no canto dos slides seguintes); nunca como rótulo em caixa alta acima do título.

### Dados e gráficos

- Todo número tem **unidade, período e base**: "+38% em receita recorrente, jan–jun 2024 vs. 2023".
- Rótulo de eixo e de série em palavras do público; valor final escrito no rótulo (`sx-bar-value`).
- Fonte em `sx-footer` ou `sx-caption`: "Fonte: IBGE, PNAD 2023".
- Formatação brasileira: vírgula decimal, ponto de milhar, `R$ 1.250,00`; `data-prefix="R$ "`, `data-suffix="%"`, `data-decimals` no `count`.
- Nunca invente precisão: "cerca de 40%" é melhor que "39,73%" se a fonte é estimativa.

### Diagramas

Rótulos de nó com 1–2 palavras (`sx-label`), explicação em `sx-label-sm` ou nas notas. Setas com sentido explícito quando o verbo importa ("gera", "consome").

### Erros comuns e avisos (aula)

Um `sx-callout is-warn` acionável responde:

1. **o que** costuma dar errado;
2. **por que**, quando ajuda;
3. **como** acertar.

Não culpe o aluno. Seriedade em temas de risco (saúde, dinheiro, segurança); calor é bem-vindo, piada não.

### Perguntas de verificação (`sx-question`)

Enunciado autossuficiente; alternativas paralelas em forma e tamanho; uma só correta; distratores plausíveis (erros reais da turma), não absurdos.

### Encerramento e pedido

Nomeie a ação, o objeto e o prazo: ✅ "Invista R$ 2 mi para chegar a 40 cidades até 2026"; ✅ "Para a próxima aula: resolva os exercícios 3 a 7". ❌ "Obrigado!", ❌ "Dúvidas?" como último slide de conteúdo.

### Imagens e mídia

- Texto alternativo (`alt`) transmite a informação da imagem; imagem decorativa leva `alt=""`.
- Legenda diz o que olhar, não descreve o óbvio.
- Diagramas SVG com `role="img"` e `aria-label` descrevendo o fluxo.

## Voz, acessibilidade e idioma

- Voz consistente no deck; o tom se adapta ao momento.
- Linguagem simples, sem achatar termos que o público de fato domina.
- Mensagens completas, não fragmentos concatenados; variáveis e números estruturados (o deck pode ser traduzido).
- Não dependa de pontuação, cor ou ícone sozinhos para carregar a mensagem.
- Mantenha um **glossário curto** quando o deck tem muitos termos (aula: um slide de definições ou as notas). Não varie palavras por efeito literário.

### Padrões de texto que denunciam IA (corte)

- **Jargão de marketing:** simplificar, potencializar, empoderar, turbinar, de classe mundial, de nível empresarial, de última geração, de ponta, revolucionário. Diga o verbo e o objeto do que a coisa literalmente faz.
- **Cadência aforística:** três ou mais slides terminando em réplica curta ("X. Sem Y." / "X. Só Y.") ou contraste fabricado ("Não é uma ferramenta. É uma plataforma."). Uma vez passa; o padrão é o sinal.
- **Travessões em excesso:** prosa salpicada de "—". Prefira vírgula, dois-pontos ou frase nova.
- **"Teatro":** descartar algo como "teatro de segurança/produtividade" é tique. Diga o que a coisa faz ou não faz.
- **Mesmo texto repetido** em vários lugares do mesmo slide (selo, título e legenda dizendo "Novo").

## Verificar

Leia o deck em voz alta, em ordem, como o apresentador faria:

- [ ] Compreensão sem conhecimento escondido: alguém do público-alvo entende cada título.
- [ ] Teste da manchete passa.
- [ ] Cada número tem unidade, período e fonte; nada inventado; `[confirmar]` listado para o usuário.
- [ ] Terminologia consistente do começo ao fim.
- [ ] Encerramento nomeia uma ação.
- [ ] Nenhum título quebra em 3 linhas ou depende de `data-fit`; nenhum `dense` no `report.json`.
- [ ] `alt` e `aria-label` presentes e alinhados ao que se vê.
- [ ] Tom adequado à consequência e ao momento.
- [ ] `node SLIDEX/scripts/snapshot.mjs <deck>` sem erros; avisos e sinais `[IA]` corrigidos ou declarados com `data-lint-ignore` + comentário (`marketing-buzzword`, `em-dash-overuse`, `aphoristic-cadence` zerados).

O texto final é o mais curto possível sem perder sentido. Quando a linguagem estiver limpa, passe para `polish.md`.

## Ideias para o engine

- Lint de texto no `snapshot.mjs`: título sem verbo (provável rótulo), último slide sem verbo no imperativo, frase "teatro de…" (`theater-slop-phrase` do Impeccable), mesmo texto repetido no slide (`repeated-container-text`).
- Lint de dado: `data-count`/`sx-stat` sem `sx-stat-label` ou sem `sx-footer`/`sx-caption` de fonte no mesmo slide.
