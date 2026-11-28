# agulha-irrigacao · agulha de irrigação endodôntica (saída lateral ou ponta aberta)

**Nível:** piloto (QA automático passou; falta a conferência do autor).
**Arquivo:** `agulha-irrigacao.js` (arquivo fino: preset `agulha-irrigacao` do gerador `../cone-guta/cone-guta.js`; precisa de `../../materiais/instrumentos.js`).
**Licença:** MIT (código do Slidex). Procedural, sem marca. **Referências:** [`referencias.md`](referencias.md).

![prévia](previa.png)

Prévias (ultra, SwiftShader): `previa.png` (com a seringa), `previas/ponta.png` (janela lateral), `previas/irrigando.png` (jato lateral), `previas/canal-36-MV.png` (30 G no MV do 36 a 2,5 mm do CT).

## O que mostra

- **Cânula oca** de aço (tubo externo + lúmen), pela ISO 9626; ponta **fechada** (calota) com **janela lateral** em fenda de pontas redondas logo acima da calota (paredes da fenda em aresta viva), ou **aberta** (corte reto, boca anelar); `janelas: 2` = costas com costas.
- **Canhão Luer** (plástico translúcido na cor ISO 6009 do calibre; aletas e orelhas de rosca) e **seringa** transparente opcional (cilindro, aletas, êmbolo com borracha, líquido).
- **Jato** de irrigante (`fluxo`, pose `irrigando`): da janela para o lado e caindo; da ponta aberta, para a frente. Listras correm pelo jato. Escondido quando a agulha segue um canal (no canal, o líquido é a `obturacao` com `conteudo: 'irrigante'`).
- Segue o canal pelo trilho (a cânula curva; canhão e seringa vão retos) até **X mm do CT** (`aquem`).

## Poses

`inteiro`, `ponta` (janela virada para a câmera do `ver.html`), `irrigando` (jato + êmbolo avança 6 mm, desenhado).

## Medidas e fontes

| Medida | Valor (padrão 30 G) | Origem |
|---|---|---|
| Ø externo | 0,309 mm (faixa 0,298–0,320; 27 G: 0,400–0,420 → 0,410) | **ISO 9626** (Amd.1:2001, Tabela 2) — conferir na ISO 9626:2016 |
| Ø interno | 0,148 mm (mínimo 0,133 parede normal; 27 G: 0,184 → 0,199) | **ISO 9626**; +0,015 mm: forma desenhada |
| Cor do canhão | 30 G amarelo, 27 G cinza | **ISO 6009** (tabela da família); 30 G amarelo **confirmado pelo autor em 2026-11-28** |
| Comprimento exposto | 25 mm | forma desenhada (comerciais: 25 mm Vista Apex, 27 mm Dentsply) |
| Janela | 0,6 mm × Ø do lúmen, a 1,15·raio da ponta | forma desenhada a partir de Merete et al. 2025 (Fig. 2) |
| Canhão, seringa, jato | — | forma desenhada |
| X (aquém do CT) | **2,5 mm** | escolha de desenho: o menor X em que a 30 G **não prende** (folga ≥ 0,05 mm) nos três canais do modelo NÃO preparado (abaixo) |

## Conferências (automáticas)

`node acervo/objetos/agulha-irrigacao/conferir.mjs` → `secoes/conferencia.md` (todas passaram):

- Malha × ISO 9626: Ø externo dentro da faixa e Ø interno ≥ mínimo em 30 G e 27 G (lateral e aberta); janela aberta (0 triângulos na fenda), lúmen cego atrás da janela; ponta aberta com o lúmen até a boca.

> **Raízes do 36 ajustadas em 2026-11-28** (canais mais curvos): as folgas da tabela do canal NATURAL abaixo mudaram alguns centésimos; os números atuais estão em `secoes/conferencia.md` (a escolha não mudou: a mesma do canal natural, conferida de novo).

- **X em que a agulha não prende** no canal NÃO preparado (passo 0,5 mm):

| Agulha | MV | ML | D | Serve nos três |
|---|---|---|---|---|
| 30 G | 2,5 mm | 2,5 mm | 0,5 mm | **2,5 mm (escolhido)** |
| 27 G | 4,5 mm | 4,5 mm | 2 mm | 4,5 mm |

- 30 G a 2,5 mm do CT em MV, ML e D, dois giros: 0 vértices em esmalte/dentina ou a menos de 0,05 mm da parede (folga mínima 0,061 mm no MV/ML, 0,124 no D), ponta na polpa, **ponta → CT − 2,5 mm** = 0,000 mm; cortes com `geometria.py`: nada a apontar.
- **No canal PREPARADO** (lima 25/.08 no CT; cena `obturacao`): a mesma 30 G a 2,5 mm do CT (decisão do autor) não prende — folga ≥ 0,05 mm da parede em MV, ML e D, ponta a 2,5 mm do CT (`conferir.mjs`, seção "No canal PREPARADO").
- Fonte recomendada por literatura (aberta a 2–3 mm, lateral a 1 mm do CT, Merete et al.) **não** foi usada: o X da aula é do autor.

## O que o autor deve conferir

1. ISO 9626:2016 (edição vigente). (Cor do canhão: amarelo no 30 G, decisão do autor em 2026-11-28.)
2. Janela (posição, tamanho, uma ou duas), comprimento da cânula, canhão e seringa.
3. X da aula (2,5 mm é o que cabe no canal NÃO preparado e é o que a cena usa também no canal preparado pela 25/.08; num canal preparado a agulha poderia ir mais fundo: o X é do autor).

## API

```js
const a = SlidexAcervo.objetos['agulha-irrigacao'].criar(THREE, { qualidade: 'ultra', calibre: 30 | 27, parede: 'normal' | 'fina', ponta: 'lateral' | 'aberta', janelas: 1 | 2, janela: 0.6, comprimento: 25, seringa: true, jato: 6 });
a.pose('irrigando');
dente.modelo.add(a.grupo); a.seguir(dente.canais.MV, { profundidade: 0, acima: 9, aquem: 2.5 }); a.pose({ profundidade: 1 });
a.ancoras.ponta / janela / canhao   // o resto: ../cone-guta/ficha.md
```
