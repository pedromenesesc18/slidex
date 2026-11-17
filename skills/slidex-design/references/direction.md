> Adaptado para slides a partir de **Impeccable** (`reference/new-work.md`, `reference/new-work-world.md`, `reference/new-work-comp.md`, `reference/shape.md`, `reference/visualize.md`, `reference/mode-persuade.md`, `reference/mode-read.md`, `reference/mode-operate.md`), © Paul Bakaus, Apache-2.0 — https://github.com/pbakaus/impeccable. Modificado: traduzido para o português e reescrito para apresentações Slidex.

# Direção visual: escolher um mundo deliberado para um deck novo

Os três temas do Slidex são pontos de partida competentes, não decisões. Um deck que só aplica o tema mais próximo da categoria fica com cara de categoria. Este arquivo é o caminho para escolher um **mundo visual** (paleta, tipo, materiais, imagem, assinatura, movimento) que pertença a **este** assunto, e traduzi-lo em tokens `--sx-*`.

`SLIDEX` = raiz do plugin. Use quando: deck novo sem marca definida, redesenho de um deck existente, ou pedido explícito de "visual próprio", "fora do comum", "com a cara do assunto". Não use para refinar um deck cujo mundo já existe: isso é `slidex-refine` (typeset, layout, colorize, bolder…).

## 1. Decida o que já é verdade

| Situação | O que fazer |
|---|---|
| **Marca estabelecida** (manual, cores, fonte, template da empresa) | Herde. Mapeie a marca nos tokens do tema mais próximo (`themes.md`). Sem roleta de direções |
| **Marca incompleta** (só logo e uma cor) | Preserve o que existe e é reconhecível; expanda o resto com o usuário |
| **Redesenho de deck existente** | Preserve conteúdo, dados, ordem e restrições. O visual antigo é **evidência** do que o assunto é, não autoridade sobre o que vai virar. Não divida a diferença polindo o visual descartado |
| **Nada definido** | Crie um mundo com o usuário (seções 3–5) |

Uma seção ou slide novo dentro de um deck existente herda o mundo dele. Nunca transforme um acréscimo local num exercício de identidade.

## 2. Perguntas de descoberta

Pergunte **só o que muda o resultado**, 2–3 perguntas numa rodada (o briefing do `slidex-create` permite até 3). Afirme a leitura provável e convide correção, em vez de perguntar o óbvio. Nunca peça valores de CSS nem ofereça "estilos" de catálogo; e não proponha um visual seu antes de derivar as direções, porque a direção nomeada na pergunta é a que a resposta confirma.

**Rodada 1: propósito, pessoas, resultado**
- Para que serve este deck e qual problema ele resolve?
- Quem exatamente vai assistir, em que situação e com que disposição (investidor cético, turma no fim do dia, cliente comparando fornecedores)?
- O que o público precisa entender, sentir ou fazer no fim? Como é o sucesso?
- O que é verdadeiro **só aqui**, que um concorrente ou um template genérico não poderia afirmar?

**Rodada 2 (só se houver lacuna material): material e limites**
- Que conteúdo, dados, provas e imagens reais o deck precisa carregar?
- O que precisa ficar intocado? O que faria o resultado parecer **errado**, mesmo bonito?
- Onde e como vai ser apresentado: palco com telão, sala de aula com projetor fraco, chamada de vídeo, PDF enviado por e-mail? Offline?

Por modo (seção 6): **Persuadir** — quem precisa agir, no que deve acreditar, que prova real sustenta isso. **Ler** — qual a pergunta do aluno, qual o material-fonte, qual a estrutura e o caminho. **Experiência** — o que lidera, como a descoberta se desenrola, qual transição importa.

Sem resposta possível (usuário disse "pode fazer"), marque as suposições e siga.

## 3. Saia do padrão da categoria

