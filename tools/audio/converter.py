# WAV (tools/audio/raw) -> OGG em sfx/. Apara silêncio inicial, corta no tempo pedido com fade, pico em -3 dBFS.
# Ambientes (amb_*) viram loop sem emenda (crossfade de 1.5 s do fim com o começo). Só reconverte o que mudou.
import os, sys, subprocess, numpy as np
sys.path.insert(0, os.path.dirname(__file__)); from sons import SONS
RAW = os.path.join(os.path.dirname(__file__), 'raw'); OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'sfx'); os.makedirs(OUT, exist_ok=True)
SR = 44100
def read(p):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True).stdout
    return np.frombuffer(b, np.float32).reshape(-1, 2).copy()
def write(a, p, q):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-', '-c:a', 'libvorbis', '-q:a', str(q), p], input=a.astype(np.float32).tobytes(), check=True)
for name, (dur, _) in SONS.items():
    src, dst = os.path.join(RAW, name + '.wav'), os.path.join(OUT, name + '.ogg')
    if not os.path.exists(src) or (os.path.exists(dst) and os.path.getmtime(dst) > os.path.getmtime(src)): continue
    a = read(src)
    if name.startswith('amb'):
        x = int(1.5 * SR); body, tail = a[:-x].copy(), a[-x:]
        r = np.linspace(0, 1, x)[:, None]; body[:x] = body[:x] * r + tail * (1 - r); a = body
    else:
        lvl = np.abs(a).max(1); th = 10 ** (-45 / 20) * max(lvl.max(), 1e-9); idx = np.argmax(lvl > th); a = a[max(0, idx - 64):]
        a = a[:int(dur * SR)]; f = min(len(a), int(.03 * SR)); a[-f:] *= np.linspace(1, 0, f)[:, None]
    if name.startswith('amb'):  # ambientes: mesma sensação de volume (RMS -24 dB), sem estourar
        rms = np.sqrt((a ** 2).mean()) or 1; a = a / rms * 10 ** (-24 / 20); pk = np.abs(a).max()
        if pk > .89: a = a / pk * .89
    else: pk = np.abs(a).max() or 1; a = a / pk * 10 ** (-3 / 20)
    write(a, dst, 5 if name.startswith('amb') else 4); print('ogg', name)
