# grampo · grampos para isolamento absoluto

**Nível:** piloto (contato com o 36 e o 46 e lado do arco conferidos por QA automático; falta a conferência do autor).
**Arquivo:** `grampo.js` (script clássico; precisa de `../../nucleo/nucleo.js`; usa `../../materiais/isolamento.js` se carregado; com `../dente-36/dente-36.js` carregado e `opts.dente`, ajusta as lâminas de molar àquele dente). `silhuetas.py` (Python, só para regerar os dados): vetoriza a silhueta de cada foto Golgran e grava o bloco `SILHUETAS` dentro de `grampo.js`. `arcada.mjs` (Node): um dente da arcada como hospedeiro, para a conferência auxiliar dos grampos de pré-molar e anterior.
**Licença:** MIT (código do Slidex). Nenhuma malha de terceiros: a forma é procedural; da foto de catálogo só entra o **contorno vetorizado** (polígono em mm, sem a imagem, sem marca nem gravação).

![prévia](previa.png)

Prévias (qualidade **padrão**: o ultra no SwiftShader, sem GPU, estoura o brilho do aço — o bloom satura; numa GPU real, conferir): `previa.png`, `previas/parado.png`, `previas/aberto.png`, `previas/assentado.png` (no 36) e uma por número, `previas/numero-<n>.png` (nº 200 … 212, 26, W8A, 00).

## Decisões do autor

- **2026-11-28** — "Grampos 200 até 212, além do 26, W8A e 00": um preset por número.
- **2026-11-28** — **"os meus são todos golgran"**: a forma de **todos** os números é a da Golgran (a silhueta da foto de produto de cada número); as outras marcas ficam como apoio (perfil, festão, indicação). Resolve as divergências entre fabricantes: o **26 sem asas**, o **202** de molares superiores mais volumosos, o **208** de pré-molares e o **festão do W8A** como na Golgran (festonadas: ela o põe com os de molares parcialmente erupcionados). Registrado no aprendizado (`aprender.mjs`, tipo autor).

## Grampos numerados

`numero: '205'` (ou `tipo: '205'`; aceita `205`, `'nº 205'`, `'w8a'`). Nome exibido "Grampo nº 205" (designação comercial; sem marca, sem gravação na malha — o número, se a aula quiser, é texto HTML numa âncora). A **silhueta** de cada número é a da foto Golgran (`SILHUETAS`); o que a foto não mostra está nos presets (`TIPOS` em `grampo.js`). `SlidexAcervo.objetos.grampo.catalogo[n]` traz o que o catálogo diz; `.silhuetas[n]`, o contorno.

| Nº | Dente indicado (Golgran) | Asas | Garras | Arcos | Encaixe |
|---|---|---|---|---|---|
| 200 | molares inferiores | sim | planas | 1 | 36 e 46 conferidos |
| 201 | molares superiores | sim | levemente festonadas | 1 | 36 e 46 conferidos |
| 202 | molares superiores mais volumosos | sim | planas | 1 | 36 e 46 conferidos |
| 203 | molares do lado **direito** (par do 204) | sim | planas, **assimétricas** | 1 | 36 e 46 conferidos (indicado: 46) |
| 204 | molares do lado **esquerdo** (par do 203) | sim | planas, **assimétricas** | 1 | 36 e 46 conferidos (indicado: 36) |
| 205 | molares superiores mais volumosos | sim | levemente festonadas | 1 | 36 e 46 conferidos |
| 26 | molares | **não** | levemente festonadas | 1 | 36 e 46 conferidos |
| W8A | molares (e pequenos molares) parcialmente erupcionados ou de forma irregular; decíduos | não | festonadas (4 pontas) | 1 | 36 e 46 conferidos |
| 206 | pré-molares superiores e inferiores | sim | festonadas | 1 | **pendente: o acervo não tem o dente** (auxiliar na arcada: 35/45) |
| 207 | pré-molares superiores e inferiores | sim | planas | 1 | pendente (auxiliar: 35/45) |
| 208 | pré-molares superiores e inferiores | sim | planas | 1 | pendente (auxiliar: 35/45) |
| 209 | pequenos pré-molares inferiores | sim | planas, pequenas | 1 | pendente (auxiliar: 34/44) |
| 210 | bateria labial: incisivos, caninos, às vezes pré-molares | sim | planas | **2** | pendente (auxiliar: 21/11) |
| 211 | universal: anteriores e pré-molares | sim | planas, levemente desniveladas | **2** | pendente (auxiliar: 21/11) |
| 212 | caninos e incisivos (cervical, retração) | não | planas, a vestibular mais apical | **2** | pendente (auxiliar: 21/11) |
| 00 | pré-molares pequenos; odontopediatria | sim | planas e estreitas; arco alto | 1 | pendente (auxiliar: 34/44) |

