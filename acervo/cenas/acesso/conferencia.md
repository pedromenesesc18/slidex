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
| câmara e canais MV, D na polpa (ou na cavidade) | 3 | 0 | 0.286 mm em (-2.86, -7.50, 1.46) | OK |
| esmalte no esmalte | 1 | 0 | 0.926 mm em (-3.78, 5.96, 1.98) | OK |
| dentina na dentina | 1 | 0 | 1.090 mm em (-2.96, 2.56, 1.69) | OK |
| cavidade (corte) na cavidade | 1 | 0 | 1.316 mm em (0.24, 4.58, 0.90) | OK |
| assoalho a ≤ 0,3 mm da cavidade | 1 | 0 | 0.280 mm em (0.21, -0.24, 0.80) | OK |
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
| câmara e canais MV, D na polpa (ou na cavidade) | 3 | 0 | 0.286 mm em (2.86, -7.50, 1.46) | OK |
| esmalte no esmalte | 1 | 0 | 0.926 mm em (3.78, 5.96, 1.98) | OK |
| dentina na dentina | 1 | 0 | 1.090 mm em (2.96, 2.56, 1.69) | OK |
| cavidade (corte) na cavidade | 1 | 0 | 1.316 mm em (-0.24, 4.58, 0.90) | OK |
| assoalho a ≤ 0,3 mm da cavidade | 1 | 0 | 0.280 mm em (-0.21, -0.24, 0.80) | OK |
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
| gerador de dente: `objetos/dente/dente.js` | — | 28bb022855f5 |
| dente-36: `objetos/dente-36/dente-36.js` | piloto | 9ca44c5e93a3 |
| dente-46: `objetos/dente-46/dente-46.js` | piloto | 68a02f1db32b |

Todas as conferências passaram.
