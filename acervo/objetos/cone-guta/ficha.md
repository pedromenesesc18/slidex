# cone-guta · cone de guta-percha (padronizado ISO, conicidade maior, acessório) — e o gerador da família obturação

**Nível:** piloto (medidas da malha conferidas por QA automático contra a norma; encaixe nos canais MV, ML e D do 36 conferido; falta a conferência do autor).
**Arquivo:** `cone-guta.js` (script clássico; precisa de `../../materiais/instrumentos.js`; usa a guta-percha de `../../materiais/materiais.js`; `seguir` precisa de `../../nucleo/nucleo.js`, o trilho). É também o **gerador** (`gerar(THREE, opts, preset)`) de `cone-papel`, `espacador` e `agulha-irrigacao` (arquivos finos, como a lima-k da lima-niti).
**Licença:** MIT (código do Slidex). Forma procedural, sem malha de terceiros, sem marca.
**Referências do produto:** [`referencias.md`](referencias.md) (o que cada foto/norma mudou no modelo).

![prévia](previa.png)

Prévias (ultra, SwiftShader — servem para forma e composição): `previa.png` (topo com a faixa de cor), `previas/inteiro.png`, `previas/ponta.png`, `previas/canal-36-MV.png` (20/.02 no canal MV do 36, ponta no CT).

## O que mostra

- **Cone** de revolução com o diâmetro da ISO 6877: d(y) = D + conicidade·y (y = mm da ponta), conicidade uniforme nos primeiros 16 mm; .02 (padronizado), maior (.04, .06 — valor do fabricante) ou **acessório M** (d3/d16 da ANSI/ADA 57).
- **Ponta arredondada** ("bullet": calota elíptica emendada sem degrau) e **topo arredondado** com a **faixa de cor ISO** do tamanho (2,2 mm).
- Guta-percha da biblioteca com a cor puxada para o laranja-salmão das fotos (`corGuta`).
- **Segue qualquer canal** pelo trilho do núcleo (o mesmo caminho da lima no mesmo canal): a ponta vai de `acima` mm sobre a entrada até o CT.

## Poses

| Pose | O que faz |
|---|---|
| `inteiro` | cone de pé, girando devagar (vitrine) |
| `ponta` | enquadramento fechado na ponta |
| `topo` | enquadramento no topo e na faixa de cor |

No canal: `cone.seguir(dente.canais.MV, { profundidade: 0, acima: 9, recuo: 1 })` e `cone.pose({ profundidade: 1 }, { duracaoEntrada: 2.5 })`.

## Medidas e fontes (`medidas` no módulo)

| Medida | Valor (padrão 25/.02) | Origem |
|---|---|---|
| Tamanho = D × 100 | 25 → D 0,25 mm | **ISO 6877:2021**, 3.3 e Tabela 1 |
| d3 / d16 | 0,31 / 0,57 mm (Tabela 1, 008–140) | **ISO 6877:2021**, Tabela 1 |
| Conicidade | .02 (padronizado); maior = valor do fabricante (uniforme nos 16 mm) | **ISO 6877:2021**, 3.5/3.6, 4.3.2/4.3.3 |
| Tolerância | ±0,05 mm (008–025), ±0,07 mm (030–140) em d16 — do produto; a malha fica no nominal | **ISO 6877:2021**, 4.3 |
| Comprimento | 28 mm | **ISO 6877:2021**, 4.2 (≥ 28 mm, salvo indicação do fabricante); fabricante: 28 ± 1 (DiaDent) |
| Cor | pelo tamanho (15 branco, 20 amarelo, 25 vermelho, 30 azul, 35 verde, 40 preto…) | **ISO 3630-1** (tabela da família `coresIsoLima`) = coluna de cor da ISO 7551:2023 Tabela 1; a ISO 6877 manda a cor pela ponta |
| Acessório M | d3 0,40 · d16 1,10 mm (±0,05) → D 0,238, conicidade 0,0538 | **ANSI/ADA nº 57**, item 3.2.4, citada em *Research, Society and Development* 11(16), 2022 — **fonte secundária: conferir** |
| Forma da ponta | calota elíptica de comprimento R0 | forma desenhada (a norma deixa ao fabricante; as fotos mostram ponta arredondada) |
| Depois dos 16 mm | .02 continua; conicidade maior vira cilindro de Ø d16 | forma desenhada |
| Faixa de cor | 2,2 mm no topo, tinta 0,006 mm | forma desenhada (posição confirmada pelas fotos) |
| Cor da guta | #e2683a | forma desenhada a partir das fotos (varia por fabricante) |

