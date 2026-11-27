# Pensamento cinematográfico — como inventar o movimento certo para cada assunto

Este é o documento mais importante do modo overdrive. Ele não traz efeitos prontos: traz o jeito de chegar neles. Cada assunto pede uma solução própria; a lente de borracha que estica sobre o dente só fazia sentido porque a aula era sobre isolamento. Em finanças, histologia ou direito, a resposta será outra — e tem de nascer do assunto, não de uma receita.

`receitas.md` mostra soluções que já existem. Use-as para aprender a **técnica de execução**, nunca como cardápio de efeitos.

---

## 1. O efeito é uma explicação, não um enfeite

Antes de pensar em 3D ou animação, responda por escrito, para cada slide importante:

1. **O que o público precisa entender aqui?** (uma frase, tirada do original)
2. **O que é difícil de entender só lendo?** (o invisível, o espacial, o temporal, o contraintuitivo, a diferença sutil)
3. **O que, se ele visse acontecer, tornaria isso óbvio?**

A resposta da pergunta 3 é o efeito. Se não houver resposta boa, o slide fica simples — e isso é uma decisão, não uma falha. Se o original já tem um bom diagrama para isso, a resposta costuma ser o próprio diagrama do autor, redesenhado fiel e encenado (um passo por clique), não um efeito novo.

| O original diz | O difícil de entender | O que tornaria óbvio |
|---|---|---|
| "A vacina treina o sistema imune" | Por que algo inofensivo protege depois? | Ver o mesmo invasor chegar duas vezes: na primeira o exército demora; na segunda ele já está lá |
| "Juros compostos" | A curva parece reta no começo | Ver a pilha dos juros sobre juros, de outra cor, ultrapassar a do capital |
| "Ordem de montagem A–B–C × B–A–C" | O que a notação quer dizer na mão de quem monta | Ver as mesmas peças se montarem em ordens diferentes, uma ordem por clique |
| "Não ultrapasse o limite X" | O que acontece se ultrapassar | Ver o sistema funcionar dentro do limite… e, no clique, passar dele e falhar |

**Mostre só o que o original afirma.** A coluna da direita encena a frase da esquerda; ela não acrescenta mecanismo. Se a diferença que você quer mostrar (uma deformação, uma cor, uma velocidade) não está no material, ela vira **pergunta ao autor**, não animação. Um rótulo como "deforma antes de quebrar" é um fato técnico: só entra com o original ou o autor dizendo isso.

**Quando o material é o de um exemplo.** As receitas (`receitas.md`) nasceram de duas aulas reais. Se o material que você recebeu for uma delas, não abra a receita antes de ter escrito suas três alternativas por slide; compare depois e fique com a melhor — inclusive a sua. Para calibrar o plugin, use materiais que não estão nas receitas.

## 2. Ache o verbo do slide

Todo conteúdo tem um verbo escondido. O verbo decide o movimento.

- **proteger, barrar, separar** → algo tenta passar e não passa (colisão, rebote)
- **montar, encaixar, compor** → peças que se aproximam numa ordem (vista explodida → montada)
- **quebrar, falhar, romper** → tensão que cresce, deformação, ruptura, fragmento
- **fluir, escoar, espalhar, difundir** → partículas, fluxo, mancha que cresce
- **transformar, converter** → um estado que vira outro (morph, cor, forma)
- **comparar** → dois lados simultâneos, a diferença destacada
- **escolher, decidir, indicar** → a parte do objeto que o critério olha acende e a alternativa chega; ou uma árvore que cresce um ramo por clique; ou um portão por critério (a peça passa ou é barrada). Só com os critérios que o original dá (veja abaixo)
- **girar, mostrar a forma** → a peça gira no próprio eixo e a forma que só aparece em movimento (hélice, conicidade, assimetria) se revela
- **acumular, crescer, compor juros** → algo que empilha e acelera
- **ordenar, seguir etapas** → avanço com memória do que veio antes (rolo, trilho)
- **alertar, proibir** → interrupção do ritmo da aula (cor, som visual, carimbo)
- **revelar, achar, diagnosticar** → câmera que se aproxima do detalhe que estava ali; num objeto, a parte de que cada item fala acende enquanto o resto esmaece

Se o verbo é "listar", procure o verbo de cada item: "três razões" quase sempre são três eventos diferentes.

