# grampo · grampos para isolamento absoluto

**Nível:** piloto (contato com o 36 e o 46 e lado do arco conferidos por QA automático; falta a conferência do autor).
**Arquivo:** `grampo.js` (script clássico; precisa de `../../nucleo/nucleo.js`; usa `../../materiais/isolamento.js` se carregado; com `../dente-36/dente-36.js` carregado e `opts.dente`, ajusta as lâminas de molar àquele dente). `silhuetas.py` (Python, só para regerar os dados): vetoriza a silhueta de cada foto Golgran e grava o bloco `SILHUETAS` dentro de `grampo.js`. `arcada.mjs` (Node): um dente da arcada como hospedeiro, para a conferência auxiliar dos grampos de pré-molar e anterior.
**Licença:** MIT (código do Slidex). Nenhuma malha de terceiros: a forma é procedural; da foto de catálogo só entra o **contorno vetorizado** (polígono em mm, sem a imagem, sem marca nem gravação).

![prévia](previa.png)

Prévias (qualidade **padrão**: o ultra no SwiftShader, sem GPU, estoura o brilho do aço — o bloom satura; numa GPU real, conferir): `previa.png`, `previas/parado.png`, `previas/aberto.png`, `previas/assentado.png` (no 36) e uma por número, `previas/numero-<n>.png` (nº 200 … 212, 26, W8A, 00).

**Ultra (2026-12-06, RTX 3060):** o estouro não era do SwiftShader (GPU e SwiftShader dão a mesma imagem): era o bloom, que passava o pixel inteiro do aço acima do limiar. Corrigido em `render/render.js` (bloom só do excesso, com teto): `previas/ultra.png` (nº 200 parado; `SLIDEX_GPU=1 node acervo/ferramentas/previa.mjs objeto grampo --pose parado --extra "numero=200" --saida acervo/objetos/grampo/previas/ultra.png`). As prévias acima seguem em padrão até serem refeitas com a câmera original. **Contorno:** a malha usa o anel da foto suavizado (Catmull-Rom centrípeto interpolante; furos inteiros, contorno de fora a meia força, quinas > 55° vivas) — os furos deixaram de ser octógonos; IoU × contorno cru da foto ≥ 0,938 em todos os números (`conferencia/conferencia.md`).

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

**Da foto Golgran (proporção da foto, em mm pela escala do furo Ø 1,9 mm)** — contorno, largura × altura, fita do arco, posição do arco, C (abertura em repouso), furo e fenda, pontas (no C). **Do catálogo** (texto Golgran, apoio das outras marcas): dente indicado, asas, garras planas/festonadas, um/dois arcos, par 203/204, desnível. **Da tabela** (Wheeler): o colo genérico da classe. **Forma desenhada** (a foto de cima não mostra; para o autor conferir): o Ø do furo (a escala), a espessura da chapa, a dobra da lâmina (64°, L1 1,9–2,4 mm, raio 1,2–1,4), a inclinação das placas (4°), a altura do contato, o festão em mm, a subida do arco, o desnível (211: 0,5; 212: 1,5 mm), qual garra do 203/204 é a vestibular, e nos de dois arcos qual garra da foto é a vestibular (a de baixo).

