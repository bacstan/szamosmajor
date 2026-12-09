#!/usr/bin/env bash
# Letölti a weboldal képeit a saját tárhelyre (img/), és bélyegképet készít róluk (img/t/).
# Forrás: a jelenlegi szamosmajor.hu, ha ott nincs meg, a Google Drive nyilvános előnézete.
set -u
mkdir -p img img/t
ok=0; hiba=0

letolt() { # letolt URL CEL
  local tmp; tmp="$(mktemp)"
  if curl -fsSL --retry 3 --retry-delay 2 -m 90 -A "Mozilla/5.0" -o "$tmp" "$1" \
     && [ "$(stat -c%s "$tmp")" -gt 5000 ] \
     && file -b --mime-type "$tmp" | grep -q '^image/'; then
    if file -b --mime-type "$tmp" | grep -q 'image/jpeg'; then
      mv "$tmp" "$2"
    else
      convert "$tmp" -background white -flatten -quality 85 "$2" && rm -f "$tmp"
    fi
    return 0
  fi
  rm -f "$tmp"; return 1
}

while read -r id; do
  [ -z "$id" ] && continue
  [ -s "img/$id.jpg" ] && continue
  if letolt "https://szamosmajor.hu/img/$id.jpg" "img/$id.jpg" \
     || letolt "https://drive.google.com/thumbnail?id=$id&sz=w1600" "img/$id.jpg"; then
    ok=$((ok+1))
  else
    echo "HIBA: $id"; hiba=$((hiba+1))
  fi
  sleep 0.3
done < scripts/kepek.txt

[ -s img/og.jpg ] || letolt "https://szamosmajor.hu/img/og.jpg" img/og.jpg || echo "HIBA: og.jpg"

for f in img/*.jpg; do
  b="$(basename "$f")"
  [ -s "img/t/$b" ] || convert "$f" -resize '480x480>' -quality 78 "img/t/$b"
done

echo "Letöltve: $ok, hiba: $hiba"
exit 0
