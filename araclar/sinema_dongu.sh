#!/bin/sh
# Ana sayfa giriş videosu (kendiliğinden oynar, sonsuz döngü):
# img/sinema/ kareleri (97 kare, gündüzden geceye) 12 fps'ten hareket kestirimiyle 30 fps'e çıkarılır,
# gece karesi 1,5 sn bekletilir, sonda gece 1,2 sn'de ilk sahneye (gündüze) karışır. Video başa döndüğünde
# görüntü aynı karede olduğu için döngü dikişsizdir. Çıktı: video/sinema-dongu-yatay.mp4, video/sinema-dongu-dikey.mp4
set -e
cd "$(dirname "$0")/.."
for k in y d; do
  if [ $k = y ]; then ad=yatay; else ad=dikey; fi
  cikti=video/sinema-dongu-$ad.mp4
  ffmpeg -v error -y -framerate 12 -i img/sinema/$k/%03d.webp -filter_complex "\
[0:v]minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1,tpad=stop_mode=clone:stop_duration=1.5,format=yuv420p,split[a][b];\
[a]trim=start=1.2,setpts=PTS-STARTPTS[govde];[b]trim=end=1.2,setpts=PTS-STARTPTS[bas];\
[govde][bas]xfade=transition=fade:duration=1.2:offset=7.68[v]" \
    -map "[v]" -c:v libx264 -preset veryfast -crf 23 -pix_fmt yuv420p -movflags +faststart -an "$cikti.yeni.mp4"
  mv "$cikti.yeni.mp4" "$cikti"
done
