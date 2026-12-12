// "FOUR BROTHERS, SAME $100" (the egg story, retold with simple checked numbers). Brothers = Leo and his look-alike brothers (numbered shirts),
// Nastya = the egg shop and the bank. Look: a sunny cream-sky farm like the reference, big top-of-screen maths boxes, one idea per shot.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eob, rnd } from './core/lib.js';
import { L, Le, lineWords } from './core/timing.js';
import { camera } from './core/engine.js';
import { INK, YEL, GRN, RED, loadViews, bx, cy, sp, canvasPlane, lights, tree, LEO, NASTYA, person, act, pill, outText, stamp, director } from './kit.js';

const Wn = (line, n) => { const w = lineWords(line)[n]; return w ? w.s : L(line) + n * 0.3; };
export async function loadAssets() { loadViews(['day']); }
const note = (txt, x, y, size = 28) => { ctx.save(); ctx.font = `800 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.strokeText(txt, x, y); ctx.fillStyle = '#fff'; ctx.fillText(txt, x, y); ctx.restore(); };
const money = (n) => '$' + Math.round(n).toLocaleString('en-US');
const rr = (g, x, y, w, h, r, fill, stroke, lw = 8) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
const P = (t, t0, d = 0.3) => clamp((t - t0) / d);

// big maths box at the top (the reference's "365 × 1" card): segs = [[text, colour], ...]
function mathBox(segs, y, p, size = 84, rot = 0) { if (p <= 0) return; const s = eob(clamp(p)); ctx.save(); ctx.font = `900 ${size}px Inter`; const wd = segs.reduce((a, [t]) => a + ctx.measureText(t).width, 0), fit = Math.min(1, 900 / (wd + 90)); ctx.translate(540, y); ctx.rotate(rot); ctx.scale(s * fit, s * fit);
  const W = wd + 90, H = size * 1.7; ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.roundRect(-W / 2 + 8, -H / 2 + 12, W, H, 30); ctx.fill(); ctx.fillStyle = '#fffdf6'; ctx.beginPath(); ctx.roundRect(-W / 2, -H / 2, W, H, 30); ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = '#3a2a1a'; ctx.stroke();
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; let x = -wd / 2; for (const [t, c] of segs) { ctx.fillStyle = c || '#3a2a1a'; ctx.fillText(t, x, 4); x += ctx.measureText(t).width; } ctx.restore(); }
function calCard(day, x, y, p) { if (p <= 0) return; const s = eob(clamp(p)); ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.roundRect(-104, -112, 220, 240, 22); ctx.fill(); ctx.fillStyle = '#fffdf6'; ctx.beginPath(); ctx.roundRect(-110, -120, 220, 240, 22); ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = '#3a2a1a'; ctx.stroke();
  ctx.fillStyle = '#e8453c'; ctx.beginPath(); ctx.roundRect(-106, -116, 212, 70, [18, 18, 0, 0]); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '900 44px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('DAY', 0, -80); ctx.fillStyle = '#3a2a1a'; ctx.font = '900 96px Inter'; ctx.fillText(String(day), 0, 30); ctx.restore(); }

// ── sets ──
function farm(E) { const S = new THREE.Scene(); S.background = new THREE.Color('#fff3d6'); S.environment = E.envMap; S.environmentIntensity = 0.3;
  const wall = canvasPlane(40, 16, 60); wall.position.set(0, 7, -12); S.add(wall);
  wall.draw((g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#fff8e6'); gr.addColorStop(0.7, '#ffe6b0'); gr.addColorStop(1, '#ffd98f'); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = '#ffd34d'; g.beginPath(); g.arc(W * 0.72, H * 0.3, H * 0.09, 0, 7); g.fill();
    g.fillStyle = '#ffffff'; [[0.2, 0.2], [0.45, 0.14], [0.85, 0.2]].forEach(([cx, cy2]) => { for (const [dx, r] of [[-0.03, 0.035], [0, 0.05], [0.035, 0.035]]) { g.beginPath(); g.arc(W * (cx + dx), H * cy2, H * r, 0, 7); g.fill(); } });
    for (const [y, c, a] of [[0.72, '#a9d97a', 0.05], [0.8, '#8fcf62', 0.07]]) { g.fillStyle = c; g.beginPath(); g.moveTo(0, H); for (let x = 0; x <= W; x += 8) g.lineTo(x, H * y - Math.sin(x / W * 9 + y * 10) * H * a); g.lineTo(W, H); g.fill(); } });
  bx(60, 0.05, 40, '#7cc957', 0, 0, -6, S); for (let i = -6; i <= 6; i++) { bx(0.1, 0.8, 0.1, '#c99a66', i * 0.9, 0.4, -6.5, S); } bx(11.8, 0.08, 0.06, '#c99a66', 0, 0.62, -6.48, S); bx(11.8, 0.08, 0.06, '#c99a66', 0, 0.3, -6.48, S);
  const barn = new THREE.Group(); bx(2.2, 1.6, 1.6, '#e8453c', 0, 0.8, 0, barn); const roof = cy(1.3, 1.3, 2.3, '#7a3a2a', 0, 1.6, 0, barn, 3); roof.rotation.z = Math.PI / 2; roof.rotation.y = Math.PI / 2; roof.scale.set(1, 1, 0.7); bx(0.7, 1.0, 0.05, '#ffffff', 0, 0.5, 0.81, barn); barn.position.set(4.3, 0, -8.5); S.add(barn);
  [[-4.6, -8, 1.2], [-6.5, -10, 1.5], [6.8, -10, 1.3]].forEach(([x, z, s]) => { const t = tree(s); t.position.set(x, 0, z); S.add(t); });
  lights(S, { keyI: 2.2, keyPos: [2, 7, 5], hemi: 1.7, sky: '#fffaf0', ground: '#d8f0c0' }); return S; }
function studio(E, c1, c2, floor) { const S = new THREE.Scene(); S.background = new THREE.Color(c2); S.environment = E.envMap; S.environmentIntensity = 0.35; bx(40, 0.05, 40, floor, 0, 0, -3, S);
  const wall = canvasPlane(26, 14, 70); wall.position.set(0, 6, -5.1); S.add(wall); wall.draw((g, W, H) => { const gr = g.createRadialGradient(W * 0.5, H * 0.62, H * 0.05, W * 0.5, H * 0.62, H * 0.95); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,0.12)'; for (let y = 0; y < H; y += 46) for (let x = ((y / 46) % 2) * 23; x < W; x += 46) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } });
  lights(S, { keyI: 2.1, keyPos: [1.5, 6, 5], hemi: 1.6, sky: '#ffffff', ground: '#ffe9d0' }); return S; }
function sign(S, w, h, x, y, z, draw) { const p = canvasPlane(w, h, 320); p.position.set(x, y, z); p.draw(draw); S.add(p); return p; }

// ── hens: instanced, so a flock of 330 is as cheap as one ──
const PARTS = (body) => [[new THREE.SphereGeometry(1, 18, 14), body, [0, 0.25, 0], [0.26, 0.21, 0.2], [0, 0, 0]], [new THREE.SphereGeometry(1, 12, 10), body, [-0.22, 0.37, 0], [0.09, 0.15, 0.08], [0, 0, 0.5]], [new THREE.SphereGeometry(1, 14, 12), body, [0.2, 0.46, 0], [0.11, 0.11, 0.11], [0, 0, 0]],
  [new THREE.SphereGeometry(1, 10, 8), '#e8453c', [0.19, 0.58, 0], [0.075, 0.06, 0.03], [0, 0, 0]], [new THREE.SphereGeometry(1, 8, 8), '#e8453c', [0.285, 0.39, 0], [0.025, 0.04, 0.02], [0, 0, 0]], [new THREE.ConeGeometry(0.035, 0.09, 10), '#ffa31a', [0.33, 0.46, 0], [1, 1, 1], [0, 0, -Math.PI / 2]],
  [new THREE.SphereGeometry(0.018, 8, 6), '#111111', [0.27, 0.49, 0.075], [1, 1, 1], [0, 0, 0]], [new THREE.SphereGeometry(0.018, 8, 6), '#111111', [0.27, 0.49, -0.075], [1, 1, 1], [0, 0, 0]],
  [new THREE.CylinderGeometry(0.013, 0.013, 0.13, 6), '#ffa31a', [0.03, 0.06, 0.06], [1, 1, 1], [0, 0, 0]], [new THREE.CylinderGeometry(0.013, 0.013, 0.13, 6), '#ffa31a', [0.03, 0.06, -0.06], [1, 1, 1], [0, 0, 0]],
  [new THREE.SphereGeometry(1, 10, 8), '#ece6da', [-0.02, 0.28, 0.19], [0.15, 0.1, 0.03], [0, 0, 0.2]], [new THREE.SphereGeometry(1, 10, 8), '#ece6da', [-0.02, 0.28, -0.19], [0.15, 0.1, 0.03], [0, 0, 0.2]]];
function flock(S, max, spots, { body = '#ffffff', size = 1.6, lying = false } = {}) {
  const local = PARTS(body).map(([geo, col, p, s, r]) => { const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.75 })); const im = new THREE.InstancedMesh(geo, m.material, max); im.castShadow = true; im.frustumCulled = false; S.add(im);
    return { im, M: new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(...r)), new THREE.Vector3(...s)) }; });
  const O = new THREE.Object3D(), M = new THREE.Matrix4();
  const F = { n: max, set(n, t = 0, pop = null) { n = Math.min(max, Math.max(0, Math.round(n))); for (const { im, M: pm } of local) { for (let i = 0; i < n; i++) { const [x, z] = spots[i], k = pop ? pop(i) : 1, bob = lying ? 0 : Math.abs(Math.sin(t * 7 + i * 1.7)) * 0.03 * size;
      O.position.set(x, bob, z); O.rotation.set(lying ? Math.PI / 2 : 0, (rnd(i + 5) > 0.5 ? 0 : Math.PI) + (rnd(i + 9) - 0.5) * 0.7, 0); O.scale.setScalar(size * k * (0.9 + rnd(i + 2) * 0.2)); O.updateMatrix(); M.multiplyMatrices(O.matrix, pm); im.setMatrixAt(i, M); }
      im.count = n; im.instanceMatrix.needsUpdate = true; } return F; } };
  return F; }
// fill spots outward from a centre so a growing flock spreads naturally
function spotsAround(cx, cz, n, gap, box) { const out = []; for (let i = -40; i <= 40; i++) for (let j = -40; j <= 40; j++) { const x = cx + i * gap + (rnd(i * 91 + j) - 0.5) * gap * 0.5, z = cz + j * gap * 0.8 + (rnd(i + j * 57) - 0.5) * gap * 0.4; if (x > box[0] && x < box[1] && z > box[2] && z < box[3]) out.push([x, z]); }
  return out.sort((a, b) => Math.hypot(a[0] - cx, (a[1] - cz) * 1.3) - Math.hypot(b[0] - cx, (b[1] - cz) * 1.3)).slice(0, n); }
function eggs(S, max, cx, cz, y0 = 0) { const im = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 12), new THREE.MeshStandardMaterial({ color: '#fff1d6', roughness: 0.5 }), max); im.castShadow = true; im.frustumCulled = false; S.add(im);
  const O = new THREE.Object3D(); for (let i = 0; i < max; i++) { const layer = Math.floor(i / 9), a = i * 2.4, r = 0.12 * Math.sqrt(i % 9) * (1 - layer * 0.12); O.position.set(cx + Math.cos(a) * r, y0 + 0.3 + layer * 0.07, cz + Math.sin(a) * r); O.rotation.set(rnd(i) * 2, rnd(i + 1) * 3, 0); O.scale.set(0.055, 0.075, 0.055); O.updateMatrix(); im.setMatrixAt(i, O.matrix); }
  const basket = cy(0.42, 0.3, 0.34, '#b9824a', cx, y0 + 0.17, cz, S, 20); return { set(n) { im.count = Math.min(max, Math.round(n)); im.visible = basket.visible = true; }, hide() { im.visible = basket.visible = false; } }; }

export function buildShots(E) {
  const D = director(E, camera), add = D.add, CUES = [], cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const Ls = (i) => L(i) - 0.03, w = Wn; const V = new THREE.Vector3(), scr = (x, y, z) => { V.set(x, y, z).project(D.cam); return [(V.x + 1) * 540, (1 - V.y) * 960]; };
  const BRO = ['#2f9bff', '#22c55e', '#ff8a1f', '#e8453c'], CUT = ['BUYS', 'RENTS', 'PRE-SELLS', 'BORROWS'];

  // ── farm ──
  const FA = farm(E); const bros = BRO.map((c, i) => person({ ...LEO, shirt: c, num: i + 1 })); bros.forEach((b) => FA.add(b.group));
  const big = flock(FA, 330, spotsAround(0.6, -3.6, 330, 0.44, [-4.4, 5.4, -8.2, -1.4]), { size: 1.1 });
  const hero = flock(FA, 1, [[0.55, -1.3]], { size: 2.2 }); const basket = eggs(FA, 60, -0.35, -1.0);
  const near = flock(FA, 5, [[0.75, -1.5], [1.35, -1.9], [0.45, -2.2], [1.85, -1.4], [1.1, -2.6]]);
  const eggMesh = sp(0.06, '#fff1d6', 0, 0, 0, FA); eggMesh.scale.set(1, 1.3, 1);
  const farmReset = () => { bros.forEach((b) => (b.group.visible = false)); big.set(0); hero.set(0); near.set(0); basket.hide(); eggMesh.visible = false; };
  const bro = (i, x, z, t, plan, o) => { const b = bros[i]; b.group.visible = true; b.at(x, 0, z); act(b, t, plan, i * 0.7, o); return b; };

  // ── egg shop (yellow) ──
  const SH = studio(E, '#ffe27a', '#f4a30a', '#d98a00'); bx(2.6, 0.62, 0.8, '#b9824a', 0.9, 0.31, -1.9, SH); bx(2.7, 0.08, 0.9, '#8a5a30', 0.9, 0.64, -1.9, SH);
  sign(SH, 2.0, 0.66, 0.9, 2.3, -3.2, (g, W, H) => { rr(g, 6, 6, W - 12, H - 12, 30, '#ffffff', '#3a2a1a', 12); g.fillStyle = '#e8700a'; g.font = `900 ${H * 0.5}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('EGG SHOP', W / 2, H * 0.54); });
  const shopEggs = eggs(SH, 40, 1.6, -1.9, 0.5); const nasS = person({ ...NASTYA, hat: 'none' }, 1.62), b3S = person({ ...LEO, shirt: BRO[2], num: 3 }); SH.add(nasS.group, b3S.group);
  // ── bank (blue) ──
  const BK = studio(E, '#6aa5ff', '#17399e', '#122d7d');
  sign(BK, 3.4, 2.6, 0, 2.2, -3.2, (g, W, H) => { g.fillStyle = '#f4efe2'; g.beginPath(); g.moveTo(W * 0.06, H * 0.3); g.lineTo(W / 2, H * 0.04); g.lineTo(W * 0.94, H * 0.3); g.closePath(); g.fill(); g.fillRect(W * 0.08, H * 0.3, W * 0.84, H * 0.08); g.fillRect(W * 0.06, H * 0.9, W * 0.88, H * 0.08);
    for (let i = 0; i < 5; i++) g.fillRect(W * (0.13 + i * 0.165), H * 0.4, W * 0.07, H * 0.48); g.fillStyle = '#17399e'; g.font = `900 ${H * 0.11}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BANK', W / 2, H * 0.22); });
  const nasB = person({ ...NASTYA, hat: 'none' }, 1.62), b4B = person({ ...LEO, shirt: BRO[3], num: 4 }); BK.add(nasB.group, b4B.group);
  // ── risk (red) ──
  const RK = studio(E, '#ff8a7a', '#8a1020', '#6e0c1a'); const sick = flock(RK, 24, spotsAround(0.2, -2.6, 24, 0.5, [-2.4, 2.8, -4, -1.4]), { body: '#dfe3d2', lying: true });
  const b3R = person({ ...LEO, shirt: BRO[2], num: 3 }), b4R = person({ ...LEO, shirt: BRO[3], num: 4 }); RK.add(b3R.group, b4R.group);

  // ════ L0 · "Four brothers each get the same $100. A year later, one has $365. Another has over $100,000. Here's how." ════
  add({ id: 'hook-four', at: 0, scene: FA, people: bros, tr: 'cut', cam: { from: [0, 1.5, 7.2], to: [0, 1.5, 6.2], look: [0, 1.3, -1.4], fov: 44 }, dof: 0.0004,
    update: (t) => { farmReset(); [-1.2, -0.4, 0.4, 1.2].forEach((x, i) => bro(i, x, -1.3, t, [{ t: 0, pose: 'standing', expr: 'happy' }, { t: w(0, 5) + i * 0.08, pose: 'thumbsUp', expr: 'grin', extra: ['cash'] }])); },
    over: (lt, d, t) => { pill('4 BROTHERS', 540, 290, '#fff', INK, 64, eob(P(t, w(0, 0))), -0.03); pill('SAME $100 EACH', 540, 430, YEL, INK, 64, eob(P(t, w(0, 5))), 0.03); } });
  add({ id: 'hook-365', at: w(0, 9) - 0.05, scene: FA, people: bros, tr: 'flash', cam: { from: [-1.4, 1.3, 4.4], to: [-1.0, 1.3, 3.8], look: [-0.4, 1.0, -1.3], fov: 40 }, dof: 0.0008,
    update: (t) => { farmReset(); bro(0, -0.9, -1.2, t, [{ t: 0, pose: 'shrug', expr: 'bored' }]); hero.set(1, t); },
    over: (lt, d, t) => { pill('A YEAR LATER…', 540, 290, '#fff', INK, 60, eob(P(t, w(0, 9))), -0.03); stamp('$365', 540, 450, 130, '#e8700a', -0.04, (t - w(0, 14)) / 0.4); } });
  add({ id: 'hook-100k', at: w(0, 18) - 0.05, scene: FA, people: bros, tr: 'whip', cam: { from: [1.6, 2.6, 6.4], to: [0.8, 2.3, 5.4], look: [0.4, 0.7, -3.0], fov: 46 }, dof: 0.0004,
    update: (t) => { farmReset(); bro(3, -0.9, -1.2, t, [{ t: 0, pose: 'jumping', expr: 'grin', extra: ['cash'] }], { hop: true }); big.set(330, t); },
    over: (lt, d, t) => { pill('ANOTHER HAS', 540, 290, '#fff', INK, 60, eob(P(t, w(0, 18))), -0.03); stamp('$100,000+', 540, 450, 120, GRN, 0.03, (t - w(0, 20)) / 0.4); } });
  add({ id: 'hook-how', at: w(0, 24) - 0.05, scene: FA, people: bros, tr: 'cut', cam: { from: [0.4, 1.6, 4.6], to: [0.1, 1.6, 4.0], look: [0, 1.4, -1.3], fov: 42 }, dof: 0.0007,
    update: (t) => { farmReset(); [-1.2, -0.4, 0.4, 1.2].forEach((x, i) => bro(i, x, -1.3, t, [{ t: 0, pose: 'thinking', expr: 'thinking' }])); },
    over: (lt, d, t) => { pill("HERE'S HOW", 540, 330, YEL, INK, 76, eob(P(t, w(0, 24))), -0.03); } });
  cue(0.1, 'whoosh', { gain: 0.5 }); cue(w(0, 0), 'pop', { gain: 0.6 }); cue(w(0, 5), 'pop', { gain: 0.6 }); cue(w(0, 14), 'slam', { gain: 0.7 }); cue(w(0, 20), 'slam', { gain: 0.9 }); cue(w(0, 24), 'pop', { gain: 0.6 });

  // ════ L1 · "The rules are simple. One hen lays one egg a day. Each egg sells for one dollar." ════
  add({ id: 'rules-hen', at: Ls(1), scene: FA, people: [], tr: 'whip', cam: { from: [0.3, 0.9, 3.4], to: [0.45, 0.9, 2.8], look: [0.45, 0.6, -1.3], fov: 38 }, dof: 0.001,
    update: (t) => { farmReset(); hero.set(1, t); const k = P(t, w(1, 8), 0.5); eggMesh.visible = k > 0; eggMesh.position.set(0.25 - k * 0.25, 0.35 - eo(k) * 0.28 + Math.sin(k * Math.PI) * 0.15, -1.1); },
    over: (lt, d, t) => { pill('THE RULES', 540, 280, '#fff', INK, 60, eob(P(t, w(1, 0))), -0.03); mathBox([['1 HEN', '#3a2a1a'], [' = ', '#e8700a'], ['1 EGG A DAY', '#3a2a1a']], 470, P(t, w(1, 4))); } });
  add({ id: 'rules-dollar', at: w(1, 11) - 0.05, scene: FA, people: [], tr: 'cut', cam: { from: [-0.6, 1.2, 2.6], to: [-0.4, 1.1, 2.2], look: [-0.35, 0.3, -1.0], fov: 38 }, dof: 0.001,
    update: (t) => { farmReset(); hero.set(1, t); basket.set(24); },
    over: (lt, d, t) => { mathBox([['1 EGG', '#3a2a1a'], [' = ', '#e8700a'], ['$1', '#1b8a46']], 330, P(t, w(1, 12))); } });
  cue(Ls(1), 'whoosh', { gain: 0.5 }); cue(w(1, 0), 'pop', { gain: 0.6 }); cue(w(1, 4), 'pop', { gain: 0.6 }); cue(w(1, 9), 'pop', { gain: 0.8 }); cue(w(1, 15), 'slam', { gain: 0.7 });

  // ════ L2 · "A hen costs $100 to buy, or $20 a year to rent." ════
  add({ id: 'price', at: Ls(2), scene: FA, people: [], tr: 'whip', cam: { from: [1.1, 1.1, 3.6], to: [0.8, 1.0, 3.0], look: [0.55, 0.6, -1.3], fov: 40 }, dof: 0.0009,
    update: (t) => { farmReset(); hero.set(1, t); },
    over: (lt, d, t) => { mathBox([['BUY: ', '#3a2a1a'], ['$100', '#e8453c']], 300, P(t, w(2, 3)), 90, -0.03); mathBox([['RENT: ', '#3a2a1a'], ['$20', '#1b8a46'], [' A YEAR', '#3a2a1a']], 500, P(t, w(2, 9)), 90, 0.03); } });
  cue(Ls(2), 'whoosh', { gain: 0.5 }); cue(w(2, 3), 'slam', { gain: 0.6 }); cue(w(2, 9), 'slam', { gain: 0.6 });

  // ════ L3 · "Brother one buys one hen. One egg a day, for a whole year. He ends up with $365." ════
  add({ id: 'b1-intro', at: Ls(3), scene: FA, people: bros, tr: 'whip', cam: { from: [-0.6, 1.5, 5.0], to: [-0.3, 1.5, 4.2], look: [0, 1.2, -1.3], fov: 42 }, dof: 0.0007,
    update: (t) => { farmReset(); bro(0, -0.7, -1.2, t, [{ t: 0, pose: 'wave', expr: 'happy', extra: ['cash'] }, { t: w(3, 2), pose: 'pointing', expr: 'happy' }]); hero.set(P(t, w(3, 3), 0.01), t, () => eob(P(t, w(3, 3), 0.35))); },
    over: (lt, d, t) => { pill('BROTHER 1', 540, 280, BRO[0], '#fff', 64, eob(P(t, w(3, 0))), -0.03); mathBox([['$100', '#e8453c'], [' → ', '#3a2a1a'], ['1 HEN', '#3a2a1a']], 450, P(t, w(3, 2))); } });
  add({ id: 'b1-year', at: w(3, 5) - 0.05, scene: FA, people: bros, tr: 'cut', cam: { from: [0.6, 1.0, 3.4], to: [0.3, 1.0, 2.9], look: [0.1, 0.5, -1.2], fov: 40 }, dof: 0.0009,
    update: (t) => { farmReset(); hero.set(1, t); bro(0, -1.2, -1.4, t, [{ t: 0, pose: 'standing', expr: 'happy' }]); basket.set(60 * P(t, w(3, 5), w(3, 12) - w(3, 5) + 0.4)); },
    over: (lt, d, t) => { const k = P(t, w(3, 5), w(3, 12) - w(3, 5) + 0.4); calCard(Math.max(1, Math.round(365 * eo(k))), 540, 380, P(t, w(3, 5))); } });
  add({ id: 'b1-result', at: w(3, 13) - 0.05, scene: FA, people: bros, tr: 'flash', cam: { from: [-0.4, 1.4, 4.0], to: [-0.2, 1.45, 3.4], look: [-0.2, 1.2, -1.2], fov: 40 }, dof: 0.0009,
    update: (t) => { farmReset(); hero.set(1, t); basket.set(60); bro(0, -0.55, -1.2, t, [{ t: 0, pose: 'thumbsUp', expr: 'smirk' }]); },
    over: (lt, d, t) => { mathBox([['365', '#3a2a1a'], [' × ', '#e8453c'], ['$1', '#1b8a46'], [' = ', '#3a2a1a'], ['$365', '#1b8a46']], 300, P(t, w(3, 13))); } });
  cue(Ls(3), 'whoosh', { gain: 0.5 }); cue(w(3, 0), 'pop', { gain: 0.6 }); cue(w(3, 3), 'pop', { gain: 0.8 }); for (let i = 0; i < 8; i++) cue(w(3, 5) + i * 0.3, 'tock', { gain: 0.45 }); cue(w(3, 17), 'sparkle', { gain: 0.6, dur: 0.8 });

  // ════ L4 · "Brother two thinks: why buy one hen, when I can rent five? Five eggs a day. He ends up with $1,825." ════
  add({ id: 'b2-think', at: Ls(4), scene: FA, people: bros, tr: 'whip', cam: { from: [0.8, 1.5, 4.6], to: [0.4, 1.5, 3.9], look: [0.1, 1.3, -1.3], fov: 40 }, dof: 0.0008,
    update: (t) => { farmReset(); bro(1, -0.4, -1.2, t, [{ t: 0, pose: 'thinking', expr: 'thinking' }, { t: w(4, 10), pose: 'pointing', expr: 'smug' }]); },
    over: (lt, d, t) => { pill('BROTHER 2', 540, 280, BRO[1], '#fff', 64, eob(P(t, w(4, 0))), -0.03); mathBox([['BUY 1?', '#e8453c'], ['   OR   ', '#3a2a1a'], ['RENT 5?', '#1b8a46']], 450, P(t, w(4, 3))); } });
  add({ id: 'b2-five', at: w(4, 12) - 0.05, scene: FA, people: bros, tr: 'cut', cam: { from: [-0.5, 1.3, 4.6], to: [-0.2, 1.3, 4.0], look: [0.4, 0.9, -1.6], fov: 42 }, dof: 0.0007,
    update: (t) => { farmReset(); bro(1, -0.6, -1.2, t, [{ t: 0, pose: 'jumping', expr: 'grin' }], { hop: true }); near.set(5, t, (i) => eob(P(t, w(4, 12) + i * 0.1, 0.3))); },
    over: (lt, d, t) => { mathBox([['$100', '#e8453c'], [' = ', '#3a2a1a'], ['5 HENS', '#1b8a46'], [' × $20', '#3a2a1a']], 300, P(t, w(4, 12) - 0.05)); } });
  add({ id: 'b2-result', at: w(4, 16) - 0.05, scene: FA, people: bros, tr: 'flash', cam: { from: [0.6, 1.4, 4.2], to: [0.3, 1.4, 3.6], look: [0.3, 1.1, -1.6], fov: 42 }, dof: 0.0008,
    update: (t) => { farmReset(); near.set(5, t); basket.set(60); bro(1, -0.9, -1.2, t, [{ t: 0, pose: 'thumbsUp', expr: 'grin' }]); },
    over: (lt, d, t) => { mathBox([['5 × 365', '#3a2a1a'], [' = ', '#e8453c'], [money(1825 * eo(P(t, w(4, 20), 0.9))), '#1b8a46']], 300, P(t, w(4, 16))); } });
  cue(Ls(4), 'whoosh', { gain: 0.5 }); cue(w(4, 0), 'pop', { gain: 0.6 }); cue(w(4, 3), 'pop', { gain: 0.6 }); for (let i = 0; i < 5; i++) cue(w(4, 12) + i * 0.1, 'pop', { gain: 0.45 }); for (let i = 0; i < 6; i++) cue(w(4, 20) + i * 0.15, 'tock', { gain: 0.45 }); cue(w(4, 24), 'sparkle', { gain: 0.6, dur: 0.8 });

  // ════ L5 · "Brother three rents five hens too. Then he tells the shop: pay me today for next year's eggs, and you get them for 80 cents each." ════
  add({ id: 'b3-intro', at: Ls(5), scene: FA, people: bros, tr: 'whip', cam: { from: [-0.4, 1.4, 4.6], to: [-0.1, 1.4, 4.0], look: [0.4, 1.0, -1.6], fov: 42 }, dof: 0.0007,
    update: (t) => { farmReset(); near.set(5, t); bro(2, -0.6, -1.2, t, [{ t: 0, pose: 'wave', expr: 'happy' }]); },
    over: (lt, d, t) => { pill('BROTHER 3', 540, 280, BRO[2], '#fff', 64, eob(P(t, w(5, 0))), -0.03); pill('RENTS 5 HENS TOO', 540, 420, '#fff', INK, 54, eob(P(t, w(5, 2))), 0.03); } });
  const shopPeople = (t, nasPlan, broPlan) => { nasS.group.visible = b3S.group.visible = true; nasS.at(1.2, 0, -2.5); b3S.at(-0.8, 0, -1.4); act(nasS, t, nasPlan, 1.2, { flip: true }); act(b3S, t, broPlan, 0.3); shopEggs.set(40); };
  add({ id: 'b3-shop', at: w(5, 6) - 0.05, scene: SH, people: [nasS, b3S], tr: 'cut', cam: { from: [0.6, 1.7, 5.4], to: [0.3, 1.7, 4.6], look: [0.2, 1.6, -2.0], fov: 44 }, dof: 0.0006,
    update: (t) => { shopPeople(t, [{ t: 0, pose: 'standing', expr: 'happy' }, { t: w(5, 23), pose: 'thumbsUp', expr: 'grin' }], [{ t: 0, pose: 'pointing', expr: 'smug' }]); },
    over: (lt, d, t) => { pill('"PAY ME TODAY', 540, 260, '#fff', INK, 56, eob(P(t, w(5, 11))), -0.03); pill('FOR NEXT YEAR\'S EGGS"', 540, 380, '#fff', INK, 50, eob(P(t, w(5, 14))), 0.02); stamp('80¢ EACH', 540, 540, 110, '#e8700a', -0.04, (t - w(5, 22)) / 0.4); } });
  add({ id: 'shop-close', at: w(5, 20) - 0.05, scene: SH, people: [nasS, b3S], tr: 'cut', cam: { from: [1.6, 1.5, 3.4], to: [1.4, 1.5, 2.9], look: [1.1, 1.2, -2.4], fov: 40 }, dof: 0.0009,
    update: (t) => { shopPeople(t, [{ t: 0, pose: 'thinking', expr: 'thinking' }, { t: w(5, 23), pose: 'thumbsUp', expr: 'grin' }], [{ t: 0, pose: 'pointing', expr: 'smug' }]); },
    over: (lt, d, t) => { stamp('80¢ EACH', 540, 210, 120, '#e8700a', -0.04, (t - w(5, 22)) / 0.4); } });
  cue(Ls(5), 'whoosh', { gain: 0.5 }); cue(w(5, 0), 'pop', { gain: 0.6 }); cue(w(5, 6), 'whoosh', { gain: 0.5 }); cue(w(5, 11), 'pop', { gain: 0.6 }); cue(w(5, 14), 'pop', { gain: 0.6 }); cue(w(5, 22), 'slam', { gain: 0.8 });

  // ════ L6 · "The shop pays him $1,460 today. He rents 73 more hens with it." ════
  add({ id: 'shop-pays', at: Ls(6), scene: SH, people: [nasS, b3S], tr: 'whip', cam: { from: [-0.6, 1.6, 4.8], to: [-0.2, 1.6, 4.2], look: [0.2, 1.4, -2.0], fov: 42 }, dof: 0.0007,
    update: (t) => { shopPeople(t, [{ t: 0, pose: 'pointing', expr: 'happy', extra: ['cash'] }], [{ t: 0, pose: 'standing', expr: 'surprised' }, { t: w(6, 6), pose: 'jumping', expr: 'grin', extra: ['cash'] }]); },
    over: (lt, d, t) => { mathBox([['1,825 EGGS', '#3a2a1a'], [' × ', '#e8453c'], ['80¢', '#e8700a']], 270, P(t, w(6, 0))); mathBox([['= ', '#3a2a1a'], [money(1460 * eo(P(t, w(6, 4), 0.9))), '#1b8a46'], [' TODAY', '#3a2a1a']], 470, P(t, w(6, 4)), 90); } });
  add({ id: 'b3-more', at: w(6, 11) - 0.05, scene: FA, people: bros, tr: 'cut', cam: { from: [0.9, 2.2, 6.4], to: [0.6, 2.1, 5.6], look: [0.4, 0.7, -2.8], fov: 46 }, dof: 0.0004,
    update: (t) => { farmReset(); bro(2, -1.1, -1.1, t, [{ t: 0, pose: 'pointing', expr: 'grin' }]); big.set(5 + 73 * eo(P(t, w(6, 12), 1.1)), t); },
    over: (lt, d, t) => { mathBox([['$1,460 ÷ $20', '#3a2a1a'], [' = ', '#e8453c'], ['73 MORE HENS', '#1b8a46']], 300, P(t, w(6, 11))); } });
  cue(Ls(6), 'whoosh', { gain: 0.5 }); cue(w(6, 0), 'pop', { gain: 0.6 }); for (let i = 0; i < 6; i++) cue(w(6, 4) + i * 0.15, 'tock', { gain: 0.45 }); cue(w(6, 10), 'sparkle', { gain: 0.6, dur: 0.8 }); for (let i = 0; i < 8; i++) cue(w(6, 12) + i * 0.13, 'pop', { gain: 0.35 });

  // ════ L7 · "Now he has 78 hens. He ends up with about $26,600." ════
  add({ id: 'b3-78', at: Ls(7), scene: FA, people: bros, tr: 'whip', cam: { from: [-1.2, 2.8, 6.6], to: [-0.6, 2.6, 6.0], look: [0.4, 0.5, -3.0], fov: 46 }, dof: 0.0004,
    update: (t) => { farmReset(); bro(2, -1.3, -1.2, t, [{ t: 0, pose: 'wave', expr: 'grin' }]); big.set(78, t); },
    over: (lt, d, t) => { outText('78 HENS', 540, 330, 150, '#ffd43b', -0.03, eob(P(t, w(7, 2)))); } });
  add({ id: 'b3-result', at: w(7, 5) - 0.05, scene: FA, people: bros, tr: 'flash', cam: { from: [0.3, 1.5, 4.4], to: [0.1, 1.5, 3.8], look: [0, 1.2, -1.3], fov: 42 }, dof: 0.0008,
    update: (t) => { farmReset(); big.set(78, t); bro(2, -0.3, -1.1, t, [{ t: 0, pose: 'jumping', expr: 'grin', extra: ['cash'] }], { hop: true }); },
    over: (lt, d, t) => { pill('HE ENDS UP WITH', 540, 270, '#fff', INK, 54, eob(P(t, w(7, 5))), -0.03); stamp('≈ $26,600', 540, 430, 120, GRN, 0.03, (t - w(7, 9)) / 0.4); note('Exact: $26,645 · the shop\'s 1,825 eggs were already paid for', 540, 1740, 26); } });
  cue(Ls(7), 'whoosh', { gain: 0.5 }); cue(w(7, 2), 'pop', { gain: 0.7 }); cue(w(7, 9), 'slam', { gain: 0.9 }); cue(w(7, 12), 'sparkle', { gain: 0.6, dur: 1 });

  // ════ L8 · "Brother four does all of that, and also borrows $5,000 from a bank. That rents 250 more hens." ════
  add({ id: 'b4-intro', at: Ls(8), scene: FA, people: bros, tr: 'whip', cam: { from: [0.8, 1.6, 5.0], to: [0.4, 1.6, 4.3], look: [0.2, 1.2, -1.8], fov: 44 }, dof: 0.0006,
    update: (t) => { farmReset(); big.set(78, t); bro(3, -0.6, -1.2, t, [{ t: 0, pose: 'thumbsUp', expr: 'smug' }]); },
    over: (lt, d, t) => { pill('BROTHER 4', 540, 280, BRO[3], '#fff', 64, eob(P(t, w(8, 0))), -0.03); pill('DOES ALL OF THAT…', 540, 420, '#fff', INK, 54, eob(P(t, w(8, 2))), 0.03); } });
  const bankPeople = (t, nasPlan, broPlan) => { nasB.group.visible = b4B.group.visible = true; nasB.at(0.9, 0, -1.6); b4B.at(-0.8, 0, -1.4); act(nasB, t, nasPlan, 1.2, { flip: true }); act(b4B, t, broPlan, 0.3); };
  add({ id: 'bank', at: w(8, 6) - 0.05, scene: BK, people: [nasB, b4B], tr: 'cut', cam: { from: [-0.4, 1.8, 5.6], to: [0, 1.8, 4.8], look: [0, 1.7, -2.2], fov: 44 }, dof: 0.0006,
    update: (t) => { bankPeople(t, [{ t: 0, pose: 'standing', expr: 'happy' }, { t: w(8, 9), pose: 'pointing', expr: 'smug', extra: ['cash'] }], [{ t: 0, pose: 'wave', expr: 'happy' }, { t: w(8, 10), pose: 'jumping', expr: 'grin' }]); },
    over: (lt, d, t) => { pill('…AND BORROWS', 540, 270, '#fff', INK, 56, eob(P(t, w(8, 6))), -0.03); stamp('$5,000 LOAN', 540, 430, 110, '#2f78e8', -0.03, (t - w(8, 9)) / 0.4); } });
  add({ id: 'b4-more', at: w(8, 15) - 0.05, scene: FA, people: bros, tr: 'whip', cam: { from: [1.4, 3.2, 7.4], to: [0.9, 3.0, 6.6], look: [0.5, 0.4, -3.4], fov: 48 }, dof: 0.0003,
    update: (t) => { farmReset(); bro(3, -1.4, -1.1, t, [{ t: 0, pose: 'pointing', expr: 'grin' }]); big.set(78 + 250 * eo(P(t, w(8, 16), 1.2)), t); },
    over: (lt, d, t) => { mathBox([['$5,000 ÷ $20', '#3a2a1a'], [' = ', '#e8453c'], ['250 MORE HENS', '#1b8a46']], 300, P(t, w(8, 15))); } });
  cue(Ls(8), 'whoosh', { gain: 0.5 }); cue(w(8, 0), 'pop', { gain: 0.6 }); cue(w(8, 6), 'whoosh', { gain: 0.5 }); cue(w(8, 9), 'slam', { gain: 0.9 }); cue(w(8, 15), 'whoosh', { gain: 0.5 }); for (let i = 0; i < 10; i++) cue(w(8, 16) + i * 0.12, 'pop', { gain: 0.35 });

  // ════ L9 · "He pays the bank back with interest, and still ends up with about $112,000." ════
  add({ id: 'payback', at: Ls(9), scene: BK, people: [nasB, b4B], tr: 'whip', cam: { from: [0.6, 1.7, 5.0], to: [0.2, 1.7, 4.3], look: [0, 1.5, -1.8], fov: 44 }, dof: 0.0007,
    update: (t) => { bankPeople(t, [{ t: 0, pose: 'thumbsUp', expr: 'grin' }], [{ t: 0, pose: 'pointing', expr: 'happy', extra: ['cash'] }]); },
    over: (lt, d, t) => { mathBox([['PAY BACK ', '#3a2a1a'], ['$5,000 + 10%', '#e8453c']], 270, P(t, w(9, 1))); mathBox([['= ', '#3a2a1a'], ['$5,500', '#e8453c']], 460, P(t, w(9, 5)), 90); } });
  add({ id: 'b4-result', at: w(9, 7) - 0.05, scene: FA, people: bros, tr: 'flash', cam: { from: [-0.6, 2.0, 5.6], to: [-0.3, 1.9, 4.9], look: [0.1, 1.0, -2.0], fov: 46 }, dof: 0.0005,
    update: (t) => { farmReset(); big.set(328, t); bro(3, -0.5, -1.1, t, [{ t: 0, pose: 'jumping', expr: 'grin', extra: ['cash'] }], { hop: true }); },
    over: (lt, d, t) => { pill('STILL ENDS UP WITH', 540, 270, '#fff', INK, 52, eob(P(t, w(9, 8))), -0.03); stamp('≈ $112,000', 540, 430, 120, GRN, -0.03, (t - w(9, 12)) / 0.4); note('Exact: $112,395 · story numbers, feed and other costs ignored', 540, 1740, 26); } });
  cue(Ls(9), 'whoosh', { gain: 0.5 }); cue(w(9, 1), 'pop', { gain: 0.6 }); cue(w(9, 5), 'thud', { gain: 0.6 }); cue(w(9, 12), 'slam', { gain: 1.0 }); cue(w(9, 16), 'sparkle', { gain: 0.7, dur: 1.2 });

  // ════ L10 · "But if the hens get sick, brothers 3 and 4 still owe the shop and the bank. Bigger plans, bigger risks." ════
  const riskPeople = (t, ex) => { b3R.group.visible = b4R.group.visible = true; b3R.at(-0.9, 0, -1.3); b4R.at(0.9, 0, -1.3); act(b3R, t, [{ t: 0, pose: 'shrug', expr: ex }], 0.3); act(b4R, t, [{ t: 0, pose: 'shrug', expr: ex }], 1.1, { flip: true }); };
  add({ id: 'sick', at: Ls(10), scene: RK, people: [b3R, b4R], tr: 'whip', cam: { from: [0.2, 2.0, 5.0], to: [0.1, 1.9, 4.4], look: [0.1, 0.6, -2.4], fov: 44 }, dof: 0.0006,
    update: (t) => { sick.set(24, t); b3R.group.visible = b4R.group.visible = false; },
    over: (lt, d, t) => { pill('BUT IF THE HENS', 540, 270, '#fff', INK, 60, eob(P(t, w(10, 0))), -0.03); stamp('GET SICK…', 540, 420, 110, '#7a1020', 0.03, (t - w(10, 4)) / 0.4); } });
  add({ id: 'owe', at: w(10, 6) - 0.05, scene: RK, people: [b3R, b4R], tr: 'cut', cam: { from: [-0.3, 1.6, 4.8], to: [0, 1.6, 4.2], look: [0, 1.2, -1.6], fov: 44 }, dof: 0.0007,
    update: (t) => { sick.set(24, t); riskPeople(t, 'worried'); },
    over: (lt, d, t) => { pill('THEY STILL OWE', 540, 260, '#fff', INK, 56, eob(P(t, w(10, 10))), -0.03); mathBox([['SHOP: ', '#3a2a1a'], ['1,825 EGGS', '#e8453c']], 420, P(t, w(10, 13)), 76); mathBox([['BANK: ', '#3a2a1a'], ['$5,500', '#e8453c']], 590, P(t, w(10, 16) - 0.2), 76); } });
  add({ id: 'risk', at: w(10, 17) - 0.05, scene: RK, people: [b3R, b4R], tr: 'flash', cam: { from: [0.3, 1.5, 4.0], to: [0.1, 1.5, 3.5], look: [0, 1.3, -1.4], fov: 42 }, dof: 0.0008,
    update: (t) => { sick.set(24, t); riskPeople(t, 'sad'); },
    over: (lt, d, t) => { stamp('BIGGER PLANS', 540, 300, 100, GRN, -0.04, (t - w(10, 17)) / 0.4); stamp('BIGGER RISKS', 540, 480, 100, '#e8453c', 0.04, (t - w(10, 19)) / 0.4); } });
  cue(Ls(10), 'whoosh', { gain: 0.5 }); cue(w(10, 4), 'thud', { gain: 0.9 }); cue(w(10, 13), 'pop', { gain: 0.6 }); cue(w(10, 16), 'pop', { gain: 0.6 }); cue(w(10, 17), 'slam', { gain: 0.7 }); cue(w(10, 19), 'slam', { gain: 0.9 });

  // ════ L11 · "Same $100. Four different ideas. Which brother are you? One, two, three or four?" ════
  const RES = ['$365', '$1,825', '≈$26.6K', '≈$112K'], XS = [-1.2, -0.4, 0.4, 1.2];
  const lineup = (t, pick) => { farmReset(); big.set(40, t); XS.forEach((x, i) => bro(i, x, -1.3, t, [{ t: 0, pose: pick === i ? 'jumping' : 'standing', expr: pick === i ? 'grin' : 'happy' }], { hop: pick === i })); };
  add({ id: 'lineup', at: Ls(11), scene: FA, people: bros, tr: 'whip', cam: { from: [0, 1.4, 6.6], to: [0, 1.4, 6.0], look: [0, 1.1, -1.4], fov: 44 }, dof: 0.0004,
    update: (t) => lineup(t, -1),
    over: (lt, d, t) => { pill('SAME $100', 540, 250, YEL, INK, 64, eob(P(t, w(11, 0))), -0.03);
      XS.forEach((x, i) => { const [sx, sy] = scr(x, 1.95, -1.3); pill(CUT[i], sx, sy - 40, BRO[i], '#fff', 30, eob(P(t, w(11, 4) + i * 0.12)), 0); const [rx, ry] = scr(x, 0, -1.3); pill(RES[i], rx, ry + 60, '#fff', INK, 34, eob(P(t, w(11, 5) + i * 0.12)), 0); }); } });
  add({ id: 'which', at: w(11, 7) - 0.05, scene: FA, people: bros, tr: 'cut', cam: { from: [0, 1.4, 5.8], to: [0, 1.4, 5.2], look: [0, 1.1, -1.4], fov: 44 }, dof: 0.0005,
    update: (t) => { const pick = [11, 12, 13, 15].findLastIndex((k) => t >= w(11, k)); lineup(t, pick); },
    over: (lt, d, t) => { stamp('WHICH BROTHER ARE YOU?', 540, 300, 70, '#ff5a3c', 0.02, (t - w(11, 7)) / 0.4);
      XS.forEach((x, i) => { const [rx, ry] = scr(x, 0, -1.3); pill(RES[i], rx, ry + 60, '#fff', INK, 34, 1, 0); }); note('A simple teaching story, not financial advice', 540, 1740, 26); } });
  cue(Ls(11), 'whoosh', { gain: 0.5 }); cue(w(11, 0), 'pop', { gain: 0.6 }); for (let i = 0; i < 4; i++) cue(w(11, 4) + i * 0.12, 'pop', { gain: 0.5 }); cue(w(11, 7), 'slam', { gain: 0.8 }); [11, 12, 13, 15].forEach((k) => cue(w(11, k), 'pop', { gain: 0.6 })); cue(Le(11), 'sparkle', { gain: 0.6, dur: 1.4 });

  D.S.sort((a, b) => a.at - b.at); return { shots: D.S, cues: CUES };
}