- **De molar** (200–205, 26, W8A): as lâminas se ajustam ao campo do 36 ou do 46.
- **De pré-molar e anterior** (206–212, 00): o acervo não tem o dente como objeto; usam o **colo da tabela de Wheeler** da classe (pré-molar: 2º pré-molar inferior 5,0 × 7,0; pré-molar pequeno — 209 e 00: 1º pré-molar inferior 5,0 × 6,5; anterior: incisivo central superior 7,0 × 6,0) — com um campo radial aproximado desse colo, para as pontas encostarem nele também. Com o 36/46 em `opts.dente` eles **não** se ajustam ao molar (`info.denteIgnorado`). Conferência auxiliar: no colo do dente da classe na **arcada** do acervo.
- **Par 203/204**: a foto do 204 é o espelho da do 203; no referencial anatômico os dois são **o mesmo desenho** (o 203 no 46 é o espelho do 204 no 36), com a garra larga (a da foto do 203, área 81,5 × 69,6 mm²) na vestibular do lado indicado (forma desenhada: nenhuma fonte diz qual). Fora do lado indicado o mesmo grampo vai girado e a garra larga passa à lingual (conferido).
- **Dois arcos** (210, 211, 212): um arco por mesial e outro por distal; a abertura flexiona os dois.
- **Tipos antigos = apelidos** (2026-11-28, tarde): `molar-asas` → **200**, `molar-sem-asas` → **26**, `pre-molar` → **206**. A forma deles mudou (era o desenho genérico de saia + arco em tubo); quem pedia `tipo: 'molar-asas'` (a cena isolamento, por padrão) recebe o nº 200.

## Como é feito

Campo de distância (SDF) em mm, malhado em tempo de carga (surface nets adaptativo do núcleo, como o 36). O grampo é **uma chapa de aço** (espessura t) — recortada pelo contorno da foto e dobrada:

