# calcador · calcador vertical (plugger) duplo de ponta plana

**Nível:** piloto (QA automático sobre a malha passou em 2026-11-27; falta a conferência do autor — registre aqui quem e quando).
**Arquivo:** `calcador.js` (script clássico, preset "calcador" do gerador [`instrumental-mao`](../instrumental-mao/ficha.md); carregue `../../nucleo/nucleo.js`, `../../materiais/instrumentos.js` e `../instrumental-mao/instrumental-mao.js` antes).
**Licença:** MIT (código do Slidex). Procedural, sem malha de terceiros, sem marca nem logotipo. Referências reais do produto (fotos e desenhos de catálogo, o que mediram e o que mudaram no modelo): [`referencias.md`](referencias.md).

![prévia](previa.png)

Prévias (ultra no SwiftShader, sem GPU — servem para conferir forma e composição; a nitidez real só aparece numa GPU): `previas/inteiro.png`, `previas/ponta.png`, `previas/pontaB.png`, `previas/uso.png`.

## O que mostra

- **Calcador vertical** duplo: parte ativa **reta de 21 mm** com **ponta plana** (face plana com bisel de 0,03–0,045 mm na borda), conicidade leve; haste em baioneta pelo desenho do catálogo: desvia 22,1° por 13,8 mm e a parte ativa volta, ficando a **51,4°** do eixo do cabo; as pontas dobram para lados opostos.
- **Pares de diâmetro** de catálogo (`opts.par`): `fino` 0,40/0,45 · `medio` 0,50/0,75 (padrão) · `grosso` 1,00/1,15 mm, ou `[a, b]`.
- (O espaçador de mão não foi feito aqui: o espaçador do acervo é o da família obturação, `espacador`.)

## Poses

| Pose | O que faz |
|---|---|
| `inteiro` | cabo na horizontal, giro lento |
| `ponta` / `pontaB` | a ponta plana A / B de perto |
| `uso` | a ponta A para baixo, cabo para cima |

## Medidas e fontes (`medidas` no módulo)

| Medida | Valor | Origem |
|---|---|---|
| Ø da ponta (pares) | 0,40/0,45 · 0,50/0,75 · 1,00/1,15 mm | **catálogo público de fabricante** ("Endodontic Instrumentation", HF-656/1023, 2023, p. 7) |
| Comprimento da parte ativa | 21 mm | **idem** ("21 mm" junto de cada par; lido como comprimento útil — conferir) |
| Conicidade da parte ativa | .02 (Ø +0,42 mm em 21 mm) | forma desenhada |
| Bisel da face plana | 0,06·Ø (máx. 0,045 mm) | forma desenhada |
| Haste: 2,1 mm reto, desvio de 22,1° por 13,8 mm, dobra de 73,5° → parte ativa a 51,4° do eixo | — | **desenho de catálogo de fabricante** (p. A935, par 5/7; escala 0,262 mm/px; ver referencias.md) |
| Marcas de profundidade | — (não modeladas) | o catálogo não as descreve; se o instrumento do autor tem anéis a cada 5 mm, é opção a criar |
| Cabo | Ø 6,35 mm, recartilhado em losango (passo 0,9, 0,18 mm) | Ø: **patente US 6.257.887** (≈ ¼"); recartilhado e comprimento: forma desenhada |

"Forma desenhada" = valor escolhido para parecer certo, **não** número de aula: são os pontos que o autor deve conferir.

## Conferências feitas (automáticas)

`node acervo/objetos/calcador/conferir.mjs` → `secoes/conferencia.md` (o trabalho está em `../instrumental-mao/conferencia.mjs`): API comum, todas as poses e enquadramentos, cada medida com origem e a **malha medida**:

- Ø do cabo 6,350 mm; Ø a 0,12 mm da face: 0,502 (A) e 0,752 (B) mm no par médio; face plana com 57 vértices no plano; Ø a 21 mm 0,927 / 1,175 mm; desvio da parte ativa 51,4°; comprimento 160,6 mm.

## O que o autor deve conferir

1. Os pares de diâmetro e o significado de "21 mm" no catálogo; se os calcadores que você usa têm marcas de profundidade.
2. Conicidade (desenhada) e a forma da haste (do desenho do catálogo do par 5/7; os outros pares podem diferir).

## API

```js
const c = SlidexAcervo.objetos['calcador'].criar(THREE, { qualidade: 'ultra', par: 'fino' | 'medio' | 'grosso' | [0.5, 0.75] });
c.pose('inteiro' | 'ponta' | 'pontaB' | 'uso');
c.apontar(ponto, direcao, { cabo, ponta: 'A' | 'B' });   // a face plana encosta no ponto
c.extra.par   // [a, b] usados
```

Coordenadas e o resto da API: [ficha do gerador](../instrumental-mao/ficha.md).
