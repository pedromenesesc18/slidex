# dente-36 · primeiro molar inferior esquerdo, com canais

**Nível:** piloto (anatomia conferida por QA automático; falta a conferência do autor).
**Arquivo:** `dente-36.js` (script clássico; precisa de `../../nucleo/nucleo.js` e de `../dente/dente.js`, o **gerador de dente**, antes; usa `../../materiais/materiais.js` se carregado). `dente-36.js` é só a **espécie 36** (as tabelas: contorno da coroa, cúspides, cristas, sulcos, raízes, câmara, cornos, canais, acesso, caixa…) e o registro do objeto; a máquina (campo, malhas, poses, cortes, acesso, canais, esfera) está no gerador e é a mesma do 46 (`../dente-46`, o espelho).

**Gerador (desde 27/11/2026):** a separação dados × máquina não mudou o 36 — campo idêntico em 100 mil pontos (6 campos + acesso + cavidade), malhas inteiro/acesso/cortes padrão e ultra com os mesmos vértices e índices, mesmas linhas centrais, âncoras, plano, esfera e morph; as malhas pré-geradas foram regeradas só porque a chave do cache inclui o texto da função do campo (as amostras do campo e o conteúdo são os mesmos; ver o relatório da mudança).
**Licença:** MIT (código do Slidex). Nenhuma malha de terceiros: a forma é procedural.

![prévia](previa.png)

Prévias por pose (ultra, capturadas no SwiftShader, sem GPU): `previas/inteiro.png`, `previas/corte-longitudinal.png`, `previas/corte-transversal.png`, `previas/explodido.png`, `previas/raiox.png`, `previas/acesso.png`, `previas/acesso-oclusal.png` (acesso visto de oclusal), `previas/acesso-corte.png`, `previas/abertura.png` (abertura na metade, `abrir(0.5)`), `previas/acesso-corte-preparado.png` (os três canais preparados pela 25/.08) e `previas/preparo-meio.png` (`preparo(0.5, 'MV')`: o MV preparado até a metade do caminho).

## Como é feito

Campo de distância (SDF) em milímetros, malhado em tempo de carga (surface nets adaptativo + um passo de Newton até a superfície + normais do gradiente do campo). Nada é desenhado à parte:

- **Coroa:** contorno lateral (superelipse de expoente 3 com meias-larguras mesial, distal, vestibular e lingual por altura) ∩ face oclusal. A face oclusal é a união suave de cinco cúspides (cones com vertente interna mais suave, a crista triangular, e externa mais íngreme) e duas cristas marginais; os **sulcos nascem onde as vertentes de cúspides vizinhas se encontram**, e as fissuras, fossetas e sulcos suplementares são escavados por cima.
- **Raízes:** cilindros generalizados ao longo de um eixo curvo (centro e larguras por altura), ápice arredondado; a mesial tem depressões nas faces mesial e distal (corte em "rim"); a distal, só na face voltada para a furca. Unidas ao tronco por união suave (furca em arco).
- **Camadas:** a junção amelodentinária é o dente **encolhido** pela espessura do esmalte (forma suave, sem as fissuras); o cemento é uma faixa na raiz; a polpa é a câmara (o contorno cervical da coroa encolhido, com cornos sob as cúspides) ∪ três canais **no eixo de cada raiz** (centro da raiz + deslocamento VL proporcional à largura dela), afinando até o forame.
- **Corte:** as metades são a malha dividida no plano (geometria de verdade: AO, sombra e profundidade enxergam o corte) e a **tampa** é o próprio campo amostrado no plano (textura de meia precisão), pintada no shader: esmalte com prismas, junção amelodentinária, dentina com linhas de crescimento e túbulos, pré-dentina, polpa, cemento.

## Medidas de origem (`medidas` no módulo)

