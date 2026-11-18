# Fluxo overdrive — de uma apresentação simples a uma aula que impressiona

O processo que transformou PDFs simples do Canva em decks com mundo 3D contínuo, simulações físicas, mecanismos por clique e vídeo por capítulos — e que o autor aprovou ("é esse o resultado que eu busco"). Siga na ordem. Cada etapa tem um artefato verificável. Trabalhe só dentro da pasta do deck (capturas, testes, rascunhos em `<deck>/_qa/`): um glob fora dela pega arquivos de outros decks.

**Princípio:** extravagância a serviço do conteúdo. Nenhum fato novo entra; cada efeito mostra uma ideia que **já está** no original (a razão, a definição, a ordem, o cuidado). Efeito sem ideia por trás sai.

**O coração do fluxo é inventar, não copiar.** Leia `slidex-design/references/pensamento-cinematico.md` antes de tudo: cada assunto pede movimento e 3D próprios. As receitas são exemplos de execução para consultar *depois* de ter a ideia.

## 1. Ler o material (inventário)

```bash
python3 scripts/extract-pdf-images.py <original.pdf> <deck>/_material      # imagens + contato.png + paginas.png
node scripts/video-prep.mjs <video> <deck>/assets/<nome>.mp4                   # se houver vídeo
```
- Leia todas as páginas do PDF (Read com `pages`). Transcreva o texto literal por slide em `outline.md`.
- Para cada imagem: de onde veio, resolução (< 400 px borra se ampliar), **marca d'água** (Canva, banco de imagens → substitua por desenho, 3D ou simulação; nunca projete marca d'água), recorte (corte só o que é claramente separado; confira o resultado: a pinça perdeu as pontas num recorte "seguro"). O `imagens.json` traz suspeitas de marca d'água, colagens (com as caixas de corte sugeridas) e rostos; confirme cada uma olhando o `contato.png`. Detecção completa pede `tesseract` (OCR) e `opencv-python-headless<5` (rostos); sem eles o script avisa o que não conferiu e a checagem vira olhar o `contato.png`. `--split-collages` grava as partes das colagens. Cada imagem tem `tipo` (foto, desenho, forma chapada, filete) e duplicatas (`duplicata_de`); a folha de contato mostra só fotos e desenhos (`--todas` mostra tudo) — num PDF do Canva, as dezenas de cartões e filetes extraídos são formas vetoriais, não imagens a usar.
- **Foto de paciente identificável** (rosto, olhos, tatuagem, nome em prontuário ou radiografia): o padrão é **desfocar os olhos** (`python3 scripts/blur-region.py <in> <out> --eyes` ou `x,y,w,h`), no deck e no PDF, e listar para o autor confirmar. Nunca projete o rosto de um paciente sem o autor dizer que pode.
- Vídeo: a folha de contato e as legendas dentro do vídeo dão os capítulos (nomes, inícios).

## 2. Achar o fio condutor

Pergunte: **qual objeto ou sistema atravessa a aula?** (o dente; o kit; o produto; o órgão). Depois: **o público ganha com continuidade espacial entre os slides?** — ver que o slide seguinte acontece no mesmo lugar, mais perto, mais fundo, ou com as mesmas peças em outra ordem.
- **Sim → mundo 3D persistente** (`sx-world`): uma cena atrás da aula, uma tomada por slide, a câmera voa entre elas. Serve tanto para peças que se juntam (vista explodida → montada) quanto para etapas no mesmo objeto (a câmera desce da coroa ao ápice). Template: `templates/world/mundo.js`.
- **Não → objeto-guia por capítulo** (`data-scene` em cada abertura): seções independentes, cada uma com seu objeto, sem precisar da memória espacial do slide anterior.
- **Sem fio natural**: soluções locais por seção. Não force um mundo.

## 3. Inventar a solução de cada slide

