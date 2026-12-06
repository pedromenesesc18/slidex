# Dossiê · Automobilismo (história da Fórmula 1)

> Estado: **pesquisado** — nicho de TESTE da esteira (2026-12-06): fontes reais, pesquisadas e conferidas por link; nenhum especialista do nicho conferiu ainda. Criado com `esteira.mjs dossie automobilismo`; procedimento: `skills/slidex-esteira/references/dossie.md`. Roteiro fictício e plano: `../_testes/automobilismo/`.
> **Regra:** o dossiê guarda FONTES e CRITÉRIOS, nunca fato de aula. Nenhuma medida, data ou afirmação do nicho entra aqui como verdade: entra a fonte onde ela está e como conferir.

## 1. O nicho em uma frase

Aulas e palestras sobre história e engenharia do automobilismo (engenharia mecânica, design, marketing esportivo). Quem reprova: o engenheiro ou o historiador do esporte — e, do lado dos direitos, os titulares de imagem de pilotos e de marcas (equipes, patrocinadores, a própria categoria).

## 2. Naturezas que mais aparecem

| Natureza | Exemplo de pedido |
|---|---|
| `pessoa` | retrato de piloto (direito de imagem: licenciamento pela família/empresa titular) |
| `marca` | pintura de patrocinador, logotipos de equipe e da categoria |
| `forma` | a forma de um carro, SEM marcas (referência visual + regulamento técnico da época) |
| `lugar` | o traçado de um circuito (OpenStreetMap, ODbL) |
| `dado` | resultados de corridas (base comunitária; licença a ler) |

## 3. Fontes de verdade

| # | Fonte (URL / DOI) | Tipo | Serve para (natureza) | Licença / como citar | Conferida em |
|---|---|---|---|---|---|
| 1 | https://www.fia.com/regulation/category/110 — regulamentos da F1 (arquivo histórico da FIA) | norma | dimensões e limites técnicos da época (`forma`) | documento da FIA: citar; não reproduzir logotipos | 2026-12-06 (HTTP 200) |
| 2 | https://commons.wikimedia.org/wiki/Category:McLaren_MP4/4 | referência visual | fotos de carros em museus/eventos (`forma`; `marca` na pintura) | licença POR ARQUIVO (CC BY-SA etc.); a pintura de patrocinador é marca de terceiros mesmo em foto livre | 2026-12-06 (HTTP 200) |
| 3 | https://www.openstreetmap.org/copyright | base pública (geo) | traçado de circuitos (`lugar`) | ODbL 1.0; crédito "© OpenStreetMap contributors" | 2026-12-06 (HTTP 200) |
| 4 | https://github.com/jolpica/jolpica-f1 (sucessor da Ergast API) | base comunitária | resultados históricos (`dado`) | termos de uso no TERMS.md do repositório (ler antes; código Apache-2.0 não é a licença dos dados) | 2026-12-06 (conferido por busca; o GitHub bloqueia robô aqui) |
| 5 | https://www.senna.com/ — Senna Brands (licenciamento da marca e imagem de Ayrton Senna; produtos licenciados pelo Instituto Ayrton Senna) | titular de direitos | quem autoriza o uso de imagem/marca (`pessoa`, `marca`) | licenciamento comercial; pedir autorização | 2026-12-06 (conferido por busca) |
| 6 | https://www.planalto.gov.br/ccivil_03/leis/2002/l10406compilada.htm — Código Civil, art. 20 (imagem) | norma | limite do uso de imagem de pessoa (`pessoa`) | citar | 2026-12-06 (HTTP 200) |

## 4. Licenças aceitáveis e o que recusar

Pessoa (piloto): só com autorização do titular (no caso Senna, o licenciamento é da Senna Brands) ou foto que o autor tem direito de usar; sem isso, recusar e usar nome + frase. Marca (pintura de patrocinador, logotipos da equipe e da categoria): recusar; a forma genérica sem marcas pode seguir como `forma`. Traçado OSM: ODbL com crédito. Fotos Commons: licença do arquivo, mas a marca na foto continua de terceiros.

## 5. Critérios de "pronto" (além dos portões universais)

- Carro sem nenhuma marca, número de patrocinador ou padrão de pintura reconhecível como marca.
- Proporções pela referência (fotos) e limites do regulamento da época citado; o que for desenho, declarado.
- Traçado: coordenadas do OSM (id do way e data) lidas de volta; escala e norte corretos.
- Dados de resultado com a fonte e a licença lidas.

## 6. Vocabulário de verbos do nicho

girar · explodir · seguir (uma volta) · aproximar · comparar (carros, épocas) · orbitar (câmera).

## 7. Armadilhas conhecidas

- "Foto livre" no Commons com a pintura de um patrocinador: a licença da foto não libera a marca.
- Pintura histórica de tabaco/álcool: além da marca, restrições de publicidade — recusa.
- Retrato de piloto famoso "porque está em todo lugar": direito de imagem existe.
- Ergast/Jolpica: a licença do código não é a dos dados.

## 8. Objetos e cenas do acervo neste nicho

Nenhum ainda. O plano de teste (`../_testes/automobilismo/plano.md`) diz o que seria preciso. `node acervo/ferramentas/esteira.mjs capacidades --dominio automobilismo`.

## 9. Histórico

- 2026-12-06: esqueleto (`esteira.mjs dossie automobilismo`), pesquisa das fontes (≥ 3, links conferidos), critérios e armadilhas a partir da pesquisa — prova de generalidade da esteira.
