> Adaptado para slides a partir de **Impeccable** (`reference/polish.md`, `reference/craft-floor.md`), © Paul Bakaus, Apache-2.0 — https://github.com/pbakaus/impeccable. Modificado: traduzido para o português e reescrito para apresentações Slidex.

# Polish — o passe final antes de apresentar

Polimento é refinamento, **nunca redesenho disfarçado**. Preserve o mundo visual, o conteúdo, o comportamento e tudo que está fora do escopo. Se o conceito em si está errado, diga isso e recomende `bolder.md`, `distill.md` ou uma nova direção (`slidex-design/references/direction.md`) em vez de contrabandear uma substituição.

O relatório do QA é evidência de defeito, não prova de qualidade. Olhe o deck renderizado e percorra a apresentação de verdade.

> **Contexto necessário:** o nível de exigência e o prazo (apresenta amanhã? vai circular em PDF?).

## 1. Estabelecer o sistema

Leia o tema (`themes/<tema>.css`), os tokens e overrides no `<style>` do deck, os componentes usados e os slides vizinhos. Se o deck não tem um sistema formal, use as convenções coerentes que ele já tem.

Classifique cada desvio antes de corrigir:

| Desvio | Exemplo no deck | Correção |
|---|---|---|
| **Token faltando** | A mesma cor `#0b6` escrita em 9 lugares | Criar/sobrescrever um `--sx-*` no `<style>` |
| **Implementação avulsa** | Uma "linha do tempo" feita com divs e CSS próprio | Trocar por `sx-timeline` |
| **Desencontro conceitual** | Um bloco da aula sem verificação, quando todos os outros têm; uma seção sem abertura | Alinhar ao padrão do deck |
| **Defeito local** | Seta que não encosta no nó; legenda desalinhada | Corrigir no lugar |

Corrija a causa no nível mais estreito correto. Pergunte quando um princípio do sistema não puder ser inferido.

## 2. Juntar evidência

- `node SLIDEX/scripts/snapshot.mjs <deck>`: PNG por slide, `contact-sheet.png`, `report.json`.
- Abra o deck **sem** `?print` e apresente: → e ← em todos os slides, visão geral (**O**), notas (**N**), tela cheia (**F**), troca de tema (**T**) se houver.
- Nos slides com 3D, portal, morph, vídeo guiado ou `data-state`: Playwright sem `?print`, `Slidex.goto(n)`, avance com `ArrowRight` e capture quadros 300–800 ms depois.
- Determine: o deck está completo? Qual o nível de exigência? Há trechos deliberadamente inacabados (`[confirmar]`, imagem provisória à espera do arquivo do usuário)?

Se houve uma crítica anterior (do usuário ou sua), use-a como **uma** das entradas e faça uma passada independente mesmo assim.

## 3. Triagem

Separe defeito funcional de cosmético e corrija nesta ordem:

1. **Quebrado:** erro de JS no console, imagem quebrada, slide vazio, texto cortado ou estourando o canvas, conteúdo invisível em repouso (passo que nunca revela, `data-anim` que não termina), dado errado ou inventado.
2. **Estados faltando:** estado final ilegível no PDF; slide que depende de animação para fazer sentido (com `prefers-reduced-motion` some a informação); deck que quebra offline (KaTeX/Three.js de CDN sem aviso); notas faltando em slide de conteúdo.
3. **Fluxo, hierarquia e desvio do sistema:** teste da manchete, ritmo entre slides, aberturas de seção, `data-chapter` coerente, numeração de passos.
4. **Inconsistências visuais e de movimento.**
5. **Limpeza de código e arquivos.**

Não aperfeiçoe um canto deixando o resto abaixo do mesmo nível.

## 4. Polir o caminho inteiro

### Fluxo e hierarquia

- Títulos, lidos em sequência, contam a história (teste da manchete).
- Cada slide tem um dominante óbvio; nenhum achatamento em que tudo pesa igual.
- Transições consistentes: `fade` (ou o padrão do deck) entre slides da mesma seção; `cube`/`zoom`/`portal` só nas viradas.
- Aberturas de seção visualmente distintas; `data-chapter` em cada abertura de um deck seccionado e o nome da seção curto (1–3 palavras); `data-no-chapter` em slides que não devem levar a marca (foto em `sx-full-bleed`, número de impacto que precisa do palco limpo); `data-chapter=""` encerra a seção (ex.: no encerramento). O próprio slide de abertura não recebe a marca.
- Começo forte, fim com ação.

### Layout e tipo

