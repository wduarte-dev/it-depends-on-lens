# Uso: python3 tools/sprites/separar_particulas.py img/<k>_idle.jpg img/<k>_cut.webp  (ajuste a caixa do corpo pela Combat.BODY)
# Enxame (bicho de partículas): separa pela cor. Partícula = pixel bem escuro; junta tudo num corpo e fica com o do centro.
import sys, numpy as np, cv2
from PIL import Image
src, out = sys.argv[1], sys.argv[2]
im = np.array(Image.open(src).convert('RGB')); g = cv2.cvtColor(im, cv2.COLOR_RGB2GRAY); h, w = g.shape
dark = (g < 62).astype(np.uint8)
# área do corpo (mesma caixa da mira em Combat.BODY: x 38-62%, y 10-88%), com borda esfumada
x0, y0, x1, y1 = int(w * .385), int(h * .1), int(w * .615), int(h * .92)
body = np.zeros((h, w), np.float32); body[y0:y1, x0:x1] = 1; body = cv2.GaussianBlur(body, (0, 0), w * .012)
alpha = np.clip((72 - g.astype(np.float32)) / 30, 0, 1) * body  # mais escuro = mais opaco, borda suave
alpha = (cv2.GaussianBlur(alpha, (3, 3), 0) * 255).astype(np.uint8)
Image.fromarray(np.dstack([im, alpha]), 'RGBA').save(out, quality=88, method=6)
m = cv2.dilate((alpha > 90).astype(np.uint8) * 255, np.ones((15, 15), np.uint8))
bgr = cv2.cvtColor(im, cv2.COLOR_RGB2BGR); s = cv2.resize(bgr, None, fx=.5, fy=.5); ms = cv2.resize(m, None, fx=.5, fy=.5)
f = cv2.resize(cv2.inpaint(s, ms, 9, cv2.INPAINT_TELEA), (w, h)); mm = cv2.GaussianBlur(m, (31, 31), 0)[..., None] / 255.
cv2.imwrite(out.replace('_cut.webp', '_fundo.jpg'), (bgr * (1 - mm) + f * mm).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 85])
