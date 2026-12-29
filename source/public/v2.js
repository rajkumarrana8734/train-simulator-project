(() => {
const rnd = (a, b) => a + Math.random() * (b - a);
const M = (c, m = 0.4, r = 0.35) => mat(c, m, r), glass = M(0x0c1826, 0.9, 0.08), dark = M(0x1b1d20, 0.6, 0.55), steel = M(0xaab0b6, 0.85, 0.3);
let doors = [], open = 0, want = 0, until = 0, current;
function shell(g, z, len, color) {
  const s = new THREE.Shape(); s.moveTo(-1.55, 1.4); s.lineTo(1.55, 1.4); s.lineTo(1.55, 3.5); s.quadraticCurveTo(1.45, 4.3, 0, 4.35); s.quadraticCurveTo(-1.45, 4.3, -1.55, 3.5);
  const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false, curveSegments: 12 }), M(color));
  o.position.z = z - len / 2; o.castShadow = o.receiveShadow = true; g.add(o);
}
function sides(g, z, len, body, band, win, name, bars) {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 128; const x = c.getContext('2d');
  const hex = (n) => '#' + n.toString(16).padStart(6, '0');
  x.fillStyle = hex(body); x.fillRect(0, 0, 1024, 128); x.fillStyle = hex(band); x.fillRect(0, win ? 22 : 62, 1024, win ? 58 : 22);
  for (let i = 90; win && i < 900; i += win) { x.fillStyle = '#101c2a'; x.fillRect(i, 30, win - 12, 40);
    x.fillStyle = '#ffffff33'; x.fillRect(i + 4, 34, win - 20, 8); if (bars) { x.fillStyle = '#c9ced2'; for (let y = 40; y < 70; y += 9) x.fillRect(i, y, win - 12, 2); } }
  x.fillStyle = '#fff'; x.strokeStyle = '#111'; x.lineWidth = 3; x.font = 'bold 24px sans-serif'; x.textAlign = 'center'; x.strokeText(name, 512, 108); x.fillText(name, 512, 108);
  const t = new THREE.CanvasTexture(c); t.anisotropy = 8;
  for (const side of [-1, 1]) { const p = new THREE.Mesh(new THREE.PlaneGeometry(len, 2.1), new THREE.MeshStandardMaterial({ map: t, metalness: 0.3, roughness: 0.3 }));
    p.position.set(side * 1.585, 2.45, z); p.rotation.y = side * Math.PI / 2; g.add(p); }
}
function bogies(g, z, len) {
  box(2.9, 0.25, len - 0.3, dark, 0, 1.3, z, g); box(2, 0.6, len * 0.3, dark, 0, 0.9, z, g);
  for (const e of [-1, 1]) { const c = z + e * (len / 2 - 3.2); box(2.2, 0.35, 3.6, dark, 0, 0.95, c, g);
    for (const x of [-0.84, 0.84]) for (const d of [-1.2, 1.2]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.52, 0.16, 24), steel); w.rotation.z = Math.PI / 2; w.position.set(x, 0.83, c + d); g.add(w); } }
}
function doorSet(g, z, offsets, color) {
  for (const d of offsets) { box(0.06, 2, 1.1, M(0x050608, 0, 1), -1.58, 2.4, z + d, g);
    const leaf = box(0.08, 2, 1.1, M(color), -1.63, 2.4, z + d, g); box(0.02, 0.7, 0.6, glass, -0.05, 0.4, 0, leaf); doors.push([leaf, z + d]); }
}
function nose(g, z, long, color) {
  const n = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 20), M(color, 0.5, 0.2)); n.scale.set(1.55, 1.45, long); n.position.set(0, 2.75, z); g.add(n);
  const w = new THREE.Mesh(new THREE.SphereGeometry(1.02, 24, 12, Math.PI * 1.5 - 0.8, 1.6, 0.75, 0.55), glass); w.scale.copy(n.scale); w.position.copy(n.position); g.add(w);
  for (const x of [-0.7, 0.7]) box(0.35, 0.16, 0.1, new THREE.MeshBasicMaterial({ color: 0xfff6d0 }), x, 2.1, z - long * 0.9, g);
}
function panto(g, z) { for (const [y, a] of [[4.7, 0.7], [5.5, -0.7]]) for (const x of [-0.5, 0.5]) box(0.07, 0.07, 1.7, M(0x8a2a22), x, y, z, g).rotation.x = a; box(2.2, 0.07, 0.25, dark, 0, 6.05, z, g); }
function electric(g, body, band) {
  shell(g, 0, 19, body); sides(g, 0, 17, body, band, 0, 'WAP-7  भारतीय रेल'); bogies(g, 0, 19);
  for (const e of [-1, 1]) { box(2.5, 0.95, 0.1, glass, 0, 3.3, e * 9.53, g); box(2.9, 0.35, 0.2, band === 0xc0392b ? M(band) : steel, 0, 2.2, e * 9.55, g);
    for (const x of [-0.95, 0.95]) box(0.35, 0.35, 0.6, steel, x, 1.4, e * 9.8, g); }
  for (let z = -5; z <= 5; z += 2.5) for (const x of [-1.6, 1.6]) box(0.05, 0.8, 1.8, dark, x, 3.1, z, g);
  panto(g, -5); panto(g, 5);
}
function diesel(g) {
  const blue = M(0x2262c9), white = M(0xf0f0ea), yellow = M(0xf5d312);
  box(2.1, 2.3, 13, blue, 0, 2.6, -2.5, g); box(2.14, 0.6, 13.04, white, 0, 2.7, -2.5, g); box(3.1, 3, 3.4, blue, 0, 2.95, 5.8, g); box(3.14, 0.6, 3.44, white, 0, 2.7, 5.8, g);
  for (const x of [-1.57, 1.57]) { box(0.06, 0.8, 1, glass, x, 3.7, 5, g); box(0.06, 0.8, 1, glass, x, 3.7, 6.6, g); box(0.05, 0.05, 13, yellow, x, 2.4, -2.7, g); for (let z = -9; z < 4; z += 2.4) box(0.05, 1, 0.05, yellow, x, 1.9, z, g); }
  for (let z = -7; z < 2; z += 3) { box(0.8, 0.3, 0.8, dark, 0, 3.9, z, g); box(2.16, 1.4, 1.6, dark, 0, 2.5, z, g); }
  bogies(g, 0, 19);
}
const coach = (g, z, name, body, band, win, bars) => { shell(g, z, 22, body); sides(g, z, 21.8, body, band, win, name, bars); bogies(g, z, 22); doorSet(g, z, [-9.6, 9.6], body); box(1.8, 3, 0.8, dark, 0, 2.6, z - 11.4, g); };
const TRAINS = {
  'WAP-7': [123000, 4500000, (g) => { const h = new THREE.Group(); h.name = 'wap7-holder'; electric(h, 0xe9e6dc, 0xc0392b); g.add(h); }],
  'Vande Bharat': [430000, 6000000, (g) => { for (const i of [0, 1, 2, 3]) { const z = i * 22.6; coach(g, z, 'वंदे भारत  VANDE BHARAT', 0xf4f6f8, 0x1748a0, 62); doorSet(g, z, [0], 0x1748a0); } nose(g, -11, 5.5, 0xf4f6f8); panto(g, 24); }],
  'Rajdhani': [1200000, 4500000, (g) => { electric(g, 0xe9e6dc, 0xc0392b); for (const z of [22, 45, 68]) coach(g, z, 'RAJDHANI EXPRESS', 0xb0212b, 0xd9d9d9, 70); }],
  'Shatabdi': [800000, 4500000, (g) => { electric(g, 0xd9dde2, 0x1f4f9c); for (const z of [22, 45, 68]) coach(g, z, 'SHATABDI EXPRESS', 0x9aa4b0, 0x1f4f9c, 95); }],
  'Passenger diesel': [900000, 2900000, (g) => { diesel(g); for (const z of [22, 45, 68]) coach(g, z, 'भारतीय रेल  PASSENGER', 0x1d4e93, 0x8fc0ee, 55, true); }],
  'Metro': [200000, 2400000, (g) => { for (const i of [0, 1, 2]) { const z = i * 22.4; coach(g, z, 'METRO', 0xc7ccd1, 0x6b2fa0, 110); doorSet(g, z, [-3.5, 3.5], 0x9aa0a8); } nose(g, -11, 2.2, 0xc7ccd1); }],
};
mine.children.forEach((o) => (o.visible = false));
function choose(name) {
  if (train.v) return say('Stop before changing trains');
  const [mass, power, build] = TRAINS[name]; Object.assign(train, { mass, power });
  if (current) mine.remove(current); current = new THREE.Group(); doors = []; open = want = 0; build(current); mine.add(current); say(name);
}
choose('Rajdhani');
const menu = document.createElement('div');
menu.style.cssText = 'position:fixed;inset:0;z-index:9;background:#0b1626ee;display:none;flex-direction:column;gap:8px;align-items:center;justify-content:center';
for (const n in TRAINS) { const b = document.createElement('button'); b.textContent = n; b.style.width = '220px';
  b.onclick = () => { menu.style.display = 'none'; choose(n); view = 2; }; menu.append(b); }
