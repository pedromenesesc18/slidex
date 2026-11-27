# arco-ostby · arco de Ostby (porta-lençol circular)

**Nível:** piloto (forma desenhada sobre a foto do material; falta a conferência do autor).
**Arquivo:** `arco-ostby.js` (script clássico; precisa de `../../nucleo/nucleo.js`; usa `../../materiais/isolamento.js` se carregado).
**Licença:** MIT (código do Slidex). Nenhuma malha de terceiros.

![prévia](previa.png)

Prévias (ultra forçado no SwiftShader, sem GPU): `previas/sozinho.png`, `previas/prendendo.png` (com o lençol no 36).

## O que mostra

- Anel **fechado**, chato, quase circular (os lados entre as pontas levemente achatados), com bisel.
- **Dez pontas** para fora, onde o lençol é preso.
- **Plástico translúcido** (transmissão: radiolúcido).

## Medidas

| Medida | Valor | Origem |
|---|---|---|
| Diâmetro externo | ~100 mm (~110 com as pontas) | forma desenhada (o lençol de 127 mm cobre o anel) |
| Banda | 5,5 × 2,4 mm | forma desenhada sobre a foto |
| Pontas | 10, ~6 mm | forma desenhada sobre a foto |

Nenhuma medida de norma ou catálogo: **conferir com o arco do autor**.

## Poses

`sozinho` (inclinado, girando) · `prendendo` (no plano; o lençol usa `borda` e `pinosDaBorda`: presa só nas pontas, os cantos do lençol caem por cima do anel).

## API

```js
const a = SlidexAcervo.objetos['arco-ostby'].criar(THREE, { qualidade });
a.pose('sozinho' | 'prendendo');
lencol.prender((xb, zb) => a.borda(xb, zb, 127), { pinos: a.pinosDaBorda });   // presa nas 10 pontas; entre elas, catenária
```
