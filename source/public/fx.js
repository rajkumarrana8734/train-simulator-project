(() => {
// Sound: the person's recordings replace the synthesised tones
let au, buf = {}, runGain, runSrc, rainG, was = 0;
function init() {
  if (au) return au.resume();
  au = new (window.AudioContext || window.webkitAudioContext)();
  for (const k in SFX) au.decodeAudioData(Uint8Array.from(atob(SFX[k]), (c) => c.charCodeAt(0)).buffer, (b) => {
    buf[k] = b; if (k === 'run') { [runSrc, runGain] = play('run', 0, true); }
  });
  const n = au.createBuffer(1, au.sampleRate, au.sampleRate); n.getChannelData(0).forEach((_, i, d) => (d[i] = Math.random() * 2 - 1));
  const s = au.createBufferSource(); s.buffer = n; s.loop = true; rainG = au.createGain(); rainG.gain.value = 0; s.connect(rainG).connect(au.destination); s.start();
}
function play(k, vol, loop) {
  if (!buf[k]) return [];
  const s = au.createBufferSource(), g = au.createGain(); s.buffer = buf[k]; s.loop = !!loop; g.gain.value = vol;
  s.connect(g).connect(au.destination); s.start(); return [s, g];
}
startAudio = init; rainGain = { gain: { value: 0 } };
tone = (f) => { if (f === 311) play('horn', 1); };
addEventListener('pointerdown', init);

// Layout: full screen view with controls on both sides
const css = document.createElement('style');
css.textContent = `#bot{display:none}#top{background:#14263f99;padding-bottom:4px}canvas{-webkit-user-select:none}
body>canvas:first-child{filter:contrast(1.08) saturate(1.18) sepia(.06)}
#vig{position:fixed;inset:0;pointer-events:none;background:radial-gradient(transparent 55%,#0007)}
.side{position:fixed;bottom:calc(8px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:6px;align-items:center;width:76px;z-index:2}
.side button{width:100%}.side input{writing-mode:vertical-lr;direction:rtl;width:48px;height:min(30vh,200px);accent-color:#f2b705;touch-action:none;padding:0}`;
document.head.append(css);
const el = (tag, p, props) => { const e = Object.assign(document.createElement(tag), props); p.append(e); return e; };
el('div', document.body, { id: 'vig' });
const L = el('div', document.body, { className: 'side' }), R = el('div', document.body, { className: 'side' });
L.style.left = '6px'; R.style.right = '6px';
const btn = (p, text, fn) => el('button', p, { textContent: text, onclick: fn });
const key = (p, text, k) => btn(p, text, () => press(k));
const lever = (p, name, max) => { el('span', p, { textContent: name }); return el('input', p, { type: 'range', min: 0, max, step: 0.01, ariaLabel: name }); };
key(L, 'Night', 't'); key(L, 'Rain', 'y'); key(L, 'Light', 'l');
btn(L, 'Door', () => (train.v ? say('Stop before opening doors') : play('door', 1)));
key(L, 'Reverser', 'r'); key(L, 'STOP', 'e'); const brake = lever(L, 'Brake', 5);
if (document.fullscreenEnabled) btn(R, 'Full', () => (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()));
key(R, 'Camera', 'c'); key(R, 'Horn', 'h'); const power = lever(R, 'Power', 8);
const menu = el('details', $('top'), {}); el('summary', menu, { textContent: 'Route and train' });
menu.append(...$('bot').querySelectorAll('select,span:not(#speed):not(#gauge)'));
$('top').prepend($('speed'));

// Smooth levers. Pushing power releases the brake, so the train moves at once.
let tp = 0, tb = train.brake, lp = 0, lb = train.brake;
power.oninput = () => { tp = +power.value; if (tp > 0) tb = 0; };
brake.oninput = () => { tb = +brake.value; if (tb > 0) tp = 0; };

// Graphics: soft shadows, sky environment lighting, ground texture
renderer.shadowMap.type = THREE.PCFSoftShadowMap; sun.shadow.radius = 4; sun.shadow.bias = -0.0004;
const cv = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d')); return new THREE.CanvasTexture(c); };
const sky = cv(512, 256, (g) => { const r = g.createLinearGradient(0, 0, 0, 256);
  [[0, '#2f6fc4'], [0.48, '#f6d7a8'], [0.52, '#6b7355'], [1, '#2c2a22']].forEach((s) => r.addColorStop(...s)); g.fillStyle = r; g.fillRect(0, 0, 512, 256);
  g.fillStyle = '#fff'; g.beginPath(); g.arc(150, 70, 12, 0, 7); g.fill(); });
sky.mapping = THREE.EquirectangularReflectionMapping;
const env = new THREE.PMREMGenerator(renderer).fromEquirectangular(sky).texture;
scene.environment = env;
const grain = cv(256, 256, (g) => { g.fillStyle = '#ddd'; g.fillRect(0, 0, 256, 256); for (let i = 0; i < 9000; i++) { const v = 150 + Math.random() * 105; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(Math.random() * 256, Math.random() * 256, 3, 3); } });
grain.wrapS = grain.wrapT = THREE.RepeatWrapping; grain.repeat.set(60, 500);
scene.traverse((o) => { const p = o.geometry?.parameters; if (p && (p.width === 900 && p.height === 1 || p.width === 5 && p.depth === 6500)) { o.material.map = grain; o.material.roughnessMap = grain; }
  if (p && p.width === 900 && p.height === 0.06) o.visible = false;
  if (o.material) o.material.needsUpdate = true; });

// Planar reflection on the river
if (THREE.Reflector) { const w = new THREE.Reflector(new THREE.PlaneGeometry(900, 260), { color: 0x6b8894, textureWidth: 512, textureHeight: 512 });
  w.rotation.x = -Math.PI / 2; w.position.set(0, -0.33, -2200); scene.add(w); }

// Soft particles: ground mist, wheel dust, and a headlight beam
const puff = cv(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(1, '#fff0'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
const sprite = (op, color) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, color, transparent: true, opacity: op, depthWrite: false })); scene.add(s); return s; };
const mist = Array.from({ length: 50 }, (_, i) => { const s = sprite(0.16, 0xdfe6ee); s.scale.set(60, 12, 1); s.userData.x = (i % 2 ? 1 : -1) * (15 + Math.random() * 50); return s; });
const dust = Array.from({ length: 60 }, () => { const s = sprite(0, 0xb9a98c); s.userData.life = Math.random(); return s; });
const beam = new THREE.Mesh(new THREE.ConeGeometry(5, 40, 20, 1, true), new THREE.MeshBasicMaterial({ color: 0xfff2cc, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false }));
beam.rotation.x = Math.PI / 2; scene.add(beam);

