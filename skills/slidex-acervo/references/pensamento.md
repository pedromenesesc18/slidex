# A linha de pensamento de um objeto do acervo

Um objeto 3D do acervo é desenhado de trás para frente: da cena da aula até a malha. Quem começa pela malha acaba com uma escultura bonita que não sabe fazer nada.

## 1. A pergunta da aula

Que ideia o objeto ajuda a **ver** que uma foto não mostra? Exemplos reais do acervo:

| Objeto | A ideia | O que isso exige do objeto |
|---|---|---|
| dente-36 | onde ficam a câmara e os canais dentro do dente | camadas reais (esmalte, dentina, polpa), cortes em qualquer plano, raio-x |
| dente-36 `acesso` | o acesso abre a câmara e expõe as entradas | cavidade derivada da anatomia do próprio modelo, `abrir(t)` progressivo |
| lima-niti | rotação × reciprocação; a lima trabalha dentro do canal | sentido de corte certo, motor, `seguir(canal)` sem sair do canal |
| lençol | o lençol estica entre o grampo e o arco | membrana com forma física (FEM), catenária entre os pinos |
| tomografia | o que o corte da CBCT mostra do 36 no osso | voxels e cortes axial, coronal e sagital a partir dos campos |

Se a resposta for "decorar o slide", o objeto é de **cenário** (ver `criterios.md`, níveis e licenças) — não gaste nele a máquina de anatomia.

## 2. O verbo

Liste os verbos que a aula vai pedir: **girar, cortar, abrir, explodir em partes, seguir uma curva, encaixar, deformar, preencher, aparecer por camadas, apontar (rótulo)**. Cada verbo vira um requisito de construção:

- **cortar** → o objeto precisa de um campo (ou de camadas fechadas) para a tampa do corte;
- **explodir** → partes separadas, nomeadas, com pivô próprio;
- **seguir** → peça modelada reta no eixo +y, ponta em y = 0, deformada pelo `nucleo.trilho`;
- **encaixar** → regras de encaixe conferíveis (dentro / fora / toca / ponta / medida);
- **abrir/preencher** → um parâmetro `t` animável sem regerar malha (morph de vértices, clip, `drawRange`);
- **apontar** → âncoras (pontos do modelo) para `api.label`.

## 3. O caminho (do mais barato ao mais caro)

1. **Preset de um gerador que já existe** — tamanhos, conicidades, tipos (lima-k da lima-niti; grampo nº 200–212, 26, W8A e 00 — um preset por número, com a **silhueta vetorizada da foto** de catálogo de cada um). Um arquivo fino. Atenção: um preset só vale se o gerador **representa a variação real** — compare a silhueta de cada preset com a foto antes de declarar pronto.
2. **Espécie de um gerador** — mais um dente: as tabelas da espécie; o 46 é `espelhar('36')`.
3. **Gerador novo procedural**:
   - **por campo de distância** (`nucleo.sdf` + `nucleo.malhar`): formas orgânicas, camadas, cortes — dentes, osso, gengiva, material obturador;
   - **de torno** (`familias.instrumentos.geo.revolucao` + perfis arredondados): instrumentos de mão, cabos, canhões, tubetes;
   - **simulação simples** quando a forma depende de força (lençol por FEM, fio do arco, mola).
   Faça o gerador já pensando em presets: a próxima variante tem de sair em minutos.
4. **Modelo externo** (escaneamento, micro-CT, malha de terceiros) — **convertido para a nossa máquina**: malha limpa → campo de distância → `nucleo.malhar`, materiais e luz do acervo; nunca a malha crua com a textura de origem.
5. **Cenário por IA ou loja** — só para o que não tem medida clínica (cadeira, bancada, frascos); nível e pasta próprios.

## 4. A ordem de construção

