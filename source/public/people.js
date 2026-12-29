(() => {
const rnd = (a, b) => a + Math.random() * (b - a), pick = (a) => a[Math.floor(Math.random() * a.length)];
const std = (c, r = 0.8, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
const SKIN = ['#c68e63', '#a86f48', '#8d5a3a', '#d6a57c'], CLOTH = [0xf2f0e8, 0x2b4c7e, 0x8c2f39, 0x2f6b4f, 0xc9772b, 0x55555f, 0x7a3b7d, 0xb8a27a].map((c) => std(c));
const hair = std(0x14100e, 0.6), shoe = std(0x1d1612, 0.5), trouser = [std(0x252a35), std(0x4a4036), std(0x1d1d20)];
const skins = SKIN.map((s) => std(new THREE.Color(s), 0.62));
const faces = SKIN.map((s) => { const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d'); g.fillStyle = s; g.fillRect(0, 0, 256, 128);
  const e = (x, y, w, h, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, w, h, 0, 0, 7); g.fill(); };
  for (const x of [52, 76]) { e(x, 58, 7, 4, '#f1e8e0'); e(x, 58, 3.5, 3.5, '#24140c'); e(x, 49, 10, 2, '#1c120c'); }
  e(64, 70, 3, 9, '#0000001c'); e(64, 77, 7, 3, '#00000028'); e(64, 88, 11, 3.5, '#8a3f3a'); e(42, 75, 9, 7, '#b0453522'); e(86, 75, 9, 7, '#b0453522');
  return new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(c), roughness: 0.62 }); });
const G = { head: new THREE.SphereGeometry(0.15, 24, 18), hair: new THREE.SphereGeometry(0.162, 20, 12, 0, 7, 0, 1.25), ball: new THREE.SphereGeometry(1, 12, 10), limb: new THREE.CylinderGeometry(1, 0.75, 1, 12),
  torso: new THREE.LatheGeometry([[0, 0], [0.17, 0], [0.155, 0.22], [0.21, 0.46], [0.19, 0.58], [0.06, 0.64], [0, 0.64]].map((p) => new THREE.Vector2(...p)), 20),
  skirt: new THREE.LatheGeometry([[0.25, 0], [0.19, 0.45], [0.16, 0.9]].map((p) => new THREE.Vector2(...p)), 20) };
function part(p, geo, m, x, y, z, sx = 1, sy = 1, sz = 1) { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.scale.set(sx, sy, sz); o.castShadow = true; p.add(o); return o; }
function joint(p, x, y, z) { const j = new THREE.Group(); j.position.set(x, y, z); p.add(j); return j; }
function limb(p, len, r, m) { part(p, G.limb, m, 0, -len / 2, 0, r, len, r); part(p, G.ball, m, 0, 0, 0, r, r, r); return joint(p, 0, -len, 0); }
function human(sit) {
  const g = new THREE.Group(), woman = Math.random() < 0.4, s = Math.floor(rnd(0, 4)), top = pick(CLOTH), leg = pick(trouser), h = { g, t: rnd(0, 9), act: pick(['stand', 'phone', 'talk', 'stand']), legs: [], knees: [], arms: [], elbows: [] };
  const hips = joint(g, 0, sit ? 0.52 : 0.92, 0);
  for (const x of [-0.1, 0.1]) { const hip = joint(hips, x, 0, 0), knee = limb(hip, 0.44, 0.085, leg), foot = limb(knee, 0.44, 0.065, leg);
    part(foot, G.ball, shoe, 0, 0, 0.05, 0.065, 0.05, 0.13); if (sit) { hip.rotation.x = -1.55; knee.rotation.x = 1.55; } h.legs.push(hip); h.knees.push(knee); }
  h.chest = joint(hips, 0, 0, 0); part(h.chest, G.torso, top, 0, 0, 0, 1, 1, 0.68);
  if (woman && !sit) part(hips, G.skirt, top, 0, -0.85, 0, 1, 1, 0.8);
  if (woman) { const d = part(h.chest, G.limb, pick(CLOTH), 0, 0.3, 0.13, 0.07, 0.72, 0.025); d.rotation.z = 0.65; }
  for (const x of [-0.24, 0.24]) { const sh = joint(h.chest, x, 0.54, 0), el = limb(sh, 0.3, 0.055, top), hand = limb(el, 0.27, 0.042, skins[s]); part(hand, G.ball, skins[s], 0, -0.03, 0, 0.038, 0.065, 0.028); sh.rotation.z = x * 0.35; h.arms.push(sh); h.elbows.push(el); }
  part(h.chest, G.limb, skins[s], 0, 0.66, 0, 0.05, 0.1, 0.05);
  h.head = joint(h.chest, 0, 0.82, 0); const face = part(h.head, G.head, faces[s], 0, 0, 0, 0.9, 1.08, 0.95); face.rotation.y = 0;
  part(h.head, G.ball, skins[s], 0, -0.012, 0.142, 0.022, 0.038, 0.028); for (const x of [-0.138, 0.138]) part(h.head, G.ball, skins[s], x, -0.005, 0, 0.018, 0.04, 0.028);
  const turban = !woman && Math.random() < 0.15, cap = part(h.head, G.hair, turban ? pick(CLOTH) : hair, 0, 0.012, -0.012, 0.94, turban ? 1.45 : 1.1, 1); cap.rotation.x = -0.35;
  if (woman) { part(h.head, G.ball, hair, 0, -0.08, -0.12, 0.13, 0.17, 0.08); part(h.head, G.ball, std(0xc01818), 0, 0.055, 0.14, 0.009, 0.009, 0.005); }
  else if (Math.random() < 0.6) part(h.head, G.ball, hair, 0, -0.047, 0.14, 0.045, 0.01, 0.012);
  g.scale.setScalar(woman ? rnd(0.98, 1.05) : rnd(1.05, 1.14));
  return h;
}
function animate(h, dt, walking, sit) {
  h.t += dt; const t = h.t, sw = walking ? Math.sin(t * 5.5) : 0;
  h.chest.scale.y = 1 + Math.sin(t * 1.8) * 0.008; h.head.rotation.y = Math.sin(t * 0.55) * 0.5; h.head.rotation.x = h.act === 'phone' ? 0.3 : Math.sin(t * 0.9) * 0.04;
  if (!sit) h.legs.forEach((l, i) => { const k = i ? -sw : sw; l.rotation.x = k * 0.5; h.knees[i].rotation.x = Math.max(0, -k) * 0.8; });
  h.arms.forEach((a, i) => { let x = (i ? sw : -sw) * 0.4, e = -0.15;
    if (!walking && h.act === 'phone' && i) { x = -0.35; e = -1.7; }
    if (!walking && h.act === 'talk' && !i) { x = -0.3 + Math.sin(t * 2.3) * 0.2; e = -1.1 + Math.sin(t * 3.1) * 0.35; }
    if (sit && !(h.act === 'phone' && i) && !(h.act === 'talk' && !i)) { x = -0.35; e = -0.9; }
    a.rotation.x = x; h.elbows[i].rotation.x = e; });
}

