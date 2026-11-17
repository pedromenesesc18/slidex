> Adaptado para slides a partir das **skills de Emil Kowalski** (`learn-taste`, `prototype` e `prototype/PICKER.md`), © Emil Kowalski, MIT — https://github.com/emilkowalski/skills. Modificado: traduzido para o português e reescrito para apresentações Slidex.

# Learn-taste: aprender o gosto do usuário e transformá-lo em direção

Toda correção que o usuário faz é gosto que você não tinha. Se ela não for escrita, o próximo deck repete o erro e o usuário corrige de novo. Este playbook transforma gosto em **decisões escritas e verificáveis**: tokens de tema, fontes, registro de movimento e regras com o porquê, guardados num `DIRECAO.md` na pasta do deck.

Há dois modos, com a mesma saída:

| Modo | Quando | Entrada | Saída |
|---|---|---|---|
| **A. Referências** | Antes de construir, ou ao reestilizar ("quero do meu jeito, olha essas referências") | Sites, reels, decks, prints que o usuário ama (e alguns que odeia) | `DIRECAO.md` + tokens no `<style>` do deck, escolhidos entre 2–3 direções renderizadas |
| **B. Correções** | No fim de uma sessão de trabalho, antes de limpar o contexto | Tudo que o usuário corrigiu, editou, rejeitou ou confirmou na sessão | Regras novas (ou mais rígidas) no `DIRECAO.md` |

Este playbook **só escreve direção e regras**. Ele não reescreve slides (isso é dos outros verbos) e nunca acrescenta uma regra que o usuário não expressou. Se não há referências nem correções e o usuário quer um mundo visual novo, siga `SLIDEX/skills/slidex-design/references/direction.md`.

## Regras duras

1. **Só o gosto do usuário.** Toda regra vem de algo que o usuário disse, editou, escolheu ou confirmou. Nunca acrescente uma regra porque parece boa prática: esse é o *seu* gosto, e é ele que o usuário está corrigindo. (As regras do Slidex já estão em `craft.md` e `taste.md`; não as copie para o `DIRECAO.md`.)
2. **Nunca invente o porquê.** Se o usuário não deu motivo, proponha um marcado como *inferido* e confirme antes de escrever. Um porquê errado é pior que nenhum: o próximo agente estende o raciocínio a casos em que ele não vale.
3. **Proponha e pare.** Mostre cada candidato e escreva só o que o usuário aprovar. Uma regra errada se repete em todo deck futuro, exatamente como o erro se repetiria.
4. **Uma checagem vale mais que uma frase.** Se a violação pode ser encontrada no HTML (um valor proibido, uma classe, uma transição, uma fonte), escreva a checagem junto (§ "Checagens"). Uma frase num arquivo longo é pulada quando o contexto do agente está cheio; uma checagem roda sempre.
5. **Escreva para um agente que não estava aqui.** Nada de "como combinamos" ou "aquele slide de antes". Nomeie o tipo de slide, a classe, o token, o valor.

---

## Modo A: de referências a direção

### Fase 1. Coletar

Peça, numa única mensagem (no máximo 3 perguntas, como no briefing da `slidex-create`):

- **3 a 6 referências que ama**, de qualquer tipo: sites, reels/vídeos, decks, prints, capas de revista, cartazes. Para cada uma, **uma frase** sobre o que chama atenção ("o jeito que o número aparece", "a calma", "a fonte").
- **1 ou 2 que odeia** (ou que acha "a cara de IA"). Anti-referências delimitam o espaço tanto quanto as referências.
- **Restrições fixas:** marca (cores, logo, fonte licenciada), sala (projetor fraco em sala clara? telão em auditório escuro?), público.

Se o usuário só mandou links, não pergunte de novo: leia as referências e marque o "o que chama atenção" como *inferido*.

Ingestão por tipo (guarde tudo em `<deck>/.slidex/refs/`, nunca em `assets/`, porque referências não entram no deck):

