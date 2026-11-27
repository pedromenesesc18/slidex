---
name: slidex-aprender
description: Aprendizado contínuo das skills do Slidex — registrar o que cada sessão ensinou (defeitos que o QA ou o autor acharam, correções e decisões do autor, armadilhas, atalhos), ler as lições ativas antes de trabalhar e consolidar de tempos em tempos (lição recorrente vira regra numa referência ou, melhor, checagem automática). Use no fim de uma sessão de trabalho com o Slidex, quando o gancho de aprendizado pedir, quando o autor corrigir algo que deveria valer para as próximas vezes, ou quando pedirem para "a skill aprender", "melhorar a skill" ou "consolidar o aprendizado".
---

# Slidex — Aprender com o uso

As skills do Slidex (`slidex-create`, `slidex-design`, `slidex-refine`, `slidex-acervo`) melhoram com o uso por um ciclo simples e auditável: **registrar → ler → consolidar**. Nada muda no modelo; o que muda são os arquivos das skills, sempre com evidência, sempre no git (dá para ver e desfazer).

Ferramenta: `node scripts/aprender.mjs` (relativo à raiz do plugin). `onde` mostra onde as lições ficam: num checkout git do plugin, em `skills/slidex-<skill>/aprendizado/licoes.md`; num plugin instalado, em `~/.slidex/aprendizado/` (para não se perderem quando o plugin é atualizado); ou em `$SLIDEX_APRENDIZADO`.

## Regras duras

1. **Só com evidência.** Lição técnica cita o que aconteceu: commit, arquivo, número de uma conferência, quadro, mensagem de erro. Sem evidência, não é lição, é palpite.
2. **Gosto e decisão do autor só com as palavras dele.** Lição do tipo `autor` leva `--palavras` com o que ele disse. Não generalize o gosto dele além do que disse; se a generalização for útil, proponha e espere ele confirmar (como em `slidex-refine/references/learn-taste.md`).
3. **Nunca conteúdo clínico ou fato de aula.** O aprendizado é sobre *como fazer* (processo, técnica, critério, ferramenta), nunca sobre *o que ensinar* (doses, protocolos, indicações). Fatos ficam no material do autor.
4. **Checagem vale mais que frase.** Se o defeito pode ser achado por script (conferir, lint, encaixe, snapshot), a consolidação o transforma em checagem. Frase num arquivo longo é pulada; checagem roda sempre.
5. **Escreva para um agente que não estava aqui.** Nomeie arquivo, função, valor, objeto. Nada de "como combinamos".
6. **Decisão do autor não se reverte.** Uma lição nunca contradiz uma decisão registrada do autor; se parecer contradizer, é pergunta para ele.

## Ler (no começo do trabalho)

Antes de começar um deck, um objeto do acervo ou um refinamento: `node scripts/aprender.mjs ler --skill <create|design|refine|acervo>`. As lições ativas valem como acréscimo às referências da skill.

## Registrar (no fim de uma sessão, ou quando algo acontece)

O gancho `Stop` do plugin (`hooks/hooks.json` → `aprender.mjs lembrete`) pede esta revisão uma vez por sessão quando a sessão mexeu em decks, acervo ou skills. Também faça quando o autor corrigir algo que deve valer da próxima vez.

1. Liste o que a sessão ensinou: defeito que o QA ou o autor achou; correção ou decisão do autor; armadilha (o que parecia certo e não era); atalho que funcionou; ferramenta que faltou.
2. Para cada item: `ler` para ver se já existe. Se existe, `reforcar <id> --evidencia "…"`. Se não:
   ```bash
   node scripts/aprender.mjs registrar --skill acervo --tipo tecnica \
     --titulo "Grampo sobre o 46 com o arco no lado mesial" \
     --regra "Objeto que encosta em dente espelhado lê o lado (D.lado) para TODA a geometria, inclusive o arco" \
     --evidencia "grampo.js monta o arco em +x; no 46 +x é mesial (relatório do gerador de dente, 2026-11-27)" \
     --checagem "grampo/conferir.mjs: arco do lado distal no 36 e no 46" --tags lado,espelho
   ```
   Do autor: `--tipo autor --palavras "o que ele disse"`.
3. Se a sessão não ensinou nada novo, diga "sem lição nova" e encerre. Não infle o registro.

## Consolidar (quando o `status` pedir, ou a cada ~10 sessões)

`node scripts/aprender.mjs status` marca **CONSOLIDAR** quando há lição recorrente (vezes ≥ 2), tags repetidas ou mais de 12 ativas.

1. **Recorrente ou importante → regra no lugar certo.** Escreva a regra na referência da skill onde o agente a encontraria no momento certo (ex.: `slidex-acervo/references/criterios.md`, `slidex-design/references/craft.md`, `fluxo-overdrive.md`), curta, com o porquê. Depois `mudar <id> --estado promovida --nota "→ arquivo §seção"`.
2. **Detectável → checagem.** Acrescente ao script certo (`conferir.mjs` do objeto, `ferramentas/encaixe.mjs`, `scripts/lint-rules.mjs`, `snapshot.mjs`) e cite a checagem na lição.
3. **Duplicadas → uma só** (reforce a que fica, aposente a outra com nota).
4. **Superadas → aposentar** (o código mudou, a ferramenta já resolve): `mudar <id> --estado aposentada --nota "por quê"`.
5. Rode `verificar`, mostre ao autor o resumo (o que virou regra, o que virou checagem, o que foi aposentado) e faça o commit com mensagem "aprendizado: …".

## Por que assim

Uma skill que "se reescreve sozinha" sem critério acumula ruído e contradição. Este ciclo mantém o que funciona: cada mudança tem origem (evidência ou palavras do autor), as regras moram onde serão lidas, o que pode ser verificado vira código, e o histórico fica no git.