const pickBtn = document.createElement('button'); pickBtn.textContent = '🚆'; pickBtn.className = 'k'; pickBtn.setAttribute('aria-label', 'Change train'); pickBtn.style.cssText = 'left:68px;top:96px';
pickBtn.onclick = () => (menu.style.display = 'flex'); document.body.append(pickBtn, menu);
document.querySelectorAll('select').forEach((s) => { if (s.options[1]?.text === 'Vande Bharat') s.remove(); });

const door = document.querySelector('[aria-label=Door]'), sfx = door.onclick;
door.onclick = () => { if (train.v) return say('Stop the train to open the doors'); if (!want) sfx(); want = 1 - want; until = want ? performance.now() + 8000 : 0; say(want ? 'Doors opening' : 'Doors closed'); };
const folk = Array.from({ length: 14 }, (_, i) => { const p = new THREE.Group(); box(0.4, 1.2, 0.3, M([0xd1495b, 0x2d6a4f, 0x3a5a9a, 0xe09f3e][i % 4], 0, 0.9), 0, 0.6, 0, p);
  const h = new THREE.Mesh(new THREE.SphereGeometry(0.19, 10, 10), M(0x9a6444, 0, 0.8)); h.position.y = 1.42; p.add(h); p.visible = false; scene.add(p); return p; });