| Nº | Largura × altura (foto, mm) | Fita do arco: largura (foto) | Arco: borda de dentro / de fora a partir do eixo (foto) | Meia abertura do C em repouso (foto) | Furo / fenda (foto, mm) | Pontas: u distal / mesial (ponto do C da foto que chega primeiro ao colo) | Abertura até o colo Δ por garra (genérico; no 36 V/L) | Chapa t | Festão | Subida do arco |
|---|---|---|---|---|---|---|---|---|---|---|
| 200 | 19,8 × 24,0 | 3,45 | 13,63 / 17,08 | 2,53 | Ø 1,71 · fenda 2,9 × 1,4 | 3,17 / 3,23 | 4,01 / 4,01; 3,96 / 3,69 | 1,00 | 0,70 | 5,0 |
| 201 | 16,4 × 22,1 | 3,75 | 9,15 / 12,90 | 2,11 | Ø 1,71 · fenda 2,6 × 1,6 | 3,27 / 3,11 | 4,25 / 4,25; 4,19 / 3,92 | 1,00 | 1,15 | 4,2 |
| 202 | 18,1 × 20,2 | 3,36 | 8,79 / 12,15 | 2,61 | Ø 1,84 · fenda 2,8 × 1,6 | 3,47 / 3,68 | 3,89 / 3,89; 3,82 / 3,51 | 1,00 | 0,75 | 4,4 |
| 203 | 18,1 × 23,1 | 3,86 | 10,72 / 14,58 | 2,43 | Ø 1,96 | 3,43 / 2,76 | 4,06 / 3,82; 3,97 / 3,43 | 1,00 | 0,70 | 4,8 |
| 204 | 18,1 × 23,1 | 3,86 | 10,72 / 14,58 | 2,43 | Ø 1,96 | 3,61 / 3,49 | 3,82 / 4,06; 3,90 / 3,70 | 1,00 | 0,70 | 4,8 |
| 205 | 19,1 × 20,4 | 3,25 | 9,15 / 12,40 | 3,12 | Ø 1,79 · fenda 2,7 × 1,4 | 3,85 / 4,01 | 3,45 / 3,45; 3,34 / 3,01 | 1,00 | 1,00 | 4,2 |
| 206 | 16,4 × 17,1 | 3,31 | 6,46 / 9,77 | 2,44 | Ø 1,70 | 1,97 / 1,92 | 2,23 / 2,23 | 0,90 | 1,50 | 3,6 |
| 207 | 14,8 × 19,1 | 3,14 | 8,69 / 11,83 | 1,18 | Ø 1,81 | 1,75 / 1,75 | 3,35 / 3,35 | 0,90 | 0,55 | 3,6 |
| 208 | 14,9 × 18,7 | 3,14 | 8,50 / 11,64 | 1,35 | Ø 1,80 | 1,74 / 1,79 | 3,21 / 3,21 | 0,90 | 0,55 | 3,6 |
| 209 | 14,4 × 11,9 | 3,00 | 4,61 / 7,60 | 1,58 | Ø 1,78 | 1,26 / 1,26 | 2,56 / 2,56 | 1,00 | 0,50 | 3,2 |
| 210 | 32,7 × 17,0 | 4,34 | 9,15 / 13,49 | 0,71 | Ø 1,67 | 2,56 / 2,54 | 2,88 / 3,02 | 0,90 | 0,55 | 5,0 |
| 211 | 30,2 × 16,5 | 4,37 | 7,79 / 12,16 | 0,69 | Ø 1,33 | 1,73 / 1,69 | 2,98 / 3,04 | 0,90 | 0,55 | 5,4 |
| 212 | 32,1 × 21,6 | 4,37 | 9,40 / 13,76 | 0,55 | — (sem furo) | 1,29 / 1,35 | 2,79 / 3,05 | 0,90 | 0,45 | 7,5 |
| 26 | 17,5 × 19,8 | 3,77 | 11,54 / 15,32 | 1,85 | Ø 1,69 | 3,20 / 3,46 | 4,06 / 4,06; 4,14 / 3,83 | 1,00 | 1,10 | 4,0 |
| W8A | 20,5 × 21,2 | 3,80 | 14,19 / 17,99 | 2,98 | Ø 1,77 | 2,85 / 2,33 | 4,32 / 4,32; 4,25 / 4,02 | 1,00 | 1,60 | 3,4 |
| 00 | 14,2 × 16,9 | 3,21 | 8,75 / 11,96 | 1,09 | Ø 1,85 | 1,25 / 1,30 | 2,97 / 2,97 | 0,90 | 0,50 | 5,0 |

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

`node acervo/objetos/grampo/conferir.mjs` → `conferencia/conferencia.md` (tudo verde; padrão):