1. **Nomeie em uma frase:** o mecanismo único do assunto, a cena real do público, o lar cultural dele e o que o primeiro slide precisa provar.
2. **Nomeie o sulco:** o deck que esta categoria sempre entrega **e** o oposto previsível dele. Os dois ficam fora da lista. Se o briefing traz sua própria metáfora (nome do produto, título, imagem-guia), a leitura literal dela também é sulco: gaste no máximo um candidato nela.
3. **Liste sete candidatos concretos** do mundo cultural do público: sistemas visuais, artefatos, lugares, rituais, publicações, programas de identidade, gráficos de dados, notações que esse público conhece de cor. Para cada um:
   - uma linha sobre **por que ressoa** e como carrega o mecanismo;
   - uma linha sobre **como é**: o fundo e as cores principais, as vozes tipográficas, a **uma** assinatura que o torna reconhecível.

   Ordene por ressonância. Regras da lista:
   - Pergunte também: como seria isto como **objeto físico**? Como era esse mundo **antes das telas**?
   - Quase-duplicatas contam uma vez. Se mais de três dos sete são da mesma família material (tudo papel, tudo metal, tudo tela), a derivação parou no artefato mais óbvio: cave até a lista cobrir **pelo menos três famílias**.
   - Um sistema abstrato com nome (uma escola de cartaz, um padrão de sinalização, uma norma técnica de desenho) é candidato tão concreto quanto um objeto.
   - Deck de **Persuadir/Experiência**: as ferramentas e instrumentos que o público opera contam como sulco; no máximo um candidato vem delas.
   - Deck de **Ler** (aula): os sete nunca vêm das ferramentas do público (o terminal, o osciloscópio, o painel de controle): elas voltam como **fantasia** da ferramenta num slide feito para ler. Tradições editoriais transferem melhor: livros de referência, guias de campo, atlas, manuais técnicos, quadros de horário, aparato acadêmico, a sinalização de um jornal.
4. **Transforme em direções completas:** cada direção une um mundo reutilizável a uma experiência concreta de capa e primeiros slides.
5. **Pese** cada direção em dois eixos só: **identificação do público** (eles reconhecem esse mundo como deles?) e **clareza do conteúdo** (o mundo ajuda a entender, ou atrapalha?). Uma direção fraca pode "doar" uma disciplina à vencedora (o comprometimento total de uma paleta, a coragem de densidade de uma grade, a honestidade estrutural de uma forma), nunca a roupa (um motivo copiado é fantasia, não ganho).

**Toda direção precisa ser viável:** cada relação e afirmação que ela visualiza é verdadeira, tem paleta e componentes reais, e funciona no deck inteiro com os recursos disponíveis (fontes do Google Fonts, SVG, imagens que o usuário tem ou pode gerar). Dados de demonstração podem ser criados com fidelidade total **se rotulados como ilustrativos**; afirmações (preços, clientes, benchmarks, capacidades) nunca se inventam.

### Calibração: os visuais em que a IA cai

Decks gerados convergem para poucos visuais, qualquer que seja o assunto:

- fundo creme quente + serifa de alto contraste no display + acento terracota ou vermelho-sinal;
- quase preto + um acento neon + bordas brilhantes (glow, `sx-bg-glow`, `sx-bg-aurora`);
- editorial de jornal: filetes finos, serifa itálica no display, rótulos mono pequenos e espaçados;
- tinta saturada chapada + caixas pretas + sombra dura deslocada + display condensado pesado;
- e, específico de slides: título + cinco bullets; grade de 3 cards com ícone em quadradinho; gradiente roxo→azul ou ciano.

Todos são legítimos **quando o briefing pede**. Quando a estética está livre, cair num deles significa que a autocrítica falhou. Teste: dá para adivinhar o seu visual só pela categoria? Ou pela categoria + "o que evitar"? Se sim, refaça. Assunto livresco, acolhedor ou infantil não amolece a calibração: tecido de capa, linha, sobrecapa, guarda e papelaria cobrem o espectro saturado inteiro; creme + serifa para um assunto de livros é o padrão vestindo a roupa do assunto. Energia não é inimiga de confiança: "sem hype" proíbe hype, não exuberância.

## 4. Apresente e decida

Apresente ao usuário, numa mensagem:

- **uma direção recomendada**, totalmente comprometida: mundo, capa (o que está onde e em que escala), percurso do público, assinatura, como se estende ao deck inteiro, **risco honesto**;
- **até duas alternativas** que se sustentam num dos eixos, com uma linha de defesa cada;
- **a saída padrão**, discreta e sempre disponível: o tema Slidex mais próximo, executado com perfeição. Nunca a recomende nem deixe que ela amoleça as outras. Se o usuário escolher, convenção vira o compromisso: pergunte 2–3 decks/marcas que servem de régua e execute no nível deles, sem ironia.

Se o usuário pedir "mais ousado" ou "mais seguro" nesta etapa, isso ajusta a próxima rodada de direções (formas menos ou mais familiares), não os playbooks de refinamento. Direção fixada pelo usuário ou pela marca sempre vence; preserve campo a campo o que foi fixado e aplique a direção só nas dimensões livres.

