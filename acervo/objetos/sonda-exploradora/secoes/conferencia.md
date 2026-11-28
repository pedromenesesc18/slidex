# Conferência automática · sonda-exploradora

Gerado por `node acervo/objetos/sonda-exploradora/conferir.mjs` em 2026-11-28 (qualidade ultra; preset "sonda-exploradora" do gerador `instrumental-mao`). Mede a MALHA gerada.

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
| caboComprimento | 105.3 | medida da foto do autor (instrumento dele), escala pelo Ø do cabo (6,35 mm = 19 px; ±1 px ≈ ±5 %): cilindro 92,9 + cones 6,0/6,35 | OK |
| recartilhado | {"tipo":"estrias anelares","passo":1.07,"profundidade":0.14} | tipo e passo: medida da foto do autor (período de 3,2 px no espectro da faixa do cabo, escala pelo Ø do cabo); profundidade: forma desenhada | OK |
| caboCone | {"comprimento":6.2,"diametroBoca":2} | medida da foto do autor (instrumento dele), escala pelo Ø do cabo (6,35 mm = 19 px; ±1 px ≈ ±5 %) | OK |
| caboFaixaLisa | 3.5 | medida da foto do autor (instrumento dele), escala pelo Ø do cabo (6,35 mm = 19 px; ±1 px ≈ ±5 %) (faixa lisa com anel entre o cone e o recartilhado) | OK |
| pontaA | {"forma":"cajado","reto":10,"curva1":[37.5,3.25],"subida":8.9,"curva2":[-121.1,8],"final":3.85,"alturaTopo":7.7,"pontaAbaixoDoEixo":3.2,"abertura":22.3} | medida da foto do autor (instrumento dele), escala pelo Ø do cabo (6,35 mm = 19 px; ±1 px ≈ ±5 %); segmentos ajustados à linha central medida (erro RMS 0,13 mm) | OK |
| pontaB | {"forma":"angulada","reto":9.25,"curva1":[-21.8,1.8],"desce":7.4,"curva2":[60.3,1.8],"sobe":19,"curva3":[72.5,2],"final":1.6,"alturaPonta":13} | medida da foto do autor (instrumento dele), escala pelo Ø do cabo (6,35 mm = 19 px; ±1 px ≈ ±5 %); segmentos ajustados à linha central medida (erro RMS 0,12 mm) | OK |
| diametroHaste | 1.25 | medida da foto do autor (instrumento dele), escala pelo Ø do cabo (6,35 mm = 19 px; ±1 px ≈ ±5 %) (3–4 px: no limite da resolução) | OK |
| diametroPonta | {"d0,6":0.24,"d3":0.6} | forma desenhada (abaixo da resolução da foto) | OK |
| numeracao | "não confirmada" | pergunta ao autor (a foto não mostra a numeração com segurança) | OK |

## Malha medida

293616 triângulos · 126 ms · caixa no referencial do modelo 16,6 × 172,1 × 6,3 mm (eixo do cabo = y)

| Medida | Malha | Faixa | Origem | |
|---|---|---|---|---|
| Ø do cabo (máximo, sobre o recartilhado) | 6,350 mm | 6,33 – 6,37 | tabela | OK |
| ponta A: Ø a 0,6 mm da ponta | 0,239 mm | — | forma desenhada | — |
| ponta B: Ø a 0,6 mm da ponta | 0,240 mm | — | forma desenhada | — |
| comprimento total | 172,113 mm | 130,00 – 178,00 | limite de 178 mm (ISO 9873/ISO 13397-4, para conferir o porte) | OK |

Todas as conferências passaram.
