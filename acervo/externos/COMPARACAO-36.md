# O nosso 36 × um primeiro molar inferior real (micro-CT)

**Item real**: [`canais-36-b2`](canais-36-b2/ficha.md), o sistema de canais (câmara + canais) de UM primeiro molar inferior escaneado por micro-CT (Casper Jonker, University of Pretoria, CC BY 4.0). **Nosso**: `dente-36` (procedural, medidas de tabela), como estava em 27/11/2026 (`objetos/dente/dente.js` + `objetos/dente-36/dente-36.js`). Nada do 36 foi editado.

> **Um dente real é UM indivíduo.** A tabela de média (Wheeler, na ficha do 36) continua sendo a referência; o real serve para achar forma **implausível**, não para copiar a forma de uma pessoa. Os outros dois 36 reais do acervo (A1, radix) já mostram como um indivíduo difere do outro (abaixo).

Reproduzir: `node acervo/externos/comparar-36.mjs canais-36-b2` → `canais-36-b2/comparacao-36.json` (todos os números e a matriz de alinhamento).

## O que dá e o que não dá para comparar

O dado real é **só a polpa**. Não há coroa nem raízes nele, então **não dá** para medir com ele: MD/VL da coroa, altura da coroa, comprimento e divergência das **raízes** (superfície externa). O que dá: tudo da câmara e dos canais, e — pondo a polpa real dentro do nosso dente — onde as nossas raízes não acomodariam os canais desse indivíduo (indício de raiz curta, reta ou junta demais).

**Alinhamento**: rígido, **sem escala** (os dois em mm de verdade; escalar pelo comprimento total não dá, porque o dado não tem o dente). Giros de partida em torno do eixo longo (0°, 90°, 180°, 270° e os espelhos) + ICP ponto a ponto entre as superfícies das duas polpas. Melhor: partida 0°, distância mediana 0,219 mm (rms 0,273, p90 0,715). O espelho empata (0,219): pela polpa sozinha não dá para saber o que é vestibular e o que é lingual — por isso os canais mesiais abaixo vão como "z+" e "z−", não MV/ML.

Referencial (o do modelo do 36): mm, y oclusal (+), x distal (+), z vestibular (+); y = 0 na JAC vestibular do 36.

## Tabela de diferenças

| Medida (pela polpa) | Nosso 36 | 36 real (B2) | Diferença |
|---|---|---|---|
| Assoalho da câmara (última fatia de um componente só), y | −0,2 | −0,2 | igual (o ICP não forçou isso: dá confiança no alinhamento) |
| Topo dos cornos, y | 3,0 | 4,2 | real 1,2 mm mais alto |
| Altura da câmara (cornos → assoalho) | 3,2 mm | 4,4 mm | real +1,2 mm |
| Câmara: largura máxima MD × VL | 4,52 × 3,76 mm | 4,72 × 4,24 mm | real +0,2 (MD), +0,5 (VL) |
| Luzes a 0,3 mm abaixo do assoalho | 3 (mesial z−, distal, mesial z+) | **1** (as três entradas unidas por istmo) | real: istmo logo abaixo do assoalho |
| Luzes a 1 mm / 2 mm / 3 mm | 3 / 3 / 3 | 3 / 3 / 3 | igual |
| Entrada distal a 1 mm (x, z) | (1,87; 0) | (1,77; 0,20) | ~igual |
| Distância VL entre os canais mesiais a 3 mm | 3,34 mm | 3,90 mm | real +0,56 |
| Fundo da polpa (forame mais apical), y | −13,9 | −13,2 | nosso 0,7 mm mais longo |
| Fim do canal distal (x, y) | (3,70; −12,9) | **(5,97; −12,2)** | real **2,3 mm mais para distal** |
| Desvio máximo da corda — distal (curvatura) | 0,36 mm | 1,28 mm | nosso distal quase reto |
| Fim dos canais mesiais (x, y) | (−1,39; −13,9) ×2 | (−1,59; −13,2) e (−1,98; −12,3) + 2 ramos terminando em y −12,7 e −10,6 | real com ramificação apical |
| Desvio máximo da corda — mesiais | 1,42–1,43 mm | 2,6–2,9 mm | nosso mesial ~metade da curvatura |
| Divergência mesial × distal no plano MD (direção de 2 mm abaixo do assoalho até o fim) | 60° | 75° | real +15° |
| Volume da polpa | 56,8 mm³ | 47,1 mm³ | nosso +21% |

