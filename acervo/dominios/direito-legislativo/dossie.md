# Dossiê · Direito — processo legislativo brasileiro

> Estado: **pesquisado** — nicho de TESTE da esteira (2026-12-06): fontes reais, pesquisadas e conferidas por link; nenhum especialista do nicho conferiu ainda. Criado com `esteira.mjs dossie direito-legislativo`; procedimento: `skills/slidex-esteira/references/dossie.md`. Roteiro fictício e plano: `../_testes/direito-legislativo/`.
> **Regra:** o dossiê guarda FONTES e CRITÉRIOS, nunca fato de aula. Nenhuma medida, data ou afirmação do nicho entra aqui como verdade: entra a fonte onde ela está e como conferir.

## 1. O nicho em uma frase

Aulas de direito constitucional, ciência política, cidadania. Quem reprova: o professor de direito constitucional ou o servidor do Legislativo — vê na hora uma etapa fora de ordem, um prazo sem artigo, um caso "real" com datas inventadas, foto de parlamentar usada sem crédito/licença.

## 2. Naturezas que mais aparecem

| Natureza | Exemplo de pedido |
|---|---|
| `estrutura` | o fluxo da tramitação (2D por padrão), cada etapa com o artigo da Constituição |
| `dado + historia` | um projeto real no tempo, com as datas da API de dados abertos |
| `pessoa` | fotos de parlamentares e do plenário (direito de imagem; licença da agência) |
| `lugar` | o plenário como espaço (planta, sem pessoas) |

## 3. Fontes de verdade

| # | Fonte (URL / DOI) | Tipo | Serve para (natureza) | Licença / como citar | Conferida em |
|---|---|---|---|---|---|
| 1 | https://www.planalto.gov.br/ccivil_03/constituicao/constituicao.htm — Constituição Federal de 1988 (arts. 59–69) | norma (documento primário) | etapas, quóruns, prazos (`estrutura`) | Lei 9.610/98 art. 8º, IV: textos de leis não são objeto de proteção autoral; citar o artigo | 2026-12-06 (HTTP 200) |
| 2 | https://dadosabertos.camara.leg.br/ (API: https://dadosabertos.camara.leg.br/swagger/api.html) | base pública | proposições e tramitações com datas (`dado`, `historia`) | dados abertos governamentais; citar a Câmara dos Deputados e a data da consulta | 2026-12-06 (HTTP 200) |
| 3 | https://www12.senado.leg.br/dados-abertos | base pública | matérias e tramitação no Senado (`dado`) | dados abertos; citar o Senado Federal | 2026-12-06 (HTTP 200) |
| 4 | https://www.lexml.gov.br/ | base pública (normas) | texto e identificação de normas e projetos (`estrutura`) | dados públicos; citar | 2026-12-06 (HTTP 200) |
| 5 | https://www.planalto.gov.br/ccivil_03/leis/l9610.htm — Lei 9.610/1998 | norma | o que é e o que não é protegido (textos oficiais × fotos) (`obra`, `pessoa`) | citar | 2026-12-06 (HTTP 200) |

## 4. Licenças aceitáveis e o que recusar

Textos de lei e atos oficiais: livres (Lei 9.610 art. 8º IV). Dados abertos da Câmara/Senado: com citação e data da consulta. Fotos de agências oficiais: só com a licença lida na página da foto (crédito ao fotógrafo); sem licença verificada → recusar. Imagem de pessoa: Código Civil art. 20 — com autorização ou nas hipóteses legais; na dúvida, a esteira recusa.

## 5. Critérios de "pronto" (além dos portões universais)

- Cada etapa/aresta do fluxo cita o artigo (e o parágrafo) da Constituição ou do regimento.
- Caso real: cada data e evento vem da API (id da proposição e data da consulta registrados); nenhuma etapa preenchida por inferência.
- Ordem e ramos (veto, derrubada) = os do texto; o que o texto não diz não vira ramo.
- Linha do tempo com escala proporcional (ou declaradamente não proporcional).

## 6. Vocabulário de verbos do nicho

seguir · ordenar · decidir (veto/derrubada) · comparar (casas, ritos) · destacar · aproximar.

## 7. Armadilhas conhecidas

- Ritos diferentes (lei ordinária, complementar, PEC, MP) misturados num fluxo só.
- Regimento interno mudou: citar a versão vigente na data do caso.
- Foto oficial "livre" sem a licença lida na página da foto.
- Prazos escritos de memória.

## 8. Objetos e cenas do acervo neste nicho

Nenhum ainda. O plano de teste (`../_testes/direito-legislativo/plano.md`) diz o que seria preciso. `node acervo/ferramentas/esteira.mjs capacidades --dominio direito-legislativo`.

## 9. Histórico

- 2026-12-06: esqueleto (`esteira.mjs dossie direito-legislativo`), pesquisa das fontes (≥ 3, links conferidos), critérios e armadilhas a partir da pesquisa — prova de generalidade da esteira.
