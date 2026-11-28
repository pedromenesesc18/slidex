# Cena pronta · obturação · conferência

Gerado por `node acervo/cenas/obturacao/conferir.mjs` em 2026-11-28 (qualidade padrao), canal MV. No canal PREPARADO (natural ∪ volume da lima 25/.08 no CT; o espaço do canal conferido é esse). Tamanhos da cena: guta 25/.08 e papel 25/.08 com a forma da lima (decisão do autor de 2026-11-28: lima e cone iguais, 25/.08), espaçador 25 (.02) a 1 mm do CT, agulha 30 G a 2,5 mm do CT; CT = canal − 1 mm. Coordenadas do modelo de cada dente (mm).

## No 36, canal MV (comprimento 14.06 mm, CT 13.06 mm)

### Passo 0 · canal (instantâneo; em cena: só o dente)

| Regra | Pontos | Violações | Folga mínima / valor | |
|---|---|---|---|---|
| só o instrumento do passo em cena (nenhum) | — | — | 1.000 (entre 1 e 1) | OK |
| canal MV preparado (os outros naturais) | — | — | 1.000 (entre 1 e 1) | OK |

### Passo 1 · irrigacao (instantâneo; em cena: agulha, liquido)

| Regra | Pontos | Violações | Folga mínima / valor | |
|---|---|---|---|---|
| só o instrumento do passo em cena (agulha) | — | — | 1.000 (entre 1 e 1) | OK |
| canal MV preparado (os outros naturais) | — | — | 1.000 (entre 1 e 1) | OK |
| agulha: nada em esmalte/dentina, sem prender (≥ 0,05 mm) | 17464 | 0 | 0.080 mm em (-3.05, -10.56, 1.24) | OK |
| agulha: ponta → CT | — | — | 2.500 mm (entre 2.4 e 2.6) | OK |
| líquido dentro do canal | 10951 | 0 | 0.010 mm em (-2.79, -10.43, 1.42) | OK |
| líquido cheio | — | — | 1.000 (entre 1 e 1) | OK |

### Passo 2 · papel (instantâneo; em cena: papel)

| Regra | Pontos | Violações | Folga mínima / valor | |
|---|---|---|---|---|
| só o instrumento do passo em cena (papel) | — | — | 1.000 (entre 1 e 1) | OK |
| canal MV preparado (os outros naturais) | — | — | 1.000 (entre 1 e 1) | OK |
| papel: nada em esmalte/dentina | 17532 | 0 | 0.003 mm em (-2.69, -11.87, 1.10) | OK |
| papel: ponta (1 mm) na polpa | 1710 | 0 | 0.004 mm em (-2.28, -12.02, 0.94) | OK |
| papel: ponta no CT | — | — | 0.000 mm (entre -0.05 e 0.05) | OK |
| papel: mesma forma que a lima 25/.08 (Δ diâmetro, 0,3–16 mm da ponta; norma ±0,05) | — | — | 0.013 mm (entre 0 e 0.05) | OK |
| papel úmido; líquido absorvido (vazio) | — | — | 1.000 (entre 1 e 1) | OK |

### Passo 3 · guta (instantâneo; em cena: guta)

| Regra | Pontos | Violações | Folga mínima / valor | |
|---|---|---|---|---|
| só o instrumento do passo em cena (guta) | — | — | 1.000 (entre 1 e 1) | OK |
| canal MV preparado (os outros naturais) | — | — | 1.000 (entre 1 e 1) | OK |
| guta: nada em esmalte/dentina | 12261 | 0 | 0.003 mm em (-2.69, -11.86, 1.10) | OK |
| guta: ponta (1 mm) na polpa | 1710 | 0 | 0.004 mm em (-2.27, -12.05, 0.92) | OK |
| guta: ponta no CT | — | — | 0.000 mm (entre -0.05 e 0.05) | OK |
| guta: mesma forma que a lima 25/.08 (Δ diâmetro, 0,3–16 mm da ponta; norma ±0,05) | — | — | 0.013 mm (entre 0 e 0.05) | OK |

### Passo 4 · espacador (instantâneo; em cena: espacador)