- **Silhueta × foto, os 16**: a planta da malha em repouso × o contorno vetorizado da foto Golgran, na mesma grade de 0,1 mm: **IoU 0,95–0,99** (critério ≥ 0,93). O que sobra é a borda arredondada da chapa, a lâmina junto das pontas e os furos (o furo de 1,9 mm na malha de 0,085 mm).
- **Catálogo na malha**: asas (com asas, a placa da garra chega à largura do arco: −0,7 a +1,6 mm; sem asas — 26, W8A — fica 1,3–1,6 mm mais estreita; nos de dois arcos, pela silhueta), garras (queda da borda: planas 0,54–0,92 mm; levemente festonadas — 201, 205, 26 — 1,24–1,42; festonadas — 206, W8A — 1,86–1,96), arcos (1: nada do arco na mesial; 2 — 210, 211, 212 — um de cada lado), desnível da garra vestibular (211: 0,49 mm; 212: 1,50 mm), pontas no colo genérico da classe (0,02–0,05 mm) e os apelidos (`molar-asas` → 200, `molar-sem-asas` → 26, `pre-molar` → 206).
- **Encaixe dos de molar (200–205, 26, W8A) no 36 e no 46**: as quatro pontas tocam (0,020–0,036 mm), cada contato **abaixo da maior convexidade** daquela face (contato a 1,2–2,4 mm da JAC; maior convexidade a 2,2–3,3 mm na vestibular, 4,3–5,0 na lingual), **nada entra** (0,020 mm), **só 4 regiões** a < 0,1 mm do dente, **arco pela distal** (3,9–9,2 mm além da face distal; `lado.mjs`), pontas/furos/âncora do lado certo; no 46, o espelho do grampo do 36 (0,085–0,103 mm; tolerância 1,5 × o passo); o 203 no 46 é o espelho do 204 no 36.
- **Par 203/204**: área da garra (planta da malha, no dente) ≈ 80,5 × 68,5 mm²: no lado indicado a larga é a vestibular; no outro, a lingual (36 e 46).
- **Pinça segurando o nº 200** (o padrão): cabos para a **mesial** no 36 (x = −128 mm) e no 46 (+128 mm). **Lençol** (127 mm) com o nº 200 assentado: nada dentro do dente nem do grampo em esticado, no-arco e sobre-grampo (folgas 0,15–2,2 mm até o dente, 0,27–1,06 até o grampo).
- **Pré-molares e anteriores (206–212, 00): encaixe pendente — o acervo não tem o dente.** Conferência auxiliar na **arcada** (`arcada.mjs`): 206–208 no 35 e no 45, 209 e 00 no 34 e no 44, 210–212 no 21 e no 11 — 4 pontas tocam (0,020 mm), nada entra, contatos abaixo da maior convexidade, arco(s) do lado certo.
- **Provas de que as regras pegam o erro**: `--simular-erro` (o grampo do 46 sem ler o lado) reprova (arco do lado mesial; `conferencia-simular-erro.md`); `--simular-erro-forma` (o catálogo do 207 trocado por "festonadas, sem asas, dois arcos") reprova nas três (`conferencia-simular-erro-forma.md`).
- **Cena isolamento** (`node acervo/cenas/isolamento/conferir.mjs`, e com `--grampo 200,205,W8A`): verde no 36 e no 46, cada passo, instantâneo e animado. Para isso o **lençol** ganhou uma linha (`usarGrampo`): numa direção sem garra (o vão mesial de um grampo estreito, como o W8A real) o furo fica ≥ 0,6 mm além do raio da coroa naquela altura — com o nº 200 nada muda.
- Referências reais: `referencias.md` (as do lado do arco + as dos numerados, com a decisão Golgran e o lado a lado) — `node acervo/ferramentas/referencias.mjs grampo`.

## O que o autor deve conferir

