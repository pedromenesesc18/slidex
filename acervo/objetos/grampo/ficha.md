# grampo · grampos para isolamento absoluto

**Nível:** piloto (contato com o 36 e o 46 e lado do arco conferidos por QA automático; falta a conferência do autor).
**Arquivo:** `grampo.js` (script clássico; precisa de `../../nucleo/nucleo.js`; usa `../../materiais/isolamento.js` se carregado; com `../dente-36/dente-36.js` carregado e `opts.dente`, ajusta as garras de molar àquele dente). `arcada.mjs` (Node): um dente da arcada como hospedeiro, para a conferência auxiliar dos grampos de pré-molar e anterior.
**Licença:** MIT (código do Slidex). Nenhuma malha de terceiros: a forma é procedural.

![prévia](previa.png)

Prévias (ultra forçado no SwiftShader, sem GPU — a qualidade real só aparece numa GPU): `previas/parado.png`, `previas/aberto.png`, `previas/assentado.png` (no 36), `previas/molar-sem-asas.png`, `previas/pre-molar.png`. Uma por número: `previas/numero-<n>.png` (nº 200 … 212, 26, W8A, 00; qualidade **padrão**: hoje o ultra no SwiftShader estoura o brilho do aço — o bloom satura; vale para os tipos antigos também; numa GPU real, conferir).

## Grampos numerados (decisão do autor, 2026-11-28: "Grampos 200 até 212, além do 26, W8A e 00")

`numero: '205'` (ou `tipo: '205'`; aceita `205`, `'nº 205'`, `'w8a'`). Nome exibido "Grampo nº 205" (designação comercial comum a vários fabricantes; sem marca). Um preset por número em `NUMERADOS` (`grampo.js`), pela referência de catálogo (`referencias.md`: Golgran seguida; Hu-Friedy, KSK, YDM, Ivory, FORP-USP, Odonto Up). `SlidexAcervo.objetos.grampo.catalogo[n]` traz o que o catálogo diz.

| Nº | Dente indicado (catálogo seguido) | Asas | Garras | Arcos | Encaixe | Variação entre fontes |
|---|---|---|---|---|---|---|
| 200 | molares inferiores | sim | planas | 1 | 36 e 46 conferidos | — |
| 201 | molares superiores | sim | levemente festonadas | 1 | 36 e 46 conferidos | — |
| 202 | molares volumosos | sim (largas) | planas | 1 | 36 e 46 conferidos | superiores (Golgran) × inferiores (KSK, YDM, Odonto Up) |
| 203 | molares do lado **direito** (par do 204) | sim | planas, **assimétricas** | 1 | 36 e 46 conferidos (indicado: 46) | qual garra é a larga: nenhuma fonte diz (forma desenhada) |
| 204 | molares do lado **esquerdo** (par do 203) | sim | planas, **assimétricas** | 1 | 36 e 46 conferidos (indicado: 36) | idem |
| 205 | molares superiores volumosos | sim | levemente festonadas | 1 | 36 e 46 conferidos | — |
| 26 | molares (pouca retenção) | **não** | levemente festonadas | 1 | 36 e 46 conferidos | **com asas** na Hu-Friedy, KSK e Ivory; sup. (KSK, YDM) × inf. pequenos (HF, Ivory) |
| W8A | molares parcialmente erupcionados ou de forma irregular | não | festonadas (4 pontas) | 1 | 36 e 46 conferidos | festão leve (HF) × profundo (Ivory, KSK) |
| 206 | pré-molares | sim | festonadas | 1 | **pendente: o acervo não tem o dente** (auxiliar na arcada: 35/45) | — |
| 207 | pré-molares | sim | planas | 1 | pendente (auxiliar: 35/45) | — |
| 208 | pré-molares volumosos | sim (aba maior) | planas | 1 | pendente (auxiliar: 35/45) | "molares volumosos e decíduos" (Odonto Up) |
| 209 | pré-molares inferiores pequenos | sim | planas, pequenas; arco firme | 1 | pendente (auxiliar: 34/44) | — |
| 210 | incisivos e caninos (às vezes pré-molares) | sim | planas | **2** | pendente (auxiliar: 21/11) | — |
| 211 | anteriores e pré-molares | sim | planas, levemente desniveladas | **2** | pendente (auxiliar: 21/11) | — |
| 212 | incisivos e caninos, cervical (retração) | não | planas, a vestibular mais apical | **2** | pendente (auxiliar: 21/11) | o 212 "com ajuste" (212SA / adaptado no alicate) não está no preset |
| 00 | pré-molares pequenos; odontopediatria | sim | planas e estreitas; arco alto | 1 | pendente (auxiliar: 34/44) | caninos inferiores pequenos (HF), anteriores inferiores pequenos (Ivory) |