1. **Silhueta (planta)** — `silhuetas.py` (rodado uma vez, com as fotos no scratchpad; elas não vão ao repositório): máscara do fundo branco puro da foto Golgran (reflexos e a gravação do número/lote preenchidos; furo, fenda e o vão entre os arcos ficam furos), eixo de simetria e simetrização (menos o par 203/204), entalhes da gravação na borda do arco preenchidos, contornos simplificados em polígonos (≈ 1,5 px da foto). **Escala: o furo da pinça, Ø 1,9 mm** em todos os números (a mesma pinça serve em todos; forma desenhada declarada); o 212, sem furo, pela fita do arco do 211. **Centro (o eixo do dente)**: o meio do "C" que as duas lâminas de ancoragem desenham na foto (a meio caminho entre os cantos). Em `grampo.js`, o polígono vira uma grade de distância 2D (0,05 mm, regra par-ímpar) e corta a chapa na vertical.
2. **Lâmina de ancoragem** — a borda de baixo da lâmina, em planta, **é o C da foto** (`S.lamina`); a foto mostra o grampo **em repouso**, mais fechado que o dente: cada garra é aberta Δ mm (na mesma deformação da abertura do arco) até os **cantos do C** (`S.cantos`: as **pontas**) chegarem ao colo, com o meio do C a ≥ 0,25 mm dele. A lâmina desce íngreme (64°) do colo, dobra (raio 1,2–1,4 mm) e vira a placa. Altura do contato: JAC + 0,85 mm, limitada a 0,55 mm abaixo da maior convexidade daquela direção; entre as pontas a borda sobe (o festão do catálogo) — e recua em planta o tanto que o festão sobe, para ficar sobre o C da foto. Junto dos cantos o C da foto vira quase radial: a variação do raio com o ângulo é limitada (borda a ≤ 31° da volta). Cada ponta é **calibrada** no campo do próprio grampo (o ponto da lâmina projetado na superfície) até encostar (0,03 mm); no fim cada garra abre até a menor distância ao dente ser 0,02 mm.
3. **Placas e asas** — a chapa, quase plana (4° para fora), na altura do terço cervical, recortada pela foto: o desenho de cada número (asa medial com a fenda, "pé" mesial, abas laterais) vem do contorno.
4. **Arco** — a fita da foto (largura 3,0–4,4 mm, forma do topo — reto no 201/202/205/209, redondo no 200/W8A/00), face larga para cima/fora; sobe `arcoSobe` mm de onde a garra vira arco (`xFix`: o canto distal do C, nunca antes da ponta distal + 1,5 mm) até a borda de dentro do topo. Dois arcos: o mesmo, simétrico, pela mesial.
5. **Abertura** — flexão do arco na CPU: cada garra vai inteira para fora (±z); o topo do arco fica (peso w(u): 1 nas garras, 0 no topo); normais transformadas (J⁻ᵀ). A pose `parado` fecha cada garra os Δ mm da construção: a planta volta **exatamente** à da foto.
6. **Lado** — o arco passa **sempre pela distal**: a geometria nasce num referencial anatômico u (distal +) e vai ao modelo por x = sx·u, sx = −lado (no 46 o campo é campoU(−x)). `grampo.distal` = sx.
7. **Aço** — acetinado, escovado "em volta" do eixo e reflexo anisotrópico (tangentes na malha).

## Medidas (`medidas` no módulo)

**Da foto Golgran (proporção da foto, em mm pela escala do furo Ø 1,9 mm)** — contorno, largura × altura, fita do arco, posição do arco, C (abertura em repouso), furo e fenda, cantos (pontas). **Do catálogo** (texto Golgran, apoio das outras marcas): dente indicado, asas, garras planas/festonadas, um/dois arcos, par 203/204, desnível. **Da tabela** (Wheeler): o colo genérico da classe. **Forma desenhada** (a foto de cima não mostra; para o autor conferir): o Ø do furo (a escala), a espessura da chapa, a dobra da lâmina (64°, L1 1,9–2,4 mm, raio 1,2–1,4), a inclinação das placas (4°), a altura do contato, o festão em mm, a subida do arco, o desnível (211: 0,5; 212: 1,5 mm), qual garra do 203/204 é a vestibular, e nos de dois arcos qual garra da foto é a vestibular (a de baixo).

