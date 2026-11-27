# arcada · arcadas superior e inferior permanentes (FDI 11–48)

**Nível:** piloto (medidas e forma conferidas por QA automático; falta a conferência do autor).
**Arquivo:** `arcada.js` (script clássico; precisa de `../../nucleo/nucleo.js` **versão 2**; usa `../../materiais/materiais.js` e `../../materiais/arcada.js` se carregados).
**Malha pré-gerada (opcional):** `arcada.padrao.malha.js` (5,6 MB) — com ela o deck abre a arcada em ~0,6 s em vez de gerá-la.
**Licença:** MIT (código do Slidex). Nenhuma malha de terceiros: a forma é procedural.

![prévia](previa.png)

Prévias por pose (capturadas no SwiftShader, sem GPU, qualidade padrão; a `previa.png` em ultra): `previas/frontal.png`, `previas/oclusal-inferior.png`, `previas/oclusal-superior.png`, `previas/abertura.png`, `previas/destaque.png`, `previas/quadrantes.png`, `previas/raizes.png`, `previas/osso.png`. **A qualidade real (esmalte com transmissão, sombras suaves, AO) só aparece numa GPU.**

## O que mostra

- 32 dentes permanentes (os terceiros molares saem com `terceirosMolares: false`), cada um com a forma do seu grupo:
  - **incisivos**: borda incisal, ângulo mesioincisal mais vivo que o distoincisal, face vestibular convexa, fossa lingual com cristas marginais e cíngulo; raiz única (achatada MD nos inferiores, com sulcos proximais);
  - **caninos**: ponta com a vertente mesial mais curta que a distal, crista lingual, raiz longa;
  - **pré-molares**: superiores com cúspides V e P (o 14/24 com **duas raízes**, V e P; o 15/25 com uma, achatada); inferiores: o 34/44 com cúspide V grande e L pequena, o 35/45 com três cúspides (V, ML, DL) e sulco em Y;
  - **molares superiores**: contorno romboide (ângulos MV e DP agudos), 4 cúspides (MP a maior), **crista oblíqua** MP–DV, **3 raízes** (MV, DV e palatina, a mais longa); o 18/28 com raízes fundidas;
  - **molares inferiores**: o 36/46 é **a forma do dente-36** do acervo (mesmos números, sem a polpa): 5 cúspides, 2 raízes; o 37/47 com 4 cúspides e sulcos em cruz, raízes mais juntas; o 38/48 com raízes fundidas.
- Esmalte (acima da JAC) e raiz com cemento (abaixo), divididos exatamente na curva da JAC.
- Arcada: curva de Spee e de Wilson suaves, oclusão (cada dente superior desce até encostar nos inferiores), relação de molar de Classe I, sobremordida de 2,5 mm.
- Gengiva com papilas e palato; osso alveolar (crista ~2 mm abaixo da JAC) gerado quando uma pose pede; alvéolos (aparecem quando um dente sai).
- **Numeração FDI 11–48** como âncoras para rótulos HTML (`api.label`), não como texto na textura.

## Como é feito

Generalização do gerador do 36: cada dente é um **campo de distância** no próprio referencial (m mesial +, b vestibular +, y oclusal +, y = 0 na JAC vestibular): contorno lateral (superelipse com meias-larguras mesial, distal, vestibular e lingual por altura) ∩ topo (cúspides em cone com vertente interna mais suave — os sulcos nascem onde as vertentes se encontram —, ou borda incisal / ponta) ∪ raízes (eixo curvo, larguras por altura, ápice arredondado). Os perfis dos posteriores são os do 36 **mapeados de forma afim** para as medidas de cada dente (colo → colo, maior largura → maior largura). Os dentes do lado esquerdo e direito são espelhos: 16 malhas únicas.

A arcada põe cada dente numa **curva** (passa pelos colos), pelo comprimento de arco, encostado no vizinho pelos pontos de contato; inclinação de cada coroa (VL e MD) + curva de Spee; a superior é a inferior deslocada para fora. A posição exata de cada dente (contatos fechados) e a descida de cada superior até o contato saem de um ajuste numérico (tabela `AJUSTE` no módulo).

## Medidas de origem (`medidas` / `tabela` no módulo)

