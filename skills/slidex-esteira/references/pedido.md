# O pedido: o que um slide precisa (igual para qualquer assunto)

O pedido é a ponte entre o roteiro e o acervo. Ele não diz "faça um dente" nem "faça um gráfico": diz **o que o público precisa ver**, **o que acontece com aquilo** (o verbo), **que tipo de coisa é** (a natureza), **de onde vem a verdade** e **o que fazer se não der**. Com isso a esteira decide sozinha, em qualquer nicho.

## Como chegar ao pedido (para cada slide)

Use as perguntas de `slidex-design/references/pensamento-cinematico.md` §1–3, nesta ordem:

1. **O que o público precisa entender?** (frase do original, com a página)
2. **O que é difícil de entender só lendo?** (o invisível, o espacial, o temporal, o contraintuitivo)
3. **O que, se ele VISSE acontecer, tornaria isso óbvio?** → o campo `ver`. Se não houver resposta, o slide não tem pedido (tipografia é uma decisão).
4. **Que verbo?** → `verbos`. Vocabulário **aberto**: girar, cortar, seguir, crescer, convergir, orbitar, dourar, comparar, acumular, ramificar, cifrar, projetar… Use o verbo do slide, não o do acervo; a esteira casa por sinônimo e radical (`esteira.mjs verbos`) e o que não casar vira "capacidade a construir".
5. **Que natureza?** → `natureza` (uma ou mais de `naturezas.md`). Pergunte "como se sabe que está certo?": a resposta aponta a natureza (uma foto e uma medida → forma; um artigo com uma curva → processo; um arquivo público → dado; um cálculo → abstração; o texto do autor → estrutura; uma licença → pessoa/marca/obra).
6. **Qual a fonte de verdade?** → `fonte`. Se você não sabe, é pergunta ao autor (`"tipo": "nenhuma"`): o plano marca e nada se constrói.
7. **E se não der?** → `alternativa2d` (SVG por estado, gráfico, tipografia, foto do autor). Obrigatória: é o que o deck usa enquanto o objeto não passa nos portões.

## Formato (`pedidos.json`)

```json
{
  "aula": "Título da aula (ou do teste)",
  "dominio": "climatologia",
  "ficticio": false,
  "autor": "Profa. X",
  "pedidos": [
    {
      "id": "s3-co2-sobe",
      "slide": 3,
      "ver": "a concentração de CO₂ subindo mês a mês desde 1958, com a respiração anual por cima",
      "verbos": ["crescer", "comparar"],
      "natureza": ["dado"],
      "termos": ["co2", "mauna loa", "keeling"],
      "fonte": { "tipo": "base-publica", "ref": "NOAA GML, co2_mm_mlo.txt", "licenca": "uso livre com citação" },
      "prioridade": "alta",
      "papel": "explica",
      "meio": "3d",
      "alternativa2d": "gráfico de linha em SVG que se desenha por década (um passo por clique)"
    }
  ]
}
```

| Campo | Obrigatório | O que é |
|---|---|---|
| `id` | sim | `s<slide>-<palavra>`; único na aula |
| `slide` | sim | número do slide no roteiro (ou da página do original) |
| `ver` | sim | o que precisa ser VISTO, numa frase, sem fato novo |
| `verbos` | sim | 1–3 verbos do slide (infinitivo); vocabulário aberto |
| `natureza` | sim | ids de `naturezas.md` (`forma`, `vivo`, `mecanismo`, `processo`, `procedimento`, `dado`, `lugar`, `abstracao`, `estrutura`, `historia`, `hipotese`, `sinal`, `pessoa`, `marca`, `obra`, `metafora`) |
| `termos` | recomendado | palavras para achar no acervo (nome do objeto, sinônimos, sigla) |
| `fonte.tipo` | sim | `norma`, `literatura`, `base-publica`, `referencia-visual`, `calculo`, `autor` (material/foto do autor), `externo` (escaneamento/modelo de terceiros), `licenca` (obra/pessoa/marca com licença), `nenhuma` |
| `fonte.ref` | sim (se tipo ≠ nenhuma) | a referência exata (URL, DOI, arquivo, página do original) |
| `fonte.licenca` | quando houver terceiros | a licença lida na origem (CC BY 4.0, domínio público + PD-Art, autorização de imagem…) |
| `fonte.doAutor` | opcional | `true` quando a verdade é o material do próprio autor |
| `prioridade` | sim | `alta` (o slide não funciona sem), `media`, `baixa` (enfeite que explica pouco) |
| `papel` | opcional | `explica` (padrão) ou `cenario` (ambienta, sem medida: cenário) |
| `meio` | opcional | `3d`, `2d` ou `qualquer` (padrão); força a decisão quando você já sabe |
| `visual` | opcional | id de primitiva de `geradores.md` quando a natureza visual é clara (`serie-temporal`, `grafo`, `cristal`…) |
| `base` | opcional | id do catálogo de que este pedido é variação ou espécie (`dente-36` para um 37) |
| `alternativa2d` | sim | o que o deck mostra enquanto isso |

## Regras

- **Um pedido por coisa a ser vista**, não por slide. "Comparar a lima girando e reciprocando" é um pedido com dois verbos; "o grampo e o lençol" podem ser uma cena (um pedido) se o slide os mostra juntos.
- **O `ver` não carrega fato.** "a curva subindo" sim; "a curva subindo por causa da queima de combustíveis" não (a causa é da aula, do autor, no texto do slide).
- **Pessoa, marca e obra sempre declaradas.** Um slide sobre um piloto com o carro patrocinado tem três naturezas: `pessoa`, `marca`, `forma`. A esteira separa o que pode ser feito (a forma genérica) do que precisa de licença.
- **Material fictício** (teste, calibração): `"ficticio": true` no topo; o plano sai marcado.
- O arquivo mora no deck (`<deck>/_qa/esteira/pedidos.json`); o deck do usuário fica fora do repositório. Testes da esteira: `acervo/dominios/_testes/<nicho>/pedidos.json`.
