#!/bin/sh
# Villalar sayfası girişi: villanın içinden terasa ve denize yürüyüş (Higgsfield Seedance 2.6, 8 sn, 1080p).
# Kaynaklar video-uretim/kaynak/villa-ic-(yatay|dikey).mp4. Web için küçültülür; sonda deniz 1 sn'de
# salona karışır, böylece döngü dikişsizdir. Kapak görselleri ilk kareden alınır.
set -e
cd "$(dirname "$0")/.."
for ad in yatay dikey; do
  if [ $ad = yatay ]; then boyut=1280:720; else boyut=720:1280; fi
  cikti=video/villa-ic-$ad.mp4
  ffmpeg -v error -y -i video-uretim/kaynak/villa-ic-$ad.mp4 -filter_complex "\
[0:v]scale=$boyut,fps=30,format=yuv420p,split[a][b];\
[a]trim=start=1,setpts=PTS-STARTPTS[govde];[b]trim=end=1,setpts=PTS-STARTPTS[bas];\
[govde][bas]xfade=transition=fade:duration=1:offset=6.04[v]" \
    -map "[v]" -an -c:v libx264 -preset veryfast -crf 25 -pix_fmt yuv420p -movflags +faststart "$cikti.yeni.mp4"
  mv "$cikti.yeni.mp4" "$cikti"
  ffmpeg -v error -y -i "$cikti" -frames:v 1 -q:v 4 img/villa-ic-$ad.jpg
done