**Medida de tabela:** Wheeler’s Dental Anatomy, Physiology and Occlusion (Nelson & Ash), "Table of measurements of the teeth" — coroa (cérvico-oclusal/incisal), raiz, MD da coroa e do colo, VL da coroa e do colo, curvatura da JAC mesial e distal:

| Dente | Coroa | Raiz | MD / colo | VL / colo | JAC M / D |
|---|---|---|---|---|---|
| 11/21 | 10,5 | 13 | 8,5 / 7,0 | 7,0 / 6,0 | 3,5 / 2,5 |
| 12/22 | 9,0 | 13 | 6,5 / 5,0 | 6,0 / 5,0 | 3,0 / 2,0 |
| 13/23 | 10,0 | 17 | 7,5 / 5,5 | 8,0 / 7,0 | 2,5 / 1,5 |
| 14/24 | 8,5 | 14 | 7,0 / 5,0 | 9,0 / 8,0 | 1,0 / 0 |
| 15/25 | 8,5 | 14 | 7,0 / 5,0 | 9,0 / 8,0 | 1,0 / 0 |
| 16/26 | 7,5 | V 12, P 13 | 10,0 / 8,0 | 11,0 / 10,0 | 1,0 / 0 |
| 17/27 | 7,0 | V 11, P 12 | 9,0 / 7,0 | 11,0 / 10,0 | 1,0 / 0 |
| 18/28 | 6,5 | 11 | 8,5 / 6,5 | 10,0 / 9,5 | 1,0 / 0 |
| 31/41 | 9,0 | 12,5 | 5,0 / 3,5 | 6,0 / 5,3 | 3,0 / 2,0 |
| 32/42 | 9,5 | 14 | 5,5 / 4,0 | 6,5 / 5,8 | 3,0 / 2,0 |
| 33/43 | 11,0 | 16 | 7,0 / 5,5 | 7,5 / 7,0 | 2,5 / 1,0 |
| 34/44 | 8,5 | 14 | 7,0 / 5,0 | 7,5 / 6,5 | 1,0 / 0 |
| 35/45 | 8,0 | 14,5 | 7,0 / 5,0 | 8,0 / 7,0 | 1,0 / 0 |
| 36/46 | 7,5 | 14 | 11,0 / 9,0 | 10,5 / 9,0 | 1,0 / 0 |
| 37/47 | 7,0 | 13 | 10,5 / 8,0 | 10,0 / 9,0 | 1,0 / 0 |
| 38/48 | 7,0 | 11 | 10,0 / 7,5 | 9,5 / 9,0 | 1,0 / 0 |

**Forma desenhada** (escolhida para parecer certa — **não** é número de aula; são os pontos para o autor conferir):

| O quê | Valor | Onde mexer |
|---|---|---|
| Posição das cúspides, altura relativa, sulcos e cristas de cada tipo | normalizadas pela coroa | `RECEITAS` |
| Curva da arcada inferior (pontos de controle) | intercaninos 24,3 mm, intermolares (MV) 45,4 mm (medidos) | `CURVA.inf` |
| Superior = inferior deslocada para fora | 2,4–2,7 mm | `DESLOCAMENTO_SUP` |
| Inclinação das coroas (VL, MD) | ex.: 11 +18° V; 36 −12° (lingual) | `INCLINACAO` |
| Curva de Spee | 1,6 mm de profundidade | `SPEE` |
| Sobremordida | 2,5 mm | `AJUSTE.dy.sup1/2` |
| Gengiva: margem 0,8 mm acima da JAC, papilas 3,0 (anteriores) / 2,0 mm, crista óssea 2 mm abaixo da JAC, base 18 mm | | `GENGIVA` |
| Abertura: eixo dos côndilos 32 mm acima e 88 mm atrás, 0,4 rad | | `DOBRADICA` |

## Poses

`frontal` (em oclusão) · `oclusal-inferior` · `oclusal-superior` (a superior vira de face para cima) · `abertura` · `destaque` (`{ dente: '36' }`: o dente sobe no próprio eixo, sai para fora e gira; os outros escurecem) · `quadrantes` (os quatro quadrantes se afastam; 16, 26, 36, 46 acesos) · `raizes` (sem gengiva) · `osso` (osso alveolar). Cada pose tem uma câmera sugerida em `vistas` (fov 22°).

## API

