(() => {
delete SFX.run; // replaced by the slow and fast recordings
let ac, loops = {}, buf = {};
const shot = (k, vol = 1, loop = false) => { if (!buf[k]) return; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.loop = loop; g.gain.value = vol; s.connect(g).connect(ac.destination); s.start(); return g; };
addEventListener('pointerdown', () => {
  if (ac) return ac.resume();
  ac = new (window.AudioContext || window.webkitAudioContext)();
  for (const k of ['brake']) ac.decodeAudioData(Uint8Array.from(atob(SFX[k]), (c) => c.charCodeAt(0)).buffer, (b) => { buf[k] = b; if (!/horn/.test(k)) loops[k] = shot(k, 0, true); });
});
const vb = () => train.power === 6000000;


// Hindi station announcements (the phone's own Hindi voice)
const HI = ['मुंबई सेंट्रल', 'बोरीवली', 'वापी', 'सूरत', 'वडोदरा', 'अहमदाबाद'];
function announce(text, en) {
  say('📢 ' + en);
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance('यात्रीगण कृपया ध्यान दें। ' + text); u.lang = 'hi-IN'; u.rate = 0.85;
  const voice = speechSynthesis.getVoices().find((v) => v.lang.startsWith('hi')); if (voice) u.voice = voice; speechSynthesis.speak(u);
  const e = new SpeechSynthesisUtterance('Attention please. ' + en); e.lang = 'en-IN'; e.rate = 0.9; speechSynthesis.speak(e);
}
const nearest = () => Rail.STATIONS.reduce((b, s, i) => (Math.abs(s[1] - train.s) < Math.abs(Rail.STATIONS[b][1] - train.s) ? i : b), 0);
const b = document.createElement('button'); b.className = 'k'; b.textContent = '📢'; b.setAttribute('aria-label', 'Announcement'); b.style.cssText = 'left:68px;top:146px';
b.onclick = () => { const n = Rail.STATIONS.findIndex(([, s]) => s > train.s + 60);
  if (train.v && n >= 0) announce(`${window.trainName(0)} का अगला स्टेशन ${HI[n]} है।`, `The next station for ${window.trainName(1)} is ${Rail.STATIONS[n][0]}.`); else announce(`${window.trainName(0)} ${HI[nearest()]} स्टेशन पर है। कृपया सावधानी से चढ़ें और उतरें।`, `${window.trainName(1)} is at ${Rail.STATIONS[nearest()][0]}. Please board and alight carefully.`); };
document.body.append(b);
const told = new Set(); let moving = false; window.resetTold = () => { told.clear(); moving = false; };

// Gangways and couplers between the coaches
const rubber = mat(0x17181a, 0.2, 0.9), iron = mat(0x2a2c30, 0.8, 0.4);
function join(group) {
  if (train.mass === 123000 || group.userData.train === false) return;
  const gaps = train.mass === 430000 ? [[11, 11.6], [33.6, 34.2], [56.2, 56.8]] : train.mass === 200000 ? [[11, 11.4], [33.4, 33.8]] : [[9.5, 11], [33, 34], [56, 57]];
  for (const [a, z] of gaps) { const mid = (a + z) / 2, len = z - a + 0.1;
    box(2.3, 2.6, len, rubber, 0, 2.75, mid, group);
    for (let q = a + 0.1; q < z; q += 0.22) box(2.5, 2.8, 0.09, rubber, 0, 2.75, q, group);
    box(0.4, 0.3, len + 0.6, iron, 0, 1.15, mid, group); }
  group.userData.joined = true;
}

// Trees made of thousands of leaves
const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
for (let i = 0; i < 520; i++) { const r = Math.sqrt(Math.random()) * 112, a = Math.random() * 7;
  g.fillStyle = `hsl(${80 + Math.random() * 35},${40 + Math.random() * 25}%,${18 + Math.random() * 26}%)`;
  g.beginPath(); g.ellipse(128 + Math.cos(a) * r, 128 + Math.sin(a) * r, 11, 5, Math.random() * 3, 0, 7); g.fill(); }
const map = new THREE.CanvasTexture(c); map.anisotropy = 4;
const leaves = new THREE.MeshStandardMaterial({ map, alphaTest: 0.5, side: THREE.DoubleSide, roughness: 1, envMapIntensity: 0.7 });
function crown(n, R, size) {
  const pos = [], uv = [], nor = [], o = new THREE.Object3D(), v = new THREE.Vector3();
  for (let i = 0; i < n; i++) { const p = new THREE.PlaneGeometry(size, size).toNonIndexed();
    o.position.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).multiplyScalar(R * 1.4); o.rotation.set(Math.random() - 0.5, i * 2.4, Math.random() - 0.5); o.updateMatrix(); p.applyMatrix4(o.matrix);
    const P = p.attributes.position;
    for (let k = 0; k < P.count; k++) { v.fromBufferAttribute(P, k); pos.push(v.x, v.y, v.z); uv.push(p.attributes.uv.getX(k), p.attributes.uv.getY(k)); v.y += R; v.normalize(); nor.push(v.x, v.y, v.z); } }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); return geo;
}
const found = []; scene.traverse((o) => { if (o.isInstancedMesh) found.push(o); });
for (const o of found) { const p = o.geometry.parameters || {};
  if (p.radius === 1.5) { o.geometry = crown(7, 1.4, 2.4); o.material = leaves; }
  if (p.radius === 2.5 && p.height === 7) { o.geometry = crown(9, 2.6, 4); o.material = leaves;
    const trunkGeo = new THREE.CylinderGeometry(0.15, 0.35, 4.5, 6); trunkGeo.translate(0, -2, 0);
    const t = new THREE.InstancedMesh(trunkGeo, mat(0x5a4330), o.count); t.instanceMatrix = o.instanceMatrix; t.frustumCulled = false; scene.add(t); } }

requestAnimationFrame(function tick() {
  for (const o of mine.children) if (o.isGroup && o.visible && !o.userData.joined) join(o);
  const v = Math.abs(train.v), set = (k, x) => { if (loops[k]) loops[k].gain.value += (x - loops[k].gain.value) * 0.08; };
  const fast = Math.max(0, Math.min((v - 8) / 12, 1)), on = v > 0.2 ? Math.min(v / 3, 1) : 0;
  
  set('brake', train.brake > 0.5 && v > 0.3 && v < 14 ? Math.min(train.brake / 3, 1) * 0.8 : 0);
  const i = Rail.STATIONS.findIndex(([, s]) => s > train.s);
  if (v > 1 && i > 0 && Rail.STATIONS[i][1] - train.s < 400 && !told.has('a' + i)) { told.add('a' + i); announce(`कुछ ही देर में ${window.trainName(0)} ${HI[i]} स्टेशन पहुँचेगी।`, `${window.trainName(1)} will arrive at ${Rail.STATIONS[i][0]} shortly.`); }
  if (!moving && v > 0.5) { moving = true; if (Math.abs(Rail.STATIONS[nearest()][1] - train.s) < 60) announce(`${window.trainName(0)} ${HI[nearest()]} स्टेशन से रवाना हो रही है।`, `${window.trainName(1)} is departing from ${Rail.STATIONS[nearest()][0]}.`); }
  if (v === 0) moving = false;
  requestAnimationFrame(tick);
});
})();
