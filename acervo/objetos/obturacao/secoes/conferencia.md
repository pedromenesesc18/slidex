# Conferência automática · obturacao

Gerado por `node acervo/objetos/obturacao/conferir.mjs` em 2026-11-28 (malha ultra). Mede a MALHA gerada, nos canais do dente-36 (canal natural do modelo; ct = canal − 1 mm).

## API comum, poses e medidas

- Campos: `grupo` OK · `partes` OK · `poses` OK · `pose` OK · `atualizar` OK · `materiais` OK · `ancoras` OK · `medidas` OK · `info` OK · `dispose` OK · `enquadramento` OK · `seguir` OK · `preencher` OK · `cortar` OK
- Poses: `inteiro` OK · `vazio` OK · `metade` OK · `cheio` OK
- Malha ultra no canal MV (sem seguir: nasce solta, no MV): 166.080 triângulos, 433 seções × 96 raios, 696 ms; padrão: 48.720 triângulos, 169 ms.

| Medida | Valor | Origem | |
|---|---|---|---|
| secao | a seção do canal do próprio dente (raios até a parede da polpa) | modelo: campo do dente-36 (polpa), não número de tabela | OK |
| folga | 0.01 | forma desenhada (a obturação fica 0,01 mm dentro da parede, para não tocar a malha do dente) | OK |
| cimento | 0.03 | forma desenhada (espessura visual da camada de cimento; não é dado de aula) | OK |
| recuo | 1 | escolha de desenho: ct = canal − 1 mm, o mesmo da lima e dos cones (o autor define o CT) | OK |
| topo | 0.6 | escolha de desenho: o nível final fica 0,6 mm abaixo da entrada (o funil da entrada que o trilho não segue) | OK |
| conteudo | guta | guta-percha (núcleo) + cimento (camada) | OK |

## Canal natural: dentro do canal, nível e vazios

| Canal | ct / topo | Preenchimento | Corte | Vértices fora da polpa | Folga mínima | Frente (s) medida / pedida | Fundo (s) / ct |
|---|---|---|---|---|---|---|---|
| MV | 13.06 / 0.60 mm | 0.25 | — | 0/83330 OK | 0.0099 mm | 9.94 / 9.94 OK | 13.06 / 13.06 OK |
| MV | 13.06 / 0.60 mm | 0.25 | longitudinal | 0/84020 OK | 0.0099 mm | 9.94 / 9.94 OK | 13.06 / 13.06 OK |
| MV | 13.06 / 0.60 mm | 0.5 | — | 0/83330 OK | 0.0099 mm | 6.83 / 6.83 OK | 13.06 / 13.06 OK |
| MV | 13.06 / 0.60 mm | 0.5 | longitudinal | 0/85268 OK | 0.0099 mm | 6.83 / 6.83 OK | 13.06 / 13.06 OK |
| MV | 13.06 / 0.60 mm | 1 | — | 0/83330 OK | 0.0099 mm | 0.60 / 0.60 OK | 13.06 / 13.06 OK |
| MV | 13.06 / 0.60 mm | 1 | longitudinal | 0/87752 OK | 0.0099 mm | 0.60 / 0.60 OK | 13.06 / 13.06 OK |
| ML | 13.20 / 0.60 mm | 0.25 | — | 0/84290 OK | 0.0099 mm | 10.05 / 10.05 OK | 13.20 / 13.20 OK |
| ML | 13.20 / 0.60 mm | 0.25 | longitudinal | 0/84290 OK | 0.0099 mm | 10.05 / 10.05 OK | 13.20 / 13.20 OK |
| ML | 13.20 / 0.60 mm | 0.5 | — | 0/84290 OK | 0.0099 mm | 6.90 / 6.90 OK | 13.20 / 13.20 OK |
| ML | 13.20 / 0.60 mm | 0.5 | longitudinal | 0/84290 OK | 0.0099 mm | 6.90 / 6.90 OK | 13.20 / 13.20 OK |
| ML | 13.20 / 0.60 mm | 1 | — | 0/84290 OK | 0.0096 mm | 0.58 / 0.60 OK | 13.20 / 13.20 OK |
| ML | 13.20 / 0.60 mm | 1 | longitudinal | 0/84290 OK | 0.0096 mm | 0.58 / 0.60 OK | 13.20 / 13.20 OK |
| D | 12.04 / 0.60 mm | 0.25 | — | 0/76994 OK | 0.0087 mm | 9.18 / 9.18 OK | 12.04 / 12.04 OK |
| D | 12.04 / 0.60 mm | 0.25 | longitudinal | 0/77984 OK | 0.0087 mm | 9.18 / 9.18 OK | 12.04 / 12.04 OK |
| D | 12.04 / 0.60 mm | 0.5 | — | 0/76994 OK | 0.0083 mm | 6.32 / 6.32 OK | 12.04 / 12.04 OK |
| D | 12.04 / 0.60 mm | 0.5 | longitudinal | 0/79136 OK | 0.0083 mm | 6.32 / 6.32 OK | 12.04 / 12.04 OK |
| D | 12.04 / 0.60 mm | 1 | — | 0/76994 OK | 0.0080 mm | 0.60 / 0.60 OK | 12.04 / 12.04 OK |
| D | 12.04 / 0.60 mm | 1 | longitudinal | 0/81416 OK | 0.0080 mm | 0.60 / 0.60 OK | 12.04 / 12.04 OK |

