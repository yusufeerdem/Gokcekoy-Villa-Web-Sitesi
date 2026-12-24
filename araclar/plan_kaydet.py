"""kat_plani.py çıktılarını web'e hazırlar: img/planlar/<gorsel>.webp ve 900 px genişliğinde küçük sürümü.
python3 araclar/plan_kaydet.py cizim.png gokce-zemin"""
import os, sys
from PIL import Image
K = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/img/planlar/'; os.makedirs(K, exist_ok=True)
im = Image.open(sys.argv[1]).convert('RGBA'); im.save(f'{K}{sys.argv[2]}.webp', quality=82, method=6)
im.resize((900, round(im.height * 900 / im.width)), Image.LANCZOS).save(f'{K}{sys.argv[2]}-900.webp', quality=82, method=6)
