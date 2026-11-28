# Conferência automática · agulha-irrigacao

Gerado por `node acervo/objetos/agulha-irrigacao/conferir.mjs` em 2026-11-27 (preset "agulha-irrigacao" do gerador `cone-guta`; malha ultra). Mede a MALHA gerada, não os parâmetros.

## API comum e poses

- Campos: `grupo` OK · `partes` OK · `poses` OK · `pose` OK · `atualizar` OK · `materiais` OK · `ancoras` OK · `medidas` OK · `info` OK · `dispose` OK · `enquadramento` OK · `seguir` OK
- Poses (instantânea, animada e enquadramento): `inteiro` OK · `ponta` OK · `irrigando` OK
- Malha ultra: 433.428 triângulos (268 ms); padrão: 182.184.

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
| 30 G | 2.5 mm | 2.5 mm | 0.5 mm | 2.5 mm |
| 27 G | 4.5 mm | 4.5 mm | 2 mm | 4.5 mm |

**Escolha para as prévias e o deck: 30 G a 2.5 mm do CT** (o menor X da tabela que serve nos três canais). Preset: aquém = 2.5 mm OK. No canal preparado a agulha vai mais fundo: o X da aula é do autor.

Malha da escolha (ultra): todos os vértices visíveis abaixo de y = 9 mm (acima da face oclusal não há dente); a agulha não pode prender: folga ≥ 0,05 mm da parede (receita 2 do encaixe).

| Canal | CT / alvo da ponta | Profundidade × giro | Fora do espaço livre | Folga mínima na polpa | Ponta (1 mm) na polpa | Ponta → alvo |
|---|---|---|---|---|---|---|
| MV | 12.96 / 10.46 mm | 0 × 0 | 0/23492 OK | — (fora do dente) | — (acima da entrada) | — |
| MV | 12.96 / 10.46 mm | 0 × 2.1 | 0/23495 OK | — (fora do dente) | — (acima da entrada) | — |
| MV | 12.96 / 10.46 mm | 0.5 × 0 | 0/47319 OK | 0.190 mm | — (acima da entrada) | — |
| MV | 12.96 / 10.46 mm | 0.5 × 2.1 | 0/47321 OK | 0.190 mm | — (acima da entrada) | — |
| MV | 12.96 / 10.46 mm | 0.75 × 0 | 0/56483 OK | 0.161 mm | 23265/23265 OK | — |
| MV | 12.96 / 10.46 mm | 0.75 × 2.1 | 0/56484 OK | 0.161 mm | 23265/23265 OK | — |
| MV | 12.96 / 10.46 mm | 1 × 0 | 0/65641 OK | 0.061 mm | 23265/23265 OK | +0.000 mm OK |
| MV | 12.96 / 10.46 mm | 1 × 2.1 | 0/65643 OK | 0.061 mm | 23265/23265 OK | +0.000 mm OK |
| ML | 13.10 / 10.60 mm | 0 × 0 | 0/22425 OK | — (fora do dente) | — (acima da entrada) | — |
| ML | 13.10 / 10.60 mm | 0 × 2.1 | 0/22422 OK | — (fora do dente) | — (acima da entrada) | — |
| ML | 13.10 / 10.60 mm | 0.5 × 0 | 0/47194 OK | 0.200 mm | — (acima da entrada) | — |
| ML | 13.10 / 10.60 mm | 0.5 × 2.1 | 0/47194 OK | 0.200 mm | — (acima da entrada) | — |
| ML | 13.10 / 10.60 mm | 0.75 × 0 | 0/56419 OK | 0.162 mm | 23265/23265 OK | — |
| ML | 13.10 / 10.60 mm | 0.75 × 2.1 | 0/56419 OK | 0.162 mm | 23265/23265 OK | — |
| ML | 13.10 / 10.60 mm | 1 × 0 | 0/65641 OK | 0.061 mm | 23265/23265 OK | -0.000 mm OK |
| ML | 13.10 / 10.60 mm | 1 × 2.1 | 0/65639 OK | 0.061 mm | 23265/23265 OK | -0.000 mm OK |
| D | 11.75 / 9.25 mm | 0 × 0 | 0/22728 OK | — (fora do dente) | — (acima da entrada) | — |
| D | 11.75 / 9.25 mm | 0 × 2.1 | 0/22727 OK | — (fora do dente) | — (acima da entrada) | — |
| D | 11.75 / 9.25 mm | 0.5 × 0 | 0/45997 OK | 0.279 mm | — (acima da entrada) | — |
| D | 11.75 / 9.25 mm | 0.5 × 2.1 | 0/45994 OK | 0.279 mm | — (acima da entrada) | — |
| D | 11.75 / 9.25 mm | 0.75 × 0 | 0/54587 OK | 0.261 mm | 23265/23265 OK | — |
| D | 11.75 / 9.25 mm | 0.75 × 2.1 | 0/54586 OK | 0.261 mm | 23265/23265 OK | — |
| D | 11.75 / 9.25 mm | 1 × 0 | 0/63179 OK | 0.124 mm | 23265/23265 OK | +0.000 mm OK |
| D | 11.75 / 9.25 mm | 1 × 2.1 | 0/63176 OK | 0.124 mm | 23265/23265 OK | +0.000 mm OK |

- **Fora do espaço livre**: vértice em esmalte ou dentina ou a menos de 0,05 mm da parede (a agulha prenderia). Tem de ser 0. A ponta começa 9 mm acima da entrada (acima da face oclusal) e desce até o alvo.
- **Ponta → alvo**: s da âncora "ponta" no trilho − alvo (CT − 2.5 mm; tolerância ±0,1).

Cortes do envelope da peça e do canal (polpa do campo) com `scripts/geometria.py checar` (critério do snapshot), ponta no alvo:

| Canal | Corte | Peça dentro do canal | Critério do snapshot |
|---|---|---|---|
| MV | ponta | sim, folga 0.062 mm OK | nada a apontar OK |
| MV | meio | sim, folga 0.164 mm OK | nada a apontar OK |
| MV | longitudinal (abaixo da entrada) | sim, folga 0.063 mm OK | nada a apontar OK |
| ML | ponta | sim, folga 0.062 mm OK | nada a apontar OK |
| ML | meio | sim, folga 0.165 mm OK | nada a apontar OK |
| ML | longitudinal (abaixo da entrada) | sim, folga 0.064 mm OK | nada a apontar OK |
| D | ponta | sim, folga 0.128 mm OK | nada a apontar OK |
| D | meio | sim, folga 0.257 mm OK | nada a apontar OK |
| D | longitudinal (abaixo da entrada) | sim, folga 0.124 mm OK | nada a apontar OK |

Cortes para olhar: `secoes/canal-36-<canal>-ponta.png`, `-meio.png`, `-longitudinal.png` (peça em bege, polpa em vermelho, dentina em creme); contornos em `secoes/canal-36.json`.

Todas as conferências passaram.
