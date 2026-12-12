// BIBLIOTECA de itens 3D do motor "olá" (skill "biblioteca").
// ~190 modelos procedurais low-poly, cada um com variações de cor/rótulo -> mais de 1.000 itens no catálogo.
// Tudo feito aqui (sem modelos de terceiros): pode usar em qualquer vídeo, sem direitos autorais.
// Uso no vídeo:  { item: 'maca-verde', x: 0.3, s: 1.4 }   ou   { item: 'lata', o: { cor: 'azul', txt: 'SUCO' } }
// Busca: node scripts/biblioteca.js busca café   |   folha de prévia: node scripts/biblioteca.js folha comida
// Convenção: base em y=0, frente para +z, altura típica 0,3 a 0,8 (use s para aumentar).
import * as THREE from 'three';
import { box, group, mat, textTex } from './objects.js';

const R = Math.PI / 180, TAU = Math.PI * 2;
export const CORES = {
  vermelho: '#e8463c', laranja: '#ff8a3d', amarelo: '#ffd23f', verde: '#3fbf6a', azul: '#3d7be0', roxo: '#8a5cf0',
  rosa: '#ff7eb6', preto: '#2a2a33', branco: '#f2f2f5', cinza: '#9aa0ad', marrom: '#8a5a34', dourado: '#f2c94c',
};
const cor = (c, d) => CORES[c] || c || d;

// ---------- primitivas compactas ----------
function at(o, p = {}) {
  o.position.set(p.x || 0, p.y || 0, p.z || 0); o.rotation.set((p.rx || 0) * R, (p.ry || 0) * R, (p.rz || 0) * R);
  o.scale.set(p.sx ?? p.s ?? 1, p.sy ?? p.s ?? 1, p.sz ?? p.s ?? 1); return o;
}
function msh(geo, c, p = {}) { const m = new THREE.Mesh(geo, p.m || mat(c, p)); m.castShadow = true; m.receiveShadow = true; return at(m, p); }
const G = (...c) => group(...c);
const B = (w, h, d, c, p = {}) => { const b = box(w, h, d, c, { rd: p.rd ?? 0.015, glow: p.glow, r: p.r, op: p.op, x: p.x, y: p.y, z: p.z }); if (p.rx || p.ry || p.rz) b.rotation.set((p.rx || 0) * R, (p.ry || 0) * R, (p.rz || 0) * R); return b; };
const S = (r, c, p = {}) => msh(new THREE.SphereGeometry(r, 24, 16), c, { ...p, y: (p.y ?? r) });
const Cy = (r, h, c, p = {}) => msh(new THREE.CylinderGeometry(p.rt ?? r, r, h, p.seg || 28, 1, false, p.t0 || 0, p.tl || TAU), c, { ...p, y: (p.y || 0) + (p.c ? 0 : h / 2) });
const Co = (r, h, c, p = {}) => Cy(r, h, c, { ...p, rt: 0 });
const To = (Rr, r, c, p = {}) => msh(new THREE.TorusGeometry(Rr, r, 12, 36, p.arc || TAU), c, p);
const Pl = (w, h, c, p = {}) => msh(new THREE.PlaneGeometry(w, h), c, p);
// etiqueta com texto (placa plana com fundo)
function E(txt, w, h, bg = '#ffffff', ink = '#1d1d25', p = {}) {
  const px = 360; const { tex } = textTex(String(txt), { col: ink, bg, w: Math.round(w * px), h: Math.round(h * px), fs: Math.round(Math.min(h * px * 0.62 / Math.max(1, String(txt).split('\n').length), w * px * 1.35 / Math.max(2, ...String(txt).split('\n').map(l => l.length)))) });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.7 }));
  m.receiveShadow = true; return at(m, p);
}
// casca de cilindro com rótulo (lata, garrafa, pote)
function rotulo(r, h, txt, bg, ink, y) {
  const px = 300, W = Math.round(TAU * r * px), H = Math.round(h * px);
  const { tex } = textTex(String(txt), { col: ink, bg, w: W, h: H, fs: Math.round(Math.min(H * 0.55, (TAU * r * px / 2.6) / Math.max(2, String(txt).length) * 1.6)) });
  tex.wrapS = THREE.RepeatWrapping; tex.offset.x = 0.25;
  const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.004, r * 1.004, h, 32, 1, true), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.5 }));
  m.position.y = y + h / 2; return m;
}
const tick = (o, f) => { o.userData.tick = f; return o; };
const PELE = '#f1c9a5', MAD = '#b07a46', MAD2 = '#8a5a34', ACO = '#c9ccd6', ESC = '#2a2a33', BRA = '#f4f4f6', VID = '#bfe3ff';

