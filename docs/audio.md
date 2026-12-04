# Áudio

Dois andares, sempre nessa ordem:
1. **Sons gravados** em `sfx/*.ogg` (gerados no ElevenLabs). Tocam pelo objeto `SFX` em `js/audio.js`.
2. **Áudio procedural** (`Audio2`, WebAudio puro). Se um `.ogg` faltar, o evento cai pro som sintetizado. O drone procedural abaixa sozinho quando o ambiente gravado entra.

## Gerar / regenerar
```bash
python3 tools/audio/gerar.py       # ElevenLabs -> tools/audio/raw/*.wav (pula o que já existe; raw/ fica fora do git)
python3 tools/audio/converter.py   # wav -> sfx/*.ogg (apara silêncio, corta, fade, pico -3 dB; ambientes: RMS -24 dB e loop sem emenda)
```
Prompts e durações ficam em `tools/audio/sons.py`. Pra trocar um som: apague o `.wav` dele em `raw/`, ajuste o prompt e rode os dois scripts.
Variações: `nome_1`, `nome_2`… são sorteadas sozinhas (`SFX.play('nome')`).

## Evento → arquivo
| Evento | Arquivo |
|---|---|
| Ambiente prof. 1–3 / 4–5 / 6–7 / trono | `amb_pedra` / `amb_catacumba` / `amb_fungo` / `amb_trono` |
| Fogueira (canal extra) | `amb_fogo` |
| Isqueiro, passos da corrida | `isqueiro`, `passo_1..3` |
| Golpe do jogador, acerto, crítico, revólver | `golpe_1..2`, `acerto_1..3`, `critico`, `tiro` |
| Jogador ferido, esquiva, curativo, coração com pouca vida | `dano_1..2`, `esquiva`, `cura`, `batida` |
| Grito da criatura (início da luta e quando ataca) | `rato`, `besta_1..2`, `inseto`, `morto`, `coisa`, `chefe`, `fantasma` |
| Vitória, morte | `vitoria`, `morte` |
| A Voz falando (às vezes) | `sussurro_1..3` (com eco) |
| Baú, Lente, página do diário | `bau`, `lente`, `pagina` |
| Salas: poço, espelho, dados, forja, armadilha, ponte, sino, porta selada | `agua`, `vidro`, `dados`, `forja`, `armadilha`, `queda`, `sino`, `correntes` |
| Mentira pega, pedra do pós-créditos | `mentira`, `pedra` |

Abrindo o `index.html` direto do disco (`file://`) o navegador bloqueia `fetch`, então os efeitos tocam por `<audio>` (funciona igual, só sem variação fina de pitch).
