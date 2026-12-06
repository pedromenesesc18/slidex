# Plano da esteira · A perspectiva em A Escola de Atenas (teste)

> **Material fictício (teste da esteira).** Nenhum fato deste roteiro é de aula real.

Gerado por `node acervo/ferramentas/esteira.mjs plano acervo/dominios/_testes/historia-da-arte/pedidos.json` em 2026-12-06. Domínio: **historia-da-arte**. O autor aprova este plano antes de qualquer gasto; até cada objeto passar nos portões, o deck usa a alternativa 2D.

## Resumo

- 4 pedidos: 1 externo · 1 objeto novo + primitiva · 1 objeto novo · 1 2D
- Dossiê: historia-da-arte existe (pesquisado)
- Estimativa: **190–430 min de agente** (~US$ 48–108). Base: 40–100 min de agente por objeto novo do acervo (famílias de nov/2026); custo ~US$ 0,25/min (overdrive: US$ 10–13 por 40–55 min). É ordem de grandeza, não orçamento.

| # | Slide | O que ver | Natureza | Verbos | Classificação | Caminho | min |
|---|---|---|---|---|---|---|---|
| 1 | 1 | o afresco inteiro, depois aproximado no centro | obra | aproximar | **externo** | imagem/modelo com licença registrada (domínio público (Rafael †1520) + reprodução PD-Art (Commons:Reuse of PD-Art photographs)) em externos/<id>/LICENCA.md; crédito visível | 40–80 |
| 2 | 2 | as ortogonais do piso e das cornijas se estendendo até convergir num ponto | abstracao, obra | convergir, projetar | **objeto novo + primitiva** | primitiva que falta: superfície e curva matemática (z = f(x, y), paramétrica, campo vetorial, atrator) → acervo/geradores/superficie.js; depois o objeto fino com a fonte | 100–220 |
| 3 | 3 | a arquitetura pintada reconstruída em 3D, a câmera entrando nela | forma, historia, hipotese | aproximar, revelar | **objeto novo** | campo de distância orgânico (camadas, cortes com tampa) (nucleo/nucleo.js (sdf, malhar) — objetos/dente/dente.js, arcada, obturacao) | 40–100 |
| 4 | 4 | o rosto de Platão destacado, com a leitura tradicional ao lado | obra, historia | destacar, comparar | **2D** | no próprio deck: SVG por estado / tipografia / gráfico (skills/slidex-design) (a natureza pede diagrama, não objeto) | 10–30 |

## Por pedido

### 1. s1-obra — externo

- **Ver:** o afresco inteiro, depois aproximado no centro · **prioridade:** alta · **papel:** explica
- **Fonte de verdade:** licenca — Wikimedia Commons, "The School of Athens" by Raffaello Sanzio da Urbino · licença: domínio público (Rafael †1520) + reprodução PD-Art (Commons:Reuse of PD-Art photographs)
- **Caminho:** imagem/modelo com licença registrada (domínio público (Rafael †1520) + reprodução PD-Art (Commons:Reuse of PD-Art photographs)) em externos/<id>/LICENCA.md; crédito visível · **estimativa:** 40–80 min (US$ 10–20)
- **Portões:** referência/fonte antes · obra: status de domínio público e licença DA REPRODUÇÃO registrados; nada de "recriar" a obra como se fosse ela · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de historia-da-arte
- **Enquanto isso (2D):** —

### 2. s2-fuga — objeto novo + primitiva