| Nº | Largura × altura (foto, mm) | Fita do arco: largura (foto) | Arco: borda de dentro / de fora a partir do eixo (foto) | Meia abertura do C em repouso (foto) | Furo / fenda (foto, mm) | Pontas (cantos do C, foto): u distal / mesial | Abertura até o colo Δ por garra (genérico; no 36 V/L) | Chapa t | Festão | Subida do arco |
|---|---|---|---|---|---|---|---|---|---|---|
| 200 | 19,8 × 24,0 | 3,45 | 13,63 / 17,08 | 2,53 | Ø 1,71 · fenda 2,9 × 1,4 | 3,36 / 3,23 | 4,02 / 4,02; 4,13 / 3,76 | 1,00 | 0,70 | 5,0 |
| 201 | 16,4 × 22,1 | 3,75 | 9,15 / 12,90 | 2,11 | Ø 1,71 · fenda 2,6 × 1,6 | 3,27 / 3,27 | 4,22 / 4,22; 4,33 / 3,96 | 1,00 | 1,15 | 4,2 |
| 202 | 18,1 × 20,2 | 3,36 | 8,79 / 12,15 | 2,61 | Ø 1,84 · fenda 2,8 × 1,6 | 3,94 / 3,84 | 3,85 / 3,85; 3,96 / 3,54 | 1,00 | 0,75 | 4,4 |
| 203 | 18,1 × 23,1 | 3,86 | 10,72 / 14,58 | 2,43 | Ø 1,96 | 3,61 / 3,49 | 4,27 / 4,06; 4,35 / 3,78 | 1,00 | 0,70 | 4,8 |
| 204 | 18,1 × 23,1 | 3,86 | 10,72 / 14,58 | 2,43 | Ø 1,96 | 3,61 / 3,49 | 4,06 / 4,27; 4,18 / 4,03 | 1,00 | 0,70 | 4,8 |
| 205 | 19,1 × 20,4 | 3,25 | 9,15 / 12,40 | 3,12 | Ø 1,79 · fenda 2,7 × 1,4 | 4,17 / 4,17 | 3,75 / 3,75; 3,58 / 3,31 | 1,00 | 1,00 | 4,2 |
| 206 | 16,4 × 17,1 | 3,31 | 6,46 / 9,77 | 2,44 | Ø 1,70 | 2,10 / 2,06 | 2,32 / 2,32 | 0,90 | 1,50 | 3,6 |
| 207 | 14,8 × 19,1 | 3,14 | 8,69 / 11,83 | 1,18 | Ø 1,81 | 1,90 / 1,90 | 3,28 / 3,28 | 0,90 | 0,55 | 3,6 |
| 208 | 14,9 × 18,7 | 3,14 | 8,50 / 11,64 | 1,35 | Ø 1,80 | 1,89 / 1,79 | 3,23 / 3,23 | 0,90 | 0,55 | 3,6 |
| 209 | 14,4 × 11,9 | 3,00 | 4,61 / 7,60 | 1,58 | Ø 1,78 | 1,35 / 1,35 | 2,60 / 2,60 | 1,00 | 0,50 | 3,2 |
| 210 | 32,7 × 17,0 | 4,34 | 9,15 / 13,49 | 0,71 | Ø 1,67 | 2,83 / 2,94 | 2,97 / 3,06 | 0,90 | 0,55 | 5,0 |
| 211 | 30,2 × 16,5 | 4,37 | 7,79 / 12,16 | 0,69 | Ø 1,33 | 1,73 / 1,81 | 2,99 / 3,04 | 0,90 | 0,55 | 5,4 |
| 212 | 32,1 × 21,6 | 4,37 | 9,40 / 13,76 | 0,55 | — (sem furo) | 1,79 / 1,84 | 2,94 / 3,19 | 0,90 | 0,45 | 7,5 |
| 26 | 17,5 × 19,8 | 3,77 | 11,54 / 15,32 | 1,85 | Ø 1,69 | 3,67 / 3,62 | 4,24 / 4,24; 4,34 / 3,99 | 1,00 | 1,10 | 4,0 |
| W8A | 20,5 × 21,2 | 3,80 | 14,19 / 17,99 | 2,98 | Ø 1,77 | 3,19 / 3,19 | 5,01 / 5,01; 5,08 / 4,78 | 1,00 | 1,60 | 3,4 |
| 00 | 14,2 × 16,9 | 3,21 | 8,75 / 11,96 | 1,09 | Ø 1,85 | 1,38 / 1,30 | 2,98 / 2,98 | 0,90 | 0,50 | 5,0 |

