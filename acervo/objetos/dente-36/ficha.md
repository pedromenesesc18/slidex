# dente-36 · primeiro molar inferior esquerdo, com canais

**Nível:** piloto (anatomia conferida por QA automático; falta a conferência do autor).
**Arquivo:** `dente-36.js` (script clássico; precisa de `../../nucleo/nucleo.js` e de `../dente/dente.js`, o **gerador de dente**, antes; usa `../../materiais/materiais.js` se carregado). `dente-36.js` é só a **espécie 36** (as tabelas: contorno da coroa, cúspides, cristas, sulcos, raízes, câmara, cornos, canais, acesso, caixa…) e o registro do objeto; a máquina (campo, malhas, poses, cortes, acesso, canais, esfera) está no gerador e é a mesma do 46 (`../dente-46`, o espelho).

**Gerador (desde 27/11/2026):** a separação dados × máquina não mudou o 36 — campo idêntico em 100 mil pontos (6 campos + acesso + cavidade), malhas inteiro/acesso/cortes padrão e ultra com os mesmos vértices e índices, mesmas linhas centrais, âncoras, plano, esfera e morph; as malhas pré-geradas foram regeradas só porque a chave do cache inclui o texto da função do campo (as amostras do campo e o conteúdo são os mesmos; ver o relatório da mudança).
**Licença:** MIT (código do Slidex). Nenhuma malha de terceiros: a forma é procedural.

![prévia](previa.png)

Prévias por pose (ultra, capturadas no SwiftShader, sem GPU): `previas/inteiro.png`, `previas/corte-longitudinal.png`, `previas/corte-transversal.png`, `previas/explodido.png`, `previas/raiox.png`, `previas/acesso.png`, `previas/acesso-oclusal.png` (acesso visto de oclusal), `previas/acesso-corte.png`, `previas/abertura.png` (abertura na metade, `abrir(0.5)`).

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

- **eixo** do corte longitudinal: o contorno se divide na furca em duas partes alongadas — raiz mesial (alongamento 4,9; eixo curvo: para mesial no terço cervical, para distal no apical) e raiz distal (3,4; mais reta, inclinada para distal).
- **checar** polpa × dente em todos os cortes: **nada sai pela parede** (0,00 % fora), critério do snapshot "nada a apontar" em todos; canal D **no eixo** (desvio 0 % da linha média no corte VL distal; 4 % no MD central).
- Raiz mesial no corte VL: MV e ML separados (distância ≥ 0,8 mm, `--longe-de`), parede ≥ 1,7 mm.
- Transversais (2, 5,6, 8, 10,5 e 12,5 mm abaixo da JAC): cada canal dentro da sua raiz; parede mínima 0,83 mm (face distal da raiz mesial, a "zona de perigo") a 5,6 mm; 0,55 mm a 12,5 mm.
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
7. **Linhas centrais:** a entrada é onde a seção da polpa salta para a câmara (fica ~0,3–0,4 mm abaixo do assoalho); comprimentos 13,97 / 14,12 / 12,76 mm são da entrada ao forame do modelo, não comprimentos de trabalho.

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
| MV | 13,97 mm | 1,08 / 0,62 / 0,32 mm |
| ML | 14,12 mm | 1,23 / 0,62 / 0,32 mm |
| D | 12,76 mm | 1,72 (achatado: 1,20 × 2,45) / 0,98 / 0,43 mm |

Conferência: o centro das seções fica a ≤ 0,04 mm do eixo com que o campo desenha cada canal, e a ≤ 0,06 mm do eixo que `scripts/geometria.py eixo` acha no contorno da polpa do corte longitudinal.

## Medida: `esfera(pose?)`

Centro e raio **só do dente** (malhas do próprio dente visíveis na pose, coordenadas do grupo), sem o que estiver pendurado no grupo ou no modelo (grampo, lençol de 127 mm, lima). `Box3.setFromObject(dente.grupo)` conta tudo isso. Com pose, mede e volta ao estado de antes.

## API

```js
const d = SlidexAcervo.objetos['dente-36'].criar(THREE, { qualidade: 'ultra' | 'padrao', lado: '36' | '46' });
scene.add(d.grupo);
d.pose('inteiro' | 'corte-longitudinal' | 'corte-transversal' | 'explodido' | 'raiox' | 'acesso' | 'acesso-corte', { instantaneo, duracao, duracaoAcesso }); // → segundos
d.preparar('acesso-corte');      // gera já (fora da animação) a malha do acesso e o corte dela
d.abrir(0.5);                    // abertura da cavidade direto num valor (0 intacto … 1 completa), sem tween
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
