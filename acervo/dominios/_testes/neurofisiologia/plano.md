# Plano da esteira · O potencial de ação (teste)

> **Material fictício (teste da esteira).** Nenhum fato deste roteiro é de aula real.

Gerado por `node acervo/ferramentas/esteira.mjs plano acervo/dominios/_testes/neurofisiologia/pedidos.json` em 2026-12-06. Domínio: **neurofisiologia**. O autor aprova este plano antes de qualquer gasto; até cada objeto passar nos portões, o deck usa a alternativa 2D.

## Resumo

- 4 pedidos: 2 objeto novo · 2 objeto novo + primitiva
- Dossiê: neurofisiologia existe (pesquisado)
- Estimativa: **280–640 min de agente** (~US$ 70–160). Base: 40–100 min de agente por objeto novo do acervo (famílias de nov/2026); custo ~US$ 0,25/min (overdrive: US$ 10–13 por 40–55 min). É ordem de grandeza, não orçamento.

| # | Slide | O que ver | Natureza | Verbos | Classificação | Caminho | min |
|---|---|---|---|---|---|---|---|
| 1 | 1 | um neurônio piramidal real (árvore dendrítica e axônio) girando | forma, vivo | girar, aproximar, rotular | **objeto novo** | trilho / curva 3D (peça que segue um caminho) (nucleo/nucleo.js (trilho) — lima-niti.seguir, cone-guta) | 40–100 |
| 2 | 2 | o pulso viajando ao longo do axônio, a região despolarizada andando | processo | seguir, fluir, oscilar | **objeto novo + primitiva** | primitiva que falta: partículas e fluido (instâncias + integrador) → acervo/geradores/particulas.js; depois o objeto fino com a fonte | 100–220 |
| 3 | 3 | um canal de Na+ abrindo e íons entrando; depois K+ saindo | mecanismo, processo | abrir, fluir | **objeto novo + primitiva** | primitiva que falta: partículas e fluido (instâncias + integrador) → acervo/geradores/particulas.js; depois o objeto fino com a fonte | 100–220 |
| 4 | 4 | a curva de voltagem × tempo de um potencial de ação se desenhando | processo | crescer, comparar | **objeto novo** | série temporal (fita linha ↔ espiral, tendência, destaque) (geradores/serie-temporal.js (piloto: co2-mauna-loa)) | 40–100 |

## Por pedido

### 1. s1-neuronio — objeto novo

- **Ver:** um neurônio piramidal real (árvore dendrítica e axônio) girando · **prioridade:** alta · **papel:** explica
- **Fonte de verdade:** base-publica — NeuroMorpho.Org (reconstrução SWC de um neurônio piramidal; escolher a célula) · licença: por reconstrução (ler na página da célula; NeuroMorpho pede citação do artigo de origem)
- **Primitiva:** trilho / curva 3D (peça que segue um caminho) — existe: nucleo/nucleo.js (trilho) — lima-niti.seguir, cone-guta (por pedido (visual))
- **Caminho:** trilho / curva 3D (peça que segue um caminho) (nucleo/nucleo.js (trilho) — lima-niti.seguir, cone-guta) · **estimativa:** 40–100 min (US$ 10–25)
- **Portões:** referência/fonte antes · forma: silhueta × foto (IoU), medidas da malha × tabela, paridade com um vizinho de família, encaixe · vivo: medidas dentro da faixa publicada; comparar com vários indivíduos reais alinhados · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de neurofisiologia
- **Enquanto isso (2D):** prancha esquemática do neurônio (SVG) com as partes acesas uma por clique

### 2. s2-propagacao — objeto novo + primitiva

- **Ver:** o pulso viajando ao longo do axônio, a região despolarizada andando · **prioridade:** alta · **papel:** explica
- **Fonte de verdade:** literatura — Hodgkin & Huxley 1952, J Physiol 117:500, PMC1392413 (equações e parâmetros)
- **Primitiva:** partículas e fluido (instâncias + integrador) — **falta** (construir em acervo/geradores/) (por natureza + verbos; alternativas: trilho, superficie)
- **Caminho:** primitiva que falta: partículas e fluido (instâncias + integrador) → acervo/geradores/particulas.js; depois o objeto fino com a fonte · **estimativa:** 100–220 min (US$ 25–55)
- **Portões:** referência/fonte antes · processo: simulação × valores publicados (curva, constante, tempo), conservação (massa, energia, carga), unidades e sinais · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de neurofisiologia
- **Enquanto isso (2D):** axônio em SVG com a faixa despolarizada andando (CSS)

### 3. s3-canais — objeto novo + primitiva

- **Ver:** um canal de Na+ abrindo e íons entrando; depois K+ saindo · **prioridade:** media · **papel:** explica
- **Fonte de verdade:** literatura — OpenStax Anatomy and Physiology 2e, cap. 12 (CC BY 4.0)
- **Primitiva:** partículas e fluido (instâncias + integrador) — **falta** (construir em acervo/geradores/) (por natureza + verbos; alternativas: torno, trilho)
- **Caminho:** primitiva que falta: partículas e fluido (instâncias + integrador) → acervo/geradores/particulas.js; depois o objeto fino com a fonte · **estimativa:** 100–220 min (US$ 25–55)
- **Portões:** referência/fonte antes · mecanismo: juntas e graus de liberdade, nada atravessa nada, sentido de giro e razão de transmissão medidos (teste com sinal) · processo: simulação × valores publicados (curva, constante, tempo), conservação (massa, energia, carga), unidades e sinais · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de neurofisiologia
- **Enquanto isso (2D):** SVG por estado: fechado → aberto Na+ → aberto K+

### 4. s4-curva — objeto novo

- **Ver:** a curva de voltagem × tempo de um potencial de ação se desenhando · **prioridade:** alta · **papel:** explica
- **Fonte de verdade:** calculo — simulação das equações de Hodgkin-Huxley 1952 (parâmetros do artigo), conferida contra os valores publicados
- **Primitiva:** série temporal (fita linha ↔ espiral, tendência, destaque) — existe: geradores/serie-temporal.js (piloto: co2-mauna-loa) (por pedido (visual))
- **Caminho:** série temporal (fita linha ↔ espiral, tendência, destaque) (geradores/serie-temporal.js (piloto: co2-mauna-loa)) · **estimativa:** 40–100 min (US$ 10–25)
- **Portões:** referência/fonte antes · processo: simulação × valores publicados (curva, constante, tempo), conservação (massa, energia, carga), unidades e sinais · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de neurofisiologia
- **Enquanto isso (2D):** gráfico SVG da curva, um trecho por clique

## O que falta do autor

1. nada

## Ordem sugerida

1. Pedido 1 (s1-neuronio, alta): objeto novo, 40–100 min.
2. Pedido 4 (s4-curva, alta): objeto novo, 40–100 min.
3. Pedido 2 (s2-propagacao, alta): objeto novo + primitiva, 100–220 min.
4. Pedido 3 (s3-canais, media): objeto novo + primitiva, 100–220 min.

Recusados e 2D entram no deck já, pela alternativa 2D; cada objeto entra no lugar dela quando passar nos portões (nível piloto) e o autor aprovar.
