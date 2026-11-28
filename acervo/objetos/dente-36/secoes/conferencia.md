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