Para cada slide, siga `pensamento-cinematico.md` e escreva em `DIRECAO.md`:
1. **O que o público precisa entender** (frase do original) e **o que é difícil** de entender lendo.
2. **O verbo** do slide (proteger, montar, quebrar, fluir, comparar, ordenar, alertar, revelar…).
3. **Três ideias** com meios diferentes (3D, simulação, SVG por estado, vídeo, câmera, tipografia) e a escolhida, com o porquê (explica? é fiel? é reconhecível? cabe no ritmo? sobrevive offline/PDF?).
4. **As primitivas** que vai combinar (forma, movimento, encenação) e o que acontece em cada clique.
5. A transição e a ligação com o slide anterior.
Só então consulte `receitas.md` para a técnica de execução parecida, se houver. Regras:
- **Um "uau" por seção**; entre eles, slides limpos (`lint: cinematic-density` avisa 4 slides pesados seguidos e seções carregadas).
- **Densidade**: lista com mais de 5 itens ou slide com mais de 60 palavras → sintetize, divida ou leve o detalhe para as notas. Levar o detalhe do autor para as notas **é fiel**: nada se perde, ele sai no PDF de apoio (`export-pdf.mjs --notes`). Dividir multiplica slides e muda a duração da aula: divida só quando cada parte tem uma ideia própria, e liste para o autor ("23 → 41 slides" é uma pergunta, não uma decisão).
- **Blocos de evidência** (estudos, artigos, dados): não faça um slide-cartão por estudo — a sequência de cartões iguais cansa e o texto fica pequeno. Faça **um slide-síntese** (o que a evidência diz, em uma frase do autor + uma tabela curta: estudo · desenho · achado) e leve método e resultado de cada estudo para as notas. Se cada estudo tem uma conclusão diferente, encene a comparação (os achados se alinhando, um selo por nível de evidência), não a ficha.
- **Texto do autor nos lints**: marque o texto literal do original com `data-autor` (no elemento ou no slide). Os sinais "[IA]" (jargão, travessões, rótulo acima do título) viram informação ali: nunca reescreva o autor para passar no portão.
- **Títulos**: o original manda. Rótulos do original ("Como prevenir?") ficam; um título-afirmação só entra se a frase já estiver no original (promovida do corpo) — e é listado. Não escreva conclusões que o autor não escreveu.
- Transições escolhidas pelo sentido (portal pelos anéis da capa para "entrar" no assunto; cubo entre duas vitrines; zoom no alerta; desfoque para o vídeo; morph do título entre slides irmãos).
- **Tema**: o overdrive usa `keynote` (palco escuro) quando há mundo 3D ou simulações — o 3D com luz e reflexo precisa de fundo escuro, e isso **sobrepõe** a regra "sala clara pede tema claro" (`direction.md`). Compense o projetor fraco: corpo ≥ 28 px, rótulos ≥ 22 px, contraste ≥ 7:1 no texto corrido, nada de cinza médio sobre o fundo. Sem 3D nem simulação, siga a regra normal (`aula` para aula, claro/escuro pela sala).
- Mantenha a identidade do original (cores, motivos como os anéis da capa); o tema dá os tokens. Se a fonte do original é do Google Fonts (Poppins, Lato…) e faz parte da identidade, pode mantê-la: `@import` no `<style>` do deck e `--sx-font-display`/`--sx-font-body` — o bundle a embute. Registre a escolha.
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
node scripts/frames.mjs <deck> 5:0:900 5:0:2400 5:0:fim --grid pinca.png        # chega pelo teclado, como o apresentador
node scripts/frames.mjs <deck> 5:0:fim 8:2:fim --reduced --grid reduzido.png     # o mesmo em movimento reduzido
node scripts/frames.mjs <deck> 21:0:900 --from 18                                # caminho longo: slides opacos antes do mundo
```
`fim` espera a duração que o 3D/simulação declarou (`api.busy` / `Slidex.busy`). O quadro aos ~900 ms da entrada mostra se a coreografia "já aconteceu" (rodou escondida atrás do slide opaco anterior). O rótulo de cada quadro diz quando a captura começou de fato. Teste também o apresentador apressado (`--gap 300`: clique no meio da coreografia; nada pode sumir). Capture primeiro os slides com duração declarada — são os que o resto do QA não vê.
Procure, nesta ordem: anatomia e geometria (o que está dentro fica dentro e no eixo; trajeto pelo caminho certo; lesão no lugar certo) · desenhos de passos diferentes que viram um objeto só · objeto cortado ou perto demais · texto sobre objeto · fonte < 20 px · peça translúcida cortando a cena · animação que já aconteceu (relógio) · cor do que muda igual ao fundo · deformação/diferença que não se vê · objeto que não parece o real (compare com a foto do usuário). Corrija e capture de novo; 2–4 rodadas por slide "uau" é o normal.

## 6. Portões de qualidade (todos verdes antes de entregar)

```bash
node scripts/snapshot.mjs <deck>          # 0 erros, 0 avisos: layout, fonte, contraste, chapter-collision e o que é DESENHADO:
                                          #   texto sobre o objeto 3D (world-occlusion), objeto cortado na borda (world-edge),
                                          #   texto pequeno no canvas (canvas-tiny-text), densidade de efeitos (cinematic-density)
