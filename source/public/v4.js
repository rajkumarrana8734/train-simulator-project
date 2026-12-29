(() => {
const rnd = (a, b) => a + Math.random() * (b - a);
let ac; const buf = {};
addEventListener('pointerdown', () => { if (ac) return ac.resume(); ac = new (window.AudioContext || window.webkitAudioContext)();
  for (const k in SND) if (/^ann|cross/.test(k)) ac.decodeAudioData(Uint8Array.from(atob(SND[k]), (c) => c.charCodeAt(0)).buffer, (b) => (buf[k] = b)); });
function loopOf(k) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.loop = true; g.gain.value = 0; s.connect(g).connect(ac.destination); s.start(); return g; }

// Station announcement: the recorded chime, then a female Hindi device voice naming station, destination and train.
// Phones without that voice hear the original recording. Repeats 10 seconds after it ends while the train stays.
let talking = null, speaking = 0, wait = 0, last = 0;
const HI = ['मुंबई सेंट्रल', 'बोरीवली', 'वापी', 'सूरत', 'वडोदरा', 'अहमदाबाद'];
const at = () => Rail.STATIONS.findIndex(([, s]) => Math.abs(s - train.s) <= 80);
const voice = () => { const hi = (window.speechSynthesis?.getVoices() || []).filter((v) => v.lang.replace('_', '-').startsWith('hi') && !/hemant|madhur|\bmale\b/i.test(v.name));
  return hi.find((v) => /google|swara|kalpana|lekha|female|ananya|aarohi/i.test(v.name)) || hi[0]; };
// The player's own recording and name (pause menu)
let mine2 = null; const save = (k, v) => { try { localStorage.setItem(k, v); } catch {} }, load = (k) => { try { return localStorage.getItem(k) || ''; } catch { return ''; } };
const rider = document.createElement('input'); rider.placeholder = 'Your name'; rider.maxLength = 30; rider.value = load('rider'); rider.setAttribute('aria-label', 'Your name'); rider.oninput = () => save('rider', rider.value);
const pick = document.createElement('input'); pick.type = 'file'; pick.accept = 'audio/*,video/*'; pick.hidden = true;
const add = document.createElement('button'), drop = document.createElement('button'); add.className = drop.className = 'm'; add.textContent = '🎙 Use my voice recording'; drop.textContent = 'Remove my recording';
add.onclick = () => pick.click(); drop.onclick = () => { mine2 = null; save('voice', ''); say('Recording removed'); };
const decode = (url) => fetch(url).then((r) => r.arrayBuffer()).catch(() => Uint8Array.from(atob(url.split(',')[1]), (c) => c.charCodeAt(0)).buffer).then((a) => ac.decodeAudioData(a)).then((b) => (mine2 = b));
pick.onchange = () => { const f = pick.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => decode(r.result).then(() => { save('voice', r.result); add.textContent = '🎙 Recording added ✓'; }, () => say('That file could not be played')); r.readAsDataURL(f); };
rider.style.cssText = 'width:220px;padding:11px;border-radius:12px;border:0;font:600 16px system-ui;box-sizing:border-box';
document.querySelector('button.m').parentNode.append(rider, add, drop, pick);
addEventListener('pointerdown', () => setTimeout(() => { const u = load('voice'); if (u && ac && !mine2) decode(u).catch(() => {}); }, 100), { once: true });
window.speechSynthesis?.getVoices();
function stop() { if (talking) { talking.onended = null; talking.stop(); talking = null; } if (speaking) { speaking = 0; window.speechSynthesis.cancel(); } }
function sound(offset, length, then) { talking = ac.createBufferSource(); talking.buffer = buf.ann; talking.connect(ac.destination); talking.onended = () => { talking = null; then(); }; talking.start(0, offset, length); }
function announce() { if (!ac || !buf.ann || talking || speaking) return; const i = at(), d = +document.querySelector('select[aria-label=To]').value, v = voice();
  const name = window.trainName(0), here = HI[i], end = HI[d];
  const text = 'यात्रीगण कृपया ध्यान दें। ' + (i === d ? `${name} अपने गंतव्य ${here} स्टेशन पहुँच चुकी है। धन्यवाद।` : `${end} जाने वाली ${name}, ${here} स्टेशन पर खड़ी है। यात्री कृपया अपना स्थान ग्रहण करें।`) + (rider.value.trim() ? ` ${rider.value.trim()} जी इस गाड़ी में यात्रा कर रहे हैं।` : '');
  say(`📢 ${window.trainName(1)} to ${Rail.STATIONS[d][0]}, now at ${Rail.STATIONS[i][0]}` + (rider.value.trim() ? ` · Rider: ${rider.value.trim()}` : ''));
  window.annCount = (window.annCount || 0) + 1;
  sound(0, 3.1, () => {
    if (mine2) { talking = ac.createBufferSource(); talking.buffer = mine2; talking.connect(ac.destination); talking.onended = () => { talking = null; wait = 10; }; return talking.start(); }
    if (!v) { say('No Hindi voice on this phone. Add your recording in the pause menu, or open in Chrome'); return void (wait = 10); }
    const u = new SpeechSynthesisUtterance(text), id = ++window.annCount && Date.now(); u.voice = v; u.lang = v.lang; u.rate = 0.9; u.pitch = 1.1; speaking = id; window.annCount--;
    u.onend = u.onerror = () => { if (speaking === id) { speaking = 0; wait = 10; } }; setTimeout(u.onend, 25000); window.speechSynthesis.speak(u); }); }
const btn = document.querySelector('[aria-label=Announcement]');
btn.onclick = () => { if (at() < 0) return say('Announcements play at stations'); ac.resume(); setTimeout(announce, buf.ann ? 0 : 600); };
setInterval(() => { const now = performance.now(), dt = Math.min((now - (last || now)) / 1000, 1); last = now;
  if (at() < 0 || Math.abs(train.v) >= 1 || document.getElementById('intro')) { stop(); wait = 0; return; }
  if (window.paused) { stop(); return; }
  if (talking || speaking) return; wait -= dt; if (wait <= 0) announce(); }, 250);

// Road vehicles: body with wheel arches, glass, alloy wheels, lights and mirrors
const paint = (c) => new THREE.MeshPhysicalMaterial({ color: c, metalness: 0.45, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.05 });
const glass = mat(0x14222f, 0.95, 0.03), tyre = mat(0x0d0d0d, 0, 0.85), trim = mat(0x1b1d20, 0.3, 0.5), head = new THREE.MeshBasicMaterial({ color: 0xfff6d8 }), tail = new THREE.MeshBasicMaterial({ color: 0xd8120c });
const rc = document.createElement('canvas'); rc.width = rc.height = 128; const r = rc.getContext('2d'); r.fillStyle = '#0d0d0d'; r.fillRect(0, 0, 128, 128);
r.fillStyle = '#c9ced4'; r.beginPath(); r.arc(64, 64, 46, 0, 7); r.fill(); r.fillStyle = '#23262a'; for (let i = 0; i < 6; i++) { r.beginPath(); r.ellipse(64 + Math.cos(i * 1.047) * 27, 64 + Math.sin(i * 1.047) * 27, 13, 8, i * 1.047, 0, 7); r.fill(); }
const rim = new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(rc), metalness: 0.7, roughness: 0.3 });
function slab(g, pts, w, m, arches = [], R = 0) { const s = new THREE.Shape(); s.moveTo(...pts[0]);
  for (const z of arches) { s.lineTo(z - R, pts[0][1]); s.absarc(z, pts[0][1], R, Math.PI, 0, true); }
  pts.slice(1).forEach((p) => s.lineTo(...p));
  const o = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: w - 0.16, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 3 }), m);
  o.rotation.y = -Math.PI / 2; o.position.x = (w - 0.16) / 2; o.castShadow = true; g.add(o); return o; }
