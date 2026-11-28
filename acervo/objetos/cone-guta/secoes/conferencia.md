# Conferência automática · cone-guta

Gerado por `node acervo/objetos/cone-guta/conferir.mjs` em 2026-11-27 (preset "cone-guta" do gerador `cone-guta`; malha ultra). Mede a MALHA gerada, não os parâmetros.

## API comum e poses

- Campos: `grupo` OK · `partes` OK · `poses` OK · `pose` OK · `atualizar` OK · `materiais` OK · `ancoras` OK · `medidas` OK · `info` OK · `dispose` OK · `enquadramento` OK · `seguir` OK
- Poses (instantânea, animada e enquadramento): `inteiro` OK · `ponta` OK · `topo` OK
- Malha ultra: 122.304 triângulos (110 ms); padrão: 32.032.

## Medidas e origem

| Medida | Valor | Origem | |
|---|---|---|---|
| tamanho | 25.000 | tabela: ISO 6877:2021 (Dentistry — Endodontic obturating materials), 3.3–3.8, 4.2, 4.3 e Tabela 1 | OK |
| D | 0.250 | tabela: ISO 6877:2021 (Dentistry — Endodontic obturating materials), 3.3–3.8, 4.2, 4.3 e Tabela 1 (tamanho = D × 100) | OK |
| conicidade | 0.020 | tabela: ISO 6877:2021 (Dentistry — Endodontic obturating materials), 3.3–3.8, 4.2, 4.3 e Tabela 1 (padronizado .02) | OK |
| d3 | 0.310 | tabela: ISO 6877:2021 (Dentistry — Endodontic obturating materials), 3.3–3.8, 4.2, 4.3 e Tabela 1 (d3 = 0.31) | OK |
| d16 | 0.570 | tabela: ISO 6877:2021 (Dentistry — Endodontic obturating materials), 3.3–3.8, 4.2, 4.3 e Tabela 1 (d16 = 0.57) | OK |
| ponta | arredondada (comprimento 0.125 mm) | forma desenhada (a norma deixa a forma da ponta ao fabricante) | OK |
| corIso | #d22b2b | tabela: ISO 3630-1 (familias.instrumentos.coresIsoLima) = coluna de cor da ISO 7551 Tabela 1 | OK |
| comprimento | 28.000 | tabela: ISO 6877:2021 (Dentistry — Endodontic obturating materials), 3.3–3.8, 4.2, 4.3 e Tabela 1 (≥ 28 mm, salvo indicação do fabricante) | OK |
| depoisDos16 | conicidade continua até o topo | forma desenhada | OK |
| marca | faixa de 2.2 mm no topo | cor pelo tamanho (ISO 6877); posição e comprimento da faixa: forma desenhada | OK |
| aquem | 0.000 | ponta no CT | OK |

## A malha contra a tabela da norma

| Caso | d3 medido (tabela) | d16 medido (tabela) | Conicidade medida (3→16 mm) | D projetado (tabela) | Comprimento | Ponta |
|---|---|---|---|---|---|---|
| 25/.02 (padrão) | 0.310 (0.310) OK | 0.570 (0.570) OK | 0.0200 | 0.250 (0.250) OK | 28.00 mm OK | fecha em 0 OK |
| 15/.02 | 0.210 (0.210) OK | 0.470 (0.470) OK | 0.0200 | 0.150 (0.150) OK | 28.00 mm OK | fecha em 0 OK |
| 40/.02 | 0.460 (0.460) OK | 0.720 (0.720) OK | 0.0200 | 0.400 (0.400) OK | 28.00 mm OK | fecha em 0 OK |
| 80/.02 | 0.860 (0.860) OK | 1.120 (1.120) OK | 0.0200 | 0.800 (0.800) OK | 28.00 mm OK | fecha em 0 OK |
| 25/.04 | 0.370 (0.370) OK | 0.889 (0.890) OK | 0.0400 | 0.250 (0.250) OK | 28.00 mm OK | fecha em 0 OK |
| 25/.06 | 0.430 (0.430) OK | 1.209 (1.210) OK | 0.0599 | 0.250 (0.250) OK | 28.00 mm OK | fecha em 0 OK |
| acessório M | 0.400 (0.400) OK | 1.099 (1.100) OK | 0.0538 | 0.239 (0.238) OK | 28.00 mm OK | fecha em 0 OK |

- Diâmetros pelo raio de cada anel da revolução (peça reta), interpolado em y; tolerância de 0,002 mm entre a malha e o número da tabela. A tolerância da norma (±0,05 mm até 025, ±0,07 mm de 030 a 140, em d16) é do produto: a malha fica no valor nominal.
- D projetado = d3 − 3 × conicidade (a ISO 6877/7551 medem D pela projeção da ponta): a ponta arredondada/aguda fica dentro do cone projetado.
- Comprimento: ponta → topo ≥ 28 mm (ISO 6877 e ISO 7551: não menos de 28 mm, salvo indicação do fabricante).

## No canal do dente-36 (`seguir`)

O 36 com a cavidade de acesso; a peça segue `dente.canais.<canal>` pelo trilho do núcleo; CT = comprimento do canal − 1 mm (escolha de desenho, a mesma da lima). O canal do modelo é o NATURAL (não preparado). Livre = cavidade/fora do dente ou espaço do canal.

Tamanhos (ISO 6877) que cabem no canal do modelo — folga mínima do ENVELOPE até a parede, com a ponta no CT (negativa = entra na dentina):