## 5. Traduza o mundo em Slidex

### Estratégia de cor (escolha antes das cores)

| Estratégia | Quando | Tokens |
|---|---|---|
| **Contida** | Aula, decks que serão lidos por minutos | Neutros tingidos do mundo + um acento raro em `--sx-accent` |
| **Comprometida** | Pitch, produto | Uma cor saturada cobre 30–60% do deck: `--sx-accent-bg` em aberturas, números, encerramento |
| **Paleta cheia** | Mundos com 3–4 papéis de cor reais | `--sx-accent`, `--sx-accent-2`, `--sx-accent-3` com papéis fixos |
| **Encharcada** | Lançamentos, experiência | O slide **é** a cor: `--sx-bg` e superfícies saturadas, textos derivados do matiz |

A cor se compromete na escala do deck (campos que possuem regiões inteiras), não em pontinhos sobre neutro. **Claro ou escuro nunca é padrão:** escreva uma frase da cena física (quem assiste, onde, sob que luz) e deixe-a decidir. Sala clara com projetor fraco → claro. Palco escuro com telão → escuro. PDF lido no celular → claro.

### Tipografia (escolha como objetos do mundo do assunto)

- Aula (Ler): faces de trabalho com ótima leitura; a personalidade fica no display. Pitch/produto (Persuadir/Experiência): faces com ponto de vista.
- **Proibidas por padrão no Slidex:** Inter, Roboto, Fraunces, Geist, Plus Jakarta Sans, Space Grotesk; fonte de sistema como voz de display.
- **Padrões de treinamento** (o Impeccable lista; usar exige um motivo que nenhuma outra face satisfaça, e associação com o assunto nunca é esse motivo): Playfair Display, Cormorant, Lora, Crimson, Newsreader, Syne, Space Mono, IBM Plex, Inter como display, DM Sans, DM Serif, Outfit, Instrument Sans. "Livro pede serifa", "tech pede mono" são exatamente as associações que a lista quer quebrar.
- Display em serifa **itálica** gigante é o herói padrão de IA: use romano.
- Os temas já trazem pares escolhidos: `keynote` = Funnel Display + Funnel Sans; `pitch` = Bricolage Grotesque + DM Sans (DM Sans só como corpo, papel de trabalho); `aula` = Literata (romano) + Atkinson Hyperlegible. Um mundo próprio pode trocar o display; troque o corpo só por outra face de alta legibilidade.

### Tabela de tradução

| Decisão do mundo | Token / recurso Slidex |
|---|---|
| Fundo e chão do mundo | `--sx-bg`, `--sx-stage-bg` |
| Superfícies (cartão, trilho, caixa) | `--sx-surface`, `--sx-surface-2`, `--sx-border` |
| Três vozes de texto | `--sx-text`, `--sx-text-muted`, `--sx-text-subtle` |
| A cor que importa | `--sx-accent`, `--sx-accent-ink` (texto pequeno), `--sx-accent-bg` + `--sx-on-accent` (regiões) |
| Cuidado / sucesso | `--sx-accent-2`, `--sx-accent-3` |
| O slide invertido | `--sx-inverse-bg`, `--sx-inverse-text`, `--sx-inverse-accent` |
| Marca-texto | `--sx-highlight` |
| Vozes tipográficas | `--sx-font-display`, `--sx-font-body`, `--sx-font-mono` (+ `<link>` no `<head>`) |
| Personalidade do display | `--sx-display-weight`, `--sx-title-weight`, `--sx-display-tracking` (piso −0,04em), `--sx-title-tracking`, `--sx-display-leading` |
| Forma e profundidade | `--sx-radius`, `--sx-radius-sm`, `--sx-shadow` (com deslocamento e desfoque) |
| Gradiente / brilho | `--sx-gradient` (um número de impacto no máximo), `--sx-glow` (só com motivo declarado) |
| Assinatura do mundo | 2–4 regras no `<style>` do deck (ou num tema novo), ex.: filete de régua técnica nos diagramas, cantos retos de bilhete, numeração de quadro de horário |
| Wayfinding de seção | `data-chapter` nas aberturas → marca `sx-chapter` no canto (nunca rótulo acima do título) |

