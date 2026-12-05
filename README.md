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
- `?audiodbg` na URL mostra um painel com o estado do áudio: latência, faixa tocando, engasgos da música (`waiting`/`stalled`), travadas da página (`longtasks`) e faixas pré-carregadas.
- **Desempenho (não quebrar):** nada que muda todo frame pode repintar. Luz do isqueiro (`Light` em `visual.js`), grão, câmera e mão se movem só por `transform`. Cena inativa fica `visibility: hidden` com animações pausadas. Filtro em elemento animado vai num filho estático (ex.: `#biome-fx::before`).
- **Robô geral (sem servidor):** `node tools/robo/geral.js` roda tudo: sintaxe, arquivos (index, lista offline do sw.js, assets.json), dados x arquivos (sprites, recortes, mãos, armas), telas em PC/celular, todas as cenas do DEV, saves, finais, brecha e um bot de 90 s que acusa travamento. `--rapido` pula o bot, `--so=cenas,saves` escolhe fases, `--filtro=ghost` filtra cenas. Sai com código 1 se algo falhar e mostra arquivo:linha do erro.
- Testes (com `python3 -m http.server 8765` rodando; Playwright):
  - `node tools/test_rooms.js` passa por todas as salas, inimigos e cenas.
  - `node tools/test_endings.js` confere A Saída, O Nome (com e sem páginas) e o pós-créditos.
  - `node tools/bot.js 120` joga sozinho por 2 min e lista erros/travamentos.
  - `node tools/balance.js 0.8` simula cada luta (0.8 = jogador que lê bem as pistas).

## Sistemas recentes
- **Saves (3 slots)** (`js/saves.js`): clicar no título abre os slots. Cada slot é uma pessoa inteira (runs, ecos, finais, páginas, ficha da Voz). A run salva sozinha em cada encruzilhada; CONTINUAR volta na mesma profundidade (encruzilhada nova, mesma vida/arma/mochila/rota). Morte ou final apagam a run salva. CONFIG → SALVAR E SAIR. NOVA RUN por cima de uma salva e APAGAR pedem dois toques. O save antigo (`idol_memory_v3`) vira o slot 1. Nos robôs (`?turbo`) o título pula a tela de slots.
- **Música** (`mus/`, `js/music.js`): faixas por camada da mina em rodízio. `tools/audio/musica.py` corta silêncio, nivela (-18 LUFS), suaviza finais cortados e mede a cauda de cada faixa (`mus/index.json`). A próxima entra antes do fim em crossfade de potência constante; luta corta por cima e a caverna volta de onde parou.
- **Esquiva com timing**: ao esquivar um ataque, um anel fecha no centro; tocar na janela vermelha = esquiva perfeita (com contra-ataque). Cada criatura tem ritmo fixo (`Combat.timing`).
- **IA entre runs** (`js/ai.js`, plano em `docs/IA.md`): a Voz mente com a tática que mais funcionou com você (conteúdo falso, "ignora o vermelho" ou verdade reversa pra quem desobedece), muda de humor (carinhosa, irritada, desesperada, debochada), cita runs antigas de verdade e tem um diretor invisível que ajusta salas e bichos pela tensão. Inimigos: nêmesis (quem te matou volta mais forte, com nome e a jogada que te matou), memória da espécie (medo ou confiança), temperamento por bicho (covarde, berserker, ardiloso, paciente). Nêmesis e espécie "confiante" estão desligadas (`AI.NEMESIS = false`) até o balanceamento e blefe que se adapta a quanto você lê as pistas.
- **IA dos inimigos** (`Combat.think`): personalidade por tipo, lê seus hábitos (repetir a mesma ação vira contra), reage a vida baixa e ao combo carregado.
- **Memória da luta**: o que você descobre no STATUS fica nos cantos (esquerda = você, direita = inimigo), com a idade da informação.
- **Replay**: falas já ouvidas não repetem (`Memory.fresh`/`Memory.once`); intro curta e diferente a partir da 2ª tentativa, comentando a última morte/final.
- **Entradas bloqueadas** (`BLOCKED` em data.js): passar por desabamento, grade, poço etc. é narrado e pode custar vida.
- **CONFIG**: volume de música/efeitos, som, tela cheia, instalar app, baixar offline e RESETAR TUDO (dois toques).
- Efeitos `gfx_*` e mãos `mao_*` em `.webp` com transparência real.
- **Gênero pelo nome** (`js/gender.js`, `js/names.js`): base do Censo IBGE 2010 (~17 mil nomes, gerada por `tools/nomes.py`) + regra do "a" + API de nomes do IBGE quando online. `G('cansado', 'cansada', 'neutro')` nas falas; CONFIG tem "A VOZ TE TRATA" (pelo nome / ele / ela / neutro). Causas de morte são neutras.
- **Memória da Voz** (`js/profile.js`): ela lembra de quem joga, não do nome. Nome repetido puxa a ficha (mortes, profundidade, recado); nome novo = "outro nome, mesma respiração". Guarda hábitos entre runs (lado da encruzilhada, se obedece, ação favorita na luta), intervalo entre partidas, hora, mortes do dia e se você largou no meio. Quem confia demais ouve mais mentira; os bichos chegam lendo o seu hábito.
- **Começo variado** (`Game.rollStart`): depois da 1ª run, a lente pode estar num baú, no cadáver do seu último eco, no fundo de um poço, na mão de um eco, na barriga do rato, ser jogada pela Voz ou atrasar até a prof. 2-3. O rato pode vir antes e às vezes é uma ratazana.
- **Música**: baralho por contexto (luta e chefe tocam todas as faixas antes de repetir, lembrando entre sessões).
- Mão da arma fica no canto durante a luta; ícone do item flutua quando você acha uma arma.
