# Conferência automática · sonda-endodontica

Gerado por `node acervo/objetos/sonda-endodontica/conferir.mjs` em 2026-11-27 (qualidade ultra; preset "sonda-endodontica" do gerador `instrumental-mao`). Mede a MALHA gerada.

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
| comprimentoPontas | 16 | tabela: descrição do modelo DG16 em catálogos de distribuidores: sonda endodôntica dupla, as duas pontas com 16 mm, a 45° e a 70° | OK |
| angulos | [45,70] | tabela: descrição do modelo DG16 em catálogos de distribuidores: sonda endodôntica dupla, as duas pontas com 16 mm, a 45° e a 70° (lido como o desvio entre a ponta reta e o eixo do cabo — conferir) | OK |
| diametroPonta | {"d0_5":0.2,"d4":0.54,"d16":0.96} | forma desenhada | OK |

## Malha medida

306832 triângulos · 178 ms · caixa no referencial do modelo 29,3 × 145,8 × 6,3 mm (eixo do cabo = y)

| Medida | Malha | Faixa | Origem | |
|---|---|---|---|---|
| Ø do cabo (máximo, sobre o recartilhado) | 6,350 mm | 6,33 – 6,37 | tabela | OK |
| ponta A: ângulo entre a ponta reta e o eixo do cabo | 44,953 ° | 44,00 – 46,00 | tabela (DG16) | OK |
| ponta A: comprimento reto (da ponta ao começo da dobra) | 16,000 mm | 15,50 – 16,50 | tabela (DG16) | OK |
| ponta A: Ø a 0,5 / 4 mm da ponta | 0,200 / 0,540 mm | — | forma desenhada | — |
| ponta B: ângulo entre a ponta reta e o eixo do cabo | 69,953 ° | 69,00 – 71,00 | tabela (DG16) | OK |
| ponta B: comprimento reto (da ponta ao começo da dobra) | 16,000 mm | 15,50 – 16,50 | tabela (DG16) | OK |
| ponta B: Ø a 0,5 / 4 mm da ponta | 0,200 / 0,540 mm | — | forma desenhada | — |

## Encaixe no 36 com acesso (sonda endodôntica na entrada dos canais)

Hospedeiro: `dente-36` (gerador `objetos/dente/dente.js`), coordenadas do MODELO do dente (as dos canais: `dente.modelo.add(sonda.grupo)`). A ponta A (reta, 45°) alinhada à direção do canal na entrada (média do primeiro 1,5 mm da linha central `dente.canais[c].pontos`), a ponta 0,25 mm além de `pontos[0]` (a entrada). Camadas: **livre** = cavidade de acesso/fora (−∞) ou espaço do canal (distância à parede da polpa); **polpa** = espaço pulpar do dente intacto. Regras: nada da sonda em esmalte/dentina; ponta (0,5 mm) dentro do canal; ponta a ≤ 0,3 mm da entrada; folga do resto da sonda às paredes da cavidade ≥ 0,05 mm.

### Canal MV

Entrada (-1,70; -0,40; 1,25) · direção (-0,292; -0,943; 0,159) · ponta em (-1,77; -0,64; 1,29) · Ø do canal na entrada 1,08 mm · cabo para (-0.25; 1; 0.9)

| Regra | Pontos | Violações | Folga mínima / valor | |
|---|---|---|---|---|
| nada da sonda em esmalte/dentina | 9426 | 0 | 0.274 mm em (-1.60, -0.35, 1.23) | OK |
| ponta (0,5 mm) dentro do canal | 855 | 0 | 0.264 mm em (-1.56, -0.26, 1.21) | OK |
| ponta → entrada (pontos[0]) | — | — | 0.250 mm (entre 0 e 0.3) | OK |
| folga da haste às paredes da cavidade (fora do 1,2 mm da ponta) | 8172 | 0 | 0.453 mm em (-1.51, 0.57, 1.18) | OK |
| ponta (1 mm) junto da parede do orifício | 1140 | — | 0.264 mm (entre 0 e 0.6) em (-1.56, -0.26, 1.21) | OK |

Corte longitudinal pelo eixo da ponta: `encaixe-36-MV.png` (branco = sonda, vermelho = canal, bege = dentina/esmalte, preto = cavidade/fora). `scripts/geometria.py checar`: sonda dentro do espaço livre OK.

### Canal ML

Entrada (-1,63; -0,30; -1,13) · direção (-0,308; -0,928; -0,208) · ponta em (-1,70; -0,53; -1,18) · Ø do canal na entrada 1,23 mm · cabo para (-0.25; 1; 0.9)

| Regra | Pontos | Violações | Folga mínima / valor | |
|---|---|---|---|---|
| nada da sonda em esmalte/dentina | 9507 | 0 | 0.241 mm em (-1.58, -0.34, -1.11) | OK |
| ponta (0,5 mm) dentro do canal | 855 | 0 | 0.231 mm em (-1.53, -0.25, -1.08) | OK |
| ponta → entrada (pontos[0]) | — | — | 0.250 mm (entre 0 e 0.3) | OK |
| folga da haste às paredes da cavidade (fora do 1,2 mm da ponta) | 8253 | 0 | 0.553 mm em (-1.41, 0.66, -1.02) | OK |
| ponta (1 mm) junto da parede do orifício | 1140 | — | 0.231 mm (entre 0 e 0.6) em (-1.53, -0.25, -1.08) | OK |

Corte longitudinal pelo eixo da ponta: `encaixe-36-ML.png` (branco = sonda, vermelho = canal, bege = dentina/esmalte, preto = cavidade/fora). `scripts/geometria.py checar`: sonda dentro do espaço livre OK.

### Canal D

Entrada (1,67; -0,40; 0,01) · direção (0,284; -0,959; -0,010) · ponta em (1,74; -0,64; 0,00) · Ø do canal na entrada 1,72 mm · cabo para (0.3; 1; 0.9)

| Regra | Pontos | Violações | Folga mínima / valor | |
|---|---|---|---|---|
| nada da sonda em esmalte/dentina | 9287 | 0 | 0.408 mm em (1.57, -0.35, 0.01) | OK |
| ponta (0,5 mm) dentro do canal | 855 | 0 | 0.383 mm em (1.53, -0.25, 0.01) | OK |
| ponta → entrada (pontos[0]) | — | — | 0.250 mm (entre 0 e 0.3) | OK |
| folga da haste às paredes da cavidade (fora do 1,2 mm da ponta) | 8033 | 0 | 0.567 mm em (1.53, 0.58, 0.01) | OK |
| ponta (1 mm) junto da parede do orifício | 1140 | — | 0.373 mm (entre 0 e 0.6) em (1.49, -0.16, 0.01) | OK |

Corte longitudinal pelo eixo da ponta: `encaixe-36-D.png` (branco = sonda, vermelho = canal, bege = dentina/esmalte, preto = cavidade/fora). `scripts/geometria.py checar`: sonda dentro do espaço livre OK.

Todas as conferências passaram.
