// Escritório do Estúdio em estilo "jogo fofo": maquete 3D vista de cima (câmera isométrica),
// cores claras, móveis arredondados e bonequinhos de pelúcia laranja que são os agentes.
// Uso: import { criarEscritorio } from './escritorio3d.js';
//      const sala = criarEscritorio(div, [{ id, nome, cor }], { aoTocar: id => ... });
//      sala.estado({ pesquisador: { status: 'rodando', fala: '...' }, _festa: true, _log: 'linha nova do terminal' });
// status: 'rodando' (digita rápido), 'esperando' (digita devagar), 'ok' (terminou), 'aguardando' (acena: precisa de você)
// Vida: quem está livre busca café no balcão; quem termina leva o papel ao próximo; vídeo pronto = festa com confete.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const LARANJA = '#f47a2c';
const CAFE_CADA = 9;
const VEL_ANDAR = 1.4;
const suave = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
const lerp = (a, b, k) => a + (b - a) * k;
const angDif = (a, b) => { let d = (b - a) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };

export function criarEscritorio(box, mesas, opcoes = {}) {
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const celular = Math.min(innerWidth, innerHeight) < 700 || /Android|iPhone|iPad/i.test(navigator.userAgent);
  if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
  const cv = document.createElement('canvas'); cv.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab';
  const camadaTxt = document.createElement('div'); camadaTxt.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden';
  box.append(cv, camadaTxt);

  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, celular ? 1.5 : 2));
  renderer.setClearColor(0x000000, 0);
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.0;
  const cena = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);

  // ---------- utilidades ----------
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, metalness: 0, ...o });
  const basico = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
  const geoCache = {};
  const caixa = (w, h, d, m, r = 0, sombra = true) => {
    const k = [w, h, d, r].join();
    const g = geoCache[k] ||= r ? new RoundedBoxGeometry(w, h, d, 4, Math.min(r, Math.min(w, h, d) / 2 - 0.001)) : new THREE.BoxGeometry(w, h, d);
    const me = new THREE.Mesh(g, m); me.castShadow = sombra; me.receiveShadow = true; return me;
  };
  const cil = (rt, rb, h, m, seg = 24, sombra = true) => { const me = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m); me.castShadow = sombra; me.receiveShadow = true; return me; };
  const por = (o, x, y, z, ry = 0, pai = cena) => { o.position.set(x, y, z); o.rotation.y = ry; pai.add(o); return o; };
  const canvasTex = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return { c, g: c.getContext('2d'), t }; };
  const arred = (g, x, y, w, h, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
  const pelo = canvasTex(128, 128);
  for (let i = 0; i < 9000; i++) { const v = 140 + Math.random() * 115 | 0; pelo.g.fillStyle = `rgb(${v},${v},${v})`; pelo.g.fillRect(Math.random() * 128, Math.random() * 128, 1, 2); }
  pelo.t.wrapS = pelo.t.wrapT = THREE.RepeatWrapping; pelo.t.colorSpace = THREE.NoColorSpace;
  const MAT_PELUCIA = mat(LARANJA, { roughness: 1, bumpMap: pelo.t, bumpScale: 0.7 });
  const MAT_OLHO = mat('#1a1614', { roughness: 0.35 });
  const MAT_BOCHECHA = mat('#ff9f8a', { roughness: 1 });

  // ---------- a maquete ----------
  const LX = 5.6, LZ = 4.6, ALT = 2.7, ESP = 0.22;
  // base (como um bloco de maquete) e piso de madeira clara
  por(caixa(LX * 2 + 0.5, 0.4, LZ * 2 + 0.5, mat('#e9dcc8'), 0.12, false), 0, -0.25, 0);
  const piso = canvasTex(1024, 1024);
  { const g = piso.g; for (let y = 0; y < 1024; y += 64) for (let x = (y / 64 % 2) * -180; x < 1024; x += 360) { const v = Math.random() * 14 | 0; g.fillStyle = `rgb(${226 + v},${196 + v},${156 + v})`; g.fillRect(x + 1, y + 1, 357, 62); for (let k = 0; k < 8; k++) { g.fillStyle = `rgba(150,100,60,${0.05 + Math.random() * 0.06})`; g.fillRect(x, y + Math.random() * 62, 358, 1); } } }
  piso.t.wrapS = piso.t.wrapT = THREE.RepeatWrapping; piso.t.repeat.set(2.4, 2);
  const chao = caixa(LX * 2, 0.08, LZ * 2, mat('#ffffff', { map: piso.t, roughness: 0.75 }), 0, false); por(chao, 0, -0.04, 0);
  // paredes do fundo (-z) e da esquerda (-x), com barrado verde-menta
  const MAT_PAREDE = mat('#f6efe4'), MAT_BARRADO = mat('#bfe4d2'), MAT_RODAPE = mat('#e7d6bf');
  por(caixa(LX * 2 + ESP, ALT, ESP, MAT_PAREDE), 0, ALT / 2, -LZ - ESP / 2);
  por(caixa(ESP, ALT, LZ * 2, MAT_PAREDE), -LX - ESP / 2, ALT / 2, 0);
  por(caixa(LX * 2, 0.9, 0.03, MAT_BARRADO, 0, false), 0, 0.45, -LZ + 0.015);
  por(caixa(0.03, 0.9, LZ * 2, MAT_BARRADO, 0, false), -LX + 0.015, 0.45, 0);
  por(caixa(LX * 2, 0.06, 0.05, MAT_RODAPE, 0, false), 0, 0.93, -LZ + 0.03);
  por(caixa(0.05, 0.06, LZ * 2, MAT_RODAPE, 0, false), -LX + 0.03, 0.93, 0);

  // janela grande na parede esquerda (céu com nuvens)
  const ceu = canvasTex(512, 256);
  { const g = ceu.g, gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#8fd0ff'); gr.addColorStop(1, '#d9f1ff'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256);
    g.fillStyle = '#ffffff'; [[90, 70], [300, 50], [420, 110], [190, 130]].forEach(([x, y]) => { for (let k = 0; k < 4; k++) { g.beginPath(); g.arc(x + k * 22, y + (k % 2) * 6, 24, 0, 7); g.fill(); } });
    g.fillStyle = '#9fd39a'; g.beginPath(); g.ellipse(256, 300, 400, 90, 0, 0, 7); g.fill(); }
  const janela = new THREE.Group(); por(janela, -LX + 0.02, 1.55, -1.2, Math.PI / 2);
  { const vid = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.3), basico('#fff', { map: ceu.t })); vid.position.z = 0.01; janela.add(vid);
    const MAT_MOLD = mat('#ffffff'); [[0, 0.68, 3.36, 0.1], [0, -0.68, 3.36, 0.1], [-1.65, 0, 0.1, 1.46], [1.65, 0, 0.1, 1.46], [0, 0, 0.06, 1.3]].forEach(([x, y, w, h]) => { const m = caixa(w, h, 0.08, MAT_MOLD, 0.02, false); m.position.set(x, y, 0.04); janela.add(m); });
    const peit = caixa(3.4, 0.07, 0.25, MAT_MOLD, 0.02, false); peit.position.set(0, -0.72, 0.12); janela.add(peit);
    [-1.1, 0, 1.0].forEach((x, k) => { const vaso = cil(0.08, 0.06, 0.13, mat(['#ff8f7a', '#7fb7ff', '#ffd36e'][k]), 14, false); vaso.position.set(x, -0.62, 0.15); janela.add(vaso); const f = new THREE.Mesh(new THREE.SphereGeometry(0.1, 12, 10), mat('#5cbf73')); f.position.set(x, -0.48, 0.15); janela.add(f); }); }

  // telão no fundo: andamento do vídeo
  const telao = canvasTex(1024, 540);
  const telaoG = new THREE.Group(); por(telaoG, -0.6, 1.55, -LZ + 0.02);
  { const mold = caixa(3.3, 1.8, 0.08, mat('#2a2d36', { roughness: 0.5 }), 0.06); mold.position.z = 0.04; telaoG.add(mold);
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(3.12, 1.64), basico('#fff', { map: telao.t })); sc.position.z = 0.085; telaoG.add(sc); }
  // terminal na parede (o "Codex": o código sendo digitado)
  const term = canvasTex(640, 640);
  const termG = new THREE.Group(); por(termG, 2.6, 1.6, -LZ + 0.02);
  { const mold = caixa(1.6, 1.6, 0.08, mat('#2a2d36', { roughness: 0.5 }), 0.06); mold.position.z = 0.04; termG.add(mold);
    const sc = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 1.48), basico('#fff', { map: term.t })); sc.position.z = 0.085; termG.add(sc); }
  // letreiro ESTÉREO (neon laranja) acima do balcão
  const neon = canvasTex(1024, 256);
  { const g = neon.g; g.font = '700 160px "Space Grotesk", Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#ff8a3a'; g.shadowBlur = 36; g.fillStyle = '#ff9a52'; g.fillText('ESTÉREO', 512, 130); g.shadowBlur = 0; g.fillStyle = '#ffe2c8'; g.fillText('ESTÉREO', 512, 130); }
  por(new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.48), basico('#fff', { map: neon.t, transparent: true })), 4.6, 2.35, -LZ + 0.03);

  // balcão de café no canto do fundo à direita
  const MAT_BRANCO = mat('#ffffff', { roughness: 0.6 }), MAT_MADEIRA = mat('#c98f5b', { roughness: 0.8 });
  por(caixa(2.0, 0.85, 0.6, MAT_BRANCO, 0.06), 4.5, 0.425, -LZ + 0.35);
  por(caixa(2.08, 0.06, 0.66, MAT_MADEIRA, 0.03), 4.5, 0.88, -LZ + 0.35);
  const maquina = new THREE.Group(); por(maquina, 4.15, 0.91, -LZ + 0.32);
  { const c = caixa(0.42, 0.5, 0.36, mat('#ff6f61', { roughness: 0.5 }), 0.08); c.position.y = 0.25; maquina.add(c);
    const bico = caixa(0.1, 0.08, 0.08, mat('#3a3d46'), 0.02); bico.position.set(0, 0.2, 0.18); maquina.add(bico);
    const luz = new THREE.Mesh(new THREE.CircleGeometry(0.035, 16), basico('#7dffb0')); luz.position.set(0.12, 0.38, 0.181); maquina.add(luz); }
  const MAT_CANECA = mat('#ffffff', { roughness: 0.4 });
  [4.75, 4.95, 5.15].forEach((x, k) => { const c = cil(0.045, 0.04, 0.1, mat(['#7fb7ff', '#ffd36e', '#b9a3ff'][k], { roughness: 0.4 }), 14); por(c, x, 0.96, -LZ + 0.32); });
  const PONTO_CAFE = new THREE.Vector3(4.15, 0, -LZ + 1.05);

  // cantinho de descanso: tapete redondo, sofá, pufe, planta, estante na parede esquerda
  por(cil(1.25, 1.25, 0.02, mat('#ffd9a8', { roughness: 1, bumpMap: pelo.t, bumpScale: 0.2 }), 40, false), -3.9, 0.012, 3.0);
  const sofa = new THREE.Group(); por(sofa, -4.9, 0, 3.0, Math.PI / 2);
  { const MS = mat('#7cc7bd', { roughness: 1, bumpMap: pelo.t, bumpScale: 0.25 });
    [[0, 0.2, 0, 1.9, 0.4, 0.8], [0, 0.55, -0.32, 1.9, 0.5, 0.2], [-0.95, 0.38, 0, 0.22, 0.42, 0.8], [0.95, 0.38, 0, 0.22, 0.42, 0.8]].forEach(([x, y, z, w, h, d]) => { const p = caixa(w, h, d, MS, 0.1); p.position.set(x, y, z); sofa.add(p); });
    [-0.45, 0.45].forEach((x, k) => { const a = caixa(0.38, 0.32, 0.12, mat(['#ffd36e', '#ff9f8a'][k]), 0.06); a.position.set(x, 0.58, -0.18); a.rotation.x = -0.25; sofa.add(a); }); }
  por(cil(0.3, 0.3, 0.34, mat('#ff9f8a', { roughness: 1 }), 24), -3.2, 0.17, 2.4);
  por(cil(0.38, 0.38, 0.05, MAT_MADEIRA, 28), -3.6, 0.34, 3.4); por(cil(0.05, 0.05, 0.32, MAT_MADEIRA, 10), -3.6, 0.16, 3.4);
  const estante = new THREE.Group(); por(estante, -LX + 0.2, 0, 1.9, Math.PI / 2);
  { for (let k = 0; k < 4; k++) { const pr = caixa(1.5, 0.05, 0.3, MAT_BRANCO, 0.02, false); pr.position.y = 0.05 + k * 0.5; estante.add(pr); }
    [-0.75, 0.75].forEach(x => { const l = caixa(0.05, 1.6, 0.3, MAT_BRANCO, 0.02, false); l.position.set(x, 0.8, 0); estante.add(l); });
    const cores = ['#ff6f61', '#7fb7ff', '#ffd36e', '#5cbf73', '#b9a3ff', '#ff9f8a'];
    const livros = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat('#ffffff', { roughness: 0.8 }), 36), o = new THREE.Object3D(), cor = new THREE.Color();
    for (let i = 0; i < 36; i++) { const k = i % 3, j = Math.floor(i / 3); const h = 0.24 + Math.random() * 0.12; o.position.set(-0.66 + j * 0.11, 0.08 + k * 0.5 + h / 2, 0); o.scale.set(0.09, h, 0.22); o.rotation.z = Math.random() < 0.12 ? 0.18 : 0; o.updateMatrix(); livros.setMatrixAt(i, o.matrix); livros.setColorAt(i, cor.set(cores[i % cores.length])); }
    livros.castShadow = true; estante.add(livros); }
  // plantas fofas (bolinhas)
  const planta = (x, z, s = 1, cor = '#ff8f7a') => { const g = new THREE.Group(); por(g, x, 0, z); g.scale.setScalar(s);
    const v = cil(0.2, 0.15, 0.36, mat(cor, { roughness: 0.7 }), 20); v.position.y = 0.18; g.add(v);
    [[0, 0.62, 0, 0.26], [0.14, 0.5, 0.08, 0.18], [-0.13, 0.52, -0.05, 0.19], [0.03, 0.82, 0.02, 0.17]].forEach(([px, py, pz, r]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), mat('#5cbf73')); b.position.set(px, py, pz); b.castShadow = true; g.add(b); }); };
  planta(-5.0, -3.9, 1.1, '#7fb7ff'); planta(5.1, 3.9, 1.0, '#ffd36e'); planta(-4.9, 4.1, 0.9); planta(3.2, -LZ + 0.35, 0.7, '#b9a3ff');
  // relógio de parede
  const relTex = canvasTex(256, 256);
  const relogioG = new THREE.Mesh(new THREE.CircleGeometry(0.28, 32), basico('#fff', { map: relTex.t })); por(relogioG, 1.55, 2.25, -LZ + 0.03);
  function desenharRelogio() { const g = relTex.g, h = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Sao_Paulo' }));
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(128, 128, 126, 0, 7); g.fill(); g.lineWidth = 12; g.strokeStyle = '#2a2d36'; g.stroke();
    g.fillStyle = '#2a2d36'; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; g.fillRect(128 + Math.sin(a) * 100 - 4, 128 - Math.cos(a) * 100 - 4, 8, 8); }
    const ponteiro = (a, L, w, c) => { g.strokeStyle = c; g.lineWidth = w; g.lineCap = 'round'; g.beginPath(); g.moveTo(128, 128); g.lineTo(128 + Math.sin(a) * L, 128 - Math.cos(a) * L); g.stroke(); };
    ponteiro((h.getHours() % 12 + h.getMinutes() / 60) / 12 * Math.PI * 2, 60, 12, '#2a2d36'); ponteiro(h.getMinutes() / 60 * Math.PI * 2, 88, 8, '#f47a2c'); relTex.t.needsUpdate = true; }
  desenharRelogio(); setInterval(desenharRelogio, 30000);

  // luzes: suaves, uma só com sombra (estática)
  cena.add(new THREE.HemisphereLight('#ffffff', '#f2d9c0', 1.35));
  const sol = new THREE.DirectionalLight('#fff3e2', 1.7); sol.position.set(-6, 10, 5); sol.target.position.set(0, 0, 0);
  sol.castShadow = true; sol.shadow.mapSize.set(celular ? 1024 : 2048, celular ? 1024 : 2048);
  Object.assign(sol.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 }); sol.shadow.bias = -0.0006; sol.shadow.normalBias = 0.02; sol.shadow.radius = 6;
  cena.add(sol, sol.target);
  const preenchimento = new THREE.DirectionalLight('#ffe8d6', 0.6); preenchimento.position.set(8, 6, 8); cena.add(preenchimento);

  // ---------- mesas e bonequinhos ----------
  const MAT_TAMPO = mat('#ffffff', { roughness: 0.55 }), MAT_PE = mat('#d8c3a5'), MAT_NOTE = mat('#dfe3ea', { metalness: 0.3, roughness: 0.4 });
  const POS = [[-2.7, -1.9], [0, -1.9], [2.7, -1.9], [-2.7, 1.0], [0, 1.0], [2.7, 1.0]];   // assento (o bonequinho olha para +z)
  const novaCaneca = cor => { const c = new THREE.Group(); const m = mat(cor, { roughness: 0.4 }); c.add(cil(0.045, 0.04, 0.1, m, 16)); const a = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.009, 8, 14), m); a.position.x = 0.05; c.add(a); const cf = new THREE.Mesh(new THREE.CircleGeometry(0.038, 14), mat('#6b3f22')); cf.rotation.x = -Math.PI / 2; cf.position.y = 0.046; c.add(cf); return c; };
  const papelTex = canvasTex(128, 176); { const g = papelTex.g; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 128, 176); g.fillStyle = '#f47a2c'; g.fillRect(12, 14, 70, 9); g.fillStyle = '#b9bfcc'; for (let i = 0; i < 10; i++) g.fillRect(12, 36 + i * 13, 60 + Math.random() * 44, 4); }
  const MAT_PAPEL = new THREE.MeshStandardMaterial({ map: papelTex.t, roughness: 0.9 });
  const sombraTex = canvasTex(64, 64); { const g = sombraTex.g, gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(90,60,30,0.35)'); gr.addColorStop(1, 'rgba(90,60,30,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
  const MAT_SOMBRA = new THREE.MeshBasicMaterial({ map: sombraTex.t, transparent: true, depthWrite: false });
  const logoTex = canvasTex(128, 128); { const g = logoTex.g; g.fillStyle = '#dfe3ea'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#f47a2c'; arred(g, 34, 34, 60, 60, 16); g.fill(); g.fillStyle = '#1a1614'; g.fillRect(50, 52, 9, 12); g.fillRect(69, 52, 9, 12); }
  const MAT_TAMPA = new THREE.MeshStandardMaterial({ map: logoTex.t, roughness: 0.4, metalness: 0.2 });
  const alvos = [];

  const ag = mesas.slice(0, 6).map((a, i) => {
    const [x, z] = POS[i];
    const g = new THREE.Group(); g.position.set(x, 0, z); cena.add(g);
    // mesa na frente do bonequinho (+z)
    const tampo = caixa(1.5, 0.07, 0.75, MAT_TAMPO, 0.035); tampo.position.set(0, 0.72, 0.55); g.add(tampo);
    [[-0.68, 0.22], [0.68, 0.22], [-0.68, 0.88], [0.68, 0.88]].forEach(([px, pz]) => { const p = cil(0.03, 0.03, 0.7, MAT_PE, 10); p.position.set(px, 0.35, pz); g.add(p); });
    // cadeira na cor do agente
    const MAT_CAD = mat(a.cor, { roughness: 0.8 });
    const assento = caixa(0.58, 0.1, 0.52, MAT_CAD, 0.05); assento.position.set(0, 0.42, 0.02); g.add(assento);
    const encosto = caixa(0.58, 0.55, 0.09, MAT_CAD, 0.05); encosto.position.set(0, 0.74, -0.27); encosto.rotation.x = -0.08; g.add(encosto);
    const coluna = cil(0.035, 0.035, 0.36, MAT_PE, 10); coluna.position.set(0, 0.2, 0.02); g.add(coluna);
    const base = cil(0.24, 0.24, 0.03, MAT_PE, 20); base.position.set(0, 0.02, 0.02); g.add(base);
    // notebook (a tela fica virada para o bonequinho; de fora se vê a tampa com o logo)
    const note = new THREE.Group(); note.position.set(0, 0.765, 0.5); g.add(note);
    note.add(caixa(0.48, 0.02, 0.32, MAT_NOTE, 0.01));
    const tampa = new THREE.Group(); tampa.position.set(0, 0.01, 0.16); tampa.rotation.x = 0.25; note.add(tampa);
    const lid = caixa(0.48, 0.32, 0.015, MAT_TAMPA, 0.007); lid.position.y = 0.16; tampa.add(lid);
    const brilho = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.28), basico('#9fd1ff', { transparent: true, opacity: 0.0 })); brilho.position.set(0, 0.16, -0.009); brilho.rotation.y = Math.PI; tampa.add(brilho);
    // teclas que acendem quando digita
    const teclas = new THREE.Mesh(new THREE.PlaneGeometry(0.38, 0.12), basico(a.cor, { transparent: true, opacity: 0.0 })); teclas.rotation.x = -Math.PI / 2; teclas.position.set(0, 0.012, -0.04); note.add(teclas);
    // caneca e papéis
    const caneca = novaCaneca(a.cor); caneca.position.set(0.55, 0.81, 0.4); g.add(caneca);
    const pilha = caixa(0.21, 0.025, 0.29, MAT_PAPEL, 0, false); pilha.position.set(-0.5, 0.77, 0.6); pilha.rotation.y = -0.2; g.add(pilha);
    const fumaca = [0, 1, 2].map(() => { const f = new THREE.Mesh(new THREE.SphereGeometry(0.02, 8, 6), new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.6, depthWrite: false })); g.add(f); return f; });

    // ---- bonequinho de pelúcia ----
    const bon = new THREE.Group(); cena.add(bon);
    const quadril = new THREE.Group(); bon.add(quadril);
    const tronco = new THREE.Group(); quadril.add(tronco);
    const corpo = caixa(0.64, 0.64, 0.5, MAT_PELUCIA, 0.16, false); corpo.position.y = 0.36; tronco.add(corpo);
    const olhos = [-0.13, 0.13].map(ox => { const o = caixa(0.1, 0.13, 0.03, MAT_OLHO, 0.015, false); o.position.set(ox, 0.46, 0.25); tronco.add(o); return o; });
    [-0.22, 0.22].forEach(ox => { const b = new THREE.Mesh(new THREE.CircleGeometry(0.045, 16), MAT_BOCHECHA); b.position.set(ox, 0.36, 0.252); tronco.add(b); });
    const cabeca = new THREE.Object3D(); cabeca.position.y = 0.78; tronco.add(cabeca);
    const pernas = [-0.16, 0.16].map(px => { const piv = new THREE.Group(); piv.position.set(px, 0.06, 0.02); quadril.add(piv); const p = caixa(0.18, 0.28, 0.2, MAT_PELUCIA, 0.07, false); p.position.y = -0.13; piv.add(p); return piv; });
    const braco = s => { const ombro = new THREE.Group(); ombro.position.set(s * 0.4, 0.32, 0.02); tronco.add(ombro);
      const sup = caixa(0.17, 0.17, 0.42, MAT_PELUCIA, 0.08, false); sup.position.z = 0.2; ombro.add(sup);
      const mao = new THREE.Group(); mao.position.z = 0.42; ombro.add(mao); mao.add(caixa(0.17, 0.13, 0.13, MAT_PELUCIA, 0.06, false));
      return { ombro, mao }; };
    const bE = braco(-1), bD = braco(1);
    const canecaMao = novaCaneca(a.cor); canecaMao.visible = false; canecaMao.position.set(0, 0.07, 0.06); canecaMao.rotation.y = Math.PI / 2; bD.mao.add(canecaMao);
    const papelMao = caixa(0.21, 0.012, 0.29, MAT_PAPEL, 0, false); papelMao.visible = false; papelMao.position.set(0, 0.08, 0.12); papelMao.rotation.x = -0.4; bD.mao.add(papelMao);
    const sombra = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), MAT_SOMBRA); sombra.rotation.x = -Math.PI / 2; sombra.renderOrder = 1; cena.add(sombra);
    corpo.userData.agente = a.id; alvos.push(corpo);

    const assentoW = new THREE.Vector3(x, 0, z);
    const atras = new THREE.Vector3(x, 0, z - 0.75);
    bon.position.copy(assentoW); bon.rotation.y = 0;

    // etiqueta e balão
    const el = document.createElement('div');
    el.style.cssText = 'position:absolute;left:0;top:0;display:flex;flex-direction:column;align-items:center;gap:5px;font:600 12px Inter,system-ui,sans-serif;white-space:nowrap;will-change:transform;pointer-events:auto;cursor:pointer';
    el.innerHTML = `<div class="b" style="background:#fff;color:#2a2d36;padding:5px 10px;border-radius:12px;box-shadow:0 6px 16px rgba(120,80,40,.18);display:none;position:relative"></div><div style="display:flex;align-items:center;gap:6px;background:#ffffffe6;color:#2a2d36;padding:4px 10px;border-radius:99px;box-shadow:0 4px 12px rgba(120,80,40,.15)"><span style="width:9px;height:9px;border-radius:50%;background:${a.cor}"></span>${a.nome}<span class="s" style="color:#21a35a;font-weight:800"></span></div>`;
    el.addEventListener('click', () => opcoes.aoTocar && opcoes.aoTocar(a.id));
    camadaTxt.append(el);
    return { ...a, i, g, bon, quadril, tronco, corpo, olhos, cabeca, pernas, bE, bD, caneca, canecaMao, papelMao, sombra, fumaca, brilho, teclas, assentoW, atras,
      el, bal: el.querySelector('.b'), sel: el.querySelector('.s'),
      fase: i * 1.37, ritmo: 0.85 + Math.random() * 0.35, sentado: 1, missao: null, andando: false, goleAte: 0, ultimaFala: null, ultimaMarca: null };
  });

  // ---------- rotas (corredores entre as mesas) ----------
  const CORREDORES = [-4.15, -1.35, 1.35, 4.15];
  const corredor = x => CORREDORES.reduce((m, c) => (Math.abs(c - x) < Math.abs(m - x) ? c : m));
  function rotaAte(a, destino) {
    const c = corredor(a.atras.x), cd = corredor(destino.x), p = [new THREE.Vector3(c, 0, a.atras.z)];
    if (cd !== c) p.push(new THREE.Vector3(cd, 0, a.atras.z));
    p.push(new THREE.Vector3(cd, 0, destino.z), destino.clone()); return p;
  }
  function irTomarCafe(a) {
    const ida = rotaAte(a, PONTO_CAFE), volta = [...ida.slice(0, -1).reverse(), a.atras.clone()];
    a.missao = [{ tipo: 'levantar' }, { tipo: 'pegaCaneca' }, { tipo: 'andar', rota: ida, fala: '☕ indo buscar café' }, { tipo: 'olhar', ang: Math.PI }, { tipo: 'esperar', dur: 2.8, fala: '☕ enchendo a caneca' },
      { tipo: 'andar', rota: volta, fala: '☕ hmm, café' }, { tipo: 'olhar', ang: 0 }, { tipo: 'sentar' }, { tipo: 'largaCaneca' }];
  }
  function levarPapel(a, b) {
    const ponto = b.atras.clone().add(new THREE.Vector3(0.7, 0, 0));
    const ida = rotaAte(a, ponto), volta = [...ida.slice(0, -1).reverse(), a.atras.clone()];
    a.missao = [{ tipo: 'levantar' }, { tipo: 'pegaPapel' }, { tipo: 'andar', rota: ida, fala: `📄 levando pro ${b.nome}` }, { tipo: 'olhar', ang: -Math.PI / 2 },
      { tipo: 'entregar', b, dur: 1.6 }, { tipo: 'andar', rota: volta }, { tipo: 'olhar', ang: 0 }, { tipo: 'sentar' }];
  }

  // ---------- telão e terminal ----------
  let st = {}, anterior = {}, festaAte = -1, chaveTelao = '';
  function desenharTelao() {
    const chave = ag.map(a => `${(st[a.id] || {}).status}:${(st[a.id] || {}).fala}`).join('|') + (st._titulo || '');
    if (chave === chaveTelao) return; chaveTelao = chave;
    const g = telao.g, W = 1024, H = 540;
    g.fillStyle = '#fffaf3'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#f47a2c'; g.font = '700 26px Inter, system-ui, sans-serif'; g.fillText('VÍDEO DO DIA', 44, 58);
    g.fillStyle = '#2a2d36'; g.font = '700 40px "Space Grotesk", Inter, system-ui, sans-serif'; g.fillText((st._titulo || 'Estúdio Estéreo').slice(0, 40), 44, 108);
    const feitos = ag.filter(a => (st[a.id] || {}).status === 'ok').length;
    g.fillStyle = '#efe4d4'; arred(g, 44, 132, W - 88, 18, 9); g.fill(); g.fillStyle = '#5cbf73'; arred(g, 44, 132, Math.max(18, (W - 88) * feitos / ag.length), 18, 9); g.fill();
    ag.forEach((a, i) => {
      const col = i % 2, lin = Math.floor(i / 2), x = 44 + col * 480, y = 178 + lin * 116, s = (st[a.id] || {}).status || 'esperando';
      g.fillStyle = '#ffffff'; arred(g, x, y, 456, 100, 20); g.fill(); g.strokeStyle = '#f0e4d2'; g.lineWidth = 3; g.stroke();
      g.fillStyle = a.cor; g.beginPath(); g.arc(x + 40, y + 50, 18, 0, 7); g.fill();
      g.fillStyle = '#2a2d36'; g.font = '700 28px Inter, system-ui, sans-serif'; g.fillText(a.nome, x + 74, y + 44);
      const [rot, cor] = { rodando: ['trabalhando', '#e8891a'], ok: ['pronto ✓', '#21a35a'], aguardando: ['precisa de você', '#d4a000'], esperando: ['na fila', '#9aa0ad'] }[s];
      g.fillStyle = cor; g.font = '600 22px Inter, system-ui, sans-serif'; g.fillText(rot, x + 74, y + 76);
    });
    telao.t.needsUpdate = true;
  }
  // terminal: linhas de código sendo digitadas, letra por letra
  const CMDS = ['$ estudio pesquisar --tema hoje', '→ 12 fontes encontradas', '$ checar fatos --rigoroso', '✓ 10 fatos confirmados', '$ roteiro escrever --estilo B', '→ 20 falas · 68 s', '$ revisar --nota-minima 8', '✓ nota 9/10',
    '$ cenas montar --motor 3d', '→ 9 cenas · sem erro', '$ voz gerar --elevenlabs', '$ render --jobs 3', '→ 2040 quadros', '$ legenda escrever', '$ whatsapp enviar', '✓ entregue'];
  const termLinhas = []; let termAtual = '', termAlvo = CMDS[0], termIdx = 0, termAcc = 0;
  function desenharTerm(t) {
    const g = term.g; g.fillStyle = '#1e2230'; g.fillRect(0, 0, 640, 640);
    g.fillStyle = '#2a3042'; g.fillRect(0, 0, 640, 54); ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(30 + i * 28, 27, 9, 0, 7); g.fill(); });
    g.fillStyle = '#9aa3b8'; g.font = '600 22px "JetBrains Mono", ui-monospace, monospace'; g.fillText('estudio — terminal', 130, 35);
    g.font = '500 25px "JetBrains Mono", ui-monospace, monospace';
    const todas = [...termLinhas, termAtual + ((t * 2 | 0) % 2 ? '▍' : '')];
    todas.slice(-16).forEach((l, k) => { g.fillStyle = l.startsWith('✓') ? '#7dffb0' : l.startsWith('→') ? '#9fd1ff' : '#f3f4f8'; g.fillText(l, 26, 92 + k * 34); });
    term.t.needsUpdate = true;
  }
  function avancarTerm(dt, rapido) {
    termAcc += dt * (rapido ? 38 : 12);
    while (termAcc >= 1) {
      termAcc -= 1;
      if (termAtual.length < termAlvo.length) termAtual += termAlvo[termAtual.length];
      else { termLinhas.push(termAtual); if (termLinhas.length > 40) termLinhas.shift(); termAtual = ''; termIdx = (termIdx + 1) % CMDS.length; termAlvo = CMDS[termIdx]; termAcc -= 8; break; }
    }
  }

  // ---------- confete ----------
  const NC = celular ? 160 : 280;
  const confete = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.07, 0.11), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), NC);
  const cfDados = Array.from({ length: NC }, () => ({ x: (Math.random() - 0.5) * LX * 2, z: (Math.random() - 0.5) * LZ * 2, y0: Math.random() * 5, v: 0.7 + Math.random() * 0.8, r: Math.random() * 6 }));
  { const c = new THREE.Color(), cores = ['#ffd36e', '#5cbf73', '#ff6f61', '#7fb7ff', '#b9a3ff', '#ff9f8a']; for (let i = 0; i < NC; i++) confete.setColorAt(i, c.set(cores[i % cores.length])); }
  confete.visible = false; confete.frustumCulled = false; cena.add(confete);
  const cfO = new THREE.Object3D();

  // ---------- câmera isométrica (arrastar gira um pouco) ----------
  let arrasto = null, desvio = 0, desvioAlvo = 0;
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  cv.addEventListener('pointerdown', e => { arrasto = { x: e.clientX, d: desvioAlvo, moveu: false }; cv.style.cursor = 'grabbing'; });
  addEventListener('pointermove', e => { if (!arrasto) return; const dx = e.clientX - arrasto.x; if (Math.abs(dx) > 6) arrasto.moveu = true; desvioAlvo = Math.max(-0.6, Math.min(0.6, arrasto.d + dx * 0.004)); });
  addEventListener('pointerup', e => {
    if (arrasto && !arrasto.moveu && opcoes.aoTocar) {
      const r = cv.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ptr, cam); const hit = ray.intersectObjects(alvos)[0];
      if (hit) opcoes.aoTocar(hit.object.userData.agente);
    }
    arrasto = null; cv.style.cursor = 'grab';
  });
  let W = 1, H = 1; const asp0 = () => W / H;
  function ajustar() {
    W = box.clientWidth; H = box.clientHeight || W * 0.62;
    renderer.setSize(W, H, false);
    // tamanho da maquete na tela: cabe inteira, deixando espaço para o topo e o rodapé da página
    const asp = W / H;
    // deitado: cabe a altura; em pé: cabe a largura das mesas (os cantos podem sair um pouco)
    const larguraMundo = asp < 1 ? 10.4 : Math.max(11.6 * asp, 15.5), h = larguraMundo / asp;
    cam.left = -larguraMundo / 2; cam.right = larguraMundo / 2; cam.top = h / 2; cam.bottom = -h / 2; cam.updateProjectionMatrix();
    renderer.shadowMap.needsUpdate = true;
  }
  ajustar(); new ResizeObserver(ajustar).observe(box);

  // ---------- animação ----------
  const v = new THREE.Vector3(), relogio = new THREE.Clock();
  let t = 0, visivel = true, proxCafe = 3, vezCafe = 0, ultimaTermTela = 0, ultimoTelao = 0;
  new IntersectionObserver(es => (visivel = es[0].isIntersecting)).observe(box);

  function passoMissao(a, dt) {
    const m = a.missao[0];
    m.t = (m.t || 0) + dt;
    const fim = () => { a.missao.shift(); if (!a.missao.length) a.missao = null; };
    switch (m.tipo) {
      case 'levantar': a.sentado = Math.max(0, a.sentado - dt * 2.2); a.bon.position.lerpVectors(a.assentoW, a.atras, 1 - suave(a.sentado)); if (a.sentado === 0) fim(); break;
      case 'sentar': if (!m.de) m.de = a.bon.position.clone(); a.sentado = Math.min(1, a.sentado + dt * 2.2); a.bon.position.lerpVectors(m.de, a.assentoW, suave(a.sentado)); if (a.sentado === 1) fim(); break;
      case 'pegaCaneca': a.caneca.visible = false; a.canecaMao.visible = true; fim(); break;
      case 'largaCaneca': a.caneca.visible = true; a.canecaMao.visible = false; fim(); break;
      case 'pegaPapel': a.papelMao.visible = true; fim(); break;
      case 'olhar': { const d = angDif(a.bon.rotation.y, m.ang); a.bon.rotation.y += d * Math.min(1, dt * 8); if (Math.abs(d) < 0.05) fim(); break; }
      case 'esperar': if (m.t > m.dur) fim(); break;
      case 'entregar': if (m.t > m.dur * 0.6) a.papelMao.visible = false; if (m.t > m.dur) fim(); break;
      case 'andar': {
        const alvo = m.rota[0]; if (!alvo) { fim(); break; }
        v.subVectors(alvo, a.bon.position); v.y = 0; const dist = v.length();
        if (dist < 0.04) { m.rota.shift(); break; }
        v.normalize(); a.bon.position.addScaledVector(v, Math.min(dist, VEL_ANDAR * dt));
        a.bon.rotation.y += angDif(a.bon.rotation.y, Math.atan2(v.x, v.z)) * Math.min(1, dt * 10);
        a.andando = true; break;
      }
    }
  }

  function quadro() {
    requestAnimationFrame(quadro);
    const dt = Math.min(0.05, relogio.getDelta());
    if (!visivel || document.hidden) return;
    t += dt;
    // câmera: isométrica, balança bem devagar
    desvio += (desvioAlvo - desvio) * Math.min(1, dt * 6);
    const ang = Math.PI / 4 + (reduz ? 0 : Math.sin(t * 0.12) * 0.08) + desvio;
    cam.position.set(Math.sin(ang) * 14, 11.5, Math.cos(ang) * 14);
    cam.lookAt(asp0() < 1 ? 0.6 : 0.2, asp0() < 1 ? 0.0 : 1.0, asp0() < 1 ? 0.3 : -0.2);

    const festa = t < festaAte;
    if (!reduz && t > proxCafe && !festa) {
      proxCafe = t + CAFE_CADA;
      const a = ag[vezCafe % ag.length]; vezCafe++;
      const s = (st[a.id] || {}).status || 'esperando';
      if (!a.missao && (s === 'ok' || s === 'esperando') && !ag.some(o => o !== a && o.missao)) irTomarCafe(a);
      else if (!a.missao) a.goleAte = t + 3.4;
    }
    const alguemDigita = ag.some(a => (st[a.id] || {}).status === 'rodando');
    if (!reduz) avancarTerm(dt, alguemDigita);
    if (t - ultimaTermTela > 1 / 15) { ultimaTermTela = t; desenharTerm(t); }

    ag.forEach(a => {
      const s = (st[a.id] || {}).status || 'esperando';
      a.andando = false;
      if (a.missao) passoMissao(a, dt);
      const emMissao = !!a.missao, m = a.missao && a.missao[0];
      const vel = reduz || emMissao || festa ? 0 : (s === 'rodando' ? 26 : s === 'esperando' ? 8 : 0) * a.ritmo;
      const ph = t * vel + a.fase;
      const tecla = k => Math.max(0, Math.sin(ph + k) + 0.35 * Math.sin(ph * 1.73 + k * 2));
      const sent = suave(a.sentado);
      a.quadril.position.y = lerp(0.3, 0.47, sent);
      a.pernas.forEach((p, k) => { const passo = a.andando ? Math.sin(t * 10 + k * Math.PI) * 0.65 : 0; p.rotation.x = lerp(passo, -1.45, sent); });
      let incl = 0, pula = 0, gira = 0;
      const BASE = 0.2, gole = !emMissao && !festa && t < a.goleAte;
      if (festa) {
        pula = Math.max(0, Math.sin(t * 7 + a.fase)) * 0.14; gira = Math.sin(t * 3 + a.fase) * 0.3;
        a.bE.ombro.rotation.set(-2.7, 0.2, Math.sin(t * 8 + a.fase) * 0.35); a.bD.ombro.rotation.set(-2.7, -0.2, -Math.sin(t * 8 + a.fase) * 0.35);
        a.olhos.forEach(o => (o.scale.y = 0.3));
      } else if (emMissao) {
        const bal = a.andando ? Math.sin(t * 10) * 0.5 : 0, segura = a.canecaMao.visible || a.papelMao.visible;
        a.bE.ombro.rotation.set(0.8 + bal * 0.6, 0.2, -0.45);
        a.bD.ombro.rotation.set(segura ? 0.5 : 0.8 - bal * 0.6, -0.2, segura ? 0 : 0.45);
        if (m && m.tipo === 'entregar') { const k = Math.sin(Math.min(1, m.t / m.dur) * Math.PI); a.bD.ombro.rotation.x = 0.5 - k * 0.45; m.b.bD.ombro.rotation.set(BASE - k * 0.5, -0.1 - k * 0.6, 0); }
        if (m && m.tipo === 'esperar') a.olhos.forEach(o => (o.scale.y = 1 - 0.8 * suave((m.t - 1.2) / 0.3) * suave((m.dur - m.t) / 0.3)));
        else a.olhos.forEach(o => (o.scale.y = 1));
        pula = a.andando ? Math.abs(Math.sin(t * 10)) * 0.04 : 0;
      } else if (s === 'ok') {
        const c = (t + a.fase * 5) % 14, esp = c < 2.2 ? Math.sin(c / 2.2 * Math.PI) : 0;
        a.bE.ombro.rotation.set(lerp(0.75, -2.7, esp), 0.3, 0); a.bD.ombro.rotation.set(lerp(0.75, -2.7, esp), -0.3, 0); incl = -0.12;
        gira = Math.sin(t * 0.8 + a.fase) * 0.25; // gira devagar na cadeira, relaxado
      } else {
        incl = vel ? 0.07 : 0;
        a.bE.ombro.rotation.set(BASE - tecla(0) * 0.09, 0.12, 0);
        if (s === 'aguardando') a.bD.ombro.rotation.set(-2.0, -0.1, Math.sin(t * 7) * 0.45);
        else a.bD.ombro.rotation.set(BASE - tecla(Math.PI) * 0.09, -0.12, 0);
      }
      if (gole) {
        const fc = 3.4 - (a.goleAte - t), sobe = suave(fc / 0.7) * suave((3.4 - fc) / 0.7);
        a.bD.ombro.rotation.set(BASE + (-0.85 - BASE) * sobe, -0.12 - 0.75 * sobe, 0);
        a.canecaMao.visible = sobe > 0.2; a.caneca.visible = !a.canecaMao.visible;
        a.canecaMao.rotation.z = -0.55 * suave((sobe - 0.8) / 0.2);
        a.olhos.forEach(o => (o.scale.y = 1 - 0.82 * suave((sobe - 0.85) / 0.15)));
        incl = -0.1 * sobe;
      } else if (!emMissao) {
        a.canecaMao.visible = false; a.caneca.visible = true; a.canecaMao.rotation.z = 0;
        if (!festa) a.olhos.forEach(o => (o.scale.y = 1));
      }
      if (!gole && !festa && ((t + a.fase * 3) % 4.3) < 0.12) a.olhos.forEach(o => (o.scale.y = 0.12));
      a.tronco.rotation.x += (incl - a.tronco.rotation.x) * Math.min(1, dt * 5);
      if (!emMissao) a.bon.rotation.y += (gira - a.bon.rotation.y) * Math.min(1, dt * 3);
      a.tronco.position.y = Math.sin(t * 1.8 + a.fase) * 0.008 + (vel ? (tecla(0) + tecla(Math.PI)) * 0.005 : 0) + pula;
      a.sombra.position.set(a.bon.position.x, 0.012, a.bon.position.z);
      // brilho da tela no rosto e teclas acendendo
      const trabalhando = s === 'rodando' && !emMissao && !festa;
      a.teclas.material.opacity = trabalhando ? 0.25 + 0.35 * (tecla(0) + tecla(Math.PI)) / 2.7 : 0;
      a.fumaca.forEach((f, k) => { const u = (t * 0.45 + k / 3 + a.fase) % 1; f.visible = a.caneca.visible; f.position.set(0.55 + Math.sin(u * 6 + k) * 0.02, 0.88 + u * 0.25, 0.4); f.material.opacity = 0.55 * (1 - u); f.scale.setScalar(0.7 + u); });
      // etiqueta
      a.cabeca.getWorldPosition(v); v.y += 0.1; v.project(cam);
      a.el.style.transform = `translate(${((v.x * 0.5 + 0.5) * W).toFixed(1)}px,${((-v.y * 0.5 + 0.5) * H).toFixed(1)}px) translate(-50%,-100%)`;
      const fala = festa ? '🎉 vídeo pronto!' : (m && m.fala) || (m && m.tipo === 'entregar' ? '📄 toma, é sua vez!' : '') || (emMissao && a.canecaMao.visible ? '☕ pausa pro café' : '')
        || (gole ? '☕ um golinho' : s === 'aguardando' ? '✋ precisa de você!' : s === 'rodando' ? (st[a.id] || {}).fala || 'trabalhando...' : '');
      if (a.ultimaFala !== fala) { a.ultimaFala = fala; a.bal.textContent = fala; a.bal.style.display = fala ? 'block' : 'none'; }
      const marca = s === 'ok' ? ' ✓' : ''; if (a.ultimaMarca !== marca) { a.ultimaMarca = marca; a.sel.textContent = marca; }
    });
    if (festa || confete.visible) {
      confete.visible = festa;
      if (festa) {
        cfDados.forEach((d, i) => { cfO.position.set(d.x + Math.sin(t * 2 + d.r) * 0.25, ALT + 1.5 - ((t * d.v + d.y0) % 5), d.z); cfO.rotation.set(t * 3 + d.r, t * 2 + d.r, 0); cfO.updateMatrix(); confete.setMatrixAt(i, cfO.matrix); });
        confete.instanceMatrix.needsUpdate = true;
      }
    }
    if (t - ultimoTelao > 0.5) { desenharTelao(); ultimoTelao = t; }
    renderer.render(cena, cam);
  }
  desenharTelao(); desenharTerm(0); renderer.shadowMap.needsUpdate = true; quadro();

  return {
    estado(novo) {
      novo = novo || {};
      ag.forEach((a, i) => {
        const antes = (anterior[a.id] || {}).status, agora = (novo[a.id] || {}).status, prox = ag[i + 1];
        if (antes && antes !== 'ok' && agora === 'ok' && prox && !a.missao && !reduz) levarPapel(a, prox);
      });
      if (novo._festa && !anterior._festa && !reduz) festaAte = t + 8;
      anterior = { ...novo }; st = novo; desenharTelao();
    },
  };
}
