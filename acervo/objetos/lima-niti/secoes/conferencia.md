# Conferência automática · limas (lima-niti, lima-k)

Gerado por `node acervo/objetos/lima-niti/conferir.mjs` em 2026-11-28. Mede a MALHA gerada (qualidade ultra), não os parâmetros.

| Caso | D0 medido (norma) | D16 medido (esperado) | Conicidade medida | Ponta (75° ± 15°) | Arestas | Hélice D0 → D16 | Folga mín. no canal |
|---|---|---|---|---|---|---|---|
| 25/.06 triangular (padrão) | 0.251 (0.25) OK | 1.200 (1.200) OK | 0.0600 OK | 74° OK | 3 OK | 27° → 38° | 0.102 mm OK |
| 25/.06 em S, hélice à esquerda (reciprocante) | 0.251 (0.25) OK | 1.200 (1.200) OK | 0.0600 OK | 74° OK | 2 OK | 27° → 38° | 0.102 mm OK |
| 40/.04 | 0.401 (0.40) OK | 1.040 (1.040) OK | 0.0400 OK | 76° OK | 3 OK | 38° → 34° | 0.100 mm OK |
| 20/.08 (limitada a Ø 1,2 mm) | 0.202 (0.20) OK | 1.200 (1.200) OK | 0.0724 OK | 75° OK | 3 OK | 23° → 38° | 0.106 mm OK |
| K 25/.02 quadrada (padrão) | 0.251 (0.25) OK | 0.570 (0.570) OK | 0.0200 OK | 74° OK | 4 OK | 23° → 37° | 0.102 mm OK |
| K 15/.02 | 0.151 (0.15) OK | 0.470 (0.470) OK | 0.0200 OK | 73° OK | 4 OK | 14° → 31° | 0.107 mm OK |

- **D0/D16**: diâmetro do envelope (raio máximo da fatia × 2), tolerância 0,01/0,015 mm. ISO 3630-1: D0 = tamanho/100; D16 = D0 + 16 × conicidade (limitado pelo diâmetro máximo da lima, opção `diametroMax`).
- **Conicidade**: regressão linear do diâmetro entre 1 e 15 mm acima de D0 (nas limas limitadas por diâmetro máximo a regressão sai menor — esperado).
- **Ponta**: ângulo do cone ajustado entre 35 % e 90 % do comprimento da ponta (a ogiva arredonda o extremo; ponta inativa = sem arestas).
- **Hélice**: ângulo entre a aresta e o eixo, tan α = r·dφ/dy; passo variável (menor na ponta) → ângulo cresce para a haste. Forma desenhada.
- **Folga no canal**: pose `curvada` (canal simulado de raio 5 mm e 60°): distância de cada vértice da parte ativa ao eixo do canal × raio do canal. Positiva = a lima inteira fica dentro do canal.

Seções transversais (para olhar): `secoes/secao-triangular.png`, `secoes/secao-S.png`, `secoes/secao-quadrada.png` — contorno unitário (aresta de corte = ponto vermelho, círculo azul = envelope D/2).


## Seguindo os canais do dente-36 (`seguir`)

O 36 com a cavidade de acesso (pose `acesso`); a lima segue `dente.canais.<canal>` (linha central tirada da polpa), comprimento de trabalho = comprimento do canal − 1 mm (recuo: escolha de desenho). Livre = na cavidade/fora do dente ou no espaço do canal.

Tamanhos e conicidades (ISO 3630-1) que cabem no canal do modelo — folga mínima do ENVELOPE (D/2) até a parede, no comprimento de trabalho:

| Lima | MV | ML | D | Cabe nos três |
|---|---|---|---|---|
| 15/.02 | 0.080 mm | 0.080 mm | 0.097 mm | sim |
| 15/.04 **(escolhida)** | 0.056 mm | 0.055 mm | 0.097 mm | sim |

