#!/usr/bin/env node
// Biblioteca de itens 3D (engine/biblioteca.js)
//   node scripts/biblioteca.js conta                 -> quantos itens/modelos por categoria
//   node scripts/biblioteca.js busca café preço      -> ids que combinam com as palavras
//   node scripts/biblioteca.js lista comida          -> todos os ids de uma categoria
//   node scripts/biblioteca.js folha [categoria|todos] [--cores] -> folha de prévia (fotos dos modelos)
// No vídeo: objs: [{ item: 'pacote-feijao', x: 0.4, s: 1.6 }]  ou  { item: 'lata', o: { cor: 'azul', txt: 'SUCO' } }
const path = require('path'), fs = require('fs'), { execFileSync } = require('child_process');
const ROOT = path.resolve(__dirname, '..');
(async () => {
  // o motor é ESM e usa THREE no navegador; para listar basta ler o catálogo sem construir modelos
  const lib = await importarCatalogo();
  const [cmd = 'conta', ...args] = process.argv.slice(2);
  const { ITENS, MODELOS, busca } = lib;
  if (cmd === 'conta') {
    const cats = {}; ITENS.forEach(i => { cats[i.cat] ??= { itens: 0, modelos: new Set() }; cats[i.cat].itens++; cats[i.cat].modelos.add(i.modelo); });
    Object.entries(cats).forEach(([c, v]) => console.log(c.padEnd(12), String(v.itens).padStart(4), 'itens', String(v.modelos.size).padStart(4), 'modelos'));
    console.log('TOTAL'.padEnd(12), String(ITENS.length).padStart(4), 'itens', String(MODELOS.length).padStart(4), 'modelos');
  } else if (cmd === 'busca') {
    busca(args.join(' ')).slice(0, 60).forEach(i => console.log(i.id.padEnd(28), i.nome));
  } else if (cmd === 'lista') {
    ITENS.filter(i => !args[0] || i.cat === args[0]).forEach(i => console.log(i.id.padEnd(28), i.nome));
  } else if (cmd === 'folha') {
    const cat = args.find(a => !a.startsWith('--')) || 'todos', cores = args.includes('--cores');
    let ids = ITENS.filter(i => (cat === 'todos' || i.cat === cat) && (cores || !/-(vermelho|laranja|amarelo|verde|azul|roxo|rosa|preto|branco|cinza|marrom|dourado)$/.test(i.id)));
    if (!cores) { const vistos = new Set(); ids = ids.filter(i => !vistos.has(i.modelo) && vistos.add(i.modelo)); }
    ids = ids.map(i => i.id);
    const POR = 9, cenas = [];
    for (let i = 0; i < ids.length; i += POR) cenas.push(ids.slice(i, i + POR));
    const nome = `_catalogo_${cat}`, arq = path.join(ROOT, 'videos', nome + '.js');
    const scenes = cenas.map((grupo, ci) => ({
      t0: ci * 2, pill: `${cat.toUpperCase()} ${ci + 1}/${cenas.length}`, cam: { d: 7.5, h: 3.2, ty: 0.2, push: 0, fov: 30 },
      objs: grupo.map((id, j) => ({ item: id, x: ((j % 3) - 1) * 0.95, z: (Math.floor(j / 3) - 1) * 1.1, o: { tam: 0.75 }, type: 'none', label: id, labelCol: '#ffffff' })),
    }));
    const V = { tema: 'CATÁLOGO', look: 'grafite', bg: ['#24262c', '#3a3d46'], dur: cenas.length * 2, segs: [[0, 0.1, ' ']], scenes, trans: 'pop' };
    fs.writeFileSync(arq, 'export default ' + JSON.stringify(V, null, 1) + ';\n');
    const out = path.join(ROOT, 'videos', 'previa_' + nome);
    fs.rmSync(out, { recursive: true, force: true });
    execFileSync('node', [path.join(__dirname, 'shot.js'), arq, out, ...cenas.map((_, i) => String(i * 2 + 1.2)), '--rapido'], { stdio: 'inherit' });
    console.log(`${ids.length} itens em ${cenas.length} quadros`);
  }
})().catch(e => { console.error(e); process.exit(1); });

// lê só a parte de catálogo de biblioteca.js (sem three.js): avalia DEF e as variações
async function importarCatalogo() {
  const src = fs.readFileSync(path.join(ROOT, 'engine/biblioteca.js'), 'utf8');
  const modelos = [...src.matchAll(/^  (\w+): o =>/gm)].map(m => m[1]);
  const ini = src.indexOf('// ---------- catálogo ----------'), fim = src.indexOf('// procura por id ou nome');
  let cat = src.slice(ini, fim).replace(/export const/g, 'const');
  const CORES = src.match(/export const CORES = (\{[\s\S]*?\});/)[1];
  const fn = new Function(`const CORES = ${CORES}; const M = {${modelos.map(m => `${m}:1`).join(',')}}; const BRA='#f4f4f6', ESC='#2a2a33';\n${cat}\nreturn { ITENS, MODELOS, SEM_ACENTO };`);
  const r = fn();
  r.busca = q => { const t = r.SEM_ACENTO(q).split(/\s+/).filter(Boolean); return r.ITENS.filter(i => t.every(w => r.SEM_ACENTO(`${i.id} ${i.nome} ${i.cat} ${i.tags}`).includes(w))); };
  return r;
}
