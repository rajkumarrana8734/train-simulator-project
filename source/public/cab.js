(() => {
const cab = new THREE.Group(); scene.add(cab);
const panel = mat(0x56636b, 0.4, 0.55), dark = mat(0x20252b, 0.3, 0.6), steel = mat(0xc9ced6, 0.9, 0.25);
const put = (w, hh, d, m, x, y, z) => box(w, hh, d, m, x, y, z, cab);
put(2.6, 0.5, 0.7, panel, 0, -0.78, -1.5); put(2.6, 0.05, 0.1, dark, 0, -0.5, -1.82);
for (const x of [-0.72, 0.72]) put(0.09, 1.6, 0.09, dark, x, 0.1, -1.9);
put(2.6, 0.2, 0.15, dark, 0, 0.92, -1.9);
for (const x of [-1.4, 1.4]) put(0.1, 2.6, 2.4, panel, x, -0.2, -0.6);
const lever = (x, knob) => { const g = new THREE.Group(); g.position.set(x, -0.52, -1.35); cab.add(g);
  box(0.035, 0.22, 0.035, steel, 0, 0.11, 0, g); box(0.1, 0.07, 0.07, mat(knob, 0.3, 0.4), 0, 0.24, 0, g); return g; };
const power = lever(-0.28, 0x111111), brake = lever(0.28, 0xb3261e);
for (let i = 0; i < 8; i++) put(0.05, 0.03, 0.05, new THREE.MeshBasicMaterial({ color: [0x39d353, 0xf2b705, 0xe5484d][i % 3] }), -0.17 + i * 0.048, -0.52, -1.5);
const glow = new THREE.PointLight(0xffd9a0, 0.3, 3); glow.position.set(0, 0.4, -0.8); cab.add(glow);

const make = (label) => { const s = document.createElement('select'); s.setAttribute('aria-label', label);
  Rail.STATIONS.forEach(([n], i) => s.add(new Option(label + ' ' + n, i))); return s; };
const from = make('From'), to = make('To'); to.value = 3;
$('bot').prepend(from, to);
let arrived = false;
from.onchange = () => {
  from.blur();
  if (train.v) return say('Stop before changing station');
  train.s = train.start = prevS = Rail.STATIONS[from.value][1]; arrived = false;
};
to.onchange = () => { to.blur(); arrived = false; if (+to.value <= +from.value) say('Choose a station ahead of your start'); };

const map = document.createElement('canvas'); map.width = 220; map.height = 34;
map.style.cssText = 'width:220px;height:34px';
$('top').append(map);
const m = map.getContext('2d');
requestAnimationFrame(function tick() {
  cab.visible = false;
  cab.position.set(0, 3.4, -train.s - 9.7);
  power.rotation.x = 0.5 - train.throttle / 8;
  brake.rotation.x = 0.5 - train.brake / 5;
  m.clearRect(0, 0, 220, 34); m.fillStyle = '#fff'; m.fillRect(10, 11, 200, 2);
  m.font = '9px sans-serif'; m.textAlign = 'center';
  Rail.STATIONS.forEach(([n, s], i) => { m.fillStyle = i === +to.value ? '#f2b705' : '#fff';
    m.fillRect(9 + s / 60, 8, 3, 8); m.fillText(n.split(' ')[0], Math.max(18, Math.min(200, 10 + s / 60)), 28); });
  m.fillStyle = '#ff5a36'; m.beginPath(); m.arc(10 + train.s / 60, 12, 5, 0, 7); m.fill();
  const goal = Rail.STATIONS[to.value];
  if (!arrived && +to.value > +from.value && !train.v && Math.abs(train.s - goal[1]) <= 60) { arrived = true; say('Journey complete at ' + goal[0]); }
  requestAnimationFrame(tick);
});
})();
