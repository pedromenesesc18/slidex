# Dossiê · História da arte — perspectiva no Renascimento

> Estado: **pesquisado** — nicho de TESTE da esteira (2026-12-06): fontes reais, pesquisadas e conferidas por link; nenhum especialista do nicho conferiu ainda. Criado com `esteira.mjs dossie historia-da-arte`; procedimento: `skills/slidex-esteira/references/dossie.md`. Roteiro fictício e plano: `../_testes/historia-da-arte/`.
> **Regra:** o dossiê guarda FONTES e CRITÉRIOS, nunca fato de aula. Nenhuma medida, data ou afirmação do nicho entra aqui como verdade: entra a fonte onde ela está e como conferir.

## 1. O nicho em uma frase

Aulas de história da arte, arquitetura e desenho. Quem reprova: o historiador da arte — vê na hora uma obra recriada como se fosse a original, uma "reconstrução" apresentada como fato, linhas de fuga traçadas de olho que não convergem, uma leitura tradicional dita como certeza.

## 2. Naturezas que mais aparecem

| Natureza | Exemplo de pedido |
|---|---|
| `obra` | a reprodução de um afresco em domínio público (licença da reprodução) |
| `abstracao` | a construção perspectiva (linhas medidas, ponto de fuga calculado) |
| `historia + hipotese` | a arquitetura pintada reconstruída em 3D (marcada como reconstrução) |
| `pessoa/obra` | rostos de figuras históricas na obra (dentro da obra; leitura historiográfica citada) |

## 3. Fontes de verdade

| # | Fonte (URL / DOI) | Tipo | Serve para (natureza) | Licença / como citar | Conferida em |
|---|---|---|---|---|---|
| 1 | https://commons.wikimedia.org/wiki/File:%22The_School_of_Athens%22_by_Raffaello_Sanzio_da_Urbino.jpg | reprodução | a obra em alta resolução (`obra`) | obra em domínio público + reprodução fiel sob PD-Art (ver a página do arquivo) | 2026-12-06 (HTTP 200) |
| 2 | https://commons.wikimedia.org/wiki/Commons:Reuse_of_PD-Art_photographs | norma de uso | quando a foto de uma obra 2D em domínio público é livre, e as exceções por país (`obra`) | ler as ressalvas por jurisdição | 2026-12-06 (HTTP 200) |
| 3 | https://www.museivaticani.va/content/museivaticani/en/collezioni/musei/stanze-di-raffaello/stanza-della-segnatura/scuola-di-atene.html | instituição detentora | dados da obra e da sala (`historia`) | imagens do museu: direitos do museu (não usar sem permissão); texto como referência | 2026-12-06 (HTTP 200) |
| 4 | https://la.wikisource.org/wiki/De_pictura — Alberti, *De pictura* (1435) | fonte primária | a construção perspectiva descrita na época (`abstracao`, `historia`) | texto em domínio público | 2026-12-06 (HTTP 200) |
| 5 | https://www.planalto.gov.br/ccivil_03/leis/l9610.htm — Lei 9.610/1998, art. 41 (domínio público: 70 anos após a morte) | norma | status de domínio público no Brasil (`obra`) | citar | 2026-12-06 (HTTP 200) |

## 4. Licenças aceitáveis e o que recusar

Obra em domínio público: sim; a REPRODUÇÃO precisa de licença própria (PD-Art no Commons, open access de museus como CC0). Imagens de museus sem licença aberta → recusar. Obra protegida (autor morto há menos de 70 anos, no Brasil) → recusar ou só citar. Reconstrução 3D é nossa (forma desenhada + fontes), marcada como reconstrução.

## 5. Critérios de "pronto" (além dos portões universais)

- Linhas de fuga: os segmentos são medidos na reprodução (pixels registrados) e o ponto de fuga é CALCULADO (mínimos quadrados), com o erro de convergência mostrado; nada traçado de olho.
- A reprodução nunca é alterada (cor, recorte declarado) e leva o crédito/licença.
- Reconstrução 3D marcada "reconstrução" no slide; cada medida da sala vem da geometria da imagem ou de estudo citado.
- Leitura tradicional (ex.: quem é quem nos rostos) citada como leitura, com a fonte.

## 6. Vocabulário de verbos do nicho

convergir · projetar · aproximar · revelar · destacar · comparar · entrar (na sala).

## 7. Armadilhas conhecidas

- Foto de museu achada na web tratada como livre.
- Ponto de fuga "quase" convergente desenhado à mão.
- Reconstrução apresentada como a sala real.
- Recolorir ou "restaurar" a obra no deck.

## 8. Objetos e cenas do acervo neste nicho

Nenhum ainda. O plano de teste (`../_testes/historia-da-arte/plano.md`) diz o que seria preciso. `node acervo/ferramentas/esteira.mjs capacidades --dominio historia-da-arte`.

## 9. Histórico

- 2026-12-06: esqueleto (`esteira.mjs dossie historia-da-arte`), pesquisa das fontes (≥ 3, links conferidos), critérios e armadilhas a partir da pesquisa — prova de generalidade da esteira.
