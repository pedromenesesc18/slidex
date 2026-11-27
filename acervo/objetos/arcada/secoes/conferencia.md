# arcada · conferência (forma, tabela de Wheeler, contatos, oclusão)

Gerado por `acervo/objetos/arcada/conferir.mjs` em 2026-11-27. Cortes do campo de cada dente a 20 px/mm.
Medidas da coroa (MD, VL) e da raiz feitas no CAMPO (amostragem a 0,05 mm), no referencial do dente.

## Medidas × tabela (mm)

| dente | coroa MD (tab.) | coroa VL (tab.) | coroa altura (tab.) | raiz (tab.) | raízes no terço médio (esperado) | |
|---|---|---|---|---|---|---|
| sup-I1 (incisivo central superior) | 8.45 (8.5) | 6.80 (7) | 10.50 (10.5) | 12.90 (13) | 1 (1) | ✓ |
| sup-I2 (incisivo lateral superior) | 6.45 (6.5) | 5.80 (6) | 9.00 (9) | 12.90 (13) | 1 (1) | ✓ |
| sup-C (canino superior) | 7.45 (7.5) | 7.80 (8) | 10.00 (10) | 16.90 (17) | 1 (1) | ✓ |
| sup-PM1 (primeiro pré-molar superior) | 6.85 (7) | 8.80 (9) | 8.40 (8.5) | 13.90 (14) | 2 (2) | ✓ |
| sup-PM2 (segundo pré-molar superior) | 6.85 (7) | 8.90 (9) | 8.30 (8.5) | 13.90 (14) | 1 (1) | ✓ |
| sup-M1 (primeiro molar superior) | 9.89 (10) | 11.10 (11) | 7.70 (7.5) | 12.90 (13) | 3 (3) | ✓ |
| sup-M2 (segundo molar superior) | 8.82 (9) | 11.00 (11) | 7.20 (7) | 11.90 (12) | 3 (3) | ✓ |
| sup-M3 (terceiro molar superior) | 8.14 (8.5) | 9.90 (10) | 6.60 (6.5) | 10.90 (11) | 1 (1) | ✓ |
| inf-I1 (incisivo central inferior) | 4.95 (5) | 5.90 (6) | 9.00 (9) | 12.40 (12.5) | 1 (1) | ✓ |
| inf-I2 (incisivo lateral inferior) | 5.45 (5.5) | 6.40 (6.5) | 9.50 (9.5) | 13.90 (14) | 1 (1) | ✓ |
| inf-C (canino inferior) | 6.95 (7) | 7.50 (7.5) | 11.00 (11) | 15.90 (16) | 1 (1) | ✓ |
| inf-PM1 (primeiro pré-molar inferior) | 6.90 (7) | 7.40 (7.5) | 8.40 (8.5) | 13.90 (14) | 1 (1) | ✓ |
| inf-PM2 (segundo pré-molar inferior) | 6.90 (7) | 8.00 (8) | 7.90 (8) | 14.40 (14.5) | 1 (1) | ✓ |
| inf-M1 (primeiro molar inferior) | 10.85 (11) | 10.50 (10.5) | 7.80 (7.5) | 13.90 (14) | 2 (2) | ✓ |
| inf-M2 (segundo molar inferior) | 10.35 (10.5) | 10.00 (10) | 7.40 (7) | 12.90 (13) | 2 (2) | ✓ |
| inf-M3 (terceiro molar inferior) | 9.80 (10) | 9.40 (9.5) | 6.90 (7) | 10.90 (11) | 1 (1) | ✓ |

Altura da coroa: da JAC vestibular (y = 0) à ponta mais alta; nos molares inferiores as cúspides linguais passam da medida vestibular da tabela (como no dente-36).

## Eixo do contorno longitudinal (scripts/geometria.py eixo)

Cada raiz deve sair como uma parte alongada (alongamento ≥ 2) que termina numa ponta livre (o ápice).

```
sup-I1   1 parte(s) alongada(s): 460 px, along. 4.0
sup-I2   1 parte(s) alongada(s): 446 px, along. 5.1
sup-C    1 parte(s) alongada(s): 540 px, along. 5.7
sup-PM1  2 parte(s) alongada(s): 119 px, along. 2.4 · 127 px, along. 2.5
sup-PM2  1 parte(s) alongada(s): 408 px, along. 5.7
sup-M1   1 parte(s) alongada(s): 461 px, along. 5.4
sup-M2   1 parte(s) alongada(s): 431 px, along. 3.8
sup-M3   1 parte(s) alongada(s): 308 px, along. 2.9
inf-I1   1 parte(s) alongada(s): 428 px, along. 6.4
inf-I2   1 parte(s) alongada(s): 468 px, along. 6.3
inf-C    1 parte(s) alongada(s): 520 px, along. 5.0
inf-PM1  1 parte(s) alongada(s): 445 px, along. 5.8
inf-PM2  1 parte(s) alongada(s): 413 px, along. 4.8
inf-M1   2 parte(s) alongada(s): 192 px, along. 3.4 · 216 px, along. 5.4
inf-M2   2 parte(s) alongada(s): 171 px, along. 3.3 · 185 px, along. 4.7
inf-M3   1 parte(s) alongada(s): 318 px, along. 2.9
```

## Contatos e oclusão (malha de 0,3 mm contra o campo do vizinho)

| par | menor distância (mm) |
|---|---|
| 21–22 | 0.03 |
| 22–23 | 0.03 |
| 23–24 | 0.03 |
| 24–25 | 0.03 |
| 25–26 | 0.03 |
| 26–27 | 0.03 |
| 27–28 | 0.03 |
| 31–32 | 0.03 |
| 32–33 | 0.03 |
| 33–34 | 0.03 |
| 34–35 | 0.03 |
| 35–36 | 0.03 |
| 36–37 | 0.03 |
| 37–38 | 0.03 |
| 21 à linha média | 0.02 |

| superior | descida até o contato (mm) | folga mínima contra os inferiores (mm) |
|---|---|---|
| 21 | -2.50 | 0.63 |
| 22 | -2.40 | 0.52 |
| 23 | -2.46 | 0.04 |
| 24 | -1.86 | 0.04 |
| 25 | -1.10 | 0.04 |
| 26 | -0.07 | 0.04 |
| 27 | -0.46 | 0.04 |
| 28 | 1.03 | 0.02 |

| medida | valor | |
|---|---|---|
| relação de molar: cúspide MV do 16 × sulco vestibular do 46 (z) | -0.80 mm | Classe I ≈ 0 |
| cúspide MV do 16 distal à MV do 46 | 2.29 mm | |
| sobremordida (borda do 11 abaixo da do 41) | 2.50 mm | forma desenhada: 2,5 |
| sobressaliência (borda do 11 à face vestibular do 41) | 1.14 mm | |
| distância intercaninos (pontas) inf / sup | 24.3 / 31.1 mm | |
| distância intermolares (cúspides MV) inf / sup | 45.4 / 52.9 mm | |
| curva de Spee (profundidade) | 1.6 mm | forma desenhada |

**Tudo dentro do critério.**
