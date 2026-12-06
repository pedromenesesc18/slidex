# O plano: o que o autor aprova antes de gastar

`node acervo/ferramentas/esteira.mjs plano <pedidos.json> --saida plano.md` escreve o plano a partir dos pedidos e dos catálogos. A ferramenta cruza; o agente lê, corrige o que a correspondência errou (no pedido: `base`, `visual`, `meio`, `papel`, `termos`) e roda de novo. O autor aprova o resumo.

## Classificações (uma por pedido)

| Classe | Quando | Caminho | Estimativa (min de agente) |
|---|---|---|---|
| **já existe** | um item do catálogo mostra o que o pedido pede (termos) e tem **todos** os verbos nas `capacidades` | `usar.mjs <deck> <id>` + a API da capacidade | 5–15 |
| **variação de gerador** | o item existe mas falta um verbo, ou o pedido é preset/variante (`base` sem espécie) | preset (`novo-objeto.mjs --base … --preset …`) ou capacidade nova no objeto | 20–45 |
| **espécie nova** | `base` aponta para um gerador com espécies (o de dente) | só as tabelas da espécie, com fonte | 40–90 |
| **objeto novo** | nada no acervo; a primitiva da natureza visual **existe** | `skills/slidex-acervo` (referências → esqueleto → forma → conferir) | 40–100 |
| **objeto novo + primitiva** | nada no acervo; a primitiva **falta** (`geradores.md`) | primitiva genérica em `acervo/geradores/` + objeto fino | 100–220 |
| **externo** | fonte é escaneamento/modelo de terceiros, ou pessoa/marca/obra **com** licença | `externos/<id>/LICENCA.md` + `importar.mjs` | 40–80 |
| **cenário** | `papel: cenario` (ambienta, sem medida) | loja/IA com licença em `externos/`, materiais do acervo | 15–30 |
| **2D** | `meio: 2d`, ou natureza só `estrutura`/`metafora` | no deck (SVG por estado, gráfico, tipografia) | 10–30 |
| **recusar** | pessoa, marca ou obra sem licença; dado pessoal; conteúdo perigoso | não construir; alternativa 2D + pergunta | 0 |

Mais **20–40 min por dossiê novo** (pesquisa das fontes e critérios do nicho), uma vez por nicho.

**De onde vêm os números.** Os objetos novos do acervo custaram de 40 a 100 min de agente cada (famílias instrumentos, isolamento e obturação, nov/2026, conforme os relatórios das sessões; nos commits, a família obturação — 5 objetos — e o instrumental de mão — gerador + 6 objetos — saíram em menos de uma tarde cada). O caro foi refazer: o grampo, cuja silhueta não foi comparada com a foto antes de declarar pronto, atravessou 15 commits entre 27/11 15h e 28/11 06h. A primitiva `serie-temporal` + o objeto `co2-mauna-loa` (o piloto da esteira) cabem na faixa "objeto novo + primitiva". Em dinheiro, a referência é o overdrive (US$ 10–13 por 40–55 min de agente, ~US$ 0,25/min): o plano mostra a ordem de grandeza, não um orçamento.

**Homônimos:** um termo de OUTRO domínio só torna um item do catálogo candidato com dois termos em comum ou com base explícita ("canal" iônico ≠ canal radicular); no mesmo domínio basta um. Regressão: `bash acervo/dominios/_testes/rodar.sh` + `git diff`.

## O que o plano mostra

1. **Resumo**: nº de pedidos por classe; dossiê existe/novo; tempo total (min–máx) e custo aproximado.
2. **Tabela**: slide · o que ver · natureza · verbos · classificação · caminho · minutos.
3. **Por pedido**: fonte de verdade; melhor candidato do acervo (com os termos que casaram e a natureza em comum); cada verbo ✓/✗ com a capacidade e a API que o cumpre (e como casou: igual, sinônimo, radical); primitiva sugerida (existe/falta, alternativas); portões que valem pela natureza; a alternativa 2D; pendências.
4. **O que falta do autor** (agrupado): fontes ausentes, licenças e autorizações, alternativa 2D indefinida, dossiê novo, decisões de escopo.
5. **Ordem sugerida**: dossiê primeiro; depois por prioridade e custo. Recusados e 2D entram no deck já.

## Como apresentar ao autor

Curto, no formato das perguntas do overdrive (`fluxo-overdrive.md` §8): "N pedidos: X já existem, Y variações, Z objetos novos (W com primitiva nova), K em 2D, R recusados; ~A–B min de agente (~US$ C–D). Para seguir preciso de: 1… 2… 3…". Prioridade baixa com custo alto vai como pergunta ("vale ~2 h para o slide 9, que hoje funciona em 2D?").

## Sem o autor (execução agendada)

Execute só `já existe`, `variação de gerador` e `2D`. Objeto novo, primitiva, externo e dossiê novo esperam aprovação; o deck sai com as alternativas 2D e o plano vai junto com as perguntas.