const B = (g, w, h, d, m, x, y, z) => box(w, h, d, m, x, y, z, g);
function wheels(g, zs, rad, half) { for (const z of zs) for (const x of [-half, half]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(rad, rad, 0.26, 22), [tyre, rim, rim]); w.rotation.z = Math.PI / 2; w.position.set(x, rad, z); w.userData.r = rad; w.castShadow = true; g.add(w); } }
function lamps(g, front, back, y, half) { for (const x of [-half, half]) { B(g, 0.34, 0.14, 0.06, head, x, y, front); B(g, 0.3, 0.16, 0.06, tail, x, y, back); }
  B(g, 0.5, 0.13, 0.04, head, 0, y - 0.22, front); B(g, 0.5, 0.13, 0.04, mat(0xf5d312), 0, y - 0.22, back); }
function car(col, kind) { const g = new THREE.Group(), m = paint(col), hatch = kind === 'hatch', suv = kind === 'suv', up = suv ? 0.18 : 0;
  slab(g, [[-2.1, 0.32], [2.12, 0.32], [2.2, 0.66], [2.05, 0.86 + up], [1.05, 1 + up], [-1.55, 1.05 + up], [-2.15, 0.95 + up], [-2.18, 0.5]], 1.8, m, [-1.35, 1.38], 0.45);
  const back = hatch || suv ? -2.0 : -1.35;
  slab(g, [[back, 1.03 + up], [1.05, 0.99 + up], [0.3, 1.52 + up], [back + (hatch || suv ? 0.2 : 0.55), 1.55 + up]], 1.66, glass);
  B(g, 1.7, 0.07, 0.3 - (back + 0.4), m, 0, 1.58 + up, (0.3 + back + 0.4) / 2);
  for (const x of [-0.84, 0.84]) { B(g, 0.04, 0.55, 0.09, m, x, 1.28 + up, -0.35); B(g, 0.03, 0.04, 2.6, trim, x * 1.075, 0.62, 0); B(g, 0.22, 0.13, 0.1, m, x * 1.16, 1.08 + up, 0.95); B(g, 0.03, 0.04, 0.2, rim, x * 1.075, 0.9 + up, -0.1); }
  wheels(g, [-1.35, 1.38], 0.37, 0.8); lamps(g, 2.27, -2.27, 0.72 + up, 0.62);
  if (kind === 'taxi') B(g, 0.6, 0.18, 0.28, mat(0xf5c518), 0, 1.72, -0.2);
  if (kind === 'police') { B(g, 0.45, 0.12, 0.25, tail, -0.3, 1.68 + up, -0.3); B(g, 0.45, 0.12, 0.25, new THREE.MeshBasicMaterial({ color: 0x1757ff }), 0.3, 1.68 + up, -0.3); }
  return g; }