| 15/.06 | −0.103 mm | −0.086 mm | 0.080 mm | não |
| 20/.02 | 0.053 mm | 0.053 mm | 0.070 mm | sim |
| 20/.04 | −0.008 mm | 0.029 mm | 0.069 mm | não |
| 20/.06 | −0.125 mm | −0.108 mm | −0.003 mm | não |
| 25/.02 | 0.026 mm | 0.026 mm | 0.041 mm | sim |
| 25/.04 | −0.030 mm | −0.013 mm | 0.041 mm | não |
| 25/.06 | −0.147 mm | −0.130 mm | −0.024 mm | não |
| 30/.02 | −0.001 mm | −0.001 mm | 0.016 mm | não |
| 30/.04 | −0.052 mm | −0.035 mm | 0.015 mm | não |
| 30/.06 | −0.170 mm | −0.153 mm | −0.046 mm | não |

Malha da lima escolhida (15/.04, ultra): todos os vértices da parte ativa, da haste e do cabo abaixo de y = 9 mm (acima da face oclusal não há dente).

| Canal | Comprimento / CT | Profundidade × giro | Vértices fora do espaço livre | Folga mínima na polpa | Ponta (1 mm) dentro da polpa |
|---|---|---|---|---|---|
| MV | 14.16 / 13.16 mm | 0 × 0 rad | 0/15892 OK | — (fora do dente) | — (ponta acima da entrada) |
| MV | 14.16 / 13.16 mm | 0 × 2.1 rad | 0/15892 OK | — (fora do dente) | — (ponta acima da entrada) |
| MV | 14.16 / 13.16 mm | 0.25 × 0 rad | 0/60395 OK | — (fora do dente) | — (ponta acima da entrada) |
| MV | 14.16 / 13.16 mm | 0.25 × 2.1 rad | 0/60393 OK | — (fora do dente) | — (ponta acima da entrada) |
| MV | 14.16 / 13.16 mm | 0.5 × 0 rad | 0/90428 OK | 0.214 mm | 13906/13906 OK |
| MV | 14.16 / 13.16 mm | 0.5 × 2.1 rad | 0/90427 OK | 0.215 mm | 13906/13906 OK |
| MV | 14.16 / 13.16 mm | 0.75 × 0 rad | 0/110554 OK | 0.118 mm | 13906/13906 OK |
| MV | 14.16 / 13.16 mm | 0.75 × 2.1 rad | 0/110554 OK | 0.118 mm | 13906/13906 OK |
| MV | 14.16 / 13.16 mm | 1 × 0 rad | 0/111788 OK | 0.044 mm | 13906/13906 OK |
| MV | 14.16 / 13.16 mm | 1 × 2.1 rad | 0/111789 OK | 0.044 mm | 13906/13906 OK |
| ML | 14.30 / 13.30 mm | 0 × 0 rad | 0/14179 OK | — (fora do dente) | — (ponta acima da entrada) |
| ML | 14.30 / 13.30 mm | 0 × 2.1 rad | 0/14178 OK | — (fora do dente) | — (ponta acima da entrada) |
| ML | 14.30 / 13.30 mm | 0.25 × 0 rad | 0/59553 OK | — (fora do dente) | — (ponta acima da entrada) |
| ML | 14.30 / 13.30 mm | 0.25 × 2.1 rad | 0/59550 OK | — (fora do dente) | — (ponta acima da entrada) |
| ML | 14.30 / 13.30 mm | 0.5 × 0 rad | 0/89974 OK | 0.236 mm | 13906/13906 OK |
| ML | 14.30 / 13.30 mm | 0.5 × 2.1 rad | 0/89974 OK | 0.236 mm | 13906/13906 OK |
| ML | 14.30 / 13.30 mm | 0.75 × 0 rad | 0/110539 OK | 0.128 mm | 13906/13906 OK |
| ML | 14.30 / 13.30 mm | 0.75 × 2.1 rad | 0/110539 OK | 0.128 mm | 13906/13906 OK |
| ML | 14.30 / 13.30 mm | 1 × 0 rad | 0/111783 OK | 0.055 mm | 13906/13906 OK |
| ML | 14.30 / 13.30 mm | 1 × 2.1 rad | 0/111783 OK | 0.055 mm | 13906/13906 OK |
| D | 13.04 / 12.04 mm | 0 × 0 rad | 0/14800 OK | — (fora do dente) | — (ponta acima da entrada) |
| D | 13.04 / 12.04 mm | 0 × 2.1 rad | 0/14799 OK | — (fora do dente) | — (ponta acima da entrada) |
| D | 13.04 / 12.04 mm | 0.25 × 0 rad | 0/57899 OK | — (fora do dente) | — (ponta acima da entrada) |
| D | 13.04 / 12.04 mm | 0.25 × 2.1 rad | 0/57899 OK | — (fora do dente) | — (ponta acima da entrada) |
| D | 13.04 / 12.04 mm | 0.5 × 0 rad | 0/87293 OK | 0.309 mm | 13906/13906 OK |
| D | 13.04 / 12.04 mm | 0.5 × 2.1 rad | 0/87294 OK | 0.309 mm | 13906/13906 OK |
| D | 13.04 / 12.04 mm | 0.75 × 0 rad | 0/109683 OK | 0.220 mm | 13906/13906 OK |
| D | 13.04 / 12.04 mm | 0.75 × 2.1 rad | 0/109684 OK | 0.220 mm | 13906/13906 OK |
| D | 13.04 / 12.04 mm | 1 × 0 rad | 0/111513 OK | 0.096 mm | 13906/13906 OK |
| D | 13.04 / 12.04 mm | 1 × 2.1 rad | 0/111512 OK | 0.096 mm | 13906/13906 OK |

