# Prompt-pack de música: lote 2 (variação de estilo, mesma mina)

Complementa a PARTE 2 e a PARTE 3D de `docs/PROMPTS.md`. **Nada aqui repete faixa que já existe em `mus/`.** Só preenche o que falta e dá variedade pro rodízio.
Cada prompt é pra colar **inteiro** no ElevenLabs Music (ou Suno/Udio), em inglês, instrumental.

## Como usar
1. Cole o **BLOCO FIXO** no começo de TODO prompt, e depois a linha da faixa. O bloco fixo só trava o que não pode mudar (ambientação, sem vocal, espaço pros SFX, loop). Os instrumentos vêm em cada faixa, por isso o estilo pode variar sem sair do mundo do jogo.
2. Nome do arquivo = título da tabela. Solte em `tools/audio/mus_raw/`, rode `python3 tools/audio/musica.py` e depois `python3 tools/pwa.py`. Faixas numeradas (`pedra_5`, `pedra_6`...) entram sozinhas no rodízio (o código aceita até `_6`).
3. Tonalidades por camada (pra emendar no crossfade): pedra **D menor** · catacumba **Si♭ menor** · fungo **Fá♯ menor** · inundado **Mi menor** · mágico **Sol♯ menor** · infernal **Dó♯ menor** · trono **Dó menor**.
4. Regra de ouro do estilo: **o gênero não muda no meio da faixa**. Se a faixa é toada, é toada do começo ao fim.
5. Gerou 3 versões e todas ficaram parecidas? Troque só a "lente" (veja abaixo) e mantenha o resto.

### BLOCO FIXO (cole antes de tudo)
> Instrumental only, no vocals, no words. Dark folk horror set in an 1897 Brazilian gold mine, recorded deep inside a stone cave: natural stone reverb, wide, dry close mic on each instrument, sparse, lots of silence. Mix leaves room for sound effects, quiet, no harsh highs. Never repeat a section unchanged; evolve slowly. Seamless loop, no fade-in, no fade-out. Nothing cute, nothing epic, no heroic fanfare, no choir singing words.

### As 10 "lentes" de estilo (como variar sem sair do mundo)
| Lente | Paleta (vai dentro do prompt da faixa) |
|---|---|
| **A. Toada de mineiro** | viola caipira fingerpicking, a wheezing old accordion, wooden clap, rope creak, slow folk-lament feel |
| **B. Piano de salão velho** | detuned upright piano with felt dampers, tape hiss, cold room, single notes with long decay |
| **C. Industrial de mina** | anvil, sledgehammer, rusted chains, steam hiss, ore-cart wheels as rhythm, metallic scrapes |
| **D. Câmara** | solo cello, viola, slow pizzicato, bowed harmonics, string quartet whispering |
| **E. Drone / doom** | sub drone, bowed bass, distant slow guitar feedback, almost no melody, huge patience |
| **F. Faroeste sujo** | tremolo electric guitar with spring reverb, dry wind, a lone harmonica, dust, dry boot steps (no whistling) |
| **G. Pós-rock lento** | clean arpeggio guitar that builds over minutes, soft bowed cymbal swells, slow crescendo, then collapse |
| **H. Caixa de música / ninar** | music box, celesta, tiny bells, warped half-remembered lullaby, wow-and-flutter tape |
| **I. Percussão de pedra e osso** | stones, bones, wood blocks, frame drum, body-percussion style pulse, no kit |
| **J. Sintetizador analógico sujo** | modular synth pulses, tape-saturated sub, wet filtered noise, organic not glossy |

---

## 1. EXPLORAÇÃO: faixas novas pro rodízio

### 1A. Pedra (D menor) 
| Arquivo | Prompt (depois do bloco fixo) |
|---|---|
| `pedra_5` | **Lente A.** D minor, 58 BPM. Nervous curiosity in the first stone tunnels. Fingerpicked viola caipira playing a slow lonely melody with long rests, wheezing accordion holding a single note, a distant rope creaking on a pulley, wooden clap once every 8 bars like a footstep. 2:30 loop. |
| `pedra_6` | **Lente C.** D minor, 64 BPM. Abandoned mine workings. Slow ore-cart wheels rolling over a rail joint as a soft pulse, far-off hammer tap, steam hiss breathing, a low bowed bass drone underneath, a single cold bell. No melody, only texture and tension. 2:30 loop. |

