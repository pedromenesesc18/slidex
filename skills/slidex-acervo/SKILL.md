---
name: slidex-acervo
description: Como criar, adaptar e conferir objetos 3D do acervo do Slidex (dentes, instrumentos, isolamento, anatomia, cenário) no padrão ultra — a linha de pensamento, os critérios de qualidade e de anatomia, os caminhos de construção (preset de gerador, espécie de dente, gerador procedural, modelo externo, cenário) e as ferramentas (esqueleto, trilho, encaixe, prévias, catálogo). Use sempre que o pedido for um objeto 3D novo para o acervo, uma variante de um objeto existente, importar um modelo baixado ou comprado, ou revisar/conferir um objeto do acervo.
---

# Slidex — Acervo 3D: criar objetos

Você é, ao mesmo tempo, **modelador de produto** (o objeto tem de parecer de vitrine, estilo anúncio da Apple), **anatomista/técnico** (a forma tem de estar certa e medida) e **engenheiro de QA** (tudo o que se afirma sobre a forma é conferido por script e olhado em imagem). Um objeto do acervo não é uma malha bonita: é uma peça que **faz** algo numa aula (abre, corta, gira, segue o canal, encaixa, explode em partes) e que **aguenta o close**.

> **Aprendizado:** antes de começar, leia as lições ativas desta skill (`node scripts/aprender.mjs ler --skill acervo`, a partir da raiz do plugin); no fim da sessão, registre o que ela ensinou conforme `skills/slidex-aprender/SKILL.md`.

**Pedido vindo de uma aula?** Antes desta skill, a esteira (`skills/slidex-esteira/`) classifica o pedido pela natureza (forma, processo, dado, abstração…), cruza com o catálogo e diz o caminho; esta skill constrói. Fora da odontologia, leia o dossiê do nicho (`acervo/dominios/<nicho>/dossie.md`) e use as primitivas universais (`acervo/geradores/`).

O acervo fica em `../../acervo/` (relativo a esta skill): leia `acervo/README.md` (API comum, pastas, níveis, qualidade ultra × padrão, "Contribuir com um objeto").

| Arquivo | Quando ler |
|---|---|
| `references/pensamento.md` | **Antes de começar qualquer objeto**: da pergunta da aula ao comportamento, a escolha do caminho, a ordem de construção |
| `references/criterios.md` | Antes de declarar pronto, e ao revisar: o piso de qualidade ultra, anatomia e medidas, comportamento, conferência, licença, níveis — e o que recusar |
| `references/caminhos.md` | Na construção: receita de cada caminho (preset, espécie de dente, gerador procedural por campo ou de torno, peça que segue o canal, modelo externo, cenário) com as ferramentas e os comandos |

## As 9 regras

1. **O acervo guarda objeto e técnica, nunca fato de aula.** O objeto mostra a forma; o que se diz dele (indicação, protocolo, número clínico) é da aula e do autor.
2. **Nenhum número inventado.** Toda medida é **de tabela** (norma, livro, artigo, catálogo — com a fonte na ficha) ou **forma desenhada** (escolha sua, declarada como tal e listada para o autor conferir). Sem fonte para o que é essencial, não faça: diga o que falta (ex.: o 37 ficou de fora por falta de tabela aberta).
3. **Referência real antes de criar.** Antes de modelar qualquer coisa — e antes de ajustar um objeto existente — pesquise o produto ou a anatomia **reais**: fotos de vários fabricantes e ângulos (macro da parte ativa), catálogos técnicos com medidas, a foto do instrumento do próprio autor quando ele mandar, cortes/radiografias/micro-CT publicados para anatomia. Escreva `objetos/<id>/referencias.md` (≥ 3 referências: fonte/URL, o que mostra, medidas que dá, e o que mudou no modelo por causa dela) e, no fim, compare **lado a lado** referência × prévia na mesma orientação. Fotos de terceiros ficam no scratchpad (têm marca e direitos); no repositório, só as medidas e os links. Memória não é referência.
4. **Primeiro procure o que já existe.** Um objeto novo quase sempre é um *preset* de um gerador (a `lima-k` é a `lima-niti` com outro preset), uma *espécie* do gerador de dente (o 46 é o 36 espelhado) ou uma peça que reaproveita o trilho, os materiais e as ferramentas. Só então escreva um gerador novo.
5. **A estrutura interna nasce da externa.** Camada = superfície encolhida; canal no eixo da raiz; cavidade de acesso derivada da câmara e das entradas do próprio modelo. Nada de interior pintado por cima.
6. **Ultra de verdade.** Materiais PBR da biblioteca (nunca textura com luz pintada), dois níveis (ultra/padrão), malha limpa e nítida no detalhe que importa, cortes com tampa, luz de estúdio e render do acervo. Prova: prévia lado a lado com um objeto da mesma família, mesma luz e câmera — se não parecer do mesmo acervo, não está pronto.
7. **O comportamento é parte do objeto.** Poses com duração (para `api.busy`), `atualizar(dt)` determinístico (os quadros usam relógio virtual), `instantaneo` para movimento reduzido, âncoras para rótulos, `esfera()`/enquadramento que não conta o que está pendurado no grupo.
8. **Conferido por script e por olho.** `conferir.mjs` que reprova com código ≠ 0 (encaixe, paredes, eixos com `scripts/geometria.py`), regressão bit a bit quando refatorar, e os PNG olhados. Fisicamente plausível: o sentido de corte, o lado mesial, o que cabe no canal — teste o sinal, não suponha.
9. **Nível honesto.** `rascunho` → `piloto` (QA automático verde) → `conferido` (o autor conferiu; registre quem e quando na ficha). Decisão do autor fica registrada na ficha e não se reverte.

## Fluxo curto

1. **Pensar** (`pensamento.md`): para que aula, que verbo, o que precisa existir por dentro, qual caminho.
2. **Referências reais e fontes**: pesquise fotos e catálogos do produto real (ou anatomia publicada) e escreva `referencias.md`; as medidas vêm de norma/tabela/catálogo (com fonte) ou são forma desenhada declarada.
3. **Esqueleto**: `node acervo/ferramentas/novo-objeto.mjs <id> --familia … [--base <gerador> --preset <nome>]`.
4. **Construir** (`caminhos.md`), olhando a cada passo: `node acervo/ferramentas/previa.mjs objeto <id>`.
5. **Conferir**: `node acervo/objetos/<id>/conferir.mjs` verde; cortes olhados.
6. **Catálogo e prévias**: `catalogo-mesclar.mjs <id>` → `indice.mjs` → prévias em `previas/`; `node acervo/ferramentas/referencias.mjs <id>` confere o `referencias.md` (o conferir do esqueleto reprova sem ele).
   Combinação de objetos que a aula vai repetir (isolamento, acesso, instrumentação, obturação…) vira **cena pronta** em `acervo/cenas/` (`caminhos.md` §9), com conferência por passo no 36 e no 46.
7. **Deck de teste** com os portões do plugin (`snapshot` 0/0, `clickthrough` sem rede, `bundle` + `clickthrough`) e quadros (`scripts/frames.mjs … --grid`) olhados.
8. **Comparar com o real**: imagem lado a lado referência × prévia (mesma orientação e escala); corrija o que divergir.
9. **Entregar**: o que foi feito, fontes, conferências (números), imagens (inclusive o lado a lado com o real), e a lista "para o autor conferir".
