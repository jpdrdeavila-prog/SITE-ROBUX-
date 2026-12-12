// DESIGNER: catálogo de "looks" (paleta + fundo + poeira + transições + luz/foco + câmera).
// Uso no vídeo:  look: 'neon-roxo'   (preenche só o que o vídeo não definiu; cena com bg/acc próprio vence)
//   bg   = fundo de todas as cenas  |  bgs = fundos que se alternam cena a cena  |  accs = destaques alternados
//   trans = lista de transições usadas em rodízio nas cenas sem trans  |  cam = câmera padrão
// Regra: nunca repetir o look dos últimos 5 vídeos (node scripts/designer.js sugere).
export const LOOKS = {
  // ---- escuros com 1 destaque (cara do canal) ----
  'palco-amarelo':  { nome: 'Palco amarelo', acc: '#ffe14a', dust: '#ffe14a', bg: ['#0b0b0d', '#1f2026'], trans: ['move'], fx: { bloom: 0.45, aperture: 0.003, maxblur: 0.009 } },
  'neon-lima':      { nome: 'Neon lima', acc: '#b6ff3b', dust: '#b6ff3b', bg: ['#07080b', '#15171d'], trans: ['pan', 'up'], fx: { bloom: 0.5, aperture: 0.0026, maxblur: 0.008 } },
  'neon-roxo':      { nome: 'Neon roxo', acc: '#c58bff', dust: '#c58bff', bg: ['#0c0716', '#24113f'], trans: ['zoom', 'pan'], fx: { bloom: 0.75, aperture: 0.0024, maxblur: 0.008 } },
  'neon-ciano':     { nome: 'Neon ciano', acc: '#3ff0ff', dust: '#3ff0ff', bg: ['#04101a', '#0b2a3d'], trans: ['pan', 'flash'], fx: { bloom: 0.75, aperture: 0.002, maxblur: 0.007 } },
  'neon-rosa':      { nome: 'Neon rosa', acc: '#ff4fa3', dust: '#ff4fa3', bg: ['#14060f', '#3a0d29'], trans: ['pop', 'pan'], fx: { bloom: 0.7 } },
  'cofre-dourado':  { nome: 'Cofre dourado', acc: '#f2c94c', dust: '#f2c94c', bg: ['#0d0a05', '#2b2110'], trans: ['move', 'zoom'], fx: { bloom: 0.6, aperture: 0.003, maxblur: 0.01 } },
  'alerta-vermelho':{ nome: 'Alerta vermelho', acc: '#ff5a5f', dust: '#ff5a5f', bg: ['#120405', '#3a0b0e'], trans: ['flash', 'pop'], fx: { bloom: 0.6 }, cam: { shake: 0.2 } },
  'dinheiro-verde': { nome: 'Dinheiro verde', acc: '#5dff9e', dust: '#5dff9e', bg: ['#03120a', '#0b3320'], trans: ['up', 'pan'], fx: { bloom: 0.55 } },
  'laranja-fogo':   { nome: 'Laranja fogo', acc: '#ff8a3d', dust: '#ffb020', bg: ['#140803', '#3a1606'], trans: ['up', 'zoom'], fx: { bloom: 0.65 } },
  'azul-banco':     { nome: 'Azul banco', acc: '#5db4ff', dust: '#ffffff', bg: ['#030b1d', '#0b2457'], trans: ['pan'], fx: { bloom: 0.45, aperture: 0.0018 } },
  'meia-noite':     { nome: 'Meia-noite', acc: '#9fb4ff', dust: '#ffffff', bg: ['#020308', '#0b1024'], trans: ['zoom', 'move'], fx: { bloom: 0.8, aperture: 0.0035, maxblur: 0.012 }, cam: { h: 1.2 } },
  'cinema':         { nome: 'Cinema (foco raso)', acc: '#ffd27a', dust: '#ffd27a', bg: ['#050505', '#141414'], trans: ['move', 'zoom'], fx: { bloom: 0.5, aperture: 0.005, maxblur: 0.016 }, cam: { fov: 24, d: 7.6 } },
  // ---- claros / papel ----
  'papel':          { nome: 'Papel claro', acc: '#e8463c', dust: '#9aa3b5', bg: ['#f4efe6', '#e6dccb'], trans: ['pan', 'pop'], fx: { bloom: 0.15 } },
  'estudio-branco': { nome: 'Estúdio branco', acc: '#3d7be0', dust: '#9aa3b5', bg: ['#fafafa', '#e3e6ec'], trans: ['pop', 'pan'], fx: { bloom: 0.12 } },
  'creme-cafe':     { nome: 'Creme e café', acc: '#8a5a34', dust: '#b08a5a', bg: ['#f6ecd9', '#e3cda6'], trans: ['up', 'pan'], fx: { bloom: 0.12 } },
  'menta':          { nome: 'Menta', acc: '#0f8a5f', dust: '#6fbf9f', bg: ['#e9fbf3', '#bfeedd'], trans: ['pop'], fx: { bloom: 0.12 } },
  'lavanda':        { nome: 'Lavanda', acc: '#6a3fd0', dust: '#a58be0', bg: ['#f3eeff', '#d9ccff'], trans: ['zoom', 'pop'], fx: { bloom: 0.12 } },
  'pessego':        { nome: 'Pêssego', acc: '#e0533c', dust: '#e89a80', bg: ['#fff1e8', '#ffd3bd'], trans: ['pan'], fx: { bloom: 0.12 } },
  // ---- coloridos que mudam a cada cena ----
  'mundo-colorido': { nome: 'Mundo colorido', acc: '#7dffb0', bgs: [['#0a0a0c', '#24242c'], ['#2a0b18', '#6a1a2a'], ['#06174a', '#0f3a9a'], ['#06221a', '#0f4d37'], ['#2a1a05', '#6a4510']], trans: ['pan', 'up', 'zoom'], fx: { bloom: 0.55 } },
  'pop-arte':       { nome: 'Pop arte', bgs: [['#ffd23f', '#ffb800'], ['#ff7eb6', '#ff4f9a'], ['#3d7be0', '#2a5cc0'], ['#3fbf6a', '#2a9a52']], accs: ['#1d1d25', '#ffffff', '#ffd23f', '#ffffff'], dust: '#ffffff', trans: ['pop', 'flash'], fx: { bloom: 0.15 } },
  'pastel':         { nome: 'Pastel', bgs: [['#fde2e4', '#fad2e1'], ['#e2ece9', '#bee1e6'], ['#fff1e6', '#fde4cf'], ['#e9e4ff', '#d7d0ff']], accs: ['#d9467a', '#1f8a8a', '#e07b1f', '#6a3fd0'], dust: '#ffffff', trans: ['pan', 'pop'], fx: { bloom: 0.1 } },
  'por-do-sol':     { nome: 'Pôr do sol', bgs: [['#2a0b3d', '#ff6a3d'], ['#3d0b2a', '#ff9e3d'], ['#1a0b3d', '#ff4f6a']], acc: '#ffd23f', dust: '#ffd23f', trans: ['pan', 'up'], fx: { bloom: 0.7 } },
  'oceano':         { nome: 'Oceano', bgs: [['#021a2a', '#05496b'], ['#03283a', '#0a6b8a'], ['#011422', '#053a5a']], acc: '#5dffe0', dust: '#bff8ff', trans: ['up', 'pan'], fx: { bloom: 0.6 } },
  'floresta':       { nome: 'Floresta', bgs: [['#071a0b', '#1c4d23'], ['#0e2410', '#2f6b2a'], ['#0a1d14', '#1d5a3d']], acc: '#d4f04a', dust: '#d4f04a', trans: ['pan', 'zoom'], fx: { bloom: 0.5 } },
  'aurora':         { nome: 'Aurora', bgs: [['#020b1a', '#0b4d4a'], ['#0a061a', '#3a1d6a'], ['#03121a', '#0b6a5a']], acc: '#7dffd4', dust: '#7dffd4', trans: ['zoom', 'pan'], fx: { bloom: 0.85 } },
  'brasil':         { nome: 'Verde e amarelo', bgs: [['#04210f', '#0b5a2a'], ['#0a1a4a', '#183a9a'], ['#04210f', '#0b5a2a']], accs: ['#ffd23f', '#ffd23f', '#ffffff'], dust: '#ffd23f', trans: ['pan', 'up'], fx: { bloom: 0.5 } },
  'retro-80':       { nome: 'Retrô anos 80', bgs: [['#14002a', '#5a0b6a'], ['#0b0b3a', '#2a1a7a']], accs: ['#ff4fd8', '#3ff0ff'], dust: '#ff4fd8', trans: ['flash', 'zoom'], fx: { bloom: 0.9, aperture: 0.002 } },
  'tabloide':       { nome: 'Tabloide', bgs: [['#111111', '#2a2a2a'], ['#e8463c', '#b5241c'], ['#111111', '#2a2a2a']], accs: ['#ffd23f', '#ffffff', '#ffd23f'], dust: '#ffffff', trans: ['flash', 'pop'], fx: { bloom: 0.3 }, cam: { shake: 0.15 } },
  'gelo':           { nome: 'Gelo', bgs: [['#dff3ff', '#a8d8f0'], ['#e8f4ff', '#bcd6f5']], acc: '#1a5aa0', dust: '#ffffff', trans: ['zoom', 'pan'], fx: { bloom: 0.2 } },
  'terra':          { nome: 'Terra e argila', bgs: [['#2a160b', '#6a3a1e'], ['#3a1f0b', '#8a5a2a']], acc: '#ffb36b', dust: '#ffb36b', trans: ['up', 'move'], fx: { bloom: 0.45 } },
  'grafite':        { nome: 'Grafite', bg: ['#1a1b1f', '#33353c'], acc: '#ffffff', dust: '#ffffff', trans: ['move', 'pan'], fx: { bloom: 0.3, aperture: 0.002 } },
  'vinho':          { nome: 'Vinho', bg: ['#14030a', '#4a0b22'], acc: '#ffb3c8', dust: '#ffb3c8', trans: ['zoom', 'pan'], fx: { bloom: 0.55 } },
  'tech-azul':      { nome: 'Tech azul', bgs: [['#020a1a', '#0b2a5a'], ['#04102a', '#123a7a']], acc: '#3ff0ff', dust: '#3ff0ff', trans: ['flash', 'zoom'], fx: { bloom: 0.8 }, cam: { fov: 34 } },
};
export const LISTA_LOOKS = Object.keys(LOOKS);
