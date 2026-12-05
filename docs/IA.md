# Plano: IA da Voz e dos inimigos (replay insano)

Aprovado pelo dono em 04/dez. **Implementado em `js/ai.js` (v1.0).** Ganchos: `planCross`/`crossroads`/`room` em game.js, `start`/`think`/`timing`/`win` em combat.js, `voice()` em visual.js, `Profile.over`. Tudo usa a memória entre runs de `js/profile.js` (`Memory.data.people`, `Memory.data.hab`).

## Voz
1. **Mentira estratégica.** Guardar em `hab.lies` quantas vezes cada tática funcionou (o jogador obedeceu e entrou onde ela queria):
   - `conteudo`: mente sobre o que tem lá ("tem uma fogueira").
   - `perigo`: recomenda a entrada vermelha dizendo que a Lente exagera.
   - `reversa`: quando o jogador desobedece muito (`Profile.trust() < .35`), ela recomenda o caminho BOM sabendo que ele vai pro outro; às vezes fala a verdade de propósito.
   Escolha por bandit simples (epsilon-greedy, 15% explora). Ponto de integração: `planCross` em `js/game.js` (bloco `plan.claim`).
2. **Humor.** `P.mood` em {carinhosa, irritada, desesperada, debochada}, calculado de obediência da run, mentiras pegas (`P.caught`), profundidade e mortes do dia (`Profile.prev.streak`). Cada pool de fala ganha variantes por humor; `voice()` pode ganhar um prefixo/sufixo e um blip de áudio diferente.
3. **Lembranças específicas.** Registrar por run um diário curto em `Memory.data.log` (máx. 40): `{run, depth, ent (tipo da entrada), room, sp, killer, choice}`. Falas que citam um item real: "Na tentativa #7 você entrou pela boca. Tinha um cultista lá.", "Você sempre morre na profundidade 5" (moda de `deaths.depth` com 3+).
4. **Diretor invisível.** `Director.tension` de 0 a 1: sobe com vitórias fáceis (HP alto ao fim da luta) e desce com mortes seguidas. Ajusta `CFG.roomWeights` da encruzilhada (mais fogueira/baú quando baixa, mais combate/especial perigosa quando alta) e o `minDepth` efetivo. Nunca mostra números.

## Inimigos
5. **Nêmesis.** Quando um inimigo mata o jogador: `Memory.data.nemesis = {key, name (gerado: "Dente-Torto", "o Goblin que ri"...), scar, move (a ação que matou), kills, run}`. Nas runs seguintes, chance de aparecer (prof >= a da morte - 1) com +25% HP/dano por kill, fala de reconhecimento, e IA que começa com a jogada que te matou. Se o jogador o vencer: drop raro e fala da Voz. Precisa de nome no HUD de memória da luta (direita).
6. **Memória da espécie.** `Memory.data.species[key] = {kills, deaths}`. kills altos = covarde (mais recuo, foge abaixo de 30% HP, blefa mais); deaths altos (te matou) = confiante (mais ataque, menos blefe). Texto de entrada muda ("Ele já viu muitos dos seus caírem. Está tranquilo.").
7. **Temperamento individual.** No `Combat.start`, rolar `C.temper` em {covarde, berserker, ardiloso, paciente}, com uma pista no texto de entrada. Modifica os pesos de `Combat.think` e o `timing()` (paciente = janela de esquiva maior porém atraso maior; berserker = ataques seguidos).
8. **Blefe adaptativo.** Medir acerto do jogador nas pistas (`hab.reads` / `hab.misses`). Taxa de leitura alta = `CFG.bluff` sobe e a pista varia de texto; baixa = inimigos mais honestos.

## Também pedido
- **Ícones nos botões** de escolha/luta. O dono tem um script antigo em Python com ícones (não está no repo); pedir o arquivo. Já existem `ICO` (SVG) e os ícones de folha em `js/game.js` (modal), dá pra reaproveitar nos botões de `choose()`.

## Teste
Robô por `file://` em turbo (o servidor local foi bloqueado na sessão anterior): `tools/` + script como o de `scratchpad/t/smoke.js` (joga runs com nomes, clica aleatório, junta erros). Conferir que nêmesis aparece, que humor muda e que a mentira reversa dispara com jogador desobediente.

## A Voz que assiste (`js/voz.js`, dez/2026)
Modelo: "Response System" do Left 4 Dead (Elan Ruskin, GDC 2012) + falas do Hades. O jogo avisa **conceitos** com **fatos**; a Voz junta com o que sabe de você e a regra mais específica que passar ganha.
- `await Voz.ev('luta', {...})` fala na hora; `Voz.note('item', {...})` guarda e ela comenta na próxima encruzilhada (`Voz.flush`, no máximo 1 fala).
- Regra: `{ c, w (especificidade), p (chance), once: 'run'|'vida', cd (encruzilhadas), if: f => bool, L: f => [falas] }` em `Voz.R`.
- Fatos sempre disponíveis (`Voz.F`): nome, profundidade, hp, run, mortes, quem mais te matou, recorde, arma, obediência, mentiras pegas, kills, esquivas perfeitas, brechas, páginas, tensão, grosserias (`rude`), agradecimentos.
- Coisa nova: bicho/item/sala/bioma/arma entra nas regras genéricas com o nome (`Voz.name`). Pra fala especial, crie regra com `w` maior que a genérica.
- Conceitos hoje: inicio, luta, vitoria, arma, item, sala, bioma, cruz, evento, morte, volta. O robô (`--so=voz`) acusa conceito sem regra e fala com "undefined".

### Responder a Voz
Caixinha com 3 respostas (some sozinha em 3,6 s; clique fora/Espaço fecha). Aparece na 1ª vez e depois ~1 a cada 6 conselhos.
- **Cala sua boca.**: muda por 2 encruzilhadas (sem dica, sem mentira), fica ácida o resto da run (humor irritada), tensão +0.08 (bichos mais fortes) e a caverna treme. Lembra pra sempre (`voz.rude`).
- **Valeu.**: ela gosta, e mente mais na próxima (+10%).
- **Mentira.**: acertou = mentira descoberta (+caught); errou = ela debocha.
- **Por quê?**: mentira responde hesitante ("Porque... porque sim"); verdade responde com detalhe concreto. É um "tell" pra quem presta atenção.
- **Quem é você?** (pistas do Elias, progressivas), **Tá com medo?** (perto do trono), **Eu li o diário.** (7+ páginas).
