// "WHY YOU WANT A NEW PHONE" — the 1920s car trick (Ford's Model T vs GM's yearly models, brand ladder and credit), told simply.
// Leo = you (the buyer), Nastya = the car seller. Bright colour world per beat, sepia-cream for the 1920s; big top-of-screen labels.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eob, rnd } from './core/lib.js';
import { L, Le, lineWords } from './core/timing.js';
import { camera } from './core/engine.js';
import { INK, YEL, GRN, loadViews, bx, cy, sp, canvasPlane, lights, LEO, NASTYA, person, act, pill, outText, stamp, director } from './kit.js';

const Wn = (line, n) => { const w = lineWords(line)[n]; return w ? w.s : L(line) + n * 0.3; };
export async function loadAssets() { loadViews(['day']); }
const note = (txt, x, y, size = 28) => { ctx.save(); ctx.font = `800 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.strokeText(txt, x, y); ctx.fillStyle = '#fff'; ctx.fillText(txt, x, y); ctx.restore(); };
const rr = (g, x, y, w, h, r, fill, stroke, lw = 8) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
const P = (t, t0, d = 0.3) => clamp((t - t0) / d);
function mathBox(segs, y, p, size = 80, rot = 0) { if (p <= 0) return; const s = eob(clamp(p)); ctx.save(); ctx.font = `900 ${size}px Inter`; const wd = segs.reduce((a, [t]) => a + ctx.measureText(t).width, 0), fit = Math.min(1, 900 / (wd + 90)); ctx.translate(540, y); ctx.rotate(rot); ctx.scale(s * fit, s * fit);
  const W = wd + 90, H = size * 1.7; ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.beginPath(); ctx.roundRect(-W / 2 + 8, -H / 2 + 12, W, H, 30); ctx.fill(); ctx.fillStyle = '#fffdf6'; ctx.beginPath(); ctx.roundRect(-W / 2, -H / 2, W, H, 30); ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = '#3a2a1a'; ctx.stroke();
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; let x = -wd / 2; for (const [t, c] of segs) { ctx.fillStyle = c || '#3a2a1a'; ctx.fillText(t, x, 4); x += ctx.measureText(t).width; } ctx.restore(); }

function studio(E, c1, c2, floor, dots = 'rgba(255,255,255,0.12)') { const S = new THREE.Scene(); S.background = new THREE.Color(c2); S.environment = E.envMap; S.environmentIntensity = 0.35; bx(40, 0.05, 40, floor, 0, 0, -3, S);
  const wall = canvasPlane(26, 14, 70); wall.position.set(0, 6, -5.1); S.add(wall); wall.draw((g, W, H) => { const gr = g.createRadialGradient(W * 0.5, H * 0.62, H * 0.05, W * 0.5, H * 0.62, H * 0.95); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = dots; for (let y = 0; y < H; y += 46) for (let x = ((y / 46) % 2) * 23; x < W; x += 46) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } });
  lights(S, { keyI: 2.1, keyPos: [1.5, 6, 5], hemi: 1.6, sky: '#ffffff', ground: '#ffe9d0' }); return S; }
function board(S, w, h, x, y, z, draw) { const p = canvasPlane(w, h, 320); p.position.set(x, y, z); p.draw(draw); S.add(p); const f = bx(w + 0.12, h + 0.12, 0.06, '#ffffff', 0, 0, -0.05, p); return p; }
// cartoon car, side-on (front = +x). tall = the boxy Model T
function car(col, tall = false) { const g = new THREE.Group(), body = new THREE.MeshStandardMaterial({ color: col, roughness: 0.35, metalness: 0.25 });
  const b = bx(1.75, 0.42, 0.86, null, 0, 0.55, 0, g, { mat: body }); const ch = tall ? 0.68 : 0.46; bx(tall ? 0.8 : 0.98, ch, 0.8, null, -0.2, 0.76 + ch / 2, 0, g, { mat: body });
  if (!tall) { bx(0.5, 0.18, 0.86, null, 0.62, 0.8, 0, g, { mat: body }); } [[-1, 1]].flat().forEach((s) => bx(tall ? 0.6 : 0.78, ch * 0.62, 0.02, '#bfe6ff', -0.2, 0.78 + ch * 0.55, s * 0.41, g));
  [[0.6, 0.45], [-0.6, 0.45], [0.6, -0.45], [-0.6, -0.45]].forEach(([x, z]) => { const w = cy(0.26, 0.26, 0.16, '#1b1b1f', x, 0.26, z, g, 22); w.rotation.x = Math.PI / 2; const h = cy(0.1, 0.1, 0.17, '#d9d9d9', x, 0.26, z, g, 14); h.rotation.x = Math.PI / 2; });
  [0.3, -0.3].forEach((z) => sp(0.08, '#ffe27a', 0.88, 0.66, z, g, { emissive: '#ffcc33', emissiveIntensity: 0.4 })); bx(0.08, 0.1, 0.9, '#c9c9c9', 0.9, 0.38, 0, g); bx(0.08, 0.1, 0.9, '#c9c9c9', -0.9, 0.38, 0, g);
  [[0.6, 0.45], [-0.6, 0.45], [0.6, -0.45], [-0.6, -0.45]].forEach(([x, z]) => { const f = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.2, 20, 1, false, 0, Math.PI), body); f.rotation.x = Math.PI / 2; f.rotation.y = Math.PI / 2; f.rotation.order = 'YXZ'; f.position.set(x, 0.3, z); f.castShadow = true; g.add(f); });
  [1, -1].forEach((s) => { bx(0.02, 0.36, 0.01, '#00000055', -0.05, 0.55, s * 0.435, g); bx(0.5, 0.04, 0.12, '#3a3a3a', 0, 0.3, s * 0.48, g); });
  return { g, mat: body, set(c) { body.color.set(c); } }; }
function phone(col) { const g = new THREE.Group(); bx(0.5, 1.0, 0.07, col, 0, 0.5, 0, g, { roughness: 0.3, metalness: 0.3 }); bx(0.44, 0.9, 0.01, '#101828', 0, 0.5, 0.04, g); const scr = canvasPlane(0.4, 0.84, 300); scr.position.set(0, 0.5, 0.047); g.add(scr);
  scr.draw((c, W, H) => { const gr = c.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#6ad1ff'); gr.addColorStop(1, '#a66bff'); c.fillStyle = gr; c.fillRect(0, 0, W, H); c.fillStyle = 'rgba(255,255,255,0.8)'; for (let i = 0; i < 12; i++) rr(c, W * (0.1 + (i % 3) * 0.29), H * (0.14 + Math.floor(i / 3) * 0.16), W * 0.2, W * 0.2, 14, 'rgba(255,255,255,0.75)'); }); return g; }

export function buildShots(E) {
  const D = director(E, camera), add = D.add, CUES = [], cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const Ls = (i) => L(i) - 0.03, w = Wn;

  // ── now (teal): you + your phone ──
  const NW = studio(E, '#6ff0dc', '#0a7a8a', '#086a78'); const leoN = person(LEO); NW.add(leoN.group);
  const PCOL = ['#ff5a7a', '#ffb300', '#2fb86a', '#2f78e8', '#9b5cff']; const phones = PCOL.map((c, i) => { const p = phone(c); p.position.set(-1.24 + i * 0.62, 0.62, -2.0); NW.add(p); return p; }); bx(3.4, 0.62, 0.7, '#ffffff', 0, 0.31, -2.0, NW);
  const showPhones = (v, t = 0) => phones.forEach((p, i) => { p.visible = v; p.rotation.y = Math.sin(t * 1.5 + i) * 0.25; });
  // ── the 1920s (sepia cream) ──
  const PA = studio(E, '#fff1d0', '#c9925a', '#a8743f', 'rgba(120,70,20,0.10)'); const leoP = person({ ...LEO, shirt: '#2f9bff' }); PA.add(leoP.group);
  const tees = []; for (let i = 0; i < 10; i++) { const c = car(i % 2 ? '#26262b' : '#1a1a1e', true); c.g.position.set(-3.6 + (i % 5) * 1.9, 0, i < 5 ? -1.6 : -3.4); c.g.rotation.y = 0.35; PA.add(c.g); tees.push(c); }
  const hero = car('#1a1a1e', true); hero.g.position.set(0.3, 0, -1.4); hero.g.rotation.y = 0.5; PA.add(hero.g); const fancy = car('#e8453c'); fancy.g.position.set(1.0, 0, -1.6); fancy.g.rotation.y = -0.45; PA.add(fancy.g);
  const pa = (o) => { tees.forEach((c) => (c.g.visible = !!o.row)); hero.g.visible = !!o.hero; fancy.g.visible = !!o.fancy; leoP.group.visible = !!o.leo; };
  // ── GM office (purple) ──
  const GM = studio(E, '#c3a0ff', '#3a1a8a', '#2b1070', 'rgba(255,255,255,0.09)'); const nasG = person({ ...NASTYA, hat: 'none' }, 1.62), leoG = person(LEO); GM.add(nasG.group, leoG.group);
  const gmBoard = board(GM, 2.2, 1.5, 0.6, 2.2, -2.8, (g, W, H) => { rr(g, 0, 0, W, H, 0, '#fbf8ef'); g.fillStyle = '#7c4dff'; g.fillRect(0, 0, W, H * 0.24); g.fillStyle = '#fff'; g.font = `900 ${H * 0.13}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('GENERAL MOTORS', W / 2, H * 0.12);
    g.fillStyle = '#3a2a1a'; g.font = `900 ${H * 0.1}px Inter`; ['1. NEW LOOK EVERY YEAR', '2. LADDER OF BRANDS', '3. BUY ON CREDIT'].forEach((s, i) => { g.textAlign = 'left'; g.fillText(s, W * 0.08, H * (0.42 + i * 0.2)); }); });
  const gmCar = car('#e8453c'); gmCar.g.position.set(-0.2, 0, -1.6); gmCar.g.rotation.y = 0.45; GM.add(gmCar.g);
  // ── the brand ladder (blue) ──
  const LD = studio(E, '#7fc4ff', '#1450b0', '#0f3f8f'); const BR = ['CHEVROLET', 'PONTIAC', 'OLDSMOBILE', 'BUICK', 'CADILLAC'], BC = ['#2fb86a', '#ffb300', '#ff8a1f', '#e8453c', '#9b5cff']; const stepTop = (i) => 0.3 + i * 0.36;
  BR.forEach((n, i) => { const x = -1.4 + i * 0.7; bx(0.68, stepTop(i), 1.0, BC[i], x, stepTop(i) / 2, -1.8, LD); const lab = canvasPlane(0.64, 0.22, 500); lab.position.set(x, stepTop(i) - 0.16, -1.29); lab.draw((g, W, H) => { g.fillStyle = BC[i]; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.font = `900 ${H * 0.46}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = H * 0.46; while (g.measureText(n).width > W * 0.92) { fs -= 2; g.font = `900 ${fs}px Inter`; } g.fillText(n, W / 2, H / 2); }); LD.add(lab); });
  const leoL = person(LEO); LD.add(leoL.group); const onStep = (i) => [-1.4 + i * 0.7, stepTop(i), -1.8];
  // ── credit (green) ──
  const CR = studio(E, '#7cf0a0', '#0c7a45', '#0a6a3c'); const nasC = person({ ...NASTYA, hat: 'none' }, 1.62), leoC = person(LEO); CR.add(nasC.group, leoC.group); const crCar = car('#2f78e8'); crCar.g.position.set(0.2, 0, -2.4); crCar.g.rotation.y = 0.3; CR.add(crCar.g);
  // ── 1927 (red) ──
  const RD = studio(E, '#ff9a7a', '#a8142a', '#8a1020'); const lastT = car('#1a1a1e', true); lastT.g.position.set(-0.8, 0, -1.8); lastT.g.rotation.y = 0.4; RD.add(lastT.g); const chevy = car('#2fb86a'); chevy.g.position.set(1.0, 0, -1.8); chevy.g.rotation.y = -0.4; RD.add(chevy.g);

  // ════ L0 · "Your phone works fine. So why do you want a new one? Because a car company figured out this trick a hundred years ago." ════
  add({ id: 'phone-fine', at: 0, scene: NW, people: [leoN], tr: 'cut', cam: { from: [0.3, 1.6, 4.4], to: [0.1, 1.6, 3.6], look: [0, 1.4, -1.2], fov: 40 }, dof: 0.0008,
    update: (t) => { showPhones(false); leoN.group.visible = true; leoN.at(0, 0, -1.2); act(leoN, t, [{ t: 0, pose: 'standing', expr: 'happy', extra: ['phone'] }]); },
    over: (lt, d, t) => { pill('YOUR PHONE', 540, 280, '#fff', INK, 64, eob(P(t, w(0, 0))), -0.03); stamp('WORKS FINE', 540, 430, 110, GRN, 0.03, (t - w(0, 2)) / 0.4); } });
  add({ id: 'phone-why', at: w(0, 4) - 0.05, scene: NW, people: [leoN], tr: 'whip', cam: { from: [-0.9, 1.3, 4.2], to: [-0.5, 1.3, 3.4], look: [0.2, 1.1, -2.0], fov: 42 }, dof: 0.0007,
    update: (t) => { showPhones(true, t); leoN.group.visible = true; leoN.at(-0.9, 0, -1.0); act(leoN, t, [{ t: 0, pose: 'thinking', expr: 'thinking', extra: ['phone'] }]); },
    over: (lt, d, t) => { pill('SO WHY DO YOU WANT', 540, 280, '#fff', INK, 56, eob(P(t, w(0, 4))), -0.03); pill('A NEW ONE?', 540, 410, YEL, INK, 72, eob(P(t, w(0, 9))), 0.03); } });
  add({ id: 'trick', at: w(0, 12) - 0.05, scene: PA, people: [leoP], tr: 'flash', cam: { from: [1.6, 1.2, 4.6], to: [1.0, 1.2, 3.8], look: [0.4, 0.8, -1.5], fov: 42 }, dof: 0.0007,
    update: (t) => pa({ hero: true }),
    over: (lt, d, t) => { pill('A CAR COMPANY TRICK', 540, 280, '#fff', INK, 56, eob(P(t, w(0, 13))), -0.03); stamp('100 YEARS AGO', 540, 430, 104, '#8a5a30', 0.03, (t - w(0, 20)) / 0.4); } });
  cue(0.1, 'whoosh', { gain: 0.5 }); cue(w(0, 0), 'pop', { gain: 0.6 }); cue(w(0, 2), 'slam', { gain: 0.6 }); cue(w(0, 4), 'whoosh', { gain: 0.5 }); cue(w(0, 9), 'pop', { gain: 0.6 }); cue(w(0, 12), 'whoosh', { gain: 0.6 }); cue(w(0, 20), 'slam', { gain: 0.9 });

  // ════ L1 · "In the 1920s, Henry Ford sold the Model T. Cheap, strong, and it lasted for years." ════
  add({ id: 'model-t', at: Ls(1), scene: PA, people: [leoP], tr: 'whip', cam: { from: [-1.2, 1.4, 4.8], to: [-0.4, 1.3, 4.0], look: [0.3, 0.8, -1.4], fov: 42 }, dof: 0.0007,
    update: (t) => pa({ hero: true }),
    over: (lt, d, t) => { pill('THE 1920s', 540, 260, '#fff', INK, 60, eob(P(t, w(1, 0))), -0.03); pill('HENRY FORD', 540, 390, '#3a2a1a', '#fff', 56, eob(P(t, w(1, 3))), 0.02); stamp('MODEL T', 540, 530, 110, '#1a1a1e', -0.03, (t - w(1, 7)) / 0.4); } });
  add({ id: 'model-t-tough', at: w(1, 9) - 0.05, scene: PA, people: [leoP], tr: 'cut', cam: { from: [1.6, 0.9, 3.4], to: [1.2, 0.95, 2.9], look: [0.3, 0.8, -1.4], fov: 40 }, dof: 0.0009,
    update: (t) => pa({ hero: true }),
    over: (lt, d, t) => { pill('CHEAP', 300, 300, YEL, INK, 64, eob(P(t, w(1, 9))), -0.05); pill('STRONG', 760, 300, YEL, INK, 64, eob(P(t, w(1, 10))), 0.05); stamp('LASTS FOR YEARS', 540, 470, 96, GRN, -0.02, (t - w(1, 13)) / 0.4); } });
  cue(Ls(1), 'whoosh', { gain: 0.5 }); cue(w(1, 0), 'pop', { gain: 0.6 }); cue(w(1, 3), 'pop', { gain: 0.6 }); cue(w(1, 7), 'slam', { gain: 0.8 }); cue(w(1, 9), 'pop', { gain: 0.6 }); cue(w(1, 10), 'pop', { gain: 0.6 }); cue(w(1, 13), 'slam', { gain: 0.7 });

  // ════ L2 · "At one point, about half the cars sold in America were Model Ts. Everyone who wanted a car already had one." ════
  add({ id: 'half', at: Ls(2), scene: PA, people: [leoP], tr: 'whip', cam: { from: [0.4, 3.0, 6.6], to: [0.2, 2.8, 5.8], look: [0, 0.4, -2.4], fov: 46 }, dof: 0.0004,
    update: (t) => pa({ row: true }),
    over: (lt, d, t) => { mathBox([['1 IN 2', '#e8453c'], [' NEW CARS = ', '#3a2a1a'], ['MODEL T', '#1a1a1e']], 300, P(t, w(2, 3))); } });
  add({ id: 'everyone', at: w(2, 13) - 0.05, scene: PA, people: [leoP], tr: 'cut', cam: { from: [-0.6, 1.5, 4.6], to: [-0.3, 1.5, 3.9], look: [0.2, 1.1, -1.4], fov: 42 }, dof: 0.0007,
    update: (t) => { pa({ hero: true, leo: true }); leoP.at(-0.9, 0, -0.9); act(leoP, t, [{ t: 0, pose: 'thumbsUp', expr: 'grin' }]); },
    over: (lt, d, t) => { pill('EVERYONE', 540, 280, '#fff', INK, 60, eob(P(t, w(2, 13))), -0.03); stamp('ALREADY HAD ONE', 540, 430, 100, '#8a5a30', 0.03, (t - w(2, 18)) / 0.4); } });
  cue(Ls(2), 'whoosh', { gain: 0.5 }); cue(w(2, 3), 'slam', { gain: 0.7 }); cue(w(2, 13), 'pop', { gain: 0.6 }); cue(w(2, 18), 'slam', { gain: 0.7 });

  // ════ L3 · "So General Motors had a problem. How do you sell a new car to someone whose old car still works?" ════
  const gmPeople = (t, nasPlan, leoPlan) => { nasG.group.visible = true; nasG.at(1.2, 0, -1.4); act(nasG, t, nasPlan, 1.2, { flip: true }); leoG.group.visible = !!leoPlan; if (leoPlan) { leoG.at(-1.3, 0, -1.2); act(leoG, t, leoPlan, 0.3); } };
  add({ id: 'gm-problem', at: Ls(3), scene: GM, people: [nasG, leoG], tr: 'whip', cam: { from: [1.4, 1.8, 5.2], to: [0.9, 1.8, 4.5], look: [0.7, 1.6, -2.0], fov: 42 }, dof: 0.0007,
    update: (t) => { gmBoard.visible = false; gmCar.g.visible = false; gmPeople(t, [{ t: 0, pose: 'shrug', expr: 'worried' }]); },
    over: (lt, d, t) => { pill('GENERAL MOTORS', 540, 280, '#7c4dff', '#fff', 60, eob(P(t, w(3, 1))), -0.03); stamp('HAD A PROBLEM', 540, 430, 100, '#e8453c', 0.03, (t - w(3, 5)) / 0.4); } });
  add({ id: 'gm-q', at: w(3, 6) - 0.05, scene: GM, people: [nasG, leoG], tr: 'cut', cam: { from: [-0.3, 1.6, 5.4], to: [0, 1.6, 4.7], look: [0, 1.2, -1.6], fov: 44 }, dof: 0.0006,
    update: (t) => { gmBoard.visible = false; gmCar.g.visible = true; gmCar.set('#1a1a1e'); gmPeople(t, [{ t: 0, pose: 'thinking', expr: 'thinking' }], [{ t: 0, pose: 'thumbsUp', expr: 'happy' }]); },
    over: (lt, d, t) => { mathBox([['HIS OLD CAR', '#3a2a1a'], [' STILL WORKS', '#1b8a46']], 290, P(t, w(3, 15))); pill('WHY BUY NEW?', 540, 470, YEL, INK, 64, eob(P(t, w(3, 9))), 0.03); } });
  cue(Ls(3), 'whoosh', { gain: 0.5 }); cue(w(3, 1), 'pop', { gain: 0.6 }); cue(w(3, 5), 'thud', { gain: 0.8 }); cue(w(3, 9), 'pop', { gain: 0.6 }); cue(w(3, 15), 'pop', { gain: 0.6 });

  // ════ L4 · "Their boss, Alfred Sloan, came up with three ideas." ════
  add({ id: 'sloan', at: Ls(4), scene: GM, people: [nasG, leoG], tr: 'whip', cam: { from: [-0.2, 1.9, 5.4], to: [0.1, 1.9, 4.6], look: [0.3, 1.8, -2.4], fov: 44 }, dof: 0.0006,
    update: (t) => { gmBoard.visible = true; gmCar.g.visible = false; gmPeople(t, [{ t: 0, pose: 'pointing', expr: 'smug' }]); nasG.at(-1.0, 0, -1.4); act(nasG, t, [{ t: 0, pose: 'pointing', expr: 'smug' }], 1.2); },
    over: (lt, d, t) => { pill('THE BOSS: ALFRED SLOAN', 540, 270, '#fff', INK, 50, eob(P(t, w(4, 1))), -0.03); stamp('3 IDEAS', 540, 410, 110, '#7c4dff', 0.03, (t - w(4, 7)) / 0.4); } });
  cue(Ls(4), 'whoosh', { gain: 0.5 }); cue(w(4, 1), 'pop', { gain: 0.6 }); cue(w(4, 7), 'slam', { gain: 0.9 });

  // ════ L5 · "One: change the look every year. Your car still runs, but now everyone can see it's last year's model." ════
  const YCOL = ['#e8453c', '#2f78e8', '#ffb300', '#2fb86a', '#9b5cff'];
  add({ id: 'idea1', at: Ls(5), scene: PA, people: [leoP], tr: 'whip', cam: { from: [1.3, 1.2, 3.8], to: [0.9, 1.2, 3.1], look: [0.9, 0.8, -1.6], fov: 40 }, dof: 0.0008,
    update: (t) => { pa({ fancy: true }); const k = Math.max(0, Math.floor((t - w(5, 1)) / 0.45)); fancy.set(YCOL[k % YCOL.length]); fancy.g.rotation.y = -0.45 + Math.sin(t * 0.8) * 0.2; },
    over: (lt, d, t) => { pill('IDEA 1', 540, 260, '#7c4dff', '#fff', 56, eob(P(t, w(5, 0))), -0.03); pill('A NEW LOOK EVERY YEAR', 540, 380, '#fff', INK, 54, eob(P(t, w(5, 1))), 0.02); const k = Math.max(0, Math.floor((t - w(5, 1)) / 0.45)); if (t > w(5, 1)) mathBox([[`${1925 + Math.min(k, 3)} MODEL`, '#3a2a1a']], 540, 1, 70); } });
  add({ id: 'last-year', at: w(5, 6) - 0.05, scene: PA, people: [leoP], tr: 'cut', cam: { from: [-0.4, 1.5, 4.8], to: [-0.1, 1.5, 4.1], look: [0.2, 1.0, -1.5], fov: 44 }, dof: 0.0006,
    update: (t) => { pa({ hero: true, fancy: true, leo: true }); fancy.set('#e8453c'); hero.g.position.set(-0.7, 0, -1.6); fancy.g.position.set(1.3, 0, -1.8); leoP.at(-0.2, 0, -0.8); act(leoP, t, [{ t: 0, pose: 'standing', expr: 'happy' }, { t: w(5, 14), pose: 'shrug', expr: 'sad' }]); },
    over: (lt, d, t) => { pill('STILL RUNS…', 540, 270, '#fff', INK, 56, eob(P(t, w(5, 6))), -0.03); stamp("LAST YEAR'S MODEL", 540, 420, 90, '#8a5a30', 0.03, (t - w(5, 15)) / 0.4); } });
  cue(Ls(5), 'whoosh', { gain: 0.5 }); cue(w(5, 0), 'pop', { gain: 0.6 }); for (let i = 0; i < 6; i++) cue(w(5, 1) + i * 0.45, 'pop', { gain: 0.4 }); cue(w(5, 6), 'whoosh', { gain: 0.5 }); cue(w(5, 15), 'thud', { gain: 0.9 });

  // ════ L6 · "Two: a ladder of brands. Start with a Chevrolet, then climb up to a Buick, and one day, a Cadillac." ════
  const climb = (t) => { const ks = [[w(6, 5), 0], [w(6, 11), 1], [w(6, 12), 2], [w(6, 14), 3], [w(6, 18), 4]]; let i = 0; ks.forEach(([tt, s]) => { if (t >= tt) i = s; }); return i; };
  const ladder = (t) => { leoL.group.visible = true; const i = climb(t), [x, y, z] = onStep(i); leoL.at(x, y, z + 0.1); act(leoL, t, [{ t: 0, pose: i === 4 ? 'jumping' : 'standing', expr: i === 4 ? 'grin' : 'happy' }], 0.3, { hop: i === 4 }); };
  add({ id: 'ladder', at: Ls(6), scene: LD, people: [leoL], tr: 'whip', cam: { from: [0.1, 2.0, 7.4], to: [0.0, 2.0, 6.7], look: [0, 1.4, -1.8], fov: 46 }, dof: 0.0004,
    update: (t) => ladder(t),
    over: (lt, d, t) => { pill('IDEA 2', 540, 260, '#7c4dff', '#fff', 56, eob(P(t, w(6, 0))), -0.03); pill('A LADDER OF BRANDS', 540, 380, '#fff', INK, 58, eob(P(t, w(6, 2))), 0.02); } });
  add({ id: 'ladder-climb', at: w(6, 9) - 0.05, scene: LD, people: [leoL], tr: 'cut', cam: { from: [-0.7, 1.9, 4.8], to: [0.9, 2.6, 4.8], look: [-0.6, 1.6, -1.8], look2: [0.9, 2.4, -1.8], fov: 44 }, dof: 0.0005,
    update: (t) => ladder(t),
    over: (lt, d, t) => { const i = climb(t); pill(BR[i], 540, 290, BC[i], '#fff', 72, eob(P(t, [w(6, 5), w(6, 11), w(6, 12), w(6, 14), w(6, 18)][i])), -0.02); if (i === 4) stamp('THE DREAM CAR', 540, 450, 90, '#9b5cff', 0.03, (t - w(6, 19)) / 0.4); } });
  cue(Ls(6), 'whoosh', { gain: 0.5 }); cue(w(6, 0), 'pop', { gain: 0.6 }); cue(w(6, 2), 'pop', { gain: 0.6 }); [w(6, 8), w(6, 11), w(6, 12), w(6, 14)].forEach((t) => cue(t, 'tock', { gain: 0.6 })); cue(w(6, 19), 'sparkle', { gain: 0.7, dur: 1 });

  // ════ L7 · "Three: buy it on credit. No cash? Just pay a little every month." ════
  const crPeople = (t, nasPlan, leoPlan) => { nasC.group.visible = leoC.group.visible = true; nasC.at(1.0, 0, -1.2); leoC.at(-0.9, 0, -1.1); act(nasC, t, nasPlan, 1.2, { flip: true }); act(leoC, t, leoPlan, 0.3); };
  add({ id: 'credit', at: Ls(7), scene: CR, people: [nasC, leoC], tr: 'whip', cam: { from: [0.6, 1.7, 5.2], to: [0.2, 1.7, 4.5], look: [0, 1.4, -1.8], fov: 44 }, dof: 0.0006,
    update: (t) => crPeople(t, [{ t: 0, pose: 'pointing', expr: 'smug' }], [{ t: 0, pose: 'standing', expr: 'surprised' }]),
    over: (lt, d, t) => { pill('IDEA 3', 540, 260, '#7c4dff', '#fff', 56, eob(P(t, w(7, 0))), -0.03); stamp('BUY ON CREDIT', 540, 400, 104, '#1b8a46', 0.03, (t - w(7, 3)) / 0.4); } });
  add({ id: 'monthly', at: w(7, 5) - 0.05, scene: CR, people: [nasC, leoC], tr: 'cut', cam: { from: [-0.6, 1.5, 4.6], to: [-0.3, 1.5, 4.0], look: [-0.2, 1.2, -1.4], fov: 42 }, dof: 0.0007,
    update: (t) => crPeople(t, [{ t: 0, pose: 'thumbsUp', expr: 'grin' }], [{ t: 0, pose: 'shrug', expr: 'worried' }, { t: w(7, 7), pose: 'jumping', expr: 'grin' }]),
    over: (lt, d, t) => { pill('NO CASH?', 540, 260, '#fff', INK, 60, eob(P(t, w(7, 5))), -0.03); const n = Math.floor(clamp((t - w(7, 8)) / 1.4) * 12);
      if (t > w(7, 8)) { for (let i = 0; i < 12; i++) { const x = 175 + (i % 6) * 146, y = 400 + Math.floor(i / 6) * 120; ctx.save(); ctx.fillStyle = i < n ? '#2fb86a' : '#fffdf6'; ctx.strokeStyle = '#3a2a1a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.roundRect(x - 60, y - 48, 120, 96, 16); ctx.fill(); ctx.stroke(); ctx.fillStyle = i < n ? '#fff' : '#3a2a1a'; ctx.font = '900 44px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('$', x, y + 2); ctx.restore(); } outText('A LITTLE EVERY MONTH', 540, 650, 58, '#ffd43b', 0, 1); } } });
  cue(Ls(7), 'whoosh', { gain: 0.5 }); cue(w(7, 0), 'pop', { gain: 0.6 }); cue(w(7, 3), 'slam', { gain: 0.8 }); cue(w(7, 5), 'pop', { gain: 0.6 }); for (let i = 0; i < 12; i++) cue(w(7, 8) + i * (1.4 / 12), 'tock', { gain: 0.4 });

  // ════ L8 · "It worked. In 1927, Ford stopped making the Model T, and Chevrolet sold more cars than Ford." ════
  add({ id: 'worked', at: Ls(8), scene: RD, people: [], tr: 'whip', cam: { from: [-1.6, 1.2, 4.2], to: [-1.2, 1.2, 3.5], look: [-0.7, 0.8, -1.8], fov: 40 }, dof: 0.0008,
    update: (t) => { chevy.g.visible = false; lastT.g.visible = true; },
    over: (lt, d, t) => { pill('IT WORKED', 540, 260, '#fff', INK, 60, eob(P(t, w(8, 0))), -0.03); pill('1927', 540, 380, YEL, INK, 64, eob(P(t, w(8, 3))), 0.03); stamp('MODEL T: THE END', 540, 520, 96, '#1a1a1e', -0.03, (t - w(8, 5)) / 0.4); } });
  add({ id: 'chevy-wins', at: w(8, 10) - 0.05, scene: RD, people: [], tr: 'cut', cam: { from: [0.4, 1.4, 5.0], to: [0.2, 1.4, 4.3], look: [0.2, 0.8, -1.8], fov: 44 }, dof: 0.0006,
    update: (t) => { chevy.g.visible = lastT.g.visible = true; chevy.g.position.y = Math.abs(Math.sin(t * 6)) * 0.06; },
    over: (lt, d, t) => { pill('CHEVROLET', 540, 260, GRN, '#fff', 64, eob(P(t, w(8, 11))), -0.03); stamp('OUTSOLD FORD', 540, 410, 104, '#2fb86a', 0.03, (t - w(8, 13)) / 0.4); } });
  cue(Ls(8), 'whoosh', { gain: 0.5 }); cue(w(8, 3), 'pop', { gain: 0.6 }); cue(w(8, 5), 'thud', { gain: 0.9 }); cue(w(8, 11), 'pop', { gain: 0.6 }); cue(w(8, 13), 'slam', { gain: 0.9 });

  // ════ L9 · "Today, it's the same trick. A new phone every year, a new color, and a monthly plan." ════
  add({ id: 'today', at: Ls(9), scene: NW, people: [leoN], tr: 'flash', cam: { from: [0.8, 1.3, 4.4], to: [0.3, 1.25, 3.6], look: [0, 0.9, -2.0], fov: 42 }, dof: 0.0007,
    update: (t) => { showPhones(true, t); leoN.group.visible = false; },
    over: (lt, d, t) => { pill('TODAY', 540, 260, '#fff', INK, 64, eob(P(t, w(9, 0))), -0.03); stamp('SAME TRICK', 540, 400, 110, '#ff5a3c', 0.03, (t - w(9, 3)) / 0.4); } });
  add({ id: 'phone-tricks', at: w(9, 5) - 0.05, scene: NW, people: [leoN], tr: 'cut', cam: { from: [-0.6, 1.4, 4.4], to: [-0.2, 1.4, 3.7], look: [0.3, 1.0, -2.0], fov: 42 }, dof: 0.0007,
    update: (t) => { showPhones(true, t); leoN.group.visible = true; leoN.at(-1.2, 0, -0.9); act(leoN, t, [{ t: 0, pose: 'pointing', expr: 'surprised', extra: ['phone'] }]); },
    over: (lt, d, t) => { pill('NEW EVERY YEAR', 540, 260, '#fff', INK, 56, eob(P(t, w(9, 6))), -0.03); pill('NEW COLOR', 540, 380, '#ff5a7a', '#fff', 56, eob(P(t, w(9, 10))), 0.03); pill('MONTHLY PLAN', 540, 500, '#2fb86a', '#fff', 56, eob(P(t, w(9, 14))), -0.02); } });
  cue(Ls(9), 'whoosh', { gain: 0.5 }); cue(w(9, 0), 'pop', { gain: 0.6 }); cue(w(9, 3), 'slam', { gain: 0.8 }); cue(w(9, 6), 'pop', { gain: 0.6 }); cue(w(9, 10), 'pop', { gain: 0.6 }); cue(w(9, 14), 'pop', { gain: 0.6 });

  // ════ L10 · "So before you upgrade, ask one question: is it broken, or does it just look old?" ════
  add({ id: 'question', at: Ls(10), scene: NW, people: [leoN], tr: 'whip', cam: { from: [0.3, 1.6, 4.4], to: [0.1, 1.6, 3.7], look: [0, 1.4, -1.2], fov: 40 }, dof: 0.0008,
    update: (t) => { showPhones(false); leoN.group.visible = true; leoN.at(0, 0, -1.2); act(leoN, t, [{ t: 0, pose: 'thinking', expr: 'thinking', extra: ['phone'] }]); },
    over: (lt, d, t) => { pill('BEFORE YOU UPGRADE', 540, 270, '#fff', INK, 58, eob(P(t, w(10, 1))), -0.03); pill('ASK ONE QUESTION', 540, 400, YEL, INK, 58, eob(P(t, w(10, 4))), 0.03); } });
  add({ id: 'broken', at: w(10, 7) - 0.05, scene: NW, people: [leoN], tr: 'cut', cam: { from: [0.4, 1.5, 3.8], to: [0.2, 1.55, 3.1], look: [0, 1.4, -1.2], fov: 38 }, dof: 0.001,
    update: (t) => { showPhones(false); leoN.group.visible = true; leoN.at(0, 0, -1.2); act(leoN, t, [{ t: 0, pose: 'shrug', expr: 'thinking', extra: ['phone'] }, { t: Le(10) + 0.2, pose: 'thumbsUp', expr: 'wink', extra: ['phone'] }]); },
    over: (lt, d, t) => { stamp('BROKEN?', 540, 280, 110, '#e8453c', -0.04, (t - w(10, 9)) / 0.4); stamp('OR JUST LOOKS OLD?', 540, 460, 84, '#2f78e8', 0.03, (t - w(10, 13)) / 0.4); note('Simplified history · not financial advice', 540, 1740, 26); } });
  cue(Ls(10), 'whoosh', { gain: 0.5 }); cue(w(10, 1), 'pop', { gain: 0.6 }); cue(w(10, 4), 'pop', { gain: 0.6 }); cue(w(10, 9), 'slam', { gain: 0.8 }); cue(w(10, 13), 'slam', { gain: 0.8 }); cue(Le(10), 'sparkle', { gain: 0.6, dur: 1.4 });

  D.S.sort((a, b) => a.at - b.at); return { shots: D.S, cues: CUES };
}
