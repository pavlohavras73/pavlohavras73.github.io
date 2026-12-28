#!/usr/bin/env bash
# Cuts the ten looping room clips for /fpv/ out of the two showcase renders.
#   scripts/fpv-clips.sh <materials folder with video/ and shots/> [output folder]
# New renders may be timed differently: check the start seconds below before replacing the clips.
set -euo pipefail
M=$1; O=${2:-$(dirname "$0")/../public/video/fpv}; mkdir -p "$O"
# name, render, start second. The last 0.6 s dissolves into the first, so the loop has no jump.
enc() {
  ffmpeg -nostdin -v error -y -ss "$3" -t 6.15 -i "$M"/video/*_"$2"_1080p60.mp4 -filter_complex "[0:v]fps=30,scale=1280:720:flags=lanczos,split[a][b];[a]trim=0.6:6.1,setpts=PTS-STARTPTS[m];[b]trim=0:0.6,setpts=PTS-STARTPTS[h];[m][h]xfade=transition=fade:duration=0.6:offset=4.9,format=yuv420p[v]" -map "[v]" -an -c:v libx264 -threads 8 -preset slow -crf 29 -movflags +faststart "$O/$1.mp4"
  ffmpeg -nostdin -v error -y -i "$O/$1.mp4" -frames:v 1 "$O/$1.png"; magick "$O/$1.png" -quality 74 "$O/$1.webp"; rm "$O/$1.png"
}
enc well cyberpunk 0.02; enc market cyberpunk 6.22; enc arcade cyberpunk 12.42; enc subway cyberpunk 18.62; enc slums cyberpunk 24.82
enc gate gothic 0.02; enc crypt gothic 6.22; enc blades gothic 12.42; enc forest gothic 18.62; enc nave gothic 24.82
for p in 01_slums:slums 02_nave:nave; do magick "$M/shots/${p%%:*}.png" -resize 960x -quality 72 "$O/door-${p##*:}.webp"; done
