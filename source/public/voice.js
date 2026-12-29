(() => {
const KEY = { 430000: 'vb', 1200000: 'raj', 800000: 'shat', 900000: 'pass', 200000: 'metro', 123000: 'raj' };
const NAMES = { vb: ['वंदे भारत एक्सप्रेस', 'Vande Bharat Express'], raj: ['राजधानी एक्सप्रेस', 'Rajdhani Express'], shat: ['शताब्दी एक्सप्रेस', 'Shatabdi Express'], pass: ['पैसेंजर गाड़ी', 'Passenger Train'], metro: ['मेट्रो', 'Metro'] };
window.trainName = (i) => (train.mass === 123000 ? ['डब्ल्यू ए पी सात इंजन', 'WAP-7 locomotive'] : NAMES[KEY[train.mass] || 'raj'])[i];
let ac, buf = {}, loop = null, playing = '';
function play(k, vol, repeat) { if (!buf[k]) return null; const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[k]; s.loop = repeat; g.gain.value = vol; s.connect(g).connect(ac.destination); s.start(); return { s, g }; }
addEventListener('pointerdown', () => { if (ac) return; ac = new (window.AudioContext || window.webkitAudioContext)();
  for (const k in SND) ac.decodeAudioData(Uint8Array.from(atob(SND[k]), (c) => c.charCodeAt(0)).buffer, (b) => (buf[k] = b)); });
tone = (f) => { if (f === 311 && ac) play((KEY[train.mass] || 'raj') + '_horn', 1, false); };
// Pause menu: hear the running sound of the selected train
const menu = document.querySelector('button.m').parentNode, test = document.createElement('button'); test.className = 'm'; test.textContent = '🔊 Test train sound';
test.onclick = () => { if (!ac) return; ac.resume(); const p = play((KEY[train.mass] || 'raj') + '_run', 0.8, false); setTimeout(() => ac.resume(), 50); if (p) p.s.stop(ac.currentTime + 5); };
menu.append(test);
requestAnimationFrame(function tick() {
  const want = (KEY[train.mass] || 'raj') + '_run', v = Math.abs(train.v);
  if (ac && buf[want] && playing !== want) { loop?.s.stop(); loop = play(want, 0, true); playing = want; }
  if (loop) { const target = window.paused || v < 0.2 ? 0 : Math.min(0.25 + v / 25, 1); loop.g.gain.value += (target - loop.g.gain.value) * 0.08; loop.s.playbackRate.value = 0.8 + Math.min(v / 45, 1) * 0.3; }
  requestAnimationFrame(tick);
});
})();