1. **Referências reais** (antes de qualquer forma): fotos do produto de vários fabricantes e ângulos, macro da parte ativa, catálogos com medidas, a foto do instrumento do autor; para anatomia, cortes, radiografias e micro-CT publicados. Olhe de verdade: proporção, dobras, transições, acabamento, cor, o que é liso e o que é serrilhado. Registre em `referencias.md`.
2. **Medidas** (fontes na ficha; tabela × desenho) — muitas saem das próprias referências (catálogo, embalagem, foto com escala conhecida).
3. **Forma externa** no nível padrão, olhando prévias de 3 ângulos a cada mudança.
4. **Estrutura interna** derivada da externa; conferir cortes com `geometria.py` (eixo, paredes).
5. **Materiais** da biblioteca (família) e **luz de estúdio**; comparar com um vizinho de família.
6. **Comportamento**: poses, `atualizar(dt)`, parâmetros animáveis, âncoras, enquadramento.
7. **Ultra**: passo fino, malha pré-gerada, detalhe nítido onde a câmera vai chegar perto.
8. **Comparação com o real**: lado a lado referência × prévia, mesma orientação; corrija o que divergir.
9. **Conferência** completa e **deck de teste** com quadros.

## 5. Pensar como o autor vai reprovar

O professor olha e reprova em segundos o que é implausível: canal fora do eixo, coroa achatada, raízes retas e iguais, lima girando no sentido errado, grampo com o arco no lado mesial, lima que "cabe" num canal onde não caberia, instrumento com proporção de brinquedo. Antes de entregar, procure esses defeitos de propósito — com números e com os olhos — e escreva na ficha o que ainda depende do julgamento dele.

## 6. Lições que já custaram caro

- **Preset não é forma**: os grampos numerados saíram como 16 presets de um gerador genérico (garra em saia, arco em tubo) e as prévias ficaram quase iguais; só a folha lado a lado com as fotos de catálogo mostrou que nenhuma silhueta batia. A forma veio da foto: contorno vetorizado em polígono, escala por uma medida comum (o furo da pinça), a chapa recortada e dobrada, e a conferência mede a planta da malha × o contorno da foto (IoU). Compare a silhueta com a referência **antes** de declarar pronto.
- **Memória não é referência**: a sonda exploradora saiu com as duas pontas iguais, feitas "de cabeça"; a foto do instrumento real do autor mostrou pontas diferentes (cajado + angulada). Pesquise e olhe o produto real antes de modelar.

- **Sinais e sentidos**: a reciprocação estava invertida (curso maior no sentido errado) até um teste medir o sinal de Δrotação. Todo "sentido" (corte, hélice, mesial/distal, vestibular/lingual) tem teste.
- **Espelhar não é inverter índices**: gere a malha do campo espelhado; normais e triângulos saem certos. E os objetos que encostam no dente espelhado (grampo, lençol) precisam saber o lado.
- **Caixa envolvente engana**: `Box3.setFromObject` conta tudo o que está pendurado no grupo (a lima dentro do dente); use `esfera(pose)` medida só nas malhas do objeto.
- **O que cabe**: o canal do modelo é o natural, não preparado. Teste a tabela de tamanhos (cabe/não cabe) e use nas prévias o que cabe; não alargue o canal sem dizer. Quando o autor pede um instrumento maior (25/.08, decisão de 2026-11-28), o canal vira o **preparado** do gerador de dente: o canal natural ∪ o volume DAQUELA lima no CT (`preparar('preparo-corte')`, `preparo(t)`), com a parede remanescente MEDIDA por canal (`dente/conferir.mjs` §7) — parede abaixo do critério vira pergunta ao autor, nunca parede afinada às escondidas; e lima, cone e preparo usam a mesma fórmula de envelope (diferença medida).
- **Comparar com um real alinhado (ICP)**: depois de mudar a forma, rode o ICP de novo (`externos/comparar-36.mjs`): o alinhamento muda junto. No 36, a raiz distal ajustada pelo alinhamento antigo melhorou o distal, mas o ICP novo (mais justo) deslocou o real 0,4 mm e o mesial passou a sair 22 % pela face mesial — o ápice mesial teve de voltar. Meça os três reais, não um só, e mire a média da literatura (Schneider, ângulo da furca), não o indivíduo.
- **Estado completo**: uma pose parcial (o lençol "perfurado" não zerava `baixar`) herda valores do passo anterior; a coreografia termina 4 mm longe do estado do salto/PDF. Passo de cena = todas as chaves; a conferência compara o fim animado com o instantâneo.
- **Refatorar com prova**: separar dados e máquina (gerador de dente, trilho) só vale com regressão bit a bit e os conferir de todos os dependentes verdes.
- **SwiftShader não é GPU**: as prévias daqui servem para forma e composição; o acabamento ultra só aparece numa GPU real.
