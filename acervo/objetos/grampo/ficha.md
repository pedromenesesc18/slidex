# grampo · grampos para isolamento absoluto

**Nível:** piloto (contato com o 36 e o 46 e lado do arco conferidos por QA automático; falta a conferência do autor).
**Arquivo:** `grampo.js` (script clássico; precisa de `../../nucleo/nucleo.js`; usa `../../materiais/isolamento.js` se carregado; com `../dente-36/dente-36.js` carregado e `opts.dente`, ajusta as garras àquele dente).
**Licença:** MIT (código do Slidex). Nenhuma malha de terceiros: a forma é procedural.

![prévia](previa.png)

Prévias (ultra forçado no SwiftShader, sem GPU — a qualidade real só aparece numa GPU): `previas/parado.png`, `previas/aberto.png`, `previas/assentado.png` (no 36), `previas/molar-sem-asas.png`, `previas/pre-molar.png`.

## Tipos (nome exibido sem marca nem número de catálogo)

| `tipo` | Nome | Observação |
|---|---|---|
| `molar-asas` | Grampo para molar com asas | garras ajustadas ao 36 do acervo |
| `molar-sem-asas` | Grampo para molar sem asas | garras mais largas; acabamento fosco |
| `pre-molar` | Grampo para pré-molar | colo genérico de pré-molar (não há pré-molar no acervo ainda) |

## Como é feito

Campo de distância (SDF) em mm, malhado em tempo de carga (surface nets adaptativo do núcleo, como o 36):

- **Garras:** lâmina de aço (espessura t) sobre uma "saia" em volta do eixo do dente: sobe íngreme junto do colo (62–64°) e dobra para uma **aba** quase horizontal (20–24°), onde fica o **furo** da pinça (perpendicular à aba). A borda interna segue o colo do dente; entre as duas **pontas** ela sobe (arqueada) e se afasta (folga): só as pontas tocam. A ponta é recortada só na borda (a lâmina não tem vinco).
- **Asas:** a parte alta da aba continua para mesial e distal, abrindo para fora.
- **Arco:** fita de aço (largura na vertical, espessura na horizontal) por distal, numa circunferência que passa pelas duas fixações e pelo ápice, inclinada para cima; unida às garras por união suave.
- **Abertura:** flexão do arco na CPU (cada garra vai para fora; o ápice do arco fica; as pontas mesiais abrem um pouco mais), com as normais transformadas (J⁻ᵀ).
- **Lado (2026-11-28):** o arco passa **sempre pela distal**. O grampo lê o lado do dente (`D.internos.LADO` depois de `definirLado`; ou `opts.lado`: '36' | '46' | −1 | +1) e constrói **toda** a geometria — garras, asas, furos, arco, âncoras, pontas de contato, abertura — num referencial anatômico u (distal +), levado ao modelo por x = sx·u com sx = −lado: no 36, sx = +1 (o grampo de antes, **vértice por vértice**: hashes de posições, normais e índices iguais antes/depois em todas as poses e tipos, e também o lençol e a pinça); no 46, sx = −1 e o campo do grampo é campoU(−x) (a malha nasce do campo espelhado; nada de inverter índices). `grampo.distal` = sx. Antes, no 46 o arco saía pela mesial (L-2026-11-27-01). Referências reais da orientação: `referencias.md`.
- **Ajuste ao dente (36 ou 46):** o raio do colo é tirado do **campo do próprio dente** (bissecção) em cada direção; a altura do contato é JAC + 0,85 mm, limitada a 0,55 mm abaixo da maior convexidade daquela direção; cada ponta é calibrada para encostar (0,03 mm) e, no fim, cada garra abre até a menor distância ao dente ser 0,02 mm (contato sem penetrar).
- **Aço:** acetinado (fosco no sem asas), escovado "em volta" do eixo e reflexo anisotrópico (tangentes na malha).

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
- Referências reais: `referencias.md` (5, com o lado a lado) — `node acervo/ferramentas/referencias.mjs grampo`.

## O que o autor deve conferir

1. A forma geral das garras (saia + aba) e das asas comparada aos grampos que ele usa.
2. Altura do contato (JAC + 0,85 mm, abaixo da maior convexidade) e ângulo das pontas.
3. Espessuras e furos (desenhados, não medidos num exemplar).
4. O grampo de pré-molar usa um colo genérico (não há pré-molar no acervo).
5. **Arco para mesial**: as referências citam a variação (último dente com preparo distal; o dente mais anterior num isolamento de vários dentes). Hoje o arco é sempre distal; quer uma opção `arco: 'mesial'`?
6. Na foto de referência (vista oclusal) o arco é mais aberto e a fita mais estreita que no modelo; as asas do modelo são mais largas (ver `referencias.md`). Ajustar à forma dos grampos que o autor usa?

## API

```js
const g = SlidexAcervo.objetos.grampo.criar(THREE, { tipo: 'molar-asas', qualidade: 'ultra' | 'padrao', dente: SlidexAcervo.objetos['dente-36'] /* ou dente-46, ou 'dente-36' */ });
g.distal         // +1: a distal (e o arco) em +x (36); −1: em −x (46)
dente.modelo.add(g.grupo);                 // mesmas coordenadas do modelo do dente
g.pose('parado' | 'aberto' | 'assentado' | 'sobre-o-dente', { instantaneo, duracao });   // → segundos
g.estado.abertura (mm por garra), .assento 0..1, .descida (mm), .velGiro
onFrame((t, now, dt) => g.atualizar(dt));
g.furos(mundo?)  // [{ pos, eixo, lado }] na abertura atual (a pinça usa)
g.envoltoria()   // raio máximo por ângulo em planta (o lençol usa)
g.ancoras.pontaMV, .pontaDV, .pontaML, .pontaDL, .furoV, .furoL, .arco, .asaV, .garraV …
g.conferencia, g.assento, g.info
```

Coordenadas: as de `dente.modelo` (mm; eixo do dente = eixo y; JAC vestibular em y = 0; z vestibular (+); x = m·lado). O arco passa pela distal: +x no 36, −x no 46.
Desempenho (CPU): padrão ~260 mil triângulos, ~2,5 s (malha + calibração); ultra ~1,7× isso. Grampos iguais na mesma página reaproveitam a malha (cada um com o seu buffer).