**O verbo vem do slide, não do template nem da receita.** O mundo 3D do template traz "montar" (peças separadas → montadas) só como exemplo, e o topo dele tem esqueletos de outros verbos. Nas calibrações, "montar" puxou slides cujo verbo era *revelar* (cada indicação acendendo a parte do dente a que se refere) e *girar* (a lima mostrando a hélice). Escreva o verbo antes de abrir o template; num mesmo mundo, cada slide tem o seu.

**Escolher entre alternativas sem inventar o critério.** Quando o original apresenta opções (técnicas, tratamentos, planos), a regra que manda escolher uma delas é conteúdo técnico, não encenação. Monte primeiro a tabela "alternativa · critério literal do original · página" (`fluxo-overdrive.md` §4). Encene só as alternativas que têm critério, com as palavras do autor. A que não tem critério fica à vista, fora da decisão ("o original não diz quando indicar"), e vira pergunta. Uma hierarquia que você deduziu (itens do mesmo nível pendurados num ramo) também é pergunta. O critério se mostra **no objeto**: a parte que ele olha acende e só então a alternativa chega. Um quadro de prós e contras é o último recurso.

**Números que o público vai usar** (dose, limite, tempo, valor de referência) não viram efeito no lugar do número. A tabela literal, transcrita célula a célula e conferida, fica legível no slide e no PDF; a encenação dos números (barras, contagem desenhada em unidades do assunto) vai ao lado e usa só os valores transcritos.

## 3. Escolha o meio pelo que precisa ser visto

| O que precisa ser visto | Meio | Por quê |
|---|---|---|
| Forma no espaço, encaixe, ordem de montagem, um objeto que acompanha a aula | **3D** (Three.js) | Profundidade e rotação mostram o que o desenho esconde |
| Forças, comportamento, causa e efeito contínuos | **Simulação** (canvas 2D, física simples) | O público vê a regra agindo, não o resultado desenhado |
| Mecanismo com partes e estados claros, certo × errado | **SVG por estado** | Nitidez de diagrama, controle exato de cada clique |
| A mão real, a textura real, a técnica executada | **Vídeo** (por capítulos) | Nada substitui a demonstração real |
| Um achado numa imagem real | **Câmera** (`data-camera`) | Leva o olho para onde o professor apontaria |
| Uma ideia, um número, uma frase-chave | **Tipografia e ritmo** | Às vezes o "uau" é o silêncio de um slide limpo |

**Escada de fidelidade:** esquema → esquemático com profundidade → simulado → realista. Suba só o que a afirmação exige. Um órgão pode ser estilizado quando o que importa é o que está dentro; um instrumento do dia a dia (a pinça da aula de isolamento) precisou ser realista porque o público a usa todo dia e reconhece o erro na hora.

**O material também vem do assunto.** Como o objeto parece (vidro, fosco, metal, papel, pontos, escala de cinza) é uma escolha tão importante quanto o movimento, e se contamina fácil: depois de ver um exemplo com "objeto de vidro e miolo vermelho", toda aula vira vidro. Pergunte o que o público precisa ver: o que está dentro (corte, recorte, transparência só na parte que esconde), a superfície (fosco com luz rasante), o material real (o metal da lima, o osso poroso), o dado (voxels, pontos de cinza, como a máquina vê). Escolha um e diga por quê em `DIRECAO.md`.

## 4. Procure o fio condutor

Pergunte: existe **um objeto ou sistema** que atravessa a aula inteira? Se sim, ele merece continuidade: o mesmo mundo, a mesma câmera, slide após slide. O público passa a "morar" nele e reconhece cada peça quando ela volta. Exemplos de fios possíveis:

- Odontologia: o dente; o kit; a arcada.
- Biologia: a célula que muda de fase; o órgão em camadas.
- Engenharia: a estrutura que recebe carga; a máquina que se desmonta.
- Finanças: o balanço que se reorganiza; o fluxo de caixa como um rio.
- Produto: o próprio produto, explodido nas partes que cada slide explica.
- Direito/processo: o documento que percorre as etapas e ganha carimbos.