// Rain: falling streaks, ground splashes, drops on the windows and lightning
rain.material.visible = false;
const N = 3500, pos = new Float32Array(N * 6), seed = Array.from({ length: N }, () => [rnd(-35, 35), rnd(0, 25), rnd(-35, 35), rnd(28, 40)]);
const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
const streaks = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: 0xbcccdc, transparent: true, opacity: 0.4, depthWrite: false })); streaks.frustumCulled = false; scene.add(streaks);
const sp = new Float32Array(900), sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
const splash = new THREE.Points(sg, new THREE.PointsMaterial({ color: 0xe4eef8, size: 0.09, transparent: true, opacity: 0.6 })); splash.frustumCulled = false; scene.add(splash);
const cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:1'; const wrap = document.createElement('div'); wrap.append(cv); document.body.append(wrap); const d2 = cv.getContext('2d');
let drops = [], prev = performance.now(), flash = 0, wet = false;
const inner = renderer.render;
renderer.render = (s, c) => {
  if (c !== cam) return inner(s, c);
  const now = performance.now(), dt = Math.min((now - prev) / 1000, 0.05), z = -train.s; prev = now;
  if (train.v && want) { want = 0; until = 0; }
  open += Math.max(-dt, Math.min(dt, want - open));
  for (const [leaf, home] of doors) leaf.position.z = home + open * 1.1;
  folk.forEach((p, i) => { p.visible = open > 0.3 && doors.length > 0 && Rail.STATIONS.some(([, at]) => Math.abs(at - train.s) <= 60);
    if (p.visible) { const [, home] = doors[i % doors.length], t = (now / 2500 + i * 0.37) % 1; p.position.set(-5.5 + t * 3.8, 0.8 + t * 0.5, z + home + rnd(-0.01, 0.01)); } });
  const r = rain.visible; streaks.visible = splash.visible = r;
  if (r !== wet) { wet = r; scene.traverse((o) => { if (o.material?.bumpMap) { o.material.roughness = r ? 0.35 : 0.95; o.material.color.setHex(r ? 0x6a6560 : 0xb5a794); } }); if (!r) drops = []; }
  if (r) {
    seed.forEach((q, i) => { q[1] -= q[3] * dt; if (q[1] < 0) q[1] += 25; const x = c.position.x + q[0], y = q[1], zz = c.position.z + q[2];
      pos.set([x, y, zz, x + 0.18, y + 0.9, zz + Math.min(Math.abs(train.v) * 0.03, 1)], i * 6); });
    for (let i = 0; i < 300; i++) sp.set([c.position.x + rnd(-20, 20), rnd(0.1, 0.35), c.position.z + rnd(-30, 20)], i * 3);
    geo.attributes.position.needsUpdate = sg.attributes.position.needsUpdate = true;
    if (Math.random() < dt / 9) flash = 1;
  }
  flash = Math.max(0, flash - dt * 4); renderer.toneMappingExposure = 0.92 + flash * 1.2 - (r ? 0.2 : 0);
  if (cv.width !== innerWidth || cv.height !== innerHeight) { cv.width = innerWidth; cv.height = innerHeight; }
  d2.clearRect(0, 0, cv.width, cv.height);
  if (r && view === 0) { if (drops.length < 90) drops.push([rnd(0.07, 0.93), rnd(0.11, 0.55), rnd(1.5, 4)]);
    d2.fillStyle = '#dcebff66'; d2.strokeStyle = '#ffffffaa';
    for (const q of drops) { q[1] += q[2] > 3 ? dt * 0.12 : 0; if (q[1] > 0.58) { q[0] = rnd(0.07, 0.93); q[1] = 0.11; }
      d2.beginPath(); d2.ellipse(q[0] * cv.width, q[1] * cv.height, q[2], q[2] * 1.35, 0, 0, 7); d2.fill(); d2.stroke(); } }
  inner(s, c);
};
})();
