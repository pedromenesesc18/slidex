# instrumental-mao · Instrumental clínico de mão (gerador: cabo, haste e ponta ativa)

**Nível:** rascunho (esqueleto de 2026-11-27; vira **piloto** quando o QA automático passar e **conferido** quando o autor conferir — registre quem e quando aqui).
**Arquivo:** `instrumental-mao.js` (script clássico; precisa de `../../nucleo/nucleo.js`; usa `../../materiais/instrumentos.js` (família instrumentos)).
**Licença:** MIT (código do Slidex). TODO: malha de terceiros? Só CC0/CC-BY/MIT, com crédito no catálogo e em THIRD_PARTY_NOTICES.md.

![prévia](previa.png)

Prévias (`node acervo/ferramentas/previa.mjs objeto instrumental-mao --pose <pose> --saida acervo/objetos/instrumental-mao/previas/<pose>.png`): TODO.

## O que mostra

- TODO: a forma (o que é), em uma linha por parte. **Só objeto e técnica**: nada do que se diz sobre ele numa aula (indicação, protocolo, número clínico).

## Poses

| Pose | O que faz |
|---|---|
| `inteiro` | TODO |
| `deitado` | TODO |

## Medidas e fontes (`medidas` no módulo)

| Medida | Valor | Origem |
|---|---|---|
| TODO (ex.: diâmetro na ponta) | TODO | **medida de TABELA** — fonte (norma, livro, página) |
| TODO (ex.: comprimento do cabo) | TODO | forma desenhada |

"Medida de tabela" = número com fonte. "Forma desenhada" = valor escolhido para parecer certo, **não** número de aula: são esses os pontos que o autor deve conferir. O que o original não dá não se inventa: vira pergunta abaixo.

## Conferências feitas (automáticas)

`node acervo/objetos/instrumental-mao/conferir.mjs` → `secoes/conferencia.md` (API comum, poses, medidas com origem, tamanho da malha; com `--canal MV|ML|D`, o objeto seguindo o canal do dente-36 pelo módulo de encaixe). TODO: o que a conferência mede e os números que deu.

## O que o autor deve conferir

1. TODO: cada "forma desenhada" da tabela de medidas.
2. TODO: perguntas em aberto (o que o original não traz).

## API

```js
const o = SlidexAcervo.objetos['instrumental-mao'].criar(THREE, { qualidade: 'ultra' | 'padrao' });
scene.add(o.grupo);
o.pose('inteiro' | 'deitado', { instantaneo, duracao });   // → segundos
onFrame((t, now, dt) => o.atualizar(dt));
o.ancoras.ponta, o.ancoras.meio · o.medidas · o.info · o.enquadramento(pose) · o.dispose()
dente.modelo.add(o.grupo); o.seguir(dente.canais.MV, { profundidade: 1 });   // trilho do núcleo, como a lima
```