| Regra | Pontos | Violações | Folga mínima / valor | |
|---|---|---|---|---|
| só o instrumento do passo em cena (espacador) | — | — | 1.000 (entre 1 e 1) | OK |
| canal MV preparado (os outros naturais) | — | — | 1.000 (entre 1 e 1) | OK |
| espacador: nada em esmalte/dentina | 11632 | 0 | 0.057 mm em (-2.47, -11.64, 1.07) | OK |
| espacador: ponta (1 mm) na polpa | 1539 | 0 | 0.057 mm em (-2.47, -11.64, 1.07) | OK |
| espacador: ponta a 1 mm do CT | — | — | 0.000 mm (entre -0.05 e 0.05) | OK |

### Passo 5 · obturacao (instantâneo; em cena: obturacao)

| Regra | Pontos | Violações | Folga mínima / valor | |
|---|---|---|---|---|
| só o instrumento do passo em cena (nenhum) | — | — | 1.000 (entre 1 e 1) | OK |
| canal MV preparado (os outros naturais) | — | — | 1.000 (entre 1 e 1) | OK |
| obturação dentro do canal (polpa ∪ cavidade) | 26738 | 0 | 0.009 mm em (-2.59, -11.11, 1.24) | OK |
| obturação cheia | — | — | 1.000 (entre 1 e 1) | OK |

| Passo (animado) | Duração (s) | Vértices em esmalte/dentina durante a coreografia | Fim = estado instantâneo (maior diferença, mm) |
|---|---|---|---|
| 1 · irrigacao | 4.1 | 0 em 32 quadros amostrados OK | 0,000 OK |
| 2 · papel | 4.4 | 0 em 34 quadros amostrados OK | 0,000 OK |
| 3 · guta | 2.4 | 0 em 19 quadros amostrados OK | 0,000 OK |
| 4 · espacador | 2.0 | 0 em 16 quadros amostrados OK | 0,000 OK |
| 5 · obturacao | 4.4 | 0 em 34 quadros amostrados OK | 0,000 OK |

## No 46, canal MV (comprimento 14.06 mm, CT 13.06 mm)

### Passo 0 · canal (instantâneo; em cena: só o dente)

| Regra | Pontos | Violações | Folga mínima / valor | |
|---|---|---|---|---|
| só o instrumento do passo em cena (nenhum) | — | — | 1.000 (entre 1 e 1) | OK |
| canal MV preparado (os outros naturais) | — | — | 1.000 (entre 1 e 1) | OK |

### Passo 1 · irrigacao (instantâneo; em cena: agulha, liquido)

| Regra | Pontos | Violações | Folga mínima / valor | |
|---|---|---|---|---|
| só o instrumento do passo em cena (agulha) | — | — | 1.000 (entre 1 e 1) | OK |
| canal MV preparado (os outros naturais) | — | — | 1.000 (entre 1 e 1) | OK |
| agulha: nada em esmalte/dentina, sem prender (≥ 0,05 mm) | 17464 | 0 | 0.080 mm em (3.05, -10.56, 1.24) | OK |
| agulha: ponta → CT | — | — | 2.500 mm (entre 2.4 e 2.6) | OK |
| líquido dentro do canal | 10951 | 0 | 0.010 mm em (2.79, -10.43, 1.42) | OK |
| líquido cheio | — | — | 1.000 (entre 1 e 1) | OK |

### Passo 2 · papel (instantâneo; em cena: papel)

| Regra | Pontos | Violações | Folga mínima / valor | |
|---|---|---|---|---|
| só o instrumento do passo em cena (papel) | — | — | 1.000 (entre 1 e 1) | OK |
| canal MV preparado (os outros naturais) | — | — | 1.000 (entre 1 e 1) | OK |
| papel: nada em esmalte/dentina | 17532 | 0 | 0.003 mm em (2.69, -11.87, 1.10) | OK |
| papel: ponta (1 mm) na polpa | 1710 | 0 | 0.004 mm em (2.28, -12.02, 0.94) | OK |
| papel: ponta no CT | — | — | 0.000 mm (entre -0.05 e 0.05) | OK |
| papel: mesma forma que a lima 25/.08 (Δ diâmetro, 0,3–16 mm da ponta; norma ±0,05) | — | — | 0.013 mm (entre 0 e 0.05) | OK |
| papel úmido; líquido absorvido (vazio) | — | — | 1.000 (entre 1 e 1) | OK |