| Tipo | Como ler | O que extrair |
|---|---|---|
| Site | `npx playwright screenshot --viewport-size "1920,1080" <url> refs/site-1.png` (e `--full-page` para a página inteira); depois Read na imagem. Para medir tipo, abra com Playwright e rode o trecho abaixo | Fontes reais, tamanhos, tracking, entrelinha, cores de fundo e texto |
| Reel / vídeo | Peça o arquivo (Instagram e similares não baixam de forma confiável). Folha de quadros: `ffmpeg -i reel.mp4 -vf "fps=2,scale=480:-1,tile=6x4" refs/reel-folha.png`. Para medir tempo de um movimento: `ffmpeg -ss 3 -t 2 -i reel.mp4 -vf fps=30 refs/quadros/%03d.png` e conte os quadros até assentar (1 quadro = 33 ms) | Registro de movimento: duração, curva, quanto se move, efeito-assinatura |
| Deck em PDF | `pdftoppm -r 40 -png deck.pdf refs/deck` | Ritmo entre slides, densidade, hierarquia, tratamento de dados |
| Deck em PPTX | `python3 SLIDEX/scripts/extract_pptx.py deck.pptx --assets refs/pptx` (Keynote/Google Slides: peça exportação em PDF) | Idem, mais as cores e fontes declaradas |
| Print / imagem | Read na imagem | Paleta, composição, espaço, tipo aparente |

Medição de tipografia num site:

```js
// Playwright: estilos computados dos primeiros títulos e parágrafos
const amostra = await page.evaluate(() => [...document.querySelectorAll('h1, h2, h3, p')].slice(0, 8).map((e) => {
  const s = getComputedStyle(e);
  return { tag: e.tagName, fonte: s.fontFamily, tamanho: s.fontSize, peso: s.fontWeight,
           tracking: s.letterSpacing, entrelinha: s.lineHeight, cor: s.color, texto: e.textContent.trim().slice(0, 40) };
}));
const fundo = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
```

**Critério de conclusão:** cada referência foi vista (imagem ou quadros) e tem uma linha de "o que chama atenção", do usuário ou *inferida*.

### Fase 2. Ler cada referência

Leia cada referência nos mesmos eixos. Escreva observações **medidas ou nomeadas**, não adjetivos ("fundo #0b0b0c, um acento laranja saturado, nada mais", não "moderno").

| Eixo | Observe | Vira no Slidex |
|---|---|---|
| Mundo / clima | Que lugar é este? Palco escuro, papel, laboratório, revista, oficina | O parágrafo "Mundo" do `DIRECAO.md`; o tema-base |
| Luminância | Fundo claro ou escuro? Quanto contraste entre fundo e texto? | `--sx-bg`, `--sx-text`; tema-base `keynote` (escuro) ou `pitch`/`aula` (claro) |
| Paleta | Quantas cores com função? Saturação do acento? Neutros quentes ou frios? | `--sx-accent`, `--sx-accent-2`, neutros `--sx-surface*`, `--sx-text-muted` |
| Tipo | Classe (grotesca, serifa, humanista, condensada), contraste de peso entre título e corpo, tracking do título, caixa alta ou não | `--sx-font-display`, `--sx-font-body`, `--sx-display-weight`, `--sx-display-tracking`, `--sx-display-leading` |
| Escala | O título ocupa quanto da largura? Há uma palavra gigante? | Uso de `sx-display`, `sx-hero-type`, `sx-stat` |
| Densidade e espaço | Quanto vazio? Tudo alinhado a uma borda ou centralizado? Grade visível? | Margens, `sx-center` vs alinhado à esquerda, palavras por slide |
| Forma | Cantos vivos ou arredondados? Bordas, sombras, ou só planos de cor? | `--sx-radius`, `--sx-shadow`, `--sx-border` |
| Imagem | Foto sangrada, objeto recortado, diagrama desenhado, 3D, textura? | `sx-full-bleed`, `sx-subject`, SVG, `data-scene`, `sx-grain` |
| Movimento | Rápido ou lento? Desacelera ou quica? Quanto se desloca? Há um gesto que se repete (máscara, foco, mergulho)? | Registro de movimento (Fase 4) |
| Detalhe-assinatura | A coisa pequena que dá identidade (um filete, um número em mono, um corte de imagem) | 2–4 regras de assinatura no `<style>` do deck (`themes.md`) |

Separe **gosto** de **identidade alheia**. "Fundo quase preto com um acento quente" é gosto; o logo, a fonte proprietária e a ilustração de outra empresa são identidade dela. Traduza o gosto; nunca imite a marca, o layout exato ou o conteúdo de uma referência.

### Fase 3. Encontrar o fio comum

