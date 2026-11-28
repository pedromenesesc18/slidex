# sonda-endodontica · sonda endodôntica (dupla, tipo DG16: 45° e 70°)

**Nível:** piloto (QA automático sobre a malha passou em 2026-11-27; falta a conferência do autor — registre aqui quem e quando).
**Arquivo:** `sonda-endodontica.js` (script clássico, preset "sonda-endodontica" do gerador [`instrumental-mao`](../instrumental-mao/ficha.md); carregue `../../nucleo/nucleo.js`, `../../materiais/instrumentos.js` e `../instrumental-mao/instrumental-mao.js` antes).
**Licença:** MIT (código do Slidex). Procedural, sem malha de terceiros, sem marca nem logotipo. Referências reais do produto (fotos e desenhos de catálogo, o que mediram e o que mudaram no modelo): [`referencias.md`](referencias.md).

![prévia](previa.png)

Prévias (ultra no SwiftShader, sem GPU — servem para conferir forma e composição; a nitidez real só aparece numa GPU): `previas/inteiro.png`, `previas/ponta.png`, `previas/pontaB.png`, `previas/uso.png`, `previas/assoalho-36.png` (no assoalho do 36 com acesso, deck temporário).

## O que mostra

- Sonda **dupla** de pontas **retas e longas (16 mm)**, a **45°** (A) e a **70°** (B) do eixo do cabo, afinando até ponta aguda: a sonda que procura as **entradas dos canais** no assoalho da câmara.
- Forma das hastes pelo desenho do catálogo: a ponta de 45° tem um **cotovelo** (a haste sobe 21,9° por 9,4 mm e a ponta desce); a de 70° sai de uma haste reta de 23,2 mm. As pontas ficam para lados opostos.
- No **36 com acesso**: a ponta A na entrada de MV, ML e D, sem tocar esmalte/dentina (conferido; prévia no assoalho abaixo).

## Poses

| Pose | O que faz |
|---|---|
| `inteiro` | cabo na horizontal, giro lento |
| `ponta` / `pontaB` | a ponta de 45° / 70° de perto |
| `uso` | a ponta A para baixo, cabo para cima |
| (`apontar`) | a ponta numa entrada de canal (receita abaixo) |

## Medidas e fontes (`medidas` no módulo)

| Medida | Valor | Origem |
|---|---|---|
| Comprimento das pontas retas | 16 mm | **catálogos de distribuidores** (descrição do modelo DG16: "both tips are 16 mm in length") |
| Ângulos | 45° (A) e 70° (B) | **idem** ("set at different angles of 45° and 70°"); **lido como o desvio entre a ponta reta e o eixo do cabo** — conferir |
| Ø a 0,5 / 4 / 16 mm da ponta | 0,20 / 0,54 / 0,96 mm | forma desenhada |
| Haste até a dobra: 13,3 mm (45°, com cotovelo de 21,9° por 9,4 mm) e 23,2 mm (70°) | — | **desenho de catálogo de fabricante** (p. A929; escala 0,262 mm/px pela ponta de 16 mm; ver referencias.md) |
| Raios das dobras (0,85–1,2 mm) | — | desenho de catálogo (no limite da resolução) |
| Cabo | Ø 6,35 mm, recartilhado em losango (passo 0,9, 0,18 mm) | Ø: **patente US 6.257.887** (≈ ¼"); recartilhado e comprimento: forma desenhada |

"Forma desenhada" = valor escolhido para parecer certo, **não** número de aula: são os pontos que o autor deve conferir.

## Conferências feitas (automáticas)

`node acervo/objetos/sonda-endodontica/conferir.mjs` → `secoes/conferencia.md` (o trabalho está em `../instrumental-mao/conferencia.mjs`): API comum, todas as poses e enquadramentos, cada medida com origem e a **malha medida**:

- Ø do cabo 6,350 mm; ponta A 44,95° e 16,0 mm retos; ponta B 69,95° e 16,0 mm retos (fatias perpendiculares à ponta: centróides na linha até o começo da dobra); Ø a 0,5 / 4 mm 0,20 / 0,54 mm.
- **Encaixe no 36 com acesso** (`ferramentas/encaixe.mjs`, hospedeiro `dente-36` do gerador de dente, coordenadas do modelo do dente): ponta A alinhada à direção do canal na entrada (média do 1º 1,5 mm de `dente.canais[c].pontos`), ponta 0,25 mm além de `pontos[0]`, cabo para lingual-distal. Nos três canais: **nada da sonda em esmalte/dentina** (folga mínima 0,274 MV · 0,241 ML · 0,408 D mm, na boca do canal), ponta (0,5 mm) dentro do canal, ponta a 0,250 mm da entrada, folga da haste às paredes da cavidade 0,45 / 0,55 / 0,57 mm, ponta (1 mm) a 0,26 / 0,23 / 0,37 mm da parede do orifício. Cortes longitudinais pelo eixo da ponta (`secoes/encaixe-36-MV.png`, `-ML`, `-D`) passados por `scripts/geometria.py checar`: sonda dentro do espaço livre.

## O que o autor deve conferir

1. A leitura dos ângulos (45°/70° entre a ponta e o cabo) e o comprimento das pontas contra a sonda que você usa; se as duas pontas dobram para o mesmo lado ou para lados opostos (aqui: opostos).
2. Os diâmetros da ponta (desenhados).
3. A posição de uso no 36 (a ponta alinhada ao canal, 0,25 mm dentro do orifício; o cabo para lingual-distal) — é forma, não protocolo.

## API

```js
const s = SlidexAcervo.objetos['sonda-endodontica'].criar(THREE, { qualidade: 'ultra' });
// no 36 com acesso (a receita conferida: conferencia.mjs, posicionarNo36):
dente.pose('acesso'); dente.modelo.add(s.grupo);
const P = dente.canais.MV.pontos;                       // pontos[0] = entrada
const d = direcaoDaEntrada(P);                           // média do 1º 1,5 mm (normalizada)
s.apontar(P[0].map((x, i) => x + d[i] * 0.25), d, { cabo: [0.3, 1, -0.8] });
s.apontar(outro, d2, { cabo, recuo: 2.5 });             // recuo: sobe ao longo do canal (animável)
s.ancoras.ponta (rótulo "entrada do canal") / pontaB / cotovelo / haste / cabo
```

Coordenadas e o resto da API: [ficha do gerador](../instrumental-mao/ficha.md).