### Passo 3 · guta (instantâneo; em cena: guta)

| Regra | Pontos | Violações | Folga mínima / valor | |
|---|---|---|---|---|
| só o instrumento do passo em cena (guta) | — | — | 1.000 (entre 1 e 1) | OK |
| canal MV preparado (os outros naturais) | — | — | 1.000 (entre 1 e 1) | OK |
| guta: nada em esmalte/dentina | 12261 | 0 | 0.003 mm em (2.69, -11.86, 1.10) | OK |
| guta: ponta (1 mm) na polpa | 1710 | 0 | 0.004 mm em (2.27, -12.05, 0.92) | OK |
| guta: ponta no CT | — | — | 0.000 mm (entre -0.05 e 0.05) | OK |
| guta: mesma forma que a lima 25/.08 (Δ diâmetro, 0,3–16 mm da ponta; norma ±0,05) | — | — | 0.013 mm (entre 0 e 0.05) | OK |

### Passo 4 · espacador (instantâneo; em cena: espacador)

| Regra | Pontos | Violações | Folga mínima / valor | |
|---|---|---|---|---|
| só o instrumento do passo em cena (espacador) | — | — | 1.000 (entre 1 e 1) | OK |
| canal MV preparado (os outros naturais) | — | — | 1.000 (entre 1 e 1) | OK |
| espacador: nada em esmalte/dentina | 11632 | 0 | 0.057 mm em (2.47, -11.64, 1.07) | OK |
| espacador: ponta (1 mm) na polpa | 1539 | 0 | 0.057 mm em (2.47, -11.64, 1.07) | OK |
| espacador: ponta a 1 mm do CT | — | — | 0.000 mm (entre -0.05 e 0.05) | OK |

### Passo 5 · obturacao (instantâneo; em cena: obturacao)

| Regra | Pontos | Violações | Folga mínima / valor | |
|---|---|---|---|---|
| só o instrumento do passo em cena (nenhum) | — | — | 1.000 (entre 1 e 1) | OK |
| canal MV preparado (os outros naturais) | — | — | 1.000 (entre 1 e 1) | OK |
| obturação dentro do canal (polpa ∪ cavidade) | 26738 | 0 | 0.009 mm em (2.59, -11.11, 1.24) | OK |
| obturação cheia | — | — | 1.000 (entre 1 e 1) | OK |

| Passo (animado) | Duração (s) | Vértices em esmalte/dentina durante a coreografia | Fim = estado instantâneo (maior diferença, mm) |
|---|---|---|---|
| 1 · irrigacao | 4.1 | 0 em 32 quadros amostrados OK | 0,000 OK |
| 2 · papel | 4.4 | 0 em 34 quadros amostrados OK | 0,000 OK |
| 3 · guta | 2.4 | 0 em 19 quadros amostrados OK | 0,000 OK |
| 4 · espacador | 2.0 | 0 em 16 quadros amostrados OK | 0,000 OK |
| 5 · obturacao | 4.4 | 0 em 34 quadros amostrados OK | 0,000 OK |

## Versões conferidas

| Arquivo | Nível | sha256 (12) |
|---|---|---|
| cena: `cenas/obturacao/obturacao.js` | — | 117259b16502 |
| máquina das cenas: `cenas/cenas.js` | — | 354b1cfcf348 |
| gerador de dente: `objetos/dente/dente.js` | — | 615c3b60311d |
| dente-36: `objetos/dente-36/dente-36.js` | piloto | 9d6faa4ea1b6 |
| dente-46: `objetos/dente-46/dente-46.js` | piloto | 68a02f1db32b |
| agulha-irrigacao: `objetos/agulha-irrigacao/agulha-irrigacao.js` | piloto | 80c7b1ef559e |
| cone-papel: `objetos/cone-papel/cone-papel.js` | piloto | 7d05049a969b |
| cone-guta: `objetos/cone-guta/cone-guta.js` | piloto | 9ee5ad8775de |
| espacador: `objetos/espacador/espacador.js` | piloto | 4f58ba363ccd |
| obturacao: `objetos/obturacao/obturacao.js` | piloto | 7ef66ef84d40 |

Todas as conferências passaram.
