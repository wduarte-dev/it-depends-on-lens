# Rumo à publicação (dez/2026)

> Levantamento feito lendo o repo. **O git não guarda de quem foi a ideia**, então a divisão abaixo é por evidência (docs, comentários, mensagens de commit). Onde não tem evidência, está marcado "provável". Wellington: risca o que estiver errado.

Legenda: ✅ decisão sua (evidência) · 🟡 provável sua (veio do protótipo em Python) · 🤖 minha, sem registro de aprovação · ❓ não dá pra saber

## 1. Quem decidiu o quê

### 1.1 Mecânica e sistemas
| Item | Quem | Evidência |
|---|---|---|
| Combate (1 esquiva · 2 provoca · 3 ataca, pista ambígua, carga do imprevisível, `reaction`, `firstMove`) | 🟡 | `config.js` cita `new_combat_model.py`, `enemy.py`, `dialogues.py` |
| Rato, morcego, ratazana, goblin, orc, armas dos bichos, fogueira (`campfire.py`) | 🟡 | comentários em `config.js` |
| Lente probabilística + percepção + brilho falso | 🟡 | commit "Protótipo v3" |
| Voz que mente a partir de certa profundidade | 🟡 | commit "falas do story.py … mentiras da Voz" |
| Esquiva "o escuro engole" (opção C) | ✅ | CHECKLIST "aprovada" |
| QTE brecha; QTE barra/martelar removidos | ✅ | CHECKLIST + treino que você testou no PC/cel |
| Esquiva estilo Sans; anel de esquiva | ✅ | CHECKLIST |
| IA entre runs (Voz estratégica, bichos que lembram) | ✅ | commit "Plano das IAs aprovado" |
| Nêmesis desligada | ✅ | commit "Nêmesis desligada" |
| Nêmesis invertida (só no roguelite) | ✅ | CHECKLIST |
| Run de 21 profundidades, rota sorteada, 4–20 por bioma | ✅ | CHECKLIST "expansão" |
| Biomas visuais + partículas | ✅ | CHECKLIST "aprovado pelo dono" |
| Fantasma em silhueta (só "O MINERADOR" mostra rosto) | ✅ | CHECKLIST |
| Música não troca no meio da luta | ✅ | CHECKLIST |
| Rato selvagem mantém as 4 poses; guardião/ratazana só idle | ✅ | CHECKLIST |
| Licença "todos os direitos reservados, pode divulgar" | ✅ | commit 85a6c93 |
| 3 slots de save, CONTINUAR na encruzilhada, morte apaga a run | ❓ | sem registro de pedido |
| Raridade de armas (afixos, lendário ★), 40+ armas com traço | 🤖 | commit "Arsenal com raridade" |
| 22 salas especiais originais (poço, altar, forja…) | 🤖 | plano em `INTEGRACAO.md` |
| 6 eventos dinâmicos (roleta, gás, fenda…), 5 lutas especiais | ❓ | "Pesquisar no Google" é regra sua, mas o conteúdo foi escolha minha |
| Carrasco (caçado), emboscada, mercador despista | ❓ | |
| Eventos aleatórios bons/ruins, alavanca escondida | 🤖 | commit 1ca9526 |
| Responder a Voz ("Cala a boca", "Valeu"…) | 🤖 | `IA.md` |
| Gênero pelo nome (IBGE), "A VOZ TE TRATA" | ❓ | |
| Começo variado (lente no baú, no rato, no eco…) | ❓ | |
| Resumo da run, recorde, selo salvo | 🤖 | commit 035e00c |

### 1.2 História (`HISTORIA.md`)
| Item | Quem |
|---|---|
| Voz guia, Lente, rato, "Bem-vindo novamente ao jogo", missão da lente, ameaça "eu acabarei com a sua vida", trono de ossos, Guardião, mortos que dizem "escolha os piores caminhos" | 🟡 vieram do `story.py` |
| 3 finais iniciais (Eco, Silêncio, Nome) | 🟡 commit "3 finais" |
| **Elias Vidal, lanterneiro, 1897**, Mina de São Lázaro, Serra do Ferrete | 🤖 (`manName` tem "troque à vontade") |
| Coronel Afonso Taveira, **Aurélio Brandt** (mercador = quem fez a Lente) | 🤖 |
| **Os Doze**, Capataz Bento Ferraz, "o desabamento do Nível 9" | 🤖 |
| **O Ídolo** (coroa), maldição que só passa por vontade própria, a Lente e o Ídolo do mesmo veio | 🤖 |
| "Eu digo 'novamente' pra todos. No escuro, vocês têm a mesma cara." | 🤖 |
| Congregação da Boca, Bispo, capela, cultistas | 🤖 |
| Imitadores (cera de vela), Barqueiro, **A Coisa no Ídolo** (gancho) | 🤖 |
| Finais **A Saída** (loop) e pós-créditos "a voz que não é a de Elias" | 🤖 |
| Diário em 10 páginas, riscos nas paredes, cemitério | 🤖 |
| Pontas abertas de propósito (Coisa, Silêncio = liberdade ou solidão, quem acendeu a 1ª fogueira) | 🤖 |

**Risco:** o miolo da história (Elias, Ídolo, Doze, Brandt) é todo meu. Se você quer assinar a obra, vale decidir o que fica.