Largura e altura: a planta em repouso (nos de dois arcos, largura de mesial a distal). Δ: quanto cada garra abre da forma da foto até as pontas no colo (genérico da classe; nos de molar também no 36, V/L, depois da calibração). Furo: o da silhueta simetrizada (a escala usa o furo de cada lado da foto antes da simetrização, Ø 1,9). Festão: quanto a borda sobe entre as pontas (planas ~0,5–0,75; levemente festonadas 1,0–1,15; festonadas 1,5–1,6 mm).

| Medida | Valor | Origem |
|---|---|---|
| Colo do molar (genérico) | MD 9,0 · VL 9,0 mm | Wheeler: primeiro molar inferior (o mesmo do 36) |
| Colo do pré-molar (genérico; 206–208) | MD 5,0 · VL 7,0 mm | Wheeler: segundo pré-molar inferior |
| Colo do pré-molar pequeno (genérico; 209, 00) | MD 5,0 · VL 6,5 mm | Wheeler: primeiro pré-molar inferior (a tabela da arcada) |
| Colo do anterior (genérico; 210–212) | MD 7,0 · VL 6,0 mm | Wheeler: incisivo central superior (a tabela da arcada) |
| Furo da pinça (a escala de todas as fotos) | Ø 1,9 mm | forma desenhada (cabe a ponta da pinça do acervo, Ø 1,3; o mesmo em todos os números) |
| Chapa | 1,0 mm (molares, 209) · 0,9 mm (pré-molares, anteriores, 00) | forma desenhada (aço de mola ~1 mm) |

## Poses

`parado` (em repouso, a forma da foto: cada garra fechada os Δ mm da construção; 12 mm acima) · `aberto` (lâminas 2,4 mm além do colo) · `assentado` (no colo; a coreografia abre antes, desce e só então fecha) · `sobre-o-dente` (aberto, na altura do colo). Estado: `abertura` (mm por garra, a partir das lâminas no colo), `assento` 0..1, **`repouso` 0..1** (fecha até a forma da foto), `descida`, `giro`/`velGiro`. Uma pose dada como objeto sem `repouso` vale `repouso: 0` (estado completo).

## Conferências feitas (automáticas)

`node acervo/objetos/grampo/conferir.mjs` → `conferencia/conferencia.md` (sobre a malha deformada, contra o campo do 36):

- **As quatro pontas tocam o colo**: menor distância ao dente 0,02–0,04 mm em MV, DV, ML e DL (com asas e sem asas).
- **Abaixo da maior convexidade**: o vértice que encosta fica entre 1,2 e 2,1 mm acima da JAC; a maior convexidade naquela direção está em 2,5–2,9 mm (vestibular) e 4,2–4,6 mm (lingual).
- **Nada entra no dente**: menor distância de todos os vértices ao dente = 0,02 mm.
- **Só as pontas tocam**: as regiões a < 0,1 mm do dente são exatamente 4, em ±38–44° e ±136–143°.
- Lençol com este grampo assentado: no colo, no arco e sobre o grampo, nenhum vértice entra no dente nem no grampo (folgas 0,14–0,96 mm).
- **No 46 (2026-11-28)**, as mesmas conferências, com os mesmos números (o 46 é o espelho exato do 36): pontas 0,020–0,037 mm, nada entra (0,020 mm), 4 regiões de contato; e o grampo do 46 é o espelho do do 36 (maior distância entre vértice e vértice refletido mais perto: 0,069 mm com asas, 0,064 mm sem asas — a grade da malha muda, a forma não).
- **Arco pela distal** (regra nova, `lado.mjs`, no 36 e no 46): "distal" vem da anatomia do próprio dente (`encaixe.ladoDoDente`: ápice D − ápice M e cúspide DV − MV); todos os vértices do arco (|z| < 2 mm) do lado distal e ≥ 3,5 mm além da face distal; pontas MV/DV/ML/DL, furos V/L e âncora do arco do lado certo. Prova de que a regra pega o erro: `--simular-erro` monta o grampo do 46 como antes da correção (mede o campo do 46, não lê o lado) → reprova (3 falhas: arco do lado mesial nos dois tipos e a pinça com os cabos para a distal), com tudo o mais verde.
- **Pinça segurando o grampo**: os cabos (âncora do anel) saem para a **mesial** no 36 (x = −131,6 mm) e no 46 (x = +131,6 mm: a pinça gira 180° em volta do eixo do dente; `pinca-palmer` lê `grampo.distal`).
- Referências reais: `referencias.md` (5 do lado do arco + as dos numerados, com o lado a lado) — `node acervo/ferramentas/referencias.mjs grampo`.

