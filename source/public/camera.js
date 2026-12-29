// The only code that places the camera. Views are relative to the train.
(() => {
views.splice(0, views.length, 'Driver cab', 'Rear', 'Left side', 'Front', 'Passenger', 'Free (drag)', 'Right side');
const V = (x, y, z) => new THREE.Vector3(x, y, z), box3 = new THREE.Box3(), clamp = THREE.MathUtils.clamp;
let group = null, ext = { a: -10, b: 80 };
function extent() { // train length in train space, measured once per train
  const g = mine.children.find((o) => o.isGroup && o.visible && o.userData.train !== false && o !== cab);
  if (!g || g === group) return; group = g; box3.setFromObject(g); ext = { a: box3.min.z - mine.position.z, b: box3.max.z - mine.position.z }; }

// Real 3D driver's cabin, a child of the train
const cab = new THREE.Group(); cab.userData.train = false; cab.visible = false; mine.add(cab);
const wall = mat(0x9ca8a2, 0.3, 0.6), dark = mat(0x22272b, 0.4, 0.55), desk = mat(0x45515a, 0.4, 0.45), steel = mat(0xc9ced6, 0.9, 0.25), red = mat(0xb3261e, 0.3, 0.4);
const put = (w, h, d, m, x, y, z, p = cab) => { const o = box(w, h, d, m, x, y, z, p); o.castShadow = false; return o; };
// origin: driver's eye. Front windshield is 1.45 ahead.
put(3, 0.1, 3.4, dark, 0, -1.9, 0); put(3, 0.1, 3.4, wall, 0, 0.95, 0);
put(3, 1.35, 0.1, wall, 0, -1.18, -1.5); put(3, 0.3, 0.1, wall, 0, 0.76, -1.45);
for (const x of [-1.45, 0.1, 1.45]) put(0.1, 1.2, 0.1, dark, x, 0.08, -1.45);
for (const x of [-1.5, 1.5]) { put(0.08, 1.3, 3.4, wall, x, -1.2, 0); put(0.08, 0.3, 3.4, wall, x, 0.76, 0); for (const z of [-1.45, -0.35, 1.6]) put(0.1, 1.2, 0.14, dark, x, 0.08, z); }
put(3, 2.9, 0.1, wall, 0, -0.45, 1.7);
put(2.9, 0.12, 0.62, desk, 0, -0.66, -1.12).rotation.x = 0.28; put(2.9, 0.9, 0.3, desk, 0, -1.3, -1.2);
put(0.55, 0.12, 0.55, dark, 0, -1.1, 0.35); put(0.55, 0.8, 0.12, dark, 0, -0.65, 0.68); put(0.12, 0.7, 0.12, steel, 0, -1.5, 0.35);
const lever = (x, knob) => { const g = new THREE.Group(); g.position.set(x, -0.6, -0.98); cab.add(g); put(0.035, 0.22, 0.035, steel, 0, 0.11, 0, g); put(0.11, 0.07, 0.07, knob, 0, 0.24, 0, g); return g; };
const pw = lever(-0.55, dark), br = lever(0.55, red);
for (let i = 0; i < 10; i++) put(0.055, 0.035, 0.055, new THREE.MeshBasicMaterial({ color: [0x39d353, 0xf2b705, 0xe5484d][i % 3] }), -1.3 + i * 0.075, -0.585, -1.02);
for (let i = 0; i < 6; i++) put(0.05, 0.09, 0.05, steel, 0.8 + i * 0.1, -0.56, -1.02);
const cv = document.createElement('canvas'); cv.width = 512; cv.height = 160; const g = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv);
const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.25), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false })); screen.position.set(0, -0.48, -1.22); screen.rotation.x = -0.35; cab.add(screen);
function gauges() { g.fillStyle = '#10161d'; g.fillRect(0, 0, 512, 160);
  [['km/h', Math.abs(train.v) * 3.6, 180], ['BP', train.bp, 6], ['POWER', train.throttle, 8]].forEach(([l, v, max], i) => { const x = 86 + i * 170, a = Math.PI * (0.75 + 1.5 * Math.min(v / max, 1));
    g.fillStyle = '#eef0ea'; g.beginPath(); g.arc(x, 74, 66, 0, 7); g.fill(); g.strokeStyle = '#d11'; g.lineWidth = 5; g.beginPath(); g.moveTo(x, 74); g.lineTo(x + Math.cos(a) * 54, 74 + Math.sin(a) * 54); g.stroke();
    g.fillStyle = '#111'; g.font = 'bold 22px sans-serif'; g.textAlign = 'center'; g.fillText(Math.round(v), x, 114); g.fillText(l, x, 156 - 4); }); tex.needsUpdate = true; }
