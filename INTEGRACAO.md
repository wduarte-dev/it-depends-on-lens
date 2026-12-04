# Plano de integração dos sprites

> **Status (dez/2026):** §1, §2, §3 e §4 integrados. Salas em `js/special.js`, história em `js/story.js`. Ainda faltam só os sprites marcados como "faltam" (cat_sarcofago, cat_buraco, cat_capela, fun_garganta e os GFX extras): o código já procura por eles e usa sozinho quando aparecerem em `img/`.

Sprites ficam em `img/`. Todos entram sozinhos pelo `SPRITE_LIST`/`SPRITE_EXTRA` de `js/visual.js`.

## Já integrados [ok]
`rato*`, `fogueira`, `bau`, `bau_aberto`, `caverna_bifurcacao`, `caverna_0/1/2`, `caverna_maos/poco/porta/altar`, `fantasma*`, `npc*`, `mercador`, `trono`, `trono_homem`, `sala_vazia`, `isqueiro`, `lanca`, `morte`, `titulo`, `itens`, `final_eco/silencio/nome`, `goblin_*`, `morcego_*`, `orc_*`, `ratazana_*` (4 poses cada).

## 1. Encruzilhada por painéis (`entrada_*`, `cat_*`, `fun_*`)
Painéis verticais com a entrada no centro e o chão a 72% da altura.
- Montar 2 a 4 painéis lado a lado na `#scene-cross`, com `mask-image: linear-gradient(to right, transparent, #000 14%, #000 86%, transparent)` e leve sobreposição.
- Hotspot de cada painel: x 20–80%, y 22–74% do painel.
- Brilho por código: radial no centro (x 50%, y 48%) com `mix-blend-mode: screen`, nas cores vermelho, amarelo e eco azul.
- Normalizar brilho: `filter: brightness(.85) contrast(1.08)` (`entrada_boca` e `entrada_olhos` são mais claros).
- **Camadas por profundidade:**
  - **1–3:** `entrada_*`, 16 tipos.
  - **4–6:** mistura `entrada_*` com `cat_ossario`, `cat_tumba` e `cat_grade`.
  - **6–7:** `fun_cogumelos`, `fun_casulo`, `fun_lago`, `fun_raiz` e `fun_esporos`.
  - **Ainda faltam:** `cat_sarcofago`, `cat_buraco`, `cat_capela` e `fun_garganta`.
- `ENT_INFO` precisa de label/desc pros tipos novos: costelas, grade, rosto, desabada, agua, ossario, tumba, cogumelos, casulo, lago, raiz, esporos.

## 2. Inimigos novos (só a pose idle: animar por código)
Arquivo `nome_idle.jpg`. O `spriteFiles()` já cai pro idle nas outras poses. Falta:
- **Animação por código** no `setPose`. **Ataque:** zoom 1.18 + tremida + `gfx_garras`/`gfx_impacto` por cima. **Esquiva:** translateX ±10% + blur(2px) + opacidade .6. **Provocação:** rotação ±2° em loop curto. **Dano no inimigo:** `gfx_sangue_*` em `multiply` sobre o sprite + flash branco. **Morte:** dessaturar + afundar + `gfx_ossos`/`gfx_poeira`.
- Stats sugeridos (`CFG.enemies`):

| chave | nome | hp | arma (dano) | xp | firstMove | minDepth | nota |
|---|---|---|---|---|---|---|---|
| aranha | Aranha da caverna | 4 | Presas (1.6) | 1.0 | .25 | 3 | |
| verme | Verme cego | 6 | Anéis de dentes (1.3) | 1.0 | .05 | 3 | |
| cao | Cão sem pele | 3.5 | Mordida fraca (1.96) | .9 | .4 | 2 | rápido |
| esqueleto | Esqueleto | 5 | Espada lascada (1.2) | 1.2 | .15 | 4 | |
| mineiro | Mineiro dos Doze | 5 | Picareta (1.5) | 1.2 | .1 | 4 | fala o nome Elias às vezes |
| sanguessuga | Sanguessuga | 4 | Sucção (0.9) | .8 | .1 | 3 | cura 0.5 ao acertar |
| toupeira | Homem-toupeira | 6 | Garras (1.4) | 1.3 | .1 | 4 | |
| sapo | Sapo albino | 7 | Língua (1.1) | 1.2 | .3 | 5 | |
| limo | Limo de piche | 8 | Ácido (0.8) | 1.4 | 0 | 5 | resiste a soco |
| cultista | Cultista da Boca | 5 | Adaga curva (1.5) | 1.4 | .2 | 5 | fala da Voz como deus |
| centopeia | Centopeia | 5 | Pinças (1.7) | 1.4 | .3 | 6 | |
| carnical | Carniçal | 6 | Garras (1.8) | 1.6 | .3 | 6 | |
| sombra | Sombra | 4 | Toque frio (1.5) | 1.5 | .35 | 5 | invisível sem percepção ≥3 |
| afogado | Afogado | 6 | Abraço (1.4) | 1.3 | .05 | 5 | camada fungo |
| olho | Olho | 3 | Olhar (1.2) | 1.2 | .4 | 6 | rouba 1 percepção |
| imitador | Imitador | 6 | Boca vertical (2.0) | 1.8 | .2 | — | só quando você mata/ajuda o NPC errado |
| lagarto | Lagarto cego | 7 | Mordida (1.6) | 1.5 | .2 | 6 | |
| bispo | Bispo da Boca | 7 | Incensário (1.4) | 2.0 | .15 | 6 | sermão da Voz |
| enxame | Enxame | 5 | Mil mordidas (1.0) | 1.4 | .45 | 5 | |
| caranguejo | Caranguejo de ossos | 8 | Pinça (1.6) | 1.8 | .05 | 6 | |
| faminto | Faminto | 10 | Soco brutal (0.65×3) | 2.2 | 0 | 6 | |
| rainha_aranha | Rainha-Aranha (mini-chefe) | 12 | Veneno (2.2) | 3.0 | .25 | 7 | |
| capataz | Capataz Bento Ferraz (mini-chefe) | 12 | Marreta (2.6) | 3.0 | .05 | 7 | um dos Doze |
| guardiao | Guardião de Ossos (CHEFE) | 16 | Lança de fêmures (3.0) | 4.0 | .1 | 8 | obrigatório antes do trono |
| eco_faminto | Eco Faminto (CHEFE) | 14 | Muitas mãos (2.4) | 4.0 | .2 | — | aparece com ≥3 mortes salvas; feito dos teus ecos |

