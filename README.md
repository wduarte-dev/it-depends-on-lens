# It Depends on Lens

Roguelike de escolhas numa mina amaldiçoada, no navegador. Uma Voz te guia até um trono de ossos; a Lente mostra o que *provavelmente* tem atrás de cada entrada.

## Jogar
- **Mais fácil:** dê dois cliques no `index.html`. Funciona direto do disco.
- **Melhor (som com variação de pitch):** na pasta do jogo, rode `python3 -m http.server 8000` e abra `http://localhost:8000`.
- Use fone. O mouse (ou o dedo) é a luz do isqueiro. Cada fala espera um clique/toque (ou Espaço/Enter): o 1º termina de escrever, o 2º passa. Só a pista do inimigo na luta aparece direto com as opções.
- **No celular:** abra o link do jogo e use **INSTALAR APP** (Android) ou, no iPhone, Compartilhar → *Adicionar à Tela de Início*. O app abre em tela cheia, deitado. **BAIXAR OFFLINE** guarda tudo (~45 MB) pra jogar sem internet.

## Como funciona
- **Combate:** leia o que o inimigo faz antes de agir. Quem avança, você desvia; quem recua, você provoca; quem debocha, você bate. Três provocações liberam o Ataque Imprevisível. Cuidado: quanto mais fundo, mais eles **fingem** (com percepção 3+ a Lente às vezes denuncia o blefe).
- **Lente:** vermelho é *provável* perigo, amarelo é *provável* troca. Ela erra; a percepção (olhinhos no HUD) melhora a mira.
- **A Voz** recomenda caminhos. A partir da profundidade 3 ela começa a mentir.
- **22 salas especiais** (poço, altar, espelho, forja, capela, barqueiro, sino…), 30 inimigos, armas com raridade (comum, rara, lendária ★).
- **Memória entre runs:** suas mortes viram ecos (fantasmas com as suas últimas palavras), lápides no cemitério e recados na parede. As **páginas do diário** ficam salvas.
- **4 finais** (um secreto) + pós-créditos. Dica: o nome sozinho não basta.

## Pastas
| Pasta | O que tem |
|---|---|
| `index.html` | só a casca (cenas, HUD) |
| `css/style.css` | visual |
| `js/` | `config` (balanceamento) · `core` · `audio` · `visual` · `draw` · `data` (textos) · `game` (encruzilhada) · `rooms` (baú, fogueira) · `combat` · `encounters` (fantasma, NPC, loja, sala vazia) · `throne` · `story` (diário, flashbacks, finais) · `special` (22 salas) · `main` |
| `img/` | sprites |
| `sfx/` | sons (ElevenLabs), `.ogg` + cópia `.mp3` pro iPhone, ver `docs/audio.md` |
| `mus/` | músicas que alternam por camada (arquivos `pedra_1.mp3`…), prompts e nomes em `docs/PROMPTS.md` |
| `manifest.webmanifest`, `sw.js`, `js/pwa.js`, `icons/` | PWA (instalar, tela cheia, offline). `python3 tools/pwa.py` regenera ícones e listas |
| `tools/` | robôs de teste e balanceamento |

## Desenvolvimento
- `CFG` em `js/config.js` concentra o balanceamento (`player.power`, armas, inimigos, pesos das salas).
- Botão **DEV** pula pra qualquer cena (seletor "ir para…" tem todos os inimigos e salas ★). **APAGAR MEMÓRIA** zera o save.
- `?turbo` na URL acelera tudo 30x (usado pelos robôs).
- Testes (com `python3 -m http.server 8765` rodando; Playwright):
  - `node tools/test_rooms.js` passa por todas as salas, inimigos e cenas.
  - `node tools/test_endings.js` confere A Saída, O Nome (com e sem páginas) e o pós-créditos.
  - `node tools/bot.js 120` joga sozinho por 2 min e lista erros/travamentos.
  - `node tools/balance.js 0.8` simula cada luta (0.8 = jogador que lê bem as pistas).
