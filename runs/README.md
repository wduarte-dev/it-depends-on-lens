# Runs: a trilha de como humanos jogam

Cada `.json` aqui é um **debug** (botão SALVAR DEBUG do menu DEV) mandado pelo Wellington. Serve de régua pra balancear: o simulador (`tools/robo/run_stats.js`) é comparado com o que gente de verdade fez.

## Pastas
| Pasta | O que entra |
|---|---|
| `completas/` | run inteira (do nome até a morte ou o trono). Nome: `AAAA-MM-DD_run-completa_<resultado>_<arma>.json` |
| `bosses/` | duelos e testes contra chefes/lutas especiais (DEV → "ir para…"). Nome: `AAAA-MM-DD_<bichos>_<condição>.json` |
| `bugs/` | debug que mostra erro (`ERRO` no log) ou travamento. Nome: `AAAA-MM-DD_<resumo-do-bug>.json` |

## Como ler um arquivo
- `build`: versão do jogo que gerou (arquivos antigos não têm).
- `runsResumo`: uma linha por run (profundidade, morte, arma, HP, lutas com resultado). **Comece por aqui.** Só existe a partir da v1.2.6.
- `log`: o que aconteceu, com horário, profundidade, escolhas e falas.
- `P`: estado do jogador no momento de salvar.

## Índice
| Arquivo | Build | O que é | Resultado |
|---|---|---|---|
| `bosses/2026-12-06_capataz-e-afogado_soco.json` | <1.2.6 | 2 lutas contra o Capataz e 3 contra o Afogado da Maré, de Soco, recusando as armas que caíram | Capataz: 2 vitórias raspando (sobrou 3,25/12 e 5,24/18 de HP). Afogado: 1 vitória (3,13/18), 1 morte (gastou 5 de 6 curativos), 1 fuga do bicho. Luta do Afogado dura ~30 turnos (~3,5 min). Revelou o bug `pg is not defined` na MOCHILA (corrigido na v1.2.6). |

> Ao adicionar um arquivo, acrescente uma linha na tabela acima (o que foi testado e o que deu).
