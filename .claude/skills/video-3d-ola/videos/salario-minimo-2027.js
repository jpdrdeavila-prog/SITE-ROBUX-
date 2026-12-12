// "Salário mínimo de 2027: quanto vai ser?" · ESTILO B (Palco amarelo) · formato "E na sua vida?"
// Atualizado em 12/12/2026 com o INPC de novembro (IBGE, 11/12): 4,89% em 12 meses + 2,5% de ganho real = R$ 1.743 (+R$ 122, +7,53%).
// Fontes: IBGE (INPC), Exame e Folha de Curitiba (conta do R$ 1.743), Agência Câmara (Orçamento previa R$ 1.741). Falta o decreto.
// Contas próprias: MEI = 5% do mínimo (R$ 87,15); INSS de 7,5% sobre 1 mínimo (R$ 130,73). Benefícios no piso acompanham o mínimo (Constituição).
const MESA = 0.78;
const placa = (txt, col) => L => L.card({ txt, w: 0.34, h: 0.22, col, ink: '#fff', legs: false });
// duas pilhas de moedas: hoje e 2027 (a de 2027 cresce quando o valor aparece)
const pilhas = L => {
  const g = L.group();
  const a = L.coinStack({ n: 16, r: 0.11 }); a.position.x = -0.18; g.add(a);
  const b = L.coinStack({ n: 17, r: 0.11, col: '#ffe14a' }); b.position.x = 0.18; g.add(b);
  const ta = L.text({ txt: 'HOJE', h: 0.05, col: '#1d1d25' }); ta.position.set(-0.18, 0.02, 0.16); ta.rotation.x = -Math.PI / 2; g.add(ta);
  const tb = L.text({ txt: '2027', h: 0.05, col: '#1d1d25' }); tb.position.set(0.18, 0.02, 0.16); tb.rotation.x = -Math.PI / 2; g.add(tb);
  g.userData.tick = (t) => { const k = Math.min(1, Math.max(0.0001, (t - SEGA(5)) / 0.8)); b.scale.set(1, k * 1.075, 1); };
  return g;
};

const CAM = {
  geral:  { tx: 0, ty: 0.95, tz: -0.4, d: 6.8, h: 1.6, yaw: -12 },
  quadro: { tx: 0, ty: 1.2, tz: -1.7, d: 4.6, h: 1.1, yaw: 8 },
  pilhas: { tx: 0.05, ty: 0.9, tz: 0.15, d: 2.6, h: 1.0, yaw: -6 },
  placas: { tx: 0.62, ty: 0.9, tz: -0.15, d: 2.4, h: 1.0, yaw: 16 },
  gente:  { tx: -1.35, ty: 0.85, tz: 0.35, d: 4.4, h: 0.7, yaw: -10 },
};

