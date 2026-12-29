(() => {
const rnd = (a, b) => a + Math.random() * (b - a), aniso = renderer.capabilities.getMaxAnisotropy();
function tex(base, cols, n, size, rx, ry) {
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) { g.fillStyle = cols[i % cols.length]; g.beginPath(); g.ellipse(rnd(0, 256), rnd(0, 256), rnd(1, size), rnd(1, size * 0.7), rnd(0, 3), 0, 7); g.fill(); }
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.anisotropy = aniso; return t;
}
const stone = (map) => new THREE.MeshStandardMaterial({ map, bumpMap: map, bumpScale: 0.08, roughness: 0.95 });
const gravel = stone(tex('#6e6258', ['#c9bcab', '#8a7a6a', '#4a4038', '#a89580', '#ddd3c4'], 2600, 7, 2, 2600));
const earth = stone(tex('#9a9474', ['#7f8f55', '#b0a27e', '#68783f', '#c2b595'], 1800, 9, 110, 850));
scene.traverse((o) => { const p = o.geometry?.parameters; if (!p) return;
  if (p.width === 900 && p.height === 1) o.material = earth;
  if (p.width === 5 && p.depth === 6500) o.material = gravel; });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));

// Extra running lines
const rail = mat(0x4a4440, 0.8, 0.35), tie = mat(0x9b9288);
for (const tx of [6.8, -11]) {
  box(3.6, 0.3, 6500, gravel, tx, -0.27, -3000);
  for (const x of [-0.84, 0.84]) box(0.09, 0.18, 6500, rail, tx + x, 0.15, -3000);
  many(new THREE.BoxGeometry(2.6, 0.12, 0.3), tie, 9000, (o, i) => o.position.set(tx, -0.06, 200 - i * 0.7));
}
// Overhead portals and wires
const iron = mat(0x3a3e42, 0.7, 0.5);
many(new THREE.BoxGeometry(22, 0.35, 0.35), iron, 55, (o, i) => o.position.set(-1.5, 7.6, 120 - i * 120));
many(new THREE.BoxGeometry(0.35, 8, 0.35), iron, 110, (o, i) => o.position.set(i % 2 ? -12.8 : 9.2, 3.8, 120 - (i >> 1) * 120));
for (const [x, y] of [[0, 7], [6.8, 6.2], [6.8, 7], [-11, 6.2], [-11, 7]]) box(0.03, 0.03, 6500, iron, x, y, -3000);

// Houses with floors, balconies and windows, plus a boundary wall
const houses = Array.from({ length: 170 }, (_, i) => ({ x: rnd(-22, -19), z: 150 - i * 38 + rnd(-6, 6), f: 2 + (i * 7) % 3, w: rnd(7, 11), c: [0xb9b9b4, 0xe9a08c, 0x8fb595, 0xc0c4ee, 0xb5705a, 0xead9a8][i % 6] }));
const floors = houses.flatMap((h) => Array.from({ length: h.f }, (_, k) => ({ ...h, y: k * 3 })));
const part = (w, hh, d, m, list, fn) => many(new THREE.BoxGeometry(w, hh, d), m, list.length, (o, i) => fn(o, list[i], i));
for (let k = 0; k < 6; k++) { const set = floors.filter((_, i) => i % 6 === k), m = mat(set[0].c);
  part(1, 3, 1, m, set, (o, h) => { o.scale.set(6, 1, h.w); o.position.set(h.x, h.y + 1.1, h.z); });
  part(1, 0.18, 1, m, set, (o, h) => { o.scale.set(7.4, 1, h.w + 0.6); o.position.set(h.x + 0.4, h.y + 2.65, h.z); }); }
