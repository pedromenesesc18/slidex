# Ofício: o piso de qualidade

Regras destiladas de duas referências e adaptadas para slides:
- [Impeccable](https://github.com/pbakaus/impeccable) (Paul Bakaus, Apache-2.0), em especial o "craft floor" e o modo *overdrive*;
- [skills de Emil Kowalski](https://github.com/emilkowalski/skills) (MIT), em especial `apple-design` e `choreograph`.

Se o usuário tiver essas skills instaladas, elas valem para o trabalho fora dos slides. Aqui está o que importa para um deck.

## Verifique no resultado renderizado

Cada item é uma checagem no snapshot, não uma intenção. Faça todas na mesma olhada e corrija em lote.

- **Contraste:** texto ≥ 4,5:1; texto grande ≥ 3:1. Sobre superfícies coloridas, o texto secundário deriva da cor da superfície ou do texto principal, **nunca de um cinza neutro**.
- **Profundidade:** sombra tem deslocamento e desfoque. Halo colorido sem deslocamento é enfeite.
- **Espaço:** grupos internos apertados, separação entre grupos generosa, mais espaço acima de um título do que abaixo.
- **Tipo:** escala com degraus óbvios de tamanho e peso; títulos balanceados; tracking não mais apertado que −0,045em; números em tabelas com `tabular-nums` (`sx-mono` ou `font-variant-numeric`).
- **Movimento:** um momento autoral por seção, não o mesmo efeito em todo slide.
- **Superfícies do navegador:** seleção de texto, foco e barras de rolagem também carregam o tema (o engine já cuida do básico).

## Recuse (são o padrão da categoria, não decisões)

Os itens abaixo só voltam se o briefing pedir explicitamente:

- **Grade de cards iguais (ícone + título + texto) como estrutura do slide.** Cards são o contêiner preguiçoso; card dentro de card é sempre errado.
- **Kicker/rótulo acima do título** (proibido, sem exceção). O título se sustenta sozinho. Orientação em decks longos vem de `data-chapter`, que põe o nome da seção no canto do slide, longe do título.
- **Numeração 01/02/03** quando a sequência não carrega informação.
- **Texto em gradiente.** A ênfase vem de peso, tamanho ou cor sólida. Exceção rara: um único número de impacto num deck `keynote`.
- **Vidro e desfoque decorativos.**
- **Borda colorida grossa (> 1 px) na lateral** de cards, citações e destaques.
- **Sombra dura deslocada** (`4px 4px 0`) fora de um mundo neobrutalista escolhido.
- **Monoespaçada como fantasia de "técnico".** Mono é para código, dados e medidas.
- **Emoji ou caracteres Unicode no lugar de ícones.** Ícones desenhados (SVG), num só traço e peso.
- **Máscara geométrica fingindo recorte** (círculo ou polígono cortando uma foto para parecer que o objeto foi recortado). Use PNG com transparência ou não use.
- **Claro ou escuro escolhido pela categoria.** Escolha pela cena de uso: sala clara com projetor fraco pede tema claro; palco escuro com telão pede escuro.

## Coreografia (Emil Kowalski, adaptado)

1. **Elenco antes do tempo.** Para cada slide, liste o que se move e dê um papel:
   - **protagonista:** move primeiro e mais;
   - **apoio:** move menos e depois;
   - **decoração:** só aparece (fade), sem deslocamento;
   - **estático:** não anima.

   Se dois elementos querem ser protagonistas, o problema é de hierarquia, não de animação.
2. **Uma entrada por contêiner.** Se o card entra, o conteúdo dele já está lá dentro. Nunca anime o pai *e* escalone os filhos.
3. **Escalonamento uniforme é proibido.** Mesmo atraso, distância e duração para todos vira metrônomo. O `stagger` do engine já encurta os intervalos (`data-decay`, padrão 0,82); varie também o tratamento: o protagonista sobe, o apoio só aparece.
4. **Ordem só quando a ordem significa algo:** leitura, causa → efeito, ou algo que precisa chegar antes. Sem isso, entrem juntos.
5. **Sobreponha as passagens.** O segundo movimento começa um pouco antes de o primeiro terminar, para virar um gesto só e não uma fila.
6. **Direção segue o modelo mental.** Avançar empurra o conteúdo para a esquerda (o novo entra pela direita); voltar faz o contrário. O engine já respeita isso em `slide`, `cube` e `portal`.
7. **Saídas são simultâneas e mais curtas.** Ao sair de um slide, nada sai em sequência.
8. **Interrupção.** Apertar → várias vezes rápido precisa funcionar: o engine finaliza a transição em curso antes de começar a próxima. Teste isso no QA interativo de decks com efeitos pesados.

## Movimento físico (Apple, via Emil Kowalski)

- **Resposta imediata.** Um clique do apresentador reage no mesmo quadro: nada de atrasos artificiais antes do passo.
- **Desaceleração exponencial** (`ease-out`) em todas as entradas, sem quique. Overshoot só quando o movimento carrega impulso real (arrastar e soltar numa cena 3D), nunca numa entrada de slide.
- **Comece do valor atual.** Animações que podem ser interrompidas (trilhas de vídeo, cenas 3D) partem de onde o objeto *está*, não de onde deveria estar. Nas cenas 3D, use `x = damp(x, alvo, 0.3, dt)` (independente da taxa de quadros) ou uma mola criticamente amortecida (`physical-motion.md`), nunca animações com duração fixa.
- **Materializar = desfoque + escala juntos,** não só opacidade (`blur`, `zoom`).
- **Objetos grandes em movimento ficam semitransparentes no trajeto** e firmes ao assentar (o morph já cruza as opacidades).
- **Movimento reduzido não é movimento zero:** com `prefers-reduced-motion`, o engine troca as transições por um crossfade de ~200 ms, mostra as entradas no estado final e desliga parallax, deriva ociosa e vídeo guiado pelo mouse. Se a sequência *é* a explicação, ela continua existindo como passos.
- **Evite** fundos de tela cheia em loop lento (~0,2 Hz) por muito tempo. `sx-bg-aurora` e o parallax ocioso são para slides de abertura e encerramento, não para slides em que a turma vai ler por minutos.

## Ambição na medida (modo *overdrive*)

- **Contexto decide o "uau".** Partículas num lançamento de produto impressionam; na aula de cálculo, o "uau" é uma derivação que se constrói passo a passo sem esforço.
- **Teste da remoção:** tire o efeito. Se ninguém sentiria falta, ele não deveria estar ali.
- **Degradação elegante:** sem WebGL, internet ou animação, o slide continua bom (o estado final do PDF é a prova).
- **Nunca use ambição técnica para esconder fundamentos fracos.** Primeiro hierarquia, texto e ritmo; depois efeitos.
