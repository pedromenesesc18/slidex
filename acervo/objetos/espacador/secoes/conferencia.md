# Conferência automática · espacador

Gerado por `node acervo/objetos/espacador/conferir.mjs` em 2026-11-28 (preset "espacador" do gerador `cone-guta`; malha ultra). Mede a MALHA gerada, não os parâmetros.

## API comum e poses

- Campos: `grupo` OK · `partes` OK · `poses` OK · `pose` OK · `atualizar` OK · `materiais` OK · `ancoras` OK · `medidas` OK · `info` OK · `dispose` OK · `enquadramento` OK · `seguir` OK
- Poses (instantânea, animada e enquadramento): `inteiro` OK · `ponta` OK
- Malha ultra: 159.040 triângulos (100 ms); padrão: 53.984.

## Medidas e origem

| Medida | Valor | Origem | |
|---|---|---|---|
| tamanho | 25.000 | tabela: ISO 3630-3:2015 (Dentistry — Endodontic instruments — Part 3: Compactors: pluggers and spreaders), 3.3, 6.2 e Tabela 2 | OK |
| D | 0.250 | tabela: ISO 3630-3:2015 (Dentistry — Endodontic instruments — Part 3: Compactors: pluggers and spreaders), 3.3, 6.2 e Tabela 2 (tamanho = D × 100) | OK |
| conicidade | 0.020 | tabela: ISO 3630-3:2015 (Dentistry — Endodontic instruments — Part 3: Compactors: pluggers and spreaders), 3.3, 6.2 e Tabela 2 (padronizado .02) | OK |
| d3 | 0.310 | tabela: ISO 3630-3:2015 (Dentistry — Endodontic instruments — Part 3: Compactors: pluggers and spreaders), 3.3, 6.2 e Tabela 2 (d3 = 0.31) | OK |
| d16 | 0.570 | tabela: ISO 3630-3:2015 (Dentistry — Endodontic instruments — Part 3: Compactors: pluggers and spreaders), 3.3, 6.2 e Tabela 2 (d16 = 0.57) | OK |
| ponta | aguda (comprimento 0.450 mm) | ponta aguda: definição de espaçador (ISO 3630-3, 3.3); o perfil é forma desenhada | OK |
| corIso | #d22b2b | tabela: ISO 3630-1 (familias.instrumentos.coresIsoLima) = coluna de cor da ISO 3630-3 Tabela 2 | OK |
| parteTrabalho | 16.000 | tabela: ISO 3630-3:2015 (Dentistry — Endodontic instruments — Part 3: Compactors: pluggers and spreaders), 3.3, 6.2 e Tabela 2 (tipo 1: mínimo 16 mm) | OK |
| comprimento | 25.000 | forma desenhada (ponta → cabo; a norma deixa o comprimento ao fabricante) | OK |
| cabo | 9 mm, plástico na cor ISO | forma desenhada | OK |
| material | aço inoxidável | forma desenhada (a norma deixa o material ao fabricante; ISO 3630-1) | OK |
| aquem | 1.000 | escolha de desenho (o autor define) | OK |

## A malha contra a tabela da norma

| Caso | d2 (3 mm) medido (tabela) | d3 (16 mm) medido (tabela) | Conicidade medida (3→16 mm) | d1 projetado (tabela) | Comprimento | Ponta |
|---|---|---|---|---|---|---|
| 15 | 0.210 (0.210) OK | 0.470 (0.470) OK | 0.0200 | 0.150 (0.150) OK | 25.60 mm OK | fecha em 0 OK |
| 25 (padrão) | 0.310 (0.310) OK | 0.570 (0.570) OK | 0.0200 | 0.250 (0.250) OK | 25.60 mm OK | fecha em 0 OK |
| 40 | 0.460 (0.460) OK | 0.720 (0.720) OK | 0.0200 | 0.400 (0.400) OK | 25.60 mm OK | fecha em 0 OK |
| 45 | 0.510 (0.510) OK | 0.770 (0.770) OK | 0.0200 | 0.450 (0.450) OK | 25.60 mm OK | fecha em 0 OK |
| 25 NiTi | 0.310 (0.310) OK | 0.570 (0.570) OK | 0.0200 | 0.250 (0.250) OK | 25.60 mm OK | fecha em 0 OK |

