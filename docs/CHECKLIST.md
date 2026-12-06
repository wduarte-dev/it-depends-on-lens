# Checklist (pedidos do dono — não esquecer)

> Ler isto no começo de todo chat novo. Atualizar a cada pedido.

## Regras permanentes
- Preferir a solução esperta/simples ("gambiarra" bem pensada) a caçar tecnologia nova. Ex.: esquiva que escurece o cenário pra disfarçar o fundo remendado.
- VISUAL: sempre mostrar (imagem/vídeo de preview) e pedir a opinião do dono antes de integrar ou seguir. Olhar humano é superior.
- Tudo que ficar ambíguo: PERGUNTAR antes de fazer (AskUserQuestion, recomendado primeiro). Não fazer o que não foi pedido.
- Sprite específico não se generaliza: antes de usar num contexto (ex.: "menina"), conferir se o sprite bate (sexo, idade, situação).
- Bicho novo: mandar os prompts já com idle + ataque + desvio + provocação, no mesmo bloco (um bloco de imagem, um de música).
- Analisar sprite novo lado a lado com os irmãos antes de integrar; apagar o que foi substituído.
- Música de luta/chefe: alterna ENTRE batalhas, nunca troca dentro da mesma batalha (feito em `Mus.mk(ctx, same)`).
- Pesquisar no Google quando ajudar (ideias de eventos, lutas, biomas).
- Editar por trecho; não reescrever arquivo inteiro.
- Avisar quando o chat ficar pesado, com resumo pra colar no novo.

## Feito em 04/dez (pós v1.0)
- [x] Guardião e ratazana: só idle (poses apagadas). Rato selvagem MANTÉM as poses (dono decidiu).
- [x] Sprite antigo piscando ao trocar: `setSrc()` (core.js) esconde a imagem até a nova carregar.
- [x] Esquiva do inimigo estilo Sans: o sprite escorrega pro lado, nítido, e volta (`Combat.sansDodge`).
- [x] QTEs variados (`js/qte.js`): alvo que pula, barra de precisão, martelar (agarrão). Ataque x esquiva dele usa QTE (não é mais só clicar nele).
- [x] Precisão por bicho/chefe e sorteada a cada luta (`QTE.prec`): anel da esquiva bem mais apertado (piso 90 ms), zona da barra encolhe, alvo some mais rápido (piso 420 ms).
- [x] Fantasmas que não batem com o sprite (velho mineiro) viram silhueta, com pista de quem é ("Gritos de uma menina ecoam..."). Só "O MINERADOR" mostra o rosto.
- [x] Música de luta não troca mais no meio da batalha.

## Em andamento
- [x] Esquiva refeita: bicho separado do fundo (26 bichos, skill `separar-sprite`); na esquiva o bicho fica transparente e o escuro engole o cenário (opção C, aprovada).
- [x] QTE "brecha" no clima do jogo (brilho de vela + traço de nanquim, em cima do corpo do bicho). Aguardando aprovação no vídeo.
- [x] Removidos QTE barra e martelar. Anel da esquiva do jogador mantido.

## Expansão v1.1 (em andamento)
- [x] **Run 21 profundidades** (`CFG.throneDepth = 21`) com rota roguelike sorteada por run em `js/biomes.js` (Pedra 1–3, 3–4 biomas sorteados entre 4–20, Trono na 21).
- [x] **Biomas com visual + partículas por código** (cores só na arte sem afetar brilhos da Lente, partículas de esporos/chuva+ondulação/runas/brasas/cinzas, banner de entrada, seletor no DEV, música e ambiente ligados com fallback): **aprovado pelo dono**; bonecos SVG provisórios somem assim que entrarem os sprites.
- [x] **Ritmo anti-seca de eventos**: eventos ativos desde prof. 2, eventos físicos funcionam mesmo sem a Lente, e após 2+ salas sem evento a próxima encruzilhada garante evento.
- [x] **6 eventos dinâmicos novos** (`roleta_coronel`, `fenda_viva`, `mae_ouro`, `gas_grisu`, `mesa_brandt`, `fogueira_falsa`) + prompts de sala em `docs/PROMPTS.md`.
- [x] **5 lutas diferentes** (`cego_lamparina`, `espelho_vivo`, `afogado_mare`, `gigante_fungo`, `sino_brasa`) + prompts (4 poses cada + músicas) enviados em bloco copiável.
- [x] **Assets da expansão v1.1 integrados em `wip/v1.1-expansao`**: 5 bichos novos (4 poses cada, 20 `.jpg`), 6 salas novas, 10 painéis novos (36 sprites em `img/` + ajuste em `Combat.BODY`) e 17 músicas novas niveladas em `mus/` + `mus/index.json` + `assets.json` (440 arquivos).
- [x] **Áudio v1.1 completo integrado**: 3 ambientes (`amb_inundado` ElevenLabs + `amb_magico` e `amb_infernal` Flow Music) e 2 SFX (`clique`, `explosao` ElevenLabs) em `sfx/*.ogg` + `.mp3` (104 arquivos em `sfx/`), ligados em `SFX.ambAvail` (7 biomas) / `SFX.files` / `js/special.js`, `assets.json` (`450` arquivos) e `sw.js`/`js/pwa.js` em `v1.1` com `js/biomes.js` no cache offline — expansão v1.1 pronta e mesclada na `main`.
- [ ] **Pendente futuro (opcional)**: script Python antigo dos ícones nos botões quando o dono mandar.

