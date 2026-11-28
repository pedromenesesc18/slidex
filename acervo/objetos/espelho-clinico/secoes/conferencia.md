# Conferência automática · espelho-clinico

Gerado por `node acervo/objetos/espelho-clinico/conferir.mjs` em 2026-11-28 (qualidade ultra; preset "espelho-clinico" do gerador `instrumental-mao`). Mede a MALHA gerada.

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
- desmontado: OK

## Medidas declaradas (origem de cada número)

| Medida | Valor | Origem | |
|---|---|---|---|
| caboDiametro | 6.35 | tabela: cabo de instrumento de mão de Ø ~¼" (6,35 mm): patente US 6.257.887 ("round or octagonal cross section of about 1/4 inch"); cabo largo de 10 mm: diâmetro testado em Dong et al., Applied Ergonomics 38 (2007) 525–531 | OK |
| caboComprimento | 118 | forma desenhada | OK |
| recartilhado | {"passo":0.9,"profundidade":0.18} | forma desenhada | OK |
| cabecaDiametro | 22 | tabela: ISO 9873:1998 (espelhos bucais e cabos), 4.1.1, 4.1.2, 4.3.1 e tabela 1 — texto da prévia pública; a edição vigente (ISO 9873:2019) não foi conferida (tamanho 4 = Ø 22 mm da caixa) | OK |
| superficieVisivel | 20 | tabela: ISO 9873:1998 (espelhos bucais e cabos), 4.1.1, 4.1.2, 4.3.1 e tabela 1 — texto da prévia pública; a edição vigente (ISO 9873:2019) não foi conferida (d2 ≥ d1 − 2,5 mm); o valor exato dentro do limite é forma desenhada | OK |
| bordaAbaixoDoVidro | 0.11 | tabela: ISO 9873:1998 (espelhos bucais e cabos), 4.1.1, 4.1.2, 4.3.1 e tabela 1 — texto da prévia pública; a edição vigente (ISO 9873:2019) não foi conferida, 4.3.1 (borda formada abaixo da superfície de visão); o degrau é forma desenhada | OK |
| rosca | "M2,5 × 0,45" | tabela: ISO 724 (rosca métrica M2,5 de passo normal: 0,45 mm), exigida na haste pela ISO 9873:1998, 4.1.2 | OK |
| comprimentoMaximo | 178 | tabela: ISO 9873:1998 (espelhos bucais e cabos), 4.1.1, 4.1.2, 4.3.1 e tabela 1 — texto da prévia pública; a edição vigente (ISO 9873:2019) não foi conferida, 4.1.1 (cabeça + cabo ≤ 178 mm) | OK |
| tipoSuperficie | "plana, refletora frontal" | tabela: ISO 9873:1998 (espelhos bucais e cabos), 4.1.1, 4.1.2, 4.3.1 e tabela 1 — texto da prévia pública; a edição vigente (ISO 9873:2019) não foi conferida, 3.6 e 3.7 (tipos previstos: plana/de aumento; refletora de face anterior/posterior); a escolha é do autor | OK |
| haste | {"forma":"reta, coplanar com a cabeça","visivel":25.1} | proporção das fotos de produto (haste ≈ 1,14 × Ø da cabeça, do colar à caixa; referencias.md) | OK |
| espessuraCaixa | 2.15 | forma desenhada | OK |

## Malha medida

253184 triângulos · 150 ms · caixa no referencial do modelo 6,3 × 167,3 × 22,0 mm (eixo do cabo = y)

| Medida | Malha | Faixa | Origem | |
|---|---|---|---|---|
| Ø do cabo (máximo, sobre o recartilhado) | 6,350 mm | 6,33 – 6,37 | tabela | OK |
| Ø da caixa (d1) | 21,989 mm | 21,95 – 22,05 | tabela: ISO 9873, tabela 1 | OK |
| Ø da superfície de visão (borda interna, d2) | 20,000 mm | 19,50 – 22,00 | tabela: ISO 9873 (d2 ≥ d1 − 2,5) | OK |
| borda formada abaixo da superfície de visão (degrau) | 0,115 mm | 0,01 – 0,50 | tabela: ISO 9873, 4.3.1 | OK |
| passo da rosca da haste | 0,449 mm | 0,44 – 0,46 | tabela: ISO 724 (M2,5) | OK |
| Ø maior da rosca | 2,500 mm | 2,45 – 2,50 | tabela: ISO 724 (M2,5) | OK |
| comprimento total (cabeça + cabo, montado) | 167,275 mm | 100,00 – 178,00 | tabela: ISO 9873, 4.1.1 (≤ 178) | OK |
| reflexo | real | — | render espelhado num alvo (1 render a mais por quadro) | — |

Todas as conferências passaram.
