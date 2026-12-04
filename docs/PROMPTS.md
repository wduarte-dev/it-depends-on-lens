# Prompts: sprites que faltam + música

Tudo que está aqui **já tem lugar no código**: é só gerar, dar o nome certo e colocar na pasta. Sem o arquivo, o jogo ignora e segue.
Depois de colocar arquivos novos rode `python3 tools/pwa.py` (atualiza a lista do modo offline e o `mus/index.json`).

---

## PARTE 1: SPRITES

**Bloco de estilo (cole no começo de TODOS os prompts abaixo):**
> Hand-drawn charcoal and sepia ink engraving, heavy cross-hatching, aged grimy parchment tones, 1897 Brazilian gold mine horror, warm browns and greys (blood is dark dried red). No glow, no light rays, no text, no UI, no frame.

### 1A. Painéis de entrada que ainda faltam (vertical 768x1376, `.jpg`)
Regras iguais às anteriores: a entrada fica no **centro**, o chão a **72% da altura**, as bordas esquerda/direita escurecem pra emendar com o painel do lado, **sem brilho** (o brilho é código).

| Arquivo | Prompt (depois do bloco de estilo) |
|---|---|
| `cat_sarcofago` | Catacomb corridor, a heavy carved stone sarcophagus with its lid slid half open, pitch black inside, bones and dust spilled on the floor, centered. |
| `cat_buraco` | Rough wall of a mine tunnel with a jagged round hole torn through it, claw marks around the rim, a rotten rope hanging into the dark, centered. |
| `cat_capela` | Small chapel doorway carved into rock, pointed arch, above it a big carved stone mouth with teeth, dead candle stubs at the threshold, centered. |
| `fun_garganta` | Fungus cave tunnel shaped like a throat: ribbed fleshy fungal ridges narrowing into darkness, pale spore threads, centered. |

### 1B. Painéis novos pra variar as camadas (vertical 768x1376, mesmas regras)
| Arquivo | Camada | Prompt |
|---|---|---|
| `entrada_trilho` | pedra (1-3) | Mine tunnel with rusted ore-cart rails running straight into the dark, a tipped wooden cart, scattered rocks, centered. |
| `entrada_elevador` | pedra | Broken wooden mine elevator cage hanging crooked in a shaft opening, frayed cables, centered. |
| `entrada_cordas` | pedra | Cave opening crossed by many old ropes and rotten rope-bridge planks, hanging over a black drop, centered. |
| `cat_nicho` | catacumba (4-5) | Catacomb wall full of burial niches with skulls, one niche larger and empty in the center like an entrance. |
| `cat_estatuas` | catacumba | Stone corridor flanked by two rows of hooded weeping statues, a dark passage between them, centered. |
| `cat_velario` | catacumba | Passage under a huge rusted iron candelabra full of dead melted candles, wax drips on the floor, centered. |
| `fun_ninho` | fungo (6-7) | Fungus cave opening ringed with pale silk webbing and egg sacs, centered black gap. |
| `fun_olhos` | fungo | Fungus tunnel whose walls are covered with closed eyelids and veins, an open dark slit in the center. |
| `fun_cachoeira` | fungo | Black water pouring down a rock face over a hollow behind it, wet fungus and mist-free stone, centered dark gap. |

### 1C. GFX (1024x1024, `.jpg`)
Regra: **fundo branco puro = "multiply"** (sangue, rachadura, tinta, mãos, rosto, ossos). **Fundo preto puro = "screen"** (fumaça, névoa, chama, olhos, lente).
O código já usa `gfx_sangue_1/2/3` sozinho (sorteia). Os outros ficam prontos pra eu ligar depois.

