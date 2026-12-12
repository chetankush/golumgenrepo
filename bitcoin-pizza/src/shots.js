// "WOULD YOU PAY 10,000 BITCOIN FOR TWO PIZZAS?" (Bitcoin Pizza Day, May 22 2010). Leo = you, Nastya = the teenager who says yes.
// Premium look: one bold colour world per beat (gradient + dot-pattern wall, stage spotlight disc under the cast), hand-drawn hero props
// (B coin, pizza, forum post, flip marquee, door), a camera move on every shot, no bloom.
import * as THREE from 'three';
import { ctx, clamp, lerp, eo, eio, eob, rnd } from './core/lib.js';
import { L, Le, lineWords } from './core/timing.js';
import { camera } from './core/engine.js';
import { INK, YEL, GRN, RED, BLU, loadViews, bx, cy, sp, canvasPlane, lights, desk, laptop, plant, room, LEO, NASTYA, person, act, pill, outText, stamp, director } from './kit.js';

const Wn = (line, n) => { const w = lineWords(line)[n]; return w ? w.s : L(line) + n * 0.3; };
export async function loadAssets() { loadViews(['day', 'dusk']); }
const ORG = '#f7931a', ORG2 = '#ffb44a';
const D0 = new THREE.Object3D();
const note = (txt, x, y, size = 28) => { ctx.save(); ctx.font = `800 ${size}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 8; ctx.strokeStyle = 'rgba(0,0,0,0.75)'; ctx.strokeText(txt, x, y); ctx.fillStyle = '#fff'; ctx.fillText(txt, x, y); ctx.restore(); };
const TEEN = { ...NASTYA, hat: undefined, shirt: '#ef4444' };   // Nastya, off duty: no inspector cap

// ── textures & props ──
function tex(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
const coinTex = () => tex(512, 512, (g, W) => { const r = W / 2; let gr = g.createRadialGradient(r * 0.8, r * 0.7, r * 0.1, r, r, r); gr.addColorStop(0, '#ffcf6e'); gr.addColorStop(1, ORG); g.fillStyle = gr; g.fillRect(0, 0, W, W);
  g.strokeStyle = '#c96f08'; g.lineWidth = 22; g.beginPath(); g.arc(r, r, r * 0.88, 0, 7); g.stroke(); g.strokeStyle = '#ffe3a0'; g.lineWidth = 6; g.beginPath(); g.arc(r, r, r * 0.78, 0, 7); g.stroke();
  g.fillStyle = '#fff'; g.font = '900 330px Inter'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 16; g.strokeStyle = '#b85f00'; g.strokeText('B', r, r + 14); g.fillText('B', r, r + 14);
  g.fillStyle = '#fff'; g.strokeStyle = '#b85f00'; g.lineWidth = 8; [-0.09, 0.07].forEach((dx) => [[-0.5, -0.36], [0.4, 0.55]].forEach(([a, b]) => { g.beginPath(); g.roundRect(r + dx * W - 9, r + a * W * 0.6 - 4, 18, (b - a) * W * 0.3 + 28, 6); g.fill(); })); });
const COIN_T = { t: null }; const getCT = () => COIN_T.t || (COIN_T.t = coinTex());
function btcCoin(r = 0.5) { const g = new THREE.Group(), h = r * 0.16; const rim = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 40), new THREE.MeshStandardMaterial({ color: '#e07b0c', metalness: 0.7, roughness: 0.35 })); rim.rotation.x = Math.PI / 2; rim.castShadow = true; g.add(rim);
  [1, -1].forEach((s) => { const f = new THREE.Mesh(new THREE.CircleGeometry(r * 0.985, 40), new THREE.MeshStandardMaterial({ map: getCT(), metalness: 0.35, roughness: 0.4 })); f.position.z = s * (h / 2 + 0.002); if (s < 0) f.rotation.y = Math.PI; g.add(f); }); return g; }
function pizzaTex() { return tex(512, 512, (g, W) => { const r = W / 2; g.clearRect(0, 0, W, W); g.fillStyle = '#e3a257'; g.beginPath(); g.arc(r, r, r, 0, 7); g.fill(); g.fillStyle = '#d98a3a'; g.beginPath(); g.arc(r, r, r * 0.93, 0, 7); g.fill(); g.fillStyle = '#e8453c'; g.beginPath(); g.arc(r, r, r * 0.84, 0, 7); g.fill(); g.fillStyle = '#ffd25e'; g.beginPath(); g.arc(r, r, r * 0.8, 0, 7); g.fill();
  g.fillStyle = '#ffe48f'; for (let i = 0; i < 26; i++) { const a = rnd(i) * 6.28, d = Math.sqrt(rnd(i + 3)) * r * 0.74; g.beginPath(); g.arc(r + Math.cos(a) * d, r + Math.sin(a) * d, 12 + rnd(i + 5) * 22, 0, 7); g.fill(); }
  for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.4, d = (0.28 + 0.4 * rnd(i + 9)) * r; const x = r + Math.cos(a) * d, y = r + Math.sin(a) * d; g.fillStyle = '#c92a2a'; g.beginPath(); g.arc(x, y, 34, 0, 7); g.fill(); g.fillStyle = '#9d1f1f'; [[-10, -8], [9, 4], [-3, 12]].forEach(([dx, dy]) => { g.beginPath(); g.arc(x + dx, y + dy, 5, 0, 7); g.fill(); }); g.fillStyle = 'rgba(255,255,255,0.28)'; g.beginPath(); g.arc(x - 10, y - 12, 9, 0, 7); g.fill(); }
  g.fillStyle = '#2fa84f'; for (let i = 0; i < 6; i++) { const a = i * 1.1 + 0.2, d = (0.2 + 0.45 * rnd(i + 21)) * r; g.beginPath(); g.ellipse(r + Math.cos(a) * d, r + Math.sin(a) * d, 20, 10, a, 0, 7); g.fill(); } }); }
const PT = { t: null };
function pizza(r = 0.4) { const g = new THREE.Group(); const cr = new THREE.Mesh(new THREE.CylinderGeometry(r, r, 0.05, 40), new THREE.MeshStandardMaterial({ color: '#d98a3a', roughness: 0.8 })); cr.castShadow = true; g.add(cr);
  const top = new THREE.Mesh(new THREE.CircleGeometry(r * 0.99, 40), new THREE.MeshBasicMaterial({ map: PT.t || (PT.t = pizzaTex()), transparent: true, toneMapped: false })); top.rotation.x = -Math.PI / 2; top.position.y = 0.027; g.add(top); return g; }
function pizzaBox(s = 0.9, label = true) { const g = new THREE.Group(); bx(s, 0.09, s, '#f3e6cc', 0, 0.045, 0, g); const lid = canvasPlane(s * 0.96, s * 0.96, 300); lid.rotation.x = -Math.PI / 2; lid.position.y = 0.092; g.add(lid);
  lid.draw((c, W, H) => { c.fillStyle = '#f3e6cc'; c.fillRect(0, 0, W, H); c.fillStyle = '#e8453c'; c.fillRect(0, H * 0.34, W, H * 0.32); c.fillStyle = '#fff'; c.font = `900 ${H * 0.2}px Inter`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('PIZZA', W / 2, H * 0.5); c.fillStyle = '#d98a3a'; c.beginPath(); c.arc(W / 2, H * 0.16, H * 0.08, 0, 7); c.fill(); c.beginPath(); c.arc(W / 2, H * 0.84, H * 0.08, 0, 7); c.fill(); }); return g; }
function tiltPizza(r, tilt) { const o = new THREE.Group(), inn = pizza(r); o.add(inn); o.rotation.x = tilt; o.userData.inner = inn; return o; }
const GOLDM = () => new THREE.MeshStandardMaterial({ color: ORG, metalness: 0.75, roughness: 0.32 });
function coins(scene, n, r = 0.1, h = 0.03) { const m = new THREE.InstancedMesh(new THREE.CylinderGeometry(r, r, h, 20), GOLDM(), n); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; scene.add(m); return m; }
// premium studio: gradient + dot-pattern wall, stage spot disc, soft key light
function studio(E, c1, c2, floor, dots = 'rgba(255,255,255,0.10)') { const S = new THREE.Scene(); S.background = new THREE.Color(c2); S.environment = E.envMap; S.environmentIntensity = 0.35;
  bx(40, 0.05, 40, floor, 0, 0, -3, S); const wall = canvasPlane(26, 14, 70); wall.position.set(0, 6, -5.1); S.add(wall);
  wall.draw((g, W, H) => { const gr = g.createRadialGradient(W * 0.5, H * 0.62, H * 0.05, W * 0.5, H * 0.62, H * 0.95); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(0, 0, W, H); g.fillStyle = dots; for (let y = 0; y < H; y += 46) for (let x = ((y / 46) % 2) * 23; x < W; x += 46) { g.beginPath(); g.arc(x, y, 6, 0, 7); g.fill(); } });
  lights(S, { keyI: 2.1, keyPos: [1.5, 6, 5], hemi: 1.6, sky: '#ffffff', ground: '#ffe9d0' }); return S; }

export function buildShots(E) {
  const D = director(E, camera), add = D.add, CUES = [], cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const Ls = (i) => L(i) - 0.03, w = Wn;

  // ── scene A: Leo's 2010 room (warm), desk + laptop + the coin pile ──
  const AR = room({ wall: '#7fd8ff', floor: '#d9a066', w: 12, depth: 7, h: 3.8, view: 'day', winX: 3.6 }); const AS = AR.scene; AS.background = new THREE.Color('#7fd8ff'); AS.environment = E.envMap; AS.environmentIntensity = 0.5; lights(AS, { keyI: 2.4, keyPos: [3, 7, 5], hemi: 1.5, box: 10 });
  const dk = desk(1.6, '#c99a66'); dk.position.set(-3.4, 0, -5.6); AS.add(dk); const mon = canvasPlane(1.0, 0.62, 420); mon.position.set(-3.4, 1.28, -5.56); AS.add(mon); bx(1.1, 0.72, 0.06, '#1f2937', -3.4, 1.28, -5.62, AS); bx(0.12, 0.3, 0.12, '#1f2937', -3.4, 0.9, -5.6, AS);
  const drawMon = (t) => mon.draw((g, W, H) => { const k = clamp((t - Ls(2)) / Math.max(0.5, w(2, 9) - Ls(2))); g.fillStyle = '#0b1220'; g.fillRect(0, 0, W, H); g.fillStyle = '#59f08a'; g.font = `900 ${H * 0.13}px Inter`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('MINING…', W * 0.06, H * 0.16); g.fillStyle = '#233044'; g.beginPath(); g.roundRect(W * 0.06, H * 0.34, W * 0.88, H * 0.16, 12); g.fill(); g.fillStyle = ORG; g.beginPath(); g.roundRect(W * 0.06, H * 0.34, W * 0.88 * k, H * 0.16, 12); g.fill(); g.fillStyle = '#fff'; g.font = `900 ${H * 0.2}px Inter`; g.fillText(Math.round(10000 * k).toLocaleString('en-US') + ' BTC', W * 0.06, H * 0.72); }); const pl = plant(); pl.position.set(-5.2, 0, -4.9); AS.add(pl);
  const NC = 1300, pile = coins(AS, NC), pileP = []; for (let i = 0; i < NC; i++) { const r = Math.sqrt(rnd(i)) * 1.5, a = rnd(i + 5) * 6.283, y = Math.max(0, 1.2 * (1 - r / 1.5)) * (0.75 + 0.25 * rnd(i + 9)); pileP.push({ x: Math.cos(a) * r, z: -2.6 + Math.sin(a) * r * 0.85, y, rx: (rnd(i + 2) - 0.5) * 1.2, rz: (rnd(i + 4) - 0.5) * 1.2 }); }
  const growPile = (k, full = 1) => { const n = Math.max(1, Math.floor(NC * clamp(k * 1.3) * full)), rs = (0.35 + 0.65 * eo(k)) * (0.6 + 0.4 * full), hs = eo(k) * (0.4 + 0.6 * full); for (let i = 0; i < n; i++) { const p = pileP[i]; D0.position.set(p.x * rs, p.y * hs + 0.015, -2.6 + (p.z + 2.6) * rs); D0.rotation.set(p.rx, 0, p.rz); D0.updateMatrix(); pile.setMatrixAt(i, D0.matrix); } pile.count = full <= 0.02 ? 0 : n; pile.instanceMatrix.needsUpdate = true; };
  const leoA = person(LEO); AS.add(leoA.group);
  const topCoin = btcCoin(0.32); topCoin.position.set(0, 1.9, -2.6); AS.add(topCoin);

  // ── scene H: hero coin studio (orange) ──
  const HS = studio(E, '#3a63e8', '#0c1a52', '#0a1640', 'rgba(255,255,255,0.07)'); const heroCoin = btcCoin(0.9); heroCoin.position.set(0, 1.5, -2.4); HS.add(heroCoin); const pizzaH = tiltPizza(0.55, 1.0); pizzaH.position.set(0.0, 0.9, -2.2); HS.add(pizzaH);
  const tag = canvasPlane(1.3, 1.7, 420, { transparent: true }); tag.position.set(0, 1.7, -2.4); HS.add(tag); tag.draw((g, W, H) => { g.strokeStyle = '#ffffff'; g.lineWidth = 8; g.beginPath(); g.moveTo(W / 2, H * 0.02); g.lineTo(W / 2, H * 0.2); g.stroke(); g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect(W * 0.1, H * 0.2, W * 0.8, H * 0.76, 36); g.fill(); g.fillStyle = '#0c1a52'; g.beginPath(); g.arc(W / 2, H * 0.29, 16, 0, 7); g.fill(); g.fillStyle = ORG; g.font = `900 ${H * 0.1}px Inter`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('10,000 BTC', W / 2, H * 0.46); g.fillStyle = '#0c1a52'; g.font = `800 ${H * 0.07}px Inter`; g.fillText('MAY 2010', W / 2, H * 0.6); g.fillStyle = '#7a8499'; g.font = `800 ${H * 0.06}px Inter`; g.fillText('PRICE TAG', W / 2, H * 0.74); }); tag.visible = false;

  // ── scene F: forum post (deep blue) ──
  const FS = studio(E, '#4f86ff', '#1b3a9c', '#16307f'); const post = canvasPlane(1.9, 2.3, 520); post.position.set(0, 1.85, -2.8); FS.add(post); bx(2.0, 2.4, 0.08, '#ffffff', 0, 1.85, -2.86, FS);
  const leoF = person(LEO); FS.add(leoF.group);
  const typed = (t) => { const a = w(3, 5), b = w(3, 12) + 0.3; return clamp((t - a) / Math.max(0.5, b - a)); };
  const drawPost = (t) => post.draw((g, W, H) => { g.fillStyle = '#f7f9ff'; g.fillRect(0, 0, W, H); g.fillStyle = '#2f5be0'; g.fillRect(0, 0, W, H * 0.13); g.fillStyle = '#fff'; g.font = `900 ${H * 0.055}px Inter`; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillText('BITCOIN FORUM · FOOD', W * 0.05, H * 0.065);
    g.fillStyle = '#e1e8ff'; g.beginPath(); g.arc(W * 0.12, H * 0.25, H * 0.05, 0, 7); g.fill(); g.fillStyle = '#1f3b5c'; g.font = `800 ${H * 0.04}px Inter`; g.fillText('YOU  ·  MAY 22, 2010', W * 0.22, H * 0.25);
    const txt = ['WANTED: 2 PIZZAS.', "I'LL PAY", '10,000 BTC.']; const total = txt.join('').length, n = Math.floor(total * typed(t)); let used = 0; g.font = `900 ${H * 0.08}px Inter`; g.fillStyle = '#111'; txt.forEach((ln, i) => { const part = ln.slice(0, Math.max(0, Math.min(ln.length, n - used))); used += ln.length; g.fillStyle = i === 2 ? '#e8700a' : '#111'; g.fillText(part, W * 0.06, H * (0.36 + i * 0.105)); });
    const bt = clamp((t - w(3, 12) - 0.3) / 0.25); g.fillStyle = bt > 0 && bt < 1 ? '#1b8a46' : '#2fb86a'; g.beginPath(); g.roundRect(W * 0.55, H * 0.84, W * 0.4, H * 0.1, 18); g.fill(); g.fillStyle = '#fff'; g.font = `900 ${H * 0.055}px Inter`; g.textAlign = 'center'; g.fillText(t > w(3, 12) + 0.5 ? 'POSTED ✓' : 'POST', W * 0.75, H * 0.89);
    const rp = clamp((t - w(4, 2)) / 0.35); if (rp > 0) { g.save(); g.globalAlpha = rp; g.translate(0, (1 - eo(rp)) * 30); g.fillStyle = '#d8f5e2'; g.beginPath(); g.roundRect(W * 0.05, H * 0.62, W * 0.9, H * 0.17, 16); g.fill(); g.fillStyle = '#12703a'; g.textAlign = 'left'; g.font = `900 ${H * 0.05}px Inter`; g.fillText('REPLY: DEAL! I\'LL ORDER', W * 0.09, H * 0.665); g.fillText('THEM FOR YOU. ✓', W * 0.09, H * 0.735); g.restore(); } });

  // ── scene P: pizza studio (red) ──
  const PS = studio(E, '#ff6b5b', '#b81d2e', '#8f1424'); const pz = tiltPizza(0.8, 1.15); pz.position.set(0, 0.95, -2.3); PS.add(pz); const box1 = pizzaBox(1.1), box2 = pizzaBox(1.1); box1.position.set(-0.5, 0.0, -2.2); box2.position.set(-0.5, 0.1, -2.2); PS.add(box1, box2);
  const leoP = person(LEO); PS.add(leoP.group);

  // ── scene D: the door (teal) ──
  const DS = studio(E, '#2fd8c6', '#0a7f8c', '#0a6b78'); bx(1.5, 2.7, 0.14, '#f2ecdf', 0.9, 1.35, -4.9, DS); bx(1.2, 2.5, 0.12, '#7a4a2a', 0.9, 1.25, -4.82, DS); [[0.62, 0.62], [0.62, 1.75]].forEach(([a, b]) => bx(0.8, 0.6, 0.04, '#8a5632', 0.9, b + 0.1, -4.74, DS)); sp(0.07, '#ffd43b', 1.38, 1.2, -4.7, DS);
  bx(1.4, 0.05, 0.6, '#ff8a3d', 0.9, 0.04, -4.3, DS); const leoD = person(LEO), teenD = person(TEEN, 1.62); DS.add(leoD.group, teenD.group); const dBox1 = pizzaBox(0.7), dBox2 = pizzaBox(0.7); dBox2.position.y = 0.1; const dBoxes = new THREE.Group(); dBoxes.add(dBox1, dBox2); DS.add(dBoxes);

  // ── scene T: "today" marquee (purple) ──
  const TS = studio(E, '#9b6bff', '#2b0f6b', '#200a52', 'rgba(255,255,255,0.08)'); const mq = canvasPlane(3.4, 2.1, 300); mq.position.set(0, 2.2, -2.9); TS.add(mq); bx(3.7, 2.4, 0.14, '#0d7a3a', 0, 2.2, -3.0, TS);
  for (let i = 0; i < 48; i++) { const a = i / 48, u = a < 0.25 ? a * 4 : a < 0.5 ? 1 : a < 0.75 ? 1 - (a - 0.5) * 4 : 0, v = a < 0.25 ? 0 : a < 0.5 ? (a - 0.25) * 4 : a < 0.75 ? 1 : 1 - (a - 0.75) * 4; const bu = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: i % 2 ? '#fff3b0' : '#ffffff', toneMapped: false })); bu.position.set(-1.78 + u * 3.56, 2.2 - 1.12 + v * 2.24, -2.84); TS.add(bu); }
  const drawMq = (t) => { const y0 = Ls(6), y1 = w(6, 2), c0 = w(6, 4), c1 = w(6, 9) - 0.1; mq.draw((g, W, H) => { g.fillStyle = '#12994a'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle';
      if (t < y1 + 0.1) { g.font = `900 ${H * 0.13}px Inter`; g.fillText('THE YEAR', W / 2, H * 0.17); g.fillStyle = '#10151f'; g.beginPath(); g.roundRect(W * 0.2, H * 0.32, W * 0.6, H * 0.5, 18); g.fill(); g.fillStyle = '#ffd43b'; g.font = `900 ${H * 0.36}px Inter`; g.fillText(String(2010 + Math.floor(16 * clamp((t - y0) / Math.max(0.3, y1 - y0)))), W / 2, H * 0.58); }
      else { const v = Math.round(400 * eo(clamp((t - c0) / Math.max(0.5, c1 - c0)))); g.font = `900 ${H * 0.115}px Inter`; g.fillText('10,000 BTC IS NOW', W / 2, H * 0.15); g.fillStyle = '#10151f'; g.beginPath(); g.roundRect(W * 0.08, H * 0.3, W * 0.84, H * 0.5, 18); g.fill(); g.fillStyle = '#59f08a'; g.font = `900 ${H * 0.34}px Inter`; g.fillText('$' + v + 'M' + (v >= 400 ? '+' : ''), W / 2, H * 0.57); } }); };
  const leoT = person(LEO); TS.add(leoT.group); const bigPile = coins(TS, 900, 0.11, 0.032); for (let i = 0; i < 900; i++) { const r = Math.sqrt(rnd(i + 40)) * 2.2, a = rnd(i + 45) * 6.283, y = Math.max(0, 1.5 * (1 - r / 2.2)) * (0.75 + 0.25 * rnd(i + 49)); D0.position.set(Math.cos(a) * r, y + 0.015, -1.4 + Math.sin(a) * r * 0.6); D0.rotation.set((rnd(i + 2) - 0.5) * 1.2, 0, (rnd(i + 4) - 0.5) * 1.2); D0.updateMatrix(); bigPile.setMatrixAt(i, D0.matrix); } bigPile.instanceMatrix.needsUpdate = true;
  const showers = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 16), GOLDM(), 60); showers.frustumCulled = false; TS.add(showers); const shower = (t, t0) => { const lt = t - t0; showers.visible = lt > 0; if (lt <= 0) return; for (let i = 0; i < 60; i++) { const y = 6 - ((lt * (1.6 + rnd(i) * 1.4) + rnd(i + 3) * 6) % 6); D0.position.set(-2.4 + rnd(i + 7) * 4.8, y, -1.8 - rnd(i + 11) * 1.2); D0.rotation.set(lt * 2 + i, lt * 3 + i, 0); D0.updateMatrix(); showers.setMatrixAt(i, D0.matrix); } showers.instanceMatrix.needsUpdate = true; };

  // ── scene C: yellow celebration / calendar ──
  const CS = studio(E, '#ffe27a', '#f4a30a', '#d98a00', 'rgba(255,255,255,0.18)'); const cal = canvasPlane(1.5, 1.7, 500); cal.position.set(0, 1.95, -2.7); CS.add(cal); const calF = bx(1.6, 1.8, 0.07, '#ffffff', 0, 1.95, -2.76, CS); const showCal = (v) => { cal.visible = calF.visible = v; };
  cal.draw((g, W, H) => { g.fillStyle = '#fbf8ef'; g.fillRect(0, 0, W, H); g.fillStyle = '#e8453c'; g.fillRect(0, 0, W, H * 0.2); g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `900 ${H * 0.1}px Inter`; g.fillText('MAY', W / 2, H * 0.1); g.fillStyle = '#10151f'; g.font = `900 ${H * 0.42}px Inter`; g.fillText('22', W / 2, H * 0.58); g.fillStyle = '#7a7a86'; g.font = `800 ${H * 0.08}px Inter`; g.fillText('2010', W / 2, H * 0.9); });
  const leoC = person(LEO); CS.add(leoC.group); const pizzaC = tiltPizza(0.5, 1.0); pizzaC.position.set(1.4, 0.7, -2.0); pizzaC.rotation.z = 0.2; CS.add(pizzaC); const coinC = btcCoin(0.45); coinC.position.set(-1.5, 1.2, -2.2); CS.add(coinC);

  const spin = (t) => { const r = Math.sin(t * 1.5) * 0.65; heroCoin.rotation.y = r; topCoin.rotation.y = t * 1.8; coinC.rotation.y = r; pizzaH.userData.inner.rotation.y = t * 0.6; pz.userData.inner.rotation.y = -t * 0.5; pizzaC.userData.inner.rotation.y = t * 0.5; };

  // ════════════ L0 · "Would you pay ten thousand bitcoin for two pizzas?" ════════════
  add({ id: 'hero-coin', at: 0, scene: HS, people: [], tr: 'cut', cam: { from: [0.2, 1.6, 5.2], to: [0.1, 1.6, 3.7], look: [0, 1.5, -2.4], fov: 40 }, dof: 0.0006,
    update: (t) => { spin(t); pizzaH.visible = false; tag.visible = false; heroCoin.visible = true; heroCoin.position.y = 1.5 + Math.sin(t * 2.4) * 0.05; },
    over: (lt, d, t) => { pill('WOULD YOU PAY', 540, 300, '#fff', INK, 68, eob(clamp((t - w(0, 0)) / 0.3)), -0.03); } });
  add({ id: 'pile-reveal', at: w(0, 3) - 0.05, scene: AS, people: [leoA], tr: 'whip', cam: { from: [0.3, 5.4, 6.6], to: [0.3, 2.6, 5.0], look: [0.3, 0.7, -2.5], look2: [0.3, 1.0, -2.4], fov: 46, fov2: 44 }, dof: 0.0005,
    update: (t) => { growPile(1); topCoin.visible = false; leoA.group.visible = true; leoA.at(1.15, 0, -1.2); act(leoA, t, [{ t: 0, pose: 'jumping', expr: 'surprised' }], 0.3, { hop: true }); },
    over: (lt, d, t) => { stamp('10,000 BITCOIN', 540, 330, 96, '#ff8a1f', -0.04, (t - w(0, 3)) / 0.4); } });
  add({ id: 'pizza-pair', at: w(0, 7) - 0.05, scene: PS, people: [], tr: 'flash', cam: { from: [-1.6, 3.2, 5.0], to: [0.2, 2.0, 3.6], look: [0, 0.9, -2.3], fov: 44, fov2: 40 }, dof: 0.0007,
    update: (t) => { spin(t); leoP.group.visible = false; pz.visible = true; pz.position.set(0, 0.95, -2.3); box1.position.set(-0.5, 0, -2.2); box2.position.set(-0.5, 0.1, -2.2); box1.visible = box2.visible = true; },
    over: (lt, d, t) => { stamp('TWO PIZZAS', 540, 330, 104, '#ffd43b', 0.04, (t - w(0, 7)) / 0.4); } });
  cue(0.1, 'whoosh', { gain: 0.5 }); cue(w(0, 0), 'pop', { gain: 0.5 }); cue(w(0, 3), 'slam', { gain: 0.8 }); cue(w(0, 7), 'slam', { gain: 0.8 });

  // ════════════ L1 · "Imagine you're Leo. It's 2010, and bitcoin is almost worthless." ════════════
  add({ id: 'leo-intro', at: Ls(1), scene: CS, people: [leoC], tr: 'whip', cam: { from: [-0.9, 1.6, 4.4], to: [-0.3, 1.6, 3.4], look: [0, 1.5, -1.6], fov: 38 }, dof: 0.001,
    update: (t) => { spin(t); showCal(false); leoC.group.visible = true; leoC.at(0, 0, -1.4); act(leoC, t, [{ t: 0, pose: 'wave', expr: 'happy' }, { t: w(1, 3), pose: 'thumbsUp', expr: 'wink' }], 0.3); },
    over: (lt, d, t) => { pill('IMAGINE YOU ARE LEO', 540, 290, '#fff', INK, 56, eob(clamp((t - w(1, 0)) / 0.3)), -0.03); stamp('2010', 540, 440, 130, RED, 0.03, (t - w(1, 4)) / 0.4); } });
  add({ id: 'worthless', at: w(1, 6) - 0.05, scene: HS, people: [], tr: 'cut', cam: { from: [1.2, 0.5, 3.2], to: [0.2, 0.9, 2.2], look: [0, 0.7, -2.2], fov: 46 }, dof: 0.0012,
    update: (t) => { spin(t); pizzaH.visible = false; tag.visible = false; heroCoin.visible = true; heroCoin.position.y = 0.55; heroCoin.scale.set(0.45, 0.45, 0.45); heroCoin.rotation.y = 0.5 + Math.sin(t * 2) * 0.15; },
    over: (lt, d, t) => { heroCoin.scale.set(1, 1, 1); pill('ALMOST WORTHLESS', 540, 300, '#fff', INK, 60, eob(clamp((t - w(1, 8)) / 0.3)), 0.03); } });
  cue(Ls(1), 'whoosh', { gain: 0.5 }); cue(w(1, 0), 'pop', { gain: 0.5 }); cue(w(1, 4), 'slam', { gain: 0.7 }); cue(w(1, 8), 'pop', { gain: 0.6 });

  // ════════════ L2 · "You mined ten thousand of them on your own computer. They're worth about forty dollars." ════════════
  add({ id: 'desk-mining', at: Ls(2), scene: AS, people: [leoA], tr: 'whip', cam: { from: [-1.2, 1.7, -1.4], to: [-2.5, 1.5, -2.9], look: [-3.3, 1.2, -5.5], look2: [-3.3, 1.3, -5.5], fov: 50, fov2: 44 }, dof: 0.0006,
    update: (t) => { drawMon(t); growPile(0.05); topCoin.visible = false; leoA.group.visible = true; leoA.at(-2.4, 0, -4.2); act(leoA, t, [{ t: 0, pose: 'pointing', expr: 'happy' }], 0.3); },
    over: (lt, d, t) => { pill('YOU MINED THEM', 540, 290, '#fff', INK, 60, eob(clamp((t - w(2, 0)) / 0.3)), -0.03); pill('ON YOUR OWN COMPUTER', 540, 420, YEL, INK, 46, eob(clamp((t - w(2, 6)) / 0.3)), 0.03); } });
  add({ id: 'pile-grows', at: w(2, 5), scene: AS, people: [leoA], tr: 'cut', cam: { from: [2.4, 2.2, 5.6], to: [0.9, 1.8, 4.4], look: [0.3, 0.9, -2.5], look2: [0.3, 1.2, -2.5], fov: 46, fov2: 42 }, dof: 0.0005,
    update: (t) => { drawMon(t); growPile(clamp((t - w(2, 2)) / Math.max(0.5, w(2, 9) - w(2, 2)))); topCoin.visible = false; leoA.group.visible = true; leoA.at(1.15, 0, -1.2); act(leoA, t, [{ t: 0, pose: 'jumping', expr: 'grin' }], 0.3, { hop: true }); },
    over: (lt, d, t) => { const v = Math.round(10000 * eo(clamp((t - w(2, 2)) / Math.max(0.5, w(2, 8) - w(2, 2))))); outText(v.toLocaleString('en-US') + ' BTC', 540, 360, 96, '#ffb44a', -0.02, 1); } });
  add({ id: 'price-tag', at: w(2, 10) - 0.05, scene: HS, people: [], tr: 'flash', cam: { from: [0.3, 1.8, 4.8], to: [0.1, 1.75, 3.6], look: [0, 1.7, -2.4], fov: 40 }, dof: 0.0008,
    update: (t) => { spin(t); pizzaH.visible = false; heroCoin.visible = false; tag.visible = true; tag.rotation.z = Math.sin(t * 3) * 0.06; },
    over: (lt, d, t) => { pill('WORTH ABOUT', 540, 270, '#fff', INK, 58, eob(clamp((t - w(2, 10)) / 0.3)), -0.03); stamp('$40', 540, 430, 170, GRN, 0.03, (t - w(2, 13)) / 0.4); } });
  cue(Ls(2), 'whoosh', { gain: 0.5 }); cue(w(2, 0), 'pop', { gain: 0.5 }); for (let i = 0; i < 6; i++) cue(w(2, 2) + i * 0.3, 'tock', { gain: 0.5 }); cue(w(2, 13), 'slam', { gain: 0.8 });

  // ════════════ L3 · "You get hungry. So you post online: ten thousand bitcoin, for two pizzas." ════════════
  add({ id: 'leo-hungry', at: Ls(3), scene: PS, people: [leoP], tr: 'whip', cam: { from: [0.0, 1.6, 4.6], to: [0.0, 1.55, 3.5], look: [0, 1.4, -1.8], fov: 38 }, dof: 0.001,
    update: (t) => { spin(t); pz.visible = false; box1.visible = box2.visible = false; leoP.group.visible = true; leoP.at(0, 0, -1.4); act(leoP, t, [{ t: 0, pose: 'thinking', expr: 'worried' }], 0.2); },
    over: (lt, d, t) => { pill('YOU GET HUNGRY', 540, 290, '#fff', INK, 62, eob(clamp((t - w(3, 0)) / 0.3)), -0.03); if (t > w(3, 2) - 0.1) pill('GROWL…', 540, 420, YEL, INK, 56, eob(clamp((t - w(3, 2)) / 0.25)), 0.04); } });
  add({ id: 'forum-type', at: w(3, 4), scene: FS, people: [leoF], tr: 'cut', cam: { from: [0.0, 2.0, 5.2], to: [0.0, 1.95, 3.7], look: [0, 1.85, -2.8], fov: 40 }, dof: 0.0006,
    update: (t) => { drawPost(t); leoF.group.visible = false; },
    over: (lt, d, t) => { pill('SO YOU POST ONLINE', 540, 250, '#fff', INK, 52, eob(clamp((t - w(3, 3)) / 0.3)), -0.02); } });
  add({ id: 'post-close', at: w(3, 9), scene: FS, people: [leoF], tr: 'cut', cam: { from: [1.0, 1.0, 3.8], to: [0.6, 1.0, 2.9], look: [0.5, 1.1, -2.8], fov: 36 }, dof: 0.0008,
    update: (t) => { drawPost(t); leoF.group.visible = false; },
    over: (lt, d, t) => { stamp('POSTED!', 540, 300, 120, GRN, -0.04, (t - w(3, 12) - 0.3) / 0.4); } });
  cue(Ls(3), 'whoosh', { gain: 0.5 }); cue(w(3, 2), 'thud', { gain: 0.6 }); for (let i = 0; i < 8; i++) cue(w(3, 6) + i * 0.32, 'tock', { gain: 0.6 }); cue(w(3, 12) + 0.35, 'pop', { gain: 0.8 });

  // ════════════ L4 · "Days later, a teenager says yes. Two pizzas show up at your door." ════════════
  add({ id: 'days-later', at: Ls(4), scene: DS, people: [leoD], tr: 'whip', cam: { from: [0.2, 1.7, 5.4], to: [0.6, 1.8, 3.4], look: [0.9, 1.5, -4.8], fov: 44 }, dof: 0.0007,
    update: (t) => { leoD.group.visible = false; teenD.group.visible = false; dBoxes.visible = false; },
    over: (lt, d, t) => { stamp('DAYS LATER', 540, 330, 120, '#ffd43b', -0.04, (t - Ls(4)) / 0.4); } });
  add({ id: 'teen-yes', at: w(4, 2), scene: FS, people: [], tr: 'flash', cam: { from: [-0.8, 1.9, 4.6], to: [0.0, 1.9, 3.5], look: [0, 1.7, -2.8], fov: 40 }, dof: 0.0006,
    update: (t) => { drawPost(t); leoF.group.visible = false; },
    over: (lt, d, t) => { pill('A TEENAGER…', 540, 250, '#fff', INK, 58, eob(clamp((t - w(4, 2)) / 0.3)), -0.03); stamp('SAYS YES!', 540, 400, 120, GRN, 0.04, (t - w(4, 4)) / 0.4); } });
  add({ id: 'door-delivery', at: w(4, 6) - 0.05, scene: DS, people: [leoD, teenD], tr: 'whip', cam: { from: [-1.2, 1.7, 4.6], to: [-0.2, 1.55, 3.6], look: [0.1, 1.3, -2.2], fov: 46 }, dof: 0.0006,
    update: (t) => { dBoxes.visible = true; dBoxes.position.set(0.75, 0.9, -1.5); leoD.group.visible = teenD.group.visible = true; leoD.at(-0.75, 0, -2.0); teenD.at(0.4, 0, -1.8); act(leoD, t, [{ t: 0, pose: 'standing', expr: 'surprised' }, { t: w(4, 10), pose: 'thumbsUp', expr: 'grin' }], 0.3); act(teenD, t, [{ t: 0, pose: 'standing', expr: 'happy' }], 1.1, { flip: true }); },
    over: (lt, d, t) => { pill('TWO PIZZAS', 540, 280, YEL, INK, 62, eob(clamp((t - w(4, 6)) / 0.3)), -0.03); pill('AT YOUR DOOR', 540, 410, '#fff', INK, 56, eob(clamp((t - w(4, 10)) / 0.3)), 0.03); } });
  cue(Ls(4), 'whoosh', { gain: 0.6 }); cue(Ls(4) + 0.2, 'slam', { gain: 0.7 }); cue(w(4, 2), 'pop', { gain: 0.6 }); cue(w(4, 4), 'sparkle', { gain: 0.6, dur: 1.0 }); cue(w(4, 10), 'pop', { gain: 0.7 });

  // ════════════ L5 · "You eat. You smile. Your bitcoin is gone." ════════════
  add({ id: 'leo-eats', at: Ls(5), scene: PS, people: [leoP], tr: 'whip', cam: { from: [1.4, 1.3, 4.6], to: [0.5, 1.4, 3.6], look: [0.3, 1.0, -1.8], fov: 42 }, dof: 0.001,
    update: (t) => { spin(t); pz.visible = true; pz.position.set(0.85, 0.95, -2.0); box1.position.set(0.85, 0, -1.7); box2.position.set(0.85, 0.1, -1.7); box1.visible = box2.visible = true; leoP.group.visible = true; leoP.at(-0.5, 0, -1.4); act(leoP, t, [{ t: 0, pose: 'thumbsUp', expr: 'happy' }, { t: w(5, 2), pose: 'wave', expr: 'wink' }], 0.3); },
    over: (lt, d, t) => { pill('YOU EAT. YOU SMILE.', 540, 290, '#fff', INK, 54, eob(clamp((t - w(5, 0)) / 0.3)), -0.03); } });
  add({ id: 'coins-gone', at: w(5, 4) - 0.05, scene: AS, people: [leoA], tr: 'cut', cam: { from: [0.6, 2.2, 5.4], to: [0.4, 1.7, 4.4], look: [0.3, 0.9, -2.5], fov: 44 }, dof: 0.0007,
    update: (t) => { const k = eo(clamp((t - w(5, 5)) / 0.9)); growPile(1, Math.max(0, 1 - k)); topCoin.visible = false; leoA.group.visible = true; leoA.at(1.1, 0, -1.2); act(leoA, t, [{ t: 0, pose: 'standing', expr: 'happy' }, { t: w(5, 6), pose: 'shrug', expr: 'worried' }], 0.3); },
    over: (lt, d, t) => { stamp('GONE', 540, 330, 150, RED, -0.04, (t - w(5, 7)) / 0.4); } });
  cue(Ls(5), 'whoosh', { gain: 0.5 }); cue(w(5, 1), 'pop', { gain: 0.6 }); cue(w(5, 5), 'thud', { gain: 0.7 }); cue(w(5, 7), 'slam', { gain: 0.9 });

  // ════════════ L6 · "Today, those coins are worth hundreds of millions of dollars." ════════════
  add({ id: 'time-jump', at: Ls(6), scene: TS, people: [leoT], tr: 'flash', cam: { from: [-2.2, 1.9, 6.4], to: [-0.4, 2.1, 4.4], look: [0, 2.1, -2.9], fov: 42 }, dof: 0.0006,
    update: (t) => { drawMq(t); shower(t, 1e9); bigPile.visible = false; leoT.group.visible = false; },
    over: (lt, d, t) => { pill('FAST FORWARD…', 540, 175, '#fff', INK, 58, eob(clamp((t - Ls(6)) / 0.3)), -0.03); } });
  add({ id: 'counter-up', at: w(6, 3) - 0.05, scene: TS, people: [leoT], tr: 'cut', cam: { from: [0.0, 2.2, 5.6], to: [0.0, 2.2, 4.0], look: [0, 2.2, -2.9], fov: 42 }, dof: 0.0006,
    update: (t) => { drawMq(t); shower(t, w(6, 5)); bigPile.visible = false; leoT.group.visible = false; },
    over: (lt, d, t) => { pill('TODAY', 540, 175, YEL, INK, 62, eob(clamp((t - w(6, 0)) / 0.3)), -0.03); note('Approx. at Dec 2026 prices. Changes daily. Not financial advice.', 540, 1770, 26); } });
  add({ id: 'pile-today', at: w(6, 7), scene: TS, people: [leoT], tr: 'whip', cam: { from: [-3.0, 2.4, 8.6], to: [0.4, 2.0, 7.4], look: [0, 1.5, -1.6], fov: 48, fov2: 46 }, dof: 0.0005,
    update: (t) => { drawMq(t); shower(t, 0); bigPile.visible = true; leoT.group.visible = true; leoT.at(1.45, 0, -0.8); act(leoT, t, [{ t: 0, pose: 'jumping', expr: 'surprised' }], 0.3, { hop: true }); },
    over: (lt, d, t) => { pill('HUNDREDS OF MILLIONS', 540, 175, '#fff', INK, 50, eob(clamp((t - w(6, 5)) / 0.3)), -0.02); note('Approx. at Dec 2026 prices. Changes daily. Not financial advice.', 540, 1770, 26); } });
  cue(Ls(6), 'whoosh', { gain: 0.6 }); cue(w(6, 0), 'pop', { gain: 0.6 }); for (let i = 0; i < 10; i++) cue(w(6, 4) + i * 0.22, 'tock', { gain: 0.5 }); cue(w(6, 9), 'sparkle', { gain: 0.7, dur: 1.4 });

  // ════════════ L7 · "This really happened in 2010, to a programmer named Laszlo." ════════════
  add({ id: 'leo-shock', at: Ls(7), scene: CS, people: [leoC], tr: 'whip', cam: { from: [0.4, 1.55, 3.4], to: [0.1, 1.6, 2.7], look: [0, 1.5, -1.4], fov: 34 }, dof: 0.001,
    update: (t) => { spin(t); showCal(false); leoC.group.visible = true; leoC.at(0, 0, -1.4); act(leoC, t, [{ t: 0, pose: 'standing', expr: 'surprised' }], 0.2); },
    over: (lt, d, t) => { stamp('TRUE STORY', 540, 300, 110, GRN, -0.04, (t - w(7, 0)) / 0.4); } });
  add({ id: 'laszlo-card', at: w(7, 5) - 0.05, scene: CS, people: [leoC], tr: 'cut', cam: { from: [-1.4, 1.9, 4.4], to: [-0.2, 1.95, 3.5], look: [0, 1.95, -2.7], fov: 40 }, dof: 0.0007,
    update: (t) => { spin(t); showCal(true); cal.position.set(0, 1.95, -2.7); calF.position.set(0, 1.95, -2.76); leoC.group.visible = false; },
    over: (lt, d, t) => { pill('A PROGRAMMER NAMED LASZLO', 540, 270, '#fff', INK, 44, eob(clamp((t - w(7, 7)) / 0.3)), -0.02); } });
  cue(Ls(7), 'whoosh', { gain: 0.5 }); cue(w(7, 0), 'slam', { gain: 0.8 }); cue(w(7, 7), 'pop', { gain: 0.7 });

  // ════════════ L8 · "Now it's called Bitcoin Pizza Day. Would you have bought the pizza?" ════════════
  add({ id: 'pizza-day', at: Ls(8), scene: CS, people: [leoC], tr: 'whip', cam: { from: [0.0, 1.9, 6.0], to: [0.0, 1.8, 4.6], look: [0, 1.5, -2.0], fov: 46 }, dof: 0.0005,
    update: (t) => { spin(t); showCal(true); cal.position.set(0.9, 2.0, -2.7); calF.position.set(0.9, 2.0, -2.76); leoC.group.visible = true; leoC.at(-0.6, 0, -1.4); act(leoC, t, [{ t: 0, pose: 'pointing', expr: 'happy' }], 0.3); },
    over: (lt, d, t) => { stamp('BITCOIN PIZZA DAY', 540, 300, 78, '#ff6b5b', -0.03, (t - w(8, 3)) / 0.4); } });
  add({ id: 'final-q', at: w(8, 6) - 0.05, scene: CS, people: [leoC], tr: 'cut', cam: { from: [0.5, 1.6, 4.0], to: [0.2, 1.65, 3.1], look: [0, 1.4, -1.3], fov: 36 }, dof: 0.001,
    update: (t) => { spin(t); showCal(false); leoC.group.visible = true; leoC.at(0, 0, -1.2); act(leoC, t, [{ t: 0, pose: 'thinking', expr: 'thinking' }, { t: w(8, 9), pose: 'thumbsUp', expr: 'wink' }], 0.2); },
    over: (lt, d, t) => { pill('WOULD YOU HAVE', 540, 250, '#fff', INK, 56, eob(clamp((t - w(8, 6)) / 0.3)), -0.03); pill('BOUGHT THE PIZZA?', 540, 380, '#ff6b5b', '#fff', 60, eob(clamp((t - w(8, 9)) / 0.3)), 0.03); } });
  cue(Ls(8), 'whoosh', { gain: 0.5 }); cue(w(8, 3), 'slam', { gain: 0.8 }); cue(w(8, 6), 'pop', { gain: 0.7 }); cue(Le(8), 'sparkle', { gain: 0.6, dur: 1.4 });

  D.S.sort((a, b) => a.at - b.at); return { shots: D.S, cues: CUES };
}
