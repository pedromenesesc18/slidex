# pinca-clinica · pinça clínica (tipo College, angulada)

**Nível:** piloto (QA automático sobre a malha passou em 2026-11-27; falta a conferência do autor — registre aqui quem e quando).
**Arquivo:** `pinca-clinica.js` (script clássico, preset "pinca-clinica" do gerador [`instrumental-mao`](../instrumental-mao/ficha.md); carregue `../../nucleo/nucleo.js`, `../../materiais/instrumentos.js` e `../instrumental-mao/instrumental-mao.js` antes).
**Licença:** MIT (código do Slidex). Procedural, sem malha de terceiros, sem marca nem logotipo. Referências reais do produto (fotos e desenhos de catálogo, o que mediram e o que mudaram no modelo): [`referencias.md`](referencias.md).

![prévia](previa.png)

Prévias (ultra no SwiftShader, sem GPU — servem para conferir forma e composição; a nitidez real só aparece numa GPU): `previas/inteiro.png`, `previas/fechada.png`, `previas/ponta.png`, `previas/uso.png`.

## O que mostra

- **Pinça de algodão tipo College, tipo 1 (angulada)**: duas pernas de aço acetinado (escovado ao longo do comprimento), unidas no fim, que estreitam até **lâminas** dobradas a 40° **no plano da face larga** (as pernas se empilham e fecham na direção da espessura, como nas fotos de produto); a haste converge 4° para o lado da dobra antes da lâmina.
- **Serrilha** transversal na face de fora do cabo (de 52 a 87 mm da ponta) e **dentes** nas faces internas das pontas (relevo na malha), **pino-guia** atravessando as pernas a 47 mm da ponta.
- Abre e fecha (`estado.abrir`, as pernas giram em volta da solda; aberta em repouso).

## Poses

| Pose | O que faz |
|---|---|
| `inteiro` | aberta, pela face larga (a dobra de perfil), levemente girada, giro lento |
| `fechada` | as pontas se tocam |
| `ponta` | as lâminas de perto |
| `uso` | fechada, pontas para baixo |

## Medidas e fontes (`medidas` no módulo)

| Medida | Valor | Origem |
|---|---|---|
| l (comprimento, fechada) | 150 ± 5 mm | **ISO 15098-3:2000, 4.2 e tabela 1** |
| b1 (largura da lâmina a 3 mm da ponta) | 1,3 ± 0,2 mm | **ISO 15098-3:2000, tabela 1** |
| b2 (espessura da lâmina a 3 mm da ponta) | 1,1 ± 0,2 mm | **idem** |
| b3 (comprimento da lâmina, ponta → vértice do ângulo) | 10 ± 1 mm | **idem** |
| h1 (eixo → extremidade da lâmina) | 8 ± 1 mm | **idem** |
| α (ângulo da lâmina, tipo 1) | 40° ± 5° | **idem** |
| Pino-guia, cabo serrilhado, pontas serrilhadas ou lisas | presentes | **ISO 15098-3:2000, 4.3–4.5** (exigências) |
| Plano da dobra, zona da serrilha do cabo (52–87 mm da ponta), pino a 47 mm | — | **foto de produto** (pinça College de 15 cm, escala pelo comprimento; ver referencias.md) |
| Convergência da haste (4° nos ~22 mm antes da lâmina) | — | forma desenhada para dar o h1 da norma (a lâmina sozinha dá ~6,4 mm) |
| Largura do cabo (6,4 mm), espessura das pernas (1,5), folga entre as pernas, abertura (8 mm) | — | forma desenhada |
| Cabo | Ø 6,35 mm, recartilhado em losango (passo 0,9, 0,18 mm) | Ø: **patente US 6.257.887** (≈ ¼"); recartilhado e comprimento: forma desenhada |

"Forma desenhada" = valor escolhido para parecer certo, **não** número de aula: são os pontos que o autor deve conferir.

## Conferências feitas (automáticas)

`node acervo/objetos/pinca-clinica/conferir.mjs` → `secoes/conferencia.md` (o trabalho está em `../instrumental-mao/conferencia.mjs`): API comum, todas as poses e enquadramentos, cada medida com origem e a **malha medida**:

- Fechada: l 150,000 mm; h1 8,320 mm; α 40,0°; b1 1,267 mm; b2 1,136 mm; b3 10,113 mm (pelos pontos de medição da tabela 2 da norma; b3 até o vértice com a haste logo acima da dobra); pino-guia presente; abertura 8 mm entre as pontas (inteiro).

## O que o autor deve conferir

1. A ISO 15098-3:2000 foi **retirada em 2020**; a ISO 15098:2024 (vigente) não foi conferida.
2. A convergência de 4° da haste (desenhada para fechar o h1 = 8 da norma) e o fim das pernas (nas fotos, liso e arredondado).
3. Largura do cabo, posição do pino-guia, abertura em repouso (desenhados).

## API

```js
const p = SlidexAcervo.objetos['pinca-clinica'].criar(THREE, { qualidade: 'ultra' });
p.pose('inteiro' | 'fechada' | 'ponta' | 'uso');
p.estado.abrir = 0..1;   // ou por pose
p.ancoras.pontas / serrilha / pino / cotovelo / solda · p.grupos.pernas.pernaSup / pernaInf
```

Coordenadas e o resto da API: [ficha do gerador](../instrumental-mao/ficha.md).
