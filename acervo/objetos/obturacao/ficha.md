# obturacao · o material obturador preenchendo o canal (guta-percha + cimento; ou o líquido irrigador)

**Nível:** piloto (QA automático passou nos canais MV, ML e D do 36; falta a conferência do autor).
**Arquivo:** `obturacao.js` (script clássico; precisa de `../../nucleo/nucleo.js` (trilho) e do dente — `../dente/dente.js` + `../dente-36/dente-36.js` —; usa `../../materiais/materiais.js` (guta-percha) e `../../materiais/instrumentos.js` (cimento, líquido)).
**Licença:** MIT (código do Slidex). Geometria tirada do próprio modelo do dente. **Referências:** [`referencias.md`](referencias.md).

![prévia](previa.png)

Prévias (ultra, SwiftShader): `previa.png` (MV do 36 cheio, no corte do acesso), `previas/canal-36-MV.png` (o dente inteiro no corte), `previas/canal-36-MV-metade.png` (preenchida até a metade), `previas/inteiro.png` (sozinha: o "molde" do canal MV, girando).

## O que mostra

- **A forma do canal do próprio dente**: em cada seção perpendicular ao **trilho** do canal (o mesmo caminho de lima, cones, espaçador e agulha), a cada 0,03 mm (ultra), raios em 96 direções saem da linha central até a parede da polpa (campo do dente, bisseção). Nada de cilindro desenhado: oval onde o canal é oval, afunilando até o CT.
- **Duas camadas**: cimento (externa, fina, meio transparente) e guta-percha (núcleo, cor das fotos). Recuada 0,01 mm da parede: nunca sai do canal.
- Do **CT** (canal − 1 mm) até o **topo** (0,6 mm abaixo da entrada); a ponta apical fecha em calota dentro da última seção; a frente é uma tampa plana.
- `preencher(t)`: o nível sobe do CT (t = 0) até o topo (t = 1), de apical para cervical, com velocidade quase constante.
- **Corte**: acompanha o corte longitudinal do dente em que está pendurada (`corte: 'auto'`) ou `cortar(plano)`: o lado tirado é descartado no shader e a face cortada é uma **fita plana por camada**, feita das cordas exatas de cada seção no plano (núcleo de guta com a borda de cimento), um pouco à frente da tampa do dente.
- `conteudo: 'irrigante'`: a mesma forma, uma camada de líquido (fantasma com listras que correm) — o irrigante enchendo o canal no deck.
- **Canal PREPARADO** (desde 2026-11-28; decisão do autor: lima e cone 25/.08): `criar(THREE, { dente, campoCanal: dente.canalPreparado.espaco })` — a seção vem do espaço do canal preparado do gerador de dente (o canal natural ∪ o volume da lima 25/.08 no CT) em vez da polpa natural. A cena `obturacao` usa assim (obturação e líquido).

## Poses

| Pose | O que faz |
|---|---|
| `inteiro` | gira (solta); não mexe no nível |
| `vazio` · `metade` · `cheio` | preenchimento 0 · 0,5 · 1 |

## Medidas e fontes

| Medida | Valor | Origem |
|---|---|---|
| Seção | a do canal do dente-36 (polpa) | **modelo** (campo do dente-36; anatomia na ficha do 36) |
| Folga até a parede | 0,01 mm | forma desenhada (não tocar a malha do dente) |
| Espessura do cimento | 0,03 mm | forma desenhada (espessura visual; **não** é dado de aula) |
| CT | canal − 1 mm | escolha de desenho (a mesma da lima e dos cones; o autor define) |
| Topo | 0,6 mm abaixo da entrada | escolha de desenho (o funil da entrada, que o trilho não segue) |
| Cor da guta / do cimento | #e2683a / #ece2cc | forma desenhada (guta pelas fotos; cimento varia por produto) |

"Material obturador = em geral pontas + cimento" (ISO 6877:2021, 3.1 e 3.15).

## Conferências (automáticas)

`node acervo/objetos/obturacao/conferir.mjs` → `secoes/conferencia.md` (todas passaram):

- **Não sai do canal**: em MV, ML e D, preenchimento 0,25 / 0,5 / 1, sem e com o corte longitudinal: **0 vértices** fora da polpa (folga mínima ~0,008–0,010 mm).
- **Nível**: a frente fica no s pedido e o fundo no CT (±0,06 mm); com o corte, nada passa do CT nem acima do nível.
- **Vazios**: 100,00 % dos pontos da polpa (≥ 0,02 mm da parede; 138–343 mil por canal) cobertos; maior vazio 0,000 mm.
- `conteudo: 'irrigante'`: 0 vértices fora da polpa.
- **No canal PREPARADO** (`campoCanal` = espaço do canal preparado, 25/.08 no CT): as mesmas conferências (não sai do canal, nível, vazios, cortes) → seção "Canal PREPARADO" do `secoes/conferencia.md`, cortes `secoes/preparo-36-*`.
- Cortes (meio, apical, longitudinal) com `geometria.py checar`: **0 % fora** do canal em todos (parede mínima 0,007–0,009 mm). O critério do snapshot é informativo aqui (uma obturação encosta na parede de propósito).

## Limitações e o que o autor deve conferir

1. **Obturação ideal**: sem vazios nem cones individuais (a referência de micro-CT mostra vazios na condensação lateral). Opção futura, se a aula pedir.
2. Espessura e cor do cimento; cor da guta.
3. CT (canal − 1 mm) e topo (0,6 mm abaixo da entrada): escolhas de desenho.
4. O corte 'auto' acha a metade cortada do dente pelo nome do grupo (`acesso-a`/`longitudinal-a` e, com o canal preparado, `preparo-a`): se o gerador de dente mudar esses nomes, use `cortar(dente.cortes.longitudinal.plano)`.

## API

```js
const ob = SlidexAcervo.objetos.obturacao.criar(THREE, {
  qualidade: 'ultra' | 'padrao', dente,               // instância (ou o módulo); padrão: dente-36
  conteudo: 'guta' | 'irrigante', cimento: 0.03, folga: 0.01, canal: 'MV', recuo: 1, topo: 0.6, corte: 'auto' | false, corGuta,
});
dente.modelo.add(ob.grupo);
ob.seguir(dente.canais.MV, { recuo: 1 /* ou ct */, topo: 0.6 });   // → { comprimento, ct, topo, recuo }
ob.preencher(0); ob.pose({ preenchimento: 1 }, { duracao: 4 });
ob.cortar(dente.cortes.longitudinal.plano) · ob.cortar(null)
ob.nivel · ob.construcao · ob.raioParede(s, ang) · ob.ancoras.apice / meio / frente / topo
```