// Remove the old block figures and dress the boarding passengers
scene.traverse((o) => { const p = o.geometry?.parameters; if (p && ((p.width === 0.4 && p.height === 1.6) || (o.isInstancedMesh && (p.radiusTop === 0.18 || p.radius === 0.17)))) o.visible = false; });
const boarders = scene.children.filter((o) => o.isGroup && o.children[0]?.geometry?.parameters?.height === 1.2).map((o) => { o.children.forEach((c) => (c.visible = false)); const h = human(); o.add(h.g); return h; });

// Platform crowd, moved to whichever station is nearest
const crowd = Array.from({ length: 22 }, (_, i) => { const h = human(); h.walk = i % 4 === 0; h.x = h.walk ? rnd(-4.2, -3) : rnd(-7, -2.8); h.z = i * 7 - 45 + rnd(-2, 2); h.g.position.y = 0.8; h.g.rotation.y = h.walk ? 0 : rnd(0.6, 2.5); scene.add(h.g); return h; });
const tactile = std(0xe8b923, 0.7);
for (const [, s] of Rail.STATIONS) box(0.35, 0.05, 220, tactile, -2.35, 0.83, -s + 60);

// Coach interior for the passenger view
const coach = new THREE.Group(); coach.visible = false; scene.add(coach);
const wall = std(0xc9d6b0, 0.5), floor = std(0x6d7470, 0.3), seat = std(0x2d4f80, 0.9), steel = std(0xc8ccd0, 0.25, 0.9);
const tube = new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xfff2d0, emissiveIntensity: 1.4 });
const add = (w, hh, d, m, x, y, z) => { const o = box(w, hh, d, m, x, y, z, coach); o.castShadow = false; return o; };
add(3.3, 0.1, 22, floor, 0, 1.45, 0); add(3.3, 0.1, 22, wall, 0, 4.2, 0);
for (const x of [-1.65, 1.65]) { add(0.1, 1.05, 22, wall, x, 2.03, 0); add(0.1, 0.55, 22, wall, x, 3.95, 0); add(0.14, 0.05, 22, steel, x, 2.58, 0);
  for (let z = -11; z <= 11; z += 2.2) add(0.12, 1.15, 0.35, wall, x, 3.12, z);
  add(0.45, 0.04, 22, steel, x * 0.84, 3.75, 0); }
add(3.3, 2.8, 0.1, wall, 0, 2.85, -11); add(0.9, 2.2, 0.12, std(0x56636b, 0.4, 0.6), 0, 2.55, -10.96);
const fans = [];
for (let z = -9; z <= 9; z += 3) { for (const x of [-0.7, 0.7]) add(0.12, 0.05, 1.6, tube, x, 4.12, z);
  const f = new THREE.Group(); f.position.set(0, 4.02, z + 1.4); coach.add(f); for (let k = 0; k < 3; k++) { const b = box(0.55, 0.015, 0.11, steel, 0, 0, 0, f); b.rotation.y = k * 2.094; b.position.set(Math.cos(k * 2.094) * 0.27, 0, -Math.sin(k * 2.094) * 0.27); } fans.push(f); }
