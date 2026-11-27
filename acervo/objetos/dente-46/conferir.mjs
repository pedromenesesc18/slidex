#!/usr/bin/env node
// Conferência do dente-46 com acesso e das linhas centrais dos canais: atalho da conferência do gerador de
// dente (acervo/objetos/dente/conferir.mjs --dente dente-46). A anatomia do dente inteiro:
// bash acervo/ferramentas/conferir-dente.sh dente-46.
//   node acervo/objetos/dente-46/conferir.mjs [--qualidade padrao|ultra]
process.argv.push('--dente', 'dente-46');
await import('../dente/conferir.mjs');