| Medida | Valor | Origem |
|---|---|---|
| Coroa, cérvico-oclusal | 7,5 mm | tabela de Wheeler (Nelson & Ash) |
| Raiz mesial | 14 mm | tabela de Wheeler |
| Coroa MD / colo MD | 11,0 / 9,0 mm | tabela de Wheeler |
| Coroa VL / colo VL | 10,5 / 9,0 mm | tabela de Wheeler |
| Curvatura da JAC mesial / distal | 1,0 / 0,0 mm | tabela de Wheeler |
| Raiz distal | ~13 mm | forma desenhada ("mais curta que a mesial") |
| Curvatura do canal mesial (Schneider, vista clínica) | **23,0°** (MV e ML) | faixa da literatura: 25,2 ± 6,0° (11–40°) em micro-CT de 50 primeiros molares de 2 raízes (Tang et al. 2025); 24,3° (MV) e 22,4° (ML) (Gu et al. 2010) — `referencias.md` |
| Curvatura do canal distal (Schneider, vista clínica) | **13,1°** | 13,7° no canal DV (Gu et al. 2010, micro-CT) — `referencias.md` |
| Direção das curvas (vista clínica) | as duas para distal | 90–91 % dos mesiais e 97–100 % dos distais curvam para distal (CBCT, 312 primeiros molares; Chuppani Dastgerdi et al. 2020) |
| Ângulo entre as raízes (faces da furca, 5 mm abaixo dela) | **23,6°** | 29,5 ± 9,2° (11,3–46,7°) entre as raízes mesial e distal na vista vestibular (Qiu et al. 2024, micro-CT; o artigo não diz como traçou as retas: aqui, retas ajustadas às faces da furca) |
| Inclinação da raiz distal (eixo, furca → ápice) | **12,8° para distal** | forma desenhada (a literatura dá a direção, não o número); ápice distal 1,35 mm mais para distal que antes |
| Forma das curvas (centros `cm` por altura) | — | forma desenhada (não é um indivíduo): mesial vai para mesial no terço cervical e curva para distal no médio/apical; distal com curva parabólica para distal |
| Tronco radicular (furca) | ~3 mm V, ~4 mm L | forma desenhada |
| Esmalte | ~2,35 cúspide · ~1,5 fossa · ~1,3 axial | forma desenhada |
| Câmara: assoalho / teto / cornos MV, ML | JAC / 1,8 / 3,05, 3,15 mm acima da JAC | forma desenhada (assoalho no nível da JAC) |
| Canais | MV e ML (Vertucci IV, dois forames) + D achatado VL | forma desenhada |

"Forma desenhada" = valor escolhido para parecer certo, **não** número de aula. São esses os pontos que o autor deve conferir.

## Conferências feitas (automáticas)

`bash acervo/ferramentas/conferir-dente.sh dente-36` (ou o atalho `conferir-dente-36.sh`) → `secoes/conferencia.md` (saída completa do `scripts/geometria.py` sobre 12 cortes do campo, 40 px/mm):

- **eixo** do corte longitudinal: o contorno se divide na furca em duas partes alongadas — raiz mesial (alongamento 4,9; eixo curvo: para mesial no terço cervical, para distal no médio e no apical) e raiz distal (3,5; inclinada para distal, eixo a 77,5° da horizontal, e curva para distal no terço apical) — desde o ajuste de 2026-11-28 (antes: distal 84°, quase vertical).
- **checar** polpa × dente em todos os cortes: **nada sai pela parede** (0,00 % fora), critério do snapshot "nada a apontar" em todos; canal D **no eixo** (desvio 0 % da linha média no corte VL distal; 4 % no MD central).
- Raiz mesial no corte VL (plano no eixo MD da raiz desde 2026-11-28: a raiz é inclinada): MV e ML separados (distância ≥ 0,8 mm, `--longe-de`), parede ≥ 1,25 mm; canal D no eixo da raiz distal (desvio 0 %).
- Transversais (2, 5,6, 8, 10,5 e 12,5 mm abaixo da JAC): cada canal dentro da sua raiz; parede mínima 0,84 mm (face distal da raiz mesial, a "zona de perigo") a 5,6 mm; 0,56 mm a 12,5 mm.
- Parede < 0,8 mm só nos 3 mm apicais (a raiz afina até o ápice) e no forame do D, que sai pelo lado distal do ápice, ~0,5 mm antes dele — o critério do snapshot aceita (saída pela ponta).
- Plano do corte longitudinal ajustado pelos eixos dos canais MV e D: resíduo médio 0,16 mm.

