# Lições aprendidas — slidex-acervo

Registro vivo do que o uso ensinou a esta skill. Gerado e lido por `scripts/aprender.mjs`; regras do
processo em `skills/slidex-aprender/SKILL.md`. Cada lição tem evidência; lição do autor traz as
palavras dele. Estados: **ativa** (vale e é lida antes do trabalho), **promovida** (já virou regra
numa referência ou checagem — fica aqui só como histórico), **aposentada** (deixou de valer).

### L-2026-11-27-01 · Grampo sobre o 46 com o arco no lado mesial
- tipo: tecnica
- skill: acervo
- quando: 2026-11-27
- tags: lado,espelho
- evidência: grampo.js monta o arco em +x; no 46, +x é a mesial (relatório do gerador de dente; ficha do grampo)
- regra: Objeto que encosta num dente espelhado lê o lado (D.lado) para toda a geometria, inclusive o arco e as âncoras
- checagem: nenhuma (a fazer: grampo/conferir.mjs com o arco do lado distal no 36 e no 46)
- estado: ativa
- vezes: 1

### L-2026-11-27-02 · 46 como espelho exato do 36
- tipo: autor
- skill: acervo
- quando: 2026-11-27
- tags: espelho
- palavras: serve
- evidência: pergunta 'o espelho exato serve como 46?' respondida pelo autor; registrado em dente-46/ficha.md (commit 08b6832)
- regra: O 46 é o espelho exato do 36; não criar anatomia própria do 46 sem o autor pedir
- checagem: nenhuma
- estado: ativa
- vezes: 1

### L-2026-11-27-03 · Acervo de uso pessoal: licenças restritas permitidas em externos
- tipo: autor
- skill: acervo
- quando: 2026-11-27
- tags: licenca
- palavras: minha ideia é só para uso pessoal, não vou comercializar nem abrir para uso de outras pessoas
- evidência: conversa de 2026-11-27; repositório privado
- regra: Modelos pagos, CC BY-SA, CC BY-NC ou de IA podem entrar, só em acervo/externos/ com LICENCA.md; avisar quando o HTML único for para terceiros
- checagem: nenhuma
- estado: ativa
- vezes: 1

### L-2026-11-27-04 · Externos no padrão ultra do acervo
- tipo: autor
- skill: acervo
- quando: 2026-11-27
- tags: externo,ultra
- palavras: eles devem seguir a mesma linha, ou serem adaptados, a ideia de ultra qualidade
- evidência: conversa de 2026-11-27; criterios.md §2 e caminhos.md §7
- regra: Modelo externo nunca entra cru: limpeza, malha → campo → nucleo.malhar, materiais e luz do acervo, dois níveis, prévia de paridade ao lado do 36
- checagem: nenhuma
- estado: ativa
- vezes: 1

### L-2026-11-27-05 · Sentido da reciprocação invertido
- tipo: tecnica
- skill: acervo
- quando: 2026-11-27
- tags: sentido
- evidência: commit 7736dc0; teste t-recip.mjs mediu o sinal de Δrot
- regra: Todo sentido (corte, hélice, giro visto do cabo) tem teste que mede o sinal
- checagem: a fazer: incorporar ao lima-niti/conferir.mjs
- estado: promovida
- vezes: 1
- nota: 2026-11-27: → slidex-acervo/references/pensamento.md §6 (falta virar checagem)

### L-2026-11-27-07 · Referências reais do produto antes de criar
- tipo: autor
- skill: acervo
- quando: 2026-11-27
- tags: referencia
- palavras: sempre antes de criar, pesquise referências reais do produto
- evidência: sonda exploradora feita de memória com pontas iguais; a foto do instrumento do autor mostrou cajado + angulada (2026-11-27)
- regra: Pesquisar fotos/catálogos reais (vários fabricantes e ângulos, macro da ponta, foto do autor; anatomia publicada) antes de modelar; referencias.md com ≥ 3 e comparação lado a lado no fim
- checagem: a fazer: conferência que reprova sem referencias.md
- estado: ativa
- vezes: 1

### L-2026-11-28-01 · Sonda exploradora nº 5 pela foto do autor
- tipo: autor
- skill: acervo
- quando: 2026-11-28
- tags: referencia
- palavras: 1 e 2, certos
- evidência: confirmação do autor em 2026-11-28; sonda-exploradora/ficha.md, Decisões do autor
- regra: A sonda exploradora do acervo é a nº 5 dupla (cajado #23 + angulada #17) com a ponta angulada voltando para o cabo a 111°, como na foto do instrumento do autor
- checagem: nenhuma
- estado: ativa
- vezes: 1
