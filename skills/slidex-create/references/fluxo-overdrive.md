# Fluxo overdrive — de uma apresentação simples a uma aula que impressiona

O processo que transformou PDFs simples do Canva em decks com mundo 3D contínuo, simulações físicas, mecanismos por clique e vídeo por capítulos — e que o autor aprovou ("é esse o resultado que eu busco"). Serve para aula, abertura de curso, pitch e apresentação institucional (o gênero muda algumas regras: §3). Siga na ordem. Cada etapa tem um artefato verificável. Trabalhe só dentro da pasta do deck (capturas, testes, rascunhos em `<deck>/_qa/`): um glob fora dela pega arquivos de outros decks.

**Princípio:** extravagância a serviço do conteúdo. Nenhum fato novo entra; cada efeito mostra uma ideia que **já está** no original (a razão, a definição, a ordem, o cuidado). Efeito sem ideia por trás sai.

**O coração do fluxo é inventar, não copiar.** Leia `slidex-design/references/pensamento-cinematico.md` antes de tudo: cada assunto pede movimento e 3D próprios. As receitas são exemplos de execução para consultar *depois* de ter a ideia.

## 1. Ler o material (inventário)

```bash
python3 scripts/extract-pdf-images.py <original.pdf> <deck>/_material      # imagens + imagens.json + contato.png + paginas.png
node scripts/video-prep.mjs <video> <deck>/assets/<nome>.mp4                   # se houver vídeo
```
- Leia todas as páginas do PDF (Read com `pages`). Transcreva o texto literal por slide em `outline.md`. PDF "achatado" (cada página é uma imagem só, do tamanho da página): não há imagens de conteúdo para extrair; o texto vem da camada de OCR (`pdftotext -layout`) e as figuras se recortam da página.
- **O texto do `pdftotext` não é o texto do slide: confira contra a página renderizada.** Modelos do Canva guardam blocos escondidos (branco no branco, coberto por uma imagem, fora da página): uma aula trouxe "Experienced Team / Patient-Centered Approach…" em inglês, que não aparece no slide. Transcreva o que você **vê** na página (`paginas.png`, Read com `pages`) e use o `pdftotext` só para copiar a grafia exata. Um bloco que está no `pdftotext` e não está na imagem: ache a caixa com `pdftotext -f N -l N -bbox-layout <pdf> -` e olhe esse trecho da página (`pdftoppm -f N -l N -r 72 -x X -y Y -W L -H A`, em pt). Se ele não aparece, não entra no deck nem nas notas: anote em `DIRECAO.md` como "texto invisível (p. N): não entra".
- **Tabela e números em imagem** (doses, limites, valores de referência, horários, preços): veja "Tabelas e números" na §4. No inventário, marque cada uma, mesmo que o alerta não apareça: uma tabela de doses saiu classificada como "desenho", sem nenhum alerta.
- **`imagens.json`, uma entrada por imagem:** página, **caixa na página e ordem de leitura**, resolução, `tipo` (foto, desenho, forma chapada, filete), duplicatas (`duplicata_de`), colagens (com as caixas de corte sugeridas) e **alertas**: dado de paciente, rosto, marca d'água, crédito de terceiro, logotipo. São suspeitas, não veredito: confirme cada uma olhando a imagem inteira (não só a página, onde o recorte esconde partes). Detecção completa pede `tesseract` (OCR) e `opencv-python-headless<5`; sem eles o script avisa o que não conferiu e a checagem vira olhar.
- **A folha de contato mostra só fotos e desenhos** (`--todas` mostra tudo). Num PDF do Canva, as dezenas de cartões e filetes extraídos são formas vetoriais, não imagens a usar. Mas o classificador já chamou de "forma" uma radiografia superexposta e instrumentos finos sobre fundo branco: se uma página mostra uma foto que não está no contato, rode `--todas`.
- **Ordem e posição:** os nomes seguem a **ordem de leitura** da página (de cima para baixo, da esquerda para a direita): `p04-005` está antes/à esquerda de `p04-006`. Cada entrada traz `bbox` (pt, na página), `ordem`, `visivel` e `recorte` (a parte que o slide mostra). Quando o autor mostrou só uma parte ou girou a imagem, use **`<nome>-slide.<ext>`**: é a imagem como aparece no slide; o resto do arquivo (`area_escondida`) não entra. Um antes/depois invertido é erro de conteúdo (aconteceu) — confira com a página.
- **Dado de paciente (`dados_paciente`, magenta no contato):** nome, nascimento, prontuário, CPF, telefone, indicante lidos por OCR, com as faixas e `no_slide` = fora / parcial / dentro. *Fora*: use o `-slide`. *Parcial/dentro*: recorte ou tarja **no arquivo** (CSS não basta: a imagem inteira vai no HTML e no PDF).
- **Rostos:** `rosto` (confiança ≥ 0,75) ou `rosto?`, com a caixa e a faixa dos olhos. Fotos de dentes e radiografias são filtradas, mas confirme olhando. `blur-region.py --eyes` só desfoca olhos dentro de um rosto detectado (sem rosto, recusa e pede a faixa x,y,w,h); `--previa` mostra as faixas antes.
- **Marca d'água × crédito × logotipo:** marca d'água (grade do Canva, banco de imagens) não se projeta; **crédito** (@perfil, "Sobrenome, A.", "(Autor, 2007)", site) fica visível e vai para a lista de permissões; **logotipo** do autor fica, de fabricante só onde o autor pôs; **texto denso** (página de livro, tela de app) pede atenção a direitos; **quadro de vídeo** (1280×720) pode ser banco sem marca. **PDF achatado** (o resumo avisa): o texto vem de `pdftotext -layout` e as figuras se recortam da página com `pdftoppm -x -y -W -H`.
- **Alertas novos do extrator:** `tabela` (grade com texto nas células: transcreva em `.sx-table` conferindo célula a célula; `<nome>-tabela.txt` é só rascunho do OCR, que troca 4,5 por 45 sem avisar), `camada_canva` (imagem montada com uma sombra/brilho Canva Pro com marca d'água: o arquivo sai limpo, confira a origem), `credito_escondido` (o crédito está na parte cortada: o `-slide` não o mostra, então ponha a atribuição na legenda), `captura_tela` (cursor do mouse: pergunte a fonte e tire o cursor no arquivo), `quase_duplicata_de` (parecida mas diferente: as duas ficam).
- **Texto invisível:** o resumo lista "TEXTO INVISÍVEL na página N" (em `texto-invisivel.json`): está no `pdftotext` mas não no slide. Não entra no deck nem nas notas. Texto coberto por foto não é detectado: continue conferindo contra a página.
- **Ainda escapam:** marca d'água fraca (cinza claro atrás do objeto), "×" de visualizador, logotipo de busca, quadro de vídeo sem cursor, quase-duplicata com recorte diferente.
- **O que os alertas já deixaram passar (procure olhando, em cada imagem inteira):**
  - **Camada de marca d'água do Canva** (uma imagem "Canva" transparente sobre a página, repetida em várias páginas): o alerta cai na camada, mas o elemento de banco é a imagem **sob** ela. Cruze as caixas (`bbox`): toda imagem coberta pela camada é de banco e não se projeta, mesmo saindo "limpa" no contato.
  - **Banco dentro de colagem** ("depositphotos" repetido num dos quatro painéis) e marca d'água fraca (letras cinza-claras atrás do objeto): amplie cada painel.
  - **Créditos** em assinatura ou letra cursiva ("Marcel Caetano" cinco vezes na radiografia), institucionais ("Departamento de Odontologia PUC Minas", texto branco sobre a foto), marca de curso no meio da foto e crédito na **área escondida pelo recorte**: valem como crédito (ficam visíveis, vão para a lista de permissões).
  - **Logotipo de fabricante** em embalagem (classificado como foto ou desenho): decisão explícita (fica só onde o autor pôs; pergunte se é patrocínio).
  - **Captura de tela e quadro de vídeo** fora de 1280×720: cursor do mouse, "×" de visualizador, logotipo de busca de imagens. Pergunte a fonte.
  - **Faixa de texto ilegível** no pé ou no topo de radiografia (data, hora, sensor, nome): trate como dado de paciente e tire no arquivo.
  - **Duplicata quase idêntica:** `duplicata_de` já juntou caixas que só diferem na letra da etiqueta (M × FM). Antes de retirar, compare as duas imagens lado a lado; diferença de conteúdo, por menor que seja, não é duplicata.
- **OCR em português:** os alertas e a conferência de texto em imagem leem melhor com o pacote `por` (`tesseract --list-langs`; instale `tesseract-ocr-por` se faltar). Mesmo com ele, OCR é suspeita, não transcrição.
- **Resolução:** < 400 px borra se ampliar; não exiba uma imagem maior que ~1,5× o tamanho original (fotos de 155–326 px apareceram a 1,8× e borraram no projetor). Peça o original em alta.
- **Recorte:** corte só o que é claramente separado; confira o resultado (a pinça perdeu as pontas num recorte "seguro"). `--split-collages` grava as partes das colagens. Foto de página de livro: use só o recorte que o autor mostrou.
- Vídeo: a folha de contato e as legendas dentro do vídeo dão os capítulos (nomes, inícios).

### Privacidade e direito de imagem (antes de usar qualquer imagem)

- **Dado de paciente em imagem.** Laudos, fichas, prontuários e radiografias trazem nome, data de nascimento, número de prontuário, telefone, dentista indicante. No PDF eles costumam estar **fora da área visível** (o Canva recorta), mas o arquivo extraído é a imagem inteira, e o HTML único embute o arquivo inteiro. Abra cada laudo/ficha inteiro; recorte o dado **no arquivo** que vai para o deck (esconder com CSS não basta); nunca o copie para notas. Se o alerta diz "marca d'água" num laudo, desconfie: datas, domínio da clínica e nomes são dado de paciente, não marca.
- **Rostos: o detector erra para os dois lados.** Já perdeu professor de frente, criança, pessoas de perfil e ao fundo, e já viu "olhos" em fotos de dentes. O alerta vem com grau de certeza (rosto certo × "rosto?", pessoa provável), mas continua sendo suspeita. Então: (1) procure pessoas olhando o `contato.png` e as páginas, não só o alarme; (2) **nunca desfoque às cegas** — confirme que é um rosto olhando a imagem antes de rodar `blur-region.py`, e olhe o resultado (um desfoque sobre a foto clínica apaga o traço do autor). Paciente identificável: olhos desfocados por padrão (`blur-region.py <in> <out> x,y,w,h`; `--eyes` só como sugestão a conferir), no deck e no PDF. Professor, autor e equipe: mantenha e pergunte. Pessoas ao fundo: desfoque. Criança: retire ou desfoque o rosto inteiro.
- **Pessoa pública, foto de imprensa:** não projete sem licença; encene a ideia por outro meio e pergunte.
- **Banco de imagem.** Com marca d'água (Canva, banco): nunca projete. **Sem marca** (quadro de vídeo do Canva em 1280×720 ou 1920×1080, "pessoas apertando as mãos", sala de espera genérica): o direito de uso é incerto e é o anti-padrão "foto de banco genérica". Substitua por desenho, 3D ou simulação **da mesma metáfora do autor**, ou peça fotos próprias (clínica, turma). Liste.
- **Crédito de terceiro** (@perfil, "Lemos, E. M.", "White & Pharoah", "PA PA Diagnóstico"): não é marca d'água. Mantenha a atribuição visível, nunca a apague; liste para permissão e peça os originais.
- **Logotipo:** o do autor, do curso e da instituição é identidade (fica). O de fabricante fica só onde o autor pôs.
- **Texto que a imagem mostra de propósito** (URL do produto, interface do app) é conteúdo, não marca d'água: não troque a imagem por causa dele.
- **Conteúdo escondido pelo recorte** (texto de livro, outra figura): não entra no slide; se ajudar, vai para as notas com a fonte — e como pergunta.

## 2. O que já funciona no original (preservar antes de transformar)

Antes de inventar, audite o original e escreva em `DIRECAO.md` a lista **"fica do original"**. Material de professor às vezes já vem bem desenhado (código de cor consistente, fontes boas, diagramas corretos, rodapés honestos como "ilustrativo"); trocar isso por um palco genérico piora a aula.

Para cada item, decida **preservar / encenar / refazer**:
- **Paleta com função** (azul = regra, laranja = modelo; vermelho = erro): preserve as cores e o significado; vire tokens (`--sx-accent`…). Paleta sem função (as cores do template do Canva): pode trocar.
- **Tipografia legível e com identidade** (Rubik + Nunito, uma condensada tipo DIN): mantenha, ou a fonte do Google Fonts mais próxima (`@import` no `<style>` do deck; `--sx-font-display`/`--sx-font-body`; o bundle embute). Registre.
- **Diagramas corretos e claros:** redesenhe fiel em SVG (mesmo arranjo, mesmas cores) e acrescente movimento **só onde ele explica** (a ordem dos passos, o fluxo, a causa → efeito). "Este slide já está bom" é uma decisão válida: só encene (um passo por clique).
- **Rodapés e ressalvas do autor** ("ilustrativo", fonte, n): ficam.
- **Hierarquia e ordem das páginas:** a ordem é do autor; mudar é pergunta.

**Tema e palco: derive do original quando ele é bom.** Como decidir:
1. O original tem identidade própria (paleta com função, fontes escolhidas, claro ou escuro consistente)? → o tema parte dele: o fundo do original (claro continua claro; o marinho do original pode virar o palco escuro), as cores dele, as fontes dele.
2. O original é genérico (template do Canva, cores sem função)? → escolha a direção (`direction.md`). Com mundo 3D ou simulações, `keynote` (palco escuro) é um bom ponto de partida.
3. **3D não obriga palco escuro.** Num fundo claro, use material sólido ou fosco, com sombra e contorno, em vez de vidro brilhante; ou dê ao mundo 3D uma seção escura própria, com o resto claro. Escuro imposto a um original claro e bem desenhado é pergunta ao autor, não decisão.
4. Qualquer palco: compense o projetor fraco — corpo ≥ 28 px, rótulos ≥ 22 px, contraste ≥ 7:1 no texto corrido, nada de cinza médio sobre o fundo.
5. **Aula com medidas e doses:** confira os algarismos da fonte escolhida. Um zero cortado (Atkinson Hyperlegible) virou "Ø", diâmetro, em "20 mm" e "160x95". Quando o zero cortado é o desenho padrão da fonte, CSS não o desliga: troque a fonte do corpo (ou só a dos números e medidas) por uma de zero aberto. Nenhum lint pega isso.

Identidade do autor que um lint reprova (título em serifa itálica, caixa alta): `data-autor` isenta o **texto**, não o estilo. Mantenha só se faz parte da identidade do original, com `data-lint-ignore="regra"` e um comentário dizendo por quê.

## 3. Achar o fio condutor

Pergunte: **qual objeto ou sistema atravessa a aula?** (o dente; o kit; o produto; o órgão; o instrumento que aparece na capa e no logo). Depois: **o público ganha com continuidade espacial entre os slides?** — ver que o slide seguinte acontece no mesmo lugar, mais perto, mais fundo, ou com as mesmas peças em outra ordem.
- **Sim → mundo 3D persistente** (`sx-world`): uma cena atrás da aula, uma tomada por slide, a câmera voa entre elas. Serve tanto para peças que se juntam (vista explodida → montada) quanto para etapas no mesmo objeto (a câmera desce da coroa ao ápice). Template: `templates/world/mundo.js`.
- **Não → objeto-guia por capítulo** (`data-scene` em cada abertura): seções independentes, cada uma com seu objeto, sem precisar da memória espacial do slide anterior.
- **Sem objeto físico → um caso concreto:** em pesquisa, método ou processo, siga **um exemplo** do começo ao fim (um exame, um paciente, um documento): cada abordagem vira um caminho do mesmo caso, lado a lado (`pensamento-cinematico.md` §4). Ilustrativo, sem resultado inventado.
- **Uma cor por alternativa comparada**, apresentada cedo e mantida em todos os slides.
- **Pedidos do autor valem sobre o original:** quando o autor muda o próprio texto ("tira o 'dos dois', é redundante"), registre em `DIRECAO.md` numa seção "Decisões do autor" e **nunca reverta** numa versão seguinte, nem em nome da fidelidade ao PDF. Antes de mexer num deck que já passou por rodadas, leia essa seção.
- **Acervo 3D:** antes de modelar um objeto (dente, instrumento, arcada, tomografia), procure em `acervo/` (`acervo/index.html`, `acervo/README.md`): os objetos de lá já têm anatomia conferida e qualidade ultra. Use `node acervo/ferramentas/usar.mjs <deck> <objeto>`. O que faltar não se modela no deck: vai para a esteira (§4, "Depois do roteiro"), e o objeto novo volta para o acervo.
- **Versões anteriores do mesmo autor e assunto:** se existir um deck anterior (outra versão da apresentação, aula irmã), abra-o antes de inventar: reaproveite o que funcionou (o caso que atravessa, a linguagem visual, o código de cor) para o público reconhecer, e registre o que mudou.
- **Sem fio nenhum**: soluções locais por seção. Não force um mundo.

**Material e linguagem visual pelo assunto.** Escolha a aparência do objeto pelo que ele é e pelo que o slide precisa mostrar, não pelo exemplo que você leu: vidro translúcido com borda brilhante serve para "ver dentro" e é **uma** opção entre várias — osso pede fosco e poroso; metal, reflexo; radiografia, escala de cinza e negativo; dados, pontos ou voxels; tecido, cor opaca com luz suave; papel, a própria página. Se o seu mundo está ficando parecido com o das receitas (dente de vidro com polpa vermelha), pare e pergunte se foi o assunto que pediu ou o exemplo. A exceção é o objeto real do autor ser assim (o dente de resina translúcido das fotos dele): aí foi o assunto que pediu, e você registra isso em `DIRECAO.md`.

## 4. Inventar a solução de cada slide

Para cada slide, siga `pensamento-cinematico.md` e escreva em `DIRECAO.md`:
1. **O que o público precisa entender** (frase do original) e **o que é difícil** de entender lendo.
2. **O verbo** do slide (proteger, montar, quebrar, fluir, comparar, ordenar, alertar, revelar, girar, decidir…). Ele vem do slide, não do template: `mundo.js` traz "montar" como exemplo só porque é o mais curto, e nas calibrações puxou "montar" para slides cujo verbo era *revelar* (cada item acende a parte do objeto a que se refere) e *girar* (a hélice e a conicidade aparecem com a peça girando no próprio eixo). O topo do template tem esqueletos de outros verbos (projetar, cortar, percorrer, abrir, acumular, transformar); escreva o verbo em `DIRECAO.md` **antes** de abrir o template e troque o bloco "estado + tweens" pelo do verbo. Num mesmo mundo, cada slide pode ter um verbo diferente.
3. **Três ideias** com meios diferentes (3D, simulação, SVG por estado, vídeo, câmera, tipografia) e a escolhida, com o porquê (explica? é fiel? é reconhecível? cabe no ritmo? sobrevive offline/PDF?).
4. **As primitivas** que vai combinar (forma, movimento, encenação) e o que acontece em cada clique.
5. A transição e a ligação com o slide anterior.
Só então consulte `receitas.md` para a técnica de execução parecida, se houver. Regras:
- **Um "uau" por seção**; entre eles, slides limpos (`lint: cinematic-density` avisa 4 slides pesados seguidos e seções carregadas).
- **Densidade**: lista com mais de 5 itens ou slide com mais de 60 palavras → sintetize, divida ou leve o detalhe para as notas. Levar o detalhe do autor para as notas **é fiel**: nada se perde, ele sai no PDF de apoio (`export-pdf.mjs --notes`). Dividir multiplica slides e muda a duração da aula: divida só quando cada parte tem uma ideia própria, e liste para o autor ("23 → 41 slides" é uma pergunta, não uma decisão). Não mova texto literal do autor para outro slide só para passar no portão de palavras: notas, ou declare o excesso.
- **Blocos de evidência** (estudos, artigos, dados): não faça um slide-cartão por estudo — a sequência de cartões iguais cansa e o texto fica pequeno. Faça **um slide-síntese** (o que a evidência diz, em uma frase do autor + uma tabela curta: estudo · desenho · achado) e leve método e resultado de cada estudo para as notas. Se cada estudo tem uma conclusão diferente, encene a comparação (os achados se alinhando, um selo por nível de evidência), não a ficha.
- **Texto do autor nos lints**: marque o texto literal do original com `data-autor` (no elemento ou no slide). Os sinais "[IA]" (jargão, travessões, rótulo acima do título) viram informação ali: nunca reescreva o autor para passar no portão.
- **Títulos**: o original manda. Rótulos do original ("Como prevenir?") ficam; um título-afirmação só entra se a frase já estiver no original (promovida do corpo) — e é listado. Não escreva conclusões que o autor não escreveu.
- Transições escolhidas pelo sentido (portal pelos anéis da capa para "entrar" no assunto; cubo entre duas vitrines; zoom no alerta; desfoque para o vídeo; morph do título entre slides irmãos).
- Correções de texto do original (ortografia, "Porquê" → "Por que") são permitidas e listadas; títulos novos curtos também ("Na prática") — listados.

### Decidir entre alternativas (indicação, escolha de técnica, diagnóstico)

Material que apresenta várias opções (técnicas, tratamentos, planos, produtos) tenta você a desenhar uma árvore de decisão "que o autor deixou implícita". Essa árvore é um fato técnico: o critério que manda escolher A em vez de B só entra se estiver no original. Antes de desenhar, escreva em `DIRECAO.md` uma tabela:

| Alternativa | Critério que o original dá para escolhê-la (literal) | Página |
|---|---|---|
| A | "«o critério, nas palavras do autor»" | p. 5 |
| B | *nenhum: o original dá vantagens e custo, não indicação* | p. 7 |

Regras:
- **Só critérios do original.** Encene cada alternativa com o critério literal que o autor deu, com as palavras dele. Não acrescente limiar, ordem de preferência nem "se X, então Y" que ele não escreveu.
- **Alternativa sem critério vira pergunta.** Ela fica fora da decisão, à vista: aparece ao lado, sem ramo, com a frase "o original não diz quando indicar". Na lista de perguntas: "em que situação vocês indicam B?". Não encaixe B no ramo que parece mais provável.
- **Hierarquia implícita também é pergunta.** Itens que o original põe no mesmo nível e que você pendurou num ramo (ex.: dois itens de uma lista pendurados como sub-ramos de um terceiro) são decisão de leitura: liste-a.
- **Encenação:** o critério é algo que se **vê no objeto**. A parte que o critério olha acende (a parede, a câmara, a raiz, o trecho do gráfico) e a alternativa chega em seguida. Também funcionam uma árvore que cresce um ramo por clique ou um portão por critério, em que a peça passa ou é barrada. Use o objeto da aula: uma tabela de prós e contras é a última opção.
- **Slide-síntese de decisão** (reunir num slide critérios que o original espalha por vários) é slide novo: entra na contagem, no mapa página → slide (§9) e na lista de perguntas.

### Tabelas e números (conteúdo crítico)

Dose máxima, limite, concentração, tempo, valor de referência: um algarismo errado é erro de conteúdo grave, pior que qualquer defeito visual. Para cada tabela ou bloco de números do original (texto ou imagem):
1. **Transcreva célula a célula** num arquivo (`_qa/tabela-pNN.tsv`), da imagem ampliada (recorte a tabela e leia por linha; OCR, se houver, é rascunho a conferir). Mantenha unidades, casas decimais, vírgula/ponto, faixas ("2 a 3"), notas e asteriscos como estão. Não arredonde, não converta, não complete célula vazia.
2. **Confira numa segunda passada**, célula por célula, contra a imagem: leia a tabela inteira de novo, na ordem das colunas, e marque cada célula conferida. Célula ilegível: `[confirmar]` no slide e pergunta ao autor, nunca um palpite.
3. **No slide**, use o componente de tabela do engine (veja `components.md`), com tamanhos de projeção, e marque o texto com `data-autor`. A tabela literal fica legível no slide e no PDF. Uma encenação dos números (barras, contagem desenhada em unidades do assunto) pode vir **ao lado**, nunca no lugar da tabela, e usa só os valores transcritos.
4. **Pergunte a fonte da tabela** (livro, bula, diretriz, ano), para o rodapé, e peça ao autor que confira a transcrição: "transcrevi a tabela da p. N; confere?" vai na lista de perguntas.

### Gênero: abertura de curso, pitch, apresentação institucional

Material de convencimento é feito de perguntas, listas curtas, fotos, anúncios e telas de produto. As regras de aula valem, com estas mudanças:
- **Pergunta retórica do autor fica pergunta.** Encene a pergunta (grande, sozinha, uma pausa, a imagem do autor), mas **não a responda** se o autor não respondeu: "A endodontia é rentável?" não vira "Sim: …". A resposta é do apresentador, na fala.
- **Números só do autor.** Odômetro, gráfico e contador só com os valores que estão no material, exatamente. Nada de métrica, depoimento, preço, número de alunos ou "+de 1000" inventados. Sem números, o "uau" vem da **encenação dos objetos do autor** (o instrumento da capa, o produto, o logo), não de dados (o exemplo "pitch · tração" de `pensamento-cinematico.md` só vale com dados no material).
- **Lista curta sem mecanismo** (3–4 itens de convencimento): tipografia grande, um item por clique, é aceitável. Não force um diagrama onde não há verbo.
- **Slide de uma imagem só:** a imagem grande com o título; câmera (`data-camera`) só se há um achado para apontar. Simples é uma decisão.
- **Anúncio de fabricante** com alegação técnica ("maior flexibilidade", "resistência à fratura"): é afirmação não verificada que o autor não escreveu. Não projete a peça publicitária como conteúdo: mostre o produto sem as alegações, ou retire; pergunte se é patrocínio e se deve voltar.
- **Tela de produto real** (app, site, sistema): mostre fiel — recorte do original, nunca redesenhe a interface nem invente telas; o texto da tela é literal; a cor do produto vale naquele slide. Peça capturas em alta.
- **Pessoas, banco de imagem, direito de imagem:** §1.

### Material com muitas imagens e pouco texto (condensar)

Dividir é o caso comum; aqui é o contrário (61 páginas de quase só imagem). Agrupe por **ideia**, não por página:
- **Juntar:** páginas com o mesmo título ou a mesma ideia (o título repetido em três páginas é um slide com passos); etapas do mesmo caso (radiografia inicial → odontometria → obturação, na ordem do autor, um passo por clique); vitrines (instrumentos, exemplos do mesmo erro: vitrine com holofote ou grade que acende um por vez); pares de comparação (antes × depois, sub × superexposição, filme × sensor).
- **Retirar:** só o que não pode ser projetado (banco com marca, pessoa pública sem licença, dado de paciente que não se recorta) e duplicatas exatas — essas, conferidas (duplicata entre duas etapas de um caso pode ser erro do autor: pergunte). Nunca retire imagem clínica do autor que tem conteúdo.
- **Quando parar:** cada slide continua com **uma** ideia. Não junte casos diferentes só porque se parecem; não junte imagens que precisam ser vistas grandes (o achado radiográfico pede tela inteira e câmera). A redução é consequência, não meta.
- Escreva em `DIRECAO.md` o mapa página → slide (formato na §9) e liste a contagem ("61 → 43") como pergunta.

### Desenho com geometria (anatomia, instrumentos): `scripts/geometria.py`

Use sempre que um desenho tem **algo dentro de algo** (canal na raiz, polpa no dente, vaso no órgão, núcleo no cabo) ou **uma ferramenta reta entrando numa forma em ângulo** (broca, lima, agulha, sonda, cateter). Em vez de desenhar no olho, derive do contorno e meça:
```bash
python3 scripts/geometria.py listar <deck>/index.html                         # seletores dos <path> (index.html::.dente[3])
python3 scripts/geometria.py eixo    <contorno> --png _qa/eixo.png            # linha central de cada parte (raízes) e o longo eixo
python3 scripts/geometria.py interno <contorno> --fracao 0.3:0.1 --parede 6 --png _qa/canal.png
python3 scripts/geometria.py interno <contorno> --partes 2,3,4 --fracao-parte 2=0.5 --trecho-parte 2=0.45:0.85 --entrar 70 --unir   # câmara + canais
python3 scripts/geometria.py broca   <contorno> --ponta x,y --entrada x,y --angulo eixo --raio 4    # "paralela ao longo eixo" cabe?
python3 scripts/geometria.py checar  <dente> <canal-desenhado-à-mão> --parede 5   # mesmo critério do snapshot: forame/entrada pela ponta ok, parede lateral = perfuração, fora do eixo reprova
```
O contorno é o `d` do caminho, um polígono, `index.html::.classe[n]` ou `geo.json::chave`. A saída é `d` para colar no mesmo `<svg>`, um PNG para **olhar** e, com `--json`, tudo em JSON. Exemplos com saída real: `slidex-design/references/receitas/geometria-anatomica.md`.

**Perguntas de espaço viram pergunta ao autor.** Quando a medida diz "não cabe" — a broca "paralela ao longo eixo" com a ponta na câmara sai pelo terço incisal (o mínimo que cabe é 11–21° do eixo, conforme o ponto de entrada), o canal com a parede mínima termina antes do ápice, a pose de 45° não diz para que lado — não ajuste em silêncio: desenhe a opção que cabe e liste "pedido X · possível Y · desenhei Z". Confira também a proporção contra a foto ou a referência (incisivo ~3,4 : 1, não 5 : 1): nenhum portão mede isso.

**Anatomia em 3D: a malha nasce dos perfis que o `geometria.py` conferiu.** Nenhum portão lê malha (`svg-geometry` e `geometria.py` só veem SVG e polígonos), então o 3D não se desenha à parte. Duas aulas fizeram assim, e foi o que pegou os erros:
1. **Uma fonte só.** Um script em `<deck>/_qa/geo/` gera contornos e internos (com `geometria.py eixo`/`interno` e, para recortes e uniões, shapely) e grava dois arquivos: `geo.json`, que o `checar` lê (`geo.json::inc.canal` é a chave aninhada `{"inc": {"canal": …}}`), e `assets/geo.js` (`window.GEO = {…}`), que o SVG e o mundo leem. Um `_qa/geo/checar.sh` roda todos os `geometria.py checar` e falha se algum falhar; rode-o depois de cada mudança.
2. **Do perfil à malha.** Peça em corte (fatia com espessura): `Shape` com os mesmos polígonos → `ExtrudeGeometry`. Peça de revolução: o script amostra o perfil `r(y)`, grava os pontos no `geo.json` e gera também o polígono da seção (os dois lados, ±r) para o `checar`; o mundo monta o `LatheGeometry` com esses pontos. Canal, núcleo e instrumento seguem o mesmo caminho, com o perfil interno.
3. **Perfil que já nasceu no JS:** replique-o em Python, gere a seção e cheque. Foi a réplica que achou um degrau no canal, com parede de 0,3 px entre o cone e o canal. Depois passe a fonte para o script, para a réplica não ficar desatualizada.
4. **Confira os cortes no 3D.** Capture com `frames` a tomada com a face do corte de frente (fatia ou `clippingPlanes` + tampa) e compare com o PNG do `checar`: o que está dentro fica dentro, no eixo, sem degrau, nas mesmas proporções.
O deck passa a ser fonte → build → HTML: o desenho só muda no script (o SVG entra no HTML por um build com marcadores, ou é lido de `window.GEO`), nunca no HTML gerado.

### Depois do roteiro: a esteira do acervo (pedidos → plano → aprovação → objetos)

Com a solução de cada slide escrita (verbo, meio, primitivas), o que precisa de objeto, dado, simulação ou visual que o deck não faz sozinho passa pela esteira (`skills/slidex-esteira/SKILL.md`). Vale para **qualquer** assunto: a decisão é pela natureza do que é visto, não pelo nicho.
1. **Pedidos:** para cada coisa a ser vista, escreva em `<deck>/_qa/esteira/pedidos.json` o que o público precisa VER, os verbos, a natureza, a fonte de verdade (do original, do autor ou pública — sem fonte, vira pergunta) e a **alternativa 2D** (`slidex-esteira/references/pedido.md`).
2. **Plano:** `node acervo/ferramentas/esteira.mjs plano <deck>/_qa/esteira/pedidos.json --saida <deck>/_qa/esteira/plano.md` (já existe / variação / espécie nova / objeto novo / externo / cenário / 2D / recusar, com tempo, custo e o que falta do autor). Domínio sem dossiê: `esteira.mjs dossie <nicho>` e a pesquisa das fontes **antes** do primeiro objeto.
3. **Aprovação:** o resumo do plano entra nas perguntas ao autor (§8, grupo 3, "Desenho e realismo"). Sem o autor, só `já existe`, `variação` e `2D`; o resto espera.
4. **Construção** pelo caminho de cada pedido (`slidex-acervo` para objetos; primitiva nova genérica em `acervo/geradores/`), com os portões da esteira (`slidex-esteira/references/portoes.md`).
5. **O deck não espera:** cada slide usa a alternativa 2D até o objeto passar nos portões (nível `piloto`) e o autor aprovar a troca. Recusados (pessoa, marca, obra sem licença) ficam na alternativa e na lista de perguntas (§8, grupo 6).

## 5. Construir (do maior risco para o menor)

```bash
node scripts/new-deck.mjs <deck> --theme <o tema decidido na etapa 2> --title "…"
cp templates/world/mundo.js <deck>/assets/         # se houver mundo: troque o verbo de exemplo ("montar") pelo de cada slide (§4)
```
1. O mundo 3D (ou objeto-guia) e as tomadas de capa e fim.
2. As simulações e mecanismos (um `assets/*.js` ou SVG+CSS por receita); a geometria dos desenhos pelo `geometria.py`.
3. Os slides de texto, vitrine, carrossel, passo a passo, vídeo.
Engine e componentes: `slidex-design/references/cinematic.md`. Código de referência: `receitas/`. Um elemento que precisa voltar a aparecer dentro de um slide usa `visibility: inherit`, nunca `visible` (com `visible` ele vaza por cima dos outros slides). Não mude o posicionamento do que o engine cria: uma regra `.sx-slide > :not(.sx-notes) { position: relative }` tirou do lugar a tomada impressa do 3D (`img.sx-world-shot`) em todos os slides do mundo.

**Motor do deck:** o `new-deck` copia o engine para `<deck>/slidex/`, e o bundle embute essa cópia. Se o plugin mudou durante o trabalho, recopie engine e temas (`cp -r <plugin>/engine/. <deck>/slidex/ && cp -r <plugin>/themes/. <deck>/slidex/themes/`) e rode os portões de novo.

## 6. Ver → corrigir (o ciclo que faz a qualidade)

Para cada slide com movimento, capture o **meio** e o **fim** da ação e olhe de verdade:
```bash
node scripts/frames.mjs <deck> 5:0:900 5:0:2400 5:0:fim --grid pinca.png        # chega pelo teclado, como o apresentador
node scripts/frames.mjs <deck> 5:0:fim 8:2:fim --reduced --grid reduzido.png     # o mesmo em movimento reduzido
node scripts/frames.mjs <deck> 21:0:900 --from 18                                # caminho longo: slides opacos antes do mundo
```
`fim` espera a duração que o 3D/simulação declarou (`api.busy` / `Slidex.busy`). O quadro aos ~900 ms da entrada mostra se a coreografia "já aconteceu" (rodou escondida atrás do slide opaco anterior). O rótulo de cada quadro diz quando a captura começou de fato. Teste também o apresentador apressado (`--gap 300`: clique no meio da coreografia; nada pode sumir nem congelar pela metade). Capture primeiro os slides com duração declarada — são os que o resto do QA não vê. Rodadas longas (`frames` com muitos alvos, `snapshot` de deck com 3D e cópias por passo, que passa de 2–3 min) rodam em segundo plano pela ferramenta do ambiente; um `&` no shell morre quando o comando termina.

Procure, nesta ordem: anatomia e geometria (o que está dentro fica dentro e no eixo; trajeto pelo caminho certo; lesão no lugar certo) · desenhos de passos diferentes que viram um objeto só · objeto cortado ou perto demais · texto sobre objeto · fonte < 20 px · peça translúcida cortando a cena · animação que já aconteceu (relógio) · cor do que muda igual ao fundo · deformação/diferença que não se vê · objeto que não parece o real (compare com a foto do usuário). Corrija e capture de novo; 2–4 rodadas por slide "uau" é o normal.

**Furos que só o olho pegou (com todos os portões verdes) nas calibrações.** Confira cada um de propósito:
- **Vazamento entre slides ao vivo:** imagem de um slide aparecendo por cima de todos os outros (filho com `visibility: visible`). O snapshot e o clickthrough não veem; só os quadros do `frames.mjs` passando por vários slides.
- **3D em todos os passos e ao vivo:** raízes cortadas pela borda nos passos intermediários (a checagem de borda vê só a tomada do último passo); a órbita ociosa e o ponteiro levando o objeto para cima do título ou do logo. Capture cada passo de slide `data-world` e um quadro ao vivo com o mouse parado num canto.
- **Ângulo impossível e instrumento atravessando:** broca paralela ao eixo cortando a borda incisal; broca de `<use>` com a haste atravessando a furca (o `svg-geometry` não lê `<use>`); canal perfurando a parede perto do ápice; lima descendo através do esmalte. Rode `geometria.py broca`/`checar` e olhe o PNG.
- **Texto cortado e coberto:** `<text>` de SVG saindo do `viewBox`; título que quebrou em 2 linhas com a 2ª sob os cartões.
- **Simulação com resultado absurdo:** caminho saindo do objeto pelo osso, alvo inalcançável que "inunda" a imagem toda. Confira o sentido de cada passo contra o original.
- **Clique apressado em canvas e no 3D:** o passo anterior congelado pela metade, ou um tween com atraso descartado quando o passo seguinte zera a lista (uma linha ficou apagada no passo 6). O alvo de cada passo é o estado **completo** do passo: toda propriedade que o passo novo não agenda vai direto ao valor dele. Teste com `--gap 300`.
- **Texto e desenho que só somem no PDF por passo** (`data-print="passos"`): as cópias do slide não têm `id`, então um script que acha o SVG por `#id` deixa a cópia vazia (a régua em mm sumiu em 6 de 7 páginas); um rótulo do 3D cuja visibilidade vem do estado do mundo (global) some em todas as páginas. Use classes e `querySelectorAll`, e ligue o rótulo ao passo do slide por CSS (`[data-step]`). Passos numerados misturados com passos sem número viram passos a mais (4 viraram 7): numere todos.
- **Objeto fino e fundo escuro sob o título:** a lima ou a seringa cruzando uma palavra, e o título escuro sobre um filme escuro que o 3D marca como fundo, passaram com 0 avisos. Olhe o título em cada quadro do mundo.
- **Antes/depois e ordem:** compare com a página original, não com o nome do arquivo.
- **Imagem ampliada além do original:** borrada no projetor e no PDF.

## 7. Portões de qualidade (todos verdes antes de entregar)

```bash
node scripts/snapshot.mjs <deck>          # 0 erros, 0 avisos: layout, fonte, contraste, chapter-collision e o que é DESENHADO:
                                          #   texto sobre o objeto 3D (world-occlusion), objeto cortado na borda (world-edge),
                                          #   texto pequeno no canvas (canvas-tiny-text), densidade de efeitos (cinematic-density)
node scripts/clickthrough.mjs <deck>      # normal e movimento reduzido, SEM rede (nem fontes): todos os passos, 3D, vídeos, fontes
node scripts/motion-frames.mjs <deck> <n> <passo>   # orçamentos com o tempo declarado do 3D/canvas; simulações até ~2,3 s, justifique nas notas
node scripts/export-pdf.mjs <deck> --out <nome>.pdf          # --notes: apostila com as notas depois de cada slide
node scripts/bundle.mjs <deck> --out <nome>.html && node scripts/clickthrough.mjs <nome>.html   # o arquivo único também offline
```
O `frames.mjs` usa **relógio virtual**: o quadro `5:0:900` é o deck exatamente 900 ms após o clique, com o 3D em velocidade real (`--real` volta ao modo antigo). O PDF por passo avisa (no `export-pdf`) desenho ou canvas de script que sai vazio numa página, CSS com `#id` e passos numerados misturados: desenhe por classe + `querySelectorAll` ou use `Slidex.onPrintCopy`. Tabela de números do autor: `table.sx-table` (`components.md`). Se o QA avisar "motor do deck mais ANTIGO", rode `cp -r <plugin>/engine/. <deck>/slidex/`.

Portões novos: `svg-text-clipped` (erro: texto cortado pelo `viewBox`), `image-upscale` (peça o original quando a imagem passa de 1,5× o tamanho natural), `print-only-cut` (o PDF é diagramado com `@media print`; o `export-pdf` também avisa), `print-step-hides-text` (o passo impresso esconde texto do autor) e vazamento entre slides no `clickthrough`. O 3D é medido em **todos os passos** e nos extremos do giro da câmera. Na geometria, uma abertura de propósito leva `data-geo="abertura"`; isente com `data-lint-ignore="svg-geometry"` só um desenho que mostra o erro de propósito (a perfuração que o slide ensina).
Para cada mecanismo por passo, decida o que o PDF mostra (`data-print-step` ou `data-print="passos"`): o último passo de um processo costuma ter perdido a causa — e um `data-print-step` cedo demais pode esconder texto do autor dos passos seguintes. O mesmo vale para um slide que troca valores no mesmo lugar (um visor que mostra os números do caso A e depois os do caso B): impresso, só o último caso aparece e a comparação some. Use `data-print="passos"`. O HTML único embute Three.js, vídeo e as fontes (rode o bundle com internet; um vídeo de 3 min em 720p ≈ 30 MB → HTML ≈ 40 MB). A pasta do deck depende de internet para as fontes; o HTML único, não.

**Abra o PDF e olhe cada página.** O layout de tela encolhe as imagens com flex; o PDF não — uma foto saiu cortada só no PDF. Confira também: vitrine/destaque que ficou apagado no PDF, texto esmaecido (opacidade) ilegível, slide 3D com passos que perdeu a etapa do meio. Os portões são o piso, não o teto: o 3D e o canvas só se aprovam olhando os quadros da etapa 6.

## 8. Validar com o autor (perguntas que sempre aparecem)

Pergunte **só o que muda o resultado**, juntas, no fim de cada entrega, sempre no mesmo formato: numeradas em sequência, **agrupadas por tipo nesta ordem** (pule o grupo vazio), cada uma com a página do original e o que você fez enquanto isso ("pedido X · desenhei Y").
1. **Contagem e estrutura:** "N páginas → M slides" com o mapa (§9); slides novos (síntese, decisão); junções, divisões, páginas retiradas; ordem alterada.
2. **Leitura do conteúdo:** notações (o que "+" e "–" significam), ordem das etapas, correspondência entre listas (as técnicas do slide são as do vídeo? qual é qual?), alternativas sem critério e hierarquias implícitas (§4, "Decidir entre alternativas"), termos sem explicação, cada tabela transcrita ("confere?") e a fonte dela.
3. **Desenho e realismo:** o objeto 3D parece o que vocês usam? (peça foto de referência se não houver); as poses que não cabem no desenho (`geometria.py`: pedido × possível × desenhado); proporções.
4. **Texto:** correções feitas ("antes → depois"), títulos novos, rótulos que nomeiam diferenças, grafia de nomes vindos de vídeo ou legenda.
5. **Imagens substituídas:** marca d'água, banco, anúncio, recortes, imagens retiradas e o que entrou no lugar.
6. **Pessoas e direitos:** quem é cada pessoa nas fotos (é o autor?), o que foi desfocado, créditos de terceiros (há permissão?), logotipo de fabricante (é patrocínio?), pessoa pública.
7. **Originais:** imagens em alta resolução (as que passaram de ~1,5×), capturas de tela do produto, o vídeo que no PDF virou um quadro.
8. **Palco:** se o tema não seguiu o original, por quê (pergunta, não fato consumado).

**Mais de um autor:** a assinatura fica exatamente como no original (todos os nomes, na mesma ordem) e as perguntas vão a todos ("aos professores").

Sem o autor disponível (execução agendada): **fiel no conteúdo, ambicioso na encenação**. Nada de fato novo, rótulo técnico novo ou mecanismo que o original não descreve — isso vira pergunta. Mas a encenação vai até onde o assunto pede: não reduza a ambição visual por falta de aprovação. Registre cada decisão em `DIRECAO.md` e liste as validações pendentes na entrega.

## 9. Entregar

Entregue os arquivos com a ferramenta de envio de arquivos do ambiente (ou diga os caminhos): HTML único (abre offline, `F` tela cheia, setas), PDF (com as tomadas do 3D), visão geral (contact sheet). Commit só do plugin; o deck do usuário fica fora do repositório.

**Formato da entrega (o mesmo em toda aula).** `DIRECAO.md` termina com estas duas seções, e o resumo ao usuário as repete:
- **Mapa página → slide**, com todas as páginas do original e todos os slides do deck, numa linha:
  `1→1 · 2→2 · 4+5→4 · 7→6,7 (dividida) · (novo)→20 · 12→— (retirada: banco com marca d'água) · …`
  e a contagem em destaque: **"N páginas → M slides"**. O PDF tem mais páginas que slides quando há `data-print="passos"`: diga isso à parte ("PDF de K páginas: os slides 9 e 11 saem uma página por passo"), sem misturar com a contagem.
- **Perguntas ao autor**, agrupadas como na §8.

O resumo, nesta ordem: arquivos; contagem e mapa; o que impressiona, slide a slide; o que mudou do original e o que ficou dele; as perguntas agrupadas.

## Custo (referência)

Medido em agente com contexto limpo, uma aula por agente e quatro em paralelo: na calibração 3, quatro aulas custaram US$ 43,50; na calibração 4, quatro aulas (13 a 49 páginas) custaram US$ 48,60. Isso dá cerca de **US$ 10–13 por aula** e **40–55 min** cada, com 5 a 9 rodadas ver → corrigir. Cada rodada de ajuste com o autor soma US$ 1–3; uma aula com 3–5 rodadas fica em US$ 20–30. O custo cresce com o tamanho da conversa, não da aula: rode o overdrive numa sessão nova ou num agente, não no fim de uma conversa longa. Se o ambiente mostrar o uso da sessão, registre no fim em `<deck>/_qa/custo.md` (tokens de entrada, saída e cache, custo, rodadas).
