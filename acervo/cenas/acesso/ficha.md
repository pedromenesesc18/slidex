# Cena pronta · acesso

**O que monta:** um molar inferior (36 ou 46) com a cavidade de acesso coronário do próprio modelo (derivada da câmara e das entradas), em três estados, com âncoras para os rótulos.
**Nível:** piloto (QA automático verde no 36 e no 46; falta o autor). **Arquivo:** `acesso.js` (usa `../cenas.js`).

| Passo | Estado | Coreografia |
|---|---|---|
| 0 `fechado` | dente inteiro (pose `inteiro`) | — |
| 1 `abrindo` | cavidade aberta (pose `acesso`) | a cavidade abre progressivamente, sem regerar malha (≈ 3 s) |
| 2 `corte` | acesso em corte longitudinal (pose `acesso-corte`) | a metade vestibular sai (≈ 1,6 s) |

Âncoras por passo (`rotulos(i)`): fechado — `cuspideMV`, `cuspideDV`, `cuspideD`, `cuspideML`, `cuspideDL`; abrindo — `cavidade`, `entradaMV`, `entradaML`, `entradaD`; corte — `cavidadeCorte`, `camara`, `assoalho`, `canalMV`, `canalD`, `esmalte`, `dentina` (o canal ML fica atrás do plano do corte). `enquadramento(i)`: de oclusal (vestibular para baixo) nos dois primeiros; de frente para o corte no último. Aceita o dente de outra cena (`dente: c.dente`): o 36 isolado vira o 36 do acesso (ponte).

**Objetos:** só o dente (`dente-36`/`dente-46`, piloto); versões em `conferencia.md`.

## Conferência

`node acervo/cenas/acesso/conferir.mjs` → `conferencia.md` (todas passaram), no 36 e no 46:
- fechado: sem cavidade nem corte; cúspides na superfície (|d| ≤ 0,006 mm) e **do lado certo** (M na mesial, D na distal do próprio dente; V em +z, L em −z);
- abrindo: acesso = 1; entradas MV, ML, D no espaço livre (o acesso chega a elas); a âncora "cavidade" dentro da cavidade (0,28 mm);
- corte: o corte do acesso ativo; âncoras no plano do corte (0,000 mm) e cada uma na camada que nomeia (câmara e canais na polpa; esmalte no esmalte, 0,93 mm; dentina na dentina, 1,09 mm; cavidade; assoalho a ≤ 0,3 mm da cavidade);
- animado: a abertura só cresce (0,02 → 1,00) e o fim é o estado instantâneo (0,000 mm).

Prévias: `previas/<dente>-<n>-<passo>.jpg`.

## O que o autor deve conferir

1. A forma da cavidade (é a do `dente-36`: ver a ficha dele) e a vista oclusal escolhida.
2. Os rótulos que a aula vai usar (a cena só oferece âncoras; o texto é da aula).
