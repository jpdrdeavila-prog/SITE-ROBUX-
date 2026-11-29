// Escritório 3D do Estúdio: sala de startup com bonequinhos de pelúcia laranja trabalhando.
// Uso: import { criarEscritorio } from './escritorio3d.js';
//      const sala = criarEscritorio(div, [{ id, nome, cor }], { aoTocar: id => ... });
//      sala.estado({ pesquisador: { status: 'rodando', fala: 'pesquisando...' } });
// status: 'rodando' (digita rápido), 'esperando' (digita devagar), 'ok' (terminou, relaxa), 'aguardando' (acena: precisa de você)
// Feito para rodar liso no celular: sem pós-processamento, sombras atualizadas de vez em quando, telas a 12 fps.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const CAFE_CADA = 9, CAFE_DUR = 3.6;
const LARANJA = '#f26a21';
const suave = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };

export function criarEscritorio(box, mesas, opcoes = {}) {
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const celular = Math.min(innerWidth, innerHeight) < 700;
  if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
  const cv = document.createElement('canvas'); cv.style.cssText = 'display:block;width:100%;height:100%;touch-action:pan-y;cursor:grab';
  const camadaTxt = document.createElement('div'); camadaTxt.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden';
  box.append(cv, camadaTxt);

  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: !celular, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, celular ? 1.5 : 1.75));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.1;
  const cena = new THREE.Scene(); cena.background = new THREE.Color('#141519');
  cena.fog = new THREE.Fog('#141519', 16, 30);
  const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 60);

  // ---------- materiais e utilidades ----------
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0, ...o });
  const geoCache = {};
  const caixa = (w, h, d, m, r = 0, sombra = true) => {
    const k = [w, h, d, r].join();
    const g = geoCache[k] ||= r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d);
    const me = new THREE.Mesh(g, m); me.castShadow = sombra; me.receiveShadow = true; return me;
  };
  const canvasTex = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { c, g: c.getContext('2d'), t }; };
  // "pelo" da pelúcia: ruído fino usado como relevo
  const pelo = canvasTex(128, 128);
  for (let i = 0; i < 9000; i++) { const v = 120 + Math.random() * 135 | 0; pelo.g.fillStyle = `rgb(${v},${v},${v})`; pelo.g.fillRect(Math.random() * 128, Math.random() * 128, 1, 2); }
  pelo.t.wrapS = pelo.t.wrapT = THREE.RepeatWrapping; pelo.t.colorSpace = THREE.NoColorSpace;
  const MAT_PELUCIA = mat(LARANJA, { roughness: 1, bumpMap: pelo.t, bumpScale: 0.9 });
  const MAT_OLHO = mat('#0b0b0c', { roughness: 0.5 });

  // ---------- a sala ----------
  const LX = 8, LZ = 7, ALT = 3.3;
  const sala = new THREE.Mesh(new THREE.BoxGeometry(LX * 2, ALT, LZ * 2), [
    mat('#3e4047'), mat('#3e4047'), mat('#141518'), mat('#2f3136', { roughness: 0.95 }), mat('#26282d'), mat('#3e4047'),
  ]);
  sala.material.forEach(m => (m.side = THREE.BackSide)); // casa de bonecas: a parede do lado da câmera some
  sala.position.y = ALT / 2; sala.receiveShadow = true; cena.add(sala);
  const carpete = caixa(LX * 2 - 0.4, 0.02, LZ * 2 - 0.4, mat('#3a3c42', { roughness: 1, bumpMap: pelo.t, bumpScale: 0.3 }), 0, false); carpete.position.y = 0.01; cena.add(carpete);

  // fitas de LED no teto, com um halo barato no lugar do bloom
  const MAT_LED = new THREE.MeshBasicMaterial({ color: '#f4f8ff', toneMapped: false });
  const MAT_HALO = new THREE.MeshBasicMaterial({ color: '#cfe0ff', transparent: true, opacity: 0.16, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const fita = (x1, z1, x2, z2) => {
    const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz), ang = -Math.atan2(dz, dx);
    const m = new THREE.Mesh(new THREE.BoxGeometry(L, 0.03, 0.05), MAT_LED); m.position.set((x1 + x2) / 2, ALT - 0.02, (z1 + z2) / 2); m.rotation.y = ang; cena.add(m);
    const h = new THREE.Mesh(new THREE.PlaneGeometry(L, 0.5), MAT_HALO); h.rotation.set(Math.PI / 2, 0, -ang); h.position.set(m.position.x, ALT - 0.04, m.position.z); cena.add(h);
  };
  fita(-6, -5, 6, -5); fita(-6, 5, 6, 5); fita(-6, -5, -6, 5); fita(6, -5, 6, 5);
  fita(-6, -5, 0, 0); fita(6, -5, 0, 0); fita(-6, 5, 0, 0); fita(6, 5, 0, 0); fita(-3, -5, -3, 5); fita(3, -5, 3, 5);

  // palco com fita azul e telão
  const palco = caixa(7, 0.22, 1.6, mat('#2a2b30'), 0, false); palco.position.set(0, 0.11, -LZ + 0.8); cena.add(palco);
  const fitaAzul = new THREE.Mesh(new THREE.BoxGeometry(7, 0.03, 0.03), new THREE.MeshBasicMaterial({ color: '#5b9bff', toneMapped: false })); fitaAzul.position.set(0, 0.23, -LZ + 1.6); cena.add(fitaAzul);
  const haloAzul = new THREE.Mesh(new THREE.PlaneGeometry(7.4, 0.9), new THREE.MeshBasicMaterial({ color: '#3b82f6', transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false })); haloAzul.rotation.x = -Math.PI / 2; haloAzul.position.set(0, 0.015, -LZ + 1.9); cena.add(haloAzul);
  const telao = canvasTex(1280, 560);
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 2.7), new THREE.MeshBasicMaterial({ map: telao.t, toneMapped: false }));
  tela.position.set(0, 1.85, -LZ + 0.03); cena.add(tela);
  const moldura = caixa(6.35, 2.85, 0.06, mat('#0c0d10'), 0, false); moldura.position.set(0, 1.85, -LZ + 0.01); cena.add(moldura);

  // janela com a cidade (parede da esquerda)
  const cidade = canvasTex(1024, 512);
  { const g = cidade.g, gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#9fc3e8'); gr.addColorStop(0.7, '#dfe8ef'); gr.addColorStop(1, '#c9d3da'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 46; i++) { const w = 30 + Math.random() * 70, h = 80 + Math.random() * 300, x = Math.random() * 1024; g.fillStyle = ['#7d8a96', '#8f9ba6', '#6b7785', '#a2acb5'][i % 4]; g.fillRect(x, 512 - h, w, h); g.fillStyle = '#ffffff33'; for (let j = 512 - h + 8; j < 505; j += 14) for (let k = x + 5; k < x + w - 6; k += 12) g.fillRect(k, j, 6, 7); }
    g.fillStyle = '#5f8f5a'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(Math.random() * 1024, 500 + Math.random() * 20, 18 + Math.random() * 20, 0, 7); g.fill(); } }
  const vidro = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.5), new THREE.MeshBasicMaterial({ map: cidade.t, toneMapped: false }));
  vidro.rotation.y = Math.PI / 2; vidro.position.set(-LX + 0.02, 1.65, 1.2); cena.add(vidro);
  for (let i = 0; i <= 4; i++) { const p = caixa(0.08, 2.5, 0.08, mat('#1d1e22'), 0, false); p.position.set(-LX + 0.05, 1.65, 1.2 - 4.5 + i * 2.25); cena.add(p); }
  const peitoril = caixa(0.25, 0.08, 9.1, mat('#1d1e22'), 0, false); peitoril.position.set(-LX + 0.12, 0.42, 1.2); cena.add(peitoril);

  // TV no pedestal com gráfico
  const tvTex = canvasTex(512, 300);
  { const g = tvTex.g; g.fillStyle = '#0d1117'; g.fillRect(0, 0, 512, 300); g.strokeStyle = '#3b82f6'; g.lineWidth = 5; g.beginPath(); let y = 220; g.moveTo(20, y); for (let x = 20; x < 500; x += 30) { y = Math.max(60, y - (Math.random() * 40 - 12)); g.lineTo(x, y); } g.stroke(); g.fillStyle = '#e9e9ee'; g.font = '700 30px Inter, system-ui, sans-serif'; g.fillText('Visualizações', 20, 40); }
  const tv = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.88), new THREE.MeshBasicMaterial({ map: tvTex.t, toneMapped: false }));
  tv.position.set(-5.6, 1.55, -5.2); tv.rotation.y = 0.6; cena.add(tv);
  const tvCorpo = caixa(1.58, 0.95, 0.05, mat('#0c0d10'), 0, false); tvCorpo.position.copy(tv.position); tvCorpo.rotation.y = tv.rotation.y; tvCorpo.translateZ(-0.03); cena.add(tvCorpo);
  const ped = caixa(0.08, 1.1, 0.08, mat('#1d1e22')); ped.position.set(-5.6, 0.55, -5.2); cena.add(ped);
  // máquina de café e planta
  const maq = caixa(0.6, 1.3, 0.5, mat('#2b2d33', { metalness: 0.3, roughness: 0.4 }), 0.04); maq.position.set(7.4, 0.65, -4.5); cena.add(maq);
  const maqLuz = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.12), new THREE.MeshBasicMaterial({ color: '#ffb347', toneMapped: false })); maqLuz.position.set(7.09, 1.05, -4.5); maqLuz.rotation.y = -Math.PI / 2; cena.add(maqLuz);
  const vaso = caixa(0.45, 0.5, 0.45, mat('#1d1e22')); vaso.position.set(7.3, 0.25, -6.2); cena.add(vaso);
  for (let i = 0; i < 7; i++) { const f = caixa(0.12, 0.9, 0.12, mat('#3f8f5a'), 0.05); f.position.set(7.3 + Math.cos(i) * 0.12, 0.85, -6.2 + Math.sin(i) * 0.12); f.rotation.set(Math.sin(i * 2) * 0.4, 0, Math.cos(i * 3) * 0.4); cena.add(f); }

  // luzes (poucas: o celular agradece)
  cena.add(new THREE.HemisphereLight('#dfe6ff', '#2a2b30', 1.25));
  const sol = new THREE.DirectionalLight('#fff4e6', 1.7); sol.position.set(-9, 7, 3); sol.target.position.set(0, 0, 0);
  sol.castShadow = true; sol.shadow.mapSize.set(celular ? 1024 : 2048, celular ? 1024 : 2048); Object.assign(sol.shadow.camera, { left: -6, right: 6, top: 5, bottom: -5, near: 1, far: 25 }); sol.shadow.bias = -0.0005; sol.shadow.radius = 3;
  cena.add(sol, sol.target);
  const teto = new THREE.PointLight('#dfe9ff', 14, 12, 2); teto.position.set(0, ALT - 0.4, 0); cena.add(teto);
  const azul = new THREE.PointLight('#3b82f6', 5, 6, 2); azul.position.set(0, 1.2, -LZ + 1.2); cena.add(azul);

  // ---------- mesas e bonequinhos ----------
  const MAT_MESA = mat('#8b8e96', { roughness: 0.7 }), MAT_PE = mat('#5c5f66'), MAT_CADEIRA = mat('#6e7178', { roughness: 0.9 }), MAT_NOTE = mat('#c7cad1', { metalness: 0.6, roughness: 0.35 });
  const CORES_COD = ['#7dffb0', '#ffd24a', '#ff8af0', '#7aa8ff', '#e9e9ee', '#ff8a5a', '#9be7ff'];
  const POS = [[-3, -1.6], [0, -1.6], [3, -1.6], [-3, 1.6], [0, 1.6], [3, 1.6]];
  const alvos = [];
  const MAT_FUMACA = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0.3, depthWrite: false });
  const GEO_FUMACA = new THREE.SphereGeometry(0.018, 8, 6);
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
    // notebook
    const note = new THREE.Group(); note.position.set(0, 0.785, -0.42); g.add(note);
    note.add(caixa(0.5, 0.02, 0.34, MAT_NOTE, 0.008));
    const teclado = caixa(0.42, 0.004, 0.16, mat('#2a2c33'), 0, false); teclado.position.set(0, 0.012, 0.04); note.add(teclado);
    const telaTex = canvasTex(320, 200);
    const tampaN = new THREE.Group(); tampaN.position.set(0, 0.01, -0.17); tampaN.rotation.x = -0.22; note.add(tampaN);
    const costas = caixa(0.5, 0.32, 0.012, MAT_NOTE, 0.005); costas.position.y = 0.16; tampaN.add(costas);
    const telaN = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.29), new THREE.MeshBasicMaterial({ map: telaTex.t, toneMapped: false }));
    telaN.position.set(0, 0.16, 0.007); tampaN.add(telaN);
    // caneca
    const caneca = new THREE.Group(); const corpoC = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.11, 18), mat('#f2f2f4', { roughness: 0.4 })); corpoC.castShadow = true; caneca.add(corpoC);
    const alca = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.009, 8, 16), corpoC.material); alca.position.x = 0.05; caneca.add(alca);
    const cafe = new THREE.Mesh(new THREE.CircleGeometry(0.04, 16), mat('#4a2c17')); cafe.rotation.x = -Math.PI / 2; cafe.position.y = 0.05; caneca.add(cafe);
    caneca.position.set(0.55, 0.835, -0.35); g.add(caneca);
    const fumaca = [0, 1, 2].map(() => { const f = new THREE.Mesh(GEO_FUMACA, MAT_FUMACA.clone()); g.add(f); return f; });

    // bonequinho de pelúcia: rosto virado para o telão (-z)
    const bon = new THREE.Group(); bon.position.set(0, 0.48, 0.1); bon.rotation.y = Math.PI; g.add(bon);
    const tronco = new THREE.Group(); bon.add(tronco);              // inclina para a tela quando trabalha
    const corpo = caixa(0.66, 0.66, 0.52, MAT_PELUCIA, 0.13); corpo.position.y = 0.36; tronco.add(corpo);
    const olhos = [-0.13, 0.13].map(ox => { const o = caixa(0.1, 0.12, 0.02, MAT_OLHO, 0, false); o.position.set(ox, 0.47, 0.265); tronco.add(o); return o; });
    [-0.17, 0.17].forEach(px => { const p = caixa(0.18, 0.16, 0.22, MAT_PELUCIA, 0.06); p.position.set(px, -0.02, 0.16); bon.add(p); });
    const braco = s => { const ombro = new THREE.Group(); ombro.position.set(s * 0.42, 0.3, 0.02); tronco.add(ombro);
      const sup = caixa(0.17, 0.17, 0.5, MAT_PELUCIA, 0.07); sup.position.z = 0.24; ombro.add(sup);
      const mao = new THREE.Group(); mao.position.z = 0.5; ombro.add(mao);
      mao.add(caixa(0.17, 0.12, 0.13, MAT_PELUCIA, 0.05));
      return { ombro, mao }; };
    const bE = braco(-1), bD = braco(1);
    const canecaMao = caneca.clone(); canecaMao.visible = false; canecaMao.position.set(0, 0.07, 0.07); canecaMao.rotation.y = Math.PI / 2; bD.mao.add(canecaMao);
    corpo.userData.agente = a.id; alvos.push(corpo);

    // etiqueta e balão (HTML por cima)
    const el = document.createElement('div');
    el.style.cssText = 'position:absolute;left:0;top:0;display:flex;flex-direction:column;align-items:center;gap:4px;font:600 12px Inter,system-ui,sans-serif;white-space:nowrap;will-change:transform;pointer-events:auto;cursor:pointer';
    el.innerHTML = `<div class="b" style="background:#fff;color:#16171b;padding:4px 9px;border-radius:10px;box-shadow:0 4px 14px #0006;display:none"></div><div style="display:flex;align-items:center;gap:6px;background:#0e0f13d9;color:#fff;padding:3px 9px;border-radius:99px;border:1px solid #ffffff22"><span style="width:8px;height:8px;border-radius:50%;background:${a.cor}"></span>${a.nome}<span class="s" style="color:#5dff9e"></span></div>`;
    el.addEventListener('click', () => opcoes.aoTocar && opcoes.aoTocar(a.id));
    camadaTxt.append(el);
    const ritmo = 0.85 + Math.random() * 0.35; // cada um digita num ritmo um pouco diferente
    return { ...a, g, tronco, olhos, bE, bD, caneca, canecaMao, fumaca, telaTex, linhas: Array.from({ length: 12 }, novaLinha), acc: 0, el, bal: el.querySelector('.b'), sel: el.querySelector('.s'), fase: i * 1.37, ritmo, ultimaFala: null, ultimaMarca: null };
  });
  function novaLinha() { return { ind: (Math.random() * 4 | 0) * 14, partes: Array.from({ length: 1 + (Math.random() * 4 | 0) }, () => ({ w: 18 + Math.random() * 60 | 0, c: CORES_COD[Math.random() * CORES_COD.length | 0] })) }; }
  function desenharTela(a, ativo, t) {
    const g = a.telaTex.g; g.fillStyle = ativo ? '#0b1020' : '#121418'; g.fillRect(0, 0, 320, 200);
    g.fillStyle = '#1c2233'; g.fillRect(0, 0, 320, 18); ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(12 + i * 14, 9, 4, 0, 7); g.fill(); });
    a.linhas.forEach((ln, j) => { let x = 12 + ln.ind; ln.partes.forEach(p => { if (x + p.w < 310) { g.fillStyle = ativo ? p.c : '#394050'; g.fillRect(x, 26 + j * 14, p.w, 7); } x += p.w + 8; }); });
    g.fillStyle = '#e9e9ee'; if ((t * 2.5 | 0) % 2) g.fillRect(12, 26 + 12 * 14 - 2, 9, 9);
    a.telaTex.t.needsUpdate = true;
  }

  // ---------- telão: o vídeo do dia ----------
  let st = {};
  function desenharTelao() {
    const g = telao.g, W = 1280, H = 560;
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

  // ---------- câmera: passeia sozinha; arrastar gira; tocar num bonequinho chama aoTocar ----------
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

  const v = new THREE.Vector3(), relogio = new THREE.Clock();
  let t = 0, quadros = 0, ultimoTelao = 0, ultimaTela = 0, visivel = true;
  new IntersectionObserver(es => (visivel = es[0].isIntersecting)).observe(box);
  function quadro() {
    requestAnimationFrame(quadro);
    const dt = Math.min(0.05, relogio.getDelta());
    if (!visivel || document.hidden) return;
    t += dt; quadros++;
    // câmera suave: vai das costas (vê as telas e o telão) até a frente (vê as carinhas)
    desvio += (desvioAlvo - desvio) * Math.min(1, dt * 6);
    const retrato = cam.aspect < 1;
    // celular em pé: olha ao longo das fileiras (cabe tudo na tela estreita)
    const ang = (reduz ? (retrato ? 1.75 : 2.2) : retrato ? 1.62 + Math.sin(t * 0.07) * 0.4 : 1.5 + Math.sin(t * 0.07) * 0.75) + desvio;
    const r = retrato ? 8.6 : 8.2;
    cam.position.set(Math.sin(ang) * r, retrato ? 2.9 : 2.55, Math.cos(ang) * r * 0.95);
    cam.lookAt(retrato ? -1.2 : 0, retrato ? 0.6 : 0.9, retrato ? 0 : -0.2);

    const vez = Math.floor(t / CAFE_CADA) % ag.length, fc = t % CAFE_CADA;
    const atualizaTelas = t - ultimaTela > 1 / 12; if (atualizaTelas) ultimaTela = t;
    ag.forEach((a, i) => {
      const s = (st[a.id] || {}).status || 'esperando';
      const bebendo = !reduz && i === vez && fc < CAFE_DUR;
      const vel = reduz ? 0 : (s === 'rodando' ? 26 : s === 'esperando' ? 9 : 0) * a.ritmo;
      const ph = t * vel + a.fase;
      // teclas: batidas curtas e irregulares, mãos alternando
      const tecla = k => Math.max(0, Math.sin(ph + k) + 0.35 * Math.sin(ph * 1.73 + k * 2));
      const respira = Math.sin(t * 1.6 + a.fase) * 0.006;
      const BASE = 0.12;
      let incl = 0;
      if (s === 'ok' && !bebendo) { // terminou: braços soltos, encosta na cadeira
        a.bE.ombro.rotation.set(0.6, 0.25, 0); a.bD.ombro.rotation.set(0.6, -0.25, 0); incl = -0.14;
      } else {
        incl = vel ? 0.08 : 0;
        a.bE.ombro.rotation.set(BASE - tecla(0) * 0.07, 0.1, 0);
        if (s === 'aguardando' && !bebendo) a.bD.ombro.rotation.set(-1.9, -0.1, Math.sin(t * 7) * 0.4);
        else a.bD.ombro.rotation.set(BASE - tecla(Math.PI) * 0.07, -0.1, 0);
      }
      // café: pega a caneca, leva à boca, dá goles, devolve
      if (bebendo) {
        const sobe = suave(fc / 0.7) * suave((CAFE_DUR - fc) / 0.7);
        a.bD.ombro.rotation.set(BASE + (-0.8 - BASE) * sobe, -0.1 - 0.75 * sobe, 0);
        a.canecaMao.visible = sobe > 0.2; a.caneca.visible = !a.canecaMao.visible;
        a.canecaMao.rotation.z = -0.55 * suave((sobe - 0.8) / 0.2) - (sobe > 0.95 ? Math.sin(t * 3) * 0.08 : 0);
        a.olhos.forEach(o => (o.scale.y = 1 - 0.82 * suave((sobe - 0.85) / 0.15)));
        incl = -0.12 * sobe;
      } else { a.canecaMao.visible = false; a.caneca.visible = true; a.olhos.forEach(o => (o.scale.y = 1)); }
      if (!bebendo && ((t + a.fase * 3) % 4.3) < 0.12) a.olhos.forEach(o => (o.scale.y = 0.15)); // piscar
      a.tronco.rotation.x += (incl - a.tronco.rotation.x) * Math.min(1, dt * 5);
      a.tronco.position.y = respira + (vel ? (tecla(0) + tecla(Math.PI)) * 0.004 : 0);
      // fumacinha da caneca na mesa
      a.fumaca.forEach((f, k) => { const u = (t * 0.5 + k / 3 + a.fase) % 1; f.visible = a.caneca.visible; f.position.set(0.55 + Math.sin(u * 6 + k) * 0.02, 0.9 + u * 0.22, -0.35); f.material.opacity = 0.3 * (1 - u); });
      // tela: código rolando (12 vezes por segundo)
      if (atualizaTelas) { a.acc += vel / 12 * 0.06; while (a.acc > 1) { a.acc -= 1; a.linhas.shift(); a.linhas.push(novaLinha()); } desenharTela(a, s === 'rodando', t); }
      // etiqueta presa na cabeça
      v.set(a.g.position.x, 1.35, a.g.position.z + 0.1).project(cam);
      a.el.style.transform = `translate(${((v.x * 0.5 + 0.5) * box.clientWidth).toFixed(1)}px,${((-v.y * 0.5 + 0.5) * box.clientHeight).toFixed(1)}px) translate(-50%,-100%)`;
      const fala = bebendo ? '☕ pausa pro café' : s === 'aguardando' ? '✋ precisa de você!' : s === 'rodando' ? (st[a.id] || {}).fala || 'trabalhando...' : '';
      if (a.ultimaFala !== fala) { a.ultimaFala = fala; a.bal.textContent = fala; a.bal.style.display = fala ? 'block' : 'none'; }
      const marca = s === 'ok' ? ' ✓' : ''; if (a.ultimaMarca !== marca) { a.ultimaMarca = marca; a.sel.textContent = marca; }
    });
    if (t - ultimoTelao > 1) { desenharTelao(); ultimoTelao = t; }
    if (quadros % 4 === 0) renderer.shadowMap.needsUpdate = true; // sombras 15 vezes por segundo bastam
    renderer.render(cena, cam);
  }
  desenharTelao(); renderer.shadowMap.needsUpdate = true; quadro();
  return { estado(novo) { st = novo || {}; desenharTelao(); } };
}