- Diâmetros pelo raio de cada anel da revolução (peça reta), interpolado em y; tolerância de 0,002 mm entre a malha e o número da tabela. A tolerância da norma (±0,02 mm em d2 e d3) é do produto: a malha fica no valor nominal.
- d1 projetado = d3 − 3 × conicidade (a ISO 3630-3 dá d1 como referência): a ponta arredondada/aguda fica dentro do cone projetado.
- Comprimento: ponta → entrada no cabo (+0,6 mm dentro do cabo): forma desenhada; parte de trabalho ≥ 16 mm (ISO 3630-3, tipo 1) — a conicidade .02 vai até 16 mm.

## No canal do dente-36 (`seguir`)

O 36 com a cavidade de acesso; a peça segue `dente.canais.<canal>` pelo trilho do núcleo; CT = comprimento do canal − 1 mm (escolha de desenho, a mesma da lima). O canal do modelo é o NATURAL (não preparado). Livre = cavidade/fora do dente ou espaço do canal.

Tamanhos (ISO 3630-3, .02) que cabem no canal do modelo — folga mínima do ENVELOPE até a parede, com a ponta a 1 mm do CT (escolha de desenho) (negativa = entra na dentina):

| Espaçador | MV | ML | D | Cabe nos três | Sem encostar (≥ 0.05 mm) |
|---|---|---|---|---|---|
| 15/.02 | 0.107 mm | 0.107 mm | 0.150 mm | sim | sim |
| 20/.02 | 0.080 mm | 0.081 mm | 0.124 mm | sim | sim |
| 25/.02 **(escolhida)** | 0.054 mm | 0.054 mm | 0.098 mm | sim | sim |
| 30/.02 | 0.028 mm | 0.028 mm | 0.072 mm | sim | não |
| 35/.02 | 0.001 mm | 0.001 mm | 0.046 mm | sim | não |
| 40/.02 | −0.024 mm | −0.024 mm | 0.022 mm | não | não |
| 45/.02 | −0.049 mm | −0.049 mm | −0.003 mm | não | não |

**Escolha para as prévias e o deck: 25/.02** — o maior tamanho (e, nele, a maior conicidade) que cabe nos três canais sem encostar (folga ≥ 0.05 mm: abaixo disso o critério do snapshot aponta "encostado na parede", como na lima 20/.04). Num canal preparado cabe mais: o tamanho da aula é do autor.

Malha da escolha (ultra): todos os vértices visíveis abaixo de y = 9 mm (acima da face oclusal não há dente).

| Canal | CT / alvo da ponta | Profundidade × giro | Fora do espaço livre | Folga mínima na polpa | Ponta (1 mm) na polpa | Ponta → alvo |
|---|---|---|---|---|---|---|
| MV | 13.06 / 12.06 mm | 0 × 0 | 0/5967 OK | — (fora do dente) | — (acima da entrada) | — |
| MV | 13.06 / 12.06 mm | 0.5 × 0 | 0/25800 OK | 0.183 mm | 5650/5650 OK | — |
| MV | 13.06 / 12.06 mm | 0.75 × 0 | 0/35705 OK | 0.139 mm | 5650/5650 OK | — |
| MV | 13.06 / 12.06 mm | 1 × 0 | 0/45620 OK | 0.054 mm | 5650/5650 OK | +0.000 mm OK |
| ML | 13.20 / 12.20 mm | 0 × 0 | 0/5650 OK | — (fora do dente) | — (acima da entrada) | — |
| ML | 13.20 / 12.20 mm | 0.5 × 0 | 0/25606 OK | 0.198 mm | 5650/5650 OK | — |
| ML | 13.20 / 12.20 mm | 0.75 × 0 | 0/35592 OK | 0.155 mm | 5650/5650 OK | — |
| ML | 13.20 / 12.20 mm | 1 × 0 | 0/45571 OK | 0.054 mm | 5650/5650 OK | +0.000 mm OK |
| D | 12.04 / 11.04 mm | 0 × 0 | 0/5763 OK | — (fora do dente) | — (acima da entrada) | — |
| D | 12.04 / 11.04 mm | 0.5 × 0 | 0/24644 OK | 0.275 mm | — (acima da entrada) | — |
| D | 12.04 / 11.04 mm | 0.75 × 0 | 0/34074 OK | 0.231 mm | 5650/5650 OK | — |
| D | 12.04 / 11.04 mm | 1 × 0 | 0/43511 OK | 0.097 mm | 5650/5650 OK | +0.000 mm OK |

