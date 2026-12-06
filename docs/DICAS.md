# Todas as dicas do jogo (pra você decidir o que fica)

Marque cada linha: **manter**, **tirar** ou **trocar** (e escreva o texto novo ao lado). Deixe eu tirar do código só o que você riscar. Gerado lendo `js/*.js` (dez/2026).

**Como ler:** `arquivo:linha` é onde o texto está. `${...}` é um valor que o jogo preenche na hora.

## A. Dicas faladas ou narradas (ensinam uma regra, sem parênteses)
- [ ] `js/combat.js:156` Voz, 1ª luta (uma vez na vida): "Uma dica, de graça. Olhe o que ele faz *antes* de agir." + "Quem avança, você desvia. Quem recua, você provoca. Quem debocha... você bate."
- [ ] `js/game.js:370` Voz, na encruzilhada (uma vez na vida): "Vermelho é conflito. Amarelo é comércio. *Provavelmente.*"
- [ ] `js/rooms.js:49` Ao equipar a Lente: "Escolhas com possíveis riscos agora são destacadas em *VERMELHO*."
- [ ] `js/combat.js:539` Cego da Lamparina: "Ele é cego, mas escuta a chama e enxerga o calor do isqueiro. Apagar o fogo vira o jogo."
- [ ] `js/combat.js:540` Espelho Vivo: "Ele não pensa antes de agir: copia exatamente a ação que você usou no turno anterior."
- [ ] `js/combat.js:541` Afogado da Maré: "A água sobe a cada turno. Fique de olho no ar — e tome fôlego antes de afogar."
- [ ] `js/combat.js:542` Sino de Brasa: "Quando o ferro ficar incandescente, bater direto queima. Use esquiva perfeita ou provocação pra rachar o sino."
- [ ] `js/combat.js:543` Colosso de Esporos: "O Colosso é cego e bate forte. O Sininho no ombro guia os golpes — atordoar ajuda; matar o Sininho deixa o gigante em fúria cega."
- [ ] `js/combat.js:536` Carrasco: "Dizem que fugir dele é fácil. *Dizem.*"
- [ ] `js/morcegos.js:13` Morcego (1ª vez na vida): "algo bate asas no escuro: aponte a luz e clique"
- [ ] `js/combat.js` Aviso de pista: "(A Lente treme. Ele está *fingindo*.)" e as falas "Você repetiu demais. Ele percebeu." / "Ele está *aprendendo* você." (o jogo avisa que a IA adaptou)
- [ ] `js/voz.js` Voz que comenta tática ("Os bichos daqui conversam. Todo mundo sabe que você ataca demais.", "Olha como ele se mexe antes de bater.")