**Sem objeto físico, procure um caso.** Em material de método, pesquisa ou processo (comparar abordagens, um protocolo, um estudo), o fio pode ser **um exemplo concreto seguido do começo ao fim**: um exame, um paciente, um processo, um pedido. Ex.: "o 36" que entra na tomografia, é recortado, passa pelas regras, pelo modelo e pelo híbrido, e no fim se pergunta "quem acertou o 36?". Cada abordagem vira um **caminho do mesmo caso**, e a diferença aparece lado a lado. Marque o caso como ilustrativo e não invente resultados dele: só as etapas e critérios do original.

**Uma cor por alternativa comparada.** Quando a aula compara opções (regras × modelo × híbrido; técnica A × B), dê a cada uma uma cor fixa, apresentada cedo (legenda na capa ou no primeiro slide em que aparecem) e mantida em todos os slides, tabelas e gráficos. O híbrido usa as duas. O público reconhece a opção pela cor antes de ler.

Sem fio nenhum (nem objeto, nem caso), não force um: use soluções locais por seção.

## 5. Gere alternativas antes de construir

Para cada momento importante, escreva **três ideias diferentes** (meios diferentes, ambições diferentes) e avalie:

- **Explica?** O efeito responde à pergunta 2 da seção 1?
- **É fiel?** Mostra só o que o original afirma? (nada de mecanismo inventado)
- **É reconhecível?** Quem trabalha com aquilo vai achar "certo"? (instrumentos, anatomia, gráficos de verdade)
- **Cabe no ritmo?** Um "uau" por seção; o resto respira.
- **Sobrevive?** Funciona offline, no PDF, com movimento reduzido, no notebook do apresentador?

Escolha a que ganha em "explica" e "reconhecível"; espetáculo é critério de desempate.

## 6. Componha com primitivas, não com efeitos prontos

O que se reutiliza são os **tijolos**, não as soluções. Combine-os para o assunto:

**Forma (3D):** perfil girado (`LatheGeometry`: dente, frasco, coluna), tubo por uma curva (`TubeGeometry`: fio, haste, vaso, lima), chapa recortada (`ExtrudeGeometry`: peça plana, engrenagem), superfície deformada na CPU (tecido, membrana, terreno, líquido), instâncias (`InstancedMesh`: células, grãos, multidão, voxels), recorte no shader (`discard` dentro de um contorno: abrir uma cavidade, cortar um plano). Material escolhido pelo assunto: sólido fosco, metal com reflexo, escala de cinza, pontos; vidro com borda brilhante (fresnel) só quando ver dentro é o ponto e nada mais resolve.

**Movimento:** interpolação com curva (tween), aproximação amortecida (`damp`: câmera, foco), mola (overshoot de encaixe), equação da onda (corda, membrana, ondulação), partículas com gravidade e colisão, corpo rígido simples (cai, quica, assenta), máquina de estados por passo (`onSlide`/`data-state`), sequências com atraso (etapas).

**Encenação:** tomada (posição, alvo), deslocamento de lente (objeto de um lado, texto do outro), foco (o que não importa some), vista explodida ↔ montada, revelação por máscara (`clip-path`), câmera que entra na imagem, transição que continua o movimento (portal, voo), "estado assentado" para PDF.

**2D:** `transform-box: view-box` para girar peças de SVG, `clip-path` para líquido que sobe ou parede que é escavada, `stroke-dashoffset` para rotação e fluxo, nomes de `@keyframes` diferentes por passo para reanimar, canvas com física para muitos elementos.

**Ritmo:** entrada curta; o clique responde em menos de 150 ms; a ação mostra causa → efeito com uma pausa entre eles (o grampo desce… e **fecha**); o fim assenta e fica legível.

## Transições entre slides: a passagem também explica

A troca de slide é um movimento como qualquer outro e passa pela mesma pergunta: **o que acontece com a ideia entre um slide e o outro?** Na maioria das vezes, nada de especial: ela continua — e a resposta certa é `fade` (ou nenhuma transição). Só quando a passagem **é** o conteúdo uma transição forte entra:

- a hipótese do slide 7 é derrubada pelo dado do slide 8 → `estilhacar`, com o impacto (`data-portal`) no ponto exato da hipótese;
- o fármaco aplicado num ponto se distribui pelo tecido → `liquido`, com a gota no ponto de aplicação;
- a lagarta vira borboleta, o reagente vira produto → `metamorfose`;
- o paciente "esquece" a orientação → `particulas` sobre a orientação;
- do órgão para a célula → `tunel` no detalhe (ou `portal`, ou a câmera do mundo 3D).

