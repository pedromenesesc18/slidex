---
name: slidex-esteira
description: A esteira de criação do acervo do Slidex adaptada ao assunto da aula — para QUALQUER nicho (de odontologia a direito, de mineralogia a criptografia). A aula diz o que precisa ver; a esteira classifica cada pedido por categorias universais (natureza do que é visto, verbo, fonte de verdade), cruza com o acervo, escreve o plano que o autor aprova, cria sozinha o dossiê de um nicho novo (fontes e critérios pesquisados) e leva cada objeto pelos portões até o catálogo. Use depois do roteiro de uma aula (overdrive), quando um slide pedir um objeto, dado, simulação ou visual que o acervo ainda não tem, quando aparecer um nicho novo, ou quando pedirem "o acervo se completar sozinho".
---

# Slidex — A esteira: a aula diz o que precisa, o acervo se completa

Até aqui o acervo crescia sob pedido (27 objetos e 4 cenas de odontologia). A esteira inverte: **o roteiro da aula gera os pedidos**, e a esteira decide, para cada um, se o acervo já tem, se basta uma variação, se é preciso um objeto novo (e com que primitiva), se é algo de terceiros com licença, se é melhor em 2D — ou se deve ser recusado. Nada aqui depende de uma lista de nichos: a decisão é por **categorias universais**, e o que um nicho novo precisa (as fontes de verdade, as licenças, os critérios de um especialista) a esteira **pesquisa e guarda** na primeira vez, num dossiê que melhora com o uso.

> **Aprendizado:** antes de começar, `node scripts/aprender.mjs ler --skill acervo` e `--skill create`; no fim, registre o que a sessão ensinou (`skills/slidex-aprender/SKILL.md`).

| Arquivo | Quando ler |
|---|---|
| `references/pedido.md` | Ao transformar o roteiro em pedidos (formato de `pedidos.json`, um por coisa a ser VISTA) |
| `references/naturezas.md` | Ao classificar o que é visto: as 16 naturezas universais, a verdade e a conferência de cada uma |
| `references/geradores.md` | Ao escolher como construir: primitivas pela natureza VISUAL (as que existem e as que faltam) |
| `references/dossie.md` | Quando o domínio não tem `acervo/dominios/<nicho>/dossie.md`, e ao fim de cada uso (melhorar) |
| `references/plano.md` | Ao apresentar o plano ao autor (classificação, caminho, tempo, custo, pendências) |
| `references/portoes.md` | Antes de declarar um objeto `piloto`: portões universais + os do dossiê |

## As 8 regras

1. **O nicho não decide nada; a natureza decide.** Um pedido se classifica pelo que precisa ser visto (forma, processo, dado, abstração, estrutura, pessoa, obra…) e pelo verbo, não pela matéria. "Dente", "cristal" e "carro" são *forma*; "potencial de ação", "maré" e "fermentação" são *processo*; "CO₂", "votos" e "preço" são *dado*.
2. **Nenhum fato inventado — nem na esteira.** O pedido cita a fonte de verdade; sem fonte, o pedido vira pergunta ao autor e não se constrói. O dossiê guarda fontes e critérios, nunca o fato da aula.
3. **Primeiro o que já existe.** `esteira.mjs plano` cruza cada pedido com o catálogo (domínio, natureza, verbos × capacidades, termos). Variação de gerador antes de objeto novo; objeto novo com primitiva existente antes de primitiva nova.
4. **Primitiva universal, objeto fino.** Quando falta uma primitiva (partículas, grafo, superfície, terreno, crescimento…), ela nasce genérica em `acervo/geradores/`, e o objeto do nicho é um arquivo fino que escolhe a fonte (o `co2-mauna-loa` é o `serie-temporal` + o arquivo da NOAA). A próxima aula de outro nicho reaproveita a primitiva.
5. **O autor aprova o plano antes do gasto.** O plano mostra classificação, caminho, tempo e custo estimados e o que falta dele. Prioridade baixa com custo alto é pergunta, não decisão.
6. **O deck nunca espera o acervo.** Cada pedido tem uma alternativa 2D; o deck a usa até o objeto passar nos portões (nível `piloto`) e o autor aprovar a troca.
7. **Conferência pela natureza.** Forma se confere com silhueta e medida; processo com valores publicados; dado lendo a malha de volta no dado; abstração com o cálculo executado de verdade; estrutura com a origem de cada nó; pessoa, marca e obra com a licença. Uma checagem que pode ser script vira script (`conferir.mjs` com `--simular-erro` que reprova).
8. **Recusar é um resultado.** Pessoa sem autorização, marca sem permissão, reprodução de obra protegida, dado pessoal, conteúdo perigoso: a esteira recusa, diz por quê e entrega a alternativa.

