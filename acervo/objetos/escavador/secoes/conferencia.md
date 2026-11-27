# Conferência automática · escavador

Gerado por `node acervo/objetos/escavador/conferir.mjs` em 2026-11-27 (qualidade ultra; preset "escavador" do gerador `instrumental-mao`). Mede a MALHA gerada.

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
| diametroColher | 1.5 | tabela: catálogo público de instrumental endodôntico de fabricante ("Endodontic Instrumentation", HF-656/1023, 2023): calcadores p. 7, escavadores p. 5 (colheres de 1, 1,5 e 2 mm) | OK |
| formaColher | "colher oval, profundidade 0,38·Ø, parede 0,11" | forma desenhada | OK |
| comprimentoMaximo | 178 | tabela: ISO 13397-4:1997, 4.2 (escavadores: comprimento total máx. 178 mm) — substituída pela ISO 23940:2021, não conferida | OK |
| haste | "longa, contra-ângulo de 75°" | forma desenhada | OK |

## Malha medida

422628 triângulos · 289 ms · caixa no referencial do modelo 18,7 × 156,7 × 6,3 mm (eixo do cabo = y)

| Medida | Malha | Faixa | Origem | |
|---|---|---|---|---|
| Ø do cabo (máximo, sobre o recartilhado) | 6,350 mm | 6,33 – 6,37 | tabela | OK |
| colher A: largura (Ø nominal) | 1,497 mm | 1,45 – 1,55 | tabela (catálogo) | OK |
| colher A: comprimento (da emenda à borda) | 1,620 mm | — | forma desenhada (oval 1,12 : 1) | — |
| colher B: largura (Ø nominal) | 1,497 mm | 1,45 – 1,55 | tabela (catálogo) | OK |
| colher B: comprimento (da emenda à borda) | 1,620 mm | — | forma desenhada (oval 1,12 : 1) | — |
| comprimento total | 156,692 mm | 130,00 – 178,00 | tabela: ISO 13397-4 (máx. 178 mm) | OK |

Todas as conferências passaram.