let prev = performance.now();
requestAnimationFrame(function tick(now) {
  const dt = Math.min((now - prev) / 1000, 0.25); prev = now;
  if (train.throttle !== lp) tp = train.throttle; if (train.brake !== lb) tb = train.brake;
  const ease = (a, b) => a + Math.max(-4 * dt, Math.min(4 * dt, b - a));
  train.throttle = lp = ease(train.throttle, tp); train.brake = lb = ease(train.brake, tb);
  power.value = tp; brake.value = tb;
  $('gauge').textContent = `Power ${train.throttle.toFixed(1)}, brake ${train.brake.toFixed(1)}, ${train.dir > 0 ? 'forward' : 'reverse'}${train.emergency ? ', EMERGENCY' : ''}`;
  const v = Math.abs(train.v), z = -train.s;
  if (au) {
    if (runGain) { runGain.gain.value = Math.min(v / 12, 1) * 0.8; runSrc.playbackRate.value = 0.7 + v / 70; }
    rainG.gain.value = rain.visible ? 0.06 : 0;
    if (v > 0.1 && was <= 0.1) play('start', 0.7);
  }
  was = v;
  mist.forEach((s, i) => s.position.set(s.userData.x, 2, z - ((i * 14 + train.s) % 700) + 100 - (train.s % 700) * 0 ));
  for (const s of dust) { const u = s.userData; u.life += dt;
    if (u.life > 1) { u.life = 0; u.x = Math.random() < 0.5 ? -1.2 : 1.2; u.z = z + Math.random() * 70; }
    s.position.set((u.x || 0) * (1 + u.life), 0.5 + u.life * 1.5, (u.z || z) + u.life * 4);
    s.scale.setScalar(0.5 + u.life * 3); s.material.opacity = Math.min(v / 25, 1) * 0.35 * (1 - u.life); }
  beam.position.set(0, 2.6, z - 30); beam.visible = head.intensity > 0 && view !== 0;
  requestAnimationFrame(tick);
});
})();
