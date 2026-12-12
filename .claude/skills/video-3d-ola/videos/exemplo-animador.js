// EXEMPLO DO DESIGNER + ANIMADOR + BIBLIOTECA (conteúdo ilustrativo, não é roteiro real).
// look (references/designer.md), type/anim/out (references/animador.md), item (engine/biblioteca.js)
// Teste: node scripts/shot.js videos/exemplo-animador.js --rapido
export default {
  tema: 'EXEMPLO ANIMADOR',
  look: 'neon-roxo',
  segs: [
    'Quanto custa um *cafezinho* na padaria?',   // 0 QUIZ
    'Pausa e responde.',                          // 1 TIMER
    'Resposta: em média *seis reais*.',           // 2
    'Você paga no Pix ou no cartão?',             // 3 ENQUETE
    'Gasolina ou etanol: qual compensa?',         // 4 VERSUS
    'Com etanol abaixo de *70%*, ele ganha.',     // 5
    'Pix vai ser taxado?',                        // 6 VERDADE OU MITO
    'Mito: não existe lei nenhuma.',              // 7
    'Comenta *ESTÉREO*.',                         // 8
  ],
  scenes: [
    { from: 0, pill: 'QUIZ DO BOLSO',
      hdr: [{ quiz: 'Quanto custa um *cafezinho*?', opcoes: ['R$ 3', 'R$ 6', 'R$ 9'], certa: 1, revela: 2 },
            { timer: 3, sub: 'PAUSA E RESPONDE', at: 1, until: 2 }],
      objs: [{ item: 'xicara-branco', x: -0.2, s: 2.6, type: 'quica', anim: 'flutua' },
             { item: 'notaDinheiro-20', x: 0.75, y: 0.3, s: 2, at: 2, type: 'moeda', anim: ['gira'] },
             { item: 'interrogacao', x: -0.9, s: 1.6, type: 'mola', anim: 'balanca', until: 2, out: 'voa' }] },
    { from: 3, pill: 'ENQUETE',
      hdr: [{ enquete: [['PIX', 68], ['CARTÃO', 24], ['DINHEIRO', 8]], q: 'Como você *paga*?' }],
      objs: [{ item: 'celular', x: -0.55, s: 2.2, type: 'gira', anim: 'pulsa' },
             { item: 'cartaoCredito-roxo', x: 0.5, y: 0.25, s: 2.2, type: 'lancado', from: 'right', anim: 'flutua' },
             { item: 'pilhaNotas', x: 0.1, z: 0.6, s: 1.8, type: 'espiral', at: 0 }] },
    { from: 4, pill: 'QUAL COMPENSA',
      hdr: [{ vs: ['GASOLINA', 'ETANOL'], subs: ['R$ 6,19', 'R$ 4,29'], ganha: 1, revela: 1 }],
      objs: [{ item: 'posto-roxo', x: 0, z: -0.8, s: 1.5, type: 'foguete' },
             { item: 'sedan-amarelo', x: -0.55, z: 0.5, s: 1.3, type: 'lancado', from: 'left', anim: 'vaivem' },
             { item: 'gota-verde', x: 0.85, z: 0.5, s: 1.8, at: 1, type: 'gelatina', anim: 'late' }] },
    { from: 6, pill: 'VERDADE OU MITO',
      hdr: [{ mito: 'Pix vai ser *taxado*?', resp: 'MITO', revela: 1 }],
      objs: [{ item: 'pix', x: 0, s: 3, type: 'vira', anim: 'flutua' },
             { item: 'placaTransito-proibido', x: 0.85, s: 1.8, at: 1, type: 'pendulo', anim: 'treme' },
             { item: 'balaoFala', x: -0.8, y: 0.2, s: 1.6, type: 'zoomin', o: { txt: 'SERÁ?' }, anim: 'danca' }] },
    { from: 8, pill: 'FIM',
      hdr: [{ title: 'Comenta *ESTÉREO*', box: true }],
      objs: [{ item: 'balao-roxo', x: -0.7, s: 2, type: 'foguete', anim: 'flutua' }, { item: 'presente-amarelo', x: 0.1, s: 2.2, type: 'quica', anim: 'danca' },
             { item: 'estrela3d-amarelo', x: 0.8, s: 2, type: 'gira', anim: 'gira' }], fx: ['confetti'] },
  ],
};
