# canais-36-b2 · sistema de canais de um 36 real (micro-CT), 3 canais

**Nível:** externo (forma real de terceiros, escaneada; não procedural). **Origem:** `externo` — fica em `acervo/externos/`, separado do núcleo aberto.
**Arquivo:** `canais-36-b2.js` (script clássico: a máquina comum `externos/externo.js` + o campo de distância compactado + a config; precisa de `../../nucleo/nucleo.js` antes e usa `../../materiais/materiais.js`). Malhas pré-geradas: `canais-36-b2.padrao.malha.js`, `canais-36-b2.ultra.malha.js` (carregue antes do módulo).
**Licença:** CC BY 4.0 — Casper Jonker (University of Pretoria), "New classification system for complex root canal morphology first molars", https://doi.org/10.25403/UPresearchdata.25922332. **Alterado** (limpeza, campo de distância, suavização; veja [`LICENCA.md`](LICENCA.md)). Crédito obrigatório no slide.

![prévia](previa.png)

Prévias (ultra, SwiftShader): `previa.png` (inteiro), `previas/corte-longitudinal.png`, `previas/corte-transversal.png`. Paridade com o nosso 36 (mesma luz, câmera e preset): [`../comparacao-36/`](../comparacao-36/).

## De onde vem a forma

Micro-CT de **UM** primeiro molar inferior humano extraído (arquivo `B2_36.glb`, rotulado "Tooth 36" pelo autor, exportado de STL para GLB). No sistema de classificação proposto pelo autor do dado, é o arquivo "B2" (grupo B, tipo 2). Base da comparação com o nosso 36 ([`../COMPARACAO-36.md`](../COMPARACAO-36.md)): duas entradas mesiais e uma distal (unidas por istmo logo abaixo do assoalho), canais mesiais com ramificação apical.

**O dado é só a polpa** (câmara pulpar + canais): não tem coroa, raiz externa, dentina nem esmalte. Nada disso foi inventado: o objeto é a polpa, e o corte mostra a polpa cortada (tampa pintada só de polpa).

## Como é feito

1. Malha de origem limpa: 83,017 triângulos → 82,937 (1 componente(s) solto(s) tirado(s), 0.04% da área); 6 borda(s) aberta(s) e 79 aresta(s) não-manifold no original; aresta média 0.071 mm.
2. Em mm (escala ×1), centralizada; orientada por PCA (câmara para cima) e girada para o referencial do `dente-36` (x distal, y oclusal, z vestibular) pelo alinhamento do `comparar-36.mjs`. **Vestibular/lingual não é garantido**: pela polpa sozinha o alinhamento empata com o espelho.
3. Campo de distância com sinal numa grade de 0.05 mm (faixa ±0.8 mm, 8 bits), suavização gaussiana σ = 0.02 mm; interpolado por B-spline cúbica e malhado pelo núcleo do acervo (surface nets adaptativo, normais do gradiente). Ultra: passo 0,05 mm (196,236 triângulos); padrão: 0,08 mm (76,504).
4. **Fidelidade** (distância dos vértices da malha original até a superfície reconstruída): média 0.0033 mm, p95 0.0084 mm, máximo 0.495 mm.
5. Material `polpa` da biblioteca (e `polpaBrilho` na pose `acesa`); luz e render do acervo. Nenhuma cor/textura do arquivo.

## Medidas tiradas do dado (não de tabela)

| Medida | Valor |
|---|---|
| Caixa (x × y × z) | 9.83 × 17.69 × 4.73 mm |
| Altura da polpa (cornos → forame mais apical) | 17.0 mm (fatias de 0,5 mm) |
| Volume da polpa | 47.22 mm³ |
| Luzes (componentes) por fatia de 0,5 mm, da câmara ao ápice (no topo, cada corno conta como uma luz; no fim, sobra o canal mais longo) | 1 2 2 2 4 1 1 1 1 2 3 3 3 3 3 3 3 4 3 3 3 3 3 3 3 3 3 3 3 3 3 3 3 1 1 (máximo 4) |

Medidas finas (câmara, entradas, canais, divergência) do B2 contra o nosso 36: [`../COMPARACAO-36.md`](../COMPARACAO-36.md).

## Conferências feitas (automáticas)

- Cortes do campo: `secoes/*.png` (para olhar) + `secoes/contornos.json` (40 px/mm) e `secoes/conferencia.md` (`scripts/geometria.py eixo` no corte longitudinal). O `checar` (interno dentro do externo) não se aplica: não há contorno do dente.
- Relatório completo da importação: `importacao.json`.
- Deck de teste (dente-36 + os três itens externos): `snapshot` 0 erro / 0 aviso; `clickthrough` sem rede, normal e movimento reduzido; `bundle` + `clickthrough` do HTML único — todos verdes.

## O que o autor deve conferir

- Se a forma é plausível como 36 (é UM indivíduo — não é média).
- A orientação: mesial à esquerda olhando por vestibular (convenção do 36) foi estimada pelo alinhamento; **V/L pode estar trocado**.
- Ramos finos: o que é mais fino que a grade (0,05 mm) some (veja a fidelidade máxima).
- O crédito no slide (CC BY: autor, título, link, "alterado").

## API

A comum do acervo: `SlidexAcervo.objetos['canais-36-b2'].criar(THREE, { qualidade })` → `grupo`, `partes.polpa`, `poses` (`inteiro`, `corte-longitudinal`, `corte-transversal`, `acesa`), `pose(nome, { instantaneo, duracao })`, `atualizar(dt)`, `materiais`, `cortar(plano)`, `cortes`, `ancoras` (`topo`, `ponta1…`, `centro`: pontos do próprio dado), `esfera(pose)`, `enquadramento(pose)`, `medidas`, `info` (com `licenca`, `credito`, `fonte`), `dispose()`.