Teste: complete "o slide anterior ___ e vira o próximo". Se o verbo não está no original, a transição é enfeite — tire. Uma transição de shader por seção, no máximo; duas seguidas apagam o sentido das duas. E o WOW nunca substitui o efeito dentro do slide: ele só **liga** dois slides que já se explicam sozinhos.

### A ponte: o mesmo objeto, em outro papel

Às vezes a passagem é um **objeto**: algo do slide anterior viaja e vira parte do próximo, e a transição é o próprio objeto. Isso explica uma coisa só: **é o mesmo**. O dente que era um item da lista vira o assunto do slide seguinte; o número que o autor deu cresce e vira a barra do gráfico; a etapa (um círculo numerado) abre e vira o card com o texto dela; a lima que estava no canto vai para o centro, girando, porque agora ela é o assunto. A plateia não precisa reler para saber de onde aquilo veio.

**Quando usar:** o original trata os dois como a mesma coisa (o item da agenda e a seção que ele anuncia, o valor e o gráfico que o mostra, o objeto da capa e o mesmo objeto no fim). Complete: "o ___ do slide anterior é o ___ deste". Se a frase sai natural e é do original, a ponte explica.

**Quando NÃO usar:** dois elementos só parecidos (um ícone de dente e outro dente diferente), sem relação (o logo voando para virar um título), ou "para dar movimento" a uma troca de slide qualquer. Ponte em todo slide vira ruído e tira o peso das que contam. Uma ou duas por seção, como qualquer efeito de passagem. E o número só vira barra se a barra mostrar **aquele** número.

Há duas pontes no Slidex:

**Elemento-ponte (HTML, `data-morph`).** O mesmo `data-morph="id"` nos dois slides. O motor voa uma cópia viva das duas aparências da caixa A para a B, misturando uma na outra, sem esticar o texto (escala uniforme; texto segue a razão do tamanho da fonte) e interpolando a forma: raio, cor de fundo, borda, sombra, cor do texto (o círculo vira card, o número vira barra). Animações que estavam rodando nele (CSS, SVG, canvas, cena 3D) continuam no voo e pousam no mesmo ponto do giro. O resto do slide antigo sai logo, curto; o resto do novo entra escalonado quando ele pousa. ← refaz o caminho. Opções no elemento do slide **seguinte**:

| Atributo | O que faz |
|---|---|
| `data-morph-curve="arco"` (`arco-baixo`, `reto`; `"arco 0.4"` curva mais) | Trajetória em arco: objeto que "pula" para outro lugar; reto (padrão) para deslocamentos curtos |
| `data-morph-duration="1200"`, `data-morph-delay="100"` | Tempo de cada par (padrão: `data-transition-duration` do slide, 1000 ms) |
| `data-morph-gap="90"` (no slide ou no deck) | Escalonamento entre vários pares do mesmo slide (padrão 70 ms) |
| `data-morph-from="id"` | Ponte **não consecutiva**: o elemento volta de onde o `[data-morph="id"]` estava no último slide em que apareceu (o objeto da capa no encerramento). Voltando (←), ele refaz o caminho e some |

Cuidados: ponha `data-morph` no elemento do tamanho do que se vê (um `<h2>` de largura cheia mede a coluna inteira; use `display: inline-block`), e texto solto ao lado dele no mesmo pai vai num `<span>` (só elementos entram escalonados). Um par dentro de um passo ainda não revelado não voa. O lint acusa `data-morph` sem par (`morph-sem-par`).

**Objeto-ponte (3D, mundo persistente).** Um objeto 3D atravessa vários slides do mundo (`data-world`) e muda de lugar **na composição de cada slide**: no centro da capa, ao lado do texto, aberto em camadas, pousado num card. A câmera fica parada; o objeto voa, sempre vivo (girando no próprio eixo). Cada slide diz onde ele fica com uma caixa vazia `<div data-world-ancora style="left; top; width; height">`, e a cena usa `api.anchor(slide)` + `api.fit(caixa, raio)` (veja `templates/world/mundo.js`, "OBJETO-PONTE"). O que dá para fazer com ele:

