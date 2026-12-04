# Uso: MODEL=u2net|birefnet-general-lite CLEAN=aranha,limo python3 tools/sprites/separar.py img <saida> [bichos...]
# Sem lista de bichos: processa todo *_idle sem pose de desvio. Gera <k>_cut.webp (bicho RGBA) e <k>_fundo.jpg (fundo sem o bicho).
# Separa bicho e fundo: recorte RGBA (u2net) + fundo com o bicho apagado (inpaint)
import sys, os, glob, numpy as np, cv2
from rembg import remove, new_session
from PIL import Image, ImageFilter
IMG = sys.argv[1]; OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True)
def clean(a, k):
    """Tira riscos soltos da parede: abre a máscara (some traço fino), fica com o corpo principal
    e devolve só o que está perto dele. Bicho de partículas (enxame) aceita um raio maior."""
    m = (a > 60).astype(np.uint8)
    op = cv2.morphologyEx(m, cv2.MORPH_OPEN, np.ones((9, 9), np.uint8))
    n, lab, st, _ = cv2.connectedComponentsWithStats(op)
    if n <= 1: return a
    big = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA])); body = (lab == big).astype(np.uint8)
    keep = [i for i in range(1, n) if st[i, cv2.CC_STAT_AREA] >= .08 * st[big, cv2.CC_STAT_AREA]]
    body = np.isin(lab, keep).astype(np.uint8)
    r = 70 if k == 'enxame' else 22
    near = cv2.dilate(body, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)))
    return (a * near).astype(np.uint8)

s = new_session(os.environ.get('MODEL', 'u2net')); done = []
for f in sorted(glob.glob(IMG + '/*_idle.*')):
    k = os.path.basename(f).rsplit('_idle', 1)[0]
    if len(sys.argv) > 3 and k not in sys.argv[3:]: continue
    if any(os.path.exists(f'{IMG}/{k}_desvio.{e}') for e in ('jpg', 'webp', 'png')): continue  # tem pose: fica como está
    im = Image.open(f).convert('RGB'); r = remove(im, session=s)
    a = np.array(r.split()[3])
    if k in os.environ.get('CLEAN', '').split(','): a = clean(a, k)
    a = cv2.GaussianBlur(a, (3, 3), 0)  # borda macia
    cut = Image.fromarray(np.dstack([np.array(im), a]), 'RGBA'); cut.save(f'{OUT}/{k}_cut.webp', quality=88, method=6)
    m = (a > 40).astype(np.uint8) * 255; m = cv2.dilate(m, np.ones((15, 15), np.uint8))
    bgr = cv2.cvtColor(np.array(im), cv2.COLOR_RGB2BGR); small = cv2.resize(bgr, None, fx=.5, fy=.5); ms = cv2.resize(m, None, fx=.5, fy=.5)
    fill = cv2.inpaint(small, ms, 9, cv2.INPAINT_TELEA); fill = cv2.resize(fill, (bgr.shape[1], bgr.shape[0]))
    mm = cv2.GaussianBlur(m, (31, 31), 0)[..., None] / 255.; out = (bgr * (1 - mm) + fill * mm).astype(np.uint8)
    cv2.imwrite(f'{OUT}/{k}_fundo.jpg', out, [cv2.IMWRITE_JPEG_QUALITY, 85]); done.append(k)
print(len(done), ' '.join(done))
