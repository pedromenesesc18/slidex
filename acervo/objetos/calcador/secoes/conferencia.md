# Conferência automática · calcador

Gerado por `node acervo/objetos/calcador/conferir.mjs` em 2026-11-28 (qualidade ultra; preset "calcador" do gerador `instrumental-mao`). Mede a MALHA gerada.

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
| diametrosPonta | [0.5,0.75] | tabela: catálogo público de instrumental endodôntico de fabricante ("Endodontic Instrumentation", HF-656/1023, 2023): calcadores p. 7, escavadores p. 5 (pares 0,40/0,45 · 0,50/0,75 · 1,00/1,15 mm) | OK |
| comprimentoParteAtiva | 21 | tabela: catálogo público de instrumental endodôntico de fabricante ("Endodontic Instrumentation", HF-656/1023, 2023): calcadores p. 7, escavadores p. 5 ("21 mm" junto de cada par) | OK |
| conicidadeParteAtiva | 0.02 | forma desenhada | OK |
| anguloHaste | 25 | forma desenhada | OK |

## Malha medida

323744 triângulos · 119 ms · caixa no referencial do modelo 23,6 × 160,6 × 6,3 mm (eixo do cabo = y)

| Medida | Malha | Faixa | Origem | |
|---|---|---|---|---|
| Ø do cabo (máximo, sobre o recartilhado) | 6,350 mm | 6,33 – 6,37 | tabela | OK |
| ponta A: Ø da ponta (0,12 mm atrás da face) | 0,502 mm | 0,49 – 0,51 | tabela (catálogo) | OK |
| ponta A: face plana | 57 vértices no plano, Ø plano 0,500 mm | — | forma desenhada (bisel 0,030 mm) | OK |
| ponta A: Ø a 21 mm (fim da parte ativa) | 0,927 mm | — | forma desenhada (conicidade .02) | — |
| ponta A: desvio da parte ativa em relação ao cabo | 51,392 ° | 50,40 – 52,40 | desenho de catálogo (51,4°) | OK |
| ponta B: Ø da ponta (0,12 mm atrás da face) | 0,752 mm | 0,74 – 0,76 | tabela (catálogo) | OK |
| ponta B: face plana | 57 vértices no plano, Ø plano 0,750 mm | — | forma desenhada (bisel 0,045 mm) | OK |
| ponta B: Ø a 21 mm (fim da parte ativa) | 1,175 mm | — | forma desenhada (conicidade .02) | — |
| ponta B: desvio da parte ativa em relação ao cabo | 51,391 ° | 50,40 – 52,40 | desenho de catálogo (51,4°) | OK |
| comprimento total | 160,555 mm | 130,00 – 178,00 | limite de 178 mm (porte de instrumento de mão) | OK |

Todas as conferências passaram.
