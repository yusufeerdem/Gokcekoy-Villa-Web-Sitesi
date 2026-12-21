#!/bin/sh
# Sinematik giriş videoları: img/sinema/ karelerinden ileri ve geri (ters sırada) birer video.
# Geri kaydırmada ters video ileri oynatılır; böylece telefon iki yönde de donanım çözücüsüyle akıcı oynatır.
# -g 8 -bf 0: sık anahtar kare, yön değişiminde tek atlama hızlı olsun.
set -e
cd "$(dirname "$0")/.."
GECICI=$(mktemp -d)
for k in y d; do
  if [ $k = y ]; then ad=yatay; else ad=dikey; fi
  n=$(ls img/sinema/$k/*.webp | wc -l)
  for i in $(seq 1 $n); do ln -sf "$PWD/img/sinema/$k/$(printf %03d $i).webp" "$GECICI/$(printf %03d $((n + 1 - i))).webp"; done
  for yon in ileri geri; do
    if [ $yon = ileri ]; then kaynak="img/sinema/$k"; cikti=video/sinema-$ad.mp4
    else kaynak="$GECICI"; cikti=video/sinema-$ad-geri.mp4; fi
    ffmpeg -v error -y -framerate 24 -i "$kaynak/%03d.webp" -c:v libx264 -preset veryfast -crf 22 -g 8 -bf 0 \
      -pix_fmt yuv420p -movflags +faststart -an "$cikti.yeni.mp4"
    mv "$cikti.yeni.mp4" "$cikti"
  done
  rm -f "$GECICI"/*.webp
done
rmdir "$GECICI"
