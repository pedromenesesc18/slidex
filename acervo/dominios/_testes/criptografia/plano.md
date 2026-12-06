# Plano da esteira · O que um hash faz com uma mensagem (teste)

> **Material fictício (teste da esteira).** Nenhum fato deste roteiro é de aula real.

Gerado por `node acervo/ferramentas/esteira.mjs plano acervo/dominios/_testes/criptografia/pedidos.json` em 2026-12-06. Domínio: **criptografia**. O autor aprova este plano antes de qualquer gasto; até cada objeto passar nos portões, o deck usa a alternativa 2D.

## Resumo

- 4 pedidos: 3 objeto novo + primitiva · 1 2D
- Dossiê: criptografia existe (pesquisado)
- Estimativa: **310–690 min de agente** (~US$ 78–173). Base: 40–100 min de agente por objeto novo do acervo (famílias de nov/2026); custo ~US$ 0,25/min (overdrive: US$ 10–13 por 40–55 min). É ordem de grandeza, não orçamento.

| # | Slide | O que ver | Natureza | Verbos | Classificação | Caminho | min |
|---|---|---|---|---|---|---|---|
| 1 | 1 | os 256 bits do SHA-256 de duas mensagens que diferem em um bit, os bits diferentes acesos | abstracao | comparar, destacar | **objeto novo + primitiva** | primitiva que falta: visualização de dados 3D (barras, dispersão, mapa coroplético, superfície de dados) → acervo/geradores/dados-3d.js; depois o objeto fino com a fonte | 100–220 |
| 2 | 2 | o estado de 8 palavras sendo misturado rodada a rodada | abstracao, estrutura | transformar, ordenar, embaralhar | **objeto novo + primitiva** | primitiva que falta: grafo / rede / árvore (nós e arestas com layout) → acervo/geradores/grafo.js; depois o objeto fino com a fonte | 100–220 |
| 3 | 3 | a metáfora das tintas: cada lado mistura a sua cor secreta com a cor pública | metafora | misturar, comparar | **2D** | no próprio deck: SVG por estado / tipografia / gráfico (skills/slidex-design) (a natureza pede diagrama, não objeto) | 10–30 |
| 4 | 4 | dois pontos de uma curva elíptica e a reta que acha a soma, a curva girando no plano | abstracao | somar, projetar | **objeto novo + primitiva** | primitiva que falta: superfície e curva matemática (z = f(x, y), paramétrica, campo vetorial, atrator) → acervo/geradores/superficie.js; depois o objeto fino com a fonte | 100–220 |

## Por pedido

### 1. s1-avalanche — objeto novo + primitiva

- **Ver:** os 256 bits do SHA-256 de duas mensagens que diferem em um bit, os bits diferentes acesos · **prioridade:** alta · **papel:** explica
- **Fonte de verdade:** calculo — FIPS 180-4 (SHA-256) + vetores de teste do NIST CAVP; o cálculo executado de verdade
- **Primitiva:** visualização de dados 3D (barras, dispersão, mapa coroplético, superfície de dados) — **falta** (construir em acervo/geradores/) (por pedido (visual))
- **Caminho:** primitiva que falta: visualização de dados 3D (barras, dispersão, mapa coroplético, superfície de dados) → acervo/geradores/dados-3d.js; depois o objeto fino com a fonte · **estimativa:** 100–220 min (US$ 25–55)
- **Portões:** referência/fonte antes · abstracao: teste numérico: vetores oficiais, invariantes, comparação com a implementação de referência · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de criptografia
- **Enquanto isso (2D):** duas grades SVG 16×16 de bits, as diferenças acesas

### 2. s2-rodadas — objeto novo + primitiva

- **Ver:** o estado de 8 palavras sendo misturado rodada a rodada · **prioridade:** media · **papel:** explica
- **Fonte de verdade:** norma — FIPS 180-4 §6.2 (função de compressão)
- **Primitiva:** grafo / rede / árvore (nós e arestas com layout) — **falta** (construir em acervo/geradores/) (por natureza + verbos; alternativas: superficie, crescimento)
- **Caminho:** primitiva que falta: grafo / rede / árvore (nós e arestas com layout) → acervo/geradores/grafo.js; depois o objeto fino com a fonte · **estimativa:** 100–220 min (US$ 25–55)
- **Portões:** referência/fonte antes · abstracao: teste numérico: vetores oficiais, invariantes, comparação com a implementação de referência · estrutura: cada nó e aresta tem origem citada; nada a mais; contagens e ordem iguais às da fonte · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de criptografia
- **Enquanto isso (2D):** diagrama SVG de uma rodada, uma operação por clique

### 3. s3-tintas — 2D

- **Ver:** a metáfora das tintas: cada lado mistura a sua cor secreta com a cor pública · **prioridade:** baixa · **papel:** explica
- **Fonte de verdade:** autor — roteiro (metáfora do autor do curso)
- **Caminho:** no próprio deck: SVG por estado / tipografia / gráfico (skills/slidex-design) (a natureza pede diagrama, não objeto) · **estimativa:** 10–30 min (US$ 3–8)
- **Portões:** referência/fonte antes · metafora: a frase do original que a metáfora encena; nenhum mecanismo a mais · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de criptografia
- **Enquanto isso (2D):** três baldes em SVG, um passo por clique

### 4. s4-curva — objeto novo + primitiva

- **Ver:** dois pontos de uma curva elíptica e a reta que acha a soma, a curva girando no plano · **prioridade:** media · **papel:** explica
- **Fonte de verdade:** norma — RFC 7748 / RFC 8032 (curvas e vetores de teste); a curva real y² = x³ + ax + b avaliada
- **Primitiva:** superfície e curva matemática (z = f(x, y), paramétrica, campo vetorial, atrator) — **falta** (construir em acervo/geradores/) (por natureza + verbos; alternativas: grafo, crescimento)
- **Caminho:** primitiva que falta: superfície e curva matemática (z = f(x, y), paramétrica, campo vetorial, atrator) → acervo/geradores/superficie.js; depois o objeto fino com a fonte · **estimativa:** 100–220 min (US$ 25–55)
- **Portões:** referência/fonte antes · abstracao: teste numérico: vetores oficiais, invariantes, comparação com a implementação de referência · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de criptografia
- **Enquanto isso (2D):** gráfico SVG da curva com a construção geométrica

## O que falta do autor

1. nada

## Ordem sugerida

1. Pedido 1 (s1-avalanche, alta): objeto novo + primitiva, 100–220 min.
2. Pedido 2 (s2-rodadas, media): objeto novo + primitiva, 100–220 min.
3. Pedido 4 (s4-curva, media): objeto novo + primitiva, 100–220 min.

Recusados e 2D entram no deck já, pela alternativa 2D; cada objeto entra no lugar dela quando passar nos portões (nível piloto) e o autor aprovar.