1. **A forma de cada número contra os grampos dele** (Golgran): `folha-comparativa-*.jpg` e `cartela.jpg` (scratchpad da sessão; caminhos em `referencias.md`). A planta (vista de cima) é a da foto; as **alturas** são forma desenhada: a lâmina (64°, desce ~2 mm do terço cervical ao colo), as placas quase planas, a subida do arco (3,2–7,5 mm).
2. **A foto do catálogo foi lida como vista de cima** (ortográfica). A câmera da Golgran é um pouco oblíqua: o arco (alto) aparece mais longe das garras do que está — no modelo o arco fica 3,9–9,2 mm além da face distal (no W8A e no 200, os mais longes). Encurtar?
3. **Escala**: o furo da pinça Ø 1,9 mm em todos os números (forma desenhada). Se o autor medir um grampo dele (largura total, ou o furo), a escala de todos se corrige com um número.
4. **Pontas**: os cantos do C da foto; a abertura de cada garra até o colo (Δ 2,3–5,0 mm) sai daí. O W8A em repouso tem as pontas mesiais encostadas (na foto também): abre 5 mm por garra até o colo do 36.
5. **Par 203/204**: a garra larga posta na **vestibular** do lado indicado (nenhuma fonte diz qual).
6. **Dois arcos (210, 211, 212)**: a foto foi lida como vista incisal, com a garra de baixo na vestibular; o desnível do 211 (0,5 mm) e do 212 (1,5 mm) é desenhado. O 212 "com ajuste" (212SA) não está.
7. **"Asas laterais dobradas"** (as abas dos 200–205 vistas de lado na foto): entram planas, no plano da placa.
8. **Arco para mesial** (variação citada nas referências): hoje o arco é sempre distal; quer uma opção `arco: 'mesial'`?
9. Os de pré-molar e anterior usam o colo da tabela (não há pré-molar nem incisivo no acervo); o encaixe deles está pendente (auxiliar na arcada).

## API

```js
const g = SlidexAcervo.objetos.grampo.criar(THREE, { numero: '205', qualidade: 'ultra' | 'padrao', dente: SlidexAcervo.objetos['dente-46'] /* ou dente-36, ou 'dente-36' */ });
SlidexAcervo.objetos.grampo.criar(THREE, { tipo: 'molar-asas' })   // apelido: o nº 200
SlidexAcervo.objetos.grampo.numeros        // ['200', …, '212', '26', 'W8A', '00']
SlidexAcervo.objetos.grampo.apelidos       // { 'molar-asas': '200', 'molar-sem-asas': '26', 'pre-molar': '206' }
SlidexAcervo.objetos.grampo.catalogo['205'] // { nome, ref, asas, garras, arcos, dente, ladoIndicado }
SlidexAcervo.objetos.grampo.silhuetas['205'] // o contorno da foto (mm), cantos, C, furos, arco
g.numero, g.nome ("Grampo nº 205"), g.ficha    // o que o catálogo diz + garraLarga (203/204) neste lado
g.distal         // +1: a distal (e o arco) em +x (36); −1: em −x (46)
dente.modelo.add(g.grupo);                 // mesmas coordenadas do modelo do dente
g.pose('parado' | 'aberto' | 'assentado' | 'sobre-o-dente', { instantaneo, duracao });   // → segundos
g.estado.abertura (mm por garra), .assento 0..1, .repouso 0..1 (a forma da foto), .descida (mm), .velGiro
onFrame((t, now, dt) => g.atualizar(dt));
g.furos(mundo?)  // [{ pos, eixo, lado }] na abertura atual (a pinça usa)
g.envoltoria()   // raio máximo por ângulo em planta (o lençol usa)
g.ancoras.pontaMV, .pontaDV, .pontaML, .pontaDL, .furoV, .furoL, .arco, .arcoMesial (dois arcos), .asaV, .asaL, .garraV, .garraL
g.construcao.delta  // abertura de cada garra da foto até o colo (mm)
g.conferencia, g.assento, g.info
```

Coordenadas: as de `dente.modelo` (mm; eixo do dente = eixo y; JAC vestibular em y = 0; z vestibular (+); x = m·lado). O arco passa pela distal: +x no 36, −x no 46.
No `ver.html`: `?obj=grampo&numero=205&pose=parado` (e `&dente=dente-46`; `&azimute=-90&elevacao=70` ≈ a vista de cima das fotos de catálogo).
Desempenho (CPU): padrão 200–260 mil triângulos, 1,5–4 s (malha + calibração no dente); ultra ~1,7× isso. Grampos iguais na mesma página reaproveitam a malha (cada um com o seu buffer).