function bus(col, school) { const g = new THREE.Group(), m = paint(col);
  slab(g, [[-4.6, 0.45], [4.6, 0.45], [4.68, 1.6], [4.4, 3.05], [-4.5, 3.05], [-4.66, 2.6]], 2.45, m, [-3, 3], 0.66);
  for (let z = -3.7; z <= 3; z += 1.12) B(g, 2.5, 0.82, 0.96, glass, 0, 2.2, z);
  B(g, 2.2, 1.2, 0.06, glass, 0, 2.2, 4.68); B(g, 2.0, 0.7, 0.06, glass, 0, 2.4, -4.68); B(g, 2.49, 0.14, 8.6, mat(school ? 0x151515 : 0xffffff), 0, 1.45, 0); B(g, 1.3, 0.22, 0.05, mat(0x111111), 0, 2.93, 4.62);
  wheels(g, [-3, 3], 0.55, 1.08); lamps(g, 4.77, -4.77, 0.95, 0.85); return g; }
function truck(col, kind) { const g = new THREE.Group(), m = paint(col), amb = kind === 'amb';
  slab(g, [[1.35, 0.7], [3.45, 0.7], [3.55, 1.5], [3.15, 2.65], [1.35, 2.65]], 2.3, m); B(g, 2.2, 0.8, 0.06, glass, 0, 2.08, 3.43);
  for (const x of [-1.16, 1.16]) { B(g, 0.04, 0.75, 0.9, glass, x, 2.1, 2.25); B(g, 0.1, 0.35, 0.2, trim, x * 1.14, 2.0, 3.2); }
  B(g, 2.4, amb ? 1.9 : 2.3, amb ? 3.6 : 4.8, mat(0xeef0f2, 0.3, 0.45), 0, amb ? 1.9 : 2.1, amb ? -0.6 : -1.2); B(g, 1.5, 0.3, 6.8, trim, 0, 0.75, 0);
  if (amb) { B(g, 2.43, 0.25, 3.62, mat(0xd8120c), 0, 1.7, -0.6); B(g, 1.2, 0.16, 0.3, tail, 0, 2.76, 2.2); }
  wheels(g, amb ? [-1.7, 2.6] : [-2.9, -1.6, 2.6], 0.52, 1.05); lamps(g, 3.62, -3.66, 1.05, 0.8); return g; }