### A polpa real dentro do nosso 36 (% da superfície da polpa real)

| Terço (da polpa real) | Fora do nosso dente | Dentro, mas a < 0,3 mm da superfície |
|---|---|---|
| Câmara | 0 | 0 |
| Cervical | 0 | 0 |
| Médio | 0 | 1,0 |
| Apical (todo) | 28,9 | 17,2 |
| Apical — lado **distal** | **63,0** | 19,6 |
| Apical — lado mesial | 1,7 | 15,3 |

Imagens (mesma luz, mesma câmera e mesmo preset ultra; deck de teste com `dente-36` e os itens externos): [lado a lado](comparacao-36/lado-a-lado.png) · [corte longitudinal](comparacao-36/corte-mesma-luz.png) · [sobreposição: a polpa real dentro do 36 em raio-x](comparacao-36/sobreposicao.png) · [o nosso e os três reais](comparacao-36/os-quatro.png).

![sobreposição](comparacao-36/sobreposicao.png)

## O que isso sugere conferir no 36 (sem editar aqui)

1. **Raiz distal, terço apical** — o achado mais forte: 63% da parte apical do canal distal real fica **fora** da nossa raiz distal; o canal real termina 2,3 mm mais para distal e é bem mais curvo (desvio 1,28 × 0,36 mm). Conferir, com a referência do autor (tabela/radiografias), se a raiz distal do 36 não está **reta e vertical demais** no terço apical.
2. **Curvatura dos canais mesiais** — o real tem o dobro do desvio da corda (2,6–2,9 × 1,4 mm). Conferir se a curvatura da raiz mesial do 36 não está tímida.
3. **Divergência mesial × distal** — 75° no real × 60° no nosso (medida pelos canais; é um indício da divergência das raízes, não a medida da raiz).
4. **Câmara** — a real é 1,2 mm mais alta (cornos mais altos) e 0,5 mm mais larga em VL. A câmara muda muito de pessoa para pessoa (e com a idade): **não ajustar por um indivíduo**; só conferir se os cornos do 36 não ficaram baixos demais para a média.
5. **Entradas** — no real, as três entradas saem unidas por um istmo logo abaixo do assoalho (uma luz a 0,3 mm, três a 1 mm); no nosso, três luzes separadas desde o assoalho. Não é defeito do 36 (é uma forma possível, não a única); se a aula falar de istmo, é uma variante a modelar à parte.
6. **Comprimento** — o nosso vai 0,7 mm mais fundo; dentro da variação esperada entre indivíduos (o A1 vai 1,7 mm além do nosso, veja abaixo). Não sugere ajuste.

### Os outros dois 36 reais (o mesmo alinhamento, menos confiável)

Rodando o mesmo script nos ensaios de A1 e do radix (sem gravar no acervo): o **A1** (2 canais) tem o ICP ambíguo entre 0° e 180° (mediana 0,358 × 0,359 mm) e vai mais fundo (fundo y −15,6: 65% do terço apical fora do nosso dente — aqui por **comprimento**, não por inclinação); o **radix** (4 canais, raiz extra) fica 12–14% fora nos terços médio e apical, como esperado de uma raiz que o nosso 36 não tem. Ou seja: cada indivíduo "sai" do nosso dente num lugar diferente; só o item 1 (distal reta) aparece de forma clara, e mesmo ele vem de um dente só.

## Limitações

- Um indivíduo; sem idade, sexo ou lado confirmados além do rótulo "Tooth 36" do arquivo.
- Só a polpa: nada de coroa, raiz externa, JAC; o "fora do dente" mede a nossa raiz contra o canal real, não raiz contra raiz.
- O ICP alinha a forma toda da polpa; posições absolutas (topo, fundo) dependem desse ajuste. O empate com o espelho deixa V/L indeterminado.
- O campo reconstruído suaviza ~0,03 mm e perde ramos mais finos que a grade (no B2, |d| máximo 0,5 mm num ponto; médio 0,003 mm).
- Medidas por fatias de 0,1 mm (y) com pixels de 0,04 mm; canais seguidos por sobreposição entre fatias (ramos que se juntam terminam onde se juntam).