const win = floors.flatMap((h) => [-0.28, 0, 0.28].map((d) => ({ ...h, d })));
part(0.1, 1.5, 1.3, mat(0x22303c, 0.9, 0.15), win, (o, h) => o.position.set(h.x + 3.02, h.y + 1.2, h.z + h.d * h.w));
box(0.3, 2, 6500, mat(0xd8c48e), -14.5, 0.6, -3000); box(0.4, 0.3, 6500, mat(0x7c2b25), -14.5, 1.75, -3000);
// Leafy trees
const tree = Array.from({ length: 500 }, (_, i) => ({ x: i % 2 ? rnd(-19, -16) : rnd(19, 23), z: rnd(-6300, 150), s: rnd(0.8, 1.4) }));
part(0.3, 3, 0.3, mat(0x5b4330), tree, (o, t) => o.position.set(t.x, 1, t.z));
const leaf = new THREE.MeshStandardMaterial({ map: tex('#3f6b2a', ['#5d8f35', '#2c5020', '#7aa646'], 900, 7, 2, 2), roughness: 1, flatShading: true });
many(new THREE.IcosahedronGeometry(1.5, 1), leaf, 1500, (o, i) => { const t = tree[i % 500];
  o.position.set(t.x + rnd(-1, 1), 3 + rnd(0, 1.5), t.z + rnd(-1, 1)); o.scale.setScalar(t.s * rnd(0.7, 1)); o.rotation.set(rnd(0, 3), rnd(0, 3), 0); });

// Locomotive detail: walkway, handrails, buffers, louvres, windows, tank, pantograph
const add = (w, h, d, m, x, y, z) => box(w, h, d, m, x, y, z, mine);
const yellow = mat(0xf5d312, 0.3, 0.5), black = mat(0x15171a, 0.5, 0.6), chrome = mat(0xc8ccd0, 0.95, 0.2), glass = mat(0x0d1a28, 0.9, 0.05);
add(3.35, 0.3, 19.6, black, 0, 1.3, 0); add(2.2, 0.8, 5, black, 0, 0.8, 0);
for (const x of [-1.66, 1.66]) { add(0.05, 0.05, 19, yellow, x, 2.5, 0);
  for (let z = -9.6; z <= 9.6; z += 2.4) add(0.05, 1.1, 0.05, yellow, x, 1.95, z); }
for (const x of [-1.57, 1.57]) { for (let z = -5; z <= 5; z += 2) { add(0.04, 1.1, 1.5, black, x, 3.2, z); for (let y = 2.8; y < 3.7; y += 0.2) add(0.07, 0.05, 1.5, chrome, x, y, z); }
  for (const z of [-8.3, 8.3]) add(0.05, 0.8, 1, glass, x, 3.4, z); }
for (const z of [-10, 10]) for (const x of [-0.95, 0.95]) {
  const b = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.12, 20), chrome); b.rotation.x = Math.PI / 2; b.position.set(x, 1.3, z); mine.add(b);
  add(0.18, 0.18, 0.55, black, x, 1.3, z * 0.975); }
for (const [y, z, a] of [[4.75, 4, 0.7], [5.5, 4, -0.7]]) for (const x of [-0.5, 0.5]) add(0.06, 0.06, 1.6, mat(0x8a2a22, 0.6, 0.4), x, y, z).rotation.x = a;
add(2.2, 0.06, 0.2, black, 0, 6.05, 4);

// Cab frame and controls in the style of the reference photo
const cv = document.createElement('canvas'); cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none';
document.body.append(cv); const g = cv.getContext('2d');
const rr = (x, y, w, h, r) => { g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); };
const fill = (c, x, y, w, h, r = 6) => { g.fillStyle = c; g.beginPath(); rr(x, y, w, h, r); g.fill(); };
function gauge(x, y, r, v, label) {
  g.fillStyle = '#e8e8e2'; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.lineWidth = 3; g.strokeStyle = '#222'; g.stroke();
  const a = Math.PI * (0.75 + 1.5 * Math.min(v, 1)); g.strokeStyle = '#d32020'; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); g.stroke();
  g.fillStyle = '#111'; g.font = `${Math.max(8, r * 0.4)}px sans-serif`; g.textAlign = 'center'; g.fillText(label, x, y + r * 0.75);
}
const css = document.createElement('style');
css.textContent = `.side,#vig~.side{display:none}#top{padding-right:64px;z-index:2;background:none;text-shadow:0 1px 3px #000;pointer-events:none}#top details{pointer-events:auto;background:#14263fdd;border-radius:6px;padding:4px}#speed{font-size:20px}
.k{position:fixed;z-index:3;border:2px solid #dfe6ee;background:#1c2b3acc;color:#fff;border-radius:8px;width:48px;height:44px;padding:0;font-size:20px}
input.k{accent-color:#2f7fe0;border-radius:24px;touch-action:none}`;
document.head.append(css);
const k = (e, s) => { e.classList.add('k'); e.style.cssText = s; document.body.append(e); return e; };
const find = (t) => [...document.querySelectorAll('.side button')].find((b) => b.textContent === t);
const move = (t, icon, s) => { const b = find(t); if (!b) return; b.textContent = icon; b.title = t; b.setAttribute('aria-label', t); k(b, s); };
k(document.querySelector('input[aria-label=Power]'), 'right:12px;bottom:84px;width:44px;height:42vh;writing-mode:vertical-lr;direction:rtl');
k(document.querySelector('input[aria-label=Brake]'), 'left:12px;bottom:10px;width:38vw;max-width:260px;height:44px;writing-mode:horizontal-tb;direction:ltr');
move('Horn', '📯', 'left:12px;bottom:62px'); move('Light', '💡', 'left:68px;bottom:62px'); move('Reverser', '⇅', 'left:124px;bottom:62px');
move('STOP', 'STOP', 'right:8px;bottom:14px;width:60px;height:60px;border-radius:50%;background:#c4161c;font-size:14px;font-weight:700');
move('Camera', '🎥', 'right:10px;top:8px'); move('Night', '🌙', 'right:10px;top:58px'); move('Rain', '🌧️', 'left:10px;top:196px'); move('Door', '🚪', 'left:10px;top:96px'); move('Full', '⛶', 'left:10px;top:146px');
const bt = document.createElement('span'); bt.textContent = 'BRAKE'; k(bt, 'left:12px;bottom:1px;width:auto;height:auto;font-size:10px;padding:0 6px');
const tag = document.createElement('span'); tag.textContent = 'POWER'; k(tag, 'right:8px;bottom:calc(88px + 42vh);width:auto;height:auto;font-size:11px;padding:2px 6px');

