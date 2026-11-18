> Adaptado para slides a partir de **Impeccable** (`reference/overdrive.md`), © Paul Bakaus, Apache-2.0 — https://github.com/pbakaus/impeccable. Modificado: traduzido para o português e reescrito para apresentações Slidex.

# Overdrive — levar um momento além do convencional

Empurre um momento do deck além do que o público espera de uma apresentação. Não é só efeito visual: é usar o navegador inteiro para que uma parte pareça extraordinária: um objeto 3D que se desmonta no clique, um gráfico que se transforma no próximo em vez de ser trocado, uma derivação que se constrói sem esforço, um mergulho cinematográfico dentro de um detalhe.

**O contexto decide o que é "extraordinário".** Partículas num lançamento de produto impressionam; as mesmas partículas na aula de contabilidade constrangem. Mas, nessa aula, um balanço cujas contas se reorganizam a cada clique até fechar no zero **é** extraordinário. Entenda a personalidade e o objetivo do deck antes de escolher.

Este é o playbook com mais chance de errar. Leia `slidex-design/references/cinematic.md` e a seção "Ambição na medida" de `craft.md` antes.

Para transformar o deck **inteiro** (não um momento), use o fluxo completo em `slidex-create/references/fluxo-overdrive.md` e as receitas de `slidex-design/references/receitas.md`.

## Quando usar

- O usuário pediu um momento "uau", "estilo Apple", "nível keynote", "algo que ninguém viu".
- Há uma virada clara (revelação do produto, o "aha" da aula, o número de tração) que um slide convencional desperdiça.
- **Não** use para consertar um deck com hierarquia, texto ou ritmo fracos: resolva isso antes com `typeset.md`, `layout.md`, `distill.md`.

## Propor antes de construir

Não vá direto para a implementação:

1. **Pense em 2–3 direções** com técnicas, níveis de ambição e estéticas diferentes. Para cada uma, descreva como o resultado vai parecer e se sentir no slide.
2. **Escreva cada direção com seus custos** dentro da própria opção: depende de internet (Three.js/KaTeX via CDN)? pesa no notebook do apresentador? precisa de arquivo que o usuário tem de gerar (vídeo, PNG recortado)? como fica no PDF?
3. **Peça a escolha do usuário** e espere. Só construa a direção confirmada.

Pular isso arrisca construir algo constrangedor que vai para o lixo.

## Avaliar o que é "extraordinário" aqui

Pergunte: **o que faria o público DESTE deck dizer "nossa"?**

| Deck | Onde mora o "uau" | Ferramentas Slidex |
|---|---|---|
| Lançamento / keynote | Sensorial: o produto aparece, gira, se desmonta; a câmera mergulha numa lente | `data-scene` (Three.js) + `onStep`; `data-portal` + `data-transition="portal"`; `sx-parallax`; `video[data-scrub="pointer"]`; `sx-hero-type` + `sx-subject` |
| Pitch | A prova acontecendo: o número que gira, o antes/depois, o mercado que se revela em camadas | `roll`/`count` em `sx-bg-inverse`; `sx-before-after`; `data-state` acumulando camadas; morph do gráfico para o detalhe |
| Aula | A explicação que se constrói sem esforço: derivação passo a passo, mecanismo com estados, modelo 3D que se decompõe | `sx-math` + `data-step` destacando o termo que muda; diagrama SVG com `data-state`; cena 3D procedural (molécula, órbita, sólido) com `onStep` |
| Slides de dados | Fluidez: o gráfico se transforma no próximo estado em vez de ser trocado | `data-morph` entre slides com o mesmo gráfico; `data-track` mudando uma variável CSS por passo; `data-state` + `.sx-reacts` |

**O fio comum:** algo na execução vai além do que o público espera de slides. A técnica serve à experiência, não o contrário.

## O kit, por objetivo (traduzido para o Slidex)

### Transições cinematográficas
- **Elemento compartilhado entre estados:** `data-morph` (estilo Magic Move) entre slides consecutivos.
- **Mergulho:** `data-portal` num elemento + `data-transition="portal"` no slide seguinte (1× por deck).
- **Abertura de seção:** `cube` ou `zoom` (1–2× por deck).

### Animação ligada ao avanço (o "scroll" do slide é o clique)
- `data-step` + `data-state` + `.sx-reacts` para vistas explodidas, destaques e "câmera" (`transform: scale()` num contêiner).
- `data-track` + `data-values` para um valor por passo: variável CSS, `currentTime` de vídeo, classe, atributo.
- `data-scrub="pointer"` para vídeo que segue o mouse.