### 1B. Catacumba (Si♭ menor)
| Arquivo | Prompt |
|---|---|
| `catacumba_5` | **Lente D.** B-flat minor, 46 BPM. Dust and old bone. A solo cello playing slow low phrases with long silences, a viola answering one note late, bone-dry pizzicato like footsteps on ash, no vibrato, the stone reverb swallowing every note. 3:00 loop. |
| `catacumba_6` | **Lente B.** B-flat minor, 44 BPM. A forgotten chapel piano. Detuned upright piano, one slow note at a time, a minor-second dissonance that never resolves, tape hiss, a candle-flame flutter in the high strings, a very distant tolling bell. 3:00 loop. |

### 1C. Fungo (Fá♯ menor)
| Arquivo | Prompt |
|---|---|
| `fungo_5` | **Lente J.** F-sharp minor, 52 BPM. Living walls. Organic modular synth pulsing like a slow lung, wet filtered noise, glassy bowed harmonics that bloom and rot, squelching drip rhythm, tape-saturated sub. Beautiful and wrong, sickly sweet. 3:00 loop. |
| `fungo_6` | **Lente H.** F-sharp minor, 48 BPM. A lullaby sung by something that forgot how. Music box with a warped, half-remembered melody that loses notes, celesta, a pale glass bowl hum, the pitch drifting slightly flat over time like decay, soft damp breathing texture. 2:30 loop. |

### 1D. Inundado (Mi menor)
| Arquivo | Prompt |
|---|---|
| `inundado_4` | **Lente E.** E minor, 40 BPM. Black water at the ankles. A huge slow sub drone with water dripping into a large cistern as the only rhythm, bowed bass swelling and receding like a tide, a distant chain dragging, almost no melody. 3:00 loop. |
| `inundado_5` | **Lente G.** E minor, 60 BPM. Climbing out of the flooded gallery. Clean arpeggio on a nylon guitar with heavy flooded-room reverb, slowly adding layers of bowed strings and a soft bowed-cymbal swell, builds for two minutes then thins out to a single note. 3:00 loop. |
| `inundado_6` | **Lente B.** E minor, 46 BPM. A piano left in the water. Upright piano slightly waterlogged and out of tune, notes dying fast, wet thumps of the pedal, dripping, cold fog of strings, deep sadness. 2:30 loop. |

### 1E. Mágico, Veio da Lente (Sol♯ menor)
| Arquivo | Prompt |
|---|---|
| `magico_4` | **Lente D.** G-sharp minor, 54 BPM. Crystals humming at a frequency only you hear. Quartet of strings playing glassy sul ponticello harmonics, one violin line that almost resolves and never does, a low cello pedal, tiny glass chimes, geometric and cold. 3:00 loop. |
| `magico_5` | **Lente J.** G-sharp minor, 58 BPM. The Lens remembers. Modular synth arpeggio that looks into itself, repeating in shifting patterns like concentric rings, bowed glass, tape delay trails, a heartbeat of low sub every four bars, slightly paranoid. 3:00 loop. |
| `magico_6` | **Lente H.** G-sharp minor, 50 BPM. Music box with geometric mechanical rhythm, celesta, tiny brass lens clinks, the comb of the music box slightly broken so one note is missing every time. Eerie symmetry. 2:30 loop. |

### 1F. Infernal (Dó♯ menor)
| Arquivo | Prompt |
|---|---|
| `infernal_4` | **Lente C.** C-sharp minor, 72 BPM. The forge breathing. Slow bellows pump as the pulse, anvil strikes far apart, red-hot metal hiss, low bowed bass, scraping chain drag, oppressive heat in the tone. No melody. 3:00 loop. |
| `infernal_5` | **Lente F.** C-sharp minor, 56 BPM. Dry heat, nothing alive. Tremolo electric guitar with spring reverb playing a slow lonely line, scorched wind, a harmonica note held and cracked, a metal bell with a hairline crack, boots on cinder. 3:00 loop. |
| `infernal_6` | **Lente E.** C-sharp minor, 38 BPM. Veins in the rock. A deep throbbing sub like a pulse in an artery, distant slow guitar feedback that swells and dies, groaning stone, nothing else. Heavy and slow. 3:00 loop. |