Edição: a ISO 6877:2021 foi consultada pela amostra pública (cláusulas 1–4.3 e Tabela 1). **Há a ISO 6877:2025**, não consultada além do sumário — o autor deve conferir se a tabela mudou.

## Conferências feitas (automáticas)

`node acervo/objetos/cone-guta/conferir.mjs` → `secoes/conferencia.md` (todas passaram):

- **Malha × Tabela 1**: d3 e d16 medidos nos anéis da malha batem com a tabela (±0,002 mm) em 15, 25, 40, 80/.02, 25/.04, 25/.06 e acessório M; D projetado (d3 − 3·conicidade) = D; comprimento 28,00 mm; ponta fecha em 0.
- **Cabe / não cabe no canal NÃO preparado do 36** (folga mínima do envelope até a parede, ponta no CT = canal − 1 mm; negativo = entra na dentina):

| Cone | MV | ML | D | Cabe | Sem encostar (≥ 0,05) |
|---|---|---|---|---|---|
| 15/.02 | 0,082 | 0,082 | 0,108 | sim | sim |
| 15/.04 | 0,064 | 0,063 | 0,107 | sim | sim |
| **20/.02 (escolhido)** | **0,055** | **0,055** | **0,083** | **sim** | **sim** |
| 20/.04 | 0,037 | 0,037 | 0,082 | sim | não |
| 25/.02 | 0,027 | 0,027 | 0,057 | sim | não |
| 25/.04 · 25/.06 | −0,015 · −0,134 | −0,003 · −0,122 | 0,056 · −0,005 | não | não |
| 30/.02 | 0,000 | 0,000 | 0,033 | no limite | não |
| 35 e 40 (todas) | negativas | negativas | — | não | não |

  Escolha das prévias e do deck: **20/.02**, o maior que cabe nos três sem encostar (abaixo de 0,05 mm o critério do snapshot aponta "encostado", como na lima 20/.04). Num canal preparado cabe mais: o tamanho da aula é do autor.
- **20/.02 seguindo MV, ML e D** (ultra, profundidades 0–1): 0 vértices em esmalte/dentina; ponta (1 mm) dentro da polpa; **ponta no CT** (−0,000 mm). Cortes perpendiculares (ponta, meio) e longitudinal com `scripts/geometria.py checar`: cone dentro do canal, **critério do snapshot: nada a apontar** em todos.

## O que o autor deve conferir

1. A **ISO 6877:2025** (edição nova): Tabela 1, tolerâncias, comprimento.
2. Acessório **M** (ANSI/ADA 57 via fonte secundária) e se quer outros acessórios (XF…XL não têm medida aberta: não modelados).
3. Forma da ponta (calota) e do topo; comprimento da faixa de cor; cor da guta.
4. O cone que a aula usa (20/.02 foi escolhido porque cabe no canal NÃO preparado do modelo) e o CT (canal − 1 mm é escolha de desenho).

## API

```js
const cone = SlidexAcervo.objetos['cone-guta'].criar(THREE, {
  qualidade: 'ultra' | 'padrao', tamanho: 25, conicidade: 0.02, acessorio: 'M', comprimento: 28,
  marca: 'topo' | 'nenhuma', marcaComp: 2.2, corGuta: '#e2683a', diametroMax,
});
cone.pose('inteiro' | 'ponta' | 'topo');
dente.modelo.add(cone.grupo);
cone.seguir(dente.canais.MV, { profundidade: 0, acima: 9, recuo: 1 /* ou ct */, aquem: 0, retoAte: 0.6 });  // → { comprimento, ct, alvo, aquem, recuo, acima }
cone.pose({ profundidade: 1 }, { duracaoEntrada: 2.5 });
cone.seguindo  // { trilho, ct, alvo, sPonta, … } · cone.referencial(s) · cone.internos.raio(y)
cone.ancoras.ponta / d3 / d16 / topo · cone.medidas · cone.info · cone.dispose()
// gerador: SlidexAcervo.objetos['cone-guta'].gerar(THREE, opts, 'cone-guta' | 'cone-papel' | 'espacador' | 'agulha-irrigacao')
// tabelas: .normas (ISO 6877, 7551, 3630-3, 9626, ANSI/ADA 57) · .tabela02 (D, d3, d16 de 008 a 140)
```