| Arquivo | Fundo | Prompt |
|---|---|---|
| `gfx_sangue_1` | branco | Single violent blood splatter spray, dark red ink, flung diagonally, centered, pure white background. |
| `gfx_sangue_3` | branco | Blood handprint smeared and dragged across, dark red, pure white background. |
| `gfx_rachadura` | branco | Large jagged crack network radiating from the center like shattered stone, black ink, pure white background. |
| `gfx_tinta` | branco | Black ink or tar stain spreading with dripping tendrils, pure white background. |
| `gfx_maos` | branco | Many emaciated hands reaching in from all edges toward the center, charcoal, pure white background. |
| `gfx_rosto` | branco | A faint screaming face made of cracks and shadows, charcoal, pure white background. |
| `gfx_ossos` | branco | Shards and splinters of bone bursting outward from the center, pure white background. |
| `gfx_fumaca` | preto | Thin wisps of pale smoke curling upward, pure black background. |
| `gfx_nevoa` | preto | Wide soft cold mist banks drifting horizontally, grey-blue, pure black background. |
| `gfx_chama` | preto | A single torch flame, orange and yellow, pure black background. |
| `gfx_olhos` | preto | Many red glowing eyes opening in darkness at different heights, pure black background. |
| `gfx_lente` | preto | A purple lens flare ring with a few small violet sparks, pure black background. |

### 1D. Outros
| Arquivo | Tamanho | Prompt |
|---|---|---|
| `ratazana_idle` | 16:9 | Same style and framing as `rato_idle`, but a much bigger, scarred, dark-furred sewer rat with a torn ear, aggressive pose. |
| `bau_mimico_aberto` | 16:9 | Same framing as `bau_mimico`, lid wide open, rows of teeth and a long tongue inside, drool, a few coins stuck in the teeth. |
| `mao_lanca` | 16:9, fundo branco | First-person dirty human hand and forearm entering from the bottom-right, holding a bone-rib spear thrust forward, pure white background. |
| `mao_machado` | 16:9, fundo branco | Same, holding a small hatchet raised overhead, pure white background. |
| `mao_foice` | 16:9, fundo branco | Same, holding a curved sickle swinging, pure white background. |

---


### 1E. Lote de dezembro: sprites pra situações específicas (pedidos do playtest)
Mesmo bloco de estilo. Horizontal = 2752x1536 `.jpg`, igual às salas. O código já procura cada arquivo e usa assim que ele aparecer em `img/`.

| Arquivo | Onde entra | Prompt (depois do bloco de estilo) |
|---|---|---|
| `bau_vazio.jpg` | baú comum aberto (arma, curativo). O `bau_aberto` fica SÓ pro baú da Lente | First-person view of an old wooden mining chest with iron bands, lid thrown open, resting on a rocky cave floor among a few small bones. The inside is empty and dark, just old straw and dust at the bottom. Same framing and camera angle as a treasure chest close-up, chest centered in the lower half, empty dark cave around it. |
| `final_eco_f.jpg` | final O ECO quando quem joga tem nome feminino (você vira a dona do trono) | A gaunt young woman in a torn 1890s miner's work dress and leather apron sits slumped on a huge throne made of skulls and femurs, cradling a small cracked crown glowing faint red in her hands, head tilted down, face half in shadow, long tangled hair. Wide shot, throne centered, cave arches behind, scattered bones on the floor. Same composition as a "man on a bone throne" scene. |
| `final_eco_n.jpg` | final O ECO quando o nome é neutro ou desconhecido | A hooded figure in a ragged miner's cloak, face completely hidden in the hood's shadow, body shape ambiguous, sits on a huge throne made of skulls and femurs, holding a small cracked crown glowing faint red in both hands. Wide shot, throne centered, cave arches behind. |
| `fantasma.jpg` | fantasma (encontro e luta). Troca o atual, que ficou macabro demais | A simple translucent ghost of a miner floating a little above the cave floor: plain silhouette, worn miner's cap and coat, calm sad face drawn with few clean lines, lower body fading into wisps. Readable and classic, not gory, not distorted, no open screaming mouth. Centered, full body, dark cave behind. |
| `fantasma_ataque.jpg` | fantasma atacando | Same ghost miner as before, same design, lunging forward with both translucent arms reaching toward the viewer, coat flaring, face angry but still simple and clean. Centered, dark cave. |
| `fantasma_desvio.jpg` | fantasma esquivando | Same ghost miner, body smeared sideways in a fading blur like smoke pulled by wind, half transparent. Centered, dark cave. |
| `fantasma_provoca.jpg` | fantasma provocando | Same ghost miner, arms crossed, head tilted, faint mocking smile, floating still. Centered, dark cave. |
| `npc_revela2.jpg` | o mendigo que era um imitador se revela. Troca o `npc_revela` (boca aberta bizarra) | The same ragged beggar sitting against the cave wall, but now his shadow on the wall behind him is wrong: the shadow is huge, has long thin fingers and too many joints, while the man himself just smiles politely with closed lips, eyes reflecting the light like an animal. Unsettling through the shadow, no open mouth, no gore. |
| `status_dano.webp` | ícone do STATUS "Seu dano" (agora é golpear a pedra, sem ferir a si mesmo). 512x512, fundo transparente | Small icon: a fist hitting a rock wall, little stone chips flying, simple engraving style, transparent background. |

