# Mochila (decisões do dono, dez/2026) — a implementar

Referência do dono: inventário em grade estilo *Escape from Tarkov* (item ocupa W×H células; contêineres separados). Números são só ideia, calibramos depois.

## Regras decididas
- **Itens (consumíveis, chaves, dentes, velas…):** começam com **4 células** (bolsos); a **Mochila** vira **8**; **bolsos extras** (upgrade) chegam a **12**.
- **Equipamento (armas, amuletos?):** **4 → 6** (com mochila) → **+ com bolsos**. (Interpretação minha: ver "A confirmar".)
- **Tamanho importa:** cada coisa ocupa células, a quantidade de slots não é o único limite. Nada empilha de graça: "cada coisa ocupa slot".
- **Abrir o menu da mochila na luta gasta 1 turno; usar itens lá dentro NÃO gasta turno.**
- **Efeitos que o jogo mostra:** dano, quanto cura, usos. **Efeitos de rebote ficam ocultos** (ex.: comer o ovo invoca uma aranha).
- **Todo item novo precisa de sprite feito pelo dono** (nada gerado por código/SVG).
- Todo item pego/comprado entra na mochila sem narração (ver `ESTILO_DICAS.md`).
- Cor do nome da arma por raridade: azul comum · verde raro · laranja lendário.
- Cego da Lamparina: apagar/acender o isqueiro passa a ser ação da mochila.
- Curativo mostra o +HP na mochila/botão.

## Consumíveis novos escolhidos
Cogumelo e ovo comíveis · poções sem rótulo · bomba de pólvora / ferramentas de luta · amuletos passivos (ocupam espaço, dão bônus enquanto estiverem na mochila).

## A confirmar (perguntar no chat novo, uma vez)
1. "Equipamento" = armas + amuletos equipáveis? Quantas armas na mão ao mesmo tempo?
2. Tamanhos: sugestão 1×1 (dente, vela, curativo, cogumelo), 1×2 (arma curta, bomba), 2×2 (arma grande). Aprovar?
3. Perder a mochila (tem como? ladrão, queda) ou é permanente?
4. Onde se ganha a Mochila e os bolsos (loja, sala especial, chefe)?
5. Poções: uma cor por run (aprende jogando) ou fixa?
6. Lista de sprites novos (o dono gera): mochila, bolsos, poção (3 cores), bomba, 4+ amuletos, ícone de slot vazio.

## Mudança técnica prevista
`P.bag` hoje é `{curativo, itens...}` (contadores). Passar para lista de objetos `{id, w, h, x, y}` com contêineres (`pockets`, `pack`), UI em grade na `Game.openBag` e no menu de luta; migrar saves antigos (curativo=N → N itens 1×1).