### Acesso e canais (automáticas)

`node acervo/objetos/dente-36/conferir.mjs` (= `node acervo/objetos/dente/conferir.mjs --dente dente-36`) → `secoes/acesso/conferencia.md` (18 cortes do campo com acesso em `secoes/acesso/`):

- `geometria.py checar` em todos os cortes: os 26 contornos de polpa que ficam (canais) dentro do dente, **critério do snapshot: nada a apontar** em todos.
- Paredes: abaixo das fossas e sulcos da face oclusal, a parede lateral tem **≥ 2,20 mm** até as faces axiais; o assoalho, **2,38 mm** até a superfície externa (furca). Nenhuma perfuração.
- Entradas MV, ML e D: 13/13 raios verticais (centro e anel) chegam a cada entrada sem tocar o dente.
- O resto não muda: campo com o mesmo sinal em 100 % dos pontos longe da cavidade e dos canais (valor idêntico perto das superfícies), e 100 % dos vértices das malhas do dente inteiro longe da cavidade estão, idênticos, na malha com acesso.
- Abertura: com `abrir(0,001)` o fundo fica rente à face oclusal; com `abrir(1)`, a malha final.

## O que o autor deve conferir antes de "conferido"

1. Altura das cúspides e profundidade das fossas (fossa central ~2 mm abaixo da ML).
2. Curvatura das raízes (ajustada em 2026-11-28, decisão do autor): mesial 23,0° e distal 13,1° (Schneider, vista clínica), distal inclinada 12,8° para distal, ângulo da furca 23,6° — dentro da faixa da literatura (seção "Curvatura das raízes"); a FORMA da curva é desenhada. Comprimento da distal (13 mm).
3. Forma da câmara (cornos, assoalho) e posição das entradas dos canais.
4. Configuração dos canais mesiais (IV com dois forames) — os canais são a tabela `canais` da espécie (em `dente-36.js`).
5. Espessura do esmalte e posição da JAC (curvatura mesial 1 mm).
6. **Acesso:** contorno e extensão (MD 4,6 → 5,2 mm, VL 3,8 → 4,4 mm, do assoalho à face oclusal), divergência de 5°, cavidade só pela câmara e pelas entradas (forma geral "da câmara", não um desenho de livro); polpa recuada 0,3 mm nas entradas.
7. **Linhas centrais:** a entrada é onde a seção da polpa salta para a câmara (fica ~0,3–0,4 mm abaixo do assoalho); comprimentos 14,07 / 14,22 / 13,06 mm são da entrada ao forame do modelo, não comprimentos de trabalho.
8. **Canal preparado** (lima 25/.08 no CT = canal − 1 mm): seção "Canal PREPARADO" — paredes remanescentes medidas, o alargamento cervical da lima de conicidade constante, a polpa residual no achatamento do D.

## Acesso coronário (poses `acesso` e `acesso-corte`)

A cavidade é tirada no **campo de distância** (subtração suave, `campoAcesso`): dente, esmalte e corpo menos a cavidade; o corpo também perde o espaço dos canais (a dentina fica com o canal aberto, com 0,02 mm de folga em volta da polpa); a polpa perde a câmara. A malha é gerada como a do dente inteiro (surface nets, mesmas opções), na primeira vez que uma pose de acesso é pedida (ou com `preparar('acesso')`), e fica no **cache do núcleo** com chave própria (o campo é outro). Pré-gerada em `nucleo/cache/dente-36.acesso.padrao.malha.js` e `.ultra.malha.js` (inclui as linhas centrais dos canais).

