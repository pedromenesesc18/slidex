# O dossiê de um nicho: o que a esteira cria sozinha na primeira vez

Um nicho novo (mineralogia, direito, música, botânica…) chega sem nada: o acervo não sabe onde está a verdade dele, que licenças valem, o que um especialista reprova. O **dossiê** é onde a esteira guarda isso, uma vez, para todas as aulas seguintes do nicho: `acervo/dominios/<nicho>/dossie.md`. O de odontologia (`acervo/dominios/odontologia/dossie.md`) é o exemplo completo, montado do que o acervo já aprendeu.

## Regra de ouro

**O dossiê guarda FONTES e CRITÉRIOS, nunca fato de aula.** Não entra "o ângulo do quartzo é X", "a dose é Y", "a lei passou em Z": entra *onde* isso está (a base, a norma, o artigo), *como* conferir e *o que* recusar. Se você se pegar escrevendo um número do nicho, troque pela fonte dele. (Decisões do autor sobre o acervo — "os grampos são Golgran" — entram com as palavras e a data dele: são decisões, não fatos.)

## Quando criar

Quando `esteira.mjs plano` disser "domínio sem dossiê" e o plano tiver algo para construir (variação, objeto novo, externo). Para pedidos só `já existe`, `2D` ou `recusar`, o dossiê pode esperar. Crie **antes** do primeiro objeto: as fontes decidem o objeto, não o contrário.

```bash
node acervo/ferramentas/esteira.mjs dossie <nicho> --nome "Nome do nicho"    # esqueleto com TODOs
```

## Como preencher (pesquisa de verdade)

1. **O nicho em uma frase e quem reprova.** Quem é o especialista que olha e diz "está errado" em segundos (o professor, o perito, o músico)? Os critérios do §5 são os dele.
2. **Naturezas que o nicho pede** (`naturezas.md`), com um exemplo de pedido de cada. Isso diz que tipos de fonte procurar.
3. **Fontes de verdade (≥ 3, de tipos diferentes).** Pesquise (WebSearch/WebFetch) e **abra cada link** (ou o registro do DOI): anote o que a fonte dá, a licença lida na página e como citar. Tipos que quase todo nicho tem:
   - **norma ou documento primário** (ISO, lei, regulamento, padrão técnico: NIST/FIPS, RFC, Constituição);
   - **base pública de dados** (NOAA, IBGE, Câmara/Senado dados abertos, COD, GBIF, NeuroMorpho, Dryad);
   - **literatura revisada** (artigo seminal, revisão, livro-texto aberto como OpenStax);
   - **referência visual** (catálogo de fabricante, acervo de museu com licença aberta, Wikimedia Commons com a licença de cada arquivo);
   - **o titular de direitos** quando há pessoa, marca ou obra (quem licencia, como pedir).
   Site que bloqueia robô (403) não é fonte inexistente: confirme por busca e anote "conferido por busca".
4. **Licenças aceitáveis e o que recusar.** Do mais aberto ao mais restrito: domínio público / CC0 → CC BY (crédito) → dados governamentais com citação → CC BY-SA / NC (só `externos/`, avise sobre o HTML único) → "uso educacional pessoal" (só no deck do autor, não no acervo) → sem licença (recusa). Pessoa, marca e obra: a regra de `naturezas.md`.
5. **Critérios de "pronto" do nicho** — as checagens que o especialista faria, escritas como medida: "ângulos entre faces × tabela da base", "vetores de teste oficiais passam", "cada etapa do fluxo cita o artigo da lei", "a forma de onda tem as frequências da fonte". Cada uma, quando possível, vira linha de `conferir.mjs` (`portoes.md`).
6. **Vocabulário de verbos** que os slides do nicho pedem e o grupo universal de cada (`esteira.mjs verbos`). Verbo recorrente sem grupo → acrescente a `VERBOS` em `esteira.mjs`.
7. **Armadilhas** — o que parece certo e não é. Começa com o que a pesquisa já mostra (convenções, unidades, sentidos, idealizações que o especialista reprova) e cresce com o uso.
8. **Objetos e cenas do acervo no nicho** — `esteira.mjs capacidades --dominio <nicho>`; aponte para as fichas onde estão, sem mover nada.

## Estados

| Estado | Significa |
|---|---|
| `esqueleto` | criado pela ferramenta, TODOs |
| `pesquisado` | fontes (≥ 3, conferidas), licenças, critérios e verbos preenchidos pela pesquisa; nenhum especialista confirmou |
| `em uso` | já serviu a pelo menos um objeto que passou nos portões; armadilhas e critérios vindos da prática |
| `conferido` | um especialista do nicho (o autor) leu e confirmou critérios e fontes (quem e quando) |

## Como o dossiê melhora com o uso (ligado ao `slidex-aprender`)

- **Cada objeto do nicho que passa nos portões** acrescenta ao dossiê: as fontes que de fato usou (com a versão), as checagens novas do `conferir.mjs`, a armadilha que pegou. Escreva a linha no histórico (§9) com a data.
- **Cada correção do autor** vira: decisão do autor no dossiê (com as palavras dele e a data) e lição `aprender.mjs registrar --skill acervo --tipo autor --palavras "…" --tags <nicho>`.
- **Lição recorrente** (`aprender.mjs status` pede CONSOLIDAR) → vira critério do dossiê (§5) e, se der, checagem automática.
- **O dossiê nunca contradiz uma decisão registrada do autor**; se parecer contradizer, é pergunta.
- Dossiês de teste (calibração) ficam marcados no topo: "nicho de teste; fontes reais, nenhum autor".