> O antigo `status_dano.webp` (faca cortando a mão) já foi apagado do jogo.


### 1F. Refazer (análise de dez/2026)
**Bug técnico:** 13 painéis vieram DEITADOS (1376x768) e precisam ser em pé (768x1376): cat_buraco, cat_capela, cat_estatuas, cat_nicho, cat_sarcofago, cat_velario, entrada_cordas, entrada_elevador, entrada_trilho, fun_cachoeira, fun_garganta, fun_ninho, fun_olhos. `mao_lanca` veio com fundo bege (está bloqueado no código, `BAD` em visual.js). `gfx_rosto` é uma cena inteira, não um efeito. `bau.jpg` vaza luz roxa (serve pro baú da Lente; o comum é `bau_comum`).
**Cara de IA / fora do tom:** rato_provoca e ratazana_provoca (pose de meme dando de ombros), faminto (cartunesco), afogado (zumbi gordo genérico), eco_faminto (não bate com o texto: "massa de braços azuis"), entrada_rosto (caveira de desenho), elias_voz (ondas de som de desenho).
**Novos:** poses de ataque/desvio/provocação dos 4 chefes (o código já carrega).
Prompts completos no chat da sessão; nomes acima.

## PARTE 2: MÚSICA

**Como o jogo toca:** cada camada da mina tem **uma pasta de trilhas que ALTERNAM** sozinhas, com crossfade de ~3,5 s perto do fim. Luta e chefe cortam por cima e, quando acaba, a música da caverna volta. O ambiente gravado (`amb_*`) abaixa pra dar espaço.

**Arquivos:** `mus/<nome>.mp3` (ou `.ogg`). Várias trilhas do mesmo contexto: `pedra_1`, `pedra_2`, `pedra_3`... (até 6). Prefira **mp3** (iPhone toca).
**Gerar:** ElevenLabs Music (já temos acesso), Suno ou Udio. Peça **instrumental**.

### Bloco de estilo da música (cole no começo de TODO prompt de música)
> Dark ambient folk horror, instrumental only, no vocals, no drums unless stated. Recorded inside a deep cave: long natural stone reverb, very sparse, lots of silence between notes, low drones, bowed saw and detuned music box, a lonely detuned viola caipira (Brazilian ten-string guitar), distant church bell, wet stone drips, a dry cough of wind. Tension without jump scares. Mix leaves space for sound effects, quiet and wide. Slow, patient, haunting. Seamless loop, no fade-in or fade-out at the ends.

**Dicas pra emendar bem:** cada camada tem uma **tonalidade**, ponha no prompt pra trilhas da mesma camada combinarem no crossfade: pedra = **D menor**, catacumba = **Si bemol menor**, fungo = **Fá sustenido menor**, trono = **Dó menor**. Duração de cada loop: **2 a 3 minutos**. Volume: -18 LUFS.