- **Sinal:** um traço que aparece em 2 ou mais referências. **Ruído:** um traço de uma só. Ruído entra no `DIRECAO.md` apenas se o usuário o apontou explicitamente.
- **Anti-referências** viram linhas de "Não faça", com o motivo.
- **Contradições** entre referências (uma é escura e calma, outra clara e barulhenta) não se resolvem por média. Elas viram eixos para as variantes da Fase 5, ou uma pergunta direta.
- **Conflito com as decisões do Slidex** (a referência usa quique, texto em gradiente, kicker acima do título, uma das fontes que o Slidex evita): mostre o conflito, proponha a tradução mais próxima dentro do sistema (ex.: quique → desaceleração forte com `ease-out`; Inter → uma grotesca do mesmo clima, abaixo) e deixe o usuário decidir. A decisão dele vale para o deck dele; registre-a com o motivo.
- **Use as palavras certas.** Nomeie o que viu: "máscara que revela da esquerda" (`reveal`), "foco que entra do desfoque" (`blur`), "contador mecânico" (`roll`), "mergulho através de um elemento" (`portal`). Isso transforma "aquele efeito legal" numa decisão aplicável.

**Critério de conclusão:** uma lista de 5 a 10 traços, cada um com as referências de onde veio e marcado como *do usuário* ou *inferido*.

### Fase 4. Traduzir para o Slidex

Cada traço vira um token, uma escolha de componente ou uma regra. Exemplos de tradução:

| Traço observado | Decisão Slidex |
|---|---|
| "Fundo quase preto, um acento quente, nada mais" | Base `keynote`; `--sx-bg: #0b0b0c`; `--sx-accent` laranja; `--sx-accent-2` neutralizado (só gráficos) |
| "Branco total, uma cor forte, títulos pesados" | Base `pitch`; `--sx-display-weight` 750–800; `--sx-accent` saturado; sem `sx-bg-glow` |
| "Parece livro: calmo, serifa, muito espaço" | Base `aula`; Literata nos títulos; ≤ 50 palavras por slide; transição `fade`; muitos `data-step` |
| "Números gigantes sozinhos na tela" | `sx-stat` em `sx-center` como padrão de slide de dado; `roll` ou `count`; nada além de uma legenda |
| "Cortes secos, nada flutua" | `data-transition="none"` entre slides de uma mesma sequência; entradas `fade` curtas; nenhum efeito de `cinematic.md` |
| "Objeto 3D girando devagar no escuro" | Uma cena `data-scene` por seção, com mola criticamente amortecida (`physical-motion.md`) |
| "Textura de papel / filme" | `sx-grain` nos fundos chapados |

#### Fontes

Escolha pelo mundo, não pela moda. Nunca proponha Inter, Roboto, Fraunces, Geist, Plus Jakarta Sans ou Space Grotesk: são a voz-padrão de interfaces geradas. Candidatas (todas no Google Fonts), como ponto de partida:

| Mundo | Display | Corpo |
|---|---|---|
| Palco, tecnologia, lançamento | Funnel Display (tema `keynote`), Schibsted Grotesk, Hanken Grotesk | Funnel Sans, Hanken Grotesk |
| Editorial, negócios, startup | Bricolage Grotesque (tema `pitch`), Familjen Grotesk, Archivo | DM Sans, Public Sans |
| Leitura, aula, humanidades | Literata romana (tema `aula`), Newsreader, Source Serif 4 | Atkinson Hyperlegible Next, Source Sans 3 |
| Manchete, esporte, impacto | Big Shoulders Display, Archivo (largura condensada) | DM Sans, IBM Plex Sans |
| Dados e código (só onde há dados e código) | — | IBM Plex Mono, JetBrains Mono, DM Mono |

Regras de par: display pode ter personalidade, corpo precisa ser legível a distância (`themes.md`). Duas famílias no máximo, mais a mono se houver dados. Evite o par "serifa fina + destaque em itálico sobre creme": é o visual-padrão de IA.

#### Registro de movimento

Escolha um registro para o deck inteiro. Valores de partida (ajuste pelo que a medição dos reels mostrou):

