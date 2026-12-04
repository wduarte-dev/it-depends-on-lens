# Robôs de teste (Playwright, sem servidor)

- `node tools/robo/ai_test.js <obediente|rebelde|leitor> [ms]` — joga runs em turbo com um perfil de jogador e mostra quais IAs dispararam + erros de JS.
- `node tools/robo/qte.js` — testa os QTEs sem turbo (alvo, barra, martelar).

Rodar os 3 perfis em paralelo:
```bash
node tools/robo/ai_test.js obediente 240000 & node tools/robo/ai_test.js rebelde 240000 & node tools/robo/ai_test.js leitor 240000 & wait
```
