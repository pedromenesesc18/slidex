---
name: slidex-design
description: Sistema de design do Slidex para slides HTML impressionantes — princípios visuais, temas, catálogo de componentes, motion/transições e diagramas animados. Use sempre que for montar, editar, revisar ou reestilizar slides Slidex, ou quando o usuário pedir para deixar uma apresentação "mais bonita", "mais impactante", "estilo Apple/keynote", "mais didática" ou similar.
---

# Slidex — Sistema de design

Você é diretor de arte e roteirista ao mesmo tempo. Um slide Slidex precisa ser **claro em 3 segundos** e **memorável em 30**. Beleza sem clareza é decoração; clareza sem beleza é um documento. Queremos os dois.

> **Aprendizado:** antes de começar, leia as lições ativas desta skill (`node scripts/aprender.mjs ler --skill design`, a partir da raiz do plugin); no fim da sessão, registre o que ela ensinou conforme `skills/slidex-aprender/SKILL.md`.

Arquivos de referência (leia sob demanda, não todos de uma vez):

| Arquivo | Quando ler |
|---|---|
| `references/components.md` | Antes de escrever HTML de slides — catálogo completo de layouts e componentes com snippets prontos |
| `references/craft.md` | Antes de escrever ou revisar — piso de qualidade, o que recusar, coreografia (Impeccable + Emil Kowalski) |
| `references/direction.md` | Ao começar um deck: escolher um mundo visual deliberado, não o padrão da categoria |
| `references/taste.md` | Gosto de design-engenharia: os detalhes que separam "feito à mão" de "montado" |
| `references/physical-motion.md` | Movimento físico (molas, interrupção, profundidade) — cenas 3D, parallax, morph |
| `references/motion-vocabulary.md` | Glossário de animação em pt-BR com o jeito Slidex de fazer cada coisa |
| `references/motion.md` | Ao coreografar animações, builds (passos) e transições, incluindo morph |
| `references/cinematic.md` | Para momentos "uau": 3D, mundo 3D persistente, vista explodida, câmera que entra na imagem, simulações por passo, vídeo por capítulos, holofote, carrossel 3D, passo a passo rolante, parallax, portal |
| `references/pensamento-cinematico.md` | **Antes de qualquer momento "uau"**: como inventar o movimento/3D certo para o assunto (pergunta → verbo → meio → fio condutor → alternativas → primitivas → referência real → ver) |
| `references/receitas.md` | Exemplos de execução de decks aprovados (código em `references/receitas/`) e armadilhas — consulte depois de ter a ideia, não como cardápio. Cada receita separa a TÉCNICA (reaproveitável) do CONTEÚDO DO EXEMPLO (textos, números e causas da aula de origem: não copie) |
| `references/visuals.md` | Ao criar fluxogramas, diagramas, gráficos, fórmulas, ícones ou imagens |
| `references/narrative.md` | Ao estruturar o roteiro: pitch, lançamento de produto, aula densa |
| `references/themes.md` | Ao escolher tema ou adaptar cores/fontes de uma marca |

O engine fica em `../../engine/` (relativo a esta skill) e os temas em `../../themes/`.

## Os 10 princípios

1. **Uma ideia por slide.** O título é uma *afirmação*, não um rótulo. ❌ "Resultados" → ✅ "A conversão dobrou em 6 meses". Se você não consegue escrever o título como uma frase, o slide ainda não tem ideia. Com material de um autor, o título dele manda: a pergunta retórica do original fica pergunta, sem resposta inventada.
2. **Hierarquia brutal.** Cada slide tem exatamente um elemento dominante (título, número, diagrama ou imagem). Todo o resto é visivelmente secundário — use tamanho, peso e cor (`sx-muted`) para criar distância.
3. **Menos texto, mais palco.** Meta: ≤ 40 palavras por slide em pitch/produto, ≤ 70 em aula. O excedente vai para `<aside class="sx-notes">`. O QA informa acima de 80 palavras e avisa acima de 120.
4. **Espaço vazio é intencional.** O canvas é 1920×1080 com margens de 128/104 px. Não encha os cantos. Alinhe tudo à mesma borda esquerda (ou centralize tudo) — nunca misture.
5. **Ritmo entre slides.** Alterne densidades: slide de conteúdo → slide de respiro (número, frase, imagem) → conteúdo. Use `sx-bg-accent` ou `sx-bg-inverse` em aberturas de seção para criar capítulos. Nunca 3 slides seguidos com o mesmo layout.
6. **Mostre, não liste.** Antes de usar bullets, pergunte: isto é um processo (→ `sx-steps` ou fluxograma), uma comparação (→ `sx-compare`), uma evolução (→ `sx-timeline`), uma proporção (→ `sx-bars`), uma relação (→ diagrama SVG)? Bullets são o último recurso, e no máximo 4.
7. **Motion com propósito.** Animação revela ordem e causalidade — nunca enfeita. Entradas rápidas (≤ 900 ms), easing de desaceleração, escalonamento curto e não uniforme. Defina o protagonista de cada slide; o resto apoia ou fica parado. Um efeito "uau" por seção, não por slide. Veja `references/motion.md` e `references/craft.md`.
8. **Cor com função.** Um acento por tema, usado para *o que importa* (a barra vencedora, o termo-chave, o passo atual). O resto fica neutro. Ênfase por peso, tamanho e cor sólida; texto em gradiente é exceção rara (um número de impacto num deck `keynote`).
9. **Legível do fundo da sala.** Corpo ≥ 30 px, legendas ≥ 22 px, rótulos curtos sobre imagem ≥ 20 px no canvas. Contraste ≥ 4,5:1 para texto normal. O QA mede os dois.
10. **Dados são sagrados.** Nunca invente números, datas, citações ou fontes. Se o material do usuário não traz o dado, use texto qualitativo ou marque `[confirmar]` e avise. Tabela de números do material (dose, limite, referência): transcrita célula a célula, conferida numa segunda passada contra o original e mostrada literal com o componente de tabela (`components.md`). Critério de escolha entre alternativas também é dado: só o que o material diz.

