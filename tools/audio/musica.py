# Prepara as músicas pro jogo: corta silêncio das pontas, nivela o volume (-18 LUFS), suaviza finais cortados,
# mede a "cauda" de cada faixa (quanto tempo o fim leva pra sumir) e grava mus/<nome>.mp3 + mus/index.json.
# O jogo usa a cauda pra começar a próxima faixa ANTES do fim, com crossfade, e nunca deixar buraco nem corte seco.
# Uso: python3 tools/audio/musica.py [pasta_origem]   (padrão: tools/audio/mus_raw/, ou os .mp3 soltos na raiz do repo)
import glob, json, os, subprocess, sys
import numpy as np

R = os.path.normpath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = sys.argv[1] if len(sys.argv) > 1 else (os.path.join(R, 'tools/audio/mus_raw') if glob.glob(os.path.join(R, 'tools/audio/mus_raw/*.*')) else R)
OUT = os.path.join(R, 'mus'); os.makedirs(OUT, exist_ok=True)
SR = 44100
ONESHOT = {'morte', 'final_eco', 'final_silencio', 'final_nome', 'final_saida', 'creditos'}

def decode(f):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '2', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).copy()

def env_db(x, win=.1):
    m = x.mean(1); w = int(SR * win); n = len(m) // w
    e = np.sqrt((m[:n * w].reshape(n, w) ** 2).mean(1)) + 1e-9
    return 20 * np.log10(e), win

meta = json.load(open(os.path.join(OUT, "index.json"))) if os.path.exists(os.path.join(OUT, "index.json")) else {}  # soma às faixas que já existem
for f in sorted(glob.glob(os.path.join(SRC, '*.mp3')) + glob.glob(os.path.join(SRC, '*.wav')) + glob.glob(os.path.join(SRC, '*.ogg'))):
    name = os.path.splitext(os.path.basename(f))[0]
    x = decode(f)
    e, win = env_db(x)
    on = np.where(e > -52)[0]
    a, b = (on[0], on[-1] + 1) if len(on) else (0, len(e))
    x = x[int(a * win * SR): int(b * win * SR)]                       # 1. corta silêncio das pontas
    e, _ = env_db(x)
    mid = e[int(len(e) * .2): int(len(e) * .8)]; body = float(np.median(mid))
    last1 = float(np.mean(e[-10:]))
    abrupt = last1 > body - 15                                          # 2. final cortado seco?
    fade_out = 3.0 if abrupt else .25
    n = len(x); k = int(fade_out * SR); t = np.linspace(0, np.pi / 2, k)
    x[-k:] *= np.cos(t)[:, None]                                        # fade de potência constante no fim
    fi = int(.03 * SR); x[:fi] *= np.linspace(0, 1, fi)[:, None]        # 30 ms no começo (sem estalo)
    tmp = os.path.join(OUT, '_tmp.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', tmp], input=x.astype(np.float32).tobytes(), check=True)
    out = os.path.join(OUT, name + '.mp3')                              # 3. nivela (-18 LUFS) e codifica
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', 'loudnorm=I=-18:TP=-1.5:LRA=11', '-ar', str(SR), '-codec:a', 'libmp3lame', '-q:a', '5', out], check=True)
    os.remove(tmp)
    e, _ = env_db(decode(out))                                          # 4. mede a cauda no arquivo final
    mid = e[int(len(e) * .2): int(len(e) * .8)]; body = float(np.median(mid))
    loud = np.where(e > body - 10)[0]
    tail = (len(e) - loud[-1]) * win if len(loud) else 3
    head_hard = float(np.mean(e[:10])) > body - 6                       # começa já forte?
    dur = len(e) * win
    xf = float(np.clip(tail + 1.5, 3, 9))                               # crossfade = cauda + folga
    meta[name + '.mp3'] = {'d': round(dur, 2), 'xf': round(xf, 2), 'hard': bool(head_hard), 'one': name.split('_')[0] in ONESHOT or name in ONESHOT}
    print(f'{name:16s} {dur:6.1f}s cauda {tail:4.1f}s -> crossfade {xf:3.1f}s {"(fim cortado: fade 3s)" if abrupt else ""}{" (começo forte)" if head_hard else ""}')

json.dump(meta, open(os.path.join(OUT, 'index.json'), 'w'), indent=0, ensure_ascii=False)
print(len(meta), 'faixas ->', OUT)