node scripts/clickthrough.mjs <deck>      # normal e movimento reduzido, SEM rede (nem fontes): todos os passos, 3D, vídeos, fontes
node scripts/motion-frames.mjs <deck> <n> <passo>   # orçamentos com o tempo declarado do 3D/canvas; simulações até ~2,3 s, justifique nas notas
node scripts/export-pdf.mjs <deck> --out <nome>.pdf          # --notes: apostila com as notas depois de cada slide
node scripts/bundle.mjs <deck> --out <nome>.html && node scripts/clickthrough.mjs <nome>.html   # o arquivo único também offline
```
Para cada mecanismo por passo, decida o que o PDF mostra (`data-print-step` ou `data-print="passos"`): o último passo de um processo costuma ter perdido a causa. O HTML único embute Three.js, vídeo e as fontes (rode o bundle com internet; um vídeo de 3 min em 720p ≈ 30 MB → HTML ≈ 40 MB). A pasta do deck depende de internet para as fontes; o HTML único, não. Os portões são o piso, não o teto: o 3D e o canvas só se aprovam olhando os quadros da etapa 5.

## 7. Validar com o autor (perguntas que sempre aparecem)

Pergunte **só o que muda o resultado**, juntas, no fim de cada entrega:
- **Leitura do conteúdo**: notações (o que "+" e "–" significam), ordem das etapas, correspondência entre listas (as técnicas do slide são as do vídeo? qual é qual?).
- **Realismo**: o objeto 3D parece o que vocês usam? (peça foto de referência se não houver).
- **Substituições**: imagens trocadas (marca d'água), recortes, títulos novos, rótulos que nomeiam diferenças.
- **Grafia** de nomes vindos de vídeo/legenda.
- **Originais**: imagens em alta resolução, o vídeo que no PDF virou um quadro.
Sem o autor disponível (execução agendada): **fiel no conteúdo, ambicioso na encenação**. Nada de fato novo, rótulo técnico novo ou mecanismo que o original não descreve — isso vira pergunta. Mas a encenação vai até onde o assunto pede: não reduza a ambição visual por falta de aprovação. Registre cada decisão em `DIRECAO.md` e liste as validações pendentes na entrega.

## 8. Entregar

Entregue os arquivos com a ferramenta de envio de arquivos do ambiente (ou diga os caminhos): HTML único (abre offline, `F` tela cheia, setas), PDF (com as tomadas do 3D), visão geral (contact sheet). Resumo curto: o que impressiona slide a slide, o que mudou do original, perguntas pendentes. Commit só do plugin; o deck do usuário fica fora do repositório.

## Custo (referência)

Medido numa execução completa deste fluxo (aula de 23 slides, mundo 3D + 2 simulações em canvas, 5 rodadas ver → corrigir, num agente com contexto limpo): cerca de 31 min e US$ 13–15. Cada rodada de ajuste com o autor soma US$ 1–3; uma aula com 3–5 rodadas fica em US$ 20–30. O custo cresce com o tamanho da conversa, não da aula: rode o overdrive numa sessão nova ou num agente, não no fim de uma conversa longa. Se o ambiente mostrar o uso da sessão, registre no fim em `<deck>/_qa/custo.md` (tokens de entrada, saída e cache, custo, rodadas).