### 1G. Câmara do Trono (Dó menor)
| Arquivo | Prompt |
|---|---|
| `trono_4` | **Lente D.** C minor, 40 BPM. Before the throne. A single cello playing very slow low notes, a viola harmonic far above, a cracked bell once a minute, silence between every phrase, sacred and exhausted. 3:00 loop. |
| `trono_5` | **Lente E.** C minor, 36 BPM. The weight of the crown. Enormous sub drone, bone tapping slowly on stone as a clock, breath-like wind through ribs, a barely audible human-like hum in the bass register, no melody. 3:00 loop. |
| `trono_6` | **Lente H.** C minor, 42 BPM. The lullaby from the title screen, played on a cracked music box at half speed, dropping a note each pass, a low organ pedal held underneath, finally just the drone. Tender and terrible. 3:00 loop. |

---

## 2. LUTA: mais variedade (tocam por camada, 2x no baralho)

Mais energia, mas sem virar rock. Continuam sombrias, secas e **sem melodia fofa**.

| Arquivo | Prompt (depois do bloco fixo) |
|---|---|
| `luta_pedra_3` | **Lente I.** D minor, 124 BPM. Stones struck together and wood blocks as drums, rhythmic bowed bass ostinato, a short snarling viola caipira riff, quick wind gasps. Close, dry and fast. 2:00 loop. |
| `luta_pedra_4` | **Lente F.** D minor, 108 BPM. A dirty duel in the tunnel: tremolo guitar with spring reverb stabbing in short bursts, low pulsing bass, a single frame drum on beats 1 and 3, harmonica growling once. 2:00 loop. |
| `luta_catacumba_3` | **Lente D.** B-flat minor, 100 BPM. Strings in a fight: cello and viola playing fast ugly tremolo and col legno (wood on string) like rattling bones, low double bass pulse, a bell hit on the first beat of each bar. 2:00 loop. |
| `luta_fungo_3` | **Lente J.** F-sharp minor, 114 BPM. Organic synth bass pulsing like a heartbeat under stress, wet clicking percussion, glassy harmonics stabbing, reversed swells, sticky and claustrophobic. 2:00 loop. |
| `luta_inundado_3` | **Lente C.** E minor, 106 BPM. Chains whipped against wet iron as the beat, heavy water slap hits, low bowed bass, a hollow metal drum, a drowned-bell tone dragged out behind. 2:00 loop. |
| `luta_magico_3` | **Lente G.** G-sharp minor, 112 BPM. Fast clean guitar arpeggio looping like shards, bowed glass swells, hard low drum hits on every second beat, strings doubling the arpeggio in sharp stabs. 2:00 loop. |
| `luta_infernal_3` | **Lente C.** C-sharp minor, 118 BPM. Hammer on anvil is the kick, rusted chain scrape is the snare, bellows hiss, a growling low bowed bass riff, forge heat in the tone. 2:00 loop. |
| `luta_trono_1` | **Lente E + I.** C minor, 92 BPM. The last fight. Huge slow bone drums, sub drone, cracked bell on the downbeat, bowed bass stabs, no melody, crushing and inevitable. 2:30 loop. |
| `luta_trono_2` | **Lente D.** C minor, 104 BPM. Strings in desperation: cello and double bass in tight repeating figure, tremolo violas climbing, a frame drum underneath, building without releasing. 2:30 loop. |
| `luta_5` | **Lente I.** Any dark minor key, 120 BPM. Generic fight: stones, bones and wood blocks hit hard, a rough viola caipira strum, low drone stabs, a short breath of wind between bars. 2:00 loop. |
| `luta_6` | **Lente A.** Any dark minor key, 100 BPM. A fight with a miner's folk soul: stomping boot rhythm, hand claps, accordion growling short chords, viola caipira slashing, no kit. Rough and rural, not festive. 2:00 loop. |

---

## 3. CHEFES: temas que ainda não existem

Já existem: Capataz, Eco Faminto, Guardião, Rainha Aranha, Sino de Brasa, Gigante do Fungo. **Faltam:** Cego da Lamparina, Espelho Vivo, Afogado da Maré. (Gancho já pronto: `chefe_<chave>`.)

