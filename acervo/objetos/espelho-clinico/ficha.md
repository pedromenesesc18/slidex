# espelho-clinico · espelho clínico (cabo e cabeça plana nº 4)

**Nível:** piloto (QA automático sobre a malha passou em 2026-11-27; falta a conferência do autor — registre aqui quem e quando).
**Arquivo:** `espelho-clinico.js` (script clássico, preset "espelho-clinico" do gerador [`instrumental-mao`](../instrumental-mao/ficha.md); carregue `../../nucleo/nucleo.js`, `../../materiais/instrumentos.js` e `../instrumental-mao/instrumental-mao.js` antes).
**Licença:** MIT (código do Slidex). Procedural, sem malha de terceiros, sem marca nem logotipo. Referências reais do produto (fotos e desenhos de catálogo, o que mediram e o que mudaram no modelo): [`referencias.md`](referencias.md).

![prévia](previa.png)

Prévias (ultra no SwiftShader, sem GPU — servem para conferir forma e composição; a nitidez real só aparece numa GPU): `previas/inteiro.png`, `previas/ponta.png`, `previas/uso.png`, `previas/desmontado.png`.

**Reflexo real com assunto** (2026-12-06, RTX 3060): `previas/reflexo.png` — o espelho atrás do 36, com a normal na bissetriz câmera × lingual: o disco mostra a outra face do dente (2º passe de render). Nas prévias sozinho, a face sai escura porque reflete o fundo vazio atrás da câmera: o reflexo funciona, falta o que refletir. Cena: `previas/reflexo-cena.js` (deck com `new-deck.mjs` + `usar.mjs <deck> dente-36 espelho-clinico` + este script; prévia com `previa.mjs deck <deck> --slide 1`).

## O que mostra

- **Cabeça plana Ø 22 mm** (tamanho 4 da ISO 9873): caixa de aço polido com **borda formada abaixo da superfície de visão**, vidro (borda esverdeada visível no bisel) e **camada refletora frontal** (sem imagem dupla).
- **Reflexo real** (ultra): a cena espelhada de verdade, com o estúdio como céu do reflexo; no padrão, metal polido que reflete o HDRI. Custo na ficha do gerador (+1 render da cena por quadro).
- **Haste reta e coplanar com a cabeça** (como nas fotos de produto), 25 mm visíveis, e **colar**; a ponta da haste é a **rosca M2,5 × 0,45** (filete na malha) que entra no **soquete** do cabo.
- **Cabo** de torno recartilhado com cúpula na ponta; conjunto montado 167,3 mm (≤ 178 mm da norma).

## Poses

| Pose | O que faz |
|---|---|
| `inteiro` | cabo na horizontal, cabeça à direita com a face virada para a câmera, giro lento |
| `ponta` | a face do espelho de frente, de perto (o reflexo aparece) |
| `uso` | cabeça embaixo com a face para a câmera, cabo para cima e para a direita |
| `desmontado` | a cabeça desrosqueia girando (3 voltas) e sai 9 mm: aparece a rosca |

## Medidas e fontes (`medidas` no módulo)

| Medida | Valor | Origem |
|---|---|---|
| Ø da caixa (d1) | 22 mm (nº 4; `espelho: { d1 }` aceita 16–30 de 2 em 2) | **ISO 9873:1998, tabela 1** (designação = Ø nominal da caixa) |
| Ø da superfície de visão (d2) | 20 mm | **ISO 9873:1998, tabela 1**: d2 ≥ d1 − 2,5 mm; o valor dentro do limite é forma desenhada |
| Borda da caixa abaixo da superfície de visão | 0,115 mm | **ISO 9873:1998, 4.3.1** (exigência); o degrau é forma desenhada |
| Rosca haste/cabo | M2,5 × 0,45 | **ISO 9873:1998, 4.1.2** (M2,5 pela ISO 724; passo normal 0,45) |
| Comprimento total | 167,3 mm | **ISO 9873:1998, 4.1.1**: ≤ 178 mm; o valor é forma desenhada |
| Tipo | plano, refletor de face anterior | **ISO 9873:1998, 3.6–3.7** (tipos previstos); a escolha é do autor |
| Haste reta e coplanar, 25 mm visíveis (1,14 × Ø da cabeça), Ø 2,1–2,4 | — | **fotos de produto** (espelhos nº 4 de haste simples; ver referencias.md) |
| Espessura da caixa (2,15), vidro (1 mm), comprimento da rosca (5 mm) | — | forma desenhada (o comprimento de engate está numa figura não legível na prévia) |
| Cabo | Ø 6,35 mm, recartilhado em losango (passo 0,9, 0,18 mm) | Ø: **patente US 6.257.887** (≈ ¼"); recartilhado e comprimento: forma desenhada |

"Forma desenhada" = valor escolhido para parecer certo, **não** número de aula: são os pontos que o autor deve conferir.

## Conferências feitas (automáticas)

`node acervo/objetos/espelho-clinico/conferir.mjs` → `secoes/conferencia.md` (o trabalho está em `../instrumental-mao/conferencia.mjs`): API comum, todas as poses e enquadramentos, cada medida com origem e a **malha medida**:

- Ø da caixa 21,989 mm; Ø da borda interna (d2) 20,000 mm (≥ 19,5); borda 0,115 mm abaixo da superfície de visão; rosca Ø maior 2,500 mm e passo 0,449 mm (pelos mínimos do raio ao longo de uma geratriz); conjunto 167,3 mm; reflexo "real" no ultra.

## O que o autor deve conferir

1. Tamanho da cabeça (nº 4, 22 mm) e tipo (plano × de aumento; refletor frontal × posterior).
2. A haste reta (das fotos de produto) e o desenho do cabo (o espelho da clínica pode ter cabo oco, oitavado, de outra marca de rosca — a ISO 9873:2019 admite também a rosca imperial nº 4-48 UNF, segundo resumos; não conferido).
3. Se a ISO 9873:2019 (vigente) mudou algum número da edição de 1998 usada aqui.

## API

```js
const e = SlidexAcervo.objetos['espelho-clinico'].criar(THREE, { qualidade: 'ultra', reflexo: 'real' | 'env', resolucaoReflexo: 1024 });
scene.add(e.grupo);
e.pose('inteiro' | 'ponta' | 'uso' | 'desmontado');
e.apontar(ponto, direcao, { cabo });   // o centro da face encosta no ponto, a face olhando contra a direção
e.ancoras.espelho / aro / rosca / haste / cabo / serrilha · e.reflexo.renders (renders feitos)
```

Coordenadas e o resto da API: [ficha do gerador](../instrumental-mao/ficha.md).
