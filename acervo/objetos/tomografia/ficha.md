# tomografia · volume de tomografia (CBCT) "como a máquina vê"

**Nível:** piloto (volume conferido por QA automático contra o campo do dente-36; falta a conferência do autor).
**Arquivo:** `tomografia.js` (script clássico; precisa de `../../nucleo/nucleo.js` **versão 2**, `../dente-36/dente-36.js`, `../arcada/arcada.js` — os vizinhos 35 e 37 — e `../../materiais/arcada.js`; `node acervo/ferramentas/usar.mjs <deck> tomografia` copia tudo isso, com as malhas pré-geradas, na ordem).
**Volume pré-gerado (opcional):** `tomografia.padrao.malha.js` (0,4 MB).
**Licença:** MIT (código do Slidex). **Não é exame de paciente:** o volume é gerado por computador a partir do campo de distância do dente-36 (sem dado de pessoa nenhuma).

![prévia](previa.png)

Prévias por pose (SwiftShader, sem GPU, padrão; a `previa.png` em ultra): `previas/volume.png`, `previas/axial.png`, `previas/coronal.png`, `previas/sagital.png`, `previas/tres-cortes.png`, `previas/cubo.png`, `previas/fov-pequeno.png`, `previas/fov-grande.png`.

## O que mostra

- **Volume de voxels** (padrão 0,3 mm, ultra 0,25 mm) em tons de cinza: 35, 36 e 37 no osso da mandíbula.
  - esmalte (o mais claro), dentina, cemento; **polpa e canais escuros** (no 36: câmara, MV, ML e D, do próprio dente-36);
  - **ligamento periodontal** (linha escura de ~0,2 mm) e **lâmina dura** (linha clara) em volta das raízes;
  - osso **trabecular** (malha irregular) e **cortical** (casca clara de ~1,6 mm); **canal mandibular** (tubo escuro com borda clara);
  - **lesão periapical** opcional (`lesao: true`, padrão): área escura de 2,2 mm de raio no ápice da raiz mesial do 36, sem lâmina dura;
  - ruído leve e **volume parcial** (a borda que cai entre dois voxels sai cinza intermediário), como numa tomografia.
- **Nuvem de voxels**: cada voxel é um quadradinho de cinza (blocos 2×2×2 do volume: 0,6 mm no padrão), com borda e luz de "cubo".
- **Cortes axial, coronal e sagital**: planos que **deslizam** pelo volume (entram pela borda e param no lugar) e mostram a fatia voxel a voxel (moldura amarela, azul e rosa). A parte da nuvem do lado de fora do corte some: o corte vira a face do volume.
- **Recorte do cubo** em volta da raiz mesial do 36 (o resto do volume esmaece).
- **FOV pequeno × grande**: cilindros (Ø 40 × 40 mm e Ø 80 × 80 mm, parâmetros) e, no grande, o voxel 2× maior nos cortes e na nuvem.

Cortes, para um molar (a arcada corre quase de frente para trás nessa região): **axial** = plano horizontal; **coronal** = plano vestibulolingual (x constante: atravessa a raiz mesial com MV e ML); **sagital** = plano mesiodistal (z constante: as raízes mesial e distal lado a lado). Os planos seguem os eixos do dente, não os do paciente.

## Medidas e densidades (`medidas` no módulo) — forma desenhada

| O quê | Valor | Origem |
|---|---|---|
| Dentes | os do dente-36 (Wheeler) e os da arcada (35 e 37, Wheeler) | campo dos objetos |
| Região | 30 × 31 × 17 mm (MD × vertical × VL) | forma desenhada |
| Voxel | 0,3 mm (padrão), 0,25 mm (ultra) | parâmetro |
| Osso: crista 1,6 mm abaixo da JAC, largura VL 11,8 → 14,4 mm, cortical 1,6 mm | | forma desenhada |
| Ligamento 0,22 mm, lâmina dura até 0,6 mm | | forma desenhada |
| Canal mandibular: 18 mm abaixo da JAC, raio 1,5 mm | | forma desenhada |
| Lesão: 2,2 mm de raio, centro 1 mm abaixo do forame MV | | forma desenhada (opcional) |
| Cinza: ar 0 · partes moles 0,13 · polpa 0,16 · trabecular ~0,4 · lâmina dura 0,74 · cortical 0,78 · dentina 0,8 · esmalte 1 | | proporções plausíveis de densidade, não números de aula |
| FOV pequeno Ø 40 × 40 mm, grande Ø 80 × 80 mm | | parâmetros (`fovPequeno`, `fovGrande`) |

## Poses

`volume` · `axial` · `coronal` · `sagital` · `tres-cortes` (os três planos juntos, sem a nuvem) · `cubo` · `fov-pequeno` · `fov-grande`. Câmera sugerida em `vistas`.

## API

```js
const tc = SlidexAcervo.objetos.tomografia.criar(THREE, { qualidade: 'padrao', lesao: true, sincrono: api.print, fovPequeno: { diametro: 40, altura: 40 } });
scene.add(tc.grupo);
await tc.pronto;
tc.pose('coronal');                 // → segundos (para api.busy)
tc.deslizar('axial', -10);          // move um corte (mm, coordenadas do 36)
onFrame((t, now, dt) => tc.atualizar(dt));
api.label(el, tc.ancoras.lesao);    // esmalte, polpa, apice, forame, lesao, canalMandibular, cortical, trabecular,
                                    // ligamento, axial, coronal, sagital, cubo, fovPequeno, fovGrande, dente35/36/37
tc.densidade(x, y, z)               // cinza (0..1) de um ponto
```

## Desempenho

Volume padrão (100 × 103 × 57 ≈ 0,59 M voxels): ~0,5–0,8 s (Node); no navegador, fatiado em segundo plano (não trava) e guardado no IndexedDB; com `tomografia.padrao.malha.js`, ~0,3 s. Nuvem: ~52 mil pontos (fina) + ~7 mil (grossa).

## Conferências feitas (automáticas)

`node acervo/objetos/tomografia/conferir.mjs` → `secoes/conferencia.md`:

- **Ordem dos cinzas**: esmalte > dentina > osso trabecular > polpa > ar; cortical > trabecular; lesão e canal mandibular mais escuros que o trabecular ✓.
- **Os canais do volume coincidem com a polpa do campo do 36** (Dice nos cortes coronal 0,75, sagital 0,95, axial 0,86 — o voxel de 0,3 mm come a borda de canais de 1–3 voxels).
- **scripts/geometria.py checar** (critério do snapshot): o escuro do volume fica dentro do contorno do 36 com parede — MV e ML no coronal, os canais no axial. No sagital (plano z fixo) o MV é cortado de raspão perto da parede: informativo (o critério vale no corte pelo eixo do canal, que o dente-36 já passa).

## O que o autor deve conferir antes de "conferido"

1. Os tons de cinza (janela) e o aspecto do osso trabecular e da cortical.
2. Espessura do ligamento e da lâmina dura; a lesão (tamanho e posição, ou desligar).
3. Altura e posição do canal mandibular.
4. Os nomes dos cortes para um molar (coronal = VL, sagital = MD) e os tamanhos de FOV.

## Limitações

- O volume é ilustrativo (sem artefatos de feixe, endurecimento, metal); o ruído é leve e uniforme.
- Só a região posterior (35–37): o FOV grande mostra o cilindro, mas o volume não cresce junto (para o contexto das arcadas, combine com o objeto `arcada`).
