// "SELL YOUR HOUSE, PAY ZERO TAX" (US home sale exclusion, IRC 121). Leo = you, Nastya = the tax inspector.
// Premium look: one bold colour world per beat (gradient + dot wall), hand-drawn panels (numbers, rule card, 2-of-5 timeline, tax bill),
// a camera move on every shot, no bloom.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, lineWords } from './core/timing.js';
import { camera } from './core/engine.js';
import { INK, YEL, GRN, RED, BLU, loadViews, bx, cy, sp, canvasPlane, lights, usHouse, LEO, NASTYA, person, act, pill, outText, stamp, director } from './kit.js';

const Wn = (line, n) => { const w = lineWords(line)[n]; return w ? w.s : L(line) + n * 0.3; };
export async function loadAssets() { loadViews(['day', 'dusk']); }
const note = (txt, x, y, size = 28) => { ctx.save(); ctx.font = `800 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.strokeText(txt, x, y); ctx.fillStyle = '#fff'; ctx.fillText(txt, x, y); ctx.restore(); };
const money = (n) => '$' + Math.round(n).toLocaleString('en-US');

function studio(E, c1, c2, floor, dots = 'rgba(255,255,255,0.10)') { const S = new THREE.Scene(); S.background = new THREE.Color(c2); S.environment = E.envMap; S.environmentIntensity = 0.35;
  bx(40, 0.05, 40, floor, 0, 0, -3, S); const wall = canvasPlane(26, 14, 70); wall.position.set(0, 6, -5.1); S.add(wall);
  wall.draw((g, W, H) => { const gr = g.createRadialGradient(W * 0.5, H * 0.62, H * 0.05, W * 0.5, H * 0.62, H * 0.95); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = dots; for (let y = 0; y < H; y += 46) for (let x = ((y / 46) % 2) * 23; x < W; x += 46) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } });
  lights(S, { keyI: 2.1, keyPos: [1.5, 6, 5], hemi: 1.6, sky: '#ffffff', ground: '#ffe9d0' }); return S; }
// a framed canvas panel standing in a scene
function panel(S, w, h, px, x, y, z) { const p = canvasPlane(w, h, px); p.position.set(x, y, z); S.add(p); const f = bx(w + 0.1, h + 0.1, 0.07, '#ffffff', x, y, z - 0.06, S); return { p, f, show: (v) => { p.visible = f.visible = v; } }; }
const rr = (g, x, y, w, h, r, fill, stroke) => { g.beginPath(); g.roundRect(x, y, w, h, r); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = 8; g.stroke(); } };
const tick = (g, cx, cy, s, k, col = '#2fb86a') => { if (k <= 0) return; g.strokeStyle = col; g.lineWidth = s * 0.32; g.lineCap = 'round'; g.lineJoin = 'round'; const a = clamp(k * 2), b = clamp(k * 2 - 1); g.beginPath(); g.moveTo(cx - s * 0.5, cy); g.lineTo(lerp(cx - s * 0.5, cx - s * 0.15, a), lerp(cy, cy + s * 0.4, a)); if (b > 0) g.lineTo(lerp(cx - s * 0.15, cx + s * 0.6, b), lerp(cy + s * 0.4, cy - s * 0.5, b)); g.stroke(); };

export function buildShots(E) {
  const D = director(E, camera), add = D.add, CUES = [], cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const Ls = (i) => L(i) - 0.03, w = Wn;
  const TEAL = (c = 0) => c;

  // ── green: the house ──
  const HS = studio(E, '#5fe39a', '#0c7a45', '#0a6a3c'); const house = usHouse({ wall: '#ffe9a8', roof: '#ff5a4e', door: '#1f8bff' }); house.position.set(0, 0, -3.2); house.scale.set(0.55, 0.55, 0.55); HS.add(house);
  const soldSign = canvasPlane(1.3, 0.9, 300); soldSign.position.set(1.75, 1.15, -1.9); HS.add(soldSign); bx(0.08, 1.2, 0.08, '#e8e1d0', 1.75, 0.6, -1.95, HS);
  soldSign.draw((g, W, H) => { rr(g, 4, 4, W - 8, H - 8, 26, '#e8453c', '#ffffff'); g.fillStyle = '#fff'; g.font = `900 ${H * 0.52}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SOLD', W / 2, H * 0.52); });
  const leoH = person(LEO); HS.add(leoH.group);
  const tag = (txt, sub, col) => { const t = canvasPlane(1.3, 1.5, 360, { transparent: true }); t.draw((g, W, H) => { g.strokeStyle = '#ffffff'; g.lineWidth = 7; g.beginPath(); g.moveTo(W / 2, H * 0.02); g.lineTo(W / 2, H * 0.2); g.stroke(); rr(g, W * 0.08, H * 0.2, W * 0.84, H * 0.76, 34, '#ffffff'); g.fillStyle = '#10151f'; g.beginPath(); g.arc(W / 2, H * 0.29, 14, 0, 7); g.fill(); g.fillStyle = col; g.font = `900 ${H * 0.125}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, H * 0.52); g.fillStyle = '#10151f'; g.font = `800 ${H * 0.08}px Inter`; g.fillText(sub, W / 2, H * 0.72); }); return t; };
  const tagBuy = tag('$300,000', 'YOU PAID', '#e8700a'); tagBuy.position.set(-0.3, 1.9, -1.9); HS.add(tagBuy); const tagSell = tag('$520,000', 'YOU SOLD', '#1b8a46'); tagSell.position.set(-1.6, 1.9, -1.9); HS.add(tagSell);

  // ── yellow: the numbers ──
  const NS = studio(E, '#ffe27a', '#f4a30a', '#d98a00', 'rgba(255,255,255,0.18)'); const NP = panel(NS, 2.3, 2.5, 460, 0.0, 2.0, -2.8);
  const drawNums = (t) => NP.p.draw((g, W, H) => { rr(g, 0, 0, W, H, 0, '#fbf8ef'); g.fillStyle = '#2f78e8'; g.fillRect(0, 0, W, H * 0.13); g.fillStyle = '#fff'; g.font = `900 ${H * 0.07}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('YOUR HOUSE', W / 2, H * 0.067);
    const a = eo(clamp((t - w(1, 8)) / 0.6)), b = eo(clamp((t - w(2, 6)) / 0.7)), c = eo(clamp((t - w(3, 0)) / 0.5)); const bar = (y, k, col, lab, val) => { g.fillStyle = '#1f3b5c'; g.textAlign = 'left'; g.font = `900 ${H * 0.05}px Inter`; g.fillText(lab, W * 0.07, y - H * 0.065); rr(g, W * 0.07, y - H * 0.03, W * 0.86, H * 0.075, 14, '#e6e2d4'); if (k > 0) rr(g, W * 0.07, y - H * 0.03, Math.max(20, W * 0.86 * k * val), H * 0.075, 14, col); };
    bar(H * 0.33, a, '#e8700a', 'BOUGHT  $300,000', 300 / 520); bar(H * 0.52, b, '#1b8a46', 'SOLD  $520,000', 1);
    if (c > 0) { g.save(); g.globalAlpha = c; g.translate(0, (1 - c) * 20); rr(g, W * 0.07, H * 0.66, W * 0.86, H * 0.24, 22, '#d8f5e2', '#1b8a46'); g.fillStyle = '#12703a'; g.textAlign = 'center'; g.font = `900 ${H * 0.065}px Inter`; g.fillText('PROFIT', W / 2, H * 0.72); g.font = `900 ${H * 0.115}px Inter`; g.fillText('+' + money(220000 * c), W / 2, H * 0.83); g.restore(); } });
  const leoN = person(LEO); NS.add(leoN.group);

  // ── blue/red: the tax office ──
  const TS = studio(E, '#6aa5ff', '#17399e', '#122d7d'); const BP = panel(TS, 1.9, 2.3, 420, 0.0, 2.65, -2.8);
  const drawBill = (t) => BP.p.draw((g, W, H) => { rr(g, 0, 0, W, H, 0, '#fbf8ef'); g.fillStyle = '#e8453c'; g.fillRect(0, 0, W, H * 0.14); g.fillStyle = '#fff'; g.font = `900 ${H * 0.075}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('TAX BILL', W / 2, H * 0.07);
    g.fillStyle = '#1f3b5c'; g.font = `800 ${H * 0.055}px Inter`; g.fillText('PROFIT: $220,000', W / 2, H * 0.27); g.fillText('YOU OWE:', W / 2, H * 0.42); const z = clamp((t - w(7, 3)) / 0.35);
    if (z <= 0) { g.fillStyle = '#e8453c'; g.font = `900 ${H * 0.26}px Inter`; g.fillText('$???', W / 2, H * 0.63); } else { g.fillStyle = '#1b8a46'; g.font = `900 ${H * 0.3}px Inter`; g.fillText('$0', W / 2, H * 0.63); g.save(); g.translate(W * 0.5, H * 0.85); g.rotate(-0.12); g.globalAlpha = clamp(z * 2); rr(g, -W * 0.36, -H * 0.06, W * 0.72, H * 0.12, 16, null, '#1b8a46'); g.fillStyle = '#1b8a46'; g.font = `900 ${H * 0.07}px Inter`; g.fillText('PAID: NOTHING', 0, 0); g.restore(); } });
  const leoT = person(LEO), nasT = person(NASTYA, 1.62); TS.add(leoT.group, nasT.group);

  // ── purple: the rule ──
  const RS = studio(E, '#b28bff', '#3a1a8a', '#2b1070', 'rgba(255,255,255,0.09)'); const RP = panel(RS, 2.4, 2.7, 440, 0.0, 2.0, -2.8);
  const drawRule = (t) => RP.p.draw((g, W, H) => { rr(g, 0, 0, W, H, 0, '#fbf8ef'); g.fillStyle = '#7c4dff'; g.fillRect(0, 0, W, H * 0.13); g.fillStyle = '#fff'; g.font = `900 ${H * 0.07}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('THE RULE', W / 2, H * 0.067);
    g.fillStyle = '#1f3b5c'; g.font = `900 ${H * 0.055}px Inter`; g.fillText('SELL YOUR MAIN HOME', W / 2, H * 0.22);
    const k1 = eo(clamp((t - w(4, 10)) / Math.max(0.4, w(4, 15) - w(4, 10)))), k2 = eo(clamp((t - w(5, 4)) / 0.7)); const val = 250000 + 250000 * k2;
    g.fillStyle = '#1b8a46'; g.font = `900 ${H * 0.16}px Inter`; g.fillText(money(val * (t < w(5, 0) ? k1 : 1)), W / 2, H * 0.43); g.fillStyle = '#1f3b5c'; g.font = `900 ${H * 0.05}px Inter`; g.fillText('OF PROFIT IS', W / 2, H * 0.58);
    const tf = clamp((t - w(4, 18)) / 0.3); if (tf > 0) { g.save(); g.translate(W / 2, H * 0.7); g.rotate(-0.05); g.scale(0.7 + 0.3 * eob(tf), 0.7 + 0.3 * eob(tf)); rr(g, -W * 0.38, -H * 0.075, W * 0.76, H * 0.15, 20, '#2fb86a', '#10151f'); g.fillStyle = '#fff'; g.font = `900 ${H * 0.095}px Inter`; g.fillText('TAX-FREE', 0, 4); g.restore(); }
    if (k2 > 0.02) { g.fillStyle = '#7c4dff'; g.font = `900 ${H * 0.04}px Inter`; g.fillText('MARRIED, FILING TOGETHER ×2', W / 2, H * 0.3); } });
  const leoR = person(LEO); RS.add(leoR.group);

  // ── blue: the 2-of-5 test ──
  const YS = studio(E, '#4fd0ff', '#0a5fb0', '#084e92'); const YP = panel(YS, 2.8, 2.5, 400, 0.0, 2.0, -2.8);
  const drawTest = (t) => YP.p.draw((g, W, H) => { rr(g, 0, 0, W, H, 0, '#fbf8ef'); g.fillStyle = '#1b6fe0'; g.fillRect(0, 0, W, H * 0.14); g.fillStyle = '#fff'; g.font = `900 ${H * 0.07}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('THE 2-OF-5 TEST', W / 2, H * 0.07);
    g.fillStyle = '#6b7280'; g.font = `800 ${H * 0.045}px Inter`; g.fillText('THE LAST 5 YEARS BEFORE YOU SELL', W / 2, H * 0.2); const kO = clamp((t - w(6, 5)) / 0.4), kL = clamp((t - w(6, 10)) / 0.4);
    for (let i = 0; i < 5; i++) { const x = W * (0.06 + i * 0.176), y = H * 0.27, bw = W * 0.16, own = i >= 3 && kO > 0, live = i >= 1 && i <= 2 && kL > 0; rr(g, x, y, bw, H * 0.2, 16, own ? '#ffb300' : live ? '#2fb86a' : '#e6e2d4'); g.fillStyle = (own || live) ? '#fff' : '#9aa0aa'; g.font = `900 ${H * 0.045}px Inter`; g.fillText('YR ' + (i + 1), x + bw / 2, y + H * 0.1); }
    const row = (y, lab, k, col) => { rr(g, W * 0.06, y, W * 0.88, H * 0.17, 20, '#f0f4ff', k > 0 ? col : '#c9d2e6'); g.fillStyle = '#1f3b5c'; g.textAlign = 'left'; g.font = `900 ${H * 0.065}px Inter`; g.fillText(lab, W * 0.1, y + H * 0.085); tick(g, W * 0.86, y + H * 0.085, H * 0.09, clamp((k - 0.2) / 0.8), col); g.textAlign = 'center'; };
    row(H * 0.55, 'OWNED IT 2 YEARS', clamp((t - w(6, 9)) / 0.4), '#ffb300'); row(H * 0.76, 'LIVED IN IT 2 YEARS', clamp((t - w(6, 15)) / 0.4), '#2fb86a'); });
  const leoY = person(LEO); YS.add(leoY.group);

  // ── orange: payoff + the 2-year clock ──
  const FS = studio(E, '#ffb066', '#e8501a', '#c23d0e', 'rgba(255,255,255,0.14)'); const leoF = person(LEO); FS.add(leoF.group);
  const CP = panel(FS, 1.7, 2.0, 380, 1.0, 2.0, -2.7);
  CP.p.draw((g, W, H) => { rr(g, 0, 0, W, H, 0, '#fbf8ef'); g.fillStyle = '#e8453c'; g.fillRect(0, 0, W, H * 0.18); g.fillStyle = '#fff'; g.font = `900 ${H * 0.09}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('ONCE EVERY', W / 2, H * 0.09); g.fillStyle = '#10151f'; g.font = `900 ${H * 0.4}px Inter`; g.fillText('2', W / 2, H * 0.52); g.font = `900 ${H * 0.13}px Inter`; g.fillText('YEARS', W / 2, H * 0.83); });
  const coinsF = []; const GOLDM = () => new THREE.MeshStandardMaterial({ color: '#f7b21a', metalness: 0.75, roughness: 0.32 }); const shower = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 16), GOLDM(), 50); shower.frustumCulled = false; FS.add(shower); const D0 = new THREE.Object3D();
  const rain = (t, t0) => { const lt = t - t0; shower.visible = lt > 0; if (lt <= 0) return; for (let i = 0; i < 50; i++) { const y = 6 - ((lt * (1.6 + rnd(i) * 1.4) + rnd(i + 3) * 6) % 6); D0.position.set(-2.4 + rnd(i + 7) * 4.8, y, -1.8 - rnd(i + 11) * 1.2); D0.rotation.set(lt * 2 + i, lt * 3 + i, 0); D0.updateMatrix(); shower.setMatrixAt(i, D0.matrix); } shower.instanceMatrix.needsUpdate = true; };

  // ════════════ L0 · "What if you sold your house for a $220,000 profit, and paid zero tax?" ════════════
  add({ id: 'house-hero', at: 0, scene: HS, people: [], tr: 'cut', cam: { from: [0.3, 1.5, 6.0], to: [0.1, 1.8, 4.4], look: [0, 1.7, -3.2], fov: 42 }, dof: 0.0005,
    update: (t) => { house.visible = true; soldSign.visible = t > w(0, 5); leoH.group.visible = false; tagBuy.visible = tagSell.visible = false; },
    over: (lt, d, t) => { pill('WHAT IF YOU SOLD', 540, 300, '#fff', INK, 64, eob(clamp((t - w(0, 0)) / 0.3)), -0.03); pill('YOUR HOUSE?', 540, 430, YEL, INK, 70, eob(clamp((t - w(0, 4)) / 0.3)), 0.03); } });
  add({ id: 'profit-pop', at: w(0, 8) - 0.05, scene: NS, people: [leoN], tr: 'whip', cam: { from: [-1.0, 1.0, 7.2], to: [0.0, 1.0, 6.0], look: [0, 0.9, -1.8], fov: 40 }, dof: 0.0008,
    update: (t) => { NP.show(false); leoN.group.visible = true; leoN.at(0, 0, -1.2); act(leoN, t, [{ t: 0, pose: 'jumping', expr: 'surprised' }], 0.3, { hop: true }); },
    over: (lt, d, t) => { const k = eo(clamp((t - w(0, 8)) / 0.9)); pill('A PROFIT OF', 540, 300, '#fff', INK, 56, eob(clamp((t - w(0, 8)) / 0.3)), -0.03); outText(money(220000 * k), 540, 470, 150, '#59f08a', -0.02, 1); } });
  add({ id: 'zero-tax', at: w(0, 14), scene: FS, people: [leoF], tr: 'flash', cam: { from: [0.4, 1.6, 4.3], to: [0.2, 1.65, 3.3], look: [0, 1.45, -1.3], fov: 36 }, dof: 0.001,
    update: (t) => { CP.show(false); rain(t, 1e9); leoF.group.visible = true; leoF.at(0, 0, -1.2); act(leoF, t, [{ t: 0, pose: 'thumbsUp', expr: 'grin' }], 0.2); },
    over: (lt, d, t) => { pill('AND PAID…', 540, 270, '#fff', INK, 56, eob(clamp((t - w(0, 14)) / 0.3)), -0.03); stamp('ZERO TAX', 540, 410, 120, GRN, -0.05, (t - w(0, 16)) / 0.4); } });
  cue(0.1, 'whoosh', { gain: 0.5 }); cue(w(0, 0), 'pop', { gain: 0.5 }); cue(w(0, 5), 'slam', { gain: 0.7 }); cue(w(0, 8), 'pop', { gain: 0.6 }); cue(w(0, 16), 'slam', { gain: 0.9 });

  // ════════════ L1 · "Imagine you're Leo. You bought a house for $300,000." ════════════
  add({ id: 'leo-house', at: Ls(1), scene: HS, people: [leoH], tr: 'whip', cam: { from: [-1.6, 1.5, 5.4], to: [-0.4, 1.6, 4.0], look: [0, 1.5, -2.2], fov: 42 }, dof: 0.0008,
    update: (t) => { soldSign.visible = false; tagBuy.visible = false; tagSell.visible = false; leoH.group.visible = true; leoH.at(0.7, 0, -1.2); act(leoH, t, [{ t: 0, pose: 'wave', expr: 'happy' }, { t: w(1, 4), pose: 'thumbsUp', expr: 'wink' }], 0.3); },
    over: (lt, d, t) => { pill('IMAGINE YOU ARE LEO', 540, 290, '#fff', INK, 56, eob(clamp((t - w(1, 0)) / 0.3)), -0.03); } });
  add({ id: 'tag-buy', at: w(1, 6), scene: HS, people: [], tr: 'cut', cam: { from: [0.3, 1.9, 4.6], to: [-0.1, 1.9, 3.6], look: [-0.3, 1.9, -1.9], fov: 40 }, dof: 0.0007,
    update: (t) => { soldSign.visible = false; leoH.group.visible = false; tagBuy.visible = true; tagSell.visible = false; tagBuy.position.set(-0.3, 1.9, -1.9); tagBuy.rotation.z = Math.sin(t * 3) * 0.06; },
    over: (lt, d, t) => { pill('YOU BOUGHT IT FOR', 540, 270, '#fff', INK, 50, eob(clamp((t - w(1, 6)) / 0.3)), -0.03); stamp('$300,000', 540, 480, 110, '#e8700a', 0.03, (t - w(1, 8)) / 0.4); } });
  cue(Ls(1), 'whoosh', { gain: 0.5 }); cue(w(1, 0), 'pop', { gain: 0.5 }); cue(w(1, 8), 'slam', { gain: 0.8 });

  // ════════════ L2 · "Years later, you sell it for $520,000." ════════════
  add({ id: 'sold-sign', at: Ls(2), scene: HS, people: [leoH], tr: 'whip', cam: { from: [2.2, 1.0, 6.0], to: [1.0, 1.3, 4.8], look: [0.7, 1.3, -1.9], fov: 44 }, dof: 0.0007,
    update: (t) => { soldSign.visible = true; soldSign.scale.setScalar(0.6 + 0.4 * eob(clamp((t - w(2, 3)) / 0.35))); tagBuy.visible = false; tagSell.visible = false; leoH.group.visible = true; leoH.at(-0.2, 0, -1.1); act(leoH, t, [{ t: 0, pose: 'pointing', expr: 'happy' }], 0.3); },
    over: (lt, d, t) => { pill('YEARS LATER…', 540, 290, '#fff', INK, 56, eob(clamp((t - w(2, 0)) / 0.3)), -0.03); } });
  add({ id: 'numbers', at: w(2, 5) - 0.05, scene: NS, people: [leoN], tr: 'cut', cam: { from: [0.8, 1.9, 5.2], to: [0.2, 1.95, 3.9], look: [0, 1.95, -2.8], fov: 42 }, dof: 0.0006,
    update: (t) => { drawNums(t); NP.show(true); leoN.group.visible = false; },
    over: (lt, d, t) => { stamp('$520,000', 540, 300, 112, '#1b8a46', -0.04, (t - w(2, 6)) / 0.4); } });
  cue(Ls(2), 'whoosh', { gain: 0.5 }); cue(w(2, 3), 'slam', { gain: 0.7 }); cue(w(2, 6), 'pop', { gain: 0.7 });

  // ════════════ L3 · "Nastya from the tax office wants her cut of that profit." ════════════
  add({ id: 'nastya-cut', at: w(3, 0), scene: TS, people: [nasT, leoT], tr: 'cut', cam: { from: [-1.4, 1.7, 5.0], to: [-0.3, 1.6, 3.8], look: [0, 2.0, -2.0], fov: 46 }, dof: 0.0007,
    update: (t) => { drawBill(t); BP.show(true); BP.p.position.set(0.0, 2.65, -2.8); BP.f.position.set(0.0, 2.65, -2.86); nasT.group.visible = leoT.group.visible = true; nasT.at(0.55, 0, -1.5); leoT.at(-0.7, 0, -1.6); act(nasT, t, [{ t: 0, pose: 'pointing', expr: 'smug', extra: ['clip', 'lanyard'] }], 1.2, { flip: true }); act(leoT, t, [{ t: 0, pose: 'standing', expr: 'worried' }], 0.3); },
    over: (lt, d, t) => { pill('NASTYA FROM THE TAX OFFICE', 540, 270, '#e8453c', '#fff', 46, eob(clamp((t - w(3, 0)) / 0.3)), -0.02); pill('WANTS HER CUT', 540, 400, YEL, INK, 60, eob(clamp((t - w(3, 5)) / 0.3)), 0.03); } });
  cue(Ls(3), 'whoosh', { gain: 0.5 }); cue(w(3, 0), 'pop', { gain: 0.6 }); cue(w(3, 5), 'thud', { gain: 0.7 });

  // ════════════ L4 · "But there's a rule. Sell your main home, and the first $250,000 of profit is tax-free." ════════════
  add({ id: 'rule-open', at: Ls(4), scene: RS, people: [leoR], tr: 'whip', cam: { from: [1.2, 1.9, 5.4], to: [0.2, 1.95, 3.9], look: [0, 2.0, -2.8], fov: 44 }, dof: 0.0006,
    update: (t) => { drawRule(t); RP.show(true); RP.p.position.set(0, 2.0, -2.8); RP.f.position.set(0, 2.0, -2.86); leoR.group.visible = false; },
    over: (lt, d, t) => { pill("BUT THERE'S A RULE", 540, 270, '#fff', INK, 56, eob(clamp((t - w(4, 0)) / 0.3)), -0.03); } });
  add({ id: 'rule-leo', at: w(4, 8) - 0.05, scene: RS, people: [leoR], tr: 'cut', cam: { from: [0.2, 1.8, 6.0], to: [0.4, 1.8, 5.0], look: [0.4, 1.9, -2.6], fov: 44 }, dof: 0.0008,
    update: (t) => { drawRule(t); RP.show(true); RP.p.position.set(0.8, 2.0, -2.8); RP.f.position.set(0.8, 2.0, -2.86); leoR.group.visible = true; leoR.at(-1.0, 0, -1.5); act(leoR, t, [{ t: 0, pose: 'pointing', expr: 'happy' }], 0.3); },
    over: (lt, d, t) => { pill('THE FIRST $250,000', 540, 270, '#fff', INK, 52, eob(clamp((t - w(4, 10)) / 0.3)), -0.03); } });
  add({ id: 'tax-free', at: w(4, 17), scene: RS, people: [leoR], tr: 'flash', cam: { from: [0.1, 1.7, 5.6], to: [0.0, 1.7, 4.8], look: [0.0, 1.8, -2.8], fov: 42 }, dof: 0.0008,
    update: (t) => { drawRule(t); RP.show(true); RP.p.position.set(0, 2.0, -2.8); RP.f.position.set(0, 2.0, -2.86); leoR.group.visible = false; },
    over: (lt, d, t) => { stamp('TAX-FREE', 540, 280, 130, GRN, -0.05, (t - w(4, 19)) / 0.4); } });
  cue(Ls(4), 'whoosh', { gain: 0.5 }); cue(w(4, 3), 'pop', { gain: 0.6 }); for (let i = 0; i < 6; i++) cue(w(4, 10) + i * 0.25, 'tock', { gain: 0.5 }); cue(w(4, 19), 'slam', { gain: 0.9 });

  // ════════════ L5 · "Married and filing together? It's $500,000." ════════════
  add({ id: 'married', at: Ls(5), scene: RS, people: [leoR], tr: 'whip', cam: { from: [-1.0, 1.9, 5.8], to: [0.0, 2.0, 4.4], look: [0, 2.0, -2.8], fov: 44 }, dof: 0.0006,
    update: (t) => { drawRule(t); RP.show(true); RP.p.position.set(0, 2.0, -2.8); RP.f.position.set(0, 2.0, -2.86); leoR.group.visible = false; },
    over: (lt, d, t) => { pill('MARRIED & FILING TOGETHER?', 540, 270, '#fff', INK, 44, eob(clamp((t - w(5, 0)) / 0.3)), -0.03); stamp('$500,000', 540, 410, 120, '#7c4dff', 0.04, (t - w(5, 5)) / 0.4); } });
  add({ id: 'married-close', at: w(5, 4) - 0.05, scene: RS, people: [leoR], tr: 'cut', cam: { from: [0.7, 1.5, 6.2], to: [0.3, 1.6, 5.2], look: [-0.1, 1.6, -2.8], fov: 44 }, dof: 0.0008,
    update: (t) => { drawRule(t); RP.show(true); RP.p.position.set(0.5, 2.0, -2.8); RP.f.position.set(0.5, 2.0, -2.86); leoR.group.visible = true; leoR.at(-1.3, 0, -1.4); act(leoR, t, [{ t: 0, pose: 'jumping', expr: 'grin' }], 0.3, { hop: true }); },
    over: (lt, d, t) => { stamp('DOUBLE!', 540, 300, 120, '#7c4dff', -0.04, (t - w(5, 5)) / 0.4); } });
  cue(Ls(5), 'whoosh', { gain: 0.5 }); cue(w(5, 0), 'pop', { gain: 0.6 }); cue(w(5, 5), 'slam', { gain: 0.8 });

  // ════════════ L6 · "You just need two things. Own it for two years, and live in it for two of the last five." ════════════
  add({ id: 'two-things', at: Ls(6), scene: YS, people: [leoY], tr: 'whip', cam: { from: [0.2, 1.7, 5.4], to: [0.0, 1.8, 4.0], look: [0, 1.9, -2.8], fov: 46 }, dof: 0.0006,
    update: (t) => { drawTest(t); YP.show(true); leoY.group.visible = false; },
    over: (lt, d, t) => { pill('YOU JUST NEED TWO THINGS', 540, 270, '#fff', INK, 46, eob(clamp((t - w(6, 0)) / 0.3)), -0.03); } });
  add({ id: 'own-two', at: w(6, 5) - 0.05, scene: YS, people: [leoY], tr: 'cut', cam: { from: [1.0, 1.9, 4.4], to: [0.3, 1.9, 3.5], look: [0.2, 1.7, -2.8], fov: 40 }, dof: 0.0007,
    update: (t) => { drawTest(t); YP.show(true); leoY.group.visible = false; },
    over: (lt, d, t) => { pill('1. OWN IT 2 YEARS', 540, 270, '#ffb300', INK, 56, eob(clamp((t - w(6, 5)) / 0.3)), -0.03); } });
  add({ id: 'live-two', at: w(6, 10) - 0.05, scene: YS, people: [leoY], tr: 'flash', cam: { from: [-0.6, 1.5, 4.2], to: [-0.1, 1.5, 3.3], look: [0.0, 1.3, -2.8], fov: 40 }, dof: 0.0007,
    update: (t) => { drawTest(t); YP.show(true); leoY.group.visible = false; },
    over: (lt, d, t) => { pill('2. LIVE IN IT 2 YEARS', 540, 270, '#2fb86a', '#fff', 52, eob(clamp((t - w(6, 10)) / 0.3)), 0.03); note('2 of the last 5 years, not necessarily in a row', 540, 1700, 30); } });
  cue(Ls(6), 'whoosh', { gain: 0.5 }); cue(w(6, 5), 'pop', { gain: 0.6 }); cue(w(6, 9), 'sparkle', { gain: 0.6, dur: 0.8 }); cue(w(6, 10), 'pop', { gain: 0.6 }); cue(w(6, 15), 'sparkle', { gain: 0.6, dur: 0.8 });

  // ════════════ L7 · "So Leo pays zero tax, and Nastya leaves empty-handed." ════════════
  add({ id: 'bill-zero', at: Ls(7), scene: TS, people: [nasT, leoT], tr: 'whip', cam: { from: [1.4, 2.4, 5.8], to: [0.4, 2.5, 4.6], look: [0.0, 2.5, -2.8], fov: 44 }, dof: 0.0006,
    update: (t) => { drawBill(t); BP.show(true); BP.p.position.set(0.0, 2.65, -2.8); BP.f.position.set(0.0, 2.65, -2.86); nasT.group.visible = leoT.group.visible = false; },
    over: (lt, d, t) => { pill('SO LEO PAYS…', 540, 270, '#fff', INK, 56, eob(clamp((t - w(7, 0)) / 0.3)), -0.03); stamp('ZERO TAX', 540, 410, 120, GRN, -0.05, (t - w(7, 3)) / 0.4); } });
  add({ id: 'nastya-empty', at: w(7, 6) - 0.05, scene: TS, people: [nasT, leoT], tr: 'cut', cam: { from: [0.6, 1.6, 4.8], to: [0.1, 1.6, 3.7], look: [0.0, 1.9, -1.8], fov: 44 }, dof: 0.0008,
    update: (t) => { drawBill(t); BP.show(true); BP.p.position.set(0.0, 2.65, -3.2); BP.f.position.set(0.0, 2.65, -3.26); nasT.group.visible = leoT.group.visible = true; nasT.at(0.6, 0, -1.4); leoT.at(-0.7, 0, -1.5); act(nasT, t, [{ t: 0, pose: 'shrug', expr: 'sad', extra: ['clip', 'lanyard'] }], 1.2, { flip: true }); act(leoT, t, [{ t: 0, pose: 'thumbsUp', expr: 'grin' }], 0.3); },
    over: (lt, d, t) => { pill('NASTYA LEAVES EMPTY-HANDED', 540, 280, '#e8453c', '#fff', 42, eob(clamp((t - w(7, 6)) / 0.3)), -0.02); } });
  cue(Ls(7), 'whoosh', { gain: 0.5 }); cue(w(7, 3), 'slam', { gain: 0.9 }); cue(w(7, 7), 'pop', { gain: 0.6 });

  // ════════════ L8 · "You can use it once every two years. Would you sell?" ════════════
  add({ id: 'two-year-clock', at: Ls(8), scene: FS, people: [leoF], tr: 'whip', cam: { from: [-0.1, 1.8, 5.8], to: [0.3, 1.9, 4.6], look: [0.4, 1.9, -2.7], fov: 44 }, dof: 0.0006,
    update: (t) => { CP.show(true); CP.p.position.set(1.0, 2.0, -2.7); CP.f.position.set(1.0, 2.0, -2.76); rain(t, 1e9); leoF.group.visible = true; leoF.at(-0.5, 0, -1.4); act(leoF, t, [{ t: 0, pose: 'pointing', expr: 'happy' }], 0.3); },
    over: (lt, d, t) => { pill('YOU CAN USE IT', 540, 260, '#fff', INK, 56, eob(clamp((t - w(8, 0)) / 0.3)), -0.03); note('Generally once every 2 years · US federal rule (IRC §121) · not tax advice', 540, 1740, 26); } });
  add({ id: 'final-q', at: w(8, 8) - 0.05, scene: FS, people: [leoF], tr: 'cut', cam: { from: [0.5, 1.6, 4.0], to: [0.2, 1.65, 3.1], look: [0, 1.4, -1.3], fov: 36 }, dof: 0.001,
    update: (t) => { CP.show(false); rain(t, w(8, 8)); leoF.group.visible = true; leoF.at(0, 0, -1.2); act(leoF, t, [{ t: 0, pose: 'thinking', expr: 'thinking' }, { t: w(8, 10), pose: 'thumbsUp', expr: 'wink' }], 0.2); },
    over: (lt, d, t) => { stamp('WOULD YOU SELL?', 540, 300, 90, '#ff5a3c', 0.03, (t - w(8, 8)) / 0.4); note('Not tax advice · rules, limits and exceptions apply', 540, 1740, 26); } });
  cue(Ls(8), 'whoosh', { gain: 0.5 }); cue(w(8, 4), 'pop', { gain: 0.6 }); cue(w(8, 8), 'slam', { gain: 0.8 }); cue(Le(8), 'sparkle', { gain: 0.6, dur: 1.4 });

  D.S.sort((a, b) => a.at - b.at); return { shots: D.S, cues: CUES };
}