**O que é derivado do modelo** (nada desenhado à parte):

- **Contorno no nível do assoalho** = a projeção da câmara pulpar (a mesma superelipse que desenha a câmara, com as meias-larguras `CAMARA`) unida às seções das **entradas** dos canais (elipses tiradas da polpa, 1 mm abaixo do assoalho, pelos momentos da seção: MV e ML Ø 0,96 × 0,81 mm, D Ø 2,08 × 1,05 mm).
- **Acesso em linha reta**: acima de cada entrada o contorno sobe na vertical (prisma), então raios verticais de oclusal chegam a todas as entradas (conferido). A lima que segue um canal sobe na direção do trecho do canal logo abaixo da entrada; ela passa pela cavidade sem tocar nas paredes (conferido na ficha da lima).
- **Fundo** = o próprio assoalho da câmara do modelo; o teto e a polpa da câmara saem; a polpa dos canais fica.

**O que é escolha de desenho** (para o autor conferir):

| Escolha | Valor | Onde muda |
|---|---|---|
| Divergência das paredes para oclusal | 5° por parede, a partir do nível do teto da câmara (1,8 mm acima da JAC) | espécie: `acesso.divergencia` (e `acesso.apartirDe`, padrão = teto) |
| Arredondamento da borda cavo-superficial e dos ângulos internos | 0,3 mm | espécie: `acesso.arredondamento` |
| Polpa recuada na entrada (o canal aparece como um furo com polpa no fundo) | 0,3 mm | espécie: `acesso.recessoPolpa` |
| Remover toda a polpa da câmara (inclusive cornos) | sim | — |

**Contorno e extensão (medidos no campo; para o autor conferir):** logo acima do assoalho, MD 4,58 mm × VL 3,84 mm (do centro: mesial 2,26 · distal 2,32 · vestibular 2,00 · lingual 1,84); perto da face oclusal (y = 5,55 mm), MD 5,24 × VL 4,40 mm. As pontas das cúspides ficam fora da cavidade (MV a 0,93 mm do contorno, DV 0,42, D 1,31, ML 0,67, DL 0,55). A câmara do modelo é larga (paredes de dentina de 2,5–2,8 mm até a superfície externa no nível da JAC), e o contorno herda isso: se o autor achar a abertura grande, o ajuste é na câmara (espécie: `camara.recuo`), não no acesso.

**Abertura progressiva** (`pose('acesso')` anima; `abrir(t)` põe direto, t de 0 a 1), sem regerar malha: na malha final, os vértices das superfícies novas sobem até "a face oclusal rebaixada de d mm" e descem para o lugar à medida que d cresce (até 8,8 mm); onde o fundo passa do teto da câmara, a câmara aparece já aberta. Enquanto o fundo está acima da junção amelodentinária, ele é pintado de esmalte. Atalhos visuais da animação (não da pose final): o fundo de cada instante é a face oclusal rebaixada (não o caminho real de uma broca), e a polpa da câmara não aparece sendo removida (a câmara abre vazia).

## Linhas centrais dos canais (`dente.canais`)

`dente.canais.MV | ML | D` → `{ pontos: [[x, y, z], …], diametros, diametrosMin, diametrosMax, s, comprimento, entrada, forame, secaoEntrada }`, em mm, **coordenadas do modelo** (pendure em `dente.modelo` o que for seguir o canal). Tiradas da **polpa do campo** (não do desenho dos canais): centro das seções (a partir de 1 mm abaixo do assoalho, sobe com seções horizontais até a seção saltar para a câmara — a entrada — e desce com seções perpendiculares ao trajeto até o centro sair do dente — o forame), a cada 0,1 mm, grade de 0,03 mm; diâmetro equivalente (área) e diâmetros menor e maior (momentos da seção).

| Canal | Comprimento (entrada → forame) | Ø na entrada / no meio / 1 mm antes do forame |
|---|---|---|
| MV | 14,07 mm | 1,08 / 0,62 / 0,32 mm |
| ML | 14,22 mm | 1,23 / 0,62 / 0,32 mm |
| D | 13,06 mm | 1,72 (achatado: 1,20 × 2,45) / 0,97 / 0,40 mm |

