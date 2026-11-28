# sonda-exploradora · sonda exploradora dupla (cajado + angulada), conforme a referência do autor

**Nível:** piloto (forma medida na foto do instrumento do autor; QA automático sobre a malha passou em 2026-11-27; falta a conferência do autor — registre aqui quem e quando).
**Arquivo:** `sonda-exploradora.js` (script clássico, preset "sonda-exploradora" do gerador [`instrumental-mao`](../instrumental-mao/ficha.md); carregue `../../nucleo/nucleo.js`, `../../materiais/instrumentos.js` e `../instrumental-mao/instrumental-mao.js` antes).
**Licença:** MIT (código do Slidex). Procedural, sem malha de terceiros, **sem gravação, marca nem logotipo** (a foto de referência tem gravação no cabo: não foi reproduzida). A foto **não** está no repositório; só as medidas tiradas dela. Referências: [`referencias.md`](referencias.md).

![prévia](previa.png)

Prévias (ultra no SwiftShader, sem GPU — forma e composição; a nitidez real só numa GPU): `previas/inteiro.png`, `previas/ponta.png` (o cajado), `previas/pontaB.png` (a angulada), `previas/uso.png`.

## O que mostra

- Sonda exploradora **dupla com pontas diferentes**, como a do autor:
  - **A — cajado**: a haste sai reta do cone, sobe, passa por cima num arco aberto e desce, terminando com a ponta para baixo (abaixo da linha do eixo);
  - **B — angulada**: a haste desce um pouco, dobra para cima numa reta longa e a ponta final vira para cima, de volta para o lado do cabo.
- **Cabo** cilíndrico com **estrias anelares** finas em toda a parte central, **faixas lisas com anel** perto das pontas e **cones** retos nas extremidades. Aço acetinado no cabo, polido na haste.

## Poses

| Pose | O que faz |
|---|---|
| `inteiro` | cabo na horizontal, giro lento |
| `ponta` / `pontaB` | o cajado / a angulada de perto |
| `uso` | o cajado para baixo, cabo para cima |

## Medidas e fontes (`medidas` no módulo)

**Medida da foto do autor (instrumento dele), escala pelo Ø do cabo** (6,35 mm = 19 px → 0,334 mm/px; ±1 px ≈ ±5 %). A linha central de cada ponta foi traçada na foto (distância geodésica a partir do cone) e um modelo de segmentos (reto / curva / reto…) foi ajustado a ela por mínimos quadrados: erro RMS **0,13 mm** (cajado) e **0,12 mm** (angulada). A foto é de perfil; a perspectiva da lente não é conhecida (as proporções valem para o plano da foto).

| Medida | Valor | Origem |
|---|---|---|
| Comprimento total (ponta a ponta) | 173,1 mm (malha: 172,1) | medida da foto do autor |
| Cabo: cilindro / cones / total | 92,9 / 6,0 e 6,35 (modelo: 6,2) / 105,3 mm | medida da foto do autor |
| Cabo: boca do cone | Ø 2,0 mm | medida da foto do autor |
| Cabo: faixa lisa (com anel) entre o cone e as estrias | 3,5 mm | medida da foto do autor |
| Haste na saída do cone | Ø ~1,25 mm | medida da foto do autor (3–4 px: no limite da resolução) |
| **A (cajado)**: reto do cone | 10,0 mm | medida da foto do autor |
| A: 1ª dobra (sobe) | 37,5°, raio 3,25 mm | medida da foto do autor |
| A: subida reta | 8,9 mm | medida da foto do autor |
| A: arco do cajado (passa por cima e desce) | 121,1°, raio 8,0 mm | medida da foto do autor |
| A: reto final até a ponta | 3,85 mm, a 83,6° da horizontal (para baixo, levemente para fora) | medida da foto do autor |
| A: topo do cajado / ponta abaixo do eixo / abertura (ponta → começo da subida) | 7,7 / 3,2 / 22,3 mm | medida da foto do autor |
| A: comprimento da haste (cone → ponta) | 41,8 mm | medida da foto do autor |
| **B (angulada)**: reto do cone | 9,25 mm | medida da foto do autor |
| B: 1ª dobra (desce) | 21,8°, raio 1,8 mm | medida da foto do autor |
| B: trecho descendente | 7,4 mm | medida da foto do autor |
| B: 2ª dobra (sobe) | 60,3°, raio 1,8 mm → reta a 38,5° da horizontal | medida da foto do autor |
| B: reta ascendente | 19,0 mm | medida da foto do autor |
| B: dobra da ponta | 72,5°, raio 2,0 mm → ponta a 111° (para cima e de volta para o cabo) | medida da foto do autor |
| B: reto final até a ponta | 1,6 mm | medida da foto do autor |
| B: altura da ponta acima do eixo / comprimento da haste | 13,0 / 42,4 mm | medida da foto do autor |
| Ø do cabo | 6,35 mm | **patente US 6.257.887** (≈ ¼") — é a régua da foto |
| Afinamento da ponta (Ø a 0,6 mm da ponta 0,24; a 3 mm 0,6) | — | **forma desenhada** (abaixo da resolução da foto) |
| Estrias do cabo: anelares, passo 1,07 mm | — | **medida da foto do autor** (período de 3,2 px no espectro da faixa do cabo) |
| Profundidade das estrias (0,14 mm) | — | forma desenhada |
| Profundidade do anel liso | 0,3 mm | forma desenhada |

## Conferências feitas (automáticas)

`node acervo/objetos/sonda-exploradora/conferir.mjs` → `secoes/conferencia.md`: API comum, poses e enquadramentos, cada medida com origem (todas "medida da foto do autor", "tabela" ou "forma desenhada"), e a malha: Ø do cabo 6,350 mm; Ø a 0,6 mm da ponta 0,239 (A) e 0,240 (B); comprimento 172,1 mm.
Comparação lado a lado com a foto, mesma escala (mm/px) e orientação (gerada fora do repositório, para o autor ver): o cajado, a angulada, os cones e as faixas lisas coincidem; diferença de ~1 mm no comprimento total (borrão da foto nas pontas finas). A ampliação mostrou que o cabo da foto tem estrias anelares (não losango): corrigido.

## O que o autor deve conferir

1. ~~Numeração~~ — **conferido pelo autor em 2026-11-28:** é a sonda exploradora **nº 5** (dupla: cajado #23 + angulada #17).
2. ~~Ponta final da angulada~~ — **conferido pelo autor em 2026-11-28:** vira para cima e de volta para o cabo (111°), como na foto.
3. O afinamento da ponta e a profundidade das estrias do cabo (forma desenhada).

## API

```js
const s = SlidexAcervo.objetos['sonda-exploradora'].criar(THREE, { qualidade: 'ultra' });
s.pose('inteiro' | 'ponta' | 'pontaB' | 'uso');
s.apontar(ponto, direcao, { cabo, ponta: 'A' | 'B' });
s.ancoras.ponta (cajado) / pontaB (angulada) / curva / subida / curvaB / subidaB / cotoveloB / haste / cabo / serrilha
```

Coordenadas e o resto da API: [ficha do gerador](../instrumental-mao/ficha.md).

## Decisões do autor

- 2026-11-28: a forma segue a foto do instrumento do autor; numeração nº 5 e ponta angulada a 111° confirmadas ("1 e 2, certos").