export default {
  estilo: 'B',
  tema: 'SALÁRIO MÍNIMO 2027',
  handle: '@ESTEREOLUDICO',
  fontes: 'IBGE · EXAME · AGÊNCIA CÂMARA',
  legenda: ['PILHA AMARELA = MÍNIMO DE 2027', 'PLACAS = QUEM SOBE JUNTO'],
  set: [
    { make: L => L.box(9, 3.4, 0.1, '#1d1f25', { rd: 0 }), z: -1.85 },
    { make: L => L.card({ txt: 'SALÁRIO\nMÍNIMO', w: 1.3, h: 0.8, col: '#e9e9ee', ink: '#1d1d25', legs: false }), y: 1.2, z: -1.78, s: 0.7, id: 'quadro', anchorY: 0.5 },
    { make: L => L.desk({ w: 1.9 }), id: 'mesa' },
    { make: pilhas, x: 0.05, y: MESA, z: 0.15, id: 'pilhas' },
    { k: 'calculator', x: -0.6, y: MESA, z: 0.2, s: 0.55, yaw: 15, id: 'calc' },
    { make: placa('MEI', '#3d7be0'), x: 0.45, y: MESA, z: -0.2, yaw: -12, id: 'mei' },
    { make: placa('INSS', '#d93c3c'), x: 0.82, y: MESA, z: -0.2, yaw: -18, id: 'inss' },
    { k: 'lamp', x: 0.85, y: MESA, z: -0.45, yaw: 200 },
    { k: 'person', o: { badge: true }, x: -1.15, z: 0.5, s: 0.68, yaw: 25, id: 'pessoa' },
    { k: 'person', o: { glasses: true, col: '#8d92a6' }, x: -1.6, z: 0.1, s: 0.62, yaw: 30, id: 'aposentado' },
  ],
  segs: [
    'Seu salário mínimo vai ganhar *122 reais* em janeiro.', // 0
    'E agora a conta *fechou*.', // 1
    'Quanto vai ser, e quem muda junto?',                    // 2
    'Vem que eu te explico de forma estérea.',               // 3
    'Hoje o mínimo é *R$ 1.621*.',                           // 4
    'Com a inflação de novembro, ele vai pra *R$ 1.743*.', // 5
    'Uma alta de *7,5%*.',                                   // 6
    'O Orçamento previa R$ 1.741: dois reais a menos.',             // 7
    'E não é só quem ganha o mínimo que sente.',             // 8
    'Aposentadoria e BPC no piso sobem *junto*.',            // 9
    'O MEI paga 5% do mínimo: a guia vai pra uns *87 reais*.', // 10
    'E quem ganha um mínimo desconta uns *130 reais* de INSS.', // 11
    'Agora, a conta que ninguém explica:',                     // 12
    'a inflação de 12 meses deu *4,89%*,',     // 13
    'mais *2,5%* de ganho real.',                       // 14
    'Falta só o *decreto* do presidente pra ficar oficial.',                 // 15
    'Traduzindo: *R$ 1.743* a partir de 1º de janeiro.',      // 16
    'Manda pra quem tá contando com esse aumento.',          // 17
    'Comenta *ESTÉREO*.',                                    // 18
  ],
  scenes: [
    { from: 0, pill: 'O MÍNIMO', cam: CAM.geral, cam2: { ...CAM.geral, d: 5.6, yaw: 6 },
      hdr: [{ title: 'Mais *R$ 122* no mínimo', align: 'left', small: true, until: 1 },
            { sticker: 'A CONTA FECHOU', pos: 'mid', at: 1, until: 2 },
            { title: 'Quanto vai ser, e *quem muda junto*?', align: 'left', small: true, at: 2 }],
      callouts: [{ target: 'pilhas', t: 'SALÁRIO MÍNIMO', s: 'HOJE x 2027', dx: 50, dy: -140 }] },
    { from: 3, pill: 'O MÍNIMO', cam: CAM.gente, cam2: { ...CAM.gente, d: 3.3 },
      hdr: [{ title: 'Vem que eu te *explico*', align: 'left', small: true }] },
    { from: 4, pill: 'O VALOR', cam: CAM.pilhas, cam2: { ...CAM.pilhas, d: 2.2, yaw: 6 },
      hdr: [{ big: 'R$ 1.621', sub: 'SALÁRIO MÍNIMO HOJE', until: 1 },
            { big: 'R$ 1.743', sub: 'MÍNIMO DE 2027 · INFLAÇÃO DE NOVEMBRO', at: 1, until: 2, sfx: 'cash' },
            { big: '+7,5%', sub: 'R$ 122 A MAIS', at: 2, until: 3 },
            { card: { head: 'Orçamento previa *R$ 1.741*', lines: ['R$ 2 A MENOS', 'QUE O VALOR NOVO'] }, at: 3 }],
      callouts: [{ target: 'pilhas', t: 'PILHA AMARELA', s: 'O MÍNIMO DE 2027', dx: 40, dy: -150, at: 1 }] },
    { from: 8, pill: 'QUEM SOBE JUNTO', cam: CAM.gente, cam2: { ...CAM.gente, d: 3.0, yaw: -4 },
      hdr: [{ title: 'Não é só *o salário*', align: 'left', small: true, kicker: 'QUEM SENTE', until: 1 },
            { title: 'Aposentadoria e BPC no piso *sobem junto*', align: 'left', small: true, kicker: 'INSS', at: 1 }],
      callouts: [{ target: 'aposentado', t: 'APOSENTADO NO PISO', s: 'RECEBE O NOVO MÍNIMO', dx: 30, dy: -140, at: 1 }] },
    { from: 10, pill: 'MEI E INSS', cam: CAM.placas, cam2: { ...CAM.placas, d: 2.0 },
      hdr: [{ big: 'R$ 87', sub: 'GUIA DO MEI · 5% DO MÍNIMO · ESTIMATIVA', until: 1 },
            { big: 'R$ 130', sub: 'INSS DE QUEM GANHA 1 MÍNIMO · 7,5% · ESTIMATIVA', at: 1 }],
      callouts: [{ target: 'mei', t: 'MEI', s: 'GUIA MAIS CARA', dx: -50, dy: -130 },
                 { target: 'inss', t: 'INSS', s: 'DESCONTO MAIOR', dx: 30, dy: -170, at: 1 }] },
    { from: 12, pill: 'O DETALHE', cam: CAM.quadro, cam2: { ...CAM.quadro, d: 4.9, yaw: 4 },
      hdr: [{ title: 'A conta que *ninguém explica*', align: 'left', small: true, until: 1 },
            { big: '4,89%', sub: 'INFLAÇÃO (INPC) EM 12 MESES · IBGE', at: 1, until: 2 },
            { big: '+2,5%', sub: 'GANHO REAL', at: 2, until: 3 },
            { sticker: 'FALTA: DECRETO', pos: 'mid', at: 3 }],
      fx: ['sparkle'] },
    { from: 16, pill: 'TRADUZINDO', cam: CAM.pilhas, cam2: { ...CAM.pilhas, d: 2.8 },
      hdr: [{ title: '*R$ 1.743* em 1º de janeiro', align: 'left', small: true, kicker: 'TRADUZINDO' }, { seal: 'CONTA FECHADA', at: 0 }],
      callouts: [{ target: 'pilhas', t: 'VALOR NOVO', s: 'A PARTIR DE JANEIRO', dx: 50, dy: -150 }] },
    { from: 17, pill: 'MANDA LÁ', cam: { ...CAM.geral, d: 5.8, h: 1.6, yaw: 0, orbit: 4 },
      hdr: [{ title: 'Quem tá *contando com esse aumento*?', align: 'left', small: true }, { share: true }, { handlePill: true, at: 1 }, { tag: 'COMENTA ESTÉREO', at: 1 }],
      fx: ['coins'] },
  ],
};