| Registro | Entradas | Transição padrão | Viradas de seção | `data-gap` | Assinatura |
|---|---|---|---|---|---|
| **Contido** | `fade`, `rise`; 600–700 ms | `fade` 700 ms (ou `none` em sequências) | `zoom` num número | 70–100 ms | Nenhuma: a ordem dos passos é a assinatura |
| **Editorial** | `rise`, `reveal`, `wipe`; 700–900 ms | `fade` / `slide` 800–900 ms | `reveal` no título de abertura; `data-morph` de um item da agenda para o título da seção | 100–140 ms | `reveal` + `sx-mark` |
| **Cinematográfico** | `blur`, `words`, `tilt`, `zoom`; 900–1100 ms | `fade` / `blur` 900–1200 ms | `zoom`, `cube` ou `portal`; um efeito de `cinematic.md` por seção | 120–180 ms | O efeito escolhido para a capa, repetido só nas viradas |

Em todos: desaceleração (`ease-out`), nada de quique, `data-decay` < 1, um protagonista por slide (`craft.md`).

**Critério de conclusão:** cada traço da Fase 3 tem uma decisão Slidex concreta (token com valor, classe ou regra).

### Fase 5. Oferecer 2–3 direções renderizadas

Gosto se decide olhando, não lendo. Uma direção descrita em palavras ("mais editorial") é interpretada de mil jeitos; renderizada, é julgada em segundos.

#### Regras das variantes

- **Padrão: 3 direções.** Até 5 se o usuário pedir ou o espaço for realmente amplo. Mais que isso dilui a comparação. Se só há 2 direções realmente distintas, mostre 2: é melhor que 3 com uma repetida.
- **Cada direção diverge num eixo nomeado:** luminância (palco escuro × papel claro), voz tipográfica (grotesca pesada × serifa de leitura × condensada), escala (palavra gigante × grade editorial), cor (monocromático + um acento × duas cores fortes), registro de movimento (contido × editorial × cinematográfico), imagem (foto sangrada × diagrama desenhado × 3D). Antes de construir, escreva o eixo de cada uma numa frase.
- **Se duas direções diferem só na cor do acento ou no texto, são uma só.** Troque uma por uma alternativa real.
- **Nomes descrevem a direção:** "Noturno", "Papel", "Manchete". Nunca "Opção A/B/C".
- **Todas defensáveis.** Cada direção é algo que você entregaria sozinha, e cada uma cumpre o piso de `craft.md` (contraste, hierarquia, motion sem quique). Uma variante desleixada não amplia a exploração: só perde na execução e não ensina nada sobre a direção.
- **Conteúdo real.** Os slides de amostra usam o conteúdo do deck do usuário (o título-afirmação de verdade, o número de verdade), nunca lorem ipsum.
- **Pelo menos uma direção fica perto das referências;** a mais ousada pode ir além, mas dentro da personalidade do contexto (aula não vira lançamento de carro).

#### O que renderizar

Os **mesmos 3 slides** em cada direção, escolhidos para cobrir os papéis mais diferentes do deck:

1. **Capa** (ou abertura de seção): testa a voz do display e o clima.
2. **Slide de dado ou afirmação forte** (`sx-stat`, comparação, título + visual): testa hierarquia e acento.
3. **Slide denso** (diagrama, derivação, `sx-steps`): testa legibilidade e a fonte do corpo.

#### Como montar

Cada direção é um **tema completo** com nome próprio, num único arquivo de variantes. A tecla **T** do engine troca de tema na hora, sem animação: é o seletor de variantes.

```
<deck>/.slidex/direcoes/index.html
```

```html
<!doctype html>
<html lang="pt-BR" data-theme="dir-noturno" data-themes="dir-noturno dir-papel dir-manchete">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Direções</title>
  <link rel="stylesheet" href="../../slidex/slidex.css">
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Funnel+Display:wght@300..800&family=Funnel+Sans:wght@300..800&family=Literata:opsz,wght@7..72,400..800&family=Atkinson+Hyperlegible+Next:wght@400..700&family=Big+Shoulders+Display:wght@600..900&family=DM+Sans:opsz,wght@9..40,400..700&display=swap">
  <style>
    /* Cada direção: copie o bloco [data-theme="…"] INTEIRO do tema-base (SLIDEX/themes/*.css),
       troque o seletor e ajuste os tokens. Regras de assinatura do tema-base não se aplicam
       a um tema renomeado: declare as da direção aqui, se houver. */
    [data-theme="dir-noturno"]  { /* base keynote … */ --sx-bg: #0b0b0c; --sx-accent: #ff6a2b; /* … */ }
    [data-theme="dir-papel"]    { /* base aula … */    --sx-bg: #f7f6f2; --sx-font-display: "Literata", Georgia, serif; /* … */ }
    [data-theme="dir-manchete"] { /* base pitch … */   --sx-font-display: "Big Shoulders Display", system-ui, sans-serif; /* … */ }
  </style>
</head>
<body>
  <main class="sx-deck" data-transition="fade">
    <section class="sx-slide">…capa com o conteúdo real…</section>
    <section class="sx-slide">…slide de dado…</section>
    <section class="sx-slide">…slide denso…</section>
  </main>
  <script src="../../slidex/slidex.js"></script>
</body>
</html>
```

