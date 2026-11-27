# sonda-exploradora · sonda exploradora (dupla, pontas em foice)

**Nível:** piloto (QA automático sobre a malha passou em 2026-11-27; falta a conferência do autor — registre aqui quem e quando).
**Arquivo:** `sonda-exploradora.js` (script clássico, preset "sonda-exploradora" do gerador [`instrumental-mao`](../instrumental-mao/ficha.md); carregue `../../nucleo/nucleo.js`, `../../materiais/instrumentos.js` e `../instrumental-mao/instrumental-mao.js` antes).
**Licença:** MIT (código do Slidex). Procedural, sem malha de terceiros, sem marca nem logotipo.

![prévia](previa.png)

Prévias (ultra no SwiftShader, sem GPU — servem para conferir forma e composição; a nitidez real só aparece numa GPU): `previas/inteiro.png`, `previas/ponta.png`, `previas/pontaB.png`, `previas/uso.png`.

## O que mostra

- Sonda **dupla**: as duas pontas em **foice** (curva de 115° em raio 3,4 mm depois de uma dobra de 25°), espelhadas, afinando até uma **ponta aguda** (calota de 0,035 mm).
- Haste cônica de aço polido saindo da ponteira em trombeta do cabo recartilhado.

## Poses

| Pose | O que faz |
|---|---|
| `inteiro` | cabo na horizontal, giro lento |
| `ponta` / `pontaB` | a foice A / B de perto |
| `uso` | a ponta A para baixo, cabo para cima |

## Medidas e fontes (`medidas` no módulo)

| Medida | Valor | Origem |
|---|---|---|
| Forma das pontas (foice, 115°, raio 3,4) | — | **forma desenhada**: o "nº 5" de catálogo brasileiro não tem geometria publicada |
| Ø a 0,6 / 3 mm da ponta | 0,30 / 0,72 mm | forma desenhada |
| Comprimento total | 143,9 mm | forma desenhada (≤ 178) |
| Cabo | Ø 6,35 mm, recartilhado em losango (passo 0,9, 0,18 mm) | Ø: **patente US 6.257.887** (≈ ¼"); recartilhado e comprimento: forma desenhada |

"Forma desenhada" = valor escolhido para parecer certo, **não** número de aula: são os pontos que o autor deve conferir.

## Conferências feitas (automáticas)

`node acervo/objetos/sonda-exploradora/conferir.mjs` → `secoes/conferencia.md` (o trabalho está em `../instrumental-mao/conferencia.mjs`): API comum, todas as poses e enquadramentos, cada medida com origem e a **malha medida**:

- Ø do cabo 6,350 mm; Ø a 0,6 mm da ponta 0,300 mm (A e B); comprimento 143,9 mm.

## O que o autor deve conferir

1. **A forma da ponta**: foi desenhada sem medida de catálogo. Compare com a sonda nº 5 que você usa (curvatura, comprimento da foice, se as duas pontas são iguais/espelhadas).
2. Afinamento da ponta (Ø perto da ponta).

## API

```js
const s = SlidexAcervo.objetos['sonda-exploradora'].criar(THREE, { qualidade: 'ultra' });
s.pose('inteiro' | 'ponta' | 'pontaB' | 'uso');
s.apontar(ponto, direcao, { cabo, ponta: 'A' | 'B' });
s.ancoras.ponta / pontaB / curva / curvaB / haste / cabo / serrilha
```

Coordenadas e o resto da API: [ficha do gerador](../instrumental-mao/ficha.md).