Conferência: o centro das seções fica a ≤ 0,04 mm do eixo com que o campo desenha cada canal, e a ≤ 0,07 mm do eixo que `scripts/geometria.py eixo` acha no contorno da polpa do corte longitudinal.

## Curvatura das raízes (decisão do autor, 2026-11-28)

> O autor disse **"Sim"** para ajustar a raiz distal do 36 (reta e vertical demais) e a curvatura mesial (tímida), como sugeriu a comparação com dentes reais (`acervo/externos/COMPARACAO-36.md`).

Referências reais antes do ajuste: [`referencias.md`](referencias.md) (micro-CT e CBCT com médias e faixas, e os três 36 reais do acervo). O ajuste mexeu só nos centros `cm` das duas raízes (a espécie: `dente-36.js`); os canais seguem o centro da raiz, então seguem a curva. A forma é **desenhada** para cair na média publicada, não copiada de um indivíduo.

| Medida (medida no modelo) | Antes | Depois | Literatura (referencias.md) |
|---|---|---|---|
| Schneider do canal MV / ML, vista clínica (MD) | 19,7° | **23,0°** | 25,2 ± 6,0° (11–40°) [1]; MV 24,3°, ML 22,4° [2] |
| Schneider do canal D, vista clínica | ~0° (reto) | **13,1°** | DV 13,7° [2]; real B2 13,9° |
| Direção das curvas | mesial para distal; distal sem curva | **as duas para distal** | 90–100 % para distal [3] |
| Inclinação do eixo da raiz distal (furca → ápice) | 5,6° | **12,8° para distal** | — (a direção, não o número: forma desenhada) |
| Ângulo entre as faces da furca (5 mm abaixo dela) | 18,4° | **23,6°** | 29,5 ± 9,2° (11–47°) [4] |
| Ápice: mesial / distal (m, mm do centro) | 1,36 / −3,49 | 1,55 / −4,92 | — |
| Comprimento dos canais MV / ML / D (entrada → forame) | 13,97 / 14,12 / 12,76 mm | 14,07 / 14,22 / 13,06 mm | — (a raiz não ficou mais longa; o canal curvo é mais comprido) |

Schneider medido pela linha central do canal (`dente.canais`) a partir de 2 mm abaixo do assoalho: reta do terço coronal, ponto onde o canal deixa essa reta (> 0,15 mm), reta desse ponto ao forame (o mesmo método do `externos/comparar-36.mjs`, que agora também o imprime para os reais).

**Comparação com os reais** (`node acervo/externos/comparar-36.mjs <id>`; números em `acervo/externos/COMPARACAO-36.md`, seção "Depois do ajuste das raízes"): no B2, a polpa real fora do nosso dente no terço apical caiu de **28,9 % para 7,7 %** (lado distal: 63,0 % → 13,6 %; mesial: 1,7 % → 2,3 %), e o alinhamento ficou mais justo (mediana 0,219 → 0,202 mm; p90 0,715 → 0,524 mm). Lado a lado: `referencias.md`.

## Canal PREPARADO (lima 25/.08; decisão do autor, 2026-11-28)

> "A lima e o cone devem ser iguais, então pegue uma lima 25.08 e um cone 25.08." — o autor, 2026-11-28.

O canal do modelo é o **natural**. Para uma lima 25/.08 (que não cabe nele) o gerador de dente tem agora o canal **preparado**: a união do canal natural com o **volume da lima 25/.08** com a ponta no CT (canal − 1 mm), ao longo do **trilho** da linha central do canal (o mesmo caminho da lima, dos cones e da agulha). O envelope é o da `lima-niti` (mesma fórmula: ponta inativa de 75°, D0 = 0,25 mm, +0,08 mm/mm na parte ativa de 16 mm, limitado a Ø 1,2 mm), mais 0,01 mm de folga no raio. Acima da entrada o trilho é reto e o preparo sobe 1 mm por ele e para (a cavidade já está aberta): a entrada fica alargada em funil pelo próprio cone da lima.