Se uma direção mudar a **estrutura** do slide (não só tokens: por exemplo, palavra gigante `sx-hero-type` em vez de título alinhado à esquerda), faça um arquivo por direção (`direcoes/manchete.html`), com o mesmo tema próprio.

Renderize cada direção e monte a folha comparativa, uma linha por direção:

```bash
D=<deck>/.slidex/direcoes
for t in dir-noturno dir-papel dir-manchete; do
  node SLIDEX/scripts/snapshot.mjs "$D" --theme "$t" --out "$D/shots/$t" --no-sheet
done
```

```html
<!-- $D/comparar.html: linha = direção, colunas = os 3 slides -->
<style>body{margin:24px;background:#111;color:#eee;font:600 16px system-ui}
.l{display:grid;grid-template-columns:140px repeat(3,1fr);gap:16px;align-items:center;margin-bottom:16px}
img{width:100%;border-radius:6px}</style>
<div class="l"><span>Noturno<br><small>palco escuro, cinematográfico</small></span>
  <img src="shots/dir-noturno/slide-01.png"><img src="shots/dir-noturno/slide-02.png"><img src="shots/dir-noturno/slide-03.png"></div>
<!-- …uma linha por direção… -->
```

```bash
npx playwright screenshot --viewport-size "1600,900" --full-page "file://$D/comparar.html" "$D/comparar.png"
```

#### Verificar antes de mostrar

- Rode o snapshot de cada direção **sem** `--no-sheet` ao menos uma vez e leia os avisos: nenhuma direção pode ter erro de contraste, texto cortado ou fonte que não carregou.
- Olhe cada slide de cada direção em **tamanho real** (o PNG), não só a folha: espaço, tracking e peso não se julgam em miniatura. A folha serve para comparar as direções lado a lado.
- Abra `direcoes/index.html` no navegador, aperte **T** para passar pelas direções e **← →** para rever as entradas: movimento só se julga ao vivo.

#### Apresentar e parar

Mostre `comparar.png`, depois esta tabela, e **pare: a escolha é do usuário.**

| # | Direção | Eixo | Quando é a certa | Custo |
|---|---|---|---|---|
| 1 | Noturno | Palco escuro, Funnel, registro cinematográfico | Lançamento em auditório escuro, telão grande | Sala clara com projetor fraco lava o preto |
| 2 | Papel | Fundo claro, Literata, registro contido | Aula longa, leitura, sala iluminada | Menos impacto nas viradas |
| 3 | Manchete | Condensada pesada, palavra gigante, cortes secos | Pitch curto, números fortes | Cansa em decks longos; pede pouco texto |

Venda cada uma honestamente: uma linha sobre quando vence, uma sobre o que custa. Não indique favorita na tabela. Se o usuário perguntar qual você escolheria, responda com um motivo do contexto (sala, público, duração, quantas vezes o deck será reapresentado), não só estética.

Feche com o caminho de `direcoes/index.html` e as teclas: **T** troca de direção, **← →** revê as entradas.

### Fase 6. Escolher, refinar, gravar

O usuário pode responder de três jeitos:

| Resposta | O que fazer |
|---|---|
| "Fica com a 2" | Promova a direção: copie o bloco de tokens dela para o `<style>` do deck, com o seletor do tema-base do deck (`[data-theme="aula"] { … }`, como em `themes.md`), adicione o `<link>` das fontes no `<head>`, escreva o `DIRECAO.md` e rode o snapshot do deck |
| "Gostei da 1, mas…" / "mistura a 1 com o título da 3" | Nova rodada em torno da escolhida: mantenha o arquivo de variantes e gere 2–3 direções que divergem *a partir dela* (eixos menores: peso, acento, registro). Uma mistura pedida explicitamente é uma direção válida |
| "Nenhuma" | Pergunte o que faltou em cada uma, em uma linha por direção. A rejeição é sinal: vira "Não faça" no `DIRECAO.md` quando o motivo ficar claro |