## Fluxo

1. **Roteiro → pedidos** (`pedido.md`). Para cada slide, responda: o que o público precisa VER? com que verbo? que natureza? qual a fonte de verdade? e se não der, que 2D? Escreva `<deck>/_qa/esteira/pedidos.json`. Um slide pode ter zero pedidos (tipografia é uma resposta) ou vários.
2. **Plano** — `node acervo/ferramentas/esteira.mjs plano <deck>/_qa/esteira/pedidos.json --saida <deck>/_qa/esteira/plano.md`. Leia o plano: a ferramenta cruza, você julga. Corrija classificações erradas no pedido (`base`, `visual`, `meio`, `papel`) e rode de novo.
3. **Dossiê do nicho** (se o plano disser "novo") — `esteira.mjs dossie <nicho>` cria o esqueleto; pesquise e preencha **antes** do primeiro objeto (`dossie.md`): ≥ 3 fontes de verdade de tipos diferentes, conferidas por link; licenças; critérios; verbos; armadilhas.
4. **Aprovação do autor** — mostre o resumo do plano (tabela, tempo, custo, pendências). Sem o autor (execução agendada): faça só o que é `já existe`, `variação` e `2D`; objeto novo e primitiva esperam aprovação.
5. **Construção** — pelo caminho de cada classe: `já existe` → `usar.mjs`; variação/espécie/objeto novo → `skills/slidex-acervo` (referências reais antes, `novo-objeto.mjs`, `previa.mjs`); primitiva nova → `acervo/geradores/<id>.js` genérica + objeto fino; externo → `externos/<id>/LICENCA.md` + `importar.mjs`.
6. **Portões** (`portoes.md`) — referência/fonte antes; conferência pela natureza (script); paridade visual (lado a lado com a referência); licença; nível `piloto`. Mais as checagens do dossiê.
7. **Catálogo** — `catalogo-mesclar.mjs` com `dominio`, `natureza` e `capacidades` (verbos tirados da API real); `indice.mjs`; `esteira.mjs conferir` verde (cada capacidade aponta para a API real; cada domínio tem dossiê).
8. **No deck** — troque a alternativa 2D pelo objeto; `snapshot` 0/0, `clickthrough`, `frames --grid` olhados.
9. **Aprender** — o que o nicho ensinou vai para o dossiê (armadilhas, verbos, critérios) e, se for de processo, para `aprender.mjs registrar`.

## Ferramenta

```bash
node acervo/ferramentas/esteira.mjs plano <pedidos.json> [--saida plano.md] [--json r.json]
node acervo/ferramentas/esteira.mjs dossie <nicho> [--nome "…"]
node acervo/ferramentas/esteira.mjs conferir                 # capacidades × API real; domínio × dossiê
node acervo/ferramentas/esteira.mjs capacidades [--dominio odontologia] [--verbo cortar]
node acervo/ferramentas/esteira.mjs naturezas | verbos
```

Exemplos completos (8 nichos fictícios, com pedidos, planos e dossiês): `acervo/dominios/_testes/`. Objeto levado até o fim pela esteira: `acervo/objetos/co2-mauna-loa/` (natureza *dado*; primitiva `acervo/geradores/serie-temporal.js`).
