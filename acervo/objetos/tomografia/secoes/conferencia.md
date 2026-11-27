# tomografia · conferência (volume × campo do dente-36)

Gerado por `acervo/objetos/tomografia/conferir.mjs` em 2026-11-27. Voxel 0.3 mm, 100×103×57 = 0.59 M voxels (gerado em 1226 ms, Node).

## Cinza médio por tecido (0 ar … 1 esmalte)

| tecido | cinza |
|---|---|
| esmalte (cúspide ML, 0,6 mm para dentro) | 0.95 |
| dentina (coroa) | 0.80 |
| osso cortical (face vestibular) | 0.78 |
| osso trabecular (média de uma região 3×3×3 mm) | 0.51 |
| polpa (câmara) | 0.16 |
| lesão periapical | 0.14 |
| canal mandibular | 0.16 |
| ar (acima das coroas) | 0.00 |

✓ ordem: esmalte > dentina > osso trabecular > polpa > ar; cortical > trabecular; lesão e canal mandibular mais escuros que o trabecular

## Cortes do volume (scripts/geometria.py checar: canais dentro do dente, critério do snapshot)

### Coronal (x = −2,6 mm): raiz mesial com MV e ML

![coronal-raiz-mesial](coronal-raiz-mesial.png)

Dice polpa e canais (escuro no volume, < 0,4) × polpa do campo do 36, neste corte: **0.750** ✓ (≥ 0,7: os canais têm 1–3 voxels de 0,3 mm de largura — o volume parcial come a borda) · 1 contorno(s) de dente, 4 canal(is)

```
canal 1 dentro do dente 1: fora do externo: 0.00% da área · 0.0% do contorno · parede mínima: 56.0 px em (176, 352) · ✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
canal 2 dentro do dente 1: fora do externo: 0.00% da área · 0.0% do contorno · parede mínima: 54.1 px em (280, 367) · ✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
canal 3 dentro do dente 1: fora do externo: 0.00% da área · 0.0% do contorno · parede mínima: 34.6 px em (192, 527) · ✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
canal 4 dentro do dente 1: fora do externo: 0.00% da área · 0.0% do contorno · parede mínima: 33.2 px em (264, 527) · ✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
```

### Sagital (z = 0,66 mm): raízes mesial e distal

![sagital-mv-d](sagital-mv-d.png)

Dice polpa e canais (escuro no volume, < 0,4) × polpa do campo do 36, neste corte: **0.950** ✓ (≥ 0,7: os canais têm 1–3 voxels de 0,3 mm de largura — o volume parcial come a borda) · 1 contorno(s) de dente, 2 canal(is)

```
canal 1 dentro do dente 1: fora do externo: 0.00% da área · 0.0% do contorno · parede mínima: 32.0 px em (424, 352) · ✗ critério do snapshot (svg-geometry): o interno encostado na parede do externo: 3.4 px de um lado × 129 px do outro (2 cortes) — um canal/estrutura interna segue o eixo do contorno — derive-o do contorno externo (geometria.py interno)
  (informativo: plano fixo z = 0,66 corta o canal de raspão; no corte pelo eixo do canal o dente-36 passa)
canal 2 dentro do dente 1: fora do externo: 0.00% da área · 0.0% do contorno · parede mínima: 8.0 px em (312, 584) · ✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
```

### Axial (y = −8 mm): raízes com os canais

![axial-terco-medio](axial-terco-medio.png)

Dice polpa e canais (escuro no volume, < 0,4) × polpa do campo do 36, neste corte: **0.857** ✓ (≥ 0,7: os canais têm 1–3 voxels de 0,3 mm de largura — o volume parcial come a borda) · 2 contorno(s) de dente, 3 canal(is)

```
canal 1 dentro do dente 1: fora do externo: 0.00% da área · 0.0% do contorno · parede mínima: 24.0 px em (280, 184) · ✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
canal 2 dentro do dente 2: fora do externo: 0.00% da área · 0.0% do contorno · parede mínima: 24.0 px em (432, 224) · ✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
canal 3 dentro do dente 1: fora do externo: 0.00% da área · 0.0% do contorno · parede mínima: 24.0 px em (280, 264) · ✓ critério do snapshot: nada a apontar (é o que o svg-geometry vai dizer deste par)
```

**Tudo dentro do critério.**