requestAnimationFrame(function tick(now) {
  const W = innerWidth, H = innerHeight;
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  for (const c of document.querySelectorAll('body>canvas')) if (c !== cv && c !== renderer.domElement) c.style.display = 'none';
  g.clearRect(0, 0, W, H);
  if (false) {
    const top = H * 0.1, wh = H * 0.5, m = W * 0.06, mid = W * 0.05, ww = (W - 2 * m - mid) / 2, p = top + wh;
    const holes = () => { rr(m, top, ww, wh, 16); rr(m + ww + mid, top, ww, wh, 16); };
    const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#77797a'); gr.addColorStop(0.6, '#a9aaa6'); gr.addColorStop(1, '#4d5052');
    g.fillStyle = gr; g.beginPath(); g.rect(0, 0, W, H); holes(); g.fill('evenodd');
    g.lineWidth = 8; g.strokeStyle = '#2b2d2f'; g.beginPath(); holes(); g.stroke();
    for (const x0 of [m, m + ww + mid]) for (let i = 1; i < 8; i++) fill('#2b2d2f', x0 + (i * ww) / 8, top, 3, wh, 1);
    if (rain.visible) { g.strokeStyle = '#111'; g.lineWidth = 5; for (const x of [m + ww / 2, m + ww * 1.5 + mid]) { const a = -Math.PI / 2 + Math.sin(now / 350); g.beginPath(); g.moveTo(x, p); g.lineTo(x + Math.cos(a) * wh * 0.6, p + Math.sin(a) * wh * 0.6); g.stroke(); } }
    fill('#1d2023', W / 2 - W * 0.035, top + wh * 0.15, W * 0.07, wh * 0.4);
    fill('#8d8f8b', 0, p + 14, W, H - p, 0); fill('#c2c3bd', 0, p + 14, W, 6, 0);
    const r = Math.min(W * 0.055, H * 0.065), y = p + 30 + r;
    fill('#3b3f42', W / 2 - r * 5, y - r - 8, r * 10, r * 2 + 16);
    [[Math.abs(train.v) * 3.6 / 180, 'km/h'], [train.bp / 6, 'BP'], [train.throttle / 8, 'PWR'], [train.brake / 5, 'BRK']].forEach(([v, l], i) => gauge(W / 2 + (i - 1.5) * r * 2.4, y, r, v, l));
    for (let i = 0; i < 16; i++) { const x = (i < 8 ? W * 0.04 + i * W * 0.03 : W * 0.73 + (i - 8) * W * 0.03); fill('#4a4d50', x, y - 14, W * 0.022, 30, 3); fill('#3f9fd8', x + 2, y - (i % 3 ? 10 : 2), W * 0.022 - 4, 14, 2); }
  }
  requestAnimationFrame(tick);
});
})();