| Arquivo | Prompt (depois do bloco fixo) |
|---|---|
| `chefe_cego_lamparina` | D minor, 104 BPM. A blind miner with sewn eyes and a dead lantern. The beat is the tap-tap of an iron hook against a cracked lantern, listening silence between hits, then sudden violent strings and a snarling viola caipira slash. Everything goes quiet when it "listens". Menacing, patient, predatory. 2:30 loop. |
| `chefe_espelho_vivo` | G-sharp minor, 120 BPM. A being of shattered mirror and mercury. A phrase on glass-like bowed strings that is answered a moment later by its own reversed copy, glitchy mirrored arpeggio, shards ringing, hard bass drum on the offbeat, cold and elegant, unsettling symmetry. 2:30 loop. |
| `chefe_afogado_mare` | E minor, 88 BPM. A drowned miner wrapped in rusted drainage chains rising from black water. Huge slow chain-drag percussion, water surge swells, drowned bell, low brass-like bowed bass, a sorrowful string line sinking in pitch every phrase. Heavy and grieving. 2:30 loop. |
| `chefe_4` | **Lente F.** Any dark minor key, 112 BPM. Boss in the dust: tremolo guitar stabs with spring reverb, harmonica growl, heavy frame drums, cracked bell, a slow ominous build to a single crushing chord, then restart. 2:30 loop. |
| `chefe_5` | **Lente I + E.** Any dark minor key, 94 BPM. Bone-and-stone war drums, sub drone, wordless low male hum in the bass register (no singing words), a tolling bell every four bars, the sound of something enormous walking. 2:30 loop. |
| `chefe_6` | **Lente D + G.** Any dark minor key, 116 BPM. String quartet pushed to desperation: cello ostinato under high tremolo, a soft bowed-cymbal crescendo that never peaks, one hard drum hit per bar, relentless. 2:30 loop. |
| `chefe_capataz_2` | D minor, 108 BPM. Same foreman Bento Ferraz, second theme, angrier: sledgehammer and anvil trading hits like a work song, rusted chains jangling in rhythm, accordion snarling short chords, viola caipira strummed hard. No words. 2:30 loop. |
| `chefe_guardiao_2` | C minor, 90 BPM. Same Bone Guardian, second theme, slower and more sacred: twelve slow bell strokes, deep wordless male drone of twelve dead miners humming a single note, rib-cage drum, a single long cello line. 2:30 loop. |

---

## 4. LUGARES E CLIMAS: variações das faixas que já existem
Uma trilha cada, loop. Contextos que já têm gancho no `music.js` (titulo, loja, fogueira, fantasma, npc, capela, cemiterio). Os `_2` entram no rodízio.

| Arquivo | Prompt |
|---|---|
| `titulo_2` | **Lente H.** Another take on the title: a music box melody of eight notes that stops one note short every time, huge dark reverb, a low drone rising and falling like a breath, a faint distant bell. 3:00 loop. |
| `titulo_3` | **Lente D.** Title screen as a falling shaft: solo cello long note descending slowly, drips echoing deeper and deeper, wind from far above, the stone reverb enormous. 3:00 loop. |
| `loja_2` | **Lente B.** The Merchant's parlor: waltz in 3/4, 66 BPM, on a slightly detuned upright piano, soft brass lens clinks, tape hiss, warm but with one sour note per phrase. Sad and a little too polite. 2:00 loop. |
| `loja_3` | **Lente A.** The Merchant's parlor, folk version: 3/4, 72 BPM, a wheezing accordion waltz, viola caipira plucked softly, a clock ticking somewhere in the room, cozy but off. 2:00 loop. |
| `fogueira_2` | **Lente A.** Campfire: viola caipira fingerpicking a gentle lament, crackling fire, soft wooden clap, hum of wind outside, 54 BPM. Warm, the only warm place in the mine, but fragile. 2:30 loop. |
| `fogueira_3` | **Lente D.** Campfire at the end of a hard day: solo cello playing a soft slow tune, crackling embers, a distant slow heartbeat of the mine, tender and tired. 2:30 loop. |
| `fantasma_2` | **Lente H.** An echo of a dead player: celesta and music box played backward-feeling, icy glass harmonics, whispering breath textures without words, a half-remembered melody that fades mid-phrase. 2:00 loop. |
| `npc_2` | **Lente J.** Is the stranger human? A single pulsing low note on a modular synth, wax-like violin slides, a muted heartbeat, and a very quiet pleasant melody that is slightly wrong in tuning. 2:00 loop. |
| `capela_2` | **Lente E.** The chapel of the Mouth cult: a huge slow organ pedal, a monotonous cracked bell, a deep wordless male drone, a wet whisper, no melody, sinister and holy. 2:30 loop. |
| `cemiterio_2` | **Lente B.** Graveyard of fallen runs: an upright piano playing a slow lullaby, dry wind, a soft cold string pad, one bell, tender and heartbreaking. 2:30 loop. |

---