- **De molar** (200–205, 26, W8A — confirmados pelas referências): ajustados ao campo do 36 ou do 46, como o genérico.
- **De pré-molar e anterior** (206–212, 00): o acervo não tem o dente como objeto; usam o **colo da tabela de Wheeler** da classe (pré-molar: 2º pré-molar inferior 5,0 × 7,0; pré-molar pequeno — 209 e 00: 1º pré-molar inferior 5,0 × 6,5; anterior: incisivo central superior 7,0 × 6,0). Com o 36/46 em `opts.dente` eles **não** se ajustam ao molar (colo genérico; `info.denteIgnorado`). Conferência auxiliar: no colo do dente da classe na **arcada** do acervo (forma externa da tabela, sem estrutura interna).
- **Par 203/204**: a garra larga fica na vestibular do lado indicado (203 no 46, 204 no 36); fora dele, o mesmo grampo — girado para o arco ir à distal — tem a larga na lingual (conferido). O 203 no 46 é o espelho do 204 no 36.
- **Dois arcos** (210, 211, 212): um arco por mesial e outro por distal, simétricos; a abertura flexiona os dois.

## Tipos genéricos (sem número; os de antes, a malha não mudou)

| `tipo` | Nome | Observação |
|---|---|---|
| `molar-asas` | Grampo para molar com asas | o padrão (o da cena isolamento); garras ajustadas ao 36/46 |
| `molar-sem-asas` | Grampo para molar sem asas | garras mais largas; acabamento fosco |
| `pre-molar` | Grampo para pré-molar | colo genérico de pré-molar; desde 2026-11-28 não se ajusta mais a um molar passado em `opts.dente` (antes se ajustava ao 36, por engano) |

Regressão: com o mesmo dente, os dois tipos de molar saem **bit a bit** iguais aos de antes (posições, normais e índices em parado, aberto e assentado, no 36, no 46 e sem dente) — o código dos números só entra quando o preset usa os campos novos.

## Como é feito

Campo de distância (SDF) em mm, malhado em tempo de carga (surface nets adaptativo do núcleo, como o 36):

