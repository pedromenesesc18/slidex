# escavador · escavador endodôntico de haste longa (colher)

**Nível:** piloto (QA automático sobre a malha passou em 2026-11-27; falta a conferência do autor — registre aqui quem e quando).
**Arquivo:** `escavador.js` (script clássico, preset "escavador" do gerador [`instrumental-mao`](../instrumental-mao/ficha.md); carregue `../../nucleo/nucleo.js`, `../../materiais/instrumentos.js` e `../instrumental-mao/instrumental-mao.js` antes).
**Licença:** MIT (código do Slidex). Procedural, sem malha de terceiros, sem marca nem logotipo. Referências reais do produto (fotos e desenhos de catálogo, o que mediram e o que mudaram no modelo): [`referencias.md`](referencias.md).

![prévia](previa.png)

Prévias (ultra no SwiftShader, sem GPU — servem para conferir forma e composição; a nitidez real só aparece numa GPU): `previas/inteiro.png`, `previas/ponta.png`, `previas/pontaB.png`, `previas/uso.png`.

## O que mostra

- **Colher** oval nas duas pontas (Ø 1 / 1,5 / 2 mm, `opts.diametro`), com **borda cortante** em volta e dorso arredondado, por campo de distância (núcleo).
- **Haste longa** em S pelo desenho do catálogo: reto, desvio de 21,4°, curva larga de volta e **haste terminal de 12,7 mm a 53,8° do eixo** com a colher na ponta (para alcançar o assoalho da câmara).

## Poses

| Pose | O que faz |
|---|---|
| `inteiro` | cabo na horizontal, giro lento |
| `ponta` / `pontaB` | a colher A / B de perto |
| `uso` | a colher A para baixo, cabo para cima |

## Medidas e fontes (`medidas` no módulo)

| Medida | Valor | Origem |
|---|---|---|
| Ø da colher | 1,5 mm (opções 1 e 2) | **catálogo público de fabricante** ("Endodontic Instrumentation", HF-656/1023, 2023, p. 5: colheres de 1, 1,5 e 2 mm) |
| Comprimento total | 163,3 mm | **ISO 13397-4:1997, 4.2**: ≤ 178 mm (o valor resulta do cabo desenhado + hastes do desenho de catálogo) |
| Forma da colher (oval 1,12 : 1, profundidade 0,38·Ø, parede 0,11 mm) | — | forma desenhada |
| Haste: reto 10,9 mm, desvio 21,4° por 7,6 mm, curva de 75,2° (raio 4,1), terminal 12,7 mm a 53,8° | — | **desenho de catálogo de fabricante** (p. A930, 32L; escala 0,262 mm/px); outro distribuidor: terminal de 15 mm a 50° (ver referencias.md) |
| Cabo | Ø 6,35 mm, recartilhado em losango (passo 0,9, 0,18 mm) | Ø: **patente US 6.257.887** (≈ ¼"); recartilhado e comprimento: forma desenhada |

"Forma desenhada" = valor escolhido para parecer certo, **não** número de aula: são os pontos que o autor deve conferir.

## Conferências feitas (automáticas)

`node acervo/objetos/escavador/conferir.mjs` → `secoes/conferencia.md` (o trabalho está em `../instrumental-mao/conferencia.mjs`): API comum, todas as poses e enquadramentos, cada medida com origem e a **malha medida**:

- Ø do cabo 6,350 mm; largura da colher 1,497 mm (A e B); comprimento da colher 1,62 mm; comprimento total 163,3 mm.

## O que o autor deve conferir

1. A forma da colher (oval/redonda, profundidade) contra o escavador que você usa; a haste segue o desenho do 32L do catálogo.
2. Se a ISO 23940:2021 (que substituiu a ISO 13397-4) traz medidas para escavadores de colher.

## API

```js
const e = SlidexAcervo.objetos['escavador'].criar(THREE, { qualidade: 'ultra', diametro: 1 | 1.5 | 2 });
e.pose('inteiro' | 'ponta' | 'pontaB' | 'uso');
e.ancoras.ponta (borda da frente da colher) / pontaB / cotovelo / haste
```

Coordenadas e o resto da API: [ficha do gerador](../instrumental-mao/ficha.md).
