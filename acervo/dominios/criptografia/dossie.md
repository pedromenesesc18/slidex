# Dossiê · Criptografia

> Estado: **pesquisado** — nicho de TESTE da esteira (2026-12-06): fontes reais, pesquisadas e conferidas por link; nenhum especialista do nicho conferiu ainda. Criado com `esteira.mjs dossie criptografia`; procedimento: `skills/slidex-esteira/references/dossie.md`. Roteiro fictício e plano: `../_testes/criptografia/`.
> **Regra:** o dossiê guarda FONTES e CRITÉRIOS, nunca fato de aula. Nenhuma medida, data ou afirmação do nicho entra aqui como verdade: entra a fonte onde ela está e como conferir.

## 1. O nicho em uma frase

Aulas de criptografia e segurança (computação, matemática, direito digital). Quem reprova: o criptógrafo ou engenheiro de segurança — vê na hora um "hash" desenhado que não é o cálculo real, uma metáfora tomada como mecanismo, uma curva elíptica sobre os reais apresentada como a usada na prática sem dizer.

## 2. Naturezas que mais aparecem

| Natureza | Exemplo de pedido |
|---|---|
| `abstracao` | o efeito avalanche de um hash, calculado de verdade (vetores oficiais) |
| `estrutura` | as rodadas de uma função de compressão (o documento da norma) |
| `metafora` | troca de chaves como "misturar tintas" (do autor, marcada como metáfora) |
| `abstracao` | a soma de pontos numa curva (geometria executada) |
| `marca` | logotipos de produtos/empresas de segurança (recusa) |

## 3. Fontes de verdade

| # | Fonte (URL / DOI) | Tipo | Serve para (natureza) | Licença / como citar | Conferida em |
|---|---|---|---|---|---|
| 1 | https://csrc.nist.gov/pubs/fips/180-4/upd1/final — FIPS 180-4 (Secure Hash Standard) | norma | definição de SHA-1/SHA-2 (`abstracao`, `estrutura`) | documento do governo dos EUA (domínio público); citar | 2026-12-06 (HTTP 200) |
| 2 | https://csrc.nist.gov/projects/cryptographic-algorithm-validation-program/secure-hashing | vetores de teste | resultados esperados para conferir o cálculo (`abstracao`) | domínio público (NIST); citar | 2026-12-06 (HTTP 200) |
| 3 | https://csrc.nist.gov/pubs/fips/197/final — FIPS 197 (AES) | norma | rodadas do AES (`estrutura`) | domínio público (NIST) | 2026-12-06 (HTTP 200) |
| 4 | https://www.rfc-editor.org/rfc/rfc8017 (PKCS #1 / RSA), https://www.rfc-editor.org/rfc/rfc7748 (curvas X25519/X448), https://www.rfc-editor.org/rfc/rfc8032 (EdDSA) | norma (IETF) | algoritmos e vetores de teste (`abstracao`) | texto da IETF (licença do IETF Trust; citar o RFC) | 2026-12-06 (HTTP 200) |

## 4. Licenças aceitáveis e o que recusar

Normas NIST e RFCs: citar. O cálculo é nosso (código executado no objeto ou no build), com os vetores oficiais na conferência. Logotipos de produtos, marcas de empresas → recusar. Metáfora só do autor.

## 5. Critérios de "pronto" (além dos portões universais)

- Todo valor mostrado (bits, estados, resumos) sai do cálculo executado; a conferência roda os vetores de teste oficiais e reprova se um bit divergir.
- Contagens (rodadas, palavras, bits) = as da norma citada, com a seção.
- Metáfora rotulada como metáfora; nada de "mecanismo" a mais.
- Curva sobre os reais é ilustração da operação de grupo; se a aula fala de criptografia real (corpo finito), dizer ou mostrar o corpo finito.

## 6. Vocabulário de verbos do nicho

comparar · destacar (bits que mudaram) · transformar · embaralhar/misturar (codificar) · ordenar (rodadas) · somar (pontos — verbo sem grupo: capacidade a construir) · projetar · ler.

## 7. Armadilhas conhecidas

- Bits "aleatórios" desenhados para parecer um hash: sem o cálculo, é invenção.
- Endianness e representação (hex × bits) trocadas: teste com o vetor oficial.
- "Misturar tintas" vira explicação técnica sem aviso.
- Curva elíptica sobre os reais apresentada como a dos sistemas reais sem dizer.

## 8. Objetos e cenas do acervo neste nicho

Nenhum ainda. O plano de teste (`../_testes/criptografia/plano.md`) diz o que seria preciso. `node acervo/ferramentas/esteira.mjs capacidades --dominio criptografia`.

## 9. Histórico

- 2026-12-06: esqueleto (`esteira.mjs dossie criptografia`), pesquisa das fontes (≥ 3, links conferidos), critérios e armadilhas a partir da pesquisa — prova de generalidade da esteira.
