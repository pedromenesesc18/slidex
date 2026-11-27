# dente-36 · conferência de anatomia (geometria.py)

Gerado por `acervo/ferramentas/conferir-dente.sh dente-36` em 2026-11-27. Cortes do campo do objeto a 40 px/mm
(parede de 0,8 mm = 32 px). Imagens: `<corte>.png` (esmalte cinza-claro, dentina, polpa vermelha, cemento).

```
longitudinal    1 contorno(s) do dente ·  1 da polpa · Longitudinal MD pelos canais MV e D (o corte do objeto)
md-central      1 contorno(s) do dente ·  1 da polpa · MD central (z = 0): passa ENTRE MV e ML
vl-mesial       1 contorno(s) do dente ·  2 da polpa · VL pela raiz mesial (canais MV e ML)
vl-distal       1 contorno(s) do dente ·  1 da polpa · VL pela raiz distal (canal D)
trans5,5        2 contorno(s) do dente ·  0 da polpa · Transversal y = 5.5 mm
trans2          1 contorno(s) do dente ·  2 da polpa · Transversal y = 2 mm
trans0          1 contorno(s) do dente ·  1 da polpa · Transversal y = 0 mm
trans-2         1 contorno(s) do dente ·  3 da polpa · Transversal y = -2 mm
trans-5,6       2 contorno(s) do dente ·  3 da polpa · Transversal y = -5.6 mm
trans-8         2 contorno(s) do dente ·  3 da polpa · Transversal y = -8 mm
trans-10,5      2 contorno(s) do dente ·  3 da polpa · Transversal y = -10.5 mm
trans-12,5      2 contorno(s) do dente ·  3 da polpa · Transversal y = -12.5 mm

12 cortes em acervo/objetos/dente-36/secoes (PNG para olhar + contornos.json para scripts/geometria.py, 40 px/mm)
```

### Eixo do contorno longitudinal (coroa → raiz mesial e raiz distal)

```
contorno: contornos.json::longitudinal.dente · 1 anel(is) · fatias de 3.8 px na direção (0.00, 1.00)
parte 0: comprimento 12 px · largura mediana 64 px · alongamento 0.2 · longo eixo a 80.4° · de (302, 127) [ponta livre] até (304, 138) [junção]
  eixo d: M302 126.6 L303.8 138.2
parte 1: comprimento 11 px · largura mediana 29 px · alongamento 0.4 · longo eixo a 46.9° · de (406, 134) [ponta livre] até (413, 142) [junção]
  eixo d: M405.8 134.2 L409.9 138.2 L413 142
parte 2: comprimento 59 px · largura mediana 113 px · alongamento 0.5 · longo eixo a 85.9° · de (160, 91) [ponta livre] até (163, 150) [junção]
  eixo d: M159.7 90.8 L159.4 107.9 L159.9 115.5 L162.6 134.4 L162.5 149.6
parte 3: comprimento 357 px · largura mediana 392 px · alongamento 0.9 · longo eixo a 89.6° · de (300, 153) [junção] até (302, 510) [divisão]
  eixo d: M300.1 153.1 L302.4 509.9
parte 4: comprimento 390 px · largura mediana 115 px · alongamento 3.4 (alongada) · longo eixo a 84.0° · de (405, 511) [divisão] até (446, 899) [ponta livre]
  eixo d: M404.9 511.4 L419.2 597.1 L437.1 741.3 L439.6 771.6 L442 832.3 L445.7 899
parte 5: comprimento 428 px · largura mediana 87 px · alongamento 4.9 (alongada) · longo eixo a 83.3° · de (195, 512) [divisão] até (244, 929) [ponta livre]
  eixo d: M195 511.8 L184.6 589.5 L183.2 604.7 L182.4 619.9 L182.1 650.2 L182.7 680.6 L184.4 710.9 L187.4 741.3 L190.7 764 L195 786.8 L202.2 817.1 L208.5 839.9 L211 847.5 L217 862.6 L230.8 893 L237.1 908.1 L244.3 929
```

### Longitudinal: polpa (câmara + MV + D) dentro do dente, parede ≥ 0,8 mm

