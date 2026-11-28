# cone-papel · cone de papel absorvente

**Nível:** piloto (QA automático passou; falta a conferência do autor).
**Arquivo:** `cone-papel.js` (arquivo fino: preset `cone-papel` do gerador `../cone-guta/cone-guta.js`; precisa de `../../materiais/instrumentos.js` — material `papelAbsorvente`).
**Licença:** MIT (código do Slidex). Procedural, sem marca. **Referências:** [`referencias.md`](referencias.md).

![prévia](previa.png)

Prévias (ultra, SwiftShader): `previa.png` (topo com a faixa de cor), `previas/ponta.png`, `previas/umido.png` (pose `umido`), `previas/canal-36-MV.png` (20/.02 no MV do 36; o `ver.html` não liga a umidade no canal — no deck de teste ela anima).

## O que mostra

- Cone pela **ISO 7551**: D, d3, d16 da Tabela 1 (o mesmo da guta), comprimento 28 mm, ponta **cônica fina**, **topo reto** (corte do rolo) com **2 mm tingidos** na cor ISO.
- **Papel enrolado**: branco, muito fosco, sheen de fibra; fibras alongadas no eixo e **emenda helicoidal** do enrolamento como variação de albedo/rugosidade no shader (sem textura com luz pintada), na coordenada da peça reta (acompanha a curva).
- **Absorção**: `umidade(t)` — uma frente úmida (mais escura, menos fosca, borda irregular) sobe da ponta; padrão: até o trecho que está dentro do canal. A faixa colorida molha junto (uniforms compartilhados).

## Poses

`inteiro` (girando), `ponta`, `topo`, `umido` (umidade 1). No canal: `p.pose({ profundidade: 1, umidade: 1 }, { duracaoEntrada: 2.2, duracaoUmidade: 3 })`.

## Medidas e fontes

| Medida | Valor | Origem |
|---|---|---|
| D, d3, d16 | Tabela 1 (25: 0,25 / 0,31 / 0,57 mm) | **ISO 7551:2023**, Tabela 1 |
| Conicidade | .02 (padrão); .04 por opção (uniforme nos 16 mm) | **ISO 7551:2023**, 3.4/3.5, 4.6 |
| Tolerância | ±0,05 (008–060), ±0,07 (070–140) em D, d3, d16 — do produto | **ISO 7551:2023**, 4.4 |
| Comprimento | 28 mm | **ISO 7551:2023**, 4.2 (≥ 28 mm); fabricantes: 28 mm (R&S, Becht), 28 ± 1 (DiaDent) |
| Cor | pelo tamanho; opcional no cone, pode ficar só no colo | **ISO 7551:2023**, 4.5 e Tabela 1 (= `coresIsoLima`) |
| Absorção | no ensaio sobe ≥ 10 mm acima do líquido | **ISO 7551:2023**, 4.7 — critério de ensaio; **não** é a velocidade da animação |
| Faixa de cor | 2,0 mm | forma desenhada (fotos JMU/R&S) |
| Ponta / topo | ogiva (comprimento 3,5·R0) / reto | forma desenhada (a norma aceita ponta arredondada, cônica ou romba) |
| Papel (cor, fibra, passo da emenda 3,5 mm, cor úmida) | — | forma desenhada (fotos) |
| Velocidade e alcance da umidade | — | forma desenhada (animação) |

## Conferências (automáticas)

`node acervo/objetos/cone-papel/conferir.mjs` → `secoes/conferencia.md` (todas passaram):

- Malha × Tabela 1 (15, 25, 60/.02; 25/.04): d3, d16, D projetado ±0,002 mm; 28 mm.

> **Raízes do 36 ajustadas em 2026-11-28** (canais mais curvos): as folgas da tabela do canal NATURAL abaixo mudaram alguns centésimos; os números atuais estão em `secoes/conferencia.md` (a escolha não mudou: a mesma do canal natural, conferida de novo).

- Cabe / não cabe no canal NÃO preparado do 36 (ponta no CT = canal − 1 mm):

| Cone | MV | ML | D | Sem encostar |
|---|---|---|---|---|
| 15/.02 | 0,084 | 0,084 | 0,113 | sim |
| 15/.04 | 0,064 | 0,063 | 0,111 | sim |
| **20/.02 (escolhido)** | **0,057** | **0,057** | **0,091** | **sim** |
| 20/.04 | 0,037 | 0,037 | 0,087 | não |
| 25/.02 | 0,031 | 0,031 | 0,068 | não |
| 25/.04 em diante | negativas no MV/ML | | | não |

- 20/.02 em MV, ML e D: 0 vértices em esmalte/dentina, ponta na polpa, **ponta no CT** (0,000 mm); cortes com `geometria.py`: nada a apontar.
- `umidade(1)` no MV leva a frente ao trecho dentro do canal; `umidade(0)` seca; a faixa do colo usa os mesmos uniforms.

## No canal PREPARADO (25/.08; decisão do autor, 2026-11-28)

Na cena `obturacao` o canal é o **preparado** pela lima 25/.08 (gerador de dente) e o cone de papel é **25/.08 com a forma da lima** (`variante: '25/.08'`: .08 até o Ø máximo de 1,2 mm da lima). Escolha documentada: há cones de papel de conicidade .08 (linhas "greater taper", ex.: Kerr Autofit .08) e cones de papel "dedicados" aos sistemas 25/.08 (Dentsply, família Reciproc: "dedicated absorbent paper points"); a ISO 7551 só tabela os .02, então a forma maior é do fabricante — aqui, a mesma da lima (forma desenhada, para o autor conferir).

- Conferido (`conferir.mjs`, seção "No canal PREPARADO"): forma do cone × lima, da ponta a 16 mm: diferença máxima de diâmetro **0,013 mm** (tolerância da ISO 7551: ±0,05 mm); em MV, ML e D do 36 preparado, profundidades 0,5 e 1: **0 vértices** em esmalte/dentina, ponta (1 mm) no canal, **ponta no CT** (0,000 mm).

## O que o autor deve conferir

1. Faixa de cor (2 mm, só no topo) e ponta/topo; aspecto do papel (branco, emenda helicoidal).
2. Cor do papel úmido (#7d6e5a: líquido incolor; com sangue seria outra) e a velocidade da absorção (desenho, não dado de aula).
3. Tamanho: 20/.02 no canal NATURAL do modelo; **25/.08** (a forma da lima) no canal PREPARADO das cenas; e o CT.

## Decisões do autor

- **2026-11-28 — lima e cone 25/.08** ("a lima e o cone devem ser iguais, então pegue uma lima 25.08 e um cone 25.08"): no canal preparado da cena `obturacao`, o papel segue a mesma forma (25/.08).

## API

```js
const p = SlidexAcervo.objetos['cone-papel'].criar(THREE, { qualidade: 'ultra', tamanho: 20, conicidade: 0.02, corUmida: '#7d6e5a' });
p.pose('umido'); p.umidade(0.5, { duracao: 2, ate: 12 });   // frente úmida até 12 mm da ponta
dente.modelo.add(p.grupo); p.seguir(dente.canais.MV, { profundidade: 0, acima: 9 });
p.pose({ profundidade: 1, umidade: 1 }, { duracaoEntrada: 2.2, duracaoUmidade: 3 });
// o resto: a API do gerador (../cone-guta/ficha.md)
```
