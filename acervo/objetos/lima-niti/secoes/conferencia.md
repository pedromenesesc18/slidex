# Conferência automática · limas (lima-niti, lima-k)

Gerado por `node acervo/objetos/lima-niti/conferir.mjs` em 2026-11-27. Mede a MALHA gerada (qualidade ultra), não os parâmetros.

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

Todas as conferências passaram.
