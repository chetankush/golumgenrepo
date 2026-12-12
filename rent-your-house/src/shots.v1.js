// THE AUGUSTA RULE: Leo + Nastya in 3D sets — Leo's bakery street, his house on the hill at dusk, an office with a coin pile
// the tax office nibbles at, a boardroom, a profit-chart studio, a calendar studio (14 days crossed off), the front door.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
import { camera } from './core/engine.js';
import * as WD from './core/world.js';
import { V3, INK, YEL, GRN, RED, BLU, loadViews, backdrop, bx, cy, sp, canvasPlane, sign, lights, tree, lamp, desk, laptop, plant, room, usHouse, LEO, NASTYA, person, act, pill, outText, stamp, step, check, director } from './kit.js';

const W_ = (w, l, fb = 0.3) => { try { return Wd(w, l); } catch (e) { return L(l) + fb; } };
export async function loadAssets() { loadViews(['day', 'dusk']); }
const GOLD = () => new THREE.MeshStandardMaterial({ color: '#f3c044', metalness: 0.8, roughness: 0.3 });
const note = (txt, x, y, size = 30) => { ctx.save(); ctx.font = `800 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.strokeText(txt, x, y); ctx.fillStyle = '#fff'; ctx.fillText(txt, x, y); ctx.restore(); };
const D0 = new THREE.Object3D();
function crowd(scene, look, spots, { h = 1.6, pose = 'standing', expr = 'happy', extra, tint = '#e4e6f0' } = {}) {
  const tk = person(look, h, 1); tk.set({ pose, expr, extra }); tk.mat.color.set(tint);
  const gs = spots.map(([x, y, z], i) => { const g = new THREE.Group(); g.position.set(x, y, z); g.add(new THREE.Mesh(tk.mesh.geometry, tk.mat)); g.userData.y0 = y; g.userData.i = i; scene.add(g); return g; });
  return { tk, gs, face(cam) { gs.forEach((g) => { g.rotation.y = Math.atan2(cam.position.x - g.position.x, cam.position.z - g.position.z); }); }, bob(t, amp = 0) { gs.forEach((g) => { g.position.y = g.userData.y0 + Math.abs(Math.sin(t * 7 + g.userData.i * 1.7)) * amp; }); } };
}
function coins(scene, n, r = 0.09, h = 0.026) { const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(r, r, h, 20), GOLD(), n); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; }
/** studio backdrop: coloured floor + wall + soft lights */
function studio(E, bg = '#1b2142', floor = '#262d55', wall = '#20264a') { const S = new THREE.Scene(); S.background = new THREE.Color(bg); S.environment = E.envMap; S.environmentIntensity = 0.3; bx(30, 0.05, 30, floor, 0, 0, -3, S); bx(20, 8, 0.2, wall, 0, 4, -5.2, S); lights(S, { keyI: 2.1, keyPos: [1.5, 6, 5], hemi: 1.0, sky: '#c9d4ff', ground: '#2a2f50', pink: 7, blue: 7 }); return S; }

export function buildShots(E) {
  const D = director(E, camera), add = D.add, CUES = [], cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const Ls = (i) => L(i) - 0.03;

  // ── A. Leo's bakery street (warm daylight) ──
  const BS = new THREE.Scene(); BS.background = new THREE.Color('#bcd3ea'); backdrop(BS, 'day', { z: -24, w: 56, h: 30, y: 10, tint: 0.95 }); BS.environment = E.envMap; BS.environmentIntensity = 0.45;
  bx(60, 0.05, 40, '#8aa06f', 0, -0.05, -20, BS); bx(40, 0.06, 3, '#c9c2b8', 0, 0.03, -3.4, BS); bx(40, 0.06, 5, '#454852', 0, 0.02, 0.2, BS);
  [[-3.1, '#f2b5c8', '#e8453c', "LEO'S\nBAKERY"], [0, '#f6e3a1', '#2f78e8', "LEO'S\nBAKERY"], [3.1, '#c7e3b8', '#e8453c', "LEO'S\nBAKERY"]].forEach(([x, wall, aw, txt]) => {
    const g = new THREE.Group(); g.position.set(x, 0, -5.6); BS.add(g); bx(2.9, 3.4, 2.6, wall, 0, 1.7, 0, g);
    const win = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 1.0), new THREE.MeshStandardMaterial({ color: '#ffe9b0', emissive: '#ffcf7a', emissiveIntensity: 0.6 })); win.position.set(0, 1.25, 1.31); g.add(win);
    for (let i = 0; i < 6; i++) bx(0.5, 0.5, 0.16, i % 2 ? aw : '#ffffff', -1.0 + i * 0.4, 2.25, 1.55, g); const aws = bx(2.9, 0.1, 1.0, aw, 0, 2.2, 1.7, g); aws.rotation.x = 0.35;
    const sg = sign(txt, { w: 2.2, h: 0.8, bg: '#5a3a24', fg: '#ffe08a' }); sg.position.set(0, 3.0, 1.34); g.add(sg);
    [-0.6, 0, 0.6].forEach((bxp, i) => { const loaf = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 10), WD.mat({ color: '#c98a4a' })); loaf.scale.set(1.5, 0.8, 0.9); loaf.position.set(bxp, 0.78 + i * 0.0, 1.38); g.add(loaf); }); bx(1.9, 0.08, 0.6, '#7a5236', 0, 0.68, 1.4, g); });
  [[-4.6, -2.8], [4.6, -2.8]].forEach(([x, z]) => { const t = tree(0.8, '#4f8a4a'); t.position.set(x, 0, z); BS.add(t); });
  lights(BS, { key: '#fff3e2', keyI: 2.5, keyPos: [-5, 8, 7], hemi: 1.4, sky: '#e3edf7', ground: '#6d6a60', box: 12 });
  const leoB = person(LEO); BS.add(leoB.group);

  // ── B. Leo's house on the hill at dusk ──
  const HS = new THREE.Scene(); HS.background = new THREE.Color('#2a2440'); backdrop(HS, 'dusk', { z: -26, w: 60, h: 32, y: 11, tint: 0.95 }); HS.environment = E.envMap; HS.environmentIntensity = 0.5;
  bx(80, 0.05, 50, '#5d7a4e', 0, -0.05, -12, HS); bx(2.4, 0.06, 9, '#d8cfbd', 0, 0.03, -1.0, HS);
  const house = usHouse({ wall: '#f4e6cf', roof: '#9a4a3a', door: '#2f6fc9' }); house.scale.setScalar(1.0); house.position.set(0, 0, -6.2); HS.add(house);
  const glow = new THREE.PointLight('#ffcf7a', 3, 7, 1.6); glow.position.set(0, 2.6, -2.2); HS.add(glow);
  [[-3.9, -3.6], [3.9, -3.8], [-5.8, -6.4], [5.9, -6.6]].forEach(([x, z]) => { const t = tree(0.95, '#4f8a4a'); t.position.set(x, 0, z); HS.add(t); }); const lpH = lamp(3.0); lpH.position.set(1.7, 0, -2.4); HS.add(lpH);
  lights(HS, { key: '#ffd2a8', keyI: 2.4, keyPos: [-5, 7, 6], hemi: 1.0, sky: '#ffc9a0', ground: '#4a3f60', box: 11, pink: 6 });
  const leoH = person(LEO), nasH = person(NASTYA, 1.62); HS.add(leoH.group, nasH.group);
  const keyH = new THREE.Group(); // a big golden key floating above the house for the hook
  { const km = new THREE.MeshStandardMaterial({ color: '#f3c044', metalness: 0.85, roughness: 0.25, emissive: '#6a4a00', emissiveIntensity: 0.5 }); const r = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.07, 12, 28), km); r.position.y = 0.36; keyH.add(r); const sh = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.7, 0.08), km); sh.position.y = -0.2; keyH.add(sh); [-0.28, -0.42].forEach((y) => { const t = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.09, 0.08), km); t.position.set(0.14, y, 0); keyH.add(t); }); keyH.position.set(0, 5.3, -4.0); HS.add(keyH); }

  // ── C. the office: a coin pile the tax office nibbles at ──
  const OR = room({ wall: '#dfe4ec', floor: '#9b8a76', w: 12, depth: 7, h: 3.8, view: 'day', winX: 3.6 }); const OS = OR.scene; OS.environment = E.envMap; OS.environmentIntensity = 0.5;
  lights(OS, { keyI: 2.4, keyPos: [3, 7, 5], hemi: 1.3, box: 10, pink: 3, blue: 4 });
  [[-3.4, -5.6], [3.6, -5.6]].forEach(([x, z]) => { const dk = desk(1.3, '#c99a66'); dk.position.set(x, 0, z); OS.add(dk); const lp = laptop(1.0); lp.position.set(x, 0.79, z - 0.05); lp.rotation.y = Math.PI; OS.add(lp); }); const plO = plant(); plO.position.set(-5.2, 0, -5.0); OS.add(plO);
  const NC = 900, pile = coins(OS, NC), pileP = []; for (let i = 0; i < NC; i++) { const r = Math.sqrt(rnd(i)) * 1.35, a = rnd(i + 5) * 6.283, y = Math.max(0, 1.15 * (1 - r / 1.35)) * (0.75 + 0.25 * rnd(i + 9)); pileP.push({ x: Math.cos(a) * r, z: -2.6 + Math.sin(a) * r * 0.85, y, rx: (rnd(i + 2) - 0.5) * 1.2, rz: (rnd(i + 4) - 0.5) * 1.2 }); }
  const growPile = (k, full = 1) => { const n = Math.max(1, Math.floor(NC * clamp(k * 1.3) * full)), rs = (0.35 + 0.65 * eo(k)) * (0.6 + 0.4 * full), hs = eo(k) * (0.4 + 0.6 * full); for (let i = 0; i < n; i++) { const p = pileP[i]; D0.position.set(p.x * rs, p.y * hs + 0.013, -2.6 + (p.z + 2.6) * rs); D0.rotation.set(p.rx, 0, p.rz); D0.updateMatrix(); pile.setMatrixAt(i, D0.matrix); } pile.count = n; pile.instanceMatrix.needsUpdate = true; };
  const leoO = person(LEO), nasO = person(NASTYA, 1.62); OS.add(leoO.group, nasO.group);

  // ── D. boardroom at Leo's house ──
  const BR = room({ wall: '#e9dfcf', floor: '#8a6a4a', w: 9, depth: 5, h: 3.6, view: 'day', winX: 2.6 }); const RS = BR.scene; RS.environment = E.envMap; RS.environmentIntensity = 0.35;
  lights(RS, { keyI: 2.3, keyPos: [2.5, 6, 4], hemi: 1.35, pink: 3, blue: 3 });
  const bsign = sign('BOARD\nMEETING', { w: 1.5, h: 0.8, bg: '#1f3b5c', fg: '#ffe08a' }); bsign.position.set(-1.5, 2.2, -4.85); RS.add(bsign);
  const tbl = desk(3.2, '#7a5236'); tbl.position.set(0, 0, -2.9); tbl.scale.set(1, 1, 1.5); RS.add(tbl); [-1.1, 0, 1.1].forEach((x) => { const lp = laptop(0.9); lp.position.set(x, 0.79, -2.9); lp.rotation.y = Math.PI; RS.add(lp); });
  const crowdR = crowd(RS, LEO, [[-1.3, 0, -3.9], [-0.45, 0, -4.0], [0.45, 0, -4.0], [1.3, 0, -3.9]], { h: 1.55, pose: 'standing', expr: 'happy', tint: '#d6dcf2' }); const leoR = person(LEO); RS.add(leoR.group);
  const cashR = new THREE.InstancedMesh(new THREE.BoxGeometry(0.2, 0.01, 0.1), new THREE.MeshBasicMaterial({ color: '#59c27a', toneMapped: false }), 40); cashR.frustumCulled = false; RS.add(cashR);
  const rain = (t, t0) => { const lt = t - t0; cashR.visible = lt > 0; if (lt <= 0) return; for (let i = 0; i < 40; i++) { const y = 5.5 - ((lt * (1.4 + rnd(i) * 1.2) + rnd(i + 3) * 5) % 5.5); D0.position.set(-1.6 + rnd(i + 7) * 3.2, y, -2.4 - rnd(i + 11) * 1.2); D0.rotation.set(lt * 2 + i, lt * 3 + i, 0); D0.updateMatrix(); cashR.setMatrixAt(i, D0.matrix); } cashR.instanceMatrix.needsUpdate = true; };

  // ── E. profit chart studio ──
  const CS = studio(E); const chart = canvasPlane(1.9, 1.9, 700); chart.position.set(0.2, 1.95, -2.6); CS.add(chart); bx(2.0, 2.0, 0.06, '#0d1230', 0.2, 1.95, -2.66, CS);
  const drawChart = (t, tExp, tTax) => { const a = eo(clamp((t - tExp) / 0.8)), b = eo(clamp((t - tTax) / 0.8)); chart.draw((g, W, H) => { g.fillStyle = '#f4f1e6'; g.fillRect(0, 0, W, H); g.fillStyle = '#1f3b5c'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${H * 0.07}px Inter`; g.fillText("LEO'S COMPANY", W / 2, H * 0.08);
    const bar = (cx, full, val, col, label, lab2) => { const w = W * 0.26, base = H * 0.82, hh = H * 0.5; g.fillStyle = '#dcd6c6'; g.fillRect(cx - w / 2, base - hh, w, hh); g.fillStyle = col; g.fillRect(cx - w / 2, base - hh * val, w, hh * val); g.fillStyle = '#1f3b5c'; g.font = `900 ${H * 0.06}px Inter`; g.fillText(label, cx, base + H * 0.06); g.font = `800 ${H * 0.045}px Inter`; g.fillText(lab2, cx, base + H * 0.12); };
    bar(W * 0.28, 1, 1 - 0.45 * a, '#2fb86a', 'PROFIT', a > 0.5 ? 'LESS' : '');
    bar(W * 0.72, 1, 1 - 0.55 * b, '#e8453c', 'TAX BILL', b > 0.5 ? 'LESS' : ''); }); };
  const leoC = person(LEO); CS.add(leoC.group);

  // ── F. calendar studio: 14 days crossed off ──
  const KS = studio(E, '#1b2142', '#262d55', '#20264a'); const cal = canvasPlane(1.3, 1.5, 800); cal.position.set(0.28, 1.85, -2.6); KS.add(cal); bx(1.4, 1.6, 0.06, '#0d1230', 0.28, 1.85, -2.66, KS);
  const drawCal = (t, t0, t1) => cal.draw((g, W, H) => { g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, W, H); g.fillStyle = '#e8453c'; g.fillRect(0, 0, W, H * 0.16); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${H * 0.085}px Inter`; g.fillText('LEO · THIS YEAR', W / 2, H * 0.08);
    g.fillStyle = '#7a7a86'; g.font = `800 ${H * 0.04}px Inter`; 'MTWTFSS'.split('').forEach((c, i) => g.fillText(c, W * (0.1 + i * 0.133), H * 0.2));
    for (let d = 0; d < 35; d++) { const c = d % 7, r = Math.floor(d / 7), x = W * (0.1 + c * 0.133), y = H * (0.3 + r * 0.14), n = d + 1; if (n > 30) continue; g.fillStyle = '#d7d3c6'; g.fillRect(x - W * 0.056, y - H * 0.055, W * 0.112, H * 0.11); g.fillStyle = '#3a3a48'; g.font = `800 ${H * 0.04}px Inter`; g.fillText(String(n), x, y);
      if (n <= 14) { const k = clamp((t - lerp(t0, t1, (n - 1) / 14)) / 0.18); if (k > 0) { g.strokeStyle = '#e8453c'; g.lineWidth = W * 0.02; g.lineCap = 'round'; const s = W * 0.045 * eob(k); g.beginPath(); g.moveTo(x - s, y - s); g.lineTo(x + s, y + s); g.moveTo(x + s, y - s); g.lineTo(x - s, y + s); g.stroke(); } } } });
  const leoK = person(LEO), nasK = person(NASTYA, 1.62); KS.add(leoK.group, nasK.group);

  // ════════════ shots ════════════
  // line 0 · hook: crane down onto the house with a golden key hovering over it
  const tRents = W_('rents', 0), tHim = W_('himself', 0), tZero = W_('zero', 0), tHow0 = W_('how', 0);
  add({ id: 'hook-house', at: 0, scene: HS, people: [leoH], tr: 'cut', cam: { from: [0.3, 6.8, 11.5], to: [0.1, 2.9, 8.6], look: [0, 3.2, -6], look2: [0, 2.2, -5], fov: 44, fov2: 42 }, dof: 0.0005, grade: { bloom: 0.3 },
    update: (t) => { keyH.position.set(0, 4.6 + Math.sin(t * 2) * 0.12, -6.0); keyH.rotation.y = t * 1.4; leoH.at(-1.0, 0, 1.6); act(leoH, t, [{ t: 0, pose: 'standing', expr: 'smug' }, { t: tRents, pose: 'pointing', expr: 'smirk' }], 0.2); },
    over: (lt, d, t) => { pill('HE RENTS HIS HOUSE', 540, 280, '#fff', INK, 56, eob(clamp((t - tRents) / 0.3)), -0.03); pill('TO HIMSELF', 540, 410, YEL, INK, 64, eob(clamp((t - tHim) / 0.3)), 0.03); stamp('ZERO TAX', 540, 580, 112, GRN, -0.05, (t - tZero) / 0.4); } });
  add({ id: 'hook-how', at: tHow0 - 0.1, scene: HS, people: [leoH], tr: 'flash', cam: { from: [-0.4, 1.5, 5.6], to: [-0.8, 1.55, 4.8], look: [-1.0, 1.25, 1.6], fov: 36 }, dof: 0.0016, grade: { bloom: 0.3 },
    update: (t) => { keyH.position.set(0, 4.6, -6.0); leoH.at(-1.0, 0, 1.6); act(leoH, t, [{ t: 0, pose: 'thumbsUp', expr: 'smug', extra: ['cup'] }], 0.2); },
    over: (lt, d, t) => { outText("HERE'S HOW", 540, 300, 100, '#fff', -0.03, eob(clamp((lt - 0.05) / 0.3))); } });
  cue(0.15, 'sparkle', { gain: 0.5, dur: 1.4 }); cue(tRents, 'pop', { gain: 0.6 }); cue(tHim, 'pop', { gain: 0.6 }); cue(tZero, 'slam', { gain: 0.8 }); cue(tHow0 - 0.1, 'whoosh', { gain: 0.5 });

  // line 1 · meet Leo: bakery empire, then the house on the hill
  const tLeo = W_('Leo', 1), tBak = W_('bakery', 1), tBig = W_('big', 1), tHill = W_('hill', 1);
  add({ id: 'meet-leo', at: Ls(1), scene: BS, people: [leoB], tr: 'whip', cam: { from: [-1.8, 0.7, 6.6], to: [-0.9, 1.0, 5.2], look: [0, 1.3, -3], look2: [0, 1.7, -3.2], fov: 44, fov2: 40 }, dof: 0.0006,
    update: (t) => { leoB.at(0.0, 0, -1.8); act(leoB, t, [{ t: 0, pose: 'wave', expr: 'happy' }, { t: tBak, pose: 'thumbsUp', expr: 'grin', extra: ['cup'] }], 0.3); },
    over: (lt, d, t) => { stamp('MEET LEO', 540, 300, 112, BLU, -0.04, (t - tLeo) / 0.4); pill('BAKERY EMPIRE', 540, 470, YEL, INK, 62, eob(clamp((t - tBak) / 0.3)), 0.03); } });
  add({ id: 'house-hill', at: tBig - 0.1, scene: HS, people: [leoH], tr: 'cut', cam: { from: [2.6, 0.6, 9.6], to: [1.6, 1.0, 8.2], look: [0, 2.4, -6], look2: [0, 2.8, -6], fov: 44, fov2: 42 }, dof: 0.0006, grade: { bloom: 0.3 },
    update: (t) => { keyH.position.y = -20; leoH.at(-1.1, 0, 1.2); act(leoH, t, [{ t: 0, pose: 'pointing', expr: 'happy', flip: true }], 0.4); },
    over: (lt, d, t) => { pill('BIG HOUSE', 540, 300, '#fff', INK, 60, eob(clamp((t - tBig) / 0.3)), -0.03); pill('ON THE HILL', 540, 440, GRN, '#fff', 62, eob(clamp((t - tHill) / 0.3)), 0.03); } });
  cue(Ls(1), 'whoosh', { gain: 0.5 }); cue(tLeo, 'slam', { gain: 0.7 }); cue(tBak, 'pop', { gain: 0.6 }); cue(tBig, 'pop', { gain: 0.5 }); cue(tHill, 'pop', { gain: 0.6 });

  // line 2 · the tax office takes a bite out of the pile
  const tDol = W_('dollar', 2), tTaxO = W_('tax', 2), tBite = W_('bite', 2);
  add({ id: 'pile-bite', at: Ls(2), scene: OS, people: [leoO, nasO], tr: 'whip', cam: { from: [0.4, 2.4, 5.2], to: [0.2, 1.6, 3.9], look: [0.1, 0.9, -2.0], fov: 40, fov2: 38 }, dof: 0.001, grade: { bloom: 0.2 },
    update: (t) => { const bite = eo(clamp((t - tBite) / 0.5)); growPile(1, 1 - 0.4 * bite); leoO.at(1.5, 0, -1.2); nasO.at(-1.2, 0, -1.3); act(leoO, t, [{ t: 0, pose: 'thumbsUp', expr: 'grin', extra: ['bag'] }, { t: tBite, pose: 'shrug', expr: 'worried', extra: ['bag'] }], 0.3); act(nasO, t, [{ t: 0, pose: 'standing', expr: 'smirk', extra: ['clip', 'lanyard'] }, { t: tTaxO, pose: 'pointing', expr: 'smug', extra: ['clip', 'lanyard'] }], 1.2, { flip: true }); },
    over: (lt, d, t) => { pill('EVERY DOLLAR EARNED', 540, 290, '#fff', INK, 54, eob(clamp((t - tDol) / 0.3)), -0.03); pill('TAX OFFICE', 540, 420, RED, '#fff', 62, eob(clamp((t - tTaxO) / 0.3)), 0.03); stamp('TAX BITE', 540, 560, 100, RED, -0.05, (t - tBite) / 0.4); } });
  cue(Ls(2), 'whoosh', { gain: 0.5 }); cue(tTaxO, 'pop', { gain: 0.6 }); cue(tBite, 'slam', { gain: 0.8 }); cue(tBite + 0.1, 'thud', { gain: 0.5 });

  // line 3 · board meetings at his house, nine thousand a day
  const tBoard = W_('board', 3), tHouse3 = W_('house', 3), tNine = W_('Nine', 3), tFair = W_('fair', 3);
  add({ id: 'boardroom', at: Ls(3), scene: RS, people: [leoR, crowdR], tr: 'flash', cam: { from: [-0.9, 1.9, 4.6], to: [-0.3, 1.6, 3.6], look: [0, 1.1, -3.0], look2: [0, 1.3, -3.0], fov: 40, fov2: 38 }, dof: 0.0008,
    update: (t) => { rain(t, tNine); leoR.at(0, 0, -1.9); crowdR.bob(t, 0.03); act(leoR, t, [{ t: 0, pose: 'standing', expr: 'smug' }, { t: tHouse3, pose: 'pointing', expr: 'happy' }, { t: tNine, pose: 'thumbsUp', expr: 'grin', extra: ['cash'] }], 0.3); },
    over: (lt, d, t) => { pill('BOARD MEETINGS', 540, 280, '#fff', INK, 58, eob(clamp((t - tBoard) / 0.3)), -0.03); pill('AT HIS HOUSE', 540, 410, BLU, '#fff', 60, eob(clamp((t - tHouse3) / 0.3)), 0.03); stamp('$9,000 A DAY', 540, 570, 108, GRN, -0.04, (t - tNine) / 0.4); if (t > tFair - 0.1) pill('FAIR MARKET PRICE', 540, 720, YEL, INK, 52, eob(clamp((t - tFair) / 0.3)), 0.02); } });
  cue(Ls(3), 'whoosh', { gain: 0.5 }); cue(tBoard, 'pop', { gain: 0.5 }); cue(tHouse3, 'pop', { gain: 0.5 }); cue(tNine, 'slam', { gain: 0.8 }); cue(tNine + 0.1, 'sparkle', { gain: 0.5, dur: 1.0 }); cue(tFair, 'pop', { gain: 0.6 });

  // line 4 · rent is a business expense: profit and tax bars shrink
  const tExp = W_('expense', 4), tLess = W_('Less', 4), tTax4 = W_('tax', 4);
  add({ id: 'chart', at: Ls(4), scene: CS, people: [leoC], tr: 'whip', cam: { from: [0.2, 1.8, 4.2], to: [0.1, 1.85, 3.2], look: [0.2, 1.8, -2.6], fov: 40 }, dof: 0.0008,
    update: (t) => { drawChart(t, tLess, tTax4); leoC.at(-1.25, 0, -2.0); act(leoC, t, [{ t: 0, pose: 'pointing', expr: 'happy' }, { t: tLess, pose: 'thumbsUp', expr: 'smug' }], 0.4); },
    over: (lt, d, t) => { pill('BUSINESS EXPENSE', 540, 290, YEL, INK, 62, eob(clamp((t - tExp) / 0.3)), -0.03); pill('LESS PROFIT', 300, 1060, GRN, '#fff', 44, eob(clamp((t - tLess) / 0.3)), -0.05); pill('LESS TAX', 790, 1060, RED, '#fff', 44, eob(clamp((t - tTax4) / 0.3)), 0.05); } });
  cue(Ls(4), 'whoosh', { gain: 0.5 }); cue(tExp, 'pop', { gain: 0.6 }); cue(tLess, 'slide', { gain: 0.5, dur: 0.8 }); cue(tTax4, 'slide', { gain: 0.5, dur: 0.8 });

  // line 5 · for Leo: 14 days or fewer = tax-free (calendar crosses off)
  const tUS = W_('US', 5), tFour = W_('fourteen', 5), tFree = W_('tax-free', 5, 5.0);
  add({ id: 'calendar-14', at: Ls(5), scene: KS, people: [leoK], tr: 'flash', cam: { from: [0.0, 1.6, 3.8], to: [0.1, 1.55, 3.0], look: [-0.05, 1.45, -2.6], fov: 40 }, dof: 0.0008,
    update: (t) => { drawCal(t, tFour, tFour + 2.2); cal.visible = true; nasK.group.visible = false; leoK.group.visible = true; leoK.at(-0.9, 0, -1.9); act(leoK, t, [{ t: 0, pose: 'thinking', expr: 'thinking' }, { t: tFour, pose: 'pointing', expr: 'happy' }, { t: tFree, pose: 'thumbsUp', expr: 'grin' }], 0.4); },
    over: (lt, d, t) => { pill('RENT YOUR HOME', 540, 230, '#fff', INK, 58, eob(clamp((lt - 0.2) / 0.3)), -0.03); pill('14 DAYS OR FEWER', 540, 340, YEL, INK, 62, eob(clamp((t - tFour) / 0.3)), 0.03); stamp('TAX-FREE', 540, 1250, 110, GRN, -0.05, (t - tFree) / 0.4); } });
  cue(Ls(5), 'whoosh', { gain: 0.5 }); cue(tUS, 'pop', { gain: 0.4 }); cue(tFour, 'pop', { gain: 0.7 }); for (let i = 0; i < 7; i++) cue(tFour + 0.3 + i * 0.3, 'tock', { gain: 0.6 }); cue(tFree, 'slam', { gain: 0.8 });

  // line 6 · 14 days · $126,000 · zero tax: coin pile grows, counter climbs
  const tFo6 = W_('Fourteen', 6), tHun = W_('hundred', 6), tZ6 = W_('Zero', 6);
  add({ id: 'pile-grow', at: Ls(6), scene: OS, people: [leoO, nasO], tr: 'whip', cam: { from: [0.2, 6.2, 6.4], to: [0, 2.7, 4.2], look: [0, 0.5, -2.8], look2: [0, 0.9, -2.7], fov: 44, fov2: 39 }, dof: 0.0006, grade: { bloom: 0.2 },
    update: (t) => { growPile(clamp((t - Ls(6)) / (tZ6 - Ls(6))), 1); leoO.group.visible = nasO.group.visible = false; },
    over: (lt, d, t) => { pill('14 DAYS', 540, 290, '#fff', INK, 64, eob(clamp((t - tFo6) / 0.3)), -0.03); const v = Math.round(126000 * eo(clamp((t - tFo6 - 0.4) / (tZ6 - tFo6 - 0.5)))); if (t > tFo6 + 0.3) outText('$' + v.toLocaleString('en-US'), 540, 450, 120, '#59f08a', 0.02, 1); stamp('ZERO TAX', 540, 640, 120, GRN, -0.05, (t - tZ6) / 0.4); } });
  add({ id: 'leo-rich', at: tZ6 - 0.1, scene: OS, people: [leoO, nasO], tr: 'cut', cam: { from: [0.6, 1.55, 2.6], to: [0.53, 1.45, 1.8], look: [0.5, 1.2, -1.3], fov: 38 }, dof: 0.0016, grade: { bloom: 0.2 },
    update: (t) => { growPile(1, 1); leoO.group.visible = true; nasO.group.visible = false; leoO.at(0.8, 0, -0.95); act(leoO, t, [{ t: 0, pose: 'jumping', expr: 'grin', extra: ['bag'] }], 0.3, { hop: true }); },
    over: (lt, d, t) => { outText('$126,000', 540, 330, 120, '#59f08a', 0.02, 1); stamp('ZERO TAX', 540, 520, 120, GRN, -0.05, (t - tZ6) / 0.4); } });
  cue(Ls(6), 'whoosh', { gain: 0.5 }); cue(tFo6, 'pop', { gain: 0.6 }); cue(tHun, 'sparkle', { gain: 0.5, dur: 1.0 }); cue(tZ6, 'slam', { gain: 0.9 });

  // line 7 · Nastya from the tax office knocks; Leo shows his calendar + notes
  const tNas = W_('Nastya', 7), tKnock = W_('knocks', 7), tCalW = W_('calendar', 7), tNotes = W_('notes', 7);
  const knock = []; for (let i = 0; i < 6; i++) knock.push({ t: tKnock - 0.3 + i * 0.22, pose: i % 2 ? 'standing' : 'pointing', expr: 'smug', extra: ['clip', 'lanyard'] });
  add({ id: 'door-knock', at: Ls(7), scene: HS, people: [leoH, nasH], tr: 'flash', cam: { from: [0.0, 1.5, 1.0], to: [0.0, 1.55, 0.2], look: [0, 1.25, -4.2], fov: 40 }, dof: 0.0012, grade: { bloom: 0.3 },
    update: (t) => { keyH.position.y = -20; leoH.group.visible = t > tKnock + 0.5; nasH.group.visible = true; nasH.at(0.5, 0, -3.3); leoH.at(-0.5, 0, -3.3); act(nasH, t, knock, 1.2, { flip: true }); act(leoH, t, [{ t: 0, pose: 'standing', expr: 'smug' }, { t: tCalW, pose: 'pointing', expr: 'smug', extra: ['book'] }], 0.3); },
    over: (lt, d, t) => { pill('TAX OFFICE', 540, 280, RED, '#fff', 60, eob(clamp((t - tNas) / 0.3)), -0.03); if (t > tKnock - 0.1 && t < tCalW - 0.1) pill('KNOCK KNOCK', 540, 410, YEL, INK, 64, eob(clamp((t - tKnock) / 0.25)), 0.03); if (t > tCalW - 0.1) { pill('HIS CALENDAR', 540, 410, '#fff', INK, 56, eob(clamp((t - tCalW) / 0.3)), -0.02); if (t > tNotes - 0.1) pill('+ MEETING NOTES', 540, 540, GRN, '#fff', 54, eob(clamp((t - tNotes) / 0.3)), 0.02); } } });
  cue(Ls(7), 'whoosh', { gain: 0.5 }); cue(tNas, 'pop', { gain: 0.5 }); for (let i = 0; i < 3; i++) cue(tKnock - 0.3 + i * 0.44, 'tock', { gain: 1.0 }); cue(tCalW, 'pop', { gain: 0.6 }); cue(tNotes, 'pop', { gain: 0.6 });

  // line 8 · the Augusta Rule — legal if real meetings, fair price, records kept
  const tAug = W_('Augusta', 8), tLegal = W_('legal', 8), tReal = W_('real', 8), tPrice8 = W_('price', 8), tRec = W_('records', 8);
  add({ id: 'augusta', at: Ls(8), scene: KS, people: [leoK, nasK], tr: 'whip', cam: { from: [0.0, 1.9, 4.6], to: [0.0, 1.8, 3.8], look: [0.0, 1.5, -2.6], fov: 40 }, dof: 0.0008,
    update: (t) => { cal.visible = false; leoK.group.visible = nasK.group.visible = true; leoK.at(-0.7, 0, -1.9); nasK.at(0.9, 0, -1.9); act(leoK, t, [{ t: 0, pose: 'standing', expr: 'happy' }, { t: tLegal, pose: 'thumbsUp', expr: 'grin' }], 0.4); act(nasK, t, [{ t: 0, pose: 'standing', expr: 'smirk', extra: ['clip', 'lanyard'] }, { t: tRec, pose: 'thumbsUp', expr: 'happy', extra: ['clip', 'lanyard'] }], 1.3, { flip: true }); },
    over: (lt, d, t) => { stamp('THE AUGUSTA RULE', 540, 290, 84, BLU, -0.04, (t - tAug) / 0.4); if (t > tLegal - 0.1) pill('IT\'S LEGAL, IF:', 540, 420, '#fff', INK, 54, eob(clamp((t - tLegal) / 0.3)), 0.02); step(1, 'REAL MEETINGS', 110, 520, (t - tReal) / 0.35, GRN); step(2, 'FAIR PRICE', 110, 650, (t - tPrice8) / 0.35, BLU); step(3, 'RECORDS KEPT', 110, 780, (t - tRec) / 0.35, '#8b5cf6'); note('US rule (IRC 280A(g)) · illustrative numbers · not tax advice', 540, 1760, 28); } });
  cue(Ls(8), 'whoosh', { gain: 0.5 }); cue(tAug, 'slam', { gain: 0.8 }); cue(tLegal, 'pop', { gain: 0.6 }); cue(tReal, 'pop', { gain: 0.7 }); cue(tPrice8, 'pop', { gain: 0.7 }); cue(tRec, 'pop', { gain: 0.7 });

  // line 9 · the calendar resets, Leo rents his house to himself. Again.
  const tReset = W_('resets', 9), tAgain = W_('Again', 9), tHimself = W_('himself', 9);
  add({ id: 'again', at: Ls(9), scene: HS, people: [leoH], tr: 'whip', cam: { from: [0.0, 1.6, 4.5], to: [0.3, 3.6, 11.5], look: [0, 1.3, -3.0], look2: [0, 2.4, -5.0], fov: 38, fov2: 42 }, dof: 0.0006, grade: { bloom: 0.3 },
    update: (t) => { keyH.position.set(0, 4.6 + Math.sin(t * 2) * 0.12, -6.0); keyH.rotation.y = t * 1.4; leoH.group.visible = true; nasH.group.visible = false; leoH.at(-0.9, 0, 0.8); act(leoH, t, [{ t: 0, pose: 'standing', expr: 'smug' }, { t: tHimself, pose: 'pointing', expr: 'smirk', extra: ['cup'] }, { t: tAgain, pose: 'wave', expr: 'wink' }], 0.3); },
    over: (lt, d, t) => { pill('NEW YEAR. NEW CALENDAR.', 540, 290, '#fff', INK, 52, eob(clamp((t - tReset) / 0.3)), -0.03); pill('RENTS IT TO HIMSELF', 540, 420, YEL, INK, 56, eob(clamp((t - tHimself) / 0.3)), 0.03); stamp('AGAIN.', 540, 580, 120, GRN, -0.05, (t - tAgain) / 0.4); } });
  cue(Ls(9), 'whoosh', { gain: 0.5 }); cue(tReset, 'pop', { gain: 0.6 }); cue(tHimself, 'pop', { gain: 0.6 }); cue(tAgain, 'slam', { gain: 0.8 }); cue(tAgain + 0.1, 'sparkle', { gain: 0.6, dur: 1.6 });

  D.S.sort((a, b) => a.at - b.at); return { shots: D.S, cues: CUES };
}
