const $ = (id) => document.getElementById(id);
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.shadowMap.enabled = true;
document.body.prepend(renderer.domElement);
const scene = new THREE.Scene();
const cam = new THREE.PerspectiveCamera(65, 1, 0.3, 1500);
scene.fog = new THREE.Fog(0x9fc5e8, 100, 900);
const hemi = new THREE.HemisphereLight(0xdcecff, 0x55604a, 0.7);
const sun = new THREE.DirectionalLight(0xfff1d0, 1);
sun.shadow.camera.left = sun.shadow.camera.bottom = -50;
sun.shadow.camera.right = sun.shadow.camera.top = 50;
sun.castShadow = true;
scene.add(hemi, sun, sun.target);

const mat = (color, metalness = 0, roughness = 0.8) => new THREE.MeshStandardMaterial({ color, metalness, roughness });
function box(w, h, d, m, x, y, z, parent = scene) {
  const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; parent.add(o);
  return o;
}
function many(geo, m, n, place) {
  const mesh = new THREE.InstancedMesh(geo, m, n), o = new THREE.Object3D();
  for (let i = 0; i < n; i++) { place(o, i); o.updateMatrix(); mesh.setMatrixAt(i, o.matrix); }
  mesh.frustumCulled = false; scene.add(mesh);
}

// Track, electrification and landscape
box(900, 1, 7000, mat(0x6f8f4e), 0, -0.9, -3000);
box(5, 0.4, 6500, mat(0x77706a), 0, -0.2, -3000);
for (const x of [-0.84, 0.84]) box(0.09, 0.18, 6500, mat(0xb8bcc0, 0.9, 0.3), x, 0.22, -3000);
many(new THREE.BoxGeometry(2.7, 0.15, 0.3), mat(0x8d8a84), 9000, (o, i) => o.position.set(0, 0.06, 200 - i * 0.7));
many(new THREE.BoxGeometry(0.25, 7, 0.25), mat(0x777f86, 0.7), 110, (o, i) => o.position.set(4, 3.5, 150 - i * 60));
many(new THREE.BoxGeometry(4.4, 0.12, 0.12), mat(0x777f86, 0.7), 110, (o, i) => o.position.set(1.9, 6.6, 150 - i * 60));
box(0.04, 0.04, 6500, mat(0x222222), 0, 6.2, -3000);
many(new THREE.ConeGeometry(2.5, 7, 7), mat(0x2f6b34), 2500, (o, i) => {
  o.position.set((i % 2 ? 1 : -1) * (22 + Math.random() * 130), 3, 200 - Math.random() * 6500);
  o.scale.setScalar(0.6 + Math.random());
});
many(new THREE.ConeGeometry(130, 110, 6), mat(0x5d6f5c), 40, (o, i) => o.position.set((i % 2 ? 1 : -1) * 420, 30, -i * 160));
const colors = [0xd9a066, 0xc96f5a, 0xe8dcc0, 0x7fa6b8];
for (const [name, s] of Rail.STATIONS) {
  box(6, 1, 220, mat(0xaaa59b), -5, 0.3, -s + 60);
  box(5, 0.2, 90, mat(0x9b3d2e), -5.5, 5, -s + 60);
  for (let z = 20; z <= 100; z += 20) box(0.2, 4.2, 0.2, mat(0x555555), -6, 2.9, -s + z);
  for (let i = 0; i < 35; i++) box(0.4, 1.6, 0.3, mat(colors[i % 4]), -3 - Math.random() * 4, 1.6, -s + Math.random() * 180 - 30);
  for (let i = 0; i < 24; i++) {
    const h = 6 + Math.random() * 20;
    box(9, h, 9, mat(colors[i % 4]), -20 - (i % 3) * 14, h / 2, -s + i * 11 - 100);
  }
  const c = document.createElement('canvas'); c.width = 512; c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#f2c200'; g.fillRect(0, 0, 512, 128);
  g.fillStyle = '#111'; g.font = 'bold 52px sans-serif'; g.textAlign = 'center'; g.fillText(name, 256, 82);
  box(6, 1.5, 0.1, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c) }), -6, 3.4, -s);
}
const lamp = new THREE.MeshBasicMaterial({ color: 0x00ff55 });
box(0.2, 5, 0.2, mat(0x333333), -2.8, 2.5, -3000);
box(0.6, 0.6, 0.3, lamp, -2.8, 5.2, -3000);

