# Lições aprendidas — slidex-create

Registro vivo do que o uso ensinou a esta skill. Gerado e lido por `scripts/aprender.mjs`; regras do
processo em `skills/slidex-aprender/SKILL.md`. Cada lição tem evidência; lição do autor traz as
palavras dele. Estados: **ativa** (vale e é lida antes do trabalho), **promovida** (já virou regra
numa referência ou checagem — fica aqui só como histórico), **aposentada** (deixou de valer).

### L-2026-12-06-06 · Instrução do usar.mjs colada no HTML engoliu uma tag
- tipo: tecnica
- skill: create
- quando: 2026-12-06
- tags: acervo,deck
- evidência: deck de teste da esteira: a linha 'Cole DEPOIS de <script src="slidex/slidex.js">…' colada no body abriu um <script> que engoliu registro.js → TypeError SlidexAddons.usar em luz/estudio.js
- regra: Cole só as linhas <script> do usar.mjs; desde 2026-12-06 as instruções vão para o stderr (usar.mjs … > tags.html é seguro)
- checagem: acervo/ferramentas/usar.mjs: stdout só com tags
- estado: promovida
- vezes: 1
- nota: 2026-12-06: → checagem em usar.mjs (stdout só com tags)

### L-2026-12-06-08 · Checkout no Windows com CRLF quebra os leitores de texto
- tipo: tecnica
- skill: create
- quando: 2026-12-06
- tags: windows,crlf
- evidência: Clone no Windows com core.autocrlf=true: aprender.mjs ler listou as lições com todos os campos undefined (regex com \r no fim da linha); com LF, normal (2026-12-06)
- regra: O repositório força LF (.gitattributes: * text=auto eol=lf); num clone antigo com core.autocrlf=true, refaça o checkout (git rm -r --cached . && git reset --hard) antes de rodar qualquer script
- checagem: nenhuma
- estado: ativa
- vezes: 1