- **Campos** (espécie): `campoPreparo` (o dente com o acesso e o volume da lima VAZIO: a polpa que a lima alcança sai; a que fica — o achatamento do D, por exemplo — continua) e `campoCanalPreparado` (o espaço do canal: natural ∪ volume, para conferir paredes e para quem preenche o canal).
- **Instância**: `preparar('preparo-corte', cfg)` gera a dentina preparada (e o corte) fora da animação (malha pré-gerada em `nucleo/cache/dente-36.preparo.*.malha.js`); `cfg` = `{ tamanho, conicidade, diametroMax, ct | recuo, canais: 'todos' | 'MV' | [...], folga }` (padrão 25/.08, todos os canais, CT = canal − 1 mm); `preparar('MV' | 'todos', cfg)` também serve. Poses `acesso-preparado` e `acesso-corte-preparado`.
- **`preparo(t, canal?)`** (e `preparo.ate(canal, s)`): de natural (0) a preparado (1) **sem regerar malha**, um canal de cada vez ou todos. A ponta de uma lima "virtual" desce de 1 mm acima da entrada até o CT; em cada altura s o canal abre até o raio da lima naquele instante (max(natural, raio da lima em sPonta − s)): os vértices das paredes novas saem da parede natural, radialmente a partir do eixo do trilho; a polpa que a lima alcança vai para trás da parede (some); a tampa do corte faz o mesmo no shader (um mapa s/canal/ρ do plano). A cena `instrumentacao` sincroniza `preparo` com a ponta da lima real. `canalPreparado.espaco(x, y, z)` é o espaço do canal (a `obturacao` recebe como `campoCanal`).
- **Conferido** (`node acervo/objetos/dente/conferir.mjs --dente dente-36`, §7 → `secoes/acesso/conferencia.md`; cortes em `secoes/preparo/`):

| Canal | Parede mínima: natural → preparada | Fora dos 3 mm apicais | Para a furca (zona de perigo), 1–7 mm da entrada | Maior desgaste | Perfuração |
|---|---|---|---|---|---|
| MV | 0,36 → 0,36 mm (no CT, mesial) | 0,68 → **0,68 mm** | 0,69 → **0,68 mm** (distal) | 1,73 mm (entre MV e ML, junto da entrada) | nenhuma (0/3672 raios) |
| ML | 0,39 → 0,39 mm (no CT, mesial) | 0,68 → **0,68 mm** | 0,71 → **0,68 mm** (distal) | 1,77 mm (idem) | nenhuma |
| D | 0,53 → 0,53 mm (no CT) | 0,86 → **0,86 mm** | 0,94 → **0,94 mm** | 0,08 mm | nenhuma |

  Parede = dentina atravessada por 72 raios do eixo, em seções perpendiculares ao trilho a cada 0,25 mm (medida, não suposta). **Nenhuma parede abaixo do critério** (0,5 mm, o das seções transversais do `conferir-dente.sh`) fora dos 3 mm apicais, em nenhum canal; nos 3 mm apicais a parede fina é a do próprio modelo (a raiz afina), e o preparo não a afina mais. Trajetória: o centro do volume da lima fica sobre a linha central (≤ 0,001 mm) e o centro do canal se desloca ≤ 0,003 mm do natural ao preparado (sem desvio). Cortes do espaço do canal preparado com `geometria.py`: 28 de 28 contornos com "nada a apontar". Morph: com t ≈ 0 as paredes novas ficam sobre a parede natural; com t = 1, a malha preparada exata; a polpa alcançada fica atrás da parede.