## 3. Salas novas (mecânicas)
| sprite | sala | mecânica |
|---|---|---|
| sala_poco_desejos | Poço dos desejos | Jogar XP: chance de item raro; jogar sangue (−2 HP): +1 percepção |
| sala_altar | Altar | Sacrificar 2 HP máx → +25% dano permanente. A Voz aprova (+obediência) |
| sala_espelho | Espelho | Mostra a "verdade": revela obediência, mentiras pegas e quantos ecos você tem |
| sala_diario | Diário de Elias | Dá a próxima página (1→2→3). As 3 páginas destravam o final O Nome |
| sala_cela | Prisioneiro | Libertar (custa HP, ganha aliado/pista) ou deixar. Pode ser imitador |
| sala_cogumelos | Cogumelos | Comer: efeito aleatório (cura, veneno, visão = revela as entradas da próxima encruzilhada) |
| sala_estatua | Estátua | Pagar XP pela verdade sobre a próxima encruzilhada |
| sala_rio | Barqueiro | Pagar (dente/XP) pra pular 2 profundidades |
| sala_ninho | Ninho | Pegar ovo (item) ou destruir; pegar pode chamar a Rainha-Aranha depois |
| sala_armadilha | Armadilha | Teste: atravessar devagar (chance de dano baixa) ou correr (chance alta, mas ganha tempo/XP) |
| sala_jogo | Mesa dos esqueletos | Apostar XP nos dados de osso (dobra ou perde) |
| sala_cadaver | Cadáver | Saquear (item/arma) ou não; 30% o corpo é um eco que acorda |
| bau_mimico | Baú mímico | Parece baú normal. Abrir → luta contra mímico (usar sprite como inimigo) |
| sala_cemiterio | Cemitério | Lápides com os nomes das tuas runs mortas (`Memory.deaths`), escritos por código |
| sala_forja | Forja | Melhorar arma (+0.2 dano) por XP |
| sala_capela | Capela da Boca | Rezar = +obediência e cura; profanar = Voz furiosa, mas +percepção |
| sala_acampamento | Acampamento | Descanso seguro + recado de outro sobrevivente (lore) |
| sala_saida_falsa | Saída falsa | Na prof. 4 a Voz oferece "subir". Aceitar = final secreto A Saída (loop pro título) |
| sala_porta_selada | Porta selada | Precisa da chave do olho (itens_2) → atalho pra câmara do trono / segredo |
| sala_fonte | Fonte | Beber água preta: cura total, mas −1 percepção ou +1 maldição |
| sala_ponte | Ponte | Atravessar: chance de queda (dano) |
| sala_sino | Sino | Tocar: chama um inimigo de propósito (XP) ou um eco |

## 4. História
- `elias_queda`, `elias_idolo`, `elias_trono`, `elias_voz`: flashbacks exibidos ao achar cada página / no final O Nome.
- `pagina_1/2/3`: modal com papel de fundo e texto do diário por cima (ver HISTORIA.md).
- `itens_2`: 2ª folha de ícones (dados, dente, caco de espelho, página, cogumelo, chave do olho, ovo, vela).
- Final secreto A Saída e pós-créditos do O Nome (ver HISTORIA.md §5).

## 5. GFX (overlays)
Fundo branco → `mix-blend-mode: multiply`; fundo preto → `screen`.
- Recebidos: `gfx_impacto` (branco), `gfx_garras` (branco), `gfx_sangue_2` (branco), `gfx_faiscas` (preto), `gfx_poeira` (preto).
- Faltam: sangue_1/3, rachadura, tinta, maos, fumaca, nevoa, olhos, rosto, lente, chama, ossos.
