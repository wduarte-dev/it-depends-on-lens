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

## PRÓXIMO CHAT: expansão (aprovada, falta detalhar com o dono)
- [ ] **Run 20+ profundidades** com áreas bem definidas e memoráveis (hoje o trono é na 8: `CFG.throneDepth`).
- [ ] **Biomas** com efeito de cor nos sprites/cenário E música característica (mandar prompts de música):
  - Fúngico (verde, brilho, esporos) — já tem cenários `fun_*`
  - Mágico (roxo, partículas, runas)
  - Inundado (azul, gotas, distorção de água)
  - Infernal (vermelho, brasas, perto do trono)
  - (hoje existem pedra, catacumba, fungo e trono, que só mudam a música/ambiente)
- [ ] **Eventos dinâmicos novos e lutas diferentes** (fugir do padrão): PESQUISAR MUITO no Google, trazer ideias e pedir aprovação; mandar prompts de sprite (com ataque/desvio/provocação) e de música.
- [ ] **Por que quase não acontece evento jogando** (no dev parece muito): a run tem ~7 salas (1 por andar), evento só aparece com a Lente, quase nada nas profundidades 1-2, e o pessoal morre entre a 3 e a 5. Dá ~1 evento por run. Corrigir junto com a expansão: mais andares + "ritmo garantido" (se passou X salas sem evento, o próximo fica bem mais provável). Confirmar com o dono antes.
- [ ] Ícones nos botões (dono vai mandar o script Python antigo com os ícones).

## Testes
- Robôs por `file://` (Playwright), em `tools/robo/` (ver README de lá): `ai_test.js` (3 perfis: obediente, rebelde, leitor) e `qte.js` (QTEs sem turbo, esconder o título antes de clicar).