```js
const arc = SlidexAcervo.objetos.arcada.criar(THREE, { qualidade: 'ultra' | 'padrao', terceirosMolares: true, gengiva: true, osso: true, dente: '36', sincrono: api.print });
scene.add(arc.grupo);
await arc.pronto;                                 // malhas em Web Workers (ou na hora, com sincrono)
arc.pose('destaque', { dente: '46' });            // → segundos (para api.busy)
arc.destacar(['16', '26', '36', '46'], { cor: '#ffb547' });   // acende sem mudar a pose
onFrame((t, now, dt) => arc.atualizar(dt));
api.label(el, arc.ancoras['36']);                 // coroa; '36v' face vestibular; '36apice'; 'q1'…'q4'
arc.dentes['36'] // { grupo (suporte), esmalte, raiz, eixo, fora, … }
arc.conferir()   // MD, VL e raiz medidos na malha × tabela
```

Coordenadas: mm; origem no centro da arcada; +y oclusal (coroas inferiores para cima), +z para a frente, +x para a esquerda do paciente.

**No deck:** `node acervo/ferramentas/usar.mjs <deck> arcada` copia `arcada.js`, `materiais/arcada.js` e a malha pré-gerada `arcada.padrao.malha.js` (abre rápido) e imprime as tags na ordem. Na impressão/QA use `sincrono: api.print` (o PDF sai completo).

## Desempenho

- Geração (Node, um núcleo): padrão ~7 s (16 tipos a 0,2 mm + 2 gengivas a 0,42 mm, ~1,4 M triângulos desenhados); ultra (0,15 / 0,3 mm) ~2× (a `previa.png` foi capturada a 0,13 mm).
- No navegador: em **Web Workers** (até 3), sem travar a tela; os dentes aparecem à medida que ficam prontos. SwiftShader (QA): ~9–13 s. Na segunda abertura vem do **IndexedDB** (instantâneo). Com `arcada.padrao.malha.js`: criar ~0,6 s.
- O osso alveolar só é gerado quando uma pose o pede (`prepararOsso()` antecipa).

## Conferências feitas (automáticas)

`node acervo/objetos/arcada/conferir.mjs` → `secoes/conferencia.md` (cortes PNG + `contornos.json` + `scripts/geometria.py eixo`):

- **Medidas × tabela**, medidas no próprio campo: MD, VL e raiz de todos os 16 tipos a ≤ 0,4 mm da tabela (a maior diferença: MD do 18/28, 8,1 × 8,5; MD do molar superior romboide medido entre as faces proximais).
- **Raízes no terço médio** (corte transversal): 3 nos molares superiores 1 e 2, 2 no 14/24 e nos molares inferiores 1 e 2, 1 nos demais (terceiros molares: fundidas) — todos como esperado.
- **Eixo** (geometria.py) do corte longitudinal: cada raiz sai como parte alongada até o ápice (14/24: duas no corte VL; 36/37: duas no corte MD).
- **Contatos**: todos os vizinhos a −0,09…+0,04 mm (encostados); 21 a 0,02 mm da linha média.
- **Oclusão**: cada superior de 23 a 28 encosta (folga 0,02–0,04 mm, sem atravessar); incisivos a 0,5–0,6 mm (sobremordida fixada em 2,5 mm). Relação de molar: cúspide MV do 16 a 0,8 mm do sulco vestibular do 46 (Classe I ≈ 0); sobressaliência 1,1 mm.

## O que o autor deve conferir antes de "conferido"

1. A forma de cada grupo (principalmente incisivos superiores e caninos, a crista oblíqua e as 3 raízes dos molares superiores, o 14 com 2 raízes).
2. A curva da arcada (largura intercaninos 24/31 mm, intermolares 45/53 mm) e as inclinações das coroas.
3. A oclusão: sobremordida 2,5 mm, sobressaliência ~1 mm, relação de canino (a ponta do 13 fica quase sobre a do 43, não na ameia 43/44 — o ajuste priorizou a relação de molar).
4. Gengiva (altura das papilas, margem) e o palato.
5. Os terceiros molares (raízes fundidas, forma simplificada).

## Limitações

- Polpa e canais só no 36/46 do dente-36 (aqui a arcada mostra a forma externa).
- Sem lábios, língua, ATM; a mandíbula abre por um eixo fixo (rotação pura).
- `cortar(plano)` não implementado na arcada (use o dente-36 para cortes).