```
externo: contornos.json::longitudinal.dente · interno: contornos.json::longitudinal.polpa
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 17.1 px em (452, 868)
✗ 382 ponto(s) com parede < 32 px, na região x 180–452, y 747–870
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
```

### MD central: passa entre MV e ML; só o D aparece

```
externo: contornos.json::md-central.dente · interno: contornos.json::md-central.polpa
fora do externo: 0.04% da área · 1.1% do contorno
parede mínima: 0.2 px em (456, 884)
✗ 150 ponto(s) com parede < 32 px, na região x 427–456, y 829–895
· sai do externo na região x 449–456, y 884–896 (julgado abaixo pelo critério do snapshot)
✓ no eixo: desvio da linha média do externo de 5% da largura local (mediana; máx. 10%) em 9 cortes — "fora do eixo" é ≥ 15% em pelo menos metade dos cortes
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
```

### VL pela raiz mesial: canal MV

```
externo: contornos.json::vl-mesial.dente · interno: contornos.json::vl-mesial.polpa1
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 67.4 px em (241, 770)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### VL pela raiz mesial: canal ML

```
externo: contornos.json::vl-mesial.dente · interno: contornos.json::vl-mesial.polpa2
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 67.4 px em (359, 770)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### VL pela raiz mesial: MV × ML separados

```
externo: contornos.json::vl-mesial.dente · interno: contornos.json::vl-mesial.polpa1
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 67.4 px em (241, 770)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ distância até contornos.json::vl-mesial.polpa2: 88.2 px (mínimo 32)
✓ dentro, com a parede pedida
```

### VL pela raiz distal: canal D no eixo

```
externo: contornos.json::vl-distal.dente · interno: contornos.json::vl-distal.polpa
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 86.0 px em (295, 782)
✓ no eixo: desvio da linha média do externo de 0% da largura local (mediana; máx. 1%) em 11 cortes — "fora do eixo" é ≥ 15% em pelo menos metade dos cortes
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-2: polpa1 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-2.dente1 · interno: contornos.json::trans-2.polpa1
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 73.2 px em (177, 216)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-2: polpa2 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-2.dente1 · interno: contornos.json::trans-2.polpa2
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 75.5 px em (385, 275)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-2: polpa3 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-2.dente1 · interno: contornos.json::trans-2.polpa3
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 75.1 px em (178, 346)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-5,6: polpa1 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-5,6.dente1 · interno: contornos.json::trans-5,6.polpa1
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 33.2 px em (180, 217)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-5,6: polpa3 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-5,6.dente1 · interno: contornos.json::trans-5,6.polpa3
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 33.2 px em (180, 343)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-5,6: polpa2 dentro de dente2 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-5,6.dente2 · interno: contornos.json::trans-5,6.polpa2
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 40.1 px em (374, 277)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-8: polpa1 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-8.dente1 · interno: contornos.json::trans-8.polpa1
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 32.4 px em (156, 222)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-8: polpa3 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-8.dente1 · interno: contornos.json::trans-8.polpa3
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 32.4 px em (156, 338)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-8: polpa2 dentro de dente2 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-8.dente2 · interno: contornos.json::trans-8.polpa2
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 38.2 px em (388, 276)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-10,5: polpa1 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-10,5.dente1 · interno: contornos.json::trans-10,5.polpa1
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 28.0 px em (171, 232)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-10,5: polpa3 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-10,5.dente1 · interno: contornos.json::trans-10,5.polpa3
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 28.0 px em (171, 328)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-10,5: polpa2 dentro de dente2 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-10,5.dente2 · interno: contornos.json::trans-10,5.polpa2
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 35.1 px em (403, 276)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-12,5: polpa1 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-12,5.dente1 · interno: contornos.json::trans-12,5.polpa1
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 22.1 px em (198, 245)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-12,5: polpa3 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-12,5.dente1 · interno: contornos.json::trans-12,5.polpa3
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 22.1 px em (198, 314)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-12,5: polpa2 dentro de dente2 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-12,5.dente2 · interno: contornos.json::trans-12,5.polpa2
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 2.4 px em (436, 276)
✗ 57 ponto(s) com parede < 20 px, na região x 423–436, y 268–285
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
```