### Grampos numerados (2026-11-28; `conferencia/conferencia.md`, todas verdes)

- **Forma, os 16** (colo genérico da classe, medida na malha por peça): asas como no catálogo (com asas: a aba passa 12,9–25,6° do fim da garra; sem asas — 26, W8A, 212: ≤ 7,0°), garras (queda da borda entre o meio e as pontas: planas 0,49–0,89 mm; levemente festonadas — 201, 205, 26 — 1,19–1,36; festonadas — 206, W8A — 1,53–1,86), arcos (1: nenhum vértice de arco na mesial; 2 — 210, 211, 212 — um de cada lado, simétricos em vértices), abertura entre as pontas × VL do colo da tabela (± 1,0 mm), desnível da garra vestibular (211: 0,50 mm; 212: 1,49 mm).
- **Encaixe dos de molar (200–205, 26, W8A) no 36 e no 46**: as quatro pontas tocam (0,020–0,035 mm), cada contato abaixo da maior convexidade, nada entra (0,020 mm), só 4 regiões de contato, **arco pela distal** (3,2–4,3 mm além da face distal); no 46, o espelho do grampo do 36 (0,060–0,107 mm; tolerância 1,5 × o passo da malha); o 203 no 46 é o espelho do **204** no 36 (e vice-versa).
- **Par 203/204**: no lado indicado a garra larga é a vestibular; no outro, a lingual (conferido no 36 e no 46).
- **Pré-molares e anteriores (206–212, 00): encaixe pendente — o acervo não tem o dente.** Conferência auxiliar na **arcada** (forma externa da tabela de Wheeler; `arcada.mjs`): 206–208 no 35 e no 45, 209 e 00 no 34 e no 44, 210–212 no 21 e no 11 — 4 pontas tocam (0,020 mm), nada entra, contatos abaixo da maior convexidade, arco pela distal (ou os dois arcos).
- **Provas de que as regras pegam o erro**: `--simular-erro-forma` (o catálogo do 207 trocado por "festonadas, sem asas, dois arcos") → 3 falhas (`conferencia-simular-erro-forma.md`); `--simular-erro` (o grampo do 46 sem ler o lado) → reprova nos números também (arco do lado mesial; a garra larga do 203 do lado errado).
- Cena isolamento com os nº 200, 205 e W8A, no 36 e no 46, em cada passo e animada: verde (`cenas/isolamento/conferencia-grampos.md`).
- O gerador de dente mudou durante esta sessão (raízes do 36, outro trabalho): o colo e a coroa não; as aberturas de assento dos tipos antigos saíram iguais até 0,1 µm e os contatos nos mesmos valores — a malha do grampo no dente difere bit a bit da do commit anterior só por isso (sem dente, bit a bit igual).

## O que o autor deve conferir

