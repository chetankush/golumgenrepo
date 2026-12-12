// "WHAT IF YOU RENTED YOUR HOUSE TO YOURSELF?" (Augusta Rule). Leo = you, Nastya = the tax inspector.
// Shot grammar copied from the reference style: ONE 3D town (day + night) shot from many angles (drone, street low, tilt-up, close-ups, macro props),
// quick cuts every ~1-2 s that land on word positions, plus bright colour studios for the explainer beats. No bloom.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd, lineWords } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import { V3, INK, YEL, GRN, RED, BLU, loadViews, backdrop, bx, cy, sp, canvasPlane, sign, lights, tree, lamp, desk, laptop, plant, room, usHouse, LEO, NASTYA, person, act, pill, outText, stamp, step, check, director } from './kit.js';

const W_ = (w, l, fb = 0.3) => { try { return Wd(w, l); } catch (e) { return L(l) + fb; } };
const Wn = (line, n) => { const w = lineWords(line)[n]; return w ? w.s : L(line) + n * 0.3; };   // start time of the n-th word of a line
export async function loadAssets() { loadViews(['day', 'dusk']); }
const GOLD = () => new THREE.MeshStandardMaterial({ color: '#f3c044', metalness: 0.8, roughness: 0.3 });
const note = (txt, x, y, size = 30) => { ctx.save(); ctx.font = `800 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.strokeText(txt, x, y); ctx.fillStyle = '#fff'; ctx.fillText(txt, x, y); ctx.restore(); };
const D0 = new THREE.Object3D();
function crowd(scene, look, spots, { h = 1.6, pose = 'standing', expr = 'happy', extra, tint = '#ffffff' } = {}) {
  const tk = person(look, h, 1); tk.set({ pose, expr, extra }); tk.mat.color.set(tint);
  const gs = spots.map(([x, y, z], i) => { const g = new THREE.Group(); g.position.set(x, y, z); g.add(new THREE.Mesh(tk.mesh.geometry, tk.mat)); g.userData.y0 = y; g.userData.i = i; scene.add(g); return g; });
  return { tk, gs, face(cam) { gs.forEach((g) => { g.rotation.y = Math.atan2(cam.position.x - g.position.x, cam.position.z - g.position.z); }); }, bob(t, amp = 0) { gs.forEach((g) => { g.position.y = g.userData.y0 + Math.abs(Math.sin(t * 7 + g.userData.i * 1.7)) * amp; }); } };
}
function coins(scene, n, r = 0.09, h = 0.026) { const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(r, r, h, 20), GOLD(), n); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; }
function studio(E, bg, floor, wall) { const S = new THREE.Scene(); S.background = new THREE.Color(bg); S.environment = E.envMap; S.environmentIntensity = 0.3; bx(30, 0.05, 30, floor, 0, 0, -3, S); bx(20, 8, 0.2, wall, 0, 4, -5.2, S); lights(S, { keyI: 2.0, keyPos: [1.5, 6, 5], hemi: 1.6, sky: '#ffffff', ground: '#e9e2ff' }); return S; }

// ── the 3D town ──
const WT = {};
function winTex(color, cols, rows, night) {
  const k = [color, cols, rows, night].join(); if (WT[k]) return WT[k];
  const c = document.createElement('canvas'); c.width = 64 * cols; c.height = 64 * rows; const g = c.getContext('2d'), m = document.createElement('canvas'); m.width = c.width; m.height = c.height; const gm = m.getContext('2d');
  g.fillStyle = color; g.fillRect(0, 0, c.width, c.height); gm.fillStyle = '#000'; gm.fillRect(0, 0, m.width, m.height);
  for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) { const lit = night && rnd(r * 31 + q * 7 + cols) > 0.35; g.fillStyle = lit ? '#ffd86b' : night ? '#3b4a8a' : '#bfe6ff'; g.fillRect(q * 64 + 14, r * 64 + 12, 36, 40); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(q * 64 + 14, r * 64 + 50, 36, 4); g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(q * 64 + 10, r * 64 + 8, 44, 4); if (lit) { gm.fillStyle = '#ffffff'; gm.fillRect(q * 64 + 14, r * 64 + 12, 36, 40); } }
  const t = new THREE.CanvasTexture(c), tm = new THREE.CanvasTexture(m); t.colorSpace = tm.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return (WT[k] = { t, tm });
}
function building(S, x, z, w, h, d, color, night) {
  const { t, tm } = winTex(color, Math.max(2, Math.round(w / 1.2)), Math.max(2, Math.round(h / 1.3)), night);
  const side = new THREE.MeshStandardMaterial({ map: t, emissiveMap: night ? tm : null, emissive: night ? '#ffffff' : '#000000', emissiveIntensity: night ? 0.9 : 0, roughness: 0.9 }), top = new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), [side, side, top, top, side, side]); m.position.set(x, h / 2, z); m.castShadow = m.receiveShadow = true; S.add(m);
  bx(w + 0.3, 0.25, d + 0.3, '#ffffff', x, h + 0.12, z, S); if (h > 7) cy(0.5, 0.5, 0.9, '#8a8f9a', x + w * 0.2, h + 0.7, z, S, 10); return m;
}
function car(S, x, z, color, ry = 0) { const g = new THREE.Group(); bx(1.0, 0.5, 2.0, color, 0, 0.5, 0, g); bx(0.88, 0.42, 1.0, color, 0, 0.95, -0.1, g); bx(0.9, 0.3, 0.9, '#9fd8ff', 0, 0.97, -0.1, g); [[-0.5, 0.65], [0.5, 0.65], [-0.5, -0.65], [0.5, -0.65]].forEach(([a, b]) => { const w = cy(0.22, 0.22, 0.16, '#1b1b22', a, 0.22, b, g, 14); w.rotation.z = Math.PI / 2; }); g.position.set(x, 0, z); g.rotation.y = ry; S.add(g); return g; }
function town(E, night) {
  const S = new THREE.Scene(); S.environment = E.envMap; S.environmentIntensity = night ? 0.3 : 0.5;
  if (night) { S.background = new THREE.Color('#241a6b'); S.fog = new THREE.Fog('#2b2080', 40, 150); [[-9, 26, -40, 0.18], [14, 22, -42, 0.12], [-18, 30, -44, 0.1], [4, 34, -46, 0.14], [20, 28, -40, 0.1]].forEach(([x, y, z, r]) => { const st = new THREE.Mesh(new THREE.SphereGeometry(r, 8, 6), new THREE.MeshBasicMaterial({ color: '#fff6c2', toneMapped: false, fog: false })); st.position.set(x, y, z); S.add(st); }); const mo = new THREE.Mesh(new THREE.SphereGeometry(2.2, 24, 18), new THREE.MeshBasicMaterial({ color: '#fff0a8', toneMapped: false, fog: false })); mo.position.set(-16, 24, -46); S.add(mo); }
  else { S.background = new THREE.Color('#79c8ff'); S.fog = new THREE.Fog('#cfeaff', 50, 170); backdrop(S, 'day', { z: -52, w: 130, h: 60, y: 20, tint: 1.0 }).material.fog = false; }
  bx(300, 0.1, 300, night ? '#2fb86a' : '#5fd36f', 0, -0.05, -40, S);
  bx(7, 0.06, 110, night ? '#3d4572' : '#5b6478', 0, 0.01, -25, S); bx(70, 0.06, 6.5, night ? '#3d4572' : '#5b6478', 0, 0.012, -14, S);
  [-4.8, 4.8].forEach((x) => bx(2.6, 0.12, 110, night ? '#8b86c8' : '#ffe3a6', x, 0.06, -25, S)); for (let i = 0; i < 8; i++) bx(0.7, 0.07, 3.8, '#ffffff', -2.4 + i * 0.7, 0.04, -5, S);
  for (let z = 6; z > -40; z -= 3.2) bx(0.18, 0.065, 1.4, '#ffd43b', 0, 0.04, z, S);
  const P = night ? ['#7a4fd8', '#1f9aa8', '#d9547f', '#3b6fe0', '#e0873a', '#8a5bd6'] : ['#ff9ecb', '#1fd1bd', '#ffc83d', '#4aa3ff', '#ff7a3d', '#a98bff'];
  building(S, -9.6, -4, 6.6, 5.2, 6, P[0], night); building(S, -9.6, -21, 6.6, 8, 8, P[3], night); building(S, -9.6, -30, 6.6, 6.5, 8, P[2], night); building(S, -9.6, 5, 6.6, 7, 6, P[4], night);
  building(S, 9.6, -4, 6.6, 10, 6, P[1], night); building(S, 9.6, -21, 6.6, 7, 8, P[2], night); building(S, 9.6, -30, 6.6, 11, 8, P[5], night); building(S, 9.6, 5, 6.6, 6, 6, P[3], night);
  [[-19, -8, 6, 14, P[1]], [-19, -26, 7, 11, P[5]], [19, -9, 6, 16, P[0]], [19, -28, 7, 12, P[4]], [-18, 8, 6, 10, P[2]], [18, 9, 6, 13, P[3]]].forEach(([x, z, w, h, c]) => building(S, x, z, w, h, 7, c, night));
  const bs = sign("LEO'S\nBAKERY", { w: 3.6, h: 1.3, bg: '#5a3a24', fg: '#ffe08a' }); bs.position.set(-6.25, 4.0, -4); bs.rotation.y = Math.PI / 2; S.add(bs); bx(0.9, 0.14, 5.0, '#ff3d6e', -6.0, 2.9, -4, S).rotation.z = -0.35; bx(0.1, 2.0, 2.4, '#ffe9b0', -6.28, 1.4, -4, S, { emissive: night ? '#ffcf7a' : '#000000', emissiveIntensity: night ? 0.8 : 0 });
  const ts = sign('TAX\nOFFICE', { w: 3.6, h: 1.4, bg: '#0d4d5c', fg: '#ffffff' }); ts.position.set(6.25, 8.4, -4); ts.rotation.y = -Math.PI / 2; S.add(ts); bx(0.12, 2.1, 1.1, '#0d4d5c', 6.3, 1.05, -4, S);
  [[-3.4, 12], [3.4, 12], [-3.4, -8], [3.4, -9], [-3.4, -17], [3.4, -18], [-3.4, -27], [3.4, -27]].forEach(([x, z]) => { const l = lamp(3.2); l.position.set(x, 0, z); if (x > 0) l.rotation.y = Math.PI; S.add(l); });
  [[-5.4, 1.5], [5.4, 0.5], [5.4, -12], [-5.6, -13], [-5.4, -24], [5.5, -25]].forEach(([x, z]) => { const t = tree(0.8, night ? '#2fb86a' : '#3fc96a'); t.position.set(x, 0, z); S.add(t); });
  car(S, 1.8, -3, '#ff3b30'); car(S, -1.8, -10, '#ffd21f', Math.PI); car(S, 1.8, -23, '#2f78e8'); car(S, -1.8, -30, '#ff9500', Math.PI); car(S, 1.8, 6, '#1fd1bd');
  // Leo's house on the hill at the end of the street
  bx(20, 3, 14, night ? '#2fb86a' : '#4fd06a', 0, 1.5, -39, S); bx(2.4, 0.1, 9, '#ffe3a6', 0, 3.03, -29.8, S); bx(3.0, 3.0, 8, '#4fd06a', 0, 1.5, -29.5, S); bx(2.6, 0.14, 6, '#ffe3a6', 0, 0.2, -27, S);
  const house = usHouse({ wall: night ? '#e8d19a' : '#ffe9a8', roof: '#ff5a4e', door: '#1f8bff' }); house.position.set(0, 3.0, -37); S.add(house);
  [[-6, 3, -33], [6, 3, -33], [-8, 3, -38], [8, 3, -38]].forEach(([x, y, z]) => { const t = tree(1.0, night ? '#2fb86a' : '#3fc96a'); t.position.set(x, y, z); S.add(t); });
  if (night) { lights(S, { key: '#9db8ff', keyI: 1.1, keyPos: [-8, 14, 10], hemi: 1.0, sky: '#7e8cff', ground: '#3a2f8f', box: 30, at: [0, 0, -14] }); [[-3.4, 3.4, -8], [3.4, 3.4, -9], [0, 6.0, -33]].forEach(([x, y, z]) => { const p = new THREE.PointLight('#ffcf7a', 12, 14, 1.6); p.position.set(x, y, z); S.add(p); }); }
  else lights(S, { key: '#fff4dc', keyI: 2.3, keyPos: [-10, 18, 12], hemi: 1.5, sky: '#eaf7ff', ground: '#8fe08f', box: 34, at: [0, 0, -14] });
  return S;
}

export function buildShots(E) {
  const D = director(E, camera), add = D.add, CUES = [], cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const Ls = (i) => L(i) - 0.03, w = Wn;
  const TD = town(E, false), TN = town(E, true);
  const leoT = person(LEO), nasT = person(NASTYA, 1.62), leoN = person(LEO), nasN = person(NASTYA, 1.62); TD.add(leoT.group, nasT.group); TN.add(leoN.group, nasN.group);
  const keyM = (() => { const g = new THREE.Group(), km = new THREE.MeshStandardMaterial({ color: '#f3c044', metalness: 0.5, roughness: 0.35 }); const r = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.12, 12, 28), km); r.position.y = 0.6; g.add(r); const sh = new THREE.Mesh(new THREE.BoxGeometry(0.17, 1.2, 0.14), km); sh.position.y = -0.35; g.add(sh); [-0.5, -0.75].forEach((y) => { const t = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.15, 0.14), km); t.position.set(0.25, y, 0); g.add(t); }); g.position.set(0, 9.2, -37); return g; })(); TD.add(keyM);
  // flip-digit marquee with a bulb frame ("DAYS RENTED"), standing on the hill
  const mq = canvasPlane(3.4, 2.2, 260); mq.position.set(-3.4, 4.9, -29.45); TD.add(mq); bx(3.7, 2.5, 0.14, '#0b6b2e', -3.4, 4.9, -29.58, TD); [-4.9, -1.9].forEach((x) => bx(0.18, 1.3, 0.18, '#444b55', x, 3.3, -29.7, TD));
  for (let i = 0; i < 44; i++) { const a = i / 44, u = a < 0.25 ? a * 4 : a < 0.5 ? 1 : a < 0.75 ? 1 - (a - 0.5) * 4 : 0, v = a < 0.25 ? 0 : a < 0.5 ? (a - 0.25) * 4 : a < 0.75 ? 1 : 1 - (a - 0.75) * 4; const bu = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: i % 2 ? '#fff3b0' : '#ffffff', toneMapped: false, fog: false })); bu.position.set(-3.4 - 1.78 + u * 3.56, 4.9 - 1.18 + v * 2.36, -29.36); TD.add(bu); }
  const drawMarq = (t, t0, t1) => { const n = Math.floor(14 * clamp((t - t0) / Math.max(0.3, t1 - t0)) + 0.0001); mq.draw((g, W, H) => { g.fillStyle = '#16a34a'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${H * 0.17}px Inter`; g.fillText('DAYS RENTED', W / 2, H * 0.18); g.fillStyle = '#10151f'; g.beginPath(); g.roundRect(W * 0.28, H * 0.34, W * 0.44, H * 0.5, 20); g.fill(); g.fillStyle = '#fff'; g.font = `900 ${H * 0.42}px Inter`; g.fillText(String(Math.min(14, n)), W / 2, H * 0.6); g.fillStyle = '#ffffff'; g.fillRect(W * 0.28, H * 0.59, W * 0.44, 4); g.font = `800 ${H * 0.07}px Inter`; g.fillStyle = '#d7ffe3'; g.fillText('OF 14 TAX-FREE DAYS', W / 2, H * 0.92); }); };

  // ── office with the coin pile ──
  const OR = room({ wall: '#7fd8ff', floor: '#ffc27a', w: 12, depth: 7, h: 3.8, view: 'day', winX: 3.6 }); const OS = OR.scene; OS.environment = E.envMap; OS.environmentIntensity = 0.5;
  lights(OS, { keyI: 2.4, keyPos: [3, 7, 5], hemi: 1.5, box: 10 });
  [[-3.4, -5.6], [3.6, -5.6]].forEach(([x, z]) => { const dk = desk(1.3, '#c99a66'); dk.position.set(x, 0, z); OS.add(dk); const lp = laptop(1.0); lp.position.set(x, 0.79, z - 0.05); lp.rotation.y = Math.PI; OS.add(lp); }); const plO = plant(); plO.position.set(-5.2, 0, -5.0); OS.add(plO);
  const NC = 900, pile = coins(OS, NC), pileP = []; for (let i = 0; i < NC; i++) { const r = Math.sqrt(rnd(i)) * 1.35, a = rnd(i + 5) * 6.283, y = Math.max(0, 1.15 * (1 - r / 1.35)) * (0.75 + 0.25 * rnd(i + 9)); pileP.push({ x: Math.cos(a) * r, z: -2.6 + Math.sin(a) * r * 0.85, y, rx: (rnd(i + 2) - 0.5) * 1.2, rz: (rnd(i + 4) - 0.5) * 1.2 }); }
  const growPile = (k, full = 1) => { const n = Math.max(1, Math.floor(NC * clamp(k * 1.3) * full)), rs = (0.35 + 0.65 * eo(k)) * (0.6 + 0.4 * full), hs = eo(k) * (0.4 + 0.6 * full); for (let i = 0; i < n; i++) { const p = pileP[i]; D0.position.set(p.x * rs, p.y * hs + 0.013, -2.6 + (p.z + 2.6) * rs); D0.rotation.set(p.rx, 0, p.rz); D0.updateMatrix(); pile.setMatrixAt(i, D0.matrix); } pile.count = n; pile.instanceMatrix.needsUpdate = true; };
  const leoO = person(LEO), nasO = person(NASTYA, 1.62); OS.add(leoO.group, nasO.group);

  // ── boardroom ──
  const BR = room({ wall: '#ffd84d', floor: '#c9803f', w: 9, depth: 5, h: 3.6, view: 'day', winX: 2.6 }); const RS = BR.scene; RS.environment = E.envMap; RS.environmentIntensity = 0.35;
  lights(RS, { keyI: 2.3, keyPos: [2.5, 6, 4], hemi: 1.6 });
  const bsign = sign('BOARD\nMEETING', { w: 1.5, h: 0.8, bg: '#1f3b5c', fg: '#ffe08a' }); bsign.position.set(-1.5, 2.2, -4.85); RS.add(bsign);
  const tbl = desk(3.2, '#7a5236'); tbl.position.set(0, 0, -2.9); tbl.scale.set(1, 1, 1.5); RS.add(tbl); [-1.1, 0, 1.1].forEach((x) => { const lp = laptop(0.9); lp.position.set(x, 0.79, -2.9); lp.rotation.y = Math.PI; RS.add(lp); });
  const crowdR = crowd(RS, LEO, [[-1.3, 0, -3.9], [-0.45, 0, -4.0], [0.45, 0, -4.0], [1.3, 0, -3.9]], { h: 1.55, pose: 'standing', expr: 'happy' }); const leoR = person(LEO); RS.add(leoR.group);
  const cashR = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 0.01, 0.1), new THREE.MeshBasicMaterial({ color: '#59c27a', toneMapped: false }), 40); cashR.frustumCulled = false; RS.add(cashR);
  const rain = (t, t0) => { const lt = t - t0; cashR.visible = lt > 0; if (lt <= 0) return; for (let i = 0; i < 40; i++) { const y = 5.5 - ((lt * (1.4 + rnd(i) * 1.2) + rnd(i + 3) * 5) % 5.5); D0.position.set(-1.6 + rnd(i + 7) * 3.2, y, -2.4 - rnd(i + 11) * 1.2); D0.rotation.set(lt * 2 + i, lt * 3 + i, 0); D0.updateMatrix(); cashR.setMatrixAt(i, D0.matrix); } cashR.instanceMatrix.needsUpdate = true; };

  // ── violet chart studio ──
  const CS = studio(E, '#7c5cff', '#5a3fd8', '#8f73ff'); const chart = canvasPlane(1.4, 1.7, 700); chart.position.set(0.4, 1.9, -2.6); CS.add(chart); bx(1.5, 1.8, 0.06, '#ffffff', 0.4, 1.9, -2.66, CS);
  const drawChart = (t, tLess, tTax) => { const a = eo(clamp((t - tLess) / 0.8)), b = eo(clamp((t - tTax) / 0.8)); chart.draw((g, W, H) => { g.fillStyle = '#f4f1e6'; g.fillRect(0, 0, W, H); g.fillStyle = '#1f3b5c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${H * 0.07}px Inter`; g.fillText('YOUR COMPANY', W / 2, H * 0.08);
    const bar = (cx, val, col, label, lab2) => { const bw = W * 0.3, base = H * 0.8, hh = H * 0.5; g.fillStyle = '#dcd6c6'; g.fillRect(cx - bw / 2, base - hh, bw, hh); g.fillStyle = col; g.fillRect(cx - bw / 2, base - hh * val, bw, hh * val); g.fillStyle = '#1f3b5c'; g.font = `900 ${H * 0.06}px Inter`; g.fillText(label, cx, base + H * 0.06); g.font = `800 ${H * 0.05}px Inter`; g.fillText(lab2, cx, base + H * 0.12); };
    bar(W * 0.27, 1 - 0.45 * a, '#2fb86a', 'PROFIT', a > 0.5 ? 'LESS' : ''); bar(W * 0.73, 1 - 0.55 * b, '#e8453c', 'TAX BILL', b > 0.5 ? 'LESS' : ''); }); };
  const leoC = person(LEO); CS.add(leoC.group);

  // ── orange calendar studio ──
  const KS = studio(E, '#ff9a3c', '#e8731a', '#ffb25e'); const cal = canvasPlane(1.3, 1.5, 800); cal.position.set(0.4, 1.85, -2.6); KS.add(cal); bx(1.4, 1.6, 0.06, '#ffffff', 0.4, 1.85, -2.66, KS);
  const drawCal = (t, t0, t1) => cal.draw((g, W, H) => { g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, W, H); g.fillStyle = '#e8453c'; g.fillRect(0, 0, W, H * 0.16); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${H * 0.085}px Inter`; g.fillText('YOUR YEAR', W / 2, H * 0.08);
    g.fillStyle = '#7a7a86'; g.font = `800 ${H * 0.04}px Inter`; 'MTWTFSS'.split('').forEach((c, i) => g.fillText(c, W * (0.1 + i * 0.133), H * 0.2));
    for (let d = 0; d < 35; d++) { const c = d % 7, r = Math.floor(d / 7), x = W * (0.1 + c * 0.133), y = H * (0.3 + r * 0.14), n = d + 1; if (n > 30) continue; g.fillStyle = '#d7d3c6'; g.fillRect(x - W * 0.056, y - H * 0.055, W * 0.112, H * 0.11); g.fillStyle = '#3a3a48'; g.font = `800 ${H * 0.04}px Inter`; g.fillText(String(n), x, y);
      if (n <= 14) { const k = clamp((t - lerp(t0, t1, (n - 1) / 14)) / 0.18); if (k > 0) { g.strokeStyle = '#e8453c'; g.lineWidth = W * 0.02; g.lineCap = 'round'; const s = W * 0.045 * eob(k); g.beginPath(); g.moveTo(x - s, y - s); g.lineTo(x + s, y + s); g.moveTo(x + s, y - s); g.lineTo(x - s, y + s); g.stroke(); } } } });
  const leoK = person(LEO); KS.add(leoK.group);

  // ── teal checklist studio ──
  const AS = studio(E, '#19c3d6', '#0e9bb0', '#3fdcee'); const lst = canvasPlane(1.35, 1.6, 700); lst.position.set(0, 1.9, -2.6); AS.add(lst); bx(1.45, 1.7, 0.06, '#ffffff', 0, 1.9, -2.66, AS);
  const drawList = (t, ts) => lst.draw((g, W, H) => { g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H); g.fillStyle = '#2f78e8'; g.fillRect(0, 0, W, H * 0.17); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${H * 0.075}px Inter`; g.fillText("IT'S LEGAL IF…", W / 2, H * 0.085);
    ['REAL MEETINGS', 'FAIR PRICE', 'KEEP RECORDS'].forEach((lb, i) => { const y = H * (0.34 + i * 0.22), k = clamp((t - ts[i]) / 0.3); g.fillStyle = '#eef3ff'; g.beginPath(); g.roundRect(W * 0.06, y - H * 0.08, W * 0.88, H * 0.16, 18); g.fill(); g.strokeStyle = '#2f78e8'; g.lineWidth = 6; g.strokeRect(W * 0.1, y - H * 0.045, H * 0.09, H * 0.09); g.fillStyle = '#1f3b5c'; g.textAlign = 'left'; g.font = `900 ${H * 0.06}px Inter`; g.fillText(lb, W * 0.27, y + 3);
      if (k > 0) { g.strokeStyle = '#2fb86a'; g.lineWidth = 16; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath(); g.moveTo(W * 0.115, y); g.lineTo(lerp(W * 0.115, W * 0.15, clamp(k * 2)), lerp(y, y + H * 0.04, clamp(k * 2))); if (k > 0.5) g.lineTo(lerp(W * 0.15, W * 0.2, (k - 0.5) * 2), lerp(y + H * 0.04, y - H * 0.07, (k - 0.5) * 2)); g.stroke(); } }); });
  const leoA = person(LEO), nasA = person(NASTYA, 1.62); AS.add(leoA.group, nasA.group);

  // helper: put people in/out of the town scenes
  const townPeople = (leoV, nasV, t = 0) => { leoT.group.visible = !!leoV; nasT.group.visible = !!nasV; drawMarq(t, Ls(6), w(6, 2)); };

  // ════════════ L0 · hook: drone swoop → key over the house → Leo (you) ════════════
  add({ id: 'aerial-swoop', at: 0, scene: TD, people: [], tr: 'cut', cam: { from: [16, 36, 24], to: [4, 10, -4], look: [0, 4, -34], look2: [0, 4.5, -35], fov: 50, fov2: 42 }, dof: 0.0002,
    update: (t) => { keyM.position.y = 9.0 + Math.sin(t * 2) * 0.25; keyM.rotation.y = t * 1.6; townPeople(0, 0, t); },
    over: (lt, d, t) => { pill('WHAT IF YOU', 540, 280, '#fff', INK, 66, eob(clamp((t - w(0, 0)) / 0.3)), -0.03); } });
  add({ id: 'key-hill', at: w(0, 4) - 0.05, scene: TD, people: [], tr: 'whip', cam: { from: [-3.5, 1.2, -17], to: [-1.5, 2.8, -23], look: [0, 6, -37], look2: [0, 7.2, -37], fov: 48, fov2: 44 }, dof: 0.0003,
    update: (t) => { keyM.position.y = 9.0 + Math.sin(t * 2) * 0.25; keyM.rotation.y = t * 1.6; townPeople(0, 0, t); },
    over: (lt, d, t) => { pill('RENTED YOUR HOUSE', 540, 280, YEL, INK, 58, eob(clamp((t - w(0, 4)) / 0.3)), 0.03); pill('TO YOURSELF?', 540, 410, '#ff5a4e', '#fff', 62, eob(clamp((t - w(0, 8)) / 0.3)), -0.03); } });
  add({ id: 'leo-grin', at: w(0, 9) - 0.05, scene: TD, people: [leoT], tr: 'flash', cam: { from: [0.8, 1.6, 4.6], to: [0.4, 1.65, 3.5], look: [0, 1.4, 1.2], fov: 38 }, dof: 0.001,
    update: (t) => { keyM.position.y = -30; townPeople(1, 0, t); leoT.at(0, 0, 1.0); act(leoT, t, [{ t: 0, pose: 'thumbsUp', expr: 'grin' }], 0.2); },
    over: (lt, d, t) => { pill('AND PAY…', 540, 290, '#fff', INK, 56, eob(clamp((lt - 0.05) / 0.3)), -0.03); stamp('ZERO TAX', 540, 440, 130, GRN, -0.05, (t - w(0, 11)) / 0.4); } });
  cue(0.15, 'whoosh', { gain: 0.5, dur: 1.4 }); cue(w(0, 0), 'pop', { gain: 0.5 }); cue(w(0, 4), 'pop', { gain: 0.6 }); cue(w(0, 8), 'pop', { gain: 0.6 }); cue(w(0, 11), 'slam', { gain: 0.9 });

  // ════════════ L1 · imagine you're Leo: bakery (low) → sign tilt → house on the hill (crane) ════════════
  add({ id: 'bakery-low', at: Ls(1), scene: TD, people: [leoT], tr: 'whip', cam: { from: [0.6, 0.5, 0.8], to: [-0.6, 0.9, -0.6], look: [-4.6, 2.0, -3.4], look2: [-4.8, 2.4, -3.6], fov: 54, fov2: 50 }, dof: 0.0005,
    update: (t) => { keyM.position.y = -30; townPeople(1, 0, t); leoT.at(-3.4, 0, -2.2); act(leoT, t, [{ t: 0, pose: 'wave', expr: 'happy' }, { t: w(1, 3), pose: 'thumbsUp', expr: 'grin', extra: ['cup'] }], 0.3); },
    over: (lt, d, t) => { stamp("YOU'RE LEO", 540, 300, 112, BLU, -0.04, (t - w(1, 2)) / 0.4); } });
  add({ id: 'bakery-sign', at: w(1, 4), scene: TD, people: [leoT], tr: 'cut', cam: { from: [-2.2, 1.6, -1.2], to: [-3.6, 2.6, -2.6], look: [-6.2, 4.2, -4], look2: [-6.2, 4.7, -4], fov: 50, fov2: 46 }, dof: 0.0006,
    update: (t) => { townPeople(0, 0, t); },
    over: (lt, d, t) => { pill('YOUR BAKERY COMPANY', 540, 290, YEL, INK, 54, eob(clamp((t - w(1, 6)) / 0.3)), 0.03); } });
  add({ id: 'hill-crane', at: w(1, 8), scene: TD, people: [], tr: 'whip', cam: { from: [-4, 1, 6], to: [0, 13, -8], look: [0, 4, -37], look2: [0, 5, -37], fov: 44, fov2: 42 }, dof: 0.0003,
    update: (t) => { keyM.position.y = -30; townPeople(0, 0, t); },
    over: (lt, d, t) => { pill('A BIG HOUSE', 540, 290, '#fff', INK, 58, eob(clamp((t - w(1, 11)) / 0.3)), -0.03); pill('ON THE HILL', 540, 420, GRN, '#fff', 60, eob(clamp((t - w(1, 14)) / 0.3)), 0.03); } });
  cue(Ls(1), 'whoosh', { gain: 0.5 }); cue(w(1, 2), 'slam', { gain: 0.7 }); cue(w(1, 6), 'pop', { gain: 0.6 }); cue(w(1, 11), 'pop', { gain: 0.5 }); cue(w(1, 14), 'pop', { gain: 0.6 });

  // ════════════ L2 · the tax office takes a bite ════════════
  add({ id: 'tax-office-tilt', at: Ls(2), scene: TD, people: [], tr: 'whip', cam: { from: [1.5, 0.4, 3.5], to: [3.2, 1.4, 0.0], look: [6.2, 3.0, -4], look2: [6.2, 9.0, -4], fov: 56, fov2: 50 }, dof: 0.0005,
    update: (t) => { townPeople(0, 0, t); },
    over: (lt, d, t) => { pill('EVERY YEAR', 540, 290, '#fff', INK, 56, eob(clamp((t - w(2, 0)) / 0.3)), -0.03); pill('THE TAX OFFICE', 540, 420, RED, '#fff', 60, eob(clamp((t - w(2, 3)) / 0.3)), 0.03); } });
  add({ id: 'nastya-clip', at: w(2, 5), scene: TD, people: [nasT], tr: 'cut', cam: { from: [1.2, 1.4, -0.2], to: [2.0, 1.5, -0.9], look: [4.4, 1.3, -3.5], fov: 40 }, dof: 0.0012,
    update: (t) => { townPeople(0, 1, t); nasT.at(4.4, 0, -3.4); act(nasT, t, [{ t: 0, pose: 'pointing', expr: 'smug', extra: ['clip', 'lanyard'] }], 1.2, { flip: true }); },
    over: (lt, d, t) => { pill('TAKES A BITE', 540, 290, RED, '#fff', 60, eob(clamp((lt - 0.05) / 0.3)), -0.03); } });
  add({ id: 'pile-bite', at: w(2, 8), scene: OS, people: [leoO, nasO], tr: 'flash', cam: { from: [0.6, 2.6, 5.4], to: [0.2, 1.7, 4.0], look: [0, 0.9, -1.8], fov: 46, fov2: 44 }, dof: 0.0008,
    update: (t) => { const bite = eo(clamp((t - w(2, 8)) / 0.5)); growPile(1, 1 - 0.4 * bite); leoO.group.visible = nasO.group.visible = true; leoO.at(0.75, 0, -1.2); nasO.at(-0.75, 0, -1.3); act(leoO, t, [{ t: 0, pose: 'thumbsUp', expr: 'grin', extra: ['bag'] }, { t: w(2, 8), pose: 'shrug', expr: 'worried', extra: ['bag'] }], 0.3); act(nasO, t, [{ t: 0, pose: 'pointing', expr: 'smug', extra: ['clip', 'lanyard'] }], 1.2, { flip: true }); },
    over: (lt, d, t) => { pill('OF YOUR PROFIT', 540, 290, '#fff', INK, 56, eob(clamp((t - w(2, 10)) / 0.3)), -0.03); stamp('TAX BITE', 540, 440, 110, RED, -0.05, (t - w(2, 8)) / 0.4); } });
  cue(Ls(2), 'whoosh', { gain: 0.5 }); cue(w(2, 3), 'pop', { gain: 0.6 }); cue(w(2, 5), 'pop', { gain: 0.5 }); cue(w(2, 8), 'slam', { gain: 0.8 }); cue(w(2, 8) + 0.1, 'thud', { gain: 0.5 });

  // ════════════ L3 · meetings at your house, $9,000 a day ════════════
  add({ id: 'boardroom-wide', at: Ls(3), scene: RS, people: [leoR, crowdR], tr: 'whip', cam: { from: [-1.6, 2.4, 5.4], to: [-0.4, 1.7, 4.0], look: [0, 1.1, -3.0], look2: [0, 1.3, -3.0], fov: 46, fov2: 44 }, dof: 0.0006,
    update: (t) => { rain(t, 1e9); leoR.at(0, 0, -1.9); crowdR.bob(t, 0.03); act(leoR, t, [{ t: 0, pose: 'standing', expr: 'smug' }, { t: w(3, 4), pose: 'pointing', expr: 'happy' }], 0.3); },
    over: (lt, d, t) => { pill('MEETINGS AT YOUR HOUSE', 540, 280, '#fff', INK, 52, eob(clamp((t - w(3, 4)) / 0.3)), -0.03); } });
  add({ id: 'house-push', at: w(3, 7), scene: TD, people: [], tr: 'cut', cam: { from: [2, 0.8, -19], to: [0.5, 2.6, -24], look: [0, 4.5, -37], look2: [0, 5.0, -37], fov: 48, fov2: 44 }, dof: 0.0004,
    update: (t) => { keyM.position.y = -30; townPeople(0, 0, t); },
    over: (lt, d, t) => { pill('YOUR HOUSE', 540, 290, BLU, '#fff', 62, eob(clamp((lt - 0.05) / 0.3)), 0.03); } });
  add({ id: 'boardroom-close', at: w(3, 9), scene: RS, people: [leoR, crowdR], tr: 'cut', cam: { from: [0.0, 1.55, 2.3], to: [0.0, 1.6, 1.7], look: [0, 1.45, -1.9], fov: 36 }, dof: 0.0014,
    update: (t) => { rain(t, w(3, 12)); leoR.at(0, 0, -1.9); crowdR.bob(t, 0.02); act(leoR, t, [{ t: 0, pose: 'thumbsUp', expr: 'grin', extra: ['cash'] }], 0.3); },
    over: (lt, d, t) => { pill('YOUR COMPANY PAYS YOU RENT', 540, 280, YEL, INK, 46, eob(clamp((t - w(3, 9)) / 0.3)), 0.02); stamp('$9,000 A DAY', 540, 440, 112, GRN, -0.04, (t - w(3, 12)) / 0.4); } });
  cue(Ls(3), 'whoosh', { gain: 0.5 }); cue(w(3, 4), 'pop', { gain: 0.5 }); cue(w(3, 7), 'pop', { gain: 0.5 }); cue(w(3, 9), 'pop', { gain: 0.6 }); cue(w(3, 12), 'slam', { gain: 0.8 }); cue(w(3, 12) + 0.1, 'sparkle', { gain: 0.5, dur: 1.0 });

  // ════════════ L4 · rent is a cost → less tax ════════════
  add({ id: 'chart', at: Ls(4), scene: CS, people: [leoC], tr: 'flash', cam: { from: [0.2, 1.9, 5.6], to: [0.2, 1.85, 4.6], look: [0.1, 1.8, -2.6], fov: 46 }, dof: 0.0006,
    update: (t) => { leoC.group.visible = true; drawChart(t, w(4, 10), w(4, 11)); leoC.at(-0.8, 0, -2.0); act(leoC, t, [{ t: 0, pose: 'pointing', expr: 'happy' }, { t: w(4, 10), pose: 'thumbsUp', expr: 'smug' }], 0.4); },
    over: (lt, d, t) => { pill('RENT = A COST', 540, 290, YEL, INK, 62, eob(clamp((t - w(4, 4)) / 0.3)), -0.03); } });
  add({ id: 'chart-close', at: w(4, 8), scene: CS, people: [leoC], tr: 'cut', cam: { from: [0.5, 1.9, 3.3], to: [0.5, 1.9, 2.7], look: [0.4, 1.85, -2.6], fov: 36 }, dof: 0.001,
    update: (t) => { drawChart(t, w(4, 10), w(4, 11)); leoC.group.visible = false; },
    over: (lt, d, t) => { pill('SO IT PAYS', 540, 290, '#fff', INK, 56, eob(clamp((lt - 0.05) / 0.3)), -0.03); pill('LESS TAX', 540, 420, RED, '#fff', 66, eob(clamp((t - w(4, 11)) / 0.3)), 0.03); } });
  cue(Ls(4), 'whoosh', { gain: 0.5 }); cue(w(4, 4), 'pop', { gain: 0.6 }); cue(w(4, 10), 'slide', { gain: 0.5, dur: 0.8 }); cue(w(4, 11), 'slide', { gain: 0.5, dur: 0.8 });

  // ════════════ L5 · and you? 14 days or fewer = tax-free ════════════
  add({ id: 'leo-think', at: Ls(5), scene: KS, people: [leoK], tr: 'whip', cam: { from: [-0.5, 1.6, 2.5], to: [-0.7, 1.62, 2.0], look: [-0.9, 1.5, -1.9], fov: 36 }, dof: 0.001,
    update: (t) => { leoK.group.visible = true; drawCal(t, w(5, 6), w(5, 6) + 2.0); leoK.at(-0.9, 0, -1.9); act(leoK, t, [{ t: 0, pose: 'thinking', expr: 'thinking' }], 0.4); },
    over: (lt, d, t) => { stamp('AND YOU?', 540, 300, 120, BLU, -0.04, (t - w(5, 1)) / 0.4); } });
  add({ id: 'calendar-14', at: w(5, 2), scene: KS, people: [leoK], tr: 'cut', cam: { from: [0.1, 1.6, 5.8], to: [0.15, 1.55, 4.8], look: [0.05, 1.5, -2.6], fov: 46 }, dof: 0.0006,
    update: (t) => { leoK.group.visible = true; drawCal(t, w(5, 6), w(5, 6) + 2.0); leoK.at(-0.9, 0, -1.9); act(leoK, t, [{ t: 0, pose: 'pointing', expr: 'happy' }], 0.4); },
    over: (lt, d, t) => { pill('RENT YOUR HOME', 540, 230, '#fff', INK, 58, eob(clamp((t - w(5, 2)) / 0.3)), -0.03); pill('14 DAYS OR FEWER', 540, 350, YEL, INK, 60, eob(clamp((t - w(5, 6)) / 0.3)), 0.03); } });
  add({ id: 'calendar-close', at: w(5, 10), scene: KS, people: [leoK], tr: 'flash', cam: { from: [0.4, 1.7, 3.8], to: [0.4, 1.75, 3.1], look: [0.4, 1.8, -2.6], fov: 36 }, dof: 0.0008,
    update: (t) => { drawCal(t, w(5, 6), w(5, 6) + 2.0); leoK.group.visible = false; },
    over: (lt, d, t) => { stamp('TAX-FREE', 540, 1180, 120, GRN, -0.05, (t - w(5, 14)) / 0.4); } });
  cue(Ls(5), 'whoosh', { gain: 0.5 }); cue(w(5, 1), 'pop', { gain: 0.5 }); cue(w(5, 6), 'pop', { gain: 0.7 }); for (let i = 0; i < 7; i++) cue(w(5, 6) + 0.3 + i * 0.25, 'tock', { gain: 0.6 }); cue(w(5, 14), 'slam', { gain: 0.8 });

  // ════════════ L6 · 14 days · $126,000 · zero tax ════════════
  add({ id: 'marquee-tilt', at: Ls(6), scene: TD, people: [], tr: 'whip', cam: { from: [-2.0, 0.8, -19], to: [-2.8, 2.6, -23.5], look: [-3.4, 4.0, -29.5], look2: [-3.4, 5.4, -29.5], fov: 54, fov2: 48 }, dof: 0.0004,
    update: (t) => { keyM.position.y = -30; townPeople(0, 0, t); drawMarq(t, Ls(6), w(6, 2)); },
    over: (lt, d, t) => { pill('14 DAYS', 540, 290, '#fff', INK, 66, eob(clamp((t - w(6, 0)) / 0.3)), -0.03); } });
  add({ id: 'pile-grow', at: w(6, 2), scene: OS, people: [leoO, nasO], tr: 'whip', cam: { from: [0.2, 7.0, 6.2], to: [0, 3.0, 4.2], look: [0, 0.5, -2.8], look2: [0, 0.9, -2.7], fov: 46, fov2: 42 }, dof: 0.0004,
    update: (t) => { growPile(clamp((t - w(6, 2)) / Math.max(0.5, w(6, 7) - w(6, 2)))); leoO.group.visible = nasO.group.visible = false; },
    over: (lt, d, t) => { const v = Math.round(126000 * eo(clamp((t - w(6, 2) - 0.1) / Math.max(0.5, w(6, 7) - w(6, 2) - 0.3)))); outText('$' + v.toLocaleString('en-US'), 540, 400, 124, '#59f08a', 0.02, 1); } });
  add({ id: 'you-rich', at: w(6, 7), scene: OS, people: [leoO, nasO], tr: 'cut', cam: { from: [0.5, 1.3, 3.8], to: [0.4, 1.4, 3.0], look: [0.3, 1.2, -1.3], fov: 42 }, dof: 0.0012,
    update: (t) => { growPile(1, 1); leoO.group.visible = true; nasO.group.visible = false; leoO.at(0.3, 0, -0.95); act(leoO, t, [{ t: 0, pose: 'jumping', expr: 'grin', extra: ['bag'] }], 0.3, { hop: true }); },
    over: (lt, d, t) => { outText('$126,000', 540, 300, 124, '#59f08a', 0.02, 1); stamp('ZERO TAX', 540, 470, 124, GRN, -0.05, (t - w(6, 7)) / 0.4); } });
  cue(Ls(6), 'whoosh', { gain: 0.5 }); cue(w(6, 0), 'pop', { gain: 0.6 }); cue(w(6, 2), 'sparkle', { gain: 0.5, dur: 1.0 }); cue(w(6, 7), 'slam', { gain: 0.9 });

  // ════════════ L7 · NIGHT: Nastya knocks. Don't panic. Show calendar + notes ════════════
  const knock = []; for (let i = 0; i < 6; i++) knock.push({ t: w(7, 6) - 0.3 + i * 0.22, pose: i % 2 ? 'standing' : 'pointing', expr: 'smug', extra: ['clip', 'lanyard'] });
  add({ id: 'night-street', at: Ls(7), scene: TN, people: [], tr: 'flash', cam: { from: [1.6, 1.7, 4], to: [0.5, 2.8, -14], look: [0, 4.0, -33], look2: [0, 4.4, -34], fov: 54, fov2: 46 }, dof: 0.0003,
    update: (t) => { leoN.group.visible = false; nasN.group.visible = false; },
    over: (lt, d, t) => { pill('THEN NASTYA', 540, 290, RED, '#fff', 60, eob(clamp((lt - 0.1) / 0.3)), -0.03); } });
  add({ id: 'door-knock', at: w(7, 3), scene: TN, people: [nasN, leoN], tr: 'cut', cam: { from: [0.1, 4.5, -26.2], to: [0.1, 4.55, -27.0], look: [0.1, 4.2, -33.4], fov: 46 }, dof: 0.0012,
    update: (t) => { nasN.group.visible = true; leoN.group.visible = t > w(7, 6) + 0.6; nasN.at(0.35, 3.0, -31.0); leoN.at(-0.45, 3.0, -31.0); act(nasN, t, knock, 1.2, { flip: true }); act(leoN, t, [{ t: 0, pose: 'standing', expr: 'worried' }], 0.3); },
    over: (lt, d, t) => { pill('FROM THE TAX OFFICE', 540, 290, RED, '#fff', 52, eob(clamp((lt - 0.05) / 0.3)), -0.03); if (t > w(7, 6) - 0.1) pill('KNOCK KNOCK', 540, 420, YEL, INK, 64, eob(clamp((t - w(7, 6)) / 0.25)), 0.03); } });
  add({ id: 'leo-worry', at: w(7, 7), scene: TN, people: [nasN, leoN], tr: 'flash', cam: { from: [-0.3, 4.5, -28.2], to: [-0.35, 4.55, -28.9], look: [-0.45, 4.45, -31], fov: 38 }, dof: 0.001,
    update: (t) => { nasN.group.visible = false; leoN.group.visible = true; leoN.at(-0.45, 3.0, -31.0); act(leoN, t, [{ t: 0, pose: 'standing', expr: 'worried' }, { t: w(7, 8) + 0.2, pose: 'thumbsUp', expr: 'smug' }], 0.3); },
    over: (lt, d, t) => { pill("DON'T PANIC", 540, 300, YEL, INK, 72, eob(clamp((t - w(7, 7)) / 0.3)), -0.03); } });
  add({ id: 'show-notes', at: w(7, 9), scene: TN, people: [nasN, leoN], tr: 'cut', cam: { from: [0.0, 4.6, -26.0], to: [0.0, 4.6, -26.8], look: [0, 4.3, -31.4], fov: 46 }, dof: 0.001,
    update: (t) => { nasN.group.visible = true; leoN.group.visible = true; nasN.at(0.45, 3.0, -31.0); leoN.at(-0.45, 3.0, -31.0); act(nasN, t, [{ t: 0, pose: 'standing', expr: 'smirk', extra: ['clip', 'lanyard'] }], 1.2, { flip: true }); act(leoN, t, [{ t: 0, pose: 'pointing', expr: 'smug', extra: ['book'] }], 0.3); },
    over: (lt, d, t) => { pill('SHOW HER YOUR CALENDAR', 540, 290, '#fff', INK, 48, eob(clamp((lt - 0.05) / 0.3)), -0.03); if (t > w(7, 13) - 0.1) pill('+ MEETING NOTES', 540, 420, GRN, '#fff', 58, eob(clamp((t - w(7, 13)) / 0.3)), 0.03); } });
  cue(Ls(7), 'whoosh', { gain: 0.5 }); cue(w(7, 1), 'pop', { gain: 0.5 }); for (let i = 0; i < 3; i++) cue(w(7, 6) - 0.3 + i * 0.44, 'tock', { gain: 1.0 }); cue(w(7, 7), 'pop', { gain: 0.6 }); cue(w(7, 9), 'pop', { gain: 0.6 }); cue(w(7, 13), 'pop', { gain: 0.6 });

  // ════════════ L8 · the Augusta Rule: the teal checklist ticks off ════════════
  const ticks = () => [w(8, 10), w(8, 14), w(8, 18)];
  add({ id: 'checklist-two', at: Ls(8), scene: AS, people: [leoA, nasA], tr: 'whip', cam: { from: [0.0, 1.9, 5.6], to: [0.0, 1.8, 4.7], look: [0, 1.6, -2.6], fov: 46 }, dof: 0.0006,
    update: (t) => { drawList(t, ticks()); leoA.at(-0.62, 0, -1.4); nasA.at(0.62, 0, -1.4); act(leoA, t, [{ t: 0, pose: 'standing', expr: 'happy' }], 0.4); act(nasA, t, [{ t: 0, pose: 'standing', expr: 'smirk', extra: ['clip', 'lanyard'] }], 1.3, { flip: true }); },
    over: (lt, d, t) => { stamp('THE AUGUSTA RULE', 540, 260, 84, BLU, -0.04, (t - w(8, 2)) / 0.4); note('US rule (IRC 280A(g)) · illustrative numbers · not tax advice', 540, 1760, 28); } });
  add({ id: 'checklist-close', at: w(8, 4), scene: AS, people: [leoA, nasA], tr: 'cut', cam: { from: [0.0, 1.9, 3.8], to: [0.0, 1.9, 3.0], look: [0, 1.9, -2.6], fov: 38 }, dof: 0.001,
    update: (t) => { drawList(t, ticks()); leoA.at(-0.62, 0, -1.4); nasA.at(0.62, 0, -1.4); act(leoA, t, [{ t: 0, pose: 'thumbsUp', expr: 'grin' }], 0.4); act(nasA, t, [{ t: 0, pose: 'standing', expr: 'smirk', extra: ['clip', 'lanyard'] }], 1.3, { flip: true }); },
    over: (lt, d, t) => { pill("IT'S LEGAL, IF…", 540, 250, '#fff', INK, 56, eob(clamp((t - w(8, 4)) / 0.3)), -0.02); note('US rule (IRC 280A(g)) · illustrative numbers · not tax advice', 540, 1760, 28); } });
  add({ id: 'nastya-thumbs', at: w(8, 16), scene: AS, people: [leoA, nasA], tr: 'flash', cam: { from: [0.4, 1.7, 3.0], to: [0.5, 1.7, 2.5], look: [0.62, 1.6, -1.4], fov: 36 }, dof: 0.001,
    update: (t) => { drawList(t, ticks()); leoA.at(-0.62, 0, -1.4); nasA.at(0.62, 0, -1.4); act(nasA, t, [{ t: 0, pose: 'thumbsUp', expr: 'happy', extra: ['clip', 'lanyard'] }], 1.3, { flip: true }); },
    over: (lt, d, t) => { stamp('LEGAL ✓', 540, 330, 120, GRN, -0.05, (t - w(8, 17)) / 0.4); note('US rule (IRC 280A(g)) · illustrative numbers · not tax advice', 540, 1760, 28); } });
  cue(Ls(8), 'whoosh', { gain: 0.5 }); cue(w(8, 2), 'slam', { gain: 0.8 }); cue(w(8, 4), 'pop', { gain: 0.6 }); cue(w(8, 10), 'pop', { gain: 0.7 }); cue(w(8, 14), 'pop', { gain: 0.7 }); cue(w(8, 18), 'pop', { gain: 0.7 });

  // ════════════ L9 · next year: crane out, "would you try it?" ════════════
  add({ id: 'crane-out', at: Ls(9), scene: TD, people: [leoT], tr: 'whip', cam: { from: [0.4, 4.6, -24.2], to: [6, 30, 10], look: [0, 4.2, -33], look2: [0, 6, -20], fov: 42, fov2: 48 }, dof: 0.0002,
    update: (t) => { keyM.position.set(0, 9.2 + Math.sin(t * 2) * 0.25, -37); keyM.rotation.y = t * 1.6; townPeople(1, 0, t); leoT.at(0.4, 3.0, -29.6); act(leoT, t, [{ t: 0, pose: 'wave', expr: 'happy' }], 0.3); },
    over: (lt, d, t) => { pill('NEXT YEAR: NEW CALENDAR', 540, 290, '#fff', INK, 50, eob(clamp((t - w(9, 0)) / 0.3)), -0.03); } });
  add({ id: 'leo-try', at: w(9, 5), scene: TD, people: [leoT], tr: 'cut', cam: { from: [0.6, 1.6, 4.2], to: [0.3, 1.65, 3.4], look: [0, 1.4, 1.0], fov: 38 }, dof: 0.001,
    update: (t) => { keyM.position.y = -30; townPeople(1, 0, t); leoT.at(0, 0, 1.0); act(leoT, t, [{ t: 0, pose: 'thumbsUp', expr: 'wink' }], 0.2); },
    over: (lt, d, t) => { stamp('WOULD YOU TRY IT?', 540, 300, 84, '#ff5a4e', 0.03, (t - w(9, 5)) / 0.4); } });
  add({ id: 'final-aerial', at: w(9, 9), scene: TD, people: [leoT], tr: 'whip', cam: { from: [10, 26, 16], to: [18, 44, 30], look: [0, 2, -20], fov: 46, fov2: 48 }, dof: 0.0002,
    update: (t) => { keyM.position.set(0, 9.2 + Math.sin(t * 2) * 0.25, -37); keyM.rotation.y = t * 1.6; townPeople(0, 0, t); },
    over: (lt, d, t) => { pill('COMMENT YES OR NO', 540, 330, YEL, INK, 66, eob(clamp((t - w(9, 10)) / 0.3)), -0.02); } });
  cue(Ls(9), 'whoosh', { gain: 0.5 }); cue(w(9, 0), 'pop', { gain: 0.6 }); cue(w(9, 5), 'slam', { gain: 0.8 }); cue(w(9, 10), 'pop', { gain: 0.7 }); cue(w(9, 10) + 0.1, 'sparkle', { gain: 0.6, dur: 1.6 });

  D.S.sort((a, b) => a.at - b.at); return { shots: D.S, cues: CUES };
}