## B. Dicas entre parênteses (explicam algo) — 47
- [ ] `js/combat.js:80` ${cap(C.nm)} incha com o seu sangue. (Ela se cura.)
- [ ] `js/combat.js:232` O Espelho Vivo permanece imóvel, guardando a forma. (No 1º turno, ele recua.)
- [ ] `js/combat.js:240` \n(O sino está incandescente! Esquiva perfeita ou provocação pode trincar o ferro.)
- [ ] `js/combat.js:241` \n(A Lente treme. Ele está *fingindo*.)
- [ ] `js/combat.js:434` Você ergue a cabeça pra puxar o ar; as correntes raspam no seu ombro, mas o fôlego volta. (ar 3/3)
- [ ] `js/combat.js:435` Você toma fôlego fundo acima da água preta. A maré recua um palmo. (ar 3/3)
- [ ] `js/combat.js:448` Você corta o Sininho no ombro do gigante! (HP dele: ${n2(C.impHp)})
- [ ] `js/combat.js:534` Você sente que tem algo aqui. Mas a Lente ainda não é afiada o bastante pra ver. (percepção < 3)
- [ ] `js/config.js:37` Soco brutal (x3)
- [ ] `js/encounters.js:40` Você acha uma folha amarelada, dobrada em quatro. (página ${pi + 1}/${DIARY.length})
- [ ] `js/encounters.js:52` Você absorve a memória dele.\n(Eco: na próxima encruzilhada, uma entrada mostra a verdade.)
- [ ] `js/encounters.js:123` Dente de ouro (o barqueiro aceita)
- [ ] `js/encounters.js:124` Vela preta (luz, revela sombras)
- [ ] `js/encounters.js:127` Óleo de isqueiro (luz maior)
- [ ] `js/encounters.js:128` Página do diário (folha velha)
- [ ] `js/encounters.js:150` ${w} (dano ${WEAPONS[w].dmg}${weaponTraits(w) ? ' · ' + weaponTraits(w) : ''})
- [ ] `js/game.js:85` ${intro || 'Você encontra'}: *${w}*! (dano ${a.dmg}${weaponTraits(w) ? ' · ' + weaponTraits(w) : ''})\n"${a.desc || ''}"\nAtual: ${P.weapon} (dano ${n2(cur.dmg + P.wpnBonus)})
- [ ] `js/game.js:362` (Ele disse que lá tinha ${ln}. Não tinha.)
- [ ] `js/game.js:509` (nenhum recado ainda)
- [ ] `js/game.js:513` Arma: ${P.weapon} (dano ${Game.pDmg()})${tr ? '\n' + tr : ''}${extra}\nCurativos: ${P.bag.curativo} · XP: ${n2(P.xp)}${its ? '\nItens: ' + its : ''}${pg ? 
- [ ] `js/qte.js:15` (pointer: coarse)
- [ ] `js/qte.js:16` (orientation: portrait) and (pointer: coarse)
- [ ] `js/rooms.js:60` Lança no pescoço (recusou a Lente)
- [ ] `js/rooms.js:76` Perto das brasas, alguém riscou com carvão:\n"${d.words}"  (tentativa #${d.run})
- [ ] `js/special.js:67` As paredes ficam transparentes por um segundo. Você vê através das entradas.\n(Na próxima encruzilhada, todas mostram a verdade.)
- [ ] `js/special.js:141` O vidro corta seus dedos. O caco fica quente quando a Voz fala.\n(Caco de espelho: embaça quando ela mente. 3 usos)
- [ ] `js/special.js:154` Quase tudo se desfez. Uma página ainda dá pra ler. (página ${i + 1}/${DIARY.length})
- [ ] `js/special.js:228` Você desembarca muito mais fundo. (profundidade ${P.depth})
- [ ] `js/special.js:331` Arma: ${P.weapon} (dano ${Game.pDmg()})\nMelhoria atual: +${n2(P.wpnBonus)}\nSua XP: ${n2(P.xp)}
- [ ] `js/special.js:407` Gosto de ferro e de nada. As feridas fecham todas. (vida cheia)
- [ ] `js/special.js:424` Você bate na pedra muito mais embaixo. Dói. Mas é mais fundo. (profundidade ${P.depth})
- [ ] `js/special.js:443` Quem chama o perigo aprende mais com ele. (XP extra)
- [ ] `js/special.js:523` <svg class="layer-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">${SVG_DEFS}<circle cx="800" cy="400" r="140" fill="#ffd966" opacity=".28" filter="url(#blur20)"/><circle cx="800" cy="400" r="34" fill="#ffe89c" stroke="#c97a16" stroke-width="4" filter="url(#rough)"/></svg>
- [ ] `js/special.js:539` A esfera desliza até uma fenda oculta e abre caminho limpo pra baixo. (profundidade ${P.depth})
- [ ] `js/special.js:543` Você apaga a chama e abaixa a cabeça. A esfera passa por você sem queimar, fechando suas feridas e iluminando os dois próximos caminhos. (Vida cheia + visão por 2 andares)
- [ ] `js/special.js:593` As pinças encaixam o aro direto no osso da órbita. Sua chama parece menor, mas nenhuma criatura consegue mais mentir pra você. (Percepção 4, detecta todo blefe, -luz)
- [ ] `js/story.js:7` Embaça quando a Voz mente. (usos)
- [ ] `js/story.js:53` (A LETRA TREME)
- [ ] `js/story.js:58` (QUASE ILEGÍVEL)
- [ ] `js/throne.js:63` Ele não lembra. Um nome sozinho não basta: falta a história dele. (páginas do diário: ${(Memory.data.pages || []).length}/${DIARY.length})
- [ ] `js/throne.js:102` Você ouviu os mortos (${P.hints} recados) e quebrou o ciclo.\nPor enquanto.
- [ ] `js/visual.js:144` rotate(${rot}deg) scale(.82)
- [ ] `js/visual.js:145` rotate(${rot}deg) scale(1.06)
- [ ] `js/visual.js:168` translate(${24 + s * .25}%, ${30 + b * .35}%) rotate(${-4 + s * .3}deg)
- [ ] `js/visual.js:197` (prefers-reduced-motion: reduce)
- [ ] `js/visual.js:205` translate(${x0 + (x1 - x0) * e}px, ${y0 + (y1 - y0) * e + arc}px) scale(${1.25 - .45 * e})
- [ ] `js/visual.js:210` translate(${x0}px, ${y0}px) scale(1.25)

## C. Parênteses de resultado/número (+3 HP, -1 percepção…) — 69
São o feedback do que mudou. Decidir em bloco: manter tudo, tirar tudo, ou só alguns.
- [ ] `js/ai.js:176` ${cap(C.nm)} guincha e se joga num buraco. Fugiu. (+${n2(C.xp * .5)} XP)
- [ ] `js/ai.js:176` ${cap(C.nm)} dá meia-volta e some na escuridão. Covarde. (+${n2(C.xp * .5)} XP)
- [ ] `js/combat.js:65` scale(1.05) skewX(-2deg)
- [ ] `js/combat.js:81` O olhar dele entra no seu. A Lente escurece. (-1 percepção)
- [ ] `js/combat.js:91` O ferro incandescente queima suas mãos! (-1.2 HP)
- [ ] `js/combat.js:92` Você acerta bem na rachadura do sino! (*3x DANO!*)
- [ ] `js/combat.js:174` ${cap(C.nm)} perde sangue. (-0.35)
- [ ] `js/combat.js:198` A água preta cobre sua boca! Falta ar! (-1.5 HP)
- [ ] `js/combat.js:225` O sino está trincado e aberto! Agora é a hora de bater (3x dano)!
- [ ] `js/combat.js:279` VITÓRIA! (+${C.xp} XP)
- [ ] `js/combat.js:289` Dentro do olho, onde devia ter pupila, uma chave de ferro com um olho gravado. (+chave do olho)
- [ ] `js/combat.js:290` Você arranca um dente ${C.nm.startsWith('a ') ? 'dela' : 'dele'}. Alguém lá embaixo aceita dentes. (+1 dente)
- [ ] `js/combat.js:351` translate(-50%, -50%) scale(${1 + 3.3 * (1 - progress)})
- [ ] `js/combat.js:497` O sino racha com o choque térmico! A brecha está aberta pro golpe (3x dano)!
- [ ] `js/combat.js:515` O sino racha com o próprio badalo! A brecha está aberta pro golpe (3x dano)!
- [ ] `js/encounters.js:2` grayscale(1) brightness(1.7) contrast(3.5) blur(18px) brightness(.55) sepia(.4) hue-rotate(170deg)
- [ ] `js/encounters.js:68` contrast(1.6) saturate(.4) hue-rotate(-25deg) brightness(.8)
- [ ] `js/encounters.js:68` scale(1.08, 1.14) skewX(-3deg)
- [ ] `js/encounters.js:125` Curativo (+3 HP)
- [ ] `js/encounters.js:126` Coração de rato (+2 HP máx)
- [ ] `js/encounters.js:129` Olho de vidro (+1 percepção)
- [ ] `js/eventos.js:42` Um fio de água limpa escorre da pedra. Você bebe com as mãos. (+${h} HP)
- [ ] `js/eventos.js:43` Encostada na parede, uma mochila de mineiro esquecida. Dentro, panos limpos e iodo. (+1 curativo)
- [ ] `js/game.js:523` A vela preta acende com uma chama alta e quieta. Nada se esconde perto dela. (+luz, sombras visíveis)
- [ ] `js/game.js:524` Você quebra o ovo e engole. Gosma quente. Mas o corpo agradece. (+2 HP máx)
- [ ] `js/special.js:65` Gosto de terra e mel. As feridas fecham sozinhas. (+4 HP)
- [ ] `js/special.js:66` Amargo. O estômago vira do avesso. Você vomita algo preto. (-2 HP)
- [ ] `js/special.js:68` Tudo gira. As cores ficam altas demais. Quando passa, a Lente parece mais nítida. (+1 percepção, -1 HP)
- [ ] `js/special.js:101` O poço devolve... um dente. Alguém pediu isso também. (+1 dente)
- [ ] `js/special.js:106` O sangue pinga. A água lá embaixo fica vermelha... e acende. A Lente enxerga mais longe. (+1 percepção)
- [ ] `js/special.js:120` Você corta a palma e deixa escorrer até a tigela encher. Seus braços ficam pesados... e fortes. (+25% dano, -2 HP máx)
- [ ] `js/special.js:195` Você arranca um pedaço. Ele pulsa na sua mão. (+1 cogumelo pálido)
- [ ] `js/special.js:236` Pesado e quente. Lá longe, no escuro, alguma coisa grande para de se mexer. E escuta.\n(+1 ovo de aranha)
- [ ] `js/special.js:239` Gosma e casca. Os filhotes guincham. (+0.5 XP)
- [ ] `js/special.js:251` Clique. Uma ponta sai da parede e rasga seu braço. (-1.5 HP)
- [ ] `js/special.js:252` Clique-clique-clique. Pontas por todo lado. Você passa, mas não inteiro. (-2.5 HP)
- [ ] `js/special.js:270` ${a} e ${b}. Par! (+${n2(bet)} XP)
- [ ] `js/special.js:272` ${a} e ${b}. ${(a + b) % 2 ? 'Ímpar.' : 'Par... mas o esqueleto vira um dos dados com o dedo.'} (-${n2(bet)} XP)
- [ ] `js/special.js:296` Na mochila: um curativo e dois dentes de ouro, arrancados de alguém. (+1 curativo, +2 dentes)
- [ ] `js/special.js:297` Na mochila: só uma vela de cera preta. (+1 vela)
- [ ] `js/special.js:322` Só pano e osso. Você pega os panos. (+1 curativo)
- [ ] `js/special.js:349` Você ajoelha. As palavras saem sozinhas, numa língua que você não conhece. O corpo esquenta. (+3 HP)
- [ ] `js/special.js:354` Você chuta as velas e risca um X na boca de pedra. A Lente queima... e enxerga mais. (+1 percepção)
- [ ] `js/special.js:357` Cera preta, pavio de cabelo. Acende fácil. (+1 vela)
- [ ] `js/special.js:368` Você dorme. Sem sonhos. Pela primeira vez, sem a voz. (+${h} HP)
- [ ] `js/special.js:369` Uma lata com panos e iodo. (+1 curativo)
- [ ] `js/special.js:404` Você lava o sangue do rosto. Melhora um pouco. (+1 HP)
- [ ] `js/special.js:408` Mas a Lente embaça. Algo ficou turvo. (-1 percepção)
- [ ] `js/special.js:409` Mas algo frio fica no seu peito. Uma maldição pequena. (-1 HP máx)
- [ ] `js/special.js:473` Clique. Câmara vazia. Suas mãos param de tremer. (+1.2 XP)
- [ ] `js/special.js:477` ESTRÔNDOR! O tiro rasga seu ombro e ecoa pela galeria inteira. (-3 HP)
- [ ] `js/special.js:489` Clique. Vazio. O maxilar do esqueleto parece rir de você. (-0.4 XP)
- [ ] `js/special.js:494` Todas as balas reais já saíram. Você guarda a pólvora que sobrou. (+1 XP)
- [ ] `js/special.js:511` Você puxa um punhado do escuro: dois dentes de ouro e um curativo intacto! (+2 dentes, +1 curativo)
- [ ] `js/special.js:515` Algo se fecha e rasga seus dedos lá dentro! (-${dmg} HP) Mas você sentiu metal mais fundo...
- [ ] `js/special.js:563` Passo por passo, você sai do bolsão de gás sem uma faísca. (+0.6 XP)
- [ ] `js/special.js:567` O grisu explode num clarão azul! O calor derruba você contra a rocha. (-2.5 HP)
- [ ] `js/special.js:571` Você dispara antes do gás pegar fogo e ainda agarra um estojo caído na saída! (+1 curativo, +0.8 XP)
- [ ] `js/special.js:576` Você apaga o fogo e segue apenas o risco violeta da Lente. Passa limpo e encontra um curativo intacto junto à gaiola. (+0.9 XP, +1 curativo)
- [ ] `js/special.js:597` Você banha a arma na mistura química de Brandt com o próprio sangue. (+35% dano, -2 HP máx)
- [ ] `js/special.js:601` Você limpa o vidro nos panos de cera. A névoa pesada da mina sai dos ombros. (+1 percepção, maldições limpas)
- [ ] `js/special.js:607` hue-rotate(180deg) brightness(.85) contrast(1.12)
- [ ] `js/special.js:618` Dessa vez não havia ninguém. Você descansa junto às brasas frias. (+${h} HP)
- [ ] `js/special.js:620` Quando você fecha os olhos, dedos gelados agarram seu tornozelo! (-1.5 HP)
- [ ] `js/special.js:633` Você guarda uma brasa estranha numa lata furada. A chama quase não aquece, mas clareia muito longe. (+luz permanente)
- [ ] `js/throne.js:11` O calor volta pros dedos. (+${h} HP)
- [ ] `js/visual.js:155` translate(28%,34%) rotate(14deg)
- [ ] `js/visual.js:157` translate(-4%,-3%) rotate(-8deg) scale(1.04)
- [ ] `js/visual.js:158` translate(20%,40%) rotate(10deg)

## D. Botões com custo ou risco escrito — 21
Ex.: `[ Jogar sangue (-2 HP) ]`: mostram o risco *antes* de escolher.
- [ ] `js/combat.js:250` [F] Tomar fôlego (ar: ${C.air}/3)
- [ ] `js/combat.js:559` [1] Sua vida (ouvir batimentos)
- [ ] `js/combat.js:564` [3] Vida do inimigo (percepção)
- [ ] `js/combat.js:565` [4] Dano do inimigo (baixar a guarda)
- [ ] `js/game.js:515` [ Usar curativo (+3 HP) ]
- [ ] `js/special.js:92` [ Jogar experiência (0.6 XP) ]
- [ ] `js/special.js:93` [ Jogar sangue (-2 HP) ]
- [ ] `js/special.js:167` [ Forçar a gaiola (-1.5 HP) ]
- [ ] `js/special.js:247` [ Correr (+0.6 XP) ]
- [ ] `js/special.js:334` [ Consertar (${P.wpnUses}/${a.uses} golpes) — 0.4 XP ]
- [ ] `js/special.js:367` [ Descansar (seguro) ]
- [ ] `js/special.js:416` [ Atravessar com cuidado (−0.3 XP de tempo) ]
- [ ] `js/special.js:456` [ Puxar o gatilho em você (+1.2 XP se vazio) ]
- [ ] `js/special.js:505` [ Enfiar a mão (${Math.round(winChance * 100)}% chance · risco -${dmg} HP) ]
- [ ] `js/special.js:528` [ Pedir o ouro (arma lendária, mas a mina cobra) ]
- [ ] `js/special.js:529` [ Pedir passagem (+2 profundidades ileso) ]
- [ ] `js/special.js:585` [ Cravar o foco no osso (Percepção 4 + vê todo blefe · -luz) ]
- [ ] `js/special.js:586` [ Temperar arma no sangue (+35% dano · -2 HP máx) ]
- [ ] `js/special.js:587` [ Polir a Lente (1.2 XP: limpa maldições +1 percepção) ]
- [ ] `js/special.js:612` [ Roubar uma brasa (+luz permanente) ]
- [ ] `js/throne.js:10` [ Aquecer as mãos (+30% HP) ]

## E. Mecânicas SEM nenhuma dica hoje
Pensar se alguma merece aparecer no tutorial (você escreve o texto, eu coloco).
- [ ] **Brecha / QTE** (toque no ponto fraco): nenhuma explicação.
- [ ] **Anel da esquiva perfeita**: não explica que dá contra-ataque.
- [ ] **Ataque Imprevisível** (3 provocações): só o botão aparece, sem dizer como carregar.
- [ ] **STATUS** [4]: não diz o que cada opção custa/gasta (dano ao socar a pedra, etc.).
- [ ] **Percepção** (olhinhos no HUD): o que ela faz não é explicado.
- [ ] **Luz do isqueiro / mouse como luz**: só o README explica; a tela não.
- [ ] **Fugir** [5]: chance e consequência não aparecem.
- [ ] **Curativo** [6]: +3 HP não aparece no botão da luta.
- [ ] **Armas**: traços (`sangra`, `rápida`, `defensiva`...) aparecem, mas "dano 0.9" sem comparar com a atual.
- [ ] **Salvar / CONTINUAR / morte apaga a run**: dito só no menu.
- [ ] **Raridade** (raro/lendário ★): sem legenda de afixos.
- [ ] **Entradas da encruzilhada** (nomes como Costelas, Teias): não dizem o que há dentro (de propósito?).
- [ ] **Caco de espelho, dados, dente, ovo, vela** na mochila: só a descrição curta do item.
