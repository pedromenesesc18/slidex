# arco-young · arco de Young (porta-lençol em U)

**Nível:** piloto (forma desenhada sobre a foto do material; falta a conferência do autor).
**Arquivo:** `arco-young.js` (script clássico; precisa de `../../nucleo/nucleo.js`; usa `../../materiais/isolamento.js` se carregado).
**Licença:** MIT (código do Slidex). Nenhuma malha de terceiros.

![prévia](previa.png)

Prévias (ultra forçado no SwiftShader, sem GPU): `previas/sozinho.png` (metal, o padrão), `previas/plastico.png`, `previas/prendendo.png` (com o lençol no 36, preso nos pinos), `previas/pinos.png`.

## O que mostra

- U com cantos arredondados, **levemente curvo** (as laterais descem, como os arcos que acompanham o rosto).
- **Pinos** na borda de fora, inclinados 12° para cima: 3 na barra, 3 em cada lado.
- **Metal** (padrão: aço inox, fio redondo Ø 3 mm, polido) ou **plástico** (náilon branco, barra chata 7 × 3,6 mm com bisel): `material: 'metal' | 'plastico'` (`'aco'` continua aceito como sinônimo de metal).
- `pinosDaBorda`: o ponto da borda do lençol em cada pino, para `lencol.prender(fn, { pinos })` (a borda prende só nos pinos e cede em catenária entre eles).
- `borda(xb, zb, lado)`: para onde vai cada ponto da borda do lençol (a linha dos pinos); a borda da abertura do U fica solta.

## Medidas

| Medida | Valor | Origem |
|---|---|---|
| Largura × altura (eixo da barra) | 104 × 104 mm (112 com a barra) | forma desenhada: o lençol de 127 mm chega aos pinos |
| Material padrão | metal (aço inox) | **fonte:** orientação do autor (2026-11-27): o arco de Young clássico é metálico, em U, com pinos; o de plástico existe, mas o arco de plástico típico é o de Ostby |
| Barra | metal: fio Ø 3 mm · plástico: 7 × 3,6 mm | forma desenhada sobre a foto |
| Pinos | 9, ~4,5 mm | forma desenhada sobre a foto |
| Curvatura (flecha das laterais) | 7 mm (opção) | forma desenhada |

Nenhuma medida de norma ou catálogo foi usada: **conferir com o arco do autor** (inclusive a espessura do fio do arco de metal).

## Poses

`sozinho` (inclinado, girando) · `prendendo` (no plano, parado; o lençol usa `borda`).

## O que o autor deve conferir

1. Tamanho do U e posição/quantidade dos pinos.
2. Se o arco que ele usa é curvo, e quanto.

## API

```js
const a = SlidexAcervo.objetos['arco-young'].criar(THREE, { qualidade, material: 'metal' | 'plastico', curvatura: 7 });   // metal é o padrão
a.pose('sozinho' | 'prendendo', { instantaneo, duracao });
lencol.prender((xb, zb) => a.borda(xb, zb, 127), { pinos: a.pinosDaBorda });   // em coordenadas do arco
```

Coordenadas: mm; arco no plano y = 0 (antes da curvatura), centro do U na origem, barra em +z, abertura em −z.
