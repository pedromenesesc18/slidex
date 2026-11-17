> Adaptado para slides a partir de **Impeccable** (`reference/quieter.md`), © Paul Bakaus, Apache-2.0 — https://github.com/pbakaus/impeccable. Modificado: traduzido para o português e reescrito para apresentações Slidex.

# Quieter — baixar o volume de um deck sem perder personalidade

Design quieto é mais difícil que design ousado: sutileza exige precisão. Reduza a intensidade de um deck alto, agressivo ou cansativo **sem** perder personalidade nem virar genérico.

## Quando usar

- O público se cansa: tudo pisca, tudo entra voando, todo slide tem um efeito.
- Cores saturadas competindo, fundos animados, glow, grão e grade ao mesmo tempo.
- Todo título é enorme e pesado; não há hierarquia porque tudo grita.
- A aula vai ficar minutos em cada slide e o fundo não para de se mexer.

## Modo do deck

| Deck | "Mais quieto" significa |
|---|---|
| `pitch`, `keynote` (Persuadir / Experiência) | Paleta mais contida, mais espaço vazio, mais ar tipográfico. O drama diminui, não some; o ponto de vista fica |
| `aula` (Ler) | Menos ruído visual: menos acentos de fundo, cards mais planos, menos cor, menos movimento. O slide desaparece dentro da explicação |

## Avaliar

### 1. Fontes de intensidade (aponte slide e elemento)

- **Saturação:** acentos e fundos saturados demais (`--sx-accent`, `--sx-accent-bg`, `--sx-gradient`).
- **Contraste extremo:** muitas justaposições de alto contraste (inverso ↔ acento ↔ claro em sequência).
- **Peso visual:** muitos elementos pesados disputando (títulos 800, números, ícones grossos).
- **Excesso de animação:** `words`/`blur`/`pop` em todo slide, `cube` repetido, fundos em loop (`sx-bg-aurora`, parallax ocioso, `sx-marquee`, `sx-flow`).
- **Complexidade:** padrões, texturas, decorações (`sx-grain`, `sx-bg-grid`, `sx-bg-glow`, pílulas, ícones em todo card).
- **Escala:** tudo grande e alto, sem degraus.

### 2. Contexto

- Qual o propósito (venda, lançamento, aula)? Quem é o público (alguns contextos pedem energia)?
- O que **está funcionando**? Não jogue fora boas ideias.
- Qual a mensagem central? Preserve o que importa.

Se algo disso não estiver claro no deck e nos materiais, **não adivinhe**: pergunte e espere.

"Mais quieto" é refinado e descansado, não genérico. O quieto genérico é texto cinza em fundo branco, uma sans num peso só e uma grade de cards iguais. Contenção ainda precisa de ponto de vista.

## Planejar

- **Cor:** dessaturar ou migrar para tons contidos?
- **Hierarquia:** quais pouquíssimos elementos continuam fortes; quais recuam?
- **Simplificação:** o que pode sair por inteiro?
- **Sofisticação:** como sinalizar qualidade pela contenção?

## Aplicar

### Cor

- **Reduza a saturação** para 70–85% da original (em OKLCH, baixe o croma mantendo a luminosidade).
- **Menos cores**, usadas com mais intenção. Neutros dominam; cor como acento (**regra dos 10%**).
- **Contraste alto só onde mais importa.**
- **Cinzas tingidos** (quentes ou frios, do matiz do tema) em vez de cinza puro: profundidade sem volume.
- **Nunca cinza sobre cor:** em fundo colorido, use um tom mais escuro (ou mais claro) da própria cor; transparência amarra o contraste ao que está atrás.
- Troque slides `sx-bg-accent` em sequência por `sx-bg-inverse` ou fundo normal; reserve o acento para aberturas de seção.

### Peso visual

