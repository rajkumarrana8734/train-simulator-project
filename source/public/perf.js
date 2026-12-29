(() => {
const phone = matchMedia('(pointer:coarse)').matches;
const water = () => scene.children.find((o) => o.getRenderTarget);
const green = []; scene.traverse((o) => { if (o.isInstancedMesh && (o.material.alphaTest || o.count >= 9000)) green.push([o, o.count]); });
// pixel ratio, shadows, bloom, reflection, share of grass and leaves, platform people
const LEVELS = { Low: [0.8, false, false, false, 0.35, 8], Medium: [1.1, true, false, false, 0.65, 14], High: [2, true, true, true, 1, 22] };
let level = phone ? 'Medium' : 'High', auto = true;
function apply() {
  const [ratio, shadow, bloom, mirror, share, people] = LEVELS[level];
  renderer.setPixelRatio(Math.min(devicePixelRatio, ratio)); renderer.setSize(innerWidth, innerHeight);
  sun.castShadow = shadow; window.noBloom = !bloom; window.mirror = mirror; window.crowdMax = people;
  for (const [o, n] of green) if (o.material.alphaTest || o.geometry.parameters?.height === 0.6) o.count = Math.floor(n * share);
}
apply();

// Graphics choice, shown in the pause menu
const menu = [...document.querySelectorAll('button.m')][0].parentNode, pick = document.createElement('button');
pick.className = 'm'; const name = () => (pick.textContent = 'Graphics: ' + (auto ? 'Auto (' + level + ')' : level));
pick.onclick = () => { const list = ['Auto', 'Low', 'Medium', 'High'], next = list[(list.indexOf(auto ? 'Auto' : level) + 1) % 4];
  auto = next === 'Auto'; level = auto ? (phone ? 'Medium' : 'High') : next; apply(); name(); };
name(); menu.append(pick);

// Auto: step down when the frame rate stays low
let frames = 0, since = performance.now();
requestAnimationFrame(function tick(now) {
  const w = water(); if (w) w.visible = !!window.mirror && train.s > 1500 && train.s < 2900;
  frames++;
  if (window.paused || document.hidden) { frames = 0; since = now; }
  else if (now - since > 4000) { const fps = frames * 1000 / (now - since); frames = 0; since = now;
    if (auto && fps < 26 && level !== 'Low') { level = level === 'High' ? 'Medium' : 'Low'; apply(); name(); say('Graphics lowered for smooth play: ' + level); } }
  requestAnimationFrame(tick);
});

// Touch: no zoom or delay, and buttons work while another finger holds a lever
const css = document.createElement('style');
css.textContent = 'html,body{overscroll-behavior:none;-webkit-user-select:none;user-select:none}button,select{touch-action:manipulation;cursor:pointer}[data-lever]{cursor:grab}';
document.head.append(css);
document.addEventListener('pointerup', (e) => { const b = e.target.closest?.('button'); if (b && !e.isPrimary) b.click(); });
document.addEventListener('contextmenu', (e) => e.preventDefault());

// Windows keyboard and mouse wheel
const power = () => document.querySelector('input[aria-label=Power]'), brake = () => document.querySelector('input[aria-label=Brake]');
const nudge = (input, by) => { if (window.paused) return; if (input === power() && by > 0 && train.emergency && !train.v) press('e');
  input.value = Math.max(0, Math.min(+input.max, +input.value + by)); input.dispatchEvent(new Event('input')); };
const tap = (label) => document.querySelector(`[aria-label="${label}"]`)?.click();
const KEYS = { w: () => nudge(power(), 1), arrowup: () => nudge(power(), 1), s: () => nudge(power(), -1), arrowdown: () => nudge(power(), -1),
  d: () => nudge(brake(), 1), arrowright: () => nudge(brake(), 1), a: () => nudge(brake(), -1), arrowleft: () => nudge(brake(), -1),
  ' ': () => tap('STOP'), h: () => tap('Horn'), c: () => tap('Camera'), r: () => tap('Reverser'), t: () => tap('Night'), y: () => tap('Rain'), l: () => tap('Light'), o: () => tap('Door'),
  p: () => (window.paused ? document.querySelector('button.m').click() : tap('Pause')) };
addEventListener('keydown', (e) => { const fn = KEYS[e.key.toLowerCase()]; if (!fn || document.getElementById('intro') || /SELECT|TEXTAREA/.test(e.target.tagName)) return;
  e.preventDefault(); e.stopImmediatePropagation(); document.activeElement?.blur(); fn(); }, true);
addEventListener('wheel', (e) => nudge(power(), e.deltaY < 0 ? 1 : -1), { passive: true });
renderer.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); say('Graphics stopped: please reload the page'); });
})();