const MAKE = [() => car(0xb3121b), () => car(0xe9ecee, 'hatch'), () => bus(0xc8102e), () => car(0xf2b705, 'taxi'), () => truck(0xf2a007), () => car(0x1f4fa8, 'suv'), () => car(0x14171b, 'police'), () => truck(0xffffff, 'amb'), () => car(0x8c939a), () => bus(0xf2a900, true), () => car(0x1d6b45, 'suv'), () => truck(0x2456a6)];
const cars = scene.children.filter((o) => o.isGroup && o.userData.speed);
cars.forEach((c, i) => { c.children.forEach((o) => (o.visible = false)); c.add(MAKE[i % MAKE.length]()); c.rotation.y = c.userData.dir > 0 ? 0 : Math.PI; c.userData.speed = 9 + (c.userData.dir > 0 ? 2 : 0); });

// Buildings: balconies with railings, parapets and door canopies on the street side
const spots = [], o = new THREE.Object3D(), mx = new THREE.Matrix4(), p = new THREE.Vector3();
scene.traverse((m) => { const g = m.isInstancedMesh && m.geometry.parameters; if (g && g.width === 10 && g.depth === 11) for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, mx); p.setFromMatrixPosition(mx); spots.push([p.x, p.z, g.height, m.parent]); } });
const groups = new Map(); spots.forEach((s) => groups.set(s[3], [...(groups.get(s[3]) || []), s]));
const stone = mat(0xe6e0d4, 0.05, 0.85), iron = mat(0x30353a, 0.7, 0.45), awning = mat(0xb8432f, 0.1, 0.7);
for (const [parent, list] of groups) {
  const add = (w, h, d, m, items) => { const im = new THREE.InstancedMesh(new THREE.BoxGeometry(w, h, d), m, items.length); items.forEach((q, i) => { o.position.set(...q); o.updateMatrix(); im.setMatrixAt(i, o.matrix); }); im.frustumCulled = false; im.castShadow = im.receiveShadow = true; parent.add(im); };
  const floor = [], rail = [], cap = [], shade = [];
  for (const [x, z, h] of list) { const face = x - Math.sign(x - 6) * 5; const out = -Math.sign(x - 6);
    for (let y = 3.6; y < h - 2; y += 3) for (const dz of [-2.75, 2.75]) { floor.push([face + out * 0.45, y, z + dz]); rail.push([face + out * 0.9, y + 0.55, z + dz]); }
    cap.push([x, h - 0.1, z]); shade.push([face + out * 0.7, 2.5, z]); }
  add(0.95, 0.14, 2.5, stone, floor); add(0.06, 0.95, 2.5, iron, rail); add(10.5, 0.35, 11.5, stone, cap); add(1.4, 0.1, 10.4, awning, shade);
}