```css
[data-theme="pitch"] {          /* mundo: carta náutica — exemplo */
  --sx-bg: oklch(97% 0.01 230);
  --sx-text: oklch(22% 0.03 250);
  --sx-accent: oklch(58% 0.19 30);     /* boia de sinalização */
  --sx-accent-bg: oklch(50% 0.17 30);
  --sx-font-display: "Face do mundo", system-ui, sans-serif;
  --sx-radius: 4px;                     /* cantos de instrumento, não de app */
}
```

Confira contraste dos pares de tokens (texto 4,5:1; texto grande, ícones e barras 3:1) e rode o QA.

### Imagem

- **Use imagem real e verificada quando o briefing implica.** Procure o **objeto físico do assunto**, não a categoria; uma foto decisiva vale mais que cinco medíocres.
- **Crie os recursos, não substitua por cromado.** Decks bons vivem de conteúdo bem feito: nomes, números, capas, telas, diagramas do mecanismo real. Gradiente, vidro e ícone em quadradinho no lugar de um recurso autoral são a lacuna disfarçada.
- **Ilustração montada com formas primitivas** num SVG do tamanho do slide parece clip-art provisório. Ícones, logos e gráficos de dados estão ok na escala deles; um visual de capa merece arte de verdade, foto ou desenho deliberado.
- **Nada de máscara geométrica** fingindo recorte (círculo ou polígono cortando foto): PNG com transparência ou nada.
- Imagens/vídeos de IA: você escreve o prompt (curto, com o assunto **nomeado** e conteúdo real), o usuário gera; fundo liso na cor do tema, câmera parada, sem texto na imagem (`visuals.md`). Confira se o assunto está no resultado: uma imagem que mostra o mundo e nada do assunto falha, por mais fiel que seja a atmosfera.

### Registro de movimento

O mundo tem um movimento nativo; dê-o ao deck **uma vez, orquestrado**, não espalhado:

| Mundo / modo | Registro | Recursos |
|---|---|---|
| Aula (Ler) | Builds que explicam; transições discretas | `data-step`, `fade`/`slide`; `cube`/`zoom` só em aberturas |
| Pitch (Persuadir) | Contido, com 1–2 picos | `zoom` + `count`/`roll` no número de tração; `cube` ou `zoom` na virada problema→solução |
| Produto (Experiência) | Generoso, com continuidade | `data-morph` do produto, `blur`/`tilt` na revelação, uma cena 3D ou `portal` por seção |

Se o mundo nomeia uma técnica (3D, vídeo guiado, parallax), construa a técnica, não uma imitação estática dela. Desaceleração exponencial sempre; nunca bounce ou elástico.

## 6. Modos: o que o deck precisa fazer

| Deck | Modo Impeccable | Sucesso do público |
|---|---|---|
| Pitch, vendas | **Persuadir** | Decide e age |
| Lançamento, demo, portfólio, keynote | **Persuadir / Experiência** | Deseja; o produto lidera desde o primeiro slide |
| Aula, curso, treinamento | **Ler** | Entende e lembra |
| Status semanal, revisão de métricas | **Operar** | Encontra o dado e decide rápido. O mundo empresta só tipo, paleta, densidade e **uma** assinatura; a estrutura é a de um relatório que o público já sabe ler |

**Persuadir / Experiência.** A abertura torna a oferta inteligível e desejável e demonstra algo que só este produto prova; o fim nomeia a ação. O mundo **carrega** o deck, não é um quadro dele: material, cor e tipo cobrem fundo e superfícies, e um mundo reduzido a um acento sobre template neutro é o padrão com um adesivo. Cobertura não é encenação: **um** movimento dominante por slide; o resto fica parado no material do mundo. Os dois extremos apagam a direção: o pôster pintado sem partes que funcionam (título ilegível sobre textura, número que ninguém acha) e o slide genérico (título + subtítulo + botão, fileira de cards). Se o mundo é um objeto, o deck mostra esse objeto de **um** ponto de vista e numa escala coerente, sem cópias e dobras impossíveis.

**Ler (aula).** A pergunta do aluno lidera; compreensão e orientação ficam intactas em todo passo. O mundo **possui a moldura**: capa, aberturas de seção, a marca `sx-chapter`, o jeito de compor fórmulas, código, tabelas e diagramas. A "coluna de leitura" (o conteúdo de cada slide) fica calma: face de leitura, contraste real, medida real, nada se mexendo atrás do texto. O mundo nunca dita a ordem da explicação nem substitui a sinalização por algo que o aluno precise aprender. Teste: cobrindo o nome, poderia ser a aula de qualquer outro professor? Se sim, a moldura ainda não pegou o mundo. Se o slide lê primeiro como artefato do mundo e só depois como explicação, o mundo invadiu a coluna: recue-o para a moldura.