Ao promover, apague `<deck>/.slidex/direcoes/` (e `refs/` só se o usuário quiser), a menos que ele peça para manter. Nada no deck pode apontar para essas pastas.

**Critério de conclusão:** o deck renderiza com a direção escolhida, o snapshot passa, o `DIRECAO.md` existe e nada referencia as pastas temporárias.

---

## Modo B: de correções da sessão a regras

Rode no fim de uma sessão de trabalho num deck, no mesmo contexto, antes de limpar.

### Fase 1. Coletar correções

Leia a conversa desde o primeiro turno. Se o usuário citar sessões anteriores e você puder ler as transcrições (o Claude Code guarda em `~/.claude/projects/<projeto>/` como JSONL), leia também.

Correções explícitas são a minoria. Procure os cinco sinais:

| Sinal | Exemplo num deck | O que revela |
|---|---|---|
| Correção explícita | "Não, sem rótulo em cima do título" | A regra, muitas vezes com o porquê |
| Edição silenciosa | O usuário trocou `data-transition="cube"` por `fade` no `index.html`, ou `--sx-accent` de azul para verde | Seu padrão estava errado e o valor dele é a regra. Encontre comparando o arquivo com o que você escreveu por último, ou pelos avisos de que o arquivo mudou fora das suas edições |
| Ajuste repetido | "Menor." → "Ainda grande." → "Ok" | Seu padrão errou pela distância total. Registre onde ele parou, não os passos |
| Reversão ou rejeição | "Desfaz isso", escolher a direção 2 em vez da 1, apagar a cena 3D que você pôs | O que não fazer. O porquê costuma faltar: vai para as perguntas |
| Escolha não óbvia confirmada | "Isso, deixa o número sem legenda" | Uma escolha que um agente novo talvez não repetisse. Registre só se ele plausivelmente faria diferente |

Para cada uma: as palavras exatas do usuário (ou o trecho do diff), o que você tinha feito, o que ele queria e o motivo, se ele deu.

Não é gosto: bugs (seta desalinhada, slide cortado), conteúdo de um slide só ("o título do slide 4 deve dizer Mercado"), e correções do seu entendimento da tarefa.

**Critério de conclusão:** todos os turnos lidos; cada correção listada com a citação ou o diff.

### Fase 2. Filtrar

```
Um agente novo, fazendo OUTRO slide (ou outro deck deste usuário), cometeria o mesmo erro?
├── Não (algo só deste slide: esta foto, este número) → Ignorada
└── Sim
    ├── Já existe regra que cobre? Leia DIRECAO.md e, se houver, o arquivo global do usuário.
    │   ├── Sim, e diz o mesmo → A regra falhou. Reescreva-a mais rígida (um número, um token,
    │   │   "nunca") em vez de duplicar.
    │   ├── Sim, e contradiz → Conflito. Mostre as duas; o usuário escolhe.
    │   └── Não → continue
    ├── Dá para achar a violação no HTML? → Candidata a checagem (+ uma linha de regra com o porquê).
    └── O usuário disse que vale para todos os decks dele? → Pergunte onde ficam as regras globais.
        Senão, é regra deste deck (DIRECAO.md).
```

Uma regra que contradiz `craft.md` ou `taste.md` não é conflito com o usuário: é uma decisão dele para o deck dele. Registre-a com o motivo; não a esconda e não edite os arquivos do Slidex.

**Critério de conclusão:** cada correção terminou como Ignorada, Reescrever, Conflito, Checagem ou regra a generalizar.

### Fase 3. Generalizar e achar o porquê

Escolha o nível mais estreito que teria evitado o erro no **próximo slide diferente**:

| Nível | Exemplo | Veredito |
|---|---|---|
| Instância | "O slide 7 não tem rótulo acima do título" | Estreito demais: protege um slide |
| Classe | "Títulos de slide (`sx-title`, `sx-display`) ficam sozinhos; orientação de capítulo só na marca de canto `sx-chapter`" | Escreva este |
| Universal | "Nunca use texto em caixa alta" | Largo demais: quebra rótulos de gráfico e `sx-hud` |

A mesma correção em dois ou mais slides diferentes é evidência do nível de classe. Se dois níveis parecem certos, pergunte.

Escreva a regra com rigor: valores e nomes do Slidex (classe, token, atributo), "sempre" ou "nunca", sem "prefira" ou "tente". Use tom mais brando só se o usuário falou como preferência.