for (const x of [-0.45, 0.45]) { add(0.04, 0.04, 20, steel, x, 3.85, 0); for (let z = -9; z < 9; z += 1.5) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.022, 8, 20), wall); r.position.set(x, 3.55, z); coach.add(r); add(0.02, 0.2, 0.02, steel, x, 3.75, z); } }
const riders = [];
for (let z = -8; z <= 6; z += 2) for (const x of [-1.08, 1.08]) { add(1, 0.16, 0.55, seat, x, 1.95, z); add(1, 0.95, 0.14, seat, x, 2.45, z - 0.34); add(1.02, 0.06, 0.16, steel, x, 2.95, z - 0.34); add(0.1, 0.4, 0.4, steel, x, 1.68, z);
  for (const d of [-0.24, 0.24]) if (Math.random() < 0.62) { const h = human(true); h.g.position.set(x + d, 1.5, z - 0.08); h.g.scale.setScalar(0.95); coach.add(h.g); riders.push(h); } }
for (const z of [-6, -1]) { const h = human(); h.g.position.set(rnd(-0.2, 0.2), 1.5, z); h.g.rotation.y = rnd(-1, 1); coach.add(h.g); riders.push(h); }
const lamp = new THREE.PointLight(0xffe8c0, 0, 14); lamp.position.set(0, 3.9, 0); coach.add(lamp);
const b = document.createElement('button'); b.className = 'k'; b.textContent = '💺'; b.setAttribute('aria-label', 'Passenger'); b.style.cssText = 'left:126px;top:96px';
b.onclick = () => (view = view === 4 ? 1 : 4); document.body.append(b);

let prev = performance.now();
const under = renderer.render;
renderer.render = (s, c) => {
  if (c !== cam) return under(s, c);
  const now = performance.now(), dt = window.paused ? 0 : Math.min((now - prev) / 1000, 0.1); prev = now;
  const inside = view === 4, z = -train.s;
  coach.visible = inside; lamp.intensity = inside ? 0.7 : 0;
  const st = Rail.STATIONS.reduce((q, p) => (Math.abs(p[1] - train.s) < Math.abs(q[1] - train.s) ? p : q))[1];
  for (const h of crowd) { if (h.walk) { h.z += dt * 0.8 * h.dir || 0; h.dir = h.dir || 1; if (h.z > 100 || h.z < -45) h.dir *= -1; h.g.rotation.y = h.dir > 0 ? 0 : Math.PI; }
    h.g.position.set(h.x, 0.8, -st + h.z); h.g.visible = !inside && crowd.indexOf(h) < (window.crowdMax || 22) && Math.abs(h.g.position.z - z) < 220; if (h.g.visible) animate(h, dt, h.walk); }
  boarders.forEach((h) => animate(h, dt, true));
  if (inside) { const sway = Math.min(Math.abs(train.v) / 30, 1) * Math.sin(now / 130) * 0.012;
    coach.position.set(0, 0, z + 30); riders.forEach((h) => animate(h, dt, false, h.legs[0].rotation.x < -1)); fans.forEach((f) => (f.rotation.y += dt * 14)); }
  under(s, c);
};

// Upgrade list: clearcoat train paint and normal-mapped surfaces
function normalFrom(tex) { const src = tex.image, w = src.width, hh = src.height, d = src.getContext('2d').getImageData(0, 0, w, hh).data, c = document.createElement('canvas'); c.width = w; c.height = hh;
  const g = c.getContext('2d'), out = g.createImageData(w, hh), at = (x, y) => d[(((y + hh) % hh) * w + ((x + w) % w)) * 4];
  for (let y = 0; y < hh; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; out.data.set([128 + (at(x - 1, y) - at(x + 1, y)), 128 + (at(x, y + 1) - at(x, y - 1)), 255, 255], i); }
  g.putImageData(out, 0, 0); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.copy(tex.repeat); return t; }
const made = new Set();
scene.traverse((o) => { const m = o.material; if (m?.bumpMap && !made.has(m)) { made.add(m); m.normalMap = normalFrom(m.bumpMap); m.bumpMap.dispose(); m.bumpScale = 0.001; m.needsUpdate = true; } });
const coats = new Map();
setInterval(() => mine.traverse((o) => { const m = o.material; if (!m || m.isMeshPhysicalMaterial || !o.geometry.parameters?.shapes) return;
  if (!coats.has(m)) coats.set(m, new THREE.MeshPhysicalMaterial({ color: m.color, metalness: 0.55, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.06 })); o.material = coats.get(m); }), 1000);
})();