- **Para o autor conferir**: o modelo prepara com UMA lima (a 25/.08 do autor), não uma sequência; a 25/.08 é de conicidade constante até Ø 1,2 mm (as reciprocantes do mercado têm conicidade regressiva acima dos 3 mm apicais: ficha da `lima-niti`), então o terço cervical fica mais largo que com uma reciprocante; o desgaste maior (1,7 mm) é entre as entradas MV e ML, onde as duas preparações se aproximam no terço cervical.

## Decisões do autor

- **2026-11-28 — raízes**: "Sim" para ajustar a raiz distal (reta e vertical demais) e a curvatura mesial (tímida), como sugeriu a comparação com dentes reais. → seção "Curvatura das raízes".
- **2026-11-28 — lima e cone 25/.08**: "A lima e o cone devem ser iguais, então pegue uma lima 25.08 e um cone 25.08." → seção "Canal PREPARADO" (o canal preparado é o volume dessa lima; o cone de guta 25/.08 tem a mesma forma).

## Medida: `esfera(pose?)`

Centro e raio **só do dente** (malhas do próprio dente visíveis na pose, coordenadas do grupo), sem o que estiver pendurado no grupo ou no modelo (grampo, lençol de 127 mm, lima). `Box3.setFromObject(dente.grupo)` conta tudo isso. Com pose, mede e volta ao estado de antes.

## API

```js
const d = SlidexAcervo.objetos['dente-36'].criar(THREE, { qualidade: 'ultra' | 'padrao', lado: '36' | '46' });
scene.add(d.grupo);
d.pose('inteiro' | 'corte-longitudinal' | 'corte-transversal' | 'explodido' | 'raiox' | 'acesso' | 'acesso-corte' | 'acesso-preparado' | 'acesso-corte-preparado', { instantaneo, duracao, duracaoAcesso, duracaoPreparo }); // → segundos
d.preparar('acesso-corte');      // gera já (fora da animação) a malha do acesso e o corte dela
d.abrir(0.5);                    // abertura da cavidade direto num valor (0 intacto … 1 completa), sem tween
d.preparar('preparo-corte');     // canal PREPARADO (lima 25/.08 no CT; cfg: { tamanho, conicidade, ct | recuo, canais })
d.pose('acesso-corte-preparado'); // ou 'acesso-preparado'; { preparo: { MV: 1 } } numa pose-objeto
d.preparo(0.5, 'MV');            // natural → preparado (0..1) sem regerar malha; d.preparo.ate('MV', s)
d.canalPreparado.espaco(x, y, z) // espaço do canal preparado (< 0 dentro): campoCanal da obturação
d.canais.MV.pontos               // linha central (mm, coordenadas do modelo); lima.seguir(d.canais.MV)
d.esfera('acesso-corte')         // THREE.Sphere (+ centro, raio) só do dente, nas coordenadas do grupo
d.estado.velGiro = 0.3;          // giro (turntable), rad/s
onFrame((t, now, dt) => d.atualizar(dt));
d.ancoras.MV, d.ancoras.corteCanalMV, d.ancoras.transCanalD …  // Object3D para api.label()
d.ancoras.cavidade, d.ancoras.assoalho, d.ancoras.entradaMV …    // acesso (no dente inteiro)
d.ancoras.acessoCorteCamara, acessoCorteAssoalho, acessoCorteCavidade, acessoCorteCanalMV, acessoCorteCanalD …  // no corte do acesso
d.cortar({ o: [0, -6, 0], n: [0, 1, 0] }, 'meu-corte');         // corte novo em qualquer plano
d.info  // triângulos, ms da malha, resíduo do plano
```

Coordenadas: mm, centro do dente na origem do `grupo`, +y oclusal, +z vestibular, +x distal (36; no 46, +x mesial).
O mesmo por meio do gerador: `SlidexAcervo.dente.criarDente(THREE, '36', opts)`; `{ lado: '46' }` aqui, ou `SlidexAcervo.objetos['dente-46']`, dá o espelho.
Desempenho (CPU, Node): malha padrão ~1,2 s (≈240 mil triângulos); ultra ~3 s (≈560 mil triângulos).