- **Fora do espaço livre**: vértice da lima em esmalte ou dentina (a lima atravessaria a parede). Tem de ser 0.
- **Folga mínima**: dos vértices dentro do dente, a menor distância (campo da polpa) até a parede do canal. A ponta começa 9 mm acima da entrada (acima da face oclusal) e desce até o CT.

Cortes da lima (envelope D/2) e do canal (polpa do campo) com `scripts/geometria.py checar` (critério do snapshot), profundidade 1:

| Canal | Corte | Lima dentro do canal | Critério do snapshot |
|---|---|---|---|
| MV | ponta | sim, folga 0.072 mm OK | nada a apontar OK |
| MV | meio | sim, folga 0.091 mm OK | nada a apontar OK |
| MV | longitudinal (abaixo da entrada) | sim, folga 0.052 mm OK | nada a apontar OK |
| ML | ponta | sim, folga 0.072 mm OK | nada a apontar OK |
| ML | meio | sim, folga 0.091 mm OK | nada a apontar OK |
| ML | longitudinal (abaixo da entrada) | sim, folga 0.052 mm OK | nada a apontar OK |
| D | ponta | sim, folga 0.087 mm OK | nada a apontar OK |
| D | meio | sim, folga 0.177 mm OK | nada a apontar OK |
| D | longitudinal (abaixo da entrada) | sim, folga 0.083 mm OK | nada a apontar OK |

Cortes para olhar: `secoes/canal-36-<canal>-ponta.png`, `-meio.png`, `-longitudinal.png` (lima em cinza, polpa em vermelho, dentina em creme); contornos em `secoes/canal-36.json`.

## No canal PREPARADO do dente-36: lima 25/.08

Perfil: o raio da lima (`internos.raio`) e o do volume do preparo (`envelopeLima` do gerador de dente, sem a folga de 0.01 mm) da ponta ao fim da parte ativa: diferença máxima 0.0e+0 mm OK (a mesma fórmula: ISO 3630-1, ponta 75°, D0 0.25 mm, +0.08 mm/mm, Ø máx. 1.2 mm). D16 nominal 1.53 mm → limitado a 1.2 mm.

