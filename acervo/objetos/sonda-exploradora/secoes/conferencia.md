# Conferência automática · sonda-exploradora

Gerado por `node acervo/objetos/sonda-exploradora/conferir.mjs` em 2026-11-27 (qualidade ultra; preset "sonda-exploradora" do gerador `instrumental-mao`). Mede a MALHA gerada.

## API comum

| Campo | Presente |
|---|---|
| grupo | OK |
| partes | OK |
| poses | OK |
| pose | OK |
| atualizar | OK |
| materiais | OK |
| ancoras | OK |
| medidas | OK |
| info | OK |
| dispose | OK |
| enquadramento | OK |
| apontar | OK |

## Poses

- inteiro: OK
- ponta: OK
- uso: OK
- pontaB: OK

## Medidas declaradas (origem de cada número)

| Medida | Valor | Origem | |
|---|---|---|---|
| caboDiametro | 6.35 | tabela: cabo de instrumento de mão de Ø ~¼" (6,35 mm): patente US 6.257.887 ("round or octagonal cross section of about 1/4 inch"); cabo largo de 10 mm: diâmetro testado em Dong et al., Applied Ergonomics 38 (2007) 525–531 | OK |
| caboComprimento | 100 | forma desenhada | OK |
| recartilhado | {"passo":0.9,"profundidade":0.18} | forma desenhada | OK |
| pontas | "foice, 115° em raio 3,4 mm" | forma desenhada (nº 5 de catálogo brasileiro: geometria não publicada — conferir com o instrumento do autor) | OK |
| diametroPonta | {"d0,6":0.3,"d3":0.72} | forma desenhada | OK |

## Malha medida

309856 triângulos · 127 ms · caixa no referencial do modelo 21,3 × 143,9 × 6,3 mm (eixo do cabo = y)

| Medida | Malha | Faixa | Origem | |
|---|---|---|---|---|
| Ø do cabo (máximo, sobre o recartilhado) | 6,350 mm | 6,33 – 6,37 | tabela | OK |
| ponta A: Ø a 0,6 mm da ponta | 0,300 mm | — | forma desenhada | — |
| ponta B: Ø a 0,6 mm da ponta | 0,300 mm | — | forma desenhada | — |
| comprimento total | 143,933 mm | 130,00 – 178,00 | limite de 178 mm (ISO 9873/ISO 13397-4, para conferir o porte) | OK |

Todas as conferências passaram.
