#!/usr/bin/env node
// DESIGNER: escolhe o visual do próximo vídeo sem repetir os últimos.
//   node scripts/designer.js            -> lista os looks e marca os usados recentemente
//   node scripts/designer.js sugere     -> sugere 3 looks que não aparecem nos últimos 5 vídeos
//   node scripts/designer.js folha      -> prévia de todos os looks (videos/previa__looks/contact.jpg)
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..'), VID = path.join(ROOT, 'videos');
const src = fs.readFileSync(path.join(ROOT, 'engine/looks.js'), 'utf8');
const LOOKS = [...src.matchAll(/^  '([\w-]+)':\s*\{ nome: '([^']+)'/gm)].map(m => ({ id: m[1], nome: m[2] }));
const vids = fs.readdirSync(VID).filter(f => f.endsWith('.js') && !f.startsWith('_') && !f.startsWith('exemplo'))
  .map(f => ({ f, t: fs.statSync(path.join(VID, f)).mtimeMs, s: fs.readFileSync(path.join(VID, f), 'utf8') }))
  .sort((a, b) => b.t - a.t);
const usado = v => (v.s.match(/look:\s*'([\w-]+)'/) || [])[1] || ({ A: 'mundo-colorido', B: 'palco-amarelo', C: 'neon-lima' })[(v.s.match(/estilo:\s*'(\w)'/) || [])[1]] || null;
const recentes = vids.slice(0, 5).map(usado).filter(Boolean);
const cmd = process.argv[2] || 'lista';
if (cmd === 'lista') {
  LOOKS.forEach(l => console.log((recentes.includes(l.id) ? '× ' : '  ') + l.id.padEnd(18), l.nome));
  console.log(`\n× = usado nos últimos 5 vídeos (${recentes.join(', ') || 'nenhum'})`);
} else if (cmd === 'sugere') {
  const livres = LOOKS.filter(l => !recentes.includes(l.id));
  const dia = Math.floor(Date.now() / 864e5);
  const pick = [0, 7, 15].map(k => livres[(dia + k) % livres.length]);
  console.log('Recentes:', recentes.join(', ') || 'nenhum');
  console.log('Sugestões:'); pick.forEach(l => console.log(`  look: '${l.id}'   // ${l.nome}`));
} else if (cmd === 'folha') {
  // um vídeo de 1 cena por look, com os mesmos 3 itens, para comparar
  const scenes = LOOKS.map((l, i) => ({ t0: i * 2, pill: l.nome.toUpperCase(), look: l.id,
    hdr: [{ title: `look: *${l.id}*`, small: true }],
    objs: [{ item: 'sacoDinheiro', x: -0.6, s: 2 }, { item: 'grafico', x: 0.55, s: 2.2 }, { item: 'celular', x: 0, z: 0.6, s: 1.6 }] }));
  const arq = path.join(VID, '_looks.js');
  fs.writeFileSync(arq, `import { LOOKS } from '/engine/looks.js';\nconst V = ${JSON.stringify({ tema: 'LOOKS', dur: LOOKS.length * 2, segs: [[0, 0.1, ' ']], trans: 'pop', scenes }, null, 1)};\n` +
    `V.scenes.forEach(s => { const L = LOOKS[s.look]; s.bg = L.bg || L.bgs[0]; s.acc = L.acc || L.accs[0]; });\nexport default V;\n`);
  const out = path.join(VID, 'previa__looks'); fs.rmSync(out, { recursive: true, force: true });
  execFileSync('node', [path.join(__dirname, 'shot.js'), arq, out, ...LOOKS.map((_, i) => String(i * 2 + 1.2)), '--rapido'], { stdio: 'inherit' });
}