### 1.3 Arte e som
Sprites, prompts, músicas e SFX: você gera/aprova (regra "visual: sempre mostrar e pedir opinião"). Eu escolho **nomes, quais bichos/salas existem e o que cada um faz**.

## 2. Furos de documentação
- `HISTORIA.md` está velho: fala em trono na prof. 8, 3 páginas, 4 finais. Hoje: prof. 21, 10 páginas, 5 finais.
- `README.md`: "22 salas, 30 inimigos"; hoje são ~31 salas e 36 inimigos.
- `INTEGRACAO.md` lista sprites que "faltam" (`cat_sarcofago`, `cat_buraco`, `cat_capela`, `fun_garganta`).

## 3. Mecânicas que faltam (candidatas)
1. **Mochila de verdade.** Hoje é só um contador de curativos + itens soltos. Sem limite, sem escolha, sem peso. Curativo é sempre +3 HP.
2. **Progressão entre runs** (hoje só a Voz e os bichos lembram; você não fica mais forte). É pré-requisito da nêmesis invertida.
3. **Sumidouro de XP.** XP serve pra loja/forja/poço; checar se vira dinheiro sobrando.
4. **Dificuldade selecionável** ou ajuste dinâmico explícito.
5. **Tutorial/1ª run**: hoje só existe uma "dica de combate".
6. **Conquistas / galeria de finais, bestiário** (dá motivo pra rejogar).
7. **Acessibilidade**: tamanho de texto, reduzir tremor/flash, daltonismo da Lente (vermelho/amarelo!).

## 4. Balanceamento (simulação `tools/balance.js 0.8`, jogador que lê bem)
- Bichos comuns: 93–100% de vitória, perdendo 2–4 HP. Fácil.
- Chefes e lutas especiais: 57–81%. **Sino de Brasa 57%** é o mais duro. Carrasco, Afogado da Maré, Cego da Lamparina, Rainha e Capataz ≈ 72–79%.
- **Orc 75% na prof. 9** é mais duro que muito chefe.
- Ratazana 74% com Soco na prof. 3 (pico injusto cedo).
- O simulador luta **uma luta isolada**. Não mede **desgaste da run inteira** (21 profundidades, 12 HP, curativo +3, fogueira 10–50%). Isso é o que realmente decide se o jogo é justo.
- `weaponFor()` do simulador está desatualizado (assume arma fixa por profundidade; o jogo dá raridade e drops).
### 4.1 Run completa (`node tools/robo/run_stats.js --runs=60 --skill=0.8`)
Joga o jogo real em turbo, 60 runs em paralelo (~80 s). Resultado (bot que lê a pista com 60/80/95% de acerto):
- **0% das runs chegam ao trono** em qualquer habilidade. Maior profundidade vista: 17.
- **~50% das mortes ficam entre as profundidades 3 e 5**, 30% entre 6 e 8.
- **Capataz Bento Ferraz no 1º portão de bioma (prof. 3-4) mata 52–60%** das vezes, e a habilidade quase não muda isso (95% de acerto: 52%). Causa: `BIOME_BOSS.pedra` sorteia o capataz (9 HP, marreta 2.6) contra o jogador de Soco; o chefe não escala com a profundidade.
- Afogado da Maré (prof. 7) ≈ 45%, Colosso e Espelho Vivo também altos. Cego da Lamparina era 58% mas era erro do bot (acendia o isqueiro à toa); com a regra certa fica em 10–28%.
- Limites do bot: não usa loja/forja com inteligência e acerta QTE sempre. Número absoluto não vale, a **comparação antes/depois de cada ajuste** vale.

**Calibração com humano (run completa do dono, `runs/completas/`):** venceu as 8 lutas da run e terminou o trono vivo com 29,5/36 HP. O bot não compra na loja, e **a loja é o motor da facilidade**: "Coração de rato" custa 0,8 XP e dá +2 HP máx permanente, sem limite e sem custo crescente; os 25 XP da run viraram +24 HP máx (12 → 36). Só 8 lutas em 21 profundidades (a run é feita de salas e eventos). Pra o simulador valer, o bot precisa comprar.

Ajustes propostos (aguardando OK): (1) chefe do 1º portão = só os fracos (Cego, Rato Rei...), Capataz vira chefe de catacumba/prof. ≥6; (2) escalar HP/dano de chefe pela profundidade; (3) mais cura (fogueira/curativo) no meio da run; (4) rever Afogado da Maré.

## 5. Antes de publicar (checklist)
- [ ] Decidir a história (seção 1.2) e atualizar `HISTORIA.md`.
- [ ] Mochila + balanceamento da run inteira.
- [ ] Acessibilidade e tutorial.
- [ ] Sprites que faltam / limpar arquivos órfãos (`assets.json`, `sw.js`).
- [ ] Teste real em celular (iPhone e Android): áudio, offline, save, QTE.
- [ ] `node tools/robo/geral.js` limpo.
- [ ] Nome, ícone, tela de título final, créditos (ElevenLabs, IBGE, ferramentas de IA: conferir termos de cada serviço pra uso comercial).
- [ ] Onde publicar (itch.io, site próprio, Play Store via PWA/TWA) e se é grátis.
