# dente-36 · conferência de anatomia (geometria.py)

Gerado por `acervo/ferramentas/conferir-dente.sh dente-36` em 2026-11-28. Cortes do campo do objeto a 40 px/mm
(parede de 0,8 mm = 32 px). Imagens: `<corte>.png` (esmalte cinza-claro, dentina, polpa vermelha, cemento).

```
longitudinal    1 contorno(s) do dente ·  1 da polpa · Longitudinal MD pelos canais MV e D (o corte do objeto)
md-central      1 contorno(s) do dente ·  1 da polpa · MD central (z = 0): passa ENTRE MV e ML
vl-mesial       1 contorno(s) do dente ·  2 da polpa · VL pela raiz mesial (canais MV e ML), no eixo MD da raiz
vl-distal       1 contorno(s) do dente ·  1 da polpa · VL pela raiz distal (canal D), no eixo MD da raiz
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
parte 0: comprimento 14 px · largura mediana 67 px · alongamento 0.2 · longo eixo a 85.1° · de (303, 127) [ponta livre] até (304, 141) [junção]
  eixo d: M303.4 127.4 L304.7 135.1 L304.3 140.8
parte 1: comprimento 59 px · largura mediana 117 px · alongamento 0.5 · longo eixo a 87.3° · de (161, 94) [ponta livre] até (163, 152) [junção]
  eixo d: M160.7 93.6 L161.5 118.1 L163.1 133.2 L163 152.1
parte 2: comprimento 355 px · largura mediana 390 px · alongamento 0.9 · longo eixo a 89.8° · de (301, 156) [junção] até (302, 511) [divisão]
  eixo d: M300.7 155.6 L301.9 510.7
parte 3: comprimento 395 px · largura mediana 114 px · alongamento 3.5 (alongada) · longo eixo a 77.5° · de (409, 512) [divisão] até (498, 897) [ponta livre]
  eixo d: M409.4 512.3 L423.7 590 L435.1 657.9 L441.1 688.1 L447.7 718.3 L469.1 808.9 L473 824 L482.6 854.2 L498.1 897
parte 4: comprimento 427 px · largura mediana 87 px · alongamento 4.9 (alongada) · longo eixo a 84.9° · de (190, 513) [divisão] até (231, 928) [ponta livre]
  eixo d: M189.6 512.7 L176.8 590 L173.8 612.6 L171.5 635.3 L169.5 665.5 L169 688.1 L169.7 710.8 L171.4 733.4 L174.1 756.1 L178.9 786.3 L183.6 808.9 L189.8 831.5 L194.9 846.6 L201.1 861.7 L230.8 927.8
```

### Longitudinal: polpa (câmara + MV + D) dentro do dente, parede ≥ 0,8 mm

```
externo: contornos.json::longitudinal.dente · interno: contornos.json::longitudinal.polpa
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 26.9 px em (198, 834)
✗ 317 ponto(s) com parede < 32 px, na região x 164–484, y 742–860
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
```

### MD central: passa entre MV e ML; só o D aparece

```
externo: contornos.json::md-central.dente · interno: contornos.json::md-central.polpa
fora do externo: 0.04% da área · 1.0% do contorno
parede mínima: 0.0 px em (501, 896)
✗ 175 ponto(s) com parede < 32 px, na região x 458–506, y 823–895
· sai do externo na região x 501–507, y 886–897 (julgado abaixo pelo critério do snapshot)
✓ no eixo: desvio da linha média do externo de 5% da largura local (mediana; máx. 13%) em 11 cortes — "fora do eixo" é ≥ 15% em pelo menos metade dos cortes
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
```

### VL pela raiz mesial: canal MV

```
externo: contornos.json::vl-mesial.dente · interno: contornos.json::vl-mesial.polpa1
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 49.9 px em (255, 843)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### VL pela raiz mesial: canal ML

```
externo: contornos.json::vl-mesial.dente · interno: contornos.json::vl-mesial.polpa2
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 49.9 px em (345, 843)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### VL pela raiz mesial: MV × ML separados

```
externo: contornos.json::vl-mesial.dente · interno: contornos.json::vl-mesial.polpa1
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 49.9 px em (255, 843)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ distância até contornos.json::vl-mesial.polpa2: 75.2 px (mínimo 32)
✓ dentro, com a parede pedida
```

### VL pela raiz distal: canal D no eixo

```
externo: contornos.json::vl-distal.dente · interno: contornos.json::vl-distal.polpa
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 47.4 px em (301, 853)
✓ no eixo: desvio da linha média do externo de 0% da largura local (mediana; máx. 2%) em 13 cortes — "fora do eixo" é ≥ 15% em pelo menos metade dos cortes
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-2: polpa1 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-2.dente1 · interno: contornos.json::trans-2.polpa1
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 73.3 px em (176, 215)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-2: polpa2 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-2.dente1 · interno: contornos.json::trans-2.polpa2
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 75.6 px em (387, 276)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-2: polpa3 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-2.dente1 · interno: contornos.json::trans-2.polpa3
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 74.9 px em (176, 345)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-5,6: polpa1 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-5,6.dente1 · interno: contornos.json::trans-5,6.polpa1
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 33.5 px em (171, 217)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-5,6: polpa3 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-5,6.dente1 · interno: contornos.json::trans-5,6.polpa3
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 33.5 px em (171, 343)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-5,6: polpa2 dentro de dente2 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-5,6.dente2 · interno: contornos.json::trans-5,6.polpa2
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 40.3 px em (381, 277)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-8: polpa1 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-8.dente1 · interno: contornos.json::trans-8.polpa1
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 32.3 px em (141, 223)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-8: polpa3 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-8.dente1 · interno: contornos.json::trans-8.polpa3
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 32.3 px em (141, 337)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-8: polpa2 dentro de dente2 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-8.dente2 · interno: contornos.json::trans-8.polpa2
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 38.9 px em (401, 276)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-10,5: polpa1 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-10,5.dente1 · interno: contornos.json::trans-10,5.polpa1
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 27.9 px em (172, 232)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-10,5: polpa3 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-10,5.dente1 · interno: contornos.json::trans-10,5.polpa3
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 27.9 px em (172, 328)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-10,5: polpa2 dentro de dente2 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-10,5.dente2 · interno: contornos.json::trans-10,5.polpa2
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 36.8 px em (430, 275)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-12,5: polpa1 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-12,5.dente1 · interno: contornos.json::trans-12,5.polpa1
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 22.2 px em (183, 245)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-12,5: polpa3 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-12,5.dente1 · interno: contornos.json::trans-12,5.polpa3
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 22.2 px em (183, 315)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-12,5: polpa2 dentro de dente2 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-12,5.dente2 · interno: contornos.json::trans-12,5.polpa2
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 3.7 px em (484, 277)
✗ 58 ponto(s) com parede < 20 px, na região x 470–484, y 267–285
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
```