### 2A. Exploração (alternam sozinhas)
| Arquivo | Prompt (depois do bloco de estilo) |
|---|---|
| `pedra_1` | D minor, 55 BPM. Cold stone tunnels. Single low drone, slow plucked viola caipira notes with long gaps, water drips as rhythm, curious and uneasy. 2:30 loop. |
| `pedra_2` | D minor, 50 BPM. A distant miner's pickaxe tapping on rock like a faint metronome, soft bowed bass, a lost music-box melody of four notes. 2:30 loop. |
| `pedra_3` | D minor, 60 BPM. Wind through shafts, a lonely harmonium breathing two chords, subtle rising tension then release. 3:00 loop. |
| `catacumba_1` | B-flat minor, 48 BPM. Catacombs: whispering choir-like pads without words, cold bowed strings, slow tolling bell every 20 seconds, bones rattling softly. 3:00 loop. |
| `catacumba_2` | B-flat minor, 52 BPM. Dry crypt silence with a deep slow heartbeat-like thump, detuned church organ held notes, creaking stone. 2:30 loop. |
| `catacumba_3` | B-flat minor, 45 BPM. Sparse viola caipira arpeggio, rusted chains swaying, dread building very slowly, a half-heard lullaby on music box. 3:00 loop. |
| `fungo_1` | F-sharp minor, 50 BPM. Fungus caves: wet, organic, pulsing sub-bass, glassy bowed harmonics like spores floating, squelching drips, wrong and beautiful. 3:00 loop. |
| `fungo_2` | F-sharp minor, 56 BPM. Breathing textures, slow detuned bells, distant insect clicks, a faint reversed piano swell, sickly sweet. 2:30 loop. |
| `fungo_3` | F-sharp minor, 46 BPM. Deep underground lake, slow low cello-like drone, a few bowed-saw glissandi, creeping unease. 3:00 loop. |
| `trono_1` | C minor, 40 BPM. The bone throne chamber: huge slow low drone, cracking bone percussion far away, a faint human whisper-like wind, ominous and sacred. 3:00 loop. |
| `trono_2` | C minor, 42 BPM. Same chamber but quieter, a single cracked bell and detuned church organ, as if someone is humming very far away without words. 3:00 loop. |

### 2B. Luta e chefe (mais energia, ainda sombrio)
| Arquivo | Prompt |
|---|---|
| `luta_1` | Fast tense cave fight. Low driving frame-drum and stone hits, bowed strings stabbing, sawtooth bass pulse, 110 BPM, rhythmic but sparse, no melody. 2:00 loop. |
| `luta_2` | Frantic scraping percussion made of rocks and bones, tremolo viola caipira, rising and falling pulse, 120 BPM. 2:00 loop. |
| `luta_3` | Slow menacing duel, heavy deep taiko-like hits every other beat, drones, a taunting detuned music-box tune, 90 BPM. 2:00 loop. |
| `chefe_1` | Boss fight in the dark. Massive low drums, choir-like pads (no words), pounding bone percussion, a tolling bell on the downbeat, relentless, 100 BPM. 2:30 loop. |
| `chefe_2` | Boss fight with dread and speed: tremolo strings, distorted low drone, hammering stone anvil, bell and breathy whispers, 130 BPM. 2:30 loop. |


### 2E. Lote de dezembro: luta por camada e chefe com tema próprio
Já ligado no código: se existir `luta_<camada>_N`, a luta naquela camada usa essas faixas; se existir `chefe_<chave>`, aquele chefe tem a trilha dele. Sem os arquivos, cai em `luta_N` / `chefe_N` (em baralho, sem repetir). Depois de soltar em `mus/`, rodar `python3 tools/audio/musica.py` pra cortar, nivelar e atualizar o `mus/index.json`.

