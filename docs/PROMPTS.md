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

---

## PARTE 3: EXPANSÃO v1.1 (21 profundidades, biomas novos, eventos e lutas)

Tudo abaixo já está ligado no código (`js/biomes.js`, `js/config.js`, `js/data.js`, `js/special.js`, `js/combat.js`, `js/music.js`): é só soltar em `img/` ou `mus/` e rodar `python3 tools/pwa.py` (e `python3 tools/audio/musica.py` pras músicas).

### 3A. 5 Bichos Novos (16:9, `.jpg` — usar o bloco de estilo do topo)
| Arquivo | Prompt (depois do bloco de estilo) |
|---|---|
| `cego_lamparina_idle` | Tall emaciated blind 1897 miner with eyes sewn shut by old twine, clutching a rusted iron hook in one hand and a cracked dead oil lantern in the other, head tilted listening in a dark cave tunnel, centered full body. |
| `cego_lamparina_ataque` | Same blind sewn-eye 1897 miner lunging violently forward swinging the rusted iron hook toward the viewer, cracked lantern flying back, dark cave tunnel, centered. |
| `cego_lamparina_desvio` | Same blind sewn-eye 1897 miner stepping sideways into the cave shadows, leaning back sharply with arm raised over face to block light, dark cave tunnel, centered. |
| `cego_lamparina_provoca` | Same blind sewn-eye 1897 miner standing still with ear turned forward, tapping the rusted hook slowly against the cracked lantern, unsettling grin, dark cave tunnel, centered. |
| `espelho_vivo_idle` | Tall humanoid figure made of shattered antique silvered mirror shards and dripping liquid mercury, standing upright in a dark cave, featureless reflective face mirroring darkness, centered full body. |
| `espelho_vivo_ataque` | Same shattered-mirror humanoid thrusting jagged blade-like glass shards forward toward the viewer, silver splinters flying, dark cave, centered. |
| `espelho_vivo_desvio` | Same shattered-mirror figure splitting and sliding sideways into thin liquid-silver ribbons to evade a blow, dark cave, centered. |
| `espelho_vivo_provoca` | Same shattered-mirror humanoid mimicking a human stance with arms wide open, head cocked mockingly, dark cave, centered. |
| `afogado_mare_idle` | Gaunt thin drowned 1897 miner with long wet stringy hair wrapped in heavy rusted iron drainage chains and dark wet rags, standing waist-deep in black subterranean cave water, dripping heavily, hollow staring eyes, centered. |
| `afogado_mare_ataque` | Same drowned chained 1897 miner surging forward out of black water, swinging heavy rusted chains toward the viewer, water splashing violently, dark cave, centered. |
| `afogado_mare_desvio` | Same drowned chained 1897 miner sinking half-submerged sideways beneath the black water surface, ripples spreading, dark cave, centered. |
| `afogado_mare_provoca` | Same drowned chained 1897 miner standing still in black water with arms spread wide, dragging chains upright as water rises around him, head tilted back, dark cave, centered. |
| `sino_brasa_idle` | Massive towering horror fused from a cracked cast-iron mine bell, charred timber and fused human ribcages, hanging iron clapper inside a cavernous ribcage chest, standing in a dark rocky chamber, centered full body. |
| `sino_brasa_ataque` | Same giant cast-iron bell monster slamming forward with its heavy iron clapper swinging violently toward the viewer, ash and cracks bursting, dark cave chamber, centered. |
| `sino_brasa_desvio` | Same giant cast-iron bell monster recoiling heavily sideways, turning its thick iron shell to deflect a strike, dark smoke trailing, dark cave chamber, centered. |
| `sino_brasa_provoca` | Same giant cast-iron bell monster tolling itself loudly, trembling violently with cracks opening across its dark iron body, dust shaking from the ceiling, dark cave chamber, centered. |
| `gigante_fungo_idle` | Hulking blind giant made of pale tangled roots, mossy bones and shelf fungi, hunched in a dark cave, with a tiny spindly skeletal fungal imp perched near its shoulder holding a tiny rusted bell, centered full body. |
| `gigante_fungo_ataque` | Same blind fungal colossus slamming massive root-and-bone fists downward toward the viewer while the tiny imp clings to its back pointing forward, dark cave, centered. |
| `gigante_fungo_desvio` | Same blind fungal colossus lumbering back behind thick raised root-arms, spores puffing, while the tiny bell-imp ducks behind its neck, dark cave, centered. |
| `gigante_fungo_provoca` | Same blind fungal colossus roaring silently with head raised while the tiny imp on its shoulder shakes its rusted little bell mockingly at the viewer, dark cave, centered. |

