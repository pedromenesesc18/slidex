# Conferência automática · agulha-irrigacao

Gerado por `node acervo/objetos/agulha-irrigacao/conferir.mjs` em 2026-11-28 (preset "agulha-irrigacao" do gerador `cone-guta`; malha ultra). Mede a MALHA gerada, não os parâmetros.

## API comum e poses

- Campos: `grupo` OK · `partes` OK · `poses` OK · `pose` OK · `atualizar` OK · `materiais` OK · `ancoras` OK · `medidas` OK · `info` OK · `dispose` OK · `enquadramento` OK · `seguir` OK
- Poses (instantânea, animada e enquadramento): `inteiro` OK · `ponta` OK · `irrigando` OK
- Malha ultra: 433.428 triângulos (246 ms); padrão: 182.184.

## Medidas e origem

| Medida | Valor | Origem | |
|---|---|---|---|
| calibre | 30 G | tabela: ISO 9626:1991/Amd.1:2001, Tabela 2 (tubo de aço inox para agulhas) — conferir na edição vigente (ISO 9626:2016) | OK |
| diametroExterno | 0.309 | tabela: ISO 9626:1991/Amd.1:2001, Tabela 2 (tubo de aço inox para agulhas) — conferir na edição vigente (ISO 9626:2016) (0.298–0.320; malha no meio da faixa) | OK |
| diametroInterno | 0.148 | tabela: ISO 9626:1991/Amd.1:2001, Tabela 2 (tubo de aço inox para agulhas) — conferir na edição vigente (ISO 9626:2016) (mínimo 0.133, parede normal); +0,015 mm: forma desenhada | OK |
| corCanhao | #f0c419 | tabela: ISO 6009 (cor do canhão pelo calibre; familias.instrumentos.coresIsoAgulha) — conferir | OK |
| comprimento | 25.000 | forma desenhada (comprimento exposto da cânula) | OK |
| ponta | fechada (calota), uma janela lateral em fenda de pontas redondas, 0.6 mm × 0.148 mm, logo acima da calota | forma desenhada a partir das referências (referencias.md): fenda perto da ponta fechada, largura ~ Ø do lúmen | OK |
| canhao | Luer, 4 aletas, rosca de trava | forma desenhada | OK |
| seringa | desenhada (cilindro Ø 12,6 × 38 mm, sem graduação) | forma desenhada | OK |
| aquem | 2.500 | escolha de desenho: o valor que cabe no canal NÃO preparado do modelo (conferir.mjs); o X da aula é do autor | OK |

## A malha contra a tabela da norma

| Caso | Ø externo medido (ISO 9626) | Ø interno medido (mínimo ISO 9626) | Ponta | |
|---|---|---|---|---|
| 30 G, saída lateral (padrão) | 0.309 (0.298–0.320) OK | 0.148 (≥ 0.133) OK | fechada (calota até y = 0.000), lúmen cego a 0.12 mm, janela aberta (0 triângulos na fenda): fechada (calota), uma janela lateral em fenda de pontas redondas, 0.6 mm × 0.148 mm, logo acima da calota | OK |
| 30 G, ponta aberta | 0.309 (0.298–0.320) OK | 0.148 (≥ 0.133) OK | aberta (lúmen até y = 0.000, boca anelar) | OK |
| 27 G, saída lateral | 0.410 (0.400–0.420) OK | 0.199 (≥ 0.184) OK | fechada (calota até y = 0.000), lúmen cego a 0.18 mm, janela aberta (0 triângulos na fenda): fechada (calota), uma janela lateral em fenda de pontas redondas, 0.6 mm × 0.199 mm, logo acima da calota | OK |
| 27 G, ponta aberta, sem seringa | 0.410 (0.400–0.420) OK | 0.199 (≥ 0.184) OK | aberta (lúmen até y = 0.000, boca anelar) | OK |

- Fonte: ISO 9626:1991/Amd.1:2001, Tabela 2 (tubo de aço inox para agulhas) — conferir na edição vigente (ISO 9626:2016). Cor do canhão: ISO 6009 (tabela da família; conferir).

## No canal do dente-36 (`seguir`)