const wipers = [-0.75, 0.75].map((x) => { const w = new THREE.Group(); w.position.set(x, -0.5, -1.4); cab.add(w); put(0.025, 0.75, 0.02, dark, 0, 0.37, 0, w); return w; });
const light = new THREE.PointLight(0xffe2b0, 0, 4); light.position.set(0, 0.6, 0); cab.add(light);
// where the driver's eye is for each train: [height, z]
const EYE = { 430000: [3.4, -12.3], 1200000: [3.4, -9.7], 800000: [3.4, -9.7], 900000: [4.1, 5.6], 200000: [3.4, -12.1] };

// Drag to look, pinch to zoom in the free view, double tap to reset
let yaw = 0, pitch = 0, zoom = 1, seen = -1, from = null, blend = 1; const touch = new Map(), el = renderer.domElement;
el.addEventListener('pointerdown', (e) => { touch.set(e.pointerId, [e.clientX, e.clientY]); el.setPointerCapture(e.pointerId); });
el.addEventListener('pointermove', (e) => { const p = touch.get(e.pointerId); if (!p) return;
  if (touch.size === 2) { const q = [...touch.entries()].find(([id]) => id !== e.pointerId)[1]; zoom = clamp(zoom * Math.hypot(p[0] - q[0], p[1] - q[1]) / Math.max(1, Math.hypot(e.clientX - q[0], e.clientY - q[1])), 0.5, 2.5); }
  else { yaw -= (e.clientX - p[0]) * 0.005; pitch += (e.clientY - p[1]) * 0.004; } touch.set(e.pointerId, [e.clientX, e.clientY]); });
for (const t of ['pointerup', 'pointercancel']) el.addEventListener(t, (e) => touch.delete(e.pointerId));
el.addEventListener('dblclick', () => { yaw = pitch = 0; zoom = 1; });

// Solid boxes the camera may not enter
function solids(tz) { const list = [[-2.4, 2.4, 6.6, tz + ext.a - 0.8, tz + ext.b + 0.8]];
  for (const o of scene.children) if (o.isGroup && o.visible && (o.position.x === 6.8 || o.position.x === -11)) list.push([o.position.x - 2.4, o.position.x + 2.4, 5.2, o.position.z - 12, o.position.z + 118]);
  return list; }
const hit = (p, list) => list.find(([x0, x1, top, z0, z1]) => p.x > x0 && p.x < x1 && p.y < top && p.z > z0 && p.z < z1);
function collide(p, list) { p.y = Math.max(p.y, 1); const s = hit(p, list); if (!s) return p;
  const side = p.x >= (s[0] + s[1]) / 2 ? s[1] + 0.05 : s[0] - 0.05, up = s[2] + 0.05;
  if (Math.abs(side - p.x) < up - p.y) p.x = side; else p.y = up; return p; }

