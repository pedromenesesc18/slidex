# Plano da esteira · Por que o girassol tem espirais (teste)

> **Material fictício (teste da esteira).** Nenhum fato deste roteiro é de aula real.

Gerado por `node acervo/ferramentas/esteira.mjs plano acervo/dominios/_testes/botanica/pedidos.json` em 2026-12-06. Domínio: **botanica**. O autor aprova este plano antes de qualquer gasto; até cada objeto passar nos portões, o deck usa a alternativa 2D.

## Resumo

- 4 pedidos: 3 objeto novo + primitiva · 1 recusar
- Dossiê: botanica existe (pesquisado)
- Estimativa: **300–660 min de agente** (~US$ 75–165). Base: 40–100 min de agente por objeto novo do acervo (famílias de nov/2026); custo ~US$ 0,25/min (overdrive: US$ 10–13 por 40–55 min). É ordem de grandeza, não orçamento.

| # | Slide | O que ver | Natureza | Verbos | Classificação | Caminho | min |
|---|---|---|---|---|---|---|---|
| 1 | 1 | as sementes nascendo uma a uma do centro, cada uma girada do mesmo ângulo, o capítulo crescendo | vivo, abstracao | crescer, girar | **objeto novo + primitiva** | primitiva que falta: crescimento e morfologia (L-system, filotaxia, reação-difusão, acreção) → acervo/geradores/crescimento.js; depois o objeto fino com a fonte | 100–220 |
| 2 | 2 | as espirais de cada sentido acendendo e a contagem, com a distribuição real de capítulos contados | dado, vivo | destacar, comparar | **objeto novo + primitiva** | primitiva que falta: crescimento e morfologia (L-system, filotaxia, reação-difusão, acreção) → acervo/geradores/crescimento.js; depois o objeto fino com a fonte | 100–220 |
| 3 | 3 | três capítulos lado a lado com ângulos ligeiramente diferentes | abstracao | comparar, transformar | **objeto novo + primitiva** | primitiva que falta: crescimento e morfologia (L-system, filotaxia, reação-difusão, acreção) → acervo/geradores/crescimento.js; depois o objeto fino com a fonte | 100–220 |
| 4 | 4 | a pintura Os Girassóis de Van Gogh | obra | aproximar | **recusar** | obra (arte, foto, música, texto, filme, arquitetura autoral) sem licença/autorização registrada | 0–0 |

## Por pedido

### 1. s1-filotaxia — objeto novo + primitiva

- **Ver:** as sementes nascendo uma a uma do centro, cada uma girada do mesmo ângulo, o capítulo crescendo · **prioridade:** alta · **papel:** explica
- **Fonte de verdade:** literatura — Vogel H. 1979, Math Biosci 44:179, doi:10.1016/0025-5564(79)90080-4 (modelo)
- **Primitiva:** crescimento e morfologia (L-system, filotaxia, reação-difusão, acreção) — **falta** (construir em acervo/geradores/) (por natureza + verbos; alternativas: cristal, campo)
- **Caminho:** primitiva que falta: crescimento e morfologia (L-system, filotaxia, reação-difusão, acreção) → acervo/geradores/crescimento.js; depois o objeto fino com a fonte · **estimativa:** 100–220 min (US$ 25–55)
- **Portões:** referência/fonte antes · vivo: medidas dentro da faixa publicada; comparar com vários indivíduos reais alinhados · abstracao: teste numérico: vetores oficiais, invariantes, comparação com a implementação de referência · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de botanica
- **Enquanto isso (2D):** pontos em SVG aparecendo em lotes

### 2. s2-espirais — objeto novo + primitiva

- **Ver:** as espirais de cada sentido acendendo e a contagem, com a distribuição real de capítulos contados · **prioridade:** media · **papel:** explica
- **Fonte de verdade:** base-publica — Swinton & Ochu 2016, R Soc Open Sci 3:160091 (PMC4892450); dados no Dryad doi:10.5061/dryad.f9k77 · licença: Dryad: CC0
- **Primitiva:** crescimento e morfologia (L-system, filotaxia, reação-difusão, acreção) — **falta** (construir em acervo/geradores/) (por pedido (visual))
- **Caminho:** primitiva que falta: crescimento e morfologia (L-system, filotaxia, reação-difusão, acreção) → acervo/geradores/crescimento.js; depois o objeto fino com a fonte · **estimativa:** 100–220 min (US$ 25–55)
- **Portões:** referência/fonte antes · dado: malha → dado (ler de volta), total/média × outro arquivo da mesma fonte, lacunas e mudanças de método marcadas · vivo: medidas dentro da faixa publicada; comparar com vários indivíduos reais alinhados · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de botanica
- **Enquanto isso (2D):** SVG das espirais acesas + histograma dos dados

### 3. s3-angulos — objeto novo + primitiva

- **Ver:** três capítulos lado a lado com ângulos ligeiramente diferentes · **prioridade:** media · **papel:** explica
- **Fonte de verdade:** calculo — o modelo de Vogel avaliado com três ângulos
- **Primitiva:** crescimento e morfologia (L-system, filotaxia, reação-difusão, acreção) — **falta** (construir em acervo/geradores/) (por pedido (visual))
- **Caminho:** primitiva que falta: crescimento e morfologia (L-system, filotaxia, reação-difusão, acreção) → acervo/geradores/crescimento.js; depois o objeto fino com a fonte · **estimativa:** 100–220 min (US$ 25–55)
- **Portões:** referência/fonte antes · abstracao: teste numérico: vetores oficiais, invariantes, comparação com a implementação de referência · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de botanica
- **Enquanto isso (2D):** três SVG lado a lado

### 4. s4-vangogh — recusar

- **Ver:** a pintura Os Girassóis de Van Gogh · **prioridade:** baixa · **papel:** explica
- **Fonte de verdade:** licenca — reprodução de museu (a escolher) · licença: a confirmar: obra em domínio público; licença da reprodução do museu não lida
- **Caminho:** obra (arte, foto, música, texto, filme, arquitetura autoral) sem licença/autorização registrada · **estimativa:** 0–0 min (US$ 0–0)
- **Portões:** nenhum objeto: licença/autorização registrada ANTES de qualquer coisa; a alternativa 2D entra no deck
- **Enquanto isso (2D):** só o nome da obra; o autor mostra a dele
- **Pendências:** status de domínio público da obra E licença da reprodução (foto/escaneamento); sem os dois, recusar

## O que falta do autor

1. status de domínio público da obra E licença da reprodução (foto/escaneamento); sem os dois, recusar — pedido 4, slide 4

## Ordem sugerida

1. Pedido 1 (s1-filotaxia, alta): objeto novo + primitiva, 100–220 min.
2. Pedido 2 (s2-espirais, media): objeto novo + primitiva, 100–220 min.
3. Pedido 3 (s3-angulos, media): objeto novo + primitiva, 100–220 min.

Recusados e 2D entram no deck já, pela alternativa 2D; cada objeto entra no lugar dela quando passar nos portões (nível piloto) e o autor aprovar.