- **Fora da polpa**: vértice visível (cimento, guta-percha, tampa da frente) com o campo da polpa do dente ≥ 0 — sairia do canal. Tem de ser 0, também com o corte (a face cortada fica 0,006–0,009 mm à frente do plano, dentro do canal que o plano corta).
- **Frente / fundo**: menor e maior s (comprimento de arco no trilho do canal) dos vértices, contra o nível pedido por `preencher(t)` e o ct (tolerância 0,06 mm). Com o corte, a ponta apical que fica toda do lado tirado some (no D, a calota): ali só se confere que nada passa do ct nem acima do nível.

Vazios (cheio, sem corte): pontos da polpa a ≥ 0,02 mm da parede, numa grade de 0,01 mm em seções a cada 0,25 mm do topo ao ct − 0,3 mm, cobertos pela obturação:

| Canal | Pontos | Cobertos | Maior vazio |
|---|---|---|---|
| MV | 138.190 | 100.00 % OK | 0.000 mm |
| ML | 140.822 | 100.00 % OK | 0.000 mm |
| D | 343.312 | 100.00 % OK | 0.000 mm |

- `conteudo: 'irrigante'` no MV (uma camada de líquido): 0/12265 vértices fora da polpa OK.

## Cortes (scripts/geometria.py checar)

| Canal | Corte | Obturação dentro do canal | Critério do snapshot (informativo) |
|---|---|---|---|
| MV | meio | sim (0 % fora), parede mínima 0.009 mm OK | nada a apontar |
| MV | apical | sim (0 % fora), parede mínima 0.009 mm OK | nada a apontar |
| MV | longitudinal | sim (0 % fora), parede mínima 0.007 mm OK | nada a apontar |
| ML | meio | sim (0 % fora), parede mínima 0.009 mm OK | nada a apontar |
| ML | apical | sim (0 % fora), parede mínima 0.009 mm OK | nada a apontar |
| ML | longitudinal | sim (0 % fora), parede mínima 0.007 mm OK | nada a apontar |
| D | meio | sim (0 % fora), parede mínima 0.008 mm OK | nada a apontar |
| D | apical | sim (0 % fora), parede mínima 0.009 mm OK | nada a apontar |
| D | longitudinal | sim (0 % fora), parede mínima 0.007 mm OK | nada a apontar |

Cortes para olhar: `secoes/canal-36-<canal>-meio.png`, `-apical.png`, `-longitudinal.png` (guta-percha em laranja, cimento em creme, polpa não preenchido em vermelho, dentina em creme-escuro); contornos em `secoes/canal-36.json`.

## Canal PREPARADO (lima 25/.08 no CT): dentro do canal, nível e vazios

A obturação recebe `campoCanal: dente.canalPreparado.espaco` (o canal natural ∪ o volume da lima no CT; aqui o campo da espécie, `campoCanalPreparado`, com a configuração padrão do gerador). "Polpa" abaixo = esse espaço do canal.

