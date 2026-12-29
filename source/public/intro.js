(() => {
window.showHome = () => {
const d = document.createElement('div'); d.id = 'intro';
d.innerHTML = `<style>#intro{position:fixed;inset:0;z-index:50;background:#08111f;color:#fff;font-family:system-ui,sans-serif;text-align:center;transition:opacity .8s}
#intro .bg{position:absolute;inset:0;background-size:cover;background-position:center;transition:opacity 1s;opacity:0}
#intro .in{position:relative;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:space-between;padding:4vh 16px;box-sizing:border-box;background:linear-gradient(#06101ecc,#06101e22 45%,#06101edd)}
#intro h1{margin:0;font-size:min(13vw,17vh);line-height:.95;font-weight:900;font-style:italic;text-shadow:0 4px 0 #b3261e,0 8px 20px #000}
#intro h1 b{color:#f2b705;display:block}#intro select{font-size:15px;padding:7px;border-radius:8px}#intro button{font-size:22px;font-weight:800;padding:14px 46px;border-radius:40px;border:3px solid #fff;background:#c4161c;color:#fff}
#bar{width:min(70vw,460px);height:12px;border:2px solid #fff;border-radius:8px;overflow:hidden;margin:8px auto}#bar i{display:block;height:100%;width:0;background:#f2b705}</style>
<div class="bg"></div><div class="bg"></div><div class="in"><h1><b>RK</b>INDIAN TRAIN</h1><div id="tn"></div><div id="act"><button id="go">▶ Game start</button></div></div>`;
document.body.append(d);
const bg = d.querySelectorAll('.bg'); let n = 0;
function theme() { const [name, data] = SHOTS[n % SHOTS.length], a = bg[n % 2];
  a.style.backgroundImage = `url(data:image/jpeg;base64,${data})`; a.style.opacity = 1; bg[(n + 1) % 2].style.opacity = 0; d.querySelector('#tn').textContent = name; n++; }
theme(); const timer = setInterval(theme, 2500);
addEventListener('keydown', (e) => { if (d.isConnected) e.stopImmediatePropagation(); }, true);
window.paused = true;
d.querySelector('#go').onclick = () => {
  const st = ['Mumbai Central', 'Borivali', 'Vapi', 'Surat', 'Vadodara', 'Ahmedabad'], box = d.querySelector('#act');
  const sel = (id, label, list) => `<label>${label} <select id="${id}">${list}</select></label>`;
  box.innerHTML = '<div style="display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-bottom:10px">' +
    sel('rf', 'From', st.slice(0, 5).map((n, i) => `<option value="${i}">${n}</option>`).join('')) + sel('rt', 'To', '') +
    sel('rn', 'Train', '<option>WAP-7</option>' + SHOTS.map(([n]) => `<option>${n}</option>`).join('')) + '</div><button id="run">Start ▶</button>';
  const rf = box.querySelector('#rf'), rt = box.querySelector('#rt');
  (rf.onchange = () => { rt.innerHTML = st.map((n, i) => (i > +rf.value ? `<option value="${i}">${n}</option>` : '')).join(''); rt.value = 5; })();
  box.querySelector('#run').onclick = () => {
  const trip = [rf.value, rt.value, box.querySelector('#rn').value];
  box.innerHTML = '<div id="tip"></div><div id="bar"><i></i></div><div id="pc">0%</div>';
  const tips = ['Push the Power lever up to move', 'Stop at a station, then open the doors with 🚪', 'Change trains with 🚆', 'Drag the screen to turn the camera'];
  const start = performance.now(), T = 15000;
  const step = setInterval(() => { const f = Math.min((performance.now() - start) / T, 1);
    d.querySelector('#bar i').style.width = f * 100 + '%'; d.querySelector('#pc').textContent = 'Loading ' + Math.round(f * 100) + '%';
    d.querySelector('#tip').textContent = tips[Math.min(3, Math.floor(f * 4))];
    if (f === 1) { window.applyTrip(...trip); clearInterval(step); clearInterval(timer); d.style.opacity = 0; setTimeout(() => d.remove(), 800); } }, 100);
}; };
};
window.showHome(); })();
