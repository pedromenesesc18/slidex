> Adaptado para slides a partir de **Impeccable** (`reference/delight.md`), © Paul Bakaus, Apache-2.0 — https://github.com/pbakaus/impeccable. Modificado: traduzido para o português e reescrito para apresentações Slidex.

# Delight — momentos memoráveis que se justificam

Torne o deck memorável **nos momentos que merecem**. Encanto não é uma camada de graça genérica; é o caráter do assunto revelado por uma explicação útil, uma resposta humana ou um detalhe inesperadamente cuidadoso.

> **Contexto necessário:** a faixa emocional do assunto e da ocasião (pitch para investidor, lançamento festivo, aula de cálculo, treinamento de compliance). Se não der para inferir, pergunte.

## Quando usar

- O deck está correto, claro e esquecível.
- Um momento-chave (a resposta, a revelação, a virada) passa sem que ninguém sinta nada.
- O usuário pediu "mais personalidade", "mais memorável", "algo que surpreenda".

## Modo do deck

| Deck | Onde o encanto vive |
|---|---|
| `pitch`, `keynote` (Persuadir / Experiência) | Pode correr pela voz, composição, movimento e descoberta, desde que o produto continue sendo o foco |
| `aula` (Ler) | Concentrado nos momentos que importam: o gancho, o "aha" de um mecanismo, a resposta de uma verificação, o fechamento do bloco. Clareza e confiabilidade carregam todo o resto |

## Encontrar a oportunidade

Percorra o deck (contact sheet + notas) procurando:

- **esforço que merece reconhecimento:** a turma acabou de responder uma `sx-question`; o investidor acabou de ver o problema;
- **um "aha" que pode ser encenado:** o mecanismo que, mostrado em passos, faz o público entender de repente;
- **a primeira impressão:** a capa e o primeiro minuto orientam e prometem;
- **um erro comum** que pede empatia em vez de bronca (`sx-callout is-warn`);
- **um objeto recorrente** do assunto que pode reaparecer e amarrar o deck (o produto, uma molécula, um personagem do caso);
- **uma descoberta:** um detalhe dentro de uma imagem que só aparece quando você entra nele.

Não fabrique celebração para um slide comum.

## Definir uma tese de encanto

Escreva **uma frase**: o que o público deve sentir, em que momento, e por que esse sentimento pertence a **este** assunto. Exemplo: "Quando a fórmula se monta passo a passo e o termo que sobra é exatamente a energia do fóton, a turma deve sentir que descobriu, não que decorou."

Depois escolha o **menor sistema** que entrega isso:

| Tipo | Ferramenta Slidex |
|---|---|
| Resposta distinta a um momento significativo | `sx-answer` com `data-step` + `pop`; revelação de número com `roll` ou `count` em `sx-bg-inverse` |
| Linguagem própria do assunto | Títulos e notas na voz do tema; termo-chave com `sx-mark` |
| Transição com comportamento material reconhecível | `data-morph` levando o objeto recorrente de um slide ao outro; `portal` para "entrar" num detalhe (1× no deck) |
| Ilustração ou detalhe do mundo do assunto | Ícones SVG desenhados para o tema, num traço só; imagem anotada (`sx-annotate`, `sx-box`, `sx-pin`) |
| Descoberta que revela utilidade real | `data-state` destacando uma parte do diagrama; `sx-before-after`; `sx-swap` |
| Fechamento que amarra | O encerramento retoma o objeto da capa, agora com a resposta. `data-morph-from="id"` no elemento do encerramento traz de volta o `[data-morph="id"]` de onde ele foi visto por último (a capa, o herói do slide 3), sem slides intermediários |

Derive o tratamento do **mecanismo do assunto e do mundo visual do deck**, não de um catálogo de efeitos.

## Construir para o momento emocional

- **Sucesso / pagamento:** a resposta é proporcional ao esforço. A revelação do número de tração pode expandir (slide próprio, `zoom`); a resposta de uma verificação simples só precisa parecer certa.
- **Primeira impressão:** a capa deixa claro do que se trata **antes** de ter personalidade.
- **Erro e recuperação:** comece pelo erro e pela correção. Calor reduz o estresse; piada não pode trivializar perda, dinheiro, saúde ou nota de prova.
- **Repetição:** um motivo que volta em cada abertura de seção precisa ainda ser bom na quinta vez. Variação só se continuar coerente e previsível.
- **Descoberta:** recompense a curiosidade sem esconder o que o público precisa.

Texto na linguagem do assunto. Graça genérica é pior que clareza neutra.

## Proteger a apresentação

O encanto **não pode**:

- atrasar o apresentador, bloquear o próximo clique ou esconder o conteúdo (resposta imediata ao clique, sem espera artificial);
- quebrar a leitura, o contraste ou o movimento reduzido (`prefers-reduced-motion` mostra o estado final);
- acrescentar afirmações factuais não pedidas (nenhum número "de efeito" inventado);
- tocar som sem combinar com o apresentador (nada de áudio automático);
- virar obrigatório ou cansativo na repetição;
- custar mais do que vale: um vídeo de 40 MB ou uma cena 3D que trava o notebook do apresentador por um sorriso de 2 segundos;
- depender de internet sem aviso (Three.js e KaTeX vêm de CDN).

Para movimento autoral, siga `slidex-design/references/motion.md` e `craft.md`. Loops não essenciais param fora do slide visível (o engine já pausa). Respeite o contexto cultural do público.

## Verificar

- [ ] O momento é **específico**: um deck vizinho, de outro assunto, não poderia usá-lo sem mudar.
- [ ] Ele melhora compreensão, confiança, motivação ou alívio, não só enfeita.
- [ ] Teste da remoção: sem o floreio, o slide continua rápido e óbvio; com ele, algo melhora.
- [ ] A repetição não transforma charme em atrito (veja o deck inteiro na ordem, com cliques).
- [ ] Movimento reduzido, PDF (estado final) e apresentação offline funcionam.
- [ ] O resultado pertence ao mundo do deck, não é um tratamento genérico de "encanto".
- [ ] `node SLIDEX/scripts/snapshot.mjs <deck>` sem erros; avisos e sinais `[IA]` corrigidos ou declarados com `data-lint-ignore` + comentário; o momento conferido no QA interativo (Playwright, quadros durante a animação).

Quando a personalidade parecer conquistada, passe para `polish.md`.

## Ideias para o engine

- ~~Morph entre slides não consecutivos~~ **Feito** (engine 2026.11.28): `data-morph-from="id"`; voltando (←) o objeto refaz o caminho e some.
- Som opcional por passo, desligado por padrão e ativado pelo apresentador com uma tecla, para decks em que o som faz parte do assunto (música, idiomas).