// WAP-7 style electric locomotive and three coaches
function makeTrain() {
  const t = new THREE.Group(), glass = mat(0x102030, 0.9, 0.1), steel = mat(0x222428, 0.8, 0.4);
  const car = (z, len, body, stripe) => {
    box(3.1, 2.8, len, mat(body, 0.5, 0.35), 0, 2.6, z, t);
    box(3.14, 0.45, len + 0.02, mat(stripe, 0.4, 0.4), 0, 2.1, z, t);
    box(2.6, 0.35, len - 0.6, mat(0x9aa0a6, 0.7, 0.4), 0, 4.15, z, t);
    for (const end of [-1, 1]) {
      box(2.4, 0.6, 3.6, steel, 0, 0.95, z + end * (len / 2 - 3), t);
      for (const x of [-0.84, 0.84]) for (const dz of [-1.2, 1.2]) {
        const w = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.16, 20), steel);
        w.rotation.z = Math.PI / 2; w.position.set(x, 0.86, z + end * (len / 2 - 3) + dz); t.add(w);
      }
    }
  };
  car(0, 19, 0xe9e6dc, 0xc0392b);
  box(2.6, 0.9, 0.1, glass, 0, 3.3, -9.52, t);
  box(0.1, 1.6, 2, steel, 0, 5.1, -4, t); box(2, 0.1, 0.2, steel, 0, 5.9, -4, t);
  for (const z of [22, 45, 68]) {
    car(z, 22, 0xa8232b, 0xd9d9d9);
    for (const x of [-1.56, 1.56]) for (let i = -8; i <= 8; i += 2) box(0.05, 0.8, 1.3, glass, x, 3.1, z + i, t);
  }
  scene.add(t);
  return t;
}
const mine = makeTrain(), others = new Map();
const head = new THREE.SpotLight(0xfff2cc, 0, 250, 0.3, 0.5);
head.position.set(0, 3, -10); head.target.position.set(0, 0, -80); scene.add(head, head.target);

const drops = new THREE.BufferGeometry();
drops.setAttribute('position', new THREE.Float32BufferAttribute(Array.from({ length: 9000 }, (_, i) => (i % 3 === 1 ? Math.random() * 30 : Math.random() * 60 - 30)), 3));
const rain = new THREE.Points(drops, new THREE.PointsMaterial({ color: 0xcfe0ff, size: 0.12 }));
rain.visible = false; scene.add(rain);

// Sound, synthesised so no audio files are needed
let ac, motor, motorGain, rainGain;
function startAudio() {
  if (ac) return ac.resume();
  ac = new (window.AudioContext || window.webkitAudioContext)();
  motor = ac.createOscillator(); motor.type = 'sawtooth';
  motorGain = ac.createGain(); motorGain.gain.value = 0;
  const f = ac.createBiquadFilter(); f.frequency.value = 600;
  motor.connect(f).connect(motorGain).connect(ac.destination); motor.start();
  const buf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  buf.getChannelData(0).forEach((_, i, d) => (d[i] = Math.random() * 2 - 1));
  const n = ac.createBufferSource(); n.buffer = buf; n.loop = true;
  rainGain = ac.createGain(); rainGain.gain.value = rain.visible ? 0.05 : 0;
  n.connect(rainGain).connect(ac.destination); n.start();
}
function tone(freq, len, vol, type = 'sawtooth') {
  const o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.value = freq;
  g.gain.setValueAtTime(vol, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + len);
  o.connect(g).connect(ac.destination); o.start(); o.stop(ac.currentTime + len);
}

let train = Rail.newTrain(), socket, online = false, view = 0, night = false, yaw = 0.6, pitch = 0.3, joint = 0, note = '', noteUntil = 0;
const views = ['Cab', 'Chase', 'Side', 'Front', 'Passenger', 'Free (drag)'];
const say = (m) => { note = m; noteUntil = performance.now() + 4000; };

function press(k) {
  startAudio();
  const c = { throttle: train.throttle, brake: train.brake };
  if (k === 'w') { if (train.brake) return say('Release the brake before adding power'); c.throttle++; }
  else if (k === 's') c.throttle--;
  else if (k === 'd') { c.brake++; c.throttle = 0; }
  else if (k === 'a') c.brake--;
  else if (k === 'r') { if (train.v || train.throttle) return say('Stop and set power to 0 first'); c.dir = -train.dir; }
  else if (k === 'e') { if (train.emergency && train.v) return say('Wait until the train stops'); c.emergency = !train.emergency; c.throttle = 0; }
  else if (k === 'h') return [311, 370].forEach((f) => tone(f, 1.6, 0.15));
  else if (k === 'c') { view = (view + 1) % views.length; return; }
  else if (k === 'l') { head.intensity = head.intensity ? 0 : 2; return; }
  else if (k === 't') { night = !night; return; }
  else if (k === 'y') { rain.visible = !rain.visible; rainGain.gain.value = rain.visible ? 0.05 : 0; return; }
  else return;
  Rail.control(train, c);
  if (online) socket.emit('control', c);
}
document.querySelectorAll('[data-k]').forEach((b) => (b.onclick = () => press(b.dataset.k)));
addEventListener('keydown', (e) => { if (!e.repeat && e.target.tagName !== 'INPUT') press(e.key.toLowerCase()); });
addEventListener('pointermove', (e) => {
  if (e.buttons && e.target === renderer.domElement) {
    yaw -= e.movementX * 0.006;
    pitch = Math.max(0.05, Math.min(1.3, pitch + e.movementY * 0.004));
  }
});

