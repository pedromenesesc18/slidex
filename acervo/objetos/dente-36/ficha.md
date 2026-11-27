# dente-36 · primeiro molar inferior esquerdo, com canais

**Nível:** piloto (anatomia conferida por QA automático; falta a conferência do autor).
**Arquivo:** `dente-36.js` (script clássico; precisa de `../../nucleo/nucleo.js`; usa `../../materiais/materiais.js` se carregado).
**Licença:** MIT (código do Slidex). Nenhuma malha de terceiros: a forma é procedural.

![prévia](previa.png)

Prévias por pose (ultra, capturadas no SwiftShader, sem GPU): `previas/inteiro.png`, `previas/corte-longitudinal.png`, `previas/corte-transversal.png`, `previas/explodido.png`, `previas/raiox.png`.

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
| Tronco radicular (furca) | ~3 mm V, ~4 mm L | forma desenhada |
| Esmalte | ~2,35 cúspide · ~1,5 fossa · ~1,3 axial | forma desenhada |
| Câmara: assoalho / teto / cornos MV, ML | JAC / 1,8 / 3,05, 3,15 mm acima da JAC | forma desenhada (assoalho no nível da JAC) |
| Canais | MV e ML (Vertucci IV, dois forames) + D achatado VL | forma desenhada |

"Forma desenhada" = valor escolhido para parecer certo, **não** número de aula. São esses os pontos que o autor deve conferir.

## Conferências feitas (automáticas)

`bash acervo/ferramentas/conferir-dente-36.sh` → `secoes/conferencia.md` (saída completa do `scripts/geometria.py` sobre 12 cortes do campo, 40 px/mm):

- **eixo** do corte longitudinal: o contorno se divide na furca em duas partes alongadas — raiz mesial (alongamento 4,9; eixo curvo: para mesial no terço cervical, para distal no apical) e raiz distal (3,4; mais reta, inclinada para distal).
- **checar** polpa × dente em todos os cortes: **nada sai pela parede** (0,00 % fora), critério do snapshot "nada a apontar" em todos; canal D **no eixo** (desvio 0 % da linha média no corte VL distal; 4 % no MD central).
- Raiz mesial no corte VL: MV e ML separados (distância ≥ 0,8 mm, `--longe-de`), parede ≥ 1,7 mm.
- Transversais (2, 5,6, 8, 10,5 e 12,5 mm abaixo da JAC): cada canal dentro da sua raiz; parede mínima 0,83 mm (face distal da raiz mesial, a "zona de perigo") a 5,6 mm; 0,55 mm a 12,5 mm.
- Parede < 0,8 mm só nos 3 mm apicais (a raiz afina até o ápice) e no forame do D, que sai pelo lado distal do ápice, ~0,5 mm antes dele — o critério do snapshot aceita (saída pela ponta).
- Plano do corte longitudinal ajustado pelos eixos dos canais MV e D: resíduo médio 0,16 mm.

## O que o autor deve conferir antes de "conferido"

1. Altura das cúspides e profundidade das fossas (fossa central ~2 mm abaixo da ML).
2. Curvatura da raiz mesial e inclinação da distal; comprimento da distal (13 mm).
3. Forma da câmara (cornos, assoalho) e posição das entradas dos canais.
4. Configuração dos canais mesiais (IV com dois forames) — trocar por II (2-1) é um parâmetro.
5. Espessura do esmalte e posição da JAC (curvatura mesial 1 mm).

## API

```js
const d = SlidexAcervo.objetos['dente-36'].criar(THREE, { qualidade: 'ultra' | 'padrao', lado: '36' | '46' });
scene.add(d.grupo);
d.pose('inteiro' | 'corte-longitudinal' | 'corte-transversal' | 'explodido' | 'raiox', { instantaneo, duracao }); // → segundos
d.estado.velGiro = 0.3;          // giro (turntable), rad/s
onFrame((t, now, dt) => d.atualizar(dt));
d.ancoras.MV, d.ancoras.corteCanalMV, d.ancoras.transCanalD …  // Object3D para api.label()
d.cortar({ o: [0, -6, 0], n: [0, 1, 0] }, 'meu-corte');         // corte novo em qualquer plano
d.info  // triângulos, ms da malha, resíduo do plano
```

Coordenadas: mm, centro do dente na origem do `grupo`, +y oclusal, +z vestibular, +x distal (36).
Desempenho (CPU, Node): malha padrão ~1,2 s (≈240 mil triângulos); ultra ~3 s (≈560 mil triângulos).
