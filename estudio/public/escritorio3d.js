// Escritório 3D do Estúdio: sala de startup com bonequinhos de pelúcia laranja trabalhando.
// Uso: import { criarEscritorio } from './escritorio3d.js';
//      const sala = criarEscritorio(divContainer, [{ id, nome, cor }]);
//      sala.estado({ pesquisador: { status: 'rodando', fala: 'pesquisando...' } });
// status: 'rodando' (digita rápido), 'esperando' (digita devagar), 'ok' (terminou, relaxa), 'aguardando' (acena: precisa de você)
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

const CAFE_CADA = 9, CAFE_DUR = 3.4;
const LARANJA = '#f26a21';

export function criarEscritorio(box, mesas) {
  const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
  box.style.position = 'relative';
  const cv = document.createElement('canvas'); cv.style.cssText = 'display:block;width:100%;height:100%;border-radius:inherit;touch-action:pan-y';
  const camadaTxt = document.createElement('div'); camadaTxt.style.cssText = 'position:absolute;inset:0;pointer-events:none;overflow:hidden;border-radius:inherit';
  box.append(cv, camadaTxt);

  const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75));
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  const cena = new THREE.Scene(); cena.background = new THREE.Color('#141519');
  const cam = new THREE.PerspectiveCamera(40, 1, 0.1, 80);

  // ---------- materiais e utilidades ----------
  const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85, metalness: 0, ...o });
  const caixa = (w, h, d, m, r = 0) => { const g = r ? new RoundedBoxGeometry(w, h, d, 3, r) : new THREE.BoxGeometry(w, h, d); const me = new THREE.Mesh(g, m); me.castShadow = me.receiveShadow = true; return me; };
  const canvasTex = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return { c, g: c.getContext('2d'), t }; };
  // "pelo" da pelúcia: ruído fino usado como relevo
  const pelo = canvasTex(128, 128);
  for (let i = 0; i < 9000; i++) { const v = 120 + Math.random() * 135 | 0; pelo.g.fillStyle = `rgb(${v},${v},${v})`; pelo.g.fillRect(Math.random() * 128, Math.random() * 128, 1, 2); }
  pelo.t.wrapS = pelo.t.wrapT = THREE.RepeatWrapping; pelo.t.colorSpace = THREE.NoColorSpace;
  const MAT_PELUCIA = mat(LARANJA, { roughness: 1, bumpMap: pelo.t, bumpScale: 0.9 });
  const MAT_OLHO = mat('#0b0b0c', { roughness: 0.6 });

  // ---------- a sala ----------
  const LX = 8, LZ = 7, ALT = 3.3;
  const sala = new THREE.Mesh(new THREE.BoxGeometry(LX * 2, ALT, LZ * 2), [
    mat('#3e4047'), mat('#3e4047'), mat('#141518'), mat('#2f3136', { roughness: 0.95 }), mat('#26282d'), mat('#3e4047'),
  ]);
  sala.material.forEach(m => (m.side = THREE.BackSide)); // casa de bonecas: a parede do lado da câmera some
  sala.position.y = ALT / 2; sala.receiveShadow = true; cena.add(sala);
  // carpete
  const carpete = caixa(LX * 2 - 0.4, 0.02, LZ * 2 - 0.4, mat('#3a3c42', { roughness: 1, bumpMap: pelo.t, bumpScale: 0.3 })); carpete.position.y = 0.01; cena.add(carpete);

  // fitas de LED no teto (como na foto: retângulos e diagonais)
  const MAT_LED = new THREE.MeshBasicMaterial({ color: new THREE.Color('#dfe9ff').multiplyScalar(1.5), toneMapped: false });
  const fita = (x1, z1, x2, z2) => { const dx = x2 - x1, dz = z2 - z1, L = Math.hypot(dx, dz); const m = new THREE.Mesh(new THREE.BoxGeometry(L, 0.03, 0.05), MAT_LED); m.position.set((x1 + x2) / 2, ALT - 0.02, (z1 + z2) / 2); m.rotation.y = -Math.atan2(dz, dx); cena.add(m); };
  fita(-6, -5, 6, -5); fita(-6, 5, 6, 5); fita(-6, -5, -6, 5); fita(6, -5, 6, 5);
  fita(-6, -5, 0, 0); fita(6, -5, 0, 0); fita(-6, 5, 0, 0); fita(6, 5, 0, 0); fita(-3, -5, -3, 5); fita(3, -5, 3, 5);

  // palco com fita azul e telão
  const palco = caixa(7, 0.22, 1.6, mat('#2a2b30')); palco.position.set(0, 0.11, -LZ + 0.8); cena.add(palco);
  const MAT_AZUL = new THREE.MeshBasicMaterial({ color: new THREE.Color('#3b82f6').multiplyScalar(2.5), toneMapped: false });
  const fitaAzul = new THREE.Mesh(new THREE.BoxGeometry(7, 0.03, 0.03), MAT_AZUL); fitaAzul.position.set(0, 0.23, -LZ + 1.6); cena.add(fitaAzul);
  const telao = canvasTex(1280, 560);
  const tela = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 2.7), new THREE.MeshBasicMaterial({ map: telao.t, toneMapped: false }));
  tela.position.set(0, 1.85, -LZ + 0.03); cena.add(tela);
  const moldura = caixa(6.35, 2.85, 0.06, mat('#0c0d10')); moldura.position.set(0, 1.85, -LZ + 0.01); cena.add(moldura);

  // janela com a cidade (parede da direita)
  const cidade = canvasTex(1024, 512);
  { const g = cidade.g, gr = g.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, '#9fc3e8'); gr.addColorStop(0.7, '#dfe8ef'); gr.addColorStop(1, '#c9d3da'); g.fillStyle = gr; g.fillRect(0, 0, 1024, 512);
    for (let i = 0; i < 46; i++) { const w = 30 + Math.random() * 70, h = 80 + Math.random() * 300, x = Math.random() * 1024; g.fillStyle = ['#7d8a96', '#8f9ba6', '#6b7785', '#a2acb5'][i % 4]; g.fillRect(x, 512 - h, w, h); g.fillStyle = '#ffffff33'; for (let j = 512 - h + 8; j < 505; j += 14) for (let k = x + 5; k < x + w - 6; k += 12) g.fillRect(k, j, 6, 7); }
    g.fillStyle = '#5f8f5a'; for (let i = 0; i < 40; i++) { g.beginPath(); g.arc(Math.random() * 1024, 500 + Math.random() * 20, 18 + Math.random() * 20, 0, 7); g.fill(); } }
  const vidro = new THREE.Mesh(new THREE.PlaneGeometry(9, 2.5), new THREE.MeshBasicMaterial({ map: cidade.t, toneMapped: false, color: new THREE.Color(1.1, 1.1, 1.1) }));
  vidro.rotation.y = Math.PI / 2; vidro.position.set(-LX + 0.02, 1.65, 1.2); cena.add(vidro);
  for (let i = 0; i <= 4; i++) { const p = caixa(0.08, 2.5, 0.08, mat('#1d1e22')); p.position.set(-LX + 0.05, 1.65, 1.2 - 4.5 + i * 2.25); cena.add(p); }
  const peitoril = caixa(0.25, 0.08, 9.1, mat('#1d1e22')); peitoril.position.set(-LX + 0.12, 0.42, 1.2); cena.add(peitoril);

  // TV no pedestal com gráfico
  const tvTex = canvasTex(512, 300);
  { const g = tvTex.g; g.fillStyle = '#0d1117'; g.fillRect(0, 0, 512, 300); g.strokeStyle = '#3b82f6'; g.lineWidth = 5; g.beginPath(); let y = 220; g.moveTo(20, y); for (let x = 20; x < 500; x += 30) { y = Math.max(40, y - (Math.random() * 40 - 12)); g.lineTo(x, y); } g.stroke(); g.fillStyle = '#e9e9ee'; g.font = '700 30px Inter, system-ui, sans-serif'; g.fillText('Visualizações', 20, 40); }
  const tv = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.88), new THREE.MeshBasicMaterial({ map: tvTex.t, toneMapped: false }));
  tv.position.set(-5.6, 1.55, -5.2); tv.rotation.y = 0.6; cena.add(tv);
  const tvCorpo = caixa(1.58, 0.95, 0.05, mat('#0c0d10')); tvCorpo.position.copy(tv.position); tvCorpo.rotation.y = tv.rotation.y; tvCorpo.translateZ(-0.03); cena.add(tvCorpo);
  const ped = caixa(0.08, 1.1, 0.08, mat('#1d1e22')); ped.position.set(-5.6, 0.55, -5.2); cena.add(ped);
  const pedBase = caixa(0.6, 0.04, 0.4, mat('#1d1e22')); pedBase.position.set(-5.6, 0.02, -5.2); cena.add(pedBase);
  // máquina de café e planta
  const maq = caixa(0.6, 1.3, 0.5, mat('#2b2d33', { metalness: 0.3, roughness: 0.4 }), 0.04); maq.position.set(7.4, 0.65, -4.5); cena.add(maq);
  const maqLuz = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.12), new THREE.MeshBasicMaterial({ color: new THREE.Color('#ffb347').multiplyScalar(2), toneMapped: false })); maqLuz.position.set(7.09, 1.05, -4.5); maqLuz.rotation.y = -Math.PI / 2; cena.add(maqLuz);
  const vaso = caixa(0.45, 0.5, 0.45, mat('#1d1e22')); vaso.position.set(7.3, 0.25, -6.2); cena.add(vaso);
  for (let i = 0; i < 7; i++) { const f = caixa(0.12, 0.9, 0.12, mat('#3f8f5a'), 0.05); f.position.set(7.3 + Math.cos(i) * 0.12, 0.85, -6.2 + Math.sin(i) * 0.12); f.rotation.set(Math.sin(i * 2) * 0.4, 0, Math.cos(i * 3) * 0.4); cena.add(f); }

  // luzes
  cena.add(new THREE.HemisphereLight('#dfe6ff', '#2a2b30', 0.9));
  const sol = new THREE.DirectionalLight('#fff4e6', 1.6); sol.position.set(-9, 7, 3); sol.target.position.set(0, 0, 0);
  sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); Object.assign(sol.shadow.camera, { left: -9, right: 9, top: 8, bottom: -8, near: 1, far: 30 }); sol.shadow.bias = -0.0004; sol.shadow.radius = 4;
  cena.add(sol, sol.target);
  [[-3, -2], [3, -2], [-3, 3], [3, 3]].forEach(([x, z]) => { const p = new THREE.PointLight('#dfe9ff', 6, 7, 2); p.position.set(x, ALT - 0.3, z); cena.add(p); });
  const azul = new THREE.PointLight('#3b82f6', 5, 6, 2); azul.position.set(0, 1.2, -LZ + 1.2); cena.add(azul);

  // ---------- mesas e bonequinhos ----------
  const MAT_MESA = mat('#8b8e96', { roughness: 0.7 }), MAT_PE = mat('#5c5f66'), MAT_CADEIRA = mat('#6e7178', { roughness: 0.9 }), MAT_NOTE = mat('#c7cad1', { metalness: 0.6, roughness: 0.35 });
  const CORES_COD = ['#7dffb0', '#ffd24a', '#ff8af0', '#7aa8ff', '#e9e9ee', '#ff8a5a', '#9be7ff'];
  const POS = [[-3, -1.6], [0, -1.6], [3, -1.6], [-3, 1.6], [0, 1.6], [3, 1.6]];
  const ag = mesas.slice(0, 6).map((a, i) => {
    const [x, z] = POS[i];
    const g = new THREE.Group(); g.position.set(x, 0, z); cena.add(g);
    // mesa (na frente do bonequinho, virada para o telão)
    const tampo = caixa(1.9, 0.06, 0.85, MAT_MESA, 0.02); tampo.position.set(0, 0.75, -0.55); g.add(tampo);
    const lateral = caixa(1.9, 0.6, 0.04, MAT_PE); lateral.position.set(0, 0.42, -0.95); g.add(lateral);
    [-0.9, 0.9].forEach(px => { const p = caixa(0.05, 0.72, 0.8, MAT_PE); p.position.set(px, 0.36, -0.55); g.add(p); });
    // cadeira
    const cad = new THREE.Group(); cad.position.set(0, 0, 0.12); g.add(cad);
    const assento = caixa(0.62, 0.08, 0.58, MAT_CADEIRA, 0.03); assento.position.y = 0.44; cad.add(assento);
    const encosto = caixa(0.62, 0.62, 0.07, MAT_CADEIRA, 0.03); encosto.position.set(0, 0.8, 0.3); encosto.rotation.x = 0.1; cad.add(encosto);
    const coluna = caixa(0.06, 0.4, 0.06, MAT_PE); coluna.position.y = 0.2; cad.add(coluna);
    const pe = caixa(0.5, 0.03, 0.5, MAT_PE); pe.position.y = 0.02; cad.add(pe);
    // notebook com a tela virada para o bonequinho
    const note = new THREE.Group(); note.position.set(0, 0.785, -0.42); g.add(note);
    const baseN = caixa(0.5, 0.02, 0.34, MAT_NOTE, 0.008); note.add(baseN);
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
    const posCaneca = caneca.position.clone();

    // bonequinho de pelúcia (de costas para a câmera de trás, rosto para o telão = -z)
    const bon = new THREE.Group(); bon.position.set(0, 0.48, 0.1); bon.rotation.y = Math.PI; g.add(bon);
    const corpo = caixa(0.66, 0.66, 0.52, MAT_PELUCIA, 0.13); corpo.position.y = 0.36; bon.add(corpo);
    const olhos = [-0.13, 0.13].map(ox => { const o = caixa(0.1, 0.12, 0.02, MAT_OLHO); o.position.set(ox, 0.47, 0.26); bon.add(o); return o; });
        [-0.17, 0.17].forEach(px => { const p = caixa(0.18, 0.16, 0.22, MAT_PELUCIA, 0.06); p.position.set(px, -0.02, 0.16); bon.add(p); }); // pernas
    const braco = s => { const piv = new THREE.Group(); piv.position.set(s * 0.42, 0.3, 0.02); bon.add(piv);
      const sup = caixa(0.17, 0.17, 0.5, MAT_PELUCIA, 0.07); sup.position.z = 0.24; piv.add(sup);
      const mao = new THREE.Group(); mao.position.z = 0.5; piv.add(mao);
      const m = caixa(0.17, 0.12, 0.13, MAT_PELUCIA, 0.05); mao.add(m);
      return { piv, mao }; };
    const bE = braco(-1), bD = braco(1);
    bD.piv.rotation.y = -0.1; bE.piv.rotation.y = 0.1;
    // caneca na mão (aparece só no café)
    const canecaMao = caneca.clone(); canecaMao.visible = false; canecaMao.position.set(0, 0.06, 0.06); canecaMao.rotation.y = Math.PI / 2; bD.mao.add(canecaMao);

    // etiqueta e balão (HTML)
    const el = document.createElement('div');
    el.style.cssText = 'position:absolute;left:0;top:0;transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center;gap:4px;font:600 12px Inter,system-ui,sans-serif;white-space:nowrap;will-change:transform';
    el.innerHTML = `<div class="b" style="background:#fff;color:#16171b;padding:4px 9px;border-radius:10px;box-shadow:0 4px 14px #0006;display:none"></div><div style="display:flex;align-items:center;gap:6px;background:#0e0f13d9;color:#fff;padding:3px 9px;border-radius:99px;border:1px solid #ffffff22"><span style="width:8px;height:8px;border-radius:50%;background:${a.cor}"></span>${a.nome}<span class="s"></span></div>`;
    camadaTxt.append(el);
    return { ...a, g, bon, corpo, olhos, bE, bD, caneca, posCaneca, canecaMao, telaTex, linhas: Array.from({ length: 12 }, novaLinha), acc: 0, el, bal: el.querySelector('.b'), sel: el.querySelector('.s'), fase: i * 0.7 };
  });
  function novaLinha() { return { ind: (Math.random() * 4 | 0) * 14, partes: Array.from({ length: 1 + (Math.random() * 4 | 0) }, () => ({ w: 18 + Math.random() * 60 | 0, c: CORES_COD[Math.random() * CORES_COD.length | 0] })) }; }
  function desenharTela(a, ativo) {
    const g = a.telaTex.g; g.fillStyle = ativo ? '#0b1020' : '#121418'; g.fillRect(0, 0, 320, 200);
    g.fillStyle = '#1c2233'; g.fillRect(0, 0, 320, 18); ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(12 + i * 14, 9, 4, 0, 7); g.fill(); });
    a.linhas.forEach((ln, j) => { let x = 12 + ln.ind; ln.partes.forEach(p => { if (x + p.w < 310) { g.fillStyle = ativo ? p.c : '#394050'; g.fillRect(x, 26 + j * 14, p.w, 7); } x += p.w + 8; }); });
    g.fillStyle = '#e9e9ee'; if ((performance.now() / 400 | 0) % 2) g.fillRect(12, 26 + 12 * 14 - 2, 9, 9);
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

  // ---------- câmera (passeia sozinha; arraste para girar) ----------
  let arrasto = null, desvio = 0;
  cv.addEventListener('pointerdown', e => { arrasto = { x: e.clientX, d: desvio }; });
  addEventListener('pointerup', () => (arrasto = null));
  addEventListener('pointermove', e => { if (arrasto) desvio = arrasto.d + (e.clientX - arrasto.x) * 0.006; });

  let composer, bloom;
  function ajustar() {
    const w = box.clientWidth, h = box.clientHeight || w * 0.56;
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    if (!composer) {
      composer = new EffectComposer(renderer);
      composer.addPass(new RenderPass(cena, cam));
      bloom = new UnrealBloomPass(new THREE.Vector2(w, h), 0.4, 0.4, 0.92); composer.addPass(bloom);
      composer.addPass(new OutputPass());
    }
    composer.setSize(w, h);
  }
  ajustar(); new ResizeObserver(ajustar).observe(box);

  const v = new THREE.Vector3(), t0 = performance.now();
  let ultimoTelao = 0;
  function quadro() {
    const t = (performance.now() - t0) / 1000;
    // câmera: vai das costas (vê as telas e o telão) até a frente (vê as carinhas)
    const ang = (reduz ? 2.2 : 1.5 + Math.sin(t * 0.09) * 0.75) + desvio;
    const r = cam.aspect < 1 ? 10.5 : 8.2;
    cam.position.set(Math.sin(ang) * r, cam.aspect < 1 ? 3.0 : 2.55, Math.cos(ang) * r * 0.95);
    cam.lookAt(0, 0.9, -0.2);

    const vez = Math.floor(t / CAFE_CADA) % ag.length, fc = t % CAFE_CADA;
    ag.forEach((a, i) => {
      const s = (st[a.id] || {}).status || 'esperando';
      const bebendo = !reduz && i === vez && fc < CAFE_DUR;
      const vel = s === 'rodando' ? 34 : s === 'esperando' ? 14 : 0; // rad/s: digitação rápida
      const bate = reduz ? 0 : Math.sin(t * vel + a.fase);
      // braços
      const baseX = 0.12;
      if (s === 'ok' && !bebendo) { a.bE.piv.rotation.x = a.bD.piv.rotation.x = 1.35; a.corpo.rotation.x = -0.08; }
      else {
        a.corpo.rotation.x = 0;
        a.bE.piv.rotation.x = baseX + bate * 0.09;
        if (s === 'aguardando' && !bebendo) { a.bD.piv.rotation.x = -1.9; a.bD.piv.rotation.z = Math.sin(t * 7) * 0.4; }
        else { a.bD.piv.rotation.z = 0; a.bD.piv.rotation.x = baseX - bate * 0.09; }
      }
      a.corpo.position.y = 0.36 + (vel ? Math.abs(bate) * 0.008 : 0);
      // café
      if (bebendo) {
        const sobe = Math.min(1, fc / 0.6) * Math.min(1, (CAFE_DUR - fc) / 0.6);
        a.bD.piv.rotation.x = baseX + (-0.75 - baseX) * sobe; a.bD.piv.rotation.y = -0.1 - 0.75 * sobe;
        a.canecaMao.visible = sobe > 0.15; a.caneca.visible = !a.canecaMao.visible;
        a.canecaMao.rotation.z = sobe > 0.9 ? -0.5 - Math.sin(t * 2) * 0.1 : 0;
        a.olhos.forEach(o => (o.scale.y = sobe > 0.9 ? 0.18 : 1));
      } else { a.bD.piv.rotation.y = -0.1; a.canecaMao.visible = false; a.caneca.visible = true; a.olhos.forEach(o => (o.scale.y = 1)); }
      // piscar
      if (!bebendo && ((t + a.fase * 3) % 4.3) < 0.12) a.olhos.forEach(o => (o.scale.y = 0.15));
      // tela: código rolando (mais rápido quando trabalha)
      a.acc += vel / 60 * 0.45;
      while (a.acc > 1) { a.acc -= 1; a.linhas.shift(); a.linhas.push(novaLinha()); }
      desenharTela(a, s === 'rodando');
      // etiqueta presa na cabeça
      v.set(a.g.position.x, 1.35, a.g.position.z + 0.1).project(cam);
      const x = (v.x * 0.5 + 0.5) * box.clientWidth, y = (-v.y * 0.5 + 0.5) * box.clientHeight;
      a.el.style.transform = `translate(${x}px,${y}px) translate(-50%,-100%)`;
      a.el.style.display = v.z < 1 ? 'flex' : 'none';
      const fala = bebendo ? '☕ pausa pro café' : s === 'aguardando' ? '✋ precisa de você!' : s === 'rodando' ? (st[a.id] || {}).fala || 'trabalhando...' : '';
      if (a.bal.textContent !== fala) { a.bal.textContent = fala; a.bal.style.display = fala ? 'block' : 'none'; }
      const marca = s === 'ok' ? ' ✓' : ''; if (a.sel.textContent !== marca) { a.sel.textContent = marca; a.sel.style.color = '#5dff9e'; }
    });
    if (t - ultimoTelao > 1) { desenharTelao(); ultimoTelao = t; }
    composer.render();
    requestAnimationFrame(quadro);
  }
  desenharTelao(); quadro();
  return { estado(novo) { st = novo || {}; desenharTelao(); } };
}
