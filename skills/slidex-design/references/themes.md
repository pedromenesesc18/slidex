# Temas e tokens

Cada tema é um arquivo CSS em `themes/` que define variáveis dentro de `[data-theme="nome"]`. O engine (`slidex.css`) só usa essas variáveis — nenhum componente tem cor ou fonte fixa.

## Tokens

| Token | Papel |
|---|---|
| `--sx-stage-bg` | Cor fora do canvas (barras laterais em telas não 16:9) |
| `--sx-bg` | Fundo do slide |
| `--sx-surface`, `--sx-surface-2` | Cards, trilhos de gráfico, caixas |
| `--sx-text`, `--sx-text-muted`, `--sx-text-subtle` | Três níveis de texto |
| `--sx-border` | Linhas e bordas |
| `--sx-accent` | Cor de destaque (preenchimentos: barras, pontos, setas) |
| `--sx-accent-ink` | Acento para **texto pequeno** quando `--sx-accent` não tem contraste (opcional) |
| `--sx-accent-bg` | Fundo dos slides `sx-bg-accent` quando o acento é claro demais para texto branco (opcional) |
| `--sx-accent-2`, `--sx-accent-3` | Secundário (avisos, gradiente) e "correto/sucesso" |
| `--sx-on-accent` | Texto sobre o acento |
| `--sx-highlight` | Cor do marca-texto `sx-mark` |
| `--sx-inverse-bg`, `--sx-inverse-text`, `--sx-inverse-accent` | Slides `sx-bg-inverse` |
| `--sx-font-display`, `--sx-font-body`, `--sx-font-mono` | Famílias tipográficas |
| `--sx-display-weight`, `--sx-title-weight`, `--sx-display-tracking`, `--sx-title-tracking`, `--sx-display-leading` | Personalidade dos títulos |
| `--sx-size-*` | Escala: display 164, title 92, h3 48, lead 42, body 34, small 25, capítulo 22 |
| `--sx-radius`, `--sx-radius-sm`, `--sx-shadow` | Forma e profundidade |
| `--sx-gradient`, `--sx-glow` | Gradiente de texto de impacto; brilho de fundo |

## Adaptando para uma marca

No `<style>` do deck (depois dos CSS do tema):

```css
[data-theme="pitch"] {
  --sx-accent: #00a86b;          /* cor da marca */
  --sx-accent-ink: #007a4d;      /* versão escura para texto pequeno, se precisar */
  --sx-accent-bg: #008a58;       /* fundo de seção com contraste ≥ 4,5 com branco */
  --sx-highlight: rgba(0, 168, 107, 0.22);
  --sx-gradient: linear-gradient(100deg, #00a86b, #4fd1a5);
  --sx-font-display: "Fonte da Marca", system-ui, sans-serif;
}
```

Fonte da marca: adicione o `<link>` do Google Fonts (ou `@font-face` com arquivo em `assets/`) no `<head>`.

Regras:
- Mantenha **um** acento principal. Se a marca tem várias cores, escolha uma para o acento e use as outras só em gráficos.
- Confira contraste: rode o QA (`snapshot.mjs`), que mede texto × fundo.
- Não troque a fonte do corpo por uma fonte decorativa. Display pode ter personalidade; corpo precisa de legibilidade.

## Criando um tema novo

Copie o tema mais próximo para `themes/novo.css`, troque o seletor para `[data-theme="novo"]` e ajuste os tokens. Defina uma "assinatura" do tema em 2–4 regras específicas no fim do arquivo (ex.: o keynote tem cards com luz interna; a aula pinta o capítulo no acento). Evite o visual-padrão de IA: fundo creme, serifa fina em itálico, gradiente roxo/ciano e as fontes batidas (Inter, Roboto, Fraunces, Geist, Plus Jakarta Sans, Space Grotesk). O QA marca todos com `[IA]`.
