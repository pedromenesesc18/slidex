# Geradores: escolha pela natureza VISUAL, não pelo nicho

Um gerador (primitiva) é a máquina que faz uma *classe de forma visual*; o objeto do nicho é um arquivo fino que escolhe a fonte e os parâmetros. O dente é um campo de distância orgânico; um seixo, uma fruta ou um osso também. A lima é um trilho; um cabo, um rio ou uma trajetória também. A série de CO₂ é uma série temporal; o nível de um reservatório ou a cotação de uma moeda também.

**Como escolher:** descreva o que se VÊ, sem o nome do nicho ("um sólido de revolução", "uma chapa com contorno e dobras", "uma massa orgânica com camadas", "pontos que se espalham", "nós ligados", "uma superfície z = f(x, y)", "uma fita no tempo"). A tabela abaixo mapeia isso para a primitiva. `esteira.mjs plano` sugere uma pela natureza + verbos; o campo `visual` do pedido força.

## As que existem (acervo hoje)

| id | Primitiva | Onde | Natureza visual | Naturezas de verdade que aceita | Exemplos fora da odontologia |
|---|---|---|---|---|---|
| `torno` | **Torno / revolução**: perfil `r(y)` girado, partes intercambiáveis (cabo, pescoço, ponta) | `materiais/instrumentos.js` (`geo.revolucao`, `geo.arredondar`); `instrumental-mao`, `seringa-carpule` | sólido com eixo de simetria | `forma` (medidas de catálogo/norma), `mecanismo` (giro) | frasco de laboratório, coluna, peça de xadrez, tubo de ensaio, cálice |
| `chapa` | **Chapa recortada e dobrada**: contorno vetorizado da foto, escala por uma medida comum, dobras | `objetos/grampo/grampo.js` (silhuetas, IoU × foto) | peça plana com espessura | `forma` (foto de catálogo + medida) | origami, peça de chapa metálica, folha de árvore (prensada), engrenagem plana, crachá |
| `campo` | **Campo de distância orgânico**: camadas (externa → internas encolhidas), cortes com tampa, abrir/preencher sem regerar | `nucleo/nucleo.js` (`sdf`, `malhar`); `objetos/dente/dente.js`, `arcada`, `obturacao` | massa orgânica com interior | `forma`, `vivo` (faixa publicada) | órgão, fruta em corte, rocha com veios, osso, semente, fóssil |
| `trilho` | **Trilho / curva 3D**: referencial sem torção, peça reta deformada para a curva, `maisProximo` | `nucleo/nucleo.js` (`trilho`); `lima-niti.seguir`, `cone-guta` | algo que segue um caminho | `forma`, `processo`, `procedimento` | cateter num vaso, cabo, trajetória de projétil, rio, linha de metrô |
| `membrana` | **Membrana / simulação simples**: malha deformável (FEM), presa em pinos, catenária | `objetos/lencol/lencol.js` | superfície que estica sob força | `forma`, `processo` (forma física) | tecido, vela de barco, membrana celular (esquemática), tambor, rede |
| `volume` | **Volume de voxels e cortes em planos** | `objetos/tomografia/tomografia.js` | interior em fatias | `forma`, `dado`, `vivo` | ressonância, sismologia de subsuperfície, tronco em anéis, rocha porosa |
| `conjunto` | **Conjunto posicionado por tabela**: muitas peças de um gerador, cada uma com um id | `objetos/arcada/arcada.js` (FDI) | coleção ordenada | `forma`, `vivo`, `estrutura` | tabela periódica 3D, teclado de piano, coleção de minerais, frota |
| `importador` | **Externo**: malha de terceiros → campo → núcleo (materiais e luz do acervo) | `ferramentas/importar.mjs`, `externos/externo.js` | forma real escaneada | `forma`, `vivo`, `lugar` (com `LICENCA.md`) | escultura escaneada (licença), fóssil de museu (CC), terreno de fotogrametria |
| `cena` | **Cena pronta**: objetos conferidos em passos (estado completo por passo) | `cenas/cenas.js` | sequência de objetos encaixados | `procedimento`, `mecanismo`, `processo` | montagem de um circuito, sequência de um experimento, preparo de uma lâmina |
| `serie-temporal` | **Série temporal**: fita linha ↔ espiral (ciclo), tendência, destaque, âncoras; o eixo passa exatamente pelos pontos do dado | `geradores/serie-temporal.js` (piloto da esteira: `co2-mauna-loa`) | valores no tempo | `dado`, `hipotese` (com faixa), `sinal`, `processo` (curva simulada × valores publicados) | nível de rio, preço, casos por semana, temperatura, produção |

## As que faltam (primitivas universais a construir quando um plano aprovado pedir)

Cada uma nasce **genérica** em `acervo/geradores/<id>.js` (sem nada do nicho), com o modo de ler de volta o que desenha (para a conferência) e um objeto fino por fonte. Não construa antes de um pedido aprovado.