- **Garras:** lâmina de aço (espessura t) sobre uma "saia" em volta do eixo do dente: sobe íngreme junto do colo (62–64°) e dobra para uma **aba** quase horizontal (20–24°), onde fica o **furo** da pinça (perpendicular à aba). A borda interna segue o colo do dente; entre as duas **pontas** ela sobe (arqueada) e se afasta (folga): só as pontas tocam. A ponta é recortada só na borda (a lâmina não tem vinco).
- **Asas:** a parte alta da aba continua para mesial e distal, abrindo para fora.
- **Arco:** fita de aço (largura na vertical, espessura na horizontal) por distal, numa circunferência que passa pelas duas fixações e pelo ápice, inclinada para cima; unida às garras por união suave.
- **Abertura:** flexão do arco na CPU (cada garra vai para fora; o ápice do arco fica; as pontas mesiais abrem um pouco mais), com as normais transformadas (J⁻ᵀ).
- **Lado (2026-11-28):** o arco passa **sempre pela distal**. O grampo lê o lado do dente (`D.internos.LADO` depois de `definirLado`; ou `opts.lado`: '36' | '46' | −1 | +1) e constrói **toda** a geometria — garras, asas, furos, arco, âncoras, pontas de contato, abertura — num referencial anatômico u (distal +), levado ao modelo por x = sx·u com sx = −lado: no 36, sx = +1 (o grampo de antes, **vértice por vértice**: hashes de posições, normais e índices iguais antes/depois em todas as poses e tipos, e também o lençol e a pinça); no 46, sx = −1 e o campo do grampo é campoU(−x) (a malha nasce do campo espelhado; nada de inverter índices). `grampo.distal` = sx. Antes, no 46 o arco saía pela mesial (L-2026-11-27-01). Referências reais da orientação: `referencias.md`.
- **Ajuste ao dente (36 ou 46):** o raio do colo é tirado do **campo do próprio dente** (bissecção) em cada direção; a altura do contato é JAC + 0,85 mm, limitada a 0,55 mm abaixo da maior convexidade daquela direção; cada ponta é calibrada para encostar (0,03 mm) e, no fim, cada garra abre até a menor distância ao dente ser 0,02 mm (contato sem penetrar).
- **Aço:** acetinado (fosco no sem asas), escovado "em volta" do eixo e reflexo anisotrópico (tangentes na malha).
- **Grampos numerados (2026-11-28):** os campos novos dos presets — garras por lado (`porLado.V/L`: fim da garra, asa, folga, festão, desnível), **grampo em par** (`ladoIndicado`: fora do lado indicado o mesmo grampo vai girado e a garra larga passa à lingual), **desnível** (a garra desce mais: a altura do contato baixa `desnivel` mm) e **dois arcos** (`arcos: 2`: o mesmo arco pela mesial, `fazerArco(−1)`; a abertura flexiona os dois, simétrica, sem a rotação das pontas mesiais) — e o colo genérico por classe (`pre-molar-pequeno`, `anterior`). `construcao.parteU(u, y, z)` diz a que peça pertence um ponto (garra V/L, arco, arco mesial): é com ela que a conferência mede a forma na malha.

## Medidas (`medidas` no módulo)

| Medida | Valor | Origem |
|---|---|---|
| Colo do molar (genérico) | MD 9,0 · VL 9,0 mm | Wheeler: primeiro molar inferior (o mesmo do 36) |
| Colo do pré-molar (genérico) | MD 5,0 · VL 7,0 mm | Wheeler: segundo pré-molar inferior |
| Espessura da lâmina | 1,15 / 1,2 / 1,0 mm | forma desenhada (exemplar de aço de mola ~1 mm) |
| Furo | Ø 1,9 / 2,0 / 1,7 mm | forma desenhada (cabe a ponta da pinça, Ø 1,3) |
| Arco: largura × espessura | 3,0 × 1,35 / 3,5 × 1,4 / 2,6 × 1,2 mm | forma desenhada sobre fotos de catálogo |
| Arco: afastamento distal / subida | 4,8 / 4,2 mm (molar com asas) | forma desenhada |
| Pontas (ângulo a partir do meio da garra) | ±40° / ±42° / ±38° | forma desenhada (ângulos diedros do colo) |
| Colo do pré-molar pequeno (genérico; 209, 00) | MD 5,0 · VL 6,5 mm | Wheeler: primeiro pré-molar inferior (a tabela da arcada) |
| Colo do anterior (genérico; 210–212) | MD 7,0 · VL 6,0 mm | Wheeler: incisivo central superior (a tabela da arcada) |

### Grampos numerados: tudo forma desenhada

Nenhum catálogo dá medidas em mm (ver `referencias.md`). Do catálogo vêm só as características (asas, garras planas/festonadas, um/dois arcos, assimetria, desnível, dente indicado), e é isso que a conferência mede na malha. Os números abaixo (mm e graus) são **forma desenhada** sobre as fotos Golgran (proporções) e o colo da classe; **para o autor conferir**.

