#!/usr/bin/env node
// Conferência do dente-36 com acesso e das linhas centrais dos canais: atalho da conferência do gerador de
// dente (acervo/objetos/dente/conferir.mjs --dente dente-36). A anatomia do dente inteiro:
// bash acervo/ferramentas/conferir-dente.sh dente-36.
//   node acervo/objetos/dente-36/conferir.mjs [--qualidade padrao|ultra]
process.argv.push('--dente', 'dente-36');
await import('../dente/conferir.mjs');
