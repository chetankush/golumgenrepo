// Cinema kit for the "Rick's Clips" look: one camera on a smooth path, ink outlines, practical lamps that really light,
// soft light shafts + dust, and a sun whose shadow box follows the camera through a big set.
import * as THREE from 'three';
import { lightRig } from './core/engine.js';
import { rnd } from './core/lib.js';

// ── camera rail ── keys: [{ t, pos:[x,y,z], look:[x,y,z], fov }]. Catmull-Rom through the keys (no stop at a key), eased at both ends.
export function rail(keys) {
  keys = keys.slice().sort((a, b) => a.t - b.t); const V = (a) => new THREE.Vector3(...a);
  const P = keys.map((k) => V(k.pos)), Lk = keys.map((k) => V(k.look)), F = keys.map((k) => k.fov ?? 42), n = keys.length;
  const cr = (p0, p1, p2, p3, u) => { const u2 = u * u, u3 = u2 * u; return 0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u2 + (-p0 + 3 * p1 - 3 * p2 + p3) * u3); };
  const crV = (A, i, u) => { const a = A[Math.max(0, i - 1)], b = A[i], c = A[Math.min(n - 1, i + 1)], d = A[Math.min(n - 1, i + 2)]; return new THREE.Vector3(cr(a.x, b.x, c.x, d.x, u), cr(a.y, b.y, c.y, d.y, u), cr(a.z, b.z, c.z, d.z, u)); };
  return (t) => { if (t <= keys[0].t) return { pos: P[0].clone(), look: Lk[0].clone(), fov: F[0] }; if (t >= keys[n - 1].t) return { pos: P[n - 1].clone(), look: Lk[n - 1].clone(), fov: F[n - 1] };
    let i = 0; while (i < n - 2 && t > keys[i + 1].t) i++; let u = (t - keys[i].t) / (keys[i + 1].t - keys[i].t);
    if (i === 0) u = u * u * (3 - 2 * u) * 0.5 + u * 0.5; if (i === n - 2) u = u * u * (3 - 2 * u) * 0.5 + u * 0.5;   // soft start + soft landing
    return { pos: crV(P, i, u), look: crV(Lk, i, u), fov: F[i] + (F[i + 1] - F[i]) * u }; };
}

// ── ink outlines (inverted hull): a black back-face copy pushed out along the normals ──
const inkMat = (w) => { const m = new THREE.MeshBasicMaterial({ color: '#15110d', side: THREE.BackSide });
  m.onBeforeCompile = (sh) => { sh.vertexShader = sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>\n transformed += normalize(normal) * ${w.toFixed(4)};`); }; return m; };
export function ink(root, { w = 0.018 } = {}) {
  const M = inkMat(w), list = []; root.traverse((o) => { if (!o.isMesh || o.userData.noInk || o.userData.ink) return; const m = o.material; if (!m || m.transparent || m.side === THREE.DoubleSide || o.geometry.type === 'PlaneGeometry') return; list.push(o); });
  for (const o of list) { let h; if (o.isInstancedMesh) { h = new THREE.InstancedMesh(o.geometry, M, o.instanceMatrix.count); h.instanceMatrix = o.instanceMatrix; h.frustumCulled = false; h.onBeforeRender = () => { h.count = o.count; h.visible = o.visible; }; } else h = new THREE.Mesh(o.geometry, M);
    h.userData.ink = true; h.castShadow = false; h.receiveShadow = false; o.userData.ink = true; o.add(h); if (o.isInstancedMesh) { o.remove(h); o.parent.add(h); h.position.copy(o.position); h.rotation.copy(o.rotation); h.scale.copy(o.scale); } }
  return list.length; }

// ── a practical lamp: glowing bulb (blooms) + a real point light ──
export function lampPost(S, x, z, { h = 3.0, col = '#ffd28a', I = 6, dist = 7 } = {}) {
  const g = new THREE.Group(), dark = new THREE.MeshStandardMaterial({ color: '#2b2621', roughness: 0.6, metalness: 0.3 });
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, h, 12), dark); pole.position.y = h / 2; pole.castShadow = true; g.add(pole);
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.22, 16), dark); cap.position.y = h + 0.12; g.add(cap);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: 5 })); bulb.position.y = h - 0.05; bulb.userData.noInk = true; g.add(bulb);
  const L = new THREE.PointLight(col, I, dist, 1.6); L.position.y = h - 0.15; g.add(L); g.position.set(x, 0, z); S.add(g); return { g, light: L, bulb }; }
// glowing window pane (blooms softly)
export function glowPane(w, h, col = '#ffcf7a', I = 2.2) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshStandardMaterial({ color: col, emissive: col, emissiveIntensity: I })); m.userData.noInk = true; return m; }

// ── light shaft: a soft additive slab of light (vertical gradient), placed in the sun's direction ──
let shaftTex = null;
function sTex() { if (shaftTex) return shaftTex; const c = document.createElement('canvas'); c.width = 64; c.height = 256; const g = c.getContext('2d'); const gr = g.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, 'rgba(255,255,255,0.0)'); gr.addColorStop(0.15, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 256);
  const gx = g.createLinearGradient(0, 0, 64, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(0.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = gx; g.fillRect(0, 0, 64, 256); shaftTex = new THREE.CanvasTexture(c); return shaftTex; }
export function shaft(S, x, y, z, { w = 1.2, h = 7, col = '#ffd9a0', op = 0.16, tilt = -0.45, yaw = 0.3 } = {}) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: sTex(), color: col, transparent: true, opacity: op, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false }));
  m.position.set(x, y, z); m.rotation.set(0, yaw, tilt); m.userData.noInk = true; S.add(m); return m; }
// floating dust motes catching the light (deterministic, a pure function of t)
export function dust(S, n, box, col = '#ffe7b8') { const geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3), seed = []; for (let i = 0; i < n; i++) seed.push([rnd(i * 4 + 101), rnd(i * 4 + 102), rnd(i * 4 + 103), rnd(i * 4 + 104)]);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: col, size: 0.035, transparent: true, opacity: 0.85, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); pts.frustumCulled = false; S.add(pts);
  return (t) => { for (let i = 0; i < n; i++) { const [a, b, c, d] = seed[i]; pos[i * 3] = box[0] + a * (box[1] - box[0]) + Math.sin(t * 0.3 + d * 9) * 0.2; pos[i * 3 + 1] = box[2] + ((b * (box[3] - box[2]) + t * (0.05 + d * 0.08)) % (box[3] - box[2])); pos[i * 3 + 2] = box[4] + c * (box[5] - box[4]) + Math.cos(t * 0.25 + a * 7) * 0.2; } geo.attributes.position.needsUpdate = true; }; }

// ── golden-hour sun: low warm key whose shadow box follows the camera's target ──
export function sun(S, { col = '#ffc98a', I = 3.0, dir = [6, 5, 4], box = 9, sky = '#bcd7ff', ground = '#6b4a2e', hemi = 0.55 } = {}) {
  const r = lightRig(S, { key: col, keyI: I, keyPos: dir, rimCol: '#9cc2ff', rimI: 0.8, sky, ground, hemiI: hemi, shadowBox: box, target: [0, 0, 0] });
  r.key.shadow.camera.far = 40; r.key.shadow.camera.updateProjectionMatrix(); const D = new THREE.Vector3(...dir);
  return { ...r, follow(look) { r.key.target.position.set(look.x, 0, look.z); r.key.position.set(look.x + D.x, D.y, look.z + D.z); r.key.target.updateMatrixWorld(); } }; }
