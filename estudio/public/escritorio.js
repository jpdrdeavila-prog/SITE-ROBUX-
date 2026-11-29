// Escritório animado do Estúdio: bonequinhos em pixel art trabalhando em mesas, com café.
// Uso: const esc = new Escritorio(canvas, AGENTES); esc.estado({ pesquisador: { status: 'rodando', fala: '...' } });
// status: 'rodando' (digita rápido, tela acesa), 'ok' (terminou), 'esperando' (digita devagar), 'aguardando' (levanta a mão)
(function () {
  const W = 320, H = 214;                           // cena lógica em "pixels"
  const LARANJA = '#d97757', LARANJA_ESC = '#b5583a', OLHO = '#1d1b1a';
  const CAFE_CADA = 9;                              // a cada 9 s o próximo toma café
  const CAFE_DUR = 3.2;

  function Escritorio(canvas, agentes) {
    this.c = canvas; this.ctx = canvas.getContext('2d');
    this.ag = agentes;                              // [{ id, nome, cor }]
    this.st = {};
    this.t0 = performance.now();
    this.linhas = agentes.map(() => Array.from({ length: 9 }, () => novaLinha()));
    this.reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const loop = () => { this.desenhar(); this.raf = requestAnimationFrame(loop); };
    this.ajustar(); addEventListener('resize', () => this.ajustar());
    loop();
  }
  const CORES_COD = ['#7dffb0', '#ffd24a', '#ff8af0', '#7aa8ff', '#e9e9ee', '#ff8a5a'];
  function novaLinha() { return { ind: (Math.random() * 3 | 0) * 2, partes: Array.from({ length: 1 + (Math.random() * 3 | 0) }, () => ({ w: 2 + (Math.random() * 7 | 0), c: CORES_COD[Math.random() * CORES_COD.length | 0] })) }; }

  Escritorio.prototype.ajustar = function () {
    const larg = this.c.parentElement.clientWidth || W * 3;
    const esc = Math.max(1, Math.min(4, Math.floor(larg / W * 2) / 2));
    this.s = esc;
    this.c.width = W * esc * 2; this.c.height = H * esc * 2;   // 2x para nitidez
    this.c.style.width = Math.min(larg, W * esc) + 'px';
    this.c.style.height = 'auto';
    this.ctx.imageSmoothingEnabled = false;
  };
  Escritorio.prototype.estado = function (st) { this.st = st || {}; };

  Escritorio.prototype.desenhar = function () {
    const ctx = this.ctx, k = this.c.width / W, t = (performance.now() - this.t0) / 1000;
    const r = (x, y, w, h, c) => { ctx.fillStyle = c; ctx.fillRect(Math.round(x * k), Math.round(y * k), Math.ceil(w * k), Math.ceil(h * k)); };
    const txt = (s, x, y, tam, c, al = 'center', peso = '600') => { ctx.font = `${peso} ${tam * k}px "JetBrains Mono", ui-monospace, monospace`; ctx.fillStyle = c; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillText(s, x * k, y * k); };

    // ---- sala ----
    r(0, 0, W, 74, '#2a2d3a');                                   // parede
    for (let x = 0; x < W; x += 16) r(x, 0, 1, 74, '#2e3140');   // listras
    r(0, 74, W, H - 74, '#3b3330');                              // piso de madeira
    for (let y = 80; y < H; y += 10) { r(0, y, W, 1, '#342d2a'); for (let x = (y / 10 % 2) * 20; x < W; x += 40) r(x, y - 9, 1, 9, '#342d2a'); }
    r(0, 72, W, 3, '#1f2129');                                   // rodapé
    // janela com a cidade
    r(14, 10, 70, 44, '#1b1e27'); r(16, 12, 66, 40, '#ffb36b'); r(16, 12, 66, 18, '#ff8f6b'); r(16, 12, 66, 8, '#d9667a');
    [[18, 30, 10, 22], [30, 24, 12, 28], [44, 34, 8, 18], [54, 20, 12, 32], [68, 30, 12, 22]].forEach(([x, y, w, h]) => { r(x, y, w, h, '#2b2340'); for (let j = y + 3; j < y + h - 2; j += 5) for (let i = x + 2; i < x + w - 2; i += 4) if ((i * 7 + j * 3) % 5) r(i, j, 2, 2, '#ffd24a'); });
    r(48, 12, 2, 40, '#1b1e27'); r(16, 31, 66, 2, '#1b1e27');
    // quadro branco
    r(104, 12, 92, 42, '#e9e9ee'); r(104, 12, 92, 2, '#c9ccd6'); r(104, 52, 92, 3, '#8d92a6');
    txt('ESTÚDIO ESTÉREO', 150, 21, 6.2, '#1d1d25', 'center', '700');
    txt('vídeo do dia', 150, 30, 4.4, '#4d7cff', 'center', '600');
    const prontas = this.ag.filter(a => (this.st[a.id] || {}).status === 'ok').length;
    r(116, 38, 68, 6, '#d6d8e0'); r(116, 38, 68 * prontas / this.ag.length, 6, '#5dff9e');
    txt(`${prontas}/${this.ag.length} tarefas`, 150, 49, 4, '#1d1d25');
    // relógio (Brasília)
    const hb = new Date().toLocaleTimeString('pt-BR', { timeZone: 'America/Sao_Paulo', hour: '2-digit', minute: '2-digit' });
    r(212, 16, 30, 14, '#14151b'); txt(hb, 227, 23.5, 6, '#ff5a5f', 'center', '700');
    // máquina de café
    r(268, 30, 28, 42, '#55596a'); r(270, 34, 24, 10, '#1b1e27'); txt('CAFÉ', 282, 39.5, 4.2, '#ffd24a', 'center', '700');
    r(276, 52, 12, 2, '#2a2c33'); r(279, 58, 6, 8, '#f4f4f6'); r(266, 72, 32, 2, '#2a2c33');
    // planta
    r(300, 58, 12, 14, '#8b5a3c'); [[-6, -10], [0, -16], [6, -11], [-3, -20], [4, -22]].forEach(([dx, dy]) => r(306 + dx - 2, 58 + dy, 5, 10, '#3fae6a'));

    // ---- mesas ----
    const vez = Math.floor(t / CAFE_CADA) % this.ag.length, faseCafe = t % CAFE_CADA;
    this.ag.forEach((a, i) => {
      const col = i % 3, lin = Math.floor(i / 3);
      const cx = 56 + col * 104, cy = 112 + lin * 66;              // centro da mesa (tampo)
      const st = (this.st[a.id] || {}).status || 'esperando';
      const fala = (this.st[a.id] || {}).fala || '';
      const ativo = st === 'rodando';
      const bebendo = !this.reduz && i === vez && faseCafe < CAFE_DUR;
      const vel = ativo ? 16 : st === 'ok' ? 0 : 6;                 // batidas por segundo
      const bate = this.reduz ? 0 : Math.floor(t * vel) % 2;

      // cadeira
      r(cx - 44, cy - 10, 4, 22, '#1f2129'); r(cx - 44, cy + 4, 18, 4, '#1f2129'); r(cx - 36, cy + 8, 2, 10, '#1f2129');
      // bonequinho (de lado, olhando para a tela)
      const bx = cx - 38, by = cy - 14 + (ativo && !bebendo ? bate * 0.5 : 0);
      r(bx + 2, by + 12, 2, 6, LARANJA_ESC); r(bx + 6, by + 12, 2, 6, LARANJA_ESC); r(bx + 11, by + 12, 2, 6, LARANJA_ESC); r(bx + 15, by + 12, 2, 6, LARANJA_ESC); // pernas
      r(bx, by, 19, 13, LARANJA);                                   // corpo
      r(bx, by + 11, 19, 2, LARANJA_ESC);
      if (bebendo && faseCafe > 0.6 && faseCafe < CAFE_DUR - 0.4) { r(bx + 11, by + 3, 3, 1, OLHO); r(bx + 15, by + 3, 3, 1, OLHO); } // olhos fechados: aproveitando
      else { r(bx + 12, by + 2, 2, 4, OLHO); r(bx + 16, by + 2, 2, 4, OLHO); }
      r(bx - 3, by + 6, 4, 3, LARANJA);                             // braço de trás
      if (bebendo) {                                                // braço sobe com a caneca
        const sobe = Math.min(1, faseCafe / 0.6) * Math.min(1, (CAFE_DUR - faseCafe) / 0.4);
        const mx = bx + 20 + (1 - sobe) * 22, my = by + 6 - sobe * 2 + (1 - sobe) * 6;
        r(bx + 18, by + 6 - sobe * 2, 4 + (1 - sobe) * 18, 3, LARANJA);
        r(mx, my - 2, 6, 7, '#f4f4f6'); r(mx + 6, my, 2, 3, '#f4f4f6'); r(mx + 1, my - 1, 4, 1, '#6b4a2b');
        for (let s = 0; s < 3; s++) r(mx + 1 + s * 2, my - 5 - ((t * 6 + s * 2) % 4), 1, 2, '#ffffff88');
      } else {
        r(bx + 19, by + 7 + (bate ? -1 : 0), 7, 3, LARANJA);       // braço digitando
        r(bx + 23, by + 8 + (bate ? 0 : -1), 3, 2, LARANJA_ESC);
      }
      if (st === 'aguardando') { r(bx + 4, by - 9 - (Math.floor(t * 2) % 2), 3, 9, LARANJA); }  // mão levantada: esperando você
      if (st === 'ok' && !bebendo) txt('✓', bx + 9.5, by - 6, 8, '#5dff9e', 'center', '700');

      // mesa
      r(cx - 18, cy, 52, 4, '#8a6a4c'); r(cx - 18, cy + 4, 52, 2, '#6b4f37'); r(cx - 16, cy + 6, 3, 14, '#5a4330'); r(cx + 29, cy + 6, 3, 14, '#5a4330');
      r(cx - 12, cy - 2, 16, 2, '#2a2c33');                         // teclado
      // monitor (tela virada pro bonequinho e pra você)
      const mx = cx + 4, my = cy - 30;
      r(mx - 1, my - 1, 30, 22, '#14151b'); r(mx + 12, my + 21, 4, 5, '#14151b'); r(mx + 8, my + 25, 12, 2, '#14151b');
      r(mx, my, 28, 20, ativo ? '#0d1220' : '#121418');
      const L = this.linhas[i];
      if (!this.reduz && vel && Math.random() < vel / 60) { L.shift(); L.push(novaLinha()); }
      L.forEach((ln, j) => { let x = mx + 2 + ln.ind; ln.partes.forEach(p => { if (x + p.w < mx + 27) r(x, my + 2 + j * 2, p.w, 1, ativo ? p.c : '#3a3e4c'); x += p.w + 1; }); });
      if (Math.floor(t * 2) % 2) r(mx + 2, my + 18, 2, 1, '#e9e9ee');
      if (ativo) r(mx - 1, my - 1, 30, 1, a.cor);
      // caneca na mesa (some quando está na mão)
      if (!bebendo) { r(cx + 34 - 8, cy - 6, 5, 6, '#f4f4f6'); r(cx + 34 - 3, cy - 4, 2, 3, '#f4f4f6'); if (!this.reduz) r(cx + 34 - 7 + ((t * 3 | 0) % 3), cy - 9, 1, 2, '#ffffff55'); }
      // plaquinha com o nome
      r(cx - 18, cy + 21, 52, 9, '#1b1e27'); r(cx - 18, cy + 21, 2, 9, a.cor);
      txt(a.nome, cx + 9, cy + 25.8, 4.6, '#e9e9ee', 'center', '600');
      // balão de fala
      const b = bebendo ? '☕ pausa pro café' : st === 'aguardando' ? 'esperando você!' : ativo ? fala : '';
      if (b) {
        ctx.font = `600 ${4.2 * k}px "JetBrains Mono", ui-monospace, monospace`;
        const s = b.length > 30 ? b.slice(0, 29) + '…' : b;
        const lw = ctx.measureText(s).width / k + 6, lx = Math.min(W - lw - 2, Math.max(2, bx - 4)), ly = by - 17;
        r(lx, ly, lw, 9, '#f4f4f6'); r(lx + 6, ly + 9, 3, 2, '#f4f4f6');
        txt(s, lx + 3, ly + 4.8, 4.2, '#1d1d25', 'left', '600');
      }
    });
  };
  window.Escritorio = Escritorio;
})();