O 36 com a cavidade de acesso; a peça segue `dente.canais.<canal>` pelo trilho do núcleo; CT = comprimento do canal − 1 mm (escolha de desenho, a mesma da lima). O canal do modelo é o NATURAL (não preparado). Livre = cavidade/fora do dente ou espaço do canal.

Distância X da ponta da agulha ao CT em que ela **não prende** no canal não preparado do modelo (folga do envelope ≥ 0.05 mm até a parede), passo de 0,5 mm:

| Agulha | MV | ML | D | X que serve nos três |
|---|---|---|---|---|
| 30 G | 2.5 mm | 2.5 mm | 1 mm | 2.5 mm |
| 27 G | 4.5 mm | 4.5 mm | 2.5 mm | 4.5 mm |

**Escolha para as prévias e o deck: 30 G a 2.5 mm do CT** (o menor X da tabela que serve nos três canais). Preset: aquém = 2.5 mm OK. No canal preparado a agulha vai mais fundo: o X da aula é do autor.

Malha da escolha (ultra): todos os vértices visíveis abaixo de y = 9 mm (acima da face oclusal não há dente); a agulha não pode prender: folga ≥ 0,05 mm da parede (receita 2 do encaixe).

| Canal | CT / alvo da ponta | Profundidade × giro | Fora do espaço livre | Folga mínima na polpa | Ponta (1 mm) na polpa | Ponta → alvo |
|---|---|---|---|---|---|---|
| MV | 13.06 / 10.56 mm | 0 × 0 | 0/24657 OK | — (fora do dente) | — (acima da entrada) | — |
| MV | 13.06 / 10.56 mm | 0 × 2.1 | 0/24663 OK | — (fora do dente) | — (acima da entrada) | — |
| MV | 13.06 / 10.56 mm | 0.5 × 0 | 0/47705 OK | 0.172 mm | — (acima da entrada) | — |
| MV | 13.06 / 10.56 mm | 0.5 × 2.1 | 0/47706 OK | 0.172 mm | — (acima da entrada) | — |
| MV | 13.06 / 10.56 mm | 0.75 × 0 | 0/56915 OK | 0.160 mm | 23265/23265 OK | — |
| MV | 13.06 / 10.56 mm | 0.75 × 2.1 | 0/56915 OK | 0.160 mm | 23265/23265 OK | — |
| MV | 13.06 / 10.56 mm | 1 × 0 | 0/66126 OK | 0.060 mm | 23265/23265 OK | +0.000 mm OK |
| MV | 13.06 / 10.56 mm | 1 × 2.1 | 0/66127 OK | 0.060 mm | 23265/23265 OK | +0.000 mm OK |
| ML | 13.20 / 10.70 mm | 0 × 0 | 0/23436 OK | — (fora do dente) | — (acima da entrada) | — |
| ML | 13.20 / 10.70 mm | 0 × 2.1 | 0/23437 OK | — (fora do dente) | — (acima da entrada) | — |
| ML | 13.20 / 10.70 mm | 0.5 × 0 | 0/47531 OK | 0.186 mm | — (acima da entrada) | — |
| ML | 13.20 / 10.70 mm | 0.5 × 2.1 | 0/47531 OK | 0.186 mm | — (acima da entrada) | — |
| ML | 13.20 / 10.70 mm | 0.75 × 0 | 0/56806 OK | 0.161 mm | 23265/23265 OK | — |
| ML | 13.20 / 10.70 mm | 0.75 × 2.1 | 0/56805 OK | 0.161 mm | 23265/23265 OK | — |
| ML | 13.20 / 10.70 mm | 1 × 0 | 0/66080 OK | 0.060 mm | 23265/23265 OK | +0.000 mm OK |
| ML | 13.20 / 10.70 mm | 1 × 2.1 | 0/66079 OK | 0.060 mm | 23265/23265 OK | +0.000 mm OK |
| D | 12.04 / 9.54 mm | 0 × 0 | 0/23887 OK | — (fora do dente) | — (acima da entrada) | — |
| D | 12.04 / 9.54 mm | 0 × 2.1 | 0/23882 OK | — (fora do dente) | — (acima da entrada) | — |
| D | 12.04 / 9.54 mm | 0.5 × 0 | 0/46561 OK | 0.258 mm | — (acima da entrada) | — |
| D | 12.04 / 9.54 mm | 0.5 × 2.1 | 0/46560 OK | 0.258 mm | — (acima da entrada) | — |
| D | 12.04 / 9.54 mm | 0.75 × 0 | 0/55295 OK | 0.255 mm | 23265/23265 OK | — |
| D | 12.04 / 9.54 mm | 0.75 × 2.1 | 0/55294 OK | 0.255 mm | 23265/23265 OK | — |
| D | 12.04 / 9.54 mm | 1 × 0 | 0/64017 OK | 0.112 mm | 23265/23265 OK | +0.000 mm OK |
| D | 12.04 / 9.54 mm | 1 × 2.1 | 0/64015 OK | 0.112 mm | 23265/23265 OK | +0.000 mm OK |

