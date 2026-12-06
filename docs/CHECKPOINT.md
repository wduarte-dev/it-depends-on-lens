# CHECKPOINT (dez/2026) — leia isto primeiro num chat novo

Projeto: **It Depends on Lens** (repo wduarte-dev/it-depends-on-lens). Branch de trabalho: `claude/awesome-sagan-0esfu7`. PR #20 aberto (só mesclar quando o dono disser "mescla"). Build atual: **v1.2.11**.
Dono: Wellington (PT-BR informal, direto, sem enrolação). Preferências: editar por trecho (nunca reescrever tudo), perguntas via AskUserQuestion (recomendada primeiro), visual/sprites ele gera e aprova antes de integrar, avisar quando o chat ficar pesado, nada de dica mastigada.

## Ler antes de agir
- `docs/PUBLICACAO.md` — quem decidiu o quê, furos, balanceamento (§4), checklist de publicação.
- `docs/ESTILO_DICAS.md` — como escrever dicas/textos (calibrado com o dono em 50 situações).
- `docs/MOCHILA.md` — decisões da mochila em grade estilo Tarkov + 6 dúvidas a confirmar.
- `docs/DICAS.txt` / `docs/DICAS.md` — auditoria de dicas (o dono já revisou; aplicado em v1.2.11).
- `docs/CHECKLIST.md`, `runs/README.md` (runs humanas de referência), `tools/robo/README.md`.

## Já feito (nesta rodada)
Simulador de run completa (`tools/robo/run_stats.js`), caixa-preta de debug com comentários, morcegos no teto, Coração de rato +0,4 XP por compra, Lente: **amarelo só após 3 kills** (vermelho desde o início), fuga com tela de confirmação (palpite da Lente) e botão riscado contra chefe, hitstop no Ataque Imprevisível, dicas novas de Brecha/Imprevisível/STATUS, Nível de Pedra com 5 profundidades (1º portão na prof. 4), textos revisados pelo dono, questionário de calibração (`tools/calibracao/`).

## A fazer (nesta ordem)
1. **Aplicar `ESTILO_DICAS.md` nos textos do jogo.** Ganhos (altar, armadilha, fonte, poço) aparecem como número/flash na tela, não na frase. Item pego/comprado entra na mochila sem narração. Usar as frases próprias do dono.
2. **Mochila em grade** (`MOCHILA.md`): itens 4 → 8 → 12 células; equipamento 4 → 6 → +; tamanho W×H; abrir menu na luta gasta turno, usar itens não; novos consumíveis (cogumelo/ovo comíveis, poções sem rótulo, bomba, amuletos passivos); efeitos de rebote ocultos; cor da raridade (azul/verde/laranja); isqueiro (apagar/acender) vira ação da mochila; curativo mostra +HP. Migrar saves (`P.bag`). **Perguntar as 6 dúvidas do fim do MOCHILA.md** antes de codar.
3. **Mais chefes** (só existe o Capataz; ele fica). Gerar fichas (HP, golpe, mecânica) pro dono criar sprites. Hoje `BIOME_BOSS` em `js/biomes.js`.
4. **Encurtar Afogado da Maré** (~30 turnos, ~3,5 min).
5. **Acessibilidade:** tamanho de texto, reduzir tremor/flash, símbolo extra pra Lente (daltonismo).
6. **Tutorial HUD:** o dono escreve os textos; eu só posiciono (ele acha que eu exagero nas dicas).
7. **Publicação:** o dono lista as ferramentas/serviços usados (ElevenLabs, Gemini, etc.); analisamos termos de uso, créditos, licença.
8. **História:** SÓ o dono escreve, por último. Não mexer no texto da história; quando pedir, mandar fichas manter/trocar/cortar (PUBLICACAO.md §1.2).
Fora de escopo agora: dificuldade pra quem já zerou o jogo.

## Balanceamento (estado)
Bot sem loja morre ~46% no Capataz da prof. 4; o humano (dono) vence apertado. A loja é o motor da facilidade (Coração de rato). Ajustes propostos ainda abertos: escalar chefes por profundidade, mais cura no meio da run. Validar com `node tools/robo/run_stats.js --runs=60 --workers=6`.

## Fluxo técnico
- Só `gh api` (REST) funciona. PR em draft → `gh api -X POST repos/wduarte-dev/it-depends-on-lens/pulls/N/ccr/ready_for_review` → merge só com ordem do dono.
- A cada release: subir versão (`index.html` data-build, `version.json`, `sw.js` VER), `python3 tools/pwa.py`, `node tools/robo/geral.js --so=sintaxe,arquivos,dados,telas,voz,saves`.
- Runs do dono em `runs/` (completas/, bosses/, bugs/). O dono ajuda com sprites, música (ElevenLabs), debug e testes rápidos PC/celular; pode pedir sem medo.
- Rodar scripts Playwright avulsos: `NODE_PATH=$(npm root -g) node script.js`.
