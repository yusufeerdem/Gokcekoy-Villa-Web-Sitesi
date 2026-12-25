#!/bin/sh
# "Gökçekoy'da bir gün" videosu: altı fotoğraf, yavaş yakınlaşma (Ken Burns) ve 1 sn geçişlerle tek video.
# Her sahne 4 sn, geçişler üst üste biner: sahne i, i*3. saniyede başlar (sayfadaki saat eşlemesi buna göre).
# Başta ve sonda koyu renge açılış/kapanış: döngüde gece sabaha karanlıktan geçer.
set -e
cd "$(dirname "$0")/.."
G="img/buyuk"
GECICI="video/gunluk.yeni.mp4"
zp() { echo "[$1:v]scale=2560:1440,zoompan=z='min(1.0+0.0009*on,1.11)':x='iw/2-(iw/zoom/2)+$2*on':y='ih/2-(ih/zoom/2)':d=120:s=1280x720:fps=30,setsar=1,format=yuv420p[s$1]"; }
ffmpeg -y -v error \
  -i $G/ic-03.jpg -i $G/ic-05.jpg -i $G/sahil-01.jpg \
  -i $G/havuz-02.jpg -i $G/sahil-03.jpg -i $G/gece-02.jpg \
  -filter_complex "$(zp 0 0.4);$(zp 1 -0.4);$(zp 2 0.4);$(zp 3 -0.4);$(zp 4 0.4);$(zp 5 -0.3);\
[s0][s1]xfade=transition=fade:duration=1:offset=3[a1];[a1][s2]xfade=transition=fade:duration=1:offset=6[a2];\
[a2][s3]xfade=transition=fade:duration=1:offset=9[a3];[a3][s4]xfade=transition=fade:duration=1:offset=12[a4];\
[a4][s5]xfade=transition=fade:duration=1:offset=15,fade=t=in:st=0:d=0.6:color=0x10212B,fade=t=out:st=18.4:d=0.6:color=0x10212B[v]" \
  -map "[v]" -c:v libx264 -preset veryfast -crf 25 -pix_fmt yuv420p -movflags +faststart -an "$GECICI"
mv "$GECICI" video/gunluk.mp4
ffmpeg -y -v error -ss 1.2 -i video/gunluk.mp4 -frames:v 1 -q:v 4 img/gunluk-kapak.jpg
# Telefon sürümü (js/hareket.js seçer)
ffmpeg -y -v error -i video/gunluk.mp4 -vf scale=854:480 -c:v libx264 -preset veryfast -b:v 600k -maxrate 1000k -bufsize 1500k -pix_fmt yuv420p -movflags +faststart -an video/gunluk-mobil.mp4
