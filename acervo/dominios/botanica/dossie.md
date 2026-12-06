# Dossiê · Botânica — filotaxia e crescimento

> Estado: **pesquisado** — nicho de TESTE da esteira (2026-12-06): fontes reais, pesquisadas e conferidas por link; nenhum especialista do nicho conferiu ainda. Criado com `esteira.mjs dossie botanica`; procedimento: `skills/slidex-esteira/references/dossie.md`. Roteiro fictício e plano: `../_testes/botanica/`.
> **Regra:** o dossiê guarda FONTES e CRITÉRIOS, nunca fato de aula. Nenhuma medida, data ou afirmação do nicho entra aqui como verdade: entra a fonte onde ela está e como conferir.

## 1. O nicho em uma frase

Aulas de botânica, biologia do desenvolvimento e matemática aplicada. Quem reprova: o botânico ou o matemático — vê na hora um capítulo de girassol "perfeito" apresentado como regra universal, contagens de espirais inventadas, um ângulo diferente do modelo citado.

## 2. Naturezas que mais aparecem

| Natureza | Exemplo de pedido |
|---|---|
| `vivo + abstracao` | o capítulo do girassol crescendo semente a semente (modelo publicado) |
| `dado + vivo` | contagens reais de espirais (conjunto de dados aberto) |
| `abstracao` | o mesmo modelo com outros ângulos (comparação calculada) |
| `obra` | pinturas de girassóis (licença da reprodução) |
| `forma` | exsicatas e fotos de herbário (licença por imagem) |

## 3. Fontes de verdade

| # | Fonte (URL / DOI) | Tipo | Serve para (natureza) | Licença / como citar | Conferida em |
|---|---|---|---|---|---|
| 1 | Vogel H. (1979) "A better way to construct the sunflower head", *Math Biosci* 44:179–189, doi:10.1016/0025-5564(79)90080-4 | literatura (modelo) | modelo de filotaxia (`abstracao`, `vivo`) | citar | 2026-12-06 (DOI resolve) |
| 2 | Swinton J, Ochu E. (2016) *R Soc Open Sci* 3:160091, https://pmc.ncbi.nlm.nih.gov/articles/PMC4892450/ ; dados: Dryad doi:10.5061/dryad.f9k77 | literatura + base pública | contagens reais de parastíquias em capítulos (`dado`, `vivo`): a variação real, inclusive não-Fibonacci | artigo CC BY; dados no Dryad (CC0 — conferir na página) | 2026-12-06 (PMC 200; Dryad bloqueia robô, conferido por busca) |
| 3 | Douady S, Couder Y. (1992) *Phys Rev Lett* 68:2098, doi:10.1103/PhysRevLett.68.2098 | literatura | filotaxia como processo físico de auto-organização (`processo`) | citar | 2026-12-06 (conferido por busca/DOI; a APS bloqueia robô) |
| 4 | http://algorithmicbotany.org/papers/#abop — Prusinkiewicz & Lindenmayer, *The Algorithmic Beauty of Plants* (1990) | literatura (livro aberto) | L-systems e modelos de crescimento (`abstracao`, `vivo`) | PDF disponibilizado pelos autores; citar | 2026-12-06 (HTTP 200) |
| 5 | https://floradobrasil.jbrj.gov.br/ | base pública | nomes e ocorrência de espécies (`dado`) | citar a Flora e Funga do Brasil (JBRJ) | 2026-12-06 (HTTP 200) |

## 4. Licenças aceitáveis e o que recusar

Modelos publicados: implementação nossa com citação. Dados Dryad (CC0) e artigos CC BY: com crédito. Fotos de herbário e de natureza: licença por imagem. Pinturas: domínio público + licença da reprodução (sem a segunda → recusar).

## 5. Critérios de "pronto" (além dos portões universais)

- O gerador implementa o modelo citado (fórmula e parâmetros na ficha); a malha é lida de volta (ângulo entre sementes consecutivas, raio por índice) e bate com o modelo.
- Contagens mostradas como dado vêm do conjunto de dados (arquivo, versão), incluindo as não-Fibonacci — o modelo idealizado não substitui a variação real.
- Comparação de ângulos: os três capítulos pelo mesmo código, só o ângulo muda.
- "Regra universal" só se a fonte disser.

## 6. Vocabulário de verbos do nicho

crescer · girar · ramificar · comparar · destacar (espirais) · contar (ler) · transformar.

## 7. Armadilhas conhecidas

- O girassol "perfeito" de Fibonacci como regra: os dados reais mostram exceções.
- Ângulo arredondado sem dizer.
- Contagens de espirais "plausíveis" inventadas para o slide.
- Pintura famosa usada sem a licença da reprodução.

## 8. Objetos e cenas do acervo neste nicho

Nenhum ainda. O plano de teste (`../_testes/botanica/plano.md`) diz o que seria preciso. `node acervo/ferramentas/esteira.mjs capacidades --dominio botanica`.

## 9. Histórico

- 2026-12-06: esqueleto (`esteira.mjs dossie botanica`), pesquisa das fontes (≥ 3, links conferidos), critérios e armadilhas a partir da pesquisa — prova de generalidade da esteira.