- **Ver:** as ortogonais do piso e das cornijas se estendendo até convergir num ponto · **prioridade:** alta · **papel:** explica
- **Fonte de verdade:** calculo — geometria projetiva (Alberti, De pictura, 1435) aplicada a linhas medidas na reprodução PD-Art · licença: domínio público (Rafael †1520) + reprodução PD-Art (Commons:Reuse of PD-Art photographs)
- **Primitiva:** superfície e curva matemática (z = f(x, y), paramétrica, campo vetorial, atrator) — **falta** (construir em acervo/geradores/) (por pedido (visual))
- **Caminho:** primitiva que falta: superfície e curva matemática (z = f(x, y), paramétrica, campo vetorial, atrator) → acervo/geradores/superficie.js; depois o objeto fino com a fonte · **estimativa:** 100–220 min (US$ 25–55)
- **Portões:** referência/fonte antes · abstracao: teste numérico: vetores oficiais, invariantes, comparação com a implementação de referência · obra: status de domínio público e licença DA REPRODUÇÃO registrados; nada de "recriar" a obra como se fosse ela · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de historia-da-arte
- **Enquanto isso (2D):** linhas em SVG sobre a reprodução, uma família por clique
- Nota: a parte obra entra como externo licenciado (domínio público (Rafael †1520) + reprodução PD-Art (Commons:Reuse of PD-Art photographs)); o resto do pedido segue abaixo

### 3. s3-sala — objeto novo

- **Ver:** a arquitetura pintada reconstruída em 3D, a câmera entrando nela · **prioridade:** baixa · **papel:** explica
- **Fonte de verdade:** literatura — estudo de reconstrução publicado (a escolher pelo autor); a reconstrução é marcada como hipótese
- **Primitiva:** campo de distância orgânico (camadas, cortes com tampa) — existe: nucleo/nucleo.js (sdf, malhar) — objetos/dente/dente.js, arcada, obturacao (por pedido (visual))
- **Caminho:** campo de distância orgânico (camadas, cortes com tampa) (nucleo/nucleo.js (sdf, malhar) — objetos/dente/dente.js, arcada, obturacao) · **estimativa:** 40–100 min (US$ 10–25)
- **Portões:** referência/fonte antes · forma: silhueta × foto (IoU), medidas da malha × tabela, paridade com um vizinho de família, encaixe · historia: cada data e evento com citação; escala de tempo proporcional; reconstrução marcada como reconstrução · hipotese: faixa de incerteza visível; rótulo "projeção/modelo"; valores × a fonte do cenário · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de historia-da-arte
- **Enquanto isso (2D):** corte em SVG da planta inferida, marcado como reconstrução

### 4. s4-rostos — 2D

- **Ver:** o rosto de Platão destacado, com a leitura tradicional ao lado · **prioridade:** baixa · **papel:** explica
- **Fonte de verdade:** literatura — historiografia citada pelo autor (a leitura é tradicional, não um fato) · licença: domínio público (Rafael †1520) + reprodução PD-Art (Commons:Reuse of PD-Art photographs)
- **Caminho:** no próprio deck: SVG por estado / tipografia / gráfico (skills/slidex-design) (a natureza pede diagrama, não objeto) · **estimativa:** 10–30 min (US$ 3–8)
- **Portões:** referência/fonte antes · obra: status de domínio público e licença DA REPRODUÇÃO registrados; nada de "recriar" a obra como se fosse ela · historia: cada data e evento com citação; escala de tempo proporcional; reconstrução marcada como reconstrução · paridade visual com a referência · licença registrada · nível piloto até o autor conferir · checagens do dossiê de historia-da-arte
- **Enquanto isso (2D):** recorte da reprodução PD-Art com legenda
- Nota: a parte obra entra como externo licenciado (domínio público (Rafael †1520) + reprodução PD-Art (Commons:Reuse of PD-Art photographs)); o resto do pedido segue abaixo

## O que falta do autor

1. nada

## Ordem sugerida

1. Pedido 1 (s1-obra, alta): externo, 40–80 min.
2. Pedido 2 (s2-fuga, alta): objeto novo + primitiva, 100–220 min.
3. Pedido 3 (s3-sala, baixa): objeto novo, 40–100 min.

Recusados e 2D entram no deck já, pela alternativa 2D; cada objeto entra no lugar dela quando passar nos portões (nível piloto) e o autor aprovar.