document.querySelectorAll('[data-auth]').forEach((b) => (b.onclick = async () => {
  try {
    const res = await fetch('/api/' + b.dataset.auth, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name: $('name').value, password: $('pass').value }) });
    const data = await res.json();
    if (!res.ok) return ($('msg').textContent = data.error || 'Too many attempts. Try later.');
    socket?.disconnect();
    socket = io({ auth: { token: data.token } });
    socket.on('connect', () => ($('msg').textContent = 'Logged in'));
    socket.on('connect_error', (e) => ($('msg').textContent = e.message));
    socket.on('disconnect', () => { online = false; $('msg').textContent = 'Disconnected'; });
    socket.on('state', (list) => {
      const seen = new Set();
      for (const p of list) {
        if (p.id === socket.id) { train = p; continue; }
        seen.add(p.id);
        if (!others.has(p.id)) others.set(p.id, { mesh: makeTrain(), ...p });
        Object.assign(others.get(p.id), p);
      }
      for (const [id, o] of others) if (!seen.has(id)) { scene.remove(o.mesh); others.delete(id); }
    });
  } catch { $('msg').textContent = 'Multiplayer needs the server running.'; }
}));
const joined = (r) => { if (r.error) return ($('msg').textContent = r.error); online = true; $('code').value = r.code; $('msg').textContent = 'In room ' + r.code; };
$('create').onclick = () => (socket?.connected ? socket.emit('create', joined) : ($('msg').textContent = 'Log in first'));
$('join').onclick = () => (socket?.connected ? socket.emit('join', $('code').value.trim().toUpperCase(), joined) : ($('msg').textContent = 'Log in first'));

function resize() { renderer.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
addEventListener('resize', resize); resize();

let last = performance.now(), prevS = 0;
renderer.setAnimationLoop((now) => {
  const dt = Math.max(0, Math.min((now - last) / 1000, 0.25)); last = now;
  if (!online) for (let i = 0; i < 5; i++) Rail.step(train, dt / 5);
  const z = -train.s, kmh = Math.abs(train.v) * 3.6;
  mine.position.z = z;
  head.position.set(0, 3, z - 10); head.target.position.set(0, 0, z - 80);
  others.forEach((o) => (o.mesh.position.set(0, 0, -o.s)));
  mine.visible = view !== 0 && view !== 4;

  const red = Date.now() % 90000 < 30000;
  lamp.color.set(red ? 0xff2020 : 0x00ff55);
  if (red && prevS < 3000 && train.s >= 3000) 0;
  prevS = train.s;

  const eye = [V(0, 3.4, z - 9.7), V(10, 8, z + 30), V(11.5, 3.2, z - 17), V(6, 4, z - 35), V(1.7, 3.1, z + 22),
    V(Math.sin(yaw) * Math.cos(pitch) * 45, Math.sin(pitch) * 45, z + Math.cos(yaw) * Math.cos(pitch) * 45)][view] || V(10, 8, z + 30);
  const look = [V(0, 3, z - 80), V(0, 3, z), V(0, 2.2, z + 2), V(0, 3, z), V(30, 2, z + 10), V(0, 2, z + 10)][view] || V(0, 3, z);
  cam.position.copy(eye); cam.lookAt(look);

  const sky = night ? 0x07101f : rain.visible ? 0x7d8a96 : 0x9fc5e8;
  scene.background = new THREE.Color(sky); scene.fog.color.set(sky);
  scene.fog.far = rain.visible ? 450 : 900;
  sun.intensity = night ? 0.1 : rain.visible ? 0.4 : 1; hemi.intensity = night ? 0.2 : 0.7;
  sun.position.set(40, 70, z + 30); sun.target.position.set(0, 0, z);
  rain.position.set(cam.position.x, (30 - (now * 0.03) % 30) - 10, cam.position.z);

  if (ac) {
    motor.frequency.value = 45 + kmh * 2.5;
    motorGain.gain.value = 0.015 + train.throttle * 0.005;
    joint += Math.abs(train.v) * dt;
    if (joint > 13) { joint = 0; tone(90, 0.12, 0.2, 'square'); }
  }
  const next = Rail.STATIONS.find(([, s]) => s > train.s + 60);
  const here = Rail.STATIONS.find(([, s]) => Math.abs(s - train.s) <= 60);
  const limit = here ? 50 : 130;
  $('speed').textContent = Math.round(kmh) + ' km/h';
  $('gauge').textContent = `Power ${train.throttle}/8, brake ${train.brake}/5, pipe ${train.bp.toFixed(1)} kg/cm², ${train.dir > 0 ? 'forward' : 'reverse'}${train.emergency ? ', EMERGENCY' : ''}`;
  $('info').textContent = now < noteUntil ? note : `${here ? 'At ' + here[0] + '. ' : ''}${next ? `Next: ${next[0]} ${((next[1] - train.s) / 1000).toFixed(2)} km. ` : ''}Limit ${limit}${kmh > limit ? ' (too fast)' : ''}. ${views[view]}`;
  renderer.render(scene, cam);
});
