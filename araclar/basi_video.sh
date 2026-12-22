#!/bin/sh
# Sayfa başı döngü videoları: ./araclar/basi_video.sh villa-ic   ya da   ./araclar/basi_video.sh peyzaj
#   villa-ic: villalar.html (villanın içinden terasa ve denize yürüyüş)
#   peyzaj:   proje.html (villaların arasındaki taş yollarda yürüyen aile ve çift)
# Kaynaklar video-uretim/kaynak/<ad>-(yatay|dikey).mp4 (Higgsfield Seedance 2.6, 8 sn; depoda yok).
# Web için 720p'ye küçültülür; sonda son kare 1 sn'de ilk saniyeye karışır, böylece döngü dikişsizdir.
# Kapak görselleri (img/<ad>-*.jpg) videonun ilk karesidir.
set -e
cd "$(dirname "$0")/.."
ad=${1:?"video adı gerekli: villa-ic ya da peyzaj"}
for yon in yatay dikey; do
  if [ $yon = yatay ]; then boyut=1280:720; else boyut=720:1280; fi
  kaynak=video-uretim/kaynak/$ad-$yon.mp4
  sure=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$kaynak")
  kayma=$(python3 -c "print(round($sure - 2, 3))")   # gövde (1. saniyeden sona) bitmeden 1 sn önce karışım başlar
  cikti=video/$ad-$yon.mp4
  ffmpeg -v error -y -i "$kaynak" -filter_complex "\
[0:v]scale=$boyut,fps=30,format=yuv420p,split[a][b];\
[a]trim=start=1,setpts=PTS-STARTPTS[govde];[b]trim=end=1,setpts=PTS-STARTPTS[bas];\
[govde][bas]xfade=transition=fade:duration=1:offset=$kayma[v]" \
    -map "[v]" -an -c:v libx264 -preset veryfast -crf 25 -pix_fmt yuv420p -movflags +faststart "$cikti.yeni.mp4"
  mv "$cikti.yeni.mp4" "$cikti"
  ffmpeg -v error -y -i "$cikti" -frames:v 1 -q:v 4 img/$ad-$yon.jpg
done