| Canal | CT (lima × preparo) | Profundidade × giro | Vértices fora do espaço livre | Folga mínima no canal | Ponta (1 mm) no canal | Ponta → CT |
|---|---|---|---|---|---|---|
| MV | 13.16 × 13.16 mm OK | 0.5 × 0 rad | 0/90122 OK | 0.000 mm | 13231/13231 OK | — |
| MV | 13.16 × 13.16 mm OK | 0.5 × 1.05 rad | 0/90108 OK | 0.000 mm | 13231/13231 OK | — |
| MV | 13.16 × 13.16 mm OK | 0.5 × 2.1 rad | 0/90126 OK | 0.000 mm | 13231/13231 OK | — |
| MV | 13.16 × 13.16 mm OK | 0.75 × 0 rad | 0/110521 OK | 0.000 mm | 13231/13231 OK | — |
| MV | 13.16 × 13.16 mm OK | 0.75 × 1.05 rad | 0/110521 OK | 0.000 mm | 13231/13231 OK | — |
| MV | 13.16 × 13.16 mm OK | 0.75 × 2.1 rad | 0/110521 OK | 0.000 mm | 13231/13231 OK | — |
| MV | 13.16 × 13.16 mm OK | 1 × 0 rad | 0/111783 OK | 0.000 mm | 13231/13231 OK | 0.000 mm OK |
| MV | 13.16 × 13.16 mm OK | 1 × 1.05 rad | 0/111784 OK | 0.000 mm | 13231/13231 OK | 0.000 mm OK |
| MV | 13.16 × 13.16 mm OK | 1 × 2.1 rad | 0/111783 OK | 0.000 mm | 13231/13231 OK | 0.000 mm OK |
| ML | 13.30 × 13.30 mm OK | 0.5 × 0 rad | 0/89656 OK | 0.000 mm | 13231/13231 OK | — |
| ML | 13.30 × 13.30 mm OK | 0.5 × 1.05 rad | 0/89681 OK | 0.000 mm | 13231/13231 OK | — |
| ML | 13.30 × 13.30 mm OK | 0.5 × 2.1 rad | 0/89658 OK | 0.000 mm | 13231/13231 OK | — |
| ML | 13.30 × 13.30 mm OK | 0.75 × 0 rad | 0/110509 OK | 0.000 mm | 13231/13231 OK | — |
| ML | 13.30 × 13.30 mm OK | 0.75 × 1.05 rad | 0/110509 OK | 0.000 mm | 13231/13231 OK | — |
| ML | 13.30 × 13.30 mm OK | 0.75 × 2.1 rad | 0/110509 OK | 0.000 mm | 13231/13231 OK | — |
| ML | 13.30 × 13.30 mm OK | 1 × 0 rad | 0/111779 OK | 0.000 mm | 13231/13231 OK | 0.000 mm OK |
| ML | 13.30 × 13.30 mm OK | 1 × 1.05 rad | 0/111779 OK | 0.000 mm | 13231/13231 OK | 0.000 mm OK |
| ML | 13.30 × 13.30 mm OK | 1 × 2.1 rad | 0/111779 OK | 0.000 mm | 13231/13231 OK | 0.000 mm OK |
| D | 12.04 × 12.04 mm OK | 0.5 × 0 rad | 0/86980 OK | 0.000 mm | 13231/13231 OK | — |
| D | 12.04 × 12.04 mm OK | 0.5 × 1.05 rad | 0/86980 OK | 0.000 mm | 13231/13231 OK | — |
| D | 12.04 × 12.04 mm OK | 0.5 × 2.1 rad | 0/86983 OK | 0.000 mm | 13231/13231 OK | — |
| D | 12.04 × 12.04 mm OK | 0.75 × 0 rad | 0/109422 OK | 0.000 mm | 13231/13231 OK | — |
| D | 12.04 × 12.04 mm OK | 0.75 × 1.05 rad | 0/109421 OK | 0.000 mm | 13231/13231 OK | — |
| D | 12.04 × 12.04 mm OK | 0.75 × 2.1 rad | 0/109422 OK | 0.000 mm | 13231/13231 OK | — |
| D | 12.04 × 12.04 mm OK | 1 × 0 rad | 0/111510 OK | 0.000 mm | 13231/13231 OK | 0.000 mm OK |
| D | 12.04 × 12.04 mm OK | 1 × 1.05 rad | 0/111510 OK | 0.000 mm | 13231/13231 OK | 0.000 mm OK |
| D | 12.04 × 12.04 mm OK | 1 × 2.1 rad | 0/111510 OK | 0.000 mm | 13231/13231 OK | 0.000 mm OK |

