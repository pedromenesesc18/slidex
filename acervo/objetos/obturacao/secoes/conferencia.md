# Conferência automática · obturacao

Gerado por `node acervo/objetos/obturacao/conferir.mjs` em 2026-11-27 (malha ultra). Mede a MALHA gerada, nos canais do dente-36 (canal natural do modelo; ct = canal − 1 mm).

## API comum, poses e medidas

- Campos: `grupo` OK · `partes` OK · `poses` OK · `pose` OK · `atualizar` OK · `materiais` OK · `ancoras` OK · `medidas` OK · `info` OK · `dispose` OK · `enquadramento` OK · `seguir` OK · `preencher` OK · `cortar` OK
- Poses: `inteiro` OK · `vazio` OK · `metade` OK · `cheio` OK
- Malha ultra no canal MV (sem seguir: nasce solta, no MV): 164.928 triângulos, 430 seções × 96 raios, 692 ms; padrão: 48.272 triângulos, 182 ms.

| Medida | Valor | Origem | |
|---|---|---|---|
| secao | a seção do canal do próprio dente (raios até a parede da polpa) | modelo: campo do dente-36 (polpa), não número de tabela | OK |
| folga | 0.01 | forma desenhada (a obturação fica 0,01 mm dentro da parede, para não tocar a malha do dente) | OK |
| cimento | 0.03 | forma desenhada (espessura visual da camada de cimento; não é dado de aula) | OK |
| recuo | 1 | escolha de desenho: ct = canal − 1 mm, o mesmo da lima e dos cones (o autor define o CT) | OK |
| topo | 0.6 | escolha de desenho: o nível final fica 0,6 mm abaixo da entrada (o funil da entrada que o trilho não segue) | OK |
| conteudo | guta | guta-percha (núcleo) + cimento (camada) | OK |

## Dentro do canal, nível e vazios

| Canal | ct / topo | Preenchimento | Corte | Vértices fora da polpa | Folga mínima | Frente (s) medida / pedida | Fundo (s) / ct |
|---|---|---|---|---|---|---|---|
| MV | 12.96 / 0.60 mm | 0.25 | — | 0/82754 OK | 0.0099 mm | 9.87 / 9.87 OK | 12.96 / 12.96 OK |
| MV | 12.96 / 0.60 mm | 0.25 | longitudinal | 0/83564 OK | 0.0099 mm | 9.87 / 9.87 OK | 12.96 / 12.96 OK |
| MV | 12.96 / 0.60 mm | 0.5 | — | 0/82754 OK | 0.0099 mm | 6.78 / 6.78 OK | 12.96 / 12.96 OK |
| MV | 12.96 / 0.60 mm | 0.5 | longitudinal | 0/84800 OK | 0.0099 mm | 6.78 / 6.78 OK | 12.96 / 12.96 OK |
| MV | 12.96 / 0.60 mm | 1 | — | 0/82754 OK | 0.0099 mm | 0.60 / 0.60 OK | 12.96 / 12.96 OK |
| MV | 12.96 / 0.60 mm | 1 | longitudinal | 0/87260 OK | 0.0099 mm | 0.60 / 0.60 OK | 12.96 / 12.96 OK |
| ML | 13.10 / 0.60 mm | 0.25 | — | 0/83714 OK | 0.0099 mm | 9.97 / 9.97 OK | 13.10 / 13.10 OK |
| ML | 13.10 / 0.60 mm | 0.25 | longitudinal | 0/83714 OK | 0.0099 mm | 9.97 / 9.97 OK | 13.10 / 13.10 OK |
| ML | 13.10 / 0.60 mm | 0.5 | — | 0/83714 OK | 0.0099 mm | 6.85 / 6.85 OK | 13.10 / 13.10 OK |
| ML | 13.10 / 0.60 mm | 0.5 | longitudinal | 0/83714 OK | 0.0099 mm | 6.85 / 6.85 OK | 13.10 / 13.10 OK |
| ML | 13.10 / 0.60 mm | 1 | — | 0/83714 OK | 0.0096 mm | 0.58 / 0.60 OK | 13.10 / 13.10 OK |
| ML | 13.10 / 0.60 mm | 1 | longitudinal | 0/83714 OK | 0.0096 mm | 0.58 / 0.60 OK | 13.10 / 13.10 OK |
| D | 11.75 / 0.60 mm | 0.25 | — | 0/75074 OK | 0.0086 mm | 8.96 / 8.96 OK | 11.75 / 11.75 OK |
| D | 11.75 / 0.60 mm | 0.25 | longitudinal | 0/76298 OK | 0.0086 mm | 8.96 / 8.96 OK | 11.75 / 11.75 OK |
| D | 11.75 / 0.60 mm | 0.5 | — | 0/75074 OK | 0.0083 mm | 6.17 / 6.17 OK | 11.75 / 11.75 OK |
| D | 11.75 / 0.60 mm | 0.5 | longitudinal | 0/77414 OK | 0.0083 mm | 6.17 / 6.17 OK | 11.75 / 11.75 OK |
| D | 11.75 / 0.60 mm | 1 | — | 0/75074 OK | 0.0080 mm | 0.60 / 0.60 OK | 11.75 / 11.75 OK |
| D | 11.75 / 0.60 mm | 1 | longitudinal | 0/79634 OK | 0.0080 mm | 0.60 / 0.60 OK | 11.75 / 11.75 OK |

