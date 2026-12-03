// "Quiz do bolso: você acerta as 4?" · ESTILO C (neon) · formato QUIZ (não precisa de narração: pergunta, contagem, resposta)
// Respostas já confirmadas em vídeos anteriores: salário mínimo 2026 = R$ 1.621; Mega (aposta simples) = 1 em 50.063.860;
// FGC = até R$ 250 mil por CPF por instituição; isenção de IR em 2026 = até R$ 5 mil por mês.

// 3 alternativas em placas 3D; a certa acende verde quando a resposta é revelada (fala `revela`)
const alternativas = (opcoes, certa, revela) => L => {
  const g = L.group(), cards = [];
  opcoes.forEach((txt, i) => {
    const c = L.card({ txt: `${'ABC'[i]})  ${txt}`, w: 1.25, h: 0.3, col: '#20232c', ink: '#f2f3f7', legs: false });
    c.position.y = 1.05 - i * 0.38; g.add(c); cards.push(c);
  });
  g.userData.tick = (lt, T) => cards.forEach((c, i) => {
    const on = T > SEGA(revela), m = c.children[0].material;
    const cor = !on ? '#20232c' : i === certa ? '#22c55e' : '#3a1418';
    m.color.set(cor); m.emissive.set(on && i === certa ? '#22c55e' : '#000'); m.emissiveIntensity = on && i === certa ? 0.35 : 0;
    c.position.x = on && i === certa ? Math.sin((T - SEGA(revela)) * 10) * 0.02 : 0; c.scale.setScalar(on && i === certa ? 1.08 : 1);
  });
  return g;
};

// cada pergunta: 3 falas (pergunta · contagem · resposta)
const P = (n, de, from, bg, opcoes, certa, sticker) => ({
  from, pill: `PERGUNTA ${n}/4`, bg, trans: 'move', cam: { d: 5.6, h: 0.35, ty: 0.5, yaw: -6 }, cam2: { d: 5.2, h: 0.25, ty: 0.5, yaw: 5 },
  hdr: [{ tag: `PERGUNTA ${n} DE 4`, until: 2 },
        { num: '3', count: { from: 3, to: 0, dur: 2.6 }, sub: 'PENSA RÁPIDO', col: '#b6ff3b', at: 1, until: 2, sfx: 'tick' },
        { stamp: sticker, stampc: '#22c55e', at: 2, sfx: 'ding' }],
  objs: [{ make: alternativas(opcoes, certa, de + 2), y: -0.25, type: 'none' }],
});

export default {
  estilo: 'C',
  tema: 'QUIZ DO BOLSO',
  handle: '@ESTEREOLUDICO',
  segs: [
    'Quiz do bolso: você acerta as *4*?',                       // 0
    'Comenta quantas você acertou.',                            // 1
    'Quanto é o salário mínimo em *2026*?',                     // 2  P1
    'Três... dois... um...',                                    // 3
    'Resposta: *R$ 1.621*.',                                    // 4
    'Qual a chance de ganhar a Mega com *uma* aposta?',         // 5  P2
    'Três... dois... um...',                                    // 6
    'Uma em *50 milhões*.',                                     // 7
    'Seu banco quebrou. O FGC devolve até *quanto*?',           // 8  P3
    'Três... dois... um...',                                    // 9
    'Até *R$ 250 mil* por CPF, em cada banco.',                 // 10
    'Em 2026, quem ganha até quanto *não paga* Imposto de Renda?', // 11 P4
    'Três... dois... um...',                                    // 12
    'Até *R$ 5 mil* por mês.',                                  // 13
    'Acertou as 4? Você manda bem no bolso.',                   // 14
    'Manda pro amigo que acha que sabe tudo.',                  // 15
    'Comenta *ESTÉREO*.',                                       // 16
  ],
  scenes: [
    { from: 0, pill: 'QUIZ', bg: ['#07080b', '#15171d'], cam: { d: 5.4, h: 0.9, ty: 0.6, yaw: -14 }, cam2: { d: 4.4, h: 0.7, yaw: 10 },
      hdr: [{ title: 'Quiz do bolso: você acerta *as 4*?', box: true, until: 1 }, { tag: 'COMENTA QUANTAS ACERTOU', at: 1 }],
      objs: [{ k: 'bigCoin', o: { txt: '?' }, s: 1.1, upd: lt => ({ yaw: lt * 50 }) }], fx: ['sparkle'] },
    { ...P(1, 2, 2, ['#07080b', '#15171d'], ['R$ 1.412', 'R$ 1.621', 'R$ 1.518'], 1, 'R$ 1.621') ,
      hdr: [{ title: 'Quanto é o *salário mínimo* em 2026?', box: true, until: 2 }, ...P(1, 2, 2, [], [], 0, 'R$ 1.621').hdr] },
    { ...P(2, 5, 5, ['#07080b', '#1a1320'], ['1 EM 500 MIL', '1 EM 5 MI', '1 EM 50 MI'], 2, '1 EM 50.063.860'),
      hdr: [{ title: 'Chance de ganhar a *Mega* com 1 aposta?', box: true, until: 2 }, ...P(2, 5, 5, [], [], 0, '1 EM 50.063.860').hdr] },
    { ...P(3, 8, 8, ['#07080b', '#121a20'], ['R$ 50 MIL', 'R$ 250 MIL', 'TUDO'], 1, 'ATÉ R$ 250 MIL'),
      hdr: [{ title: 'Banco quebrou: o *FGC* devolve até quanto?', box: true, until: 2 }, ...P(3, 8, 8, [], [], 0, 'ATÉ R$ 250 MIL').hdr] },
    { ...P(4, 11, 11, ['#07080b', '#1d1a10'], ['R$ 2.824', 'R$ 5 MIL', 'R$ 10 MIL'], 1, 'ATÉ R$ 5 MIL'),
      hdr: [{ title: 'Até quanto *não paga* IR em 2026?', box: true, until: 2 }, ...P(4, 11, 11, [], [], 0, 'ATÉ R$ 5 MIL').hdr] },
    { from: 14, pill: 'PLACAR', bg: ['#07080b', '#132015'], trans: 'pan', cam: { d: 5.6, h: 1.0, orbit: 6 },
      hdr: [{ title: 'Acertou *as 4*?', box: true, until: 1 }, { share: true, at: 1 }, { handlePill: true, at: 2 }, { tag: 'COMENTA ESTÉREO', at: 2 }],
      objs: [{ k: 'trophy', s: 1.1, upd: lt => ({ yaw: lt * 30 }) }], fx: ['confetti'] },
  ],
};
