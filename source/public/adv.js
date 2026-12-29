(() => {
const rnd = (a, b) => a + Math.random() * (b - a);
const audio = [], AC = window.AudioContext || window.webkitAudioContext;
window.AudioContext = function () { const a = new AC(); audio.push(a); return a; };
const step = Rail.step; Rail.step = (t, dt) => { if (!window.paused) step(t, dt); };
const SPEC = { 430000: [160, 1.7, 3.5], 1200000: [130, 1.1, 3], 800000: [150, 1.3, 3], 900000: [100, 0.8, 2.2], 200000: [80, 2, 3], 123000: [140, 1.5, 1] };

const sel = (l) => document.querySelector(`select[aria-label=${l}]`);
function reset() {
  Object.assign(train, { s: Rail.STATIONS[sel('From').value][1], v: 0, throttle: 0, brake: 3, emergency: false, dir: 1, bp: 3.8 });
  train.start = prevS = train.s; sel('To').onchange(); window.resetScore(); window.resetTold();
}
window.applyTrip = (from, to, name) => {
  train.v = 0; [...document.querySelectorAll('button')].find((b) => b.textContent === name).click();
  sel('From').value = from; sel('To').value = to; reset(); view = 1; window.paused = false; say(`${name}: have a safe journey`);
};

// Pause menu
const menu = document.createElement('div');
menu.style.cssText = 'position:fixed;inset:0;z-index:40;background:#050b16bb;backdrop-filter:blur(8px);display:none;flex-direction:column;gap:12px;align-items:center;justify-content:center;color:#fff;font:700 26px system-ui';
menu.append('Game paused');
const hide = () => { menu.style.display = 'none'; window.paused = false; };
for (const [label, fn] of [['▶ Resume', hide], ['↻ Restart', () => { reset(); hide(); }], ['⌂ Home', () => { menu.style.display = 'none'; reset(); window.showHome(); }]]) {
  const b = document.createElement('button'); b.textContent = label; b.className = 'm'; b.onclick = fn; menu.append(b); }
const pause = document.createElement('button'); pause.textContent = '⏸'; pause.className = 'k'; pause.setAttribute('aria-label', 'Pause'); pause.style.cssText = 'left:10px;top:42px';
pause.onclick = () => { window.paused = true; window.speechSynthesis?.cancel(); menu.style.display = 'flex'; };
document.body.append(pause, menu);

// Smoother glass buttons with names
const css = document.createElement('style');
css.textContent = `.k,.m{background:linear-gradient(160deg,#3d5572dd,#101c2edd)!important;border:1px solid #ffffff66!important;border-radius:14px;box-shadow:0 4px 12px #0008,inset 0 1px 0 #fff4;transition:transform .12s,filter .12s;-webkit-tap-highlight-color:transparent;user-select:none}
button.k:active,.m:active{transform:scale(.9);filter:brightness(1.6)}button.k[aria-label=STOP]{background:radial-gradient(circle at 35% 30%,#ff6a5e,#a50d12)!important;border-radius:50%}
button.k:not([aria-label=STOP])::after{content:attr(aria-label);display:block;font:600 7px system-ui;white-space:nowrap;overflow:hidden}button.k{line-height:1.1;font-size:18px}
.m{width:220px;padding:13px;color:#fff;font:700 18px system-ui}`;
document.head.append(css);

// Other trains on the neighbouring lines
function other(x, color) {
  const g = new THREE.Group(), body = mat(color, 0.5, 0.35), band = mat(0xeeeeea, 0.3, 0.4), glass = mat(0x0c1826, 0.9, 0.1), dark = mat(0x1b1d20, 0.6, 0.6);
  for (let i = 0; i < 6; i++) { const z = i * 21;
    box(3, 2.7, 20, i ? body : mat(0xd9a21b, 0.5, 0.35), 0, 2.6, z, g); box(2.6, 0.35, 19.4, mat(0x8d949b, 0.7, 0.4), 0, 4.1, z, g);
    box(3.04, 0.9, i ? 18 : 2, glass, 0, 3.1, i ? z : z - 9, g); box(3.06, 0.25, 20.02, band, 0, 2.2, z, g);
    box(2.4, 0.7, 4, dark, 0, 0.9, z - 6, g); box(2.4, 0.7, 4, dark, 0, 0.9, z + 6, g); box(2, 2.4, 1.1, dark, 0, 2.6, z + 10.5, g); }
  g.position.x = x; g.visible = false; scene.add(g); return { g, s: 0, v: 0, wait: 0, horn: false };
}
const up = other(6.8, 0x1d4e93), down = other(-11, 0x2e6b4a); up.wait = 4; down.wait = 18;

// Three-light signals with glow
const c = document.createElement('canvas'); c.width = c.height = 64; const q = c.getContext('2d'), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32);
gr.addColorStop(0, '#fff'); gr.addColorStop(0.3, '#fff8'); gr.addColorStop(1, '#fff0'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64);
const glow = new THREE.CanvasTexture(c);
const signals = [700, 2200, 3500, 4900, 6700, 7900, 9700, 10800].map((at, i) => {
  box(0.18, 5.4, 0.18, mat(0x555a5e, 0.8, 0.4), -2.4, 2.7, -at); box(0.55, 1.5, 0.3, mat(0x0b0b0b), -2.4, 5.6, -at);
  const lamps = [0xff2a1f, 0xffc414, 0x25ff6a].map((col, k) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glow, color: col, depthWrite: false })); s.position.set(-2.4, 6.05 - k * 0.45, -at + 0.22); scene.add(s); return s; });
  return { at, off: i * 13, lamps, state: 2 };
});
const chip = document.createElement('div');
chip.style.cssText = 'position:fixed;left:50%;top:74px;transform:translateX(-50%);z-index:2;background:#0b1626cc;color:#fff;border-radius:20px;padding:3px 12px;font:600 12px system-ui;white-space:nowrap;pointer-events:none';
document.body.append(chip);

