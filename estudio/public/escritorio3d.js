// Escritório 3D do Estúdio: sala de startup com bonequinhos de pelúcia laranja trabalhando.
// Uso: import { criarEscritorio } from './escritorio3d.js';
//      const sala = criarEscritorio(div, [{ id, nome, cor }], { aoTocar: id => ... });
//      sala.estado({ pesquisador: { status: 'rodando', fala: '...' }, _festa: true });
// status: 'rodando' (digita rápido), 'esperando' (digita devagar), 'ok' (terminou), 'aguardando' (acena: precisa de você)
// Vida: quem está livre vai buscar café na máquina; quem termina leva o papel até o próximo; vídeo pronto = festa.
// Leveza: sombras dos móveis calculadas uma vez, sombra "de mentira" nos bonequinhos, sem pós-processamento.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const LARANJA = '#f26a21';
const CAFE_CADA = 9;                     // a cada 9 s alguém toma café
const VEL_ANDAR = 1.5;                   // m/s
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

  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, celular ? 1.5 : 1.75));
  const ANISO = renderer.capabilities.getMaxAnisotropy();
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = celular ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.12;
  const cena = new THREE.Scene(); cena.background = new THREE.Color('#141519');
  const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 400);

  // ---------- utilidades ----------
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0, ...o });
  const basico = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
  const geoCache = {};
  const caixa = (w, h, d, m, r = 0, sombra = true) => {
    const k = [w, h, d, r].join();
    const g = geoCache[k] ||= r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d);
    const me = new THREE.Mesh(g, m); me.castShadow = sombra; me.receiveShadow = true; return me;
  };
  const por = (o, x, y, z, ry = 0) => { o.position.set(x, y, z); o.rotation.y = ry; cena.add(o); return o; };
  const canvasTex = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = ANISO; return { c, g: c.getContext('2d'), t }; };
  const pelo = canvasTex(128, 128);
  for (let i = 0; i < 9000; i++) { const v = 120 + Math.random() * 135 | 0; pelo.g.fillStyle = `rgb(${v},${v},${v})`; pelo.g.fillRect(Math.random() * 128, Math.random() * 128, 1, 2); }
  pelo.t.wrapS = pelo.t.wrapT = THREE.RepeatWrapping; pelo.t.colorSpace = THREE.NoColorSpace;
  const MAT_PELUCIA = mat(LARANJA, { roughness: 1, bumpMap: pelo.t, bumpScale: 0.9 });
  const MAT_OLHO = mat('#0b0b0c', { roughness: 0.5 });

  // ---------- a sala ----------
  const LX = 8, LZ = 7, ALT = 3.3;
  // piso de madeira
  const piso = canvasTex(1024, 1024);
  { const g = piso.g; for (let y = 0; y < 1024; y += 64) for (let x = (y / 64 % 2) * -200; x < 1024; x += 400) { const v = 70 + Math.random() * 22 | 0; g.fillStyle = `rgb(${v + 18},${v},${v - 14})`; g.fillRect(x, y, 398, 62); for (let k = 0; k < 14; k++) { g.fillStyle = `rgba(0,0,0,${0.05 + Math.random() * 0.06})`; g.fillRect(x, y + Math.random() * 62, 398, 1); } } }
  piso.t.wrapS = piso.t.wrapT = THREE.RepeatWrapping; piso.t.repeat.set(4, 3.5);
  const sala = new THREE.Mesh(new THREE.BoxGeometry(LX * 2, ALT, LZ * 2), [
    mat('#43454c'), mat('#43454c'), mat('#141518'), mat('#ffffff', { map: piso.t, roughness: 0.7 }), mat('#2b2d33'), mat('#3a3c43'),
  ]);
  sala.material.forEach(m => (m.side = THREE.BackSide)); // casa de bonecas: a parede do lado da câmera some
  sala.position.y = ALT / 2; sala.receiveShadow = true; cena.add(sala);
  // carpete cinza sob as mesas
  por(caixa(10.4, 0.015, 7, mat('#4a4d55', { roughness: 1, bumpMap: pelo.t, bumpScale: 0.25 }), 0, false), 0, 0.008, 0);

  // fitas de LED no teto (com halo barato no lugar do bloom)
  const MAT_LED = basico('#f4f8ff');
  const MAT_HALO = basico('#cfe0ff', { transparent: true, opacity: 0.14, blending: THREE.AdditiveBlending, depthWrite: false });
  const fita = (x1, z1, x2, z2) => {
    const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz), ang = -Math.atan2(dz, dx);
    const m = new THREE.Mesh(new THREE.BoxGeometry(L, 0.03, 0.05), MAT_LED); por(m, (x1 + x2) / 2, ALT - 0.02, (z1 + z2) / 2, ang);
    const h = new THREE.Mesh(new THREE.PlaneGeometry(L, 0.5), MAT_HALO); h.rotation.set(Math.PI / 2, 0, -ang); h.position.set(m.position.x, ALT - 0.04, m.position.z); cena.add(h);
  };
  fita(-6, -5, 6, -5); fita(-6, 5, 6, 5); fita(-6, -5, -6, 5); fita(6, -5, 6, 5);
  fita(-6, -5, 0, 0); fita(6, -5, 0, 0); fita(-6, 5, 0, 0); fita(6, 5, 0, 0);

  // parede de ripas de madeira atrás do telão (instanciada: 1 desenho para 90 ripas)
  { const n = 90, ripas = new THREE.InstancedMesh(new THREE.BoxGeometry(0.045, ALT - 0.1, 0.05), mat('#7a5a3e', { roughness: 0.75 }), n), o = new THREE.Object3D();
    for (let i = 0; i < n; i++) { o.position.set(-4.45 + i * 0.1, ALT / 2, -LZ + 0.04); o.updateMatrix(); ripas.setMatrixAt(i, o.matrix); }
    ripas.receiveShadow = true; cena.add(ripas); }
  // palco, fita azul e telão
  por(caixa(7, 0.22, 1.6, mat('#2a2b30'), 0, false), 0, 0.11, -LZ + 0.8);
  por(new THREE.Mesh(new THREE.BoxGeometry(7, 0.03, 0.03), basico('#5b9bff')), 0, 0.23, -LZ + 1.6);
  const haloAzul = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 0.9), basico('#3b82f6', { transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false })); haloAzul.rotation.x = -Math.PI / 2; por(haloAzul, 0, 0.02, -LZ + 1.9);
  haloAzul.rotation.x = -Math.PI / 2;
  const telao = canvasTex(2048, 896);
  por(new THREE.Mesh(new THREE.PlaneGeometry(6.2, 2.7), basico('#fff', { map: telao.t, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })), 0, 1.85, -LZ + 0.13);
  por(caixa(6.35, 2.85, 0.06, mat('#0c0d10'), 0, false), 0, 1.85, -LZ + 0.07);

  // letreiro neon ESTÉREO + balcão de café (lado direito da parede do telão)
  const neon = canvasTex(1024, 256);
  { const g = neon.g; g.font = '700 150px "Space Grotesk", Inter, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#ff7a2a'; g.shadowBlur = 40; g.fillStyle = '#ffb27a'; g.fillText('ESTÉREO', 512, 128); g.shadowBlur = 0; g.fillStyle = '#fff1e6'; g.fillText('ESTÉREO', 512, 128); }
  por(new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), basico('#fff', { map: neon.t, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })), 5.7, 2.55, -LZ + 0.06);
  por(caixa(2.6, 0.95, 0.6, mat('#e8e6e1', { roughness: 0.5 }), 0.03), 5.7, 0.475, -LZ + 0.4);
  por(caixa(2.7, 0.05, 0.66, mat('#2b2d33', { roughness: 0.35 }), 0.01), 5.7, 0.97, -LZ + 0.4);
  por(caixa(0.5, 0.62, 0.42, mat('#1f2126', { metalness: 0.5, roughness: 0.35 }), 0.04), 5.3, 1.3, -LZ + 0.38);
  por(new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.08), basico('#ffb347')), 5.3, 1.48, -LZ + 0.595);
  const MAT_CANECA = mat('#f2f2f4', { roughness: 0.4 });
  [6.0, 6.25, 6.5].forEach(x => por(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.11, 14), MAT_CANECA), x, 1.05, -LZ + 0.35));
  const PONTO_CAFE = new THREE.Vector3(5.3, 0, -LZ + 1.05);

  // quadro com post-its (esquerda do telão)
  const quadroB = canvasTex(512, 320);
  { const g = quadroB.g; g.fillStyle = "#f3f4f6"; g.fillRect(0, 0, 512, 320); g.fillStyle = '#1d1d25'; g.font = '700 26px Inter, system-ui, sans-serif'; g.fillText('PAUTAS DA SEMANA', 20, 38);
    const cores = ['#ffe14a', '#7dffb0', '#ff8af0', '#7aa8ff', '#ffb347']; for (let i = 0; i < 12; i++) { g.fillStyle = cores[i % 5]; const x = 20 + (i % 6) * 80, y = 60 + Math.floor(i / 6) * 120; g.save(); g.translate(x + 33, y + 50); g.rotate((Math.random() - 0.5) * 0.15); g.fillRect(-33, -45, 66, 90); g.fillStyle = '#0003'; for (let k = 0; k < 4; k++) g.fillRect(-25, -30 + k * 16, 30 + Math.random() * 20, 4); g.restore(); } }
  por(new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.25), new THREE.MeshStandardMaterial({ map: quadroB.t, roughness: 0.6 })), -5.6, 1.7, -LZ + 0.06);
  por(caixa(2.08, 1.33, 0.04, mat('#c9ccd3'), 0, false), -5.6, 1.7, -LZ + 0.03);

  // ---------- janelão de verdade na parede da esquerda: vão na parede + cidade 3D lá fora ----------
  // a face -x da caixa da sala some e a parede é refeita em 4 pedaços em volta do vão
  sala.material[1].visible = false;
  const JZ0 = -3.3, JZ1 = 5.7, JY0 = 0.4, JY1 = 2.95, ESPW = 0.3, MAT_PAREDE_E = mat('#43454c');
  const pedaco = (z0, z1, y0, y1) => por(caixa(ESPW, y1 - y0, z1 - z0, MAT_PAREDE_E), -LX - ESPW / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  pedaco(-LZ, JZ0, 0, ALT); pedaco(JZ1, LZ, 0, ALT); pedaco(JZ0, JZ1, 0, JY0); pedaco(JZ0, JZ1, JY1, ALT);
  // caixilhos de alumínio escuro com profundidade
  const MAT_CAIXILHO = mat('#1b1c20', { metalness: 0.6, roughness: 0.35 });
  const nV = 5; for (let i = 0; i < nV; i++) por(caixa(ESPW + 0.04, JY1 - JY0, 0.07, MAT_CAIXILHO, 0.01), -LX - ESPW / 2, (JY0 + JY1) / 2, JZ0 + (JZ1 - JZ0) * i / (nV - 1));
  por(caixa(ESPW + 0.04, 0.07, JZ1 - JZ0, MAT_CAIXILHO, 0.01), -LX - ESPW / 2, JY0 + 0.035, (JZ0 + JZ1) / 2);
  por(caixa(ESPW + 0.04, 0.07, JZ1 - JZ0, MAT_CAIXILHO, 0.01), -LX - ESPW / 2, JY1 - 0.035, (JZ0 + JZ1) / 2);
  por(caixa(0.06, 0.04, JZ1 - JZ0, MAT_CAIXILHO, 0, false), -LX - ESPW / 2, 2.25, (JZ0 + JZ1) / 2);
  por(caixa(0.32, 0.05, JZ1 - JZ0 + 0.1, mat('#d9d6cf', { roughness: 0.5 }), 0.01), -LX + 0.12, JY0 - 0.02, (JZ0 + JZ1) / 2); // peitoril
  // vidro: quase invisível, com um reflexo diagonal suave
  const reflexo = canvasTex(512, 256);
  { const g = reflexo.g; g.clearRect(0, 0, 512, 256); const gr = g.createLinearGradient(0, 0, 512, 256); gr.addColorStop(0, 'rgba(255,255,255,0.0)'); gr.addColorStop(0.42, 'rgba(255,255,255,0.0)'); gr.addColorStop(0.47, 'rgba(255,255,255,0.22)'); gr.addColorStop(0.52, 'rgba(255,255,255,0.0)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.10)'); gr.addColorStop(0.63, 'rgba(255,255,255,0.0)'); g.fillStyle = gr; g.fillRect(0, 0, 512, 256); }
  const vidro = new THREE.Mesh(new THREE.PlaneGeometry(JZ1 - JZ0, JY1 - JY0), new THREE.MeshBasicMaterial({ map: reflexo.t, color: '#dfefff', transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false }));
  por(vidro, -LX - ESPW / 2, (JY0 + JY1) / 2, (JZ0 + JZ1) / 2, Math.PI / 2);

  // céu (cúpula com degradê) e névoa na distância
  const ceu = canvasTex(16, 512);
  { const g = ceu.g, gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#5f97d6'); gr.addColorStop(0.42, '#a9cbec'); gr.addColorStop(0.5, '#dbe7f1'); gr.addColorStop(0.56, '#c9d4dd'); gr.addColorStop(1, '#8e9aa5'); g.fillStyle = gr; g.fillRect(0, 0, 16, 512); }
  const cupula = new THREE.Mesh(new THREE.SphereGeometry(150, 32, 16), new THREE.MeshBasicMaterial({ map: ceu.t, side: THREE.BackSide, fog: false, toneMapped: false }));
  cena.add(cupula);
  cena.fog = new THREE.Fog('#cdd8e2', 40, 170);
  // chão da cidade lá embaixo (estamos num andar alto)
  const CHAO_CIDADE = -45;
  const ruas = canvasTex(512, 512);
  { const g = ruas.g; g.fillStyle = '#6c737a'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#4c5258'; for (let k = 0; k < 512; k += 64) { g.fillRect(k, 0, 10, 512); g.fillRect(0, k, 512, 10); } g.fillStyle = '#5f8f5a'; for (let k = 0; k < 30; k++) { g.beginPath(); g.arc(Math.random() * 512, Math.random() * 512, 6 + Math.random() * 10, 0, 7); g.fill(); } }
  ruas.t.wrapS = ruas.t.wrapT = THREE.RepeatWrapping; ruas.t.repeat.set(12, 12);
  const chaoC = new THREE.Mesh(new THREE.PlaneGeometry(400, 400), new THREE.MeshBasicMaterial({ map: ruas.t }));
  chaoC.rotation.x = -Math.PI / 2; chaoC.position.set(-120, CHAO_CIDADE, 0); cena.add(chaoC);
  // fachada com janelas (algumas acesas, outras com reflexo do céu)
  const fachada = canvasTex(256, 512);
  { const g = fachada.g; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 256, 512);
    for (let y = 6; y < 512; y += 16) for (let x = 6; x < 256; x += 32) { const r = Math.random(); g.fillStyle = r < 0.12 ? '#fff1c9' : r < 0.55 ? '#9fb6cc' : '#7c90a6'; g.fillRect(x, y, 24, 11); }
    g.fillStyle = 'rgba(0,0,0,0.12)'; for (let y = 0; y < 512; y += 16) g.fillRect(0, y, 256, 2); }
  fachada.t.wrapS = fachada.t.wrapT = THREE.RepeatWrapping;
  const predios = []; // [x, z, largura, profundidade, altura]
  for (let gx = 0; gx < 10; gx++) for (let gz = 0; gz < 14; gz++) {
    if (Math.random() < 0.2) continue;
    const x = -28 - gx * 13 + (Math.random() - 0.5) * 5, z = -80 + gz * 13 + (Math.random() - 0.5) * 5;
    // a maioria abaixo da nossa altura (vemos os telhados), alguns arranha-céus passam do horizonte
    const r = Math.random(), alt = r < 0.75 ? 14 + Math.random() * 24 : r < 0.95 ? 40 + Math.random() * 12 : 56 + Math.random() * 26;
    predios.push([x, z, 7 + Math.random() * 6, 7 + Math.random() * 6, alt]);
  }
  const instPredios = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ map: fachada.t, roughness: 0.6, metalness: 0.1, emissive: '#ffffff', emissiveMap: fachada.t, emissiveIntensity: 0.5 }), predios.length);
  { const o = new THREE.Object3D(), c = new THREE.Color(), tons = ['#d7dce2', '#c4ccd6', '#e6e1d8', '#b8c2cc', '#d0d6dc'];
    predios.forEach(([x, z, w, d, h], i) => { o.position.set(x, CHAO_CIDADE + h / 2, z); o.scale.set(w, h, d); o.updateMatrix(); instPredios.setMatrixAt(i, o.matrix); instPredios.setColorAt(i, c.set(tons[i % tons.length])); }); }
  cena.add(instPredios);
  // topos dos prédios (lajes e caixas d'água) para não parecer bloco liso
  const instTopo = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat('#8d959e'), predios.length);
  { const o = new THREE.Object3D(); predios.forEach(([x, z, w, d, h], i) => { o.position.set(x + w * 0.15, CHAO_CIDADE + h + 1, z - d * 0.1); o.scale.set(w * 0.35, 2, d * 0.35); o.updateMatrix(); instTopo.setMatrixAt(i, o.matrix); }); }
  cena.add(instTopo);

  // TV com gráfico (canto da janela)
  const tvTex = canvasTex(512, 300);
  { const g = tvTex.g; g.fillStyle = '#0d1117'; g.fillRect(0, 0, 512, 300); g.strokeStyle = '#3b82f6'; g.lineWidth = 5; g.beginPath(); let y = 220; g.moveTo(20, y); for (let x = 20; x < 500; x += 30) { y = Math.max(60, y - (Math.random() * 40 - 12)); g.lineTo(x, y); } g.stroke(); g.fillStyle = '#e9e9ee'; g.font = '700 30px Inter, system-ui, sans-serif'; g.fillText('Visualizações', 20, 40); }
  const tv = new THREE.Group(); por(tv, -6.9, 0, -4.3, 1.1);
  const tvTela = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.88), basico('#fff', { map: tvTex.t })); tvTela.position.set(0, 1.55, 0.03); tv.add(tvTela);
  const tvC = caixa(1.58, 0.95, 0.05, mat('#0c0d10'), 0, false); tvC.position.y = 1.55; tv.add(tvC);
  const tvP = caixa(0.08, 1.1, 0.08, mat('#1d1e22')); tvP.position.y = 0.55; tv.add(tvP);
  const tvB = caixa(0.6, 0.04, 0.4, mat('#1d1e22'), 0, false); tvB.position.y = 0.02; tv.add(tvB);

  // cantinho de descanso: tapete, sofá, mesinha, luminária, estante
  por(caixa(3.4, 0.012, 2.3, mat('#c8b79e', { roughness: 1, bumpMap: pelo.t, bumpScale: 0.4 }), 0, false), -5.2, 0.015, 5.2);
  const MAT_SOFA = mat('#2f6f73', { roughness: 1, bumpMap: pelo.t, bumpScale: 0.35 });
  const sofa = new THREE.Group(); por(sofa, -5.2, 0, 6.3, Math.PI);
  [[0, 0.22, 0, 2.6, 0.44, 0.9], [0, 0.62, -0.36, 2.6, 0.5, 0.2], [-1.22, 0.42, 0, 0.18, 0.46, 0.9], [1.22, 0.42, 0, 0.18, 0.46, 0.9]].forEach(([x, y, z, w, h, d]) => { const p = caixa(w, h, d, MAT_SOFA, 0.06); p.position.set(x, y, z); sofa.add(p); });
  [-0.6, 0.6].forEach(x => { const c = caixa(1.1, 0.14, 0.7, mat('#3a8589', { roughness: 1 }), 0.06); c.position.set(x, 0.5, 0.06); sofa.add(c); });
  por(caixa(1.1, 0.06, 0.6, mat('#6b4a32', { roughness: 0.6 }), 0.02), -5.2, 0.42, 4.9);
  por(caixa(0.06, 0.4, 0.06, mat('#2b2d33')), -5.2, 0.2, 4.9);
  const lumi = new THREE.Group(); por(lumi, -7.1, 0, 6.2);
  { const p = caixa(0.04, 1.6, 0.04, mat('#1d1e22')); p.position.y = 0.8; lumi.add(p); const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.26, 0.3, 20, 1, true), mat('#efe6d6', { side: THREE.DoubleSide, emissive: '#ffd9a0', emissiveIntensity: 0.5 })); cup.position.y = 1.65; lumi.add(cup); }
  const estante = new THREE.Group(); por(estante, -1.6, 0, LZ - 0.3, Math.PI);
  { const madeira = mat('#3b2c22'); for (let k = 0; k < 5; k++) { const pr = caixa(1.8, 0.04, 0.32, madeira, 0, false); pr.position.y = 0.05 + k * 0.48; estante.add(pr); }
    [-0.9, 0.9].forEach(x => { const l = caixa(0.04, 2.0, 0.32, madeira, 0, false); l.position.set(x, 1.0, 0); estante.add(l); });
    const cores = ['#d94f3d', '#3d7bd9', '#e8c547', '#4caf7a', '#9a5bd9', '#f2f2f2', '#ff8a5a'];
    const livros = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat('#ffffff', { roughness: 0.8 }), 60), o = new THREE.Object3D(), cor = new THREE.Color();
    for (let i = 0; i < 60; i++) { const k = i % 4, j = Math.floor(i / 4); const h = 0.26 + Math.random() * 0.14; o.position.set(-0.82 + j * 0.105, 0.07 + k * 0.48 + h / 2, 0); o.scale.set(0.085, h, 0.24); o.rotation.z = Math.random() < 0.1 ? 0.2 : 0; o.updateMatrix(); livros.setMatrixAt(i, o.matrix); livros.setColorAt(i, cor.set(cores[i % cores.length])); }
    estante.add(livros); }
  // plantas
  const planta = (x, z, s = 1) => { const g = new THREE.Group(); por(g, x, 0, z); g.scale.setScalar(s); const v = caixa(0.45, 0.5, 0.45, mat('#e8e6e1', { roughness: 0.5 }), 0.05); v.position.y = 0.25; g.add(v);
    for (let i = 0; i < 9; i++) { const f = caixa(0.14, 0.9, 0.05, mat(i % 2 ? '#3f8f5a' : '#4fa66a'), 0.03); f.position.set(Math.cos(i * 0.7) * 0.1, 0.85, Math.sin(i * 0.7) * 0.1); f.rotation.set(Math.sin(i * 2) * 0.5, i * 0.7, Math.cos(i * 3) * 0.5); g.add(f); } };
  planta(7.3, -6.3); planta(-7.3, 6.5, 0.9); planta(-3.2, 6.5, 0.8); planta(7.3, 6.4, 1.1);

  // luzes: hemisfério + 1 sol com sombra estática + teto (o celular agradece)
  cena.add(new THREE.HemisphereLight('#e3e9ff', '#3a3330', 1.3));
  const sol = new THREE.DirectionalLight('#fff4e6', 1.6); sol.position.set(-9, 7, 3); sol.target.position.set(0, 0, 0);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 8, bottom: -8, near: 1, far: 30 }); sol.shadow.bias = -0.0005; sol.shadow.radius = 3;
  cena.add(sol, sol.target);
  const teto = new THREE.PointLight('#ffe9c9', 16, 13, 2); teto.position.set(0, ALT - 0.4, 0.5); cena.add(teto);
  const azul = new THREE.PointLight('#3b82f6', 5, 6, 2); azul.position.set(0, 1.2, -LZ + 1.2); cena.add(azul);

  // ---------- mesas ----------
  const MAT_MESA = mat('#8b8e96', { roughness: 0.7 }), MAT_PE = mat('#5c5f66'), MAT_CADEIRA = mat('#6e7178', { roughness: 0.9 }), MAT_NOTE = mat('#c7cad1', { metalness: 0.6, roughness: 0.35 });
  const CORES_COD = ['#7dffb0', '#ffd24a', '#ff8af0', '#7aa8ff', '#e9e9ee', '#ff8a5a', '#9be7ff'];
  const POS = [[-3, -1.6], [0, -1.6], [3, -1.6], [-3, 1.6], [0, 1.6], [3, 1.6]];
  const novaCaneca = () => { const c = new THREE.Group(); c.add(new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.11, 16), MAT_CANECA)); const a = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.009, 8, 14), MAT_CANECA); a.position.x = 0.05; c.add(a); const cf = new THREE.Mesh(new THREE.CircleGeometry(0.04, 14), mat('#4a2c17')); cf.rotation.x = -Math.PI / 2; cf.position.y = 0.05; c.add(cf); return c; };
  const papelTex = canvasTex(128, 176); { const g = papelTex.g; g.fillStyle = '#fbfbfd'; g.fillRect(0, 0, 128, 176); g.fillStyle = '#1d1d25'; g.fillRect(12, 14, 70, 8); g.fillStyle = '#9aa0ad'; for (let i = 0; i < 10; i++) g.fillRect(12, 34 + i * 13, 60 + Math.random() * 44, 4); }
  const MAT_PAPEL = new THREE.MeshStandardMaterial({ map: papelTex.t, roughness: 0.9 });
  const sombraTex = canvasTex(64, 64); { const g = sombraTex.g, gr = g.createRadialGradient(32, 32, 2, 32, 32, 31); gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); }
  const MAT_SOMBRA = new THREE.MeshBasicMaterial({ map: sombraTex.t, transparent: true, depthWrite: false });
  const MAT_LUZ = basico('#ffe9c4');
  const alvos = [];

  const ag = mesas.slice(0, 6).map((a, i) => {
    const [x, z] = POS[i];
    const g = new THREE.Group(); g.position.set(x, 0, z); cena.add(g);
    const tampo = caixa(1.9, 0.06, 0.85, MAT_MESA, 0.02); tampo.position.set(0, 0.75, -0.55); g.add(tampo);
    const lateral = caixa(1.9, 0.6, 0.04, MAT_PE); lateral.position.set(0, 0.42, -0.95); g.add(lateral);
    [-0.9, 0.9].forEach(px => { const p = caixa(0.05, 0.72, 0.8, MAT_PE); p.position.set(px, 0.36, -0.55); g.add(p); });
    const cad = new THREE.Group(); cad.position.set(0, 0, 0.12); g.add(cad);
    const assento = caixa(0.62, 0.08, 0.58, MAT_CADEIRA, 0.03); assento.position.y = 0.44; cad.add(assento);
    const encosto = caixa(0.62, 0.62, 0.07, MAT_CADEIRA, 0.03); encosto.position.set(0, 0.8, 0.3); encosto.rotation.x = 0.1; cad.add(encosto);
    const coluna = caixa(0.06, 0.4, 0.06, MAT_PE); coluna.position.y = 0.2; cad.add(coluna);
    const pe = caixa(0.5, 0.03, 0.5, MAT_PE, 0, false); pe.position.y = 0.02; cad.add(pe);
    // luminária pendente
    const fio = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, ALT - 2.35, 4), MAT_PE); fio.position.set(0, (ALT + 2.35) / 2, -0.55); g.add(fio);
    const cupula = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.26, 0.22, 20, 1, true), mat('#1d1e22', { side: THREE.DoubleSide })); cupula.position.set(0, 2.3, -0.55); g.add(cupula);
    const disco = new THREE.Mesh(new THREE.CircleGeometry(0.24, 20), MAT_LUZ); disco.rotation.x = Math.PI / 2; disco.position.set(0, 2.2, -0.55); g.add(disco);
    // notebook
    const note = new THREE.Group(); note.position.set(0, 0.785, -0.42); g.add(note);
    note.add(caixa(0.58, 0.02, 0.38, MAT_NOTE, 0.008));
    const teclado = caixa(0.42, 0.004, 0.16, mat('#2a2c33'), 0, false); teclado.position.set(0, 0.012, 0.04); note.add(teclado);
    const telaTex = canvasTex(640, 400);
    const tampaN = new THREE.Group(); tampaN.position.set(0, 0.01, -0.19); tampaN.rotation.x = -0.22; note.add(tampaN);
    const costas = caixa(0.58, 0.37, 0.012, MAT_NOTE, 0.005); costas.position.y = 0.185; tampaN.add(costas);
    const telaN = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.344), basico('#fff', { map: telaTex.t, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); telaN.position.set(0, 0.185, 0.008); tampaN.add(telaN);
    // papéis e caneca na mesa
    const pilha = caixa(0.21, 0.02, 0.29, MAT_PAPEL, 0, false); pilha.position.set(-0.6, 0.79, -0.45); pilha.rotation.y = 0.15; g.add(pilha);
    const caneca = novaCaneca(); caneca.position.set(0.55, 0.835, -0.35); g.add(caneca);
    const fumaca = [0, 1, 2].map(() => { const f = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 5), new THREE.MeshBasicMaterial({ color: '#fff', transparent: true, opacity: 0.3, depthWrite: false })); g.add(f); return f; });

    // ---- bonequinho de pelúcia (vive na cena, anda pela sala) ----
    const bon = new THREE.Group(); cena.add(bon);
    const quadril = new THREE.Group(); bon.add(quadril);
    const tronco = new THREE.Group(); quadril.add(tronco);
    const corpo = caixa(0.66, 0.66, 0.52, MAT_PELUCIA, 0.13, false); corpo.position.y = 0.36; tronco.add(corpo);
    const olhos = [-0.13, 0.13].map(ox => { const o = caixa(0.1, 0.12, 0.02, MAT_OLHO, 0, false); o.position.set(ox, 0.47, 0.265); tronco.add(o); return o; });
    const cabeca = new THREE.Object3D(); cabeca.position.y = 0.8; tronco.add(cabeca);
    const pernas = [-0.17, 0.17].map(px => { const piv = new THREE.Group(); piv.position.set(px, 0.06, 0.02); quadril.add(piv); const p = caixa(0.18, 0.3, 0.2, MAT_PELUCIA, 0.06, false); p.position.y = -0.14; piv.add(p); return piv; });
    const braco = s => { const ombro = new THREE.Group(); ombro.position.set(s * 0.42, 0.3, 0.02); tronco.add(ombro);
      const sup = caixa(0.17, 0.17, 0.5, MAT_PELUCIA, 0.07, false); sup.position.z = 0.24; ombro.add(sup);
      const mao = new THREE.Group(); mao.position.z = 0.5; ombro.add(mao); mao.add(caixa(0.17, 0.12, 0.13, MAT_PELUCIA, 0.05, false));
      return { ombro, mao }; };
    const bE = braco(-1), bD = braco(1);
    const canecaMao = novaCaneca(); canecaMao.visible = false; canecaMao.position.set(0, 0.07, 0.07); canecaMao.rotation.y = Math.PI / 2; bD.mao.add(canecaMao);
    const papelMao = caixa(0.21, 0.012, 0.29, MAT_PAPEL, 0, false); papelMao.visible = false; papelMao.position.set(0.0, 0.08, 0.12); papelMao.rotation.x = -0.4; bD.mao.add(papelMao);
    const sombra = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.95), MAT_SOMBRA); sombra.rotation.x = -Math.PI / 2; sombra.renderOrder = 1; cena.add(sombra);
    corpo.userData.agente = a.id; alvos.push(corpo);

    const assentoW = new THREE.Vector3(x, 0, z + 0.1);          // onde ele senta
    const atras = new THREE.Vector3(x, 0, z + 0.95);            // de pé atrás da cadeira
    bon.position.copy(assentoW); bon.rotation.y = Math.PI;

    // etiqueta e balão (HTML por cima)
    const el = document.createElement('div');
    el.style.cssText = 'position:absolute;left:0;top:0;display:flex;flex-direction:column;align-items:center;gap:4px;font:600 12px Inter,system-ui,sans-serif;white-space:nowrap;will-change:transform;pointer-events:auto;cursor:pointer';
    el.innerHTML = `<div class="b" style="background:#fff;color:#16171b;padding:4px 9px;border-radius:10px;box-shadow:0 4px 14px #0006;display:none"></div><div style="display:flex;align-items:center;gap:6px;background:#0e0f13d9;color:#fff;padding:3px 9px;border-radius:99px;border:1px solid #ffffff22"><span style="width:8px;height:8px;border-radius:50%;background:${a.cor}"></span>${a.nome}<span class="s" style="color:#5dff9e"></span></div>`;
    el.addEventListener('click', () => opcoes.aoTocar && opcoes.aoTocar(a.id));
    camadaTxt.append(el);
    return { ...a, i, g, bon, quadril, tronco, corpo, olhos, cabeca, pernas, bE, bD, caneca, canecaMao, papelMao, sombra, fumaca, telaTex, assentoW, atras,
      linhas: Array.from({ length: 12 }, novaLinha), acc: 0, el, bal: el.querySelector('.b'), sel: el.querySelector('.s'),
      fase: i * 1.37, ritmo: 0.85 + Math.random() * 0.35, sentado: 1, missao: null, andando: false, goleAte: 0, ultimaFala: null, ultimaMarca: null };
  });
  function novaLinha() { return { ind: (Math.random() * 4 | 0) * 14, partes: Array.from({ length: 1 + (Math.random() * 4 | 0) }, () => ({ w: 18 + Math.random() * 60 | 0, c: CORES_COD[Math.random() * CORES_COD.length | 0] })) }; }
  // ---------- telas dos notebooks: cada um mostra o programa da sua tarefa, com o texto sendo digitado ----------
  const APP = {
    olheiro: ['Instagram · perfis de referência', '#e1306c'], pesquisador: ['Navegador · pesquisa', '#4d7cff'], checador: ['Checagem de fatos', '#ff5a5f'],
    roteirista: ['Roteiro.doc', '#ffd24a'], diretor: ['Motor 3D · cenas', '#ff8af0'], redator: ['WhatsApp · legenda', '#25d366'],
  };
  const PADRAO = {
    olheiro: 'Lendo os posts mais vistos dos perfis de referência e anotando os temas e ganchos que estão em alta.',
    pesquisador: 'Buscando notícias de hoje em fontes oficiais e grandes veículos, com link de cada fato.',
    checador: 'Conferindo cada número e cada data na fonte original antes de liberar a pauta.',
    roteirista: 'Na segunda cai a primeira parcela do 13º. E esse ano a segunda pode vir maior. Sabe por quê?',
    diretor: 'Montando as cenas 3D: calendário, holerite, envelope do 13º e placas de INSS e IR.',
    redator: 'Escrevendo a legenda com as fontes no 1º comentário e mandando tudo no WhatsApp.',
  };
  function quebrar(g, txt, larg) {
    const out = [];
    for (const par of String(txt).split('\n')) { let lin = ''; for (const p of par.split(' ')) { const tst = lin ? lin + ' ' + p : p; if (g.measureText(tst).width > larg && lin) { out.push(lin); lin = p; } else lin = tst; } out.push(lin); }
    return out;
  }
  function desenharTela(a, s, t) {
    const g = a.telaTex.g, W = 640, H = 400, [nomeApp, corApp] = APP[a.id] || ['Estúdio', a.cor];
    const info = st[a.id] || {};
    // fundo + barra da janela
    g.fillStyle = s === 'rodando' ? '#0f1424' : '#14161c'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#1f2638'; g.fillRect(0, 0, W, 44); ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(22 + i * 22, 22, 7, 0, 7); g.fill(); });
    g.fillStyle = corApp; g.fillRect(90, 14, 16, 16); g.fillStyle = '#e9ecf4'; g.font = '700 22px Inter, system-ui, sans-serif'; g.fillText(nomeApp, 116, 30);
    if (s === 'ok') {
      g.fillStyle = '#5dff9e'; g.font = '800 64px Inter, system-ui, sans-serif'; g.fillText('✓ Pronto', 40, 170);
      g.fillStyle = '#b9c2d6'; g.font = '500 24px Inter, system-ui, sans-serif'; quebrar(g, 'Tarefa entregue para o próximo da equipe.', 560).forEach((l, i) => g.fillText(l, 40, 220 + i * 32));
    } else if (s === 'aguardando') {
      g.fillStyle = '#ffe14a'; g.font = '800 46px Inter, system-ui, sans-serif'; g.fillText('✋ Precisa de você', 40, 170);
      g.fillStyle = '#d9dde8'; g.font = '500 24px Inter, system-ui, sans-serif'; quebrar(g, 'Abra o painel para continuar (por exemplo, enviar a voz).', 560).forEach((l, i) => g.fillText(l, 40, 220 + i * 32));
    } else if (s === 'esperando') {
      g.fillStyle = '#6f7891'; g.font = '700 34px Inter, system-ui, sans-serif'; g.fillText('Na fila' + '.'.repeat(1 + (t * 2 | 0) % 3), 40, 170);
      g.fillStyle = '#4f5870'; g.font = '500 22px Inter, system-ui, sans-serif'; g.fillText('Esperando o colega terminar a parte dele.', 40, 214);
    } else {
      // trabalhando: o texto aparece letra por letra
      const texto = (info.texto || PADRAO[a.id] || '').replace(/\s+\n/g, '\n');
      if (a.textoAtual !== texto) { a.textoAtual = texto; a.inicioTexto = t; }
      const n = Math.floor((t - a.inicioTexto) * 28) % (texto.length + 60);
      const visivel = texto.slice(0, Math.min(n, texto.length));
      let y0 = 92;
      if (a.id === 'pesquisador') { // barra de busca
        g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(30, 60, 580, 44, 22); g.fill();
        g.fillStyle = '#1d1d25'; g.font = '600 22px Inter, system-ui, sans-serif'; g.fillText('🔎 ' + (info.fala || 'pesquisando...').replace('...', ''), 48, 89); y0 = 140;
      } else if (a.id === 'olheiro') { // grade de posts com curtidas
        for (let k = 0; k < 4; k++) { const x = 30 + k * 146; g.fillStyle = ['#ff8a5a', '#7aa8ff', '#ffd24a', '#5dff9e'][k]; g.fillRect(x, 58, 132, 70); g.fillStyle = '#ffffff'; g.font = '700 18px Inter, system-ui, sans-serif'; g.fillText('♥ ' + (12 + k * 7) + ' mil', x + 8, 120); } y0 = 160;
      } else if (a.id === 'diretor') { // viewport 3D com cubo girando
        g.fillStyle = '#1a2032'; g.fillRect(30, 58, 220, 150); g.strokeStyle = '#2c3550'; for (let k = 0; k < 8; k++) { g.beginPath(); g.moveTo(30 + k * 30, 58); g.lineTo(30 + k * 30, 208); g.stroke(); }
        const c = Math.cos(t * 1.5), sn = Math.sin(t * 1.5); g.fillStyle = '#f26a21'; g.beginPath(); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([x, y], k) => { const px = 140 + (x * c - y * sn) * 40, py = 133 + (x * sn + y * c) * 22; k ? g.lineTo(px, py) : g.moveTo(px, py); }); g.fill();
        g.fillStyle = '#2c3550'; g.fillRect(270, 190, 340, 12); g.fillStyle = '#ff8af0'; g.fillRect(270, 190, 340 * ((t * 0.08) % 1), 12);
        g.fillStyle = '#b9c2d6'; g.font = '600 18px Inter, system-ui, sans-serif'; g.fillText('render ' + Math.floor(((t * 0.08) % 1) * 100) + '%', 270, 180); y0 = 246;
      } else if (a.id === 'redator') { y0 = 92; }
      g.font = a.id === 'roteirista' ? '500 25px Georgia, serif' : '500 23px "JetBrains Mono", ui-monospace, monospace';
      if (a.id === 'roteirista') { g.fillStyle = '#f7f5ef'; g.fillRect(30, 56, 580, 330); }
      if (a.id === 'redator') { g.fillStyle = '#0b141a'; g.fillRect(0, 44, W, H - 44); }
      const linhas = quebrar(g, visivel, a.id === 'redator' ? 520 : 560);
      const cabem = Math.floor((H - y0 - 10) / 30), mostrar = linhas.slice(-cabem);
      if (a.id === 'redator' && visivel) { g.fillStyle = '#005c4b'; g.beginPath(); g.roundRect(70, y0 - 30, 540, mostrar.length * 30 + 24, 14); g.fill(); }
      g.fillStyle = a.id === 'roteirista' ? '#1d1d25' : a.id === 'checador' ? '#d9ffe8' : '#e9ecf4';
      mostrar.forEach((l, i) => g.fillText(l, a.id === 'redator' ? 84 : 40, y0 + i * 30));
      // cursor piscando
      if ((t * 2.5 | 0) % 2) { const ult = mostrar[mostrar.length - 1] || ''; g.fillStyle = a.id === 'roteirista' ? '#1d1d25' : corApp; g.fillRect((a.id === 'redator' ? 84 : 40) + g.measureText(ult).width + 4, y0 + (mostrar.length - 1) * 30 - 20, 12, 24); }
    }
    a.telaTex.t.needsUpdate = true;
  }

  // ---------- rotas pela sala (corredores entre as mesas) ----------
  const CORREDORES = [-4.6, -1.5, 1.5, 4.6];
  const corredor = x => CORREDORES.reduce((m, c) => (Math.abs(c - x) < Math.abs(m - x) ? c : m));
  function rotaAte(a, destino) {   // de trás da cadeira até o destino, passando pelo corredor
    const c = corredor(a.atras.x), p = [new THREE.Vector3(c, 0, a.atras.z)];
    const cd = corredor(destino.x);
    if (cd !== c) p.push(new THREE.Vector3(cd, 0, a.atras.z));
    p.push(new THREE.Vector3(cd, 0, destino.z), destino.clone());
    return p;
  }
  // missões: passos em sequência
  function irTomarCafe(a) {
    const ida = rotaAte(a, PONTO_CAFE), volta = [...ida.slice(0, -1).reverse(), a.atras.clone()];
    a.missao = [{ tipo: 'levantar' }, { tipo: 'pegaCaneca' }, { tipo: 'andar', rota: ida, fala: '☕ indo buscar café' }, { tipo: 'olhar', ang: Math.PI }, { tipo: 'esperar', dur: 2.8, fala: '☕ enchendo a caneca' },
      { tipo: 'andar', rota: volta, fala: '☕ hmm, café' }, { tipo: 'olhar', ang: Math.PI }, { tipo: 'sentar' }, { tipo: 'largaCaneca' }];
  }
  function levarPapel(a, b) {
    const ponto = b.atras.clone().add(new THREE.Vector3(0.75, 0, 0));
    const ida = rotaAte(a, ponto), volta = [...ida.slice(0, -1).reverse(), a.atras.clone()];
    a.missao = [{ tipo: 'levantar' }, { tipo: 'pegaPapel' }, { tipo: 'andar', rota: ida, fala: `📄 levando pro ${b.nome}` }, { tipo: 'olhar', ang: -Math.PI / 2 },
      { tipo: 'entregar', b, dur: 1.6 }, { tipo: 'andar', rota: volta }, { tipo: 'olhar', ang: Math.PI }, { tipo: 'sentar' }];
  }

  // ---------- telão ----------
  let st = {}, anterior = {}, festaAte = -1, ultimoTxtTelao = '';
  function desenharTelao() {
    const chave = ag.map(a => `${(st[a.id] || {}).status}:${(st[a.id] || {}).fala}`).join('|');
    if (chave === ultimoTxtTelao) return; ultimoTxtTelao = chave;
    const g = telao.g, W = 1280, H = 560; g.setTransform(1.6, 0, 0, 1.6, 0, 0);
    const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#0b1a4a'); gr.addColorStop(1, '#13308a'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = '#8fb4ff'; g.font = '600 26px Inter, system-ui, sans-serif'; g.fillText('ESTÚDIO ESTÉREO  ·  VÍDEO DO DIA', 60, 70);
    const feitos = ag.filter(a => (st[a.id] || {}).status === 'ok').length;
    g.fillStyle = '#ffffff'; g.font = '700 58px "Space Grotesk", Inter, system-ui, sans-serif'; g.fillText(`${feitos} de ${ag.length} tarefas prontas`, 60, 140);
    ag.forEach((a, i) => {
      const y = 200 + i * 56, s = (st[a.id] || {}).status || 'esperando';
      g.fillStyle = '#ffffff14'; g.fillRect(60, y, W - 120, 44);
      g.fillStyle = a.cor; g.beginPath(); g.arc(90, y + 22, 9, 0, 7); g.fill();
      g.fillStyle = '#ffffff'; g.font = '600 26px Inter, system-ui, sans-serif'; g.fillText(a.nome, 115, y + 31);
      const rot = { rodando: 'TRABALHANDO', ok: 'PRONTO', aguardando: 'PRECISA DE VOCÊ', esperando: 'NA FILA' }[s];
      g.fillStyle = { rodando: '#ffb347', ok: '#5dff9e', aguardando: '#ffe14a', esperando: '#8d92a6' }[s]; g.font = '700 22px Inter, system-ui, sans-serif'; g.fillText(rot, 420, y + 30);
      const txt = s === 'rodando' ? ((st[a.id] || {}).fala || '') : ''; g.fillStyle = '#c9d6ff'; g.font = '500 22px Inter, system-ui, sans-serif'; g.fillText(txt.slice(0, 48), 680, y + 30);
    });
    telao.t.needsUpdate = true;
  }

  // ---------- confete (instanciado) ----------
  const NC = celular ? 140 : 260;
  const confete = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.06, 0.1), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), NC);
  const cfDados = Array.from({ length: NC }, () => ({ x: (Math.random() - 0.5) * 11, z: (Math.random() - 0.5) * 7, y0: Math.random() * 6, v: 0.6 + Math.random() * 0.8, r: Math.random() * 6 }));
  { const c = new THREE.Color(), cores = ['#ffe14a', '#7dffb0', '#ff8af0', '#7aa8ff', '#ff8a5a', '#ffffff']; for (let i = 0; i < NC; i++) confete.setColorAt(i, c.set(cores[i % cores.length])); }
  confete.visible = false; confete.frustumCulled = false; cena.add(confete);
  const cfO = new THREE.Object3D();

  // ---------- câmera ----------
  let arrasto = null, desvio = 0, desvioAlvo = 0;
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  cv.addEventListener('pointerdown', e => { arrasto = { x: e.clientX, d: desvioAlvo, moveu: false }; cv.style.cursor = 'grabbing'; });
  addEventListener('pointermove', e => { if (!arrasto) return; const dx = e.clientX - arrasto.x; if (Math.abs(dx) > 6) arrasto.moveu = true; desvioAlvo = arrasto.d + dx * 0.006; });
  addEventListener('pointerup', e => {
    if (arrasto && !arrasto.moveu && opcoes.aoTocar) {
      const r = cv.getBoundingClientRect(); ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ptr, cam); const hit = ray.intersectObjects(alvos)[0];
      if (hit) opcoes.aoTocar(hit.object.userData.agente);
    }
    arrasto = null; cv.style.cursor = 'grab';
  });
  function ajustar() {
    const w = box.clientWidth, h = box.clientHeight || w * 0.56;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.fov = cam.aspect < 1 ? 60 : 40; cam.updateProjectionMatrix();
  }
  ajustar(); new ResizeObserver(ajustar).observe(box);

  // ---------- animação ----------
  const v = new THREE.Vector3(), relogio = new THREE.Clock();
  let t = 0, ultimaTela = 0, visivel = true, proxCafe = 3, vezCafe = 0, ultimoTelao = 0;
  new IntersectionObserver(es => (visivel = es[0].isIntersecting)).observe(box);

  function passoMissao(a, dt) {
    const m = a.missao[0]; if (!m) { a.missao = null; return; }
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
    // câmera suave
    desvio += (desvioAlvo - desvio) * Math.min(1, dt * 6);
    const retrato = cam.aspect < 1;
    const ang = (reduz ? (retrato ? 1.75 : 2.2) : retrato ? 1.62 + Math.sin(t * 0.07) * 0.4 : 1.5 + Math.sin(t * 0.07) * 0.75) + desvio;
    const r = retrato ? 8.6 : 8.4;
    cam.position.set(Math.sin(ang) * r, retrato ? 2.9 : 2.6, Math.cos(ang) * r * 0.95);
    cam.lookAt(retrato ? -1.2 : 0, retrato ? 0.6 : 0.9, retrato ? 0 : -0.2);

    // café: a cada 9 s, o próximo da vez (quem está livre vai até a máquina; quem trabalha toma um gole na mesa)
    const festa = t < festaAte;
    if (!reduz && t > proxCafe && !festa) {
      proxCafe = t + CAFE_CADA;
      const a = ag[vezCafe % ag.length]; vezCafe++;
      const s = (st[a.id] || {}).status || 'esperando';
      if (!a.missao && (s === 'ok' || s === 'esperando')) irTomarCafe(a);
      else if (!a.missao) a.goleAte = t + 3.4;
    }
    const atualizaTelas = t - ultimaTela > 1 / 10; if (atualizaTelas) ultimaTela = t;

    ag.forEach(a => {
      const s = (st[a.id] || {}).status || 'esperando';
      a.andando = false;
      if (a.missao) passoMissao(a, dt);
      const emMissao = !!a.missao, m = a.missao && a.missao[0];
      const vel = reduz || emMissao || festa ? 0 : (s === 'rodando' ? 26 : s === 'esperando' ? 9 : 0) * a.ritmo;
      const ph = t * vel + a.fase;
      const tecla = k => Math.max(0, Math.sin(ph + k) + 0.35 * Math.sin(ph * 1.73 + k * 2));
      const sent = suave(a.sentado);
      a.quadril.position.y = lerp(0.32, 0.48, sent);
      a.pernas.forEach((p, k) => { const passo = a.andando ? Math.sin(t * 9 + k * Math.PI) * 0.6 : 0; p.rotation.x = lerp(passo, -1.45, sent); });
      let incl = 0, pula = 0;
      const BASE = 0.12, gole = !emMissao && !festa && t < a.goleAte;
      if (festa) { // vídeo pronto: todo mundo comemora
        pula = Math.max(0, Math.sin(t * 7 + a.fase)) * 0.12;
        a.bE.ombro.rotation.set(-2.6, 0.2, Math.sin(t * 8 + a.fase) * 0.3); a.bD.ombro.rotation.set(-2.6, -0.2, -Math.sin(t * 8 + a.fase) * 0.3);
        a.olhos.forEach(o => (o.scale.y = 0.35));
      } else if (emMissao) {
        const balanco = a.andando ? Math.sin(t * 9) * 0.45 : 0;
        const segura = a.canecaMao.visible || a.papelMao.visible;
        a.bE.ombro.rotation.set(0.75 + balanco * 0.6, 0.2, -0.45);
        a.bD.ombro.rotation.set(segura ? 0.5 : 0.75 - balanco * 0.6, -0.2, segura ? 0 : 0.45);
        if (m && m.tipo === 'entregar') { const k = Math.sin(Math.min(1, m.t / m.dur) * Math.PI); a.bD.ombro.rotation.x = 0.55 - k * 0.45; m.b.bD.ombro.rotation.set(BASE - k * 0.5, -0.1 - k * 0.6, 0); }
        if (m && m.tipo === 'esperar') a.olhos.forEach(o => (o.scale.y = 1 - 0.8 * suave((m.t - 1.2) / 0.3) * suave((m.dur - m.t) / 0.3)));
        else a.olhos.forEach(o => (o.scale.y = 1));
        pula = a.andando ? Math.abs(Math.sin(t * 9)) * 0.03 : 0;
      } else if (s === 'ok') { // terminou: relaxa, às vezes se espreguiça
        const c = (t + a.fase * 5) % 14, esp = c < 2.2 ? Math.sin(c / 2.2 * Math.PI) : 0;
        a.bE.ombro.rotation.set(lerp(0.6, -2.7, esp), 0.25, 0); a.bD.ombro.rotation.set(lerp(0.6, -2.7, esp), -0.25, 0); incl = -0.14;
      } else {
        incl = vel ? 0.08 : 0;
        a.bE.ombro.rotation.set(BASE - tecla(0) * 0.07, 0.1, 0);
        if (s === 'aguardando') a.bD.ombro.rotation.set(-1.9, -0.1, Math.sin(t * 7) * 0.4);
        else a.bD.ombro.rotation.set(BASE - tecla(Math.PI) * 0.07, -0.1, 0);
      }
      // gole na mesa (quem está trabalhando não levanta)
      if (gole) {
        const fc = 3.4 - (a.goleAte - t), sobe = suave(fc / 0.7) * suave((3.4 - fc) / 0.7);
        a.bD.ombro.rotation.set(BASE + (-0.8 - BASE) * sobe, -0.1 - 0.75 * sobe, 0);
        a.canecaMao.visible = sobe > 0.2; a.caneca.visible = !a.canecaMao.visible;
        a.canecaMao.rotation.z = -0.55 * suave((sobe - 0.8) / 0.2);
        a.olhos.forEach(o => (o.scale.y = 1 - 0.82 * suave((sobe - 0.85) / 0.15)));
        incl = -0.12 * sobe;
      } else if (!emMissao) {
        a.canecaMao.visible = false; a.caneca.visible = true; a.canecaMao.rotation.z = 0;
        if (!festa) a.olhos.forEach(o => (o.scale.y = 1));
      }
      if (!gole && !festa && ((t + a.fase * 3) % 4.3) < 0.12) a.olhos.forEach(o => (o.scale.y = 0.15)); // piscar
      a.tronco.rotation.x += (incl - a.tronco.rotation.x) * Math.min(1, dt * 5);
      a.tronco.position.y = Math.sin(t * 1.6 + a.fase) * 0.006 + (vel ? (tecla(0) + tecla(Math.PI)) * 0.004 : 0) + pula;
      a.sombra.position.set(a.bon.position.x, 0.025, a.bon.position.z);
      a.fumaca.forEach((f, k) => { const u = (t * 0.5 + k / 3 + a.fase) % 1; f.visible = a.caneca.visible; f.position.set(0.55 + Math.sin(u * 6 + k) * 0.02, 0.9 + u * 0.22, -0.35); f.material.opacity = 0.3 * (1 - u); });
      if (atualizaTelas) { a.acc += vel / 10 * 0.07; while (a.acc > 1) { a.acc -= 1; a.linhas.shift(); a.linhas.push(novaLinha()); } desenharTela(a, s, t); }
      // etiqueta na cabeça
      a.cabeca.getWorldPosition(v); v.y += 0.12; v.project(cam);
      a.el.style.transform = `translate(${((v.x * 0.5 + 0.5) * box.clientWidth).toFixed(1)}px,${((-v.y * 0.5 + 0.5) * box.clientHeight).toFixed(1)}px) translate(-50%,-100%)`;
      const fala = festa ? '🎉 vídeo pronto!' : (m && m.fala) || (m && m.tipo === 'entregar' ? '📄 toma, é sua vez!' : '') || (emMissao && a.canecaMao.visible ? '☕ pausa pro café' : '')
        || (gole ? '☕ um golinho' : s === 'aguardando' ? '✋ precisa de você!' : s === 'rodando' ? (st[a.id] || {}).fala || 'trabalhando...' : '');
      if (a.ultimaFala !== fala) { a.ultimaFala = fala; a.bal.textContent = fala; a.bal.style.display = fala ? 'block' : 'none'; }
      const marca = s === 'ok' ? ' ✓' : ''; if (a.ultimaMarca !== marca) { a.ultimaMarca = marca; a.sel.textContent = marca; }
    });
    // confete
    if (festa || confete.visible) {
      confete.visible = festa;
      if (festa) {
        cfDados.forEach((d, i) => { const y = ALT + 0.5 - (((t * d.v + d.y0) % 6)); cfO.position.set(d.x + Math.sin(t * 2 + d.r) * 0.2, y, d.z); cfO.rotation.set(t * 3 + d.r, t * 2 + d.r, 0); cfO.updateMatrix(); confete.setMatrixAt(i, cfO.matrix); });
        confete.instanceMatrix.needsUpdate = true;
      }
    }
    if (t - ultimoTelao > 1) { desenharTelao(); ultimoTelao = t; }
    renderer.render(cena, cam);
  }
  desenharTelao(); renderer.shadowMap.needsUpdate = true; quadro();

  return {
    estado(novo) {
      novo = novo || {};
      // quem acabou de terminar leva o papel para o próximo da fila
      ag.forEach((a, i) => {
        const antes = (anterior[a.id] || {}).status, agora = (novo[a.id] || {}).status, prox = ag[i + 1];
        if (antes && antes !== 'ok' && agora === 'ok' && prox && !a.missao && !reduz) levarPapel(a, prox);
      });
      if (novo._festa && !anterior._festa && !reduz) festaAte = t + 8;
      anterior = { ...novo }; st = novo; desenharTelao();
    },
  };
}