- **Mudar de lugar e de papel:** centro → ao lado do texto → num card; giro e inclinação por slide.
- **Abrir:** a vista explodida ou o corte do próprio objeto (acervo: `dente.pose('explodido' | 'corte-longitudinal')`), com rótulos presos às partes (`api.label`).
- **Entrar nele:** um `<i data-portal>` preso a uma parte (a câmara pulpar) e `data-transition="portal"` no slide seguinte: a câmera mergulha pela parte enquanto o novo slide abre a partir dela. A parte vira a porta.
- **Pousar:** o voo do último slide começa acima da âncora e assenta num elemento desenhado do layout (um alvo, um card).
- **Fundo contínuo:** `data-world-fundo="#hex"` em cada slide do mundo; a cor passa de um slide ao outro junto com o objeto (laranja → claro → escuro), sem corte.

Exemplo calibrado: o 36 do acervo em capa (centro) → ao lado do texto → camadas → corte com a porta na câmara pulpar → slide "dentro" aberto pelo portal → pouso no alvo de um card. Os rótulos são os nomes das partes do modelo; o texto dos slides fala da encenação, não de fatos clínicos. Num deck de verdade, cada slide da ponte carrega o conteúdo do original, e a ponte só mostra que é o mesmo dente.

### Equilíbrio: tela e ponte se alternam

Cada troca de slide é de um de dois tipos. **Ponte**: algo continua (um elemento voa, `data-morph`/`data-morph-from`, ou o mundo 3D segue atrás dos dois slides). **Tela**: a tela inteira troca (`data-transition`). As duas explicam coisas diferentes, e a aula precisa das duas:

- **Ponte onde a ideia continua**: o mesmo objeto em outro papel, o detalhe que vira o todo, o passo seguinte do mesmo procedimento.
- **Tela onde a ideia muda**: abertura de capítulo (`data-chapter`), contraste ("antes × depois", a hipótese derrubada), respiro depois de um trecho denso, mudança de assunto.

Regras de equilíbrio:

1. **Nem tudo ponte, nem tudo tela.** Ponte em quase toda troca vira um plano-sequência sem capítulos: o efeito perde força e a plateia não sente onde um assunto acaba. Tela em tudo desperdiça a continuidade que explica. Faixa saudável: de cerca de 1/4 a 2/3 das trocas como ponte, conforme o material.
2. **Alterne com intenção.** Um trecho de pontes dentro de um capítulo (o objeto acompanha o procedimento) e uma tela para abrir o próximo. Seis trocas seguidas do mesmo tipo pedem revisão.
3. **Espalhe a continuidade.** Pontes concentradas num só trecho deixam o resto da aula "de outro deck"; o objeto que aparece na capa pode voltar no encerramento (`data-morph-from`) e amarrar a aula inteira.
4. **A troca de capítulo é tela por padrão.** Ponte atravessando capítulo só quando é o ponto (o 36 da capa que volta no encerramento).

Antes de construir, escreva a sequência de trocas do deck numa linha (ex.: `T P P T P P P T P T`) e confira com o roteiro: cada P responde "o que continua?", cada T responde "o que muda?". O lint mede isso (`equilibrio-transicoes`): avisa quando menos de 15 % ou mais de 75 % das trocas são ponte, e informa sequências longas de um tipo e pontes concentradas num trecho.

## 7. Realismo vem da referência, não da memória

Quando o objeto existe no mundo do público (instrumento, aparelho, peça, tecido), **peça ou procure a foto de referência** e liste as partes visíveis antes de modelar. O primeiro modelo "genérico" da pinça (um X de tesoura) foi recusado por quem a usa; o segundo só funcionou depois de listar: bicos longos com pontas dobradas e estriadas, articulação com parafuso, mola, trava, cabo em anel. E mostre o **uso real** (a pinça segura pelos furos, aperta, abre o grampo, leva, solta), não só o objeto parado.

## 8. Veja, não imagine

Nenhuma ideia está pronta antes de ser vista no meio e no fim do movimento (`scripts/frames.mjs`). Os problemas reais aparecem só assim: câmera perto demais, peça cortada, texto sobre o objeto, diferença que não se vê, animação que "já aconteceu", cor que some no fundo. Planeje 2–4 rodadas por momento "uau".

## 9. Erros de raciocínio que derrubam o resultado