### Renderizar além do CSS
- **WebGL:** `data-scene` + `Slidex.scene()` (Three.js carregado sob demanda). Geometrias simples, `MeshStandardMaterial`, aproximação suave (`e += (alvo - e) * 0.06`) em vez de animações de duração fixa.
- **Filtros SVG** (turbulência, deslocamento) dentro de um `sx-diagram` ou no `<style>` do deck, para distorções orgânicas animáveis.

### Propriedades complexas
- **`@property`** no `<style>` do deck: registre uma variável tipada para animar gradientes, cores e ângulos que o CSS não interpola sozinho (ex.: uma variável `--angulo` trocada por `data-track`).
- **Web Animations API:** é a base do engine; entradas personalizadas ficam no `<script>` do deck só se nenhum `data-anim` resolver.

### Som e dispositivo
- Som **só** com combinação explícita do apresentador; nunca automático. Sensores do dispositivo não fazem sentido num palco.

**Nota:** overdrive melhora como um momento **se sente**, não o que o deck diz. Acrescentar conteúdo, dados ou afirmações novas é decisão de conteúdo, não de efeito.

## Implementar com disciplina

### Degradação elegante é inegociável
- Sem WebGL, sem internet, com `prefers-reduced-motion` ou no PDF, o slide continua bom: o **estado final** é legível e bonito (cenas 3D recebem o último passo com `instant = true`).
- Sem a técnica, o slide ainda conta a ideia.

### Desempenho
- Mire 60 fps; abaixo de 50, simplifique.
- Uma cena 3D por slide; nada de 2–3 slides pesados seguidos.
- O engine pausa parallax, 3D e vídeo fora do slide visível; não crie loops próprios que ignorem isso.
- Teste no **computador de quem vai apresentar** e, se possível, no projetor/telão real, não só na sua máquina.

### O acabamento é a diferença
O espaço entre "legal" e "extraordinário" está nos últimos 20%: a curva de desaceleração, o deslocamento de tempo num escalonamento, o movimento secundário que faz a transição parecer física. Não entregue a primeira versão que funciona; entregue a que parece inevitável. Verifique no navegador, não no código: um efeito que roda pode travar, desacelerar errado ou parar no quadro errado. Capture quadros com Playwright durante a animação e ajuste em lote entre as olhadas.

### Nunca
- Efeito que trava num notebook comum.
- API de ponta sem fallback funcional (o estado final do PDF é o fallback mínimo).
- Som sem consentimento.
- Ambição técnica para esconder fundamentos fracos.
- Vários momentos extraordinários competindo no mesmo slide ou na mesma seção. Foco cria impacto; excesso cria ruído. Um "uau" por seção.
- Easing com bounce ou elástico.

## Verificar

- [ ] **Teste do "uau":** mostre a alguém que não viu. Reage?
- [ ] **Teste da remoção:** tire o efeito. O slide fica menor, ou ninguém sente falta?
- [ ] **Teste do equipamento:** roda liso no computador do apresentador, em tela cheia, no telão; o PDF mostra o estado final legível.
- [ ] **Teste do contexto:** faz sentido para ESTE público e ESTE assunto?
- [ ] **Teste da interrupção:** apertar → várias vezes rápido e ← no meio do efeito não quebra nada.
- [ ] Offline: sem internet, o slide degrada com dignidade (ou o usuário foi avisado).
- [ ] `node SLIDEX/scripts/snapshot.mjs <deck>` sem erros; avisos e sinais `[IA]` corrigidos ou declarados com `data-lint-ignore` + comentário; quadros intermediários capturados e revisados.

Extraordinário não é usar a API mais nova. É fazer o slide fazer algo que o público não achava que uma apresentação fazia. Depois, passe para `polish.md`.

## Ideias para o engine

- Transição de dados entre estados de gráfico: `sx-bar`/`sx-col` com `--v` animável por passo (`data-track="--v"` com transição de largura/altura), para o gráfico se transformar em vez de ser trocado.
- Gancho `Slidex.canvas(nome, fn)` análogo a `Slidex.scene()` para Canvas 2D ou shader leve, com `onFrame`/`onStep`/pausa fora do slide.
- Cache local de Three.js e KaTeX no `new-deck.mjs`/`bundle.mjs` para apresentar offline sem preparo.
- Medidor de fps no QA interativo para slides com `data-scene`, `sx-parallax` ou vídeo.