## Rumo à publicação (dez/2026) — ver `docs/PUBLICACAO.md`
- [ ] **HISTÓRIA (dono vai escrever, leva uns dias):** o miolo atual (Elias, Ídolo, Doze, Brandt, A Coisa, diário, A Saída) é de autoria do Claude. Claude NÃO mexe em texto de história. Quando o dono pedir: mandar uma ficha por item da seção 1.2 (manter / trocar / cortar) e ele escreve em cima.
- [ ] Balanceamento: `node tools/robo/run_stats.js` (0% chegam ao trono; Capataz no 1º portão mata ~55%). Aguardando debug do dono (jogar 2-3 runs com `?dev`, SALVAR DEBUG) antes de ajustar.
- [ ] Mochila: slots clássicos, usar itens na luta, consumíveis novos, bolsos extras como upgrade (propor lista de itens antes).
- [x] **Coração de rato: +0,4 XP a cada compra na run** (decisão do dono, v1.2.10; `P.hearts`). Morcegos aprovados pelo dono.
- [ ] Meta-progresso/nêmesis invertida: decidir depois do simulador.
- **`runs/`**: debugs mandados pelo dono (trilha de como humanos jogam), com índice em `runs/README.md`. Todo `.json` novo vai pra lá e ganha uma linha no índice.
- Dono ajuda com sprites, música (API ElevenLabs), debug e testes rápidos no PC/celular: Claude pode pedir sem cerimônia.

## Morcegos no escuro (v1.2.9, `js/morcegos.js`) — feito, aguardando teste do dono
- Chance de 18% por encruzilhada (prof. ≥ 2, nunca no portão de chefe). 1 morcego até a prof. 6, depois 1-2, depois 1-3.
- Pendurados no teto, só o rosto (olhos) fraco no escuro. Luz do isqueiro em cima: contornado, 3 s pra clicar (some). Sem luz: ~5 s e ele voa (-1 HP). Luz e nada: ataca igual.
- Roda em segundo plano: diálogo não trava o clique. Clique só vale com o morcego iluminado (no celular o toque leva a luz junto).
- Raio de "luz em cima" cresce com a lanterna (liga com percepção). 1ª vez da vida: 8 s e uma dica na tela.
- **Sprite:** dono faz `img/morcego_noite.webp` (transparente, paradinho no ar, asas levantadas); sem o arquivo desenha por código (placeholder SVG).
- Números pra balancear depois: `Bats.CFG` (chance, hideMs, litMs, dmg).

## Ideias pro futuro (NÃO fazer agora)
- **Nêmesis invertida (quando o jogo virar ROGUELITE, com progresso que fica entre runs):** hoje a nêmesis está desligada (`AI.NEMESIS = false`, morrer pro bicho não deixa ele mais forte). Ideia do dono: o contrário. Quando você **mata** um bicho, ele some por 2 runs (já existe: `AI.cooled`) e, a partir da 3ª, volta um pouco mais forte (ex.: +1% de ataque e força por morte, talvez mais), escalonando e **lembrando de você** (fala, cicatriz, a jogada que você usou pra matar). Só faz sentido junto com o jogador ficando mais forte entre runs, senão desbalanceia. Decidir os números no balanceamento.

## Testes
- Robôs por `file://` (Playwright), em `tools/robo/` (ver README de lá): `ai_test.js` (3 perfis: obediente, rebelde, leitor) e `qte.js` (QTEs sem turbo, esconder o título antes de clicar).