| Arquivo | Prompt (bloco de estilo + isto) |
|---|---|
| `luta_pedra_1` | D minor, 112 BPM. Fight in cold stone tunnels: pickaxe-on-rock percussion as the beat, plucked viola caipira ostinato, low drone stabs. Tense, dry, close. 2:00 loop. |
| `luta_pedra_2` | D minor, 118 BPM. Rocks clattering like a drum kit, tremolo low strings, quick breaths of wind, short sharp hits. 2:00 loop. |
| `luta_catacumba_1` | B-flat minor, 104 BPM. Fight among bones: rattling bone percussion, bowed bass pulsing, tolling bell on every bar, wordless choir pad rising. 2:00 loop. |
| `luta_catacumba_2` | B-flat minor, 96 BPM. Heavy coffin-lid hits, scraping chains, detuned organ stabs, slow and crushing. 2:00 loop. |
| `luta_fungo_1` | F-sharp minor, 108 BPM. Fight in wet fungus caves: squelching organic percussion, pulsing sub bass, glassy harmonics swirling, sick and frantic. 2:00 loop. |
| `luta_fungo_2` | F-sharp minor, 122 BPM. Insect clicks as hi-hat, buzzing drone, reversed swells, claustrophobic. 2:00 loop. |
| `chefe_guardiao` | C minor, 96 BPM. The Bone Guardian, twelve dead miners fused into one: twelve-stroke bell motif, huge bone drums, wordless male choir of miners, march-like and sacred. 2:30 loop. |
| `chefe_eco_faminto` | Any minor key, 126 BPM. Made of the player's own dead echoes: layered whispers without words, stuttering reversed fragments of the exploration themes, glitchy music box, frantic heartbeat drums. 2:30 loop. |
| `chefe_rainha_aranha` | F-sharp minor, 132 BPM. Spider queen: skittering pizzicato strings, clicking percussion, high sustained harmonics, venomous and fast. 2:30 loop. |
| `chefe_capataz` | D minor, 100 BPM. The foreman Bento Ferraz: anvil and sledgehammer beat, work-song rhythm without words, rusted chains, angry viola caipira strums. 2:30 loop. |

### 2C. Lugares e eventos (uma trilha cada, loop)
| Arquivo | Prompt |
|---|---|
| `titulo` | The title screen: someone falling down a shaft. A single music-box melody (8 notes) over a huge dark reverb, a slow deep drone rising, a faint distant bell. 3:00 loop. |
| `loja` | The Merchant (an engineer who made the Lens). Warm and wrong: dusty parlor harmonium waltz, a slightly off-key music box, small brass lens clinks, gentle but sad, 3/4 time, 70 BPM. 2:00 loop. |
| `fogueira` | Campfire in the dark. Soft viola caipira fingerpicking, crackling fire, hum of a distant voice-like pad, the only warm place in the mine, comforting but fragile, 60 BPM. 2:30 loop. |
| `fantasma` | An echo of a dead player. Icy glass harmonics, detuned reversed piano, whispering breath textures, slow, sorrowful. 2:00 loop. |
| `npc` | Is the stranger human or a mimic? Uneasy minimal music: a single pulsing low note, stretched wax-like violin slides, a muted heartbeat. 2:00 loop. |
| `capela` | The chapel of the Mouth cult. Sinister hymn: slow organ, low drone choir-like pads without words, monotonous bell, a faint wet whisper. 2:30 loop. |
| `cemiterio` | Graveyard of fallen runs. Sad slow music box lullaby, rustling dry wind, soft cold strings, a single bell, tender and heartbreaking. 2:30 loop. |

### 2D. Finais e mortes (tocam UMA vez, não são loop; podem ter começo e fim)
| Arquivo | Duração | Prompt |
|---|---|---|
| `morte` | 15-25 s | You die. A sudden low impact, heartbeat slowing down and stopping, a violin note fading into the stone reverb, silence. |
| `final_eco` | 45-60 s | Ending "The Echo": the curse passes to you. A rising ghostly voice-like pad answered by its own echo, bell, the lullaby melody from `titulo` slowly transforming into your voice-like synth, unsettling resolve. |
| `final_silencio` | 45-60 s | Ending "Silence": the Lens breaks. A glass shatter into near-total silence, a faint thread of light as a single high sine and distant wind, ambiguous: freedom or loneliness. |
| `final_nome` | 60-90 s | True ending "The Name": the trapped man remembers who he was. Gentle, warm, grieving: soft viola caipira melody, tender strings, one sustained organ chord, a bell, slowly releasing to peace. |
| `final_saida` | 40-60 s | Secret ending "The Exit": false hope turns into a loop. Triumphant strings and bright bells that bend out of tune and fall into the same falling music-box melody as `titulo`, ending abruptly. |
| `creditos` | 30-45 s | Post-credits sting: silence, a single heartbeat, a cracked red-stone pulse like a low thump, a very low whisper-like drone and a cold bell, then nothing. |

> Quer ainda mais variação? Dá pra gerar `pedra_4`, `pedra_5`... (até `_6`) com variações dos prompts acima. Elas entram no rodízio sozinhas.