// Exterior view: preset position and target, then orbit by the drag
function exterior(v, tz, yw, pt, zm) {
  const a = ext.a, b = ext.b, c0 = (a + b) / 2, mid = Math.min(a + 18, c0);
  const [pos, at] = { 1: [V(7, 7, b + 16), V(0, 2.5, Math.max(b - 14, c0))], 2: [V(-11.5, 3.8, mid + 8), V(0, 2.4, mid - 2)], 3: [V(7, 4.2, a - 17), V(0, 2.5, Math.min(a + 8, c0))],
    5: [V(14, 11, mid + 22), V(0, 2.5, mid + 6)], 6: [V(13, 7.5, mid + 8), V(0, 2.4, mid - 2)] }[v];
  const s = new THREE.Spherical().setFromVector3(pos.clone().sub(at));
  s.theta += yw; s.phi = clamp(s.phi - pt, 0.25, 1.52); s.radius *= v === 5 ? zm : 1;
  at.z += tz; const p = V(0, 0, 0).setFromSpherical(s).add(at);
  return [p, at];
}
window.camCheck = () => { extent(); let bad = 0, n = 0; const list = solids(-train.s);
  for (const v of [1, 2, 3, 5, 6]) for (let y = 0; y < 6.3; y += 0.2) for (let q = -1.2; q <= 1.2; q += 0.2) for (const zm of [0.5, 1, 2.5]) { const [p] = exterior(v, -train.s, y, q, zm); n++; if (hit(collide(p, list), list)) bad++; } return [bad, n]; };

const fade = document.createElement('div'); fade.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;pointer-events:none'; document.body.append(fade);
let prev = performance.now(), tick = 0;
const under = renderer.render;
renderer.render = (sc, c) => {
  if (c !== cam) return under(sc, c);
  const now = performance.now(), dt = Math.min((now - prev) / 1000, 0.1); prev = now; extent();
  const tz = -train.s, mark = train.mass === 123000 && mine.getObjectByName("CabEye"), [eyeY, eyeZ] = mark ? [mark.position.y, mark.position.z] : EYE[train.mass] || EYE[1200000];
  if (view !== seen) { // interiors cut with a short fade; outside views glide
    const glide = seen >= 0 && ![0, 4].includes(view) && ![0, 4].includes(seen);
    from = glide ? c.userData.last?.clone() : null; blend = from ? 0 : 1; if (!from && seen >= 0) { fade.style.transition = 'none'; fade.style.opacity = 1; requestAnimationFrame(() => { fade.style.transition = 'opacity .35s'; fade.style.opacity = 0; }); }
    seen = view; yaw = pitch = 0; zoom = 1; }
  cab.visible = view === 0; light.intensity = view === 0 ? (night ? 0.5 : 0.25) : 0;
  let pos, at, fov = 62, near = 0.5;
  if (view === 0 || view === 4) {
    yaw = clamp(yaw, -1.2, 1.2); pitch = clamp(pitch, -0.5, 0.5); near = 0.3; fov = 72;
    pos = view === 0 ? V(0, eyeY, tz + eyeZ) : V(0.12, 3.55, tz + 38.6);
    at = V(Math.sin(yaw) * -10, -(view === 0 ? 1.6 : 0.9) - pitch * 8, -10 * Math.cos(yaw)).add(pos);
    if (view === 0) { mine.visible = true; cab.position.set(0, eyeY, eyeZ); pw.rotation.x = 0.5 - train.throttle / 8; br.rotation.x = 0.5 - train.brake / 5;
      wipers.forEach((w) => (w.rotation.z = rain.visible ? Math.sin(now / 320) * 0.9 : 1.45)); if (++tick % 6 === 0) gauges(); }
  } else {
    [pos, at] = exterior(view, tz, yaw, pitch, zoom);
    if (from) { blend = Math.min(1, blend + dt * 1.8); const k = blend * blend * (3 - 2 * blend); pos.lerpVectors(from.clone().setZ(from.z + tz), pos, k); if (blend === 1) from = null; }
    collide(pos, solids(tz));
  }
  if (c.fov !== fov || c.near !== near) { c.fov = fov; c.near = near; c.updateProjectionMatrix(); }
  c.position.copy(pos); c.lookAt(at); c.updateMatrixWorld();
  c.userData.last = pos.clone().setZ(pos.z - tz);
  under(sc, c);
};
const door = document.querySelector('[aria-label=Door]'), open = door.onclick;
door.onclick = () => { open(); if (!train.v) view = 2; };
})();
