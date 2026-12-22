#!/bin/sh
# Ana sayfa giriş videosu (kendiliğinden oynar, sonsuz döngü), tek çekimde küçük bir hikâye:
#   koya havadan bakış (gündüz) → villanın içinde yürüyüş, terastan denize → gün batımında yeniden havadan → gece
#   → gece yumuşakça ilk kareye (gündüz) karışır; video başa döndüğünde aynı kare olduğu için döngü dikişsizdir.
# Kaynaklar: img/sinema/ drone kareleri (12 fps'ten hareket kestirimiyle 30 fps'e) ve
#            video-uretim/kaynak/villa-ic-(yatay|dikey).mp4 (Higgsfield Seedance 2.6, depoda yok).
# Zamanlar (sn): 0–3 havadan · 2–10 villanın içi · 9–14,4 gün batımı ve gece · 13,4–14,4 başa karışım.
# Alt yazı saniyeleri index.html'deki data-bas / data-son alanlarındadır; bu dosya değişirse onlar da güncellenir.
set -e
cd "$(dirname "$0")/.."
GECICI=$(mktemp -d)
for k in y d; do
  if [ $k = y ]; then ad=yatay; boyut=1280:720; else ad=dikey; boyut=720:1280; fi
  # Drone: 30 fps'e ara kare, sonda gece 1,5 sn bekler
  ffmpeg -v error -y -framerate 12 -i img/sinema/$k/%03d.webp \
    -vf "minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:vsbmc=1,scale=$boyut,tpad=stop_mode=clone:stop_duration=1.5,format=yuv420p" \
    -c:v libx264 -preset veryfast -crf 16 "$GECICI/drone.mp4"
  cikti=video/sinema-dongu-$ad.mp4
  ffmpeg -v error -y -i "$GECICI/drone.mp4" -i video-uretim/kaynak/villa-ic-$ad.mp4 -filter_complex "\
[0:v]split=3[d1][d2][d3];\
[d1]trim=start=1:end=4,setpts=PTS-STARTPTS,fps=30,settb=1/30[hava];\
[d2]trim=start=4.2,setpts=PTS-STARTPTS,fps=30,settb=1/30[gece];\
[d3]trim=end=1,setpts=PTS-STARTPTS,fps=30,settb=1/30[bas];\
[1:v]scale=$boyut,fps=30,format=yuv420p,setpts=PTS-STARTPTS,settb=1/30[ic];\
[hava][ic]xfade=transition=fade:duration=1:offset=2[x1];\
[x1][gece]xfade=transition=fade:duration=1:offset=9.04[x2];\
[x2][bas]xfade=transition=fade:duration=1:offset=13.42[v]" \
    -map "[v]" -an -c:v libx264 -preset veryfast -crf 24 -pix_fmt yuv420p -movflags +faststart "$cikti.yeni.mp4"
  mv "$cikti.yeni.mp4" "$cikti"
done
rm -rf "$GECICI"