1. A forma geral das garras (saia + aba) e das asas comparada aos grampos que ele usa.
2. Altura do contato (JAC + 0,85 mm, abaixo da maior convexidade) e ângulo das pontas.
3. Espessuras e furos (desenhados, não medidos num exemplar).
4. Os grampos de pré-molar e anterior (206–212, 00, e o genérico) usam o colo da tabela (não há pré-molar nem incisivo no acervo); o encaixe deles está pendente (conferência auxiliar na arcada).
5. **Arco para mesial**: as referências citam a variação (último dente com preparo distal; o dente mais anterior num isolamento de vários dentes). Hoje o arco é sempre distal; quer uma opção `arco: 'mesial'`?
6. Na foto de referência (vista oclusal) o arco é mais aberto e a fita mais estreita que no modelo; as asas do modelo são mais largas (ver `referencias.md`). Ajustar à forma dos grampos que o autor usa?
7. **Numerados — variações entre fabricantes** (seguida a Golgran; ver tabela acima e `referencias.md`): o **26** sem asas (Golgran) × com asas (Hu-Friedy, KSK, Ivory); o **202** superior (Golgran) × inferior (KSK, YDM); o **208** pré-molar × "molares volumosos" (Odonto Up); o festão do **W8A** (leve na HF, profundo na Ivory/KSK).
8. **Numerados — forma desenhada**: todas as dimensões (tabela "Grampos numerados: tudo forma desenhada"); a garra larga do par 203/204 posta na **vestibular** do lado indicado (nenhuma fonte diz qual); o desnível do 211 (0,5 mm) e do 212 (1,5 mm); os arcos dos 210/211/212 (as fotos mostram arcos maiores, em borboleta, e o 212 com laterais mais retas); o 212 "com ajuste" (212SA ou adaptado no alicate) não está.
9. **Numerados — o que diverge das fotos** (folha comparativa): nas fotos as garras são placas mais planas com "pé" mesial e asas laterais dobradas; no modelo, a garra é a saia que abraça o colo e as asas continuam a aba. A fenda retangular (asa medial) dos 200–205 da Golgran não está; o topo do arco do 201, 202 e 205 é reto nas fotos e redondo no modelo. Quer que o gerador ganhe garra em placa e asa lateral dobrada?

## API

```js
const g = SlidexAcervo.objetos.grampo.criar(THREE, { tipo: 'molar-asas', qualidade: 'ultra' | 'padrao', dente: SlidexAcervo.objetos['dente-36'] /* ou dente-46, ou 'dente-36' */ });
const g205 = SlidexAcervo.objetos.grampo.criar(THREE, { numero: '205', dente: SlidexAcervo.objetos['dente-46'] });   // grampo nº 205
SlidexAcervo.objetos.grampo.numeros        // ['200', …, '212', '26', 'W8A', '00']
SlidexAcervo.objetos.grampo.catalogo['205'] // { nome, ref, asas, garras, arcos, dente, ladoIndicado }
g.numero, g.nome ("Grampo nº 205"), g.ficha    // o que o catálogo diz + garraLarga (203/204) neste lado
g.distal         // +1: a distal (e o arco) em +x (36); −1: em −x (46)
dente.modelo.add(g.grupo);                 // mesmas coordenadas do modelo do dente
g.pose('parado' | 'aberto' | 'assentado' | 'sobre-o-dente', { instantaneo, duracao });   // → segundos
g.estado.abertura (mm por garra), .assento 0..1, .descida (mm), .velGiro
onFrame((t, now, dt) => g.atualizar(dt));
g.furos(mundo?)  // [{ pos, eixo, lado }] na abertura atual (a pinça usa)
g.envoltoria()   // raio máximo por ângulo em planta (o lençol usa)
g.ancoras.pontaMV, .pontaDV, .pontaML, .pontaDL, .furoV, .furoL, .arco, .arcoMesial (dois arcos), .asaV, .garraV …
g.conferencia, g.assento, g.info
```

Coordenadas: as de `dente.modelo` (mm; eixo do dente = eixo y; JAC vestibular em y = 0; z vestibular (+); x = m·lado). O arco passa pela distal: +x no 36, −x no 46.
No `ver.html`: `?obj=grampo&numero=205` (e `&dente=dente-46`; `&azimute=-90&elevacao=70` = a vista de cima das fotos de catálogo).
Desempenho (CPU): padrão ~260 mil triângulos (numerados: 150 mil no 00 a 320 mil no 202), ~2,5 s (malha + calibração); ultra ~1,7× isso. Grampos iguais na mesma página reaproveitam a malha (cada um com o seu buffer).