- **Fora do espaço livre**: vértice em esmalte ou dentina. Tem de ser 0. A ponta começa 9 mm acima da entrada (acima da face oclusal) e desce até o alvo.
- **Ponta → alvo**: s da âncora "ponta" no trilho − alvo (CT − 1 mm; tolerância ±0,05).

Cortes do envelope da peça e do canal (polpa do campo) com `scripts/geometria.py checar` (critério do snapshot), ponta no alvo:

| Canal | Corte | Peça dentro do canal | Critério do snapshot |
|---|---|---|---|
| MV | ponta | sim, folga 0.090 mm OK | nada a apontar OK |
| MV | meio | sim, folga 0.120 mm OK | nada a apontar OK |
| MV | longitudinal (abaixo da entrada) | sim, folga 0.052 mm OK | nada a apontar OK |
| ML | ponta | sim, folga 0.091 mm OK | nada a apontar OK |
| ML | meio | sim, folga 0.121 mm OK | nada a apontar OK |
| ML | longitudinal (abaixo da entrada) | sim, folga 0.052 mm OK | nada a apontar OK |
| D | ponta | sim, folga 0.133 mm OK | nada a apontar OK |
| D | meio | sim, folga 0.206 mm OK | nada a apontar OK |
| D | longitudinal (abaixo da entrada) | sim, folga 0.094 mm OK | nada a apontar OK |

Cortes para olhar: `secoes/canal-36-<canal>-ponta.png`, `-meio.png`, `-longitudinal.png` (peça em bege, polpa em vermelho, dentina em creme); contornos em `secoes/canal-36.json`.

## No canal PREPARADO do dente-36 (lima 25/.08 no CT)

O canal preparado do gerador de dente (`preparar('preparo')`: o canal natural ∪ o volume da lima 25/.08 com a ponta no CT = canal − 1 mm, folga de 0.01 mm no raio). Peça: **25 (.02) a 1 mm do CT**. Livre = cavidade/fora do dente ou espaço do canal preparado, com 0.05 mm de folga (não prende).

| Canal | CT / alvo | Profundidade | Fora do espaço livre | Folga mínima no canal | Ponta (1 mm) no canal | Ponta → alvo |
|---|---|---|---|---|---|---|
| MV | 13.06 / 12.06 mm | 0.5 | 0/25800 OK | 0.468 mm | 5650/5650 OK | — |
| MV | 13.06 / 12.06 mm | 1 | 0/45620 OK | 0.057 mm | 5650/5650 OK | +0.000 mm OK |
| ML | 13.20 / 12.20 mm | 0.5 | 0/25606 OK | 0.469 mm | 5650/5650 OK | — |
| ML | 13.20 / 12.20 mm | 1 | 0/45571 OK | 0.057 mm | 5650/5650 OK | +0.000 mm OK |
| D | 12.04 / 11.04 mm | 0.5 | 0/24644 OK | 0.458 mm | — | — |
| D | 12.04 / 11.04 mm | 1 | 0/43511 OK | 0.097 mm | 5650/5650 OK | +0.000 mm OK |

Todas as conferências passaram.
