# Cena pronta · acesso · conferência

Gerado por `node acervo/cenas/acesso/conferir.mjs` em 2026-11-28 (qualidade padrao). Coordenadas do modelo de cada dente (mm).

## No 36 (distal em +x)

### Passo 0 · fechado (instantâneo: acesso 0.00, corte —, abertura 0.00)

- Sem cavidade e sem corte: OK
| Regra | Pontos | Violações | Folga mínima / valor | |
|---|---|---|---|---|
| cúspides na superfície (|d| < 0,3 mm) | 5 | — | -0.006 mm (entre -0.3 e 0.3) em (-3.35, 7.35, 2.45) | OK |
| cuspideMV: lado mesial, vestibular | — | — | 1.000 sinal (entre 1 e 1) | OK |
| cuspideDV: lado distal, vestibular | — | — | 1.000 sinal (entre 1 e 1) | OK |
| cuspideD: lado distal | — | — | 1.000 sinal (entre 1 e 1) | OK |
| cuspideML: lado mesial, lingual | — | — | 1.000 sinal (entre 1 e 1) | OK |
| cuspideDL: lado distal, lingual | — | — | 1.000 sinal (entre 1 e 1) | OK |
| cúspides: maior |d| à superfície | — | — | 0.006 mm (entre 0 e 0.3) | OK |

### Passo 1 · abrindo (instantâneo: acesso 1.00, corte —, abertura 0.00)

- Cavidade aberta (acesso = 1) e sem corte: OK
| Regra | Pontos | Violações | Folga mínima / valor | |
|---|---|---|---|---|
| entradas MV, ML, D no espaço livre (o acesso chega a elas) | 3 | 0 | — | OK |
| âncora "cavidade" dentro da cavidade | 1 | 0 | 0.279 mm em (0.00, 5.20, 0.00) | OK |

### Passo 2 · corte (instantâneo: acesso 1.00, corte acesso, abertura 1.00)

- Corte do acesso ativo (abertura 1): OK
| Regra | Pontos | Violações | Folga mínima / valor | |
|---|---|---|---|---|
| câmara e canais MV, D na polpa (ou na cavidade) | 3 | 0 | 0.274 mm em (-3.21, -7.50, 1.44) | OK |
| esmalte no esmalte | 1 | 0 | 0.838 mm em (-3.88, 5.97, 1.84) | OK |
| dentina na dentina | 1 | 0 | 1.119 mm em (-3.04, 2.57, 1.59) | OK |
| cavidade (corte) na cavidade | 1 | 0 | 1.329 mm em (0.20, 4.58, 0.88) | OK |
| assoalho a ≤ 0,3 mm da cavidade | 1 | 0 | 0.278 mm em (0.18, -0.23, 0.80) | OK |
| âncoras no plano do corte (maior distância) | — | — | 0.000 mm (entre 0 e 0.01) | OK |

### Animado (fechado → abrindo → corte), no 36

| Passo | Duração (s) | Abertura da cavidade durante o passo | Fim = estado instantâneo (maior diferença, mm) |
|---|---|---|---|
| 1 · abrindo | 3.0 | 0.02 → 1.00, sem voltar OK | 0,000 OK |
| 2 · corte | 1.6 | 1.00 → 1.00, sem voltar OK | 0,000 OK |

## No 46 (distal em −x)

### Passo 0 · fechado (instantâneo: acesso 0.00, corte —, abertura 0.00)

- Sem cavidade e sem corte: OK
| Regra | Pontos | Violações | Folga mínima / valor | |
|---|---|---|---|---|
| cúspides na superfície (|d| < 0,3 mm) | 5 | — | -0.006 mm (entre -0.3 e 0.3) em (3.35, 7.35, 2.45) | OK |
| cuspideMV: lado mesial, vestibular | — | — | 1.000 sinal (entre 1 e 1) | OK |
| cuspideDV: lado distal, vestibular | — | — | 1.000 sinal (entre 1 e 1) | OK |
| cuspideD: lado distal | — | — | 1.000 sinal (entre 1 e 1) | OK |
| cuspideML: lado mesial, lingual | — | — | 1.000 sinal (entre 1 e 1) | OK |
| cuspideDL: lado distal, lingual | — | — | 1.000 sinal (entre 1 e 1) | OK |
| cúspides: maior |d| à superfície | — | — | 0.006 mm (entre 0 e 0.3) | OK |

### Passo 1 · abrindo (instantâneo: acesso 1.00, corte —, abertura 0.00)

- Cavidade aberta (acesso = 1) e sem corte: OK
| Regra | Pontos | Violações | Folga mínima / valor | |
|---|---|---|---|---|
| entradas MV, ML, D no espaço livre (o acesso chega a elas) | 3 | 0 | — | OK |
| âncora "cavidade" dentro da cavidade | 1 | 0 | 0.279 mm em (0.00, 5.20, 0.00) | OK |

### Passo 2 · corte (instantâneo: acesso 1.00, corte acesso, abertura 1.00)

- Corte do acesso ativo (abertura 1): OK
| Regra | Pontos | Violações | Folga mínima / valor | |
|---|---|---|---|---|
| câmara e canais MV, D na polpa (ou na cavidade) | 3 | 0 | 0.274 mm em (3.21, -7.50, 1.44) | OK |
| esmalte no esmalte | 1 | 0 | 0.838 mm em (3.88, 5.97, 1.84) | OK |
| dentina na dentina | 1 | 0 | 1.119 mm em (3.04, 2.57, 1.59) | OK |
| cavidade (corte) na cavidade | 1 | 0 | 1.329 mm em (-0.20, 4.58, 0.88) | OK |
| assoalho a ≤ 0,3 mm da cavidade | 1 | 0 | 0.278 mm em (-0.18, -0.23, 0.80) | OK |
| âncoras no plano do corte (maior distância) | — | — | 0.000 mm (entre 0 e 0.01) | OK |

### Animado (fechado → abrindo → corte), no 46

| Passo | Duração (s) | Abertura da cavidade durante o passo | Fim = estado instantâneo (maior diferença, mm) |
|---|---|---|---|
| 1 · abrindo | 3.0 | 0.02 → 1.00, sem voltar OK | 0,000 OK |
| 2 · corte | 1.6 | 1.00 → 1.00, sem voltar OK | 0,000 OK |

## Versões conferidas

| Arquivo | Nível | sha256 (12) |
|---|---|---|
| cena: `cenas/acesso/acesso.js` | — | cd9f6297a114 |
| máquina das cenas: `cenas/cenas.js` | — | 354b1cfcf348 |
| gerador de dente: `objetos/dente/dente.js` | — | bcd84d3b2d67 |
| dente-36: `objetos/dente-36/dente-36.js` | piloto | 9d6faa4ea1b6 |
| dente-46: `objetos/dente-46/dente-46.js` | piloto | 68a02f1db32b |

Todas as conferências passaram.
