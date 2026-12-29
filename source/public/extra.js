(() => {
const rnd = (a, b) => a + Math.random() * (b - a);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.15;
const uni = { top: { value: new THREE.Color(0x2f6fc4) }, low: { value: new THREE.Color(0xf6d7a8) } };
const skyMat = new THREE.ShaderMaterial({ uniforms: uni, side: THREE.BackSide, fog: false, depthWrite: false,
  vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform vec3 top,low;varying vec3 p;void main(){vec3 d=normalize(p);vec3 c=mix(low,top,pow(max(d.y,0.001),.5));c+=vec3(1.,.8,.5)*pow(max(dot(d,normalize(vec3(.5,.35,-.8))),0.001),300.);gl_FragColor=vec4(c,1.);}' });
const env = new THREE.Scene(); env.add(new THREE.Mesh(new THREE.SphereGeometry(50, 32, 16), skyMat));
const dome = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), skyMat); scene.add(dome);
sun.shadow.mapSize.set(2048, 2048);

// River and steel truss bridge
box(900, 0.06, 260, mat(0x2b6f8f, 0.8, 0.12), 0, -0.36, -2200);
const red = mat(0x8e3b2f, 0.7, 0.45);
for (const x of [-2.9, 2.9]) for (let z = -2330; z < -2070; z += 20) {
  box(0.3, 7, 0.3, red, x, 3.5, z); box(0.3, 0.3, 20, red, x, 7, z + 10);
  box(0.22, 0.22, 21, red, x, 3.5, z + 10).rotation.x = 0.34;
}
// Town blocks with lit windows
const c = document.createElement('canvas'); c.width = c.height = 128;
const g = c.getContext('2d'); g.fillStyle = '#d8c3a0'; g.fillRect(0, 0, 128, 128);
for (let x = 8; x < 128; x += 24) for (let y = 8; y < 128; y += 24) { g.fillStyle = Math.random() < 0.3 ? '#ffd87a' : '#35495c'; g.fillRect(x, y, 13, 16); }
many(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ map: new THREE.CanvasTexture(c) }), 160, (o, i) => {
  const h = rnd(7, 24); o.scale.set(rnd(7, 11), h, rnd(8, 14));
  o.position.set(rnd(24, 48), h / 2 - 0.4, -Rail.STATIONS[i % 4][1] + rnd(-220, 220));
});
// Road traffic
box(8, 0.1, 6500, mat(0x33363a), 14, -0.35, -3000);
const cars = Array.from({ length: 60 }, (_, i) => {
  const car = new THREE.Group(), bus = i % 7 === 0, col = [0xf2b705, 0xffffff, 0xb02a2a, 0x2456a6, 0x2e7d4f][i % 5];
  box(2, bus ? 2.4 : 0.8, bus ? 8 : 4, mat(col, 0.6, 0.3), 0, bus ? 1.5 : 0.7, 0, car);
  if (!bus) box(1.8, 0.7, 2, mat(0x17222e, 0.9, 0.1), 0, 1.4, 0, car);
  car.userData = { dir: i % 2 ? 1 : -1, speed: rnd(8, 18) };
  car.position.set(14 + car.userData.dir * 2, 0, -i * 105); scene.add(car); return car;
});
// Streamlined nose for Vande Bharat
const shape = new THREE.Shape();
[[0, 1.2], [3, 1.2], [3.2, 1.8], [1.8, 3], [0, 4]].forEach(([x, y], i) => (i ? shape.lineTo(x, y) : shape.moveTo(x, y)));
const nose = new THREE.Mesh(new THREE.ExtrudeGeometry(shape, { depth: 2.9, bevelSize: 0.15, bevelThickness: 0.15 }), mat(0xf4f6f8, 0.5, 0.25));
nose.rotation.y = Math.PI / 2; nose.position.set(-1.45, 0, -9.4); nose.visible = false; nose.castShadow = true; mine.add(nose);

