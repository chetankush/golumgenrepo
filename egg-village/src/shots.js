// "FOUR BROTHERS, SAME $100" in the Rick's Clips style: one dense golden-hour village (four yards, the egg shop, the bank)
// along a dirt road, ONE camera gliding down the street (cuts only in the hook, at the bank jump and the finale),
// ink outlines, lamps that really light, light shafts + dust. Brothers = Leo look-alikes with numbered shirts, Nastya = shop + bank.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eob, rnd } from './core/lib.js';
import { L, Le, lineWords } from './core/timing.js';
import { camera } from './core/engine.js';
import { INK, YEL, GRN, loadViews, bx, cy, sp, canvasPlane, tree, usHouse, mailbox, LEO, NASTYA, person, act, pill, outText, stamp, director } from './kit.js';
import { walkPose } from './stick3d.js';
import { rail, ink, lampPost, glowPane, shaft, dust, sun } from './cine.js';

const Wn = (line, n) => { const w = lineWords(line)[n]; return w ? w.s : L(line) + n * 0.3; };
export async function loadAssets() { loadViews(['day']); }
const note = (txt, x, y, size = 28) => { ctx.save(); ctx.font = `800 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.strokeText(txt, x, y); ctx.fillStyle = '#fff'; ctx.fillText(txt, x, y); ctx.restore(); };
const money = (n) => '$' + Math.round(n).toLocaleString('en-US');
const rr = (g, x, y, w, h, r, fill, stroke, lw = 8) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
const P = (t, t0, d = 0.3) => clamp((t - t0) / d);
function mathBox(segs, y, p, size = 80) { if (p <= 0) return; const s = eob(clamp(p)); ctx.save(); ctx.font = `900 ${size}px Inter`; const wd = segs.reduce((a, [t]) => a + ctx.measureText(t).width, 0), fit = Math.min(1, 900 / (wd + 90)); ctx.translate(540, y); ctx.scale(s * fit, s * fit);
  const W = wd + 90, H = size * 1.7; ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.roundRect(-W / 2 + 8, -H / 2 + 12, W, H, 30); ctx.fill(); ctx.fillStyle = '#fffdf6'; ctx.beginPath(); ctx.roundRect(-W / 2, -H / 2, W, H, 30); ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = '#3a2a1a'; ctx.stroke();
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; let x = -wd / 2; for (const [t, c] of segs) { ctx.fillStyle = c || '#3a2a1a'; ctx.fillText(t, x, 4); x += ctx.measureText(t).width; } ctx.restore(); }
function calCard(day, x, y, p) { if (p <= 0) return; const s = eob(clamp(p)); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = '#fffdf6'; ctx.beginPath(); ctx.roundRect(-110, -120, 220, 240, 22); ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = '#3a2a1a'; ctx.stroke();
  ctx.fillStyle = '#e8453c'; ctx.beginPath(); ctx.roundRect(-106, -116, 212, 70, [18, 18, 0, 0]); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '900 44px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('DAY', 0, -80); ctx.fillStyle = '#3a2a1a'; ctx.font = '900 96px Inter'; ctx.fillText(String(day), 0, 30); ctx.restore(); }

// ── hens (instanced) ──
const PARTS = (body) => [[new THREE.SphereGeometry(1, 18, 14), body, [0, 0.25, 0], [0.26, 0.21, 0.2], [0, 0, 0]], [new THREE.SphereGeometry(1, 12, 10), body, [-0.22, 0.37, 0], [0.09, 0.15, 0.08], [0, 0, 0.5]], [new THREE.SphereGeometry(1, 14, 12), body, [0.2, 0.46, 0], [0.11, 0.11, 0.11], [0, 0, 0]],
  [new THREE.SphereGeometry(1, 10, 8), '#e8453c', [0.19, 0.58, 0], [0.075, 0.06, 0.03], [0, 0, 0]], [new THREE.ConeGeometry(0.035, 0.09, 10), '#ffa31a', [0.33, 0.46, 0], [1, 1, 1], [0, 0, -Math.PI / 2]],
  [new THREE.SphereGeometry(0.018, 8, 6), '#111111', [0.27, 0.49, 0.075], [1, 1, 1], [0, 0, 0]], [new THREE.SphereGeometry(0.018, 8, 6), '#111111', [0.27, 0.49, -0.075], [1, 1, 1], [0, 0, 0]],
  [new THREE.CylinderGeometry(0.013, 0.013, 0.13, 6), '#ffa31a', [0.03, 0.06, 0.06], [1, 1, 1], [0, 0, 0]], [new THREE.CylinderGeometry(0.013, 0.013, 0.13, 6), '#ffa31a', [0.03, 0.06, -0.06], [1, 1, 1], [0, 0, 0]]];
function flock(S, max, spots, { size = 1.3 } = {}) {
  const local = PARTS('#fbf6ec').map(([geo, col, p, s, r]) => { const im = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.8 }), max); im.castShadow = true; im.frustumCulled = false; S.add(im);
    return { im, M: new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s)) }; });
  const O = new THREE.Object3D(), M = new THREE.Matrix4();
  const F = { lying: 0, set(n, t = 0, pop = null) { n = Math.min(max, Math.max(0, Math.round(n))); for (const { im, M: pm } of local) { for (let i = 0; i < n; i++) { const [x, z] = spots[i], k = pop ? pop(i) : 1, down = F.lying * clamp(1.4 - rnd(i + 31) * 0.8), peck = down > 0 ? 0 : Math.max(0, Math.sin(t * 2.3 + i * 2.1)) * 0.5;
      O.position.set(x, Math.abs(Math.sin(t * 6 + i * 1.7)) * 0.02 * (1 - down), z); O.rotation.set(down * Math.PI / 2, (rnd(i + 5) > 0.5 ? 0 : Math.PI) + (rnd(i + 9) - 0.5) * 0.8, -peck * 0.5); O.scale.setScalar(size * k * (0.9 + rnd(i + 2) * 0.2)); O.updateMatrix(); M.multiplyMatrices(O.matrix, pm); im.setMatrixAt(i, M); }
      im.count = n; im.instanceMatrix.needsUpdate = true; } return F; } };
  return F; }
function spotsIn(n, gap, box, c) { const out = []; for (let i = -60; i <= 60; i++) for (let j = -60; j <= 60; j++) { const x = c[0] + i * gap + (rnd(i * 91 + j) - 0.5) * gap * 0.6, z = c[1] + j * gap * 0.85 + (rnd(i + j * 57) - 0.5) * gap * 0.5; if (x > box[0] && x < box[1] && z > box[2] && z < box[3]) out.push([x, z]); }
  return out.sort((a, b) => Math.hypot(a[0] - c[0], a[1] - c[1]) - Math.hypot(b[0] - c[0], b[1] - c[1])).slice(0, n); }
function eggPile(S, max, cx, cz, y0 = 0) { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 12), new THREE.MeshStandardMaterial({ color: '#fff1d6', roughness: 0.5 }), max); im.castShadow = true; im.frustumCulled = false; S.add(im);
  const O = new THREE.Object3D(); for (let i = 0; i < max; i++) { const layer = Math.floor(i / 9), a = i * 2.4, r = 0.11 * Math.sqrt(i % 9) * (1 - layer * 0.12); O.position.set(cx + Math.cos(a) * r, y0 + 0.28 + layer * 0.07, cz + Math.sin(a) * r); O.rotation.set(rnd(i) * 2, rnd(i + 1) * 3, 0); O.scale.set(0.05, 0.068, 0.05); O.updateMatrix(); im.setMatrixAt(i, O.matrix); }
  cy(0.38, 0.28, 0.3, '#a8743f', cx, y0 + 0.15, cz, S, 20); return { set(n) { im.count = Math.min(max, Math.round(n)); } }; }

// ── set pieces ──
const prism = (w, h, d, col) => { const sh = new THREE.Shape(); sh.moveTo(-w / 2, 0); sh.lineTo(0, h); sh.lineTo(w / 2, 0); sh.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: d, bevelEnabled: false }), new THREE.MeshStandardMaterial({ color: col, roughness: 0.8 })); m.castShadow = m.receiveShadow = true; m.position.z = -d / 2; const g = new THREE.Group(); g.add(m); return g; };
function coop(S, x, z, col = '#c8473a') { const g = new THREE.Group(); bx(1.4, 0.9, 1.0, col, 0, 0.75, 0, g); [-0.6, 0.6].forEach((a) => [-0.4, 0.4].forEach((b) => bx(0.08, 0.3, 0.08, '#5a3a22', a, 0.15, b, g))); const r = prism(1.7, 0.6, 1.2, '#5a3a2a'); r.position.y = 1.2; g.add(r);
  bx(0.34, 0.38, 0.03, '#2a1a10', 0.3, 0.6, 0.51, g); bx(0.12, 0.05, 0.9, '#8a5a30', 0.3, 0.2, 0.9, g).rotation.x = -0.5; bx(1.42, 0.06, 1.02, '#f4efe6', 0, 0.3, 0, g); g.position.set(x, 0, z); g.rotation.y = 0.25; S.add(g); return g; }
function fence(S, x0, x1, z, { gapAt = null } = {}) { for (let x = x0; x <= x1 + 1e-6; x += 0.5) { if (gapAt !== null && Math.abs(x - gapAt) < 0.55) continue; bx(0.08, 0.7, 0.08, '#e9dcc4', x, 0.35, z, S); }
  [[0.5], [0.25]].forEach(([y]) => { if (gapAt === null) bx(x1 - x0, 0.06, 0.04, '#e9dcc4', (x0 + x1) / 2, y, z, S); else { bx(gapAt - 0.55 - x0, 0.06, 0.04, '#e9dcc4', (x0 + gapAt - 0.55) / 2, y, z, S); bx(x1 - gapAt - 0.55, 0.06, 0.04, '#e9dcc4', (gapAt + 0.55 + x1) / 2, y, z, S); } }); }
function sideFence(S, x, z0, z1) { for (let z = z0; z >= z1 - 1e-6; z -= 0.5) bx(0.08, 0.7, 0.08, '#e9dcc4', x, 0.35, z, S); [0.5, 0.25].forEach((y) => bx(0.04, 0.06, z0 - z1, '#e9dcc4', x, y, (z0 + z1) / 2, S)); }
function board(S, txt, x, y, z, { w = 1.3, h = 0.5, bg = '#fbf3e0', fg = '#3a2a1a', post = true, sub = '' } = {}) { const p = canvasPlane(w, h, 360); p.position.set(x, y, z); p.draw((g, W, H) => { rr(g, 6, 6, W - 12, H - 12, 18, bg, '#3a2a1a', 10); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = H * (sub ? 0.36 : 0.5); g.font = `900 ${fs}px Inter`; while (g.measureText(txt).width > W * 0.88) { fs -= 2; g.font = `900 ${fs}px Inter`; } g.fillText(txt, W / 2, H * (sub ? 0.38 : 0.53)); if (sub) { g.font = `800 ${H * 0.22}px Inter`; g.fillStyle = '#7a5a3a'; g.fillText(sub, W / 2, H * 0.74); } });
  S.add(p); bx(w + 0.06, h + 0.06, 0.05, '#6b4a2e', x, y, z - 0.04, S); if (post) [-w * 0.35, w * 0.35].forEach((dx) => bx(0.07, y, 0.07, '#6b4a2e', x + dx, y / 2, z - 0.06, S)); return p; }
function bale(S, x, z, r = 0) { const m = cy(0.35, 0.35, 0.7, '#e8c25a', x, 0.35, z, S, 18); m.rotation.z = Math.PI / 2; m.rotation.y = r; }

export function buildShots(E) {
  const D = director(E, camera), add = D.add, CUES = [], cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const Ls = (i) => L(i) - 0.03, w = Wn; const V = new THREE.Vector3(), scr = (x, y, z) => { V.set(x, y, z).project(D.cam); return [(V.x + 1) * 540, (1 - V.y) * 960]; };
  const BRO = ['#2f9bff', '#22c55e', '#ff8a1f', '#e8453c'];

  // ════════ THE VILLAGE ════════
  const S = new THREE.Scene(); const SKY = new THREE.Color('#ffd9a8'); S.background = SKY; S.fog = new THREE.Fog('#ffd2a0', 22, 70); S.environment = E.envMap; S.environmentIntensity = 0.25;
  const sky = canvasPlane(160, 40, 16); sky.position.set(2, 14, -40); sky.material.fog = false; S.add(sky);
  sky.draw((g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#7fb0e8'); gr.addColorStop(0.45, '#ffc98f'); gr.addColorStop(0.75, '#ffb070'); gr.addColorStop(1, '#ffd9a0'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
    g.fillStyle = 'rgba(255,240,210,0.9)'; g.beginPath(); g.arc(W * 0.7, H * 0.62, H * 0.07, 0, 7); g.fill();
    for (const [y, c, a, f] of [[0.78, '#b08ab0', 0.05, 5], [0.84, '#8fae6a', 0.04, 8], [0.9, '#6f9a4e', 0.03, 13]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 6) g.lineTo(x, H * y - Math.sin(x / W * f + y * 9) * H * a - Math.sin(x / W * f * 3.1) * H * a * 0.3); g.lineTo(W, H); g.fill(); } });
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(140, 60), new THREE.MeshStandardMaterial({ color: '#6fb84a', roughness: 1 })); grass.rotation.x = -Math.PI / 2; grass.position.set(2, 0, -14); grass.receiveShadow = true; S.add(grass);
  const road = new THREE.Mesh(new THREE.PlaneGeometry(140, 2.6), new THREE.MeshStandardMaterial({ color: '#c9a06a', roughness: 1 })); road.rotation.x = -Math.PI / 2; road.position.set(2, 0.005, 0); road.receiveShadow = true; S.add(road);
  [-0.55, 0.55].forEach((z) => { const r = new THREE.Mesh(new THREE.PlaneGeometry(140, 0.22), new THREE.MeshStandardMaterial({ color: '#b08650', roughness: 1 })); r.rotation.x = -Math.PI / 2; r.position.set(2, 0.008, z); r.receiveShadow = true; S.add(r); });
  { const tuft = new THREE.InstancedMesh(new THREE.ConeGeometry(0.06, 0.22, 5), new THREE.MeshStandardMaterial({ color: '#4f9a36', roughness: 1 }), 1400), O = new THREE.Object3D(); let k = 0;
    for (let i = 0; i < 1400; i++) { const x = -22 + rnd(i * 3) * 48, z = 2.0 - rnd(i * 3 + 1) * 13; if (Math.abs(z) < 1.5) continue; O.position.set(x, 0.1, z); O.rotation.set((rnd(i) - 0.5) * 0.4, 0, (rnd(i + 7) - 0.5) * 0.4); O.scale.setScalar(0.7 + rnd(i + 3)); O.updateMatrix(); tuft.setMatrixAt(k++, O.matrix); } tuft.count = k; tuft.userData.noInk = true; S.add(tuft); }
  // yards: B1 [-12.4,-8.6], B2 [-8.0,-4.0], B3 field [-3.6,1.2], shop x 3.6, bank x 8.8, B4 field [11.6,21]
  const YARDS = [[-12.4, -8.6], [-8.0, -4.0], [-3.6, 1.2]]; YARDS.forEach(([a, b], i) => { fence(S, a, b, -1.5, { gapAt: (a + b) / 2 }); sideFence(S, a, -1.5, -7); sideFence(S, b, -1.5, -7); });
  fence(S, 11.6, 21, -1.5, { gapAt: 13.4 }); sideFence(S, 11.6, -1.5, -10.5);
  coop(S, -11.7, -3.4); coop(S, -7.2, -3.6, '#3f7ac8'); coop(S, 0.4, -6.0, '#e8a23a'); coop(S, 19.8, -4.0, '#8a4ac8'); coop(S, 17.0, -9.4, '#c8473a');
  [[-10.5, '#f4e6cf', '#9a4a3a'], [-6.0, '#dfe9f4', '#3a5a8a']].forEach(([x, wall, roof]) => { const h = usHouse({ wall, roof, door: '#6b4a2e' }); h.scale.setScalar(0.62); h.position.set(x, 0, -6.4); S.add(h); });
  bale(S, -9.0, -2.6, 0.3); bale(S, -4.6, -2.4, -0.2); bale(S, -4.4, -3.2, 0.6); bale(S, 1.6, -1.9); bale(S, 12.0, -2.0, 0.4); bale(S, 21.4, -2.6, 0.2);
  board(S, "BROTHER 1'S FARM", -11.4, 1.1, -1.35, { w: 1.5, h: 0.42, bg: '#dcecff' }); board(S, "BROTHER 2'S FARM", -6.9, 1.1, -1.35, { w: 1.5, h: 0.42, bg: '#ddf6e4' }); board(S, "BROTHER 3'S FARM", -2.6, 1.1, -1.35, { w: 1.5, h: 0.42, bg: '#ffe7cc' }); board(S, "BROTHER 4'S FARM", 12.4, 1.1, -1.35, { w: 1.5, h: 0.42, bg: '#ffdcd8' });
  board(S, 'HENS FOR SALE', -16.0, 1.75, -1.62, { w: 1.6, h: 0.72, sub: 'BUY $100 · RENT $20/YR' });
  board(S, 'EGGTON', -14.4, 1.9, -1.4, { w: 1.6, h: 0.6, bg: '#fff3d6', sub: 'POP. 4 BROTHERS' });
  [-19, -16, -13.4, -9.8, -5.2, -1.0, 2.0, 6.4, 10.8, 14.8, 18.6, 22.0].forEach((x, i) => { const t = tree(0.9 + rnd(i) * 0.6, i % 2 ? '#3f8a40' : '#4f9a46'); t.position.set(x + (rnd(i + 4) - 0.5) * 1.5, 0, -8.5 - rnd(i + 9) * 3); S.add(t); });
  [-17.5, -15, 4.5].forEach((x, i) => { const t = tree(1.1, '#3f8a40'); t.position.set(x, 0, -2.6 - i * 0.2); S.add(t); });
  [-12.8, -4.2, 6.2, 16.8].forEach((x) => { const m = mailbox(); m.position.set(x, 0, -1.45); S.add(m); });
  // the egg shop
  { const g = new THREE.Group(); bx(3.6, 2.7, 2.8, '#f2e3c6', 0, 1.35, -1.4, g); bx(3.7, 0.25, 2.9, '#7a3a2a', 0, 2.8, -1.4, g); bx(3.0, 1.6, 0.05, '#3a2a1a', 0, 1.25, 0.01, g); const pane = glowPane(2.8, 1.45, '#ffd08a', 0.7); pane.position.set(0, 1.27, 0.04); g.add(pane);
    bx(3.2, 0.9, 0.6, '#9a6a3a', 0, 0.45, 0.4, g); bx(3.3, 0.08, 0.7, '#6b4a2e', 0, 0.92, 0.4, g); const aw = canvasPlane(3.8, 0.9, 200); aw.position.set(0, 2.35, 0.55); aw.rotation.x = -0.55; aw.draw((c, W, H) => { for (let i = 0; i < 12; i++) { c.fillStyle = i % 2 ? '#ffffff' : '#e8453c'; c.fillRect(i * W / 12, 0, W / 12 + 1, H); } }); g.add(aw);
    const sg = canvasPlane(2.2, 0.55, 360); sg.position.set(0, 3.25, 0.05); sg.draw((c, W, H) => { rr(c, 6, 6, W - 12, H - 12, 22, '#fffaf0', '#3a2a1a', 10); c.fillStyle = '#e8700a'; c.font = `900 ${H * 0.55}px Inter`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('EGG SHOP', W / 2, H * 0.54); }); g.add(sg); bx(2.3, 0.62, 0.05, '#3a2a1a', 0, 3.25, 0.01, g);
    [[-1.1, 0.4], [-0.4, 0.42], [1.1, 0.4]].forEach(([x, z]) => { bx(0.5, 0.1, 0.36, '#c8935a', x, 0.98, z, g); for (let i = 0; i < 6; i++) sp(0.045, '#fff1d6', x - 0.16 + (i % 3) * 0.16, 1.07, z - 0.08 + Math.floor(i / 3) * 0.16, g); });
    [[-2.2, 0.6], [2.2, 0.7], [2.2, 1.1]].forEach(([x, y]) => bx(0.6, 0.45, 0.45, '#c8935a', x, y - 0.35, 0.6, g)); g.position.set(3.6, 0, -1.7); S.add(g); }
  // the bank
  { const g = new THREE.Group(); bx(3.8, 3.2, 3.0, '#e9e1cf', 0, 1.6, -1.6, g); const pd = prism(4.2, 0.8, 0.6, '#d9cfb8'); pd.position.set(0, 3.2, 0.1); g.add(pd); bx(4.2, 0.2, 0.7, '#d9cfb8', 0, 3.1, 0.1, g);
    [-1.5, -0.5, 0.5, 1.5].forEach((x) => { cy(0.16, 0.18, 2.8, '#ffffff', x, 1.5, 0.15, g, 16); }); [0, 1, 2].forEach((i) => bx(4.2 - i * 0.2, 0.12, 0.9 - i * 0.2, '#cfc6b0', 0, 0.06 + i * 0.12, 0.3 - i * 0.1, g));
    const door = glowPane(1.0, 1.7, '#ffd08a', 0.6); door.position.set(0, 1.2, -0.08); g.add(door); [-1.25, 1.25].forEach((x) => { const wv = glowPane(0.7, 0.9, '#ffd08a', 0.6); wv.position.set(x, 1.7, -0.08); g.add(wv); });
    const sg = canvasPlane(1.6, 0.42, 360); sg.position.set(0, 3.45, 0.42); sg.draw((c, W, H) => { c.fillStyle = '#2b3a5a'; c.fillRect(0, 0, W, H); c.fillStyle = '#ffe6a6'; c.font = `900 ${H * 0.6}px Inter`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BANK', W / 2, H * 0.54); }); g.add(sg); g.position.set(8.8, 0, -1.6); S.add(g); }
  // lamps along the road (both sides: the near ones pass in front of the lens = parallax)
  const lamps = [-14.8, -8.3, -3.8, 1.4, 6.4, 11.0, 16.5, 21].flatMap((x, i) => [lampPost(S, x, -1.2, { I: 5, dist: 6 }), ]);
  [-13.2, -8.4, -3.2, 1.8, 6.0, 10.4, 14.0, 18.0].forEach((x, i) => { const b = sp(0.42 + rnd(i) * 0.2, i % 2 ? '#3f8a40' : '#4a9a46', x, 0.3, 2.3 + rnd(i + 2) * 0.4, S); b.scale.y = 0.7; });
  [[-8, 4.6, -1.2], [-1, 4.4, -2.4], [6, 4.8, -2.2], [14, 4.4, -3.4]].forEach(([x, y, z]) => shaft(S, x, y, z, { w: 1.6, h: 8, op: 0.12, tilt: -0.5, yaw: 0.2 }));
  const motes = dust(S, 260, [-16, 22, 0.3, 4.2, -5, 1.5]);
  const SUN = sun(S, { I: 2.6, dir: [7, 6, 3], box: 8, hemi: 0.55, sky: '#ffe2bd', ground: '#4a6a2a' });

  // ── cast ──
  const bros = BRO.map((c, i) => person({ ...LEO, shirt: c, num: i + 1 })); bros.forEach((b) => S.add(b.group)); const nas = person({ ...NASTYA, hat: 'none' }, 1.62); S.add(nas.group);
  const hero = flock(S, 1, [[-10.1, -2.3]], { size: 1.9 }), y1 = eggPile(S, 60, -10.9, -2.0), egg = sp(0.055, '#fff1d6', 0, 0, 0, S); egg.scale.set(1, 1.3, 1);
  const f2 = flock(S, 5, [[-6.4, -2.4], [-5.6, -2.9], [-6.9, -3.0], [-5.2, -2.2], [-6.1, -3.5]]), y2 = eggPile(S, 60, -4.9, -2.0);
  const f3 = flock(S, 78, spotsIn(78, 0.42, [-3.4, 1.0, -6.8, -1.7], [-1.2, -3.0])), f4 = flock(S, 330, spotsIn(330, 0.44, [11.8, 20.9, -10.3, -1.7], [15.0, -4.5]));
  const nE = ink(S, { w: 0.016 });

  // ── who stands where, by film time ──
  const walk = (b, t, t0, t1, a, c, ph = 0) => { const k = clamp((t - t0) / (t1 - t0)); const x = lerp(a[0], c[0], eo(k)), z = lerp(a[1], c[1], eo(k)); b.at(x, 0, z); if (k > 0 && k < 1) { b.set({ pose: walkPose((t - t0) * 9 + ph), expr: 'happy', flip: c[0] < a[0] }); return true; } return false; };
  const HOOK = Ls(1), FIN = Ls(11);
  const stage = (t) => {
    bros.forEach((b) => (b.group.visible = true)); nas.group.visible = true; const lie = clamp((t - w(10, 3)) / 0.6) * (t < FIN ? 1 : 0); f3.lying = f4.lying = lie;
    // light: golden hour, dims while the hens get sick
    const dim = lie * 0.45; SUN.key.intensity = 2.6 * (1 - dim); S.background = SKY.clone().lerp(new THREE.Color('#9a8a90'), dim); lamps.forEach((l) => (l.light.intensity = 5 + dim * 3)); motes(t);
    if (t < HOOK) {   // the hook: brothers 1 and 4 at their farms, the rest at the village sign
      [[-14.2, 0.3], [-13.4, 0.3], [-12.6, 0.3], [-11.8, 0.3]].forEach(([x, z], i) => bros[i].at(x, 0, z)); if (t >= w(0, 9) - 0.05) bros[0].at(-9.4, 0, -1.9); if (t >= w(0, 18) - 0.05) bros[3].at(13.6, 0, -2.0);
      bros.forEach((b, i) => act(b, t, [{ t: 0, pose: 'standing', expr: 'happy' }, { t: w(0, 5) + i * 0.1, pose: 'thumbsUp', expr: 'grin', extra: ['cash'] }, { t: w(0, 9) - 0.05, pose: i === 0 ? 'shrug' : i === 3 ? 'jumping' : 'thinking', expr: i === 0 ? 'bored' : i === 3 ? 'grin' : 'thinking' }], i * 0.7, { hop: i === 3 && t > w(0, 18) }));
      hero.set(1, t); f2.set(0); f3.set(0); f4.set(t > w(0, 18) - 0.05 ? 328 : 0, t); y1.set(0); y2.set(0); nas.at(3.6, 0, -1.1); act(nas, t, [{ t: 0, pose: 'standing', expr: 'happy' }], 1.2); egg.visible = false; return; }
    if (t >= FIN) {   // the finale line-up in front of brother 4's field
      [14.0, 14.62, 15.24, 15.86].forEach((x, i) => { bros[i].at(x, 0, 0.3); const pick = [11, 12, 13, 15].findLastIndex((kk) => t >= w(11, kk)); act(bros[i], t, [{ t: 0, pose: pick === i ? 'jumping' : 'standing', expr: pick === i ? 'grin' : 'happy' }], i * 0.7, { hop: pick === i }); });
      f4.set(328, t); f3.set(78, t); hero.set(1, t); f2.set(5, t); nas.group.visible = false; egg.visible = false; return; }
    // brother 1 + the hero hen + the egg
    bros[0].at(-9.4, 0, -1.9); act(bros[0], t, [{ t: 0, pose: 'standing', expr: 'happy' }, { t: w(3, 0), pose: 'wave', expr: 'happy' }, { t: w(3, 3), pose: 'pointing', expr: 'happy' }, { t: w(3, 13), pose: 'thumbsUp', expr: 'smirk' }], 0.2);
    hero.set(1, t); const ek = P(t, w(1, 8), 0.5); egg.visible = ek > 0 && t < Ls(3); egg.position.set(-10.3 - ek * 0.2, 0.32 - eo(ek) * 0.27 + Math.sin(ek * Math.PI) * 0.14, -2.1);
    y1.set(t < Ls(1) + 0.01 ? 0 : t < w(3, 5) ? 18 : 18 + 42 * P(t, w(3, 5), w(3, 12) - w(3, 5) + 0.4));
    // brother 2 + 5 hens
    bros[1].at(-5.6, 0, -1.8); act(bros[1], t, [{ t: 0, pose: 'standing', expr: 'happy' }, { t: w(4, 0), pose: 'thinking', expr: 'thinking' }, { t: w(4, 10), pose: 'pointing', expr: 'smug' }, { t: w(4, 12), pose: 'jumping', expr: 'grin' }, { t: w(4, 16), pose: 'thumbsUp', expr: 'grin' }], 0.9, { hop: t > w(4, 12) && t < w(4, 16) });
    f2.set(t < w(4, 12) ? 0 : 5, t, (i) => eob(P(t, w(4, 12) + i * 0.1, 0.3))); y2.set(t > w(4, 16) ? 60 * P(t, w(4, 16), 1.2) : 0);
    // brother 3: yard → walks to the shop → walks back to a field that fills up
    const SHOP = [2.6, -0.6], YARD = [-1.2, -1.95]; let walking = false;
    if (t < w(5, 6)) bros[2].at(...[YARD[0], 0, YARD[1]]); else if (t < w(6, 10)) walking = walk(bros[2], t, w(5, 6), w(5, 6) + 1.6, YARD, SHOP); else walking = walk(bros[2], t, w(6, 10), w(6, 10) + 1.5, SHOP, YARD, 1);
    if (!walking) act(bros[2], t, [{ t: 0, pose: 'standing', expr: 'happy' }, { t: w(5, 0), pose: 'wave', expr: 'happy' }, { t: w(5, 8), pose: 'pointing', expr: 'smug' }, { t: w(6, 4), pose: 'jumping', expr: 'grin', extra: ['cash'] }, { t: w(6, 12), pose: 'pointing', expr: 'grin' }, { t: w(7, 5), pose: 'jumping', expr: 'grin', extra: ['cash'] }, { t: w(10, 6), pose: 'shrug', expr: 'worried' }], 1.6, { hop: (t > w(6, 4) && t < w(6, 10)) || (t > w(7, 5) && t < Ls(8)) });
    f3.set(t < Ls(5) ? 0 : t < w(6, 12) ? 5 : 5 + 73 * eo(P(t, w(6, 12), 1.1)), t);
    // Nastya: the egg shop counter, then the bank door
    if (t < Ls(8)) { nas.at(3.6, 0, -1.15); act(nas, t, [{ t: 0, pose: 'standing', expr: 'happy' }, { t: w(5, 20), pose: 'thinking', expr: 'thinking' }, { t: w(5, 23), pose: 'thumbsUp', expr: 'grin' }, { t: Ls(6), pose: 'pointing', expr: 'happy', extra: ['cash'] }], 1.2, { flip: true }); }
    else { nas.at(9.5, 0.36, -1.0); act(nas, t, [{ t: 0, pose: 'standing', expr: 'happy' }, { t: w(8, 9), pose: 'pointing', expr: 'smug', extra: ['cash'] }, { t: Ls(9), pose: 'thumbsUp', expr: 'grin' }], 1.2, { flip: true }); }
    // brother 4: field → walks to the bank → walks back as 250 more hens arrive
    const F4 = [13.4, -0.4], BANKF = [8.2, -0.2]; walking = false; if (t < w(8, 3)) bros[3].at(F4[0], 0, F4[1]); else if (t < w(8, 15)) walking = walk(bros[3], t, w(8, 3), w(8, 3) + 2.0, F4, BANKF); else walking = walk(bros[3], t, w(8, 15), w(8, 15) + 2.0, BANKF, F4, 1);
    if (!walking) act(bros[3], t, [{ t: 0, pose: 'standing', expr: 'happy' }, { t: w(8, 0), pose: 'thumbsUp', expr: 'smug' }, { t: w(8, 9), pose: 'jumping', expr: 'grin' }, { t: Ls(9), pose: 'pointing', expr: 'happy', extra: ['cash'] }, { t: w(9, 8), pose: 'jumping', expr: 'grin', extra: ['cash'] }, { t: w(10, 6), pose: 'shrug', expr: 'worried' }, { t: w(10, 17), pose: 'shrug', expr: 'sad' }], 2.3, { hop: t > w(9, 8) && t < Ls(10) });
    if (t > Ls(9) + 0.5 && t < FIN) { bros[2].at(12.4, 0, 0.2); bros[3].at(14.2, 0, 0.2); }   // both owe money: they stand at the field when the hens get sick
    f4.set(t < Ls(8) ? 0 : t < w(8, 16) ? 78 : 78 + 250 * eo(P(t, w(8, 16), 1.4)), t);
  };

  // ════ HOOK (three short shots) ════
  const grade = { bloom: 0.5, bloomThreshold: 1.3, grade: { vignette: 0.32, warm: 0.05, sat: 1.12 } };
  add({ id: 'hook-four', at: 0, scene: S, people: [...bros, nas], tr: 'cut', ...grade, cam: { from: [-12.6, 1.6, 7.0], to: [-12.9, 1.6, 6.2], look: [-13.0, 1.2, -0.2], fov: 44 }, dof: 0.0004,
    update: (t) => stage(t), over: (lt, d, t) => { pill('4 BROTHERS', 540, 290, '#fff', INK, 64, eob(P(t, w(0, 0))), -0.03); pill('SAME $100 EACH', 540, 430, YEL, INK, 64, eob(P(t, w(0, 5))), 0.03); } });
  add({ id: 'hook-365', at: w(0, 9) - 0.05, scene: S, people: [...bros, nas], tr: 'flash', ...grade, cam: { from: [-9.0, 1.4, 4.2], to: [-9.3, 1.4, 3.6], look: [-9.9, 0.9, -2.0], fov: 40 }, dof: 0.0008,
    update: (t) => stage(t), over: (lt, d, t) => { pill('A YEAR LATER…', 540, 290, '#fff', INK, 60, eob(P(t, w(0, 9))), -0.03); stamp('$365', 540, 450, 130, '#e8700a', -0.04, (t - w(0, 14)) / 0.4); } });
  add({ id: 'hook-100k', at: w(0, 18) - 0.05, scene: S, people: [...bros, nas], tr: 'whip', ...grade, cam: { from: [14.0, 2.4, 5.0], to: [14.6, 5.0, 6.4], look: [15.0, 0.6, -3.6], look2: [15.4, 0.2, -5.0], fov: 46 }, dof: 0.0003,
    update: (t) => stage(t), over: (lt, d, t) => { pill('ANOTHER HAS', 540, 290, '#fff', INK, 60, eob(P(t, w(0, 18))), -0.03); stamp('$100,000+', 540, 450, 120, GRN, 0.03, (t - w(0, 20)) / 0.4); if (t > w(0, 24)) pill("HERE'S HOW", 540, 640, YEL, INK, 70, eob(P(t, w(0, 24))), -0.03); } });
  cue(0.1, 'whoosh', { gain: 0.5 }); cue(w(0, 0), 'pop', { gain: 0.6 }); cue(w(0, 5), 'pop', { gain: 0.6 }); cue(w(0, 14), 'slam', { gain: 0.7 }); cue(w(0, 20), 'slam', { gain: 0.9 }); cue(w(0, 24), 'pop', { gain: 0.6 });

  // ════ ONE CAMERA down the street: brother 1 → 2 → 3 → the shop → brother 3's field ════
  const RA = rail([
    { t: Ls(1), pos: [-9.4, 1.3, 3.6], look: [-10.2, 0.7, -2.2], fov: 40 },
    { t: w(1, 11), pos: [-9.6, 1.2, 2.8], look: [-10.5, 0.5, -2.1], fov: 38 },
    { t: Ls(2), pos: [-9.5, 1.7, 3.1], look: [-9.4, 1.4, -1.8], fov: 40 },
    { t: Ls(3), pos: [-9.8, 1.8, 4.9], look: [-9.9, 1.0, -2.0], fov: 42 },
    { t: w(3, 13), pos: [-9.2, 1.7, 4.1], look: [-9.7, 1.0, -2.0], fov: 40 },
    { t: Ls(4), pos: [-6.4, 1.8, 5.1], look: [-5.8, 1.0, -2.2], fov: 42 },
    { t: w(4, 12), pos: [-6.0, 1.6, 4.3], look: [-5.9, 0.6, -2.6], fov: 40 },
    { t: Ls(5), pos: [-1.6, 1.8, 5.1], look: [-1.2, 1.0, -2.2], fov: 42 },
    { t: w(5, 9), pos: [0.8, 1.8, 5.1], look: [1.6, 1.1, -1.4], fov: 42 },
    { t: w(5, 18), pos: [2.4, 1.8, 4.4], look: [3.2, 1.3, -1.4], fov: 40 },
    { t: w(6, 9), pos: [3.0, 1.7, 4.1], look: [3.3, 1.2, -1.4], fov: 40 },
    { t: w(6, 14), pos: [0.2, 3.0, 6.3], look: [-1.0, 0.4, -3.6], fov: 44 },
    { t: Ls(7), pos: [-1.0, 4.4, 6.9], look: [-1.2, 0.2, -4.0], fov: 46 },
    { t: w(7, 8), pos: [-1.2, 2.0, 4.3], look: [-1.2, 1.1, -1.8], fov: 42 },
    { t: Ls(8) - 0.05, pos: [-1.0, 1.9, 4.0], look: [-1.2, 1.1, -1.8], fov: 42 },
  ]);
  add({ id: 'street-1', at: Ls(1), scene: S, people: [...bros, nas], tr: 'whip', ...grade, cam: { fn: RA }, dof: 0.0006, shake: 0.006,
    update: (t) => { stage(t); SUN.follow(RA(t).look); },
    over: (lt, d, t) => {
      if (t < Ls(2)) { pill('THE RULES', 540, 280, '#fff', INK, 60, eob(P(t, w(1, 0))), -0.03); if (t < w(1, 11)) mathBox([['1 HEN', '#3a2a1a'], [' = ', '#e8700a'], ['1 EGG A DAY', '#3a2a1a']], 460, P(t, w(1, 4))); else mathBox([['1 EGG', '#3a2a1a'], [' = ', '#e8700a'], ['$1', '#1b8a46']], 460, P(t, w(1, 12))); }
      else if (t < Ls(3)) { mathBox([['BUY: ', '#3a2a1a'], ['$100', '#e8453c']], 300, P(t, w(2, 3)), 86); mathBox([['RENT: ', '#3a2a1a'], ['$20', '#1b8a46'], [' A YEAR', '#3a2a1a']], 490, P(t, w(2, 9)), 86); }
      else if (t < Ls(4)) { pill('BROTHER 1', 540, 270, BRO[0], '#fff', 60, eob(P(t, w(3, 0))), -0.03); if (t < w(3, 5)) mathBox([['$100', '#e8453c'], [' → ', '#3a2a1a'], ['1 HEN', '#3a2a1a']], 430, P(t, w(3, 2))); else if (t < w(3, 13)) calCard(Math.max(1, Math.round(365 * eo(P(t, w(3, 5), w(3, 12) - w(3, 5) + 0.4)))), 540, 470, P(t, w(3, 5))); else mathBox([['365', '#3a2a1a'], [' × ', '#e8453c'], ['$1', '#1b8a46'], [' = ', '#3a2a1a'], ['$365', '#1b8a46']], 430, P(t, w(3, 13))); }
      else if (t < Ls(5)) { pill('BROTHER 2', 540, 270, BRO[1], '#fff', 60, eob(P(t, w(4, 0))), -0.03); if (t < w(4, 12)) mathBox([['BUY 1?', '#e8453c'], ['  OR  ', '#3a2a1a'], ['RENT 5?', '#1b8a46']], 430, P(t, w(4, 3))); else if (t < w(4, 16)) mathBox([['$100', '#e8453c'], [' = ', '#3a2a1a'], ['5 HENS', '#1b8a46'], [' × $20', '#3a2a1a']], 430, P(t, w(4, 12))); else mathBox([['5 × 365', '#3a2a1a'], [' = ', '#e8453c'], [money(1825 * eo(P(t, w(4, 20), 0.9))), '#1b8a46']], 430, P(t, w(4, 16))); }
      else if (t < Ls(6)) { pill('BROTHER 3', 540, 270, BRO[2], '#fff', 60, eob(P(t, w(5, 0))), -0.03); if (t < w(5, 11)) pill('RENTS 5 HENS TOO', 540, 400, '#fff', INK, 50, eob(P(t, w(5, 2))), 0.02); else { pill('"PAY ME TODAY', 540, 400, '#fff', INK, 52, eob(P(t, w(5, 11))), -0.02); pill('FOR NEXT YEAR\'S EGGS"', 540, 510, '#fff', INK, 48, eob(P(t, w(5, 14))), 0.02); stamp('80¢ EACH', 540, 660, 104, '#e8700a', -0.04, (t - w(5, 22)) / 0.4); } }
      else if (t < Ls(7)) { if (t < w(6, 11)) { mathBox([['1,825 EGGS', '#3a2a1a'], [' × ', '#e8453c'], ['80¢', '#e8700a']], 280, P(t, w(6, 0))); mathBox([['= ', '#3a2a1a'], [money(1460 * eo(P(t, w(6, 4), 0.9))), '#1b8a46'], [' TODAY', '#3a2a1a']], 470, P(t, w(6, 4)), 86); } else mathBox([['$1,460 ÷ $20', '#3a2a1a'], [' = ', '#e8453c'], ['73 MORE HENS', '#1b8a46']], 300, P(t, w(6, 11))); }
      else { if (t < w(7, 5)) outText('78 HENS', 540, 330, 150, '#ffd43b', -0.03, eob(P(t, w(7, 2)))); else { pill('HE ENDS UP WITH', 540, 270, '#fff', INK, 54, eob(P(t, w(7, 5))), -0.03); stamp('≈ $26,600', 540, 430, 120, GRN, 0.03, (t - w(7, 9)) / 0.4); note("Exact: $26,645 · the shop's 1,825 eggs were already paid for", 540, 1740, 26); } } } });
  cue(Ls(1), 'whoosh', { gain: 0.5 }); cue(w(1, 0), 'pop', { gain: 0.6 }); cue(w(1, 4), 'pop', { gain: 0.6 }); cue(w(1, 9), 'pop', { gain: 0.8 }); cue(w(1, 15), 'slam', { gain: 0.7 });
  cue(w(2, 3), 'slam', { gain: 0.6 }); cue(w(2, 9), 'slam', { gain: 0.6 }); cue(w(3, 0), 'pop', { gain: 0.6 }); cue(w(3, 3), 'pop', { gain: 0.7 }); for (let i = 0; i < 8; i++) cue(w(3, 5) + i * 0.3, 'tock', { gain: 0.45 }); cue(w(3, 17), 'sparkle', { gain: 0.6, dur: 0.8 });
  cue(w(4, 0), 'pop', { gain: 0.6 }); cue(w(4, 3), 'pop', { gain: 0.6 }); for (let i = 0; i < 5; i++) cue(w(4, 12) + i * 0.1, 'pop', { gain: 0.45 }); for (let i = 0; i < 6; i++) cue(w(4, 20) + i * 0.15, 'tock', { gain: 0.45 }); cue(w(4, 24), 'sparkle', { gain: 0.6, dur: 0.8 });
  cue(w(5, 0), 'pop', { gain: 0.6 }); cue(w(5, 11), 'pop', { gain: 0.6 }); cue(w(5, 14), 'pop', { gain: 0.6 }); cue(w(5, 22), 'slam', { gain: 0.8 }); for (let i = 0; i < 6; i++) cue(w(6, 4) + i * 0.15, 'tock', { gain: 0.45 }); cue(w(6, 10), 'sparkle', { gain: 0.6, dur: 0.8 }); for (let i = 0; i < 8; i++) cue(w(6, 12) + i * 0.13, 'pop', { gain: 0.35 });
  cue(w(7, 2), 'pop', { gain: 0.7 }); cue(w(7, 9), 'slam', { gain: 0.9 }); cue(w(7, 12), 'sparkle', { gain: 0.6, dur: 1 });

  // ════ brother 4: field → bank → field (one camera, after a whip down the street) ════
  const RB = rail([
    { t: Ls(8), pos: [13.6, 1.9, 4.9], look: [13.6, 1.1, -1.4], fov: 42 },
    { t: w(8, 6), pos: [11.2, 1.9, 4.9], look: [10.4, 1.2, -1.2], fov: 42 },
    { t: w(8, 12), pos: [9.4, 2.0, 4.7], look: [9.0, 1.7, -1.6], fov: 42 },
    { t: w(8, 17), pos: [11.8, 3.0, 6.1], look: [13.2, 0.6, -3.0], fov: 44 },
    { t: Ls(9), pos: [14.2, 4.6, 7.1], look: [15.2, 0.3, -4.6], fov: 48 },
    { t: w(9, 10), pos: [15.2, 5.6, 7.9], look: [16.0, 0.2, -5.2], fov: 50 },
    { t: Ls(10), pos: [15.4, 3.4, 6.3], look: [15.4, 0.4, -3.4], fov: 46 },
    { t: w(10, 8), pos: [13.6, 1.9, 5.1], look: [13.4, 1.1, -0.6], fov: 42 },
    { t: Ls(11) - 0.05, pos: [13.4, 1.8, 4.5], look: [13.3, 1.15, -0.4], fov: 40 },
  ]);
  add({ id: 'street-2', at: Ls(8), scene: S, people: [...bros, nas], tr: 'whip', ...grade, cam: { fn: RB }, dof: 0.0006, shake: 0.006,
    update: (t) => { stage(t); SUN.follow(RB(t).look); },
    over: (lt, d, t) => {
      if (t < Ls(9)) { pill('BROTHER 4', 540, 270, BRO[3], '#fff', 60, eob(P(t, w(8, 0))), -0.03); if (t < w(8, 15)) { if (t < w(8, 6)) pill('DOES ALL OF THAT…', 540, 400, '#fff', INK, 50, eob(P(t, w(8, 2))), 0.02); else stamp('BORROWS $5,000', 540, 420, 100, '#2f78e8', -0.03, (t - w(8, 8)) / 0.4); } else mathBox([['$5,000 ÷ $20', '#3a2a1a'], [' = ', '#e8453c'], ['250 MORE HENS', '#1b8a46']], 420, P(t, w(8, 15))); }
      else if (t < Ls(10)) { if (t < w(9, 7)) { mathBox([['PAY BACK ', '#3a2a1a'], ['$5,000 + 10%', '#e8453c']], 270, P(t, w(9, 1))); mathBox([['= ', '#3a2a1a'], ['$5,500', '#e8453c']], 460, P(t, w(9, 5)), 86); } else { pill('STILL ENDS UP WITH', 540, 270, '#fff', INK, 52, eob(P(t, w(9, 8))), -0.03); stamp('≈ $112,000', 540, 430, 120, GRN, -0.03, (t - w(9, 12)) / 0.4); note('Exact: $112,395 · story numbers, feed and other costs ignored', 540, 1740, 26); } }
      else { if (t < w(10, 10)) { pill('BUT IF THE HENS', 540, 270, '#fff', INK, 60, eob(P(t, w(10, 0))), -0.03); stamp('GET SICK…', 540, 420, 110, '#7a1020', 0.03, (t - w(10, 4)) / 0.4); } else if (t < w(10, 17)) { pill('THEY STILL OWE', 540, 260, '#fff', INK, 56, eob(P(t, w(10, 10))), -0.03); mathBox([['SHOP: ', '#3a2a1a'], ['1,825 EGGS', '#e8453c']], 420, P(t, w(10, 13)), 76); mathBox([['BANK: ', '#3a2a1a'], ['$5,500', '#e8453c']], 590, P(t, w(10, 16) - 0.2), 76); } else { stamp('BIGGER PLANS', 540, 300, 100, GRN, -0.04, (t - w(10, 17)) / 0.4); stamp('BIGGER RISKS', 540, 480, 100, '#e8453c', 0.04, (t - w(10, 19)) / 0.4); } } } });
  cue(Ls(8), 'whoosh', { gain: 0.6 }); cue(w(8, 0), 'pop', { gain: 0.6 }); cue(w(8, 8), 'slam', { gain: 0.9 }); cue(w(8, 15), 'whoosh', { gain: 0.5 }); for (let i = 0; i < 10; i++) cue(w(8, 16) + i * 0.12, 'pop', { gain: 0.35 });
  cue(w(9, 1), 'pop', { gain: 0.6 }); cue(w(9, 5), 'thud', { gain: 0.6 }); cue(w(9, 12), 'slam', { gain: 1.0 }); cue(w(9, 16), 'sparkle', { gain: 0.7, dur: 1.2 }); cue(w(10, 4), 'thud', { gain: 0.9 }); cue(w(10, 13), 'pop', { gain: 0.6 }); cue(w(10, 16), 'pop', { gain: 0.6 }); cue(w(10, 17), 'slam', { gain: 0.7 }); cue(w(10, 19), 'slam', { gain: 0.9 });
  // footsteps while brothers 3 and 4 walk
  [[w(5, 6), 1.6], [w(6, 10), 1.5], [w(8, 3), 2.0], [w(8, 15), 2.0]].forEach(([t0, d]) => { for (let s = 0.1; s < d; s += 0.35) cue(t0 + s, 'tock', { gain: 0.22 }); });

  // ════ FINALE: the line-up, then the camera cranes up over the whole village ════
  const RC = rail([{ t: FIN, pos: [14.93, 1.6, 7.0], look: [14.93, 1.05, 0.2], fov: 44 }, { t: w(11, 7), pos: [14.93, 1.7, 6.6], look: [14.93, 1.05, 0.2], fov: 44 }, { t: Le(11) + 0.4, pos: [14.9, 2.4, 6.5], look: [14.9, 1.0, -0.6], fov: 46 }, { t: Le(11) + 3.4, pos: [13.0, 7.2, 10.5], look: [10.0, 0.4, -4.0], fov: 52 }]);
  const RES = ['$365', '$1,825', '≈$26.6K', '≈$112K'], CUT = ['BUYS', 'RENTS', 'PRE-SELLS', 'BORROWS'], XS = [14.0, 14.62, 15.24, 15.86];
  add({ id: 'finale', at: FIN, scene: S, people: [...bros, nas], tr: 'flash', ...grade, cam: { fn: RC }, dof: 0.0004, shake: 0.005,
    update: (t) => { stage(t); SUN.follow(RC(t).look); },
    over: (lt, d, t) => { if (t > Le(11) + 0.3) return; if (t < w(11, 7)) pill('SAME $100', 540, 250, YEL, INK, 64, eob(P(t, w(11, 0))), -0.03); else stamp('WHICH BROTHER ARE YOU?', 540, 270, 70, '#ff5a3c', 0.02, (t - w(11, 7)) / 0.4);
      XS.forEach((x, i) => { const [sx, sy] = scr(x, 1.95, 0.3); pill(CUT[i], sx, sy - 40, BRO[i], '#fff', 28, eob(P(t, w(11, 4) + i * 0.12)), 0); const [rx, ry] = scr(x, 0, 0.3); pill(RES[i], rx, ry + 50, '#fff', INK, 32, eob(P(t, w(11, 5) + i * 0.12)), 0); }); note('A simple teaching story, not financial advice', 540, 1740, 26); } });
  cue(FIN, 'whoosh', { gain: 0.5 }); cue(w(11, 0), 'pop', { gain: 0.6 }); for (let i = 0; i < 4; i++) cue(w(11, 4) + i * 0.12, 'pop', { gain: 0.5 }); cue(w(11, 7), 'slam', { gain: 0.8 }); [11, 12, 13, 15].forEach((k) => cue(w(11, k), 'pop', { gain: 0.6 })); cue(Le(11), 'sparkle', { gain: 0.6, dur: 1.4 });

  console.log('ink outlines on', nE, 'meshes');
  D.S.sort((a, b) => a.at - b.at); return { shots: D.S, cues: CUES };
}
