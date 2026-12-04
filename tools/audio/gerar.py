# Gera os .wav pelo ElevenLabs (o proxy injeta a chave). Pula o que já existe. Para em 401/402/403/422.
import json, os, sys, urllib.request, time
sys.path.insert(0, os.path.dirname(__file__)); from sons import SONS
RAW = os.path.join(os.path.dirname(__file__), 'raw'); os.makedirs(RAW, exist_ok=True)
for name, (dur, text) in SONS.items():
    out = os.path.join(RAW, name + '.wav')
    if os.path.exists(out): continue
    body = json.dumps({'text': text, 'duration_seconds': dur, 'prompt_influence': 1.0 if not name.startswith('amb') else .7}).encode()
    req = urllib.request.Request('https://api.elevenlabs.io/v1/sound-generation?output_format=wav_44100', body, {'Content-Type': 'application/json', 'xi-api-key': 'dummy'})
    try:
        with urllib.request.urlopen(req, timeout=180) as r: open(out, 'wb').write(r.read()); print('ok', name, flush=True)
    except urllib.error.HTTPError as e:
        print('ERRO', name, e.code, e.read()[:200], flush=True)
        if e.code in (401, 402, 403, 422): break
    except Exception as e: print('ERRO', name, e, flush=True)