O porquê: o do usuário, nas palavras dele, quando ele deu. Senão, seu melhor candidato, marcado *inferido*, nas perguntas.

**Autoteste antes de propor:** leia só a regra e o porquê e imagine a tarefa original. Um agente que não sabe mais nada produziria o que o usuário queria? Se ainda pudesse produzir a versão errada, a regra está vaga: acrescente o valor, o token ou a exceção.

**Critério de conclusão:** cada regra mantida tem nível e porquê marcado como *do usuário* ou *inferido*.

### Fase 4. Decidir onde vai

| Escopo | Onde |
|---|---|
| Este deck | `DIRECAO.md` na pasta do deck, na seção correspondente |
| Todos os decks do usuário | Onde ele guarda regras globais (pergunte; ex.: `~/.claude/CLAUDE.md` ou um `DIRECAO.md` pessoal que ele copia para cada deck) |
| O Slidex inteiro | Nunca a partir do gosto de um usuário. Se parecer um defeito do sistema, mencione ao usuário como sugestão |

Crie o `DIRECAO.md` ou a seção se faltar. A `slidex-refine` já lê o `DIRECAO.md` na preparação; se o usuário for continuar o deck em outra ferramenta ou com outro agente, diga a ele que o arquivo existe.

### Fase 5. Relatar e parar

Use o formato abaixo e pare.

### Fase 6. Escrever com aprovação

Escreva só o que foi aprovado e mostre o diff do `DIRECAO.md`. Para cada checagem aprovada, rode-a no deck: se ela acusar slides existentes, informe quantos e pergunte se corrige agora (isso já é trabalho de outro verbo, como `polish`). Nunca corrija slides sem perguntar.

### Formato do relatório (modo B)

**Regras a adicionar**

| # | Você disse | Regra | Por quê | Onde |
|---|---|---|---|---|
| 1 | "sem rótulo em cima do título" | Títulos ficam sozinhos; capítulo só em `sx-chapter` | Rótulo acima de todo título vira ruído e rouba a primeira leitura | `DIRECAO.md` › Tipo |
| 2 | Trocou `data-transition="cube"` por `fade` nos slides 3, 8, 12 | Aberturas de seção usam `fade` + `reveal`, nunca `cube` | *inferido:* o cubo pareceu efeito de software antigo | `DIRECAO.md` › Movimento |

**Precisa da sua resposta.** Cada porquê *inferido*, cada nível ambíguo, cada dúvida de escopo (este deck ou todos). Uma linha cada, com sua recomendação.

**Conflitos.** A regra existente, a correção nova, e qual você manteria.

**Vira checagem.** Cada candidata, com o comando exato e o que ela acusa hoje no deck.

**Ignoradas.** Uma linha por correção ignorada e o motivo, para o usuário poder discordar.

Feche com: "Diga `grava tudo` ou `grava 1, 3`, e responda as perguntas acima."

Se a sessão não teve nenhuma correção de gosto, diga isso em uma linha. É um bom resultado, não uma falha.

---

## Modelo de `DIRECAO.md`

Fica na raiz da pasta do deck, ao lado do `index.html`. Escreva para um agente que nunca viu a conversa.

```md
# Direção visual — <nome do deck>

## Mundo
Um parágrafo: que lugar é este, que sensação a plateia deve ter, onde será apresentado
(sala, luz, tela). Ex.: "Palco escuro de lançamento; a plateia deve sentir precisão e calma.
Auditório escuro, telão 16:9."

## Paleta
| Token | Valor | Papel |
|---|---|---|
| `--sx-bg` | `#0b0b0c` | Fundo de todos os slides |
| `--sx-accent` | `#ff6a2b` | Só o que importa: número-chave, barra vencedora, passo atual |
| `--sx-accent-2` | `#8a8a8f` | Apenas séries secundárias em gráficos |
Tema-base: `keynote`. Os tokens estão no `<style>` do `index.html`.

## Tipo
- Display: Funnel Display 700, tracking −0,045em, entrelinha 0,95.
- Corpo: Funnel Sans 400/500.
- Mono: IBM Plex Mono, só em dados e código.
- Títulos sempre como afirmação, sozinhos (sem rótulo acima). Capítulo em `sx-chapter`.

## Espaço e forma
- Alinhado à esquerda; `sx-center` só em número de impacto e encerramento.
- `--sx-radius: 12px`; superfícies sem borda, separadas por `--sx-shadow`.

