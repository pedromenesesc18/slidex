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