## 7. Registre a direção (contrato)

Antes do roteiro, escreva `DIRECAO.md` na pasta do deck (nunca dentro do `index.html`, nem em comentário, atributo ou elemento oculto do deck). Os playbooks de refino leem esse arquivo e ele vence o gosto de quem refina. Em ~150 palavras:

- **TESE:** a ideia que este deck possui e o arranjo-padrão da categoria que ele recusa.
- **MUNDO:** paleta e linguagem de componentes, específicas o bastante para serem reconhecidas sem nenhum texto.
- **HISTÓRIA:** o que o público entende, acredita e faz.
- **CAPA:** a composição exata do primeiro slide, o que está onde e em que escala.
- **ASSINATURA E MOVIMENTO:** o movimento-assinatura e onde aparece (quais slides).
- **FORMA:** de qual candidato veio e o que ele doou.
- **NÃO VAI FAZER:** 3 coisas que este deck recusa (ex.: "nenhum card com ícone", "nenhum fundo animado", "nenhuma foto de banco").
- **CENA:** a frase da cena física que decidiu claro/escuro.

Em decks rápidos, 3 linhas bastam, mas a direção precisa existir: "tema `aula` sem mudanças" também é uma decisão.

Se um bloco soa como estado de espírito ("moderno e acolhedor"), a direção ainda não foi decidida.

## 8. Construa com compromisso total

- **Norte antes do deck inteiro.** Em decks com mais de ~10 slides, construa primeiro 3 slides-chave (capa, um slide de conteúdo típico, uma abertura de seção), rode o snapshot e mostre ao usuário junto com o roteiro. Aprovados, eles são o **contrato**: o resto herda; compare os snapshots seguintes com eles, não com a sua memória. A comparação se mede no PNG, não se lembra.
- **A capa é uma tese, não um cabeçalho.** Teste da memória: se alguém saísse depois do primeiro slide, o que descreveria uma hora depois? Se a resposta honesta é um "clima", o conceito ainda não se comprometeu.
- **Prove, não afirme.** Mostre o assunto funcionando: o mecanismo dramatizado, especificidades que um concorrente não copiaria.
- **Ritmo de estúdio.** Varie densidade, escala, imagem, movimento e silêncio dentro de uma gramática; um trecho denso ganha um respiro; o deck termina ancorado num fechamento real.
- **Comprometa cada átomo:** pílulas, setas, listas, cards e legendas reconstruídos no vocabulário do mundo. Um componente de estoque dentro de um mundo comprometido é um lapso. A primeira versão já sai comprometida; as passadas seguintes clarificam, nunca diluem.

## 9. Verifique

- [ ] Cobrindo o nome do produto/curso, o deck poderia ser de qualquer outro da categoria? Se sim, empurre o mundo.
- [ ] Dá para adivinhar o visual pela categoria? Se sim, refaça.
- [ ] O modo é legível: o pitch faz agir, a aula faz entender.
- [ ] Teste da memória da capa passa.
- [ ] Contraste dos tokens e do renderizado passa; nenhuma fonte proibida; nenhum tell de calibração sem pedido.
- [ ] `node SLIDEX/scripts/snapshot.mjs <deck>` sem erros; avisos e sinais `[IA]` corrigidos ou declarados com `data-lint-ignore` + comentário; contact sheet revisado contra os 3 slides-contrato.

Depois, refine com os playbooks de `SLIDEX/skills/slidex-refine/references/`. Se o usuário trouxe referências que ama, `SLIDEX/skills/slidex-refine/references/learn-taste.md` extrai a direção delas.

## Ideias para o engine

- Gerador de tema a partir de poucas decisões (fundo, acento, estratégia de cor, par de fontes) que calcula `--sx-accent-ink`, `--sx-accent-bg`, `--sx-on-accent`, superfícies e inversos em OKLCH e valida contraste.
- Script de "folha de direções": renderiza a mesma capa + um slide de conteúdo em 2–3 conjuntos de tokens lado a lado, para o usuário escolher vendo.
- Lint da calibração "editorial de jornal" e "neobrutalista" (filetes + serifa itálica + mono pequeno; sombra dura deslocada, `hard-offset-shadow` do Impeccable), que o QA ainda não detecta.
- Comparação automática de um slide com os slides-contrato aprovados (diferença de paleta, tamanhos de tipo e margens).