## 5. SALAS DE EVENTO: faixas curtas de clima (⚠ ainda sem gancho no código)
Se gostar, eu ligo: cada uma tocaria só enquanto a sala está aberta, abaixando a música da camada. Loop de 1:30 a 2:00.

| Arquivo | Prompt |
|---|---|
| `evento_roleta_coronel` | **Lente F.** The Colonel's revolver table: very quiet tremolo guitar, a slow spinning ratchet sound as rhythm, a single low note, a ticking pocket watch, silence that holds its breath. 1:30 loop. |
| `evento_gas_grisu` | **Lente E.** Firedamp in the gallery: low sub with a slow throb, a canary-cage creak, thin hissing gas texture, a high faint tone that gets slightly higher, deadly calm. 1:30 loop. |
| `evento_mae_ouro` | **Lente D.** The sphere of gold dust: slow solo violin harmonics floating over a low drone, shimmering gold-dust textures, kneeling-in-reverence feeling, beautiful and wrong. 2:00 loop. |
| `evento_mesa_brandt` | **Lente B.** The engineer's workbench: soft upright piano with ticking mechanical clockwork and brass lens clinks, small curious phrases, scientific and lonely. 1:30 loop. |
| `evento_fogueira_falsa` | **Lente H.** The false campfire: a warm fingerpicked viola caipira that is slowly detuning, a crackle that sounds a bit like whispering, smoke-down-the-floor feel, a music box joining wrongly late. 2:00 loop. |
| `evento_fenda_viva` | **Lente C.** The living fissure: slow tar-bubbling percussion, scraping metal, deep breathing sub, a dragging chain, claustrophobic, dripping thick. 1:30 loop. |

---

## 6. STINGERS (⚠ sem gancho; 3 a 8 segundos, tocam UMA vez)
Servem pra dar peso a momentos do jogo. Peça **duração exata** e termine com "cuts off cleanly". Vale gerar 2 variações de cada.

| Arquivo | Duração | Prompt |
|---|---|---|
| `stinger_vitoria` | 5 s | **Win a fight.** A single low viola caipira chord ringing out, a dry bone click, stone reverb tail, relief but not triumph. |
| `stinger_chefe_morto` | 8 s | **Boss defeated.** A deep slow bell stroke, a sustained cello note falling a half step, the cave exhaling, silence at the end. |
| `stinger_descer` | 6 s | **Going deeper.** A downward string glissando, a distant stone thud, a drone swelling then dropping out. |
| `stinger_lente` | 4 s | **The Lens awakens.** A cold glass bowed harmonic rising, a tiny brass lens click, a faint sub heartbeat. |
| `stinger_bau_raro` | 4 s | **Rare find.** A soft music-box phrase of four notes, slightly wrong, with a faint cold echo. |
| `stinger_mentira` | 3 s | **The lie is caught.** A dry detuned string snap and a low thud, stone reverb, instant silence. |
| `stinger_alerta` | 3 s | **Danger near.** A very low pulsing sub, a single high cracked bell, cuts off. |
| `stinger_morte_2` | 15 s | **Death, variation.** Heartbeat slowing and stopping, a solo cello note fading into stone reverb, one drip, silence. |
| `stinger_morte_chefe` | 18 s | **Death by a boss.** One heavy impact, the bell of the boss's theme sounding once, a long low drone dying into silence. |

---

## 7. Ideias que dão mais rodízio (se quiser ir além)
- Gerar **a mesma faixa em 2 lentes** e deixar as duas no rodízio (ex.: `pedra_5` em Lente A e a mesma ideia em Lente D) pra pessoa não perceber o loop.
- Faixas **bem curtas (45–60 s) de "respiro"**, só drone e textura, pra tocar entre uma luta e outra.
- Versão **só percussão** de cada luta (`luta_<camada>_N_perc`) pra usar como camada extra quando a vida estiver baixa (precisa de gancho).

## 8. Checklist depois de gerar
- Ouvir o **começo e o fim** de cada faixa: tem que emendar sem pulo (o `musica.py` já apara silêncio e nivela em -18 LUFS).
- Faixa com **vocal, coro cantando palavras ou melodia fofa** → descartar e regerar.
- Ficou **rápido ou "épico"** demais pra exploração → trocar a lente por B, D ou E.
- Rodar `python3 tools/audio/musica.py` e `python3 tools/pwa.py`, abrir o jogo com `?audiodbg` e deixar 2-3 trocas de faixa pra checar o crossfade.