## Imagem
- Produto sempre recortado (PNG transparente) sobre o fundo; nada de foto de banco.

## Registro de movimento
- Registro: cinematográfico.
- Entradas: `blur` no protagonista da capa; `rise`/`fade` no resto (800 ms).
- Transição padrão: `fade` 900 ms. Viradas: `zoom`. Um efeito de `cinematic.md` por seção.
- Nunca: `cube`, quique, `sx-bg-aurora` fora da capa.

## Referências
| Referência | Tirar dela | Não tirar |
|---|---|---|
| refs/site-1.png (<url>) | Um acento só, números enormes | O layout de cards da página |
| refs/reel-folha.png | Entrada por foco (desfoque → nítido), ~900 ms | O quique no fim |

## Faça / Não faça
- **Títulos ficam sozinhos; capítulo só em `sx-chapter`.**
  Por quê: rótulo acima de todo título vira ruído e rouba a primeira leitura.
  <!-- 2026-11-17: "sem rótulo em cima do título" -->
- **Nunca `data-transition="cube"`.**
  Por quê (*confirmado*): o cubo parece efeito de software antigo.
  <!-- 2026-11-17: trocou cube por fade nos slides 3, 8 e 12 -->

## Checagens
Rode antes de entregar (da pasta do deck):
- `grep -n 'data-transition="cube"' index.html` → deve sair vazio.
- `grep -c 'sx-gradient-text' index.html` → no máximo 1.
```

O comentário com data e as palavras do usuário mostra qual regra é mais nova e o que o usuário realmente disse quando uma correção futura entrar em conflito.

## Checagens

Uma checagem é qualquer coisa que roda sozinha e acusa a violação. Com o que o Slidex já tem:

| Tipo de regra | Checagem |
|---|---|
| Valor ou atributo proibido (`cube`, `pop`, `sx-bg-glow`, uma fonte) | `grep -n '<padrão>' index.html` deve sair vazio |
| Limite de quantidade ("no máximo 1 número em gradiente", "1 cena 3D por seção") | `grep -c '<padrão>' index.html` com o limite escrito ao lado |
| Token fixo ("o acento é `#ff6a2b`") | `grep -n -- '--sx-accent:' index.html` mostra o valor; cores fixas fora de tokens: `grep -nE '#[0-9a-fA-F]{6}' index.html` fora do bloco `<style>` |
| Legibilidade, contraste, densidade | Já medidos pelo `snapshot.mjs`: aponte o aviso correspondente em vez de escrever uma frase |
| Gosto que não se mede (clima, "calma") | Fica só como frase, com o porquê; é a exceção, não a regra |

## Variações de uso

| Pedido | Comportamento |
|---|---|
| "Aprende meu gosto com estas referências" | Modo A completo: coletar → ler → fio comum → traduzir → 3 direções → parar |
| "… me mostra 5 opções" | Modo A com 5 direções (máximo) |
| "Gostei da Noturno, mas mais clara" | Nova rodada do modo A em torno da direção nomeada |
| "Fica com a Noturno" | Fase 6 do modo A: promover, gravar `DIRECAO.md`, limpar |
| "Aprende com o que eu corrigi hoje" / fim de sessão | Modo B completo, para no relatório |
| "Grava tudo" / "grava 1, 3" | Fase 6 do modo B |
| "Arruma o DIRECAO.md" | Leia o arquivo e proponha: juntar duplicatas, resolver contradições, endurecer regras vagas. Mesma regra: propõe e para |

## Ideias para o engine

- **Folha comparativa no QA.** `snapshot.mjs --themes dir-a,dir-b,dir-c` renderizando cada tema e montando uma folha com uma linha por tema, substituindo o laço + `comparar.html` da Fase 5.
- **Checagens do `DIRECAO.md` no QA.** O `snapshot.mjs` poderia ler uma seção "Checagens" em formato simples (padrão proibido, limite) e reportá-las como avisos junto dos demais.
- **`DIRECAO.md` lido também na criação.** Hoje a preparação da `slidex-refine` lê o arquivo; a `slidex-create` (passo "Editar um deck Slidex existente") deveria lê-lo também.
- **Gerador de tema a partir de tokens.** Um `new-deck.mjs --from-direction DIRECAO.md` que copie o bloco do tema-base e aplique a tabela de paleta e tipo, evitando a cópia manual de tokens.