| Canal | ct / topo | Preenchimento | Corte | Vértices fora da polpa | Folga mínima | Frente (s) medida / pedida | Fundo (s) / ct |
|---|---|---|---|---|---|---|---|
| MV | 13.06 / 0.60 mm | 0.25 | — | 0/83330 OK | 0.0099 mm | 9.94 / 9.94 OK | 13.06 / 13.06 OK |
| MV | 13.06 / 0.60 mm | 0.25 | longitudinal | 0/84020 OK | 0.0098 mm | 9.94 / 9.94 OK | 13.06 / 13.06 OK |
| MV | 13.06 / 0.60 mm | 0.5 | — | 0/83330 OK | 0.0099 mm | 6.83 / 6.83 OK | 13.06 / 13.06 OK |
| MV | 13.06 / 0.60 mm | 0.5 | longitudinal | 0/85268 OK | 0.0098 mm | 6.83 / 6.83 OK | 13.06 / 13.06 OK |
| MV | 13.06 / 0.60 mm | 1 | — | 0/83330 OK | 0.0099 mm | 0.60 / 0.60 OK | 13.06 / 13.06 OK |
| MV | 13.06 / 0.60 mm | 1 | longitudinal | 0/87752 OK | 0.0098 mm | 0.60 / 0.60 OK | 13.06 / 13.06 OK |
| ML | 13.20 / 0.60 mm | 0.25 | — | 0/84290 OK | 0.0099 mm | 10.05 / 10.05 OK | 13.20 / 13.20 OK |
| ML | 13.20 / 0.60 mm | 0.25 | longitudinal | 0/84290 OK | 0.0099 mm | 10.05 / 10.05 OK | 13.20 / 13.20 OK |
| ML | 13.20 / 0.60 mm | 0.5 | — | 0/84290 OK | 0.0099 mm | 6.90 / 6.90 OK | 13.20 / 13.20 OK |
| ML | 13.20 / 0.60 mm | 0.5 | longitudinal | 0/84290 OK | 0.0099 mm | 6.90 / 6.90 OK | 13.20 / 13.20 OK |
| ML | 13.20 / 0.60 mm | 1 | — | 0/84290 OK | 0.0099 mm | 0.57 / 0.60 OK | 13.20 / 13.20 OK |
| ML | 13.20 / 0.60 mm | 1 | longitudinal | 0/84290 OK | 0.0099 mm | 0.57 / 0.60 OK | 13.20 / 13.20 OK |
| D | 12.04 / 0.60 mm | 0.25 | — | 0/76994 OK | 0.0087 mm | 9.18 / 9.18 OK | 12.04 / 12.04 OK |
| D | 12.04 / 0.60 mm | 0.25 | longitudinal | 0/77984 OK | 0.0087 mm | 9.18 / 9.18 OK | 12.04 / 12.04 OK |
| D | 12.04 / 0.60 mm | 0.5 | — | 0/76994 OK | 0.0083 mm | 6.32 / 6.32 OK | 12.04 / 12.04 OK |
| D | 12.04 / 0.60 mm | 0.5 | longitudinal | 0/79136 OK | 0.0083 mm | 6.32 / 6.32 OK | 12.04 / 12.04 OK |
| D | 12.04 / 0.60 mm | 1 | — | 0/76994 OK | 0.0080 mm | 0.60 / 0.60 OK | 12.04 / 12.04 OK |
| D | 12.04 / 0.60 mm | 1 | longitudinal | 0/81416 OK | 0.0080 mm | 0.60 / 0.60 OK | 12.04 / 12.04 OK |

- **Fora da polpa**: vértice visível (cimento, guta-percha, tampa da frente) com o campo da polpa do dente ≥ 0 — sairia do canal. Tem de ser 0, também com o corte (a face cortada fica 0,006–0,009 mm à frente do plano, dentro do canal que o plano corta).
- **Frente / fundo**: menor e maior s (comprimento de arco no trilho do canal) dos vértices, contra o nível pedido por `preencher(t)` e o ct (tolerância 0,06 mm). Com o corte, a ponta apical que fica toda do lado tirado some (no D, a calota): ali só se confere que nada passa do ct nem acima do nível.

Vazios (cheio, sem corte): pontos da polpa a ≥ 0,02 mm da parede, numa grade de 0,01 mm em seções a cada 0,25 mm do topo ao ct − 0,3 mm, cobertos pela obturação:

| Canal | Pontos | Cobertos | Maior vazio |
|---|---|---|---|
| MV | 236.665 | 100.00 % OK | 0.000 mm |
| ML | 242.234 | 100.00 % OK | 0.000 mm |
| D | 350.395 | 100.00 % OK | 0.000 mm |

- `conteudo: 'irrigante'` no MV (uma camada de líquido): 0/12265 vértices fora da polpa OK.

## Cortes no canal preparado (scripts/geometria.py checar)

| Canal | Corte | Obturação dentro do canal | Critério do snapshot (informativo) |
|---|---|---|---|
| MV | meio | sim (0 % fora), parede mínima 0.009 mm OK | nada a apontar |
| MV | apical | sim (0 % fora), parede mínima 0.009 mm OK | nada a apontar |
| MV | longitudinal | sim (0 % fora), parede mínima 0.009 mm OK | nada a apontar |
| ML | meio | sim (0 % fora), parede mínima 0.009 mm OK | nada a apontar |
| ML | apical | sim (0 % fora), parede mínima 0.009 mm OK | nada a apontar |
| ML | longitudinal | sim (0 % fora), parede mínima 0.009 mm OK | nada a apontar |
| D | meio | sim (0 % fora), parede mínima 0.008 mm OK | nada a apontar |
| D | apical | sim (0 % fora), parede mínima 0.009 mm OK | nada a apontar |
| D | longitudinal | sim (0 % fora), parede mínima 0.009 mm OK | nada a apontar |

Cortes para olhar: `secoes/preparo-36-<canal>-meio.png`, `-apical.png`, `-longitudinal.png` (guta-percha em laranja, cimento em creme, canal não preenchido em vermelho, dentina em creme-escuro); contornos em `secoes/preparo-36.json`.

Todas as conferências passaram.