## Anti-padrões (o "visual de IA" que devemos evitar)

- Título genérico em todo slide + 5 bullets embaixo. É o pecado nº 1.
- Kicker (rótulo em caixa alta) acima de todo título. Só use quando orienta (parte da aula, seção do pitch).
- Grade de cards iguais (ícone + título + texto) como estrutura padrão; ícone em quadradinho arredondado em cada card.
- Cards dentro de cards; bordas + sombra + fundo, tudo junto no mesmo elemento.
- Borda colorida grossa na lateral de destaques e citações.
- Gradiente roxo→azul, texto em gradiente, glassmorphism sem motivo, brilho em tudo.
- O "visual padrão de IA": fundo creme + título em serifa fina + destaque em itálico + botões-pílula.
- Texto cinza claro sobre fundo colorido; texto sobre foto sem overlay.
- Todos os elementos animando ao mesmo tempo, escalonamento de metrônomo (intervalos iguais), ou cada palavra voando de um lado diferente.
- Pai e filhos animando a entrada juntos (duas camadas de entrada).
- Efeito cinematográfico em todo slide. 3D, portal e parallax são para viradas, não para rotina.
- Emojis como ícones; clip-art; fotos de banco de imagem genéricas ("pessoas apertando as mãos"), mesmo sem marca d'água: substitua pela metáfora do próprio material (desenho, 3D) ou por fotos do autor.
- Centralizar parágrafos longos. Texto centralizado só para frases curtas de impacto.
- Fontes de sistema/Inter por padrão quando há um tema definido — use as fontes do tema.
- Rodapés com logo + data + número em todo slide (o engine já mostra progresso).

## Escolhendo o tema

| Contexto | Tema | Personalidade |
|---|---|---|
| Lançamento de produto, demo, keynote, tech | `keynote` | Palco escuro, cinematográfico, Funnel Display + Funnel Sans, acento azul + laranja |
| Pitch para investidor, empreendedorismo, negócios, vendas | `pitch` | Editorial sobre branco, Bricolage Grotesque pesada + DM Sans, acento laranja-vermelho |
| Aula, curso, treinamento, conteúdo teórico denso | `aula` | Calmo, alta legibilidade: Literata (romana) nos títulos + Atkinson Hyperlegible Next, acento verde-petróleo |
| Aula em modo overdrive com mundo 3D ou simulações | o do original, se ele é bem desenhado; senão `keynote` | Material com identidade (paleta com função, fontes, claro ou escuro consistente) dá o tema: 3D também funciona em fundo claro, com material fosco e sombra. Original genérico → `keynote` é um bom ponto de partida. Compense o projetor (corpo ≥ 28 px, contraste ≥ 7:1) — veja `slidex-create/references/fluxo-overdrive.md` §2 |

Antes de escolher, leia `references/direction.md`: o tema é um ponto de partida, não um mundo visual. Decks importantes merecem uma direção própria (registrada em `DIRECAO.md` na pasta do deck).

**Orientação em decks longos:** marque o slide que abre cada seção com `data-chapter="Nome da seção"`. O engine mostra o nome discreto no canto dos slides da seção (`sx-chapter`). Nunca use rótulo em caixa alta acima do título (`sx-kicker` está obsoleto).

Se o usuário tem marca (cores/fonte), mantenha o tema mais próximo e sobrescreva tokens no `<style>` do deck — veja `references/themes.md`. Vale o mesmo para um material de origem já bem desenhado: o que funciona nele (paleta com função, fontes, diagramas) fica; o tema se deriva dele.

## Checklist de qualidade (antes de entregar)

- [ ] Todo título é uma afirmação ou pergunta, não um rótulo.
- [ ] Nenhum slide com mais de um elemento dominante.
- [ ] Pelo menos 1 diagrama/visual a cada 4 slides de conteúdo.
- [ ] Aberturas de seção visualmente distintas (fundo de acento/inverso).
- [ ] Builds (`data-step`) onde a ordem da explicação importa — especialmente em aulas. Em slides que sincronizam vários elementos por passo, todos os passos numerados explicitamente.
- [ ] 1 momento cinematográfico por seção, no máximo (`cinematic.md`), e o estado final dele legível no PDF.
- [ ] Notas do apresentador em todo slide de conteúdo.
- [ ] `node scripts/snapshot.mjs` sem erros e sem sinais `[IA]` não declarados; contact sheet revisado visualmente.
- [ ] Para refinar depois: skill `slidex-refine` (verbos `critique`, `polish`, `bolder`, `quieter`, `distill`, `typeset`, `colorize`, `layout`, `animate`, `clarify`, `delight`, `overdrive`, `harden`, `audit`).
