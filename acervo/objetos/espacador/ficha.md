# espacador · espaçador digital (condensação lateral)

**Nível:** piloto (QA automático passou; falta a conferência do autor).
**Arquivo:** `espacador.js` (arquivo fino: preset `espacador` do gerador `../cone-guta/cone-guta.js`; precisa de `../../materiais/instrumentos.js`).
**Licença:** MIT (código do Slidex). Procedural, sem marca. **Referências:** [`referencias.md`](referencias.md).

![prévia](previa.png)

Prévias (ultra, SwiftShader): `previa.png` (inteiro), `previas/ponta.png`, `previas/canal-36-MV.png` (25/.02 no MV do 36, a 1 mm do CT).

## O que mostra

- **Parte de trabalho** lisa, de seção circular, **ponta aguda** (ogiva fina), conicidade .02 da ISO 3630-3 nos 16 mm; colo cônico até o cabo; aço inox polido (`material: 'niti'` opcional).
- **Cabo** digital em barril, pontas arredondadas, colar curto, **sulcos em anel**, na cor ISO do tamanho (sem número na textura: rótulo é HTML).
- Segue o canal pelo trilho até `aquem` mm do CT (padrão 1 mm: escolha de desenho).

## Poses

`inteiro` (girando), `ponta`. No canal: `e.seguir(dente.canais.MV, { profundidade: 0, acima: 9 })` e `e.pose({ profundidade: 1 })`.

## Medidas e fontes

| Medida | Valor (padrão 25) | Origem |
|---|---|---|
| d1 (ref.) / d2 (3 mm) / d3 (16 mm) | 0,25 / 0,31 / 0,57 mm, ±0,02 | **ISO 3630-3:2015**, Tabela 2 (010–045) |
| Conicidade | .02 | **ISO 3630-3:2015**, Tabela 2 (d1→d3 em 16 mm) |
| Parte de trabalho | 16 mm (mínimo, tipo 1) | **ISO 3630-3:2015**, 6.2.3.1 |
| Ponta | aguda | definição de espaçador (**ISO 3630-3**, 3.3); perfil: forma desenhada |
| Cor do cabo | pelo tamanho | **ISO 3630-3** Tabela 2 = `coresIsoLima` |
| Comprimento ponta → cabo | 25 mm | forma desenhada (a norma deixa ao fabricante; comerciais: 21 e 25 mm — Premier) |
| Cabo | 9 mm, barril com 6 sulcos em anel | forma desenhada (fotos Premier/Mani) |
| Material | aço inox (ou NiTi) | forma desenhada (a norma deixa ao fabricante) |
| Aquém do CT | 1 mm | escolha de desenho (o autor define) |

A ISO 3630-3:2015 foi **retirada em 2021** (substituída pela ISO 3630-3:2021, não consultada): conferir a tabela.

## Conferências (automáticas)

`node acervo/objetos/espacador/conferir.mjs` → `secoes/conferencia.md` (todas passaram):

- Malha × Tabela 2 (15, 25, 40, 45; 25 NiTi): d2, d3 e d1 projetado ±0,002 mm.

> **Raízes do 36 ajustadas em 2026-11-28** (canais mais curvos): as folgas da tabela do canal NATURAL abaixo mudaram alguns centésimos; os números atuais estão em `secoes/conferencia.md` (a escolha não mudou: a mesma do canal natural, conferida de novo).

- Cabe / não cabe no canal NÃO preparado do 36 (ponta a 1 mm do CT):

| Espaçador | MV | ML | D | Sem encostar |
|---|---|---|---|---|
| 15 | 0,109 | 0,109 | 0,160 | sim |
| 20 | 0,082 | 0,083 | 0,135 | sim |
| **25 (escolhido)** | **0,056** | **0,057** | **0,110** | **sim** |
| 30 | 0,030 | 0,030 | 0,085 | não |
| 35 | 0,004 | 0,004 | 0,060 | não |
| 40 · 45 | −0,020 · −0,045 | −0,020 · −0,044 | 0,036 · 0,012 | não |

- 25/.02 em MV, ML e D: 0 vértices em esmalte/dentina (parte de trabalho, colo e cabo), ponta na polpa, ponta a 1,000 mm do CT; cortes com `geometria.py`: nada a apontar.
- **Limitação**: no canal NÃO preparado do modelo o espaçador e o cone de guta **não cabem juntos** (no deck de teste o cone sai de cena no passo do espaçador). Num canal preparado o autor decide.
- **No canal PREPARADO** (lima 25/.08 no CT; decisão do autor de 2026-11-28 para lima e cone): o mesmo espaçador 25 (.02) a 1 mm do CT cabe com folga (conferido em MV, ML e D com ≥ 0,05 mm da parede: `conferir.mjs`, seção "No canal PREPARADO"). Com o cone 25/.08 casado, que enche o preparo, não sobra espaço ao lado dele: na cena `obturacao` o espaçador é um passo à parte (o cone sai de cena) — se a aula usa condensação lateral com cone casado é decisão do autor.

## O que o autor deve conferir

1. ISO 3630-3:2021 (edição vigente); perfil da ponta; comprimento e cabo (proporção das fotos).
2. Aquém do CT (1 mm) e o tamanho (25: cabe no canal natural e no preparado pela 25/.08).

## API

```js
const e = SlidexAcervo.objetos['espacador'].criar(THREE, { qualidade: 'ultra', tamanho: 25, material: 'aco' | 'niti', comprimento: 25 });
dente.modelo.add(e.grupo); e.seguir(dente.canais.MV, { profundidade: 0, acima: 9, aquem: 1 }); e.pose({ profundidade: 1 });
e.ancoras.ponta / d3 / d16 / cabo   // o resto: ../cone-guta/ficha.md
```
