# Cena pronta · obturação

**O que monta:** um molar inferior (36 ou 46) com o acesso em corte e o canal escolhido **PREPARADO** (o volume da lima 25/.08 no CT, como na cena `instrumentacao`), e nele a sequência da família obturação do acervo: agulha de irrigação com o líquido subindo, cone de papel absorvendo, cone de guta-percha até o CT, espaçador e a obturação subindo do ápice para a entrada (a forma da obturação e do líquido vem do canal PREPARADO do próprio dente: `campoCanal = dente.canalPreparado.espaco`).
**Nível:** piloto (QA automático verde no 36 e no 46; falta o autor). **Arquivo:** `obturacao.js` (usa `../cenas.js`); portada de `assets/cena-obturacao.js` do deck de teste da família.

| Passo | Em cena | Coreografia |
|---|---|---|
| 0 `canal` | só o dente em corte | — |
| 1 `irrigacao` | agulha 30 G (2,5 mm aquém do CT) + líquido cheio | a agulha desce; o líquido sobe (≈ 4,1 s) |
| 2 `papel` | cone de papel 25/.08 no CT, úmido; líquido vazio | o cone desce e molha; o líquido baixa (≈ 4,4 s) |
| 3 `guta` | cone de guta **25/.08 = a lima** no CT | ≈ 2,4 s |
| 4 `espacador` | espaçador 25 (.02), 1 mm aquém do CT | ≈ 2,0 s |
| 5 `obturacao` | obturação cheia (cimento + guta) | do CT à entrada (≈ 4,4 s) |

Em cada passo só o instrumento do passo fica no canal (o cone 25/.08 enche o canal preparado: nada cabe ao lado dele). Opções: `dente`, `qualidade`, `canal`, `recuo` (1 mm), `preparo` (cfg do preparo), `tamanhos` (padrão: guta e papel = `{ tamanho, conicidade, diametroMax }` da lima do preparo; espaçador `{ tamanho: 25 }`; um número = só o tamanho). `cena.preparo`, `cena.tamanhos`.

**Tamanhos** (decisão do autor de 2026-11-28: "a lima e o cone devem ser iguais, então pegue uma lima 25.08 e um cone 25.08"): guta 25/.08 com a forma da lima (mesmo Ø máximo, 1,2 mm; ficha do `cone-guta`); papel 25/.08 com a mesma forma (há cones de papel de conicidade .08 e os "dedicados" aos sistemas 25/.08 — ficha do `cone-papel`); espaçador 25 (ISO 3630-3, .02) a 1 mm do CT, o mesmo de antes (no canal preparado cabe com folga; com o cone 25/.08 não há espaço para ele ao lado — é um passo da cena, não um protocolo); agulha 30 G (canhão amarelo, decisão do autor) a 2,5 mm do CT. Âncoras: `canal`, `ct`, `agulha`, `janela`, `liquido`, `papel`, `guta`, `espacador`, `obturacao`, `apice`. Aceita o dente de outra cena (o 46 da lima vira o 46 da obturação).

**Objetos:** dente, `agulha-irrigacao`, `cone-papel`, `cone-guta`, `espacador`, `obturacao` (piloto); versões em `conferencia.md`.

## Conferência

`node acervo/cenas/obturacao/conferir.mjs` → `conferencia.md` (todas passaram; canal MV; `--canal` para outro), no 36 e no 46:
- só o instrumento do passo em cena;
- agulha: nada em esmalte/dentina e sem prender (≥ 0,061 mm), ponta a 2,500 mm do CT; líquido dentro do canal, cheio;
- o canal do passo preparado (os outros naturais) em todos os passos; o espaço do canal conferido é o do canal PREPARADO;
- papel e guta: nada em esmalte/dentina, ponta (1 mm) no canal, ponta no CT (0,000 mm), **mesma forma da lima 25/.08** (diferença de diâmetro ≤ 0,05 mm, a tolerância da norma); papel úmido e líquido absorvido;
- espaçador: ponta a 1,000 mm do CT; obturação dentro do canal (polpa ∪ cavidade), cheia;
- animado: 0 vértices em esmalte/dentina durante cada entrada e o fim = estado instantâneo (0,000 mm).

Prévias: `previas/<dente>-<n>-<passo>.jpg`.

## O que o autor deve conferir

1. Tamanhos e distâncias: guta 25/.08 = a lima (decisão do autor), papel 25/.08, espaçador 25 a 1 mm do CT, agulha 30 G a 2,5 mm do CT (decisão do autor), CT = canal − 1 mm (escolha de desenho) — não protocolo. Com o cone 25/.08 casado, o passo do espaçador fica como passo da cena (o autor decide se a aula usa condensação lateral).
2. A ordem dos passos e o que fica em cena em cada um (ex.: o cone de guta sai no passo do espaçador).

## Decisões do autor

- **2026-11-28 — lima e cone iguais, 25/.08**: "A lima e o cone devem ser iguais, então pegue uma lima 25.08 e um cone 25.08." → a cena passou a usar o canal preparado pela lima 25/.08, o cone de guta 25/.08 igual à lima e o papel 25/.08 (antes: canal natural, papel 20 e guta 20/.02).
- Agulha 30 G com canhão amarelo a 2,5 mm do CT: decisão anterior do autor (mantida).
