#!/usr/bin/env bash
# Letölti a videókat a Google Drive-ról, webre tömöríti őket (video/NEV.mp4), és állóképet készít (video/NEV.jpg).
set -u
mkdir -p video
while read -r id nev; do
  [ -z "${id:-}" ] && continue
  [ -s "video/$nev.mp4" ] && continue
  src="/tmp/$nev.src.mp4"
  ok=0
  for kiserlet in 1 2 3; do
    rm -f "$src"
    if gdown -q "$id" -O "$src" < /dev/null && ffprobe -v error "$src" < /dev/null; then ok=1; break; fi
    rm -f "$src"
    if curl -fsSL --retry 2 -m 600 -A "Mozilla/5.0" -o "$src" "https://drive.usercontent.google.com/download?id=$id&export=download&confirm=t" < /dev/null \
       && ffprobe -v error "$src" < /dev/null; then ok=1; break; fi
    sleep 20
  done
  if [ "$ok" != 1 ]; then echo "HIBA (letöltés): $nev"; continue; fi
  if ! ffmpeg -nostdin -v error -y -i "$src" \
      -vf "scale=w='if(gt(iw,ih),min(1920,iw),-2)':h='if(gt(iw,ih),-2,min(1280,ih))'" \
      -c:v libx264 -preset slow -crf 26 -pix_fmt yuv420p -c:a aac -b:a 96k -movflags +faststart \
      "video/$nev.mp4"; then echo "HIBA (tömörítés): $nev"; rm -f "video/$nev.mp4"; continue; fi
  if [ "$(stat -c%s "video/$nev.mp4")" -gt 90000000 ]; then echo "HIBA (túl nagy): $nev"; rm -f "video/$nev.mp4"; continue; fi
  ffmpeg -nostdin -v error -y -ss 1 -i "video/$nev.mp4" -frames:v 1 -q:v 4 "video/$nev.jpg"
  echo "KÉSZ: $nev $(du -h "video/$nev.mp4" | cut -f1) $(ffprobe -v error -select_streams v:0 -show_entries stream=width,height:format=duration -of csv=p=0 "video/$nev.mp4" < /dev/null | tr '\n' ' ')"
done < scripts/videok.txt
exit 0
