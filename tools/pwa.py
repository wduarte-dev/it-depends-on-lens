# Gera ícones do PWA (a partir de img/titulo.jpg) e assets.json (lista de arquivos pra "baixar offline").
# Uso: python3 tools/pwa.py
import json, os
from PIL import Image
R = os.path.join(os.path.dirname(__file__), '..')
im = Image.open(os.path.join(R, 'img/titulo.jpg')).convert('RGB'); W, H = im.size
cx, cy = W * .5, H * .53
def crop(side):
    s = int(side); x = int(cx - s / 2); y = int(cy - s / 2)
    x = max(0, min(W - s, x)); y = max(0, min(H - s, y)); return im.crop((x, y, x + s, y + s))
os.makedirs(os.path.join(R, 'icons'), exist_ok=True)
for name, side, size in [('icon-512', H * .86, 512), ('icon-192', H * .86, 192), ('apple-touch-icon', H * .86, 180), ('maskable-512', H * 1.0, 512)]:
    crop(side).resize((size, size), Image.LANCZOS).save(os.path.join(R, 'icons', name + '.png'), optimize=True)
files = []
for d in ['img', 'sfx', 'mus']:
    p = os.path.join(R, d)
    if os.path.isdir(p): files += [d + '/' + f for f in sorted(os.listdir(p)) if f.lower().endswith(('.jpg', '.png', '.ogg', '.mp3', '.json')) and f != 'index.json']
json.dump(files, open(os.path.join(R, 'assets.json'), 'w'))
mp = os.path.join(R, 'mus'); os.makedirs(mp, exist_ok=True)
json.dump(sorted(f for f in os.listdir(mp) if f.lower().endswith(('.mp3', '.ogg'))), open(os.path.join(mp, 'index.json'), 'w'))
print(len(files), 'arquivos em assets.json')