// ---------- modelos: (o) => Object3D ----------
const M = {
  // ===== COMIDA =====
  maca: o => G(S(0.16, cor(o.cor, '#e8463c'), { sy: 0.92 }), Cy(0.012, 0.08, MAD2, { y: 0.27, rz: 10 }), S(0.04, '#3fbf6a', { x: 0.045, y: 0.32, sx: 1.6, sy: 0.5, rz: -25 })),
  banana: o => G(To(0.2, 0.045, '#ffd23f', { arc: 2.3, y: 0.26, rz: 205 }), S(0.02, MAD2, { x: -0.19, y: 0.18 })),
  laranja: o => G(S(0.16, '#ff8a3d', { r: 0.8 }), S(0.035, '#3fbf6a', { y: 0.32, sx: 1.5, sy: 0.5 })),
  limao: o => G(S(0.13, '#8fd14f', { sx: 1.25 })),
  morango: o => G(Co(0.13, 0.26, '#e8463c', { y: 0, rx: 180 }), Cy(0.13, 0.03, '#3fbf6a', { y: 0.25, rt: 0.06 })),
  uva: o => G(...[[0, 0.36], [-0.06, 0.3], [0.06, 0.3], [0, 0.24], [-0.09, 0.22], [0.09, 0.22], [-0.04, 0.16], [0.04, 0.16], [0, 0.09]].map(([x, y]) => S(0.06, cor(o.cor, '#7b3fbf'), { x, y })), Cy(0.01, 0.08, MAD2, { y: 0.4 })),
  melancia: o => G(Cy(0.3, 0.12, '#3a9a4a', { tl: 1.2, t0: -0.6, rx: 90, y: 0.3, z: 0.06, c: true }), Cy(0.27, 0.125, '#ff5a6a', { tl: 1.2, t0: -0.6, rx: 90, y: 0.3, z: 0.06, c: true })),
  abacaxi: o => G(S(0.15, '#e9a93a', { sy: 1.35, y: 0.2 }), ...[0, 72, 144, 216, 288].map(a => Co(0.04, 0.2, '#3fbf6a', { y: 0.38, rz: 18, ry: a }))),
  pera: o => G(S(0.14, '#c6d94a'), S(0.09, '#c6d94a', { y: 0.27 }), Cy(0.01, 0.07, MAD2, { y: 0.35 })),
  cereja: o => G(S(0.07, '#c4182e', { x: -0.07 }), S(0.07, '#c4182e', { x: 0.07 }), Cy(0.008, 0.25, '#3a7a2a', { x: -0.03, y: 0.1, rz: 15 }), Cy(0.008, 0.25, '#3a7a2a', { x: 0.03, y: 0.1, rz: -15 })),
  tomate: o => G(S(0.15, '#e8463c', { sy: 0.8 }), Cy(0.07, 0.02, '#3fbf6a', { y: 0.24 })),
  cenoura: o => G(Co(0.07, 0.4, '#ff8a3d', { y: 0.07, rz: -90, x: -0.05, c: true }), ...[-20, 0, 20].map(a => Cy(0.012, 0.14, '#3fbf6a', { x: -0.23, y: 0.07, rz: 90 + a }))),
  milho: o => G(S(0.08, '#ffd23f', { sx: 1, sy: 2.6, y: 0.21 }), Co(0.09, 0.42, '#7cc24a', { y: 0, x: 0.05, rz: -12 })),
  batata: o => G(S(0.13, '#c9a26a', { sx: 1.3, sy: 0.85 })),
  ovo: o => G(S(0.1, '#f7f1e3', { sy: 1.3 })),
  ovoFrito: o => G(Cy(0.17, 0.02, BRA, { sx: 1.2 }), S(0.06, '#ffc21a', { y: 0.0, sy: 0.6 })),
  paoFrances: o => G(S(0.1, '#d9a35a', { sx: 2.2, sy: 0.9 }), ...[-0.08, 0, 0.08].map(x => B(0.012, 0.01, 0.12, '#f3d79a', { x, y: 0.17, ry: 30 }))),
  paoForma: o => G(B(0.34, 0.24, 0.22, '#d9a35a'), Cy(0.11, 0.34, '#c98d44', { rz: 90, y: 0.24, c: true, sy: 1 })),
  queijo: o => G(Cy(0.26, 0.16, '#ffd23f', { tl: 0.9, t0: -0.45 }), S(0.03, '#e0b520', { x: 0.1, y: 0.08, z: 0.13 })),
  hamburguer: o => G(Cy(0.2, 0.06, '#d9a35a'), Cy(0.2, 0.06, '#6a3a1e', { y: 0.06 }), Cy(0.21, 0.015, '#ffd23f', { y: 0.12 }), Cy(0.22, 0.02, '#5fc24a', { y: 0.135 }), S(0.2, '#e0a24e', { y: 0.155, sy: 0.55 })),
  pizza: o => G(Cy(0.3, 0.03, '#e8b260'), Cy(0.27, 0.035, '#e8463c'), ...[[0.1, 0.05], [-0.12, 0.08], [0.02, -0.14], [-0.05, 0.16], [0.15, -0.1]].map(([x, z]) => Cy(0.045, 0.04, '#b5241c', { x, z }))),
  fatiaPizza: o => G(Cy(0.3, 0.03, '#e8b260', { tl: 0.7, t0: -0.35 }), Cy(0.27, 0.035, '#ffcf4a', { tl: 0.7, t0: -0.35 })),
  donut: o => G(To(0.12, 0.06, '#d9a35a', { rx: 90, y: 0.06 }), To(0.12, 0.05, cor(o.cor, '#ff7eb6'), { rx: 90, y: 0.085 })),
  sorvete: o => G(Co(0.08, 0.3, '#e0a24e', { rx: 180, y: 0 }), S(0.09, cor(o.cor, '#ff7eb6'), { y: 0.33 }), S(0.07, '#f7f1e3', { y: 0.45 })),
  picole: o => G(B(0.12, 0.26, 0.04, cor(o.cor, '#ff7eb6'), { y: 0.1, rd: 0.05 }), B(0.025, 0.12, 0.01, '#e6c48a', { rd: 0.005 })),
  bolo: o => G(Cy(0.24, 0.14, '#f6d6e6'), Cy(0.24, 0.025, cor(o.cor, '#ff7eb6'), { y: 0.14 }), Cy(0.17, 0.12, '#f6d6e6', { y: 0.16 }), Cy(0.012, 0.08, '#4d7cff', { y: 0.28 }), S(0.015, '#ffb020', { y: 0.37, glow: 1 })),
  cupcake: o => G(Cy(0.09, 0.12, '#4d7cff', { rt: 0.12 }), S(0.12, cor(o.cor, '#ff7eb6'), { y: 0.1, sy: 0.8 }), S(0.025, '#e8463c', { y: 0.26 })),
  pipoca: o => G(Cy(0.11, 0.3, '#e8463c', { rt: 0.15 }), ...Array.from({ length: 10 }, (_, i) => S(0.045, '#fff3d0', { x: Math.cos(i * 1.7) * 0.08, z: Math.sin(i * 1.7) * 0.08, y: 0.3 + (i % 3) * 0.03 }))),
  xicara: o => G(Cy(0.2, 0.015, BRA), Cy(0.09, 0.14, cor(o.cor, BRA), { rt: 0.11, y: 0.015 }), Cy(0.1, 0.01, '#5a3218', { y: 0.145 }), To(0.05, 0.012, cor(o.cor, BRA), { x: 0.11, y: 0.09 })),
  caneca: o => G(Cy(0.1, 0.22, cor(o.cor, BRA)), To(0.065, 0.018, cor(o.cor, BRA), { x: 0.11, y: 0.11 }), Cy(0.09, 0.01, '#5a3218', { y: 0.215 })),
  pacoteCafe: o => G(B(0.26, 0.36, 0.14, cor(o.cor, '#3a2416'), { rd: 0.03 }), E(o.txt || 'CAFÉ', 0.2, 0.12, '#f3e3c3', '#3a2416', { y: 0.19, z: 0.071 })),
  pacote: o => G(B(0.28, 0.38, 0.12, cor(o.cor, BRA), { rd: 0.04 }), E(o.txt || 'ARROZ', 0.22, 0.12, '#ffffff', '#1d1d25', { y: 0.2, z: 0.061 })),
  caixaLeite: o => G(B(0.18, 0.3, 0.18, BRA, { rd: 0.01 }), Cy(0.13, 0.18, BRA, { seg: 4, tl: TAU, y: 0.3, rt: 0.01, ry: 45, sz: 0.01, c: false }), E(o.txt || 'LEITE', 0.16, 0.1, cor(o.cor, '#3d7be0'), '#ffffff', { y: 0.15, z: 0.091 })),
  lata: o => G(Cy(0.08, 0.26, ACO, { r: 0.3 }), rotulo(0.08, 0.2, o.txt || 'REFRI', cor(o.cor, '#e8463c'), '#ffffff', 0.03), Cy(0.07, 0.01, ACO, { y: 0.26 })),
  garrafa: o => G(Cy(0.09, 0.3, cor(o.cor, '#3fbf6a'), { op: 0.85, r: 0.2 }), Cy(0.035, 0.14, cor(o.cor, '#3fbf6a'), { rt: 0.03, y: 0.3, op: 0.85 }), Cy(0.09, 0.06, '#3fbf6a', { rt: 0.035, y: 0.27, op: 0.85 }), Cy(0.035, 0.03, '#e8463c', { y: 0.44 }), rotulo(0.09, 0.12, o.txt || 'ÁGUA', '#ffffff', '#1d1d25', 0.08)),
  copo: o => G(Cy(0.08, 0.22, VID, { rt: 0.095, op: 0.35, r: 0.1 }), Cy(0.075, 0.15, cor(o.cor, '#ff8a3d'), { rt: 0.085 })),
  taca: o => G(Cy(0.08, 0.01, VID, { op: 0.5 }), Cy(0.01, 0.16, VID, { op: 0.5 }), S(0.09, cor(o.cor, '#8b1e3f'), { y: 0.22, sy: 0.9, op: 0.9 })),
  coxinha: o => G(S(0.12, '#d98a3a', { r: 0.9 }), Co(0.1, 0.18, '#d98a3a', { y: 0.12 })),
  pastel: o => G(Cy(0.2, 0.05, '#e8b260', { tl: Math.PI, rx: 0, sz: 0.7 })),
  brigadeiro: o => G(Cy(0.08, 0.03, '#c4182e', { rt: 0.1 }), S(0.07, '#4a2614', { y: 0.02 })),
  chocolate: o => G(B(0.3, 0.03, 0.18, '#4a2614'), ...[-0.1, 0, 0.1].map(x => B(0.085, 0.015, 0.16, '#5a3218', { x, y: 0.03 })), B(0.3, 0.032, 0.1, cor(o.cor, '#c4182e'), { z: 0.05 })),
  bala: o => G(S(0.06, cor(o.cor, '#ff7eb6'), { sx: 1.3 }), Co(0.05, 0.07, cor(o.cor, '#ff7eb6'), { x: -0.1, y: 0.06, rz: -90, c: true }), Co(0.05, 0.07, cor(o.cor, '#ff7eb6'), { x: 0.1, y: 0.06, rz: 90, c: true })),
  pirulito: o => G(Cy(0.008, 0.3, BRA), Cy(0.12, 0.03, cor(o.cor, '#ff7eb6'), { rx: 90, y: 0.36, c: true }), To(0.07, 0.012, BRA, { y: 0.36, z: 0.016 })),
  sanduiche: o => G(B(0.3, 0.04, 0.22, '#f3d79a'), B(0.31, 0.02, 0.23, '#5fc24a', { y: 0.04 }), B(0.3, 0.025, 0.22, '#ff8f86', { y: 0.06 }), B(0.3, 0.04, 0.22, '#f3d79a', { y: 0.085 })),
  batataFrita: o => G(B(0.16, 0.2, 0.08, '#e8463c', { rd: 0.02 }), ...Array.from({ length: 7 }, (_, i) => B(0.02, 0.18, 0.02, '#ffd23f', { x: -0.06 + i * 0.02, y: 0.12, rz: (i - 3) * 4 }))),
  cachorroQuente: o => G(S(0.08, '#e0a24e', { sx: 2.6, sy: 0.6 }), Cy(0.035, 0.42, '#b5402a', { rz: 90, y: 0.08, c: true }), Cy(0.01, 0.3, '#ffd23f', { rz: 90, y: 0.115, c: true })),
  panela: o => G(Cy(0.17, 0.16, cor(o.cor, '#9aa0ad'), { r: 0.3 }), Cy(0.175, 0.02, cor(o.cor, '#9aa0ad'), { y: 0.16 }), S(0.025, ESC, { y: 0.17 }), B(0.08, 0.02, 0.03, ESC, { x: 0.21, y: 0.12 }), B(0.08, 0.02, 0.03, ESC, { x: -0.21, y: 0.12 })),
  frigideira: o => G(Cy(0.17, 0.04, ESC, { rt: 0.19 }), B(0.24, 0.02, 0.04, MAD2, { x: 0.3, y: 0.03 })),
  prato: o => G(Cy(0.2, 0.02, cor(o.cor, BRA), { rt: 0.22 }), Cy(0.12, 0.022, cor(o.cor, BRA))),
  talheres: o => G(B(0.02, 0.005, 0.3, ACO, { x: -0.05 }), B(0.04, 0.006, 0.07, ACO, { x: -0.05, z: -0.15 }), B(0.02, 0.005, 0.3, ACO, { x: 0.05 }), S(0.03, ACO, { x: 0.05, z: -0.16, sy: 0.3, y: 0.004 })),
  // ===== CASA =====
  sofa: o => G(B(0.8, 0.18, 0.36, cor(o.cor, '#3d7be0'), { y: 0.06 }), B(0.8, 0.28, 0.1, cor(o.cor, '#3d7be0'), { y: 0.06, z: -0.14 }), B(0.1, 0.24, 0.36, cor(o.cor, '#3d7be0'), { x: -0.4, y: 0.06 }), B(0.1, 0.24, 0.36, cor(o.cor, '#3d7be0'), { x: 0.4, y: 0.06 }), B(0.04, 0.06, 0.04, MAD2, { x: -0.36, z: 0.13 }), B(0.04, 0.06, 0.04, MAD2, { x: 0.36, z: 0.13 })),
  poltrona: o => G(B(0.42, 0.16, 0.38, cor(o.cor, '#ff8a3d'), { y: 0.06 }), B(0.42, 0.34, 0.1, cor(o.cor, '#ff8a3d'), { y: 0.06, z: -0.14 }), B(0.04, 0.06, 0.04, MAD2, { x: -0.17, z: 0.15 }), B(0.04, 0.06, 0.04, MAD2, { x: 0.17, z: 0.15 })),
  cadeira: o => G(B(0.3, 0.03, 0.3, cor(o.cor, MAD)), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => B(0.025, 0.3, 0.025, cor(o.cor, MAD), { x: a * 0.13, y: -0.3, z: b * 0.13 })), B(0.3, 0.3, 0.025, cor(o.cor, MAD), { y: 0.03, z: -0.14 })).translateY(0.3),
  mesa: o => G(B(0.7, 0.04, 0.45, cor(o.cor, MAD), { y: 0.36 }), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => B(0.04, 0.36, 0.04, cor(o.cor, MAD), { x: a * 0.31, z: b * 0.19 }))),
  geladeira: o => G(B(0.4, 0.9, 0.36, cor(o.cor, BRA), { rd: 0.04 }), B(0.4, 0.005, 0.37, '#c9ccd6', { y: 0.6 }), B(0.02, 0.12, 0.02, ACO, { x: 0.15, y: 0.68, z: 0.19 }), B(0.02, 0.2, 0.02, ACO, { x: 0.15, y: 0.35, z: 0.19 })),
  fogao: o => G(B(0.45, 0.45, 0.4, cor(o.cor, BRA)), B(0.36, 0.22, 0.01, ESC, { y: 0.1, z: 0.2, op: 0.9 }), ...[[-0.1, -0.08], [0.1, -0.08], [-0.1, 0.08], [0.1, 0.08]].map(([x, z]) => Cy(0.06, 0.015, ESC, { x, z, y: 0.45 }))),
  microondas: o => G(B(0.45, 0.26, 0.32, cor(o.cor, BRA)), B(0.28, 0.18, 0.01, ESC, { x: -0.06, y: 0.04, z: 0.16 }), B(0.08, 0.18, 0.01, '#c9ccd6', { x: 0.17, y: 0.04, z: 0.16 })),
  maquinaLavar: o => G(B(0.45, 0.5, 0.42, cor(o.cor, BRA)), Cy(0.14, 0.02, '#c9ccd6', { rx: 90, y: 0.22, z: 0.215, c: true }), Cy(0.11, 0.025, VID, { rx: 90, y: 0.22, z: 0.22, c: true, op: 0.6 }), B(0.4, 0.06, 0.01, '#c9ccd6', { y: 0.42, z: 0.21 })),
  televisao: o => G(B(0.8, 0.48, 0.04, ESC, { y: 0.12 }), E(o.txt || '', 0.74, 0.42, cor(o.cor, '#3d7be0'), '#ffffff', { y: 0.36, z: 0.022 }), B(0.2, 0.02, 0.14, ESC), B(0.04, 0.12, 0.03, ESC, { y: 0.01 })),
  ventilador: o => tick(G(Cy(0.1, 0.02, cor(o.cor, BRA)), Cy(0.015, 0.4, cor(o.cor, BRA)), Cy(0.05, 0.06, cor(o.cor, BRA), { rx: 90, y: 0.45, c: true }), To(0.17, 0.008, ACO, { y: 0.45, z: 0.04 })), function (lt) { }),
  arCondicionado: o => G(B(0.7, 0.2, 0.16, BRA, { rd: 0.05, y: 0.5 }), B(0.6, 0.02, 0.01, '#c9ccd6', { y: 0.53, z: 0.081 }), S(0.012, '#5dff9e', { x: 0.28, y: 0.66, z: 0.08, glow: 1 })),
  abajur: o => G(Cy(0.08, 0.02, ESC), Cy(0.01, 0.3, ESC), Cy(0.14, 0.16, cor(o.cor, '#f3e3c3'), { rt: 0.08, y: 0.28, op: 0.95 }), S(0.04, '#fff3c0', { y: 0.32, glow: 1 })),
  vasoPlanta: o => G(Cy(0.1, 0.16, cor(o.cor, '#d9824a'), { rt: 0.13 }), S(0.14, '#3fbf6a', { y: 0.2, sy: 1.1 }), S(0.1, '#58cf7a', { x: 0.08, y: 0.32 })),
  armario: o => G(B(0.6, 0.8, 0.3, cor(o.cor, MAD)), B(0.004, 0.76, 0.31, MAD2, { y: 0.02 }), B(0.02, 0.1, 0.02, ACO, { x: -0.04, y: 0.42, z: 0.16 }), B(0.02, 0.1, 0.02, ACO, { x: 0.04, y: 0.42, z: 0.16 })),
  estante: o => G(B(0.6, 0.8, 0.24, cor(o.cor, MAD)), ...[0.25, 0.5].map(y => B(0.56, 0.02, 0.22, MAD2, { y, z: 0.01 })), ...Array.from({ length: 12 }, (_, i) => B(0.04, 0.17 + (i % 3) * 0.02, 0.16, ['#e8463c', '#3d7be0', '#ffd23f', '#3fbf6a', '#8a5cf0'][i % 5], { x: -0.24 + (i % 6) * 0.08 + (i > 5 ? 0.02 : 0), y: i > 5 ? 0.52 : 0.27, z: 0.02 }))),
  relogioParede: o => tick(G(Cy(0.2, 0.04, cor(o.cor, BRA), { rx: 90, y: 0.4, c: true }), Cy(0.18, 0.045, '#ffffff', { rx: 90, y: 0.4, c: true }), B(0.012, 0.12, 0.01, ESC, { y: 0.4, z: 0.03 })), () => { }),
  porta: o => G(B(0.45, 0.9, 0.05, cor(o.cor, MAD)), S(0.025, '#f2c94c', { x: 0.16, y: 0.43, z: 0.04 })),
  janela: o => G(B(0.5, 0.5, 0.04, cor(o.cor, BRA), { y: 0.2 }), B(0.44, 0.44, 0.045, VID, { y: 0.23, op: 0.7 }), B(0.02, 0.44, 0.05, cor(o.cor, BRA), { y: 0.23 }), B(0.44, 0.02, 0.05, cor(o.cor, BRA), { y: 0.44 })),
  quadro: o => G(B(0.5, 0.38, 0.03, cor(o.cor, '#f2c94c'), { y: 0.3 }), E(o.txt || '', 0.42, 0.3, '#3d7be0', '#ffffff', { y: 0.49, z: 0.016 })),
  espelho: o => G(S(0.2, cor(o.cor, '#f2c94c'), { y: 0.45, sy: 1.4, sz: 0.1 }), S(0.17, '#dff3ff', { y: 0.46, sy: 1.4, sz: 0.1, z: 0.01, r: 0.05 })),
  liquidificador: o => G(B(0.18, 0.12, 0.18, cor(o.cor, ESC)), Cy(0.07, 0.24, VID, { rt: 0.09, y: 0.12, op: 0.5 }), Cy(0.065, 0.12, '#ff7eb6', { rt: 0.075, y: 0.13 }), Cy(0.095, 0.03, ESC, { y: 0.36 })),
  torradeira: o => G(B(0.3, 0.2, 0.18, cor(o.cor, ACO), { rd: 0.05 }), B(0.2, 0.06, 0.03, '#d9a35a', { y: 0.17, z: -0.03 }), B(0.2, 0.06, 0.03, '#d9a35a', { y: 0.17, z: 0.04 })),
  ferroPassar: o => G(S(0.12, cor(o.cor, '#3d7be0'), { sx: 1.6, sy: 0.6, sz: 1 }), B(0.2, 0.02, 0.04, ESC, { y: 0.14 })),
  lampada: o => G(S(0.13, '#fff3c0', { y: 0.2, glow: o.apagada ? 0 : 0.8 }), Cy(0.06, 0.1, ACO, { y: 0.0 }), Cy(0.04, 0.02, ESC)),
  vela: o => G(Cy(0.05, 0.2, cor(o.cor, BRA)), Co(0.02, 0.06, '#ffb020', { y: 0.21, glow: 1 })),
  chave: o => G(To(0.05, 0.015, cor(o.cor, '#f2c94c'), { y: 0.06 }), B(0.18, 0.025, 0.02, cor(o.cor, '#f2c94c'), { x: 0.13, y: 0.05 }), B(0.02, 0.04, 0.02, cor(o.cor, '#f2c94c'), { x: 0.19, y: 0.02 })),
  sacola: o => G(B(0.3, 0.34, 0.14, cor(o.cor, '#f3e3c3'), { rd: 0.01 }), To(0.06, 0.008, MAD2, { y: 0.34, arc: Math.PI }), E(o.txt || '', 0.22, 0.12, '#ffffff', '#1d1d25', { y: 0.2, z: 0.071 })),
  carrinhoMercado: o => G(B(0.46, 0.26, 0.3, ACO, { y: 0.14, op: 0.9 }), ...[[-0.18, 0.12], [0.18, 0.12], [-0.18, -0.12], [0.18, -0.12]].map(([x, z]) => Cy(0.03, 0.03, ESC, { x, z, rx: 90, c: true, y: 0.04 })), B(0.03, 0.22, 0.03, ACO, { x: 0.25, y: 0.32, rz: 20 })),
  cesta: o => G(Cy(0.18, 0.16, cor(o.cor, MAD), { rt: 0.22 }), To(0.18, 0.012, cor(o.cor, MAD2), { arc: Math.PI, y: 0.16 })),
  tapete: o => G(B(0.8, 0.01, 0.5, cor(o.cor, '#8a5cf0'), { rd: 0.004 }), B(0.6, 0.012, 0.3, '#ffd23f', { rd: 0.004 })),
  // ===== ELETRÔNICOS =====
  celular: o => G(B(0.2, 0.4, 0.025, cor(o.cor, ESC), { rd: 0.03 }), E(o.txt || '', 0.18, 0.36, '#3d7be0', '#ffffff', { y: 0.2, z: 0.0135 })),
  tablet: o => G(B(0.4, 0.3, 0.02, cor(o.cor, ESC), { rd: 0.02 }), E(o.txt || '', 0.37, 0.27, '#5dbbff', '#ffffff', { y: 0.15, z: 0.011 })),
  computador: o => G(B(0.6, 0.36, 0.03, ESC, { y: 0.16 }), E(o.txt || '', 0.56, 0.32, cor(o.cor, '#3d7be0'), '#ffffff', { y: 0.34, z: 0.016 }), B(0.06, 0.16, 0.04, ESC), B(0.2, 0.01, 0.14, ESC), B(0.46, 0.02, 0.15, '#c9ccd6', { z: 0.25 })),
  fone: o => G(To(0.15, 0.018, cor(o.cor, ESC), { arc: Math.PI, y: 0.12 }), Cy(0.06, 0.05, cor(o.cor, ESC), { x: -0.15, y: 0.1, rz: 90, c: true }), Cy(0.06, 0.05, cor(o.cor, ESC), { x: 0.15, y: 0.1, rz: 90, c: true })),
  caixaSom: o => G(B(0.24, 0.4, 0.22, cor(o.cor, ESC)), Cy(0.08, 0.01, '#555a66', { rx: 90, y: 0.14, z: 0.11, c: true }), Cy(0.04, 0.01, '#555a66', { rx: 90, y: 0.31, z: 0.11, c: true })),
  controle: o => G(B(0.3, 0.05, 0.14, cor(o.cor, ESC), { rd: 0.025 }), S(0.07, cor(o.cor, ESC), { x: -0.13, y: 0.02, sy: 0.4, z: 0.04 }), S(0.07, cor(o.cor, ESC), { x: 0.13, y: 0.02, sy: 0.4, z: 0.04 }), ...[['#e8463c', 0.08, 0], ['#3fbf6a', 0.11, 0.025], ['#3d7be0', 0.05, 0.025], ['#ffd23f', 0.08, 0.05]].map(([c, x, z]) => S(0.014, c, { x, y: 0.05, z: z - 0.02 })), B(0.05, 0.012, 0.015, '#555a66', { x: -0.08, y: 0.05 }), B(0.015, 0.012, 0.05, '#555a66', { x: -0.08, y: 0.05 })),
  videogame: o => G(B(0.4, 0.08, 0.3, cor(o.cor, ESC)), B(0.3, 0.005, 0.005, '#5dbbff', { y: 0.06, z: 0.151, glow: 1 })),
  camera: o => G(B(0.34, 0.2, 0.12, cor(o.cor, ESC)), Cy(0.07, 0.08, '#555a66', { rx: 90, y: 0.1, z: 0.1, c: true }), Cy(0.05, 0.085, '#1d3a6a', { rx: 90, y: 0.1, z: 0.105, c: true }), B(0.08, 0.04, 0.06, ESC, { x: -0.08, y: 0.2 })),
  relogioPulso: o => G(B(0.07, 0.02, 0.36, cor(o.cor, ESC), { rd: 0.008 }), Cy(0.075, 0.03, ACO, { y: 0.01 }), Cy(0.065, 0.032, '#ffffff', { y: 0.01 }), B(0.006, 0.034, 0.05, ESC, { y: 0.01, z: -0.015 })),
  smartwatch: o => G(B(0.07, 0.02, 0.36, cor(o.cor, '#ff7eb6'), { rd: 0.008 }), B(0.13, 0.035, 0.15, ESC, { rd: 0.03 }), B(0.11, 0.004, 0.13, '#5dbbff', { y: 0.035, glow: 0.5 })),
  radio: o => G(B(0.4, 0.24, 0.14, cor(o.cor, '#d9824a'), { rd: 0.03 }), Cy(0.07, 0.01, '#3a2416', { rx: 90, x: -0.09, y: 0.12, z: 0.07, c: true }), B(0.12, 0.05, 0.01, '#f3e3c3', { x: 0.09, y: 0.14, z: 0.07 }), Cy(0.005, 0.3, ACO, { x: 0.15, y: 0.24, rz: -20 })),
  drone: o => tick(G(B(0.16, 0.05, 0.16, cor(o.cor, ESC), { y: 0.2 }), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => G(B(0.14, 0.015, 0.02, ESC, { x: a * 0.08, y: 0.22, z: b * 0.08, ry: a * b * 45 }), Cy(0.07, 0.005, '#9aa0ad', { x: a * 0.15, y: 0.245, z: b * 0.15, op: 0.6 })))), () => { }),
  robo: o => G(B(0.24, 0.24, 0.18, cor(o.cor, BRA), { y: 0.1, rd: 0.05 }), B(0.22, 0.18, 0.18, cor(o.cor, BRA), { y: 0.36, rd: 0.05 }), S(0.025, '#5dbbff', { x: -0.05, y: 0.43, z: 0.09, glow: 1 }), S(0.025, '#5dbbff', { x: 0.05, y: 0.43, z: 0.09, glow: 1 }), Cy(0.006, 0.06, ACO, { y: 0.54 }), S(0.018, '#e8463c', { y: 0.6, glow: 0.8 }), B(0.05, 0.1, 0.06, ESC, { x: -0.07 }), B(0.05, 0.1, 0.06, ESC, { x: 0.07 })),
  chip: o => G(B(0.3, 0.04, 0.3, ESC, { rd: 0.01 }), B(0.18, 0.045, 0.18, '#555a66', { rd: 0.005 }), ...Array.from({ length: 6 }, (_, i) => [B(0.02, 0.01, 0.06, '#f2c94c', { x: -0.1 + i * 0.04, z: 0.17 }), B(0.02, 0.01, 0.06, '#f2c94c', { x: -0.1 + i * 0.04, z: -0.17 })]).flat()),
  bateria: o => { const n = o.carga ?? 0.7, c = n > 0.5 ? '#3fbf6a' : n > 0.2 ? '#ffd23f' : '#e8463c'; return G(B(0.2, 0.4, 0.04, ESC, { rd: 0.03 }), B(0.08, 0.03, 0.03, ESC, { y: 0.4 }), B(0.16, 0.36 * n, 0.045, c, { y: 0.02, glow: 0.4 })); },
  pendrive: o => G(B(0.08, 0.2, 0.03, cor(o.cor, '#3d7be0'), { rd: 0.01 }), B(0.05, 0.07, 0.02, ACO, { y: 0.2 })),
  maquininha: o => G(B(0.16, 0.28, 0.06, cor(o.cor, ESC), { rd: 0.03 }), B(0.12, 0.08, 0.005, '#5dbbff', { y: 0.17, z: 0.031, glow: 0.4 }), ...Array.from({ length: 9 }, (_, i) => B(0.025, 0.02, 0.008, '#c9ccd6', { x: -0.035 + (i % 3) * 0.035, y: 0.04 + Math.floor(i / 3) * 0.035, z: 0.031 }))),
  impressora: o => G(B(0.44, 0.2, 0.32, cor(o.cor, BRA)), B(0.3, 0.01, 0.16, '#ffffff', { y: 0.2, z: -0.08, rx: -20 }), B(0.3, 0.004, 0.1, '#ffffff', { y: 0.08, z: 0.2 })),
  roteador: o => G(B(0.3, 0.05, 0.2, cor(o.cor, ESC)), Cy(0.008, 0.2, ESC, { x: -0.1, z: -0.08, rz: 10 }), Cy(0.008, 0.2, ESC, { x: 0.1, z: -0.08, rz: -10 }), ...[0, 1, 2].map(i => S(0.008, '#5dff9e', { x: -0.06 + i * 0.03, y: 0.04, z: 0.1, glow: 1 }))),
  antena: o => G(Cy(0.06, 0.04, ESC), Cy(0.015, 0.4, ACO, { y: 0.04 }), Cy(0.14, 0.05, BRA, { y: 0.42, rx: 60, c: true, rt: 0.02 })),
  microfone: o => G(Cy(0.08, 0.015, ESC), Cy(0.012, 0.3, ESC), Cy(0.025, 0.12, ESC, { y: 0.3 }), S(0.05, '#9aa0ad', { y: 0.42 })),
  megafone: o => G(Cy(0.05, 0.3, cor(o.cor, '#e8463c'), { rt: 0.13, rz: -90, y: 0.15, x: 0.05, c: true }), B(0.04, 0.12, 0.05, ESC, { x: -0.06, y: 0.0 })),
  // ===== DINHEIRO =====
  cartaoCredito: o => G(B(0.34, 0.012, 0.22, cor(o.cor, '#3d7be0'), { rd: 0.006 }), B(0.06, 0.004, 0.045, '#f2c94c', { x: -0.1, y: 0.012, z: -0.02 }), E(o.txt || '**** 1234', 0.24, 0.04, cor(o.cor, '#3d7be0'), '#ffffff', { rx: -90, y: 0.014, z: 0.06 })),
  carteira: o => G(B(0.3, 0.2, 0.05, cor(o.cor, MAD2), { rd: 0.02 }), B(0.3, 0.06, 0.052, cor(o.cor, MAD2), { y: 0.14, rd: 0.01 }), B(0.24, 0.05, 0.01, '#8dffc0', { y: 0.2, z: 0.0 })),
  sacoDinheiro: o => G(S(0.2, cor(o.cor, '#c9a26a'), { sy: 1.05 }), Cy(0.05, 0.08, cor(o.cor, '#c9a26a'), { y: 0.38, rt: 0.09 }), To(0.05, 0.012, '#8a5a34', { rx: 90, y: 0.39 }), E(o.txt || 'R$', 0.14, 0.1, cor(o.cor, '#c9a26a'), '#3a2416', { y: 0.2, z: 0.2 })),
  cheque: o => G(E(o.txt || 'R$ 1.000,00', 0.42, 0.18, '#e9f7ef', '#1d1d25', { rx: -90, y: 0.005 })),
  boleto: o => G(B(0.3, 0.005, 0.42, '#ffffff', { rd: 0 }), ...Array.from({ length: 22 }, (_, i) => B(0.004 + (i % 3) * 0.003, 0.007, 0.06, ESC, { x: -0.12 + i * 0.011, z: 0.16 })), E(o.txt || 'BOLETO', 0.22, 0.06, '#ffffff', '#1d1d25', { rx: -90, y: 0.008, z: -0.14 })),
  maleta: o => G(B(0.5, 0.34, 0.12, cor(o.cor, ESC), { rd: 0.03 }), To(0.06, 0.012, cor(o.cor, ESC), { y: 0.34, arc: Math.PI }), B(0.04, 0.03, 0.01, '#f2c94c', { x: -0.12, y: 0.28, z: 0.061 }), B(0.04, 0.03, 0.01, '#f2c94c', { x: 0.12, y: 0.28, z: 0.061 })),
  caixaEletronico: o => G(B(0.5, 0.9, 0.36, cor(o.cor, '#3d7be0'), { rd: 0.03 }), B(0.3, 0.2, 0.01, '#5dbbff', { y: 0.6, z: 0.181, glow: 0.4 }), B(0.22, 0.12, 0.08, '#c9ccd6', { y: 0.38, z: 0.2, rx: 30 }), B(0.2, 0.02, 0.01, ESC, { y: 0.24, z: 0.181 })),
  diamante: o => G(Co(0.18, 0.2, cor(o.cor, '#7fe7ff'), { rx: 180, y: 0, seg: 8, r: 0.1 }), Cy(0.18, 0.08, cor(o.cor, '#7fe7ff'), { rt: 0.11, y: 0.2, seg: 8, r: 0.1 })),
  coroa: o => G(Cy(0.16, 0.12, cor(o.cor, '#f2c94c'), { r: 0.3 }), ...[0, 72, 144, 216, 288].map(a => { const m = Co(0.04, 0.1, cor(o.cor, '#f2c94c'), { y: 0.12, r: 0.3 }); m.position.x = Math.sin(a * R) * 0.14; m.position.z = Math.cos(a * R) * 0.14; return m; }), S(0.025, '#e8463c', { y: 0.04, z: 0.16 })),
  anel: o => G(To(0.08, 0.016, cor(o.cor, '#f2c94c'), { y: 0.1 }), Co(0.03, 0.04, '#7fe7ff', { y: 0.2, rx: 180, seg: 6 })),
  pix: o => G(B(0.2, 0.2, 0.04, cor(o.cor, '#32bcad'), { ry: 0, rz: 45, y: 0.04, rd: 0.03 }), E(o.txt || 'PIX', 0.16, 0.08, cor(o.cor, '#32bcad'), '#ffffff', { y: 0.18, z: 0.025 })),
  notaDinheiro: o => G(B(0.34, 0.008, 0.16, cor(o.cor, '#8dc6a0'), { rd: 0.002 }), E(o.txt || 'R$ 100', 0.16, 0.08, cor(o.cor, '#8dc6a0'), '#1d3a2a', { rx: -90, y: 0.01 })),
  pilhaNotas: o => G(...Array.from({ length: o.n || 8 }, (_, i) => B(0.34, 0.012, 0.16, cor(o.cor, '#8dc6a0'), { y: i * 0.013, ry: (i * 37 % 9) - 4, rd: 0.002 }))),
  cofrinhoPorco: o => G(S(0.18, cor(o.cor, '#ff9ec2'), { sx: 1.3, y: 0.2 }), Cy(0.05, 0.04, cor(o.cor, '#ff9ec2'), { rz: 90, x: 0.24, y: 0.2, c: true }), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => Cy(0.03, 0.08, cor(o.cor, '#ff9ec2'), { x: a * 0.12, z: b * 0.08 })), B(0.08, 0.01, 0.02, ESC, { y: 0.38 }), Co(0.04, 0.06, cor(o.cor, '#ff9ec2'), { x: 0.12, y: 0.34, z: 0.08 }), S(0.015, ESC, { x: 0.2, y: 0.27, z: 0.1 })),
  // ===== TRANSPORTE =====
  sedan: o => { const c = cor(o.cor, '#e8463c'); return G(B(0.8, 0.16, 0.36, c, { y: 0.08, rd: 0.05 }), B(0.44, 0.14, 0.32, c, { y: 0.23, x: -0.04, rd: 0.05 }), B(0.42, 0.1, 0.325, VID, { y: 0.245, x: -0.04, op: 0.85 }), ...[[-0.26, 1], [0.26, 1], [-0.26, -1], [0.26, -1]].map(([x, s]) => Cy(0.075, 0.06, ESC, { rx: 90, x, y: 0.075, z: s * 0.17, c: true })), S(0.02, '#fff3c0', { x: 0.4, y: 0.13, z: 0.12, glow: 1 }), S(0.02, '#fff3c0', { x: 0.4, y: 0.13, z: -0.12, glow: 1 })); },
  suv: o => { const c = cor(o.cor, '#3d7be0'); return G(B(0.8, 0.22, 0.38, c, { y: 0.09, rd: 0.05 }), B(0.58, 0.18, 0.36, c, { y: 0.29, x: -0.06, rd: 0.05 }), B(0.56, 0.12, 0.365, VID, { y: 0.31, x: -0.06, op: 0.85 }), ...[[-0.27, 1], [0.27, 1], [-0.27, -1], [0.27, -1]].map(([x, s]) => Cy(0.09, 0.07, ESC, { rx: 90, x, y: 0.09, z: s * 0.18, c: true }))); },
  taxi: o => G(M.sedan({ cor: '#ffd23f' }), B(0.14, 0.05, 0.08, '#ffffff', { y: 0.37, x: -0.04 })),
  onibus: o => { const c = cor(o.cor, '#ffd23f'); return G(B(1.2, 0.42, 0.38, c, { y: 0.08, rd: 0.05 }), ...Array.from({ length: 6 }, (_, i) => B(0.14, 0.12, 0.385, VID, { x: -0.45 + i * 0.17, y: 0.33, op: 0.85 })), ...[-0.4, 0.4].flatMap(x => [1, -1].map(s => Cy(0.08, 0.06, ESC, { rx: 90, x, y: 0.08, z: s * 0.18, c: true })))); },
  moto: o => { const c = cor(o.cor, '#e8463c'); return G(Cy(0.11, 0.04, ESC, { rx: 90, x: -0.25, y: 0.11, c: true }), Cy(0.11, 0.04, ESC, { rx: 90, x: 0.25, y: 0.11, c: true }), B(0.34, 0.1, 0.12, c, { y: 0.17, rd: 0.04 }), B(0.18, 0.05, 0.1, ESC, { x: -0.08, y: 0.26 }), Cy(0.012, 0.22, ACO, { x: 0.22, y: 0.11, rz: 20 }), B(0.03, 0.02, 0.26, ESC, { x: 0.18, y: 0.33 })); },
  bicicleta: o => { const c = cor(o.cor, '#3fbf6a'); return G(To(0.14, 0.015, ESC, { x: -0.25, y: 0.14 }), To(0.14, 0.015, ESC, { x: 0.25, y: 0.14 }), Cy(0.012, 0.4, c, { x: 0, y: 0.2, rz: 90, c: true }), Cy(0.012, 0.25, c, { x: -0.1, y: 0.15, rz: -45, c: true }), Cy(0.012, 0.25, c, { x: 0.15, y: 0.18, rz: 30, c: true }), B(0.08, 0.02, 0.05, ESC, { x: -0.08, y: 0.3 }), B(0.02, 0.02, 0.2, ESC, { x: 0.2, y: 0.32 })); },
  patinete: o => G(B(0.4, 0.03, 0.1, cor(o.cor, ESC), { y: 0.05 }), Cy(0.05, 0.03, ESC, { rx: 90, x: -0.18, y: 0.05, c: true }), Cy(0.05, 0.03, ESC, { rx: 90, x: 0.18, y: 0.05, c: true }), Cy(0.012, 0.5, cor(o.cor, ESC), { x: 0.18, y: 0.05 }), B(0.02, 0.02, 0.22, ESC, { x: 0.18, y: 0.55 })),
  caminhaoBau: o => G(B(0.6, 0.4, 0.38, cor(o.cor, BRA), { x: -0.15, y: 0.1 }), B(0.26, 0.3, 0.36, '#3d7be0', { x: 0.3, y: 0.1, rd: 0.04 }), B(0.1, 0.14, 0.365, VID, { x: 0.38, y: 0.24, op: 0.85 }), ...[-0.3, 0.05, 0.32].flatMap(x => [1, -1].map(s => Cy(0.08, 0.06, ESC, { rx: 90, x, y: 0.08, z: s * 0.18, c: true }))), E(o.txt || '', 0.5, 0.2, cor(o.cor, BRA), '#1d1d25', { x: -0.15, y: 0.3, z: 0.191 })),
  trem: o => G(B(1.0, 0.36, 0.34, cor(o.cor, '#e8463c'), { y: 0.08, rd: 0.06 }), ...Array.from({ length: 4 }, (_, i) => B(0.16, 0.12, 0.345, VID, { x: -0.33 + i * 0.22, y: 0.28, op: 0.85 })), ...[-0.32, 0.32].flatMap(x => [1, -1].map(s => Cy(0.07, 0.05, ESC, { rx: 90, x, y: 0.07, z: s * 0.16, c: true }))), B(1.2, 0.02, 0.06, ACO, { z: 0.15 }), B(1.2, 0.02, 0.06, ACO, { z: -0.15 })),
  helicoptero: o => tick(G(S(0.18, cor(o.cor, '#e8463c'), { sx: 1.5, y: 0.25 }), S(0.12, VID, { x: 0.12, y: 0.29, op: 0.8 }), Cy(0.03, 0.45, cor(o.cor, '#e8463c'), { rz: 90, x: -0.4, y: 0.28, c: true, rt: 0.015 }), Cy(0.008, 0.08, ESC, { y: 0.43 }), B(0.9, 0.01, 0.05, ESC, { y: 0.51 }), B(0.5, 0.015, 0.015, ESC, { y: 0.04, z: 0.1 }), B(0.5, 0.015, 0.015, ESC, { y: 0.04, z: -0.1 })), () => { }),
  foguete: o => G(Cy(0.1, 0.5, cor(o.cor, BRA), { y: 0.1 }), Co(0.1, 0.2, '#e8463c', { y: 0.6 }), S(0.04, VID, { y: 0.42, z: 0.09 }), ...[0, 120, 240].map(a => { const m = B(0.02, 0.14, 0.12, '#e8463c', { y: 0.08 }); m.position.x = Math.sin(a * R) * 0.1; m.position.z = Math.cos(a * R) * 0.1; m.rotation.y = a * R; return m; }), Co(0.07, 0.14, '#ffb020', { y: 0.12, rx: 180, glow: 1, c: false })),
  navio: o => G(B(1.1, 0.16, 0.34, cor(o.cor, '#e8463c'), { rd: 0.04 }), B(1.12, 0.06, 0.345, ESC, { y: 0.16 }), ...Array.from({ length: 4 }, (_, i) => B(0.2, 0.14, 0.28, ['#3d7be0', '#ffd23f', '#3fbf6a', '#ff8a3d'][i], { x: -0.4 + i * 0.22, y: 0.22 })), B(0.18, 0.3, 0.3, BRA, { x: 0.42, y: 0.22 })),
  ambulancia: o => G(M.caminhaoBau({ cor: BRA }), B(0.12, 0.035, 0.01, '#e8463c', { x: -0.15, y: 0.32, z: 0.193 }), B(0.035, 0.12, 0.01, '#e8463c', { x: -0.15, y: 0.32, z: 0.193 }), B(0.08, 0.04, 0.1, '#e8463c', { x: 0.3, y: 0.42, glow: 0.8 })),
  viatura: o => G(M.sedan({ cor: BRA }), B(0.8, 0.06, 0.365, '#1d3a6a', { y: 0.11 }), B(0.06, 0.04, 0.1, '#3d7be0', { x: -0.06, y: 0.37, z: -0.05, glow: 0.9 }), B(0.06, 0.04, 0.1, '#e8463c', { x: -0.06, y: 0.37, z: 0.05, glow: 0.9 })),
  trator: o => G(B(0.5, 0.2, 0.3, cor(o.cor, '#3fbf6a'), { y: 0.14 }), B(0.2, 0.22, 0.28, cor(o.cor, '#3fbf6a'), { x: -0.12, y: 0.34 }), Cy(0.2, 0.1, ESC, { rx: 90, x: -0.15, y: 0.2, z: 0.2, c: true }), Cy(0.2, 0.1, ESC, { rx: 90, x: -0.15, y: 0.2, z: -0.2, c: true }), Cy(0.1, 0.08, ESC, { rx: 90, x: 0.2, y: 0.1, z: 0.17, c: true }), Cy(0.1, 0.08, ESC, { rx: 90, x: 0.2, y: 0.1, z: -0.17, c: true }), Cy(0.02, 0.18, ESC, { x: 0.14, y: 0.34 })),
  aviaoComercial: o => G(Cy(0.08, 1.0, cor(o.cor, BRA), { rz: 90, y: 0.3, c: true }), S(0.08, cor(o.cor, BRA), { x: 0.5, y: 0.22 }), B(0.24, 0.02, 1.0, '#c9ccd6', { y: 0.29 }), B(0.14, 0.2, 0.02, '#3d7be0', { x: -0.45, y: 0.36 }), Cy(0.04, 0.12, '#9aa0ad', { rz: 90, y: 0.24, z: 0.25, c: true }), Cy(0.04, 0.12, '#9aa0ad', { rz: 90, y: 0.24, z: -0.25, c: true })),
  balaoAr: o => G(S(0.25, cor(o.cor, '#e8463c'), { y: 0.55, sy: 1.15 }), Cy(0.08, 0.1, MAD, { rt: 0.1 }), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => Cy(0.004, 0.3, MAD2, { x: a * 0.07, y: 0.1, z: b * 0.07 }))),
  // ===== LUGARES =====
  predio: o => { const n = o.andares || 6, h = 0.13 * n, c = cor(o.cor, '#9aa0ad'); return G(B(0.4, h, 0.34, c, { rd: 0.01 }), ...Array.from({ length: n * 3 }, (_, i) => B(0.08, 0.07, 0.01, (i * 7) % 5 ? '#fff3c0' : '#2a3a5a', { x: -0.12 + (i % 3) * 0.12, y: 0.04 + Math.floor(i / 3) * 0.13, z: 0.171, glow: (i * 7) % 5 ? 0.3 : 0 }))); },
  casinha: o => G(B(0.4, 0.3, 0.34, cor(o.cor, '#f3e3c3')), Cy(0.3, 0.2, '#e8463c', { seg: 4, ry: 45, y: 0.3, rt: 0.01, sz: 0.85 }), B(0.1, 0.16, 0.01, MAD2, { y: 0.0, z: 0.171 }), B(0.08, 0.08, 0.01, VID, { x: 0.11, y: 0.15, z: 0.171 })),
  escola: o => G(B(0.9, 0.36, 0.34, cor(o.cor, '#ffd23f')), B(0.3, 0.2, 0.36, '#e8463c', { y: 0.36 }), Cy(0.07, 0.01, '#ffffff', { rx: 90, y: 0.46, z: 0.181, c: true }), ...Array.from({ length: 6 }, (_, i) => B(0.1, 0.1, 0.01, VID, { x: -0.38 + i * 0.152 + (i > 2 ? 0.0 : 0), y: 0.18, z: 0.171 })), B(0.12, 0.18, 0.01, MAD2, { z: 0.172 })),
  hospital: o => G(B(0.7, 0.6, 0.34, BRA), B(0.1, 0.03, 0.01, '#e8463c', { y: 0.5, z: 0.171 }), B(0.03, 0.1, 0.01, '#e8463c', { y: 0.465, z: 0.171 }), ...Array.from({ length: 8 }, (_, i) => B(0.1, 0.08, 0.01, VID, { x: -0.25 + (i % 4) * 0.165, y: 0.08 + Math.floor(i / 4) * 0.17, z: 0.171 }))),
  fabrica: o => tick(G(B(0.8, 0.3, 0.36, cor(o.cor, '#9aa0ad')), ...[0, 1, 2].map(i => Cy(0.2, 0.36, '#7a808d', { seg: 3, rz: 90, ry: 90, x: -0.27 + i * 0.27, y: 0.3, c: true, sx: 0.5, s: 0.5 })), Cy(0.05, 0.6, '#b5402a', { x: 0.32, z: -0.1 }), S(0.07, '#d0d4dc', { x: 0.32, y: 0.66, z: -0.1, op: 0.8 })), () => { }),
  igreja: o => G(B(0.4, 0.4, 0.5, BRA), Cy(0.3, 0.2, '#b5402a', { seg: 4, ry: 45, y: 0.4, rt: 0.01, sx: 0.6, sz: 0.95 }), B(0.14, 0.5, 0.14, BRA, { y: 0.1, z: 0.28 }), Co(0.1, 0.2, '#b5402a', { y: 0.6, z: 0.28, seg: 4 }), B(0.012, 0.1, 0.012, '#f2c94c', { y: 0.8, z: 0.28 }), B(0.06, 0.012, 0.012, '#f2c94c', { y: 0.86, z: 0.28 })),
  posto: o => G(B(0.9, 0.04, 0.5, cor(o.cor, '#3fbf6a'), { y: 0.45 }), Cy(0.025, 0.45, BRA, { x: -0.35 }), Cy(0.025, 0.45, BRA, { x: 0.35 }), B(0.1, 0.26, 0.08, '#e8463c', { x: -0.12 }), B(0.1, 0.26, 0.08, '#e8463c', { x: 0.12 }), E(o.txt || 'POSTO', 0.4, 0.08, cor(o.cor, '#3fbf6a'), '#ffffff', { y: 0.47, z: 0.252 })),
  mercado: o => G(B(0.9, 0.4, 0.4, '#f3e3c3'), B(0.92, 0.08, 0.1, cor(o.cor, '#e8463c'), { y: 0.36, z: 0.22 }), E(o.txt || 'MERCADO', 0.6, 0.1, cor(o.cor, '#e8463c'), '#ffffff', { y: 0.4, z: 0.271 }), B(0.3, 0.24, 0.01, VID, { z: 0.201, op: 0.85 })),
  farol: o => G(Cy(0.12, 0.6, BRA, { rt: 0.08 }), ...[0.12, 0.32].map(y => Cy(0.115 - y * 0.06, 0.08, '#e8463c', { y, rt: 0.11 - y * 0.06 })), Cy(0.09, 0.1, '#fff3c0', { y: 0.6, glow: 0.9 }), Co(0.11, 0.08, '#e8463c', { y: 0.7 })),
  castelo: o => G(B(0.6, 0.35, 0.3, cor(o.cor, '#c9ccd6')), ...[-0.3, 0.3].map(x => G(Cy(0.1, 0.5, cor(o.cor, '#c9ccd6'), { x }), Co(0.12, 0.18, '#8a5cf0', { x, y: 0.5 }))), B(0.14, 0.2, 0.01, MAD2, { z: 0.151 })),
  tenda: o => G(Co(0.3, 0.4, cor(o.cor, '#e8463c'), { seg: 6 }), Cy(0.005, 0.12, MAD2, { y: 0.4 }), Co(0.04, 0.05, '#ffd23f', { y: 0.5, rz: -90, x: 0.03 })),
  ponte: o => G(B(1.2, 0.05, 0.24, '#9aa0ad', { y: 0.3 }), ...[-0.45, 0.45].map(x => B(0.06, 0.7, 0.06, cor(o.cor, '#e8463c'), { x })), To(0.45, 0.012, cor(o.cor, '#e8463c'), { arc: Math.PI, y: 0.35, z: 0.1 }), To(0.45, 0.012, cor(o.cor, '#e8463c'), { arc: Math.PI, y: 0.35, z: -0.1 })),
  torreEnergia: o => G(Co(0.2, 0.9, '#9aa0ad', { seg: 4, op: 1 }), B(0.5, 0.02, 0.02, '#9aa0ad', { y: 0.65 }), B(0.36, 0.02, 0.02, '#9aa0ad', { y: 0.78 })),
  eolica: o => tick(G(Cy(0.025, 0.9, BRA, { rt: 0.015 }), B(0.06, 0.05, 0.08, BRA, { y: 0.9 }), G(...[0, 120, 240].map(a => B(0.03, 0.4, 0.01, BRA, { y: 0.0, rz: a, z: 0.05 }))).translateY(0.92)), () => { }),
  painelSolar: o => G(B(0.6, 0.02, 0.4, '#1d3a6a', { y: 0.2, rx: -25, r: 0.2 }), B(0.04, 0.2, 0.04, ACO, { z: 0.05 })),
  celeiro: o => G(B(0.5, 0.36, 0.4, cor(o.cor, '#b5241c')), Cy(0.3, 0.42, cor(o.cor, '#b5241c'), { seg: 4, rz: 90, ry: 0, y: 0.36, c: false, sz: 0.65, tl: TAU }), B(0.2, 0.22, 0.01, BRA, { z: 0.201 })),
  // ===== NATUREZA =====
  arvore: o => G(Cy(0.04, 0.3, MAD2), S(0.2, cor(o.cor, '#3fbf6a'), { y: 0.42 }), S(0.14, cor(o.cor, '#58cf7a'), { x: 0.12, y: 0.36 })),
  pinheiro: o => G(Cy(0.04, 0.14, MAD2), Co(0.22, 0.3, cor(o.cor, '#2f8f55'), { y: 0.12 }), Co(0.17, 0.26, cor(o.cor, '#2f8f55'), { y: 0.28 }), Co(0.12, 0.2, cor(o.cor, '#2f8f55'), { y: 0.44 })),
  palmeira: o => G(Cy(0.035, 0.6, '#b08a5a', { rt: 0.025, rz: 6 }), ...[0, 60, 120, 180, 240, 300].map(a => S(0.12, '#3fbf6a', { y: 0.6, sx: 2, sy: 0.15, sz: 0.5, ry: a, rz: -20 }))),
  arbusto: o => G(S(0.14, cor(o.cor, '#3fbf6a')), S(0.11, cor(o.cor, '#58cf7a'), { x: 0.13 }), S(0.1, cor(o.cor, '#2f8f55'), { x: -0.12 })),
  cacto: o => G(Cy(0.07, 0.45, '#3f9a5a'), S(0.07, '#3f9a5a', { y: 0.38 }), Cy(0.04, 0.14, '#3f9a5a', { x: 0.1, y: 0.18 }), Cy(0.04, 0.08, '#3f9a5a', { x: 0.07, y: 0.16, rz: 90 }), Cy(0.08, 0.1, '#d9824a', { rt: 0.1 })),
  flor: o => G(Cy(0.008, 0.3, '#3fbf6a'), ...[0, 72, 144, 216, 288].map(a => { const p = S(0.05, cor(o.cor, '#ff7eb6'), { y: 0.3, sz: 0.4 }); p.position.x = Math.sin(a * R) * 0.05; p.position.y = 0.3 + Math.cos(a * R) * 0.05; return p; }), S(0.035, '#ffd23f', { y: 0.27, z: 0.01 }), S(0.04, '#3fbf6a', { x: 0.04, y: 0.12, sx: 1.6, sy: 0.4 })),
  girassol: o => G(Cy(0.01, 0.4, '#3fbf6a'), ...Array.from({ length: 12 }, (_, i) => { const p = S(0.04, '#ffd23f', { sy: 0.35, sz: 0.3 }); p.position.set(Math.sin(i / 12 * TAU) * 0.08, 0.42 + Math.cos(i / 12 * TAU) * 0.08, 0); p.rotation.z = -i / 12 * TAU; return p; }), Cy(0.06, 0.02, MAD2, { rx: 90, y: 0.42, z: 0.01, c: true })),
  cogumelo: o => G(Cy(0.04, 0.14, '#f3e3c3'), S(0.13, cor(o.cor, '#e8463c'), { y: 0.12, sy: 0.6 }), S(0.02, BRA, { x: 0.05, y: 0.2, z: 0.05 }), S(0.02, BRA, { x: -0.06, y: 0.19, z: 0.03 })),
  pedra: o => G(S(0.15, cor(o.cor, '#9aa0ad'), { sx: 1.3, sy: 0.7 }), S(0.08, cor(o.cor, '#8a909d'), { x: 0.15, sy: 0.7 })),
  montanha: o => G(Co(0.5, 0.7, cor(o.cor, '#6a7a8a'), { seg: 6 }), Co(0.16, 0.22, BRA, { y: 0.48, seg: 6 })),
  nuvem: o => G(S(0.14, BRA, { y: 0.3 }), S(0.11, BRA, { x: 0.15, y: 0.26 }), S(0.1, BRA, { x: -0.15, y: 0.25 }), S(0.09, BRA, { x: 0.06, y: 0.42 })),
  nuvemChuva: o => G(M.nuvem({}), ...Array.from({ length: 6 }, (_, i) => B(0.008, 0.06, 0.008, '#5dbbff', { x: -0.15 + i * 0.06, y: 0.06 + (i % 2) * 0.06 }))),
  sol: o => G(S(0.18, '#ffd23f', { y: 0.3, glow: 0.7 }), ...Array.from({ length: 8 }, (_, i) => B(0.03, 0.1, 0.03, '#ffb020', { y: 0.3, x: Math.sin(i / 8 * TAU) * 0.28, z: 0, rz: -i / 8 * 360, glow: 0.5 }))).translateY(0),
  lua: o => G(S(0.2, '#f3e9c3', { y: 0.3, glow: 0.4 }), S(0.19, '#1d1d25', { x: 0.1, y: 0.32, z: 0.05 })),
  estrela3d: o => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 0.08 : 0.2, a = i / 10 * TAU; s[i ? 'lineTo' : 'moveTo'](Math.sin(a) * r, Math.cos(a) * r); } const g = new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01 }); return G(msh(g, cor(o.cor, '#ffd23f'), { y: 0.22, glow: 0.3 })); },
  arcoIris: o => G(...['#e8463c', '#ff8a3d', '#ffd23f', '#3fbf6a', '#3d7be0', '#8a5cf0'].map((c, i) => To(0.4 - i * 0.035, 0.018, c, { arc: Math.PI }))),
  gota: o => G(S(0.12, cor(o.cor, '#5dbbff'), { op: 0.85, r: 0.1 }), Co(0.1, 0.16, cor(o.cor, '#5dbbff'), { y: 0.15, op: 0.85 })),
  fogo: o => G(S(0.13, '#ff8a3d', { glow: 0.8 }), Co(0.12, 0.3, '#ff8a3d', { y: 0.12, glow: 0.8 }), S(0.08, '#ffd23f', { y: 0.02, glow: 1 }), Co(0.07, 0.18, '#ffd23f', { y: 0.1, glow: 1 })),
  raio: o => { const s = new THREE.Shape([[0.04, 0.3], [-0.1, 0.02], [0.0, 0.02], [-0.06, -0.3], [0.1, 0.06], [0.0, 0.06], [0.08, 0.3]].map(([x, y]) => new THREE.Vector2(x, y))); return G(msh(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: false }), cor(o.cor, '#ffd23f'), { y: 0.32, glow: 0.6 })); },
  flocoNeve: o => G(...[0, 60, 120].map(a => B(0.4, 0.03, 0.03, '#dff3ff', { y: 0.22, rz: a, glow: 0.3 }))),
  folha: o => G(S(0.12, cor(o.cor, '#3fbf6a'), { sx: 0.6, sy: 1.4, sz: 0.15, y: 0.18, rz: -20 })),
  planeta: o => G(S(0.22, cor(o.cor, '#ff8a3d'), { y: 0.3 }), To(0.34, 0.02, '#f3e3c3', { y: 0.3, rx: 75 })),
  tronco: o => G(Cy(0.1, 0.4, MAD2, { rz: 90, y: 0.1, c: true }).translateY(0.1), Cy(0.085, 0.405, '#d9a35a', { rz: 90, y: 0.1, c: true, sy: 0.98 }).translateY(0.1)),
  // ===== ANIMAIS =====
  porco: o => G(B(0.36, 0.24, 0.26, '#ffb3cc', { y: 0.08, rd: 0.08 }), B(0.08, 0.08, 0.1, '#ff9ec2', { x: 0.2, y: 0.2, rd: 0.03 }), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => B(0.06, 0.1, 0.06, '#ffb3cc', { x: a * 0.12, z: b * 0.08 })), S(0.015, ESC, { x: 0.15, y: 0.27, z: 0.07 }), S(0.015, ESC, { x: 0.15, y: 0.27, z: -0.07 })),
  vaca: o => G(B(0.44, 0.26, 0.26, BRA, { y: 0.14, rd: 0.06 }), B(0.18, 0.12, 0.27, ESC, { x: -0.06, y: 0.2, rd: 0.02 }), B(0.16, 0.18, 0.2, BRA, { x: 0.28, y: 0.26, rd: 0.05 }), B(0.1, 0.08, 0.16, '#ffb3cc', { x: 0.37, y: 0.27, rd: 0.03 }), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => B(0.06, 0.16, 0.06, BRA, { x: a * 0.15, z: b * 0.08 })), Co(0.02, 0.06, '#f3e3c3', { x: 0.28, y: 0.44, z: 0.07 }), Co(0.02, 0.06, '#f3e3c3', { x: 0.28, y: 0.44, z: -0.07 })),
  touro: o => G(M.vaca({}), B(0.44, 0.26, 0.262, '#6a3a1e', { y: 0.14, rd: 0.06 }), Co(0.025, 0.12, '#f3e3c3', { x: 0.28, y: 0.44, z: 0.12, rx: 60 }), Co(0.025, 0.12, '#f3e3c3', { x: 0.28, y: 0.44, z: -0.12, rx: -60 })),
  urso: o => G(B(0.34, 0.34, 0.26, cor(o.cor, '#8a5a34'), { y: 0.06, rd: 0.1 }), S(0.13, cor(o.cor, '#8a5a34'), { y: 0.46 }), S(0.045, cor(o.cor, '#8a5a34'), { x: -0.09, y: 0.57 }), S(0.045, cor(o.cor, '#8a5a34'), { x: 0.09, y: 0.57 }), S(0.05, '#d9a35a', { y: 0.42, z: 0.11 }), S(0.015, ESC, { x: -0.05, y: 0.5, z: 0.12 }), S(0.015, ESC, { x: 0.05, y: 0.5, z: 0.12 })),
  galinha: o => G(S(0.13, BRA, { y: 0.12, sx: 1.2 }), S(0.08, BRA, { x: 0.1, y: 0.3 }), Co(0.025, 0.05, '#ffb020', { x: 0.19, y: 0.28, rz: -90 }), Cy(0.03, 0.04, '#e8463c', { x: 0.1, y: 0.37, rz: 90, c: true, sx: 0.5 }), Cy(0.008, 0.08, '#ffb020', { x: -0.03, y: -0.0 }), Cy(0.008, 0.08, '#ffb020', { x: 0.03 })),
  pintinho: o => G(S(0.1, '#ffd23f'), S(0.07, '#ffd23f', { y: 0.2 }), Co(0.02, 0.04, '#ff8a3d', { y: 0.2, z: 0.08, rx: 90 }), S(0.01, ESC, { x: -0.03, y: 0.23, z: 0.06 }), S(0.01, ESC, { x: 0.03, y: 0.23, z: 0.06 })),
  peixe: o => G(S(0.12, cor(o.cor, '#ff8a3d'), { sx: 1.6, sz: 0.5, y: 0.15 }), Co(0.1, 0.12, cor(o.cor, '#ff8a3d'), { x: -0.24, y: 0.15, rz: -90, sz: 0.3, c: true }), S(0.02, ESC, { x: 0.12, y: 0.18, z: 0.05 })),
  cachorro: o => G(B(0.34, 0.18, 0.18, cor(o.cor, '#d9a35a'), { y: 0.12, rd: 0.06 }), B(0.16, 0.16, 0.16, cor(o.cor, '#d9a35a'), { x: 0.2, y: 0.24, rd: 0.05 }), B(0.08, 0.06, 0.1, '#f3e3c3', { x: 0.3, y: 0.25, rd: 0.02 }), S(0.02, ESC, { x: 0.34, y: 0.3, z: 0 }), B(0.04, 0.1, 0.06, MAD2, { x: 0.18, y: 0.3, z: 0.09, rx: 20 }), B(0.04, 0.1, 0.06, MAD2, { x: 0.18, y: 0.3, z: -0.09, rx: -20 }), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => B(0.05, 0.12, 0.05, cor(o.cor, '#d9a35a'), { x: a * 0.12, z: b * 0.06 })), Cy(0.015, 0.12, cor(o.cor, '#d9a35a'), { x: -0.2, y: 0.22, rz: 45 })),
  gato: o => G(B(0.3, 0.16, 0.16, cor(o.cor, '#9aa0ad'), { y: 0.1, rd: 0.06 }), S(0.1, cor(o.cor, '#9aa0ad'), { x: 0.17, y: 0.27 }), Co(0.035, 0.07, cor(o.cor, '#9aa0ad'), { x: 0.14, y: 0.34, z: 0.05 }), Co(0.035, 0.07, cor(o.cor, '#9aa0ad'), { x: 0.14, y: 0.34, z: -0.05 }), S(0.015, '#3fbf6a', { x: 0.25, y: 0.29, z: 0.04, glow: 0.5 }), S(0.015, '#3fbf6a', { x: 0.25, y: 0.29, z: -0.04, glow: 0.5 }), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => B(0.04, 0.1, 0.04, cor(o.cor, '#9aa0ad'), { x: a * 0.1, z: b * 0.05 })), To(0.1, 0.015, cor(o.cor, '#9aa0ad'), { arc: Math.PI, x: -0.25, y: 0.18, rz: 90 })),
  passaro: o => G(S(0.1, cor(o.cor, '#3d7be0'), { sx: 1.3, y: 0.1 }), S(0.07, cor(o.cor, '#3d7be0'), { x: 0.1, y: 0.22 }), Co(0.02, 0.05, '#ffb020', { x: 0.18, y: 0.22, rz: -90, c: true }), S(0.012, ESC, { x: 0.14, y: 0.25, z: 0.05 }), S(0.07, cor(o.cor, '#3d7be0'), { x: -0.02, y: 0.16, z: 0.08, sx: 1.4, sy: 0.4, sz: 0.3 })),
  tartaruga: o => G(S(0.18, '#3f8a4a', { sy: 0.55 }), S(0.06, '#8fcf6a', { x: 0.2, y: 0.06 }), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => S(0.04, '#8fcf6a', { x: a * 0.12, z: b * 0.12, y: 0.02 }))),
  coelho: o => G(S(0.13, cor(o.cor, BRA), { sx: 1.2 }), S(0.09, cor(o.cor, BRA), { x: 0.12, y: 0.22 }), S(0.03, cor(o.cor, BRA), { x: 0.1, y: 0.38, sy: 3, z: 0.04 }), S(0.03, cor(o.cor, BRA), { x: 0.1, y: 0.38, sy: 3, z: -0.04 }), S(0.012, '#ff7eb6', { x: 0.21, y: 0.22 })),
  pinguim: o => G(S(0.14, ESC, { sy: 1.4, y: 0.19 }), S(0.11, BRA, { sy: 1.25, y: 0.18, z: 0.05 }), S(0.1, ESC, { y: 0.4 }), Co(0.025, 0.06, '#ffb020', { y: 0.39, z: 0.11, rx: 90, c: true }), S(0.012, BRA, { x: -0.04, y: 0.44, z: 0.08 }), S(0.012, BRA, { x: 0.04, y: 0.44, z: 0.08 })),
  abelha: o => G(S(0.1, '#ffd23f', { sx: 1.4, y: 0.15 }), B(0.04, 0.2, 0.2, ESC, { y: 0.06, rd: 0.02 }), S(0.07, '#dff3ff', { x: -0.02, y: 0.28, z: 0.06, sy: 0.3, op: 0.7 }), S(0.07, '#dff3ff', { x: -0.02, y: 0.28, z: -0.06, sy: 0.3, op: 0.7 })),
  joaninha: o => G(S(0.12, '#e8463c', { sy: 0.6 }), S(0.05, ESC, { x: 0.12, y: 0.03 }), ...[[0.03, 0.06], [-0.05, -0.05], [-0.04, 0.06], [0.04, -0.06]].map(([x, z]) => S(0.02, ESC, { x, z, y: 0.065 }))),
  sapo: o => G(S(0.13, '#3fbf6a', { sx: 1.2, sy: 0.7 }), S(0.04, '#3fbf6a', { x: 0.05, y: 0.12, z: 0.06 }), S(0.04, '#3fbf6a', { x: 0.05, y: 0.12, z: -0.06 }), S(0.02, ESC, { x: 0.08, y: 0.13, z: 0.06 }), S(0.02, ESC, { x: 0.08, y: 0.13, z: -0.06 })),
  coruja: o => G(S(0.14, cor(o.cor, '#8a5a34'), { sy: 1.3, y: 0.18 }), Cy(0.05, 0.01, BRA, { rx: 90, x: -0.05, y: 0.28, z: 0.12, c: true }), Cy(0.05, 0.01, BRA, { rx: 90, x: 0.05, y: 0.28, z: 0.12, c: true }), S(0.022, ESC, { x: -0.05, y: 0.28, z: 0.12 }), S(0.022, ESC, { x: 0.05, y: 0.28, z: 0.12 }), Co(0.02, 0.04, '#ffb020', { y: 0.23, z: 0.13, rx: 180 })),
  ovelha: o => G(...[[0, 0.18, 0], [-0.1, 0.16, 0.05], [0.08, 0.16, -0.05], [0, 0.24, 0.04], [-0.06, 0.24, -0.05]].map(([x, y, z]) => S(0.1, BRA, { x, y, z })), S(0.07, ESC, { x: 0.18, y: 0.22 }), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => Cy(0.02, 0.12, ESC, { x: a * 0.08, z: b * 0.06 }))),
  // ===== ESCRITÓRIO / ESCOLA / FERRAMENTAS =====
  lapis: o => G(Cy(0.025, 0.4, cor(o.cor, '#ffd23f'), { seg: 6, rz: 90, y: 0.03, c: true }).translateY(0), Co(0.025, 0.07, '#f3d79a', { x: 0.235, y: 0.025, rz: -90, seg: 6, c: true }), Cy(0.026, 0.04, '#ff9ec2', { x: -0.22, y: 0.025, rz: 90, c: true })),
  caneta: o => G(Cy(0.015, 0.36, cor(o.cor, '#3d7be0'), { rz: 90, y: 0.02, c: true }), Co(0.015, 0.04, ACO, { x: 0.2, y: 0.02, rz: -90, c: true })),
  borracha: o => G(B(0.12, 0.04, 0.07, '#ff9ec2', { rd: 0.01 }), B(0.05, 0.042, 0.072, '#3d7be0', { x: 0.035, rd: 0.005 })),
  regua: o => G(B(0.5, 0.008, 0.06, cor(o.cor, '#ffd23f'), { rd: 0.002 }), ...Array.from({ length: 20 }, (_, i) => B(0.003, 0.009, i % 5 ? 0.012 : 0.022, ESC, { x: -0.23 + i * 0.024, z: -0.02 }))),
  caderno: o => G(B(0.3, 0.04, 0.4, cor(o.cor, '#e8463c'), { rd: 0.01 }), B(0.28, 0.035, 0.38, '#ffffff', { y: 0.003, x: 0.008 }), ...Array.from({ length: 8 }, (_, i) => To(0.012, 0.003, ACO, { x: -0.15, y: 0.02, z: -0.16 + i * 0.045, ry: 90 }))),
  pastaArquivo: o => G(B(0.34, 0.26, 0.03, cor(o.cor, '#ffd23f'), { rd: 0.006 }), B(0.1, 0.03, 0.03, cor(o.cor, '#ffd23f'), { x: -0.1, y: 0.26 }), E(o.txt || '', 0.24, 0.08, '#ffffff', '#1d1d25', { y: 0.15, z: 0.016 })),
  prancheta: o => G(B(0.3, 0.42, 0.015, MAD, { rd: 0.01 }), B(0.26, 0.34, 0.017, '#ffffff', { y: 0.02 }), B(0.1, 0.04, 0.03, ACO, { y: 0.39 }), ...Array.from({ length: 5 }, (_, i) => B(0.18, 0.01, 0.019, '#9aa0ad', { y: 0.29 - i * 0.05 }))),
  grampeador: o => G(B(0.3, 0.04, 0.08, ESC, { rd: 0.02 }), B(0.3, 0.05, 0.07, cor(o.cor, '#e8463c'), { y: 0.05, rd: 0.02 })),
  clipe: o => G(To(0.04, 0.006, cor(o.cor, ACO), { arc: Math.PI, x: 0.08, rz: -90, y: 0.04 }), B(0.16, 0.012, 0.012, cor(o.cor, ACO), { y: 0.0 }), B(0.14, 0.012, 0.012, cor(o.cor, ACO), { y: 0.075, x: 0.01 })),
  tesoura: o => G(To(0.04, 0.012, cor(o.cor, '#e8463c'), { rx: 90, x: -0.12, z: 0.04, y: 0.01 }), To(0.04, 0.012, cor(o.cor, '#e8463c'), { rx: 90, x: -0.12, z: -0.04, y: 0.01 }), B(0.24, 0.01, 0.02, ACO, { x: 0.04, z: 0.02, ry: 10 }), B(0.24, 0.01, 0.02, ACO, { x: 0.04, z: -0.02, ry: -10 })),
  quadroNegro: o => G(B(0.9, 0.56, 0.03, MAD, { y: 0.2 }), E(o.txt || '2 + 2 = 4', 0.84, 0.5, '#24443a', '#ffffff', { y: 0.48, z: 0.016 }), B(0.02, 0.2, 0.02, MAD2, { x: -0.38 }), B(0.02, 0.2, 0.02, MAD2, { x: 0.38 })),
  caixaPapelao: o => G(B(0.4, 0.3, 0.3, '#c9935a', { rd: 0.005 }), B(0.4, 0.004, 0.06, '#d9b27a', { y: 0.3 }), E(o.txt || '', 0.24, 0.1, '#c9935a', '#3a2416', { y: 0.16, z: 0.151 })),
  cracha: o => G(B(0.16, 0.22, 0.01, BRA, { rd: 0.01 }), B(0.14, 0.05, 0.012, cor(o.cor, '#3d7be0'), { y: 0.16 }), S(0.035, '#c9ccd6', { y: 0.1, z: 0.005, sz: 0.2 }), Cy(0.004, 0.2, cor(o.cor, '#3d7be0'), { y: 0.22 })),
  oculos: o => G(To(0.06, 0.008, cor(o.cor, ESC), { x: -0.08, y: 0.06 }), To(0.06, 0.008, cor(o.cor, ESC), { x: 0.08, y: 0.06 }), B(0.04, 0.008, 0.008, cor(o.cor, ESC), { y: 0.062 })),
  capeloFormatura: o => G(Cy(0.11, 0.08, ESC), B(0.3, 0.015, 0.3, ESC, { y: 0.08, ry: 45 }), Cy(0.004, 0.1, '#ffd23f', { x: 0.1, y: 0.0 }), S(0.012, '#ffd23f', { x: 0.1, y: 0.0 })),
  diploma: o => G(Cy(0.04, 0.3, '#f3e3c3', { rz: 90, y: 0.04, c: true }).translateY(0), Cy(0.042, 0.03, '#e8463c', { rz: 90, y: 0.04, c: true })),
  alvo: o => G(...['#e8463c', BRA, '#e8463c', BRA, '#e8463c'].map((c, i) => Cy(0.22 - i * 0.045, 0.02 + i * 0.002, c, { rx: 90, y: 0.24, c: true, z: i * 0.002 })), B(0.02, 0.24, 0.02, MAD2, { z: -0.05 })),
  ampulheta: o => G(Cy(0.12, 0.02, MAD), Cy(0.12, 0.02, MAD, { y: 0.4 }), Co(0.1, 0.19, VID, { y: 0.21, op: 0.5, rx: 180 }), Co(0.1, 0.19, VID, { y: 0.02, op: 0.5 }), Co(0.07, 0.1, '#e9b45a', { y: 0.02 }), ...[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([a, b]) => Cy(0.008, 0.4, MAD2, { x: a * 0.09, z: b * 0.09 }))),
  cronometro: o => G(Cy(0.16, 0.05, cor(o.cor, '#e8463c'), { rx: 90, y: 0.18, c: true }), Cy(0.14, 0.052, '#ffffff', { rx: 90, y: 0.18, c: true }), Cy(0.02, 0.06, ESC, { y: 0.34 }), B(0.01, 0.1, 0.01, ESC, { y: 0.2, z: 0.03 })),
  sino: o => G(Cy(0.16, 0.24, cor(o.cor, '#f2c94c'), { rt: 0.05, y: 0.04, r: 0.3 }), S(0.04, cor(o.cor, '#f2c94c'), { y: 0.3, r: 0.3 }), S(0.03, MAD2, { y: 0.02 })),
  chaveInglesa: o => G(B(0.34, 0.03, 0.05, ACO, { rd: 0.012 }), Cy(0.06, 0.03, ACO, { x: 0.19, seg: 6 }), B(0.06, 0.035, 0.04, '#2a2a33', { x: 0.22 })),
  martelo: o => G(B(0.04, 0.4, 0.04, MAD, { rd: 0.012 }), B(0.2, 0.07, 0.07, ACO, { y: 0.38, rd: 0.01 })),
  chaveFenda: o => G(Cy(0.03, 0.14, cor(o.cor, '#e8463c'), { rz: 90, x: -0.15, y: 0.03, c: true }), Cy(0.008, 0.26, ACO, { rz: 90, x: 0.05, y: 0.03, c: true })),
  furadeira: o => G(B(0.26, 0.12, 0.08, cor(o.cor, '#ffd23f'), { y: 0.2, rd: 0.03 }), B(0.07, 0.2, 0.07, ESC, { x: -0.05, rd: 0.02 }), Cy(0.012, 0.12, ACO, { rz: 90, x: 0.19, y: 0.26, c: true })),
  capacete: o => G(S(0.16, cor(o.cor, '#ffd23f'), { sy: 0.8 }).translateY(-0.03), Cy(0.2, 0.012, cor(o.cor, '#ffd23f'), { y: 0.0, sz: 1.1 })),
  coneTransito: o => G(B(0.26, 0.03, 0.26, '#e8463c', { rd: 0.01 }), Co(0.1, 0.36, '#ff6a1a', { y: 0.03 }), Cy(0.065, 0.05, BRA, { y: 0.17, rt: 0.05 })),
  balde: o => G(Cy(0.12, 0.24, cor(o.cor, '#3d7be0'), { rt: 0.15 }), To(0.15, 0.006, ACO, { arc: Math.PI, y: 0.24 })),
  escada: o => G(B(0.03, 0.8, 0.03, cor(o.cor, ACO), { x: -0.14 }), B(0.03, 0.8, 0.03, cor(o.cor, ACO), { x: 0.14 }), ...Array.from({ length: 5 }, (_, i) => B(0.28, 0.02, 0.03, cor(o.cor, ACO), { y: 0.12 + i * 0.15 }))),
  pa: o => G(B(0.03, 0.5, 0.03, MAD, { y: 0.16 }), B(0.16, 0.18, 0.02, ACO, { rd: 0.04 })),
  carrinhoMao: o => G(B(0.4, 0.14, 0.3, cor(o.cor, '#3fbf6a'), { y: 0.1, rd: 0.03 }), Cy(0.07, 0.04, ESC, { rx: 90, x: 0.24, y: 0.07, c: true }), B(0.3, 0.02, 0.02, MAD2, { x: -0.3, y: 0.18, z: 0.12 }), B(0.3, 0.02, 0.02, MAD2, { x: -0.3, y: 0.18, z: -0.12 })),
  tijolos: o => G(...Array.from({ length: 6 }, (_, i) => B(0.2, 0.08, 0.1, '#c4582e', { x: (i % 3) * 0.21 - 0.21 + (Math.floor(i / 3) ? 0.1 : 0), y: Math.floor(i / 3) * 0.085, rd: 0.008 }))),
  extintor: o => G(Cy(0.07, 0.36, '#e8463c', { r: 0.4 }), S(0.07, '#e8463c', { y: 0.33, sy: 0.6 }), B(0.08, 0.04, 0.03, ESC, { y: 0.4 }), Cy(0.012, 0.16, ESC, { x: 0.08, y: 0.25, rz: 30 })),
  lanterna2: o => G(Cy(0.04, 0.26, cor(o.cor, ESC), { rz: 90, y: 0.05, c: true }), Cy(0.06, 0.06, cor(o.cor, ESC), { rz: 90, x: 0.15, y: 0.05, c: true, rt: 0.04 }), Cy(0.055, 0.005, '#fff3c0', { rz: 90, x: 0.18, y: 0.05, c: true, glow: 1 })),
  carimbo: o => G(B(0.14, 0.04, 0.1, cor(o.cor, '#e8463c')), Cy(0.025, 0.12, MAD, { y: 0.04 }), S(0.05, MAD, { y: 0.17 })),
  // ===== SAÚDE =====
  comprimido: o => G(S(0.06, cor(o.cor, '#e8463c'), { sx: 2, x: -0.06 }), S(0.06, BRA, { sx: 2, x: 0.06 })),
  frascoRemedio: o => G(Cy(0.08, 0.2, '#ff8a3d', { op: 0.85 }), Cy(0.085, 0.06, BRA, { y: 0.2 }), rotulo(0.081, 0.08, o.txt || 'Rx', '#ffffff', '#1d1d25', 0.05)),
  seringa: o => G(Cy(0.03, 0.3, VID, { rz: 90, y: 0.04, c: true, op: 0.6 }), Cy(0.026, 0.16, cor(o.cor, '#5dbbff'), { rz: 90, x: 0.05, y: 0.04, c: true }), Cy(0.004, 0.12, ACO, { rz: 90, x: 0.21, y: 0.04, c: true }), B(0.02, 0.08, 0.08, ESC, { x: -0.16, y: 0.0 })),
  termometro: o => G(Cy(0.015, 0.36, BRA, { rz: 90, y: 0.02, c: true }), S(0.025, '#e8463c', { x: -0.18 }), Cy(0.006, 0.2, '#e8463c', { rz: 90, x: -0.06, y: 0.025, c: true })),
  maletaMedica: o => G(B(0.4, 0.28, 0.16, BRA, { rd: 0.04 }), B(0.1, 0.03, 0.01, '#e8463c', { y: 0.14, z: 0.081 }), B(0.03, 0.1, 0.01, '#e8463c', { y: 0.105, z: 0.081 }), To(0.05, 0.012, ESC, { y: 0.28, arc: Math.PI })),
  coracao: o => { const s = new THREE.Shape(); s.moveTo(0, -0.18); s.bezierCurveTo(-0.3, 0.02, -0.12, 0.22, 0, 0.08); s.bezierCurveTo(0.12, 0.22, 0.3, 0.02, 0, -0.18); return G(msh(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02 }), cor(o.cor, '#e8463c'), { y: 0.22, glow: 0.2 })); },
  cruzSaude: o => G(B(0.3, 0.1, 0.05, cor(o.cor, '#e8463c'), { y: 0.1 }), B(0.1, 0.3, 0.05, cor(o.cor, '#e8463c'))),
  dente: o => G(B(0.16, 0.16, 0.12, BRA, { y: 0.1, rd: 0.05 }), Co(0.04, 0.12, BRA, { x: -0.04, y: 0, rx: 180 }), Co(0.04, 0.12, BRA, { x: 0.04, y: 0.0, rx: 180 })),
  curativo: o => G(B(0.3, 0.01, 0.08, '#f1c9a5', { rd: 0.02 }), B(0.1, 0.012, 0.06, '#ffe3cc', { rd: 0.01 })),
  // ===== ESPORTE E LAZER =====
  bolaFutebol: o => G(S(0.13, BRA), ...[[0, 0.13, 0.12], [0.1, 0.2, 0.06], [-0.1, 0.18, 0.07], [0.0, 0.25, -0.03]].map(([x, y, z]) => S(0.035, ESC, { x, y, z, sz: 0.4 }))),
  bolaBasquete: o => G(S(0.14, '#ff6a1a'), To(0.142, 0.004, ESC, { y: 0.14 }), To(0.142, 0.004, ESC, { y: 0.14, ry: 90 }), To(0.142, 0.004, ESC, { y: 0.14, rx: 90 })),
  bolaTenis: o => G(S(0.07, '#d4f04a'), To(0.071, 0.004, BRA, { y: 0.07, rx: 60 })),
  bolaVolei: o => G(S(0.13, BRA), To(0.131, 0.012, '#3d7be0', { y: 0.13, rx: 40 }), To(0.131, 0.012, '#ffd23f', { y: 0.13, rx: -40, ry: 60 })),
  medalha: o => G(Cy(0.1, 0.02, cor(o.cor, '#f2c94c'), { rx: 90, y: 0.12, c: true, r: 0.3 }), E(o.txt || '1', 0.08, 0.08, cor(o.cor, '#f2c94c'), '#3a2416', { y: 0.12, z: 0.011 }), B(0.06, 0.24, 0.005, '#3d7be0', { x: -0.04, y: 0.2, rz: 15 }), B(0.06, 0.24, 0.005, '#e8463c', { x: 0.04, y: 0.2, rz: -15 })),
  chuteira: o => G(B(0.3, 0.1, 0.12, cor(o.cor, ESC), { y: 0.02, rd: 0.05 }), S(0.07, cor(o.cor, ESC), { x: 0.12, y: 0.05, sx: 1.4, sy: 0.8 }), ...[-0.08, 0, 0.08].map(x => Cy(0.01, 0.025, BRA, { x }))),
  tenis: o => G(B(0.3, 0.04, 0.12, BRA, { rd: 0.02 }), B(0.24, 0.1, 0.11, cor(o.cor, '#e8463c'), { x: -0.02, y: 0.04, rd: 0.04 }), S(0.06, cor(o.cor, '#e8463c'), { x: 0.1, y: 0.04, sx: 1.4, sy: 0.7 })),
  raquete: o => G(To(0.12, 0.012, cor(o.cor, '#e8463c'), { y: 0.36 }), Pl(0.22, 0.22, '#ffffff', { y: 0.36, op: 0.3 }), Cy(0.015, 0.22, ESC, { y: 0.02 })),
  haltere: o => G(Cy(0.015, 0.3, ACO, { rz: 90, y: 0.07, c: true }), Cy(0.07, 0.05, cor(o.cor, ESC), { rz: 90, x: -0.13, y: 0.07, c: true }), Cy(0.07, 0.05, cor(o.cor, ESC), { rz: 90, x: 0.13, y: 0.07, c: true })),
  skate: o => G(B(0.5, 0.02, 0.14, cor(o.cor, '#8a5cf0'), { y: 0.06, rd: 0.06 }), ...[[-0.17, 1], [0.17, 1], [-0.17, -1], [0.17, -1]].map(([x, s]) => Cy(0.025, 0.02, '#ffd23f', { rx: 90, x, y: 0.025, z: s * 0.06, c: true }))),
  prancha: o => G(S(0.12, cor(o.cor, '#5dbbff'), { sx: 0.7, sy: 4, sz: 0.12, y: 0.48 }), B(0.012, 0.8, 0.02, '#e8463c', { y: 0.08, z: 0.012 })),
  dado: o => G(B(0.2, 0.2, 0.2, cor(o.cor, BRA), { rd: 0.035 }), ...[[0, 0.1, 0.101], [-0.05, 0.15, 0.101], [0.05, 0.05, 0.101]].map(([x, y, z]) => S(0.016, ESC, { x, y, z, sz: 0.3 })), S(0.016, ESC, { y: 0.201, sy: 0.3 })),
  cartaBaralho: o => G(B(0.2, 0.28, 0.008, BRA, { rd: 0.015 }), E(o.txt || 'A♥', 0.16, 0.16, '#ffffff', '#e8463c', { y: 0.14, z: 0.005 })),
  xadrezRei: o => G(Cy(0.09, 0.04, cor(o.cor, ESC)), Cy(0.05, 0.24, cor(o.cor, ESC), { rt: 0.04, y: 0.04 }), Cy(0.07, 0.05, cor(o.cor, ESC), { y: 0.28, rt: 0.08 }), B(0.02, 0.08, 0.02, cor(o.cor, ESC), { y: 0.33 }), B(0.06, 0.02, 0.02, cor(o.cor, ESC), { y: 0.37 })),
  xadrezPeao: o => G(Cy(0.08, 0.04, cor(o.cor, BRA)), Cy(0.04, 0.12, cor(o.cor, BRA), { rt: 0.03, y: 0.04 }), S(0.05, cor(o.cor, BRA), { y: 0.15 })),
  quebraCabeca: o => G(B(0.2, 0.03, 0.2, cor(o.cor, '#3d7be0'), { rd: 0.01 }), Cy(0.035, 0.03, cor(o.cor, '#3d7be0'), { x: 0.1 }), Cy(0.035, 0.03, cor(o.cor, '#3d7be0'), { z: -0.1 })),
  presente: o => G(B(0.3, 0.24, 0.3, cor(o.cor, '#e8463c'), { rd: 0.01 }), B(0.06, 0.245, 0.305, '#ffd23f', { rd: 0.005 }), B(0.305, 0.245, 0.06, '#ffd23f', { rd: 0.005 }), To(0.05, 0.015, '#ffd23f', { x: -0.04, y: 0.27, rz: 30 }), To(0.05, 0.015, '#ffd23f', { x: 0.04, y: 0.27, rz: -30 })),
  balao: o => G(S(0.14, cor(o.cor, '#e8463c'), { y: 0.42, sy: 1.15, r: 0.3 }), Co(0.02, 0.03, cor(o.cor, '#e8463c'), { y: 0.25 }), Cy(0.003, 0.25, '#ffffff')),
  guardaChuva: o => G(S(0.3, cor(o.cor, '#3d7be0'), { y: 0.38, sy: 0.45 }), Cy(0.01, 0.5, ESC), To(0.04, 0.01, ESC, { arc: Math.PI, x: 0.04, rz: 180, y: 0.02 })),
  chapeu: o => G(Cy(0.22, 0.015, cor(o.cor, ESC)), Cy(0.12, 0.16, cor(o.cor, ESC), { rt: 0.11 }), Cy(0.122, 0.03, '#e8463c', { y: 0.02 })),
  bone: o => G(S(0.13, cor(o.cor, '#e8463c'), { sy: 0.7 }).translateY(-0.03), B(0.16, 0.01, 0.12, cor(o.cor, '#e8463c'), { y: 0.02, z: 0.14, rd: 0.004 })),
  oculosSol: o => G(S(0.06, ESC, { x: -0.07, y: 0.06, sz: 0.2, sx: 1.2 }), S(0.06, ESC, { x: 0.07, y: 0.06, sz: 0.2, sx: 1.2 }), B(0.03, 0.01, 0.01, cor(o.cor, '#f2c94c'), { y: 0.08 })),
  camiseta: o => G(B(0.3, 0.36, 0.05, cor(o.cor, '#3d7be0'), { rd: 0.02 }), B(0.12, 0.12, 0.05, cor(o.cor, '#3d7be0'), { x: -0.18, y: 0.24, rz: 30, rd: 0.02 }), B(0.12, 0.12, 0.05, cor(o.cor, '#3d7be0'), { x: 0.18, y: 0.24, rz: -30, rd: 0.02 }), E(o.txt || '', 0.2, 0.12, cor(o.cor, '#3d7be0'), '#ffffff', { y: 0.2, z: 0.026 })),
  violao: o => G(S(0.16, MAD, { y: 0.16, sz: 0.4 }), S(0.12, MAD, { y: 0.38, sz: 0.4 }), Cy(0.04, 0.02, ESC, { rx: 90, y: 0.26, z: 0.065, c: true }), B(0.05, 0.4, 0.03, MAD2, { y: 0.45 })),
  // ===== SÍMBOLOS E ÍCONES =====
  interrogacao: o => G(E(o.txt || '?', 0.3, 0.42, cor(o.cor, '#ffd23f'), '#1d1d25', { y: 0.22 }), B(0.3, 0.42, 0.04, cor(o.cor, '#ffd23f'), { z: -0.022, rd: 0.06 })),
  exclamacao: o => G(E('!', 0.3, 0.42, cor(o.cor, '#e8463c'), '#ffffff', { y: 0.22 }), B(0.3, 0.42, 0.04, cor(o.cor, '#e8463c'), { z: -0.022, rd: 0.06 })),
  porcentagem: o => G(Cy(0.16, 0.06, cor(o.cor, '#3d7be0'), { rx: 90, y: 0.18, c: true }), E(o.txt || '%', 0.2, 0.2, cor(o.cor, '#3d7be0'), '#ffffff', { y: 0.18, z: 0.031 })),
  cifrao: o => G(Cy(0.16, 0.06, cor(o.cor, '#3fbf6a'), { rx: 90, y: 0.18, c: true }), E(o.txt || '$', 0.2, 0.2, cor(o.cor, '#3fbf6a'), '#ffffff', { y: 0.18, z: 0.031 })),
  mais: o => G(B(0.3, 0.09, 0.09, cor(o.cor, '#3fbf6a'), { y: 0.1 }), B(0.09, 0.3, 0.09, cor(o.cor, '#3fbf6a'))),
  menos: o => G(B(0.3, 0.09, 0.09, cor(o.cor, '#e8463c'), { y: 0.1 })),
  igual: o => G(B(0.3, 0.07, 0.07, cor(o.cor, '#9aa0ad'), { y: 0.06 }), B(0.3, 0.07, 0.07, cor(o.cor, '#9aa0ad'), { y: 0.17 })),
  escudo: o => { const s = new THREE.Shape(); s.moveTo(0, -0.22); s.quadraticCurveTo(0.2, -0.1, 0.18, 0.18); s.lineTo(-0.18, 0.18); s.quadraticCurveTo(-0.2, -0.1, 0, -0.22); return G(msh(new THREE.ExtrudeGeometry(s, { depth: 0.06, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015 }), cor(o.cor, '#3d7be0'), { y: 0.24 })); },
  ima: o => G(To(0.12, 0.045, cor(o.cor, '#e8463c'), { arc: Math.PI, rz: 180, y: 0.22 }), B(0.09, 0.08, 0.09, ACO, { x: -0.12, y: 0.18 }), B(0.09, 0.08, 0.09, ACO, { x: 0.12, y: 0.18 })),
  engrenagem: o => tick(G(Cy(0.16, 0.06, cor(o.cor, '#9aa0ad'), { rx: 90, y: 0.22, c: true, r: 0.35 }), ...Array.from({ length: 8 }, (_, i) => B(0.06, 0.08, 0.06, cor(o.cor, '#9aa0ad'), { x: Math.sin(i / 8 * TAU) * 0.18, y: 0.22 + Math.cos(i / 8 * TAU) * 0.18 - 0.04, rz: -i / 8 * 360, r: 0.35 })), Cy(0.05, 0.07, ESC, { rx: 90, y: 0.22, c: true })), () => { }),
  balaoFala: o => G(B(0.5, 0.3, 0.06, cor(o.cor, BRA), { y: 0.1, rd: 0.08 }), Co(0.05, 0.12, cor(o.cor, BRA), { x: -0.12, y: 0.0, rx: 180 }), E(o.txt || 'OI!', 0.42, 0.22, cor(o.cor, BRA), '#1d1d25', { y: 0.25, z: 0.031 })),
  notificacao: o => G(S(0.12, '#e8463c', { y: 0.12, sz: 0.4 }), E(o.txt || '1', 0.12, 0.12, '#e8463c', '#ffffff', { y: 0.12, z: 0.05 })),
  pinMapa: o => G(S(0.13, cor(o.cor, '#e8463c'), { y: 0.34 }), Co(0.11, 0.24, cor(o.cor, '#e8463c'), { y: 0.0, rx: 180 }), S(0.05, BRA, { y: 0.36, z: 0.1 })),
  wifi: o => G(...[0.24, 0.16, 0.08].map((r, i) => To(r, 0.025, cor(o.cor, '#3d7be0'), { arc: Math.PI / 2, rz: 45, y: 0.04 })), S(0.035, cor(o.cor, '#3d7be0'), { y: 0.03 })),
  like: o => G(B(0.12, 0.16, 0.08, cor(o.cor, '#3d7be0'), { x: 0.04, rd: 0.03 }), B(0.06, 0.18, 0.08, cor(o.cor, '#3d7be0'), { x: -0.08, y: 0.0, rd: 0.02 }), B(0.05, 0.12, 0.07, cor(o.cor, '#3d7be0'), { x: 0.02, y: 0.15, rz: -15, rd: 0.02 })),
  joinha: o => M.like(o),
  setaCurva: o => G(To(0.2, 0.03, cor(o.cor, '#3fbf6a'), { arc: Math.PI * 1.2, y: 0.22 }), Co(0.07, 0.12, cor(o.cor, '#3fbf6a'), { x: 0.2, y: 0.2, c: true, rz: 180 })),
  grafico: o => G(...[0.12, 0.22, 0.18, 0.34].map((h, i) => B(0.08, h, 0.08, i === 3 ? cor(o.cor, '#3fbf6a') : '#9aa0ad', { x: -0.15 + i * 0.1 }))),
  graficoQueda: o => G(...[0.34, 0.24, 0.26, 0.1].map((h, i) => B(0.08, h, 0.08, i === 3 ? cor(o.cor, '#e8463c') : '#9aa0ad', { x: -0.15 + i * 0.1 }))),
  pizzaGrafico: o => G(Cy(0.22, 0.08, cor(o.cor, '#3d7be0'), { tl: TAU * 0.7 }), Cy(0.22, 0.08, '#ffd23f', { tl: TAU * 0.3, t0: TAU * 0.7, x: 0.03, z: 0.02 })),
  placaTransito: o => G(Cy(0.015, 0.5, ACO), Cy(0.14, 0.02, cor(o.cor, '#e8463c'), { rx: 90, y: 0.6, c: true, seg: o.forma === 'pare' ? 8 : 32 }), E(o.txt || 'PARE', 0.18, 0.08, cor(o.cor, '#e8463c'), '#ffffff', { y: 0.6, z: 0.011 })),
  semaforo: o => { const n = o.luz ?? 0; return G(Cy(0.02, 0.5, ESC), B(0.14, 0.36, 0.1, ESC, { y: 0.5 }), ...['#e8463c', '#ffd23f', '#3fbf6a'].map((c, i) => S(0.04, i === n ? c : '#3a3a44', { y: 0.78 - i * 0.11, z: 0.05, glow: i === n ? 1 : 0 }))); },
  bandeira: o => G(Cy(0.01, 0.7, ACO), B(0.36, 0.22, 0.01, cor(o.cor, '#3fbf6a'), { x: 0.18, y: 0.46 }), E(o.txt || '', 0.3, 0.16, cor(o.cor, '#3fbf6a'), '#ffffff', { x: 0.18, y: 0.57, z: 0.006 })),
  bauTesouro: o => G(B(0.4, 0.22, 0.26, MAD, { rd: 0.02 }), Cy(0.13, 0.4, MAD2, { rz: 90, y: 0.22, c: true, tl: Math.PI, t0: Math.PI / 2, sz: 1 }).translateY(0), B(0.04, 0.06, 0.01, '#f2c94c', { y: 0.18, z: 0.131 }), ...Array.from({ length: 5 }, (_, i) => Cy(0.04, 0.01, '#f2c94c', { x: -0.12 + i * 0.06, y: 0.22, glow: 0.3 }))),
  lixeira: o => G(Cy(0.13, 0.34, cor(o.cor, '#3fbf6a'), { rt: 0.15 }), Cy(0.16, 0.03, cor(o.cor, '#3fbf6a'), { y: 0.34 })),
  caixaCorreio: o => G(Cy(0.02, 0.4, MAD2), B(0.18, 0.14, 0.3, cor(o.cor, '#3d7be0'), { y: 0.4, rd: 0.06 }), B(0.012, 0.1, 0.02, '#e8463c', { x: 0.1, y: 0.5 })),
  urna2: o => G(B(0.4, 0.3, 0.3, cor(o.cor, BRA)), B(0.2, 0.01, 0.02, ESC, { y: 0.3 }), E(o.txt || 'VOTO', 0.3, 0.1, cor(o.cor, BRA), '#1d1d25', { y: 0.15, z: 0.151 })),
  relogioDespertador: o => G(Cy(0.14, 0.08, cor(o.cor, '#e8463c'), { rx: 90, y: 0.18, c: true }), Cy(0.12, 0.082, '#ffffff', { rx: 90, y: 0.18, c: true }), S(0.05, cor(o.cor, '#e8463c'), { x: -0.1, y: 0.32, sy: 0.6 }), S(0.05, cor(o.cor, '#e8463c'), { x: 0.1, y: 0.32, sy: 0.6 }), B(0.01, 0.08, 0.01, ESC, { y: 0.2, z: 0.042 }), B(0.06, 0.01, 0.01, ESC, { x: 0.025, y: 0.18, z: 0.042 })),
};

