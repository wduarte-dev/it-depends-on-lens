# Refaz img/<k>_fundo.jpg quando o inpaint do separar.py deixa borrão (máscara alta e estreita estica os pixels).
# Usa o alfa do <k>_cut.webp que já existe como máscara: não roda rede neural.
# Uso: python3 tools/sprites/refazer_fundo.py img <saida.jpg> <k> [idle]
#   MODE=cena (padrão): luz/cor por inpaint em resolução baixa (sem estrias) + traço clonado dos lados. Cenário com textura (mineiro).
#   MODE=liso: cada linha interpola a cor da esquerda pra direita + grão aleatório. Fundo liso/papel (fantasma).
#   TH (30) = alfa mínimo que conta como bicho · DIL (25) = quanto alargar a máscara · DET (.8) = força do traço clonado
import sys, os, numpy as np, cv2
from PIL import Image
img, out, k = sys.argv[1], sys.argv[2], sys.argv[3]; src = sys.argv[4] if len(sys.argv) > 4 else f'{k}_idle'
E = os.environ; mode = E.get('MODE', 'cena')
rgb = np.array(Image.open(f'{img}/{src}.jpg').convert('RGB')); a = np.array(Image.open(f'{img}/{k}_cut.webp').split()[3])
m = cv2.dilate((a > int(E.get('TH', 30))).astype(np.uint8), np.ones((int(E.get('DIL', 25)),) * 2, np.uint8)); H, W = m.shape
im = rgb.astype(np.float32)
if mode == 'liso':
    sm = cv2.GaussianBlur(im, (0, 0), 3); fill = im.copy()
    for y in range(H):
        xs = np.where(m[y])[0]
        if not len(xs): continue
        x0, x1 = max(0, xs.min() - 6), min(W - 1, xs.max() + 6); t = np.linspace(0, 1, x1 - x0 + 1)[:, None]
        fill[y, x0:x1 + 1] = sm[y, x0] * (1 - t) + sm[y, x1] * t
    fill = cv2.GaussianBlur(fill, (0, 0), 2) + cv2.GaussianBlur(np.random.default_rng(7).normal(0, 5, (H, W)).astype(np.float32), (0, 0), .8)[..., None]
else:
    f = 8; bgr = cv2.cvtColor(rgb, cv2.COLOR_RGB2BGR); sm = cv2.resize(bgr, (W // f, H // f), interpolation=cv2.INTER_AREA)
    ms = cv2.dilate((cv2.resize(m * 255, (W // f, H // f)) > 20).astype(np.uint8) * 255, np.ones((3, 3), np.uint8))
    low = cv2.cvtColor(cv2.resize(cv2.GaussianBlur(cv2.inpaint(sm, ms, 12, cv2.INPAINT_NS), (0, 0), 1.5), (W, H), interpolation=cv2.INTER_CUBIC), cv2.COLOR_BGR2RGB).astype(np.float32)
    det = im - cv2.GaussianBlur(im, (0, 0), 6); xs = np.where(m.any(0))[0]; bw = xs.max() - xs.min() + 40  # só o traço, clonado de um lado e do outro
    t = np.clip((np.arange(W)[None, :] - xs.min()) / max(1, bw - 40), 0, 1)[..., None]
    fill = low + (np.roll(det, bw, axis=1) * (1 - t) + np.roll(det, -bw, axis=1) * t) * float(E.get('DET', .8))
mm = cv2.GaussianBlur(m.astype(np.float32), (51 if mode == 'cena' else 61,) * 2, 0)[..., None]
Image.fromarray(np.clip(im * (1 - mm) + fill * mm, 0, 255).astype(np.uint8)).save(out, quality=85)
print('ok', out)
