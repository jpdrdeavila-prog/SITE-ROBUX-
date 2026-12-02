// "O PIB caiu: o que muda no seu bolso?" · ESTILO A (Mundo colorido) · formato "E na sua vida?"
// Fontes (02/12/2026): IBGE via InfoMoney ("PIB do Brasil recua 0,4% no 3º tri, primeira queda desde 2021"),
// Estadão Conteúdo/Tribuna do Sertão (mediana das projeções: -0,2%; comércio -1,3%; serviços -0,4%; +1,1% sobre o 3º tri de 2025),
// Money Times (primeira contração desde o 2º tri de 2021). Recessão técnica = 2 trimestres seguidos de queda (convenção usada pelo mercado).

export default {
  estilo: 'A',
  tema: 'O PIB CAIU',
  handle: '@ESTEREOLUDICO',
  segs: [
    'A economia brasileira *encolheu* pela primeira vez desde 2021.', // 0
    'O PIB caiu *0,4%* no terceiro trimestre.',                       // 1
    'Mas o que isso muda no seu *bolso*?',                            // 2
    'Vem que eu te explico de forma estérea.',                        // 3
    'O PIB é a soma de *tudo* que o país produz:',                    // 4
    'cada pão vendido, cada corrida de app, cada serviço.',          // 5
    'Entre julho e setembro, essa soma *diminuiu*.',                  // 6
    'Quem mais puxou pra baixo foi o *comércio*:',                    // 7
    'queda de *1,3%*.',                                               // 8
    'Os serviços caíram *0,4%*.',                                     // 9
    'E o mercado esperava uma queda *menor*: 0,2%.',                  // 10
    'Mas calma: no ano, o PIB ainda está *1,1%* acima.',              // 11
    'E uma queda só *não é recessão*.',                               // 12
    'Recessão técnica são *dois trimestres* seguidos de queda.',      // 13
    'Traduzindo: o país vendeu menos nesse trimestre,',               // 14
    'e o próximo resultado vai dizer se foi tropeço ou *tendência*.', // 15
    'Manda pra quem ouviu que o Brasil quebrou.',                     // 16
    'Comenta *ESTÉREO*.',                                             // 17
  ],
  scenes: [
    // GANCHO
    { from: 0, pill: 'O PIB', bg: ['#0a0a0c', '#24242c'],
      cam: { d: 6.6, h: 1.2, ty: 0.55, yaw: -18 }, cam2: { d: 5.6, h: 0.9, yaw: 8 },
      hdr: [{ title: 'A economia *encolheu*', box: true, until: 1 },
            { num: '-0,4%', sub: 'PIB · 3º TRIMESTRE · IBGE', col: '#ff8f86', at: 1, until: 2, sfx: 'thud' },
            { title: 'E no seu *bolso*?', box: true, hl: '#ffd24a', at: 2 }],
      objs: [{ k: 'lineChart', o: { vals: [0.25, 0.4, 0.55, 0.7, 0.8, 0.62], col: '#7dffb0', g: lt => Math.min(1, lt / 2.5) }, s: 1.15, type: 'none' },
             { k: 'arrow', o: { up: false, col: 'red' }, x: 0.6, y: 0.9, s: 0.7, at: 1, type: 'drop' }] },
    { from: 3, pill: 'O PIB', bg: ['#0a0a0c', '#24242c'], trans: 'pop', cam: { d: 5.2, h: 0.7, yaw: 15 },
      hdr: [{ title: 'Vem que eu te *explico*', box: true }],
      objs: [{ k: 'bigCoin', o: { txt: 'PIB' }, s: 1.1, upd: lt => ({ yaw: lt * 40 }) }], fx: ['sparkle'] },
    // O QUE É PIB
    { from: 4, pill: 'O QUE É PIB', bg: ['#06174a', '#0f3a9a'], trans: 'pan', cam: { d: 9.2, h: 3.6, ty: 0.1 }, cam2: { d: 8.0, h: 3.0 },
      hdr: [{ title: 'A soma de *tudo* que o país produz', box: true, until: 2 },
            { tag: 'PÃO · CORRIDA DE APP · SERVIÇO', at: 1, until: 2 },
            { stamp: 'JUL A SET: DIMINUIU', stampc: '#ff8f86', at: 2 }],
      objs: [{ k: 'field', o: { nx: 12, nz: 8, sp: 0.32, col: '@3', roof: '@2', lit: lt => (lt < 4.5 ? Math.min(1, lt / 3) : Math.max(0.55, 1 - (lt - 4.5) / 2)), litCol: '#ffd24a', litRoof: '#ffd24a' }, type: 'none' }] },
    // QUEM PUXOU PRA BAIXO
    { from: 7, pill: 'QUEM PUXOU', bg: ['#2a0b18', '#6a1a2a'], trans: 'up', acc: '#ff8f86', cam: { d: 6.2, h: 1.1, yaw: -12 }, cam2: { d: 5.4, yaw: 8 },
      hdr: [{ title: 'Quem puxou pra *baixo*', box: true, until: 1 },
            { rows: [['COMÉRCIO', '-1,3%', 1], ['SERVIÇOS', '-0,4%', 2], ['O MERCADO ESPERAVA', '-0,2%', 3]], at: 1 }],
      objs: [{ k: 'storeFront', o: { txt: 'LOJA', sign: '#ff8f86' }, x: -0.35, z: -0.2, s: 0.9 },
             { k: 'cashCrumble', o: { n: 6, h: 0.7, p: lt => (lt - 1.5) / 3 }, x: 0.42, z: 0.25, s: 0.65, at: 1 }] },
    // CALMA: NÃO É RECESSÃO
    { from: 11, pill: 'CALMA', bg: ['#06221a', '#0f4d37'], trans: 'pan', cam: { d: 6.4, h: 1.2, yaw: 12 }, cam2: { d: 5.6, yaw: -6 },
      hdr: [{ num: '+1,1%', sub: 'NO ANO · CONTRA O 3º TRI DE 2025', col: '#7dffb0', until: 1 },
            { stamp: 'NÃO É RECESSÃO', stampc: '#7dffb0', at: 1, until: 2 },
            { card: { head: 'Recessão *técnica*', lines: ['2 TRIMESTRES', 'SEGUIDOS DE QUEDA'] }, at: 2 }],
      objs: [{ k: 'calendar', o: { txt: '3º TRI', sub: '1 QUEDA' }, x: -0.35, s: 0.95, type: 'drop' },
             { k: 'questionBox', o: { txt: '4º TRI' }, x: 0.42, y: 0.2, s: 0.75, at: 2, type: 'drop', upd: lt => ({ yaw: Math.sin(lt * 2) * 10 }) }] },
    // TRADUZINDO
    { from: 14, pill: 'TRADUZINDO', bg: ['#06221f', '#0f5a55'], trans: 'pan', cam: { d: 5.8, h: 0.9, yaw: -8 },
      hdr: [{ title: 'Tropeço ou *tendência*?', box: true }, { tag: 'O PRÓXIMO PIB VAI DIZER', at: 1 }],
      objs: [{ k: 'lineChart', o: { vals: [0.4, 0.55, 0.7, 0.6], col: '#ffd24a', g: 1 }, x: -0.25, s: 0.95, type: 'none' },
             { k: 'magnifier', x: 0.45, y: 0.7, s: 0.8, upd: lt => ({ yaw: Math.sin(lt) * 15 }) }] },
    // MANDA LÁ
    { from: 16, pill: 'MANDA LÁ', bg: ['#0a0a0c', '#1d2a22'], trans: 'flash', cam: { d: 6.0, h: 0.9, orbit: 6 },
      hdr: [{ title: 'Manda pra quem ouviu que o *Brasil quebrou*', box: true }, { share: true }, { handlePill: true, at: 1 }, { tag: 'COMENTA ESTÉREO', at: 1 }],
      objs: [{ k: 'man', o: { pose: 'aceno' }, s: 0.75 }], fx: ['confetti'] },
  ],
};
