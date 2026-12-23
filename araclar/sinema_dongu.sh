#!/bin/sh
# Ana sayfa giriş videosu (kendiliğinden oynar, sonsuz döngü), tek çekimde küçük bir hikâye:
#   koya havadan bakış (gündüz) → villanın içinde yürüyüş, terastan denize → gün batımında yeniden havadan → gece
#   → gece yumuşakça ilk kareye (gündüz) karışır; video başa döndüğünde aynı kare olduğu için döngü dikişsizdir.
# Kaynaklar (24 fps, 1080p, Higgsfield Seedance 2.6, depoda yok): video-uretim/kaynak/ içinde
#   drone-(yatay|dikey).mp4 ve villa-ic-(yatay|dikey).mp4; işler 2405b824, bb3b9ea5, 2b592088, ffe50463.
# Kare hızı 24'te kalır: 12 ya da 24 fps kaynak 30'a çıkarılınca adımlar eşit olmuyor ve hareket takılıyordu.
# Gece donmaz: drone çekimi sona doğru yavaşlayarak uzatılır (ara kare yalnızca burada üretilir).
# Zamanlar (sn): 0–3 havadan · 2–9 villanın içi · 8–13,4 gün batımı ve gece · 12,4–13,4 başa karışım.
# Alt yazı saniyeleri index.html'deki data-bas / data-son alanlarındadır; bu dosya değişirse onlar da güncellenir.
# Video drone'un 1. saniyesinden başlar; kapak görseli bu yüzden img/sinema-kapak-(yatay|dikey).webp karesidir (drone çekiminin 13. karesi).
set -e
cd "$(dirname "$0")/.."
GECICI=$(mktemp -d)
K=video-uretim/kaynak
for ad in yatay dikey; do
  if [ $ad = yatay ]; then en=1280; boy=720; hiz=1800k; else en=720; boy=1280; hiz=1400k; fi   # hemen başlayabilsin diye telefon sürümü hafiftir
  ffmpeg -v error -y -i $K/drone-$ad.mp4 -an \
    -vf "scale=$en:$boy:flags=lanczos,trim=start_frame=100,setpts=PTS-STARTPTS,minterpolate=fps=96:mi_mode=mci:mc_mode=aobmc:vsbmc=1,format=yuv420p" \
    -c:v libx264 -preset veryfast -crf 6 "$GECICI/g96.mp4"
  # Gece bölümü: ilk 1,5 sn özgün kareler, sonra hız beşte bire iner (toplam 5,375 sn)
  EN=$en BOY=$boy G="$GECICI" python3 - <<'P'
import os, subprocess
en, boy, g = int(os.environ['EN']), int(os.environ['BOY']), os.environ['G']
n = en * boy * 3 // 2
oku = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', f'{g}/g96.mp4', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-'], stdout=subprocess.PIPE)
yaz = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', f'{en}x{boy}', '-r', '24', '-i', '-',
                        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '6', f'{g}/gece.mp4'], stdin=subprocess.PIPE)
T, t0, son = 5.375, 1.5, .2
kare, no = None, -1
for i in range(round(T * 24)):
    t = i / 24
    u = max(0, t - t0)
    hedef = round((t - (1 - son) * u * u / (2 * (T - t0))) * 96)
    while no < hedef:
        yeni = oku.stdout.read(n)
        if len(yeni) < n: break
        kare, no = yeni, no + 1
    yaz.stdin.write(kare)
yaz.stdin.close(); yaz.wait(); oku.kill()
P
  cikti=video/sinema-dongu-$ad.mp4
  ffmpeg -v error -y -i $K/drone-$ad.mp4 -i "$GECICI/gece.mp4" -i $K/villa-ic-$ad.mp4 -filter_complex "\
[0:v]scale=$en:$boy:flags=lanczos,format=yuv420p,split=2[d1][d3];\
[d1]trim=start_frame=24:end_frame=96,setpts=PTS-STARTPTS,fps=24,settb=1/24[hava];\
[d3]trim=end_frame=24,setpts=PTS-STARTPTS,fps=24,settb=1/24[bas];\
[1:v]fps=24,settb=1/24[gece];\
[2:v]trim=start_frame=24,setpts=PTS-STARTPTS,scale=$en:$boy:flags=lanczos,fps=24,format=yuv420p,settb=1/24[ic];\
[hava][ic]xfade=transition=fade:duration=1:offset=2[x1];\
[x1][gece]xfade=transition=fade:duration=1:offset=8[x2];\
[x2][bas]xfade=transition=fade:duration=1:offset=12.375[v]" \
    -map "[v]" -an -c:v libx264 -preset slow -crf 25 -maxrate $hiz -bufsize $hiz -g 48 -pix_fmt yuv420p -movflags +faststart "$cikti.yeni.mp4"
  mv "$cikti.yeni.mp4" "$cikti"
done
rm -rf "$GECICI"
