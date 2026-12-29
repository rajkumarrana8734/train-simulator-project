// WAP-7 GLB (keyframesvisual, CC Attribution) with rotating wheelsets. The old locomotive stays as fallback.
(() => {
const bytes = (b) => Uint8Array.from(atob(b), (c) => c.charCodeAt(0)).buffer, SCALE = 0.975;
let model = null;
function texture(b64) { const img = new Image(), t = new THREE.Texture(img); t.flipY = false; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4;
  img.onload = () => (t.needsUpdate = true); img.src = 'data:image/jpeg;base64,' + b64; return t; }
try {
  const made = {};
  new THREE.GLTFLoader().parse(bytes(WAP7.glb), '', (gltf) => {
    gltf.scene.traverse((o) => { if (!o.isMesh) return; const m = o.material, t = WAP7.tex[m.name];
      if (t && !made[m.name]) { made[m.name] = 1; if (t.map) { m.map = texture(t.map); m.color.set(0xffffff); }
        if (t.mr) { m.roughnessMap = m.metalnessMap = texture(t.mr); m.roughness = m.metalness = 1; } if (t.normal) m.normalMap = texture(t.normal); m.needsUpdate = true; }
      o.castShadow = !/cable|insulators|emit|meit|mit/.test(m.name); o.receiveShadow = true; });
    model = new THREE.Group(); model.name = 'WAP7'; gltf.scene.scale.setScalar(SCALE); gltf.scene.position.y = 0.28; model.add(gltf.scene);
    const eye = new THREE.Object3D(); eye.name = 'CabEye'; eye.position.set(0, 3.35, -8.4); model.add(eye);
    window.wheelNames = []; model.traverse((o) => /^Wheelset/.test(o.name) && window.wheelNames.push(o.name));
  }, (e) => console.warn('WAP-7 failed to load, keeping old locomotive', e));
} catch (e) { console.warn('WAP-7 failed to load, keeping old locomotive', e); }

let angle = 0, prev = performance.now();
const under = renderer.render;
renderer.render = (s, c) => {
  if (c !== cam) return under(s, c);
  const now = performance.now(), dt = Math.min((now - prev) / 1000, 0.25); prev = now;
  if (!window.paused) angle -= (train.v * dt) / (0.57 * SCALE);
  const holder = mine.getObjectByName('wap7-holder');
  if (holder) {
    if (model && !holder.userData.loaded) { holder.userData.loaded = true; holder.children.forEach((o) => (o.visible = false)); holder.add(model.clone(true)); }
    if (view === 4) view = 5; // a light engine has no passenger coach
    holder.traverse((o) => { if (/^Wheelset/.test(o.name)) o.rotation.x = angle % (Math.PI * 2); });
  }
  under(s, c);
  if (holder) holder.visible = true;
};
// The cab view shows the cabin interior, so hide the outer shell while drawing it
const draw = renderer.render;
renderer.render = (s, c) => { const holder = c === cam && mine.getObjectByName('wap7-holder'); if (holder) holder.visible = view !== 0; draw(s, c); };

const credit = document.createElement('div'); credit.textContent = 'WAP-7 model: keyframesvisual (Sketchfab), CC Attribution. Scaled, compressed, wheels separated.';
credit.style.cssText = 'font:400 11px system-ui;opacity:.8;max-width:90vw;text-align:center'; document.querySelector('button.m').parentNode.append(credit);
})();
