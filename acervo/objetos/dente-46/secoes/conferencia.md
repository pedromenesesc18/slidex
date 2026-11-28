# dente-46 · conferência de anatomia (geometria.py)

Gerado por `acervo/ferramentas/conferir-dente.sh dente-46` em 2026-11-28. Cortes do campo do objeto a 40 px/mm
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

12 cortes em acervo/objetos/dente-46/secoes (PNG para olhar + contornos.json para scripts/geometria.py, 40 px/mm)
```

### Eixo do contorno longitudinal (coroa → raiz mesial e raiz distal)

```
contorno: contornos.json::longitudinal.dente · 1 anel(is) · fatias de 3.8 px na direção (0.00, 1.00)
parte 0: comprimento 14 px · largura mediana 67 px · alongamento 0.2 · longo eixo a 94.9° · de (297, 127) [ponta livre] até (296, 141) [junção]
  eixo d: M296.6 127.4 L295.3 135.1 L295.7 140.8
parte 1: comprimento 59 px · largura mediana 117 px · alongamento 0.5 · longo eixo a 92.7° · de (439, 94) [ponta livre] até (437, 152) [junção]
  eixo d: M439.3 93.6 L438.5 118.1 L436.9 133.2 L437 152.1
parte 2: comprimento 355 px · largura mediana 390 px · alongamento 0.9 · longo eixo a 90.2° · de (299, 156) [junção] até (298, 511) [divisão]
  eixo d: M299.3 155.6 L298.1 510.7
parte 3: comprimento 395 px · largura mediana 114 px · alongamento 3.5 (alongada) · longo eixo a 102.5° · de (191, 512) [divisão] até (102, 897) [ponta livre]
  eixo d: M190.6 512.3 L176.3 590 L164.9 657.9 L158.9 688.1 L152.3 718.3 L130.9 808.9 L127 824 L117.4 854.2 L101.9 897
parte 4: comprimento 427 px · largura mediana 87 px · alongamento 4.9 (alongada) · longo eixo a 95.1° · de (410, 513) [divisão] até (369, 928) [ponta livre]
  eixo d: M410.4 512.7 L423.2 590 L426.2 612.6 L428.5 635.3 L430.5 665.5 L431 688.1 L430.3 710.8 L428.6 733.4 L425.9 756.1 L421.1 786.3 L416.4 808.9 L410.2 831.5 L405.1 846.6 L398.9 861.7 L369.2 927.8
```

### Longitudinal: polpa (câmara + MV + D) dentro do dente, parede ≥ 0,8 mm

```
externo: contornos.json::longitudinal.dente · interno: contornos.json::longitudinal.polpa
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 26.9 px em (402, 834)
✗ 317 ponto(s) com parede < 32 px, na região x 116–436, y 742–860
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
```

### MD central: passa entre MV e ML; só o D aparece

```
externo: contornos.json::md-central.dente · interno: contornos.json::md-central.polpa
fora do externo: 0.04% da área · 0.9% do contorno
parede mínima: 0.0 px em (99, 896)
✗ 176 ponto(s) com parede < 32 px, na região x 94–142, y 823–896
· sai do externo na região x 93–98, y 886–897 (julgado abaixo pelo critério do snapshot)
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
parede mínima: 73.3 px em (384, 215)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-2: polpa2 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-2.dente1 · interno: contornos.json::trans-2.polpa2
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 75.6 px em (173, 276)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-2: polpa3 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-2.dente1 · interno: contornos.json::trans-2.polpa3
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 74.9 px em (384, 345)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-5,6: polpa1 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-5,6.dente1 · interno: contornos.json::trans-5,6.polpa1
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 33.5 px em (389, 217)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-5,6: polpa3 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-5,6.dente1 · interno: contornos.json::trans-5,6.polpa3
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 33.5 px em (389, 343)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-5,6: polpa2 dentro de dente2 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-5,6.dente2 · interno: contornos.json::trans-5,6.polpa2
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 40.3 px em (179, 277)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-8: polpa1 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-8.dente1 · interno: contornos.json::trans-8.polpa1
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 32.3 px em (397, 223)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-8: polpa3 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-8.dente1 · interno: contornos.json::trans-8.polpa3
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 32.3 px em (397, 337)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-8: polpa2 dentro de dente2 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-8.dente2 · interno: contornos.json::trans-8.polpa2
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 38.9 px em (159, 276)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-10,5: polpa1 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-10,5.dente1 · interno: contornos.json::trans-10,5.polpa1
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 27.9 px em (388, 232)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-10,5: polpa3 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-10,5.dente1 · interno: contornos.json::trans-10,5.polpa3
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 27.9 px em (388, 328)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-10,5: polpa2 dentro de dente2 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-10,5.dente2 · interno: contornos.json::trans-10,5.polpa2
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 36.8 px em (130, 275)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-12,5: polpa1 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-12,5.dente1 · interno: contornos.json::trans-12,5.polpa1
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 22.2 px em (377, 245)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-12,5: polpa3 dentro de dente1 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-12,5.dente1 · interno: contornos.json::trans-12,5.polpa3
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 22.2 px em (377, 315)
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
✓ dentro, com a parede pedida
```

### Transversal trans-12,5: polpa2 dentro de dente2 (parede ≥ 0,5 mm)

```
externo: contornos.json::trans-12,5.dente2 · interno: contornos.json::trans-12,5.polpa2
fora do externo: 0.00% da área · 0.0% do contorno
parede mínima: 3.7 px em (76, 277)
✗ 58 ponto(s) com parede < 20 px, na região x 76–90, y 267–285
✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
```