| id | Primitiva | Natureza visual | Tipo de verdade que aceita | Conferência própria | Exemplos |
|---|---|---|---|---|---|
| `particulas` | **Partículas e fluido** (instâncias + integrador determinístico) | muitos elementos que se movem | `processo` (equação/taxa publicada), `dado` (contagens) | conservação (nº, massa), taxa × valor publicado, mesma semente = mesmo quadro | difusão, multidão, gás, íons num canal, poeira |
| `grafo` | **Grafo / rede / árvore** (nós e arestas com layout, crescimento por passo) | nós ligados | `estrutura` (documento primário), `historia`, `abstracao` | cada nó e aresta tem origem; contagens = fonte; nenhum nó a mais | tramitação de lei, rede de metrô (topologia), árvore filogenética, máquina de estados |
| `dados-3d` | **Visualização de dados 3D** (barras, dispersão, coroplético, superfície de dados) | grandezas em grade ou mapa | `dado` | malha → dado em cada marca; totais × outro arquivo; escala declarada | pirâmide etária, votos por estado, produção por país |
| `superficie` | **Superfície e curva matemática** (z = f(x, y), paramétrica, campo vetorial, atrator) | geometria de uma fórmula | `abstracao`, `processo`, `sinal` | o cálculo executado: amostras da malha × f avaliada; invariantes (ponto fixo, período) | perspectiva, função de onda, sela, atrator, campo elétrico |
| `terreno` | **Esfera / terreno / globo procedural e geoespacial** (relevo → malha, projeção) | relevo, planeta, mapa em relevo | `lugar`, `dado` (com licença) | coordenadas e altitudes × o dado; escala vertical declarada | bacia hidrográfica, circuito no relevo, ilha vulcânica |
| `crescimento` | **Crescimento e morfologia** (L-system, filotaxia, reação-difusão, acreção) | forma que nasce de uma regra | `vivo` (faixa publicada), `processo`, `abstracao` | parâmetros do modelo publicado; estatística da forma × faixa publicada (não um indivíduo) | girassol, ramificação, concha, coral, cristal crescendo |
| `cristal` | **Rede periódica / molécula** (célula unitária + simetria; PDB, CIF) | átomos e ligações | `forma`+`dado` (arquivo estrutural), `abstracao` | distâncias e ângulos × o arquivo CIF/PDB; simetria do grupo espacial | quartzo, sal, DNA, proteína, gelo |
| `articulado` | **Mecanismo articulado** (cadeia cinemática com juntas) | peças ligadas por juntas | `mecanismo` | restrições das juntas a cada passo; nada atravessa; razão de transmissão; sentido | motor de 4 tempos, relógio, braço robótico, joelho |
| `linha-do-tempo` | **Linha do tempo 3D** (eventos ancorados num trilho de tempo proporcional) | eventos no tempo | `historia`, `estrutura`, `procedimento` | cada evento com data e fonte; escala proporcional; ordem = fonte | cronologia, etapas de um processo legislativo, história de um instrumento |
| `onda` | **Sinal / onda** (forma de onda, espectro, campo oscilante) | oscilação | `sinal`, `processo`, `abstracao` | FFT da malha × frequências da fonte; amplitude e fase | acorde e harmônicos, ECG, sismograma, luz |
| `svg` | **2D** (SVG por estado, tipografia, gráfico) — sempre disponível no deck | — | todas | as do deck (`snapshot`, `geometria.py`) | a alternativa de todo pedido |

## Regras

- **O nome do nicho não entra na primitiva.** Nada de `gerador-de-cristal-de-quartzo`: é `cristal` com o arquivo CIF do quartzo no objeto fino.
- **Toda primitiva sabe ler de volta** o que desenhou (`valorEm`, `escala`, `userData`): é isso que deixa a conferência medir a MALHA, não os parâmetros.
- **Determinística** (`atualizar(dt)`, sem relógio dentro), **estado completo por pose**, **dois níveis** (ultra/padrão), **âncoras** para rótulos HTML, **enquadramento**: a API comum do acervo (`acervo/README.md`).
- **Antes de criar uma primitiva**, confira se uma existente cobre a natureza visual com outro preset (o `torno` faz frasco, coluna e peça de xadrez). Uma primitiva nova custa ~100–220 min de agente (gerador + objeto + conferência); o objeto seguinte sobre ela custa o de uma variação.
- Ao criar uma, mova a linha dela de "faltam" para "existem" aqui **e** em `PRIMITIVAS` (`acervo/ferramentas/esteira.mjs`).
- Primitiva que muda de forma (linha → espiral, plano → esfera) subdivide cada intervalo passando os pontos do meio pelo MESMO mapa; os pontos do dado continuam exatos para a conferência (modelo: `acervo/geradores/serie-temporal.js`).