// ---------- catálogo ----------
// [id-base, nome, categoria, palavras-chave, variações] ; variações: 'cores' (12 cores) | lista de [sufixo, nome, opções]
const C12 = 'cores';
const DEF = [
  ['maca', 'maçã', 'comida', 'fruta saúde feira', [['', 'maçã vermelha', {}], ['verde', 'maçã verde', { cor: '#8fd14f' }], ['amarela', 'maçã amarela', { cor: '#ffd23f' }]]],
  ['banana', 'banana', 'comida', 'fruta feira'], ['laranja', 'laranja', 'comida', 'fruta suco feira'], ['limao', 'limão', 'comida', 'fruta'],
  ['morango', 'morango', 'comida', 'fruta doce'], ['uva', 'cacho de uva', 'comida', 'fruta vinho', [['', 'uva roxa', {}], ['verde', 'uva verde', { cor: '#9fd65a' }]]],
  ['melancia', 'fatia de melancia', 'comida', 'fruta verão'], ['abacaxi', 'abacaxi', 'comida', 'fruta'], ['pera', 'pera', 'comida', 'fruta'],
  ['cereja', 'cereja', 'comida', 'fruta'], ['tomate', 'tomate', 'comida', 'legume feira preço'], ['cenoura', 'cenoura', 'comida', 'legume feira'],
  ['milho', 'espiga de milho', 'comida', 'agro safra'], ['batata', 'batata', 'comida', 'legume feira'], ['ovo', 'ovo', 'comida', 'proteína preço'],
  ['ovoFrito', 'ovo frito', 'comida', 'café da manhã'], ['paoFrances', 'pão francês', 'comida', 'padaria café da manhã preço'], ['paoForma', 'pão de forma', 'comida', 'padaria mercado'],
  ['queijo', 'queijo', 'comida', 'mercado'], ['hamburguer', 'hambúrguer', 'comida', 'lanche fast food'], ['pizza', 'pizza', 'comida', 'delivery'], ['fatiaPizza', 'fatia de pizza', 'comida', 'delivery'],
  ['donut', 'rosquinha', 'comida', 'doce', C12], ['sorvete', 'sorvete de casquinha', 'comida', 'doce verão', C12], ['picole', 'picolé', 'comida', 'doce verão', C12],
  ['bolo', 'bolo de aniversário', 'comida', 'festa aniversário', C12], ['cupcake', 'cupcake', 'comida', 'doce', C12], ['pipoca', 'balde de pipoca', 'comida', 'cinema'],
  ['xicara', 'xícara de café', 'comida', 'café bebida manhã', C12], ['caneca', 'caneca', 'comida', 'café bebida', C12], ['pacoteCafe', 'pacote de café', 'comida', 'café mercado preço inflação', C12],
  ['pacote', 'pacote de mercado', 'comida', 'arroz feijão açúcar mercado cesta básica', [['', 'pacote de arroz', { txt: 'ARROZ' }], ['feijao', 'pacote de feijão', { txt: 'FEIJÃO', cor: '#6a3a1e' }], ['acucar', 'pacote de açúcar', { txt: 'AÇÚCAR', cor: '#3d7be0' }], ['farinha', 'pacote de farinha', { txt: 'FARINHA', cor: '#ffd23f' }], ['macarrao', 'pacote de macarrão', { txt: 'MACARRÃO', cor: '#e8463c' }], ['oleo', 'embalagem de óleo', { txt: 'ÓLEO', cor: '#ffb020' }], ['sal', 'pacote de sal', { txt: 'SAL', cor: '#5dbbff' }], ['racao', 'pacote de ração', { txt: 'RAÇÃO', cor: '#8a5a34' }]]],
  ['caixaLeite', 'caixa de leite', 'comida', 'mercado bebida', C12], ['lata', 'lata', 'comida', 'refrigerante bebida', C12], ['garrafa', 'garrafa', 'comida', 'bebida água', C12],
  ['copo', 'copo de suco', 'comida', 'bebida', C12], ['taca', 'taça', 'comida', 'vinho festa', C12], ['coxinha', 'coxinha', 'comida', 'salgado lanche'], ['pastel', 'pastel', 'comida', 'feira salgado'],
  ['brigadeiro', 'brigadeiro', 'comida', 'doce festa'], ['chocolate', 'barra de chocolate', 'comida', 'doce páscoa', C12], ['bala', 'bala', 'comida', 'doce', C12], ['pirulito', 'pirulito', 'comida', 'doce', C12],
  ['sanduiche', 'sanduíche', 'comida', 'lanche'], ['batataFrita', 'batata frita', 'comida', 'lanche fast food'], ['cachorroQuente', 'cachorro-quente', 'comida', 'lanche'],
  ['panela', 'panela', 'casa', 'cozinha', C12], ['frigideira', 'frigideira', 'casa', 'cozinha'], ['prato', 'prato', 'casa', 'cozinha comida', C12], ['talheres', 'garfo e colher', 'casa', 'cozinha comida'],
  ['sofa', 'sofá', 'casa', 'sala móvel', C12], ['poltrona', 'poltrona', 'casa', 'sala móvel', C12], ['cadeira', 'cadeira', 'casa', 'móvel', C12], ['mesa', 'mesa', 'casa', 'móvel', C12],
  ['geladeira', 'geladeira', 'casa', 'eletrodoméstico cozinha', C12], ['fogao', 'fogão', 'casa', 'eletrodoméstico gás cozinha', C12], ['microondas', 'micro-ondas', 'casa', 'eletrodoméstico', C12],
  ['maquinaLavar', 'máquina de lavar', 'casa', 'eletrodoméstico', C12], ['televisao', 'televisão', 'casa', 'tv eletrônico', C12], ['ventilador', 'ventilador', 'casa', 'calor energia', C12],
  ['arCondicionado', 'ar-condicionado', 'casa', 'calor energia conta de luz'], ['abajur', 'abajur', 'casa', 'luz', C12], ['vasoPlanta', 'vaso de planta', 'casa', 'decoração', C12],
  ['armario', 'armário', 'casa', 'móvel', C12], ['estante', 'estante de livros', 'casa', 'livros estudo', C12], ['relogioParede', 'relógio de parede', 'casa', 'tempo', C12],
  ['porta', 'porta', 'casa', 'entrada', C12], ['janela', 'janela', 'casa', '', C12], ['quadro', 'quadro', 'casa', 'decoração', C12], ['espelho', 'espelho', 'casa', '', C12],
  ['liquidificador', 'liquidificador', 'casa', 'eletrodoméstico', C12], ['torradeira', 'torradeira', 'casa', 'eletrodoméstico', C12], ['ferroPassar', 'ferro de passar', 'casa', 'eletrodoméstico', C12],
  ['lampada', 'lâmpada', 'casa', 'ideia energia conta de luz', [['', 'lâmpada acesa', {}], ['apagada', 'lâmpada apagada', { apagada: true }]]], ['vela', 'vela', 'casa', 'apagão', C12],
  ['chave', 'chave', 'casa', 'casa própria imóvel', C12], ['sacola', 'sacola de compras', 'casa', 'compras loja consumo', C12], ['carrinhoMercado', 'carrinho de mercado', 'casa', 'compras supermercado inflação'],
  ['cesta', 'cesta', 'casa', 'cesta básica', C12], ['tapete', 'tapete', 'casa', '', C12],
  ['celular', 'celular', 'eletronicos', 'smartphone app pix', C12], ['tablet', 'tablet', 'eletronicos', '', C12], ['computador', 'computador', 'eletronicos', 'pc monitor trabalho', C12],
  ['fone', 'fone de ouvido', 'eletronicos', 'música podcast', C12], ['caixaSom', 'caixa de som', 'eletronicos', 'música', C12], ['controle', 'controle de videogame', 'eletronicos', 'jogo game', C12],
  ['videogame', 'console de videogame', 'eletronicos', 'jogo game', C12], ['camera', 'câmera fotográfica', 'eletronicos', 'foto', C12], ['relogioPulso', 'relógio de pulso', 'eletronicos', 'tempo luxo', C12],
  ['smartwatch', 'relógio inteligente', 'eletronicos', 'tecnologia', C12], ['radio', 'rádio', 'eletronicos', 'notícia antigo', C12], ['drone', 'drone', 'eletronicos', 'tecnologia', C12],
  ['robo', 'robô', 'eletronicos', 'ia inteligência artificial tecnologia automação', C12], ['chip', 'chip', 'eletronicos', 'tecnologia semicondutor'],
  ['bateria', 'bateria', 'eletronicos', 'energia carga', [['', 'bateria cheia', { carga: 0.9 }], ['media', 'bateria pela metade', { carga: 0.5 }], ['fraca', 'bateria fraca', { carga: 0.15 }]]],
  ['pendrive', 'pen drive', 'eletronicos', 'dados', C12], ['maquininha', 'maquininha de cartão', 'dinheiro', 'pagamento loja débito crédito', C12], ['impressora', 'impressora', 'eletronicos', 'escritório', C12],
  ['roteador', 'roteador wi-fi', 'eletronicos', 'internet', C12], ['antena', 'antena parabólica', 'eletronicos', 'tv sinal'], ['microfone', 'microfone', 'eletronicos', 'podcast entrevista'], ['megafone', 'megafone', 'eletronicos', 'anúncio aviso', C12],
  ['cartaoCredito', 'cartão de crédito', 'dinheiro', 'dívida juros fatura banco', C12], ['carteira', 'carteira', 'dinheiro', 'bolso', C12], ['sacoDinheiro', 'saco de dinheiro', 'dinheiro', 'riqueza lucro', C12],
  ['cheque', 'cheque', 'dinheiro', 'pagamento'], ['boleto', 'boleto', 'dinheiro', 'conta pagamento'], ['maleta', 'maleta', 'dinheiro', 'executivo negócio', C12], ['caixaEletronico', 'caixa eletrônico', 'dinheiro', 'banco saque', C12],
  ['diamante', 'diamante', 'dinheiro', 'luxo joia', C12], ['coroa', 'coroa', 'dinheiro', 'rei luxo poder', C12], ['anel', 'anel', 'dinheiro', 'joia casamento', C12], ['pix', 'símbolo de pagamento instantâneo', 'dinheiro', 'pix transferência', C12],
  ['notaDinheiro', 'nota de dinheiro', 'dinheiro', 'real cédula', [['', 'nota de R$ 100', {}], ['50', 'nota de R$ 50', { txt: 'R$ 50', cor: '#e8c27a' }], ['20', 'nota de R$ 20', { txt: 'R$ 20', cor: '#f0d26a' }], ['10', 'nota de R$ 10', { txt: 'R$ 10', cor: '#e29aa0' }], ['200', 'nota de R$ 200', { txt: 'R$ 200', cor: '#c9c2b0' }]]],
  ['pilhaNotas', 'pilha de notas', 'dinheiro', 'dinheiro vivo', C12], ['cofrinhoPorco', 'cofrinho de porquinho', 'dinheiro', 'poupança guardar', C12],
  ['sedan', 'carro', 'transporte', 'veículo ipva', C12], ['suv', 'carro SUV', 'transporte', 'veículo', C12], ['taxi', 'táxi', 'transporte', 'corrida app'], ['onibus', 'ônibus', 'transporte', 'passagem transporte público', C12],
  ['moto', 'moto', 'transporte', 'entrega delivery', C12], ['bicicleta', 'bicicleta', 'transporte', 'saúde', C12], ['patinete', 'patinete', 'transporte', '', C12], ['caminhaoBau', 'caminhão baú', 'transporte', 'frete entrega logística', C12],
  ['trem', 'trem', 'transporte', 'metrô', C12], ['helicoptero', 'helicóptero', 'transporte', 'luxo', C12], ['foguete', 'foguete', 'transporte', 'espaço crescimento decolar', C12], ['navio', 'navio cargueiro', 'transporte', 'exportação porto comércio', C12],
  ['ambulancia', 'ambulância', 'transporte', 'saúde emergência'], ['viatura', 'viatura de polícia', 'transporte', 'polícia crime'], ['trator', 'trator', 'transporte', 'agro campo safra', C12],
  ['aviaoComercial', 'avião', 'transporte', 'viagem passagem', C12], ['balaoAr', 'balão de ar quente', 'transporte', 'viagem', C12],
  ['predio', 'prédio', 'lugares', 'cidade apartamento imóvel', [['', 'prédio cinza', {}], ['alto', 'prédio alto', { andares: 10 }], ['azul', 'prédio azul', { cor: '#3d7be0' }], ['bege', 'prédio bege', { cor: '#e6d3b0' }], ['baixo', 'prédio baixo', { andares: 3 }], ['vidro', 'prédio de vidro', { cor: '#5dbbff', andares: 8 }]]],
  ['casinha', 'casinha', 'lugares', 'casa imóvel aluguel', C12], ['escola', 'escola', 'lugares', 'educação estudo', C12], ['hospital', 'hospital', 'lugares', 'saúde sus'], ['fabrica', 'fábrica', 'lugares', 'indústria emprego', C12],
  ['igreja', 'igreja', 'lugares', 'religião'], ['posto', 'posto de gasolina', 'lugares', 'combustível gasolina preço', C12], ['mercado', 'supermercado', 'lugares', 'compras inflação', C12], ['farol', 'farol', 'lugares', 'mar'],
  ['castelo', 'castelo', 'lugares', 'reino', C12], ['tenda', 'tenda', 'lugares', 'acampamento feira', C12], ['ponte', 'ponte', 'lugares', 'obra cidade', C12], ['torreEnergia', 'torre de energia', 'lugares', 'luz energia'],
  ['eolica', 'turbina eólica', 'lugares', 'energia limpa vento'], ['painelSolar', 'painel solar', 'lugares', 'energia solar'], ['celeiro', 'celeiro', 'lugares', 'fazenda agro', C12],
  ['arvore', 'árvore', 'natureza', 'planta', [['', 'árvore verde', {}], ['outono', 'árvore de outono', { cor: '#ff8a3d' }], ['amarela', 'árvore amarela', { cor: '#ffd23f' }], ['rosa', 'árvore rosa (ipê)', { cor: '#ff7eb6' }], ['roxa', 'árvore roxa', { cor: '#8a5cf0' }]]],
  ['pinheiro', 'pinheiro', 'natureza', 'natal árvore'], ['palmeira', 'palmeira', 'natureza', 'praia verão'], ['arbusto', 'arbusto', 'natureza', 'planta', C12], ['cacto', 'cacto', 'natureza', 'seca deserto'],
  ['flor', 'flor', 'natureza', 'presente', C12], ['girassol', 'girassol', 'natureza', 'flor'], ['cogumelo', 'cogumelo', 'natureza', '', C12], ['pedra', 'pedra', 'natureza', 'obstáculo'],
  ['montanha', 'montanha', 'natureza', 'desafio'], ['nuvem', 'nuvem', 'natureza', 'tempo'], ['nuvemChuva', 'nuvem de chuva', 'natureza', 'tempo crise'], ['sol', 'sol', 'natureza', 'calor verão'], ['lua', 'lua', 'natureza', 'noite'],
  ['estrela3d', 'estrela', 'simbolos', 'destaque favorito nota', C12], ['arcoIris', 'arco-íris', 'natureza', ''], ['gota', 'gota', 'natureza', 'água conta de água', C12], ['fogo', 'fogo', 'natureza', 'queimada crise quente'],
  ['raio', 'raio', 'natureza', 'energia rápido', C12], ['flocoNeve', 'floco de neve', 'natureza', 'frio congelado'], ['folha', 'folha', 'natureza', 'sustentável', C12], ['planeta', 'planeta', 'natureza', 'espaço', C12], ['tronco', 'tronco de árvore', 'natureza', 'madeira'],
  ['porco', 'porco', 'animais', 'fazenda carne'], ['vaca', 'vaca', 'animais', 'fazenda carne leite agro'], ['touro', 'touro', 'animais', 'mercado alta bolsa'], ['urso', 'urso', 'animais', 'mercado queda bolsa', C12],
  ['galinha', 'galinha', 'animais', 'ovo fazenda'], ['pintinho', 'pintinho', 'animais', 'fazenda'], ['peixe', 'peixe', 'animais', 'mar pesca', C12], ['cachorro', 'cachorro', 'animais', 'pet', C12], ['gato', 'gato', 'animais', 'pet', C12],
  ['passaro', 'passarinho', 'animais', '', C12], ['tartaruga', 'tartaruga', 'animais', 'devagar lento'], ['coelho', 'coelho', 'animais', 'páscoa rápido', C12], ['pinguim', 'pinguim', 'animais', 'frio'],
  ['abelha', 'abelha', 'animais', 'trabalho mel'], ['joaninha', 'joaninha', 'animais', 'sorte'], ['sapo', 'sapo', 'animais', ''], ['coruja', 'coruja', 'animais', 'sabedoria estudo', C12], ['ovelha', 'ovelha', 'animais', 'rebanho'],
  ['lapis', 'lápis', 'escritorio', 'escola estudo', C12], ['caneta', 'caneta', 'escritorio', 'assinatura contrato', C12], ['borracha', 'borracha', 'escritorio', 'escola apagar'], ['regua', 'régua', 'escritorio', 'medida', C12],
  ['caderno', 'caderno', 'escritorio', 'escola estudo', C12], ['pastaArquivo', 'pasta de arquivo', 'escritorio', 'documento processo', C12], ['prancheta', 'prancheta', 'escritorio', 'lista checklist'],
  ['grampeador', 'grampeador', 'escritorio', '', C12], ['clipe', 'clipe de papel', 'escritorio', '', C12], ['tesoura', 'tesoura', 'escritorio', 'corte', C12], ['quadroNegro', 'quadro de aula', 'escritorio', 'escola conta explicação'],
  ['caixaPapelao', 'caixa de papelão', 'escritorio', 'mudança entrega encomenda'], ['cracha', 'crachá', 'escritorio', 'emprego trabalho', C12], ['oculos', 'óculos', 'escritorio', 'leitura', C12],
  ['capeloFormatura', 'chapéu de formatura', 'escritorio', 'faculdade diploma estudo'], ['diploma', 'diploma', 'escritorio', 'faculdade estudo'], ['alvo', 'alvo', 'simbolos', 'meta objetivo'],
  ['ampulheta', 'ampulheta', 'simbolos', 'tempo prazo'], ['cronometro', 'cronômetro', 'simbolos', 'tempo prazo', C12], ['sino', 'sino', 'simbolos', 'alerta aviso', C12], ['chaveInglesa', 'chave inglesa', 'ferramentas', 'conserto obra'],
  ['martelo', 'martelo', 'ferramentas', 'obra construção'], ['chaveFenda', 'chave de fenda', 'ferramentas', 'conserto', C12], ['furadeira', 'furadeira', 'ferramentas', 'obra', C12], ['capacete', 'capacete de obra', 'ferramentas', 'construção emprego', C12],
  ['coneTransito', 'cone de trânsito', 'ferramentas', 'obra atenção'], ['balde', 'balde', 'ferramentas', 'limpeza', C12], ['escada', 'escada', 'ferramentas', 'subir crescer', C12], ['pa', 'pá', 'ferramentas', 'obra'],
  ['carrinhoMao', 'carrinho de mão', 'ferramentas', 'obra construção', C12], ['tijolos', 'tijolos', 'ferramentas', 'obra construção'], ['extintor', 'extintor', 'ferramentas', 'emergência'], ['lanterna2', 'lanterna de mão', 'ferramentas', 'luz', C12],
  ['carimbo', 'carimbo', 'escritorio', 'burocracia aprovado', C12],
  ['comprimido', 'comprimido', 'saude', 'remédio farmácia', C12], ['frascoRemedio', 'frasco de remédio', 'saude', 'farmácia'], ['seringa', 'seringa', 'saude', 'vacina', C12], ['termometro', 'termômetro', 'saude', 'febre'],
  ['maletaMedica', 'maleta médica', 'saude', 'médico plano de saúde'], ['coracao', 'coração', 'simbolos', 'amor saúde like', C12], ['cruzSaude', 'cruz da saúde', 'saude', 'hospital', C12], ['dente', 'dente', 'saude', 'dentista'], ['curativo', 'curativo', 'saude', 'machucado'],
  ['bolaFutebol', 'bola de futebol', 'esporte', 'copa futebol'], ['bolaBasquete', 'bola de basquete', 'esporte', ''], ['bolaTenis', 'bola de tênis', 'esporte', ''], ['bolaVolei', 'bola de vôlei', 'esporte', ''],
  ['medalha', 'medalha', 'esporte', 'prêmio vitória', [['', 'medalha de ouro', { txt: '1' }], ['prata', 'medalha de prata', { txt: '2', cor: '#c9ccd6' }], ['bronze', 'medalha de bronze', { txt: '3', cor: '#cd7f4a' }]]],
  ['chuteira', 'chuteira', 'esporte', 'futebol', C12], ['tenis', 'tênis (calçado)', 'esporte', 'corrida moda', C12], ['raquete', 'raquete', 'esporte', '', C12], ['haltere', 'haltere', 'esporte', 'academia', C12],
  ['skate', 'skate', 'esporte', '', C12], ['prancha', 'prancha de surfe', 'esporte', 'praia', C12], ['dado', 'dado', 'lazer', 'sorte aposta jogo', C12], ['cartaBaralho', 'carta de baralho', 'lazer', 'jogo aposta'],
  ['xadrezRei', 'rei do xadrez', 'lazer', 'estratégia', [['', 'rei preto', {}], ['branco', 'rei branco', { cor: BRA }]]], ['xadrezPeao', 'peão do xadrez', 'lazer', 'estratégia', [['', 'peão branco', {}], ['preto', 'peão preto', { cor: ESC }]]],
  ['quebraCabeca', 'peça de quebra-cabeça', 'lazer', 'solução encaixe', C12], ['presente', 'caixa de presente', 'lazer', 'natal aniversário', C12], ['balao', 'balão de festa', 'lazer', 'festa aniversário', C12],
  ['guardaChuva', 'guarda-chuva', 'lazer', 'proteção chuva', C12], ['chapeu', 'chapéu', 'lazer', '', C12], ['bone', 'boné', 'lazer', '', C12], ['oculosSol', 'óculos de sol', 'lazer', 'verão'], ['camiseta', 'camiseta', 'lazer', 'roupa', C12], ['violao', 'violão', 'lazer', 'música'],
  ['interrogacao', 'ponto de interrogação', 'simbolos', 'dúvida pergunta quiz', C12], ['exclamacao', 'ponto de exclamação', 'simbolos', 'alerta atenção', C12], ['porcentagem', 'símbolo de porcentagem', 'simbolos', 'juros taxa desconto', C12],
  ['cifrao', 'cifrão', 'simbolos', 'dinheiro preço', C12], ['mais', 'sinal de mais', 'simbolos', 'soma aumento', C12], ['menos', 'sinal de menos', 'simbolos', 'queda corte', C12], ['igual', 'sinal de igual', 'simbolos', 'resultado', C12],
  ['escudo', 'escudo', 'simbolos', 'proteção segurança garantia', C12], ['ima', 'ímã', 'simbolos', 'atrair', C12], ['engrenagem', 'engrenagem', 'simbolos', 'sistema funcionamento', C12], ['balaoFala', 'balão de fala', 'simbolos', 'diálogo fala comentário', C12],
  ['notificacao', 'notificação', 'simbolos', 'alerta app'], ['pinMapa', 'pino de mapa', 'simbolos', 'localização lugar', C12], ['wifi', 'sinal de wi-fi', 'simbolos', 'internet', C12], ['like', 'mão de joinha', 'simbolos', 'curtir aprovado', C12],
  ['setaCurva', 'seta curva', 'simbolos', 'volta retorno', C12], ['grafico', 'gráfico de alta', 'simbolos', 'crescimento lucro', C12], ['graficoQueda', 'gráfico de queda', 'simbolos', 'prejuízo crise', C12], ['pizzaGrafico', 'gráfico de pizza', 'simbolos', 'divisão parte', C12],
  ['placaTransito', 'placa de trânsito', 'simbolos', 'pare atenção', [['', 'placa pare', { forma: 'pare' }], ['aviso', 'placa de aviso', { txt: 'ATENÇÃO', cor: '#ffb020' }], ['proibido', 'placa proibido', { txt: 'PROIBIDO', cor: '#e8463c' }], ['siga', 'placa siga', { txt: 'SIGA', cor: '#3fbf6a' }]]],
  ['semaforo', 'semáforo', 'simbolos', 'sinal trânsito', [['', 'semáforo vermelho', { luz: 0 }], ['amarelo', 'semáforo amarelo', { luz: 1 }], ['verde', 'semáforo verde', { luz: 2 }]]],
  ['bandeira', 'bandeira', 'simbolos', 'conquista meta', C12], ['bauTesouro', 'baú do tesouro', 'dinheiro', 'riqueza segredo'], ['lixeira', 'lixeira', 'casa', 'lixo desperdício', C12], ['caixaCorreio', 'caixa de correio', 'casa', 'carta correspondência', C12],
  ['urna2', 'caixa de votação', 'simbolos', 'eleição voto', C12], ['relogioDespertador', 'despertador', 'casa', 'tempo acordar prazo', C12],
];
const SEM_ACENTO = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const slug = s => SEM_ACENTO(s).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const ITENS = [];
for (const [base, nome, cat, tags, vars] of DEF) {
  if (!M[base]) { console.warn('biblioteca: modelo sem função', base); continue; }
  if (vars === 'cores') {
    ITENS.push({ id: base, nome, cat, tags, modelo: base, o: {} });
    for (const [c] of Object.entries(CORES)) ITENS.push({ id: `${base}-${c}`, nome: `${nome} ${c}`, cat, tags, modelo: base, o: { cor: c } });
  } else if (Array.isArray(vars)) {
    for (const [suf, n2, o] of vars) ITENS.push({ id: suf ? `${base}-${suf}` : base, nome: n2, cat, tags, modelo: base, o });
  } else ITENS.push({ id: base, nome, cat, tags, modelo: base, o: {} });
}
const POR_ID = new Map(ITENS.map(i => [SEM_ACENTO(i.id), i]));
ITENS.forEach(i => { const k = slug(i.nome); if (!POR_ID.has(k)) POR_ID.set(k, i); });
export const MODELOS = Object.keys(M);

// procura por id ou nome ('maca-verde', 'maçã verde', 'maca')
export function acha(q) { return POR_ID.get(SEM_ACENTO(String(q))) || POR_ID.get(slug(String(q))); }
export function busca(q) {
  const t = SEM_ACENTO(q).split(/\s+/).filter(Boolean);
  return ITENS.filter(i => t.every(w => SEM_ACENTO(`${i.id} ${i.nome} ${i.cat} ${i.tags}`).includes(w)));
}
// item({ id: 'maca-verde', cor:'azul', txt:'...' }) -> Object3D
export function item(o = {}) {
  const it = acha(o.id || o.nome || 'interrogacao') || acha('interrogacao');
  const { id, nome, tam, ...extra } = o;
  const m = M[it.modelo]({ ...it.o, ...extra });
  if (!tam) return m;
  // tam: maior medida do objeto (largura/altura/fundo) em unidades da cena — iguala tamanhos diferentes
  const bb = new THREE.Box3().setFromObject(m), sz = bb.getSize(new THREE.Vector3()), k = tam / Math.max(1e-3, sz.x, sz.y, sz.z);
  m.scale.multiplyScalar(k); m.position.y -= bb.min.y * k; return G(m);
}