| Nº | Lâmina t | Aba L | Pontas ±φ | Fim da garra φ | Asa até φ | Festão (arcoBorda) | Folga da borda entre as pontas | Arco: largura × espessura | Arco: afastamento × subida | Furo Ø |
|---|---|---|---|---|---|---|---|---|---|---|
| 200 | 1,15 | 6,2 | 40° | 53° | 70° | 0,7 | 0,8 | 3 × 1,35 | 4,6 × 5 | 1,9 |
| 201 | 1,15 | 6,2 | 40° | 54° | 72° | 1,15 | 0,75 | 3 × 1,35 | 4,6 × 4,2 | 1,9 |
| 202 | 1,15 | 6,8 | 40° | 56° | 76° | 0,75 | 0,85 | 3,3 × 1,35 | 5,2 × 4,4 | 1,9 |
| 203 | 1,15 | 6,2 | 40° | 53° | 70° | 0,7 | 0,8 | 3 × 1,35 | 4,4 × 4,8 | 1,9  (V: fimPhi 60, asaPhi 80, asaV0 2,8; L: fimPhi 50, asaPhi 66, asaV0 3,6) |
| 204 | 1,15 | 6,2 | 40° | 53° | 70° | 0,7 | 0,8 | 3 × 1,35 | 4,4 × 4,8 | 1,9  (V: fimPhi 60, asaPhi 80, asaV0 2,8; L: fimPhi 50, asaPhi 66, asaV0 3,6) |
| 205 | 1,15 | 6,6 | 40° | 56° | 76° | 1 | 0,8 | 3,3 × 1,35 | 5 × 4,2 | 1,9 |
| 206 | 1 | 5,2 | 38° | 50° | 72° | 1,4 | 0,55 | 2,6 × 1,2 | 4,4 × 3,6 | 1,7 |
| 207 | 1 | 5,2 | 38° | 50° | 72° | 0,55 | 0,6 | 2,6 × 1,2 | 4 × 3,6 | 1,7 |
| 208 | 1 | 5,8 | 38° | 50° | 76° | 0,55 | 0,6 | 2,6 × 1,2 | 4,2 × 3,6 | 1,7 |
| 209 | 1 | 4,8 | 38° | 50° | 72° | 0,5 | 0,55 | 3 × 1,4 | 4,2 × 3,2 | 1,7 |
| 210 | 1 | 5,2 | 34° | 46° | 68° | 0,55 | 0,5 | 2,8 × 1,1 | 6 × 5 (×2) | 1,7 |
| 211 | 1 | 5,2 | 34° | 46° | 68° | 0,55 | 0,5 | 2,8 × 1,1 | 5,6 × 5,4 (×2) | 1,7  (V: desnivel 0,5) |
| 212 | 1 | 5,2 | 36° | 52° | — | 0,45 | 0,5 | 3 × 1,2 | 4,5 × 7,5 (×2) | 1,7  (V: desnivel 1,5) |
| 26 | 1,2 | 6,8 | 42° | 56° | — | 1,1 | 0,85 | 3 × 1,4 | 4,8 × 4 | 2 |
| W8A | 1,2 | 6,8 | 44° | 58° | — | 1,6 | 0,9 | 3,2 × 1,4 | 5,6 × 3,4 | 2 |
| 00 | 1 | 4,6 | 38° | 46° | 72° | 0,5 | 0,5 | 2,4 × 1,1 | 3,6 × 5 | 1,7 |

Festão = quanto a borda interna sobe entre as duas pontas (planas ≤ 0,75; levemente festonadas 1,0–1,15; festonadas 1,4–1,6). V/L: valores da garra vestibular/lingual no lado indicado (203/204) ou o desnível da vestibular (211, 212).

## Poses

`parado` (em repouso: garras 0,7 mm mais fechadas que no dente — a pré-carga da mola; 12 mm acima) · `aberto` (2,4 mm por garra) · `assentado` (no colo; a coreografia abre antes, desce e só então fecha) · `sobre-o-dente` (aberto, na altura do colo).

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
