# Skill BIBLIOTECA: 2.395 itens 3D prontos

`engine/biblioteca.js`: 284 modelos feitos no próprio motor (sem direitos autorais de terceiros), cada um com
variações de cor ou rótulo → 2.395 itens. Categorias: comida, casa, eletrônicos, dinheiro, transporte, lugares,
natureza, animais, escritório, ferramentas, saúde, esporte, lazer, símbolos.

## Usar no vídeo
```js
objs: [{ item: 'pacote-feijao', x: -0.5, s: 1.8, type: 'quica' },
       { item: 'lata', o: { cor: 'azul', txt: 'SUCO' } },        // cor e texto livres
       { item: 'onibus', o: { tam: 0.8 } }]                        // tam = maior medida (iguala tamanhos)
```
Cores prontas: vermelho, laranja, amarelo, verde, azul, roxo, rosa, preto, branco, cinza, marrom, dourado (ex.: `sofa-azul`),
ou qualquer hex em `o.cor`. Também dá para usar `LIB.item({ id: 'maca' })` dentro de `make`.

## Achar itens
- `node scripts/biblioteca.js busca mercado preço` → ids
- `node scripts/biblioteca.js lista comida`
- `node scripts/biblioteca.js conta`
- `node scripts/biblioteca.js folha comida` → foto de todos os modelos da categoria (`videos/previa__catalogo_comida/`)

## Itens novos sempre
Regra: em cada vídeo, pelo menos 2 itens da biblioteca que não apareceram nos últimos 5 vídeos.
Para criar um modelo: adicionar a função em `M` (base em y=0, frente para +z, altura 0,3 a 0,8) e uma linha em `DEF`
com nome, categoria, palavras-chave e `'cores'` para ganhar as 12 cores. Conferir com `folha`.
