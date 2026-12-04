---
name: separar-sprite
description: Separar um bicho do fundo no It Depends on Lens (recorte RGBA + fundo sem o bicho) pra animar só a criatura na luta (esquiva "o escuro engole", ataque, dano). Usar quando chegar bicho novo só com idle, ou quando um recorte ficar ruim.
---

# Separar sprite do fundo

Bicho que só tem `img/<k>_idle.jpg` (desenho com cenário) ganha:
- `img/<k>_cut.webp`: só o bicho, com transparência (mesmo tamanho do idle, então a mira de `Combat.BODY` continua valendo);
- `img/<k>_fundo.jpg`: o cenário com o bicho apagado (inpainting do OpenCV).

No jogo (`js/combat.js`): `#pose-bg` mostra o fundo parado e `#pose-idle` mostra o recorte. Na esquiva, `Combat.fadeDodge` deixa o bicho 35% visível e escurece o fundo (brightness .42) por ~0,5 s, o que disfarça o remendo. Ao incluir bicho novo, adicione a chave em `Combat.CUTS`.

## Passo a passo
1. Ambiente (fora do repo): `python3 -m venv cv && ./cv/bin/pip install "rembg[cpu]" opencv-python-headless pillow`
2. Rodar com o modelo leve primeiro: `./cv/bin/python -I tools/sprites/separar.py img <saida> <bicho>` (u2net).
3. Se levar pedaço do cenário ou apagar o bicho: `MODEL=birefnet-general-lite`. O BiRefNet completo (~1 GB) estoura a memória da sessão; use o `-lite`.
4. Riscos de parede grudados: `CLEAN=<bicho>` (abre a máscara, fica com o corpo principal e o que está perto dele).
5. Bicho de partículas (enxame, nuvem): rede neural falha; use `tools/sprites/separar_particulas.py`, que separa pelo escuro dentro da caixa do corpo.
6. **Mostrar a folha de recortes ao dono (fundo rosa) e esperar a aprovação antes de copiar pra `img/`.** Visual sempre passa pelo olho dele.
7. Copiar `<k>_cut.webp` e `<k>_fundo.jpg` pra `img/`, adicionar em `Combat.CUTS`, rodar `python3 tools/pwa.py`.

## Quem usou qual modelo (dez/2026)
- u2net: afogado, cao, capataz, carnical, cultista, eco_faminto, faminto, imitador, lagarto, mineiro, olho, rainha_aranha, ratazana, sanguessuga, sapo, toupeira, verme
- birefnet-general-lite: bispo, caranguejo, esqueleto, guardiao, sombra; + CLEAN: aranha, centopeia, limo
- separar_particulas.py: enxame