- **Fora da polpa**: vértice visível (cimento, guta-percha, tampa da frente) com o campo da polpa do dente ≥ 0 — sairia do canal. Tem de ser 0, também com o corte (a face cortada fica 0,006–0,009 mm à frente do plano, dentro do canal que o plano corta).
- **Frente / fundo**: menor e maior s (comprimento de arco no trilho do canal) dos vértices, contra o nível pedido por `preencher(t)` e o ct (tolerância 0,06 mm). Com o corte, a ponta apical que fica toda do lado tirado some (no D, a calota): ali só se confere que nada passa do ct nem acima do nível.

Vazios (cheio, sem corte): pontos da polpa a ≥ 0,02 mm da parede, numa grade de 0,01 mm em seções a cada 0,25 mm do topo ao ct − 0,3 mm, cobertos pela obturação:

| Canal | Pontos | Cobertos | Maior vazio |
|---|---|---|---|
| MV | 138.335 | 100.00 % OK | 0.000 mm |
| ML | 140.968 | 100.00 % OK | 0.000 mm |
| D | 343.046 | 100.00 % OK | 0.000 mm |

- `conteudo: 'irrigante'` no MV (uma camada de líquido): 0/12153 vértices fora da polpa OK.

## Cortes (scripts/geometria.py checar)

| Canal | Corte | Obturação dentro do canal | Critério do snapshot (informativo) |
|---|---|---|---|
| MV | meio | sim (0 % fora), parede mínima 0.009 mm OK | nada a apontar |
| MV | apical | sim (0 % fora), parede mínima 0.009 mm OK | nada a apontar |
| MV | longitudinal | sim (0 % fora), parede mínima 0.009 mm OK | nada a apontar |
| ML | meio | sim (0 % fora), parede mínima 0.009 mm OK | nada a apontar |
| ML | apical | sim (0 % fora), parede mínima 0.009 mm OK | nada a apontar |
| ML | longitudinal | sim (0 % fora), parede mínima 0.007 mm OK | nada a apontar |
| D | meio | sim (0 % fora), parede mínima 0.008 mm OK | nada a apontar |
| D | apical | sim (0 % fora), parede mínima 0.009 mm OK | nada a apontar |
| D | longitudinal | sim (0 % fora), parede mínima 0.007 mm OK | nada a apontar |

Cortes para olhar: `secoes/canal-36-<canal>-meio.png`, `-apical.png`, `-longitudinal.png` (guta-percha em laranja, cimento em creme, polpa não preenchida em vermelho, dentina em creme-escuro); contornos em `secoes/canal-36.json`.

Todas as conferências passaram.