- **Pesos:** 900 → 600, 800 → 650, 700 → 500 (`--sx-display-weight`, `--sx-title-weight` no `<style>` do deck). Diminua tamanhos onde couber (`sx-display` → `sx-title` em slides de conteúdo).
- **Hierarquia por sutileza:** peso, tamanho e espaço em vez de cor e negrito.
- **Espaço em branco:** mais respiro, menos densidade; mova texto para `sx-notes`.
- **Bordas e linhas:** mais finas, menos opacas, ou nenhuma.

### Simplificação

- **Remova decoração sem função:** gradientes, sombras, padrões e texturas. `sx-bg-glow`, `sx-bg-aurora`, `sx-bg-grid`, `sx-grain` e `sx-marquee` só ficam com motivo declarado (e aurora no máximo 1× no deck).
- **Formas mais simples:** raios menos extremos (`--sx-radius`), sem formas customizadas gratuitas.
- **Menos camadas:** achate a hierarquia; nada de card em card nem borda + sombra + fundo no mesmo elemento.
- **Efeitos:** reduza ou remova blur, glow, sombras múltiplas. Pino pulsante só para dado realmente ao vivo (`sx-pin.is-live`).

### Movimento

- **Distâncias menores:** 10–20 px em vez de 40+. No Slidex, prefira `fade` a `rise` (48 px), `left`/`right` (72 px) e `drop` nos elementos de apoio; `rise` só no protagonista.
- **Remova animações decorativas;** mantenha as que explicam ordem, causa ou foco. Elementos de apoio podem ficar estáticos.
- **Transições:** `fade` como padrão do deck; `cube`, `portal` e `zoom` só nas viradas. Corte `words` e `blur` fora da capa e do encerramento.
- **Easing:** desaceleração exponencial (ease-out-quart/expo, a curva padrão do engine). **Nunca** bounce nem elástico.
- **Fundos em loop:** `sx-bg-aurora`, parallax ocioso e `sx-flow` saem de slides que a turma lê por minutos.
- **Remova animação por inteiro** se ela não serve a um propósito claro.

### Composição

- **Saltos de escala menores** criam calma (mas não iguale tudo).
- **Alinhe à grade:** traga elementos soltos de volta ao alinhamento.
- **Espaçamento regular:** troque variações extremas por um ritmo consistente (apertado dentro do grupo, generoso entre grupos).

### Evite

- Deixar tudo do mesmo tamanho e peso (hierarquia ainda importa).
- Tirar toda a cor (quieto ≠ escala de cinza).
- Eliminar a personalidade (mantenha o caráter pelo refinamento).
- Sacrificar a leitura pela estética (corpo continua ≥ 30 px, contraste ≥ 4,5:1).
- Deixar tudo pequeno e leve (o slide precisa de âncoras).

## Verificar

- [ ] **Ainda funciona:** a mensagem de cada slide continua clara em 3 segundos.
- [ ] **Ainda é distinto:** cobrindo o nome, o deck tem caráter, ou virou template?
- [ ] **Leitura melhor:** dá para ficar minutos num slide sem cansar.
- [ ] **Contido, não ausente:** o ponto de vista sobreviveu aos cortes.
- [ ] No contact sheet, os poucos elementos fortes ainda são os certos.
- [ ] `node SLIDEX/scripts/snapshot.mjs <deck>` sem erros; avisos e sinais `[IA]` corrigidos ou declarados com `data-lint-ignore` + comentário; nenhum `marquee`, `pulsing-dot`, `radial-halo`, `codex-grid-background` ou `dark-glow` sem motivo declarado. Confira uma animação restante no QA interativo (Playwright) se o timing mudou.

Quando estiver certo, passe para `polish.md`.

## Ideias para o engine

- Distância configurável nas entradas (`data-distance="16"`) ou variantes curtas (`rise` com 16 px), para movimento sutil sem cair sempre em `fade`.
- Um modo "calmo" no `<main class="sx-deck">` que reduz distâncias, troca `words`/`blur` por `fade` e desliga fundos em loop.
