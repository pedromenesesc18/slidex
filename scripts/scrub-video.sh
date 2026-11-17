#!/usr/bin/env bash
# Prepara um vídeo para ser "esfregado" (scrub) pelos passos ou pelo mouse:
# cada quadro vira keyframe, sem áudio, com faststart. Voltar no tempo fica suave.
#
#   bash scripts/scrub-video.sh entrada.mp4 [saida.mp4]
#   WIDTH=1280 CRF=26 bash scripts/scrub-video.sh entrada.mov
#
# Requer ffmpeg.
set -euo pipefail

if [ $# -lt 1 ]; then
  echo "Uso: bash scripts/scrub-video.sh <entrada> [saida.mp4]" >&2
  exit 1
fi
command -v ffmpeg >/dev/null || { echo "ffmpeg não encontrado." >&2; exit 2; }

in="$1"
out="${2:-${in%.*}.scrub.mp4}"
width="${WIDTH:-1920}"
crf="${CRF:-24}"

ffmpeg -hide_banner -loglevel error -y -i "$in" \
  -an -vf "scale='min(${width},iw)':-2" \
  -c:v libx264 -preset slow -crf "$crf" -g 1 -keyint_min 1 -pix_fmt yuv420p \
  -movflags +faststart "$out"

size=$(du -h "$out" | cut -f1)
dur=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$out")
echo "Vídeo pronto para scrub: $out ($size, ${dur}s)"