// Boarding: people walk to a door, step in and are gone; a few get down and walk away
const folk = scene.children.filter((g) => g.isGroup && g.children[0]?.geometry?.parameters?.height === 1.2);
let queue = null;
function doorZ() { const list = []; mine.traverse((m) => { const q = m.geometry?.parameters; if (q && q.width === 0.08 && q.height === 2) { let v = true; for (let a = m; a; a = a.parent) v = v && a.visible; if (v) list.push(mine.position.z + m.position.z); } }); return list; }
let open = false;
const door = document.querySelector('[aria-label=Door]'), old = door.onclick;
door.onclick = () => { if (train.mass === 123000) return say('A locomotive has no passenger doors. Choose a coach train'); old(); if (train.v) return; open = !open; const zs = doorZ();
  queue = open && at() >= 0 && zs.length ? folk.map((g, i) => { const z = zs[i % Math.min(zs.length, 7)], out = i % 4 === 3, start = new THREE.Vector3(rnd(-7, -5), 0.8, z + rnd(-6, 6)), sill = new THREE.Vector3(-2.3, 0.82, z), inside = new THREE.Vector3(-0.9, 1.45, z);
    return { g, t: -Math.floor(i / 7) * 1.6 - (out ? 0 : 1.5), path: out ? [inside, sill, start] : [start, sill, inside] }; }) : null; };

let prev = performance.now(), traffic, crossing;
const under = renderer.render;
renderer.render = (s, c) => { if (c !== cam) return under(s, c);
  const now = performance.now(), dt = window.paused ? 0 : Math.min((now - prev) / 1000, 0.1); prev = now;
  let near = 1e9;
  for (const v of cars) { near = Math.min(near, v.position.distanceTo(c.position));
    if (Math.abs(v.position.z - c.position.z) < 80) v.traverse((w) => { if (w.userData.r) w.rotation.x += (v.userData.speed * dt) / w.userData.r; }); }
  folk.forEach((g, i) => { const q = queue && queue[i]; if (!q) return void (g.visible = false);
    q.t += dt; let t = Math.max(0, q.t), seg = 0; const [a, b, d] = q.path; const l1 = a.distanceTo(b) / 1.2, l2 = b.distanceTo(d) / 0.8;
    g.visible = q.t > 0 && q.t < l1 + l2; const from = t < l1 ? a : b, to = t < l1 ? b : d; g.position.lerpVectors(from, to, Math.min(1, t < l1 ? t / l1 : (t - l1) / l2)); g.rotation.y = Math.atan2(to.x - from.x, to.z - from.z); });
  if (train.v) { queue = null; open = false; }
  if (ac && buf.cross) { traffic ||= loopOf('cross'); crossing ||= loopOf('cross'); let d = 1e9;
    for (const n of scene.children) if (n.isGroup && n.visible && (n.position.x === 6.8 || n.position.x === -11)) d = Math.min(d, Math.abs(n.position.z + 50 + train.s));
    crossing.gain.value = window.paused ? 0 : Math.max(0, 1 - d / 160);
    traffic.gain.value = 0; }
  if (ac) { window.road ||= (() => { const b = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate), x = b.getChannelData(0); let v = 0; for (let i = 0; i < x.length; i++) x[i] = v = v * 0.96 + (Math.random() * 2 - 1) * 0.2;
      const src = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); src.buffer = b; src.loop = true; f.type = 'bandpass'; f.frequency.value = 420; g.gain.value = 0; src.connect(f).connect(g).connect(ac.destination); src.start(); return g; })();
    window.road.gain.value += ((window.paused ? 0 : Math.max(0, 1 - near / 45) * 0.45) - window.road.gain.value) * 0.15; }
  under(s, c); };
})();
