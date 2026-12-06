#!/usr/bin/env bash
# Teste de regressão da esteira: refaz o plano dos 8 nichos de teste (roteiros FICTÍCIOS) e confere
# o catálogo. Depois de mudar acervo/ferramentas/esteira.mjs, rode e compare com `git diff`.
#   bash acervo/dominios/_testes/rodar.sh
set -euo pipefail
cd "$(dirname "$0")/../../.."
for d in acervo/dominios/_testes/*/; do
  n=$(basename "$d")
  node acervo/ferramentas/esteira.mjs plano "$d/pedidos.json" --saida "$d/plano.md" --json "$d/plano.json" > /dev/null
  printf '%-22s %s\n' "$n" "$(node -e "const r=require('./$d/plano.json');console.log(r.map(x=>x.classe).join(' · '))")"
done
node acervo/ferramentas/esteira.mjs conferir
