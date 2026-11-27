#!/usr/bin/env bash
# Conferência de anatomia do dente-36 com scripts/geometria.py, sobre cortes do PRÓPRIO campo do
# objeto (o mesmo que gera a malha e a tampa do corte). Escreve acervo/objetos/dente-36/secoes/
# (PNG de cada corte, contornos.json, provas visuais do geometria.py e conferencia.md).
#   bash acervo/ferramentas/conferir-dente-36.sh
set -u
RAIZ="$(cd "$(dirname "$0")/../.." && pwd)"
S="$RAIZ/acervo/objetos/dente-36/secoes"
G="$RAIZ/scripts/geometria.py"
node "$RAIZ/acervo/ferramentas/secoes.mjs" dente-36 --saida "$S" > "$S.log" 2>&1 || { cat "$S.log"; exit 1; }
cd "$S"
OUT=conferencia.md
{
echo "# dente-36 · conferência de anatomia (geometria.py)"
echo
echo "Gerado por \`acervo/ferramentas/conferir-dente-36.sh\` em $(date -u +%Y-%m-%d). Cortes do campo do objeto a 40 px/mm"
echo "(parede de 0,8 mm = 32 px). Imagens: \`<corte>.png\` (esmalte cinza-claro, dentina, polpa vermelha, cemento)."
echo
echo '```'
cat "$S.log"
echo '```'
run() { echo; echo "### $1"; echo; echo '```'; shift; python3 "$G" "$@" 2>&1 | grep -v '^prova visual'; echo '```'; }
run "Eixo do contorno longitudinal (coroa → raiz mesial e raiz distal)" eixo contornos.json::longitudinal.dente --direcao baixo --png eixo-longitudinal.png
run "Longitudinal: polpa (câmara + MV + D) dentro do dente, parede ≥ 0,8 mm" checar contornos.json::longitudinal.dente contornos.json::longitudinal.polpa --parede 32 --png checar-longitudinal.png
run "MD central: passa entre MV e ML; só o D aparece" checar contornos.json::md-central.dente contornos.json::md-central.polpa --parede 32
run "VL pela raiz mesial: canal MV" checar contornos.json::vl-mesial.dente contornos.json::vl-mesial.polpa1 --parede 32 --png checar-vl-mesial.png
run "VL pela raiz mesial: canal ML" checar contornos.json::vl-mesial.dente contornos.json::vl-mesial.polpa2 --parede 32
run "VL pela raiz mesial: MV × ML separados" checar contornos.json::vl-mesial.dente contornos.json::vl-mesial.polpa1 --longe-de contornos.json::vl-mesial.polpa2 --parede 32
run "VL pela raiz distal: canal D no eixo" checar contornos.json::vl-distal.dente contornos.json::vl-distal.polpa --parede 32 --png checar-vl-distal.png
for c in trans-2 trans-5,6 trans-8 trans-10,5 trans-12,5; do
  for d in dente1 dente2; do for p in polpa1 polpa2 polpa3; do
    r=$(python3 "$G" checar "contornos.json::$c.$d" "contornos.json::$c.$p" --parede 20 2>/dev/null) || true
    if echo "$r" | grep -q "fora do externo: 0.00% da área"; then
      echo; echo "### Transversal $c: $p dentro de $d (parede ≥ 0,5 mm)"; echo; echo '```'; echo "$r" | grep -v '^prova visual'; echo '```'
    fi
  done; done
done
} > "$OUT"
rm -f "$S.log"
grep -c "✗" "$OUT" | sed 's/^/linhas com ✗: /'
echo "$S/$OUT"