- **Efeito sem verbo**: partículas "porque fica bonito". Corte.
- **Receita transplantada**: usar a membrana elástica numa aula de contabilidade porque deu certo na de odontologia. Volte à seção 1.
- **Mecanismo inventado**: animar um processo que o original não descreve (ou descreve diferente). Pergunte ao autor.
- **Critério inventado**: uma árvore de decisão ou um "quando usar" que o autor não escreveu, para fechar uma comparação que ele deixou aberta. Alternativa sem critério vira pergunta.
- **Fato da receita**: a técnica de uma receita veio junto com um fato da aula de origem (um modo de falha, uma medida, uma causa) que o seu material não diz. Toda frase, rótulo, número e causa do slide sai do **seu** original; o que a receita mostra é só a técnica.
- **Verbo do template**: "montar" em todo slide do mundo porque é o exemplo do template.
- **Realismo desigual**: um objeto realista ao lado de um esquemático mal resolvido chama atenção para o erro.
- **Tudo é "uau"**: sem slides calmos, nada impressiona.
- **Esquecer o pior caso**: sem internet, no PDF, com movimento reduzido, num projetor fraco (fontes ≥ 20 px, contraste).
- **Linguagem visual herdada**: a mesma estética do exemplo (dente de vidro, polpa vermelha, palco escuro) em toda aula. O material e o palco também nascem do assunto e do original.
- **Refazer o que já estava bom**: o original tinha paleta com função e diagramas corretos, e a aula saiu com outra cara. Preserve o que funciona e encene só onde o movimento explica.
- **Responder a pergunta do autor**: a pergunta retórica vira afirmação ("Sim: …") que ele não escreveu.

---

## Exercícios de raciocínio (assuntos diferentes, soluções diferentes)

**Finanças — "juros compostos".** Verbo: acumular e acelerar. O difícil: a curva parece reta no começo. Ideia: moedas (instâncias 3D) empilhando por ano, a pilha dos juros sobre juros em outra cor, câmera que recua conforme cresce; o clique adianta 10 anos. Alternativa 2D: gráfico que se desenha com o eixo reescalando. Escolha pelo público.

**Biologia — "mitose".** Fio condutor: a mesma célula. Verbo: transformar e separar. Ideia: a célula cortada ao meio (recorte, como numa lâmina de microscópio corada) com cromossomos (tubos), cada clique uma fase; fusos como linhas que puxam; a membrana estrangula na citocinese (superfície deformada).

**Engenharia — "flambagem de pilar".** Verbo: falhar. O difícil: a falha é súbita. Ideia: pilar 3D com carga que cresce (seta e número), deformação lateral pequena que dispara de repente; comparar pilar curto × longo lado a lado.

**Direito — "fases do processo".** Sem objeto físico: o fio é o documento. Ideia: o processo como uma folha que percorre um trilho (sx-reel adaptado), ganhando carimbos e prazos; o recurso volta uma etapa com movimento de retorno.

**Pitch — "tração" (com os números no material).** Verbo: crescer e provar. Ideia: o número do autor que gira até o valor (odômetro), o gráfico que se transforma no próximo (morph), clientes como pontos que acendem num mapa. Aqui o 3D quase nunca é a resposta.

**Abertura de curso — "por que fazer este curso?" (sem números).** Verbo: convidar. O material é feito de perguntas retóricas, listas curtas e fotos. As perguntas ficam perguntas (grandes, sozinhas, sem resposta inventada); o "uau" vem do objeto do autor (o instrumento que está na capa e no logo vira o fio da aula, um módulo por peça), não de dados que não existem. Lista sem mecanismo fica tipográfica, um item por clique.

**Engenharia civil — "qual fundação usar".** Verbo: decidir. O original lista quatro tipos e dá critério para três ("solo firme raso" → sapata; "camada resistente profunda" → estaca; "carga alta e solo fraco" → radier); o quarto vem só com vantagens. Ideia: o mesmo corte do terreno; cada critério acende a camada de solo que ele olha e a fundação correspondente desce até ela. O quarto tipo fica ao lado, sem ramo, com "o material não diz quando indicar", e vai para as perguntas. Não se escreve "use o quarto quando…".

**Química — "solubilidade".** Verbo: difundir. Ideia: simulação 2D de partículas que se espalham num copo; temperatura no clique muda a velocidade e a quantidade dissolvida.

Repare: nenhuma dessas usa o lençol, a pinça ou o dente. O que se repete é o raciocínio: pergunta → verbo → meio → fio → alternativas → primitivas → referência → ver.
