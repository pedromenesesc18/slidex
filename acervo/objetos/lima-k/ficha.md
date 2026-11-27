# lima-k · lima tipo K manual (aço inoxidável)

**Nível:** piloto (medidas conferidas por QA automático sobre a malha; falta a conferência do autor).
**Arquivo:** `lima-k.js` — preset do mesmo gerador da lima de NiTi. Carregue, nesta ordem: `../../materiais/instrumentos.js` → `../lima-niti/lima-niti.js` → `lima-k.js` (`node acervo/ferramentas/usar.mjs <deck> lima-k` leva os dois e os materiais, nessa ordem).
**Licença:** MIT (código do Slidex). Procedural, sem malha de terceiros, sem marca.

![prévia](previa.png)

Prévias (ultra no SwiftShader, sem GPU; a qualidade real só aparece numa GPU): `previas/inteira.png`, `previas/ponta.png`, `previas/curvada.png`.

## O que mostra

- Parte ativa de **seção quadrada torcida** (aço inox polido), conicidade .02, ponta inativa de 75°.
- Haste lisa, **cabo plástico na cor ISO do tamanho** (estrias de empunhadura), cursor de silicone.
- As mesmas poses manuais da NiTi: `inteira`, `ponta`, `curvada` (no canal simulado), `fraturada`, `fragmento` (sem motor: lima manual).

## Medidas e fontes

| Medida | Valor (padrão 25/.02) | Origem |
|---|---|---|
| D0 | tamanho/100 = 0,25 mm | **ISO 3630-1** |
| Conicidade | 0,02 mm/mm | **ISO 3630-1** |
| D16 | D0 + 0,32 = 0,57 mm | **ISO 3630-1** |
| Parte ativa | 16 mm | **ISO 3630-1** |
| Comprimento | 21 / 25 / 31 mm | **ISO 3630-1** |
| Ângulo da ponta | 75° | **ISO 3630-1** (75° ± 15°) |
| Cor do cabo | código ISO pelo tamanho (25 = vermelho) | **ISO 3630-1** |
| Seção | quadrada (4 arestas) | forma desenhada (lima K torcida de seção quadrada) |
| Passo | 1,9 → 2,4 mm por volta por aresta (~2 arestas/mm na vista lateral) | forma desenhada |
| Cabo (Ø ~4,4 × 11 mm, 8 estrias), cursor (Ø 3,8 × 0,9) | — | forma desenhada |

## Conferências (automáticas)

Na mesma ferramenta da NiTi: `node acervo/objetos/lima-niti/conferir.mjs` → `../lima-niti/secoes/conferencia.md` (casos "K 25/.02" e "K 15/.02"): D0, D16 e conicidade batem com a norma (±0,01 mm), ponta 73–74°, 4 arestas, lima curvada inteira dentro do canal simulado (folga ~0,10 mm). Seção: `../lima-niti/secoes/secao-quadrada.png`.

## O que o autor deve conferir

1. Densidade das espiras (passo) e aparência da torção.
2. Forma e proporção do cabo plástico.
3. Se prefere a seção triangular para tamanhos maiores (opção `secao: 'triangular'`).

## API

```js
const k = SlidexAcervo.objetos['lima-k'].criar(THREE, { qualidade: 'ultra', tamanho: 15, comprimento: 21 });
k.pose('curvada'); onFrame((t, now, dt) => k.atualizar(dt));
```
Opções, âncoras, partes e `enquadramento(pose)`: as mesmas da `lima-niti` (ver `../lima-niti/ficha.md`).

## Cena de demonstração

Slide 3 do deck da família ("Lima K manual"): lima na diagonal girando devagar, rótulos presos ao cabo (cor ISO) e à parte ativa (16 mm).
