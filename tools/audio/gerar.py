# Gera os .wav pelo ElevenLabs (usa ELEVENLABS_API_KEY ou proxy). Uso: python3 tools/audio/gerar.py [nome1 nome2 ...]
import json, os, sys, urllib.request
sys.path.insert(0, os.path.dirname(__file__)); from sons import SONS
R = os.path.dirname(__file__)
RAW = os.path.join(R, 'raw'); os.makedirs(RAW, exist_ok=True)
SFX_DIR = os.path.join(R, '..', '..', 'sfx')
ONLY = set(sys.argv[1:])
API_KEY = os.environ.get('ELEVENLABS_API_KEY', 'dummy')
for name, (dur, text) in SONS.items():
    if ONLY and name not in ONLY: continue
    out = os.path.join(RAW, name + '.wav')
    if os.path.exists(out) or (not ONLY and os.path.exists(os.path.join(SFX_DIR, name + '.ogg'))): continue
    body = json.dumps({'text': text, 'duration_seconds': dur, 'prompt_influence': 1.0 if not name.startswith('amb') else .7}).encode()
    req = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation?output_format=wav_44100', body, {'Content-Type': 'application/json', 'xi-api-key': API_KEY})
    try:
        with urllib.request.urlopen(req, timeout=180) as r: open(out, 'wb').write(r.read()); print('ok', name, flush=True)
    except urllib.error.HTTPError as e:
        print('ERRO', name, e.code, e.read()[:200], flush=True)
        if e.code in (401, 402, 403, 422): break
    except Exception as e: print('ERRO', name, e, flush=True)