- Alinhe à grade e às margens (128/104 px); corrija o alinhamento **óptico**, não só o matemático.
- Agrupamento apertado dentro, separação generosa entre grupos; mais espaço acima do título que abaixo.
- Mesmo papel, mesmo tamanho em todos os slides; títulos balanceados; sem palavra órfã em leads.
- Corpo ≥ 30 px, legendas ≥ 22 px; tracking nunca abaixo de −0,04em (−0,045em no display do `keynote`).

### Cor, imagem e ícones

- Tokens semânticos (`--sx-*`) e significados de cor estáveis em todo o deck (acento = o que importa; `--sx-accent-2` = cuidado).
- Contraste ≥ 4,5:1 (texto) e ≥ 3:1 (texto grande, ícones, setas), inclusive em `sx-bg-accent`, `sx-bg-inverse`, callouts e texto sobre foto.
- Uma família de ícones: SVG, mesmo traço (3 px), mesmo tamanho, alinhados opticamente; nenhum emoji no lugar de ícone.
- Imagens na proporção certa (nada esticado), recortadas para mostrar o relevante, com `alt` útil; `sx-annotate` com `aspect-ratio` igual ao da imagem.
- Sombra com deslocamento e desfoque; nenhum halo colorido sem deslocamento.

### Apresentação e estados (o equivalente das interações)

- Apertar → várias vezes rápido funciona (o engine finaliza a transição em curso); ← desfaz passos na ordem certa; voltar de outro slide mostra o slide completo.
- Passos: se algum `data-step` é numerado, todos do slide são numerados.
- Morph só entre slides consecutivos, sem o elemento dentro de um pai com `data-anim`.
- Vídeos curtos, preparados com `SLIDEX/scripts/scrub-video.sh`, pausando fora do slide.
- Cenas 3D com estado final bonito (`instant = true` no PDF) e desempenho aceitável no computador de quem vai apresentar.
- Movimento coerente e interrompível. **Não acrescente animação só para o polimento aparecer.**
- Superfícies do navegador: seleção de texto, foco e barras de rolagem herdam o tema (o engine cuida do básico; confira se o `<style>` do deck não quebrou).

### Conteúdo e código

- Terminologia, maiúsculas, pontuação e formatação numérica (pt-BR) consistentes. Pergunte antes de mudar afirmações.
- Todo `[confirmar]` listado para o usuário.
- Remova do `<style>` CSS morto, overrides duplicados, valores avulsos que deveriam ser token; remova de `assets/` arquivos não referenciados; remova `<link>` de fontes sem uso.
- Troque implementações próprias por componentes do engine onde o engine possui o padrão. Promova a token só o que se repete; não crie abstração para uma exceção local.

## 5. Verificar e entregar

Percorra o deck inteiro de novo, com teclado, do primeiro ao último clique. Cheque:

- [ ] `node SLIDEX/scripts/snapshot.mjs <deck>` com **0 erros**; cada aviso corrigido ou justificado; cada sinal `[IA]` corrigido ou declarado com `data-lint-ignore` + comentário explicando o motivo.
- [ ] Contact sheet: ritmo, aberturas, nenhum slide fora do padrão sem motivo.
- [ ] Nenhum erro no console; nenhuma imagem quebrada; nenhum conteúdo invisível em repouso.
- [ ] Notas em todo slide de conteúdo.
- [ ] PDF (`node SLIDEX/scripts/export-pdf.mjs <deck>`): cada página legível no estado final.
- [ ] Se vai circular como arquivo: `node SLIDEX/scripts/bundle.mjs <deck>` abre offline (exceto CDN avisado).
- [ ] Concorda com o tema, com os slides vizinhos e com o escopo pedido.

Termine revisando o diff do `index.html`: remova mudanças acidentais, código órfão, valores redundantes e arquivos temporários. Entregue só quando o deck estiver completo e consistentemente acabado do primeiro ao último slide.

## Ideias para o engine

- Modo de QA interativo no `snapshot.mjs` (`--steps`): captura cada passo e um quadro no meio de cada transição de slides marcados, para não depender de script Playwright manual.
- Checagens que hoje são manuais: passos com numeração mista no mesmo slide, `data-morph` sem par no slide vizinho, morph dentro de pai animado, seção longa (> 6 slides) sem nova abertura `data-chapter` (hoje `wayfinding` só avisa quando não há nenhum capítulo), slide de conteúdo sem `sx-notes` como aviso (hoje é só uma marca no resumo).
- Medir o piso de 22 px (hoje o aviso é abaixo de 18 px).