const base = [0xe9e6dc, 0xc0392b, 0xa8232b, 0xd9d9d9];
const paints = []; mine.traverse((o) => { const i = o.material ? base.indexOf(o.material.color.getHex()) : -1; if (i >= 0) paints.push([o.material, i]); });
const TRAINS = {
  'Rajdhani (WAP-7)': [1200000, 4500000, base],
  'Vande Bharat': [430000, 6000000, [0xf4f6f8, 0x1b4f9c, 0xf4f6f8, 0x1b4f9c]],
  'Passenger (diesel WDP)': [900000, 2900000, [0x2a5d9f, 0xf2b705, 0x2a5d9f, 0xf2b705]],
};
const pick = document.createElement('select');
Object.keys(TRAINS).forEach((n) => pick.add(new Option(n)));
pick.onchange = () => {
  if (train.v) return say('Stop before changing trains');
  const [mass, power, col] = TRAINS[pick.value];
  Object.assign(train, { mass, power }); paints.forEach(([m, i]) => m.color.setHex(col[i]));
  nose.visible = pick.value === 'Vande Bharat'; pick.blur();
};
const score = document.createElement('span'); score.textContent = 'Stop score: 0';
$('bot').prepend(pick, score);

// Driver's desk: window frame, speed and brake pipe dials, wipers
const hud = document.createElement('canvas');
hud.style.cssText = 'position:fixed;left:0;top:0;pointer-events:none';
document.body.append(hud);
const h = hud.getContext('2d');
function dial(x, y, r, v, max, label) {
  h.fillStyle = '#0d1520'; h.strokeStyle = '#c9ced6'; h.lineWidth = 3;
  h.beginPath(); h.arc(x, y, r, 0, 7); h.fill(); h.stroke();
  const a = Math.PI * (0.75 + 1.5 * Math.min(v / max, 1));
  h.strokeStyle = '#ff5a36'; h.beginPath(); h.moveTo(x, y); h.lineTo(x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8); h.stroke();
  h.fillStyle = '#fff'; h.textAlign = 'center'; h.font = '11px sans-serif'; h.fillText(label + ' ' + Math.round(v * 10) / 10, x, y + r * 0.65);
}
let total = 0, prev = performance.now();
const done = new Set(); window.resetScore = () => { done.clear(); total = 0; score.textContent = 'Stop score: 0'; };
requestAnimationFrame(function tick(now) {
  const dt = Math.min((now - prev) / 1000, 0.05); prev = now;
  if (hud.width !== innerWidth || hud.height !== innerHeight) { hud.width = innerWidth; hud.height = innerHeight; }
  h.clearRect(0, 0, hud.width, hud.height);
  const W = hud.width, floor = hud.height - $('bot').offsetHeight;
  if (view === 0) {
    if (rain.visible) for (const x of [W * 0.25, W * 0.75]) {
      const a = -Math.PI / 2 + Math.sin(now / 350);
      h.strokeStyle = '#111'; h.lineWidth = 5; h.beginPath(); h.moveTo(x, floor - 105); h.lineTo(x + Math.cos(a) * 160, floor - 105 + Math.sin(a) * 160); h.stroke();
    }
  }
  dial(W / 2 - 45, floor - 48, 38, Math.abs(train.v) * 3.6, 180, 'km/h');
  dial(W / 2 + 45, floor - 48, 38, train.bp, 6, 'BP');
  uni.top.value.setHex(night ? 0x02050d : rain.visible ? 0x5b6672 : 0x2f6fc4);
  uni.low.value.setHex(night ? 0x16223a : rain.visible ? 0x8b949c : 0xf6d7a8);
  dome.position.copy(cam.position);
  for (const car of cars) {
    car.position.z += car.userData.dir * car.userData.speed * dt;
    if (car.position.z > 100) car.position.z = -12500; if (car.position.z < -12500) car.position.z = 100;
  }
  for (const [name, s] of Rail.STATIONS.slice(1)) if (!train.v && Math.abs(train.s - (train.start || 0)) > 100 && !done.has(name) && Math.abs(train.s - s) <= 60) {
    done.add(name); const pts = Math.round(100 - Math.abs(train.s - s)); total += pts;
    score.textContent = 'Stop score: ' + total; say(`${name}: ${pts} points for your stop`);
  }
  requestAnimationFrame(tick);
});
})();