// Tree shadows that follow the leaf shapes
scene.traverse((o) => { if (o.isInstancedMesh && o.material.alphaTest) { o.castShadow = o.receiveShadow = true;
  o.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: o.material.map, alphaTest: 0.5 }); } });

let prev = performance.now(), clock = 0, was = train.s;
requestAnimationFrame(function tick(now) {
  const dt = Math.min((now - prev) / 1000, 0.25); prev = now;
  for (const a of audio) if (window.paused === (a.state === 'running')) window.paused ? a.suspend() : a.resume();
  [train.vmax, train.brakeK, train.boost] = SPEC[train.mass] || [130, 1, 3];
  if (!window.paused) {
    clock += dt;
    for (const [t, dir] of [[up, -1], [down, 1]]) {
      if (!t.g.visible) { if ((t.wait -= dt) <= 0) { t.g.visible = true; t.horn = false; t.s = train.s + (dir < 0 ? 450 : -300); t.v = dir < 0 ? -28 : Math.abs(train.v) + 18; } continue; }
      t.s += t.v * dt; t.g.position.z = -t.s; t.g.rotation.y = dir < 0 ? 0 : 0;
      if (dir < 0 && !t.horn && t.s - train.s < 180) { t.horn = true; tone(311); }
      if (dir < 0 ? t.s < train.s - 250 : t.s > train.s + 500) { t.g.visible = false; t.wait = rnd(20, 50); }
    }
  }
  let next = null;
  for (const s of signals) {
    const p = (clock + s.off) % 48; s.state = p < 25 ? 2 : p < 33 ? 1 : 0;
    s.lamps.forEach((l, k) => l.scale.setScalar(k === s.state ? 1.3 : 0.12));
    if (was < s.at && train.s >= s.at && s.state === 0 && train.s - was < 50) say('You passed a red signal!');
    if (!next && s.at > train.s) next = s;
  }
  was = train.s;
  chip.textContent = (next ? `${['🔴 Stop', '🟡 Caution', '🟢 Proceed'][next.state]} · signal ${Math.round(next.at - train.s)} m` : '🟢 Line clear') + ` · max ${train.vmax} km/h`;
  requestAnimationFrame(tick);
});
})();