| Cone | MV | ML | D | Cabe nos três | Sem encostar (≥ 0.05 mm) |
|---|---|---|---|---|---|
| 15/.02 | 0.082 mm | 0.082 mm | 0.108 mm | sim | sim |
| 15/.04 | 0.064 mm | 0.063 mm | 0.107 mm | sim | sim |
| 15/.06 | −0.087 mm | −0.075 mm | 0.092 mm | não | não |
| 20/.02 **(escolhida)** | 0.055 mm | 0.055 mm | 0.083 mm | sim | sim |
| 20/.04 | 0.037 mm | 0.037 mm | 0.082 mm | sim | não |
| 20/.06 | −0.110 mm | −0.098 mm | 0.066 mm | não | não |
| 25/.02 | 0.027 mm | 0.027 mm | 0.057 mm | sim | não |
| 25/.04 | −0.015 mm | −0.003 mm | 0.056 mm | não | não |
| 25/.06 | −0.134 mm | −0.122 mm | −0.005 mm | não | não |
| 30/.02 | 0.000 mm | 0.000 mm | 0.033 mm | sim | não |
| 30/.04 | −0.038 mm | −0.026 mm | 0.031 mm | não | não |
| 30/.06 | −0.158 mm | −0.146 mm | −0.027 mm | não | não |
| 35/.02 | −0.027 mm | −0.027 mm | 0.007 mm | não | não |
| 35/.04 | −0.061 mm | −0.049 mm | 0.005 mm | não | não |
| 35/.06 | −0.181 mm | −0.170 mm | −0.050 mm | não | não |
| 40/.02 | −0.054 mm | −0.054 mm | −0.016 mm | não | não |
| 40/.04 | −0.085 mm | −0.073 mm | −0.019 mm | não | não |
| 40/.06 | −0.205 mm | −0.195 mm | −0.073 mm | não | não |

**Escolha para as prévias e o deck: 20/.02** — o maior tamanho (e, nele, a maior conicidade) que cabe nos três canais sem encostar (folga ≥ 0.05 mm: abaixo disso o critério do snapshot aponta "encostado na parede", como na lima 20/.04). Num canal preparado cabe mais: o tamanho da aula é do autor.

Malha da escolha (ultra): todos os vértices visíveis abaixo de y = 9 mm (acima da face oclusal não há dente).

| Canal | CT / alvo da ponta | Profundidade × giro | Fora do espaço livre | Folga mínima na polpa | Ponta (1 mm) na polpa | Ponta → alvo |
|---|---|---|---|---|---|---|
| MV | 12.96 / 12.96 mm | 0 × 0 | 0/6328 OK | — (fora do dente) | — (acima da entrada) | — |
| MV | 12.96 / 12.96 mm | 0.5 × 0 | 0/27004 OK | 0.218 mm | 6215/6215 OK | — |
| MV | 12.96 / 12.96 mm | 0.75 × 0 | 0/37341 OK | 0.173 mm | 6215/6215 OK | — |
| MV | 12.96 / 12.96 mm | 1 × 0 | 0/47679 OK | 0.054 mm | 6215/6215 OK | -0.000 mm OK |
| ML | 13.10 / 13.10 mm | 0 × 0 | 0/6054 OK | — (fora do dente) | — (acima da entrada) | — |
| ML | 13.10 / 13.10 mm | 0.5 × 0 | 0/26870 OK | 0.227 mm | 6215/6215 OK | — |
| ML | 13.10 / 13.10 mm | 0.75 × 0 | 0/37269 OK | 0.179 mm | 6215/6215 OK | — |
| ML | 13.10 / 13.10 mm | 1 × 0 | 0/47681 OK | 0.054 mm | 6215/6215 OK | -0.000 mm OK |
| D | 11.75 / 11.75 mm | 0 × 0 | 0/6148 OK | — (fora do dente) | — (acima da entrada) | — |
| D | 11.75 / 11.75 mm | 0.5 × 0 | 0/25666 OK | 0.313 mm | 6215/6215 OK | — |
| D | 11.75 / 11.75 mm | 0.75 × 0 | 0/35440 OK | 0.258 mm | 6215/6215 OK | — |
| D | 11.75 / 11.75 mm | 1 × 0 | 0/45212 OK | 0.082 mm | 6215/6215 OK | -0.000 mm OK |

- **Fora do espaço livre**: vértice em esmalte ou dentina. Tem de ser 0. A ponta começa 9 mm acima da entrada (acima da face oclusal) e desce até o alvo.
- **Ponta → alvo**: s da âncora "ponta" no trilho − alvo (o CT; tolerância ±0,05).

Cortes do envelope da peça e do canal (polpa do campo) com `scripts/geometria.py checar` (critério do snapshot), ponta no alvo:

| Canal | Corte | Peça dentro do canal | Critério do snapshot |
|---|---|---|---|
| MV | ponta | sim, folga 0.051 mm OK | nada a apontar OK |
| MV | meio | sim, folga 0.132 mm OK | nada a apontar OK |
| MV | longitudinal (abaixo da entrada) | sim, folga 0.050 mm OK | nada a apontar OK |
| ML | ponta | sim, folga 0.051 mm OK | nada a apontar OK |
| ML | meio | sim, folga 0.133 mm OK | nada a apontar OK |
| ML | longitudinal (abaixo da entrada) | sim, folga 0.051 mm OK | nada a apontar OK |
| D | ponta | sim, folga 0.086 mm OK | nada a apontar OK |
| D | meio | sim, folga 0.217 mm OK | nada a apontar OK |
| D | longitudinal (abaixo da entrada) | sim, folga 0.079 mm OK | nada a apontar OK |

Cortes para olhar: `secoes/canal-36-<canal>-ponta.png`, `-meio.png`, `-longitudinal.png` (peça em bege, polpa em vermelho, dentina em creme); contornos em `secoes/canal-36.json`.

Todas as conferências passaram.
