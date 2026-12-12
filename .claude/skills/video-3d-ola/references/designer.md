# Skill DESIGNER: cada vídeo com uma cara diferente

Catálogo em `engine/looks.js` (33 looks). No arquivo do vídeo basta uma linha:

```js
look: 'cinema',
```

O look preenche só o que o vídeo não definiu: `acc` (cor de destaque), `dust` (poeira), `bg` (fundo),
`bgs` (fundos que mudam a cada cena), `accs` (destaques alternados), `trans` (transições em rodízio),
`fx` (brilho e foco) e `cam` (câmera). Cena com `bg`/`acc`/`trans` próprio sempre vence.

## Regra (obrigatória)
1. Antes do roteiro, rodar `node scripts/designer.js sugere`: mostra os looks dos últimos 5 vídeos e sugere 3 livres.
2. Nunca repetir o look de nenhum dos últimos 5 vídeos.
3. Combinar com o tema: alerta/golpe → `alerta-vermelho`, `tabloide`; dinheiro/investimento → `dinheiro-verde`,
   `cofre-dourado`; tecnologia → `tech-azul`, `neon-ciano`; comida/mercado → `creme-cafe`, `pessego`, `pop-arte`;
   Brasil/governo → `brasil`, `azul-banco`; história/drama → `cinema`, `meia-noite`, `vinho`; leve/curioso → `pastel`, `menta`.
4. Looks claros (papel, estudio-branco, creme-cafe, menta, lavanda, pessego, pastel, gelo): usar títulos com `box: true`
   (o título branco some no fundo claro).

## Famílias
- Escuro + 1 destaque: palco-amarelo, neon-lima, neon-roxo, neon-ciano, neon-rosa, cofre-dourado, alerta-vermelho,
  dinheiro-verde, laranja-fogo, azul-banco, meia-noite, cinema, grafite, vinho.
- Claros: papel, estudio-branco, creme-cafe, menta, lavanda, pessego, gelo.
- Mudam a cada cena: mundo-colorido, pop-arte, pastel, por-do-sol, oceano, floresta, aurora, brasil, retro-80, tabloide, terra, tech-azul.

Prévia de todos: `node scripts/designer.js folha` → `videos/previa__looks/contact.jpg`.
Para criar um look novo: copiar uma linha de `engine/looks.js`, trocar as cores e o id.
