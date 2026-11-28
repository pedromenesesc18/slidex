# Cena pronta · obturação

**O que monta:** um molar inferior (36 ou 46) com o acesso em corte e, no canal escolhido, a sequência da família obturação do acervo: agulha de irrigação com o líquido subindo, cone de papel absorvendo, cone de guta-percha até o CT, espaçador e a obturação subindo do ápice para a entrada (a forma da obturação vem do canal do próprio dente).
**Nível:** piloto (QA automático verde no 36 e no 46; falta o autor). **Arquivo:** `obturacao.js` (usa `../cenas.js`); portada de `assets/cena-obturacao.js` do deck de teste da família.

| Passo | Em cena | Coreografia |
|---|---|---|
| 0 `canal` | só o dente em corte | — |
| 1 `irrigacao` | agulha 30 G (2,5 mm aquém do CT) + líquido cheio | a agulha desce; o líquido sobe (≈ 4,1 s) |
| 2 `papel` | cone de papel 20 no CT, úmido; líquido vazio | o cone desce e molha; o líquido baixa (≈ 4,4 s) |
| 3 `guta` | cone de guta 20/.02 no CT | ≈ 2,4 s |
| 4 `espacador` | espaçador 25, 1 mm aquém do CT | ≈ 2,0 s |
| 5 `obturacao` | obturação cheia (cimento + guta) | do CT à entrada (≈ 4,4 s) |

Em cada passo só o instrumento do passo fica no canal: no canal NATURAL do modelo cone e espaçador não cabem juntos. Opções: `dente`, `qualidade`, `canal`, `recuo` (1 mm), `tamanhos` ({ papel: 20, guta: 20, espacador: 25 }). Âncoras: `canal`, `ct`, `agulha`, `janela`, `liquido`, `papel`, `guta`, `espacador`, `obturacao`, `apice`. Aceita o dente de outra cena (o 46 da lima vira o 46 da obturação).

**Objetos:** dente, `agulha-irrigacao`, `cone-papel`, `cone-guta`, `espacador`, `obturacao` (piloto); versões em `conferencia.md`.

## Conferência

`node acervo/cenas/obturacao/conferir.mjs` → `conferencia.md` (todas passaram; canal MV; `--canal` para outro), no 36 e no 46:
- só o instrumento do passo em cena;
- agulha: nada em esmalte/dentina e sem prender (≥ 0,061 mm), ponta a 2,500 mm do CT; líquido dentro do canal, cheio;
- papel e guta: nada em esmalte/dentina, ponta (1 mm) na polpa, ponta no CT (0,000 mm); papel úmido e líquido absorvido;
- espaçador: ponta a 1,000 mm do CT; obturação dentro do canal (polpa ∪ cavidade), cheia;
- animado: 0 vértices em esmalte/dentina durante cada entrada e o fim = estado instantâneo (0,000 mm).

Prévias: `previas/<dente>-<n>-<passo>.jpg`.

## O que o autor deve conferir

1. Tamanhos e distâncias (agulha 2,5 mm do CT, CT = canal − 1, papel 20, guta 20/.02, espaçador 25) são os que cabem no canal não preparado do modelo — escolha de desenho, não protocolo.
2. A ordem dos passos e o que fica em cena em cada um (ex.: o cone de guta sai no passo do espaçador).