| Canal | Corte (canal preparado × lima 25/.08) | Lima dentro do canal | Critério do snapshot |
|---|---|---|---|
| MV | ponta | sim, folga 0.021 mm OK | nada a apontar OK |
| MV | meio | sim, folga 0.010 mm OK | nada a apontar OK |
| MV | longitudinal | sim, folga 0.009 mm OK | nada a apontar OK |
| ML | ponta | sim, folga 0.021 mm OK | nada a apontar OK |
| ML | meio | sim, folga 0.011 mm OK | nada a apontar OK |
| ML | longitudinal | sim, folga 0.009 mm OK | nada a apontar OK |
| D | ponta | sim, folga 0.036 mm OK | nada a apontar OK |
| D | meio | sim, folga 0.011 mm OK | nada a apontar OK |
| D | longitudinal | sim, folga 0.010 mm OK | **achado** **FALHA** |

A lima ENCOSTA na parede do canal preparado (folga = a do preparo, 0.01 mm, no raio): é o canal que ela mesma preparou. Cortes: `secoes/preparo-36-<canal>-ponta.png`, `-meio.png`, `-longitudinal.png`.


## Sentido de giro (corte e reciprocação)

Medido na malha, visto do cabo (horário = negativo), dt = 1/240 s. O sentido de corte esperado sai da hélice medida na parte ativa: à direita → horário; à esquerda → anti-horário.

**lima-niti (hélice à direita)**: hélice medida à direita (100 % das arestas concordam) OK → sentido de corte horário visto do cabo.

| Onde | Modo | Medido | |
|---|---|---|---|
| livre (cabo) | rotação | 720 quadros: 720 no sentido de corte; Δθ médio -1.00°/quadro | OK |
| livre (cabo) | reciprocação | 11 ciclos: curso no sentido de corte 148.3° (objeto: 150°), no contrário 28.4° (objeto: 30°); líquido por ciclo 119.9° no sentido de corte | OK |
| no canal MV do 36 (cabo) | rotação | 720 quadros: 720 no sentido de corte; Δθ médio -1.00°/quadro | OK |
| no canal MV do 36 (parte ativa, 3 mm da ponta) | rotação | 720 quadros: 720 no sentido de corte; Δθ médio -1.00°/quadro | OK |
| no canal MV do 36 (cabo) | reciprocação | 12 ciclos: curso no sentido de corte 148.4° (objeto: 150°), no contrário 28.4° (objeto: 30°); líquido por ciclo 120.0° no sentido de corte | OK |
| no canal MV do 36 (parte ativa, 3 mm da ponta) | reciprocação | 12 ciclos: curso no sentido de corte 148.4° (objeto: 150°), no contrário 28.4° (objeto: 30°); líquido por ciclo 120.0° no sentido de corte | OK |

**lima-niti com hélice à esquerda**: hélice medida à esquerda (100 % das arestas concordam) OK → sentido de corte anti-horário visto do cabo.

| Onde | Modo | Medido | |
|---|---|---|---|
| livre (cabo) | rotação | 720 quadros: 720 no sentido de corte; Δθ médio 1.00°/quadro | OK |
| livre (cabo) | reciprocação | 11 ciclos: curso no sentido de corte 148.3° (objeto: 150°), no contrário 28.4° (objeto: 30°); líquido por ciclo 119.9° no sentido de corte | OK |
| no canal MV do 36 (cabo) | rotação | 720 quadros: 720 no sentido de corte; Δθ médio 1.00°/quadro | OK |
| no canal MV do 36 (parte ativa, 3 mm da ponta) | rotação | 720 quadros: 720 no sentido de corte; Δθ médio 1.00°/quadro | OK |
| no canal MV do 36 (cabo) | reciprocação | 12 ciclos: curso no sentido de corte 148.4° (objeto: 150°), no contrário 28.4° (objeto: 30°); líquido por ciclo 120.0° no sentido de corte | OK |
| no canal MV do 36 (parte ativa, 3 mm da ponta) | reciprocação | 12 ciclos: curso no sentido de corte 148.4° (objeto: 150°), no contrário 28.4° (objeto: 30°); líquido por ciclo 120.0° no sentido de corte | OK |

**1 falha(s).**
