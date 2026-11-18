# Fluxo overdrive — de uma apresentação simples a uma aula que impressiona

O processo que transformou "Acidentes na Endodontia" e "Isolamento Absoluto" (PDFs simples do Canva) em decks com mundo 3D contínuo, simulações físicas, mecanismos por clique e vídeo por capítulos — e que o autor aprovou ("é esse o resultado que eu busco"). Siga na ordem. Cada etapa tem um artefato verificável.

**Princípio:** extravagância a serviço do conteúdo. Nenhum fato novo entra; cada efeito mostra uma ideia que **já está** no original (a razão, a definição, a ordem, o cuidado). Efeito sem ideia por trás sai.

**O coração do fluxo é inventar, não copiar.** Leia `slidex-design/references/pensamento-cinematico.md` antes de tudo: cada assunto pede movimento e 3D próprios. As receitas são exemplos de execução para consultar *depois* de ter a ideia.

## 1. Ler o material (inventário)

```bash
python3 scripts/extract-pdf-images.py <original.pdf> <deck>/_material      # imagens + contato.png + paginas.png
node scripts/video-prep.mjs <video> <deck>/assets/<nome>.mp4                   # se houver vídeo
```
- Leia todas as páginas do PDF (Read com `pages`). Transcreva o texto literal por slide em `outline.md`.
- Para cada imagem: de onde veio, resolução (< 400 px borra se ampliar), **marca d'água** (Canva, banco de imagens → substitua por desenho, 3D ou simulação; nunca projete marca d'água), recorte (corte só o que é claramente separado; confira o resultado: a pinça perdeu as pontas num recorte "seguro").
- Vídeo: a folha de contato e as legendas dentro do vídeo dão os capítulos (nomes, inícios).

## 2. Achar o fio condutor

Pergunte: **qual objeto ou sistema atravessa a aula?** (o dente; o kit lençol + grampo + arco; o produto; o órgão). Ele vira:
- **Mundo 3D persistente** (`sx-world`) quando a aula fala das partes e de como se juntam: as peças aparecem separadas nos slides de material e se montam nos slides de técnica — o público reconhece o que viu antes. Template: `templates/world/mundo.js`.
- **Objeto-guia por capítulo** (`data-scene` em cada abertura) quando a aula é uma sequência de etapas sobre o mesmo objeto.

## 3. Inventar a solução de cada slide

Para cada slide, siga `pensamento-cinematico.md` e escreva em `DIRECAO.md`:
1. **O que o público precisa entender** (frase do original) e **o que é difícil** de entender lendo.
2. **O verbo** do slide (proteger, montar, quebrar, fluir, comparar, ordenar, alertar, revelar…).
3. **Três ideias** com meios diferentes (3D, simulação, SVG por estado, vídeo, câmera, tipografia) e a escolhida, com o porquê (explica? é fiel? é reconhecível? cabe no ritmo? sobrevive offline/PDF?).
4. **As primitivas** que vai combinar (forma, movimento, encenação) e o que acontece em cada clique.
5. A transição e a ligação com o slide anterior.
Só então consulte `receitas.md` para a técnica de execução parecida, se houver. Regras:
- **Um "uau" por seção**; entre eles, slides limpos.
- Transições escolhidas pelo sentido (portal pelos anéis da capa para "entrar" no assunto; cubo entre duas vitrines; zoom no alerta; desfoque para o vídeo; morph do título entre slides irmãos).
- Mantenha a identidade do original (cores, motivos como os anéis da capa) num palco escuro; o tema dá tipografia e tokens.
- Correções de texto do original (ortografia, "Porquê" → "Por que") são permitidas e listadas; títulos novos curtos também ("Na prática") — listados.

## 4. Construir (do maior risco para o menor)

```bash
node scripts/new-deck.mjs <deck> --theme keynote --title "…"
cp templates/world/mundo.js <deck>/assets/         # se houver mundo
```
1. O mundo 3D (ou objeto-guia) e as tomadas de capa e fim.
2. As simulações e mecanismos (um `assets/*.js` ou SVG+CSS por receita).
3. Os slides de texto, vitrine, carrossel, passo a passo, vídeo.
Engine e componentes: `slidex-design/references/cinematic.md`. Código de referência: `receitas/`.

## 5. Ver → corrigir (o ciclo que faz a qualidade)

Para cada slide com movimento, capture o **meio** e o **fim** da ação e olhe de verdade:
```bash
node scripts/frames.mjs <deck> 5:0:1300 5:0:2400 5:0:3400 --grid pinca.png
```
Procure, nesta ordem: objeto cortado ou perto demais · texto sobre objeto · fonte < 20 px · peça translúcida cortando a cena · animação que já aconteceu (relógio) · cor do que muda igual ao fundo · deformação/diferença que não se vê · objeto que não parece o real (compare com a foto do usuário). Corrija e capture de novo; 2–4 rodadas por slide "uau" é o normal.

## 6. Portões de qualidade (todos verdes antes de entregar)

```bash
node scripts/snapshot.mjs <deck>          # 0 erros, 0 avisos (inclui chapter-collision, fonte, entrelinha, contraste)
node scripts/clickthrough.mjs <deck>      # normal e movimento reduzido, offline: todos os passos, 3D e vídeos
node scripts/motion-frames.mjs <deck> <n> <passo>   # orçamentos; simulações podem passar de 1,5 s (até ~2,3 s), justifique nas notas
node scripts/export-pdf.mjs <deck> --out <nome>.pdf
node scripts/bundle.mjs <deck> --out <nome>.html && node scripts/clickthrough.mjs <nome>.html   # o arquivo único também offline
```
O HTML único embute Three.js e vídeo (um vídeo de 3 min em 720p ≈ 30 MB → HTML ≈ 40 MB).

## 7. Validar com o autor (perguntas que sempre aparecem)

Pergunte **só o que muda o resultado**, juntas, no fim de cada entrega:
- **Leitura do conteúdo**: notações (o que "+" e "–" significam), ordem das etapas, correspondência entre listas (as técnicas do slide são as do vídeo? qual é qual?).
- **Realismo**: o objeto 3D parece o que vocês usam? (peça foto de referência se não houver).
- **Substituições**: imagens trocadas (marca d'água), recortes, títulos novos, rótulos que nomeiam diferenças.
- **Grafia** de nomes vindos de vídeo/legenda.
- **Originais**: imagens em alta resolução, o vídeo que no PDF virou um quadro.
Sem o autor disponível (execução agendada): decida de forma conservadora, registre cada decisão em `DIRECAO.md` e liste as validações pendentes na entrega.

## 8. Entregar

`SendUserFile`: HTML único (abre offline, `F` tela cheia, setas), PDF (com as tomadas do 3D), visão geral (contact sheet). Resumo curto: o que impressiona slide a slide, o que mudou do original, perguntas pendentes. Commit só do plugin; o deck do usuário fica fora do repositório.

## Custo (referência)

Medido nas aulas deste fluxo: veja `fluxo-overdrive-custo.md` quando existir (registre ao final de cada execução: tokens de entrada, saída e cache, custo e número de rodadas de correção, via `list_events` com `kinds: ["result"]`).
