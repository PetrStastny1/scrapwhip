#!/bin/bash
set -euo pipefail
mkdir -p media
function renderReel() {
 node tools/movie.cjs "$1" "$2" | ffmpeg -y -loglevel error -f rawvideo -pix_fmt rgba -s "$1x$2" -framerate 24 -i pipe:0 -an -filter:v "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -c:v libx264 -threads 3 -crf 20 -preset veryfast -colorspace bt709 -color_trc bt709 -color_primaries bt709 -movflags +faststart "media/$3.mp4"
}
renderReel 1920 1080 landscape
renderReel 1080 1620 portrait
