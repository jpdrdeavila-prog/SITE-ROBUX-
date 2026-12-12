# Skill ANIMADOR: movimento e vídeos interativos

## 1. Entradas (`type` do objeto)
Antigas: `pop` (padrão), `drop`, `slide`, `rise`, `grow`, `none`.
Novas: `gira` (gira e cresce), `vira` (vira de frente), `quica` (cai e quica), `mola` (estoura com mola),
`zoomin` (vem de perto da câmera), `espiral`, `pendulo` (desce balançando), `gelatina` (amassa e estica),
`foguete` (sobe do chão), `moeda` (gira no ar), `lancado` (arremessado; `from: 'left'`), `tomba` (cai de pé).
`in: 0.6` muda a duração.

## 2. Movimento contínuo (`anim`)
`anim: 'flutua'` ou vários: `anim: ['gira', { tipo: 'pulsa', amp: 2, vel: 1.5 }]`.
Tipos: `flutua`, `gira`, `pulsa`, `balanca`, `quica`, `treme`, `orbita` (r), `respira`, `pendulo`, `sobe`, `desce`,
`pisca` (hz), `danca`, `vaivem`, `roda`, `cambalhota`, `late` (batida de coração).
Funciona também nos objetos do palco (`set`).

## 3. Saídas (`out`, junto com `until`)
`cai`, `voa`, `gira`, `sai`. Sem `out`, o objeto encolhe (padrão).

## 4. Formatos interativos (cabeçalhos `hdr`)
- QUIZ: `{ quiz: 'Quanto custa um *café*?', opcoes: ['R$ 3','R$ 6','R$ 9'], certa: 1, revela: 2 }` (revela = fala)
- PAUSA E RESPONDE: `{ timer: 3, sub: 'PAUSA E RESPONDE', at: 1, until: 2 }` (contagem com anel, fica no meio)
- ENQUETE: `{ enquete: [['PIX', 68], ['CARTÃO', 24]], q: 'Como você *paga*?' }` (barras enchendo)
- VERSUS: `{ vs: ['GASOLINA','ETANOL'], subs: ['R$ 6,19','R$ 4,29'], ganha: 1, revela: 1 }`
- VERDADE OU MITO: `{ mito: 'Pix vai ser *taxado*?', resp: 'MITO', revela: 1 }`

## 5. Receitas de vídeo interativo (usar 1 por vídeo, variando)
1. Quiz do bolso: pergunta + 3 opções → timer 3 s → revela → explica → "acertou? comenta".
2. Qual é mais caro: versus com 2 itens da biblioteca → revela o vencedor → por quê.
3. Verdade ou mito em 3 rodadas: 3 cenas de `mito`, placar no fim.
4. Adivinha o número: `big` com `count` só depois do timer.
5. Ranking 3-2-1: 3 cenas com item `medalha-bronze/prata` e `medalha` + `rows`.
6. Antes × depois: mesmo `id` atravessando a cena (morph) + versus.
7. Enquete inicial: pergunta + enquete "o que você acha" → resposta real no fim.
8. Acha o erro: 4 itens em cena, um com `anim: 'pisca'` revelado depois.

## 6. Regras
- Todo vídeo: pelo menos 3 entradas diferentes e 2 tipos de `anim`; nada de 3 cenas seguidas com a mesma entrada.
- Um formato interativo a cada 2 vídeos, no mínimo.
- Exemplo completo: `videos/exemplo-animador.js`.