### 3B. 6 Salas de Eventos Novos (16:9, `.jpg` — bloco de estilo do topo)
| Arquivo | Prompt (depois do bloco de estilo) |
|---|---|
| `sala_roleta_coronel` | First-person view inside a cramped mine office chamber, a decaying 1897 military officer skeleton in a tattered coat slumped at a wooden crate table, an antique six-shot revolver and loose brass cartridges laid between him and the viewer, dead candle stubs, dark cave behind. |
| `sala_fenda_viva` | First-person view of a narrow jagged fissure in a dark mine wall packed with thick tar, bones and glinting metallic scraps, skeletal hand marks scraped around the rim, centered. |
| `sala_mae_ouro` | Wide shot of a silent vaulted underground cavern with dark mineral veins across the stone walls, a solitary dense sphere of braided gold dust and ash suspended motionless in the center of the chamber, old kneeling marks in the dirt floor. |
| `sala_gas_grisu` | Cramped low-ceilinged mine gallery lined with rotting timber beams and rusted ventilation pipes, thick heavy haze hanging low along the floor, a dead canary in a small rusted wire cage hanging in the foreground. |
| `sala_mesa_brandt` | Abandoned 1897 engineer workbench carved into a cave alcove, brass optical instruments, cracked glass lenses, delicate bone calipers, stained surgical cloth and hand-drawn diagrams pinned to the rock, dark cave around. |
| `sala_fogueira_falsa` | First-person view of an eerie stone-ringed campfire in a dark cave, charred logs burning strangely with smoke curling downward along the floor instead of rising, wet footprints leading into the dark shadows behind it. |

### 3C. 10 Painéis dos Biomas Novos (vertical 768x1376, `.jpg` — chão 72%, bordas escuras, sem brilho)
| Arquivo | Bioma | Prompt (depois do bloco de estilo) |
|---|---|---|
| `inu_comporta` | Inundado | Flooded mine tunnel with a half-open rusted iron floodgate arch, dark black water covering the floor at 72% height, wet dripping stone walls, centered dark passage. |
| `inu_poco_cheio` | Inundado | Steep stone mine archway descending directly into still black subterranean water, rotten wooden dock planks leading in, hanging wet chains, centered. |
| `inu_galeria_submersa` | Inundado | Low arched flooded drainage gallery with waterlogged timber supports, stalactites dripping into deep dark water below, centered dark opening. |
| `mag_cristais` | Mágico | Narrow mine passage framed by jagged dark quartz and raw uncut mineral crystal spires growing from the rock walls, geometric scratches on the floor, centered dark opening. |
| `mag_arco_runas` | Mágico | Ancient carved stone archway deeper than the 1897 mine, covered in concentric eye-and-lens geometric engravings and cracked brass rings embedded in stone, centered dark passage. |
| `mag_lentes` | Mágico | Timbered tunnel framed by shattered antique brass surveying frames and broken glass lenses wedged into rock fissures, centered dark passage. |
| `inf_fornalha` | Infernal | Heavy iron-plated mine tunnel entrance warped by intense heat, cracked scorched basalt walls and soot-blackened stones, centered dark opening. |
| `inf_fenda_brasa` | Infernal | Jagged split in volcanic-like black rock deep underground, cracked floor stones and scorched bone piles along the threshold, centered dark gap. |
| `inf_correntes_fogo` | Infernal | Low stone passage draped with thick charred iron chains and melted iron slag frozen on the archway, centered dark opening. |
| `inf_veio_vermelho` | Infernal | Rough cavern arch veined with thick dark metallic seams resembling tangled arteries across cracked stone, centered dark passage. |

### 3D. 17 Músicas da Expansão (`.mp3` instrumental — bloco de estilo da música no topo)
- **Inundado (E minor):** `inundado_1`, `inundado_2`, `inundado_3`, `luta_inundado_1`, `luta_inundado_2`
- **Mágico (G-sharp minor):** `magico_1`, `magico_2`, `magico_3`, `luta_magico_1`, `luta_magico_2`
- **Infernal (C-sharp minor):** `infernal_1`, `infernal_2`, `infernal_3`, `luta_infernal_1`, `luta_infernal_2`
- **Chefes novos:** `chefe_sino_brasa` (C-sharp minor, 98 BPM), `chefe_gigante_fungo` (F-sharp minor, 94 BPM)

---

## PARTE 3: REFAZER (pedido de 05/dez)

