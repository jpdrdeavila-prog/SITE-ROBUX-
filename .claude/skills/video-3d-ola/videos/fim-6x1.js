// "Fim da escala 6x1: o que muda na terça" · look pop-arte · formato interativo VERSUS antes × depois
// Fontes: EC 141/2026 (44 h -> 42 h em 16/12/2026; 40 h em 16/12/2027; 2 folgas, uma de preferência no domingo; sem redução de salário/piso)
// STF, liminar do min. Flávio Dino nas ADIs 8041/8042 (12/11/2026, provisória): sem acordo, 42 h em 5 dias de até 8h24; 90 dias para renegociar;
// 180 dias para o Congresso regulamentar micro e pequenas empresas. MTE/Dieese: 14,8 milhões na escala 6x1.
export default {
  tema: 'FIM DA 6x1',
  look: 'pop-arte',
  fontes: 'EC 141/2026 · STF · MTE/DIEESE',
  cam: { d: 6.4, h: 1.1, ty: 0.6 },
  segs: [
    'Na terça-feira, quase *15 milhões* de brasileiros ganham um dia de folga.', // 0
    'A escala seis por um acaba no dia *dezesseis*.',                            // 1
    'Vem que eu te explico de forma estérea.',                                   // 2
    'Hoje a lei deixa até *44 horas* por semana, com uma folga só.',             // 3
    'Agora o máximo cai para *42 horas*, com duas folgas.',                      // 4
    'E em dezembro de 2027 cai de novo: *40 horas*.',                            // 5
    'Uma das folgas, de preferência, no *domingo*.',                             // 6
    'O principal: o salário *não pode cair*. Nem o piso da categoria.',          // 7
    'Passou de 42 horas na semana? Virou *hora extra*.',                         // 8
    'Se a empresa não fechar acordo com o sindicato,',                           // 9
    'ela pode espalhar as 42 horas em cinco dias, de até *8 horas e 24*.',       // 10
    'Do outro lado, pequenos empresários reclamam do *custo*.',                  // 11
    'Por isso o STF deu *90 dias* para renegociar os acordos,',                  // 12
    'e o Congresso tem *180 dias* para criar regras para as pequenas empresas.', // 13
    'Quem já trabalha 40 horas ou menos *não muda nada*.',                       // 14
    'A empresa não mudou? Fala com o *sindicato* ou denuncia no Ministério do Trabalho.', // 15
    'Manda para quem ainda trabalha *seis por um*.',                             // 16
    'Quer aprender a fazer vídeos assim? Comenta *ESTÉREO*.',                    // 17
  ],
  scenes: [
    { from: 0, pill: 'FIM DA 6x1', cam: { d: 7.4, h: 1.8, yaw: -14 }, cam2: { d: 5.8, h: 1.0, yaw: 6 },
      hdr: [{ big: '14,8 MI', sub: 'NA ESCALA 6x1 · MTE/DIEESE', until: 1 },
            { title: 'A 6x1 *acaba* na terça', box: true, at: 1 }, { sticker: '16 DE DEZEMBRO', pos: 'mid', at: 1 }],
      objs: [{ k: 'crowd', o: { n: 12, cols: 4, gap: 0.5, hi: 5, hiCol: '#ffd23f' }, z: -0.6, s: 0.85, type: 'rise' },
             { id: 'cal', k: 'calendar', o: { txt: '16', sub: 'DEZ' }, x: 0.75, z: 0.6, s: 0.9, at: 1, type: 'quica', anim: 'flutua' }] },
    { from: 2, pill: 'FIM DA 6x1', trans: 'pop', cam: { d: 5.2, h: 0.8, yaw: 10 },
      hdr: [{ title: 'Vem que eu te *explico*', box: true }],
      objs: [{ k: 'man', o: { pose: 'aceno' }, s: 0.75, anim: 'respira' },
             { item: 'balaoFala', o: { txt: 'OLHA!' }, x: 0.5, y: 0.9, s: 1.4, type: 'mola', anim: 'flutua' }] },
    { from: 3, pill: 'ANTES × DEPOIS', cam: { d: 6.6, h: 1.3, yaw: 0 }, cam2: { d: 6.0, h: 1.0, yaw: 0 },
      hdr: [{ vs: ['ESCALA *6x1*', 'ESCALA *5x2*'], subs: ['44 H · 1 FOLGA', '42 H · 2 FOLGAS'], ganha: 1, revela: 1 }],
      objs: [{ id: 'relogio', item: 'relogioDespertador-vermelho', x: -0.75, s: 2.4, type: 'tomba', anim: 'treme' },
             { item: 'cracha-azul', x: -0.25, z: 0.5, s: 2, type: 'pendulo' },
             { item: 'sofa-amarelo', x: 0.7, s: 1.4, at: 1, type: 'mola', anim: 'respira' },
             { item: 'vasoPlanta-verde', x: 1.15, z: -0.3, s: 1.6, at: 1, type: 'foguete' }] },
    { from: 5, pill: 'A PRÓXIMA ETAPA', cam: { d: 5.4, h: 1.6, yaw: -20, orbit: 4 },
      hdr: [{ big: '40 H', count: { from: 42, to: 40, suf: ' H', dur: 1.2 }, sub: 'A PARTIR DE 16/12/2027' }],
      objs: [{ id: 'cal', k: 'calendar', o: { txt: '16', sub: 'DEZ 2027' }, x: -0.65, s: 0.9, anim: 'balanca' },
             { item: 'cronometro-azul', x: 0.75, s: 2.2, type: 'gira', anim: 'pulsa' }] },
    { from: 6, pill: 'AS FOLGAS', cam: { d: 5.6, h: 2.2, yaw: 18 }, cam2: { d: 4.8, h: 1.2, yaw: 4 },
      hdr: [{ title: 'Folga *de preferência* no domingo', box: true }],
      objs: [{ item: 'poltrona-roxo', x: -0.45, s: 1.8, type: 'quica' }, { item: 'tapete-rosa', x: -0.3, z: 0.3, s: 1.6, type: 'grow' },
             { item: 'sol', x: 0.55, y: 0.6, s: 1.6, type: 'foguete', anim: 'flutua' },
             { item: 'televisao-azul', x: 0.55, z: -0.5, s: 1.2, o: { txt: 'DOMINGO' }, type: 'vira' }] },
    { from: 7, pill: 'O SALÁRIO', cam: { d: 5.0, h: 1.0, yaw: -6 }, cam2: { d: 4.4, h: 0.8, yaw: 8 },
      hdr: [{ seal: 'CONFIRMADO', sub: 'SALÁRIO E PISO NÃO PODEM CAIR · EC 141' }],
      objs: [{ item: 'escudo-verde', x: 0, z: -0.4, s: 3, type: 'zoomin', anim: 'late' },
             { item: 'carteira', x: -0.65, z: 0.4, s: 2.2, type: 'lancado', from: 'left' },
             { item: 'pilhaNotas', x: 0.6, z: 0.4, s: 2.2, type: 'espiral' }], fx: ['bills'] },
    { from: 8, pill: 'HORA EXTRA', trans: 'flash', cam: { d: 4.8, h: 1.4, yaw: 22 },
      hdr: [{ title: 'Passou de 42 h? *Hora extra*', box: true }],
      objs: [{ id: 'relogio', item: 'relogioDespertador-vermelho', x: -0.4, s: 2.6, anim: ['pulsa', 'treme'] },
             { item: 'sacoDinheiro', x: 0.6, s: 1.8, type: 'moeda', anim: 'flutua' }], fx: ['coins'] },
    { from: 9, pill: 'SEM ACORDO', cam: { d: 6.0, h: 1.4, yaw: -10 }, cam2: { d: 5.2, h: 1.0, yaw: 6 },
      hdr: [{ title: 'Sem acordo com o *sindicato*', box: true, until: 1 },
            { big: '8H24', sub: 'POR DIA, EM 5 DIAS · REGRA PROVISÓRIA DO STF', at: 1, pos: 'top' }],
      objs: [{ item: 'placaTransito-aviso', x: -0.8, s: 1.8, type: 'pendulo', anim: 'balanca' },
             { k: 'bars', o: { vals: [0.84, 0.84, 0.84, 0.84, 0.84], labels: ['SEG', 'TER', 'QUA', 'QUI', 'SEX'], g: lt => (lt - 1.5) / 1.2 }, x: 0.25, z: -0.3, s: 0.9, at: 1, type: 'none' }] },
    { from: 11, pill: 'OS DOIS LADOS', cam: { d: 6.2, h: 1.2, yaw: 14 },
      hdr: [{ tag: 'OS DOIS LADOS' }, { title: 'Pequeno empresário *reclama do custo*', box: true }],
      objs: [{ item: 'mercado-azul', o: { txt: 'MERCADINHO' }, x: -0.2, z: -0.5, s: 1.6, type: 'foguete' },
             { item: 'graficoQueda', x: 0.8, z: 0.3, s: 2, type: 'quica', anim: 'treme' },
             { item: 'maquininha', x: -0.75, z: 0.5, s: 1.8, type: 'gira' }] },
    { from: 12, pill: 'OS PRAZOS', cam: { d: 5.4, h: 1.0, yaw: -16 }, cam2: { d: 4.6, h: 1.2, yaw: 10 },
      hdr: [{ big: '90 DIAS', sub: 'PARA RENEGOCIAR ACORDOS · DECISÃO PROVISÓRIA DO STF', until: 1 },
            { big: '180 DIAS', sub: 'PARA O CONGRESSO · REGRAS DAS PEQUENAS EMPRESAS', at: 1 }],
      objs: [{ item: 'ampulheta', x: -0.45, s: 2.6, type: 'vira', anim: 'balanca' },
             { item: 'prancheta', x: 0.6, s: 2.2, at: 1, type: 'lancado', from: 'right', anim: 'flutua' }] },
    { from: 14, pill: 'QUEM NÃO MUDA', trans: 'pop', cam: { d: 5.0, h: 1.6, yaw: 8 },
      hdr: [{ title: 'Já faz *40 h ou menos*?', box: true }, { stamp: 'NÃO MUDA', stampc: '#ffe14a' }],
      objs: [{ item: 'cadeira-azul', x: -0.3, s: 1.8, type: 'quica' }, { item: 'computador', x: 0.4, s: 1.6, o: { txt: '40 H' }, type: 'gelatina' }] },
    { from: 15, pill: 'NO SEU BOLSO', cam: { d: 5.6, h: 1.2, yaw: -12 }, cam2: { d: 4.6, h: 0.9 },
      hdr: [{ title: 'A empresa não mudou?', box: true, kicker: 'NO SEU BOLSO', t1: 2 },
            { title: 'Procure o *sindicato* ou o *Ministério do Trabalho*', box: true, kicker: 'O QUE FAZER', t0: 2 }],
      objs: [{ item: 'megafone', x: -0.5, s: 1.5, type: 'mola', anim: 'treme' },
             { item: 'pastaArquivo-vermelho', o: { txt: 'DENÚNCIA' }, x: 0.55, s: 1.3, type: 'tomba' }] },
    { from: 16, pill: 'COMPARTILHA', cam: { d: 5.0, h: 0.9 },
      hdr: [{ title: 'Manda pra quem ainda faz *6x1*', box: true }, { share: true }],
      objs: [{ item: 'celular', o: { txt: '6x1?' }, x: -0.1, s: 2.6, type: 'gira', anim: 'flutua' },
             { item: 'notificacao', x: 0.6, y: 0.9, s: 2, type: 'mola', anim: 'late' }] },
    { from: 17, pill: 'ESTÉREO', trans: 'flash', cam: { d: 5.4, h: 1.0, orbit: 6 },
      hdr: [{ title: 'Comenta *ESTÉREO*', box: true }],
      objs: [{ item: 'balao-roxo', x: -0.75, s: 2.2, type: 'foguete', anim: 'flutua' },
             { item: 'presente-vermelho', x: 0.05, s: 2.2, type: 'quica', anim: 'danca' },
             { item: 'estrela3d-amarelo', x: 0.8, s: 2, type: 'gira', anim: 'gira' }], fx: ['confetti'] },
  ],
};