- **Fora do espaço livre**: vértice em esmalte ou dentina ou a menos de 0,05 mm da parede (a agulha prenderia). Tem de ser 0. A ponta começa 9 mm acima da entrada (acima da face oclusal) e desce até o alvo.
- **Ponta → alvo**: s da âncora "ponta" no trilho − alvo (CT − 2.5 mm; tolerância ±0,1).

Cortes do envelope da peça e do canal (polpa do campo) com `scripts/geometria.py checar` (critério do snapshot), ponta no alvo:

| Canal | Corte | Peça dentro do canal | Critério do snapshot |
|---|---|---|---|
| MV | ponta | sim, folga 0.061 mm OK | nada a apontar OK |
| MV | meio | sim, folga 0.163 mm OK | nada a apontar OK |
| MV | longitudinal (abaixo da entrada) | sim, folga 0.062 mm OK | nada a apontar OK |
| ML | ponta | sim, folga 0.062 mm OK | nada a apontar OK |
| ML | meio | sim, folga 0.164 mm OK | nada a apontar OK |
| ML | longitudinal (abaixo da entrada) | sim, folga 0.062 mm OK | nada a apontar OK |
| D | ponta | sim, folga 0.113 mm OK | nada a apontar OK |
| D | meio | sim, folga 0.254 mm OK | nada a apontar OK |
| D | longitudinal (abaixo da entrada) | sim, folga 0.109 mm OK | nada a apontar OK |

Cortes para olhar: `secoes/canal-36-<canal>-ponta.png`, `-meio.png`, `-longitudinal.png` (peça em bege, polpa em vermelho, dentina em creme); contornos em `secoes/canal-36.json`.

## No canal PREPARADO do dente-36 (lima 25/.08 no CT)

O canal preparado do gerador de dente (`preparar('preparo')`: o canal natural ∪ o volume da lima 25/.08 com a ponta no CT = canal − 1 mm, folga de 0.01 mm no raio). Peça: **30 G a 2.5 mm do CT**. Livre = cavidade/fora do dente ou espaço do canal preparado, com 0.05 mm de folga (não prende).

| Canal | CT / alvo | Profundidade | Fora do espaço livre | Folga mínima no canal | Ponta (1 mm) no canal | Ponta → alvo |
|---|---|---|---|---|---|---|
| MV | 13.06 / 10.56 mm | 0.5 | 0/47705 OK | 0.455 mm | — | — |
| MV | 13.06 / 10.56 mm | 1 | 0/66126 OK | 0.080 mm | 23265/23265 OK | +0.000 mm OK |
| ML | 13.20 / 10.70 mm | 0.5 | 0/47531 OK | 0.455 mm | — | — |
| ML | 13.20 / 10.70 mm | 1 | 0/66080 OK | 0.080 mm | 23265/23265 OK | +0.000 mm OK |
| D | 12.04 / 9.54 mm | 0.5 | 0/46561 OK | 0.451 mm | — | — |
| D | 12.04 / 9.54 mm | 1 | 0/64017 OK | 0.112 mm | 23265/23265 OK | +0.000 mm OK |

Todas as conferências passaram.