Bloco de estilo de sempre no começo. Tudo **16:9** (1376x768 ou maior), `.jpg`, mesmo enquadramento entre as poses do mesmo bicho (câmera parada, só o corpo muda).

### 3A. `rato_provoca` (substitui)
**Gere usando `rato.jpg` como imagem de referência** (mesmo rato, mesmo fundo, mesma câmera).
> The same giant cave rat from the reference, same background and framing. Taunting pose: reared up on its hind legs, head tilted, mouth open in a mocking squeal showing yellow teeth, one front paw raised like beckoning, tail curled. Clearly not attacking.

### 3B. Final do trono (substitui `final_eco`, `final_eco_f`, `final_eco_n`)
**Gere editando o `trono.jpg`** (imagem de referência). A ideia é que só a pessoa entre: trono, crânios, assento, caverna e luz idênticos.
> Edit the reference image: keep the bone throne, every skull, the seat, the cave and the lighting exactly the same. Only add a person sitting on the throne, slumped, holding the small golden crown with the red gem in one hand at chest height, looking down at it. Dusty torn 1890s miner clothes, leather satchel, heavy boots. The figure is slightly translucent and faded, like becoming an echo.
- `final_eco`: "...a young man with messy hair and stubble..."
- `final_eco_f`: "...a young woman with hair tied back..."
- `final_eco_n`: "...a person with a hood shadowing the face, gender not visible..."

### 3C. Goblin (substitui `goblin_idle`, `goblin_ataque`, `goblin_desvio`, `goblin_provoca`)
Fazer o idle primeiro e usar ele de referência pras outras 3. Menos "monstrinho de RPG", mais bicho da mina.
> A small hunched cave creature the size of a child, grey wrinkled hairless skin, long thin arms, oversized bat-like ears, tiny wet black eyes, crooked needle teeth, wearing a stolen torn miner's shirt and a dented helmet too big for it, holding a rusty kitchen knife. Mine tunnel with wooden supports behind it. Full body, centered, ground at 72% height.
- `goblin_idle`: crouched, watching, knife low, head tilted with curiosity.
- `goblin_ataque`: lunging forward at the viewer, knife raised overhead, mouth wide open screaming.
- `goblin_desvio`: hopping sideways, body twisted away, arms tucked, ears flat.
- `goblin_provoca`: standing on a rock, sticking its tongue out, slapping its own backside, knife pointing at the viewer, giggling.

### 3D. Fantasma da Menina da Lanterna (novos: `fantasma_menina`, `_ataque`, `_desvio`, `_provoca`)
O código já procura esses 4. Se existirem, ela aparece com rosto (hoje ela é silhueta do mineiro velho). Fazer o idle primeiro e usar como referência.
> Ghost of a barefoot girl about ten years old, 1897 Brazil, thin faded dress, long tangled hair, pale translucent cold-blue skin, holding an old unlit tin miner's lantern, hollow sad eyes. Dark mine tunnel behind her. Full body, centered, ground at 72% height. Cold ghostly look but no glow, no light rays.
- `fantasma_menina`: standing still, lantern hanging, head down, looking at the viewer from under her hair.
- `fantasma_menina_ataque`: rushing at the viewer, swinging the lantern like a club, face twisted in a scream, hair flying.
- `fantasma_menina_desvio`: flickering sideways, body half dissolving into smoke, lantern trailing.
- `fantasma_menina_provoca`: hiding half behind the lantern, giggling, beckoning with one finger, like playing hide and seek.

Depois de pôr os arquivos: `python3 tools/pwa.py` e recortar com a skill `separar-sprite` se for usar a esquiva "o escuro engole".

### 3E. Fantasmas que ainda são silhueta (pedido de 05/dez)
O recorte do mineiro foi descartado. Os fantasmas que não são o mineiro ou a menina aparecem como vulto borrado até ganharem sprite próprio. O código já procura os arquivos abaixo (4 poses cada) e usa sozinho quando existirem. **Referência:** `img/fantasma.jpg` (mineiro novo) pra manter o mesmo túnel, estilo de traço e enquadramento. Fazer o idle primeiro e usar de referência nas outras 3.

**`fantasma_eco`**: o eco do jogador (você de uma run passada). Neutro, sem rosto definido, igual ao `final_eco_n`.
> Ghost of a lost traveler, a person in a hooded dusty coat with the face deep in shadow, gender not visible, tattered 1890s miner clothes, leather satchel, empty hands in fists. Pale translucent cold-blue body, lower legs dissolving into thin smoke. Same collapsed mine tunnel as the reference. Full body, centered, about 70% of the image height, ground at 72% height. No glow, no light rays, no flat background.
- `fantasma_eco`: de pé, ombros caídos, capuz baixo, parado.
- `fantasma_eco_ataque`: correndo pro espectador com os punhos erguidos, capuz voando.
- `fantasma_eco_desvio`: de lado, corpo virando fumaça, um braço jogado pra trás.
- `fantasma_eco_provoca`: cabeça inclinada, uma mão chamando "vem", como quem conhece o jogador.

**`fantasma_cego`**: O Homem Sem Olhos. Luta como espadachim.
> Ghost of a tall gaunt man, hollow empty eye sockets with no eyes, torn good-quality 1890s coat, holding a broken sword with a snapped blade. Pale translucent cold-grey skin, lower legs dissolving into thin smoke. Same collapsed mine tunnel as the reference. Full body, centered, about 70% of the image height, ground at 72% height. No glow, no light rays, no flat background.
- `fantasma_cego`: de pé, espada quebrada apontada pro chão, cabeça virada de lado como quem escuta.
- `fantasma_cego_ataque`: estocada pro espectador, espada quebrada à frente, boca aberta.
- `fantasma_cego_desvio`: sacando o corpo de lado num giro elegante, casaco rodando, virando fumaça.
- `fantasma_cego_provoca`: tateando o ar com a mão livre, sorriso de lado, espada girando de leve.

### 3F. `espelho_vivo_provoca` (substitui)
O `provoca` atual tem outro túnel (carrinho de mão, lanterna) e outro corpo (espetado, com sorriso de caveira); as outras 3 poses dividem o mesmo cenário e o corpo liso sem rosto. **Referência obrigatória: `img/espelho_vivo_idle.jpg`.**
> The exact same scene, creature and camera as the reference image: same mine tunnel with the ore cart on the rails at left, pickaxe and shovel leaning at right, blood stain on the right wall, same lighting and exposure. Same smooth faceless humanoid body made of cracked mirror shards, with no spikes and no skull face. Only the pose changes: taunting, arms spread wide open palms up as if inviting the viewer to attack, head tilted to one side, one knee slightly bent, weight shifted, a slow mocking posture. Full body, centered, ground at 72% height. No glow, no light rays.

### 3G. Imitador (refazer, forma NPC + revelação + monstro)
Problemas hoje: `npc_imitador` é quase cópia do `npc` (só a sombra muda) e o monstro `imitador_idle` está em outro estilo (cinza pálido, caverna do rato). O jogo usa `npc_imitador` quando o NPC é o imitador, `npc_revela2` na hora da revelação (se existir; senão distorce o retrato por código) e o monstro na luta.

**`npc_imitador`** (substitui). **Referência obrigatória: `img/npc.jpg`.** Mesma cena e pose, com pistas sutis (as mesmas das dicas do jogo):
> The exact same scene, pose and character as the reference: the ragged barefoot man huddled against the cave wall, same warm firelight. Subtle wrongness only, nothing obviously monstrous: his shadow on the wall is standing upright and reaching out while his body stays crouched, his eyes catch the light like an animal's with a faint glint, no breath vapor, his head tilted a few degrees too far, fingers slightly too long and smooth, a faint too-calm half smile.

**`npc_revela2`** (novo). **Referência: `img/npc_imitador.jpg`.**
> Same scene and same ragged clothes as the reference, the moment of revelation: the man's face has split open vertically into a huge toothed vertical mouth, skin melting and dripping like candle wax, limbs stretching long and wrong, rags still hanging on the body. Same warm firelight and framing. Horror, no gore splatter.

**Monstro** (substitui `imitador_idle`; fazer o idle primeiro e usar de referência). **Referência de estilo: `img/npc_revela2` gerado acima.** Com as 4 poses o recorte `imitador_cut`/`imitador_fundo` deixa de ser necessário (é pra apagar e tirar `imitador` de `Combat.CUTS`).
> Full body creature that was mimicking a man: tall thin pale waxy skin that drips like melted candle wax, long arms, a vertical mouth full of teeth running down the face, scraps of ragged clothes still hanging on. Dark cave with warm sepia firelight, same hand-drawn ink style as the reference. Full body, centered, ground at 72% height.
- `imitador_idle`: de pé curvado, braços caídos, boca vertical entreaberta.
- `imitador_ataque`: avançando, boca escancarada, braços compridos em garra.
- `imitador_desvio`: corpo escorrendo de lado como cera, rosto virando.
- `imitador_provoca`: imitando um humano (acenando com a mão, inclinando a cabeça), a boca vertical sorrindo.
